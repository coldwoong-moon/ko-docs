<!-- 원문: https://docs.docker.com/reference/cli/docker/container/rm/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker container rm

| 설명 | 하나 이상의 컨테이너 제거 |
| - | - |
| **사용법** | `docker container rm [OPTIONS] CONTAINER [CONTAINER...]` |
| **별칭** | `docker container remove` `docker rm` |

## 설명

하나 이상의 컨테이너를 제거합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`-f, --force`](#force) |  | 실행 중인 컨테이너 강제 제거(SIGKILL 사용) |
| [`-l, --link`](#link) |  | 지정한 링크 제거 |
| [`-v, --volumes`](#volumes) |  | 컨테이너와 연결된 익명 볼륨 제거 |

## 예제

### 컨테이너 제거

이는 링크 `/redis`로 참조되는 컨테이너를 제거합니다.

```console
$ docker rm /redis

/redis
```

### 기본 브리지 네트워크에서 `--link`로 지정한 링크 제거(--link) {#link}

이는 기본 브리지 네트워크에서 `/webapp`과 `/redis` 컨테이너 사이의 기반 링크를 제거하여, 두 컨테이너 간의 모든 네트워크 통신을 제거합니다. `--link`를 사용자 지정 네트워크와 함께 사용하는 경우에는 적용되지 않습니다.

```console
$ docker rm --link /webapp/redis

/webapp/redis
```

### 실행 중인 컨테이너 강제 제거(--force) {#force}

이 명령은 실행 중인 컨테이너를 강제로 제거합니다.

```console
$ docker rm --force redis

redis
```

링크 `redis`로 참조되는 컨테이너 안의 메인 프로세스가 `SIGKILL`을 받은 다음 컨테이너가 제거됩니다.

### 중지된 모든 컨테이너 제거

중지된 모든 컨테이너를 제거하려면 [`docker container prune`](prune.md) 명령을 사용합니다. 사용하지 않는 컨테이너와 함께 (사용하지 않는) 이미지 및 네트워크 같은 다른 Docker 리소스까지 제거하려면 [`docker system prune`](../system/prune.md) 명령을 참고하세요.

또는 `-q` / `--quiet` 옵션과 함께 `docker ps`를 사용하여 제거할 컨테이너 ID 목록을 생성하고, 그 목록을 `docker rm` 명령의 인수로 사용할 수 있습니다.

명령을 조합하면 더 유연할 수 있지만, 셸이 제공하는 기능에 의존하므로 이식성이 떨어지고 사용하는 셸에 따라 정확한 구문이 다를 수 있습니다. Windows에서 이 방식을 사용하려면 PowerShell이나 Bash 사용을 고려하세요.

아래 예제는 `docker ps -q`를 사용하여 종료된(`--filter status=exited`) 모든 컨테이너의 ID를 출력하고, `docker rm` 명령으로 해당 컨테이너를 제거합니다.

```console
$ docker rm $(docker ps --filter status=exited -q)
```

또는 `xargs` Linux 유틸리티를 사용합니다.

```console
$ docker ps --filter status=exited -q | xargs docker rm
```

### 컨테이너와 볼륨 제거(-v, --volumes) {#volumes}

```console
$ docker rm --volumes redis
redis
```

이 명령은 컨테이너와 연결된 모든 볼륨을 제거합니다. 이름을 지정한 볼륨은 제거되지 않는다는 점에 유의하세요.

### 컨테이너를 제거하고 볼륨을 선택적으로 제거

```console
$ docker create -v awesome:/foo -v /bar --name hello redis
hello

$ docker rm -v hello
```

이 예제에서 `/foo`의 볼륨은 그대로 유지되지만 `/bar`의 볼륨은 제거됩니다. `--volumes-from`으로 상속된 볼륨에도 같은 동작이 적용됩니다.
