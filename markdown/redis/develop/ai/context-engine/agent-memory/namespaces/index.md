<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/namespaces/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 네임스페이스

선택적 네임스페이스로 세션 메모리와 장기 메모리를 묶습니다.

네임스페이스는 선택 사항입니다. 프로젝트, 팀 또는 사용자별로 메모리를 묶을 때 사용하세요. 예를 들어 여행 에이전트는 사용자의 여행 메모리를 개인 `example-travel` 네임스페이스에 보관할 수 있습니다.

네임스페이스에 쓰기 전에 먼저 만드세요. 응답에는 서버가 생성한 `namespaceId`가 들어 있습니다. 이 ID를 저장하여 세션 이벤트와 장기 메모리 쓰기에서 `namespaceId`로 사용하세요. 그 네임스페이스에서 메모리를 검색할 때도 이 ID를 사용합니다. 네임스페이스의 이름을 바꾸면 이름과 경로가 바뀔 수 있지만 ID는 그대로 유지됩니다.

## 개인 네임스페이스 만들기 {#create-a-personal-namespace}

이 예제들은 [빠른 시작](../quickstart.md)에서 이어집니다. 같은 `.env` 연결 값을 로드하고 그 사용자 ID를 재사용하세요. 예제를 펼치면 연결까지 처리하는 전체 프로그램을 복사할 수 있습니다.

실행할 때마다 프로그램의 모든 쓰기가 반복됩니다. 새 멱등성 키를 사용하는 세션 이벤트 쓰기와 메모리 생성은 새 레코드를 추가하므로, 다시 실행하기 전에 정리를 실행하거나 식별자를 변경하세요.

이 예제는 개인 네임스페이스를 사용하여 여행 메모리를 묶습니다. 사용자의 여행 메모리를 위한 개인 네임스페이스를 만들고 반환된 ID를 보관합니다.

=== "Python"

    ```python
    created = memory.client.create_namespace(request={
        "name": "example-travel",
        "scope": models.NamespaceScope.PERSONAL,
        "owner_id": OWNER_ID,
    })
    namespace_id = created.namespace.namespace_id
    print("Personal namespace:", namespace_id)
    ```

=== "TypeScript"

    ```typescript
    const { namespace: personal } = await memory.createNamespace({
      name: "example-travel",
      scope: "PERSONAL",
      ownerId: OWNER_ID,
    });
    const namespaceId = personal.namespaceId;
    console.log("Personal namespace:", namespaceId);
    ```

=== "cURL"

    ```shell
    jq -n --arg owner "$OWNER_ID" \
      '{name: "example-travel", scope: "PERSONAL", ownerId: $owner}' > namespace.json
    NAMESPACE_ID=$(curl --fail-with-body --silent --show-error \
      -X POST "$MEMORY_API/namespaces" \
      -H "Authorization: Bearer $IRIS_AGENT_MEMORY_API_KEY" \
      -H 'Content-Type: application/json' --data-binary @namespace.json | jq -er '.namespace.namespaceId')
    echo "Personal namespace: $NAMESPACE_ID"
    ```

ID를 저장하고 이후 실행에서 재사용하세요. 같은 네임스페이스를 다시 만들면 `409 Conflict`가 반환됩니다. ID를 잃어버렸으면 `scope=PERSONAL`과 사용자 ID로 설정한 `ownerId`로 개인 루트를 나열한 다음 이름으로 네임스페이스를 찾으세요.

이 네임스페이스로 새 세션을 시작합니다. 추출된 메모리는 이를 상속합니다.

=== "Python"

    ```python
    conversation = memory.conversation(
        owner=OWNER_ID,
        session_id="example-travel-namespace-session",
        namespace_id=namespace_id,
    )
    conversation.user("I am visiting Tokyo and Kyoto next month.")
    ```

=== "TypeScript"

    ```typescript
    await memory.addSessionEvent("example-travel-namespace-session", {
      actorId: OWNER_ID,
      role: "USER",
      content: [{ text: "I am visiting Tokyo and Kyoto next month." }],
      createdAt: new Date(),
      namespaceId,
      idempotencyKey: crypto.randomUUID(),
    });
    ```

=== "cURL"

    ```shell
    jq -n --arg owner "$OWNER_ID" --arg ns "$NAMESPACE_ID" \
      --arg now "$(date -u +%Y-%m-%dT%H:%M:%SZ)" --arg key "$(uuidgen)" '{
      actorId: $owner,
      role: "USER",
      content: [{text: "I am visiting Tokyo and Kyoto next month."}],
      createdAt: $now,
      namespaceId: $ns,
      idempotencyKey: $key
    }' > event.json
    curl --fail-with-body --silent --show-error \
      -X POST "$MEMORY_API/sessions/example-travel-namespace-session/events" \
      -H "Authorization: Bearer $IRIS_AGENT_MEMORY_API_KEY" \
      -H 'Content-Type: application/json' --data-binary @event.json | jq .
    ```

## 공유 네임스페이스 만들기 {#create-a-shared-namespace}

공유 네임스페이스는 애플리케이션이 여러 사용자나 에이전트에 걸쳐 사용하는 메모리를 묶습니다. 예를 들어 여행 계획 팀은 팀의 모든 사람에게 필요한 정보에 공유 `example-team-travel` 네임스페이스를 사용할 수 있습니다. 이 네임스페이스의 스코프는 `SHARED`이며 네임스페이스 소유자가 없습니다. 개별 장기 메모리에는 여전히 자체 `ownerId` 값이 있습니다.

애플리케이션은 팀을 위해 세션을 시작하거나 장기 메모리를 만들 때 같은 네임스페이스 ID를 사용합니다. 각 대화는 자체 세션 ID를 유지합니다. 그 세션들에서 추출된 메모리는 공유 네임스페이스를 사용하므로, 이후 검색은 여러 대화와 소유자의 정보를 회상할 수 있습니다.

누가 팀의 메모리에 기여하고 검색할 수 있는지는 애플리케이션이 결정합니다. 쓰거나 검색하기 전에 사용자의 접근 권한을 확인하세요. `SHARED` 스코프는 메모리를 묶는 방식을 설명할 뿐, 사용자에게 접근 권한을 부여하지 않습니다.

`scope`를 `SHARED`로 설정하고 `ownerId` 없이 네임스페이스를 만듭니다. Python에서 `memory.shared_namespace()`는 그 이름을 가진 공유 네임스페이스의 ID를 반환하고, 존재하지 않는 경우에만 네임스페이스를 만듭니다. cURL 요청은 네임스페이스를 직접 만듭니다.

=== "Python"

    ```python
    shared_namespace_id = memory.shared_namespace("example-team-travel")
    print("Shared namespace:", shared_namespace_id)
    ```

=== "TypeScript"

    ```typescript
    const { namespace: shared } = await memory.createNamespace({
      name: "example-team-travel",
      scope: "SHARED",
    });
    const sharedNamespaceId = shared.namespaceId;
    console.log("Shared namespace:", sharedNamespaceId);
    ```

=== "cURL"

    ```shell
    SHARED_NAMESPACE_ID=$(curl --fail-with-body --silent --show-error \
      -X POST "$MEMORY_API/namespaces" \
      -H "Authorization: Bearer $IRIS_AGENT_MEMORY_API_KEY" \
      -H 'Content-Type: application/json' \
      --data '{"name": "example-team-travel", "scope": "SHARED"}' | jq -er '.namespace.namespaceId')
    echo "Shared namespace: $SHARED_NAMESPACE_ID"
    ```

같은 루트를 다시 만들면 `409 Conflict`가 반환됩니다. ID를 잃어버렸으면 `scope=SHARED`로 루트 네임스페이스를 나열하여 `example-team-travel`을 찾거나 `memory.shared_namespace()`를 다시 호출하세요.

이 네임스페이스에 대화를 추가하려면 새 세션 ID를 사용하고 첫 이벤트의 네임스페이스 ID를 공유 ID로 설정하세요. Python에서는 `memory.conversation(..., namespace_id=shared_namespace_id)`를 사용하고, cURL에서는 첫 이벤트에 `"namespaceId"`를 설정합니다. 장기 메모리를 직접 만들 때는 각 레코드에 네임스페이스 ID를 설정하세요. 네임스페이스를 만들어도 기존 메모리가 그 안으로 옮겨지지는 않습니다.

이 예제는 공유 네임스페이스에 팀 메모리 하나를 만듭니다.

=== "Python"

    ```python
    memory.remember(
        "The team books refundable rail passes for every Japan trip.",
        owner=OWNER_ID,
        namespace_id=shared_namespace_id,
    )
    ```

=== "TypeScript"

    ```typescript
    await memory.bulkCreateLongTermMemories({
      memories: [{
        memoryId: crypto.randomUUID(),
        text: "The team books refundable rail passes for every Japan trip.",
        ownerId: OWNER_ID,
        namespaceId: sharedNamespaceId,
      }],
      idempotencyKey: crypto.randomUUID(),
    });
    ```

=== "cURL"

    ```shell
    jq -n --arg owner "$OWNER_ID" --arg ns "$SHARED_NAMESPACE_ID" --arg key "$(uuidgen)" '{
      memories: [{
        memoryId: "example-rail-passes",
        ownerId: $owner,
        namespaceId: $ns,
        text: "The team books refundable rail passes for every Japan trip."
      }],
      idempotencyKey: $key
    }' > memories.json
    curl --fail-with-body --silent --show-error \
      -X POST "$MEMORY_API/memories" \
      -H "Authorization: Bearer $IRIS_AGENT_MEMORY_API_KEY" \
      -H 'Content-Type: application/json' --data-binary @memories.json | jq .
    ```

### 공유 메모리 회상하기

공유 네임스페이스에 메모리를 쓴 후 그 네임스페이스 ID로 검색합니다. 빈 네임스페이스는 메모리를 반환하지 않습니다.

`memory.recall()`은 소유자의 메모리를 검색한 다음 `shared`의 각 네임스페이스를 검색합니다. 공유 검색에는 소유자 필터가 없으므로, 결과에 그 네임스페이스에서 서로 다른 소유자와 연결된 메모리가 포함될 수 있습니다. CLI의 `--shared` 옵션은 네임스페이스 이름을 받습니다. cURL 요청은 공유 네임스페이스만 검색합니다. 한 소유자의 메모리만 필요하면 `ownerId` 필터를 추가하세요.

=== "Python"

    ```python
    known = memory.recall(
        "What travel requirements has the team discussed?",
        owner=OWNER_ID,
        shared=[shared_namespace_id],
    )
    print(known.as_prompt())
    ```

=== "TypeScript"

    ```typescript
    const recalled = await memory.searchLongTermMemory({
      query: "What travel requirements has the team discussed?",
      filter: { namespaceId: { in: [sharedNamespaceId] } },
      limit: 5,
    });
    for (const item of recalled.items) console.log(item.text);
    ```

=== "cURL"

    ```shell
    jq -n --arg ns "$SHARED_NAMESPACE_ID" '{
      query: "What travel requirements has the team discussed?",
      filter: {namespaceId: {eq: $ns}},
      limit: 5
    }' > search.json
    curl --fail-with-body --silent --show-error \
      -X POST "$MEMORY_API/memories/search" \
      -H "Authorization: Bearer $IRIS_AGENT_MEMORY_API_KEY" \
      -H 'Content-Type: application/json' --data-binary @search.json | jq '.items[] | {memoryId, ownerId, text}'
    ```

=== "CLI"

    ```shell
    set -euo pipefail

    iris agent-memory memories search \
      "What travel requirements has the team discussed?" \
      --owner quickstart-user --shared example-team-travel --prompt
    ```

네임스페이스 필터는 정확히 그 네임스페이스를 선택합니다. 하위 네임스페이스도 검색하려면 하위 네임스페이스를 나열하고 `filter.namespaceId.in`에 ID를 포함하세요.

## 메모리 배치하고 검색하기 {#place-and-retrieve-memories}

세션을 시작할 때 첫 이벤트에 `"namespaceId": "<namespace-id>"`를 전달하세요. 첫 이벤트가 세션 네임스페이스를 고정합니다. 이후 이벤트는 이를 추가하거나 변경할 수 없습니다. 세션에서 추출된 메모리는 그 네임스페이스를 사용하므로, 빠른 시작 예제에 네임스페이스를 추가할 때는 새 세션 ID를 사용하세요.

장기 메모리를 직접 만들 때는 각 레코드에 `namespaceId`를 설정하세요. 기존 메모리 하나를 옮기려면 `namespaceId`만 담아 `PATCH /iris/data/v1/agent-memory/stores/{storeId}/memories/{memoryId}`를 보냅니다(Python에서는 `memory.client.update_long_term_memory()`). 네임스페이스만 업데이트하면 메모리의 현재 만료(TTL)가 유지됩니다.

=== "Python"

    ```python
    hotel = memory.remember(
        "The user is staying at a hotel near Gion in Kyoto.",
        owner=OWNER_ID,
        memory_id="example-kyoto-hotel",
    )
    updated = memory.client.update_long_term_memory(
        memory_id=hotel.id, namespace_id=namespace_id,
    )
    print(updated.memory_id, "is in", updated.namespace_id)
    ```

=== "TypeScript"

    ```typescript
    const hotelId = "example-kyoto-hotel";
    await memory.bulkCreateLongTermMemories({
      memories: [{
        memoryId: hotelId,
        text: "The user is staying at a hotel near Gion in Kyoto.",
        ownerId: OWNER_ID,
      }],
      idempotencyKey: crypto.randomUUID(),
    });
    const updated = await memory.updateLongTermMemory(hotelId, { namespaceId });
    console.log(updated.memoryId, "is in", updated.namespaceId);
    ```

=== "cURL"

    ```shell
    jq -n --arg owner "$OWNER_ID" --arg key "$(uuidgen)" '{
      memories: [{memoryId: "example-kyoto-hotel", ownerId: $owner, text: "The user is staying at a hotel near Gion in Kyoto."}],
      idempotencyKey: $key
    }' > hotel.json
    curl --fail-with-body --silent --show-error \
      -X POST "$MEMORY_API/memories" \
      -H "Authorization: Bearer $IRIS_AGENT_MEMORY_API_KEY" \
      -H 'Content-Type: application/json' --data-binary @hotel.json > /dev/null
    curl --fail-with-body --silent --show-error \
      -X PATCH "$MEMORY_API/memories/example-kyoto-hotel" \
      -H "Authorization: Bearer $IRIS_AGENT_MEMORY_API_KEY" \
      -H 'Content-Type: application/json' \
      --data "$(jq -n --arg ns "$NAMESPACE_ID" '{namespaceId: $ns}')" | jq '{memoryId, namespaceId}'
    ```

한 요청으로 여러 메모리를 옮기려면 메모리 ID와 대상 `namespaceId`로 `POST /iris/data/v1/agent-memory/stores/{storeId}/memories/move`(Python에서는 `memory.client.move_long_term_memories()`)를 사용하세요. 두 요청 모두 대상에서 허용 확인을 실행합니다. 묶음이 완료되었다고 간주하기 전에 일괄 이동 응답의 `moved`와 `errors`를 모두 확인하세요.

=== "Python"

    ```python
    arrival = memory.remember(
        "The user lands in Tokyo on a Friday evening.",
        owner=OWNER_ID,
        memory_id="example-tokyo-arrival",
    )
    moved = memory.client.move_long_term_memories(
        memory_ids=[arrival.id], namespace_id=namespace_id,
    )
    print("Moved:", moved.moved)
    for error in moved.errors or []:
        print("Not moved:", error.memory_id, error.status, error.title)
    ```

=== "TypeScript"

    ```typescript
    const arrivalId = "example-tokyo-arrival";
    await memory.bulkCreateLongTermMemories({
      memories: [{
        memoryId: arrivalId,
        text: "The user lands in Tokyo on a Friday evening.",
        ownerId: OWNER_ID,
      }],
      idempotencyKey: crypto.randomUUID(),
    });
    const moved = await memory.moveLongTermMemories({ memoryIds: [arrivalId], namespaceId });
    console.log("Moved:", moved.moved);
    for (const error of moved.errors ?? []) console.log("Not moved:", error);
    ```

=== "cURL"

    ```shell
    jq -n --arg owner "$OWNER_ID" --arg key "$(uuidgen)" '{
      memories: [{memoryId: "example-tokyo-arrival", ownerId: $owner, text: "The user lands in Tokyo on a Friday evening."}],
      idempotencyKey: $key
    }' > arrival.json
    curl --fail-with-body --silent --show-error \
      -X POST "$MEMORY_API/memories" \
      -H "Authorization: Bearer $IRIS_AGENT_MEMORY_API_KEY" \
      -H 'Content-Type: application/json' --data-binary @arrival.json > /dev/null
    curl --fail-with-body --silent --show-error \
      -X POST "$MEMORY_API/memories/move" \
      -H "Authorization: Bearer $IRIS_AGENT_MEMORY_API_KEY" \
      -H 'Content-Type: application/json' \
      --data "$(jq -n --arg ns "$NAMESPACE_ID" '{memoryIds: ["example-tokyo-arrival"], namespaceId: $ns}')" | jq '{moved, errors}'
    ```

네임스페이스 하나는 `filter.namespaceId.eq`로, 여러 ID는 `filter.namespaceId.in`으로 검색합니다. 이 필터는 정확한 네임스페이스 ID와 일치하며, 상위 네임스페이스를 하위 네임스페이스로 확장하지 않습니다. 계층 구조의 여러 단계를 검색해야 하면 하위 네임스페이스를 나열하고 ID를 포함하세요. 한 사용자의 메모리를 회상할 때는 `ownerId` 필터를 유지하세요.

=== "Python"

    ```python
    results = memory.client.search_long_term_memory(request={
        "query": "Where is the user staying?",
        "filter_": {
            "owner_id": {"eq": OWNER_ID},
            "namespace_id": {"in": [namespace_id]},
        },
        "limit": 5,
    })
    for record in results.items:
        print(record.memory_id, record.namespace_id, record.text)
    ```

=== "TypeScript"

    ```typescript
    const placed = await memory.searchLongTermMemory({
      query: "Where is the user staying?",
      filter: { ownerId: { eq: OWNER_ID }, namespaceId: { in: [namespaceId] } },
      limit: 5,
    });
    for (const item of placed.items) console.log(item.memoryId, item.namespaceId, item.text);
    ```

=== "cURL"

    ```shell
    jq -n --arg owner "$OWNER_ID" --arg ns "$NAMESPACE_ID" '{
      query: "Where is the user staying?",
      filter: {ownerId: {eq: $owner}, namespaceId: {in: [$ns]}},
      limit: 5
    }' > placed.json
    curl --fail-with-body --silent --show-error \
      -X POST "$MEMORY_API/memories/search" \
      -H "Authorization: Bearer $IRIS_AGENT_MEMORY_API_KEY" \
      -H 'Content-Type: application/json' --data-binary @placed.json | jq '.items[] | {memoryId, namespaceId, text}'
    ```

각 네임스페이스를 쿼리하기 전에 현재 사용자가 접근할 수 있는지 애플리케이션이 확인해야 합니다. 소유권 적용이 활성화된 온프레미스 배포에서 개인 네임스페이스 접근은 루트 소유자의 인증된 사용자 ID를 따릅니다. 공유 네임스페이스는 필요한 저장소 권한이 있는 호출자가 접근할 수 있습니다. 공유 네임스페이스가 한 팀만을 위한 것이면 애플리케이션에서 그 규칙을 적용하거나 별도의 저장소와 권한을 사용하세요. [모든 메모리 요청 인가하기](../developer-guide.md#authorize-every-memory-request)를 참고하세요.

## 네임스페이스 계층 구조 만들기

네임스페이스를 만들 때 루트 스코프를 선택합니다.

| 스코프 | 생성 필드 | 사용 예 |
|:------|:----------------|:------------|
| `PERSONAL` | `name`, `scope`, `ownerId` | 사용자의 여행 계획. |
| `SHARED` | `ownerId` 없이 `name`과 `scope` | 팀 전체에서 사용하는 정보. |

`name`과 `parentId`로 하위 네임스페이스를 만듭니다. `example-travel/kyoto`와 같은 `path`와 루트 스코프로 계층 구조를 만들 수도 있습니다. 개인 경로에는 `ownerId`를 제공하세요. 없는 경로 구간은 필요에 따라 만들어집니다. `path`를 `name` 또는 `parentId`와 함께 사용하지 마세요.

이 예제는 개인 네임스페이스의 하위 네임스페이스를 만듭니다.

=== "Python"

    ```python
    child = memory.client.create_namespace(request={
        "name": "japan",
        "parent_id": namespace_id,
    })
    print(child.namespace.path, child.namespace.namespace_id)
    ```

=== "TypeScript"

    ```typescript
    const { namespace: child } = await memory.createNamespace({
      name: "japan",
      parentId: namespaceId,
    });
    console.log(child.path, child.namespaceId);
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X POST "$MEMORY_API/namespaces" \
      -H "Authorization: Bearer $IRIS_AGENT_MEMORY_API_KEY" \
      -H 'Content-Type: application/json' \
      --data "$(jq -n --arg parent "$NAMESPACE_ID" '{name: "japan", parentId: $parent}')" | jq '.namespace | {path, namespaceId}'
    ```

이 예제는 개인 경로를 만듭니다. 기존 `example-travel` 루트를 재사용하고 없는 `kyoto` 구간을 만듭니다.

=== "Python"

    ```python
    leaf = memory.client.create_namespace(request={
        "path": "example-travel/kyoto",
        "scope": models.NamespaceScope.PERSONAL,
        "owner_id": OWNER_ID,
    })
    print(leaf.namespace.path, leaf.namespace.namespace_id)
    ```

=== "TypeScript"

    ```typescript
    const { namespace: leaf } = await memory.createNamespace({
      path: "example-travel/kyoto",
      scope: "PERSONAL",
      ownerId: OWNER_ID,
    });
    console.log(leaf.path, leaf.namespaceId);
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X POST "$MEMORY_API/namespaces" \
      -H "Authorization: Bearer $IRIS_AGENT_MEMORY_API_KEY" \
      -H 'Content-Type: application/json' \
      --data "$(jq -n --arg owner "$OWNER_ID" '{path: "example-travel/kyoto", scope: "PERSONAL", ownerId: $owner}')" | jq '.namespace | {path, namespaceId}'
    ```

이름과 경로는 대소문자를 구분합니다. 경로에는 스코프가 담기지 않습니다. 서로 다른 소유자나 스코프 아래에 같은 경로를 가진 네임스페이스를 구별하려면 반환된 ID를 사용하세요.

`parentId`로 직접 하위 네임스페이스를 나열합니다.

=== "Python"

    ```python
    children = memory.client.list_namespaces(parent_id=namespace_id)
    for item in children.items:
        print(item.path, item.namespace_id, item.state)
    ```

=== "TypeScript"

    ```typescript
    const children = await memory.listNamespaces(namespaceId);
    for (const item of children.items) console.log(item.path, item.namespaceId, item.state);
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error --get \
      "$MEMORY_API/namespaces" \
      -H "Authorization: Bearer $IRIS_AGENT_MEMORY_API_KEY" \
      --data-urlencode "parentId=$NAMESPACE_ID" | jq '.items[] | {path, namespaceId, state}'
    ```

## 네임스페이스 관리하기

| 작업 | 동작 |
|:----------|:---------|
| 나열 | 루트를 나열하거나 `parentId`를 전달하여 직접 하위 네임스페이스를 나열합니다. `sortBy`로 `id`, `name`, `createdAt`, `updatedAt` 기준으로 정렬하며, `sortOrder`는 `ASC` 또는 `DESC`를 받습니다. 기본값은 `id`와 `ASC`입니다. 같은 필터와 정렬 옵션으로 `nextCursor`를 따라가세요. |
| 가져오기 | ID로 현재 이름, 경로, 스코프, 상태를 가져옵니다. |
| 이름 바꾸기 | `name`을 업데이트합니다. 배치와 검색에는 같은 ID를 계속 사용하세요. |
| 보관 | `state`를 `ARCHIVED`로 설정하여 새 하위 네임스페이스와 배치를 막습니다. 네임스페이스 보관은 취소할 수 없습니다. |
| 삭제 | 비어 있는 말단 네임스페이스를 삭제합니다. 하위 네임스페이스나 배치된 메모리가 있는 네임스페이스는 `409 Conflict`를 반환합니다. |

이름이 이미 사용 중이면 네임스페이스를 만들거나 이름을 바꿀 때 `409 Conflict`가 반환될 수 있습니다. `existingId`는 기존 네임스페이스가 활성 상태이고 접근할 수 있을 때만 나타납니다. ID로 가져와 사용하려던 네임스페이스와 일치하는지 확인하세요. 중복 충돌에서 ID가 생략되면 관련 루트나 직접 하위 네임스페이스를 나열하여 정확한 이름을 찾으세요. ID를 저장하고 이후 에이전트 턴에서 재사용하세요. [네임스페이스 API 레퍼런스](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/api-reference/#operation/CreateNamespace)를 참고하세요.

## 이름으로 네임스페이스 찾기

[`SearchNamespaces`](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/api-reference/#operation/SearchNamespaces)를 사용하여 네임스페이스 선택기를 채웁니다. 이 예제는 앞서 만든 `japan` 하위 네임스페이스를 찾고, 검색이 더 많은 페이지를 반환하면 커서를 따라갑니다.

=== "Python"

    ```python
    cursor = None
    while True:
        page = memory.client.search_namespaces(request={
            "query": "jap",
            "match": "PREFIX",
            "filter_": {"parent_id": namespace_id},
            "limit": 20,
            "cursor": cursor,
        })
        for item in page.items:
            print(item.namespace_id, item.path)
        cursor = page.next_cursor
        if not cursor:
            break
    ```

=== "TypeScript"

    ```typescript
    let cursor: string | undefined;
    do {
      const page = await memory.searchNamespaces({
        query: "jap", match: "PREFIX", filter: { parentId: namespaceId }, limit: 20, cursor,
      });
      for (const item of page.items) console.log(item.namespaceId, item.path);
      cursor = page.nextCursor;
    } while (cursor);
    ```

=== "cURL"

    ```shell
    CURSOR=
    while :; do
      PAGE=$(jq -n --arg parent "$NAMESPACE_ID" --arg cursor "$CURSOR" '{
        query: "jap", match: "PREFIX", filter: {parentId: $parent}, limit: 20
      } + (if $cursor == "" then {} else {cursor: $cursor} end)' |
        curl --fail-with-body --silent --show-error -X POST "$MEMORY_API/namespaces/search" \
          -H "Authorization: Bearer $IRIS_AGENT_MEMORY_API_KEY" -H 'Content-Type: application/json' --data-binary @-)
      jq '.items[] | {namespaceId, path}' <<< "$PAGE"
      CURSOR=$(jq -r '.nextCursor // empty' <<< "$PAGE")
      if [ -z "$CURSOR" ]; then break; fi
    done
    ```

`EXACT`는 전체 이름과 일치하며 쿼리를 제공할 때의 기본값입니다. `PREFIX`는 이름의 시작 부분과 일치합니다. 둘 다 대소문자를 구분합니다. 필터만 사용하는 검색에는 쿼리와 일치 모드를 생략하세요. 모든 깊이에서 검색하려면 계층 필터를 생략하고, 루트만 검색하려면 `rootsOnly: true`를 사용하세요.

배치에는 각 항목의 ID를, 표시에는 현재 경로를 사용하세요. 접근 확인은 페이지를 나누기 전에 실행됩니다. Redis 결과 제한 때문에 페이지가 짧아질 수 있으므로, 응답에서 생략될 때까지 같은 요청으로 `nextCursor`를 따라가세요.

접두사는 2~64자를 받습니다. 접두사가 데이터베이스의 [`search-min-prefix`](../../../search-and-query/administration/configuration.md#search-min-prefix)보다 짧으면 결과가 비어 있을 수 있습니다. [`search-max-prefix-expansions`](../../../search-and-query/administration/configuration.md#search-max-prefix-expansions)의 기본값은 200이며, 광범위한 접두사 검색에서 일치 항목이 제외될 수 있습니다. 페이지를 넘겨도 그 일치 항목은 복구할 수 없습니다.

자체 관리형 Redis에서는 [`search-on-timeout`](../../../search-and-query/administration/configuration.md#search-on-timeout)을 `FAIL`로 설정하세요. 그러면 시간이 초과된 검색이 오류를 반환합니다. 같은 필터와 커서로 재시도하여 그 페이지를 가져오세요.

## 네임스페이스 정렬하기

이 예제는 공유 루트를 이름순으로 나열합니다.

=== "Python"

    ```python
    namespaces = memory.client.list_namespaces(
        scope=models.NamespaceScope.SHARED,
        sort_by=models.NamespaceSortBy.NAME,
        sort_order=models.NamespaceSortOrder.ASC,
        limit=20,
    )
    for item in namespaces.items:
        print(item.name, item.namespace_id)
    print("Next cursor:", namespaces.next_cursor)
    ```

=== "TypeScript"

    ```typescript
    const namespaces = await memory.listNamespaces(
      undefined, "SHARED", undefined, 20, undefined, undefined, "name", "ASC",
    );
    for (const item of namespaces.items) console.log(item.name, item.namespaceId);
    console.log("Next cursor:", namespaces.nextCursor);
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error --get \
      "$MEMORY_API/namespaces" \
      -H "Authorization: Bearer $IRIS_AGENT_MEMORY_API_KEY" \
      --data-urlencode 'scope=SHARED' --data-urlencode 'limit=20' \
      --data-urlencode 'sortBy=name' --data-urlencode 'sortOrder=ASC' | jq '{names: [.items[].name], nextCursor}'
    ```

이름 정렬은 계층 경로가 아니라 Redis 텍스트 콜레이션을 적용한 표시 이름을 사용합니다. 정렬 값이 같으면 네임스페이스 ID 오름차순으로 순서를 정합니다.

## 공유 메모리 라우팅과 허용

명시적 네임스페이스 대상은 허용 규칙을 통과해야 합니다. 네임스페이스 없이 직접 만들면 할당되지 않은 상태로 남습니다. 기존 공유 메모리를 라우팅하려면 이동 요청에서 `namespaceId`를 생략하세요. 개인 메모리와 할당되지 않은 메모리는 자동 라우팅의 대상이 아닙니다. 정책 설정, 예제, 항목별 오류는 [네임스페이스 라우팅](namespace-routing.md)을 참고하세요.

## 예제 네임스페이스 삭제하기

비어 있는 말단 네임스페이스만 삭제할 수 있습니다. 이 예제는 예제 사용자의 세션 데이터와 장기 메모리를 삭제한 다음, 하위 네임스페이스부터 차례로 각 예제 네임스페이스를 삭제합니다. 먼저 예제 세션의 추출이 끝날 때까지 기다리세요. 아직 배치된 메모리가 있는 네임스페이스는 `409 Conflict`를 반환합니다.

=== "Python"

    ```python
    forgotten = memory.forget(OWNER_ID)
    print(f"Deleted {forgotten.sessions} sessions and {forgotten.memories} memories")

    def delete_tree(namespace_id):
        # Only an empty leaf can be deleted, so remove children first.
        for child in memory.client.list_namespaces(parent_id=namespace_id).items:
            delete_tree(child.namespace_id)
        memory.client.delete_namespace(namespace_id=namespace_id)

    personal = memory.client.list_namespaces(
        scope=models.NamespaceScope.PERSONAL, owner_id=OWNER_ID,
    )
    shared, cursor = [], None
    while True:
        page = memory.client.list_namespaces(
            scope=models.NamespaceScope.SHARED, limit=200, cursor=cursor,
        )
        shared += page.items
        cursor = page.next_cursor
        if not cursor:
            break

    for root in [*personal.items, *shared]:
        if root.name in ("example-travel", "example-team-travel"):
            delete_tree(root.namespace_id)
            print("Deleted", root.path)
    ```

=== "TypeScript"

    ```typescript
    const sessionIds = [];
    let sessionCursor: string | undefined;
    do {
      const page = await memory.listSessions(100, sessionCursor, OWNER_ID);
      sessionIds.push(...page.items.map((item) => item.sessionId));
      sessionCursor = page.nextCursor;
    } while (sessionCursor);
    for (const sessionId of sessionIds) await memory.deleteSessionMemory(sessionId);

    const memoryIds = [];
    let memoryCursor: string | undefined;
    do {
      const page = await memory.searchLongTermMemory({
        filter: { ownerId: { eq: OWNER_ID } },
        limit: 100,
        cursor: memoryCursor,
      });
      memoryIds.push(...page.items.map((item) => item.memoryId));
      memoryCursor = page.nextCursor;
    } while (memoryCursor);
    for (let offset = 0; offset < memoryIds.length; offset += 100) {
      await memory.bulkDeleteLongTermMemories({ memoryIds: memoryIds.slice(offset, offset + 100) });
    }

    async function deleteTree(namespaceId: string) {
      const children = await memory.listNamespaces(namespaceId);
      for (const child of children.items) await deleteTree(child.namespaceId);
      await memory.deleteNamespace(namespaceId);
    }

    const personal = await memory.listNamespaces(undefined, "PERSONAL", OWNER_ID);
    const shared = [];
    let namespaceCursor: string | undefined;
    do {
      const page = await memory.listNamespaces(undefined, "SHARED", undefined, 200, namespaceCursor);
      shared.push(...page.items);
      namespaceCursor = page.nextCursor;
    } while (namespaceCursor);
    for (const item of [...personal.items, ...shared]) {
      if (item.name === "example-travel" || item.name === "example-team-travel") {
        await deleteTree(item.namespaceId);
        console.log("Deleted", item.path);
      }
    }
    ```

=== "cURL"

    ```shell
    AUTH="Authorization: Bearer $IRIS_AGENT_MEMORY_API_KEY"

    curl --fail-with-body --silent --show-error -X DELETE \
      "$MEMORY_API/sessions/example-travel-namespace-session" -H "$AUTH"

    jq -n --arg owner "$OWNER_ID" '{filter: {ownerId: {eq: $owner}}, limit: 100}' > owned.json
    IDS=$(curl --fail-with-body --silent --show-error -X POST "$MEMORY_API/memories/search" \
      -H "$AUTH" -H 'Content-Type: application/json' --data-binary @owned.json | jq -c '[.items[].memoryId]')
    if [ "$IDS" != "[]" ]; then
      curl --fail-with-body --silent --show-error -X POST "$MEMORY_API/memories/bulk-delete" \
        -H "$AUTH" -H 'Content-Type: application/json' \
        --data "$(jq -n --argjson ids "$IDS" '{memoryIds: $ids}')" | jq .
    fi

    delete_tree() {  # only an empty leaf can be deleted, so remove children first
      local child
      for child in $(curl --fail-with-body --silent --show-error --get "$MEMORY_API/namespaces" \
          -H "$AUTH" --data-urlencode "parentId=$1" | jq -r '.items[].namespaceId'); do
        delete_tree "$child"
      done
      curl --fail-with-body --silent --show-error -X DELETE "$MEMORY_API/namespaces/$1" -H "$AUTH"
      echo "Deleted $1"
    }

    PERSONAL_ID=$(curl --fail-with-body --silent --show-error --get "$MEMORY_API/namespaces" -H "$AUTH" \
      --data-urlencode 'scope=PERSONAL' --data-urlencode "ownerId=$OWNER_ID" \
      | jq -r '.items[] | select(.name == "example-travel") | .namespaceId')
    SHARED_ID=$(curl --fail-with-body --silent --show-error --get "$MEMORY_API/namespaces" -H "$AUTH" \
      --data-urlencode 'scope=SHARED' --data-urlencode 'limit=200' \
      | jq -r '.items[] | select(.name == "example-team-travel") | .namespaceId')
    for id in $PERSONAL_ID $SHARED_ID; do
      delete_tree "$id"
    done
    ```
