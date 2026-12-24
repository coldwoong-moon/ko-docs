<!-- 원문: https://docs.docker.com/sandboxes-cli/mcp-gateway/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# CLI로 MCP 도구 사용하기

`sbx`를 사용하여 샌드박스의 에이전트가 사용할 수 있는 [MCP 서버](../sandboxes/mcp-tools.md)를 선택합니다. 로컬 샌드박스에는 CLI로 서버를 등록합니다. 클라우드 샌드박스에는 Docker MCP Catalog의 원격 서버 ID를 사용합니다.

## 사전 요구 사항

- `sbx login`으로 로그인하고 에이전트의 [모델 소스를 선택](start.md)합니다.
- 시작 시 MCP를 구성하는 에이전트 통합을 사용합니다. Claude Code, Codex, Devin, Kiro 또는 OpenCode가 해당합니다.
- 클라우드 샌드박스의 경우 CLI와 웹 콘솔 모두에서 [클라우드 샌드박스 구독](../sandboxes-web/signup.md#activate-cloud-access)이 있는 계정을 사용합니다.

## 빠른 시작

이 예제에서는 새 샌드박스 이름을 사용하세요. Notion을 로컬에서 사용하려면 원격 엔드포인트를 등록합니다. 권한 부여 프롬프트를 따른 다음 등록을 확인합니다.

```console
$ sbx mcp add notion --url https://mcp.notion.com/mcp
$ sbx mcp ls
```

등록된 서버로 샌드박스를 시작합니다. 이 세션에 Docker 추론 크레딧을 사용하려면 아래 명령에 `--kit docker/inference`를 추가합니다.

```console
$ sbx run claude --name mcp-demo --static-mcp notion
```

클라우드 샌드박스의 경우 [원격 Notion 서버](https://hub.docker.com/mcp/server/notion-remote/overview)의 카탈로그 ID를 사용합니다.

```console
$ sbx --cloud run claude --name mcp-demo --static-mcp notion-remote
```

다른 터미널에서 로컬은 `sbx inspect mcp-demo`, 클라우드는 `sbx --cloud mcp ls mcp-demo`로 선택 항목을 확인합니다. 그런 다음 에이전트에게 도구를 사용하도록 요청합니다. 예를 들어 계정으로 읽을 수 있는 Notion 페이지를 찾도록 요청합니다.

## MCP 서버 등록하기

로컬 샌드박스의 경우 `sbx mcp add`는 선택한 이름으로 서버 정의를 호스트에 저장합니다. 서버를 샌드박스에 연결하려면 샌드박스를 생성할 때 [`--static-mcp`](#use-static-mode)로 해당 이름을 전달하거나, 이미 실행 중인 샌드박스에는 [`sbx mcp load`](#add-a-server-to-a-running-sandbox)를 사용합니다.

!!! note "Note"

    Docker Sandboxes MCP 게이트웨이는 Docker Desktop MCP Toolkit과 별개입니다. `sbx mcp`를 사용하는 데 Docker Desktop MCP Toolkit이 필요하지 않으며, MCP Toolkit 서버 설정은 Docker Sandboxes와 공유되지 않습니다.

서버 이름에는 문자, 숫자, 점, 하이픈, 밑줄을 사용할 수 있습니다. `none`이라는 이름은 [MCP 서버 없이 샌드박스를 시작](#start-without-mcp-servers)하는 용도로 예약되어 있습니다.

`--url` 플래그는 여러 종류의 입력을 가리킬 수 있습니다. 실행 위치는 등록하는 대상에 따라 다릅니다.

- 원격 엔드포인트 URL은 실행 중인 MCP 서버를 식별합니다. 서버는 원격에서 실행되고 샌드박스 게이트웨이가 서버에 연결합니다.
- `--local`과 함께 사용하는 메타데이터 URL은 OCI로 패키징된 stdio 서버를 설명하는 레지스트리 항목, `server.json` 또는 `server.yaml`을 반환합니다. `sbx`가 이미지를 확인하고 Docker를 사용하여 호스트에서 실행합니다.
- 명시적 명령은 호스트에서 stdio MCP 서버로 실행됩니다.

OCI로 패키징된 서버와 명시적 `docker` 명령을 사용하려면 호스트에 Docker가 설치되어 실행 중이어야 합니다. 에이전트는 게이트웨이를 통해 서버에 연결합니다.

`--url` 호스트 이름이 사설, 루프백, 링크 로컬 또는 클라우드 메타데이터 주소로 확인되면 `sbx`는 서버를 등록하지만 확인된 주소에 대해 경고합니다. 신뢰하는 URL만 등록하세요. 신뢰할 수 없는 URL에서 매니페스트를 가져오면 내부 서비스나 클라우드 메타데이터가 노출될 수 있으며, DNS 리바인딩으로 인해 호스트 이름이 검사된 후 다른 곳으로 리디렉션될 수 있습니다.

OAuth 메타데이터 검색도 리디렉션 대상을 포함하여 이러한 주소를 발견하면 경고를 표시하고 계속 진행합니다. 신뢰할 수 있는 내부 서버의 경우 `--skip-ssrf-check`를 전달하면 MCP URL 검사와 OAuth 메타데이터 검색 검사를 모두 건너뛰고 경고를 표시하지 않습니다. MCP 호스트, OAuth 제공자, 모든 메타데이터 리디렉션 대상을 신뢰할 때만 이 플래그를 사용하세요.

### 원격 엔드포인트 URL

원격 MCP 엔드포인트의 경우 서버 URL을 전달합니다.

```console
$ sbx mcp add notion --url https://mcp.notion.com/mcp
$ sbx mcp add linear --url https://mcp.linear.app/mcp
```

원격 서버에 대한 요청이 멈추면 [MCP 서버 스트림이 멈추는 경우](troubleshooting.md#mcp-server-streams-stall)를 참고하세요.

#### 사용자 지정 요청 헤더

`--header 'Name: value'`를 사용하면 원격 MCP 엔드포인트에 사용자 지정 HTTP 헤더를 보낼 수 있습니다. 예를 들어 API 키로 인증할 때 사용합니다. 헤더마다 플래그를 반복하되 각 헤더 이름은 한 번씩만 사용합니다.

```console
$ sbx mcp add acme --url https://mcp.acme.com/mcp \
  --header 'Authorization: Bearer ${api-key}' \
  --header 'Accept: application/json, text/event-stream'
$ sbx secret set mcp:acme:api-key
```

예제 URL을 실제 MCP 엔드포인트로 바꾸세요. `sbx secret set` 명령은 API 키를 입력하도록 요청하고 [호스트 자격 증명 저장소](configuration/credentials/local-secret-store.md)에 저장합니다. `${api-key}` 자리 표시자는 등록에 그대로 남습니다. 샌드박스가 연결되면 게이트웨이가 시크릿을 읽고 헤더에 그 값을 대입합니다. 셸이 자리 표시자를 보존하도록 헤더 값을 작은따옴표로 감싸세요. 자리 표시자는 환경 변수가 아니라 저장된 시크릿의 이름을 나타냅니다. `${api-key}`는 셸 환경과 관계없이 `mcp:acme:api-key`를 읽습니다.

각 자리 표시자는 `sbx secret set mcp:<server>:<placeholder>`로 저장합니다. `Authorization` 같은 자격 증명 헤더에는 시크릿 자리 표시자를 사용해야 합니다. 명시적 `Authorization` 헤더는 OAuth 액세스 토큰보다 우선합니다.

시크릿을 저장한 후 서버를 샌드박스에 노출합니다.

```console
$ sbx run claude --name acme-demo --static-mcp acme
```

사용자 지정 헤더를 사용하려면 호스트에서 접근할 수 있는 원격 HTTP 엔드포인트가 필요합니다. `--command`나 `--local`과 함께 사용할 수 없습니다.

#### 헤더 시크릿 관리하기

헤더 시크릿은 호스트의 전역 범위를 사용합니다. `--sandbox` 없이 `sbx secret set mcp:<server>:<placeholder>`로 설정하세요. 헤더 시크릿에는 저장된 값이 필요하며 `--ref`나 `--command` 동적 소스는 지원되지 않습니다. 헤더 템플릿과 시크릿 설정 여부를 확인하려면 `sbx mcp inspect acme`를 실행하세요. 이 명령은 확인된 시크릿 값을 표시하지 않습니다.

시크릿 저장소에는 `mcp:acme:api-key:endpoint`처럼 자동으로 관리되는 `:endpoint` 레코드도 있습니다. 이 메타데이터는 시크릿을 등록된 서버의 URL에 바인딩하여 게이트웨이가 시크릿을 보내기 전에 엔드포인트 변경을 감지할 수 있게 합니다. 이 레코드를 직접 설정할 필요는 없습니다. 서버의 엔드포인트를 변경하면 CLI 안내에 따라 해당 엔드포인트의 시크릿을 다시 설정하세요.

헤더 시크릿을 교체하려면 같은 이름으로 `sbx secret set`을 실행합니다. 헤더 시크릿을 설정, 변경 또는 제거한 후에는 `sbx daemon restart`를 실행하여 기존 게이트웨이에 변경 사항을 적용하세요. 기존 연결은 이전 값을 유지하며, 시크릿이 없어서 건너뛴 서버는 자동으로 재시도되지 않습니다.

`sbx mcp rm`으로 등록을 제거하면 헤더 시크릿은 유지되고 시크릿을 제거하는 명령이 출력됩니다. 예제 시크릿을 제거하려면 다음과 같이 합니다.

```console
$ sbx secret rm mcp:acme:api-key
```

#### 샌드박스 식별 헤더 보내기

어떤 샌드박스가 원격 MCP 서버를 호출하는지 식별하려면 `--sandbox-identity-headers`를 사용하여 해당 서버의 HTTP 엔드포인트를 등록하세요. 이 옵션은 로컬 MCP 게이트웨이가 만드는 연결에 적용됩니다.

```console
$ sbx mcp add <SERVER_NAME> --url https://mcp.example.com/mcp \
  --sandbox-identity-headers
```

`<SERVER_NAME>`과 예제 URL을 서버 이름과 엔드포인트로 바꾸세요. 샌드박스에서 보내는 요청에 게이트웨이는 두 개의 헤더를 보냅니다.

- `X-SBX-Sandbox-ID`에는 샌드박스 ID, 즉 `sbx ls --json`의 `id` 필드가 들어 있습니다.
- `X-SBX-Sandbox-Name`에는 샌드박스 이름이 들어 있습니다.

이러한 헤더는 요청 메타데이터로 취급하고 서버 인증은 별도로 구성하세요. 샌드박스 없이 실행되는 등록 및 검색 프로브는 두 헤더를 모두 생략하므로 서버는 헤더 없는 검색을 지원해야 합니다.

같은 서버 이름으로 `sbx mcp add`를 다시 실행하면 등록이 대체됩니다. 이 옵션을 해제하려면 같은 설정으로 등록을 반복하되 `--sandbox-identity-headers`를 생략하세요. 샌드박스에 서버가 이미 로드되어 있으면 [언로드](#remove-a-server-from-a-running-sandbox)한 다음 [다시 로드](#add-a-server-to-a-running-sandbox)하여 업데이트된 설정을 적용하세요.

### 로컬 stdio 서버

일부 MCP 서버는 원격 HTTP 엔드포인트를 노출하는 대신 stdio로 통신합니다. `sbx`가 호스트에서 MCP 서버를 시작해야 하는 경우 로컬 stdio 서버를 사용하세요. 메타데이터 URL이나 명시적 명령을 제공할 수 있습니다.

#### 레지스트리 또는 매니페스트 메타데이터 사용

MCP 커뮤니티 레지스트리 URL이나 `server.json` 또는 `server.yaml` 문서를 반환하는 URL이 있으면 `--local --url`을 사용합니다. 레지스트리 항목이나 매니페스트는 stdio 전송을 사용하는 OCI 패키지를 설명해야 합니다. `sbx`는 `npm` 같은 OCI가 아닌 패키지 유형을 메타데이터에서 시작하지 않습니다. 이러한 서버를 사용하려면 명시적 명령을 등록하세요.

이 방법은 메타데이터에서 이미지를 확인하고 Docker를 사용하여 호스트에서 시작하므로 호스트에 Docker가 설치되어 실행 중이어야 합니다.

```console
$ sbx mcp add fetch --local \
  --url https://registry.modelcontextprotocol.io/v0/servers/fetch-mcp/versions/latest
```

항목에 OCI stdio 패키지가 게시되어 있지 않으면 `sbx`는 로컬에서 시작하는 대신 등록을 거부합니다.

서버 매니페스트는 MCP 서버 패키지와 시작 방법을 설명합니다. GitHub raw URL, 내부 HTTP 서버 또는 CDN에서 호스팅할 수 있습니다.

```console
$ sbx mcp add opine --local --url https://example.com/mcp/opine/server.yaml
```

#### 명시적 명령 사용

실행 파일과 인수를 이미 알고 있거나 사용자 지정 Docker 플래그가 필요하면 `--command`를 사용합니다. 명령은 `npx` 같은 패키지 실행기나 Docker 컨테이너 명령일 수 있습니다.

```console
$ sbx mcp add playwright --command npx --args @playwright/mcp@latest
$ sbx mcp add local-image-server --command docker \
  --args "run,-i,--rm,your/image"
```

호스트 프로세스의 작업 디렉터리를 설정하려면 `--dir`을 전달합니다. 이 플래그는 `--command`와 함께 사용할 때만 유효합니다.

```console
$ sbx mcp add local-fs --command node --args server.js --dir /srv/data
```

게시된 서버 정의가 있고 `docker run`을 사용자 지정할 필요가 없으면 레지스트리나 매니페스트 메타데이터를 사용하세요. 로컬 개발, 비공개 서버 또는 사용자 지정 컨테이너 플래그에는 `--command`를 사용하세요.

!!! warning "Warning"

    로컬 stdio 서버는 샌드박스 격리 외부의 호스트에서 실행됩니다. 명령이 Docker 컨테이너를 시작하면 해당 컨테이너는 샌드박스 격리가 아닌 호스트 Docker 격리를 사용합니다. 프로세스나 컨테이너는 제공된 호스트 파일, 호스트 네트워크 리소스, 자격 증명에 액세스할 수 있습니다. 신뢰할 수 있는 명령과 이미지를 사용하고, 서버에 필요하지 않은 한 호스트 경로를 마운트하거나 자격 증명을 전달하지 마세요.

### Docker Hardened Image

Docker Hardened Image로 패키징된 MCP 서버의 경우 레지스트리나 매니페스트 URL 대신 `dhi.io` 참조를 전달합니다.

```console
$ sbx mcp add fetch --url dhi.io/fetch-mcp:latest
```

태그나 다이제스트를 사용하세요. 형식은 `dhi.io/<IMAGE>:<TAG>` 또는 `dhi.io/<IMAGE>@sha256:<DIGEST>`입니다. 다른 레지스트리의 이미지에는 서버 매니페스트 URL이나 [명시적 명령](#from-an-explicit-command)을 사용하세요.

## OAuth 기반 서버에 권한 부여하기

등록된 원격 서버에 OAuth가 필요하면 `sbx mcp add`는 기본적으로 권한 부여 흐름을 시작합니다.

```console
$ sbx mcp add notion --url https://mcp.notion.com/mcp
```

`sbx`는 OAuth 토큰을 [로컬 자격 증명 저장소](configuration/credentials/local-secret-store.md)에 저장합니다.

권한을 부여하지 않고 OAuth 기반 서버를 등록하려면 `--skip-auth`를 전달합니다.

```console
$ sbx mcp add notion --url https://mcp.notion.com/mcp --skip-auth
```

### 사전 등록된 OAuth 클라이언트 사용하기

Dynamic Client Registration을 지원하지 않는 원격 OAuth 서버도 등록할 수 있습니다. 서버가 OAuth 메타데이터를 게시하면 서버 제공자에 등록한 클라이언트 ID를 전달합니다.

```console
$ sbx mcp add slack --url https://slack.example.com/mcp \
  --client-id <CLIENT_ID>
```

서버가 OAuth 메타데이터를 게시하지 않으면 클라이언트 ID와 함께 `--oauth-authorization-server`를 전달합니다. 이 플래그는 로컬 파일 경로 또는 RFC 8414 권한 부여 서버 메타데이터 문서의 HTTP나 HTTPS URL을 받습니다. 문서에는 `authorization_endpoint`와 `token_endpoint`가 정의되어 있어야 합니다.

```console
$ sbx mcp add serverx --url https://mcp.serverx.example/mcp \
  --oauth-authorization-server ./serverx-authorization-server.json \
  --client-id <CLIENT_ID>
```

이러한 플래그는 `--url`과 함께 사용할 때만 유효합니다.

기밀 OAuth 클라이언트의 경우 서버를 등록하기 전에 클라이언트 시크릿을 저장합니다. `--client-secret` 플래그는 없습니다.

```console
$ sbx secret set mcp:slack:client_secret
$ sbx mcp add slack --url https://slack.example.com/mcp \
  --client-id <CLIENT_ID>
```

클라이언트 시크릿은 호스트 자격 증명 저장소에 유지되며 MCP 등록에는 기록되지 않습니다. 서버에 기밀 클라이언트가 필요한데 저장된 시크릿이 없으면 등록은 성공하지만 권한 부여는 건너뜁니다. 시크릿을 저장한 다음 `sbx mcp auth <server>`를 실행하세요.

#### OAuth 클라이언트 변경하기

다른 클라이언트 ID, 발급자 또는 토큰 엔드포인트로 서버 이름을 다시 등록하면 `sbx`는 이전 클라이언트에 바인딩된 시크릿의 사용을 거부합니다. 등록이 의도한 클라이언트와 제공자를 가리키는지 확인한 후 해당 클라이언트의 시크릿을 저장하고, 이전 바인딩을 지우고, 권한을 부여합니다.

```console
$ sbx secret set mcp:slack:client_secret
$ sbx secret rm mcp:slack:client_secret:identity
$ sbx mcp auth slack
```

시크릿을 설정하는 것만으로는 이전 바인딩이 지워지지 않습니다. `:identity` 레코드는 저장된 시크릿을 OAuth 클라이언트에 바인딩하는 메타데이터입니다. 권한을 부여하면 새 클라이언트의 바인딩이 기록됩니다.

레거시 이름 `mcp:<server>.client_secret`으로 저장된 시크릿은 `mcp:<server>:client_secret`을 사용하여 다시 설정하세요.

### OAuth 범위 설정하기

반복할 수 있는 `--scope` 플래그를 사용하여 권한 부여 중에 요청할 기본 범위를 기록합니다.

```console
$ sbx mcp add serverx --url https://mcp.serverx.example/mcp \
  --scope read --scope write
```

`sbx mcp auth` 명령에 `--scope`를 사용하면 한 번의 권한 부여에 한해 기록된 기본값을 재정의할 수 있습니다.

```console
$ sbx mcp auth serverx --scope read
```

`--no-scope`를 전달하지 않으면 `sbx`는 다음 순서에서 처음으로 사용할 수 있는 범위 집합을 요청합니다.

1. `sbx mcp auth --scope`에 전달된 범위
2. `sbx mcp add --scope`로 기록된 기본 범위
3. 보호된 리소스가 필요하다고 명시한 범위
4. `openid`, `email`, `profile`, `offline_access` 중 권한 부여 서버가 공지하는 범위

이 중 어느 것도 범위 집합을 제공하지 않으면 `sbx`는 OAuth `scope` 매개변수를 생략하여 권한 부여 서버가 기본 권한을 적용하게 합니다. 공지된 다른 범위는 이 대체 동작에 포함되지 않습니다.

`sbx`가 기록된 기본값이나 리소스에 필요한 범위를 사용할 때, 권한 부여 서버가 `offline_access`를 공지하면 이것도 함께 요청합니다. 그러면 서버가 새로 고침 토큰을 발급할 수 있으므로 액세스 토큰이 만료될 때 다시 권한을 부여할 필요가 없습니다. `sbx mcp auth --scope`에 전달된 범위는 `offline_access` 없이 지정한 그대로 요청됩니다. 새로 고침 토큰 없이 발급된 기존 자격 증명은 업그레이드되지 않습니다. 새 권한을 요청하려면 `sbx mcp auth`를 다시 실행하세요.

저장된 기본값을 변경하지 않고 한 번의 권한 부여에서만 기록된 기본값, 리소스에 필요한 범위, 공지된 범위로의 대체를 모두 사용하지 않으려면 `--no-scope`를 전달합니다.

```console
$ sbx mcp auth serverx --no-scope
```

`--no-scope`는 `--scope`와 함께 사용할 수 없습니다. 선택한 범위는 권한 부여 서버가 공지한 범위 및 리소스에 필요한 범위와 대조됩니다. 둘 중 하나라도 범위를 게시하는 경우, 어느 쪽에도 없는 범위는 경고를 표시하지만 그대로 요청됩니다. 권한 부여 서버는 공지된 범위라도 특정 클라이언트에 대해 거부할 수 있습니다. 범위를 요청한 로컬 권한 부여 흐름의 경우 `sbx`는 요청된 범위, 공지된 범위, 거부된 범위를 나열하고 재시도 명령을 제안합니다. 서버가 거부된 범위를 알려 주면 명령에서 해당 범위가 제거됩니다. 그렇지 않으면 `--no-scope`를 사용합니다. `sbx`는 자동으로 재시도하지 않습니다.

샌드박스에 노출된 각 OAuth 기반 원격 서버에 대해 게이트웨이는 `notion-authorize`처럼 `<server>-authorize`라는 이름의 도우미 도구를 노출합니다. 에이전트는 이 도구를 호출하여 서버에 권한을 부여하거나 다시 부여할 수 있습니다. 서버에 권한이 부여되지 않았으면 해당 서버에 대해 이 도우미만 노출됩니다.

호스트에서 OAuth 자격 증명을 관리할 수 있습니다.

```console
$ sbx mcp auth status notion
$ sbx mcp auth notion
$ sbx mcp auth rm notion
```

등록된 모든 OAuth 기반 서버에 `auth`, `auth status` 또는 `auth rm`을 적용하려면 `--all`을 사용합니다. `auth status` 출력은 권한 부여 서버가 부여한 범위, `sbx mcp add --scope`로 기록된 기본값, 서버가 지원하는 범위를 보고합니다. 중복된 범위 이름은 하나로 합치고, 요청하지 않았거나 더 이상 지원 집합에 없는 부여된 범위를 강조 표시합니다. 기계가 읽을 수 있는 출력에는 `--json`을 사용합니다.

```console
$ sbx mcp auth status notion --json
```

### OAuth 리소스 표시자 재정의하기

OAuth 제공자가 `sbx`가 검색한 리소스 식별자와 다른 토큰 대상(audience)을 요구하면 `--resource`를 사용합니다. 기본적으로 `sbx`는 서버의 보호된 리소스 메타데이터를 사용하고, 메타데이터가 없으면 엔드포인트 URL을 사용합니다. 재정의를 설정하기 전에 `sbx mcp inspect <SERVER>`로 값을 확인합니다.

```console
$ sbx mcp add serverx --url https://mcp.serverx.example/mcp \
  --resource https://api.serverx.example/mcp
```

제공자가 제공한 리소스 URI를 사용하세요. 스킴과 호스트가 있어야 하고 프래그먼트는 없어야 합니다. 기존 등록의 값을 변경하려면 등록을 제거하고 다시 추가하세요.

## MCP 모드 선택하기

로컬 샌드박스를 생성할 때 기본 동적 모드를 사용하려면 `--static-mcp`를 생략합니다. 정적 모드를 사용하려면 서버 이름이나 `--static-mcp none`을 전달합니다. 각 모드에서 에이전트가 검색할 수 있는 항목은 [에이전트가 서버에 액세스하는 방법](../sandboxes/mcp-tools.md#how-an-agent-gets-access-to-a-server)을 참고하세요.

`sbx --cloud`에서 `--static-mcp`를 생략하면 MCP 게이트웨이가 없는 샌드박스가 생성됩니다. 선택한 서버가 있는 게이트웨이를 클라우드 샌드박스에 제공하려면 생성할 때 `--static-mcp <server-name>`을 전달하세요.

[이름이 지정된 정적 집합의 모든 서버를 언로드](#remove-a-server-from-a-running-sandbox)하지 않는 한 로컬 모드는 샌드박스를 재시작해도 유지됩니다. `--static-mcp none`으로 생성한 샌드박스는 정적 모드로 유지됩니다.

로컬 샌드박스의 MCP 모드와 연결된 서버를 확인하려면 다음을 실행합니다.

```console
$ sbx inspect <SANDBOX>
```

`MCP mode` 필드는 `static` 또는 `dynamic`을 보고합니다. `MCP servers` 필드는 연결된 서버를 나열하며, 연결된 서버가 없으면 `none`을 표시합니다. 대시(`-`)는 정보를 사용할 수 없음을 의미합니다. 이러한 필드는 샌드박스의 게이트웨이를 설명합니다. 호스트 등록을 나열하려면 [`sbx mcp ls`](#manage-registrations)를 사용하세요.

### 정적 모드 사용하기

등록된 MCP 서버를 미리 로드하려면 `--static-mcp`를 전달합니다.

```console
$ sbx mcp add notion --url https://mcp.notion.com/mcp
$ sbx mcp add linear --url https://mcp.linear.app/mcp
$ sbx run claude --name my-session --static-mcp notion,linear
```

`--static-mcp`는 쉼표로 구분된 목록으로 전달하거나 플래그를 반복할 수 있습니다.

```console
$ sbx run claude --name my-session \
  --static-mcp notion --static-mcp linear
```

정적 집합의 모든 이름은 `sbx mcp add`로 이미 등록되어 있어야 합니다. 게이트웨이는 `mcp-find`, `mcp-add`, `mcp-config-set`을 에이전트에 노출하지 않습니다.

기존 샌드박스에 다시 연결할 때 `--static-mcp`를 전달해도 초기 집합을 대체할 수 없습니다. 호스트에서 다른 서버를 연결하려면 [`sbx mcp load`](#add-a-server-to-a-running-sandbox)를 사용하세요.

### MCP 서버 없이 시작하기

MCP 서버와 동적 검색 도구가 없는 로컬 샌드박스를 시작하려면 `sbx create`나 `sbx run`에 `--static-mcp none`을 전달합니다.

```console
$ sbx run claude --name mcp-empty --static-mcp none
```

`none`은 대소문자를 구분하지 않으며 서버 이름과 함께 사용할 수 없습니다. 클라우드 샌드박스는 이 값을 지원하지 않습니다. 등록된 서버는 나중에 [`sbx mcp load`](#add-a-server-to-a-running-sandbox)로 로드할 수 있습니다. 서버를 로드하거나 언로드한 후에도, 그리고 재시작해도 샌드박스는 정적 모드로 유지됩니다.

### 동적 모드 사용하기

동적 모드를 사용하려면 로컬 샌드박스를 생성할 때 `--static-mcp`를 생략합니다. 게이트웨이는 서버를 미리 로드하지 않고 `mcp-find`, `mcp-add`, `mcp-config-set`을 에이전트에 노출합니다. 에이전트는 세션 중에 등록된 서버 카탈로그를 검색하고 서버를 연결할 수 있습니다.

동적 샌드박스가 시작된 후 `sbx mcp add`를 실행하면 게이트웨이가 검색 가능한 카탈로그를 새로 고칩니다. 그러면 에이전트는 재시작 없이 새 등록을 찾아 연결할 수 있습니다. `sbx mcp add` 명령 자체는 서버를 연결하지 않습니다.

## 실행 중인 샌드박스에 서버 추가하기

실행 중인 샌드박스의 게이트웨이에 서버를 연결하려면 `mcp load`를 사용합니다. 로컬 샌드박스에는 `sbx mcp ls`에 표시된 이름을 사용합니다. 예를 들어 호스트에 `linear`를 등록한 후 다음을 실행합니다.

```console
$ sbx mcp load linear --sandbox my-session
```

`--static-mcp`로 생성한 클라우드 샌드박스에는 원격 서버의 카탈로그 ID를 사용합니다.

```console
$ sbx --cloud mcp load <catalog-id> --sandbox cloud-project
```

연결된 에이전트는 업데이트된 도구 목록을 받습니다. 로컬 샌드박스에서는 정적 모드와 동적 모드 모두에서 재시작 후에도 연결이 유지됩니다. 클라우드 샌드박스의 게이트웨이를 확인하고 건너뛴 서버를 보려면 `sbx --cloud mcp ls cloud-project`를 실행합니다.

### 환경 생성 시 등록된 서버 로드하기

[환경 파일](configuration/environment-files.md)에서 호스트 MCP 등록을 재사용하려면 `postCreate` 수명 주기 명령을 추가합니다. 그러면 파일에 등록 세부 정보를 반복하지 않아도 샌드박스를 생성할 때마다 서버가 연결됩니다.

먼저 호스트에서 서버를 등록하고 권한을 부여하세요. `sbx mcp ls`로 이름을 확인한 다음, 예제 이름을 실제 등록으로 바꾸어 환경 파일에 이 블록을 추가합니다.

```yaml
lifecycle:
  postCreate:
    - name: Connect host MCP registrations
      command: |
        set -eu
        for server in grafana notion slack-keychain; do
          sbx mcp load "$server" --sandbox "$SBX_SANDBOX_NAME"
        done
      timeout: 3m
```

이 명령은 샌드박스가 생성된 후 `sbx env run`이 에이전트에 연결되기 전에 호스트에서 실행됩니다. `SBX_SANDBOX_NAME`에는 `--name` 재정의를 반영한 샌드박스 이름이 들어 있습니다. 기존 샌드박스에 다시 연결할 때는 `postCreate`를 건너뜁니다. 로드된 서버는 재시작해도 연결된 상태로 유지됩니다.

기여자가 공유된 이름으로 각자의 호스트 등록을 관리하는 경우 이 패턴을 사용하세요. 대신 환경 파일에서 서버 등록을 정의하려면 [`mcp.servers`](configuration/environment-files.md#mcp)를 사용합니다. 호스트 명령 승인과 기타 수명 주기 옵션은 [수명 주기 명령](configuration/environment-files.md#lifecycle)을 참고하세요.

## 실행 중인 샌드박스에서 서버 제거하기

실행 중인 샌드박스의 로컬 MCP 게이트웨이에서 서버를 분리하려면 `sbx mcp unload`를 사용합니다. 정적 모드와 동적 모드 모두에서 작동합니다. 클라우드 샌드박스는 서버 언로드를 지원하지 않습니다.

```console
$ sbx mcp unload linear --sandbox my-session
```

연결된 에이전트 세션은 도구 목록 업데이트를 받으므로 에이전트를 재시작하지 않아도 서버의 도구가 제거됩니다. 이 명령은 저장된 연결도 제거하므로 샌드박스나 데몬이 재시작될 때 서버가 복원되지 않습니다. 서버의 호스트 등록과 자격 증명은 계속 사용할 수 있으며, 서버를 로드한 다른 샌드박스는 영향을 받지 않습니다.

서버를 다시 연결하려면 다음과 같이 합니다.

```console
$ sbx mcp load linear --sandbox my-session
```

동적 모드에서는 에이전트도 등록된 서버를 다시 찾아 연결할 수 있습니다. 서버를 언로드해도 에이전트가 다시 로드하는 것을 막지는 않습니다.

이름이 지정된 정적 집합으로 생성한 샌드박스에서 모든 서버를 언로드하면 현재 세션 동안은 정적 모드로 유지됩니다. Docker Sandboxes 데몬을 재시작하고 다시 연결하면 에이전트가 등록된 서버를 찾아 연결할 수 있습니다. `--static-mcp none`으로 생성한 샌드박스는 마지막 서버를 언로드하고 재시작한 후에도 동적 검색이 비활성화된 상태로 유지됩니다.

## 기본 제공 게이트웨이 도구

로컬 MCP 게이트웨이는 소수의 기본 제공 도구를 노출합니다. 이러한 도구는 등록된 MCP 서버가 아니라 게이트웨이 자체에 속합니다. 에이전트는 서버 도구와 같은 MCP 연결에서 이 도구를 보고 호출할 수 있으므로 에이전트 도구 목록, 로그, 정책 결정, 감사 로그 또는 승인 프롬프트에 나타날 수 있습니다.

일반적인 설정에서는 이 도구를 직접 호출할 필요가 없습니다. 호스트에서 서버를 등록하고 자격 증명을 관리하려면 `sbx mcp` 명령을 사용하세요. 이 도구가 중요한 이유는 에이전트가 세션 중에 호출할 수 있고, 관리자가 등록된 MCP 서버의 도구와 별도로 관리할 수 있기 때문입니다.

| 도구                 | 설명                                                                                       |
| -------------------- | ------------------------------------------------------------------------------------------ |
| `mcp-exec`           | 게이트웨이를 통해 이름으로 도구를 실행합니다.                                              |
| `code-mode`          | MCP 게이트웨이를 통해 선택한 도구를 호출할 수 있는 임시 JavaScript 도구를 생성합니다.      |
| `mcp-find`           | 샌드박스 상태를 변경하지 않고 등록된 서버 카탈로그를 검색합니다. 동적 모드 전용입니다.     |
| `mcp-add`            | 등록된 서버를 샌드박스에 연결합니다. 동적 모드 전용입니다.                                 |
| `mcp-config-set`     | 연결된 서버의 세션별 구성 재정의를 설정합니다. 동적 모드 전용입니다.                       |
| `<server>-authorize` | 노출된 OAuth 기반 원격 서버의 OAuth 권한 부여를 시작하거나 다시 시작합니다.                |

`mcp-add`로 연결한 서버는 샌드박스를 재시작해도 연결된 상태로 유지됩니다. 게이트웨이는 OAuth 기반 원격 서버에 이미 유효한 토큰이 있는 경우에도 `<server>-authorize`를 노출합니다. 로컬 stdio 서버는 이 도우미를 노출하지 않습니다. `code-mode`가 도구를 생성하면 그 도구는 샌드박스의 게이트웨이에 연결된 클라이언트가 공유하며, 게이트웨이가 교체되거나 중지되면 사라집니다.

MCP 액세스 정책에서 기본 제공 게이트웨이 도구는 `MCP::Primordial` 리소스이며 `invokePrimordial` 작업을 사용합니다. 등록된 MCP 서버의 도구는 `MCP::Tool` 리소스이며 `invokeTool` 작업을 사용합니다. 자세한 내용은 [MCP 정책 참조](../ai-governance/reference/mcp-policy.md)를 참고하세요.

## 등록 관리하기

등록된 서버를 나열합니다.

```console
$ sbx mcp ls
```

등록된 서버를 검사합니다.

```console
$ sbx mcp inspect notion
```

여러 등록이 같은 이름을 공유하는 경우 검사하려면 `--sandbox`로 소유 샌드박스를 선택해야 합니다.

```console
$ sbx mcp inspect filesystem --sandbox my-sandbox
```

환경이 소유한 등록을 검사하면 텍스트, JSON, YAML 출력에 소유 샌드박스와 환경이 표시됩니다. 해당 이름의 등록이 하나뿐이면 `--sandbox` 없이 검사할 수 있습니다.

등록된 서버를 제거합니다.

```console
$ sbx mcp rm notion
```

등록을 제거해도 이미 서버를 로드한 샌드박스에서 서버가 분리되지는 않습니다. 등록을 제거하기 전에 각 샌드박스에서 [`sbx mcp unload`](#remove-a-server-from-a-running-sandbox)를 사용하세요.

OAuth 기반 서버의 경우 `sbx mcp rm`은 서버 등록을 제거하기 전에 OAuth 액세스 토큰을 제거합니다. 사전 등록된 OAuth 클라이언트의 클라이언트 시크릿과 ID 바인딩은 호스트 자격 증명 저장소에 남아 있으므로 같은 클라이언트를 다시 추가할 때 재사용할 수 있습니다. 이 명령은 이를 제거하는 `sbx secret rm` 명령을 출력합니다. OAuth 액세스 토큰만 제거하려면 `sbx mcp auth rm`을 사용하세요.

## 거버넌스

로컬 샌드박스의 경우 AI Governance를 사용하는 조직은 [조직 MCP 액세스 정책](../ai-governance/organization/policies/mcp.md)을 사용하여 MCP 서버 등록, 도구 호출, 게이트웨이 메타 도구, 리소스, 프롬프트, 승인 요구 사항을 제어할 수 있습니다. MCP 액세스 정책은 Cedar로 작성된 조직 정책입니다.
