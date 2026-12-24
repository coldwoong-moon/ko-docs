<!-- 원문: https://docs.docker.com/compose/how-tos/startup-order/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Compose에서 시작과 종료 순서 제어하기

[depends_on](../../reference/compose-file/workload-spec.md#depends_on) 속성으로 서비스의 시작과 종료 순서를 제어할 수 있습니다. Compose는 항상 의존성 순서대로 컨테이너를 시작하고 중지하며, 의존성은 `depends_on`, `links`, `volumes_from`, `network_mode: "service:..."`로 결정됩니다.

예를 들어 애플리케이션이 데이터베이스에 접근해야 하고 두 서비스가 모두 `docker compose up`으로 시작된다면, 애플리케이션 서비스가 데이터베이스 서비스보다 먼저 시작되어 SQL 문을 처리할 수 있는 데이터베이스를 찾지 못해 실패할 수 있습니다.

## 시작 제어하기

시작할 때 Compose는 컨테이너가 "준비"될 때까지 기다리지 않고 실행 중이 될 때까지만 기다립니다. 예를 들어 들어오는 연결을 처리하기 전에 자체 서비스를 시작해야 하는 관계형 데이터베이스 시스템이 있다면 문제가 생길 수 있습니다.

서비스의 준비 상태를 감지하는 해결책은 다음 옵션 가운데 하나와 함께 `condition` 속성을 사용하는 것입니다.

- `service_started`
- `service_healthy`. 의존하는 서비스를 시작하기 전에 의존성이 `healthcheck`로 정의된 "정상(healthy)" 상태여야 함을 지정합니다.
- `service_completed_successfully`. 의존하는 서비스를 시작하기 전에 의존성이 성공적으로 완료될 때까지 실행되어야 함을 지정합니다.

## 예

```yaml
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
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U $${POSTGRES_USER} -d $${POSTGRES_DB}"]
      interval: 10s
      retries: 5
      start_period: 30s
      timeout: 10s
```

Compose는 의존성 순서대로 서비스를 만듭니다. `db`와 `redis`는 `web`보다 먼저 만들어집니다.

Compose는 `service_healthy`로 표시된 의존성의 상태 확인이 통과할 때까지 기다립니다. `web`을 만들기 전에 `db`는 (`healthcheck`가 나타내는 대로) "정상" 상태여야 합니다.

`restart: true`는 `docker compose restart` 같은 명시적인 Compose 작업으로 `db`가 업데이트되거나 다시 시작되면 `web` 서비스도 자동으로 다시 시작되도록 해, 연결이나 의존성을 올바르게 다시 맺게 합니다.

`db` 서비스의 상태 확인은 `pg_isready -U ${POSTGRES_USER} -d ${POSTGRES_DB}` 명령을 사용해 PostgreSQL 데이터베이스가 준비되었는지 확인합니다. 서비스는 10초마다 최대 5번까지 재시도됩니다.

Compose는 서비스를 제거할 때도 의존성 순서를 따릅니다. `web`은 `db`와 `redis`보다 먼저 제거됩니다.

## 레퍼런스 정보

- [`depends_on`](../../reference/compose-file/workload-spec.md#depends_on)
- [`healthcheck`](../../reference/compose-file/workload-spec.md#healthcheck)
