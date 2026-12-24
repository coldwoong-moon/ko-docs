<!-- 원문: https://modelcontextprotocol.io/docs/2026-07-28/develop/connect-local-servers | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 로컬 MCP 서버에 연결하기

로컬 MCP 서버로 Claude Desktop을 확장해 파일 시스템 접근을 비롯한 강력한 통합 기능을 사용하는 방법을 알아봅니다

Model Context Protocol(MCP) 서버는 로컬 리소스와 도구에 대한 안전하고 통제된 접근을 제공해 AI 애플리케이션의 기능을 확장합니다. 많은 클라이언트가 MCP를 지원하므로 다양한 플랫폼과 애플리케이션에서 여러 방식으로 통합할 수 있습니다.

이 가이드에서는 MCP를 지원하는 여러 클라이언트 중 하나인 Claude Desktop을 예로 들어 로컬 MCP 서버에 연결하는 방법을 보여 줍니다. Claude Desktop의 구현을 중심으로 설명하지만, 개념은 다른 MCP 호환 클라이언트에도 폭넓게 적용됩니다. 이 튜토리얼을 마치면 Claude가 컴퓨터의 파일을 다루고, 새 문서를 만들고, 폴더를 정리하고, 파일 시스템을 검색할 수 있게 됩니다. 각 작업은 모두 명시적인 허가를 받아 수행됩니다.

![파일 시스템 통합으로 파일 관리 기능을 보여 주는 Claude Desktop](../../../../../mcp/images/quickstart-filesystem.png.webp)

## 사전 준비 사항

이 튜토리얼을 시작하기 전에 시스템에 다음이 설치되어 있는지 확인하세요.

### Claude Desktop

운영 체제에 맞는 [Claude Desktop](https://claude.ai/download)을 내려받아 설치하세요. Claude Desktop은 macOS, Windows, Linux에서 사용할 수 있습니다.

Claude Desktop이 이미 설치되어 있다면 Claude 메뉴를 클릭하고 "Check for Updates..."를 선택해 최신 버전을 실행 중인지 확인하세요.

### Node.js

파일 시스템 서버를 비롯한 많은 MCP 서버를 실행하려면 Node.js가 필요합니다. 터미널이나 명령 프롬프트를 열고 다음을 실행해 Node.js가 설치되어 있는지 확인하세요.

```bash
node --version
```

Node.js가 설치되어 있지 않다면 [nodejs.org](https://nodejs.org/)에서 내려받으세요. 안정성을 위해 LTS(Long Term Support) 버전을 권장합니다. 파일 시스템 서버에는 Node.js 24 이상이 필요합니다.

## MCP 서버 이해하기

MCP 서버는 컴퓨터에서 실행되며 표준화된 프로토콜을 통해 Claude Desktop에 특정 기능을 제공하는 프로그램입니다. 각 서버는 Claude가 사용자의 승인을 받아 작업을 수행하는 데 사용할 수 있는 도구를 노출합니다. 이제 설치할 파일 시스템 서버는 다음 작업을 위한 도구를 제공합니다.

- 파일 내용과 디렉터리 구조 읽기
- 새 파일과 디렉터리 만들기
- 파일 이동하기와 이름 바꾸기
- 이름이나 내용으로 파일 검색하기

모든 작업은 실행 전에 명시적인 승인을 받아야 하므로, Claude가 접근하고 수정할 수 있는 대상을 완전히 통제할 수 있습니다.

## 파일 시스템 서버 설치하기

이 과정에서는 애플리케이션을 시작할 때마다 파일 시스템 서버가 자동으로 시작되도록 Claude Desktop을 설정합니다. 설정은 어떤 서버를 실행하고 어떻게 연결할지를 Claude Desktop에 알려 주는 JSON 파일로 이루어집니다.

### 1. Claude Desktop 설정 열기

먼저 Claude Desktop 설정에 들어갑니다. 시스템 메뉴 막대의 Claude 메뉴를 클릭하고(Claude 창 안의 설정이 아닙니다) "Settings..."를 선택하세요.

macOS에서는 상단 메뉴 막대에 나타납니다.

![Settings 옵션이 보이는 Claude Desktop 메뉴](../../../../../mcp/images/quickstart-menu.png.webp)

그러면 Claude 계정 설정과는 별개인 Claude Desktop 설정 창이 열립니다.

### 2. 개발자 설정 열기

설정 창에서 왼쪽 사이드바의 "Developer" 탭으로 이동하세요. 이 섹션에는 MCP 서버를 비롯한 개발자 기능을 설정하는 옵션이 있습니다.

"Edit Config" 버튼을 클릭해 설정 파일을 엽니다.

![Edit Config 버튼이 보이는 개발자 설정](../../../../../mcp/images/quickstart-developer.png.webp)

이 작업은 설정 파일이 없으면 새로 만들고, 있으면 기존 설정을 엽니다. 파일 위치는 다음과 같습니다.

- **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`
- **Linux**: `~/.config/Claude/claude_desktop_config.json`

### 3. 파일 시스템 서버 설정하기

설정 파일의 내용을 다음 JSON 구조로 바꾸세요. 이 설정은 특정 디렉터리에 접근할 수 있는 파일 시스템 서버를 시작하도록 Claude Desktop에 지시합니다.

=== "macOS"

    ```json
    {
      "mcpServers": {
        "filesystem": {
          "command": "npx",
          "args": [
            "-y",
            "@modelcontextprotocol/server-filesystem@2.4.1",
            "/Users/username/Desktop",
            "/Users/username/Downloads"
          ]
        }
      }
    }
    ```

=== "Windows"

    ```json
    {
      "mcpServers": {
        "filesystem": {
          "command": "npx",
          "args": [
            "-y",
            "@modelcontextprotocol/server-filesystem@2.4.1",
            "C:\\Users\\username\\Desktop",
            "C:\\Users\\username\\Downloads"
          ]
        }
      }
    }
    ```

`username`을 실제 컴퓨터 사용자 이름으로 바꾸세요. `args` 배열에 나열된 경로는 파일 시스템 서버가 접근할 수 있는 디렉터리를 지정합니다. 필요에 따라 이 경로를 수정하거나 디렉터리를 추가할 수 있습니다.

!!! tip "Tip"

    **설정 이해하기**

    - `"filesystem"`: Claude Desktop에 표시되는, 서버의 알아보기 쉬운 이름입니다
    - `"command": "npx"`: Node.js의 npx 도구를 사용해 서버를 실행합니다
    - `"-y"`: 서버 패키지 설치를 자동으로 승인합니다
    - `"@modelcontextprotocol/server-filesystem@2.4.1"`: 파일 시스템 서버의 패키지 이름과 정확한 버전입니다
    - 나머지 인수: 서버가 접근할 수 있는 디렉터리입니다

!!! note "Note"

    **버전 고정하기**

    위와 같이 항상 정확한 버전을 지정하세요. 현재 버전은 패키지의 [npm 페이지](https://www.npmjs.com/package/@modelcontextprotocol/server-filesystem)에서 확인하고, 보안 수정이 릴리스되면 고정한 버전을 업데이트하세요. 버전 고정은 패키지의 의존성까지 적용되지는 않습니다. [로컬 서버 보안](../tutorials/security/local-server-security.md#check-provenance-before-you-install)을 참고하세요.

!!! warning "Warning"

    **보안 고려 사항**

    Claude가 읽고 수정해도 괜찮은 디렉터리에만 접근 권한을 부여하세요. 서버는 사용자 계정의 권한으로 실행되므로, 사용자가 직접 할 수 있는 모든 파일 작업을 수행할 수 있습니다.

### 4. Claude Desktop 다시 시작하기

설정 파일을 저장한 뒤 Claude Desktop을 완전히 종료하고 다시 시작하세요. 새 설정을 불러오고 MCP 서버를 시작하려면 애플리케이션을 다시 시작해야 합니다.

다시 시작되면 대화 입력 상자의 왼쪽 아래에 있는 "Add files, connectors, and more /" 표시 ![](../../../../../mcp/images/claude-add-files-connectors-and-more.png){ style="display:inline;margin:0;height:1.3em;width:auto" } 를 클릭하세요.

![MCP 서버 표시가 보이는 Claude Desktop 인터페이스](../../../../../mcp/images/quickstart-slider.png.webp)

이 표시를 클릭한 다음 마우스를 "Connectors" 위로 옮기고 "Manage connectors"를 클릭하세요. 커넥터 목록에서 "filesystem"을 선택하면 파일 시스템 서버에서 사용할 수 있는 도구를 볼 수 있습니다.

![Claude Desktop에서 사용할 수 있는 파일 시스템 도구](../../../../../mcp/images/quickstart-tools.png.webp)

파일 시스템 서버가 연결되지 않으면 [문제 해결](#troubleshooting) 절에서 디버깅 단계를 참고하세요.

## 파일 시스템 서버 사용하기

파일 시스템 서버가 연결되면 Claude가 파일 시스템과 상호작용할 수 있습니다. 다음 예시 요청으로 기능을 살펴보세요.

### 파일 관리 예시

- **"Can you write a poem and save it to my desktop?"** - Claude가 시를 짓고 바탕 화면에 새 텍스트 파일을 만듭니다
- **"What work-related files are in my downloads folder?"** - Claude가 다운로드 폴더를 살펴보고 업무 관련 문서를 찾아냅니다
- **"Please organize all images on my desktop into a new folder called 'Images'"** - Claude가 폴더를 만들고 이미지 파일을 그 안으로 옮깁니다

### 승인 방식

Claude는 파일 시스템 작업을 실행하기 전에 승인을 요청합니다. 이를 통해 모든 작업을 통제할 수 있습니다.

![파일 작업을 수행하기 위해 승인을 요청하는 Claude](../../../../../mcp/images/quickstart-approve.png.webp)

승인하기 전에 각 요청을 주의 깊게 검토하세요. 제안된 작업이 내키지 않으면 언제든지 요청을 거부할 수 있습니다.

## 문제 해결

파일 시스템 서버를 설정하거나 사용하는 중에 문제가 생기면, 다음 해결책으로 일반적인 문제를 해결할 수 있습니다.

??? note "Claude에 서버가 나타나지 않음"

    1. Claude Desktop을 완전히 다시 시작합니다
    2. `claude_desktop_config.json` 파일의 문법을 확인합니다
    3. `claude_desktop_config.json`에 포함된 파일 경로가 유효한지, 상대 경로가 아닌 절대 경로인지 확인합니다
    4. [로그](#getting-logs-from-claude-desktop)를 살펴보고 서버가 연결되지 않는 이유를 확인합니다
    5. 명령줄에서 서버를 직접 실행해(`claude_desktop_config.json`에서 했던 것처럼 `username`을 바꿔서) 오류가 나는지 확인합니다.

    === "macOS/Linux"

        ```bash
        npx -y @modelcontextprotocol/server-filesystem@2.4.1 /Users/username/Desktop /Users/username/Downloads
        ```

    === "Windows"

        ```powershell
        npx -y @modelcontextprotocol/server-filesystem@2.4.1 C:\Users\username\Desktop C:\Users\username\Downloads
        ```

??? note "Claude Desktop에서 로그 가져오기"

    MCP와 관련된 Claude.app 로그는 다음 위치의 로그 파일에 기록됩니다.

    - macOS: `~/Library/Logs/Claude`
    - Windows: `%APPDATA%\Claude\logs`
    - Linux: `~/.config/Claude/logs`

    - `mcp.log`에는 MCP 연결과 연결 실패에 대한 일반 로그가 들어 있습니다.
    - 이름이 `mcp-server-SERVERNAME.log`인 파일에는 해당 이름의 서버가 stderr로 출력한 내용이 들어 있습니다. stdio 서버는 모든 로깅에 stderr를 사용할 수 있으므로, 이 파일에는 오류만 있는 것이 아닙니다.

    다음 명령을 실행하면 최근 로그를 나열하고 새로 추가되는 로그를 계속 볼 수 있습니다(Windows에서는 최근 로그만 표시됩니다).

    === "macOS"

        ```bash
        tail -n 20 -f ~/Library/Logs/Claude/mcp*.log
        ```

    === "Linux"

        ```bash
        tail -n 20 -f ~/.config/Claude/logs/mcp*.log
        ```

    === "Windows"

        ```powershell
        type "$env:AppData\Claude\logs\mcp*.log"
        ```

??? note "도구 호출이 아무 표시 없이 실패함"

    Claude가 도구를 사용하려고 하지만 실패하는 경우:

    1. Claude의 로그에서 오류를 확인합니다
    2. 서버가 오류 없이 빌드되고 실행되는지 확인합니다
    3. Claude Desktop을 다시 시작해 봅니다

??? note "아무것도 효과가 없을 때 할 일"

    더 나은 디버깅 도구와 자세한 안내는 [디버깅 가이드](../tools/debugging.md)를 참고하세요.

??? note "Windows에서 경로에 `${APPDATA}`가 있는 ENOENT 오류"

    설정한 서버를 불러오지 못하고 로그에 경로 안의 `${APPDATA}`를 언급하는 오류가 보이면, `claude_desktop_config.json`의 `env` 키에 `%APPDATA%`를 확장한 값을 추가해야 할 수 있습니다.

    ```json
    {
      "mcpServers": {
        "filesystem": {
          "command": "npx",
          "args": [
            "-y",
            "@modelcontextprotocol/server-filesystem@2.4.1",
            "C:\\Users\\username\\Desktop",
            "C:\\Users\\username\\Downloads"
          ],
          "env": {
            "APPDATA": "C:\\Users\\username\\AppData\\Roaming"
          }
        }
      }
    }
    ```

    이렇게 변경한 뒤 Claude Desktop을 다시 시작하세요.

    !!! warning "Warning"

        **npm은 전역으로 설치되어 있어야 합니다**

        npm을 전역으로 설치하지 않았다면 `npx` 명령이 계속 실패할 수 있습니다. npm이 이미 전역으로 설치되어 있다면 시스템에 `%APPDATA%\npm`이 존재합니다. 그렇지 않다면 다음 명령을 실행해 npm을 전역으로 설치할 수 있습니다.

        ```bash
        npm install -g npm
        ```

## 다음 단계

이제 Claude Desktop을 로컬 MCP 서버에 연결했으니, 다음 방법으로 환경을 확장해 보세요.

- **[다른 서버 살펴보기](https://registry.modelcontextprotocol.io/)**: MCP Registry에 게시된 서버를 둘러봅니다
- **[직접 서버 만들기](build-server.md)**: 자신의 워크플로와 통합에 맞춘 사용자 정의 MCP 서버를 만듭니다
- **[원격 서버에 연결하기](connect-remote-servers.md)**: 클라우드 기반 도구와 서비스를 위해 Claude를 원격 MCP 서버에 연결하는 방법을 알아봅니다
- **[프로토콜 이해하기](../learn/architecture.md)**: MCP의 동작 방식과 아키텍처를 더 깊이 알아봅니다
