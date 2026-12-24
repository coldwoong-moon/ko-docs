<!-- 원문: https://docs.docker.com/reference/compose-file/deploy/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Compose Deploy 명세

!!! note "Note"

    이것은 Compose 명세의 선택적인 부분입니다.

Deploy는 여러 환경에서 컨테이너의 동작을 관리하기 위한 배포 명세 집합을 제공합니다.

## 속성

### `endpoint_mode`

`endpoint_mode`는 서비스에 연결하는 외부 클라이언트의 서비스 검색 방법을 지정합니다. Compose Deploy 명세는 두 가지 표준 값을 정의합니다.

* `endpoint_mode: vip`: 클라이언트가 네트워크에서 서비스에 접근하는 프런트엔드 역할을 하는 가상 IP(VIP)를 서비스에 할당합니다. 플랫폼은 클라이언트와 서비스를 실행하는 노드 사이에서 요청을 라우팅하며, 클라이언트는 서비스에 참여하는 노드 수나 그 IP 주소, 포트를 알지 못합니다.

* `endpoint_mode: dnsrr`: 플랫폼은 서비스 이름에 대한 DNS 쿼리가 IP 주소 목록을 반환하도록 서비스의 DNS 항목을 설정하며(DNS 라운드 로빈), 클라이언트는 그 가운데 하나에 직접 연결합니다.

```yml
services:
  frontend:
    image: example/webapp
    ports:
      - "8080:80"
    deploy:
      mode: replicated
      replicas: 2
      endpoint_mode: vip
```

### `labels`

`labels`는 서비스의 메타데이터를 지정합니다. 이 레이블은 서비스에만 설정되며 서비스의 컨테이너에는 설정되지 않습니다. 플랫폼에 Compose 애플리케이션 모델과 대응하는 "서비스"라는 네이티브 개념이 있다고 가정합니다.

```yml
services:
  frontend:
    image: example/webapp
    deploy:
      labels:
        com.example.description: "This label will appear on the web service"
```

### `mode`

`mode`는 서비스나 작업을 실행하는 데 사용하는 복제 모델을 정의합니다. 옵션은 다음과 같습니다.

- `global`: 중지할 때까지 물리 노드마다 정확히 하나의 태스크가 계속 실행되게 합니다.
- `replicated`: 중지할 때까지 여러 노드에서 지정한 수의 태스크를 계속 실행합니다(기본값).
- `replicated-job`: 완료 상태(코드 0으로 종료)가 될 때까지 정의된 수의 태스크를 실행합니다.

    - 총 태스크 수는 `replicas`로 결정됩니다.
    - `max-concurrent` 옵션으로 동시성을 제한할 수 있습니다(CLI 전용).

- `global-job`: 물리 노드마다 하나의 태스크를 완료 상태(코드 0으로 종료)가 될 때까지 실행합니다.

    - 새 노드가 추가되면 자동으로 실행됩니다.

```yml
services:
  frontend:
    image: example/webapp
    deploy:
      mode: global

  batch-job:
    image: example/processor
    deploy:
      mode: replicated-job
      replicas: 5

  maintenance:
    image: example/updater
    deploy:
      mode: global-job
```

!!! note "Note"

    - 작업 모드(`replicated-job`과 `global-job`)는 완료되어 코드 0으로 종료하는 태스크를 위해 설계되었습니다.
    - 완료된 태스크는 명시적으로 제거할 때까지 남습니다.
    - 동시성을 제어하는 `max-concurrent` 같은 옵션은 CLI에서만 지원되며 Compose에서는 사용할 수 없습니다.

작업 옵션과 동작에 대한 더 자세한 정보는 [Docker CLI 문서](https://docs.docker.com/reference/cli/docker/service/create/#running-as-a-job)를 참고하세요.

### `placement`

`placement`는 플랫폼이 서비스 컨테이너를 실행할 물리 노드를 선택하기 위한 제약 조건과 선호를 지정합니다.

#### `constraints`

`constraints`는 플랫폼의 노드가 서비스 컨테이너를 실행하기 위해 충족해야 하는 필수 속성을 정의합니다. 추가 예는 [CLI 레퍼런스 문서](https://docs.docker.com/reference/cli/docker/service/create/#constraint)를 참고하세요.

```yml
deploy:
  placement:
    constraints:
      - node.labels.disktype==ssd
```

#### `preferences`

`preferences`는 데이터센터 노드 레이블의 값에 걸쳐 태스크를 고르게 분산하는 전략을 정의합니다(현재 지원되는 전략은 `spread`뿐입니다). 추가 예는 [CLI 레퍼런스 문서](https://docs.docker.com/reference/cli/docker/service/create/#placement-pref)를 참고하세요.

```yml
deploy:
  placement:
    preferences:
      - spread: node.labels.zone
```

### `replicas`

서비스가 `replicated`(기본값)이면 `replicas`는 항상 실행되어야 하는 컨테이너 수를 지정합니다.

```yml
services:
  frontend:
    image: example/webapp
    deploy:
      mode: replicated
      replicas: 6
```

### `resources`

`resources`는 컨테이너를 플랫폼에서 실행하기 위한 물리 자원 제약 조건을 구성합니다. 이 제약 조건은 다음과 같이 구성할 수 있습니다.

- `limits`: 플랫폼은 컨테이너가 더 많은 자원을 할당하지 못하게 해야 합니다.
- `reservations`: 플랫폼은 컨테이너가 최소한 구성된 양을 할당할 수 있도록 보장해야 합니다.

```yml
services:
  frontend:
    image: example/webapp
    deploy:
      resources:
        limits:
          cpus: '0.50'
          memory: 50M
          pids: 1
        reservations:
          cpus: '0.25'
          memory: 20M
```

#### `cpus`

`cpus`는 컨테이너가 사용할 수 있는 CPU 자원의 제한이나 예약을 코어 수로 구성합니다.

#### `memory`

`memory`는 컨테이너가 할당할 수 있는 메모리양의 제한이나 예약을 [바이트 값](extension.md#specifying-byte-values)을 표현하는 문자열로 구성합니다.

#### `pids`

`pids`는 컨테이너의 PID 제한을 정수로 조정합니다.

#### `devices`

`devices`는 컨테이너가 사용할 수 있는 장치의 예약을 구성합니다. 예약 목록을 포함하며, 각 예약은 `capabilities`, `driver`, `count`, `device_ids`, `options` 매개변수가 있는 객체로 설정합니다.

장치는 기능(capability) 목록을 사용해 예약하므로 `capabilities`가 유일한 필수 필드입니다. 예약에 성공하려면 장치가 요청한 모든 기능을 충족해야 합니다.

##### `capabilities`

`capabilities`는 일반 기능과 드라이버별 기능을 모두 표현하는 문자열 목록으로 설정합니다. 현재 인식되는 일반 기능은 다음과 같습니다.

- `gpu`: 그래픽 가속기
- `tpu`: AI 가속기

이름 충돌을 피하기 위해 드라이버별 기능에는 드라이버 이름을 접두사로 붙여야 합니다. 예를 들어 NVIDIA CUDA 지원 가속기를 예약하면 다음과 같을 수 있습니다.

```yml
deploy:
  resources:
    reservations:
      devices:
        - capabilities: ["nvidia-compute"]
```

##### `driver`

`driver` 필드를 사용해 예약된 장치에 다른 드라이버를 요청할 수 있습니다. 값은 문자열로 지정합니다.

```yml
deploy:
  resources:
    reservations:
      devices:
        - capabilities: ["nvidia-compute"]
          driver: nvidia
```

##### `count`

`count`를 `all`로 설정하거나 지정하지 않으면 Compose는 요청한 기능을 충족하는 모든 장치를 예약합니다. 그렇지 않으면 최소한 지정한 수의 장치를 예약합니다. 값은 정수로 지정합니다.

```yml
deploy:
  resources:
    reservations:
      devices:
        - capabilities: ["tpu"]
          count: 2
```

`count`와 `device_ids` 필드는 상호 배타적입니다. 둘 다 지정하면 Compose가 오류를 반환합니다.

##### `device_ids`

`device_ids`를 설정하면 Compose는 요청한 기능을 충족하는 경우 지정한 ID의 장치를 예약합니다. 값은 문자열 목록으로 지정합니다.

```yml
deploy:
  resources:
    reservations:
      devices:
        - capabilities: ["gpu"]
          device_ids: ["GPU-f123d1c9-26bb-df9b-1c23-4a731f61d8c7"]
```

`count`와 `device_ids` 필드는 상호 배타적입니다. 둘 다 지정하면 Compose가 오류를 반환합니다.

##### `options`

드라이버별 옵션은 `options`에 키-값 쌍으로 설정할 수 있습니다.

```yml
deploy:
  resources:
    reservations:
      devices:
        - capabilities: ["gpu"]
          driver: gpuvendor
          options:
            virtualization: false
```

### `restart_policy`

`restart_policy`는 컨테이너가 종료될 때 다시 시작할지와 그 방법을 구성합니다. `restart_policy`를 설정하지 않으면 Compose는 서비스 구성에 설정된 `restart` 필드를 고려합니다.

- `condition`. 다음과 같이 설정할 수 있습니다.

    - `none`: 종료 상태와 관계없이 컨테이너를 자동으로 다시 시작하지 않습니다.
    - `on-failure`: 0이 아닌 종료 코드로 나타나는 오류로 컨테이너가 종료되면 다시 시작합니다.
    - `any`(기본값): 종료 상태와 관계없이 컨테이너를 다시 시작합니다.

- `delay`: 재시작 시도 사이에 기다리는 시간이며 [기간](extension.md#specifying-durations)으로 지정합니다. 기본값은 0이며 재시작 시도가 즉시 일어날 수 있음을 뜻합니다.
- `max_attempts`: 포기하기 전에 허용되는 실패한 재시작 시도의 최대 횟수입니다. (기본값: 무제한 재시도) 실패한 시도는 컨테이너가 `window`로 정의한 시간 안에 성공적으로 다시 시작되지 않은 경우에만 `max_attempts`에 포함됩니다. 예를 들어 `max_attempts`가 `2`로 설정되어 있고 첫 번째 시도에서 컨테이너가 시간 안에 다시 시작되지 못하면, Compose는 그런 실패가 두 번 발생할 때까지 계속 재시도합니다. 두 번보다 많이 시도하게 되더라도 그렇습니다.
- `window`: 재시작한 뒤 성공했는지 판단하기 위해 기다리는 시간이며 [기간](extension.md#specifying-durations)으로 지정합니다(기본값: 재시작 직후 결과를 평가합니다).

```yml
deploy:
  restart_policy:
    condition: on-failure
    delay: 5s
    max_attempts: 3
    window: 120s
```

### `rollback_config`

`rollback_config`는 업데이트가 실패한 경우 서비스를 롤백하는 방식을 구성합니다.

- `parallelism`: 한 번에 롤백할 컨테이너 수입니다. 0으로 설정하면 모든 컨테이너가 동시에 롤백됩니다.
- `delay`: 각 컨테이너 그룹의 롤백 사이에 기다리는 시간입니다(기본값 0s).
- `failure_action`: 롤백이 실패했을 때 수행할 동작입니다. `continue`나 `pause` 가운데 하나입니다(기본값 `pause`).
- `monitor`: 각 태스크를 업데이트한 뒤 실패를 모니터링하는 기간 `(ns|us|ms|s|m|h)`입니다(기본값 0s).
- `max_failure_ratio`: 롤백하는 동안 허용할 실패율입니다(기본값 0).
- `order`: 롤백하는 동안의 작업 순서입니다. `stop-first`(새 태스크를 시작하기 전에 이전 태스크를 중지)나 `start-first`(새 태스크를 먼저 시작하고 실행 중인 태스크가 잠시 겹침) 가운데 하나입니다(기본값 `stop-first`).

### `update_config`

`update_config`는 서비스를 업데이트하는 방식을 구성합니다. 롤링 업데이트를 구성할 때 유용합니다.

- `parallelism`: 한 번에 업데이트할 컨테이너 수입니다.
- `delay`: 컨테이너 그룹의 업데이트 사이에 기다리는 시간입니다.
- `failure_action`: 업데이트가 실패했을 때 수행할 동작입니다. `continue`, `rollback`, `pause` 가운데 하나입니다(기본값: `pause`).
- `monitor`: 각 태스크를 업데이트한 뒤 실패를 모니터링하는 기간 `(ns|us|ms|s|m|h)`입니다(기본값 0s).
- `max_failure_ratio`: 업데이트하는 동안 허용할 실패율입니다.
- `order`: 업데이트하는 동안의 작업 순서입니다. `stop-first`(새 태스크를 시작하기 전에 이전 태스크를 중지)나 `start-first`(새 태스크를 먼저 시작하고 실행 중인 태스크가 잠시 겹침) 가운데 하나입니다(기본값 `stop-first`).

```yml
deploy:
  update_config:
    parallelism: 2
    delay: 10s
    order: stop-first
```
