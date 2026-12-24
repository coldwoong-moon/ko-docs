<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/sessions/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 세션

대화 이벤트를 추가하고 가져오고, 보존을 구성하고, 오래된 메시지를 요약합니다.

세션 메모리는 대화 기록을 보관합니다. 애플리케이션은 각 메시지를 이벤트로 저장한 다음, 사용자가 다음 메시지를 보내면 기록을 가져옵니다. 이렇게 하면 에이전트가 대화를 계속하는 데 필요한 기록을 얻습니다.

예를 들어 여행 어시스턴트는 사용자가 앞서 채팅에서 언급한 도시를 다시 묻지 않고 가져올 수 있습니다. 각 채팅에는 이벤트를 하나로 묶는 세션 ID(`sessionId`)가 있습니다. 애플리케이션은 같은 ID로 나중에 대화를 가져올 수 있습니다.

이 페이지에서는 이벤트 추가, 대화 가져오기, 소유자나 네임스페이스로 세션 ID 찾기를 다룹니다. 기록을 제어하는 두 가지 설정도 설명합니다. 보존은 세션을 사용할 수 있는 기간을 결정하고, 요약은 오래된 메시지를 압축하여 모델의 컨텍스트 윈도에서 차지하는 공간을 줄입니다.

## 세션 이벤트 추가하기

세션 이벤트는 사용자, 어시스턴트 또는 시스템의 메시지 하나를 나타냅니다. 이벤트를 추가하려면 `POST /iris/data/v1/agent-memory/stores/{storeId}/sessions/{sessionId}/events`를 보내세요. 세션이 없으면 만들어집니다. Python에서 `memory.conversation(owner=..., session_id=...)`은 대화를 반환하며, 그 `user` 및 `assistant` 메서드가 이벤트를 추가합니다. 서버가 생성한 ID로 세션을 시작하려면 첫 이벤트를 대신 `POST /iris/data/v1/agent-memory/stores/{storeId}/sessions`로 보내세요. Python에서는 `session_id`를 생략하면 SDK가 생성하며, `conversation.session_id`에서 읽을 수 있습니다.

Redis Agent Memory는 이벤트 ID와 저장 타임스탬프를 추가합니다. 이벤트 필드는 다음과 같습니다.

| 필드 | 제공 주체 | 용도 |
|:------|:----------------|:--------|
| `eventId` | 서버가 생성합니다. | 이벤트를 식별합니다. |
| `sessionId` | 클라이언트가 경로에서 제공하거나, 이 값 없이 세션을 만들면 서버가 생성합니다. | 이벤트가 들어 있는 세션을 식별합니다. |
| `actorId` | 클라이언트가 필수로 제공합니다. | 이벤트를 생성한 사용자, 에이전트 또는 다른 행위자를 식별합니다. |
| `role` | 클라이언트가 필수로 제공합니다. | 대화에서 메시지의 역할입니다. |
| `content` | 클라이언트가 필수로 제공합니다. | 텍스트를 포함한 메시지 콘텐츠입니다. |
| `createdAt` | 클라이언트가 필수로 제공합니다. | 애플리케이션에서 이벤트가 발생한 시간입니다. |
| `systemTimestamp` | 서버가 생성합니다. | Redis Agent Memory가 이벤트를 저장한 시간입니다. |
| `metadata` | 클라이언트가 선택적으로 제공합니다. | 이벤트와 관련된 애플리케이션별 정보입니다. |

이벤트 메타데이터는 중첩된 JSON 객체와 배열을 최대 120단계까지 포함할 수 있습니다. 더 깊은 값은 서비스가 이벤트를 쓰기 전에 `400`을 반환합니다.

1. 첫 이벤트의 `actorId`를 애플리케이션에서 로그인한 사용자의 계정 ID로 설정합니다. 이 사용자가 돌아올 때마다 같은 ID를 사용하세요. 서버는 이를 세션 소유자로 사용합니다. 이후 이벤트는 어시스턴트와 같은 다른 행위자를 식별할 수 있습니다. Python에서 `conversation.user`는 `owner`를 `actorId`로 보내고, `conversation.assistant`는 `AgentMemory.from_env()`에 전달된 `assistant_id`를 보냅니다.
1. `sessionId`를 제공하거나 생략하여 서버가 만들게 합니다. 이후 요청을 위해 반환된 `event.sessionId`를 저장하세요. 예제는 [사용자와 대화 식별하기](../developer-guide.md#identify-users-and-conversations)를 참고하세요.
1. 메시지의 `role`, `content`, `createdAt` 타임스탬프를 설정합니다.
1. 요청을 보냅니다.

이 예제들은 [빠른 시작](../quickstart.md)에서 이어집니다. 같은 `.env` 연결 값을 로드하고 그 사용자 ID를 재사용하세요. 예제를 펼치면 연결까지 처리하는 전체 프로그램을 복사할 수 있습니다.

실행할 때마다 프로그램의 모든 쓰기가 반복됩니다. 새 멱등성 키를 사용하는 세션 이벤트 쓰기와 메모리 생성은 새 레코드를 추가하므로, 다시 실행하기 전에 정리를 실행하거나 식별자를 변경하세요.

=== "Python"

    ```python
    conversation = memory.conversation(owner=OWNER_ID, session_id=SESSION_ID)
    saved = conversation.user("I am vegetarian.")
    print("Saved event", saved.event_id, "in", saved.session_id)
    ```

=== "TypeScript"

    ```typescript
    const saved = await memory.addSessionEvent(SESSION_ID, {
      actorId: OWNER_ID,
      role: "USER",
      content: [{ text: "I am vegetarian." }],
      createdAt: new Date(),
      idempotencyKey: crypto.randomUUID(),
    });
    console.log("Saved event", saved.event.eventId, "in", saved.event.sessionId);
    ```

=== "cURL"

    ```shell
    jq -n --arg owner "$OWNER_ID" --arg now "$(date -u +%Y-%m-%dT%H:%M:%SZ)" --arg key "$(uuidgen)" '{
      actorId: $owner,
      role: "USER",
      content: [{text: "I am vegetarian."}],
      createdAt: $now,
      idempotencyKey: $key
    }' > event.json
    curl --fail-with-body --silent --show-error \
      -X POST "$MEMORY_API/sessions/$SESSION_ID/events" -H "$AUTH" \
      -H 'Content-Type: application/json' --data-binary @event.json | jq .
    ```

대화 전체에서 같은 세션 ID를 사용하여 각 새 메시지를 한 번만 보내세요.

세션의 `ownerId`는 첫 이벤트의 `actorId`에서 가져오며 세션을 가져올 때 반환됩니다. [서버 측 소유권 적용](https://redis.io/docs/latest/operate/iris/agent-memory/self-managed/authentication/#server-side-ownership-enforcement)을 사용하는 온프레미스 배포에서는 첫 이벤트의 `actorId`가 인증된 사용자 ID와 일치해야 합니다.

## 대화 컨텍스트 가져오기

다음 메시지가 도착하면 모델을 호출하기 전에 ID로 세션을 가져옵니다.

=== "Python"

    ```python
    transcript = conversation.transcript()
    if transcript.owner != OWNER_ID:
        raise PermissionError("This session belongs to another user.")
    print("Summary:", transcript.summary)
    for event in transcript.events:
        print(event.role, event.actor_id, event.text)
    ```

=== "TypeScript"

    ```typescript
    const transcript = await memory.getSessionMemory(SESSION_ID);
    if (transcript.ownerId !== OWNER_ID) {
      throw new Error("This session belongs to another user.");
    }
    console.log("Summary:", transcript.summary?.text);
    for (const event of transcript.events) {
      console.log(event.role, event.actorId, event.content);
    }
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      "$MEMORY_API/sessions/$SESSION_ID" -H "$AUTH" |
      jq '{ownerId, summary: .summary.text, events: [.events[] | {role, actorId, content}]}'
    ```

=== "CLI"

    ```shell
    iris agent-memory sessions show travel-planning-session
    ```

`events` 배열에는 보존된 대화 메시지가 들어 있습니다. 오래된 이벤트가 요약되었으면 응답에 `summary.text`도 포함됩니다. 현재 사용자 메시지와 함께 둘 다 모델에 전달하세요. Python에서는 `transcript.as_messages()`가 이들을 채팅 메시지로 반환합니다. 예제는 [에이전트 턴마다 컨텍스트 구성하기](../developer-guide.md#build-context-for-each-agent-turn)를 참고하세요.

세션을 사용하기 전에 현재 사용자가 이 세션에 접근할 수 있는지 애플리케이션이 확인해야 합니다. 요청은 ID로 세션을 선택하며 소유자 필터를 포함하지 않습니다. 예제처럼 반환된 `ownerId`(Python에서는 `transcript.owner`)를 인증된 사용자와 비교하세요.

### 기록의 일부 읽기

[`ListSessionEvents`](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/api-reference/#operation/ListSessionEvents)를 사용하여 다음 에이전트 턴에 필요한 이벤트를 가져옵니다. [빠른 시작](../quickstart.md#connect-to-the-service)의 SDK와 연결 설정을 사용하세요.

보존된 마지막 이벤트 20개를 기록 순서대로 요청합니다.

=== "Python"

    ```python
    page = memory.client.list_session_events(session_id=SESSION_ID, last=20)
    print(page.model_dump_json(by_alias=True, indent=2))
    ```

=== "TypeScript"

    ```typescript
    const recent = await memory.listSessionEvents(
      SESSION_ID,
      undefined, // afterEventId
      undefined, // beforeEventId
      undefined, // order
      undefined, // limit
      20, // last
    );
    console.log(recent.items);
    ```

=== "cURL"

    ```shell
    PAGE=$(curl --fail-with-body --silent --show-error --get \
      "$MEMORY_API/sessions/$SESSION_ID/events" -H "$AUTH" \
      --data-urlencode 'last=20')
    jq . <<< "$PAGE"
    ```

경계를 제외하는 범위를 설정하려면 `afterEventId` 또는 `beforeEventId`를 사용하세요. 어느 방향으로든 한 페이지를 가져오려면 `limit`과 `order`를 사용하고, 각 페이지를 기록 순서로 유지하면서 뒤로 이동하려면 `last`만 단독으로 사용하세요. 계속하려면 같은 경계와 순서로 `nextCursor`를 `cursor`로 전달합니다.

[장기 요약 기록](#store-searchable-session-recaps)에 `summarizedUpToEventId`가 포함되어 있으면 그 이벤트 ID를 하한으로 사용하세요. 체크포인트 이후에 보존된 이벤트를 요청합니다.

=== "Python"

    ```python
    page = memory.client.list_session_events(
        session_id=SESSION_ID, after_event_id=checkpoint_event_id
    )
    print(page.model_dump_json(by_alias=True, indent=2))
    ```

=== "TypeScript"

    ```typescript
    const afterCheckpoint = await memory.listSessionEvents(SESSION_ID, checkpointEventId);
    console.log(afterCheckpoint.items);
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error --get \
      "$MEMORY_API/sessions/$SESSION_ID/events" -H "$AUTH" \
      --data-urlencode "afterEventId=$CHECKPOINT_EVENT_ID" | jq .
    ```

요약 기록에 체크포인트가 없거나 요청이 체크포인트에 대해 `404 Event Not Found`를 반환하면 `afterEventId`나 커서 없이 다시 시작하세요. 커서가 가리키는 이벤트가 삭제되었으면 서비스는 `400 Invalid Cursor`를 반환합니다. 커서 없이 같은 범위를 다시 시작하세요.

## 세션 나열하기

사용자가 이전 대화를 다시 열 수 있게 하려면 세션을 나열하고 선택한 세션을 ID로 가져오세요. `GET /iris/data/v1/agent-memory/stores/{storeId}/sessions`, Python의 `memory.sessions(owner)` 또는 `memory.client.list_sessions`, 또는 `iris agent-memory sessions list`를 사용합니다. 이 행에는 이벤트나 생성된 요약 텍스트가 들어 있지 않습니다. SDK 예제와 페이지 매김은 [세션 나열하고 정렬하기](list-sessions.md)를 참고하세요.

소유자, 네임스페이스, 생성 시간 또는 마지막 업데이트 시간으로 목록을 필터링합니다.

사용자의 개인 대화를 조회하려면 `ownerId`를 해당 사용자의 인증된 ID로 설정하세요. 네임스페이스만 사용하는 쿼리는 애플리케이션이 그 네임스페이스에 대한 접근을 확인한 후에만 공유 대화에 적합합니다. `includeAll=true`는 애플리케이션이 저장소 전체를 나열하도록 허용한 호출자에게만 사용하세요. [모든 메모리 요청 인가하기](../developer-guide.md#authorize-every-memory-request)를 참고하세요.

한 사용자의 세션 ID를 나열하려면 다음과 같이 합니다.

=== "Python"

    ```python
    for session_id in memory.sessions(OWNER_ID):
        print(session_id)
    ```

=== "TypeScript"

    ```typescript
    const ownerSessions = await memory.listSessions(undefined, undefined, OWNER_ID);
    for (const session of ownerSessions.items) console.log(session.sessionId);
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error --get \
      "$MEMORY_API/sessions" -H "$AUTH" \
      --data-urlencode "ownerId=$OWNER_ID" | jq '.items[].sessionId'
    ```

=== "CLI"

    ```shell
    iris agent-memory sessions list --owner quickstart-user
    ```

한 네임스페이스의 세션을 나열하려면 안정적인 ID로 필터링하세요. 이 예제는 개인 네임스페이스를 만들고, 그 안에서 세션을 시작하고, 그 네임스페이스의 세션을 나열합니다. 애플리케이션에서는 [네임스페이스를 한 번 만들고](../namespaces/index.md#create-a-personal-namespace) ID를 저장하세요.

=== "Python"

    ```python
    created = memory.client.create_namespace(
        request={
            "name": "example-travel",
            "scope": models.NamespaceScope.PERSONAL,
            "owner_id": OWNER_ID,
        }
    )
    NAMESPACE_ID = created.namespace.namespace_id

    trip = memory.conversation(
        owner=OWNER_ID, session_id="example-kyoto-trip", namespace_id=NAMESPACE_ID
    )
    trip.user("Plan two days in Kyoto.")

    page = memory.client.list_sessions(namespace_id=NAMESPACE_ID)
    for session in page.items:
        print(session.session_id, session.owner_id, session.namespace_id)
    ```

=== "TypeScript"

    ```typescript
    const { namespace } = await memory.createNamespace({
      name: "example-travel",
      scope: "PERSONAL",
      ownerId: OWNER_ID,
    });
    const namespaceId = namespace.namespaceId;

    await memory.addSessionEvent("example-kyoto-trip", {
      actorId: OWNER_ID,
      role: "USER",
      content: [{ text: "Plan two days in Kyoto." }],
      createdAt: new Date(),
      namespaceId,
      idempotencyKey: crypto.randomUUID(),
    });
    const namespaceSessions = await memory.listSessions(
      undefined, undefined, undefined, undefined, undefined, namespaceId,
    );
    for (const session of namespaceSessions.items) {
      console.log(session.sessionId, session.ownerId, session.namespaceId);
    }
    ```

=== "cURL"

    ```shell
    jq -n --arg owner "$OWNER_ID" \
      '{name: "example-travel", scope: "PERSONAL", ownerId: $owner}' > namespace.json
    NAMESPACE_ID=$(curl --fail-with-body --silent --show-error \
      -X POST "$MEMORY_API/namespaces" -H "$AUTH" \
      -H 'Content-Type: application/json' --data-binary @namespace.json |
      jq -r '.namespace.namespaceId')

    jq -n --arg owner "$OWNER_ID" --arg ns "$NAMESPACE_ID" \
      --arg now "$(date -u +%Y-%m-%dT%H:%M:%SZ)" --arg key "$(uuidgen)" '{
      actorId: $owner,
      role: "USER",
      content: [{text: "Plan two days in Kyoto."}],
      createdAt: $now,
      namespaceId: $ns,
      idempotencyKey: $key
    }' > trip.json
    curl --fail-with-body --silent --show-error \
      -X POST "$MEMORY_API/sessions/example-kyoto-trip/events" -H "$AUTH" \
      -H 'Content-Type: application/json' --data-binary @trip.json > /dev/null

    curl --fail-with-body --silent --show-error --get \
      "$MEMORY_API/sessions" -H "$AUTH" \
      --data-urlencode "namespaceId=$NAMESPACE_ID" | jq '.items'
    ```

`namespaceId`는 대소문자를 포함하여 네임스페이스 ID와 정확히 일치합니다. 하위 네임스페이스, 이전의 `namespace` 문자열 레이블만 있는 세션, 네임스페이스 리소스가 없는 세션은 제외됩니다.

네임스페이스와 소유자 모두와 일치하는 세션을 반환하려면 `ownerId`를 추가하세요.

=== "Python"

    ```python
    page = memory.client.list_sessions(namespace_id=NAMESPACE_ID, owner_id=OWNER_ID)
    for session in page.items:
        print(session.session_id, session.updated_at)
    ```

=== "TypeScript"

    ```typescript
    const matchingSessions = await memory.listSessions(
      undefined, undefined, OWNER_ID, undefined, undefined, namespaceId,
    );
    for (const session of matchingSessions.items) console.log(session.sessionId, session.updatedAt);
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error --get \
      "$MEMORY_API/sessions" -H "$AUTH" \
      --data-urlencode "namespaceId=$NAMESPACE_ID" \
      --data-urlencode "ownerId=$OWNER_ID" | jq '.items'
    ```

모든 세션을 나열하려면 필터를 생략하고 `includeAll=true`를 설정하세요.

=== "Python"

    ```python
    page = memory.client.list_sessions(include_all=True, limit=20)
    for session in page.items:
        print(session.session_id, session.owner_id)
    print("Next page:", page.next_cursor)
    ```

=== "TypeScript"

    ```typescript
    const all = await memory.listSessions(20, undefined, undefined, true);
    for (const session of all.items) console.log(session.sessionId, session.ownerId);
    console.log("Next page:", all.nextCursor);
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error --get \
      "$MEMORY_API/sessions" -H "$AUTH" \
      --data-urlencode 'includeAll=true' --data-urlencode 'limit=20' |
      jq '{sessions: [.items[] | {sessionId, ownerId}], nextCursor}'
    ```

`includeAll=true`를 다른 필터와 함께 사용하지 마세요. 필터가 없는 요청에는 `includeAll=true`를 설정해야 합니다.

응답에는 `items`에 세션 행이 들어 있고 총개수는 없습니다. 응답에 `nextCursor`가 포함되어 있으면 같은 필터와 함께 `cursor`로 전달하여 다음 페이지를 가져오세요. 페이지 매김 제한은 [List Sessions API 레퍼런스](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/api-reference/#operation/ListSessions)를 참고하세요.

## 세션 보존 구성하기

세션 메모리의 TTL(time to live)은 세션을 사용할 수 있는 기간을 제어합니다. 애플리케이션에 필요한 만큼 사용자가 대화를 재개할 수 있는 기간을 선택하세요. 세션이 만료되면 더 이상 세션 메모리 조회로 이벤트를 가져올 수 없습니다.

Redis Cloud 콘솔에서 서비스의 **Configuration** 탭을 열고 **Edit**를 선택합니다. **Memory configuration** 아래에서 **Short-term TTL**을 설정하세요.

Redis Cloud에서 세션 메모리 TTL을 구성하려면 [메모리 구성](https://redis.io/docs/latest/operate/iris/agent-memory/create-service/#memory-configuration)을 참고하세요.

## 자동 요약 구성하기 {#configure-automatic-summarization}

대화가 길어질수록 메시지가 모델의 컨텍스트 윈도에서 더 많은 공간을 차지합니다. 자동 요약은 최근 메시지를 전체 그대로 유지하면서 오래된 메시지를 더 짧은 요약으로 대체합니다.

Redis Cloud 콘솔에서 서비스의 **Configuration** 탭을 열고 **Edit**를 선택합니다. **Memory configuration** 아래에서 **Automatic summarization**을 활성화하고 다음을 설정하세요.

- **Summarize after:** 오래된 메시지가 요약되기 전에 세션에 담을 수 있는 메시지 수.
- **Keep most recent:** 전체 그대로 사용할 수 있게 유지되는 최근 메시지 수.

예를 들어 **Summarize after**를 20으로, **Keep most recent**를 10으로 설정하면, Redis Agent Memory는 세션이 메시지 20개에 도달할 때 오래된 메시지 10개를 요약하고 가장 최근 메시지 10개를 전체 그대로 유지합니다.

Redis Cloud에서 요약을 활성화하고 두 임계값을 구성하려면 [자동 요약](https://redis.io/docs/latest/operate/iris/agent-memory/create-service/#automatic-summarization)을 참고하세요.

세션 이벤트와 장기 회상을 결합하는 예제는 [개발자 안내서](../developer-guide.md)를 따르세요. 전체 스키마는 [세션 메모리 애플리케이션 프로그래밍 인터페이스(API) 레퍼런스](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/api-reference/#operation/GetSessionMemory)를 참고하세요.

세션과 그 세션에서 추출된 메모리를 묶으려면 선택적 [네임스페이스](../namespaces/index.md#place-and-retrieve-memories)를 사용하세요.

## 검색 가능한 세션 요약 기록 저장하기 {#store-searchable-session-recaps}

자동 요약은 대화를 재개하는 데 도움이 됩니다. 장기 세션 요약 기록(recap)은 대화에 대한 검색 가능한 메모리입니다. 사용자가 정의하는 [Summary View](../summary-views.md)는 장기 메모리 집합을 요약합니다.

요약 기록을 활성화하려면 저장소를 만들거나 업데이트할 때 `"longTermMemory": {"sessionSummaryEnabled": true}`를 설정하세요. 저장소 설정의 기본값은 false입니다. 자체 관리형 배포에는 [서버와 워커의 요약 기록 추출](https://redis.io/docs/latest/operate/iris/agent-memory/self-managed/configuration/#configure-searchable-session-recaps)도 필요합니다.

소유자, 세션, 메모리 유형을 사용하여 요약 기록을 검색합니다. 이벤트를 가져오기 전에 사용자가 세션에 접근할 수 있는지 확인하세요. 예제는 사용할 수 있는 요약 기록이 없으면 최신 이벤트 20개를 읽습니다.

=== "Python"

    ```python
    from redis_iris.agent_memory import AgentMemory

    memory = AgentMemory.from_env()

    owner_id = "quickstart-user"
    session_id = "travel-planning-session"

    recaps = memory.client.search_long_term_memory(request={
        "filter_": {
            "owner_id": {"eq": owner_id},
            "session_id": {"eq": session_id},
            "memory_type": {"eq": "session_summary"},
        },
        "sort_by": "updatedAt",
        "sort_order": "DESC",
        "limit": 1,
    })
    if recaps.items:
        recap = recaps.items[0]
        page = memory.client.list_session_events(
            session_id=session_id, after_event_id=recap.summarized_up_to_event_id,
        )
        print("Recap:", recap.text)
    else:
        page = memory.client.list_session_events(session_id=session_id, last=20)
    for event in page.items:
        print(event.role, event.content)
    ```

=== "TypeScript"

    ```typescript
    import { AgentMemory } from "@redis-iris/agent-memory";

    const memory = new AgentMemory({
      serverURL: process.env.IRIS_AGENT_MEMORY_URL!,
      storeId: process.env.IRIS_AGENT_MEMORY_STORE_ID!,
      apiKey: process.env.IRIS_AGENT_MEMORY_API_KEY!,
    });

    const ownerId = "quickstart-user";
    const sessionId = "travel-planning-session";

    const { items } = await memory.searchLongTermMemory({
      filter: {
        ownerId: { eq: ownerId },
        sessionId: { eq: sessionId },
        memoryType: { eq: "session_summary" },
      },
      sortBy: "updatedAt",
      sortOrder: "DESC",
      limit: 1,
    });
    const recap = items[0];
    if (recap) console.log("Recap:", recap.text);
    const page = recap
      ? await memory.listSessionEvents(sessionId, recap.summarizedUpToEventId)
      : await memory.listSessionEvents(sessionId, undefined, undefined, undefined, undefined, 20);
    for (const event of page.items) console.log(event.role, event.content);
    ```

=== "cURL"

    ```shell
    set -euo pipefail
    MEMORY_API="${IRIS_AGENT_MEMORY_URL%/}/iris/data/v1/agent-memory/stores/$IRIS_AGENT_MEMORY_STORE_ID"
    AUTH="Authorization: Bearer $IRIS_AGENT_MEMORY_API_KEY"

    OWNER_ID=quickstart-user
    SESSION_ID=travel-planning-session

    RECAP=$(jq -n --arg owner "$OWNER_ID" --arg session "$SESSION_ID" '{
      filter: {
        ownerId: {eq:$owner}, sessionId: {eq:$session}, memoryType: {eq:"session_summary"}
      }, sortBy:"updatedAt", sortOrder:"DESC", limit:1
    }' | curl --fail-with-body --silent --show-error -X POST "$MEMORY_API/memories/search" \
      -H "$AUTH" -H 'Content-Type: application/json' --data-binary @- | jq -c '.items[0]')

    if [ "$RECAP" != "null" ]; then
      jq -r '"Recap: " + .text' <<< "$RECAP"
      CHECKPOINT=$(jq -r '.summarizedUpToEventId // empty' <<< "$RECAP")
      FILTER=()
      if [ -n "$CHECKPOINT" ]; then
        FILTER=(--data-urlencode "afterEventId=$CHECKPOINT")
      fi
    else
      FILTER=(--data-urlencode 'last=20')
    fi
    curl --fail-with-body --silent --show-error --get "$MEMORY_API/sessions/$SESSION_ID/events" \
      -H "$AUTH" "${FILTER[@]}" | jq '.items[] | {role, content}'
    ```

레거시 메모리 유형 `session_summary_view`도 이 요약 기록과 일치합니다. `session_summary`라는 기존 사용자 지정 유형이 있는 저장소에서는 `session_summary_view`를 사용하여 내장 요약 기록을 찾으세요.

## 자동 요약 사용해 보기 {#try-automatic-summarization}

이 예제들은 [빠른 시작](../quickstart.md)에서 이어집니다. 같은 `.env` 연결 값을 로드하고 그 사용자 ID를 재사용하세요. 예제를 펼치면 연결까지 처리하는 전체 프로그램을 복사할 수 있습니다.

실행할 때마다 프로그램의 모든 쓰기가 반복됩니다. 새 멱등성 키를 사용하는 세션 이벤트 쓰기와 메모리 생성은 새 레코드를 추가하므로, 다시 실행하기 전에 정리를 실행하거나 식별자를 변경하세요.

[자동 요약 구성하기](#configure-automatic-summarization)를 따르세요. 이 예제에서는 **Summarize after**를 `6`으로, **Keep most recent**를 `2`로 설정합니다. 가져온 세션에는 `summary` 객체와 `events`의 가장 최근 이벤트 두 개가 들어 있게 됩니다.

### 대화 턴 추가하기

빠른 시작의 세션에 다음 이벤트를 추가하여 구성된 임계값을 넘도록 대화를 이어 갑니다.

=== "Python"

    ```python
    turns = [
        ("assistant", "What dates are you traveling?"),
        ("user", "I arrive on October 10 and leave on October 18."),
        ("assistant", "Would you like formal or casual restaurants?"),
        ("user", "Mostly casual places near public transit."),
        ("assistant", "Do you have a preferred budget?"),
        ("user", "About 40 euros per person."),
    ]
    for role, text in turns:
        add = conversation.user if role == "user" else conversation.assistant
        add(text)
    ```

=== "TypeScript"

    ```typescript
    const turns = [
      ["ASSISTANT", "What dates are you traveling?"],
      ["USER", "I arrive on October 10 and leave on October 18."],
      ["ASSISTANT", "Would you like formal or casual restaurants?"],
      ["USER", "Mostly casual places near public transit."],
      ["ASSISTANT", "Do you have a preferred budget?"],
      ["USER", "About 40 euros per person."],
    ] as const;
    for (const [role, text] of turns) {
      await memory.addSessionEvent(SESSION_ID, {
        actorId: role === "USER" ? OWNER_ID : "travel-agent",
        role,
        content: [{ text }],
        createdAt: new Date(),
        idempotencyKey: crypto.randomUUID(),
      });
    }
    ```

=== "cURL"

    ```shell
    add_event() {  # add_event ROLE ACTOR_ID TEXT
      jq -n --arg role "$1" --arg actor "$2" --arg text "$3" \
        --arg now "$(date -u +%Y-%m-%dT%H:%M:%SZ)" --arg key "$(uuidgen)" \
        '{actorId: $actor, role: $role, content: [{text: $text}], createdAt: $now, idempotencyKey: $key}' |
        curl --fail-with-body --silent --show-error \
          -X POST "$MEMORY_API/sessions/$SESSION_ID/events" -H "$AUTH" \
          -H 'Content-Type: application/json' --data-binary @- | jq -c '.event | {sessionId, eventId}'
    }
    add_event ASSISTANT travel-agent "What dates are you traveling?"
    add_event USER "$OWNER_ID" "I arrive on October 10 and leave on October 18."
    add_event ASSISTANT travel-agent "Would you like formal or casual restaurants?"
    add_event USER "$OWNER_ID" "Mostly casual places near public transit."
    add_event ASSISTANT travel-agent "Do you have a preferred budget?"
    add_event USER "$OWNER_ID" "About 40 euros per person."
    ```

이 쓰기는 한 번만 실행하세요. 요약은 백그라운드에서 실행됩니다.

### 요약된 세션 가져오기

세션을 다시 가져옵니다. 예제는 요약이 나타날 때까지 최대 2분 동안 10초마다 확인합니다.

=== "Python"

    ```python
    for _ in range(12):  # summarization runs in the background
        compacted = conversation.transcript()
        if compacted.summary:
            break
        time.sleep(10)
    print("Summary:", compacted.summary)
    print("Summarized up to event:", compacted.summarized_up_to)
    for role, text in compacted.turns:
        print(role, text)
    ```

=== "TypeScript"

    ```typescript
    let summarized = await memory.getSessionMemory(SESSION_ID);
    for (let attempt = 0; attempt < 11 && !summarized.summary; attempt += 1) {
      await new Promise((resolve) => setTimeout(resolve, 10_000));
      summarized = await memory.getSessionMemory(SESSION_ID);
    }
    console.log("Summary:", summarized.summary?.text);
    console.log("Summarized up to event:", summarized.summary?.summarizedUpToEventId);
    for (const event of summarized.events) console.log(event.role, event.content);
    ```

=== "cURL"

    ```shell
    for _ in $(seq 12); do  # summarization runs in the background
      SESSION=$(curl --fail-with-body --silent --show-error \
        "$MEMORY_API/sessions/$SESSION_ID" -H "$AUTH")
      [ "$(jq '.summary != null' <<< "$SESSION")" = true ] && break
      sleep 10
    done
    jq '{summary, events: [.events[] | {role, content}]}' <<< "$SESSION"
    ```

=== "CLI"

    ```shell
    iris agent-memory sessions show travel-planning-session
    ```

`summary`가 여전히 없으면 조회를 다시 실행하세요. `summary.text`를 최근 이벤트와 비교합니다. 요약은 앞선 여행 결정을 보존하고, 최근 턴은 전체 그대로 사용할 수 있어야 합니다.

!!! note "참고"

    **예상 결과:** 도쿄, 교토, 여행 날짜, 음식 선호도와 같은 세부 정보를 보존하는 `summary` 객체. `summarizedUpToEventId`는 요약에 포함된 마지막 이벤트를 식별하고, `events`에는 전체 그대로 남아 있는 최신 턴이 들어 있습니다. 정확한 요약 텍스트는 달라질 수 있습니다.
