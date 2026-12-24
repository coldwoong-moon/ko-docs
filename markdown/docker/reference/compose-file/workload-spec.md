<!-- 원문: https://docs.docker.com/reference/compose-file/workload-spec/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 워크로드 명세

서비스, 작업, 초기화 컨테이너는 많은 속성을 공유합니다. 각 속성은 다음 페이지 가운데 한 곳에 한 번만 문서화되어 있습니다.

| 페이지 | 서비스 | 작업 | `pre_start` 초기화 컨테이너 |
| ---- | :------: | :--: | :-------------------------: |
| [컨테이너 명세](container-spec.md) | ✓ | ✓ | ✓ |
| [워크로드 명세](#) | ✓ | ✓ | |
| [서비스](services.md) | ✓ | | |
| [작업](jobs.md) | | ✓ | |

- 컨테이너 명세는 `image`, `command`, `environment` 같은 단일 컨테이너의 속성을 다룹니다.
- 워크로드 명세는 Compose가 서비스나 작업일 수 있는 워크로드를 빌드하고, 노출하고, 상태를 확인하는 방법과 특정 실행에 포함되는지 여부를 다룹니다. `build`, `ports`, `healthcheck`, `profiles` 같은 속성을 사용합니다.

일부 속성은 공유되지만 서비스와 작업에서 다르게 동작합니다. [`depends_on`](#depends_on)과 [`extends`](#extends)가 그렇습니다. 워크로드 명세에서 각각의 차이를 설명합니다.

## 속성

### `build`

`build`는 [Compose Build 명세](build.md)에 정의된 대로 소스에서 컨테이너 이미지를 만들기 위한 빌드 구성을 지정합니다.

### `depends_on`

`depends_on` 속성을 사용하면 서비스의 시작과 종료 순서를 제어할 수 있습니다. 서비스가 밀접하게 결합되어 있고 시작 순서가 애플리케이션의 기능에 영향을 주는 경우에 유용합니다.

`depends_on`은 서비스와 작업에서 다르게 동작합니다.

- 서비스는 다른 서비스에만 의존할 수 있습니다. [작업](jobs.md)에는 의존할 수 없습니다.
- 작업은 서비스와 다른 작업에 의존할 수 있습니다. `docker compose run`은 작업이 의존하는 서비스를 시작하고 작업을 먼저 실행합니다. 다른 작업이 의존하는 작업은 일반 컨테이너로 실행되며 실행 기록이 없습니다. Docker Engine은 예약된 작업을 시작할 때 `depends_on`을 평가하지 않습니다.

#### 짧은 문법

짧은 문법 변형은 의존성의 서비스 이름만 지정합니다. 서비스 의존성은 다음과 같은 동작을 일으킵니다.

- Compose는 의존성 순서대로 서비스를 만듭니다. 다음 예에서 `db`와 `redis`는 `web`보다 먼저 만들어집니다.

- Compose는 의존성 순서대로 서비스를 제거합니다. 다음 예에서 `web`은 `db`와 `redis`보다 먼저 제거됩니다.

간단한 예는 다음과 같습니다.

```yml
services:
  web:
    build: .
    depends_on:
      - db
      - redis
  redis:
    image: redis
  db:
    image: postgres:18
```

Compose는 의존하는 서비스를 시작하기 전에 의존성 서비스가 시작되었음을 보장합니다. 짧은 문법을 사용하면 Compose는 의존하는 서비스를 시작하기 전에 의존성 서비스가 "정상" 상태가 되기를 기다리지 않습니다.

#### 긴 문법

긴 문법을 사용하면 짧은 형식으로 표현할 수 없는 추가 필드를 구성할 수 있습니다.

- `restart`: `true`로 설정하면 Compose는 의존성 서비스를 업데이트한 뒤 이 서비스를 다시 시작합니다. Compose 작업이 제어하는 명시적인 재시작에 적용되며, 컨테이너가 죽은 뒤 컨테이너 런타임이 수행하는 자동 재시작은 제외됩니다.
- `condition`: 의존성이 충족된 것으로 간주되는 조건을 설정합니다.

    - `service_started`: 앞에서 설명한 짧은 문법과 같습니다.
    - `service_healthy`: 의존하는 서비스를 시작하기 전에 의존성이 ([`healthcheck`](#healthcheck)가 나타내는 대로) "정상" 상태여야 함을 지정합니다.
    - `service_completed_successfully`: 의존하는 서비스를 시작하기 전에 의존성이 성공적으로 완료될 때까지 실행되어야 함을 지정합니다.

- `required`: `false`로 설정하면 의존성 서비스가 시작되지 않았거나 사용할 수 없을 때 Compose는 경고만 표시합니다. 정의하지 않으면 `required`의 기본값은 `true`입니다.

서비스 의존성은 다음과 같은 동작을 일으킵니다.

- Compose는 의존성 순서대로 서비스를 만듭니다. 다음 예에서 `db`와 `redis`는 `web`보다 먼저 만들어집니다.

- Compose는 `service_healthy`로 표시된 의존성의 상태 확인이 통과할 때까지 기다립니다. 다음 예에서 `web`을 만들기 전에 `db`는 "정상" 상태여야 합니다.

- Compose는 의존성 순서대로 서비스를 제거합니다. 다음 예에서 `web`은 `db`와 `redis`보다 먼저 제거됩니다.

```yml
services:
  web:
    build: .
    depends_on:
      db:
        condition: service_healthy
        restart: true
      redis:
        condition: service_started
  redis:
    image: redis
  db:
    image: postgres:18
```

Compose는 의존하는 서비스를 시작하기 전에 의존성 서비스가 시작되었음을 보장합니다. Compose는 의존하는 서비스를 시작하기 전에 `service_healthy`로 표시된 의존성 서비스가 "정상" 상태임을 보장합니다.

### `expose`

`expose`는 Compose가 컨테이너에서 노출하는 (들어오는) 포트나 포트 범위를 정의합니다. 이 포트는 연결된 서비스에서 접근할 수 있어야 하며 호스트 머신에 게시해서는 안 됩니다. 내부 컨테이너 포트만 지정할 수 있습니다.

문법은 `<portnum>/[<proto>]`이며 포트 범위에는 `<startport-endport>/[<proto>]`를 사용합니다. 명시적으로 설정하지 않으면 `tcp` 프로토콜을 사용합니다.

```yml
expose:
  - "3000"
  - "8000"
  - "8080-8085/tcp"
```

!!! note "Note"

    이미지의 Dockerfile이 이미 포트를 노출한다면 Compose 파일에 `expose`가 설정되어 있지 않더라도 네트워크의 다른 컨테이너에서 볼 수 있습니다.

### `extends`

`extends`를 사용하면 서로 다른 파일이나 프로젝트 간에 공통 구성을 공유할 수 있습니다. 옵션 집합을 한 번 정의한 다음 서비스나 작업에서 참조하고 필요한 속성을 재정의하세요.

서비스는 다른 서비스만 확장할 수 있고 작업은 다른 작업만 확장할 수 있습니다. `extends` 값은 필수 키 `service`와 선택적 키 `file`이 있는 매핑입니다.

- `service`: 기반으로 사용할 서비스나 작업의 이름입니다. 예를 들면 `web`이나 `database`입니다.
- `file`: 그 서비스나 작업을 정의하는 Compose 구성 파일의 위치입니다. 작업의 파일은 `jobs` 최상위 요소 아래에 선언해야 합니다.

```yaml
extends:
  file: common.yml
  service: webapp
```

`file`을 설정하지 않으면 참조되는 작업이나 서비스가 같은 Compose 파일에 선언되어 있는 것입니다.

```yaml
jobs:
  base-task:
    image: myapp:latest
    environment:
      LOG_LEVEL: info
    triggers:
      manual: true

  nightly-report:
    extends:
      service: base-task
    command: ./generate-report.sh
    triggers:
      schedule:
        - "0 3 * * *"
```

`docker stack deploy`로 배포할 때는 `extends`가 지원되지 않습니다.

다음 절의 제한 사항, 조회 규칙, 순환 참조 처리는 서비스와 작업에 모두 적용됩니다.

#### 제한 사항

`extends`로 가져오는 서비스는 다른 자원에 의존할 수 있습니다. 이런 의존성은 두 가지 형태입니다.

- 명시적인 속성. 서비스가 `volumes`, `networks`, `configs`, `secrets`, `links`, `volumes_from`, `depends_on`을 사용해 자원을 직접 나열합니다.
- `service:{name}` 참조. 서비스가 `ipc`, `pid`, `network_mode`를 사용해 다른 서비스의 네임스페이스를 공유합니다. 예를 들면 `network_mode: "service:vpn"`입니다.

Compose는 이렇게 참조된 자원을 확장된 Compose 파일로 자동으로 가져오지 않습니다. extends를 사용하는 Compose 파일에 필요한 모든 자원이 명시적으로 선언되어 있는지 확인하는 것은 사용자의 책임입니다.

`extends`의 순환 참조는 지원되지 않으며, 감지되면 Compose가 오류를 반환합니다.

#### 참조된 서비스 찾기

`file` 값은 다음과 같을 수 있습니다.

- 생략. 같은 Compose 파일 안의 다른 서비스를 참조함을 나타냅니다.
- 파일 경로. 다음 가운데 하나일 수 있습니다.

    - 상대 경로. 이 경로는 기본 Compose 파일의 위치를 기준으로 합니다.
    - 절대 경로.

`service`로 나타낸 서비스는 식별된 참조 Compose 파일에 있어야 합니다. 다음 경우에 Compose가 오류를 반환합니다.

- `service`로 나타낸 서비스를 찾을 수 없는 경우
- `file`로 나타낸 Compose 파일을 찾을 수 없는 경우

#### 서비스 정의 병합하기

현재 Compose 파일의 주 서비스 정의와 `extends`로 지정한 참조 서비스 정의는 다음과 같은 방식으로 병합됩니다.

- 매핑: 주 서비스 정의의 매핑에 있는 키가 참조된 서비스 정의의 매핑에 있는 키를 재정의합니다. 재정의되지 않은 키는 그대로 포함됩니다.
- 시퀀스: 항목이 새 시퀀스로 결합됩니다. 요소의 순서는 유지되며 참조된 항목이 먼저 오고 주 항목이 뒤에 옵니다.
- 스칼라: 주 서비스 정의의 키가 참조된 정의의 키보다 우선합니다.

##### 매핑

다음 키는 매핑으로 처리해야 합니다. `annotations`, `build.args`, `build.labels`, `build.extra_hosts`, `deploy.labels`, `deploy.update_config`, `deploy.rollback_config`, `deploy.restart_policy`, `deploy.resources.limits`, `environment`, `healthcheck`, `labels`, `logging.options`, `sysctls`, `storage_opt`, `extra_hosts`, `ulimits`

`healthcheck`에 적용되는 한 가지 예외는 참조된 매핑도 `disable: true`를 지정하지 않는 한 주 매핑에서 `disable: true`를 지정할 수 없다는 것입니다. 이 경우 Compose가 오류를 반환합니다. 예를 들어 다음 입력을 살펴보세요.

```yaml
services:
  common:
    image: busybox
    environment:
      TZ: utc
      PORT: 80
  cli:
    extends:
      service: common
    environment:
      PORT: 8080
```

`cli` 서비스에 대해 다음 구성이 만들어집니다. 배열 문법을 사용해도 같은 출력이 만들어집니다.

```yaml
environment:
  PORT: 8080
  TZ: utc
image: busybox
```

`blkio_config.device_read_bps`, `blkio_config.device_read_iops`, `blkio_config.device_write_bps`, `blkio_config.device_write_iops`, `devices`, `volumes` 아래의 항목도 컨테이너 안의 대상 경로를 키로 하는 매핑으로 처리됩니다.

예를 들어 다음 입력을 살펴보세요.

```yaml
services:
  common:
    image: busybox
    volumes:
      - common-volume:/var/lib/backup/data:rw
  cli:
    extends:
      service: common
    volumes:
      - cli-volume:/var/lib/backup/data:ro
```

`cli` 서비스에 대해 다음 구성이 만들어집니다. 마운트된 경로가 이제 새 볼륨 이름을 가리키고 `ro` 플래그가 적용되었다는 점에 유의하세요.

```yaml
image: busybox
volumes:
- cli-volume:/var/lib/backup/data:ro
```

참조된 서비스 정의에 `extends` 매핑이 있으면 그 아래의 항목이 새로 병합된 정의로 복사됩니다. 그런 다음 `extends` 키가 남지 않을 때까지 병합 과정이 다시 시작됩니다.

예를 들어 다음 입력을 살펴보세요.

```yaml
services:
  base:
    image: busybox
    user: root
  common:
    image: busybox
    extends:
      service: base
  cli:
    extends:
      service: common
```

`cli` 서비스에 대해 다음 구성이 만들어집니다. 여기서 `cli` 서비스는 `common` 서비스에서 `user` 키를 가져오며, 이 키는 다시 `base` 서비스에서 온 것입니다.

```yaml
image: busybox
user: root
```

##### 시퀀스

다음 키는 시퀀스로 처리해야 합니다. `cap_add`, `cap_drop`, `configs`, `deploy.placement.constraints`, `deploy.placement.preferences`, `deploy.reservations.generic_resources`, `device_cgroup_rules`, `expose`, `external_links`, `ports`, `secrets`, `security_opt`. 병합으로 생긴 중복은 제거되므로 시퀀스에는 고유한 요소만 들어 있습니다.

예를 들어 다음 입력을 살펴보세요.

```yaml
services:
  common:
    image: busybox
    security_opt:
      - label=role:ROLE
  cli:
    extends:
      service: common
    security_opt:
      - label=user:USER
```

`cli` 서비스에 대해 다음 구성이 만들어집니다.

```yaml
image: busybox
security_opt:
- label=role:ROLE
- label=user:USER
```

목록 문법을 사용하는 경우 `dns`, `dns_search`, `env_file`, `tmpfs` 키도 시퀀스로 처리해야 합니다. 앞에서 언급한 시퀀스 필드와 달리 병합으로 생긴 중복이 제거되지 않습니다.

##### 스칼라

서비스 정의에서 허용되는 다른 모든 키는 스칼라로 처리해야 합니다.

### `healthcheck`

`healthcheck` 속성은 서비스 컨테이너가 "정상"인지 판단하기 위해 실행하는 확인을 선언합니다. 서비스의 Docker 이미지가 설정한 HEALTHCHECK Dockerfile 지시어와 같은 방식으로 동작하고 기본값도 같습니다. Compose 파일은 Dockerfile에 설정된 값을 재정의할 수 있습니다.

`HEALTHCHECK`에 대한 자세한 내용은 [Dockerfile 레퍼런스](../dockerfile.md#healthcheck)를 참고하세요.

```yml
healthcheck:
  test: ["CMD", "curl", "-f", "http://localhost"]
  interval: 1m30s
  timeout: 10s
  retries: 3
  start_period: 40s
  start_interval: 5s
```

`interval`, `timeout`, `start_period`, `start_interval`은 [기간으로 지정](extension.md#specifying-durations)합니다.

`test`는 컨테이너 상태를 확인하기 위해 Compose가 실행하는 명령을 정의합니다. 문자열이나 목록일 수 있습니다. 목록이면 첫 번째 항목은 `NONE`, `CMD`, `CMD-SHELL` 가운데 하나여야 합니다. 문자열이면 `CMD-SHELL` 뒤에 그 문자열을 지정한 것과 같습니다.

```yml
# Hit the local web app
test: ["CMD", "curl", "-f", "http://localhost"]
```

`CMD-SHELL`을 사용하면 문자열로 구성한 명령을 컨테이너의 기본 셸(Linux의 경우 `/bin/sh`)로 실행합니다. 다음 두 형식은 같습니다.

```yml
test: ["CMD-SHELL", "curl -f http://localhost || exit 1"]
```

```yml
test: curl -f https://localhost || exit 1
```

`NONE`은 상태 확인을 비활성화하며, 주로 서비스의 Docker 이미지가 설정한 Dockerfile 상태 확인 지시어를 비활성화할 때 유용합니다. 또는 `disable: true`를 설정해 이미지가 설정한 상태 확인을 비활성화할 수 있습니다.

```yml
healthcheck:
  disable: true
```

### `ports`

`ports`는 호스트 머신과 컨테이너 간의 포트 매핑을 정의하는 데 사용됩니다. 컨테이너 안에서 실행되는 서비스에 외부에서 접근할 수 있게 하는 데 매우 중요합니다. 간단한 포트 매핑에는 짧은 문법을, 프로토콜 유형과 네트워크 모드 같은 추가 옵션이 필요하면 긴 문법을 사용해 정의할 수 있습니다.

!!! note "Note"

    포트 매핑은 `network_mode: host`와 함께 사용하면 안 됩니다. `network_mode: host`는 이미 컨테이너 포트를 호스트 네트워크에 직접 노출하므로 포트 매핑이 필요하지 않으며, 함께 사용하면 런타임 오류가 발생합니다.

#### 짧은 문법

짧은 문법은 호스트 IP, 호스트 포트, 컨테이너 포트를 설정하는 콜론으로 구분된 문자열이며 형식은 다음과 같습니다.

`[HOST:]CONTAINER[/PROTOCOL]`에서 각 부분은 다음과 같습니다.

- `HOST`는 `[IP:](port | range)`입니다(선택 사항). 설정하지 않으면 모든 네트워크 인터페이스(`0.0.0.0`)에 바인딩합니다.
- `CONTAINER`는 `port | range`입니다.
- `PROTOCOL`은 포트를 지정한 프로토콜 `tcp`나 `udp`로 제한합니다(선택 사항). 기본값은 `tcp`입니다.

!!! warning "Warning"

    호스트 IP(예: `127.0.0.1`)를 지정하지 않으면 Docker는 모든 인터페이스(`0.0.0.0`)에 바인딩하며 호스트 방화벽 규칙을 우회합니다. 호스트에 공용 IP 주소가 있으면 컨테이너가 인터넷에 직접 노출될 수 있습니다. 자세한 내용은 [포트 게시와 매핑](../../engine/network/port-publishing.md)을 참고하세요.

포트는 단일 값이나 범위일 수 있습니다. `HOST`와 `CONTAINER`는 동등한 범위를 사용해야 합니다.

두 포트를 모두 지정하거나(`HOST:CONTAINER`) 컨테이너 포트만 지정할 수 있습니다. 후자의 경우 컨테이너 런타임이 호스트의 할당되지 않은 포트를 자동으로 할당합니다.

[YAML 60진수 부동 소수점](https://yaml.org/type/float.html)과의 충돌을 피하기 위해 `HOST:CONTAINER`는 항상 (따옴표로 묶은) 문자열로 지정해야 합니다.

IPv6 주소는 대괄호로 묶을 수 있습니다.

예는 다음과 같습니다.

```yml
ports:
  - "3000"
  - "3000-3005"
  - "8000:8000"
  - "9090-9091:8080-8081"
  - "49100:22"
  - "8000-9000:80"
  - "127.0.0.1:8001:8001"
  - "127.0.0.1:5000-5010:5000-5010"
  - "::1:6000:6000"
  - "[::1]:6001:6001"
  - "6060:6060/udp"
```

!!! note "Note"

    컨테이너 엔진이 호스트 IP 매핑을 지원하지 않으면 Compose는 Compose 파일을 거부하고 지정된 호스트 IP를 무시합니다.

#### 긴 문법

긴 문법을 사용하면 짧은 형식으로 표현할 수 없는 추가 필드를 구성할 수 있습니다.

- `target`: 컨테이너 포트입니다.
- `published`: 공개적으로 노출되는 포트입니다. 문자열로 정의하며 `start-end` 문법을 사용해 범위로 설정할 수 있습니다. 이 경우 설정한 범위 안에서 사용할 수 있는 남은 포트가 실제 포트로 할당됩니다.
- `host_ip`: 호스트 IP 매핑입니다. 설정하지 않으면 모든 네트워크 인터페이스(`0.0.0.0`)에 바인딩합니다.
- `protocol`: 포트 프로토콜(`tcp` 또는 `udp`)입니다. 기본값은 `tcp`입니다.
- `app_protocol`: 이 포트를 사용하는 애플리케이션 프로토콜(TCP/IP 4계층 / OSI 7계층)입니다. 선택 사항이며, Compose가 이해하는 프로토콜에 대해 더 풍부한 동작을 제공하기 위한 힌트로 사용할 수 있습니다.
- `mode`: Swarm 설정에서 포트를 게시하는 방식을 지정합니다. `host`로 설정하면 Swarm의 모든 노드에 포트를 게시합니다. `ingress`로 설정하면 Swarm의 노드 간에 로드 밸런싱할 수 있습니다. 기본값은 `ingress`입니다.
- `name`: 서비스 안에서의 용도를 문서화하는 데 사용하는, 사람이 읽을 수 있는 포트 이름입니다.

```yml
ports:
  - name: web
    target: 80
    host_ip: 127.0.0.1
    published: "8080"
    protocol: tcp
    app_protocol: http
    mode: host

  - name: web-secured
    target: 443
    host_ip: 127.0.0.1
    published: "8083-9000"
    protocol: tcp
    app_protocol: https
    mode: host
```

### `profiles`

`profiles`는 서비스나 작업을 활성화할 이름 있는 프로파일의 목록을 정의합니다. `profiles`가 있는 서비스나 작업은 `docker compose run` 같은 명령에서 이름을 지정하지 않는 한 프로파일 가운데 하나 이상이 활성화되었을 때만 활성화됩니다. 이름을 지정한 경우에는 Compose가 그 프로파일을 활성화합니다.

`profiles`가 있으면 `[a-zA-Z0-9][a-zA-Z0-9_.-]+` 정규식 형식을 따릅니다.

```yaml
services:
  frontend:
    image: frontend
    profiles: ["frontend"]

  phpmyadmin:
    image: phpmyadmin
    depends_on:
      - db
    profiles:
      - debug
```

자세한 내용은 [프로파일](profiles.md)과 [Compose에서 프로파일 사용하기](../../compose/how-tos/profiles.md)를 참고하세요.

### `stdin_open`

`stdin_open`은 stdin이 할당된 상태로 실행되도록 서비스의 컨테이너를 구성합니다. `-i` 플래그로 컨테이너를 실행하는 것과 같습니다. 자세한 내용은 [stdin을 열린 상태로 유지하기](https://docs.docker.com/reference/cli/docker/container/run/#interactive)를 참고하세요.

지원되는 값은 `true`나 `false`입니다.

### `tty`

`tty`는 TTY와 함께 실행되도록 서비스의 컨테이너를 구성합니다. `-t`나 `--tty` 플래그로 컨테이너를 실행하는 것과 같습니다. 자세한 내용은 [의사 TTY 할당하기](https://docs.docker.com/reference/cli/docker/container/run/#tty)를 참고하세요.

지원되는 값은 `true`나 `false`입니다.
