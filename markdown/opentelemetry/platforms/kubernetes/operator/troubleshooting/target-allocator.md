<!-- 원문: https://opentelemetry.io/docs/platforms/kubernetes/operator/troubleshooting/target-allocator/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 타깃 할당기

[오픈텔레메트리 오퍼레이터](../index.md)에서 [타깃 할당기(Target Allocator)](../target-allocator.md) 서비스 디스커버리를 활성화했는데 타깃 할당기가 스크레이프 대상을 검색하지 못한다면, 무슨 일이 일어나고 있는지 이해하고 정상 작동을 복구하는 데 도움이 되는 몇 가지 문제 해결 단계를 수행할 수 있다.

## 문제 해결 단계 {#문제-해결-단계}

### 모든 리소스를 쿠버네티스에 배포했는가? {#모든-리소스를-쿠버네티스에-배포했는가}

첫 단계로, 관련된 모든 리소스를 쿠버네티스 클러스터에 배포했는지 확인한다.

### 메트릭이 실제로 스크레이핑되고 있는지 알고 있는가? {#메트릭이-실제로-스크레이핑되고-있는지-알고-있는가}

모든 리소스를 쿠버네티스에 배포한 후, 타깃 할당기가 [`ServiceMonitor`](https://prometheus-operator.dev/docs/getting-started/design/#servicemonitor)나 [PodMonitor][]에서 스크레이프 대상을 검색하고 있는지 확인한다.

다음과 같은 `ServiceMonitor` 정의가 있다고 가정한다.

```yaml
apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
  name: sm-example
  namespace: opentelemetry
  labels:
    app.kubernetes.io/name: py-prometheus-app
    release: prometheus
spec:
  selector:
    matchLabels:
      app: my-app
  namespaceSelector:
    matchNames:
      - opentelemetry
  endpoints:
    - port: prom
      path: /metrics
    - port: py-client-port
      interval: 15s
    - port: py-server-port
```

다음과 같은 `Service` 정의가 있다.

```yaml
apiVersion: v1
kind: Service
metadata:
  name: py-prometheus-app
  namespace: opentelemetry
  labels:
    app: my-app
    app.kubernetes.io/name: py-prometheus-app
spec:
  selector:
    app: my-app
    app.kubernetes.io/name: py-prometheus-app
  ports:
    - name: prom
      port: 8080
```

그리고 다음과 같은 `OpenTelemetryCollector` 정의가 있다.

```yaml
apiVersion: opentelemetry.io/v1beta1
kind: OpenTelemetryCollector
metadata:
  name: otelcol
  namespace: opentelemetry
spec:
  mode: statefulset
  targetAllocator:
    enabled: true
    serviceAccount: opentelemetry-targetallocator-sa
    prometheusCR:
      enabled: true
      podMonitorSelector: {}
      serviceMonitorSelector: {}
  config:
    receivers:
      otlp:
        protocols:
          grpc: {}
          http: {}
      prometheus:
        config:
          scrape_configs:
            - job_name: 'otel-collector'
              scrape_interval: 10s
              static_configs:
                - targets: ['0.0.0.0:8888']
    exporters:
      debug:
        verbosity: detailed

    service:
      pipelines:
        traces:
          receivers: [otlp]
          exporters: [debug]
        metrics:
          receivers: [otlp, prometheus]
          exporters: [debug]
        logs:
          receivers: [otlp]
          exporters: [debug]
```

먼저 타깃 할당기 서비스를 노출할 수 있도록 쿠버네티스에서 `port-forward`를 설정한다.

```shell
kubectl port-forward svc/otelcol-targetallocator -n opentelemetry 8080:80
```

여기서 `otelcol-targetallocator`는 `OpenTelemetryCollector` CR의 `metadata.name` 값에 `-targetallocator` 접미사를 이어 붙인 것이고, `opentelemetry`는 `OpenTelemetryCollector` CR이 배포된 네임스페이스이다.

!!! tip

    다음을 실행해 서비스 이름을 얻을 수도 있다.

    ```shell
    kubectl get svc -l app.kubernetes.io/component=opentelemetry-targetallocator -n <namespace>
    ```


다음으로 타깃 할당기에 등록된 작업 목록을 가져온다.

```shell
curl localhost:8080/jobs | jq
```

샘플 출력은 다음과 같아야 한다.

```json
{
  "serviceMonitor/opentelemetry/sm-example/1": {
    "_link": "/jobs/serviceMonitor%2Fopentelemetry%2Fsm-example%2F1/targets"
  },
  "serviceMonitor/opentelemetry/sm-example/2": {
    "_link": "/jobs/serviceMonitor%2Fopentelemetry%2Fsm-example%2F2/targets"
  },
  "otel-collector": {
    "_link": "/jobs/otel-collector/targets"
  },
  "serviceMonitor/opentelemetry/sm-example/0": {
    "_link": "/jobs/serviceMonitor%2Fopentelemetry%2Fsm-example%2F0/targets"
  },
  "podMonitor/opentelemetry/pm-example/0": {
    "_link": "/jobs/podMonitor%2Fopentelemetry%2Fpm-example%2F0/targets"
  }
}
```

여기서 `serviceMonitor/opentelemetry/sm-example/0`은 `ServiceMonitor`가 선택한 `Service` 포트 중 하나를 나타낸다.

- `opentelemetry`는 `ServiceMonitor` 리소스가 있는 네임스페이스이다.
- `sm-example`은 `ServiceMonitor`의 이름이다.
- `0`은 `ServiceMonitor`와 `Service` 사이에서 일치한 포트 엔드포인트 중 하나이다.

마찬가지로 `PodMonitor`는 `curl` 출력에 `podMonitor/opentelemetry/pm-example/0`으로 나타난다.

이는 스크레이프 구성 검색이 작동하고 있음을 알려 주므로 좋은 소식이다!

`otel-collector` 항목이 무엇인지 궁금할 수도 있다. 이 항목은 `OpenTelemetryCollector` 리소스(이름은 `otel-collector`)의 `spec.config.receivers.prometheusReceiver`에 자체 스크레이프가 활성화되어 있기 때문에 나타난다.

```yaml
prometheus:
  config:
    scrape_configs:
      - job_name: 'otel-collector'
        scrape_interval: 10s
        static_configs:
          - targets: ['0.0.0.0:8888']
```

위 `_link` 출력 값에 대해 `curl`을 실행하면 `serviceMonitor/opentelemetry/sm-example/0`을 더 자세히 들여다보고 어떤 스크레이프 대상이 선택되는지 확인할 수 있다.

```shell
curl localhost:8080/jobs/serviceMonitor%2Fopentelemetry%2Fsm-example%2F0/targets | jq
```

샘플 출력:

```json
{
  "otelcol-collector-0": {
    "_link": "/jobs/serviceMonitor%2Fopentelemetry%2Fsm-example%2F0/targets?collector_id=otelcol-collector-0",
    "targets": [
      {
        "targets": ["10.244.0.11:8080"],
        "labels": {
          "__meta_kubernetes_endpointslice_port_name": "prom",
          "__meta_kubernetes_pod_labelpresent_app_kubernetes_io_name": "true",
          "__meta_kubernetes_endpointslice_port_protocol": "TCP",
          "__meta_kubernetes_endpointslice_address_target_name": "py-prometheus-app-575cfdd46-nfttj",
          "__meta_kubernetes_endpointslice_annotation_endpoints_kubernetes_io_last_change_trigger_time": "2024-06-21T20:01:37Z",
          "__meta_kubernetes_endpointslice_labelpresent_app_kubernetes_io_name": "true",
          "__meta_kubernetes_pod_name": "py-prometheus-app-575cfdd46-nfttj",
          "__meta_kubernetes_pod_controller_name": "py-prometheus-app-575cfdd46",
          "__meta_kubernetes_pod_label_app_kubernetes_io_name": "py-prometheus-app",
          "__meta_kubernetes_endpointslice_address_target_kind": "Pod",
          "__meta_kubernetes_pod_node_name": "otel-target-allocator-talk-control-plane",
          "__meta_kubernetes_pod_labelpresent_pod_template_hash": "true",
          "__meta_kubernetes_endpointslice_label_kubernetes_io_service_name": "py-prometheus-app",
          "__meta_kubernetes_endpointslice_annotationpresent_endpoints_kubernetes_io_last_change_trigger_time": "true",
          "__meta_kubernetes_service_name": "py-prometheus-app",
          "__meta_kubernetes_pod_ready": "true",
          "__meta_kubernetes_pod_labelpresent_app": "true",
          "__meta_kubernetes_pod_controller_kind": "ReplicaSet",
          "__meta_kubernetes_endpointslice_labelpresent_app": "true",
          "__meta_kubernetes_pod_container_image": "otel-target-allocator-talk:0.1.0-py-prometheus-app",
          "__address__": "10.244.0.11:8080",
          "__meta_kubernetes_service_label_app_kubernetes_io_name": "py-prometheus-app",
          "__meta_kubernetes_pod_uid": "495d47ee-9a0e-49df-9b41-fe9e6f70090b",
          "__meta_kubernetes_endpointslice_port": "8080",
          "__meta_kubernetes_endpointslice_label_endpointslice_kubernetes_io_managed_by": "endpointslice-controller.k8s.io",
          "__meta_kubernetes_endpointslice_label_app": "my-app",
          "__meta_kubernetes_service_labelpresent_app_kubernetes_io_name": "true",
          "__meta_kubernetes_pod_host_ip": "172.24.0.2",
          "__meta_kubernetes_namespace": "opentelemetry",
          "__meta_kubernetes_endpointslice_endpoint_conditions_serving": "true",
          "__meta_kubernetes_endpointslice_labelpresent_kubernetes_io_service_name": "true",
          "__meta_kubernetes_endpointslice_endpoint_conditions_ready": "true",
          "__meta_kubernetes_service_annotation_kubectl_kubernetes_io_last_applied_configuration": "{\"apiVersion\":\"v1\",\"kind\":\"Service\",\"metadata\":{\"annotations\":{},\"labels\":{\"app\":\"my-app\",\"app.kubernetes.io/name\":\"py-prometheus-app\"},\"name\":\"py-prometheus-app\",\"namespace\":\"opentelemetry\"},\"spec\":{\"ports\":[{\"name\":\"prom\",\"port\":8080}],\"selector\":{\"app\":\"my-app\",\"app.kubernetes.io/name\":\"py-prometheus-app\"}}}\n",
          "__meta_kubernetes_endpointslice_endpoint_conditions_terminating": "false",
          "__meta_kubernetes_pod_container_port_protocol": "TCP",
          "__meta_kubernetes_pod_phase": "Running",
          "__meta_kubernetes_pod_container_name": "my-app",
          "__meta_kubernetes_pod_container_port_name": "prom",
          "__meta_kubernetes_pod_ip": "10.244.0.11",
          "__meta_kubernetes_service_annotationpresent_kubectl_kubernetes_io_last_applied_configuration": "true",
          "__meta_kubernetes_service_labelpresent_app": "true",
          "__meta_kubernetes_endpointslice_address_type": "IPv4",
          "__meta_kubernetes_service_label_app": "my-app",
          "__meta_kubernetes_pod_label_app": "my-app",
          "__meta_kubernetes_pod_container_port_number": "8080",
          "__meta_kubernetes_endpointslice_name": "py-prometheus-app-bwbvn",
          "__meta_kubernetes_pod_label_pod_template_hash": "575cfdd46",
          "__meta_kubernetes_endpointslice_endpoint_node_name": "otel-target-allocator-talk-control-plane",
          "__meta_kubernetes_endpointslice_labelpresent_endpointslice_kubernetes_io_managed_by": "true",
          "__meta_kubernetes_endpointslice_label_app_kubernetes_io_name": "py-prometheus-app"
        }
      }
    ]
  }
}
```

위 출력의 `_link` 필드에 있는 쿼리 매개변수 `collector_id`는 이 대상들이 `otelcol-collector-0`(`OpenTelemetryCollector` 리소스를 위해 생성된 `StatefulSet`의 이름)에 속한다는 것을 나타낸다.

!!! note

    `/jobs` 엔드포인트에 대한 자세한 내용은 [타깃 할당기 readme](https://github.com/open-telemetry/opentelemetry-operator/blob/main/docs/target-allocator/README.md#endpoints)를 참고한다.


### 타깃 할당기가 활성화되어 있는가? Prometheus 서비스 디스커버리가 활성화되어 있는가? {#타깃-할당기가-활성화되어-있는가-prometheus-서비스-디스커버리가-활성화되어-있는가}

위 `curl` 명령이 예상한 `ServiceMonitor`와 `PodMonitor` 목록을 보여 주지 않는다면, 해당 값을 채우는 기능이 켜져 있는지 확인해야 한다.

기억해야 할 점은 `OpenTelemetryCollector` CR에 `targetAllocator` 섹션을 포함했다고 해서 활성화되는 것은 아니라는 것이다. 명시적으로 활성화해야 한다. 또한 [Prometheus 서비스 디스커버리](https://github.com/open-telemetry/opentelemetry-operator/blob/main/docs/target-allocator/README.md#discovery-of-prometheus-custom-resources)를 사용하려면 이 역시 명시적으로 활성화해야 한다.

- `spec.targetAllocator.enabled`를 `true`로 설정한다
- `spec.targetAllocator.prometheusCR.enabled`를 `true`로 설정한다

그러면 `OpenTelemetryCollector` 리소스는 다음과 같은 모습이 된다.

```yaml
apiVersion: opentelemetry.io/v1beta1
kind: OpenTelemetryCollector
metadata:
  name: otelcol
  namespace: opentelemetry
spec:
  mode: statefulset
  targetAllocator:
    enabled: true
    serviceAccount: opentelemetry-targetallocator-sa
    prometheusCR:
      enabled: true
```

전체 `OpenTelemetryCollector` [리소스 정의는 "메트릭이 실제로 스크레이핑되고 있는지 알고 있는가?"](#do-you-know-if-metrics-are-actually-being-scraped)를 참고한다.

### ServiceMonitor(또는 PodMonitor) 셀렉터를 구성했는가? {#servicemonitor또는-podmonitor-셀렉터를-구성했는가}

[`ServiceMonitor`](https://observability.thomasriley.co.uk/prometheus/configuring-prometheus/using-service-monitors/) 셀렉터를 구성했다면, 타깃 할당기는 [`serviceMonitorSelector`](https://github.com/open-telemetry/opentelemetry-operator/blob/main/docs/api/targetallocators.md#targetallocatorspecprometheuscrservicemonitorselector)의 값과 일치하는 `metadata.label`을 가진 `ServiceMonitors`만 찾는다는 뜻이다.

다음 예시처럼 타깃 할당기에 [`serviceMonitorSelector`](https://github.com/open-telemetry/opentelemetry-operator/blob/main/docs/api/targetallocators.md#targetallocatorspecprometheuscrservicemonitorselector)를 구성했다고 가정한다.

```yaml
apiVersion: opentelemetry.io/v1beta1
kind: OpenTelemetryCollector
metadata:
  name: otelcol
  namespace: opentelemetry
spec:
  mode: statefulset
  targetAllocator:
    enabled: true
    serviceAccount: opentelemetry-targetallocator-sa
    prometheusCR:
      enabled: true
      serviceMonitorSelector:
        matchLabels:
          app: my-app
```

`spec.targetAllocator.prometheusCR.serviceMonitorSelector.matchLabels`의 값을 `app: my-app`으로 설정하면, `ServiceMonitor` 리소스도 `metadata.labels`에 같은 값을 가져야 한다.

```yaml
apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
  name: sm-example
  labels:
    app: my-app
    release: prometheus
spec:
```

전체 `ServiceMonitor` [리소스 정의는 "메트릭이 실제로 스크레이핑되고 있는지 알고 있는가?"](#do-you-know-if-metrics-are-actually-being-scraped)를 참고한다.

이 경우 `OpenTelemetryCollector` 리소스의 `prometheusCR.serviceMonitorSelector.matchLabels`는 앞의 예시에서 본 `app: my-app` 레이블을 가진 `ServiceMonitors`만 찾는다.

`ServiceMonitor` 리소스에 해당 레이블이 없으면 타깃 할당기는 그 `ServiceMonitor`에서 스크레이프 대상을 검색하지 못한다.

!!! tip

    [PodMonitor][]를 사용하는 경우에도 마찬가지이다. 이때는 `serviceMonitorSelector` 대신 [`podMonitorSelector`](https://github.com/open-telemetry/opentelemetry-operator/blob/main/docs/api/targetallocators.md#targetallocatorspecprometheuscr)를 사용한다.


### serviceMonitorSelector 및/또는 podMonitorSelector 구성을 아예 빠뜨렸는가? {#servicemonitorselector-및또는-podmonitorselector-구성을-아예-빠뜨렸는가}

["ServiceMonitor 또는 PodMonitor 셀렉터를 구성했는가"](#did-you-configure-a-servicemonitor-or-podmonitor-selector)에서 언급했듯이, `serviceMonitorSelector`와 `podMonitorSelector`에 일치하지 않는 값을 설정하면 타깃 할당기가 각각 `ServiceMonitors`와 `PodMonitors`에서 스크레이프 대상을 검색하지 못한다.

마찬가지로 `OpenTelemetryCollector` CR의 [`v1beta1`](https://github.com/open-telemetry/opentelemetry-operator/blob/main/docs/api/opentelemetrycollectors.md#opentelemetryiov1beta1)에서 이 구성을 아예 빠뜨려도 타깃 할당기가 `ServiceMonitors`와 `PodMonitors`에서 스크레이프 대상을 검색하지 못한다.

`OpenTelemetryOperator`의 `v1beta1`부터는 사용할 의도가 없더라도 다음과 같이 `serviceMonitorSelector`와 `podMonitorSelector`를 반드시 포함해야 한다.

```yaml
prometheusCR:
  enabled: true
  podMonitorSelector: {}
  serviceMonitorSelector: {}
```

이 구성은 모든 `PodMonitor` 및 `ServiceMonitor` 리소스와 일치한다는 뜻이다. [전체 OpenTelemetryCollector 정의는 "메트릭이 실제로 스크레이핑되고 있는지 알고 있는가?"](#do-you-know-if-metrics-are-actually-being-scraped)를 참고한다.

### ServiceMonitor와 Service(또는 PodMonitor와 Pod)의 레이블, 네임스페이스, 포트가 일치하는가? {#servicemonitor와-service또는-podmonitor와-pod의-레이블-네임스페이스-포트가-일치하는가}

`ServiceMonitor`는 다음 항목이 일치하는 쿠버네티스 [서비스](https://kubernetes.io/docs/concepts/services-networking/service/)를 선택하도록 구성된다.

- 레이블
- 네임스페이스(선택 사항)
- 포트(엔드포인트)

다음과 같은 `ServiceMonitor`가 있다고 가정한다.

```yaml
apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
  name: sm-example
  labels:
    app: my-app
    release: prometheus
spec:
  selector:
    matchLabels:
      app: my-app
  namespaceSelector:
    matchNames:
      - opentelemetry
  endpoints:
    - port: prom
      path: /metrics
    - port: py-client-port
      interval: 15s
    - port: py-server-port
```

위 `ServiceMonitor`는 다음 조건을 만족하는 서비스를 찾는다.

- `app: my-app` 레이블이 있다
- `opentelemetry`라는 네임스페이스에 있다
- `prom`, `py-client-port` *또는* `py-server-port`라는 이름의 포트가 있다

예를 들어 다음 `Service` 리소스는 위 기준과 일치하므로 `ServiceMonitor`가 선택한다.

```yaml
apiVersion: v1
kind: Service
metadata:
  name: py-prometheus-app
  namespace: opentelemetry
  labels:
    app: my-app
    app.kubernetes.io/name: py-prometheus-app
spec:
  selector:
    app: my-app
    app.kubernetes.io/name: py-prometheus-app
  ports:
    - name: prom
      port: 8080
```

다음 `Service` 리소스는 선택되지 않는다. `ServiceMonitor`는 `prom`, `py-client-port` *또는* `py-server-port`라는 이름의 포트를 찾는데, 이 서비스의 포트 이름은 `bleh`이기 때문이다.

```yaml
apiVersion: v1
kind: Service
metadata:
  name: py-prometheus-app
  namespace: opentelemetry
  labels:
    app: my-app
    app.kubernetes.io/name: py-prometheus-app
spec:
  selector:
    app: my-app
    app.kubernetes.io/name: py-prometheus-app
  ports:
    - name: bleh
      port: 8080
```

!!! tip

    `PodMonitor`를 사용하는 경우에도 마찬가지이지만, 레이블, 네임스페이스, 이름이 지정된 포트가 일치하는 쿠버네티스 파드를 선택한다는 점이 다르다.


[`podMonitorSelector`]: https://github.com/open-telemetry/opentelemetry-operator/blob/main/docs/api/targetallocators.md#targetallocatorspecprometheuscr
[PodMonitor]: https://prometheus-operator.dev/docs/developer/getting-started/#using-podmonitors
