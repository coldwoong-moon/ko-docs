<!-- 원문: https://docs.docker.com/build/policies/debugging/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 빌드 정책 디버깅

정책이 예상대로 동작하지 않으면 사용 가능한 도구로 정책 평가를 검사해 무슨 일이 일어나는지 파악하세요. 이 가이드에서는 디버깅 기법과 흔한 함정을 다룹니다.

## 빠른 참고

필수 디버깅 명령은 다음과 같습니다.

```console
# See complete input data during builds (recommended)
$ docker buildx build --progress=plain --policy log-level=debug .

# See policy checks and decisions
$ docker buildx build --progress=plain .

# Explore input structure for different sources
$ docker buildx policy eval --print .
$ docker buildx policy eval --print https://github.com/org/repo.git
$ docker buildx policy eval --print docker-image://alpine:3.19

# Test if policy allows a source
$ docker buildx policy eval .
```

## `--progress=plain`으로 정책 출력 보기

빌드하는 동안 정책 평가를 보려면 `--progress=plain`을 사용합니다.

```console
$ docker buildx build --progress=plain .
```

모든 정책 검사, 결정, `print()` 출력이 표시됩니다. `--progress=plain`이 없으면 오류가 없는 한 정책 평가는 아무것도 출력하지 않습니다.

```plaintext
#1 loading policies Dockerfile.rego
#1 0.010 checking policy for source docker-image://alpine:3.19 (linux/arm64)
#1 0.011 Dockerfile.rego:8: image: {"ref":"alpine:3.19","repo":"alpine","tag":"3.19"}
#1 0.012 policy decision for source docker-image://alpine:3.19: ALLOW
```

정책이 소스를 거부하면 다음과 같이 표시됩니다.

```text
#1 0.012 policy decision for source docker-image://nginx:latest: DENY
ERROR: source "docker-image://nginx:latest" not allowed by policy
```

## 디버그 로깅

자세히 디버깅하려면 `--policy log-level=debug`를 추가해 전체 입력 JSON, 해석되지 않은 필드, 정책 응답을 확인합니다.

```console
$ docker buildx build --progress=plain --policy log-level=debug .
```

이렇게 하면 기본 수준보다 훨씬 많은 정보가 표시됩니다. 정책에 `print()` 문을 넣지 않아도 각 소스의 전체 입력 구조를 볼 수 있습니다.

전체 입력 JSON은 다음과 같습니다.

```text
#1 0.007 policy input: {
#1 0.007   "env": {
#1 0.007     "filename": "."
#1 0.007   },
#1 0.007   "image": {
#1 0.007     "ref": "docker.io/library/alpine:3.19",
#1 0.007     "host": "docker.io",
#1 0.007     "repo": "alpine",
#1 0.007     "fullRepo": "docker.io/library/alpine",
#1 0.007     "tag": "3.19",
#1 0.007     "platform": "linux/arm64",
#1 0.007     "os": "linux",
#1 0.007     "arch": "arm64"
#1 0.007   }
#1 0.007 }
```

해석되지 않은 필드는 다음과 같습니다.

```text
#1 0.007 unknowns for policy evaluation: [input.image.checksum input.image.labels input.image.user input.image.volumes input.image.workingDir input.image.env input.image.hasProvenance input.image.signatures]
```

정책 응답은 다음과 같습니다.

```text
#1 0.008 policy response: map[allow:true]
```

이 자세한 출력은 정책이 정확히 어떤 데이터를 받고 어떤 필드가 아직 해석되지 않았는지 이해하는 데 매우 유용합니다. 정책을 개발할 때 디버그 로깅을 사용하면 `print()` 문을 많이 넣지 않아도 됩니다.

## print()를 사용한 조건부 디버깅

`--policy log-level=debug`는 모든 입력 데이터를 자동으로 보여 주지만, `print()` 함수는 특정 규칙 로직과 조건부 흐름을 디버깅할 때 유용합니다.

```rego
allow if {
    input.image
    print("Checking image:", input.image.repo, "isCanonical:", input.image.isCanonical)
    input.image.repo == "alpine"
    input.image.isCanonical
}
```

규칙 안의 조건부 로직을 디버깅하거나 어떤 규칙이 평가되는지 추적하려면 `print()`를 사용하세요. 개발 중에 입력을 전반적으로 검사하려면 대신 `--policy log-level=debug`를 사용하세요. 정책을 수정할 필요가 없습니다.

!!! note "Note"

    print 문은 이를 포함한 규칙이 평가될 때만 실행됩니다. `allow if { input.image; print(...) }` 같은 규칙은 이미지 입력에 대해서만 출력하며, Git 저장소, HTTP 다운로드, 로컬 파일에 대해서는 출력하지 않습니다.

## 흔한 문제

### 전체 저장소 경로 또는 저장소 이름

증상: 저장소 이름을 확인하는 정책이 예상대로 일치하지 않습니다.

원인: Docker Hub 이미지는 짧은 이름(`"alpine"`)에 `input.image.repo`를 사용하지만, `input.image.fullRepo`에는 전체 경로(`"docker.io/library/alpine"`)가 들어 있습니다.

해결 방법은 다음과 같습니다.

```rego
# Match just the repo name (works for Docker Hub and other registries)
allow if {
    input.image
    input.image.repo == "alpine"
}

# Or match the full repository path
allow if {
    input.image
    input.image.fullRepo == "docker.io/library/alpine"
}
```

### 정책 평가가 여러 번 발생함

증상: 빌드 출력에서 같은 소스가 여러 번 평가됩니다.

원인: BuildKit은 서로 다른 단계(참조 해석, 실제 풀)나 서로 다른 플랫폼에 대해 정책을 평가할 수 있습니다.

이는 정상적인 동작입니다. 정책은 멱등이어야 합니다(같은 입력에 대해 매번 같은 결과를 내야 함).

### `policy eval --print`에서 필드 누락

증상: `docker buildx policy eval --print`에 `hasProvenance`, `labels`, `checksum` 같은 예상 필드가 표시되지 않습니다.

원인: `--print`는 기본적으로 레지스트리에서 가져오지 않고 참조 정보만 표시합니다.

해결 방법: `--fields`를 사용해 특정 메타데이터 필드를 가져옵니다.

```console
$ docker buildx policy eval --print --fields image.labels docker-image://alpine:3.19
```

자세한 내용은 [빌드 정책 사용하기](usage.md#testing-policies-with-policy-eval)를 참고하세요.

## 다음 단계

- 전체 필드 레퍼런스 보기: [입력 레퍼런스](inputs.md)
- 예제 정책 살펴보기: [예](examples.md)
- 정책 사용 패턴 알아보기: [빌드 정책 사용하기](usage.md)
