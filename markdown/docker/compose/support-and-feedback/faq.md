<!-- 원문: https://docs.docker.com/compose/support-and-feedback/faq/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Compose에 대해 자주 묻는 질문

### `docker compose`와 `docker-compose`의 차이는 무엇인가요?

Docker Compose 명령줄 바이너리의 버전 1은 2014년에 처음 릴리스되었습니다. Python으로 작성되었으며 `docker-compose`로 호출합니다. 일반적으로 Compose v1 프로젝트는 `compose.yaml` 파일에 최상위 version 요소를 포함하며, 그 값은 2.0부터 3.8까지로 특정 파일 형식을 가리킵니다.

Docker Compose 명령줄 바이너리의 버전 2는 2020년에 발표되었으며, Go로 작성되었고 `docker compose`로 호출합니다. Compose v2는 compose.yaml 파일의 최상위 version 요소를 무시합니다.

2025년에 릴리스된 Compose v5는 같은 `docker compose` 명령을 사용하며 기능적으로 Compose v2와 같습니다. 가장 큰 차이는 공식 [Go SDK](../compose-sdk.md)의 도입입니다.

자세한 내용은 [Compose의 역사와 발전](../intro/history.md)을 참고하세요.

### `up`, `run`, `start`의 차이는 무엇인가요?

보통은 `docker compose up`을 사용하면 됩니다. `up`을 사용하면 `compose.yaml`에 정의된 모든 서비스를 시작하거나 다시 시작합니다. 기본 "연결(attached)" 모드에서는 모든 컨테이너의 모든 로그가 표시됩니다. "분리(detached)" 모드(`-d`)에서는 Compose가 컨테이너를 시작한 뒤 종료되지만 컨테이너는 백그라운드에서 계속 실행됩니다.

`docker compose run` 명령은 "일회성" 또는 "임시" 작업을 실행하기 위한 것입니다. 실행할 서비스 이름이 필요하며, 실행하는 서비스가 의존하는 서비스의 컨테이너만 시작합니다. 테스트를 실행하거나, 데이터 볼륨 컨테이너에 데이터를 추가하거나 제거하는 것과 같은 관리 작업을 수행하려면 `run`을 사용합니다. `run` 명령은 컨테이너에 대화형 터미널을 열고 컨테이너 안 프로세스의 종료 상태와 일치하는 종료 상태를 반환한다는 점에서 `docker run -ti`처럼 동작합니다.

`docker compose start` 명령은 이전에 만들어졌지만 중지된 컨테이너를 다시 시작할 때만 유용합니다. 새 컨테이너는 절대 만들지 않습니다.

### 왜 서비스를 다시 만들거나 중지하는 데 10초가 걸리나요?

`docker compose stop` 명령은 `SIGTERM`을 보내 컨테이너를 중지하려고 시도합니다. 그런 다음 [기본 타임아웃인 10초](https://docs.docker.com/reference/cli/docker/compose/stop/) 동안 기다립니다. 타임아웃이 지나면 컨테이너를 강제로 종료하기 위해 `SIGKILL`을 보냅니다. 이 타임아웃을 기다리고 있다면 컨테이너가 `SIGTERM` 시그널을 받았을 때 종료되지 않는다는 뜻입니다.

컨테이너에서 [프로세스가 시그널을 처리하는](https://medium.com/@gchudnov/trapping-signals-in-docker-containers-7a57fdda7d86) 이 문제에 대해서는 이미 많은 글이 나와 있습니다.

이 문제를 해결하려면 다음을 시도해 보세요.

- Dockerfile에서 `CMD`와 `ENTRYPOINT`의 exec 형식을 사용하는지 확인하세요. 예를 들어 `"program arg1 arg2"` 대신 `["program", "arg1", "arg2"]`를 사용합니다. 문자열 형식을 사용하면 Docker는 시그널을 제대로 처리하지 않는 `bash`로 프로세스를 실행합니다. Compose는 항상 JSON 형식을 사용하므로 Compose 파일에서 명령이나 진입점을 재정의하더라도 걱정할 필요가 없습니다.

- 가능하다면 실행 중인 애플리케이션을 수정해 `SIGTERM`에 대한 명시적인 시그널 핸들러를 추가하세요.

- `stop_signal`을 애플리케이션이 처리할 수 있는 시그널로 설정하세요.

    ```yaml
    services:
      web:
        build: .
        stop_signal: SIGINT
    ```

- 애플리케이션을 수정할 수 없다면 [s6](https://skarnet.org/software/s6/) 같은 가벼운 init 시스템이나 [dumb-init](https://github.com/Yelp/dumb-init), [tini](https://github.com/krallin/tini) 같은 시그널 프록시로 애플리케이션을 감싸세요. 이런 래퍼는 어느 것이든 `SIGTERM`을 제대로 처리해 줍니다.

### 같은 호스트에서 Compose 파일의 복사본을 여러 개 실행하려면 어떻게 하나요?

Compose는 프로젝트 이름을 사용해 프로젝트의 모든 컨테이너와 그 밖의 자원에 대한 고유 식별자를 만듭니다. 프로젝트의 복사본을 여러 개 실행하려면 `-p` 명령줄 옵션이나 [`COMPOSE_PROJECT_NAME` 환경 변수](../how-tos/environment-variables/envvars.md#compose_project_name)로 사용자 지정 프로젝트 이름을 설정합니다.

### Compose 파일에 YAML 대신 JSON을 사용할 수 있나요?

네. [YAML은 JSON의 상위 집합](https://stackoverflow.com/a/1729545/444646)이므로 모든 JSON 파일은 유효한 YAML입니다. Compose에서 JSON 파일을 사용하려면 사용할 파일 이름을 지정합니다. 예를 들면 다음과 같습니다.

```console
$ docker compose -f compose.json up
```

### 코드를 `COPY`/`ADD`로 포함해야 하나요, 볼륨으로 포함해야 하나요?

`Dockerfile`에서 `COPY`나 `ADD` 지시어를 사용해 이미지에 코드를 추가할 수 있습니다. 코드를 다른 환경(프로덕션, CI 등)으로 보낼 때처럼 Docker 이미지와 함께 코드를 옮겨야 할 때 유용합니다.

코드를 개발하면서 서버가 핫 코드 리로딩이나 라이브 리로드를 지원하는 경우처럼, 코드를 변경하고 변경 사항이 즉시 반영되는 것을 보고 싶다면 `volume`을 사용하세요.

둘 다 사용하고 싶은 경우도 있을 수 있습니다. 이미지에는 `COPY`로 코드를 포함하고, 개발 중에는 Compose 파일의 `volume`을 사용해 호스트의 코드를 포함할 수 있습니다. 볼륨은 이미지의 디렉터리 내용을 재정의합니다.
