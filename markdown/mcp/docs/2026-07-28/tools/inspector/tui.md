<!-- 원문: https://modelcontextprotocol.io/docs/2026-07-28/tools/inspector/tui | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# TUI 클라이언트

터미널 MCP Inspector: 탐색, 탭, 키보드 레퍼런스

TUI는 Inspector의 터미널 인터페이스로, 웹 클라이언트처럼 도구, 리소스, 프롬프트를 대화형으로 탐색할 수 있습니다. SSH로 접속한 원격 호스트, 접근이 제한된 환경, 또는 터미널에 머물고 싶을 때 사용하세요.

```bash
npx @modelcontextprotocol/inspector --tui node build/index.js   # with an ad-hoc stdio server
```

![](../../../../../../mcp/images/inspector/tui-tools.png.webp)

## 서버 선택하기

CLI와 달리 TUI에는 항목 하나를 고르는 `--server <name>` 플래그가 없습니다. 카탈로그나 설정 파일에서 서버를 읽어 그 안의 모든 서버를 로드하고, 화면의 목록에서 고르게 합니다.

```bash
mcp-inspector --tui --catalog mcp.json   # writable catalog, seeded empty if missing
mcp-inspector --tui --config mcp.json    # read-only session, errors if absent
```

`--catalog`와 `--config`가 모두 없고 [임시 대상](configuration.md#ad-hoc-targets)도 없으면, 기본 쓰기 가능 카탈로그 `~/.mcp-inspector/mcp.json`을 사용합니다. [설정과 플래그](configuration.md)를 참고하세요.

TUI는 [공유 서버 선택 플래그](configuration.md#shared-server-selection-flags)(`--server-url`, `--transport`, `--header`, `-e`, `--cwd`)와 임시 서버를 위한 `--protocol-era`, 그리고 [OAuth 클라이언트 플래그](configuration.md#cli-and-tui-oauth-client-flags)(`--client-id`, `--client-secret`, `--client-metadata-url`, `--client-config`, `--callback-url`)도 받습니다.

## 탭

| 탭 | 키 | 표시 내용 |
| --- | --- | --- |
| **Info** | `i` | 서버 설정(자격 증명 헤더와 URL 쿼리 토큰은 가려짐), 이름, 버전, 지침, 클라이언트가 알리는 루트(편집하려면 `e`를 누름)입니다. |
| **Auth** | `a` | 선택한 HTTP 또는 SSE 서버의 OAuth 상태입니다. 액세스 토큰의 디코딩된 클레임, 활성 연결도 끊는 **Clear OAuth State** 작업(`s`), **Use DPoP** 토글(`x`)이 포함됩니다. |
| **Resources** | `r` | 리소스를 탐색하고 읽습니다. |
| **Subscriptions** | `u` | 리소스를 구독하고 구독을 취소합니다(리소스 구독을 지원하는 서버). |
| **Prompts** | `m` | 프롬프트를 나열하고 인수와 함께 렌더링합니다. |
| **Skills** | `k` | 서버의 스킬을 나열하고 다이제스트와 프런트매터를 검증합니다(스킬 확장을 선언한 서버). |
| **Tools** | `t` | 도구를 보고 폼과 비슷한 입력으로 실행합니다. |
| **Tasks** | `s` | 작업을 나열하고, 결과를 가져오고, 취소하고, 완료된 작업을 지웁니다(Tasks를 지원하는 서버). |
| **Events** | `e` | 서버의 이벤트 유형을 나열하고, 폴링이나 푸시로 구독하고, 각 구독의 상태와 이벤트 로그를 읽습니다(Events 확장을 제공하는 서버). |
| **Protocol** | `p` | JSON-RPC 요청/응답/알림 기록입니다. |
| **Network** | `n` | SSE 및 [Streamable HTTP](../../../../specification/2026-07-28/basic/transports/index.md) 서버의 HTTP 트래픽입니다. |
| **Console** | `o` | 연결된 stdio 서버 프로세스의 `stderr`입니다. |

단축키는 항상 첫 글자를 사용하는 대신 충돌을 피합니다. **P**rotocol이 `p`를 사용하므로 Pro**m**pts는 `m`을 사용하고, `c`가 전역 Connect 작업이므로 **C**onsole은 `o`를 사용합니다. Ta**s**ks는 유일하게 남은 글자인 `s`를 사용하므로, Subscriptions는 `u`를, Skills는 `k`를 사용합니다. 두 글자는 로컬 작업이기도 합니다. Auth 창에 포커스가 있을 때 `s`는 OAuth 상태를 지우고, Info 창에 포커스가 있을 때 `e`는 루트를 편집하므로, 그곳에서는 어느 쪽도 탭을 전환하지 않습니다.

Auth, Network, Console은 적용되는 트랜스포트에서만 나타나고, Subscriptions, Skills, Tasks, Events는 연결된 서버가 지원할 때만 나타납니다. Events 확장은 2026-07-28 이후 프로토콜에만 있으므로 모던 세대 연결도 필요합니다(서버 항목에 `protocolEra: "modern"` 설정).

TUI가 서버에서 받아 표시하는 모든 것(이름, 설명, 결과, 리소스, 오류 메시지)의 터미널 제어 문자는 보이는 텍스트로 이스케이프되므로, 서버가 터미널을 다시 쓸 수 없습니다.

## 도구와 폼

도구에서 **Enter**를 누르면 입력 스키마로 만든 폼이 열립니다. 선택지 배열 인수(`items.enum`이 있는 `type: "array"`)는 다중 선택입니다. **Enter**를 눌러 열고, **Up**/**Down**으로 이동하고, **Space**로 각 값을 전환하고, **Enter**로 저장하세요. 편집하는 동안 `minItems`와 `maxItems`가 표시되며 호출을 보내기 전에 검사됩니다.

스키마에 이식성 문제가 있는 도구는 목록에 표시되고(출시된 클라이언트가 거부하는 구문은 빨간색 `!`, 일관되지 않게 처리되는 구문은 노란색 `?`), 세부 정보 창에 각 발견 사항이 제안하는 수정 방법과 함께 나열됩니다.

## 샘플링 요청과 사용자 입력 요청

TUI는 `sampling`과 두 가지 사용자 입력 요청 모드(`form`과 `url`)를 모두 알립니다. 호출이 진행되는 동안 도착한 서버 요청은 한 번에 하나씩 전체 화면 대화상자를 엽니다.

- **샘플링**(`sampling/createMessage`)은 응답 폼(텍스트, 모델, 중지 이유) 위에 메시지, 시스템 프롬프트, 토큰 한도를 표시합니다. 폼을 제출하면 승인됩니다.
- **폼 사용자 입력 요청**은 요청된 스키마를 다중 선택 필드를 포함해 도구와 같은 폼으로 렌더링합니다. 제출하면 수락됩니다.
- **URL 사용자 입력 요청**은 메시지와 URL을 표시합니다. `o`는 브라우저에서 URL을 열고(http와 https만), **Enter**는 완료를 알리고, `d`는 거절하고, **Esc**는 취소합니다.

샘플링이나 폼 대화상자에서 **Esc**를 누르면 한 줄 프롬프트가 열립니다(`r`은 샘플링 요청을 거부하고, `d`는 사용자 입력 요청을 거절하며 `c`는 취소합니다). 다른 키를 누르면 입력한 내용을 잃지 않고 폼으로 돌아갑니다.

## 탐색

| 키 | 동작 |
| --- | --- |
| `Tab` / `Shift+Tab` | 포커스 이동: 서버 목록 → 탭 표시줄 → 목록 → 세부 정보 |
| `Left` / `Right` 화살표(탭 표시줄에 포커스가 있을 때) 또는 탭의 글자 | 탭 전환 |
| `Up` / `Down` 화살표 | 포커스가 있는 창에 따라 서버 선택, 목록 이동, 세부 정보 스크롤 |
| `Enter` | 항목 선택, 도구 실행, 리소스 가져오기 |
| `c` | 선택한 서버에 연결 |
| `d` | 연결 해제 |
| `/` | 현재 목록 필터링(`Enter`는 필터 유지, `Esc`는 지우기) |
| `+` | 세부 정보 창을 전체 화면으로 열기 |
| `y` / `w` | 세부 정보 대화상자에서: 값을 복사하거나 파일로 저장(`w`는 도구 결과도 저장) |
| `?` | 키 바인딩 도움말 표시 또는 숨기기 |
| `Esc` 또는 `Ctrl+C` | 종료(`Esc`는 열려 있는 대화상자를 먼저 닫음) |

열려 있는 대화상자가 없을 때 **`?`**를 누르면 활성 탭 전용 키를 포함한 전체 키 바인딩 레퍼런스를 볼 수 있습니다.

## HTTP 서버 인가하기

1. HTTP 또는 SSE 서버를 선택하고 **`c`**를 눌러 연결합니다.
2. 서버에 인가가 필요하면 TUI가 자동으로 OAuth를 시작하고 브라우저에서 인가 URL을 엽니다.
3. 브라우저 리디렉션이 TUI의 루프백 리스너에 도착하면, **`c`**를 다시 누르지 않아도 연결이 저절로 완료됩니다.
4. **Auth** 탭에서 결과로 생긴 OAuth 상태를 검사하거나 지웁니다. 액세스 토큰의 디코딩된 클레임(발급자, 대상, 주체, 스코프, 발급 시각, 현재 기준 만료 시각. 서명은 검증하지 않음)이 표시되며, 불투명 토큰의 경우 토큰 응답의 `scope`와 `expires_in`이 표시됩니다. 지우면 인가 서버가 취소 엔드포인트를 알리는 경우 인가 서버에서 권한 부여도 취소됩니다. 이를 건너뛰려면 서버 항목에 `oauth.revokeOnClear: false`를 설정하세요.

Auth 탭에서 **`x`**를 누르면 선택한 서버의 **Use DPoP**가 전환되며, 이는 [DPoP](https://datatracker.ietf.org/doc/html/rfc9449)로 토큰을 발신자에 제한합니다. 항목의 `oauth.dpop` 설정에서 시작하고, 다음 연결 때 적용되며, 이 세션 동안만 유지됩니다(카탈로그에는 기록되지 않음).

TUI의 콜백 리스너 기본값은 `http://127.0.0.1:6276/oauth/callback`입니다. 포트는 의도적으로 고정되어 있습니다. 사전 등록된(정적) OAuth 클라이언트, [클라이언트 ID 메타데이터 문서(CIMD)](../../../../specification/2026-07-28/basic/authorization/client-registration.md#client-id-metadata-documents), 기업 관리형 IdP는 모두 리디렉션 URI를 미리 알아야 하기 때문입니다. 이 URI를 한 번 등록하면 여러 세션에서 동작합니다. 브라우저가 다른 컴퓨터에 있는 원격 호스트에서는 리디렉션이 이 리스너에 도달하도록 콜백 포트를 전달하세요. [콜백 URL](authorization.md#callback-urls)을 참고하세요.

대신 한 번에 하나의 TUI OAuth 흐름만 포트를 사용할 수 있습니다. 동시에 실행된 두 번째 흐름은 `EADDRINUSE`로 실패합니다. 이를 재정의하려면 `--callback-url`을 전달하거나 `MCP_OAUTH_CALLBACK_URL`을 설정하세요. 인스턴스마다 다른 고정 포트를 사용하거나, 인가 서버가 리디렉션 URI를 동적으로 등록한다면 OS가 할당하는 임시 포트를 위해 `http://127.0.0.1:0/oauth/callback`을 사용하세요.

!!! warning "Warning"

    리디렉션 URI는 등록한 것과 **정확히** 일치해야 합니다. 인가 서버 입장에서 `localhost`와 `127.0.0.1`은 서로 다른 URI입니다.

카탈로그의 서버별 OAuth 필드(정적 클라이언트 id/시크릿, 스코프, 기업 관리형 플래그)는 자동으로 적용됩니다. 설치 전체 설정(CIMD, 엔터프라이즈 IdP)은 웹 클라이언트의 **Client Settings** 대화상자가 쓰는 것과 같은 파일인 `~/.mcp-inspector/storage/client.json`에서 가져옵니다. 다른 파일을 가리키려면 `--client-config`나 `MCP_CLIENT_CONFIG_PATH`를 사용하세요.

전체 내용은 [인가](authorization.md)를 참고하세요.

![](../../../../../../mcp/images/inspector/tui-auth.png.webp)

## 요구 사항

TUI에는 raw 모드를 지원하는 실제 TTY가 필요합니다. 헤드리스 CI 작업에서는 유용하게 실행되지 않으므로 그곳에서는 [CLI](cli.md)를 사용하세요.
