<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/context-gateway/mcp/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# MCP로 연결하기

에이전트 키나 ID 공급자로 Streamable HTTP MCP 클라이언트를 Gateway에 연결하고, 전체 모드나 검색 모드를 사용하고, 핸들을 읽습니다.

MCP(Model Context Protocol) 클라이언트를 Redis Context Gateway에 연결하여 하나의 엔드포인트로 도구를 발견하고, 호출하고, 결과를 가져옵니다.

이 안내서는 연결 설정, 인증, 도구 발견, 결과 처리를 다룹니다. 처음으로 작동하는 프로그램을 만들려면 [빠른 시작](quickstart.md)을 따르세요. 프레임워크별 예제는 [에이전트와 통합하기](agent-integration.md)를 참고하세요.

## 시작하기 전에 {#before-you-begin}

다음이 필요합니다.

- Gateway의 MCP 엔드포인트.
- Gateway에 대한 `use` 권한이 있는 에이전트 키, 또는 배포에서 활성화된 ID 공급자 로그인.
- Streamable HTTP와 사용하는 인증 방법을 지원하는 MCP 클라이언트.

에이전트 키 인증을 사용하려면 연결 값을 저장합니다.

```bash
export IRIS_CONTEXT_GATEWAY_URL='<gateway-mcp-endpoint>'
export IRIS_CONTEXT_GATEWAY_API_KEY='<agent-key>'
```

클라이언트가 실행되는 환경에서 엔드포인트에 연결할 수 있어야 합니다. 자격 증명은 연결 설정에 보관하고 에이전트 지침에는 넣지 마세요.

## 클라이언트 선택하기 {#choose-a-client}

Python SDK와 Iris 명령줄 인터페이스(CLI)에는 `redis-iris`를 사용하세요. JavaScript와 TypeScript에는 별도의 `@redis-iris/context-gateway` 패키지를 설치합니다.

| 클라이언트 | 용도 | 설치 |
| --- | --- | --- |
| Python 3.11 이상 | `redis_iris.ContextGateway`를 통해 도구를 발견하고 호출하거나, `gateway.client.connect()`를 통해 직접 MCP 세션을 엽니다. | `pip install redis-iris` |
| CLI(Python 3.11 이상) | 셸에서 도구를 발견하고, 검사하고, 호출합니다. | `redis-iris`에 포함되어 있습니다. |
| TypeScript(Node.js 22 이상) | `@redis-iris/context-gateway`의 `ContextGateway`를 통해 MCP 세션을 엽니다. | `npm install @redis-iris/context-gateway` |
| 기존 MCP 클라이언트 또는 에이전트 프레임워크 | Gateway 엔드포인트와 자격 증명으로 연결합니다. | 클라이언트의 의존성을 사용합니다. Redis SDK는 필요하지 않습니다. |

`redis-iris`에 해당하는 통합 TypeScript 패키지는 없습니다. Python, TypeScript, CLI 예제는 [빠른 시작](quickstart.md#install-the-client)을 참고하세요.

관리에는 별도의 자격 증명을 사용합니다. Python은 `gateway.service`를 통해 관리 클라이언트를 노출합니다. TypeScript 패키지는 `ContextGatewayService`를 내보냅니다. [Gateway와 Upstream 관리하기](manage-gateways.md)를 참고하세요.

## 연결 구성하기

MCP 클라이언트에서 다음 설정을 사용합니다.

| 설정 | 값 |
| --- | --- |
| 전송 | Streamable HTTP |
| 엔드포인트 | `<data-plane-base-url>/iris/data/v1/context-gateway/gateways/<gateway-id>/mcp` |
| 에이전트 키 인증 | `Authorization: Bearer <agent-key>` 또는 `X-Api-Key: <agent-key>` |
| ID 공급자 인증 | `Authorization: Bearer <access-token>` |
| 지원되는 프로토콜 버전 | `2026-07-28`, `2025-11-25`, `2025-06-18`, `2025-03-26` |

Redis SDK에는 HTTPS가 필요합니다. 단, 로컬 개발 중 `localhost`와 같은 루프백 주소는 예외입니다.

### 에이전트 키로 인증하기

클라이언트에 Gateway에 대한 `use` 권한이 있는 에이전트 키를 제공하세요. 키는 호출자를 인증합니다. 키의 권한은 호출자가 사용할 수 있는 Gateway를 결정합니다.

Python에서 `gateway.client.connect()`는 `Authorization: Bearer` 헤더로 키를 보냅니다.

### ID 공급자로 로그인하기

배포에서 ID 공급자 로그인을 활성화하면, 호환되는 MCP 클라이언트가 에이전트 키 대신 사용자를 인증할 수 있습니다.

인증되지 않은 요청은 Gateway의 보호된 리소스 메타데이터를 가리키는 `WWW-Authenticate` 헤더와 함께 `401`을 받습니다. MCP 인가를 지원하는 클라이언트는 이 메타데이터를 사용하여 ID 공급자(IdP)를 찾고 로그인을 시작합니다.

클라이언트는 그 결과로 받은 액세스 토큰을 다음과 같이 보냅니다.

```http
Authorization: Bearer <access-token>
```

Gateway는 `X-Api-Key`로 IdP 토큰을 받지 않습니다.

토큰은 Gateway 자체의 API용으로 발급되어야 합니다. Iris 콘솔이 사용하는 공유 Iris 대상(audience)용으로만 발급된 토큰은 Gateway 접근 권한을 부여하지 않습니다. 로그인한 사용자에게는 테넌트의 모든 Gateway에 대한 접근 권한을 주는 `gateway_user` 역할도 필요합니다. 로그인한 사용자를 선택한 Gateway로 제한할 수는 없습니다. 에이전트를 선택한 Gateway로 제한하려면 각 Gateway에 대한 권한이 있는 에이전트 키를 사용하세요. [로그인한 사용자에게 접근 권한 부여하기](https://redis.io/docs/latest/operate/iris/context-gateway/self-managed/authentication/#grant-signed-in-users-access)를 참고하세요.

IdP 토큰은 Upstream으로 전달되지 않습니다. 배포 구성은 [ID 공급자 로그인](https://redis.io/docs/latest/operate/iris/context-gateway/self-managed/authentication/#identity-provider-sign-in)을 참고하세요.

### 코딩 어시스턴트 연결하기 {#connect-a-coding-assistant}

기존 코딩 어시스턴트를 사용하면 에이전트 애플리케이션을 작성하지 않고 Gateway 도구를 발견하고 호출할 수 있습니다. 이 예제들은 에이전트 키 인증과 [샘플 설정](https://redis.io/docs/latest/operate/iris/context-gateway/self-managed/api-examples/)의 검색 모드 진료소 Gateway를 사용합니다. 이 첫 요청에는 압축이 필요하지 않습니다.

[시작하기 전에](#before-you-begin)의 연결 값을 클라이언트를 시작하는 환경에 유지하세요. 구성 파일은 키를 저장하는 대신 키의 환경 변수를 참조합니다. 새 서버 항목은 기존 구성 파일에 병합하세요.

=== "Claude Code"

    #### Gateway 등록하기

    Claude Code를 시작하기 전에 엔드포인트와 에이전트 키를 설정합니다.

    ```bash
    export IRIS_CONTEXT_GATEWAY_URL='<search-mode-gateway-mcp-endpoint>'
    export IRIS_CONTEXT_GATEWAY_API_KEY='<agent-key>'
    ```

    프로젝트 루트의 `.mcp.json`에 다음 서버 항목을 추가합니다.

    ```json
    {
      "mcpServers": {
        "context-gateway": {
          "type": "http",
          "url": "${IRIS_CONTEXT_GATEWAY_URL}",
          "headers": {
            "Authorization": "Bearer ${IRIS_CONTEXT_GATEWAY_API_KEY}"
          }
        }
      }
    }
    ```

    그 디렉터리와 환경에서 Claude Code를 시작합니다.

    ```bash
    claude
    ```

    메시지가 표시되면 프로젝트 MCP 구성을 승인합니다. `/mcp`를 실행하고 `context-gateway`를 열어 연결 상태와 도구를 검사하세요. 검색 모드에서는 `search_tools`와 `run_tool`이 있어야 합니다. [Claude Code MCP 구성](https://code.claude.com/docs/en/mcp#environment-variable-expansion-in-mcpjson)을 참고하세요.

    #### 첫 요청 보내기

    ```text
    Use context-gateway to find the provider filter in the sample clinic
    directory. Inspect its input schema and filter for cardiologists.
    Copy the discovered upstreamId and originalName into run_tool's tool
    reference. Report the returned provider IDs and any completeness
    limitations. If the intended tool is ambiguous, ask me to choose it.
    ```

    대화의 도구 호출을 검사하여 Claude가 필터를 발견하고 호출했는지 확인합니다.

=== "Cursor"

    #### Gateway 등록하기

    Cursor를 시작하는 환경에서 다음 변수를 설정한 다음 그 환경에서 Cursor를 다시 시작합니다.

    ```bash
    export IRIS_CONTEXT_GATEWAY_URL='<search-mode-gateway-mcp-endpoint>'
    export IRIS_CONTEXT_GATEWAY_API_KEY='<agent-key>'
    ```

    프로젝트의 `.cursor/mcp.json`에 다음 서버 항목을 추가합니다.

    ```json
    {
      "mcpServers": {
        "context-gateway": {
          "url": "${env:IRIS_CONTEXT_GATEWAY_URL}",
          "headers": {
            "Authorization": "Bearer ${env:IRIS_CONTEXT_GATEWAY_API_KEY}"
          }
        }
      }
    }
    ```

    Cursor는 환경 변수에 `${env:NAME}`을 사용합니다. 원격 서버 항목은 `envFile`을 로드하지 않습니다. [Cursor MCP 구성](https://cursor.com/docs/mcp#config-interpolation)을 참고하세요.

    **Customize**를 열고 `context-gateway`를 활성화한 다음 **Available Tools**를 검사합니다. 검색 모드에서는 `search_tools`와 `run_tool`이 있어야 합니다.

    #### 첫 요청 보내기

    Agent 채팅에서 다음을 입력합니다.

    ```text
    Use context-gateway to find the provider filter in the sample clinic
    directory. Inspect its input schema and filter for cardiologists.
    Copy the discovered upstreamId and originalName into run_tool's tool
    reference. Report the returned provider IDs and any completeness
    limitations. If the intended tool is ambiguous, ask me to choose it.
    ```

    도구 호출을 펼쳐 인수와 결과를 검사합니다.

=== "Codex"

    #### Gateway 등록하기

    Codex를 실행하는 터미널에서 연결 값을 설정합니다.

    ```bash
    export IRIS_CONTEXT_GATEWAY_URL='<search-mode-gateway-mcp-endpoint>'
    export IRIS_CONTEXT_GATEWAY_API_KEY='<agent-key>'

    codex mcp add context-gateway \
      --url "$IRIS_CONTEXT_GATEWAY_URL" \
      --bearer-token-env-var IRIS_CONTEXT_GATEWAY_API_KEY
    ```

    네이티브 Codex 명령은 엔드포인트와 키의 환경 변수 이름을 `~/.codex/config.toml`에 저장합니다. Iris CLI에는 `--client codex` 옵션이 없습니다. [Codex MCP 구성](https://learn.chatgpt.com/docs/extend/mcp#streamable-http-servers)을 참고하세요.

    저장된 등록을 확인한 다음 같은 환경에서 Codex를 시작합니다.

    ```bash
    codex mcp get context-gateway
    codex
    ```

    `/mcp`를 실행하여 활성 서버와 도구를 검사합니다. 검색 모드에서는 `search_tools`와 `run_tool`이 있어야 합니다. 등록만으로는 Gateway에 연결할 수 있는지 확인되지 않습니다.

    #### 첫 요청 보내기

    ```text
    Use context-gateway to find the provider filter in the sample clinic
    directory. Inspect its input schema and filter for cardiologists.
    Copy the discovered upstreamId and originalName into run_tool's tool
    reference. Report the returned provider IDs and any completeness
    limitations. If the intended tool is ambiguous, ask me to choose it.
    ```

    도구 호출을 검사하여 Codex가 Gateway가 반환한 도구 식별 정보를 사용했는지 확인합니다.

전체 모드에서는 `search_tools`와 `run_tool` 대신 정규화된 도구 이름이 있어야 합니다. 어시스턴트에게 발견한 의료진 필터를 검사하고 직접 호출하도록 요청하세요. [도구 발견하고 호출하기](#use-the-tools)를 참고하세요.

### CLI로 클라이언트 구성 생성하기

관리 접근 권한이 있으면 Iris CLI로 Gateway의 엔드포인트를 조회하고 Claude Code, Cursor, Google Agent Development Kit(ADK) 또는 일반 JSON 클라이언트용 구성을 생성할 수 있습니다. 자체 관리형 배포에서는 [Gateway와 Upstream 관리하기](manage-gateways.md#before-you-begin)에 설명된 관리 연결을 구성한 다음 Gateway ID를 설정하세요.

```bash
export IRIS_CONTEXT_GATEWAY_ID='<gateway-id>'

iris context-gateway connect --client claude-code
```

다른 형식에는 `--client cursor`, `adk` 또는 `json`을 사용합니다. 기본적으로 이 명령은 구성이나 등록 명령을 출력합니다. Claude Code나 Cursor의 경우 `--write <path>`를 추가하면 `--write .mcp.json` 또는 `--write .cursor/mcp.json`과 같이 항목을 파일에 병합합니다. 상위 디렉터리가 있어야 합니다.

생성된 클라이언트 템플릿은 에이전트 키 환경 변수를 참조합니다. 일반 JSON 형식은 클라이언트가 환경 변수 확장을 지원한다고 가정하지 않고, 클라이언트가 제공해야 하는 헤더 값을 설명합니다.

### Python MCP 세션 열기 {#connect-a-client}

통합 Python 패키지는 초기화된 MCP 세션에 대한 접근을 제공합니다.

```python
import asyncio

from redis_iris import ContextGateway

async def main():
    gateway = ContextGateway.from_env()

    async with gateway.client.connect() as session:
        listed = await session.list_tools()
        print([tool.name for tool in listed.tools])

if __name__ == "__main__":
    asyncio.run(main())
```

`list_tools.py`로 저장하고 실행합니다.

```bash
python list_tools.py
```

반환되는 도구는 Gateway의 노출 모드에 따라 다릅니다. 검색 모드에서는 전체 Upstream 도구 카탈로그가 아니라 발견 도구가 나열됩니다.

## 도구 발견하고 호출하기 {#use-the-tools}

Gateway의 [도구 노출 모드](concepts.md#tool-exposure-modes)는 클라이언트가 Upstream 도구를 발견하고 호출하는 방법을 결정합니다.

### 검색 모드

검색 모드에서 클라이언트는 먼저 관련 도구 정의를 찾은 다음 선택한 도구를 호출합니다. 이렇게 하면 에이전트가 전체 카탈로그를 로드하지 않고 필요한 도구를 발견할 수 있습니다.

`tools/list`는 아래의 발견 도구를 반환하며, 압축이 활성화되어 있으면 저장된 결과 도구도 함께 반환합니다.

| 도구 | 인수 | 결과 |
| --- | --- | --- |
| `search_tools` | 필수 `query`: 1~200자, 또는 모든 도구를 검색하는 `*`. 선택적 `limit`: 1~100, 기본값 5. | 순위대로 정렬된 일치하는 도구 정의와 `matched`, `returned`, `truncated`. |
| `run_tool` | 필수 `tool`: `upstreamId`와 `originalName`이 들어 있는 객체. 필수 `toolArgs`: 선택한 도구의 인수, 인수가 없으면 `{}`. | 선택한 도구의 결과. |

다음 순서를 따르세요.

1. **관련 도구를 찾습니다.** 도구의 이름, 제목 또는 설명에 나오는 단어를 검색합니다. 검색은 의미가 아니라 단어와 일치합니다.
2. **정의를 검사합니다.** 인수를 준비하기 전에 입력 스키마를 읽습니다.
3. **도구 식별 정보를 복사합니다.** 정의의 `_meta["com.redis.context-gateway/tool"]`에서 `upstreamId`와 `originalName`을 읽습니다.
4. **`run_tool`을 호출합니다.** 이 두 식별 필드는 `tool`에, 인수는 `toolArgs`에 전달합니다.

식별 정보를 직접 만들거나 메타데이터 객체 전체를 복사하지 마세요. `run_tool`은 카탈로그 리비전을 포함한 추가 식별 필드를 거부합니다.

#### 잘린 발견 결과 처리하기 {#handle-truncated-discovery-results}

와일드카드 쿼리에도 결과 제한이 적용됩니다. `truncated`가 `true`이면 쿼리를 좁히거나 제한을 조정하세요.

| 응답 | 해야 할 일 |
| --- | --- |
| `returned`가 `limit`과 같습니다. | 쿼리를 좁히거나 `limit`을 최대 100까지 늘리세요. |
| `returned`가 `limit`보다 작습니다. | 응답 크기 상한에서 결과가 멈췄습니다. 쿼리를 좁히세요. `limit`을 늘려도 도움이 되지 않습니다. |

### 전체 모드

전체 모드에서 `tools/list`는 노출된 모든 도구를 정규화된 이름으로 반환합니다. 도구의 입력 스키마를 검사한 다음 `tools/call`로 그 이름을 호출하세요.

예를 들어 `scheduling` 네임스페이스의 Context Surface는 `scheduling__filter_provider`라는 도구를 노출할 수 있습니다. 발견에서 반환된 이름을 사용하세요.

### 호출 인터페이스 선택하기

통합 Python 래퍼와 직접 MCP 세션은 서로 다른 추상화 수준을 제공합니다.

| 인터페이스 | 호출 동작 |
| --- | --- |
| `redis_iris.ContextGateway.call()` | 어느 노출 모드에서나 발견한 도구 이름을 확인합니다. |
| Python MCP 세션의 `call_tool()` | 제공한 도구 이름과 인수를 보냅니다. 검색 모드에서 Upstream 도구를 호출하려면 `run_tool`을 사용하세요. |
| TypeScript MCP 클라이언트의 `callTool()` | 직접 MCP 인터페이스를 사용합니다. 검색 모드에서 Upstream 도구를 호출하려면 `run_tool`을 사용하세요. |

전체 예제는 [빠른 시작](quickstart.md#complete-examples)을 참고하세요.

## 도구 결과 읽기 {#read-client-results}

결과 데이터를 읽기 전에 도구가 오류를 반환했는지 확인하세요. 필드 이름은 통합 Python 래퍼와 직접 MCP 클라이언트에서 서로 다릅니다.

| 정보 | 통합 Python 결과 | Python MCP 결과 | TypeScript MCP 결과 / JSON |
| --- | --- | --- | --- |
| 도구 오류 플래그 | `is_error` | `is_error` | `isError` |
| 결과 데이터 | `data` | `structured_content` | `structuredContent` |
| 메타데이터 | `meta` | `meta` | `_meta` |

통합 래퍼의 `data`에는 구조화된 콘텐츠가 들어 있으며, 구조화된 콘텐츠가 없으면 텍스트에서 파싱한 JSON이 들어 있습니다. 직접 MCP 결과의 `structured_content` 필드에 대한 별칭이 아닙니다. 텍스트 표현에는 `as_text()`를 사용하세요.

도구 오류는 예외를 발생시킬 수 있는 연결 또는 프로토콜 실패와 다릅니다. 인터페이스가 이러한 실패를 보고하는 방법은 [Python 클라이언트 오류](limits.md#python-client-errors)를 참고하세요.

압축이 활성화되어 있으면 성공한 호출이 전체 결과 대신 저장된 결과에 대한 핸들을 반환할 수 있습니다.

## 저장된 결과 다루기 {#read-handles}

<a id="work-with-stored-results"></a>

저장된 결과를 사용하면 에이전트가 큰 도구 응답 전체를 컨텍스트로 가져오지 않고 검사할 수 있습니다. Gateway는 결과를 저장하고 핸들, 미리 보기, 제안하는 다음 호출이 들어 있는 작은 응답을 반환합니다.

![큰 도구 결과가 자동으로 또는 run_tool_as_handle을 통해 Gateway 데이터베이스에 저장되고, 에이전트는 작은 스텁을 받습니다. 에이전트는 저장된 결과에서 페이지나 쿼리를 읽은 다음 핸들을 해제합니다.](../../../../../../redis/img/ai_context-engine_context-gateway-handles.svg)
{width="700"}

Gateway에서 압축이 활성화되어 있으면 두 노출 모드 모두에서 다음 도구를 사용할 수 있습니다.

| 도구 | 용도 |
| --- | --- |
| `run_tool_as_handle` | 자동 캡처 임계값보다 작더라도 도구를 호출하고 저장된 결과를 명시적으로 요청합니다. |
| `describe_result` | 저장된 결과의 형태, 크기, 필드, 만료를 검사합니다. |
| `page_results` | 저장된 결과를 순서대로 읽습니다. |
| `query_results` | JSONPath 표현식으로 저장된 JSON 결과에서 노드를 선택합니다. |
| `count_results` | 항목, 선택한 노드 또는 필드 값으로 묶은 항목의 개수를 셉니다. |
| `aggregate_results` | 선택한 숫자의 개수, 합계, 최솟값, 최댓값 또는 평균을 계산합니다. |
| `release_results` | 저장된 결과를 만료되기 전에 삭제합니다. |

인수 스키마는 [MCP API 레퍼런스](api-reference.md)를 참고하세요.

### 저장된 결과 감지하기

일반 도구 호출은 도구의 정책이 캡처를 제외하지 않는 한, 결과가 구성된 임계값을 초과하면 핸들을 반환할 수 있습니다.

다음 위치에서 핸들 메타데이터를 찾으세요.

```text
_meta["com.redis.context-gateway/handle"]
```

Python MCP 결과에서는 `result.meta`에서 읽습니다.

자동 캡처는 예를 들어 Gateway 데이터베이스에 공간이 없을 때 전체 결과를 인라인으로 반환하는 것으로 대체될 수 있습니다. 저장된 결과를 읽으려고 하기 전에 항상 핸들 메타데이터가 있는지 확인하세요.

### 저장된 결과를 명시적으로 요청하기

작은 결과라도 핸들로 작업하려면 `run_tool_as_handle`을 사용하세요.

도구 식별 정보는 노출 모드에 따라 다릅니다.

| 모드 | 도구 식별 정보 |
| --- | --- |
| 검색 | `run_tool`에서와 같이 `upstreamId`와 `originalName`이 있는 `tool` 객체를 전달합니다. |
| 전체 | 발견한 도구의 정규화된 이름을 `name`에 전달합니다. |

자동 캡처와 달리 명시적 캡처 요청은 캡처가 거부되면 도구 오류를 반환합니다. 인라인 결과로 대체되지 않습니다.

### 검사, 조회, 해제 {#inspect-retrieve-and-release}

`describe_result`로 시작하여 저장된 결과를 파악하세요. 그런 다음 에이전트에 필요한 정보를 가져옵니다.

- 항목을 순서대로 읽으려면 `page_results`를 사용합니다.
- 노드를 선택하려면 `jsonpath` 표현식과 함께 `query_results`를 사용합니다.
- 요약을 계산하려면 `count_results` 또는 `aggregate_results`를 사용합니다.

어떤 결과든 완전하다고 취급하기 전에 `completeness`와 `warning`을 검사하세요. 핸들에는 소스 데이터의 일부만 들어 있을 수 있습니다. 페이지를 넘겨도 캡처되지 않은 레코드는 가져오지 않습니다.

작업을 마치면 결과를 해제하거나 만료되도록 두세요. 핸들은 호출자에 묶여 있습니다. 다른 호출자의 핸들, 만료된 핸들 또는 해제된 핸들은 이유가 `unknown_handle`인 도구 오류를 반환합니다.

### 예제: 진료소별 의료진 검사하기 {#stored-result-example}

이 예제는 [샘플 설정](https://redis.io/docs/latest/operate/iris/context-gateway/self-managed/api-examples/)의 검색 모드 Gateway와 진료소 레코드를 사용합니다.

Gateway에는 활성화된 압축, 호환되는 Gateway 데이터베이스, 그리고 배포에서 활성화된 압축 지원이 있어야 합니다. 이 Gateway에 접근할 수 있는 에이전트 키를 사용하세요.

```bash
export IRIS_CONTEXT_GATEWAY_URL='<search-mode-gateway-mcp-endpoint>'
export IRIS_CONTEXT_GATEWAY_API_KEY='<agent-key>'
```

예제는 다음을 수행합니다.

1. 의료진 필터를 찾고 입력 스키마를 읽습니다.
2. `run_tool`을 통해 필터를 호출합니다.
3. 핸들을 얻기 위해 명시적 캡처로 다시 호출합니다.
4. 결과를 설명하고, 한 페이지를 읽고, 진료소별 의료진 수를 셉니다.
5. `finally`에서 핸들을 해제합니다.

샘플 데이터가 작으므로 예제는 캡처를 명시적으로 요청합니다. 변경하지 않은 샘플 레코드에서는 `clinic-a`에 심장 전문의 두 명, `clinic-b`에 한 명이 보고되어야 합니다. 이 개수를 총계로 취급하기 전에 완전성과 경고를 확인하세요.

다음 프로그램을 `gateway_mcp.py`로 저장합니다.

```python
import asyncio

from redis_iris import ContextGateway

TOOL_META_KEY = "com.redis.context-gateway/tool"
HANDLE_META_KEY = "com.redis.context-gateway/handle"

FILTER = {
    "tag_conditions": [
        {"field": "specialty", "value": "cardiology"}
    ],
    "limit": 100,
}

def checked(result):
    if result.is_error:
        raise RuntimeError(result.model_dump_json(by_alias=True))
    return result

async def main():
    gateway = ContextGateway.from_env()

    async with gateway.client.connect() as session:
        # Find the filter and inspect its schema.
        found = checked(
            await session.call_tool(
                "search_tools",
                {"query": "filter_provider", "limit": 100},
            )
        )
        matches = [
            tool
            for tool in found.structured_content["tools"]
            if tool.get("_meta", {})
            .get(TOOL_META_KEY, {})
            .get("originalName") == "filter_provider"
        ]
        if len(matches) != 1:
            raise RuntimeError(
                "Expected one provider filter from the sample setup. "
                "Inspect the discovered tools and select the intended Upstream."
            )

        provider_filter = matches[0]
        print("Filter schema:", provider_filter["inputSchema"])

        identity = provider_filter["_meta"][TOOL_META_KEY]
        reference = {
            "upstreamId": identity["upstreamId"],
            "originalName": identity["originalName"],
        }

        # Call the tool normally.
        result = checked(
            await session.call_tool(
                "run_tool",
                {"tool": reference, "toolArgs": FILTER},
            )
        )
        print("Cardiologists:", result.model_dump_json(by_alias=True))

        # Call it again and explicitly request a stored result.
        captured = checked(
            await session.call_tool(
                "run_tool_as_handle",
                {"tool": reference, "toolArgs": FILTER},
            )
        )
        handle_metadata = (captured.meta or {}).get(HANDLE_META_KEY)
        if handle_metadata is None:
            raise RuntimeError("Explicit capture returned no handle")

        handle = handle_metadata["handle"]
        try:
            operations = [
                ("describe_result", {"handle": handle}),
                (
                    "page_results",
                    {"handle": handle, "offset": 0, "limit": 2},
                ),
                (
                    "count_results",
                    {"handle": handle, "groupBy": "location_id"},
                ),
            ]

            for name, arguments in operations:
                answer = checked(
                    await session.call_tool(name, arguments)
                )
                # Inspect completeness and warning in the responses
                # before interpreting pages or counts as complete.
                print(name, answer.model_dump_json(by_alias=True))
        finally:
            checked(
                await session.call_tool(
                    "release_results",
                    {"handle": handle},
                )
            )

if __name__ == "__main__":
    asyncio.run(main())
```

다음과 같이 실행합니다.

```bash
python gateway_mcp.py
```

## 연결 문제 해결하기 {#troubleshoot-the-connection}

응답 유형부터 확인하여 연결 실패와 도구 실패를 구분하세요.

| 응답 | 의미 | 조치 |
| --- | --- | --- |
| `401` | 자격 증명이 없거나 수락되지 않았습니다. | 인증 헤더와 키 또는 토큰의 만료 여부를 확인하세요. IdP 토큰의 경우 대상(audience)도 확인하세요. |
| `403` | 호출자에게 권한이 없거나, Gateway 또는 그 테넌트가 일시 중단되었습니다. | 관리자에게 호출자의 `use` 권한과 일시 중단 상태를 확인해 달라고 요청하세요. |
| `404` | 테넌트에서 이 URL로 사용할 수 있는 Gateway가 없습니다. | 전체 MCP 엔드포인트를 확인하세요. |
| `503` | Gateway의 레코드를 읽을 수 없었습니다. | 백오프를 적용하여 재시도하세요. |
| 이유가 `unknown_tool`인 JSON-RPC 오류 | 직접 호출이 Gateway가 노출하지 않는 도구를 지정합니다. | 도구를 다시 나열하고 반환된 이름을 사용하세요. 검색 모드에서는 `run_tool`을 통해 Upstream 도구를 호출하세요. |
| 이유가 `unknown_tool`이고 완료 여부가 `not_dispatched`인 도구 오류 | `run_tool` 또는 `run_tool_as_handle`을 통해 전달된 대상을 알 수 없거나 접근할 수 없습니다. | 도구를 다시 발견하고 반환된 식별 정보를 복사하세요. |
| 오류 플래그가 설정된 도구 결과 | 도구 또는 그 Upstream이 실패했습니다. | 실패 메타데이터에서 `reason`과 `completion`을 읽으세요. [제한과 오류](limits.md)를 참고하세요. |

### 실패한 요청의 트레이스 찾기

다음 중 하나의 `traceId`를 플랫폼 팀에 전달하세요.

- JSON-RPC 오류의 `data`.
- 도구 결과의 `_meta["com.redis.context-gateway/invocation"]`.

플랫폼 팀은 이를 사용하여 로그에서 요청을 찾을 수 있습니다.

컨트롤 플레인 토큰과 Identity Service 설정(`--identity` 및 `--identity-token`)이 있으면 관리자가 다음을 실행할 수 있습니다.

```bash
iris context-gateway service check <gateway-id>
```

이 명령은 토큰, Gateway, Identity Service, 에이전트 키, `tools/list` 요청 하나를 이 순서로 확인합니다. 첫 실패에서 멈춥니다.

Gateway의 구성을 검사하려면 다음을 실행합니다.

```bash
iris context-gateway service diagnose <gateway-id>
```

자격 증명이나 비공개 데이터가 들어 있는 도구 결과를 로그에 남기지 않으면서, 실패를 조사하는 데 필요한 진단 정보를 보관하세요.
