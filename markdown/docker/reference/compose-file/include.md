<!-- 원문: https://docs.docker.com/reference/compose-file/include/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# include로 Compose 파일 모듈화하기

다른 Compose 파일을 포함해 Docker Compose 구성을 재사용하고 모듈화할 수 있습니다. 다음과 같은 경우에 유용합니다.

- 다른 Compose 파일을 재사용하려는 경우
- 애플리케이션 모델의 일부를 별도의 Compose 파일로 분리해 따로 관리하거나 다른 사람과 공유해야 하는 경우
- 팀이 더 큰 배포 안에서 자신의 하위 도메인을 위해 선언해야 하는 제한된 양의 자원에 대해 필요한 만큼의 복잡성만 가진 Compose 파일을 유지 관리해야 하는 경우

`include` 최상위 섹션은 다른 Compose 애플리케이션이나 하위 도메인에 대한 의존성을 정의하는 데 사용됩니다. `include` 섹션에 나열된 각 경로는 상대 경로를 해석하기 위해 자체 프로젝트 디렉터리를 가진 개별 Compose 애플리케이션 모델로 로드됩니다.

포함된 Compose 애플리케이션이 로드되면 모든 자원 정의가 현재 Compose 애플리케이션 모델로 복사됩니다. 자원 이름이 충돌하면 Compose는 경고를 표시하고 병합을 시도하지 않습니다. 이를 적용하기 위해 `include`는 Compose 애플리케이션 모델을 정의하도록 선택한 Compose 파일을 파싱하고 병합한 뒤에 평가되므로 Compose 파일 간의 충돌이 감지됩니다.

`include`는 재귀적으로 적용되므로, 자체 `include` 섹션을 선언한 Compose 파일을 포함하면 그 파일들도 포함됩니다.

포함된 Compose 파일에서 가져온 볼륨, 네트워크, 그 밖의 자원은 현재 Compose 애플리케이션에서 서비스 간 참조에 사용할 수 있습니다. 예를 들면 다음과 같습니다.

```yaml
include:
  - my-compose-include.yaml  #with serviceB declared
services:
  serviceA:
    build: .
    depends_on:
      - serviceB #use serviceB directly as if it was declared in this Compose file
```

Compose는 `include`에서 보간된 변수의 사용도 지원합니다. [필수 변수를 지정](interpolation.md)하는 것이 좋습니다. 예를 들면 다음과 같습니다.

```text
include:
  -${INCLUDE_PATH:?FOO}/compose.yaml
```

## 짧은 문법

짧은 문법은 다른 Compose 파일의 경로만 정의합니다. 파일은 상위 폴더를 프로젝트 디렉터리로 사용해 로드되며, 보간으로 변수의 기본값을 정의하는 선택적 `.env` 파일이 함께 로드됩니다. 로컬 프로젝트의 환경은 이 값을 재정의할 수 있습니다.

```yaml
include:
  - ../commons/compose.yaml
  - ../another_domain/compose.yaml

services:
  webapp:
    depends_on:
      - included-service # defined by another_domain
```

앞의 예에서 `../commons/compose.yaml`과 `../another_domain/compose.yaml`은 모두 개별 Compose 프로젝트로 로드됩니다. `include`가 참조하는 Compose 파일의 상대 경로는 로컬 프로젝트의 디렉터리가 아니라 자체 Compose 파일 경로를 기준으로 해석됩니다. 변수는 같은 폴더에 있는 선택적 `.env` 파일에 설정된 값으로 보간되며 로컬 프로젝트의 환경으로 재정의됩니다.

## 긴 문법

긴 문법은 하위 프로젝트 파싱을 더 세밀하게 제어할 수 있게 합니다.

```yaml
include:
   - path: ../commons/compose.yaml
     project_directory: ..
     env_file: ../another/.env
```

### `path`

`path`는 필수이며, 파싱해 로컬 Compose 모델에 포함할 Compose 파일의 위치를 정의합니다.

`path`는 다음과 같이 설정할 수 있습니다.

- 문자열: 단일 Compose 파일을 사용하는 경우
- 문자열 목록: 로컬 애플리케이션의 Compose 모델을 정의하기 위해 여러 Compose 파일을 [병합](merge.md)해야 하는 경우

```yaml
include:
   - path:
       - ../commons/compose.yaml
       - ./commons-override.yaml
```

### `project_directory`

`project_directory`는 Compose 파일에 설정된 상대 경로를 해석하기 위한 기준 경로를 정의합니다. 기본값은 포함된 Compose 파일의 디렉터리입니다.

### `env_file`

`env_file`은 파싱하는 Compose 파일에서 변수를 보간할 때 기본값을 정의하는 데 사용할 환경 파일을 정의합니다. 기본값은 파싱하는 Compose 파일의 `project_directory`에 있는 `.env` 파일입니다.

`env_file`은 문자열로 설정하거나, 프로젝트 환경을 정의하기 위해 여러 환경 파일을 병합해야 하는 경우 문자열 목록으로 설정할 수 있습니다.

```yaml
include:
   - path: ../another/compose.yaml
     env_file:
       - ../another/.env
       - ../another/dev.env
```

로컬 프로젝트의 환경은 Compose 파일이 설정한 값보다 우선하므로, 로컬 프로젝트는 사용자 지정을 위해 값을 재정의할 수 있습니다.

## 추가 자료

`include` 사용에 대한 자세한 내용은 [여러 Compose 파일 사용하기](../../compose/how-tos/multiple-compose-files/index.md)를 참고하세요.
