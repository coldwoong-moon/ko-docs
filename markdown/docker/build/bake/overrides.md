<!-- 원문: https://docs.docker.com/build/bake/overrides/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 구성 재정의하기

Bake는 파일에서 빌드 정의를 로드하는 기능을 지원하지만, 이 정의를 구성하는 데 더 많은 유연성이 필요할 때도 있습니다. 예를 들어 특정 환경에서 빌드할 때나 특정 타깃에 대해 속성을 재정의하고 싶을 수 있습니다.

타깃 속성이나 이를 구성하는 데 사용하는 변수를 재정의하려면 다음을 사용합니다.

- [파일 재정의](#file-overrides)
- [CLI 재정의](#command-line)
- [변수 재정의](#variables)
- [환경 변수 재정의](#environment-variables)

## 파일 재정의

타깃의 빌드 구성을 정의하는 Bake 파일을 여러 개 로드할 수 있습니다. 더 잘 정리하기 위해 구성을 여러 파일로 분리하거나, 로드한 파일에 따라 조건부로 구성을 재정의하려 할 때 유용합니다.

### 기본 파일 조회

`--file` 또는 `-f` 플래그를 사용해 로드할 파일을 지정할 수 있습니다. 파일을 지정하지 않으면 Bake는 다음 조회 순서를 사용합니다.

1. `compose.yaml`
2. `compose.yml`
3. `docker-compose.yml`
4. `docker-compose.yaml`
5. `docker-bake.json`
6. `docker-bake.hcl`
7. `docker-bake.override.json`
8. `docker-bake.override.hcl`

Bake 파일이 둘 이상 발견되면 모든 파일을 로드해 하나의 정의로 병합합니다. 파일은 조회 순서에 따라 병합됩니다.

```console
$ docker buildx bake --print
[+] Building 0.0s (1/1) FINISHED                                                                                                                                                                                            
 => [internal] load local bake definitions                                                                                                                                                                             0.0s
 => => reading compose.yaml 45B / 45B                                                                                                                                                                                  0.0s
 => => reading docker-bake.hcl 113B / 113B                                                                                                                                                                             0.0s
 => => reading docker-bake.override.hcl 65B / 65B
```

병합된 파일에 중복된 속성 정의가 있으면, 속성에 따라 그 정의들이 병합되거나 마지막에 나온 것으로 재정의됩니다.

Bake는 발견한 순서대로 모든 파일을 로드하려고 시도합니다. 여러 파일이 같은 타깃을 정의하면 속성은 병합되거나 재정의됩니다. 재정의의 경우 마지막에 로드된 것이 우선합니다.

예를 들어 다음과 같은 파일이 있다고 합시다.

```hcl title="docker-bake.hcl"
variable "TAG" {
  default = "foo"
}

target "default" {
  tags = ["username/my-app:${TAG}"]
}
```

```hcl title="docker-bake.override.hcl"
variable "TAG" {
  default = "bar"
}
```

기본 조회 순서에서 `docker-bake.override.hcl`이 마지막에 로드되므로 `TAG` 변수는 값 `bar`로 재정의됩니다.

```console
$ docker buildx bake --print
{
  "target": {
    "default": {
      "context": ".",
      "dockerfile": "Dockerfile",
      "tags": ["username/my-app:bar"]
    }
  }
}
```

### 수동 파일 재정의

`--file` 플래그를 사용하면 로드할 파일을 명시적으로 지정할 수 있으며, 이를 조건부로 재정의 파일을 적용하는 방법으로 사용할 수 있습니다.

예를 들어 특정 환경을 위한 구성 집합을 정의한 파일을 만들고, 그 환경용으로 빌드할 때만 로드할 수 있습니다. 다음 예는 `TAG` 변수를 `bar`로 설정하는 `override.hcl` 파일을 로드하는 방법을 보여 줍니다. 그런 다음 `default` 타깃에서 `TAG` 변수를 사용합니다.

```hcl title="docker-bake.hcl"
variable "TAG" {
  default = "foo"
}

target "default" {
  tags = ["username/my-app:${TAG}"]
}
```

```hcl title="overrides.hcl"
variable "TAG" {
  default = "bar"
}
```

`--file` 플래그 없이 빌드 구성을 출력하면 `TAG` 변수가 기본값 `foo`로 설정된 것을 볼 수 있습니다.

```console
$ docker buildx bake --print
{
  "target": {
    "default": {
      "context": ".",
      "dockerfile": "Dockerfile",
      "tags": [
        "username/my-app:foo"
      ]
    }
  }
}
```

`--file` 플래그로 `overrides.hcl` 파일을 로드하면 `TAG` 변수가 값 `bar`로 재정의됩니다.

```console
$ docker buildx bake -f docker-bake.hcl -f overrides.hcl --print
{
  "target": {
    "default": {
      "context": ".",
      "dockerfile": "Dockerfile",
      "tags": [
        "username/my-app:bar"
      ]
    }
  }
}
```

## 명령줄

명령줄에서 [`--set` 플래그](https://docs.docker.com/reference/cli/docker/buildx/bake/#set)를 사용해 타깃 구성을 재정의할 수도 있습니다.

```hcl
# docker-bake.hcl
target "app" {
  args = {
    mybuildarg = "foo"
  }
}
```

```console
$ docker buildx bake --set app.arg.mybuildarg=bar \
    --set app.platform=linux/arm64 app --print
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
        "mybuildarg": "bar"
      },
      "platforms": ["linux/arm64"]
    }
  }
}
```

!!! note "Note"

    `--set`은 반복해서 사용할 수 있는 플래그입니다. `tag` 같은 배열 필드에는 `--set`을 반복해 여러 값을 제공하거나, `+=`를 사용해 대체하지 않고 덧붙입니다. `--set app.tag=`와 같은 빈 할당은 배열을 비웁니다. 뒤따르는 할당은 비운 배열에 값을 추가합니다. `--set app.tag=[a,b]` 같은 배열 리터럴 문법은 지원되지 않습니다.

재정의 키에는 `arg`, `secret`, `tag` 같은 단수형 이름을 사용합니다. 이 이름은 `--set` 선택자에 적용됩니다. Bake 파일의 속성은 `args`와 `tags` 같은 기존 이름을 유지합니다. 예전의 복수형 재정의 표기도 별칭으로 계속 지원됩니다.

`context`와 `contexts`는 별칭이 아닙니다. `context`는 기본 빌드 컨텍스트를 설정하고, `contexts.<name>`은 이름 있는 컨텍스트 하나를 설정합니다. 별칭 `secrets`는 시크릿 목록 재정의에만 적용됩니다. `secrets.<id>`는 유효하지 않습니다.

패턴으로 여러 타깃을 지정할 수 있습니다. Bake가 읽기 전에 셸이 패턴을 확장하지 않도록 재정의를 따옴표로 묶으세요.

```console
$ docker buildx bake --set 'foo*.arg.mybuildarg=value'
$ docker buildx bake --set '*.platform=linux/arm64'
$ docker buildx bake --set 'foo*.no-cache'
```

첫 번째와 세 번째 명령은 이름이 `foo`로 시작하는 타깃에 영향을 줍니다. 두 번째 명령은 모든 타깃의 플랫폼을 설정합니다. 재정의 키, 별칭, 패턴 문법, `+=`를 지원하는 필드의 전체 목록은 [`--set` 레퍼런스](https://docs.docker.com/reference/cli/docker/buildx/bake/#set)를 참고하세요.

### 목록 속성 재정의하기

`secret`, `ssh`, `output` 같은 속성은 Bake 파일에서 객체의 목록을 사용할 수 있습니다. `--set` 값에서는 HCL 객체나 배열이 아니라 해당 빌드 플래그의 인라인 문법을 사용합니다. 예를 들어 `secret`은 [`build --secret`](https://docs.docker.com/reference/cli/docker/buildx/build/#secret)과 같은 `id=...,src=...` 문법을 사용합니다.

`=`를 사용하면 시크릿 목록을 대체하고, `+=`를 사용하면 시크릿을 추가하며, 빈 값을 사용하면 목록을 비웁니다.

```console
$ docker buildx bake --set app.secret=id=aws,src=./credentials app
$ docker buildx bake --set app.secret+=id=gcp,env=GCP_CREDENTIALS app
$ docker buildx bake --set app.secret= app
```

이 작업들은 목록 전체에 영향을 줍니다. 다른 시크릿은 유지하면서 선언된 시크릿 하나의 소스만 바꾸려면 `secret.<id>`를 사용합니다.

### 시크릿 소스 재정의하기

`--set <target>.secret.<id>=<source>`를 사용하면 타깃의 시크릿 목록을 대체하지 않고 기존 시크릿의 소스를 바꿀 수 있습니다. 시크릿 ID는 타깃에 이미 선언되어 있어야 합니다.

예를 들어 Bake 파일에서 `aws` 시크릿을 선언합니다.

```hcl title="docker-bake.hcl"
target "app" {
  secret = [{
    id  = "aws"
    src = "./credentials"
  }]
}
```

환경 변수나 다른 파일에서 값을 제공합니다.

```console
$ docker buildx bake --set app.secret.aws=env=AWS_CREDENTIALS app
$ docker buildx bake --set app.secret.aws=src=/path/to/credentials app
```

빌드는 여전히 시크릿을 `aws`로 받습니다. 선언된 다른 시크릿은 기존 소스를 유지합니다. 타깃이 `aws`를 선언하지 않았거나 재정의 값의 `id=`가 다른 시크릿을 가리키면 재정의가 실패합니다. 이 형식은 `+=`를 지원하지 않습니다.

이름을 지정한 소스 재정의는 시크릿 목록 재정의 뒤에 적용되므로 결과 목록에 해당 ID가 있어야 합니다. 값은 `env=...`나 `src=...`를 사용해 완전한 소스를 기술합니다. `secret.aws.env` 같은 객체 필드를 가리키는 것이 아닙니다.

### 자원 제한 재정의하기

`--set <target>.resource.<name>=<value>`를 사용하면 빌드 단계를 실행하는 컨테이너의 자원 제한을 바꿀 수 있습니다. 예를 들어 `app` 타깃의 메모리 제한과 CPU 제한을 재정의합니다.

```console
$ docker buildx bake --set app.resource.memory=2g \
    --set app.resource.cpu-quota=50000 app
```

지원되는 이름은 `memory`, `memory-swap`, `cpu-shares`, `cpu-period`, `cpu-quota`, `cpuset-cpus`, `cpuset-mems`입니다. 각 재정의는 이름을 지정한 제한만 바꾸고 Bake 정의의 다른 제한은 유지합니다. 자원 재정의는 `+=`를 지원하지 않습니다.

이 제한을 사용하려면 단계별 자원 제한을 지원하는 BuildKit 데몬이 필요하며 Linux에서 적용됩니다. 동시에 실행되는 Bake 타깃의 수가 아니라 빌드 단계 안의 자원을 제어합니다. 단위와 지원되는 값은 [`--resource` 레퍼런스](https://docs.docker.com/reference/cli/docker/buildx/build/#resource)를, 파일 구성은 [`resources` 속성](reference.md#targetresources)을 참고하세요.

## 변수

`--var NAME=value`를 사용하면 한 번의 호출에 대해 선언된 Bake 변수를 재정의할 수 있습니다. 예를 들어 셸에서 내보내지 않고 `TAG`를 설정합니다.

```console
$ docker buildx bake --var TAG=dev webapp
```

이 값은 같은 이름의 환경 변수보다 우선합니다. `--set webapp.tags=...`와 달리 Bake 정의에서 변수를 사용하는 모든 곳의 값을 바꿉니다. 우선순위, 유형, 반복 플래그는 [변수 값 재정의하기](variables.md#override-variable-values)를 참고하세요.

## 환경 변수

환경 변수를 사용해 구성을 재정의할 수도 있습니다.

Bake에서는 환경 변수를 사용해 `variable` 블록의 값을 재정의할 수 있습니다. 환경 변수로 재정의할 수 있는 것은 `variable` 블록뿐입니다. 즉 bake 파일에서 변수를 정의한 다음, 같은 이름의 환경 변수를 설정해 재정의해야 합니다.

이 조회를 비활성화하려면 `BUILDX_BAKE_DISABLE_VARS_ENV_LOOKUP=1`을 설정합니다. [변수 레퍼런스](../building/variables.md#buildx_bake_disable_vars_env_lookup)를 참고하세요. 여전히 `--var NAME=value`로 변수 값을 명시적으로 제공할 수 있습니다.

다음 예는 Bake 파일에서 기본값이 있는 `TAG` 변수를 정의하고 환경 변수로 재정의하는 방법을 보여 줍니다.

```hcl
variable "TAG" {
  default = "latest"
}

target "default" {
  context = "."
  dockerfile = "Dockerfile"
  tags = ["docker.io/username/webapp:${TAG}"]
}
```

```console
$ export TAG=$(git rev-parse --short HEAD)
$ docker buildx bake --print webapp
```

`TAG` 변수는 환경 변수의 값, 즉 `git rev-parse --short HEAD`로 생성한 짧은 커밋 해시로 재정의됩니다.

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
      "tags": ["docker.io/username/webapp:985e9e9"]
    }
  }
}
```

### 유형 강제 변환

문자열이 아닌 변수를 환경 변수로 재정의하는 기능이 지원됩니다. 환경 변수로 전달된 값은 먼저 적절한 유형으로 강제 변환됩니다.

다음 예는 `PORT` 변수를 정의합니다. `backend` 타깃은 `PORT` 변수를 그대로 사용하고, `frontend` 타깃은 `PORT`의 값을 1만큼 증가시켜 사용합니다.

```hcl
variable "PORT" {
  default = 3000
}

group "default" {
  targets = ["backend", "frontend"]
}

target "backend" {
  args = {
    PORT = PORT
  }
}

target "frontend" {
  args = {
    PORT = add(PORT, 1)
  }
}
```

환경 변수로 `PORT`를 재정의하면 `frontend` 타깃의 표현식이 실행되기 전에 먼저 값을 예상 유형인 정수로 강제 변환합니다.

```console
$ PORT=7070 docker buildx bake --print
```

```json
{
  "group": {
    "default": {
      "targets": [
        "backend",
        "frontend"
      ]
    }
  },
  "target": {
    "backend": {
      "context": ".",
      "dockerfile": "Dockerfile",
      "args": {
        "PORT": "7070"
      }
    },
    "frontend": {
      "context": ".",
      "dockerfile": "Dockerfile",
      "args": {
        "PORT": "7071"
      }
    }
  }
}
```
