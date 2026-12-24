<!-- 원문: https://docs.docker.com/compose/how-tos/networking/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Compose의 네트워킹

Compose는 기본으로 네트워킹을 처리해 주지만 필요할 때는 세밀하게 제어할 수 있습니다. 이 페이지에서는 기본 네트워크의 동작 방식과 컨테이너가 이름으로 서로를 찾는 방식을 설명합니다. 사용자 지정 네트워크를 정의하는 시점과 방법, 별도의 Compose 프로젝트에 있는 서비스를 연결하는 방법, 사용자 지정 호스트 이름을 매핑하는 방법, 연결 문제를 디버깅하는 방법도 다룹니다.

## 기본 네트워크와 서비스 검색

기본적으로 Compose는 앱에 단일 [네트워크](https://docs.docker.com/reference/cli/docker/network/create/)를 설정합니다. 서비스의 각 컨테이너는 기본 네트워크에 참여하며, 그 네트워크의 다른 컨테이너가 접근할 수 있고 서비스 이름으로 찾을 수 있습니다. 이 네트워크는 `bridge` 드라이버를 사용합니다. 서비스를 다른 Compose 네트워크나 외부 네트워크에 연결하려면 [사용자 지정 네트워크 지정하기](#specify-custom-networks)를 참고하세요. 서비스가 호스트 네트워크 스택을 사용하는 방식을 바꾸려면(`network_mode: host`) [네트워크 모드 변경하기](#change-the-network-mode)를 참고하세요.

대부분의 개발 설정에는 기본 네트워크로 충분합니다. `docker compose up`을 실행하면 Compose는 `<project-name>_default`라는 네트워크를 만들고 모든 서비스를 연결합니다. 각 서비스는 내부 DNS 서버에 이름을 등록하므로 컨테이너는 서비스 이름을 직접 사용해 서로 접근할 수 있습니다. IP 주소나 수동 구성은 필요하지 않습니다.

예를 들어 앱이 `myapp`이라는 디렉터리에 있고 `compose.yaml`이 다음과 같다고 가정하겠습니다.

```yaml
services:
  web:
    build: .
    ports:
      - "8000:8000"
  db:
    image: postgres:latest
    ports:
      - "8001:5432"
```

Compose는 모든 서비스를 기본 네트워크에 자동으로 연결하므로 Compose 파일에 `networks`를 명시적으로 정의할 필요가 없습니다.

`docker compose up`을 실행하면 다음과 같은 일이 일어납니다.

1. `myapp_default`라는 네트워크가 만들어집니다.
2. `web`의 구성으로 컨테이너가 만들어집니다. 이 컨테이너는 `web`이라는 이름으로 `myapp_default`에 참여합니다.
3. `db`의 구성으로 컨테이너가 만들어집니다. 이 컨테이너는 `db`라는 이름으로 `myapp_default`에 참여합니다.

이제 각 컨테이너는 서비스 이름 `web`이나 `db`를 조회해 해당 컨테이너의 IP 주소를 받을 수 있습니다. `web` 서비스는 `postgres://db:5432`로 데이터베이스에 연결할 수 있습니다. 컨테이너가 로컬에서 실행 중이라면 호스트 머신에서는 `postgres://localhost:8001`로 같은 데이터베이스에 접근할 수 있습니다.

!!! tip "Tip"

    Docker는 컨테이너가 시작될 때마다 네트워크의 서브넷에서 컨테이너 IP 주소를 동적으로 할당하므로, 다시 시작하거나 다시 만들면 주소가 유지되지 않습니다. 따라서 항상 IP 주소가 아니라 이름으로 서비스를 참조해야 합니다. 구성을 변경한 뒤처럼 컨테이너가 다시 만들어지면 새 IP 주소를 받습니다. 서비스 이름은 그대로 유지됩니다.

앱의 네트워크 이름은 앱이 있는 디렉터리의 이름에서 가져온 "프로젝트 이름"을 바탕으로 정해집니다. [`--project-name` 플래그](https://docs.docker.com/reference/cli/docker/compose/)나 [`COMPOSE_PROJECT_NAME` 환경 변수](environment-variables/envvars.md#compose_project_name)로 프로젝트 이름을 재정의할 수 있습니다.

`HOST_PORT`와 `CONTAINER_PORT`는 용도가 다릅니다. 위의 예에서 `db`의 `HOST_PORT`는 `8001`이고 컨테이너 포트는 `5432`(Postgres 기본값)입니다. 네트워크로 연결된 서비스 간 통신은 `CONTAINER_PORT`를 사용합니다. 호스트 포트는 네트워크 외부에서 서비스에 접근할 때만 사용됩니다.

### 네트워크에서 컨테이너 업데이트하기

서비스의 구성을 변경하고 `docker compose up`을 실행해 업데이트하면, 이전 컨테이너가 제거되고 새 컨테이너가 다른 IP 주소와 같은 이름으로 네트워크에 참여합니다. 실행 중인 컨테이너는 그 이름을 조회해 새 주소에 연결할 수 있지만 이전 주소는 더 이상 동작하지 않습니다.

이전 컨테이너에 열린 연결이 있는 컨테이너가 있으면 그 연결은 닫힙니다. 이 상태를 감지하고, 이름을 다시 조회하고, 다시 연결하는 것은 각 컨테이너의 책임입니다.

## 네트워크 모드 변경하기

기본적으로 각 서비스는 프로젝트의 브리지 네트워크에 참여합니다. 이것이 가장 안전한 네트워킹 모드입니다. [`network_mode`](../../reference/compose-file/container-spec.md#network_mode)를 지정하지 않으면 이 유형의 네트워크가 만들어집니다.

네트워킹 모드는 서비스별로 재정의할 수 있습니다. `network_mode` 옵션은 다음 값을 받습니다.

- `host`: 컨테이너가 호스트의 네트워크 스택을 공유합니다. 포트 매핑은 필요하지도 않고 지원되지도 않으며, 서비스 이름 DNS 해석은 동작하지 않습니다. 호스트 인터페이스에 직접 접근해야 하는 네트워크 모니터 같은 시스템 수준 도구에 사용하세요. `network_mode: host`를 사용하는 컨테이너는 모든 호스트 포트에 접근하고 호스트의 모든 네트워크 트래픽을 관찰할 수 있습니다. 정말로 필요할 때만 사용하세요.
- `none`: 모든 컨테이너 네트워킹을 끕니다.
- `service:{name}`: 서비스 이름으로 참조해 컨테이너가 지정한 컨테이너에 접근할 수 있게 합니다.
- `container:{name}`: 컨테이너 ID로 참조해 컨테이너가 지정한 컨테이너에 접근할 수 있게 합니다.

하나의 프로젝트에서 여러 모드를 섞어 사용할 수 있습니다.

```yaml
services:
  app:
    image: myapp
    networks:
      - isolated
    ports:
      - "3000:3000"

  monitoring:
    image: netdata/netdata
    network_mode: host   # Can monitor host system and all host ports

networks:
  isolated:
    driver: bridge
```

## 사용자 지정 네트워크 지정하기

기본 앱 네트워크만 사용하는 대신 최상위 `networks` 키로 자체 네트워크를 지정할 수 있습니다. 이렇게 하면 더 복잡한 토폴로지를 만들고 [사용자 지정 네트워크 드라이버](../../engine/extend/plugins_network.md)와 옵션을 지정할 수 있습니다. Compose가 관리하지 않는 외부에서 만든 네트워크에 서비스를 연결하는 데도 사용할 수 있습니다.

각 서비스는 서비스 수준 `networks` 키로 연결할 네트워크를 지정할 수 있습니다. 이 키는 최상위 `networks` 키 아래의 항목을 참조하는 이름 목록입니다.

다음 예는 두 개의 사용자 지정 네트워크를 정의하는 Compose 파일입니다. `proxy` 서비스와 `db` 서비스는 공통 네트워크를 공유하지 않으므로 서로 격리됩니다. `app`만 둘 모두와 통신할 수 있습니다.

```yaml
services:
  proxy:
    build: ./proxy
    networks:
      - frontend
  app:
    build: ./app
    networks:
      - frontend
      - backend
  db:
    image: postgres:latest
    networks:
      - backend

networks:
  frontend:
    driver: bridge   # Specify driver options
    driver_opts:
      com.docker.network.bridge.host_binding_ipv4: "127.0.0.1"
  backend:
    driver: custom-driver  # Use a custom driver
```

연결된 각 네트워크에 대해 [ipv4_address와 ipv6_address 가운데 하나 또는 둘 다](../../reference/compose-file/container-spec.md#ipv4_address-ipv6_address)를 설정해 네트워크에 고정 IP 주소를 구성할 수 있습니다.

네트워크에 [사용자 지정 이름](../../reference/compose-file/networks.md#name)을 붙일 수도 있습니다.

```yaml
services:
  # ...
networks:
  frontend:
    name: custom_frontend
    driver: custom-driver-1
```

### 내부 네트워크

네트워크에 `internal: true`를 설정하면 호스트의 네트워크 인터페이스에 대한 연결 없이 네트워크가 만들어집니다. 외부 연결을 위한 기본 게이트웨이가 없습니다. 컨테이너 네트워크 외부에서 전혀 접근할 수 없어야 하는 데이터베이스 같은 서비스에 유용합니다.

```yaml
services:
  cache:
    image: redis
    networks:
      - isolated

  worker:
    image: myworker
    networks:
      - isolated
      - public

networks:
  isolated:
    internal: true   # No external connectivity
  public:   # Standard bridge network, created by Compose on docker compose up
```

(위의 `worker`처럼) 내부 네트워크와 내부가 아닌 네트워크에 모두 연결된 서비스는 내부가 아닌 `public` 네트워크를 통해 여전히 인터넷에 접근할 수 있다는 점에 유의하세요.

### 기본 네트워크 구성하기

자체 네트워크를 지정하는 대신, 또는 그와 함께 `networks` 아래에 `default`라는 항목을 정의해 앱 전체의 기본 네트워크 설정을 변경할 수도 있습니다.

```yaml
services:
  web:
    build: .
    ports:
      - "8000:8000"
  db:
    image: postgres:latest

networks:
  default:
    driver: custom-driver-1   # Use a custom driver
```

## 기존 외부 네트워크 사용하기

`docker network create`로 브리지 네트워크를 직접 만들었다면 그 네트워크를 [`external`](../../reference/compose-file/networks.md#external)로 표시해 Compose 서비스를 연결할 수 있습니다.

```yaml
services:
  # ...
networks:
  network1:
    name: my-pre-existing-network
    external: true
```

Compose는 `<project-name>_default`를 만드는 대신 `my-pre-existing-network`라는 네트워크를 찾아 컨테이너를 연결합니다.

### 여러 Compose 프로젝트 연결하기

외부 네트워크는 별도의 Compose 프로젝트에 있는 서비스가 통신해야 할 때 특히 유용합니다. 공유 네트워크를 한 번 만든 다음 각 프로젝트에서 외부 네트워크로 참조합니다.

```bash
docker network create inter-project
```

backend-compose.yaml은 다음과 같습니다.

```yaml
services:
  api:
    image: myapi:latest
    networks:
      - shared
      - default   # Also keep the project's internal network

networks:
  shared:
    external: true
    name: inter-project
```

frontend-compose.yaml은 다음과 같습니다.

```yaml
services:
  web:
    image: myfrontend:latest
    environment:
      API_URL: http://api:8080   # Reference by service name
    networks:
      - shared

networks:
  shared:
    external: true
    name: inter-project
```

같은 외부 네트워크의 서비스는 단일 프로젝트 안의 서비스처럼 서비스 이름으로 서로 접근할 수 있습니다.

!!! important "Important"

    외부 네트워크는 `docker compose up`을 실행하기 전에 존재해야 합니다. 없으면 Compose가 `Network not found` 오류와 함께 실패합니다. 항상 `docker network create`로 먼저 만드세요.

## 하이브리드 네트워킹

서비스는 외부 공유 네트워크와 자체 프로젝트 내부 네트워크에 모두 속할 수 있습니다. 이렇게 하면 다른 프로젝트에서 접근해야 하는 서비스만 노출하고 데이터베이스 같은 나머지는 모두 완전히 격리된 상태로 유지할 수 있습니다.

```yaml
services:
  api:
    image: myapp-api
    networks:
      - shared     # Reachable from other projects
      - internal   # Can also reach the database

  database:
    image: postgres:latest
    networks:
      - internal   # Not exposed on the shared network

networks:
  shared:
    name: inter-project
    external: true
  internal: {}     # Project-specific, isolated
```

## `extra_hosts`로 사용자 지정 DNS 설정하기

[`extra_hosts`](../../reference/compose-file/container-spec.md#extra_hosts)를 사용해 컨테이너의 `/etc/hosts` 파일에 호스트 이름과 IP의 사용자 지정 매핑을 추가할 수 있습니다. 고정 IP 의존성이나 스테이징 엔드포인트처럼 Docker의 내부 DNS에 등록되지 않은 호스트 이름을 서비스가 해석해야 할 때 유용합니다.

```yaml
services:
  app:
    image: myapp
    extra_hosts:
      - "api.staging:192.168.1.100"
      - "cache.internal:192.168.1.101"
```

호스트 이름을 호스트 머신의 IP에 동적으로 매핑하려면 특수한 `host-gateway` 값을 사용합니다.

```yaml
services:
  app:
    image: myapp
    extra_hosts:
      - "host.docker.internal:host-gateway"
```

Linux에서 `host-gateway`는 기본 브리지 네트워크에 있는 호스트의 IP로 해석됩니다. Mac과 Windows에서는 Docker가 이를 자동으로 제공하며, `host-gateway`는 `host.docker.internal`과 같은 내부 IP 주소로 해석됩니다.

환경 변수로 `extra_hosts`를 제어할 수도 있으므로 환경마다 서비스가 다른 대상을 가리키게 하기 쉽습니다.

```yaml
services:
  app:
    image: myapp
    extra_hosts:
      - "api.service:${API_HOST:-127.0.0.1}"
      - "auth.service:${AUTH_HOST:-127.0.0.1}"
```

여기서 `.env.development`는 `API_HOST=localhost`를 설정하고 프로덕션 환경 파일은 `API_HOST=10.0.1.50`을 설정할 수 있습니다.

주입된 내용을 확인하려면 컨테이너 안의 hosts 파일을 검사합니다.

```bash
$ docker compose exec app cat /etc/hosts
```

## 다중 호스트 네트워킹

[Swarm 모드를 활성화](../../engine/swarm/index.md)한 Docker Engine에 Compose 애플리케이션을 배포할 때는 내장 `overlay` 드라이버를 사용해 다중 호스트 통신을 활성화할 수 있습니다. 오버레이 네트워크는 항상 `attachable`로 만들어집니다. 선택적으로 [`attachable`](../../reference/compose-file/networks.md#attachable) 속성을 `false`로 설정할 수 있습니다.

자세한 내용은 [오버레이 네트워크 드라이버 문서](../../engine/network/drivers/overlay.md)를 참고하세요.

## 컨테이너 연결하기

링크를 사용하면 다른 서비스에서 서비스에 접근할 수 있는 추가 별칭을 정의할 수 있습니다. 기본적인 서비스 간 통신에는 필요하지 않습니다. 기본적으로 모든 서비스는 다른 서비스의 이름으로 그 서비스에 접근할 수 있습니다. 다음 예에서 `web`은 호스트 이름 `db`와 `database` 모두로 `db`에 접근할 수 있습니다.

```yaml
services:
  web:
    build: .
    links:
      - "db:database"
  db:
    image: postgres:latest
```

자세한 내용은 [links 레퍼런스](../../reference/compose-file/services.md#links)를 참고하세요.

## 디버깅

서비스가 다른 서비스에 접근할 수 없으면 다음 단계를 순서대로 진행하세요. 먼저 네트워크 구성이 올바른지 확인하고, 컨테이너가 실제로 연결되어 있는지 확인한 다음, 실제 연결을 테스트합니다.

### 포트 매핑 검사하기

어떤 호스트 포트가 컨테이너 포트에 매핑되는지 알아보려면 `docker compose port`를 사용합니다.

```bash
# Which host port maps to container port 5432 on db?
$ docker compose port db 5432
# Output: 0.0.0.0:8001
```

`docker compose up`을 실행할 때마다 호스트 포트가 바뀌는 동적 포트 매핑을 사용할 때 특히 유용합니다.

```yaml
services:
  web:
    image: nginx
    ports:
      - "80"   # Docker assigns the host port dynamically
```

```bash
$ docker compose port web 80
# Output: 0.0.0.0:55432
```

서비스를 확장하면 각 복제본이 고유한 동적 포트를 받습니다. 특정 복제본을 조회하려면 `--index`를 사용합니다.

```bash
$ docker compose up -d --scale web=3

$ docker compose port --index=1 web 80   # Output: 0.0.0.0:55001
$ docker compose port --index=2 web 80   # Output: 0.0.0.0:55002
$ docker compose port --index=3 web 80   # Output: 0.0.0.0:55003
```

기본적으로 `docker compose port`는 TCP 매핑을 찾습니다. 서비스가 같은 포트에서 TCP와 UDP를 모두 노출하면 `--protocol`을 사용합니다.

```bash
$ docker compose port --protocol=udp myservice 53
```

### 네트워크 구성원 확인하기

네트워크에 연결된 컨테이너를 확인하려면 다음과 같이 합니다(외부 네트워크나 사용자 지정 네트워크 간의 연결 문제를 해결할 때 유용합니다).

```bash
$ docker network inspect <network-name>
```

### 연결 확인하기

네트워크 구성원이 올바른데도 서비스가 서로 접근할 수 없으면 `docker compose exec`를 사용해 실행 중인 컨테이너 안에서 연결을 테스트합니다.

## 추가 레퍼런스 정보

사용할 수 있는 네트워크 구성 옵션의 전체 내용은 다음 레퍼런스를 참고하세요.

- [최상위 `networks` 요소](../../reference/compose-file/networks.md)
- [서비스 수준 `networks` 속성](../../reference/compose-file/container-spec.md#networks)
