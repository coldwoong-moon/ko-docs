<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/alerting-rules/create-recording-rules/create-data-source-managed-recording-rules/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 데이터 소스 관리형 기록 규칙 만들기

[기록 규칙](index.md)을 사용하면 자주 사용되거나 계산 비용이 많이 드는 쿼리를 주기적으로 미리 계산하여 결과를 새 시계열 메트릭으로 저장할 수 있습니다.

그러면 경보 규칙과 대시보드가 기록 규칙에서 나온 새 메트릭을 쿼리할 수 있습니다. 이는 실시간 데이터를 쿼리하는 것보다 빠르며 시스템 부하를 줄이는 데 도움이 될 수 있습니다.

데이터 소스 관리형 기록 규칙은 Mimir나 Loki 같은 Prometheus 기반 데이터 소스를 쿼리할 수 있습니다. Prometheus의 기록 규칙에 대한 자세한 내용은 [Prometheus에서 기록 규칙 정의하기](https://prometheus.io/docs/prometheus/latest/configuration/recording_rules/)를 참고하세요.

데이터 소스 관리형 그룹에서는 같은 평가 그룹 안의 경보 규칙과 기록 규칙이 순차적으로 평가됩니다. 이는 다른 경보 규칙이 미리 계산된 메트릭을 쿼리하기 전에 기록 규칙이 평가되도록 보장하는 데 유용합니다.

## 시작하기 전에

- Prometheus 또는 Loki 데이터 소스에 대한 쓰기 권한이 있는지 확인하세요. 없으면 Grafana Mimir 관리형 경보 규칙을 만들거나 업데이트할 수 없습니다.

- Grafana Mimir와 Loki 데이터 소스의 경우 해당 서비스를 설정하여 ruler API를 활성화합니다.
    - **Loki** - Loki 데이터 소스의 기본값인 `local` 규칙 저장소 유형은 규칙 보기만 지원합니다. 규칙을 편집하려면 다른 규칙 저장소 유형 중 하나를 설정합니다.

    - **Mimir** - `/prometheus` 접두사를 사용합니다. Prometheus 데이터 소스는 Grafana Mimir와 Prometheus를 모두 지원하며, Grafana는 [Query API](https://grafana.com/docs/mimir/latest/operators-guide/reference-http-api/#querier--query-frontend)와 [Ruler API](https://grafana.com/docs/mimir/latest/operators-guide/reference-http-api/#ruler)가 모두 같은 URL 아래에 있을 것으로 예상합니다. Ruler API에 별도의 URL을 제공할 수 없습니다.

## 새 기록 규칙 추가하기

새 데이터 소스 관리형 기록 규칙을 만들려면 다음과 같이 합니다.

1. **Alerts & IRM** -> **Alerting** -> **Alert rules**를 클릭합니다.
1. Alert rules 페이지 상단에서 **More** -> **New Data source recording rule**을 클릭합니다.

## 기록 규칙 이름 입력하기

기록 규칙 이름은 Prometheus 메트릭 이름이어야 하며 공백이 없어야 합니다.

## 기록 규칙 정의하기

데이터 소스를 선택하고 쿼리를 입력합니다. 데이터 소스 관리형 기록 규칙에 사용되는 쿼리는 항상 인스턴트 쿼리로 실행됩니다.

## 네임스페이스와 그룹 추가하기

1. **Namespace** 드롭다운에서 기존 규칙 네임스페이스를 선택하거나 새로 추가합니다.

    네임스페이스에는 하나 이상의 규칙 그룹이 포함될 수 있으며 구성 목적으로만 사용됩니다.

1. **Group** 드롭다운에서 선택한 네임스페이스 안의 기존 그룹을 선택하거나 새로 추가합니다.

    그룹 안의 규칙은 같은 평가 시간으로 정기적인 간격에 순차적으로 실행됩니다.

    새로 만든 규칙은 그룹의 끝에 추가되며 **Alert rules** 페이지에서 순서를 변경할 수 있습니다.

## 레이블 추가하기

선택적으로 드롭다운에서 기존 키-값 쌍을 선택하거나 새 키나 값을 입력하여 결과 메트릭에 사용자 지정 레이블을 추가할 수 있습니다.

## 대시보드나 경보 규칙에서 새 메트릭 쿼리하기

규칙을 저장하려면 **Save rule** 또는 **Save rule and exit**를 클릭합니다.

저장하면 새 기록 메트릭을 대시보드와 경보 규칙에서 사용할 수 있습니다.
