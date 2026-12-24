<!-- 원문: https://docs.langchain.com/langsmith/self-host-smithdb-observability | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# SmithDB 관측 가능성 구성하기

SmithDB 애플리케이션 지표를 스크레이프하고 로그와 트레이스를 기존 관측 가능성 스택으로 내보냅니다.

SmithDB 구성 요소는 애플리케이션 지표를 제공하며 로그와 트레이스를 기존 관측 가능성 스택으로 내보낼 수 있습니다. SmithDB 서비스를 배포한 뒤, 용량을 조정하거나 과거 데이터를 마이그레이션하기 전에 이를 설정하세요. 그러면 그러한 변경을 검증하고 실패를 조사하는 데 필요한 신호를 얻을 수 있습니다.

## 지표

각 SmithDB 구성 요소는 HTTP 포트의 고정된 `/metrics` 경로에서 애플리케이션 지표를 제공합니다. 각 구성 요소에 스크레이프 어노테이션을 추가해 모니터링 스택이 파드를 찾게 구성하세요.

??? note "Prometheus 구성 예시"

    ```yaml
    smithdb:
      query:
        deployment:
          annotations:
            prometheus.io/scrape: "true"
            prometheus.io/path: "/metrics"
            prometheus.io/port: "8060"
      ingestion:
        deployment:
          annotations:
            prometheus.io/scrape: "true"
            prometheus.io/path: "/metrics"
            prometheus.io/port: "8050"
      compaction:
        deployment:
          annotations:
            prometheus.io/scrape: "true"
            prometheus.io/path: "/metrics"
            prometheus.io/port: "8070"
      compactionWorker:
        deployment:
          annotations:
            prometheus.io/scrape: "true"
            prometheus.io/path: "/metrics"
            prometheus.io/port: "9000"
      clusterManager:
        deployment:
          annotations:
            prometheus.io/scrape: "true"
            prometheus.io/path: "/metrics"
            prometheus.io/port: "8090"
      migration:
        job:
          annotations:
            prometheus.io/scrape: "true"
            prometheus.io/path: "/metrics"
            prometheus.io/port: "9040"
    ```

    LangSmith 0.16에서는 마이그레이션 어노테이션을 `smithdb.migration.deployment.annotations` 아래에 설정하세요.

    `smithdb.topology: unified`에서는 통합 파드에 어노테이션을 추가하고 포트 `8060`만 스크레이프하세요.

    ```yaml
    smithdb:
      unified:
        deployment:
          annotations:
            prometheus.io/scrape: "true"
            prometheus.io/path: "/metrics"
            prometheus.io/port: "8060"
    ```

이것은 Prometheus 방식의 어노테이션입니다. Datadog처럼 자체 검색 형식이 있는 제공자에서는 같은 포트와 경로에 해당 형식을 적용해야 합니다.

어떤 지표를 살펴보고 어떻게 읽어야 하는지는 [필수 SmithDB 지표](https://docs.langchain.com/langsmith/self-host-smithdb-metrics)를 참고하세요.

### 히스토그램과 내보내기 세트

히스토그램은 버킷과 함께 수집하세요. 버킷이 없으면 p95 쿼리 지연 시간 같은 백분위수를 계산할 수 없습니다.

Helm 차트는 각 SmithDB 구성 요소가 `critical` 지표 세트를 내보내도록 설정합니다. 이 세트에는 [권장 알림](https://docs.langchain.com/langsmith/self-host-smithdb-alerts)이 사용하는 모든 SmithDB 지표가 포함됩니다. 모든 지표를 내보내려면 `smithdb.commonEnv`나 한 구성 요소의 `extraEnv`에 `SMITHDB_<COMPONENT>__METRICS__MODE=all`을 설정하세요. 같은 변수를 두 곳에 모두 설정하면 차트가 렌더링에 실패하므로 그렇게 하지 마세요.

### LangSmith 수집 지표

LangSmith 수집 파이프라인은 모든 실행을 SmithDB로 보내며, SmithDB 문제는 종종 여기에서 먼저 나타납니다. SmithDB 지표와 함께 다음 지표를 수집하세요.

| 서비스 | 포트 | 지표 |
|---|---|---|
| 플랫폼 백엔드 | `1986` | `langsmith_asynq_ingestion_queue_pending`, `langsmith_asynq_ingestion_queue_retry`, `langsmith_asynq_queue_latency_seconds` |
| 수집 큐 | `1989` | `langsmith_ingestion_e2e_latency_seconds`, `langsmith_ingestion_api_to_worker_latency_seconds`, `langsmith_ingestion_worker_to_store_latency_seconds`, `langsmith_ingest_task_failures_total` |

두 서비스 모두 `/metrics`에서 이 지표를 제공합니다. 다른 LangSmith 서비스는 [LangSmith 텔레메트리 내보내기](https://docs.langchain.com/langsmith/export-backend)를 참고하세요.

[대시보드 수집 예시](self-host-observability-dashboards.md#smithdb)는 이 지표를 모두 수집하지는 않습니다. 빠진 지표를 수집 구성에 추가하세요.

### 인프라 지표

PostgreSQL 메타스토어, Redis, Kubernetes, 클라우드 서비스는 기존 인프라 모니터링으로 모니터링하세요. 관리형 Redis와 PostgreSQL에는 클라우드 제공자의 지표를 사용하세요.

## 로그와 트레이스

SmithDB는 [LangSmith 텔레메트리를 관측 가능성 백엔드로 내보내기](https://docs.langchain.com/langsmith/export-backend)에 설명된 차트 수준 OpenTelemetry 추적 구성을 사용하지만 한 가지 차이가 있습니다. SmithDB는 OTLP gRPC로만 내보냅니다. `config.observability.tracing.exporter`를 `grpc`로 설정하세요. `http`로 설정하면 SmithDB 내보내기는 비활성화된 채로 남고 SmithDB 로그는 콘솔에만 출력됩니다. 차트는 SmithDB 파드와 컨테이너 이름을 OpenTelemetry 리소스 속성으로 자동 추가합니다.

SmithDB 로그 필터링을 사용자 지정하려면 `smithdb.commonEnv`로 모든 SmithDB 워크로드에 `RUST_LOG`를 설정하세요.

```yaml
smithdb:
  commonEnv:
    - name: RUST_LOG
      value: "warn,smithdb_query=debug,vortex=warn"
```

LangSmith 네임스페이스에서 수집기에 접근할 수 있는지 확인하고, 차트를 적용한 다음, 텔레메트리가 도착하는지 확인하세요. 설정 방법은 [수집기 구성하기](https://docs.langchain.com/langsmith/export-backend#configure-your-collector)를 참고하세요.

## 함께 보기

- [권장 SmithDB 알림](https://docs.langchain.com/langsmith/self-host-smithdb-alerts)
- [필수 SmithDB 지표](https://docs.langchain.com/langsmith/self-host-smithdb-metrics)
- [Datadog 또는 Grafana로 셀프 호스팅 LangSmith 모니터링하기](self-host-observability-dashboards.md)
- [LangSmith 텔레메트리를 관측 가능성 백엔드로 내보내기](https://docs.langchain.com/langsmith/export-backend)
