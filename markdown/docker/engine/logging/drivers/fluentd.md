<!-- 원문: https://docs.docker.com/engine/logging/drivers/fluentd/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Fluentd 로깅 드라이버

`fluentd` 로깅 드라이버는 컨테이너 로그를 구조화된 로그 데이터로 [Fluentd](https://www.fluentd.org) 수집기에 보냅니다. 그러면 사용자는 [Fluentd의 다양한 출력 플러그인](https://www.fluentd.org/plugins)을 사용해 이 로그를 여러 대상에 쓸 수 있습니다.

`fluentd` 로그 드라이버는 로그 메시지 자체 외에도 구조화된 로그 메시지에 다음 메타데이터를 보냅니다.

| 필드             | 설명 |
| :--------------- | :--- |
| `container_id`   | 64자의 전체 컨테이너 ID입니다. |
| `container_name` | 시작된 시점의 컨테이너 이름입니다. `docker rename`을 사용해 컨테이너 이름을 바꾸면 새 이름이 저널 항목에 반영되지 않습니다. |
| `source`         | `stdout` 또는 `stderr` |
| `log`            | 컨테이너 로그 |

## 사용법

일부 옵션은 `--log-opt`를 필요한 만큼 여러 번 지정해 사용할 수 있습니다.

- `fluentd-address`: Fluentd 데몬에 연결할 소켓 주소를 지정합니다. 예를 들면 `fluentdhost:24224`나 `unix:///path/to/fluentd.sock`입니다.
- `tag`: Fluentd 메시지의 태그를 지정합니다. `{{.ID}}`, `{{.FullID}}`, `{{.Name}}` `docker.{{.ID}}` 같은 일부 Go 템플릿 마크업을 지원합니다.

`fluentd` 드라이버를 기본 로깅 드라이버로 사용하려면 `daemon.json` 파일에서 `log-driver`와 `log-opt` 키를 적절한 값으로 설정합니다. `daemon.json`을 사용한 Docker 구성에 대한 자세한 내용은 [daemon.json](https://docs.docker.com/reference/cli/dockerd/#daemon-configuration-file)을 참고하세요.

!!! note "Note"

    Docker Desktop을 사용한다면 Docker Desktop Dashboard에서 데몬 구성을 편집합니다. **Settings**를 열고 **Docker Engine**을 선택합니다. 자세한 내용은 [Docker Engine 설정](https://docs.docker.com/desktop/settings-and-maintenance/settings/#docker-engine)을 참고하세요.

다음 예는 로그 드라이버를 `fluentd`로 설정하고 `fluentd-address` 옵션을 설정합니다.

```json
{
  "log-driver": "fluentd",
  "log-opts": {
    "fluentd-address": "fluentdhost:24224"
  }
}
```

변경 사항을 적용하려면 Docker를 다시 시작합니다.

!!! note "Note"

    `daemon.json` 구성 파일의 `log-opts` 구성 옵션은 문자열로 제공해야 합니다. 따라서 부울 값과 숫자 값(예: `fluentd-async`나 `fluentd-max-retries`의 값)은 따옴표(`"`)로 감싸야 합니다.

특정 컨테이너의 로깅 드라이버를 설정하려면 `docker run`에 `--log-driver` 옵션을 전달합니다.

```console
$ docker run --log-driver=fluentd ...
```

이 로깅 드라이버를 사용하기 전에 Fluentd 데몬을 시작합니다. 로깅 드라이버는 기본적으로 `localhost:24224`를 통해 이 데몬에 연결합니다. 다른 주소에 연결하려면 `fluentd-address` 옵션을 사용합니다.

```console
$ docker run --log-driver=fluentd --log-opt fluentd-address=fluentdhost:24224
```

컨테이너가 Fluentd 데몬에 연결할 수 없으면 `fluentd-async` 옵션을 사용하지 않는 한 컨테이너가 즉시 중지됩니다.

## 옵션

`--log-opt NAME=VALUE` 플래그를 사용해 추가 Fluentd 로깅 드라이버 옵션을 지정할 수 있습니다.

### fluentd-address

기본적으로 로깅 드라이버는 `localhost:24224`에 연결합니다. 다른 주소에 연결하려면 `fluentd-address` 옵션을 제공합니다. `tcp`(기본값)와 `unix` 소켓이 지원됩니다.

```console
$ docker run --log-driver=fluentd --log-opt fluentd-address=fluentdhost:24224
$ docker run --log-driver=fluentd --log-opt fluentd-address=tcp://fluentdhost:24224
$ docker run --log-driver=fluentd --log-opt fluentd-address=unix:///path/to/fluentd.sock
```

`tcp`가 기본값이므로 위의 두 가지는 같은 주소를 지정합니다.

### tag

기본적으로 Docker는 컨테이너 ID의 처음 12자를 사용해 로그 메시지에 태그를 지정합니다. 로그 태그 형식을 사용자 지정하는 방법은 [로그 태그 옵션 문서](../log_tags.md)를 참고하세요.

### labels, labels-regex, env, env-regex

`labels`와 `env` 옵션은 각각 쉼표로 구분된 키 목록을 받습니다. `label`과 `env` 키가 충돌하면 `env`의 값이 우선합니다. 두 옵션 모두 로깅 메시지의 추가 속성에 필드를 추가합니다.

`env-regex`와 `labels-regex` 옵션은 각각 `env`와 `labels`와 비슷하고 호환됩니다. 값은 로깅 관련 환경 변수와 레이블을 일치시키는 정규식입니다. 고급 [로그 태그 옵션](../log_tags.md)에 사용합니다.

### fluentd-async

Docker가 백그라운드에서 Fluentd에 연결합니다. 연결이 설정될 때까지 메시지가 버퍼링됩니다. 기본값은 `false`입니다.

### fluentd-async-reconnect-interval

`fluentd-async`가 활성화되어 있으면 `fluentd-async-reconnect-interval` 옵션은 `fluentd-address`에 대한 연결을 다시 설정하는 간격을 밀리초 단위로 정의합니다. 이 옵션은 주소가 하나 이상의 IP 주소로 해석되는 경우(예: Consul 서비스 주소)에 유용합니다.

### fluentd-buffer-limit

메모리에 버퍼링되는 이벤트 수를 설정합니다. 기록은 이 수까지 메모리에 저장됩니다. 버퍼가 가득 차면 로그 기록 호출이 실패합니다. 기본값은 1048576입니다. (https://github.com/fluent/fluent-logger-golang/tree/master#bufferlimit)

### fluentd-retry-wait

재시도 사이에 기다리는 시간입니다. 기본값은 1초입니다.

### fluentd-max-retries

최대 재시도 횟수입니다. 기본값은 `4294967295`(2\*\*32 - 1)입니다.

### fluentd-sub-second-precision

나노초 해상도로 이벤트 로그를 생성합니다. 기본값은 `false`입니다.

### fluentd-write-timeout

`fluentd` 데몬에 대한 쓰기 호출의 타임아웃을 설정합니다. 기본적으로 쓰기에는 타임아웃이 없으며 무기한 차단됩니다.

## Docker로 Fluentd 데몬 관리하기

`Fluentd` 자체에 대해서는 [프로젝트 웹페이지](https://www.fluentd.org)와 [문서](https://docs.fluentd.org)를 참고하세요.

이 로깅 드라이버를 사용하려면 호스트에서 `fluentd` 데몬을 시작합니다. [Fluentd docker 이미지](https://hub.docker.com/r/fluent/fluentd/)를 사용하는 것이 좋습니다. 이 이미지는 각 호스트에서 여러 컨테이너 로그를 집계한 다음 나중에 다른 Fluentd 노드로 로그를 전송해 집계 저장소를 만들려는 경우 특히 유용합니다.

### 컨테이너 로거 테스트하기

1. 입력 로그를 덤프하는 구성 파일(`test.conf`)을 작성합니다.

    ```text
    <source>
      @type forward
    </source>

    <match *>
      @type stdout
    </match>
    ```

2. 이 구성 파일로 Fluentd 컨테이너를 시작합니다.

    ```console
    $ docker run -it -p 24224:24224 -v /path/to/conf/test.conf:/fluentd/etc/test.conf -e FLUENTD_CONF=test.conf fluent/fluentd:latest
    ```

3. `fluentd` 로깅 드라이버로 하나 이상의 컨테이너를 시작합니다.

    ```console
    $ docker run --log-driver=fluentd your/application
    ```
