<!-- 원문: https://docs.docker.com/reference/cli/docker/image/pull/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker image pull

| 설명 | 레지스트리에서 이미지 다운로드 |
| - | - |
| **사용법** | `docker image pull [OPTIONS] NAME[:TAG\|@DIGEST]` |
| **별칭** | `docker pull` |

## 설명

대부분의 이미지는 [Docker Hub](https://hub.docker.com) 레지스트리의 베이스 이미지 위에 만들어집니다.

[Docker Hub](https://hub.docker.com)에는 직접 정의하고 구성할 필요 없이 `pull`해서 사용해 볼 수 있는 미리 빌드된 이미지가 많이 있습니다.

특정 이미지 또는 이미지 집합(즉, 저장소)을 다운로드하려면 `docker pull`을 사용합니다.

### 프록시 구성

기업 환경 등에서 HTTP 프록시 서버 뒤에 있는 경우, 이미지 풀이나 푸시 같은 작업에 프록시 서버를 사용하도록 Docker 데몬을 구성해야 할 수 있습니다. 자세한 내용은 [dockerd 명령줄 레퍼런스](../../dockerd.md#proxy-configuration)를 참고하세요.

### 동시 다운로드

기본적으로 Docker 데몬은 이미지의 레이어를 한 번에 세 개씩 다운로드합니다. 대역폭이 낮은 연결을 사용하면 타임아웃 문제가 발생할 수 있으며, `--max-concurrent-downloads` 데몬 옵션으로 이 값을 낮출 수 있습니다. 자세한 내용은 [데몬 문서](../../dockerd.md)를 참고하세요.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`-a, --all-tags`](#all-tags) |  | 저장소의 태그가 있는 모든 이미지 다운로드 |
| `--platform` |  | (API 1.32+) 서버가 멀티 플랫폼을 지원하는 경우 플랫폼 설정 |
| `-q, --quiet` |  | 자세한 출력 숨기기 |

## 예제

### Docker Hub에서 이미지 풀하기

특정 이미지 또는 이미지 집합(즉, 저장소)을 다운로드하려면 `docker image pull`(또는 축약형 `docker pull`)을 사용합니다. 태그를 제공하지 않으면 Docker Engine은 기본값으로 `:latest` 태그를 사용합니다. 이 예제는 `debian:latest` 이미지를 풀합니다.

```console
$ docker image pull debian

Using default tag: latest
latest: Pulling from library/debian
e756f3fdd6a3: Pull complete
Digest: sha256:3f1d6c17773a45c97bd8f158d665c9709d7b29ed7917ac934086ad96f92e4510
Status: Downloaded newer image for debian:latest
docker.io/library/debian:latest
```

Docker 이미지는 여러 레이어로 구성될 수 있습니다. 위 예제에서 이미지는 단일 레이어 `e756f3fdd6a3`으로 구성됩니다.

레이어는 이미지에서 재사용할 수 있습니다. 예를 들어 `debian:bookworm` 이미지는 `debian:latest`와 레이어를 공유합니다. 따라서 `debian:bookworm` 이미지를 풀하면 레이어가 이미 로컬에 있으므로 레이어는 풀하지 않고 메타데이터만 풀합니다.

```console
$ docker image pull debian:bookworm

bookworm: Pulling from library/debian
Digest: sha256:3f1d6c17773a45c97bd8f158d665c9709d7b29ed7917ac934086ad96f92e4510
Status: Downloaded newer image for debian:bookworm
docker.io/library/debian:bookworm
```

로컬에 어떤 이미지가 있는지 보려면 [`docker images`](ls.md) 명령을 사용합니다.

```console
$ docker images

REPOSITORY   TAG        IMAGE ID       CREATED        SIZE
debian       bookworm   4eacea30377a   8 days ago     124MB
debian       latest     4eacea30377a   8 days ago     124MB
```

Docker는 콘텐츠 주소 지정 가능 이미지 저장소를 사용하며, 이미지 ID는 이미지의 구성과 레이어를 포괄하는 SHA256 다이제스트입니다. 위 예제에서 `debian:bookworm`과 `debian:latest`는 서로 다른 이름으로 태그된 같은 이미지이므로 이미지 ID가 같습니다. 같은 이미지이므로 레이어는 한 번만 저장되며 추가 디스크 공간을 소비하지 않습니다.

이미지, 레이어, 콘텐츠 주소 지정 가능 저장소에 대한 자세한 내용은 [이미지, 컨테이너, 스토리지 드라이버 이해하기](../../../../engine/storage/drivers/index.md)를 참고하세요.

### 다이제스트(불변 식별자)로 이미지 풀하기

지금까지는 이름(과 "태그")으로 이미지를 풀했습니다. 이름과 태그를 사용하면 이미지를 편리하게 다룰 수 있습니다. 태그를 사용하는 경우 이미지를 다시 `docker pull`해 해당 이미지의 최신 버전을 보유하도록 할 수 있습니다. 예를 들어 `docker pull ubuntu:24.04`는 Ubuntu 24.04 이미지의 최신 버전을 풀합니다.

경우에 따라 이미지가 새 버전으로 업데이트되는 것을 원하지 않고 고정된 버전의 이미지를 사용하고 싶을 수 있습니다. Docker에서는 다이제스트로 이미지를 풀할 수 있습니다. 다이제스트로 이미지를 풀할 때는 풀할 이미지의 버전을 정확히 지정합니다. 이렇게 하면 이미지를 해당 버전에 "고정"하고 사용하는 이미지가 항상 동일하다는 것을 보장할 수 있습니다.

이미지의 다이제스트를 알려면 먼저 이미지를 풀합니다. Docker Hub에서 최신 `ubuntu:24.04` 이미지를 풀해 보겠습니다.

```console
$ docker pull ubuntu:24.04

24.04: Pulling from library/ubuntu
125a6e411906: Pull complete
Digest: sha256:2e863c44b718727c860746568e1d54afd13b2fa71b160f5cd9058fc436217b30
Status: Downloaded newer image for ubuntu:24.04
docker.io/library/ubuntu:24.04
```

풀이 끝나면 Docker가 이미지의 다이제스트를 출력합니다. 위 예제에서 이미지의 다이제스트는 다음과 같습니다.

```console
sha256:2e863c44b718727c860746568e1d54afd13b2fa71b160f5cd9058fc436217b30
```

Docker는 레지스트리에 푸시할 때도 이미지의 다이제스트를 출력합니다. 방금 푸시한 이미지의 버전으로 고정하려는 경우 유용할 수 있습니다.

이미지를 풀할 때 다이제스트가 태그의 자리를 대신합니다. 예를 들어 위 이미지를 다이제스트로 풀하려면 다음 명령을 실행합니다.

```console
$ docker pull ubuntu@sha256:2e863c44b718727c860746568e1d54afd13b2fa71b160f5cd9058fc436217b30

docker.io/library/ubuntu@sha256:2e863c44b718727c860746568e1d54afd13b2fa71b160f5cd9058fc436217b30: Pulling from library/ubuntu
Digest: sha256:2e863c44b718727c860746568e1d54afd13b2fa71b160f5cd9058fc436217b30
Status: Image is up to date for ubuntu@sha256:2e863c44b718727c860746568e1d54afd13b2fa71b160f5cd9058fc436217b30
docker.io/library/ubuntu@sha256:2e863c44b718727c860746568e1d54afd13b2fa71b160f5cd9058fc436217b30
```

다이제스트는 다음 예와 같이 Dockerfile의 `FROM`에서도 사용할 수 있습니다.

```dockerfile
FROM ubuntu@sha256:2e863c44b718727c860746568e1d54afd13b2fa71b160f5cd9058fc436217b30
LABEL org.opencontainers.image.authors="some maintainer <maintainer@example.com>"
```

!!! note "Note"

    이 기능을 사용하면 이미지가 특정 시점의 버전으로 "고정"됩니다. 따라서 Docker는 보안 업데이트가 포함될 수 있는 업데이트된 버전의 이미지를 풀하지 않습니다. 업데이트된 이미지를 풀하려면 그에 맞게 다이제스트를 변경해야 합니다.

### 다른 레지스트리에서 풀하기

기본적으로 `docker pull`은 [Docker Hub](https://hub.docker.com)에서 이미지를 풀합니다. 풀할 레지스트리의 경로를 직접 지정할 수도 있습니다. 예를 들어 로컬 레지스트리를 설정했다면 그 경로를 지정해 해당 레지스트리에서 풀할 수 있습니다. 레지스트리 경로는 URL과 비슷하지만 프로토콜 지정자(`https://`)를 포함하지 않습니다.

다음 명령은 포트 5000에서 수신 대기하는 로컬 레지스트리(`myregistry.local:5000`)에서 `testing/test-image` 이미지를 풀합니다.

```console
$ docker image pull myregistry.local:5000/testing/test-image
```

레지스트리 자격 증명은 [docker login](../login.md)으로 관리합니다.

레지스트리에 안전하지 않은 연결로 접근하는 것이 허용된 경우가 아니면 Docker는 `https://` 프로토콜을 사용해 레지스트리와 통신합니다. 자세한 내용은 [안전하지 않은 레지스트리](../../dockerd.md#insecure-registries) 절을 참고하세요.

### 여러 이미지가 있는 저장소 풀하기(-a, --all-tags) {#all-tags}

기본적으로 `docker pull`은 레지스트리에서 단일 이미지를 풀합니다. 저장소에는 여러 이미지가 포함될 수 있습니다. 저장소의 모든 이미지를 풀하려면 `docker pull`을 사용할 때 `-a`(또는 `--all-tags`) 옵션을 제공합니다.

이 명령은 `ubuntu` 저장소의 모든 이미지를 풀합니다.

```console
$ docker image pull --all-tags ubuntu

Pulling repository ubuntu
ad57ef8d78d7: Download complete
105182bb5e8b: Download complete
511136ea3c5a: Download complete
73bd853d2ea5: Download complete
....

Status: Downloaded newer image for ubuntu
```

풀이 완료되면 `docker image ls` 명령(또는 축약형 `docker images`)을 사용해 풀한 이미지를 확인합니다. 아래 예제는 로컬에 있는 모든 `ubuntu` 이미지를 표시합니다.

```console
$ docker image ls --filter reference=ubuntu
REPOSITORY   TAG       IMAGE ID       CREATED        SIZE
ubuntu       22.04     8a3cdc4d1ad3   3 weeks ago    77.9MB
ubuntu       jammy     8a3cdc4d1ad3   3 weeks ago    77.9MB
ubuntu       24.04     35a88802559d   6 weeks ago    78.1MB
ubuntu       latest    35a88802559d   6 weeks ago    78.1MB
ubuntu       noble     35a88802559d   6 weeks ago    78.1MB
```

### 풀 취소하기

터미널에서 실행 중일 때 `CTRL-c`를 누르는 등의 방법으로 `docker pull` 프로세스를 종료하면 풀 작업이 종료됩니다.

```console
$ docker pull ubuntu

Using default tag: latest
latest: Pulling from library/ubuntu
a3ed95caeb02: Pulling fs layer
236608c7b546: Pulling fs layer
^C
```

데몬과 (풀을 시작한) 클라이언트 사이의 연결이 어떤 이유로든 끊기거나 유실된 경우, 또는 명령을 수동으로 종료한 경우 Engine은 풀 작업을 종료합니다.
