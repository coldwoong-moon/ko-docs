<!-- 원문: https://docs.docker.com/ai/mcp-catalog-and-toolkit/mcp-gateway/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# MCP Gateway

!!! note "Note"

    Docker AI Governance의 일부인 MCP Gateway는 초대받은 사용자만 사용할 수 있는 기능입니다. 자세한 내용은 [Docker 영업팀에 문의](https://www.docker.com/pricing/contact-sales/)하세요.

MCP Gateway는 Model Context Protocol(MCP) 서버를 오케스트레이션하기 위한 Docker의 오픈 소스 솔루션입니다. 클라이언트와 서버 사이에서 중앙 집중식 프록시 역할을 하며 구성, 자격 증명, 접근 제어를 관리합니다.

MCP Gateway 없이 MCP 서버를 사용하면 AI 애플리케이션마다 개별적으로 구성해야 합니다. MCP Gateway를 사용하면 애플리케이션이 Gateway에 연결하도록 구성합니다. 그러면 Gateway가 [프로필](profiles.md)에 있는 모든 서버의 수명 주기, 라우팅, 인증을 처리합니다.

MCP Toolkit이 활성화된 Docker Desktop을 사용하면 Gateway가 백그라운드에서 자동으로 실행됩니다. 직접 시작하거나 구성할 필요가 없습니다. 이 문서는 Gateway의 작동 방식을 이해하거나 고급 사용 사례를 위해 직접 실행하려는 사용자를 위한 것입니다.

## 동작 방식

MCP Gateway는 권한, 네트워크 접근, 리소스 사용이 제한된 격리된 Docker 컨테이너에서 MCP 서버를 실행합니다. AI 도구 활동에 대한 완전한 가시성과 거버넌스를 보장하기 위해 내장 로깅 및 호출 추적 기능을 포함합니다.

MCP Gateway는 서버의 전체 수명 주기를 관리합니다. AI 애플리케이션이 도구를 사용해야 하면 Gateway에 요청을 보냅니다. Gateway는 해당 도구를 처리하는 서버를 식별하고, 서버가 아직 실행 중이 아니면 Docker 컨테이너로 시작합니다. 그런 다음 Gateway는 필요한 자격 증명을 주입하고, 보안 제한을 적용하고, 요청을 서버로 전달합니다. 서버는 요청을 처리하고 결과를 Gateway를 통해 AI 애플리케이션에 반환합니다.

MCP Gateway는 근본적인 문제를 해결합니다. MCP 서버는 어딘가에서 실행되어야 하는 프로그램일 뿐입니다. 머신에서 직접 실행하면 설치, 의존성, 업데이트, 보안 위험을 직접 다루어야 합니다. Gateway가 관리하는 컨테이너로 실행하면 격리, 일관된 환경, 중앙 집중식 제어를 얻을 수 있습니다.

Gateway는 프로필과 함께 작동하여 사용할 수 있는 서버를 결정합니다. Gateway를 실행할 때 `--profile` 플래그로 사용할 프로필을 지정하여 클라이언트에 제공할 서버를 결정합니다.

## 사용법

MCP Gateway를 사용하려면 MCP Toolkit이 활성화된 Docker Desktop이 필요합니다. Docker Desktop 인터페이스에서 서버를 활성화하고 구성하려면 [MCP Toolkit 가이드](toolkit.md)를 따르고, 터미널 기반 워크플로는 [CLI에서 MCP Toolkit 사용하기](cli.md)를 참고하세요.

### MCP Gateway 수동으로 설치하기

Docker Desktop 없이 Docker Engine을 사용하는 경우, MCP Gateway를 실행하려면 먼저 별도로 다운로드하여 설치해야 합니다.

1. [GitHub 릴리스 페이지](https://github.com/docker/mcp-gateway/releases/latest)에서 최신 바이너리를 다운로드합니다.

2. 바이너리를 OS에 맞는 대상 위치로 이동하거나 심볼릭 링크를 만듭니다.

    | OS      | 바이너리 대상 위치                  |
    | ------- | ----------------------------------- |
    | Linux   | `~/.docker/cli-plugins/docker-mcp`  |
    | macOS   | `~/.docker/cli-plugins/docker-mcp`  |
    | Windows | `%USERPROFILE%\.docker\cli-plugins` |

3. 바이너리를 실행 가능하게 만듭니다.

    ```bash
    $ chmod +x ~/.docker/cli-plugins/docker-mcp
    ```

이제 `docker mcp` 명령을 사용할 수 있습니다.

```bash
docker mcp --help
```

## 추가 정보

MCP Gateway의 작동 방식과 사용 가능한 사용자 지정 옵션에 대한 자세한 내용은 [GitHub](https://github.com/docker/mcp-gateway)의 전체 문서를 참고하세요.
