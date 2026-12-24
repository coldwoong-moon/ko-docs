<!-- 원문: https://docs.docker.com/compose/how-tos/multiple-compose-files/extends/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Compose 파일 확장하기

Docker Compose의 [`extends` 속성](../../../reference/compose-file/workload-spec.md#extends)을 사용하면 서로 다른 파일이나 완전히 다른 프로젝트 간에도 공통 구성을 공유할 수 있습니다.

서비스 확장은 공통 구성 옵션 집합을 재사용하는 서비스가 여러 개 있을 때 유용합니다. `extends`를 사용하면 공통 서비스 옵션 집합을 한곳에 정의하고 어디에서나 참조할 수 있습니다. 다른 Compose 파일을 참조하고 자신의 애플리케이션에서도 사용할 서비스를 선택할 수 있으며, 필요에 따라 일부 속성을 재정의할 수 있습니다.

!!! important "Important"

    여러 Compose 파일을 사용할 때는 파일의 모든 경로가 기준 Compose 파일(즉 메인 프로젝트 폴더의 Compose 파일)을 기준으로 하는지 확인해야 합니다. 확장 파일은 유효한 Compose 파일일 필요가 없으므로 이런 요구 사항이 있습니다. 확장 파일에는 구성의 작은 조각만 들어 있을 수 있습니다. 서비스의 어떤 조각이 어떤 경로를 기준으로 하는지 추적하는 것은 어렵고 혼란스러우므로, 경로를 더 쉽게 이해할 수 있도록 모든 경로는 기준 파일을 기준으로 정의해야 합니다.

!!! note "Note"

    `docker stack deploy`로 배포할 때는 `extends`가 지원되지 않습니다. `extends`를 사용하는 Compose 파일에 `docker stack config`를 실행하면 `Configuration contains forbidden properties` 오류가 반환됩니다.

## `extends` 속성의 동작 방식

### 다른 파일의 서비스 확장하기

다음 예를 살펴보세요.

```yaml
services:
  web:
    extends:
      file: common-services.yml
      service: webapp
```

이 구성은 `common-services.yml` 파일에 정의된 `webapp` 서비스의 속성만 재사용하도록 Compose에 지시합니다. `webapp` 서비스 자체는 최종 프로젝트에 포함되지 않습니다.

`common-services.yml`이 다음과 같다고 가정하겠습니다.

```yaml
services:
  webapp:
    build: .
    ports:
      - "8000:8000"
    volumes:
      - "/data"
```

그러면 `web` 바로 아래에 같은 `build`, `ports`, `volumes` 구성 값을 정의해 `compose.yaml`을 작성한 것과 정확히 같은 결과를 얻습니다.

다른 파일의 서비스를 확장할 때 최종 프로젝트에 `webapp` 서비스를 포함하려면 현재 Compose 파일에 두 서비스를 모두 명시적으로 포함해야 합니다. 예를 들면 다음과 같습니다(설명을 위한 것입니다).

```yaml
services:
  web:
    build: ./alpine
    command: echo
    extends:
      file: common-services.yml
      service: webapp
  webapp:
    extends:
      file: common-services.yml
      service: webapp
```

또는 [include](include.md)를 사용할 수 있습니다.

### 같은 파일 안에서 서비스 확장하기

같은 Compose 파일에 서비스를 정의하고 한 서비스를 다른 서비스에서 확장하면 원본 서비스와 확장된 서비스가 모두 최종 구성에 포함됩니다. 예를 들면 다음과 같습니다.

```yaml
services:
  web:
    build: ./alpine
    extends: webapp
  webapp:
    environment:
      - DEBUG=1
```

### 같은 파일과 다른 파일에서 서비스 확장하기

한 걸음 더 나아가 `compose.yaml`에서 로컬로 구성을 정의하거나 다시 정의할 수 있습니다.

```yaml
services:
  web:
    extends:
      file: common-services.yml
      service: webapp
    environment:
      - DEBUG=1
    cpu_shares: 5

  important_web:
    extends: web
    cpu_shares: 10
```

## 추가 예

개별 서비스를 확장하는 것은 공통 구성을 가진 서비스가 여러 개 있을 때 유용합니다. 아래 예는 웹 애플리케이션과 큐 워커라는 두 서비스가 있는 Compose 앱입니다. 두 서비스는 같은 코드베이스를 사용하고 많은 구성 옵션을 공유합니다.

`common.yaml` 파일은 공통 구성을 정의합니다.

```yaml
services:
  app:
    build: .
    environment:
      CONFIG_FILE_PATH: /code/config
      API_KEY: xxxyyy
    cpu_shares: 5
```

`compose.yaml`은 공통 구성을 사용하는 구체적인 서비스를 정의합니다.

```yaml
services:
  webapp:
    extends:
      file: common.yaml
      service: app
    command: /code/run_web_app
    ports:
      - 8080:8080
    depends_on:
      - queue
      - db

  queue_worker:
    extends:
      file: common.yaml
      service: app
    command: /code/run_worker
    depends_on:
      - queue
```

## 상대 경로

다른 폴더를 가리키는 `file` 속성과 함께 `extends`를 사용하면, 확장되는 서비스가 선언한 상대 경로는 확장하는 서비스에서 사용할 때도 같은 파일을 가리키도록 변환됩니다. 다음 예에서 이를 보여 줍니다.

기준 Compose 파일은 다음과 같습니다.

```yaml
services:
  webapp:
    image: example
    extends:
      file: ../commons/compose.yaml
      service: base
```

`commons/compose.yaml` 파일은 다음과 같습니다.

```yaml
services:
  base:
    env_file: ./container.env
```

결과 서비스는 `commons` 디렉터리 안의 원본 `container.env` 파일을 참조합니다. 실제 모델을 검사하는 `docker compose config`로 이를 확인할 수 있습니다.

```yaml
services:
  webapp:
    image: example
    env_file: 
      - ../commons/container.env
```

## 레퍼런스 정보

- [`extends`](../../../reference/compose-file/workload-spec.md#extends)
