<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/dashboards/build-dashboards/filter-group-by/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Filter and group by 제어

!!! note

    **Filter and Group by** 기능은 **Ad hoc filters** 변수의 이름을 바꾸고 Prometheus와 Loki 데이터 소스를 위한 그룹화를 추가하여 확장한 것입니다.
    하지만 대시보드 스키마에서는 여전히 `variables` 스키마 프로퍼티 아래에서 `"kind": "AdhocVariable"`로 표시됩니다.

**Filter and Group by** 옵션은 사용할 수 있는 대시보드 제어 중 가장 복잡하고 유연한 제어 중 하나입니다.
필터링하려는 차원마다 변수를 만드는 대신, 사용할 수 있는 차원을 데이터 소스에 자동으로 쿼리하고 사용자가 대시보드에서 필터와 그룹화 차원을 동적으로 추가하거나 제거할 수 있게 해 줍니다.
이를 통해 대시보드 전체에 필터를 빠르게 적용할 수 있습니다.

그룹화 함수를 사용하면 데이터를 키별로 그룹화하여 나눌 수 있습니다.
이 함수는 일반적으로 `sum(your_metric_here)` 같은 집계 쿼리와 함께 사용하여 집계된 결과를 선택한 차원별로 나눕니다.
그런 다음 패널 안에서 필터를 사용하여 데이터를 포함하거나 제외하면서 데이터를 더 깊이 드릴다운할 수 있습니다.

필터와 그룹화 기능을 사용하면 지정한 데이터 소스를 사용하는 모든 쿼리에 자동으로 추가되는 레이블/값 필터 쌍을 추가할 수 있습니다.
변수와 달리 쿼리에서 이러한 필터를 사용하지 않습니다.
대신 기존 쿼리에 대한 필터를 작성하는 데 사용합니다.

Prometheus 데이터 소스로 필터와 그룹화 제어를 사용해 보려면 Grafana Play의 다음 데모 대시보드를 살펴보세요.

[Grafana Play: 필터 변수](https://play.grafana.org/d/canvvlh/)

다음 데이터 소스는 필터를 지원합니다.
별표가 있는 데이터 소스는 그룹화 함수도 지원합니다.

- Prometheus\*
- Loki\*
- InfluxDB
- Elasticsearch
- OpenSearch.
- 특수 Dashboard 데이터 소스 - 이 특수 데이터 소스를 사용하여 [지원되지 않는 데이터 소스의 데이터에 필터를 적용](#filter-any-data-using-the-dashboard-data-source)합니다.

## 필터와 그룹화 제어 추가하기

필터와 그룹화 제어를 추가하려면 다음 단계를 따르세요.

1. 업데이트하려는 대시보드로 이동합니다.
1. 대시보드 모드 드롭다운 목록에서 **Editing**을 선택합니다.
1. **Add new element** 아이콘(파란색 더하기 기호)을 클릭합니다.
1. **Filter and Group by**를 클릭합니다.
1. 필터의 **Name**을 입력합니다.
1. (선택 사항) **Label** 필드에 필터 드롭다운 목록의 표시 이름을 입력합니다.

    표시 이름을 입력하지 않으면 드롭다운 목록 레이블은 필터 이름이 됩니다.

1. (선택 사항) **Description** 필드에 필터에 대한 설명을 입력합니다. 설명은 대시보드의 필터 이름 옆에 정보 아이콘 툴팁으로 나타납니다.

    설명은 링크를 지원합니다. Markdown 스타일 링크(`[link text](https://example.com)`)를 사용하거나 URL을 그대로 붙여 넣을 수 있습니다(`https://example.com`). `http`와 `https` URL만 클릭할 수 있는 링크로 렌더링되며, 다른 프로토콜은 일반 텍스트로 표시됩니다.

1. **Display** 옵션을 선택합니다.
    - **Above dashboard**: 필터 드롭다운 목록이 필터의 **Name** 또는 **Label** 값과 함께 대시보드 위에 표시됩니다. 기본값입니다.
    - **Above dashboard, label hidden**: 필터 드롭다운 목록이 대시보드 위에 표시되지만 필터 이름은 표시되지 않습니다.
    - **Controls menu**: 필터가 대시보드 위가 아니라 대시보드 제어 메뉴에 표시됩니다. 대시보드 제어 메뉴는 대시보드 도구 모음에 버튼으로 나타납니다.
    - **Hidden**: 대시보드에 필터 드롭다운 목록이 표시되지 않습니다.

1. 사이드바의 **Filter options** 섹션에서 다음 옵션을 설정합니다.

    | 옵션 | 설명 |
    | ------------------------- | --------------------------- |
    | Data source | 드롭다운 목록에서 대상 데이터 소스를 선택합니다. **Open advanced data source picker**를 클릭하여 데이터 소스 추가(관리자만 가능)를 포함한 더 많은 옵션을 볼 수도 있습니다. 데이터 소스에 대한 자세한 내용은 [데이터 소스 추가하기](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/data-sources/)를 참고하세요. |
    | Default filters | 기본 키/값 쌍을 설정합니다. 선택 사항입니다. 대시보드 필터 제어에서 기본값은 정보 아이콘으로 표시됩니다. |
    | Enable group by | 이 옵션은 Prometheus 또는 Loki 데이터 소스를 선택한 경우에만 나타납니다. 스위치를 켜면 데이터 그룹화가 활성화됩니다. |
    | Default group by | 대시보드의 기본 키를 설정합니다. 선택 사항입니다. 대시보드 필터 제어에서 기본값은 정보 아이콘으로 표시됩니다. |
    | Use static key dimensions | 필터 차원을 쉼표로 구분된 값(CSV)으로 제공하려면 스위치를 켠 다음 제공된 공간에 값을 입력합니다. 선택 사항입니다. |
    | Allow custom values | 스위치를 켜면 대시보드 사용자가 필터 및 그룹화 목록에 사용자 지정 값을 추가할 수 있습니다. 선택 사항입니다. |

1. **Save**를 클릭합니다.
1. 대시보드 변경에 대한 설명을 선택적으로 입력한 다음 **Save**를 클릭합니다.
1. 대시보드 모드 드롭다운 목록에서 **Viewing**을 선택합니다.

이제 대시보드에서 데이터를 필터링하고 그룹화할 수 있습니다.

기본 필터와 그룹화 차원을 제거하고 재설정할 수 있으며, 최근에 사용한 것을 볼 수 있습니다.

[그림: 필터와 그룹화 선택이 있는 대시보드](https://grafana.com/media/docs/grafana/dashboards/screenshot-reset-default-v13.0.png)

*기본 필터와 그룹화 선택 재설정*

[그림: 필터와 그룹화 선택이 있는 대시보드](https://grafana.com/media/docs/grafana/screenshot-filters-group-recent-v13.0.png)

*최근 필터와 그룹화 차원*

대시보드 전체의 모든 활성 필터와 그룹화 차원을 한 번에 보려면 도구 모음에서 **Filters overview** 아이콘(필터)을 클릭하여 개요를 엽니다.
개요에서는 대시보드 제어를 스크롤하지 않고도 특정 키를 검색하고 조정할 수 있습니다.

[그림: 필터와 그룹화 차원이 있는 대시보드](https://grafana.com/media/docs/grafana/screenshot-filters-overview-v12.0.png)

키에 연산자와 값을 추가하여 필터로 추가하거나 **GroupBy** 확인란을 선택하여 그룹화 차원을 설정합니다.
하나의 키를 필터와 그룹화 모두에 사용할 수 있습니다.

## 교차 필터링 {#dashboard-drilldown-with-filters}

일부 시각화에서는 시각화에서 직접 필터를 적용할 수 있습니다.
패널의 시리즈를 클릭한 다음 **Filter on this value** 또는 **Filter out this value**를 클릭합니다.
그러면 해당 시리즈에 있는 레이블로 필터링됩니다.

[그림: 값으로 필터링하거나 제외하는 옵션을 보여 주는 툴팁이 열린 패널](https://grafana.com/media/docs/grafana/dashboards/screenshot-panel-filters-v13.0.png)

이 기능을 활성화하려면 필터링하려는 모든 필드에 대해 재정의를 추가해야 합니다.
재정의에서 다음과 같이 합니다.

- 필드 이름을 선택합니다.
- **Standard options > Cross-filter** 재정의 프로퍼티를 추가합니다.
- **Cross-filter** 스위치를 활성화하여 보는 사람이 패널과 상호작용하여 대시보드 필터를 업데이트할 수 있게 합니다.

원하는 필드에 적절한 `filterable` 프로퍼티가 있는 데이터 프레임을 반환하여 프로그래밍 방식으로 수행할 수도 있습니다.

프로비저닝된 대시보드의 경우 **Cross-filter**는 JSON 프로퍼티 ID `filterable`을 사용합니다.
예를 들어 `service` 필드에서 필터링을 활성화하려면 패널의 `fieldConfig.overrides` 배열에 다음 재정의를 추가합니다.

```json
{
  "matcher": { "id": "byName", "options": "service" },
  "properties": [{ "id": "filterable", "value": true }]
}
```

`service`를 필터링하려는 필드의 이름으로 바꿉니다.
이를 위해서는 지원되는 시각화와 대시보드 필터에 대한 데이터 소스 지원이 필요합니다.
표준 `filterable` 프로퍼티는 대시보드 필터를 업데이트합니다.

교차 필터링은 다음 시각화에서 지원됩니다.

| 시각화 | 그룹화 필요 |
| -------------- | ----------------- |
| 막대 차트 | 아니요 |
| 히스토그램 | 예 |
| 상태 타임라인 | 예 |
| 상태 이력 | 예 |
| 테이블 | 아니요 |
| 시계열 | 예 |

### 교차 필터링 적용하기

교차 필터링을 적용하려면 다음 단계를 따르세요.

1. 필터 아이콘을 표시하려면 필터링하려는 값이 있는 데이터 포인트 위에 커서를 올립니다. 이 예에서 테이블 셀 값은 `alertname` 열에 있는 `ConfigMap Updated`입니다.

    [그림: 테이블 셀에 필터 아이콘이 표시된 테이블과 막대 차트](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-adhoc-filter-icon-v12.2.png)

    막대 차트 시각화에서는 막대 위에 커서를 올리고 클릭하면 필터 버튼이 표시됩니다.

    [그림: 막대 차트 툴팁의 필터 버튼](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-adhoc-filter-icon-bar-v12.2.png)

1. 필터 추가 아이콘을 클릭합니다.

    필터 쌍 `alertname = ConfigMap Updated`가 추가되고, 해당 값을 포함하며 같은 데이터 소스를 사용하는 모든 패널이 이 값으로 필터링됩니다.

    [그림: 필터링된 테이블과 막대 차트](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-adhoc-filter-applied-v12.2.png)

대시보드에서 해당 데이터 소스를 사용하는 패널 중 하나에 그 필터 값이 없으면 패널은 데이터를 반환하지 않습니다. 이 예에서는 필터 쌍 `_name_ = ALERTS`가 추가되어 막대 차트가 결과를 반환하지 않습니다.

[그림: 필터링된 테이블과 결과를 반환하지 않는 막대 차트](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-adhoc-filter-no-data-v12.2.png)

대시보드 위쪽의 필터 필드에서 필요에 따라 다음을 할 수 있습니다.

- 연산자를 `=~`, `!~`, `<`, `<=`, `>`, `>=` 중 하나로 변경합니다.
- 필터를 삭제합니다.

일부 시각화에서는 쿼리에 데이터 그룹화가 포함되어 있지 않으면 먼저 데이터를 그룹화해야 할 수 있습니다.
자세한 내용은 [패널에서 그룹화하기](#group-from-the-panel)를 참고하세요.

사용하는 데이터 소스가 필터링을 지원하지 않는 경우 특수 Dashboard 데이터 소스를 사용하는 것을 고려하세요.
자세한 내용은 [Dashboard 데이터 소스를 사용하여 모든 데이터 필터링하기](#filter-any-data-using-the-dashboard-data-source)를 참고하세요.

### 패널에서 그룹화하기

**Group by** 스위치가 켜져 있으면 대시보드 수준 제어가 아니라 패널에서 그룹화 차원을 설정할 수도 있습니다.
필터의 데이터 소스를 사용하는 패널 위에 커서를 올리면 **Group by** 선택기가 표시됩니다.

[그림: 패널의 그룹화 제어](https://grafana.com/media/docs/grafana/dashboards/screenshot-panel-groupby-v13.0.png)

패널 수준 **Group by** 제어에는 패널의 쿼리에서 사용할 수 있는 키만 포함됩니다. 이는 대시보드에서 사용할 수 있는 모든 키를 포함하는 대시보드 수준 제어와 대조됩니다.
선택 사항은 대시보드에서 같은 데이터 소스를 사용하는 모든 패널에 적용됩니다.

## Dashboard 데이터 소스를 사용하여 모든 데이터 필터링하기

데이터 소스가 필터 사용을 지원하지 않는 경우 Dashboard 데이터 소스를 사용하여 해당 데이터를 참조한 다음 새 패널에서 필터링할 수 있습니다.
이렇게 하면 원본 패널에 있는 데이터 소스의 제한을 우회할 수 있습니다.

[그림: Dashboard 데이터 소스가 설정된 패널의 쿼리 섹션](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-adhoc-filter-dashboard-ds-v12.2.png)

지원되지 않는 데이터 소스의 데이터에 필터를 사용하려면 다음 단계를 따르세요.

1. 필터링하려는 데이터가 있는 패널이 포함된 대시보드로 이동합니다.
1. 대시보드 모드 드롭다운 목록에서 **Editing**을 선택합니다.
1. **Add new element** 아이콘을 클릭하고 패널을 클릭하거나 대시보드로 끕니다.
1. **Configure visualization**을 클릭합니다.
1. 패널 편집 뷰의 **Queries** 탭에서 **Data source** 필드에 `Dashboard`를 입력하고 **-- Dashboard --**를 선택합니다.
1. 쿼리 설정 섹션에서 다음과 같이 선택합니다.
    - **Source panel** - 원본 데이터가 있는 패널을 선택합니다.
    - **Data** - 어노테이션만이 아니라 패널의 데이터를 사용하려면 **All Data**를 선택합니다. 기본 선택입니다.
    - **Filters** - 스위치를 켜면 참조된 패널의 데이터를 필터링할 수 있습니다.

    !!! note

        Dashboard 데이터 소스로 대시보드의 여러 패널을 참조하는 경우 필터링에는 한 번에 원본 패널 하나만 사용할 수 있습니다.

1. 패널에 필요한 다른 옵션을 설정합니다.
1. 오른쪽 위 모서리의 **Save**를 클릭합니다.
1. 변경 사항에 대한 설명을 선택적으로 입력하고 **Save**를 클릭합니다.
1. **Back**을 클릭합니다.
1. 대시보드 모드 드롭다운 목록에서 **Viewing**을 선택합니다.

이제 Dashboard 데이터 소스를 통해 원본 패널의 데이터를 필터링할 수 있습니다.
필요한 만큼 패널을 추가하세요.
