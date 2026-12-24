<!-- 원문: https://docs.docker.com/reference/cli/docker/image/save/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker image save

| 설명 | 하나 이상의 이미지를 tar 아카이브로 저장(기본적으로 STDOUT으로 스트리밍) |
| - | - |
| **사용법** | `docker image save [OPTIONS] IMAGE [IMAGE...]` |
| **별칭** | `docker save` |

## 설명

tar로 묶인 저장소를 표준 출력 스트림으로 생성합니다. 제공된 각 인수에 대해 모든 부모 레이어와 모든 태그 + 버전, 또는 지정한 `repo:tag`를 포함합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-o, --output` |  | STDOUT 대신 파일에 쓰기 |
| [`--platform`](#platform) |  | (API 1.48+) 지정한 플랫폼만 저장합니다. 형식은 `os[/arch[/variant]]`를 쉼표로 구분한 목록입니다(예: `linux/amd64,linux/arm64/v8`). |

## 예제

### `docker load`로 사용할 수 있는 백업 만들기

```console
$ docker save busybox > busybox.tar

$ ls -sh busybox.tar

2.7M busybox.tar

$ docker save --output busybox.tar busybox

$ ls -sh busybox.tar

2.7M busybox.tar

$ docker save -o fedora-all.tar fedora

$ docker save -o fedora-latest.tar fedora:latest
```

### gzip을 사용해 이미지를 tar.gz 파일로 저장하기

gzip을 사용해 이미지 파일을 저장하면 백업 크기를 줄일 수 있습니다.

```console
$ docker save myimage:latest | gzip > myimage_latest.tar.gz
```

### 특정 태그만 골라내기

이미지 저장소의 특정 태그만 골라낼 수도 있습니다.

```console
$ docker save -o ubuntu.tar ubuntu:lucid ubuntu:saucy
```

### 특정 플랫폼 저장하기(--platform) {#platform}

`--platform` 옵션을 사용하면 저장할 이미지의 플랫폼 변형을 지정할 수 있습니다. 기본적으로 `docker save`는 데몬의 이미지 저장소에 있는 모든 플랫폼 변형을 저장합니다. 저장할 이미지의 플랫폼 변형을 지정하려면 `--platform` 옵션을 사용합니다. 지정한 플랫폼이 로컬 이미지 저장소에 없으면 오류가 발생합니다.

플랫폼 옵션은 `linux/amd64`나 `linux/arm64/v8`처럼 `os[/arch[/variant]]` 형식을 받습니다. 아키텍처와 변형은 선택 사항이며, 생략하면 데몬의 네이티브 아키텍처가 기본값입니다.

다음 예제는 `alpine:latest` 이미지의 RISC-V 변형을 풀하고 tar 아카이브로 저장합니다.

```console
$ docker pull --platform=linux/riscv64 alpine:latest
latest: Pulling from library/alpine
8c4a05189a5f: Download complete
Digest: sha256:beefdbd8a1da6d2915566fde36db9db0b524eb737fc57cd1367effd16dc0d06d
Status: Downloaded newer image for alpine:latest
docker.io/library/alpine:latest

$ docker image save --platform=linux/riscv64 -o alpine-riscv.tar alpine:latest

$ ls -lh image.tar
-rw-------  1 thajeztah  staff   3.9M Oct  7 11:06 alpine-riscv.tar
```

다음 예제는 로컬 이미지 저장소에 없는 `alpine:latest`의 플랫폼 변형을 저장하려고 시도하며, 그 결과 오류가 발생합니다.

```console
$ docker image ls --tree
IMAGE                   ID             DISK USAGE   CONTENT SIZE   IN USE
alpine:latest           beefdbd8a1da       10.6MB         3.37MB
├─ linux/riscv64        80cde017a105       10.6MB         3.37MB
├─ linux/amd64          33735bd63cf8           0B             0B
├─ linux/arm/v6         50f635c8b04d           0B             0B
├─ linux/arm/v7         f2f82d424957           0B             0B
├─ linux/arm64/v8       9cee2b382fe2           0B             0B
├─ linux/386            b3e87f642f5c           0B             0B
├─ linux/ppc64le        c7a6800e3dc5           0B             0B
└─ linux/s390x          2b5b26e09ca2           0B             0B

$ docker image save --platform=linux/s390x -o alpine-s390x.tar alpine:latest
Error response from daemon: no suitable export target found for platform linux/s390x
```
