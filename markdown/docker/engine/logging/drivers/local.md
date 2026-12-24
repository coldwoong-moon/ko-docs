<!-- 원문: https://docs.docker.com/engine/logging/drivers/local/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 로컬 파일 로깅 드라이버

`local` 로깅 드라이버는 컨테이너의 stdout/stderr 출력을 캡처해 성능과 디스크 사용에 최적화된 내부 스토리지에 씁니다.

기본적으로 `local` 드라이버는 컨테이너당 100MB의 로그 메시지를 보존하고 자동 압축을 사용해 디스크에서 차지하는 크기를 줄입니다. 기본값 100MB는 각 파일의 기본 크기 20M과 이런 파일의 기본 개수 5(로그 순환을 고려한 값)를 기반으로 합니다.

!!! warning "Warning"

    `local` 로깅 드라이버는 파일 기반 스토리지를 사용합니다. 이 파일은 Docker 데몬만 접근하도록 설계되었습니다. 외부 도구로 이 파일과 상호 작용하면 Docker의 로깅 시스템을 방해해 예기치 않은 동작이 발생할 수 있으므로 피해야 합니다.

## 사용법

`local` 드라이버를 기본 로깅 드라이버로 사용하려면 `daemon.json` 파일에서 `log-driver`와 `log-opt` 키를 적절한 값으로 설정합니다. `daemon.json`을 사용해 Docker를 구성하는 방법에 대한 자세한 내용은 [daemon.json](https://docs.docker.com/reference/cli/dockerd/#daemon-configuration-file)을 참고하세요.

!!! note "Note"

    Docker Desktop을 사용한다면 Docker Desktop Dashboard에서 데몬 구성을 편집합니다. **Settings**를 열고 **Docker Engine**을 선택합니다. 자세한 내용은 [Docker Engine 설정](https://docs.docker.com/desktop/settings-and-maintenance/settings/#docker-engine)을 참고하세요.

다음 예는 로그 드라이버를 `local`로 설정하고 `max-size` 옵션을 설정합니다.

```json
{
  "log-driver": "local",
  "log-opts": {
    "max-size": "10m"
  }
}
```

새로 만드는 컨테이너에 변경 사항을 적용하려면 Docker를 다시 시작합니다. 기존 컨테이너는 새 로깅 구성을 자동으로 사용하지 않습니다.

`docker container create`나 `docker run`에 `--log-driver` 플래그를 사용해 특정 컨테이너의 로깅 드라이버를 설정할 수 있습니다.

```console
$ docker run \
      --log-driver local --log-opt max-size=10m \
      alpine echo hello world
```

`local`은 bash 예약 키워드이므로 스크립트에서는 따옴표로 묶어야 할 수 있다는 점에 유의하세요.

### 옵션

`local` 로깅 드라이버는 다음 로깅 옵션을 지원합니다.

| 옵션       | 설명 | 값 예                      |
| :--------- | :--- | :------------------------- |
| `max-size` | 로그가 순환되기 전의 최대 크기입니다. 양의 정수에 단위 수정자(`k`, `m`, `g`, 대소문자 구분 안 함)를 더한 값입니다. 기본값은 20m입니다. | `--log-opt max-size=10m`   |
| `max-file` | 존재할 수 있는 로그 파일의 최대 개수입니다. 로그를 순환해 초과 파일이 생기면 가장 오래된 파일을 제거합니다. 양의 정수입니다. 기본값은 5입니다. | `--log-opt max-file=3`     |
| `compress` | 순환된 로그 파일의 압축을 켜거나 끕니다. 기본적으로 활성화됩니다. | `--log-opt compress=false` |

### 예

이 예는 각각 10메가바이트 이하인 로그 파일을 최대 3개까지 가질 수 있는 `alpine` 컨테이너를 시작합니다.

```console
$ docker run -it --log-driver local --log-opt max-size=10m --log-opt max-file=3 alpine ash
```
