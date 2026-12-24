<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/monitor-status/view-alert-state/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 경보 상태 보기

경보 규칙과 해당 경보 인스턴스는 경보 규칙이 평가되는 동안 서로 다른 상태로 전환될 수 있습니다.

[그림: 서로 다른 경보 인스턴스 상태와 전환을 보여 주는 다이어그램](https://grafana.com/media/docs/alerting/alert-rule-evaluation-full-statediagram_v3.svg)

경보의 동작을 이해하는 데 도움이 되는 세 가지 핵심 구성 요소가 있습니다.

- [경보 인스턴스 상태](../fundamentals/alert-rule-evaluation/nodata-and-error-states.md#alert-instance-states): 개별 경보 인스턴스의 상태를 가리킵니다.
- [경보 규칙 상태](../fundamentals/alert-rule-evaluation/alert-rule-state-and-health.md): 경보 인스턴스 중 "가장 나쁜 상태"로 결정됩니다.
- [경보 규칙 헬스](../fundamentals/alert-rule-evaluation/alert-rule-state-and-health.md): `Error` 또는 `NoData` 이벤트가 있을 때의 상태를 나타냅니다.

## 경보 규칙과 인스턴스 상태 보기

경보 규칙의 세부 정보와 경보 인스턴스의 상태를 보려면 다음과 같이 합니다.

1. **Alerts & IRM** -> **Alerting**을 클릭합니다.
1. **Alert rules**를 클릭하여 기존 경보 규칙의 목록을 봅니다.

    [그림: Grafana 경보에서 경보 규칙 상태와 경보 규칙 헬스 보기](https://grafana.com/media/docs/alerting/view-alert-rule-list-with-actions2.png)

    각 경보 규칙에는 상태, 요약, 그리고 **Pause evaluation**, **Silence notifications**, **Export**, **Delete** 등 사용할 수 있는 작업이 표시됩니다.

1. 경보 규칙을 클릭하여 추가 세부 정보와 결과로 만들어진 경보 인스턴스를 봅니다.

### 경보 규칙 세부 정보 페이지에서 보기

경보 규칙의 세부 정보를 더 보려면 다음 단계를 완료하세요.

1. **Alerts & IRM** -> **Alerting** -> **Alert rules**를 클릭합니다.
1. 클릭하여 경보 규칙을 펼칩니다.
1. 경보 이름을 클릭하여 경보 세부 정보 보기로 이동합니다.

    [그림: Grafana 경보의 경보 규칙 보기 페이지](https://grafana.com/media/docs/alerting/alert-rule-view-page-with-breadcrumb.png)

    네임스페이스와 그룹은 브레드크럼 탐색에 표시됩니다. 이들은 상호 작용이 가능하며 네임스페이스나 그룹별로 규칙을 필터링하는 데 사용할 수 있습니다.

    나머지 경보 세부 정보 내용은 탭으로 나뉩니다.

    **Query and conditions**

    표현식과 표현식 파이프라인의 각 단계에 대한 중간 값을 포함하여 경보 규칙에 사용되는 쿼리의 세부 정보를 봅니다. 범위 쿼리와 시계열과 유사한 데이터 프레임을 반환하는 데이터 소스에는 그래프 보기가 포함됩니다.

    **Instances**

    다차원 경보 규칙의 각 경보 인스턴스와 그 상태, 레이블, 기타 다양한 메타데이터를 살펴봅니다.

    **Search by label**을 사용하여 레이블 선택자로 검색 기준을 입력합니다. 예를 들면 `environment=production,region=~US|EU,severity!=warning`입니다.

    **History**

    경보 규칙의 기록된 이력을 살펴봅니다. 경보 상태별로 필터링할 수도 있습니다.

    **Details**

    경보 규칙 메타데이터를 사용하여 디버그하거나 감사하고 경보 규칙 어노테이션을 봅니다.

## 패널에서 경보 상태 보기

[경보 규칙이 시계열 패널에 연결](../alerting-rules/link-alert-rules-to-panels.md)되면 시계열 패널에 경보 상태와 경보 이벤트가 표시됩니다.

패널 제목 근처의 하트 아이콘은 현재 경보 상태를 보여 줍니다.

- 경보가 `Alerting` 상태이면 깨진 빨간색 하트가 표시됩니다.
- 경보가 `Normal` 상태이면 녹색 하트가 표시됩니다.

색상이 있는 어노테이션은 대기 중, 경보 발생, 해결 같은 경보 상태의 변화를 나타냅니다.

[그림: 발생 중인 경보와, 대기 중 및 경보 발생 상태 변경을 표시하는 어노테이션이 있는 패널.](https://grafana.com/media/docs/alerting/panel-displays-alert-state.png)

또한 Grafana는 대시보드에 추가하여 경보와 그 상태의 목록을 표시할 수 있는 [경보 목록 패널](../../visualizations/panels-visualizations/visualizations/alert-list/index.md)을 제공합니다.

[그림: 서로 다른 경보 목록을 표시하는 두 개의 경보 목록 패널.](https://grafana.com/static/img/docs/alert-list-panel/alert-list-panel.png)

다양한 시각화 옵션과 필터로 경보 목록 패널을 설정하여 경보가 표시되는 방식을 제어할 수 있습니다. 자세한 내용은 [경보 목록 문서](../../visualizations/panels-visualizations/visualizations/alert-list/index.md)를 참고하세요.

[Grafana Play: 경보 목록 패널과 연결된 경보 규칙이 있는 이 데모 대시보드](https://play.grafana.org/d/000000074/alerting?tech=docs&pg=alerting-demo&plcmt=callout-play&cta=alert-demo-dashboard)
