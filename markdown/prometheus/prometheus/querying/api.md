<!-- 원문: https://prometheus.io/docs/prometheus/latest/querying/api/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# HTTP API

현재의 안정 HTTP API는 Prometheus 서버의 `/api/v1`에서 접근할 수 있습니다. 호환성을 깨지 않는 추가 사항은 이 엔드포인트 아래에 추가됩니다.

## OpenAPI 명세

HTTP API의 OpenAPI 명세는 `/api/v1/openapi.yaml`에서 사용할 수 있습니다. 기본적으로 더 넓은 호환성을 위해 OpenAPI 3.1을 반환합니다. 고급 기능과 `/api/v1/notifications/live` 같은 엔드포인트가 포함된 OpenAPI 3.2를 받으려면 `?openapi_version=3.2`를 사용하세요.

이 기계 판독 가능한 명세는 사용할 수 있는 모든 엔드포인트, 요청 매개변수, 응답 형식, 스키마를 설명합니다.

OpenAPI 명세는 다음 용도로 사용할 수 있습니다.

- 다양한 프로그래밍 언어의 클라이언트 라이브러리 생성
- API 요청과 응답의 유효성 검사
- 대화형 API 문서 생성
- API 엔드포인트 테스트

## 형식 개요

API 응답 형식은 JSON입니다. 성공한 모든 API 요청은 `2xx` 상태 코드를 반환합니다.

API 핸들러에 도달한 유효하지 않은 요청은 JSON 오류 객체와 다음 HTTP 응답 코드 중 하나를 반환합니다.

- `400 Bad Request`: 매개변수가 누락되었거나 올바르지 않은 경우
- `422 Unprocessable Entity`: 표현식을 실행할 수 없는 경우([RFC4918](https://tools.ietf.org/html/rfc4918#page-78))
- `503 Service Unavailable`: 쿼리가 타임아웃되거나 중단된 경우

API 엔드포인트에 도달하기 전에 발생하는 오류에 대해서는 `2xx`가 아닌 다른 코드가 반환될 수 있습니다.

요청 실행을 막지 않는 오류가 있으면 경고 배열이 반환될 수 있습니다. 오탐일 수도 있고 아닐 수도 있는 잠재적 쿼리 문제에 대해서는 정보 수준 어노테이션의 추가 배열이 반환될 수 있습니다. 성공적으로 수집된 모든 데이터는 data 필드에 반환됩니다.

JSON 응답 봉투 형식은 다음과 같습니다.

```json
{
  "status": "success" | "error",
  "data": <data>,

  // Only set if status is "error". The data field may still hold
  // additional data.
  "errorType": "<string>",
  "error": "<string>",

  // Only set if there were warnings while executing the request.
  // There will still be data in the data field.
  "warnings": ["<string>"],
  // Only set if there were info-level annotations while executing the request.
  "infos": ["<string>"]
}
```

일반적인 자리표시자는 다음과 같이 정의됩니다.

* `<rfc3339 | unix_timestamp>`: 입력 타임스탬프는 [RFC3339](https://www.ietf.org/rfc/rfc3339.txt) 형식이나 초 단위 Unix 타임스탬프로 제공할 수 있으며, 초 미만 정밀도를 위해 소수 자릿수를 선택적으로 사용할 수 있습니다. 출력 타임스탬프는 항상 초 단위 Unix 타임스탬프로 표현됩니다.
* `<series_selector>`: `http_requests_total` 또는 `http_requests_total{method=~"(GET|POST)"}` 같은 Prometheus [시계열 셀렉터](basics.md#time-series-selectors)이며 URL 인코딩해야 합니다.
* `<duration>`: [시간 단위를 사용하는 Prometheus 부동소수점 리터럴의 부분집합](basics.md#float-literals-and-time-durations)입니다. 예를 들어 `5m`은 5분의 기간을 가리킵니다.
* `<bool>`: 불리언 값(문자열 `true`와 `false`)입니다.

참고: 반복할 수 있는 쿼리 매개변수의 이름은 `[]`로 끝납니다.

## 표현식 쿼리

쿼리 언어 표현식은 단일 순간에 평가하거나 시간 범위에 걸쳐 평가할 수 있습니다. 아래 절에서는 각 표현식 쿼리 유형의 API 엔드포인트를 설명합니다.

### 인스턴트 쿼리

다음 엔드포인트는 단일 시점에서 인스턴트 쿼리를 평가합니다.

```
GET /api/v1/query
POST /api/v1/query
```

URL 쿼리 매개변수:

- `query=<string>`: Prometheus 표현식 쿼리 문자열입니다.
- `time=<rfc3339 | unix_timestamp>`: 평가 타임스탬프입니다. 선택 사항입니다.
- `timeout=<duration>`: 평가 타임아웃입니다. 선택 사항입니다. 양수여야 합니다. 기본값이자 상한은 실질적인 서버 측 최댓값으로, [`query-cost`](../feature_flags.md#query-cost) 기능 플래그가 활성화되고 값이 설정된 경우에는 `query_max_duration` 설정 옵션이고, 그렇지 않으면 `-query.timeout` 플래그의 값입니다.
- `limit=<number>`: 반환되는 시계열의 최대 개수입니다. 스칼라나 문자열에는 영향을 주지 않지만 행렬과 벡터의 시계열 수를 잘라 냅니다. 선택 사항입니다. 0은 비활성화를 뜻합니다.
- `lookback_delta=<duration | float>`: 이 쿼리에 한해 [룩백 기간](#staleness)을 `duration` 형식 또는 부동소수점 초 수로 재정의합니다. 선택 사항입니다.
- `stats=<string>`: 응답에 쿼리 통계를 포함합니다. 지원되는 값은 `true`(기본 통계)와 `all`(단계별 상세 통계인 타이밍과 샘플 수를 추가로 포함)입니다. 그 밖의 비어 있지 않은 값은 현재 `true`처럼 동작하지만, 사용 중단되었고 응답에 경고를 추가하며 다음 메이저 릴리스에서는 거부될 예정입니다. 선택 사항입니다. [쿼리 통계](#query-statistics)를 참고하세요.
- `cost=<bool>`: 응답 `data`에 추정 비용과 실제 비용의 비교를 포함합니다. 선택 사항입니다. [`query-cost`](../feature_flags.md#query-cost) 기능 플래그가 활성화되지 않으면 무시됩니다. 단순한 켜기/끄기 스위치로, 불리언이 아닌 값은 모두 오류입니다. [쿼리 통계](#query-statistics)를 참고하세요.
- `max_series=<number>`: 이 쿼리가 로드할 수 있는 쿼리당 최대 시계열 수를 낮춥니다. 선택 사항입니다. [`query-cost`](../feature_flags.md#query-cost) 기능 플래그가 활성화되지 않으면 무시됩니다. `query_max_series`로 운영자가 설정한 상한을 *낮출* 수만 있고 높일 수는 없습니다. 더 높은 값은 조용히 제한되는 대신 HTTP 400(`bad_data`)으로 거부됩니다.
- `max_samples_read=<number>`: 이 쿼리가 읽을 수 있는 쿼리당 최대 샘플 수를 낮춥니다. 선택 사항입니다. [`query-cost`](../feature_flags.md#query-cost) 기능 플래그가 활성화되지 않으면 무시됩니다. `query_max_samples_read`로 운영자가 설정한 상한을 *낮출* 수만 있고 높일 수는 없습니다. 더 높은 값은 조용히 제한되는 대신 HTTP 400(`bad_data`)으로 거부됩니다.
- `max_query_duration=<duration>`: 쿼리당 최대 실행 기간을 낮춥니다. 선택 사항입니다. [`query-cost`](../feature_flags.md#query-cost) 기능 플래그가 활성화되지 않으면 무시됩니다. 실질적인 기간 상한(`query_max_duration`이 설정된 경우 그 값, 그렇지 않으면 `-query.timeout` 플래그)을 *낮출* 수만 있고 높일 수는 없습니다. 더 높은 값은 조용히 제한되는 대신 HTTP 400(`bad_data`)으로 거부됩니다.

선택적 HTTP 요청 헤더:

- `X-Prometheus-Use-Start-Timestamps: <bool>`: 이 쿼리에 대해 엔진 수준의 시작 타임스탬프 처리 설정(`--enable-feature=use-start-timestamps`)을 재정의합니다. `true`로 설정하면 `rate()` 같은 함수가 수집된 데이터의 시작 타임스탬프를 사용합니다. `false`로 설정하면 이 쿼리에서 시작 타임스탬프 처리가 비활성화됩니다. 선택 사항입니다. 생략하면 엔진 수준 기본값이 사용됩니다.

`time` 매개변수를 생략하면 현재 서버 시간이 사용됩니다.

`POST` 메서드와 `Content-Type: application/x-www-form-urlencoded` 헤더를 사용하면 이 매개변수들을 요청 본문에 직접 URL 인코딩할 수 있습니다. 이는 서버 측 URL 문자 수 제한을 넘을 수 있는 큰 쿼리를 지정할 때 유용합니다.

쿼리 결과의 `data` 부분은 다음 형식입니다.

```json
{
  "resultType": "matrix" | "vector" | "scalar" | "string",
  "result": <value>
}
```

`<value>`는 쿼리 결과 데이터를 가리키며, `resultType`에 따라 형식이 달라집니다. [표현식 쿼리 결과 형식](#expression-query-result-formats)을 참고하세요.

다음 예제는 `2015-07-01T20:10:51.781Z` 시점에 표현식 `up`을 평가합니다.

```bash
curl 'http://localhost:9090/api/v1/query?query=up&time=2015-07-01T20:10:51.781Z'
```

```json
{
   "status" : "success",
   "data" : {
      "resultType" : "vector",
      "result" : [
         {
            "metric" : {
               "__name__" : "up",
               "job" : "prometheus",
               "instance" : "localhost:9090"
            },
            "value": [ 1435781451.781, "1" ]
         },
         {
            "metric" : {
               "__name__" : "up",
               "job" : "node",
               "instance" : "localhost:9100"
            },
            "value" : [ 1435781451.781, "0" ]
         }
      ]
   }
}
```

### 범위 쿼리

다음 엔드포인트는 시간 범위에 걸쳐 표현식 쿼리를 평가합니다.

```
GET /api/v1/query_range
POST /api/v1/query_range
```

URL 쿼리 매개변수:

- `query=<string>`: Prometheus 표현식 쿼리 문자열입니다.
- `start=<rfc3339 | unix_timestamp>`: 시작 타임스탬프이며, 포함됩니다.
- `end=<rfc3339 | unix_timestamp>`: 종료 타임스탬프이며, 포함됩니다.
- `step=<duration | float>`: `duration` 형식 또는 부동소수점 초 수로 나타낸 쿼리 해상도 단계 너비입니다.
- `timeout=<duration>`: 평가 타임아웃입니다. 선택 사항입니다. 양수여야 합니다. 기본값이자 상한은 실질적인 서버 측 최댓값으로, [`query-cost`](../feature_flags.md#query-cost) 기능 플래그가 활성화되고 값이 설정된 경우에는 `query_max_duration` 설정 옵션이고, 그렇지 않으면 `-query.timeout` 플래그의 값입니다.
- `limit=<number>`: 반환되는 시계열의 최대 개수입니다. 선택 사항입니다. 0은 비활성화를 뜻합니다.
- `lookback_delta=<duration | float>`: 이 쿼리에 한해 [룩백 기간](#staleness)을 `duration` 형식 또는 부동소수점 초 수로 재정의합니다. 선택 사항입니다.
- `stats=<string>`: 응답에 쿼리 통계를 포함합니다. 지원되는 값은 `true`(기본 통계)와 `all`(단계별 상세 통계인 타이밍과 샘플 수를 추가로 포함)입니다. 그 밖의 비어 있지 않은 값은 현재 `true`처럼 동작하지만, 사용 중단되었고 응답에 경고를 추가하며 다음 메이저 릴리스에서는 거부될 예정입니다. 선택 사항입니다. [쿼리 통계](#query-statistics)를 참고하세요.
- `cost=<bool>`: 응답 `data`에 추정 비용과 실제 비용의 비교를 포함합니다. 선택 사항입니다. [`query-cost`](../feature_flags.md#query-cost) 기능 플래그가 활성화되지 않으면 무시됩니다. 단순한 켜기/끄기 스위치로, 불리언이 아닌 값은 모두 오류입니다. [쿼리 통계](#query-statistics)를 참고하세요.
- `max_series=<number>`: 이 쿼리가 로드할 수 있는 쿼리당 최대 시계열 수를 낮춥니다. 선택 사항입니다. [`query-cost`](../feature_flags.md#query-cost) 기능 플래그가 활성화되지 않으면 무시됩니다. `query_max_series`로 운영자가 설정한 상한을 *낮출* 수만 있고 높일 수는 없습니다. 더 높은 값은 조용히 제한되는 대신 HTTP 400(`bad_data`)으로 거부됩니다.
- `max_samples_read=<number>`: 이 쿼리가 읽을 수 있는 쿼리당 최대 샘플 수를 낮춥니다. 선택 사항입니다. [`query-cost`](../feature_flags.md#query-cost) 기능 플래그가 활성화되지 않으면 무시됩니다. `query_max_samples_read`로 운영자가 설정한 상한을 *낮출* 수만 있고 높일 수는 없습니다. 더 높은 값은 조용히 제한되는 대신 HTTP 400(`bad_data`)으로 거부됩니다.
- `max_query_duration=<duration>`: 쿼리당 최대 실행 기간을 낮춥니다. 선택 사항입니다. [`query-cost`](../feature_flags.md#query-cost) 기능 플래그가 활성화되지 않으면 무시됩니다. 실질적인 기간 상한(`query_max_duration`이 설정된 경우 그 값, 그렇지 않으면 `-query.timeout` 플래그)을 *낮출* 수만 있고 높일 수는 없습니다. 더 높은 값은 조용히 제한되는 대신 HTTP 400(`bad_data`)으로 거부됩니다.

선택적 HTTP 요청 헤더:

- `X-Prometheus-Use-Start-Timestamps: <bool>`: 이 쿼리에 대해 엔진 수준의 시작 타임스탬프 처리 설정(`--enable-feature=use-start-timestamps`)을 재정의합니다. `true`로 설정하면 `rate()` 같은 함수가 수집된 데이터의 시작 타임스탬프를 사용합니다. `false`로 설정하면 이 쿼리에서 시작 타임스탬프 처리가 비활성화됩니다. 선택 사항입니다. 생략하면 엔진 수준 기본값이 사용됩니다.

`POST` 메서드와 `Content-Type: application/x-www-form-urlencoded` 헤더를 사용하면 이 매개변수들을 요청 본문에 직접 URL 인코딩할 수 있습니다. 이는 서버 측 URL 문자 수 제한을 넘을 수 있는 큰 쿼리를 지정할 때 유용합니다.

쿼리 결과의 `data` 부분은 다음 형식입니다.

```json
{
  "resultType": "matrix",
  "result": <value>
}
```

`<value>` 자리표시자의 형식은 [범위 벡터 결과 형식](#range-vectors)을 참고하세요.

다음 예제는 쿼리 해상도 15초로 30초 범위에 걸쳐 표현식 `up`을 평가합니다.

```bash
curl 'http://localhost:9090/api/v1/query_range?query=up&start=2015-07-01T20:10:30.781Z&end=2015-07-01T20:11:00.781Z&step=15s'
```

```json
{
   "status" : "success",
   "data" : {
      "resultType" : "matrix",
      "result" : [
         {
            "metric" : {
               "__name__" : "up",
               "job" : "prometheus",
               "instance" : "localhost:9090"
            },
            "values" : [
               [ 1435781430.781, "1" ],
               [ 1435781445.781, "1" ],
               [ 1435781460.781, "1" ]
            ]
         },
         {
            "metric" : {
               "__name__" : "up",
               "job" : "node",
               "instance" : "localhost:9091"
            },
            "values" : [
               [ 1435781430.781, "0" ],
               [ 1435781445.781, "0" ],
               [ 1435781460.781, "1" ]
            ]
         }
      ]
   }
}
```

### 쿼리 통계

`stats` 매개변수를 설정하면(예: `stats=all`) 응답 `data`에 다음 구조의 `stats` 객체가 포함됩니다.

- **timings**: 쿼리 실행의 여러 단계에 걸린 기간(초)입니다(예: `evalTotalTime`, `execQueueTime`).
- **samples**:
    - **totalQueryableSamples**: 논리적인 기반 샘플 소비량입니다. 각 범위 벡터 구간은 서브쿼리 안에서 소비된 샘플을 포함해 기반 샘플을 셉니다. 구체화된 서브쿼리 결과는 다시 세지 않지만, 겹치는 구간은 같은 기반 샘플을 반복해서 셀 수 있습니다.
    - **totalQueryableSamplesPerStep**: (`stats=all`이고 단계별 통계가 활성화된 경우에만) 단계별 기반 샘플 소비량이며, 동등한 인스턴트 쿼리의 `totalQueryableSamples`와 의미가 같습니다.
    - **samplesRead**: 평가기가 읽은 샘플이며, 범위 벡터 구간이 겹칠 때는 새 포인트만 셉니다. `query-cost`를 활성화하면 소비된 상위 구간 사이의 틈에 있는 하위 단계까지 포함해 모든 서브쿼리 읽기가 포함됩니다. 활성화하지 않으면 서브쿼리 읽기는 소비된 구간에만 귀속됩니다. 이는 물리적 저장소 I/O가 아니라 평가기 입력을 측정합니다.
    - **samplesReadPerStep**: (`stats=all`이고 단계별 통계가 활성화된 경우에만) 단계별로 읽은 샘플 수입니다(범위 벡터에는 델타 의미 체계 적용).
    - **seriesTouched**: 실행 중 소비된 시계열 수이며, 셀렉터 전체에 걸쳐 합산됩니다. 반복된 셀렉터는 같은 시계열을 두 번 이상 셀 수 있습니다. 이를 통해 `cost=true`로 두 번째 추정을 요청하지 않고도 쿼리 비용 추정치와 비교할 수 있습니다.
    - **peakSamples**: 평가 중 메모리에 있던 샘플의 최대 개수입니다.

부동소수점은 샘플 하나로 세고, 네이티브 히스토그램은 메모리 내 크기로 가중치를 둡니다. 고정된 `@` 서브쿼리는 구간을 한 번 읽고 그 읽기를 첫 번째 상위 단계에 부과하지만, 각 상위 단계는 자신의 논리적 기반 소비량을 셉니다.

서버는 두 가지 Prometheus 메트릭도 노출합니다. `prometheus_engine_query_samples_total`(논리적 기반 샘플 소비량)과 `prometheus_engine_query_samples_read_total`(읽은 샘플)입니다. `promql-per-step-stats` 기능 플래그는 [단계별 통계](../feature_flags.md#per-step-stats)를 참고하세요.

[`query-cost`](../feature_flags.md#query-cost) 기능 플래그가 활성화되면 인스턴트 쿼리와 범위 쿼리 엔드포인트가 `cost=<bool>` 매개변수를 받습니다. 이는 여러 수준이 있는 것이 아니라 단순한 켜기/끄기 스위치입니다. `cost=true`는 비교를 활성화하며, 불리언으로 파싱되지 않는 값은 HTTP 400(`bad_data`)으로 거부됩니다. `cost`가 `true`이면 응답 `data`에 추정된 저장소 입력과 실행 중 측정된 실제 비용을 비교하는 `cost` 객체가 추가로 포함됩니다.

```json
"cost": {
  "estimated": {
    "seriesTouched": 42,
    "samplesRead": 5040
  },
  "actual": {
    "seriesTouched": 40,
    "samplesRead": 4980,
    "peakSamples": 320
  }
}
```

추정된 `seriesTouched`와 `samplesRead` 값은 실제 비용보다 높거나 낮을 수 있는 근사치입니다. 계산 방법과 정확도의 한계는 [쿼리 비용](#query-cost)을 참고하세요. `peakSamples`는 실제 비용에 대해서만 보고되며, 추정된 `peakSamples`는 없습니다. 이 비교는 정보 제공용이며, 추정치는 쿼리를 거부하는 데 절대 사용되지 않습니다.

`cost=true`를 요청하면 약간의 오버헤드가 추가된다는 점에 유의하세요. Prometheus는 쿼리를 구성한 뒤 실행하기 전에 인덱스 열거와 제한된 청크 데이터 샘플링을 포함한 추가 비용 추정을 수행합니다. 이 추정은 쿼리 동시성 슬롯을 예약하고, 쿼리가 구성될 때 시작되는 쿼리의 기간 제한(더 짧은 `max_query_duration` 포함)과 요청 `timeout`에 포함됩니다. 추정 중에 둘 중 하나가 만료되거나 클라이언트가 취소하면 쿼리는 일반적인 타임아웃 또는 취소 오류로 실패합니다. 그 밖의 이유로 추정이 실패하면 쿼리는 그대로 실행되며, 결과는 경고와 함께 비용 비교 없이 반환됩니다.

## 쿼리 비용

*쿼리 비용 엔드포인트에는 [`query-cost`](../feature_flags.md#query-cost) 기능 플래그가 필요합니다.*

다음 엔드포인트는 쿼리를 *실행하지 않고* 리소스 비용을 추정하므로, 클라이언트가 쿼리를 실행하기 전에 비용이 얼마나 클지 가늠할 수 있습니다.

```
GET /api/v1/query_cost
POST /api/v1/query_cost
GET /api/v1/query_range_cost
POST /api/v1/query_range_cost
```

`/api/v1/query_cost`는 [`/api/v1/query`](#instant-queries)와 같은 URL 쿼리 매개변수를 받고, `/api/v1/query_range_cost`는 [`/api/v1/query_range`](#range-queries)와 같은 매개변수를 받습니다. 따라서 한 엔드포인트가 받아들이는 요청은 다른 엔드포인트도 받아들입니다. 실행된 쿼리의 응답 형태만 결정하는 매개변수(`limit`, `stats`, `cost`)는 같은 방식으로 유효성을 검사한 다음 무시됩니다. 이 엔드포인트들은 쿼리 결과를 반환하지 않기 때문입니다. 다른 쿼리 엔드포인트와 마찬가지로 `POST` 메서드와 `Content-Type: application/x-www-form-urlencoded` 헤더를 사용해 매개변수를 요청 본문에 URL 인코딩할 수 있습니다.

응답의 `data` 부분은 다음 형식입니다.

```json
{
  "estimate": {
    "seriesTouched": <number>,
    "samplesRead": <number>
  }
}
```

- `seriesTouched`: 쿼리가 읽는 시계열 수이며, 셀렉터별로 합산됩니다.
- `samplesRead`: `samplesRead` [쿼리 통계](#query-statistics)의 추정치입니다. 즉, 메모리에 있는 샘플의 최대 개수가 아니라 평가기가 읽는 샘플을 엔진의 샘플 단위로 나타낸 것입니다.

추정은 인덱스에서 일치하는 시계열을 열거하고, 저장소가 지원하는 경우 청크 데이터를 샘플링하여 샘플 밀도와 네이티브 히스토그램 크기를 측정합니다. 청크 샘플 수는 제한되지만, 인덱스 열거는 여전히 셀렉터 카디널리티와 저장소 블록 수에 따라 늘어납니다. 샘플은 엔진의 샘플 단위로 표현됩니다. 부동소수점은 한 단위로 세고, 네이티브 히스토그램은 메모리 내 크기로 가중치를 둡니다.

추정치에는 anchored 셀렉터와 smoothed 셀렉터가 소비하는 추가 룩백 구간이 포함됩니다. anchored 범위 셀렉터는 구간을 룩백 델타 하나만큼 확장하고, smoothed 범위 셀렉터는 두 개만큼 확장합니다. smoothed 인스턴트 셀렉터도 룩백 델타 두 개에 걸친 구간을 읽습니다.

밀도 샘플링은 각 셀렉터의 실제 시간 구간에서 최대 50개의 청크를 검사합니다. 완전히 샘플링된 시계열의 경우 관측된 샘플 수가 범위 셀렉터 추정치를 제한하므로, 공백이나 수명이 짧은 시계열이 연속적인 스크레이프를 뜻하는 것으로 처리되지 않습니다. 샘플링 예산 때문에 중간에 끊긴 시계열은 청크 사이의 공백을 포함해 측정된 샘플 간격만 반영됩니다. 히스토그램 크기 산정은 최대 50개의 시계열을 샘플링하며, 셀렉터의 끝 부근에서 더 짧은 구간을 사용할 수 있습니다. 특히 시계열마다 밀도나 히스토그램 크기가 다르면 이 샘플이 전체 모집단을 대표하지 못할 수 있습니다. 밀도 샘플링은 저장소의 순회 순서를 따르므로 앞쪽 시계열이나 긴 쿼리 구간의 앞부분을 우선할 수 있습니다.

두 값 모두 실제 비용을 과대 추정하거나 과소 추정할 수 있습니다. 공유된 셀렉터는 같은 시계열을 반복해서 셀 수 있고, 인덱스된 시계열에 쿼리 구간의 샘플이 없을 수 있으며, 샘플링된 밀도와 히스토그램 크기가 일치하는 모든 시계열을 대표하지 못할 수 있습니다. `info()`는 런타임에 따라 달라지는 추가 선택이 생략되므로 불완전한 추정이라는 경고를 만듭니다. 두 번째 인수는 독립적인 셀렉터가 아니라 레이블 필터입니다.

원격 읽기가 설정되어 있으면 시계열 열거가 원격 읽기 엔드포인트도 쿼리하며, 밀도 샘플링은 사용할 수 없습니다. 이 경우 추정은 전역 `scrape_interval`과 부동소수점 크기의 샘플을 가정하고, 시계열과 일치하는 각 셀렉터에 대해 경고를 표시합니다.

추정은 진행되는 동안 `--query.max-concurrency` 슬롯 하나를 차지합니다. 마감 시한은 슬롯을 기다리는 동안에도 적용됩니다. 요청이 더 짧은 `timeout`이나 `max_query_duration`을 설정하지 않는 한, 설정된 경우 `query_max_duration`을 사용하고 그렇지 않으면 `--query.timeout`을 사용합니다. 마감 시한을 넘기면 부분 추정치가 아니라 `timeout` 오류가 반환됩니다.

```bash
curl 'http://localhost:9090/api/v1/query_cost?query=up'
```

```json
{
   "status" : "success",
   "data" : {
      "estimate" : {
         "seriesTouched" : 42,
         "samplesRead" : 42
      }
   }
}
```

추정치는 참고용이며 쿼리를 거부하는 데 절대 사용되지 않습니다. 에이전트 모드에서는 비용 추정을 사용할 수 없습니다.

`query-cost` 기능 플래그가 활성화되면 엔진은 [설정 파일](../configuration/configuration.md#configuration-file)의 `global:` 섹션에 설정된, 다시 로드할 수 있는 비용 제한(`query_max_series`, `query_max_samples_read`, `query_max_duration`)도 적용합니다. 이 제한은 위의 추정치가 아니라 쿼리의 실제 실행 비용을 기준으로 쿼리 실행 *중에* 적용됩니다. 쿼리가 로드하는 시계열 수나 읽는 샘플 수가 설정된 제한을 넘는 즉시 쿼리가 거부되며, `query_max_duration`은 쿼리 타임아웃으로 나타납니다. 이 엔드포인트가 반환하는 추정치는 정보 제공용일 뿐이며 쿼리를 거부하는 데 절대 사용되지 않습니다.

이 제한은 API 요청뿐만 아니라 엔진이 평가하는 모든 쿼리에 적용됩니다. 기록 규칙과 경보 규칙도 적용 대상입니다. 쿼리가 제한을 넘는 규칙은 다른 쿼리 오류와 마찬가지로 평가에 실패하며, 규칙 쿼리의 타임아웃은 `--query.timeout` 대신 `query_max_duration`이 됩니다.

query-cost를 활성화하면 샘플 집계에는 하위 평가기가 소비한 모든 저장소 입력이 포함되며, 그 출력이 바깥쪽 쿼리 구간 사이에 있는 경우에도 포함됩니다. 구체화된 하위 결과를 재사용하는 것은 저장소 읽기를 다시 부과하지 않습니다.

클라이언트는 `max_series`, `max_samples_read`, `max_query_duration` 매개변수로 단일 요청에 대해 이 상한들을 낮출 수 있습니다. 이 매개변수들은 운영자가 설정한 값을 더 엄격하게만 할 수 있고 완화할 수는 없습니다. 상한보다 높은 값을 요청하면 조용히 제한되는 대신 HTTP 400(`bad_data`)으로 거부되므로, 호출자는 요청한 제한이 적용되지 않았음을 알 수 있습니다. `timeout` 매개변수로도 마감 시한을 줄일 수 있지만, 더 큰 값은 거부되는 대신 실질적인 기간 상한으로 제한됩니다.

실행 중 시계열 제한이나 읽은 샘플 제한으로 거부된 쿼리는 `errorType`이 `cost_limit`인 HTTP 422를 반환하여, 비용으로 인한 거부를 다른 실행 실패와 구분합니다. 기간 제한으로 중지된 쿼리는 보통 다른 쿼리 타임아웃과 마찬가지로 HTTP 503과 `errorType` `timeout`으로 실패합니다. 쿼리가 로컬 또는 원격 저장소에서 아직 시계열을 로드하는 동안 제한이 만료되면, 쿼리는 대신 HTTP 422와 `errorType` `execution`(`expanding series: context deadline exceeded`)으로 실패할 수 있으며 아래의 `max_duration`에 포함되지 않습니다.

기능 플래그가 활성화된 동안 엔진은 세 가지 메트릭도 노출합니다. `prometheus_engine_query_rejected_total`(`reason`별 거부 횟수), `prometheus_engine_query_series_touched`, `prometheus_engine_query_samples_read`(쿼리별 분포)입니다. `reason`은 `max_series`, `max_samples_read` 또는 `max_duration`입니다. `max_duration`은 `query_max_duration`이나 `max_query_duration`으로 중지된 쿼리를 세며, `--query.timeout`이나 요청 `timeout`의 만료는 세지 않습니다.

## 쿼리 표현식 형식 지정

다음 엔드포인트는 PromQL 표현식을 보기 좋게 형식화합니다.

```
GET /api/v1/format_query
POST /api/v1/format_query
```

URL 쿼리 매개변수:

- `query=<string>`: Prometheus 표현식 쿼리 문자열입니다.

`POST` 메서드와 `Content-Type: application/x-www-form-urlencoded` 헤더를 사용하면 이 매개변수들을 요청 본문에 직접 URL 인코딩할 수 있습니다. 이는 서버 측 URL 문자 수 제한을 넘을 수 있는 큰 쿼리를 지정할 때 유용합니다.

쿼리 결과의 `data` 부분은 형식화된 쿼리 표현식이 담긴 문자열입니다. 형식화된 문자열에서는 모든 주석이 제거된다는 점에 유의하세요.

다음 예제는 표현식 `foo/bar`를 형식화합니다.

```bash
curl 'http://localhost:9090/api/v1/format_query?query=foo/bar'
```

```json
{
   "status" : "success",
   "data" : "foo / bar"
}
```

## PromQL 표현식을 추상 구문 트리(AST)로 파싱

이 엔드포인트는 **실험적**이며 향후 바뀔 수 있습니다. 현재는 Prometheus 자체의 웹 UI에서만 사용하도록 만들어졌으며, 엔드포인트 이름과 반환되는 정확한 형식은 Prometheus 버전마다 바뀔 수 있습니다. UI에서 더 이상 필요하지 않으면 다시 제거될 수도 있습니다.

다음 엔드포인트는 PromQL 표현식을 파싱하여 JSON 형식의 AST(추상 구문 트리) 표현으로 반환합니다.

```
GET /api/v1/parse_query
POST /api/v1/parse_query
```

URL 쿼리 매개변수:

- `query=<string>`: Prometheus 표현식 쿼리 문자열입니다.

`POST` 메서드와 `Content-Type: application/x-www-form-urlencoded` 헤더를 사용하면 이 매개변수들을 요청 본문에 직접 URL 인코딩할 수 있습니다. 이는 서버 측 URL 문자 수 제한을 넘을 수 있는 큰 쿼리를 지정할 때 유용합니다.

쿼리 결과의 `data` 부분은 파싱된 쿼리 표현식의 AST가 담긴 문자열입니다.

다음 예제는 표현식 `foo/bar`를 파싱합니다.

```bash
curl 'http://localhost:9090/api/v1/parse_query?query=foo/bar'
```

```json
{
   "data" : {
      "bool" : false,
      "lhs" : {
         "matchers" : [
            {
               "name" : "__name__",
               "type" : "=",
               "value" : "foo"
            }
         ],
         "name" : "foo",
         "offset" : 0,
         "startOrEnd" : null,
         "timestamp" : null,
         "type" : "vectorSelector"
      },
      "matching" : {
         "card" : "one-to-one",
         "include" : [],
         "labels" : [],
         "on" : false
      },
      "op" : "/",
      "rhs" : {
         "matchers" : [
            {
               "name" : "__name__",
               "type" : "=",
               "value" : "bar"
            }
         ],
         "name" : "bar",
         "offset" : 0,
         "startOrEnd" : null,
         "timestamp" : null,
         "type" : "vectorSelector"
      },
      "type" : "binaryExpr"
   },
   "status" : "success"
}
```

## 메타데이터 쿼리

Prometheus는 시계열과 그 레이블에 대한 메타데이터를 쿼리하는 API 엔드포인트 집합을 제공합니다.

!!! note

    이 API 엔드포인트들은 선택한 시간 범위 안에 샘플이 없는 시계열이나 삭제 API 엔드포인트를 통해 샘플이 삭제된 것으로 표시된 시계열의 메타데이터를 반환할 수 있습니다. 추가로 반환되는 시계열 메타데이터의 정확한 범위는 향후 바뀔 수 있는 구현 세부 사항입니다.

### 레이블 매처로 시계열 찾기

다음 엔드포인트는 특정 레이블 집합과 일치하는 시계열 목록을 반환합니다.

```
GET /api/v1/series
POST /api/v1/series
```

URL 쿼리 매개변수:

- `match[]=<series_selector>`: 반환할 시계열을 선택하는 반복 가능한 시계열 셀렉터 인수입니다. `match[]` 인수를 하나 이상 제공해야 합니다.
- `start=<rfc3339 | unix_timestamp>`: 시작 타임스탬프입니다.
- `end=<rfc3339 | unix_timestamp>`: 종료 타임스탬프입니다.
- `limit=<number>`: 반환되는 시계열의 최대 개수입니다. 선택 사항입니다. 0은 비활성화를 뜻합니다.

`--enable-feature=metadata-default-time-range`가 설정되어 있고 `start`나 `end`를 생략하면 기본 시간 범위가 적용되고 응답에 경고가 포함됩니다. [메타데이터 기본 시간 범위](../feature_flags.md#metadata-default-time-range)를 참고하세요.

`POST` 메서드와 `Content-Type: application/x-www-form-urlencoded` 헤더를 사용하면 이 매개변수들을 요청 본문에 직접 URL 인코딩할 수 있습니다. 이는 서버 측 URL 문자 수 제한을 넘을 수 있는 많은 수 또는 동적인 수의 시계열 셀렉터를 지정할 때 유용합니다.

쿼리 결과의 `data` 부분은 각 시계열을 식별하는 레이블 이름/값 쌍이 들어 있는 객체 목록으로 이루어집니다. `start`와 `end` 시간은 근사치이며, 결과에는 주어진 구간에 샘플이 없는 시계열의 레이블 값이 포함될 수 있다는 점에 유의하세요.

다음 예제는 셀렉터 `up` 또는 `process_start_time_seconds{job="prometheus"}` 중 하나와 일치하는 모든 시계열을 반환합니다.

```bash
curl -g 'http://localhost:9090/api/v1/series?' --data-urlencode 'match[]=up' --data-urlencode 'match[]=process_start_time_seconds{job="prometheus"}'
```

```json
{
   "status" : "success",
   "data" : [
      {
         "__name__" : "up",
         "job" : "prometheus",
         "instance" : "localhost:9090"
      },
      {
         "__name__" : "up",
         "job" : "node",
         "instance" : "localhost:9091"
      },
      {
         "__name__" : "process_start_time_seconds",
         "job" : "prometheus",
         "instance" : "localhost:9090"
      }
   ]
}
```

### 레이블 이름 가져오기

다음 엔드포인트는 레이블 이름 목록을 반환합니다.

```
GET /api/v1/labels
POST /api/v1/labels
```

URL 쿼리 매개변수:

- `start=<rfc3339 | unix_timestamp>`: 시작 타임스탬프입니다. 선택 사항입니다.
- `end=<rfc3339 | unix_timestamp>`: 종료 타임스탬프입니다. 선택 사항입니다.
- `match[]=<series_selector>`: 레이블 이름을 읽을 시계열을 선택하는 반복 가능한 시계열 셀렉터 인수입니다. 선택 사항입니다.
- `limit=<number>`: 반환되는 시계열의 최대 개수입니다. 선택 사항입니다. 0은 비활성화를 뜻합니다.

`--enable-feature=metadata-default-time-range`가 설정되어 있고 `start`나 `end`를 생략하면 기본 시간 범위가 적용되고 응답에 경고가 포함됩니다. [메타데이터 기본 시간 범위](../feature_flags.md#metadata-default-time-range)를 참고하세요.

JSON 응답의 `data` 부분은 문자열 레이블 이름의 목록입니다. `start`와 `end` 시간은 근사치이며, 결과에는 주어진 구간에 샘플이 없는 시계열의 레이블 이름이 포함될 수 있다는 점에 유의하세요.

다음은 예제입니다.

```bash
curl 'localhost:9090/api/v1/labels'
```

```json
{
    "status": "success",
    "data": [
        "__name__",
        "call",
        "code",
        "config",
        "dialer_name",
        "endpoint",
        "event",
        "goversion",
        "handler",
        "instance",
        "interval",
        "job",
        "le",
        "listener_name",
        "name",
        "quantile",
        "reason",
        "role",
        "scrape_job",
        "slice",
        "version"
    ]
}
```

### 레이블 값 쿼리

다음 엔드포인트는 제공된 레이블 이름에 대한 레이블 값 목록을 반환합니다.

```
GET /api/v1/label/<label_name>/values
```

URL 쿼리 매개변수:

- `start=<rfc3339 | unix_timestamp>`: 시작 타임스탬프입니다. 선택 사항입니다.
- `end=<rfc3339 | unix_timestamp>`: 종료 타임스탬프입니다. 선택 사항입니다.
- `match[]=<series_selector>`: 레이블 값을 읽을 시계열을 선택하는 반복 가능한 시계열 셀렉터 인수입니다. 선택 사항입니다.
- `limit=<number>`: 반환되는 시계열의 최대 개수입니다. 선택 사항입니다. 0은 비활성화를 뜻합니다.

`--enable-feature=metadata-default-time-range`가 설정되어 있고 `start`나 `end`를 생략하면 기본 시간 범위가 적용되고 응답에 경고가 포함됩니다. [메타데이터 기본 시간 범위](../feature_flags.md#metadata-default-time-range)를 참고하세요.

JSON 응답의 `data` 부분은 문자열 레이블 값의 목록입니다. `start`와 `end` 시간은 근사치이며, 결과에는 주어진 구간에 샘플이 없는 시계열의 레이블 값이 포함될 수 있다는 점에 유의하세요.

이 예제는 `http_status_code` 레이블의 모든 레이블 값을 쿼리합니다.

```bash
curl http://localhost:9090/api/v1/label/http_status_code/values
```

```json
{
   "status" : "success",
   "data" : [
      "200",
      "504"
   ]
}
```

레이블 이름은 선택적으로 Values Escaping 방법을 사용해 인코딩할 수 있으며, 이름에 `/` 문자가 포함된 경우에는 반드시 인코딩해야 합니다. 이 방식으로 이름을 인코딩하는 방법은 다음과 같습니다.

* 레이블 앞에 `U__`를 붙입니다.
* 문자, 숫자, 콜론은 그대로 나타냅니다.
* 밑줄 하나를 밑줄 두 개로 변환합니다.
* 그 밖의 모든 문자는 UTF-8 코드포인트를 밑줄로 둘러싼 16진 정수로 사용합니다. 따라서 ` `는 `_20_`이 되고 `.`는 `_2e_`가 됩니다.

텍스트 이스케이프에 대한 자세한 내용은 원래의 UTF-8 [제안 문서](https://github.com/prometheus/proposals/blob/main/proposals/2023-08-21-utf8.md#text-escaping)에서 볼 수 있습니다.

이 예제는 `http.status_code` 레이블의 모든 레이블 값을 쿼리합니다.

```bash
curl http://localhost:9090/api/v1/label/U__http_2e_status_code/values
```

```json
{
   "status" : "success",
   "data" : [
      "200",
      "404"
   ]
}
```

### 메트릭 이름, 레이블 이름, 레이블 값 검색

이 엔드포인트들은 실험적이며 `--enable-feature=search-api`로 활성화해야 합니다.

다음 엔드포인트는 메트릭 이름, 레이블 이름, 레이블 값에 대한 스트리밍 검색 결과를 제공합니다.

```
GET /api/v1/search/metric_names
POST /api/v1/search/metric_names
GET /api/v1/search/label_names
POST /api/v1/search/label_names
GET /api/v1/search/label_values
POST /api/v1/search/label_values
```

이 엔드포인트들은 콘텐츠 타입이 `application/x-ndjson`인 줄바꿈 구분 JSON을 반환합니다. 스트림 규약은 다음과 같습니다.

- 0개 이상의 **배치 줄**. 각 줄에는 `results` 배열과 선택적 `warnings` 배열이 있습니다.
- 그런 다음 스트림은 **트레일러 줄**(`status`, `has_more`, `returned`, 선택적 `warnings`) **또는** 첫 번째 배치를 보낸 뒤 스트림 도중에 반복이 실패한 경우 **오류 줄**(`status`, `errorType`, `error`) **중 하나**로 끝납니다.

트레일러의 `returned` 필드는 모든 배치 줄에 걸친 응답의 결과 수입니다.

검색은 지원되는 저장소 백엔드의 결과를 반환합니다. 검색을 지원하지 않는 참여 원격 읽기 저장소는 결과 대신 경고를 제공합니다. 보조 검색의 실패도 경고가 되며, 지원되지 않는 기본 저장소는 검색을 사용할 수 없게 만듭니다. 요청한 시간 범위에 의해 제외된 원격 읽기 저장소를 포함한 무동작 백엔드는 경고를 제공하지 않습니다. 경고는 `has_more`와 별개로 검색이 불완전함을 나타낼 수 있습니다. `has_more`는 사용 가능한 결과가 요청한 제한에 의해 잘렸는지만 설명합니다.

```json
{"results":[{"name":"http_requests_total","type":"counter","help":"Total HTTP requests."}]}
{"status":"success","has_more":false,"returned":1}
```

스트리밍이 시작되기 **전에** 오류가 발생하면 API는 4xx/5xx 상태 코드와 함께 일반적인 Prometheus JSON 오류 객체를 반환합니다. 스트리밍이 시작된 **후에** 오류가 발생하면 스트림은 트레일러 대신 NDJSON 오류 줄로 끝납니다.

클라이언트는 트레일러 없는 갑작스러운 EOF(예: 전송 실패나 서버 종료 시)를 견뎌야 하며, 향후 호환성을 위해 트레일러의 알 수 없는 필드를 무시해야 합니다.

트레일러의 `has_more` 필드는 정보 제공용일 뿐입니다. 이 버전의 API는 페이지네이션 커서를 제공하지 않습니다. 더 많은 결과를 가져오려면 `limit`를 높이거나(운영자가 설정한 `--web.search.max-limit`의 적용을 받음) `match[]`로 요청 범위를 좁히세요. 향후 버전의 API에서 커서가 추가될 수 있습니다.

공통 URL 쿼리 매개변수:

- `match[]=<series_selector>`: 검색 범위를 지정하는 데 사용하는 반복 가능한 시계열 셀렉터입니다. 선택 사항입니다.
- `search[]=<string>`: 이름이나 값과 매칭하는 반복 가능한 검색 문자열입니다. 여러 값에는 OR 의미 체계가 적용됩니다. 선택 사항입니다.
- `search_expr=<string>`: 이름이나 값과 매칭하는 불리언 검색 표현식입니다. 선택 사항입니다. 비어 있지 않은 `search[]` 값과 함께 사용할 수 없습니다. Prometheus는 빈 값을 없는 것으로 취급합니다. 공백만 있는 값은 비어 있는 것이 아니므로 Prometheus는 이에 대해 오류를 반환합니다. 요청에 `search_expr`가 반복되면 Prometheus는 첫 번째 값만 사용합니다. POST 요청에서는 본문의 값이 URL의 값보다 앞에 옵니다. 아래의 검색 표현식 문법을 참고하세요.
- `fuzz_threshold=<number>`: 0부터 100까지의 퍼지 임계값입니다. 선택 사항입니다. 값 0은 가장 낮은 퍼지 임계값입니다.
- `fuzz_alg=<subsequence | jarowinkler>`: 매칭 알고리즘입니다. 선택 사항입니다. 기본값은 `subsequence`입니다.
- `case_sensitive=<bool>`: 대소문자 구분 매칭을 켜거나 끕니다. 선택 사항입니다.
- `sort_by=<string>`: 정렬 모드입니다. 지원되는 값은 엔드포인트에 따라 다릅니다.
- `sort_dir=<asc | dsc>`: 정렬 방향입니다. 선택 사항입니다. `sort_by=alpha`일 때만 유효합니다.
- `include_score=<bool>`: 각 결과에 관련도 점수를 포함합니다. 선택 사항입니다.
- `start=<rfc3339 | unix_timestamp>`: 시작 타임스탬프입니다. 선택 사항입니다.
- `end=<rfc3339 | unix_timestamp>`: 종료 타임스탬프입니다. 선택 사항입니다.
- `limit=<number>`: 반환되는 결과의 최대 개수입니다. 선택 사항입니다. 기본값은 100입니다.
- `batch_size=<number>`: NDJSON 배치당 선호하는 결과 수입니다. 선택 사항입니다. 기본값은 100입니다. 1000과 실질적인 결과 제한으로 제한됩니다.

`start`와 `end` 매개변수는 결과를 선택한 시간 구간으로 좁힙니다. Prometheus는 데이터를 고정 크기 블록(보통 각각 2시간)에 저장하므로, 결과에는 그 구간을 약간 벗어난 시점에 활성이었던 시계열의 값이 포함될 수 있습니다.

`--enable-feature=metadata-default-time-range`가 설정되어 있고 `start`나 `end`를 생략하면 기본 시간 범위가 적용되고 응답에 경고가 포함됩니다. [메타데이터 기본 시간 범위](../feature_flags.md#metadata-default-time-range)를 참고하세요.

`/api/v1/search/metric_names`의 추가 매개변수:

- `include_metadata=<bool>`: 각 결과에 메트릭 메타데이터를 포함합니다.
- `sort_by=<alpha | score>`

메타데이터는 먼저 정확한 메트릭 이름으로 매칭한 다음, 해당 패밀리의 타입이 지원하는 접미사에 대해 메트릭 패밀리 이름으로 매칭합니다.

- 카운터: `_total`
- 히스토그램: `_bucket`, `_sum`, `_count`
- 게이지 히스토그램: `_bucket`, `_sum`, `_count`, `_gsum`, `_gcount`
- 서머리: `_sum`, `_count`
- 정보 메트릭: `_info`

이미 `_total`이나 `_info`로 끝나는 메트릭 패밀리 이름은 같은 접미사로 다시 매칭되지 않습니다. 예를 들어 `requests_total_total`은 `requests_total` 카운터의 메타데이터를 얻지 못합니다.

반환된 `type`, `help`, `unit`은 개별 시계열이 아니라 메트릭 패밀리를 설명합니다. 예를 들어 `http_request_duration_seconds_bucket`은 타입이 `histogram`으로 보고됩니다. 매칭은 활성 타깃의 메타데이터에 대해 이름으로 이루어지므로 최선 노력 방식입니다. 일치하는 메타데이터가 없으면 메타데이터 필드는 생략됩니다.

`/api/v1/search/label_names`의 추가 매개변수:

- `sort_by=<alpha | score>`

`/api/v1/search/label_values`의 추가 매개변수:

- `label=<label_name>`: 값을 검색할 레이블 이름입니다. 필수입니다.
- `sort_by=<alpha | score>`

`search_expr` 표현식은 `NOT`, `AND`, `OR`와 괄호로 용어를 결합합니다. `NOT`은 `AND`보다, `AND`는 `OR`보다 더 강하게 결합합니다. 연산자는 대소문자를 구분하지 않습니다. 각 연산자를 명시적으로 쓰세요. `http requests`는 유효하지 않지만 `http AND requests`는 유효합니다. 공백, 괄호 또는 연산자 단어가 포함된 용어를 검색하려면 큰따옴표로 묶습니다. 따옴표 안에서는 `\"`와 `\\`만 이스케이프로 사용할 수 있습니다.

긍정 용어는 그 위에 있는 `NOT` 연산자의 수가 짝수입니다. 부정 용어는 홀수이므로, `NOT NOT http`에서 용어 `http`는 긍정입니다. 모든 수락 경로에는 긍정 용어가 있어야 하므로 `NOT http`만으로는 유효하지 않습니다. 표현식은 최대 4096바이트, 32개의 용어, 16단계의 중첩을 가질 수 있습니다. 각 `NOT`과 각 괄호 그룹은 중첩 단계를 하나씩 추가합니다.

긍정 용어는 `fuzz_alg`, `fuzz_threshold`, `case_sensitive`와 함께 `search[]` 용어와 같은 매칭을 사용합니다. 부정 용어는 해당 용어를 부분 문자열로 포함하는 값만 제외합니다. 부정 용어의 퍼지 매칭은 값을 절대 제외하지 않습니다. 결과의 점수는 그 값을 수락하는 모든 경로에서 긍정 용어들의 평균 점수 중 가장 높은 값입니다.

이 예제는 자동 완성을 위해 메트릭 이름을 검색합니다.

```bash
curl -g 'http://localhost:9090/api/v1/search/metric_names?search[]=http_req&sort_by=score&include_metadata=true&limit=5'
```

```json
{"results":[{"name":"http_requests_total","type":"counter","help":"Total HTTP requests."}]}
{"status":"success","has_more":false,"returned":1}
```

이 예제는 `up` 메트릭 안에서 `instance` 레이블의 레이블 값을 검색합니다.

```bash
curl -g 'http://localhost:9090/api/v1/search/label_values?label=instance&match[]=up&search[]=909&sort_by=score'
```

```json
{"results":[{"value":"localhost:9090"},{"value":"localhost:9091"}]}
{"status":"success","has_more":true,"returned":2}
```

이 예제는 `http`를 포함하지만 `bucket`은 포함하지 않는 메트릭 이름을 검색합니다.

```bash
curl -G 'http://localhost:9090/api/v1/search/metric_names' --data-urlencode 'search_expr=http AND NOT bucket'
```

## 예시(exemplar) 쿼리

이 기능은 **실험적**이며 향후 바뀔 수 있습니다. 다음 엔드포인트는 특정 시간 범위의 유효한 PromQL 쿼리에 대한 예시(exemplar) 목록을 반환합니다.

```
GET /api/v1/query_exemplars
POST /api/v1/query_exemplars
```

URL 쿼리 매개변수:

- `query=<string>`: Prometheus 표현식 쿼리 문자열입니다.
- `start=<rfc3339 | unix_timestamp>`: 시작 타임스탬프입니다.
- `end=<rfc3339 | unix_timestamp>`: 종료 타임스탬프입니다.

```bash
curl -g 'http://localhost:9090/api/v1/query_exemplars?query=test_exemplar_metric_total&start=2020-09-14T15:22:25.479Z&end=2020-09-14T15:23:25.479Z'
```

```json
{
    "status": "success",
    "data": [
        {
            "seriesLabels": {
                "__name__": "test_exemplar_metric_total",
                "instance": "localhost:8090",
                "job": "prometheus",
                "service": "bar"
            },
            "exemplars": [
                {
                    "labels": {
                        "trace_id": "EpTxMJ40fUus7aGY"
                    },
                    "value": "6",
                    "timestamp": 1600096945.479
                }
            ]
        },
        {
            "seriesLabels": {
                "__name__": "test_exemplar_metric_total",
                "instance": "localhost:8090",
                "job": "prometheus",
                "service": "foo"
            },
            "exemplars": [
                {
                    "labels": {
                        "trace_id": "Olp9XHlq763ccsfa"
                    },
                    "value": "19",
                    "timestamp": 1600096955.479
                },
                {
                    "labels": {
                        "trace_id": "hCtjygkIHwAN9vs4"
                    },
                    "value": "20",
                    "timestamp": 1600096965.489
                }
            ]
        }
    ]
}
```

## 표현식 쿼리 결과 형식

표현식 쿼리는 `data` 부분의 `result` 프로퍼티에 다음 응답 값을 반환할 수 있습니다. `<sample_value>` 자리표시자는 수치 샘플 값입니다. JSON은 `NaN`, `Inf`, `-Inf` 같은 특수 부동소수점 값을 지원하지 않으므로, 샘플 값은 원시 숫자가 아니라 따옴표로 묶은 JSON 문자열로 전송됩니다.

`"histogram"`과 `"histograms"` 키는 응답에 네이티브 히스토그램이 있는 경우에만 나타납니다. 해당 자리표시자 `<histogram>`은 아래의 별도 절에서 자세히 설명합니다.

### 범위 벡터

범위 벡터는 결과 타입 `matrix`로 반환됩니다. 해당 `result` 프로퍼티는 다음 형식입니다.

```json
[
  {
    "metric": { "<label_name>": "<label_value>", ... },
    "values": [ [ <unix_time>, "<sample_value>" ], ... ],
    "histograms": [ [ <unix_time>, <histogram> ], ... ]
  },
  ...
]
```

각 시계열에는 `"values"` 키나 `"histograms"` 키 또는 둘 다 있을 수 있습니다. 주어진 타임스탬프에는 부동소수점 또는 히스토그램 타입 중 하나의 샘플만 있습니다.

시계열은 `metric`으로 정렬되어 반환됩니다. [`sort`](functions.md#sort)와 [`sort_by_label`](functions.md#sort_by_label) 같은 함수는 범위 벡터에 영향을 주지 않습니다.

### 인스턴트 벡터

인스턴트 벡터는 결과 타입 `vector`로 반환됩니다. 해당 `result` 프로퍼티는 다음 형식입니다.

```json
[
  {
    "metric": { "<label_name>": "<label_value>", ... },
    "value": [ <unix_time>, "<sample_value>" ],
    "histogram": [ <unix_time>, <histogram> ]
  },
  ...
]
```

각 시계열에는 `"value"` 키나 `"histogram"` 키 중 하나가 있을 수 있지만 둘 다 있을 수는 없습니다.

[`sort`](functions.md#sort)나 [`sort_by_label`](functions.md#sort_by_label) 같은 함수를 사용하지 않는 한 시계열이 특정 순서로 반환된다는 보장은 없습니다.

### 스칼라

스칼라 결과는 결과 타입 `scalar`로 반환됩니다. 해당 `result` 프로퍼티는 다음 형식입니다.

```json
[ <unix_time>, "<scalar_value>" ]
```

### 문자열

문자열 결과는 결과 타입 `string`으로 반환됩니다. 해당 `result` 프로퍼티는 다음 형식입니다.

```json
[ <unix_time>, "<string_value>" ]
```

### 네이티브 히스토그램

위에서 사용한 `<histogram>` 자리표시자의 형식은 다음과 같습니다.

```json
{
  "count": "<count_of_observations>",
  "sum": "<sum_of_observations>",
  "buckets": [ [ <boundary_rule>, "<left_boundary>", "<right_boundary>", "<count_in_bucket>" ], ... ]
}
```

`<boundary_rule>` 자리표시자는 0과 3 사이의 정수이며 의미는 다음과 같습니다.

* 0: “왼쪽 열림”(왼쪽 경계 제외, 오른쪽 경계 포함)
* 1: “오른쪽 열림”(왼쪽 경계 포함, 오른쪽 경계 제외)
* 2: “양쪽 열림”(양쪽 경계 모두 제외)
* 3: “양쪽 닫힘”(양쪽 경계 모두 포함)

현재 구현된 버킷 스키마에서 양수 버킷은 “왼쪽 열림”, 음수 버킷은 “오른쪽 열림”이고, 0 버킷(왼쪽 경계가 음수이고 오른쪽 경계가 양수)은 “양쪽 닫힘”이라는 점에 유의하세요.

## 스크레이프 풀

다음 엔드포인트는 설정된 모든 스크레이프 풀의 목록을 반환합니다.

```
GET /api/v1/scrape_pools
```

JSON 응답의 `data` 부분은 문자열 스크레이프 풀 이름의 목록입니다.

```bash
curl http://localhost:9090/api/v1/scrape_pools
```

```json
{
  "status": "success",
  "data": {
    "scrapePools": [
      "prometheus",
      "node_exporter",
      "blackbox"
    ]
  }
}
```

*v2.42에서 추가됨*

### 스크레이프 풀 설정

이 엔드포인트는 **실험적**이며 향후 바뀔 수 있습니다. 현재는 Prometheus 자체의 웹 UI에서 사용하도록 만들어졌습니다.

다음 엔드포인트는 스크레이프 풀의 실질적인 설정을 반환합니다. 여기에는 `scrape_config_files`를 통해 로드된 스크레이프 설정이 포함됩니다. 인증 자격 증명과 그 밖의 비밀은 가려집니다.

`scrapePool` 쿼리 매개변수는 필수이며 설정된 스크레이프 풀의 이름을 담아야 합니다.

```
GET /api/v1/scrape_pools/config?scrapePool=<scrape_pool_name>
```

```bash
curl -G http://localhost:9090/api/v1/scrape_pools/config \
  --data-urlencode 'scrapePool=prometheus'
```

```json
{
  "status": "success",
  "data": {
    "yaml": "job_name: prometheus\nscrape_interval: 15s\nscrape_timeout: 10s\nmetrics_path: /metrics\nscheme: http\n"
  }
}
```

## 타깃

다음 엔드포인트는 Prometheus 타깃 디스커버리의 현재 상태에 대한 개요를 반환합니다.

```
GET /api/v1/targets
```

기본적으로 활성 타깃과 제거된 타깃이 모두 응답에 포함됩니다. 제거된 타깃에는 설정된 경우 `keep_dropped_targets` 제한이 적용됩니다. `labels`는 레이블 재지정이 이루어진 뒤의 레이블 집합을 나타냅니다. `discoveredLabels`는 레이블 재지정이 이루어지기 전 서비스 디스커버리 중에 가져온 수정되지 않은 레이블을 나타냅니다.

```bash
curl http://localhost:9090/api/v1/targets
```

```json
{
  "status": "success",
  "data": {
    "activeTargets": [
      {
        "discoveredLabels": {
          "__address__": "127.0.0.1:9090",
          "__metrics_path__": "/metrics",
          "__scheme__": "http",
          "job": "prometheus"
        },
        "labels": {
          "instance": "127.0.0.1:9090",
          "job": "prometheus"
        },
        "scrapePool": "prometheus",
        "scrapeUrl": "http://127.0.0.1:9090/metrics",
        "globalUrl": "http://example-prometheus:9090/metrics",
        "lastError": "",
        "lastScrape": "2017-01-17T15:07:44.723715405+01:00",
        "lastScrapeDuration": 0.050688943,
        "health": "up",
        "scrapeInterval": "1m",
        "scrapeTimeout": "10s"
      }
    ],
    "droppedTargets": [
      {
        "discoveredLabels": {
          "__address__": "127.0.0.1:9100",
          "__always_scrape_classic_histograms__": "false",
          "__convert_classic_histograms_to_nhcb__": "false",
          "__metrics_path__": "/metrics",
          "__scheme__": "http",
          "__scrape_interval__": "1m",
          "__scrape_native_histograms__": "false",
          "__scrape_timeout__": "10s",
          "job": "node"
        },
        "scrapePool": "node"
      }
    ]
  }
}
```

`state` 쿼리 매개변수를 사용하면 호출자가 활성 타깃이나 제거된 타깃으로 필터링할 수 있습니다(예: `state=active`, `state=dropped`, `state=any`). 필터링되어 제외된 타깃에 대해서도 빈 배열이 반환된다는 점에 유의하세요. 다른 값은 무시됩니다.

```bash
curl 'http://localhost:9090/api/v1/targets?state=active'
```

```json
{
  "status": "success",
  "data": {
    "activeTargets": [
      {
        "discoveredLabels": {
          "__address__": "127.0.0.1:9090",
          "__metrics_path__": "/metrics",
          "__scheme__": "http",
          "job": "prometheus"
        },
        "labels": {
          "instance": "127.0.0.1:9090",
          "job": "prometheus"
        },
        "scrapePool": "prometheus",
        "scrapeUrl": "http://127.0.0.1:9090/metrics",
        "globalUrl": "http://example-prometheus:9090/metrics",
        "lastError": "",
        "lastScrape": "2017-01-17T15:07:44.723715405+01:00",
        "lastScrapeDuration": 50688943,
        "health": "up"
      }
    ],
    "droppedTargets": []
  }
}
```

`scrapePool` 쿼리 매개변수를 사용하면 호출자가 스크레이프 풀 이름으로 필터링할 수 있습니다.

```bash
curl 'http://localhost:9090/api/v1/targets?scrapePool=node_exporter'
```

```json
{
  "status": "success",
  "data": {
    "activeTargets": [
      {
        "discoveredLabels": {
          "__address__": "127.0.0.1:9091",
          "__metrics_path__": "/metrics",
          "__scheme__": "http",
          "job": "node_exporter"
        },
        "labels": {
          "instance": "127.0.0.1:9091",
          "job": "node_exporter"
        },
        "scrapePool": "node_exporter",
        "scrapeUrl": "http://127.0.0.1:9091/metrics",
        "globalUrl": "http://example-prometheus:9091/metrics",
        "lastError": "",
        "lastScrape": "2017-01-17T15:07:44.723715405+01:00",
        "lastScrapeDuration": 50688943,
        "health": "up"
      }
    ],
    "droppedTargets": []
  }
}
```

## 레이블 재지정 단계

이 엔드포인트는 **실험적**이며 향후 바뀔 수 있습니다. 현재는 Prometheus 자체의 웹 UI에서만 사용하도록 만들어졌으며, 엔드포인트 이름과 반환되는 정확한 형식은 Prometheus 버전마다 바뀔 수 있습니다. UI에서 더 이상 필요하지 않으면 다시 제거될 수도 있습니다.

다음 엔드포인트는 레이블 재지정 규칙과 그 규칙이 주어진 타깃의 레이블 집합에 미치는 영향을 단계별 목록으로 반환합니다.

```
GET /api/v1/targets/relabel_steps
```

URL 쿼리 매개변수:

- `scrapePool=<string>`: 적용할 레이블 재지정 규칙을 결정하는 데 사용하는 타깃의 스크레이프 풀 이름입니다. 필수입니다.
- `labels=<string>`: 레이블 재지정이 적용되기 전 타깃의 레이블 집합이 들어 있는 JSON 객체입니다. 필수입니다.

다음 예제는 `prometheus` 스크레이프 풀에서 레이블 집합이 `{"__address__": "localhost:9090", "job": "prometheus"}`인 발견된 타깃의 레이블 재지정 단계를 반환합니다.

```bash
curl -g 'http://localhost:9090/api/v1/targets/relabel_steps?scrapePool=prometheus&labels={"__address__":"localhost:9090","job":"prometheus"}'
```

```json
{
   "data" : {
      "steps" : [
         {
            "keep" : true,
            "output" : {
               "__address__" : "localhost:9090",
               "env" : "development",
               "job" : "prometheus"
            },
            "rule" : {
               "action" : "replace",
               "regex" : "(.*)",
               "replacement" : "development",
               "separator" : ";",
               "target_label" : "env"
            }
         },
         {
            "keep" : false,
            "output" : {},
            "rule" : {
               "action" : "drop",
               "regex" : "localhost:.*",
               "replacement" : "$1",
               "separator" : ";",
               "source_labels" : [
                  "__address__"
               ]
            }
         }
      ]
   },
   "status" : "success"
}
```

## 규칙

`/rules` API 엔드포인트는 현재 로드된 경보 규칙과 기록 규칙의 목록을 반환합니다. 또한 각 경보 규칙에 대해 Prometheus 인스턴스가 발생시킨 현재 활성 경보를 반환합니다.

`/rules` 엔드포인트는 비교적 새로우므로 전체 API v1과 같은 안정성 보장을 제공하지 않습니다.

```
GET /api/v1/rules
```

URL 쿼리 매개변수:

- `type=alert|record`: 경보 규칙만(예: `type=alert`) 또는 기록 규칙만(예: `type=record`) 반환합니다. 매개변수가 없거나 비어 있으면 필터링하지 않습니다.
- `rule_name[]=<string>`: 주어진 규칙 이름을 가진 규칙만 반환합니다. 매개변수가 반복되면 제공된 이름 중 하나를 가진 규칙이 반환됩니다. 그룹의 모든 규칙이 필터링되면 그 그룹은 반환되지 않습니다. 매개변수가 없거나 비어 있으면 필터링하지 않습니다.
- `rule_group[]=<string>`: 주어진 규칙 그룹 이름을 가진 규칙만 반환합니다. 매개변수가 반복되면 제공된 규칙 그룹 이름 중 하나를 가진 규칙이 반환됩니다. 매개변수가 없거나 비어 있으면 필터링하지 않습니다.
- `file[]=<string>`: 주어진 파일 경로를 가진 규칙만 반환합니다. 매개변수가 반복되면 제공된 파일 경로 중 하나를 가진 규칙이 반환됩니다. 매개변수가 없거나 비어 있으면 필터링하지 않습니다.
- `exclude_alerts=<bool>`: 규칙만 반환하고 활성 경보는 반환하지 않습니다.
- `match[]=<label_selector>`: 설정된 레이블이 레이블 셀렉터를 만족하는 규칙만 반환합니다. 매개변수가 반복되면 레이블 셀렉터 집합 중 하나와 일치하는 규칙이 반환됩니다. 매칭은 (경보 규칙의 경우) 템플릿 확장 후의 값이 아니라 각 규칙의 정의에 있는 레이블을 기준으로 한다는 점에 유의하세요. 선택 사항입니다.
- `group_limit=<number>`: `group_limit` 매개변수를 사용하면 단일 응답에서 반환되는 규칙 그룹 수의 제한을 지정할 수 있습니다. 전체 규칙 그룹 수가 지정한 `group_limit` 값을 넘으면 응답에 `groupNextToken` 프로퍼티가 포함됩니다. 이후 요청의 `group_next_token` 매개변수에 이 `groupNextToken` 프로퍼티의 값을 사용하여 나머지 규칙 그룹을 페이지 단위로 조회할 수 있습니다. 최종 응답에는 `groupNextToken` 프로퍼티가 없으며, 이는 사용 가능한 모든 규칙 그룹을 가져왔음을 나타냅니다. 페이지네이션 과정에서 규칙 그룹이 수정되는 경우 응답의 일관성은 보장되지 않는다는 점에 유의하세요.
- `group_next_token`: `group_limit` 프로퍼티가 설정된 이전 요청에서 반환된 페이지네이션 토큰입니다. 페이지네이션 토큰은 많은 수의 규칙 그룹을 반복적으로 페이지 단위로 조회하는 데 사용됩니다. `group_next_token` 매개변수를 사용하려면 `group_limit` 매개변수도 있어야 합니다. 규칙 그룹을 페이지 단위로 조회하는 동안 다음 토큰에 해당하는 규칙 그룹이 제거되면 상태 코드 400의 응답이 반환됩니다.

```bash
curl http://localhost:9090/api/v1/rules
```

```json
{
    "data": {
        "groups": [
            {
                "rules": [
                    {
                        "alerts": [
                            {
                                "activeAt": "2018-07-04T20:27:12.60602144+02:00",
                                "annotations": {
                                    "summary": "High request latency"
                                },
                                "labels": {
                                    "alertname": "HighRequestLatency",
                                    "severity": "page"
                                },
                                "state": "firing",
                                "value": "1e+00"
                            }
                        ],
                        "annotations": {
                            "summary": "High request latency"
                        },
                        "duration": 600,
                        "health": "ok",
                        "labels": {
                            "severity": "page"
                        },
                        "name": "HighRequestLatency",
                        "query": "job:request_latency_seconds:mean5m{job=\"myjob\"} > 0.5",
                        "type": "alerting"
                    },
                    {
                        "health": "ok",
                        "name": "job:http_inprogress_requests:sum",
                        "query": "sum by (job) (http_inprogress_requests)",
                        "type": "recording"
                    }
                ],
                "file": "/rules.yaml",
                "interval": 60,
                "limit": 0,
                "name": "example"
            }
        ]
    },
    "status": "success"
}
```

## 경보

`/alerts` 엔드포인트는 모든 활성 경보의 목록을 반환합니다.

`/alerts` 엔드포인트는 비교적 새로우므로 전체 API v1과 같은 안정성 보장을 제공하지 않습니다.

```
GET /api/v1/alerts
```

```bash
curl http://localhost:9090/api/v1/alerts
```

```json
{
    "data": {
        "alerts": [
            {
                "activeAt": "2018-07-04T20:27:12.60602144+02:00",
                "annotations": {},
                "labels": {
                    "alertname": "my-alert"
                },
                "state": "firing",
                "value": "1e+00"
            }
        ]
    },
    "status": "success"
}
```

## 타깃 메타데이터 쿼리

다음 엔드포인트는 현재 타깃에서 스크레이프하는 메트릭에 대한 메타데이터를 반환합니다. 이 엔드포인트에는 타깃에서 직접 스크레이프한 메타데이터만 반환된다는 제한이 있습니다. Remote-Write나 OTLP로 Prometheus에 전송된 메타데이터는 이 엔드포인트에 포함되지 않으며 UI의 "Explore Metrics"에도 표시되지 않습니다. 이 기능은 **실험적**이며 향후 바뀔 수 있습니다.

```
GET /api/v1/targets/metadata
```

URL 쿼리 매개변수:

- `match_target=<label_selectors>`: 레이블 집합으로 타깃을 매칭하는 레이블 셀렉터입니다. 비워 두면 모든 타깃이 선택됩니다.
- `metric=<string>`: 메타데이터를 가져올 메트릭 이름입니다. 비워 두면 모든 메트릭 메타데이터를 가져옵니다.
- `limit=<number>`: 매칭할 타깃의 최대 개수입니다.

쿼리 결과의 `data` 부분은 메트릭 메타데이터와 타깃 레이블 집합이 들어 있는 객체 목록으로 이루어집니다.

다음 예제는 레이블이 `job="prometheus"`인 처음 두 타깃에서 `go_goroutines` 메트릭의 모든 메타데이터 항목을 반환합니다.

```bash
curl -G http://localhost:9091/api/v1/targets/metadata \
    --data-urlencode 'metric=go_goroutines' \
    --data-urlencode 'match_target={job="prometheus"}' \
    --data-urlencode 'limit=2'
```

```json
{
  "status": "success",
  "data": [
    {
      "target": {
        "instance": "127.0.0.1:9090",
        "job": "prometheus"
      },
      "type": "gauge",
      "help": "Number of goroutines that currently exist.",
      "unit": ""
    },
    {
      "target": {
        "instance": "127.0.0.1:9091",
        "job": "prometheus"
      },
      "type": "gauge",
      "help": "Number of goroutines that currently exist.",
      "unit": ""
    }
  ]
}
```

다음 예제는 레이블이 `instance="127.0.0.1:9090"`인 모든 타깃에 대해 모든 메트릭의 메타데이터를 반환합니다.

```bash
curl -G http://localhost:9091/api/v1/targets/metadata \
    --data-urlencode 'match_target={instance="127.0.0.1:9090"}'
```

```json
{
  "status": "success",
  "data": [
    // ...
    {
      "target": {
        "instance": "127.0.0.1:9090",
        "job": "prometheus"
      },
      "metric": "prometheus_treecache_zookeeper_failures_total",
      "type": "counter",
      "help": "The total number of ZooKeeper failures.",
      "unit": ""
    },
    {
      "target": {
        "instance": "127.0.0.1:9090",
        "job": "prometheus"
      },
      "metric": "prometheus_tsdb_reloads_total",
      "type": "counter",
      "help": "Number of times the database reloaded block data from disk.",
      "unit": ""
    },
    // ...
  ]
}
```

## 메트릭 메타데이터 쿼리

현재 타깃에서 스크레이프하는 메트릭에 대한 메타데이터를 반환합니다. 그러나 타깃 정보는 제공하지 않습니다. 이 기능은 **실험적**으로 간주되며 향후 바뀔 수 있습니다.

```
GET /api/v1/metadata
```

URL 쿼리 매개변수:

- `limit=<number>`: 반환할 메트릭의 최대 개수입니다.
- `limit_per_metric=<number>`: 메트릭당 반환할 메타데이터의 최대 개수입니다.
- `metric=<string>`: 메타데이터를 필터링할 메트릭 이름입니다. 비워 두면 모든 메트릭 메타데이터를 가져옵니다.

쿼리 결과의 `data` 부분은 각 키가 메트릭 이름이고 각 값이 모든 타깃에서 그 메트릭 이름에 대해 노출된 고유한 메타데이터 객체의 목록인 객체로 이루어집니다.

다음 예제는 메트릭 두 개를 반환합니다. 메트릭 `http_requests_total`의 목록에 객체가 둘 이상 있다는 점에 유의하세요. 적어도 하나의 타깃에서 `HELP` 값이 나머지와 일치하지 않는 것입니다.

```bash
curl -G http://localhost:9090/api/v1/metadata?limit=2
```

```json
{
  "status": "success",
  "data": {
    "cortex_ring_tokens": [
      {
        "type": "gauge",
        "help": "Number of tokens in the ring",
        "unit": ""
      }
    ],
    "http_requests_total": [
      {
        "type": "counter",
        "help": "Number of HTTP requests",
        "unit": ""
      },
      {
        "type": "counter",
        "help": "Amount of HTTP requests",
        "unit": ""
      }
    ]
  }
}
```

다음 예제는 각 메트릭에 대해 메타데이터 항목을 하나만 반환합니다.

```bash
curl -G http://localhost:9090/api/v1/metadata?limit_per_metric=1
```

```json
{
  "status": "success",
  "data": {
    "cortex_ring_tokens": [
      {
        "type": "gauge",
        "help": "Number of tokens in the ring",
        "unit": ""
      }
    ],
    "http_requests_total": [
      {
        "type": "counter",
        "help": "Number of HTTP requests",
        "unit": ""
      }
    ]
  }
}
```

다음 예제는 메트릭 `http_requests_total`의 메타데이터만 반환합니다.

```bash
curl -G http://localhost:9090/api/v1/metadata?metric=http_requests_total
```

```json
{
  "status": "success",
  "data": {
    "http_requests_total": [
      {
        "type": "counter",
        "help": "Number of HTTP requests",
        "unit": ""
      },
      {
        "type": "counter",
        "help": "Amount of HTTP requests",
        "unit": ""
      }
    ]
  }
}
```

## Alertmanagers

다음 엔드포인트는 Prometheus Alertmanager 디스커버리의 현재 상태에 대한 개요를 반환합니다.

```
GET /api/v1/alertmanagers
```

활성 Alertmanager와 제거된 Alertmanager가 모두 응답에 포함됩니다.

```bash
curl http://localhost:9090/api/v1/alertmanagers
```

```json
{
  "status": "success",
  "data": {
    "activeAlertmanagers": [
      {
        "url": "http://127.0.0.1:9090/api/v1/alerts"
      }
    ],
    "droppedAlertmanagers": [
      {
        "url": "http://127.0.0.1:9093/api/v1/alerts"
      }
    ]
  }
}
```

## 상태

다음 상태 엔드포인트는 현재 Prometheus 설정을 노출합니다.

### 설정

다음 엔드포인트는 현재 로드된 설정 파일을 반환합니다.

```
GET /api/v1/status/config
```

설정은 덤프된 YAML 파일로 반환됩니다. YAML 라이브러리의 제한으로 YAML 주석은 포함되지 않습니다.

```bash
curl http://localhost:9090/api/v1/status/config
```

```json
{
  "status": "success",
  "data": {
    "yaml": "<content of the loaded config file in YAML>",
  }
}
```

### 플래그

다음 엔드포인트는 Prometheus가 설정된 플래그 값을 반환합니다.

```
GET /api/v1/status/flags
```

모든 값의 결과 타입은 `string`입니다.

```bash
curl http://localhost:9090/api/v1/status/flags
```

```json
{
  "status": "success",
  "data": {
    "alertmanager.notification-queue-capacity": "10000",
    "alertmanager.timeout": "10s",
    "log.level": "info",
    "query.lookback-delta": "5m",
    "query.max-concurrency": "20",
    ...
  }
}
```

*v2.2에서 추가됨*

### 런타임 정보

다음 엔드포인트는 Prometheus 서버에 대한 다양한 런타임 정보 프로퍼티를 반환합니다.

```
GET /api/v1/status/runtimeinfo
```

반환되는 값의 타입은 런타임 프로퍼티의 성격에 따라 다릅니다.

```bash
curl http://localhost:9090/api/v1/status/runtimeinfo
```

```json
{
  "status": "success",
  "data": {
    "startTime": "2019-11-02T17:23:59.301361365+01:00",
    "CWD": "/",
    "hostname" : "DESKTOP-717H17Q",
    "serverTime": "2025-01-05T18:27:33Z",
    "reloadConfigSuccess": true,
    "lastConfigTime": "2019-11-02T17:23:59+01:00",
    "timeSeriesCount": 873,
    "corruptionCount": 0,
    "goroutineCount": 48,
    "GOMAXPROCS": 4,
    "GOGC": "",
    "GODEBUG": "",
    "storageRetention": "15d"
  }
}
```

!!! note

    반환되는 정확한 런타임 프로퍼티는 Prometheus 버전 사이에 예고 없이 바뀔 수 있습니다.

*v2.14에서 추가됨*

### 빌드 정보

다음 엔드포인트는 Prometheus 서버에 대한 다양한 빌드 정보 프로퍼티를 반환합니다.

```
GET /api/v1/status/buildinfo
```

모든 값의 결과 타입은 `string`입니다.

```bash
curl http://localhost:9090/api/v1/status/buildinfo
```

```json
{
  "status": "success",
  "data": {
    "version": "2.13.1",
    "revision": "cb7cbad5f9a2823a622aaa668833ca04f50a0ea7",
    "branch": "master",
    "buildUser": "julius@desktop",
    "buildDate": "20191102-16:19:59",
    "goVersion": "go1.13.1"
  }
}
```

!!! note

    반환되는 정확한 빌드 프로퍼티는 Prometheus 버전 사이에 예고 없이 바뀔 수 있습니다.

*v2.14에서 추가됨*

### TSDB 통계

다음 엔드포인트는 Prometheus TSDB에 대한 다양한 카디널리티 통계를 반환합니다.

```
GET /api/v1/status/tsdb
```
URL 쿼리 매개변수:

- `limit=<number>`: 각 통계 집합에서 반환되는 항목 수를 주어진 수로 제한합니다. 기본적으로 10개 항목이 반환됩니다. 허용되는 최대 제한은 10000입니다.

쿼리 결과의 `data` 부분은 다음으로 이루어집니다.

- **headStats**: TSDB의 헤드 블록에 대한 다음 데이터를 제공합니다.
    - **numSeries**: 시계열 수입니다.
    - **chunkCount**: 청크 수입니다.
    - **minTime**: 현재 최소 타임스탬프(밀리초)입니다.
    - **maxTime**: 현재 최대 타임스탬프(밀리초)입니다.
- **seriesCountByMetricName:** 메트릭 이름과 해당 시계열 수의 목록을 제공합니다.
- **labelValueCountByLabelName:** 레이블 이름과 해당 값 수의 목록을 제공합니다.
- **memoryInBytesByLabelName** 레이블 이름과 바이트 단위 메모리 사용량의 목록을 제공합니다. 메모리 사용량은 주어진 레이블 이름의 모든 값의 길이를 더해 계산합니다.
- **seriesCountByLabelPair** 레이블 값 쌍과 해당 시계열 수의 목록을 제공합니다.

```bash
curl http://localhost:9090/api/v1/status/tsdb
```

```json
{
  "status": "success",
  "data": {
    "headStats": {
      "numSeries": 508,
      "chunkCount": 937,
      "minTime": 1591516800000,
      "maxTime": 1598896800143,
    },
    "seriesCountByMetricName": [
      {
        "name": "net_conntrack_dialer_conn_failed_total",
        "value": 20
      },
      {
        "name": "prometheus_http_request_duration_seconds_bucket",
        "value": 20
      }
    ],
    "labelValueCountByLabelName": [
      {
        "name": "__name__",
        "value": 211
      },
      {
        "name": "event",
        "value": 3
      }
    ],
    "memoryInBytesByLabelName": [
      {
        "name": "__name__",
        "value": 8266
      },
      {
        "name": "instance",
        "value": 28
      }
    ],
    "seriesCountByLabelValuePair": [
      {
        "name": "job=prometheus",
        "value": 425
      },
      {
        "name": "instance=localhost:9090",
        "value": 425
      }
    ]
  }
}
```

*v3.6.0에서 추가됨*

### TSDB 블록

!!! note

    이 엔드포인트는 **실험적**이며 향후 바뀔 수 있습니다. 엔드포인트 이름과 반환되는 데이터의 정확한 형식은 Prometheus 버전 사이에 바뀔 수 있습니다. 이 엔드포인트가 **반환하는 정확한 메타데이터**는 구현 세부 사항이며 향후 Prometheus 버전에서 바뀔 수 있습니다.

다음 엔드포인트는 현재 로드된 TSDB 블록과 그 메타데이터의 목록을 반환합니다.

```
GET /api/v1/status/tsdb/blocks
```

이 엔드포인트는 각 블록에 대해 다음 정보를 반환합니다.

- `ulid`: 블록의 고유 ID입니다.
- `minTime`: 블록의 최소 타임스탬프(밀리초)입니다.
- `maxTime`: 블록의 최대 타임스탬프(밀리초)입니다.
- `stats`:
    - `numSeries`: 블록의 시계열 수입니다.
    - `numSamples`: 블록의 샘플 수입니다.
    - `numChunks`: 블록의 청크 수입니다.
- `compaction`:
    - `level`: 블록의 컴팩션 수준입니다.
    - `sources`: 이 블록을 컴팩션하는 데 사용된 원본 블록의 ULID 목록입니다.
- `version`: 블록 버전입니다.

```bash
curl http://localhost:9090/api/v1/status/tsdb/blocks
```

```json
{
  "status": "success",
  "data": {
    "blocks": [
      {
        "ulid": "01JZ8JKZY6XSK3PTDP9ZKRWT60",
        "minTime": 1750860620060,
        "maxTime": 1750867200000,
        "stats": {
          "numSamples": 13701,
          "numSeries": 716,
          "numChunks": 716
        },
        "compaction": {
          "level": 1,
          "sources": [
            "01JZ8JKZY6XSK3PTDP9ZKRWT60"
          ]
        },
        "version": 1
      }
    ]
  }
}
```

*v2.15에서 추가됨*

### WAL 재생 통계

다음 엔드포인트는 WAL 재생에 대한 정보를 반환합니다.

```
GET /api/v1/status/walreplay
```

- **read**: 지금까지 재생된 세그먼트 수입니다.
- **total**: 재생해야 하는 전체 세그먼트 수입니다.
- **progress**: 재생 진행률입니다(0 - 100%).
- **state**: 재생 상태입니다. 가능한 상태는 다음과 같습니다.
    - **waiting**: 재생이 시작되기를 기다리는 중입니다.
    - **in progress**: 재생이 진행 중입니다.
    - **done**: 재생이 끝났습니다.

```bash
curl http://localhost:9090/api/v1/status/walreplay
```

```json
{
  "status": "success",
  "data": {
    "min": 2,
    "max": 5,
    "current": 40,
    "state": "in progress"
  }
}
```

!!! note

    이 엔드포인트는 서버가 준비됨으로 표시되기 전에도 사용할 수 있으며, WAL 재생 진행 상황을 쉽게 모니터링할 수 있도록 실시간으로 업데이트됩니다.

*v2.28에서 추가됨*

### 자체 메트릭

!!! note

    이 엔드포인트는 **실험적**이며 향후 바뀔 수 있습니다.

다음 엔드포인트는 내부 클라이언트 레지스트리에 있는 Prometheus 자체의 계측 메트릭을 구조화된 JSON으로 반환합니다. 이는 `/metrics` 엔드포인트에서 Prometheus 텍스트 노출 형식으로 노출되는 것과 같은 메트릭이지만, 웹 UI가 프로그래밍 방식으로 접근할 수 있도록 JSON으로 반환됩니다.

응답은 `io.prometheus.client.MetricFamily` 프로토콜 버퍼 메시지의 표준 [ProtoJSON](https://protobuf.dev/programming-guides/json/) 표현을 사용합니다.

```
GET /api/v1/status/self_metrics
```

URL 쿼리 매개변수:

- `metric_name_pattern=<string>`: 메트릭 이름에 대한 정규식 필터입니다(PromQL 레이블 매처처럼 양끝이 완전히 고정됨). 이름이 패턴과 완전히 일치하는 메트릭 패밀리만 반환됩니다. 예를 들어 `metric_name_pattern=prometheus_tsdb_.*`는 이름이 `prometheus_tsdb_`로 시작하는 모든 메트릭 패밀리를 반환합니다. 선택 사항입니다. 생략하면 모든 메트릭 패밀리가 반환됩니다.

반환되는 각 메트릭 패밀리는 ProtoJSON으로 인코딩된 `MetricFamily`이며 다음을 포함합니다.

- **name**: 메트릭 이름입니다.
- **help**: 메트릭 도움말 문자열입니다.
- **type**: 메트릭 타입입니다(`COUNTER`, `GAUGE`, `SUMMARY`, `HISTOGRAM`, `UNTYPED`).
- **unit**: 설정된 경우 메트릭 단위입니다(선택 사항).
- **metric**: 개별 메트릭의 목록이며, 각각 다음을 포함합니다.
    - **label**: `{name, value}` 레이블 쌍의 목록입니다.
    - **gauge**, **counter**, **summary**, **histogram** 또는 **untyped**: 타입별 메트릭 데이터입니다.

```bash
curl 'http://localhost:9090/api/v1/status/self_metrics?metric_name_pattern=prometheus_build_info'
```

```json
{
  "status": "success",
  "data": [
    {
      "name": "prometheus_build_info",
      "help": "A metric with a constant '1' value labeled by version, revision, branch, goversion from which prometheus was built, and the goos and goarch for the build.",
      "type": "GAUGE",
      "metric": [
        {
          "label": [
            { "name": "branch", "value": "main" },
            { "name": "goarch", "value": "amd64" },
            { "name": "goos", "value": "linux" },
            { "name": "goversion", "value": "go1.26.1-X:nodwarf5" },
            { "name": "revision", "value": "7b5a4090e38d9e1ad7697c7641234f4ed135a6c7" },
            { "name": "tags", "value": "netgo,builtinassets" },
            { "name": "version", "value": "3.11.0-rc.0" }
          ],
          "gauge": {
            "value": 1
          }
        }
      ]
    }
  ]
}
```

## TSDB 관리자 API
고급 사용자를 위해 데이터베이스 기능을 노출하는 API입니다. `--web.enable-admin-api`를 설정하지 않으면 이 API들은 활성화되지 않습니다.

### 스냅샷
Snapshot은 현재의 모든 데이터에 대한 스냅샷을 TSDB 데이터 디렉터리 아래의 `snapshots/<datetime>-<rand>`에 만들고 그 디렉터리를 응답으로 반환합니다. 선택적으로 헤드 블록에만 있고 아직 디스크로 컴팩션되지 않은 데이터의 스냅샷을 건너뛸 수 있습니다.

```
POST /api/v1/admin/tsdb/snapshot
PUT /api/v1/admin/tsdb/snapshot
```

URL 쿼리 매개변수:

- `skip_head=<bool>`: 헤드 블록에 있는 데이터를 건너뜁니다. 선택 사항입니다.

```bash
curl -XPOST http://localhost:9090/api/v1/admin/tsdb/snapshot
```

```json
{
  "status": "success",
  "data": {
    "name": "20171210T211224Z-2be650b6d019eb54"
  }
}
```
이제 스냅샷이 `<data-dir>/snapshots/20171210T211224Z-2be650b6d019eb54`에 있습니다.

*v2.1에서 추가되었으며 v2.9부터 PUT을 지원함*

### 시계열 삭제
DeleteSeries는 시간 범위에서 선택한 시계열의 데이터를 삭제합니다. 실제 데이터는 여전히 디스크에 있으며 향후 컴팩션에서 정리되거나, [Clean Tombstones](#clean-tombstones) 엔드포인트를 호출해 명시적으로 정리할 수 있습니다.

성공하면 `204`가 반환됩니다.

```
POST /api/v1/admin/tsdb/delete_series
PUT /api/v1/admin/tsdb/delete_series
```

URL 쿼리 매개변수:

- `match[]=<series_selector>`: 삭제할 시계열을 선택하는 반복 가능한 레이블 매처 인수입니다. `match[]` 인수를 하나 이상 제공해야 합니다.
- `start=<rfc3339 | unix_timestamp>`: 시작 타임스탬프입니다. 선택 사항이며 기본값은 가능한 최소 시간입니다.
- `end=<rfc3339 | unix_timestamp>`: 종료 타임스탬프입니다. 선택 사항이며 기본값은 가능한 최대 시간입니다.

시작 시간과 종료 시간을 모두 지정하지 않으면 데이터베이스에서 일치하는 시계열의 모든 데이터가 지워집니다.

예제:

```bash
curl -X POST \
  -g 'http://localhost:9090/api/v1/admin/tsdb/delete_series?match[]=up&match[]=process_start_time_seconds{job="prometheus"}'
```

!!! note

    이 엔드포인트는 시계열의 샘플을 삭제된 것으로 표시하지만, 영향을 받는 시간 범위의 메타데이터 쿼리에서 관련 시계열 메타데이터가 계속 반환되는 것을 (툼스톤을 정리한 뒤에도) 반드시 막지는 않습니다. 메타데이터 삭제의 정확한 범위는 향후 바뀔 수 있는 구현 세부 사항입니다.

*v2.1에서 추가되었으며 v2.9부터 PUT을 지원함*

### 툼스톤 정리
CleanTombstones는 디스크에서 삭제된 데이터를 제거하고 기존 툼스톤을 정리합니다. 시계열을 삭제한 뒤 공간을 확보하는 데 사용할 수 있습니다.

성공하면 `204`가 반환됩니다.

```
POST /api/v1/admin/tsdb/clean_tombstones
PUT /api/v1/admin/tsdb/clean_tombstones
```

매개변수나 본문을 받지 않습니다.

```bash
curl -XPOST http://localhost:9090/api/v1/admin/tsdb/clean_tombstones
```

*v2.1에서 추가되었으며 v2.9부터 PUT을 지원함*

## 원격 쓰기 수신기

Prometheus를 Prometheus 원격 쓰기 프로토콜의 수신기로 설정할 수 있습니다. 이는 샘플을 수집하는 효율적인 방법으로 간주되지 않습니다. 볼륨이 적은 특정 사용 사례에 주의해서 사용하세요. 스크레이프를 통한 수집을 대체하여 Prometheus를 푸시 기반 메트릭 수집 시스템으로 바꾸는 데는 적합하지 않습니다.

`--web.enable-remote-write-receiver`를 설정하여 원격 쓰기 수신기를 활성화합니다. 활성화하면 원격 쓰기 수신기 엔드포인트는 `/api/v1/write`입니다. 자세한 내용은 [여기](../storage.md#overview)에서 볼 수 있습니다.

*v2.33에서 추가됨*

## 원격 읽기

`POST /api/v1/read`

Prometheus는 외부 시스템(예: Thanos)이 TSDB에서 데이터를 읽을 수 있도록 원격 읽기 엔드포인트를 노출합니다.

자세한 내용은 [원격 읽기 API 문서](remote_read_api.md)와 [원격 엔드포인트 및 저장소](../../operating/integrations.md#remote-endpoints-and-storage) 가이드를 참고하세요.

## OTLP 수신기

Prometheus를 OTLP 메트릭 프로토콜의 수신기로 설정할 수 있습니다. 이는 샘플을 수집하는 효율적인 방법으로 간주되지 않습니다. 볼륨이 적은 특정 사용 사례에 주의해서 사용하세요. 스크레이프를 통한 수집을 대체하는 데는 적합하지 않습니다.

`--web.enable-otlp-receiver`를 설정하여 OTLP 수신기를 활성화합니다. 활성화하면 OTLP 수신기 엔드포인트는 `/api/v1/otlp/v1/metrics`입니다.

*v2.47에서 추가됨*

### OTLP 델타

Prometheus는 델타 시간성을 가진 수신 OTLP 메트릭을 기본적으로 수집하고, 변환 없이 원시 샘플 값을 저장할 수 있습니다.

네이티브 델타 수집을 활성화하려면 `--enable-feature=otlp-native-delta-ingestion`을 전달합니다. OTLP 시작 타임스탬프를 유지하고 PromQL 비율 계산에 사용하려면 `st-storage`와 `use-start-timestamps`도 활성화합니다. 자세한 내용은 [OTLP 네이티브 델타 지원](../feature_flags.md#otlp-native-delta-support)을 참고하세요.

*v3.4에서 추가됨. 시작 타임스탬프를 인식하는 쿼리는 v3.12에서 추가됨.*

OpenTelemetry Collector의 [deltatocumulative 프로세서](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/deltatocumulativeprocessor)를 사용해 델타 메트릭을 누적 메트릭으로 변환하는 이전의 `--enable-feature=otlp-deltatocumulative` 플래그는 사용 중단되었으며 향후 메이저 버전에서 제거될 예정입니다.

## 알림

다음 엔드포인트는 Prometheus 서버 자체에 관한 활성 상태 알림 정보를 제공합니다. 알림은 웹 UI에서 사용됩니다.

이 엔드포인트들은 **실험적**입니다. 향후 바뀔 수 있습니다.

### 활성 알림

`/api/v1/notifications` 엔드포인트는 현재 활성인 모든 알림의 목록을 반환합니다.

```
GET /api/v1/notifications
```

예제:

```bash
curl http://localhost:9090/api/v1/notifications
```

```
{
  "status": "success",
  "data": [
    {
      "text": "Prometheus is shutting down and gracefully stopping all operations.",
      "date": "2024-10-07T12:33:08.551376578+02:00",
      "active": true
    }
  ]
}
```

*v3.0에서 추가됨*

### 실시간 알림

`/api/v1/notifications/live` 엔드포인트는 [서버 전송 이벤트](https://html.spec.whatwg.org/multipage/server-sent-events.html#server-sent-events)를 사용해 알림이 발생하는 대로 실시간으로 스트리밍합니다. 삭제된 알림은 `active: false`와 함께 전송됩니다. 엔드포인트에 연결하면 활성 알림이 전송됩니다.

```
GET /api/v1/notifications/live
```

예제:

```bash
curl http://localhost:9090/api/v1/notifications/live
```

```
data: {
  "status": "success",
  "data": [
    {
      "text": "Prometheus is shutting down and gracefully stopping all operations.",
      "date": "2024-10-07T12:33:08.551376578+02:00",
      "active": true
    }
  ]
}
```

**참고:** 최대 구독자 수에 도달하면 `/notifications/live` 엔드포인트는 `204 No Content` 응답을 반환합니다. 최대 리스너 수는 `--web.max-notifications-subscribers` 플래그로 설정할 수 있으며 기본값은 16입니다.

```
GET /api/v1/notifications/live
204 No Content
```

*v3.0에서 추가됨*

### 기능

다음 엔드포인트는 Prometheus 서버에서 활성화된 기능의 목록을 반환합니다.

```
GET /api/v1/features
```

이 엔드포인트는 현재 Prometheus 인스턴스에서 어떤 기능이 활성화되거나 비활성화되어 있는지에 대한 정보를 제공합니다. 기능은 `api`, `promql`, `promql_functions` 등의 범주로 정리되어 있습니다.

`data` 부분에는 각 키가 기능 범주이고 각 값이 기능 이름과 활성화 상태(불리언)의 맵인 맵이 들어 있습니다.

```bash
curl http://localhost:9090/api/v1/features
```

```json
{
  "status": "success",
  "data": {
    "api": {
      "admin": false,
      "exclude_alerts": true
    },
    "otlp_receiver": {
      "delta_conversion": false,
      "native_delta_ingestion": false
    },
    "prometheus": {
      "agent_mode": false,
      "auto_reload_config": false
    },
    "promql": {
      "anchored": false,
      "at_modifier": true
    },
    "promql_functions": {
      "abs": true,
      "absent": true
    },
    "promql_operators": {
      "!=": true,
      "!~": true
    },
    "rules": {
      "auto_recording_metadata": false,
      "concurrent_rule_eval": false,
      "keep_firing_for": true
    },
    "scrape": {
      "start_timestamp_zero_ingestion": false,
      "extra_metrics": false
    },
    "service_discovery": {
      "azure": true,
      "consul": true
    },
    "templating": {
      "args": true,
      "externalURL": true
    },
    "tsdb": {
      "delayed_compaction": false,
      "exemplar_storage": false
    }
  }
}
```

**참고:**

- 모든 기능 이름은 `snake_case` 명명 규칙을 사용합니다.
- `false`로 설정된 기능은 응답에서 생략될 수 있습니다.
- 클라이언트는 없는 기능을 `false`와 동등하게 취급해야 합니다.
- 클라이언트는 향후 호환성을 위해 알 수 없는 기능 이름과 범주를 무시해야 합니다.

*v3.8에서 추가됨*
