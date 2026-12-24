<!-- 원문: https://docs.docker.com/compose/how-tos/environment-variables/envvars-precedence/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Compose의 환경 변수 우선순위

같은 환경 변수가 여러 소스에 설정되면 Docker Compose는 우선순위 규칙에 따라 컨테이너의 환경에서 그 변수의 값을 결정합니다.

이 페이지에서는 환경 변수가 여러 위치에 정의되었을 때 Docker Compose가 최종 값을 결정하는 방식을 설명합니다.

우선순위(높은 것부터 낮은 것까지)는 다음과 같습니다.

1. [CLI에서 `docker compose run -e`](set-environment-variables.md#set-environment-variables-with-docker-compose-run---env)로 설정
2. `environment`나 `env_file` 속성으로 설정하되 값은 [셸](variable-interpolation.md#substitute-from-the-shell)이나 환경 파일(기본 [`.env` 파일](variable-interpolation.md#env-file) 또는 CLI의 [`--env-file` 인수](variable-interpolation.md#substitute-with---env-file)로 지정한 파일)에서 보간
3. Compose 파일에서 [`environment` 속성](set-environment-variables.md#use-the-environment-attribute)만으로 설정
4. Compose 파일에서 [`env_file` 속성](set-environment-variables.md#use-the-env_file-attribute) 사용
5. 컨테이너 이미지에서 [ENV 지시어](../../../reference/dockerfile.md#env)로 설정. `Dockerfile`의 `ARG`나 `ENV` 설정은 `environment`, `env_file`, `run --env`에 대한 Docker Compose 항목이 없을 때만 평가됩니다.

!!! note "Note"

    `--env-file`이 설정되지 않으면 Compose는 최대 두 개의 `.env` 파일을 로드할 수 있습니다. 먼저 프로젝트 디렉터리(`--project-directory`가 설정되어 있으면 그것으로, 그렇지 않으면 첫 번째 `-f`/`--file` Compose 파일의 디렉터리로, 그것도 아니면 `PWD`로 결정)에서 하나를 로드합니다. 그 파일이 `COMPOSE_FILE`을 다른 디렉터리의 경로로 설정하면 Compose는 그 디렉터리에서 우선순위가 더 낮은 두 번째 `.env` 파일을 로드합니다. 자세한 내용은 [로컬 `.env` 파일과 프로젝트 디렉터리 `.env` 파일](variable-interpolation.md#local-env-file-versus-project-directory-env-file)을 참고하세요.

## 간단한 예

다음 예에서는 `.env` 파일과 Compose 파일의 `environment` 속성에서 같은 환경 변수에 서로 다른 값을 설정합니다.

```console
$ cat ./webapp.env
NODE_ENV=test

$ cat compose.yaml
services:
  webapp:
    image: 'webapp'
    env_file:
     - ./webapp.env
    environment:
     - NODE_ENV=production
```

`environment` 속성으로 정의한 환경 변수가 우선합니다.

```console
$ docker compose run webapp env | grep NODE_ENV
NODE_ENV=production
```

## 고급 예

다음 표에서는 이미지의 버전을 정의하는 환경 변수 `VALUE`를 예로 사용합니다.

### 표 읽는 방법

각 열은 `VALUE`의 값을 설정하거나 치환할 수 있는 위치를 나타냅니다.

`Host OS environment`와 `.env` 파일 열은 설명을 위해서만 나열한 것입니다. 실제로는 그 자체로 컨테이너에 변수가 생기지 않으며, `environment`나 `env_file` 속성과 함께 사용해야 합니다.

각 행은 `VALUE`를 설정하거나, 치환하거나, 둘 다 하는 위치의 조합을 나타냅니다. **결과** 열은 각 시나리오에서 `VALUE`의 최종 값을 나타냅니다.

|  # |  `docker compose run`  |  `environment` 속성  |  `env_file` 속성  |  이미지 `ENV` |  `Host OS` 환경  |  `.env` 파일      |   결과  |
|:--:|:----------------:|:-------------------------------:|:----------------------:|:------------:|:-----------------------:|:-----------------:|:----------:|
|  1 |   -              |   -                             |   -                    |   -          |  `VALUE=1.4`            |  `VALUE=1.3`      | -               |
|  2 |   -              |   -                             |  `VALUE=1.6`           |  `VALUE=1.5` |  `VALUE=1.4`            |   -               |**`VALUE=1.6`**  |
|  3 |   -              |  `VALUE=1.7`                    |   -                    |  `VALUE=1.5` |  `VALUE=1.4`            |   -               |**`VALUE=1.7`**  |
|  4 |   -              |   -                             |   -                    |  `VALUE=1.5` |  `VALUE=1.4`            |  `VALUE=1.3`      |**`VALUE=1.5`**  |
|  5 |`--env VALUE=1.8` |   -                             |   -                    |  `VALUE=1.5` |  `VALUE=1.4`            |  `VALUE=1.3`      |**`VALUE=1.8`**  |
|  6 |`--env VALUE`     |   -                             |   -                    |  `VALUE=1.5` |  `VALUE=1.4`            |  `VALUE=1.3`      |**`VALUE=1.4`**  |
|  7 |`--env VALUE`     |   -                             |   -                    |  `VALUE=1.5` |   -                     |  `VALUE=1.3`      |**`VALUE=1.3`**  |
|  8 |   -              |   -                             |   `VALUE`              |  `VALUE=1.5` |  `VALUE=1.4`            |  `VALUE=1.3`      |**`VALUE=1.4`**  |
|  9 |   -              |   -                             |   `VALUE`              |  `VALUE=1.5` |   -                     |  `VALUE=1.3`      |**`VALUE=1.3`**  |
| 10 |   -              |  `VALUE`                        |   -                    |  `VALUE=1.5` |  `VALUE=1.4`            |  `VALUE=1.3`      |**`VALUE=1.4`**  |
| 11 |   -              |  `VALUE`                        |   -                    |  `VALUE=1.5` |  -                      |  `VALUE=1.3`      |**`VALUE=1.3`**  |
| 12 |`--env VALUE`     |  `VALUE=1.7`                    |   -                    |  `VALUE=1.5` |  `VALUE=1.4`            |  `VALUE=1.3`      |**`VALUE=1.4`**  |
| 13 |`--env VALUE=1.8` |  `VALUE=1.7`                    |   -                    |  `VALUE=1.5` |  `VALUE=1.4`            |  `VALUE=1.3`      |**`VALUE=1.8`**  |
| 14 |`--env VALUE=1.8` |   -                             |  `VALUE=1.6`           |  `VALUE=1.5` |  `VALUE=1.4`            |  `VALUE=1.3`      |**`VALUE=1.8`**  |
| 15 |`--env VALUE=1.8` |  `VALUE=1.7`                    |  `VALUE=1.6`           |  `VALUE=1.5` |  `VALUE=1.4`            |  `VALUE=1.3`      |**`VALUE=1.8`**  |

### 우선순위 결과 이해하기

결과 1: 로컬 환경이 우선하지만 Compose 파일이 이를 컨테이너 안에 복제하도록 설정되어 있지 않으므로 변수가 설정되지 않습니다.

결과 2: Compose 파일의 `env_file` 속성이 `VALUE`에 명시적인 값을 정의하므로 컨테이너 환경이 그에 따라 설정됩니다.

결과 3: Compose 파일의 `environment` 속성이 `VALUE`에 명시적인 값을 정의하므로 컨테이너 환경이 그에 따라 설정됩니다.

결과 4: 이미지의 `ENV` 지시어가 `VALUE` 변수를 선언하고, Compose 파일이 이 값을 재정의하도록 설정되어 있지 않으므로 이 변수는 이미지가 정의합니다.

결과 5: `docker compose run` 명령에 명시적인 값과 함께 `--env` 플래그가 설정되어 있어 이미지가 설정한 값을 재정의합니다.

결과 6: `docker compose run` 명령에 환경의 값을 복제하도록 `--env` 플래그가 설정되어 있습니다. 호스트 OS 값이 우선하며 컨테이너의 환경에 복제됩니다.

결과 7: `docker compose run` 명령에 환경의 값을 복제하도록 `--env` 플래그가 설정되어 있습니다. 컨테이너의 환경을 정의하는 데 `.env` 파일의 값이 선택됩니다.

결과 8: Compose 파일의 `env_file` 속성이 로컬 환경의 `VALUE`를 복제하도록 설정되어 있습니다. 호스트 OS 값이 우선하며 컨테이너의 환경에 복제됩니다.

결과 9: Compose 파일의 `env_file` 속성이 로컬 환경의 `VALUE`를 복제하도록 설정되어 있습니다. 컨테이너의 환경을 정의하는 데 `.env` 파일의 값이 선택됩니다.

결과 10: Compose 파일의 `environment` 속성이 로컬 환경의 `VALUE`를 복제하도록 설정되어 있습니다. 호스트 OS 값이 우선하며 컨테이너의 환경에 복제됩니다.

결과 11: Compose 파일의 `environment` 속성이 로컬 환경의 `VALUE`를 복제하도록 설정되어 있습니다. 컨테이너의 환경을 정의하는 데 `.env` 파일의 값이 선택됩니다.

결과 12: `--env` 플래그는 `environment`와 `env_file` 속성보다 우선순위가 높으며 로컬 환경의 `VALUE`를 복제하도록 설정되어 있습니다. 호스트 OS 값이 우선하며 컨테이너의 환경에 복제됩니다.

결과 13~15: `--env` 플래그는 `environment`와 `env_file` 속성보다 우선순위가 높으므로 값을 설정합니다.

## 다음 단계

- [Compose에서 환경 변수 설정하기](set-environment-variables.md)
- [Compose 파일에서 변수 보간 사용하기](variable-interpolation.md)
