<!-- 원문: https://modelcontextprotocol.io/docs/2026-07-28/tools/inspector/configuration | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 설정과 플래그

카탈로그 파일과 설정 파일의 차이, 플래그별 담당 클라이언트, 모든 환경 변수

`mcp-inspector` 바이너리는 실행기입니다. 자체 플래그 두 개를 읽고 나머지 인수는 모두 세 클라이언트(웹, CLI, TUI) 중 하나로 전달합니다. 각 클라이언트는 자체 플래그를 정의하므로, 한 클라이언트에서 동작하는 플래그가 다른 클라이언트에는 알 수 없는 플래그일 수 있습니다(예: `--method`는 CLI 전용). 이 페이지에서는 플래그와 환경 변수를 담당 클라이언트별로 묶습니다.

## 실행기가 담당하는 두 가지

| 플래그 | 동작 |
| --- | --- |
| `--web` / `--cli` / `--tui` | 클라이언트를 선택하며 기본값은 `--web`입니다. 둘 이상 전달하면 `Specify at most one of --web, --cli, or --tui.`로 실패합니다. 실행기 플래그는 맨 앞에 와야 합니다. 실행기가 담당하지 않는 첫 번째 인수에서 파싱이 멈추고, 그 지점부터의 모든 것이 변경 없이 클라이언트로 전달됩니다. |
| `-h` / `--help` | 모드 플래그가 없으면 실행기 자체의 도움말을 출력하고 종료합니다. 모드 플래그가 있으면 전달되므로 `mcp-inspector --cli --help`는 CLI의 도움말을 출력합니다. |
| `-V` / `--version` | 실행기의 도움말에 나열되지만 실행기가 처리하지는 않습니다. 플래그는 선택된 클라이언트로 전달되고 클라이언트가 Inspector 버전을 출력합니다. 따라서 `mcp-inspector -V`는 웹 클라이언트를 통해, `mcp-inspector --cli -V`는 CLI를 통해 출력합니다. |

아래의 모든 것은 클라이언트가 담당합니다.

!!! note "Note"

    이 패키지는 실험적인 [연결 클라이언트](mcpdo.md)인 별도의 두 번째 bin `mcpdo`도 설치합니다. 이는 실행기를 거치지 않으며 모드 플래그를 받지 않습니다.

## 서버 선택하기

### `--catalog`와 `--config`

CLI와 TUI는 같은 공유 코드로 `--catalog`와 `--config`를 해석하고 웹 클라이언트도 같은 규칙을 적용하므로, 각 플래그는 세 클라이언트에서 같은 의미입니다. 두 플래그의 차이는 아래 표와 같습니다.

| | `--catalog <path>` | `--config <path>` |
| --- | --- | --- |
| **쓸 수 있나요?** | 예. Inspector 자체의 서버 목록입니다. | 아니요. 있는 그대로 제공되며, 쓰거나 초기 항목을 채우거나 마이그레이션하지 않습니다. |
| **파일이 없으면?** | 생성하고 초기 항목을 채웁니다(아래 참고). | **오류가 발생합니다.** |
| **기본값** | `~/.mcp-inspector/mcp.json` 또는 `MCP_CATALOG_PATH` 환경 변수입니다. | 없음. 반드시 전달해야 합니다. |
| **웹 UI에서 편집할 수 있나요?** | 예. | 아니요. |
| **용도** | 자신이 작업하는 서버 모음입니다. | 다른 사람의 설정 파일에 대한 읽기 전용 세션입니다. |

두 플래그는 **함께 사용할 수 없으며**, 어느 쪽도 임시 대상과 결합할 수 없습니다. 둘 다 전달하면 세 클라이언트 모두 동일하게 거부합니다. 웹 클라이언트는 한 가지 면에서 더 엄격합니다. CLI와 TUI는 파일 설정 위에 `--header`와 `--protocol-era`를 적용하지만, 웹 클라이언트는 파일과 함께 사용하는 것을 거부합니다.

!!! note "Note"

    **새로 만들어진 카탈로그에 들어 있는 내용은 클라이언트에 따라 다릅니다.** 웹 백엔드는 처음 시작할 때 바로 연결할 대상이 있도록 샘플 서버 세 개를 채웁니다.

    ```json
    {
      "mcpServers": {
        "filesystem-server-default": {
          "type": "stdio",
          "command": "npx",
          "args": ["-y", "@modelcontextprotocol/server-filesystem", "/tmp"]
        },
        "everything-server-default": {
          "type": "stdio",
          "command": "npx",
          "args": ["-y", "@modelcontextprotocol/server-everything"]
        },
        "example-server-default": {
          "type": "streamable-http",
          "url": "https://example-server.modelcontextprotocol.io/mcp"
        }
      }
    }
    ```

    CLI와 TUI는 대신 빈 `{ "mcpServers": {} }`를 만듭니다. 이들은 비대화형이거나 목록 중심이므로 샘플 항목이 출발점이 아니라 방해가 되기 때문입니다.

    어느 쪽이든 파일이 아직 없을 때만 초기 항목을 채우며, 읽기 전용 `--config`는 절대 채우지 않습니다.

!!! note "Note"

    동료의 파일, 클라이언트 애플리케이션의 파일, 저장소에 체크인된 파일처럼 직접 작성하지 않은 설정 파일을 Inspector로 가리킬 때는 `--config`를 사용하세요. Inspector가 파일을 건드리지 않음을 보장합니다.

### 임시 대상

파일 대신 위치 인수 명령(stdio)이나 URL로 서버 하나를 직접 지정할 수 있습니다.

```bash
mcp-inspector node build/index.js                              # stdio, positional
mcp-inspector --server-url https://api.example.com/mcp --transport http
```

### 공유 서버 선택 플래그

**웹, CLI, TUI가 각각 따로** 정의하므로 세 클라이언트 모두에서 사용할 수 있으며, 차이점은 표에 적혀 있습니다.

| 플래그 | 의미 | 차이점 |
| --- | --- | --- |
| `--catalog <path>` | 쓰기 가능한 카탈로그 파일입니다. | 없음 |
| `--config <path>` | 읽기 전용 세션 파일입니다. | 없음 |
| `--server <name>` | 파일에서 이름이 지정된 서버 하나를 고릅니다. | **CLI에서만 선택 기능을 합니다.** 웹 클라이언트는 이를 받지만 안내와 함께 무시하고 모든 서버를 나열합니다. TUI는 정의하지 않으며(알 수 없는 옵션 오류) 대화형으로 선택하게 합니다. |
| `--transport <type>` | `stdio`, `sse`, `http`입니다. | 임시 대상에만 적용됩니다. |
| `--server-url <url>` | SSE/HTTP용 서버 URL입니다. | 임시 대상에만 적용됩니다. |
| `--cwd <path>` | stdio 서버 프로세스의 작업 디렉터리입니다. | 없음 |
| `-e <KEY=VALUE>` | stdio 서버의 환경 변수입니다. 반복할 수 있습니다. | 없음 |
| `--header "Name: Value"` | HTTP/SSE 서버의 HTTP 헤더입니다. 반복할 수 있습니다. | 웹 클라이언트에서는 임시 HTTP/SSE 서버가 필요합니다. |
| `--protocol-era <era>` | `legacy`, `auto`, `modern`으로, 협상할 [프로토콜 세대](protocol-eras.md)입니다. | 웹 클라이언트에서는 임시 대상이 필요합니다. CLI와 TUI에서는 파일의 `protocolEra`도 재정의할 수 있습니다. |
| `--skill-catalog-max-skills <n>` / `--skill-catalog-max-bytes <n>` | 스킬 검증 실행의 한도입니다(최대 스킬 수, 최대 읽기 바이트 수). | **CLI와 TUI 전용입니다.** 파일의 `skillCatalogMaxSkills` / `skillCatalogMaxBytes`를 재정의합니다. |
| `[target...]` | 임시 서버 하나를 위한 위치 인수 명령/URL입니다. | 없음 |

### `--` 구분자

**웹과 TUI** 클라이언트는 단독 `--` 뒤의 모든 것을 대상 명령 자체의 인수로 전달합니다. 그러지 않으면 Inspector가 가져갈 플래그를 이렇게 전달합니다.

```bash
mcp-inspector node build/index.js -- --config /etc/myserver.conf --verbose
```

구분자가 없으면 `--config`는 Inspector 자체의 읽기 전용 세션 플래그로 읽힙니다.

**CLI는 반대로 나눕니다.** `--` *앞*의 모든 것이 대상이고, 그 뒤의 모든 것이 Inspector 자체의 옵션입니다. `--`가 없으면 CLI의 대상은 대시로 시작하지 않는 앞쪽 인수들뿐이므로, 플래그를 받는 서버에는 구분자가 필요합니다.

```bash
mcp-inspector --cli node build/index.js --config /etc/myserver.conf --verbose -- --method tools/list
```

## 웹 전용 플래그

| 플래그 | 의미 |
| --- | --- |
| `--dev` | 미리 빌드된 번들 대신 Vite 개발 서버를 실행합니다. Inspector 자체를 개발할 때 유용합니다. |
| `--webhook-public-address <url>` | MCP 서버가 [Events](web.md) 웹훅 수신기에 접근하는 공개 기본 URL이며, 보통 직접 실행하는 터널입니다. 값이 이미 `/webhooks/events`로 끝나지 않으면 이를 뒤에 붙입니다. `MCP_WEBHOOK_PUBLIC_ADDRESS`보다 우선합니다. |

## CLI와 TUI: OAuth 클라이언트 플래그

다음 다섯 가지는 **CLI와 TUI**만 정의합니다. 웹 클라이언트는 Client Settings 대화상자를 통해 같은 설정을 얻습니다.

| 플래그 | 환경 변수 | 의미 |
| --- | --- | --- |
| `--client-config <path>` | `MCP_CLIENT_CONFIG_PATH` | 설치 수준의 클라이언트 설정입니다. 기본값은 `~/.mcp-inspector/storage/client.json`입니다. |
| `--client-id <id>` | 없음 | 정적 클라이언트의 OAuth 클라이언트 ID입니다. `client.json`을 재정의합니다. |
| `--client-secret <secret>` | 없음 | 기밀 클라이언트의 OAuth 클라이언트 시크릿입니다. `client.json`을 재정의합니다. |
| `--client-metadata-url <url>` | 없음 | CIMD 메타데이터 URL입니다. `client.json`을 재정의합니다. |
| `--callback-url <url>` | `MCP_OAUTH_CALLBACK_URL` | 인가 서버로 보내는 리디렉션 URI입니다. 기본값은 `http://127.0.0.1:6276/oauth/callback`입니다. 루프백 호스트(`localhost`, `127.0.0.1` 또는 그 밖의 `127.x.x.x` 주소, `[::1]`)여야 합니다. 로컬 콜백 리스너가 평문 `http`로 인가 코드를 받으므로 다른 호스트는 거부되며, 이를 재정의하는 플래그는 없습니다. |

## CLI 전용 플래그

스크립팅 기능은 모두 CLI가 담당합니다. 사용법은 [CLI 클라이언트](cli.md)를 참고하세요.

| 그룹 | 플래그 |
| --- | --- |
| **호출할 대상** | `--method`, `--tool-name`, `--tool-arg`, `--tool-args-json`, `--uri`, `--cursor`, `--prompt-name`, `--prompt-args`, `--event-name`, `--event-arg`, `--log-level`, `--metadata`, `--tool-metadata`, `--rename` |
| **실행 방법** | `--connect-timeout`, `--format`, `-q` / `--quiet`, `--output`, `--output-format`, `--app-info`, `--advertise-apps`, `--strict`, `--verify`, `--require-digests`, `--completion <shell>`(`bash`, `zsh`, `fish`) |
| **부하 테스트** | `--load`와, `--load-concurrency`, `--load-duration`, `--load-rate`, `--load-scenario`, `--load-max-p99`처럼 실행의 형태를 정하고 판정하는 `--load-*` 플래그([부하 테스트](load-testing.md) 참고) |
| **인증** | `--use-stored-auth`, `--stored-auth-only`, `--relogin`, `--no-revoke`, `--wait-for-auth`, `--list-stored-auth`, `--print-handoff`, `--dpop`, `--oauth-debug`([인가](authorization.md) 참고) |

## 환경 변수

환경 변수도 플래그와 같은 방식으로 나뉩니다. 두 개는 실행기 자체가 읽고, 나머지는 CLI와 TUI, 웹 백엔드, 또는 모든 클라이언트(시크릿 저장소)가 담당합니다.

### 실행기가 읽는 변수

| 변수 | 효과 |
| --- | --- |
| `MCP_DEBUG` | 최상위 `--web`이나 `--tui` 실패에 오류 스택을 덧붙입니다(`--cli` 실패는 대신 항상 [JSON 오류 봉투](cli.md#exit-codes-and-error-envelopes)를 출력함). 의미 있는 값으로 설정했을 때만 적용되며, `0`, `false`, 빈 값은 꺼짐으로 읽습니다. |
| `DEBUG` | 의미 있는 값 규칙까지 위와 같습니다. 따라서 우연히 남은 `DEBUG=0`이 스택 트레이스를 켜지 않으며, `DEBUG`는 여전히 npm `debug` 패키지의 네임스페이스 필터로 동작합니다. |

TUI는 자체 최상위 실패를 위해 같은 규칙으로 두 변수를 직접 읽습니다.

### CLI와 TUI

**읽는 주체** 열에 나와 있듯이, 이 중 일부는 웹 백엔드나 `mcpdo`도 읽습니다.

| 변수 | 읽는 주체 | 효과 |
| --- | --- | --- |
| `MCP_CATALOG_PATH` | 웹, CLI, TUI, mcpdo | `--catalog`의 대체값입니다. `--config`를 지정하면 모든 클라이언트가 무시합니다. CLI는 임시 대상이 없을 때만 이를 따르므로, 이를 내보내는 셸에서도 일회성 임시 호출을 실행할 수 있습니다. 웹 클라이언트와 TUI는 이와 관계없이 적용하므로, 임시 대상과 결합하면 거부됩니다. |
| `MCP_CLIENT_CONFIG_PATH` | CLI, TUI, mcpdo | `--client-config`의 대체값입니다. |
| `MCP_OAUTH_CALLBACK_URL` | CLI, TUI, mcpdo | `--callback-url`의 대체값입니다. |
| `MCP_STORAGE_DIR` | 웹, CLI, TUI, mcpdo | 저장소 디렉터리입니다. OAuth 상태 파일(`<dir>/oauth.json`)과 시크릿 파일(`<dir>/secrets.json`)의 위치를 옮깁니다. |
| `MCP_INSPECTOR_OAUTH_STATE_PATH` | CLI, TUI, mcpdo | OAuth 상태 경로의 파일별 재정의입니다. `MCP_STORAGE_DIR`보다 우선합니다. |
| `MCP_AUTO_OPEN_ENABLED` | 웹, CLI, mcpdo | 브라우저 자동 열기를 제어합니다. `false`는 절대 열지 않습니다. CLI에서 `true`는 자동 열기를 강제하고 TTY 없이도 대화형 OAuth를 실행하게 하며, 설정하지 않으면 TTY에서만 엽니다. 웹 클라이언트에서는 설정하지 않으면 시작할 때 UI를 엽니다. TUI는 읽지 않습니다. |
| `MCP_INSPECTOR_LOG_DIR` | TUI | TUI의 `auth.log` 디렉터리입니다. 기본값은 `~/.mcp-inspector`입니다. |
| `LOG_LEVEL` | TUI | 해당 로그의 수준이며 pino 수준 이름입니다. 기본값은 `info`입니다. |
| `NO_COLOR` | CLI, mcpdo | 비어 있지 않은 값이면 사람이 읽는 출력의 ANSI 스타일을 비활성화합니다. mcpdo의 모든 `--format text` 출력(`--plain`과 같음)과 CLI가 stderr에 쓰는 로그인 프롬프트가 해당합니다. |

### 웹 백엔드 환경 변수

| 변수 | 효과 |
| --- | --- |
| `MCP_INSPECTOR_API_TOKEN` | 실행마다 무작위로 생성하는 대신 [세션 토큰](web.md#the-session-token)을 고정합니다. |
| `DANGEROUSLY_OMIT_AUTH` | `/api/*` 토큰 검사를 완전히 비활성화합니다. `true`나 `1`만 이를 끕니다. |
| `HOST` | 바인드 호스트입니다. 기본값은 `127.0.0.1`입니다. |
| `CLIENT_PORT` | 웹 UI 포트입니다. 기본값은 `6274`입니다. |
| `DANGEROUSLY_BIND_ALL_INTERFACES` | 와일드카드 호스트(`0.0.0.0`, `::` 또는 이와 동등한 표기)에 바인딩하는 데 필요한 명시적 동의입니다. |
| `ALLOWED_ORIGINS` | 쉼표로 구분한 origin 허용 목록입니다. 기본 목록과 병합하지 않고 **대체**합니다. |
| `MCP_INSPECTOR_ALLOWED_HOSTS` | `Host`를 다시 쓰는 리버스 프록시를 위해 `Host` 헤더에서 추가로 받아들일, 쉼표로 구분한 호스트 이름입니다. `localhost`와 `*.localhost`, IPv4와 대괄호로 감싼 IPv6 리터럴, 바인드 호스트(와일드카드가 아닌 경우), 모든 `ALLOWED_ORIGINS` 항목의 호스트 이름은 항상 허용됩니다. `.`으로 시작하는 항목(`.example.com`)은 해당 도메인과 하위 도메인을 허용합니다. 스킴, 포트, 경로, 와일드카드, 공백이 있는 항목은 경고와 함께 버려집니다. 포트는 비교하지 않습니다. 그 밖의 `Host`는 `403`을 받습니다. |
| `MCP_PROXY_AUTH_TOKEN` | `MCP_INSPECTOR_API_TOKEN`의 사용 중단된 v1 이름이며, 새 이름이 설정되지 않았을 때만 사용됩니다. |
| `MCP_SANDBOX_PORT` | MCP Apps 샌드박스 포트입니다. 기본값은 `6275`이며, `0`은 OS에 빈 포트를 요청합니다. |
| `SERVER_PORT` | v1의 프록시 포트입니다. 이제는 `MCP_SANDBOX_PORT`가 설정되지 않았거나 유효하지 않을 때 샌드박스 포트의 대체값으로만 사용됩니다. |
| `MCP_APP_ORIGIN_PORT` | `_meta.ui.domain`을 선언한 MCP Apps가 사용하는 앱 origin 서버의 포트입니다. 기본값은 `6278`이며, `0`은 OS에 요청합니다. |
| `MCP_SANDBOX_FULL_ADDRESS` | 리버스 프록시 뒤에서 실행할 때 사용하는 MCP Apps 샌드박스 프록시의 공개 URL입니다. |
| `MCP_APP_ORIGIN_FULL_ADDRESS` | 리버스 프록시 뒤에서 실행할 때 `_meta.ui.domain` 앱 문서를 제공하는 공개 origin입니다. |
| `MCP_WEBHOOK_PUBLIC_ADDRESS` | UI 리스너의 `POST /webhooks/events` 라우트인 Events 웹훅 수신기의 공개 기본 URL입니다. 기본값은 `http://<bind host>:<CLIENT_PORT>/webhooks/events`이며 원격 서버가 보통 접근할 수 없으므로, 직접 실행하는 터널이나 리버스 프록시를 가리키게 하세요. 값이 이미 `/webhooks/events`로 끝나지 않으면 이를 뒤에 붙입니다. 절대 `http(s)` URL이 아니거나 자격 증명, 쿼리 문자열, 프래그먼트가 있는 값은 경고와 함께 무시됩니다. `--webhook-public-address`가 이보다 우선하며, **Client Settings → Webhook receiver**에서 프로세스가 실행되는 동안 변경할 수 있습니다. |
| `MCP_LOG_FILE` | 백엔드의 구조화된 로그(JSON 줄)를 이 파일에 덧붙입니다. |
| `INSPECTOR_TLS_KEY_PATH` | 웹 UI 리스너의 PEM 개인 키입니다. `INSPECTOR_TLS_CERT_PATH`와 함께 설정하면 UI를 `https`로 제공합니다. 하나만 설정하거나, 파일을 읽을 수 없거나, 키와 인증서가 사용할 수 있는 쌍이 아니면 시작 오류가 발생합니다. 리스너는 `http`로 대체되지 않습니다. 빈 값은 설정하지 않은 것으로 간주합니다. UI 리스너만 다룹니다. 샌드박스와 앱 origin 리스너는 `http`로 유지됩니다. 둘 다 설정되어 있으면 CLI의 `--print-handoff`가 `https://` 딥 링크를 내보냅니다. |
| `INSPECTOR_TLS_CERT_PATH` | `INSPECTOR_TLS_KEY_PATH`의 키에 대한 PEM 인증서(또는 체인)입니다. |
| `MCP_AUTO_OPEN_ENABLED` | `false`는 시작할 때 브라우저가 열리지 않게 합니다. [CLI와 TUI](#cli-and-tui)를 참고하세요. |
| `MCP_CATALOG_PATH`, `MCP_STORAGE_DIR` | [CLI와 TUI](#cli-and-tui)에 설명된 대로입니다. |
| `HTTPS_PROXY` / `HTTP_PROXY` / `NO_PROXY` | 아웃바운드 MCP 연결의 표준 프록시 라우팅입니다. |

!!! warning "Warning"

    `DANGEROUSLY_OMIT_AUTH`와 `DANGEROUSLY_BIND_ALL_INTERFACES`를 절대 함께 사용하지 마세요. 웹 백엔드는 프로세스를 생성하고 OAuth 토큰을 보유하므로, 접근할 수 있는 사람은 누구나 이를 조종할 수 있습니다.

토큰이 보호하는 것과 보호하지 않는 것은 [웹 백엔드와 API 토큰](security.md#the-web-backend-and-its-api-token)에 정리되어 있습니다.

### Node.js 변수

다음은 Inspector가 아니라 Node의 변수이지만 흔한 연결 문제를 해결해 줍니다. 자체 서명되었거나 사설 기관이 발급한 인증서를 사용하는 서버(예: `https://localhost`)는 일반적인 fetch 오류와 함께 연결에 실패합니다. 웹 클라이언트를 포함해 모든 클라이언트가 Node에서 연결하므로(브라우저가 아니라 백엔드에서), 브라우저에서 인증서를 신뢰해도 도움이 되지 않습니다.

| 변수 | 효과 |
| --- | --- |
| `NODE_EXTRA_CA_CERTS` | Node에 포함된 인증서 외에 추가로 신뢰할 CA 인증서(또는 자체 서명된 인증서 자체)의 PEM 파일입니다. 시작할 때 한 번 읽습니다. **이 방법을 선호하세요.** |
| `NODE_TLS_REJECT_UNAUTHORIZED` | `0`은 OAuth 서버를 포함해 프로세스가 만드는 **모든** TLS 연결의 인증서 검증을 비활성화합니다. 로컬 개발에서만 사용하세요. |

### 시크릿 저장소 변수

웹, CLI, TUI, [mcpdo](mcpdo.md) 등 **모든** 클라이언트가 읽습니다. 서로 어떻게 결합되는지는 [시크릿이 저장되는 위치](#where-secrets-are-stored)에 설명되어 있습니다.

| 변수 | 효과 |
| --- | --- |
| `MCP_INSPECTOR_SECRET_STORE` | `keyring`, `file`, `memory`(대소문자 구분 없음)는 저장소를 직접 선택하고 키체인 프로브를 건너뜁니다. 빈 값은 설정하지 않은 것으로 간주하며, 그 밖의 값은 경고와 함께 무시됩니다. |
| `MCP_INSPECTOR_SECRET_FILE` | 파일 저장소의 경로입니다. 기본값은 `MCP_STORAGE_DIR`이 설정되어 있으면 그 안의 `secrets.json`이고, 아니면 `~/.mcp-inspector/secrets.json`입니다. |
| `MCP_INSPECTOR_SECRET_KEY_FILE` | 파일 저장소를 암호화하는 암호문을 담은 파일의 경로입니다(끝의 줄바꿈은 제거됨). **권장하는 방법**이며, Docker와 Compose 시크릿이 바로 이를 위한 것입니다. 파일이 없거나, 읽을 수 없거나, 비어 있으면 저장소는 읽기와 쓰기를 거부합니다. |
| `MCP_INSPECTOR_SECRET_KEY` | 암호문 자체입니다. 생성된 고엔트로피 값을 사용하세요. 두 키 변수를 모두 설정하면(`MCP_INSPECTOR_SECRET_KEY`가 비어 있지 않은 경우) 오류입니다. |
| `MCP_INSPECTOR_PERSIST_TOKENS` | 획득한 OAuth 토큰 중 어떤 것을 유지할지 지정합니다. `all`(기본값), `access`(리프레시 토큰 제외), `none`(실행마다 재인가)입니다. 클라이언트 시크릿은 항상 유지됩니다. |

## 시크릿이 저장되는 위치

Inspector는 `mcp.json`, `client.json`, `oauth.json`을 공유하거나, 커밋하거나, 동기화해도 자격 증명이 유출되지 않도록 이 파일들에 자격 증명을 두지 않습니다. 대신 다음 항목을 **시크릿 저장소**에 저장합니다.

- 획득한 OAuth 토큰(액세스, 리프레시, IdP 세션 토큰)
- 각 서버의 OAuth 클라이언트 시크릿과 Client Settings의 엔터프라이즈 IdP 클라이언트 시크릿
- 각 stdio 서버의 `env:` 값. 항목을 저장하면 각 `env` 키는 빈 값과 함께 `mcp.json`에 남고 실제 값은 저장소로 이동합니다.

**`headers`는 옮기지 않습니다.** 작성한 그대로 `mcp.json`에 저장되므로, 자격 증명이 담긴 헤더는 파일에 남습니다.

### 저장소를 선택하는 방법

각 프로세스는 저장소가 처음 필요할 때 한 번만 저장소 하나를 선택합니다. 웹 백엔드는 시작할 때, CLI와 TUI는 처음 사용할 때 선택합니다. 모든 클라이언트가 같은 순서를 사용합니다.

1. **`MCP_INSPECTOR_SECRET_STORE`**가 `keyring`, `file`, `memory`로 설정된 경우입니다. 아무것도 프로브하지 않습니다.
2. **OS 키체인**에 프로브가 도달하는 경우입니다. macOS의 Keychain, Windows의 Credential Manager, Linux의 Secret Service(GNOME Keyring이나 KWallet 같은 libsecret)입니다. 항목은 서비스 이름 `mcp-inspector` 아래에 저장됩니다. 대부분의 데스크톱 설치는 여기서 끝납니다.
3. **대체 저장소**이며 stderr에 알립니다.
    - 시크릿 디렉터리가 마운트된 볼륨에 **없는** 컨테이너에서는 `memory`입니다. 컨테이너의 쓰기 가능 계층에 있는 파일은 어차피 사라지기 때문입니다.
    - 그 밖의 모든 곳에서는 `file`입니다.

| 실행하는 곳 | 저장소 | 다시 시작해도 유지되나요? |
| --- | --- | --- |
| 데스크톱 macOS나 Windows, 또는 Secret Service가 실행 중인 Linux | OS 키체인 | 예 |
| libsecret이나 Secret Service가 없는 Linux | 파일(`secrets.json`, 모드 `0600`) | 예 |
| D-Bus 세션이 없는 헤드리스 서버나 SSH 세션 | 파일 | 예 |
| Android/Termux | 파일 | 예 |
| 시크릿 디렉터리에 **볼륨이 없는** 컨테이너 | 메모리 | 아니요, 이 세션에만 유지됩니다 |
| 시크릿 디렉터리에 볼륨이 **있는** 컨테이너 | 파일 | 예 |

!!! warning "Warning"

    **키체인이 없으면 요청하지 않아도 시크릿이 평문 파일에 저장됩니다.** 키체인 프로브가 실패하는 호스트(libsecret이나 실행 중인 Secret Service가 없는 Linux, D-Bus 세션이 없는 헤드리스 서버나 SSH 세션, Android/Termux)에서 Inspector는 시크릿을 `~/.mcp-inspector/secrets.json`에 **자동으로** 저장합니다. 키를 제공하지 않으면 그 파일은 **암호화되지 않습니다**. 모드 `0600`은 root가 아닌 다른 사용자를 막아 주지만, root나 홈 디렉터리의 백업과 사본, 그리고 Inspector가 시작하는 stdio 서버를 포함해 같은 사용자로 실행되는 프로그램은 막지 못합니다.

    다음 중 하나를 선택하세요.

    - **키체인 다시 사용하기:** libsecret을 설치하고 Secret Service(예: `gnome-keyring`)를 실행하거나, 데스크톱 세션 안에서 Inspector를 실행하세요. 다음에 시작할 때 Inspector가 파일의 시크릿을 키체인으로 옮기고 파일을 삭제합니다.
    - **파일 암호화하기:** `MCP_INSPECTOR_SECRET_KEY_FILE`(권장)이나 `MCP_INSPECTOR_SECRET_KEY`로 생성된 키를 제공하세요.
    - **시크릿을 디스크에 전혀 쓰지 않기:** `MCP_INSPECTOR_SECRET_STORE=memory`를 사용하고 세션마다 다시 입력하세요.

    암호화하더라도 디스크의 시크릿에는 어느 정도 위험이 따릅니다. [파일 저장소가 보호하는 것](security.md#what-the-file-store-protects-against)을 참고하세요.

[mcpdo](mcpdo.md)는 절대 `memory`로 대체되지 않습니다. 명령과 데몬이 별도의 프로세스이므로 대신 파일 저장소를 사용합니다.

### 파일 저장소

파일은 `MCP_INSPECTOR_SECRET_FILE`이 설정되어 있으면 그 위치에, 아니면 `MCP_STORAGE_DIR`이 설정되어 있으면 그 안의 `secrets.json`에, 그것도 아니면 `~/.mcp-inspector/secrets.json`에 있습니다. 기본 위치는 저장소 디렉터리(`~/.mcp-inspector/storage`) 안이 아니라 **옆**입니다.

- **암호화는 선택 사항입니다.** 키가 있으면 파일을 AES-256-GCM으로 암호화하며, 쓸 때마다 다시 생성되는 무작위 솔트로 scrypt를 사용해 암호문을 늘립니다. 키를 직접 정하지 말고 `(umask 077 && openssl rand -base64 32 > ~/.config/mcp-inspector/secret-key)` 같은 방법으로 생성하고, 시크릿 파일과 그 백업, 저장소에서 떨어진 곳에 보관하세요.
- **나중에 키를 추가해도 안전합니다.** 다음 쓰기에서 평문 파일이 제자리에서 업그레이드됩니다.
- **키를 바꾸거나 잃어버리는 것은 안전하지 않습니다.** 더 이상 복호화되지 않는 파일은 비어 있는 것으로 읽히며 Inspector는 덮어쓰기를 거부합니다. 키를 복원하거나, 파일을 삭제하고 값을 다시 입력하세요.
- **권한이 강제됩니다.** 파일은 `0600`으로 기록되고 시작할 때 다시 조여집니다. 그럴 수 없으면(소유자가 다르거나 읽기 전용 마운트) 로그와 설정 바닥글에 표시됩니다.
- **동시에 실행되는 Inspector도 안전합니다.** 웹 세션과 나란히 실행되는 CLI는 파일 옆의 잠금으로 직렬화되며, 쓸 때마다 다시 읽어 확인합니다.

### 활성 저장소가 보고되는 곳

- **stderr에서** 저장소가 선택될 때 보고합니다. 키체인이 대체될 때마다 경고하고, 파일이 암호화되지 않았거나, 권한이 느슨하거나, 읽을 수 없으면 추가로 경고합니다. 둘 다 Inspector의 [시크릿 저장 가이드](https://github.com/modelcontextprotocol/inspector/blob/main/docs/secret-storage.md) 링크로 끝납니다. 웹 클라이언트의 시작 배너에는 실행할 때마다 `Secrets:` 줄이 있습니다.
- **웹 클라이언트에서** **Client Settings**, **Server Settings**, **Add / Edit / Clone server** 대화상자의 바닥글에 저장소 이름이 표시되고, 메모리 전용이거나, 암호화되지 않았거나, 권한이 느슨하거나, 읽을 수 없으면 경고로 바뀝니다.

### 키체인으로 되돌아가기

파일 저장소를 사용하던 컴퓨터에 libsecret을 설치하면(또는 Secret Service를 시작하면), 다음에 시작할 때 키체인이 선택되고 **파일의 내용이 키체인으로 옮겨집니다**. 키체인에 이미 있는 값이 파일의 값보다 우선합니다. 파일은 모든 항목이 처리된 뒤에만 삭제되며, 복호화할 수 없는 파일은 그대로 남습니다. `MCP_INSPECTOR_SECRET_STORE=keyring`을 설정해도 같은 이전이 이루어집니다. `file`이나 `memory`를 선택하면 키체인에서 아무것도 복사해 나오지 않습니다.

## 카탈로그 파일 형식

카탈로그나 설정 파일은 익숙한 MCP 클라이언트 설정 형태(`mcpServers` 객체)에 서버별 Inspector 설정이 함께 들어 있습니다.

```json
{
  "mcpServers": {
    "my-stdio-server": {
      "command": "node",
      "args": ["build/index.js"],
      "env": { "API_KEY": "..." }
    },
    "my-modern-server": {
      "type": "http",
      "url": "https://api.example.com/mcp",
      "protocolEra": "modern",
      "modernLogLevel": "info",
      "headers": { "X-Tenant": "acme" },
      "roots": [{ "uri": "file:///Users/me/project", "name": "project" }]
    }
  }
}
```

Inspector가 파일을 다시 쓸 때 기본값과 같은 필드는 생략해 차이를 최소화합니다. `protocolEra`([프로토콜 세대](protocol-eras.md) 참고)의 기본값은 `legacy`이고 `modernLogLevel`의 기본값은 `debug`입니다. `"type": "http"`는 `"streamable-http"`의 별칭으로 허용되며 긴 형식으로 다시 기록됩니다.

Inspector 전용 필드와 기본값은 다음과 같습니다.

| 필드 | 기본값 | 의미 |
| --- | --- | --- |
| `headers` | | SSE 또는 Streamable HTTP 서버의 HTTP 헤더이며 평면 객체입니다. |
| `metadata` | | 보내는 모든 요청에 병합되는 기본 `_meta` 객체입니다. 값은 어떤 JSON이든 될 수 있습니다. |
| `protocolEra` | `legacy` | `legacy`, `auto`, `modern`입니다. [프로토콜 세대](protocol-eras.md)를 참고하세요. |
| `elicitCapability` | `both` | 서버에 알리는 사용자 입력 요청 지원 기능으로 `off`, `url`, `form`, `both`입니다. `mcpdo`만 읽습니다. |
| `modernLogLevel` | `debug` | 모던 연결에 표시하는 요청별 로그 수준이거나 `off`입니다. 레거시 연결은 무시합니다. |
| `connectionTimeout` | `30000` | 연결 시점의 타임아웃(ms)입니다. `0`은 비활성화합니다. `2147483647`(타이머가 기다릴 수 있는 최대값)보다 큰 값은 그 값으로 제한됩니다. |
| `requestTimeout` | | 요청별 타임아웃(ms)입니다. |
| `taskTtl` | `60000` | **Run as task**로 만든 작업의 TTL(ms)입니다. |
| `autoRefreshOnListChanged` | `false` | `list_changed`를 받으면 표시기만 켜는 대신 도구, 리소스, 프롬프트 목록을 새로 고칩니다. |
| `paginatedLists` | `false` | 로드할 때 모든 페이지를 모으는 대신 목록을 한 번에 한 페이지씩 가져옵니다. 웹 전용이며, TUI는 항상 모든 목록을 전부 로드합니다. |
| `suppressNotificationStream` | `false` | 레거시 세대 Streamable HTTP 전용입니다. 독립형 `GET` 알림 스트림을 열지 않습니다. |
| `cookieJar` | `false` | Streamable HTTP와 SSE: 쿠키 어피니티로 라우팅하는 로드 밸런서 뒤의 서버를 위해 연결에 메모리 내 쿠키 저장소를 유지합니다. 쿠키는 한 연결 동안만 유지되고, 디스크에 기록되지 않으며, 다른 origin으로 전송되지 않습니다. |
| `advertisedExtensions` | | Inspector가 어떤 확장을 알릴지에 대한 확장별 재정의이며, 확장 id를 키로 합니다. |
| `maxFetchRequests` | `1000` | 이 서버의 Network 로그에 보관하는 HTTP 요청 수입니다. `0`은 무제한입니다. |
| `skillCatalogMaxSkills` | `256` | 한 번의 스킬 검증 실행에서 읽는 최대 스킬 수입니다. 양의 정수입니다. |
| `skillCatalogMaxBytes` | `67108864` | 한 번의 스킬 검증 실행에서 모든 스킬에 걸쳐 읽는 최대 바이트 수입니다(64 MiB). 양의 정수입니다. |
| `roots` | | `roots` 지원 기능을 통해 알리는 루트이며, 각각 `{ "uri", "name" }`입니다. |
| `oauth.clientId` | | 정적 클라이언트의 OAuth 클라이언트 ID입니다. |
| `oauth.clientSecret` | | 기밀 클라이언트의 OAuth 클라이언트 시크릿입니다. 파일이 아니라 시크릿 저장소에 보관됩니다. |
| `oauth.clientPrivateKey` | | 기업 관리형 전용입니다. 리소스 인가 서버에서 `private_key_jwt` 클라이언트 인증에 사용하는 PKCS#8 PEM 또는 비공개 JWK입니다. 시크릿 저장소에 보관됩니다. |
| `oauth.expectedIssuer` | | 기업 관리형 전용입니다. 클라이언트 자격 증명이 속한 리소스 인가 서버를 고정합니다. |
| `oauth.scopes` | | 요청할 스코프이며 하나의 문자열입니다. |
| `oauth.enterpriseManaged` | | `true`이면 표준 OAuth 대신 엔터프라이즈 IdP(EMA)를 통해 연결합니다. |
| `oauth.onInsufficientScope` | `reauthorize` | `403 insufficient_scope`에 대한 단계적 인가 정책으로 `reauthorize` 또는 `throw`입니다. |
| `oauth.dpop` | `false` | [DPoP](authorization.md#dpop-sender-constrained-tokens)에 바인딩된 토큰을 요청합니다. `true`만 기록됩니다. |
| `oauth.skipIssuerMetadataValidation` | `false` | `issuer`가 URL과 일치하지 않는 인가 서버 메타데이터를 받아들입니다. 보안 검사를 약화시킵니다. [발급자 검사](authorization.md#issuer-checks)를 참고하세요. `true`만 기록됩니다. |
| `oauth.requestRefreshToken` | `true` | 클라이언트가 등록할 때 `refresh_token` 그랜트를 선언할지 여부입니다. `false`만 기록됩니다. |
| `oauth.scopeOnRefresh` | `false` | 리프레시 토큰 요청에 `scope`를 담을지 여부입니다. `true`만 기록됩니다. |
| `oauth.revokeOnClear` | `true` | 이 서버의 OAuth 상태를 지울 때 인가 서버에서 권한 부여도 취소할지 여부입니다(RFC 7009). `false`만 기록됩니다. |
| `oauth.authorizationParams` | | 인가 요청의 추가 쿼리 매개변수입니다. 예약된 키는 경고와 함께 버려집니다. |
| `oauth.authorizationUrl` | | 인가 서버의 메타데이터가 알리는 `authorization_endpoint`를 재정의합니다. |
| `oauth.tokenUrl` | | 인가 서버의 메타데이터가 알리는 `token_endpoint`를 재정의합니다. |

이를 직접 작성할 필요는 없습니다. 웹 클라이언트는 Claude Desktop, Cursor, Cline, VS Code의 [기존 클라이언트 설정을 가져오거나](recipes.md#importing-an-existing-client-config) 레지스트리 `server.json`을 가져올 수 있습니다.
