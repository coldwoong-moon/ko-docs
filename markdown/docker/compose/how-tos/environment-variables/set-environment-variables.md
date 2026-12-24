<!-- 원문: https://docs.docker.com/compose/how-tos/environment-variables/set-environment-variables/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 컨테이너의 환경에서 환경 변수 설정하기

컨테이너의 환경은 서비스 구성에 이를 설정하는 명시적인 항목이 있어야 설정됩니다. Compose에서는 Compose 파일로 컨테이너에 환경 변수를 설정하는 방법이 두 가지 있습니다.

!!! tip "Tip"

    비밀번호 같은 민감한 정보를 컨테이너에 전달하는 데 환경 변수를 사용하지 마세요. 대신 [시크릿](../use-secrets.md)을 사용하세요.

## `environment` 속성 사용하기

`compose.yaml`의 [`environment` 속성](../../../reference/compose-file/container-spec.md#environment)으로 컨테이너의 환경에 환경 변수를 직접 설정할 수 있습니다.

목록과 매핑 문법을 모두 지원합니다.

```yaml
services:
  webapp:
    environment:
      DEBUG: "true"
```

위 구성은 다음과 같습니다.

```yaml
services:
  webapp:
    environment:
      - DEBUG=true
```

사용 방법에 대한 더 많은 예는 [`environment` 속성](../../../reference/compose-file/container-spec.md#environment)을 참고하세요.

### 추가 정보

- 값을 설정하지 않고 셸의 환경 변수를 컨테이너에 그대로 전달하도록 선택할 수 있습니다. `docker run -e VARIABLE ...`과 같은 방식으로 동작합니다.

    ```yaml
    web:
      environment:
        - DEBUG
    ```

    컨테이너의 `DEBUG` 변수 값은 Compose를 실행하는 셸에 있는 같은 변수의 값에서 가져옵니다. 이 경우 셸 환경에 `DEBUG` 변수가 설정되어 있지 않아도 경고가 표시되지 않는다는 점에 유의하세요.

- [보간](variable-interpolation.md#interpolation-syntax)을 활용할 수도 있습니다. 다음 예의 결과는 위와 비슷하지만, 셸 환경이나 프로젝트 디렉터리의 `.env` 파일에 `DEBUG` 변수가 설정되어 있지 않으면 Compose가 경고를 표시합니다.

    ```yaml
    web:
      environment:
        - DEBUG=${DEBUG}
    ```

## `env_file` 속성 사용하기

컨테이너의 환경은 [`env_file` 속성](../../../reference/compose-file/container-spec.md#env_file)과 함께 [`.env` 파일](variable-interpolation.md#env-file)을 사용해 설정할 수도 있습니다.

```yaml
services:
  webapp:
    env_file: "webapp.env"
```

`.env` 파일을 사용하면 일반 `docker run --env-file ...` 명령에서 같은 파일을 사용하거나, 긴 `environment` YAML 블록을 중복하지 않고 여러 서비스에서 같은 `.env` 파일을 공유할 수 있습니다.

또한 환경 변수를 기본 구성 파일과 분리해 두는 데 도움이 되며, `.env` 파일을 프로젝트 디렉터리의 루트에 둘 필요가 없으므로 민감한 정보를 더 체계적이고 안전하게 관리할 수 있습니다.

[`env_file` 속성](../../../reference/compose-file/container-spec.md#env_file)을 사용하면 Compose 애플리케이션에서 여러 `.env` 파일을 사용할 수도 있습니다.

`env_file` 속성에 지정하는 `.env` 파일의 경로는 `compose.yaml` 파일의 위치를 기준으로 하는 상대 경로입니다.

!!! important "Important"

    `.env` 파일의 보간은 Docker Compose CLI 기능입니다.

    `docker run --env-file ...`을 실행할 때는 지원되지 않습니다.

### 추가 정보

- 여러 파일을 지정하면 순서대로 평가되며, 이전 파일에서 설정한 값을 재정의할 수 있습니다.
- Docker Compose 버전 2.24.0부터는 `required` 필드를 사용해 `env_file` 속성으로 정의한 `.env` 파일을 선택 사항으로 설정할 수 있습니다. `required`가 `false`로 설정되어 있고 `.env` 파일이 없으면 Compose는 그 항목을 조용히 무시합니다.

    ```yaml
    env_file:
      - path: ./default.env
        required: true # default
      - path: ./override.env
        required: false
    ```

- Docker Compose 버전 2.30.0부터는 `format` 속성으로 `env_file`에 다른 파일 형식을 사용할 수 있습니다. 자세한 내용은 [`format`](../../../reference/compose-file/container-spec.md#format)을 참고하세요.
- `.env` 파일의 값은 명령줄에서 [`docker compose run -e`](#set-environment-variables-with-docker-compose-run---env)를 사용해 재정의할 수 있습니다.

## `docker compose run --env`로 환경 변수 설정하기 {#set-environment-variables-with-docker-compose-run---env}

`docker run --env`와 비슷하게 `docker compose run --env`나 짧은 형식인 `docker compose run -e`로 환경 변수를 임시로 설정할 수 있습니다.

```console
$ docker compose run -e DEBUG=1 web python console.py
```

### 추가 정보

- 값을 지정하지 않으면 셸이나 환경 파일의 변수를 전달할 수도 있습니다.

    ```console
    $ docker compose run -e DEBUG web python console.py
    ```

컨테이너의 `DEBUG` 변수 값은 Compose를 실행하는 셸이나 환경 파일에 있는 같은 변수의 값에서 가져옵니다.

## 추가 자료

- [환경 변수 우선순위 이해하기](envvars-precedence.md)
- [미리 정의된 환경 변수 설정하거나 변경하기](envvars.md)
- [모범 사례 살펴보기](best-practices.md)
- [보간 이해하기](variable-interpolation.md)
