<!-- 원문: https://docs.docker.com/compose/how-tos/init-containers/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Compose에서 초기화 컨테이너 사용하기

**요구 사항:** Docker Compose [5.3.0](https://github.com/docker/compose/releases/tag/v5.3.0) 이상

초기화 컨테이너(init container)는 서비스의 주 컨테이너가 시작되기 전에 실행되는 수명이 짧은 컨테이너입니다. 순차적으로 실행되며, 각각 완료될 때까지 실행된 뒤 다음 컨테이너가 시작됩니다. 어느 단계든 0이 아닌 코드로 종료되면 서비스는 시작되지 않습니다.

데이터베이스 마이그레이션 실행, 볼륨 권한 수정, 동적 구성 생성, 순서가 있는 일련의 전제 조건 실행처럼 애플리케이션이 부팅되기 전에 끝나야 하는 설정 작업에 사용하세요.

Compose는 초기화 컨테이너를 [`pre_start`](../../reference/compose-file/services.md#pre_start) 수명 주기 훅으로 모델링합니다. 실행 중인 서비스 컨테이너 안에서 명령을 실행하는 [`post_start`](../../reference/compose-file/services.md#post_start)나 [`pre_stop`](../../reference/compose-file/services.md#pre_stop)과 달리, 각 `pre_start` 단계는 서비스 컨테이너가 만들어진 뒤 시작되기 전에 만들어지는 자체 임시 컨테이너에서 실행됩니다.

## 초기화 컨테이너를 사용하지 말아야 할 때

정적 파일과 시크릿에는 네이티브 최상위 요소인 [`configs`](../../reference/compose-file/configs.md)와 [`secrets`](../../reference/compose-file/secrets.md)를 대신 사용하세요. Compose는 구성할 수 있는 대상 경로, 모드, UID, GID로 이들을 컨테이너에 직접 마운트합니다. 초기화 컨테이너가 필요하지 않습니다.

예약된 백업, 종료 후 정리, 주기적인 유지 관리처럼 자체 수명 주기를 가진 백그라운드 작업에는 초기화 컨테이너가 맞지 않습니다. 이런 작업은 서비스 시작 전이 아니라 서비스 시작과 독립적으로 실행됩니다. 이런 작업을 실행하려면 [작업](jobs.md)을 사용하세요.

## `pre_start` 컨테이너의 실행 방식

서비스의 `pre_start` 목록에 있는 각 단계는 다음과 같습니다.

- 서비스 컨테이너가 만들어진 뒤 시작되기 전에 만들어지는 자체 임시 컨테이너에서 실행됩니다.
- 기본적으로 서비스의 이미지를 상속합니다. 재정의하려면 `image`를 설정하세요. 훅 이미지는 새로 고침 간격(`daily`, `weekly`, `every_<duration>`)을 포함해 상위 서비스의 `pull_policy`를 따릅니다. 이는 서비스를 시작할 때와 `docker compose pull`을 실행할 때 적용됩니다.
- 서비스와 같은 네트워크에 참여하므로 [`depends_on`](../../reference/compose-file/workload-spec.md#depends_on)에 선언된 서비스에 접근할 수 있습니다.
- 서비스의 볼륨 마운트를 공유하므로 공유 볼륨에 쓴 파일은 서비스에서 즉시 볼 수 있습니다.
- 다음 단계와 서비스 자체가 시작되려면 `0`으로 종료되어야 합니다. 0이 아닌 값으로 종료되면 해당 서비스와 이에 의존하는 모든 것의 시작이 중단됩니다.

`pre_start` 단계는 이전에 성공했고 정의가 바뀌지 않았거나 서비스 컨테이너가 `restart` 정책에 따라 다시 시작될 때는 이후의 `docker compose up` 실행에서 건너뜁니다. 정의가 바뀌었거나, 이전 실행이 실패했거나, `--force-recreate`로 서비스를 다시 만들면 다시 실행됩니다.

## 예제

### 앱이 시작되기 전에 데이터베이스 마이그레이션 실행하기

다음 예에서 `app`은 `db`가 정상 상태가 될 때까지 기다린 다음, 앱의 이미지를 재사용하는 임시 컨테이너에서 `./manage.py migrate`를 실행합니다. 서비스 컨테이너는 마이그레이션이 `0`으로 종료된 뒤에만 시작됩니다.

```yaml
services:
  app:
    image: myapp:latest
    depends_on:
      db:
        condition: service_healthy
    pre_start:
      - command: ["./manage.py", "migrate"]

  db:
    image: postgres:18
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U $${POSTGRES_USER} -d $${POSTGRES_DB}"]
      interval: 10s
      retries: 5
      start_period: 30s
      timeout: 10s
```

마이그레이션이 실패하면 `app`은 시작되지 않으며 실패가 `docker compose up` 출력에 보고됩니다.

### 루트가 아닌 서비스가 시작되기 전에 볼륨 소유권 수정하기

이름 있는 볼륨은 루트 소유로 만들어집니다. 서비스를 루트가 아닌 사용자로 실행할 때는 서비스가 볼륨을 마운트하기 전에 `pre_start` 단계로 소유권을 조정할 수 있습니다.

```yaml
services:
  app:
    image: myapp:latest
    user: "1000:1000"
    volumes:
      - data:/data
    pre_start:
      - image: busybox
        user: root
        command: sh -c 'chown -R 1000:1000 /data'

volumes:
  data:
```

서비스 자체는 사용자 `1000`으로 실행되지만 `pre_start` 단계는 다른 이미지(`busybox`)를 사용하고 `root`로 실행됩니다.

### 여러 설정 단계 연결하기

`pre_start` 단계는 선언된 순서대로 실행됩니다. 이전 단계가 `0`으로 종료된 뒤에만 다음 단계가 시작됩니다. 다음 예에서 애플리케이션은 시작하기 전에 마이그레이션이 끝나고 이어서 시드 데이터가 로드되기를 기다립니다.

```yaml
services:
  app:
    image: myapp:latest
    depends_on:
      db:
        condition: service_healthy
    pre_start:
      - command: ["./manage.py", "migrate"]
      - command: ["./manage.py", "loaddata", "fixtures.json"]

  db:
    image: postgres:18
```

각 단계는 자체 임시 컨테이너에서 실행됩니다. 두 번째 단계가 실패하면 첫 번째 단계는 롤백되지 않지만 `app`은 시작되지 않습니다.

### 일회성 서비스 패턴 대체하기

`pre_start` 이전에 "Y가 시작되기 전에 X를 실행"하는 것을 표현하는 일반적인 방법은 설정 작업을 `restart: "no"`인 서비스로 모델링하고, 주 서비스가 `condition: service_completed_successfully`로 그 서비스를 `depends_on`하게 하는 것이었습니다.

```yaml
services:
  migrate:
    image: myapp:latest
    command: ["./manage.py", "migrate"]
    restart: "no"

  app:
    image: myapp:latest
    depends_on:
      migrate:
        condition: service_completed_successfully
```

`pre_start`로 동등하게 표현하면 다음과 같습니다.

```yaml
services:
  app:
    image: myapp:latest
    pre_start:
      - command: ["./manage.py", "migrate"]
```

`pre_start`가 더 나은 이유는 다음과 같습니다.

- 설정 작업이 즉시 종료되는 동등한 서비스가 아니라 서비스의 하위 단계로 모델링됩니다.
- 완료된 단계가 `docker compose ps`에 종료된 서비스로 나타나지 않습니다.
- 여러 설정 단계를 연결하는 데 일회성 서비스 사이의 복잡한 `depends_on` 관계가 필요하지 않습니다.
- 임시 컨테이너가 기본적으로 서비스의 이미지를 상속하므로 `image:` 선언을 중복할 필요가 없습니다.

설정 작업이 여러 서비스가 의존하는 공통 관심사이거나 특정 서비스와 독립적으로 지정할 수 있어야 할 때는 일회성 서비스 패턴이 여전히 쓸모가 있습니다.

## 제한 사항

- `pre_start`는 복제본마다가 아니라 서비스 전체에 대해 한 번 실행됩니다(`per_replica: false`). 복제본별 실행(`per_replica: true`)은 아직 지원되지 않습니다.
- 복제본 간에 공유되는 볼륨 마운트(이름 있는 볼륨, 바인드 마운트)는 `pre_start` 단계에서 접근할 수 있습니다. `tmpfs`나 익명 볼륨 같은 인스턴스별 마운트는 한 번의 공유 실행으로 처리할 수 없습니다.
- 서비스를 확장해도 `pre_start`는 다시 트리거되지 않습니다. 단계는 정의가 바뀌었거나, 이전에 실패했거나, `--force-recreate`를 사용한 경우에만 다시 실행됩니다.

## 레퍼런스와 추가 정보

- [`pre_start`](../../reference/compose-file/services.md#pre_start)
- [`post_start`](../../reference/compose-file/services.md#post_start)
- [`pre_stop`](../../reference/compose-file/services.md#pre_stop)
- [`depends_on`](../../reference/compose-file/workload-spec.md#depends_on)
- [수명 주기 훅 사용하기](lifecycle.md)
- [시작 순서 제어하기](startup-order.md)
