<!-- 원문: https://docs.docker.com/build/bake/funcs/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 함수

HCL 함수는 단순한 연결이나 보간보다 더 복잡한 방식으로 빌드 구성의 값을 다루어야 할 때 유용합니다.

## 표준 라이브러리

Bake는 [표준 라이브러리 함수](stdlib.md)를 기본으로 지원합니다.

다음 예는 `add` 함수를 보여 줍니다.

```hcl title="docker-bake.hcl"
variable "TAG" {
  default = "latest"
}

group "default" {
  targets = ["webapp"]
}

target "webapp" {
  args = {
    buildno = "${add(123, 1)}"
  }
}
```

```console
$ docker buildx bake --print webapp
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
      "args": {
        "buildno": "124"
      }
    }
  }
}
```

## 사용자 정의 함수

내장된 표준 라이브러리 함수가 요구를 충족하지 못하면 원하는 일을 정확히 하는 [사용자 정의 함수](https://github.com/hashicorp/hcl/tree/main/ext/userfunc)를 만들 수 있습니다.

다음 예는 `increment` 함수를 정의합니다.

```hcl title="docker-bake.hcl"
function "increment" {
  params = [number]
  result = number + 1
}

group "default" {
  targets = ["webapp"]
}

target "webapp" {
  args = {
    buildno = "${increment(123)}"
  }
}
```

```console
$ docker buildx bake --print webapp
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
      "args": {
        "buildno": "124"
      }
    }
  }
}
```

## 함수 안의 변수

함수 안에서 [변수](variables.md)와 표준 라이브러리 함수를 참조할 수 있습니다.

다음 예는 사용자 지정 함수에서 전역 변수(`REPO`)를 사용합니다.

```hcl title="docker-bake.hcl"
# docker-bake.hcl
variable "REPO" {
  default = "user/repo"
}

function "tag" {
  params = [tag]
  result = ["${REPO}:${tag}"]
}

target "webapp" {
  tags = tag("v1")
}
```

`--print` 플래그로 Bake 파일을 출력하면 `tag` 함수가 `REPO`의 값을 사용해 태그의 접두사를 설정한 것을 볼 수 있습니다.

```console
$ docker buildx bake --print webapp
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
      "tags": ["user/repo:v1"]
    }
  }
}
```
