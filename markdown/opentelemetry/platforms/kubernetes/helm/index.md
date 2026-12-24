<!-- 원문: https://opentelemetry.io/docs/platforms/kubernetes/helm/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 오픈텔레메트리 Helm 차트

## 소개 {#소개}

[Helm](https://helm.sh/)은 쿠버네티스 애플리케이션을 관리하기 위한 CLI 솔루션이다.

Helm을 사용하기로 했다면 [오픈텔레메트리 Helm 차트](https://github.com/open-telemetry/opentelemetry-helm-charts)를 사용하여 [오픈텔레메트리 컬렉터](../../../collector/index.md), [오픈텔레메트리 오퍼레이터](../operator/index.md), [오픈텔레메트리 데모](../../../demo/index.md)의 설치를 관리할 수 있다.

다음과 같이 오픈텔레메트리 Helm 저장소를 추가한다.

```sh
helm repo add open-telemetry https://open-telemetry.github.io/opentelemetry-helm-charts
```
