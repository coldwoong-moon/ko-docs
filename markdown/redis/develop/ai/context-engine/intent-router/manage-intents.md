<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/intent-router/manage-intents/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 인텐트와 예시 관리하기

인텐트와 예시 표현을 만들고, 업데이트하고, 교체하고, 나열하고, 삭제합니다.

인텐트는 주문 추적이나 환불 요청과 같이 사용자가 요청할 수 있는 한 가지 일을 나타내는, 이름이 있는 예시 표현 그룹입니다. 작성하는 인텐트와 예시가 Router가 메시지를 얼마나 잘 분류하는지 결정합니다. 이 페이지에서는 인텐트와 예시를 만들고, 읽고, 업데이트하고, 삭제하는 방법, 다른 사람의 변경 사항을 덮어쓰지 않는 방법, 잘 일치하는 예시를 작성하는 방법을 설명합니다.

예제는 [빠른 시작](quickstart.md#save-connection-values)의 연결 값과 `write` 접근 권한이 있는 에이전트 키를 사용합니다. 페이지 전체에서 하나의 탭을 따르세요.

## 인텐트 만들기 또는 교체하기

`PUT`으로 인텐트를 쓰면 인텐트가 만들어지거나 해당 이름의 인텐트가 교체됩니다. 이 작업은 멱등적입니다. 같은 요청을 두 번 보내면 같은 인텐트가 만들어지지만, 쓸 때마다 새 `revision`이 반환됩니다. 새 인텐트에는 `201`, 교체에는 `200`을 반환하며, 교체된 인텐트는 목록에서 자리를 유지합니다. Python에서는 `define`, CLI에서는 `intents add NAME`입니다. 생략한 필드는 지워집니다.

=== "Python"

    ```python
    intent = router.define(
        "refund",
        description="The customer wants their money back.",
        target=Target("agent", "billing-agent"),
        min_score=0.75,
        metadata={"owner": "support"},
        examples=["i want a refund", "refund my purchase"],
    )
    print(intent.name, intent.example_count, intent.revision)
    ```

=== "TypeScript"

    ```typescript
    const { result: intent } = await router.upsertIntent("refund", undefined, undefined, {
      description: "The customer wants their money back.",
      target: { type: "agent", ref: "billing-agent" },
      minScore: 0.75,
      metadata: { owner: "support" },
      examples: ["i want a refund", "refund my purchase"],
    });
    console.log(intent.name, intent.exampleCount, intent.revision);
    ```

=== "cURL"

    ```shell
    ROUTER_API="${IRIS_INTENT_ROUTER_URL%/}/iris/data/v1/intent/routers/$IRIS_INTENT_ROUTER_ID"
    curl --fail-with-body --silent --show-error \
      -X PUT "$ROUTER_API/intents/refund" \
      -H "Authorization: Bearer $IRIS_INTENT_ROUTER_API_KEY" \
      -H 'Content-Type: application/json' \
      --data '{
        "description": "The customer wants their money back.",
        "target": {"type": "agent", "ref": "billing-agent"},
        "minScore": 0.75,
        "metadata": {"owner": "support"},
        "examples": ["i want a refund", "refund my purchase"]
      }' | jq -c '{name, exampleCount, revision}'
    ```

=== "CLI"

    ```shell
    iris intent-router intents add refund \
      --description "The customer wants their money back." \
      --target '{"type": "agent", "ref": "billing-agent"}' \
      --min-score 0.75 --metadata owner=support \
      --example "i want a refund" --example "refund my purchase"
    ```

인텐트에는 각각 최대 2,048자인 예시를 최대 256개까지 넣을 수 있습니다. 인텐트에 이미 있지만 요청에서 생략한 표현은 새 표현이 쓰인 후에 제거되므로, 동시에 실행되는 일치가 빈 인텐트를 보는 일은 없습니다.

## 여러 인텐트 추가하기

한 요청에서 인텐트를 최대 100개까지 추가합니다. 인텐트는 보낸 순서대로, Router에 이미 있는 인텐트 뒤에 추가됩니다. 이름이 이미 존재하는 인텐트는 제자리에서 교체되고, 다른 모든 인텐트는 그대로 유지됩니다. 유효하지 않은 인텐트가 하나라도 있으면 아무것도 쓰이지 않습니다. Python에서는 `define_many`입니다. CLI의 `intents add --file`은 인텐트 리스트 또는 `intents` 리스트가 있는 매핑이 담긴 JSON 또는 YAML 파일을 읽습니다.

=== "Python"

    ```python
    added = router.define_many(
        [
            {"name": "track_order", "examples": ["where is my order", "track my package"]},
            {"name": "cancel_order", "examples": ["cancel my order", "i changed my mind"]},
        ]
    )
    for item in added:
        print(item.name, item.example_count)
    ```

=== "TypeScript"

    ```typescript
    const { result } = await router.addIntents({
      intents: [
        { name: "track_order", examples: ["where is my order", "track my package"] },
        { name: "cancel_order", examples: ["cancel my order", "i changed my mind"] },
      ],
    });
    for (const item of result.items) console.log(item.name, item.exampleCount);
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X POST "$ROUTER_API/intents" \
      -H "Authorization: Bearer $IRIS_INTENT_ROUTER_API_KEY" \
      -H 'Content-Type: application/json' \
      --data '{"intents": [
        {"name": "track_order", "examples": ["where is my order", "track my package"]},
        {"name": "cancel_order", "examples": ["cancel my order", "i changed my mind"]}
      ]}' | jq -c '.items[] | {name, exampleCount}'
    ```

=== "CLI"

    ```shell
    cat > intents.json <<'JSON'
    {"intents": [
      {"name": "track_order", "examples": ["where is my order", "track my package"]},
      {"name": "cancel_order", "examples": ["cancel my order", "i changed my mind"]}
    ]}
    JSON
    iris intent-router intents add --file intents.json
    ```

## 인텐트 읽고 나열하기

인텐트를 읽으면 구성, `exampleCount`, 타임스탬프, `revision`이 반환됩니다. 예시는 포함되지 않으며 별도로 나열합니다.

나열은 인텐트를 구성 및 예시 수와 함께 생성 순서로 반환합니다. `limit`을 전달하세요(기본값 50, 최댓값 200). 인텐트가 더 있으면 응답에 `nextCursor`가 포함됩니다. 다음 페이지를 보려면 이를 `cursor`로 다시 전달하세요. Python의 `intents()`와 `examples()` 메서드는 커서를 대신 따라가며 모든 항목을 반환하고, CLI의 `--all`도 같은 일을 합니다.

=== "Python"

    ```python
    for item in router.intents():
        print(item.name, item.example_count)
    ```

=== "TypeScript"

    ```typescript
    const { result: page } = await router.listIntents(50);
    for (const item of page.items) console.log(item.name, item.exampleCount);
    console.log("next cursor:", page.nextCursor);
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      "$ROUTER_API/intents?limit=50" \
      -H "Authorization: Bearer $IRIS_INTENT_ROUTER_API_KEY" > intents.json
    jq -c '.items[] | {name, exampleCount}' intents.json
    jq -r '"next cursor: \(.nextCursor)"' intents.json
    ```

=== "CLI"

    ```shell
    iris intent-router intents list --limit 50
    ```

## 인텐트의 구성 업데이트하기

예시를 건드리거나 다시 임베딩하지 않고 설명, 대상, `minScore` 또는 메타데이터를 병합 패치로 업데이트합니다.

- 생략한 필드는 변경되지 않습니다.
- `null`은 `description`, `target`, `minScore` 또는 `metadata`를 지웁니다.
- `metadata` 맵은 기존 맵 전체를 교체합니다.
- 빈 본문은 거부됩니다.

=== "Python"

    ```python
    patched = router.update(
        "refund",
        min_score=None,
        target=Target("agent", "refunds-agent"),
    )
    print(patched.name, patched.target, patched.min_score, patched.revision)
    ```

=== "TypeScript"

    ```typescript
    const { result: patched } = await router.updateIntent("refund", undefined, {
      minScore: null,
      target: { type: "agent", ref: "refunds-agent" },
    });
    console.log(patched.name, patched.target, patched.minScore, patched.revision);
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X PATCH "$ROUTER_API/intents/refund" \
      -H "Authorization: Bearer $IRIS_INTENT_ROUTER_API_KEY" \
      -H 'Content-Type: application/json' \
      --data '{"minScore": null, "target": {"type": "agent", "ref": "refunds-agent"}}' \
      | jq -c '{name, target, minScore, revision}'
    ```

=== "CLI"

    ```shell
    iris intent-router intents update refund \
      --target '{"type": "agent", "ref": "refunds-agent"}'
    ```

`minScore`를 지우면 인텐트가 다시 Router의 임계값을 사용합니다. CLI의 `intents update`는 `null`을 보낼 수 없으므로 CLI 예제는 대상만 변경합니다. 필드를 지우려면 다른 클라이언트를 사용하세요.

## 동시 변경 사항 덮어쓰기 방지하기

모든 인텐트에는 인텐트를 쓸 때마다 바뀌는 `revision`이 있습니다. 인텐트를 읽은 다음 변경 사항과 함께 그 리비전을 `expectedRevision`으로 보내면, 그사이에 아무도 인텐트를 변경하지 않은 경우에만 쓰기가 성공합니다. 이 예제는 설명을 변경하고 인텐트의 나머지는 그대로 둡니다. 조건부 `PUT`도 같은 방식으로 동작하지만 인텐트 전체를 교체합니다.

=== "Python"

    ```python
    current = router.intent("refund")
    changed = router.update(
        "refund",
        description="The customer wants a refund or a chargeback reversed.",
        expected_revision=current.revision,
    )
    print(changed.name, changed.revision)
    ```

=== "TypeScript"

    ```typescript
    const { result: current } = await router.getIntent("refund");
    const { result: changed } = await router.updateIntent("refund", undefined, {
      description: "The customer wants a refund or a chargeback reversed.",
      expectedRevision: current.revision,
    });
    console.log(changed.name, changed.revision);
    ```

=== "cURL"

    ```shell
    REVISION=$(curl --fail-with-body --silent --show-error \
      "$ROUTER_API/intents/refund" \
      -H "Authorization: Bearer $IRIS_INTENT_ROUTER_API_KEY" | jq -er .revision)
    curl --fail-with-body --silent --show-error \
      -X PATCH "$ROUTER_API/intents/refund" \
      -H "Authorization: Bearer $IRIS_INTENT_ROUTER_API_KEY" \
      -H 'Content-Type: application/json' \
      --data "$(jq -n --arg rev "$REVISION" '{
        description: "The customer wants a refund or a chargeback reversed.",
        expectedRevision: $rev
      }')" | jq -c '{name, revision}'
    ```

=== "CLI"

    ```shell
    REVISION=$(iris --json intent-router intents show refund | jq -er .revision)
    iris intent-router intents update refund \
      --description "The customer wants a refund or a chargeback reversed." \
      --expected-revision "$REVISION"
    ```

오래된 리비전은 `412`와 `/errors/revision-conflict` 유형으로 실패합니다. 인텐트를 다시 읽고, 변경 사항을 다시 적용하고, 재시도하세요. 쓸 때마다 새 리비전이 반환되므로, 이미 성공한 조건부 쓰기를 재시도해도 `412`로 실패합니다. 인텐트를 읽어 확인하세요. 예시 작업으로 예시를 추가하거나 삭제해도 리비전은 변경되지 않습니다.

## 예시 관리하기

기존 인텐트에 표현을 추가합니다. 각 요청은 예시 1~256개를 받아 기존 예시 뒤에 추가합니다. 표현을 반복하면 그 자리를 유지하고 다시 임베딩하지 않습니다.

=== "Python"

    ```python
    for example in router.add_examples("refund", ["send my money back", "i was charged twice"]):
        print(example.example_id, example.text)
    ```

=== "TypeScript"

    ```typescript
    const { result: added } = await router.addExamples("refund", {
      examples: ["send my money back", "i was charged twice"],
    });
    for (const example of added.items) console.log(example.exampleId, example.text);
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X POST "$ROUTER_API/intents/refund/examples" \
      -H "Authorization: Bearer $IRIS_INTENT_ROUTER_API_KEY" \
      -H 'Content-Type: application/json' \
      --data '{"examples": ["send my money back", "i was charged twice"]}' | jq -c '.items[] | {exampleId, text}'
    ```

=== "CLI"

    ```shell
    iris intent-router examples add refund "send my money back" "i was charged twice"
    ```

응답은 각 예시를 `exampleId`와 함께 나열합니다. 인텐트의 예시를 쓰인 순서대로 나열하며, 인텐트와 같은 `limit` 및 `cursor` 페이지 매김을 사용합니다.

=== "Python"

    ```python
    examples = router.examples("refund")
    for example in examples:
        print(example.example_id, example.text)
    ```

=== "TypeScript"

    ```typescript
    const { result: examples } = await router.listExamples("refund", 50);
    for (const example of examples.items) console.log(example.exampleId, example.text);
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      "$ROUTER_API/intents/refund/examples?limit=50" \
      -H "Authorization: Bearer $IRIS_INTENT_ROUTER_API_KEY" > examples.json
    jq -c '.items[] | {exampleId, text}' examples.json
    ```

=== "CLI"

    ```shell
    iris --json intent-router examples list refund --limit 50 > examples.json
    jq -c '.items[] | {exampleId, text}' examples.json
    ```

식별자로 예시 하나를 읽거나 삭제합니다. 다른 인텐트의 식별자를 읽으면 `404`가 반환됩니다. 인텐트에 없는 예시를 삭제하면 성공하고 아무것도 변경되지 않으며, 존재하지 않는 인텐트 아래에서 삭제하면 `404`가 반환됩니다.

=== "Python"

    ```python
    router.remove_example("refund", examples[0].example_id)
    ```

=== "TypeScript"

    ```typescript
    await router.deleteExample("refund", examples.items[0].exampleId);
    ```

=== "cURL"

    ```shell
    EXAMPLE_ID=$(jq -er '.items[0].exampleId' examples.json)
    curl --fail-with-body --silent --show-error \
      -X DELETE "$ROUTER_API/intents/refund/examples/$EXAMPLE_ID" \
      -H "Authorization: Bearer $IRIS_INTENT_ROUTER_API_KEY"
    ```

=== "CLI"

    ```shell
    EXAMPLE_ID=$(jq -er '.items[0].exampleId' examples.json)
    iris intent-router examples delete refund "$EXAMPLE_ID" --yes
    ```

## 인텐트 삭제하기

인텐트를 삭제하면 인텐트와 모든 예시가 제거됩니다. 없는 인텐트를 삭제해도 성공합니다.

=== "Python"

    ```python
    router.remove("cancel_order")
    ```

=== "TypeScript"

    ```typescript
    await router.deleteIntent("cancel_order");
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X DELETE "$ROUTER_API/intents/cancel_order" \
      -H "Authorization: Bearer $IRIS_INTENT_ROUTER_API_KEY"
    ```

=== "CLI"

    ```shell
    iris intent-router intents delete cancel_order --yes
    ```

## Router 비우기 {#clear-a-router}

비우기는 모든 인텐트와 예시를 제거하고 Router는 유지합니다. `scope`는 필수이며 `INTENTS`가 유일한 값입니다. 기본값이 없으므로 요청이 실수로 Router를 비울 수 없습니다. 비우기는 빠른 시작의 인텐트도 제거하며, [쿼리 일치시키기](match.md) 예제는 실행하기 전에 이를 다시 만듭니다.

=== "Python"

    ```python
    router.clear()
    ```

=== "TypeScript"

    ```typescript
    await router.clear({ scope: "INTENTS" });
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X POST "$ROUTER_API/clear" \
      -H "Authorization: Bearer $IRIS_INTENT_ROUTER_API_KEY" \
      -H 'Content-Type: application/json' \
      --data '{"scope": "INTENTS"}'
    ```

=== "CLI"

    ```shell
    iris intent-router clear --scope intents --yes
    ```

## 좋은 예시 작성하기

- **표현을 다양하게 하세요.** 짧은 표현과 긴 표현, 그리고 사용자가 실제로 쓰는 어휘를 포함하세요.
- **예시 하나에는 한 가지만 담으세요.** 두 요청이 섞인 예시는 인텐트를 양쪽으로 끌어당깁니다.
- **겹치는 인텐트를 구분하세요.** 두 인텐트가 계속 같은 쿼리와 일치하면, 둘을 구별하는 예시를 추가하거나 `minScore`를 올리세요.
- **실제로 놓친 쿼리를 예시로 추가하세요.** 쿼리가 잘못된 인텐트를 반환하거나 아무것도 반환하지 않으면 올바른 인텐트의 예시로 추가하세요.

점수와 임계값이 예시와 어떻게 상호 작용하는지는 [쿼리 일치시키기](match.md)를 참고하세요.
