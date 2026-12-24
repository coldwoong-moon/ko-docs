<!-- 원문: https://docs.docker.com/build/policies/testing/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 빌드 정책 테스트하기

[`docker buildx policy test`](https://docs.docker.com/reference/cli/docker/buildx/policy/test/) 명령은 OPA의 [표준 테스트 프레임워크](https://www.openpolicyagent.org/docs/policy-testing)를 사용해 빌드 정책의 단위 테스트를 실행합니다.

```console
$ docker buildx policy test <path>
```

이 명령은 모의 입력으로 정책 로직을 검증합니다.

실제 소스(실제 이미지 메타데이터, Git 저장소)를 대상으로 테스트하려면 대신 [`docker buildx policy eval`](https://docs.docker.com/reference/cli/docker/buildx/policy/eval/)을 사용하세요. 테스트 케이스를 작성하기 위해 특정 소스의 입력을 해석하려면 `eval --print` 옵션을 사용할 수 있습니다.

## 기본 예

`alpine` 이미지만 허용하는 간단한 정책으로 시작합니다.

```rego title="Dockerfile.rego"
package docker

default allow = false

allow if {
    input.image.repo == "alpine"
}

decision := {"allow": allow}
```

`*_test.rego` 접미사로 테스트 파일을 만듭니다. 테스트 함수는 `test_`로 시작해야 합니다.

```rego title="Dockerfile_test.rego"
package docker

test_alpine_allowed if {
    decision.allow with input as {"image": {"repo": "alpine"}}
}

test_ubuntu_denied if {
    not decision.allow with input as {"image": {"repo": "ubuntu"}}
}
```

테스트를 실행합니다.

```console
$ docker buildx policy test .
test_alpine_allowed: PASS (allow=true)
test_ubuntu_denied: PASS (allow=false)
```

`PASS`는 `Dockerfile_test.rego`에 정의된 테스트가 성공적으로 실행되었고 모든 단언이 충족되었음을 나타냅니다.

## 명령 옵션

`--run`으로 이름에 따라 테스트를 필터링합니다.

```console
$ docker buildx policy test --run alpine .
test_alpine_allowed: PASS (allow=true)
```

`--filename`을 사용해 기본값이 아닌 파일 이름의 정책을 테스트합니다.

```console
$ docker buildx policy test --filename app.Dockerfile .
```

이 명령은 `app.Dockerfile.rego`를 로드하고 이를 대상으로 `*_test.rego` 파일을 실행합니다.

## 테스트 출력

통과한 테스트에는 허용 상태와 거부 메시지가 표시됩니다.

```console
test_alpine_allowed: PASS (allow=true)
test_ubuntu_denied: PASS (allow=false, deny_msg=only alpine images are allowed)
```

실패한 테스트에는 입력, 결정 출력, 누락된 필드가 표시됩니다.

```console
test_invalid: FAIL (allow=false)
input:
  {
    "image": {}
  }
decision:
  {
    "allow": false,
    "deny_msg": [
      "only alpine images are allowed"
    ]
  }
missing_input: input.image.repo
```

## 거부 메시지 테스트하기

사용자 지정 오류 메시지를 테스트하려면 전체 결정 결과를 캡처하고 `deny_msg` 필드를 단언합니다.

거부 메시지가 있는 정책은 다음과 같습니다.

```rego title="Dockerfile.rego"
package docker

default allow = false

allow if {
    input.image.repo == "alpine"
}

deny_msg contains msg if {
    not allow
    msg := "only alpine images are allowed"
}

decision := {"allow": allow, "deny_msg": deny_msg}
```

거부 메시지를 테스트합니다.

```rego title="Dockerfile_test.rego"
test_deny_message if {
    result := decision with input as {"image": {"repo": "ubuntu"}}
    not result.allow
    "only alpine images are allowed" in result.deny_msg
}
```

## 테스트 패턴

**환경별 규칙 테스트하기:**

```rego
test_production_requires_digest if {
    decision.allow with input as {
        "env": {"target": "production"},
        "image": {"isCanonical": true}
    }
}

test_development_allows_tags if {
    decision.allow with input as {
        "env": {"target": "development"},
        "image": {"isCanonical": false}
    }
}
```

**여러 레지스트리 테스트하기:**

```rego
test_dockerhub_allowed if {
    decision.allow with input as {
        "image": {
            "ref": "docker.io/library/alpine",
            "host": "docker.io",
            "repo": "alpine"
        }
    }
}

test_ghcr_allowed if {
    decision.allow with input as {
        "image": {
            "ref": "ghcr.io/myorg/myapp",
            "host": "ghcr.io",
            "repo": "myorg/myapp"
        }
    }
}
```

사용 가능한 입력 필드는 [입력 레퍼런스](inputs.md)를 참고하세요.

## 테스트 파일 구성하기

테스트 러너는 모든 `*_test.rego` 파일을 재귀적으로 찾습니다.

```plaintext
build-policies/
├── Dockerfile.rego
├── Dockerfile_test.rego
└── tests/
    ├── registries_test.rego
    ├── signatures_test.rego
    └── environments_test.rego
```

모든 테스트를 실행합니다.

```console
$ docker buildx policy test .
```

또는 특정 파일을 테스트합니다.

```console
$ docker buildx policy test tests/registries_test.rego
```
