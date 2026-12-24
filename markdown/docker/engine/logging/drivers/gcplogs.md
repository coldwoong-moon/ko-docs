<!-- 원문: https://docs.docker.com/engine/logging/drivers/gcplogs/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Google Cloud Logging 드라이버

Google Cloud Logging 드라이버는 컨테이너 로그를 [Google Cloud Logging](https://cloud.google.com/logging/docs/)으로 보냅니다.

## 사용법

`gcplogs` 드라이버를 기본 로깅 드라이버로 사용하려면 `daemon.json` 파일에서 `log-driver`와 `log-opt` 키를 적절한 값으로 설정합니다. `daemon.json`을 사용한 Docker 구성에 대한 자세한 내용은 [daemon.json](https://docs.docker.com/reference/cli/dockerd/#daemon-configuration-file)을 참고하세요.

!!! note "Note"

    Docker Desktop을 사용한다면 Docker Desktop Dashboard에서 데몬 구성을 편집합니다. **Settings**를 열고 **Docker Engine**을 선택합니다. 자세한 내용은 [Docker Engine 설정](https://docs.docker.com/desktop/settings-and-maintenance/settings/#docker-engine)을 참고하세요.

다음 예는 로그 드라이버를 `gcplogs`로 설정하고 `gcp-meta-name` 옵션을 설정합니다.

```json
{
  "log-driver": "gcplogs",
  "log-opts": {
    "gcp-meta-name": "example-instance-12345"
  }
}
```

변경 사항을 적용하려면 Docker를 다시 시작합니다.

`docker run`에 `--log-driver` 옵션을 사용해 특정 컨테이너의 로깅 드라이버를 설정할 수 있습니다.

```console
$ docker run --log-driver=gcplogs ...
```

Docker가 Google Cloud 프로젝트에서 실행 중임을 감지하면 [인스턴스 메타데이터 서비스](https://cloud.google.com/compute/docs/metadata)에서 구성을 발견합니다. 그렇지 않으면 사용자가 `--gcp-project` 로그 옵션을 사용해 로그를 기록할 프로젝트를 지정해야 하며, Docker는 [Google 애플리케이션 기본 자격 증명](https://developers.google.com/identity/protocols/application-default-credentials)에서 자격 증명을 얻으려고 시도합니다. `--gcp-project` 플래그는 메타데이터 서버에서 발견한 정보보다 우선하므로, Google Cloud 프로젝트에서 실행 중인 Docker 데몬이 `--gcp-project`를 사용해 다른 프로젝트에 로그를 기록하도록 재정의할 수 있습니다.

Docker는 Google Cloud 메타데이터 서버에서 영역, 인스턴스 이름, 인스턴스 ID의 값을 가져옵니다. 메타데이터 서버를 사용할 수 없으면 옵션을 통해 이 값을 제공할 수 있습니다. 옵션 값은 메타데이터 서버의 값을 재정의하지 않습니다.

## gcplogs 옵션

`--log-opt NAME=VALUE` 플래그를 사용해 다음과 같은 추가 Google Cloud Logging 드라이버 옵션을 지정할 수 있습니다.

| 옵션            | 필수 여부 | 설명 |
| :-------------- | :------- | :--- |
| `gcp-project`   | 선택     | 로그를 기록할 Google Cloud 프로젝트입니다. 기본적으로 Google Cloud 메타데이터 서버에서 이 값을 발견합니다. |
| `gcp-log-cmd`   | 선택     | 컨테이너를 시작할 때 사용한 명령을 로그에 기록할지 여부입니다. 기본값은 false입니다. |
| `labels`        | 선택     | 레이블 키의 쉼표로 구분된 목록입니다. 컨테이너에 이 레이블이 지정되어 있으면 메시지에 포함됩니다. |
| `labels-regex`  | 선택     | `labels`와 비슷하고 호환됩니다. 로깅 관련 레이블과 일치시킬 정규 표현식입니다. 고급 [로그 태그 옵션](../log_tags.md)에 사용됩니다. |
| `env`           | 선택     | 환경 변수 키의 쉼표로 구분된 목록입니다. 컨테이너에 이 변수가 지정되어 있으면 메시지에 포함됩니다. |
| `env-regex`     | 선택     | `env`와 비슷하고 호환됩니다. 로깅 관련 환경 변수와 일치시킬 정규 표현식입니다. 고급 [로그 태그 옵션](../log_tags.md)에 사용됩니다. |
| `gcp-meta-zone` | 선택     | 인스턴스의 영역 이름입니다. |
| `gcp-meta-name` | 선택     | 인스턴스 이름입니다. |
| `gcp-meta-id`   | 선택     | 인스턴스 ID입니다. |

`label` 키와 `env` 키가 충돌하면 `env`의 값이 우선합니다. 두 옵션 모두 로깅 메시지의 속성에 추가 필드를 더합니다.

다음은 Google Cloud 메타데이터 서버를 쿼리해 발견한 기본 로깅 대상에 로그를 기록하는 데 필요한 로깅 옵션의 예입니다.

```console
$ docker run \
    --log-driver=gcplogs \
    --log-opt labels=location \
    --log-opt env=TEST \
    --log-opt gcp-log-cmd=true \
    --env "TEST=false" \
    --label location=west \
    your/application
```

이 구성은 드라이버가 레이블 `location`, 환경 변수 `ENV`, 컨테이너를 시작하는 데 사용한 명령을 페이로드에 포함하도록 지시하기도 합니다.

다음 예는 Google Cloud 외부에서 실행할 때의 로깅 옵션을 보여 줍니다. 데몬에 `GOOGLE_APPLICATION_CREDENTIALS` 환경 변수를 설정해야 합니다. 예를 들어 systemd를 통해 다음과 같이 설정합니다.

```ini
[Service]
Environment="GOOGLE_APPLICATION_CREDENTIALS=uQWVCPkMTI34bpssr1HI"
```

```console
$ docker run \
    --log-driver=gcplogs \
    --log-opt gcp-project=test-project \
    --log-opt gcp-meta-zone=west1 \
    --log-opt gcp-meta-name=`hostname` \
    your/application
```
