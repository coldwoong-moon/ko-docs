<!-- 원문: https://docs.docker.com/build/policies/examples/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 정책 템플릿과 예

이 페이지에서는 복사해서 수정할 수 있는 완전히 동작하는 정책 예를 제공합니다. 예는 두 부분으로 나뉩니다. 빠르게 도입할 수 있는 시작용 정책과 포괄적인 보안을 위한 프로덕션 템플릿입니다.

정책이 처음이라면 튜토리얼인 [소개](intro.md), [이미지 검증](validate-images.md), [Git 검증](validate-git.md)부터 시작하세요. 해당 페이지에서는 개별 기법을 가르칩니다. 이 페이지에서는 그 기법을 결합한 완전한 정책을 보여 줍니다.

## 예를 사용하는 방법

1. 정책 코드를 Dockerfile 옆의 `Dockerfile.rego` 파일에 복사합니다.
2. todo 주석을 특정 값에 맞게 사용자 지정합니다.
3. `docker build .`을 실행해 정책이 예상대로 동작하는지 테스트합니다.
4. 팀의 필요에 맞게 다듬습니다.

### Bake에서 예 사용하기

이 정책은 `docker buildx build`와 `docker buildx bake`에서 모두 동작합니다. Bake에서는 정책을 Dockerfile과 함께 두면 자동으로 로드됩니다. 추가 정책을 사용하려면 다음과 같이 합니다.

```hcl
target "default" {
  dockerfile = "Dockerfile"
  policy = ["extra.rego"]
}
```

Bake 통합에 대한 자세한 내용은 [사용 가이드](usage.md)를 참고하세요.

## 시작하기

이 정책은 사용자 지정이 거의 또는 전혀 없이 바로 동작합니다. 정책을 빠르게 도입하고 팀에 그 가치를 보여 줄 때 사용하세요.

### 개발 친화적인 기준 정책

일반적인 개발 워크플로를 허용하면서 명백한 보안 문제를 차단하는 관대한 정책입니다.

```rego
package docker

default allow := false

allow if input.local
allow if input.git

# Allow common public registries
allow if {
  input.image.host == "docker.io"  # Docker Hub
}

allow if {
  input.image.host == "ghcr.io"  # GitHub Container Registry
}

allow if {
  input.image.host == "dhi.io"  # Docker Hardened Images
}

# Require HTTPS for all downloads
allow if {
  input.http.schema == "https"
}

decision := {"allow": allow}
```

이 정책은 로컬 컨텍스트와 Git 컨텍스트, Docker Hub, GitHub Container Registry, [Docker Hardened Images](https://docs.docker.com/dhi/)의 이미지, HTTPS를 통한 `ADD` 다운로드를 허용합니다. HTTP 다운로드와 비표준 레지스트리는 차단합니다.

사용 시점: 정책을 처음 사용하는 팀의 출발점입니다. 개발 워크플로를 방해하지 않으면서 기본적인 보안을 제공합니다.

### 레지스트리 허용 목록

빌드가 이미지를 가져올 수 있는 레지스트리를 제어합니다.

```rego
package docker

default allow := false

allow if input.local

# TODO: Add your internal registry hostname
allowed_registries := ["docker.io", "ghcr.io", "dhi.io", "registry.company.com"]

allow if {
  input.image.host in allowed_registries
}

# Allow mirrored DHI images from Docker Hub (DHI Enterprise users)
# TODO: Replace with your organization namespace
allow if {
  input.image.host == "docker.io"
  startswith(input.image.repo, "myorg/dhi-")
}

deny_msg contains msg if {
  not allow
  input.image
  msg := sprintf("registry %s is not in the allowlist", [input.image.host])
}

decision := {"allow": allow, "deny_msg": deny_msg}
```

이 정책은 승인된 레지스트리에서만 이미지를 가져오도록 제한합니다. 목록을 사용자 지정하고 내부 레지스트리를 추가하세요. DHI Enterprise 구독이 있고 Docker Hardened Images를 Docker Hub에 미러링했다면, 조직 네임스페이스의 이미지를 허용하는 규칙을 추가하세요.

사용 시점: 승인된 이미지 소스에 대한 회사 정책을 강제할 때 사용합니다. 개발자가 임의의 공개 레지스트리를 사용하는 것을 막습니다.

### 베이스 이미지를 다이제스트로 고정하기

재현 가능한 빌드를 위해 다이제스트 참조를 요구합니다.

```rego
package docker

default allow := false

allow if input.local

# Require digest references for all images
allow if {
  input.image.isCanonical
}

deny_msg contains msg if {
  not allow
  input.image
  msg := sprintf("image %s must use digest reference (e.g., @sha256:...)", [input.image.ref])
}

decision := {"allow": allow, "deny_msg": deny_msg}
```

이 정책은 이미지가 `alpine:3.19` 같은 태그 대신 `alpine@sha256:abc123...` 같은 다이제스트 참조를 사용하도록 요구합니다. 다이제스트는 변경할 수 없습니다. 같은 다이제스트는 항상 같은 이미지 내용으로 해석됩니다.

사용 시점: 빌드 재현성을 보장할 때 사용합니다. 업스트림 태그가 업데이트될 때 빌드가 깨지는 것을 막습니다. 일부 환경에서는 규정 준수를 위해 필요합니다.

### 외부 의존성 제어하기

빌드 중에 내려받는 의존성을 특정 버전으로 고정합니다.

```rego
package docker

default allow := false

allow if input.local

# Allow any image (add restrictions as needed)
allow if input.image

# TODO: Add your allowed Git repositories and tags
allowed_repos := {
  "https://github.com/moby/buildkit.git": ["v0.26.1", "v0.27.0"],
}
# Only allow Git input from allowed_repos
allow if {
  some repo, versions in allowed_repos
  input.git.remote == repo
  input.git.tagName in versions
}

# TODO: Add your allowed downloads
allow if {
  input.http.url == "https://example.com/app-v1.0.tar.gz"
}

decision := {"allow": allow}
```

이 정책은 외부 의존성에 대한 허용 목록을 만듭니다. 승인된 버전 태그가 있는 Git 저장소와 URL을 추가하세요.

사용 시점: 빌드에서 사용할 수 있는 외부 의존성을 제어할 때 사용합니다. 빌드가 임의의 버전이나 검증되지 않은 다운로드를 가져오는 것을 막습니다.

## 프로덕션 템플릿

이 템플릿은 포괄적인 보안 패턴을 보여 줍니다. 사용자 지정이 필요하지만 프로덕션 환경의 모범 사례를 담고 있습니다.

### 이미지 증명과 출처

이미지에 신뢰할 수 있는 빌더의 출처 증명이 있도록 요구합니다.

```rego
package docker

default allow := false

allow if input.local

# TODO: Add your repository names
allowed_repos := ["myorg/backend", "myorg/frontend", "myorg/worker"]

# Production images need full attestations
allow if {
  some repo in allowed_repos
  input.image.repo == repo
  input.image.hasProvenance
  some sig in input.image.signatures
  trusted_github_builder(sig, repo)
}

# Helper to validate GitHub Actions build from main branch
trusted_github_builder(sig, repo) if {
  sig.signer.certificateIssuer == "CN=sigstore-intermediate,O=sigstore.dev"
  sig.signer.issuer == "https://token.actions.githubusercontent.com"
  startswith(sig.signer.buildSignerURI, sprintf("https://github.com/myorg/%s/.github/workflows/", [repo]))
  sig.signer.sourceRepositoryRef == "refs/heads/main"
  sig.signer.runnerEnvironment == "github-hosted"
}

# Allow Docker Hardened Images with built-in attestations
allow if {
  input.image.host == "dhi.io"
  input.image.isCanonical
  input.image.hasProvenance
}

# Allow official base images with digests
allow if {
  input.image.repo == "alpine"
  input.image.host == "docker.io"
  input.image.isCanonical
}

decision := {"allow": allow}
```

이 템플릿은 애플리케이션 이미지에 출처 증명이 있고, 메인 브랜치에서 GitHub Actions로 빌드되었는지 검증합니다. Docker Hardened Images는 기본적으로 포괄적인 증명을 포함하므로 다이제스트를 사용하면 허용됩니다. 다른 베이스 이미지는 다이제스트를 사용해야 합니다.

다음 항목을 사용자 지정하세요.

- `allowed_repos`를 사용하는 이미지 이름으로 바꾸기
- `trusted_github_builder()`의 조직 이름 업데이트하기
- 사용하는 다른 베이스 이미지에 대한 규칙 추가하기

사용 시점: 프로덕션 배포에 공급망 보안을 강제할 때 사용합니다. 이미지가 감사 가능한 출처 정보를 갖추고 신뢰할 수 있는 CI/CD 파이프라인에서 빌드되도록 보장합니다.

### 서명된 Git 릴리스

Git 의존성에 신뢰할 수 있는 관리자의 서명된 태그를 강제합니다.

```rego
package docker

default allow := false

allow if input.local

allow if input.image

# TODO: Replace with your repository URL
is_buildkit if {
    input.git.remote == "https://github.com/moby/buildkit.git"
}

is_version_tag if {
    is_buildkit
    regex.match(`^v[0-9]+\.[0-9]+\.[0-9]+$`, input.git.tagName)
}

# Version tags must be signed
allow if {
    is_version_tag
    input.git.tagName != ""
    verify_git_signature(input.git.tag, "maintainers.asc")
}

# Allow unsigned refs for development
allow if {
    is_buildkit
    not is_version_tag
}

decision := {"allow": allow}
```

이 템플릿은 프로덕션 릴리스 태그가 신뢰할 수 있는 관리자의 서명을 갖추도록 요구합니다. 개발 브랜치와 커밋은 서명되지 않아도 됩니다.

설정 방법은 다음과 같습니다.

1. 관리자의 PGP 공개 키를 `maintainers.asc`로 내보냅니다.

    ```console
    $ gpg --export --armor user1@example.com user2@example.com > maintainers.asc
    ```

2. `maintainers.asc`를 정책 파일과 같은 디렉터리에 둡니다.

다음 항목을 사용자 지정하세요.

- `is_buildkit`의 저장소 URL 바꾸기
- PGP 키링 파일의 관리자 업데이트하기
- 필요하면 버전 태그 정규식 패턴 조정하기

사용 시점: 프로덕션 의존성이 서명된 릴리스에서 왔는지 검증할 때 사용합니다. 침해된 릴리스나 승인되지 않은 업데이트로부터 보호합니다.

### 다중 레지스트리 정책

내부 레지스트리와 외부 레지스트리에 서로 다른 검증 규칙을 적용합니다.

```rego
package docker

default allow := false

allow if input.local

# TODO: Replace with your internal registry hostname
internal_registry := "registry.company.com"

# Internal registry: basic validation
allow if {
  input.image.host == internal_registry
}

# External registries: strict validation
allow if {
  input.image.host != internal_registry
  input.image.host != ""
  input.image.isCanonical
  input.image.hasProvenance
}

# Docker Hub: allowlist specific images
allow if {
  input.image.host == "docker.io"
  # TODO: Add your approved base images
  input.image.repo in ["alpine", "golang", "node"]
  input.image.isCanonical
}

# Docker Hardened Images: trusted by default with built-in attestations
allow if {
  input.image.host == "dhi.io"
  input.image.isCanonical
}

decision := {"allow": allow}
```

이 템플릿은 내부 이미지 소스와 외부 이미지 소스 사이의 신뢰 경계를 정의합니다. 내부 이미지에는 최소한의 검증만 필요하고, 외부 이미지에는 다이제스트와 출처 증명이 필요합니다. `dhi.io`의 Docker Hardened Images는 포괄적인 증명과 보안 보장을 포함하므로 신뢰할 수 있는 것으로 취급합니다.

다음 항목을 사용자 지정하세요.

- 내부 레지스트리의 호스트 이름 설정하기
- 승인된 Docker Hub 베이스 이미지 추가하기
- 보안 정책에 따라 검증 요구 사항 조정하기

사용 시점: 내부 레지스트리가 있고 내부 소스와 외부 소스에 서로 다른 규칙이 필요한 조직에 적합합니다. 보안과 실용적인 워크플로 요구 사이에서 균형을 잡습니다.

### 다중 환경 정책

빌드 타깃이나 스테이지에 따라 서로 다른 규칙을 적용합니다. 예를 들면 다음과 같습니다.

```rego
package docker

default allow := false

allow if input.local

# TODO: Define your environment detection logic
is_production if {
  input.env.target == "production"
}

is_development if {
  input.env.target == "development"
}

# Production: strict rules - only digest images with provenance
allow if {
  is_production
  input.image.isCanonical
  input.image.hasProvenance
}

# Development: permissive rules - any image
allow if {
  is_development
  input.image
}

# Staging inherits production rules (default target detection)
allow if {
  not is_production
  not is_development
  input.image.isCanonical
}

decision := {"allow": allow}
```

이 템플릿은 빌드 타깃을 사용해 서로 다른 검증 수준을 적용합니다. 프로덕션에는 증명과 다이제스트가 필요하고, 개발은 관대하며, 스테이징은 중간 수준의 규칙을 사용합니다.

다음 항목을 사용자 지정하세요.

- 환경 감지 로직(타깃 이름, 빌드 인수 등) 업데이트하기
- 각 환경의 검증 요구 사항 조정하기
- 필요에 따라 환경 추가하기

사용 시점: 배포 단계마다 별도의 빌드 구성을 사용하는 팀에 적합합니다. 프로덕션에는 엄격한 규칙을 강제하면서 개발에서는 유연성을 허용합니다.

### 완전한 의존성 고정

모든 입력 유형에서 외부 의존성을 모두 특정 버전으로 고정합니다.

```rego
package docker

default allow := false

allow if input.local

# TODO: Add your pinned images with exact digests
# Docker Hub images use docker.io as host
allowed_dockerhub := {
  "alpine": "sha256:4b7ce07002c69e8f3d704a9c5d6fd3053be500b7f1c69fc0d80990c2ad8dd412",
  "golang": "sha256:abc123...",
}

allow if {
  input.image.host == "docker.io"
  some repo, digest in allowed_dockerhub
  input.image.repo == repo
  input.image.checksum == digest
}

# TODO: Add your pinned DHI images
allowed_dhi := {
  "python": "sha256:def456...",
  "node": "sha256:ghi789...",
}

allow if {
  input.image.host == "dhi.io"
  some repo, digest in allowed_dhi
  input.image.repo == repo
  input.image.checksum == digest
}

# TODO: Add your pinned Git dependencies
allowed_git := {
  "https://github.com/moby/buildkit.git": {
    "tag": "v0.26.1",
    "commit": "abc123...",
  },
}

allow if {
  some url, version in allowed_git
  input.git.remote == url
  input.git.tagName == version.tag
  input.git.commitChecksum == version.commit
}

# TODO: Add your pinned HTTP downloads
allowed_downloads := {
  "https://releases.example.com/app-v1.0.tar.gz": "sha256:def456...",
}

allow if {
  some url, checksum in allowed_downloads
  input.http.url == url
  input.http.checksum == checksum
}

decision := {"allow": allow}
```

이 템플릿은 모든 외부 의존성을 암호학적 검증과 함께 정확한 버전으로 고정합니다. 이미지는 다이제스트를, Git 저장소는 커밋 SHA를, 다운로드는 체크섬을 사용합니다.

다음 항목을 사용자 지정하세요.

- 모든 의존성을 정확한 버전/체크섬과 함께 추가하기
- 의존성을 업데이트할 때 이 파일 유지 관리하기
- CI/CD로 업데이트를 자동화하는 방안 고려하기

사용 시점: 최대한의 재현성과 보안이 필요할 때 사용합니다. 빌드가 항상 모든 의존성의 정확한 버전을 사용하도록 보장합니다. 보안 수준이 높거나 규제를 받는 환경에 필요합니다.

### 수동 서명 검증

서명 메타데이터 필드를 검사해 이미지 서명을 검증합니다.

```rego
package docker

default allow := false

allow if input.local

# Require valid GitHub Actions signatures
allow if {
    input.image
    input.image.hasProvenance
    some sig in input.image.signatures
    valid_github_signature(sig)
}

# Helper function to validate GitHub Actions signature
valid_github_signature(sig) if {
    # Sigstore keyless signing
    sig.signer.certificateIssuer == "CN=sigstore-intermediate,O=sigstore.dev"
    sig.signer.issuer == "https://token.actions.githubusercontent.com"

    # TODO: Replace with your organization
    startswith(sig.signer.buildSignerURI, "https://github.com/myorg/.github/workflows/")
    startswith(sig.signer.sourceRepositoryURI, "https://github.com/myorg/")

    # Verify GitHub hosted runner
    sig.signer.runnerEnvironment == "github-hosted"

    # Require timestamp
    count(sig.timestamps) > 0
}

decision := {"allow": allow}
```

이 정책은 이미지가 Sigstore 키 없는 서명을 사용해 GitHub Actions로 빌드되었는지 검증합니다.

다음 항목을 사용자 지정하세요.

- `myorg`를 사용하는 GitHub 조직으로 바꾸기
- 워크플로 경로 제한 조정하기
- 필요에 따라 서명 필드 검사 추가하기

사용 시점: 이미지가 개발자가 수동으로 푸시한 것이 아니라 검증 가능한 서명과 함께 CI/CD로 빌드되도록 강제할 때 사용합니다.

## 다음 단계

- 정책의 단위 테스트 작성하기: [빌드 정책 테스트하기](testing.md)
- 서명 검증과 증명 확인에 대한 [내장 함수](built-ins.md) 살펴보기
- 검증할 수 있는 모든 필드는 [입력 레퍼런스](inputs.md)에서 확인하기
- 자세한 설명은 튜토리얼 읽기: [소개](intro.md), [이미지 검증](validate-images.md), [Git 검증](validate-git.md)
