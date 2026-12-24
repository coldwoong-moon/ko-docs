<!-- 원문: https://docs.docker.com/reference/cli/docker/service/rollback/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker service rollback

| 설명 | 서비스 구성의 변경 사항 되돌리기 |
| - | - |
| **사용법** | `docker service rollback [OPTIONS] SERVICE` |

(Swarm) 이 명령은 Swarm 오케스트레이터에서 작동합니다.

## 설명

swarm에서 지정한 서비스를 이전 버전으로 롤백합니다.

!!! note "Note"

    이 명령은 클러스터 관리 명령이며 swarm 매니저 노드에서 실행해야 합니다. 매니저와 워커에 대해 알아보려면 문서의 [Swarm 모드 섹션](../../../../engine/swarm/index.md)을 참고하세요.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-d, --detach` |  | (API 1.29+) 서비스가 수렴할 때까지 기다리지 않고 즉시 종료 |
| `-q, --quiet` |  | 진행 상황 출력 숨기기 |

## 예제

### 서비스의 이전 버전으로 롤백하기

`docker service rollback` 명령을 사용해 서비스를 이전 버전으로 롤백합니다. 이 명령을 실행하면 서비스는 가장 최근의 `docker service update` 명령 이전에 적용되어 있던 구성으로 되돌아갑니다.

다음 예시는 레플리카가 하나인 서비스를 생성하고, 레플리카 세 개를 사용하도록 서비스를 업데이트한 다음, 레플리카가 하나인 이전 버전으로 서비스를 롤백합니다.

레플리카가 하나인 서비스를 생성합니다.

```console
$ docker service create --name my-service -p 8080:80 nginx:alpine
```

서비스가 레플리카 하나로 실행 중인지 확인합니다.

```console
$ docker service ls

ID                  NAME                MODE                REPLICAS            IMAGE               PORTS
xbw728mf6q0d        my-service          replicated          1/1                 nginx:alpine        *:8080->80/tcp
```

레플리카 세 개를 사용하도록 서비스를 업데이트합니다.

```console
$ docker service update --replicas=3 my-service

$ docker service ls

ID                  NAME                MODE                REPLICAS            IMAGE               PORTS
xbw728mf6q0d        my-service          replicated          3/3                 nginx:alpine        *:8080->80/tcp
```

이제 서비스를 이전 버전으로 롤백하고 다시 레플리카 하나로 실행 중인지 확인합니다.

```console
$ docker service rollback my-service

$ docker service ls

ID                  NAME                MODE                REPLICAS            IMAGE               PORTS
xbw728mf6q0d        my-service          replicated          1/1                 nginx:alpine        *:8080->80/tcp
```
