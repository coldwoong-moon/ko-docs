<!-- 원문: https://docs.docker.com/build/bake/reference/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Bake 파일 레퍼런스

Bake 파일은 `docker buildx bake`를 사용해 실행하는 워크플로를 정의하는 파일입니다.

## 파일 형식

다음 파일 형식으로 Bake 파일을 정의할 수 있습니다.

- HashiCorp Configuration Language(HCL)
- JSON
- YAML(Compose 파일)

기본적으로 Bake는 다음 조회 순서를 사용해 구성 파일을 찾습니다.

1. `compose.yaml`
2. `compose.yml`
3. `docker-compose.yml`
4. `docker-compose.yaml`
5. `docker-bake.json`
6. `docker-bake.hcl`
7. `docker-bake.override.json`
8. `docker-bake.override.hcl`

`--file` 플래그를 사용해 파일 위치를 명시적으로 지정할 수 있습니다.

```console
$ docker buildx bake --file ../docker/bake.hcl --print
```

파일을 명시적으로 지정하지 않으면 Bake는 현재 작업 디렉터리에서 파일을 검색합니다. Bake 파일이 둘 이상 발견되면 모든 파일이 하나의 정의로 병합됩니다. 파일은 조회 순서에 따라 병합됩니다. 즉 프로젝트에 `compose.yaml` 파일과 `docker-bake.hcl` 파일이 모두 있으면 Bake는 `compose.yaml` 파일을 먼저 로드한 다음 `docker-bake.hcl` 파일을 로드합니다.

병합된 파일에 중복된 속성 정의가 있으면 속성에 따라 병합되거나 마지막에 나온 정의로 재정의됩니다. 다음 속성은 마지막에 나온 정의로 재정의됩니다.

- `target.cache-to`
- `target.dockerfile-inline`
- `target.dockerfile`
- `target.output`
- `target.platforms`
- `target.pull`
- `target.tags`
- `target.target`

예를 들어 `compose.yaml`과 `docker-bake.hcl`이 모두 `tags` 속성을 정의하면 `docker-bake.hcl`이 사용됩니다.

```console
$ cat compose.yaml
services:
  webapp:
    build:
      context: .
      tags:
        - bar
$ cat docker-bake.hcl
target "webapp" {
  tags = ["foo"]
}
$ docker buildx bake --print webapp
{
  "group": {
    "default": {
      "targets": [
        "webapp"
      ]
    }
  },
  "target": {
    "webapp": {
      "context": ".",
      "dockerfile": "Dockerfile",
      "tags": [
        "foo"
      ]
    }
  }
}
```

다른 모든 속성은 병합됩니다. 예를 들어 `compose.yaml`과 `docker-bake.hcl`이 모두 `labels` 속성에 고유한 항목을 정의하면 모든 항목이 포함됩니다. 같은 레이블의 중복 항목은 재정의됩니다.

```console
$ cat compose.yaml
services:
  webapp:
    build:
      context: .
      labels: 
        com.example.foo: "foo"
        com.example.name: "Alice"
$ cat docker-bake.hcl
target "webapp" {
  labels = {
    "com.example.bar" = "bar"
    "com.example.name" = "Bob"
  }
}
$ docker buildx bake --print webapp
{
  "group": {
    "default": {
      "targets": [
        "webapp"
      ]
    }
  },
  "target": {
    "webapp": {
      "context": ".",
      "dockerfile": "Dockerfile",
      "labels": {
        "com.example.foo": "foo",
        "com.example.bar": "bar",
        "com.example.name": "Bob"
      }
    }
  }
}
```

## 문법

Bake 파일은 다음 속성(property) 유형을 지원합니다.

- `target`: 빌드 타깃
- `group`: 빌드 타깃의 모음
- `variable`: 빌드 인수와 변수
- `function`: 사용자 지정 Bake 함수

속성은 Bake 파일에서 계층적 블록으로 정의합니다. 속성 하나에 하나 이상의 특성(attribute)을 할당할 수 있습니다.

다음 코드 조각은 간단한 Bake 파일의 JSON 표현을 보여 줍니다. 이 Bake 파일은 변수, 그룹, 타깃의 세 가지 속성을 정의합니다.

```json
{
  "variable": {
    "TAG": {
      "default": "latest"
    }
  },
  "group": {
    "default": {
      "targets": ["webapp"]
    }
  },
  "target": {
    "webapp": {
      "dockerfile": "Dockerfile",
      "tags": ["docker.io/username/webapp:${TAG}"]
    }
  }
}
```

Bake 파일의 JSON 표현에서 속성은 객체이고, 특성은 그 객체에 할당된 값입니다.

다음 예는 같은 Bake 파일을 HCL 형식으로 보여 줍니다.

```hcl
variable "TAG" {
  default = "latest"
}

group "default" {
  targets = ["webapp"]
}

target "webapp" {
  dockerfile = "Dockerfile"
  tags = ["docker.io/username/webapp:${TAG}"]
}
```

HCL은 Bake 파일에 권장하는 형식입니다. 문법 차이 외에도 HCL에서는 JSON과 YAML 형식이 지원하지 않는 기능을 사용할 수 있습니다.

이 문서의 예는 HCL 형식을 사용합니다.

## 타깃

타깃은 단일 `docker build` 호출을 나타냅니다. 다음 빌드 명령을 살펴보세요.

```console
$ docker build \
  --file=Dockerfile.webapp \
  --tag=docker.io/username/webapp:latest \
  https://github.com/username/webapp
```

이 명령을 Bake 파일에서 다음과 같이 표현할 수 있습니다.

```hcl
target "webapp" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  context = "https://github.com/username/webapp"
}
```

다음 표는 타깃에 할당할 수 있는 속성의 전체 목록을 보여 줍니다.

| 이름                                            | 유형    | 설명                                                                 |
|-------------------------------------------------|---------|----------------------------------------------------------------------|
| [`args`](#targetargs)                           | Map     | 빌드 인수                                                            |
| [`annotations`](#targetannotations)             | List    | 익스포터 애너테이션                                                  |
| [`attest`](#targetattest)                       | List    | 빌드 증명                                                            |
| [`cache-from`](#targetcache-from)               | List    | 외부 캐시 소스                                                       |
| [`cache-to`](#targetcache-to)                   | List    | 외부 캐시 대상                                                       |
| [`call`](#targetcall)                           | String  | 타깃에 대해 호출할 프런트엔드 메서드 지정                            |
| [`context`](#targetcontext)                     | String  | 지정한 경로나 URL에 있는 파일 집합                                   |
| [`contexts`](#targetcontexts)                   | Map     | 추가 빌드 컨텍스트                                                   |
| [`description`](#targetdescription)             | String  | 타깃 설명                                                            |
| [`dockerfile-inline`](#targetdockerfile-inline) | String  | 인라인 Dockerfile 문자열                                             |
| [`dockerfile`](#targetdockerfile)               | String  | Dockerfile 위치                                                      |
| [`entitlements`](#targetentitlements)           | List    | 빌드 과정을 실행하는 데 필요한 권한                                  |
| [`extra-hosts`](#targetextra-hosts)             | List    | 사용자 지정 호스트-IP 매핑                                           |
| [`inherits`](#targetinherits)                   | List    | 다른 타깃의 속성 상속                                                |
| [`labels`](#targetlabels)                       | Map     | 이미지의 메타데이터                                                  |
| [`matrix`](#targetmatrix)                       | Map     | 하나의 타깃을 여러 타깃으로 분기하는 변수 집합 정의                  |
| [`name`](#targetname)                           | String  | 매트릭스를 사용할 때 타깃 이름 재정의                                |
| [`no-cache-filter`](#targetno-cache-filter)     | List    | 특정 단계의 빌드 캐시 비활성화                                       |
| [`no-cache`](#targetno-cache)                   | Boolean | 빌드 캐시 완전히 비활성화                                            |
| [`output`](#targetoutput)                       | List    | 출력 대상                                                            |
| [`policy`](#targetpolicy)                       | List    | 빌드 소스와 메타데이터를 검증하는 정책                               |
| [`platforms`](#targetplatforms)                 | List    | 대상 플랫폼                                                          |
| [`pull`](#targetpull)                           | Boolean | 항상 이미지 가져오기                                                 |
| [`resources`](#targetresources)                 | Map     | 빌드 컨테이너의 자원 제한                                            |
| [`secret`](#targetsecret)                       | List    | 빌드에 노출할 시크릿                                                 |
| [`shm-size`](#targetshm-size)                   | List    | `/dev/shm`의 크기                                                    |
| [`ssh`](#targetssh)                             | List    | 빌드에 노출할 SSH 에이전트 소켓 또는 키                              |
| [`tags`](#targettags)                           | List    | 이미지 이름과 태그                                                   |
| [`target`](#targettarget)                       | String  | 대상 빌드 단계                                                       |
| [`ulimits`](#targetulimits)                     | List    | ulimit 옵션                                                          |

### `target.args`

`args` 속성을 사용해 타깃의 빌드 인수를 정의합니다. 빌드 명령에 [`--build-arg`][build-arg] 플래그를 전달하는 것과 같은 효과가 있습니다.

```hcl
target "default" {
  args = {
    VERSION = "0.0.0+unknown"
  }
}
```

`args` 속성이 `null` 값을 사용하도록 설정할 수 있습니다. 그러면 `target`이 Dockerfile에 지정된 `ARG` 값을 사용하게 됩니다.

```hcl
variable "GO_VERSION" {
  default = "1.20.3"
}

target "webapp" {
  dockerfile = "webapp.Dockerfile"
  tags = ["docker.io/username/webapp"]
}

target "db" {
  args = {
    GO_VERSION = null
  }
  dockerfile = "db.Dockerfile"
  tags = ["docker.io/username/db"]
}
```

### `target.annotations`

`annotations` 속성을 사용하면 bake로 빌드한 이미지에 애너테이션을 추가할 수 있습니다. 이 키는 `KEY=VALUE` 형식의 애너테이션 목록을 받습니다.

```hcl
target "default" {
  output = [{ type = "image", name = "foo" }]
  annotations = ["org.opencontainers.image.authors=dvdksn"]
}
```

기본적으로 애너테이션은 이미지 매니페스트에 추가됩니다. 애너테이션을 달려는 모든 수준을 쉼표로 구분한 목록이 들어 있는 접두사를 애너테이션에 추가해 수준을 구성할 수 있습니다. 다음 예는 이미지 인덱스와 매니페스트 모두에 애너테이션을 추가합니다.

```hcl
target "default" {
  output = [
    {
      type = "image"
      name = "foo"
    }
  ]
  annotations = ["index,manifest:org.opencontainers.image.authors=dvdksn"]
}
```

지원하는 수준은 [애너테이션 수준 지정하기](../metadata/annotations.md#specifying-annotation-levels)를 참고하세요.

### `target.attest`

`attest` 속성을 사용하면 타깃에 [빌드 증명][attestations]을 적용할 수 있습니다. 이 속성은 증명 매개변수의 긴 형식 CSV 버전을 받습니다.

```hcl
target "default" {
  attest = [
    {
      type = "provenance"
      mode = "max"
    },
    {
      type = "sbom"
    }
  ]
}
```

### `target.cache-from`

빌드 캐시 소스입니다. 빌더는 지정한 위치에서 캐시를 가져옵니다. [Buildx 캐시 스토리지 백엔드][cache-backends]를 사용하며 [`--cache-from`][cache-from] 플래그와 같은 방식으로 동작합니다. 목록 값을 받으므로 여러 캐시 소스를 지정할 수 있습니다.

```hcl
target "app" {
  cache-from = [
    {
      type = "s3"
      region = "eu-west-1"
      bucket = "mybucket"
    },
    {
      type = "registry"
      ref = "user/repo:cache"
    }
  ]
}
```

### `target.cache-to`

빌드 캐시 내보내기 대상입니다. 빌더는 지정한 위치로 빌드 캐시를 내보냅니다. [Buildx 캐시 스토리지 백엔드][cache-backends]를 사용하며 [`--cache-to` 플래그][cache-to]와 같은 방식으로 동작합니다. 목록 값을 받으므로 여러 캐시 내보내기 대상을 지정할 수 있습니다.

```hcl
target "app" {
  cache-to = [
    {
      type = "s3"
      region = "eu-west-1"
      bucket = "mybucket"
    },
    {
      type = "inline"
    }
  ]
}
```

### `target.call`

사용할 프런트엔드 메서드를 지정합니다. 프런트엔드 메서드를 사용하면 예를 들어 빌드를 실행하는 대신 빌드 검사만 실행할 수 있습니다. `--call` 플래그와 같습니다.

```hcl
target "app" {
  call = "check"
}
```

지원하는 값은 다음과 같습니다.

- `build`: 타깃을 빌드합니다(기본값).
- `check`: 타깃의 [빌드 검사](../checks.md)를 평가합니다.
- `outline`: 타깃의 빌드 인수와 (있는 경우) 기본값을 표시합니다.
- `targets`: 로드된 정의의 모든 Bake 타깃을 [설명](#targetdescription)과 함께 나열합니다.

프런트엔드 메서드에 대한 자세한 내용은 [`docker buildx build --call`](https://docs.docker.com/reference/cli/docker/buildx/build/#call)의 CLI 레퍼런스를 참고하세요.

### `target.context`

이 타깃에 사용할 빌드 컨텍스트의 위치를 지정합니다. URL이나 디렉터리 경로를 받습니다. 빌드 명령에 전달하는 [빌드 컨텍스트][ref-context] 위치 인수와 같습니다.

```hcl
target "app" {
  context = "./src/www"
}
```

기본적으로 현재 작업 디렉터리(`"."`)로 해석됩니다. `target.context`와 `target.contexts`의 로컬 디렉터리 경로를 각 경로를 정의한 Bake 파일을 기준으로 해석하려면 `BUILDX_BAKE_FILE_RELATIVE_PATHS=1`을 설정합니다. Compose 파일은 첫 번째 Compose 파일의 디렉터리를 기준으로 사용하며, 이는 Compose 프로젝트 디렉터리의 의미와 일치합니다. 이 옵트인이 활성화되어 있을 때 현재 작업 디렉터리를 기준으로 유지해야 하는 경로에는 `cwd://`를 사용합니다.

```console
$ docker buildx bake --print -f - <<< 'target "default" {}'
[+] Building 0.0s (0/0)
{
  "target": {
    "default": {
      "context": ".",
      "dockerfile": "Dockerfile"
    }
  }
}
```

### `target.contexts`

추가 빌드 컨텍스트입니다. [`--build-context` 플래그][build-context]와 같습니다. 이 속성은 맵을 받으며, 키는 빌드에서 참조할 수 있는 이름 있는 컨텍스트가 됩니다.

로컬 디렉터리, Git URL, 심지어 다른 Bake 타깃 같은 여러 유형의 컨텍스트를 지정할 수 있습니다. Bake는 컨텍스트 값의 패턴에 따라 컨텍스트의 유형을 자동으로 결정합니다.

| 컨텍스트 유형   | 예                                        |
| --------------- | ----------------------------------------- |
| 컨테이너 이미지 | `docker-image://alpine@sha256:0123456789` |
| Git URL         | `https://github.com/user/proj.git`        |
| HTTP URL        | `https://example.com/files`               |
| 로컬 디렉터리   | `../path/to/src`                          |
| Bake 타깃       | `target:base`                             |

#### 이미지 버전 고정하기

```hcl
# docker-bake.hcl
target "app" {
  contexts = {
    alpine = "docker-image://alpine:3.13"
  }
}
```

```Dockerfile
# Dockerfile
FROM alpine
RUN echo "Hello world"
```

#### 로컬 디렉터리 사용하기

```hcl
# docker-bake.hcl
target "app" {
  contexts = {
    src = "../path/to/source"
  }
}
```

```Dockerfile
# Dockerfile
FROM scratch AS src
FROM golang
COPY --from=src . .
```

#### 다른 타깃을 베이스로 사용하기

!!! note "Note"

    이 옵션보다 일반적인 다단계 빌드를 사용하는 것이 좋습니다. 하나로 쉽게 병합할 수 없는 여러 Dockerfile이 있을 때 이 기능을 사용할 수 있습니다.

```hcl
# docker-bake.hcl
target "base" {
  dockerfile = "baseapp.Dockerfile"
}

target "app" {
  contexts = {
    baseapp = "target:base"
  }
}
```

```Dockerfile
# Dockerfile
FROM baseapp
RUN echo "Hello world"
```

### `target.description`

타깃의 목적이나 기능을 명확히 하는, 사람이 읽을 수 있는 타깃 설명을 정의합니다.

```hcl
target "lint" {
  description = "Runs golangci-lint to detect style errors"
  args = {
    GOLANGCI_LINT_VERSION = null
  }
  dockerfile = "lint.Dockerfile"
}
```

이 속성은 `docker buildx bake --list=targets` 옵션과 함께 사용할 때 유용하며, Bake 파일에서 사용할 수 있는 빌드 타깃을 나열할 때 더 많은 정보를 출력합니다.

### `target.dockerfile-inline`

문자열 값을 빌드 타깃의 인라인 Dockerfile로 사용합니다.

```hcl
target "default" {
  dockerfile-inline = "FROM alpine\nENTRYPOINT [\"echo\", \"hello\"]"
}
```

`dockerfile-inline`은 `dockerfile` 속성보다 우선합니다. 둘 다 지정하면 Bake는 인라인 버전을 사용합니다.

### `target.dockerfile`

빌드에 사용할 Dockerfile의 이름입니다. `docker build` 명령의 [`--file` 플래그][file]와 같습니다.

```hcl
target "default" {
  dockerfile = "./src/www/Dockerfile"
}
```

기본적으로 `"Dockerfile"`로 해석됩니다.

```console
$ docker buildx bake --print -f - <<< 'target "default" {}'
[+] Building 0.0s (0/0)
{
  "target": {
    "default": {
      "context": ".",
      "dockerfile": "Dockerfile"
    }
  }
}
```

### `target.entitlements`

권한(entitlement)은 빌드 과정을 실행하는 데 필요한 권한입니다.

현재 지원하는 권한은 다음과 같습니다.

- `network.host`: 빌드가 호스트 네트워크에 접근하는 명령을 사용하는 것을 허용합니다. Dockerfile에서 호스트 네트워크를 활성화해 명령을 실행하려면 [`RUN --network=host`](../../reference/dockerfile.md#run---networkhost)를 사용합니다.

- `security.insecure`: 빌드가 기본 보안 샌드박스의 제한을 받지 않는 권한 있는 컨테이너에서 명령을 실행하는 것을 허용합니다. 이런 컨테이너는 시스템 자원에 접근하고 수정할 수 있습니다. Dockerfile에서 권한 있는 컨테이너로 명령을 실행하려면 [`RUN --security=insecure`](../../reference/dockerfile.md#run---security)를 사용합니다.

```hcl
target "integration-tests" {
  # this target requires privileged containers to run nested containers
  entitlements = ["security.insecure"]
}
```

권한은 두 단계 과정으로 활성화됩니다. 첫째, 타깃이 필요한 권한을 선언해야 합니다. 둘째, `bake` 명령을 호출할 때 사용자가 `--allow` 플래그를 전달하거나 대화형 터미널에서 메시지가 표시될 때 권한을 확인해 권한을 부여해야 합니다. 이는 사용자가 빌드 과정에 부여하는 권한이 안전하지 않을 수 있음을 인식하게 하기 위한 것입니다.

### `target.extra-hosts`

`extra-hosts` 속성을 사용해 타깃의 사용자 지정 호스트-IP 매핑을 정의합니다. 빌드 명령에 [`--add-host`][add-host] 플래그를 전달하는 것과 같은 효과가 있습니다.

```hcl
target "default" {
  extra-hosts = {
    my_hostname = "8.8.8.8"
  }
}
```

### `target.inherits`

타깃은 다른 타깃의 속성을 상속할 수 있습니다. 한 타깃에서 다른 타깃을 참조하려면 `inherits`를 사용합니다.

다음 예에서 `app-dev` 타깃은 이미지 이름과 태그를 지정합니다. `app-release` 타깃은 `inherits`를 사용해 태그 이름을 재사용합니다.

```hcl
variable "TAG" {
  default = "latest"
}

target "app-dev" {
  tags = ["docker.io/username/myapp:${TAG}"]
}

target "app-release" {
  inherits = ["app-dev"]
  platforms = ["linux/amd64", "linux/arm64"]
}
```

`inherits` 속성은 목록이므로 다른 여러 타깃의 속성을 재사용할 수 있습니다. 다음 예에서 `app-release` 타깃은 `app-dev`와 `_release` 타깃의 속성을 모두 재사용합니다.

```hcl
target "app-dev" {
  args = {
    GO_VERSION = "1.20"
    BUILDX_EXPERIMENTAL = 1
  }
  tags = ["docker.io/username/myapp"]
  dockerfile = "app.Dockerfile"
  labels = {
    "org.opencontainers.image.source" = "https://github.com/username/myapp"
  }
}

target "_release" {
  args = {
    BUILDKIT_CONTEXT_KEEP_GIT_DIR = 1
    BUILDX_EXPERIMENTAL = 0
  }
}

target "app-release" {
  inherits = ["app-dev", "_release"]
  platforms = ["linux/amd64", "linux/arm64"]
}
```

여러 타깃에서 속성을 상속할 때 충돌이 있으면 `inherits` 목록에서 마지막에 나오는 타깃이 우선합니다. 앞의 예는 `app-release` 타깃에 대해 `BUILDX_EXPERIMENTAL` 인수를 두 번 정의합니다. 상속 체인에서 `_release` 타깃이 마지막에 나오므로 `0`으로 해석됩니다.

```console
$ docker buildx bake --print app-release
[+] Building 0.0s (0/0)
{
  "group": {
    "default": {
      "targets": [
        "app-release"
      ]
    }
  },
  "target": {
    "app-release": {
      "context": ".",
      "dockerfile": "app.Dockerfile",
      "args": {
        "BUILDKIT_CONTEXT_KEEP_GIT_DIR": "1",
        "BUILDX_EXPERIMENTAL": "0",
        "GO_VERSION": "1.20"
      },
      "labels": {
        "org.opencontainers.image.source": "https://github.com/username/myapp"
      },
      "tags": [
        "docker.io/username/myapp"
      ],
      "platforms": [
        "linux/amd64",
        "linux/arm64"
      ]
    }
  }
}
```

### `target.labels`

빌드에 이미지 레이블을 할당합니다. `docker build`의 `--label` 플래그와 같습니다.

```hcl
target "default" {
  labels = {
    "org.opencontainers.image.source" = "https://github.com/username/myapp"
    "com.docker.image.source.entrypoint" = "Dockerfile"
  }
}
```

레이블에 `null` 값을 사용할 수 있습니다. 그러면 빌더는 Dockerfile에 지정된 레이블 값을 사용합니다.

### `target.matrix`

매트릭스 전략을 사용하면 지정한 매개변수에 따라 단일 타깃을 여러 변형으로 분기할 수 있습니다. [GitHub Actions의 매트릭스 전략]과 비슷한 방식으로 동작합니다. 이를 사용해 bake 정의의 중복을 줄일 수 있습니다.

`matrix` 속성은 매개변수 이름을 값 목록에 매핑한 맵입니다. Bake는 가능한 각 값 조합을 별도의 타깃으로 빌드합니다.

생성되는 각 타깃은 **반드시** 고유한 이름을 가져야 합니다. 타깃 이름을 해석하는 방식을 지정하려면 `name` 속성을 사용합니다.

다음 예는 `app` 타깃을 `app-foo`와 `app-bar`로 해석합니다. 또한 매트릭스 값을 사용해 [대상 빌드 단계](#targettarget)를 정의합니다.

```hcl
target "app" {
  name = "app-${tgt}"
  matrix = {
    tgt = ["foo", "bar"]
  }
  target = tgt
}
```

```console
$ docker buildx bake --print app
[+] Building 0.0s (0/0)
{
  "group": {
    "app": {
      "targets": [
        "app-foo",
        "app-bar"
      ]
    },
    "default": {
      "targets": [
        "app"
      ]
    }
  },
  "target": {
    "app-bar": {
      "context": ".",
      "dockerfile": "Dockerfile",
      "target": "bar"
    },
    "app-foo": {
      "context": ".",
      "dockerfile": "Dockerfile",
      "target": "foo"
    }
  }
}
```

#### 여러 축

매트릭스에 여러 키를 지정해 여러 축으로 타깃을 분기할 수 있습니다. 여러 매트릭스 키를 사용하면 Bake는 가능한 모든 변형을 빌드합니다.

다음 예는 타깃 네 개를 빌드합니다.

- `app-foo-1-0`
- `app-foo-2-0`
- `app-bar-1-0`
- `app-bar-2-0`

```hcl
target "app" {
  name = "app-${tgt}-${replace(version, ".", "-")}"
  matrix = {
    tgt = ["foo", "bar"]
    version = ["1.0", "2.0"]
  }
  target = tgt
  args = {
    VERSION = version
  }
}
```

#### 매트릭스 타깃당 여러 값

단일 값 이상으로 매트릭스를 구분하려면 맵을 매트릭스 값으로 사용할 수 있습니다. Bake는 각 맵에 대해 타깃을 만들며, 점 표기법을 사용해 중첩된 값에 접근할 수 있습니다.

다음 예는 타깃 두 개를 빌드합니다.

- `app-foo-1-0`
- `app-bar-2-0`

```hcl
target "app" {
  name = "app-${item.tgt}-${replace(item.version, ".", "-")}"
  matrix = {
    item = [
      {
        tgt = "foo"
        version = "1.0"
      },
      {
        tgt = "bar"
        version = "2.0"
      }
    ]
  }
  target = item.tgt
  args = {
    VERSION = item.version
  }
}
```

### `target.name`

매트릭스 전략을 사용하는 타깃의 이름 해석을 지정합니다. 다음 예는 `app` 타깃을 `app-foo`와 `app-bar`로 해석합니다.

```hcl
target "app" {
  name = "app-${tgt}"
  matrix = {
    tgt = ["foo", "bar"]
  }
  target = tgt
}
```

### `target.network`

전체 빌드 요청의 네트워크 모드를 지정합니다. Dockerfile의 모든 `RUN` 지시어에 대한 기본 네트워크 모드를 재정의합니다. 허용되는 값은 `default`, `host`, `none`입니다.

일반적으로 빌드 단계의 네트워크 모드를 설정하는 더 좋은 방법은 Dockerfile에서 `RUN --network=<value>`를 사용하는 것입니다. 그러면 개별 빌드 단계의 네트워크 모드를 설정할 수 있고, Dockerfile을 빌드하는 모든 사람이 빌드 명령에 추가 플래그를 전달하지 않고도 일관된 동작을 얻습니다.

Bake 파일에서 네트워크 모드를 `host`로 설정하면 `bake` 명령을 호출할 때 `network.host` 권한도 부여해야 합니다. `host` 네트워크 모드에는 상승된 권한이 필요하며 보안 위험이 될 수 있기 때문입니다. `docker buildx bake` 명령에 `--allow=network.host`를 전달해 권한을 부여하거나, 대화형 터미널을 사용한다면 메시지가 표시될 때 권한을 확인할 수 있습니다.

```hcl
target "app" {
  # make sure this build does not access internet
  network = "none"
}
```

### `target.no-cache-filter`

지정한 단계에 빌드 캐시를 사용하지 않습니다. `docker build`의 `--no-cache-filter` 플래그와 같습니다. 다음 예는 `foo` 빌드 단계에 빌드 캐시를 사용하지 않습니다.

```hcl
target "default" {
  no-cache-filter = ["foo"]
}
```

### `target.no-cache`

이미지를 빌드할 때 캐시를 사용하지 않습니다. `docker build`의 `--no-cache` 플래그와 같습니다.

```hcl
target "default" {
  no-cache = true
}
```

### `target.output`

빌드 출력을 내보내기 위한 구성입니다. [`--output` 플래그][output]와 같습니다. 다음 예는 캐시 전용 출력을 사용하도록 타깃을 구성합니다.

```hcl
target "default" {
  output = [{ type = "cacheonly" }]
}
```

!!! note "Note"

    `mode=delete`를 사용하는 로컬 출력은 `docker buildx bake`를 호출할 때 `--allow=buildx.local.delete`를 부여해야 합니다.

### `target.policy`

빌드 소스와 메타데이터를 검증하는 정책입니다. 각 항목은 `docker buildx build`의 `--policy` 플래그와 같은 키(`filename`, `reset`, `disabled`, `strict`, `log-level`)를 사용합니다. 또한 Bake는 대상 Dockerfile과 함께 `Dockerfile.rego`가 있으면 자동으로 로드합니다.

```hcl
target "default" {
  policy = [
    { filename = "extra.rego" },
  ]
}
```

### `target.platforms`

빌드 타깃의 대상 플랫폼을 설정합니다. [`--platform` 플래그][ref-platform]와 같습니다. 다음 예는 세 가지 아키텍처의 다중 플랫폼 빌드를 만듭니다.

```hcl
target "default" {
  platforms = ["linux/amd64", "linux/arm64", "linux/arm/v7"]
}
```

### `target.pull`

타깃을 빌드할 때 빌더가 이미지를 가져오려고 시도할지 구성합니다. `docker build`의 `--pull` 플래그와 같습니다. 다음 예는 빌더가 빌드 타깃에서 참조하는 모든 이미지를 항상 가져오게 합니다.

```hcl
target "default" {
  pull = true
}
```

### `target.resources`

빌드 중에 `RUN` 지시어를 실행하는 컨테이너의 cgroup 자원 제한을 설정합니다. 지원하는 키는 `memory`, `memory-swap`, `cpu-shares`, `cpu-period`, `cpu-quota`, `cpuset-cpus`, `cpuset-mems`입니다. 이들은 해당하는 `docker build` 플래그와 `docker buildx build`의 [`--resource`](https://docs.docker.com/reference/cli/docker/buildx/build/#resource) 플래그에 매핑됩니다.

```hcl
target "default" {
  resources = {
    memory      = "2g"
    memory-swap = "4g"
    cpu-quota   = 50000
  }
}
```

!!! note "Note"

    이 제한에는 단계별 자원 제한을 지원하는 BuildKit 데몬이 필요하며 Linux에서만 적용됩니다. 빌드 캐시 키에는 영향을 주지 않습니다.

### `target.secret`

빌드 타깃에 노출할 시크릿을 정의합니다. [`--secret` 플래그][secret]와 같습니다.

```hcl
variable "HOME" {
  default = null
}

target "default" {
  secret = [
    {
      type = "env"
      id = "KUBECONFIG"
    },
    {
      type = "file"
      id = "aws"
      src = "${HOME}/.aws/credentials"
    }
  ]
}
```

그러면 Dockerfile에서 [시크릿을 마운트][run_mount_secret]할 수 있습니다.

```dockerfile
RUN --mount=type=secret,id=aws,target=/root/.aws/credentials \
    aws cloudfront create-invalidation ...
RUN --mount=type=secret,id=KUBECONFIG,env=KUBECONFIG \
    helm upgrade --install
```

타깃의 시크릿 ID를 변경하지 않고 기존 시크릿의 소스를 재정의할 수 있습니다. 시크릿은 타깃에 이미 선언되어 있어야 합니다.

```console
$ docker buildx bake --set default.secret.aws=env=AWS_CREDENTIALS
$ docker buildx bake --set default.secret.KUBECONFIG=src=/path/to/kubeconfig
```

### `target.shm-size`

`RUN` 지시어를 사용할 때 빌드 컨테이너에 할당되는 공유 메모리의 크기를 설정합니다.

형식은 `<number><unit>`입니다. `number`는 `0`보다 커야 합니다. 단위는 선택 사항이며 `b`(바이트), `k`(킬로바이트), `m`(메가바이트), `g`(기가바이트)일 수 있습니다. 단위를 생략하면 시스템은 바이트를 사용합니다.

`docker build`의 `--shm-size` 플래그와 같습니다.

```hcl
target "default" {
  shm-size = "128m"
}
```

!!! note "Note"

    대부분의 경우 빌더가 적절한 구성을 자동으로 결정하게 하는 것을 권장합니다. 수동 조정은 복잡한 빌드 시나리오에 특정 성능 튜닝이 필요한 경우에만 고려해야 합니다.

### `target.ssh`

빌드에 노출할 SSH 에이전트 소켓이나 키를 정의합니다. [`--ssh` 플래그][ssh]와 같습니다. 빌드 중에 비공개 저장소에 접근해야 할 때 유용합니다.

```hcl
target "default" {
  ssh = [{ id = "default" }]
}
```

```dockerfile
FROM alpine
RUN --mount=type=ssh \
    apk add git openssh-client \
    && install -m 0700 -d ~/.ssh \
    && ssh-keyscan github.com >> ~/.ssh/known_hosts \
    && git clone git@github.com:user/my-private-repo.git
```

!!! note "Note"

    명령줄에서 `--set`으로 `ssh`를 재정의할 때는 위에 나온 객체 형식 대신 인라인 `id=path` 문자열 형식을 사용합니다. 예를 들면 `docker buildx bake --set "*.ssh=default=$HOME/.ssh/id_ed25519"`입니다. 여러 경로는 쉼표로 구분합니다. 자세한 내용은 [`bake --set`][ref-set]을 참고하세요.

### `target.tags`

빌드 타깃에 사용할 이미지 이름과 태그입니다. [`--tag` 플래그][tag]와 같습니다.

```hcl
target "default" {
  tags = [
    "org/repo:latest",
    "myregistry.azurecr.io/team/image:v1"
  ]
}
```

### `target.target`

빌드할 대상 빌드 단계를 설정합니다. [`--target` 플래그][target]와 같습니다.

```hcl
target "default" {
  target = "binaries"
}
```

### `target.ulimits`

ulimits는 `RUN` 지시어를 사용할 때 빌드 컨테이너의 기본 ulimit을 재정의하며, `<type>=<soft limit>[:<hard limit>]`처럼 소프트 제한과 하드 제한으로 지정합니다. 예를 들면 다음과 같습니다.

```hcl
target "app" {
  ulimits = [
    "nofile=1024:1024"
  ]
}
```

!!! note "Note"

    `hard limit`을 제공하지 않으면 두 값 모두에 `soft limit`이 사용됩니다. `ulimits`가 설정되어 있지 않으면 데몬에 설정된 기본 `ulimits`를 상속합니다.

!!! note "Note"

    대부분의 경우 빌더가 적절한 구성을 자동으로 결정하게 하는 것을 권장합니다. 수동 조정은 복잡한 빌드 시나리오에 특정 성능 튜닝이 필요한 경우에만 고려해야 합니다.

## 그룹

그룹을 사용하면 여러 빌드(타깃)를 한 번에 호출할 수 있습니다.

```hcl
group "default" {
  targets = ["db", "webapp-dev"]
}

target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
}

target "db" {
  dockerfile = "Dockerfile.db"
  tags = ["docker.io/username/db"]
}
```

같은 이름의 그룹과 타깃이 모두 있으면 그룹이 타깃보다 우선합니다. 다음 bake 파일은 `default` 그룹을 빌드합니다. Bake는 `default` 타깃을 무시합니다.

```hcl
target "default" {
  dockerfile-inline = "FROM ubuntu"
}

group "default" {
  targets = ["alpine", "debian"]
}
target "alpine" {
  dockerfile-inline = "FROM alpine"
}
target "debian" {
  dockerfile-inline = "FROM debian"
}
```

## 변수

HCL 파일 형식은 변수 블록 정의를 지원합니다. 변수를 Dockerfile의 빌드 인수로 사용하거나 Bake 파일의 속성 값에 보간할 수 있습니다.

```hcl
variable "TAG" {
  type = string
  default = "latest"
  description = "Tag to use for build"
}

target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:${TAG}"]
}
```

Bake 파일에서 변수에 기본값을 할당하거나 `null` 값을 할당할 수 있습니다. `null` 값을 할당하면 Buildx는 대신 Dockerfile의 기본값을 사용합니다.

`description` 필드로 변수의 목적에 대한 설명을 추가할 수도 있습니다. 이 속성은 `docker buildx bake --list=variables` 옵션과 함께 사용할 때 유용하며, Bake 파일에서 사용할 수 있는 변수를 나열할 때 더 많은 정보를 출력합니다.

환경 변수를 사용해 Bake 파일에 설정된 변수의 기본값을 재정의할 수 있습니다. 다음 예는 `TAG` 변수를 `dev`로 설정해 앞의 예에 나온 기본값 `latest`를 재정의합니다.

```console
$ TAG=dev docker buildx bake webapp-dev
```

변수에 명시적 유형을 할당할 수도 있습니다. 제공하면 (설정된 경우) 기본값과 모든 재정의를 검증하는 데 사용됩니다. 이는 재정의하도록 의도된 복합 유형을 사용할 때 특히 유용합니다. 앞의 예를 확장해 임의의 일련의 태그를 적용할 수 있습니다.

```hcl
variable "TAGS" {
  default = ["latest"]
  type = list(string)
}

target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = [for tag in TAGS: "docker.io/username/webapp:${tag}"]
}
```

이 예는 파일을 변경하거나 사용자 지정 함수/파싱을 사용하지 않고 태그 세 개를 생성하는 방법을 보여 줍니다.

```console
$ TAGS=dev,latest,2 docker buildx bake webapp-dev
```

### 변수 유형 지정

다음 기본 유형을 사용할 수 있습니다.

* `string`
* `number`
* `bool`

유형은 키워드처럼 표현하며, 리터럴로 표현해야 합니다.

```hcl
variable "OK" {
  type = string
}

# cannot be an actual string
variable "BAD" {
  type = "string"
}

# cannot be the result of an expression
variable "ALSO_BAD" {
  type = lower("string")
}
```

기본 유형을 지정하면 의도를 보여 주는 데(특히 기본값을 제공하지 않을 때) 유용할 수 있지만, bake는 일반적으로 명시적 유형 지정 없이도 예상대로 동작합니다.

복합 유형은 "유형 생성자"로 표현하며, 다음과 같습니다.

* `tuple([<type>,...])`
* `list(<type>)`
* `set(<type>)`
* `map(<type>)`
* `object({<attr>=<type>},...})`

다음은 각각의 예와 (선택적) 기본값을 표현하는 방법입니다.

```hcl
# structured way to express "1.2.3-alpha"
variable "MY_VERSION" {
  type = tuple([number, number, number, string])
  default = [1, 2, 3, "alpha"]
}

# JDK versions used in a matrix build
variable "JDK_VERSIONS" {
  type = list(number)
  default = [11, 17, 21]
}

# better way to express the previous example; this will also
# enforce set semantics and allow use of set-based functions
variable "JDK_VERSIONS" {
  type = set(number)
  default = [11, 17, 21]
}

# with the help of lookup(), translate a 'feature' to a tag
variable "FEATURE_TO_NAME" {
  type = map(string)
  default = {featureA = "slim", featureB = "tiny"}
}

# map a branch name to a registry location
variable "PUSH_DESTINATION" {
  type = object({branch = string, registry = string})
  default = {branch = "main", registry = "prod-registry.invalid.com"}
}

# make the previous example more useful with composition
variable "PUSH_DESTINATIONS" {
  type = list(object({branch = string, registry = string}))
  default = [
    {branch = "develop", registry = "test-registry.invalid.com"},
    {branch = "main", registry = "prod-registry.invalid.com"},
  ]
}
```

각 예에서 유형 지정이 없더라도 기본값은 유효하다는 점에 유의하세요. 유형 지정을 생략하면 처음 세 개는 모두 `tuple`로 간주됩니다. 그러면 `tuple`에 작용하는 함수로 제한되며, 예를 들어 요소를 추가할 수 없습니다. 마찬가지로 세 번째와 네 번째는 모두 `object`로 간주되며 그 유형의 제한과 의미를 갖습니다. 요약하면 유형이 없을 때 `[]`로 구분된 값은 `tuple`이고 `{}`로 구분된 값은 `object`입니다. 복합 유형에 대한 명시적 유형 지정은 그 특수한 유형에 적용할 수 있는 함수를 사용할 수 있게 할 뿐 아니라 재정의를 제공하기 위한 전제 조건이기도 합니다.

!!! note "Note"

    자세한 내용은 [HCL 유형 표현식][typeexpr] 페이지를 참고하세요.

### 변수 재정의

[변수 소개](#variable)에서 언급했듯이 기본 유형(`string`, `number`, `bool`)은 유형 지정 없이 재정의할 수 있으며 일반적으로 예상대로 동작합니다. (명시적 유형 지정이 없으면, 기본값에 `{}`나 `[]` 구분자가 없는 변수는 기본 유형으로 간주됩니다. 유형 지정과 기본값이 모두 없는 변수는 `string`으로 취급됩니다.) 당연히 같은 재정의를 명시적 유형 지정과 함께 사용할 수도 있습니다. 이는 `VAR=true`를 `string`으로 하고 싶은 특수한 경우에 도움이 될 수 있는데, 유형 지정이 없으면 사용되는 방식/위치에 따라 `string`이거나 `bool`일 수 있습니다. 복합 유형의 변수 재정의는 유형이 제공된 경우에만 할 수 있습니다. 이 역시 환경 변수를 통해 이루어지지만 값은 CSV나 JSON으로 제공할 수 있습니다.

#### CSV 재정의

이는 정식 방법으로 간주되며 대화형 사용에 적합합니다. `list`와 `set`이 가장 일반적인 복합 유형이자 재정의하도록 설계된 가장 일반적인 복합 유형일 것으로 가정합니다. 따라서 `list`와 `set`은 CSV를 완전히 지원합니다(`tuple`도 마찬가지입니다. 구조적 유형으로 간주되지만 이 점에서는 컬렉션 유형에 더 가깝습니다).

`map`과 `object`에 대한 지원은 제한적이며 합성 유형은 지원하지 않습니다. 이런 고급 사례에는 [JSON을 사용](#json-overrides)하는 대체 메커니즘을 사용할 수 있습니다.

#### JSON 재정의

JSON을 통해 재정의를 제공할 수도 있습니다. 이는 일부 복합 유형을 제공할 수 있는 유일한 방법이며, 재정의가 이미 JSON인 경우(예: JSON API에서 가져온 경우) 편리할 수 있습니다. CSV로 지정하기 어렵거나 불가능한 값(예: 따옴표나 쉼표가 들어 있는 값)을 다룰 때도 사용할 수 있습니다. JSON을 사용하려면 변수 이름에 `_JSON`을 추가하면 됩니다. 인위적으로 만든 이 예에서 CSV는 두 번째 값을 처리할 수 없으므로, 지원되는 CSV 유형임에도 JSON을 사용해야 합니다.

```hcl
variable "VALS" {
  type = list(string)
  default = ["some", "list"]
}
```

```console
$ cat data.json
["hello","with,comma","with\"quote"]
$ VALS_JSON=$(< data.json) docker buildx bake

# CSV equivalent, though the second value cannot be expressed at all 
$ VALS='hello,"with""quote"' docker buildx bake
```

이 예는 몇 가지 우선순위와 사용 규칙을 보여 줍니다.

```hcl
variable "FOO" {
  type = string
  default = "foo"
}

variable "FOO_JSON" {
  type = string
  default = "foo"
}
```

일반적으로 JSON 재정의에 사용되는 `FOO_JSON`이 이미 정의된 변수이므로 변수 `FOO`는 CSV를 사용해*만* 재정의할 수 있습니다. `FOO_JSON`은 실제 변수이므로 그 환경 변수를 설정하면 CSV 값으로 기대됩니다. 이 변수에 대한 JSON 재정의는 환경 변수 `FOO_JSON_JSON`을 사용해 *가능합니다*.

```Console
# These three are all equivalent, setting variable FOO=bar
$ FOO=bar docker buildx bake <...>
$ FOO='bar' docker buildx bake <...>
$ FOO="bar" docker buildx bake <...>

# Sets *only* variable FOO_JSON; FOO is untouched
$ FOO_JSON=bar docker buildx bake <...>

# This also sets FOO_JSON, but will fail due to not being valid JSON
$ FOO_JSON_JSON=bar docker buildx bake <...>

# These are all equivalent
$ cat data.json
"bar"
$ FOO_JSON_JSON=$(< data.json) docker buildx bake <...>
$ FOO_JSON_JSON='"bar"' docker buildx bake <...>
$ FOO_JSON=bar docker buildx bake <...>

# This results in setting two different variables, both specified as CSV (FOO=bar and FOO_JSON="baz")
$ FOO=bar FOO_JSON='"baz"' docker buildx bake <...>

# These refer to the same variable with FOO_JSON_JSON having precedence and read as JSON (FOO_JSON=baz)
$ FOO_JSON=bar FOO_JSON_JSON='"baz"' docker buildx bake <...>
```

### 내장 변수

다음 변수는 정의하지 않고도 Bake에서 사용할 수 있는 내장 변수입니다.

| 변수                  | 설명                                                                                |
| --------------------- | ----------------------------------------------------------------------------------- |
| `BAKE_CMD_CONTEXT`    | 원격 Bake 파일을 사용해 빌드할 때 주 컨텍스트를 담습니다.                           |
| `BAKE_LOCAL_PLATFORM` | 현재 플랫폼의 기본 플랫폼 명세(예: `linux/amd64`)를 반환합니다.                     |

### 환경 변수를 기본값으로 사용하기

선언된 Bake 변수와 같은 이름의 환경 변수가 있으면 Bake는 선언된 기본값 대신 그 환경 변수 값을 사용합니다.

이 환경 기반 변수 조회를 비활성화하려면 `BUILDX_BAKE_DISABLE_VARS_ENV_LOOKUP=1`을 설정합니다.

```hcl
variable "HOME" {
  default = "/root"
}
```

### 속성에 변수 보간하기

속성 문자열 값에 변수를 보간하려면 중괄호를 사용해야 합니다. 다음은 동작하지 않습니다.

```hcl
variable "HOME" {
  default = "$HOME"
}

target "default" {
  ssh = ["default=$HOME/.ssh/id_rsa"]
}
```

삽입하려는 위치에서 변수를 중괄호로 감쌉니다.

```diff
  variable "HOME" {
    default = "$HOME"
  }

  target "default" {
-   ssh = ["default=$HOME/.ssh/id_rsa"]
+   ssh = ["default=${HOME}/.ssh/id_rsa"]
  }
```

속성에 변수를 보간하려면 다음 예와 같이 먼저 bake 파일에서 변수를 선언해야 합니다.

```console
$ cat docker-bake.hcl
target "default" {
  dockerfile-inline = "FROM ${BASE_IMAGE}"
}
$ docker buildx bake
[+] Building 0.0s (0/0)
docker-bake.hcl:2
--------------------
   1 |     target "default" {
   2 | >>>   dockerfile-inline = "FROM ${BASE_IMAGE}"
   3 |     }
   4 |
--------------------
ERROR: docker-bake.hcl:2,31-41: Unknown variable; There is no variable named "BASE_IMAGE"., and 1 other diagnostic(s)
$ cat >> docker-bake.hcl

variable "BASE_IMAGE" {
  default = "alpine"
}

$ docker buildx bake
[+] Building 0.6s (5/5) FINISHED
```

## 함수

[go-cty][go-cty]가 제공하는 [범용 함수 집합][bake_stdlib]을 HCL 파일에서 사용할 수 있습니다.

```hcl
# docker-bake.hcl
target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    buildno = "${add(123, 1)}"
  }
}
```

또한 [사용자 정의 함수][userfunc]도 지원합니다.

```hcl
# docker-bake.hcl
function "increment" {
  params = [number]
  result = number + 1
}

target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp:latest"]
  args = {
    buildno = "${increment(123)}"
  }
}
```

!!! note "Note"

    자세한 내용은 [사용자 정의 HCL 함수][hcl-funcs] 페이지를 참고하세요.

[add-host]: <https://docs.docker.com/reference/cli/docker/buildx/build/#add-host>
[attestations]: ../metadata/attestations/index.md
[bake_stdlib]: <https://github.com/docker/buildx/blob/master/docs/bake-stdlib.md>
[build-arg]: <https://docs.docker.com/reference/cli/docker/image/build/#build-arg>
[build-context]: <https://docs.docker.com/reference/cli/docker/buildx/build/#build-context>
[cache-backends]: ../cache/backends/index.md
[cache-from]: <https://docs.docker.com/reference/cli/docker/buildx/build/#cache-from>
[cache-to]: <https://docs.docker.com/reference/cli/docker/buildx/build/#cache-to>
[ref-context]: <https://docs.docker.com/reference/cli/docker/buildx/build/#build-context>
[file]: <https://docs.docker.com/reference/cli/docker/image/build/#file>
[go-cty]: <https://github.com/zclconf/go-cty/tree/main/cty/function/stdlib>
[hcl-funcs]: funcs.md
[output]: <https://docs.docker.com/reference/cli/docker/buildx/build/#output>
[ref-platform]: <https://docs.docker.com/reference/cli/docker/buildx/build/#platform>
[run_mount_secret]: ../../reference/dockerfile.md#run---mounttypesecret
[secret]: <https://docs.docker.com/reference/cli/docker/buildx/build/#secret>
[ref-set]: <https://docs.docker.com/reference/cli/docker/buildx/bake/#set>
[ssh]: <https://docs.docker.com/reference/cli/docker/buildx/build/#ssh>
[tag]: <https://docs.docker.com/reference/cli/docker/image/build/#tag>
[target]: <https://docs.docker.com/reference/cli/docker/image/build/#target>
[typeexpr]: <https://github.com/hashicorp/hcl/tree/main/ext/typeexpr>
[userfunc]: <https://github.com/hashicorp/hcl/tree/main/ext/userfunc>
