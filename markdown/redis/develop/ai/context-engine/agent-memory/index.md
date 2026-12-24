<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis Agent Memory

AI 애플리케이션의 에이전트 메모리를 Redis에 저장합니다.

## Redis Agent Memory란 무엇인가요?

Redis Agent Memory는 AI 애플리케이션을 위한 메모리 서비스입니다. 순서가 지정된 대화 이벤트는 세션 메모리에, 지속성 있는 정보는 장기 메모리에 저장합니다.

활성화된 경우, 자동 요약은 최근 이벤트를 전체 그대로 유지하면서 오래된 이벤트를 요약하여 세션 메모리를 압축합니다. Redis Agent Memory는 세션 이벤트에서 장기 메모리를 자동으로 추출합니다.

Python 또는 TypeScript SDK, `iris` CLI, REST API 또는 MCP 서버를 통해 Redis Agent Memory에 접근하세요. 모든 에이전트 프레임워크나 LLM 공급자와 함께 동작합니다.

- **[개요](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/overview/)**: 이미 Redis를 알고 있다면 무엇이 같고 무엇이 다른지

- **[빠른 시작](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/quickstart/)**: 첫 요청 보내기

- **[개발자 안내서](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/developer-guide/)**: 애플리케이션에 메모리 추가하기

- **[세션](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/sessions/)**: 대화 이벤트 저장하기

- **[장기 메모리](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/long-term-memory/)**: 대화 전반에 걸쳐 정보 회상하기

- **[네임스페이스](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/namespaces/)**: 메모리 구성하기

- **[MCP](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/mcp/)**: MCP 클라이언트를 저장소에 연결하기

## Redis Agent Memory를 사용하는 이유

- **컨텍스트를 인식하는 대화:** 순서가 지정된 대화 이벤트를 행위자, 역할, 타임스탬프, 메타데이터와 함께 저장한 다음 세션 ID로 가져옵니다. 세션 만료를 구성하여 대화를 얼마나 오래 보존할지 제어합니다.
- **자동 세션 요약:** 최근 메시지를 전체 그대로 유지하면서 오래된 대화 이벤트를 자동으로 요약합니다.
- **자동 장기 메모리:** 백그라운드에서 세션 이벤트의 지속성 있는 정보를 자동으로 추출합니다. 외부 데이터에서 직접 장기 메모리를 만들 수도 있습니다.
- **민감한 데이터 제외:** 자동 추출이 장기 메모리에 보관해서는 안 되는 정보를 피하도록 안내합니다.
- **관련성 높은 검색:** 장기 메모리를 의미에 따라 검색하고 필터로 결과를 좁힙니다.
- **다중 세션 회상:** 대화 전반에 걸쳐 관련 메모리를 검색하고 소유자, 세션, 네임스페이스, 주제 또는 메모리 유형으로 결과를 필터링합니다.
- **사용자 지정 메모리 유형:** 구조화된 필드와 Redis Agent Memory가 추출하는 내용을 제어하는 지침으로 비즈니스 도메인에 맞는 메모리 유형을 정의합니다.

## 개념

Redis Agent Memory는 두 가지 메모리 계층을 제공합니다. 이들이 세션, 소유자, 네임스페이스와 어떤 관계인지는 [개요](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/overview/)를 참고하세요.

### 세션 메모리

대화의 순서가 지정된 이벤트와 메타데이터를 저장합니다.

- **구성 가능한 보존:** TTL(time-to-live)을 설정하여 세션 이벤트를 얼마나 오래 보존할지 제어합니다.
- **자동 요약:** 구성된 임계값 이후 최근 이벤트를 전체 그대로 유지하면서 오래된 이벤트를 압축하여, 모델의 컨텍스트 윈도로 보내는 대화 기록을 줄입니다.

### 장기 메모리

시맨틱 검색과 필터를 사용하여 여러 세션에서 검색할 수 있는 지속성 있는 정보를 저장합니다.

- **자동 추출:** 세션 이벤트를 비동기적으로 처리하고 중요한 정보를 벡터 임베딩 및 메타데이터와 함께 저장합니다.
- **사용자 지정 메모리 유형:** 구조화된 필드와 추출 지침으로 도메인별 메모리를 정의합니다.
- **민감한 데이터 제외:** 자동 추출이 지정된 민감한 정보를 피하도록 안내합니다.
- **직접 메모리 만들기:** API를 통해 메모리를 만들거나 외부 소스에서 지식을 가져옵니다.
- **구성 가능한 보존:** 장기 메모리에 별도의 TTL을 설정합니다.

### 예: 여행 계획 에이전트

사용자의 여행 계획을 돕는 여행 에이전트를 생각해 보겠습니다.

```text
User: I'm planning a trip to Japan next month and need help finding some restaurants for the trip.
Agent: Nice! What cities are you visiting?
User: I'm going to Tokyo and Kyoto. Also, I'm a vegetarian.
Agent: Good to know! I'll help you find some vegetarian-friendly restaurants in Tokyo and Kyoto.
```

#### 세션 메모리

각 이벤트의 역할, 콘텐츠, 타임스탬프, 메타데이터를 포함하여 순서가 지정된 일련의 이벤트를 세션 ID 아래에 저장합니다. 다음 에이전트 턴 전에 애플리케이션은 세션을 가져와 대화 컨텍스트를 재구성할 수 있습니다.

#### 자동 세션 요약

구성된 임계값 이후 최근 메시지를 전체 그대로 유지하면서 오래된 이벤트를 요약합니다. 애플리케이션은 모든 원본 이벤트로 모델의 컨텍스트 윈도를 채우지 않고도 관련 대화 기록을 에이전트에 제공할 수 있습니다.

#### 자동 장기 메모리 추출

"사용자는 채식주의자입니다."와 같은 지속성 있는 정보를 백그라운드에서 추출합니다. 이후 세션은 원래 세션이 만료된 후에도 이를 검색할 수 있습니다.

#### 사용자 지정 메모리 유형

`destinations`, `travel_period`, `dietary_requirements`와 같은 필드가 있는 사용자 지정 `trip_preference` 유형에 도메인별 정보를 저장합니다.

저장된 식이 선호도를 여행자의 개인 네임스페이스에서 공유 네임스페이스로 옮기면 더 많은 권한 있는 사용자가 이를 회상할 수 있습니다. 여행자가 원래 대화를 삭제하더라도 선호도는 이후 검색에 계속 나타날 수 있습니다. 저장된 선호도는 자체 만료 시간을 유지하며 별도로 삭제할 수 있습니다. [메모리 배치하고 검색하기](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/namespaces/#place-and-retrieve-memories)와 [메모리 삭제하기](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/long-term-memory/#delete-memories)를 참고하세요.

## 간단한 예제 {#get-started}

1. Agent Memory 저장소를 설정합니다.

    - **Redis Cloud:** [Redis Cloud에서 Agent Memory 서비스를 만듭니다](https://redis.io/docs/latest/operate/iris/agent-memory/create-service/).
    - **자체 관리형:** [Kubernetes에 Agent Memory를 배포합니다](https://redis.io/docs/latest/operate/iris/agent-memory/self-managed/).

1. [클라이언트를 설정합니다](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/quickstart/#connect-to-the-service).

1. 환경에 `IRIS_AGENT_MEMORY_URL`, `IRIS_AGENT_MEMORY_STORE_ID`, `IRIS_AGENT_MEMORY_API_KEY`를 설정한 상태에서 대화를 기록한 다음, Agent Memory가 대화에서 추출한 내용을 회상합니다.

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

[빠른 시작](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/quickstart/)을 따라 같은 여행 계획 시나리오를 Python, TypeScript, cURL 또는 Iris CLI로 살펴보세요.

## 문서 살펴보기

- [개요](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/overview/): 세션 메모리, 장기 메모리, 네임스페이스를 이해합니다.
- [빠른 시작](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/quickstart/): 대화를 저장하고 추출된 메모리를 회상합니다.
- [개발자 안내서](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/developer-guide/): 애플리케이션에서 각 부분을 조합합니다.
- [세션](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/sessions/): 대화 이벤트를 저장하고 보존과 요약을 구성합니다.
- [장기 메모리](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/long-term-memory/): 사용자 지정 메모리 유형을 포함하여 대화 전반에 걸쳐 메모리를 만들고 검색합니다.
- [MemoryETL](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/memory-etl/): 문서에서 메모리를 추출하고 소스 근거를 검사합니다.
- [Summary Views](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/summary-views/): 장기 메모리의 텍스트 요약 또는 구조화된 요약을 구체화합니다.
- [수집 웹훅](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/ingestion-webhooks/): 저장되기 전에 입력과 생성된 변경 사항을 검토합니다.
- [네임스페이스](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/namespaces/): 메모리를 구성하고 네임스페이스 계층 구조를 관리합니다.
- [MCP](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/mcp/): 에이전트가 저장소의 MCP 엔드포인트를 통해 장기 메모리를 검색하고 정리하게 합니다.

- [API 레퍼런스](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/api-reference/): 요청 및 응답 스키마를 찾아봅니다.

공유 배치 규칙은 [네임스페이스 라우팅](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/namespaces/namespace-routing/)을 참고하세요. 대화 목록을 만들려면 [세션 나열하고 정렬하기](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/sessions/list-sessions/)를 참고하세요.
