<!-- 원문: https://docs.docker.com/reference/cli/docker/container/unpause/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker container unpause

| 설명 | 하나 이상의 컨테이너에 있는 모든 프로세스의 일시 중지 해제 |
| - | - |
| **사용법** | `docker container unpause CONTAINER [CONTAINER...]` |
| **별칭** | `docker unpause` |

## 설명

`docker unpause` 명령은 지정한 컨테이너에 있는 모든 프로세스의 일시 중지를 해제합니다. Linux에서는 freezer cgroup을 사용해 이 작업을 수행합니다.

자세한 내용은 [freezer cgroup 문서](https://www.kernel.org/doc/Documentation/cgroup-v1/freezer-subsystem.txt)를 참고하세요.

## 예제

```console
$ docker unpause my_container
my_container
```
