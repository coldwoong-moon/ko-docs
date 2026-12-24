<!-- 원문: https://docs.docker.com/reference/cli/docker/volume/create/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker volume create

| 설명 | 볼륨 생성 |
| - | - |
| **사용법** | `docker volume create [OPTIONS] [VOLUME]` |

## 설명

컨테이너가 사용하고 데이터를 저장할 수 있는 새 볼륨을 생성합니다. 이름을 지정하지 않으면 Docker가 무작위 이름을 생성합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--availability` | `active` | (API 1.42+) (Swarm) 클러스터 볼륨 가용성(`active`, `pause`, `drain`) |
| `-d, --driver` | `local` | 볼륨 드라이버 이름 지정 |
| `--group` |  | (API 1.42+) (Swarm) 클러스터 볼륨 그룹(클러스터 볼륨) |
| `--label` |  | 볼륨의 메타데이터 설정 |
| `--limit-bytes` |  | (API 1.42+) (Swarm) 클러스터 볼륨의 최소 크기(바이트) |
| [`-o, --opt`](#opt) |  | 드라이버별 옵션 설정 |
| `--required-bytes` |  | (API 1.42+) (Swarm) 클러스터 볼륨의 최대 크기(바이트) |
| `--scope` | `single` | (API 1.42+) (Swarm) 클러스터 볼륨 접근 범위(`single`, `multi`) |
| `--secret` |  | (API 1.42+) (Swarm) 클러스터 볼륨 시크릿 |
| `--sharing` | `none` | (API 1.42+) (Swarm) 클러스터 볼륨 접근 공유(`none`, `readonly`, `onewriter`, `all`) |
| `--topology-preferred` |  | (API 1.42+) (Swarm) 클러스터 볼륨이 우선적으로 위치할 토폴로지 |
| `--topology-required` |  | (API 1.42+) (Swarm) 클러스터 볼륨에 접근할 수 있어야 하는 토폴로지 |
| `--type` | `block` | (API 1.42+) (Swarm) 클러스터 볼륨 접근 유형(`mount`, `block`) |

## 예제

볼륨을 생성한 다음 이를 사용하도록 컨테이너를 구성합니다.

```console
$ docker volume create hello

hello

$ docker run -d -v hello:/world busybox ls /world
```

마운트는 컨테이너의 `/world` 디렉터리 안에 생성됩니다. Docker는 컨테이너 내부의 마운트 지점에 상대 경로를 지원하지 않습니다.

여러 컨테이너가 같은 볼륨을 사용할 수 있습니다. 두 컨테이너가 공유 데이터에 접근해야 하는 경우에 유용합니다. 예를 들어 한 컨테이너는 데이터를 쓰고 다른 컨테이너는 데이터를 읽는 경우입니다.

볼륨 이름은 드라이버 간에 고유해야 합니다. 즉, 서로 다른 두 드라이버에 같은 볼륨 이름을 사용할 수 없습니다. 이름이 같은 볼륨 두 개를 생성하려고 하면 오류가 발생합니다.

```console
A volume named  "hello"  already exists with the "some-other" driver. Choose a different volume name.
```

현재 드라이버에서 이미 사용 중인 볼륨 이름을 지정하면 Docker는 기존 볼륨을 재사용하려는 것으로 간주하고 오류를 반환하지 않습니다.

### 드라이버별 옵션(-o, --opt) {#opt}

일부 볼륨 드라이버는 볼륨 생성을 사용자 지정하는 옵션을 받을 수 있습니다. 드라이버 옵션을 전달하려면 `-o` 또는 `--opt` 플래그를 사용합니다.

```console
$ docker volume create --driver fake \
    --opt tardis=blue \
    --opt timey=wimey \
    foo
```

이러한 옵션은 볼륨 드라이버에 직접 전달됩니다. 볼륨 드라이버에 따라 옵션이 다르게 동작할 수 있으며 아무 동작도 하지 않을 수도 있습니다.

내장 `local` 드라이버는 Windows에서 옵션을 받지 않습니다. Linux와 Docker Desktop에서 `local` 드라이버는 Linux `mount` 명령과 비슷한 옵션을 받습니다. `--opt` 플래그를 여러 번 전달하여 여러 옵션을 제공할 수 있습니다. 일부 `mount` 옵션(예: `o` 옵션)은 쉼표로 구분된 옵션 목록을 받을 수 있습니다. 사용 가능한 마운트 옵션의 전체 목록은 [여기](https://man7.org/linux/man-pages/man8/mount.8.html)에서 확인할 수 있습니다.

예를 들어 다음은 크기가 100메가바이트이고 `uid`가 1000인 `foo`라는 `tmpfs` 볼륨을 생성합니다.

```console
$ docker volume create --driver local \
    --opt type=tmpfs \
    --opt device=tmpfs \
    --opt o=size=100m,uid=1000 \
    foo
```

다음은 `btrfs`를 사용하는 다른 예시입니다.

```console
$ docker volume create --driver local \
    --opt type=btrfs \
    --opt device=/dev/sda2 \
    foo
```

다음은 `nfs`를 사용해 `192.168.1.1`의 `/path/to/dir`을 `rw` 모드로 마운트하는 다른 예시입니다.

```console
$ docker volume create --driver local \
    --opt type=nfs \
    --opt o=addr=192.168.1.1,rw \
    --opt device=:/path/to/dir \
    foo
```
