<!-- 원문: https://docs.docker.com/engine/cli/filter/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 명령 필터링하기

`--filter` 플래그를 사용해 명령의 범위를 지정할 수 있습니다. 필터링하면 명령은 지정한 패턴과 일치하는 항목만 포함합니다.

## 필터 사용하기

`--filter` 플래그는 연산자로 구분된 키-값 쌍을 받습니다.

```console
$ docker COMMAND --filter "KEY=VALUE"
```

키는 필터링할 필드를 나타냅니다. 값은 지정한 필드가 일치해야 하는 패턴입니다. 연산자는 같음(`=`)이나 같지 않음(`!=`)일 수 있습니다.

예를 들어 `docker images --filter reference=alpine` 명령은 `docker images` 명령의 출력을 필터링해 `alpine` 이미지만 출력합니다.

```console
$ docker images
REPOSITORY   TAG       IMAGE ID       CREATED          SIZE
ubuntu       24.04     33a5cc25d22c   36 minutes ago   101MB
ubuntu       22.04     152dc042452c   36 minutes ago   88.1MB
alpine       3.21      a8cbb8c69ee7   40 minutes ago   8.67MB
alpine       latest    7144f7bab3d4   40 minutes ago   11.7MB
busybox      uclibc    3e516f71d880   48 minutes ago   2.4MB
busybox      glibc     7338d0c72c65   48 minutes ago   6.09MB
$ docker images --filter reference=alpine
REPOSITORY   TAG       IMAGE ID       CREATED          SIZE
alpine       3.21      a8cbb8c69ee7   40 minutes ago   8.67MB
alpine       latest    7144f7bab3d4   40 minutes ago   11.7MB
```

사용할 수 있는 필드(이 경우 `reference`)는 실행하는 명령에 따라 다릅니다. 일부 필터는 정확한 일치를 요구합니다. 다른 필터는 부분 일치를 처리합니다. 일부 필터에서는 정규식을 사용할 수 있습니다.

각 명령이 지원하는 필터링 기능에 대해 알아보려면 각 명령의 [CLI 레퍼런스 설명](#reference)을 참고하세요.

## 필터 결합하기

여러 `--filter` 플래그를 전달해 여러 필터를 결합할 수 있습니다. 다음 예는 `alpine:latest`나 `busybox`와 일치하는 모든 이미지를 출력하는 방법을 보여 주며, 논리적 `OR`입니다.

```console
$ docker images
REPOSITORY   TAG       IMAGE ID       CREATED       SIZE
ubuntu       24.04     33a5cc25d22c   2 hours ago   101MB
ubuntu       22.04     152dc042452c   2 hours ago   88.1MB
alpine       3.21      a8cbb8c69ee7   2 hours ago   8.67MB
alpine       latest    7144f7bab3d4   2 hours ago   11.7MB
busybox      uclibc    3e516f71d880   2 hours ago   2.4MB
busybox      glibc     7338d0c72c65   2 hours ago   6.09MB
$ docker images --filter reference=alpine:latest --filter=reference=busybox
REPOSITORY   TAG       IMAGE ID       CREATED       SIZE
alpine       latest    7144f7bab3d4   2 hours ago   11.7MB
busybox      uclibc    3e516f71d880   2 hours ago   2.4MB
busybox      glibc     7338d0c72c65   2 hours ago   6.09MB
```

### 여러 부정 필터

일부 명령은 [레이블](../manage-resources/labels.md)에 대한 부정 필터를 지원합니다. 부정 필터는 지정한 패턴과 일치하지 않는 결과만 고려합니다. 다음 명령은 `foo` 레이블이 지정되지 않은 모든 컨테이너를 정리합니다.

```console
$ docker container prune --filter "label!=foo"
```

여러 부정 레이블 필터를 결합할 때는 주의할 점이 있습니다. 여러 부정 필터는 논리적 `AND`인 단일 부정 제약 조건을 만듭니다. 다음 명령은 `foo`와 `bar` 레이블이 모두 지정된 컨테이너를 제외한 모든 컨테이너를 정리합니다. `foo`나 `bar` 가운데 하나만 레이블로 지정된 컨테이너는 정리됩니다.

```console
$ docker container prune --filter "label!=foo" --filter "label!=bar"
```

## 레퍼런스

명령 필터링에 대한 자세한 내용은 `--filter` 플래그를 지원하는 명령의 CLI 레퍼런스 설명을 참고하세요.

- [`docker config ls`](https://docs.docker.com/reference/cli/docker/config/ls/)
- [`docker container prune`](https://docs.docker.com/reference/cli/docker/container/prune/)
- [`docker image prune`](https://docs.docker.com/reference/cli/docker/image/prune/)
- [`docker image ls`](https://docs.docker.com/reference/cli/docker/image/ls/)
- [`docker network ls`](https://docs.docker.com/reference/cli/docker/network/ls/)
- [`docker network prune`](https://docs.docker.com/reference/cli/docker/network/prune/)
- [`docker node ls`](https://docs.docker.com/reference/cli/docker/node/ls/)
- [`docker node ps`](https://docs.docker.com/reference/cli/docker/node/ps/)
- [`docker plugin ls`](https://docs.docker.com/reference/cli/docker/plugin/ls/)
- [`docker container ls`](https://docs.docker.com/reference/cli/docker/container/ls/)
- [`docker search`](https://docs.docker.com/reference/cli/docker/search/)
- [`docker secret ls`](https://docs.docker.com/reference/cli/docker/secret/ls/)
- [`docker service ls`](https://docs.docker.com/reference/cli/docker/service/ls/)
- [`docker service ps`](https://docs.docker.com/reference/cli/docker/service/ps/)
- [`docker stack ps`](https://docs.docker.com/reference/cli/docker/stack/ps/)
- [`docker system prune`](https://docs.docker.com/reference/cli/docker/system/prune/)
- [`docker volume ls`](https://docs.docker.com/reference/cli/docker/volume/ls/)
- [`docker volume prune`](https://docs.docker.com/reference/cli/docker/volume/prune/)
