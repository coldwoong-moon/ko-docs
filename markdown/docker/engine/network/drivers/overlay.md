<!-- 원문: https://docs.docker.com/engine/network/drivers/overlay/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 오버레이 네트워크 드라이버

`overlay` 네트워크 드라이버는 여러 Docker 데몬 호스트 간에 분산 네트워크를 만듭니다. 이 네트워크는 호스트별 네트워크 위에 놓이며(겹쳐지며), 암호화가 활성화되어 있으면 연결된 컨테이너가 안전하게 통신할 수 있게 합니다. Docker는 각 패킷을 올바른 Docker 데몬 호스트와 올바른 대상 컨테이너로 라우팅하는 작업을 투명하게 처리합니다.

사용자 정의 `bridge` 네트워크를 만드는 것과 같은 방식으로 `docker network create`를 사용해 사용자 정의 `overlay` 네트워크를 만들 수 있습니다. 서비스나 컨테이너는 한 번에 둘 이상의 네트워크에 연결할 수 있습니다. 서비스나 컨테이너는 각각 연결된 네트워크를 통해서만 통신할 수 있습니다.

오버레이 네트워크는 Swarm 서비스 간의 연결을 만드는 데 자주 사용되지만, 서로 다른 호스트에서 실행되는 독립 실행형 컨테이너를 연결하는 데도 사용할 수 있습니다. 독립 실행형 컨테이너를 사용할 때도 호스트 간의 연결을 설정하려면 Swarm 모드를 사용해야 합니다.

이 페이지에서는 일반적인 오버레이 네트워크와 독립 실행형 컨테이너에서 사용하는 경우를 설명합니다. Swarm 서비스용 오버레이에 대한 자세한 내용은 [Swarm 서비스 네트워크 관리하기](../../swarm/networking.md)를 참고하세요.

## 요구 사항

독립 실행형 컨테이너를 연결하는 경우에도 오버레이 네트워크를 사용하려면 Docker 호스트가 스웜의 일부여야 합니다. 참여하는 호스트 간에 다음 포트가 열려 있어야 합니다.

| 포트                   | 설명 |
| :--------------------- | :--- |
| `2377/tcp`             | 기본 Swarm 제어 플레인 포트이며, [`docker swarm join --listen-addr`](https://docs.docker.com/reference/cli/docker/swarm/join/#listen-addr)로 구성할 수 있습니다. |
| `4789/udp`             | 기본 오버레이 트래픽 포트이며, [`docker swarm init --data-path-port`](https://docs.docker.com/reference/cli/docker/swarm/init/#data-path-port)로 구성할 수 있습니다. |
| `7946/tcp`, `7946/udp` | 노드 간 통신에 사용되며 구성할 수 없습니다. |

## 오버레이 네트워크 만들기

다른 Docker 호스트의 컨테이너가 연결할 수 있는 오버레이 네트워크를 만들려면 다음 명령을 실행합니다.

```console
$ docker network create -d overlay --attachable my-attachable-overlay
```

`--attachable` 옵션을 사용하면 독립 실행형 컨테이너와 Swarm 서비스가 모두 오버레이 네트워크에 연결할 수 있습니다. `--attachable`이 없으면 Swarm 서비스만 네트워크에 연결할 수 있습니다.

IP 주소 범위, 서브넷, 게이트웨이, 다른 옵션을 지정할 수 있습니다. 자세한 내용은 `docker network create --help`를 참고하세요.

## 오버레이 네트워크의 트래픽 암호화하기

오버레이 네트워크를 통해 전송되는 애플리케이션 데이터를 암호화하려면 `--opt encrypted` 플래그를 사용합니다.

```console
$ docker network create \
  --opt encrypted \
  --driver overlay \
  --attachable \
  my-attachable-multi-host-network
```

그러면 VXLAN(Virtual Extensible LAN) 수준에서 IPsec 암호화가 활성화됩니다. 이 암호화는 무시할 수 없는 성능 저하를 일으키므로 프로덕션에서 사용하기 전에 이 옵션을 테스트해야 합니다.

!!! warning "Warning"

    Windows 컨테이너를 암호화된 오버레이 네트워크에 연결하지 마세요.

    Windows에서는 오버레이 네트워크 암호화가 지원되지 않습니다. Windows 호스트가 암호화된 오버레이 네트워크에 연결하려고 해도 Swarm은 오류를 보고하지 않지만, Windows 컨테이너의 네트워킹은 다음과 같은 영향을 받습니다.

    - Windows 컨테이너는 네트워크의 Linux 컨테이너와 통신할 수 없습니다.
    - 네트워크의 Windows 컨테이너 간 데이터 트래픽은 암호화되지 않습니다.

## 오버레이 네트워크에 컨테이너 연결하기

오버레이 네트워크에 컨테이너를 추가하면 개별 Docker 데몬 호스트에 라우팅을 설정하지 않고도 다른 컨테이너와 통신할 수 있습니다. 이를 위한 전제 조건은 호스트가 같은 Swarm에 참여했어야 한다는 것입니다.

`busybox` 컨테이너로 `multi-host-network`라는 오버레이 네트워크에 참여하려면 다음과 같이 합니다.

```console
$ docker run --network multi-host-network busybox sh
```

!!! note "Note"

    오버레이 네트워크가 연결 가능(`--attachable` 플래그로 생성)한 경우에만 동작합니다.

## 컨테이너 검색

오버레이 네트워크에서 컨테이너의 포트를 게시하면 같은 네트워크의 다른 컨테이너에 포트가 열립니다. 컨테이너는 컨테이너 이름으로 DNS 조회를 해 찾을 수 있습니다.

| 플래그 값                       | 설명 |
| ------------------------------- | ---- |
| `-p 8080:80`                    | 컨테이너의 TCP 포트 80을 오버레이 네트워크의 포트 `8080`에 매핑합니다. |
| `-p 8080:80/udp`                | 컨테이너의 UDP 포트 80을 오버레이 네트워크의 포트 `8080`에 매핑합니다. |
| `-p 8080:80/sctp`               | 컨테이너의 SCTP 포트 80을 오버레이 네트워크의 포트 `8080`에 매핑합니다. |
| `-p 8080:80/tcp -p 8080:80/udp` | 컨테이너의 TCP 포트 80을 오버레이 네트워크의 TCP 포트 `8080`에 매핑하고, 컨테이너의 UDP 포트 80을 오버레이 네트워크의 UDP 포트 `8080`에 매핑합니다. |

## 오버레이 네트워크의 연결 제한

Linux 커널이 설정한 제한 때문에 같은 호스트에 컨테이너 1000개가 함께 있으면 오버레이 네트워크가 불안정해지고 컨테이너 간 통신이 끊어질 수 있습니다.

이 제한에 대한 자세한 내용은 [moby/moby#44973](https://github.com/moby/moby/issues/44973#issuecomment-1543747718)을 참고하세요.

## 사용 예

이 절에서는 오버레이 네트워크를 다루는 실습 예를 제공합니다. 이 예는 여러 Docker 호스트의 스웜 서비스와 독립 실행형 컨테이너를 다룹니다.

### 사전 요구 사항

모든 예에는 최소한 단일 노드 스웜이 필요합니다. 호스트에서 `docker swarm init`을 실행해 초기화합니다. 다중 노드 스웜에서도 이 예를 실행할 수 있습니다.

### 기본 오버레이 네트워크 사용하기

이 예는 기본 오버레이 네트워크가 스웜 서비스와 함께 동작하는 방식을 보여 줍니다. `nginx` 서비스를 만들고 서비스 컨테이너의 관점에서 네트워크를 살펴봅니다.

#### 다중 노드 설정의 전제 조건

이 안내에는 트래픽을 막는 방화벽 없이 같은 네트워크에서 서로 통신할 수 있는 Docker 호스트 세 대가 필요합니다.

- `manager`: 매니저와 워커 역할을 모두 합니다.
- `worker-1`: 워커 역할만 합니다.
- `worker-2`: 워커 역할만 합니다.

호스트 세 대를 사용할 수 없다면 클라우드 제공업체에 Docker가 설치된 가상 머신 세 대를 설정할 수 있습니다.

#### 스웜 만들기

1. `manager`에서 스웜을 초기화합니다. 호스트에 네트워크 인터페이스가 하나뿐이면 `--advertise-addr` 플래그는 선택 사항입니다.

    ```console
    $ docker swarm init --advertise-addr=<IP-ADDRESS-OF-MANAGER>
    ```

    워커에서 사용할 수 있도록 표시된 참여 토큰을 저장합니다.

2. `worker-1`에서 스웜에 참여합니다.

    ```console
    $ docker swarm join --token <TOKEN> \
      --advertise-addr <IP-ADDRESS-OF-WORKER-1> \
      <IP-ADDRESS-OF-MANAGER>:2377
    ```

3. `worker-2`에서 스웜에 참여합니다.

    ```console
    $ docker swarm join --token <TOKEN> \
      --advertise-addr <IP-ADDRESS-OF-WORKER-2> \
      <IP-ADDRESS-OF-MANAGER>:2377
    ```

4. `manager`에서 모든 노드를 나열합니다.

    ```console
    $ docker node ls

    ID                            HOSTNAME            STATUS              AVAILABILITY        MANAGER STATUS
    d68ace5iraw6whp7llvgjpu48 *   ip-172-31-34-146    Ready               Active              Leader
    nvp5rwavvb8lhdggo8fcf7plg     ip-172-31-35-151    Ready               Active
    ouvx2l7qfcxisoyms8mtkgahw     ip-172-31-36-89     Ready               Active
    ```

    필요하면 역할별로 필터링합니다.

    ```console
    $ docker node ls --filter role=manager
    $ docker node ls --filter role=worker
    ```

5. 모든 호스트에서 Docker 네트워크를 나열합니다. 이제 각각에 `ingress`라는 오버레이 네트워크와 `docker_gwbridge`라는 브리지 네트워크가 있습니다.

    ```console
    $ docker network ls

    NETWORK ID          NAME                DRIVER              SCOPE
    495c570066be        bridge              bridge              local
    961c6cae9945        docker_gwbridge     bridge              local
    ff35ceda3643        host                host                local
    trtnl4tqnc3n        ingress             overlay             swarm
    c8357deec9cb        none                null                local
    ```

`docker_gwbridge`는 `ingress` 네트워크를 Docker 호스트의 네트워크 인터페이스에 연결합니다. 네트워크를 지정하지 않고 서비스를 만들면 `ingress`에 연결됩니다. 애플리케이션이나 관련 애플리케이션 그룹마다 별도의 오버레이 네트워크를 사용하는 것을 권장합니다.

#### 서비스 만들기

1. `manager`에서 새 오버레이 네트워크를 만듭니다.

    ```console
    $ docker network create -d overlay nginx-net
    ```

    오버레이 네트워크가 필요한 서비스 태스크를 실행하면 워커 노드에 자동으로 만들어집니다.

2. `manager`에서 `nginx-net`에 연결된 복제본 5개의 Nginx 서비스를 만듭니다.

    !!! note "Note"

        서비스는 매니저에서만 만들 수 있습니다.

    ```console
    $ docker service create \
      --name my-nginx \
      --publish target=80,published=80 \
      --replicas=5 \
      --network nginx-net \
      nginx
    ```

    기본 `ingress` 게시 모드에서는 노드에서 실행되는 태스크가 없더라도 아무 노드의 80 포트로 이동해 서비스 태스크 5개 가운데 하나에 연결할 수 있습니다.

3. 서비스 생성 진행 상황을 모니터링합니다.

    ```console
    $ docker service ls
    ```

4. 모든 호스트에서 `nginx-net` 네트워크를 검사합니다. `Containers` 섹션에는 그 호스트에서 오버레이 네트워크에 연결된 모든 서비스 태스크가 나열됩니다.

5. `manager`에서 서비스를 검사합니다.

    ```console
    $ docker service inspect my-nginx
    ```

    포트와 엔드포인트에 대한 정보에 주목하세요.

6. 두 번째 네트워크를 만들고 이를 사용하도록 서비스를 업데이트합니다.

    ```console
    $ docker network create -d overlay nginx-net-2
    $ docker service update \
      --network-add nginx-net-2 \
      --network-rm nginx-net \
      my-nginx
    ```

7. 업데이트가 완료되었는지 확인합니다.

    ```console
    $ docker service ls
    ```

    두 네트워크를 모두 검사해 컨테이너가 `nginx-net`에서 `nginx-net-2`로 옮겨졌는지 확인합니다.

    !!! note "Note"

        오버레이 네트워크는 필요에 따라 스웜 워커 노드에 자동으로 만들어지지만 자동으로 제거되지는 않습니다.

8. 정리합니다.

    ```console
    $ docker service rm my-nginx
    $ docker network rm nginx-net nginx-net-2
    ```

### 사용자 정의 오버레이 네트워크 사용하기

이 예는 사용자 지정 오버레이 네트워크를 사용하는 프로덕션 서비스에 권장하는 방식을 보여 줍니다.

#### 전제 조건

스웜이 이미 설정되어 있고 매니저 노드에 있다고 가정합니다.

#### 단계

1. 사용자 정의 오버레이 네트워크를 만듭니다.

    ```console
    $ docker network create -d overlay my-overlay
    ```

2. 80 포트를 8080 포트에 게시하면서 오버레이 네트워크를 사용하는 서비스를 시작합니다.

    ```console
    $ docker service create \
      --name my-nginx \
      --network my-overlay \
      --replicas 1 \
      --publish published=8080,target=80 \
      nginx:latest
    ```

3. 서비스 태스크가 네트워크에 연결되었는지 확인합니다.

    ```console
    $ docker network inspect my-overlay
    ```

    `Containers` 섹션에서 `my-nginx` 서비스 태스크를 확인합니다.

4. 정리합니다.

    ```console
    $ docker service rm my-nginx
    $ docker network rm my-overlay
    ```

### 독립 실행형 컨테이너에 오버레이 네트워크 사용하기

이 예는 오버레이 네트워크를 사용해 서로 다른 Docker 호스트에 있는 독립 실행형 컨테이너 간의 DNS 컨테이너 검색을 보여 줍니다.

#### 전제 조건

서로 통신할 수 있고 다음 포트가 열려 있는 Docker 호스트 두 대가 필요합니다.

- TCP 포트 2377
- TCP와 UDP 포트 7946
- UDP 포트 4789

이 예에서는 호스트를 `host1`과 `host2`로 지칭합니다.

#### 단계

1. 스웜을 설정합니다.

    `host1`에서 스웜을 초기화합니다.

    ```console
    $ docker swarm init
    Swarm initialized: current node (vz1mm9am11qcmo979tlrlox42) is now a manager.

    To add a worker to this swarm, run the following command:

        docker swarm join --token SWMTKN-1-5g90q48weqrtqryq4kj6ow0e8xm9wmv9o6vgqc5j320ymybd5c-8ex8j0bc40s6hgvy5ui5gl4gy 172.31.47.252:2377
    ```

    `host2`에서 이전 출력의 토큰을 사용해 스웜에 참여합니다.

    ```console
    $ docker swarm join --token <your_token> <your_ip_address>:2377
    This node joined a swarm as a worker.
    ```

    참여에 실패하면 `host2`에서 `docker swarm leave --force`를 실행하고 네트워크와 방화벽 설정을 확인한 뒤 다시 시도합니다.

2. `host1`에서 연결 가능한 오버레이 네트워크를 만듭니다.

    ```console
    $ docker network create --driver=overlay --attachable test-net
    uqsof8phj3ak0rq9k86zta6ht
    ```

    반환된 네트워크 ID를 기록해 둡니다.

3. `host1`에서 `test-net`에 연결하는 대화형 컨테이너를 시작합니다.

    ```console
    $ docker run -it --name alpine1 --network test-net alpine
    / #
    ```

4. `host2`에서 사용할 수 있는 네트워크를 나열합니다. 아직 `test-net`이 없다는 점에 주목하세요.

    ```console
    $ docker network ls
    NETWORK ID          NAME                DRIVER              SCOPE
    ec299350b504        bridge              bridge              local
    66e77d0d0e9a        docker_gwbridge     bridge              local
    9f6ae26ccb82        host                host                local
    omvdxqrda80z        ingress             overlay             swarm
    b65c952a4b2b        none                null                local
    ```

5. `host2`에서 `test-net`에 연결하는 분리된 대화형 컨테이너를 시작합니다.

    ```console
    $ docker run -dit --name alpine2 --network test-net alpine
    fb635f5ece59563e7b8b99556f816d24e6949a5f6a5b1fbd92ca244db17a4342
    ```

    !!! note "Note"

        자동 DNS 컨테이너 검색은 컨테이너 이름이 고유할 때만 동작합니다.

6. `host2`에서 `test-net`이 `host1`과 같은 네트워크 ID로 만들어졌는지 확인합니다.

    ```console
    $ docker network ls
    NETWORK ID          NAME                DRIVER              SCOPE
    ...
    uqsof8phj3ak        test-net            overlay             swarm
    ```

7. `host1`에서 `alpine1` 안에서 `alpine2`로 ping을 보냅니다.

    ```console
    / # ping -c 2 alpine2
    PING alpine2 (10.0.0.5): 56 data bytes
    64 bytes from 10.0.0.5: seq=0 ttl=64 time=0.600 ms
    64 bytes from 10.0.0.5: seq=1 ttl=64 time=0.555 ms

    --- alpine2 ping statistics ---
    2 packets transmitted, 2 packets received, 0% packet loss
    round-trip min/avg/max = 0.555/0.577/0.600 ms
    ```

    두 컨테이너는 두 호스트를 연결하는 오버레이 네트워크를 통해 통신합니다. `host2`에서 다른 컨테이너를 실행하고 `alpine1`로 ping을 보낼 수도 있습니다.

    ```console
    $ docker run -it --rm --name alpine3 --network test-net alpine
    / # ping -c 2 alpine1
    / # exit
    ```

8. `host1`에서 `alpine1` 세션을 닫습니다(컨테이너가 중지됩니다).

    ```console
    / # exit
    ```

9. 정리합니다. 각 호스트에서 컨테이너를 독립적으로 중지하고 제거해야 합니다.

    `host2`에서 다음을 실행합니다.

    ```console
    $ docker container stop alpine2
    $ docker network ls
    $ docker container rm alpine2
    ```

    `alpine2`를 중지하면 `host2`에서 `test-net`이 사라집니다.

    `host1`에서 다음을 실행합니다.

    ```console
    $ docker container rm alpine1
    $ docker network rm test-net
    ```

## 다음 단계

- [컨테이너 관점의 네트워킹](../index.md) 알아보기
- [독립 실행형 브리지 네트워크](bridge.md) 알아보기
- [Macvlan 네트워크](macvlan.md) 알아보기
