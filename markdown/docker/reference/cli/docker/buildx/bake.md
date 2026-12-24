<!-- 원문: https://docs.docker.com/reference/cli/docker/buildx/bake/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker buildx bake

| 설명 | 파일에서 빌드 |
| - | - |
| **사용법** | `docker buildx bake [OPTIONS] [TARGET...]` |
| **별칭** | `docker buildx f` |

## 설명

Bake는 상위 수준의 빌드 명령입니다. 지정된 각 대상은 빌드의 일부로 병렬로 실행됩니다.

bake 파일 작성에 대한 소개는 [Bake를 사용한 상위 수준 빌드 옵션](../../../../build/bake/index.md) 가이드를 읽어 보세요.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`--allow`](#allow) |  | 빌드가 지정된 리소스에 접근하도록 허용 |
| [`--call`](#call) | `build` | 빌드를 평가하는 메서드 설정(`check`, `outline`, `targets`) |
| [`--check`](#check) |  | `--call=check`의 단축 옵션 |
| [`-f, --file`](#file) |  | 빌드 정의 파일 |
| [`-j, --jobs`](#jobs) | `fail-fast` | 대상 실행 동작 설정(형식: `N` 또는 `mode[,parallel=N]`) |
| [`--list`](#list) |  | 대상 또는 변수 나열 |
| [`--load`](#load) |  | `--set=*.output=type=docker`의 단축 옵션. 조건부 |
| [`--metadata-file`](#metadata-file) |  | 빌드 결과 메타데이터를 파일에 쓰기 |
| [`--no-cache`](#no-cache) |  | 이미지를 빌드할 때 캐시를 사용하지 않음 |
| `--policy` |  | 전역 정책 평가 옵션(형식: `[disabled=true\|false][,strict=true\|false][,log-level=level]`) |
| [`--print`](#print) |  | 빌드하지 않고 옵션 출력 |
| [`--progress`](#progress) | `auto` | 진행 상황 출력의 유형 설정(`auto`, `none`,  `plain`, `quiet`, `rawjson`, `tty`). 컨테이너 출력을 표시하려면 plain 사용 |
| [`--provenance`](#provenance) |  | `--set=*.attest=type=provenance`의 단축 옵션 |
| [`--pull`](#pull) |  | 항상 참조된 모든 이미지의 풀 시도 |
| [`--push`](#push) |  | `--set=*.output=type=registry`의 단축 옵션. 조건부 |
| [`--sbom`](#sbom) |  | `--set=*.attest=type=sbom`의 단축 옵션 |
| [`--set`](#set) |  | 대상 값 재정의(예: `targetpattern.key=value`) |
| `--var` |  | 변수 값 설정(예: `name=value`) |

## 예제

### 추가 특권 권한 허용(--allow) {#allow}

```text
--allow=ENTITLEMENT[=VALUE]
```

권한(entitlement)은 특권 작업에 대해 통제된 접근을 제공하도록 설계되었습니다. 기본적으로 Buildx와 BuildKit은 의도하지 않은 부작용이나 보안 위험으로부터 사용자와 시스템을 보호하기 위해 제한된 권한으로 작동합니다. `--allow` 플래그는 추가 권한에 대한 접근을 명시적으로 부여하여, 빌드 또는 bake 작업에 상승된 권한이 필요한 시점을 분명하게 보여 줍니다.

BuildKit의 `network.host` 및 `security.insecure` 권한([`docker buildx build --allow`](build.md#allow) 참고) 외에도, Bake는 파일 시스템 접근을 세밀하게 제어할 수 있는 파일 시스템 권한을 지원합니다. 이는 기본 작업 디렉터리 외부의 파일에 접근해야 하는 빌드로 작업할 때 특히 유용합니다.

Bake는 다음과 같은 파일 시스템 권한을 지원합니다.

- `--allow fs=<path|*>` - 작업 디렉터리 외부의 파일에 대한 읽기 및 쓰기
    접근을 부여합니다.
- `--allow fs.read=<path|*>` - 작업 디렉터리 외부의 파일에 대한 읽기
    접근을 부여합니다.
- `--allow fs.write=<path|*>` - 작업 디렉터리 외부의 파일에 대한 쓰기
    접근을 부여합니다.

`fs` 권한은 파일 시스템에 있는 디렉터리의 경로 값(상대 또는 절대)을 받습니다. 또는 와일드카드(`*`)를 전달하여 Bake가 전체 파일 시스템에 접근하도록 허용할 수 있습니다.

Bake는 `mode=delete`가 설정되었을 때 로컬 출력이 오래된 파일을 삭제할 수 있는 권한을 부여하는 `--allow=buildx.local.delete`도 지원합니다.

### 예: fs.read

다음과 같은 Bake 구성에서 Bake는 Bake 파일을 기준으로 상위 디렉터리에 접근해야 합니다.

```hcl
target "app" {
  context = "../src"
}
```

`docker buildx bake app`이 `docker-bake.hcl` 파일과 같은 디렉터리에서 실행된다고 가정하면, Bake가 `../src` 디렉터리에서 읽을 수 있도록 명시적으로 허용해야 합니다. 이 경우 다음 호출이 모두 작동합니다.

```console
$ docker buildx bake --allow fs.read=* app
$ docker buildx bake --allow fs.read=../src app
$ docker buildx bake --allow fs=* app
```

### 예: fs.write

다음 `docker-bake.hcl` 파일은 `/tmp` 디렉터리에 대한 쓰기 접근이 필요합니다.

```hcl
target "app" {
  output = "/tmp"
}
```

`docker buildx bake app`이 `/tmp` 디렉터리 외부에서 실행된다고 가정하면, 경로를 지정하거나 와일드카드를 사용하여 `fs.write` 권한을 허용해야 합니다.

```console
$ docker buildx bake --allow fs=/tmp app
$ docker buildx bake --allow fs.write=/tmp app
$ docker buildx bake --allow fs.write=* app
```

### 구성된 빌더 인스턴스 재정의(--builder) {#builder}

[`buildx --builder`](index.md#builder)와 같습니다.

### 프런트엔드 메서드 호출(--call) {#call}

[`build --call`](build.md#call)과 같습니다.

#### Call: check(--check) {#check}

[`build --check`](build.md#check)와 같습니다.

### 대상 실행 동작 구성(--jobs, -j) {#jobs}

```text
--jobs=N
--jobs=[mode,]parallel=N
--jobs=mode
```

`--jobs` 플래그(단축형 `-j`)는 대상 동시성, 출력 동기화, 그리고 Bake가 대상 실패를 처리하는 방식을 제어합니다. `parallel=N`의 단축형인 정수 또는 쉼표로 구분된 모드 및 병렬 옵션을 받습니다. 예를 들어 `-j=2`는 `--jobs=parallel=2`와 동등하며, `--jobs=defer-error,parallel=2`는 모드와 동시성 제한을 결합합니다. 모드는 `mode=defer-error`로 쓸 수도 있습니다.

기본 모드는 `fail-fast`로, 대상이 실패하면 빌드를 중지하고 아직 실행 중인 대상을 취소합니다. 성공한 대상이 이미 작성한 출력은 제거되지 않습니다.

`defer-output` 모드는 참여하는 모든 대상이 빌드 결과를 성공적으로 평가할 때까지 어떤 대상도 출력 내보내기를 시작하지 않고 기다립니다. 여러 대상이 서로 관련된 아티팩트를 생성하고, 빌드가 실패하면 그 출력을 보류하려는 경우에 유용합니다. 내보내기는 트랜잭션 방식이 아닙니다. 내보내기가 실패하면 여전히 부분적인 출력이 남을 수 있으며, 완료된 내보내기는 롤백되지 않습니다.

멀티 노드 대상의 경우 `defer-output`은 각 대상의 BuildKit solve와 내보내기 경계에 적용됩니다. 노드별 solve가 완료된 후 Buildx가 수행하는 매니페스트 목록 병합이나 레지스트리 푸시는 이 동기화 장벽에 포함되지 않습니다.

`defer-error` 모드에서는 다른 대상이 실패한 후에도 독립적인 대상이 계속 실행될 수 있습니다. 가능한 모든 대상이 완료된 후 Bake는 여전히 오류를 반환하지만, 성공한 대상은 작업을 마치고 출력을 작성할 수 있습니다. 실패한 대상에 의존하는 대상은 성공적으로 완료될 수 없습니다. `--metadata-file`이 설정되어 있으면 Bake는 다른 대상이 실패하더라도 성공한 대상의 메타데이터를 작성합니다.

```console
$ docker buildx bake --jobs=defer-output # wait for all build results before exporting
$ docker buildx bake --jobs=defer-error  # let independent targets finish before returning an error
```

`parallel` 옵션은 동시에 실행되는 Bake 대상의 수를 제한합니다. 음이 아닌 정수가 필요합니다. 생략하거나 `0`으로 설정하면 Bake는 대상 동시성 제한을 적용하지 않습니다. 이 옵션은 대상 스케줄링을 제어하며, 대상 내 빌드 단계에 대한 BuildKit의 내부 병렬 처리는 제어하지 않습니다. 모드와 제한은 같은 플래그 값에 지정하세요. `--jobs`를 반복하면 이전 값이 대체됩니다.

```console
$ docker buildx bake -j=2                          # run at most two targets at the same time
$ docker buildx bake --jobs=parallel=1             # run targets sequentially
$ docker buildx bake --jobs=defer-error,parallel=2 # limit concurrency and let independent targets finish after a failure
```

`defer-output`을 사용하면 어떤 대상이든 완료되기 전에 참여하는 모든 대상이 출력 경계에 도달할 수 있어야 합니다. 따라서 참여하는 대상의 수보다 작은 0이 아닌 jobs 제한은 거부됩니다. 연결된 대상이 있는 경우에도 해당 solve가 함께 활성화되어 있어야 할 수 있으므로 같은 제한이 적용됩니다. 이 수에는 `target:` 컨텍스트를 통해 참조되는 암시적 대상이 포함됩니다.

### 빌드 정의 파일 지정(-f, --file) {#file}

`-f` / `--file` 옵션을 사용하여 사용할 빌드 정의 파일을 지정합니다. 파일은 HCL, JSON 또는 Compose 파일일 수 있습니다. 여러 파일을 지정하면 모두 읽어 빌드 구성을 결합합니다.

또는 환경 변수 `BUILDX_BAKE_FILE`을 사용하여 사용할 빌드 정의를 지정할 수 있습니다. 이는 `-f` / `--file`과 함께 사용할 수 없으며, 둘 다 지정하면 환경 변수는 무시됩니다. 시스템의 경로 구분자(일반적으로 Windows에서는 `;`, 다른 곳에서는 `:`)로 구분하여 여러 정의를 지정할 수 있으며, 구분자는 `BUILDX_BAKE_PATH_SEPARATOR`로 변경할 수 있습니다.

기본적으로 Bake 파일의 로컬 디렉터리 빌드 컨텍스트는 현재 작업 디렉터리를 기준으로 해석됩니다. 각 경로를 정의하는 Bake 파일을 기준으로 로컬 디렉터리 빌드 컨텍스트를 해석하도록 선택하려면 `BUILDX_BAKE_FILE_RELATIVE_PATHS=1`을 설정하세요. Compose 파일은 첫 번째 Compose 파일의 디렉터리를 기준으로 사용하며, 이는 Compose 프로젝트 디렉터리의 의미 체계와 일치합니다. 현재 작업 디렉터리를 기준으로 유지해야 하는 경로에는 `cwd://` 접두사를 사용하세요.

빌드할 대상의 이름을 전달하여 특정 대상만 빌드할 수 있습니다. 다음 예는 `docker-bake.dev.hcl` 파일에 정의된 `db`와 `webapp-release` 대상을 빌드합니다.

```hcl
# docker-bake.dev.hcl
group "default" {
  targets = ["db", "webapp-dev"]
}

target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp"]
}

target "webapp-release" {
  inherits = ["webapp-dev"]
  platforms = ["linux/amd64", "linux/arm64"]
}

target "db" {
  dockerfile = "Dockerfile.db"
  tags = ["docker.io/username/db"]
}
```

```console
$ docker buildx bake -f docker-bake.dev.hcl db webapp-release
```

자세한 내용은 [Bake 파일 레퍼런스](../../../../build/bake/reference.md)를 참고하세요.

### 대상 및 변수 나열(--list) {#list}

`--list` 플래그는 Bake 구성에서 사용할 수 있는 모든 대상 또는 변수를 설명(Bake 파일에서 `description` 속성을 사용하여 설정한 경우)과 함께 표시합니다.

모든 대상을 나열하려면 다음과 같이 합니다.

```console title="List targets"
$ docker buildx bake --list=targets
TARGET              DESCRIPTION
binaries
default             binaries
update-docs
validate
validate-golangci   Validate .golangci.yml schema (does not run Go linter)
```

변수를 나열하려면 다음과 같이 합니다.

```console
$ docker buildx bake --list=variables
VARIABLE      TYPE      VALUE                DESCRIPTION
REGISTRY      string    docker.io/username   Registry and namespace
IMAGE_NAME    string    my-app               Image name
GO_VERSION              <null>
DEBUG         bool      false                Add debug symbols
```

Bake 파일에서 `type` 속성을 사용하여 설정한 경우 변수 타입이 표시됩니다.

`--list=variables` 옵션은 Bake 파일에 정의된 변수를 설명 및 기본값과 함께 표시합니다.

### 예: 설명과 함께 변수 나열

```hcl
variable "GO_VERSION" {
  default     = "1.22"
  description = "Go version used for building the application"
}
```

```console
$ docker buildx bake --list=variables

NAME          DESCRIPTION                                      DEFAULT
GO_VERSION    Go version used for building the application     1.22
```

기본적으로 `docker buildx bake --list`의 출력은 표 형식으로 표시됩니다. 또는 긴 형식의 CSV 구문을 사용하고 `format` 어트리뷰트를 지정하여 목록을 JSON으로 출력할 수 있습니다.

```console
$ docker buildx bake --list=type=targets,format=json
```

### Docker로 이미지 로드(--load) {#load}

`--load` 플래그는 `docker` 유형의 이미지 내보내기를 추가하는 편의 단축 옵션입니다.

```console
--load   ≈   --set=*.output=type=docker
```

그러나 동작은 조건에 따라 달라집니다.

- 빌드 정의에 출력이 정의되어 있지 않으면 `--load`는
    `type=docker`를 추가합니다.
- 빌드 정의의 출력이 `docker`, `image`, `registry`, `oci`이면
    `--load`는 `type=docker` 내보내기가 아직 없는 경우 이를 추가합니다.
- 빌드 정의에 `local` 또는 `tar` 출력이 포함되어 있으면
    `--load`는 아무 작업도 하지 않습니다. 이러한 출력을 재정의하지 않습니다.

예를 들어 다음 bake 파일을 사용한다고 가정합니다.

```hcl
target "default" {
  output = ["type=tar,dest=hi.tar"]
}
```

`--load`를 사용하면 다음과 같습니다.

```console
$ docker buildx bake --load --print
...
"output": [
  {
    "dest": "hi.tar"
    "type": "tar",
   }
]
```

`tar` 출력은 변경되지 않습니다.

### 빌드 결과 메타데이터를 파일에 쓰기(--metadata-file) {#metadata-file}

[`buildx build --metadata-file`](build.md#metadata-file)과 비슷하지만, 다음과 같이 각 대상에 대한 결과의 맵을 작성합니다.

```hcl
# docker-bake.hcl
group "default" {
  targets = ["db", "webapp-dev"]
}

target "db" {
  dockerfile = "Dockerfile.db"
  tags = ["docker.io/username/db"]
}

target "webapp-dev" {
  dockerfile = "Dockerfile.webapp"
  tags = ["docker.io/username/webapp"]
}
```

```console
$ docker buildx bake --load --metadata-file metadata.json .
$ cat metadata.json
```

```json
{
  "buildx.build.warnings": {},
  "db": {
    "buildx.build.provenance": {},
    "buildx.build.ref": "mybuilder/mybuilder0/0fjb6ubs52xx3vygf6fgdl611",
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
  },
  "webapp-dev": {
    "buildx.build.provenance": {},
    "buildx.build.ref": "mybuilder/mybuilder0/kamngmcgyzebqxwu98b4lfv3n",
    "containerimage.config.digest": "sha256:9651cc2b3c508f697c9c43b67b64c8359c2865c019e680aac1c11f4b875b67e0",
    "containerimage.descriptor": {
      "annotations": {
        "config.digest": "sha256:9651cc2b3c508f697c9c43b67b64c8359c2865c019e680aac1c11f4b875b67e0",
        "org.opencontainers.image.created": "2022-02-08T21:28:15Z"
      },
      "digest": "sha256:6d9ac9237a84afe1516540f40a0fafdc86859b2141954b4d643af7066d598b74",
      "mediaType": "application/vnd.oci.image.manifest.v1+json",
      "size": 506
    },
    "containerimage.digest": "sha256:6d9ac9237a84afe1516540f40a0fafdc86859b2141954b4d643af7066d598b74"
  }
}
```

!!! note "Note"

    빌드 기록 [출처](../../../../build/metadata/attestations/slsa-provenance.md#provenance-attestation-example)(`buildx.build.provenance`)에는 기본적으로 최소한의 출처(provenance)가 포함됩니다. 이 동작을 사용자 지정하려면 `BUILDX_METADATA_PROVENANCE` 환경 변수를 설정하세요.

    * `min`은 최소 출처를 설정합니다(기본값).
    * `max`는 전체 출처를 설정합니다.
    * `disabled`, `false`, `0`은 출처를 설정하지 않습니다.

!!! note "Note"

    빌드 경고(`buildx.build.warnings`)는 기본적으로 포함되지 않습니다. 포함하려면 `BUILDX_METADATA_WARNINGS` 환경 변수를 `1` 또는 `true`로 설정하세요.

### 이미지를 빌드할 때 캐시를 사용하지 않기(--no-cache) {#no-cache}

`build --no-cache`와 같습니다. 이미지를 빌드할 때 캐시를 사용하지 않습니다.

### 빌드하지 않고 옵션 출력(--print) {#print}

빌드를 시작하지 않고, 빌드하려는 대상의 결과 옵션을 JSON 형식으로 출력합니다.

```console
$ docker buildx bake -f docker-bake.hcl --print db
{
  "group": {
    "default": {
      "targets": [
        "db"
      ]
    }
  },
  "target": {
    "db": {
      "context": "./",
      "dockerfile": "Dockerfile",
      "tags": [
        "docker.io/tiborvass/db"
      ]
    }
  }
}
```

### 진행 상황 출력의 유형 설정(--progress) {#progress}

[`build --progress`](build.md#progress)와 같습니다.

### 출처 증명 생성(--provenance) {#provenance}

[`build --provenance`](build.md#provenance)와 같습니다.

### 항상 이미지의 최신 버전 풀 시도(--pull) {#pull}

`build --pull`과 같습니다.

### 레지스트리로 이미지 푸시(--push) {#push}

`--push` 플래그는 `--load`와 같은 논리를 따릅니다.

- 출력이 정의되어 있지 않으면 `type=image,push=true` 내보내기를 추가합니다.
- 기존 `image` 출력에는 `push=true`를 설정합니다.
- 출력이 `local` 또는 `tar`로 설정되어 있으면 재정의하지 않습니다.

### SBOM 증명 생성(--sbom) {#sbom}

[`build --sbom`](build.md#sbom)과 같습니다.

### 명령줄에서 대상 구성 재정의(--set) {#set}

```text
--set targetpattern.key[.subkey]=value
```

명령줄에서 대상 구성을 재정의합니다. 패턴 일치 구문은 <https://golang.org/pkg/path/#Match>에 정의되어 있습니다.

```console
$ docker buildx bake --set target.arg.mybuildarg=value
$ docker buildx bake --set target.platform=linux/arm64
$ docker buildx bake --set foo*.arg.mybuildarg=value    # overrides build arg for all targets starting with 'foo'
$ docker buildx bake --set *.platform=linux/arm64       # overrides platforms for all targets
$ docker buildx bake --set foo*.no-cache                # bypass caching only for targets starting with 'foo'
$ docker buildx bake --set target.platform+=linux/arm64 # appends 'linux/arm64' to the platform list
$ docker buildx bake --set target.contexts.bar=../bar   # overrides 'bar' named context
$ docker buildx bake --set target.resource.memory=2g    # overrides memory resource limit
$ docker buildx bake --set target.secret.aws=env=AWS    # overrides source for an existing secret
$ docker buildx bake --set target.tag=                  # clears all tag values
```

!!! note "Note"

    `--set`은 반복할 수 있는 플래그입니다. `tag`와 같은 배열 필드의 경우 `--set`을 반복하여 여러 값을 제공하거나, `+=` 연산자를 사용하여 대체하지 않고 추가할 수 있습니다. `--set target.tag=[a,b]`와 같은 배열 리터럴 구문은 지원되지 않습니다. 배열 필드의 경우, 추가 방식이 아닌 할당에서 빈 값을 사용하면 Bake 정의와 앞선 `--set` 플래그의 값이 지워집니다. 이후의 할당이나 추가는 지워진 배열에 값을 더합니다.

다음 필드를 재정의할 수 있습니다.

* `annotation`
* `attest`
* `arg.<name>`
* `cache-from`
* `cache-to`
* `call`
* `context`
* `contexts.<name>`
* `dockerfile`
* `entitlement`
* `extra-host.<hostname>`
* `label.<name>`
* `load`
* `no-cache`
* `no-cache-filter`
* `network`
* `output`
* `platform`
* `policy`
* `pull`
* `push`
* `resource.<field>`
* `secret`
* `secret.<id>`
* `shm-size`
* `ssh`
* `tag`
* `target`
* `ulimit`

다음 필드에는 `+=` 연산자를 사용하여 추가할 수 있습니다.

* `annotation`¹
* `attest`¹
* `cache-from`
* `cache-to`
* `entitlement`¹
* `no-cache-filter`
* `output`
* `platform`
* `policy`
* `secret`
* `ssh`
* `tag`
* `ulimit`

!!! note "Note"

    ¹ 이 필드들은 이미 기본적으로 추가 방식으로 동작합니다.

재정의 키는 단수형 이름을 사용합니다. 기존의 복수형 Bake 필드 이름과 과거의 `--set` 표기는 별칭으로 계속 지원됩니다.

| 별칭          | 표준 키 |
|----------------|---------------|
| `annotations`  | `annotation`  |
| `args`         | `arg`         |
| `entitlements` | `entitlement` |
| `extra-hosts`  | `extra-host`  |
| `labels`       | `label`       |
| `platforms`    | `platform`    |
| `resources`    | `resource`    |
| `secrets`      | `secret`      |
| `tags`         | `tag`         |
| `ulimits`      | `ulimit`      |

별칭은 재정의가 적용되기 전에 정규화되므로, 반복된 `--set` 옵션에서 표준 키와 섞어 쓸 수 있습니다. `context`와 `contexts`는 별칭이 아닙니다. `context`는 빌드 컨텍스트를 설정하고, `contexts.<name>`은 명명된 컨텍스트를 설정합니다. `secret.<id>`도 별도의 의미를 가지며, 대상에서 이미 선언한 시크릿의 소스를 변경합니다. 복수형 별칭은 이 형식을 지원하지 않으므로 `secrets.<id>`는 유효하지 않습니다.

#### 조합 가능한 어트리뷰트의 인라인 값

`ssh`, `secret`, `output`, `cache-to`, `cache-from`, `attest`, `annotation`과 같은 조합 가능한 필드는 Bake 파일에서 객체 값의 목록을 받습니다. `--set`으로 이러한 필드를 재정의할 때는 HCL 객체 형식이 아니라 해당 빌드 플래그와 같은 인라인 문자열 구문을 사용하여 각 값을 제공하세요. 재정의는 목록 전체를 대체하거나 목록에 추가하며, 하위 키로 개별 객체 필드를 지정하지 않습니다.

`arg`, `contexts`, `extra-host`, `label`, `resource`, `secret`만 항목을 지정하는 하위 키를 지원합니다. 예를 들어 빌드 인수 하나를 재정의하려면 `--set target.arg.MYARG=value`를 사용합니다. 위에서 설명한 것처럼 `secret.<id>`는 객체 필드가 아니라 기존 시크릿의 소스를 변경합니다.

예를 들어 대상의 SSH 에이전트 소켓 또는 키를 설정하려면 [`build --ssh`](build.md#ssh)에서 허용하는 것과 같은 `id=path` 형식을 사용하세요.

```console
$ docker buildx bake --set "*.ssh=default=$HOME/.ssh/id_ed25519"
```

같은 `id`에 여러 경로를 노출하려면 두 번째 부분에서 쉼표로 구분하세요.

```console
$ docker buildx bake --set "*.ssh=default=$HOME/.ssh/id_ed25519,$HOME/.ssh/id_rsa"
```

buildx가 값을 보기 전에 셸이 `$HOME`을 확장합니다. 이와 동등한 Bake 파일 정의에서는 [`homedir`](../../../../build/bake/stdlib.md#homedir) HCL 함수를 사용합니다.

```hcl
target "default" {
  ssh = [{ id = "default", paths = ["${homedir()}/.ssh/id_ed25519", "${homedir()}/.ssh/id_rsa"] }]
}
```
