<!-- 원문: https://docs.docker.com/build/bake/expressions/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Bake의 표현식 평가

HCL 형식의 Bake 파일은 표현식 평가를 지원하므로 산술 연산을 수행하고 조건에 따라 값을 설정하는 등의 작업을 할 수 있습니다.

## 산술 연산

표현식에서 산술 연산을 수행할 수 있습니다. 다음 예는 두 수를 곱하는 방법을 보여 줍니다.

```hcl title="docker-bake.hcl"
sum = 7*6

target "default" {
  args = {
    answer = sum
  }
}
```

`--print` 플래그로 Bake 파일을 출력하면 `answer` 빌드 인수의 평가된 값이 표시됩니다.

```console
$ docker buildx bake --print
```

```json
{
  "target": {
    "default": {
      "context": ".",
      "dockerfile": "Dockerfile",
      "args": {
        "answer": "42"
      }
    }
  }
}
```

## 삼항 연산자

삼항 연산자를 사용해 조건에 따라 값을 등록할 수 있습니다.

다음 예는 내장 `notequal` [함수](funcs.md)를 사용해 변수가 비어 있지 않을 때만 태그를 추가합니다.

```hcl title="docker-bake.hcl"
variable "TAG" {}

target "default" {
  context="."
  dockerfile="Dockerfile"
  tags = [
    "my-image:latest",
    notequal("",TAG) ? "my-image:${TAG}": ""
  ]
}
```

이 경우 `TAG`가 빈 문자열이므로 결과 빌드 구성에는 하드코딩된 `my-image:latest` 태그만 들어 있습니다.

```console
$ docker buildx bake --print
```

```json
{
  "target": {
    "default": {
      "context": ".",
      "dockerfile": "Dockerfile",
      "tags": ["my-image:latest"]
    }
  }
}
```

## 변수를 사용하는 표현식

[변수](variables.md)와 함께 표현식을 사용해 조건에 따라 값을 설정하거나 산술 연산을 수행할 수 있습니다.

다음 예는 표현식을 사용해 변수의 값에 따라 값을 설정합니다. `v1` 빌드 인수는 변수 `FOO`가 5보다 크면 "higher"로, 그렇지 않으면 "lower"로 설정됩니다. `v2` 빌드 인수는 `IS_FOO` 변수가 참이면 "yes"로, 그렇지 않으면 "no"로 설정됩니다.

```hcl title="docker-bake.hcl"
variable "FOO" {
  default = 3
}

variable "IS_FOO" {
  default = true
}

target "app" {
  args = {
    v1 = FOO > 5 ? "higher" : "lower"
    v2 = IS_FOO ? "yes" : "no"
  }
}
```

`--print` 플래그로 Bake 파일을 출력하면 `v1`과 `v2` 빌드 인수의 평가된 값이 표시됩니다.

```console
$ docker buildx bake --print app
```

```json
{
  "group": {
    "default": {
      "targets": ["app"]
    }
  },
  "target": {
    "app": {
      "context": ".",
      "dockerfile": "Dockerfile",
      "args": {
        "v1": "lower",
        "v2": "yes"
      }
    }
  }
}
```
