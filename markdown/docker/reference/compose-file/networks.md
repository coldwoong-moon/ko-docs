<!-- 원문: https://docs.docker.com/reference/compose-file/networks/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Compose에서 네트워크 정의하고 관리하기

네트워크를 사용하면 서비스가 서로 통신할 수 있습니다. 기본적으로 Compose는 앱에 단일 네트워크를 설정합니다. 서비스의 각 컨테이너는 기본 네트워크에 참여하며, 그 네트워크의 다른 컨테이너가 접근할 수 있고 서비스 이름으로 찾을 수 있습니다. 최상위 `networks` 요소를 사용하면 여러 서비스에서 재사용할 수 있는 이름 있는 네트워크를 구성할 수 있습니다.

여러 서비스에서 네트워크를 사용하려면 `services` 최상위 요소 안에서 [networks](services.md) 속성을 사용해 각 서비스에 명시적으로 접근 권한을 부여해야 합니다. `networks` 최상위 요소에는 더 세밀하게 제어할 수 있는 추가 문법이 있습니다.

## 예제

### 기본적인 예

다음 예에서는 런타임에 `front-tier`와 `back-tier` 네트워크가 만들어지고 `frontend` 서비스가 `front-tier`와 `back-tier` 네트워크에 연결됩니다.

```yml
services:
  frontend:
    image: example/webapp
    networks:
      - front-tier
      - back-tier

networks:
  front-tier:
  back-tier:
```

### 고급 예

```yml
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
    image: postgres:18
    networks:
      - backend

networks:
  frontend:
    # Specify driver options
    driver: bridge
    driver_opts:
      com.docker.network.bridge.host_binding_ipv4: "127.0.0.1"
  backend:
    # Use a custom driver
    driver: custom-driver
```

이 예는 두 개의 사용자 지정 네트워크를 정의하는 Compose 파일을 보여 줍니다. `proxy` 서비스와 `db` 서비스는 공통 네트워크를 공유하지 않으므로 서로 격리됩니다. `app`만 둘 모두와 통신할 수 있습니다.

## 기본 네트워크

Compose 파일이 명시적인 네트워크를 선언하지 않으면 Compose는 암시적인 `default` 네트워크를 사용합니다. 명시적인 [`networks`](container-spec.md#networks) 선언이 없는 서비스는 Compose가 이 `default` 네트워크에 연결합니다.

```yml
services:
  some-service:
    image: foo
```

이 예는 실제로 다음과 같습니다.

```yml
services:
  some-service:
    image: foo
    networks:
      default: {}  
networks:
  default: {}      
```

명시적인 선언으로 `default` 네트워크를 사용자 지정할 수 있습니다.

```yml
networks:
  default: 
    name: a_network # Use a custom name
    driver_opts:    # pass options to driver for network creation
      com.docker.network.bridge.host_binding_ipv4: 127.0.0.1
```

옵션은 [Docker Engine 문서](../../engine/network/drivers/bridge.md#options)를 참고하세요.

## 속성

### `attachable`

`attachable`을 `true`로 설정하면 서비스뿐 아니라 독립 실행형 컨테이너도 이 네트워크에 연결할 수 있습니다. 독립 실행형 컨테이너가 네트워크에 연결되면 같은 네트워크에 연결된 서비스와 다른 독립 실행형 컨테이너와 통신할 수 있습니다.

```yml
networks:
  mynet1:
    driver: overlay
    attachable: true
```

### `driver`

`driver`는 이 네트워크에 사용할 드라이버를 지정합니다. 플랫폼에서 드라이버를 사용할 수 없으면 Compose가 오류를 반환합니다.

```yml
networks:
  db-data:
    driver: bridge
```

드라이버와 사용할 수 있는 옵션에 대한 자세한 내용은 [네트워크 드라이버](../../engine/network/drivers/index.md)를 참고하세요.

### `driver_opts`

`driver_opts`는 드라이버에 전달할 옵션 목록을 키-값 쌍으로 지정합니다. 이 옵션은 드라이버에 따라 다릅니다.

```yml
networks:
  frontend:
    driver: bridge
    driver_opts:
      com.docker.network.bridge.host_binding_ipv4: "127.0.0.1"
```

자세한 내용은 [네트워크 드라이버 문서](../../engine/network/index.md)를 참고하세요.

### `enable_ipv4`

`enable_ipv4`는 IPv4 주소 할당을 비활성화하는 데 사용할 수 있습니다.

```yml
  networks:
    ip6net:
      enable_ipv4: false
      enable_ipv6: true
```

### `enable_ipv6`

`enable_ipv6`는 IPv6 주소 할당을 활성화합니다.

```yml
  networks:
    ip6net:
      enable_ipv6: true
```

### `external`

`true`로 설정한 경우는 다음과 같습니다.

- `external`은 이 네트워크의 수명 주기가 애플리케이션의 수명 주기 외부에서 관리됨을 지정합니다. Compose는 이런 네트워크를 만들려고 하지 않으며, 존재하지 않으면 오류를 반환합니다.
- name을 제외한 다른 모든 속성은 의미가 없습니다. Compose가 다른 속성을 감지하면 Compose 파일을 유효하지 않은 것으로 거부합니다.

다음 예에서 `proxy`는 외부 세계로 나가는 게이트웨이입니다. Compose는 네트워크를 만들려고 하는 대신 플랫폼에서 `outside`라는 기존 네트워크를 조회해 `proxy` 서비스의 컨테이너를 연결합니다.

```yml
services:
  proxy:
    image: example/proxy
    networks:
      - outside
      - default
  app:
    image: example/app
    networks:
      - default

networks:
  outside:
    external: true
```

### `ipam`

`ipam`은 사용자 지정 IPAM 구성을 지정합니다. 여러 속성이 있는 객체이며 각 속성은 선택 사항입니다.

- `driver`: 기본값 대신 사용할 사용자 지정 IPAM 드라이버입니다.
- `config`: 0개 이상의 구성 요소가 있는 목록이며, 각 요소에는 다음이 들어 있습니다.

    - `subnet`: 네트워크 세그먼트를 나타내는 CIDR 형식의 서브넷
    - `ip_range`: 컨테이너 IP를 할당할 IP 범위
    - `gateway`: 마스터 서브넷의 IPv4 또는 IPv6 게이트웨이
    - `aux_addresses`: 네트워크 드라이버가 사용하는 보조 IPv4 또는 IPv6 주소로, 호스트 이름에서 IP로의 매핑

- `options`: 키-값 매핑으로 된 드라이버별 옵션입니다.

```yml
networks:
  mynet1:
    ipam:
      driver: default
      config:
        - subnet: 172.28.0.0/16
          ip_range: 172.28.5.0/24
          gateway: 172.28.5.254
          aux_addresses:
            host1: 172.28.1.5
            host2: 172.28.1.6
            host3: 172.28.1.7
      options:
        foo: bar
        baz: "0"
```

### `internal`

기본적으로 Compose는 네트워크에 외부 연결을 제공합니다. `internal`을 `true`로 설정하면 외부와 격리된 네트워크를 만들 수 있습니다.

### `labels`

`labels`를 사용해 컨테이너에 메타데이터를 추가합니다. 배열이나 딕셔너리를 사용할 수 있습니다.

레이블이 다른 소프트웨어가 사용하는 레이블과 충돌하지 않도록 역방향 DNS 표기법을 사용하는 것이 좋습니다.

```yml
networks:
  mynet1:
    labels:
      com.example.description: "Financial transaction network"
      com.example.department: "Finance"
      com.example.label-with-empty-value: ""
```

```yml
networks:
  mynet1:
    labels:
      - "com.example.description=Financial transaction network"
      - "com.example.department=Finance"
      - "com.example.label-with-empty-value"
```

Compose는 `com.docker.compose.project`와 `com.docker.compose.network` 레이블을 설정합니다.

### `name`

`name`은 네트워크의 사용자 지정 이름을 설정합니다. name 필드는 특수 문자가 들어 있는 네트워크를 참조하는 데 사용할 수 있습니다. 이름은 그대로 사용되며 프로젝트 이름으로 범위가 지정되지 않습니다.

```yml
networks:
  network1:
    name: my-app-net
```

`external` 속성과 함께 사용해 Compose가 검색해야 하는 플랫폼 네트워크를 정의할 수도 있습니다. 일반적으로 매개변수를 사용해 Compose 파일에 런타임별 값을 하드 코딩할 필요가 없게 합니다.

```yml
networks:
  network1:
    external: true
    name: "${NETWORK_ID}"
```

## 추가 자료

더 많은 예는 [Compose의 네트워킹](../../compose/how-tos/networking.md)을 참고하세요.
