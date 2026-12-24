<!-- 원문: https://opentelemetry.io/docs/platforms/kubernetes/operator/target-allocator/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 타깃 할당기(Target Allocator)

오픈텔레메트리 오퍼레이터에는 선택적 컴포넌트인 [타깃 할당기(Target Allocator)](https://github.com/open-telemetry/opentelemetry-operator/tree/main/cmd/otel-allocator)(TA)가 함께 제공된다. 간단히 말해 TA는 Prometheus의 서비스 디스커버리 기능과 메트릭 수집 기능을 분리하여 각각 독립적으로 확장할 수 있게 하는 메커니즘이다. 컬렉터는 Prometheus를 설치할 필요 없이 Prometheus 메트릭을 관리한다. TA는 컬렉터의 Prometheus 리시버 구성을 관리한다.

TA는 두 가지 기능을 제공한다.

1. 컬렉터 풀에 Prometheus 대상을 균등하게 분배
2. Prometheus 커스텀 리소스 발견

## 시작하기 {#시작하기}

OpenTelemetryCollector 커스텀 리소스(CR)를 만들고 TA를 활성화하면, 오퍼레이터는 해당 CR의 일부로 각 컬렉터 파드에 특정 `http_sd_config` 지시문을 제공하는 새 디플로이먼트와 서비스를 만든다. 또한 TA의 [http_sd_config](https://prometheus.io/docs/prometheus/latest/http_sd/)를 사용하도록 CR의 Prometheus 리시버 구성을 변경한다. 다음 예시는 타깃 할당기를 시작하는 방법을 보여 준다.

```yaml
apiVersion: opentelemetry.io/v1alpha1
kind: OpenTelemetryCollector
metadata:
  name: collector-with-ta
spec:
  mode: statefulset
  targetAllocator:
    enabled: true
  config: |
    receivers:
      prometheus:
        config:
          scrape_configs:
          - job_name: 'otel-collector'
            scrape_interval: 10s
            static_configs:
            - targets: [ '0.0.0.0:8888' ]
            metric_relabel_configs:
            - action: labeldrop
              regex: (id|name)
              replacement: $$1
            - action: labelmap
              regex: label_(.+)
              replacement: $$1

    exporters:
      # NOTE: Prior to v0.86.0 use `logging` instead of `debug`.
      debug:

    service:
      pipelines:
        metrics:
          receivers: [prometheus]
          processors: []
          exporters: [debug]
```

내부적으로 오픈텔레메트리 오퍼레이터는 조정(reconciliation) 후 컬렉터의 구성을 다음과 같이 변환한다.

```yaml
receivers:
  prometheus:
    config:
      scrape_configs:
        - job_name: otel-collector
          scrape_interval: 10s
          http_sd_configs:
            - url: http://collector-with-ta-targetallocator:80/jobs/otel-collector/targets?collector_id=$POD_NAME
          metric_relabel_configs:
            - action: labeldrop
              regex: (id|name)
              replacement: $$1
            - action: labelmap
              regex: label_(.+)
              replacement: $$1

exporters:
  debug:

service:
  pipelines:
    metrics:
      receivers: [prometheus]
      processors: []
      exporters: [debug]
```

오퍼레이터가 `scrape_configs` 섹션에서 기존 서비스 디스커버리 구성(예: `static_configs`, `file_sd_configs` 등)을 모두 제거하고, 자신이 프로비저닝한 타깃 할당기 인스턴스를 가리키는 `http_sd_configs` 구성을 추가하는 것을 볼 수 있다.

타깃 할당기에 대한 더 자세한 정보는 [TargetAllocator](https://github.com/open-telemetry/opentelemetry-operator/tree/main/cmd/otel-allocator)를 참고한다.
