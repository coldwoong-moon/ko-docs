<!-- 원문: https://docs.docker.com/reference/cli/docker/image/import/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker image import

| 설명 | tarball에서 콘텐츠를 가져와 파일 시스템 이미지 생성 |
| - | - |
| **사용법** | `docker image import [OPTIONS] file\|URL\|- [REPOSITORY[:TAG]]` |
| **별칭** | `docker import` |

## 설명

`STDIN`에서 직접 데이터를 가져오려면 `URL` 또는 `-`(대시)를 지정할 수 있습니다. `URL`은 파일 시스템이 담긴 아카이브(.tar, .tar.gz, .tgz, .bzip, .tar.xz 또는 .txz)나 Docker 호스트의 개별 파일을 가리킬 수 있습니다. 아카이브를 지정하면 Docker는 컨테이너에서 `/`(루트)를 기준으로 압축을 풉니다. 개별 파일을 지정하는 경우 호스트 내의 전체 경로를 지정해야 합니다. 원격 위치에서 가져오려면 `http://` 또는 `https://` 프로토콜로 시작하는 `URI`를 지정합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`-c, --change`](#change) |  | 생성된 이미지에 Dockerfile 명령어 적용 |
| [`-m, --message`](#message) |  | 가져온 이미지의 커밋 메시지 설정 |
| [`--platform`](#platform) |  | (API 1.32+) 서버가 멀티 플랫폼을 지원하는 경우 플랫폼 설정 |

## 예제

### 원격 위치에서 가져오기

다음은 태그가 없는 새 이미지를 만듭니다.

```console
$ docker import https://example.com/exampleimage.tgz
```

### 로컬 파일에서 가져오기

파이프와 `STDIN`을 통해 docker로 가져옵니다.

```console
$ cat exampleimage.tgz | docker import - exampleimagelocal:new
```

로컬 아카이브에서 docker로 가져옵니다.

```console
$ docker import /path/to/exampleimage.tgz
```

### 로컬 디렉터리에서 가져오기

```console
$ sudo tar -c . | docker import - exampleimagedir
```

이 예제에서 `sudo`에 유의하세요. tar로 아카이브할 때 파일의 소유권(특히 root 소유권)을 보존해야 합니다. tar를 실행할 때 root가 아니면(또는 sudo 명령을 사용하지 않으면) 소유권이 보존되지 않을 수 있습니다.

### 새 구성을 적용해 가져오기(-c, --change) {#change}

`--change` 옵션은 생성되는 이미지에 `Dockerfile` 명령어를 적용합니다. 모든 `Dockerfile` 명령어가 지원되는 것은 아니며, 메타데이터(구성)를 변경하는 명령어로 제한됩니다. 지원되는 `Dockerfile` 명령어는 다음과 같습니다.

- [`CMD`](../../../dockerfile.md#cmd)
- [`ENTRYPOINT`](../../../dockerfile.md#entrypoint)
- [`ENV`](../../../dockerfile.md#env)
- [`EXPOSE`](../../../dockerfile.md#expose)
- [`HEALTHCHECK`](../../../dockerfile.md#healthcheck)
- [`LABEL`](../../../dockerfile.md#label)
- [`ONBUILD`](../../../dockerfile.md#onbuild)
- [`STOPSIGNAL`](../../../dockerfile.md#stopsignal)
- [`USER`](../../../dockerfile.md#user)
- [`VOLUME`](../../../dockerfile.md#volume)
- [`WORKDIR`](../../../dockerfile.md#workdir)

다음 예제는 루트 파일 시스템이 담긴 TAR 파일에서 이미지를 가져오고, 결과 이미지에 `DEBUG` 환경 변수를 설정합니다.

```console
$ docker import --change "ENV DEBUG=true" ./rootfs.tgz exampleimagedir
```

`--change` 옵션을 여러 번 설정해 여러 `Dockerfile` 명령어를 적용할 수 있습니다. 아래 예제는 이전 예제의 `DEBUG` 환경 변수에 더해, 가져온 이미지에 `LABEL1`과 `LABEL2` 레이블을 설정합니다.

```console
$ docker import \
    --change "ENV DEBUG=true" \
    --change "LABEL LABEL1=hello" \
    --change "LABEL LABEL2=world" \
    ./rootfs.tgz exampleimagedir
```

### 커밋 메시지를 지정해 가져오기(-m, --message) {#message}

`--message`(또는 `-m`) 옵션을 사용하면 이미지 메타데이터에 사용자 지정 주석을 설정할 수 있습니다. 다음 예제는 로컬 아카이브에서 이미지를 가져오고 사용자 지정 메시지를 설정합니다.

```console
$ docker import --message "New image imported from tarball" ./rootfs.tgz exampleimagelocal:new
sha256:25e54c0df7dc49da9093d50541e0ed4508a6b78705057f1a9bebf1d564e2cb00
```

가져온 후에는 메시지가 이미지 구성의 "Comment" 필드에 설정되며, 이미지의 히스토리를 볼 때 표시됩니다.

```console
$ docker image history exampleimagelocal:new

IMAGE          CREATED         CREATED BY   SIZE      COMMENT
25e54c0df7dc   2 minutes ago                53.6MB    New image imported from tarball
```

### 데몬이 여러 운영 체제를 지원하는 경우

데몬이 여러 운영 체제를 지원하고 가져오는 이미지가 기본 운영 체제와 일치하지 않으면 `--platform`을 추가해야 할 수 있습니다. 예를 들어 Linux 이미지를 Windows 데몬으로 가져올 때 필요합니다.

```console
$ docker import --platform=linux .\linuximage.tar
```

### 가져온 이미지의 플랫폼 설정하기(--platform) {#platform}

`--platform` 옵션을 사용하면 가져온 이미지의 플랫폼을 지정할 수 있습니다. 기본적으로 데몬의 네이티브 플랫폼이 플랫폼으로 사용되지만, 가져온 루트 파일 시스템이 다른 아키텍처나 운영 체제용인 경우 등에 `--platform` 옵션으로 기본값을 재정의할 수 있습니다.

플랫폼 옵션은 `linux/amd64`나 `linux/arm64/v8`처럼 `os[/arch[/variant]]` 형식을 받습니다. 아키텍처와 변형은 선택 사항이며, 생략하면 데몬의 네이티브 아키텍처가 기본값입니다.

다음 예제는 `rootfs.tgz`의 루트 파일 시스템에서 이미지를 가져오고 이미지의 플랫폼을 `linux/amd64`로 설정합니다.

```console
$ docker image import --platform=linux/amd64  ./rootfs.tgz imported:latest
sha256:44a8b44157dad5edcff85f0c93a3e455f3b20a046d025af4ec50ed990d7ebc09
```

이미지를 가져온 후에는 이미지의 플랫폼이 이미지 구성에 설정됩니다.

```console
$ docker image inspect --format '{{.Os}}/{{.Architecture}}' imported:latest
linux/amd64
```
