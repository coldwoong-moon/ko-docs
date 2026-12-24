<!-- 원문: https://docs.docker.com/build/exporters/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 익스포터 개요

익스포터는 빌드 결과를 지정한 출력 유형으로 저장합니다. 사용할 익스포터는 [`--output` CLI 옵션](https://docs.docker.com/reference/cli/docker/buildx/build/#output)으로 지정합니다. Buildx는 다음 익스포터를 지원합니다.

- `image`: 빌드 결과를 컨테이너 이미지로 내보냅니다.
- `registry`: 빌드 결과를 컨테이너 이미지로 내보내고 지정한 레지스트리로 푸시합니다.
- `local`: 빌드 루트 파일 시스템을 로컬 디렉터리로 내보냅니다.
- `tar`: 빌드 루트 파일 시스템을 로컬 타르볼로 묶습니다.
- `oci`: 빌드 결과를 [OCI 이미지 레이아웃](https://github.com/opencontainers/image-spec/blob/v1.0.1/image-layout.md) 형식으로 로컬 파일 시스템에 내보냅니다.
- `docker`: 빌드 결과를 [Docker 이미지 명세 v1.2.0](https://github.com/moby/moby/blob/v25.0.0/image/spec/v1.2.md) 형식으로 로컬 파일 시스템에 내보냅니다.
- `cacheonly`: 빌드 출력을 내보내지 않지만 빌드를 실행하고 캐시를 만듭니다.

## 익스포터 사용하기

익스포터를 지정하려면 다음 명령 문법을 사용합니다.

```console
$ docker buildx build --tag <registry>/<image> \
  --output type=<TYPE> .
```

가장 일반적인 사용 사례에서는 사용할 익스포터를 명시적으로 지정할 필요가 없습니다. 출력을 사용자 지정하거나 디스크에 저장하려는 경우에만 익스포터를 지정하면 됩니다. `--load`와 `--push` 옵션을 사용하면 Buildx가 사용할 익스포터 설정을 추론합니다.

예를 들어 `--push` 옵션을 `--tag`와 함께 사용하면 Buildx는 자동으로 `image` 익스포터를 사용하고 지정한 레지스트리로 결과를 푸시하도록 익스포터를 구성합니다.

BuildKit이 제공하는 다양한 익스포터의 유연성을 모두 활용하려면 익스포터 옵션을 구성할 수 있는 `--output` 플래그를 사용합니다.

## 사용 사례

각 익스포터 유형은 서로 다른 사용 사례를 위해 설계되었습니다. 다음 절에서는 몇 가지 일반적인 시나리오와 익스포터를 사용해 필요한 출력을 생성하는 방법을 설명합니다.

### 이미지 저장소에 로드하기

Buildx는 이미지 저장소에 로드할 수 있는 컨테이너 이미지를 빌드하는 데 자주 사용됩니다. 이때 `docker` 익스포터를 사용합니다. 다음 예는 `--output` 옵션으로 `docker` 익스포터를 사용해 이미지를 빌드하고 그 이미지를 로컬 이미지 저장소에 로드하는 방법을 보여 줍니다.

```console
$ docker buildx build \
  --output type=docker,name=<registry>/<image> .
```

`--tag`와 `--load` 옵션을 제공하면 Buildx CLI가 자동으로 `docker` 익스포터를 사용하고 이미지 저장소에 로드합니다.

```console
$ docker buildx build --tag <registry>/<image> --load .
```

`docker` 드라이버를 사용해 빌드한 이미지는 로컬 이미지 저장소에 자동으로 로드됩니다.

이미지 저장소에 로드된 이미지는 빌드가 끝나는 즉시 `docker run`에서 사용할 수 있으며, `docker images` 명령을 실행하면 이미지 목록에 표시됩니다.

#### Docker Build Cloud의 결과 로드하기

[cloud 드라이버](../builders/drivers/cloud.md)를 사용하는 빌드는 원격 Docker Build Cloud 워커에서 실행됩니다. 그래도 먼저 레지스트리에 푸시하지 않고 이미지를 Docker Engine에 로드해 `docker run`과 `docker images`에서 사용할 수 있습니다.

[대상 Docker 컨텍스트](../../engine/manage-resources/contexts.md)가 어떤 Docker Engine 이미지 저장소가 이미지를 받을지 결정합니다. 로컬 컨텍스트는 로컬 이미지 저장소에 로드합니다. 원격 컨텍스트는 원격 Docker 데몬의 이미지 저장소에 로드합니다.

출력을 지정하지 않으면 Buildx는 태그가 없는 빌드 결과를 클라우드 빌드 캐시에 남기고 Docker Engine에 로드하지 않습니다. `--tag`를 사용하면 빌드가 단일 플랫폼을 대상으로 하고 하나의 클라우드 노드에서 실행될 때 Buildx가 자동으로 이미지를 로드합니다. 명시적으로 로드를 요청하려면 `--load`를 사용합니다. `--load` 플래그는 `--output type=docker`의 단축 표기입니다.

태그가 지정된 결과를 빌드 캐시에 남기려면 `--output type=cacheonly`를 사용합니다. `default-load=false`를 설정해도 명시적인 출력이 없고 태그가 지정된 클라우드 빌드의 자동 로드는 꺼지지 않습니다.

직접 로드를 사용할 수 없으면 Buildx는 표준 익스포터 경로를 사용합니다. 여기에는 다중 노드 또는 다중 플랫폼 빌드, 둘 이상의 서로 다른 이미지 출력 요청, 서로 다른 Docker 컨텍스트를 대상으로 하는 출력, 파일이나 표준 출력, 디렉터리에 쓰는 출력이 포함됩니다. 대상 컨텍스트가 직접 로드를 지원하지 않는 경우에도 표준 경로가 적용됩니다.

### 레지스트리로 푸시하기

빌드한 이미지를 컨테이너 레지스트리로 푸시하려면 `registry`나 `image` 익스포터를 사용할 수 있습니다.

Buildx CLI에 `--push` 옵션을 전달하면 빌드한 이미지를 지정한 레지스트리로 푸시하도록 BuildKit에 지시합니다.

```console
$ docker buildx build --tag <registry>/<image> --push .
```

내부적으로 `image` 익스포터를 사용하고 `push` 매개변수를 설정합니다. 다음과 같이 `--output` 옵션을 사용하는 긴 형식의 명령과 같습니다.

```console
$ docker buildx build \
  --output type=image,name=<registry>/<image>,push=true .
```

같은 일을 하는 `registry` 익스포터를 사용할 수도 있습니다.

```console
$ docker buildx build \
  --output type=registry,name=<registry>/<image> .
```

### 이미지 레이아웃을 파일로 내보내기

`oci`나 `docker` 익스포터를 사용해 빌드 결과를 로컬 파일 시스템의 이미지 레이아웃으로 저장할 수 있습니다. 두 익스포터 모두 해당 이미지 레이아웃이 들어 있는 tar 아카이브 파일을 생성합니다. `dest` 매개변수는 타르볼의 대상 출력 경로를 정의합니다.

```console
$ docker buildx build --output type=oci,dest=./image.tar .
[+] Building 0.8s (7/7) FINISHED
 ...
 => exporting to oci image format                                                                     0.0s
 => exporting layers                                                                                  0.0s
 => exporting manifest sha256:c1ef01a0a0ef94a7064d5cbce408075730410060e253ff8525d1e5f7e27bc900        0.0s
 => exporting config sha256:eadab326c1866dd247efb52cb715ba742bd0f05b6a205439f107cf91b3abc853          0.0s
 => sending tarball                                                                                   0.0s
$ mkdir -p out && tar -C out -xf ./image.tar
$ tree out
out
├── blobs
│   └── sha256
│       ├── 9b18e9b68314027565b90ff6189d65942c0f7986da80df008b8431276885218e
│       ├── c78795f3c329dbbbfb14d0d32288dea25c3cd12f31bd0213be694332a70c7f13
│       ├── d1cf38078fa218d15715e2afcf71588ee482352d697532cf316626164699a0e2
│       ├── e84fa1df52d2abdfac52165755d5d1c7621d74eda8e12881f6b0d38a36e01775
│       └── fe9e23793a27fe30374308988283d40047628c73f91f577432a0d05ab0160de7
├── index.json
├── manifest.json
└── oci-layout
```

### 파일 시스템 내보내기

빌드 결과로 이미지를 빌드하지 않고 대신 빌드된 파일 시스템을 내보내려면 `local`과 `tar` 익스포터를 사용할 수 있습니다.

`local` 익스포터는 지정한 위치의 디렉터리 구조로 파일 시스템을 풉니다. `tar` 익스포터는 타르볼 아카이브 파일을 만듭니다.

```console
$ docker buildx build --output type=local,dest=<path/to/output> .
```

`local` 익스포터는 독립 실행형 바이너리 같은 최소한의 빌드 아티팩트만 내보낼 수 있으므로 [다단계 빌드](../building/multi-stage.md)에 유용합니다.

### 캐시 전용 내보내기

출력을 내보내지 않고 빌드만 실행하려면 `cacheonly` 익스포터를 사용할 수 있습니다. 예를 들어 테스트 빌드를 실행하려는 경우에 유용합니다. 또는 먼저 빌드를 실행하고 이후 명령으로 내보내기를 만들려는 경우에도 유용합니다. `cacheonly` 익스포터는 빌드 캐시를 만들므로 이어지는 빌드는 즉시 완료됩니다.

```console
$ docker buildx build --output type=cacheonly
```

익스포터를 지정하지 않고 적절한 익스포터를 자동으로 선택하는 `--load` 같은 단축 옵션도 제공하지 않으면 Buildx는 기본적으로 `cacheonly` 익스포터를 사용합니다. 단, `docker` 드라이버를 사용해 빌드하면 `docker` 익스포터를 사용합니다.

`cacheonly`를 기본값으로 사용하면 Buildx가 경고 메시지를 기록합니다.

```console
$ docker buildx build .
WARNING: No output specified with docker-container driver.
         Build result will only remain in the build cache.
         To push result image into registry use --push or
         to load image into docker use --load
```

## 여러 익스포터

**요구 사항:** Docker Buildx [0.13.0](https://github.com/docker/buildx/releases/tag/v0.13.0) 이상

`--output` 플래그를 여러 번 지정해 한 빌드에 여러 익스포터를 사용할 수 있습니다. 이를 위해서는 **Buildx와 BuildKit 모두** 버전 0.13.0 이상이 필요합니다.

다음 예는 서로 다른 세 가지 익스포터를 사용해 단일 빌드를 실행합니다.

- 이미지를 레지스트리로 푸시하는 `registry` 익스포터
- 빌드 결과를 로컬 파일 시스템으로 추출하는 `local` 익스포터
- 결과를 로컬 이미지 저장소에 로드하는 `--load` 플래그(`docker` 익스포터의 단축 표기)

```console
$ docker buildx build \
  --output type=registry,tag=<registry>/<image> \
  --output type=local,dest=<path/to/output> \
  --load .
```

## 구성 옵션

이 절에서는 익스포터에 사용할 수 있는 몇 가지 구성 옵션을 설명합니다.

여기서 설명하는 옵션은 둘 이상의 익스포터 유형에 공통됩니다. 이 외에도 익스포터 유형마다 특정 매개변수를 지원합니다. 어떤 구성 매개변수가 적용되는지에 대한 자세한 내용은 각 익스포터의 상세 페이지를 참고하세요.

여기서 설명하는 공통 매개변수는 다음과 같습니다.

- [압축](#compression)
- [OCI 미디어 유형](#oci-media-types)

### 압축

압축된 출력을 내보낼 때 사용할 정확한 압축 알고리즘과 수준을 구성할 수 있습니다. 기본값으로도 바로 좋은 결과를 얻을 수 있지만, 스토리지 비용과 컴퓨팅 비용 사이에서 최적화하기 위해 매개변수를 조정할 수 있습니다. 압축 매개변수를 변경하면 필요한 스토리지 공간이 줄고 이미지 다운로드 시간이 개선될 수 있지만 빌드 시간은 늘어납니다.

압축 알고리즘을 선택하려면 `compression` 옵션을 사용할 수 있습니다. 예를 들어 `compression=zstd`로 `image`를 빌드하려면 다음과 같이 합니다.

```console
$ docker buildx build \
  --output type=image,name=<registry>/<image>,push=true,compression=zstd .
```

이를 지원하는 알고리즘의 압축 수준을 선택하려면 `compression` 매개변수와 함께 `compression-level=<value>` 옵션을 사용합니다.

- `gzip`과 `estargz`는 0-9
- `zstd`는 0-22

일반적으로 숫자가 클수록 결과 파일은 작아지고 압축을 실행하는 데 시간이 더 오래 걸립니다.

요청한 압축 알고리즘이 이전 압축 알고리즘과 다른 경우 이전 이미지에서 가져온 레이어를 강제로 다시 압축하려면 `force-compression=true` 옵션을 사용합니다.

!!! note "Note"

    `gzip`과 `estargz` 압축 방식은 [`compress/gzip` 패키지](https://pkg.go.dev/compress/gzip)를 사용하고, `zstd`는 [`github.com/klauspost/compress/zstd` 패키지](https://github.com/klauspost/compress/tree/master/zstd)를 사용합니다.

#### zstd 압축 수준

`compression=zstd`를 지정하면 `compression-level` 매개변수는 0에서 22까지의 값을 받습니다. BuildKit은 이 값을 네 가지 내부 압축 수준에 매핑합니다.

| compression-level | 내부 수준      | 대략적인 zstd 수준     | 설명                                  |
| ----------------- | -------------- | ---------------------- | ------------------------------------- |
| 0-2               | Fastest        | ~1                     | 가장 빠른 압축, 더 큰 파일 크기       |
| 3-6(기본값)       | Default        | ~3                     | 압축과 속도의 균형                    |
| 7-8               | Better         | ~7                     | 더 나은 압축, 더 느림                 |
| 9-22              | Best           | ~11                    | 최상의 압축, 가장 느림                |

예를 들어 `compression-level=5`와 `compression-level=6`은 모두 "Default" 내부 수준에 매핑되므로 같은 압축 출력을 만듭니다.

### OCI 미디어 유형

`image`, `registry`, `oci`, `docker` 익스포터는 컨테이너 이미지를 만듭니다. `image`, `registry`, `oci` 익스포터는 기본적으로 OCI 미디어 유형을 사용하고, `docker` 익스포터는 기본적으로 Docker 미디어 유형을 사용합니다.

이미지 내보내기에 Docker 미디어 유형을 요청하려면 `oci-mediatypes=false`를 사용합니다.

```console
$ docker buildx build \
  --output type=image,name=<registry>/<image>,push=true,oci-mediatypes=false .
```

OCI 미디어 유형을 명시적으로 요청하려면 `oci-mediatypes=true`를 설정합니다.

```console
$ docker buildx build \
  --output type=image,name=<registry>/<image>,push=true,oci-mediatypes=true .
```

## 다음 단계

각 익스포터의 동작 방식과 사용 방법을 알아보려면 다음을 읽어 보세요.

- [image와 registry 익스포터](image-registry.md)
- [OCI와 Docker 익스포터](oci-docker.md)
- [local과 tar 익스포터](local-tar.md)
