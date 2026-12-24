<!-- 원문: https://docs.docker.com/build/policies/validate-git/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Git 저장소 검증하기

Git 저장소는 Docker 빌드에서 소스 코드 입력으로 자주 등장합니다. `ADD` 명령어로 저장소를 복제할 수 있고, 빌드 컨텍스트가 Git URL을 참조할 수 있습니다. 이 입력을 검증하면 신뢰할 수 있는 소스의 검증된 버전으로 빌드하고 있음을 보장할 수 있습니다.

이 가이드에서는 기본적인 버전 고정부터 서명된 커밋과 태그 검증까지, Git 입력을 검증하는 정책을 작성하는 방법을 알려 줍니다.

## 사전 요구 사항

[소개](intro.md)에서 다룬 정책의 기초, 즉 정책 파일 만들기, 기본 Rego 구문, 빌드 중에 정책이 평가되는 방식을 이해하고 있어야 합니다.

## Git 입력이란?

Git 입력은 Git 저장소를 참조하는 `ADD` 명령어에서 옵니다.

```dockerfile
# Clone a specific tag
ADD https://github.com/moby/buildkit.git#v0.26.1 /buildkit

# Clone a branch
ADD https://github.com/user/repo.git#main /src

# Clone a commit
ADD https://github.com/user/repo.git#abcde123 /src
```

다음과 같이 빌드하면 빌드 컨텍스트도 Git 저장소가 될 수 있습니다.

```console
$ docker build https://github.com/user/repo.git#main
```

각 Git 참조는 정책 평가를 트리거합니다. 정책은 저장소 URL을 검사하고, 버전을 검증하고, 커밋 메타데이터를 확인하고, 서명을 검증할 수 있습니다.

## 특정 저장소 매칭하기

가장 간단한 Git 정책은 사용할 수 있는 저장소를 제한합니다.

```rego title="Dockerfile.rego"
package docker

default allow := false

allow if input.local

allow if {
  input.git.host == "github.com"
  input.git.remote == "https://github.com/moby/buildkit.git"
}

decision := {"allow": allow}
```

이 정책은 다음과 같이 동작합니다.

- 기본적으로 모든 입력을 거부합니다
- 로컬 빌드 컨텍스트를 허용합니다
- GitHub의 BuildKit 저장소만 허용합니다

`host` 필드에는 Git 서버의 호스트 이름이, `remote`에는 전체 저장소 URL이 들어 있습니다. 다음과 같이 테스트합니다.

```dockerfile title="Dockerfile"
FROM scratch
ADD https://github.com/moby/buildkit.git#v0.26.1 /
```

```console
$ docker build .
```

빌드가 성공합니다. 다른 저장소를 사용하면 실패합니다.

규칙을 추가해 여러 저장소를 매칭할 수 있습니다.

```rego
allow if {
  input.git.host == "github.com"
  input.git.remote == "https://github.com/moby/buildkit.git"
}

allow if {
  input.git.host == "github.com"
  input.git.remote == "https://github.com/docker/cli.git"
}

decision := {"allow": allow}
```

## 특정 버전으로 고정하기

태그와 브랜치는 시간이 지나면서 바뀔 수 있습니다. 재현 가능한 빌드를 보장하려면 특정 버전으로 고정하세요.

```rego
package docker

default allow := false

allow if input.local

allow if {
  input.git.remote == "https://github.com/moby/buildkit.git"
  input.git.tagName == "v0.26.1"
}

decision := {"allow": allow}
```

`tagName` 필드에는 Git 참조가 태그를 가리킬 때 태그 이름이 들어 있습니다. 브랜치에는 `branch`를 사용합니다.

```rego
allow if {
  input.git.remote == "https://github.com/user/repo.git"
  input.git.branch == "main"
}
```

또는 모든 유형의 참조(브랜치, 태그, 커밋 SHA)에 `ref`를 사용합니다.

```rego
allow if {
  input.git.ref == "v0.26.1"
}
```

## 버전 허용 목록 사용하기

신뢰하지만 버전을 제어하고 싶은 저장소에는 허용 목록을 유지 관리합니다.

```rego
package docker

default allow := false

allowed_versions = [
    {"tag": "v0.26.1", "annotated": true, "sha": "abc123"},
]

is_buildkit if {
    input.git.remote == "https://github.com/moby/buildkit.git"
}

allow if {
    not is_buildkit
}

allow if {
    is_buildkit
    some version in allowed_versions
    input.git.tagName == version.tag
    input.git.isAnnotatedTag == version.annotated
    startswith(input.git.commitChecksum, version.sha)
}

decision := {"allow": allow}
```

이 정책은 다음과 같이 동작합니다.

- 메타데이터와 함께 승인된 버전의 허용 목록을 정의합니다
- 가독성을 위해 도우미 규칙(`is_buildkit`)을 사용합니다
- BuildKit이 아닌 모든 입력을 허용합니다
- BuildKit의 경우 태그 이름, 주석이 달린 태그인지 여부, 커밋 SHA를 허용 목록과 대조합니다

도우미 규칙을 사용하면 복잡한 정책을 유지 관리하기가 더 쉬워집니다. 새 버전이 승인되면 허용 목록을 확장할 수 있습니다.

```rego
allowed_versions = [
    {"tag": "v0.26.1", "annotated": true, "sha": "abc123"},
    {"tag": "v0.27.0", "annotated": true, "sha": "def456"},
    {"tag": "v0.27.1", "annotated": true, "sha": "789abc"},
]
```

## 정규식 패턴으로 검증하기

시맨틱 버전 관리에는 패턴 매칭을 사용합니다.

```rego
package docker

default allow := false

allow if input.local

allow if {
  input.git.remote == "https://github.com/moby/buildkit.git"
  regex.match(`^v[0-9]+\.[0-9]+\.[0-9]+$`, input.git.tagName)
}

decision := {"allow": allow}
```

이렇게 하면 X, Y, Z가 숫자인 `vX.Y.Z` 패턴과 일치하는 모든 BuildKit 태그가 허용됩니다. 이 정규식은 `v0.26.0-rc1` 같은 시험판 태그가 아니라 릴리스 버전을 사용하도록 보장합니다.

메이저 버전을 매칭합니다.

```rego
# Only allow v0.x releases
allow if {
  input.git.remote == "https://github.com/moby/buildkit.git"
  regex.match(`^v0\.[0-9]+\.[0-9]+$`, input.git.tagName)
}
```

## 커밋 메타데이터 검사하기

`commit` 객체는 커밋에 대한 자세한 정보를 제공합니다.

```rego
package docker

default allow := false

allow if input.local

# Check commit author
allow if {
  input.git.remote == "https://github.com/user/repo.git"
  input.git.commit.author.email == "trusted@example.com"
}

decision := {"allow": allow}
```

`commit` 객체에는 다음이 포함됩니다.

- `author.name`: 작성자의 이름
- `author.email`: 작성자의 이메일
- `author.when`: 커밋이 작성된 시점
- `committer.name`: 커미터의 이름
- `committer.email`: 커미터의 이메일
- `committer.when`: 커밋이 커밋된 시점
- `message`: 커밋 메시지

커밋 메시지를 검증합니다.

```rego
allow if {
  input.git.commit
  contains(input.git.commit.message, "Signed-off-by:")
}
```

특정 커밋 SHA로 고정합니다.

```rego
allow if {
  input.git.commitChecksum == "abc123def456..."
}
```

## 서명된 커밋 요구하기

GPG로 서명된 커밋은 진본임을 증명합니다. 커밋 서명을 확인합니다.

```rego
package docker

default allow := false

allow if input.local

allow if {
  input.git.remote == "https://github.com/moby/buildkit.git"
  input.git.commit.pgpSignature != null
}

decision := {"allow": allow}
```

서명되지 않은 커밋에서 `pgpSignature` 필드는 `null`입니다. 서명된 커밋에서는 서명 세부 정보가 들어 있습니다.

SSH 서명도 비슷하게 동작합니다.

```rego
allow if {
  input.git.commit.sshSignature != null
}
```

## 서명된 태그 요구하기

주석이 달린 태그에는 서명할 수 있으며, 서명은 릴리스에 대한 암호학적 보증을 제공합니다.

```rego
package docker

default allow := false

allow if input.local

allow if {
  input.git.remote == "https://github.com/moby/buildkit.git"
  input.git.tag.pgpSignature != null
}

decision := {"allow": allow}
```

`tag` 객체는 주석이 달린 태그에서만 사용할 수 있습니다. 다음이 포함됩니다.

- `tagger.name`: 태그를 만든 사람
- `tagger.email`: 태그 작성자의 이메일
- `tagger.when`: 태그가 만들어진 시점
- `message`: 태그 메시지
- `pgpSignature`: GPP 서명(서명된 경우)
- `sshSignature`: SSH 서명(서명된 경우)

경량 태그에는 `tag` 객체가 없으므로, 이 정책은 사실상 주석이 달리고 서명된 태그를 요구합니다.

## 공개 키로 서명 검증하기

`verify_git_signature()` 함수를 사용하면 신뢰할 수 있는 공개 키로 Git 서명을 암호학적으로 검증할 수 있습니다.

```rego
package docker

default allow := false

allow if input.local

allow if {
  input.git.remote == "https://github.com/moby/buildkit.git"
  input.git.tagName != ""
  verify_git_signature(input.git.tag, "keys.asc")
}

decision := {"allow": allow}
```

이 정책은 Git 태그가 `keys.asc` 공개 키 파일에 있는 키로 서명되었는지 검증합니다. 설정 방법은 다음과 같습니다.

1. 관리자의 공개 키를 내보냅니다.

    ```console
    $ curl https://github.com/user.gpg > keys.asc
    ```

2. `keys.asc`를 정책 파일과 함께 둡니다.

이 함수는 커밋이나 태그의 PGP 서명을 검증합니다. 자세한 내용은 [내장 함수](built-ins.md)를 참고하세요.

## 조건부 규칙 적용하기

컨텍스트마다 서로 다른 규칙을 사용합니다. 개발 중에는 서명되지 않은 ref를 허용하되 프로덕션에는 서명을 요구합니다.

```rego
package docker

default allow := false

allow if input.local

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
    verify_git_signature(input.git.tag, "keys.asc")
}

# Non-version refs allowed in development
allow if {
    is_buildkit
    not is_version_tag
    input.env.target != "release"
}

decision := {"allow": allow}
```

이 정책은 다음과 같이 동작합니다.

- 가독성을 위해 도우미 규칙을 정의합니다
- 관리자의 서명된 버전 태그를 요구합니다
- release 타깃을 빌드하는 경우가 아니면 서명되지 않은 ref(브랜치, 커밋)를 허용합니다
- `input.env.target`을 사용해 빌드 타깃을 감지합니다

서명 없이 개발 타깃을 빌드합니다.

```console
$ docker buildx build --target=dev .
```

release 타깃을 빌드하면 서명이 강제됩니다.

```console
$ docker buildx build --target=release .
```

## 다음 단계

이제 빌드 정책에서 Git 저장소를 검증하는 방법을 이해했습니다. 계속 배우려면 다음을 참고하세요.

- 완전한 정책 패턴은 [정책 예](examples.md) 살펴보기
- Git 서명 검증 함수는 [내장 함수](built-ins.md) 읽기
- 사용 가능한 모든 Git 필드는 [입력 레퍼런스](inputs.md) 확인하기
