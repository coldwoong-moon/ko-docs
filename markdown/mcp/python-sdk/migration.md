<!-- 원문: https://py.sdk.modelcontextprotocol.io/migration/ | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 마이그레이션 가이드: v1에서 v2로

이 가이드에서는 MCP Python SDK v2에 도입된 호환성이 깨지는 변경 사항과 코드를 업데이트하는 방법을 다룹니다.

MCP Python SDK 버전 2는 API를 개선하고, MCP 명세에 맞추고, 더 나은 타입 안전성을 제공하기 위해 호환성이 깨지는 여러 변경 사항을 도입합니다.

!!! note "아직 마이그레이션할 준비가 되지 않았나요?"
    v1.x 유지 관리 라인은 계속해서 중요한 버그 수정과 보안 패치를 받으며, 문서는 [/v1/](https://py.sdk.modelcontextprotocol.io/v1/)에 있습니다. 패키지가 `mcp`에 의존하면 마이그레이션할 때까지 `<2` 상한을 유지하세요.

## 변경 사항 찾기

아래의 모든 섹션 제목에는 영향을 받는 API의 이름이 있으므로, 코드에서 사용하는 심볼로 이 페이지를 검색하는 것이 코드를 깨뜨린 변경 사항을 찾는 가장 빠른 방법입니다. 이 가이드는 변경 사항만 나열합니다. 여기에 언급되지 않은 SDK API는 v1에서와 같이 동작하며, "변경되지 않은 것" 요약([`MCPServer`](#what-is-unchanged-on-mcpserver), [저수준 `Server`](#lowlevel-server-what-did-not-change), [인증](#unchanged-auth-surfaces))에는 마이그레이션하는 사람 대부분이 확인하려고 멈추는 API 표면이 정리되어 있습니다.

### 거의 모든 프로젝트에 영향을 주는 변경 사항

| 변경 사항 | 첫 증상 | 섹션 |
| --- | --- | --- |
| `FastMCP`의 이름이 `MCPServer`로 변경됨 | `ModuleNotFoundError: No module named 'mcp.server.fastmcp'`(최신 2.x 릴리스에서는 이어서 이 가이드로의 안내가 표시됨) | [`FastMCP` 이름 변경](#fastmcp-renamed-to-mcpserver) |
| 필드 이름이 camelCase에서 snake_case로 변경됨 | `AttributeError: 'Tool' object has no attribute 'inputSchema'` | [snake_case 필드](#field-names-changed-from-camelcase-to-snake_case) |
| `mcp.types` 이름 제거됨 | `ImportError: cannot import name 'Content' from 'mcp.types'` | [제거된 타입](#removed-type-aliases-and-classes) |
| `McpError`의 이름이 `MCPError`로 변경됨 | `ImportError: cannot import name 'McpError' from 'mcp'` | [`McpError` 이름 변경](#mcperror-renamed-to-mcperror) |
| 리소스 URI가 `AnyUrl`이 아니라 `str`임 | `AttributeError: 'str' object has no attribute 'host'` | [URI 타입](#resource-uri-type-changed-from-anyurl-to-str) |
| 메시지 유니언(`ServerNotification`, `JSONRPCMessage`, ...)이 `RootModel`이 아니라 일반 유니언임 | `AttributeError: 'LoggingMessageNotification' object has no attribute 'root'` | [`RootModel` → 유니언](#replace-rootmodel-by-union-types-with-typeadapter-validation) |
| `streamablehttp_client` 제거됨 | `ImportError: cannot import name 'streamablehttp_client'` | [`streamablehttp_client`](#streamablehttp_client-removed) |
| `httpx`와 `httpx-sse`가 `httpx2`로 대체됨 | `ModuleNotFoundError: No module named 'httpx'` 또는 `httpx.AsyncClient(auth=provider)`에서 발생하는 `TypeError: Invalid "auth" argument` | [`httpx2` 교체](#httpx-and-httpx-sse-replaced-by-httpx2) |
| `Client`의 기본값이 `mode='auto'`임 | 서버가 예상하지 못한 `server/discover` 요청을 로그에 기록함 | [`mode='auto'`](#client-defaults-to-modeauto) |
| 트랜스포트 매개변수가 `MCPServer` 생성자에서 이동됨 | `TypeError: MCPServer.__init__() got an unexpected keyword argument 'port'` | [생성자 매개변수](#transport-specific-parameters-moved-from-mcpserver-constructor-to-runapp-methods) |
| 동기 핸들러가 워커 스레드에서 실행됨 | `def` 핸들러의 `asyncio.get_running_loop()`에서 `RuntimeError`가 발생함 | [워커 스레드](#sync-handler-functions-now-run-on-a-worker-thread) |
| 저수준 데코레이터가 `on_*` 생성자 매개변수로 대체됨 | `AttributeError: 'Server' object has no attribute 'list_tools'` | [`on_*` 핸들러](#lowlevel-server-decorator-based-handlers-replaced-with-constructor-on_-params) |
| 저수준 반환값 감싸기 제거됨 | 단순 리스트나 딕셔너리를 반환하면 감싸지는 대신 결과 유효성 검사에 실패함 | [감싸기 제거됨](#lowlevel-server-automatic-return-value-wrapping-removed) |
| 저수준 도구 예외가 더 이상 `isError: true` 결과가 되지 않음 | 클라이언트가 오류 텍스트를 보는 대신 JSON-RPC 오류를 발생시킴 | [도구 예외](#lowlevel-server-tool-handler-exceptions-no-longer-become-calltoolresultis_errortrue) |
| 루트, 샘플링, 로깅이 사용 중단됨(SEP-2577) | 호출 위치에서 `MCPDeprecationWarning` | [SEP-2577](#roots-sampling-and-logging-methods-deprecated-sep-2577) |

### 해당 영역 찾기

| 해당하는 경우 | 읽을 내용 |
| --- | --- |
| 의존성을 고정하거나 `mcp` CLI를 사용함 | [패키징, 의존성, CLI](#packaging-dependencies-and-cli) |
| `mcp.types`를 임포트하거나 프로토콜 타입을 다룸(모두 해당) | [타입과 전송 형식](#types-and-wire-format) |
| `FastMCP`/`MCPServer` 서버를 실행함 | [MCPServer(이전의 FastMCP)](#mcpserver-formerly-fastmcp) |
| 저수준 `Server`를 사용함 | [저수준 Server](#lowlevel-server)와 클라이언트 아래의 [타임아웃이 `float` 초를 받음](#timeouts-take-float-seconds-instead-of-timedelta) 및 [실험적 작업 지원 제거됨](#experimental-tasks-support-removed) |
| `Client`나 `ClientSession`으로 클라이언트 코드를 작성함 | [클라이언트](#clients)와 트랜스포트 아래의 [`streamablehttp_client` 제거됨](#streamablehttp_client-removed) |
| stdio나 streamable HTTP를 직접 사용하거나 사용자 정의 트랜스포트를 유지 관리함 | [트랜스포트](#transports) |
| OAuth 클라이언트 인증이나 보호된 서버를 유지 관리함 | [OAuth와 서버 인증](#oauth-and-server-auth) |
| 스키마를 벗어난 트래픽의 관대한 처리에 의존했거나 전송되는 정확한 바이트를 검증함 | [더 엄격한 프로토콜 유효성 검사와 전송 동작](#stricter-protocol-validation-and-wire-behavior) |
| 메모리 내 서버/클라이언트 쌍으로 테스트함 | [테스트 유틸리티](#testing-utilities) |
| 루트, 샘플링, 로깅, 클라이언트에서 서버로의 진행 상황을 사용함 | [사용 중단](#deprecations) |
| 2026 세대 클라이언트도 연결할 서버를 운영함 | [2026 세대 연결에 관한 참고 사항](#notes-for-2026-era-connections) |

## 권장 마이그레이션 순서

1. 의존성 고정과 CLI 사용법을 업데이트합니다. [패키징, 의존성, CLI](#packaging-dependencies-and-cli)
2. 기계적인 이름 변경과 임포트 이동을 적용합니다. [타입과 전송 형식](#types-and-wire-format)
3. 서버 표면을 이식합니다. [MCPServer(이전의 FastMCP)](#mcpserver-formerly-fastmcp) 또는 [저수준 Server](#lowlevel-server)
4. 클라이언트 코드를 이식합니다. [클라이언트](#clients)
5. 트랜스포트 설정과 인증을 업데이트합니다. [트랜스포트](#transports)와 [OAuth와 서버 인증](#oauth-and-server-auth)
6. 테스트를 실행하고 이제 오류가 발생하는 부분을 [더 엄격한 프로토콜 유효성 검사와 전송 동작](#stricter-protocol-validation-and-wire-behavior) 및 [테스트 유틸리티](#testing-utilities)와 대조해 확인합니다.
7. 사용 중단 경고를 해결합니다. [사용 중단](#deprecations)

## 패키징, 의존성, CLI

### 의존성 하한 상향과 새 필수 의존성

v2는 여러 공유 의존성의 최소 버전을 높이고 새 필수 의존성을 추가합니다. 이 중 하나라도 새 하한보다 낮게 고정한 프로젝트는 설치가 시작되기 전에 의존성 해석에 실패합니다(uv는 "No solution found when resolving dependencies"를 보고하고 pip도 비슷하게 실패함).

| 의존성 | v1.28.1 | v2 | 변경 사항 |
| --- | --- | --- | --- |
| anyio | `>=4.5` | `>=4.9`(Python <3.14) / `>=4.10`(Python >=3.14) | 하한 상향 |
| pydantic | `>=2.11,<3`(Python <3.14) | `>=2.12` | Python <3.14에서 하한 상향, `<3` 상한 제거 |
| sse-starlette | `>=1.6.1` | `>=3.0.0` | 두 메이저 버전에 걸쳐 하한 상향 |
| typing-extensions | `>=4.9.0` | `>=4.13.0` | 하한 상향 |
| pywin32(Windows) | `>=310`(Python <3.14) | `>=311` | Python <3.14에서 하한 상향 |
| opentelemetry-api | 의존성 아님 | `>=1.28.0` | 새 필수 의존성 |
| mcp-types | 의존성 아님 | `==<exact mcp version>` | 신규, 정확한 버전으로 고정 |
| httpx | `>=0.27.1,<1.0.0` | 제거됨 | [`httpx`와 `httpx-sse`가 `httpx2`로 대체됨](#httpx-and-httpx-sse-replaced-by-httpx2) 참고 |
| httpx-sse | `>=0.4` | 제거됨 | [`httpx`와 `httpx-sse`가 `httpx2`로 대체됨](#httpx-and-httpx-sse-replaced-by-httpx2) 참고 |
| httpx2 | 의존성 아님 | `>=2.5.0` | 새 필수 의존성 |
| `ws` 추가 기능 | `websockets>=15.0.1` | 제거됨 | [WebSocket 트랜스포트 제거됨](#websocket-transport-removed) 참고 |

**이전(v1):**

```toml
dependencies = [
    "mcp==1.28.1",
    "sse-starlette>=2,<3",  # own SSE endpoints, pinned to the 2.x API
]
```

**이후(v2):**

```toml
dependencies = [
    "mcp>=2,<3",
    "sse-starlette>=3",  # absorb sse-starlette's own 2.x -> 3.x changes
]
```

업그레이드할 때 충돌하는 고정 버전을 완화하거나 올리세요. sse-starlette는 메이저 버전이 두 단계 오르므로, `sse_starlette`를 직접 임포트하는 프로젝트가 mcp v2와 함께 설치되려면 해당 라이브러리 자체의 호환성이 깨지는 변경 사항도 해결해야 합니다. OpenTelemetry 트레이스 전파가 이제 활성화된 상태로 제공되므로 `opentelemetry-api`는 새로운 필수 의존성입니다. [OpenTelemetry가 기본적으로 켜져 있음](#opentelemetry-is-on-by-default)을 참고하세요. `mcp-types`는 SDK 버전과 정확히 일치하도록 고정되어 있습니다. v1 의존성 트리에는 이와 충돌할 수 있는 것이 없지만, `mcp`와 별도로 `mcp-types`를 고정하지 마세요.

### `httpx`와 `httpx-sse`가 `httpx2`로 대체됨

SDK는 이제 `httpx`와 `httpx-sse` 대신 [`httpx2`](https://pypi.org/project/httpx2/)에 의존합니다. `httpx2`는 서버 전송 이벤트 지원이 내장된 차세대 HTTP 클라이언트(`httpx`의 포크)이므로 별도의 `httpx-sse` 의존성은 없어졌습니다.

이 교체로 바뀌는 것은 타입이며 매개변수 목록이 아닙니다. `streamable_http_client`와 `sse_client`는 키워드 인수를 유지하고(제거된 `streamablehttp_client` 별칭 및 `get_session_id` 콜백과 함께 [트랜스포트](#transports)에서 다룸), 이들이 받는 객체만 `httpx2` 타입이 됩니다. 즉 `streamable_http_client`에 전달하는 미리 만든 `http_client`, `sse_client`의 `auth=`(이제 `OAuthClientProvider`가 사용하는 기본 클래스인 `httpx2.Auth`), 사용자 정의 `httpx_client_factory`가 반환하는 클라이언트입니다. 이 중 어느 것이든 만들 때는 `httpx2`에서 임포트하세요.

**이전(v1):**

```python
import httpx

http_client = httpx.AsyncClient(timeout=httpx.Timeout(30, read=300))
```

**이후(v2):**

```python
import httpx2

http_client = httpx2.AsyncClient(timeout=httpx2.Timeout(30, read=300))
```

`httpx2`는 `httpx`와 API가 호환되므로 일반적으로 임포트 이름만 바뀝니다. SSE를 직접 사용하려면 `httpx-sse` 헬퍼 대신 `httpx2.EventSource`(또는 `AsyncClient.sse()`)를 사용하세요.

mcp는 더 이상 `httpx`를 전혀 설치하지 않습니다. 코드에서 `httpx`를 임포트하면서 mcp v1이 이를 가져오는 데 의존했다면, 이제 해당 임포트는 `ModuleNotFoundError: No module named 'httpx'`로 실패하며 트레이스백에는 mcp가 전혀 언급되지 않습니다. `httpx`를 직접 의존성에 추가하거나(두 패키지는 나란히 설치되며, `http_client=`나 `auth=`로 SDK에 전달하는 객체만 `httpx2` 타입이면 됨), 해당 호출을 `httpx2`로 이식하세요. 이 패키지의 `Client`와 `AsyncClient`는 그대로 교체해 사용할 수 있습니다.

예외 처리기에도 같은 이름 변경이 필요합니다. SDK는 이제 `httpx2` 예외(`httpx2.ConnectError`, `httpx2.HTTPStatusError` 등)를 발생시키며, 이 실패 방식은 조용히 일어납니다. 직접 작성한 코드나 다른 패키지가 의존해서 `httpx`가 여전히 설치되어 있으면, 이전의 `except httpx.ConnectError:` 블록은 문제없이 임포트되지만 다시는 일치하지 않습니다. 임포트와 함께 `except httpx.` 절과 `isinstance` 검사를 점검하고, 같은 변경에서 테스트 픽스처도 전환하세요. 테스트 대상 코드가 `httpx2`로 옮겨지면 `pytest.raises(httpx.ConnectError)`, `httpx.MockTransport`, 테스트 전용 `httpx.Auth` 서브클래스는 모두 잘못된 타입을 대상으로 하게 됩니다. 객체에도 같은 정체성 분리가 적용됩니다. `httpx` 타입과 `httpx2` 타입은 런타임에 서로 바꿔 쓸 수 없으므로, `http_client`로 전달된 `httpx.AsyncClient`는 즉시 예외를 발생시키는 대신 미묘한 방식으로 기능이 저하됩니다(서버가 시작한 메시지가 더 이상 도착하지 않음).

HTTP 상태 코드를 기준으로 하는 재시도 및 오류 분류 로직도 살펴봐야 합니다. SDK의 클라이언트를 통하면 타임아웃과 2xx가 아닌 응답은 `408`이나 `httpx.HTTPStatusError`가 아니라 JSON-RPC 코드가 있는 `MCPError`로 나타납니다. [클라이언트](#clients) 아래의 클라이언트 요청 타임아웃 섹션(`REQUEST_TIMEOUT`, `-32001`)과 [Streamable HTTP: 2xx가 아닌 응답이 이제 요청별 JSON-RPC 오류로 나타남](#streamable-http-non-2xx-responses-now-surface-as-per-request-json-rpc-errors)을 참고하세요.

SDK 자체의 인증 제공자도 똑같이 옮겨졌습니다. `OAuthClientProvider`, `ClientCredentialsOAuthProvider`, `PrivateKeyJWTOAuthProvider`, `IdentityAssertionOAuthProvider`는 이제 `httpx2.Auth`(v1: `httpx.Auth`)의 서브클래스이므로, 이를 연결하는 클라이언트는 `httpx2.AsyncClient`여야 합니다. 조용히 기능이 저하되는 `http_client`와 달리 이 방향은 생성 시점에 명확하게 실패합니다. `httpx.AsyncClient(auth=provider)`에서 `TypeError: Invalid "auth" argument`가 발생합니다. `httpx2.AsyncClient(auth=...)` 연결 방법은 [OAuth 클라이언트](client/oauth-clients.md)를 참고하세요.

클라이언트가 자신을 식별하는 방식도 달라졌습니다. 기본 User-Agent는 이제 `python-httpx2/<version>`이고 로그 줄은 `httpx2`와 `httpcore2.*` 로거에서 나오므로, `logging.getLogger("httpx")`나 `logging.getLogger("httpcore")`로 억제하던 설정은 더 이상 아무것도 일치하지 않습니다. 대신 `logging.getLogger("httpx2")`와 `logging.getLogger("httpcore2")`를 대상으로 지정하세요. (OpenTelemetry의 httpx 계측처럼) `httpx` 모듈을 기준으로 하는 텔레메트리 통합도 SDK의 트래픽을 더 이상 보지 못합니다.

TLS 검증도 변경됩니다. `httpx`는 번들로 제공되는 `certifi` CA 목록으로 인증서를 검증했지만, `httpx2`는 [`truststore`](https://pypi.org/project/truststore/)를 통해 운영 체제의 신뢰 저장소로 검증합니다. 환경에 사용할 수 있는 시스템 CA 저장소가 없거나(일부 최소 컨테이너), certifi의 번들에 특별히 의존했다면 표준 환경 변수 `SSL_CERT_FILE`이나 `SSL_CERT_DIR`이 CA 번들을 가리키게 하거나(`httpx2`는 시스템 저장소로 대체하기 전에 이를 따름), `httpx2.AsyncClient`에 명시적인 `verify=ssl_context`를 전달하세요. `httpx2`에서는 CA 번들 경로를 `verify="ca.pem"`으로 전달하거나 `cert=` 매개변수를 사용하는 것이 사용 중단되었습니다. 대신 `ssl.SSLContext`를 만들어 구성하세요.

### `mcp dev`와 `mcp install`이 생성된 환경을 SDK 버전에 고정함

두 명령은 모두 새 `uv run --with ...` 환경에서 서버를 실행합니다. v1에서는 해당 명령의 `mcp` 요구 사항이 고정되지 않아서, 생성된 환경이 설치된 버전이 아니라 최신 안정 릴리스로 해석되었습니다. v2가 사전 릴리스 단계였을 때 `mcp dev server.py`는 v2 서버를 임포트할 수 없는 v1 환경을 만들었습니다. 두 명령은 이제 요구 사항을 실행 중인 버전에 고정합니다(`mcp==<installed version>`). 소스 빌드와 그 밖의 게시되지 않은 버전은 PyPI에 고정할 대상이 없으므로 고정되지 않은 형태를 유지합니다.

## 타입과 전송 형식

### `mcp.types`가 `mcp-types` 패키지로 이동됨

프로토콜 전송 타입은 이제 독립 배포판인 `mcp-types`(임포트 패키지 `mcp_types`)에 있습니다. 런타임 의존성은 `pydantic`과 `typing-extensions`뿐이므로, MCP 트래픽을 (역)직렬화하기만 하면 되는 코드는 전체 SDK 없이 이를 설치할 수 있습니다. API 레퍼런스는 [`mcp_types`](https://py.sdk.modelcontextprotocol.io/api/mcp_types/)에 있습니다.

**프로젝트가 `mcp`에 의존하면 아무것도 바뀌지 않습니다.** `import mcp.types`, `from mcp.types import ...`, `from mcp import types`, `import mcp` 다음의 `mcp.types.Tool`은 모두 계속 동작합니다. `mcp.types`는 `mcp_types`를 정확히 반영하는 영구 별칭이며(모든 이름이 같은 객체임), `mcp.types.version`도 같은 방식으로 `mcp_types.version`을 반영합니다. 선언한 의존성을 넘어 전이 의존성에 접근하게 되는 `import mcp_types`를 작성하지 말고, 실제로 의존하는 패키지인 `mcp`를 통해 계속 임포트하세요. 이전 `mcp.shared.version` 모듈은 제거되었습니다. 대신 `mcp.types.version`에서 버전 레지스트리를 임포트하세요. 최상위 `from mcp import Tool` 재내보내기도 변경되지 않았습니다.

**SDK 없이 `mcp-types`에 의존하는 프로젝트에서만 `mcp_types`를 직접 임포트하세요.** 이것이 분리의 목적입니다. 도구와 경량 클라이언트는 `httpx2`, `starlette`, `uvicorn`과 나머지 서버/트랜스포트 스택을 가져오지 않고 프로토콜 스키마에 의존할 수 있습니다.

더 이상 존재하지 않는 이름([제거된 타입 별칭과 클래스](#removed-type-aliases-and-classes)에 나열됨)은 임포트하거나 어트리뷰트에 접근할 때 일반적인 `ImportError` / `AttributeError`로 실패합니다. 아래 표에 각각의 대체 항목이 나와 있습니다.

지원되는 임포트 표면은 패키지와 `jsonrpc`, `methods`, `version` 서브모듈이며, 각각 `mcp.types` / `mcp_types`, `mcp.types.jsonrpc` / `mcp_types.jsonrpc`, `mcp.types.methods` / `mcp_types.methods`, `mcp.types.version` / `mcp_types.version`의 두 가지 표기가 있습니다(각 `mcp.types` 모듈은 대응하는 `mcp_types` 모듈을 이름 하나하나까지 같은 객체로 반영함). 밑줄로 시작하는 서브모듈(`mcp_types._types`와 생성된 프로토콜 버전별 패키지 `mcp_types._v2025_11_25` / `mcp_types._v2026_07_28`)은 클래스 이름이 안정적이지 않은 내부 검증기입니다. 어느 표기로든 여기에서 임포트하지 마세요.

**이전(v1):**

```python
from mcp.types import Tool, Resource
from mcp.shared.version import LATEST_PROTOCOL_VERSION
```

**이후(v2), `mcp`에 의존하는 경우:**

```python
from mcp.types import Tool, Resource  # unchanged
from mcp.types.version import LATEST_PROTOCOL_VERSION
```

**이후(v2), `mcp-types`에만 의존하는 경우(SDK 없음):**

```python
from mcp_types import Tool, Resource
from mcp_types.version import LATEST_PROTOCOL_VERSION
```

### 제거된 타입 별칭과 클래스

다음 타입 별칭과 클래스가 프로토콜 타입(`mcp.types` / `mcp_types`)에서 제거되었습니다.

| 제거됨 | 대체 항목 |
| --- | --- |
| `Content` | `ContentBlock` |
| `ResourceReference` | `ResourceTemplateReference` |
| `Cursor` | `str`을 직접 사용 |
| `MethodT` | 내부 TypeVar, 공개 사용 목적이 아님 |
| `RequestParamsT` | 내부 TypeVar, 공개 사용 목적이 아님 |
| `NotificationParamsT` | 내부 TypeVar, 공개 사용 목적이 아님 |
| `AnyFunction` | `Callable[..., Any]`를 직접 사용 |
| `ClientRequestType`, `ClientNotificationType`, `ClientResultType`, `ServerRequestType`, `ServerNotificationType`, `ServerResultType` | 이제 유니언은 접미사 없는 이름임: `ClientRequest`, `ClientNotification`, `ClientResult`, `ServerRequest`, `ServerNotification`, `ServerResult` |
| `TaskExecutionMode`, `TASK_FORBIDDEN`, `TASK_OPTIONAL`, `TASK_REQUIRED`, `TASK_STATUS_*` | 문자열 리터럴 사용. `TaskStatus`는 리터럴 유니언 타입으로 유지됨 |

**이전(v1):**

```python
from mcp.types import Content, ResourceReference, Cursor
```

**이후(v2):**

```python
from mcp.types import ContentBlock, ResourceTemplateReference
# Use `str` instead of `Cursor` for pagination cursors
```

### 필드 이름이 camelCase에서 snake_case로 변경됨

프로토콜 타입의 모든 Pydantic 모델 필드는 이제 Python 어트리뷰트 접근에 snake_case 이름을 사용합니다. JSON 전송 형식은 변경되지 않았습니다. SDK가 보내는 트래픽은 Pydantic 별칭을 통해 여전히 camelCase를 사용하지만, 직접 호출하는 `model_dump()`에서 이를 생성하려면 이제 `by_alias=True`가 필요합니다.

**이전(v1):**

```python
result = await session.call_tool("my_tool", {"x": 1})
if result.isError:
    ...

tools = await session.list_tools()
cursor = tools.nextCursor
schema = tools.tools[0].inputSchema
```

**이후(v2):**

```python
result = await session.call_tool("my_tool", {"x": 1})
if result.is_error:
    ...

tools = await session.list_tools()
cursor = tools.next_cursor
schema = tools.tools[0].input_schema
```

일반적인 이름 변경은 다음과 같습니다.

| v1 (camelCase) | v2 (snake_case) |
|----------------|-----------------|
| `inputSchema` | `input_schema` |
| `outputSchema` | `output_schema` |
| `isError` | `is_error` |
| `nextCursor` | `next_cursor` |
| `mimeType` | `mime_type` |
| `structuredContent` | `structured_content` |
| `serverInfo` | `server_info` |
| `protocolVersion` | `protocol_version` |
| `uriTemplate` | `uri_template` |
| `listChanged` | `list_changed` |
| `progressToken` | `progress_token` |

모델은 생성 시점에 두 표기를 모두 받으므로 이전 camelCase 이름은 생성자 키워드 인수로 여전히 동작하지만(예: `Tool(inputSchema={...})`를 받아들임), 어트리뷰트 접근에는 snake_case(`tool.input_schema`)를 사용해야 합니다.

**모델을 직접 직렬화한다면 `by_alias=True`를 전달하세요.** v1에서는 필드 자체가 camelCase였으므로 `model_dump()`가 전송 형식의 camelCase 키를 생성했습니다. v2에서 같은 호출은 snake_case 키(`inputSchema`가 아니라 `input_schema`)를 내보내며, 상대방과 다른 MCP 구현은 이를 인식하지 못합니다. 오류가 발생하지 않고 출력이 조용히 잘못된 형태가 됩니다.

```python
tool.model_dump()                                # {"name": ..., "input_schema": ...}
tool.model_dump(by_alias=True, mode="json")      # {"name": ..., "inputSchema": ...}  (wire format)
```

파싱은 영향을 받지 않습니다. `model_validate()`는 camelCase 전송 JSON과 snake_case 덤프를 모두 받아들입니다.

### MCP 타입의 추가 필드가 더 이상 보존되지 않음

v1에서 MCP 프로토콜 타입은 `extra="allow"`로 구성되어 있었습니다. 생성자에 전달되거나 상대방에게서 받은 알 수 없는 필드는 모델에 유지되고 출력할 때 다시 직렬화되었습니다.

v2에서 MCP 타입은 추가 필드를 조용히 무시합니다. 알 수 없는 생성자 키워드 인수와 전송 데이터의 알 수 없는 키는 유효성 검사 중에 버려집니다. 오류가 발생하지 않으며 값은 왕복되지 않습니다.

```python
from mcp.types import CallToolRequestParams

params = CallToolRequestParams(
    name="my_tool",
    arguments={},
    unknown_field="value",  # silently ignored, not stored
)
"unknown_field" in params.model_dump()  # False

# _meta remains the supported place for custom data, per the MCP spec
params = CallToolRequestParams(
    name="my_tool",
    arguments={},
    _meta={"my_custom_key": "value", "another": 123},  # OK, preserved
)
```

추가 필드가 MCP 타입을 거쳐 왕복되는 데 의존했다면 해당 데이터를 `_meta`로 옮기세요.

`ClientCapabilities`와 `ServerCapabilities`는 예외입니다. 명세는 클라이언트와 서버가 자체 지원 기능을 정의할 수 있게 하므로, 알 수 없는 최상위 키는 `model_extra`에 유지되고 전송됩니다.

### 리소스 URI 타입이 `AnyUrl`에서 `str`로 변경됨

리소스 관련 타입의 `uri` 필드는 이제 Pydantic의 `AnyUrl` 대신 `str`을 사용합니다. 이는 엄격한 URL 유효성 검사 없이 URI를 일반 문자열(`uri: string`)로 정의하는 [MCP 명세 스키마](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/schema/2025-11-25/schema.ts)와 일치합니다. 이 변경으로 이전에는 거부되었던 `users/me` 같은 상대 경로를 사용할 수 있습니다.

**이전(v1):**

```python
from pydantic import AnyUrl
from mcp.types import Resource

# uri was typed as AnyUrl; relative paths were rejected
resource = Resource(name="test", uri=AnyUrl("users/me"))  # Would fail validation
```

**이후(v2):**

```python
from mcp.types import Resource

# Plain strings accepted
resource = Resource(name="test", uri="users/me")  # Works
resource = Resource(name="test", uri="custom://scheme")  # Works
resource = Resource(name="test", uri="https://example.com")  # Works
```

코드에서 URI 필드에 `AnyUrl` 객체를 전달한다면 문자열로 변환하세요.

```python
# If you have an AnyUrl from elsewhere
uri = str(my_any_url)  # Convert to string
```

영향을 받는 타입은 다음과 같습니다.

- `Resource.uri`(와 서브클래스 `ResourceLink`)
- `ReadResourceRequestParams.uri`
- `ResourceContents.uri`(와 서브클래스 `TextResourceContents`, `BlobResourceContents`)
- `SubscribeRequestParams.uri`
- `UnsubscribeRequestParams.uri`
- `ResourceUpdatedNotificationParams.uri`

`Client`와 `ClientSession`의 메서드 `read_resource()`, `subscribe_resource()`, `unsubscribe_resource()`는 이제 `uri` 매개변수에 `str`만 받습니다. `AnyUrl` 객체를 전달하고 있었다면 문자열로 변환하세요.

```python
# Before (v1)
from pydantic import AnyUrl

await client.read_resource(AnyUrl("test://resource"))

# After (v2)
await client.read_resource("test://resource")
# Or if you have an AnyUrl from elsewhere:
await client.read_resource(str(my_any_url))
```

다시 읽어 오는 URI 값도 이제 일반 문자열입니다. v1에서는 `Resource.uri`와 `ResourceContents.uri` 같은 필드가 `AnyUrl` 객체였으므로 `uri.scheme`이나 `uri.host` 같은 어트리뷰트 접근이 동작했지만, v2에서는 해당 코드에서 `AttributeError`가 발생합니다. 파싱해야 한다면 `urllib.parse`를 사용하세요. v1은 유효성 검사 중에 URI를 정규화하기도 했지만(예: `https://example.com`이 `https://example.com/`이 됨), v2는 문자열을 주어진 그대로 보존하므로 전송되는 URI가 v1이 보내던 것과 바이트 단위로 다를 수 있습니다.

### `RootModel`을 `TypeAdapter` 유효성 검사를 사용하는 유니언 타입으로 대체함

다음 유니언 타입은 더 이상 `RootModel` 서브클래스가 아닙니다.

- `ClientRequest`
- `ServerRequest`
- `ClientNotification`
- `ServerNotification`
- `ClientResult`
- `ServerResult`
- `JSONRPCMessage`

이는 이러한 타입에서 더 이상 `.root`에 접근하거나 `model_validate()`를 직접 사용할 수 없음을 의미합니다. 대신 제공되는 `TypeAdapter` 인스턴스를 유효성 검사에 사용하세요.

**이전(v1):**

```python
from mcp.types import ClientRequest, ServerNotification

# Using RootModel.model_validate()
request = ClientRequest.model_validate(data)
actual_request = request.root  # Accessing the wrapped value

notification = ServerNotification.model_validate(data)
actual_notification = notification.root
```

**이후(v2):**

```python
from mcp.types import client_request_adapter, server_notification_adapter

# Using TypeAdapter.validate_python()
request = client_request_adapter.validate_python(data)
# No .root access needed - request is the actual type

notification = server_notification_adapter.validate_python(data)
# No .root access needed - notification is the actual type
```

값을 생성할 때도 마찬가지이며, 감싸는 호출이 더 이상 필요하지 않습니다.

**이전(v1):**

```python
await session.send_notification(ClientNotification(InitializedNotification()))
await session.send_request(ClientRequest(PingRequest()), EmptyResult)
```

**이후(v2):**

```python
await session.send_notification(InitializedNotification())
await session.send_request(PingRequest(), EmptyResult)

# Params are constructed as before; only the outer wrapper is gone
await session.send_notification(
    CancelledNotification(params=CancelledNotificationParams(request_id=request_id, reason="timeout"))
)
```

**사용 가능한 어댑터:**

| 유니언 타입 | 어댑터 |
|------------|---------|
| `ClientRequest` | `client_request_adapter` |
| `ServerRequest` | `server_request_adapter` |
| `ClientNotification` | `client_notification_adapter` |
| `ServerNotification` | `server_notification_adapter` |
| `ClientResult` | `client_result_adapter` |
| `ServerResult` | `server_result_adapter` |
| `JSONRPCMessage` | `jsonrpc_message_adapter` |

모든 어댑터는 `mcp.types`에서 내보냅니다.

이들은 구체적인 pydantic 클래스의 일반적인 `X | Y` 유니언이므로 `isinstance(msg, ServerNotification)`, `isinstance(msg, LoggingMessageNotification)`, 멤버 클래스에 대한 `match`/`case`는 계속 동작합니다(`TypeAliasType`이 된 `ElicitationResult`와는 다름. [`ElicitationResult`에 대한 `isinstance()` 검사에서 `TypeError`가 발생함](#isinstance-checks-against-elicitationresult-raise-typeerror) 참고).

SDK가 전달하는 값은 멤버 인스턴스 자체이므로 `.root` 접근을 삭제하세요. 예를 들어 `message_handler`는 이제 알림을 직접 받습니다(v1 코드는 `AttributeError: 'LoggingMessageNotification' object has no attribute 'root'`로 실패함).

```python
# Before (v1)
if isinstance(message, ServerNotification):
    if isinstance(message.root, LoggingMessageNotification):
        print(message.root.params.data)

# After (v2)
if isinstance(message, LoggingMessageNotification):
    print(message.params.data)
```

사용자 정의 트랜스포트와 `EventStore` 구현도 같은 규칙을 따릅니다. `mcp.shared.message.SessionMessage`는 멤버를 직접 받고(`SessionMessage(JSONRPCMessage(JSONRPCNotification(...)))`가 아니라 `SessionMessage(JSONRPCNotification(...))`), 원시 JSON은 `JSONRPCMessage.model_validate_json(raw)` 대신 `jsonrpc_message_adapter.validate_json(raw)`로 파싱합니다.

### `RequestParams.Meta`가 `RequestParamsMeta` TypedDict로 대체됨

중첩된 `RequestParams.Meta` Pydantic 모델 클래스가 최상위 `RequestParamsMeta` TypedDict로 대체되었습니다. 이는 요청 핸들러의 `ctx.meta` 필드와 이 타입을 임포트하거나 참조하는 모든 코드에 영향을 줍니다.

**주요 변경 사항:**

- `RequestParams.Meta`(Pydantic 모델) → `RequestParamsMeta`(TypedDict)
- 어트리뷰트 접근(`meta.progressToken`) → 딕셔너리 접근(`meta.get("progress_token")`)
- `progressToken: ProgressToken | None = None` 필드는 이제 `progress_token: NotRequired[ProgressToken]` 키임

**요청 컨텍스트 핸들러에서:**

```python
# Before (v1)
@server.call_tool()
async def handle_tool(name: str, arguments: dict) -> list[TextContent]:
    ctx = server.request_context
    if ctx.meta and ctx.meta.progressToken:
        await ctx.session.send_progress_notification(ctx.meta.progressToken, 0.5, 100)

# After (v2)
async def handle_call_tool(ctx: ServerRequestContext, params: CallToolRequestParams) -> CallToolResult:
    if ctx.meta and "progress_token" in ctx.meta:
        await ctx.session.send_progress_notification(ctx.meta["progress_token"], 0.5, 100)
    ...

server = Server("my-server", on_call_tool=handle_call_tool)
```

중첩된 `NotificationParams.Meta` 클래스도 없어졌습니다. 알림의 `_meta`는 이제 일반 `dict[str, Any]`입니다. 매개변수를 생성할 때 딕셔너리를 전달하고(`ProgressNotificationParams(progress_token=..., progress=0.5, _meta={"traceparent": ...})`), 추가 항목은 어트리뷰트 접근 대신 딕셔너리 접근(`params.meta["traceparent"]`)으로 읽으세요. JSON 전송 형식은 변경되지 않았습니다.

### `SUPPORTED_PROTOCOL_VERSIONS` 사용 중단, `LATEST_PROTOCOL_VERSION`의 의미 변경

`SUPPORTED_PROTOCOL_VERSIONS`는 사용 중단되었습니다. 이제 `HANDSHAKE_PROTOCOL_VERSIONS`(initialize 핸드셰이크 버전)와 `MODERN_PROTOCOL_VERSIONS`(요청별 봉투 버전)의 합집합입니다. "initialize 핸드셰이크가 받아들이는 버전"이라는 의미로 사용하고 있었다면 `HANDSHAKE_PROTOCOL_VERSIONS`로 전환하세요. 이 튜플에서 파생된 이름 있는 스칼라 `LATEST_HANDSHAKE_VERSION`, `LATEST_MODERN_VERSION`, `OLDEST_SUPPORTED_VERSION`도 이제 함께 내보내므로, 튜플을 직접 인덱싱하는 대신 이를 사용하세요. 모두 `mcp.types.version`(`mcp_types.version`의 별칭, 이전에는 `mcp.shared.version`)에 있습니다. `from mcp.types.version import HANDSHAKE_PROTOCOL_VERSIONS`와 같이 임포트합니다.

`LATEST_PROTOCOL_VERSION`도 값과 의미가 변경되었습니다. v1에서는 초기화 중에 클라이언트가 제안하는 버전인 `"2025-11-25"`였습니다. v2에서는 SDK가 모든 세대를 통틀어 지원하는 최신 리비전이며, 현재 `"2026-07-28"`로 initialize 핸드셰이크가 협상할 수 없는 버전입니다. 직접 만든 `initialize` 요청에서 이를 제안했거나 협상된 버전을 이와 비교했다면 대신 `LATEST_HANDSHAKE_VERSION`을 사용하세요. 이 튜플들은 이제 실제로 튜플이므로(v1에서 `SUPPORTED_PROTOCOL_VERSIONS`는 `list`였음) 리스트와 연결하는 것 같은 리스트 전용 작업에서는 `TypeError`가 발생합니다.

### `McpError`의 이름이 `MCPError`로 변경됨

SDK 전체에서 사용하는 MCP 약어 스타일과 일관된 이름을 위해 `McpError` 예외 클래스의 이름이 `MCPError`로 변경되었습니다.

**이전(v1):**

```python
from mcp.shared.exceptions import McpError

try:
    result = await session.call_tool("my_tool")
except McpError as e:
    print(f"Error: {e.error.message}")
```

**이후(v2):**

```python
from mcp.shared.exceptions import MCPError

try:
    result = await session.call_tool("my_tool")
except MCPError as e:
    print(f"Error: {e.message}")
```

`MCPError`는 최상위 `mcp` 패키지에서도 내보냅니다.

```python
from mcp import MCPError
```

생성자 시그니처도 변경되었습니다. 이제 `ErrorData`를 감싸는 대신 `code`, `message`, 선택적 `data`를 직접 받습니다.

**이전(v1):**

```python
from mcp.shared.exceptions import McpError
from mcp.types import ErrorData, INVALID_REQUEST

raise McpError(ErrorData(code=INVALID_REQUEST, message="bad input"))
```

**이후(v2):**

```python
from mcp.shared.exceptions import MCPError
from mcp.types import INVALID_REQUEST

raise MCPError(INVALID_REQUEST, "bad input")
# or, if you already have an ErrorData:
raise MCPError.from_error_data(error_data)
```

### `JSONRPCError.id`가 이제 `RequestId | None`임

v1에서 `JSONRPCError.id`의 타입은 `str | int`였으므로, JSON-RPC 2.0이 허용하는데도 `"id": null`인 오류 응답은 유효성 검사에 실패했습니다(파싱 오류처럼 수신자가 요청 id를 결정할 수 없으면 id가 null임). v2에서 이 필드는 `RequestId | None`입니다. 여전히 필수이지만 `None`이 허용되며, `jsonrpc_message_adapter`는 id가 null인 오류를 `JSONRPCError`로 파싱합니다.

**이전(v1):**

```python
from mcp.types import JSONRPCMessage

# Raised ValidationError: id could not be None
JSONRPCMessage.model_validate(
    {"jsonrpc": "2.0", "id": None, "error": {"code": -32700, "message": "Parse error"}}
)
```

**이후(v2):**

```python
from mcp.types import PARSE_ERROR, ErrorData, JSONRPCError, jsonrpc_message_adapter

message = jsonrpc_message_adapter.validate_python(
    {"jsonrpc": "2.0", "id": None, "error": {"code": -32700, "message": "Parse error"}}
)
assert isinstance(message, JSONRPCError) and message.id is None

# Constructing one: `id` is required but nullable
JSONRPCError(jsonrpc="2.0", id=None, error=ErrorData(code=PARSE_ERROR, message="Parse error"))
```

id가 null인 오류 응답을 받아들이거나 합성하던 심(shim)은 모두 삭제하세요. `error.id`가 항상 `str | int`라고 가정하던 코드는 이제 `None`을 처리해야 하며, v1이 `"id": null`을 거부하는 것을 고정한 테스트는 이제 유효성 검사가 성공하므로 실패합니다.

## MCPServer(이전의 FastMCP)

### `FastMCP`의 이름이 `MCPServer`로 변경됨

`FastMCP` 클래스는 SDK의 주요 서버 클래스라는 역할을 더 잘 반영하도록 `MCPServer`로 이름이 변경되었습니다. 이름과 임포트 경로 외에 클래스의 변경 사항은 이어지는 섹션에서 다루며, [`MCPServer`에서 변경되지 않은 것](#what-is-unchanged-on-mcpserver)에는 그대로 이어지는 일상적인 표면이 나열되어 있습니다.

**이전(v1):**

```python
from mcp.server.fastmcp import FastMCP

mcp = FastMCP("Demo")
```

**이후(v2):**

```python
from mcp.server.mcpserver import MCPServer, Context

mcp = MCPServer("Demo")
```

`Context`는 도구, 리소스, 프롬프트에 주입되는 `ctx` 매개변수의 타입 어노테이션입니다(아래 [`get_context()` 제거됨](#mcpserverget_context-removed) 참고). `ctx.fastmcp` 프로퍼티는 이제 `ctx.mcp_server`입니다.

`mcp.server.fastmcp.*` 아래의 모든 서브모듈은 이제 같은 구조로 `mcp.server.mcpserver.*` 아래에 있습니다. 일반적인 임포트는 다음과 같습니다.

- `Image`, `Audio`: `mcp.server.mcpserver`(또는 `.utilities.types`)에서 임포트
- `Icon`: `mcp.server.mcpserver`나 `mcp.types`에서 임포트(최상위 `mcp` 내보내기가 아님). [snake_case 이름 변경](#field-names-changed-from-camelcase-to-snake_case)에 따라 `mimeType` 필드는 이제 `mime_type`이지만, `mimeType=` 키워드 인수로도 여전히 생성할 수 있음
- `Message`, `UserMessage`, `AssistantMessage`: `mcp.server.mcpserver.prompts.base`에서 임포트
- `ToolError`, `ResourceError`: `mcp.server.mcpserver.exceptions`에서 임포트
- `MCPServerError`(`FastMCPError`에서 이름 변경됨): `mcp.server.mcpserver.exceptions`에서 임포트

`mcp.server.fastmcp`나 그 아래의 어떤 것이든 임포트하면 `ModuleNotFoundError`가 발생하므로(최신 2.x 릴리스에서는 메시지에 이 섹션으로의 링크가 포함됨), v1 임포트를 감싼 기존의 `except ImportError`나 `except ModuleNotFoundError` 대체 처리는 계속 동작합니다.

### `MCPServer`에서 변경되지 않은 것

이 섹션에서 다루는 변경 사항을 제외하면 일상적인 `FastMCP` 표면은 `MCPServer`에 그대로 이어집니다.

- **데코레이터.** `@mcp.tool()`, `@mcp.resource()`, `@mcp.prompt()`, `@mcp.completion()`은 v1과 같은 인수와 핸들러 시그니처를 받습니다. 저수준 [`on_completion` 형태 변경](#lowlevel-server-decorator-based-handlers-replaced-with-constructor-on_-params)은 저수준 `Server`에만 적용됩니다. 고수준 `@mcp.completion()` 핸들러는 여전히 `(ref, argument, context)`로 호출됩니다.
- **도구 반환값 처리.** 반환된 `CallToolResult`(`Annotated[CallToolResult, YourModel]` 출력 스키마와 `_meta` 포함)는 그대로 전달되고, `Image`와 `Audio`는 이전과 같이 콘텐츠 블록으로 변환되며, 이미 만들어진 콘텐츠 블록은 그대로 유지되고, 딕셔너리, 리스트, 스칼라, 모델 반환값은 같은 규칙에 따라 `content`와 `structured_content`로 감싸집니다.
- **목록 조회와 등록 메서드.** `list_tools()`, `list_resources()`, `list_resource_templates()`, `list_prompts()`는 같은 리스트를 반환하고 여전히 프로토콜 핸들러가 호출하는 메서드이므로, 서브클래스의 재정의도 여전히 적용됩니다. `add_tool()`, `add_resource()`, `add_prompt()`는 변경되지 않았습니다.
- **헬퍼.** `Image.to_image_content()`, `Audio.to_audio_content()`와 프롬프트의 `Message`, `UserMessage`, `AssistantMessage` 클래스입니다.
- **수명 주기.** `lifespan=` 생성자 인수와 `ctx.request_context.lifespan_context`는 이전과 같이 동작하며, 클래스는 여전히 수명 주기 결과에 대해 제네릭입니다. `FastMCP[MyState]`는 `MCPServer[MyState]`가 됩니다. (`Context` 자체의 타입 매개변수는 변경되었습니다. [`RequestContext` 타입 매개변수 단순화](#requestcontext-type-parameters-simplified)를 참고하세요.)
- **도구 내부 구조.** `Tool`, `Tool.from_function()`, `FuncMetadata`, `ArgModelBase`, `func_metadata()`는 v1의 형태를 유지합니다. 한 가지 변경 사항은 [아래](#mcpservercall_tool-read_resource-get_prompt-now-accept-a-context-parameter)에서 설명하는, 이제 필수가 된 `Tool.run()`의 `context` 인수입니다.
- **보조 임포트 경로.** `TransportSecuritySettings`(`mcp.server.transport_security`)와 `AcceptedElicitation`/`DeclinedElicitation`/`CancelledElicitation`(`mcp.server.elicitation`)은 이동하지 않았습니다. 서버 인증 표면의 목록은 [변경되지 않은 인증 표면](#unchanged-auth-surfaces)에 있습니다.

### 기본 서버 이름이 `FastMCP`에서 `mcp-server`로 변경됨

이름 없이 생성한 서버의 기본 이름은 이제 `FastMCP` 대신 `mcp-server`입니다. 이는 initialize 결과에서 `serverInfo.name`으로 클라이언트에 보고되는 이름이므로 클라이언트 UI, 로그, 모니터링에 표시됩니다. 이 변경으로 예외가 발생하지는 않으며, 마이그레이션한 서버가 다른 정체성을 보고할 뿐입니다.

**이전(v1):**

```python
from mcp.server.fastmcp import FastMCP

mcp = FastMCP()  # serverInfo.name == "FastMCP"
```

**이후(v2):**

```python
from mcp.server.mcpserver import MCPServer

mcp = MCPServer()  # serverInfo.name == "mcp-server"
```

테스트 스위트가 initialize 결과를 검증하거나, 구성이나 허용 목록의 키로 `serverInfo.name`을 사용하는 것이 있다면 이름을 명시적으로 전달하세요. `MCPServer("FastMCP")`는 이전 값을 유지하지만, 서버의 실제 이름을 사용하는 것이 더 좋습니다.

### `MCPServer` 생성자: 위치 매개변수에 `title`, `description`, `version`이 추가됨

생성자의 위치 매개변수 순서가 변경되었습니다. v2는 `instructions` 앞에 `title`과 `description`을, `icons` 뒤에 `version`을 삽입하므로 이제 순서는 `name`, `title`, `description`, `instructions`, `website_url`, `icons`, `version`입니다. v1에서의 순서는 `name`, `instructions`, `website_url`, `icons`였습니다.

두 자리가 모두 `str | None`이므로 `instructions`를 위치 인수로 전달한 v1 호출은 v2에서도 여전히 오류 없이 실행됩니다. 대신 텍스트는 조용히 `title`에 들어갑니다. 서버는 이를 `serverInfo.title`로 보내고, 클라이언트가 모델에 제공하는 initialize 결과의 `instructions`는 더 이상 보내지 않습니다.

**이전(v1):**

```python
from mcp.server.fastmcp import FastMCP

# Second positional parameter is instructions
mcp = FastMCP("Demo", "You answer questions about the weather.")
```

**이후(v2):**

```python
from mcp.server.mcpserver import MCPServer

mcp = MCPServer("Demo", instructions="You answer questions about the weather.")
```

`name`은 위치 인수로 유지하고 나머지는 모두 키워드로 전달하세요.

### 버전이 없는 서버가 빈 버전을 보고함

v1에서 `version` 없이 생성한 서버는 `initialize` 결과의 `serverInfo`에 설치된 `mcp` 패키지의 버전을 자신의 버전으로 보고했습니다. v2에서는 대신 빈 문자열을 보고합니다. SDK의 버전은 서버의 버전이 아니기 때문입니다. 서버를 올바르게 식별하려면 `Server(...)`나 `MCPServer(...)`에 `version="..."`을 전달하세요. 이 필드는 표시 전용이므로 어느 쪽이든 문제가 생기지는 않습니다.

### MCPServer에서 `mount_path` 매개변수 제거됨

`mount_path` 매개변수가 `MCPServer.__init__()`, `MCPServer.run()`, `MCPServer.run_sse_async()`, `MCPServer.sse_app()`에서 제거되었습니다. `Settings` 클래스에서도 제거되었습니다.

SSE 트랜스포트가 이미 ASGI의 표준 `root_path` 메커니즘을 통해 하위 경로 마운트를 처리하므로 이 매개변수는 중복이었습니다. Starlette의 `Mount("/path", app=mcp.sse_app())`를 사용하면 Starlette가 ASGI 스코프에 `root_path`를 자동으로 설정하고, `SseServerTransport`가 이를 사용해 올바른 메시지 엔드포인트 경로를 구성합니다.

### 트랜스포트별 매개변수가 MCPServer 생성자에서 run()/앱 메서드로 이동됨

트랜스포트별 매개변수가 `MCPServer` 생성자에서 `run()`, `sse_app()`, `streamable_http_app()`으로 이동되어, 트랜스포트 구성은 서버를 시작하거나 만들 때 전달합니다. 생성자의 나머지는 변경되지 않았습니다. 정체성(`name`, `instructions`, `website_url`, `icons`와 [위에서](#mcpserver-constructor-title-description-and-version-added-to-the-positional-parameters) 다룬 새로 추가된 위치 매개변수 `title`, `description`, `version`), 인증(`auth`, `token_verifier`, `auth_server_provider`), `lifespan`, `dependencies`, `tools`, `debug`, `log_level`, `warn_on_duplicate_*` 플래그가 이에 해당합니다. 새 키워드 전용 매개변수(`resources`, `extensions`, `resource_security`, `request_state_security`, `cache_hints`, `subscriptions`, `middleware`)는 추가된 것입니다.

**이동된 매개변수:**

- `host`, `port` - HTTP 서버 바인딩이며 `run()`에만 있습니다. 앱 팩토리에는 `port`가 없지만(`streamable_http_app(port=...)`에서는 `TypeError`가 발생하며, 마운트된 앱은 바깥쪽 ASGI 서버가 바인딩하는 곳에 바인딩됨), DNS 리바인딩 보호를 자동으로 활성화할지 결정하는 데만 사용하는 `host`(기본값 `"127.0.0.1"`)는 받습니다(아래 참고 사항 참고)
- `sse_path`, `message_path` - SSE 트랜스포트 경로이며 `run(transport="sse", ...)`와 `sse_app()`에 있습니다
- `streamable_http_path` - StreamableHTTP 엔드포인트 경로이며 `run(transport="streamable-http", ...)`와 `streamable_http_app()`에 있습니다
- `json_response`, `stateless_http` - StreamableHTTP 동작이며 같은 두 곳에 있습니다. 각각 서버에서 클라이언트로의 채널도 제거합니다. [서버가 시작한 샘플링, 사용자 입력 요청, 루트에서 `NoBackChannelError`가 발생함](#server-initiated-sampling-elicitation-and-roots-raise-nobackchannelerror)을 참고하세요
- `max_request_body_size` - HTTP 요청 본문 제한이며, 두 HTTP 트랜스포트의 `run()`과 두 앱 메서드에 있습니다
- `event_store`, `retry_interval` - StreamableHTTP 이벤트 처리이며 같은 두 곳에 있습니다
- `transport_security` - DNS 리바인딩 보호이며, 두 HTTP 트랜스포트의 `run()`과 두 앱 메서드에 있습니다

`run()`은 트랜스포트별로 `@overload`되어 있으므로 타입 검사기가 각 트랜스포트가 받는 키워드의 유효성을 검사합니다(`transport="stdio"`는 아무것도 받지 않음). 런타임에 HTTP 트랜스포트는 시작할 때 인식되지 않는 키워드가 있으면 `TypeError`를 발생시킵니다.

**이전(v1):**

```python
from mcp.server.fastmcp import FastMCP

# Transport params in constructor
mcp = FastMCP("Demo", json_response=True, stateless_http=True)
mcp.run(transport="streamable-http")

# Or for SSE
mcp = FastMCP("Server", host="0.0.0.0", port=9000, sse_path="/events")
mcp.run(transport="sse")
```

**이후(v2):**

```python
from mcp.server.mcpserver import MCPServer

# Transport params passed to run()
mcp = MCPServer("Demo")
mcp.run(transport="streamable-http", host="0.0.0.0", port=9000, json_response=True, stateless_http=True)

# Or for SSE
mcp = MCPServer("Server")
mcp.run(transport="sse", host="0.0.0.0", port=9000, sse_path="/events")
```

**마운트된 앱의 경우:**

Starlette 앱에 마운트할 때는 트랜스포트 매개변수를 `streamable_http_app()`에 전달합니다. v1에서와 마찬가지로 호스트 앱의 lifespan이 `mcp.session_manager.run()`에 진입해야 합니다. 마운트된 하위 앱 자체의 lifespan은 실행되지 않으므로 세션 관리자를 시작하는 다른 것이 없기 때문입니다.

```python
import contextlib

# Before (v1)
from mcp.server.fastmcp import FastMCP

mcp = FastMCP("App", json_response=True)

# After (v2)
from mcp.server.mcpserver import MCPServer

mcp = MCPServer("App")


# Unchanged from v1: the host app's lifespan runs the session manager
@contextlib.asynccontextmanager
async def lifespan(app: Starlette):
    async with mcp.session_manager.run():
        yield


# Before (v1)
app = Starlette(routes=[Mount("/", app=mcp.streamable_http_app())], lifespan=lifespan)

# After (v2)
app = Starlette(routes=[Mount("/", app=mcp.streamable_http_app(json_response=True))], lifespan=lifespan)
```

`lifespan=lifespan`이 없으면 앱은 시작되지만 마운트된 경로에 대한 모든 요청이 `RuntimeError: Task group is not initialized. Make sure to use run().`으로 실패합니다. `mcp.session_manager`는 v1의 `FastMCP.session_manager`와 같은 공개 프로퍼티이며, 여전히 `streamable_http_app()`을 호출한 후에만 존재하므로 라우트는 모듈 수준에서 만들고 관리자는 lifespan 안에서만 다루세요. 한 앱에 여러 서버를 두는 것을 포함한 전체 패턴은 [기존 앱에 추가하기](run/asgi.md)를 참고하세요.

v2에는 트랜스포트 구성을 담는 설정 객체가 없으므로, 서버를 구성하는 모듈이 ASGI 앱을 만드는 모듈과 다르면 키워드를 직접 전달하세요. 예를 들어 서버 정의 옆에 `build_app = functools.partial(mcp.streamable_http_app, json_response=True, stateless_http=True)`를 두고 마운트하는 곳에서 `Mount("/", app=build_app())`를 사용합니다.

**참고:** `host`가 `127.0.0.1`, `localhost`, `::1`이고 `transport_security`를 전달하지 않으면 DNS 리바인딩 보호가 자동으로 활성화됩니다. 이제 이 동작은 생성자 대신 `sse_app()`과 `streamable_http_app()`에서 일어나며, 이들의 기본값이 `host="127.0.0.1"`이므로 마운트된 앱에서는 구성할 때까지 보호가 켜져 있습니다. 자동 허용 목록 항목은 `host:port` 패턴(`127.0.0.1:*`, `localhost:*`, `[::1]:*`)이므로, `Host` 헤더에 포트가 없는 요청(일부 프로세스 내 테스트 클라이언트는 포트 없이 `Host: localhost`를 보냄)은 `421 Invalid Host header`로 거부됩니다. 실제 호스트 이름을 서비스하려면 `transport_security=TransportSecuritySettings(allowed_hosts=[...], allowed_origins=[...])`(`mcp.server.transport_security`에서 임포트)를 전달하세요. [배포와 확장](run/deploy.md) 및 [문제 해결](troubleshooting.md)에서 허용 목록과 `421`을 자세히 다룹니다.

`Settings`(`mcp.settings`가 담는 것)에는 이제 생성자가 소유하는 필드인 `debug`, `log_level`, `warn_on_duplicate_*` 플래그, `dependencies`, `lifespan`, `auth`만 있습니다. 생성 후 `mcp.settings`를 통해 트랜스포트 값을 변경하고 있었다면(예: `mcp.settings.port = 9000`) 대신 `run()` / `sse_app()` / `streamable_http_app()`에 전달하세요. 제거된 필드에 할당하면 이제 `ValueError: "Settings" object has no field "port"`가 발생합니다. `settings.lifespan`은 생성 시점에 한 번만 읽으므로 이후에 다시 할당해도 효과가 없습니다. `streamable_http_app()`을 호출한 후에는 앱을 만들 때 사용한 값이 런타임 객체에 있습니다(예: `mcp.session_manager.stateless`, `mcp.session_manager.json_response`).

### `MCP_*` 환경 변수와 `.env` 파일을 더 이상 읽지 않음

`Settings` 독스트링은 `MCP_*` 환경 변수와 `.env` 파일을 통한 구성(예: `MCP_DEBUG=true`)을 안내했지만, 생성자 인수가 항상 우선했으므로 이러한 환경 변수는 실제로 적용된 적이 없습니다. `Settings`는 이제 `pydantic-settings`의 `BaseSettings`가 아니라 일반 Pydantic 모델이며, `pydantic-settings`는 더 이상 SDK의 의존성이 아닙니다.

환경 변수 기반 구성을 원하면 환경 변수를 직접 읽어 값을 생성자에 전달하세요.

```python
import os

from mcp.server.mcpserver import MCPServer

mcp = MCPServer("Demo", debug=os.environ.get("MCP_DEBUG") == "true")
```

직접 작성한 코드에서 `pydantic-settings`를 사용한다면 프로젝트의 의존성에 직접 추가하세요.

### Streamable HTTP 요청 본문이 4 MiB로 제한됨

V2는 Streamable HTTP POST 본문에 기본값 4 MiB 제한을 적용하며, 이 제한을 초과하면 JSON을 파싱하거나 세션을 만들기 전에 HTTP 413을 반환합니다.

대부분의 서버에는 마이그레이션이 필요하지 않습니다. 애플리케이션이 의도적으로 더 큰 MCP 메시지를 받는다면 `run()`이나 `streamable_http_app()`에 명시적인 바이트 제한을 설정하세요.

```python
mcp.run(transport="streamable-http", max_request_body_size=8 * 1024 * 1024)
```

제한은 양수여야 하며 레거시 세션 기반 요청과 V2의 모던 단일 교환 요청 모두에 적용됩니다. 애플리케이션에 실제로 필요한 가장 작은 값을 유지하세요.

### Streamable HTTP: 이제 관리자 시작 시 lifespan에 한 번 진입함

streamable HTTP(상태 유지 또는 `stateless_http=True`)를 제공할 때, 서버의 `lifespan` 컨텍스트 관리자는 이제 `StreamableHTTPSessionManager.run()`이 시작될 때 한 번 진입하며 그 결과 상태는 모든 세션과 요청에서 공유됩니다. 이전에는 각 세션(상태 유지)이나 각 요청(무상태)이 독립적으로 `lifespan`에 진입하고 종료했습니다.

프로세스 전체 상태(연결 풀, 캐시, 백그라운드 작업)를 설정하는 lifespan은 영향을 받지 않으며, 이제 세션/요청마다가 아니라 한 번만 실행됩니다. lifespan이 연결별 리소스를 획득하고 있었다면 획득을 핸들러 본문으로 옮기세요. 연결별 정리는 연결의 `exit_stack`에서 해야 합니다(고수준 `@mcp.tool()` 핸들러에서 접근하는 공개된 방법은 계획되어 있음).

### Streamable HTTP: 세션 관리자, `EventStore`, 무상태 모드는 변경되지 않음

`run()`/`streamable_http_app()`으로 이동한 생성자 매개변수와 위의 lifespan 변경을 제외하면, 서버 측 Streamable HTTP 메커니즘은 v1과 같습니다.

- `mcp.server.streamable_http`는 여전히 `EventStore` ABC(`store_event()`, `replay_events_after()`), `EventMessage`, `EventCallback`, `EventId`, `StreamId`를 변경되지 않은 시그니처로 내보냅니다. 사용자 정의 `EventStore`는 변경 없이 계속 `mcp.types`에서 `JSONRPCMessage`를 임포트합니다.
- `StreamableHTTPSessionManager`는 생성자와 `run()` / `handle_request()` 메서드를 유지합니다([저수준 `Server`: 변경되지 않은 것](#lowlevel-server-what-did-not-change) 참고). `stateless=` 매개변수는 제거된 [`Server.run(stateless=)` 플래그](#serverrun-no-longer-takes-a-stateless-flag)와 관련이 없습니다.
- `mcp.session_manager`는 `streamable_http_app()`을 호출한 후 여전히 같은 `stateless`, `json_response`, `event_store`, `retry_interval` 어트리뷰트를 갖는 관리자를 반환합니다.
- `stateless_http=True`는 여전히 `Mcp-Session-Id`와 요청 사이에 유지되는 상태 없이 새 트랜스포트로 각 요청을 처리합니다. `ctx.close_sse_stream()`과 `ctx.close_standalone_sse_stream()`은 핸들러 `Context`에서 여전히 사용할 수 있습니다.

비공개 어트리뷰트만 이동했습니다. `mcp._mcp_server`는 이제 `mcp._lowlevel_server`이고([`MCPServer`에서 저수준 핸들러 등록하기](#registering-lowlevel-handlers-from-mcpserver) 참고), `_session_manager`는 이제 그 저수준 `Server`에 있습니다. 둘 중 어느 것보다 공개 프로퍼티 `mcp.session_manager`를 사용하세요.

### `MCPServer.get_context()` 제거됨

`MCPServer.get_context()`가 제거되었습니다. 이제 컨텍스트는 프레임워크가 주입하고 명시적으로 전달되며, 읽어 올 수 있는 암묵적인 ContextVar는 없습니다.

**도구/리소스/프롬프트 안에서 `get_context()`를 호출하고 있었다면:** 대신 `ctx: Context` 매개변수 주입을 사용하세요.

**이전(v1):**

```python
@mcp.tool()
async def my_tool(x: int) -> str:
    ctx = mcp.get_context()
    await ctx.report_progress(1, 2)
    return str(x)
```

**이후(v2):**

```python
from mcp.server.mcpserver import Context

@mcp.tool()
async def my_tool(x: int, ctx: Context) -> str:
    await ctx.report_progress(1, 2)
    return str(x)
```

### 동기 핸들러 함수가 이제 워커 스레드에서 실행됨

v1에서 동기(`def`) 도구, 리소스, 프롬프트 함수는 이벤트 루프에서 인라인으로 호출되었으므로, 본문이 블로킹되면(동기 클라이언트를 사용한 HTTP 호출, `time.sleep()`, 무거운 계산) 서버에서 진행 중인 다른 모든 요청이 멈췄습니다. v2에서 SDK는 `anyio.to_thread.run_sync()`를 통해 워커 스레드에서 동기 핸들러 함수를 실행합니다. `async def` 핸들러는 변경되지 않았습니다. 리졸버 함수(`Resolve(...)`)도 같은 규칙을 따릅니다.

대부분의 서버는 단순히 동시성을 얻습니다. 동기 핸들러가 이벤트 루프 스레드에서 실행되는 데 의존했다면 주의해서 이식하세요.

- 스레드에 종속된 상태(시작 코드와 공유하는 스레드 로컬, 이벤트 루프의 스레드에서만 다루던 스레드 안전하지 않은 객체)를 이제 워커 스레드에서 다루게 됩니다.
- 동기 핸들러 본문 안의 `asyncio.get_running_loop()`에서는 `RuntimeError`가 발생합니다. 워커 스레드에는 실행 중인 루프가 없습니다.
- 동기 핸들러는 anyio의 기본 워커 스레드 제한까지 서로 동시에 실행될 수 있습니다.

핸들러를 이벤트 루프에 유지하려면 `async def`로 선언하세요.

### `MCPServer.call_tool()`이 `CallToolResult`를 반환함

`MCPServer.call_tool()`은 이제 `CallToolResult`(또는 다중 왕복 도구가 추가 입력을 요청할 때는 `InputRequiredResult`)를 반환합니다. 이전에는 `Sequence[ContentBlock] | dict[str, Any]`를 반환한다고 안내하면서 내부 변환 형태(단순 콘텐츠 시퀀스나 `(content, structured_content)` 튜플)를 노출해, 호출자가 직접 `CallToolResult`를 다시 조립해야 했습니다.

`MCPServer.call_tool()`을 직접 호출한다면 결과 타입에 따라 분기하는 대신 반환된 `CallToolResult`에서 `.content`와 `.structured_content`를 읽으세요.

### `MCPServer.get_prompt()`와 `read_resource()`가 `InputRequiredResult`를 반환할 수 있음

위의 `call_tool()`과 마찬가지로 `MCPServer.get_prompt()`는 이제 `GetPromptResult | InputRequiredResult`를 반환하고 `MCPServer.read_resource()`는 `Iterable[ReadResourceContents] | InputRequiredResult`를 반환합니다. 2026-07-28에서는 `@mcp.prompt()` 함수나 `@mcp.resource()` 템플릿 함수가 먼저 클라이언트 입력을 요청하기 위해 `InputRequiredResult`로 응답할 수 있습니다([다중 왕복 요청](handlers/multi-round-trip.md) 참고). 이 메서드들을 직접 호출한다면 `isinstance`로 타입을 좁히세요(또는 프롬프트와 리소스 함수가 이를 반환하지 않는다면 `assert not isinstance(result, InputRequiredResult)` 사용). `Prompt.render()`와 `ResourceTemplate.create_resource()`도 같은 유니언을 반환합니다.

핸들러 안의 `ctx.read_resource()`는 변경되지 않았습니다. 여전히 콘텐츠를 반환하며, 리소스가 입력을 요청하면 `RuntimeError`를 발생시킵니다.

### `MCPServer.call_tool()`, `read_resource()`, `get_prompt()`가 이제 `context` 매개변수를 받음

`MCPServer.call_tool()`, `MCPServer.read_resource()`, `MCPServer.get_prompt()`는 이제 선택적 `context: Context | None = None` 매개변수를 받습니다. 프레임워크는 일반적인 요청 처리 중에 이를 자동으로 전달합니다. 이 메서드들을 직접 호출하면서 `context`를 생략하면 활성 요청이 없는 Context가 생성됩니다. `ctx`를 사용하지 않는 도구는 정상적으로 동작하지만, `ctx.session`, `ctx.request_id` 등을 사용하려고 하면 예외가 발생합니다.

내부 계층(`ToolManager.call_tool`, `Tool.run`, `Prompt.render`, `ResourceTemplate.create_resource` 등)은 이제 `context`를 위치 인수로 요구합니다.

### 리졸버를 거치는 요청에 모든 프로토콜 버전에서 클라이언트 지원 기능이 필요함

v1 서버는 대응하는 지원 기능을 선언하지 않은 클라이언트에도 사용자 입력 요청, 샘플링, 루트 요청을 보낼 수 있었습니다. 도구가 포함된 샘플링만 확인했습니다. v2에서 `Resolve(...)` 마커(`Elicit`, `Sample`, `ListRoots`)는 명세의 송신 규칙을 강제합니다. 선언되지 않은 지원 기능(폼 모드 `elicitation`, `sampling`, `roots`와 요청에 `tools`나 `tool_choice`가 있을 때의 `sampling.tools`)이 있으면 클라이언트가 처리할 수 없는 요청을 보내는 대신 `-32021` `MISSING_REQUIRED_CLIENT_CAPABILITY` JSON-RPC 오류로 호출이 실패합니다. 이는 활성 백채널이 있는 2025-11-25 세션에도 적용됩니다. 백채널이 없는 `2026-07-28` 이전 세션(무상태 HTTP 또는 `json_response=True`인 streamable HTTP)은 계속해서 백채널 없음 오류로 실패합니다. `2026-07-28`에서 리졸버는 백채널을 사용하지 않고 `InputRequiredResult`로 응답하므로 `-32021` 검사가 무조건 적용됩니다. 마이그레이션하려면 지원 기능을 선언하세요. SDK 클라이언트는 대응하는 콜백이 설정되면 `elicitation`, `sampling`, `roots`를 선언하며, `sampling.tools`에는 명시적인 `Client(sampling_capabilities=SamplingCapability(tools=...))`가 필요합니다. 리졸버 밖에서 직접 호출하는 `ctx.elicit()`와 `ctx.session.*`은 `create_message`에 대한 기존 도구 검사를 포함해 이전 동작을 유지합니다.

### `@mcp.tool()` 핸들러에서 발생한 `MCPError`가 이제 JSON-RPC 오류로 나타남

`@mcp.tool()` 핸들러 안에서 `MCPError`(또는 그 서브클래스)를 발생시키면 이제 발생시킨 `code`, `message`, `data`가 그대로 유지된 최상위 JSON-RPC 오류 응답이 생성됩니다. 이전에는 도구 래퍼가 이를 다른 예외처럼 잡아 `CallToolResult(isError=True)`를 반환했고, 오류 코드와 구조화된 `data`는 버려졌습니다. 유일한 예외는 v1이 이미 JSON-RPC 오류로 다시 발생시키던 `UrlElicitationRequiredError`이며, 그 동작은 변경되지 않았습니다.

`MCPError`는 `ErrorData`를 담는 SDK의 프로토콜 오류 타입입니다. 요청 자체를 거부해야 할 때(클라이언트 지원 기능 누락, 사용자 입력 요청 필요, 유효하지 않은 매개변수) 발생시키세요. 호출하는 LLM이 보고 대응해야 하는 도구 *실행* 실패의 경우 `ToolError`를 발생시키거나 `CallToolResult(is_error=True, ...)`를 직접 반환하세요.

클라이언트도 이 변경의 영향을 받습니다. `Client.call_tool()`과 `ClientSession.call_tool()`은 JSON-RPC 오류 응답을 받으면 예외를 발생시키므로, `MCPError`로 거부하는 도구는 이제 `isError=True`이고 `content`에 메시지가 있는 `CallToolResult`를 반환하는 대신 호출하는 쪽에서 `MCPError`를 발생시킵니다(`code`, `message`, `data`는 그대로 유지됨).

```python
# Before (v1)
result = await session.call_tool("book_flight", {"date": "yesterday"})
if result.isError:
    ...  # error text is in result.content

# After (v2)
try:
    result = await client.call_tool("book_flight", {"date": "yesterday"})
except MCPError as e:
    ...  # e.code, e.message, e.data
```

### 리소스를 찾을 수 없으면 `-32602`를 반환하고 리소스 조회에서 타입이 지정된 예외가 발생함(SEP-2164)

없는 리소스를 읽으면 이제 [SEP-2164](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2164)에 따라 `error.data`에 요청된 URI(`{"uri": ...}`)를 담아 JSON-RPC 오류 코드 `-32602`(유효하지 않은 매개변수)를 반환합니다. 이전에 서버는 `data` 없이 코드 `0`을 반환했습니다. 이제 클라이언트는 찾을 수 없음 오류를 다른 오류와 확실하게 구별할 수 있습니다. `ResourceNotFoundError`(`mcp.server.mcpserver.exceptions`에서 임포트)를 발생시키는 리소스 핸들러(정적 또는 템플릿)도 같은 응답을 생성합니다.

내부 조회에서는 이제 `ValueError` 대신 타입이 지정된 예외가 발생합니다. `ResourceManager.get_resource()`는 URI와 일치하는 리소스나 템플릿이 없으면 `ResourceNotFoundError`를 발생시키고, `ResourceTemplate.create_resource()`는 템플릿 함수가 실패하면 `ResourceError`를 발생시킵니다. 둘 다 `ValueError`의 서브클래스가 아니므로 `ValueError`를 잡는 호출자는 `ResourceNotFoundError` / `ResourceError`로 전환해야 합니다(둘 다 `mcp.server.mcpserver.exceptions`에서 임포트할 수 있으며, `ResourceNotFoundError`는 `ResourceError`의 서브클래스임).

### `Resource` 클래스가 알 수 없는 키워드 인수를 거부함

`Resource` 기본 클래스는 이제 `extra="forbid"`를 설정하므로, 모든 리소스 클래스(`TextResource`, `BinaryResource`, `FunctionResource`, `FileResource`, `HttpResource`, `DirectoryResource`와 직접 만든 서브클래스)는 인식되지 않는 키워드 인수를 조용히 버리는 대신 `ValidationError`를 발생시킵니다. 이전에는 오타가 있거나 이후 제거된 매개변수(아래의 `FileResource(is_binary=...)` 등)를 받아들이고 무시했습니다. 불필요한 키워드 인수를 제거하세요. 서브클래스가 임의의 추가 항목을 받아야 한다면 자체 `model_config = ConfigDict(extra="allow")`를 설정하세요.

### `FileResource.is_binary`가 `encoding`으로 대체됨

`FileResource`는 이전에 `is_binary: bool`을 받고 `mime_type`에서 기본값을 추측했습니다(`text/*` → 텍스트, 그 밖의 모든 것 → 바이트). 여기에서 두 가지 문제가 생겼습니다. `False`가 "지정되지 않음" 센티널 역할도 했기 때문에 `is_binary=False`를 실제로 설정할 수 없어서 `mime_type="application/json"`은 항상 base64 블롭으로 반환되었고, 텍스트 읽기는 인코딩 없이 `Path.read_text()`를 사용했으므로 플랫폼 로캘(Windows에서는 cp1252)을 따랐습니다.

이 필드는 이제 `encoding: str | None`입니다. 문자열은 "이 인코딩으로 디코딩해 텍스트로 제공"을 의미하고, `None`은 "바이트를 읽어 블롭으로 제공"을 의미합니다. 생략하면 `mime_type`에 선언된 `charset`이 있으면 그것이 기본값이고, 없으면 텍스트 MIME 타입(`text/*`, `application/json`, `application/xml`, 모든 `+json`/`+xml` 접미사)에는 `"utf-8-sig"`, 그 밖의 모든 것에는 `None`이 기본값입니다. 따라서 JSON과 XML 파일은 이제 아무 구성 없이 텍스트로 제공됩니다. `utf-8-sig`는 파일에 바이트 순서 표시가 있으면 이를 제거하는 일반 UTF-8이며, 선언된 `charset=`은 그대로 사용합니다.

제거된 `is_binary=` 인수를 전달하면 이제 조용히 무시되는 대신 생성 시점에 `ValidationError`가 발생합니다(위 섹션 참고). 철자가 잘못된 `encoding`도 처음 읽을 때가 아니라 생성 시점에 실패합니다.

확인해야 할 예외적인 경우가 두 가지 있습니다. *새로* 텍스트로 분류된 MIME 타입을 갖는 UTF-8이 아닌 파일(예: UTF-16 `application/xml`)은 이전에는 바이트 그대로 블롭으로 전송되었지만 이제 디코딩에 실패합니다. 그리고 플랫폼의 로캘 인코딩으로만 읽을 수 있었던 기존 `text/*` 파일(v1은 UTF-8이 아니라 로캘로 디코딩함)도 이제 실패합니다. 두 경우 모두 `encoding`을 파일의 실제 인코딩으로 설정하거나, 바이트를 블롭으로 제공하도록 `encoding=None`을 설정하세요.

**이전(v1):**

```python
FileResource(uri="file:///logo.png", path=logo, mime_type="image/png", is_binary=True)
FileResource(uri="file:///notes.txt", path=notes)  # text, decoded with the locale encoding
```

**이후(v2):**

```python
FileResource(uri="file:///logo.png", path=logo, mime_type="image/png")  # bytes, from mime_type
FileResource(uri="file:///notes.txt", path=notes)  # text, decoded as UTF-8 (BOM tolerated)
FileResource(uri="file:///data.json", path=data, mime_type="application/json")  # now text, not a blob
```

블롭을 강제하려면 `encoding=None`을, UTF-8이 아닌 텍스트 파일을 디코딩하려면 `encoding="latin-1"`(등)을 전달하세요.

### 리소스 템플릿: 일치 동작 변경

리소스 템플릿 일치가 [RFC 6570](https://datatracker.ietf.org/doc/html/rfc6570)을 지원하도록 다시 작성되었습니다. 여러 동작이 변경되었습니다.

**경로 안전성 검사가 기본적으로 적용됩니다.** 추출된 매개변수 값에 경로 구성 요소로 `..`이 있거나, 널 바이트가 있거나, 절대 경로(`/etc/passwd`, `C:\Windows`)처럼 보이면 이제 읽기가 실패합니다. 클라이언트는 "Unknown resource" 오류를 받고 템플릿 순회가 중지되므로, 엄격한 템플릿이 거부해도 이후의 관대한 템플릿으로 넘어가지 않습니다. 이 검사는 디코딩된 값에 대해 수행되므로 `..%2Fetc`, `%2E%2E`, `%00`도 잡아냅니다. `..`은 독립된 경로 구성 요소일 때만 표시되므로 `v1.0..v2.0`이나 `HEAD~3..HEAD` 같은 값은 영향을 받지 않습니다.

매개변수가 정당하게 절대 경로나 경로 탐색 시퀀스를 받아야 한다면 예외로 지정하세요.

```python
from mcp.server.mcpserver import ResourceSecurity

@mcp.resource(
    "inspect://file/{+target}",
    security=ResourceSecurity(exempt_params={"target"}),
)
def inspect_file(target: str) -> str: ...
```

**템플릿 리터럴과 구조적 구분자가 정확히 일치합니다.** 이전 일치기는 이스케이프 없이 정규 표현식을 만들었으므로 `.`이 모든 문자와 일치했고, 단순한 `{var}`가 `?`, `#`, `&`, `,`를 삼켰습니다. 이제 `data://v1.0/{id}`는 더 이상 `data://v1X0/42`와 일치하지 않고, `api://{id}`는 더 이상 `api://foo?x=1`과 일치하지 않습니다. 쿼리 매개변수를 캡처하려면 `api://{id}{?x}`를 사용하세요.

**`{var}`가 이제 빈 값과 일치합니다.** 단순 표현식은 0개 이상의 문자를 캡처하므로 `tickets://{ticket_id}`는 이제 `ticket_id=""`로 `tickets://`와 일치합니다(v1.x의 `[^/]+` 정규 표현식은 적어도 하나를 요구함). 이로써 빈 값에 대해 `match`가 `expand`를 왕복 변환하지만(RFC 6570은 빈 문자열을 아무것도 없는 것으로 확장함), 비어 있지 않은 값을 가정한 핸들러는 이를 명시적으로 검사해야 합니다.

**템플릿 구문 오류가 데코레이션 시점에 나타납니다.** 닫히지 않은 중괄호, 중복된 변수 이름, 지원되지 않는 구문은 처음 일치할 때 `re.error`를 발생시키는 대신 데코레이터가 실행될 때 `InvalidUriTemplate`을 발생시킵니다. 사이에 리터럴이 없는 두 변수도 거부됩니다. 일치 과정에서 하나가 끝나고 다음이 시작하는 위치를 알 수 없으므로 `{name}{+path}`에서는 예외가 발생합니다. `{name}/{+path}`로 작성하거나 자체 구분자를 내보내는 연산자를 사용하세요. `{+path}{.ext}`는 `.` 연산자가 둘 사이에 리터럴 `.`을 제공하므로 괜찮습니다. 템플릿 끝의 `{?...}`/`{&...}` 연속 구간에 있는 쿼리 변수(`match()`가 선택으로 취급하는 변수이며 `UriTemplate.query_variable_names`에 나열됨)에 바인딩된 핸들러 매개변수는 Python 기본값을 선언해야 합니다. 클라이언트가 이를 생략할 수 있으므로, 이를 요구하는 핸들러는 이제 해당 값이 빠진 첫 요청에서 실패하는 대신 데코레이터가 실행될 때 `ValueError`를 발생시킵니다. (앞에 `{?...}`가 없는 `{&...}` 표현식은 이 구간에 포함되지 않습니다. 엄격하게 일치시키고 생략할 수 없으며 기본값이 필요하지 않습니다.)

**Context만 받는 핸들러가 있는 정적 URI에서 이제 오류가 발생합니다.** 이전에는 템플릿이 아닌 URI와 `Context` 매개변수만 받는 핸들러의 조합이 등록되었지만 조용히 도달할 수 없는 상태였습니다(리소스를 읽을 수 없었음). 이제 데코레이션 시점에 `ValueError`가 발생합니다. 리소스 `Context` 주입은 템플릿에만 연결되어 있습니다. 대신 해야 할 일은 핸들러가 컨텍스트를 원했던 이유에 따라 다릅니다. lifespan이나 애플리케이션 상태(`ctx.request_context.lifespan_context`에서 읽던 것)의 경우 정적 핸들러는 일반 함수이므로, `lifespan`이 채우는 모듈 수준 객체(또는 클로저)에서 해당 상태를 읽으세요. 요청 자체와 관련된 것(로깅, 진행 상황, 세션)의 경우 `Context` 매개변수를 유지하고 템플릿 변수를 추가해 핸들러가 템플릿으로 등록되게 하세요. 선택적 쿼리 변수 하나면 충분하며, 단순한 `notes://recent` 읽기도 기본값이 채워진 상태로 여전히 일치합니다.

```python
@mcp.resource("notes://recent{?limit}")
async def recent_notes(ctx: Context, limit: int = 10) -> str: ...
```

이러한 리소스는 `resources/list`가 아니라 `resources/templates/list`에 표시됩니다.

전체 템플릿 구문, 보안 구성, 파일 시스템 안전 유틸리티는 [URI 템플릿](servers/uri-templates.md)을 참고하세요.

### `MCPServer`의 `Context` 로깅: `message`의 이름이 `data`로 변경되고 `extra`가 제거됨

고수준 `Context` 객체(`mcp.server.mcpserver.Context`)에서 `log()`, `.debug()`, `.info()`, `.warning()`, `.error()`는 이제 `message: str` 대신 `data: Any`를 받습니다. 이는 JSON으로 직렬화할 수 있는 모든 값을 허용하는 MCP 명세의 `LoggingMessageNotificationParams.data` 필드와 일치합니다. 편의 메서드의 시그니처에서 `extra` 매개변수가 제거되었습니다. v1에서 `extra`는 런타임에 동작한 적이 없으므로(키워드 인수가 `log()`로 전달되었지만 이를 받지 않아 `TypeError`가 발생함), 이 변경은 타입 검사는 통과했지만 해당 경로를 실행한 적이 없는 코드에만 영향을 줍니다. 구조화된 데이터는 `data`로 직접 전달하세요.

저수준 `ServerSession.send_log_message(data: Any)`는 이미 임의의 데이터를 받았으며 변경되지 않았습니다.

`Context.log()`는 이제 이전에 허용하던 네 가지뿐 아니라 `LoggingLevel` 타입을 통해 여덟 가지 [RFC 5424](https://datatracker.ietf.org/doc/html/rfc5424) 로그 수준(`debug`, `info`, `notice`, `warning`, `error`, `critical`, `alert`, `emergency`)을 모두 받습니다.

```python
# Before
await ctx.info("Connection failed", extra={"host": "localhost", "port": 5432})  # extra= type-checked but raised TypeError at runtime in v1
await ctx.log(level="info", message="hello")

# After
await ctx.info({"message": "Connection failed", "host": "localhost", "port": 5432})
await ctx.log(level="info", data="hello")
```

위치 인수 호출(`await ctx.info("hello")`)은 영향을 받지 않습니다.

이 헬퍼들 자체가 [SEP-2577](#roots-sampling-and-logging-methods-deprecated-sep-2577)에 따라 사용 중단되었고 호출할 때마다 `mcp.MCPDeprecationWarning`을 내보내므로, 이름 변경을 마이그레이션 목표가 아니라 계속 동작하게 하는 수정으로 취급하세요. 클라이언트로 로그 메시지를 푸시하는 것을 대체하는 프로토콜 내 기능은 없으므로, 대신 표준 `logging` 모듈로 로그를 남기고([로깅](handlers/logging.md) 참고) 클라이언트가 봐야 하는 진행 상황에는 `ctx.report_progress()`를 사용하세요.

### `Context.client_id` 제거됨

`Context.client_id`가 제거되었습니다. 이는 인증된 클라이언트 정체성을 반환한 적이 없습니다. SDK나 MCP 명세의 어떤 것도 채우지 않는 비표준 `client_id` 키를 요청의 `_meta`에서 그대로 돌려주었으므로, 호출자가 직접 `meta={"client_id": ...}`를 주입하지 않는 한 `None`이었습니다. 또한 이 이름은 호출자가 일반적으로 "클라이언트"라는 말로 의미하는 OAuth `client_id`와 충돌했습니다.

사용자 정의 `_meta` 키를 읽고 있었다면 메타 딕셔너리에서 직접 읽으세요. 인증된 OAuth 클라이언트를 원하면 액세스 토큰을 사용하세요.

```python
# Before (v1)
client_id = ctx.client_id

# After (v2) — the raw _meta key, if you were setting it yourself
meta = ctx.request_context.meta
client_id = meta.get("client_id") if meta else None

# After (v2) — the authenticated OAuth client (usually what you want)
from mcp.server.auth.middleware.auth_context import get_access_token

token = get_access_token()
client_id = token.client_id if token else None
```

### `ProgressContext`와 `progress()` 컨텍스트 관리자 제거됨

`mcp.shared.progress` 모듈(`ProgressContext`, `Progress`, `progress()` 컨텍스트 관리자)이 제거되었습니다. 이 모듈은 실제로 사용되지 않았으며, 모든 사용자는 `Context.report_progress()`나 `session.send_progress_notification()`을 직접 사용해 진행 상황 알림을 보냅니다.

대체 항목은 `MCPServer` 핸들러의 `Context.report_progress(progress, total=None, message=None)` 또는 저수준 `Server` 핸들러의 `ctx.session.report_progress(progress, total, message)`입니다. `ProgressContext.progress(amount, message)`와는 두 가지 차이가 있습니다.

- **`report_progress`는 증분이 아니라 절대적인 현재 값을 받습니다.** `ProgressContext.progress(amount)`는 누적 합계에 더했으므로 `p.progress(10)`을 두 번 호출하면 `20`이 보고되었습니다. 같은 증분을 `report_progress`에 전달하면 `10`이 두 번 보고되어, 오류 없이 진행 상황이 증가하지 않고 제자리에 머뭅니다. 누적 합계를 직접 유지하세요.
- `progress()`는 요청에 진행 상황 토큰이 없으면 `ValueError`를 발생시켰지만, `report_progress`는 호출자가 진행 상황을 요청하지 않으면 아무 일도 하지 않습니다. 선택적 `message=` 인수는 변경되지 않았습니다.

**이전(v1):**

```python
from mcp.shared.progress import progress

with progress(ctx, total=100) as p:
    await p.progress(25, message="step 1")  # running total: 25
    await p.progress(25)                    # running total: 50
```

**이후: `Context.report_progress()` 사용(권장):**

```python
@mcp.tool()
async def my_tool(x: int, ctx: Context) -> str:
    await ctx.report_progress(25, 100, message="step 1")
    await ctx.report_progress(50, 100)  # absolute value, not a delta
    return "done"
```

**이후: 저수준 `Server`:**

```python
await ctx.session.report_progress(50, 100, message="halfway")
```

`ctx.session.report_progress()`는 프로세스 내 `Client(server)` 경로에서도 동작합니다([테스트 유틸리티](#testing-utilities) 참고). `ctx.meta["progress_token"]`을 직접 읽는 코드를 위해 `ctx.session.send_progress_notification(progress_token, progress, total, message)`가 남아 있으며, 똑같이 절대값인 `progress`를 받습니다.

### `Context.elicit()` 스키마 검사가 렌더링된 스키마의 유효성을 검사함

`Context.elicit()`(과 `elicit_with_validation()`)는 이제 먼저 스키마를 렌더링하고 각 프로퍼티를 명세의 `PrimitiveSchemaDefinition`에 대해 검사하며, 이를 벗어나는 것이 있으면 호출 위치에서 `TypeError`를 발생시킵니다. `Optional[T]` 필드는 `{"type": ...}`으로 렌더링되고 필드는 `required`에서 생략됩니다(이전에는 명세에 없는 `anyOf` 형태였음). 단순 `list[str]` 필드는 필수인 enum 항목 없이 렌더링되므로 거부됩니다. `list[Literal[...]]`을 사용하거나, 항목을 제공하는 `json_schema_extra`와 함께 `list[str]`을 사용하세요. 여러 기본 타입의 유니언(예: `int | str`)과 중첩된 모델은 거부됩니다.

스키마와 일치하지 않는 *수락된* 답변이 실패하는 방식도 달라졌습니다. 이제 호출은 pydantic의 `ValidationError`를 내부 정보와 함께 그대로 내보내는 대신 안정적인 메시지("Received an accepted elicitation whose content does not match the requested schema")가 있는 `ValueError`를 발생시킵니다. `ctx.elicit()` 주위에서 `ValidationError`를 잡던 코드는 `ValueError`를 잡아야 합니다(또는 도구의 오류 결과에 의존하세요).

### `ElicitationResult`에 대한 `isinstance()` 검사에서 `TypeError`가 발생함

`ElicitationResult`는 이제 일반 유니언이 아니라 `TypeAliasType`이므로 `ElicitationResult[Confirm]`을 어노테이션으로 사용할 수 있습니다(리졸버 의존성 주입이 이를 그런 방식으로 사용함. [의존성](handlers/dependencies.md) 참고). 멤버는 `AcceptedElicitation[T] | DeclinedElicitation | CancelledElicitation`으로 변경되지 않았습니다.

동작상의 유일한 변경 사항은 런타임 `isinstance(result, ElicitationResult)`가 이제 `TypeError`를 발생시킨다는 것입니다. 대신 멤버 클래스에 대해 직접 검사하세요.

```python
result = await ctx.elicit("Proceed?", Confirm)
if isinstance(result, AcceptedElicitation):
    ...  # result.data is a Confirm
```

`result.action`(`"accept"` / `"decline"` / `"cancel"`)으로 타입을 좁히는 것은 영향을 받지 않습니다. `TypeError`는 `ElicitationResult` 같은 `TypeAliasType` 별칭에만 해당합니다. `mcp.types` 메시지 유니언(`ClientRequest`, `ServerNotification`, `JSONRPCMessage`, ...)은 일반 유니언이며 `isinstance`와 계속 호환됩니다([`RootModel`을 `TypeAdapter` 유효성 검사를 사용하는 유니언 타입으로 대체함](#replace-rootmodel-by-union-types-with-typeadapter-validation) 참고).

### `MCPServer`에서 저수준 핸들러 등록하기

`MCPServer`는 `subscribe_resource`, `unsubscribe_resource`, `set_logging_level` 핸들러를 위한 공개 API를 노출하지 않습니다. v1에서는 비공개 저수준 서버에 접근해 그 데코레이터 메서드를 사용하는 것이 우회 방법이었습니다.

**이전(v1):**

```python
@mcp._mcp_server.set_logging_level()  # pyright: ignore[reportPrivateUsage]
async def handle_set_logging_level(level: str) -> None:
    ...

mcp._mcp_server.subscribe_resource()(handle_subscribe)  # pyright: ignore[reportPrivateUsage]
```

v2에서 저수준 `Server`는 `add_request_handler`를 통해 임의의 요청 핸들러를 직접 지원합니다(데코레이터 메서드는 없어졌고, 그 밖의 핸들러는 생성자에서만 지정함). `MCPServer`에서는 `_lowlevel_server`를 통해 접근합니다.

**이후(v2):**

```python
from mcp.server import ServerRequestContext
from mcp.types import EmptyResult, SetLevelRequestParams, SubscribeRequestParams


async def handle_set_logging_level(ctx: ServerRequestContext, params: SetLevelRequestParams) -> EmptyResult:
    ...
    return EmptyResult()


async def handle_subscribe(ctx: ServerRequestContext, params: SubscribeRequestParams) -> EmptyResult:
    ...
    return EmptyResult()


mcp._lowlevel_server.add_request_handler("logging/setLevel", SetLevelRequestParams, handle_set_logging_level)  # pyright: ignore[reportPrivateUsage]
mcp._lowlevel_server.add_request_handler("resources/subscribe", SubscribeRequestParams, handle_subscribe)  # pyright: ignore[reportPrivateUsage]
```

`_lowlevel_server`는 비공개이며 변경될 수 있습니다. `MCPServer`에 이러한 핸들러를 등록하는 공개된 방법이 계획되어 있습니다. 그때까지는 이 우회 방법을 사용하거나 저수준 `Server`를 직접 사용하세요.

## 저수준 Server

### 저수준 `Server`: 변경되지 않은 것

핸들러 등록, 시그니처, 반환값은 변경되었지만(아래 섹션), 이를 둘러싼 서비스 구조는 v1의 임포트 경로와 호출 형태를 유지합니다.

- `server.run(read_stream, write_stream, initialization_options)`는 `raise_exceptions=`를 포함합니다(범위가 좁아짐. [트랜스포트 오류를 더 이상 다시 발생시키지 않음](#lowlevel-serverrunraise_exceptionstrue-transport-errors-no-longer-re-raised) 참고). `stateless=` 플래그만 없어졌습니다([`Server.run()`이 더 이상 `stateless` 플래그를 받지 않음](#serverrun-no-longer-takes-a-stateless-flag) 참고).
- `server.create_initialization_options(notification_options=..., experimental_capabilities=...)`, `server.get_capabilities(...)`(인수가 이제 선택 사항임), `NotificationOptions(prompts_changed=, resources_changed=, tools_changed=)`입니다. 두 메서드에는 선택적 `extensions=` 인수가 추가되었습니다. `run()`에 전달하는 `InitializationOptions`는 여전히 `create_initialization_options()`로 만들며, 달라진 값은 `server_version`뿐입니다([버전이 없는 서버가 빈 버전을 보고함](#unversioned-servers-report-an-empty-version) 참고).
- `InitializationOptions`(`from mcp.server import InitializationOptions`, `mcp.server.models`에서도 가능)에는 선택적 `title`/`description` 필드가 추가되었습니다. `NotificationOptions`는 이전과 같이 `mcp.server`와 `mcp.server.lowlevel`에서 임포트할 수 있습니다.
- `lifespan=`은 계약(`Server`를 받고 생성한 값을 핸들러가 `ctx.lifespan_context`로 읽는 비동기 컨텍스트 관리자 팩토리)을 유지하지만, 이제 키워드 전용이며([생성자 매개변수가 이제 키워드 전용임](#lowlevel-server-constructor-parameters-are-now-keyword-only) 참고) streamable HTTP에서는 관리자 시작 시 한 번 진입합니다([Streamable HTTP: 이제 관리자 시작 시 lifespan에 한 번 진입함](#streamable-http-lifespan-now-entered-once-at-manager-startup) 참고).
- 서버 측 트랜스포트인 `mcp.server.stdio.stdio_server()`, `mcp.server.sse.SseServerTransport(endpoint)`(`connect_sse` / `handle_post_message`), `mcp.server.streamable_http_manager.StreamableHTTPSessionManager`는 v1 시그니처를 유지합니다. stdio 동작의 유일한 변경 사항은 [`stdio_server`가 프로토콜 스트림을 비공개 디스크립터에 유지함](#stdio_server-keeps-the-protocol-streams-on-private-descriptors)입니다.
- 임포트 경로인 `from mcp.server import Server`(권장), `from mcp.server.lowlevel import Server`, `from mcp.server.lowlevel.server import Server`는 모두 해석됩니다. `request_ctx` 컨텍스트 변수만 `mcp.server.lowlevel.server`에서 없어졌습니다([`request_context` 프로퍼티 제거됨](#lowlevel-server-request_context-property-removed) 참고). `mcp.server.lowlevel.helper_types.ReadResourceContents`는 여전히 존재하지만(`MCPServer.read_resource()`의 반환 타입임), 저수준 `on_read_resource` 핸들러는 `ReadResourceResult`를 반환합니다([자동 반환값 감싸기 제거됨](#lowlevel-server-automatic-return-value-wrapping-removed) 참고).

따라서 v1의 `main()`은 그대로 이어집니다.

```python
async def main() -> None:
    async with stdio_server() as (read_stream, write_stream):
        await server.run(
            read_stream,
            write_stream,
            server.create_initialization_options(notification_options=NotificationOptions(tools_changed=True)),
        )
```

### 저수준 `Server`: 데코레이터 기반 핸들러가 생성자 `on_*` 매개변수로 대체됨

저수준 `Server` 클래스는 더 이상 핸들러 등록에 데코레이터 메서드를 사용하지 않습니다. 대신 핸들러를 생성자에 `on_*` 키워드 인수로 전달합니다.

**이전(v1):**

```python
from mcp.server.lowlevel.server import Server
import mcp.types as types

server = Server("my-server")

@server.list_tools()
async def handle_list_tools():
    return [types.Tool(name="my_tool", description="A tool", inputSchema={})]

@server.call_tool()
async def handle_call_tool(name: str, arguments: dict):
    return [types.TextContent(type="text", text=f"Called {name}")]
```

**이후(v2):**

```python
from mcp.server import Server, ServerRequestContext
from mcp.types import (
    CallToolRequestParams,
    CallToolResult,
    ListToolsResult,
    PaginatedRequestParams,
    TextContent,
    Tool,
)

async def handle_list_tools(ctx: ServerRequestContext, params: PaginatedRequestParams | None) -> ListToolsResult:
    return ListToolsResult(tools=[Tool(name="my_tool", description="A tool", input_schema={"type": "object"})])


async def handle_call_tool(ctx: ServerRequestContext, params: CallToolRequestParams) -> CallToolResult:
    return CallToolResult(
        content=[TextContent(type="text", text=f"Called {params.name}")],
        is_error=False,
    )

server = Server("my-server", on_list_tools=handle_list_tools, on_call_tool=handle_call_tool)
```

**주요 차이점:**

- 핸들러는 전체 요청 객체나 풀어 놓은 인수 대신 `(ctx, params)`를 받습니다. `ctx`는 `session`과 `lifespan_context` 필드(요청 핸들러의 경우 `request_id`, `meta` 등도 포함)가 있는 `ServerRequestContext`입니다. `params`는 타입이 지정된 요청 매개변수 객체입니다.
- 핸들러는 풀어 놓은 값(예: `list[Tool]`)이 아니라 전체 결과 타입(예: `ListToolsResult`)을 반환합니다.
- 이전 `call_tool()` 데코레이터가 수행하던 자동 `jsonschema` 입력/출력 유효성 검사가 제거되었습니다. 내장된 대체 기능은 없습니다. 저수준 서버의 스키마 유효성 검사에 의존했다면 핸들러에서 입력의 유효성을 직접 검사해야 합니다.

**전체 핸들러 레퍼런스:**

모든 핸들러는 첫 번째 인수로 `ctx: ServerRequestContext`를 받습니다. 두 번째 인수와 반환 타입은 다음과 같습니다.

| v1 데코레이터 | v2 생성자 키워드 인수 | `params` 타입 | 반환 타입 |
|---|---|---|---|
| `@server.list_tools()` | `on_list_tools` | `PaginatedRequestParams \| None` | `ListToolsResult` |
| `@server.call_tool()` | `on_call_tool` | `CallToolRequestParams` | `CallToolResult` |
| `@server.list_resources()` | `on_list_resources` | `PaginatedRequestParams \| None` | `ListResourcesResult` |
| `@server.list_resource_templates()` | `on_list_resource_templates` | `PaginatedRequestParams \| None` | `ListResourceTemplatesResult` |
| `@server.read_resource()` | `on_read_resource` | `ReadResourceRequestParams` | `ReadResourceResult` |
| `@server.subscribe_resource()` | `on_subscribe_resource` | `SubscribeRequestParams` | `EmptyResult` |
| `@server.unsubscribe_resource()` | `on_unsubscribe_resource` | `UnsubscribeRequestParams` | `EmptyResult` |
| `@server.list_prompts()` | `on_list_prompts` | `PaginatedRequestParams \| None` | `ListPromptsResult` |
| `@server.get_prompt()` | `on_get_prompt` | `GetPromptRequestParams` | `GetPromptResult` |
| `@server.completion()` | `on_completion` | `CompleteRequestParams` | `CompleteResult` |
| `@server.set_logging_level()` | `on_set_logging_level` | `SetLevelRequestParams` | `EmptyResult` |
| — | `on_ping` | `RequestParams \| None` | `EmptyResult` |
| `@server.progress_notification()` | `on_progress` | `ProgressNotificationParams` | `None` |
| — | `on_roots_list_changed` | `NotificationParams \| None` | `None` |

모든 `params`와 반환 타입은 `mcp.types`에서 임포트할 수 있습니다.

**알림 핸들러:**

```python
from mcp.server import Server, ServerRequestContext
from mcp.types import ProgressNotificationParams


async def handle_progress(ctx: ServerRequestContext, params: ProgressNotificationParams) -> None:
    print(f"Progress: {params.progress}/{params.total}")

server = Server("my-server", on_progress=handle_progress)
```

2026-07-28 명세가 클라이언트에서 서버로의 진행 상황을 사용 중단하므로 `on_progress`를 등록하면 사용 중단 경고가 표시됩니다. [클라이언트에서 서버로의 진행 상황 사용 중단됨(2026-07-28)](#client-to-server-progress-deprecated-2026-07-28)을 참고하세요.

### 저수준 `Server`: 자동 반환값 감싸기 제거됨

이전의 데코레이터 기반 핸들러는 반환값을 상당 부분 자동으로 감쌌습니다. 이 마법은 제거되었으며, 이제 핸들러는 완전히 구성된 결과 타입을 반환합니다. 이러한 편의 기능을 원하면 저수준 `Server` 대신 `MCPServer`(이전의 `FastMCP`)를 사용하세요.

**`call_tool()`: 구조화된 출력 감싸기 제거됨:**

이전 데코레이터는 여러 반환 타입을 받아 자동으로 `CallToolResult`로 감쌌습니다.

```python
# Before (v1) — returning a dict auto-wrapped into structured_content + JSON TextContent
@server.call_tool()
async def handle(name: str, arguments: dict) -> dict:
    return {"temperature": 22.5, "city": "London"}

# Before (v1) — returning a list auto-wrapped into CallToolResult.content
@server.call_tool()
async def handle(name: str, arguments: dict) -> list[TextContent]:
    return [TextContent(type="text", text="Done")]
```

```python
# After (v2) — construct the full result yourself
import json

async def handle(ctx: ServerRequestContext, params: CallToolRequestParams) -> CallToolResult:
    data = {"temperature": 22.5, "city": "London"}
    return CallToolResult(
        content=[TextContent(type="text", text=json.dumps(data, indent=2))],
        structured_content=data,
    )
```

참고: `params.arguments`는 `None`일 수 있습니다(이전 데코레이터는 기본값으로 `{}`를 사용함). 이전 동작을 유지하려면 `params.arguments or {}`를 사용하세요.

**`read_resource()`: 콘텐츠 타입 감싸기 제거됨:**

이전 데코레이터는 `Iterable[ReadResourceContents]`(와 사용 중단된 약식 `str`/`bytes`)를 `TextResourceContents`/`BlobResourceContents`로 자동으로 감싸고 base64 인코딩과 MIME 타입 기본값 지정을 처리했습니다.

```python
# Before (v1) — Iterable[ReadResourceContents] auto-wrapped
from mcp.server.lowlevel.helper_types import ReadResourceContents

@server.read_resource()
async def handle(uri: AnyUrl) -> Iterable[ReadResourceContents]:
    return [ReadResourceContents(content="file contents", mime_type="text/plain")]

# Before (v1) — str/bytes shorthand (already deprecated in v1)
@server.read_resource()
async def handle(uri: str) -> str:
    return "file contents"

@server.read_resource()
async def handle(uri: str) -> bytes:
    return b"\x89PNG..."
```

```python
# After (v2) — construct TextResourceContents or BlobResourceContents yourself
import base64

async def handle_read(ctx: ServerRequestContext, params: ReadResourceRequestParams) -> ReadResourceResult:
    # Text content
    return ReadResourceResult(
        contents=[TextResourceContents(uri=str(params.uri), text="file contents", mime_type="text/plain")]
    )

async def handle_read(ctx: ServerRequestContext, params: ReadResourceRequestParams) -> ReadResourceResult:
    # Binary content — you must base64-encode it yourself
    return ReadResourceResult(
        contents=[BlobResourceContents(
            uri=str(params.uri),
            blob=base64.b64encode(b"\x89PNG...").decode("utf-8"),
            mime_type="image/png",
        )]
    )
```

**`list_tools()`, `list_resources()`, `list_prompts()`: 리스트 감싸기 제거됨:**

이전 데코레이터는 단순 리스트를 받아 결과 타입으로 감쌌습니다.

```python
# Before (v1)
@server.list_tools()
async def handle() -> list[Tool]:
    return [Tool(name="my_tool", ...)]

# After (v2)
async def handle(ctx: ServerRequestContext, params: PaginatedRequestParams | None) -> ListToolsResult:
    return ListToolsResult(tools=[Tool(name="my_tool", ...)])
```

**대신 `MCPServer` 사용하기:**

자동 감싸기의 편의성을 선호한다면 `@mcp.tool()`, `@mcp.resource()`, `@mcp.prompt()` 데코레이터를 통해 이러한 기능을 여전히 제공하는 `MCPServer`를 사용하세요. 저수준 `Server`는 의도적으로 최소화되어 있으며, 마법을 제공하지 않고 MCP 프로토콜 타입을 완전히 제어할 수 있게 합니다.

### 저수준 `Server`: 도구 핸들러 예외가 더 이상 `CallToolResult(is_error=True)`가 되지 않음

v1의 `@server.call_tool()` 데코레이터는 핸들러에서 발생한 모든 예외를 잡아 오류로 표시된 도구 결과(`isError: true`)로 클라이언트에 반환했으므로, 호출하는 LLM은 오류 텍스트를 도구 결과로 보고 스스로 수정할 수 있었습니다. v2에서 `on_call_tool`은 예외 감싸기 없이 등록됩니다. `MCPError`가 아닌 예외는 디스패처로 전파되어 코드 `-32603`과 메시지 `"Internal server error"`가 있는 최상위 JSON-RPC **오류 응답**으로 응답합니다. (SDK 자체 클라이언트를 포함한) 일반적인 클라이언트는 프로토콜 오류에 대해 결과를 반환하는 대신 예외를 발생시키므로, 오류 텍스트는 더 이상 LLM에 보이지 않습니다. 서버는 v1이 내보내지 않던 `handler for 'tools/call' raised` 트레이스백도 로그에 기록합니다.

**이전(v1):**

```python
@server.call_tool()
async def call_tool(name: str, arguments: dict):
    raise ValueError("kaboom")  # client receives CallToolResult(isError=True)
```

**이후(v2):** 핸들러에서 예외를 잡아 오류 결과를 직접 만드세요.

```python
from mcp.server import Server
from mcp.types import CallToolResult, TextContent


async def handle_call_tool(ctx, params) -> CallToolResult:
    try:
        ...  # tool logic
    except Exception as e:
        return CallToolResult(
            content=[TextContent(type="text", text=str(e))],
            is_error=True,
        )


server = Server("my-server", on_call_tool=handle_call_tool)
```

요청 자체를 프로토콜 오류로 거부해야 할 때만 `MCPError`를 발생시키세요. v2에서 이 경로는 의도된 것입니다. 또는 `MCPServer`를 사용하세요. 이것의 `@mcp.tool()` 래퍼는 여전히 일반 예외를 `is_error=True` 결과로 변환합니다([`@mcp.tool()` 핸들러에서 발생한 `MCPError`가 이제 JSON-RPC 오류로 나타남](#mcperror-raised-from-an-mcptool-handler-now-surfaces-as-a-json-rpc-error) 참고).

### 저수준 `Server`: 생성자 매개변수가 이제 키워드 전용임

`name` 뒤의 모든 매개변수는 이제 키워드 전용입니다. `version`이나 다른 매개변수를 위치 인수로 전달하고 있었다면 대신 키워드 인수를 사용하세요.

```python
# Before (v1)
server = Server("my-server", "1.0")

# After (v2)
server = Server("my-server", version="1.0")
```

### 저수준 `Server`: 타입 매개변수가 2개에서 1개로 줄어듦

`Server` 클래스에는 이전에 `Server[LifespanResultT, RequestT]`와 같이 두 개의 타입 매개변수가 있었습니다. `RequestT` 매개변수가 제거되었습니다. v1에서 이는 핸들러가 직접 받는 것이 아니라 `server.request_context.request`로 노출되는 트랜스포트 수준 요청 객체의 타입을 지정했습니다.

```python
# Before (v1)
from typing import Any

from mcp.server import Server

server: Server[dict[str, Any], Any] = Server(...)

# After (v2)
from typing import Any

from mcp.server import Server

server: Server[dict[str, Any]] = Server(...)
```

### 저수준 `Server`: `request_handlers`와 `notification_handlers` 어트리뷰트 제거됨

공개 딕셔너리 `server.request_handlers`와 `server.notification_handlers`가 제거되었습니다. 이제 핸들러 등록은 생성자의 `on_*` 키워드 인수나 공개 메서드 `add_request_handler` / `add_notification_handler`를 통해 수행합니다.

```python
# Before (v1) — direct dict access
from mcp.types import ListToolsRequest

server.request_handlers[ListToolsRequest] = handle_list_tools

if ListToolsRequest in server.request_handlers:
    ...

# After (v2) — no public access to handler dicts
server = Server("my-server", on_list_tools=handle_list_tools)

if server.get_request_handler("tools/list") is not None:
    ...
```

핸들러가 등록되어 있는지 확인해야 한다면 등록된 항목이나 `None`을 반환하는 `server.get_request_handler(method)`나 `server.get_notification_handler(method)`를 사용하세요. 이제 조회 키는 요청 타입이 아니라 메서드 문자열(예: `"tools/list"`)입니다.

### 저수준 `Server`: `subscribe` 지원 기능이 이제 올바르게 보고됨

이전에 저수준 `Server`는 `subscribe_resource()` 핸들러가 등록되어 있어도 리소스 지원 기능에 `subscribe=False`를 하드코딩했습니다. 이제 `on_subscribe_resource` 핸들러를 제공하면 `subscribe` 지원 기능이 동적으로 `True`로 설정됩니다. 이전에 지원 기능에서 `subscribe: true`를 보지 못하던 클라이언트는 이제 핸들러가 등록되어 있으면 이를 보게 되며, 이로 인해 클라이언트 동작이 달라질 수 있습니다.

### 저수준 `Server`: 비공개 `_handle_*` 디스패치 메서드 제거됨

`Server._handle_message`, `_handle_request`, `_handle_notification`이 제거되었습니다. 수신 루프와 메시지별 디스패치는 이제 `Server.run()`이 내부적으로 구동하는 `JSONRPCDispatcher`와 `ServerRunner`에 있습니다.

이들은 비공개였지만 일부 사용자는 요청을 가로채기 위해 `Server`를 서브클래스로 만들어 이를 재정의했습니다. 대신 미들웨어를 사용하세요.

```python
from typing import Any

from mcp.server import Server, ServerRequestContext
from mcp.server.context import CallNext, HandlerResult


async def logging_middleware(ctx: ServerRequestContext[Any, Any], call_next: CallNext) -> HandlerResult:
    print(f"handling {ctx.method}")
    result = await call_next(ctx)
    print(f"done {ctx.method}")
    return result


server = Server("my-server", on_call_tool=...)
server.middleware.append(logging_middleware)
```

메서드와 원시 수신 매개변수는 `ctx.method`와 `ctx.params`입니다(메시지에 매개변수가 없으면 `params`는 `None`임). 미들웨어는 매개변수 유효성 검사 전에 실행되며 알 수 없는 메서드도 감쌉니다. 핸들러가 실행되기 전에 메서드나 매개변수를 다시 쓰려면 조정된 컨텍스트를 전달하세요. `await call_next(replace(ctx, params=...))`와 같이 사용합니다.

**참고:** `Server.middleware`와 `mcp.server.context`의 `ServerMiddleware` / `CallNext` / `HandlerResult` 타입은 소스에 잠정적인 것으로 표시되어 있으므로 시그니처와 의미가 변경될 수 있습니다. [미들웨어](advanced/middleware.md)를 참고하세요.

### 저수준 `Server.run(raise_exceptions=True)`: 트랜스포트 오류를 더 이상 다시 발생시키지 않음

`raise_exceptions=True`는 이제 핸들러 예외만 제어합니다. `on_*` 핸들러에서 발생한 예외는 `run()` 밖으로 전파됩니다. 플래그에 관계없이 JSON-RPC 오류 응답은 여전히 먼저 클라이언트에 기록됩니다.

이전에는 트랜스포트가 읽기 스트림에 내보낸 예외(예: JSON 파싱 오류)도 다시 발생시켰습니다. 이제 이러한 예외는 `raise_exceptions`에 관계없이 디버그 로그에 기록되고 버려집니다. 트랜스포트 수준 파싱 오류에서 `run()`이 종료되는 데 의존했다면 더 이상 그렇게 동작하지 않습니다.

### 취소된 요청에 더 이상 응답하지 않음

v1에서 상대방이 진행 중인 요청에 대해 `notifications/cancelled`를 보내면, 수신하는 쪽은 핸들러를 중단하고도 JSON-RPC 오류 `{"code": 0, "message": "Request cancelled"}`로 요청에 응답했습니다. 그리고 `0`은 정의된 JSON-RPC 오류 코드가 아닙니다. 2026-07-28 트랜스포트 명세(stdio, streamable HTTP)는 서버가 취소된 요청에 대해 추가 메시지를 보내서는 안 된다(**MUST NOT**)고 말하며, 이전의 취소 패턴도 이미 보내지 않는 것이 좋다(**SHOULD NOT**)고 했습니다. 보낸 쪽은 취소하면 대기를 중지할 것으로 예상되므로 해당 오류 응답은 제거되었습니다. 이후 핸들러가 완료될 때까지 실행되거나 실패하더라도, 취소된 요청은 이제 결과도 오류도 없이 아무 응답도 생성하지 않습니다. 이는 양쪽 모두에 적용됩니다(취소된 클라이언트 요청의 경우 서버, 샘플링이나 사용자 입력 요청 같은 취소된 서버 시작 요청의 경우 클라이언트).

의도적인 유일한 예외는 2025 세대 streamable HTTP 트랜스포트(`StreamableHTTPServerTransport`)입니다. 이 트랜스포트의 전송 방식에서는 해당 id에 대한 응답으로만 요청의 스트림을 끝낼 수 있습니다(그리고 재개하는 클라이언트의 재생도 끝나도록 그 응답을 저장함). SHOULD NOT인 2025 규칙에 따라, 이 트랜스포트는 이제 이전의 `0` 대신 유효한 `-32800` 오류(`mcp.server.streamable_http.REQUEST_CANCELLED`, LSP의 `RequestCancelled`를 반영함)로 취소된 요청을 종료합니다. 그 밖에는 아무것도 응답하지 않습니다.

내장 클라이언트의 호출자에게는 아무것도 바뀌지 않습니다. 호출을 포기하는 것(대기 중인 태스크 취소나 요청별 타임아웃)은 원래 해당 응답을 기다리지 않았습니다. 호출을 계속 기다리면서 직접 `notifications/cancelled`를 보낸다면, 이제 대부분의 트랜스포트에서 호출은 아무것도 받지 못합니다(2025 세대 streamable HTTP에서는 `REQUEST_CANCELLED`로 실패함). 직접 대기를 중지하거나 요청별 타임아웃을 사용하세요.

### `Server.run()`이 더 이상 `stateless` 플래그를 받지 않음

저수준 `Server.run()`의 `stateless: bool` 매개변수가 제거되었습니다. 무상태 서비스는 이제 루프 드라이버가 검사하는 플래그가 아니라 연결이 구성되는 방식의 속성입니다(streamable-HTTP 관리자가 요청마다 처음부터 준비된 `Connection`을 만듦).

전달할 채널이 없는 서버 시작 요청(`stateless_http=True` 서버에 대한 레거시 세션, `json_response=True` 서버에 대한 상태 유지 레거시 세션의 요청 범위 채널, 2026-07-28에서 협상된 모든 연결)은 v1에서처럼 멈추는(트랜스포트가 나가는 메시지를 조용히 버림) 대신 이제 `NoBackChannelError`를 발생시킵니다. 따라서 이전에 멈추던 무상태 HTTP나 JSON 모드의 `ctx.elicit()`는 이제 빠르게 실패합니다. 예외와 마이그레이션 경로는 [서버가 시작한 샘플링, 사용자 입력 요청, 루트에서 `NoBackChannelError`가 발생함](#server-initiated-sampling-elicitation-and-roots-raise-nobackchannelerror)을 참고하세요.

### 저수준 `Server`: `request_context` 프로퍼티 제거됨

`server.request_context` 프로퍼티가 제거되었습니다. 요청 컨텍스트는 이제 핸들러에 첫 번째 인수(`ctx`)로 직접 전달됩니다. 모듈 수준 컨텍스트 변수 `request_ctx`는 완전히 제거되었습니다.

**이전(v1):**

```python
from mcp.server.lowlevel.server import request_ctx

@server.call_tool()
async def handle_call_tool(name: str, arguments: dict):
    ctx = server.request_context  # or request_ctx.get()
    await ctx.session.send_log_message(level="info", data="Processing...")
    return [types.TextContent(type="text", text="Done")]
```

**이후(v2):**

```python
from mcp.server import ServerRequestContext
from mcp.types import CallToolRequestParams, CallToolResult, TextContent


async def handle_call_tool(ctx: ServerRequestContext, params: CallToolRequestParams) -> CallToolResult:
    await ctx.session.send_log_message(level="info", data="Processing...")
    return CallToolResult(
        content=[TextContent(type="text", text="Done")],
        is_error=False,
    )
```

### `RequestContext` 타입 매개변수 단순화

`RequestContext`가 `mcp.shared.context`에서 제거되었습니다(이제 임포트하면 `ImportError`가 발생하며, 해당 모듈에는 이제 관련 없는 내부 클래스가 있음). 이는 `ClientRequestContext`(`mcp.client.context`)와 `ServerRequestContext`(`mcp.server.context`)로 나뉘었습니다.

**`RequestContext` 변경 사항:**

- `RequestContext[SessionT, LifespanContextT, RequestT]` 제네릭은 더 이상 존재하지 않습니다. `ClientRequestContext`나 `ServerRequestContext[LifespanContextT, RequestT]`를 사용하세요
- 서버 전용 필드(`lifespan_context`, `request`, `close_sse_stream`, `close_standalone_sse_stream`)가 `mcp.server.context`의 새 `ServerRequestContext` 클래스로 이동했습니다

**이전(v1):**

```python
from mcp.client.session import ClientSession
from mcp.shared.context import RequestContext, LifespanContextT, RequestT

# RequestContext with 3 type parameters
ctx: RequestContext[ClientSession, LifespanContextT, RequestT]
```

**이후(v2):**

```python
from mcp.client.context import ClientRequestContext
from mcp.server.context import ServerRequestContext, LifespanContextT, RequestT

# For client-side context (sampling, elicitation, list_roots callbacks)
ctx: ClientRequestContext

# For server-specific context with lifespan and request types
server_ctx: ServerRequestContext[LifespanContextT, RequestT]
```

`ServerRequestContext`는 공유 기본 클래스를 특수화한 것이 아니라 독립된 데이터 클래스입니다. 같은 필드(`session`, `request_id`, `meta`, `lifespan_context`, `request`, `close_sse_stream`, `close_standalone_sse_stream`)와 새로운 `protocol_version: str`, `method: str`, 원시 `params: Mapping[str, Any] | None` 필드를 가지므로 핸들러 코드는 대부분 영향을 받지 않지만, `isinstance(ctx, RequestContext)` 검사와 `RequestContext[ServerSession]` 어노테이션은 `ServerRequestContext`로 업데이트해야 합니다.

한 필드가 새로 선택 사항이 되었습니다. `request_id`는 이제 `RequestId | None`입니다(v1에서는 항상 `RequestId`였음). 같은 컨텍스트 클래스가 `request_id`가 `None`인 알림 핸들러에도 전달되므로, `ctx.request_id`를 확정된 `RequestId`로 전달하는 코드에는 타입 검사기를 만족시키기 위한 `None` 검사가 필요합니다.

`ClientRequestContext`(`mcp.client`나 `mcp.client.context`에서 임포트 가능)는 더 작습니다. `session: ClientSession`, `request_id: RequestId`, `meta: RequestParamsMeta | None`만 있는 키워드 전용 데이터 클래스이며, 클라이언트 측에는 `lifespan_context`나 `request`가 없습니다. 이 컨텍스트는 자신이 전달되는 서버 시작 `sampling`, `elicitation`, `roots` 요청에 대해서만 만들어지므로 `request_id`는 항상 구체적인 `RequestId`입니다.

(`@mcp.tool()` 등에 주입되는) 고수준 `Context` 클래스도 마찬가지로 `ServerSessionT` 매개변수를 없앴습니다. `Context[ServerSessionT, LifespanContextT, RequestT]` → `Context[LifespanContextT, RequestT]`입니다. 남은 두 매개변수에는 모두 기본값이 있으므로 일반적으로 단순한 `Context`로 충분합니다.

**이전(v1):**

```python
async def my_tool(ctx: Context[ServerSession, None]) -> str: ...
```

**이후(v2):**

```python
async def my_tool(ctx: Context) -> str: ...
# or, with an explicit lifespan type:
async def my_tool(ctx: Context[MyLifespanState]) -> str: ...
```

### `ServerSession`이 이제 얇은 프록시임(더 이상 `BaseSession`이 아님)

`ServerSession`은 더 이상 `BaseSession`의 서브클래스가 아닙니다. 이제 `send_request`, `send_notification`, 타입이 지정된 편의 헬퍼(`create_message`, `elicit` / `elicit_form` / `elicit_url`, `send_elicit_complete`, `list_roots`, `send_log_message`, `send_resource_updated`, `send_resource_list_changed` / `send_tool_list_changed` / `send_prompt_list_changed`, `send_ping`, `send_progress_notification`, 새로운 `report_progress`)와 `check_client_capability`, 읽기 전용 프로퍼티 `client_params`, `client_capabilities`, `protocol_version`, `can_send_request`를 노출하는 작은 요청별 프록시입니다. 이전에 `ServerSession`에 있던 수신 루프, `initialize` 처리, 요청별 작업 격리는 `JSONRPCDispatcher`와 `ServerRunner`로 이동했습니다.

헬퍼는 v1 시그니처를 유지하므로 `ctx.session`을 통한 호출은 소스 수준에서 호환됩니다. `send_notification(notification, related_request_id=None)`, `send_log_message(level, data, logger=None, related_request_id=None)`(이제 [SEP-2577에 따라 사용 중단됨](#roots-sampling-and-logging-methods-deprecated-sep-2577)), `send_progress_notification(progress_token, progress, total=None, message=None, related_request_id=None)`, `elicit_form` / `elicit_url` / `send_elicit_complete`의 `related_request_id=`, `send_request`의 `metadata=ServerMessageMetadata(related_request_id=...)`(`create_message`가 사용함)가 이에 해당합니다. v1에서와 마찬가지로 `related_request_id`가 있으면 메시지를 해당 요청 자체의 스트림(streamable HTTP의 POST 응답)으로 보내고, 없으면 연결의 독립 스트림을 사용합니다. 2026 세대의 유일한 예외는 `send_log_message`이며, 명세가 그 전달을 제한하고 요청 범위로 한정합니다([로그 메시지는 수신을 선택한 요청에만 전달됨](#log-messages-are-delivered-only-to-requests-that-opt-in) 참고). 두 가지 조정 사항이 있습니다. `send_resource_updated(uri)`는 `str | AnyUrl`을 받고, `send_notification`은 알림 모델 자체를 받습니다. `types.ServerNotification(...)` 래퍼는 다른 `RootModel` 유니언과 함께 없어졌습니다(`await session.send_notification(types.ResourceListChangedNotification())`. [`RootModel`을 `TypeAdapter` 유효성 검사를 사용하는 유니언 타입으로 대체함](#replace-rootmodel-by-union-types-with-typeadapter-validation) 참고).

동작 변경 사항은 다음과 같습니다.

- **수신하는 메시지마다 새 `ServerSession` 프록시가 만들어집니다.** v1에서는 하나의 `ServerSession`이 전체 연결 동안 유지되었고, 서버는 일반적으로 `ctx.session`의 정체성을 클라이언트별 상태의 키로 사용했습니다(`WeakKeyDictionary[ServerSession, ...]`, `id(ctx.session)`, 나중에 알리기 위해 캡처해 둔 세션 집합). v2에서는 각 요청과 알림이 같은 연결에 대한 새 프록시를 받으므로 이러한 관용구는 조용히 잘못 동작합니다. 세션을 키로 하는 딕셔너리는 이전 키를 찾지 못하고, 브로드캐스트 집합은 요청마다 항목이 하나씩 늘어나 중복을 보냅니다. 대신 연결 동안 안정적인 것을 키로 사용하세요. 상태 유지 streamable HTTP에서는 `mcp-session-id` 요청 헤더가 트랜스포트 세션의 이름을 지정하며(`MCPServer`에서는 `ctx.headers`, 저수준 핸들러에서는 `ctx.request.headers`로 읽음), stdio에서는 프로세스마다 연결이 하나입니다. 프록시들이 공유하는 연결별 객체는 `mcp.server.connection.Connection`(`state`, `session_id`, `exit_stack`)이며, 현재 `ctx`에서는 접근할 수 없습니다.
- **캡처한 `ctx.session`은 핸들러가 반환된 후에도 사용할 수 있습니다.** 프록시는 요청이 아니라 연결을 보유하므로, 클라이언트가 연결되어 있는 동안 백그라운드 작업이 계속해서 `send_resource_updated()` / `send_tool_list_changed()`를 호출할 수 있습니다. `related_request_id`를 생략하면 v1에서처럼 독립 스트림으로 전달됩니다. 다만 2026 세대 연결에서는 변경 알림이 버려지며 대신 구독 버스를 사용해야 합니다([변경 알림은 `subscriptions/listen` 스트림으로만 전달됨](#change-notifications-travel-only-on-subscriptionslisten-streams)). 요청 범위 전송은 해당 요청이 진행 중일 때만 의미가 있습니다. 핸들러가 반환되면 그 스트림은 닫히고 메시지는 디버그 로그와 함께 버려집니다.
- **연결이 닫힌 후의 알림은 예외를 발생시키는 대신 버려집니다.** v1에서 알림 헬퍼는 끊어진 연결에서 `anyio.ClosedResourceError`/`anyio.BrokenResourceError`를 발생시켰고, 브로드캐스트 루프는 이 예외를 사용해 세션을 정리했습니다. v2에서 전송은 정상적으로 반환되므로(버려진 사실은 디버그 로그에 기록됨) 대신 요청으로 확인하세요. 연결이 닫히면 `await session.send_ping()`에서 `MCPError`가 발생합니다. 하지만 2026-07-28 연결에서는 모든 서버 시작 요청이 무조건 `NoBackChannelError`(`MCPError`의 일종)를 발생시키므로, ping은 2025-11-25 이하에서 협상된 연결에서만 활성 상태 확인으로 사용할 수 있습니다.

`ServerSession`은 일반적으로 `Server.run()`이 생성하고 핸들러에서 `ctx.session`으로 접근하므로, 위의 동작 변경 외에 대부분의 서버는 영향을 받지 않습니다. 직접 생성하거나 서브클래스로 만들고 있었다면 다음을 참고하세요.

**생성자 변경:**

```python
# Before (v1)
session = ServerSession(read_stream, write_stream, init_options, stateless=False)

# After (v2)
session = ServerSession(request_outbound, connection)
# where `request_outbound` is a DispatchContext and `connection` is a Connection
```

실제로는 직접적인 `ServerSession` 사용을 `Server.run(read_stream, write_stream, init_options)`로 대체하고 프레임워크가 연결을 구성하게 하세요.

**`mcp.server.session`에서 제거됨:**

- `InitializationState` 열거형과 `ServerSession._initialization_state`: 초기화 추적은 이제 `Connection`에 있습니다(`connection.initialized`는 `anyio.Event`이고 `connection.client_params`가 초기화 매개변수를 보유함).
- `ServerRequestResponder` 타입 별칭.
- `ServerSession.incoming_messages` 스트림: 순회할 수 있는 공개된 수신 메시지 스트림은 더 이상 없습니다. `on_*` 생성자 매개변수(또는 `add_request_handler`)로 핸들러를 등록하고, 수신하는 모든 요청과 알림(`initialize`, 알 수 없는 메서드, 유효성 검사 실패, `notifications/initialized` 포함)을 관찰하려면 `Server.middleware`를 사용하세요.
- `ServerSession.__aenter__` / `__aexit__`: `ServerSession`은 더 이상 비동기 컨텍스트 관리자가 아닙니다.
- 비공개 `_receive_loop`, `_received_request`, `_received_notification`, `_handle_incoming` 재정의: `ServerSession`에는 더 이상 재정의할 것이 없습니다. 수신 메시지를 가로채려면 `Server.middleware`를 사용하세요([저수준 `Server`: 비공개 `_handle_*` 디스패치 메서드 제거됨](#lowlevel-server-private-_handle_-dispatch-methods-removed) 참고).

### `ServerSession.elicit()`와 `elicit_form()`이 `requestedSchema`가 아니라 `requested_schema`를 받음

`ServerSession.elicit()`와 `ServerSession.elicit_form()`의 스키마 매개변수 이름이 `requestedSchema`에서 `requested_schema`로 변경되었습니다. 이는 일반 메서드 매개변수이므로, Pydantic 모델에서 camelCase 필드 이름이 계속 동작하게 하는 `populate_by_name` 별칭 지원은 여기에 적용되지 않습니다. 키워드로 호출하면 전송 트래픽이 발생하기 전에 호출할 때마다 예외가 발생합니다(임포트 시점에는 아무것도 실패하지 않으며, 클라이언트에는 도구 오류가 표시됨).

```text
TypeError: ServerSession.elicit_form() got an unexpected keyword argument 'requestedSchema'. Did you mean 'requested_schema'?
```

**이전(v1):**

```python
result = await ctx.session.elicit_form(
    message="Your name?",
    requestedSchema={
        "type": "object",
        "properties": {"name": {"type": "string"}},
        "required": ["name"],
    },
)
```

**이후(v2):**

```python
result = await ctx.session.elicit_form(
    message="Your name?",
    requested_schema={
        "type": "object",
        "properties": {"name": {"type": "string"}},
        "required": ["name"],
    },
)
```

위치 인수 호출자(`session.elicit_form(message, schema)`)는 영향을 받지 않으며 반환 타입도 마찬가지입니다. `elicit()`, `elicit_form()`, `elicit_url()`은 여전히 `ElicitResult`(`"accept"`/`"decline"`/`"cancel"` 중 하나인 `action`과 `content`)를 반환하고, `create_message()`는 여전히 `CreateMessageResult`(`tools`/`tool_choice`를 전달하면 `CreateMessageResultWithTools`)를 반환합니다. `elicit_url()`은 v1에서 이미 snake_case 매개변수를 사용했으며, `elicit()`와 `elicit_form()`만 변경되었습니다.

## 클라이언트

### `Client`의 기본값이 `mode='auto'`임

v1에서 서버에 연결하면 항상 `initialize` 핸드셰이크를 수행했습니다. v2에서 `Client`의 기본값은 `mode='auto'`입니다. 진입할 때 `server/discover`를 탐색하고, 서버가 이를 지원하지 않으면 `initialize` 핸드셰이크로 대체합니다. initialize 핸드셰이크를 강제해 v1의 2026 이전 연결 순서를 재현하려면 `mode='legacy'`를 전달하고, 탐색 없이 버전을 고정하려면 모던 프로토콜 버전 문자열(예: `mode='2026-07-28'`)을 전달하세요.

탐색은 트랜스포트에 독립적입니다. v2 서버는 streamable HTTP뿐 아니라 stdio(와 그 밖의 모든 스트림 쌍 트랜스포트)에서도 이에 응답하므로, `mode='auto'`는 모든 트랜스포트에서 v2 서버에 대해 `2026-07-28`로 결정됩니다. stdio 워크플로가 서버 시작 요청(샘플링, 푸시 방식 사용자 입력 요청, 루트)에 의존한다면 `mode='legacy'`를 전달하세요. 2026-07-28 연결은 모든 트랜스포트에서 `NoBackChannelError`로 이를 거부합니다([서버가 시작한 샘플링, 사용자 입력 요청, 루트에서 `NoBackChannelError`가 발생함](#server-initiated-sampling-elicitation-and-roots-raise-nobackchannelerror) 참고).

프로세스 내 `Client(server)`(`server`는 `Server`나 `MCPServer` 인스턴스)의 경우 `mode='auto'`는 JSON-RPC 프레이밍 없이 `DirectDispatcher`를 통해 호출을 직접 디스패치합니다. v1이 사용하던 메모리 내 JSON-RPC 트랜스포트가 필요하거나, 서버가 샘플링, 사용자 입력 요청, 루트 요청을 푸시한다면 `mode='legacy'`를 전달하세요. 기본 2026-07-28 프로세스 내 연결은 대응하는 콜백이 설정되어 있어도 `NoBackChannelError`로 이를 거부합니다(위에 링크된 섹션 참고). `mode`는 `Client`에만 있는 인수입니다. 직접 `initialize()`하는 저수준 `ClientSession`은 항상 2026 이전 핸드셰이크를 수행하며, `ClientSession.discover()`가 명시적인 2026-07-28 진입점입니다.

`Client.send_ping()`은 사용 중단되었으며(2026-07-28에서 ping이 제거됨) 호출하면 `mcp.MCPDeprecationWarning`을 내보냅니다. 필요하면 `mode='legacy'`로 고정하세요. 저수준 `ClientSession.send_ping()`에는 사용 중단 표시가 없습니다.

### `ClientSession.get_server_capabilities()`가 세대 중립적인 접근자로 대체됨

`ClientSession`은 이제 협상된 서버 메타데이터를 프로퍼티 `server_capabilities`, `server_info`, `instructions`, `protocol_version`으로 노출합니다. 이는 실행된 연결 단계(2025-11-25 이하 서버의 경우 `initialize()`, 2026-07-28 이상의 경우 `discover()`)에 따라 채워지며, 아무것도 실행되지 않았으면 v1의 `get_server_capabilities()`와 마찬가지로 `None`입니다. `get_server_capabilities()` 메서드는 제거되었습니다.

**이전(v1):**

```python
capabilities = session.get_server_capabilities()
# server_info, instructions, protocol_version were not stored — had to capture initialize() return value
```

**이후(v2):**

```python
capabilities = session.server_capabilities
server_info = session.server_info
instructions = session.instructions
version = session.protocol_version
```

원시 핸드셰이크 결과도 유지됩니다. `session.initialize_result`는 `initialize()` 후에 설정되고(2025-11-25 이하 서버. 여전히 `initialize`에 응답하는 `stateless_http=True` 서버도 포함), `session.discover_result`는 `discover()` 후에 설정됩니다(2026-07-28 이상 서버). 최대 하나만 `None`이 아닙니다.

고수준 `Client`에서 `client.server_capabilities`와 `client.protocol_version`은 컨텍스트 관리자 안에서 널이 될 수 없습니다. 서버가 생략할 수 있으므로 `client.instructions`는 여전히 `str | None`이고, `client.server_info`는 `Implementation | None`입니다. 2026 세대 연결에서 정체성은 선택적인 전송 메타데이터이므로 이를 보고하지 않는 서버는 `None`으로 읽힙니다. (저수준 `ClientSession`에서는 v1에서처럼 여전히 핸드셰이크 전에 메서드를 호출할 수 있습니다. `Client`는 진입할 때 항상 연결하며, 기본적으로 `server/discover`를 탐색하고 initialize 핸드셰이크로 대체합니다.)

### `ClientSession` 목록 메서드에서 `cursor` 매개변수 제거됨

사용 중단되었던 `cursor` 매개변수가 다음 `ClientSession` 메서드에서 제거되었습니다.

- `list_resources()`
- `list_resource_templates()`
- `list_prompts()`
- `list_tools()`

이제 각 메서드는 단일 키워드 전용 인수 `params: PaginatedRequestParams | None = None`을 받습니다. `next_cursor`에서 이어서 진행하려면 `params=PaginatedRequestParams(cursor=...)`를 전달하고, 첫 페이지에서는 `params`를 생략하세요.

**이전(v1):**

```python
result = await session.list_resources(cursor="next_page_token")
result = await session.list_tools(cursor="next_page_token")
```

**이후(v2):**

```python
from mcp.types import PaginatedRequestParams

result = await session.list_resources(params=PaginatedRequestParams(cursor="next_page_token"))
result = await session.list_tools(params=PaginatedRequestParams(cursor="next_page_token"))
```

모든 페이지를 순회하려면 `None`이 반환될 때까지 각 결과의 `next_cursor`를 다시 전달하세요.

```python
tools = []
cursor = None
while True:
    page = await session.list_tools(params=PaginatedRequestParams(cursor=cursor))
    tools.extend(page.tools)
    if (cursor := page.next_cursor) is None:
        break
```

고수준 `Client`([테스트 유틸리티](#testing-utilities)에서 설명하는 `Client(server)` 대체 항목 포함)는 `params=`를 받지 않으며, 전달하면 `TypeError`가 발생합니다. 이 클래스의 목록 메서드는 페이지네이션을 일반 키워드인 `await client.list_tools(cursor="next_page_token")`으로 유지하며, `meta=`와 클라이언트의 내장 [응답 캐시](client/caching.md)를 위한 호출별 `cache_mode=`(기본값 `"use"` 또는 `"refresh"`/`"bypass"`)도 받습니다. `params` 형태를 원하면 `client.session.list_tools(params=...)`로 내부 `ClientSession`에 접근할 수 있습니다.

### `ClientSessionGroup.call_tool()`에서 `args` 매개변수 제거됨

사용 중단되었던 `args` 매개변수가 `ClientSessionGroup.call_tool()`에서 제거되었습니다. 대신 `arguments`를 사용하세요.

**이전(v1):**

```python
result = await session_group.call_tool("my_tool", args={"key": "value"})
```

**이후(v2):**

```python
result = await session_group.call_tool("my_tool", arguments={"key": "value"})
```

### 타임아웃이 `timedelta` 대신 `float` 초를 받음

v1에서 `datetime.timedelta`를 받던 모든 타임아웃 매개변수는 이제 일반 초를 `float`로 받습니다.

| 표면 | v1 타입 | v2 타입 |
|---|---|---|
| `ClientSession(read_timeout_seconds=...)` | `timedelta \| None` | `float \| None` |
| `ClientSession.call_tool(read_timeout_seconds=...)` | `timedelta \| None` | `float \| None` |
| `ClientSession.send_request(request_read_timeout_seconds=...)` | `timedelta \| None` | `float \| None` |
| `ClientSessionGroup.call_tool(read_timeout_seconds=...)` | `timedelta \| None` | `float \| None` |
| `ClientSessionParameters.read_timeout_seconds` | `timedelta \| None` | `float \| None` |
| `StreamableHttpParameters.timeout` / `.sse_read_timeout` | `timedelta` | `float` |
| `ServerSession.send_request(request_read_timeout_seconds=...)` | `timedelta \| None` | `float \| None` |

`SseServerParameters`는 v1에서 이미 `float`를 사용했으며 영향을 받지 않습니다.

**이전(v1):**

```python
from datetime import timedelta

session = ClientSession(read_stream, write_stream, read_timeout_seconds=timedelta(seconds=30))
result = await session.call_tool("slow_tool", {}, read_timeout_seconds=timedelta(minutes=2))

params = StreamableHttpParameters(
    url="https://example.com/mcp",
    timeout=timedelta(seconds=30),
    sse_read_timeout=timedelta(seconds=300),
)
```

**이후(v2):**

```python
session = ClientSession(read_stream, write_stream, read_timeout_seconds=30)
result = await session.call_tool("slow_tool", {}, read_timeout_seconds=120)

params = StreamableHttpParameters(
    url="https://example.com/mcp",
    timeout=30,
    sse_read_timeout=300,
)
```

실패 방식은 표면에 따라 다릅니다. `StreamableHttpParameters`는 pydantic 모델이므로, 남아 있는 timedelta는 생성 시점에 명확하게 실패합니다(`ValidationError: Input should be a valid number`). 세션 경로 매개변수는 생성 시점이나 호출 시점에 여전히 timedelta를 받아들입니다. 이후 타임아웃을 설정하는 첫 요청이 anyio 안에서 `TypeError: unsupported operand type(s) for +: 'float' and 'datetime.timedelta'`로 비정상 종료되며, 이 오류에는 매개변수 이름이 나오지 않습니다. 영향 범위를 좁히는 참고 사항이 하나 있습니다. v1의 `StreamableHttpParameters`는 단순 숫자를 timedelta로 변환했으므로 이미 숫자를 전달하던 v1 코드는 계속 동작하며, 명시적인 timedelta를 사용하는 코드만 깨집니다.

같은 변경이 서버 측에도 적용됩니다. 저수준 핸들러에서 `ctx.session`을 통해 호출하는 `ServerSession.send_request(request_read_timeout_seconds=...)`는 이제 `float | None`입니다. v1 스타일의 timedelta는 요청이 이미 전송된 후에 같은 anyio `TypeError`를 발생시키므로, 핸들러는 응답을 받는 대신 비정상 종료됩니다.

마이그레이션하려면 `timedelta(...)`를 일반 초로 대체하거나, 기존 timedelta 값에 `.total_seconds()`를 기계적으로 덧붙이세요.

### 클라이언트 요청 타임아웃이 이제 `408` 대신 `-32001`(`REQUEST_TIMEOUT`)을 발생시킴

`read_timeout_seconds`를 초과한 클라이언트 요청은 여전히 SDK의 프로토콜 오류(`MCPError`, 이전의 `McpError`)를 발생시키지만, 오류 코드는 TypeScript SDK와 일치하도록 HTTP 상태 `408`(`httpx.codes.REQUEST_TIMEOUT`)에서 JSON-RPC 코드 `-32001`(`REQUEST_TIMEOUT`, `mcp.types`에서 임포트 가능)로 변경되었습니다. 메시지도 변경되었습니다. v1은 `"Timed out while waiting for response to ClientRequest. Waited 5.0 seconds."`라고 했고 v2는 `"Request 'tools/call' timed out"`이라고 합니다. `MCPError.error`는 여전히 존재하므로, 마이그레이션한 `e.error.code == 408` 검사는 오류 없이 실행되지만 조용히 일치하지 않으며, 타임아웃은 뒤따르는 일반 오류 처리로 넘어갑니다. 이전 메시지 텍스트와 대조하던 코드도 깨집니다. 대신 `REQUEST_TIMEOUT`과 비교하세요.

**이전(v1):**

```python
import httpx
from mcp.shared.exceptions import McpError

try:
    result = await session.call_tool("slow_tool", {})
except McpError as e:
    if e.error.code == httpx.codes.REQUEST_TIMEOUT:  # 408
        ...  # retry / back off
    else:
        raise
```

**이후(v2):**

```python
from mcp.shared.exceptions import MCPError
from mcp.types import REQUEST_TIMEOUT  # -32001

try:
    result = await client.call_tool("slow_tool", {})
except MCPError as e:
    if e.code == REQUEST_TIMEOUT:
        ...  # retry / back off
    else:
        raise
```

`e.error.code`도 여전히 동작하며, `e.code`는 v2의 편의 프로퍼티입니다. 상수는 `mcp.types`에서(또는 SDK 없이 해당 패키지를 사용하는 프로젝트에서는 `mcp_types`에서) 임포트할 수 있습니다. 예제는 고수준 `Client`를 사용하지만, `ClientSession.call_tool()`도 같은 `MCPError`를 발생시킵니다.

### `ClientSession`이 이제 `JSONRPCDispatcher`에서 실행됨, `BaseSession` 제거됨

`ClientSession`의 공개 표면은 변경되지 않았습니다. 타임아웃 매개변수([타임아웃이 `timedelta` 대신 `float` 초를 받음](#timeouts-take-float-seconds-instead-of-timedelta) 참고)를 제외하고 같은 생성자, 타입이 지정된 메서드, 수동 `initialize()`, 비동기 컨텍스트 관리자 수명 주기를 유지합니다. 하지만 그 아래에 있던 v1 수신 루프인 `BaseSession`은 심(shim) 없이 제거되었습니다. 엔진은 이제 `JSONRPCDispatcher`(`mcp.shared.jsonrpc_dispatcher`)에 있습니다. 클라이언트 동작을 사용자 지정하려면 `ClientSession` 생성자 콜백을 사용하거나, 새 키워드 전용 생성자 인수 `dispatcher=`로 미리 만든 디스패처(예: 프로세스 내 임베딩을 위한 `DirectDispatcher`)를 전달하세요. SDK 자체 디스패처(`JSONRPCDispatcher`나 `mcp.shared.direct_dispatcher`의 `DirectDispatcher`) 중 하나를 전달하는 것이 지원되는 사용법입니다. `Dispatcher` 프로토콜의 `run()` 수명 주기(`mcp.shared.dispatcher`)는 잠정적인 것으로 문서화되어 있으므로, 직접 작성한 구현은 실험적인 것으로 취급하세요.

동작 변경 사항은 다음과 같습니다.

- **콜백과 알림이 이제 동시에 실행됩니다.** v1에서 수신 루프는 한 번에 수신 메시지 하나를 처리했으므로 콜백은 인라인으로 순서대로 실행되었습니다. 이제 각 전달은 도착 순서대로 시작하지만 자체 태스크로 실행됩니다. 서버가 시작한 요청의 콜백(`sampling`, `elicitation`, `roots`)은 더 이상 다른 트래픽을 막지 않고, 교착 상태 없이 직접 요청을 보낼 수 있으며, 서버가 `notifications/cancelled`를 보내면 중단됩니다(취소된 요청에는 응답을 보내지 않음). 알림 콜백(`logging_callback`, `progress_callback`, `message_handler`)은 서로 섞여 실행될 수 있고, `progress_callback`은 보고 대상 요청이 반환된 후에 실행될 수 있으며, 동시 전달 수에 내장된 제한은 없습니다. 트랜스포트 수준 오류도 같은 방식으로 `message_handler`에 도달하며, 예외를 발생시키는 `message_handler`는 세션에 치명적이지 않고 로그에 기록됩니다. 엄격한 순서가 필요한 콜백은 스스로 조율해야 합니다.
- **알림 라우팅은 변경되지 않았습니다.** 각 서버 알림은 여전히 먼저 타입이 지정된 콜백(로그 메시지는 `logging_callback`, 진행 상황은 `progressToken`이 직접 보낸 요청과 일치하는 요청별 `progress_callback`. `progress_callback=`은 여전히 `params._meta.progressToken`에 나가는 요청 id를 기록함)에 전달된 다음 `message_handler`에도 전달됩니다. `notifications/cancelled`는 역시 v1에서처럼 디스패처가 적용하며 표시되지 않습니다.
- **취소가 이제 서버에 도달합니다.** 요청을 기다리는 태스크나 취소 스코프를 취소하거나(예: `session.call_tool(...)`을 감싼 `anyio.move_on_after()`) 요청이 읽기 타임아웃에 도달하면, 이제 해당 요청에 대해 `notifications/cancelled`를 보내므로 서버는 핸들러를 계속 실행하는 대신 중단합니다. v1은 아무것도 보내지 않았습니다([#2507](https://github.com/modelcontextprotocol/python-sdk/issues/2507)). 엄격한 `xfail`로 v1의 이 결함을 고정한 테스트는 이제 통과하므로 마커를 제거하세요. 취소를 받은 상대방은 더 이상 전혀 응답하지 않습니다(v1은 `ErrorData(code=0, message="Request cancelled")`를 보냄). 유일한 예외인 2025 세대 streamable HTTP 트랜스포트의 `-32800` 종료 응답은, 호출자의 대기자가 이미 없으므로 v1 오류와 마찬가지로 버려집니다. [취소된 요청에 더 이상 응답하지 않음](#cancelled-requests-are-no-longer-answered)을 참고하세요. 공개된 요청 id나 취소 핸들은 없으므로(v1의 비공개 `session._request_id`는 `BaseSession`과 함께 없어짐), 기다리는 태스크나 스코프를 취소하면 디스패처가 대신 취소를 보냅니다.
- **예외를 발생시키는 요청 콜백**에는 `code=0`과 예외 텍스트로 응답합니다. v1은 모든 콜백 예외를 `INVALID_PARAMS`로 일괄 처리했습니다. 특정 오류 응답을 원하면 `ErrorData`를 반환하거나(변경되지 않음) `MCPError`를 발생시키세요. 한 가지 예외로, pydantic의 `ValidationError`에는 v1에서처럼 여전히 `INVALID_PARAMS`로 응답합니다.
- **컨텍스트 관리자에 진입하기 전의 `send_request`**는 즉시 `RuntimeError`를 발생시킵니다. v1은 트랜스포트에 쓰고 타임아웃까지 멈췄습니다. 연결이 닫힌 후에는 대신 `MCPError`(`CONNECTION_CLOSED`)를 발생시킵니다. 진입 전의 `send_notification`은 여전히 동작합니다.
- **연결이 닫힌 후의 `send_notification`은 예외를 발생시키는 대신 디버그 로그와 함께 버려집니다.** v1에서 전송은 `anyio.BrokenResourceError`(상대방 없음)나 `anyio.ClosedResourceError`(세션 해제됨)를 발생시켰고, 이는 타입이 지정된 헬퍼(`send_roots_list_changed`, `send_progress_notification`)에도 적용되었습니다. 예외를 연결 해제 신호로 사용하던 코드는 대신 요청으로 확인하거나(`send_request`는 닫힌 후 여전히 `MCPError`를 발생시킴. 위 참고) 전송 태스크의 범위를 세션의 수명으로 한정해야 합니다.
- **`send_notification`은 더 이상 `related_request_id`를 받지 않고, `send_request`는 더 이상 `ServerMessageMetadata`를 받지 않습니다.** 이러한 힌트를 직렬화한 클라이언트 트랜스포트는 없었으며, `progressToken`과 요청 id를 통한 진행 상황 및 응답 연관은 영향을 받지 않습니다. 이는 클라이언트 측에만 해당합니다. 서버의 `ServerSession` 헬퍼는 `related_request_id`를 유지합니다([`ServerSession`이 이제 얇은 프록시임](#serversession-is-now-a-thin-proxy-no-longer-a-basesession) 참고).
- **클라이언트 콜백은 이제 `mcp.client.ClientRequestContext`를 받으며**(`request_id`가 항상 채워져 있음), `mcp.shared.context.RequestContext` 제네릭은 삭제되었습니다. `RequestContext[ClientSession, Any]`로 작성한 어노테이션은 `ClientRequestContext`가 됩니다(자세한 내용은 [`RequestContext` 타입 매개변수 단순화](#requestcontext-type-parameters-simplified) 참고). 그 밖의 콜백 표면은 변경되지 않았습니다. `sampling_callback=`, `elicitation_callback=`, `list_roots_callback=`, `logging_callback=`, `message_handler=` 키워드, `SamplingFnT`, `ElicitationFnT`, `ListRootsFnT`, `LoggingFnT`, `MessageHandlerFnT` 프로토콜(여전히 `mcp.client.session`에 있음), 매개변수/결과 타입(`CreateMessageRequestParams` → `CreateMessageResult | CreateMessageResultWithTools | ErrorData`, `ElicitRequestParams` → `ElicitResult | ErrorData`, `ListRootsResult | ErrorData`. `ErrorData` 반환은 새로운 것이 아님)이 이에 해당합니다. `mcp.client.session`, `mcp.client.stdio`, `mcp.client.sse`, `mcp.client.streamable_http` 모듈 경로도 변경되지 않았으므로 `unittest.mock.patch` 문자열 대상은 여전히 해석됩니다.
- **`message_handler`는 더 이상 요청을 받지 않습니다.** 서버가 시작한 요청에는 타입이 지정된 콜백(`sampling_callback`, `elicitation_callback`, `list_roots_callback`)이 응답하므로, 핸들러의 매개변수는 이제 `mcp.client`에서 내보내는 `IncomingMessage = ServerNotification | Exception`입니다. 직접 작성한 v1 유니언 `RequestResponder[ServerRequest, ClientResult] | ServerNotification | Exception`을 `IncomingMessage`로 대체하세요. `RequestResponder`가 없어졌으므로(아래 참고) 이전 어노테이션은 더 이상 임포트되지 않습니다. 전달되는 알림은 v1의 `RootModel` 래퍼가 아니라 구체적인 멤버 인스턴스이므로 `.root`를 제거하세요(`message.root.params`가 아니라 `message.params`). [`RootModel`을 `TypeAdapter` 유효성 검사를 사용하는 유니언 타입으로 대체함](#replace-rootmodel-by-union-types-with-typeadapter-validation)을 참고하세요.

`mcp.shared.session` 모듈이 없어졌습니다. `RequestResponder`가 제거되었으며, `respond()`, 취소 추적 멤버(`cancel()`, `cancelled`와 `in_flight` 프로퍼티, `on_complete` 생성자 인수), `BaseSession._in_flight`에는 대체 항목이 없습니다. 수신한 취소는 `JSONRPCDispatcher`가 처리합니다. `ProgressFnT`는 이제 `mcp.shared.dispatcher`에만 있고 `RequestId`는 `mcp.types`에 있습니다. 이 모듈의 제네릭 타이핑 헬퍼(`SendRequestT`, `SendResultT`, `SendNotificationT`, `ReceiveRequestT`, `ReceiveResultT`, `ReceiveNotificationT`)도 함께 없어졌고 재내보내기는 없습니다. 세션은 더 이상 제네릭이 아닙니다. `ClientSession.send_request`는 구체적인 요청 모델과 결과 모델 클래스(또는 `pydantic.TypeAdapter`)를 받으므로, 타입 매개변수가 필요한 재정의는 `pydantic.BaseModel`에 바운드된 자체 `TypeVar`를 선언할 수 있습니다.

`ClientSession`을 서브클래스로 만드는 것은 여전히 유효한 가로채기 지점입니다. 타입이 지정된 모든 헬퍼는 `send_request`를, 알림 헬퍼는 `send_notification`을 거치므로 이 두 가지를 재정의하면 여전히 해당 트래픽을 볼 수 있습니다(`request()`, `notify()`와 2026 세대의 `discover()`/`send_discover()`는 예외이며, 둘 중 어느 것도 호출하지 않음). 전송 수준에서 가로채려면 대신 `dispatcher=` 인수를 사용하세요(직접 작성한 디스패처에 관한 위의 주의 사항이 적용됨).

요청 콜백의 마이그레이션은 시그니처만 변경하면 됩니다(샘플링과 루트 콜백도 같은 형태임).

**이전(v1):**

```python
async def elicitation_callback(
    context: RequestContext[ClientSession, Any], params: types.ElicitRequestParams
) -> types.ElicitResult | types.ErrorData: ...
```

**이후(v2):**

```python
from mcp.client import ClientRequestContext
from mcp.types import ElicitRequestParams, ElicitResult, ErrorData


async def elicitation_callback(
    context: ClientRequestContext, params: ElicitRequestParams
) -> ElicitResult | ErrorData: ...
```

### 실험적 작업 지원 제거됨

작업([SEP-1686](https://github.com/modelcontextprotocol/modelcontextprotocol/issues/1686))은 MCP 명세에서 제거되었으며 더 이상 이 SDK의 일부가 아닙니다. `mcp.client.experimental`, `mcp.server.experimental`, `mcp.shared.experimental`, `mcp.server.lowlevel.experimental` 모듈이 `ClientSession`, `ServerSession`, `Server`, `ServerRequestContext`의 `experimental` 프로퍼티와 함께 제거되었습니다. 대응하는 `Task*` 타입은 타입 전용 정의로 `mcp.types`에 남아 있지만, `TaskExecutionMode` 별칭은 예외이며 그 리터럴은 이제 `ToolExecution.task_support`에 인라인되어 있습니다.

2026-07-28 리비전은 작업을 공식 확장인 [SEP-2663](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2663), `io.modelcontextprotocol/tasks`로 다시 도입하며, 블로킹 방식의 `tasks/result` 대신 폴링(`tasks/get`)을 중심으로 재설계했습니다. 이 SDK는 아직 이 확장을 구현하지 않습니다.

작업 런타임(`server.experimental.enable_tasks()`, `ctx.experimental.run_task()`, `ServerTaskContext`와 클라이언트의 `session.experimental.call_tool_as_task()` / `poll_task()` / `get_task_result()`)을 그대로 대체하는 것은 없습니다. 이식 방법은 코드가 작업을 무엇에 사용했는지에 따라 다릅니다.

**오래 실행되는 도구의 상태 업데이트.** 도구 핸들러에서 인라인으로 작업을 실행하고 `ServerTaskContext.update_status()`를 진행 상황 보고로 대체하세요. `MCPServer`에서는 `ctx.report_progress(progress, total, message)`, 저수준 핸들러에서는 `ctx.session.report_progress(...)`를 사용합니다(호출자가 진행 상황을 요청하지 않으면 아무 일도 하지 않음). 클라이언트는 더 이상 작업을 만들고 `tasks/get`을 폴링하지 않습니다. `call_tool()`에 `progress_callback=`을 전달하고 단일 호출이 진행 중인 동안 `notifications/progress`를 받습니다.

**이전(v1):**

```python
# server: hand the work to the task runtime and report status from inside it
async def work(task: ServerTaskContext) -> types.CallToolResult:
    await task.update_status("Processing step 1...")
    ...

result = await ctx.experimental.run_task(work)

# client: create the task, poll its status, then fetch the result
result = await session.experimental.call_tool_as_task("long_running_task", arguments={}, ttl=60000)
async for status in session.experimental.poll_task(result.task.taskId):
    print(status.statusMessage)
task_result = await session.experimental.get_task_result(result.task.taskId, CallToolResult)
```

**이후(v2):**

```python
# server
@mcp.tool()
async def long_running_task(ctx: Context) -> str:
    await ctx.report_progress(1, total=3, message="Processing step 1...")
    ...
    return "Task completed!"

# client
async def on_progress(progress: float, total: float | None, message: str | None) -> None:
    print(message)

result = await client.call_tool("long_running_task", {}, progress_callback=on_progress)
```

**작업 중 사용자 입력 수집**(`task.elicit()`, `task.create_message()`). 이를 인라인 `ctx.elicit()` / `ctx.session.create_message()` 호출로 이식하지 마세요. 이는 서버 시작 요청이며 2026-07-28 연결(프로세스 내 `Client(server)`의 기본값)에서 `NoBackChannelError`로 거부됩니다. 리졸버 의존성(`Elicit`, `Sample`)을 사용하거나 `InputRequiredResult`를 반환하세요. 둘 다 모든 프로토콜 버전에서 동작하며, `Client.call_tool()`은 `InputRequiredResult` 왕복을 자동으로 재시도합니다. [다중 왕복 요청](handlers/multi-round-trip.md)과 [서버가 시작한 샘플링, 사용자 입력 요청, 루트에서 `NoBackChannelError`가 발생함](#server-initiated-sampling-elicitation-and-roots-raise-nobackchannelerror)을 참고하세요. 클라이언트의 기존 `elicitation_callback` / `sampling_callback`은 두 세대 모두에 사용됩니다.

**분리된 작업**(지금 작업을 만들고 이후 연결이나 클라이언트 재시작 후 결과를 가져옴)에는 SEP-2663 확장이 구현될 때까지 v2에 동등한 것이 없습니다.

도구 정의에서 `execution=ToolExecution(taskSupport=types.TASK_REQUIRED)`도 제거하세요. `TASK_REQUIRED` / `TASK_OPTIONAL` / `TASK_FORBIDDEN` 상수는 `mcp.types`에서 없어졌고(`ToolExecution.task_support`는 일반 `"required"` / `"optional"` / `"forbidden"` 리터럴을 받음), 이 필드를 읽는 v2 클라이언트나 서버는 없습니다.

## 트랜스포트

서버 측 트랜스포트 진입점(`stdio_server()`, `SseServerTransport`, `StreamableHTTPSessionManager`)은 v1의 임포트 경로와 시그니처를 유지하므로([저수준 `Server`: 변경되지 않은 것](#lowlevel-server-what-did-not-change) 참고), 아래 섹션은 [`stdio_server`가 프로토콜 스트림을 비공개 디스크립터에 유지함](#stdio_server-keeps-the-protocol-streams-on-private-descriptors)을 제외하면 클라이언트 측에 관한 것입니다. 다른 서버 측 트랜스포트 변경 사항([lifespan에 한 번 진입함](#streamable-http-lifespan-now-entered-once-at-manager-startup), [4 MiB 요청 본문 제한](#streamable-http-request-bodies-are-limited-to-4-mib))은 MCPServer 아래에 있습니다.

### `streamablehttp_client` 제거됨

사용 중단되었던 `streamablehttp_client` 함수가 제거되었습니다. 대신 `streamable_http_client`를 사용하세요.

**이전(v1):**

```python
from mcp.client.streamable_http import streamablehttp_client

async with streamablehttp_client(
    url="http://localhost:8000/mcp",
    headers={"Authorization": "Bearer token"},
    timeout=30,
    sse_read_timeout=300,
    auth=my_auth,
) as (read_stream, write_stream, get_session_id):
    ...
```

**이후(v2):**

```python
import httpx2
from mcp.client.streamable_http import streamable_http_client

# Configure headers, timeout, and auth on the httpx2.AsyncClient
http_client = httpx2.AsyncClient(
    headers={"Authorization": "Bearer token"},
    timeout=httpx2.Timeout(30, read=300),
    auth=my_auth,
)

async with http_client:
    async with streamable_http_client(
        url="http://localhost:8000/mcp",
        http_client=http_client,
    ) as (read_stream, write_stream):
        ...
```

v1의 내부 클라이언트는 `follow_redirects=True`를 설정했습니다. 직접 만든 클라이언트에는 이것이 필요하지 않습니다. 클라이언트가 어떻게 구성되어 있든, 트랜스포트는 엔드포인트의 오리진 안에서 메서드를 유지하는 리다이렉트(예: 끝 슬래시 307/308)를 직접 따르고 그 밖의 곳으로의 리다이렉트는 따르지 않습니다.

`streamable_http_client` 자체는 `streamable_http_client(url, *, http_client=None, terminate_on_close=True, max_sse_event_size=1024 * 1024)`라는 작은 시그니처를 유지하며, 이제 2-튜플을 생성합니다(다음 섹션). 제거된 함수의 다른 매개변수는 직접 만드는 클라이언트에 대응합니다.

- `headers`, `timeout`, `sse_read_timeout`, `auth`: 위와 같이 `httpx2.AsyncClient`에 설정합니다. `streamablehttp_client`의 기본값은 `httpx.Timeout(30, read=300)`이었습니다. 단순한 `httpx2.AsyncClient()`는 오래 유지되는 GET 스트림에 너무 짧은 httpx2의 일률적인 5초 타임아웃을 사용하므로, v1의 값을 유지하려면 (위와 같이) `timeout=httpx2.Timeout(30, read=300)`을 설정하세요. `http_client`를 생략하면 여전히 이러한 타임아웃이 있는 기본 클라이언트가 제공됩니다.
- `httpx_client_factory`: 대체 항목 없이 없어졌습니다. 팩토리를 직접 호출하고 결과를 `http_client`로 전달하세요.
- `terminate_on_close`: 변경되지 않았습니다(기본값 `True`).

클라이언트 측 스트림 재개도 변경되지 않았습니다. 트랜스포트는 끊어진 GET 스트림을 `Last-Event-ID`로 자동으로 다시 연결하며, `session.send_request(..., metadata=ClientMessageMetadata(resumption_token=..., on_resumption_token_update=...))`(`mcp.shared.message`에서 임포트)는 v1에서와 같이 동작합니다.

### `streamable_http_client`에서 `get_session_id` 콜백 제거됨

`get_session_id` 콜백(반환된 튜플의 세 번째 요소)이 `streamable_http_client`에서 제거되었습니다. 이 함수는 이제 3-튜플 대신 2-튜플 `(read_stream, write_stream)`을 반환합니다.

`GetSessionIdCallback` 타입 별칭도 없어졌으므로 이제 `from mcp.client.streamable_http import GetSessionIdCallback`에서 `ImportError`가 발생합니다. 어노테이션을 제거하거나, 직접 작성한 래퍼 코드에 여전히 이 타입이 필요하면 `Callable[[], str | None]`을 인라인으로 작성하세요. 콜백을 뒷받침하던 `StreamableHTTPTransport.get_session_id()` 메서드도 제거되었습니다.

세션 ID를 캡처해야 한다면(예: 세션 재개 테스트용) httpx2 이벤트 훅을 사용해 응답 헤더에서 캡처할 수 있습니다.

**이전(v1):**

```python
from mcp.client.streamable_http import streamable_http_client

async with streamable_http_client(url) as (read_stream, write_stream, get_session_id):
    async with ClientSession(read_stream, write_stream) as session:
        await session.initialize()
        session_id = get_session_id()  # Get session ID via callback
```

**이후(v2):**

```python
import httpx2
from mcp.client.streamable_http import streamable_http_client

# Option 1: Simply ignore if you don't need the session ID
async with streamable_http_client(url) as (read_stream, write_stream):
    async with ClientSession(read_stream, write_stream) as session:
        await session.initialize()

# Option 2: Capture session ID via httpx2 event hooks if needed
captured_session_ids: list[str] = []

async def capture_session_id(response: httpx2.Response) -> None:
    session_id = response.headers.get("mcp-session-id")
    if session_id:
        captured_session_ids.append(session_id)

http_client = httpx2.AsyncClient(event_hooks={"response": [capture_session_id]})

async with http_client:
    async with streamable_http_client(url, http_client=http_client) as (read_stream, write_stream):
        async with ClientSession(read_stream, write_stream) as session:
            await session.initialize()
            session_id = captured_session_ids[0] if captured_session_ids else None
```

훅은 클라이언트가 보는 모든 응답에서 실행되므로, `captured_session_ids`에는 `mcp-session-id` 헤더가 있는 응답마다 항목이 하나씩 추가됩니다(한 연결에서는 모두 같은 값임. 재연결할 때 `httpx2.AsyncClient`를 재사용한다면 마지막 항목을 사용). `client.event_hooks["response"].append(capture_session_id)`와 같이 기존 클라이언트에 훅을 추가할 수도 있습니다.

`terminate_on_close`의 기본값은 여전히 `True`이므로, `streamable_http_client`는 종료할 때 세션에 대해 자체 `DELETE`를 보냅니다. 테스트에서 세션을 직접 삭제한다면 `terminate_on_close=False`를 전달하세요. 그러지 않으면 트랜스포트의 후속 `DELETE`가 이미 종료된 세션에 도달해 `Session termination failed: 404` 경고를 로그에 기록합니다.

### `StreamableHTTPTransport` 매개변수 제거됨

`headers`, `timeout`, `sse_read_timeout`, `auth` 매개변수가 `StreamableHTTPTransport`에서 제거되었습니다. 대신 `httpx2.AsyncClient`에서 구성하세요(위 예제 참고).

`sse_client`는 `httpx2`로 타입이 변경된 것을 제외하면 v1의 매개변수를 유지합니다. 여전히 `url`, `headers`, `timeout`, `sse_read_timeout`, `httpx_client_factory`(이제 `httpx2.AsyncClient`를 반환해야 함), `auth`(이제 `httpx2.Auth | None`), `on_session_created`를 받습니다. streamable HTTP 트랜스포트만 트랜스포트 수준 매개변수를 없앴으며, `StreamableHTTPTransport(url)`은 이제 URL만 받습니다.

### `StreamableHTTPTransport.protocol_version` 어트리뷰트 제거됨

트랜스포트는 더 이상 연결별 프로토콜 상태를 보유하지 않습니다. 세대에 따라 달라지는 헤더(예: `MCP-Protocol-Version`)는 이제 세션이 메시지별로 제공합니다. 협상된 버전을 알기 위해 `transport.protocol_version`을 읽고 있었다면 대신 `session.protocol_version`(또는 고수준 `Client`의 `client.protocol_version`)을 읽으세요.

헤더 이름 상수 `MCP_PROTOCOL_VERSION`이 이동했습니다. `mcp.client.streamable_http`의 `MCP_PROTOCOL_VERSION` 대신 `mcp.shared.inbound`에서 `MCP_PROTOCOL_VERSION_HEADER`를 임포트하세요.

### Streamable HTTP: 2xx가 아닌 응답이 이제 요청별 JSON-RPC 오류로 나타남

v1에서 메시지 POST에 대한 (404를 제외한) 2xx가 아닌 응답은 트랜스포트의 태스크 그룹 안에서 `httpx.HTTPStatusError`를 발생시켰으므로, `ExceptionGroup`으로 `streamable_http_client` 컨텍스트를 빠져나가 대기 중인 모든 요청을 실패시켰습니다. 404는 양수 리터럴 코드 `32600`이 있는 `McpError`를 발생시켰습니다. v2에서 트랜스포트는 더 이상 HTTP 상태 오류에 대해 예외를 발생시키지 않습니다. 실패한 요청은 JSON-RPC 오류를 받아 그 호출 하나에서만 `MCPError`가 발생하며, 연결은 계속 사용할 수 있습니다. 500으로 `tools/list` 하나가 실패한 후에도 같은 세션의 다음 호출은 성공합니다.

| 서버 응답 | v1 | v2 |
| --- | --- | --- |
| JSON-RPC 오류 본문이 있는 2xx가 아닌 응답 | 본문이 버려지고 `httpx.HTTPStatusError`가 컨텍스트를 빠져나감 | 본문의 오류가 그대로 표시됨(예: `MCPError(-32602, 'Invalid params')`) |
| 404, 세션 수립됨 | 양수 코드 `32600`이 있는 `McpError` | `MCPError`의 서브클래스인 `SessionNotFoundError(-32600, 'Session terminated')` |
| 404, 아직 세션 없음 | 양수 코드 `32600`이 있는 `McpError` | `MCPError(-32601, 'Not Found')` |
| 그 밖의 모든 4xx/5xx | `httpx.HTTPStatusError`가 `ExceptionGroup`으로 빠져나감 | `MCPError(-32603, 'Server returned an error response')` |

v1에서 흔히 쓰던 두 패턴이 모두 조용히 동작하지 않게 됩니다. 상태 오류가 더 이상 컨텍스트를 빠져나가지 않으므로 트랜스포트 컨텍스트를 감싼 `except* httpx.HTTPStatusError`는 실행되지 않는 코드가 되고, 코드가 이제 표준 음수인 `-32600`이므로 `error.code == 32600`에 대한 세션 만료 검사는 다시는 일치하지 않습니다.

**이전(v1):**

```python
import httpx
from mcp.shared.exceptions import McpError

while True:
    try:
        async with streamable_http_client(url) as (read, write, _get_id):
            async with ClientSession(read, write) as session:
                await session.initialize()
                try:
                    await session.list_tools()
                except McpError as exc:
                    if exc.error.code == 32600:  # v1's "Session terminated"
                        continue  # session expired: rebuild the connection
                    raise
    except* httpx.HTTPStatusError:
        pass  # server returned 4xx/5xx: the loop rebuilds the connection
```

**이후(v2):**

```python
from mcp import ClientSession, SessionNotFoundError
from mcp.client.streamable_http import streamable_http_client

async with streamable_http_client(url) as (read, write):
    async with ClientSession(read, write) as session:
        await session.initialize()
        try:
            await session.list_tools()
        except SessionNotFoundError:
            await reconnect()  # session expired: rebuild the connection
```

HTTP 상태 실패 처리를 트랜스포트 컨텍스트 주위에서 개별 호출 주위로 옮기고 `MCPError`를 잡으세요([`McpError`의 이름이 `MCPError`로 변경됨](#mcperror-renamed-to-mcperror) 참고). `httpx2.ConnectError` 같은 연결 수준 실패는 이전과 같이 여전히 트랜스포트 컨텍스트를 빠져나가므로, 컨텍스트 수준 처리는 이러한 실패에만 유지하세요.

### `terminate_windows_process` 제거됨

사용 중단되었던 `mcp.os.win32.utilities.terminate_windows_process` 함수가 제거되었습니다. 프로세스 종료는 `stdio_client` 컨텍스트 관리자가 내부적으로 처리하며, 대체 API는 없습니다. Windows 트리 종료 헬퍼 `terminate_windows_process_tree`는 더 이상 `timeout_seconds` 인수를 받지 않습니다. 이 값은 사용된 적이 없었습니다(Job Object 종료는 즉시 이루어짐).

### `stdio_client` 종료 재작업: 정상적으로 종료된 서버의 자식 프로세스가 POSIX에서 살아 있음

`stdio_client`가 stdin을 닫은 후 서버가 스스로 종료되면, POSIX에서는 서버가 남긴 백그라운드 자식 프로세스를 의도적으로 살려 둡니다. 그 수명은 서버가 관리할 일이기 때문입니다. 이전의 종료 대기는 프로세스 종료가 아니라 stdio 파이프가 닫히는 것을 기준으로 했으므로, 상속받은 파이프를 보유한 자식 때문에 정상적으로 동작하는 서버가 멈춘 것처럼 보였습니다. 종료는 유예 기간 전체 동안 지연된 다음 트리 종료를 시도했지만, 실제로는 이미 종료된 서버에 대해 실패하고(프로세스 그룹을 더 이상 조회할 수 없음) 경고를 로그에 기록했으며, 어차피 자식은 살아 있었습니다. (이 기준은 Python 3.11 이상에만 해당하는 asyncio 동작입니다. Python 3.10과 trio 백엔드에서는 이전 대기도 이미 프로세스 종료 시점에 완료되었으므로 불필요한 지연이 발생하지 않았습니다.) 유예 기간 안에 종료되지 않는 서버는 여전히 전체 프로세스 그룹과 함께 종료됩니다. Windows에서 자식은 서버의 Job Object에 유지되며 여전히 종료 시점에 강제 종료됩니다. 이제는 핸들이 우연히 가비지 컬렉션될 때가 아니라 작업 핸들이 닫힐 때 결정적으로 이루어집니다.

`stdio_client`가 서버가 생성한 모든 것을 강제 종료하는 데 의존했다면, 서버가 종료할 때 자신의 자식을 종료하게 하거나(stdin이 EOF에 도달하는 것이 종료 신호임), `stdio_client`가 종료된 후 호스트 애플리케이션에서 프로세스 트리를 정리하세요.

관련된 종료 개선 사항이 두 가지 있습니다. `stdio_client`는 이제 종료할 때 자신의 파이프 끝을 결정적으로 닫으므로, 상속받은 stdout에 계속 쓰는 살아남은 자식은 클라이언트가 사라지면 `EPIPE`/`SIGPIPE`를 받습니다(이전에는 가비지 컬렉션될 때까지 파이프가 남아 있었음). 그리고 아직 실행 중인 서버에 대한 쓰기 실패는 이제 원시 `BrokenResourceError`가 `stdio_client` 컨텍스트를 빠져나가는 대신 읽기 측에서 닫힌 연결(`CONNECTION_CLOSED`)로 나타납니다.

`terminate_posix_process_tree`는 이제 프로세스가 자신의 프로세스 그룹을 이끌 것을 요구합니다(`start_new_session=True`로 생성). `getpgid()` 조회와 프로세스별 종료/강제 종료 대체 처리는 없어졌습니다. win32 유틸리티 로거의 이름은 이제 `mcp.os.win32.utilities`입니다(이전에는 `client.stdio.win32`).

### `stdio_server`가 프로토콜 스트림을 비공개 디스크립터에 유지함

서비스하는 동안 stdio 트랜스포트는 전송 스트림을 비공개 디스크립터로 옮기고 fd 0은 널 장치를, fd 1은 stderr를 가리키게 하며, 종료할 때 둘 다 복원합니다. 하위 프로세스와 핸들러 코드는 더 이상 프로토콜 바이트를 읽거나 스트림에 쓸 수 없습니다([#671](https://github.com/modelcontextprotocol/python-sdk/issues/671) 수정). 일반적인 서버는 아무것도 할 필요가 없으며, 세션 중에 fd 0/1을 직접 검사하거나 조작하는 코드는 이제 전송 스트림이 아니라 전환된 대상을 보게 됩니다.

마이그레이션이 필요한 패턴이 하나 있습니다. fd 0을 감시해 사라진 클라이언트를 감지하는 워치독 스레드입니다(POSIX 전용 패턴이며 Windows에는 `select.poll`이 없음). 널 장치는 이전 파이프처럼 동작하지 않습니다. `POLLHUP`이나 `POLLERR`를 보고하지 않으며, 즉시 그리고 영구적으로 읽기 가능하다고 보고합니다(Linux의 `poll()`에서는 `POLLIN`과 기본 이벤트 마스크에서의 `POLLOUT`, `select()`에서는 준비됨으로 보고하며, macOS는 장치에 `POLLNVAL`을 보고할 수 있음). `POLLHUP`이나 `POLLERR`를 기다리는 감시자는 조용히 무력화되고, 모든 이벤트를 "클라이언트가 사라짐"으로 취급하는 감시자는 이제 아예 실행되지 않는 대신 시작 시점에 실행됩니다. 대신 부모 프로세스를 감시하세요. POSIX에서는 `os.getppid()`가 바뀌면 종료하세요. 고아 프로세스는 부모가 다시 지정되므로 클라이언트가 죽으면 이 값이 바뀝니다. 이 방법은 v1과 v2에서 모두 동작하며 디스크립터 배치에 의존하지 않습니다.

또한 새로운 점으로, 프로세스의 기본 스트림에서 두 번째 `stdio_server()`를 동시에 실행하면 이제 stdin을 두고 조용히 경쟁하는 대신 `RuntimeError`가 발생합니다. 이는 원래 동작한 적이 없는 구성입니다(stdin은 하나뿐임).

알아 두면 좋은 점으로, 상속받은 stdout으로 많은 출력을 스트리밍하는 자식 프로세스는 이제 이를 클라이언트의 stderr 채널로 스트리밍합니다. 클라이언트 로그에 남기고 싶지 않은 출력은 캡처하고, stderr 파이프를 비우지 않는 클라이언트는 서버에 배압을 가한다는 점에 유의하세요(v1의 stderr 로깅에서도 마찬가지임).

### WebSocket 트랜스포트 제거됨

WebSocket 트랜스포트가 제거되었습니다. `mcp.client.websocket.websocket_client`, `mcp.server.websocket.websocket_server`, 선택적 의존성 추가 기능 `ws`(`mcp[ws]`)는 더 이상 존재하지 않습니다. WebSocket은 MCP 명세의 일부였던 적이 없습니다. 대신 표준 HTTP에서 서버에서 클라이언트로의 스트리밍을 포함한 양방향 통신을 지원하는 streamable HTTP 트랜스포트(클라이언트에서는 `mcp.client.streamable_http.streamable_http_client`, 서버에서는 `streamable_http_app()`)를 사용하세요.

## OAuth와 서버 인증

### 변경되지 않은 인증 표면

인증 API의 대부분은 v1에서 이어집니다. `mcp.client.auth` / `mcp.server.auth` 사용법을 조사한 결과 아래 섹션에 문서화된 변경 사항만 나온다면 예상된 것입니다. 특히 다음과 같습니다.

- **OAuth 클라이언트 핵심.** `OAuthClientProvider`는 [제거된 `timeout`](#timeout-parameter-removed-from-oauthclientprovider)과 [`AuthorizationCodeResult`를 반환하는 `callback_handler`](#oauth-callback_handler-returns-authorizationcoderesult)를 제외하면 v1 생성자를 유지하며, RFC 8707 리소스 검사를 재정의하기 위한 선택적 `validate_resource_url` 콜백이 추가되었습니다. 시그니처는 `OAuthClientProvider(server_url, client_metadata, storage, redirect_handler=None, callback_handler=None, client_metadata_url=None, validate_resource_url=None)`입니다. `PKCEParameters`, `TokenStorage`와 `mcp.client.auth`가 내보내는 예외(`OAuthFlowError`, `OAuthTokenError`, `OAuthRegistrationError`)는 변경되지 않았습니다. `mcp.client.auth.extensions.client_credentials`는 더 이상 우연히 `OAuthTokenError`를 재내보내지 않으므로 `mcp.client.auth`에서 임포트하세요. `provider.context`(`OAuthContext`: `current_tokens`, `token_expiry_time`, `is_token_valid()`, `can_refresh_token()`, `clear_tokens()`)도 이어지지만, 여전히 안정성을 보장하지 않는 내부 객체입니다.
- **클라이언트 자격 증명 확장.** `mcp.client.auth.extensions.client_credentials`의 `ClientCredentialsOAuthProvider`, `PrivateKeyJWTOAuthProvider`, `SignedJWTParameters`, `static_assertion_provider`는 [`scopes=` → `scope=` 이름 변경](#scopes-renamed-to-scope-on-the-client-credentials-providers)과 [`RFC7523OAuthClientProvider`/`JWTParameters` 제거](#rfc7523oauthclientprovider-and-jwtparameters-removed)를 제외하면 v1 시그니처를 유지합니다. 기본 클래스는 이제 `httpx2.Auth`이며([`httpx`와 `httpx-sse`가 `httpx2`로 대체됨](#httpx-and-httpx-sse-replaced-by-httpx2) 참고), `token_endpoint_auth_method="client_secret_post"`는 토큰 요청 본문을 변경합니다([`client_secret_post` 토큰 요청에 이제 `client_id`가 포함됨](#client_secret_post-token-requests-now-include-client_id) 참고).
- **탐색과 등록 헬퍼.** `mcp.client.auth.utils`는 v1 헬퍼(`build_protected_resource_metadata_discovery_urls`, `build_oauth_authorization_server_metadata_discovery_urls`, `handle_*_response` 코루틴, `extract_field_from_www_auth`/`extract_scope_from_www_auth`, `get_client_metadata_scopes`)를 유지하며, 타입이 `httpx`에서 `httpx2` 요청/응답 객체로 변경되었습니다. 추가된 항목인 `union_scopes`, `validate_metadata_issuer`, `validate_authorization_response_iss`, `credentials_match_issuer`와 `get_client_metadata_scopes`의 선택적 `client_grant_types`는 이름 변경이 아니라 새로운 것입니다.
- **리소스 서버 표면.** `TokenVerifier`, `AccessToken`, `OAuthAuthorizationServerProvider`(`mcp.server.auth.provider`), `AuthSettings`, `create_auth_routes`/`create_protected_resource_routes`, `BearerAuthBackend`/`RequireAuthMiddleware`, `AuthContextMiddleware`/`get_access_token`, `mcp.shared.auth`, `mcp.shared.auth_utils`, `MCPServer`의 `auth=`/`auth_server_provider=`/`token_verifier=` 키워드는 모두 이어집니다. `AccessToken`에는 v1.27.2부터 선택적 `subject`와 `claims` 필드가 있으므로, 이를 추가하기 위해서만 존재하던 서브클래스는 제거할 수 있습니다. SDK가 호스팅하는 인가 서버는 [`/token`과 `/revoke`에서 더 엄격해진 클라이언트 인증](#stricter-client-authentication-at-token-and-revoke)에 따라서만 변경되며, 추가적인 [SEP-990](https://github.com/modelcontextprotocol/modelcontextprotocol/issues/990) 정체성 어설션 요소(`AuthSettings(identity_assertion_enabled=True)` / `create_auth_routes(..., identity_assertion_enabled=True)`와 기본적으로 이 권한 부여를 거부하며 재정의할 수 있는 `OAuthAuthorizationServerProvider.exchange_identity_assertion`)가 더해졌습니다. `mcp.shared.auth` 메타데이터 모델은 필드를 유지하며, 추가된 항목은 아래 섹션에서 다룹니다.

### `RFC7523OAuthClientProvider`와 `JWTParameters` 제거됨

`RFC7523OAuthClientProvider`(1.23.0부터 사용 중단됨)와 그 `JWTParameters` 모델이 `mcp.client.auth.extensions.client_credentials`에서 제거되었습니다. 이 제공자는 SDK가 발급하거나 미리 만든 JWT로 [RFC 7523](https://datatracker.ietf.org/doc/html/rfc7523) §2.1 `jwt-bearer` *권한 부여*를 구현했으며, 이를 지정하는 MCP 인증 확장은 없습니다. 실제로 실행하는 플로에 맞게 만들어진 제공자로 대체하세요.

- 클라이언트 시크릿을 사용하는 기계 간 통신([`io.modelcontextprotocol/oauth-client-credentials`](https://modelcontextprotocol.io/extensions/auth/oauth-client-credentials)): `ClientCredentialsOAuthProvider(server_url=..., storage=..., client_id=..., client_secret=...)`.
- 시크릿 대신 JWT로 인증하는 기계 간 통신(같은 확장이며, `client_credentials` 권한 부여에 RFC 7523 §2.2 `private_key_jwt` 클라이언트 인증을 사용함. 확장이 JWT에 대해 실제로 지정하는 모드임): `PrivateKeyJWTOAuthProvider(server_url=..., storage=..., client_id=..., assertion_provider=...)`. `SignedJWTParameters(issuer=..., subject=..., signing_key=...).create_assertion_provider()`로 어설션을 만들거나(`JWTParameters` 서명 필드를 대체함), `static_assertion_provider(token)`으로 미리 만든 JWT를 감싸세요(`JWTParameters(assertion=...)`을 대체함).
- `jwt-bearer` 권한 부여로 엔터프라이즈 ID-JAG 제시([SEP-990](https://github.com/modelcontextprotocol/modelcontextprotocol/issues/990)): `mcp.client.auth.extensions.identity_assertion`의 `IdentityAssertionOAuthProvider`.

이 제공자의 세 번째 모드인, 토큰 교환에 `private_key_jwt` 클라이언트 인증을 사용하는 대화형 `authorization_code` 플로에는 대체 항목이 없으며 의도적으로 제거되었습니다. 테스트 스위트에서 실행된 적이 없고 이를 지정하는 MCP 인증 확장도 없습니다. 이에 의존했다면 배포 환경을 설명하는 이슈를 열어 주세요.

### OAuth 메타데이터 URL에 더 이상 끝 슬래시가 추가되지 않음

`OAuthMetadata`, `ProtectedResourceMetadata`, `OAuthClientMetadata`는 이제 `url_preserve_empty_path=True`(Pydantic 2.12 이상)를 설정합니다. 전송 데이터에서 파싱한 경로 없는 URL은 끝 슬래시를 얻는 대신 빈 경로를 유지하므로, 예를 들어 `https://as.example.com`인 `issuer`는 `https://as.example.com/`이 아니라 `https://as.example.com`으로 왕복됩니다. 이는 단순 문자열 비교([RFC 3986](https://datatracker.ietf.org/doc/html/rfc3986) §6.2.1)를 요구하는 [RFC 9207](https://datatracker.ietf.org/doc/html/rfc9207) / [RFC 8414](https://datatracker.ietf.org/doc/html/rfc8414) 발급자 비교에서 중요합니다. 이미 만들어진 `AnyHttpUrl` 객체로 Python에서 구성한 URL은 영향을 받지 않으며(생성 시점에 정규화됨), 문자열/JSON에서 파싱한 값만 변경됩니다.

이는 `OAuthClientMetadata.redirect_uris`의 전송 형태도 변경합니다. 문자열로 전달된 경로 없는 리다이렉트 URI(예: `redirect_uris=['http://localhost:8080']`)는 이제 `http://localhost:8080/` 대신 `http://localhost:8080`으로 직렬화되며, 클라이언트는 `/authorize`와 토큰 교환 요청에 이를 그대로 보냅니다. [RFC 6749](https://datatracker.ietf.org/doc/html/rfc6749) §3.1.2.3은 인가 서버가 정확한 문자열 비교로 리다이렉트 URI를 일치시킬 것을 요구하므로, 이전 SDK 릴리스로 (끝 슬래시가 있는) 이러한 URI를 등록했고 등록이 `TokenStorage`에 유지되어 있다면, 저장된 값이 이제 SDK가 전송하는 값과 일치하도록 클라이언트를 다시 등록하세요.

`AuthSettings`도 같은 이유로 이제 `url_preserve_empty_path=True`를 설정합니다. 문자열로 전달된 경로 없는 `issuer_url`(또는 `resource_server_url`)은 빈 경로를 유지하므로, 인가 서버는 메타데이터에서 `issuer`를 `https://as.example.com/`이 아니라 `https://as.example.com`으로 알립니다. 이전에는 모델이 값을 보기 전에 끝 슬래시가 추가되어, 제공되는 발급자가 RFC 8414 / RFC 9207에 따라 클라이언트가 비교하는 값과 일치하지 않았습니다. 이미 만들어진 `AnyHttpUrl` 객체를 전달하면 여전히 생성 시점에 정규화되므로, 보존된 형태를 얻으려면 문자열을 전달하세요.

### OAuth `callback_handler`가 `AuthorizationCodeResult`를 반환함

`OAuthClientProvider`에 전달하는 `callback_handler`는 이제 `(code, state)`의 `tuple[str, str | None]` 대신 `AuthorizationCodeResult`를 반환합니다. 새 객체에는 클라이언트가 [RFC 9207](https://datatracker.ietf.org/doc/html/rfc9207) 인가 응답 발급자의 유효성을 검사할 수 있도록 `iss` 필드가 추가되었습니다([SEP-2468](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2468)). 리다이렉트에 `iss` 쿼리 매개변수가 있으면 인가 서버의 발급자와 일치해야 하며, 서버가 `authorization_response_iss_parameter_supported`를 알렸는데 `iss`가 없으면 거부됩니다.

**이전(v1):**

```python
async def callback_handler() -> tuple[str, str | None]:
    params = parse_qs(urlparse(await wait_for_redirect()).query)
    return params["code"][0], params.get("state", [None])[0]
```

**이후(v2):**

```python
from mcp.client.auth import AuthorizationCodeResult


async def callback_handler() -> AuthorizationCodeResult:
    params = parse_qs(urlparse(await wait_for_redirect()).query)
    return AuthorizationCodeResult(
        code=params["code"][0],
        state=params.get("state", [None])[0],
        iss=params.get("iss", [None])[0],
    )
```

유효성 검사가 실행될 수 있도록 리다이렉트의 `iss` 쿼리 매개변수를 전달하세요. 이를 생략하면 `authorization_response_iss_parameter_supported`를 알리는 서버에 대해서는 플로가 `OAuthFlowError`로 실패하고, 이를 알리지 않으면서 `iss`를 보내는 서버에 대해서는 검사를 조용히 건너뜁니다.

### 클라이언트 자격 증명 제공자에서 `scopes=`의 이름이 `scope=`로 변경됨

`ClientCredentialsOAuthProvider`와 `PrivateKeyJWTOAuthProvider`는 값이 리스트가 아니라 공백으로 구분된 단일 문자열인데도 요청 스코프를 `scopes`라는 키워드로 받았습니다. 이제 매개변수는 RFC 6749 전송 매개변수, `OAuthClientMetadata.scope`, 더 새로운 `IdentityAssertionOAuthProvider`와 일치하는 `scope`입니다.

**이전(v1):**

```python
ClientCredentialsOAuthProvider(..., scopes="read write")
```

**이후(v2):**

```python
ClientCredentialsOAuthProvider(..., scope="read write")
```

### `client_secret_post` 토큰 요청에 이제 `client_id`가 포함됨

`token_endpoint_auth_method="client_secret_post"`를 사용하면 토큰 요청 본문은 이제 [RFC 6749](https://datatracker.ietf.org/doc/html/rfc6749) §2.3.1이 요구하는 대로 `client_id`와 `client_secret`을 모두 포함합니다. v1은 `client_secret`만 보냈습니다. 인가 코드 요청과 갱신 요청에는 이미 `client_id`가 있었으므로, 관찰할 수 있는 차이는 `ClientCredentialsOAuthProvider(..., token_endpoint_auth_method="client_secret_post")`가 보내는 `client_credentials` 교환입니다(구성된 경우 `resource`/`scope`도 포함).

```text
# v1
grant_type=client_credentials&client_secret=SECRET
# v2
grant_type=client_credentials&client_id=CLIENT_ID&client_secret=SECRET
```

두 매개변수를 모두 요구하는 인가 서버는 v1 요청에 `401 invalid_client`로 응답했으므로, v1에서 이 제공자는 사실상 기본값인 `client_secret_basic`에서만 동작했습니다. 수동 `client_id` 주입이나 401을 고정한 테스트를 제거하세요. 이제 교환은 구성한 대로 성공합니다.

### `OAuthClientProvider`에서 `timeout` 매개변수 제거됨

`OAuthClientProvider`는 더 이상 `timeout` 인수를 받지 않으며 `OAuthContext.timeout`도 없어졌습니다. 이 값은 저장되었지만 읽힌 적이 없어 아무것도 제한하지 않았으므로, 제거해도 런타임에 바뀌는 것은 없습니다.

**이전(v1):**

```python
provider = OAuthClientProvider(server_url, client_metadata, storage, timeout=120.0)
```

**이후(v2):**

```python
provider = OAuthClientProvider(server_url, client_metadata, storage)
```

사용자가 인가를 완료하기를 기다리는 시간을 제한하려고 `timeout`을 전달했다면, 실제로 기다리는 곳인 `redirect_handler`/`callback_handler` 안에서 `with anyio.fail_after(120): ...`와 같이 제한을 적용하세요. 전체 v2 생성자(v1의 매개변수에서 `timeout`을 빼고 새로운 선택적 `validate_resource_url` 콜백을 더함)는 [변경되지 않은 인증 표면](#unchanged-auth-surfaces)에 나와 있습니다.

### 클라이언트가 `issuer`가 일치하지 않는 인가 서버 메타데이터를 거부함

OAuth 탐색 중에 `OAuthClientProvider`는 이제 [RFC 8414](https://datatracker.ietf.org/doc/html/rfc8414) 섹션 3.3이 요구하는 대로 인가 서버 메타데이터의 `issuer`가 보호된 리소스 메타데이터에 알려진 인가 서버 URL과 정확히 일치하는지 검사합니다([SEP-2468](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2468)). 비교는 단순 문자열 비교([RFC 3986](https://datatracker.ietf.org/doc/html/rfc3986) 섹션 6.2.1)이므로 끝 슬래시만 달라도 불일치로 간주합니다. (보호된 리소스 메타데이터를 게시하지 않는 이전 서버의 경우 예상 값은 MCP 서버 자체의 오리진이며, 이때는 끝 슬래시가 있는 루트 발급자도 허용됩니다.) v1은 검사 없이 메타데이터를 받아들였으므로, 두 값이 일치하지 않는 서버 조합은 v1에서는 문제없이 인증되었지만 이제 전체 플로가 실패합니다. 예를 들어 MCP 서버의 보호된 리소스 메타데이터가 다음을 알리는데

```json
{"authorization_servers": ["https://as.example.com"]}
```

인가 서버의 RFC 8414 메타데이터에는 `"issuer": "https://as.example.com/"`가 있으면, v1은 탐색을 완료하고 플로를 진행합니다. v2는 다음과 같이 중단합니다.

```text
OAuthFlowError: Authorization server metadata issuer mismatch: https://as.example.com/ != https://as.example.com
```

클라이언트 측에서 재정의할 방법은 없습니다. 대신 배포를 수정하세요. 인가 서버의 `issuer`를 보호된 리소스 메타데이터의 `authorization_servers` 목록에 있는 URL(보호된 리소스 메타데이터가 없으면 MCP 서버의 오리진)과 문자열이 같게 만드세요. v2가 이러한 URL의 정확한 문자열 형태를 보존하는 방법은 [OAuth 메타데이터 URL에 더 이상 끝 슬래시가 추가되지 않음](#oauth-metadata-urls-no-longer-gain-a-trailing-slash)을 참고하세요.

### 인가 서버가 지원하면 OAuth 클라이언트가 `offline_access`를 요청하고 `prompt=consent`를 추가함([SEP-2207](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2207))

OAuth 클라이언트는 이제 인가 서버의 메타데이터가 `scopes_supported`에 `offline_access` 스코프를 알리고 클라이언트의 `grant_types`에 `refresh_token`(기본값)이 포함되어 있으면 요청 스코프에 이를 추가합니다. 요청 스코프에 `offline_access`가 포함되면, OIDC가 오프라인 접근에 요구하는 대로 인가 요청에 `prompt=consent`도 포함됩니다. `offline_access`를 알리는 인가 서버(Keycloak과 Auth0는 기본적으로 알림)에 대해, 변경하지 않은 v1 클라이언트는 다른 인가 URL을 보냅니다.

**이전(v1):**

```text
https://as.example.com/authorize?...&scope=read
```

**이후(v2):**

```text
https://as.example.com/authorize?...&scope=read offline_access&prompt=consent
```

관찰할 수 있는 결과는 세 가지입니다. 이전에 OIDC 제공자가 재방문 사용자를 조용히 다시 인가하던 곳에서 최종 사용자는 인가할 때마다 대화형 동의 화면을 보게 됩니다. v1이 요청한 적 없는 갱신 토큰이 발급되어 `TokenStorage`를 통해 유지되므로 부여되는 스코프가 더 넓어집니다. 허용 목록에 없는 스코프를 거부하는 엄격한 인가 서버에서는 플로가 `invalid_scope`로 실패할 수 있습니다. `prompt=consent` 부분은 v1에서 `offline_access`가 이미 스코프 선택에 포함되어 있던 경우에도 적용됩니다.

v1의 동작(`offline_access` 요청 없음, 동의 프롬프트 없음, 갱신 토큰 없음)을 유지하려면 클라이언트의 권한 부여 타입을 제한하세요.

```python
client_metadata = OAuthClientMetadata(
    client_name="my-client",
    redirect_uris=["http://localhost:3000/callback"],
    grant_types=["authorization_code"],
)
```

이렇게 하면 클라이언트가 `refresh_token` 권한 부여 없이 등록되어 토큰 갱신도 비활성화됩니다. `prompt=consent`는 최종 스코프를 기준으로 하므로, 강제 동의 화면 없이 갱신 토큰만 사용하는 설정은 없습니다.

### OAuth 클라이언트 자격 증명이 해당 인가 서버에 바인딩됨([SEP-2352](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2352))

유지되는 OAuth 클라이언트 자격 증명은 이제 이를 발급한 인가 서버에 바인딩됩니다. `OAuthClientInformationFull`은 등록 후 SDK가 설정하는 `issuer`를 기록합니다. 이후 서버의 보호된 리소스 메타데이터가 다른 인가 서버를 가리키면, 클라이언트는 한 서버의 `client_id`를 다른 서버에 제시하는 대신 바인딩된 자격 증명(과 이전 토큰)을 버리고 새 서버에 다시 등록합니다. URL 기반 클라이언트 ID(CIMD)는 이식할 수 있으므로 영향을 받지 않으며, 기록된 발급자가 없는 자격 증명(사전 등록되었거나 이 변경 전에 저장된 것)은 그대로 둡니다. 기존 `TokenStorage` 구현에는 API 변경이 없습니다. `issuer`는 변경되지 않은 `get_client_info`/`set_client_info`를 통해 왕복됩니다.

### 단계적 인가가 이전에 요청한 스코프를 합침([SEP-2350](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2350))

`403 insufficient_scope` 챌린지가 단계적 재인가를 트리거하면, OAuth 클라이언트는 이제 스코프를 챌린지된 것만으로 교체하는 대신 이전에 요청한 스코프와 새로 챌린지된 스코프의 합집합을 요청합니다. 이렇게 하면 이후 작업에서 권한을 높일 때 이전 작업에 부여된 권한이 사라지지 않습니다. API 변경은 없으며, 더 넓은 스코프는 재인가 요청에서 자동으로 전송됩니다.

### OAuth 동적 클라이언트 등록이 `application_type`을 보냄([SEP-837](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/837))

`OAuthClientMetadata`에는 이제 동적 클라이언트 등록 중에 전송되는 `application_type` 필드가 있습니다. 기본값은 루프백 리다이렉트 URI를 사용하는 MCP 클라이언트(CLI와 데스크톱 앱)에 적합한 `"native"`입니다. 로컬이 아닌 호스트에서 제공되는 브라우저 기반 클라이언트는 `"web"`으로 설정해야 합니다.

```python
from mcp.shared.auth import OAuthClientMetadata

client_metadata = OAuthClientMetadata(
    redirect_uris=["https://app.example.com/callback"],
    application_type="web",
)
```

OIDC에서 `application_type`을 생략하면 기본값이 `"web"`이며, 인가 서버는 이 경우 네이티브 클라이언트가 사용하는 `localhost` 리다이렉트 URI를 거부할 수 있습니다. `"native"`를 보내면 이를 피할 수 있습니다. OIDC가 아닌 서버는 이 매개변수를 무시합니다.

### `OAuthClientInformationFull`이 더 이상 `OAuthClientMetadata`의 서브클래스가 아니며, 서버가 대체한 메타데이터를 파싱함

`OAuthClientMetadata`는 클라이언트가 보내는 등록 요청이고, `OAuthClientInformationFull`은 동적 클라이언트 등록 응답에서 파싱한, 등록된 클라이언트에 대한 인가 서버의 기록입니다. v1에서는 후자가 전자를 상속했으므로, 응답이 이 SDK가 보낼 만한 요청이어야 하는 것처럼 타입이 지정되었습니다. 하지만 그렇지 않습니다. [RFC 7591 §3.2.1](https://datatracker.ietf.org/doc/html/rfc7591#section-3.2.1)은 서버가 "등록 중에 제출된 클라이언트의 요청 메타데이터 값을 거부하거나 대체하고 적절한 값으로 바꿀" 수 있게 합니다. 실제 서버는 OIDC Registration의 `web`/`native`를 벗어난 `application_type`, 명시적인 `null`, SDK가 구현하지 않은 `token_endpoint_auth_method`, 빈 `redirect_uris`를 반환합니다. 상속된 엄격한 타입은 이들을 각각 2xx 응답에 대한 `ValidationError`로 만들었습니다. 서버가 이미 클라이언트를 프로비저닝한 후이므로 등록은 버려지고 고아 상태가 되었습니다.

둘은 이제 공유 `OAuthClientMetadataBase`를 상속하는 형제 클래스입니다. `OAuthClientMetadata`는 엄격한 타입을 유지하지만(SDK는 여전히 등록되지 않은 `application_type`을 *보내기*를 거부함), `OAuthClientInformationFull`은 서버가 돌려줄 수 있는 값을 받아들입니다.

```python
# v1
class OAuthClientInformationFull(OAuthClientMetadata): ...

# v2
class OAuthClientMetadata(OAuthClientMetadataBase): ...          # request: strict
class OAuthClientInformationFull(OAuthClientMetadataBase): ...   # server record: tolerant
```

`OAuthClientInformationFull`에서 `application_type`과 `token_endpoint_auth_method`는 이제 `str | None`이고, `grant_types`는 `list[str]`이며, `redirect_uris`는 선택 사항입니다(`list[AnyUrl] | None`, 최소 길이 없음). `client_id`는 이제 필수입니다(`str`). [RFC 7591 §3.2.1](https://datatracker.ietf.org/doc/html/rfc7591#section-3.2.1)이 응답에 이를 필수로 요구하며, 이것이 없는 등록된 클라이언트의 기록은 애초에 의미가 없었습니다. 이러한 필드를 읽기만 하는 코드는 영향을 받지 않습니다. `isinstance(client_info, OAuthClientMetadata)`에 의존하거나 `OAuthClientMetadata`가 예상되는 곳에 `OAuthClientInformationFull`을 전달한 코드는 기록 타입을 직접 참조해야 합니다. `validate_scope()`와 `validate_redirect_uri()`는 기록과 함께 이동했습니다. 이들은 (인가 서버 코드가 보유하는 타입인) `OAuthClientInformationFull`의 메서드이며 `OAuthClientMetadata`에서는 더 이상 사용할 수 없습니다.

서버가 보내는 등록 응답은 더 이상 이러한 필드 때문에 거부되지 않습니다. 자리 표시자로 직렬화된 멤버(명시적인 `null`이나 `""`)는 생략된 키로 읽히므로 기본값이 적용됩니다. 대체된 값을 사용할 수 있는지는 파싱 시점이 아니라 실제로 중요한 곳에서 판단합니다. 동적 클라이언트 등록이 인가 코드 플로가 사용할 수 없는 자격 증명으로 완료되면, 클라이언트는 기록을 저장하거나 인가를 시작하기 전에 문제를 명시하는 `OAuthRegistrationError`를 발생시킵니다. `none`, `client_secret_post`, `client_secret_basic`이 아닌 `token_endpoint_auth_method`(해당 플로에 어설션을 서명할 키가 없는 `private_key_jwt` 포함)이거나, 서버가 `client_secret`을 발급하지 않은 시크릿 기반 방식인 경우가 이에 해당합니다. 이와 별도로, SDK가 전혀 알지 못하는 방식이 있는 저장되거나 사전 등록된 기록은 토큰 교환에 도달하면 `OAuthTokenError`를 발생시킵니다. 이러한 기록에 `private_key_jwt`가 있으면 거기에서 예외가 발생하지 않으므로, 클라이언트 자격 증명 교환에서만 어설션을 서명하는 `PrivateKeyJWTOAuthProvider`는 갱신이 거부되어도 여전히 새로 교환해 복구합니다.

SDK 자체의 등록 엔드포인트는 이제 201 응답에 등록된 모든 메타데이터를 반환합니다(RFC 7591 §3.2.1). 여기에는 v1이 돌려주는 값에서 빠뜨렸던 클라이언트의 `application_type`(클라이언트의 `"web"` 대신 기본값을 조용히 보고했음)과, `client_secret`이 발급될 때마다 포함되는 `client_secret_expires_at`(시크릿이 만료되지 않으면 `0`)이 있습니다. 또한 이제 `private_key_jwt` 등록에 대해, 어떤 요청도 인증하지 않는 방식을 확인해 주는 대신 `400 invalid_client_metadata`로 응답합니다.

### `/token`과 `/revoke`에서 더 엄격해진 클라이언트 인증

v2는 SDK가 호스팅하는 인가 서버(`create_auth_routes`)의 클라이언트 인증을 두 가지 방식으로 강화합니다. 둘 다 자동으로 적용되며, 클라이언트 기록을 직접 프로비저닝하는 경우에만 서버 코드를 변경해야 합니다.

**클라이언트 인증 실패가 이제 `invalid_client`를 반환합니다.** v1에서 `/token`의 모든 `ClientAuthenticator` 실패(알 수 없는 `client_id`, 잘못된 시크릿, 만료된 시크릿)는 `unauthorized_client`와 함께 HTTP 401을 반환했습니다. v2는 [RFC 6749](https://datatracker.ietf.org/doc/html/rfc6749) §5.2가 클라이언트 인증 실패에 지정한 코드인 `invalid_client`를 반환합니다.

```text
# v1
401 {"error":"unauthorized_client","error_description":"Invalid client_id"}
# v2
401 {"error":"invalid_client","error_description":"Invalid client_id"}
```

`unauthorized_client`는 이제 성공적으로 인증되었지만 요청한 권한 부여가 허용되지 않은 클라이언트에만 사용됩니다. 이전 오류 코드를 문자열로 비교하는 클라이언트 코드, 통합 테스트, 알림을 업데이트하거나, 클라이언트와 서버가 서로 다른 시점에 마이그레이션하는 동안 둘 다 허용하세요.

**저장된 시크릿이 없는 시크릿 기반 클라이언트가 거부됩니다.** v1에서 `ClientAuthenticator`는 시크릿이 저장되어 있을 때만 유효성을 검사했으므로, 시크릿 기반 인증 방식이 있지만 시크릿이 없는 직접 프로비저닝한 클라이언트 기록은 자격 증명이 전혀 없이도 인증되었습니다. v2는 권한 부여를 처리하기 전에 이러한 클라이언트를 거부합니다. `/token`은 401 `invalid_client`를, `/revoke`는 401 `unauthorized_client`를 반환하며, 둘 다 설명은 "Client is registered for secret-based authentication but has no stored secret"입니다. 시크릿 없이 `client_secret_post`나 `client_secret_basic`을 명시적으로 설정한 기록만 영향을 받습니다. 기본값 `token_endpoint_auth_method=None`을 유지한 기록은 두 버전에서 모두 실패하고, DCR로 등록된 클라이언트는 항상 생성된 시크릿을 받습니다.

**이전(v1):**

```python
from mcp.shared.auth import OAuthClientInformationFull

LEGACY_CLIENT = OAuthClientInformationFull(
    client_id="legacy-client",
    client_secret=None,  # no secret stored
    token_endpoint_auth_method="client_secret_post",  # but a secret-based method
    redirect_uris=["http://localhost:1234/cb"],
)
```

**이후(v2):** 클라이언트를 공개 클라이언트로 등록하거나, 이후 클라이언트가 제시해야 하는 시크릿을 저장하세요.

```python
LEGACY_CLIENT = OAuthClientInformationFull(
    client_id="legacy-client",
    token_endpoint_auth_method="none",  # public client, no secret expected
    redirect_uris=["http://localhost:1234/cb"],
)
```

## 더 엄격한 프로토콜 유효성 검사와 전송 동작

### 서버 핸들러 결과를 프로토콜 스키마로 유효성 검사함

서버 핸들러가 반환한 결과는 이제 전송하기 전에 협상된 프로토콜 버전의 스키마로 유효성을 검사합니다. 규격에 맞지 않는 결과는 서버 측에서 예외를 발생시키고 클라이언트는 `INTERNAL_ERROR` 응답을 받습니다. 대부분의 기존 코드가 마주칠 경우는 `Tool.inputSchema`입니다. 명세는 이것이 `"type": "object"`를 포함할 것을 요구하므로 빈 `{}`는 이제 거부됩니다.

유효성 검사는 모델을 생성할 때가 아니라 결과를 전송용으로 직렬화할 때 실행됩니다. `Tool(name="t", input_schema={})`는 여전히 생성되므로, 이러한 도구를 만드는 픽스처는 `tools/list` 핸들러가 이를 반환할 때만 실패합니다. 핸들러는 정상적으로 반환됩니다. 그다음 서버가 `pydantic.ValidationError`를 로그에 기록하고(`handler for 'tools/list' returned an invalid result`) 요청에 `INTERNAL_ERROR`로 응답하므로, 실패는 모델을 만든 줄이 아니라 클라이언트에 나타납니다.

### 클라이언트가 수신 트래픽을 프로토콜 스키마로 유효성 검사함

`ClientSession`은 이제 서버 요청, 알림, 결과를 `mcp.types` 모델로 파싱하기 전에 협상된 프로토콜 버전의 스키마로 유효성을 검사합니다. 이전의 단일 파싱이 허용하던, 명세에 맞지 않는 서버 출력은 이제 `list_tools()`, `call_tool()`과 비슷한 호출에서 `pydantic.ValidationError`를 발생시킬 수 있습니다. 결과의 추가 항목을 두는 공인된 위치는 여전히 `_meta`입니다. 명세는 사용자 정의 지원 기능을 허용하므로 알 수 없는 지원 기능 키는 유지됩니다.

### 알 수 없는 요청 메서드가 이제 `-32601`(Method not found)을 반환함

v1에서 SDK가 인식하지 못하는 메서드의 요청은 요청 유니언 유효성 검사에 실패해 `-32602`(`"Invalid request parameters"`, 빈 `data`)로 응답되었습니다. 이제 수신자가 제공하지 않는 모든 메서드(양쪽 중 어느 쪽에서든 인식되지 않는 메서드나 서버에 등록된 핸들러가 없는 명세 메서드)에는 모든 초기화 상태에서 JSON-RPC가 지정한 `-32601`(`"Method not found"`)로 응답하며 `data`에 메서드 이름을 담습니다. 클라이언트는 콜백이 등록되어 있지 않으면 v1에서와 같이 여전히 샘플링, 사용자 입력 요청, 루트 요청을 `-32600`으로 거절합니다. 이 경우에 이전 코드와 대조하던 것을 모두 업데이트하세요.

### OpenTelemetry가 기본적으로 켜져 있음

OpenTelemetry 트레이스 전파([SEP-414](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/414))는 이제 활성화된 상태로 제공됩니다. 모든 서버는 트레이싱 미들웨어를 설치하고 클라이언트는 나가는 요청마다 스팬을 엽니다. OpenTelemetry SDK가 구성되어 있지 않으면 이들은 아무 일도 하지 않으며 나가는 요청에 아무것도 추가되지 않습니다. 애플리케이션에 이미 전역 트레이서 제공자가 구성되어 있다면, 코드 변경 없이 MCP 클라이언트와 서버 스팬을 기록하기 시작하고 나가는 `_meta`에 W3C `traceparent` 필드가 주입되어 호출하는 서버로 트레이스 id가 전파됩니다. 스팬을 억제하려면 파이프라인에서 `mcp-python-sdk` 트레이서를 필터링하세요. 서버 미들웨어를 제거하는 방법은 [OpenTelemetry](run/opentelemetry.md)에 있습니다. 클라이언트 측 스팬과 `traceparent` 주입을 위한 공개 스위치는 없습니다.

SDK의 새 런타임 의존성 `opentelemetry-api`는 [패키징, 의존성, CLI](#packaging-dependencies-and-cli)에서 다룹니다.

## 테스트 유틸리티

### `create_connected_server_and_client_session` 제거됨

`mcp.shared.memory`의 `create_connected_server_and_client_session` 헬퍼가 제거되었습니다. 대신 `mcp.client.Client`를 사용하세요. `Server`나 `MCPServer` 인스턴스를 직접 받아 메모리 내 트랜스포트와 세션 설정을 처리합니다.

**이전(v1):**

```python
from mcp.shared.memory import create_connected_server_and_client_session

async with create_connected_server_and_client_session(server) as session:
    result = await session.call_tool("my_tool", {"x": 1})
```

**이후(v2):**

```python
from mcp.client import Client

async with Client(server) as client:
    result = await client.call_tool("my_tool", {"x": 1})
```

`Client`는 이전 헬퍼와 같은 콜백 매개변수(`sampling_callback`, `list_roots_callback`, `logging_callback`, `message_handler`, `elicitation_callback`, `client_info`)를 받고, 서버 측 오류를 표시하기 위한 `raise_exceptions`와 `read_timeout_seconds`(이제 `timedelta`가 아니라 일반 `float` 초. [타임아웃이 `timedelta` 대신 `float` 초를 받음](#timeouts-take-float-seconds-instead-of-timedelta) 참고)를 유지하며, 버전 협상을 제어하는 `mode`(기본값 `'auto'`, `'legacy'`는 v1의 initialize 전용 핸드셰이크를 재현함)를 추가합니다. 메서드 시그니처는 `ClientSession`과 같지 않습니다. `list_*()` 메서드는 `params=PaginatedRequestParams(...)`가 아니라 일반 `cursor=` 키워드로 페이지를 나눕니다([`ClientSession` 목록 메서드에서 `cursor` 매개변수 제거됨](#cursor-parameter-removed-from-clientsession-list-methods) 참고).

대비해야 할 결과가 하나 있습니다. 이전 헬퍼와 달리 `Client(server)`는 기본적으로 서버 시작 요청이 거부되는 2026-07-28을 협상합니다. 헬퍼를 통해 `ctx.elicit()`, `ctx.session.create_message()`, `list_roots()`를 구동하던 v1 테스트는 이제 콜백이 설정되어 있어도 `NoBackChannelError`로 실패합니다. `Client(server, mode="legacy", sampling_callback=..., elicitation_callback=..., list_roots_callback=...)`로 세대를 고정하거나 핸들러를 리졸버 의존성으로 이식하세요. [서버가 시작한 샘플링, 사용자 입력 요청, 루트에서 `NoBackChannelError`가 발생함](#server-initiated-sampling-elicitation-and-roots-raise-nobackchannelerror)을 참고하세요.

내부 `ClientSession`과 메모리 스트림에 직접 접근해야 한다면(예: 저수준 트랜스포트 테스트용) `mcp.shared.memory`에서 `create_client_server_memory_streams`를 여전히 사용할 수 있습니다.

```python
import anyio
from mcp.client.session import ClientSession
from mcp.shared.memory import create_client_server_memory_streams

async with create_client_server_memory_streams() as (client_streams, server_streams):
    async with anyio.create_task_group() as tg:
        tg.start_soon(lambda: server.run(*server_streams, server.create_initialization_options()))
        async with ClientSession(*client_streams) as session:
            await session.initialize()
            ...
        tg.cancel_scope.cancel()
```

이 함수가 생성하는 스트림은 이제 일반 anyio 메모리 스트림이 아니라 컨텍스트를 전파하는 래퍼(`ContextReceiveStream`/`ContextSendStream`)입니다. `send`, `receive`, 비동기 순회, `close`, `aclose`, `clone`을 지원하지만, anyio 전용 메서드 `send_nowait`, `receive_nowait`, `statistics()`는 없어졌으며 `AttributeError`가 발생합니다. 대신 `await send(...)`/`await receive()`를 사용하거나, 전체 anyio API가 필요하면 일반 `anyio.create_memory_object_stream` 쌍을 직접 만드세요.

진행 상황을 보고하는 핸들러를 `Client(server)`로 옮길 때 동작상의 주의 사항이 하나 있습니다. `ctx.meta["progress_token"]`을 읽고 `session.send_progress_notification(token, ...)`을 호출하는 것은 JSON-RPC 트랜스포트 경로에만 해당합니다. 프로세스 내 모던 경로(`DirectDispatcher` / `Client(server)`)에서는 `_meta`에 전송 토큰이 없으므로, 토큰이 있을 때만 진행 상황을 보고하는 핸들러는 아무것도 보내지 않게 됩니다.

`ctx.report_progress(progress, total, message)`는 모든 디스패처에서 동작합니다. 토큰이 있으면 진행 상황 알림을 보내고, 없으면 디스패처의 진행 상황 채널을 통해 업데이트를 전달하며, 호출자가 진행 상황을 전혀 요청하지 않았을 때만 아무 일도 하지 않습니다([클라이언트에서 서버로의 진행 상황 사용 중단됨](#client-to-server-progress-deprecated-2026-07-28)도 참고). `session.send_progress_notification(progress_token, ...)`은 변경되지 않았으며, 이미 토큰을 보유한 코드를 위해 JSON-RPC 트랜스포트에서 여전히 동작합니다.

## 사용 중단

아래의 모든 사용 중단은 타입 검사기 경고일 뿐 아니라 런타임 경고이기도 합니다. 사용 중단된 메서드와 헬퍼는 호출할 때마다 `mcp.MCPDeprecationWarning`을 내보내고, 사용 중단된 `Server(...)` 생성자 매개변수(`on_set_logging_level`, `on_roots_list_changed`, `on_progress`)는 생성 시점에 이를 내보냅니다. 이 범주는 `DeprecationWarning`이 아니라 `UserWarning`의 서브클래스이므로 기본적으로 표시됩니다. [사용 중단된 기능](deprecated.md)에 전체 목록과 각각의 대체 항목이 있습니다.

pytest의 `filterwarnings = ["error"]`에서는 해당 경고가 사용 중단된 첫 호출에서 예외가 됩니다. `@mcp.tool()` 핸들러 안에서는 이 예외를 다른 예외처럼 잡아 `CallToolResult(is_error=True)`로 반환하므로(`Error executing tool ...`이며 서버 로그에 `MCPDeprecationWarning` 트레이스백이 있음), 경고가 아니라 실패한 도구로 보입니다. 다음과 같이 하면 경고를 표시하되 치명적이지 않게 유지할 수 있습니다.

```toml
[tool.pytest.ini_options]
filterwarnings = [
    "error",
    "default::mcp.MCPDeprecationWarning",
]
```

대신 경고를 숨기려면 `"ignore::mcp.MCPDeprecationWarning"`(또는 [아래](#roots-sampling-and-logging-methods-deprecated-sep-2577)의 `warnings.filterwarnings` 호출)을 사용하고, 사용 중단된 경로를 의도적으로 실행하는 테스트는 `pytest.warns(MCPDeprecationWarning)`으로 감싸세요.

### 클라이언트 리소스 구독 메서드 사용 중단됨(SEP-2575)

[SEP-2575](https://github.com/modelcontextprotocol/modelcontextprotocol/issues/2575)는 2026-07-28 전송 형식에서 `resources/subscribe`와 `resources/unsubscribe`를 제거합니다. 대신 URI별 구독은 `subscriptions/listen` 필터로 전달됩니다. 클라이언트 메서드에는 이제 `typing_extensions.deprecated`가 있습니다.

- `Client.subscribe_resource()` / `Client.unsubscribe_resource()`
- `ClientSession.subscribe_resource()` / `ClientSession.unsubscribe_resource()`

이를 호출하면 `mcp.MCPDeprecationWarning`을 내보냅니다. 2025 세대 서버에서는 계속 동작하며 여전히 리소스를 감시하는 유일한 방법이므로, 2025-11-25(또는 이전) 서버와 통신하는 코드는 마이그레이션하지 말고 계속 호출하면서 경고를 필터링해야 합니다. 2026-07-28 서버는 이에 `-32601`(메서드를 찾을 수 없음)로 응답합니다. 이러한 연결에서는 수신 드라이버인 `Client.listen()`으로 마이그레이션하세요.

```python
async with client.listen(resource_subscriptions=["board://sprint"]) as sub:
    async for event in sub:  # ResourceUpdated(uri="board://sprint")
        ...
```

(고수준 `Client` 없이) 단독 `ClientSession`에서 같은 스트림은 `Client.listen()`이 감싸는 함수인 `mcp.client.subscriptions`의 `listen(session, resource_subscriptions=[...])`입니다. 이 함수에는 2026-07-28 연결이 필요하며 이전 연결에서는 `ListenNotSupportedError`가 발생합니다. 전체 클라이언트 측 계약(타입이 지정된 이벤트, 적용된 필터, 정상 종료와 `SubscriptionLost`)은 클라이언트 아래의 [구독](client/subscriptions.md#watching-the-stream) 페이지를 참고하세요.

### 루트, 샘플링, 로깅 메서드 사용 중단됨(SEP-2577)

[SEP-2577](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2577)은 2026-07-28 명세부터 루트, 샘플링, 로깅 기능을 사용 중단합니다. 사용 중단은 권고일 뿐입니다. 전송 수준의 변경은 없고, 지원 기능 협상도 변경되지 않았으며, 2025-11-25 이하를 협상하는 세션에서는 모든 메서드가 계속 동작합니다.

사용 중단과 백채널은 별개의 축입니다. 샘플링, 루트, 푸시 방식 사용자 입력 요청은 서버가 시작하는 *요청*이므로, 기본 프로세스 내 `Client(server)`를 포함해 2026-07-28에서 협상된 연결에서는 `create_message()`, `list_roots()`, `elicit()` / `elicit_form()`이 경고와 함께 동작하는 대신 `NoBackChannelError`를 발생시킵니다. 리졸버 마커 `Sample`, `ListRoots`, `Elicit`가 세대 간에 이식할 수 있는 형태입니다([서버가 시작한 샘플링, 사용자 입력 요청, 루트에서 `NoBackChannelError`가 발생함](#server-initiated-sampling-elicitation-and-roots-raise-nobackchannelerror) 참고).

이러한 기능의 사용자용 메서드에는 이제 `typing_extensions.deprecated`가 있으므로, 호출하는 곳에서 타입 검사기, IDE, 런타임이 사용 중단 경고를 표시합니다.

- 샘플링: `ServerSession.create_message()`, `ClientPeer.sample()`
- 루트: `ServerSession.list_roots()`, `ClientPeer.list_roots()`, `ClientSession.send_roots_list_changed()`, `Client.send_roots_list_changed()`
- 로깅: `ServerSession.send_log_message()`, `Connection.log()`, `ClientSession.set_logging_level()`, `Client.set_logging_level()`, `mcp.server.context.Context.log()`(저수준 `Context`), `MCPServer`의 `Context` 헬퍼 `log()`, `debug()`, `info()`, `warning()`, `error()`

사용 중단된 지원 기능의 핸들러를 등록하는 것도 사용 중단되었습니다. `Server.__init__` 매개변수 `on_set_logging_level`(로깅)과 `on_roots_list_changed`(루트)는 이제 `typing_extensions.deprecated` 오버로드로 분리되었으므로, 둘 중 하나라도 전달하면 타입 검사기가 표시하고 생성 시점에 `mcp.MCPDeprecationWarning`을 내보냅니다. `on_progress`도 같은 패턴을 따릅니다(아래 참고). 사용 중단되지 않은 오버로드에서는 이러한 매개변수를 생략하므로 일반적인 경우에는 경고가 없습니다.

코드에서 경고를 숨기려면 범주를 필터링하세요.

```python
import warnings
from mcp import MCPDeprecationWarning

warnings.filterwarnings("ignore", category=MCPDeprecationWarning)
```

사용 중단 기간에는 마이그레이션이 필요하지 않습니다. 향후 명세 버전에서 제거될 수 있으므로 새 코드는 이러한 기능을 기반으로 만들지 않아야 합니다.

### 클라이언트에서 서버로의 진행 상황 사용 중단됨(2026-07-28)

2026-07-28 명세는 `notifications/progress`를 서버에서 클라이언트 방향으로만 제한합니다. `ProgressNotification`은 더 이상 명세의 `ClientNotification`에 없습니다. `Client.send_progress_notification()`과 `ClientSession.send_progress_notification()`에는 이제 `typing_extensions.deprecated`가 있으며 런타임에 `mcp.MCPDeprecationWarning`을 내보냅니다. 2025-11-25 이하를 협상하는 서버에서는 계속 동작합니다. 저수준 `Server`의 `on_progress` 핸들러 등록은 위의 SEP-2577 핸들러 매개변수와 같은 방식으로 사용 중단되었습니다. `typing_extensions.deprecated` `Server.__init__` 오버로드에 있으며, 전달하면 생성 시점에 `mcp.MCPDeprecationWarning`을 내보냅니다.

서버 측에서는 원시 `ServerSession.send_progress_notification(progress_token, …)`보다 디스패처에 독립적인 새 `ServerSession.report_progress(progress, total, message)`(와 `MCPServer`의 `Context.report_progress()`)를 사용하세요. `report_progress`는 "호출자가 진행 상황을 요청하지 않으면 아무 일도 하지 않음" 규칙을 캡슐화하고 모든 디스패처에서 동작합니다. 토큰을 받는 원시 형태는 `_meta.progressToken`을 직접 읽는 핸들러를 위해 남아 있습니다.

## 2026 세대 연결에 관한 참고 사항

이 제목 아래의 모든 내용은 프로토콜 2026-07-28 이상에서 협상된 연결에서만 활성화되는 동작을 설명합니다. 2025-11-25(또는 이전) 상대방과 통신하는 마이그레이션된 v1 코드는 영향을 받지 않습니다. 눈에 띄는 예외는 기본적으로 2026-07-28을 협상하는 프로세스 내 `Client(server)`입니다(아래 첫 번째 하위 섹션). 이 가이드의 나머지 부분이 v1에서 v2로의 업그레이드 자체에 집중할 수 있도록 여기에 모았습니다.

### 서버가 시작한 샘플링, 사용자 입력 요청, 루트에서 `NoBackChannelError`가 발생함

2026-07-28 프로토콜에는 서버 시작 요청이 없으므로, 요청 중에 클라이언트에 다시 연락하는 핸들러(`ctx.elicit()`, `ctx.elicit_url()`, `ctx.session.create_message()`, `ctx.session.list_roots()`나 그 밖의 모든 `ServerSession` 요청 헬퍼)는 이러한 연결에서 요청을 보내는 대신 `NoBackChannelError`를 발생시킵니다. 프로세스 내 `Client(server)`는 기본적으로 2026-07-28을 협상하므로([`Client`의 기본값이 `mode='auto'`임](#client-defaults-to-modeauto) 참고), 변경하지 않은 v1 샘플링이나 사용자 입력 요청 도구의 첫 스모크 테스트는 실패합니다. 어떤 요청도 클라이언트에 도달하지 않으므로 클라이언트에 `sampling_callback=` / `elicitation_callback=`을 설정해도 아무것도 바뀌지 않습니다.

`NoBackChannelError`는 `mcp.shared.exceptions`에 있으며 `MCPError`의 서브클래스입니다(코드 `-32600`, 메시지 `Cannot send '<method>': this transport context has no back-channel for server-initiated requests.`). `@mcp.tool()` 안에서 발생하면 `CallToolResult(is_error=True)`가 아니라 최상위 JSON-RPC 오류로 클라이언트에 도달합니다([`@mcp.tool()` 핸들러에서 발생한 `MCPError`가 이제 JSON-RPC 오류로 나타남](#mcperror-raised-from-an-mcptool-handler-now-surfaces-as-a-json-rpc-error) 참고). [문제 해결](troubleshooting.md) 페이지에서 클라이언트 측 트레이스백을 살펴봅니다. `stateless_http=True` 서버에 대한 레거시 세션과, `json_response=True` 서버에 대한 상태 유지 레거시 세션의 요청 범위 채널에서도 같은 예외가 발생합니다(JSON 본문은 정확히 하나의 응답만 전달하므로 요청 중의 `ctx.elicit()`를 실을 수 없음. 세션의 독립 `GET` 스트림은 여전히 관련 없는 메시지를 전달함). 둘 다 v1이 메시지를 버리고 멈추던 곳입니다([`Server.run()`이 더 이상 `stateless` 플래그를 받지 않음](#serverrun-no-longer-takes-a-stateless-flag)). 알림은 이 예외를 발생시키지 않습니다. `send_log_message()`, `send_tool_list_changed()`와 그 밖의 알림 헬퍼는 채널이 없는 곳에서 디버그 로그와 함께 버려지며(변경 알림 헬퍼는 채널이 있든 없든 모든 2026 세대 연결에서 버려짐. [변경 알림은 `subscriptions/listen` 스트림으로만 전달됨](#change-notifications-travel-only-on-subscriptionslisten-streams) 참고), 도구의 `UrlElicitationRequiredError`는 영향을 받지 않습니다(요청이 아니라 오류 응답임).

마이그레이션하는 방법은 두 가지입니다.

- 2026 이전 버전으로 연결해 **당분간 푸시 동작을 유지합니다**. `Client(server, mode="legacy", sampling_callback=..., elicitation_callback=...)`는 프로세스 내 연결을 포함해 v1의 `initialize` 핸드셰이크를 재현합니다. 직접 `initialize()`하는 저수준 `ClientSession`은 이미 2025 세대 버전을 협상하므로, 직접 만든 테스트 하네스는 영향을 받지 않습니다. 이 경로에서 샘플링과 루트는 여전히 사용 중단 상태입니다([SEP-2577](#roots-sampling-and-logging-methods-deprecated-sep-2577)).
- **세대 간에 이식할 수 있는 형태로 이식합니다**. 질문을 푸시하는 대신 반환합니다. 즉 리졸버가 `Elicit`, `Sample`, `ListRoots`(모두 `mcp.server.mcpserver`에 있음)를 반환하는 `Resolve(...)` 기반 매개변수를 사용합니다. SDK는 하나의 도구 본문으로 두 세대를 모두 지원하면서, 레거시 연결에서는 직접 사용자 입력을 요청하고 2026-07-28에서는 `InputRequiredResult` 다중 왕복을 진행합니다. [의존성](handlers/dependencies.md), [다중 왕복 요청](handlers/multi-round-trip.md), [레거시 클라이언트 지원하기](run/legacy-clients.md)를 참고하세요.

**이전(v1):**

```python
@mcp.tool()
async def book_table(date: str, ctx: Context) -> str:
    result = await ctx.elicit(f"Book a table for {date}?", schema=Confirmation)
    if result.action == "accept" and result.data.confirm:
        return f"Booked for {date}."
    return "No booking made."
```

**이후(v2), 세대 간 이식 가능:**

```python
from typing import Annotated

from mcp.server.mcpserver import Elicit, Resolve


async def ask_to_confirm(date: str) -> Elicit[Confirmation]:
    return Elicit(f"Book a table for {date}?", Confirmation)


@mcp.tool()
async def book_table(date: str, answer: Annotated[Confirmation, Resolve(ask_to_confirm)]) -> str:
    if answer.confirm:
        return f"Booked for {date}."
    return "No booking made."
```

클라이언트의 같은 `elicitation_callback`이 둘 다에 응답합니다. 리졸버를 사용하면 서버가 질문을 푸시하는 대신 *반환*할 수 있습니다.

### 로그 메시지는 수신을 선택한 요청에만 전달됨

2026-07-28에서 사용 중단된 로깅 지원 기능의 형태가 바뀝니다. `logging/setLevel`은 없어졌고 로그 전달은 요청별로 수신을 선택하는 방식이 됩니다. 서버는 `_meta`에 `io.modelcontextprotocol/logLevel`이 없는 요청에 대해 `notifications/message`를 보내서는 안 되며(MUST NOT), 키가 있으면 해당 수준 이상의 항목만 그 요청 자체의 스트림으로 보냅니다. 따라서 2026 세대 연결에서 요청 범위 로그 호출(`MCPServer`의 `Context`에 있는 `ctx.info(...)` 계열, `ctx.session.send_log_message(...)`, `Context.log(...)`)은 요청이 수신을 선택하지 않으면 조용히 버려지고(디버그 로그에 기록됨), 요청한 수준보다 낮으면 버려집니다. 수신을 선택할 요청이 없는 `Connection.log(...)`는 여기에서 전혀 보내지 않습니다. 2025-11-25 이하 연결에서는 아무것도 바뀌지 않습니다.

가장 눈에 띄는 결과는 기본적으로 2026-07-28을 협상하는 프로세스 내 `Client(server)`에서 나타납니다. 이전에 모든 메시지를 받던 `logging_callback`은 이제 클라이언트가 수신을 선택할 때까지 아무것도 받지 않습니다. 바로 이를 위해 `Client`에 `log_level` 인수가 추가되었으며, 모든 모던 요청에 예약된 `_meta` 키로 기록됩니다.

```python
async with Client(server, logging_callback=on_log, log_level="info") as client:
    await client.call_tool("chatty", {})  # info and above reach `on_log`
```

`log_level=None`(기본값)은 수신을 선택하지 않음을 의미하며(`logging_callback`만으로는 선택한 것이 아님), 단일 요청은 자체 `meta=`에 키를 제공해 클라이언트 전체 기본값을 재정의할 수 있습니다(예: `mcp_types`의 `meta={LOG_LEVEL_META_KEY: "debug"}`). 이 선택은 이 SDK의 서버뿐 아니라 일반적으로 2026 세대 서버에 대해 명세가 요구하는 것입니다. 2026 로그 전달은 구조적으로 요청 범위이므로, `send_log_message`의 `related_request_id`는 여기에서 더 이상 독립 스트림을 선택하지 않습니다. 전달되는 것은 모두 요청하는 스트림으로 전달됩니다.

### 변경 알림은 `subscriptions/listen` 스트림으로만 전달됨

2026-07-28 연결에서 `notifications/tools/list_changed`, `notifications/prompts/list_changed`, `notifications/resources/list_changed`, `notifications/resources/updated`는 클라이언트가 연 `subscriptions/listen` 스트림을 통해서만 클라이언트에 도달합니다. 명세는 구독이 요청하지 않은 알림 타입을 보내는 것을 금지합니다. v1 스타일의 세션 헬퍼(`ctx.session.send_tool_list_changed()`, `send_prompt_list_changed()`, `send_resource_list_changed()`, `send_resource_updated(uri)`)는 대신 단순 사본을 연결의 독립 채널로 푸시하므로, 이러한 연결에서는 디버그 로그와 함께 버려집니다. streamable HTTP에서는 조용히 버려지고(독립 채널이 없음), 이전 v2 릴리스가 공유 파이프에 단순 알림을 쓰던 stdio에서도 이제 버려집니다. 2026 이전 연결에서 헬퍼는 v1에서와 같이 동작합니다.

스트림별로 표시하고 필터링하는 구독 버스에 게시하는 방식으로 마이그레이션하세요. `MCPServer`의 `Context`에서는 `await ctx.notify_tools_changed()`, `notify_prompts_changed()`, `notify_resources_changed()`, `notify_resource_updated(uri)`를, 저수준 `Server`에서는 자체 `SubscriptionBus`의 `await bus.publish(...)`를 사용합니다. [구독](handlers/subscriptions.md)을 참고하세요. 스트림은 서버가 해당 스트림에 대해 확인한 종류와 URI만 받습니다. 호출자별로 어떤 구독을 열 수 있는지 제한하려면 같은 페이지에서 다루는 미들웨어(`MCPServer(middleware=[...])`)에서 `subscriptions/listen`을 거부하세요.

## 도움이 필요한 경우

마이그레이션 중에 문제가 발생하면 다음을 수행하세요.

1. 업데이트된 메서드 시그니처는 [API 레퍼런스](https://py.sdk.modelcontextprotocol.io/api/mcp/)를 확인합니다
2. 업데이트된 사용 패턴은 [예제](https://github.com/modelcontextprotocol/python-sdk/tree/main/examples)를 검토합니다
3. 버그를 찾았거나 추가 도움이 필요하면 [GitHub](https://github.com/modelcontextprotocol/python-sdk/issues)에 이슈를 엽니다
