<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/mcp/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# MCP로 연결하기

MCP 클라이언트를 Redis Agent Memory 저장소에 연결하여 장기 메모리를 검색하고, 정리하고, 수집합니다.

모든 Redis Agent Memory 저장소는 [Model Context Protocol](https://modelcontextprotocol.io)(MCP) 엔드포인트를 제공합니다. MCP 클라이언트를 연결하면 에이전트가 API 호출을 작성하지 않고도 장기 메모리를 검색하고 정리하며, 추출할 문서를 제출할 수 있습니다.

MCP 도구는 장기 메모리와 문서 수집을 다룹니다. 세션 메모리는 대화를 소유한 애플리케이션이 이벤트를 쓰므로 노출되지 않습니다. 세션에는 [SDK 또는 REST API](sessions/index.md)를 사용하세요.

## 시작하기 전에

데이터 플레인 엔드포인트, 저장소 ID, 저장소에 대한 쓰기 접근 권한이 있는 API 키를 준비합니다. MCP 엔드포인트는 검색을 포함한 모든 도구에 쓰기 접근 권한을 요구합니다. [연결 값 저장하기](quickstart.md#connect-to-the-service)에 나온 대로 `IRIS_AGENT_MEMORY_*` 변수를 저장하고 로드하세요.

Python 클라이언트에는 Python 3.10 이상을 사용하고 다음 의존성을 설치하세요.

**Python**

```bash
python -m pip install mcp==2.3.0 httpx2==2.13.1
```

TypeScript의 경우 `npx tsx`로 전체 `.mts` 예제를 실행하세요. 이 예제는 내장 `fetch` API를 사용합니다.

**cURL**

```bash
curl --version
jq --version
```

## 연결 구성하기

Streamable HTTP와 사용자 지정 요청 헤더를 지원하는 클라이언트를 사용하세요.

| 설정 | 값 |
|:--------|:------|
| 전송 방식 | Streamable HTTP |
| 엔드포인트 | `<data-plane-base-url>/iris/data/v1/agent-memory/stores/<store-id>/mcp` |
| 요청 헤더 | `Authorization: Bearer <api-key>` |

서버는 상태 비저장이며 JSON 응답을 반환하므로, 클라이언트가 호출 사이에 MCP 세션을 열어 둘 필요가 없습니다. 클라이언트 런타임에서 엔드포인트에 접근할 수 있어야 합니다. 호스팅된 클라이언트에는 공급자 쪽에서 접근할 수 있는 HTTPS 엔드포인트가 필요합니다. API 키는 연결 설정에 보관하고 에이전트 지침에는 넣지 마세요.

소유권을 적용하는 자체 관리형 배포에서는 [인증](https://redis.io/docs/latest/operate/iris/agent-memory/self-managed/authentication/)에 설명된 대로 위임된 토큰이나 사용자에게 바인딩된 토큰을 사용하세요. 도구는 REST API와 같은 소유권 규칙을 적용합니다.

## 도구 사용하기

입력 스키마를 얻으려면 초기화된 연결에서 `tools/list`를 호출하세요. 도구 인수는 REST API의 `camelCase` 필드가 아니라 `owner_id`, `namespace_id`와 같은 `snake_case` 이름을 사용합니다.

| 도구 | 용도 |
|:-----|:----------|
| `search_long_term_memory` | `text`로 검색하거나 `owner_id`, `namespace_id`, `session_id`, `memory_type`, `topics`로 필터링합니다. 텍스트 결과는 유사도로 순위가 매겨지고, 필터만 사용한 결과는 `createdAt` 또는 `updatedAt`으로 정렬할 수 있습니다. |
| `create_long_term_memories` | 새 메모리를 1~100개 저장합니다. 각 메모리에는 클라이언트가 제공하는 `id`와 필수 `owner_id`가 있습니다. 이미 있는 ID는 `errors`에 보고되고 변경되지 않습니다. |
| `edit_long_term_memory` | 메모리 하나에서 제공한 필드만 변경합니다. `text`를 변경하면 메모리가 다시 임베딩됩니다. |
| `upsert_long_term_memory` | 사용자 지정 `attributes`를 포함하여 메모리 하나를 만들거나 완전히 교체합니다. 생략한 선택적 필드는 기본값으로 재설정됩니다. |
| `delete_long_term_memories` | ID로 메모리를 1~100개 삭제합니다. |
| `create_document_ingestion` | 활성화된 추출기로 [MemoryETL](memory-etl.md) 추출을 수행하도록 base64로 인코딩된 `text/plain` 또는 `text/markdown` 문서 하나를 제출합니다. |
| `get_document_ingestion` | 수집의 처리 진행 상황과 소스 정리를 확인합니다. |
| `list_document_ingestion_outputs` | 수집이 생성한 메모리 ID를 페이지 단위로 조회합니다. |
| `list_memory_sources`, `list_memory_source_evidence`, `list_source_memories` | 메모리를 소스와 근거까지 추적하거나, 소스에 연결된 메모리를 나열합니다. |

`edit_long_term_memory`와 `upsert_long_term_memory`는 `expected_revision`을 받아 메모리의 `revision`이 최신일 때만 변경 사항을 적용합니다. 쓰기 도구는 `idempotency_key`를 받으므로, 재시도하면 두 번 쓰는 대신 원래 결과가 재생됩니다.

시맨틱 결과에는 0과 1 사이의 `score`가 포함될 수 있습니다. 예를 들어 `"score": 0.87`은 `"score": 0.63`보다 유사도가 높음을 나타냅니다. 필터만 사용한 결과에는 이 값이 생략됩니다.

키워드 순위와 벡터 순위를 결합하려면 `text`와 함께 `hybrid: true`를 설정하세요. 결과에 `hybrid_score`가 포함됩니다. 하이브리드 요청에서는 `similarity_threshold`를 생략하세요. 지원되지 않는 데이터베이스는 도구 오류 `hybrid_search_unsupported`를 반환합니다. 쿼리 제한과 재시도 동작은 [키워드 검색과 시맨틱 검색 결합하기](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/long-term-memory/#combine-keyword-and-semantic-search)를 참고하세요.

반환된 메모리의 만료를 갱신하려면 `refresh_ttl: true`로 `search_long_term_memory`를 호출하세요. 문서로 관리되는 메모리는 자체 만료를 유지합니다. 저장소 쓰기 권한이 있는 자격 증명을 사용하세요. 만료 규칙은 [검색 시 메모리 만료 갱신하기](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/long-term-memory/#refresh-memory-expiry-on-retrieval)를 참고하세요.

## 클라이언트 연결하기

이 클라이언트는 연결하고, 도구를 나열하고, 메모리를 만들고, 검색한 다음 삭제합니다.

전체 프로그램을 복사하여 `mcp_client.py` 또는 `mcp_client.sh`로 저장하세요. 내보낸 연결 값을 사용하여 `python mcp_client.py` 또는 `bash mcp_client.sh`를 실행합니다.

=== "Python"

    ```python
    import asyncio
    import json
    import os
    from uuid import uuid4

    import httpx2
    from mcp import Client
    from mcp.client.streamable_http import streamable_http_client

    OWNER_ID = "mcp-quickstart-user"

    def read_result(result):
        if result.is_error:
            raise RuntimeError(f"Agent Memory tool failed: {result.content}")
        if result.structured_content is not None:
            return result.structured_content
        return json.loads(next(block.text for block in result.content if block.type == "text"))

    async def main():
        url = (
            f"{os.environ['IRIS_AGENT_MEMORY_URL'].rstrip('/')}"
            f"/iris/data/v1/agent-memory/stores/{os.environ['IRIS_AGENT_MEMORY_STORE_ID']}/mcp"
        )
        memory_id = f"mcp-example-{uuid4().hex[:12]}"
        async with httpx2.AsyncClient(
            headers={"Authorization": f"Bearer {os.environ['IRIS_AGENT_MEMORY_API_KEY']}"}
        ) as http:
            async with Client(streamable_http_client(url, http_client=http)) as client:
                print("Tools:", [tool.name for tool in (await client.list_tools()).tools])

                created = await client.call_tool(
                    "create_long_term_memories",
                    {
                        "idempotency_key": str(uuid4()),
                        "memories": [
                            {
                                "id": memory_id,
                                "text": "The user prefers aisle seats on long flights.",
                                "owner_id": OWNER_ID,
                                "topics": ["travel"],
                            }
                        ],
                    },
                )
                print(json.dumps(read_result(created), indent=2))

                found = await client.call_tool(
                    "search_long_term_memory",
                    {"text": "Which seat does the user like?", "owner_id": OWNER_ID, "limit": 3},
                )
                print(json.dumps(read_result(found), indent=2))

                deleted = await client.call_tool(
                    "delete_long_term_memories", {"memory_ids": [memory_id]}
                )
                print(json.dumps(read_result(deleted), indent=2))

    asyncio.run(main())
    ```

=== "TypeScript"

    ```typescript
    const base = process.env.IRIS_AGENT_MEMORY_URL!.replace(/\/$/, "");
    const url = `${base}/iris/data/v1/agent-memory/stores/${process.env.IRIS_AGENT_MEMORY_STORE_ID}/mcp`;
    let protocolVersion = "2025-11-25";
    const ownerId = "mcp-quickstart-user";
    const memoryId = `mcp-example-${crypto.randomUUID().slice(0, 12)}`;

    async function post(message: object) {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.IRIS_AGENT_MEMORY_API_KEY}`,
          "Content-Type": "application/json",
          Accept: "application/json, text/event-stream",
          "MCP-Protocol-Version": protocolVersion,
        },
        body: JSON.stringify({ jsonrpc: "2.0", ...message }),
      });
      if (!response.ok) throw new Error(`MCP request failed: ${response.status} ${await response.text()}`);
      return response;
    }

    async function rpc(id: number, method: string, params: object) {
      const reply = await (await post({ id, method, params })).json();
      if (reply.error) throw new Error(reply.error.message);
      if (!reply.result) throw new Error("MCP response has no result.");
      return reply.result;
    }

    async function callTool(id: number, name: string, args: object) {
      const result = await rpc(id, "tools/call", { name, arguments: args });
      if (result.isError) throw new Error(JSON.stringify(result.content));
      return result.structuredContent ?? JSON.parse(result.content.find((item: { type: string }) => item.type === "text").text);
    }

    const initialized = await rpc(1, "initialize", {
      protocolVersion,
      capabilities: {},
      clientInfo: { name: "agent-memory-typescript-example", version: "1.0.0" },
    });
    protocolVersion = initialized.protocolVersion;
    await post({ method: "notifications/initialized" });
    console.log("Tools:", (await rpc(2, "tools/list", {})).tools.map((tool: { name: string }) => tool.name));

    console.log(await callTool(3, "create_long_term_memories", {
      idempotency_key: crypto.randomUUID(),
      memories: [{
        id: memoryId,
        text: "The user prefers aisle seats on long flights.",
        owner_id: ownerId,
        topics: ["travel"],
      }],
    }));
    console.log(await callTool(4, "search_long_term_memory", {
      text: "Which seat does the user like?",
      owner_id: ownerId,
      limit: 3,
    }));
    console.log(await callTool(5, "delete_long_term_memories", { memory_ids: [memoryId] }));
    ```

=== "cURL"

    ```shell
    set -euo pipefail
    MCP_URL="${IRIS_AGENT_MEMORY_URL%/}/iris/data/v1/agent-memory/stores/$IRIS_AGENT_MEMORY_STORE_ID/mcp"
    PROTOCOL_VERSION=2025-11-25
    OWNER_ID=mcp-quickstart-user
    MEMORY_ID="mcp-example-$(openssl rand -hex 6)"

    post() {
      curl --fail-with-body --silent --show-error "$MCP_URL" \
        -H "Authorization: Bearer $IRIS_AGENT_MEMORY_API_KEY" \
        -H 'Content-Type: application/json' \
        -H 'Accept: application/json, text/event-stream' \
        -H "MCP-Protocol-Version: $PROTOCOL_VERSION" \
        --data-binary "$1"
    }

    rpc() {
      local request response
      request=$(jq -n --arg method "$1" --argjson params "$2" --argjson id "$3" \
        '{jsonrpc: "2.0", id: $id, method: $method, params: $params}') || return $?
      response=$(post "$request") || return $?
      jq -e '
        if .error then error("MCP request failed: " + .error.message)
        elif .result.isError then error("Agent Memory tool failed: " + (.result.content | tostring))
        elif has("result") | not then error("MCP response has no result")
        else .result end
      ' <<< "$response"
    }

    read_result() {
      jq -e '.structuredContent // ([.content[] | select(.type == "text")][0].text | fromjson)'
    }

    INITIALIZED=$(rpc initialize '{
      "protocolVersion": "2025-11-25",
      "capabilities": {},
      "clientInfo": {"name": "agent-memory-curl-example", "version": "1.0.0"}
    }' 1)
    PROTOCOL_VERSION=$(jq -er '.protocolVersion' <<< "$INITIALIZED")
    post '{"jsonrpc":"2.0","method":"notifications/initialized"}' > /dev/null
    rpc tools/list '{}' 2 | jq -r '.tools[].name'

    rpc tools/call "$(jq -n --arg id "$MEMORY_ID" --arg owner "$OWNER_ID" --arg key "$(uuidgen)" '{
      name: "create_long_term_memories",
      arguments: {idempotency_key: $key, memories: [{
        id: $id, text: "The user prefers aisle seats on long flights.",
        owner_id: $owner, topics: ["travel"]
      }]}
    }')" 3 | read_result

    rpc tools/call "$(jq -n --arg owner "$OWNER_ID" '{
      name: "search_long_term_memory",
      arguments: {text: "Which seat does the user like?", owner_id: $owner, limit: 3}
    }')" 4 | read_result

    rpc tools/call "$(jq -n --arg id "$MEMORY_ID" '{
      name: "delete_long_term_memories", arguments: {memory_ids: [$id]}
    }')" 5 | read_result
    ```

도구 이름에 이어 생성된 메모리 ID, 그 메모리가 담긴 검색 결과, 삭제된 메모리 ID가 표시됩니다. 요청 오류나 도구 오류가 발생하면 프로그램이 오류와 함께 중지됩니다.

## 연결 문제 해결하기

- 연결에 실패하면 전체 엔드포인트, 네트워크 접근 가능성, API 키를 확인하세요. `403`은 키에 저장소에 대한 쓰기 접근 권한이 없다는 뜻입니다.
- 도구 결과에 `isError`가 설정되어 있으면 결과를 사용하기 전에 콘텐츠를 읽으세요. 연결 실패와 전송 실패는 별도로 발생합니다.
- 검색이 새 메모리에 대해 아무것도 반환하지 않으면 `owner_id`와 다른 필터를 확인하세요. 추출로 만들어진 메모리는 백그라운드 처리 후에만 나타납니다.

키나 비공개 콘텐츠를 로그에 남기지 않으면서 진단 세부 정보를 보관하세요.
