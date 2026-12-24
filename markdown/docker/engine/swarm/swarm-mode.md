<!-- 원문: https://docs.docker.com/engine/swarm/swarm-mode/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Swarm 모드에서 Docker Engine 실행하기

Docker Engine을 처음 설치해 사용하기 시작하면 Swarm 모드는 기본적으로 비활성화되어 있습니다. Swarm 모드를 활성화하면 `docker service` 명령으로 관리하는 서비스 개념을 사용하게 됩니다.

엔진을 Swarm 모드로 실행하는 방법은 두 가지입니다.

* 새 Swarm을 만듭니다. 이 문서에서 다룹니다.
* [기존 Swarm에 참가합니다](join-nodes.md).

로컬 머신에서 엔진을 Swarm 모드로 실행하면 직접 만든 이미지나 사용할 수 있는 다른 이미지를 기반으로 서비스를 만들고 테스트할 수 있습니다. 프로덕션 환경에서 Swarm 모드는 서비스를 계속 실행하고 사용할 수 있게 유지하는 클러스터 관리 기능을 갖춘 내결함성 플랫폼을 제공합니다.

이 지침은 Swarm의 매니저 노드로 사용할 머신에 Docker Engine을 설치했다고 가정합니다.

아직 하지 않았다면 [Swarm 모드 핵심 개념](key-concepts.md)을 읽고 [Swarm 모드 튜토리얼](swarm-tutorial/index.md)을 따라 해 보세요.

## Swarm 만들기

Swarm을 만드는 명령을 실행하면 Docker Engine이 Swarm 모드로 실행되기 시작합니다.

[`docker swarm init`](https://docs.docker.com/reference/cli/docker/swarm/init/)을 실행해 현재 노드에 단일 노드 Swarm을 만듭니다. 엔진은 다음과 같이 Swarm을 설정합니다.

* 현재 노드를 Swarm 모드로 전환합니다.
* `default`라는 Swarm을 만듭니다.
* 현재 노드를 Swarm의 리더 매니저 노드로 지정합니다.
* 노드 이름을 머신 호스트 이름으로 지정합니다.
* 매니저가 활성 네트워크 인터페이스의 `2377`번 포트에서 수신 대기하도록 구성합니다.
* 현재 노드의 가용성을 `Active`로 설정합니다. 즉 스케줄러로부터 태스크를 받을 수 있습니다.
* Swarm과 Swarm에서 실행되는 모든 서비스의 일관된 뷰를 유지하기 위해 Swarm에 참여하는 엔진용 내부 분산 데이터 저장소를 시작합니다.
* 기본적으로 Swarm용 자체 서명 루트 CA를 생성합니다.
* 기본적으로 워커 노드와 매니저 노드가 Swarm에 참가하는 데 사용할 토큰을 생성합니다.
* Swarm 외부에 서비스 포트를 게시하기 위한 `ingress`라는 오버레이 네트워크를 만듭니다.
* 네트워크의 오버레이 기본 IP 주소와 서브넷 마스크를 만듭니다.

`docker swarm init`의 출력에는 Swarm에 새 워커 노드를 참가시킬 때 사용할 연결 명령이 표시됩니다.

```console
$ docker swarm init
Swarm initialized: current node (dxn1zf6l61qsb1josjja83ngz) is now a manager.

To add a worker to this swarm, run the following command:

    docker swarm join \
    --token SWMTKN-1-49nj1cmql0jkz5s954yi3oex3nedyz0fb0xx14ie39trti4wxv-8vxv8rssmk743ojnwacrr2e7c \
    192.168.99.100:2377

To add a manager to this swarm, run 'docker swarm join-token manager' and follow the instructions.
```

### 기본 주소 풀 구성하기

기본적으로 Swarm 모드는 전역 범위(오버레이) 네트워크에 기본 주소 풀 `10.0.0.0/8`을 사용합니다. 서브넷을 지정하지 않은 모든 네트워크는 이 풀에서 서브넷을 순차적으로 할당받습니다. 경우에 따라 네트워크에 다른 기본 IP 주소 풀을 사용하는 것이 바람직할 수 있습니다.

예를 들어 기본 `10.0.0.0/8` 범위가 네트워크에서 이미 할당된 주소 공간과 충돌하면, Swarm 사용자가 `--subnet` 명령으로 각 서브넷을 지정하지 않아도 네트워크가 다른 범위를 사용하게 하는 것이 바람직합니다.

사용자 지정 기본 주소 풀을 구성하려면 Swarm을 초기화할 때 `--default-addr-pool` 명령줄 옵션을 사용해 풀을 정의해야 합니다. 이 명령줄 옵션은 CIDR 표기법으로 서브넷 마스크를 정의합니다. Swarm용 사용자 지정 주소 풀을 만들려면 기본 주소 풀을 하나 이상 정의해야 하며, 선택적으로 기본 주소 풀 서브넷 마스크를 정의할 수 있습니다. 예를 들어 `10.0.0.0/27`의 경우 `27` 값을 사용합니다.

Docker는 `--default-addr-pool` 옵션으로 지정한 주소 범위에서 서브넷 주소를 할당합니다. 예를 들어 명령줄 옵션 `--default-addr-pool 10.10.0.0/16`은 Docker가 그 `/16` 주소 범위에서 서브넷을 할당한다는 것을 나타냅니다. `--default-addr-pool-mask-len`을 지정하지 않거나 명시적으로 24로 설정하면 `10.10.X.0/24` 형식의 `/24` 네트워크 256개가 만들어집니다.

서브넷 범위는 `--default-addr-pool`(예: `10.10.0.0/16`)에서 가져옵니다. 여기서 크기 16은 해당 `default-addr-pool` 범위 안에서 만들 수 있는 네트워크 수를 나타냅니다. `--default-addr-pool` 옵션은 여러 번 사용할 수 있으며, 각 옵션은 docker가 오버레이 서브넷에 사용할 추가 주소를 제공합니다.

명령의 형식은 다음과 같습니다.

```console
$ docker swarm init --default-addr-pool <IP range in CIDR> [--default-addr-pool <IP range in CIDR> --default-addr-pool-mask-length <CIDR value>]
```

`10.20.0.0` 네트워크에 /16(클래스 B) 기본 IP 주소 풀을 만드는 명령은 다음과 같습니다.

```console
$ docker swarm init --default-addr-pool 10.20.0.0/16
```

`10.20.0.0`과 `10.30.0.0` 네트워크에 `/16`(클래스 B) 기본 IP 주소 풀을 만들고 각 네트워크에 `/26` 서브넷 마스크를 만드는 명령은 다음과 같습니다.

```console
$ docker swarm init --default-addr-pool 10.20.0.0/16 --default-addr-pool 10.30.0.0/16 --default-addr-pool-mask-length 26
```

이 예에서 `docker network create -d overlay net1`을 실행하면 `net1`에 `10.20.0.0/26` 서브넷이 할당되고, `docker network create -d overlay net2`를 실행하면 `net2`에 `10.20.0.64/26` 서브넷이 할당됩니다. 모든 서브넷이 소진될 때까지 이런 방식이 계속됩니다.

자세한 내용은 다음 페이지를 참고하세요.

- 기본 주소 풀 사용에 대한 자세한 내용은 [Swarm 네트워킹](networking.md)
- `--default-addr-pool` 플래그에 대한 자세한 내용은 `docker swarm init` [CLI 레퍼런스](https://docs.docker.com/reference/cli/docker/swarm/init/)

### 알림 주소 구성하기

매니저 노드는 알림 주소(advertise address)를 사용해 Swarm의 다른 노드가 Swarmkit API와 오버레이 네트워킹에 접근할 수 있게 합니다. Swarm의 다른 노드는 알림 주소로 매니저 노드에 접근할 수 있어야 합니다.

알림 주소를 지정하지 않으면 Docker는 시스템에 단일 IP 주소가 있는지 확인합니다. 그렇다면 Docker는 기본적으로 수신 포트 `2377`과 함께 그 IP 주소를 사용합니다. 시스템에 IP 주소가 여러 개 있으면 매니저 간 통신과 오버레이 네트워킹을 활성화하기 위해 올바른 `--advertise-addr`을 지정해야 합니다.

```console
$ docker swarm init --advertise-addr <MANAGER-IP>
```

다른 노드가 첫 번째 매니저 노드에 도달하는 주소가 매니저가 자신의 주소로 인식하는 주소와 다른 경우에도 `--advertise-addr`을 지정해야 합니다. 예를 들어 여러 리전에 걸친 클라우드 설정에서 호스트에는 리전 안에서 접근하기 위한 내부 주소와 리전 외부에서 접근하는 데 사용하는 외부 주소가 모두 있습니다. 이 경우 노드가 나중에 연결하는 다른 노드에 이 정보를 전파할 수 있도록 `--advertise-addr`로 외부 주소를 지정합니다.

알림 주소에 대한 자세한 내용은 `docker swarm init` [CLI 레퍼런스](https://docs.docker.com/reference/cli/docker/swarm/init/)를 참고하세요.

### 참가 명령 보기 또는 Swarm 참가 토큰 업데이트하기

노드가 Swarm에 참가하려면 시크릿 토큰이 필요합니다. 워커 노드용 토큰은 매니저 노드용 토큰과 다릅니다. 노드는 Swarm에 참가하는 순간에만 참가 토큰을 사용합니다. 노드가 이미 Swarm에 참가한 다음에 참가 토큰을 교체해도 노드의 Swarm 멤버십에는 영향을 주지 않습니다. 토큰을 교체하면 Swarm에 참가하려는 새 노드가 이전 토큰을 사용할 수 없게 됩니다.

워커 노드용 참가 토큰이 포함된 참가 명령을 가져오려면 다음을 실행합니다.

```console
$ docker swarm join-token worker

To add a worker to this swarm, run the following command:

    docker swarm join \
    --token SWMTKN-1-49nj1cmql0jkz5s954yi3oex3nedyz0fb0xx14ie39trti4wxv-8vxv8rssmk743ojnwacrr2e7c \
    192.168.99.100:2377

This node joined a swarm as a worker.
```

매니저 노드용 참가 명령과 토큰을 보려면 다음을 실행합니다.

```console
$ docker swarm join-token manager

To add a manager to this swarm, run the following command:

    docker swarm join \
    --token SWMTKN-1-59egwe8qangbzbqb3ryawxzk3jn97ifahlsrw01yar60pmkr90-bdjfnkcflhooyafetgjod97sz \
    192.168.99.100:2377
```

토큰만 출력하려면 `--quiet` 플래그를 전달합니다.

```console
$ docker swarm join-token --quiet worker

SWMTKN-1-49nj1cmql0jkz5s954yi3oex3nedyz0fb0xx14ie39trti4wxv-8vxv8rssmk743ojnwacrr2e7c
```

참가 토큰은 Swarm에 참가하는 데 필요한 시크릿이므로 주의해서 다루세요. 특히 시크릿을 버전 관리에 체크인하는 것은 나쁜 관행입니다. 애플리케이션 소스 코드에 접근할 수 있는 누구나 Swarm에 새 노드를 추가할 수 있기 때문입니다. 매니저 토큰은 새 매니저 노드가 참가해 전체 Swarm을 제어할 수 있게 하므로 특히 민감합니다.

다음과 같은 상황에서는 참가 토큰을 교체하는 것이 좋습니다.

* 토큰이 실수로 버전 관리 시스템에 체크인되었거나, 그룹 채팅에 올라갔거나, 로그에 출력된 경우
* 노드가 침해된 것으로 의심되는 경우
* 새 노드가 Swarm에 참가할 수 없도록 보장하려는 경우

또한 Swarm 참가 토큰을 포함한 모든 시크릿에 정기적인 교체 일정을 시행하는 것이 모범 사례입니다. 최소 6개월마다 토큰을 교체하는 것이 좋습니다.

이전 토큰을 무효화하고 새 토큰을 생성하려면 `swarm join-token --rotate`를 실행합니다. `worker` 노드와 `manager` 노드 중 어느 쪽의 토큰을 교체할지 지정합니다.

```console
$ docker swarm join-token  --rotate worker

To add a worker to this swarm, run the following command:

    docker swarm join \
    --token SWMTKN-1-2kscvs0zuymrsc9t0ocyy1rdns9dhaodvpl639j2bqx55uptag-ebmn5u927reawo27s3azntd44 \
    192.168.99.100:2377
```

## 더 알아보기

* [Swarm에 노드 참가시키기](join-nodes.md)
* `swarm init` [명령줄 레퍼런스](https://docs.docker.com/reference/cli/docker/swarm/init/)
* [Swarm 모드 튜토리얼](swarm-tutorial/index.md)
