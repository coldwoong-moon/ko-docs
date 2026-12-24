<!-- 원문: https://docs.docker.com/reference/cli/docker/swarm/unlock-key/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker swarm unlock-key

| 설명 | 잠금 해제 키 관리 |
| - | - |
| **사용법** | `docker swarm unlock-key [OPTIONS]` |

(Swarm) 이 명령은 Swarm 오케스트레이터에서 작동합니다.

## 설명

잠금 해제 키는 Docker 데몬이 다시 시작된 후 매니저의 잠금을 해제하는 데 필요한 비밀 키입니다. 이 키는 swarm에 자동 잠금 기능이 활성화된 경우에만 사용됩니다.

`swarm unlock-key`를 사용해 잠금 해제 키를 확인하거나 교체할 수 있습니다. 키를 확인하려면 인수 없이 `docker swarm unlock-key` 명령을 실행합니다.

!!! note "Note"

    이 명령은 클러스터 관리 명령이며 swarm 매니저 노드에서 실행해야 합니다. 매니저와 워커에 대해 알아보려면 문서의 [Swarm 모드 섹션](../../../../engine/swarm/index.md)을 참고하세요.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`-q, --quiet`](#quiet) |  | 토큰만 표시 |
| [`--rotate`](#rotate) |  | 잠금 해제 키 교체 |

## 예제

```console
$ docker swarm unlock-key

To unlock a swarm manager after it restarts, run the `docker swarm unlock`
command and provide the following key:

    SWMKEY-1-aabbccdd00112233aabbccdd00112233aabbccdd00112233aa-aabbccdd00112233...

Remember to store this key in a password manager, since without it you
will not be able to restart the manager.
```

잠금 해제 키를 무작위로 생성된 새 키로 교체하려면 `--rotate` 플래그를 사용합니다.

```console
$ docker swarm unlock-key --rotate

Successfully rotated manager unlock key.

To unlock a swarm manager after it restarts, run the `docker swarm unlock`
command and provide the following key:

    SWMKEY-1-aabbccdd00112233aabbccdd00112233aabbccdd00112233aa-aabbccdd00112233...

Remember to store this key in a password manager, since without it you
will not be able to restart the manager.
```

`-q`(또는 `--quiet`) 플래그는 키만 출력합니다.

```console
$ docker swarm unlock-key -q

SWMKEY-1-aabbccdd00112233aabbccdd00112233aabbccdd00112233aa-aabbccdd00112233...
```

### `--rotate` {#rotate}

이 플래그는 잠금 해제 키를 무작위로 생성된 새 키로 교체합니다. 이전 잠금 해제 키는 더 이상 허용되지 않습니다.

### `--quiet` {#quiet}

지침 없이 잠금 해제 키만 출력합니다.
