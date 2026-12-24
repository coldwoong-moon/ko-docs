<!-- 원문: https://opentelemetry.io/docs/collector/deploy/agent/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 에이전트 배포 패턴

에이전트 배포 패턴에서 텔레메트리 시그널은 다음에서 올 수 있다.

- [오픈텔레메트리 프로토콜(OTLP)][otlp]을 사용하는 오픈텔레메트리 SDK로 [계측된][instrumentation] 애플리케이션.
- OTLP 익스포터를 사용하는 컬렉터.

시그널은 사이드카나 데몬셋(DaemonSet)처럼 애플리케이션과 나란히 또는 같은 호스트에서 실행되는 [컬렉터][collector] 인스턴스로 전송된다.

각 클라이언트 측 SDK나 다운스트림 컬렉터는 컬렉터 인스턴스의 주소로 구성된다.

![분산형 컬렉터 배포 개념](../../../../opentelemetry/collector/img/otel-agent-sdk.svg)

1. 애플리케이션에서 SDK가 OTLP 데이터를 컬렉터로 보내도록 구성된다.
1. 컬렉터는 텔레메트리 데이터를 하나 이상의 백엔드로 보내도록 구성된다.

## 예시 {#예시}

이 에이전트 배포 패턴 예시에서는 먼저 기본 `OTEL_METRICS_EXPORTER` 값인 `otlp`를 포함하여 오픈텔레메트리 Java SDK를 사용해 [메트릭을 내보내도록 Java 애플리케이션][instrument-java-metrics]을 수동으로 계측한다. 다음으로 컬렉터의 주소로 [OTLP 익스포터][otlp-exporter]를 구성한다. 예:

```shell
export OTEL_EXPORTER_OTLP_ENDPOINT=http://collector.example.com:4318
```

다음으로 `collector.example.com:4318`에서 실행되는 컬렉터를 다음과 같이 구성한다.

=== "Traces"

    ```yaml
    receivers:
      otlp: # the OTLP receiver the app is sending traces to
        protocols:
          http:
            endpoint: 0.0.0.0:4318

    exporters:
      otlp/jaeger: # Jaeger supports OTLP directly
        endpoint: https://jaeger.example.com:4317
        sending_queue:
          batch:

    service:
      pipelines:
        traces/dev:
          receivers: [otlp]
          exporters: [otlp/jaeger]
    ```

=== "Metrics"

    ```yaml
    receivers:
      otlp: # the OTLP receiver the app is sending metrics to
        protocols:
          http:
            endpoint: 0.0.0.0:4318

    exporters:
      prometheus_remote_write: # the PRW exporter, to ingest metrics to backend
        endpoint: https://prw.example.com/v1/api/remote_write
        sending_queue:
          batch:

    service:
      pipelines:
        metrics/prod:
          receivers: [otlp]
          exporters: [prometheus_remote_write]
    ```

=== "Logs"

    ```yaml
    receivers:
      otlp: # the OTLP receiver the app is sending logs to
        protocols:
          http:
            endpoint: 0.0.0.0:4318

    exporters:
      file: # the File Exporter, to ingest logs to local file
        path: ./app42_example.log
        rotation:

    service:
      pipelines:
        logs/dev:
          receivers: [otlp]
          exporters: [file]
    ```


이 패턴을 처음부터 끝까지 살펴보려면 [Java][java-otlp-example] 또는 [Python][py-otlp-example] 예시를 참고한다.

## 장단점 {#장단점}

에이전트 컬렉터를 사용할 때의 주요 장단점은 다음과 같다.

장점:

- 시작하기가 간단하다
- 애플리케이션과 컬렉터가 명확하게 일대일로 대응된다

단점:

- 팀과 인프라 리소스에 대한 확장성이 제한적이다
- 복잡하거나 변화하는 배포에는 유연하지 않다

[instrumentation]: ../../languages/index.md
[otlp]: https://opentelemetry.io/docs/specs/otel/protocol/
[collector]: ../index.md
[instrument-java-metrics]: https://opentelemetry.io/docs/languages/java/api/#meterprovider
[otlp-exporter]: https://opentelemetry.io/docs/specs/otel/protocol/exporter/
[java-otlp-example]: https://github.com/open-telemetry/opentelemetry-java-docs/tree/main/otlp
[py-otlp-example]: https://opentelemetry-python.readthedocs.io/en/stable/examples/metrics/instruments/README.html
