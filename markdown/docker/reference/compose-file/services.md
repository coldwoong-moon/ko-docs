<!-- 원문: https://docs.docker.com/reference/compose-file/services/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Compose에서 서비스 정의하기

서비스는 애플리케이션 안에서 다른 구성 요소와 독립적으로 확장하거나 교체할 수 있는 컴퓨팅 자원의 추상적인 정의입니다. 서비스는 플랫폼이 복제 요구 사항과 배치 제약 조건에 따라 실행하는 컨테이너 집합으로 뒷받침됩니다. 서비스는 컨테이너로 뒷받침되므로 Docker 이미지와 런타임 인수 집합으로 정의됩니다. 서비스 안의 모든 컨테이너는 이 인수로 동일하게 만들어집니다.

Compose 파일은 `services` 최상위 요소를 맵으로 선언해야 합니다. 맵의 키는 서비스 이름을 나타내는 문자열이고 값은 서비스 정의입니다. 서비스 정의에는 각 서비스 컨테이너에 적용되는 구성이 들어 있습니다.

각 서비스는 서비스의 Docker 이미지를 만드는 방법을 정의하는 `build` 섹션을 포함할 수도 있습니다. Compose는 이 서비스 정의를 사용한 Docker 이미지 빌드를 지원합니다. 사용하지 않으면 `build` 섹션은 무시되며 Compose 파일은 여전히 유효한 것으로 간주됩니다. 빌드 지원은 Compose 명세의 선택적인 부분이며 [Compose Build 명세](build.md) 문서에 자세히 설명되어 있습니다.

각 서비스는 컨테이너를 실행하기 위한 런타임 제약 조건과 요구 사항을 정의합니다. `deploy` 섹션은 이런 제약 조건을 한데 묶고, 플랫폼이 사용할 수 있는 자원으로 컨테이너의 필요를 가장 잘 충족하도록 배포 전략을 조정할 수 있게 합니다. 배포 지원은 Compose 명세의 선택적인 부분이며 [Compose Deploy 명세](deploy.md) 문서에 자세히 설명되어 있습니다. 구현되지 않은 경우 `deploy` 섹션은 무시되며 Compose 파일은 여전히 유효한 것으로 간주됩니다.

## 속성이 정의된 위치

서비스, 작업, 초기화 컨테이너는 많은 속성을 공유합니다. 각 속성은 다음 페이지 가운데 한 곳에 한 번만 문서화되어 있습니다.

| 페이지 | 서비스 | 작업 | `pre_start` 초기화 컨테이너 |
| ---- | :------: | :--: | :-------------------------: |
| [컨테이너 명세](container-spec.md) | ✓ | ✓ | ✓ |
| [워크로드 명세](workload-spec.md) | ✓ | ✓ | |
| [서비스](#) | ✓ | | |
| [작업](jobs.md) | | ✓ | |

- 컨테이너 명세는 `image`, `command`, `environment` 같은 단일 컨테이너의 속성을 다룹니다.
- 워크로드 명세는 Compose가 서비스나 작업일 수 있는 워크로드를 빌드하고, 노출하고, 상태를 확인하는 방법과 특정 실행에 포함되는지 여부를 다룹니다. `build`, `ports`, `healthcheck`, `profiles` 같은 속성을 사용합니다.

일부 속성은 공유되지만 서비스와 작업에서 다르게 동작합니다. [`depends_on`](workload-spec.md#depends_on)과 [`extends`](workload-spec.md#extends)가 그렇습니다. 워크로드 명세에서 각각의 차이를 설명합니다.

## 예제

### 간단한 예

다음 예는 Docker Compose로 간단한 두 서비스를 정의하고, 이미지를 설정하고, 포트를 매핑하고, 기본 환경 변수를 구성하는 방법을 보여 줍니다.

```yaml
services:
  web:
    image: nginx:latest
    ports:
      - "8080:80"

  db:
    image: postgres:18
    environment:
      POSTGRES_USER: example
      POSTGRES_DB: exampledb
```

### 고급 예

다음 예에서 `proxy` 서비스는 Nginx 이미지를 사용하고, 로컬 Nginx 구성 파일을 컨테이너에 마운트하고, 포트 `80`을 노출하며, `backend` 서비스에 의존합니다.

`backend` 서비스는 `backend` 디렉터리에 있는 Dockerfile로 `builder` 스테이지에서 빌드하도록 설정된 이미지를 빌드합니다.

```yaml
services:
  proxy:
    image: nginx
    volumes:
      - type: bind
        source: ./proxy/nginx.conf
        target: /etc/nginx/conf.d/default.conf
        read_only: true
    ports:
      - 80:80
    depends_on:
      - backend

  backend:
    build:
      context: backend
      target: builder
```

더 많은 Compose 파일 예는 [Awesome Compose 샘플](https://github.com/docker/awesome-compose)을 살펴보세요.

## 속성

### `attach`

`attach`를 정의하고 `false`로 설정하면 명시적으로 요청하기 전까지 Compose가 서비스 로그를 수집하지 않습니다.

기본 서비스 구성은 `attach: true`입니다.

### `container_name`

`container_name`은 기본으로 생성되는 이름 대신 사용할 사용자 지정 컨테이너 이름을 지정하는 문자열입니다.

```yml
container_name: my-web-container
```

Compose 파일이 `container_name`을 지정하면 Compose는 서비스를 컨테이너 하나를 넘어 확장하지 않습니다. 확장하려고 하면 오류가 발생합니다.

`container_name`은 `[a-zA-Z0-9][a-zA-Z0-9_.-]+` 정규식 형식을 따릅니다.

### `deploy`

`deploy`는 [Compose Deploy 명세](deploy.md)에 정의된 대로 서비스의 배포와 수명 주기에 대한 구성을 지정합니다.

### `develop`

`develop`은 [Development 섹션](develop.md)에 정의된 대로 컨테이너를 소스와 동기화된 상태로 유지하기 위한 개발 구성을 지정합니다.

### `external_links`

`external_links`는 서비스 컨테이너를 Compose 애플리케이션 외부에서 관리되는 서비스에 연결합니다. `external_links`는 플랫폼 조회 메커니즘으로 검색할 기존 서비스의 이름을 정의합니다. `SERVICE:ALIAS` 형식의 별칭을 지정할 수 있습니다.

```yml
external_links:
  - redis
  - database:mysql
  - database:postgresql
```

### `links`

`links`는 다른 서비스의 컨테이너에 대한 네트워크 링크를 정의합니다. 서비스 이름과 링크 별칭을 모두 지정하거나(`SERVICE:ALIAS`) 서비스 이름만 지정합니다.

```yml
web:
  links:
    - db
    - db:database
    - redis
```

연결된 서비스의 컨테이너는 별칭과 같은 호스트 이름으로 접근할 수 있으며, 별칭을 지정하지 않았다면 서비스 이름으로 접근할 수 있습니다.

서비스가 통신하는 데 링크가 필요한 것은 아닙니다. 특정 네트워크 구성을 설정하지 않으면 모든 서비스는 `default` 네트워크에서 다른 서비스의 이름으로 그 서비스에 접근할 수 있습니다. 서비스가 연결된 네트워크를 지정하면 `links`는 네트워크 구성을 재정의하지 않습니다. 공유 네트워크에 연결되지 않은 서비스는 서로 통신할 수 없습니다. Compose는 구성 불일치에 대해 경고하지 않습니다.

링크는 [`depends_on`](workload-spec.md#depends_on)과 같은 방식으로 서비스 간의 암시적 의존성도 표현하므로 서비스 시작 순서를 결정합니다.

### `post_start`

`post_start`는 컨테이너가 시작된 뒤에 실행할 일련의 수명 주기 훅을 정의합니다. 명령이 실행되는 정확한 시점은 보장되지 않습니다.

- `command`: 컨테이너가 시작되면 실행할 명령을 지정합니다. 이 속성은 필수이며, 셸 형식이나 exec 형식을 선택해 사용할 수 있습니다.
- `user`: 명령을 실행할 사용자입니다. 설정하지 않으면 주 서비스 명령과 같은 사용자로 명령을 실행합니다.
- `privileged`: `post_start` 명령을 특권 접근으로 실행할 수 있게 합니다.
- `working_dir`: 명령을 실행할 작업 디렉터리입니다. 설정하지 않으면 주 서비스 명령과 같은 작업 디렉터리에서 실행합니다.
- `environment`: `post_start` 명령에만 적용할 환경 변수를 설정합니다. 명령은 서비스의 주 명령에 정의된 환경 변수를 상속하지만, 이 섹션에서 새 변수를 추가하거나 기존 변수를 재정의할 수 있습니다.

```yaml
services:
  test:
    post_start:
      - command: ./do_something_on_startup.sh
        user: root
        privileged: true
        environment:
          - FOO=BAR
```

자세한 내용은 [수명 주기 훅 사용하기](../../compose/how-tos/lifecycle.md)를 참고하세요.

### pre_start

**요구 사항:** Docker Compose [5.3.0](https://github.com/docker/compose/releases/tag/v5.3.0) 이상

`pre_start`는 서비스 컨테이너가 시작되기 전에 실행할 일련의 초기화 컨테이너를 정의합니다. 각 단계는 선언된 순서대로 완료될 때까지 실행되며, 모든 단계가 `0`으로 종료된 뒤에만 서비스 컨테이너가 시작됩니다. 0이 아닌 값으로 종료되면 서비스와 이에 의존하는 항목의 시작이 실패합니다.

실행 중인 서비스 컨테이너 안에서 명령을 실행하는 `post_start`나 `pre_stop`과 달리, 각 `pre_start` 단계는 서비스 컨테이너가 만들어진 뒤 시작되기 전에 만들어지는 자체 임시 컨테이너에서 실행됩니다.

`pre_start` 단계는 완전한 [컨테이너 명세](container-spec.md)이므로 단계에 어떤 컨테이너 속성이든 선언할 수 있습니다. 단계는 선언하지 않은 모든 속성을 서비스에서 상속합니다. `pre_start` 컨테이너는 서비스 컨테이너에서 이미지, 명령, 그 밖에 단계가 선언한 것을 바꾼 것입니다. 구체적으로는 다음과 같습니다.

- `image`: 생략하면 상위 서비스의 이미지를 사용합니다.
- `command`: 선택한 이미지의 진입점이 이미 의도한 명령을 실행한다면 선택 사항입니다.
- `environment`: 단계는 서비스 주 명령의 환경을 상속합니다. 선언된 값은 상속된 값에 추가되거나 그 값을 재정의합니다.
- `volumes`: 생략하면 단계는 서비스에 선언된 볼륨 마운트를 공유합니다. 마운트를 다시 선언하면 단계가 마운트하는 방식을 재정의합니다. 예를 들어 서비스가 읽기 전용으로 마운트하는 것을 읽기-쓰기로 마운트할 수 있습니다.

상속된 속성을 다시 선언하는 것은 [Compose 파일 병합](merge.md)과 같은 규칙을 따릅니다. 매핑은 병합되고, 스칼라는 대체되고, 시퀀스는 덧붙여지며, `!reset`과 `!override` 태그를 사용할 수 있습니다.

오케스트레이션되는 워크로드에만 적용되는 속성은 컨테이너 명세에 속하지 않으므로 단계에 선언할 수 없습니다. `ports`, `healthcheck`, `depends_on`, `build`가 여기에 포함됩니다. 이들은 [워크로드 명세](workload-spec.md)에서 정의합니다.

컨테이너 속성 외에 단계는 다음을 지원합니다.

- `per_replica`: 단계를 서비스 복제본마다 한 번 실행할지(`true`), 복제본이 시작되기 전에 서비스 전체에 대해 한 번 실행할지(`false`, 기본값) 지정합니다. 복제본의 익명 볼륨을 초기화하거나 복제본별 네트워크 ID를 등록하는 것처럼 인스턴스별 작업에는 `true`로 설정하세요.

`pre_start` 단계는 서비스의 `depends_on` 조건이 충족된 뒤에만 실행되므로, 단계는 주 서비스 명령과 같은 방식으로 이런 의존성에 기댈 수 있습니다. `pre_start` 컨테이너는 서비스와 같은 네트워크에 참여하므로 `depends_on`에 선언된 서비스에 접근할 수 있고, 서비스에 선언된 볼륨 마운트를 공유하므로 공유 볼륨에 만든 파일을 서비스에서 볼 수 있습니다.

`per_replica: false`이고 서비스가 확장된 경우 복제본 간에 공유되는 마운트(이름 있는 볼륨, 바인드 마운트)만 사용할 수 있습니다. 인스턴스별 마운트(`tmpfs`, 익명 볼륨)는 한 번의 실행으로 처리할 수 없습니다. 이것은 오류가 아닙니다. 단계는 인스턴스별 마운트에 접근하지 못한 채 실행됩니다. `per_replica: false` 단계가 서비스와 공유해야 하는 데이터는 이름 있는 볼륨이나 바인드 마운트에 두어야 합니다.

현재 정의로 이미 성공한 `pre_start` 단계는 이후의 `up`에서도, 서비스 컨테이너가 `restart` 정책에 따라 다시 시작될 때도 다시 실행되지 않습니다. 단계는 정의가 바뀌었거나, 이전 실행이 성공하지 못했거나, 서비스가 다시 만들어지면 다시 실행됩니다. 예를 들어 서비스 구성을 변경했거나 명시적으로 강제로 다시 만든 경우입니다.

```yaml
services:
  app:
    image: myapp:latest
    depends_on:
      db:
        condition: service_healthy
    pre_start:
      - command: ["./manage.py", "migrate"]
      - image: busybox
        command: sh -c 'chown -R 1000:1000 /data'
    volumes:
      - data:/data

  db:
    image: postgres:16

volumes:
  data:
```

### `pre_stop`

`pre_stop`은 컨테이너가 중지되기 전에 실행할 일련의 수명 주기 훅을 정의합니다. 컨테이너가 스스로 중지하거나 갑자기 종료되면 이 훅은 실행되지 않습니다.

구성은 [`post_start`](#post_start)와 같습니다.

### `provider`

`provider`는 Compose가 직접 관리하지 않는 서비스를 정의하는 데 사용할 수 있습니다. Compose는 서비스 수명 주기를 전용 구성 요소나 서드파티 구성 요소에 위임합니다.

```yaml
  database:
    provider:
      type: awesomecloud
      options:
        type: mysql
        foo: bar
  app:
    image: myapp
    depends_on:
       - database
```

Compose가 애플리케이션을 실행할 때 `awesomecloud` 바이너리를 사용해 `database` 서비스 설정을 관리합니다. 의존하는 서비스 `app`은 자원에 접근할 수 있도록 서비스 이름이 접두사로 붙은 추가 환경 변수를 받습니다.

설명을 위해 `awesomecloud` 실행이 `URL`과 `API_KEY` 변수를 만들었다고 가정하면, `app` 서비스는 환경 변수 `DATABASE_URL`과 `DATABASE_API_KEY`로 실행됩니다.

Compose가 애플리케이션을 중지할 때 `awesomecloud` 바이너리를 사용해 `database` 서비스 해체를 관리합니다.

Compose가 서비스 수명 주기를 외부 바이너리에 위임하는 데 사용하는 메커니즘은 [Compose 확장성 문서](https://github.com/docker/compose/tree/main/docs/extension.md)에 설명되어 있습니다.

`provider` 속성 사용에 대한 자세한 내용은 [제공자 서비스 사용하기](../../compose/how-tos/provider-services.md)를 참고하세요.

#### `type`

`type` 속성은 필수입니다. Compose가 설정과 해체 수명 주기 이벤트를 관리하는 데 사용하는 외부 구성 요소를 정의합니다.

#### `options`

`options`는 선택한 제공자에 특화되어 있으며 Compose 명세가 검증하지 않습니다.

### `restart`

`restart`는 컨테이너가 종료될 때 플랫폼이 적용하는 정책을 정의합니다.

- `no`: 기본 재시작 정책입니다. 어떤 상황에서도 컨테이너를 다시 시작하지 않습니다.
- `always`: 컨테이너가 제거될 때까지 항상 다시 시작합니다.
- `on-failure[:max-retries]`: 종료 코드가 오류를 나타내면 컨테이너를 다시 시작합니다. 선택적으로 Docker 데몬이 시도하는 재시작 횟수를 제한할 수 있습니다.
- `unless-stopped`: 종료 코드와 관계없이 컨테이너를 다시 시작하지만 서비스가 중지되거나 제거되면 다시 시작하지 않습니다.

```yml
    restart: "no"
    restart: always
    restart: on-failure
    restart: on-failure:3
    restart: unless-stopped
```

재시작 정책에 대한 더 자세한 정보는 Docker run 레퍼런스 페이지의 [재시작 정책(--restart)](https://docs.docker.com/reference/cli/docker/container/run/#restart) 절에서 찾을 수 있습니다.

### `scale`

`scale`은 이 서비스에 배포할 기본 컨테이너 수를 지정합니다. 둘 다 설정하면 `scale`은 [Deploy 명세](deploy.md#replicas)의 `replicas` 속성과 일치해야 합니다.
