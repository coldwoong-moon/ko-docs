<!-- 원문: https://docs.docker.com/reference/cli/docker/image/load/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker image load

| 설명 | tar 아카이브 또는 STDIN에서 이미지 로드 |
| - | - |
| **사용법** | `docker image load [OPTIONS]` |
| **별칭** | `docker load` |

## 설명

파일 또는 STDIN의 tar 아카이브(gzip, bzip2, xz 또는 zstd로 압축된 경우도 포함)에서 이미지나 저장소를 로드합니다. 이미지와 태그를 모두 복원합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`-i, --input`](#input) |  | STDIN 대신 tar 아카이브 파일에서 읽기 |
| [`--platform`](#platform) |  | (API 1.48+) 지정한 플랫폼만 로드합니다. 형식은 `os[/arch[/variant]]`를 쉼표로 구분한 목록입니다(예: `linux/amd64,linux/arm64/v8`). |
| `-q, --quiet` |  | 로드 출력 숨기기 |

## 예제

```console
$ docker image ls

REPOSITORY          TAG                 IMAGE ID            CREATED             SIZE
```

### STDIN에서 이미지 로드하기

```console
$ docker load < busybox.tar.gz

Loaded image: busybox:latest
$ docker images
REPOSITORY          TAG                 IMAGE ID            CREATED             SIZE
busybox             latest              769b9341d937        7 weeks ago         2.489 MB
```

### 파일에서 이미지 로드하기(--input) {#input}

```console
$ docker load --input fedora.tar

Loaded image: fedora:rawhide
Loaded image: fedora:20

$ docker images

REPOSITORY          TAG                 IMAGE ID            CREATED             SIZE
busybox             latest              769b9341d937        7 weeks ago         2.489 MB
fedora              rawhide             0d20aec6529d        7 weeks ago         387 MB
fedora              20                  58394af37342        7 weeks ago         385.5 MB
fedora              heisenbug           58394af37342        7 weeks ago         385.5 MB
fedora              latest              58394af37342        7 weeks ago         385.5 MB
```

### 특정 플랫폼 로드하기(--platform) {#platform}

`--platform` 옵션을 사용하면 로드할 이미지의 플랫폼 변형을 지정할 수 있습니다. 기본적으로 `docker load`는 아카이브에 있는 모든 플랫폼 변형을 로드합니다. 로드할 이미지의 플랫폼 변형을 지정하려면 `--platform` 옵션을 사용합니다. 지정한 플랫폼이 아카이브에 없으면 오류가 발생합니다.

플랫폼 옵션은 `linux/amd64`나 `linux/arm64/v8`처럼 `os[/arch[/variant]]` 형식을 받습니다. 아키텍처와 변형은 선택 사항이며, 생략하면 데몬의 네이티브 아키텍처가 기본값입니다.

다음 예제는 여러 플랫폼 변형이 포함된 아카이브에서 `alpine` 이미지의 `linux/amd64` 변형을 로드합니다.

```console
$ docker image load -i image.tar --platform=linux/amd64
Loaded image: alpine:latest
```

다음 예제는 아카이브에서 `linux/ppc64le` 이미지를 로드하려고 시도하지만, 지정한 플랫폼이 아카이브에 없습니다.

```console
$ docker image load -i image.tar --platform=linux/ppc64le
requested platform (linux/ppc64le) not found: image might be filtered out
```
