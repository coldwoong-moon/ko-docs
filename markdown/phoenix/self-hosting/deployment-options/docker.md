<!-- 원문: https://arize.com/docs/phoenix/self-hosting/deployment-options/docker | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Docker

로컬 또는 클라우드 배포를 위해 docker compose로 배포하기

- **Docker**

    https://hub.docker.com/r/arizephoenix/phoenix

Docker는 Phoenix를 컴퓨터에서 컨테이너로 실행합니다. `docker run`으로 시작하거나, PostgreSQL 데이터베이스를 추가하려면 Docker Compose로 시작하세요.

## 사전 요구 사항

1. 시스템에 Docker가 설치되어 실행 중인지 확인하세요. 다음을 실행해 확인할 수 있습니다.

    ```bash
    docker info
    ```

    출력에 서버 정보가 보이지 않으면 Docker가 올바르게 설치되었는지 확인하고 Docker 데몬을 시작하세요.

2. Phoenix 버전

    - 제공되는 Docker Compose 파일은 Phoenix 최신 릴리스에 고정되어 있습니다. 다른 버전을 사용하려면 `docker-compose.yml` 파일에서 지정할 수 있습니다.

3. 영구 저장소(선택 사항)

    - 외부 디스크 저장소를 설정해 데이터를 SQLite 데이터베이스에 저장할 수 있습니다

4. 외부 PostgreSQL(선택 사항)

    - `PHOENIX_SQL_DATABASE_URL` 환경 변수를 postgres 인스턴스의 연결 문자열로 설정해야 합니다.
    - 참고: 공식적으로는 Postgres 버전 14 이상만 지원합니다.

## Docker

명령 두 개로 Docker에서 Arize Phoenix의 로컬 인스턴스를 실행합니다

=== "Docker"

    실행할 이미지를 가져옵니다

    ```bash
    docker pull arizephoenix/phoenix
    ```

    실행할 이미지를 고르거나 간단히 최신 이미지를 실행하세요.

    !!! danger

        프로덕션에서는 phoenix 버전을 사용할 버전으로 고정해야 합니다. 예: arizephoenix/phoenix:4.0.0

    ```bash
      docker run -p 6006:6006 -p 4317:4317 -i -t arizephoenix/phoenix:latest
    ```

    컨테이너의 포트에 대한 자세한 내용을 참고하세요.

    [http://localhost:6006](http://localhost:6006)으로 이동하면 로컬 Arize Phoenix가 보입니다

위의 방법은 단순히 phoenix 서버를 로컬에서 시작합니다. 애플리케이션이 항상 실행 중인 phoenix 서버를 수집기로 갖게 하는 간단한 방법은 phoenix 서버를 사이드카로 실행하는 것입니다.

다음은 **compose.yaml** 예제입니다

```bash
services:
  phoenix:
    image: arizephoenix/phoenix:latest
    ports:
      - "6006:6006"  # UI and OTLP HTTP collector
      - "4317:4317"  # OTLP gRPC collector
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
      args:
        OPENAI_API_KEY: ${OPENAI_API_KEY}
    ports:
      - "8000:8000"
    environment:
      - OPENAI_API_KEY=${OPENAI_API_KEY}
      - COLLECTOR_ENDPOINT=http://phoenix:6006/v1/traces
      - PROD_CORS_ORIGIN=http://localhost:3000
      # Set INSTRUMENT_LLAMA_INDEX=false to disable instrumentation
      - INSTRUMENT_LLAMA_INDEX=true
    healthcheck:
      test: ["CMD", "wget", "--spider", "http://0.0.0.0:8000/api/chat/healthcheck"]
      interval: 5s
      timeout: 1s
      retries: 5
  frontend:
    build: frontend
    ports:
      - "3000:3000"
    depends_on:
      backend:
        condition: service_healthy
```

이렇게 하면 다음을 실행할 때 항상 실행 중인 Phoenix 인스턴스가 있습니다

```bash
docker compose up
```

모든 Phoenix 설정 옵션은 [설정](../configuration.md)을 참고하세요.

## PostgreSQL

docker compose를 사용해 PostgreSQL 백엔드가 있는 Phoenix를 빠르게 시작할 수 있습니다.

먼저 컴퓨터에 Docker Compose가 설치되어 있는지 확인하세요. [https://docs.docker.com/compose/install/](https://docs.docker.com/compose/install/)

다음 YAML 파일을 `docker-compose.yml`이라는 새 파일에 복사하세요

```bash
# docker-compose.yml
services:
  phoenix:
    image: arizephoenix/phoenix:latest # Must be greater than 4.0 version to work
    depends_on:
      - db
    ports:
      - 6006:6006  # PHOENIX_PORT
      - 4317:4317  # PHOENIX_GRPC_PORT
      - 9090:9090  # [Optional] PROMETHEUS PORT IF ENABLED
    environment:
      - PHOENIX_SQL_DATABASE_URL=postgresql://postgres:postgres@db:5432/postgres
  db:
    image: postgres
    restart: always
    environment:
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=postgres
      - POSTGRES_DB=postgres
    ports:
      - 5432
    volumes:
      - database_data:/var/lib/postgresql/data
volumes:
  database_data:
    driver: local
```

docker compose를 실행해 postgres와 함께 phoenix를 실행합니다

```bash
docker compose up --build
```

위의 설정은 로컬 디스크를 볼륨 마운트로 사용해 postgres 데이터를 저장합니다. 프로덕션 배포에서는 영구 볼륨을 설정해야 합니다.

## SQLite

영구 디스크를 연결한 SQLite로 Phoenix를 실행할 수도 있습니다.

```bash
# docker-compose.yml
services:
  phoenix:
    image: arizephoenix/phoenix:latest # Must be greater than 4.0 version to work
    ports:
      - 6006:6006  # PHOENIX_PORT
      - 4317:4317  # PHOENIX_GRPC_PORT
      - 9090:9090  # [Optional] PROMETHEUS PORT IF ENABLED
    environment:
      - PHOENIX_WORKING_DIR=/mnt/data
    volumes:
      - phoenix_data:/mnt/data   # PHOENIX_WORKING_DIR
volumes:
  phoenix_data:
    driver: local
```
