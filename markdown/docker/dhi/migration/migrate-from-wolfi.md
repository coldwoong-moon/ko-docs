<!-- 원문: https://docs.docker.com/dhi/migration/migrate-from-wolfi/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Wolfi에서 마이그레이션하기

이 가이드는 Wolfi 기반 이미지에서 Docker Hardened Images(DHI)로 마이그레이션하는 데 도움을 줍니다. Wolfi는 Alpine과 비슷하고 DHI는 Alpine 기반의 강화된 이미지를 제공하므로 마이그레이션 과정은 대체로 간단합니다.

다른 강화된 이미지와 마찬가지로 DHI는 SBOM과 출처 증명을 포함한 포괄적인 [증명](../explore/security-concepts/attestations.md)을 제공합니다. 이를 통해 이미지 서명을 [검증](../how-to/verify.md)하고 취약점을 [스캔](../how-to/scan.md)하여 이미지의 보안과 무결성을 보장할 수 있습니다.

## 마이그레이션 단계

다음 예시는 Dockerfile을 Wolfi 기반 이미지에서 Alpine 기반 Docker Hardened Image로 마이그레이션하는 방법을 보여 줍니다.

### 1단계: Dockerfile의 기본 이미지 업데이트하기

애플리케이션 Dockerfile의 기본 이미지를 강화된 이미지로 업데이트합니다. 패키지와 의존성을 설치하는 데 필요한 도구가 들어 있으므로, 보통 `dev` 또는 `sdk` 태그가 있는 이미지를 사용합니다.

다음 Dockerfile diff 예시 일부는 기존 기본 이미지를 새 강화된 이미지로 바꾼 모습을 보여 줍니다.

!!! note "Note"

    Docker Hardened Images를 풀하려면 먼저 `dhi.io`에 인증해야 합니다. Docker ID 자격 증명(Docker Hub에서 사용하는 것과 같은 사용자 이름과 비밀번호)을 사용하세요. Docker 계정이 없다면 무료로 [계정을 만드세요](../../accounts/individual/create-account.md).

    `docker login dhi.io`를 실행하여 인증합니다.

```diff
- ## Original base image
- FROM cgr.dev/chainguard/go:latest-dev

+ ## Updated to use hardened base image
+ FROM dhi.io/golang:1.25-alpine3.24-dev
```

DHI에는 이미지 버전 관리의 모범 사례를 장려하기 위해 `latest` 태그가 없습니다. 이미지에 알맞은 버전 태그를 지정하세요. 올바른 태그를 찾으려면 [DHI 카탈로그](https://hub.docker.com/hardened-images/catalog/)에서 사용 가능한 태그를 살펴보세요.

### 2단계: Dockerfile의 런타임 이미지 업데이트하기

!!! note "Note"

    최종 이미지를 최소한으로 안전하게 유지하려면 멀티 스테이지 빌드를 권장합니다. 단일 스테이지 빌드도 지원되지만, 전체 `dev` 이미지가 포함되므로 이미지가 더 커지고 공격 표면도 더 넓어집니다.

최종 이미지를 가능한 한 최소한으로 만들려면 [멀티 스테이지 빌드](../../build/building/multi-stage.md)를 사용해야 합니다. Dockerfile의 모든 스테이지에는 강화된 이미지를 사용해야 합니다. 중간 스테이지에서는 보통 `dev` 또는 `sdk` 태그가 있는 이미지를 사용하지만, 최종 런타임 스테이지에서는 런타임 이미지를 사용해야 합니다.

빌드 스테이지에서 애플리케이션을 컴파일하고 결과 아티팩트를 최종 런타임 스테이지로 복사하세요. 이렇게 하면 최종 이미지가 최소한으로 안전하게 유지됩니다.

다음 예시는 빌드 스테이지와 런타임 스테이지가 있는 멀티 스테이지 Dockerfile을 보여 줍니다.

```dockerfile
# Build stage
FROM dhi.io/golang:1.25-alpine3.24-dev AS builder
WORKDIR /app
COPY . .
RUN go build -o myapp

# Runtime stage
FROM dhi.io/golang:1.25-alpine3.24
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
