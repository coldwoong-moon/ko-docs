<!-- 원문: https://docs.docker.com/build/policies/built-ins/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 내장 함수

Buildx는 [Rego 내장 함수](#rego-built-in-functions)에 더해, 로컬 파일 로드, Git 서명 검증, 이미지 다이제스트 고정 같은 Docker 전용 작업으로 Rego 정책을 확장하는 내장 함수를 제공합니다.

## Rego 내장 함수

[이 페이지에서 설명하는](#buildx-built-in-functions) 함수는 Buildx 전용 함수이며 [Rego의 표준 내장 함수](https://www.openpolicyagent.org/docs/policy-language#built-in-functions)와 다릅니다.

Buildx는 표준 Rego 내장 함수도 지원하지만 일부만 지원합니다. 지원되는 함수의 정확한 목록은 Buildx [소스 코드](https://github.com/docker/buildx/blob/master/policy/builtins.go)를 참고하세요.

## Buildx 내장 함수

Buildx는 정책 개발을 위해 다음 사용자 지정 내장 함수를 제공합니다.

- [`print`](#print)
- [`load_json`](#load_json)
- [`verify_git_signature`](#verify_git_signature)
- [`pin_image`](#pin_image)

### `print`

정책을 평가하는 동안 디버그 정보를 출력합니다.

매개변수는 다음과 같습니다.

- 출력할 값(개수 제한 없음)

반환값: 전달한 값(그대로 통과)

예를 들면 다음과 같습니다.

```rego
allow if {
    input.image.repo == "alpine"
    print("Allowing alpine image:", input.image.tag)
}
```

디버그 출력은 `--progress=plain`으로 빌드할 때 나타납니다.

### `load_json`

빌드 컨텍스트의 로컬 파일에서 JSON 데이터를 로드하고 파싱합니다.

매개변수는 다음과 같습니다.

- `filename`(string) - 정책 디렉터리를 기준으로 한 JSON 파일의 상대 경로

반환값: 파싱된 JSON 데이터(Rego 값)

예를 들면 다음과 같습니다.

```rego
# Load approved versions from external file
approved_versions = load_json("versions.json")

allow if {
    input.image.repo == "alpine"
    some version in approved_versions.alpine
    input.image.tag == version
}
```

파일 구조는 다음과 같습니다.

```text
project/
├── Dockerfile
├── Dockerfile.rego
└── versions.json
```

versions.json의 내용은 다음과 같습니다.

```json
{
  "alpine": ["3.19", "3.20"],
  "golang": ["1.21", "1.22"]
}
```

JSON 파일은 정책과 같은 디렉터리나, 정책 위치에서 접근할 수 있는 하위 디렉터리에 있어야 합니다.

### `verify_git_signature`

Git 커밋이나 태그의 PGP 서명을 검증합니다.

매개변수는 다음과 같습니다.

- `git_object`(object) - `input.git.commit` 또는 `input.git.tag`
- `keyfile`(string) - PGP 공개 키 파일의 경로(정책 디렉터리 기준 상대 경로)

반환값: 불리언 - 서명이 유효하면 `true`, 그렇지 않으면 `false`

예를 들면 다음과 같습니다.

```rego
# Require signed Git tags
allow if {
    input.git.tagName != ""
    verify_git_signature(input.git.tag, "maintainer.asc")
}

# Require signed commits
allow if {
    input.git.commit
    verify_git_signature(input.git.commit, "keys/team.asc")
}
```

디렉터리 구조는 다음과 같습니다.

```text
project/
├── Dockerfile.rego
└── maintainer.asc          # PGP public key
```

또는 하위 디렉터리를 사용합니다.

```text
project/
├── Dockerfile.rego
└── keys/
    ├── maintainer.asc
    └── team.asc
```

공개 키는 다음과 같이 얻습니다.

```console
$ gpg --export --armor user@example.com > maintainer.asc
```

### `pin_image`

태그 기반 참조를 재정의해 이미지를 특정 다이제스트로 고정합니다. 빌드가 특정 이미지 버전을 사용하도록 강제할 때 사용하세요.

매개변수는 다음과 같습니다.

- `image_object`(object) - `input.image`(현재 평가 중인 이미지)여야 함
- `digest`(string) - `sha256:...` 형식의 대상 다이제스트

반환값: 불리언 - 고정에 성공하면 `true`

예를 들면 다음과 같습니다.

```rego
# Pin alpine 3.19 to specific digest
alpine_3_19_digest = "sha256:4b7ce07002c69e8f3d704a9c5d6fd3053be500b7f1c69fc0d80990c2ad8dd412"

allow if {
    input.image.repo == "alpine"
    input.image.tag == "3.19"
    pin_image(input.image, alpine_3_19_digest)
}
```

다이제스트를 자동으로 교체하는 예는 다음과 같습니다.

```rego
# Replace old digests with patched versions
replace_map = {
  "3.22.0": "3.22.2",
  "3.22.1": "3.22.2",
}

alpine_digests = {
  "3.22.0": "sha256:8a1f59ffb675680d47db6337b49d22281a139e9d709335b492be023728e11715",
  "3.22.2": "sha256:4b7ce07002c69e8f3d704a9c5d6fd3053be500b7f1c69fc0d80990c2ad8dd412",
}

allow if {
    input.image.repo == "alpine"
    some old_version, new_version in replace_map
    input.image.checksum == alpine_digests[old_version]
    print("Replacing", old_version, "with", new_version)
    pin_image(input.image, alpine_digests[new_version])
}
```

이 패턴은 오래된 이미지 버전을 패치된 릴리스로 자동 업그레이드합니다.

## 다음 단계

- 완전한 예 살펴보기: [정책 예](examples.md)
- 정책 개발 워크플로 알아보기: [빌드 정책 사용하기](usage.md)
- 입력 필드 참고하기: [입력 레퍼런스](inputs.md)
