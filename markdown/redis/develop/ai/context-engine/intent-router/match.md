<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/intent-router/match/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 쿼리를 인텐트와 일치시키기

쿼리를 인텐트로 분류하고, 점수와 대상을 읽고, 임계값과 결과 제한을 조정합니다.

일치(match)는 Intent Router가 런타임에 제 역할을 하는 단계입니다. Router를 만들고 예시 표현이 있는 인텐트를 추가한 후, 애플리케이션은 들어오는 각 사용자 메시지를 `match`로 보냅니다. Router는 가장 가까운 인텐트를 각각 점수 및 대상과 함께 반환합니다. 애플리케이션은 최상위 결과를 사용하여 다음에 할 일을 결정합니다. 예를 들어 주문 질문은 주문 추적 에이전트로, 환불 요청은 환불 워크플로로 보냅니다.

예제는 [빠른 시작](quickstart.md#save-connection-values)의 연결 값을 사용하고 그 문서의 `track_order` 및 `refund` 인텐트와 일치시킵니다. 각 전체 프로그램은 먼저 그 인텐트들을 만들므로 `write` 접근 권한이 있는 에이전트 키가 필요합니다. 일치 자체에는 `read` 접근 권한만 필요합니다. 언어 탭 하나를 선택하여 페이지 전체에서 사용하세요.

## 쿼리 보내기

일치 요청은 쿼리를 받아 가장 가까운 인텐트를 가장 좋은 것부터 반환합니다.

=== "Python"

    ```python
    for item in router.match("where is my order please", limit=3, min_score=0.6):
        print(item.name, item.score, item.target)
    ```

=== "TypeScript"

    ```typescript
    const { result } = await router.match({
      query: "where is my order please",
      limit: 3,
      minScore: 0.6,
    });
    for (const item of result.items) console.log(item.name, item.score, item.target);
    ```

=== "cURL"

    ```shell
    ROUTER_API="${IRIS_INTENT_ROUTER_URL%/}/iris/data/v1/intent/routers/$IRIS_INTENT_ROUTER_ID"
    curl --fail-with-body --silent --show-error \
      -X POST "$ROUTER_API/match" \
      -H "Authorization: Bearer $IRIS_INTENT_ROUTER_API_KEY" \
      -H 'Content-Type: application/json' \
      --data '{"query": "where is my order please", "limit": 3, "minScore": 0.6}' \
      | jq -c '.items[] | {name, score, target}'
    ```

=== "CLI"

    ```shell
    iris intent-router match "where is my order please" --limit 3 --min-score 0.6
    ```

| 필드 | 필수 | 의미 |
| ----- | -------- | ------- |
| `query` | 예 | 분류할 텍스트이며 1~2,048자입니다. |
| `limit` | 아니요 | 반환할 최대 인텐트 수입니다. 기본값은 배포의 기본값인 5입니다. |
| `minScore` | 아니요 | 반환되는 모든 인텐트의 최소 점수이며 0~1입니다. 각 인텐트 자체의 값과 Router의 `minScore`를 재정의합니다. |

응답의 각 항목에는 다음이 있습니다.

| 필드 | 의미 |
| ----- | ------- |
| `name` | 인텐트의 이름입니다. |
| `score` | 쿼리가 인텐트에 얼마나 가까운지를 0~1로 나타냅니다. 높을수록 가깝습니다. |
| `description` | 인텐트의 설명입니다(있는 경우). |
| `target` | 인텐트의 대상입니다(있는 경우). |
| `metadata` | 인텐트의 메타데이터입니다(있는 경우). |
| `matchedExample` | 쿼리에 가장 가까운 인텐트의 예시이며 `exampleId`와 `text`가 포함됩니다. 기본 점수 계산에서는 이 예시의 점수가 인텐트의 점수입니다. |

가까운 인텐트가 없는 쿼리는 빈 리스트와 함께 `200`을 반환합니다.

## 결과에 따라 동작하기

Router는 대상을 반환하고 동작은 애플리케이션에 맡깁니다. 일반적인 핸들러는 최상위 항목을 가져와 존재하는지 확인하고 `target.type`에 따라 디스패치합니다.

=== "Python"

    ```python
    def route(query: str) -> str:
        top = router.match(query).best
        if top is None:
            return "no intent is close enough: use a default path"
        if top.target is None:
            return f"none {top.name}"
        return f"{top.target.type} {top.target.ref}"

    print(route("where is my order please"))
    ```

=== "TypeScript"

    ```typescript
    async function route(query: string): Promise<string> {
      const { items } = (await router.match({ query })).result;
      if (items.length === 0) return "no intent is close enough: use a default path";
      const top = items[0];
      if (!top.target) return `none ${top.name}`;
      return `${top.target.type} ${top.target.ref}`;
    }

    console.log(await route("where is my order please"));
    ```

=== "cURL"

    ```shell
    QUERY="where is my order please"
    curl --fail-with-body --silent --show-error \
      -X POST "$ROUTER_API/match" \
      -H "Authorization: Bearer $IRIS_INTENT_ROUTER_API_KEY" \
      -H 'Content-Type: application/json' \
      --data "$(jq -n --arg query "$QUERY" '{query: $query}')" > match.json
    if [ "$(jq '.items | length' match.json)" -eq 0 ]; then
      echo "no intent is close enough: use a default path"
    else
      jq -r '.items[0] | if .target then "\(.target.type) \(.target.ref)" else "none \(.name)" end' match.json
    fi
    ```

=== "CLI"

    ```shell
    iris --json intent-router match "where is my order please" > match.json
    if [ "$(jq '.items | length' match.json)" -eq 0 ]; then
      echo "no intent is close enough: use a default path"
    else
      jq -r '.items[0] | if .target then "\(.target.type) \(.target.ref)" else "none \(.name)" end' match.json
    fi
    ```

명확히 하는 질문을 하거나 범용 에이전트를 사용하는 등, 리스트가 비어 있을 때 애플리케이션이 할 일을 미리 정하세요. 두 항목의 점수가 비슷하면 쿼리가 모호할 수 있습니다. 첫 번째를 고르는 대신 사용자에게 물어보는 것을 고려하세요.

## 관련성과 결과 수 제어하기

기본적으로 인텐트의 점수는 쿼리에 가장 가까운 예시의 유사도입니다. 데이터 플레인은 가장 가까운 예시(기본 50개)를 읽고, 인텐트별로 묶고, 각 그룹의 점수를 매깁니다.

각 인텐트의 최소 점수는 다음 중 먼저 설정된 것에서 가져옵니다.

1. 모든 인텐트에 적용되는 일치 요청의 `minScore`.
1. `0`보다 큰 경우 인텐트 자체의 `minScore`.
1. Router의 `minScore`. 따로 설정하지 않으면 `0.7`입니다.

점수가 높을수록 엄격합니다. 잘못된 일치를 줄이려면 임계값을 올리고, 놓치는 일치를 줄이려면 내리세요.

| 목표 | 조정 |
| ---- | ------ |
| 한 인텐트가 너무 쉽게 일치함 | 해당 인텐트의 `minScore`를 올립니다. |
| 한 인텐트가 실제 쿼리를 놓침 | 놓친 표현을 사용하는 예시를 추가합니다. 예시가 도움이 되지 않을 때만 `minScore`를 내립니다. |
| 모든 인텐트가 너무 엄격하거나 너무 느슨함 | Router의 `minScore`를 변경합니다. |
| 인텐트가 일치하면 안 되는 쿼리와 일치함 | `matchedExample`을 확인하여 일치를 일으킨 예시를 찾은 다음, 그 예시를 고쳐 쓰거나 제거합니다. |
| 조정하면서 점수 비교하기 | `minScore`를 `0`으로 설정하고 일치시켜 임계값과 관계없이 가장 가까운 인텐트를 확인한 다음 임계값을 고릅니다. |

=== "Python"

    ```python
    for item in router.match("i need help", min_score=0):
        print(item.name, round(item.score, 2))
    ```

=== "TypeScript"

    ```typescript
    const { result: candidates } = await router.match({ query: "i need help", minScore: 0 });
    for (const item of candidates.items) console.log(item.name, item.score.toFixed(2));
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X POST "$ROUTER_API/match" \
      -H "Authorization: Bearer $IRIS_INTENT_ROUTER_API_KEY" \
      -H 'Content-Type: application/json' \
      --data '{"query": "i need help", "minScore": 0}' | jq -c '.items[] | {name, score}'
    ```

=== "CLI"

    ```shell
    iris intent-router match "i need help" --min-score 0
    ```

`limit`은 배포 상한을 초과할 수 없으며, 상한의 기본값은 50입니다. 상한을 넘는 요청은 값이 제한되는 것이 아니라 `400`으로 거부되므로, 요청한 것보다 적은 순위 결과를 알지 못한 채 받는 일은 없습니다.

점수는 임베딩 모델 간에 비교할 수 없습니다. Router의 모델은 변경할 수 없으므로, 다른 모델을 사용하는 Router로 옮길 때는 임계값을 다시 확인하세요.

## 오류 처리하기

일치는 데이터 플레인 요청이므로 Router가 서비스할 수 없으면 실패합니다.

- `400`: 쿼리가 비어 있거나 너무 길거나, `limit`이 상한을 초과합니다.
- `401`: 키가 유효하지 않거나, 만료되었거나, 폐기되었습니다.
- `403`: 키에 Router에 대한 `read` 권한이 없습니다.
- `409`: Router가 프로비저닝 중이거나 서비스하지 않습니다. 잠시 기다린 후 재시도하세요.
- `423`: 관리자가 Router를 일시 중단했습니다.
- `424`: 임베딩 공급자를 사용할 수 없습니다. 백오프를 적용하여 재시도하세요.
- `Retry-After`가 있는 `503`: Router의 검색 인덱스가 재구축 중이거나 데이터베이스가 응답하지 않습니다. 해당 간격 후에 재시도하세요. 검색할 수 없는 Router가 오류 대신 빈 리스트를 반환하는 일은 없습니다.

모든 오류 유형과 재시도 지침은 [서비스 제한과 오류](limits.md)를 참고하세요.
