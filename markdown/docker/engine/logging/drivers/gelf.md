<!-- 원문: https://docs.docker.com/engine/logging/drivers/gelf/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Graylog Extended Format 로깅 드라이버

`gelf` 로깅 드라이버는 [Graylog](https://www.graylog.org/), [Logstash](https://www.elastic.co/products/logstash), [Fluentd](https://www.fluentd.org) 같은 여러 도구가 이해하는 편리한 형식입니다. 많은 도구가 이 형식을 사용합니다.

GELF에서 모든 로그 메시지는 다음 필드가 있는 딕셔너리입니다.

- 버전
- 호스트(처음에 메시지를 보낸 호스트)
- 타임스탬프
- 메시지의 짧은 버전과 긴 버전
- 직접 구성하는 사용자 지정 필드

## 사용법

`gelf` 드라이버를 기본 로깅 드라이버로 사용하려면 `daemon.json` 파일에서 `log-driver`와 `log-opt` 키를 적절한 값으로 설정합니다. `daemon.json`을 사용한 Docker 구성에 대한 자세한 내용은 [daemon.json](https://docs.docker.com/reference/cli/dockerd/#daemon-configuration-file)을 참고하세요.

!!! note "Note"

    Docker Desktop을 사용한다면 Docker Desktop Dashboard에서 데몬 구성을 편집합니다. **Settings**를 열고 **Docker Engine**을 선택합니다. 자세한 내용은 [Docker Engine 설정](https://docs.docker.com/desktop/settings-and-maintenance/settings/#docker-engine)을 참고하세요.

다음 예는 로그 드라이버를 `gelf`로 설정하고 `gelf-address` 옵션을 설정합니다.

```json
{
  "log-driver": "gelf",
  "log-opts": {
    "gelf-address": "udp://1.2.3.4:12201"
  }
}
```

변경 사항을 적용하려면 Docker를 다시 시작합니다.

!!! note "Note"

    `daemon.json` 구성 파일의 `log-opts` 구성 옵션은 문자열로 제공해야 합니다. 따라서 부울 값과 숫자 값(예: `gelf-tcp-max-reconnect`의 값)은 따옴표(`"`)로 감싸야 합니다.

`docker container create`나 `docker run`을 사용할 때 `--log-driver` 플래그를 설정해 특정 컨테이너의 로깅 드라이버를 설정할 수 있습니다.

```console
$ docker run \
      --log-driver gelf --log-opt gelf-address=udp://1.2.3.4:12201 \
      alpine echo hello world
```

### GELF 옵션

`gelf` 로깅 드라이버는 다음 옵션을 지원합니다.

| 옵션                       | 필수 여부 | 설명 | 예시 값 |
| :------------------------- | :------- | :--- | :------ |
| `gelf-address`             | 필수     | GELF 서버의 주소입니다. 지원되는 URI 지정자는 `tcp`와 `udp`뿐이며 포트를 지정해야 합니다. | `--log-opt gelf-address=udp://192.168.0.42:12201` |
| `gelf-compression-type`    | 선택     | `UDP Only` GELF 드라이버가 각 로그 메시지를 압축하는 데 사용하는 압축 유형입니다. 허용되는 값은 `gzip`, `zlib`, `none`입니다. 기본값은 `gzip`입니다. 압축을 활성화하면 CPU를 과도하게 사용하게 되므로 `none`으로 설정하는 것을 적극 권장합니다. | `--log-opt gelf-compression-type=gzip` |
| `gelf-compression-level`   | 선택     | `UDP Only` `gelf-compression-type`이 `gzip` 또는 `zlib`일 때의 압축 수준입니다. `-1`에서 `9`(BestCompression) 범위의 정수입니다. 기본값은 1(BestSpeed)입니다. 수준이 높을수록 속도는 느려지고 압축률은 높아집니다. `-1`이나 `0`은 압축을 비활성화합니다. | `--log-opt gelf-compression-level=2` |
| `gelf-tcp-max-reconnect`   | 선택     | `TCP Only` 연결이 끊겼을 때 재연결을 시도하는 최대 횟수입니다. 양의 정수입니다. 기본값은 3입니다. | `--log-opt gelf-tcp-max-reconnect=3` |
| `gelf-tcp-reconnect-delay` | 선택     | `TCP Only` 재연결 시도 사이에 기다리는 시간(초)입니다. 양의 정수입니다. 기본값은 1입니다. | `--log-opt gelf-tcp-reconnect-delay=1` |
| `tag`                      | 선택     | `gelf` 메시지의 `APP-NAME`에 추가되는 문자열입니다. 기본적으로 Docker는 컨테이너 ID의 처음 12자를 사용해 로그 메시지에 태그를 지정합니다. 로그 태그 형식을 사용자 지정하는 방법은 [로그 태그 옵션 문서](../log_tags.md)를 참고하세요. | `--log-opt tag=mailer` |
| `labels`                   | 선택     | Docker 데몬을 시작할 때 적용됩니다. 이 데몬이 허용하는 로깅 관련 레이블의 쉼표로 구분된 목록입니다. 밑줄(`_`)을 접두사로 붙인 추가 키를 `extra` 필드에 더합니다. 고급 [로그 태그 옵션](../log_tags.md)에 사용됩니다. | `--log-opt labels=production_status,geo` |
| `labels-regex`             | 선택     | `labels`와 비슷하고 호환됩니다. 로깅 관련 레이블과 일치시킬 정규 표현식입니다. 고급 [로그 태그 옵션](../log_tags.md)에 사용됩니다. | `--log-opt labels-regex=^(production_status\|geo)` |
| `env`                      | 선택     | Docker 데몬을 시작할 때 적용됩니다. 이 데몬이 허용하는 로깅 관련 환경 변수의 쉼표로 구분된 목록입니다. 밑줄(`_`)을 접두사로 붙인 추가 키를 `extra` 필드에 더합니다. 고급 [로그 태그 옵션](../log_tags.md)에 사용됩니다. | `--log-opt env=os,customer` |
| `env-regex`                | 선택     | `env`와 비슷하고 호환됩니다. 로깅 관련 환경 변수와 일치시킬 정규 표현식입니다. 고급 [로그 태그 옵션](../log_tags.md)에 사용됩니다. | `--log-opt env-regex=^(os\|customer)` |

!!! note "Note"

    `gelf` 드라이버는 TCP 연결에서 TLS를 지원하지 않습니다. TLS로 보호된 입력으로 보낸 메시지는 아무 알림 없이 실패할 수 있습니다.

### 예

이 예는 컨테이너가 `192.168.0.42`의 `12201`번 포트에서 실행되는 GELF 서버를 사용하도록 구성합니다.

```console
$ docker run -dit \
    --log-driver=gelf \
    --log-opt gelf-address=udp://192.168.0.42:12201 \
    alpine sh
```
