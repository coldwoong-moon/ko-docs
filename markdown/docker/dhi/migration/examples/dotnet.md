<!-- 원문: https://docs.docker.com/dhi/migration/examples/dotnet/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# .NET

이 예시는 .NET 애플리케이션을 Docker Hardened Images로 마이그레이션하는 방법을 보여 줍니다.

다음 예시는 Docker Hardened Images로 마이그레이션하기 전과 후의 Dockerfile을 보여 줍니다. 각 예시에는 네 가지 변형이 있습니다.

- Before (Wolfi): DHI로 마이그레이션하기 전의, Wolfi 배포판 이미지를 사용하는 샘플 Dockerfile
- Before (DOI): DHI로 마이그레이션하기 전의, Docker Official Images를 사용하는 샘플 Dockerfile
- After (multi-stage): 멀티 스테이지 빌드를 사용하여 DHI로 마이그레이션한 후의 샘플 Dockerfile(최소한의 안전한 이미지를 위해 권장)
- After (single-stage): 단일 스테이지 빌드를 사용하여 DHI로 마이그레이션한 후의 샘플 Dockerfile(더 단순하지만 이미지가 더 커지고 공격 표면도 더 넓어짐)

!!! note "Note"

    대부분의 사용 사례에는 멀티 스테이지 빌드를 권장합니다. 단일 스테이지 빌드는 단순함을 위해 지원되지만 크기와 보안 면에서 절충이 따릅니다.

    Docker Hardened Images를 풀하려면 먼저 `dhi.io`에 인증해야 합니다. Docker ID 자격 증명(Docker Hub에서 사용하는 것과 같은 사용자 이름과 비밀번호)을 사용하세요. Docker 계정이 없다면 무료로 [계정을 만드세요](../../../accounts/individual/create-account.md).

    `docker login dhi.io`를 실행하여 인증합니다.

=== "Before (Wolfi)"

    ```dockerfile
    #syntax=docker/dockerfile:1

    FROM cgr.dev/chainguard/dotnet-sdk:latest-dev AS builder

    WORKDIR /src
    COPY . ./

    # Install any additional packages if needed using apk
    # RUN apk add --no-cache git

    RUN dotnet restore
    RUN dotnet publish -c Release -o /src/out --no-restore

    FROM cgr.dev/chainguard/aspnet-runtime:latest

    WORKDIR /app
    COPY --from=builder /src/out ./

    ENTRYPOINT ["dotnet", "app.dll"]
    ```

=== "Before (DOI)"

    ```dockerfile
    #syntax=docker/dockerfile:1

    FROM mcr.microsoft.com/dotnet/sdk:8.0 AS builder

    WORKDIR /src
    COPY . ./

    # Install any additional packages if needed using apt
    # RUN apt-get update && apt-get install -y git && rm -rf /var/lib/apt/lists/*

    RUN dotnet restore
    RUN dotnet publish -c Release -o /app --no-restore

    FROM mcr.microsoft.com/dotnet/aspnet:8.0

    WORKDIR /app
    COPY --from=builder /app ./

    ENTRYPOINT ["dotnet", "app.dll"]
    ```

=== "After (multi-stage)"

    ```dockerfile
    #syntax=docker/dockerfile:1

    # === Build stage: Restore, build, and publish the .NET application ===
    FROM dhi.io/dotnet:8-sdk-alpine3.22 AS builder

    WORKDIR /src
    COPY . ./

    # Install any additional packages if needed using apk
    # RUN apk add --no-cache git

    RUN dotnet restore
    RUN dotnet publish -c Release -o /app --no-restore

    # === Final stage: Create minimal runtime image ===
    FROM dhi.io/aspnetcore:8-alpine3.22

    WORKDIR /app
    COPY --from=builder /app ./

    ENTRYPOINT ["dotnet", "app.dll"]
    ```

=== "After (single-stage)"

    ```dockerfile
    #syntax=docker/dockerfile:1

    FROM dhi.io/dotnet:8-sdk-alpine3.22

    WORKDIR /src
    COPY . ./

    # Install any additional packages if needed using apk
    # RUN apk add --no-cache git

    RUN dotnet restore
    RUN dotnet publish -c Release -o /app --no-restore

    WORKDIR /app

    ENTRYPOINT ["dotnet", "/app/app.dll"]
    ```
