<!-- 원문: https://modelcontextprotocol.io/docs/2026-07-28/tools/inspector/web | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 웹 클라이언트

그래픽 MCP Inspector를 탭별로 살펴보기

웹 클라이언트는 Inspector에서 기능이 가장 풍부한 인터페이스로, 실제 MCP 연결을 소유하는 작은 Node 서버를 백엔드로 하는 단일 페이지 앱입니다. 기본 모드이므로 모드 플래그 없이 `npx @modelcontextprotocol/inspector`를 실행하면 이 클라이언트가 열립니다.

```bash
npx @modelcontextprotocol/inspector                       # empty, add servers in the UI
npx @modelcontextprotocol/inspector node build/index.js   # with an ad-hoc stdio server
npx @modelcontextprotocol/inspector --catalog ./mcp.json  # with a catalog file
```

## 세션 토큰

웹 클라이언트 뒤의 Node 서버는 컴퓨터에서 프로세스를 생성할 수 있으므로, 모든 `/api/*` 라우트를 실행마다 생성되는 토큰으로 보호합니다. 실행기는 그 토큰이 담긴 URL을 출력합니다. **그 URL을 여세요**. 기억에 의존해 `localhost:6274`를 입력하지 마세요.

브라우저는 다음 세 곳에서 우선순위대로 토큰을 찾습니다.

1. 페이지를 로드할 때마다 `index.html`에 주입되는 `window.__INSPECTOR_API_TOKEN__`. 이 덕분에 토큰 없는 URL로 새로 고치거나 북마크를 사용해도 계속 동작합니다.
2. `?MCP_INSPECTOR_API_TOKEN=...` 쿼리 문자열. 출력된 URL에서 사용하는 형식입니다.
3. 최후의 수단인 `sessionStorage`.

알려진 토큰으로 고정하려면 `MCP_INSPECTOR_API_TOKEN` 환경 변수를 설정하세요(스크립트로 시작할 때 유용합니다). 검사를 완전히 비활성화하려면 `DANGEROUSLY_OMIT_AUTH=true`를 설정하되, 다른 무엇도 해당 포트에 접근할 수 없는 컴퓨터에서만 그렇게 하세요. 둘 다 [웹 백엔드 환경 변수](configuration.md#web-backend-environment-variables)에 설명되어 있습니다. 토큰이 보호하는 것과 보호하지 않는 것은 [보안](security.md#the-web-backend-and-its-api-token)에 설명되어 있습니다.

## 개발 모드

`--dev`는 **웹 전용** 플래그입니다. 미리 빌드된 번들을 제공하는 대신 Vite 개발 서버를 실행하며, Inspector 자체를 개발할 때 필요합니다.

```bash
mcp-inspector --web --dev
```

프로덕션 `--web`은 빌드된 번들을 제공합니다. 게시된 패키지에는 이 번들이 항상 들어 있습니다. 새로 체크아웃한 소스에는 없으므로, 처음 시작할 때 실행기가 필요에 따라 빌드합니다.

## 탭 표시줄

| 탭 | 표시되는 경우 | 하는 일 |
| --- | --- | --- |
| **Servers** | 항상 | 서버 목록입니다. 서버를 추가, 편집, 가져오기, 연결하고 서버별 설정을 엽니다. |
| **Apps** | 서버가 MCP App 도구를 노출할 때 | 도구의 UI를 샌드박스 프레임에 렌더링합니다. |
| **Tools** | `tools` 지원 기능이 있을 때 | 스키마를 탐색하고, 인수를 채우고, 호출하고, 결과를 검사합니다. |
| **Prompts** | `prompts` 지원 기능이 있을 때 | 프롬프트를 나열하고, 인수를 제공하고, 생성된 메시지를 미리 봅니다. |
| **Resources** | `resources` 지원 기능이 있을 때 | 리소스를 탐색하고, 읽고, 구독합니다. |
| **Skills** | 세대와 관계없이 서버가 Skills 확장(SEP-2640)을 선언할 때 | 서버의 스킬을 탐색하고 가져옵니다. |
| **Events** | Events 확장을 선언한 서버에 모던 세대로 연결했을 때 | 서버의 이벤트 유형을 구독하고 도착하는 이벤트를 지켜봅니다. |
| **Tasks** | `capabilities.tasks`(레거시 세대) 또는 작업 확장(모던 세대)이 있을 때 | 오래 실행되는 도구 호출을 추적합니다. |
| **Logs** | `logging` 지원 기능이 있을 때 | 서버의 `notifications/message` 출력과 세대에 맞는 수준 제어를 제공합니다. |
| **Protocol** | 항상 | JSON-RPC 기록(요청, 응답, 알림)입니다. |
| **Network** | HTTP / SSE 서버일 때 | 상태, 헤더, 본문 등 원시 HTTP를 보여 줍니다. |
| **Console** | stdio 서버일 때 | 서버 프로세스의 `stderr`입니다. |

**Network**와 **Console**은 절대 함께 나타나지 않습니다. 레거시 세대와 모던 세대는 [프로토콜 세대](protocol-eras.md)에 설명되어 있습니다.

![](../../../../../../mcp/images/inspector/web-tab-bar.png.webp)

### 모니터링 사이드바

**Tasks**, **Logs**, **Protocol**, **Network**, **Console**은 *모니터 그룹*을 이룹니다. 그룹을 고정하면 탭 표시줄에서 나와 크기를 조절할 수 있는 오른쪽 열로 이동하므로, Tools나 Resources에서 작업하면서 트래픽을 지켜볼 수 있습니다. 열의 가장자리를 끌어 너비를 480픽셀에서 720픽셀까지 조절할 수 있습니다. 창이 좁으면 기본 영역이 최소 768픽셀을 유지하도록 상한이 줄어듭니다. 열 너비와 선택한 모니터 탭은 새로 고쳐도 유지됩니다.

사이드바에서 각 패널은 헤더에 간결한 필터를 유지하고, 정렬, **Refresh**, **Clear**, **Export** 작업은 **More actions** 오버플로 메뉴로 옮깁니다.

![](../../../../../../mcp/images/inspector/web-monitor-sidebar.png.webp)

## 활성 세션

웹 백엔드는 각 연결을 세션으로 열어 두며, 세션은 자신을 연 탭보다 오래 유지될 수 있습니다. 탭이 닫히거나 새로 고침되면, 백엔드는 새로 고침이나 OAuth 리디렉션이 세션을 다시 이어받을 수 있도록 60초 동안 세션을 유지한 다음 닫으며, 이때 stdio 서버 프로세스도 함께 종료합니다. **Active Sessions**는 모든 탭에서 백엔드가 보유한 모든 세션을 나열하므로, 탭보다 오래 살아남은 세션이나 서버가 비정상 종료된 세션을 찾아 Inspector를 다시 시작하지 않고 종료할 수 있습니다.

헤더에서 **Client settings** 바로 왼쪽에 있는 **Active sessions** 버튼으로 여세요.

![](../../../../../../mcp/images/inspector/web-active-sessions-button.png.webp)

각 행에는 서버와 세션 ID, 트랜스포트, 상태, 세션이 생성된 시각, 탭이 마지막으로 연결된 시각(`now` 또는 `never`), 탭이 수집하기를 기다리는 대기 이벤트 수가 표시됩니다.

| 상태 | 의미 |
| --- | --- |
| **This tab** | 이 탭이 사용 중인 세션입니다. **Attached**도 함께 표시됩니다. |
| **Attached** | 현재 탭이 세션에 연결되어 있습니다. |
| **Detached** | 연결된 탭이 없습니다. 탭이 다시 연결되거나 백엔드가 닫을 때까지 이벤트가 대기열에 쌓입니다. |
| **Closed** | 종료되었거나 비정상 종료된 stdio 서버 프로세스처럼, 세션의 트랜스포트가 끊어졌습니다. |

![](../../../../../../mcp/images/inspector/web-active-sessions.png.webp)

**Terminate**는 세션의 연결을 닫아 stdio 서버 프로세스를 종료하고 목록에서 제거합니다. 여전히 연결되어 있는 탭에는 연결이 종료되었다고 알립니다. 새로 고침 버튼은 목록을 다시 읽고, **New tab**은 자체 세션을 가진 다른 Inspector 탭을 엽니다.

![](../../../../../../mcp/images/inspector/web-active-sessions-terminated.png.webp)

### 탭마다 하나의 연결 유지

브라우저는 호스트당 HTTP/1.1 연결을 여섯 개만 허용하며 같은 origin의 모든 탭이 이를 공유합니다. 따라서 각 Inspector 탭은 백엔드로 향하는 열린 이벤트 스트림을 정확히 **하나**만 유지하고, 자신이 여는 모든 세션을 그 스트림으로 보냅니다. 그래도 탭이 많으면 브라우저의 연결 풀을 모두 사용할 수 있으며, 그러면 브라우저는 요청을 실패시키지 않고 대기열에 넣습니다. 이를 감지한 탭은 **Browser connection limit reached** 경고와 함께 Active Sessions를 엽니다. 다른 Inspector 탭을 닫을 때까지 그 탭은 제대로 동작할 수 없습니다. 대기 중인 요청이 완료되면 경고가 사라집니다.

목록과 종료 작업은 백엔드 라우트 `GET /api/mcp/sessions`와 `DELETE /api/mcp/sessions/<id>`이며, 다른 모든 `/api` 라우트와 마찬가지로 [세션 토큰](#the-session-token)이 필요합니다.

## 서버

Servers 화면은 진입점입니다. 서버 행에는 트랜스포트, 연결 상태, 서버별 설정을 여는 컨트롤이 있습니다.

목록의 출처와 편집 가능 여부는 시작 방법에 따라 다릅니다.

| 시작 방법 | 서버 목록 | 편집 가능 여부 |
| --- | --- | --- |
| `mcp-inspector --web` | 기본 카탈로그 `~/.mcp-inspector/mcp.json`. 처음 시작할 때 초기 항목으로 채워집니다 | 예 |
| `--catalog <path>` | 해당 파일. 없으면 샘플 서버로 채워집니다 | 예 |
| `--config <path>` | 해당 파일. 읽기 전용입니다(쓰거나 초기 항목을 채우지 않음) | 아니요 |
| `--server-url <url>` 또는 위치 인수 명령 | 메모리에 보관되는 임시 서버 하나 | 아니요 |

처음 시작할 때 웹 클라이언트는 세 개의 샘플 서버로 카탈로그를 채웁니다. `/tmp`로 범위가 제한된 파일 시스템 서버, 표준 "everything" 레퍼런스 서버, MCP 조직이 호스팅하는 예제 서버(Streamable HTTP, 동적 클라이언트 등록을 통한 OAuth)입니다. CLI와 TUI가 대신 빈 카탈로그를 만드는 이유를 포함한 전체 규칙은 [설정과 플래그](configuration.md)를 참고하세요.

### 서버 설정

- **Protocol Era**: `legacy` / `auto` / `modern`. [프로토콜 세대](protocol-eras.md)를 참고하세요.
- **Log Level per Request**: 모던 세대 연결이 보내는 각 요청에 기본으로 표시하는 수준입니다. 사용하지 않으려면 `off`로 설정하세요([로깅](protocol-eras.md#logging) 참고).
- **Advertised Extensions**: Inspector가 `capabilities.extensions`에 선언하는 확장입니다. 디버깅용 조절 장치로, 서버는 클라이언트가 알리는 내용에 따라 등록하는 항목을 정당하게 바꿀 수 있습니다. Tasks 확장의 선택을 해제하고 `test-servers/configs/advertised-extensions-http.json` 픽스처([각 세대를 로컬에서 재현하기](protocol-eras.md#reproducing-each-era-locally)에 설정 방법이 있음)에 다시 연결하면 도구가 사라지는 것을 볼 수 있습니다.
- **Roots**: `roots` 클라이언트 지원 기능을 통해 알리는 루트입니다. 예를 들어 `@modelcontextprotocol/server-filesystem`은 `roots/list`를 호출해 허용된 디렉터리를 파악합니다.
- **Headers**, **타임아웃**, **OAuth** 필드입니다. 헤더는 작성한 그대로 카탈로그에 저장되고, OAuth 클라이언트 시크릿과 stdio `env:` 값은 [시크릿 저장소](configuration.md#where-secrets-are-stored)에 저장됩니다.
- **OAuth Settings**: 클라이언트 ID와 시크릿, 사전 등록된 클라이언트에 복사할 읽기 전용 **Redirect URI**(Inspector를 연 origin과 [콜백 경로](#client-settings)를 따름), **Scopes**(공백으로 구분), **Request refresh token**, **Send scope on token refresh**, **Skip issuer metadata validation**(Microsoft Entra ID의 멀티 테넌트 엔드포인트처럼 일치하지 않는 발급자를 게시하는 것으로 알려진 신뢰할 수 있는 인가 서버에만 사용), **Use DPoP (sender-constrained tokens)**, **Revoke tokens on clear**, 추가 인가 매개변수, 인가 및 토큰 URL 재정의, 그리고 `403 insufficient_scope`가 [단계적 인가](authorization.md#mid-session-re-authorization)를 시작할지 오류를 표시할지 결정하는 **Insufficient-scope response**가 있습니다. **Enterprise-managed authorization**은 대화형 로그인 대신 [클라이언트 설정](#client-settings)에서 설정한 엔터프라이즈 IdP를 통해 연결하며, 고정할 **Resource AS Client Private Key**와 **Resource AS Expected Issuer**를 추가합니다. **Clear stored OAuth state**는 서버의 토큰과 클라이언트 등록을 제거합니다.
- **Fetch Lists One Page at a Time**: 꺼져 있으면 연결할 때 목록 결과를 모든 페이지에 걸쳐 자동으로 모읍니다. 켜져 있으면 각 목록은 **Load next page** 컨트롤과 *N pages loaded* 상태와 함께 1페이지만 로드합니다. 도구, 리소스, 프롬프트 12개씩을 각각 세 페이지로 나누는 `test-servers/configs/pagination-http.json`으로 재현할 수 있습니다.

**Server Settings**, **Client Settings**, **Add / Edit / Clone server** 대화상자 아래쪽의 바닥글에는 사용 중인 시크릿 저장소의 이름이 표시되므로, 시크릿을 입력하는 곳에서 바로 확인할 수 있습니다. 시크릿이 메모리에만 있거나(다시 시작하면 사라짐), 암호화되지 않은 파일에 있거나, 권한이 느슨한 파일에 있거나, 읽을 수 없는 파일에 있으면 바닥글이 경고로 바뀝니다.

![](../../../../../../mcp/images/inspector/web-server-settings.png.webp)

### OAuth 상태 지우기

OAuth 자격 증명이 저장된 서버는 한 번의 클릭으로 사용할 수 있는 **Clear OAuth**를 두 곳에 제공합니다. 헤더의 연결 해제 버튼 오른쪽에 있는 아이콘과, 연결 여부와 관계없이 서버 목록의 카드에 있는 버튼입니다. 지우면 저장된 토큰과 클라이언트 등록이 삭제되고, **Revoke tokens on clear**가 꺼져 있지 않으면 권한 부여가 취소되며, 활성 세션이 종료되므로 두 곳 모두 확인을 요청합니다. 다음에 연결하면 새 인가 흐름이 실행됩니다.

### 클라이언트 설정

헤더의 **Client settings**에는 설치 수준의 설정이 있습니다. `client.json`에 저장되며(IdP 클라이언트 시크릿은 시크릿 저장소에 저장됨) 모든 서버가 공유합니다.

- **Enterprise-Managed Authorization**: 엔터프라이즈 IdP의 **Issuer**, **IdP Client ID**, **IdP Client Secret**입니다. 서버는 자체 OAuth Settings에서 사용을 선택합니다. [인가](authorization.md)를 참고하세요.
- **OAuth Client ID Metadata Document**: CIMD를 지원하는 인가 서버에서 Inspector가 클라이언트 ID로 사용하는 URL입니다.
- **OAuth Redirect**: 기본값 `/oauth/callback`이 아닌 경로를 나열하는 클라이언트 등록을 위해, 인가 서버가 다시 리디렉션하는 **Callback path**입니다. 그 결과로 만들어지는 리디렉션 URI가 아래에 표시됩니다.
- **Webhook receiver (Events)**: Inspector의 [웹훅 수신기](#events)의 공개 주소입니다. 이 값은 저장되지 않으며 프로세스가 실행되는 동안만 유지됩니다.

## 도구

도구를 선택하면 설명, 폼으로 렌더링된 입력 스키마, 어노테이션을 볼 수 있습니다. 폼을 채우고 호출하면 결과가 아래에 렌더링되며, 구조화된 콘텐츠, 포함된 리소스, 이미지를 기본으로 처리합니다.

모던 세대 서버에서는 이 화면에 미러링된 `Mcp-Param-*` 헤더, 제외된 도구, 별도의 `-32602` 오류 패널도 표시됩니다. 모두 [프로토콜 세대](protocol-eras.md#tools-mirrored-headers-and-excluded-tools)에서 다룹니다.

![](../../../../../../mcp/images/inspector/web-tools.png.webp)

### 실행 기록

호출한 내용은 폼과 결과 아래의 **History** 패널에 결과, 시각, 소요 시간과 함께 도구당 최대 20개까지 보관됩니다. 기록은 세션에 속하므로 연결을 끊거나 서버를 전환하면 지워집니다. 실행을 펼치면 보낸 인수와 전체 결과 봉투를 볼 수 있습니다. **Re-run**은 해당 실행의 인수를 폼에 다시 불러와 다시 보냅니다. 실행 두 개를 선택하고 **Compare**를 선택하면 인수와 결과의 차이를 볼 수 있습니다.

화면이 너무 좁아 폼과 결과를 나란히 표시할 수 없으면 결과가 폼 아래로 이동합니다. Events 화면도 같은 방식으로 열을 쌓습니다.

### 부하 테스트

**Execute Tool** 옆에 있는 도구의 **Load test** 버튼을 누르면, 이 탭의 연결을 통해 도구나 붙여 넣은 시나리오를 반복적이고 동시적으로 호출하는 패널이 열리고 지연 시간과 오류율 요약이 표시됩니다. [부하 테스트](load-testing.md#in-the-web-client)를 참고하세요.

## 리소스

리소스와 리소스 템플릿을 MIME 타입, 설명과 함께 나열하고, 선택하면 콘텐츠를 읽으며, 구독을 지원하는 서버에서는 **Subscribe**를 제공합니다. 구독 방식은 세대에 따라 다릅니다. [리소스 구독](protocol-eras.md#resource-subscriptions)을 참고하세요.

![](../../../../../../mcp/images/inspector/web-resources.png.webp)

## 프롬프트

프롬프트 템플릿을 인수와 함께 나열하고, 제공한 인수에 대해 생성된 메시지를 렌더링합니다. 프롬프트가 의도한 결과를 만드는지 확인하는 가장 빠른 방법입니다.

![](../../../../../../mcp/images/inspector/web-prompts.png.webp)

## 이벤트

Events 탭은 서버의 [Events 확장](../../../../extensions/events/overview.md)(`io.modelcontextprotocol/events`)을 검사합니다. 클라이언트는 레거시 연결에서 `events/*`를 절대 보내지 않으므로, 이 확장을 선언한 서버에 모던 세대로 연결했을 때만 나타납니다.

- **이벤트 유형**: `events/list` 결과를 각 유형의 설명 및 지원하는 전달 모드와 함께 보여 줍니다. `x-mcp-header` 어노테이션이 유효하지 않아 제외된 유형은 이유와 함께 나열됩니다.
- **구독 폼**: 유형의 입력 및 페이로드 스키마, 요청에 담기는 헤더, 인수 폼, 유형이 지원하는 모드로 제한된 전달 모드 선택기(폴링, 푸시, 웹훅), 모드의 옵션이 있습니다. 폼이 실행 중인 구독과 일치하면 **Subscribe**가 **Unsubscribe**로 바뀝니다.
- **구독**: 구독마다 카드 하나가 있으며 모드와 상태, 현재 커서, 이벤트, 공백, 오류, 재연결, 중복, 유효하지 않은 페이로드의 집계를 보여 줍니다. **Stop**, **Resume**, **Remove**로 제어하고, **Filter Log**로 로그를 해당 구독으로 좁힙니다.
- **발생한 이벤트**: 최신순으로 표시되며, 각 페이로드는 페이로드 스키마 유효성 검사 배지가 붙은 비활성 JSON 텍스트로 표시되고, 공백, 오류, 재연결, 종료 표시가 사이사이에 나타납니다.

**웹훅** 전달의 경우 Inspector가 서명 시크릿을 생성하며(**Copy**와 **Regenerate** 제공. Protocol 탭과 Network 탭을 포함해 표시되는 모든 곳에서 가려짐), UI 포트의 `POST /webhooks/events`에서 직접 전달을 받을 수 있습니다. 서버는 공개 `https` 주소로만 전달하므로 UI 포트로 연결되는 터널을 실행하고(`ngrok http 127.0.0.1:6274` 또는 `cloudflared tunnel --url http://127.0.0.1:6274`), 그 URL을 `--webhook-public-address`나 `MCP_WEBHOOK_PUBLIC_ADDRESS`로, 또는 **Client Settings → Webhook receiver (Events)**에서 지정하세요. 그러면 구독 폼의 **Use the Inspector's receiver**가 콜백을 채웁니다. 공개 주소가 설정될 때까지 폼에는 대신 **Set a public address…**가 표시됩니다. 주소를 변경해도 기존 구독은 이동하지 않으므로, 구독을 취소하고 다시 구독하세요.

!!! warning "Warning"

    터널은 포트 전체를 전달합니다. 기본 설정과 `--web`을 사용하면, 터널의 호스트 이름으로 도착한 요청은 웹훅 수신기와 `/healthz`에만 도달합니다. 터널의 호스트 이름을 `MCP_INSPECTOR_ALLOWED_HOSTS`나 `ALLOWED_ORIGINS`에 추가하지 마세요. 그러면 URL을 아는 누구에게나 페이지와 API 토큰을 제공하게 됩니다. 또한 터널 뒤에서 `--dev`를 사용하지 마세요.

## 앱

[MCP Apps](../../../../extensions/apps/overview.md)는 UI를 포함하는 도구입니다. Apps 탭은 **별도의 포트**에서 제공되는 샌드박스 iframe에 앱을 렌더링하고, `ui/*` 브리지를 실행해 보며, 뷰가 제출한 `ui/message`와 `notifications/message` 로그를 프레임 아래 패널에 표시합니다.

- 샌드박스는 자체 포트에서 수신하며 기본값은 `6275`입니다(`MCP_SANDBOX_PORT`로 설정). UI 리소스가 `_meta.ui.domain`을 선언한 앱의 문서는 세 번째 리스너인 앱 origin에서 제공되며, 기본값은 `6278`입니다(`MCP_APP_ORIGIN_PORT`). 웹 포트와 함께 두 포트를 모두 노출하거나 전달하세요.
- 샌드박스는 `frame-ancestors` CSP로 제한되며, 대괄호로 감싼 IPv6 리터럴은 유효한 CSP host-source가 아닙니다. 따라서 `http://[::1]:...`이 **아니라** `localhost`, `127.0.0.1`, 호스트 이름, LAN IPv4로 Inspector에 접속하세요.
- 기본적으로 샌드박스 URL은 바인드 주소의 일반 `http`이므로, `https://` Inspector 페이지는 프레임을 혼합 콘텐츠로 차단합니다. 이는 페이지가 프록시를 통해 `https`로 제공되든, UI 리스너만 다루는 `INSPECTOR_TLS_KEY_PATH`와 `INSPECTOR_TLS_CERT_PATH`를 통해 제공되든 마찬가지입니다. TLS 리버스 프록시 뒤에서는 `MCP_SANDBOX_FULL_ADDRESS`(와 `MCP_APP_ORIGIN_FULL_ADDRESS`)를 브라우저가 각 리스너에 접근하는 공개 `https://` 주소로 설정하세요. 둘 다 Inspector UI와 origin을 공유할 수 없으며, 공유하는 값은 경고와 함께 무시됩니다.

호스트는 앱에 부여된 권한을 강제합니다. `_meta.ui.visibility`가 `"app"`을 제외하는 도구나 서버가 나열하지 않는 도구에 대한 뷰의 `tools/call`은 서버에 도달하기 전에 `-32602`로 거부됩니다. 호스트가 로드한 문서에서 벗어나 이동하려는 프레임은 제거되며, 호스트가 그 이유를 표시합니다.

CLI를 우선하는 자동 검토 흐름은 [레시피](recipes.md#reviewing-an-mcp-app)를 참고하세요.

![](../../../../../../mcp/images/inspector/web-apps.png.webp)

## 프로토콜, 네트워크, 콘솔

세 탭은 같은 트래픽을 서로 다른 상세 수준으로 보여 줍니다.

- **Protocol**: JSON-RPC 기록입니다. 요청은 응답과 짝지어지고, 알림은 인라인으로 표시되며, [MRTR](protocol-eras.md#multi-round-tool-results-mrtr) 라운드는 하나의 대화로 묶이고, 명세 오류는 클래스별로 렌더링됩니다.
- **Network**: SSE 및 Streamable HTTP 서버의 HTTP 계층입니다. 상태 코드, 요청과 응답 헤더, 본문을 보여 줍니다. 모던 연결에서는 표준화된 `Mcp-*` 헤더가 강조되고 센티널 값이 디코딩됩니다.
- **Console**: 연결된 stdio 서버 프로세스의 `stderr`입니다. 대부분의 stdio 서버가 자체 진단 정보를 여기에 출력합니다.

Network 헤더와 본문의 자격 증명 값은 본문별, 헤더 테이블별로 **Reveal** 토글 뒤에 `••••••••`로 표시되며, 로그 자체에는 전송된 그대로 보관됩니다. **Export**는 민감 정보를 가린 사본을 씁니다. URL의 자격 증명 쿼리 매개변수, 웹훅 서명 시크릿, 잘린 JSON 본문은 항목을 캡처할 때 제거되므로 다시 표시할 수 없습니다. 그 외에는 Protocol과 Console이 트래픽을 전송된 그대로 보여 줍니다. 항목은 지우거나 내보낼 수 있습니다.

![](../../../../../../mcp/images/inspector/web-protocol.png.webp)

## 딥 링크

드라이버(스크립트, CI 하네스, CLI의 [`--print-handoff`](authorization.md#handing-off-from-the-web-client-to-the-cli))는 한 번의 이동으로 *연결된* Inspector에 접근할 수 있습니다.

```
http://127.0.0.1:6274/?serverUrl=<url>&transport=http|sse&autoConnect=<token>
```

| 매개변수 | 의미 |
| --- | --- |
| `serverUrl` | MCP 서버 URL입니다. `http:` / `https:`로 제한되며, 조작된 `javascript:`나 `file:` 값은 거부됩니다. |
| `transport` | `http`(기본값) 또는 `sse`입니다. |
| `autoConnect` | **필수 CSRF 게이트입니다.** 실행마다 생성되는 세션 토큰과 같아야 하며, 이 토큰은 서버를 시작한 쪽만 알고 있습니다. |

추가 매개변수 세 개를 사용하면 *렌더링된 앱*으로 바로 이동합니다. `openApp=<toolName>`은 도구를 지정하고, `appArgs=<base64url(JSON)>`은 인수를 제공하며(도구의 스키마 기본값에 병합됨), `autoOpen=<token>`은 도구 호출을 자동으로 실행합니다. `autoOpen`은 호출을 실행하므로 `autoConnect`와 같은 필수 토큰 게이트가 적용됩니다.

## 호스트 바인딩과 origin

기본적으로 Inspector는 `127.0.0.1`에 바인딩하고 해당 포트의 루프백 origin에서 온 요청만 받아들입니다. 백엔드가 컴퓨터에서 프로세스를 생성하므로 두 기본값을 모두 보안 경계로 취급하세요.

`Host` 헤더 허용 목록은 `GET /`를 포함한 모든 라우트보다 먼저 실행됩니다. `Host`가 `localhost`나 `*.localhost` 이름, IPv4 또는 대괄호로 감싼 IPv6 리터럴, 바인드 호스트, `ALLOWED_ORIGINS` 항목의 호스트 이름, `MCP_INSPECTOR_ALLOWED_HOSTS`의 항목 중 하나가 아니면 요청에 `403`으로 응답합니다. 포트는 비교하지 않습니다. 동일 origin의 `GET /`에는 `Origin` 헤더가 없으므로 origin 허용 목록은 이를 전혀 보지 못합니다. DNS 리바인딩 페이지가 페이지를 로드해 토큰을 읽어 내는 것을 막는 것은 `Host` 검사입니다.

모든 인터페이스에 바인딩하는 것(`HOST=0.0.0.0`)은 `DANGEROUSLY_BIND_ALL_INTERFACES=true`를 설정하지 않으면 **거부**됩니다. *특정* 비루프백 주소에 바인딩하는 것은 한꺼번에 모든 인터페이스를 노출하는 것이 아니라 의도적인 단일 노출이므로 별도의 동의 없이 허용됩니다.

전체 매트릭스는 [네트워크에서 호스팅하기](recipes.md#hosting-on-a-network) 레시피를, 변수는 [설정](configuration.md#web-backend-environment-variables)을 참고하세요.
