<!-- 원문: https://docs.docker.com/compose/how-tos/profiles/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Compose에서 프로파일 사용하기

프로파일을 사용하면 서비스를 선택적으로 활성화해 서로 다른 환경이나 사용 사례에 맞게 Compose 애플리케이션을 조정할 수 있습니다. 서비스는 하나 이상의 프로파일에 할당할 수 있습니다. 할당되지 않은 서비스는 기본으로 시작/중지되고, 할당된 서비스는 해당 프로파일이 활성화되었을 때만 시작/중지됩니다. 이렇게 하면 디버깅이나 개발용 서비스처럼 특정 서비스를 하나의 `compose.yml` 파일에 포함해 두고 필요할 때만 활성화할 수 있습니다.

## 서비스에 프로파일 할당하기

서비스는 프로파일 이름의 배열을 받는 [`profiles` 속성](../../reference/compose-file/workload-spec.md#profiles)으로 프로파일과 연결됩니다.

```yaml
services:
  frontend:
    image: frontend
    profiles: [frontend]

  phpmyadmin:
    image: phpmyadmin
    depends_on: [db]
    profiles: [debug]

  backend:
    image: backend

  db:
    image: mysql
```

여기서 `frontend`와 `phpmyadmin` 서비스는 각각 `frontend`와 `debug` 프로파일에 할당되어 있으므로 해당 프로파일이 활성화되었을 때만 시작됩니다.

`profiles` 속성이 없는 서비스는 항상 활성화됩니다. 이 경우 `docker compose up`을 실행하면 `backend`와 `db`만 시작합니다.

유효한 프로파일 이름은 `[a-zA-Z0-9][a-zA-Z0-9_.-]+` 정규식 형식을 따릅니다.

!!! tip "Tip"

    애플리케이션의 핵심 서비스에는 `profiles`를 할당하지 않아야 항상 활성화되고 자동으로 시작됩니다. 작업도 [`profiles` 속성](../../reference/compose-file/workload-spec.md#profiles)을 지원하며 서비스와 같은 규칙을 따릅니다. `profiles`가 있는 작업은 `docker compose run`으로 직접 지정하지 않는 한 프로파일 가운데 하나가 활성화되었을 때만 활성화됩니다.

## 특정 프로파일 시작하기

특정 프로파일을 시작하려면 `--profile` [명령줄 옵션](https://docs.docker.com/reference/cli/docker/compose/)을 제공하거나 [`COMPOSE_PROFILES` 환경 변수](environment-variables/envvars.md#compose_profiles)를 사용합니다.

```console
$ docker compose --profile debug up
```

```console
$ COMPOSE_PROFILES=debug docker compose up
```

두 명령 모두 `debug` 프로파일을 활성화해 서비스를 시작합니다. 앞의 `compose.yaml` 파일에서는 `db`, `backend`, `phpmyadmin` 서비스를 시작합니다.

### 여러 프로파일 시작하기

여러 프로파일을 활성화할 수도 있습니다. 예를 들어 `docker compose --profile frontend --profile debug up`을 사용하면 `frontend`와 `debug` 프로파일이 활성화됩니다.

여러 `--profile` 플래그를 전달하거나 `COMPOSE_PROFILES` 환경 변수에 쉼표로 구분된 목록을 지정해 여러 프로파일을 지정할 수 있습니다.

```console
$ docker compose --profile frontend --profile debug up
```

```console
$ COMPOSE_PROFILES=frontend,debug docker compose up
```

모든 프로파일을 한꺼번에 활성화하려면 `docker compose --profile "*"`를 실행합니다.

## 프로파일 자동 시작과 의존성 해석

하나 이상의 프로파일이 할당된 서비스를 명령줄에서 명시적으로 지정하면 프로파일을 직접 활성화할 필요가 없습니다. Compose는 프로파일이 활성화되었는지와 관계없이 그 서비스를 실행합니다. 일회성 서비스나 디버깅 도구를 실행할 때 유용합니다.

지정한 서비스(그리고 `depends_on`으로 선언된 의존성)만 시작됩니다. 같은 프로파일을 공유하는 다른 서비스는 다음 경우가 아니면 시작되지 않습니다.

- 그 서비스도 명시적으로 지정한 경우
- `--profile`이나 `COMPOSE_PROFILES`로 프로파일을 명시적으로 활성화한 경우

`profiles`가 할당된 서비스를 명령줄에서 명시적으로 지정하면 프로파일이 자동으로 시작되므로 직접 시작할 필요가 없습니다. 일회성 서비스와 디버깅 도구에 사용할 수 있습니다. 예를 들어 다음 구성을 생각해 보세요.

```yaml
services:
  backend:
    image: backend

  db:
    image: mysql

  db-migrations:
    image: backend
    command: myapp migrate
    depends_on:
      - db
    profiles:
      - tools
```

```sh
# Only start backend and db (no profiles involved)
$ docker compose up -d

# Run the db-migrations service without manually enabling the 'tools' profile
$ docker compose run db-migrations
```

이 예에서 `db-migrations`는 tools 프로파일에 할당되어 있지만 명시적으로 지정되었으므로 실행됩니다. `db` 서비스도 `depends_on`에 나열되어 있으므로 자동으로 시작됩니다.

지정한 서비스의 의존성도 프로파일로 제한되어 있다면 그 의존성이 다음 가운데 하나에 해당하는지 확인해야 합니다.

- 같은 프로파일에 있음
- 따로 시작됨
- 어떤 프로파일에도 할당되지 않아 항상 활성화됨

!!! tip "Tip"

    위의 `db-migrations`처럼 `docker compose run`으로만 시작하는 프로파일 서비스는 [작업](jobs.md)으로 표현하는 편이 더 나은 경우가 많습니다. Compose는 컨테이너가 제거된 뒤에는 작업이 성공했는지 기록하지 않으며, 일정에 따라 실행해 주는 것도 없습니다. 작업은 종료 코드와 함께 실행 기록을 보관하며, Docker Engine이 cron 일정에 따라 실행할 수 있습니다. 작업은 실험적 기능입니다.

## 특정 프로파일로 애플리케이션과 서비스 중지하기

특정 프로파일을 시작할 때와 마찬가지로 `--profile` [명령줄 옵션](https://docs.docker.com/reference/cli/docker/compose/#use--p-to-specify-a-project-name)이나 [`COMPOSE_PROFILES` 환경 변수](environment-variables/envvars.md#compose_profiles)를 사용할 수 있습니다.

```console
$ docker compose --profile debug down
```

```console
$ COMPOSE_PROFILES=debug docker compose down
```

두 명령 모두 `debug` 프로파일이 있는 서비스와 프로파일이 없는 서비스를 중지하고 제거합니다. 다음 `compose.yaml` 파일에서는 `db`, `backend`, `phpmyadmin` 서비스를 중지합니다.

```yaml
services:
  frontend:
    image: frontend
    profiles: [frontend]

  phpmyadmin:
    image: phpmyadmin
    depends_on: [db]
    profiles: [debug]

  backend:
    image: backend

  db:
    image: mysql
```

`phpmyadmin` 서비스만 중지하려면 다음을 실행합니다.

```console
$ docker compose down phpmyadmin
```

또는 다음을 실행합니다.

```console
$ docker compose stop phpmyadmin
```

!!! note "Note"

    `docker compose down`을 실행하면 `backend`와 `db`만 중지됩니다.

## 레퍼런스 정보

[`profiles`](../../reference/compose-file/workload-spec.md#profiles)
