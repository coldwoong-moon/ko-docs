<!-- 원문: https://docs.docker.com/reference/cli/docker/compose/top/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker compose top

| 설명 | 실행 중인 프로세스 표시 |
| - | - |
| **사용법** | `docker compose top [SERVICES...]` |

## 설명

실행 중인 프로세스를 표시합니다.

## 예제

```console
$ docker compose top
example_foo_1
UID    PID      PPID     C    STIME   TTY   TIME       CMD
root   142353   142331   2    15:33   ?     00:00:00   ping localhost -c 5
```
