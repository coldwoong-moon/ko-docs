<!-- 원문: https://docs.docker.com/reference/cli/docker/container/pause/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker container pause

| 설명 | 하나 이상의 컨테이너 내 모든 프로세스 일시 중지 |
| - | - |
| **사용법** | `docker container pause CONTAINER [CONTAINER...]` |
| **별칭** | `docker pause` |

## 설명

`docker pause` 명령은 지정한 컨테이너의 모든 프로세스를 일시 중단합니다. Linux에서는 freezer cgroup을 사용합니다. 전통적으로 프로세스를 일시 중단할 때는 `SIGSTOP` 시그널을 사용하며, 이는 일시 중단되는 프로세스가 관찰할 수 있습니다. freezer cgroup을 사용하면 프로세스는 자신이 일시 중단되고 이후 재개된다는 것을 인지하지 못하며 이를 포착할 수도 없습니다. Windows에서는 Hyper-V 컨테이너만 일시 중지할 수 있습니다.

자세한 내용은 [freezer cgroup 문서](https://www.kernel.org/doc/Documentation/cgroup-v1/freezer-subsystem.txt)를 참고하세요.

## 예제

```console
$ docker pause my_container
```
