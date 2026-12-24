<!-- 원문: https://docs.docker.com/ai/mcp-catalog-and-toolkit/get-started/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker MCP Toolkit 시작하기

**제공 상태:** 베타

!!! important "Important"

    MCP Toolkit은 클래식 UI에서만 사용할 수 있습니다.

Docker MCP Toolkit을 사용하면 컨테이너화된 Model Context Protocol(MCP) 서버를 프로필에서 쉽게 설정, 관리, 실행하고 AI 에이전트에 연결할 수 있습니다. 안전한 기본값을 제공하며, 성장하는 LLM 기반 클라이언트 생태계를 지원합니다. 이 페이지에서는 Docker MCP Toolkit을 빠르게 시작하는 방법을 설명합니다.

## 설정

Docker MCP Toolkit을 시작하기 전에 다음 요구 사항을 충족하는지 확인하세요.

1. 최신 버전의 [Docker Desktop](https://docs.docker.com/get-docker/)을 다운로드하여 설치합니다.
2. Docker Desktop 설정을 열고 **Beta features**를 선택합니다.
3. **Enable Docker MCP Toolkit**을 선택합니다.
4. **Apply**를 선택합니다.

Docker Desktop의 **Learning center**는 Docker 제품과 기능을 시작하는 데 도움이 되는 둘러보기와 리소스를 제공합니다. **MCP Toolkit** 페이지의 **Get started** 둘러보기는 MCP 서버를 설치하고, 클라이언트를 연결하고, 설정을 테스트하는 과정을 안내합니다.

또는 이 페이지의 단계별 안내를 따르세요.

- [프로필 만들기](#create-a-profile) - 서버를 정리하는 작업 공간
- [프로필에 MCP 서버 추가하기](#add-mcp-servers) - 카탈로그에서 도구 선택
- [클라이언트 연결하기](#connect-clients) - AI 애플리케이션을 프로필에 연결
- [연결 확인하기](#verify-connections) - 모든 것이 작동하는지 테스트

구성을 마치면 AI 애플리케이션이 프로필의 모든 서버를 사용할 수 있습니다.

!!! tip "Tip"

    터미널에서 작업하는 것을 선호하나요? `docker mcp` 명령을 사용하는 방법은 [CLI에서 MCP Toolkit 사용하기](cli.md)를 참고하세요.

## 프로필 만들기

프로필은 MCP 서버를 모음으로 정리합니다. 작업에 사용할 프로필을 만드세요.

!!! note "Note"

    이전 버전의 MCP Toolkit에서 업그레이드하는 경우 기존 서버 구성은 이미 `default` 프로필에 들어 있습니다. 기본 프로필을 계속 사용하거나 프로젝트별로 새 프로필을 만들 수 있습니다.

1. Docker Desktop에서 **MCP Toolkit**을 선택하고 **Profiles** 탭을 선택합니다.
2. **Create profile**을 선택합니다.
3. 프로필 이름을 입력합니다(예: "Frontend development").
4. 선택적으로 지금 서버와 클라이언트를 추가하거나 나중에 추가합니다.
5. **Create**를 선택합니다.

새 프로필이 프로필 목록에 나타납니다.

## MCP 서버 추가하기

1. Docker Desktop에서 **MCP Toolkit**을 선택하고 **Catalog** 탭을 선택합니다.
2. 카탈로그를 둘러보고 추가할 서버를 선택합니다.
3. **Add to** 버튼을 선택하고, 서버를 기존 프로필에 추가할지 새 프로필을 만들지 선택합니다.

서버에 구성이 필요하면 서버 이름 옆에 **Configuration Required** 배지가 나타납니다. 서버를 사용하려면 먼저 필수 구성을 완료해야 합니다.

이제 프로필에 MCP 서버를 성공적으로 추가했습니다. 다음으로 MCP 클라이언트를 연결하여 프로필의 서버를 사용합니다.

## 클라이언트 연결하기

클라이언트를 MCP Toolkit에 연결하려면 다음과 같이 합니다.

1. Docker Desktop에서 **MCP Toolkit**을 선택하고 **Clients** 탭을 선택합니다.
2. 목록에서 애플리케이션을 찾습니다.
3. **Connect**를 선택하여 클라이언트를 구성합니다.

클라이언트가 목록에 없다면, 프로필로 게이트웨이를 실행하도록 클라이언트를 구성하여 `stdio`를 통해 MCP Toolkit을 수동으로 연결할 수 있습니다.

```plaintext
docker mcp gateway run --profile my_profile
```

예를 들어 클라이언트가 JSON 파일을 사용하여 MCP 서버를 구성한다면 다음과 같은 항목을 추가할 수 있습니다.

```json
{
  "servers": {
    "MCP_DOCKER": {
      "command": "docker",
      "args": ["mcp", "gateway", "run", "--profile", "my_profile"],
      "type": "stdio"
    }
  }
}
```

MCP 서버를 수동으로 설정하는 방법은 사용 중인 애플리케이션의 문서를 참고하세요.

## 연결 확인하기

설정이 작동하는지 확인하는 방법은 해당 섹션을 참고하세요.

- [Claude Code](#claude-code)
- [Claude Desktop](#claude-desktop)
- [OpenAI Codex](#codex)
- [Continue](#continue)
- [Cursor](#cursor)
- [Gemini](#gemini)
- [Goose](#goose)
- [LM Studio](#lm-studio)
- [OpenCode](#opencode)
- [Sema4.ai](#sema4)
- [Visual Studio Code](#vscode)
- [Zed](#zed)
- [Mistral Vibe](#mistral-vibe)

### Claude Code

특정 프로젝트에 MCP Toolkit을 구성했다면 해당 프로젝트 디렉터리로 이동합니다. 그런 다음 `claude mcp list`를 실행합니다. 출력에 `MCP_DOCKER`가 "connected" 상태로 표시되어야 합니다.

```console
$ claude mcp list
Checking MCP server health...

MCP_DOCKER: docker mcp gateway run - ✓ Connected
```

설치한 MCP 서버 중 하나를 호출하는 프롬프트를 제출하여 연결을 테스트합니다.

```console
$ claude "Use the GitHub MCP server to show me my open pull requests"
```

### Claude Desktop

Claude Desktop을 다시 시작하고 채팅 입력창의 **Search and tools** 메뉴를 확인합니다. `MCP_DOCKER` 서버가 목록에 있고 활성화되어 있어야 합니다.

![Claude Desktop](../../../../../docker/desktop/features/mcp-catalog-and-toolkit/images/claude-desktop.avif)

설치한 MCP 서버 중 하나를 호출하는 프롬프트를 제출하여 연결을 테스트합니다.

```plaintext
Use the GitHub MCP server to show me my open pull requests
```

### Codex

`codex mcp list`를 실행하여 활성 MCP 서버와 상태를 확인합니다. `MCP_DOCKER` 서버가 목록에 "enabled" 상태로 나타나야 합니다.

```console
$ codex mcp list
Name        Command  Args             Env  Cwd  Status   Auth
MCP_DOCKER  docker   mcp gateway run  -    -    enabled  Unsupported
```

설치한 MCP 서버 중 하나를 호출하는 프롬프트를 제출하여 연결을 테스트합니다.

```console
$ codex "Use the GitHub MCP server to show me my open pull requests"
```

### Continue

`cn`을 실행하여 Continue 터미널 UI를 시작합니다. `/mcp` 명령을 사용하여 활성 MCP 서버와 상태를 확인합니다. `MCP_DOCKER` 서버가 목록에 "connected" 상태로 나타나야 합니다.

```plaintext
   MCP Servers

   ➤ 🟢 MCP_DOCKER (🔧75 📝3)
     🔄 Restart all servers
     ⏹️ Stop all servers
     🔍 Explore MCP Servers
     Back

   ↑/↓ to navigate, Enter to select, Esc to go back
```

설치한 MCP 서버 중 하나를 호출하는 프롬프트를 제출하여 연결을 테스트합니다.

```console
$ cn "Use the GitHub MCP server to show me my open pull requests"
```

### Cursor

Cursor를 엽니다. 특정 프로젝트에 MCP Toolkit을 구성했다면 해당 프로젝트 디렉터리를 엽니다. 그런 다음 **Cursor Settings > Tools & MCP**로 이동합니다. **Installed MCP Servers** 아래에 `MCP_DOCKER`가 표시되어야 합니다.

![Cursor](../../../../../docker/desktop/features/mcp-catalog-and-toolkit/images/cursor.avif)

설치한 MCP 서버 중 하나를 호출하는 프롬프트를 제출하여 연결을 테스트합니다.

```plaintext
Use the GitHub MCP server to show me my open pull requests
```

### Gemini

`gemini mcp list`를 실행하여 활성 MCP 서버와 상태를 확인합니다. `MCP_DOCKER`가 목록에 "connected" 상태로 나타나야 합니다.

```console
$ gemini mcp list
Configured MCP servers:

✓ MCP_DOCKER: docker mcp gateway run (stdio) - Connected
```

설치한 MCP 서버 중 하나를 호출하는 프롬프트를 제출하여 연결을 테스트합니다.

```console
$ gemini "Use the GitHub MCP server to show me my open pull requests"
```

### Goose

=== "Desktop app"

    Goose 데스크톱 애플리케이션을 열고 사이드바에서 **Extensions**를 선택합니다. **Enabled Extensions** 아래에 `Mcpdocker`라는 확장이 표시되어야 합니다.

    ![Goose 데스크톱 앱](../../../../../docker/desktop/features/mcp-catalog-and-toolkit/images/goose.avif)

=== "CLI"

    `goose info -v`를 실행하고 extensions 아래에서 `mcpdocker`라는 항목을 찾습니다. 상태에 `enabled: true`가 표시되어야 합니다.

    ```console
    $ goose info -v
    …
        mcpdocker:
          args:
          - mcp
          - gateway
          - run
          available_tools: []
          bundled: null
          cmd: docker
          description: The Docker MCP Toolkit allows for easy configuration and consumption of MCP servers from the Docker MCP Catalog
          enabled: true
          env_keys: []
          envs: {}
          name: mcpdocker
          timeout: 300
          type: stdio
    ```

설치한 MCP 서버 중 하나를 호출하는 프롬프트를 제출하여 연결을 테스트합니다.

```plaintext
Use the GitHub MCP server to show me my open pull requests
```

### LM Studio

LM Studio를 다시 시작하고 새 채팅을 시작합니다. 통합 메뉴를 열고 `mcp/mcp-docker`라는 항목을 찾습니다. 토글을 사용하여 서버를 활성화합니다.

![LM Studio](../../../../../docker/desktop/features/mcp-catalog-and-toolkit/images/lm-studio.avif)

설치한 MCP 서버 중 하나를 호출하는 프롬프트를 제출하여 연결을 테스트합니다.

```plaintext
Use the GitHub MCP server to show me my open pull requests
```

### OpenCode

OpenCode 구성 파일(기본 위치는 `~/.config/opencode/opencode.json`)에는 MCP Toolkit 설정이 들어 있습니다.

```json
{
  "mcp": {
    "MCP_DOCKER": {
      "type": "local",
      "command": ["docker", "mcp", "gateway", "run"],
      "enabled": true
    }
  },
  "$schema": "https://opencode.ai/config.json"
}
```

설치한 MCP 서버 중 하나를 호출하는 프롬프트를 제출하여 연결을 테스트합니다.

```console
$ opencode "Use the GitHub MCP server to show me my open pull requests"
```

### Sema4.ai Studio {#sema4}

Sema4.ai Studio의 사이드바에서 **Actions**를 선택한 다음 **MCP Servers** 탭을 선택합니다. 목록에 Docker MCP Toolkit이 표시되어야 합니다.

![Sema4.ai Studio의 Docker MCP Toolkit](../../../../../docker/desktop/features/mcp-catalog-and-toolkit/images/sema4-mcp-list.avif)

Sema4.ai에서 MCP Toolkit을 사용하려면 에이전트 액션으로 추가하세요. MCP Toolkit에 연결할 에이전트를 찾아 에이전트 편집기를 엽니다. **Add Action**을 선택하고 목록에서 Docker MCP Toolkit을 활성화한 다음 에이전트를 저장합니다.

![Sema4.ai Studio에서 에이전트 편집하기](../../../../../docker/desktop/features/mcp-catalog-and-toolkit/images/sema4-edit-agent.avif)

설치한 MCP 서버 중 하나를 호출하는 프롬프트를 제출하여 연결을 테스트합니다.

```plaintext
Use the GitHub MCP server to show me my open pull requests
```

### Visual Studio Code {#vscode}

Visual Studio Code를 엽니다. 특정 프로젝트에 MCP Toolkit을 구성했다면 해당 프로젝트 디렉터리를 엽니다. 그런 다음 **Extensions** 창을 엽니다. 설치된 MCP 서버 아래에 `MCP_DOCKER` 서버가 표시되어야 합니다.

![Visual Studio Code에 설치된 MCP_DOCKER](../../../../../docker/desktop/features/mcp-catalog-and-toolkit/images/vscode-extensions.avif)

설치한 MCP 서버 중 하나를 호출하는 프롬프트를 제출하여 연결을 테스트합니다.

```plaintext
Use the GitHub MCP server to show me my open pull requests
```

### Zed

Zed를 실행하고 에이전트 설정을 엽니다.

![명령 팔레트에서 Zed 에이전트 설정 열기](../../../../../docker/desktop/features/mcp-catalog-and-toolkit/images/zed-cmd-palette.avif)

MCP Servers 섹션에 `MCP_DOCKER`가 나열되어 있고 활성화되어 있는지 확인합니다.

![Zed 에이전트 설정의 MCP_DOCKER](../../../../../docker/desktop/features/mcp-catalog-and-toolkit/images/zed-agent-settings.avif)

설치한 MCP 서버 중 하나를 호출하는 프롬프트를 제출하여 연결을 테스트합니다.

```plaintext
Use the GitHub MCP server to show me my open pull requests
```

### Mistral Vibe

Mistral Vibe는 `~/.vibe/config.toml`에 있는 TOML 구성 파일을 사용합니다. `[[mcp_servers]]` 섹션에 MCP Toolkit을 stdio MCP 서버로 추가합니다.

=== "Linux"

    ```toml
    [[mcp_servers]]
    name = "MCP_DOCKER"
    transport = "stdio"
    command = ["docker"]
    args = ["mcp", "gateway", "run", "--profile", "my_profile"]
    startup_timeout_sec = 60
    disabled = false
    ```

=== "macOS"

    ```toml
    [[mcp_servers]]
    name = "MCP_DOCKER"
    transport = "stdio"
    command = ["docker"]
    args = ["mcp", "gateway", "run", "--profile", "my_profile"]
    startup_timeout_sec = 60
    disabled = false
    ```

=== "Windows"

    Windows에서는 Docker 설치 경로(`C:\Program Files\Docker\...`)에 공백이 포함됩니다. `docker.exe`의 전체 경로와 함께 `command`에 목록을 사용하고, MCP Python SDK가 기본적으로 상속하지 않는 `PROGRAMFILES`와 `PROGRAMDATA` 환경 변수를 추가하세요.

    ```toml
    [[mcp_servers]]
    name = "MCP_DOCKER"
    transport = "stdio"
    command = ["C:/Program Files/Docker/Docker/resources/bin/docker.exe"]
    args = ["mcp", "gateway", "run", "--profile", "my_profile"]
    env = { PROGRAMFILES = "C:\\Program Files", PROGRAMDATA = "C:\\ProgramData" }
    startup_timeout_sec = 60
    disabled = false
    ```

Docker MCP Gateway가 시작되는 데 약 15~25초가 걸리므로 `startup_timeout_sec = 60`을 권장합니다. 기본 타임아웃은 10초이며, 게이트웨이가 초기화되기에 충분하지 않습니다.

Vibe를 다시 시작합니다. Vibe CLI 세션에서 `/mcp`를 실행하여 활성 MCP 서버를 확인합니다. `MCP_DOCKER` 서버가 목록에 나타나야 합니다.

```console
$ vibe
> /mcp
```

설치한 MCP 서버 중 하나를 호출하는 프롬프트를 제출하여 연결을 테스트합니다.

```console
$ vibe "Use the GitHub MCP server to show me my open pull requests"
```

## 더 읽을거리

- [MCP 프로필](profiles.md)
- [MCP Toolkit](toolkit.md)
- [MCP Catalog](catalog.md)
- [MCP Gateway](mcp-gateway.md)
