<!-- 원문: https://opentelemetry.io/docs/collector/install/kubernetes/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 쿠버네티스로 컬렉터 설치하기

다음 명령을 사용해 오픈텔레메트리 컬렉터를 데몬셋(DaemonSet)과 단일 게이트웨이 인스턴스로 설치한다.

```sh
kubectl apply -f https://raw.githubusercontent.com/open-telemetry/opentelemetry-collector/v0.167.0/examples/k8s/otel-config.yaml
```

이 예시는 출발점 역할을 한다. 프로덕션에 적합한 사용자 정의와 설치는 [오픈텔레메트리 Helm 차트][OpenTelemetry Helm Charts]를 참고한다.

[오픈텔레메트리 오퍼레이터][OpenTelemetry Operator]를 사용해 오픈텔레메트리 컬렉터 인스턴스를 프로비저닝하고 유지 관리할 수도 있다. 오퍼레이터에는 자동 업그레이드 처리, 오픈텔레메트리 구성에 기반한 `Service` 구성, 디플로이먼트에 대한 자동 사이드카 주입 등의 기능이 포함되어 있다.

쿠버네티스와 함께 컬렉터를 사용하는 방법에 대한 안내는 [쿠버네티스 시작하기](../../platforms/kubernetes/getting-started.md)를 참고한다.

[opentelemetry helm charts]: ../../platforms/kubernetes/helm/index.md
[opentelemetry operator]: ../../platforms/kubernetes/operator/index.md
