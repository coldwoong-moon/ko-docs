<!-- 원문: https://docs.docker.com/engine/logging/drivers/splunk/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Splunk 로깅 드라이버

`splunk` 로깅 드라이버는 컨테이너 로그를 Splunk Enterprise와 Splunk Cloud의 [HTTP Event Collector](https://dev.splunk.com/enterprise/docs/devtools/httpeventcollector/)로 보냅니다.

## 사용법

`splunk` 드라이버를 기본으로 사용하거나 컨테이너별로 사용하도록 Docker 로깅을 구성할 수 있습니다.

`splunk` 드라이버를 기본 로깅 드라이버로 사용하려면 `daemon.json` 구성 파일에서 `log-driver`와 `log-opts` 키를 적절한 값으로 설정하고 Docker를 다시 시작합니다. 예는 다음과 같습니다.

```json
{
  "log-driver": "splunk",
  "log-opts": {
    "splunk-token": "",
    "splunk-url": "",
    ...
  }
}
```

`daemon.json`을 사용한 Docker 구성에 대한 자세한 내용은 [daemon.json](https://docs.docker.com/reference/cli/dockerd/#daemon-configuration-file)을 참고하세요.

!!! note "Note"

    Docker Desktop을 사용한다면 Docker Desktop Dashboard에서 데몬 구성을 편집합니다. **Settings**를 열고 **Docker Engine**을 선택합니다. 자세한 내용은 [Docker Engine 설정](https://docs.docker.com/desktop/settings-and-maintenance/settings/#docker-engine)을 참고하세요.

!!! note "Note"

    `daemon.json` 구성 파일의 `log-opts` 구성 옵션은 문자열로 제공해야 합니다. 따라서 부울 값과 숫자 값(예: `splunk-gzip`이나 `splunk-gzip-level`의 값)은 따옴표(`"`)로 감싸야 합니다.

특정 컨테이너에 `splunk` 드라이버를 사용하려면 `docker run`에 명령줄 플래그 `--log-driver`와 `log-opt`를 사용합니다.

```console
$ docker run --log-driver=splunk --log-opt splunk-token=VALUE --log-opt splunk-url=VALUE ...
```

## Splunk 옵션

다음 속성으로 Splunk 로깅 드라이버를 구성할 수 있습니다.

- Docker 환경 전체에서 `splunk` 드라이버를 구성하려면 `daemon.json`에 `"log-opts": {"NAME": "VALUE", ...}` 키를 편집합니다.
- 개별 컨테이너의 `splunk` 드라이버를 구성하려면 `docker run`에 `--log-opt NAME=VALUE ...` 플래그를 사용합니다.

| 옵션                        | 필수 여부 | 설명 |
| :-------------------------- | :------- | :--- |
| `splunk-token`              | 필수     | Splunk HTTP Event Collector 토큰입니다. |
| `splunk-url`                | 필수     | Splunk Enterprise, 셀프 서비스 Splunk Cloud 인스턴스, 또는 Splunk Cloud 관리형 클러스터의 경로(HTTP Event Collector가 사용하는 포트와 스킴 포함)입니다. `https://your_splunk_instance:8088`, `https://input-prd-p-XXXXXXX.cloud.splunk.com:8088`, `https://http-inputs-XXXXXXXX.splunkcloud.com` 형식 중 하나입니다. |
| `splunk-source`             | 선택     | 이벤트 소스입니다. |
| `splunk-sourcetype`         | 선택     | 이벤트 소스 유형입니다. |
| `splunk-index`              | 선택     | 이벤트 인덱스입니다. |
| `splunk-capath`             | 선택     | 루트 인증서의 경로입니다. |
| `splunk-caname`             | 선택     | 서버 인증서의 유효성을 검사하는 데 사용할 이름입니다. 기본적으로 `splunk-url`의 호스트 이름을 사용합니다. |
| `splunk-insecureskipverify` | 선택     | 서버 인증서 유효성 검사를 무시합니다. |
| `splunk-format`             | 선택     | 메시지 형식입니다. `inline`, `json`, `raw` 중 하나일 수 있습니다. 기본값은 `inline`입니다. |
| `splunk-verify-connection`  | 선택     | 시작할 때 Docker가 Splunk 서버에 연결할 수 있는지 확인합니다. 기본값은 true입니다. |
| `splunk-gzip`               | 선택     | Splunk Enterprise나 Splunk Cloud 인스턴스로 이벤트를 보낼 때 gzip 압축을 활성화하거나 비활성화합니다. 기본값은 false입니다. |
| `splunk-gzip-level`         | 선택     | gzip의 압축 수준을 설정합니다. 유효한 값은 -1(기본값), 0(압축 없음), 1(가장 빠른 속도) ... 9(가장 높은 압축률)입니다. 기본값은 [DefaultCompression](https://golang.org/pkg/compress/gzip/#DefaultCompression)입니다. |
| `tag`                       | 선택     | 메시지의 태그를 지정하며, 일부 마크업을 해석합니다. 기본값은 `{{.ID}}`(컨테이너 ID의 12자)입니다. 로그 태그 형식을 사용자 지정하는 방법은 [로그 태그 옵션 문서](../log_tags.md)를 참고하세요. |
| `labels`                    | 선택     | 레이블 키의 쉼표로 구분된 목록입니다. 컨테이너에 이 레이블이 지정되어 있으면 메시지에 포함됩니다. |
| `labels-regex`              | 선택     | `labels`와 비슷하고 호환됩니다. 로깅 관련 레이블과 일치시킬 정규 표현식입니다. 고급 [로그 태그 옵션](../log_tags.md)에 사용됩니다. |
| `env`                       | 선택     | 환경 변수 키의 쉼표로 구분된 목록입니다. 컨테이너에 이 변수가 지정되어 있으면 메시지에 포함됩니다. |
| `env-regex`                 | 선택     | `env`와 비슷하고 호환됩니다. 로깅 관련 환경 변수와 일치시킬 정규 표현식입니다. 고급 [로그 태그 옵션](../log_tags.md)에 사용됩니다. |

`label` 키와 `env` 키가 충돌하면 `env`의 값이 우선합니다. 두 옵션 모두 로깅 메시지의 속성에 추가 필드를 더합니다.

아래는 Splunk Enterprise 인스턴스에 지정한 로깅 옵션의 예입니다. 이 인스턴스는 Docker 데몬이 실행되는 같은 머신에 로컬로 설치되어 있습니다.

루트 인증서의 경로와 Common Name은 HTTPS 스킴을 사용해 지정합니다. 이는 검증에 사용됩니다. `SplunkServerDefaultCert`는 Splunk 인증서가 자동으로 생성합니다.

```console
$ docker run \
    --log-driver=splunk \
    --log-opt splunk-token=176FCEBF-4CF5-4EDF-91BC-703796522D20 \
    --log-opt splunk-url=https://splunkhost:8088 \
    --log-opt splunk-capath=/path/to/cert/cacert.pem \
    --log-opt splunk-caname=SplunkServerDefaultCert \
    --log-opt tag="{{.Name}}/{{.FullID}}" \
    --log-opt labels=location \
    --log-opt env=TEST \
    --env "TEST=false" \
    --label location=west \
    your/application
```

Splunk Cloud에서 호스팅되는 Splunk 인스턴스의 `splunk-url`은 `https://http-inputs-XXXXXXXX.splunkcloud.com`과 같은 형식이며 포트 지정자를 포함하지 않습니다.

### 메시지 형식

로깅 드라이버의 메시지 형식에는 `inline`(기본값), `json`, `raw`의 세 가지가 있습니다.

=== "Inline"

    기본 형식은 `inline`이며, 각 로그 메시지가 문자열로 포함됩니다. 예는 다음과 같습니다.

    ```json
    {
      "attrs": {
        "env1": "val1",
        "label1": "label1"
      },
      "tag": "MyImage/MyContainer",
      "source": "stdout",
      "line": "my message"
    }
    ```

    ```json
    {
      "attrs": {
        "env1": "val1",
        "label1": "label1"
      },
      "tag": "MyImage/MyContainer",
      "source": "stdout",
      "line": "{\"foo\": \"bar\"}"
    }
    ```

=== "JSON"

    메시지를 `json` 객체 형식으로 만들려면 `--log-opt splunk-format=json`을 설정합니다. 드라이버는 모든 줄을 JSON 객체로 구문 분석하고 포함된 객체로 보내려고 시도합니다. 메시지를 구문 분석할 수 없으면 `inline`으로 보냅니다. 예는 다음과 같습니다.

    ```json
    {
      "attrs": {
        "env1": "val1",
        "label1": "label1"
      },
      "tag": "MyImage/MyContainer",
      "source": "stdout",
      "line": "my message"
    }
    ```

    ```json
    {
      "attrs": {
        "env1": "val1",
        "label1": "label1"
      },
      "tag": "MyImage/MyContainer",
      "source": "stdout",
      "line": {
        "foo": "bar"
      }
    }
    ```

=== "Raw"

    메시지를 `raw` 형식으로 만들려면 `--log-opt splunk-format=raw`를 설정합니다. 속성(환경 변수와 레이블)과 태그가 메시지 앞에 접두사로 붙습니다. 예는 다음과 같습니다.

    ```console
    MyImage/MyContainer env1=val1 label1=label1 my message
    MyImage/MyContainer env1=val1 label1=label1 {"foo": "bar"}
    ```

## 고급 옵션

Splunk 로깅 드라이버는 Docker 데몬에 환경 변수를 설정해 몇 가지 고급 옵션을 구성할 수 있게 합니다.

| 환경 변수 이름                                   | 기본값        | 설명 |
| :----------------------------------------------- | :------------ | :--- |
| `SPLUNK_LOGGING_DRIVER_POST_MESSAGES_FREQUENCY`  | `5s`          | 배치로 묶을 메시지를 더 기다리는 시간입니다. |
| `SPLUNK_LOGGING_DRIVER_POST_MESSAGES_BATCH_SIZE` | `1000`        | 한 배치로 보내기 전에 쌓여야 하는 메시지 수입니다. |
| `SPLUNK_LOGGING_DRIVER_BUFFER_MAX`               | `10 * 1000`   | 재시도를 위해 버퍼에 보관하는 최대 메시지 수입니다. |
| `SPLUNK_LOGGING_DRIVER_CHANNEL_SIZE`             | `4 * 1000`    | 메시지를 배치로 묶는 백그라운드 로거 워커로 보내는 데 사용하는 채널에 있을 수 있는 대기 중인 메시지의 최대 수입니다. |
