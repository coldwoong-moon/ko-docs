<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/alerting-rules/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 경보 규칙 설정하기

!!! caution

    미리 프로비저닝된 Loki 및 Prometheus 데이터 소스 관리형 경보는 Grafana에서 사용 중단되었으며 새 스택에서 만들 수 없습니다.
    새 Grafana 스택은 기본적으로 Grafana 관리형 경보(GMA)를 사용합니다. 데이터 소스 관리형 경보(DMA)는 새 스택에 프로비저닝되지 않습니다. 기존 스택은 영향을 받지 않습니다.

    이는 Grafana Labs가 관리하는 기본 Loki 및 Prometheus Grafana Cloud 데이터 소스와 Cloud Alertmanager에 적용되며, 이들은 사용할 수 없고 Grafana가 해당 데이터 소스를 프로비저닝하지도 않습니다. 자체 Mimir, Loki 또는 Alertmanager 데이터 소스를 추가하면 데이터 소스 관리형 경보를 계속 사용할 수 있습니다.

    Cloud 사용자는 가져오기 도구를 사용하여 DMA 규칙을 GMA 규칙으로 가져올 수 있습니다. 방법에 대한 정보는 [데이터 소스 관리형 경보를 Grafana 관리형 경보로 가져오기 문서](https://grafana.com/docs/grafana/latest/alerting/alerting-rules/alerting-migration/)를 참고하세요.

# 경보 규칙 설정하기

[경보 규칙](../fundamentals/alert-rules/index.md)은 경보 시스템의 핵심 구성 요소입니다.

경보 규칙은 측정하려는 데이터를 선택하는 하나 이상의 쿼리와 표현식으로 구성됩니다. 경보를 트리거하는 조건, 규칙이 평가되는 빈도를 결정하는 평가 기간, 경보 이벤트와 알림을 관리하는 추가 옵션을 포함합니다.

Grafana는 두 가지 유형의 경보 규칙을 지원합니다.

1. **Grafana 관리형 경보 규칙**: 권장되는 옵션입니다. Prometheus 기반 데이터 소스를 포함한 백엔드 데이터 소스를 쿼리할 수 있으며 [더 풍부한 기능](create-data-source-managed-rule.md#comparison-with-grafana-managed-rules)을 제공합니다.
1. **데이터 소스 관리형 경보 규칙**: Prometheus 기반 데이터 소스(예: Mimir, Loki, Prometheus)에서 지원되며 규칙은 데이터 소스 자체에 저장됩니다.

    Grafana 경보가 관리하도록 [데이터 소스 관리형 규칙을 변환하여 Grafana 관리형 규칙으로 가져올](https://grafana.com/docs/grafana/latest/alerting/alerting-rules/alerting-migration/) 수 있습니다.

두 유형의 경보 규칙 모두 Grafana에서 **+ New alert rule** 흐름을 사용하여 설정할 수 있습니다. 단계별 방법은 다음을 참고하세요.

- [Grafana 관리형 경보 규칙 설정하기](create-grafana-managed-rule.md)
- [데이터 소스 관리형 경보 규칙 설정하기](create-data-source-managed-rule.md)

Grafana 경보에서는 [기록 규칙을 설정](create-recording-rules/index.md)할 수도 있습니다. 기록 규칙은 쿼리를 미리 계산하고 결과를 새 시계열 메트릭으로 저장하여 다른 경보 규칙이나 대시보드 쿼리에서 사용할 수 있게 합니다.

Grafana 관리형 규칙이 기록 규칙 결과에 의존하면 [규칙 시퀀스 설정하기](https://grafana.com/docs/grafana/latest/alerting/alerting-rules/rule-sequences/)를 사용하여 API나 Terraform을 통해 평가 순서와 공유 간격을 정의합니다.
