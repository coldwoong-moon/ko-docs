<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/table/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 테이블

테이블은 데이터를 열과 행으로 표시하도록 설계된 매우 유연한 시각화입니다. 테이블 시각화는 여러 데이터셋을 받아 그 사이를 전환하는 옵션을 제공할 수 있습니다. 이러한 다재다능함 덕분에 여러 데이터 유형을 보는 데 선호되는 시각화이며 데이터 분석에 도움이 됩니다.

[그림: 기본 테이블 시각화](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-basic-table-v11.3.png)

테이블 시각화를 사용하여 다음과 같은 데이터셋을 표시할 수 있습니다.

- 로그, 트레이스, 메트릭 같은 일반적인 데이터베이스 쿼리
- 재무 보고서
- 고객 목록
- 제품 카탈로그

스프레드시트에 넣고 싶은 정보라면 대체로 테이블로 시각화하는 것이 가장 좋습니다.

테이블은 색상 있는 텍스트와 셀 배경, 게이지, 스파크라인, 데이터 링크, JSON 코드, 이미지처럼 테이블 셀 안의 데이터를 시각화하는 다양한 스타일도 제공합니다.

!!! note

    현재 테이블에서는 어노테이션과 경보가 지원되지 않습니다.

## 테이블 시각화 설정하기

다음 동영상은 테이블 시각화에서 설정할 수 있는 옵션을 화면으로 안내합니다. 실제 설정 과정을 보려면 동영상을 확인하세요.

[동영상](https://www.youtube.com/watch?v=PCY7O8EJeJY)

[Grafana Play: Grafana의 테이블 시각화](https://play.grafana.org/d/OhR1ID6Mk/)

## 지원되는 데이터 형식

테이블 시각화는 열과 행 구조를 가진 모든 데이터를 지원합니다.

!!! note

    스파크라인이나 JSON 같은 셀 유형을 사용하는 경우 데이터 요구 사항이 해당 유형에 맞게 달라질 수 있습니다. 자세한 내용은 [Cell type](#cell-type)을 참고하세요.

### 예제

이 예제는 모든 테이블 셀에 데이터가 있는 기본 데이터셋을 보여 줍니다.

```csv
Column1, Column2, Column3
value1 , value2 , value3
value4 , value5 , value6
value7 , value8 , value9
```

다음 예제처럼 셀이 누락되었거나 테이블의 열과 행 구조가 완전하지 않으면 테이블 시각화는 데이터를 전혀 표시하지 않습니다.

```csv
Column1, Column2, Column3
value1 , value2 , value3
gap1   , gap2
value4 , value5 , value6
```

열을 숨겨야 하는 경우 [데이터 변환](../../query-transform-data/transform-data/index.md)이나 [필드 재정의](#field-overrides)를 사용하거나, 필요한 열만 반환하는 [쿼리를 작성](../../query-transform-data/index.md)하면 됩니다.

## 열 필터링

열 필터링을 사용하여 열 데이터가 표시되는 방식을 일시적으로 변경할 수 있습니다. 예를 들어 특정 값을 표시하거나 숨길 수 있습니다.

### 열 필터링 켜기

열 필터링을 켜려면 다음 단계를 따르세요.

1. Grafana에서 필터링할 열이 있는 테이블이 포함된 대시보드로 이동합니다.
1. 링크를 추가하려는 패널의 아무 부분에나 커서를 올려 오른쪽 위 모서리에 작업 메뉴를 표시합니다.
1. 메뉴를 클릭하고 **Edit**를 선택합니다.
1. 패널 편집기 창에서 **Table** 옵션 섹션을 펼칩니다.
1. [**Column filter** 스위치](#table-options)를 켭니다.

각 열 제목 옆에 필터 아이콘(깔때기)이 나타납니다.

[그림: 열 필터링이 켜진 상태](https://grafana.com/static/img/docs/tables/column-filter-with-icon.png)

### 열 값 필터링하기

열 값을 필터링하려면 다음 단계를 따르세요.

1. 열 제목 옆의 필터 아이콘(깔때기)을 클릭합니다.

    Grafana가 해당 열의 필터 옵션을 표시합니다.

    [그림: 열 값 필터링](https://grafana.com/media/docs/grafana/panels-visualizations/filter-column-values_12.2.png)

1. 표시할 값 옆의 체크박스를 클릭하거나 **Select all**을 클릭합니다.
1. 스크롤해서 찾는 대신 값을 선택할 수 있도록 상단의 검색 필드에 텍스트를 입력하여 해당 값을 표시합니다.
1. 여러 연산자 중에서 선택하여 열 값을 표시합니다.
    - **Contains** - 정규식 패턴과 일치하는지 확인합니다(기본 연산자).
    - **Expression** - 불리언 표현식을 평가합니다. 표현식에서 문자 `$`는 열 값을 나타냅니다(예: "$ >= 10 && $ <= 12").
    - 일반적인 비교 연산자: `=`, `!=`, `<`, `<=`, `>`, `>=`.

1. 표시된 모든 값을 필터에 추가하거나 필터에서 제거하려면 **Ok** 및 **Cancel** 버튼 위의 체크박스를 클릭합니다.

### 열 필터 지우기

필터가 적용된 열은 제목 옆에 파란색 필터가 표시됩니다.

[그림: 필터링된 열](https://grafana.com/static/img/docs/tables/filtered-column.png)

필터를 제거하려면 파란색 필터 아이콘을 클릭한 다음 **Clear filter**를 클릭합니다.

## 테이블 셀에서 교차 필터링하기

테이블에서는 시각화에서 직접 대시보드 교차 필터를 적용할 수 있습니다. 교차 필터링에는 **Group by** 변수와 Prometheus나 Loki처럼 대시보드 필터를 지원하는 데이터 소스가 필요합니다.

교차 필터링을 활성화하려면 다음 단계를 따르세요.

1. x축 필드에 필드 재정의를 추가하고 **Standard options > Cross-filter**를 선택합니다.
1. **Cross-filter** 스위치를 켭니다.
1. 필터링할 값이 있는 시리즈를 클릭하여 필터 컨트롤을 표시합니다.

    [그림: 셀에 필터 아이콘이 표시된 테이블](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-table-adhoc-filter-v12.2.png)

1. 해당 값으로 필터링하거나 해당 값을 제외하는 필터 아이콘을 클릭합니다.

    해당 필드를 포함하거나 제외하는 필터가 추가되어 대시보드 상단에 표시됩니다.

1. 대시보드 상단의 필터 필드에서 필요에 따라 다음을 수행합니다.
    - 연산자를 `=~`, `!~`, `<`, `<=`, `>`, `>=` 중 하나로 변경합니다.
    - 필터를 삭제합니다.

이 방식으로 필터를 적용하는 방법에 대한 자세한 내용은 [교차 필터링](../../../dashboards/build-dashboards/filter-group-by/index.md#dashboard-drilldown-with-filters)을 참고하세요.

## 열 정렬하기

열 제목을 클릭하면 정렬 순서가 기본값에서 내림차순, 오름차순으로 바뀝니다. 클릭할 때마다 정렬 순서가 순환 순서의 다음 옵션으로 변경됩니다. `Cmd` 또는 `Ctrl` 키를 누른 채 열 이름을 클릭하면 여러 열을 정렬할 수 있습니다.

[그림: 내림차순 정렬](https://grafana.com/static/img/docs/tables/sort-descending.png)

## 데이터셋 선택기

쿼리한 데이터에 여러 데이터셋이 포함되어 있으면 테이블 하단에 드롭다운 목록이 표시되므로 시각화할 데이터셋을 선택할 수 있습니다. 이 옵션은 패널을 편집할 때만 사용할 수 있습니다.

[그림: 여러 데이터셋이 있는 테이블 시각화](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-table-multi-dataset-v11.3.png)

## 중첩 테이블

테이블은 펼칠 수 있는 행 안에 하위 테이블을 표시할 수 있습니다. 이러한 중첩 테이블은 [Group to nested tables 변환](../../query-transform-data/transform-data/index.md#group-to-nested-tables)을 사용하여 추가할 수 있습니다. 이 변환은 하나 이상의 필드로 행을 그룹화하고, 계산을 적용하여 중첩된 행 데이터를 요약할 수 있습니다.

[그림: 모든 행이 접힌 테이블](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-nested-table-collapsed-v13.1.png)

행의 펼치기 아이콘을 클릭하여 중첩 테이블을 표시하거나 숨깁니다.

[그림: 두 행이 펼쳐져 중첩된 하위 테이블이 표시된 테이블](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-nested-table-expanded-v13.1.png)

중첩 테이블에서 중첩된 행과 최상위 행을 정렬하려면 열 제목을 클릭하여 정렬 순서를 기본값에서 내림차순, 오름차순으로 변경합니다. 클릭할 때마다 정렬 순서가 순환 순서의 다음 옵션으로 변경됩니다. `Cmd` 또는 `Ctrl` 키를 누른 채 열 이름을 클릭하면 여러 열을 정렬할 수 있습니다.

[그림: 내림차순 정렬](https://grafana.com/static/img/docs/tables/sort-descending.png)

임계값, 단위 또는 다른 셀 유형을 적용하는 경우처럼 중첩 테이블 안의 필드 표시를 제어하려면 **Target fields** 옵션을 **Nested**로 설정한 [필드 재정의](#field-overrides)를 사용하세요. 자세한 내용은 [중첩 테이블 필드에 재정의 적용하기](#apply-overrides-to-nested-table-fields)를 참고하세요.

## 설정 옵션

### Panel options

패널 편집기 창의 **Panel options** 섹션에서 패널 제목, 설명, 표시/숨기기 규칙 같은 옵션을 설정합니다.
더 알아보려면 [패널 옵션 설정하기](../../configure-panel-options/index.md)를 참고하세요.

| 옵션 | 설명 |
| ---------------------- | ------------------------------------------------------------------------------------- |
| Title | 이 필드에 입력한 텍스트는 패널 편집기와 대시보드에서 패널 위쪽에 나타납니다. [직접 정의한 변수](../../../dashboards/variables/index.md)나 [내장 변수](../../../dashboards/variables/built-in-variables.md)를 사용할 수 있습니다. |
| Description | 패널의 용도 같은 중요한 정보를 사용자와 공유하기 위해 패널에 설명을 추가합니다. 이 필드에 입력한 텍스트는 패널의 왼쪽 위 모서리에 있는 툴팁에 나타납니다. 반대로 **Use as subtitle** 스위치를 켜면 설명이 패널 제목 바로 아래에 표시됩니다. [정의한 변수](../../../dashboards/variables/index.md)나 대시보드 범위의 [내장 변수](../../../dashboards/variables/built-in-variables.md)(예: `$__from`, `$__to`, `$__dashboard`, `$__org`, `$__user`)를 사용할 수 있습니다. 쿼리 범위의 전역 변수(예: `$__interval`, `$__interval_ms`)는 이 필드에서 사용할 수 없습니다. |
| Transparent background | 이 스위치를 켜고 꺼서 패널의 배경색을 대시보드와 같게 할지 제어합니다. |
| Panel links | [패널에 링크](../../../dashboards/build-dashboards/manage-dashboard-links/index.md#panel-links)를 추가하여 다른 대시보드, 패널, 외부 웹사이트로 가는 바로 가기를 만듭니다. 패널 제목 옆의 아이콘을 클릭하여 패널 링크에 접근합니다. |
| Auto fit | 자동 그리드 레이아웃에서 패널 크기를 내용에 맞출지 행 높이를 유지할지 설정합니다. 레이아웃 설정을 따르려면 **Default**를, 재정의하려면 **On** 또는 **Off**를 선택합니다. 자세한 내용은 [Auto fit](#auto-fit)을 참고하세요. (공개 프리뷰) |
| Repeat options | 선택한 변수의 각 값에 대해 패널을 반복할지 여부를 설정합니다. |
| Show/hide rules | 다양한 규칙에 따라 패널을 표시하거나 숨길지 여부를 설정합니다. |

#### Auto fit

!!! note

    Auto fit은 현재 [공개 미리 보기](https://grafana.com/docs/release-life-cycle/) 상태입니다. 기능 토글: `grafana.dashboardsAutoHeightPanels`

자동 그리드 레이아웃을 사용하는 대시보드에서는 이 시각화가 있는 패널의 크기를 고정된 행 높이가 아니라 내용에 맞출 수 있습니다.
각 패널은 레이아웃에 설정된 **Min height**와 **Max height** 범위 안에서 커지거나 작아집니다.
내용이 최대 높이보다 크면 패널은 더 이상 커지지 않고 내용이 스크롤됩니다.

개별 패널의 레이아웃 설정을 재정의하려면 패널을 선택하고 사이드바의 **Auto fit** 섹션에서 다음 옵션 중 하나를 선택합니다.

- **Default:** 패널이 레이아웃 설정을 따릅니다.
- **On:** 레이아웃의 **Auto fit**이 꺼져 있어도 패널이 내용에 맞춰집니다.
- **Off:** 레이아웃의 **Auto fit**이 켜져 있어도 패널이 행 높이를 유지합니다.

자세한 내용은 [패널을 내용에 자동으로 맞추기](../../../dashboards/build-dashboards/create-dashboard/index.md#auto-fit-panels-to-content)를 참고하세요.

### Table options

| 옵션 | 설명 |
| -------------------- | --------------------------------------------------------- |
| Show table header | 데이터 소스에서 가져온 열 이름을 표시하거나 숨깁니다. |
| Show row numbers | 테이블 왼쪽에 행 번호를 표시합니다. 자세한 내용은 [Show row numbers](#show-row-numbers)를 참고하세요. |
| Frozen columns | 테이블 왼쪽부터 열을 고정합니다. 고정할 열의 수를 설정하는 값을 입력합니다. |
| Cell height | 셀의 높이를 설정합니다. **Small**, **Medium**, **Large** 중에서 선택합니다. |
| Max row height | 테이블 행의 최대 높이를 정의합니다. 하나 이상의 열에 **Wrap text**를 활성화한 경우 유용할 수 있습니다. |
| Enable pagination | 스위치를 전환하여 한 번에 표시되는 테이블 행 수를 제어합니다. 켜면 페이지 크기가 테이블 높이에 맞게 자동으로 조정됩니다. 이 옵션은 쿼리에 영향을 주지 않습니다. |
| Minimum column width | 열 너비의 하한을 픽셀 단위로 정의합니다. 기본적으로 테이블 열의 최소 너비는 150픽셀입니다. 휴대폰이나 태블릿처럼 화면이 작은 기기에서는 테이블 기반 패널이 대시보드에서 올바르게 렌더링되도록 값을 `50`으로 줄이세요. |
| Column width | 너비가 자동으로 설정되도록 하는 대신 열 너비를 픽셀 단위로 정의합니다. 기본적으로 Grafana는 테이블 크기와 최소 열 너비를 기준으로 열 너비를 계산합니다. |
| Column alignment | Grafana가 셀 내용을 정렬하는 방식을 설정합니다. **Auto**(기본값), **Left**, **Center**, **Right** 중에서 선택합니다. |
| Column filter | 열 데이터가 표시되는 방식을 일시적으로 변경합니다. 예를 들어 특정 값을 표시하거나 숨깁니다. 자세한 내용은 [열 필터링](#column-filtering)을 참고하세요. |
| Wrap text | 셀 내용의 텍스트 줄바꿈을 활성화합니다. |
| Wrap header text | 열 머리글의 텍스트 줄바꿈을 활성화합니다. |

#### Show row numbers

테이블 왼쪽에 행 위치를 표시하려면 **Show row numbers**를 활성화합니다. 번호는 `1`부터 시작하고 정렬 및 필터링 후 표시된 순서를 반영하며 여러 페이지에 걸쳐 이어집니다.

중첩 테이블의 경우 각 중첩 테이블은 `1`부터 시작하는 자체 번호를 가지며 푸터 행에는 번호가 매겨지지 않습니다. 부모 행을 펼쳐도 부모 번호는 바뀌지 않습니다.

행 번호는 데이터 필드가 아니며 크기를 조정하거나 고정을 해제할 수 없습니다.

### Table footer options

테이블 푸터는 필드에 대한 계산(및 리듀서 함수)의 결과를 표시합니다. 푸터는 **Calculation** 드롭다운 목록에서 옵션을 선택한 후에만 표시됩니다.

[그림: 열려 있는 푸터 계산 선택기](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-table-footer-selector-v12.2.png)

최소, 최대, 첫 번째, 마지막, 합계 등 여러 계산 중에서 선택할 수 있습니다. 전체 옵션 목록은 [계산](../../query-transform-data/calculation-types/index.md)을 참고하세요.

테이블 푸터에서는 다음이 적용됩니다.

- 여러 계산을 한 번에 적용할 수 있습니다.
- 계산과 리듀서 함수는 기본적으로 테이블의 모든 필드에 적용됩니다. 계산이나 함수를 적용할 필드를 제어하려면 대신 재정의에서 테이블 푸터를 추가하세요.
- 숫자가 아닌 필드에 수학 함수를 활성화하면 해당 필드에는 그 함수에 대한 내용이 표시되지 않습니다.

다음 그림에서는 여러 계산(**Mean**, **Max**, **Last**)이 적용되었습니다.

[그림: 평균, 최댓값, 마지막 값을 표시하는 푸터가 있는 테이블](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-tablefooter-v12.2.png)

앞의 그림에서 수학 함수인 **Mean**과 **Max**는 테이블의 텍스트 필드에 적용되지 않은 것도 볼 수 있습니다. 해당 필드에는 **Last** 함수만 적용되었습니다.

!!! note

    **Markdown + HTML** 같은 셀 유형에 적용된 계산은 예상하지 못한 결과를 낼 수 있습니다.

### Cell options

셀 옵션을 사용하면 테이블에서 데이터가 표시되는 방식을 제어할 수 있습니다. 옵션은 선택한 셀 유형에 따라 다르며 각 셀 유형의 설명에 정리되어 있습니다. 다음 표는 각 셀 유형에 대한 짧은 설명과 더 자세한 설명 및 셀 유형 옵션으로 가는 링크를 제공합니다.

#### Cell type

기본적으로 Grafana는 표시 설정을 자동으로 선택합니다. 다음 셀 유형 중 하나를 선택하여 이 설정을 재정의하고 모든 필드의 기본 표시를 제어할 수 있습니다. 일부 셀 유형에는 추가 설정을 사용할 수 있습니다.

모든 필드가 아니라 일부 필드에만 셀 유형을 적용하려면 **Cell options > Cell type** 필드 재정의를 사용하면 됩니다.

| 셀 유형 | 설명 |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| [Auto](#auto) | 기본 텍스트 및 숫자 셀입니다. |
| [Colored text](#colored-text) | 임계값, 값 매핑 또는 색 구성표가 설정되어 있으면 셀 텍스트가 해당하는 색으로 표시됩니다. |
| [Colored background](#colored-background) | 임계값, 값 매핑 또는 색 구성표가 설정되어 있으면 셀 배경이 해당하는 색으로 표시됩니다. |
| [Data links](#data-links) | 셀 텍스트에 설정된 데이터 링크의 제목이 반영됩니다.|
| [Gauge](#gauge) | 값이 가로 막대 게이지로 표시됩니다. [Gauge display mode](#gauge-display-mode) 및 [Value display](#value-display) 옵션을 설정할 수 있습니다. |
| [Sparkline](#sparkline) | 값을 스파크라인으로 렌더링하여 표시합니다. |
| [JSON View](#json-view) | 값을 코드 형식으로 표시합니다. |
| [Pill](#pill) | 쉼표로 구분된 문자열의 각 항목을 색이 있는 블록으로 표시합니다. |
| [Markdown + HTML](#markdown--html) | 서식 있는 Markdown 또는 HTML 콘텐츠를 표시합니다. |
| [Image](#image) | 값이 URL이거나 base64로 인코딩된 이미지일 때 이미지를 표시합니다. |
| [Actions](#actions) | 클릭하면 기본적인 비인증 API 호출을 트리거하는 버튼을 셀에 표시합니다. |

#### Auto

기본 텍스트 및 숫자 셀입니다.

다음과 같은 셀 옵션이 있습니다.

| 옵션 | 설명 |
| ------ | ----------- |
| Cell value inspect | <p>테이블 셀에서 값 검사를 활성화합니다. 스위치를 켜면 셀의 검사 아이콘을 클릭할 때 **Plain text**와 **Code editor** 두 탭이 있는 **Inspect value** 드로어가 열립니다.</p><p>Grafana는 셀의 데이터 유형을 자동으로 감지하고 관련 탭이 표시된 상태로 드로어를 열려고 시도합니다. 하지만 탭 사이를 자유롭게 전환할 수 있습니다.</p> |
| Tooltip from field | **Tooltip from field** 스위치를 켜면 다른 필드(또는 열)의 값을 툴팁에 사용합니다. 자세한 내용은 [Tooltip from field](#tooltip-from-field)를 참고하세요. |
| Styling from field | **Styling from field** 스위치를 켜면 다른 필드(또는 열)의 스타일을 적용합니다. 참조하는 필드에는 JSON 객체 구문 형식의 CSS 프로퍼티가 있어야 합니다(예: `{"name":"John"}`). 자세한 내용은 [Styling from field](#styling-from-field)를 참고하세요. |

#### Colored text

임계값, 값 매핑 또는 색 구성표가 설정되어 있으면 셀 텍스트가 해당하는 색으로 표시됩니다.

[그림: Colored text 셀 유형이 있는 테이블](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-table-colored-text-v11.3-2.png)

Colored text 셀 유형에는 다음 옵션이 있습니다.

| 옵션 | 설명 |
| ------ | ----------- |
| Cell value inspect | <p>테이블 셀에서 값 검사를 활성화합니다. 스위치를 켜면 셀의 검사 아이콘을 클릭할 때 **Plain text**와 **Code editor** 두 탭이 있는 **Inspect value** 드로어가 열립니다.</p><p>Grafana는 셀의 데이터 유형을 자동으로 감지하고 관련 탭이 표시된 상태로 드로어를 열려고 시도합니다. 하지만 탭 사이를 자유롭게 전환할 수 있습니다.</p> |
| Tooltip from field | **Tooltip from field** 스위치를 켜면 다른 필드(또는 열)의 값을 툴팁에 사용합니다. 자세한 내용은 [Tooltip from field](#tooltip-from-field)를 참고하세요. |
| Styling from field | **Styling from field** 스위치를 켜면 다른 필드(또는 열)의 스타일을 적용합니다. 참조하는 필드에는 JSON 객체 구문 형식의 CSS 프로퍼티가 있어야 합니다(예: `{"name":"John"}`). 자세한 내용은 [Styling from field](#styling-from-field)를 참고하세요. |

#### Colored background

임계값, 값 매핑 또는 색 구성표가 설정되어 있으면 셀 배경이 해당하는 색으로 표시됩니다.

[그림: Colored background 셀 유형이 있는 테이블](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-table-colored-bkgrnd-v11.3-2.png)

행별로 배경 셀 색을 설정할 수도 있습니다.

[그림: 배경 셀 색이 행에 적용된 테이블](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-table-colored-row-v11.3.png)

Colored background 셀 유형에는 다음 옵션이 있습니다.

| 옵션 | 설명 |
| ------ | ----------- |
| Background display mode | **Basic**과 **Gradient** 중에서 선택합니다. |
| Apply to entire row | 스위치를 켜면 셀에 설정된 배경색을 행 전체에 적용합니다. 둘 이상의 필드에 이 옵션이 활성화된 경우(예: 패널 수준 셀 유형이나 여러 필드를 대상으로 하는 재정의를 통해 설정한 경우) 행은 일치하는 첫 번째(가장 왼쪽) 열의 색을 사용합니다. |
| Cell value inspect | <p>테이블 셀에서 값 검사를 활성화합니다. 스위치를 켜면 셀의 검사 아이콘을 클릭할 때 **Plain text**와 **Code editor** 두 탭이 있는 **Inspect value** 드로어가 열립니다.</p><p>Grafana는 셀의 데이터 유형을 자동으로 감지하고 관련 탭이 표시된 상태로 드로어를 열려고 시도합니다. 하지만 탭 사이를 자유롭게 전환할 수 있습니다.</p> |
| Tooltip from field | **Tooltip from field** 스위치를 켜면 다른 필드(또는 열)의 값을 툴팁에 사용합니다. 자세한 내용은 [Tooltip from field](#tooltip-from-field)를 참고하세요. |
| Styling from field | **Styling from field** 스위치를 켜면 다른 필드(또는 열)의 스타일을 적용합니다. 참조하는 필드에는 JSON 객체 구문 형식의 CSS 프로퍼티가 있어야 합니다(예: `{"name":"John"}`). 자세한 내용은 [Styling from field](#styling-from-field)를 참고하세요. |

#### Data links

데이터 링크를 설정했다면 셀 유형이 **Auto**일 때 셀 텍스트를 클릭할 수 있게 됩니다. 셀 유형을 **Data links**로 변경하면 셀 텍스트에 설정된 데이터 링크의 제목이 반영됩니다. 데이터 링크 텍스트의 적용을 더 세밀하게 제어하려면 **Cell option > Cell type > Data links** 필드 재정의를 사용하세요.

#### Gauge

이 셀 유형을 사용하면 셀을 여러 표현 유형의 그래픽 게이지로 표시할 수 있습니다.

Gauge 셀 유형에는 다음 옵션이 있습니다.

| 옵션 | 설명 |
| ------------------ | -------------------------------------------------------------------------------------------------------------- |
| Gauge display mode | 사용할 게이지의 유형을 제어합니다. 자세한 내용은 [Gauge display mode](#gauge-display-mode)를 참고하세요. |
| Value display | 값이 표시되는 방식을 제어합니다. 자세한 내용은 [Value display](#value-display)를 참고하세요. |
| Tooltip from field | **Tooltip from field** 스위치를 켜면 다른 필드(또는 열)의 값을 툴팁에 사용합니다. 자세한 내용은 [Tooltip from field](#tooltip-from-field)를 참고하세요. |
| Styling from field | **Styling from field** 스위치를 켜면 다른 필드(또는 열)의 스타일을 적용합니다. 참조하는 필드에는 JSON 객체 구문 형식의 CSS 프로퍼티가 있어야 합니다(예: `{"name":"John"}`). 자세한 내용은 [Styling from field](#styling-from-field)를 참고하세요. |

!!! note

    게이지의 최댓값과 최솟값은 전체 데이터셋에서 가장 작은 값과 가장 큰 값으로 자동 설정됩니다. 최댓값/최솟값을 전체 데이터셋에서 가져오지 않으려면 [필드 재정의](#field-overrides)를 사용하여 열마다 설정할 수 있습니다.

##### Gauge display mode

세 가지 게이지 표시 모드를 설정할 수 있습니다.

| 옵션 | 설명 |
| ------ | ----------- |
| Basic | 임계값 수준이 게이지의 색을 정의하는 단순한 게이지를 표시합니다. [그림: Basic 게이지 모드의 테이블 셀](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-gauge-mode-basic-v11.3.png) |
| Gradient | 임계값 수준이 그라데이션을 정의합니다. [그림: Gradient 게이지 모드의 테이블 셀](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-gauge-mode-gradient-v11.3.png) |
| Retro LCD | 게이지가 켜지거나 꺼진 작은 셀로 나뉩니다. [그림: Retro LCD 게이지 모드의 테이블 셀](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-gauge-mode-retro-v11.3.png) |

##### Value display

게이지 옆에 표시되는 레이블은 값에 따라 색을 지정하거나, 테마 텍스트 색에 맞추거나, 숨기도록 설정할 수 있습니다.

| 옵션 | 설명 |
| ------ | ----------- |
| Value color | 레이블의 색이 값에 따라 지정됩니다. [그림: 값 색으로 표시된 레이블이 있는 테이블](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-labels-value-color-v11.3.png) |
| Text color | 레이블이 테마 텍스트 색과 일치합니다. [그림: 테마 색으로 표시된 레이블이 있는 테이블](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-labels-text-color-v11.3.png) |
| Hidden | 레이블이 숨겨집니다. [그림: 레이블이 숨겨진 테이블](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-labels-hidden-v11.3.png) |

#### Sparkline

이 셀 유형은 값을 스파크라인으로 렌더링하여 표시합니다. 여러 시계열이 있는 데이터에 스파크라인을 표시하려면 [Time series to table 변환](../../query-transform-data/transform-data/index.md#time-series-to-table-transform)을 사용하여 테이블이 표시할 수 있는 형식으로 처리하세요.

[표준 색 구성표 옵션](../../configure-standard-options/index.md#color-scheme)에서 필드의 색 구성표를 **From thresholds (by value)** 로 설정하고, 재정의를 사용하고, **Gradient mode**를 **Scheme**으로 설정하면 임계값을 사용하여 스파크라인의 색을 지정할 수 있습니다. 임계값이 정의되어 있으면 스파크라인은 선을 따라 임계값 수준을 자동으로 반영합니다.

[그림: Sparkline 셀 유형을 사용하는 테이블](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-table-as-sparkline-v11.3.png)

Sparkline 셀 유형 옵션은 다음 표에 설명되어 있습니다.

**Hide value**를 제외한 모든 스파크라인 스타일 옵션에 대한 더 자세한 내용은 [시계열 그래프 스타일 문서](../time-series/index.md#graph-styles-options)를 참고하세요.

| 옵션 | 설명 |
| ------------------- | --------------------------------------------------------------------------------------------- |
| Hide value | 스위치를 켜거나 꺼서 스파크라인에 셀 값을 표시하거나 숨깁니다. |
| Style | 시계열 데이터를 **Lines**, **Bars**, **Points** 중 무엇으로 표시할지 선택합니다. 재정의를 사용하면 같은 그래프에서 여러 스타일을 결합할 수 있습니다. |
| Line interpolation | 그래프가 시리즈 선을 보간하는 방식입니다. 다음 중에서 선택합니다.<ul><li>**Linear** - 포인트를 직선으로 연결합니다.</li><li>**Smooth** - 포인트 사이의 전환을 매끄럽게 하는 곡선으로 포인트를 연결합니다.</li><li>**Step before** - 선이 포인트 사이의 계단으로 표시됩니다. 포인트는 계단의 끝에 렌더링됩니다.</li><li>**Step after** - 선이 포인트 사이의 계단으로 표시됩니다. 포인트는 계단의 시작에 렌더링됩니다.</li></ul> |
| Line width | **Line width** 슬라이더를 사용하여 설정하는 시리즈 선 또는 막대 윤곽선의 두께입니다. |
| Fill opacity | **Fill opacity** 슬라이더를 사용하여 설정하는 시리즈 영역 채우기 색입니다. |
| Gradient mode | Gradient mode는 시리즈 색을 기반으로 하는 그라데이션 채우기를 제어합니다. 그라데이션의 모양은 **Fill opacity** 설정의 영향을 받습니다. 색을 변경하려면 표준 색 구성표 필드 옵션을 사용하세요. 자세한 내용은 [Color scheme](../../configure-standard-options/index.md#color-scheme)을 참고하세요. 다음 중에서 선택합니다.<ul><li>**None** - 그라데이션 채우기가 없습니다. 기본 설정입니다.</li><li>**Opacity** - y축 값이 커질수록 채우기의 불투명도가 높아지는 불투명도 그라데이션입니다.</li><li>**Hue** - 시리즈 색의 색조를 기반으로 하는 은은한 그라데이션입니다.</li><li>**Scheme** - 색 구성표가 **From thresholds (by value)** 로 설정되고 임계값이 정의되어 있으면 스파크라인 선 색이 설정된 임계값 수준을 자동으로 반영합니다.</li></ul> |
| Line style | 다음 중에서 선택합니다.<ul><li>**Solid**</li><li>**Dash** - 파선의 길이와 간격을 선택합니다. 기본 파선 간격은 10, 10입니다.</li><li>**Dots** - 점 간격을 선택합니다. 기본 점 간격은 0, 10입니다.</li></ul> |
| Connect null values | 데이터의 간격인 null 값이 그래프에 나타나는 방식입니다. null 값을 연결하여 연속된 선을 만들거나, 데이터의 간격이 더 이상 연결되지 않는 임계값을 설정할 수 있습니다. 다음 중에서 선택합니다.<ul><li>**Never** - 데이터에 간격이 있는 시계열 데이터 포인트를 절대 연결하지 않습니다.</li><li>**Always** - 데이터에 간격이 있는 시계열 데이터 포인트를 항상 연결합니다.</li><li>**Threshold** - 데이터의 간격을 더 이상 연결하지 않는 임계값을 지정합니다. 연결할 데이터 간격의 크기를 알고 있거나 간격이 알려진 범위 안에 있고, 이 범위를 벗어난 간격은 연결하지 않아야 하는 경우에 유용할 수 있습니다.</li></ul> |
| Show points | 선이나 막대에 데이터 포인트를 표시할지 여부입니다. 다음 중에서 선택합니다. <ul><li>**Auto** - Grafana가 데이터의 밀도에 따라 포인트의 표시 여부를 결정합니다. 밀도가 낮으면 포인트가 나타납니다.</li><li>**Always** - 데이터셋의 밀도와 관계없이 포인트를 표시합니다.</li><li>**Never** - 포인트를 표시하지 않습니다.</li></ul> |
| Point size | 포인트의 크기를 지름 1~40픽셀로 설정합니다. |
| Bar alignment | 데이터 포인트를 기준으로 막대의 위치를 설정합니다. |
| Tooltip from field | **Tooltip from field** 스위치를 켜면 다른 필드(또는 열)의 값을 툴팁에 사용합니다. 자세한 내용은 [Tooltip from field](#tooltip-from-field)를 참고하세요. |
| Styling from field | **Styling from field** 스위치를 켜면 다른 필드(또는 열)의 스타일을 적용합니다. 참조하는 필드에는 JSON 객체 구문 형식의 CSS 프로퍼티가 있어야 합니다(예: `{"name":"John"}`). 자세한 내용은 [Styling from field](#styling-from-field)를 참고하세요. |

#### JSON View

이 셀 유형은 값을 코드 형식으로 표시합니다. 값이 객체이면 마우스를 올렸을 때 JSON 객체가 나타납니다.

[그림: JSON 뷰](https://grafana.com/static/img/docs/tables/json-view.png)

다음과 같은 셀 옵션이 있습니다.

| 옵션 | 설명 |
| ------ | ----------- |
| Cell value inspect | <p>테이블 셀에서 값 검사를 활성화합니다. 스위치를 켜면 셀의 검사 아이콘을 클릭할 때 **Plain text**와 **Code editor** 두 탭이 있는 **Inspect value** 드로어가 열립니다.</p><p>Grafana는 셀의 데이터 유형을 자동으로 감지하고 관련 탭이 표시된 상태로 드로어를 열려고 시도합니다. 하지만 탭 사이를 자유롭게 전환할 수 있습니다.</p> |
| Tooltip from field | **Tooltip from field** 스위치를 켜면 다른 필드(또는 열)의 값을 툴팁에 사용합니다. 자세한 내용은 [Tooltip from field](#tooltip-from-field)를 참고하세요. |
| Styling from field | **Styling from field** 스위치를 켜면 다른 필드(또는 열)의 스타일을 적용합니다. 참조하는 필드에는 JSON 객체 구문 형식의 CSS 프로퍼티가 있어야 합니다(예: `{"name":"John"}`). 자세한 내용은 [Styling from field](#styling-from-field)를 참고하세요. |

#### Pill

**Pill** 셀 유형은 쉼표로 구분된 문자열의 각 항목을 색이 있는 블록으로 표시합니다.

[그림: Pill 셀 유형을 사용하는 테이블](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-table-pill-cells-v12.2.png)

각 텍스트에 적용된 색은 테이블 전체에서 유지됩니다. 예를 들어 "test"라는 단어가 처음에 빨간색 필로 표시되면 항상 빨간색 필로 표시됩니다.

Pill 셀 유형에는 다음 데이터 형식이 지원됩니다.

- 쉼표로 구분된 값(`cows,chickens,goats`)
- 유형이 균일하거나(`(["cows","chickens","goats"])`) 혼합된(`[1,2,3,"foo",42,"bar"]`) JSON 배열

**Tooltip from field** 스위치를 켜면 다른 필드(또는 열)의 값을 툴팁에 사용합니다. 자세한 내용은 [Tooltip from field](#tooltip-from-field)를 참고하세요.

#### Markdown + HTML

**Markdown + HTML** 셀 유형은 [GitHub-Flavored Markdown](https://github.github.com/gfm/) 사양을 사용하여 렌더링된 서식 있는 Markdown 또는 HTML 콘텐츠를 표시합니다. 서식이 지정된 문자열, 링크 목록 또는 그 밖의 동적인 경우처럼, 미리 서식을 지정한 사용자 지정 정보를 테이블 데이터와 함께 표시해야 할 때 유용합니다.

이 셀 유형에서는 셀 내용에 따라 셀 크기가 동적으로 조정되도록 하는 **Dynamic height** 스위치를 전환할 수 있습니다. 동적 높이를 활성화하면 테이블 가상화가 비활성화되므로, 동적 높이를 사용하는 경우 큰 테이블에서 성능 문제를 피하기 위해 **Pagination**도 켜는 것을 강력히 권장합니다.

기본적으로 렌더링된 HTML은 정제(sanitize)됩니다. 정제되지 않은 HTML은 Grafana 인스턴스에서 [`disable_sanitize_html`](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#disable_sanitize_html) 옵션이 true로 설정된 경우에만 이 셀에 렌더링할 수 있습니다.

**Tooltip from field** 스위치를 켜면 다른 필드(또는 열)의 값을 툴팁에 사용합니다. 자세한 내용은 [Tooltip from field](#tooltip-from-field)를 참고하세요.

[그림: Pill 셀 유형을 사용하는 테이블](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-table-markdown-v12.2.png)

#### Image

이미지 URL이거나 base64로 인코딩된 이미지인 필드 값이 있으면 이 셀 유형은 이를 이미지로 표시합니다.

[그림: Image 셀 유형이 있는 테이블](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-table-cell-image-v11.3.png)

다음과 같은 옵션이 있습니다.

| 옵션 | 설명 |
| ------------------ |  ---------------------------------------------------------------------------------------------------------------------------- |
| Alt text | 이미지의 대체 텍스트를 설정합니다. 이 텍스트는 화면 읽기 프로그램에서, 그리고 이미지를 불러올 수 없는 경우에 사용할 수 있습니다. |
| Title text | 커서를 이미지 위에 올렸을 때 표시되는 텍스트를 설정합니다. |
| Tooltip from field | **Tooltip from field** 스위치를 켜면 다른 필드(또는 열)의 값을 툴팁에 사용합니다. 자세한 내용은 [Tooltip from field](#tooltip-from-field)를 참고하세요. |

#### Actions

액션은 클릭하면 기본적인 비인증 API 호출을 트리거하는 버튼을 셀에 추가합니다. **Data links and actions**에서 또는 필드 재정의로 액션을 설정하세요.

| 옵션 | 설명 |
| ------------------ | ------------ |
| Endpoint | 엔드포인트 URL을 입력합니다. |
| Method | **GET**, **POST**, **PUT** 중에서 선택합니다. |
| Content-Type | 드롭다운 목록에서 옵션을 선택합니다. JSON, Text, JavaScript, HTML, XML, x-www-form-urlencoded 중에서 선택합니다. |
| Query parameters | 필요한 만큼 **Key**, **Value** 쌍을 입력합니다. |
| Header parameters | 필요한 만큼 **Key**, **Value** 쌍을 입력합니다. |
| Payload | API 호출의 본문을 입력합니다. |
| Tooltip from field | **Tooltip from field** 스위치를 켜면 다른 필드(또는 열)의 값을 툴팁에 사용합니다. 자세한 내용은 [Tooltip from field](#tooltip-from-field)를 참고하세요. |

#### Tooltip from field

**Tooltip from field** 스위치를 켜면 다른 필드(또는 열)의 값을 툴팁에 사용합니다.

스위치를 켜면 드롭다운 목록에서 테이블의 필드 중 하나를 툴팁 내용의 소스로 선택할 수 있습니다. 표시 여부와 관계없이 테이블의 모든 필드가 드롭다운 목록에 포함됩니다.

필드의 툴팁이 셀에 추가되면 셀의 오른쪽 위 또는 왼쪽 위 모서리에 칩이 표시됩니다.

[그림: 툴팁 칩](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-tooltip-chip-1-v12.2.png)

칩 위에 마우스를 올리면 툴팁이 표시됩니다.

스위치를 켜면 마우스를 올렸을 때 툴팁 상자가 열리는 위치를 제어하는 **Tooltip placement** 옵션도 표시됩니다. **Auto**, **Top**, **Right**, **Bottom**, **Left** 중 하나를 선택하세요.

툴팁의 내용은 소스 필드의 값에 따라 결정되며 직접 편집할 수 없습니다. 하지만 [예제: 값 매핑을 사용한 Tooltip from field](#example-tooltip-from-field-with-value-mappings) 섹션에 나와 있는 것처럼 값 매핑 같은 재정의를 사용하여 값의 표시에 영향을 줄 수 있습니다.

**Cell options**에서 이 옵션을 켜서 테이블의 모든 셀에 적용할 수도 있지만, 일반적으로는 일부 셀에 대한 재정의로 사용합니다. 다음 섹션의 예제에서 이를 보여 줍니다.

##### 예제: 재정의를 사용한 Tooltip from field

다음 테이블에는 표시되는 필드(열) 다섯 개와 "Info"라는 숨겨진 필드가 있습니다.

[그림: 숨겨진 열이 포함된 테이블](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-tooltip-table-1-v12.2.png)

- "Info" 필드는 **Table > Hide in table** 재정의 프로퍼티를 사용하여 숨겨져 있습니다.
- "Short text" 필드에는 다음 재정의가 적용되어 있습니다.
    - **Cell options > Tooltip from field** 재정의 프로퍼티를 사용하여 "Info" 필드의 값이 "Short text" 셀의 툴팁 텍스트로 사용됩니다.
    - **Cell options > Tooltip placement** 재정의 프로퍼티가 툴팁의 위치를 제어하도록 설정되어 있습니다.

[그림: Info 필드 값을 Short text 열의 툴팁으로 사용하는 재정의](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-tooltip-override-2-v12.2.png)

이제 "Short text" 열의 칩 위에 커서를 올리면 "Info" 열의 해당 값이 툴팁에 나타납니다.

[그림: 마우스를 올렸을 때 Short text 셀의 툴팁에 표시된 Info 필드 값](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-tooltip-on-hover-v12.2.png)

##### 예제: 값 매핑을 사용한 Tooltip from field

툴팁의 내용은 소스 필드의 값에 따라 결정되고 직접 편집할 수 없지만, 소스 필드에 필드 재정의를 사용하여 해당 값의 표시를 조정할 수 있습니다.

예를 들어 "Info" 열이 툴팁 값의 소스 필드로 사용되고 있다면 값 매핑을 설정할 수 있습니다. 이 경우 값 "up"은 단어 "Good"에 매핑됩니다.

[그림: 재정의에서 Info 필드 값 up이 값 Good에 매핑되는 모습](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-tooltip-value-map-v12.2.png)

이제 "Short text" 셀의 칩 위에 커서를 올리면 매핑된 값이 툴팁에 나타납니다.

[그림: 마우스를 올렸을 때 Short text 셀의 툴팁에서 새 값으로 매핑된 Info 필드](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-tooltip-on-hover-2-v12.2.png)

모든 필드 재정의를 사용하여 툴팁의 표시에 영향을 줄 수 있습니다. 예를 들어 **Table > Column width** 또는 **Cell options > Cell type** 재정의는 셀 너비나 데이터의 시각적 표시를 변경할 수 있습니다.

#### Styling from field

**Styling from field** 스위치를 켜면 다른 필드(또는 열)의 스타일을 적용합니다. 참조하는 필드에는 JSON 객체 구문 형식의 [CSS 프로퍼티](https://developer.mozilla.org/en-US/docs/Web/API/CSSStyleProperties)가 있어야 합니다. 예를 들면 다음과 같습니다.

```JSON
{"marginLeft":12, "text-decoration": "underline"}
```

**Cell options**에서 이 옵션을 켜서 테이블의 모든 셀에 적용할 수도 있지만, 일반적으로는 일부 셀에 대한 재정의로 사용합니다. 다음 예제에서 이를 보여 줍니다.

다음 테이블에는 표시되는 필드(열) 여섯 개와 "Style"이라는 숨겨진 필드가 있습니다.

[그림: Styling from field 옵션을 포함한 테이블의 설정](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-style-from-field-config-v12.3.png)

- "Style" 필드에는 CSS 프로퍼티가 있는 JSON 객체가 있습니다. (이 예제에서는 CSV 형식에서 사용할 수 있도록 형식이 지정되어 있습니다.)
- "Style" 필드는 **Table > Hide in table** 재정의 프로퍼티를 사용하여 숨겨져 있습니다.
- "Info" 필드는 "Style" 필드를 소스로 하여 **Cell options > Styling from field** 재정의 프로퍼티를 사용하고 있습니다.

다음 그림은 "Style" 필드의 스타일이 적용된 "Info" 필드를 보여 줍니다.

[그림: Style 필드의 스타일이 적용된 Info 필드](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-style-from-field-v12.3.png)

### Standard options

패널 편집기 창의 **Standard options**를 사용하면 시각화에서 필드 데이터가 표시되는 방식을 변경할 수 있습니다. 표준 옵션을 설정하면 변경 사항이 모든 필드나 시리즈에 적용됩니다. 필드 표시를 더 세밀하게 제어하려면 [재정의 설정하기](../../configure-overrides/index.md)를 참고하세요.

| 옵션 | 설명 |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit | 필드가 사용할 단위를 선택합니다. |
| Min/Max | 백분율 임계값 계산에 사용되는 최솟값과 최댓값을 설정하거나, 자동으로 계산되도록 이 필드를 비워 둡니다. |
| Field min/max | 필드의 최솟값이나 최댓값에 따라 Grafana가 각 필드의 최소 또는 최대를 개별적으로 계산하게 하려면 **Field min/max**를 활성화합니다. |
| Decimals | Grafana가 렌더링된 값에 포함하는 소수 자릿수를 지정합니다. |
| Display name | 모든 필드의 표시 제목을 설정합니다. 필드 제목에 변수를 사용할 수 있습니다. |
| Color scheme | 전체 시각화의 단일 색 또는 여러 색을 설정합니다. |
| No value | 필드 값이 비어 있거나 null일 때 Grafana가 표시할 내용을 입력합니다. 기본값은 하이픈(-)입니다. |

더 알아보려면 [표준 옵션 설정하기](../../configure-standard-options/index.md)를 참고하세요.

### Data links and actions

*데이터 링크*를 사용하면 다른 패널, 대시보드, 외부 리소스로 연결할 수 있고, *액션*을 사용하면 인증되지 않은 기본 API 호출을 트리거할 수 있습니다.
두 경우 모두 원본 패널의 맥락을 유지하면서 이러한 작업을 수행할 수 있습니다.

데이터 링크마다 다음 옵션을 설정합니다.

- **Title**
- **URL**
- **Open in new tab**

이 시각화의 데이터 링크에는 **One click** 스위치가 없지만, 설정된 데이터 링크가 하나뿐이면 해당 데이터 링크는 한 번 클릭 기능을 가집니다.
여러 데이터 링크가 설정되어 있으면 시각화를 클릭할 때 모든 데이터 링크를 표시하는 메뉴가 열립니다.

액션마다 다음 API 호출 설정을 정의합니다.

| 옵션 | 설명 |
| -------------------- | ----------------------------------------------------------------- |
| Title | UI에 표시되는 사람이 읽을 수 있는 액션 레이블입니다. |
| Confirmation message | 액션을 확인하거나 취소하는 설명 메시지입니다. |
| Connection | 액션의 HTTP 요청이 전송되는 방법을 지정합니다. **Direct from browser** 또는 설정된 데이터 소스를 통한 라우팅 중에서 선택합니다. |
| Method | **POST**, **PUT**, **GET** 중에서 선택합니다. |
| URL | 요청 URL입니다.</p><p>변수를 추가하려면 **URL** 필드를 클릭하고 `$`를 입력하거나 Ctrl+Space 또는 Cmd+Space를 눌러 사용할 수 있는 변수 목록을 봅니다. |
| Variables | 유형 선택이 있는 **Key**와 **Name** 쌍입니다. **+** 아이콘을 클릭하여 필요한 만큼 변수를 추가합니다. 요청에 변수를 추가하려면 키 앞에 `$`를 붙입니다. 액션을 수행할 때 변수의 값을 설정할 수 있습니다. |
| Query parameters | **Key**와 **Value** 쌍입니다. **+** 아이콘을 클릭하여 필요한 만큼 키/값 쌍을 추가합니다. |
| Headers | **Key**와 **Value** 쌍 및 **Content-Type**으로 구성됩니다.</p><p>**+** 아이콘을 클릭하여 필요한 만큼 키/값 쌍을 추가합니다. |
| Content-Type | **application/json**, **text/plain**, **application/XML**, **application/x-www-form-urlencoded** 중에서 선택합니다. |
| Body | 요청의 본문입니다. |

더 알아보려면 [데이터 링크와 액션 설정하기](../../configure-data-links/index.md)를 참고하세요.

### Value mappings

값 매핑은 시각화에 데이터가 표시되는 방식을 변경하는 데 사용할 수 있는 기법입니다.

값 매핑마다 다음 옵션을 설정합니다.

- **Condition** - 표시 텍스트와 (선택적으로) 색에 매핑할 대상을 선택합니다.
    - **Value** - 특정 값
    - **Range** - 숫자 범위
    - **Regex** - 정규 표현식
    - **Special** - `Null`, `NaN`(숫자가 아님) 같은 특수 값이나 `true`, `false` 같은 불리언 값
- **Display text**
- **Color**(선택 사항)
- **Icon**(캔버스 전용)

더 알아보려면 [값 매핑 설정하기](../../configure-value-mappings/index.md)를 참고하세요.

### Thresholds

임계값은 메트릭에 설정하는 값이나 제한으로, 이를 충족하거나 초과하면 시각적으로 반영됩니다. 임계값은 쿼리 결과에 따라 시각화의 스타일과 색을 조건부로 지정하는 한 가지 방법입니다.

임계값마다 다음 옵션을 설정합니다.

| 옵션 | 설명 |
| --------------- | -------------------------------------------- |
| Value | 각 임계값의 값을 설정합니다. |
| Thresholds mode | **Absolute**와 **Percentage** 중에서 선택합니다. |

더 알아보려면 [임계값 설정하기](../../configure-thresholds/index.md)를 참고하세요.

### Field overrides

재정의를 사용하면 특정 필드나 시리즈의 시각화 설정을 맞춤 설정할 수 있습니다. 재정의 규칙을 추가하면 특정 필드 집합을 대상으로 하며 해당 필드가 표시되는 방식에 대한 여러 옵션을 정의할 수 있습니다.

다음 재정의 옵션 중에서 선택합니다.

| 옵션 | 설명 |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| Fields with name | 사용할 수 있는 모든 필드의 목록에서 필드를 선택합니다. |
| Field with name matching regex | 정규 표현식으로 재정의할 필드를 지정합니다. |
| Fields with type | 문자열, 숫자, 시간 같은 유형으로 필드를 선택합니다. |
| Fields returned by query | A, B, C 같은 특정 쿼리가 반환한 모든 필드를 선택합니다. |
| Fields with values | **Min**, **Max**, **Count**, **Total** 같은 정의된 리듀서 조건이 반환한 모든 필드를 선택합니다. |

더 알아보려면 [필드 재정의 설정하기](../../configure-overrides/index.md)를 참고하세요.

#### 중첩 테이블 필드에 재정의 적용하기

기본적으로 필드 재정의는 부모 테이블의 열에만 적용됩니다. 중첩 테이블 안의 열을 대상으로 하려면 재정의의 **Target fields** 옵션을 **Nested**로 설정하세요.

[그림: Series 및 Nested 옵션이 표시된 Target fields 선택기가 있는 필드 재정의 설정](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-table-override-nested-scope-v13.x.png)

임계값, 값 매핑, 단위, 데이터 링크, 셀 유형을 포함한 모든 표준 재정의 프로퍼티는 중첩 필드에도 같은 방식으로 적용됩니다.

[그림: 펼쳐진 하위 테이블 안의 열에 임계값 재정의가 적용된 중첩 테이블](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-nested-table-w-overrides-v13.1.png)
