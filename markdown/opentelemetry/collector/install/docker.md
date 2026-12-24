<!-- 원문: https://opentelemetry.io/docs/collector/install/docker/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Docker로 컬렉터 설치하기

다음 명령은 Docker 이미지를 풀하고 컨테이너에서 컬렉터를 실행한다. `0.167.0`를 실행하려는 컬렉터의 버전으로 바꾼다.

=== "DockerHub"

    ```sh
    docker pull otel/opentelemetry-collector:0.167.0
    docker run otel/opentelemetry-collector:0.167.0
    ```

=== "ghcr.io"

    ```sh
    docker pull ghcr.io/open-telemetry/opentelemetry-collector-releases/opentelemetry-collector:0.167.0
    docker run ghcr.io/open-telemetry/opentelemetry-collector-releases/opentelemetry-collector:0.167.0
    ```


작업 디렉터리에서 사용자 정의 구성 파일을 로드하려면 파일을 볼륨으로 마운트한다.

=== "DockerHub"

    ```sh
    docker run -v $(pwd)/config.yaml:/etc/otelcol/config.yaml otel/opentelemetry-collector:0.167.0
    ```

=== "ghcr.io"

    ```sh
    docker run -v $(pwd)/config.yaml:/etc/otelcol/config.yaml ghcr.io/open-telemetry/opentelemetry-collector-releases/opentelemetry-collector:0.167.0
    ```


## Docker Compose {#docker-compose}

기존 `docker-compose.yaml` 파일에 오픈텔레메트리 컬렉터를 추가할 수도 있다.

```yaml
otel-collector:
  image: otel/opentelemetry-collector
  volumes:
    - ./otel-collector-config.yaml:/etc/otelcol/config.yaml
  ports:
    - 1888:1888 # pprof extension
    - 8888:8888 # Prometheus metrics exposed by the Collector
    - 8889:8889 # Prometheus exporter metrics
    - 13133:13133 # health_check extension
    - 4317:4317 # OTLP gRPC receiver
    - 4318:4318 # OTLP http receiver
    - 55679:55679 # zpages extension
```

컬렉터를 시작하려면 `otel-collector-config.yaml` 파일이 필요하다. 자세한 내용은 [컬렉터 구성](../configuration.md)을 참고한다.

아래는 수신한 모든 텔레메트리를 로그로 남기는 최소한의 컬렉터 구성이다.

```yaml
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
      http:
        endpoint: 0.0.0.0:4318

exporters:
  debug:
    verbosity: detailed

service:
  pipelines:
    traces:
      receivers: [otlp]
      exporters: [debug]
    metrics:
      receivers: [otlp]
      exporters: [debug]
    logs:
      receivers: [otlp]
      exporters: [debug]
```
