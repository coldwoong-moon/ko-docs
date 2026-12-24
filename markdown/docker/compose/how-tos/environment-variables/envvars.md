<!-- 원문: https://docs.docker.com/compose/how-tos/environment-variables/envvars/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Compose에서 미리 정의된 환경 변수 구성하기

Docker Compose에는 미리 정의된 환경 변수가 여러 개 있습니다. `DOCKER_HOST`와 `DOCKER_CONTEXT` 같은 일반적인 Docker CLI 환경 변수도 상속합니다. 자세한 내용은 [Docker CLI 환경 변수 레퍼런스](https://docs.docker.com/reference/cli/docker/#environment-variables)를 참고하세요.

이 페이지에서는 다음의 미리 정의된 환경 변수를 설정하거나 변경하는 방법을 설명합니다.

- `COMPOSE_PROJECT_NAME`
- `COMPOSE_FILE`
- `COMPOSE_PROFILES`
- `COMPOSE_CONVERT_WINDOWS_PATHS`
- `COMPOSE_PATH_SEPARATOR`
- `COMPOSE_IGNORE_ORPHANS`
- `COMPOSE_REMOVE_ORPHANS`
- `COMPOSE_PARALLEL_LIMIT`
- `COMPOSE_ANSI`
- `COMPOSE_STATUS_STDOUT`
- `COMPOSE_ENV_FILES`
- `COMPOSE_DISABLE_ENV_FILE`
- `COMPOSE_MENU`
- `COMPOSE_EXPERIMENTAL`
- `COMPOSE_PROGRESS`

## 재정의 방법

| 방법        | 설명                                         |
| ----------- | -------------------------------------------- |
| [`.env` 파일](variable-interpolation.md) | 작업 디렉터리에 있습니다. |
| [셸](variable-interpolation.md#substitute-from-the-shell) | 호스트 운영 체제 셸에 정의합니다. |
| CLI         | 런타임에 `--env`나 `-e` 플래그로 전달합니다. |

환경 변수를 변경하거나 설정할 때는 [환경 변수 우선순위](envvars-precedence.md)에 유의하세요.

## 구성 세부 정보

### 프로젝트와 파일 구성

#### COMPOSE\_PROJECT\_NAME

프로젝트 이름을 설정합니다. 시작할 때 이 값은 서비스 이름과 함께 컨테이너 이름 앞에 붙습니다.

예를 들어 프로젝트 이름이 `myapp`이고 `db`와 `web` 두 서비스가 있다면 Compose는 각각 `myapp-db-1`과 `myapp-web-1`이라는 컨테이너를 시작합니다.

Compose는 여러 방식으로 프로젝트 이름을 설정할 수 있습니다. 각 방법의 우선순위(높은 것부터 낮은 것까지)는 다음과 같습니다.

1. `-p` 명령줄 플래그
2. `COMPOSE_PROJECT_NAME`
3. 구성 파일의 최상위 `name:` 변수(또는 `-f`로 지정한 일련의 구성 파일 가운데 마지막 `name:`)
4. 구성 파일이 들어 있는(또는 `-f`로 지정한 첫 번째 구성 파일이 들어 있는) 프로젝트 디렉터리의 `basename`
5. 구성 파일을 지정하지 않은 경우 현재 디렉터리의 `basename`

프로젝트 이름에는 소문자, 십진 숫자, 대시, 밑줄만 사용할 수 있으며 소문자나 십진 숫자로 시작해야 합니다. 프로젝트 디렉터리나 현재 디렉터리의 `basename`이 이 제약을 어기면 다른 메커니즘 가운데 하나를 사용해야 합니다.

[`-p`로 프로젝트 이름 지정하기](https://docs.docker.com/reference/cli/docker/compose/#use--p-to-specify-a-project-name)도 참고하세요.

#### COMPOSE\_FILE

Compose 파일의 경로를 지정합니다. 여러 Compose 파일을 지정할 수 있습니다.

- 기본 동작: 제공하지 않으면 Compose는 현재 디렉터리에서 `compose.yaml`이라는 파일을 찾고, 없으면 그 이름의 파일을 찾을 때까지 각 상위 디렉터리를 재귀적으로 검색합니다.
- 여러 Compose 파일을 지정할 때 경로 구분자는 기본적으로 다음과 같습니다.

    - Mac과 Linux: `:`(콜론)
    - Windows: `;`(세미콜론)
        예를 들면 다음과 같습니다.

        ```console
        COMPOSE_FILE=compose.yaml:compose.prod.yaml
        ```

        경로 구분자는 [`COMPOSE_PATH_SEPARATOR`](#compose_path_separator)로 사용자 지정할 수도 있습니다.

[`-f`로 하나 이상의 Compose 파일 이름과 경로 지정하기](https://docs.docker.com/reference/cli/docker/compose/#use--f-to-specify-the-name-and-path-of-one-or-more-compose-files)도 참고하세요.

#### COMPOSE\_PROFILES

`docker compose up`을 실행할 때 활성화할 프로파일을 하나 이상 지정합니다.

일치하는 프로파일이 있는 서비스와 프로파일이 정의되지 않은 서비스가 시작됩니다.

예를 들어 `COMPOSE_PROFILES=frontend`로 `docker compose up`을 호출하면 `frontend` 프로파일이 있는 서비스와 프로파일이 지정되지 않은 서비스가 선택됩니다.

여러 프로파일을 지정할 때는 쉼표를 구분자로 사용합니다.

다음 예는 `frontend`와 `debug` 프로파일 모두에 일치하는 서비스와 프로파일이 없는 서비스를 모두 활성화합니다.

```console
COMPOSE_PROFILES=frontend,debug
```

[Compose에서 프로파일 사용하기](../profiles.md)와 [`--profile` 명령줄 옵션](https://docs.docker.com/reference/cli/docker/compose/#use-profiles-to-enable-optional-services)도 참고하세요.

#### COMPOSE\_PATH\_SEPARATOR

`COMPOSE_FILE`에 나열된 항목에 다른 경로 구분자를 지정합니다.

- 기본값은 다음과 같습니다.

    - macOS와 Linux에서는 `:`
    - Windows에서는 `;`

#### COMPOSE\_ENV\_FILES

`--env-file`을 사용하지 않을 때 Compose가 사용할 환경 파일을 지정합니다.

여러 환경 파일을 사용할 때는 쉼표를 구분자로 사용합니다. 예를 들면 다음과 같습니다.

```console
COMPOSE_ENV_FILES=.env.envfile1,.env.envfile2
```

`COMPOSE_ENV_FILES`가 설정되어 있지 않고 CLI에서 `--env-file`을 제공하지 않으면 Docker Compose는 프로젝트 디렉터리에서 `.env` 파일을 찾는 기본 동작을 사용합니다.

#### COMPOSE\_DISABLE\_ENV\_FILE

기본 `.env` 파일의 사용을 비활성화할 수 있습니다.

- 지원하는 값은 다음과 같습니다.

    - `true`나 `1`: Compose가 `.env` 파일을 무시합니다.
    - `false`나 `0`: Compose가 프로젝트 디렉터리에서 `.env` 파일을 찾습니다.

- 기본값: `0`

### 환경 처리와 컨테이너 수명 주기

#### COMPOSE\_CONVERT\_WINDOWS\_PATHS

활성화하면 Compose는 볼륨 정의에서 Windows 형식의 경로를 Unix 형식으로 변환합니다.

- 지원하는 값은 다음과 같습니다.

    - `true`나 `1`: 활성화
    - `false`나 `0`: 비활성화

- 기본값: `0`

#### COMPOSE\_IGNORE\_ORPHANS

활성화하면 Compose는 프로젝트의 고아 컨테이너를 감지하려고 하지 않습니다.

- 지원하는 값은 다음과 같습니다.

    - `true`나 `1`: 활성화
    - `false`나 `0`: 비활성화

- 기본값: `0`

#### COMPOSE\_REMOVE\_ORPHANS

활성화하면 Compose는 서비스나 스택을 업데이트할 때 고아 컨테이너를 자동으로 제거합니다. 고아 컨테이너는 이전 구성으로 만들어졌지만 현재 `compose.yaml` 파일에는 더 이상 정의되어 있지 않은 컨테이너입니다.

- 지원하는 값은 다음과 같습니다.

    - `true`나 `1`: 고아 컨테이너의 자동 제거를 활성화합니다.
    - `false`나 `0`: 자동 제거를 비활성화합니다. 대신 Compose가 고아 컨테이너에 대한 경고를 표시합니다.

- 기본값: `0`

#### COMPOSE\_PARALLEL\_LIMIT

동시 엔진 호출의 최대 병렬 수준을 지정합니다.

### 출력

#### COMPOSE\_ANSI

ANSI 제어 문자를 출력할 시점을 지정합니다.

- 지원하는 값은 다음과 같습니다.

    - `auto`: Compose가 TTY 모드를 사용할 수 있는지 감지합니다. 사용할 수 없으면 일반 텍스트 모드를 사용합니다.
    - `never`: 일반 텍스트 모드를 사용합니다.
    - `always`나 `0`: TTY 모드를 사용합니다.

- 기본값: `auto`

#### COMPOSE\_STATUS\_STDOUT

활성화하면 Compose는 내부 상태와 진행 메시지를 `stderr` 대신 `stdout`에 씁니다. Compose 메시지와 컨테이너 로그의 출력 스트림을 명확히 구분하기 위해 기본값은 false입니다.

- 지원하는 값은 다음과 같습니다.

    - `true`나 `1`: 활성화
    - `false`나 `0`: 비활성화

- 기본값: `0`

#### COMPOSE\_PROGRESS

`--progress`를 사용하지 않을 때 진행 출력의 유형을 정의합니다.

지원하는 값은 `auto`, `tty`, `plain`, `json`, `quiet`입니다. 기본값은 `auto`입니다.

### 사용자 경험

#### COMPOSE\_MENU

활성화하면 Compose는 Docker Desktop에서 Compose 스택을 열거나, [`watch` 모드](../file-watch.md)를 켜거나, [Docker Debug](https://docs.docker.com/reference/cli/docker/debug/)를 사용할 수 있는 탐색 메뉴를 표시합니다.

- 지원하는 값은 다음과 같습니다.

    - `true`나 `1`: 활성화
    - `false`나 `0`: 비활성화

- 기본값: Docker Desktop을 통해 Docker Compose를 얻었다면 `1`, 그렇지 않으면 `0`

#### COMPOSE\_EXPERIMENTAL

**요구 사항:** Docker Compose [2.26.0](https://github.com/docker/compose/releases/tag/v2.26.0) 이상

이것은 옵트아웃 변수입니다. 끄면 실험적 기능이 비활성화됩니다.

- 지원하는 값은 다음과 같습니다.

    - `true`나 `1`: 활성화
    - `false`나 `0`: 비활성화

- 기본값: `1`

## Compose V2에서 지원되지 않는 변수

다음 환경 변수는 Compose V2에서 효과가 없습니다.

- `COMPOSE_API_VERSION`
    기본적으로 API 버전은 서버와 협상합니다. `DOCKER_API_VERSION`을 사용하세요.
    [Docker CLI 환경 변수 레퍼런스](https://docs.docker.com/reference/cli/docker/#environment-variables) 페이지를 참고하세요.
- `COMPOSE_HTTP_TIMEOUT`
- `COMPOSE_TLS_VERSION`
- `COMPOSE_FORCE_WINDOWS_HOST`
- `COMPOSE_INTERACTIVE_NO_CLI`
- `COMPOSE_DOCKER_CLI_BUILD`
    BuildKit과 클래식 빌더 가운데 선택하려면 `DOCKER_BUILDKIT`을 사용하세요. `DOCKER_BUILDKIT=0`이면 `docker compose build`는 클래식 빌더로 이미지를 빌드합니다.
