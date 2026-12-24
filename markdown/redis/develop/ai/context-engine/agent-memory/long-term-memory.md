<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/long-term-memory/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 장기 메모리

여러 대화에 걸쳐 계속 유용한 메모리를 만들고 검색합니다.

장기 메모리는 하나의 대화를 넘어서도 계속 유용한 정보를 저장합니다. 자동 추출이나 직접 생성으로 메모리를 저장한 다음, 에이전트 턴과 관련된 정보를 검색하세요.

## 장기 메모리 만들기

Redis Agent Memory는 메모리를 만드는 두 가지 방법을 제공합니다.

- **자동 추출:** Redis Agent Memory가 세션 이벤트를 비동기적으로 처리하고 관련 정보에서 지속성 있는 메모리를 만듭니다. 추출 주기를 구성하여 세션 이벤트를 얼마나 자주 처리할지 제어하세요.
- **직접 생성:** 애플리케이션이 애플리케이션 프로그래밍 인터페이스(API)나 소프트웨어 개발 키트(SDK)를 통해 하나 이상의 장기 메모리를 만듭니다. 기존 정보를 가져오거나 저장할 내용을 애플리케이션이 정확히 결정할 때 직접 생성을 사용하세요.

장기 메모리의 TTL(time to live)은 세션 메모리의 TTL과 별도로 구성하세요.

Redis Cloud에서 추출 주기와 장기 메모리 TTL을 구성하려면 [메모리 구성](https://redis.io/docs/latest/operate/iris/agent-memory/create-service/#memory-configuration)을 참고하세요.

이 예제들은 [빠른 시작](quickstart.md)에서 이어집니다. 같은 `.env` 연결 값을 로드하고 그 사용자 ID를 재사용하세요. 예제를 펼치면 연결까지 처리하는 전체 프로그램을 복사할 수 있습니다.

실행할 때마다 프로그램의 모든 쓰기가 반복됩니다. 새 멱등성 키를 사용하는 세션 이벤트 쓰기와 메모리 생성은 새 레코드를 추가하므로, 다시 실행하기 전에 정리를 실행하거나 식별자를 변경하세요.

이 예제는 빠른 시작의 사용자에 대해 메모리 세 개를 만듭니다. 직접 생성은 백그라운드 추출을 기다리지 않으므로 메모리를 즉시 검색할 수 있습니다.

=== "Python"

    ```python
    seeded = [
        memory.remember("The user is vegetarian.", owner=OWNER_ID, topics=["food"]),
        memory.remember("The user prefers spicy food.", owner=OWNER_ID, topics=["food"]),
        memory.remember("The user prefers a window seat.", owner=OWNER_ID, topics=["travel"]),
    ]
    for created in seeded:
        print("Stored", created.id, created.text)
    ```

=== "TypeScript"

    ```typescript
    const seeded = [
      { memoryId: "example-diet", text: "The user is vegetarian.", ownerId: OWNER_ID, topics: ["food"] },
      { memoryId: "example-cuisine", text: "The user prefers spicy food.", ownerId: OWNER_ID, topics: ["food"] },
      { memoryId: "example-seat", text: "The user prefers a window seat.", ownerId: OWNER_ID, topics: ["travel"] },
    ];
    const created = await memory.bulkCreateLongTermMemories({
      memories: seeded,
      idempotencyKey: crypto.randomUUID(),
    });
    console.log("Created:", created.created);
    for (const error of created.errors ?? []) console.log("Not created:", error);
    ```

=== "cURL"

    ```shell
    jq -n --arg owner "$OWNER_ID" --arg key "$(uuidgen)" '{
      idempotencyKey: $key,
      memories: [
        {memoryId: "example-diet", text: "The user is vegetarian.", ownerId: $owner, topics: ["food"]},
        {memoryId: "example-cuisine", text: "The user prefers spicy food.", ownerId: $owner, topics: ["food"]},
        {memoryId: "example-seat", text: "The user prefers a window seat.", ownerId: $owner, topics: ["travel"]}
      ]
    }' > memories.json
    curl --fail-with-body --silent --show-error \
      -X POST "$MEMORY_API/memories" \
      -H "$AUTH" -H 'Content-Type: application/json' --data-binary @memories.json | jq .
    ```

Python에서 `remember`는 소유자와 텍스트에서 안정적인 메모리 ID를 도출합니다. TypeScript와 cURL 예제는 각 `memoryId`를 명시적으로 설정합니다. 안정적인 ID를 사용하면 예제를 다시 실행해도 메모리가 중복되지 않습니다. 이미 존재하는 `memoryId`는 해당 레코드에 대해 거부되고 응답의 `errors` 배열에 보고되며, 저장된 메모리는 변경되지 않은 채로 남습니다. 메모리를 변경하려면 [메모리 업데이트하기](#update-a-memory)를 참고하세요.

대량 생성을 안전하게 재시도하려면 같은 요청에 `idempotencyKey`를 재사용하세요. Redis Agent Memory는 재시도 기간 동안 저장된 결과를 다시 돌려주며, 이 기간은 최대 24시간이고 저장소의 메모리 TTL보다 길지 않습니다. 키를 다른 요청에 재사용하면 `409 Conflict`를 반환합니다.

## 메모리 필드

메모리를 직접 만들 때는 `memoryId`, `text`, `ownerId`를 제공합니다. Python SDK의 `remember` 메서드는 `memoryId`를 생략하면 이를 도출합니다. 서버는 `createdAt`, `updatedAt`, `revision`을 설정합니다. 자동 추출 중에는 서버가 메모리 ID와 콘텐츠를 만들고 세션 소유자를 `ownerId`로 복사합니다. 개인 메모리를 쿼리할 때는 이와 같은 안정적인 사용자 ID를 사용하세요. [모든 메모리 요청 인가하기](developer-guide.md#authorize-every-memory-request)를 참고하세요.

장기 메모리 레코드에는 다음이 포함됩니다.

| 필드 | 용도 |
|:------|:--------|
| `memoryId` | 메모리의 고유 식별자입니다. |
| `text` | 검색에 사용되는 메모리 콘텐츠입니다. |
| `memoryType` | 기본 제공 또는 사용자 지정 메모리 유형입니다. 기본값은 `semantic`입니다. |
| `sessionId` | 메모리와 연결된 세션입니다. |
| `ownerId` | 메모리와 연결된 사용자 또는 엔터티입니다. |
| `namespaceId` | 선택 사항인 안정적인 네임스페이스 ID입니다. |
| `attributes` | 사용자 지정 메모리 필드와 그 값입니다. |
| `topics` | 메모리를 분류하는 데 사용되는 주제 태그입니다. |
| `revision` | 쓰기마다 바뀌는 불투명 토큰입니다. [조건부 업데이트](#update-a-memory)에 사용하세요. |
| `documentManaged` | [MemoryETL](memory-etl.md)이 메모리를 만들었으면 `true`입니다. |
| `createdAt` | 메모리가 만들어진 시간입니다. |
| `updatedAt` | 메모리가 마지막으로 업데이트된 시간입니다. |

## 장기 메모리 검색하기

의미로 검색하고, `ownerId`를 사용하여 관련 사용자나 엔터티로 회상을 제한하세요. 필요에 따라 세션, 네임스페이스, 주제, 메모리 유형에 대한 필터를 추가하세요.

요청 필드, 필터 연산자, 응답 스키마는 [`SearchLongTermMemory`](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/api-reference/#operation/SearchLongTermMemory)를 참고하세요.

도메인별 필드와 추출 지침은 [사용자 지정 메모리 유형](#custom-memory-types)을 참고하세요. 메모리를 계층 구조로 묶으려면 [네임스페이스](namespaces/index.md)를 참고하세요.

자동 추출 중에 적용되는 제어는 [자동 추출에서 민감한 데이터 제외하기](developer-guide.md#exclude-sensitive-data-from-automatic-extraction)를 참고하세요.

### 의미로 검색하기

이 예제는 사용자의 음식 선호에 관한 메모리를 찾습니다. `recall`은 검색을 소유자의 메모리로 제한합니다.

=== "Python"

    ```python
    known = memory.recall(
        "What dietary requirements and food preferences does the user have?",
        owner=OWNER_ID,
        limit=5,
    )
    print(known.as_prompt())
    ```

=== "TypeScript"

    ```typescript
    const known = await memory.searchLongTermMemory({
      query: "What dietary requirements and food preferences does the user have?",
      filter: { ownerId: { eq: OWNER_ID } },
      limit: 5,
    });
    for (const item of known.items) console.log(item.text, item.score);
    ```

=== "cURL"

    ```shell
    jq -n --arg owner "$OWNER_ID" '{
      query: "What dietary requirements and food preferences does the user have?",
      filter: {ownerId: {eq: $owner}},
      limit: 5
    }' > search.json
    curl --fail-with-body --silent --show-error \
      -X POST "$MEMORY_API/memories/search" \
      -H "$AUTH" -H 'Content-Type: application/json' --data-binary @search.json \
      | jq '.items[] | {memoryId, text, memoryType}'
    ```

=== "CLI"

    ```shell
    set -euo pipefail

    iris agent-memory memories search \
      "What dietary requirements and food preferences does the user have?" \
      --owner quickstart-user --limit 5
    ```

시맨틱 검색 결과에는 0에서 1 사이의 `score`가 포함될 수 있습니다. 점수가 높을수록 메모리가 쿼리와 더 유사합니다. 필터만 사용하는 검색은 `score`를 생략합니다. Python 클라이언트는 `redis-agent-memory` 1.2.0 이상에서 `score`를 노출합니다.

### 키워드 검색과 시맨틱 검색 결합하기

쿼리에 있는 단어와 그 의미 모두로 검색하려면 `hybrid: true`를 설정하세요. 이름이나 제품 코드가 주제만큼 중요할 때 도움이 됩니다. Redis는 상호 순위 융합(reciprocal rank fusion)으로 키워드 순위와 벡터 순위를 결합합니다. 각 결과에는 `hybridScore`가 포함됩니다. 점수가 높을수록 해당 쿼리에서 결과의 순위가 위쪽에 가까워집니다.

=== "Python"

    ```python
    from redis_iris.agent_memory import AgentMemory

    memory = AgentMemory.from_env()

    results = memory.client.search_long_term_memory(request={
        "query": "Atlas Pro refund policy",
        "hybrid": True,
        "filter_": {"owner_id": {"eq": "quickstart-user"}},
        "limit": 10,
    })
    for item in results.items:
        print(item.text, item.hybrid_score)
    ```

=== "TypeScript"

    ```typescript
    import { AgentMemory } from "@redis-iris/agent-memory";

    const memory = new AgentMemory({
      serverURL: process.env.IRIS_AGENT_MEMORY_URL!,
      storeId: process.env.IRIS_AGENT_MEMORY_STORE_ID!,
      apiKey: process.env.IRIS_AGENT_MEMORY_API_KEY!,
    });

    const results = await memory.searchLongTermMemory({
      query: "Atlas Pro refund policy",
      hybrid: true,
      filter: { ownerId: { eq: "quickstart-user" } },
      limit: 10,
    });
    for (const item of results.items) console.log(item.text, item.hybridScore);
    ```

=== "cURL"

    ```shell
    set -euo pipefail
    MEMORY_API="${IRIS_AGENT_MEMORY_URL%/}/iris/data/v1/agent-memory/stores/$IRIS_AGENT_MEMORY_STORE_ID"
    AUTH="Authorization: Bearer $IRIS_AGENT_MEMORY_API_KEY"

    curl --fail-with-body --silent --show-error -X POST "$MEMORY_API/memories/search" \
      -H "$AUTH" -H 'Content-Type: application/json' \
      --data '{"query":"Atlas Pro refund policy","hybrid":true,"filter":{"ownerId":{"eq":"quickstart-user"}},"limit":10}' |
      jq '.items[] | {text, hybridScore}'
    ```

쿼리에는 검색 가능한 용어가 들어 있어야 합니다. 쿼리는 최대 4,096 UTF-8 바이트와 검색 가능한 용어 256개까지 가질 수 있습니다. 하이브리드 검색은 `minScore`나 `filter.unnamespaced`를 사용할 수 없습니다. 커서를 따라갈 때는 같은 쿼리, 필터, 하이브리드 설정을 재사용하세요. 하이브리드 커서는 1,000까지의 오프셋을 지원합니다.

하이브리드 검색에는 콘텐츠 데이터베이스에 Redis [`FT.HYBRID`](https://redis.io/docs/latest/commands/ft.hybrid/) 명령이 필요합니다. 명령을 사용할 수 없으면 API가 `501`을 반환합니다. 소유자로 범위가 지정된 첫 번째 검색은 Redis가 기존 레코드를 인덱싱하는 동안 재시도 가능한 `424`를 반환할 수 있습니다. 백오프를 적용해 재시도하세요. 자체 관리형 업그레이드에서는 하이브리드 요청을 보내기 전에 모든 데이터 플레인 레플리카를 업데이트하세요.

### 시맨틱 검색 없이 필터링하고 정렬하기

시맨틱 쿼리 없이 필터로 레코드를 가져오려면 `query`를 생략하세요. 예를 들어 사용자의 가장 최근에 업데이트된 메모리를 가져오려면 다음과 같이 합니다.

=== "Python"

    ```python
    recent = memory.client.search_long_term_memory(request={
        "filter_": {"owner_id": {"eq": OWNER_ID}},
        "sort_by": "updatedAt",
        "sort_order": "DESC",
        "limit": 10,
    })
    for record in recent.items:
        print(record.updated_at, record.memory_id, record.text)
    ```

=== "TypeScript"

    ```typescript
    const recent = await memory.searchLongTermMemory({
      filter: { ownerId: { eq: OWNER_ID } },
      sortBy: "updatedAt",
      sortOrder: "DESC",
      limit: 10,
    });
    for (const item of recent.items) console.log(item.updatedAt, item.memoryId, item.text);
    ```

=== "cURL"

    ```shell
    jq -n --arg owner "$OWNER_ID" '{
      filter: {ownerId: {eq: $owner}},
      sortBy: "updatedAt",
      sortOrder: "DESC",
      limit: 10
    }' > recent.json
    curl --fail-with-body --silent --show-error \
      -X POST "$MEMORY_API/memories/search" \
      -H "$AUTH" -H 'Content-Type: application/json' --data-binary @recent.json \
      | jq '.items[] | {updatedAt, memoryId, text}'
    ```

`sortBy`는 `query`가 없을 때만 `createdAt` 또는 `updatedAt`을 받습니다. `sortOrder`는 `ASC` 또는 `DESC`를 받고, 기본값은 내림차순이며, `sortBy`가 필요합니다. 시맨틱 검색은 유사도 순위를 유지하며 이러한 정렬 필드를 사용할 수 없습니다. `limit`은 1~100을 받고 기본값은 50입니다. 계속하려면 같은 쿼리에 `nextCursor`를 `cursor`로 전달하세요.

필터 조건은 기본적으로 `filter.op: "ALL"`(AND)을 사용하며, `"ANY"`는 OR을 사용합니다. 쿼리를 한 사용자로 제한하려면 소유자 조건을 필수로 유지하세요. 소유자 조건과 네임스페이스 조건이 모두 일치해야 할 때는 별개의 두 조건에 `"ANY"`를 사용하지 마세요. 이러한 검색 필터는 애플리케이션 접근 검사를 대체하지 않습니다.

이전의 `namespace` 문자열 레이블도 네임스페이스 리소스도 없는 레코드와 일치시키려면 `filter.unnamespaced: true`를 설정하세요. 이 필터는 `namespaceId`와 결합할 수 없으며, `op: "ANY"`를 사용하더라도 필수로 유지됩니다.

[MemoryETL](memory-etl.md) 출력은 기본적으로 검색에 포함됩니다. 이를 생략하려면 최상위 수준의 `excludeDocumentManaged: true`를 설정하세요. 반환된 `documentManaged` 레코드는 일반 쓰기로부터 보호됩니다. 메모리 생성, `PUT`, `PATCH` 요청은 해당 콘텐츠를 변경할 수 없습니다. 유일한 예외는 `namespaceId`만 변경하는 `PATCH`로, 레코드를 옮기고 TTL을 유지합니다. 콘텐츠를 관리하려면 문서 수집 워크플로를 사용하세요.

사용자 지정 필드에는 필드 이름을 키로 하는 `filter.attributes`를 [`AttributeFilterClause`](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/api-reference/#operation/SearchLongTermMemory)에 설명된 연산자와 함께 사용하세요. 등록된 사용자 지정 유형을 선택하려면 `memoryType`과 결합하세요.

예를 들어 이 검색 요청은 `op: "ALL"`로 소유자, 유형, 식이 요건을 결합합니다. `list` 절에서는 나열된 모든 값이 있어야 합니다.

```json
{
  "filter": {
    "op": "ALL",
    "ownerId": {"eq": "<user-id>"},
    "memoryType": {"eq": "trip_preference"},
    "attributes": {"dietary_requirements": {"list": ["vegetarian"]}}
  },
  "limit": 10
}
```

어트리뷰트마다 등록된 필드 유형과 일치하는 `string`, `number`, `boolean`, `list` 중 정확히 하나의 형식 지정 절을 사용하세요.

### 검색할 때 메모리 만료 갱신하기

`MEMORY_ID`를 기존 장기 메모리의 ID로 설정하세요. 이 예제들은 [`RetrieveLongTermMemory`](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/api-reference/#operation/RetrieveLongTermMemory)에 `"refreshTtl": true`를 보냅니다. 검색 요청에서 설정할 수도 있습니다.

=== "Python"

    ```python
    from redis_iris.agent_memory import AgentMemory

    memory = AgentMemory.from_env()

    import os

    item = memory.client.retrieve_long_term_memory(
        memory_id=os.environ["MEMORY_ID"], refresh_ttl=True,
    )
    print(item.text)
    ```

=== "TypeScript"

    ```typescript
    import { AgentMemory } from "@redis-iris/agent-memory";

    const memory = new AgentMemory({
      serverURL: process.env.IRIS_AGENT_MEMORY_URL!,
      storeId: process.env.IRIS_AGENT_MEMORY_STORE_ID!,
      apiKey: process.env.IRIS_AGENT_MEMORY_API_KEY!,
    });

    const item = await memory.retrieveLongTermMemory(process.env.MEMORY_ID!, { refreshTtl: true });
    console.log(item.text);
    ```

=== "cURL"

    ```shell
    set -euo pipefail
    MEMORY_API="${IRIS_AGENT_MEMORY_URL%/}/iris/data/v1/agent-memory/stores/$IRIS_AGENT_MEMORY_STORE_ID"
    AUTH="Authorization: Bearer $IRIS_AGENT_MEMORY_API_KEY"

    curl --fail-with-body --silent --show-error -X POST "$MEMORY_API/memories/$MEMORY_ID/retrieve" \
      -H "$AUTH" -H 'Content-Type: application/json' --data '{"refreshTtl":true}' |
      jq -r '.text'
    ```

자격 증명에는 저장소 쓰기 권한이 필요합니다. 검색은 반환된 페이지에 있는 메모리의 만료를 갱신할 수 있습니다. 문서 관리형 메모리는 자체 만료를 유지합니다. 갱신하면 만료가 현재 시간에 저장소의 장기 메모리 TTL을 더한 값으로 설정됩니다. 단, 메모리가 이미 그보다 늦게 만료되는 경우는 예외입니다. 일반 검색과 `GET` 요청은 만료를 변경하지 않습니다.

## 메모리 업데이트하기

Redis Agent Memory는 직접 관리하는 메모리를 변경하는 두 가지 방법을 제공합니다.

- **부분 업데이트:** [`PATCH /memories/{memoryId}`](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/api-reference/#operation/UpdateLongTermMemory)는 `text`, `memoryType`, `topics`, `namespaceId`, `ownerId`, `sessionId`를 받습니다. PATCH 요청에는 `attributes`를 제공할 수 없습니다. 콘텐츠 업데이트는 저장소의 현재 탐지기를 결과 레코드에 적용하므로, 기존 텍스트, 주제, 어트리뷰트도 가려질 수 있습니다. `namespaceId`만 변경하는 업데이트는 이러한 검사를 건너뛰고 메모리의 현재 만료를 유지합니다. 그 밖의 업데이트는 장기 메모리 TTL을 다시 시작합니다.
- **교체 또는 생성:** [`PUT /memories/{memoryId}`](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/api-reference/#operation/UpsertLongTermMemory)는 메모리가 없으면 만들고, 있으면 완전히 교체합니다. `text`와 `ownerId`가 필요합니다. `attributes`를 포함하여 생략된 선택적 필드는 지워지며, `memoryType`의 기본값은 `semantic`입니다. 교체하면 `createdAt`은 유지되고 TTL은 다시 시작됩니다. 응답의 `created` 필드는 메모리가 새로운 것이었는지 보고합니다.

사용자 지정 메모리의 `attributes`를 변경하려면 `PUT`으로 레코드를 교체하세요.

예제 프로그램은 먼저 좌석 선호를 기록하는 메모리를 만듭니다. 메모리를 변경하기 전에 읽으세요. HTTP 응답의 `revision`은 읽은 버전을 식별합니다.

=== "Python"

    ```python
    current = memory.client.get_long_term_memory(memory_id=MEMORY_ID)
    print(current.text, current.topics, current.updated_at, current.revision)
    ```

=== "TypeScript"

    ```typescript
    const current = await memory.getLongTermMemory(MEMORY_ID);
    console.log(current.text, current.topics, current.updatedAt, current.revision);
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      "$MEMORY_API/memories/$MEMORY_ID" -H "$AUTH" > current.json
    jq '{text, topics, revision}' current.json
    REVISION=$(jq -r .revision current.json)
    ```

부분 업데이트로 텍스트와 주제를 변경합니다.

=== "Python"

    ```python
    patch_key = str(uuid4())
    updated = memory.client.update_long_term_memory(
        memory_id=MEMORY_ID,
        text="The user prefers an aisle seat on long flights.",
        topics=["travel", "flights"],
        expected_revision=current.revision,
        idempotency_key=patch_key,
    )
    print(updated.text, updated.topics, updated.updated_at)
    ```

=== "TypeScript"

    ```typescript
    const patchKey = crypto.randomUUID();
    const updated = await memory.updateLongTermMemory(MEMORY_ID, {
      text: "The user prefers an aisle seat on long flights.",
      topics: ["travel", "flights"],
      expectedRevision: current.revision,
      idempotencyKey: patchKey,
    });
    console.log(updated.text, updated.topics, updated.updatedAt);
    ```

=== "cURL"

    ```shell
    jq -n --arg revision "$REVISION" --arg key "$(uuidgen)" '{
      text: "The user prefers an aisle seat on long flights.",
      topics: ["travel", "flights"],
      expectedRevision: $revision,
      idempotencyKey: $key
    }' > patch.json
    curl --fail-with-body --silent --show-error \
      -X PATCH "$MEMORY_API/memories/$MEMORY_ID" \
      -H "$AUTH" -H 'Content-Type: application/json' --data-binary @patch.json > updated.json
    jq '{text, topics, revision}' updated.json
    ```

`PUT`으로 메모리 전체를 교체합니다.

=== "Python"

    ```python
    replace_key = str(uuid4())
    replaced = memory.client.upsert_long_term_memory(
        memory_id=MEMORY_ID,
        text="The user prefers an aisle seat.",
        owner_id=OWNER_ID,
        topics=["travel"],
        expected_revision=updated.revision,
        idempotency_key=replace_key,
    )
    print(replaced.created)
    ```

=== "TypeScript"

    ```typescript
    const replaceKey = crypto.randomUUID();
    const replaced = await memory.upsertLongTermMemory(MEMORY_ID, {
      text: "The user prefers an aisle seat.",
      ownerId: OWNER_ID,
      topics: ["travel"],
      expectedRevision: updated.revision,
      idempotencyKey: replaceKey,
    });
    console.log("Created:", replaced.created);
    ```

=== "cURL"

    ```shell
    jq -n --arg owner "$OWNER_ID" --arg revision "$(jq -r .revision updated.json)" --arg key "$(uuidgen)" '{
      text: "The user prefers an aisle seat and travels with a carry-on bag only.",
      ownerId: $owner,
      topics: ["travel", "flights"],
      expectedRevision: $revision,
      idempotencyKey: $key
    }' > replace.json
    curl --fail-with-body --silent --show-error \
      -X PUT "$MEMORY_API/memories/$MEMORY_ID" \
      -H "$AUTH" -H 'Content-Type: application/json' --data-binary @replace.json | jq .
    ```

### 업데이트 손실 방지하기

읽은 `revision`을 `expectedRevision`으로 보내면 그 이후 아무도 메모리를 변경하지 않은 경우에만 `PATCH`나 `PUT`이 적용됩니다. 오래된 리비전은 `/errors/revision-conflict` 유형과 함께 `412 Precondition Failed`를 반환합니다. 메모리를 다시 읽고, 변경을 다시 적용한 다음 재시도하세요. 조건 없는 쓰기에는 `expectedRevision`을 생략하세요. 오래된 레코드의 검색 결과는 `revision`을 생략할 수 있으므로, 조건부 업데이트 전에 ID로 메모리를 읽으세요.

이 요청은 부분 업데이트 전에 읽은 리비전을 재사용하므로 실패합니다.

=== "Python"

    ```python
    from redis_agent_memory.errors import AgentMemoryError

    try:
        memory.client.update_long_term_memory(
            memory_id=MEMORY_ID,
            text="The user prefers a window seat on short flights.",
            expected_revision=current.revision,
            idempotency_key=str(uuid4()),
        )
    except AgentMemoryError as error:
        if error.status_code != 412:
            raise
        latest = memory.client.get_long_term_memory(memory_id=MEMORY_ID)
        print("Review the current record before reapplying the change:", latest.text)
    ```

=== "TypeScript"

    ```typescript
    try {
      await memory.updateLongTermMemory(MEMORY_ID, {
        text: "The user prefers a window seat on short flights.",
        expectedRevision: current.revision,
        idempotencyKey: crypto.randomUUID(),
      });
    } catch (error) {
      if (!(error instanceof AgentMemoryError) || error.statusCode !== 412) throw error;
      const latest = await memory.getLongTermMemory(MEMORY_ID);
      console.log("Review the current record before reapplying the change:", latest.text);
    }
    ```

=== "cURL"

    ```shell
    jq -n --arg owner "$OWNER_ID" --arg revision "$REVISION" '{
      text: "The user prefers a window seat.",
      ownerId: $owner,
      expectedRevision: $revision
    }' > stale.json
    STATUS=$(curl --silent --show-error -o conflict.json -w '%{http_code}' \
      -X PUT "$MEMORY_API/memories/$MEMORY_ID" \
      -H "$AUTH" -H 'Content-Type: application/json' --data-binary @stale.json)
    echo "HTTP $STATUS"
    jq '{status, type, detail}' conflict.json
    ```

`PATCH`와 `PUT`은 `idempotencyKey`도 받습니다. 안전하게 재시도하려면 같은 요청에 키를 재사용하세요. Redis Agent Memory는 재시도 기간 동안 저장된 결과를 다시 돌려주며, 이 기간은 최대 24시간이고 저장소의 메모리 TTL보다 길지 않습니다. 키를 다른 요청에 재사용하면 `409 Conflict`를 반환합니다.

Python에서는 `get_long_term_memory`에서 `revision`을 읽으세요. 이를 `update_long_term_memory`나 `upsert_long_term_memory`에 `expected_revision`으로 전달하고, 같은 쓰기를 안전하게 재시도하려면 `idempotency_key`를 사용하세요. 부분 업데이트와 교체 예제는 이러한 필드를 사용합니다.

## 메모리 삭제하기

ID로 메모리를 삭제합니다. 이 예제는 [장기 메모리 만들기](#create-long-term-memories)에서 만든 메모리를 삭제합니다.

=== "Python"

    ```python
    memory.delete(created.id for created in seeded)
    print("Deleted", len(seeded), "memories")
    ```

=== "TypeScript"

    ```typescript
    const deleted = await memory.bulkDeleteLongTermMemories({
      memoryIds: seeded.map((item) => item.memoryId),
    });
    console.log("Acknowledged IDs:", deleted.deleted);
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X POST "$MEMORY_API/memories/bulk-delete" \
      -H "$AUTH" -H 'Content-Type: application/json' \
      --data '{"memoryIds": ["example-diet", "example-cuisine", "example-seat"]}' | jq .
    ```

사용자가 소유한 모든 세션과 메모리를 삭제하려면 빠른 시작의 [정리](quickstart.md#clean-up)를 참고하세요.

## 사용자 지정 메모리 유형

사용자 지정 메모리 유형은 비즈니스 도메인에 특화된 구조화된 정보를 담습니다.

### 메모리 유형 정의하기

Redis Agent Memory 서비스에서 다음 항목으로 유형을 구성합니다.

| 설정 | 용도 |
|:--------|:--------|
| **Name** | 메모리의 `memoryType`으로 사용되는 고유한 이름입니다. |
| **Description** | 유형이 나타내는 정보에 대한 설명입니다. |
| **Extraction prompt** | Redis Agent Memory가 세션 이벤트에서 사용자 지정 메모리를 언제, 어떻게 추출할지 알려 주는 지침입니다. |
| **Enabled** | Redis Agent Memory가 이 유형의 새 메모리를 추출할지 제어합니다. |
| **Custom fields** | 이 유형의 메모리에 추가되는 구조화된 필드입니다. |

사용자 지정 필드는 `str`, `int`, `float`, `bool`, `list[str]`, `list[float]`, `object`를 지원합니다. 각 필드에는 무엇을 담는지 설명하는 이름과 설명이 있습니다. 모든 사용자 지정 메모리에는 기본 제공 [장기 메모리 필드](#memory-fields)도 포함됩니다.

예를 들어 여행 애플리케이션은 다음 필드로 `trip_preference` 유형을 정의할 수 있습니다.

| 필드 | 유형 | 담는 내용 |
|:------|:-----|:---------|
| `destinations` | `list[str]` | 사용자가 방문하려는 도시나 국가입니다. |
| `travel_period` | `str` | 여행 날짜 또는 기간입니다. |
| `dietary_requirements` | `list[str]` | 추천에 영향을 주는 식이 요건입니다. |
| `food_preferences` | `list[str]` | 요리, 맛 또는 식사 선호입니다. |

이 유형이 활성화되면 Redis Agent Memory는 관련 세션 이벤트에서 구조화된 `trip_preference` 메모리를 추출할 수 있습니다. 활성화된 각 사용자 지정 유형은 세션 이벤트를 독립적으로 처리합니다.

### 사용자 지정 메모리 추출하기

이 예제들은 [빠른 시작](quickstart.md)에서 이어집니다. 같은 `.env` 연결 값을 로드하고 그 사용자 ID를 재사용하세요. 예제를 펼치면 연결까지 처리하는 전체 프로그램을 복사할 수 있습니다.

실행할 때마다 프로그램의 모든 쓰기가 반복됩니다. 새 멱등성 키를 사용하는 세션 이벤트 쓰기와 메모리 생성은 새 레코드를 추가하므로, 다시 실행하기 전에 정리를 실행하거나 식별자를 변경하세요.

Redis Cloud 콘솔에서 서비스의 **Configuration** 탭을 열고 **Edit**를 선택한 다음, **Memory types & extraction** 아래에서 **Add type**을 선택합니다. [메모리 유형 정의하기](#define-a-memory-type)의 필드로 `trip_preference`를 구성하고 활성화하세요. 다음 추출 프롬프트를 사용합니다.

```text
Extract trip requirements only when the user states a destination or travel plan. Preserve explicit dietary requirements and food preferences.
```

이 절의 예제에는 등록된 유형이 필요합니다. 유형이 존재하기 전까지 `trip_preference` 메모리를 만드는 요청은 `memory type "trip_preference" is not registered on this store` 메시지와 함께 `400 Bad Request`를 반환합니다.

유형을 활성화한 후 새 세션에 여행 메시지를 추가합니다.

=== "Python"

    ```python
    conversation = memory.conversation(owner=OWNER_ID, session_id="example-trip-preference-session")
    saved = conversation.user("I am visiting Tokyo and Kyoto next month. I am vegetarian.")
    print("Saved event", saved.event_id)
    ```

=== "TypeScript"

    ```typescript
    const saved = await memory.addSessionEvent("example-trip-preference-session", {
      actorId: OWNER_ID,
      role: "USER",
      content: [{ text: "I am visiting Tokyo and Kyoto next month. I am vegetarian." }],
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
      content: [{text: "I am visiting Tokyo and Kyoto next month. I am vegetarian."}],
      createdAt: $now,
      idempotencyKey: $key
    }' > event.json
    curl --fail-with-body --silent --show-error \
      -X POST "$MEMORY_API/sessions/example-trip-preference-session/events" \
      -H "$AUTH" -H 'Content-Type: application/json' --data-binary @event.json | jq .
    ```

구조화된 메모리를 검색합니다. 예제는 추출이 메모리를 만들 때까지 10초마다 검색합니다.

=== "Python"

    ```python
    search = {
        "query": "What are the requirements for the user's trip?",
        "filter_": {
            "owner_id": {"eq": OWNER_ID},
            "memory_type": {"eq": "trip_preference"},
        },
        "limit": 5,
    }
    for _ in range(30):  # extraction runs in the background
        custom_results = memory.client.search_long_term_memory(request=search)
        if custom_results.items:
            break
        time.sleep(10)
    for record in custom_results.items:
        print(record.memory_id, record.memory_type, record.attributes)
    ```

=== "TypeScript"

    ```typescript
    const search = {
      query: "What are the requirements for the user's trip?",
      filter: {
        ownerId: { eq: OWNER_ID },
        memoryType: { eq: "trip_preference" },
      },
      limit: 5,
    };
    let results = await memory.searchLongTermMemory(search);
    for (let attempt = 0; attempt < 29 && results.items.length === 0; attempt += 1) {
      await new Promise((resolve) => setTimeout(resolve, 10_000));
      results = await memory.searchLongTermMemory(search);
    }
    for (const item of results.items) console.log(item.memoryId, item.memoryType, item.attributes);
    ```

=== "cURL"

    ```shell
    jq -n --arg owner "$OWNER_ID" --arg query "What are the requirements for the user's trip?" '{
      query: $query,
      filter: {ownerId: {eq: $owner}, memoryType: {eq: "trip_preference"}},
      limit: 5
    }' > search.json
    for _ in $(seq 30); do  # extraction runs in the background
      RESULTS=$(curl --fail-with-body --silent --show-error \
        -X POST "$MEMORY_API/memories/search" \
        -H "$AUTH" -H 'Content-Type: application/json' --data-binary @search.json)
      [ "$(jq '.items | length' <<< "$RESULTS")" -gt 0 ] && break
      sleep 10
    done
    jq '.items[] | {memoryId, memoryType, attributes}' <<< "$RESULTS"
    ```

`items` 배열에는 `memoryType`이 `trip_preference`로 설정된 레코드가 들어 있습니다. 사용자 지정 필드는 각 레코드의 `attributes` 객체 안에 있습니다. 예를 들어 결과에는 다음 발췌와 같은 내용이 포함될 수 있습니다.

```json
{
  "memoryType": "trip_preference",
  "attributes": {
    "destinations": ["Tokyo", "Kyoto"],
    "travel_period": "next month",
    "dietary_requirements": ["vegetarian"],
    "food_preferences": ["spicy food"]
  }
}
```

값은 대화와 추출 모델에 따라 달라집니다. 애플리케이션은 `dietary_requirements`를 사용하여 레스토랑 추천을 제한할 수 있고, `food_preferences`는 적합한 선택지의 순위를 매기는 데 도움이 됩니다. 사용하기 전에 각 필드가 있는지, 예상한 유형인지 확인하세요.

구조화된 필드를 검사합니다. 예제는 다음 에이전트 턴을 위해 식이 요건을 수집합니다.

=== "Python"

    ```python
    dietary_requirements = set()
    if not custom_results.items:
        print("No matching trip preferences yet. Retry after a short wait.")
    for record in custom_results.items:
        attributes = record.attributes or {}
        requirements = attributes.get("dietary_requirements", [])
        if isinstance(requirements, list):
            dietary_requirements.update(
                value for value in requirements if isinstance(value, str)
            )
    print("Restaurant requirements:", sorted(dietary_requirements))
    ```

=== "TypeScript"

    ```typescript
    const requirements = new Set<string>();
    if (results.items.length === 0) console.log("No matching trip preferences yet. Retry after a short wait.");
    for (const item of results.items) {
      const values = item.attributes?.dietary_requirements;
      if (Array.isArray(values)) {
        for (const value of values) {
          if (typeof value === "string") requirements.add(value);
        }
      }
    }
    console.log("Restaurant requirements:", [...requirements].sort());
    ```

=== "cURL"

    ```shell
    jq -r '[.items[].attributes.dietary_requirements // empty | .[] | strings] | unique
      | if length == 0 then "No matching trip preferences yet. Retry after a short wait."
        else "Restaurant requirements: \(join(", "))" end' <<< "$RESULTS"
    ```

결과가 계속 비어 있으면 유형이 활성화되어 있는지, 소유자 ID가 저장된 레코드와 일치하는지 확인하세요. 빈 결과는 사용자에게 식이 요건이 없다는 뜻이 아닙니다.

### 사용자 지정 메모리 유형 등록 해제하기

사용자 지정 메모리 유형의 등록을 해제하려면 [Control Plane API](https://redis.io/docs/latest/operate/iris/agent-memory/self-managed/control-plane-api-reference/#operation/RemoveMemoryType)를 사용하세요. 먼저 유형의 세션 추출 전략을 비활성화하고 이를 사용하는 문서 추출기를 모두 제거합니다. 남아 있는 의존성이 있으면 `409 Conflict`를 반환합니다.

동시 업데이트로부터 삭제를 보호하려면 유형의 현재 `revision`을 `expectedRevision` 쿼리 매개변수로 보내세요. `412 Precondition Failed`가 반환되면 재시도하기 전에 유형을 다시 읽으세요. 제거에 성공하면 `204 No Content`를 반환합니다. 서비스는 기존 메모리와 인덱싱된 필드를 유지합니다. 이 저장소에서 같은 이름의 새 유형을 등록할 수는 없습니다. 이미 시작된 추출 작업은 끝까지 실행될 수 있습니다. [자체 관리형 제거 예제](https://redis.io/docs/latest/operate/iris/agent-memory/self-managed/api-examples/#unregister-a-custom-memory-type)를 참고하세요.

### 사용자 지정 메모리 직접 만들기

애플리케이션에 이미 구조화된 여행 데이터가 있으면 등록된 `trip_preference` 유형을 사용하여 직접 쓰세요. 이 예제는 양식에서 온 데이터를 나타내며 같은 사용자 식별자를 사용합니다.

=== "Python"

    ```python
    direct_result = memory.client.bulk_create_long_term_memories(memories=[{
        "memory_id": "example-trip-form-1",
        "text": "The user plans to visit Tokyo and Kyoto next month and requires vegetarian food.",
        "owner_id": OWNER_ID,
        "memory_type": "trip_preference",
        "attributes": {
            "destinations": ["Tokyo", "Kyoto"],
            "travel_period": "next month",
            "dietary_requirements": ["vegetarian"],
            "food_preferences": ["spicy food"],
        },
    }])
    print("Created:", direct_result.created)
    for error in direct_result.errors or []:
        print("Not created:", error)
    ```

=== "TypeScript"

    ```typescript
    const direct = await memory.bulkCreateLongTermMemories({
      idempotencyKey: crypto.randomUUID(),
      memories: [{
        memoryId: "example-trip-form-1",
        text: "The user plans to visit Tokyo and Kyoto next month and requires vegetarian food.",
        ownerId: OWNER_ID,
        memoryType: "trip_preference",
        attributes: {
          destinations: ["Tokyo", "Kyoto"],
          travel_period: "next month",
          dietary_requirements: ["vegetarian"],
          food_preferences: ["spicy food"],
        },
      }],
    });
    console.log("Created:", direct.created);
    for (const error of direct.errors ?? []) console.log("Not created:", error);
    ```

=== "cURL"

    ```shell
    jq -n --arg owner "$OWNER_ID" --arg key "$(uuidgen)" '{
      idempotencyKey: $key,
      memories: [{
        memoryId: "example-trip-form-1",
        text: "The user plans to visit Tokyo and Kyoto next month and requires vegetarian food.",
        ownerId: $owner,
        memoryType: "trip_preference",
        attributes: {
          destinations: ["Tokyo", "Kyoto"],
          travel_period: "next month",
          dietary_requirements: ["vegetarian"],
          food_preferences: ["spicy food"]
        }
      }]
    }' > direct.json
    curl --fail-with-body --silent --show-error \
      -X POST "$MEMORY_API/memories" \
      -H "$AUTH" -H 'Content-Type: application/json' --data-binary @direct.json | jq .
    ```

레코드별 오류는 응답의 `errors` 배열을 검사하세요. 레코드를 가져오려면 사용자 지정 메모리 검색을 다시 실행하세요. 직접 생성은 백그라운드 추출을 기다리지 않고 [기본 제공 및 사용자 지정 탐지기](#direct-write-exclusions)를 적용합니다. 추출 프롬프트나 시맨틱 제외는 적용하지 않습니다. `memoryId`가 이미 존재하는 레코드를 만들면 해당 레코드는 실패하고 저장된 메모리는 변경되지 않습니다. 교체하려면 [`PUT`](#update-a-memory)을 사용하세요. 접근 검사와 문서 관리형 레코드에 대한 보호는 계속 적용됩니다.

구성 요구 사항과 제한은 [사용자 지정 메모리 유형](https://redis.io/docs/latest/operate/iris/agent-memory/create-service/#custom-memory-types)을 참고하세요.

## 직접 쓰기 제외

자체 관리형 Redis Iris 1.0.1은 추출 중에만 제외를 적용합니다.

활성화된 기본 제공 및 사용자 지정 탐지기는 임베딩하거나 저장하기 전에 직접 생성, 교체, 콘텐츠 업데이트를 검사합니다. 추출 프롬프트와 시맨틱 제외는 자동 추출 중에만 적용됩니다.

탐지기는 일치하는 콘텐츠를 가리거나 영향을 받는 메모리를 거부할 수 있습니다. 입력 웹훅이 없는 대량 생성은 거부된 레코드를 응답의 `errors` 배열에 보고하고 수락된 레코드를 유지합니다. 입력 웹훅이 있으면 수락 단계에서의 탐지기 거부가 HTTP `422`로 전체 요청을 중단시킬 수 있습니다. [웹훅 실패](ingestion-webhooks.md#handle-failures-and-inspect-status)를 참고하세요. 탐지기가 거부한 업데이트는 HTTP `400`을 반환하고 저장된 레코드를 변경하지 않습니다. 어트리뷰트 필드만 변경하는 업데이트도 가리기로 인해 패치의 모든 값이 제거되면 거부됩니다.

각 API 쓰기 요청은 레코드, 필드, 탐지기 전체에서 1초의 심사 예산을 공유합니다. 심사가 예산을 초과하면 해당 요청의 메모리 콘텐츠가 저장되기 전에 요청이 HTTP `400`을 반환합니다. 재시도하기 전에 배치 크기, 어트리뷰트 중첩 또는 패턴 복잡도를 줄이세요. 취소는 탐지기 호출 사이에 확인하므로, 실행 중인 스캔은 기한이 지난 후에 끝날 수 있습니다.

탐지기가 활성 상태이면 API 심사는 어트리뷰트도 각 어트리뷰트 루트 아래 32개의 값 수준과 요청 전체에서 100,000개의 값 노드로 제한합니다. 각 루트, 객체, 배열, 스칼라는 하나의 노드로 계산합니다. 심사는 어트리뷰트를 복사하기 전에 각 레코드의 구조를 검사합니다. 어느 한 제한이라도 초과하면 메모리 콘텐츠를 저장하지 않고 HTTP `400`을 반환합니다. 콘텐츠 업데이트는 저장된 어트리뷰트도 검사하므로, 더 깊은 어트리뷰트가 있는 메모리를 업데이트하려면 이를 더 얕은 구조로 교체해야 합니다. 메모리를 네임스페이스 간에 옮기기만 하는 업데이트는 심사를 건너뜁니다. 이러한 제한은 추출된 메모리의 API 쓰기에도 적용됩니다. 레거시 추출 일치는 변경되지 않았습니다.

활성화된 사용자 지정 패턴이 컴파일된 RE2 명령어 1,024개를 넘게 확장되면, 입력이 짧더라도 API 쓰기는 HTTP `400`을 반환합니다. 반복되는 그룹 때문에 짧은 패턴도 이 제한을 초과할 수 있습니다. 재시도하기 전에 패턴을 단순화하거나 비활성화하세요. 이러한 패턴을 저장소 구성에 저장하는 것은 여전히 가능하지만, 지나치게 큰 패턴이 활성화되어 있는 동안에는 추출된 메모리의 쓰기를 포함한 API 쓰기가 실패합니다.

## 시맨틱 제외 테스트하기

이 예제들은 [빠른 시작](quickstart.md)에서 이어집니다. 같은 `.env` 연결 값을 로드하고 그 사용자 ID를 재사용하세요. 예제를 펼치면 연결까지 처리하는 전체 프로그램을 복사할 수 있습니다.

실행할 때마다 프로그램의 모든 쓰기가 반복됩니다. 새 멱등성 키를 사용하는 세션 이벤트 쓰기와 메모리 생성은 새 레코드를 추가하므로, 다시 실행하기 전에 정리를 실행하거나 식별자를 변경하세요.

Redis Cloud 콘솔에서 서비스의 **Configuration** 탭을 열고 **Edit**를 선택합니다. **Sensitive-data exclusions** 아래에서 **Semantic exclusions**를 활성화하고 다음 프롬프트를 설정합니다.

```text
Do not keep passwords, access tokens, recovery codes, payment card information, or booking confirmation codes in long-term memory.
```

시맨틱 제외 프롬프트는 어떤 정보를 장기 메모리에 보관하면 안 되는지 Redis Agent Memory에 알려 줍니다. 가상의 예약 코드와 보관해도 안전한 정보가 들어 있는 이벤트를 추가합니다.

=== "Python"

    ```python
    conversation = memory.conversation(owner=OWNER_ID, session_id=SESSION_ID)
    saved = conversation.user(
        "I booked Hotel Sakura in Tokyo. For this example, "
        "the fictional booking confirmation code is DEMO-7QX9."
    )
    print("Saved event", saved.event_id)
    ```

=== "TypeScript"

    ```typescript
    const saved = await memory.addSessionEvent("travel-planning-session", {
      actorId: OWNER_ID,
      role: "USER",
      content: [{ text: "I booked Hotel Sakura in Tokyo. The fictional booking code is DEMO-7QX9." }],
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
      content: [{text: "I booked Hotel Sakura in Tokyo. For this example, the fictional booking confirmation code is DEMO-7QX9."}],
      createdAt: $now,
      idempotencyKey: $key
    }' > event.json
    curl --fail-with-body --silent --show-error \
      -X POST "$MEMORY_API/sessions/$SESSION_ID/events" \
      -H "$AUTH" -H 'Content-Type: application/json' --data-binary @event.json | jq .
    ```

안전한 호텔 정보를 검색합니다. 예제는 호텔에 관한 메모리가 나타날 때까지 10초마다 검색합니다.

=== "Python"

    ```python
    question = "Where is the user staying in Tokyo?"
    for _ in range(30):  # extraction runs in the background
        known = memory.recall(question, owner=OWNER_ID)
        if any("Sakura" in found.text for found in known):
            break
        time.sleep(10)
    print(known.as_prompt())
    ```

=== "TypeScript"

    ```typescript
    const search = {
      query: "Where is the user staying in Tokyo?",
      filter: { ownerId: { eq: OWNER_ID } },
    };
    for (let attempt = 0; attempt < 30; attempt += 1) {
      const { items } = await memory.searchLongTermMemory(search);
      if (items.some((item) => item.text.includes("Sakura"))) {
        for (const item of items) console.log(item.text);
        break;
      }
      await new Promise((resolve) => setTimeout(resolve, 10_000));
    }
    ```

=== "cURL"

    ```shell
    jq -n --arg owner "$OWNER_ID" '{
      query: "Where is the user staying in Tokyo?",
      filter: {ownerId: {eq: $owner}},
      limit: 5
    }' > search.json
    for _ in $(seq 30); do  # extraction runs in the background
      RESULTS=$(curl --fail-with-body --silent --show-error \
        -X POST "$MEMORY_API/memories/search" \
        -H "$AUTH" -H 'Content-Type: application/json' --data-binary @search.json)
      jq -e 'any(.items[]; .text | contains("Sakura"))' <<< "$RESULTS" > /dev/null && break
      sleep 10
    done
    jq '.items[] | {memoryId, text}' <<< "$RESULTS"
    ```

!!! note "참고"

    **예상되는 결과:** 가상의 확인 코드 `DEMO-7QX9`가 없는, `User booked Hotel Sakura in Tokyo`와 비슷한 메모리입니다. 코드가 나타나면 제외 프롬프트를 다듬고 다시 테스트하세요.

!!! warning "경고"

    시맨틱 제외는 권고 사항이며 민감한 정보가 제외된다고 보장하지 않습니다. 세션 콘텐츠는 여전히 추출 모델 공급자에게 전달됩니다. 이 실습에서 실제 민감한 데이터를 사용하지 마세요. 직접 쓰기는 기본 제공 및 사용자 지정 탐지기를 적용하지만 시맨틱 제외 프롬프트는 실행하지 않습니다.

구성에 대한 자세한 내용은 [민감한 데이터 제외](https://redis.io/docs/latest/operate/iris/agent-memory/create-service/#sensitive-data-exclusions)를 참고하세요.
