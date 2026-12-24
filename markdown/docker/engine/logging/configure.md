<!-- 원문: https://docs.docker.com/engine/logging/configure/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 로깅 드라이버 구성하기

Docker에는 실행 중인 컨테이너와 서비스에서 정보를 얻는 데 도움이 되는 여러 로깅 메커니즘이 있습니다. 이 메커니즘을 로깅 드라이버라고 합니다. 각 Docker 데몬에는 기본 로깅 드라이버가 있으며, 다른 로깅 드라이버(줄여서 로그 드라이버)를 사용하도록 구성하지 않는 한 각 컨테이너는 이 드라이버를 사용합니다.

기본적으로 Docker는 컨테이너 로그를 내부적으로 JSON으로 캐시하는 [`json-file` 로깅 드라이버](drivers/json-file.md)를 사용합니다. Docker에 포함된 로깅 드라이버를 사용하는 것 외에도 [로깅 드라이버 플러그인](plugins.md)을 구현하고 사용할 수 있습니다.

!!! tip "Tip"

    디스크 고갈을 막으려면 `local` 로깅 드라이버를 사용하세요. 기본적으로 로그 순환은 수행되지 않습니다. 그 결과 기본 [`json-file` 로깅 드라이버](drivers/json-file.md)가 저장하는 로그 파일은 출력을 많이 생성하는 컨테이너에서 상당한 디스크 공간을 차지할 수 있으며, 디스크 공간 고갈로 이어질 수 있습니다.

    Docker는 이전 버전의 Docker와의 하위 호환성을 유지하고, Docker를 Kubernetes의 런타임으로 사용하는 상황을 위해 (로그 순환이 없는) json-file 로깅 드라이버를 기본값으로 유지합니다.

    그 밖의 상황에서는 기본적으로 로그 순환을 수행하고 더 효율적인 파일 형식을 사용하는 `local` 로깅 드라이버를 권장합니다. `local` 로깅 드라이버를 기본값으로 구성하는 방법은 아래의 [기본 로깅 드라이버 구성하기](#configure-the-default-logging-driver) 절을, `local` 로깅 드라이버에 대한 자세한 내용은 [로컬 파일 로깅 드라이버](drivers/local.md) 페이지를 참고하세요.

## 기본 로깅 드라이버 구성하기

Docker 데몬이 특정 로깅 드라이버를 기본값으로 사용하도록 구성하려면 `daemon.json` 구성 파일에서 `log-driver`의 값을 로깅 드라이버의 이름으로 설정합니다. 자세한 내용은 [`dockerd` 레퍼런스 매뉴얼](https://docs.docker.com/reference/cli/dockerd/#daemon-configuration-file)의 "데몬 구성 파일" 절을 참고하세요.

기본 로깅 드라이버는 `json-file`입니다. 다음 예는 기본 로깅 드라이버를 [`local` 로그 드라이버](drivers/local.md)로 설정합니다.

```json
{
  "log-driver": "local"
}
```

로깅 드라이버에 구성할 수 있는 옵션이 있으면 `daemon.json` 파일에서 `log-opts` 키를 가진 JSON 객체로 설정할 수 있습니다. 다음 예는 `json-file` 로깅 드라이버에 구성할 수 있는 옵션 네 개를 설정합니다.

```json
{
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "10m",
    "max-file": "3",
    "labels": "production_status",
    "env": "os,customer"
  }
}
```

`systemd`를 사용하는 Linux 시스템에서 Docker Engine을 다시 시작합니다.

```console
$ sudo systemctl restart docker
```

Docker Desktop을 사용한다면 Docker Desktop CLI로 다시 시작합니다.

```console
$ docker desktop restart
```

변경 사항은 다시 시작한 뒤 새로 만드는 컨테이너에 적용됩니다. 기존 컨테이너는 새 로깅 구성을 자동으로 사용하지 않습니다.

!!! note "Note"

    `daemon.json` 구성 파일의 `log-opts` 구성 옵션은 문자열로 제공해야 합니다. 따라서 불리언과 숫자 값(위 예의 `max-file` 값 등)은 따옴표(`"`)로 묶어야 합니다.

로깅 드라이버를 지정하지 않으면 기본값은 `json-file`입니다. Docker 데몬의 현재 기본 로깅 드라이버를 찾으려면 `docker info`를 실행하고 `Logging Driver`를 찾으세요. Linux, macOS, Windows의 PowerShell에서 다음 명령을 사용할 수 있습니다.

```console
$ docker info --format '{{.LoggingDriver}}'

json-file
```

!!! note "Note"

    데몬 구성에서 기본 로깅 드라이버나 로깅 드라이버 옵션을 변경하면 구성을 변경한 뒤에 만든 컨테이너에만 영향을 줍니다. 기존 컨테이너는 만들 때 사용한 로깅 드라이버 옵션을 유지합니다. 컨테이너의 로깅 드라이버를 업데이트하려면 원하는 옵션으로 컨테이너를 다시 만들어야 합니다. 컨테이너의 로깅 드라이버 구성을 찾는 방법은 아래의 [컨테이너의 로깅 드라이버 구성하기](#configure-the-logging-driver-for-a-container) 절을 참고하세요.

## 컨테이너의 로깅 드라이버 구성하기

컨테이너를 시작할 때 `--log-driver` 플래그를 사용해 Docker 데몬의 기본값과 다른 로깅 드라이버를 사용하도록 구성할 수 있습니다. 로깅 드라이버에 구성할 수 있는 옵션이 있으면 `--log-opt <NAME>=<VALUE>` 플래그를 하나 이상 사용해 설정할 수 있습니다. 컨테이너가 기본 로깅 드라이버를 사용하더라도 다른 옵션을 사용할 수 있습니다.

다음 예는 `none` 로깅 드라이버로 Alpine 컨테이너를 시작합니다.

```console
$ docker run -it --log-driver none alpine ash
```

데몬이 `json-file` 로깅 드라이버를 사용하는 경우 실행 중인 컨테이너의 현재 로깅 드라이버를 찾으려면, `<CONTAINER>`를 컨테이너 이름이나 ID로 바꿔 다음 `docker inspect` 명령을 실행합니다.

```console
$ docker inspect -f '{{.HostConfig.LogConfig.Type}}' <CONTAINER>

json-file
```

## 컨테이너에서 로그 드라이버로 로그 메시지를 전달하는 모드 구성하기

Docker는 컨테이너에서 로그 드라이버로 메시지를 전달하는 두 가지 모드를 제공합니다.

- (기본값) 컨테이너에서 드라이버로 직접 전달하는 블로킹 방식
- 드라이버가 사용할 수 있도록 컨테이너별 중간 버퍼에 로그 메시지를 저장하는 논블로킹 방식

`non-blocking` 메시지 전달 모드는 로깅 배압 때문에 애플리케이션이 블로킹되는 것을 막습니다. STDERR나 STDOUT 스트림이 블로킹되면 애플리케이션이 예기치 않은 방식으로 실패할 가능성이 높습니다.

!!! warning "Warning"

    버퍼가 가득 차면 새 메시지는 큐에 추가되지 않습니다. 애플리케이션의 로그 쓰기 프로세스를 블로킹하는 것보다 메시지를 버리는 것이 선호되는 경우가 많습니다.

`mode` 로그 옵션은 `blocking`(기본값)과 `non-blocking` 메시지 전달 가운데 무엇을 사용할지 제어합니다.

`max-buffer-size`는 `mode`가 `non-blocking`으로 설정되었을 때 중간 메시지 저장에 사용되는 버퍼의 크기를 제어합니다. 기본값은 `1m`이며 1MB(100만 바이트)를 뜻합니다. 허용되는 형식 문자열은 [`go-units` 패키지의 `FromHumanSize()` 함수](https://pkg.go.dev/github.com/docker/go-units#FromHumanSize)를 참고하세요. 예를 들어 `1KiB`는 1024바이트, `2g`는 20억 바이트입니다.

다음 예는 로그 출력을 논블로킹 모드로 하고 4메가바이트 버퍼를 사용하는 Alpine 컨테이너를 시작합니다.

```console
$ docker run -it --log-opt mode=non-blocking --log-opt max-buffer-size=4m alpine ping 127.0.0.1
```

### 로깅 드라이버와 함께 환경 변수나 레이블 사용하기

일부 로깅 드라이버는 컨테이너의 `--env|-e`나 `--label` 플래그 값을 컨테이너의 로그에 추가합니다. 이 예는 Docker 데몬의 기본 로깅 드라이버(다음 예에서는 `json-file`)를 사용하지만 환경 변수 `os=ubuntu`를 설정해 컨테이너를 시작합니다.

```console
$ docker run -dit --label production_status=testing -e os=ubuntu alpine sh
```

로깅 드라이버가 지원하면 로깅 출력에 필드가 추가됩니다. 다음 출력은 `json-file` 로깅 드라이버가 생성한 것입니다.

```json
"attrs":{"production_status":"testing","os":"ubuntu"}
```

## 지원되는 로깅 드라이버

다음 로깅 드라이버가 지원됩니다. 해당하는 경우 구성할 수 있는 옵션은 각 드라이버의 문서 링크를 참고하세요. [로깅 드라이버 플러그인](plugins.md)을 사용한다면 더 많은 옵션이 표시될 수 있습니다.

| 드라이버                              | 설명 |
| :------------------------------------ | :--- |
| `none`                                | 컨테이너의 로그를 사용할 수 없으며 `docker logs`는 아무 출력도 반환하지 않습니다. |
| [`local`](drivers/local.md)           | 오버헤드를 최소화하도록 설계된 사용자 지정 형식으로 로그를 저장합니다. |
| [`json-file`](drivers/json-file.md)   | 로그가 JSON 형식으로 지정됩니다. Docker의 기본 로깅 드라이버입니다. |
| [`syslog`](drivers/syslog.md)         | `syslog` 기능에 로깅 메시지를 씁니다. 호스트 머신에서 `syslog` 데몬이 실행 중이어야 합니다. |
| [`journald`](drivers/journald.md)     | `journald`에 로그 메시지를 씁니다. 호스트 머신에서 `journald` 데몬이 실행 중이어야 합니다. |
| [`gelf`](drivers/gelf.md)             | Graylog나 Logstash 같은 GELF(Graylog Extended Log Format) 엔드포인트에 로그 메시지를 씁니다. |
| [`fluentd`](drivers/fluentd.md)       | `fluentd`(forward 입력)에 로그 메시지를 씁니다. 호스트 머신에서 `fluentd` 데몬이 실행 중이어야 합니다. |
| [`awslogs`](drivers/awslogs.md)       | Amazon CloudWatch Logs에 로그 메시지를 씁니다. |
| [`splunk`](drivers/splunk.md)         | HTTP Event Collector를 사용해 `splunk`에 로그 메시지를 씁니다. |
| [`etwlogs`](drivers/etwlogs.md)       | ETW(Event Tracing for Windows) 이벤트로 로그 메시지를 씁니다. Windows 플랫폼에서만 사용할 수 있습니다. |
| [`gcplogs`](drivers/gcplogs.md)       | Google Cloud Platform(GCP) Logging에 로그 메시지를 씁니다. |

## 로깅 드라이버의 제한 사항

- 로그 정보를 읽으려면 순환된 로그 파일의 압축을 풀어야 하므로 (순환된 파일의 로그 항목을 읽을 때까지) 디스크 사용량이 일시적으로 늘고, 압축을 푸는 동안 CPU 사용량이 늘어납니다.
- Docker 데이터 디렉터리가 있는 호스트 스토리지의 용량이 로그 파일 정보의 최대 크기를 결정합니다.
