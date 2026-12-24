<!-- 원문: https://docs.docker.com/build/policies/usage/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 빌드 정책 사용하기

빌드 정책은 빌드 입력을 검증하며 빌드 단계에서 발생하는 HTTP(S) 요청을 확인할 수 있습니다. 이 가이드에서는 정책을 반복적으로 개발하고 `docker buildx build`와 `docker buildx bake`로 빌드에 적용하는 방법을 다룹니다.

## 사전 요구 사항

- Buildx 0.31.0 이상 - 버전 확인: `docker buildx version`
- BuildKit 0.26.0 이상 - 확인 방법: `docker buildx inspect --bootstrap`

Docker Desktop을 사용한다면 이 업데이트가 포함된 버전인지 확인하세요.

## 정책 개발 워크플로

Buildx는 Dockerfile 이름과 일치하는 정책을 자동으로 로드합니다. `Dockerfile`로 빌드하면 Buildx는 같은 디렉터리에서 `Dockerfile.rego`를 찾습니다. `app.Dockerfile`이라는 파일이라면 `app.Dockerfile.rego`를 찾습니다. 구성 옵션과 수동 정책 로드는 [고급: 정책 구성](#advanced-policy-configuration) 절을 참고하세요.

정책 작성은 반복적인 과정입니다.

1. 기본적인 전체 거부 정책으로 시작합니다.
2. 디버그 로깅으로 빌드해 Dockerfile이 어떤 입력을 사용하는지 확인합니다.
3. 디버그 출력을 바탕으로 특정 소스를 허용하는 규칙을 추가합니다.
4. 테스트하고 다듬습니다.

### Dockerfile의 입력 보기

Dockerfile이 참조하는 입력(이미지, Git 저장소, HTTP 다운로드)을 보려면 디버그 로깅으로 빌드합니다.

```console
$ docker buildx build --progress=plain --policy log-level=debug .
```

이미지 소스의 출력 예는 다음과 같습니다.

```text
#1 0.010 checking policy for source docker-image://alpine:3.19 (linux/arm64)
#1 0.011 policy input: {
#1 0.011   "env": {
#1 0.011     "filename": "."
#1 0.011   },
#1 0.011   "image": {
#1 0.011     "ref": "docker.io/library/alpine:3.19",
#1 0.011     "host": "docker.io",
#1 0.011     "repo": "alpine",
#1 0.011     "tag": "3.19",
#1 0.011     "platform": "linux/arm64"
#1 0.011   }
#1 0.011 }
#1 0.011 unknowns for policy evaluation: [input.image.checksum input.image.labels ...]
#1 0.012 policy decision for source docker-image://alpine:3.19: ALLOW
```

전체 입력 구조, 해석되지 않은 필드, 각 소스에 대한 정책 결정이 표시됩니다. 사용 가능한 모든 필드는 [입력 레퍼런스](inputs.md)를 참고하세요.

### policy eval로 정책 테스트하기

[`docker buildx policy eval`](https://docs.docker.com/reference/cli/docker/buildx/policy/eval/)을 사용하면 전체 빌드를 실행하지 않고도 정책이 특정 소스를 허용하는지 테스트할 수 있습니다.

참고: `docker buildx policy eval`은 인수로 지정한 소스를 테스트합니다. Dockerfile을 파싱해 모든 입력을 평가하지는 않습니다. 그렇게 하려면 [--progress=plain으로 빌드](#viewing-inputs-from-your-dockerfile)하세요.

정책이 로컬 컨텍스트를 허용하는지 테스트합니다.

```console
$ docker buildx policy eval .
```

출력이 없으면 정책이 소스를 허용했다는 뜻입니다. 거부되면 다음과 같이 표시됩니다.

```console
ERROR: policy denied
```

다른 소스를 테스트합니다.

```console
$ docker buildx policy eval https://example.com              # Test HTTP
$ docker buildx policy eval https://github.com/org/repo.git  # Test Git
```

기본적으로 `--print`는 레지스트리에서 가져오지 않고 소스 문자열에서 파싱한 참조 정보(`repo`, `tag`, `host` 등)를 표시합니다. 소스를 가져와야 하는 메타데이터(`labels`, `checksum`, `hasProvenance` 등)를 검사하려면 `--fields`로 가져올 필드를 지정합니다.

```console
$ docker buildx policy eval --print --fields image.labels docker-image://alpine:3.19
```

여러 필드는 쉼표로 구분한 목록으로 지정할 수 있습니다.

### 반복적인 개발 예

다음은 정책을 개발하는 실용적인 워크플로입니다.

1. 기본적인 전체 거부 정책으로 시작합니다.

    ```rego title="Dockerfile.rego"
    package docker

    default allow := false

    allow if input.local

    decision := {"allow": allow}
    ```

2. 디버그 로깅으로 빌드해 Dockerfile이 어떤 입력을 사용하는지 확인합니다.

    ```console
    $ docker buildx build --progress=plain --policy log-level=debug .
    ```

    출력에는 거부된 이미지와 그 입력 구조가 표시됩니다.

    ```text
    #1 0.026 checking policy for source docker-image://docker.io/library/alpine:3.19
    #1 0.027 policy input: {
    #1 0.027   "image": {
    #1 0.027     "repo": "alpine",
    #1 0.027     "tag": "3.19",
    #1 0.027     ...
    #1 0.027   }
    #1 0.027 }
    #1 0.028 policy decision for source docker-image://alpine:3.19: DENY
    #1 ERROR: source "docker-image://alpine:3.19" not allowed by policy
    ```

3. alpine 이미지를 허용하는 규칙을 추가합니다.

    ```rego
    allow if {
        input.image.repo == "alpine"
    }
    ```

4. 다시 빌드해 정책이 동작하는지 확인합니다.

    ```console
    $ docker buildx build .
    ```

실패하면 [디버깅](debugging.md)에서 문제 해결 안내를 참고하세요.

## `docker build`에서 정책 사용하기

정책을 개발하고 테스트했다면 실제 빌드에 적용합니다.

### 기본 사용법

Dockerfile과 함께 정책을 만듭니다.

```dockerfile title="Dockerfile"
FROM alpine:3.19
RUN echo "hello"
```

```rego title="Dockerfile.rego"
package docker

default allow := false

allow if input.local

allow if {
    input.image.repo == "alpine"
}

decision := {"allow": allow}
```

평소처럼 빌드합니다.

```console
$ docker buildx build .
```

Buildx는 정책을 자동으로 로드하고 빌드하기 전에 `alpine:3.19` 이미지를 검증합니다.

### 다른 Dockerfile 이름으로 빌드하기

`-f`로 Dockerfile을 지정합니다.

```console
$ docker buildx build -f app.Dockerfile .
```

Buildx는 같은 디렉터리에서 `app.Dockerfile.rego`를 찾습니다.

### 수동 정책으로 빌드하기

자동 정책에 추가 정책을 더합니다.

```console
$ docker buildx build --policy filename=extra-checks.rego .
```

`Dockerfile.rego`(자동)와 `extra-checks.rego`(수동)를 모두 통과해야 합니다.

### 자동 정책 없이 빌드하기

지정한 정책만 사용합니다.

```console
$ docker buildx build --policy reset=true,filename=strict.rego .
```

## 빌드 단계에서 URL 차단하기

`RUN` 명령어의 HTTP(S) 요청을 확인하려면 정책의 `decision` 객체에 `"caps": {"exec.proxy": true}`를 추가합니다. 이렇게 하면 요청을 `input.http` 규칙에 따라 확인하는 BuildKit의 프록시가 활성화됩니다. 기본적으로 이 규칙은 `ADD` 다운로드에만 적용됩니다.

이 정책을 Dockerfile과 함께 `Dockerfile.rego`로 저장하면 Debian 패키지 다운로드를 허용하고 다른 호스트에 대한 요청을 차단합니다.

```rego title="Dockerfile.rego"
package docker

default allow := false

allow if input.local

allow if {
    input.image.repo == "debian"
}

allow if {
    input.http.host == "deb.debian.org"
}

decision := {
    "allow": allow,
    "caps": {"exec.proxy": true},
}
```

다음 Dockerfile로 테스트합니다.

```dockerfile title="Dockerfile"
FROM debian:trixie
RUN apt-get update && apt-get install -y curl
RUN curl -f http://example.com/
```

```console
$ docker buildx build --no-cache --progress=plain .
```

`deb.debian.org`에서의 패키지 다운로드는 성공합니다. 프록시는 `example.com`에 대한 요청을 HTTP 403으로 거부하고, `curl -f`가 빌드를 실패시킵니다. 테스트할 때는 `--no-cache`를 사용해 단계를 다시 실행하세요.

개별 URL을 제한하려면 `input.http.url`을 사용하거나 `input.http.host`와 `input.http.path`를 모두 매칭하세요. [HTTP 입력 레퍼런스](inputs.md#http-inputs)를 참고하세요.

프록시는 Linux 빌드 단계를 지원합니다. 애플리케이션은 주입된 프록시 환경 변수를 사용하고 HTTPS에 대해 BuildKit의 인증서를 신뢰해야 합니다. BuildKit은 시스템 신뢰 저장소에 인증서를 추가합니다. 프록시를 우회하는 트래픽은 차단됩니다.

### CI 빌더에서 프록시 활성화하기

전용 CI 빌더에서는 `--buildkitd-flags '--proxy-network'`로 모든 빌드에 프록시를 활성화합니다.

```console
$ docker buildx create --name ci-policy --driver docker-container \
    --buildkitd-flags '--proxy-network' --use --bootstrap
```

이 방법은 각 정책 파일의 `exec.proxy` 옵트인을 대체합니다. URL을 제한하려면 여전히 정책이 필요합니다.

## Bake에서 정책 사용하기

[Bake](../bake/index.md)는 `docker buildx build`와 마찬가지로 자동 정책 로드를 지원합니다. Dockerfile과 함께 `Dockerfile.rego`를 두고 다음을 실행합니다.

```console
$ docker buildx bake
```

### Bake 파일의 수동 정책

`docker-bake.hcl`에 추가 정책을 지정합니다.

```hcl title="docker-bake.hcl"
target "default" {
  dockerfile = "Dockerfile"
  policy = ["extra.rego"]
}
```

`policy` 속성은 정책 파일 목록을 받습니다. Bake는 자동 `Dockerfile.rego`(있는 경우)에 더해 이 파일들을 로드합니다.

### Bake의 여러 정책

```hcl title="docker-bake.hcl"
target "webapp" {
  dockerfile = "Dockerfile"
  policy = [
    "shared/base-policy.rego",
    "security/image-signing.rego"
  ]
}
```

타깃이 성공적으로 빌드되려면 모든 정책을 통과해야 합니다.

### 타깃별로 다른 정책

타깃마다 서로 다른 검증 규칙을 적용합니다.

```hcl title="docker-bake.hcl"
target "development" {
  dockerfile = "dev.Dockerfile"
  policy = ["policies/permissive.rego"]
}

target "production" {
  dockerfile = "prod.Dockerfile"
  policy = ["policies/strict.rego", "policies/signing-required.rego"]
}
```

적절한 타깃으로 빌드합니다.

```console
$ docker buildx bake development  # Uses permissive policy
$ docker buildx bake production   # Uses strict policies
```

### 정책 옵션과 함께 Bake 사용하기

`policy` 목록에 객체를 사용해 타깃의 정책 로드와 평가를 구성합니다. 각 객체는 `filename`, `reset`, `disabled`, `strict`, `log-level`을 지원하며, 의미는 [`docker buildx build --policy` 옵션](#manual-policy-configuration)과 같습니다.

예를 들어 지정한 정책만 로드하고 빌더의 정책 지원을 요구하려면 다음과 같이 합니다.

```hcl title="docker-bake.hcl"
target "production" {
  policy = [{
    filename = "policies/production.rego"
    reset    = true
    strict   = true
  }]
}
```

타깃의 정책 평가를 비활성화하려면 `disabled = true`를 사용합니다. 선택한 타깃 전체에 대해 호출 단위로 재정의하려면 `--policy` 플래그를 사용합니다.

```console
$ docker buildx bake --policy disabled=true production
```

## CI/CD에서 테스트하기

`--policy` 플래그로 빌드를 실행해 지속적 통합에서 정책을 검증합니다. 빌드를 실행하기 전에 정책을 단위 테스트하려면 [빌드 정책 테스트하기](testing.md)를 참고하세요.

CI 빌드 중에 정책을 테스트합니다.

```yaml title=".github/workflows/test-policies.yml"
name: Test Build Policies
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: docker/setup-buildx-action@v4
      - name: Test build with policy
        run: docker buildx build --policy strict=true .
```

이렇게 하면 정책 변경이 빌드를 깨뜨리지 않고 새 규칙이 의도대로 동작하는지 확인할 수 있습니다. `strict=true` 플래그는 정책이 로드되지 않으면(예: 빌드에 사용하는 BuildKit 인스턴스가 너무 오래되어 정책을 지원하지 않는 경우) 빌드를 실패시킵니다.

## 고급: 정책 구성

이 절에서는 고급 정책 로드 메커니즘과 구성 옵션을 다룹니다.

### 자동 정책 로드

Buildx는 Dockerfile 이름과 일치하는 정책을 자동으로 로드합니다. `Dockerfile`로 빌드하면 Buildx는 같은 디렉터리에서 `Dockerfile.rego`를 찾습니다. `app.Dockerfile`이라는 파일이라면 `app.Dockerfile.rego`를 찾습니다.

```text
project/
├── Dockerfile
├── Dockerfile.rego          # Loaded automatically for Dockerfile
├── app.Dockerfile
├── app.Dockerfile.rego      # Loaded automatically for app.Dockerfile
└── src/
```

이렇게 자동으로 로드되므로 대부분의 경우 명령줄 플래그가 필요하지 않습니다. Dockerfile과 함께 정책 파일을 만들고 빌드합니다.

```console
$ docker buildx build .
```

Buildx는 `Dockerfile.rego`를 감지하고 빌드를 실행하기 전에 평가합니다.

!!! note "Note"

    정책 파일은 검증 대상 Dockerfile과 같은 디렉터리에 있어야 합니다. Buildx는 상위 디렉터리나 하위 디렉터리를 검색하지 않습니다.

### 정책이 로드되지 않는 경우

Buildx가 일치하는 `.rego` 파일을 찾지 못하면 정책 평가 없이 빌드가 진행됩니다. 정책을 필수로 만들고 정책이 없으면 실패하게 하려면 엄격 모드를 사용합니다.

```console
$ docker buildx build --policy strict=true .
```

이렇게 하면 로드된 정책이 없거나 BuildKit 데몬이 정책을 지원하지 않을 때 빌드가 실패합니다.

### 수동 정책 구성

`--policy` 플래그를 사용하면 추가 정책을 지정하거나, 자동 로드를 재정의하거나, 정책 동작을 제어할 수 있습니다.

기본 구문은 다음과 같습니다.

```console
$ docker buildx build --policy filename=custom.rego .
```

이 명령은 자동 `Dockerfile.rego`(있는 경우)에 더해 `custom.rego`를 로드합니다.

여러 정책을 지정하는 방법은 다음과 같습니다.

```console
$ docker buildx build --policy filename=policy1.rego --policy filename=policy2.rego .
```

빌드가 성공하려면 모든 정책을 통과해야 합니다. 계층화된 요구 사항(기본 정책 + 프로젝트별 규칙)을 강제할 때 사용하세요.

사용할 수 있는 옵션은 다음과 같습니다.

| 옵션                | 설명                                                    | 예                            |
| ------------------- | ------------------------------------------------------- | ----------------------------- |
| `filename=<path>`   | 지정한 파일에서 정책을 로드                             | `filename=custom.rego`        |
| `reset=true`        | 자동 정책을 무시하고 지정한 정책만 사용                 | `reset=true`                  |
| `disabled=true`     | 모든 정책 평가를 비활성화                               | `disabled=true`               |
| `strict=true`       | BuildKit이 정책을 지원하지 않으면 실패                  | `strict=true`                 |
| `log-level=<level>` | 정책 로깅을 제어(error, warn, info, debug, none). 전체 입력 JSON과 해석되지 않은 필드를 보려면 `debug`를 사용 | `log-level=debug`             |

옵션은 쉼표로 결합합니다.

```console
$ docker buildx build --policy filename=extra.rego,strict=true .
```

### policy eval로 소스 탐색하기

`docker buildx policy eval` 명령을 사용하면 빌드를 실행하지 않고도 소스를 빠르게 탐색하고 테스트할 수 있습니다.

#### --print로 입력 구조 검사하기

`--print`를 사용하면 정책 평가를 실행하지 않고 모든 소스의 입력 구조를 볼 수 있습니다.

```console
$ docker buildx policy eval --print https://github.com/moby/buildkit.git
```

```json
{
  "git": {
    "schema": "https",
    "host": "github.com",
    "remote": "https://github.com/moby/buildkit.git"
  }
}
```

다양한 소스 유형을 테스트합니다.

```console
# HTTP downloads
$ docker buildx policy eval --print https://releases.hashicorp.com/terraform/1.5.0/terraform.zip

# Images (requires docker-image:// prefix)
$ docker buildx policy eval --print docker-image://alpine:3.19

# Local context
$ docker buildx policy eval --print .
```

소스를 가져오지 않고 소스에서 파싱한 정보를 표시합니다. 특정 메타데이터 필드를 가져오려면 `--fields`를 사용하세요([위](#testing-policies-with-policy-eval) 참고).

#### 특정 정책 파일로 테스트하기

`--file` 플래그(`-f`)는 (`.rego` 확장자를 뺀) 기본 Dockerfile 이름을 제공해 로드할 정책 파일을 지정합니다. 서로 다른 Dockerfile과 연결된 정책을 대상으로 소스를 테스트할 때 유용합니다.

예를 들어 `app.Dockerfile`의 정책을 대상으로 소스를 테스트하려면 다음과 같이 합니다.

```console
$ docker buildx policy eval --file app.Dockerfile .
```

이 명령은 `app.Dockerfile.rego`를 로드하고 소스 `.`(로컬 디렉터리)을 허용하는지 테스트합니다. 플래그를 지정하지 않으면 기본값은 `Dockerfile`입니다.

정책을 대상으로 여러 소스를 테스트합니다.

```console
$ docker buildx policy eval --file app.Dockerfile \
    https://github.com/org/repo.git
$ docker buildx policy eval --file app.Dockerfile docker-image://alpine:3.19
```

대신 표준 입력에서 정책을 읽으려면 `--file -`을 사용합니다. Buildx는 파일 이름에 `.rego`를 붙이지 않고 정책을 직접 읽습니다.

```console
$ cat app.Dockerfile.rego | docker buildx policy eval --file - \
    docker-image://alpine:3.19
```

#### 특정 플랫폼 평가하기

정책이 평가할 이미지 메타데이터의 플랫폼을 선택하려면 `--platform`을 사용합니다. 지정하지 않으면 Buildx는 빌더의 첫 번째 워커의 첫 번째 플랫폼을 사용합니다.

```console
$ docker buildx policy eval --platform linux/arm64 \
    docker-image://alpine:3.19
$ docker buildx policy eval --platform linux/arm64 --print \
    --fields image.labels docker-image://alpine:3.19
```

### 자동 로드 재설정하기

지정한 정책만 사용하고 자동 `.rego` 파일을 무시하려면 다음과 같이 합니다.

```console
$ docker buildx build --policy reset=true,filename=custom.rego .
```

이 명령은 `Dockerfile.rego`를 건너뛰고 `custom.rego`만 로드합니다.

### 정책을 일시적으로 비활성화하기

테스트나 긴급 상황에서 정책 평가를 비활성화합니다.

```console
$ docker buildx build --policy disabled=true .
```

정책 검사 없이 빌드가 진행됩니다. 보안 제어를 우회하는 것이므로 신중하게 사용하세요.

## 다음 단계

- 정책의 단위 테스트 작성하기: [빌드 정책 테스트하기](testing.md)
- 정책 실패 디버깅하기: [디버깅](debugging.md)
- 동작하는 예 살펴보기: [정책 예](examples.md)
- 모든 입력 필드 참고하기: [입력 레퍼런스](inputs.md)
