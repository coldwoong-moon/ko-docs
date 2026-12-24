<!-- 원문: https://docs.docker.com/build/building/variables/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 빌드 변수

Docker Build에서 빌드 인수(`ARG`)와 환경 변수(`ENV`)는 모두 빌드 과정에 정보를 전달하는 수단입니다. 이를 사용해 빌드를 매개변수화하면 더 유연하고 구성하기 쉬운 빌드를 만들 수 있습니다.

!!! warning "Warning"

    빌드 인수와 환경 변수는 최종 이미지에 노출되므로 빌드에 시크릿을 전달하기에 적절하지 않습니다. 대신 시크릿을 빌드에 안전하게 노출하는 시크릿 마운트나 SSH 마운트를 사용하세요.

    자세한 내용은 [빌드 시크릿](secrets.md)을 참고하세요.

## 공통점과 차이점

빌드 인수와 환경 변수는 비슷합니다. 둘 다 Dockerfile에서 선언하며 `docker build` 명령의 플래그로 설정할 수 있습니다. 둘 다 빌드를 매개변수화하는 데 사용할 수 있습니다. 하지만 각각의 목적은 다릅니다.

### 빌드 인수

빌드 인수는 Dockerfile 자체를 위한 변수입니다. Dockerfile 지시어의 값을 매개변수화하는 데 사용합니다. 예를 들어 설치할 의존성의 버전을 빌드 인수로 지정할 수 있습니다.

빌드 인수는 지시어에서 사용되지 않으면 빌드에 아무 영향도 주지 않습니다. Dockerfile에서 이미지 파일 시스템이나 구성으로 명시적으로 전달하지 않으면, 이미지로 만든 컨테이너에서 접근할 수 없고 존재하지도 않습니다. 출처 증명이나 이미지 이력처럼 이미지 메타데이터에는 남을 수 있으므로 시크릿을 담기에 적합하지 않습니다.

빌드 인수를 사용하면 Dockerfile이 더 유연해지고 유지 관리하기 쉬워집니다.

빌드 인수를 사용하는 방법의 예는 [`ARG` 사용 예](#arg-usage-example)를 참고하세요.

### 환경 변수

환경 변수는 빌드 실행 환경으로 전달되며, 이미지로 만든 컨테이너에도 남습니다.

환경 변수는 주로 다음 용도로 사용합니다.

- 빌드의 실행 환경 구성하기
- 컨테이너의 기본 환경 변수 설정하기

환경 변수가 설정되어 있으면 빌드 실행과 애플리케이션의 동작이나 구성에 직접 영향을 줄 수 있습니다.

빌드 시점에는 환경 변수를 재정의하거나 설정할 수 없습니다. 환경 변수의 값은 Dockerfile에서 선언해야 합니다. 환경 변수와 빌드 인수를 결합하면 빌드 시점에 환경 변수를 구성할 수 있습니다.

환경 변수로 빌드를 구성하는 방법의 예는 [`ENV` 사용 예](#env-usage-example)를 참고하세요.

## `ARG` 사용 예

빌드 인수는 빌드에 사용하는 이미지 변형이나 패키지 버전 같은 구성 요소의 버전을 지정하는 데 흔히 사용합니다.

버전을 빌드 인수로 지정하면 Dockerfile을 수동으로 업데이트하지 않고도 다른 버전으로 빌드할 수 있습니다. 파일 맨 위에서 버전을 선언할 수 있으므로 Dockerfile을 유지 관리하기도 더 쉽습니다.

빌드 인수는 하나의 값을 여러 곳에서 재사용하는 방법이 되기도 합니다. 예를 들어 빌드에서 여러 종류의 `alpine`을 사용한다면 모든 곳에서 같은 버전의 `alpine`을 사용하게 할 수 있습니다.

- `golang:1.22-alpine${ALPINE_VERSION}`
- `python:3.12-alpine${ALPINE_VERSION}`
- `nginx:1-alpine${ALPINE_VERSION}`

다음 예는 빌드 인수를 사용해 `node`와 `alpine`의 버전을 정의합니다.

```dockerfile
# syntax=docker/dockerfile:1

ARG NODE_VERSION="24"
ARG ALPINE_VERSION="3.23"

FROM node:${NODE_VERSION}-alpine${ALPINE_VERSION} AS base
WORKDIR /src

FROM base AS build
COPY package*.json ./
RUN npm ci
RUN npm run build

FROM base AS production
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /src/dist/ .
CMD ["node", "app.js"]
```

이 경우 빌드 인수에는 기본값이 있습니다. 빌드를 호출할 때 값을 지정하는 것은 선택 사항입니다. 기본값을 재정의하려면 `--build-arg` CLI 플래그를 사용합니다.

```console
$ docker build --build-arg NODE_VERSION=current .
```

빌드 인수 사용 방법에 대한 자세한 내용은 다음을 참고하세요.

- [`ARG` Dockerfile 레퍼런스](../../reference/dockerfile.md#arg)
- [`docker build --build-arg` 레퍼런스](https://docs.docker.com/reference/cli/docker/buildx/build/#build-arg)

## `ENV` 사용 예

`ENV`로 환경 변수를 선언하면 빌드 단계의 뒤따르는 모든 지시어에서 그 변수를 사용할 수 있습니다. 다음 예는 `npm`으로 JavaScript 의존성을 설치하기 전에 `NODE_ENV`를 `production`으로 설정합니다. 이 변수를 설정하면 `npm`이 로컬 개발에만 필요한 패키지를 생략합니다.

```dockerfile
# syntax=docker/dockerfile:1

FROM node:20
WORKDIR /app
COPY package*.json ./
ENV NODE_ENV=production
RUN npm ci && npm cache clean --force
COPY . .
CMD ["node", "app.js"]
```

환경 변수는 기본적으로 빌드 시점에 구성할 수 없습니다. 빌드 시점에 `ENV`의 값을 바꾸려면 환경 변수와 빌드 인수를 결합하면 됩니다.

```dockerfile
# syntax=docker/dockerfile:1

FROM node:20
ARG NODE_ENV=production
ENV NODE_ENV=$NODE_ENV
WORKDIR /app
COPY package*.json ./
RUN npm ci && npm cache clean --force
COPY . .
CMD ["node", "app.js"]
```

이 Dockerfile에서는 `--build-arg`를 사용해 `NODE_ENV`의 기본값을 재정의할 수 있습니다.

```console
$ docker build --build-arg NODE_ENV=development .
```

설정한 환경 변수는 컨테이너에 남으므로, 환경 변수를 사용하면 애플리케이션의 런타임에 의도치 않은 부작용이 생길 수 있다는 점에 유의하세요.

빌드에서 환경 변수를 사용하는 방법에 대한 자세한 내용은 다음을 참고하세요.

- [`ENV` Dockerfile 레퍼런스](../../reference/dockerfile.md#env)

## 범위

Dockerfile의 전역 범위에서 선언한 빌드 인수는 빌드 단계로 자동 상속되지 않습니다. 전역 범위에서만 접근할 수 있습니다.

```dockerfile
# syntax=docker/dockerfile:1

# The following build argument is declared in the global scope:
ARG NAME="joe"

FROM alpine
# The following instruction doesn't have access to the $NAME build argument
# because the argument was defined in the global scope, not for this stage.
RUN echo "hello ${NAME}!"
```

이 예에서 `NAME` 빌드 인수의 값은 범위를 벗어나므로 `echo` 명령은 `hello !`로 평가됩니다. 전역 빌드 인수를 단계로 상속하려면 단계 안에서 인수를 받아야 합니다.

```dockerfile
# syntax=docker/dockerfile:1

# Declare the build argument in the global scope
ARG NAME="joe"

FROM alpine
# Consume the build argument in the build stage
ARG NAME
RUN echo $NAME
```

단계에서 빌드 인수를 선언하거나 받으면 하위 단계가 자동으로 상속합니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM alpine AS base
# Declare the build argument in the build stage
ARG NAME="joe"

# Create a new stage based on "base"
FROM base AS build
# The NAME build argument is available here
# since it's declared in a parent stage
RUN echo "hello $NAME!"
```

다음 다이어그램은 다단계 빌드에서 빌드 인수와 환경 변수의 상속이 동작하는 방식을 추가로 보여 줍니다.

![ARG와 ENV 범위 다이어그램: 전역 빌드 인수는 빌드 단계에서 다시 선언해야 하며, 하위 단계는 상위 단계의 인수와 환경 변수를 상속합니다.](../../../../docker/build/images/build-variables.svg)

## 미리 정의된 빌드 인수

이 절에서는 모든 빌드에서 기본으로 사용할 수 있는 미리 정의된 빌드 인수를 설명합니다.

### 다중 플랫폼 빌드 인수

다중 플랫폼 빌드 인수는 빌드의 빌드 플랫폼과 대상 플랫폼을 나타냅니다.

빌드 플랫폼은 빌더(BuildKit 데몬)가 실행 중인 호스트 시스템의 운영 체제, 아키텍처, 플랫폼 변형입니다.

- `BUILDPLATFORM`
- `BUILDOS`
- `BUILDARCH`
- `BUILDVARIANT`

대상 플랫폼 인수에는 `docker build` 명령의 `--platform` 플래그로 지정한 빌드의 대상 플랫폼에 대해 같은 종류의 값이 들어 있습니다.

- `TARGETPLATFORM`
- `TARGETOS`
- `TARGETARCH`
- `TARGETVARIANT`

이 인수들은 다중 플랫폼 빌드에서 크로스 컴파일을 할 때 유용합니다. Dockerfile의 전역 범위에서 사용할 수 있지만 빌드 단계로 자동 상속되지는 않습니다. 단계 안에서 사용하려면 선언해야 합니다.

```dockerfile
# syntax=docker/dockerfile:1

# Pre-defined build arguments are available in the global scope
FROM --platform=$BUILDPLATFORM golang
# To inherit them to a stage, declare them with ARG
ARG TARGETOS
RUN GOOS=$TARGETOS go build -o ./exe .
```

다중 플랫폼 빌드 인수에 대한 자세한 내용은 [다중 플랫폼 인수](../../reference/dockerfile.md#automatic-platform-args-in-the-global-scope)를 참고하세요.

### 프록시 인수

프록시 빌드 인수를 사용하면 빌드에 사용할 프록시를 지정할 수 있습니다. Dockerfile에서 이 인수를 선언하거나 참조할 필요는 없습니다. `--build-arg`로 프록시를 지정하는 것만으로 빌드가 프록시를 사용합니다.

프록시 인수는 기본적으로 빌드 캐시와 `docker history` 출력에서 자동으로 제외됩니다. Dockerfile에서 이 인수를 참조하면 프록시 구성이 빌드 캐시에 들어가게 됩니다.

빌더는 다음 프록시 빌드 인수를 인식합니다. 변수는 대소문자를 구분하지 않습니다.

- `HTTP_PROXY`
- `HTTPS_PROXY`
- `FTP_PROXY`
- `NO_PROXY`
- `ALL_PROXY`

빌드에 프록시를 구성하려면 다음과 같이 합니다.

```console
$ docker build --build-arg HTTP_PROXY=https://my-proxy.example.com .
```

프록시 빌드 인수에 대한 자세한 내용은 [프록시 인수](../../reference/dockerfile.md#predefined-args)를 참고하세요.

## 빌드 도구 구성 변수

다음 환경 변수는 Buildx와 BuildKit의 동작을 활성화, 비활성화하거나 변경합니다. 이 변수들은 빌드 컨테이너를 구성하는 데 사용되지 않는다는 점에 유의하세요. 빌드 안에서 사용할 수 없으며 `ENV` 지시어와도 관련이 없습니다. Buildx 클라이언트나 BuildKit 데몬을 구성하는 데 사용됩니다.

| 변수 | 유형 | 설명 |
|---|---|---|
| [BUILDKIT_COLORS](#buildkit_colors) | String | 터미널 출력의 텍스트 색상을 구성합니다. |
| [BUILDKIT_HOST](#buildkit_host) | String | 원격 빌더에 사용할 호스트를 지정합니다. |
| [BUILDKIT_PROGRESS](#buildkit_progress) | String | 진행 상황 출력의 유형을 구성합니다. |
| [BUILDKIT_TTY_LOG_LINES](#buildkit_tty_log_lines) | String | (TTY 모드에서 활성 단계의) 로그 줄 수입니다. |
| [BUILDX_BAKE_DISABLE_VARS_ENV_LOOKUP](#buildx_bake_disable_vars_env_lookup) | Boolean | Bake 정의에서 환경 조회를 비활성화합니다. |
| [BUILDX_BAKE_FILE](#buildx_bake_file) | String | `docker buildx bake`의 빌드 정의 파일을 지정합니다. |
| [BUILDX_BAKE_FILE_RELATIVE_PATHS](#buildx_bake_file_relative_paths) | Boolean | 로컬 빌드 컨텍스트를 정의 파일을 기준으로 해석합니다. |
| [BUILDX_BAKE_FILE_SEPARATOR](#buildx_bake_file_separator) | String | `BUILDX_BAKE_FILE`의 파일 경로 구분자를 지정합니다. |
| [BUILDX_BAKE_GIT_ADVICE](#buildx_bake_git_advice) | Boolean | 원격 Bake 정의를 가져올 때 Git 조언을 표시합니다. |
| [BUILDX_BAKE_GIT_AUTH_HEADER](#buildx_bake_git_auth_header) | String | 원격 Bake 파일의 HTTP 인증 방식입니다. |
| [BUILDX_BAKE_GIT_AUTH_TOKEN](#buildx_bake_git_auth_token) | String | 원격 Bake 파일의 HTTP 인증 토큰입니다. |
| [BUILDX_BAKE_GIT_SSH](#buildx_bake_git_ssh) | String | 원격 Bake 파일의 SSH 인증입니다. |
| [BUILDX_BUILDER](#buildx_builder) | String | 사용할 빌더 인스턴스를 지정합니다. |
| [BUILDX_CONFIG](#buildx_config) | String | 구성, 상태, 로그의 위치를 지정합니다. |
| [BUILDX_CPU_PROFILE](#buildx_cpu_profile) | String | 지정한 위치에 `pprof` CPU 프로파일을 생성합니다. |
| [BUILDX_EXPERIMENTAL](#buildx_experimental) | Boolean | 실험적 기능을 켭니다. |
| [BUILDX_GIT_CHECK_DIRTY](#buildx_git_check_dirty) | Boolean | 더티 Git 체크아웃 감지를 활성화합니다. |
| [BUILDX_GIT_INFO](#buildx_git_info) | Boolean | 출처 증명에서 Git 정보를 제거합니다. |
| [BUILDX_GIT_LABELS](#buildx_git_labels) | String \| Boolean | 이미지에 Git 출처 레이블을 추가합니다. |
| [BUILDX_MEM_PROFILE](#buildx_mem_profile) | String | 지정한 위치에 `pprof` 메모리 프로파일을 생성합니다. |
| [BUILDX_METADATA_PROVENANCE](#buildx_metadata_provenance) | String \| Boolean | 메타데이터 파일에 포함할 출처 정보를 사용자 지정합니다. |
| [BUILDX_METADATA_WARNINGS](#buildx_metadata_warnings) | String | 메타데이터 파일에 빌드 경고를 포함합니다. |
| [BUILDX_NO_DEFAULT_ATTESTATIONS](#buildx_no_default_attestations) | Boolean | 기본 출처 증명을 끕니다. |
| [BUILDX_NO_DEFAULT_OCI_ARTIFACT](#buildx_no_default_oci_artifact) | Boolean | 증명을 OCI 아티팩트로 저장하는 기본 동작을 끕니다. |
| [BUILDX_NO_DEFAULT_LOAD](#buildx_no_default_load) | Boolean | 이미지를 이미지 저장소에 로드하는 기본 동작을 끕니다. |
| [BUILDX_SEND_GIT_QUERY_AS_INPUT](#buildx_send_git_query_as_input) | Boolean | 프런트엔드 호환성을 위해 Buildx에서 Git URL 쿼리를 해석합니다. |
| [EXPERIMENTAL_BUILDKIT_SOURCE_POLICY](#experimental_buildkit_source_policy) | String | BuildKit 소스 정책 파일을 지정합니다. |

BuildKit은 몇 가지 추가 구성 매개변수도 지원합니다. [BuildKit 내장 빌드 인수](../../reference/dockerfile.md#buildkit-built-in-build-args)를 참고하세요.

환경 변수의 Boolean 값은 여러 방식으로 표현할 수 있습니다. 예를 들어 `true`, `1`, `T`는 모두 참으로 평가됩니다. 평가는 Go 표준 라이브러리의 `strconv.ParseBool` 함수로 수행합니다. 자세한 내용은 [레퍼런스 문서](https://pkg.go.dev/strconv#ParseBool)를 참고하세요.

### BUILDKIT_COLORS

터미널 출력의 색상을 바꿉니다. `BUILDKIT_COLORS`를 다음 형식의 CSV 문자열로 설정합니다.

```console
$ export BUILDKIT_COLORS="run=123,20,245:error=yellow:cancel=blue:warning=white"
```

색상 값은 유효한 RGB 16진수 코드이거나 [BuildKit에 미리 정의된 색상](https://github.com/moby/buildkit/blob/master/util/progress/progressui/colors.go) 가운데 하나일 수 있습니다.

[no-color.org](https://no-color.org/)의 권장에 따라 `NO_COLOR`를 어떤 값으로든 설정하면 색상 출력이 꺼집니다.

### BUILDKIT_HOST

**요구 사항:** Docker Buildx [0.9.0](https://github.com/docker/buildx/releases/tag/v0.9.0) 이상

`BUILDKIT_HOST`로 원격 빌더로 사용할 BuildKit 데몬의 주소를 지정합니다. `docker buildx create`에 주소를 위치 인수로 지정하는 것과 같습니다.

사용법은 다음과 같습니다.

```console
$ export BUILDKIT_HOST=tcp://localhost:1234
$ docker buildx create --name=remote --driver=remote
```

`BUILDKIT_HOST` 환경 변수와 위치 인수를 둘 다 지정하면 인수가 우선합니다.

### BUILDKIT_PROGRESS

BuildKit 진행 상황 출력의 유형을 설정합니다. 유효한 값은 다음과 같습니다.

- `auto`(기본값): 대화형 터미널에서는 자동으로 `tty`를, 그 외에는 `plain`을 사용합니다.
- `plain`: 빌드 단계를 단순한 텍스트 형식으로 순서대로 표시합니다.
- `tty`: 서식 있는 진행률 표시줄과 빌드 단계를 갖춘 대화형 출력입니다.
- `quiet`: 진행 상황 출력을 억제하고 오류와 최종 이미지 ID만 표시합니다.
- `none`: 진행 상황을 출력하지 않고 오류만 표시합니다.
- `rawjson`: 빌드 진행 상황을 원시 JSON으로 출력합니다(다른 도구로 파싱할 때 유용).

사용법은 다음과 같습니다.

```console
$ export BUILDKIT_PROGRESS=plain
```

### BUILDKIT_TTY_LOG_LINES

`BUILDKIT_TTY_LOG_LINES`를 숫자(기본값 `6`)로 설정하면 TTY 모드에서 활성 단계에 표시되는 로그 줄 수를 바꿀 수 있습니다.

```console
$ export BUILDKIT_TTY_LOG_LINES=8
```

### EXPERIMENTAL_BUILDKIT_SOURCE_POLICY

고정된 의존성으로 재현 가능한 빌드를 만들기 위한 [BuildKit 소스 정책](https://github.com/moby/buildkit/blob/master/docs/build-repro.md#reproducing-the-pinned-dependencies) 파일을 지정합니다.

```console
$ export EXPERIMENTAL_BUILDKIT_SOURCE_POLICY=./policy.json
```

예를 들면 다음과 같습니다.

```json
{
  "rules": [
    {
      "action": "CONVERT",
      "selector": {
        "identifier": "docker-image://docker.io/library/alpine:latest"
      },
      "updates": {
        "identifier": "docker-image://docker.io/library/alpine:latest@sha256:4edbd2beb5f78b1014028f4fbb99f3237d9561100b6881aabbf5acce2c4f9454"
      }
    },
    {
      "action": "CONVERT",
      "selector": {
        "identifier": "https://raw.githubusercontent.com/moby/buildkit/v0.10.1/README.md"
      },
      "updates": {
        "attrs": {"http.checksum": "sha256:6e4b94fc270e708e1068be28bd3551dc6917a4fc5a61293d51bb36e6b75c4b53"}
      }
    },
    {
      "action": "DENY",
      "selector": {
        "identifier": "docker-image://docker.io/library/golang*"
      }
    }
  ]
}
```

HTTP 내려받기를 변경할 수 없는 레지스트리 blob으로 대체하는 워크플로는 [HTTP 내려받기를 레지스트리 blob에 고정하기](reproducible-builds.md#pin-an-http-download-to-a-registry-blob)를 참고하세요.

### BUILDX_BAKE_DISABLE_VARS_ENV_LOOKUP

`BUILDX_BAKE_DISABLE_VARS_ENV_LOOKUP=1`을 설정하면 Bake 정의가 프로세스 환경에서 변수 값을 읽지 않습니다. HCL 입력의 경우 선언된 변수를 환경으로 재정의하는 기능이 비활성화됩니다. 값을 지정하지 않은 `--set app.arg.NAME`의 암시적 환경 조회도 비활성화됩니다.

예를 들어 셸에 `TAG` 환경 변수가 정의되어 있어도 Bake 파일의 기본 `TAG`를 유지하려면 다음과 같이 합니다.

```console
$ BUILDX_BAKE_DISABLE_VARS_ENV_LOOKUP=1 TAG=dev docker buildx bake --print
```

여전히 `--var TAG=dev`나 `--set app.arg.NAME=value`로 값을 명시적으로 전달할 수 있습니다.

Compose 입력의 경우 이 설정은 변수 보간에서 프로세스 환경을 제외합니다. Bake는 여전히 작업 디렉터리에서 `.env`를 로드하고 명시적인 `--var` 값을 받아들입니다. 이 설정은 `BUILDX_BUILDER`처럼 Buildx 자체를 구성하는 데 사용하는 환경 변수를 비활성화하지 않습니다.

### BUILDX_BAKE_FILE

**요구 사항:** Docker Buildx [0.26.0](https://github.com/docker/buildx/releases/tag/v0.26.0) 이상

`docker buildx bake`의 빌드 정의 파일을 하나 이상 지정합니다.

이 환경 변수는 `-f` / `--file` 명령줄 플래그의 대안을 제공합니다.

시스템 경로 구분자(Linux/macOS에서는 ":", Windows에서는 ";")로 구분해 여러 파일을 지정할 수 있습니다.

```console
export BUILDX_BAKE_FILE=file1.hcl:file2.hcl
```

또는 [BUILDX_BAKE_FILE_SEPARATOR](#buildx_bake_file_separator) 변수로 정의한 사용자 지정 구분자를 사용할 수 있습니다.

```console
export BUILDX_BAKE_FILE_SEPARATOR=@
export BUILDX_BAKE_FILE=file1.hcl@file2.hcl
```

`BUILDX_BAKE_FILE`과 `-f` 플래그가 둘 다 설정되어 있으면 `-f`로 제공한 파일만 사용됩니다.

나열된 파일이 존재하지 않거나 유효하지 않으면 bake가 오류를 반환합니다.

### BUILDX_BAKE_FILE_RELATIVE_PATHS

기본적으로 Bake는 `target.context`와 `target.contexts`의 로컬 디렉터리 경로를 명령을 실행한 디렉터리를 기준으로 해석합니다. 대신 정의 파일을 기준으로 해석하려면 `BUILDX_BAKE_FILE_RELATIVE_PATHS=1`을 설정합니다.

HCL 파일의 경우 각 경로는 그 경로를 정의한 Bake 파일을 기준으로 합니다. `context`를 생략하면 타깃을 정의한 파일을 기준으로 `.`을 사용합니다. Compose 입력의 경우 재정의 파일이 추가한 경로를 포함해 모든 경로는 첫 번째 Compose 파일의 디렉터리를 기준으로 합니다.

예를 들어 `build/docker-bake.hcl`에 `context = "./src"`가 있으면 다음 명령은 `build/src`를 컨텍스트로 사용합니다.

```console
$ BUILDX_BAKE_FILE_RELATIVE_PATHS=1 \
    docker buildx bake -f build/docker-bake.hcl
```

경로를 호출 디렉터리 기준으로 유지하려면 `context = "cwd://src"`와 같이 `cwd://` 접두사를 사용합니다. 절대 경로, 원격 URL, `target:app` 같은 특수 컨텍스트는 기존 의미를 유지합니다.

### BUILDX_BAKE_FILE_SEPARATOR

**요구 사항:** Docker Buildx [0.26.0](https://github.com/docker/buildx/releases/tag/v0.26.0) 이상

`BUILDX_BAKE_FILE` 환경 변수에서 파일 경로 사이에 사용하는 구분자를 제어합니다.

파일 경로에 기본 구분 문자가 들어 있거나 여러 플랫폼에서 구분자를 통일하려 할 때 유용합니다.

```console
export BUILDX_BAKE_PATH_SEPARATOR=@
export BUILDX_BAKE_FILE=file1.hcl@file2.hcl
```

### BUILDX_BAKE_GIT_ADVICE

원격 Bake 정의를 가져오는 동안 Git 조언 메시지를 표시하려면 `BUILDX_BAKE_GIT_ADVICE=1`을 설정합니다. 조언에는 Git의 분리된 HEAD 알림 같은 메시지가 포함됩니다. 조언은 기본적으로 비활성화되어 있습니다.

```console
$ BUILDX_BAKE_GIT_ADVICE=1 docker buildx bake --progress=plain \
    https://github.com/user/myrepo.git
```

이 변수는 Bake 정의를 가져오는 동작을 제어합니다. Git 빌드 컨텍스트에 대한 조언을 표시하려면 대신 `BUILDKIT_GIT_ADVICE` 빌드 인수를 전달합니다.

```console
$ docker buildx build --progress=plain --build-arg BUILDKIT_GIT_ADVICE=1 \
    https://github.com/user/myrepo.git
```

[내장 인수](../../reference/dockerfile.md#buildkit-built-in-build-args)를 참고하세요.

### BUILDX_BAKE_GIT_AUTH_HEADER

**요구 사항:** Docker Buildx [0.14.0](https://github.com/docker/buildx/releases/tag/v0.14.0) 이상

비공개 Git 저장소의 원격 Bake 정의를 사용할 때 HTTP 인증 방식을 설정합니다. [`GIT_AUTH_HEADER` 시크릿](secrets.md#http-authentication-scheme)과 같지만, 원격 Bake 파일을 로드할 때 Bake의 사전 인증을 돕습니다. 지원되는 값은 `bearer`(기본값)와 `basic`입니다.

Bake는 원격 정의와 같은 호스트에 있는 Git 빌드 컨텍스트를 인증할 때도 이 방식을 사용합니다. 자세한 내용은 [`BUILDX_BAKE_GIT_AUTH_TOKEN`](#buildx_bake_git_auth_token)을 참고하세요.

사용법은 다음과 같습니다.

```console
$ export BUILDX_BAKE_GIT_AUTH_HEADER=basic
```

### BUILDX_BAKE_GIT_AUTH_TOKEN

**요구 사항:** Docker Buildx [0.14.0](https://github.com/docker/buildx/releases/tag/v0.14.0) 이상

비공개 Git 저장소의 원격 Bake 정의를 사용할 때 HTTP 인증 토큰을 설정합니다. [`GIT_AUTH_TOKEN` 시크릿](secrets.md#git-authentication-for-remote-contexts)과 같지만, 원격 Bake 파일을 로드할 때 Bake의 사전 인증을 돕습니다.

사용법은 다음과 같습니다.

```console
$ export BUILDX_BAKE_GIT_AUTH_TOKEN=$(cat git-token.txt)
```

원격 Bake 정의로 빌드하면 Bake는 같은 호스트의 Git 빌드 컨텍스트를 인증하는 데도 이 토큰을 사용합니다. 예를 들어 `https://git.example.com/team/app.git`에서 가져온 정의는 `git.example.com`의 Git 컨텍스트에 이 토큰을 사용할 수 있습니다. 다른 호스트의 비공개 Git 컨텍스트에는 별도의 자격 증명이 필요합니다.

Bake는 원격 정의 URL을 보고 어느 호스트가 이 자격 증명을 사용할 수 있는지 결정합니다.

로컬 Bake 정의 파일만 사용하면 `BUILDX_BAKE_GIT_AUTH_TOKEN`과 `BUILDX_BAKE_GIT_AUTH_HEADER`는 Git 빌드 컨텍스트에 자격 증명을 제공하지 않습니다. 이런 컨텍스트에는 대신 [Git 인증 시크릿](secrets.md#git-authentication-for-remote-contexts)을 구성하세요.

### BUILDX_BAKE_GIT_SSH

**요구 사항:** Docker Buildx [0.14.0](https://github.com/docker/buildx/releases/tag/v0.14.0) 이상

비공개 저장소의 원격 Bake 정의를 사용할 때 Git 서버 인증을 위해 Bake로 전달할 SSH 에이전트 소켓 파일 경로의 목록을 지정합니다. 빌드의 SSH 마운트와 비슷하지만, 빌드 정의를 해석할 때 Bake의 사전 인증을 돕습니다.

Bake는 기본적으로 `SSH_AUTH_SOCK` 에이전트 소켓을 사용하므로 보통은 이 환경을 설정할 필요가 없습니다. 파일 경로가 다른 소켓을 사용하려는 경우에만 이 변수를 지정하면 됩니다. 이 변수는 쉼표로 구분한 문자열로 여러 경로를 받을 수 있습니다.

사용법은 다음과 같습니다.

```console
$ export BUILDX_BAKE_GIT_SSH=/run/foo/listener.sock,~/.creds/ssh.sock
```

### BUILDX_BUILDER

구성된 빌더 인스턴스를 재정의합니다. `docker buildx --builder` CLI 플래그와 같습니다.

사용법은 다음과 같습니다.

```console
$ export BUILDX_BUILDER=my-builder
```

### BUILDX_CONFIG

`BUILDX_CONFIG`로 빌드 구성, 상태, 로그에 사용할 디렉터리를 지정할 수 있습니다. 이 디렉터리를 조회하는 순서는 다음과 같습니다.

- `$BUILDX_CONFIG`
- `$DOCKER_CONFIG/buildx`
- `~/.docker/buildx`(기본값)

사용법은 다음과 같습니다.

```console
$ export BUILDX_CONFIG=/usr/local/etc
```

이 디렉터리에 저장되는 저장소별, 범위별 자격 증명은 [레지스트리 인증](registry-auth.md)을 참고하세요.

### BUILDX_CPU_PROFILE

**요구 사항:** Docker Buildx [0.18.0](https://github.com/docker/buildx/releases/tag/v0.18.0) 이상

지정하면 Buildx가 지정한 위치에 `pprof` CPU 프로파일을 생성합니다.

!!! note "Note"

    이 속성은 Buildx를 개발할 때만 유용합니다. 프로파일링 데이터는 빌드의 성능을 분석하는 것과 관련이 없습니다.

사용법은 다음과 같습니다.

```console
$ export BUILDX_CPU_PROFILE=buildx_cpu.prof
```

### BUILDX_EXPERIMENTAL

실험적 빌드 기능을 활성화합니다.

사용법은 다음과 같습니다.

```console
$ export BUILDX_EXPERIMENTAL=1
```

### BUILDX_GIT_CHECK_DIRTY

**요구 사항:** Docker Buildx [0.10.4](https://github.com/docker/buildx/releases/tag/v0.10.4) 이상

true로 설정하면 [출처 증명](../metadata/attestations/slsa-provenance.md)을 위한 소스 제어 정보에서 더티 상태를 확인합니다.

사용법은 다음과 같습니다.

```console
$ export BUILDX_GIT_CHECK_DIRTY=1
```

### BUILDX_GIT_INFO

**요구 사항:** Docker Buildx [0.10.0](https://github.com/docker/buildx/releases/tag/v0.10.0) 이상

false로 설정하면 [출처 증명](../metadata/attestations/slsa-provenance.md)에서 소스 제어 정보를 제거합니다.

사용법은 다음과 같습니다.

```console
$ export BUILDX_GIT_INFO=0
```

### BUILDX_GIT_LABELS

**요구 사항:** Docker Buildx [0.10.0](https://github.com/docker/buildx/releases/tag/v0.10.0) 이상

빌드하는 이미지에 Git 정보를 바탕으로 출처 레이블을 추가합니다. 레이블은 다음과 같습니다.

- `com.docker.image.source.entrypoint`: 프로젝트 루트를 기준으로 한 Dockerfile의 위치
- `org.opencontainers.image.revision`: Git 커밋 리비전
- `org.opencontainers.image.source`: 저장소의 SSH 주소 또는 HTTPS 주소

예를 들면 다음과 같습니다.

```json
  "Labels": {
    "com.docker.image.source.entrypoint": "Dockerfile",
    "org.opencontainers.image.revision": "5734329c6af43c2ae295010778cd308866b95d9b",
    "org.opencontainers.image.source": "git@github.com:foo/bar.git"
  }
```

사용법은 다음과 같습니다.

- `entrypoint`와 `revision` 레이블을 포함하려면 `BUILDX_GIT_LABELS=1`을 설정합니다.
- 모든 레이블을 포함하려면 `BUILDX_GIT_LABELS=full`을 설정합니다.

저장소가 더티 상태이면 `revision`에 `-dirty` 접미사가 붙습니다.

### BUILDX_MEM_PROFILE

**요구 사항:** Docker Buildx [0.18.0](https://github.com/docker/buildx/releases/tag/v0.18.0) 이상

지정하면 Buildx가 지정한 위치에 `pprof` 메모리 프로파일을 생성합니다.

!!! note "Note"

    이 속성은 Buildx를 개발할 때만 유용합니다. 프로파일링 데이터는 빌드의 성능을 분석하는 것과 관련이 없습니다.

사용법은 다음과 같습니다.

```console
$ export BUILDX_MEM_PROFILE=buildx_mem.prof
```

### BUILDX_METADATA_PROVENANCE

**요구 사항:** Docker Buildx [0.14.0](https://github.com/docker/buildx/releases/tag/v0.14.0) 이상

기본적으로 Buildx는 [`--metadata-file` 플래그](https://docs.docker.com/reference/cli/docker/buildx/build/#metadata-file)를 통해 메타데이터 파일에 최소한의 출처 정보를 포함합니다. 이 환경 변수를 사용하면 메타데이터 파일에 포함할 출처 정보를 사용자 지정할 수 있습니다.

* `min`은 최소 출처를 설정합니다(기본값).
* `max`는 전체 출처를 설정합니다.
* `disabled`, `false`, `0`은 출처를 설정하지 않습니다.

### BUILDX_METADATA_WARNINGS

**요구 사항:** Docker Buildx [0.16.0](https://github.com/docker/buildx/releases/tag/v0.16.0) 이상

기본적으로 Buildx는 [`--metadata-file` 플래그](https://docs.docker.com/reference/cli/docker/buildx/build/#metadata-file)를 통해 메타데이터 파일에 빌드 경고를 포함하지 않습니다. 포함하려면 이 환경 변수를 `1`이나 `true`로 설정합니다.

### BUILDX_NO_DEFAULT_ATTESTATIONS

**요구 사항:** Docker Buildx [0.10.4](https://github.com/docker/buildx/releases/tag/v0.10.4) 이상

기본적으로 BuildKit v0.11 이상은 빌드하는 이미지에 [출처 증명](../metadata/attestations/slsa-provenance.md)을 추가합니다. 기본 출처 증명을 비활성화하려면 `BUILDX_NO_DEFAULT_ATTESTATIONS=1`을 설정합니다.

사용법은 다음과 같습니다.

```console
$ export BUILDX_NO_DEFAULT_ATTESTATIONS=1
```

### BUILDX_NO_DEFAULT_OCI_ARTIFACT

**요구 사항:** Docker Buildx [0.36.1](https://github.com/docker/buildx/releases/tag/v0.36.1) 이상

BuildKit v0.32.0부터 BuildKit은 OCI 미디어 타입이 활성화되어 있으면 증명을 OCI 아티팩트로 저장합니다. `BUILDX_NO_DEFAULT_OCI_ARTIFACT=1`을 설정하면, 빌드가 증명을 지원하는 익스포터를 사용하고 `oci-artifact` 익스포터 속성을 명시적으로 설정하지 않은 경우 Buildx가 `oci-artifact=false`를 설정합니다.

사용법은 다음과 같습니다.

```console
$ export BUILDX_NO_DEFAULT_OCI_ARTIFACT=1
```

### BUILDX_NO_DEFAULT_LOAD

`docker` 드라이버로 이미지를 빌드하면 빌드가 끝날 때 이미지가 이미지 저장소에 자동으로 로드됩니다. 로컬 컨테이너 저장소로 이미지를 자동 로드하는 동작을 비활성화하려면 `BUILDX_NO_DEFAULT_LOAD`를 설정합니다.

사용법은 다음과 같습니다.

```console
$ export BUILDX_NO_DEFAULT_LOAD=1
```

### BUILDX_SEND_GIT_QUERY_AS_INPUT

Git 쿼리 문자열 형식을 지원하지 않는 BuildKit 데몬이나 Dockerfile 프런트엔드에서 Git URL 쿼리를 사용하려면 `BUILDX_SEND_GIT_QUERY_AS_INPUT=1`을 설정합니다. 프런트엔드가 쿼리를 해석하도록 요구하는 대신 Buildx가 Git URL을 소스 입력으로 해석합니다. 기본값은 `false`입니다.

예를 들어 이전 빌더를 사용하면서 태그를 선택하고 그 커밋을 검증하려면 다음과 같이 합니다.

```console
$ BUILDX_SEND_GIT_QUERY_AS_INPUT=1 docker buildx build \
    'https://github.com/moby/buildkit.git?tag=v0.21.1&checksum=66735c67'
```

이 설정은 기본 Git 컨텍스트와 URL 쿼리를 사용하는 추가 Git 컨텍스트에 적용됩니다. 출처에서 컨텍스트가 표현되는 방식이 바뀝니다. 컨텍스트가 일반적인 컨텍스트 문자열 대신 소스 입력으로 제공됩니다. 출처를 사용한다면 워크플로에서 이 설정을 활성화하기 전에 그 차이를 고려하세요.

쿼리 문법은 [Git URL 쿼리](../concepts/context.md#url-queries)를 참고하세요.
