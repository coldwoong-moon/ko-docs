<!-- 원문: https://docs.docker.com/build/bake/variables/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Bake의 변수

Bake 파일에서 변수를 정의하고 사용해 속성 값을 설정하고, 다른 값에 보간하고, 산술 연산을 수행할 수 있습니다. 변수는 기본값과 함께 정의할 수 있으며 `--var` 플래그나 환경 변수로 재정의할 수 있습니다.

## 변수를 속성 값으로 사용하기

변수를 정의하려면 `variable` 블록을 사용합니다.

```hcl title="docker-bake.hcl"
variable "TAG" {
  default = "docker.io/username/webapp:latest"
}
```

다음 예는 타깃에서 `TAG` 변수를 사용하는 방법을 보여 줍니다.

```hcl title="docker-bake.hcl"
target "webapp" {
  context = "."
  dockerfile = "Dockerfile"
  tags = [ TAG ]
}
```

## 변수 값 재정의하기

셸의 환경을 바꾸지 않고 한 번의 Bake 호출에 대해 선언된 변수를 재정의하려면 `--var NAME=value`를 사용합니다.

```console
$ docker buildx bake --var TAG=docker.io/username/webapp:dev webapp
```

여러 변수를 설정하려면 플래그를 반복합니다. 이름을 반복하면 마지막 값이 적용됩니다. 명시적인 `--var` 값은 같은 이름의 환경 변수와 Bake 파일의 기본값보다 우선합니다. 값은 선언된 변수 유형으로 변환됩니다.

이 플래그는 `BUILDX_BAKE_DISABLE_VARS_ENV_LOOKUP=1`로 환경 기반 변수 조회를 비활성화했을 때도 동작합니다. 정의 전체의 표현식에서 사용하는 변수를 설정하려면 `--var`를, 특정 타깃 속성을 재정의하려면 `--set`을 사용합니다. [구성 재정의하기](overrides.md)를 참고하세요.

## 값에 변수 보간하기

Bake는 값에 변수를 문자열로 보간하는 기능을 지원합니다. `${}` 문법을 사용해 값에 변수를 보간할 수 있습니다. 다음 예는 값이 `latest`인 `TAG` 변수를 정의합니다.

```hcl title="docker-bake.hcl"
variable "TAG" {
  default = "latest"
}
```

속성 값에 `TAG` 변수를 보간하려면 `${TAG}` 문법을 사용합니다.

```hcl title="docker-bake.hcl"
group "default" {
  targets = [ "webapp" ]
}

variable "TAG" {
  default = "latest"
}

target "webapp" {
  context = "."
  dockerfile = "Dockerfile"
  tags = ["docker.io/username/webapp:${TAG}"]
}
```

`--print` 플래그로 Bake 파일을 출력하면 해석된 빌드 구성에서 보간된 값을 볼 수 있습니다.

```console
$ docker buildx bake --print
```

```json
{
  "group": {
    "default": {
      "targets": ["webapp"]
    }
  },
  "target": {
    "webapp": {
      "context": ".",
      "dockerfile": "Dockerfile",
      "tags": ["docker.io/username/webapp:latest"]
    }
  }
}
```

## 변수 검증하기

변수의 값이 예상 유형, 값 범위, 그 밖의 조건에 맞는지 확인하려면 `validation` 블록으로 사용자 지정 검증 규칙을 정의할 수 있습니다.

다음 예에서는 검증을 사용해 변수 값에 숫자 제약을 적용합니다. `PORT` 변수는 1024 이상이어야 합니다.

```hcl title="docker-bake.hcl"
# Define a variable `PORT` with a default value and a validation rule
variable "PORT" {
  default = 3000  # Default value assigned to `PORT`

  # Validation block to ensure `PORT` is a valid number within the acceptable range
  validation {
    condition = PORT >= 1024  # Ensure `PORT` is at least 1024
    error_message = "The variable 'PORT' must be 1024 or greater."  # Error message for invalid values
  }
}
```

`condition` 표현식이 `false`로 평가되면 변수 값이 유효하지 않은 것으로 간주되어 빌드 호출이 실패하고 `error_message`가 출력됩니다. 예를 들어 `PORT=443`이면 조건이 `false`로 평가되어 오류가 발생합니다.

값은 검증이 적용되기 전에 예상 유형으로 강제 변환됩니다. 이렇게 하면 환경 변수로 설정한 재정의가 예상대로 동작합니다.

### 여러 조건 검증하기

조건을 둘 이상 평가하려면 변수에 `validation` 블록을 여러 개 정의합니다. 모든 조건이 `true`여야 합니다.

다음은 예입니다.

```hcl title="docker-bake.hcl"
# Define a variable `VAR` with multiple validation rules
variable "VAR" {
  # First validation block: Ensure the variable is not empty
  validation {
    condition = VAR != ""
    error_message = "The variable 'VAR' must not be empty."
  }

  # Second validation block: Ensure the value contains only alphanumeric characters
  validation {
    # VAR and the regex match must be identical:
    condition = VAR == regex("[a-zA-Z0-9]+", VAR)
    error_message = "The variable 'VAR' can only contain letters and numbers."
  }
}
```

이 예는 다음을 강제합니다.

- 변수는 비어 있지 않아야 합니다.
- 변수는 특정 문자 집합과 일치해야 합니다.

`VAR="hello@world"` 같은 유효하지 않은 입력에서는 검증이 실패합니다.

### 변수 의존성 검증하기

조건 표현식에서 다른 Bake 변수를 참조해 변수 사이의 의존성을 강제하는 검증을 할 수 있습니다. 이렇게 하면 계속 진행하기 전에 의존하는 변수가 올바르게 설정되었는지 확인할 수 있습니다.

다음은 예입니다.

```hcl title="docker-bake.hcl"
# Define a variable `FOO`
variable "FOO" {}

# Define a variable `BAR` with a validation rule that references `FOO`
variable "BAR" {
  # Validation block to ensure `FOO` is set if `BAR` is used
  validation {
    condition = FOO != ""  # Check if `FOO` is not an empty string
    error_message = "The variable 'BAR' requires 'FOO' to be set."
  }
}
```

이 구성은 `FOO`에 비어 있지 않은 값이 할당된 경우에만 `BAR` 변수를 사용할 수 있게 합니다. `FOO`를 설정하지 않고 빌드하려고 하면 검증 오류가 발생합니다.

## 변수 보간 이스케이프하기

Bake 정의를 파싱할 때 변수 보간을 건너뛰려면 달러 기호를 두 번 사용합니다(`$${VARIABLE}`).

```hcl title="docker-bake.hcl"
target "webapp" {
  dockerfile-inline = <<EOF
  FROM alpine
  ARG TARGETARCH
  RUN echo "Building for $${TARGETARCH/amd64/x64}"
  EOF
  platforms = ["linux/amd64", "linux/arm64"]
}
```

```console
$ docker buildx bake --progress=plain
...
#8 [linux/arm64 2/2] RUN echo "Building for arm64"
#8 0.036 Building for arm64
#8 DONE 0.0s

#9 [linux/amd64 2/2] RUN echo "Building for x64"
#9 0.046 Building for x64
#9 DONE 0.1s
...
```

## 여러 파일에 걸쳐 변수 안에서 변수 사용하기

여러 파일을 지정하면 한 파일에서 다른 파일에 정의된 변수를 사용할 수 있습니다. 다음 예에서 `vars.hcl` 파일은 기본값이 `docker.io/library/alpine`인 `BASE_IMAGE` 변수를 정의합니다.

```hcl title="vars.hcl"
variable "BASE_IMAGE" {
  default = "docker.io/library/alpine"
}
```

다음 `docker-bake.hcl` 파일은 `BASE_IMAGE` 변수를 참조하는 `BASE_LATEST` 변수를 정의합니다.

```hcl title="docker-bake.hcl"
variable "BASE_LATEST" {
  default = "${BASE_IMAGE}:latest"
}

target "webapp" {
  contexts = {
    base = BASE_LATEST
  }
}
```

`-f` 플래그로 `vars.hcl` 파일과 `docker-bake.hcl` 파일을 지정해 해석된 빌드 구성을 출력하면 `BASE_LATEST` 변수가 `docker.io/library/alpine:latest`로 해석된 것을 볼 수 있습니다.

```console
$ docker buildx bake -f vars.hcl -f docker-bake.hcl --print app
```

```json
{
  "target": {
    "webapp": {
      "context": ".",
      "contexts": {
        "base": "docker.io/library/alpine:latest"
      },
      "dockerfile": "Dockerfile"
    }
  }
}
```

## 추가 자료

Bake에서 변수를 사용하는 방법을 보여 주는 추가 자료는 다음과 같습니다.

- 환경 변수를 사용해 `variable` 값을 재정의할 수 있습니다. 자세한 내용은 [구성 재정의하기](overrides.md#environment-variables)를 참고하세요.
- 함수에서 전역 변수를 참조하고 사용할 수 있습니다. [HCL 함수](funcs.md#variables-in-functions)를 참고하세요.
- 표현식을 평가할 때 변수 값을 사용할 수 있습니다. [표현식 평가](expressions.md#expressions-with-variables)를 참고하세요.
