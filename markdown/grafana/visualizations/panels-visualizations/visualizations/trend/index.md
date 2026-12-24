<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/trend/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 트렌드

트렌드 시각화는 시간이 아닌 순차적인 숫자 x 필드가 있는 데이터셋에 사용해야 합니다. 예를 들어 함수 그래프, rpm/토크 곡선, 수요/공급 관계, 경주 코스를 따라 나타낸 고도나 심박수 그래프(x는 출발점으로부터의 거리 또는 시간) 등이 있습니다.

예를 들어 속도를 x축에, 출력과 토크를 y축에 표시하여 속도 대비 엔진 출력과 토크를 나타낼 수 있습니다.

[그림: 트렌드 엔진 출력 및 토크 곡선](https://grafana.com/media/docs/grafana/screenshot-trend-visualization-v12.0.png)

트렌드 시각화는 다음 예외를 제외하고 [시계열 시각화](../time-series/index.md)에서 사용할 수 있는 모든 시각적 스타일과 옵션을 지원합니다.

- 어노테이션이나 시간 영역 없음
- 공유 커서/십자선 없음
- 여러 시간대 x축 없음
- 드래그 선택으로 대시보드 시간 범위를 변경하는 기능 없음

트렌드 시각화에는 숫자 필드가 두 개 이상 필요합니다. x 필드는 오름차순 숫자 값을 사용해야 합니다. 값이 오름차순이 아니면 Grafana가 오류를 표시합니다. 프레임이나 쿼리가 여러 개 있으면 x 필드에 [조인 변환](../../query-transform-data/transform-data/index.md)을 사용하여 단일 프레임을 만들어야 합니다.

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

### X axis options

**X field** 옵션에서 오름차순 값이 포함된 숫자 필드를 선택합니다.

### Tooltip options

Tooltip options는 시각화의 데이터 포인트 위에 커서를 올렸을 때 나타나는 정보 오버레이를 제어합니다.

| 옵션 | 설명 |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Tooltip mode](#tooltip-mode) | 시각화 위에 커서를 올리면 Grafana가 툴팁을 표시할 수 있습니다. 툴팁의 동작 방식을 선택합니다. |
| [Values sort order](#values-sort-order) | 이 옵션은 툴팁에 값이 나열되는 순서를 제어합니다. |
| Hide zeros | **Tooltip mode**를 **All**로 설정하면 **Hide zeros** 옵션이 표시됩니다. 이 옵션은 값이 `0`인 시리즈를 툴팁의 목록에 표시할지 여부를 제어합니다. |
| [Hover proximity](#hover-proximity) | 커서가 데이터 포인트에 얼마나 가까워야 툴팁이 표시되는지를 제어하는 호버 근접도(픽셀 단위)를 설정합니다. |
| Max width | 툴팁 상자의 최대 너비를 설정합니다. |
| Max height | 툴팁 상자의 최대 높이를 설정합니다. 기본값은 600픽셀입니다. |

#### Tooltip mode

시각화 위에 커서를 올리면 Grafana가 툴팁을 표시할 수 있습니다. 툴팁의 동작 방식을 선택합니다.

- **Single -** 호버 툴팁에 시각화에서 커서를 올린 단일 시리즈만 표시합니다.
- **All -** 호버 툴팁에 시각화의 모든 시리즈를 표시합니다. Grafana는 툴팁의 시리즈 목록에서 커서를 올린 시리즈를 굵게 강조합니다.
- **Hidden -** 시각화와 상호 작용할 때 툴팁을 표시하지 않습니다.

개별 시리즈를 툴팁에서 숨기려면 재정의를 사용합니다.

#### Values sort order

**Tooltip mode**를 **All**로 설정하면 **Values sort order** 옵션이 표시됩니다. 이 옵션은 툴팁에 값이 나열되는 순서를 제어합니다. 다음 중에서 선택합니다.

- **None** - Grafana가 툴팁에 표시되는 값을 자동으로 정렬합니다.
- **Ascending** - 툴팁의 값이 가장 작은 값부터 가장 큰 값 순으로 나열됩니다.
- **Descending** - 툴팁의 값이 가장 큰 값부터 가장 작은 값 순으로 나열됩니다.

#### Hover proximity

호버 근접도(픽셀 단위)를 설정하여 툴팁이 표시되려면 커서가 데이터 포인트에 얼마나 가까워야 하는지 제어합니다.
다음 화면 녹화는 시계열 시각화에서 이 옵션을 보여 줍니다.

[그림: 툴팁의 호버 근접도 제한 추가](https://grafana.com/media/docs/grafana/gif-grafana-10-4-hover-proximity.gif)

### Legend options

Legend options는 그래프의 아래나 오른쪽에 나타나는 시리즈 이름과 통계를 제어합니다. 범례에 대한 자세한 내용은 [범례 설정하기](../../configure-legend/index.md)를 참고하세요.

| 옵션 | 설명 |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Visibility | 스위치를 토글하여 범례를 켜거나 끕니다. |
| Mode | 이 설정을 사용하여 시각화에 범례가 표시되는 방식을 정의합니다. **List**는 범례를 목록으로 표시합니다. 이는 범례의 기본 표시 모드입니다. **Table**은 범례를 테이블로 표시합니다. |
| Placement | 범례를 표시할 위치를 선택합니다. **Bottom**은 범례를 그래프 아래에 배치합니다. **Right**는 범례를 그래프 오른쪽에 배치합니다. |
| Width | 범례를 시각화 오른쪽에 배치할 때 범례의 너비를 제어합니다. 값은 기본 픽셀 너비이거나 `max(200px, 20%)` 같은 더 복잡한 [CSS width 프로퍼티](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/width)일 수 있습니다. 이 옵션은 범례 위치를 **Right**로 설정한 경우에만 표시됩니다. |
| Limit | 기본으로 표시되는 시리즈 항목 수를 제한합니다. 나머지는 **Show all** 링크를 사용하여 펼칠 수 있습니다. |
| Values | 범례에 표시할 [표준 계산](../../query-transform-data/calculation-types/index.md)을 선택합니다. 둘 이상을 선택할 수 있습니다. |
| Overflow | 긴 시리즈 이름의 넘침을 처리하는 방법을 제어합니다. **Ellipsis**는 시리즈 이름을 자르고 끝에 "..."를 붙입니다. **Wrap**은 시리즈 이름을 여러 줄로 줄 바꿈합니다. 이 옵션은 범례 위치를 **Right**로 설정하고 모드가 **Table**인 경우에만 표시됩니다. |

### Graph styles options

**Graph styles** 섹션의 옵션을 사용하면 [색](#standard-options)을 제외하고 그래프의 전반적인 모양을 제어할 수 있습니다. 이러한 옵션은 숫자 x 시리즈에 적용됩니다.

| 옵션 | 설명 |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| [Style](#style) | 시계열 데이터를 **Lines**, **Bars**, **Points** 중 무엇으로 표시할지 선택합니다. |
| [Line interpolation](#line-interpolation) | 그래프가 시리즈 선을 보간하는 방법을 선택합니다. |
| Line width | **Line width** 슬라이더를 사용하여 시리즈 선의 두께나 막대의 윤곽선을 설정합니다. |
| Fill opacity | **Fill opacity** 슬라이더를 사용하여 시리즈 영역 채우기 색을 설정합니다. |
| [Gradient mode](#gradient-mode) | 시리즈 색을 기반으로 하는 그라데이션 채우기를 제어하는 그라데이션 모드를 선택합니다. |
| [Line style](#line-style) | 실선, 파선 또는 점선 스타일을 선택합니다. |
| [Connect null values](#connect-null-values) | 데이터의 간격인 null 값이 그래프에 표시되는 방식을 선택합니다. |
| [Disconnect values](#disconnect-values) | 데이터의 값을 연결 해제할 임계값을 설정할지 여부를 선택합니다. |
| [Show points](#show-points) | 선이나 막대에 데이터 포인트를 표시할지 여부를 설정합니다. |
| Show values | 선이나 막대 위에 데이터 포인트 값을 표시할지 여부를 설정합니다. |
| Point size | 포인트의 크기를 지름 1~40픽셀로 설정합니다. |
| [Stack series](#stack-series) | Grafana가 시리즈를 서로 위에 쌓아 표시할지 여부를 설정합니다. |
| [Bar alignment](#bar-alignment) | 데이터 포인트를 기준으로 막대의 위치를 설정합니다. |
| Bar width factor | 데이터 포인트 사이의 최소 공간을 기준으로 막대의 너비를 설정합니다. 계수가 0.5이면 막대가 데이터 포인트 사이의 사용할 수 있는 공간의 절반을 차지합니다. 계수가 1.0이면 막대가 사용할 수 있는 공간을 모두 차지합니다. |

#### Style

시계열 데이터를 **Lines**, **Bars**, **Points** 중 무엇으로 표시할지 선택합니다. 재정의를 사용하여 같은 그래프에서 여러 스타일을 결합할 수 있습니다. 다음 중에서 선택합니다.

[그림: 그래프 스타일 예제](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-time-style-v12.0.png)

#### Line interpolation

그래프가 시리즈 선을 보간하는 방법을 선택합니다.

- **Linear** - 포인트를 직선으로 연결합니다.
- **Smooth** - 포인트 사이의 전환을 매끄럽게 하는 곡선으로 포인트를 연결합니다.
- **Step before** - 선을 포인트 사이의 계단으로 표시합니다. 포인트는 계단의 끝에 렌더링됩니다.
- **Step after** - 선을 포인트 사이의 계단으로 표시합니다. 포인트는 계단의 시작에 렌더링됩니다.

[그림: 선 보간 예제](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-time-interpolation-v12.0.png)

#### Gradient mode

시리즈 색을 기반으로 하는 그라데이션 채우기를 제어하는 그라데이션 모드를 선택합니다. 색을 변경하려면 표준 색 구성표 필드 옵션을 사용합니다. 자세한 내용은 [색 구성표](../../configure-standard-options/index.md#color-scheme)를 참고하세요.

- **None** - 그라데이션 채우기가 없습니다. 기본 설정입니다.
- **Opacity** - y축 값이 커질수록 채우기의 불투명도가 증가하는 불투명도 그라데이션입니다.
- **Hue** - 시리즈 색의 색조를 기반으로 하는 은은한 그라데이션입니다.
- **Scheme** - [색 구성표](../../configure-standard-options/index.md#color-scheme)로 정의되는 색 그라데이션입니다. 이 설정은 채우기 영역과 선에 사용됩니다. 구성표에 대한 자세한 내용은 [Scheme 그라데이션 모드](#scheme-gradient-mode)를 참고하세요.

그라데이션 모양은 **Fill opacity** 설정의 영향을 받습니다. 다음 이미지는 **Fill opacity**를 50으로 설정한 모습입니다.

[그림: 그라데이션 모드 예제](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-time-gradient-v12.0.png)

##### Scheme 그라데이션 모드

**Scheme** 그라데이션 모드에서 선이나 막대는 시각화의 **Standard** 옵션에서 선택한 **Color scheme** 옵션으로 정의된 그라데이션 색을 받습니다.

다음 이미지는 **Green-Yellow-Red (by value)** 색 구성표 옵션을 선택한 선 차트를 보여 줍니다.

[그림: 색 구성표: Green-Yellow-Red](https://grafana.com/static/img/docs/time-series-panel/gradient_mode_scheme_line.png)

**Color scheme**을 **From thresholds (by value)**로 설정하고 **Gradient mode**를 **Scheme**으로 설정하면 정의된 임계값을 넘을 때 선이나 막대의 색이 변경됩니다.

[그림: 색 구성표: From thresholds](https://grafana.com/static/img/docs/time-series-panel/gradient_mode_scheme_thresholds_line.png)

#### Line style

실선, 파선 또는 점선 스타일을 선택합니다.

- **Solid** - 실선을 표시합니다. 기본 설정입니다.
- **Dash** - 파선을 표시합니다. 이 옵션을 선택하면 선 파선의 길이와 간격(길이, 간격)을 선택할 수 있는 목록이 나타납니다. 파선 간격은 기본적으로 10, 10입니다.
- **Dots** - 점선을 표시합니다. 이 옵션을 선택하면 점 간격의 간격(길이 = 0, 간격)을 선택할 수 있는 목록이 나타납니다. 점 간격은 기본적으로 0, 10입니다.

[그림: 선 스타일 예제](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-time-line-style-v12.0.png)

#### Connect null values

데이터의 간격인 null 값이 그래프에 표시되는 방식을 선택합니다. null 값은 연속된 선을 형성하도록 연결하거나, 데이터의 간격이 더 이상 연결되지 않는 임계값으로 설정할 수 있습니다.

- **Never** - 데이터에 간격이 있는 시계열 데이터 포인트를 연결하지 않습니다.
- **Always** - 데이터에 간격이 있는 시계열 데이터 포인트를 항상 연결합니다.
- **Threshold** - 데이터의 간격이 더 이상 연결되지 않는 임계값을 지정합니다. 데이터의 연결된 간격이 알려진 크기이거나 알려진 범위 안에 있고, 이 범위를 벗어난 간격은 더 이상 연결하지 않아야 하는 경우에 유용할 수 있습니다.

#### Disconnect values

데이터의 값을 연결 해제할 임계값을 설정할지 여부를 선택합니다.

- **Never** - 데이터의 시계열 데이터 포인트를 연결 해제하지 않습니다.
- **Threshold** - 데이터의 값을 연결 해제할 임계값을 지정합니다. 데이터의 원하는 값이 알려진 크기이거나 알려진 범위 안에 있고, 이 범위를 벗어난 값은 더 이상 연결하지 않아야 하는 경우에 유용할 수 있습니다.

색을 변경하려면 표준 [색 구성표](../../configure-standard-options/index.md#color-scheme) 필드 옵션을 사용합니다.

#### Show points

데이터 포인트를 선이나 막대로 표시할지 여부를 설정합니다. 다음 중에서 선택합니다.

- **Auto** - Grafana가 데이터의 밀도에 따라 포인트의 표시 여부를 결정합니다. 밀도가 낮으면 포인트가 나타납니다.
- **Always** - 데이터셋의 밀도와 관계없이 포인트를 표시합니다.
- **Never** - 포인트를 표시하지 않습니다.

#### Stack series

Grafana가 시리즈를 서로 위에 쌓거나 표시할지 여부를 설정합니다. 쌓기는 오해를 일으키는 그래프를 만들 수 있으므로 주의해서 사용하세요. 쌓기가 최선의 방법이 아닐 수 있는 이유에 대한 자세한 내용은 [쌓기의 문제](https://www.data-to-viz.com/caveat/stacking.html)를 참고하세요. 다음 중에서 선택합니다.

- **Off** - 시리즈 쌓기를 끕니다. **Off**이면 모든 시리즈가 시각화에서 같은 공간을 공유합니다.
- **Normal** - 시리즈를 서로 위에 쌓습니다.
- **100%** - 모든 시리즈의 합이 100%가 되도록 백분율로 쌓습니다.

##### 그룹으로 시리즈 쌓기

쌓기 그룹 옵션은 재정의로만 사용할 수 있습니다. 재정의를 만드는 방법에 대한 자세한 내용은 [필드 재정의 설정하기](../../configure-overrides/index.md)를 참고하세요.

1. 패널을 편집하고 **Overrides**를 클릭합니다.
1. **Stack series** 옵션의 필드 재정의를 만듭니다.
1. 쌓기 모드에서 **Normal**을 클릭합니다.
1. 시리즈를 표시하려는 쌓기 그룹의 이름을 지정합니다.

    쌓기 그룹 이름 옵션은 재정의를 만들 때만 사용할 수 있습니다.

#### Bar alignment

데이터 포인트를 기준으로 막대의 위치를 설정합니다. 아래 예제에서는 **Show points**가 **Always**로 설정되어 있어 이 설정으로 달라지는 점을 더 쉽게 볼 수 있습니다. 포인트는 변경되지 않지만 막대는 포인트를 기준으로 변경됩니다. 다음 중에서 선택합니다.

- **Before** [그림: 막대 정렬 before 아이콘](https://grafana.com/static/img/docs/time-series-panel/bar-alignment-before.png)
    막대가 포인트 앞에 그려집니다. 포인트는 막대의 뒤쪽 모서리에 배치됩니다.
- **Center** [그림: 막대 정렬 center 아이콘](https://grafana.com/static/img/docs/time-series-panel/bar-alignment-center.png)
    막대가 포인트를 중심으로 그려집니다. 포인트는 막대의 중앙에 배치됩니다. 기본값입니다.
- **After** [그림: 막대 정렬 after 아이콘](https://grafana.com/static/img/docs/time-series-panel/bar-alignment-after.png)
    막대가 포인트 뒤에 그려집니다. 포인트는 막대의 앞쪽 모서리에 배치됩니다.

### Axis options

**Axis** 섹션의 옵션은 x축과 y축이 렌더링되는 방식을 제어합니다. 일부 옵션은 편집 중인 필드 옵션 상자의 바깥을 클릭할 때까지 적용되지 않습니다. `Enter`를 눌러도 됩니다.

| 옵션 | 설명 |
| ---------------------------------- | --------------------------------------------------------------------------------- |
| [Placement](#placement) | y축의 배치를 선택합니다. **Auto**, **Left**, **Right**, **Hidden** 중에서 선택합니다. |
| Label | y축 텍스트 레이블을 설정합니다. y축이 둘 이상이면 재정의를 사용하여 서로 다른 레이블을 지정할 수 있습니다. |
| Width | 축의 고정 너비를 설정합니다. 기본적으로 Grafana는 축의 너비를 동적으로 계산합니다. |
| Show grid lines | 축 그리드 선의 표시 여부를 설정합니다. **Auto**, **On**, **Off** 중에서 선택합니다. |
| Color | 축의 색을 설정합니다. 다음 중에서 선택합니다.<ul><li>**Text** - 패널 텍스트 색을 사용합니다.</li><li>**Series** - 시리즈의 색을 사용합니다.</li></ul> |
| Show border | 축 테두리의 표시 여부를 설정합니다. |
| [Scale](#scale) | y축 값의 눈금을 설정합니다. **Linear**, **Logarithmic**, **Symlog** 중에서 선택합니다. |
| Centered zero | y축의 중심이 0이 되도록 설정합니다. **Linear** 또는 **Symlog** 스케일 옵션에 적용됩니다. |
| [Soft min](#soft-min-and-soft-max) | y축 제한을 더 잘 제어하기 위해 소프트 최솟값을 설정합니다. |
| [Soft max](#soft-min-and-soft-max) | y축 제한을 더 잘 제어하기 위해 소프트 최댓값을 설정합니다. |

##### Placement

y축의 위치를 선택합니다. 다음 중에서 선택합니다.

- **Auto** - y축을 시리즈에 자동으로 할당합니다. 단위가 서로 다른 시리즈가 두 개 이상 있으면 Grafana는 첫 번째 단위에 왼쪽 축을, 그다음 단위에 오른쪽 축을 할당합니다.
- **Left** - 모든 y축을 왼쪽에 표시합니다.
- **Right** - 모든 y축을 오른쪽에 표시합니다.
- **Hidden** - 모든 축을 숨깁니다. 축을 선택적으로 숨기려면 특정 필드를 대상으로 하는 [필드 재정의를 추가](../../configure-overrides/index.md#add-a-field-override)합니다.

##### Scale

y축 값의 눈금을 설정합니다. 다음 중에서 선택합니다.

- **Linear** - 눈금을 같은 크기로 나눕니다.
- **Logarithmic** - 로그 스케일을 사용합니다. 이 옵션을 선택하면 **Log base** 목록에서 이진(밑 2) 또는 상용(밑 10) 로그 스케일을 선택합니다.
- **Symlog** - 대칭 로그 스케일을 사용합니다. 이 옵션을 선택하면 다음도 선택합니다.
    - **Log base** - 이진(밑 2) 또는 상용(밑 10) 로그 스케일을 선택합니다.
    - **Linear threshold** - 스케일이 선형에서 로그로 바뀌는 임계값을 설정합니다.

##### Soft min과 soft max

y축 제한을 더 잘 제어하려면 **Soft min** 또는 **soft max** 옵션을 설정합니다. 기본적으로 Grafana는 데이터셋에 따라 y축의 범위를 자동으로 설정합니다.

**Soft min**과 **soft max** 설정은 데이터가 대부분 평평할 때 작은 변화가 확대되는 것을 방지할 수 있습니다. 반면 하드 최솟값과 최댓값은 특정 지점을 넘는 간헐적인 급증을 잘라 내어 데이터의 유용한 세부 정보가 가려지는 것을 방지합니다.

y축의 고정 한계를 정의하려면 표준 min/max 옵션을 설정합니다. 자세한 내용은 [표준 옵션 설정하기](../../configure-standard-options/index.md#max)를 참고하세요.
다음 예제는 시계열 시각화에서 이 옵션이 작동하는 방식을 보여 줍니다.

[그림: 레이블 예제](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-soft-min-max-v12.0.png)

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
- **One click** - 한 번 클릭하여 데이터 링크를 엽니다. 한 번에 하나의 데이터 링크만 **One click**을 활성화할 수 있습니다.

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
| --------------- | ------------------------------------------------------------------------------------ |
| Value | 각 임계값의 값을 설정합니다. |
| Thresholds mode | **Absolute**와 **Percentage** 중에서 선택합니다. |
| Show thresholds | 임계값을 전혀 표시하지 않는 옵션을 포함한 다양한 표시 옵션 중에서 선택합니다. |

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
