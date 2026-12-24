<!-- 원문: https://docs.docker.com/engine/swarm/ingress/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Swarm 모드 라우팅 메시 사용하기

Docker Engine Swarm 모드를 사용하면 서비스의 포트를 쉽게 게시해 Swarm 외부의 자원이 사용할 수 있게 만들 수 있습니다. 모든 노드는 인그레스 라우팅 메시에 참여합니다. 라우팅 메시를 사용하면 노드에서 실행 중인 태스크가 없더라도 Swarm의 각 노드가 Swarm에서 실행 중인 모든 서비스의 게시된 포트로 연결을 받아들일 수 있습니다. 라우팅 메시는 사용 가능한 노드의 게시된 포트로 들어오는 모든 요청을 활성 컨테이너로 라우팅합니다.

Swarm에서 인그레스 네트워크를 사용하려면 Swarm 모드를 활성화하기 전에 Swarm 노드 사이에 다음 포트가 열려 있어야 합니다.

* 컨테이너 네트워크 검색용 `7946`번 포트 TCP/UDP
* 컨테이너 인그레스 네트워크용 `4789`번 포트 UDP(구성 가능)

Swarm에서 네트워킹을 설정할 때는 특별히 주의해야 합니다. 개요는 [튜토리얼](swarm-tutorial/index.md#open-protocols-and-ports-between-the-hosts)을 참고하세요.

또한 Swarm 노드와, 외부 로드 밸런서처럼 포트에 접근해야 하는 외부 자원 사이에 게시된 포트를 열어야 합니다.

특정 서비스에 대해 [라우팅 메시를 우회](#bypass-the-routing-mesh)할 수도 있습니다.

## 서비스의 포트 게시하기

서비스를 만들 때 포트를 게시하려면 `--publish` 플래그를 사용합니다. `target`은 컨테이너 안의 포트를 지정하는 데 사용하고, `published`는 라우팅 메시에 바인딩할 포트를 지정하는 데 사용합니다. `published` 포트를 생략하면 각 서비스 태스크에 임의의 높은 번호의 포트가 바인딩됩니다. 포트를 확인하려면 태스크를 검사해야 합니다.

```console
$ docker service create \
  --name <SERVICE-NAME> \
  --publish published=<PUBLISHED-PORT>,target=<CONTAINER-PORT> \
  <IMAGE>
```

!!! note "Note"

    이 구문의 이전 형식은 `-p 8080:80`처럼 게시된 포트가 먼저 오고 대상 포트가 두 번째로 오는, 쌍점으로 구분된 문자열입니다. 새 구문이 읽기 쉽고 더 유연하므로 새 구문을 권장합니다.

`<PUBLISHED-PORT>`는 Swarm이 서비스를 제공하는 포트입니다. 생략하면 임의의 높은 번호의 포트가 바인딩됩니다. `<CONTAINER-PORT>`는 컨테이너가 수신 대기하는 포트입니다. 이 매개변수는 필수입니다.

예를 들어 다음 명령은 nginx 컨테이너의 80번 포트를 Swarm에 있는 모든 노드의 8080번 포트에 게시합니다.

```console
$ docker service create \
  --name my-web \
  --publish published=8080,target=80 \
  --replicas 2 \
  nginx
```

어떤 노드에서든 8080번 포트에 접근하면 Docker가 요청을 활성 컨테이너로 라우팅합니다. Swarm 노드 자체에서는 8080번 포트가 실제로 바인딩되어 있지 않을 수 있지만, 라우팅 메시는 트래픽을 라우팅하는 방법을 알고 있으며 포트 충돌이 발생하지 않게 합니다.

라우팅 메시는 노드에 할당된 모든 IP 주소의 게시된 포트에서 수신 대기합니다. 외부에서 라우팅할 수 있는 IP 주소의 경우 호스트 외부에서 포트를 사용할 수 있습니다. 다른 모든 IP 주소의 경우 호스트 안에서만 접근할 수 있습니다.

![서비스 인그레스 이미지](../../../../docker/engine/swarm/images/ingress-routing-mesh.webp)

다음 명령을 사용해 기존 서비스의 포트를 게시할 수 있습니다.

```console
$ docker service update \
  --publish-add published=<PUBLISHED-PORT>,target=<CONTAINER-PORT> \
  <SERVICE>
```

`docker service inspect`를 사용해 서비스의 게시된 포트를 볼 수 있습니다. 예는 다음과 같습니다.

```console
$ docker service inspect --format="{{json .Endpoint.Spec.Ports}}" my-web

[{"Protocol":"tcp","TargetPort":80,"PublishedPort":8080}]
```

출력에는 컨테이너의 `<CONTAINER-PORT>`(`TargetPort`로 표시)와 노드가 서비스에 대한 요청을 수신 대기하는 `<PUBLISHED-PORT>`(`PublishedPort`로 표시)가 나타납니다.

### TCP 또는 UDP로만 포트 게시하기

기본적으로 포트를 게시하면 TCP 포트입니다. TCP 포트 대신 또는 TCP 포트에 더해 UDP 포트를 명시적으로 게시할 수 있습니다. TCP와 UDP 포트를 모두 게시할 때 프로토콜 지정자를 생략하면 포트는 TCP 포트로 게시됩니다. 더 긴 구문(권장)을 사용한다면 `protocol` 키를 `tcp`나 `udp`로 설정합니다.

#### TCP만 사용

긴 구문:

```console
$ docker service create --name dns-cache \
  --publish published=53,target=53 \
  dns-cache
```

짧은 구문:

```console
$ docker service create --name dns-cache \
  -p 53:53 \
  dns-cache
```

#### TCP와 UDP 사용

긴 구문:

```console
$ docker service create --name dns-cache \
  --publish published=53,target=53 \
  --publish published=53,target=53,protocol=udp \
  dns-cache
```

짧은 구문:

```console
$ docker service create --name dns-cache \
  -p 53:53 \
  -p 53:53/udp \
  dns-cache
```

#### UDP만 사용

긴 구문:

```console
$ docker service create --name dns-cache \
  --publish published=53,target=53,protocol=udp \
  dns-cache
```

짧은 구문:

```console
$ docker service create --name dns-cache \
  -p 53:53/udp \
  dns-cache
```

## 라우팅 메시 우회하기

기본적으로 포트를 게시하는 Swarm 서비스는 라우팅 메시를 사용합니다. 어떤 Swarm 노드에서든 게시된 포트에 연결하면(해당 서비스를 실행하고 있는지와 관계없이) 그 서비스를 실행 중인 워커로 투명하게 리디렉션됩니다. 사실상 Docker가 Swarm 서비스의 로드 밸런서 역할을 합니다.

라우팅 메시를 우회하면, 주어진 노드에서 바인딩된 포트에 접근할 때 항상 그 노드에서 실행 중인 서비스 인스턴스에 접근하게 됩니다. 이를 `host` 모드라고 합니다. 염두에 두어야 할 사항이 몇 가지 있습니다.

- 서비스 태스크를 실행하지 않는 노드에 접근하면 서비스는 그 포트에서 수신 대기하지 않습니다. 아무것도 수신 대기하지 않거나 완전히 다른 애플리케이션이 수신 대기하고 있을 수 있습니다.

- 각 노드에서 여러 서비스 태스크를 실행할 것으로 예상한다면(예: 노드는 5개인데 복제본 10개를 실행하는 경우) 정적 대상 포트를 지정할 수 없습니다. `published`를 생략해 Docker가 임의의 높은 번호의 포트를 할당하게 하거나, 복제 서비스 대신 전역 서비스를 사용하거나 배치 제약을 사용해 주어진 노드에서 서비스 인스턴스가 하나만 실행되게 하세요.

라우팅 메시를 우회하려면 긴 `--publish` 구문을 사용하고 `mode`를 `host`로 설정해야 합니다. `mode` 키를 생략하거나 `ingress`로 설정하면 라우팅 메시가 사용됩니다. 다음 명령은 `host` 모드를 사용하고 라우팅 메시를 우회하는 전역 서비스를 만듭니다.

```console
$ docker service create --name dns-cache \
  --publish published=53,target=53,protocol=udp,mode=host \
  --mode global \
  dns-cache
```

## 외부 로드 밸런서 구성하기

라우팅 메시와 함께, 또는 라우팅 메시를 전혀 사용하지 않고 Swarm 서비스용 외부 로드 밸런서를 구성할 수 있습니다.

### 라우팅 메시를 사용하는 경우

요청을 Swarm 서비스로 라우팅하도록 외부 로드 밸런서를 구성할 수 있습니다. 예를 들어 8080번 포트에 게시된 nginx 서비스로 요청을 분산하도록 [HAProxy](https://www.haproxy.org)를 구성할 수 있습니다.

![외부 로드 밸런서를 사용하는 인그레스 이미지](../../../../docker/engine/swarm/images/ingress-lb.webp)

이 경우 로드 밸런서와 Swarm의 노드 사이에 8080번 포트가 열려 있어야 합니다. Swarm 노드는 프록시 서버에서는 접근할 수 있지만 공개적으로는 접근할 수 없는 사설 네트워크에 있을 수 있습니다.

노드에 스케줄링된 태스크가 없더라도 Swarm의 모든 노드 사이에 요청을 분산하도록 로드 밸런서를 구성할 수 있습니다. 예를 들어 `/etc/haproxy/haproxy.cfg`에 다음 HAProxy 구성을 둘 수 있습니다.

```bash
global
        log /dev/log    local0
        log /dev/log    local1 notice
...snip...

# Configure HAProxy to listen on port 80
frontend http_front
   bind *:80
   stats uri /haproxy?stats
   default_backend http_back

# Configure HAProxy to route requests to swarm nodes on port 8080
backend http_back
   balance roundrobin
   server node1 192.168.99.100:8080 check
   server node2 192.168.99.101:8080 check
   server node3 192.168.99.102:8080 check
```

80번 포트에서 HAProxy 로드 밸런서에 접근하면 로드 밸런서가 요청을 Swarm의 노드로 전달합니다. Swarm 라우팅 메시는 요청을 활성 태스크로 라우팅합니다. 어떤 이유로든 Swarm 스케줄러가 태스크를 다른 노드로 보내더라도 로드 밸런서를 다시 구성할 필요가 없습니다.

어떤 유형의 로드 밸런서든 요청을 Swarm 노드로 라우팅하도록 구성할 수 있습니다. HAProxy에 대해 자세히 알아보려면 [HAProxy 문서](https://cbonte.github.io/haproxy-dconv/)를 참고하세요.

### 라우팅 메시를 사용하지 않는 경우

라우팅 메시 없이 외부 로드 밸런서를 사용하려면 `--endpoint-mode`를 기본값인 `vip` 대신 `dnsrr`로 설정합니다. 이 경우 단일 가상 IP가 없습니다. 대신 Docker는 서비스 이름에 대한 DNS 쿼리가 IP 주소 목록을 반환하도록 서비스의 DNS 항목을 설정하고, 클라이언트는 그중 하나에 직접 연결합니다.

`--endpoint-mode dnsrr`은 `--publish mode=ingress`와 함께 사용할 수 없습니다. 서비스 앞에서 자체 로드 밸런서를 실행해야 합니다. Docker 호스트에서 서비스 이름에 대한 DNS 쿼리는 서비스를 실행하는 노드의 IP 주소 목록을 반환합니다. 이 목록을 사용해 노드 사이에 트래픽을 분산하도록 로드 밸런서를 구성하세요. [서비스 검색 구성하기](networking.md#configure-service-discovery)를 참고하세요.

## 더 알아보기

* [Swarm에 서비스 배포하기](services.md)
