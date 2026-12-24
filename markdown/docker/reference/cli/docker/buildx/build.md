<!-- 원문: https://docs.docker.com/reference/cli/docker/buildx/build/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker buildx build

| 설명 | 빌드 시작 |
| - | - |
| **사용법** | `docker buildx build [OPTIONS] PATH \| URL \| -` |
| **별칭** | `docker build` `docker builder build` `docker image build` `docker buildx b` |

## 설명

`docker buildx build` 명령은 BuildKit을 사용하여 빌드를 시작합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`--add-host`](#add-host) |  | 사용자 지정 호스트-IP 매핑 추가(형식: `host:ip`) |
| [`--allow`](#allow) |  | 추가 특권 권한(entitlement) 허용(예: `network.host`, `security.insecure`, `device`, `buildx.local.delete`) |
| [`--annotation`](#annotation) |  | 이미지에 어노테이션 추가 |
| [`--attest`](#attest) |  | 증명(attestation) 매개변수(형식: `type=sbom,generator=image`) |
| [`--build-arg`](#build-arg) |  | 빌드 시점 변수 설정 |
| [`--build-context`](#build-context) |  | 추가 빌드 컨텍스트(예: name=path) |
| [`--cache-from`](#cache-from) |  | 외부 캐시 소스(예: `user/app:cache`, `type=local,src=path/to/dir`) |
| [`--cache-to`](#cache-to) |  | 캐시 내보내기 대상(예: `user/app:cache`, `type=local,dest=path/to/dir`) |
| [`--call`](#call) | `build` | 빌드 평가 메서드 설정(`check`, `outline`, `targets`) |
| [`--cgroup-parent`](#cgroup-parent) |  | 빌드 중 `RUN` 명령어의 부모 cgroup 설정 |
| [`--check`](#check) |  | `--call=check`의 축약형 |
| [`-f, --file`](#file) |  | Dockerfile 이름(기본값: `PATH/Dockerfile`) |
| `--iidfile` |  | 이미지 ID를 파일에 쓰기 |
| `--label` |  | 이미지 메타데이터 설정 |
| [`--load`](#load) |  | `--output=type=docker`의 축약형 |
| [`--metadata-file`](#metadata-file) |  | 빌드 결과 메타데이터를 파일에 쓰기 |
| [`--network`](#network) |  | 빌드 중 `RUN` 명령어의 네트워킹 모드 설정 |
| `--no-cache` |  | 이미지를 빌드할 때 캐시를 사용하지 않음 |
| [`--no-cache-filter`](#no-cache-filter) |  | 지정한 스테이지를 캐시하지 않음 |
| [`-o, --output`](#output) |  | 출력 대상(형식: `type=local,dest=path`) |
| [`--platform`](#platform) |  | 빌드의 대상 플랫폼 설정 |
| `--policy` |  | 정책 구성(형식: `filename=path[,filename=path][,reset=true\|false][,disabled=true\|false][,strict=true\|false][,log-level=level]`) |
| [`--progress`](#progress) | `auto` | 진행 상황 출력 유형 설정(`auto`, `none`,  `plain`, `quiet`, `rawjson`, `tty`). 컨테이너 출력을 표시하려면 plain 사용 |
| [`--provenance`](#provenance) |  | `--attest=type=provenance`의 축약형 |
| `--pull` |  | 참조된 모든 이미지를 항상 풀하도록 시도 |
| [`--push`](#push) |  | `--output=type=registry,unpack=false`의 축약형 |
| `-q, --quiet` |  | 빌드 출력을 숨기고 성공 시 이미지 ID 출력 |
| [`--resource`](#resource) |  | 빌드 컨테이너의 리소스 제한(형식: `memory=2g`, `cpu-quota=50000`) |
| [`--sbom`](#sbom) |  | `--attest=type=sbom`의 축약형 |
| [`--secret`](#secret) |  | 빌드에 노출할 시크릿(형식: `id=mysecret[,src=/local/secret]`) |
| [`--shm-size`](#shm-size) |  | 빌드 컨테이너의 공유 메모리 크기 |
| [`--ssh`](#ssh) |  | 빌드에 노출할 SSH 에이전트 소켓 또는 키(형식: `default\|<id>[=<socket>\|<key>[,<key>]]`) |
| [`-t, --tag`](#tag) |  | 이미지 식별자(형식: `[registry/]repository[:tag]`) |
| [`--target`](#target) |  | 빌드할 대상 빌드 스테이지 설정 |
| [`--ulimit`](#ulimit) |  | ulimit 옵션 |

## 예제

### 컨테이너 hosts 파일에 항목 추가(--add-host) {#add-host}

하나 이상의 `--add-host` 플래그를 사용하여 빌드 컨테이너의 `/etc/hosts` 파일에 다른 호스트를 추가할 수 있습니다. 다음 예제는 `my-hostname`과 `my_hostname_v6`이라는 호스트의 정적 주소를 추가합니다.

```console
$ docker buildx build --add-host my_hostname=8.8.8.8 --add-host my_hostname_v6=2001:4860:4860::8888 .
```

빌드에서 호스트에서 실행 중인 서비스에 연결해야 하는 경우 `--add-host`에 특수 값 `host-gateway`를 사용할 수 있습니다. 다음 예제에서 빌드 컨테이너는 `host.docker.internal`을 호스트의 게이트웨이 IP로 해석합니다.

```console
$ docker buildx build --add-host host.docker.internal=host-gateway .
```

IPv6 주소는 대괄호로 감쌀 수 있습니다. `=`와 `:`는 모두 유효한 구분자입니다. 다음 예제의 두 형식은 모두 유효합니다.

```console
$ docker buildx build --add-host my-hostname:10.180.0.1 --add-host my-hostname_v6=[2001:4860:4860::8888] .
```

### 어노테이션 생성(--annotation) {#annotation}

```text
--annotation="key=value"
--annotation="[type:]key=value"
```

이미지 인덱스, 매니페스트 또는 디스크립터에 OCI 어노테이션을 추가합니다. 다음 예제는 이미지 매니페스트에 `foo=bar` 어노테이션을 추가합니다.

```console
$ docker buildx build -t TAG --annotation "foo=bar" --push .
```

선택적으로 유형 접두사를 추가하여 어노테이션의 수준을 지정할 수 있습니다. 기본적으로 이미지 매니페스트에 어노테이션이 추가됩니다. 다음 예제는 매니페스트 대신 이미지 인덱스에 `foo=bar` 어노테이션을 추가합니다.

```console
$ docker buildx build -t TAG --annotation "index:foo=bar" --push .
```

쉼표(,)로 구분하여 여러 유형을 지정하면 여러 이미지 구성 요소에 어노테이션을 추가할 수 있습니다. 다음 예제는 이미지 인덱스, 디스크립터, 매니페스트에 `foo=bar` 어노테이션을 추가합니다.

```console
$ docker buildx build -t TAG --annotation "index,manifest,manifest-descriptor:foo=bar" --push .
```

유형 접두사에 대괄호로 플랫폼 한정자(`[os/arch]`)를 지정하여, 플랫폼이 일치하는 일부 매니페스트에만 어노테이션을 적용할 수도 있습니다. 다음 예제는 `linux/amd64` 플랫폼의 매니페스트에만 `foo=bar` 어노테이션을 추가합니다.

```console
$ docker buildx build -t TAG --annotation "manifest[linux/amd64]:foo=bar" --push .
```

플랫폼 한정자에는 와일드카드가 지원되지 않습니다. 따라서 OS 플랫폼이 `linux`인 매니페스트에만 어노테이션을 추가하기 위해 `manifest[linux/*]` 같은 유형 접두사를 지정할 수 없습니다.

어노테이션에 대한 자세한 내용은 [어노테이션](../../../../build/metadata/annotations.md)을 참고하세요.

### 증명 생성(--attest) {#attest}

```text
--attest=type=sbom,...
--attest=type=provenance,...
```

[이미지 증명](../../../../build/metadata/attestations/index.md)을 생성합니다. BuildKit은 현재 다음을 지원합니다.

- `sbom` - 소프트웨어 자재 명세서(Software Bill of Materials).

    빌드 시점에 이미지의 SBOM을 생성하려면 `--attest=type=sbom`을 사용합니다. 또는 [`--sbom` 축약형](#sbom)을 사용할 수 있습니다.

    자세한 내용은 [여기](../../../../build/metadata/attestations/sbom.md)를 참고하세요.

- `provenance` - SLSA 출처(Provenance)

    빌드 시점에 이미지의 출처를 생성하려면 `--attest=type=provenance`를 사용합니다. 또는 [`--provenance` 축약형](#provenance)을 사용할 수 있습니다.

    기본적으로 빌드 결과에 대해 최소 출처 증명이 생성되며, 레지스트리에 푸시된 이미지에만 첨부됩니다.

    자세한 내용은 [여기](../../../../build/metadata/attestations/slsa-provenance.md)를 참고하세요.

### 추가 특권 권한 허용(--allow) {#allow}

```text
--allow=ENTITLEMENT
```

추가 특권 권한(entitlement)을 허용합니다. 권한 목록은 다음과 같습니다.

- `network.host` - 호스트 네트워킹을 사용한 실행을 허용합니다.
- `security.insecure` - 샌드박스 없는 실행을 허용합니다.
    [관련 Dockerfile 확장](../../../dockerfile.md#run---security)을 참고하세요.
- `device` - CDI(Container Device Interface) 장치에 대한 접근을 허용합니다.

    - `--allow device` - 모든 장치에 대한 접근 권한을 부여합니다.
    - `--allow device=kind|name` - 특정 장치에 대한 접근 권한을 부여합니다.
    - `--allow device=kind|name,alias=kind|name` - 특정 장치에 대한 접근 권한을 부여하며, 선택적으로 별칭을 지정합니다.

- `buildx.local.delete` - 대상이 현재 작업 디렉터리이거나 그 바깥에 있을 때, `mode=delete`를 사용하는
    로컬 출력이 대상의 오래된 파일을 삭제할 수 있도록
    허용합니다.

BuildKit 권한을 활성화하려면 BuildKit 데몬에서도 `--allow-insecure-entitlement`로 해당 권한을 허용해야 합니다([`create --buildkitd-flags`](create.md#buildkitd-flags) 참고). `buildx.local.delete` 권한은 Buildx가 확인하며 BuildKit 데몬으로 전송되지 않습니다.

```console
$ docker buildx create --use --name insecure-builder --buildkitd-flags '--allow-insecure-entitlement security.insecure'
$ docker buildx build --allow security.insecure .
```

### 빌드 시점 변수 설정(--build-arg) {#build-arg}

Dockerfile에서 `ENV` 명령어를 사용하여 변수 값을 정의할 수 있습니다. 이러한 값은 빌드된 이미지에 유지됩니다. 그러나 값이 유지되는 것을 원하지 않는 경우가 많습니다. 사용자는 이미지를 빌드하는 호스트에 따라 변수를 다르게 지정하고 싶어 합니다.

좋은 예로 `http_proxy`나 중간 파일을 가져오기 위한 소스 버전이 있습니다. Dockerfile 작성자는 `ARG` 명령어를 사용하여, 사용자가 빌드 시점에 `--build-arg` 플래그로 설정할 수 있는 값을 정의할 수 있습니다.

```console
$ docker buildx build --build-arg HTTP_PROXY=http://10.20.30.2:1234 --build-arg FTP_PROXY=http://40.50.60.5:4567 .
```

이 플래그를 사용하면 Dockerfile의 `RUN` 명령어에서 일반 환경 변수처럼 접근하는 빌드 시점 변수를 전달할 수 있습니다. 이러한 값은 `ENV` 값과 달리 중간 이미지나 최종 이미지에 유지되지 않습니다. 빌드 인수마다 `--build-arg`를 추가해야 합니다.

이 플래그를 사용해도 빌드 과정에서 Dockerfile의 `ARG` 줄을 표시할 때 보이는 출력은 달라지지 않습니다.

`ARG` 및 `ENV` 명령어 사용에 대한 자세한 내용은 [Dockerfile 레퍼런스](../../../dockerfile.md)를 참고하세요.

값 없이 `--build-arg` 플래그를 사용할 수도 있습니다. 이 경우 데몬은 로컬 환경의 값을 빌드 중인 Docker 컨테이너로 전파합니다.

```console
$ export HTTP_PROXY=http://10.20.30.2:1234
$ docker buildx build --build-arg HTTP_PROXY .
```

이 예제는 `docker run -e`의 동작 방식과 비슷합니다. 자세한 내용은 [`docker run` 문서](../container/run.md#env)를 참고하세요.

다음과 같은 유용한 내장 빌드 인수도 있습니다.

* `BUILDKIT_CONTEXT_KEEP_GIT_DIR=<bool>`: git 컨텍스트가 `.git` 디렉터리를 유지하도록 합니다
* `BUILDKIT_INLINE_CACHE=<bool>`: 캐시 메타데이터를 이미지 구성에 인라인으로 포함할지 여부입니다
* `BUILDKIT_MULTI_PLATFORM=<bool>`: 다중 플랫폼 출력 여부와 관계없이 결정적 출력을 사용하도록 선택합니다

```console
$ docker buildx build --build-arg BUILDKIT_MULTI_PLATFORM=1 .
```

내장 빌드 인수에 대한 자세한 내용은 [Dockerfile 레퍼런스 문서](../../../dockerfile.md#buildkit-built-in-build-args)를 참고하세요.

### 추가 빌드 컨텍스트(--build-context) {#build-context}

```text
--build-context=name=VALUE
```

지정한 내용으로 추가 빌드 컨텍스트를 정의합니다.

Dockerfile에서는 다음과 같이 동작합니다.

- `FROM name` 또는 `--from=name`을 사용할 때 컨텍스트에 접근할 수 있습니다
- `FROM ... AS name`으로 사용하면 컨텍스트가 `name`이라는 스테이지를 재정의합니다
- `#syntax=name`으로 사용하면 컨텍스트가 `#syntax` 지시자를 재정의합니다

값은 다음 중 하나일 수 있습니다.

- 로컬 소스 디렉터리
- [로컬 OCI 레이아웃 준수 디렉터리](https://github.com/opencontainers/image-spec/blob/main/image-layout.md)
- 컨테이너 이미지
- Git URL
- HTTP URL

#### 로컬 경로 사용 {#local-path}

보조 로컬 소스 디렉터리를 노출합니다.

```console
$ docker buildx build --build-context project=path/to/project/source .
# docker buildx build --build-context project=https://github.com/myuser/project.git .
```

#### 컨테이너 이미지 사용 {#docker-image}

`docker-image://` 스킴을 사용합니다.

`alpine:latest`를 고정된 이미지로 바꿉니다.

```console
$ docker buildx build --build-context alpine=docker-image://alpine@sha256:0123456789 .
```

```dockerfile
# syntax=docker/dockerfile:1
FROM alpine
COPY --from=project myfile /
```

#### OCI 레이아웃 디렉터리를 빌드 컨텍스트로 사용 {#source-oci-layout}

`oci-layout:///` 스킴을 사용합니다.

태그 또는 다이제스트를 사용하여 로컬 [OCI 레이아웃 준수 디렉터리](https://github.com/opencontainers/image-spec/blob/main/image-layout.md)에서 이미지를 가져옵니다.

```console
$ docker buildx build --build-context foo=oci-layout:///path/to/local/layout:<tag>
$ docker buildx build --build-context foo=oci-layout:///path/to/local/layout@sha256:<digest>
```

```dockerfile
# syntax=docker/dockerfile:1
FROM alpine
RUN apk add git
COPY --from=foo myfile /

FROM foo
```

OCI 레이아웃 디렉터리는 [OCI 레이아웃 사양](https://github.com/opencontainers/image-spec/blob/main/image-layout.md)을 준수해야 합니다.

### 구성된 빌더 인스턴스 재정의(--builder) {#builder}

[`buildx --builder`](index.md#builder)와 같습니다.

### 빌드에 외부 캐시 소스 사용(--cache-from) {#cache-from}

```text
--cache-from=[NAME|type=TYPE[,KEY=VALUE]]
```

빌드에 외부 캐시 소스를 사용합니다. 지원되는 유형은 다음과 같습니다.

- [`registry`](../../../../build/cache/backends/registry.md)는
    레지스트리의 캐시 매니페스트 또는 (특수한) 이미지 구성에서 캐시를 가져올 수
    있습니다.
- [`local`](../../../../build/cache/backends/local.md)은
    이전에 `--cache-to`로 내보낸 로컬 파일에서 캐시를 가져올 수 있습니다.
- [`gha`](../../../../build/cache/backends/gha.md)는
    이전에 `--cache-to`로 내보낸 GitHub 저장소의 캐시에서
    캐시를 가져올 수 있습니다.
- [`s3`](../../../../build/cache/backends/s3.md)는
    이전에 `--cache-to`로 내보낸 S3 버킷의 캐시에서
    캐시를 가져올 수 있습니다.
- [`azblob`](../../../../build/cache/backends/azblob.md)은
    이전에 `--cache-to`로 내보낸 Azure 버킷의 캐시에서
    캐시를 가져올 수 있습니다.

유형을 지정하지 않으면 지정한 참조와 함께 `registry` 익스포터가 사용됩니다.

```console
$ docker buildx build --cache-from=user/app:cache .
$ docker buildx build --cache-from=user/app .
$ docker buildx build --cache-from=type=registry,ref=user/app .
$ docker buildx build --cache-from=type=local,src=path/to/cache .
$ docker buildx build --cache-from=type=gha .
$ docker buildx build --cache-from=type=s3,region=eu-west-1,bucket=mybucket .
```

!!! note "Note"

    캐시 익스포터와 사용 가능한 속성에 대한 자세한 내용은 [캐시 저장소 백엔드 문서](../../../../build/cache/backends/index.md)에서 확인할 수 있습니다.

### 빌드 캐시를 외부 캐시 대상으로 내보내기(--cache-to) {#cache-to}

```text
--cache-to=[NAME|type=TYPE[,KEY=VALUE]]
```

빌드 캐시를 외부 캐시 대상으로 내보냅니다. 지원되는 유형은 다음과 같습니다.

- [`registry`](../../../../build/cache/backends/registry.md)는
    빌드 캐시를 레지스트리의 캐시 매니페스트로 내보냅니다.
- [`local`](../../../../build/cache/backends/local.md)은
    캐시를 클라이언트의 로컬 디렉터리로 내보냅니다.
- [`inline`](../../../../build/cache/backends/inline.md)은
    캐시 메타데이터를 이미지 구성에 씁니다.
- [`gha`](../../../../build/cache/backends/gha.md)는
    GitHub Actions Cache 서비스 API를 통해 캐시를 내보냅니다.
- [`s3`](../../../../build/cache/backends/s3.md)는
    캐시를 S3 버킷으로 내보냅니다.
- [`azblob`](../../../../build/cache/backends/azblob.md)은
    캐시를 Azure 버킷으로 내보냅니다.

```console
$ docker buildx build --cache-to=user/app:cache .
$ docker buildx build --cache-to=type=inline .
$ docker buildx build --cache-to=type=registry,ref=user/app .
$ docker buildx build --cache-to=type=local,dest=path/to/cache .
$ docker buildx build --cache-to=type=gha .
$ docker buildx build --cache-to=type=s3,region=eu-west-1,bucket=mybucket .
```

!!! note "Note"

    캐시 익스포터와 사용 가능한 속성에 대한 자세한 내용은 [캐시 저장소 백엔드 문서](../../../../build/cache/backends/index.md)에서 확인할 수 있습니다.

### 프런트엔드 메서드 호출(--call) {#call}

```text
--call=[build|check|outline|targets]
```

BuildKit 프런트엔드는 프런트엔드 메서드를 사용하여 빌드의 대체 실행 모드를 지원할 수 있습니다. 프런트엔드 메서드는 빌드 호출의 동작을 변경하거나 확장하는 방법으로, 예를 들어 빌드를 검사하거나 유효성을 검사하거나 빌드에서 대체 출력을 생성할 수 있게 해 줍니다.

`docker buildx build`의 `--call` 플래그를 사용하면 실행할 프런트엔드 메서드를 지정할 수 있습니다. 이 플래그를 지정하지 않으면 기본적으로 빌드를 실행하고 [빌드 검사](../../../build-checks/index.md)를 평가합니다.

Dockerfile에서 사용할 수 있는 메서드는 다음과 같습니다.

| 명령 | 설명 |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| `build` (기본값) | 빌드를 실행하고 현재 빌드 대상의 빌드 검사를 평가합니다. |
| `check` | 빌드를 실행하지 않고 전체 Dockerfile 또는 선택한 대상의 빌드 검사를 평가합니다. |
| `outline` | 대상에 설정할 수 있는 빌드 인수와 그 기본값을 표시합니다. |
| `targets` | Dockerfile의 모든 빌드 대상을 나열합니다. |
| `subrequests.describe` | 현재 프런트엔드가 지원하는 모든 프런트엔드 메서드를 나열합니다. |

다른 프런트엔드는 이러한 메서드나 다른 메서드를 구현할 수 있습니다. 사용 중인 프런트엔드에서 사용할 수 있는 메서드 목록을 보려면 `--call=subrequests.describe`를 사용합니다.

```console
$ docker buildx build -q --call=subrequests.describe .

NAME                 VERSION DESCRIPTION
outline              1.0.0   List all parameters current build target supports
targets              1.0.0   List all targets current build supports
subrequests.describe 1.0.0   List available subrequest types
```

#### 설명

[`--call=targets`](#call-targets) 및 [`--call=outline`](#call-outline) 메서드는 빌드 대상과 인수에 대한 설명이 있으면 이를 포함합니다. 설명은 Dockerfile의 주석에서 생성됩니다. `FROM` 명령어 앞줄의 주석은 빌드 대상의 설명이 되고, `ARG` 명령어 앞의 주석은 빌드 인수의 설명이 됩니다. 주석은 다음 예제와 같이 스테이지 또는 인수의 이름으로 시작해야 합니다.

```dockerfile
# syntax=docker/dockerfile:1

# GO_VERSION sets the Go version for the build
ARG GO_VERSION=1.22

# base-builder is the base stage for building the project
FROM golang:${GO_VERSION} AS base-builder
```

`docker buildx build --call=outline`을 실행하면 다음과 같이 출력에 설명이 포함됩니다.

```console
$ docker buildx build -q --call=outline .

TARGET:      base-builder
DESCRIPTION: is the base stage for building the project

BUILD ARG    VALUE   DESCRIPTION
GO_VERSION   1.22    sets the Go version for the build
```

Dockerfile docstring을 작성하는 방법에 대한 더 많은 예제는 [Docker 문서의 Dockerfile](https://github.com/docker/docs/blob/main/Dockerfile)을 확인하세요.

#### Call: check(--check) {#check}

`check` 메서드는 빌드를 실행하지 않고 빌드 검사를 평가합니다. `--check` 플래그는 `--call=check`의 편리한 축약형입니다. 빌드를 시작하기 전에 `check` 메서드를 사용하여 빌드 구성의 유효성을 검사하세요.

```console
$ docker buildx build -q --check https://github.com/docker/docs.git

WARNING: InvalidBaseImagePlatform
Base image wjdp/htmltest:v0.17.0 was pulled with platform "linux/amd64", expected "linux/arm64" for current build
Dockerfile:43
--------------------
  41 |         "#content/desktop/previous-versions/*.md"
  42 |
  43 | >>> FROM wjdp/htmltest:v${HTMLTEST_VERSION} AS test
  44 |     WORKDIR /test
  45 |     COPY --from=build /out ./public
--------------------
```

대상을 지정하지 않고 `--check`를 사용하면 전체 Dockerfile을 평가합니다. 특정 대상을 평가하려면 `--target` 플래그를 사용합니다.

#### Call: outline

`outline` 메서드는 지정한 대상(`--target`을 지정하지 않은 경우 기본 대상)의 이름과 대상이 사용하는 빌드 인수를 출력하며, 기본값이 설정되어 있으면 함께 출력합니다.

다음 예제는 기본 대상 `release`와 그 빌드 인수를 보여 줍니다.

```console
$ docker buildx build -q --call=outline https://github.com/docker/docs.git

TARGET:      release
DESCRIPTION: is an empty scratch image with only compiled assets

BUILD ARG          VALUE     DESCRIPTION
GO_VERSION         1.22      sets the Go version for the base stage
HUGO_VERSION       0.127.0
HUGO_ENV                     sets the hugo.Environment (production, development, preview)
DOCS_URL                     sets the base URL for the site
PAGEFIND_VERSION   1.1.0
```

이는 다음 빌드 인수를 사용하여 `release` 대상을 구성할 수 있음을 의미합니다.

```console
$ docker buildx build \
  --build-arg GO_VERSION=1.22 \
  --build-arg HUGO_VERSION=0.127.0 \
  --build-arg HUGO_ENV=production \
  --build-arg DOCS_URL=https://example.com \
  --build-arg PAGEFIND_VERSION=1.1.0 \
  --target release https://github.com/docker/docs.git
```

#### Call: targets

`targets` 메서드는 Dockerfile의 모든 빌드 대상을 나열합니다. 이들은 `--target` 플래그를 사용하여 빌드할 수 있는 스테이지입니다. 또한 대상을 지정하지 않을 때 빌드되는 기본 대상도 표시합니다.

```console
$ docker buildx build -q --call=targets https://github.com/docker/docs.git

TARGET            DESCRIPTION
base              is the base stage with build dependencies
node              installs Node.js dependencies
hugo              downloads and extracts the Hugo binary
build-base        is the base stage for building the site
dev               is for local development with Docker Compose
build             creates production builds with Hugo
lint              lints markdown files
test              validates HTML output and checks for broken links
update-modules    downloads and vendors Hugo modules
vendor            is an empty stage with only vendored Hugo modules
build-upstream    builds an upstream project with a replacement module
validate-upstream validates HTML output for upstream builds
unused-media      checks for unused graphics and other media
pagefind          installs the Pagefind runtime
index             generates a Pagefind index
test-go-redirects checks that the /go/ redirects are valid
release (default) is an empty scratch image with only compiled assets
```

### 사용자 지정 부모 cgroup 사용(--cgroup-parent) {#cgroup-parent}

`--cgroup-parent` 옵션과 함께 `docker buildx build`를 실행하면 데몬은 [해당하는 `docker run` 플래그](../container/run.md#cgroup-parent)를 사용하여 빌드에 쓰이는 컨테이너를 실행합니다.

### Dockerfile 지정(-f, --file) {#file}

```console
$ docker buildx build -f [PATH|URL|-] .
```

사용할 Dockerfile의 위치를 지정합니다. 지정하지 않으면 기본적으로 빌드 컨텍스트 루트에 있는 `Dockerfile`이라는 파일이 사용됩니다.

지원되는 입력 형식은 다음과 같습니다.

- [`Local file path`](#local-file-path)
- [`Remote URL`](#remote-url)
- [`Standard input`](#standard-input)

#### 로컬 파일 경로

로컬 Dockerfile의 경로를 지정하려면 다음과 같이 합니다.

```console
$ docker buildx build -f path/to/Dockerfile .
```

#### 원격 URL

원격 Dockerfile의 URL을 지정하려면 다음과 같이 합니다.

```console
$ docker buildx build -f https://raw.githubusercontent.com/docker/buildx/refs/tags/v0.29.0/Dockerfile .
```

#### 표준 입력

표준 입력에서 Dockerfile을 읽으려면 인수로 `-`를 사용합니다.

```console
$ cat Dockerfile | docker buildx build -f - .
```

### 단일 플랫폼 빌드 결과를 `docker images`에 로드(--load) {#load}

[`--output=type=docker`](#docker)의 축약형입니다. 단일 플랫폼 빌드 결과를 `docker images`에 자동으로 로드합니다.

### 빌드 결과 메타데이터를 파일에 쓰기(--metadata-file) {#metadata-file}

이미지 다이제스트와 같은 빌드 메타데이터를 출력하려면 `--metadata-file` 플래그를 전달합니다. 메타데이터는 지정한 파일에 JSON 객체로 기록됩니다. 지정한 파일의 디렉터리는 이미 존재하고 쓰기 가능해야 합니다.

```console
$ docker buildx build --load --metadata-file metadata.json .
$ cat metadata.json
```

```json
{
  "buildx.build.provenance": {},
  "buildx.build.ref": "mybuilder/mybuilder0/0fjb6ubs52xx3vygf6fgdl611",
  "buildx.build.warnings": {},
  "containerimage.config.digest": "sha256:2937f66a9722f7f4a2df583de2f8cb97fc9196059a410e7f00072fc918930e66",
  "containerimage.descriptor": {
    "annotations": {
      "config.digest": "sha256:2937f66a9722f7f4a2df583de2f8cb97fc9196059a410e7f00072fc918930e66",
      "org.opencontainers.image.created": "2022-02-08T21:28:03Z"
    },
    "digest": "sha256:19ffeab6f8bc9293ac2c3fdf94ebe28396254c993aea0b5a542cfb02e0883fa3",
    "mediaType": "application/vnd.oci.image.manifest.v1+json",
    "size": 506
  },
  "containerimage.digest": "sha256:19ffeab6f8bc9293ac2c3fdf94ebe28396254c993aea0b5a542cfb02e0883fa3"
}
```

!!! note "Note"

    빌드 기록 [출처](../../../../build/metadata/attestations/slsa-provenance.md#provenance-attestation-example)(`buildx.build.provenance`)에는 기본적으로 최소한의 출처(provenance)가 포함됩니다. 이 동작을 사용자 지정하려면 `BUILDX_METADATA_PROVENANCE` 환경 변수를 설정하세요.

    - `min`은 최소 출처를 설정합니다(기본값).
    - `max`는 전체 출처를 설정합니다.
    - `disabled`, `false` 또는 `0`은 출처를 설정하지 않습니다.

!!! note "Note"

    빌드 경고(`buildx.build.warnings`)는 기본적으로 포함되지 않습니다. 포함하려면 `BUILDX_METADATA_WARNINGS` 환경 변수를 `1` 또는 `true`로 설정하세요.

### 빌드 중 RUN 명령어의 네트워킹 모드 설정(--network) {#network}

네트워킹 모드에 사용할 수 있는 옵션은 다음과 같습니다.

- `default` (기본값): 기본 네트워크에서 실행합니다.
- `none`: 네트워크 접근 없이 실행합니다.
- `host`: 호스트의 네트워크 환경에서 실행합니다.

자세한 내용은 [Dockerfile 레퍼런스](../../../dockerfile.md#run---network)에서 확인하세요.

### 특정 스테이지의 빌드 캐시 무시(--no-cache-filter) {#no-cache-filter}

`--no-cache-filter`를 사용하면 다단계 Dockerfile에서 빌드 캐시를 무시할 스테이지를 하나 이상 지정할 수 있습니다. 여러 스테이지를 지정하려면 쉼표로 구분된 구문을 사용합니다.

```console
$ docker buildx build --no-cache-filter stage1,stage2,stage3 .
```

예를 들어 다음 Dockerfile에는 네 개의 스테이지가 있습니다.

- `base`
- `install`
- `test`
- `release`

```dockerfile
# syntax=docker/dockerfile:1

FROM oven/bun:1 AS base
WORKDIR /app

FROM base AS install
WORKDIR /temp/dev
RUN --mount=type=bind,source=package.json,target=package.json \
    --mount=type=bind,source=bun.lockb,target=bun.lockb \
    bun install --frozen-lockfile

FROM base AS test
COPY --from=install /temp/dev/node_modules node_modules
COPY . .
RUN bun test

FROM base AS release
ENV NODE_ENV=production
COPY --from=install /temp/dev/node_modules node_modules
COPY . .
ENTRYPOINT ["bun", "run", "index.js"]
```

`install` 스테이지의 캐시를 무시하려면 다음과 같이 합니다.

```console
$ docker buildx build --no-cache-filter install .
```

`install` 및 `release` 스테이지의 캐시를 무시하려면 다음과 같이 합니다.

```console
$ docker buildx build --no-cache-filter install,release .
```

`--no-cache-filter` 플래그의 인수는 스테이지 이름이어야 합니다.

### 빌드 결과의 내보내기 동작 설정(-o, --output) {#output}

```text
-o, --output=[PATH,-,type=TYPE[,KEY=VALUE]
```

빌드 결과의 내보내기 동작을 설정합니다. `docker` [빌드 드라이버](../../../../build/builders/drivers/index.md)를 사용할 때의 기본 출력은 로컬 이미지 저장소로 내보낸 컨테이너 이미지입니다. `--output` 플래그를 사용하면 이 단계를 구성할 수 있으며, 결과를 클라이언트의 파일 시스템, OCI 이미지 tarball, 레지스트리 등으로 직접 내보낼 수 있습니다.

`docker` 드라이버를 사용하는 Buildx는 local, tarball, image [익스포터](../../../../build/exporters/index.md)만 지원합니다. `docker-container` 드라이버는 모든 익스포터를 지원합니다.

`--output`의 인수로 파일 경로만 지정하면 Buildx는 local 익스포터를 사용합니다. 값이 `-`이면 Buildx는 `tar` 익스포터를 사용하여 출력을 표준 출력에 씁니다.

```console
$ docker buildx build -o . .
$ docker buildx build -o outdir .
$ docker buildx build -o - . > out.tar
$ docker buildx build -o type=docker .
$ docker buildx build -o type=docker,dest=- . > myimage.tar
$ docker buildx build -t tonistiigi/foo -o type=registry
```

플래그를 반복하여 여러 출력을 내보낼 수 있습니다.

지원되는 내보내기 유형은 다음과 같습니다.

- [`local`](#local)
- [`tar`](#tar)
- [`oci`](#oci)
- [`docker`](#docker)
- [`image`](#image)
- [`registry`](#registry)

#### `local`

`local` 내보내기 유형은 모든 결과 파일을 클라이언트의 디렉터리에 씁니다. 새 파일은 현재 사용자가 소유합니다. 다중 플랫폼 빌드에서는 모든 결과가 플랫폼별 하위 디렉터리에 저장됩니다.

속성 키:

- `dest` - 파일을 쓸 대상 디렉터리
- `mode` - 쓰기 모드로, `copy` 또는 `delete`입니다. 기본값은 `copy`입니다.
    `delete`는 빌드 결과를 내보낸 후 대상에서 오래된 파일을 제거합니다.
    `dest`가 현재 작업 디렉터리의 하위 디렉터리로 해석되는 경우 `--allow` 없이
    사용할 수 있습니다. `dest`가 현재 작업 디렉터리이거나 그 바깥으로
    해석되면 `--allow=buildx.local.delete`를 전달하세요.

자세한 내용은 [local 및 tar 익스포터](../../../../build/exporters/local-tar.md)를 참고하세요.

#### `tar`

`tar` 내보내기 유형은 모든 결과 파일을 클라이언트에 단일 tarball로 씁니다. 다중 플랫폼 빌드에서는 모든 결과가 플랫폼별 하위 디렉터리에 저장됩니다.

속성 키:

- `dest` - tarball을 쓸 대상 경로. “-”는 표준 출력에 씁니다.

자세한 내용은 [local 및 tar 익스포터](../../../../build/exporters/local-tar.md)를 참고하세요.

#### `oci`

`oci` 내보내기 유형은 결과 이미지 또는 매니페스트 목록을 클라이언트에 [OCI 이미지 레이아웃](https://github.com/opencontainers/image-spec/blob/v1.0.1/image-layout.md) tarball로 씁니다.

속성 키:

- `dest` - tarball을 쓸 대상 경로. “-”는 표준 출력에 씁니다.

자세한 내용은 [OCI 및 Docker 익스포터](../../../../build/exporters/oci-docker.md)를 참고하세요.

#### `docker`

`docker` 내보내기 유형은 단일 플랫폼 결과 이미지를 클라이언트에 [Docker 이미지 사양](https://github.com/docker/docker/blob/v20.10.2/image/spec/v1.2.md) tarball로 씁니다. 이 익스포터로 생성한 tarball은 OCI와도 호환됩니다.

Docker Engine의 기본 이미지 저장소는 다중 플랫폼 이미지 로드를 지원하지 않습니다. containerd 이미지 저장소를 활성화하거나, 다중 플랫폼 이미지를 레지스트리에 직접 푸시할 수 있습니다. [`registry`](#registry)를 참고하세요.

속성 키:

- `dest` - tarball을 쓸 대상 경로. 지정하지 않으면
    tar가 로컬 이미지 저장소에 자동으로 로드됩니다.
- `context` - 결과를 가져올 Docker 컨텍스트의 이름

자세한 내용은 [OCI 및 Docker 익스포터](../../../../build/exporters/oci-docker.md)를 참고하세요.

#### `image`

`image` 익스포터는 빌드 결과를 이미지 또는 매니페스트 목록으로 씁니다. `docker` 드라이버를 사용하면 이미지가 `docker images`에 나타납니다. 선택적으로 속성을 지정하여 이미지를 레지스트리에 자동으로 푸시할 수 있습니다.

속성 키:

- `name` - 새 이미지의 이름(참조).
- `push` - 이미지를 자동으로 푸시할지 나타내는 불리언.

자세한 내용은 [이미지 및 레지스트리 익스포터](../../../../build/exporters/image-registry.md)를 참고하세요.

#### `registry`

`registry` 익스포터는 `type=image,push=true`의 단축 표현입니다.

자세한 내용은 [이미지 및 레지스트리 익스포터](../../../../build/exporters/image-registry.md)를 참고하세요.

### 빌드의 대상 플랫폼 설정(--platform) {#platform}

```text
--platform=value[,value]
```

빌드의 대상 플랫폼을 설정합니다. Dockerfile 안에서 자체 `--platform` 플래그가 없는 모든 `FROM` 명령은 이 플랫폼용 베이스 이미지를 풀하며, 이 값은 결과 이미지의 플랫폼이 되기도 합니다.

기본값은 빌드가 실행되는 BuildKit 데몬의 플랫폼입니다. 값은 `os/arch` 또는 `os/arch/variant` 형식입니다. 예를 들어 `linux/amd64` 또는 `linux/arm/v7`입니다. 또한 `--platform` 플래그는 특수 값 `local`도 지원하는데, 이 값은 빌드를 호출하는 BuildKit 클라이언트의 플랫폼을 사용하도록 BuildKit에 지시합니다.

`buildx`에서 `docker-container` 드라이버를 사용할 때 이 플래그는 쉼표로 구분된 여러 값을 입력으로 받을 수 있습니다. 여러 값을 지정하면 지정한 모든 플랫폼에 대해 결과가 빌드되고 단일 매니페스트 목록으로 합쳐집니다.

`Dockerfile`에서 `RUN` 명령을 호출해야 하는 경우 빌더에 지정한 플랫폼에 대한 런타임 지원이 필요합니다. 기본 상태의 환경에서는 시스템 아키텍처에 대한 `RUN` 명령만 실행할 수 있습니다. 커널이 보조 아키텍처용 [`binfmt_misc`](https://en.wikipedia.org/wiki/Binfmt_misc) 실행기를 지원하면 buildx가 이를 자동으로 감지합니다. Docker Desktop 릴리스에는 `arm64` 및 `arm` 아키텍처용 `binfmt_misc`가 자동으로 구성되어 있습니다. 현재 빌더 인스턴스가 지원하는 런타임 플랫폼은 `docker buildx inspect --bootstrap`을 실행하여 확인할 수 있습니다.

`Dockerfile` 안에서는 `TARGETPLATFORM` 빌드 인수를 통해 현재 플랫폼 값에 접근할 수 있습니다. 자동 플랫폼 인수 변형에 대한 전체 설명은 [Dockerfile 레퍼런스](../../../dockerfile.md#automatic-platform-args-in-the-global-scope)를 참고하세요.

플랫폼 지정자의 형식 정의는 [containerd 소스 코드](https://github.com/containerd/containerd/blob/v1.4.3/platforms/platforms.go#L63)에서 확인할 수 있습니다.

```console
$ docker buildx build --platform=linux/arm64 .
$ docker buildx build --platform=linux/amd64,linux/arm64,linux/arm/v7 .
$ docker buildx build --platform=darwin .
```

### 진행 상황 출력의 유형 설정(--progress) {#progress}

```text
--progress=VALUE
```

진행 상황 출력의 유형을 설정합니다. 지원되는 값은 다음과 같습니다.

- `auto` (기본값): 클라이언트가 TTY이면 `tty` 모드를, 그렇지 않으면 `plain`을 사용합니다
- `tty`: 색상과 다시 그리기를 사용하는 대화형 출력 스트림입니다
- `plain`: 원시 빌드 진행 상황을 일반 텍스트 형식으로 출력합니다
- `quiet`: 빌드 출력을 숨기고 성공 시 이미지 ID를 출력합니다(`--quiet`과 동일)
- `rawjson`: 원시 빌드 진행 상황을 JSON lines로 출력합니다

!!! note "Note"

    `BUILDKIT_PROGRESS` 환경 변수를 사용하여 값을 설정할 수도 있습니다.

다음 예제는 빌드 중에 `plain` 출력을 사용합니다.

```console
$ docker buildx build --load --progress=plain .

#1 [internal] load build definition from Dockerfile
#1 transferring dockerfile: 227B 0.0s done
#1 DONE 0.1s

#2 [internal] load .dockerignore
#2 transferring context: 129B 0.0s done
#2 DONE 0.0s
...
```

!!! note "Note"

    터미널 출력의 색상을 수정하는 [`BUILDKIT_COLORS`](../../../../build/building/variables.md#buildkit_colors) 환경 변수도 확인하세요.

`rawjson` 출력은 BuildKit의 solve 상태 이벤트를 JSON lines로 마샬링합니다. 이 모드는 외부 프로그램에서 읽도록 설계되었습니다.

### 출처 증명 생성(--provenance) {#provenance}

[`--attest=type=provenance`](#attest)의 축약형으로, 빌드 결과의 출처(provenance) 증명을 구성하는 데 사용합니다. 예를 들어 `--provenance=mode=max`는 `--attest=type=provenance,mode=max`의 약어로 사용할 수 있습니다.

또한 `--provenance`에 불리언 값을 사용하여 출처 증명을 활성화하거나 비활성화할 수 있습니다. 예를 들어 `--provenance=false`는 모든 출처 증명을 비활성화하고, `--provenance=true`는 모든 출처 증명을 활성화합니다.

기본적으로 빌드 결과에 대해 최소 출처 증명이 생성됩니다. Docker Engine의 기본 이미지 저장소는 증명을 지원하지 않는다는 점에 유의하세요. 기본 이미지 저장소를 사용하는 경우 출처 증명은 레지스트리에 직접 푸시한 이미지에만 유지됩니다. 또는 containerd 이미지 저장소를 사용하도록 전환할 수 있습니다.

출처 증명에 대한 자세한 내용은 [여기](../../../../build/metadata/attestations/slsa-provenance.md)를 참고하세요.

### 빌드 결과를 레지스트리에 푸시(--push) {#push}

[`--output=type=registry`](#registry)의 축약형입니다. 빌드 결과를 레지스트리에 자동으로 푸시합니다.

### SBOM 증명 생성(--sbom) {#sbom}

[`--attest=type=sbom`](#attest)의 축약형으로, 빌드 결과의 SBOM 증명을 구성하는 데 사용합니다. 예를 들어 `--sbom=generator=<user>/<generator-image>`는 `--attest=type=sbom,generator=<user>/<generator-image>`의 약어로 사용할 수 있습니다.

또한 `--sbom`에 불리언 값을 사용하여 SBOM 증명을 활성화하거나 비활성화할 수 있습니다. 예를 들어 `--sbom=false`는 모든 SBOM 증명을 비활성화합니다.

Docker Engine의 기본 이미지 저장소는 증명을 지원하지 않는다는 점에 유의하세요. 기본 이미지 저장소를 사용하는 경우 출처 증명은 레지스트리에 직접 푸시한 이미지에만 유지됩니다. 또는 containerd 이미지 저장소를 사용하도록 전환할 수 있습니다.

자세한 내용은 [여기](../../../../build/metadata/attestations/sbom.md)를 참고하세요.

### 빌드에 노출할 시크릿(--secret) {#secret}

```text
--secret=[type=TYPE[,KEY=VALUE]
```

시크릿(인증 자격 증명, 토큰)을 빌드에 노출합니다. 시크릿은 [Dockerfile](../../../dockerfile.md#run---mounttypesecret)에서 `RUN --mount=type=secret` 마운트를 사용하여 빌드에 마운트할 수 있습니다. 빌드 시크릿 사용 방법에 대한 자세한 내용은 [빌드 시크릿](../../../../build/building/secrets.md)을 참고하세요.

지원되는 유형은 다음과 같습니다.

- [`type=file`](#typefile)
- [`type=env`](#typeenv)

`type`이 설정되지 않으면 Buildx는 자동으로 감지하려고 시도합니다. `id`와 같은 키를 가진 환경 변수가 설정되어 있으면 Buildx는 `type=env`를 사용하고 변수 값이 시크릿이 됩니다. 그러한 환경 변수가 설정되어 있지 않고 `type`도 설정되지 않은 경우, Buildx는 `type=file`로 대체합니다.

#### `type=file`

파일에서 빌드 시크릿을 가져옵니다.

##### `type=file` 개요

```console
$ docker buildx build --secret [type=file,]id=<ID>[,src=<FILEPATH>] .
```

##### `type=file` 속성

| 키 | 설명 | 기본값 |
| --------------- | ----------------------------------------------------------------------------------------------------- | -------------------------- |
| `id` | 시크릿의 ID. | 해당 없음(이 키는 필수) |
| `src`, `source` | 시크릿 값을 담은 파일의 경로(절대 경로 또는 현재 작업 디렉터리에 대한 상대 경로). | 설정하지 않으면 `id`. |

###### `type=file` 사용법

다음 예제에서는 `aws`(ID)와 일치하는 환경 변수가 설정되어 있지 않으므로 `type=file`이 자동으로 감지됩니다.

```console
$ docker buildx build --secret id=aws,src=$HOME/.aws/credentials .
```

```dockerfile
# syntax=docker/dockerfile:1
FROM python:3
RUN pip install awscli
RUN --mount=type=secret,id=aws,target=/root/.aws/credentials \
  aws s3 cp s3://... ...
```

#### `type=env`

환경 변수에서 빌드 시크릿을 가져옵니다.

##### `type=env` 개요

```console
$ docker buildx build --secret [type=env,]id=<ID>[,env=<VARIABLE>] .
```

##### `type=env` 속성

| 키 | 설명 | 기본값 |
| ---------------------- | ----------------------------------------------- | -------------------------- |
| `id` | 시크릿의 ID. | 해당 없음(이 키는 필수) |
| `env`, `src`, `source` | 시크릿을 가져올 환경 변수. | 설정하지 않으면 `id`. |

##### `type=env` 사용법

다음 예제에서는 `id`와 일치하는 환경 변수가 설정되어 있으므로 `type=env`가 자동으로 감지됩니다.

```console
$ SECRET_TOKEN=token docker buildx build --secret id=SECRET_TOKEN .
```

```dockerfile
# syntax=docker/dockerfile:1
FROM node:alpine
RUN --mount=type=bind,target=. \
  --mount=type=secret,id=SECRET_TOKEN,env=SECRET_TOKEN \
  yarn run test
```

다음 예제에서는 빌드 인수 `SECRET_TOKEN`이 환경 변수 `API_KEY`의 값을 담도록 설정됩니다.

```console
$ API_KEY=token docker buildx build --secret id=SECRET_TOKEN,env=API_KEY .
```

`src` 또는 `source`로 환경 변수의 이름을 지정할 수도 있습니다.

```console
$ API_KEY=token docker buildx build --secret type=env,id=SECRET_TOKEN,src=API_KEY .
```

!!! note "Note"

    `src` 또는 `source`로 환경 변수 이름을 지정할 때는 `type=env`를 명시적으로 설정해야 합니다. 그렇지 않으면 Buildx는 시크릿이 `type=file`이라고 가정하고 `src` 또는 `source`의 이름을 가진 파일(이 경우 `docker buildx build` 명령이 실행된 위치를 기준으로 `API_KEY`라는 파일)을 찾습니다.

### 빌드 컨테이너의 공유 메모리 크기(--shm-size) {#shm-size}

`RUN` 지시어를 사용할 때 빌드 컨테이너에 할당되는 공유 메모리의 크기를 설정합니다.

형식은 `<number><unit>`입니다. `number`는 `0`보다 커야 합니다. 단위는 선택 사항이며 `b`(바이트), `k`(킬로바이트), `m`(메가바이트), `g`(기가바이트)일 수 있습니다. 단위를 생략하면 시스템은 바이트를 사용합니다.

!!! note "Note"

    대부분의 경우 빌더가 적절한 구성을 자동으로 결정하게 하는 것을 권장합니다. 수동 조정은 복잡한 빌드 시나리오에 특정 성능 튜닝이 필요한 경우에만 고려해야 합니다.

### 빌드에 노출할 SSH 에이전트 소켓 또는 키(--ssh) {#ssh}

```text
--ssh=default|<id>[=<socket>|<key>[,<key>]]
```

Dockerfile의 일부 명령에 특정 SSH 인증이 필요한 경우(예: 비공개 저장소 클론) 유용할 수 있습니다.

`--ssh`는 SSH 에이전트 소켓 또는 키를 빌드에 노출하며, [`RUN --mount=type=ssh` 마운트](../../../dockerfile.md#run---mounttypessh)와 함께 사용할 수 있습니다.

SSH 에이전트 소켓을 사용하여 Gitlab에 접근하는 예제는 다음과 같습니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM alpine
RUN apk add --no-cache openssh-client
RUN mkdir -p -m 0700 ~/.ssh && ssh-keyscan gitlab.com >> ~/.ssh/known_hosts
RUN --mount=type=ssh ssh -q -T git@gitlab.com 2>&1 | tee /hello
# "Welcome to GitLab, @GITLAB_USERNAME_ASSOCIATED_WITH_SSHKEY" should be printed here
# with the type of build progress is defined as `plain`.
```

```console
$ eval $(ssh-agent)
$ ssh-add ~/.ssh/id_rsa
(Input your passphrase here)
$ docker buildx build --ssh default=$SSH_AUTH_SOCK .
```

### 이미지에 태그 지정(-t, --tag) {#tag}

```console
$ docker buildx build -t docker/apache:2.0 .
```

이 예제는 이전 예제와 같은 방식으로 빌드하지만, 이어서 결과 이미지에 태그를 지정합니다. 저장소 이름은 `docker/apache`이고 태그는 `2.0`입니다.

[유효한 태그에 대해 더 알아보기](../image/tag.md).

이미지에 여러 태그를 적용할 수 있습니다. 예를 들어 새로 빌드한 이미지에 `latest` 태그를 적용하고, 특정 버전을 참조하는 다른 태그를 추가할 수 있습니다.

예를 들어 이미지에 `docker/fedora-jboss:latest`와 `docker/fedora-jboss:v2.1` 태그를 모두 지정하려면 다음과 같이 합니다.

```console
$ docker buildx build -t docker/fedora-jboss:latest -t docker/fedora-jboss:v2.1 .
```

### 대상 빌드 스테이지 지정(--target) {#target}

여러 빌드 스테이지가 있는 Dockerfile을 빌드할 때 `--target` 옵션을 사용하면 중간 빌드 스테이지를 이름으로 지정하여 결과 이미지의 최종 스테이지로 삼을 수 있습니다. 빌더는 대상 스테이지 이후의 명령을 건너뜁니다.

```dockerfile
FROM debian AS build-env
# ...

FROM alpine AS production-env
# ...
```

```console
$ docker buildx build -t mybuildimage --target build-env .
```

### ulimit 설정(--ulimit) {#ulimit}

`--ulimit`은 `RUN` 명령어를 사용할 때 빌드 컨테이너의 기본 ulimit을 재정의하며, `<type>=<soft limit>[:<hard limit>]`과 같이 소프트 제한과 하드 제한으로 지정합니다. 예를 들면 다음과 같습니다.

```console
$ docker buildx build --ulimit nofile=1024:1024 .
```

!!! note "Note"

    `hard limit`을 제공하지 않으면 두 값 모두에 `soft limit`이 사용됩니다. `ulimits`가 설정되지 않으면 데몬에 설정된 기본 `ulimits`에서 상속됩니다.

!!! note "Note"

    대부분의 경우 빌더가 적절한 구성을 자동으로 결정하게 하는 것을 권장합니다. 수동 조정은 복잡한 빌드 시나리오에 특정 성능 튜닝이 필요한 경우에만 고려해야 합니다.

### 빌드 컨테이너의 CPU 및 메모리 제한 설정(--resource) {#resource}

`--resource` 플래그는 빌드 중 `RUN` 명령어를 실행하는 컨테이너가 사용할 수 있는 리소스를 제한합니다. 반복해서 지정할 수 있으며 `key=value` 쌍을 받습니다. 여기서 `key`는 다음 중 하나입니다.

| 키 | 설명 |
|:--------------|:-----------------------------------------------------------------------------|
| `memory` | 메모리 제한(형식: `<number><unit>`, 예: `512m`, `2g`). |
| `memory-swap` | 메모리와 스왑을 합한 총 제한. 무제한 스왑을 허용하려면 `-1`로 설정합니다. |
| `cpu-shares` | CPU 공유(상대 가중치). |
| `cpu-period` | CPU CFS(Completely Fair Scheduler) 주기의 길이(마이크로초). |
| `cpu-quota` | 각 `cpu-period` 내의 CPU CFS 할당량(마이크로초). |
| `cpuset-cpus` | 실행을 허용할 CPU(`0-3`, `0,1`). |
| `cpuset-mems` | 실행을 허용할 메모리 노드(MEM)(`0-3`, `0,1`). |

```console
$ docker buildx build --resource memory=2g --resource cpu-quota=50000 --resource cpu-period=100000 .
```

이 값들은 레거시 `docker build` API의 cgroup 리소스 제한에 대응하며 개별 빌드 단계에만 적용됩니다. 빌드 캐시 키에는 영향을 주지 않습니다.

!!! note "Note"

    이러한 제한에는 단계별 리소스 제한(`exec.meta.linux.resources` 기능)을 지원하는 BuildKit 데몬이 필요하며, Linux에서만 적용됩니다.

!!! note "Note"

    BuildKit은 빌드 단계를 병렬로 실행할 수 있으므로, 이러한 제한은 빌드 전체가 아니라 각 단계에 개별적으로 적용됩니다. 같은 단계가 서로 다른 제한으로 요청되면 가장 완화된 제한이 사용됩니다.

!!! note "Note"

    대부분의 경우 빌더가 적절한 구성을 자동으로 결정하게 하는 것을 권장합니다. 수동 조정은 복잡한 빌드 시나리오에 특정 성능 튜닝이 필요한 경우에만 고려해야 합니다.
