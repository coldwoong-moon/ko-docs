<!-- 원문: https://docs.docker.com/dhi/migration/migrate-from-doi/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Alpine 또는 Debian에서 마이그레이션하기

Docker Hardened Images(DHI)는 [Alpine 기반 변형과 Debian 기반 변형](../explore/available.md)으로 모두 제공됩니다. 이 배포판을 기반으로 하는 다른 이미지에서 마이그레이션할 때는 Dockerfile의 기본 이미지만 바꾸면 되는 경우가 많습니다.

이 가이드는 기존의 Alpine 기반 또는 Debian 기반 Docker Official Image(DOI)를 DHI로 마이그레이션하는 데 도움을 줍니다.

현재 Debian 기반 Docker Official Image를 사용하고 있다면 Debian 기반 DHI 변형으로 마이그레이션하세요. Alpine 기반 이미지를 사용하고 있다면 Alpine 기반 DHI 변형으로 마이그레이션하세요. 이렇게 하면 마이그레이션하는 동안 패키지 관리와 의존성의 변경을 최소화할 수 있습니다.

## 주요 차이점

강화되지 않은 이미지에서 DHI로 마이그레이션할 때는 다음과 같은 주요 차이점에 유의하세요.

| 항목 | 강화되지 않은 이미지 | Docker Hardened Images |
|:-------------------|:-------------------|:-------------------|
| 패키지 관리 | 일반적으로 모든 이미지에서 패키지 관리자를 사용할 수 있습니다. | 일반적으로 `dev` 태그가 있는 이미지에서만 패키지 관리자를 사용할 수 있습니다. 런타임 이미지에는 패키지 관리자가 들어 있지 않습니다. 멀티 스테이지 빌드를 사용하여 필요한 아티팩트를 빌드 스테이지에서 런타임 스테이지로 복사하세요. |
| 루트가 아닌 사용자 | 보통 기본적으로 root로 실행됩니다 | 런타임 변형은 기본적으로 nonroot 사용자로 실행됩니다. 필요한 파일과 디렉터리에 nonroot 사용자가 접근할 수 있는지 확인하세요. |
| 멀티 스테이지 빌드 | 선택 사항 | 권장됩니다. 빌드 스테이지에는 `dev` 또는 `sdk` 태그가 있는 이미지를, 런타임에는 dev가 아닌 이미지를 사용하세요. |
| TLS 인증서 | 설치해야 할 수 있습니다 | 기본적으로 표준 TLS 인증서가 들어 있습니다. TLS 인증서를 설치할 필요가 없습니다. |
| 포트 | root로 실행할 때 특권 포트(1024 미만)에 바인딩할 수 있습니다 | 기본적으로 nonroot 사용자로 실행됩니다. Kubernetes에서 실행하거나 20.10보다 오래된 Docker Engine 버전에서 실행할 때는 애플리케이션이 특권 포트(1024 미만)에 바인딩할 수 없습니다. 애플리케이션이 컨테이너 안에서 1025번 이상의 포트를 수신 대기하도록 구성하세요. |
| 진입점 | 이미지마다 다릅니다 | Docker Official Images와 진입점이 다를 수 있습니다. 진입점을 살펴보고 필요하면 Dockerfile을 업데이트하세요. |
| 셸 | 일반적으로 모든 이미지에서 셸을 사용할 수 있습니다 | 런타임 이미지에는 셸이 들어 있지 않습니다. 빌드 스테이지에서 `dev` 이미지를 사용하여 셸 명령을 실행한 다음 아티팩트를 런타임 스테이지로 복사하세요. |

## 마이그레이션 단계

### 1단계: Dockerfile의 기본 이미지 업데이트하기

애플리케이션 Dockerfile의 기본 이미지를 강화된 이미지로 업데이트합니다. 패키지와 의존성을 설치하는 데 필요한 도구가 들어 있으므로, 보통 `dev` 또는 `sdk` 태그가 있는 이미지를 사용합니다.

다음 Dockerfile diff 예시 일부는 기존 기본 이미지를 새 강화된 이미지로 바꾼 모습을 보여 줍니다.

!!! note "Note"

    Docker Hardened Images를 풀하려면 먼저 `dhi.io`에 인증해야 합니다. Docker ID 자격 증명(Docker Hub에서 사용하는 것과 같은 사용자 이름과 비밀번호)을 사용하세요. Docker 계정이 없다면 무료로 [계정을 만드세요](../../accounts/individual/create-account.md).

    `docker login dhi.io`를 실행하여 인증합니다.

```diff
- ## Original base image
- FROM golang:1.25

+ ## Updated to use hardened base image
+ FROM dhi.io/golang:1.25-debian13-dev
```

DHI에는 이미지 버전 관리의 모범 사례를 장려하기 위해 `latest` 태그가 없습니다. 이미지에 알맞은 버전 태그를 지정하세요. 올바른 태그를 찾으려면 [DHI 카탈로그](https://hub.docker.com/hardened-images/catalog/)에서 사용 가능한 태그를 살펴보세요. 또한 기반 배포판이 태그에 지정되어 있으므로(예: `-alpine3.22` 또는 `-debian12`) 애플리케이션에 맞는 변형을 선택하세요.

### 2단계: Dockerfile의 런타임 이미지 업데이트하기

!!! note "Note"

    최종 이미지를 최소한으로 안전하게 유지하려면 멀티 스테이지 빌드를 권장합니다. 단일 스테이지 빌드도 지원되지만, 전체 `dev` 이미지가 포함되므로 이미지가 더 커지고 공격 표면도 더 넓어집니다.

최종 이미지를 가능한 한 최소한으로 만들려면 [멀티 스테이지 빌드](../../build/building/multi-stage.md)를 사용해야 합니다. Dockerfile의 모든 스테이지에는 강화된 이미지를 사용해야 합니다. 중간 스테이지에서는 보통 `dev` 또는 `sdk` 태그가 있는 이미지를 사용하지만, 최종 런타임 스테이지에서는 런타임 이미지를 사용해야 합니다.

빌드 스테이지에서 애플리케이션을 컴파일하고 결과 아티팩트를 최종 런타임 스테이지로 복사하세요. 이렇게 하면 최종 이미지가 최소한으로 안전하게 유지됩니다.

다음 예시는 빌드 스테이지와 런타임 스테이지가 있는 멀티 스테이지 Dockerfile을 보여 줍니다.

```dockerfile
# Build stage
FROM dhi.io/golang:1.25-debian13-dev AS builder
WORKDIR /app
COPY . .
RUN go build -o myapp

# Runtime stage
FROM dhi.io/golang:1.25-debian13
WORKDIR /app
COPY --from=builder /app/myapp .
ENTRYPOINT ["/app/myapp"]
```

Dockerfile을 업데이트한 후 애플리케이션을 빌드하고 테스트하세요. 문제가 생기면 [문제 해결](../how-to/troubleshoot.md) 가이드에서 흔한 문제와 해결 방법을 참고하세요.

## 언어별 예시

언어별 마이그레이션 예시는 예시 섹션을 참고하세요.

- [Go](examples/go.md)
- [Python](examples/python.md)
- [Node.js](examples/node.md)
