<!-- 원문: https://docs.docker.com/docker-hub/mcp-server/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Hub MCP 서버

Docker Hub MCP 서버는 Docker Hub API와 연동해 풍부한 이미지 메타데이터를 LLM이 이용할 수 있게 하는 Model Context Protocol(MCP) 서버로, 지능적인 콘텐츠 탐색과 저장소 관리를 가능하게 합니다.

MCP 개념과 MCP 서버의 동작 방식에 대한 자세한 내용은 [Docker MCP Catalog 및 Toolkit](https://docs.docker.com/ai/mcp-catalog-and-toolkit/) 개요 페이지를 참고하세요.

## 주요 기능

- 고급 LLM 컨텍스트: Docker의 MCP 서버는 Docker Hub 이미지에 대한 상세하고 구조화된 컨텍스트를 LLM에 제공해, 개발자가 베이스 이미지를 선택하든 CI/CD 워크플로를 자동화하든 더 똑똑하고 관련성 높은 추천을 받을 수 있게 합니다.
- 자연어 이미지 탐색: 개발자는 태그나 저장소 이름을 기억할 필요 없이 자연어를 사용해 적합한 컨테이너 이미지를 찾을 수 있습니다. 필요한 것을 설명하기만 하면 Docker Hub가 의도에 맞는 이미지를 반환합니다.
- 간소화된 저장소 관리: Hub MCP 서버를 사용하면 에이전트가 자연어로 이미지 세부 정보를 가져오고, 통계를 보고, 콘텐츠를 검색하고, 주요 작업을 빠르고 쉽게 수행하면서 저장소를 관리할 수 있습니다.

## Docker Hub MCP 서버 설치하기

1. Docker Desktop에서 **MCP Toolkit**을 선택하고 **Profiles** 탭을 선택한 다음, **Create profile**을 선택해 새 프로필을 만들거나 사용할 기존 프로필을 선택합니다.
2. **Catalog** 탭을 선택하고 **Docker Hub**를 검색한 다음 **Add to**를 선택해 프로필에 추가합니다.
3. **Profiles** 탭을 선택하고 Docker Hub를 추가한 프로필을 선택한 다음, Docker Hub MCP 서버의 구성 아이콘을 선택합니다. Docker Hub 사용자 이름과 개인 액세스 토큰(PAT)을 입력합니다.
4. 같은 프로필의 **Clients** 섹션에서 이미 연결된 클라이언트가 있으면 자동으로 연결됩니다. 그렇지 않으면 더하기 아이콘을 선택해 클라이언트를 추가합니다.

프로필을 설정하고 클라이언트를 연결하는 방법에 대한 자세한 내용은 [Docker MCP Toolkit 시작하기](https://docs.docker.com/ai/mcp-catalog-and-toolkit/get-started/)를 참고하세요.

## Claude Desktop을 클라이언트로 사용하기

1. `claude_desktop_config.json`에 Docker Hub MCP 서버 구성을 추가합니다.

    === "For public repositories only"

        ```json
        {
          "mcpServers": {
            "docker-hub": {
              "command": "node",
              "args": ["/FULL/PATH/TO/YOUR/docker-hub-mcp-server/dist/index.js", "--transport=stdio"]
            }
          }
        }
        ```

        각 항목의 의미는 다음과 같습니다.

        - `/FULL/PATH/TO/YOUR/docker-hub-mcp-server`는 저장소를 복제한 위치의 전체 경로입니다.

    === "For authenticated access"

        ```json
        {
          "mcpServers": {
            "docker-hub": {
              "command": "node",
              "args": ["/FULL/PATH/TO/YOUR/docker-hub-mcp-server/dist/index.js", "--transport=stdio", "--username=YOUR_DOCKER_HUB_USERNAME"],
              "env": {
                "HUB_PAT_TOKEN": "YOUR_DOCKER_HUB_PERSONAL_ACCESS_TOKEN"
              }
            }
          }
        }
        ```

        각 항목의 의미는 다음과 같습니다.

        - `YOUR_DOCKER_HUB_USERNAME`은 Docker Hub 사용자 이름입니다.
        - `YOUR_DOCKER_HUB_PERSONAL_ACCESS_TOKEN`은 Docker Hub 개인 액세스 토큰입니다.
        - `/FULL/PATH/TO/YOUR/docker-hub-mcp-server`는 저장소를 복제한 위치의 전체 경로입니다.

1. 구성 파일을 저장하고 변경 사항이 적용되도록 Claude Desktop을 완전히 다시 시작합니다.

## Visual Studio Code에서 사용하기

1. Visual Studio Code의 User Settings(JSON) 파일에 Docker Hub MCP 서버 구성을 추가합니다. `Command Palette`를 열고 `Preferences: Open User Settings (JSON)`을 입력하면 됩니다.

    === "For public repositories only"

        ```json
        {
          "mcpServers": {
            "docker-hub": {
              "command": "node",
              "args": ["/FULL/PATH/TO/YOUR/docker-hub-mcp-server/dist/index.js", "--transport=stdio"]
            }
          }
        }
        ```

        각 항목의 의미는 다음과 같습니다.

        - `/FULL/PATH/TO/YOUR/docker-hub-mcp-server`는 저장소를 복제한 위치의 전체 경로입니다.

    === "For authenticated access"

        ```json
        {
          "mcpServers": {
            "docker-hub": {
              "command": "node",
              "args": ["/FULL/PATH/TO/YOUR/docker-hub-mcp-server/dist/index.js", "--transport=stdio"],
              "env": {
                "HUB_USERNAME": "YOUR_DOCKER_HUB_USERNAME",
                "HUB_PAT_TOKEN": "YOUR_DOCKER_HUB_PERSONAL_ACCESS_TOKEN"
              }
            }
          }
        }
        ```

        각 항목의 의미는 다음과 같습니다.

        - `YOUR_DOCKER_HUB_USERNAME`은 Docker Hub 사용자 이름입니다.
        - `YOUR_DOCKER_HUB_PERSONAL_ACCESS_TOKEN`은 Docker Hub 개인 액세스 토큰입니다.
        - `/FULL/PATH/TO/YOUR/docker-hub-mcp-server`는 저장소를 복제한 위치의 전체 경로입니다.

1. `Command Palette`를 열고 `MCP: List Servers`를 입력합니다.
1. `docker-hub`를 선택하고 `Start Server`를 선택합니다.

## 다른 클라이언트 사용하기

Docker Hub MCP 서버를 자신의 개발 환경에 통합하려면 [`hub-mcp` GitHub 저장소](https://github.com/docker/hub-mcp)의 소스 코드와 설치 안내를 참고하세요.

## 사용 예

이 절에서는 Docker Hub 도구를 사용하는 일반적인 작업의 과제 중심 예를 제공합니다.

### 이미지 찾기

```console
# Search for official images
$ docker ai "Search for official nginx images on Docker Hub"

# Search for lightweight images to reduce deployment size and improve performance
$ docker ai "Search for minimal Node.js images with small footprint"

# Get the most recent tag of a base image
$ docker ai "Show me the latest tag details for go"

# Find a production-ready database with enterprise features and reliability
$ docker ai "Search for production ready database images"

# Compare Ubuntu versions to choose the right one for my project
$ docker ai "Help me find the right Ubuntu version for my project"
```

### 저장소 관리

```console
# Create a repository
$ docker ai "Create a repository in my namespace"

# List all repositories in my namespace
$ docker ai "List all repositories in my namespace"

# Find the largest repository in my namespace
$ docker ai "Which of my repositories takes up the most space?"

# Find repositories that haven't been updated recently
$ docker ai "Which of my repositories haven't had any pushes in the last 60 days?"

# Find which repositories are currently active and being used
$ docker ai "Show me my most recently updated repositories"

# Get details about a repository
$ docker ai "Show me information about my '<repository-name>' repository"
```

### 이미지 풀/푸시

```console
# Pull latest PostgreSQL version
$ docker ai "Pull the latest postgres image"

# Push image to your Docker Hub repository
$ docker ai "Push my <image-name> to my <repository-name> repository"
```

### 태그 관리

```console
# List all tags for a repository
$ $ docker ai "Show me all tags for my '<repository-name>' repository"

# Find the most recently pushed tag
$ docker ai "What's the most recent tag pushed to my '<repository-name>' repository?"

# List tags with architecture filtering
$ docker ai "List tags for in the '<repository-name>' repository that support amd64 architecture"

# Get detailed information about a specific tag
$ docker ai "Show me details about the '<tag-name>' tag in the '<repository-name>' repository"

# Check if a specific tag exists
$ docker ai "Check if version 'v1.2.0' exists for my 'my-web-app' repository"
```

### Docker Hardened Images

```console
# List available hardened images
$ docker ai "What is the most secure image I can use to run a node.js application?"

# Convert Dockerfile to use a hardened image
$ docker ai "Can you help me update my Dockerfile to use a docker hardened image instead of the current one"
```

!!! note "Note"

    Docker Hardened Images에 접근하려면 구독이 필요합니다. Docker Hardened Images를 사용하는 데 관심이 있다면 [Docker Hardened Images](https://www.docker.com/products/hardened-images/)를 방문하세요.

## 레퍼런스

이 절에서는 Docker Hub MCP 서버에서 찾을 수 있는 도구의 전체 목록을 제공합니다.

### Docker Hub MCP 서버 도구

Docker 저장소와 상호 작용하고 Docker Hub에서 콘텐츠를 탐색하는 도구입니다.

| 이름 | 설명 |
|------|-------------|
| `check-repository` | 저장소를 확인합니다 |
| `check-repository-tag` | 저장소 태그를 확인합니다 |
| `check-repository-tags` | 저장소의 여러 태그를 확인합니다 |
| `create-repository` | 새 저장소를 만듭니다 |
| `docker-hardened-images` | 지정된 네임스페이스에서 사용할 수 있는 [Docker Hardened Images](https://www.docker.com/products/hardened-images/)를 나열합니다 |
| `get-namespaces` | 사용자의 조직/네임스페이스를 가져옵니다 |
| `get-repository-dockerfile` | 저장소의 Dockerfile을 가져옵니다 |
| `get-repository-info` | 저장소 정보를 가져옵니다 |
| `list-repositories-by-namespace` | 네임스페이스 아래의 저장소를 나열합니다 |
| `list-repository-tags` | 저장소 태그를 나열합니다 |
| `read-repository-tag` | 저장소 태그를 읽습니다 |
| `search` | Docker Hub의 콘텐츠를 검색합니다 |
| `set-repository-dockerfile` | 저장소의 Dockerfile을 설정합니다 |
| `update-repository-info` | 저장소 정보를 업데이트합니다 |
