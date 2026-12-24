<!-- 원문: https://docs.docker.com/build/exporters/local-tar/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# local과 tar 익스포터

`local`과 `tar` 익스포터는 빌드 결과의 루트 파일 시스템을 로컬 디렉터리로 출력합니다. 컨테이너 이미지가 아닌 아티팩트를 만드는 데 유용합니다.

- `local`은 파일과 디렉터리를 내보냅니다.
- `tar`는 같은 내용을 내보내지만 타르볼로 묶습니다.

## 개요

`local` 익스포터를 사용해 컨테이너 이미지를 빌드합니다.

```console
$ docker buildx build --output type=local[,parameters] .
$ docker buildx build --output type=tar[,parameters] .
```

다음 표는 사용할 수 있는 매개변수를 설명합니다.

| 매개변수         | 유형            | 기본값  | 설명 |
| ---------------- | --------------- | ------- | ---- |
| `dest`           | String          |         | 파일을 복사할 경로입니다. |
| `platform-split` | Boolean         | `true`  | `local` 익스포터 전용입니다. 다중 플랫폼 출력을 플랫폼별 하위 디렉터리로 나눕니다. |
| `mode`           | `copy`,`delete` | `copy`  | `local` 익스포터 전용입니다. [출력 디렉터리 교체하기](#replace-the-contents-of-a-local-output-directory)를 참고하세요. |

## 로컬 출력 디렉터리의 내용 교체하기

`local` 익스포터는 `mode=copy`(기본값)와 `mode=delete`를 지원합니다. copy 모드는 빌드 결과에 없는 대상 파일을 보존합니다. delete 모드는 그런 파일과 디렉터리를 제거하므로 대상이 내보낸 결과와 일치합니다. `mode` 옵션은 `tar` 익스포터에는 적용되지 않습니다.

```console
$ docker buildx build --output type=local,dest=./output,mode=delete .
```

!!! warning "Warning"

    delete 모드는 대상 디렉터리 아래의 기존 파일을 제거합니다. 전용 출력 디렉터리를 사용하고 빌드하기 전에 대상을 확인하세요.

대상이 작업 디렉터리의 하위 디렉터리로 해석되면 Buildx는 추가 권한 없이 delete 모드를 허용합니다. 작업 디렉터리 자체나 그 밖의 경로에 대해서는 `--allow=buildx.local.delete`로 삭제를 명시적으로 허용하세요. 이 권한은 Buildx가 확인하므로 BuildKit 데몬 권한(entitlement)이 필요하지 않습니다.

`platform-split=true`인 다중 플랫폼 빌드에서는 삭제가 모든 플랫폼 하위 디렉터리를 포함한 결합된 출력에 적용됩니다.

## local 익스포터를 사용한 다중 플랫폼 빌드

`platform-split` 매개변수는 다중 플랫폼 빌드 출력을 구성하는 방식을 제어합니다.

플랫폼별 파일을 만드는 다음 Dockerfile을 살펴보세요.

```dockerfile
FROM busybox AS build
ARG TARGETOS
ARG TARGETARCH
RUN mkdir /out && echo foo > /out/hello-$TARGETOS-$TARGETARCH

FROM scratch
COPY --from=build /out /
```

### 플랫폼별로 나누기(기본값)

기본적으로 local 익스포터는 플랫폼마다 별도의 하위 디렉터리를 만듭니다.

```console
$ docker buildx build \
  --platform linux/amd64,linux/arm64 \
  --output type=local,dest=./output \
  .
```

그러면 다음과 같은 디렉터리 구조가 만들어집니다.

```text
output/
├── linux_amd64/
│   └── hello-linux-amd64
└── linux_arm64/
    └── hello-linux-arm64
```

### 모든 플랫폼 병합하기

모든 플랫폼의 파일을 같은 디렉터리로 병합하려면 `platform-split=false`를 설정합니다.

```console
$ docker buildx build \
  --platform linux/amd64,linux/arm64 \
  --output type=local,dest=./output,platform-split=false \
  .
```

그러면 평면적인 디렉터리 구조가 만들어집니다.

```text
output/
├── hello-linux-amd64
└── hello-linux-arm64
```

모든 플랫폼의 파일이 단일 디렉터리로 병합됩니다. 여러 플랫폼이 같은 이름의 파일을 만들면 오류와 함께 내보내기가 실패합니다.

### 단일 플랫폼 빌드

단일 플랫폼 빌드는 플랫폼 하위 디렉터리를 만들지 않고 대상 디렉터리로 직접 내보냅니다.

```console
$ docker buildx build \
  --platform linux/amd64 \
  --output type=local,dest=./output \
  .
```

그러면 다음과 같은 결과가 만들어집니다.

```text
output/
└── hello-linux-amd64
```

단일 플랫폼 빌드에서도 플랫폼 하위 디렉터리를 포함하려면 `platform-split=true`를 명시적으로 설정합니다.

```console
$ docker buildx build \
  --platform linux/amd64 \
  --output type=local,dest=./output,platform-split=true \
  .
```

그러면 다음과 같은 결과가 만들어집니다.

```text
output/
└── linux_amd64/
    └── hello-linux-amd64
```

## 더 읽을거리

`local`이나 `tar` 익스포터에 대한 자세한 내용은 [BuildKit README](https://github.com/moby/buildkit/blob/master/README.md#local-directory)를 참고하세요.
