<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/configure-tooltips/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 툴팁 설정하기

시각화 위에 커서를 올리면 Grafana는 결과의 정확한 시간처럼 데이터 포인트에 대한 추가 정보가 있는 툴팁을 표시할 수 있습니다. 툴팁을 맞춤 설정하여 포함하는 시리즈 수와 값의 순서를 제어할 수 있습니다. 툴팁의 내용을 복사하여 다른 곳에서 사용할 수도 있습니다. 툴팁 설정에 대해서는 [툴팁 옵션](#tooltip-options)에서 더 알아보세요.

## 지원되는 시각화

다음 시각화에 툴팁을 설정할 수 있습니다.

- [막대 차트](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/bar-chart/)
- [캔들스틱](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/candlestick/)
- [히트맵](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/heatmap/)
- [원형 차트](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/pie-chart/)
- [상태 타임라인](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/state-timeline/)
- [상태 이력](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/status-history/)
- [시계열](../visualizations/time-series/index.md)
- [추세](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/trend/)
- [XY 차트](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/xy-chart/)

[캔들스틱](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/candlestick/)과 [플레임 그래프](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/flame-graph/) 같은 일부 시각화에는 툴팁이 있지만 설정할 수 없습니다. 이러한 시각화에는 패널 편집기 창에 **Tooltip** 섹션이 없습니다. [지오맵](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/geomap/#tooltip)은 패널 편집기 창의 **Map controls** 옵션에서 클릭하거나 커서를 올릴 때 툴팁이 나타나게 하는 옵션을 제공합니다.

## 툴팁 옵션

패널 편집 창의 **Tooltip** 섹션에서 다음 옵션을 찾을 수 있습니다.

!!! note

    나열된 모든 옵션이 툴팁이 있는 모든 시각화에 적용되는 것은 아닙니다.

### Tooltip mode

다음 옵션으로 툴팁의 동작을 선택합니다.

- **Single** - 툴팁에 시각화에서 커서를 올린 단일 시리즈만 표시됩니다.
- **All** - 툴팁에 시각화의 모든 시리즈가 표시됩니다. Grafana는 툴팁의 시리즈 목록에서 커서를 올린 시리즈를 굵게 강조 표시합니다.
- **Hidden** - 시각화와 상호작용할 때 툴팁이 표시되지 않습니다.

[필드 재정의](../configure-overrides/index.md)를 사용하여 툴팁에서 개별 시리즈를 숨길 수 있습니다.

### Values sort order

**Tooltip mode**를 **All**로 설정하면 **Values sort order** 옵션이 표시됩니다. 이 옵션은 툴팁에 값이 나열되는 순서를 제어합니다. 다음 중에서 선택합니다.

- **None** - Grafana가 툴팁에 표시되는 값을 자동으로 정렬합니다.
- **Ascending** - 툴팁의 값이 가장 작은 값부터 가장 큰 값 순으로 나열됩니다.
- **Descending** - 툴팁의 값이 가장 큰 값부터 가장 작은 값 순으로 나열됩니다.

### Hide zeros

**Tooltip mode**를 **All**로 설정하면 **Hide zeros** 옵션이 표시됩니다. 이 옵션은 툴팁의 목록에 `0` 값이 있는 시리즈를 표시할지 제어합니다.

### Hover proximity

호버 근접도(픽셀 단위)를 설정하여 툴팁이 표시되려면 커서가 데이터 포인트에 얼마나 가까워야 하는지 제어합니다.

[그림: 툴팁의 호버 근접도 제한 추가](https://grafana.com/media/docs/grafana/gif-grafana-10-4-hover-proximity.gif)

### Max width

툴팁 상자의 최대 너비를 설정합니다.

### Max height

툴팁 상자의 최대 높이를 설정합니다. 기본값은 600픽셀입니다.

### Show histogram (Y axis)

히트맵 시각화에 한해 **Tooltip mode**를 **Single**로 설정하면 **Show histogram (Y axis)** 옵션이 표시됩니다. 이 옵션은 툴팁에 y축을 나타내는 히스토그램을 포함할지 제어합니다.

### Show color scale

히트맵 시각화에 한해 **Tooltip mode**를 **Single**로 설정하면 **Show color scale** 옵션이 표시됩니다. 이 옵션은 범례에도 표시되는 색 눈금을 툴팁에 포함할지 제어합니다. 색 눈금이 툴팁에 포함되면 커서를 올린 값이 눈금에 표시됩니다.

[그림: 커서를 올린 값이 색 눈금에 반영된 툴팁이 표시된 히트맵](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-heatmap-tooltip-color-scale-v11.0.png)
