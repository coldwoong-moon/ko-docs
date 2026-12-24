<!-- 원문: https://docs.docker.com/engine/logging/drivers/etwlogs/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# ETW 로깅 드라이버

ETW(Event Tracing for Windows) 로깅 드라이버는 컨테이너 로그를 ETW 이벤트로 전달합니다. ETW는 Event Tracing in Windows를 뜻하며, Windows에서 애플리케이션을 추적하는 공통 프레임워크입니다. 각 ETW 이벤트에는 로그와 컨텍스트 정보가 모두 들어 있는 메시지가 포함됩니다. 클라이언트는 ETW 리스너를 만들어 이 이벤트를 수신할 수 있습니다.

이 로깅 드라이버가 Windows에 등록하는 ETW 공급자의 GUID 식별자는 `{a3693192-9ed6-46d2-a981-f8226c8363bd}`입니다. 클라이언트는 ETW 리스너를 만들고 로깅 드라이버 공급자의 이벤트를 수신하도록 등록합니다. 공급자와 리스너를 만드는 순서는 중요하지 않습니다. 클라이언트는 공급자가 시스템에 등록되기 전에 ETW 리스너를 만들고 공급자의 이벤트 수신을 시작할 수 있습니다.

## 사용법

다음은 대부분의 Windows 설치에 포함된 logman 유틸리티 프로그램을 사용해 이 이벤트를 수신하는 방법의 예입니다.

1. `logman start -ets DockerContainerLogs -p "{a3693192-9ed6-46d2-a981-f8226c8363bd}" 0x0 -o trace.etl`
2. Docker run 명령에 `--log-driver=etwlogs`를 추가해 etwlogs 드라이버로 컨테이너를 실행하고 로그 메시지를 생성합니다.
3. `logman stop -ets DockerContainerLogs`
4. 이렇게 하면 이벤트가 들어 있는 etl 파일이 생성됩니다. 이 파일을 사람이 읽을 수 있는 형태로 변환하는 한 가지 방법은 `tracerpt -y trace.etl`을 실행하는 것입니다.

각 ETW 이벤트에는 다음 형식의 구조화된 메시지 문자열이 들어 있습니다.

```text
container_name: %s, image_name: %s, container_id: %s, image_id: %s, source: [stdout | stderr], log: %s
```

메시지의 각 항목에 대한 자세한 내용은 아래와 같습니다.

| 필드             | 설명                                           |
| ---------------- | ---------------------------------------------- |
| `container_name` | 컨테이너가 시작된 시점의 컨테이너 이름입니다.  |
| `image_name`     | 컨테이너 이미지의 이름입니다.                  |
| `container_id`   | 64자로 된 전체 컨테이너 ID입니다.              |
| `image_id`       | 컨테이너 이미지의 전체 ID입니다.               |
| `source`         | `stdout` 또는 `stderr`입니다.                  |
| `log`            | 컨테이너 로그 메시지입니다.                    |

다음은 이벤트 메시지의 예입니다(출력은 가독성을 위해 형식을 조정했습니다).

```yaml
container_name: backstabbing_spence,
image_name: windowsservercore,
container_id: f14bb55aa862d7596b03a33251c1be7dbbec8056bbdead1da8ec5ecebbe29731,
image_id: sha256:2f9e19bd998d3565b4f345ac9aaf6e3fc555406239a4fb1b1ba879673713824b,
source: stdout,
log: Hello world!
```

클라이언트는 이 메시지 문자열을 구문 분석해 로그 메시지와 컨텍스트 정보를 모두 얻을 수 있습니다. 타임스탬프도 ETW 이벤트 안에서 확인할 수 있습니다.

!!! note "Note"

    이 ETW 공급자는 특별히 구조화된 ETW 이벤트가 아니라 메시지 문자열만 내보냅니다. 따라서 ETW 이벤트를 읽고 해석하기 위해 시스템에 매니페스트 파일을 등록할 필요가 없습니다.
