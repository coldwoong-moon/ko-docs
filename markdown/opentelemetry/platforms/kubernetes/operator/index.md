<!-- 원문: https://opentelemetry.io/docs/platforms/kubernetes/operator/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 쿠버네티스용 오픈텔레메트리 오퍼레이터

## 소개 {#소개}

[오픈텔레메트리 오퍼레이터](https://github.com/open-telemetry/opentelemetry-operator)는 [쿠버네티스 오퍼레이터](https://kubernetes.io/docs/concepts/extend-kubernetes/operator/)의 구현이다.

오퍼레이터는 다음을 관리한다.

- [오픈텔레메트리 컬렉터](https://github.com/open-telemetry/opentelemetry-collector)
- [오픈텔레메트리 계측 라이브러리를 사용한 워크로드의 자동 계측](https://github.com/open-telemetry/opentelemetry-operator/blob/main/docs/auto-instrumentation/README.md)

## 시작하기 {#시작하기}

기존 클러스터에 오퍼레이터를 설치하려면 [`cert-manager`](https://cert-manager.io/docs/installation/)가 설치되어 있는지 확인하고 다음을 실행한다.

```bash
kubectl apply -f https://github.com/open-telemetry/opentelemetry-operator/releases/latest/download/opentelemetry-operator.yaml
```

`opentelemetry-operator` 디플로이먼트가 준비되면 다음과 같이 오픈텔레메트리 컬렉터(otelcol) 인스턴스를 생성한다.

```sh
kubectl apply -f - <<EOF
apiVersion: opentelemetry.io/v1beta1
kind: OpenTelemetryCollector
metadata:
  name: simplest
spec:
  config:
    receivers:
      otlp:
        protocols:
          grpc:
            endpoint: 0.0.0.0:4317
          http:
            endpoint: 0.0.0.0:4318
    processors:
      memory_limiter:
        check_interval: 1s
        limit_percentage: 75
        spike_limit_percentage: 15

    exporters:
      # NOTE: Prior to v0.86.0 use `logging` instead of `debug`.
      debug: {}

    service:
      pipelines:
        traces:
          receivers: [otlp]
          processors: [memory_limiter]
          exporters: [debug]
EOF
```

!!! note

    기본적으로 `opentelemetry-operator`는 [`opentelemetry-collector` 이미지](https://github.com/open-telemetry/opentelemetry-collector-releases/pkgs/container/opentelemetry-collector-releases%2Fopentelemetry-collector)를 사용한다. [Helm 차트](../helm/index.md)를 사용하여 오퍼레이터를 설치하면 [`opentelemetry-collector-k8s` 이미지](https://github.com/open-telemetry/opentelemetry-collector-releases/pkgs/container/opentelemetry-collector-releases%2Fopentelemetry-collector-k8s)가 사용된다. 이러한 릴리스에 없는 컴포넌트가 필요하면 [자체 컬렉터를 빌드](../../../collector/extend/ocb.md)해야 할 수 있다.


더 많은 구성 옵션과, 오픈텔레메트리 계측 라이브러리를 사용한 워크로드 자동 계측의 주입을 설정하는 방법은 [쿠버네티스용 오픈텔레메트리 오퍼레이터](https://github.com/open-telemetry/opentelemetry-operator/blob/main/README.md)를 참고한다.
