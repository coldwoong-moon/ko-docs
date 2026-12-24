<!-- 원문: https://docs.docker.com/reference/cli/docker/stack/rm/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker stack rm

| 설명 | 하나 이상의 스택 제거 |
| - | - |
| **사용법** | `docker stack rm [OPTIONS] STACK [STACK...]` |
| **별칭** | `docker stack remove` `docker stack down` |

(Swarm) 이 명령은 Swarm 오케스트레이터에서 작동합니다.

## 설명

swarm에서 스택을 제거합니다.

!!! note "Note"

    이 명령은 클러스터 관리 명령이며 swarm 매니저 노드에서 실행해야 합니다. 매니저와 워커에 대해 알아보려면 문서의 [Swarm 모드 섹션](../../../../engine/swarm/index.md)을 참고하세요.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-d, --detach` | `true` | 스택 제거를 기다리지 않음 |

## 예제

### 스택 제거하기

이렇게 하면 이름이 `myapp`인 스택이 제거됩니다. 스택과 연결된 서비스, 네트워크, 시크릿도 제거됩니다.

```console
$ docker stack rm myapp

Removing service myapp_redis
Removing service myapp_web
Removing service myapp_lb
Removing network myapp_default
Removing network myapp_frontend
```

### 여러 스택 제거하기

이렇게 하면 지정한 모든 스택인 `myapp`과 `vossibility`가 제거됩니다. 지정한 모든 스택과 연결된 서비스, 네트워크, 시크릿도 제거됩니다.

```console
$ docker stack rm myapp vossibility

Removing service myapp_redis
Removing service myapp_web
Removing service myapp_lb
Removing network myapp_default
Removing network myapp_frontend
Removing service vossibility_nsqd
Removing service vossibility_logstash
Removing service vossibility_elasticsearch
Removing service vossibility_kibana
Removing service vossibility_ghollector
Removing service vossibility_lookupd
Removing network vossibility_default
Removing network vossibility_vossibility
```
