<!-- 원문: https://docs.docker.com/ai/mcp-catalog-and-toolkit/toolkit/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker MCP Toolkit

**제공 상태:** 베타

!!! important "Important"

    MCP Toolkit은 클래식 UI에서만 사용할 수 있습니다.

Docker MCP Toolkit은 Docker Desktop에 통합된 관리 인터페이스로, 컨테이너화된 MCP 서버를 프로필에서 설정, 관리, 실행하고 AI 에이전트에 연결할 수 있게 합니다. 안전한 기본값, 간편한 설정, 성장하는 LLM 기반 클라이언트 생태계에 대한 지원을 제공하여 도구 사용의 번거로움을 없앱니다. MCP 도구를 찾아 로컬에서 실행하기까지 가장 빠른 방법입니다.

## 주요 기능

- 여러 LLM과의 호환성: Claude, Cursor 및 기타 MCP 클라이언트에서 작동합니다.
- 통합된 도구 검색: Docker Desktop에서 직접 Docker MCP Catalog의 MCP 서버를 둘러보고 실행합니다.
- 수동 설정 불필요: 의존성 관리, 런타임 구성, 설정이 필요하지 않습니다.
- 프로필 기반 정리: 서로 다른 프로젝트나 환경에 맞게 별도의 서버 모음을 만듭니다.
- MCP 서버를 프로필로 정리하고, 클라이언트가 각 프로필의 서버에 접근하는 게이트웨이 역할을 합니다.

!!! tip "Tip"

    MCP Toolkit에는 [Dynamic MCP](dynamic-mcp.md)가 포함되어 있어, AI 에이전트가 대화 중에 수동 구성 없이 필요에 따라 MCP 서버를 찾고, 추가하고, 조합할 수 있습니다. 게이트웨이에 연결하면 에이전트가 카탈로그를 검색하고 필요할 때 도구를 추가할 수 있습니다.

## MCP Toolkit의 작동 방식

MCP에는 MCP 클라이언트와 MCP 서버라는 두 가지 핵심 개념이 있습니다.

- MCP 클라이언트는 일반적으로 Claude Desktop 앱과 같은 LLM 기반 애플리케이션에 내장됩니다. 클라이언트는 리소스나 작업을 요청합니다.
- MCP 서버는 요청된 작업을 수행하기 위해 클라이언트가 시작하며, 필요한 도구, 언어 또는 프로세스를 사용합니다.

Docker는 MCP 서버를 포함한 애플리케이션의 개발, 패키징, 배포를 표준화합니다. Docker는 MCP 서버를 컨테이너로 패키징하여 격리 및 환경 차이와 관련된 문제를 없앱니다. 의존성을 관리하거나 런타임을 구성하지 않고도 컨테이너를 직접 실행할 수 있습니다.

MCP 서버에 따라, 서버가 제공하는 도구는 서버와 같은 컨테이너에서 실행되거나 더 나은 격리를 위해 전용 컨테이너에서 실행될 수 있습니다.

MCP Toolkit은 서버를 프로필, 즉 구성을 포함한 서버의 이름이 지정된 모음으로 정리합니다. 이를 통해 서로 다른 프로젝트나 환경에 맞게 서로 다른 서버 설정을 유지할 수 있습니다. 클라이언트를 연결할 때 사용할 프로필을 지정합니다.

## 보안

Docker MCP Toolkit은 수동적 조치와 능동적 조치를 결합하여 공격 표면을 줄이고 안전한 런타임 동작을 보장합니다.

### 수동적 보안

수동적 보안은 MCP 서버 코드를 Docker 이미지로 패키징하는 빌드 시점에 구현되는 조치를 말합니다.

- 이미지 서명 및 증명(attestation): [MCP Catalog](catalog.md)의 `mcp/` 아래에 있는 모든 MCP 서버 이미지는 Docker가 빌드하고, 출처와 무결성을 검증할 수 있도록 디지털 서명합니다. 각 이미지에는 완전한 투명성을 위해 소프트웨어 자재 명세서(SBOM)가 포함됩니다.

### 능동적 보안

능동적 보안은 도구가 호출되기 전후의 런타임에 적용되는 보안 조치로, 리소스와 접근 제한을 통해 강제됩니다.

- CPU 할당: MCP 도구는 자체 컨테이너에서 실행됩니다. 1개의 CPU로 제한되어 컴퓨팅 리소스의 잠재적 오용이 미치는 영향을 줄입니다.

- 메모리 할당: MCP 도구의 컨테이너는 2GB로 제한됩니다.

- 파일 시스템 접근: 기본적으로 MCP 서버는 호스트 파일 시스템에 접근할 수 없습니다. 파일 마운트 권한을 부여할 서버는 사용자가 명시적으로 선택합니다.

- 도구 요청 가로채기: 시크릿과 같은 민감한 정보가 포함된 도구와의 요청은 차단됩니다.

### OAuth 인증

일부 MCP 서버는 GitHub, Notion, Linear와 같은 외부 서비스에 접근하기 위해 인증이 필요합니다. MCP Toolkit은 OAuth 인증을 자동으로 처리합니다. 사용자가 브라우저를 통해 접근 권한을 부여하면 Toolkit이 자격 증명을 안전하게 관리합니다. 서비스마다 API 토큰을 직접 만들거나 인증을 구성할 필요가 없습니다.

#### OAuth로 서버에 권한 부여하기

1. Docker Desktop에서 **MCP Toolkit**으로 이동하고 **Catalog** 탭을 선택합니다.
2. OAuth가 필요한 MCP 서버를 찾아 추가합니다.
3. 서버의 **Configuration** 탭에서 **OAuth** 인증 방법을 선택합니다. 링크를 따라 OAuth 권한 부여를 시작합니다.
4. 브라우저에 해당 서비스의 권한 부여 페이지가 열립니다. 화면의 안내에 따라 인증을 완료합니다.
5. 인증이 완료되면 Docker Desktop으로 돌아갑니다.

**OAuth** 탭에서 권한이 부여된 모든 서비스를 확인할 수 있습니다. 접근 권한을 취소하려면 연결을 해제할 서비스 옆의 **Revoke**를 선택하세요.

## 사용 예

### 예시: Claude Desktop을 클라이언트로 사용하기

Claude Desktop이 설치되어 있고 GitHub MCP 서버와 Puppeteer MCP 서버를 사용하려 한다고 가정해 보겠습니다. Claude Desktop에 서버를 설치할 필요가 없습니다. MCP Toolkit에서 이 두 MCP 서버를 프로필에 추가하고 Claude Desktop을 클라이언트로 연결하면 됩니다.

1. **MCP Toolkit** 메뉴에서 **Catalog** 탭을 선택하고 **Puppeteer** 서버를 찾아 프로필에 추가합니다.
1. **GitHub Official** 서버에 대해서도 반복합니다.
1. **Clients** 탭에서 **Claude Desktop** 옆의 **Connect**를 선택합니다. Claude Desktop이 실행 중이면 다시 시작합니다. 이제 MCP Toolkit의 모든 서버에 접근할 수 있습니다.
1. Claude Desktop에서 Sonnet 3.5 모델을 사용하여 다음 프롬프트를 제출해 테스트합니다.

    ```text
    Take a screenshot of docs.docker.com and then invert the colors
    ```

### 예시: Visual Studio Code를 클라이언트로 사용하기

Visual Studio Code에서 설치된 모든 MCP 서버와 상호 작용할 수 있습니다.

1. MCP Toolkit을 활성화하려면 다음과 같이 합니다.

    === "Enable globally"

        1. Visual Studio Code의 사용자 `mcp.json`에 다음을 삽입합니다.

            ```json
            "mcp": {
             "servers": {
               "MCP_DOCKER": {
                 "command": "docker",
                 "args": [
                   "mcp",
                   "gateway",
                   "run",
                   "--profile",
                   "my_profile"
                 ],
                 "type": "stdio"
               }
             }
            }
            ```

    === "Enable for a given project"

        1. 터미널에서 프로젝트 폴더로 이동합니다.
        1. 다음을 실행합니다.

            ```bash
            docker mcp client connect vscode --profile my_profile
            ```

            !!! note "Note"

                이 명령은 현재 디렉터리에 VSCode를 프로필에 연결하는 `.vscode/mcp.json` 파일을 만듭니다. 이 파일은 사용자별 파일이므로 저장소에 커밋되지 않도록 `.gitignore` 파일에 추가하세요.

                ```console
                echo ".vscode/mcp.json" >> .gitignore
                ```

1. Visual Studio Code에서 새 Chat을 열고 **Agent** 모드를 선택합니다.

    ![Copilot 모드 전환](../../../../../docker/desktop/features/mcp-catalog-and-toolkit/images/copilot-mode.png.webp)

1. 사용 가능한 MCP 도구를 확인할 수도 있습니다.

    ![VSCode에 도구 표시하기](../../../../../docker/desktop/features/mcp-catalog-and-toolkit/images/tools.png.webp)

Agent 모드에 대한 자세한 내용은 [Visual Studio Code 문서](https://code.visualstudio.com/docs/copilot/chat/mcp-servers#_use-mcp-tools-in-agent-mode)를 참고하세요.

## 더 읽을거리

- [CLI에서 MCP Toolkit 사용하기](cli.md)
- [MCP Catalog](catalog.md)
- [MCP Gateway](mcp-gateway.md)
