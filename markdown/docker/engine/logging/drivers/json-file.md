<!-- 원문: https://docs.docker.com/engine/logging/drivers/json-file/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# JSON 파일 로깅 드라이버

기본적으로 Docker는 모든 컨테이너의 표준 출력(과 표준 오류)을 캡처해 JSON 형식을 사용하는 파일에 씁니다. JSON 형식은 각 줄에 출처(`stdout` 또는 `stderr`)와 타임스탬프를 덧붙입니다. 각 로그 파일에는 하나의 컨테이너에 대한 정보만 들어 있습니다.

```json
{
  "log": "Log line is here\n",
  "stream": "stdout",
  "time": "2019-01-01T11:11:11.111111111Z"
}
```

!!! warning "Warning"

    `json-file` 로깅 드라이버는 파일 기반 스토리지를 사용합니다. 이 파일은 Docker 데몬만 접근하도록 설계되었습니다. 외부 도구로 이 파일과 상호 작용하면 Docker의 로깅 시스템을 방해해 예기치 않은 동작이 발생할 수 있으므로 피해야 합니다.

## 사용법

`json-file` 드라이버를 기본 로깅 드라이버로 사용하려면 `daemon.json` 파일에서 `log-driver`와 `log-opts` 키를 적절한 값으로 설정합니다. `daemon.json`을 사용해 Docker를 구성하는 방법에 대한 자세한 내용은 [daemon.json](https://docs.docker.com/reference/cli/dockerd/#daemon-configuration-file)을 참고하세요.

!!! note "Note"

    Docker Desktop을 사용한다면 Docker Desktop Dashboard에서 데몬 구성을 편집합니다. **Settings**를 열고 **Docker Engine**을 선택합니다. 자세한 내용은 [Docker Engine 설정](https://docs.docker.com/desktop/settings-and-maintenance/settings/#docker-engine)을 참고하세요.

다음 예는 로그 드라이버를 `json-file`로 설정하고 자동 로그 순환을 활성화하기 위해 `max-size`와 `max-file` 옵션을 설정합니다.

```json
{
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "10m",
    "max-file": "3"
  }
}
```

!!! note "Note"

    `daemon.json` 구성 파일의 `log-opts` 구성 옵션은 문자열로 제공해야 합니다. 따라서 불리언과 숫자 값(위 예의 `max-file` 값 등)은 따옴표(`"`)로 묶어야 합니다.

새로 만드는 컨테이너에 변경 사항을 적용하려면 Docker를 다시 시작합니다. 기존 컨테이너는 새 로깅 구성을 자동으로 사용하지 않습니다.

`docker container create`나 `docker run`에 `--log-driver` 플래그를 사용해 특정 컨테이너의 로깅 드라이버를 설정할 수 있습니다.

```console
$ docker run \
      --log-driver json-file --log-opt max-size=10m \
      alpine echo hello world
```

### 옵션

`json-file` 로깅 드라이버는 다음 로깅 옵션을 지원합니다.

| 옵션           | 설명 | 값 예                                              |
| :------------- | :--- | :------------------------------------------------- |
| `max-size`     | 로그가 순환되기 전의 최대 크기입니다. 양의 정수에 단위 수정자(`k`, `m`, `g`, 대소문자 구분 안 함)를 더한 값입니다. 기본값은 -1(무제한)입니다. | `--log-opt max-size=10m`                           |
| `max-file`     | 존재할 수 있는 로그 파일의 최대 개수입니다. 로그를 순환해 초과 파일이 생기면 가장 오래된 파일을 제거합니다. **`max-size`도 설정된 경우에만 효과가 있습니다.** 양의 정수입니다. 기본값은 1입니다. | `--log-opt max-file=3`                             |
| `labels`       | Docker 데몬을 시작할 때 적용됩니다. 이 데몬이 허용하는 로깅 관련 레이블의 쉼표로 구분된 목록입니다. 고급 [로그 태그 옵션](../log_tags.md)에 사용됩니다. | `--log-opt labels=production_status,geo`           |
| `labels-regex` | `labels`와 비슷하고 호환됩니다. 로깅 관련 레이블과 일치시킬 정규 표현식입니다. 고급 [로그 태그 옵션](../log_tags.md)에 사용됩니다. | `--log-opt labels-regex=^(production_status\|geo)` |
| `env`          | Docker 데몬을 시작할 때 적용됩니다. 이 데몬이 허용하는 로깅 관련 환경 변수의 쉼표로 구분된 목록입니다. 고급 [로그 태그 옵션](../log_tags.md)에 사용됩니다. | `--log-opt env=os,customer`                        |
| `env-regex`    | `env`와 비슷하고 호환됩니다. 로깅 관련 환경 변수와 일치시킬 정규 표현식입니다. 고급 [로그 태그 옵션](../log_tags.md)에 사용됩니다. | `--log-opt env-regex=^(os\|customer)`              |
| `compress`     | 순환된 로그의 압축을 켜거나 끕니다. 기본값은 `false`(압축 안 함)입니다. | `--log-opt compress=true`                          |

### 예

이 예는 각각 10메가바이트 이하인 로그 파일을 최대 3개까지 가질 수 있는 `alpine` 컨테이너를 시작합니다.

```console
$ docker run -it --log-opt max-size=10m --log-opt max-file=3 alpine ash
```
