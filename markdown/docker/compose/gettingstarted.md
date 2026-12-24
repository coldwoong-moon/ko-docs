<!-- 원문: https://docs.docker.com/compose/gettingstarted/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Compose 빠른 시작

이 튜토리얼은 기본적인 Python 웹 애플리케이션을 개발하는 과정을 안내하면서 Docker Compose의 기본 개념을 소개합니다.

이 애플리케이션은 Flask 프레임워크를 사용하고 Redis에 방문 횟수 카운터를 두어, 웹 개발 시나리오에서 Docker Compose를 적용하는 실용적인 예를 제공합니다. 여기서 보여 주는 개념은 Python에 익숙하지 않아도 이해할 수 있습니다.

## 사전 요구 사항

다음을 확인하세요.

- [최신 버전의 Docker Compose를 설치](install/index.md)했습니다.
- Docker 개념과 Docker의 동작 방식을 기본적으로 이해하고 있습니다.

## 1단계: 프로젝트 설정하기

1. 프로젝트의 디렉터리를 만듭니다.

    ```console
    $ mkdir compose-demo
    $ cd compose-demo
    ```

2. 프로젝트 디렉터리에 `app.py`를 만들고 다음을 추가합니다.

    ```python
    import os
    import redis
    from flask import Flask

    app = Flask(__name__)
    cache = redis.Redis(
        host=os.getenv("REDIS_HOST", "redis"),
        port=int(os.getenv("REDIS_PORT", "6379")),
    )

    @app.route("/")
    def hello():
        count = cache.incr("hits")
        return f"Hello from Docker! I have been seen {count} time(s).\n"
    ```

    이 앱은 환경 변수에서 Redis 연결 정보를 읽으며, 바로 동작하도록 적절한 기본값을 갖추고 있습니다.

3. 프로젝트 디렉터리에 `requirements.txt`를 만들고 다음을 추가합니다.

    ```text
    flask
    redis
    ```

4. `Dockerfile`을 만듭니다.

    ```dockerfile
    # syntax=docker/dockerfile:1

    # Build an image with the Python 3.12 image
    FROM python:3.12-alpine

    # Set the working directory to `/code`
    WORKDIR /code

    # Set environment variables used by the `flask` command
    ENV FLASK_APP=app.py
    ENV FLASK_RUN_HOST=0.0.0.0

    # Install `gcc` and other dependencies
    RUN apk add --no-cache gcc musl-dev linux-headers

    # Copy `requirements.txt`
    COPY requirements.txt .

    # Install the Python dependencies
    RUN pip install -r requirements.txt

    # Copy the current directory `.` in the project to the workdir `.` in the image
    COPY . .

    EXPOSE 5000

    # Set the default command for the container to `flask run --debug`
    CMD ["flask", "run", "--debug"]
    ```

    !!! important "Important"

        파일 이름이 확장자 없는 `Dockerfile`인지 확인하세요. 일부 편집기는 `.txt`를 자동으로 추가하며, 그러면 빌드가 실패합니다.

    Dockerfile 작성 방법에 대한 자세한 내용은 [Dockerfile 레퍼런스](../reference/dockerfile.md)를 참고하세요.

5. 구성 값을 담을 `.env` 파일을 만듭니다.

    ```text
    APP_PORT=8000
    REDIS_HOST=redis
    REDIS_PORT=6379
    ```

    Compose는 `.env`를 자동으로 읽어 이 값을 `compose.yaml`에서 보간에 사용할 수 있게 합니다. 이 예제에서는 이득이 크지 않지만, 실제로는 구성을 Compose 파일 밖에 두면 다음을 더 쉽게 할 수 있습니다.

    - YAML을 편집하지 않고 환경마다 값 바꾸기
    - 버전 관리에 시크릿을 커밋하지 않기
    - 여러 서비스에서 값 재사용하기

6. 빌드 컨텍스트에 불필요한 파일이 들어가지 않도록 `.dockerignore` 파일을 만듭니다.

    ```text
    .env
    *.pyc
    __pycache__
    redis-data
    ```

    Docker는 이미지를 빌드할 때 프로젝트 디렉터리의 모든 것을 데몬으로 보냅니다. `.dockerignore`가 없으면 (시크릿이 들어 있을 수 있는) `.env` 파일과 캐시된 Python 바이트코드도 포함됩니다. 이들을 제외하면 빌드가 빨라지고 민감한 값이 실수로 이미지 레이어에 들어가는 일을 피할 수 있습니다.

## 2단계: 서비스 정의하고 시작하기

Compose는 전체 애플리케이션 스택의 제어를 단순화해, 하나의 YAML 구성 파일에서 서비스, 네트워크, 볼륨을 쉽게 관리할 수 있게 합니다.

1. 프로젝트 디렉터리에 `compose.yaml`을 만들고 다음을 붙여 넣습니다.

    ```yaml
    services:
      web:
        build: .
        ports:
          - "${APP_PORT}:5000"
        environment:
          - REDIS_HOST=${REDIS_HOST}
          - REDIS_PORT=${REDIS_PORT}

      redis:
        image: redis:alpine
    ```

    이 Compose 파일은 두 서비스를 정의합니다.

    - `web` 서비스는 현재 디렉터리의 `Dockerfile`로 빌드한 이미지를 사용합니다. 호스트의 `8000` 포트를 Flask가 기본으로 수신 대기하는 컨테이너의 `5000` 포트에 매핑합니다.

    - `redis` 서비스는 Docker Hub 레지스트리에서 가져온 공개 [Redis](https://registry.hub.docker.com/_/redis/) 이미지를 사용합니다.

    `compose.yaml` 파일에 대한 자세한 내용은 [Compose의 동작 방식](intro/compose-application-model.md)을 참고하세요.

2. 애플리케이션을 시작합니다.

    ```console
    $ docker compose up
    ```

    명령 하나로 구성 파일의 모든 서비스를 만들고 시작합니다. Compose는 web 이미지를 빌드하고, Redis 이미지를 가져오고, 두 컨테이너를 모두 시작합니다.

3. `http://localhost:8000`을 엽니다. 다음과 같이 표시됩니다.

    ```text
    Hello from Docker! I have been seen 1 time(s).
    ```

    페이지를 새로 고치면 방문할 때마다 카운터가 증가합니다.

    이 최소 설정은 동작하지만 두 가지 문제가 있으며, 다음 단계에서 해결합니다.

    - 시작 경합: `web`이 `redis`와 동시에 시작됩니다. Redis가 아직 준비되지 않았으면 Flask 앱이 연결에 실패해 충돌합니다.
    - 영속성 없음: `docker compose down`을 실행한 다음 `docker compose up`을 실행하면 카운터가 0으로 재설정됩니다. `docker compose down`은 컨테이너를 제거하며, 컨테이너의 쓰기 가능 레이어에 쓴 데이터도 함께 사라집니다. `docker compose stop`은 컨테이너를 보존하므로 데이터가 남지만, 컨테이너가 주기적으로 교체되는 프로덕션에서는 여기에 의존할 수 없습니다.

4. 다음으로 넘어가기 전에 스택을 중지합니다.

    ```console
    $ docker compose down
    ```

## 3단계: 상태 확인으로 시작 경합 해결하기

시작 경합을 해결하려면 Compose가 `web`을 시작하기 전에 `redis`가 정상으로 확인될 때까지 기다려야 합니다.

1. `compose.yaml`을 업데이트합니다.

    ```yaml
    services:
      web:
        build: .
        ports:
          - "${APP_PORT}:5000"
        environment:
          - REDIS_HOST=${REDIS_HOST}
          - REDIS_PORT=${REDIS_PORT}
        depends_on:
          redis:
            condition: service_healthy

      redis:
        image: redis:alpine
        healthcheck:
          test: ["CMD", "redis-cli", "ping"]
          interval: 5s
          timeout: 3s
          retries: 5
          start_period: 10s
    ```

    `healthcheck` 블록은 Redis가 준비되었는지 테스트하는 방법을 Compose에 알려 줍니다.

    - `test`는 상태를 확인하기 위해 Compose가 컨테이너 안에서 실행하는 명령입니다. `redis-cli ping`은 Redis에 연결해 `PONG` 응답을 기대하며, 응답을 받으면 컨테이너가 정상입니다.
    - `start_period`는 상태 확인을 시작하기 전에 Redis에 초기화할 시간 10초를 줍니다. 이 기간의 실패는 재시도 한도에 포함되지 않습니다.
    - `interval`은 시작 기간이 지난 뒤 5초마다 확인을 실행합니다.
    - `timeout`은 실패로 처리하기 전에 각 확인이 응답할 시간 3초를 줍니다.
    - `retries`는 Compose가 컨테이너를 비정상으로 표시하기 전까지 허용되는 연속 실패 횟수를 설정합니다. `interval: 5s`와 `retries: 5`를 사용하면 Compose는 포기하기 전에 최대 25초를 기다립니다.

2. 스택을 시작해 순서 문제가 해결되었는지 확인합니다.

    ```console
    $ docker compose up
    ```

    다음과 비슷하게 표시됩니다.

    ```text
    [+] Running 2/2
    ✔ Container compose-demo-redis-1  Healthy                       0.0s
    ```

3. `http://localhost:8000`을 열어 앱이 여전히 동작하는지 확인한 다음, 다음으로 넘어가기 전에 스택을 중지합니다.

    ```console
    $ docker compose down
    ```

## 4단계: Compose Watch로 실시간 업데이트 활성화하기

Compose Watch가 없으면 코드를 바꿀 때마다 스택을 중지하고, 이미지를 다시 빌드하고, 컨테이너를 다시 시작해야 합니다. Compose Watch는 파일을 저장할 때 실행 중인 컨테이너에 변경 사항을 자동으로 동기화해 이 주기를 없애 줍니다.

1. `compose.yaml`을 업데이트해 `web` 서비스에 `develop.watch` 블록을 추가합니다.

    ```yaml
    services:
      web:
        build: .
        ports:
          - "${APP_PORT}:5000"
        environment:
          - REDIS_HOST=${REDIS_HOST}
          - REDIS_PORT=${REDIS_PORT}
        depends_on:
          redis:
            condition: service_healthy
        develop:
          watch:
            - action: sync+restart
              path: .
              target: /code
            - action: rebuild
              path: requirements.txt

      redis:
        image: redis:alpine
        healthcheck:
          test: ["CMD", "redis-cli", "ping"]
          interval: 5s
          timeout: 3s
          retries: 5
          start_period: 10s
    ```

    `watch` 블록은 두 가지 규칙을 정의합니다.

    - `sync+restart` 동작은 호스트의 프로젝트 디렉터리(`.`)를 감시합니다. 파일이 바뀌면 Compose는 바뀐 파일을 실행 중인 컨테이너 안의 `/code`로 복사한 다음 컨테이너를 다시 시작합니다. 업데이트된 파일이 이미 있는 상태로 컨테이너가 다시 시작되므로 Flask는 새 코드를 바로 읽으며 시작합니다. 수동으로 다시 빌드하거나 다시 시작할 필요가 없습니다.
    - `requirements.txt`에 대한 `rebuild` 동작은 새 의존성을 추가할 때마다 전체 이미지를 다시 빌드합니다. 패키지를 설치하려면 파일을 동기화하는 것만으로는 부족하고 이미지를 다시 빌드해야 하기 때문입니다.

2. Watch를 활성화해 스택을 시작합니다.

    ```console
    $ docker compose up --watch
    ```

3. 실시간으로 변경해 봅니다. `app.py`를 열고 인사말을 업데이트합니다.

    ```python
    return f"Hello from Compose Watch! I have been seen {count} time(s).\n"
    ```

4. 파일을 저장합니다. Compose Watch가 변경을 감지해 즉시 동기화합니다.

    ```text
    Syncing service "web" after changes were detected
    ```

5. `http://localhost:8000`을 새로 고칩니다. 다시 시작하지 않아도 업데이트된 인사말이 나타나고 카운터는 계속 증가합니다.

6. 다음으로 넘어가기 전에 스택을 중지합니다.

    ```console
    $ docker compose down
    ```

    Compose Watch의 동작 방식에 대한 자세한 내용은 [Compose Watch 사용하기](how-tos/file-watch.md)를 참고하세요.

## 5단계: 이름 있는 볼륨으로 데이터 유지하기

스택을 중지했다가 다시 시작할 때마다 방문 카운터가 0으로 재설정됩니다. Redis 데이터는 컨테이너 안에 있으므로 컨테이너가 제거되면 사라집니다. 이름 있는 볼륨은 컨테이너 수명 주기 밖의 호스트에 데이터를 저장해 이 문제를 해결합니다.

1. `compose.yaml`을 업데이트합니다.

    ```yaml
    services:
      web:
        build: .
        ports:
          - "${APP_PORT}:5000"
        environment:
          - REDIS_HOST=${REDIS_HOST}
          - REDIS_PORT=${REDIS_PORT}
        depends_on:
          redis:
            condition: service_healthy
        develop:
          watch:
            - action: sync+restart
              path: .
              target: /code
            - action: rebuild
              path: requirements.txt

      redis:
        image: redis:alpine
        volumes:
          - redis-data:/data
        healthcheck:
          test: ["CMD", "redis-cli", "ping"]
          interval: 5s
          timeout: 3s
          retries: 5
          start_period: 10s

    volumes:
      redis-data:
    ```

    `redis.volumes` 아래의 `redis-data:/data` 항목은 Redis가 데이터 파일을 쓰는 경로인 `/data`에 이름 있는 볼륨을 마운트합니다. 최상위 `volumes` 키는 볼륨을 Docker에 등록해 `compose down`과 `compose up` 주기 사이에 유지되게 합니다.

2. `docker compose up --watch`로 스택을 시작하고 `http://localhost:8000`을 몇 번 새로 고쳐 횟수를 늘립니다.

3. `docker compose down`으로 스택을 해체한 다음 `docker compose up --watch`로 다시 올립니다.

4. `http://localhost:8000`을 열면 카운터가 중단된 지점부터 이어집니다.

5. 이제 `docker compose down -v`로 카운터를 재설정합니다.

    `-v` 플래그는 컨테이너와 함께 이름 있는 볼륨을 제거합니다. 저장된 데이터를 영구적으로 삭제하므로 의도한 경우에만 사용하세요.

## 6단계: 여러 Compose 파일로 프로젝트 구성하기

애플리케이션이 커지면 `compose.yaml` 하나로는 유지 관리하기가 어려워집니다. 최상위 `include` 요소를 사용하면 같은 애플리케이션의 일부로 유지하면서 서비스를 여러 파일로 나눌 수 있습니다.

서로 다른 팀이 스택의 서로 다른 부분을 소유하거나 여러 프로젝트에서 인프라 정의를 재사용하려 할 때 특히 유용합니다.

1. 프로젝트 디렉터리에 `infra.yaml`이라는 새 파일을 만들고 Redis 서비스와 볼륨을 그 파일로 옮깁니다.

    ```yaml
    services:
      redis:
        image: redis:alpine
        volumes:
          - redis-data:/data
        healthcheck:
          test: ["CMD", "redis-cli", "ping"]
          interval: 5s
          timeout: 3s
          retries: 5
          start_period: 10s

    volumes:
      redis-data:
    ```

2. `infra.yaml`을 포함하도록 `compose.yaml`을 업데이트합니다.

    ```yaml
    include:
       - path: ./infra.yaml
    services:
      web:
        build: .
        ports:
          - "${APP_PORT}:5000"
        environment:
          - REDIS_HOST=${REDIS_HOST}
          - REDIS_PORT=${REDIS_PORT}
        depends_on:
          redis:
            condition: service_healthy
        develop:
          watch:
            - action: sync+restart
              path: .
              target: /code
            - action: rebuild
              path: requirements.txt
    ```

3. 애플리케이션을 실행해 모든 것이 여전히 동작하는지 확인합니다.

    ```console
    $ docker compose up --watch
    ```

    Compose는 시작할 때 두 파일을 병합합니다. 포함된 모든 서비스가 같은 기본 네트워크를 공유하므로 `web` 서비스는 여전히 이름으로 `redis`를 참조할 수 있습니다.

    이것은 단순화한 예이지만 `include`의 기본 원리와, 이를 사용해 복잡한 애플리케이션을 하위 Compose 파일로 더 쉽게 모듈화하는 방법을 보여 줍니다. `include`와 여러 Compose 파일 사용에 대한 자세한 내용은 [여러 Compose 파일 사용하기](how-tos/multiple-compose-files/index.md)를 참고하세요.

4. 다음으로 넘어가기 전에 스택을 중지합니다.

    ```console
    $ docker compose down
    ```

## 7단계: 실행 중인 스택 검사하고 디버깅하기

스택을 모두 구성했다면 아무것도 중지하지 않고도 컨테이너 안에서 일어나는 일을 관찰할 수 있습니다. 이 단계에서는 해석된 구성을 검사하고, 로그를 스트리밍하고, 실행 중인 컨테이너 안에서 명령을 실행하는 핵심 명령을 다룹니다.

스택을 시작하기 전에 Compose가 `.env` 변수를 해석하고 모든 파일을 올바르게 병합했는지 확인합니다.

```console
$ docker compose config
```

`docker compose config`를 사용할 때는 스택이 실행 중일 필요가 없습니다. 파일만으로 동작합니다. 출력에서 눈여겨볼 점은 다음과 같습니다.

- `${APP_PORT}`, `${REDIS_HOST}`, `${REDIS_PORT}`가 모두 `.env` 파일의 값으로 대체되었습니다.
- 짧은 형식의 포트 표기(`"8000:5000"`)가 표준 필드(`target`, `published`, `protocol`)로 확장되었습니다.
- 기본 네트워크와 볼륨 이름이 프로젝트 이름 `compose-demo`를 접두사로 붙여 명시적으로 표시됩니다.
- 출력은 `include`로 가져온 파일을 하나의 뷰로 병합한, 완전히 해석된 구성입니다.

Compose가 실제로 무엇을 적용할지 확인하고 싶을 때, 특히 변수 치환을 디버깅하거나 여러 Compose 파일을 사용할 때는 언제든지 `docker compose config`를 사용하세요.

이제 뒤따르는 명령에 터미널을 사용할 수 있도록 분리 모드로 스택을 시작합니다.

```console
$ docker compose up -d
```

### 모든 서비스의 로그 스트리밍하기

```console
$ docker compose logs -f
```

`-f` 플래그는 로그 스트림을 실시간으로 따라가며, 색상으로 구분된 서비스 이름 접두사와 함께 두 컨테이너의 출력을 섞어 표시합니다. `http://localhost:8000`을 몇 번 새로 고치고 Flask 요청 로그가 나타나는 것을 지켜보세요. 한 서비스의 로그만 따라가려면 그 이름을 전달합니다.

```console
$ docker compose logs -f web
```

로그 따라가기를 중지하려면 `Ctrl+C`를 누릅니다. 컨테이너는 계속 실행됩니다.

### 실행 중인 컨테이너 안에서 명령 실행하기

`docker compose exec`는 새 컨테이너를 시작하지 않고 이미 실행 중인 컨테이너 안에서 명령을 실행합니다. 실시간 디버깅의 기본 도구입니다.

#### 환경 변수가 올바르게 설정되었는지 확인하기

```console
$ docker compose exec web env | grep REDIS
```

```text
REDIS_HOST=redis
REDIS_PORT=6379
```

#### `web` 컨테이너가 서비스 이름을 호스트 이름으로 사용해 Redis에 연결할 수 있는지 테스트하기

```console
$ docker compose exec web python -c "import redis; r = redis.Redis(host='redis'); print(r.ping())"
```

```text
True
```

앱이 사용하는 것과 같은 `redis` 라이브러리를 사용하므로, `True` 응답은 서비스 검색, 네트워킹, Redis 연결이 모두 처음부터 끝까지 동작한다는 것을 확인해 줍니다.

#### Redis에서 방문 카운터의 현재 값 검사하기

```console
$ docker compose exec redis redis-cli GET hits
```

## 다음에 볼 내용

- [Compose 명령의 전체 목록 살펴보기](https://docs.docker.com/reference/cli/docker/compose/)
- [Compose 파일 레퍼런스 살펴보기](../reference/compose-file/index.md)
- [LinkedIn Learning의 Learning Docker Compose 동영상 보기](https://www.linkedin.com/learning/learning-docker-compose/)
- [Compose에서 환경 변수를 설정하는 방법 알아보기](how-tos/environment-variables/set-environment-variables.md)
- [Compose 앱을 패키징하고 배포하는 방법 알아보기](how-tos/oci-artifact.md)
