<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/quickstart/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis Agent Memory 빠른 시작

Python, TypeScript, cURL 또는 Iris CLI로 대화를 저장하고 가져온 다음 장기 메모리를 회상합니다.

여행 어시스턴트를 위한 메모리를 구축합니다. 대화를 저장하고, 가져오고, 이후 대화에서 사용자의 음식 선호도를 회상합니다.

## 시작하기 전에

이 빠른 시작을 완료하려면 다음이 필요합니다.

- Redis Agent Memory 서비스를 만들 수 있는 Redis Cloud 계정.
- 조건에 맞는 Redis Cloud 데이터베이스 또는 이를 만들 수 있는 권한.

데이터베이스는 활성 상태여야 하고, 지원되는 Redis 버전을 실행하고, Pro 또는 Essentials 플랜을 사용해야 합니다. 또한 공개 엔드포인트와 Redis Search가 있고 기본 사용자가 활성화되어 있어야 합니다.

Redis Agent Memory는 Flex, Active-Active 또는 AWS PrivateLink 데이터베이스를 지원하지 않습니다.

전체 목록은 [사전 요구 사항과 제한](https://redis.io/docs/latest/operate/iris/agent-memory/create-service/#prerequisites-and-limitations)을 참고하세요.

페이지 전체에서 하나의 탭을 따르세요. Python SDK와 명령줄 인터페이스(CLI)에는 Python 3.11 이상이 필요합니다. cURL 및 CLI 예제는 Bash와 jq를 사용합니다. CLI는 세션과 메모리를 읽지만 쓰지는 않으므로 CLI 탭은 [대화 가져오기](#retrieve-the-conversation)부터 시작합니다.

## Redis Agent Memory 서비스 만들기

1. [Redis Cloud 콘솔](https://cloud.redis.io/)에 로그인합니다.
1. 탐색 메뉴의 **Iris** 아래에서 **Agent Memory**를 선택합니다.
1. **Create Agent Memory service**를 선택하거나, 이미 서비스가 있으면 **New service**를 선택합니다. 그런 다음 **Customize settings**를 선택합니다.
1. 서비스 이름을 입력하고, 조건에 맞는 데이터베이스를 선택하고, 해당 데이터베이스의 `default` 사용자를 선택합니다.
1. **Memory configuration** 아래에 다음 값을 입력합니다.

    | 설정 | 값 | 제어하는 내용 |
    |:--------|:------|:-----------------|
    | **Short-term TTL** | `1`일 | 세션 메모리를 보존하는 기간. |
    | **Long-term TTL** | `365`일 | 장기 메모리를 보존하는 기간. |
    | **Extraction cadence** | `1`분 | 추출을 위해 세션 이벤트를 처리하는 빈도. 1분은 이 빠른 시작을 위한 값입니다. 빠른 추출이 필요하지 않으면 프로덕션에서는 더 긴 간격을 사용하세요. |

1. **Create**를 선택합니다.
1. 서비스의 **Configuration** 탭에서 **Create API key**를 선택하고 서비스에 접근할 수 있는 [키를 만듭니다](https://redis.io/docs/latest/operate/iris/agent-memory/create-service/#connect-and-create-an-api-key). 키를 복사하여 안전하게 보관합니다.

!!! warning "Warning"

    Redis Cloud는 API 키의 토큰을 한 번만 표시합니다. 토큰을 잃어버리면 새 키를 만드세요.

이 예제에서는 추출 간격을 1분으로 하여 결과를 더 쉽게 관찰할 수 있습니다. 스크린샷과 구성 세부 정보는 [Redis Agent Memory 서비스 만들기](https://redis.io/docs/latest/operate/iris/agent-memory/create-service/)를 참고하세요.

## 서비스에 연결하기

1. Python 또는 CLI 예제의 경우 통합 패키지를 설치합니다.

    ```bash
    python -m venv .venv
    source .venv/bin/activate
    python -m pip install 'redis-iris>=1.4.0'
    ```

1. TypeScript의 경우 Node.js 22 이상을 사용하고 Agent Memory SDK를 설치합니다.

    ```bash
    npm install '@redis-iris/agent-memory@^1.5.0'
    ```

1. cURL의 경우 `curl`과 `jq`를 설치합니다.

1. Redis Cloud 콘솔에서 Redis Agent Memory 서비스를 엽니다. **Configuration** 탭에서 **Store ID**와 **URL List**의 URL을 복사합니다. API 키와 함께 `.env`에 저장하세요. `/iris/data/v1/agent-memory/...` 경로 없이 `https://`를 포함한 엔드포인트의 기본 주소를 사용하세요.

    ```dotenv
    IRIS_AGENT_MEMORY_URL='<data-plane-endpoint>'
    IRIS_AGENT_MEMORY_STORE_ID='<store-id>'
    IRIS_AGENT_MEMORY_API_KEY='<api-key>'
    ```

1. 예제를 실행할 셸에서 파일을 로드합니다.

    ```bash
    set -a; source .env; set +a
    ```

1. 예제를 펼쳐 전체 프로그램을 복사합니다. 탭에 맞는 파일 이름과 명령을 사용하세요.

    | 탭 | 파일 | 명령 |
    |:----|:-----|:--------|
    | Python | `quickstart.py` | `python quickstart.py` |
    | TypeScript | `quickstart.mts` | `npx tsx quickstart.mts` |
    | cURL | `quickstart.sh` | `bash quickstart.sh` |
    | CLI | `quickstart.cli.sh` | `bash quickstart.cli.sh` |

`.env`는 소스 관리에, 키는 애플리케이션 로그와 모델 프롬프트에 넣지 마세요. 배포가 여러 개이면 [`iris.toml` 프로필](../sdk-and-cli.md)을 사용하세요.

소유권을 적용하는 자체 관리형 서비스에서는 [에이전트 키로 사용자 위임하기](https://redis.io/docs/latest/operate/iris/agent-memory/self-managed/authentication/#delegate-a-user-with-an-agent-key)의 인증된 클라이언트 설정을 사용하고 `quickstart-user`를 검증된 사용자 ID로 바꾸세요.

<a id="check-the-service-health"></a>
<a id="save-the-connection-values"></a>

`AgentMemory.from_env()`는 연결 값을 읽습니다. `.client` 프로퍼티는 모든 Agent Memory 작업을 노출하고, `conversation`, `recall`, `remember`, `forget` 메서드는 일반적인 에이전트 작업을 다룹니다. 전체 상태와 각 기능이 `HEALTHY`인지 확인하세요.

=== "Python"

    ```python
    import time

    from redis_iris.agent_memory import AgentMemory

    OWNER_ID = "quickstart-user"
    SESSION_ID = "travel-planning-session"

    memory = AgentMemory.from_env()
    health = memory.client.store_health()
    print(health.status.value)
    for name, feature in health.features.items():
        print(f"  {name}: {feature.status.value}")
    ```

=== "TypeScript"

    ```typescript
    import { AgentMemory } from "@redis-iris/agent-memory";

    const memory = new AgentMemory({
      serverURL: process.env.IRIS_AGENT_MEMORY_URL!,
      storeId: process.env.IRIS_AGENT_MEMORY_STORE_ID!,
      apiKey: process.env.IRIS_AGENT_MEMORY_API_KEY!,
    });

    const OWNER_ID = "quickstart-user";
    const SESSION_ID = "travel-planning-session";

    const health = await memory.storeHealth();
    console.log(health.status);
    for (const [name, feature] of Object.entries(health.features)) {
      console.log(`  ${name}: ${feature.status}`);
    }
    ```

=== "cURL"

    ```shell
    set -euo pipefail
    MEMORY_API="${IRIS_AGENT_MEMORY_URL%/}/iris/data/v1/agent-memory/stores/$IRIS_AGENT_MEMORY_STORE_ID"
    OWNER_ID=quickstart-user
    SESSION_ID=travel-planning-session
    curl --fail-with-body --silent --show-error \
      "$MEMORY_API/health" \
      -H "Authorization: Bearer $IRIS_AGENT_MEMORY_API_KEY" | jq .
    ```

<a id="1-build-conversation-context-with-session-memory"></a>

## 대화 저장하기

세션 메모리는 대화 기록입니다. 각 메시지는 이벤트이며, 대화의 세션 ID 및 보낸 사람의 행위자 ID와 함께 저장됩니다. 사용자의 여행 계획을 저장합니다.

=== "Python"

    ```python
    conversation = memory.conversation(owner=OWNER_ID, session_id=SESSION_ID)
    saved = conversation.user(
        "I am visiting Tokyo and Kyoto next month. I am vegetarian and prefer spicy food."
    )
    print("Saved event", saved.event_id)
    ```

=== "TypeScript"

    ```typescript
    const saved = await memory.addSessionEvent(SESSION_ID, {
      actorId: OWNER_ID,
      role: "USER",
      content: [{ text: "I am visiting Tokyo and Kyoto next month. I am vegetarian and prefer spicy food." }],
      createdAt: new Date(),
      idempotencyKey: crypto.randomUUID(),
    });
    console.log("Saved event", saved.event.eventId);
    ```

=== "cURL"

    ```shell
    jq -n --arg owner "$OWNER_ID" --arg now "$(date -u +%Y-%m-%dT%H:%M:%SZ)" --arg key "$(uuidgen)" '{
      actorId: $owner,
      role: "USER",
      content: [{text: "I am visiting Tokyo and Kyoto next month. I am vegetarian and prefer spicy food."}],
      createdAt: $now,
      idempotencyKey: $key
    }' > event.json
    curl --fail-with-body --silent --show-error \
      -X POST "$MEMORY_API/sessions/$SESSION_ID/events" \
      -H "Authorization: Bearer $IRIS_AGENT_MEMORY_API_KEY" \
      -H 'Content-Type: application/json' --data-binary @event.json | jq .
    ```

쓰기는 한 번만 실행하세요. 새 멱등성 키로 반복하면 같은 메시지가 다시 추가됩니다.

## 대화 가져오기 {#retrieve-the-conversation}

세션을 가져와 메시지가 저장되었는지 확인합니다.

=== "Python"

    ```python
    transcript = conversation.transcript()
    print("Owner:", transcript.owner)
    for event in transcript.events:
        print(event.role, event.actor_id, event.text)
    ```

=== "TypeScript"

    ```typescript
    const transcript = await memory.getSessionMemory(SESSION_ID);
    console.log("Owner:", transcript.ownerId);
    for (const event of transcript.events) {
      console.log(event.role, event.actorId, event.content);
    }
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      "$MEMORY_API/sessions/$SESSION_ID" \
      -H "Authorization: Bearer $IRIS_AGENT_MEMORY_API_KEY" | jq '.events[] | {role, actorId, content}'
    ```

=== "CLI"

    ```shell
    set -euo pipefail

    iris agent-memory sessions show travel-planning-session
    ```

!!! note "참고"

    **예상 결과:** 여행 메시지가 담긴 `quickstart-user`의 `USER` 이벤트 하나. Redis Agent Memory가 이벤트 ID와 타임스탬프를 추가하므로, 애플리케이션은 나중에 세션 ID만으로 대화를 복구할 수 있습니다.

<a id="2-recall-automatically-extracted-information"></a>

## 추출된 선호도 회상하기

Redis Agent Memory는 백그라운드에서 세션 이벤트를 처리하고, 이후 대화에 유용할 수 있는 정보에 대한 장기 메모리를 만듭니다. 서비스를 만들 때 추출 주기를 1분으로 구성했습니다. 예제는 메모리가 나타날 때까지 10초마다 검색합니다. CLI는 검색을 한 번 실행하므로 결과가 비어 있으면 다시 실행하세요.

=== "Python"

    ```python
    question = "What dietary requirements and food preferences does the user have?"
    for _ in range(30):  # extraction runs in the background
        known = memory.recall(question, owner=OWNER_ID)
        if known:
            break
        time.sleep(10)
    print(known.as_prompt())
    ```

=== "TypeScript"

    ```typescript
    const query = "What dietary requirements and food preferences does the user have?";
    for (let attempt = 0; attempt < 30; attempt += 1) {
      const { items } = await memory.searchLongTermMemory({
        query,
        filter: { ownerId: { eq: OWNER_ID } },
        limit: 5,
      });
      if (items.length > 0) {
        for (const item of items) console.log(item.text);
        break;
      }
      await new Promise((resolve) => setTimeout(resolve, 10_000));
    }
    ```

=== "cURL"

    ```shell
    jq -n --arg owner "$OWNER_ID" '{
      query: "What dietary requirements and food preferences does the user have?",
      filter: {ownerId: {eq: $owner}},
      limit: 5
    }' > search.json
    for _ in $(seq 30); do  # extraction runs in the background
      RESULTS=$(curl --fail-with-body --silent --show-error \
        -X POST "$MEMORY_API/memories/search" \
        -H "Authorization: Bearer $IRIS_AGENT_MEMORY_API_KEY" \
        -H 'Content-Type: application/json' --data-binary @search.json)
      [ "$(jq '.items | length' <<< "$RESULTS")" -gt 0 ] && break
      sleep 10
    done
    jq '.items[] | {memoryId, text, memoryType}' <<< "$RESULTS"
    ```

=== "CLI"

    ```shell
    iris agent-memory memories search \
      "What dietary requirements and food preferences does the user have?" \
      --owner quickstart-user --prompt
    ```

!!! note "참고"

    **예상 결과:** `User is vegetarian`, `User prefers spicy food`와 비슷한 결과. 애플리케이션이 이 메모리를 직접 만들지 않았습니다. Redis Agent Memory가 세션 이벤트에서 도출한 것입니다. 정확한 텍스트와 메모리 유형은 달라질 수 있습니다.

추출된 메모리는 장기 메모리 TTL(time to live)의 적용을 받으며, 세션이 만료된 후에도 계속 검색할 수 있습니다. 추출 주기와 두 TTL은 [Redis Agent Memory 서비스 구성](https://redis.io/docs/latest/operate/iris/agent-memory/create-service/#memory-configuration)에서 변경할 수 있습니다.

## 정리하기

빠른 시작에 사용한 저장소와 소유자에 대해서만 정리를 실행하세요. 예제는 빠른 시작 세션과 `quickstart-user`가 소유한 메모리를 삭제합니다. CLI는 해당 소유자의 다른 세션도 삭제합니다.

=== "Python"

    ```python
    from redis_iris.agent_memory import AgentMemory

    memory = AgentMemory.from_env()

    memory.client.delete_session_memory(session_id="travel-planning-session")

    memory_ids = []
    cursor = None
    while True:
        page = memory.client.search_long_term_memory(request={
            "filter_": {"owner_id": {"eq": "quickstart-user"}},
            "limit": 100,
            "cursor": cursor,
        })
        memory_ids.extend(item.memory_id for item in page.items)
        cursor = page.next_cursor
        if not cursor:
            break
    for start in range(0, len(memory_ids), 100):
        memory.client.bulk_delete_long_term_memories(memory_ids=memory_ids[start:start + 100])
    ```

=== "TypeScript"

    ```typescript
    import { AgentMemory } from "@redis-iris/agent-memory";

    const memory = new AgentMemory({
      serverURL: process.env.IRIS_AGENT_MEMORY_URL!,
      storeId: process.env.IRIS_AGENT_MEMORY_STORE_ID!,
      apiKey: process.env.IRIS_AGENT_MEMORY_API_KEY!,
    });

    await memory.deleteSessionMemory("travel-planning-session");

    const memoryIds: string[] = [];
    let cursor: string | undefined;
    do {
      const page = await memory.searchLongTermMemory({
        filter: { ownerId: { eq: "quickstart-user" } },
        limit: 100,
        cursor,
      });
      memoryIds.push(...page.items.map((item) => item.memoryId));
      cursor = page.nextCursor;
    } while (cursor);

    for (let start = 0; start < memoryIds.length; start += 100) {
      await memory.bulkDeleteLongTermMemories({ memoryIds: memoryIds.slice(start, start + 100) });
    }
    ```

=== "cURL"

    ```shell
    set -euo pipefail
    MEMORY_API="${IRIS_AGENT_MEMORY_URL%/}/iris/data/v1/agent-memory/stores/$IRIS_AGENT_MEMORY_STORE_ID"
    AUTH="Authorization: Bearer $IRIS_AGENT_MEMORY_API_KEY"

    curl --fail-with-body --silent --show-error -X DELETE \
      "$MEMORY_API/sessions/travel-planning-session" -H "$AUTH"

    CURSOR=
    IDS='[]'
    while :; do
      PAGE=$(jq -n --arg cursor "$CURSOR" '{
        filter: {ownerId: {eq: "quickstart-user"}}, limit: 100
      } + (if $cursor == "" then {} else {cursor: $cursor} end)' |
        curl --fail-with-body --silent --show-error -X POST "$MEMORY_API/memories/search" \
          -H "$AUTH" -H 'Content-Type: application/json' --data-binary @-)
      IDS=$(jq -c --argjson ids "$IDS" '$ids + [.items[].memoryId]' <<< "$PAGE")
      CURSOR=$(jq -r '.nextCursor // empty' <<< "$PAGE")
      if [ -z "$CURSOR" ]; then break; fi
    done

    while IFS= read -r BODY; do
      curl --fail-with-body --silent --show-error -X POST "$MEMORY_API/memories/bulk-delete" \
        -H "$AUTH" -H 'Content-Type: application/json' --data "$BODY" | jq .
    done < <(jq -c '. as $ids | range(0; length; 100) as $start | {memoryIds: $ids[$start:$start+100]}' <<< "$IDS")
    ```

=== "CLI"

    ```shell
    set -euo pipefail

    iris agent-memory memories forget --owner quickstart-user --yes
    ```

## 다음 단계

[AI 에이전트 빌더](../../agent-builder/index.md)로 완전한 대화형 에이전트를 생성합니다. **Redis Iris Conversational Assistant**를 선택한 다음 **Python** 또는 **JavaScript**를 고르세요.

[개발자 안내서](developer-guide.md)를 따라 에이전트의 요청 주기에서 메모리를 사용하세요. 특정 기능은 [세션](sessions/index.md), [사용자 지정 메모리 유형](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/long-term-memory/#custom-memory-types), [네임스페이스](namespaces/index.md), [MCP](mcp.md)를 참고하세요.
