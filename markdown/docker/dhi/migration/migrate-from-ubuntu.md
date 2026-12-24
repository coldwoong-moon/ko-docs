<!-- 원문: https://docs.docker.com/dhi/migration/migrate-from-ubuntu/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Ubuntu에서 마이그레이션하기

Docker Hardened Images(DHI)는 [Alpine 기반 변형과 Debian 기반 변형](../explore/available.md)으로 제공됩니다. Ubuntu 기반 이미지에서 마이그레이션할 때는 Debian 기반 DHI 변형으로 마이그레이션해야 합니다. Ubuntu와 Debian은 같은 패키지 관리 시스템(APT)과 기반 아키텍처를 공유하므로 마이그레이션이 간단합니다.

이 가이드는 기존 Ubuntu 기반 이미지를 DHI로 마이그레이션하는 데 도움을 줍니다.

## 주요 차이점

Ubuntu 기반 이미지에서 DHI Debian으로 마이그레이션할 때는 다음과 같은 주요 차이점에 유의하세요.

| 항목 | Ubuntu 기반 이미지 | Docker Hardened Images |
|:-------------------|:-------------------|:-------------------|
| 패키지 관리 | 이미지마다 다릅니다. APT 패키지 관리자가 포함된 이미지도 있고 그렇지 않은 이미지도 있습니다 | 일반적으로 `dev` 태그가 있는 이미지에서만 패키지 관리자를 사용할 수 있습니다. 런타임 이미지에는 패키지 관리자가 들어 있지 않습니다. 멀티 스테이지 빌드를 사용하여 필요한 아티팩트를 빌드 스테이지에서 런타임 스테이지로 복사하세요. |
| 루트가 아닌 사용자 | 이미지마다 다릅니다. root로 실행되는 이미지도 있고 root가 아닌 사용자로 실행되는 이미지도 있습니다 | 런타임 변형은 기본적으로 nonroot 사용자로 실행됩니다. 필요한 파일과 디렉터리에 nonroot 사용자가 접근할 수 있는지 확인하세요. |
| 멀티 스테이지 빌드 | 권장됩니다 | 권장됩니다. 빌드 스테이지에는 `dev` 또는 `sdk` 태그가 있는 이미지를, 런타임에는 dev가 아닌 이미지를 사용하세요. |
| 포트 | root로 실행할 때 특권 포트(1024 미만)에 바인딩할 수 있습니다 | 기본적으로 nonroot 사용자로 실행됩니다. Kubernetes에서 실행하거나 20.10보다 오래된 Docker Engine 버전에서 실행할 때는 애플리케이션이 특권 포트(1024 미만)에 바인딩할 수 없습니다. 애플리케이션이 컨테이너 안에서 1025번 이상의 포트를 수신 대기하도록 구성하세요. |
| 진입점 | 이미지마다 다릅니다 | Ubuntu 기반 이미지와 진입점이 다를 수 있습니다. 진입점을 살펴보고 필요하면 Dockerfile을 업데이트하세요. |
| 셸 | 이미지마다 다릅니다. 셸이 포함된 이미지도 있고 그렇지 않은 이미지도 있습니다 | 런타임 이미지에는 셸이 들어 있지 않습니다. 빌드 스테이지에서 `dev` 이미지를 사용하여 셸 명령을 실행한 다음 아티팩트를 런타임 스테이지로 복사하세요. |
| 패키지 저장소 | Ubuntu 패키지 저장소를 사용합니다 | Debian 패키지 저장소를 사용합니다. 대부분의 패키지는 이름이 비슷하지만 일부는 다를 수 있습니다. |

## 마이그레이션 단계

### 1단계: Dockerfile의 기본 이미지 업데이트하기

애플리케이션 Dockerfile의 기본 이미지를 강화된 이미지로 업데이트합니다. 패키지와 의존성을 설치하는 데 필요한 도구가 들어 있으므로, 보통 `dev` 또는 `sdk` 태그가 있는 이미지를 사용합니다.

다음 Dockerfile diff 예시 일부는 기존 Ubuntu 기반 이미지를 새 DHI Debian 이미지로 바꾼 모습을 보여 줍니다.

!!! note "Note"

    Docker Hardened Images를 풀하려면 먼저 `dhi.io`에 인증해야 합니다. Docker ID 자격 증명(Docker Hub에서 사용하는 것과 같은 사용자 이름과 비밀번호)을 사용하세요. Docker 계정이 없다면 무료로 [계정을 만드세요](../../accounts/individual/create-account.md).

    `docker login dhi.io`를 실행하여 인증합니다.

```diff
- ## Original Ubuntu-based image
- FROM ubuntu/go:1.22-24.04

+ ## Updated to use hardened Debian-based image
+ FROM dhi.io/golang:1.25-debian13-dev
```

올바른 태그를 찾으려면 [DHI 카탈로그](https://hub.docker.com/hardened-images/catalog/)에서 사용 가능한 태그를 살펴보세요.

### 2단계: 패키지 설치 명령 업데이트하기

Ubuntu와 Debian은 모두 패키지 관리에 APT를 사용하므로 대부분의 패키지 설치 명령은 비슷합니다. 하지만 런타임 이미지에는 패키지 관리자가 들어 있지 않으므로, 패키지 설치는 `dev` 또는 `sdk` 이미지에서만 이루어지도록 해야 합니다.

```diff
- ## Ubuntu: Installing packages
- FROM ubuntu/go:1.22-24.04
- RUN apt-get update && apt-get install -y \
-     git \
-     && rm -rf /var/lib/apt/lists/*

+ ## DHI: Use a language-specific dev image with package manager
+ FROM dhi.io/golang:1.25-debian13-dev
+ RUN apt-get update && apt-get install -y \
+     git \
+     && rm -rf /var/lib/apt/lists/*
```

대부분의 Ubuntu 패키지는 Debian에서도 같은 이름으로 사용할 수 있습니다. 없는 패키지가 있으면 [Debian 패키지 검색](https://packages.debian.org/) 웹사이트에서 그에 해당하는 패키지를 검색할 수 있습니다.

### 3단계: Dockerfile의 런타임 이미지 업데이트하기

!!! note "Note"

    최종 이미지를 최소한으로 안전하게 유지하려면 멀티 스테이지 빌드를 권장합니다. 단일 스테이지 빌드도 지원되지만, 전체 `dev` 이미지가 포함되므로 이미지가 더 커지고 공격 표면도 더 넓어집니다.

최종 이미지를 가능한 한 최소한으로 만들려면 [멀티 스테이지 빌드](../../build/building/multi-stage.md)를 사용해야 합니다. Dockerfile의 모든 스테이지에는 강화된 이미지를 사용해야 합니다. 중간 스테이지에서는 보통 `dev` 또는 `sdk` 태그가 있는 이미지를 사용하지만, 최종 런타임 스테이지에서는 런타임 이미지를 사용해야 합니다.

빌드 스테이지에서 의존성을 설치하고 애플리케이션을 준비한 다음, 결과 아티팩트를 최종 런타임 스테이지로 복사하세요. 이렇게 하면 최종 이미지가 최소한으로 안전하게 유지됩니다.

다음 예시는 Ubuntu에서 DHI Debian으로 마이그레이션하는 멀티 스테이지 Dockerfile을 보여 줍니다.

```dockerfile
# Build stage
FROM dhi.io/golang:1.25-debian13-dev AS builder
WORKDIR /app

# Install system dependencies (only available in dev images)
RUN apt-get update && apt-get install -y \
    git \
    && rm -rf /var/lib/apt/lists/*

# Copy application files
COPY go.mod go.sum ./
RUN go mod download

COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -a -ldflags="-s -w" -o main .

# Runtime stage
FROM dhi.io/golang:1.25-debian13
WORKDIR /app

# Copy compiled binary from builder
COPY --from=builder /app/main /app/main

# Run the application
ENTRYPOINT ["/app/main"]
```

## 언어별 예시

언어별 마이그레이션 예시는 예시 섹션을 참고하세요.

- [Go](examples/go.md)
- [Python](examples/python.md)
- [Node.js](examples/node.md)
