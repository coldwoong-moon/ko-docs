<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/agent-playbooks/mcp/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# MCP로 연결하기

MCP 클라이언트를 연결하고, 게시된 지식을 발견하고, 스킬 지침과 파일을 로드합니다.

Streamable HTTP MCP 클라이언트를 연결하여 게시된 FAQ와 스킬 콘텐츠를 검색합니다. Redis Agent Playbooks는 세 가지 도구와 표준 스킬 리소스를 노출합니다. 모델 턴 전에 컨텍스트를 검색하는 프레임워크 예제는 [에이전트와 통합하기](agent-integration.md)를 참고하세요.

## 시작하기 전에

데이터 플레인 엔드포인트, 플레이북 식별자, `read` 권한이 있는 API 키를 준비합니다. [플레이북에 연결하기](quickstart.md#connect-to-the-playbook)에 나온 대로 `IRIS_AGENT_PLAYBOOKS_*` 변수를 저장하고 로드하세요.

발견을 테스트하려면 샘플 [FAQ](quickstart.md) 또는 [스킬](manage-skills.md)을 게시하세요. 기본 클라이언트는 모델 공급자 키를 사용하지 않습니다.

Python 클라이언트에는 Python 3.10 이상을 사용하고 다음 의존성을 설치하세요.

**Python**

```bash
python -m pip install mcp==2.3.0 httpx2==2.13.1
```

**HTTP**

```bash
curl --version
jq --version
```

## 연결 구성하기

Streamable HTTP와 사용자 지정 요청 헤더를 지원하는 클라이언트를 사용하세요.

| 설정 | 값 |
|:--------|:------|
| 전송 방식 | Streamable HTTP |
| 엔드포인트 | `<data-plane-base-url>/iris/data/v1/agent-playbooks/playbooks/<playbook-id>/mcp` |
| 요청 헤더 | `Authorization: Bearer <reader-api-key>` |

클라이언트 런타임에서 엔드포인트에 접근할 수 있어야 합니다. 호스팅된 클라이언트에는 공급자 쪽에서 접근할 수 있는 HTTPS 엔드포인트가 필요하며, 로컬 주소는 같은 호스트의 클라이언트에서 동작합니다. 플레이북 키는 연결 설정에 보관하고 에이전트 지침에는 넣지 마세요.

## 도구 사용하기

입력 스키마를 얻으려면 초기화된 연결에서 `tools/list`를 호출하세요. MCP 도구 인수의 이름은 일부 HTTP 요청 필드와 다릅니다.

| 도구 | 입력 | 결과 |
|:-----|:------|:-------|
| `discover_entries` | 필수 `query`, 선택적 `filter`, `pinned_entries`, `limit`. 각 고정 항목은 `entry_id`와 `entry_key` 중 정확히 하나를 사용합니다. | 식별자와 버전을 포함한 게시된 FAQ 답변과 스킬 미리 보기. |
| `load_skill` | 선택한 스킬의 `entry_id`와 `version`. | 전체 지침과 리소스 설명자. |
| `fetch_resource` | 반환된 리소스 `uri`. | 파일 콘텐츠, 미디어 타입, 다이제스트. |

![발견은 FAQ 답변과 스킬 미리 보기를 반환합니다. 선택한 스킬을 로드하면 지침이 컨텍스트에 추가됩니다. 리소스를 가져오면 작업에 필요한 파일만 추가됩니다.](../../../../../../redis/img/ai_context-engine_agent-playbook-disclosure.svg)
{width="700"}

다음 순서로 도구를 사용하세요.

1. 작업에 필요한 지식을 발견합니다. 적용할 수 있는 FAQ 답변은 바로 사용합니다.
2. 스킬 미리 보기를 선택한 다음, 반환된 식별자와 버전을 함께 사용하여 지침을 로드합니다.
3. 지침이나 작업에 필요하면 반환된 URI를 사용하여 지원 파일을 가져옵니다.

선택 제어는 [발견](retrieval.md#discovery)을 참고하세요. 점진적 공개는 **스킬 콘텐츠**를 필요할 때 로드합니다. 이 세 가지 도구 정의는 연결에서 계속 사용할 수 있습니다.

## 클라이언트 연결하기

이 클라이언트는 연결하고, 도구를 나열하고, 환불 작업에 대한 발견 결과를 출력합니다. 스킬을 선택하고 지침과 파일을 로드하는 에이전트는 [프레임워크 예제](agent-integration.md)를 참고하세요.

전체 프로그램을 복사하여 `mcp_client.py` 또는 `mcp_client.sh`로 저장하세요. 내보낸 연결 값을 사용하여 `python mcp_client.py` 또는 `bash mcp_client.sh`를 실행합니다.

=== "Python"

    ```python
    import asyncio
    import json
    import os

    import httpx2
    from mcp import Client
    from mcp.client.streamable_http import streamable_http_client

    def read_result(result):
        if result.is_error:
            raise RuntimeError(f"Playbook tool failed: {result.content}")
        if result.structured_content is not None:
            return result.structured_content
        return json.loads(next(block.text for block in result.content if block.type == "text"))

    async def main():
        url = f"{os.environ['IRIS_AGENT_PLAYBOOKS_URL'].rstrip('/')}/iris/data/v1/agent-playbooks/playbooks/{os.environ['IRIS_AGENT_PLAYBOOKS_PLAYBOOK_ID']}/mcp"
        async with httpx2.AsyncClient(
            headers={"Authorization": f"Bearer {os.environ['IRIS_AGENT_PLAYBOOKS_API_KEY']}"}
        ) as http:
            async with Client(streamable_http_client(url, http_client=http)) as client:
                print("Tools:", [tool.name for tool in (await client.list_tools()).tools])
                result = await client.call_tool(
                    "discover_entries",
                    {
                        "query": "Draft a reply to a customer whose refund status shows Processing.",
                        "limit": 3,
                    },
                )
                print(json.dumps(read_result(result), indent=2))

    asyncio.run(main())
    ```

=== "cURL"

    ```shell
    set -euo pipefail
    MCP_URL="${IRIS_AGENT_PLAYBOOKS_URL%/}/iris/data/v1/agent-playbooks/playbooks/$IRIS_AGENT_PLAYBOOKS_PLAYBOOK_ID/mcp"
    PROTOCOL_VERSION=2025-11-25

    post() {
      curl --fail-with-body --silent --show-error "$MCP_URL" \
        -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" \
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
        elif .result.isError then error("Playbook tool failed: " + (.result.content | tostring))
        elif has("result") | not then error("MCP response has no result")
        else .result end
      ' <<< "$response"
    }

    INITIALIZED=$(rpc initialize '{
      "protocolVersion": "2025-11-25",
      "capabilities": {},
      "clientInfo": {"name": "playbook-curl-example", "version": "1.0.0"}
    }' 1)
    PROTOCOL_VERSION=$(jq -er '.protocolVersion' <<< "$INITIALIZED")
    case "$PROTOCOL_VERSION" in
      2025-11-25|2025-06-18|2025-03-26|2024-11-05) ;;
      *) printf 'Unsupported MCP protocol version: %s\n' "$PROTOCOL_VERSION" >&2; exit 1 ;;
    esac
    post '{"jsonrpc":"2.0","method":"notifications/initialized"}' > /dev/null
    rpc tools/list '{}' 2 | jq -r '.tools[].name'

    read_result() {
      jq -e '.structuredContent // ([.content[] | select(.type == "text")][0].text | fromjson)'
    }

    rpc tools/call '{
      "name": "discover_entries",
      "arguments": {
        "query": "Draft a reply to a customer whose refund status shows Processing.",
        "limit": 3
      }
    }' 3 | read_result
    ```

세 가지 도구 이름에 이어 발견 응답이 JSON으로 표시됩니다. 여기에는 일치하는 FAQ 답변과 스킬 미리 보기가 포함됩니다. 빈 `pinnedEntries`와 `discoveredEntries` 배열은 쿼리, 게시, 필터 또는 [미리 보기 예산](retrieval.md#limit-discovery-previews) 때문일 수 있습니다. 요청 오류나 도구 오류가 발생하면 프로그램이 오류와 함께 중지됩니다.

## 스킬 파일을 MCP 리소스로 읽기

클라이언트는 표준 MCP 리소스를 통해 게시된 스킬 파일을 읽을 수도 있습니다. 발견 또는 `load_skill`이 반환한 URI를 사용하세요.

| 메서드 | 요청 | 결과 |
|:-------|:--------|:-------|
| `resources/templates/list` | 초기화된 연결에서 리소스 템플릿을 나열합니다. | 스킬 목록이 아니라 게시된 스킬 파일의 템플릿. |
| `resources/read` | `uri`를 반환된 스킬 파일 URI로 설정합니다. | URI, 미디어 타입, 파일 콘텐츠가 있는 `contents` 배열. |

`text`가 있으면 읽으세요. 그렇지 않으면 `blob`을 base64로 디코딩하여 파일 바이트를 얻습니다. 빈 파일은 빈 blob을 사용할 수 있으므로 필드가 있는지 확인하세요. `fetch_resource` 도구도 같은 방식으로 구분하며 파일 다이제스트도 반환합니다. 표준 리소스 결과에는 다이제스트가 생략됩니다.

파일 읽기는 관리 키를 사용하더라도 현재 게시를 적용합니다. 발견과 읽기 사이에 게시가 변경되면 선택한 스킬을 다시 발견하고 다시 평가하세요. 도구를 노출하는 에이전트 프레임워크는 `fetch_resource`를 사용할 수 있습니다.

## 연결 문제 해결하기

- 연결에 실패하면 전체 엔드포인트, 네트워크 접근 가능성, 읽기 키를 확인하세요.
- 도구가 `isError`를 보고하면 콘텐츠를 사용하기 전에 오류를 검사하세요. 연결 실패와 전송 실패는 별도로 발생할 수 있습니다.
- 게시 변경 후 로드에 실패하면 한 번 다시 발견하고 반환된 미리 보기를 다시 평가하세요. 반환된 식별자와 URI를 그대로 유지하고 대체 값을 직접 만들지 마세요.

키나 비공개 콘텐츠를 로그에 남기지 않으면서 진단 세부 정보를 보관하세요. 복구 지침은 [서비스 제한과 오류](limits.md)를 참고하세요.
