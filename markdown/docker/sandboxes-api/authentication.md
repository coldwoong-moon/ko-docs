<!-- 원문: https://docs.docker.com/sandboxes-api/authentication/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Sandboxes에 인증하기

[Cloud 접근이 활성화된](../sandboxes-web/signup.md#activate-cloud-access) Docker 계정이 필요합니다. 애플리케이션은 개인용 액세스 토큰(PAT)으로 인증할 수 있습니다. [샌드박스 안에서](#access-the-cloud-api-from-a-sandbox) 개발하고 있다면 대신 호스트의 Docker 로그인을 사용할 수 있습니다.

## 개인용 액세스 토큰으로 인증하기

**Allow Cloud Sandboxes access**(`sandbox:use`)를 선택하고 [PAT를 만듭니다](../security/access-tokens/personal-access-tokens.md). SDK 빠른 시작에서 샌드박스를 만들 때를 포함해 키트를 확인(resolve)하려면 **Repository permissions**에서 **Repo Read-only**도 선택하세요. 예제에는 쓰기 권한이 필요하지 않습니다.

PAT를 각 API 요청과 함께 보낼 수명이 짧은 bearer 토큰으로 교환합니다.

다음 예제에서는 환경 변수 `DOCKER_API_USERNAME`을 Docker 사용자 이름으로, `DOCKER_API_PAT`를 PAT로 설정하세요. PowerShell에서는 `$env:DOCKER_API_USERNAME`과 `$env:DOCKER_API_PAT`를 사용합니다.

<span id="go-sdk"></span>

### SDK

=== "Go"

    `sandbox.PATAuth`로 Cloud 클라이언트를 만듭니다. 클라이언트는 PAT를 bearer 토큰으로 교환하고 필요할 때 토큰을 갱신합니다.

    ```go
    client, err := sandbox.NewCloudClient(sandbox.PATAuth(
        os.Getenv("DOCKER_API_USERNAME"),
        os.Getenv("DOCKER_API_PAT"),
    ))
    ```

    이미 bearer 토큰이 있으면 `sandbox.TokenAuth(sandbox.StaticToken(token))`을 `NewCloudClient`에 전달하세요. 갱신이 필요한 토큰의 경우 갱신되는 토큰 소스를 `TokenAuth`에 제공합니다.

=== "TypeScript"

    사용자 이름과 PAT를 `Client.cloud`에 전달합니다. SDK가 PAT를 bearer 토큰으로 교환합니다.

    ```typescript
    import { Client } from "@docker/sandbox-sdk";

    const username = process.env.DOCKER_API_USERNAME;
    const pat = process.env.DOCKER_API_PAT;

    if (!username || !pat) {
      throw new Error("Set DOCKER_API_USERNAME and DOCKER_API_PAT");
    }

    const client = Client.cloud({ username, pat });
    ```

    이미 bearer 토큰이 있으면 `Client.cloud({ token })`을 사용하세요.

### HTTP API

Docker Hub의 [액세스 토큰 생성 엔드포인트](https://docs.docker.com/reference/api/hub/latest/operations/AuthCreateAccessToken/)를 사용해 PAT를 bearer 토큰으로 교환합니다. 사용자 이름은 `identifier`로, PAT는 `secret`으로 보냅니다.

응답의 `access_token`에 bearer 토큰이 들어 있습니다. 이 토큰을 `Authorization` 헤더에 넣어 `https://public-api.docker.com`으로 보내는 각 요청에 포함하세요. bearer 토큰이 만료되면 PAT로 교환을 반복합니다.

=== "macOS 및 Linux"

    이 예제는 curl 8.3 이상을 사용해 환경 변수로 JSON 요청을 만듭니다.

    ```bash
    curl --silent --show-error --fail-with-body \
      --variable '%DOCKER_API_USERNAME' \
      --variable '%DOCKER_API_PAT' \
      --expand-json '{
        "identifier": "{{DOCKER_API_USERNAME:json}}",
        "secret": "{{DOCKER_API_PAT:json}}"
      }' \
      https://hub.docker.com/v2/auth/token
    ```

    `access_token` 값을 복사합니다. 다음 명령을 실행하고 토큰을 붙여 넣은 다음 Enter를 누릅니다.

    ```bash
    read -rs DOCKER_API_TOKEN && export DOCKER_API_TOKEN
    ```

    토큰을 사용해 Cloud 샌드박스 목록을 표시합니다.

    ```bash
    curl -sSi -H "Authorization: Bearer $DOCKER_API_TOKEN" \
      https://public-api.docker.com/v0/sandboxes
    ```

=== "Windows"

    이 PowerShell 예제는 bearer 토큰을 화면에 출력하지 않고 `DOCKER_API_TOKEN`에 저장합니다.

    ```powershell
    $body = @{
        identifier = $env:DOCKER_API_USERNAME
        secret = $env:DOCKER_API_PAT
    } | ConvertTo-Json

    $env:DOCKER_API_TOKEN = (Invoke-RestMethod -Method Post `
        -Uri https://hub.docker.com/v2/auth/token `
        -ContentType 'application/json' -Body $body).access_token
    ```

    토큰을 사용해 Cloud 샌드박스 목록을 표시합니다.

    ```powershell
    Invoke-RestMethod -Uri https://public-api.docker.com/v0/sandboxes `
        -Headers @{ Authorization = "Bearer $env:DOCKER_API_TOKEN" }
    ```

인증 오류에 대한 도움말은 [문제 해결](troubleshooting.md)을 참고하세요.

## 샌드박스에서 Cloud API에 접근하기

커뮤니티에서 관리하는 [Sandboxes API 키트](https://github.com/cdupuis/sandboxes-api-kit)는 샌드박스 안에서 호스트의 `sbx login` 세션을 사용할 수 있게 해 주는 믹스인입니다. 샌드박스 프록시가 `public-api.docker.com`으로 보내는 요청에 bearer 토큰을 추가합니다. PAT를 만들거나 샌드박스에 토큰을 전달할 필요가 없습니다.

!!! important "Important"

    샌드박스의 모든 프로세스는 생성과 삭제를 포함해 계정의 권한으로 Cloud 샌드박스를 관리할 수 있습니다. 이 믹스인은 신뢰하는 코드와 에이전트에만 사용하세요.

호스트에서 로그인하고 믹스인과 함께 셸 샌드박스를 시작합니다.

```console
$ sbx login
$ sbx run shell --kit ghcr.io/cdupuis/sandboxes-api-kit:latest
```

샌드박스 셸에서 Cloud 샌드박스 목록을 표시합니다.

```console
$ curl -sS https://public-api.docker.com/v0/sandboxes
```

Go 애플리케이션을 작성하고 있다면 키트의 [Go 예제](https://github.com/cdupuis/sandboxes-api-kit/blob/main/cmd/sbxdemo/main.go)에서 사용자 지정 토큰 소스를 `sandbox.TokenAuth`에 전달하는 방법을 확인하세요. 토큰 소스는 `DOCKER_API_TOKEN`에서 자리 표시자를 읽고 만료 시간을 설정하지 않은 상태로 둡니다. 프록시는 요청마다 자리 표시자를 현재 bearer 토큰으로 바꿉니다.
