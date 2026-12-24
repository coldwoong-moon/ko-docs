<!-- 원문: https://opentelemetry.io/docs/collector/scaling/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 컬렉터 확장하기

오픈텔레메트리 컬렉터로 관측 가능성 파이프라인을 계획할 때는 텔레메트리 수집이 늘어남에 따라 파이프라인을 확장할 방법을 고려해야 한다.

다음 절에서는 어떤 컴포넌트를 확장할지, 언제 확장해야 하는지 판단하는 방법, 계획을 실행하는 방법을 논의하며 계획 단계를 안내한다.

## 무엇을 확장할 것인가 {#무엇을-확장할-것인가}

오픈텔레메트리 컬렉터는 단일 바이너리에서 모든 텔레메트리 시그널 타입을 처리하지만, 실제로는 타입마다 확장 요구가 다를 수 있고 서로 다른 확장 전략이 필요할 수 있다. 먼저 워크로드를 살펴보고 어떤 시그널 타입이 부하에서 가장 큰 비중을 차지할 것으로 예상되는지, 컬렉터가 어떤 형식을 수신할 것으로 예상되는지 파악한다. 예를 들어 스크레이핑 클러스터를 확장하는 것은 로그 리시버를 확장하는 것과 크게 다르다. 워크로드가 얼마나 탄력적인지도 생각해 본다. 하루 중 특정 시간에 피크가 있는가, 아니면 24시간 내내 부하가 비슷한가? 이러한 정보를 모으면 무엇을 확장해야 하는지 이해할 수 있다.

예를 들어 스크레이핑할 Prometheus 엔드포인트가 수백 개 있고, fluentd 인스턴스에서 매분 1테라바이트의 로그가 들어오며, 최신 마이크로서비스에서 일부 애플리케이션 메트릭과 트레이스가 OTLP 형식으로 도착한다고 가정한다. 이 시나리오에서는 각 시그널을 개별적으로 확장할 수 있는 아키텍처가 필요하다. Prometheus 리시버를 확장하려면 어떤 스크레이퍼가 어떤 엔드포인트를 맡을지 결정하기 위해 스크레이퍼 간의 조율이 필요하다. 반면 상태 비저장 로그 리시버는 필요에 따라 수평으로 확장할 수 있다. 메트릭과 트레이스용 OTLP 리시버를 세 번째 컬렉터 클러스터에 두면 장애를 격리하고, 바쁜 파이프라인을 재시작할 걱정 없이 더 빠르게 반복 작업을 할 수 있다. OTLP 리시버는 모든 텔레메트리 타입을 인제스트할 수 있으므로, 애플리케이션 메트릭과 트레이스를 같은 인스턴스에 두고 필요할 때 수평으로 확장할 수 있다.

## 언제 확장할 것인가 {#언제-확장할-것인가}

다시 말하지만 언제 확장하거나 축소할지 결정하려면 워크로드를 이해해야 한다. 다만 컬렉터가 방출하는 몇 가지 메트릭은 언제 조치를 취해야 하는지에 대한 좋은 단서를 준다.

memory_limiter 프로세서가 파이프라인의 일부일 때 컬렉터가 줄 수 있는 유용한 단서 하나는 `otelcol_processor_refused_spans` 메트릭이다. 이 프로세서를 사용하면 컬렉터가 사용할 수 있는 메모리의 양을 제한할 수 있다. 컬렉터는 이 프로세서에 구성된 최대량보다 약간 더 많이 소비할 수 있지만, 결국 memory_limiter가 새 데이터의 파이프라인 통과를 차단하고 그 사실을 이 메트릭에 기록한다. 다른 모든 텔레메트리 데이터 타입에도 같은 메트릭이 있다. 데이터가 파이프라인에 들어가는 것이 너무 자주 거부된다면 컬렉터 클러스터를 확장하는 것이 좋다. 노드 전체의 메모리 소비가 이 프로세서에 설정된 제한보다 현저히 낮아지면 축소할 수 있다.

계속 주시해야 할 또 다른 메트릭은 익스포터의 큐 크기와 관련된 `otelcol_exporter_queue_capacity`와 `otelcol_exporter_queue_size`이다. 컬렉터는 데이터를 보낼 워커를 사용할 수 있게 될 때까지 기다리는 동안 데이터를 메모리의 큐에 넣는다. 워커가 충분하지 않거나 백엔드가 너무 느리면 데이터가 큐에 쌓이기 시작한다. 큐가 용량에 도달하면(`otelcol_exporter_queue_size` > `otelcol_exporter_queue_capacity`) 데이터를 거부한다(`otelcol_exporter_enqueue_failed_spans`). 워커를 추가하면 대개 컬렉터가 더 많은 데이터를 내보내게 되는데, 이것이 반드시 원하는 결과는 아닐 수 있다([확장하지 말아야 할 때](#when-not-to-scale) 참고). 일반적인 지침은 큐 크기를 모니터링하다가 용량의 60-70%에 도달하면 확장을 고려하고, 지속적으로 낮으면 축소하되, 복원력을 위해 최소한의 레플리카 수(예: 3개)를 유지하는 것이다.

컴포넌트마다 다른 메트릭을 생성할 수 있으므로 사용하려는 컴포넌트에 익숙해지는 것도 좋다. 예를 들어 [로드 밸런싱 익스포터는 내보내기 작업에 대한 타이밍 정보를 기록](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/exporter/loadbalancingexporter#metrics)하며, 이를 히스토그램 `otelcol_loadbalancer_backend_latency`의 일부로 노출한다. 이 정보를 추출하여 모든 백엔드가 요청을 처리하는 데 비슷한 시간이 걸리는지 판단할 수 있다. 특정 백엔드만 느리다면 컬렉터 외부의 문제를 나타낼 수 있다.

Prometheus 리시버처럼 스크레이핑을 하는 리시버의 경우, 모든 대상의 스크레이핑을 마치는 데 걸리는 시간이 스크레이프 간격에 위험할 정도로 가까워지는 일이 잦아지면 스크레이핑을 확장하거나 샤딩해야 한다. 그럴 때가 스크레이퍼, 보통은 컬렉터의 새 인스턴스를 더 추가해야 할 때이다.

### 확장하지 말아야 할 때 {#확장하지-말아야-할-때}

언제 확장해야 하는지 아는 것만큼이나, 확장 작업이 아무런 이점도 가져오지 않을 것임을 나타내는 신호를 이해하는 것도 중요하다. 한 가지 예는 텔레메트리 데이터베이스가 부하를 감당하지 못하는 경우이다. 데이터베이스를 확장하지 않고 클러스터에 컬렉터만 추가하는 것은 도움이 되지 않는다. 마찬가지로 컬렉터와 백엔드 사이의 네트워크 연결이 포화 상태일 때 컬렉터를 더 추가하면 해로운 부작용이 생길 수 있다.

이번에도 이러한 상황을 알아차리는 한 가지 방법은 `otelcol_exporter_queue_size`와 `otelcol_exporter_queue_capacity` 메트릭을 살펴보는 것이다. 큐 크기가 계속 큐 용량에 가깝다면 데이터를 내보내는 속도가 데이터를 수신하는 속도보다 느리다는 신호이다. 큐 용량을 늘려 볼 수 있는데, 그러면 컬렉터가 더 많은 메모리를 소비하지만 텔레메트리 데이터를 영구적으로 버리지 않으면서 백엔드에 숨 돌릴 여유를 줄 수 있다. 그러나 큐 용량을 계속 늘려도 큐 크기가 같은 비율로 계속 증가한다면 컬렉터 외부를 살펴보아야 할 수도 있음을 나타낸다. 여기서 워커를 더 추가하는 것도 도움이 되지 않는다는 점에 유의해야 한다. 이미 높은 부하로 어려움을 겪고 있는 시스템에 더 큰 압박을 가할 뿐이다.

백엔드에 문제가 있을 수 있다는 또 다른 신호는 `otelcol_exporter_send_failed_spans` 메트릭의 증가이다. 이는 백엔드로 데이터를 보내는 데 영구적으로 실패했음을 나타낸다. 이런 일이 지속적으로 일어날 때 컬렉터를 확장하면 상황이 악화될 가능성이 높다.

## 어떻게 확장할 것인가 {#어떻게-확장할-것인가}

이 시점에서 파이프라인의 어느 부분을 확장해야 하는지 알고 있다. 확장과 관련하여 컴포넌트에는 상태 비저장(stateless), 스크레이퍼, 상태 저장(stateful)의 세 가지 유형이 있다.

대부분의 컬렉터 컴포넌트는 상태 비저장이다. 메모리에 일부 상태를 보관하더라도 확장 목적에는 관련이 없다.

Prometheus 리시버 같은 스크레이퍼는 외부 위치에서 텔레메트리 데이터를 가져오도록 구성된다. 그러면 리시버가 대상을 하나씩 스크레이핑하여 파이프라인에 데이터를 넣는다.

테일 샘플링 프로세서 같은 컴포넌트는 업무와 관련된 일부 상태를 메모리에 보관하므로 쉽게 확장할 수 없다. 이러한 컴포넌트는 확장하기 전에 신중한 검토가 필요하다.

### 상태 비저장 컬렉터 확장과 로드 밸런서 사용 {#상태-비저장-컬렉터-확장과-로드-밸런서-사용}

좋은 소식은 대부분의 경우 컬렉터를 확장하기가 쉽다는 것이다. 새 레플리카를 추가하고 로드 밸런서를 사용해 레플리카들 사이에 트래픽을 분산하기만 하면 된다.

다음과 같은 경우 로드 밸런서가 필수적이다.

- 단일 인스턴스에 과부하가 걸리지 않도록 들어오는 텔레메트리 트래픽을 여러 상태 비저장 컬렉터 인스턴스에 분산해야 할 때.
- 수집 파이프라인의 가용성과 내결함성을 높여야 할 때. 한 컬렉터 인스턴스에 장애가 발생하면 로드 밸런서가 정상 인스턴스로 트래픽을 돌릴 수 있다.
- 수요에 따라 컬렉터 계층을 수평으로 확장해야 할 때.

쿠버네티스 환경에서 운영할 때는 Istio나 Linkerd 같은 서비스 메시 또는 클라우드 제공업체의 로드 밸런서가 제공하는, 견고하고 바로 사용할 수 있는 로드 밸런싱 및 속도 제한 솔루션을 활용한다. 이러한 시스템은 트래픽 관리, 복원력, 관측 가능성을 위한 성숙한 기능을 제공하며, 이는 기본적인 부하 분산을 넘어서는 경우가 많다.

OTLP에서 흔히 볼 수 있듯이 gRPC를 사용해 데이터를 수신할 때는 gRPC를 이해하는 로드 밸런서(L7 로드 밸런서)를 사용한다. 표준 L4 로드 밸런서는 단일 백엔드 컬렉터 인스턴스에 지속적인 연결을 맺을 수 있는데, 그러면 클라이언트가 항상 같은 백엔드 컬렉터에 도달하게 되어 확장의 이점이 사라진다. 그래도 신뢰성을 염두에 두고 수집 파이프라인을 분할하는 것을 고려해야 한다. 예를 들어 워크로드가 쿠버네티스에서 실행된다면, 데몬셋(DaemonSet)을 사용해 워크로드와 같은 물리 노드에 컬렉터를 두고, 스토리지로 보내기 전에 데이터의 전처리를 담당하는 원격 중앙 컬렉터를 두는 것이 좋을 수 있다. 노드 수가 적고 파드 수가 많을 때는 사이드카가 더 적합할 수 있다. gRPC 전용 로드 밸런서 없이도 컬렉터 계층 간의 gRPC 연결에 대해 더 나은 로드 밸런싱을 얻을 수 있기 때문이다. 사이드카를 사용하면 데몬셋 파드 하나에 장애가 났을 때 노드의 모든 파드에 중요한 컴포넌트가 중단되는 것을 피할 수 있다는 점에서도 의미가 있다.

사이드카 패턴은 워크로드 파드에 컨테이너를 추가하는 것이다. [오픈텔레메트리 오퍼레이터](../platforms/kubernetes/operator/index.md)가 이를 자동으로 추가할 수 있다. 이렇게 하려면 오픈텔레메트리 컬렉터 CR이 필요하며, 오퍼레이터가 사이드카를 주입하도록 PodSpec이나 Pod에 애너테이션을 추가해야 한다.

```yaml
---
apiVersion: opentelemetry.io/v1alpha1
kind: OpenTelemetryCollector
metadata:
  name: sidecar-for-my-workload
spec:
  mode: sidecar
  config: |
    receivers:
      otlp:
        protocols:
          grpc:
            endpoint: 0.0.0.0:4317
    processors:

    exporters:
      # Note: Prior to v0.86.0 use the `logging` instead of `debug`.
      debug:

    service:
      pipelines:
        traces:
          receivers: [otlp]
          processors: []
          exporters: [debug]
---
apiVersion: v1
kind: Pod
metadata:
  name: my-microservice
  annotations:
    sidecar.opentelemetry.io/inject: 'true'
spec:
  containers:
    - name: my-microservice
      image: my-org/my-microservice:v0.0.0
      ports:
        - containerPort: 8080
          protocol: TCP
```

오퍼레이터를 거치지 않고 사이드카를 수동으로 추가하려는 경우의 예시는 다음과 같다.

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: my-microservice
spec:
  containers:
    - name: my-microservice
      image: my-org/my-microservice:v0.0.0
      ports:
        - containerPort: 8080
          protocol: TCP
    - name: sidecar
      image: ghcr.io/open-telemetry/opentelemetry-collector-releases/opentelemetry-collector:0.69.0
      ports:
        - containerPort: 8888
          name: metrics
          protocol: TCP
        - containerPort: 4317
          name: otlp-grpc
          protocol: TCP
      args:
        - --config=/conf/collector.yaml
      volumeMounts:
        - mountPath: /conf
          name: sidecar-conf
  volumes:
    - name: sidecar-conf
      configMap:
        name: sidecar-for-my-workload
        items:
          - key: collector.yaml
            path: collector.yaml
```

### 스크레이퍼 확장 {#스크레이퍼-확장}

host_metrics와 prometheus 리시버처럼 일부 리시버는 파이프라인에 넣을 텔레메트리 데이터를 능동적으로 가져온다. 호스트 메트릭을 가져오는 일은 일반적으로 확장 대상이 아니지만, Prometheus 리시버의 경우 수천 개의 엔드포인트를 스크레이핑하는 작업을 나누어야 할 수 있다. 그렇다고 단순히 같은 구성으로 인스턴스를 더 추가할 수는 없다. 각 컬렉터가 클러스터의 다른 모든 컬렉터와 같은 엔드포인트를 스크레이핑하려고 하여, 순서가 어긋난 샘플 같은 더 많은 문제를 일으키기 때문이다.

해결책은 컬렉터 인스턴스별로 엔드포인트를 샤딩하여, 컬렉터 레플리카를 추가하면 각 레플리카가 서로 다른 엔드포인트 집합을 처리하게 하는 것이다.

이를 수행하는 한 가지 방법은 컬렉터마다 구성 파일을 하나씩 두어 각 컬렉터가 자신과 관련된 엔드포인트만 발견하게 하는 것이다. 예를 들어 각 컬렉터가 쿠버네티스 네임스페이스 하나 또는 워크로드의 특정 레이블을 담당할 수 있다.

Prometheus 리시버를 확장하는 또 다른 방법은 [타깃 할당기(Target Allocator)](../platforms/kubernetes/operator/target-allocator.md)를 사용하는 것이다. 이는 오픈텔레메트리 오퍼레이터의 일부로 배포할 수 있는 별도의 바이너리로, 주어진 구성의 Prometheus 스크레이프 대상을 컬렉터 클러스터에 분산한다. 타깃 할당기를 사용하려면 다음과 같은 커스텀 리소스(CR)를 사용할 수 있다.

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

    exporters:
      # Note: Prior to v0.86.0 use the `logging` instead of `debug`.
      debug:

    service:
      pipelines:
        metrics:
          receivers: [prometheus]
          processors: []
          exporters: [debug]
```

조정(reconciliation)이 끝나면 오픈텔레메트리 오퍼레이터는 컬렉터의 구성을 다음과 같이 변환한다.

```yaml
exporters:
   # Note: Prior to v0.86.0 use the `logging` instead of `debug`.
   debug: null
 receivers:
   prometheus:
     config:
       global:
         scrape_interval: 1m
         scrape_timeout: 10s
         evaluation_interval: 1m
       scrape_configs:
       - job_name: otel-collector
         honor_timestamps: true
         scrape_interval: 10s
         scrape_timeout: 10s
         metrics_path: /metrics
         scheme: http
         follow_redirects: true
         http_sd_configs:
         - follow_redirects: false
           url: http://collector-with-ta-targetallocator:80/jobs/otel-collector/targets?collector_id=$POD_NAME
service:
   pipelines:
     metrics:
       exporters:
       - debug
       processors: []
       receivers:
       - prometheus
```

오퍼레이터가 `global` 섹션과 `new http_sd_configs`를 `otel-collector` 스크레이프 구성에 추가하여, 자신이 프로비저닝한 타깃 할당기 인스턴스를 가리키게 한 점에 주목한다. 이제 컬렉터를 확장하려면 CR의 “replicas” 속성을 변경하면 되며, 타깃 할당기가 컬렉터 인스턴스(파드)별로 사용자 정의 `http_sd_config`를 제공하여 그에 맞게 부하를 분산한다.

### 상태 저장 컬렉터 확장 {#상태-저장-컬렉터-확장}

일부 컴포넌트는 데이터를 메모리에 보관할 수 있어 확장하면 다른 결과를 낸다. 테일 샘플링 프로세서가 그런 경우로, 일정 기간 스팬을 메모리에 보관하다가 트레이스가 완료된 것으로 간주될 때만 샘플링 결정을 평가한다. 레플리카를 더 추가하여 컬렉터 클러스터를 확장하면 서로 다른 컬렉터가 특정 트레이스의 스팬을 수신하게 되고, 각 컬렉터가 해당 트레이스를 샘플링해야 하는지 평가하면서 서로 다른 답을 낼 수 있다. 이 동작은 트레이스에 스팬이 누락되는 결과로 이어져, 해당 트랜잭션에서 일어난 일을 잘못 나타내게 된다.

스팬-메트릭(span-to-metrics) 프로세서를 사용해 서비스 메트릭을 생성할 때도 비슷한 상황이 발생한다. 서로 다른 컬렉터가 같은 서비스와 관련된 데이터를 수신하면 서비스 이름을 기준으로 한 집계가 부정확해진다.

이를 해결하기 위해 테일 샘플링이나 스팬-메트릭 처리를 수행하는 컬렉터 앞에 로드 밸런싱 익스포터를 포함하는 컬렉터 계층을 배포할 수 있다. 로드 밸런싱 익스포터는 트레이스 ID나 서비스 이름을 일관되게 해싱하여 해당 트레이스의 스팬을 어느 컬렉터 백엔드가 수신해야 하는지 결정한다. 로드 밸런싱 익스포터가 쿠버네티스 헤드리스 서비스처럼 주어진 DNS A 항목 뒤에 있는 호스트 목록을 사용하도록 구성할 수 있다. 그 서비스를 뒷받침하는 디플로이먼트가 확장되거나 축소되면 로드 밸런싱 익스포터는 결국 업데이트된 호스트 목록을 보게 된다. 또는 로드 밸런싱 익스포터가 사용할 정적 호스트 목록을 지정할 수 있다. 레플리카 수를 늘려 로드 밸런싱 익스포터로 구성된 컬렉터 계층을 확장할 수 있다. 각 컬렉터가 서로 다른 시점에 DNS 쿼리를 실행할 수 있어 잠시 동안 클러스터 뷰에 차이가 생길 수 있다는 점에 유의한다. 탄력성이 매우 높은 환경에서는 클러스터 뷰가 짧은 시간 동안만 달라지도록 간격 값을 낮추는 것을 권장한다.

다음은 DNS A 레코드(observability 네임스페이스의 쿠버네티스 서비스 otelcol)를 백엔드 정보의 입력으로 사용하는 구성 예시이다.

```yaml
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317

processors:

exporters:
  load_balancing:
    protocol:
      otlp:
    resolver:
      dns:
        hostname: otelcol.observability.svc.cluster.local

service:
  pipelines:
    traces:
      receivers:
        - otlp
      processors: []
      exporters:
        - load_balancing
```
