<!-- 원문: https://docs.langchain.com/langsmith/export-backend | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LangSmith 텔레메트리를 관측 가능성 백엔드로 내보내기

Kubernetes의 셀프 호스팅 LangSmith에서 메트릭, 로그, 트레이스를 수집하고 OpenTelemetry로 모니터링 백엔드에 보냅니다.

셀프 호스팅 LangSmith 서비스는 [메트릭](#metrics)을 노출하고, [로그](#logs)를 기록하며, 선택적으로 [트레이스](#traces)를 수집기로 보냅니다. Kubernetes 모니터링 스택을 사용하여 이 데이터를 보존하고, 대시보드를 만들고, 알림을 설정하세요. 수집기 없이 인스턴스 상태를 확인하려면 [내장 관측 가능성](self-host-instance-health.md)을 사용하세요.

!!! note

    이 페이지에서는 LangSmith 자체 서비스에 대한 텔레메트리를 다룹니다. OpenTelemetry로 자체 애플리케이션을 추적하려면 [OpenTelemetry로 추적하기](trace-with-opentelemetry.md)를 참고하세요.

## 수집기 구성하기

예시에서는 [OpenTelemetry Collector](https://opentelemetry.io/docs/collector/configuration/) Contrib 배포판을 사용합니다. Helm 릴리스와 네임스페이스의 이름이 모두 `langsmith`라고 가정합니다. 설치 환경에 맞게 이름을 바꾸세요. 메트릭 엔드포인트와 수집기 리스너는 비공개로 유지하세요.

필요한 신호를 수집하는 방법은 다음과 같습니다.

1. 게이트웨이 수집기를 하나 실행하여 메트릭을 스크레이프하고 트레이스를 받습니다. 같은 대상을 스크레이프하는 레플리카가 여러 개이면 중복 샘플이 생깁니다.
2. 컨테이너 로그를 수집한다면 각 노드에서 DaemonSet으로 수집기를 실행합니다. 클러스터가 이미 [Fluent Bit](https://docs.fluentbit.io/manual/pipeline/inputs/tail), [Datadog](https://docs.datadoghq.com/containers/kubernetes/log/?tab=datadogoperator) 또는 다른 에이전트로 컨테이너 로그를 전달한다면 이 단계를 건너뛰세요.
3. 아래의 관련 예시를 LangSmith Helm 값이 아니라 각 수집기의 구성에 병합합니다. 각 수집기에 이 익스포터를 추가하고 엔드포인트를 백엔드의 OTLP HTTP 기본 URL로 바꾸세요. 백엔드의 요구 사항에 맞게 인증을 구성하세요.

```yaml
exporters:
  otlp_http:
    endpoint: https://example.com:4318
```

이전 버전의 수집기에는 `otlp_http`와 `file_log` 대신 `otlphttp`와 `filelog`가 필요할 수 있습니다. `service.pipelines`에서는 `exporters` 및 `receivers`에서와 같은 이름을 사용하세요. 예시를 결합할 때는 `receivers`와 `service.pipelines` 키를 대체하지 말고 병합하세요.

## 지표

LangSmith 서비스는 `/metrics`에서 Prometheus 메트릭을 노출합니다. 모든 레플리카에서 샘플을 수집하도록 Kubernetes Service 뒤의 각 파드를 스크레이프하세요. 다음 표는 예시 릴리스의 기본 Service 이름과 포트를 나열합니다.

| 구성 요소 | Service | 포트 |
| --- | --- | --- |
| 백엔드 | `langsmith-backend` | `1984` |
| 플랫폼 백엔드 | `langsmith-platform-backend` | `1986` |
| Playground | `langsmith-playground` | `1988` |
| 독립형 호스트 백엔드 | `langsmith-host-backend` | `1985` |
| 클러스터 내 ClickHouse | `langsmith-clickhouse` | `9363` |

`hostBackend.topology`가 `unified`(기본값)이면 호스트 백엔드 Service가 백엔드 파드로 라우팅됩니다. 아래의 `drop` 규칙은 이러한 중복 대상을 건너뜁니다. `cluster`를 사용하면 작업이 별도의 호스트 백엔드 파드를 스크레이프합니다.

게이트웨이의 서비스 계정에 LangSmith 네임스페이스의 파드, Service, EndpointSlice에 대한 `get`, `list`, `watch` 권한을 부여하세요. 이 구성을 게이트웨이에 추가하세요. 이미 Prometheus를 실행하고 있다면 Prometheus 구성에서 `scrape_configs` 섹션만 사용하세요.

```yaml
receivers:
  prometheus:
    config:
      scrape_configs:
        - job_name: langsmith-services
          metrics_path: /metrics
          scrape_interval: 15s
          kubernetes_sd_configs:
            - role: endpointslice
              namespaces:
                names: [langsmith]
          relabel_configs:
            - source_labels: [__meta_kubernetes_service_name]
              regex: 'langsmith-(backend|platform-backend|playground|host-backend|clickhouse)'
              action: keep
            - source_labels: [__meta_kubernetes_endpointslice_port_name]
              regex: 'backend|platform|playground|host-backend|metrics'
              action: keep
            - source_labels: [__meta_kubernetes_service_name, __meta_kubernetes_pod_label_app_kubernetes_io_component]
              regex: 'langsmith-host-backend;langsmith-backend'
              action: drop
            - source_labels: [__meta_kubernetes_namespace]
              target_label: namespace
            - source_labels: [__meta_kubernetes_service_name]
              target_label: service
            - source_labels: [__meta_kubernetes_pod_name]
              target_label: pod
service:
  pipelines:
    metrics:
      receivers: [prometheus]
      exporters: [otlp_http]
```

예상되는 각 파드가 정상 스크레이프 대상으로 나타나는지 확인하세요. 백엔드를 쿼리할 때는 `/metrics`의 이름을 사용하세요. [텔레메트리 메트릭 레퍼런스](self-host-telemetry-metrics.md)에는 LangSmith가 LangChain에 보고하는 이름이 나열되어 있으며, 로컬 이름과 다를 수 있습니다.

### 추가 메트릭 수집하기

스크레이프 작업은 표에 있는 Service만 다룹니다. 다른 대상은 별도로 구성하세요.

- **SmithDB 및 수집 워커**: 구성 요소 포트와 파드 어노테이션은 [SmithDB 관측 가능성 구성하기](self-host-smithdb-observability.md#metrics)를 따르세요.
- **자동화 규칙**: 백엔드는 이미 큐 깊이를 노출합니다. 워커 메트릭의 경우 [큐 메트릭 엔드포인트](self-host-run-rules-metrics.md)를 활성화하고 워커 파드를 직접 스크레이프하세요.
- **샌드박스 호스트**: [Datadog 및 Grafana 대시보드](self-host-observability-dashboards.md)의 수집 예시를 사용하세요.
- **PostgreSQL 및 Redis**: 클러스터 내 [PostgreSQL](https://github.com/prometheus-community/helm-charts/tree/main/charts/prometheus-postgres-exporter)과 [Redis](https://github.com/prometheus-community/helm-charts/tree/main/charts/prometheus-redis-exporter)에는 Prometheus 익스포터를 사용하세요. 외부 데이터베이스에는 제공자의 모니터링 도구를 사용하세요.
- **프런트엔드**: 기본 NGINX 구성은 localhost에서만 `/nginx_status`에 접근할 수 있도록 허용합니다. 프런트엔드 Service를 스크레이프하는 대신 프런트엔드 파드에서 [NGINX 익스포터](https://github.com/prometheus-community/helm-charts/tree/main/charts/prometheus-nginx-exporter)를 실행하세요.

## 로그

Kubernetes는 컨테이너 출력을 각 노드의 로그 파일에 기록합니다. 새 항목을 수집하려면 노드의 `/var/log/pods` 디렉터리를 DaemonSet의 같은 경로에 읽기 전용으로 마운트하세요. 수집기가 자체 로그를 수집하지 않도록 별도의 네임스페이스에서 실행하세요.

이 [파일 로그 리시버](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/filelogreceiver)는 `langsmith` 네임스페이스의 모든 파드를 읽습니다. 다른 애플리케이션이 네임스페이스를 공유하면 파일 패턴의 범위를 좁히세요.

```yaml
receivers:
  file_log:
    include: [/var/log/pods/langsmith_*/*/*.log]
    include_file_path: true
    start_at: end
    operators:
      - type: container
service:
  pipelines:
    logs:
      receivers: [file_log]
      exporters: [otlp_http]
```

수집기가 시작된 후 백엔드에서 새 로그 항목을 확인하세요. 한 노드의 로그가 없으면 수집기 파드가 그 노드에서 실행 중이며 마운트된 파일을 읽을 수 있는지 확인하세요.

## 트레이스

서비스 추적은 기본적으로 꺼져 있습니다. LangSmith를 업데이트하기 전에 게이트웨이에서 OpenTelemetry Protocol(OTLP) 리시버를 활성화하세요. [SmithDB](self-host-smithdb-observability.md#logs-and-traces)는 gRPC만 지원하므로 모든 서비스에서 트레이스를 수집하려면 gRPC를 사용하세요.

이 구성을 게이트웨이에 추가하고 내부 Kubernetes Service를 통해 포트 `4317`을 노출합니다.

```yaml
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
service:
  pipelines:
    traces:
      receivers: [otlp]
      exporters: [otlp_http]
```

OTLP로 로그도 받으려면 게이트웨이에 `receivers: [otlp]`와 `exporters: [otlp_http]`가 있는 `logs` 파이프라인을 추가하세요.

다음을 **LangSmith Helm 값**에 병합하세요. `<collector-service>`와 `<namespace>`를 게이트웨이 Service 이름과 네임스페이스로 바꾸세요. 이 예시는 클러스터 안에서 평문 gRPC를 사용합니다. 리시버가 TLS를 사용하면 기본값 `useTls: true`를 유지하세요.

```yaml
config:
  observability:
    tracing:
      enabled: true
      endpoint: "<collector-service>.<namespace>.svc.cluster.local:4317"
      useTls: false
      env: "ls_self_hosted"
      exporter: "grpc"
```

[Helm 값을 적용](self-host-upgrades.md)한 다음 LangSmith에서 프로젝트를 엽니다. 백엔드에서 새 서비스 스팬을 확인하세요. 도착하는 스팬이 없으면 프로토콜, 포트, TLS 설정이 게이트웨이 리시버와 일치하는지 확인하세요.
