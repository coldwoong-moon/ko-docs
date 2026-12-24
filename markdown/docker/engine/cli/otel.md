<!-- 원문: https://docs.docker.com/engine/cli/otel/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker CLI의 OpenTelemetry

**요구 사항:** Docker Engine [26.1.0](https://docs.docker.com/engine/release-notes/26.1/#2610) 이상

Docker CLI는 명령 호출에 대한 메트릭을 내보내는 [OpenTelemetry](https://opentelemetry.io/docs/) 계측을 지원합니다. 기본적으로 비활성화되어 있습니다. 지정한 엔드포인트로 메트릭을 내보내기 시작하도록 CLI를 구성할 수 있습니다. 그러면 `docker` 명령 호출에 대한 정보를 수집해 Docker 사용 현황을 더 잘 파악할 수 있습니다.

메트릭 내보내기는 옵트인 방식이며, 메트릭 수집기의 대상 주소를 지정해 데이터를 보낼 위치를 제어합니다.

## OpenTelemetry란 무엇인가요?

OpenTelemetry(줄여서 OTel)는 추적, 메트릭, 로그 같은 텔레메트리 데이터를 만들고 관리하기 위한 개방형 관측 가능성 프레임워크입니다. OpenTelemetry는 공급업체와 도구에 종속되지 않으므로 매우 다양한 관측 가능성 백엔드와 함께 사용할 수 있습니다.

Docker CLI의 OpenTelemetry 계측 지원은 CLI가 Open Telemetry 명세에 정의된 프로토콜과 규칙을 사용해 발생하는 이벤트에 대한 정보를 내보낼 수 있다는 뜻입니다.

## 동작 방식

Docker CLI는 기본적으로 텔레메트리 데이터를 내보내지 않습니다. 시스템에 환경 변수를 설정한 경우에만 Docker CLI가 지정한 엔드포인트로 OpenTelemetry 메트릭을 내보내려고 시도합니다.

```bash
DOCKER_CLI_OTEL_EXPORTER_OTLP_ENDPOINT=<endpoint>
```

이 변수는 `docker` CLI 호출에 대한 텔레메트리 데이터를 보낼 OpenTelemetry 수집기의 엔드포인트를 지정합니다. 데이터를 수집하려면 해당 엔드포인트에서 수신 대기하는 OpenTelemetry 수집기가 필요합니다.

수집기의 목적은 텔레메트리 데이터를 받아 처리하고 백엔드로 내보내는 것입니다. 백엔드는 텔레메트리 데이터가 저장되는 곳입니다. Prometheus나 InfluxDB 같은 여러 백엔드 중에서 선택할 수 있습니다.

일부 백엔드는 메트릭을 직접 시각화하는 도구를 제공합니다. 또는 Grafana처럼 더 유용한 그래프 생성을 지원하는 전용 프런트엔드를 실행할 수도 있습니다.

## 설정

Docker CLI의 텔레메트리 데이터 수집을 시작하려면 다음 작업이 필요합니다.

- OpenTelemetry 수집기 엔드포인트를 가리키도록 `DOCKER_CLI_OTEL_EXPORTER_OTLP_ENDPOINT` 환경 변수를 설정합니다.
- CLI 명령 호출의 시그널을 받는 OpenTelemetry 수집기를 실행합니다.
- 수집기에서 받은 데이터를 저장하는 백엔드를 실행합니다.

다음 Docker Compose 파일은 OpenTelemetry를 시작하기 위한 서비스 집합을 부트스트랩합니다. CLI가 메트릭을 보낼 수 있는 OpenTelemetry 수집기와 수집기에서 메트릭을 스크레이핑하는 Prometheus 백엔드가 포함되어 있습니다.

```yaml title="compose.yaml"
name: cli-otel
services:
  prometheus:
    image: prom/prometheus
    command:
      - "--config.file=/etc/prometheus/prom.yml"
    ports:
      # Publish the Prometheus frontend on localhost:9091
      - 9091:9090
    restart: always
    volumes:
      # Store Prometheus data in a volume:
      - prom_data:/prometheus
      # Mount the prom.yml config file
      - ./prom.yml:/etc/prometheus/prom.yml
  otelcol:
    image: otel/opentelemetry-collector
    restart: always
    depends_on:
      - prometheus
    ports:
      - 4317:4317
    volumes:
      # Mount the otelcol.yml config file
      - ./otelcol.yml:/etc/otelcol/config.yaml

volumes:
  prom_data:
```

이 서비스는 다음 두 구성 파일이 `compose.yaml`과 나란히 있다고 가정합니다.

- `otelcol.yml`

    ```yaml title="otelcol.yml"
    # Receive signals over gRPC and HTTP
    receivers:
      otlp:
        protocols:
          grpc:
          http:

    # Establish an endpoint for Prometheus to scrape from
    exporters:
      prometheus:
        endpoint: "0.0.0.0:8889"

    service:
      pipelines:
        metrics:
          receivers: [otlp]
          exporters: [prometheus]
    ```

- `prom.yml`

    ```yaml title="prom.yml"
    # Configure Prometheus to scrape the OpenTelemetry collector endpoint
    scrape_configs:
      - job_name: "otel-collector"
        scrape_interval: 1s
        static_configs:
          - targets: ["otelcol:8889"]
    ```

이 파일들이 준비되면 다음과 같이 합니다.

1. Docker Compose 서비스를 시작합니다.

    ```console
    $ docker compose up
    ```

2. OpenTelemetry 수집기로 텔레메트리를 내보내도록 Docker CLI를 구성합니다.

    ```console
    $ export DOCKER_CLI_OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4317
    ```

3. `docker` 명령을 실행해 CLI가 OpenTelemetry 수집기로 메트릭 시그널을 보내게 합니다.

    ```console
    $ docker version
    ```

4. CLI가 만든 텔레메트리 메트릭을 보려면 <http://localhost:9091/graph>로 이동해 Prometheus 표현식 브라우저를 엽니다.

5. **Query** 필드에 `command_time_milliseconds_total`을 입력하고 쿼리를 실행해 텔레메트리 데이터를 확인합니다.

## 사용할 수 있는 메트릭

Docker CLI는 명령의 실행 시간을 밀리초 단위로 측정하는 단일 메트릭 `command.time`을 내보냅니다. 이 메트릭에는 다음 속성이 있습니다.

- `command.name`: 명령의 이름
- `command.status.code`: 명령의 종료 코드
- `command.stderr.isatty`: stderr이 TTY에 연결되어 있으면 true
- `command.stdin.isatty`: stdin이 TTY에 연결되어 있으면 true
- `command.stdout.isatty`: stdout이 TTY에 연결되어 있으면 true
