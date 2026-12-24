<!-- 원문: https://opentelemetry.io/docs/collector/deploy/gateway/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 게이트웨이 배포 패턴

게이트웨이 컬렉터 배포 패턴은 애플리케이션이나 다른 컬렉터가 단일 [OTLP](https://opentelemetry.io/docs/specs/otlp/) 엔드포인트로 텔레메트리 시그널을 보내는 방식으로 이루어진다. 이 엔드포인트는 독립형 서비스로(예: 쿠버네티스 디플로이먼트에서) 실행되는 하나 이상의 컬렉터 인스턴스가 제공한다. 일반적으로 클러스터별, 데이터 센터별 또는 리전별로 엔드포인트가 제공된다.

일반적으로 별도 개발 없이 바로 쓸 수 있는 로드 밸런서를 사용해 컬렉터들 사이에 부하를 분산할 수 있다. 이 단일 계층 패턴에서 로드 밸런서는 컬렉터 인스턴스의 외부에 있다.

![애플리케이션이 외부 로드 밸런서를 통해 컬렉터 레플리카로, 이어서 백엔드로 OTLP를 보내는 단일 계층 게이트웨이](../../../../opentelemetry/collector/img/otel-gateway-sdk.svg)

텔레메트리 데이터를 특정 컬렉터에서 처리해야 하는 사용 사례에서는 2계층 구성을 사용한다. 첫 번째 계층의 컬렉터에는 [트레이스 ID/서비스 이름을 인식하는 로드 밸런싱 익스포터][lb-exporter]로 구성된 파이프라인이 있다. 두 번째 계층에서는 각 컬렉터가 자신에게 지정되어 보내질 수 있는 텔레메트리를 수신하고 처리한다. 예를 들어 첫 번째 계층에서 로드 밸런싱 익스포터를 사용해 [테일 샘플링 프로세서][tailsample-processor]로 구성된 두 번째 계층 컬렉터로 데이터를 보내면, 특정 트레이스의 모든 스팬이 테일 샘플링 정책이 적용되는 동일한 컬렉터 인스턴스에 도달한다.

다음 다이어그램은 이 2계층 구성을 보여 준다. 앞의 다이어그램에 있는 외부 로드 밸런서와 달리, 여기서 **Load Balancer**로 표시된 컴포넌트는 로드 밸런싱 익스포터를 실행하는 첫 번째 계층 컬렉터이다.

![애플리케이션이 로드 밸런싱 익스포터를 사용하는 첫 번째 계층 컬렉터로 OTLP를 보내고, 이 컬렉터가 두 번째 계층 컬렉터 레플리카로, 이어서 백엔드로 라우팅하는 2계층 게이트웨이](../../../../opentelemetry/collector/img/otel-gateway-lb-sdk.svg)

1. 앱에서 SDK가 OTLP 데이터를 중앙 위치로 보내도록 구성된다.
2. 첫 번째 계층 컬렉터는 로드 밸런싱 익스포터를 사용해 두 번째 계층 컬렉터 그룹에 시그널을 분산하도록 구성된다.
3. 두 번째 계층 컬렉터는 텔레메트리 데이터를 하나 이상의 백엔드로 보낸다.

## 예시 {#예시}

다음 예시는 일반적인 컴포넌트로 게이트웨이 컬렉터를 구성하는 방법을 보여 준다.

### "바로 쓸 수 있는" 로드 밸런서로서의 NGINX {#바로-쓸-수-있는-로드-밸런서로서의-nginx}

세 개의 컬렉터(`collector1`, `collector2`, `collector3`)가 구성되어 있고 NGINX를 사용해 이들 사이에 트래픽을 로드 밸런싱하려 한다면 다음 구성을 사용할 수 있다.

```nginx
server {
    listen 4317 http2;
    server_name _;

    location / {
            grpc_pass      grpc://collector4317;
            grpc_next_upstream     error timeout invalid_header http_500;
            grpc_connect_timeout   2;
            grpc_set_header        Host            $host;
            grpc_set_header        X-Real-IP       $remote_addr;
            grpc_set_header        X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}

server {
    listen 4318;
    server_name _;

    location / {
            proxy_pass      http://collector4318;
            proxy_redirect  off;
            proxy_next_upstream     error timeout invalid_header http_500;
            proxy_connect_timeout   2;
            proxy_set_header        Host            $host;
            proxy_set_header        X-Real-IP       $remote_addr;
            proxy_set_header        X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}

upstream collector4317 {
    server collector1:4317;
    server collector2:4317;
    server collector3:4317;
}

upstream collector4318 {
    server collector1:4318;
    server collector2:4318;
    server collector3:4318;
}
```

### 로드 밸런싱 익스포터 {#로드-밸런싱-익스포터}

중앙 집중식 컬렉터 배포 패턴의 구체적인 예로 먼저 로드 밸런싱 익스포터를 살펴본다. 여기에는 두 가지 주요 구성 필드가 있다.

- `resolver`는 다운스트림 컬렉터나 백엔드를 찾을 위치를 결정한다. 여기에 `static` 하위 키를 사용하면 컬렉터 URL을 수동으로 나열해야 한다. 지원되는 다른 리졸버는 DNS 리졸버로, 주기적으로 업데이트를 확인하고 IP 주소를 해석한다. 이 리졸버 타입에서 `hostname` 하위 키는 IP 주소 목록을 얻기 위해 쿼리할 호스트 이름을 지정한다.
- `routing_key` 필드는 스팬을 특정 다운스트림 컬렉터로 라우팅한다. 이 필드를 `traceID`로 설정하면 로드 밸런싱 익스포터가 스팬의 `traceID`를 기준으로 스팬을 내보낸다. 반면 `routing_key`에 `service`를 사용하면 서비스 이름을 기준으로 스팬을 내보낸다. 이 라우팅은 [스팬 메트릭 커넥터][spanmetrics-connector] 같은 커넥터를 사용할 때 유용하다. 한 서비스의 모든 스팬이 메트릭 수집을 위해 동일한 다운스트림 컬렉터로 전송되어 정확한 집계가 보장되기 때문이다.

OTLP 엔드포인트를 제공하는 첫 번째 계층 컬렉터는 다음과 같이 구성한다.

=== "Static"

    ```yaml
    receivers:
      otlp:
        protocols:
          grpc:
            endpoint: 0.0.0.0:4317

    exporters:
      load_balancing:
        protocol:
          otlp:
            tls:
              insecure: true
        resolver:
          static:
            hostnames:
              - collector-1.example.com:4317
              - collector-2.example.com:5317
              - collector-3.example.com

    service:
      pipelines:
        traces:
          receivers: [otlp]
          exporters: [load_balancing]
    ```

=== "DNS"

    ```yaml
    receivers:
      otlp:
        protocols:
          grpc:
            endpoint: 0.0.0.0:4317

    exporters:
      load_balancing:
        protocol:
          otlp:
            tls:
              insecure: true
        resolver:
          dns:
            hostname: collectors.example.com

    service:
      pipelines:
        traces:
          receivers: [otlp]
          exporters: [load_balancing]
    ```

=== "DNS with service"

    ```yaml
    receivers:
      otlp:
        protocols:
          grpc:
            endpoint: 0.0.0.0:4317

    exporters:
      load_balancing:
        routing_key: service
        protocol:
          otlp:
            tls:
              insecure: true
        resolver:
          dns:
            hostname: collectors.example.com
            port: 5317

    service:
      pipelines:
        traces:
          receivers: [otlp]
          exporters: [load_balancing]
    ```


로드 밸런싱 익스포터는 `otelcol_loadbalancer_num_backends`와 `otelcol_loadbalancer_backend_latency`를 포함한 [메트릭](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/exporter/loadbalancingexporter#metrics)을 방출하며, 이를 사용해 OTLP 엔드포인트를 제공하는 컬렉터의 상태와 성능을 모니터링할 수 있다.

## 장단점 {#장단점}

장점:

- 자격 증명을 중앙에서 관리하는 것과 같은 관심사의 분리
- 중앙 집중식 정책 관리(예: 특정 로그 필터링 또는 샘플링)

단점:

- 유지 관리해야 하고 장애가 날 수 있는 요소가 하나 더 늘어난다(복잡성)
- 컬렉터가 연쇄적으로 연결된 경우 지연 시간이 늘어난다
- 전체 리소스 사용량이 높아진다(비용)

[lb-exporter]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/exporter/loadbalancingexporter
[tailsample-processor]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/tailsamplingprocessor
[spanmetrics-connector]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/connector/spanmetricsconnector

## 여러 컬렉터와 단일 작성자 원칙 {#여러-컬렉터와-단일-작성자-원칙}

OTLP 내의 모든 메트릭 데이터 스트림은 [단일 작성자(single writer)](https://opentelemetry.io/docs/specs/otel/metrics/data-model/#single-writer)를 가져야 한다. 게이트웨이 구성으로 여러 컬렉터를 배포할 때는 모든 메트릭 데이터 스트림이 단일 작성자와 전역적으로 고유한 식별자를 갖도록 해야 한다.

### 잠재적인 문제 {#잠재적인-문제}

여러 애플리케이션이 같은 데이터를 수정하거나 보고하면서 동시에 접근하면 데이터 손실이나 데이터 품질 저하가 발생할 수 있다. 예를 들어 리소스가 고유하게 식별되지 않아 서로 다른 소스가 서로를 덮어쓸 수 있는 경우, 같은 리소스에 대해 여러 소스에서 온 일관되지 않은 데이터를 보게 될 수 있다.

이런 일이 일어나고 있는지 어느 정도 파악할 수 있게 해 주는 패턴이 데이터에 나타난다. 예를 들어 육안으로 살펴볼 때 같은 시계열에 설명할 수 없는 간격이나 급격한 변화가 있다면, 여러 컬렉터가 같은 샘플을 보내고 있다는 단서일 수 있다. 백엔드에서 오류가 보일 수도 있다. 예를 들어 Prometheus 백엔드에서는 다음과 같다.

`Error on ingesting out-of-order samples`

이 오류는 두 잡에 동일한 대상이 존재하며 타임스탬프의 순서가 잘못되었음을 나타낼 수 있다. 예:

- `T1`에 타임스탬프 13:56:04, 값 `100`으로 메트릭 `M1`을 수신
- `T2`에 타임스탬프 13:56:24, 값 `120`으로 메트릭 `M1`을 수신
- `T3`에 타임스탬프 13:56:04, 값 `110`으로 메트릭 `M1`을 수신
- 시각 13:56:24에 값 `120`으로 메트릭 `M1`을 수신
- 시각 13:56:04에 값 `110`으로 메트릭 `M1`을 수신

### 모범 사례 {#모범-사례}

- [쿠버네티스 속성 프로세서](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/k8sattributesprocessor)를 사용해 여러 쿠버네티스 리소스에 레이블을 추가한다.
- [리소스 감지 프로세서](https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/resourcedetectionprocessor/README.md)를 사용해 호스트에서 리소스 정보를 감지하고 리소스 메타데이터를 수집한다.

## 다음 단계 {#다음-단계}

에이전트 패턴과 게이트웨이 패턴을 [결합](other/agent-to-gateway/index.md)하여 견고하고 확장 가능한 컬렉터 아키텍처를 만드는 방법을 알아본다.
