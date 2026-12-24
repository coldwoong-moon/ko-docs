<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/intent-router/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis Intent Router

사용자의 메시지를 이름이 있는 인텐트로 분류하고 애플리케이션이 디스패치해야 할 대상을 돌려받습니다.

## Redis Intent Router란 무엇인가요?

Redis Intent Router는 텍스트를 사용자가 정의한 **인텐트(intent)** 로 분류합니다. 각 인텐트는 이름, 몇 가지 예시 표현, 그리고 인텐트가 일치할 때 애플리케이션이 해야 할 일을 나타내는 선택적 **대상(target)** 으로 이루어집니다. 쿼리를 **Router**에 보내면 가장 가까운 인텐트를 가장 좋은 것부터 순서대로 각각의 점수와 함께 반환합니다.

시맨틱 캐시처럼 동작하지만 캐시된 응답 대신 구조화된 인텐트를 반환합니다. Redis는 쿼리를 임베딩하고, 가장 가까운 예시를 찾고, 인텐트별로 묶고, 점수 임계값을 적용합니다. 일치시킬 때 대규모 언어 모델(LLM) 호출은 사용되지 않습니다.

예를 들어 지원 애플리케이션은 "내 택배가 어디에 있나요?"를 주문 추적 도구를 가리키는 `track_order` 인텐트로, "돈을 돌려받고 싶어요"를 환불 워크플로를 가리키는 `refund` 인텐트로 라우팅할 수 있습니다.

- **[개념](https://redis.io/docs/latest/develop/ai/context-engine/intent-router/concepts/)**: Router, 인텐트, 예시, 대상, 점수의 동작 방식 알아보기

- **[빠른 시작](https://redis.io/docs/latest/develop/ai/context-engine/intent-router/quickstart/)**: 두 개의 인텐트를 정의하고 첫 쿼리 일치시키기

- **[Router 관리하기](https://redis.io/docs/latest/develop/ai/context-engine/intent-router/manage-routers/)**: Router를 만들고, 임베딩 모델을 선택하고, 접근 제어하기

- **[쿼리 일치시키기](https://redis.io/docs/latest/develop/ai/context-engine/intent-router/match/)**: 정확한 라우팅을 위해 임계값과 결과 제한 조정하기

## Redis Intent Router를 사용하는 이유

- **빠르고 예측 가능한 라우팅:** 일치 과정은 쿼리를 임베딩하고 예시에 대해 벡터 검색을 실행하며, LLM 호출이 없습니다.
- **편집할 수 있는 라우팅:** 예시를 추가하거나 임계값을 변경하면 다음 쿼리부터 변경 사항이 적용됩니다. 아무것도 다시 학습하거나 다시 배포하지 않습니다.
- **인텐트와 함께 유지되는 디스패치 데이터:** 대상에는 호출할 도구, 파이프라인 또는 에이전트가 담겨 있으므로 애플리케이션이 별도의 조회 테이블을 유지하지 않습니다.
- **조정 가능한 엄격함:** Router, 각 인텐트 또는 단일 요청에 최소 점수를 설정합니다.
- **안전한 업데이트:** 인텐트를 교체할 때 쿼리가 진행 중이더라도 인텐트가 비어 있는 상태가 되지 않으며, 조건부 쓰기가 업데이트 손실을 방지합니다.
- **통제된 접근:** 각 Router는 별도의 `read`, `write`, `full` 권한이 있는 자체 인가 경계입니다.
- **유연한 통합:** Python, TypeScript, `iris` 명령줄 인터페이스(CLI) 또는 HTTP(Hypertext Transfer Protocol) API를 사용합니다.

## 개념

**Router**는 인텐트를 보관하며 그 자체가 접근 경계입니다. 각 **인텐트**에는 예시 표현과 선택적 **대상**이 있으며, 각 일치는 Router, 인텐트 또는 요청의 임계값으로 필터링할 수 있는 **점수**와 함께 인텐트를 반환합니다. [Intent Router 개념](https://redis.io/docs/latest/develop/ai/context-engine/intent-router/concepts/)을 참고하세요.

## 간단한 예제

1. Router를 설정합니다.

    - **Redis Cloud:** [Intent Router를 만듭니다](https://redis.io/docs/latest/operate/iris/intent-router/create-router/).
    - **자체 관리형:** [자체 관리형 Intent Router](https://redis.io/docs/latest/operate/iris/intent-router/self-managed/)로 배포한 다음 [Router와 에이전트 키를 만듭니다](https://redis.io/docs/latest/operate/iris/intent-router/self-managed/api-examples/). 배포하려면 라이선스 키가 필요합니다. 접근 권한을 요청하려면 [Redis에 문의](https://redis.io/contact/)하세요.

1. `iris` CLI가 포함된 Redis Iris Python 패키지를 설치합니다.

    ```bash
    pip install 'redis-iris>=1.5.0'
    ```

1. [빠른 시작](https://redis.io/docs/latest/develop/ai/context-engine/intent-router/quickstart/#save-connection-values)에 나온 대로 `IRIS_INTENT_ROUTER_URL`, `IRIS_INTENT_ROUTER_ID`, `IRIS_INTENT_ROUTER_API_KEY`를 설정하고, 연결한 다음 인텐트를 정의합니다.

=== "Python"

    ```python
    from redis_iris.intent_router import IntentRouter, Target

    router = IntentRouter.from_env()
    print(router.health())
    ```

=== "TypeScript"

    ```typescript
    import { IntentRouter } from "@redis-iris/intent-router";

    function requiredEnv(name: string): string {
      const value = process.env[name];
      if (!value) throw new Error(`Set ${name}`);
      return value;
    }

    const router = new IntentRouter({
      serverURL: requiredEnv("IRIS_INTENT_ROUTER_URL"),
      routerId: requiredEnv("IRIS_INTENT_ROUTER_ID"),
      apiKey: requiredEnv("IRIS_INTENT_ROUTER_API_KEY"),
      retryConfig: { strategy: "none" },
    });
    console.log((await router.getRouterHealth()).result);
    ```

=== "cURL"

    ```shell
    set -euo pipefail
    ROUTER_API="${IRIS_INTENT_ROUTER_URL%/}/iris/data/v1/intent/routers/$IRIS_INTENT_ROUTER_ID"
    curl --fail-with-body --silent --show-error \
      "$ROUTER_API/health" \
      -H "Authorization: Bearer $IRIS_INTENT_ROUTER_API_KEY" | jq .
    ```

=== "CLI"

    ```shell
    set -euo pipefail
    iris intent-router health
    ```

=== "Python"

    ```python
    for intent in (
        router.define(
            "track_order",
            description="The customer wants to know where an order is.",
            target=Target("tool", "orders.track", {"region": "eu"}),
            examples=["where is my order", "track my package", "has my parcel shipped"],
        ),
        router.define(
            "refund",
            examples=["i want a refund", "refund my purchase", "i would like my money back"],
        ),
    ):
        print(intent.name, intent.example_count, intent.revision)
    ```

=== "TypeScript"

    ```typescript
    for (const intent of [
      await router.upsertIntent("track_order", undefined, undefined, {
        description: "The customer wants to know where an order is.",
        target: { type: "tool", ref: "orders.track", args: { region: "eu" } },
        examples: ["where is my order", "track my package", "has my parcel shipped"],
      }),
      await router.upsertIntent("refund", undefined, undefined, {
        examples: ["i want a refund", "refund my purchase", "i would like my money back"],
      }),
    ]) {
      console.log(intent.result.name, intent.result.exampleCount, intent.result.revision);
    }
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X PUT "$ROUTER_API/intents/track_order" \
      -H "Authorization: Bearer $IRIS_INTENT_ROUTER_API_KEY" \
      -H 'Content-Type: application/json' \
      --data '{
        "description": "The customer wants to know where an order is.",
        "target": {"type": "tool", "ref": "orders.track", "args": {"region": "eu"}},
        "examples": ["where is my order", "track my package", "has my parcel shipped"]
      }' | jq -c '{name, exampleCount, revision}'
    curl --fail-with-body --silent --show-error \
      -X PUT "$ROUTER_API/intents/refund" \
      -H "Authorization: Bearer $IRIS_INTENT_ROUTER_API_KEY" \
      -H 'Content-Type: application/json' \
      --data '{"examples": ["i want a refund", "refund my purchase", "i would like my money back"]}' \
      | jq -c '{name, exampleCount, revision}'
    ```

=== "CLI"

    ```shell
    iris intent-router intents add track_order \
      --description "The customer wants to know where an order is." \
      --target '{"type": "tool", "ref": "orders.track", "args": {"region": "eu"}}' \
      --example "where is my order" --example "track my package" --example "has my parcel shipped"
    iris intent-router intents add refund \
      --example "i want a refund" --example "refund my purchase" --example "i would like my money back"
    ```

[redis-iris 패키지](https://pypi.org/project/redis-iris/)는 Python과 CLI에서 일치, 인텐트 작성, Router 관리를 다룹니다. TypeScript의 경우 생성된 클라이언트 [@redis-iris/intent-router](https://www.npmjs.com/package/@redis-iris/intent-router)가 데이터 플레인과 컨트롤 플레인을 다룹니다. 클라이언트를 선택하려면 [개발자 안내서](https://redis.io/docs/latest/develop/ai/context-engine/intent-router/developer-guide/)를 참고하고, [인텐트를 정의하고 첫 쿼리를 일치시켜 보세요](https://redis.io/docs/latest/develop/ai/context-engine/intent-router/quickstart/).

Redis Intent Router는 Redis Cloud에서 사용하거나 Kubernetes에 자체 관리형으로 배포할 수 있습니다.

- **Redis Cloud:** Redis Cloud 콘솔에서 [Intent Router](https://redis.io/docs/latest/operate/iris/intent-router/create-router/)와 에이전트 키를 만듭니다.
- **자체 관리형:** [자체 관리형 Intent Router](https://redis.io/docs/latest/operate/iris/intent-router/self-managed/)를 참고한 다음 [Router와 에이전트 키를 만듭니다](https://redis.io/docs/latest/operate/iris/intent-router/self-managed/api-examples/). 배포하려면 라이선스 키가 필요합니다. 접근 권한을 요청하려면 [Redis에 문의](https://redis.io/contact/)하세요.

## 사용 방법 선택하기

| 사용 사례 | 인텐트가 도움이 되는 방식 |
| -------- | ------------------- |
| 에이전트 라우팅 | 각 요청을 이를 처리하는 전문 에이전트나 도구로 보냅니다. |
| 모델 선택 | 간단한 요청은 작은 모델로, 복잡한 요청은 더 큰 모델로 보냅니다. |
| 가드레일 | 주제를 벗어나거나 허용되지 않는 요청을 에이전트에 도달하기 전에 감지합니다. |
| 워크플로 디스패치 | 자연어 요청으로 파이프라인이나 핸들러를 시작합니다. |

Router는 대상을 실행하지 않습니다. Router는 대상을 반환하며, 이에 따라 행동할지, 어떻게 행동할지는 애플리케이션이 결정합니다.

## Router와 인텐트 관리하기

- [Router 관리하기](https://redis.io/docs/latest/develop/ai/context-engine/intent-router/manage-routers/): 임베딩 모델을 선택하고, Router를 만들고, 일시 중지하거나 업데이트하거나 삭제합니다.
- [인텐트와 예시 관리하기](https://redis.io/docs/latest/develop/ai/context-engine/intent-router/manage-intents/): 인텐트와 예시 표현을 만들고, 업데이트하고, 교체하고, 삭제합니다.

## 런타임에 라우팅하기

- [개발자 안내서](https://redis.io/docs/latest/develop/ai/context-engine/intent-router/developer-guide/): 클라이언트를 선택하고 연결합니다.
- [쿼리 일치시키기](https://redis.io/docs/latest/develop/ai/context-engine/intent-router/match/): 텍스트를 분류하고 임계값을 조정합니다.

작업과 스키마는 [API 레퍼런스](https://redis.io/docs/latest/develop/ai/context-engine/intent-router/api-reference/)를, 제약 조건과 복구 지침은 [서비스 제한과 오류](https://redis.io/docs/latest/develop/ai/context-engine/intent-router/limits/)를 참고하세요.
