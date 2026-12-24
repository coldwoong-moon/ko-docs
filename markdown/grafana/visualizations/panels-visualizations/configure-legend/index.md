<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/configure-legend/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 범례 설정하기

패널에는 시각화에 표시된 데이터를 식별하고 해석하는 데 사용할 수 있는 범례가 있습니다. 각 범례 옵션은 시각화에 표현된 데이터에 맥락과 명확성을 더합니다.

## 지원되는 시각화

범례는 다음 시각화에서 지원됩니다.

- [막대 차트](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/bar-chart/)
- [캔들스틱](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/candlestick/)
- [히스토그램](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/histogram/)
- [원형 차트](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/pie-chart/)
- [상태 타임라인](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/state-timeline/)
- [상태 이력](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/status-history/)
- [시계열](../visualizations/time-series/index.md)
- [추세](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/trend/)
- [XY 차트](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/xy-chart/)

[지오맵](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/geomap/)과 [히트맵](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/heatmap/)에도 범례가 있지만 범례를 표시할지 표시하지 않을지만 선택할 수 있고 다른 범례 옵션은 지원하지 않습니다.

## 범례 옵션

패널 편집 창의 **Legend** 섹션에서 다음 옵션을 찾을 수 있습니다.

!!! note

    나열된 모든 옵션이 범례가 있는 모든 시각화에 적용되는 것은 아닙니다.

### Visibility

범례를 표시할지 설정합니다. 스위치를 사용하여 범례를 켜거나 끕니다.

### Mode

범례가 표시되는 형식을 설정합니다. 다음 중에서 선택합니다.

- **List**
- **Table**

범례를 테이블 형식으로 지정하면 연결된 [값](#values)이나 시각화에서의 위치 같은 범례에 대한 다른 정보도 표시될 수 있습니다.

### Placement

시각화에서 범례가 표시되는 위치를 설정합니다. 다음 중에서 선택합니다.

- **Bottom**
- **Right**

### Width

범례 위치를 **Right**로 설정하면 **Width** 옵션을 사용할 수 있습니다. Grafana가 범례 너비를 자동으로 설정하게 하려면 필드를 비워 두고, 그렇지 않으면 필드에 값을 입력합니다.

### Limit

기본적으로 표시되는 시리즈 항목 수를 제한합니다.
시리즈 수가 제한을 초과하면 모든 항목을 표시하는 링크를 클릭하여 시리즈의 전체 목록을 볼 수 있습니다.

범례 제한은 시계열, 막대 차트, 막대 게이지, 캔들스틱, 히스토그램, 원형 차트, 상태 타임라인, 상태 이력, 추세, XY 차트 시각화에서 지원됩니다.

### Values

범례에 시리즈 데이터 값이나 [계산](../query-transform-data/calculation-types/index.md)을 추가하여 시각화에 더 많은 맥락을 더할 수 있습니다. 원하는 만큼 값을 추가할 수 있습니다. 변경 사항을 적용한 후 범례를 스크롤하여 모든 값을 볼 수 있습니다.

[그림: 값을 표시하는 범례](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-legend-values-10.3.png)

### Series visibility

**Series visibility** 스위치를 켜면 범례 옆이나 위에 해당 필터 제어가 추가됩니다.
이를 통해 쿼리를 편집하지 않고도 이름이나 레이블로 표시되는 시리즈를 좁힐 수 있으며, 패널이 많은 시리즈를 렌더링하고 일부에 집중하려는 경우에 유용합니다.

[그림: 시리즈 표시 여부 필터 스위치](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-series-visibility-v13.1.png)

스위치를 켠 후 **Series visibility** 아이콘을 클릭하면 데이터셋에 따라 하나 또는 두 개의 섹션이 있는 툴팁이 열립니다.

- **By name**: 고유한 각 시리즈 이름을 나열합니다. 이름을 하나 이상 선택하여 시각화를 해당 시리즈로 제한합니다.
- **By labels**: 각 레이블 키를 값과 함께 나열합니다. 레이블 값을 선택하여 일치하는 시리즈를 필터링합니다.

툴팁에는 다음 옵션도 있습니다.

- **Select all and Deselect all**: 섹션의 모든 값을 토글합니다.
- **Clear all**: 필터를 재설정합니다.
- **Pin to sidebar**: 탐색하는 동안 열려 있도록 필터를 패널 옆에 고정합니다.

[동영상](https://grafana.com/media/docs/grafana/panels-visualizations/screenrecord-series-visibility-v13.1.mp4)

!!! note

    시리즈 표시 여부 필터는 현재 시계열 시각화에서만 지원됩니다.

## 시리즈 색 변경하기

기본적으로 Grafana가 시리즈 데이터의 색을 설정하지만 패널 범례를 통해 변경할 수 있습니다. 시리즈 데이터 색을 변경하려면 다음 단계를 따르세요.

1. 업데이트하려는 패널로 이동합니다.
1. 범례에서 시리즈와 연결된 색 막대를 클릭합니다.
1. **Colors** 탭에서 미리 설정된 색을 선택하거나, **Custom** 탭에서 선택기나 RGB 값을 사용하여 사용자 지정 색을 설정합니다.
1. 대시보드를 저장합니다.

[그림: 범례 시리즈 색 변경](https://grafana.com/static/img/docs/legend/legend-series-color-7-5.png)

## 시각화에서 시리즈 데이터 분리하기

시각화는 시각적으로 복잡하고 많은 데이터 시리즈를 포함하는 경우가 많습니다. 범례를 통해 시각화에서 시리즈 데이터를 제거하여 보려는 데이터를 분리하면 뷰를 단순화할 수 있습니다. 이렇게 하면 Grafana가 **Override** 섹션에 새 재정의를 자동으로 만듭니다.

시리즈를 분리하려면 다음 단계를 따르세요.

1. 업데이트하려는 패널로 이동합니다.
1. 범례에서 분리하려는 시리즈의 레이블을 클릭합니다.

    시스템이 다른 모든 시리즈 데이터를 뷰에서 제거합니다.

1. 분리한 시리즈에 시리즈 데이터를 하나씩 다시 추가하려면 **Ctrl** 또는 **Command** 키를 누르고 추가하려는 시리즈의 레이블을 클릭합니다.
1. 패널을 보는 모든 사람에게 나타나도록 변경 사항을 저장하려면 대시보드를 저장합니다.

모든 데이터를 포함하는 기본 뷰로 되돌리려면 아무 시리즈 레이블이나 두 번 클릭합니다.

## 시리즈 정렬하기

범례를 테이블 형식으로 지정하고 값을 추가하면 해당 값으로 테이블의 시리즈를 정렬할 수 있습니다. 이렇게 하려면 다음 단계를 따르세요.

1. 업데이트하려는 패널로 이동합니다.
1. 작업하려는 패널의 아무 부분에나 커서를 올려 오른쪽 위 모서리에 메뉴를 표시합니다.
1. 메뉴를 클릭하고 **Edit**를 선택합니다.
1. 패널 편집 창의 **Legend** 섹션으로 스크롤합니다.
1. **Mode** 아래에서 **Table**을 선택합니다.
1. **Values** 아래에서 표시하려는 값이나 계산을 선택합니다.

    이제 범례 테이블에 값이 표시됩니다.

1. 범례 테이블에서 계산 이름 헤더를 클릭하여 테이블의 값을 오름차순이나 내림차순으로 정렬합니다.

[그림: 정렬된 값을 보여 주는 테이블 형식의 범례](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-legend-sorted-10.3-v2.png)

!!! note

    이 기능은 막대 차트, 히스토그램, 시계열 시각화에서만 지원됩니다.
