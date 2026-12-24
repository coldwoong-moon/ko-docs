<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/intent-router/quickstart/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis Intent Router 빠른 시작

Python, TypeScript, HTTP 또는 Iris CLI로 인텐트 두 개를 정의하고, 쿼리를 일치시키고, 인텐트를 업데이트합니다.

Intent Router는 들어오는 각 사용자 메시지를 인텐트별로 분류하므로, 애플리케이션이 이를 적절한 에이전트, 워크플로 또는 핸들러로 보낼 수 있습니다. 이 빠른 시작은 몇 분 안에 전체 과정을 보여 줍니다. 예시 표현이 있는 `track_order` 인텐트와 `refund` 인텐트를 정의하고, 쿼리 세 개를 일치시킨 다음, 예시를 추가하고 임계값을 변경하여 결과가 어떻게 달라지는지 확인합니다.

## 시작하기 전에

`READY` 상태의 Router와 이에 대한 `write` 접근 권한이 있는 에이전트 키가 필요합니다. `write`에는 `read`가 포함됩니다. Redis Cloud에서는 콘솔에서 [Intent Router](https://redis.io/docs/latest/operate/iris/intent-router/create-router/)와 에이전트 키를 만드세요. 자체 관리형 배포에서 Router를 직접 만들려면 [Router 관리하기](manage-routers.md)를 참고하세요. 에이전트 키는 [Router와 에이전트 키 만들기](https://redis.io/docs/latest/operate/iris/intent-router/self-managed/api-examples/)에 나온 대로 플랫폼 팀이 발급합니다.

이 과정에는 에이전트 프레임워크나 모델 공급자 키가 필요 없습니다.

페이지 전체에서 하나의 탭을 따르세요. Python 패키지와 명령줄 인터페이스(CLI)에는 Python 3.11 이상이 필요합니다. TypeScript 클라이언트에는 Node.js 22 이상이 필요합니다. cURL 및 CLI 예제는 Bash와 jq를 사용합니다. 클라이언트를 선택하려면 [개발자 안내서](developer-guide.md#choose-a-client)를 참고하세요.

**Python 및 CLI**

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install 'redis-iris>=1.5.0'
```

**TypeScript**

```bash
npm install @redis-iris/intent-router
```

**cURL**

```bash
curl --version
jq --version
```

## 연결 값 저장하기

예제를 실행할 셸에서 다음 값을 내보냅니다. `/iris/data/v1/...` 경로는 빼고 스킴을 포함한 데이터 플레인의 기본 주소를 사용하세요.

```bash
export IRIS_INTENT_ROUTER_URL='<data-plane-endpoint>'
export IRIS_INTENT_ROUTER_ID='<router-id>'
export IRIS_INTENT_ROUTER_API_KEY='<agent-key>'
```

키를 소스 관리와 모델 프롬프트에 넣지 마세요.

Python 예제는 통합 `redis-iris` 패키지의 `IntentRouter`를 사용합니다. `IntentRouter.from_env()`는 이 변수들을 읽고, `define`, `match`, `add_examples`, `update`와 같은 메서드는 `Intent`, `Matches`와 같은 일반 값을 반환합니다. TypeScript 예제는 같은 값을 생성된 `@redis-iris/intent-router` 클라이언트에 전달합니다. 이 클라이언트의 메서드는 위치 인수를 받으며, 요청 본문은 경로 값과 헤더 값 뒤에 오고, `{ headers, result }`를 반환합니다. CLI 탭은 같은 변수를 읽는 `iris intent-router` 명령을 실행합니다. 응답을 저장하거나 jq로 처리할 때 CLI 명령은 `--json`을 사용합니다.

## Router에 연결하기

예제를 펼쳐 전체 프로그램을 복사하세요. `quickstart.py`, `quickstart.mts`, `quickstart.sh`(cURL) 또는 `quickstart.cli.sh`로 저장한 다음 `python quickstart.py`, `npx tsx quickstart.mts`, `bash quickstart.sh` 또는 `bash quickstart.cli.sh`를 실행합니다.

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

상태 확인은 Router가 서비스할 수 있을 때 `ok: true`를 보고합니다. `checks`의 각 항목은 Router의 상태, 임베딩 공급자, 인텐트 저장소, 검색 인덱스 중 한 부분을 다룹니다. `ok`가 `false`이면 실패한 확인의 `message`가 그 이유를 알려 줍니다. 예를 들어 Router가 아직 프로비저닝 중일 수 있습니다. 기다렸다가 재시도하세요.

## 인텐트 만들기

`PUT`으로 인텐트를 쓰면 인텐트가 만들어지거나 같은 이름의 인텐트가 교체되므로 이 단계를 다시 실행할 수 있습니다. Python에서는 `define`, CLI에서는 `intents add`입니다. 이 예제는 설명, 대상, 예시 세 개가 있는 `track_order`와 예시만 있는 `refund`를 정의합니다.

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

각 인텐트는 `exampleCount`와 `revision`을 보고합니다. 첫 요청은 인텐트가 새것이므로 `201`을 반환합니다. 이를 반복하면 같은 인텐트와 새 `revision`으로 `200`을 반환합니다.

## 쿼리 일치시키기

쿼리 세 개를 보냅니다. 응답은 가장 가까운 인텐트를 가장 좋은 것부터 나열합니다.

=== "Python"

    ```python
    for query in ("where is my order please", "i would like my money back", "zzz qqq"):
        best = router.match(query).best
        if best:
            print(query, "->", best.name, round(best.score, 2), best.target)
        else:
            print(query, "-> no match")
    ```

=== "TypeScript"

    ```typescript
    for (const query of ["where is my order please", "i would like my money back", "zzz qqq"]) {
      const { items } = (await router.match({ query })).result;
      if (items.length > 0) {
        console.log(query, "->", items[0].name, items[0].score.toFixed(2), items[0].target);
      } else {
        console.log(query, "-> no match");
      }
    }
    ```

=== "cURL"

    ```shell
    for query in "where is my order please" "i would like my money back" "zzz qqq"; do
      curl --fail-with-body --silent --show-error \
        -X POST "$ROUTER_API/match" \
        -H "Authorization: Bearer $IRIS_INTENT_ROUTER_API_KEY" \
        -H 'Content-Type: application/json' \
        --data "$(jq -n --arg query "$query" '{query: $query}')" \
        | jq -r --arg query "$query" 'if (.items | length) > 0
            then "\($query) -> \(.items[0].name) \(.items[0].score * 100 | round / 100) \(.items[0].target | tojson)"
            else "\($query) -> no match" end'
    done
    ```

=== "CLI"

    ```shell
    for query in "where is my order please" "i would like my money back" "zzz qqq"; do
      iris intent-router match "$query"
    done
    ```

첫 번째 쿼리는 `track_order`와 일치하며 저장한 대상을 반환합니다. 애플리케이션은 `target.type`과 `target.ref`를 읽어 무엇을 호출할지 결정합니다. 두 번째는 `refund`와 일치합니다. 의미 없는 텍스트인 세 번째는 충분히 가까운 인텐트가 없으므로 빈 리스트를 반환합니다. 빈 리스트는 성공한 `200` 응답입니다.

점수는 Router의 임베딩 모델에 따라 달라집니다. 일치할 것으로 예상한 쿼리가 아무것도 반환하지 않으면 임계값을 낮추는 대신 예시를 추가하세요.

## 예시 추가하기

기존 인텐트에 표현을 추가합니다.

=== "Python"

    ```python
    for example in router.add_examples("track_order", ["when will my delivery arrive"]):
        print(example.example_id, example.text)
    ```

=== "TypeScript"

    ```typescript
    const added = await router.addExamples("track_order", {
      examples: ["when will my delivery arrive"],
    });
    for (const example of added.result.items) console.log(example.exampleId, example.text);
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X POST "$ROUTER_API/intents/track_order/examples" \
      -H "Authorization: Bearer $IRIS_INTENT_ROUTER_API_KEY" \
      -H 'Content-Type: application/json' \
      --data '{"examples": ["when will my delivery arrive"]}' | jq -c '.items[] | {exampleId, text}'
    ```

=== "CLI"

    ```shell
    iris intent-router examples add track_order "when will my delivery arrive"
    ```

다음 일치부터 새 예시가 사용됩니다. 이미 존재하는 표현을 추가해도 문제가 없습니다.

## 인텐트의 임계값 변경하기

`PATCH`로 인텐트를 업데이트하면 예시를 건드리거나 다시 임베딩하지 않고 구성이 변경됩니다. 생략한 필드는 변경되지 않고, `null`은 필드를 지웁니다. Python에서 `update`는 전달한 필드만 보내며, `None`은 필드를 지웁니다.

=== "Python"

    ```python
    updated = router.update("track_order", min_score=0.8)
    print(updated.name, updated.min_score, updated.revision)
    ```

=== "TypeScript"

    ```typescript
    const { result: updated } = await router.updateIntent("track_order", undefined, { minScore: 0.8 });
    console.log(updated.name, updated.minScore, updated.revision);
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X PATCH "$ROUTER_API/intents/track_order" \
      -H "Authorization: Bearer $IRIS_INTENT_ROUTER_API_KEY" \
      -H 'Content-Type: application/json' \
      --data '{"minScore": 0.8}' | jq -c '{name, minScore, revision}'
    ```

=== "CLI"

    ```shell
    iris intent-router intents update track_order --min-score 0.8
    ```

이제 인텐트는 점수가 `0.8` 이상인 쿼리와만 일치합니다. 점수가 높을수록 엄격합니다.

## 정리하기

완료하면 인텐트를 삭제합니다. 없는 인텐트를 삭제해도 성공합니다. Router는 유지하면서 모든 인텐트를 한 번에 제거하려면 [Router를 비우세요](manage-intents.md#clear-a-router).

=== "Python"

    ```python
    for name in ("track_order", "refund"):
        router.remove(name)
    ```

=== "TypeScript"

    ```typescript
    for (const name of ["track_order", "refund"]) {
      await router.deleteIntent(name);
    }
    ```

=== "cURL"

    ```shell
    ROUTER_API="${IRIS_INTENT_ROUTER_URL%/}/iris/data/v1/intent/routers/$IRIS_INTENT_ROUTER_ID"
    for name in track_order refund; do
      curl --fail-with-body --silent --show-error \
        -X DELETE "$ROUTER_API/intents/$name" \
        -H "Authorization: Bearer $IRIS_INTENT_ROUTER_API_KEY"
    done
    ```

=== "CLI"

    ```shell
    for name in track_order refund; do
      iris intent-router intents delete "$name" --yes
    done
    ```

## 다음 단계

- [인텐트와 예시 관리하기](manage-intents.md)에서 인텐트를 일괄로 작성하고 안전하게 업데이트합니다.
- [쿼리 일치시키기](match.md)에서 임계값과 결과 제한을 조정합니다.
- [Router 관리하기](manage-routers.md)에서 Router를 만들고 임베딩 모델을 선택합니다.
