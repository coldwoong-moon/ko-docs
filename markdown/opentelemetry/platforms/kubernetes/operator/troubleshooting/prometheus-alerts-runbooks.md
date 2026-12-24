<!-- 원문: https://opentelemetry.io/docs/platforms/kubernetes/operator/troubleshooting/prometheus-alerts-runbooks/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Prometheus 알림 런북

## 매니저 규칙 {#매니저-규칙}

### ReconcileErrors {#reconcileerrors}

| | |
| ---: | --- |
| 의미 | 오픈텔레메트리 오퍼레이터가 조정(reconciliation) 단계를 성공하지 못한다. 아마도 잘못 구성된 OpenTelemetryCollector 때문이다. |
| 영향 | 이미 실행 중인 배포나 새로운 올바른 배포에는 영향이 없다. |
| 진단 | 이런 일이 발생할 수 있는 이유를 매니저 로그에서 확인한다. |
| 완화 | 어떤 OpenTelemetryCollector가 오류를 일으키는지 찾아 구성을 수정한다. |

### WorkqueueDepth {#workqueuedepth}

| | |
| ---: | --- |
| 의미 | 오퍼레이터의 작업 큐가 0보다 크다. |
| 영향 | 큐 깊이가 빠르게 0으로 돌아가면 영향이 없다. 문제가 지속되면 추가 조사가 필요하다. |
| 진단 | 이런 일이 발생할 수 있는 이유를 매니저 로그에서 확인한다. |
| 완화 | 여러 오류가 원인일 수 있다. 로그에 나타나는 내용을 바탕으로 조치한다. |
