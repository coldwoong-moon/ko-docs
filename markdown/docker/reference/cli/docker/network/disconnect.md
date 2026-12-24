<!-- 원문: https://docs.docker.com/reference/cli/docker/network/disconnect/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker network disconnect

| 설명 | 네트워크에서 컨테이너 연결 해제 |
| - | - |
| **사용법** | `docker network disconnect [OPTIONS] NETWORK CONTAINER` |

## 설명

네트워크에서 컨테이너의 연결을 해제합니다. 네트워크에서 연결을 해제하려면 컨테이너가 실행 중이어야 합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-f, --force` |  | 네트워크에서 컨테이너의 연결 강제 해제 |

## 예제

```console
$ docker network disconnect multi-host-network container1
```
