<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/alert-list/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 경보 목록

경보 목록을 사용하면 추적하려는 중요한 경보의 목록을 표시할 수 있습니다. 발생, 보류 중, 정상 같은 경보의 현재 상태를 표시하도록 경보 목록을 설정할 수 있습니다. 경보에 대해 더 알아보려면 [Grafana 경보 개요](../../../../alerting/index.md)를 참고하세요.

[그림: 경보 목록 시각화](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-alert-list-v11.3.png)

대시보드가 로드될 때마다 이 시각화는 경보 목록을 쿼리하여 항상 최신 결과를 제공합니다.
현재 활성 상태인 경보만 표시하며, 과거 경보나 대시보드 시간 범위 필터링은 지원하지 않습니다.

[Grafana Play: 경보 목록](https://play.grafana.org/d/bdodlcyou483ke/)

## 경보 목록 설정하기

[대시보드를 만든](../../../dashboards/build-dashboards/create-dashboard/index.md) 후 경보 목록 시각화를 설정하는 방법은 다음 동영상을 참고하세요.

[동영상](https://www.youtube.com/watch?v=o4rK7_AXZ9Y)

## 설정 옵션

다음 절에서는 이 시각화의 패널 편집기 창에서 사용할 수 있는 설정 옵션을 설명합니다. 이러한 옵션은 가능한 한 Grafana에 나타나는 순서대로 나열되어 있습니다.

### Panel options

패널 편집기 창의 **Panel options** 섹션에서 패널 제목, 설명, 표시/숨기기 규칙 같은 옵션을 설정합니다.
더 알아보려면 [패널 옵션 설정하기](../../configure-panel-options/index.md)를 참고하세요.

| 옵션 | 설명 |
| ---------------------- | ------------------------------------------------------------------------------------- |
| Title | 이 필드에 입력한 텍스트는 패널 편집기와 대시보드에서 패널 상단에 나타납니다. [정의한 변수](../../../dashboards/variables/index.md)나 [내장 변수](../../../dashboards/variables/built-in-variables.md)를 사용할 수 있습니다. |
| Description | 패널의 용도 같은 중요한 정보를 사용자와 공유하기 위해 패널에 설명을 추가합니다. 이 필드에 입력한 텍스트는 패널의 왼쪽 위 모서리에 있는 툴팁에 나타납니다. 반대로 **Use as subtitle** 스위치를 켜면 설명이 패널 제목 바로 아래에 표시됩니다. [정의한 변수](../../../dashboards/variables/index.md)나 대시보드 범위의 [내장 변수](../../../dashboards/variables/built-in-variables.md)(예: `$__from`, `$__to`, `$__dashboard`, `$__org`, `$__user`)를 사용할 수 있습니다. 쿼리 범위의 전역 변수(예: `$__interval`, `$__interval_ms`)는 이 필드에서 사용할 수 없습니다. |
| Transparent background | 이 스위치를 켜고 꺼서 패널의 배경색을 대시보드와 같게 할지 여부를 제어합니다. |
| Panel links | 다른 대시보드, 패널, 외부 웹사이트로 가는 바로 가기를 만들려면 [패널에 링크](../../../dashboards/build-dashboards/manage-dashboard-links/index.md#panel-links)를 추가합니다. 패널 제목 옆의 아이콘을 클릭하여 패널 링크에 접근합니다. |
| Repeat options | 선택한 변수의 각 값에 대해 패널을 반복할지 여부를 설정합니다. |
| Show/hide rules | 다양한 규칙에 따라 패널을 표시하거나 숨길지 여부를 설정합니다. |

### Options

경보 목록 시각화를 조정하려면 다음 옵션을 사용합니다.

| 옵션 | 설명 |
| ---------- | --------------------------------------------------------------------------------------------------------- |
| View mode | 포괄적인 정보가 있는 상세 목록 형식으로 경보를 표시하는 **List**와, 경보를 요약된 단일 값 통계로 표시하는 **Stat** 중에서 선택합니다. |
| Group mode | 경보 인스턴스를 경보 규칙별로 그룹화하여 표시하는 **Default grouping**과, 사용자 지정 레이블 집합별로 그룹화하여 표시하는 **Custom grouping** 중에서 선택합니다. |
| Group by | **Custom grouping**을 선택한 경우 경보 인스턴스를 그룹화할 레이블 키를 선택합니다. |
| Max items | **Group mode**가 **Default grouping**일 때 나열할 최대 경보 수를 설정합니다. 이 옵션은 **Custom grouping**에서는 숨겨집니다. 기본적으로 Grafana는 이 값을 20으로 설정합니다. |
| [Sort order](#sort-order) | 표시되는 경보의 정렬 방식을 선택합니다. |
| Alerts linked to this dashboard | 스위치를 켜면 경보 목록이 있는 대시보드의 경보만 표시합니다. |

#### Sort order

표시되는 경보의 정렬 방식을 선택합니다. 다음 중에서 선택합니다.

- **Alphabetical (asc)** - 알파벳순입니다.
- **Alphabetical (desc)** - 알파벳 역순입니다.
- **Importance** - 1이 가장 높은 다음 값에 따른 중요도순입니다.
    - alerting: 1
    - firing: 1
    - no_data: 2
    - pending: 3
    - ok: 4
    - paused: 5
    - inactive: 5
- **Time (asc)** - 가장 오래된 활성 경보 인스턴스가 먼저 표시됩니다.
- **Time (desc)** - 가장 최근의 활성 경보 인스턴스가 먼저 표시됩니다.

### Filter options

이 옵션을 사용하면 선택한 쿼리, 폴더, 태그와 일치하는 경보만 표시하도록 제한할 수 있습니다.

| 옵션 | 설명 |
| ---------- | --------------------------------------------------------------------------------------------------------- |
| Alert name | 이름으로 경보를 필터링합니다. |
| Alert instance label | [레이블](../../../../alerting/fundamentals/alert-rules/annotation-label.md) 쿼리를 사용하여 경보 인스턴스를 필터링합니다. 예: `{severity="critical", instance=~"cluster-us-.+"}`. |
| Datasource | 선택한 데이터 소스의 경보를 필터링합니다. 특정 데이터 소스를 선택하면 다른 필터와 일치하더라도 Grafana 관리형 경보 규칙은 제외됩니다. Grafana 관리형 경보를 포함하려면 **-- Grafana --** 데이터 소스를 선택하거나 이 필드를 비워 둡니다. |
| Folder | 경보 규칙 폴더로 Grafana 관리형 경보 규칙을 필터링합니다. 이 옵션은 **Datasource**가 비어 있거나 **-- Grafana --**로 설정된 경우에만 사용할 수 있습니다. 대시보드 폴더로는 필터링하지 않습니다. |
| Show alerts with 0 instances | 인스턴스가 없는 경보 규칙을 필터링합니다. 인스턴스가 0개인 경보 규칙은 기본적으로 숨겨집니다. 이 스위치를 켜서 표시하도록 선택할 수 있습니다. 이러한 규칙에는 인스턴스가 없으므로 **Alert instance label** 필터가 설정되어 있으면 계속 숨겨집니다. |

!!! note

    Grafana는 Grafana 관리형 경보 규칙과 데이터 소스 관리형 경보 규칙을 구분합니다.
    **Datasource** 필터는 **-- Grafana --**를 선택하지 않는 한 데이터 소스 관리형 경보만 일치시키므로, 두 종류의 규칙에서 나온 경보를 모두 보려면 **Datasource**를 비워 두세요.

### Alert state filter options

이 시각화에 표시할 경보 상태를 선택합니다.

| 옵션 | 설명 |
| ---------- | --------------------------------------------------------------------------------------------------------- |
| Alerting / Firing | 현재 활성 상태이며 경보 조건을 발생시키고 있는 경보를 표시합니다. |
| Pending | 발생하기 전에 조건이 충족되기를 기다리는 전환 상태의 경보를 표시합니다. |
| No Data | 데이터 소스가 데이터를 반환하지 않는 경보를 표시합니다. 데이터 수집에 문제가 있음을 나타낼 수 있습니다. |
| Recovering | 경보 조건이 해소된 후 복구 중 상태에 있는 경보를 표시합니다. |
| Normal | 현재 충족된 경보 조건이 없는 정상 또는 해소 상태의 경보를 표시합니다. |
| Error | 오류가 발생한 경보를 표시합니다. 일반적으로 경보 처리 과정의 문제와 관련이 있습니다. |
