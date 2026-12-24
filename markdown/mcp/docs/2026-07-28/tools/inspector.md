<!-- 원문: https://modelcontextprotocol.io/docs/2026-07-28/tools/inspector | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# MCP Inspector

브라우저, 명령줄, 터미널에서 MCP 서버를 테스트하고 디버깅하기 위한 대화형 개발자 도구

[MCP Inspector](https://github.com/modelcontextprotocol/inspector)는 [MCP 서버](../learn/server-concepts.md)를 테스트하고 디버깅하기 위한 레퍼런스 개발자 도구입니다. 단일 패키지 `@modelcontextprotocol/inspector`로 제공되며, **하나의 바이너리에 세 가지 클라이언트**가 들어 있습니다.

| 클라이언트 | 호출 방법 | 용도 |
| --- | --- | --- |
| **웹** | `npx @modelcontextprotocol/inspector` | 브라우저에서 동작하는 완전한 그래픽 Inspector입니다. 기본값이며 기능이 가장 풍부합니다. |
| **CLI** | `npx @modelcontextprotocol/inspector --cli` | CI, 셸 파이프라인, 코딩 에이전트를 위한, 스크립트로 제어하고 기계가 읽을 수 있는 클라이언트입니다. |
| **TUI** | `npx @modelcontextprotocol/inspector --tui` | 브라우저를 사용할 수 없거나 원하지 않을 때를 위한 대화형 터미널 UI입니다. |

세 클라이언트는 모두 같은 공유 코어를 기반으로 하므로 연결이 동일하게 동작합니다. 같은 트랜스포트, 같은 설정 파일, 디스크에 있는 같은 OAuth 상태, 같은 [프로토콜 세대](inspector/protocol-eras.md) 협상(레거시와 모던 2026-07-28)을 사용합니다.

이 패키지는 **`mcpdo`**도 설치합니다. 이는 같은 코어를 기반으로 서버에 한 번 연결한 뒤 여러 명령에 걸쳐 연결을 유지하는 실험적인 [연결 클라이언트](inspector/mcpdo.md)입니다.

기본 프로토콜 외에도 Inspector는 공식 확장인 [MCP Apps](../../../extensions/apps/overview.md)(웹 클라이언트에서 렌더링), [Skills](../../../extensions/skills/overview.md), [Tasks](../../../extensions/tasks/overview.md), [Events](../../../extensions/events/overview.md), [Enterprise-Managed Authorization](../../../extensions/auth/enterprise-managed-authorization.md)을 지원합니다. 다른 클라이언트에 대해서는 [확장 지원 매트릭스](../../../extensions/client-matrix.md)를 참고하세요.

![](../../../../../mcp/images/inspector/web-monitor-sidebar.png.webp)

## 빠른 시작

Inspector에는 **Node.js 22.23.4+, 24.22.1+ 또는 26.12.1+**가 필요하며 `npx`로 직접 실행합니다. 설치는 필요하지 않습니다.

=== "Web"

    ```bash
    # Launch the web UI and connect to a local stdio server
    npx @modelcontextprotocol/inspector node path/to/server/index.js

    # Or launch with no target and add servers from the UI
    npx @modelcontextprotocol/inspector
    ```

    이 명령은 실행마다 생성되는 API 토큰이 담긴 URL을 출력하고 브라우저에서 엽니다(열리지 않게 하려면 `MCP_AUTO_OPEN_ENABLED=false`를 설정하세요). [웹 클라이언트](inspector/web.md)를 참고하세요.

=== "CLI"

    ```bash
    # List a server's tools and exit
    npx @modelcontextprotocol/inspector --cli node path/to/server/index.js --method tools/list

    # Call a tool and pipe the result into jq
    npx @modelcontextprotocol/inspector --cli https://api.example.com/mcp --transport http \
      --method tools/call --tool-name get_weather --tool-arg city=Boston --format json | jq .result
    ```

    [CLI 클라이언트](inspector/cli.md)를 참고하세요.

=== "TUI"

    ```bash
    npx @modelcontextprotocol/inspector --tui node path/to/server/index.js
    ```

    [TUI 클라이언트](inspector/tui.md)를 참고하세요.

### 게시된 서버 검사하기

서버를 시작하는 명령을 Inspector의 인수로 전달하거나, `--server-url`로 원격 서버를 가리키세요.

=== "npm package"

    ```bash
    npx -y @modelcontextprotocol/inspector npx @modelcontextprotocol/server-filesystem ~/Desktop
    ```

=== "PyPI package"

    ```bash
    npx @modelcontextprotocol/inspector uvx mcp-server-git --repository ~/code/mcp/servers.git
    ```

=== "Remote HTTP server"

    ```bash
    npx @modelcontextprotocol/inspector --server-url https://api.example.com/mcp --transport http
    ```

서버마다 필요한 명령과 인수가 다르므로 항상 서버 자체의 README를 먼저 읽으세요.

!!! warning "Warning"

    **Inspector는 OS 키체인을 사용할 수 있으면 시크릿(OAuth 토큰, OAuth 클라이언트 시크릿, stdio `env:` 값)을 키체인에 저장합니다.** 키체인이 없는 컴퓨터(libsecret이나 Secret Service가 없는 Linux, 헤드리스 및 SSH 세션, Termux, 볼륨을 마운트한 컨테이너)에서는 대신 `~/.mcp-inspector/secrets.json`에 저장되며, **키를 제공하지 않으면 암호화되지 않습니다**. 키체인을 다시 사용하거나, 파일을 암호화하거나, 시크릿을 메모리에만 보관하는 방법은 [시크릿이 저장되는 위치](inspector/configuration.md#where-secrets-are-stored)를 참고하세요.

## 실행기 플래그와 클라이언트 플래그

`npx @modelcontextprotocol/inspector`가 실행하는 바이너리인 `mcp-inspector`는 얇은 실행기입니다. 실행기는 다음 두 가지만 담당합니다.

1. **모드 플래그:** `--web`(기본값), `--cli`, `--tui`. 최대 하나만 사용할 수 있으며, 두 개를 전달하면 `Specify at most one of --web, --cli, or --tui.` 오류가 발생합니다.
2. **`-h` / `--help`.**

그 밖의 모든 것(`--catalog`, `--config`, `--server-url`, `--transport`, `--method`, OAuth 플래그)은 실행기가 아니라 *클라이언트*가 정의하며, 클라이언트들이 모두 같은 집합을 정의하지는 않습니다. [설정과 플래그](inspector/configuration.md) 페이지는 이처럼 담당 주체별로 구성되어 있습니다.

!!! note "Note"

    모드 플래그는 명령줄의 맨 앞에서만 인식됩니다. `--web` / `--cli` / `--tui`가 아닌 첫 번째 토큰에서 실행기의 파싱이 끝나고, 그 뒤의 모든 것은 변경 없이 클라이언트로 전달됩니다. 그래서 리터럴 `--cli`가 뒤쪽에서 서버 자체의 인수로 나타날 수 있습니다.

    ```bash
    mcp-inspector --cli node server.js --cli   # mode is CLI; the trailing --cli goes to server.js
    ```

!!! note "Note"

    `--help`는 모드 플래그 유무에 따라 다르게 동작합니다. 모드 플래그가 없으면 명령줄 어디에 있든(서버 명령 뒤라도) `-h`/`--help`가 실행기의 도움말을 출력하고 종료합니다. 모드 플래그가 있으면 클라이언트로 전달되므로, `mcp-inspector --cli --help`는 대신 CLI의 전체 플래그 레퍼런스를 출력합니다.

## 다음 단계

- **[웹 클라이언트](inspector/web.md)**: 그래픽 Inspector를 탭별로 살펴봅니다.
- **[CLI 클라이언트](inspector/cli.md)**: 메서드 레퍼런스, 출력 형식, 종료 코드, CI 레시피를 다룹니다.
- **[TUI 클라이언트](inspector/tui.md)**: 터미널 탐색과 키보드 레퍼런스를 다룹니다.
- **[설정과 플래그](inspector/configuration.md)**: 카탈로그 파일과 설정 파일의 차이, 클라이언트별 전체 플래그 레퍼런스, 환경 변수를 다룹니다.
- **[인가](inspector/authorization.md)**: OAuth 흐름 전체, 세션 중 재인가, 루프백 콜백을 다룹니다.
- **[프로토콜 세대](inspector/protocol-eras.md)**: 레거시와 모던(2026-07-28) 동작, 그리고 프로토콜 세대에 따라 각 탭이 어떻게 달라지는지 다룹니다.
- **[mcpdo 연결 클라이언트](inspector/mcpdo.md)**: 한 번 연결한 뒤 이름이 지정된 연결에 여러 명령을 실행합니다.
- **[부하 테스트](inspector/load-testing.md)**: 웹 클라이언트, CLI, mcpdo에서 동시 부하와 지속 부하를 실행하며 CI 임계값과 기준선을 사용합니다.
- **[보안](inspector/security.md)**: 웹 백엔드의 토큰, Docker, 시크릿 저장소, stdio 서버, mcpdo 데몬 등의 위협 모델을 다룹니다.
- **[레시피](inspector/recipes.md)**: 클라이언트 설정 가져오기, MCP Apps 검토, Docker, 네트워크 호스팅을 다룹니다.
- **[디버깅 가이드](debugging.md)**: Inspector를 넘어서는 폭넓은 디버깅 전략을 다룹니다.
