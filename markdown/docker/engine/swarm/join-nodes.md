<!-- 원문: https://docs.docker.com/engine/swarm/join-nodes/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Swarm에 노드 참가시키기

Swarm을 처음 만들면 단일 Docker Engine이 Swarm 모드로 전환됩니다. Swarm 모드를 최대한 활용하려면 Swarm에 노드를 추가할 수 있습니다.

* 워커 노드를 추가하면 용량이 늘어납니다. Swarm에 서비스를 배포하면 엔진은 워커 노드이든 매니저 노드이든 사용 가능한 노드에 태스크를 스케줄링합니다. Swarm에 워커를 추가하면 매니저의 raft 합의에 영향을 주지 않고 태스크를 처리할 Swarm의 규모를 늘릴 수 있습니다.
* 매니저 노드는 내결함성을 높입니다. 매니저 노드는 Swarm의 오케스트레이션과 클러스터 관리 기능을 수행합니다. 매니저 노드 중에서 단일 리더 노드가 오케스트레이션 작업을 수행합니다. 리더 노드가 내려가면 나머지 매니저 노드가 새 리더를 선출하고 오케스트레이션과 Swarm 상태 유지를 재개합니다. 기본적으로 매니저 노드도 태스크를 실행합니다.

Docker Engine은 `docker swarm join` 명령에 제공한 **참가 토큰(join-token)**에 따라 Swarm에 참가합니다. 노드는 참가할 때만 토큰을 사용합니다. 이후 토큰을 교체해도 기존 Swarm 노드에는 영향을 주지 않습니다. [Swarm 모드에서 Docker Engine 실행하기](swarm-mode.md#view-the-join-command-or-update-a-swarm-join-token)를 참고하세요.

## 워커 노드로 참가하기

워커 노드용 참가 토큰이 포함된 참가 명령을 가져오려면 매니저 노드에서 다음 명령을 실행합니다.

```console
$ docker swarm join-token worker

To add a worker to this swarm, run the following command:

    docker swarm join \
    --token SWMTKN-1-49nj1cmql0jkz5s954yi3oex3nedyz0fb0xx14ie39trti4wxv-8vxv8rssmk743ojnwacrr2e7c \
    192.168.99.100:2377
```

출력에 나온 명령을 워커에서 실행해 Swarm에 참가합니다.

```console
$ docker swarm join \
  --token SWMTKN-1-49nj1cmql0jkz5s954yi3oex3nedyz0fb0xx14ie39trti4wxv-8vxv8rssmk743ojnwacrr2e7c \
  192.168.99.100:2377

This node joined a swarm as a worker.
```

`docker swarm join` 명령은 다음 작업을 수행합니다.

* 현재 노드의 Docker Engine을 Swarm 모드로 전환합니다.
* 매니저에 TLS 인증서를 요청합니다.
* 노드 이름을 머신 호스트 이름으로 지정합니다.
* Swarm 토큰을 기반으로 매니저 수신 주소에서 현재 노드를 Swarm에 참가시킵니다.
* 현재 노드의 가용성을 `Active`로 설정합니다. 즉 스케줄러로부터 태스크를 받을 수 있습니다.
* `ingress` 오버레이 네트워크를 현재 노드로 확장합니다.

## 매니저 노드로 참가하기

`docker swarm join`을 실행하고 매니저 토큰을 전달하면 Docker Engine은 워커와 마찬가지로 Swarm 모드로 전환됩니다. 매니저 노드는 raft 합의에도 참여합니다. 새 노드는 `Reachable` 상태여야 하지만, 기존 매니저가 계속 Swarm의 `Leader`입니다.

Docker는 고가용성을 구현하기 위해 클러스터당 매니저 노드를 3개 또는 5개 두는 것을 권장합니다. Swarm 모드 매니저 노드는 Raft를 사용해 데이터를 공유하므로 매니저 수는 홀수여야 합니다. 매니저 노드의 절반을 초과하는 쿼럼을 사용할 수 있는 한 Swarm은 계속 작동할 수 있습니다.

Swarm 매니저와 Swarm 관리에 대한 자세한 내용은 [Docker Engine Swarm 관리와 유지 관리하기](admin_guide.md)를 참고하세요.

매니저 노드용 참가 토큰이 포함된 참가 명령을 가져오려면 매니저 노드에서 다음 명령을 실행합니다.

```console
$ docker swarm join-token manager

To add a manager to this swarm, run the following command:

    docker swarm join \
    --token SWMTKN-1-61ztec5kyafptydic6jfc1i33t37flcl4nuipzcusor96k7kby-5vy9t8u35tuqm7vh67lrz9xp6 \
    192.168.99.100:2377
```

출력에 나온 명령을 새 매니저 노드에서 실행해 Swarm에 참가시킵니다.

```console
$ docker swarm join \
  --token SWMTKN-1-61ztec5kyafptydic6jfc1i33t37flcl4nuipzcusor96k7kby-5vy9t8u35tuqm7vh67lrz9xp6 \
  192.168.99.100:2377

This node joined a swarm as a manager.
```

## 더 알아보기

* `swarm join` [명령줄 레퍼런스](https://docs.docker.com/reference/cli/docker/swarm/join/)
* [Swarm 모드 튜토리얼](swarm-tutorial/index.md)
