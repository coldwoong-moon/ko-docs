<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/namespaces/namespace-routing/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 네임스페이스 라우팅

장기 메모리의 공유 네임스페이스 라우팅과 허용 규칙을 구성합니다.

네임스페이스 라우팅은 조건에 맞는 메모리에 대해 공유 네임스페이스를 선택합니다. 허용 규칙(admission rule)은 메모리가 대상에 들어갈 수 있는지 확인합니다. 라우팅을 사용하여 공유 메모리를 콘텐츠별로 구성하고, 허용 규칙을 사용하여 네임스페이스에 속하지 않는 콘텐츠를 거부하세요.

정책은 하나의 저장소에 적용됩니다. 안정적인 `namespaceId` 값을 사용하여 기존 공유 네임스페이스 리소스를 대상으로 합니다. 네임스페이스를 만들거나 접근 권한을 변경하지는 않습니다. 네임스페이스 라우팅은 Redis Cloud에서 사용할 수 있으며 자체 관리형 배포에서 활성화되어 있습니다. 저장소에서 사용하려면 정책을 구성하세요. 자체 관리형 프로세스 설정은 [네임스페이스 라우팅 구성하기](https://redis.io/docs/latest/operate/iris/agent-memory/self-managed/configuration/#enable-namespace-routing)를 참고하세요.

## 배치와 허용 이해하기

| 요청 | 동작 |
|:--------|:---------|
| `namespaceId`로 메모리 만들기 | 허용 확인 후 그 대상을 사용합니다. 서비스가 다른 대상을 선택하는 일은 없습니다. |
| `namespaceId` 없이 메모리 만들기 | 네임스페이스 없이 만듭니다. 자동 라우팅은 이를 공유 네임스페이스에 배치하지 않습니다. |
| `namespaceId`로 메모리 옮기기 | 허용 확인 후 그 대상을 사용합니다. 일괄 이동과 `namespaceId`에 대한 단일 `PATCH`에 적용됩니다. |
| `namespaceId` 없이 메모리 옮기기 | 메모리가 이미 공유 네임스페이스에 있는 경우에만 자동 라우팅을 평가합니다. |
| 메모리 업데이트하기 | 병합된 레코드를 현재 대상의 허용 규칙과 대조합니다. 업데이트가 다른 대상을 선택하는 일은 없습니다. |

라우팅이 비활성화되어 있거나, 조건에 맞는 대상이 없거나, 메모리가 개인 메모리이거나 네임스페이스가 없으면, 자동 이동은 현재 배치를 유지하고 항목별 오류를 반환합니다. 이동 응답에서는 `moved`와 `errors`를 모두 검사하세요. 일괄 생성도 레코드별 실패를 `errors`에 보고합니다. 보관된 네임스페이스로 명시적으로 이동하면 `409 Conflict`가 반환됩니다.

## 정책 구성하기

이 예제들은 [빠른 시작](../quickstart.md)에서 이어집니다. 같은 `.env` 연결 값을 로드하고 그 사용자 ID를 재사용하세요. 예제를 펼치면 연결까지 처리하는 전체 프로그램을 복사할 수 있습니다.

실행할 때마다 프로그램의 모든 쓰기가 반복됩니다. 새 멱등성 키를 사용하는 세션 이벤트 쓰기와 메모리 생성은 새 레코드를 추가하므로, 다시 실행하기 전에 정리를 실행하거나 식별자를 변경하세요.

정책은 메모리를 기존 공유 네임스페이스로 라우팅합니다. 대상으로 사용할 [공유 네임스페이스를 만들고](index.md#create-a-shared-namespace) ID를 보관하세요.

=== "Python"

    ```python
    travel_namespace_id = memory.shared_namespace("example-team-travel")
    print("Destination:", travel_namespace_id)
    ```

=== "TypeScript"

    ```typescript
    const { namespace: destination } = await memory.createNamespace({
      name: "example-team-travel",
      scope: "SHARED",
    });
    const travelNamespaceId = destination.namespaceId;
    console.log("Destination:", travelNamespaceId);
    ```

=== "cURL"

    ```shell
    TRAVEL_NAMESPACE_ID=$(curl --fail-with-body --silent --show-error \
      -X POST "$MEMORY_API/namespaces" \
      -H "Authorization: Bearer $IRIS_AGENT_MEMORY_API_KEY" \
      -H 'Content-Type: application/json' \
      --data '{"name": "example-team-travel", "scope": "SHARED"}' | jq -er '.namespace.namespaceId')
    echo "Destination: $TRAVEL_NAMESPACE_ID"
    ```

변경하기 전에 현재 정책을 읽습니다.

=== "Python"

    ```python
    current = memory.client.get_namespace_routing().policy
    print(current.model_dump_json(by_alias=True, indent=2))
    ```

=== "TypeScript"

    ```typescript
    const { policy } = await memory.getNamespaceRouting();
    console.log(policy);
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      "$MEMORY_API/namespace-routing" \
      -H "Authorization: Bearer $IRIS_AGENT_MEMORY_API_KEY" > current-policy.json
    jq .policy current-policy.json
    ```

이 예제는 대소문자를 무시하고 `travel`이 포함된 텍스트를 대상 네임스페이스에 받아들입니다. **PUT은 정책 전체를 교체합니다.** 정책은 저장소를 사용하는 모든 애플리케이션에 적용되므로, 예제는 기존 규칙을 유지하고 ID가 같은 규칙만 교체합니다. 정책을 교체하려면 관리자 역할(`suite_admin` 또는 `product_admin`)이 있는 사용자 자격 증명이 필요합니다. 에이전트 API 키는 전체 권한이 있더라도 `403 Forbidden`을 받습니다.

=== "Python"

    ```python
    travel_rule = {
        "id": "example-travel",
        "enabled": True,
        "action": "ACCEPT",
        "destination_namespace_id": travel_namespace_id,
        "strategies": [{
            "kind": "MATCHER_SPEC",
            "matcher": {"kind": "REGEX", "regex": {"pattern": "(?i)travel"}},
        }],
    }
    # PUT replaces the whole policy, so keep the rules that are already there.
    kept = [rule for rule in current.rules or [] if rule.id != travel_rule["id"]]
    saved = memory.client.put_namespace_routing(
        policy={"enabled": True, "rules": [*kept, travel_rule]},
    )
    print(saved.policy.model_dump_json(by_alias=True, indent=2))
    ```

=== "TypeScript"

    ```typescript
    const travelRule = {
      id: "example-travel",
      enabled: true,
      action: "ACCEPT",
      destinationNamespaceId: travelNamespaceId,
      strategies: [{
        kind: "MATCHER_SPEC",
        matcher: { kind: "REGEX", regex: { pattern: "(?i)travel" } },
      }],
    } as const;
    // PUT replaces the whole policy, so keep the rules that are already there.
    const kept = (policy.rules ?? []).filter((rule) => rule.id !== travelRule.id);
    const saved = await memory.putNamespaceRouting({
      policy: {
        enabled: true,
        rules: [...kept, { ...travelRule, strategies: [...travelRule.strategies] }],
      },
    });
    console.log(saved.policy);
    ```

=== "cURL"

    ```shell
    # PUT replaces the whole policy, so keep the rules that are already there.
    jq --arg ns "$TRAVEL_NAMESPACE_ID" '{policy: {
      enabled: true,
      rules: ([(.policy.rules // [])[] | select(.id != "example-travel")] + [{
        id: "example-travel",
        enabled: true,
        action: "ACCEPT",
        destinationNamespaceId: $ns,
        strategies: [{kind: "MATCHER_SPEC", matcher: {kind: "REGEX", regex: {pattern: "(?i)travel"}}}]
      }])
    }}' current-policy.json > policy.json
    curl --fail-with-body --silent --show-error \
      -X PUT "$MEMORY_API/namespace-routing" \
      -H "Authorization: Bearer $IRIS_AGENT_MEMORY_API_KEY" \
      -H 'Content-Type: application/json' --data-binary @policy.json | jq .policy
    ```

## 규칙이 평가되는 방식

이 예제에서 `example-travel`은 정규식 매처라는 전략 하나가 있는 허용(accept) 규칙입니다.

활성화된 `ACCEPT` 규칙은 후보 대상을 선택합니다. 허용 규칙은 목록 순서대로 실행됩니다. 목록에서 뒤에 있는 규칙을 포함하여 해당 대상에 대해 활성화된 모든 `REJECT` 규칙이 적용됩니다. 일치하는 거부 규칙은 후보를 기각합니다. 그러면 자동 라우팅은 다른 후보를 시도하고, 명시적 배치는 다른 네임스페이스를 선택하지 않고 실패합니다.

규칙 안의 전략은 목록 순서대로 실행되며, 첫 번째로 일치하는 전략이 규칙을 발동합니다. 전략이 없는 허용 규칙은 항상 일치합니다. 전략이 없는 거부 규칙은 절대 일치하지 않습니다. 텍스트 패턴에는 `REGEX` 매처와 함께 `MATCHER_SPEC`을, 모델이 평가하는 지침에는 `llmPrompt`와 함께 `LLM_PROMPT`를 사용하세요. 각 전략에는 선언된 `kind`에 해당하는 블록만 들어 있어야 합니다.

저장된 정책이 없는 저장소는 비어 있고 비활성화된 정책을 반환합니다. 정규 표현식은 RE2 구문을 사용합니다. 룩어라운드, 역참조, 유효하지 않은 표현식, 빈 텍스트와 일치할 수 있는 패턴은 지원되지 않습니다. 정책은 최대 32개의 규칙과 규칙당 8개의 전략을 지원합니다. 유효성 검사와 오류 응답은 [`PutNamespaceRouting`](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/api-reference/#operation/PutNamespaceRouting)을 참고하세요.

## 정책으로 메모리 옮기기

기존 공유 메모리에 대해 정책을 평가하려면 이동 요청에서 대상을 생략하세요. 먼저 다른 공유 네임스페이스에 테스트 메모리를 만듭니다.

=== "Python"

    ```python
    source_namespace_id = memory.shared_namespace("example-routing-source")
    note = memory.remember(
        "Travel policy allows train tickets.",
        owner=OWNER_ID,
        namespace_id=source_namespace_id,
        memory_id="example-routing-travel",
    )
    ```

=== "TypeScript"

    ```typescript
    const { namespace: source } = await memory.createNamespace({
      name: "example-routing-source",
      scope: "SHARED",
    });
    const noteId = "example-routing-travel";
    await memory.bulkCreateLongTermMemories({
      memories: [{
        memoryId: noteId,
        text: "Travel policy allows train tickets.",
        ownerId: OWNER_ID,
        namespaceId: source.namespaceId,
      }],
      idempotencyKey: crypto.randomUUID(),
    });
    ```

=== "cURL"

    ```shell
    SOURCE_NAMESPACE_ID=$(curl --fail-with-body --silent --show-error \
      -X POST "$MEMORY_API/namespaces" \
      -H "Authorization: Bearer $IRIS_AGENT_MEMORY_API_KEY" \
      -H 'Content-Type: application/json' \
      --data '{"name": "example-routing-source", "scope": "SHARED"}' | jq -er '.namespace.namespaceId')
    jq -n --arg owner "$OWNER_ID" --arg ns "$SOURCE_NAMESPACE_ID" --arg key "$(uuidgen)" '{
      memories: [{
        memoryId: "example-routing-travel",
        ownerId: $owner,
        namespaceId: $ns,
        text: "Travel policy allows train tickets."
      }],
      idempotencyKey: $key
    }' > memories.json
    curl --fail-with-body --silent --show-error \
      -X POST "$MEMORY_API/memories" \
      -H "Authorization: Bearer $IRIS_AGENT_MEMORY_API_KEY" \
      -H 'Content-Type: application/json' --data-binary @memories.json | jq .
    ```

그런 다음 대상 없이 옮깁니다.

=== "Python"

    ```python
    moved = memory.client.move_long_term_memories(memory_ids=[note.id])
    print("Moved:", moved.moved)
    for error in moved.errors or []:
        print("Not moved:", error.memory_id, error.status, error.title, error.detail)
    ```

=== "TypeScript"

    ```typescript
    const moved = await memory.moveLongTermMemories({ memoryIds: [noteId] });
    console.log("Moved:", moved.moved);
    for (const error of moved.errors ?? []) console.log("Not moved:", error);
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X POST "$MEMORY_API/memories/move" \
      -H "Authorization: Bearer $IRIS_AGENT_MEMORY_API_KEY" \
      -H 'Content-Type: application/json' \
      --data '{"memoryIds": ["example-routing-travel"]}' | jq '{moved, errors}'
    ```

예제 메모리는 이미 공유 네임스페이스에 속하고 일치하는 텍스트를 포함해야 합니다. 라우팅이 비활성화되어 있거나 일치하는 규칙이 없으면 메모리는 제자리에 남고 응답이 항목별 오류를 보고합니다.

```json
{
  "moved": [],
  "errors": [
    {
      "memoryId": "example-routing-travel",
      "status": 400,
      "title": "Namespace Routing Did Not Match",
      "detail": "namespace routing matched no destination",
      "type": "/errors/invalid-data"
    }
  ]
}
```

요청은 ID를 1~100개 받습니다. 대상을 명시적으로 선택하려면 `namespaceId`를 전달하세요. 명시적 배치에서도 허용 확인이 실행됩니다.

=== "Python"

    ```python
    moved = memory.client.move_long_term_memories(
        memory_ids=[note.id], namespace_id=travel_namespace_id,
    )
    print("Moved:", moved.moved)
    for error in moved.errors or []:
        print("Not moved:", error.memory_id, error.status, error.title, error.detail)
    ```

=== "TypeScript"

    ```typescript
    const explicit = await memory.moveLongTermMemories({
      memoryIds: [noteId],
      namespaceId: travelNamespaceId,
    });
    console.log("Moved:", explicit.moved);
    for (const error of explicit.errors ?? []) console.log("Not moved:", error);
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X POST "$MEMORY_API/memories/move" \
      -H "Authorization: Bearer $IRIS_AGENT_MEMORY_API_KEY" \
      -H 'Content-Type: application/json' \
      --data "$(jq -n --arg ns "$TRAVEL_NAMESPACE_ID" '{memoryIds: ["example-routing-travel"], namespaceId: $ns}')" | jq '{moved, errors}'
    ```

메모리 하나를 배치하려면 `namespaceId`만 담아 `PATCH /iris/data/v1/agent-memory/stores/{storeId}/memories/{memoryId}`를 보낼 수도 있습니다. 같은 허용 확인이 적용되며, 네임스페이스만 업데이트하면 메모리의 현재 만료(TTL)가 유지됩니다. [메모리 배치하고 검색하기](index.md#place-and-retrieve-memories)를 참고하세요.
