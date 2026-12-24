<!-- 원문: https://docs.docker.com/build/policies/validate-images/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 이미지 입력 검증하기

컨테이너 이미지는 가장 흔한 빌드 입력입니다. 모든 `FROM` 명령어는 이미지를 가져오고, `COPY --from` 참조는 추가 이미지를 가져옵니다. 이 이미지를 검증하면 침해된 레지스트리, 예상하지 못한 업데이트, 승인되지 않은 베이스 이미지로부터 빌드 공급망을 보호할 수 있습니다.

이 가이드에서는 기본적인 허용 목록부터 고급 증명 검사까지 단계적으로, 이미지 입력을 검증하는 정책을 작성하는 방법을 알려 줍니다.

## 사전 요구 사항

[소개](intro.md)에서 다룬 정책의 기초, 즉 정책 파일 만들기, 기본 Rego 구문, 빌드 중에 정책이 평가되는 방식을 이해하고 있어야 합니다.

## 이미지 입력이란?

이미지 입력은 두 가지 Dockerfile 명령어에서 옵니다.

```dockerfile
# FROM instructions
FROM alpine:3.22
FROM golang:1.25-alpine AS builder

# COPY --from references
COPY --from=builder /app /app
COPY --from=nginx:latest /etc/nginx/nginx.conf /nginx.conf
```

이런 참조는 각각 정책 평가를 트리거합니다. 정책은 빌드가 진행되기 전에 이미지 메타데이터를 검사하고, 증명을 검증하고, 제약 조건을 강제할 수 있습니다.

## 특정 저장소 허용하기

가장 간단한 이미지 정책은 사용할 수 있는 저장소를 제한합니다. 개발자가 검토를 거치지 않은 임의의 이미지를 사용하는 것을 막습니다.

Alpine만 허용하는 정책을 만듭니다.

```rego title="Dockerfile.rego"
package docker

default allow := false

allow if input.local

allow if {
  input.image.repo == "alpine"
}

decision := {"allow": allow}
```

이 정책은 다음과 같이 동작합니다.

- 기본적으로 모든 입력을 거부합니다
- 로컬 빌드 컨텍스트를 허용합니다
- `alpine` 저장소의 모든 이미지를 허용합니다(모든 태그 또는 다이제스트)

Dockerfile로 테스트합니다.

```dockerfile title="Dockerfile"
FROM alpine
RUN echo "hello"
```

```console
$ docker build .
```

빌드가 성공합니다. `FROM ubuntu`로 바꿔 보세요.

```console
$ docker build .
```

`ubuntu`가 허용된 저장소와 일치하지 않으므로 빌드가 실패합니다.

## 시맨틱 버전 비교하기

Rego의 `semver` 함수를 사용해 이미지를 특정 버전 범위로 제한합니다.

```rego
package docker

default allow := false

allow if input.local

# Allow Go 1.21 or newer
allow if {
  input.image.repo == "golang"
  semver.is_valid(input.image.tag)
  semver.compare(input.image.tag, "1.21.0") >= 0
}

decision := {"allow": allow}
```

`semver.compare(a, b)` 함수는 시맨틱 버전을 비교하고 다음을 반환합니다.

- 버전 `a`가 `b`보다 작으면 `-1`
- 두 버전이 같으면 `0`
- 버전 `a`가 `b`보다 크면 `1`

비교하기 전에 `semver.is_valid()`를 사용해 태그가 유효한 시맨틱 버전인지 확인하세요.

특정 버전 범위로 제한합니다.

```rego
allow if {
  input.image.repo == "node"
  version := input.image.tag
  semver.is_valid(version)
  semver.compare(version, "20.0.0") >= 0  # 20.0.0 or newer
  semver.compare(version, "21.0.0") < 0   # older than 21.0.0
}
```

이렇게 하면 Node.js 20.x 버전만 허용됩니다. 이 패턴은 시맨틱 버전 관리를 사용하는 모든 이미지에 동작합니다.

이 `semver` 함수는 [OPA 정책 레퍼런스](https://www.openpolicyagent.org/docs/latest/policy-reference/#semver)에 문서화된 표준 Rego 내장 함수입니다.

## 다이제스트 참조 요구하기

`alpine:3.22` 같은 태그는 바뀔 수 있습니다. 누군가 같은 태그로 새 이미지를 푸시할 수 있기 때문입니다. `alpine@sha256:abc123...` 같은 다이제스트는 변경할 수 없습니다.

### 사용자에게 다이제스트 제공 요구하기

사용자가 Dockerfile에서 항상 다이제스트를 지정하도록 요구할 수 있습니다.

```rego
package docker

default allow := false

allow if input.local

allow if {
  input.image.isCanonical
}

decision := {"allow": allow}
```

`isCanonical` 필드는 사용자의 참조에 다이제스트가 포함되면 `true`입니다. 이 정책은 다음을 허용합니다.

```dockerfile
FROM alpine@sha256:4b7ce07002c69e8f3d704a9c5d6fd3053be500b7f1c69fc0d80990c2ad8dd412
```

하지만 `FROM alpine:3.22`처럼 태그만 있는 참조는 거부합니다.

### 특정 다이제스트로 고정하기

또는 (추가로) 사용자가 참조를 어떻게 작성했는지와 관계없이 이미지의 실제 다이제스트가 특정 값과 일치하는지 검증할 수 있습니다.

```rego
allow if {
  input.image.repo == "alpine"
  input.image.checksum == "sha256:4b7ce07002c69e8f3d704a9c5d6fd3053be500b7f1c69fc0d80990c2ad8dd412"
}

decision := {"allow": allow}
```

이 정책은 가져온 이미지의 실제 콘텐츠 다이제스트를 확인합니다. 다음 두 가지를 모두 허용합니다.

```dockerfile
FROM alpine:3.22
FROM alpine@sha256:4b7ce...
```

단, 해석된 이미지의 다이제스트가 지정한 것과 같아야 합니다. 중요한 베이스 이미지를 문제가 없다고 확인된 버전으로 고정할 때 유용합니다.

## 레지스트리 제한하기

빌드가 이미지를 가져올 수 있는 레지스트리를 제어합니다. 회사 정책을 강제하거나 신뢰할 수 있는 소스로 제한하는 데 도움이 됩니다.

```rego
package docker

default allow := false

allow if input.local

# Allow Docker Hub images
allow if {
  input.image.host == "docker.io"  # Docker Hub
  input.image.repo == "alpine"
}

# Allow images from internal registry
allow if {
  input.image.host == "registry.company.com"
}

decision := {"allow": allow}
```

`host` 필드에는 레지스트리 호스트 이름이 들어 있습니다. Docker Hub 이미지는 호스트 값으로 `"docker.io"`를 사용합니다. 다음으로 테스트합니다.

```dockerfile
FROM alpine                                    # Allowed (Docker Hub)
FROM registry.company.com/myapp:latest         # Allowed (company registry)
FROM ghcr.io/someorg/image:latest              # Denied (wrong registry)
```

레지스트리를 포함한 전체 경로가 필요하면 `fullRepo`를 사용합니다.

```rego
allow if {
  input.image.fullRepo == "docker.io/library/alpine"
}
```

## 플랫폼 제약 조건 검증하기

다중 아키텍처 이미지는 여러 운영 체제와 CPU 아키텍처를 지원합니다. 빌드를 특정 플랫폼으로 제한할 수 있습니다.

```rego
package docker

default allow := false

allow if input.local

allow if {
  input.image.os == "linux"
  input.image.arch in ["amd64", "arm64"]
}

decision := {"allow": allow}
```

이 정책은 다음과 같이 동작합니다.

- 지원되는 아키텍처를 목록으로 정의합니다
- `input.image.os`가 Linux와 일치하는지 확인합니다
- `input.image.arch`가 지원 목록에 있는지 검증합니다

`os`와 `arch` 필드는 이미지 매니페스트에서 가져오며 실제 이미지 플랫폼을 반영합니다. 이는 Docker의 자동 플랫폼 선택과 함께 동작합니다. 정책은 사용자가 지정한 것이 아니라 Buildx가 해석한 것을 검증합니다.

## 이미지 메타데이터 검사하기

이미지에는 환경 변수, 레이블, 작업 디렉터리 같은 메타데이터가 들어 있습니다. 이를 검증해 이미지가 요구 사항을 충족하는지 확인할 수 있습니다.

특정 환경 변수를 확인합니다.

```rego
package docker

default allow := false

allow if input.local

allow if {
  input.image.repo == "golang"
  input.image.workingDir == "/go"
  some ver in input.image.env
  startswith(ver, "GOLANG_VERSION=")
  some toolchain in input.image.env
  toolchain == "GOTOOLCHAIN=local"
}

decision := {"allow": allow}
```

이 정책은 다음을 확인해 공식 Go 이미지를 검증합니다.

- 작업 디렉터리가 `/go`인지
- 환경에 `GOLANG_VERSION`이 설정되어 있는지
- 환경에 `GOTOOLCHAIN=local`이 포함되어 있는지

`input.image.env` 필드는 `KEY=VALUE` 형식의 문자열 배열입니다. Rego의 `some` 반복을 사용해 배열을 검색하세요.

이미지 레이블을 확인합니다.

```rego
allow if {
  input.image.labels["org.opencontainers.image.vendor"] == "Example Corp"
  input.image.labels["org.opencontainers.image.version"] != ""
}
```

`labels` 필드는 맵이므로 대괄호 표기법으로 값에 접근합니다.

## 증명과 출처 증명 요구하기

최신 이미지에는 이미지가 어떻게 빌드되었는지에 대한 기계 판독 가능한 메타데이터인 [증명](../metadata/attestations/index.md)이 포함됩니다. [출처](../metadata/attestations/slsa-provenance.md) 증명은 빌드 과정을 설명하고, [SBOM](../metadata/attestations/sbom.md)은 안에 들어 있는 소프트웨어를 나열합니다.

출처 증명을 요구합니다.

```rego
package docker

default allow := false

allow if input.local

allow if {
  input.image.hasProvenance
}

decision := {"allow": allow}
```

`hasProvenance` 필드는 이미지에 출처 증명이나 SBOM [증명](../metadata/attestations/index.md)이 있으면 `true`입니다.

### 출처 증명 메타데이터 확인하기

`input.image.provenance`를 사용해 이미지가 어떻게 빌드되었는지 확인합니다. 예를 들어 모든 의존성이 기록된 밀폐형(hermetic) 빌드라고 선언하는 출처 증명을 요구할 수 있습니다.

```rego
package docker

default allow := false

allow if input.local

allow if {
  input.image.provenance.hermetic == true
  input.image.provenance.completeness.materials == true
}

decision := {"allow": allow}
```

필드가 누락된 이미지는 이 조건을 충족하지 못합니다. 그 밖의 출처 증명 필드에는 빌더 아이덴티티, 빌드 인수, 빌드 정의 소스가 있습니다. [출처 증명 입력 레퍼런스](inputs.md#inputimageprovenance)를 참고하세요. 증명의 출처를 신뢰해야 한다면 이 검사를 서명 검증과 함께 사용하세요.

## GitHub Actions 서명 검증하기

GitHub Actions로 빌드한 이미지의 경우 서명 메타데이터를 검사해 신뢰할 수 있는 워크플로에서 왔는지 검증합니다.

```rego
allow if {
  input.image.repo == "myapp"
  input.image.hasProvenance
  some sig in input.image.signatures
  valid_github_signature(sig)
}

# Helper to validate GitHub Actions signature
valid_github_signature(sig) if {
  sig.signer.certificateIssuer == "CN=sigstore-intermediate,O=sigstore.dev"
  sig.signer.issuer == "https://token.actions.githubusercontent.com"
  startswith(sig.signer.buildSignerURI, "https://github.com/myorg/")
  sig.signer.runnerEnvironment == "github-hosted"
}

decision := {"allow": allow}
```

이 패턴은 Sigstore 키 없는 서명을 사용하는 모든 GitHub Actions 워크플로에 동작합니다. 서명 메타데이터는 빌드의 출처에 대한 암호학적 증거를 제공합니다. 완전한 서명 검증 예는 [정책 예](examples.md)를 참고하세요.

## 출처 증명 자료 검증하기

이미지의 출처 증명은 `input.image.provenance.materials`를 통해 자체 빌드 의존성에 대한 메타데이터를 노출할 수 있습니다. 이를 사용하면 베이스 이미지의 레지스트리와 태그만 확인하는 데 그치지 않고 베이스 이미지의 소스를 확인할 수 있습니다.

다음 정책은 베이스 이미지의 출처 증명에 승인된 저장소와 커밋이 있는 Git 자료가 포함되도록 요구합니다.

```rego
package docker

default allow := false

allow if input.local

allow if {
  some material in input.image.provenance.materials
  material.git.remote == "https://github.com/myorg/base.git"
  material.git.commitChecksum == "0123456789abcdef0123456789abcdef01234567"
}

decision := {"allow": allow}
```

저장소와 커밋을 승인된 소스로 바꾸세요. 이 정책은 일치하는 자료가 하나 이상 있는지 확인하며, 다른 의존성은 제한하지 않습니다. 이미지 자료의 경우 그 출처 증명과 중첩된 자료도 검사할 수 있습니다. 지원되는 소스와 메타데이터 해석은 [자료 입력 레퍼런스](inputs.md#provenance-materials)를 참고하세요.

## 여러 검사 결합하기

실제 정책은 여러 검사를 결합하는 경우가 많습니다. 하나의 `allow` 규칙에 있는 여러 조건은 AND를 뜻하며 모두 참이어야 합니다.

```rego
package docker

default allow := false

allow if input.local

# Production images need everything
allow if {
  input.image.repo == "alpine"
  input.image.isCanonical
  input.image.hasProvenance
}

decision := {"allow": allow}
```

여러 `allow` 규칙은 OR를 뜻하며 어떤 규칙이든 일치하면 됩니다.

```rego
package docker

default allow := false

allow if input.local

# Allow Alpine with strict checks
allow if {
  input.image.repo == "alpine"
  input.image.isCanonical
}

# Allow Go with different checks
allow if {
  input.image.repo == "golang"
  input.image.workingDir == "/go"
}

decision := {"allow": allow}
```

이 패턴을 사용해 베이스 이미지마다 서로 다른 요구 사항을 적용하세요.

## 다음 단계

이제 빌드 정책에서 컨테이너 이미지를 검증하는 방법을 이해했습니다. 계속 배우려면 다음을 참고하세요.

- 소스 코드 입력은 [Git 저장소 검증](validate-git.md) 알아보기
- 완전한 정책 패턴은 [정책 예](examples.md) 살펴보기
- 서명 검증과 증명 확인은 [내장 함수](built-ins.md) 읽기
- 사용 가능한 모든 이미지 필드는 [입력 레퍼런스](inputs.md) 확인하기
