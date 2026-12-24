<!-- 원문: https://docs.docker.com/compose/how-tos/jobs/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Compose에서 작업 실행하기

**제공 상태:** 실험적<br>
**요구 사항:** Docker Compose 5.8.0 이상, Docker Engine [29.10.0](https://docs.docker.com/engine/release-notes/29/#29100) 이상 with the [jobs extension](../../engine/daemon/jobs.md#turn-on-the-jobs-extension) turned on

작업(job)을 사용하면 데이터베이스 마이그레이션과 백업 같은 일회성 작업을 Compose 파일에서 서비스와 나란히 선언할 수 있습니다. `docker compose run`으로 필요할 때 작업을 실행하거나, cron 일정을 지정해 Docker Engine이 대신 실행하게 합니다. Docker Engine은 각 실행의 상태와 종료 코드를 기록합니다.

!!! important "Important"

    작업은 실험적 기능입니다. 작업의 Compose 파일 문법과 동작은 릴리스 사이에 바뀔 수 있습니다.

    Docker Engine은 작업을 기본적으로 꺼져 있는 확장으로 제공합니다. Compose 파일에 예약된 작업을 선언하기 전에 [작업 확장을 켜야](../../engine/daemon/jobs.md#turn-on-the-jobs-extension) 합니다. 확장이 꺼져 있으면 `docker compose up`, `create`, `start`는 예약된 작업을 선언한 프로젝트를 거부합니다. 작업에 `docker compose run`을 실행하면 일회성 서비스로 대체되고 경고가 출력되므로 Docker Engine은 실행 기록을 남기지 않습니다.

## 작업을 사용할 때

작업은 완료될 때까지 실행되는 컨테이너입니다. 최상위 [`jobs`](../../reference/compose-file/jobs.md) 요소에 서비스의 속성과 함께 작업이 언제 실행되는지 지정하는 `triggers` 블록으로 정의합니다.

작업이 없으면 일회성 작업은 `docker compose run`으로 시작하는 프로파일 안의 서비스가 됩니다. 이 방법에는 두 가지 한계가 있습니다. 컨테이너가 제거되면 Docker Engine이 결과를 버리며, 명령을 실행할 때만 작업이 실행됩니다.

작업은 이 둘을 모두 해결합니다. Docker Engine은 실행할 때마다 종료 코드를 포함한 실행 기록을 보관하고 각 일정을 직접 평가합니다. 야간 백업은 `docker compose` 명령이 종료된 뒤에도, Compose 프로젝트가 원격 엔진을 대상으로 할 때도 계속 실행됩니다.

| 기능                           | 서비스              | `docker compose run` | 작업                      |
| ------------------------------ | ------------------- | -------------------- | ------------------------- |
| 수명                           | 중지할 때까지 실행  | 완료될 때까지 실행   | 완료될 때까지 실행        |
| 컨테이너 제거 후 결과          | 없음                | 없음                 | 종료 코드가 있는 실행 기록 |
| 트리거                         | `docker compose up` | 사용자               | 사용자 또는 cron 일정     |

작업이 모든 사용 사례에 맞는 것은 아닙니다.

- 애플리케이션이 기다리는 마이그레이션처럼 서비스가 시작되기 전에 끝나야 하는 작업. 대신 [초기화 컨테이너](init-containers.md)를 사용하세요. 서비스의 `depends_on`은 다른 서비스만 받으므로 서비스는 작업을 기다릴 수 없습니다.
- 중지할 때까지 실행되는 프로세스. 대신 서비스를 사용하세요.

## 사전 요구 사항

- Docker Compose 5.8.0 이상
- Docker Engine 29.10.0 이상
- [Docker Engine의 작업 확장](../../engine/daemon/jobs.md#turn-on-the-jobs-extension)

Docker Engine에서 작업 확장을 켜려면 `daemon.json` 파일에 다음을 추가한 다음 데몬을 다시 시작합니다.

```json
{
  "extensions": {
    "enable": ["org.mobyproject.jobs.v0"]
  }
}
```

확장이 켜져 있는지 확인하려면 예약된 작업을 선언한 프로젝트에서 `docker compose up`을 실행합니다. 확장이 꺼져 있으면 `--extension-enable`로 `dockerd`를 시작하라는 오류와 함께 명령이 실패합니다.

## 빠른 시작

이 빠른 시작에서는 세 개의 작업과 함께 PostgreSQL 데이터베이스를 실행하는 과정을 안내합니다.

- `migrate`는 테이블을 만들고 채웁니다. 필요할 때 실행합니다.
- `backup`은 1분마다 데이터베이스를 덤프합니다.
- `report`는 실패한 실행이 어떤 모습인지 볼 수 있도록 일부러 실패합니다.

1. `backups` 디렉터리가 있는 프로젝트 디렉터리를 만듭니다.

    ```console
    $ mkdir -p jobs-demo/backups
    $ cd jobs-demo
    ```

1. `compose.yaml` 파일을 만듭니다.

    ```yaml
    name: jobs-demo

    x-db-env: &db-env
      DB_URL: postgresql://postgres:demo@db/shop

    services:
      db:
        image: postgres:16-alpine
        environment:
          POSTGRES_PASSWORD: demo
          POSTGRES_DB: shop
        healthcheck:
          test: ["CMD-SHELL", "pg_isready -U postgres -d shop"]
          interval: 2s
          timeout: 3s
          retries: 15

    jobs:
      # Manual: creates a table and fills it the first time it runs.
      migrate:
        image: postgres:16-alpine
        environment: *db-env
        command:
          - sh
          - -c
          - |
            set -e
            psql "$$DB_URL" -q -v ON_ERROR_STOP=1 \
              -c "CREATE TABLE IF NOT EXISTS orders (id serial PRIMARY KEY, amount numeric(10, 2) NOT NULL)" \
              -c "INSERT INTO orders (amount) SELECT round((random() * 200)::numeric, 2) FROM generate_series(1, 100) WHERE NOT EXISTS (SELECT 1 FROM orders)"
            echo "migration applied"
            psql "$$DB_URL" -c "SELECT count(*) AS orders FROM orders"
        triggers:
          manual: true
        depends_on:
          db:
            condition: service_healthy

      # Scheduled: waits for the database, then writes a timestamped dump to
      # ./backups every minute.
      backup:
        image: postgres:16-alpine
        environment: *db-env
        volumes:
          - ./backups:/backups
        command:
          - sh
          - -c
          - |
            until pg_isready -q -d "$$DB_URL"; do sleep 1; done
            pg_dump --no-owner -f /backups/shop-$$(date +%H%M%S).sql "$$DB_URL"
        triggers:
          schedule:
            - cron: "* * * * *"

      # Manual: fails on purpose because the invoices table doesn't exist.
      report:
        image: postgres:16-alpine
        environment: *db-env
        command: sh -c 'psql "$$DB_URL" -v ON_ERROR_STOP=1 -c "SELECT sum(amount) FROM invoices"'
        triggers:
          manual: true
        depends_on:
          db:
            condition: service_healthy
    ```

1. 프로젝트를 시작합니다.

    ```console
    $ docker compose up -d
    ```

    Compose는 `db` 서비스를 시작하고 `backup`을 Docker Engine에 등록합니다. `up`은 수동 작업을 실행하지 않으므로 `migrate`와 `report`를 나열하는 경고도 출력합니다.

1. 마이그레이션을 실행합니다.

    ```console
    $ docker compose run migrate
    migration applied
     orders
    --------
        100
    (1 row)
    ```

    Compose는 `db`가 정상 상태가 되기를 기다리는 동안 진행 메시지를 출력한 다음 실행의 출력을 스트리밍합니다.

1. 1분을 기다린 다음 `backup`이 스스로 쓴 덤프를 나열합니다.

    ```console
    $ ls backups
    shop-133000.sql
    ```

    1분마다 새 덤프가 나타납니다. 파일 이름에는 UTC 시각이 들어 있습니다.

1. 보고서를 실행하고 종료 코드를 확인합니다.

    ```console
    $ docker compose run report
    ERROR:  relation "invoices" does not exist
    LINE 1: SELECT sum(amount) FROM invoices
                                    ^
    $ echo $?
    1
    ```

    `docker compose run`은 작업의 종료 코드를 반환합니다.

1. 실패한 실행의 컨테이너를 찾습니다.

    ```console
    $ docker compose ps -a
    ```

    Compose는 실패한 실행의 컨테이너를 보관하므로 `report`가 `Exited (1)` 상태로 목록에 나타납니다. `docker logs`와 목록에 있는 컨테이너 이름을 사용해 출력을 읽습니다.

    ```console
    $ docker logs <CONTAINER>
    ```

    `migrate`와 `backup` 실행은 성공했으므로 컨테이너가 이미 사라졌습니다.

1. 작업, 서비스, 실패한 컨테이너를 제거합니다.

    ```console
    $ docker compose down --remove-orphans
    ```

    `backup` 작업이 더 이상 실행되지 않습니다. 덤프 파일은 `backups` 디렉터리에 남습니다.

## 필요할 때 작업 실행하기

`docker compose run JOB`은 실행을 시작합니다. Compose는 다음과 같이 합니다.

- 작업의 `depends_on`에 나열된 서비스를 시작하고, 조건이 충족되기를 기다리며, 작업이 의존하는 작업을 완료될 때까지 실행합니다.
- 실행을 시작하고 컨테이너 출력을 터미널로 스트리밍합니다.
- 실행의 종료 코드로 종료합니다.

| 실행 결과                           | `docker compose run`의 종료 코드  |
| ----------------------------------- | --------------------------------- |
| 성공                                | `0`                               |
| 실패                                | 컨테이너의 종료 코드              |
| 컨테이너를 시작하지 못하고 실패     | `1`                               |
| 타임아웃                            | `124`                             |
| 취소                                | `130`                             |

예약된 작업을 포함한 모든 작업은 `docker compose run`으로 실행할 수 있습니다. 작업의 수동 실행을 막으려면 [`manual: false`](../../reference/compose-file/jobs.md#manual)를 설정하세요.

수동 작업은 Docker Engine에 등록된 상태로 남지 않습니다. Compose는 `docker compose run`을 실행할 때 작업을 만들고 실행이 끝나면 엔진에서 제거합니다. Docker Engine은 실행 기록을 보관하고, Compose는 실패한 실행의 컨테이너를 보관합니다.

예약된 작업은 이미 등록되어 있어야 하므로 먼저 `docker compose up`이나 `docker compose create`를 실행하세요. `docker compose run`은 `up`이 등록한 그대로 예약된 작업을 실행하므로 `-e`, `-v`, `--user`, `--entrypoint`, `--workdir`, `--label`, 명령 재정의처럼 작업을 바꾸는 옵션을 거부합니다. 작업을 바꾸려면 Compose 파일을 편집하고 `up`을 다시 실행하세요.

`up JOB`, `start`, `stop`, `create`처럼 서비스 이름을 받는 명령은 작업 이름을 거부하고 `docker compose run`을 사용하라고 알려 줍니다.

## 일정에 따라 작업 실행하기

`docker compose up`은 `schedule`이 있는 모든 활성 작업을 Docker Engine에 등록합니다. `docker compose up --no-start`는 서비스를 시작하지 않고 예약된 작업을 등록합니다.

다음 작업은 Europe/Paris 시간대로 매일 밤 03:00에 백업합니다. `missed_fires: one`은 다운타임에 대비합니다. Docker Engine이 03:00에 중지되어 있으면 Engine이 다시 시작되는 즉시 작업이 한 번 실행되므로 그날 밤의 백업도 남습니다.

```yaml
jobs:
  backup:
    image: example/backup
    triggers:
      schedule:
        - cron: "0 3 * * *"
          timezone: Europe/Paris
          missed_fires: one
```

cron 표현식에는 분, 시, 일, 월, 요일의 다섯 필드가 있습니다. 일반적인 표현식은 다음과 같습니다.

| 표현식         | 실행 시점                          |
| -------------- | ---------------------------------- |
| `*/15 * * * *` | 15분마다                           |
| `0 3 * * *`    | 매일 03:00                         |
| `0 6 * * 1-5`  | 월요일부터 금요일까지 06:00        |
| `30 2 1 * *`   | 매월 1일 02:30                     |

`timezone`이 없으면 Docker Engine은 UTC로 표현식을 평가합니다. 사용할 수 있는 cron 문법과 `concurrency`, `missed_fires` 설정은 [일정 레퍼런스](../../reference/compose-file/jobs.md#schedule)를 참고하세요.

Docker Engine은 예약된 작업을 실행할 때 `depends_on`의 서비스를 시작하거나 기다리지 않으므로 해당 서비스가 실행 중인지 확인하세요.

## 등록된 작업 변경하기

등록된 작업은 변경할 수 없습니다. 작업을 바꾸려면 제거하고 다시 등록하세요.

예약된 작업의 정의를 편집하거나 사용하는 이미지가 바뀌면 `docker compose up`이 `job ... has changed` 오류와 함께 실패합니다. `docker compose run`은 정의를 비교하지 않습니다. 예약된 작업을 등록된 대로 실행하므로 새 정의를 등록할 때까지 이전 정의를 계속 실행합니다. 새 정의를 등록하려면 다음과 같이 합니다.

1. `docker compose down`을 실행합니다.
1. `docker compose up`을 다시 실행합니다.

수동 작업은 실행 사이에 등록되어 있지 않으므로 편집한 내용이 다음 `docker compose run`에 적용됩니다.

## 작업과 실패한 컨테이너 제거하기

`docker compose down`은 이미 제거하던 컨테이너와 네트워크에 더해 프로젝트의 예약된 작업을 Docker Engine에서 제거합니다. 일정은 더 이상 실행되지 않으며, Docker Engine은 제거된 작업의 실행 이력을 보관합니다.

`down`은 실패한 실행의 컨테이너를 남깁니다. 이들도 제거하려면 `docker compose down --remove-orphans`를 실행하세요.

Compose 파일에서 예약된 작업을 제거해도 Docker Engine은 등록된 작업을 유지하며 작업은 계속 실행됩니다. 프로젝트가 예약된 작업을 선언하면 `docker compose up`은 Compose 파일이 더 이상 선언하지 않는 등록된 작업에 대해 경고합니다. 이들을 제거하려면 `docker compose up --remove-orphans`를 실행하세요.

## 문제 해결

### 작업이 실패한 이유 알아보기

Docker Engine은 실패한 실행의 컨테이너는 보관하고 예약된 작업의 성공한 실행의 컨테이너는 제거하므로 실패한 실행만 검사할 수 있습니다. 이 컨테이너에는 프로젝트의 Compose 레이블이 있으므로 `docker compose ps -a`가 나열합니다.

1. `docker compose ps -a`를 실행하고 작업의 컨테이너를 찾습니다. 실패한 실행의 종료 상태는 `0`이 아닙니다.
1. `docker compose logs <CONTAINER>`를 실행해 출력을 읽습니다.

예약된 작업이 성공하면 컨테이너가 남지 않습니다. 대신 빠른 시작에서 `./backups`에 쓰는 덤프 파일처럼 작업의 결과를 확인하세요.

Compose는 각 작업의 실행 이력을 Docker Engine 기본값인 10,000개가 아니라 가장 최근 실행 다섯 개로 제한합니다.

### 일정이 실행되지 않는 이유 알아보기

다음을 확인하세요.

- 작업 확장이 켜져 있고 그 뒤에 데몬을 다시 시작했는지 확인합니다.
- Compose가 작업을 등록하도록 `docker compose up`이나 `docker compose create`를 실행했는지 확인합니다.
- cron 표현식이 예상한 시간대로 되어 있는지 확인합니다. `timezone`이 없으면 Docker Engine은 UTC를 사용합니다.
- 기본값인 `concurrency: forbid`에서는 이전 실행이 아직 진행 중일 때 일정이 실행되면 새 실행을 건너뜁니다.

## 레퍼런스 정보

- [`jobs`](../../reference/compose-file/jobs.md)
- [Docker Engine에서 작업 관리하기](../../engine/daemon/jobs.md)
