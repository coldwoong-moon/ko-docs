<!-- 원문: https://docs.docker.com/compose/how-tos/multiple-compose-files/merge/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Compose 파일 병합하기

Docker Compose를 사용하면 일련의 Compose 파일을 병합하고 재정의해 복합 Compose 파일을 만들 수 있습니다.

기본적으로 Compose는 `compose.yaml`과 선택 사항인 `compose.override.yaml` 두 파일을 읽습니다. 관례적으로 `compose.yaml`에는 기본 구성이 들어 있습니다. 재정의 파일에는 기존 서비스에 대한 구성 재정의나 완전히 새로운 서비스가 들어 있을 수 있습니다.

서비스가 두 파일에 모두 정의되어 있으면 Compose는 아래와 [Compose 명세](../../../reference/compose-file/merge.md)에 설명된 규칙에 따라 구성을 병합합니다.

## 여러 Compose 파일을 병합하는 방법

여러 재정의 파일이나 이름이 다른 재정의 파일을 사용하려면 미리 정의된 [COMPOSE_FILE](../environment-variables/envvars.md#compose_file) 환경 변수를 사용하거나 `-f` 옵션으로 파일 목록을 지정합니다.

Compose는 명령줄에 지정된 순서대로 파일을 병합합니다. 뒤에 오는 파일은 앞선 파일을 병합하거나, 재정의하거나, 추가할 수 있습니다.

예를 들면 다음과 같습니다.

```console
$ docker compose -f compose.yaml -f compose.admin.yaml run backup_db
```

`compose.yaml` 파일이 `webapp` 서비스를 지정할 수 있습니다.

```yaml
webapp:
  image: examples/web
  ports:
    - "8000:8000"
  volumes:
    - "/data"
```

`compose.admin.yaml`도 같은 서비스를 지정할 수 있습니다.

```yaml
webapp:
  environment:
    - DEBUG=1
```

일치하는 필드는 이전 파일을 재정의합니다. 새 값은 `webapp` 서비스 구성에 추가됩니다.

```yaml
webapp:
  image: examples/web
  ports:
    - "8000:8000"
  volumes:
    - "/data"
  environment:
    - DEBUG=1
```

## 병합 규칙

- 경로는 기준 파일을 기준으로 평가됩니다. 여러 Compose 파일을 사용할 때는 파일의 모든 경로가 기준 Compose 파일(`-f`로 지정한 첫 번째 Compose 파일)을 기준으로 하는지 확인해야 합니다. 재정의 파일은 유효한 Compose 파일일 필요가 없으므로 이런 요구 사항이 있습니다. 재정의 파일에는 구성의 작은 조각만 들어 있을 수 있습니다. 서비스의 어떤 조각이 어떤 경로를 기준으로 하는지 추적하는 것은 어렵고 혼란스러우므로, 경로를 더 쉽게 이해할 수 있도록 모든 경로는 기준 파일을 기준으로 정의해야 합니다.

    !!! tip "Tip"

        `docker compose config`를 사용하면 병합된 구성을 검토하고 경로 관련 문제를 피할 수 있습니다.

- Compose는 원본 서비스의 구성을 로컬 서비스로 복사합니다. 구성 옵션이 원본 서비스와 로컬 서비스에 모두 정의되어 있으면 로컬 값이 원본 값을 대체하거나 확장합니다.

    - `image`, `command`, `mem_limit`처럼 값이 하나인 옵션에서는 새 값이 이전 값을 대체합니다.

        원본 서비스는 다음과 같습니다.

        ```yaml
        services:
          myservice:
            # ...
            command: python app.py
        ```

        로컬 서비스는 다음과 같습니다.

        ```yaml
        services:
          myservice:
            # ...
            command: python otherapp.py
        ```

        결과는 다음과 같습니다.

        ```yaml
        services:
          myservice:
            # ...
            command: python otherapp.py
        ```

    - 값이 여러 개인 옵션 `ports`, `expose`, `external_links`, `dns`, `dns_search`, `tmpfs`에서는 Compose가 두 값 집합을 이어 붙입니다.

        원본 서비스는 다음과 같습니다.

        ```yaml
        services:
          myservice:
            # ...
            expose:
              - "3000"
        ```

        로컬 서비스는 다음과 같습니다.

        ```yaml
        services:
          myservice:
            # ...
            expose:
              - "4000"
              - "5000"
        ```

        결과는 다음과 같습니다.

        ```yaml
        services:
          myservice:
            # ...
            expose:
              - "3000"
              - "4000"
              - "5000"
        ```

    - `environment`, `labels`, `volumes`, `devices`의 경우 Compose는 로컬에 정의된 값을 우선해 항목을 "병합"합니다. `environment`와 `labels`에서는 환경 변수나 레이블 이름이 어떤 값을 사용할지 결정합니다.

        원본 서비스는 다음과 같습니다.

        ```yaml
        services:
          myservice:
            # ...
            environment:
              - FOO=original
              - BAR=original
        ```

        로컬 서비스는 다음과 같습니다.

        ```yaml
        services:
          myservice:
            # ...
            environment:
              - BAR=local
              - BAZ=local
        ```

        결과는 다음과 같습니다.

        ```yaml
        services:
          myservice:
            # ...
            environment:
              - FOO=original
              - BAR=local
              - BAZ=local
        ```

    - `volumes`와 `devices`의 항목은 컨테이너의 마운트 경로를 기준으로 병합됩니다.

        원본 서비스는 다음과 같습니다.

        ```yaml
        services:
          myservice:
            # ...
            volumes:
              - ./original:/foo
              - ./original:/bar
        ```

        로컬 서비스는 다음과 같습니다.

        ```yaml
        services:
          myservice:
            # ...
            volumes:
              - ./local:/bar
              - ./local:/baz
        ```

        결과는 다음과 같습니다.

        ```yaml
        services:
          myservice:
            # ...
            volumes:
              - ./original:/foo
              - ./local:/bar
              - ./local:/baz
        ```

더 많은 병합 규칙은 Compose 명세의 [병합과 재정의](../../../reference/compose-file/merge.md)를 참고하세요.

### 추가 정보

- `-f` 사용은 선택 사항입니다. 제공하지 않으면 Compose는 작업 디렉터리와 그 상위 디렉터리에서 `compose.yaml`과 `compose.override.yaml` 파일을 찾습니다. 최소한 `compose.yaml` 파일은 제공해야 합니다. 두 파일이 같은 디렉터리 수준에 있으면 Compose는 이들을 하나의 구성으로 결합합니다.

- 파일 이름으로 `-`(대시)와 함께 `-f`를 사용해 `stdin`에서 구성을 읽을 수 있습니다. 예를 들면 다음과 같습니다.

    ```console
    $ docker compose -f - <<EOF
      webapp:
        image: examples/web
        ports:
         - "8000:8000"
        volumes:
         - "/data"
        environment:
         - DEBUG=1
      EOF
    ```

    `stdin`을 사용하면 구성의 모든 경로는 현재 작업 디렉터리를 기준으로 합니다.

- 명령줄에서 `-f` 플래그를 사용하거나 셸 또는 환경 파일에 [COMPOSE_FILE 환경 변수](../environment-variables/envvars.md#compose_file)를 설정해 현재 디렉터리에 없는 Compose 파일의 경로를 지정할 수 있습니다.

    예를 들어 [Compose Rails 샘플](https://github.com/docker/awesome-compose/tree/master/official-documentation-samples/rails/README.md)을 실행하고 있고 `sandbox/rails`라는 디렉터리에 `compose.yaml` 파일이 있다고 가정하겠습니다. [docker compose pull](https://docs.docker.com/reference/cli/docker/compose/pull/) 같은 명령에 `-f` 플래그를 다음과 같이 사용하면 어디에서나 `db` 서비스의 postgres 이미지를 가져올 수 있습니다. `docker compose -f ~/sandbox/rails/compose.yaml pull db`

    전체 예는 다음과 같습니다.

    ```console
    $ docker compose -f ~/sandbox/rails/compose.yaml pull db
    Pulling db (postgres:18)...
    18: Pulling from library/postgres
    ef0380f84d05: Pull complete
    50cf91dc1db8: Pull complete
    d3add4cd115c: Pull complete
    467830d8a616: Pull complete
    089b9db7dc57: Pull complete
    6fba0a36935c: Pull complete
    81ef0e73c953: Pull complete
    338a6c4894dc: Pull complete
    15853f32f67c: Pull complete
    044c83d92898: Pull complete
    17301519f133: Pull complete
    dcca70822752: Pull complete
    cecf11b8ccf3: Pull complete
    Digest: sha256:1364924c753d5ff7e2260cd34dc4ba05ebd40ee8193391220be0f9901d4e1651
    Status: Downloaded newer image for postgres:18
    ```

## 예

여러 파일을 사용하는 일반적인 사례는 개발용 Compose 앱을 프로덕션과 비슷한 환경(프로덕션, 스테이징, CI일 수 있습니다)에 맞게 바꾸는 것입니다. 이런 차이를 지원하기 위해 Compose 구성을 몇 개의 파일로 나눌 수 있습니다.

서비스의 표준 구성을 정의하는 기본 파일로 시작합니다.

`compose.yaml`

```yaml
services:
  web:
    image: example/my_web_app:latest
    depends_on:
      - db
      - cache

  db:
    image: postgres:18

  cache:
    image: redis:latest
```

이 예에서 개발 구성은 일부 포트를 호스트에 노출하고, 코드를 볼륨으로 마운트하고, web 이미지를 빌드합니다.

`compose.override.yaml`

```yaml
services:
  web:
    build: .
    volumes:
      - '.:/code'
    ports:
      - 8883:80
    environment:
      DEBUG: 'true'

  db:
    command: '-d'
    ports:
     - 5432:5432

  cache:
    ports:
      - 6379:6379
```

`docker compose up`을 실행하면 재정의를 자동으로 읽습니다.

이 Compose 앱을 프로덕션 환경에서 사용하기 위해 또 다른 재정의 파일을 만듭니다. 이 파일은 다른 Git 저장소에 저장되거나 다른 팀이 관리할 수 있습니다.

`compose.prod.yaml`

```yaml
services:
  web:
    ports:
      - 80:80
    environment:
      PRODUCTION: 'true'

  cache:
    environment:
      TTL: '500'
```

이 프로덕션 Compose 파일로 배포하려면 다음을 실행합니다.

```console
$ docker compose -f compose.yaml -f compose.prod.yaml up -d
```

이 명령은 `compose.yaml`과 `compose.prod.yaml`의 구성으로 세 서비스를 모두 배포하지만 `compose.override.yaml`의 개발 구성은 사용하지 않습니다.

자세한 내용은 [프로덕션에서 Compose 사용하기](../production.md)를 참고하세요.

## 제한 사항

Compose 파일을 병합할 때 모든 상대 경로(빌드 컨텍스트, 환경 파일, 바인드 마운트된 볼륨, 그 밖의 자원)는 기준 Compose 파일을 기준으로 해석됩니다. 기준 파일은 `-f`로 지정한 첫 번째 파일이며, `-f`를 사용하지 않으면 현재 디렉터리의 `compose.yaml`입니다. 재정의 파일의 경로는 재정의 파일 자체의 위치를 기준으로 해석되지 않습니다.

즉 Compose 파일이 팀이나 구성 요소의 하위 디렉터리에 흩어져 있는 모노레포에서는, 그 파일들을 재정의 파일로 사용할 때 파일 안의 상대 경로가 잘못 해석됩니다.

!!! tip "Tip"

    각 Compose 파일의 경로를 자체 위치를 기준으로 해석해야 한다면 `-f`로 병합하는 대신 [`include` 최상위 요소](include.md)를 사용하세요. 포함된 각 파일은 자체 프로젝트 디렉터리로 로드되므로 상대 경로가 올바르게 해석됩니다.

## 레퍼런스 정보

- [병합 규칙](../../../reference/compose-file/merge.md)
