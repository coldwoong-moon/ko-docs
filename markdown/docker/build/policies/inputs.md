<!-- 원문: https://docs.docker.com/build/policies/inputs/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 입력 레퍼런스

Buildx는 정책을 평가할 때 `input` 객체로 빌드 입력에 대한 정보를 제공합니다. `input`의 구조는 Dockerfile이 참조하는 자원의 유형에 따라 다릅니다.

## 입력 유형

빌드 입력은 다음과 같이 Dockerfile 명령어에 대응합니다.

| Dockerfile 명령어                       | 입력 유형 | 접근 패턴      |
| --------------------------------------- | --------- | -------------- |
| `FROM alpine:latest`                    | 이미지    | `input.image`  |
| `COPY --from=builder /app /app`         | 이미지    | `input.image`  |
| `ADD https://example.com/file.tar.gz /` | HTTP      | `input.http`   |
| `RUN curl https://example.com/`         | HTTP      | `input.http`   |
| `ADD git@github.com:user/repo.git /src` | Git       | `input.git`    |
| 빌드 컨텍스트(`.`)                      | 로컬      | `input.local`  |

각 입력 유형에는 정책 평가에 사용할 수 있는 고유한 필드가 있습니다.

## HTTP 입력

HTTP 입력은 `ADD` 명령어를 사용해 HTTP나 HTTPS로 내려받는 파일, 또는 BuildKit의 프록시가 활성화된 경우 `RUN` 명령어에서 보내는 요청을 나타냅니다. [빌드 단계에서 URL 차단하기](usage.md#block-urls-in-build-steps)를 참고하세요.

### Dockerfile 예

```dockerfile
FROM alpine
ADD --checksum=sha256:abc123... https://example.com/app.tar.gz /app.tar.gz
```

### 사용 가능한 필드

#### `input.http.url`

자원의 전체 URL입니다.

```rego
allow if {
    input.http.url == "https://example.com/app.tar.gz"
}
```

#### `input.http.schema`

URL 스킴(`http` 또는 `https`)입니다.

```rego
# Require HTTPS for all downloads
allow if {
    input.http.schema == "https"
}
```

#### `input.http.host`

URL의 호스트 이름입니다.

```rego
# Allow downloads from approved domains
allow if {
    input.http.host == "cdn.example.com"
}
```

#### `input.http.path`

URL의 경로 부분입니다.

```rego
allow if {
    startswith(input.http.path, "/releases/")
}
```

#### `input.http.checksum`

`ADD --checksum=...`로 지정한 체크섬이 있으면 그 값입니다. 체크섬을 제공하지 않았으면 빈 문자열입니다.

```rego
# Require checksums for all downloads
allow if {
    input.http.checksum != ""
}
```

#### `input.http.hasAuth`

요청에 인증(HTTP 기본 인증 또는 Bearer 토큰)이 포함되는지 나타내는 불리언입니다.

```rego
# Require authentication for internal servers
allow if {
    input.http.host == "internal.company.com"
    input.http.hasAuth
}
```

## 이미지 입력

이미지 입력은 `FROM` 명령어나 `COPY --from` 참조의 컨테이너 이미지를 나타냅니다.

### Dockerfile 예

```dockerfile
FROM alpine:3.19@sha256:abc123...
COPY --from=builder:latest /app /app
```

### 사용 가능한 필드

#### `input.image.ref`

Dockerfile에 작성된 그대로의 전체 이미지 참조입니다.

```rego
allow if {
    input.image.ref == "alpine:3.19@sha256:abc123..."
}
```

#### `input.image.host`

레지스트리 호스트 이름입니다. Docker Hub 이미지는 `"docker.io"`를 사용합니다.

```rego
# Only allow Docker Hub images
allow if {
    input.image.host == "docker.io"
}

# Only allow images from GitHub Container Registry
allow if {
    input.image.host == "ghcr.io"
}
```

#### `input.image.repo`

레지스트리 호스트를 제외한 저장소 이름입니다.

```rego
allow if {
    input.image.repo == "library/alpine"
}
```

#### `input.image.fullRepo`

레지스트리 호스트를 포함한 전체 저장소 경로입니다.

```rego
allow if {
    input.image.fullRepo == "docker.io/library/alpine"
}
```

#### `input.image.tag`

참조의 태그 부분입니다. 다이제스트 참조를 사용하면 비어 있습니다.

```rego
# Allow only specific tags
allow if {
    input.image.tag == "3.19"
}
```

#### `input.image.isCanonical`

참조가 다이제스트(`@sha256:...`)를 사용하는지 나타내는 불리언입니다.

```rego
# Require digest references
allow if {
    input.image.isCanonical
}
```

#### `input.image.checksum`

이미지 매니페스트의 SHA256 다이제스트입니다.

```rego
allow if {
    input.image.checksum == "sha256:abc123..."
}
```

#### `input.image.platform`

다중 플랫폼 이미지의 타깃 플랫폼입니다.

```rego
allow if {
    input.image.platform == "linux/amd64"
}
```

#### `input.image.os`

이미지 구성의 운영 체제입니다.

```rego
allow if {
    input.image.os == "linux"
}
```

#### `input.image.arch`

이미지 구성의 CPU 아키텍처입니다.

```rego
allow if {
    input.image.arch == "amd64"
}
```

#### `input.image.hasProvenance`

이미지에 출처 증명이 있는지 나타내는 불리언입니다.

```rego
# Require provenance for production images
allow if {
    input.image.hasProvenance
}
```

#### `input.image.provenance`

이미지의 SLSA 출처 증명에서 파싱한 메타데이터입니다. Buildx는 SLSA v0.2와 v1 프레디케이트를 지원합니다. 필드는 증명이 기록한 내용에 따라 다르며, 필드가 없는 것은 불리언 값 `false`와 같지 않습니다.

| 필드 | 설명 |
| ---- | ---- |
| `predicateType` | SLSA 출처 증명 프레디케이트 URI입니다. |
| `buildType` | 빌드 프로세스의 식별자입니다. |
| `builderID` | 증명에 기록된 빌더 식별자입니다. |
| `invocationID` | 빌드 호출의 식별자입니다. |
| `startedOn`, `finishedOn` | RFC 3339 형식의 빌드 타임스탬프입니다. |
| `configSource.uri` | 빌드 정의가 들어 있는 소스의 URI입니다. |
| `configSource.digest` | 소스 다이제스트 알고리즘과 값의 맵입니다. |
| `configSource.path` | 소스 안의 빌드 정의 경로입니다. |
| `frontend` | 빌드에 사용한 BuildKit 프런트엔드입니다. |
| `buildArgs` | 빌드 인수 이름과 값의 맵입니다. |
| `rawArgs` | `build-arg:` 접두사를 포함한 프런트엔드 인수의 맵입니다. |
| `reproducible` | 증명이 빌드를 재현 가능하다고 선언하는지 여부입니다. |
| `hermetic` | 증명이 빌드를 밀폐형(hermetic)이라고 선언하는지 여부입니다. |
| `completeness.parameters` | 빌드 매개변수가 완전히 기록되었는지 여부입니다. |
| `completeness.environment` | 환경이 완전히 기록되었는지 여부입니다(v0.2). |
| `completeness.materials` | 빌드 의존성이 완전히 기록되었는지 여부입니다. |

예를 들어 빌드가 밀폐형이라고 선언하고 모든 의존성을 기록한 증명을 요구하려면 다음과 같이 합니다.

```rego
allow if {
    input.image.provenance.hermetic == true
    input.image.provenance.completeness.materials == true
}
```

정책 평가 중에 이 필드에 접근하면 필요에 따라 출처 증명 메타데이터가 해석됩니다. 정책을 평가하지 않고 검사하려면 필드를 명시적으로 요청합니다.

```console
$ docker buildx policy eval --print --fields image.provenance \
    docker-image://registry.example.com/team/app:latest
```

이 필드는 증명에 담긴 주장을 설명합니다. 누가 증명을 만들었는지 검증하려면 이미지의 [증명 서명](#inputimagesignatures)도 확인하세요.

#### `input.image.labels`

이미지 구성의 이미지 레이블 맵입니다.

```rego
# Check for specific labels
allow if {
    input.image.labels["org.opencontainers.image.vendor"] == "Example Corp"
}
```

#### `input.image.signatures`

증명 서명의 배열입니다. 배열의 각 서명에는 다음 필드가 있습니다.

- `kind`: 서명 종류(예: `"docker-github-builder"`, `"self-signed"`)
- `type`: 서명 유형(예: `"bundle-v0.3"`, `"simplesigning-v1"`)
- `timestamps`: 투명성 로그의 신뢰할 수 있는 타임스탬프
- `dockerReference`: Docker 이미지 참조
- `isDHI`: Docker Hardened Image인지 나타내는 불리언
- `signer`: Sigstore 인증서 세부 정보

```rego
# Require at least one signature
allow if {
    count(input.image.signatures) > 0
}
```

Sigstore 서명의 경우 `signer` 객체가 서명 워크플로의 자세한 인증서 정보를 제공합니다.

- `certificateIssuer`: 인증서 발급자
- `subjectAlternativeName`: 인증서의 주체 대체 이름
- `buildSignerURI`: 빌드 서명자의 URI
- `buildSignerDigest`: 빌드 서명자의 다이제스트
- `runnerEnvironment`: CI/CD 러너 환경
- `sourceRepositoryURI`: 소스 저장소 URL
- `sourceRepositoryDigest`: 소스 저장소 다이제스트
- `sourceRepositoryRef`: 소스 저장소 ref(브랜치/태그)
- `sourceRepositoryIdentifier`: 소스 저장소 식별자
- `sourceRepositoryOwnerURI`: 저장소 소유자 URI
- `buildConfigURI`: 빌드 구성 URI
- `buildTrigger`: 빌드를 트리거한 것
- `runInvocationURI`: CI/CD 실행 호출 URI

```rego
# Require signatures from GitHub Actions
allow if {
    some sig in input.image.signatures
    sig.signer.runnerEnvironment == "github-hosted"
    startswith(sig.signer.sourceRepositoryURI, "https://github.com/myorg/")
}
```

### 출처 증명 자료

`input.image.provenance.materials`에는 이미지의 출처 증명에 기록된 빌드 의존성이 들어 있습니다. 각 항목은 직접 빌드 입력에 사용하는 것과 같은 `image`, `git` 또는 `http` 필드가 있는 입력 객체입니다.

예를 들어 베이스 이미지를 빌드하는 데 사용한 Git 저장소를 검사하려면 다음과 같이 합니다.

```rego
allow if {
    some material in input.image.provenance.materials
    material.git.host == "github.com"
    material.git.remote == "https://github.com/myorg/base.git"
}
```

이미지 자료는 자체 `image.provenance.materials` 배열을 가질 수 있습니다. 중첩된 필드에 접근하면 필요에 따라 해당 의존성의 메타데이터가 해석됩니다. Buildx는 이미지, Git, HTTP 자료 소스를 지원하며, 지원되지 않는 자료 URI는 경고와 함께 건너뜁니다. 상위 이미지를 확인한다고 해서 규칙이 모든 자료에 자동으로 적용되지는 않습니다. 검증해야 하는 의존성에 대해 명시적인 조건을 작성하세요.

정책을 평가하지 않고 중첩된 필드를 검사하려면 `--fields`를 사용합니다.

```console
$ docker buildx policy eval --print \
    --fields 'image.provenance.materials[0].git.commitChecksum' \
    docker-image://registry.example.com/team/base:latest
```

이 예는 첫 번째 자료의 Git 메타데이터를 요청합니다. 검사하려는 자료의 인덱스와 필드를 선택하세요.

## Git 입력

Git 입력은 `ADD` 명령어에서 참조하거나 빌드 컨텍스트로 사용하는 Git 저장소를 나타냅니다.

### Dockerfile 예

```dockerfile
ADD git@github.com:moby/buildkit.git#v0.12.0 /src
```

### 사용 가능한 필드

#### `input.git.schema`

URL 스킴(`https`, `http`, `git` 또는 `ssh`)입니다.

```rego
# Require HTTPS for Git clones
allow if {
    input.git.schema == "https"
}
```

#### `input.git.host`

Git 호스트(예: `github.com`, `gitlab.com`)입니다.

```rego
allow if {
    input.git.host == "github.com"
}
```

#### `input.git.remote`

전체 Git URL입니다.

```rego
allow if {
    input.git.remote == "https://github.com/moby/buildkit.git"
}
```

#### `input.git.ref`

Git 참조입니다.

```rego
allow if {
    input.git.ref == "refs/heads/master"
}
```

#### `input.git.tagName`

참조가 태그이면 태그 이름입니다.

```rego
# Only allow version tags
allow if {
    regex.match(`^v[0-9]+\.[0-9]+\.[0-9]+$`, input.git.tagName)
}
```

#### `input.git.branch`

참조가 브랜치이면 브랜치 이름입니다.

```rego
allow if {
    input.git.branch == "main"
}
```

#### `input.git.subDir`

저장소 안의 하위 디렉터리 경로가 지정된 경우 그 경로입니다.

```rego
# Ensure clones are from the root
allow if {
    input.git.subDir == ""
}
```

#### `input.git.isCommitRef`

참조가 (브랜치나 태그 이름이 아니라) 커밋 SHA인지 나타내는 불리언입니다.

```rego
# Require commit SHAs for production
allow if {
    input.env.target == "production"
    input.git.isCommitRef
}
```

#### `input.git.checksum`

Git 참조의 체크섬입니다. 커밋 참조와 브랜치에서는 커밋 해시입니다. 주석이 달린 태그에서는 태그 객체 해시입니다.

```rego
allow if {
    input.git.checksum == "abc123..."
}
```

#### `input.git.commitChecksum`

참조가 가리키는 커밋 해시입니다. 주석이 달린 태그에서는 `checksum`(태그 객체 해시)과 다릅니다. 커밋 참조와 브랜치에서는 `checksum`과 같습니다.

```rego
allow if {
    input.git.commitChecksum == "abc123..."
}
```

#### `input.git.isAnnotatedTag`

참조가 (경량 태그가 아니라) 주석이 달린 태그인지 나타내는 불리언입니다.

```rego
# Require annotated tags
allow if {
    input.git.tagName != ""
    input.git.isAnnotatedTag
}
```

#### `input.git.commit`

커밋 메타데이터가 들어 있는 객체입니다.

- `author`: 작성자의 이름, 이메일, 시점
- `committer`: 커미터의 이름, 이메일, 시점
- `message`: 커밋 메시지
- `pgpSignature`: 서명된 경우 PGP 서명 세부 정보
- `sshSignature`: 서명된 경우 SSH 서명 세부 정보

```rego
# Check commit author
allow if {
    input.git.commit.author.email == "maintainer@example.com"
}
```

#### `input.git.tag`

주석이 달린 태그의 태그 메타데이터가 들어 있는 객체입니다.

- `tagger`: 태그 작성자의 이름, 이메일, 시점
- `message`: 태그 메시지
- `pgpSignature`: 서명된 경우 PGP 서명 세부 정보
- `sshSignature`: 서명된 경우 SSH 서명 세부 정보

```rego
# Require signed tags
allow if {
    input.git.tag.pgpSignature != null
}
```

## 로컬 입력

로컬 입력은 빌드 컨텍스트 디렉터리를 나타냅니다.

### 사용 가능한 필드

#### `input.local.name`

로컬 컨텍스트의 이름 또는 경로입니다.

```rego
allow if {
    input.local.name == "."
}
```

로컬 입력은 보통 원격 입력보다 덜 제한되지만, 컨텍스트 요구 사항을 강제하는 정책을 작성할 수도 있습니다.

## 환경 필드

`input.env` 객체는 특정 자원 유형에 한정되지 않고, 사용자가 빌드를 호출할 때 설정한 빌드 구성 정보를 제공합니다.

### 사용 가능한 필드

#### `input.env.filename`

빌드 중인 Dockerfile의 이름입니다.

```rego
# Stricter rules for production Dockerfile
allow if {
    input.env.filename == "Dockerfile"
    input.image.isCanonical
}

# Relaxed rules for development
allow if {
    input.env.filename == "Dockerfile.dev"
}
```

#### `input.env.target`

다단계 빌드의 빌드 타깃입니다.

```rego
# Require signing only for release builds
allow if {
    input.env.target == "release"
    input.git.tagName != ""
    verify_git_signature(input.git.tag, "maintainer.asc")
}
```

#### `input.env.depth`

출처 증명 자료 트리에서 입력의 깊이입니다. 직접 빌드 입력의 깊이는 `0`이고, 그 자료의 깊이는 `1`이며, 중첩된 자료마다 깊이가 1씩 늘어납니다. 예를 들어 `input.image.provenance.materials`를 순회할 때 `material.env.depth`에 접근할 수 있습니다.

#### `input.env.args`

`--build-arg`로 전달한 빌드 인수입니다. 키로 특정 인수에 접근합니다.

```rego
# Check build argument values
allow if {
    input.env.args.ENVIRONMENT == "production"
    input.image.hasProvenance
}
```

## 다음 단계

- 입력 속성을 확인하고 검증하는 내장 도우미 함수는 [내장 함수](built-ins.md)를 참고하세요.
- 일반적인 패턴은 [정책 예](examples.md)를 살펴보세요.
- 고급 정책 로직은 [Rego](https://www.openpolicyagent.org/docs/latest/policy-language/)에 대해 읽어 보세요.
