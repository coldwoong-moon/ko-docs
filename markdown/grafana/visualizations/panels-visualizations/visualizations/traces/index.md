<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/traces/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 트레이스

트레이스 시각화를 사용하면 요청이 인프라의 서비스를 거치는 과정을 따라갈 수 있습니다.
트레이스 시각화는 트레이스 데이터를 쉽게 해석할 수 있는 다이어그램으로 표시합니다. 트레이스 시각화는 현재 TraceQL이나 변수에서 사용된 traceID를 기준으로 트레이스 순회를 하나 렌더링합니다.

트레이스와 사용 방법에 대한 자세한 내용은 다음 문서를 참고하세요.

- [Explore의 트레이싱](../../../explore/trace-integration.md)
- [Tempo 데이터 소스](../../../../datasources/tempo/index.md)
- [Tempo 시작하기](https://grafana.com/docs/tempo/latest/getting-started)

[그림: 트레이스 보기 스크린샷](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-traces-visualization-11.5.png)

[Grafana Play: 트레이스 패널](https://play.grafana.org/d/edodkfmj0tce8f/)

## 트레이싱 시각화가 있는 패널 추가하기

Grafana 인스턴스에서 트레이싱 데이터를 사용할 수 있게 되면 Grafana 대시보드에 트레이싱 패널을 추가할 수 있습니다.

대시보드 변수 `traceID`를 사용하면 주어진 트레이스 ID에 해당하는 특정 트레이스를 표시하는 쿼리를 만들 수 있습니다.
대시보드 변수에 대한 자세한 내용은 [변수 문서](../../../dashboards/variables/index.md)를 참고하세요.

### 시작하기 전에

이 절차를 사용하려면 다음이 필요합니다.

- Grafana 인스턴스
- Grafana 인스턴스에 연결된 [Tempo 데이터 소스](../../../../datasources/tempo/index.md)

### 단계 {#add-the-traces-panel-query}

대시보드에서 트레이스 데이터를 보고 분석하려면 대시보드에 트레이스 시각화를 추가하고 패널 편집기를 사용하여 쿼리를 정의해야 합니다.
쿼리는 시각화에 표시되는 데이터를 결정합니다.
패널 편집기에 대한 자세한 내용은 [패널 편집기 문서](../../panel-editor-overview/index.md)를 참고하세요.

이 절차에서는 대시보드 변수와 템플릿을 사용하여 시각화할 트레이스 ID를 입력할 수 있게 합니다. `traceId`라는 변수를 사용하고 이를 템플릿 쿼리로 추가합니다.

1. Grafana 인스턴스에서 다음 중 하나를 수행합니다.
    - 새 대시보드인 경우: 패널을 클릭하거나 대시보드로 끌어옵니다.
    - 기존 대시보드인 경우: 대시보드 모드 드롭다운 목록에서 **Editing**을 선택하고 **Add new element** 아이콘을 클릭한 다음, 패널을 클릭하거나 대시보드로 끌어옵니다.

1. **Configure visualization**을 클릭하여 패널 편집 모드를 엽니다.
1. 쿼리 편집기에서 데이터 소스 목록을 클릭하고 적절한 트레이싱 데이터 소스를 선택합니다.
1. 패널 편집기의 오른쪽 위 모서리에서 **All visualizations** 탭을 선택하고 **Traces**를 검색하여 선택합니다.
1. **Panel options**에서 트레이스 패널의 **Title**을 입력하거나 [생성형 AI 기능](../../../dashboards/manage-dashboards/index.md#set-up-generative-ai-features-for-dashboards)을 사용하여 Grafana가 제목을 만들게 합니다.

    패널 편집기에 대한 자세한 내용은 [패널 옵션 설정하기 문서](../../configure-panel-options/index.md)를 참고하세요.

1. 쿼리 편집기에서 **TraceQL** 쿼리 유형 탭을 클릭합니다.
1. TraceQL 쿼리 필드에 `${traceId}`를 입력하여 대시보드 변수를 만듭니다. 이 변수는 템플릿 쿼리로 사용됩니다.

    [그림: 템플릿 쿼리 추가](https://grafana.com/static/img/docs/panels/traces/screenshot-traces-template-query.png)

1. **Back**을 클릭합니다.
1. **Add new element** 아이콘을 클릭하고 **Variable**을 클릭합니다.
1. 변수 유형이 **Custom**인 `traceId`라는 새 변수를 추가하고 필요하면 레이블을 지정합니다.

    [그림: 템플릿 쿼리 추가](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-traces-custom-variable-v11.5.png)

1. **Save**를 클릭합니다.
1. 선택적으로 변경 사항에 대한 설명을 입력하고 **Save**를 클릭합니다.
1. 대시보드 모드 드롭다운 목록에서 **Viewing**을 선택합니다.
1. 트레이스 패널에 사용된 데이터 소스의 유효한 트레이스 ID를 사용하고 대시보드 변수에서 ID를 편집하여 패널이 작동하는지 확인합니다.

    [그림: 트레이스 패널의 쿼리 결과](https://grafana.com/static/img/docs/panels/traces/screenshot-traces-traceid-panel.png)

## 테이블 시각화로 TraceQL 추가하기

대시보드에 트레이스 시각화를 추가할 수 있지만, 트레이스 ID를 대시보드 변수로 직접 추가해야 하는 것은 번거롭습니다.
대신 TraceQL 쿼리를 사용하여 특정 유형의 트레이스를 검색한 다음 일치하는 결과에서 적절한 트레이스를 선택하는 것이 더 유용합니다.

1. 트레이스 시각화를 추가한 것과 같은 대시보드의 대시보드 모드 드롭다운 목록에서 **Editing**을 선택합니다.
1. **Add new element** 아이콘을 클릭한 다음 패널을 클릭하거나 대시보드로 끌어옵니다.
1. **Configure visualization**을 클릭합니다.
1. 이전 작업에서 사용한 것과 같은 트레이스 데이터 소스를 선택합니다.
1. 패널 편집기의 오른쪽 위 모서리에서 **All visualizations** 탭을 선택하고 **Table**을 검색하여 선택합니다.
1. 쿼리 편집기에서 **TraceQL** 탭을 선택합니다.
1. **Panel options**에서 트레이스 패널의 **Title**을 입력하거나 [생성형 AI 기능](../../../dashboards/manage-dashboards/index.md#set-up-generative-ai-features-for-dashboards)을 사용하여 Grafana가 제목을 만들게 합니다.
1. 대시보드에서 시각화하려는 트레이스를 검색할 적절한 TraceQL 쿼리를 추가합니다. 이 예제에서는 단순한 정적 쿼리를 사용합니다. 다른 대시보드 변수가 있으면 이를 활용할 수 있도록 TraceQL 쿼리를 템플릿 쿼리로 작성할 수 있습니다. 이렇게 하면 이러한 변수를 기반으로 동적 쿼리를 만들 수 있습니다.

    [그림: 동적 쿼리 만들기](https://grafana.com/static/img/docs/panels/traces/screenshot-traces-dynamic-query.png)

1. **Save**를 클릭합니다.
1. 선택적으로 변경 사항에 대한 설명을 입력하고 **Save**를 클릭합니다.
1. **Back**을 클릭합니다.
1. 대시보드 모드 드롭다운 목록에서 **Viewing**을 선택합니다.

쿼리에서 결과가 반환되면 패널의 테이블에 결과가 렌더링됩니다.

[그림: 패널 테이블에 반환된 쿼리의 결과](https://grafana.com/static/img/docs/panels/traces/screenshot-traces-returned-query.png)

### 변수를 사용하여 트레이스에 다른 링크 추가하기

트레이스 시각화의 결과에는 트레이스를 렌더링하는 **Explore** 페이지로 가는 링크가 포함됩니다. 선택하면 `traceId` 대시보드 변수를 채우는 다른 링크를 테이블의 트레이스에 추가하여 같은 대시보드에서 트레이스를 시각화할 수 있습니다.

패널에 데이터 링크 집합을 만들려면 다음 단계를 사용합니다.

1. 패널 편집기 메뉴의 **Data links**에서 **Add link**를 클릭합니다.
1. 데이터 링크의 **Title**을 추가합니다.
1. 전체 대시보드가 렌더링될 때 브라우저의 주소 표시줄에서 대시보드의 UUID를 찾습니다. 이 링크는 같은 Grafana 인스턴스의 대시보드로 가는 링크이므로 대시보드의 경로만 필요합니다.

    [그림: 대시보드의 고유 식별자](https://grafana.com/static/img/docs/panels/traces/screensnot-traces-uuid-url.png)

1. **URL** 필드에 두 패널이 모두 포함된 대시보드에 대한 자체 참조를 만듭니다. 이 자체 참조는 테이블에서 선택한 트레이스의 값을 사용하여 대시보드 변수를 채웁니다. 이전 단계에서 얻은 대시보드의 경로를 사용하고, TraceQL 테이블에서 선택한 결과로 `traceId`의 값을 채웁니다.
    트레이스 ID는 반환된 결과에서 `traceID` 데이터 필드로 노출되므로 이를 대시보드 변수의 값으로 사용합니다.

    [그림: 링크를 편집하고 트레이스 링크 추가](https://grafana.com/static/img/docs/panels/traces/screenshot-traces-edit-link.png)

1. **Save**를 선택하여 데이터 링크를 저장합니다.
1. 선택적으로 변경 사항에 대한 설명을 입력하고 **Save**를 클릭합니다.
1. **Back**을 클릭합니다.
1. 대시보드 모드 드롭다운 목록에서 **Viewing**을 선택합니다.

이제 테이블 시각화에 일치하는 트레이스 목록이 표시됩니다. **TraceID**나 **SpanID** 필드를 선택하면 **Explore** 페이지를 열어 트레이스를 시각화하거나 데이터 링크를 따라가는 옵션이 제공되며, 다른 필드(예: **Start time**, **Name**, **Duration**)를 선택하면 자동으로 데이터 링크를 따라가 `traceId` 대시보드 변수를 채운 다음 트레이스 패널에 관련 트레이스를 표시합니다.

[그림: 트레이스 링크 선택](https://grafana.com/static/img/docs/panels/traces/screenshot-traces-trace-link.png)

[그림: 트레이스 링크를 따라가면 트레이스 ID가 채워지고 트레이스 보기가 표시됨](https://grafana.com/static/img/docs/panels/traces/screenshot-traces-trace-link-follow.png)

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

### Span filters options

**Span filters** 옵션은 시각화가 로드될 때 스팬 필터의 초기 상태를 제어하여 트레이스 분석 보기를 맞춤 설정할 수 있게 합니다.

| 옵션 | 설명 |
| ------ | ----------- |
| Filters | <p>초기 스팬 필터 상태를 설정하는 자유 형식 필터를 추가합니다. 텍스트 쿼리에는 **Text search**를, 기간 필터에는 `duration`을 사용하거나 `service.name`, `span.name` 같은 스팬 어트리뷰트를 사용합니다.</p><p>변수 보간을 지원합니다. 예를 들어 필터 값을 `$var`로 설정하면 시각화가 이를 `$var`라는 대시보드 변수의 값으로 바꿉니다.</p> |
| Show matches only | 스위치를 켜면 정의된 필터 기준과 일치하는 스팬만 표시합니다. 트레이스 해석을 단순하게 하는 데 도움이 됩니다. |
| Select critical path | 스위치를 켜면 임계 경로에 있는 스팬을 강조 표시합니다. 성능 병목과 그것이 전체 지연 시간에 미치는 영향을 식별하는 데 도움이 됩니다. |

기간 필터는 `duration` 키를 `=`, `>=`, `<=`, `>`, `<` 같은 연산자와 함께 사용합니다. 시각화에서 사용자는 **Show all spans**를 전환하여 필터링된 보기에서 모든 스팬 보기로 돌아갈 수 있습니다.
