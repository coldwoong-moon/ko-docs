<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/alerting-rules/create-data-source-managed-rule/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 데이터 소스 관리형 경보 규칙 설정하기

!!! caution

    미리 프로비저닝된 Loki 및 Prometheus 데이터 소스 관리형 경보는 Grafana Cloud에서 사용 중단되었으며 새 스택에서 만들 수 없습니다.
    새 Grafana Cloud 스택은 기본적으로 Grafana 관리형 경보(GMA)를 사용합니다. 데이터 소스 관리형 경보(DMA)는 새 스택에 프로비저닝되지 않습니다. 기존 스택은 영향을 받지 않습니다.

    이는 Grafana Labs가 관리하는 기본 Loki 및 Prometheus Grafana Cloud 데이터 소스와 Cloud Alertmanager에 적용되며, 이들은 사용할 수 없고 Grafana가 해당 데이터 소스를 프로비저닝하지도 않습니다. 자체 Mimir, Loki 또는 Alertmanager 데이터 소스를 추가하면 데이터 소스 관리형 경보를 계속 사용할 수 있습니다.

    Cloud 사용자는 가져오기 도구를 사용하여 DMA 규칙을 GMA 규칙으로 가져올 수 있습니다. 방법에 대한 정보는 [데이터 소스 관리형 경보를 Grafana 관리형 경보로 가져오기 문서](https://grafana.com/docs/grafana/latest/alerting/alerting-rules/alerting-migration/)를 참고하세요.

# 데이터 소스 관리형 경보 규칙 설정하기

데이터 소스 관리형 경보 규칙은 Grafana가 아니라 Prometheus나 Loki 같은 데이터 소스에 저장되는 경보 규칙입니다.

Grafana 경보에서 다음을 할 수 있습니다.

1. Grafana Mimir와 Grafana Loki 데이터 소스의 데이터 소스 관리형 규칙을 만들고 편집합니다.
1. [Manage alerts via Alerting UI](../../datasources/prometheus/configure/index.md)가 활성화된 경우 Prometheus 데이터 소스의 규칙을 봅니다. 하지만 Grafana에서 이러한 규칙을 만들거나 편집할 수는 없습니다.
1. Loki, Mimir, Prometheus의 [데이터 소스 관리형 규칙을 Grafana 관리형 규칙으로 가져옵니다](https://grafana.com/docs/grafana/latest/alerting/alerting-rules/alerting-migration/).

!!! note

    데이터 소스 관리형 규칙은 수평 확장성을 위해 지원되지만 Grafana 관리형 경보 규칙보다 운영 복잡성이 커질 수 있습니다.

    더 풍부한 기능과 전체 Grafana 경보 워크플로와의 더 나은 통합을 제공하므로 가능하면 [Grafana 관리형 경보 규칙](create-grafana-managed-rule.md)을 사용하는 것을 권장합니다.

## Grafana 관리형 규칙과의 비교 {#comparison-with-grafana-managed-rules}

아래 표는 Grafana 관리형 경보 규칙과 데이터 소스 관리형 경보 규칙을 비교합니다.

| <div style="width:200px">기능</div> | <div style="width:200px">Grafana 관리형 경보 규칙</div> | <div style="width:200px">데이터 소스 관리형 경보 규칙 |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| 지원되는 데이터 소스 | [`alerting` 옵션](https://grafana.com/docs/grafana/latest/alerting/set-up/configure-rbac/)을 활성화한 모든 백엔드 데이터 소스 | Mimir와 Loki 데이터 소스의 규칙 만들기만 지원 |
| 데이터 소스 혼합 | 예 | 아니요 |
| 데이터를 변환하고<wbr /> [경보 조건](../fundamentals/alert-rules/queries-conditions.md#alert-condition)을 설정하는 [표현식](../fundamentals/alert-rules/queries-conditions.md#advanced-options-expressions) 추가 | 예 | 아니요 |
| [데이터 없음 및 오류 상태](../fundamentals/alert-rule-evaluation/nodata-and-error-states.md) | 예 | 아니요 |
| [오래된 경보 인스턴스](../fundamentals/alert-rule-evaluation/stale-alert-instances.md) | 예 | 아니요 |
| [경보 알림의 이미지](https://grafana.com/docs/grafana/latest/alerting/configure-notifications/template-notifications/images-in-notifications/) | 예 | 아니요 |
| [역할 기반 접근 제어](https://grafana.com/docs/grafana/latest/alerting/set-up/configure-rbac/) | 예 | 아니요 |
| [경보 상태 이력](https://grafana.com/docs/grafana/latest/alerting/monitor-status/view-alert-state-history/) | 예 | 아니요 |
| [경보 버전 이력](https://grafana.com/docs/grafana/latest/alerting/monitor-status/view-alert-rules/#view-compare-and-restore-alert-rules-versions) | 예 | 아니요 |
| [Terraform 프로비저닝](https://grafana.com/docs/grafana/latest/alerting/set-up/provision-alerting-resources/terraform-provisioning/) | 예 | 아니요 |
| [기록 규칙](create-recording-rules/index.md) | 예 | 예 |
| 구성 | 폴더로 접근 구성 및 관리 | 네임스페이스 사용 |
| 경보 규칙 평가 | 경보 평가가 Grafana에서 수행됨 | 경보 규칙 평가가 데이터 소스에서 수행되며 수평 확장 가능 |
| 확장 | 경보 규칙이 Grafana 데이터베이스에 저장됨. | 경보 규칙이 데이터 소스 안에 저장되며 수평 확장 가능 |

다음 다이어그램은 데이터 소스 관리형 경보 규칙을 사용하는 Mimir 구성의 아키텍처를 보여 줍니다.

[그림: Grafana Mimir를 기반으로 하는 데이터 소스 관리형 경보 아키텍처](https://grafana.com/media/docs/alerting/mimir-managed-alerting-architecture-v2.png)

## 데이터 소스 관리형 경보 규칙 만들기

데이터 소스 관리형 경보 규칙을 만들거나 편집하려면 다음 방법을 따르세요.

### 시작하기 전에

Mimir 또는 Loki 데이터 소스에 대한 쓰기 권한이 있는지 확인하세요. 없으면 데이터 소스 관리형 경보 규칙을 만들거나 업데이트할 수 없습니다.

#### Ruler API 활성화하기

자세한 내용은 [Mimir Ruler API](https://grafana.com/docs/mimir/latest/references/http-api/#ruler) 또는 [Loki Ruler API](https://grafana.com/docs/loki/latest/api/#ruler)를 참고하세요.

- **Mimir** - `/prometheus` 접두사를 사용합니다. Prometheus 데이터 소스는 Grafana Mimir와 Prometheus를 모두 지원하며, Grafana는 [Query API](https://grafana.com/docs/mimir/latest/operators-guide/reference-http-api/#querier--query-frontend)와 [Ruler API](https://grafana.com/docs/mimir/latest/operators-guide/reference-http-api/#ruler)가 모두 같은 URL 아래에 있을 것으로 예상합니다. Ruler API에 별도의 URL을 제공할 수 없습니다.

- **Loki** - Loki 데이터 소스의 기본값인 `local` 규칙 저장소 유형은 규칙 보기만 지원합니다. 규칙을 편집하려면 다른 규칙 저장소 유형 중 하나를 설정합니다.

#### 권한

Mimir 또는 Loki 인스턴스의 경보 규칙은 **Editor** 또는 **Admin** 역할이 있는 사용자가 편집하거나 삭제할 수 있습니다.

특정 데이터 소스의 경보 규칙을 관리하지 않으려면 해당 설정으로 이동하여 **Manage alerts via Alerting UI** 확인란의 선택을 해제합니다.

### 경보 규칙 이름 설정하기

1. **Alerts & IRM** -> **Alert rules** -> **+ New alert rule**을 클릭합니다.
1. 경보 규칙을 식별할 이름을 입력합니다.

    이 이름은 경보 규칙 목록에 표시됩니다. 이 규칙에서 만들어지는 모든 경보 인스턴스의 `alertname` 레이블이기도 합니다.

### 쿼리와 조건 정의하기

측정하려는 데이터를 가져오는 쿼리와 경보 규칙이 발생하기 전에 충족해야 하는 조건을 정의합니다.

!!! note

    기본적으로 새 경보 규칙은 Grafana 관리형입니다. **Data source-managed**로 전환하려면 다음 방법을 따르세요.

1. 드롭다운 목록에서 Prometheus 기반 데이터 소스를 선택합니다.

    **Open advanced data source picker**를 클릭하여 더 많은 옵션을 찾을 수도 있습니다.

1. 경보 조건을 포함한 PromQL 또는 LogQL 쿼리를 입력합니다.
1. **Rule type** 옵션에서 **Data source-managed**를 선택합니다.
1. **Preview alerts**를 클릭합니다.

### 경보 평가 동작 설정하기

[경보 규칙 평가](../fundamentals/alert-rule-evaluation/index.md)를 사용하여 경보 규칙을 평가하는 빈도와 상태를 변경하는 속도를 결정합니다.

1. 네임스페이스를 선택하거나 **+ New namespace**를 클릭합니다.
1. 평가 그룹을 선택하거나 **+ New evaluation group**을 클릭합니다.

    새 평가 그룹을 만드는 경우 그룹의 간격을 지정합니다.

    같은 그룹 안의 모든 규칙은 같은 시간 간격에 걸쳐 순차적으로 평가됩니다. **Alert rules** 페이지에서 순서를 변경할 수 있습니다.

1. 대기 기간을 입력합니다.

    [대기 기간](../fundamentals/alert-rule-evaluation/index.md#pending-period)은 경보 규칙이 발생하기 전까지 조건을 위반한 상태로 있을 수 있는 기간입니다.

    조건이 충족되면 경보는 **Pending** 상태가 됩니다. 지정된 기간 동안 조건이 활성 상태로 유지되면 경보는 **Firing** 상태로 전환되고, 그렇지 않으면 **Normal** 상태로 돌아갑니다.

### 레이블과 알림 설정하기

경보 규칙에 [레이블](../fundamentals/alert-rules/annotation-label.md#labels)을 추가하여 발생 중인 경보 인스턴스를 처리할 [알림 정책](../fundamentals/notifications/notification-policies.md)을 설정합니다.

모든 경보 규칙과 인스턴스는 레이블과 관계없이 기본 알림 정책과 일치합니다. 중첩 정책이 없거나 경보 규칙이나 경보 인스턴스의 레이블과 일치하는 중첩 정책이 없으면 기본 알림 정책이 일치하는 정책입니다.

1. 알림이 라우팅되는 방식을 변경하려면 레이블을 추가합니다.

    드롭다운에서 기존 키-값 쌍을 선택하여 사용자 지정 레이블을 추가하거나 새 키나 값을 입력하여 새 레이블을 추가합니다.

### 알림 메시지 설정하기

[어노테이션](../fundamentals/alert-rules/annotation-label.md#annotations)을 사용하여 경보에 대응하는 데 도움이 되는 정보를 경보 메시지에 추가합니다.

어노테이션은 기본적으로 알림 메시지에 포함되며, 텍스트나 [템플릿](https://grafana.com/docs/grafana/latest/alerting/alerting-rules/templates/)을 사용하여 쿼리의 동적 데이터를 표시할 수 있습니다.

Grafana는 여러 선택적 어노테이션을 제공합니다.

1. 선택 사항: 요약을 추가합니다.

    무슨 일이 왜 발생했는지에 대한 짧은 요약입니다.

1. 선택 사항: 설명을 추가합니다.

    경보 규칙이 무엇을 하는지에 대한 설명입니다.

1. 선택 사항: 런북 URL을 추가합니다.

    경보의 런북을 보관하는 웹페이지입니다.

1. 선택 사항: 사용자 지정 어노테이션을 추가합니다.

    경보를 해결하는 데 도움이 될 수 있는 추가 정보를 더합니다.

1. 선택 사항: **Link dashboard and panel**.

    경보 조사를 쉽게 하기 위해 [경보 규칙을 패널에 연결](link-alert-rules-to-panels.md)합니다.

1. **Save rule**을 클릭합니다.
