<!-- 원문: https://modelcontextprotocol.io/docs/2026-07-28/tools/inspector/mcpdo | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# mcpdo 연결 클라이언트

MCP 서버에 한 번 연결한 뒤 이름이 지정된 연결에 여러 명령 실행하기

`mcpdo`는 `@modelcontextprotocol/inspector` 패키지에 `mcp-inspector`와 함께 포함된 **실험적** 명령줄 클라이언트입니다. [CLI 클라이언트](cli.md)는 연결하고, `--method` 하나를 실행하고, 연결을 끊습니다. 반면 `mcpdo`는 **한 번 연결**하고 연결을 열어 두므로, `ssh-agent`가 키를 로드된 상태로 유지하는 것처럼 어떤 셸에서든 그 연결에 여러 명령을 실행할 수 있습니다.

| | `mcp-inspector --cli` | `mcpdo` |
| --- | --- | --- |
| **수명 주기** | 연결, `--method` 하나, 연결 해제 | 한 번 연결, 여러 명령 |
| **상태** | 실행 사이에 없음 | 데몬이 보유하는 이름이 지정된 연결 |
| **적합한 용도** | CI 단언, 실행마다 JSON 하나 | 서버 탐색, 에이전트의 도구 사용, 한 세션에 걸친 여러 단계의 흐름(작업, 구독, 사용자 입력 요청) |

연결은 로컬 백그라운드 데몬 `mcpdod`가 보유합니다. `mcpdo`는 필요할 때 이를 시작하고 마지막 연결이 닫힌 뒤 중지합니다. 직접 시작할 일은 없습니다. 데몬이 무엇을 노출하고 어떻게 보호되는지는 [mcpdo 연결 데몬](security.md#the-mcpdo-connection-daemon)에 설명되어 있습니다.

[mcpdo 튜토리얼 동영상](https://www.youtube.com/watch?v=_a6eG0y156k)을 시청하세요.

## 설치

`mcpdo`는 같은 패키지의 두 번째 bin이므로, 패키지를 전역으로 설치하거나 `npx -p`로 실행하세요.

```bash
npm install -g @modelcontextprotocol/inspector
mcpdo --help

# or without installing
npx -p @modelcontextprotocol/inspector mcpdo --help
```

## 빠른 시작

```bash
mcpdo servers/list                            # catalog entries you can connect
mcpdo connect my-server                       # connect a catalog entry
mcpdo @my-server tools/list
mcpdo @my-server tools/call echo message:=hi
mcpdo @my-server resources/read file:///tmp/notes.txt
mcpdo connections/list                        # what's open
mcpdo disconnect my-server
```

### 인수 전달하기

`tools/call`은 `key:=value` 위치 인수, `--tool-arg key=value` 쌍, 인라인 JSON 객체 하나, `--tool-args-json`을 받으며, 호출마다 한 가지 방식만 사용합니다. `key:=value`와 `--tool-arg` 값의 타입은 [CLI](cli.md#passing-arguments)와 마찬가지로 도구의 입력 스키마가 결정합니다. `"type": "string"`으로 선언된 프로퍼티는 입력한 텍스트를 그대로 받고(`zip:=10001`은 `"10001"`을 보냄), `number`, `integer`, `boolean`, `object`, `array` 프로퍼티는 JSON으로 파싱되며, 해당 타입으로 파싱되지 않는 값은 키 이름을 알려 주는 사용법 오류입니다. 인라인 JSON 객체와 `--tool-args-json`은 그대로 전송됩니다.

`mcpdo help` 또는 `mcpdo <command> --help`는 명령과 플래그의 권위 있는 전체 목록을 출력합니다.

## 연결 대상 선택하기

`connect`는 카탈로그 항목 이름이나 임시 대상을 받습니다.

```bash
mcpdo connect my-server                        # from the default catalog
mcpdo connect my-server --config ./mcp.json    # from a read-only config file
mcpdo connect https://example.com/mcp          # ad-hoc HTTP/SSE server
mcpdo connect node build/index.js              # ad-hoc stdio server
```

카탈로그와 `--config`는 다른 클라이언트와 똑같이 동작합니다([설정과 플래그](configuration.md#choosing-servers) 참고). 기본 카탈로그는 `~/.mcp-inspector/mcp.json`이며 `--catalog`나 `MCP_CATALOG_PATH`로 재정의할 수 있습니다. `servers/list`와 `servers/show <name>`은 디스크에서 항목을 읽습니다. `connections/*`는 데몬이 현재 보유한 것을 보여 줍니다. 카탈로그를 편집하는 명령은 없으므로 파일을 직접 편집하세요.

stdio 서버는 데몬이 아니라 `connect`를 실행한 셸의 작업 디렉터리와 명령 해석 방식으로 실행되므로, 상대 경로와 경로 없는 명령 이름이 예상한 대로 동작합니다.

## 연결 지정하기

카탈로그 연결은 해당 항목의 이름을 따릅니다. 임시 연결은 연결할 때 `@name`으로 이름을 지정하지 않으면 첫 번째 토큰(`node`, `docker`, 또는 URL 자체)의 이름을 따릅니다.

```bash
mcpdo connect @api https://example.com/mcp
```

각 명령에서 `@name`이나 `--connection <name>`(약칭 `--conn`)으로 연결을 지정하세요. `@name`은 문자, 숫자, `_`, `.`, `-`만 받으므로, URL의 이름을 딴 연결은 `--conn <url>`로만 지정할 수 있습니다.

```bash
mcpdo @my-server tools/list
mcpdo --conn my-server tools/list
```

이름을 생략하면 가장 최근에 사용한 연결로 대체되지만, 대화형 TTY에서만 그렇습니다. stdin이 TTY가 아닌 스크립트나 에이전트에서 이름을 지정하지 않은 명령은 오류이므로, 백그라운드 작업이 마지막으로 사용한 서버에 우연히 동작하는 일이 없습니다. 그래도 대체를 허용하려면 `MCP_ALLOW_DEFAULT_CONNECTION=1`을 설정하세요.

`mcpdo connections/use <name>`은 서버에 아무것도 보내지 않고 가장 최근에 사용한 연결을 설정합니다.

연결은 **스스로 복구**됩니다. 끊어진 트랜스포트(만료된 HTTP 세션, 종료된 stdio 자식 프로세스)는 다음에 사용할 때 저장된 자격 증명으로 투명하게 다시 연결됩니다. `auth_required` 오류가 발생한 경우에만 `connect`를 다시 실행하면 됩니다.

연결은 **한 번에 하나의 호출**을 실행합니다. 다른 셸에서 온 명령은 진행 중인 호출 뒤에 대기하며, 호출이 [사용자 입력 요청](#elicitation)에서 보류되어 있는 동안에는 답변할 때까지 해당 연결의 새 호출이 거부됩니다. 오래 걸리는 호출이 다른 연결을 막지는 않습니다.

`tools/call --load`는 연결을 통해 도구를 부하 테스트합니다. [부하 테스트](#load-testing)를 참고하세요.

## 작업

레거시 연결에서 일반 `tools/call`은 작업 지원이 필요한 도구를 거부합니다. 작업으로 보강된 호출을 하려면 `--task`를 추가하세요. `--task`는 레거시 서버에만 적용됩니다. 모던 연결에서는 작업을 반환할지 서버가 요청별로 결정하며, 이 플래그는 전송 내용에 아무 영향도 주지 않습니다. 호출은 여전히 작업이 끝날 때까지 **블로킹**된 다음 최종 결과를 출력합니다.

```bash
mcpdo @my-server tools/call --task start_job size:=large   # task-augmented call on a legacy connection
```

작업이 `input_required`에 도달하면 그 질문은 다른 [사용자 입력 요청](#elicitation)과 똑같이 처리됩니다.

## 이벤트

[Events 확장](../../../../extensions/events/overview.md)(`io.modelcontextprotocol/events`)은 2026-07-28 이후 프로토콜에만 정의되어 있으므로 `--era modern`(또는 `protocolEra: "modern"`이 있는 카탈로그 항목)으로 연결하세요. 레거시 연결이나 이를 알리지 않는 서버에서는 모든 `events/*` 명령이 아무것도 보내지 않고 `events_unsupported`로 실패합니다.

```bash
mcpdo @my-server events/list                                       # event types, every page
mcpdo @my-server events/poll deploy.completed region:=us-west1 --cursor cur_3
mcpdo @my-server events/stream incident.created                    # push; Ctrl+C to stop
```

- `events/list`는 유효하지 않은 `x-mcp-header` 어노테이션 때문에 제외된 유형을 `excluded` 아래에 보고합니다.
- `events/poll <name> [key:=value…]`(또는 `--event-name` / `--event-arg`)는 **한 번**의 폴링입니다. 발생한 이벤트와 다음에 `--cursor`로 다시 전달할 `cursor`를 출력합니다. `--cursor`가 없으면 지금부터 시작합니다.
- `events/stream <name> [key:=value…]`는 연결에서 푸시 구독을 열고 Ctrl+C를 누를 때까지 메시지마다 한 줄(`subscribed`, `active`, `event`, `gap`, `error`, `reconnect`)을 씁니다. 각 `event` 줄은 페이로드가 유형의 스키마와 일치했는지(`valid`, `payloadError`가 있는 `invalid`, `unchecked`) 알려 줍니다. 서버가 구독을 종료하면 마지막 줄은 이유가 담긴 `terminated`이고 명령이 종료되므로, EOF까지 읽는 스크립트가 끝을 알 수 있습니다. `--cursor`는 특정 위치에서 스트림을 재개합니다.

마지막 커서에서 재연결, `eventId`에 의한 중복 제거, 페이로드 유효성 검사는 TUI와 웹 클라이언트가 사용하는 것과 같은 구독 엔진에서 제공됩니다. 페이로드는 신뢰할 수 없으며 JSON으로만 출력됩니다.

## 부하 테스트

`tools/call --load`는 일회성 CLI의 부하 모드를 열린 연결에 실행하는 것으로, 플래그, 기본값, 임계값, 요약 필드가 같습니다.

```bash
# 20 calls in flight for 30 seconds
mcpdo @my-server tools/call search query:=mcp --load --load-concurrency 20 --load-duration 30
```

실행은 데몬 안에서 이루어지므로 같은 연결의 이후 명령은 실행이 끝날 때까지 기다리며, Ctrl+C는 진행 중인 호출을 취소하고 요약을 출력하지 않습니다. 데몬 연결에서 실행이 어떻게 동작하는지는 [부하 테스트](load-testing.md#on-an-mcpdo-connection)에서 다루며, 그 페이지의 나머지 부분에서 모든 플래그와 필드를 다룹니다.

## 출력

| 플래그 | 출력 |
| --- | --- |
| `--format text`(기본값) | 사람이 읽을 수 있는 형식이며, `--plain`이나 `NO_COLOR`를 설정하지 않으면 TTY에서 ANSI 스타일이 적용됩니다. |
| `--format json` | `{ result }` 봉투 없이 보기 좋게 정렬된 페이로드입니다. 스크립트와 에이전트용입니다. |

전역 플래그는 `--format`, `--plain`, `--connection` / `--conn`, `--catalog` / `--config`, `--stored-auth-only`입니다. 하위 명령 앞이나 뒤에 올 수 있지만 `--`보다는 앞에 와야 합니다. `@name` 약칭은 하위 명령 앞에 와야 합니다.

서버가 제어하는 텍스트는 터미널에서 안전합니다. 사람이 읽는 출력(결과, 사용자 입력 요청 프롬프트, 데몬 오류)에서 제어 문자는 보이는 대체 문자로 바뀝니다(ESC는 `␛`로 표시됨). `--format json`은 이를 `\uXXXX`로 이스케이프하므로, 서버가 터미널을 다시 쓸 수 없으면서 파싱된 값은 바뀌지 않습니다.

실패하면 `mcpdo`는 [일회성 CLI](cli.md#exit-codes-and-error-envelopes)와 같은 종료 코드와 `code` 이름으로, 같은 한 줄짜리 JSON 오류 봉투를 stderr에 씁니다.

## 인가

`mcpdo`는 다른 Inspector 클라이언트와 `oauth.json` 및 시크릿 저장소를 공유하므로, 다른 곳에서 이미 인가한 서버에는 프롬프트 없이 연결됩니다. OAuth는 **연결 시점**에 실행됩니다. 세션 중 단계적 인가는 `mcpdo`가 아니라 일회성 CLI가 처리합니다.

| 명령 | 효과 |
| --- | --- |
| `mcpdo connect <name> --relogin` (`-r`) | 연결하기 전에 이 서버의 저장된 토큰을 지웁니다(HTTP/SSE만). 따라서 서버에 인증이 필요하면 새로 로그인합니다. |
| `mcpdo disconnect <name> --clear-auth` (`-c`) | 연결을 닫고 저장된 토큰**도** 지우므로, 다음 `connect`에서 새로 로그인합니다. |
| `mcpdo connect <name> --oauth-debug` | 각 OAuth 단계를 CLI의 [`[oauth]` 추적 형식](cli.md#authorization-in-scripts)으로 stderr에 출력하며, 토큰, 코드, 시크릿은 가려집니다. 이때 로그인은 데몬이 연결하기 전에 포그라운드에서 실행되므로 TTY가 없어도 블로킹됩니다. `connect`만 추적하며 나중에 데몬이 수행하는 갱신은 추적하지 않습니다. |
| `mcpdo connect <name> --dpop` | 이 연결에서 [DPoP](https://datatracker.ietf.org/doc/html/rfc9449)로 서버의 토큰을 발신자에 제한합니다. 카탈로그 항목의 `oauth.dpop: true`가 이미 이 일을 하며, 임시 대상에는 이 플래그가 유일한 설정 방법입니다. 기업 관리형 인가에서도 적용됩니다. |
| `mcpdo auth/show <url-or-name>` | 저장된 액세스 토큰을 출력하지 않고 요약합니다. JWT의 경우 디코딩된 클레임(발급자, 대상, 주체, 클라이언트, 스코프, 현재 기준 발급 시각과 만료 시각. 서명은 검증하지 **않음**), 불투명 토큰의 경우 토큰 응답의 `scope`와 `expires_in`을 보여 줍니다. |
| `mcpdo auth/list` | 저장된 자격 증명입니다. 각각 "known as"로 알려진 카탈로그 또는 연결 이름이 표시되고, 열린 연결이 보유하고 있으면 `● live`가 표시됩니다. |
| `mcpdo auth/clear <url-or-name>` | 저장소 URL이나 친숙한 이름으로 저장된 자격 증명 하나를 지웁니다. `--all --yes`는 모두 지웁니다. |
| `mcpdo auth/ema-login` / `auth/ema-status` / `auth/ema-logout` | 기업 관리형 인가입니다. IdP에 한 번 로그인한 뒤 EMA 서버에 조용히 연결합니다. `mcpdo connect <name> --ema`는 해당 연결에서 카탈로그 항목을 기업 관리형으로 취급하며, 항목의 `oauth.enterpriseManaged`를 재정의합니다. 항목의 OAuth 클라이언트 ID와 시크릿이 필요하므로 임시 대상에는 사용할 수 없습니다. |

브라우저 로그인이 필요한데 stdin과 stderr가 모두 TTY가 아니면(그리고 `MCP_AUTO_OPEN_ENABLED`를 강제로 켜지 않았으면), `connect`는 `pendingAuth: true`와 `authUrl`을 출력하고 즉시 `0`으로 종료합니다. 로그인할 사람에게 그 URL을 전달하세요. 로그인하면 연결이 저절로 완료됩니다. 해당 연결에 대한 다음 실제 명령이 연결을 마무리하며, 그동안 `connections/list`는 `pendingAuthSignedIn`을 보고합니다. 대기 중인 로그인을 해결하려고 다시 연결하지 마세요.

OS 키체인이 없는 호스트에서는 `mcpdo`의 명령과 데몬이 별도의 프로세스이므로, 토큰을 메모리가 아니라 항상 공유 `secrets.json` 파일에 저장합니다. 키를 제공하지 않으면 이 파일은 평문입니다. [시크릿이 저장되는 위치](configuration.md#where-secrets-are-stored)를 참고하세요.

## 사용자 입력 요청

서버가 호출 중에 질문하면(레거시 `elicitation/create`, 모던 MRTR 라운드, `input_required`에 도달한 작업) 다음과 같이 동작합니다.

- **대화형 TTY에서는** `mcpdo`가 인라인으로 묻습니다. 폼 모드는 필드마다 프롬프트 하나와 검토 단계를 렌더링합니다. URL 모드는 URL을 출력하고 완료했는지 확인할 때까지 기다립니다.
- **스크립트나 에이전트에서는**(`--format json` 또는 TTY 없음) 명령이 `elicitationId`와 함께 `elicitationPending`을 반환하고, 호출은 데몬에 **보류된** 상태로 남습니다. 어떤 셸에서든 답변할 수 있습니다.

```bash
mcpdo elicitation/respond <elicitationId> approved:=true   # form fields as key:=value or JSON
mcpdo elicitation/respond <elicitationId> --done           # URL mode: I finished
mcpdo elicitation/respond <elicitationId> --decline        # form mode only
mcpdo elicitation/respond <elicitationId> --cancel         # either mode
```

보류된 사용자 입력 요청은 10분 후에 취소되며, 연결은 한 번에 하나만 보유합니다. 답변할 때까지 해당 연결의 다른 호출은 거부됩니다. URL 모드는 절대 자동으로 수락되지 않습니다. 서버가 아예 묻지 못하게 하려면 `--elicit off`로 연결하세요. `--elicit url`, `form`, `both`(기본값)는 어떤 모드를 알릴지 선택합니다.

## 프로토콜 세대

`mcpdo`는 다른 클라이언트와 같은 [프로토콜 세대](protocol-eras.md)를 협상합니다. `connect --era legacy|auto|modern`은 카탈로그 항목의 `protocolEra`를 재정의하며, 임시 대상에는 유일한 설정 방법입니다. `connections/list`는 각 연결에 `[legacy]`나 `[modern]` 태그를 붙이고, `connections/show <name>`은 협상된 버전, 서버 정보, 지원 기능, 그리고 서버를 프로브한 경우 지원 버전 목록을 보여 줍니다.

## 데몬

| 명령 | 효과 |
| --- | --- |
| `mcpdo daemon status` | 데몬이 실행 중인지, 그리고 연결과 유휴 카운트다운을 보여 줍니다. |
| `mcpdo daemon stop` | 모든 연결을 닫고 데몬을 중지합니다. |
| `eval "$(mcpdo private)"` | 이 셸에 자체 데몬과 연결을 제공합니다. |

기본적으로 `mcpdo`를 실행하는 모든 셸은 하나의 데몬을 공유하므로, 한 터미널에서 연 연결을 다른 터미널에서 사용할 수 있습니다. `mcpdo private`는 `MCP_INSPECTOR_DAEMON_DIR`과 `MCP_INSPECTOR_DAEMON_TOKEN`을 내보내 현재 셸이 별도의 데몬을 사용하게 합니다. 이는 연결을 분리해 줄 뿐, 같은 사용자로 실행되는 다른 프로세스에 대한 보안 경계는 아닙니다.

데몬은 마지막 연결이 닫히고 약 1분 뒤에 종료됩니다. 무엇이든 보내기 전에 `mcpdo`는 데몬이 데몬 토큰을 보유하고 있음을 증명하는지 확인하므로, 데몬의 소켓이나 파이프에서 수신하는 사칭 프로그램은 아무것도 받지 못합니다. 릴리스도 비교합니다. 패키지의 다른 릴리스에서 온 데몬은 `daemon_version_mismatch`로 거부되므로, 업그레이드한 뒤 `mcpdo daemon stop`을 실행하면 다음 명령이 새 데몬을 시작합니다. 토큰 검사 이전 릴리스의 데몬은 `daemon_unverified`로 검사에 실패하며 `mcpdo daemon stop`으로도 접근할 수 없습니다. `pkill mcpdod`(Windows에서는 작업 관리자)로 종료하세요.

## 신뢰할 수 없는 stdio 서버 격리하기

데몬의 토큰은 누가 데몬에 **명령할** 수 있는지 제어할 뿐, 서버가 무엇을 **할** 수 있는지는 제어하지 않습니다. stdio 서버는 사용자의 전체 권한으로 실행됩니다. 완전히 신뢰하지 않는 서버를 격리하려면 stdio 명령을 컨테이너로 만드세요.

```bash
mcpdo connect @sandboxed -- docker run -i --rm --network none -v "$PWD:/work:ro" <server-image>
```

`@sandboxed`가 없으면 연결의 이름은 `docker`가 됩니다.

서버에 필요한 것에 맞게 네트워크와 마운트 플래그를 조정하세요. HTTP 및 SSE 서버는 로컬 코드를 실행하지 않으므로 프로세스 격리가 필요하지 않습니다.

## 환경 변수

`mcpdo`는 다른 클라이언트와 같은 카탈로그, 저장소, 시크릿 저장소 변수([환경 변수](configuration.md#environment-variables) 참고)를 읽으며, 다음 변수도 읽습니다.

| 변수 | 효과 |
| --- | --- |
| `MCP_INSPECTOR_DAEMON_DIR` | 데몬의 소켓, 잠금, 토큰, 로그를 담는 디렉터리입니다. 기본값은 `MCP_STORAGE_DIR`이 설정되어 있으면 그 값이고, 아니면 `~/.mcp-inspector`입니다. `mcpdo private`가 설정합니다. |
| `MCP_INSPECTOR_DAEMON_TOKEN` | 데몬에 제시하거나 데몬을 시작할 때 사용하는 IPC 토큰입니다. 설정하지 않으면 데몬을 시작하는 `mcpdo` 명령이 토큰을 생성하고, 데몬이 이를 `mcpdod.token`에 게시합니다. `mcpdo private`가 설정합니다. |
| `MCP_ALLOW_DEFAULT_CONNECTION` | `1`이면 stdin이 TTY가 아니어도 `@name` / `--connection`이 없는 명령이 가장 최근에 사용한 연결을 사용할 수 있습니다. |

## 코딩 에이전트에서 mcpdo 사용하기

이 패키지에는 에이전트에게 `mcpdo`를 구동하는 방법을 가르치는 에이전트 스킬이 들어 있습니다. 그러면 mcpdo가 보유한 연결이 에이전트의 도구 집합을 확장하고, 에이전트는 로그인 URL을 전달하고 보류된 사용자 입력 요청에 답변하는 방법을 알게 됩니다. `mcpdo agent-help`는 가이드를 출력하고, `mcpdo agent-help --skill-path`는 설치할 수 있는 스킬 파일의 경로를 출력하며, `mcpdo agent-help --instructions`는 프로젝트의 `CLAUDE.md`나 `AGENTS.md`에 추가할 블록을 출력합니다. `npx skills add modelcontextprotocol/inspector --skill mcpdo`로 스킬을 설치할 수도 있습니다.
