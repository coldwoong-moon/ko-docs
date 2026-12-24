<!-- 원문: https://neo4j.com/docs/getting-started/data-import/json-rest-api-import/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# REST API에서 Neo4j로 JSON 데이터 가져오기

이 글에서는 JSON 기반 REST API에서 Neo4j로 데이터를 로드하는 몇 가지 기법을 보여 줍니다.

## Neo4j로 JSON 데이터 가져오기 {#import-json}

Neo4j로 가져올 수 있는 JSON 기반 웹 API는 아주 많으며, [Load JSON](https://neo4j.com/docs/apoc/current/import/load-json/) 프로시저 중 하나를 사용하여 이러한 API에서 데이터를 검색하고 Cypher가 사용할 수 있는 맵 값으로 바꿀 수 있습니다.

APOC 사용자 가이드에서는 [StackOverflow에서 Neo4j로 데이터를 가져오는](https://neo4j.com/docs/apoc/current/import/load-json/#load-json-examples-stackoverflow) 방법을 보여 주는 실제 예제를 제공합니다.

## Strava API {#strava-api}

Strava는 달리기와 자전거를 즐기는 사람들이 활동을 기록하고 친구들과 공유하는 데 사용하는 애플리케이션입니다. 이 데이터는 [JSON 기반 REST API](https://developers.strava.com/)를 통해 사용자에게 제공됩니다.

API를 호출하기 전에 [애플리케이션을 만들어야](https://www.strava.com/settings/api) 합니다. 그러면 API에 대한 모든 요청에서 사용해야 하는 액세스 토큰이 제공됩니다.

[Neo4j Browser](https://neo4j.com/docs/browser-manual/current/)나 Cypher Shell에서 다음 명령을 실행하여 매개변수를 만들 수 있습니다.

```cypher
:params {stravaToken: "Bearer <insert-strava-token>"}
```

!!! important "Important"

    `<insert-strava-token>`을 Strava 애플리케이션의 토큰으로 바꾸는 것을 잊지 마세요.

## 페이지가 매겨진 엔드포인트 다루기 {#paginated-endpoint}

[로그인한 운동선수](https://developers.strava.com/docs/reference/#api-Activities-getLoggedInAthleteActivities)의 활동을 가져오려고 합니다. 이 엔드포인트는 다음 매개변수를 받습니다.

![api](../../../../neo4j/getting-started/_images/api.png.webp)

여기서 관심 있는 것은 (엔드포인트를 호출할 때마다 반환되는 활동 수를 정의할 수 있는) `per_page`와 (제공된 에포크 타임스탬프 이후의 결과만 반환하도록 API에 지시할 수 있는) `after`입니다.

API에 대한 한 번의 요청으로 반환할 수 있는 것보다 활동이 더 많다고 가정해 보겠습니다. 모든 활동을 검색하여 Neo4j로 가져오려면 페이지를 넘겨야 합니다.

API의 페이지를 넘기기 전에, 먼저 한 페이지 분량의 활동을 Neo4j로 가져오는 방법을 알아보겠습니다. 다음 쿼리는 가장 이른 타임스탬프부터 시작하는 활동을 반환합니다.

```cypher
WITH 0 AS after

WITH 'https://www.strava.com/api/v3/athlete/activities?after=' + after AS uri
CALL apoc.load.jsonParams(uri, {Authorization: $stravaToken}, null)
YIELD value

CREATE (run:Run {id: value.id})
SET run.distance = toFloat(value.distance),
    run.startDate = datetime(value.start_date_local),
    run.elapsedTime = duration({seconds: value.elapsed_time})
```

각 활동에 대해 `Run` 레이블이 있는 노드를 만들고 몇 가지 프로퍼티도 설정합니다. 이 예제에서 가장 흥미로운 프로퍼티는 나중에 `after` 매개변수로 전달할 `startDate`입니다.

이 쿼리는 처음 30개의 활동을 로드하지만, 다음 30개를 가져오려면 어떻게 해야 할까요? 쿼리의 첫 번째 줄을 변경하여 `Run` 노드의 타임스탬프 중 가장 최근 것을 찾은 다음 이를 API에 전달할 수 있습니다. `Run` 노드가 없으면 아래 쿼리와 같이 값 0을 사용할 수 있습니다.

```cypher
OPTIONAL MATCH (run:Run)
WITH run ORDER BY run.startDate DESC LIMIT 1
WITH coalesce(run.startDate.epochSeconds, 0) AS after

WITH 'https://www.strava.com/api/v3/athlete/activities?after=' + after AS uri
CALL apoc.load.jsonParams(uri, {Authorization: $stravaToken}, null)
YIELD value

CREATE (run:Run {id: value.id})
SET run.distance = toFloat(value.distance),
    run.startDate = datetime(value.start_date_local),
    run.elapsedTime = duration({seconds: value.elapsed_time})
```

이 쿼리를 계속 수동으로 실행할 수도 있지만, 이제 자동화할 때가 되었습니다.

## 자동화된 API 페이지 처리 {#auto-pagination}

한 가지 방법은 스크립팅 언어를 사용하여, 더 검색할 활동이 없을 때까지 해당 엔드포인트를 호출하는 루프를 만드는 것입니다. 조금 창의력을 발휘하면 [`apoc.periodic.commit`](https://neo4j.com/docs/labs/apoc/4.4/graph-updates/periodic-execution/#periodic-commit) 프로시저로 같은 결과를 얻을 수 있습니다.

APOC 문서에 있는 periodic iterate 프로시저의 설명은 다음과 같습니다.

!!! info "Info"

    이 프로시저는 더 이상 처리할 것도 생성할 결과도 없을 때까지 쿼리를 별도의 트랜잭션에서 반복적으로 실행하는 데 유용합니다. 따라서 조건을 충족하지 않는 요소를 배치 단위로 반복하면서, 이후에 조건을 충족하도록 업데이트할 수 있습니다.

이 경우 종료 조건은 API에서 30개 미만의 활동을 받는 것입니다. 먼저 반환된 활동이 30개 미만이면 값 `0`을 반환하고, 30개이면 실제 개수를 반환하도록 쿼리를 업데이트해 보겠습니다.

```cypher
OPTIONAL MATCH (run:Run)
WITH run ORDER BY run.startDate DESC LIMIT 1
WITH coalesce(run.startDate.epochSeconds, 0) AS after

WITH 'https://www.strava.com/api/v3/athlete/activities?after=' + after AS uri
CALL apoc.load.jsonParams(uri, {Authorization: $stravaToken}, null)
YIELD value

CREATE (run:Run {id: value.id})
SET run.distance = toFloat(value.distance),
    run.startDate = datetime(value.start_date_local),
    run.elapsedTime = duration({seconds: value.elapsed_time})

RETURN CASE WHEN count(*) < 30 THEN 0 ELSE count(*) END AS count
```

이제 남은 일은 전체를 periodic commit으로 감싸는 것뿐입니다. 두 개의 인수로 `apoc.periodic.commit` 메서드를 호출합니다.

- 첫 번째는 `RETURN` 절이 0을 반환할 때까지 실행할 Cypher 문입니다.
- 두 번째는 Cypher 문에 전달되는 매개변수입니다.

```cypher
call apoc.periodic.commit("
  OPTIONAL MATCH (run:Run)
  WITH run ORDER BY run.startDate DESC LIMIT 1
  WITH coalesce(run.startDate.epochSeconds, 0) AS after

  WITH 'https://www.strava.com/api/v3/athlete/activities?after=' + after AS uri
  CALL apoc.load.jsonParams(uri, {Authorization: $stravaToken}, null)
  YIELD value

  CREATE (run:Run {id: value.id})
  SET run.distance = toFloat(value.distance),
      run.startDate = datetime(value.start_date_local),
      run.elapsedTime = duration({seconds: value.elapsed_time})

  RETURN CASE WHEN count(*) < 30 THEN 0 ELSE count(*) END AS count
", {stravaToken: $stravaToken})
```

이 쿼리는 모든 활동을 로드할 때까지 API에 여러 커밋을 보냅니다.

## 자료 {#import-api-resources}

- [APOC 문서: Load JSON](https://neo4j.com/docs/apoc/current/import/load-json/)
- [APOC 문서: StackOverflow JSON 데이터 예제](https://neo4j.com/docs/apoc/current/import/load-json/#load-json-examples-stackoverflow)
