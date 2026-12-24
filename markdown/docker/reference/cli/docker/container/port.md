<!-- 원문: https://docs.docker.com/reference/cli/docker/container/port/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker container port

| 설명 | 컨테이너의 포트 매핑 또는 특정 매핑 목록 표시 |
| - | - |
| **사용법** | `docker container port CONTAINER [PRIVATE_PORT[/PROTO]]` |
| **별칭** | `docker port` |

## 설명

컨테이너의 포트 매핑 또는 특정 매핑을 나열합니다.

## 예제

### 매핑된 모든 포트 표시

`PRIVATE_PORT`를 지정하지 않으면 매핑된 모든 포트를 확인할 수 있고, 특정 매핑만 확인할 수도 있습니다.

```console
$ docker ps

CONTAINER ID        IMAGE               COMMAND             CREATED             STATUS              PORTS                                            NAMES
b650456536c7        busybox:latest      top                 54 minutes ago      Up 54 minutes       0.0.0.0:1234->9876/tcp, 0.0.0.0:4321->7890/tcp   test

$ docker port test

7890/tcp -> 0.0.0.0:4321
9876/tcp -> 0.0.0.0:1234

$ docker port test 7890/tcp

0.0.0.0:4321

$ docker port test 7890/udp

2014/06/24 11:53:36 Error: No public port '7890/udp' published for test

$ docker port test 7890

0.0.0.0:4321
```
