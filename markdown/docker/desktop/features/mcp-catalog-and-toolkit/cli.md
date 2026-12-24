<!-- 원문: https://docs.docker.com/ai/mcp-catalog-and-toolkit/cli/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# CLI에서 MCP Toolkit 사용하기

**제공 상태:** 베타

`docker mcp` 명령을 사용하면 터미널에서 MCP 프로필, 서버, OAuth 자격 증명, 카탈로그를 관리할 수 있습니다. 스크립팅, 자동화, 헤드리스 환경에는 CLI를 사용하세요.

## 프로필

### 프로필 만들기

```console
$ docker mcp profile create --name <profile-id>
```

프로필 ID는 이후 명령에서 프로필을 참조하는 데 사용됩니다.

```console
$ docker mcp profile create --name web-dev
```

### 프로필 목록 표시하기

```console
$ docker mcp profile list
```

### 프로필 보기

```console
$ docker mcp profile show <profile-id>
```

### 프로필 제거하기

```console
$ docker mcp profile remove <profile-id>
```

!!! caution "Caution"

    프로필을 제거하면 해당 프로필의 모든 서버 구성과 설정이 삭제됩니다. 이 작업은 되돌릴 수 없습니다.

## 서버

### 카탈로그 둘러보기

사용 가능한 서버와 ID 목록을 표시합니다.

```console
$ docker mcp catalog server ls mcp/docker-mcp-catalog
```

출력에는 각 서버가 이름별로 나열됩니다. 이름(예: `playwright` 또는 `github-official`)은 `catalog://` URI에서 사용하는 서버 ID입니다.

Docker Desktop에서 서버 ID를 찾으려면 **MCP Toolkit** > **Catalog**를 열고 서버를 선택한 다음 **Server ID** 필드를 확인하세요.

### 프로필에 서버 추가하기

서버는 URI로 참조합니다. URI 형식은 서버의 출처에 따라 다릅니다.

| 형식                                | 출처                     |
| ------------------------------------- | -------------------------- |
| `catalog://<catalog-ref>/<server-id>` | OCI 카탈로그             |
| `docker://<image>:<tag>`              | Docker 이미지             |
| `https://<url>/v0/servers/<uuid>`     | MCP 커뮤니티 레지스트리 |
| `file://<path>`                       | 로컬 YAML 또는 JSON 파일  |

가장 일반적인 형식은 `catalog://`입니다. 여기서 `<catalog-ref>`는 Docker Desktop 또는 `catalog server ls` 출력에 표시되는 **Catalog** 필드에 해당하고, `<server-id>`는 **Server ID** 필드에 해당합니다.

```console
$ docker mcp profile server add <profile-id> \
  --server catalog://<catalog-ref>/<server-id>
```

하나의 명령으로 여러 서버를 추가합니다.

```console
$ docker mcp profile server add web-dev \
  --server catalog://mcp/docker-mcp-catalog/github-official \
  --server catalog://mcp/docker-mcp-catalog/playwright
```

로컬 YAML 파일에 정의된 서버를 추가하려면 다음과 같이 합니다.

```console
$ docker mcp profile server add my-profile \
  --server file://./my-server.yaml
```

YAML 파일은 서버 이미지와 구성을 정의합니다.

```yaml
name: my-server
title: My Server
type: server
image: myimage:latest
description: Description of the server
```

서버에 OAuth 인증이 필요하면 추가한 후 Docker Desktop에서 권한을 부여하세요. [OAuth 인증](toolkit.md#oauth-authentication)을 참고하세요.

### 서버 목록 표시하기

모든 프로필의 서버를 모두 나열합니다.

```console
$ docker mcp profile server ls
```

프로필로 필터링합니다.

```console
$ docker mcp profile server ls --filter profile=web-dev
```

### 서버 제거하기

```console
$ docker mcp profile server remove <profile-id> --name <server-name>
```

여러 서버를 한 번에 제거합니다.

```console
$ docker mcp profile server remove web-dev \
  --name github-official \
  --name playwright
```

### 서버 설정 구성하기

프로필에 있는 서버의 구성 값을 설정하고 조회합니다.

```console
$ docker mcp profile config <profile-id> --set <server-id>.<key>=<value>
$ docker mcp profile config <profile-id> --get-all
$ docker mcp profile config <profile-id> --del <server-id>.<key>
```

서버 구성 키와 예상 값은 각 서버가 정의합니다. 서버의 문서나 Docker Desktop의 **MCP Toolkit** > **Catalog** > **Configuration**에 있는 해당 항목을 확인하세요.

## 게이트웨이

특정 프로필로 MCP Gateway를 실행합니다.

```console
$ docker mcp gateway run --profile <profile-id>
```

기본 프로필을 사용하려면 `--profile`을 생략합니다.

### 클라이언트 수동으로 연결하기

Docker Desktop에 나열되지 않은 클라이언트를 연결하려면 `stdio`를 통해 게이트웨이를 실행하도록 구성하세요. 예를 들어 JSON 기반 클라이언트 구성에서는 다음과 같습니다.

```json
{
  "servers": {
    "MCP_DOCKER": {
      "command": "docker",
      "args": ["mcp", "gateway", "run", "--profile", "web-dev"],
      "type": "stdio"
    }
  }
}
```

Claude Desktop의 경우 형식은 다음과 같습니다.

```json
{
  "mcpServers": {
    "MCP_DOCKER": {
      "command": "docker",
      "args": ["mcp", "gateway", "run", "--profile", "web-dev"]
    }
  }
}
```

### 이름으로 지정한 클라이언트 연결하기

지원되는 클라이언트를 프로필에 연결합니다.

```console
$ docker mcp client connect <client> --profile <profile-id>
```

예를 들어 VS Code를 프로젝트별 프로필에 연결하려면 다음과 같이 합니다.

```console
$ docker mcp client connect vscode --profile my-project
```

이 명령은 현재 디렉터리에 `.vscode/mcp.json` 파일을 만듭니다. 이 파일은 사용자별 파일이므로 `.gitignore`에 추가하세요.

```console
$ echo ".vscode/mcp.json" >> .gitignore
```

## 프로필 공유하기

OCI 레지스트리나 버전 관리를 사용하여 팀과 프로필을 공유하세요.

### OCI 레지스트리로 공유하기

프로필은 OCI 호환 레지스트리를 통해 OCI 아티팩트로 공유됩니다. 보안상의 이유로 자격 증명은 포함되지 않습니다. 팀원은 풀한 후 인증 자격 증명을 별도로 구성합니다.

`web-dev`라는 기존 프로필을 OCI 레지스트리에 푸시하려면 다음과 같이 합니다.

```console
$ docker mcp profile push web-dev registry.example.com/profiles/web-dev:v1
```

같은 프로필을 풀하려면 다음과 같이 합니다.

```console
$ docker mcp profile pull registry.example.com/profiles/team-standard:latest
```

### 버전 관리로 공유하기

프로젝트별 프로필의 경우 `export`와 `import` 명령을 사용하여 코드와 함께 프로필을 버전 관리에 저장할 수 있습니다. 팀원은 파일을 가져와 동일한 구성을 얻을 수 있습니다.

프로필을 프로젝트 디렉터리로 내보내려면 다음과 같이 합니다.

```console
$ mkdir -p .docker
$ docker mcp profile export web-dev .docker/mcp-profile.json
```

저장소를 클론한 팀원은 프로필을 가져올 수 있습니다.

```console
$ docker mcp profile import .docker/mcp-profile.json
```

이 명령은 파일에 정의된 서버와 구성으로 프로필을 만듭니다. 인증 자격 증명이 필요하면 별도로 구성해야 합니다.

## 사용자 지정 카탈로그

사용자 지정 카탈로그를 사용하면 팀이나 조직에 맞게 선별된 서버 모음을 구성할 수 있습니다. 사용자 지정 카탈로그의 개요와 사용 시기는 [사용자 지정 카탈로그](catalog.md#custom-catalogs)를 참고하세요.

카탈로그는 OCI 참조로 참조합니다(예: `registry.example.com/mcp/my-catalog:latest`). 카탈로그 안의 서버는 [프로필에 서버를 추가할 때](#add-servers-to-a-profile)와 동일한 URI 스킴을 사용합니다.

### Docker 카탈로그 사용자 지정하기

Docker 카탈로그를 기반으로 삼아 조직의 필요에 맞게 서버를 추가하거나 제거합니다. 먼저 카탈로그를 복사합니다.

```console
$ docker mcp catalog tag mcp/docker-mcp-catalog \
  registry.example.com/mcp/company-tools:latest
```

카탈로그에 포함된 서버를 나열합니다.

```console
$ docker mcp catalog server ls registry.example.com/mcp/company-tools:latest
```

조직에서 승인하지 않은 서버를 제거합니다.

```console
$ docker mcp catalog server remove \
  registry.example.com/mcp/company-tools:latest \
  --name <server-name>
```

Docker 이미지로 패키징한 자체 비공개 서버를 추가합니다.

```console
$ docker mcp catalog server add registry.example.com/mcp/company-tools:latest \
  --server docker://registry.example.com/mcp/internal-api:latest \
  --server docker://registry.example.com/mcp/data-pipeline:latest
```

준비가 되면 푸시합니다.

```console
$ docker mcp catalog push registry.example.com/mcp/company-tools:latest
```

### 처음부터 카탈로그 빌드하기

선택한 것만 정확히 포함하려면 처음부터 카탈로그를 만드세요. Docker 카탈로그의 서버, 자체 비공개 이미지 또는 둘 다 포함할 수 있습니다.

카탈로그를 만들고 포함할 서버를 지정합니다.

```console
$ docker mcp catalog create registry.example.com/mcp/data-tools:latest \
  --title "Data Analysis Tools" \
  --server catalog://mcp/docker-mcp-catalog/sequentialthinking \
  --server catalog://mcp/docker-mcp-catalog/brave \
  --server docker://registry.example.com/mcp/analytics:latest
```

결과를 확인합니다.

```console
$ docker mcp catalog show registry.example.com/mcp/data-tools:latest
```

배포하려면 푸시합니다.

```console
$ docker mcp catalog push registry.example.com/mcp/data-tools:latest
```

### 카탈로그 배포하기

팀원이 가져올 수 있도록 카탈로그를 푸시합니다.

```console
$ docker mcp catalog push <oci-reference>
```

팀원은 CLI를 사용하여 카탈로그를 풀할 수 있습니다.

```console
$ docker mcp catalog pull <oci-reference>
```

또는 Docker Desktop을 사용하여 가져올 수도 있습니다. **MCP Toolkit** > **Catalog** > **Import catalog**를 선택하고 OCI 참조를 입력하세요.

### 게이트웨이에서 사용자 지정 카탈로그 사용하기

기본 Docker 카탈로그 대신 사용자 지정 카탈로그로 게이트웨이를 실행합니다.

```console
$ docker mcp gateway run --catalog <oci-reference>
```

에이전트가 대화 중에 서버를 찾아 추가하는 [Dynamic MCP](dynamic-mcp.md)의 경우, 이렇게 하면 에이전트가 찾을 수 있는 대상이 선별된 집합으로 제한됩니다.

프로필을 사용하지 않고 카탈로그의 특정 서버를 활성화하려면 다음과 같이 합니다.

```console
$ docker mcp gateway run --catalog <oci-reference> \
  --servers <name1> --servers <name2>
```

## 더 읽을거리

- [MCP Toolkit 시작하기](get-started.md)
- [MCP 프로필](profiles.md)
- [MCP Catalog](catalog.md)
- [MCP Gateway](mcp-gateway.md)
