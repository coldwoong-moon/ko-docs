<!-- 원문: https://docs.docker.com/compose/how-tos/environment-variables/variable-interpolation/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 보간으로 Compose 파일에서 변수 설정, 사용, 관리하기

Compose 파일은 변수를 사용해 더 유연하게 만들 수 있습니다. 여러 버전을 테스트하기 위해 이미지 태그를 빠르게 바꾸거나 볼륨 소스를 로컬 환경에 맞게 조정하고 싶을 때, 매번 Compose 파일을 편집할 필요 없이 런타임에 Compose 파일에 값을 삽입하는 변수를 설정하면 됩니다.

보간은 런타임에 Compose 파일에 값을 삽입하는 데도 사용할 수 있으며, 이 값은 컨테이너의 환경에 변수를 전달하는 데 사용됩니다.

간단한 예는 다음과 같습니다.

```console
$ cat .env
TAG=v1.5
$ cat compose.yaml
services:
  web:
    image: "webapp:${TAG}"
```

`docker compose up`을 실행하면 Compose 파일에 정의된 `web` 서비스는 `.env` 파일에 설정된 `webapp:v1.5` 이미지를 [보간](#)합니다. 해석된 애플리케이션 구성을 터미널에 출력하는 [config 명령](https://docs.docker.com/reference/cli/docker/compose/config/)으로 이를 확인할 수 있습니다.

```console
$ docker compose config
services:
  web:
    image: 'webapp:v1.5'
```

## 보간 문법

보간은 따옴표가 없는 값과 큰따옴표로 묶은 값에 적용됩니다. 중괄호가 있는 표현식(`${VAR}`)과 없는 표현식(`$VAR`)을 모두 지원합니다.

중괄호가 있는 표현식에서는 다음 형식을 지원합니다.

- 직접 치환

    - `${VAR}` -> `VAR`의 값

- 기본값

    - `${VAR:-default}` -> `VAR`가 설정되어 있고 비어 있지 않으면 그 값, 그렇지 않으면 `default`
    - `${VAR-default}` -> `VAR`가 설정되어 있으면 그 값, 그렇지 않으면 `default`

- 필수 값

    - `${VAR:?error}` -> `VAR`가 설정되어 있고 비어 있지 않으면 그 값, 그렇지 않으면 오류와 함께 종료
    - `${VAR?error}` -> `VAR`가 설정되어 있으면 그 값, 그렇지 않으면 오류와 함께 종료

- 대체 값

    - `${VAR:+replacement}` -> `VAR`가 설정되어 있고 비어 있지 않으면 `replacement`, 그렇지 않으면 빈 값
    - `${VAR+replacement}` -> `VAR`가 설정되어 있으면 `replacement`, 그렇지 않으면 빈 값

자세한 내용은 Compose 명세의 [보간](../../../reference/compose-file/interpolation.md)을 참고하세요.

## 보간으로 변수를 설정하는 방법

Docker Compose는 여러 소스의 변수를 Compose 파일에 보간할 수 있습니다.

같은 변수가 여러 소스에서 선언되면 우선순위가 적용된다는 점에 유의하세요.

1. 셸 환경의 변수
2. `--env-file`로 설정한 파일의 변수
3. `--env-file`이 설정되지 않은 경우 프로젝트 디렉터리에 있는 `.env` 파일의 변수. 프로젝트 디렉터리는 다음과 같습니다.

    - 설정된 경우 `--project-directory`
    - 그렇지 않으면 `-f`/`--file`로 지정한 첫 번째 Compose 파일의 디렉터리
    - 그렇지 않으면 셸의 현재 디렉터리(`PWD`)

`docker compose config --environment`를 실행하면 Compose가 Compose 모델을 보간하는 데 사용하는 변수와 값을 확인할 수 있습니다.

### `.env` 파일

Docker Compose의 `.env` 파일은 `docker compose up`을 실행할 때 보간에 사용할 수 있게 할 변수를 정의하는 텍스트 파일입니다. 이 파일은 일반적으로 변수의 키-값 쌍을 포함하며, 구성을 한곳에 모아 관리할 수 있게 합니다. 저장해야 할 변수가 여러 개 있을 때 `.env` 파일이 유용합니다.

`.env` 파일은 변수를 설정하는 기본 방법입니다. `.env` 파일은 `compose.yaml` 파일과 나란히 프로젝트 디렉터리의 루트에 두어야 합니다. 환경 파일의 형식에 대한 자세한 내용은 [환경 파일 문법](#env-file-syntax)을 참고하세요.

기본적인 예는 다음과 같습니다.

```console
$ cat .env
## define COMPOSE_DEBUG based on DEV_MODE, defaults to false
COMPOSE_DEBUG=${DEV_MODE:-false}

$ cat compose.yaml 
  services:
    webapp:
      image: my-webapp-image
      environment:
        - DEBUG=${COMPOSE_DEBUG}

$ DEV_MODE=true docker compose config
services:
  webapp:
    environment:
      DEBUG: "true"
```

#### 추가 정보

- `.env` 파일에 변수를 정의하면 [`environment` 속성](../../../reference/compose-file/container-spec.md#environment)을 사용해 `compose.yaml`에서 직접 참조할 수 있습니다. 예를 들어 `.env` 파일에 환경 변수 `DEBUG=1`이 있고 `compose.yaml` 파일이 다음과 같다고 가정하겠습니다.

    ```yaml
     services:
       webapp:
         image: my-webapp-image
         environment:
           - DEBUG=${DEBUG}
    ```

    Docker Compose는 `${DEBUG}`를 `.env` 파일의 값으로 바꿉니다.

    !!! important "Important"

        컨테이너의 환경에서 환경 변수로도 사용되는 변수를 `.env` 파일에서 사용할 때는 [환경 변수 우선순위](envvars-precedence.md)에 유의하세요.

- `.env` 파일을 프로젝트 디렉터리의 루트가 아닌 다른 위치에 두고 [CLI의 `--env-file` 옵션](#substitute-with---env-file)을 사용해 Compose가 찾아가게 할 수 있습니다.

- `.env` 파일을 [`--env-file`로 치환](#substitute-with---env-file)하면 다른 `.env`로 재정의할 수 있습니다.

!!! important "Important"

    `.env` 파일의 치환은 Docker Compose CLI 기능입니다.

    `docker stack deploy`를 실행할 때 Swarm에서는 지원되지 않습니다.

#### `.env` 파일 문법

환경 파일에는 다음 문법 규칙이 적용됩니다.

- `#`으로 시작하는 줄은 주석으로 처리되어 무시됩니다.
- 빈 줄은 무시됩니다.
- 따옴표가 없는 값과 큰따옴표(`"`)로 묶은 값에는 보간이 적용됩니다.
- 각 줄은 키-값 쌍을 나타냅니다. 값은 선택적으로 따옴표로 묶을 수 있습니다.
- 키와 값을 구분하는 구분자는 `=`이나 `:`일 수 있습니다.
- 값 앞뒤의 공백은 무시됩니다.

    - `VAR=VAL` -> `VAL`
    - `VAR="VAL"` -> `VAL`
    - `VAR='VAL'` -> `VAL`
    - `VAR: VAL` -> `VAL`
    - `VAR = VAL  ` -> `VAL` <!-- markdownlint-disable-line no-space-in-code -->

- 따옴표가 없는 값의 인라인 주석 앞에는 공백이 있어야 합니다.

    - `VAR=VAL # comment` -> `VAL`
    - `VAR=VAL# not a comment` -> `VAL# not a comment`

- 따옴표로 묶은 값의 인라인 주석은 닫는 따옴표 뒤에 와야 합니다.

    - `VAR="VAL # not a comment"` -> `VAL # not a comment`
    - `VAR="VAL" # comment` -> `VAL`

- 작은따옴표(`'`)로 묶은 값은 문자 그대로 사용됩니다.

    - `VAR='$OTHER'` -> `$OTHER`
    - `VAR='${OTHER}'` -> `${OTHER}`

- 따옴표는 `\`로 이스케이프할 수 있습니다.

    - `VAR='Let\'s go!'` -> `Let's go!`
    - `VAR="{\"hello\": \"json\"}"` -> `{"hello": "json"}`

- `\n`, `\r`, `\t`, `\\`를 포함한 일반적인 셸 이스케이프 시퀀스는 큰따옴표로 묶은 값에서 지원됩니다.

    - `VAR="some\tvalue"` -> `some  value`
    - `VAR='some\tvalue'` -> `some\tvalue`
    - `VAR=some\tvalue` -> `some\tvalue`

- 작은따옴표로 묶은 값은 여러 줄에 걸칠 수 있습니다. 예를 들면 다음과 같습니다.

    ```yaml
    KEY='SOME
    VALUE'
    ```

    그런 다음 `docker compose config`를 실행하면 다음과 같이 표시됩니다.

    ```yaml
    environment:
      KEY: |-
        SOME
        VALUE
    ```

### `--env-file`로 치환하기 {#substitute-with---env-file}

`.env` 파일에 여러 환경 변수의 기본값을 설정한 다음 그 파일을 CLI에서 인수로 전달할 수 있습니다.

이 방법의 장점은 파일을 어디에나 저장하고 적절한 이름을 붙일 수 있다는 점입니다. 이 파일 경로는 Docker Compose 명령을 실행하는 현재 작업 디렉터리를 기준으로 합니다. 파일 경로는 `--env-file` 옵션으로 전달합니다. 예를 들면 다음과 같습니다.

```console
$ docker compose --env-file ./config/.env.dev up
```

#### 추가 정보

- 이 방법은 `compose.yaml` 파일에서 이미 참조하는 `.env` 파일을 임시로 재정의하고 싶을 때 유용합니다. 예를 들어 프로덕션용(`.env.prod`)과 테스트용(`.env.test`)으로 서로 다른 `.env` 파일이 있을 수 있습니다. 다음 예에는 `.env`와 `.env.dev`라는 두 환경 파일이 있습니다. 둘은 `TAG`에 서로 다른 값을 설정합니다.

    ```console
    $ cat .env
    TAG=v1.5
    $ cat ./config/.env.dev
    TAG=v1.6
    $ cat compose.yaml
    services:
      web:
        image: "webapp:${TAG}"
    ```

    명령줄에서 `--env-file`을 사용하지 않으면 기본으로 `.env` 파일이 로드됩니다.

    ```console
    $ docker compose config
    services:
      web:
        image: 'webapp:v1.5'
    ```

    `--env-file` 인수를 전달하면 기본 파일 경로를 재정의합니다.

    ```console
    $ docker compose --env-file ./config/.env.dev config
    services:
      web:
        image: 'webapp:v1.6'
    ```

    `--env-file` 인수로 유효하지 않은 파일 경로를 전달하면 Compose가 오류를 반환합니다.

    ```console
    $ docker compose --env-file ./doesnotexist/.env.dev  config
    ERROR: Couldn't find env file: /home/user/./doesnotexist/.env.dev
    ```

- 여러 `--env-file` 옵션을 사용해 여러 환경 파일을 지정할 수 있으며 Docker Compose는 순서대로 읽습니다. 나중 파일은 앞선 파일의 변수를 재정의할 수 있습니다.

    ```console
    $ docker compose --env-file .env --env-file .env.override up
    ```

- 컨테이너를 시작할 때 명령줄에서 특정 환경 변수를 재정의할 수 있습니다.

    ```console
    $ docker compose --env-file .env.dev up -e DATABASE_URL=mysql://new_user:new_password@new_db:3306/new_database
    ```

### 로컬 `.env` 파일과 &lt;프로젝트 디렉터리&gt; `.env` 파일

`.env` 파일은 Compose 동작과 로드할 파일을 제어하는 데 사용하는 [미리 정의된 환경 변수](envvars.md)를 선언하는 데도 사용할 수 있습니다.

명시적인 `--env-file` 플래그 없이 실행하면 Compose는 프로젝트 디렉터리에서 `.env` 파일을 찾아 자체 구성과 보간에 쓸 값을 로드합니다. 프로젝트 디렉터리는 `--project-directory`가 설정되어 있으면 그것으로, 그렇지 않으면 `-f`/`--file`로 지정한 첫 번째 Compose 파일의 디렉터리로, 그것도 아니면 `PWD`로 결정됩니다. 이 파일의 값이 미리 정의된 변수 `COMPOSE_FILE`을 정의해 프로젝트 디렉터리가 다른 폴더로 설정되면, Compose는 두 번째 `.env` 파일이 있는 경우 그 파일도 로드합니다. 이 두 번째 `.env` 파일은 우선순위가 더 낮습니다.

이 메커니즘을 사용하면 명령줄로 환경 변수를 전달하지 않고도 사용자 지정 변수 집합을 재정의로 사용해 기존 Compose 프로젝트를 호출할 수 있습니다.

```console
$ cat .env
COMPOSE_FILE=../compose.yaml
POSTGRES_VERSION=9.3

$ cat ../compose.yaml 
services:
  db:
    image: "postgres:${POSTGRES_VERSION}"
$ cat ../.env
POSTGRES_VERSION=9.2

$ docker compose config
services:
  db:
    image: "postgres:9.3"
```

### 셸에서 치환하기

호스트 머신이나 `docker compose` 명령을 실행하는 셸 환경의 기존 환경 변수를 사용할 수 있습니다. 이렇게 하면 런타임에 Docker Compose 구성에 값을 동적으로 주입할 수 있습니다. 예를 들어 셸에 `POSTGRES_VERSION=9.3`이 있고 다음 구성을 제공한다고 가정하겠습니다.

```yaml
db:
  image: "postgres:${POSTGRES_VERSION}"
```

이 구성으로 `docker compose up`을 실행하면 Compose는 셸에서 `POSTGRES_VERSION` 환경 변수를 찾아 그 값을 치환합니다. 이 예에서 Compose는 구성을 실행하기 전에 이미지를 `postgres:9.3`으로 해석합니다.

환경 변수가 설정되어 있지 않으면 Compose는 빈 문자열로 치환합니다. 앞의 예에서 `POSTGRES_VERSION`이 설정되어 있지 않으면 image 옵션의 값은 `postgres:`입니다.

!!! note "Note"

    `postgres:`는 유효한 이미지 참조가 아닙니다. Docker는 최신 이미지를 기본값으로 사용하는 `postgres`처럼 태그가 없는 참조나 `postgres:15`처럼 태그가 있는 참조를 기대합니다.
