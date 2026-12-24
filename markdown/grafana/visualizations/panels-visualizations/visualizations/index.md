<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 시각화

Grafana는 다양한 사용 사례를 지원하는 여러 시각화를 제공합니다. 문서의 이 절에서는 내장 시각화와 그 옵션, 일반적인 사용법을 설명합니다.

[동영상](https://www.youtube.com/watch?v=JwF6FgeotaU)

!!! note

    어떤 시각화를 선택해야 할지 확실하지 않으면 Grafana가 패널 쿼리에 따라 시각화를 제안할 수 있습니다. 시각화를 선택하면 Grafana는 해당 시각화가 적용된 미리 보기를 표시합니다.

- 그래프와 차트
    - [시계열](time-series/index.md)은 기본이자 주요 그래프 시각화입니다. 이 패널에서는 경보가 지원됩니다.
    - [상태 타임라인](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/state-timeline/)은 시간에 따른 상태 변화를 보여 줍니다.
    - [상태 이력](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/status-history/)은 시간에 따른 주기적 상태를 보여 줍니다.
    - [막대 차트](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/bar-chart/)는 모든 범주형 데이터를 표시합니다.
    - [히스토그램](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/histogram/)은 값 분포를 계산하여 막대 차트로 표시합니다.
    - [히트맵](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/heatmap/)은 데이터를 2차원으로 시각화하며, 일반적으로 현상의 크기를 나타내는 데 사용됩니다.
    - [원형 차트](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/pie-chart/)는 일반적으로 비율이 중요한 경우에 사용됩니다.
    - [캔들스틱](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/candlestick/)은 일반적으로 가격/데이터 움직임에 초점을 두는 금융 데이터에 사용됩니다.
    - [게이지](gauge/index.md)는 단일 메트릭이 임계값에서 얼마나 떨어져 있는지 보여 주는 전통적인 둥근 시각화입니다.
    - [추세](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/trend/)는 시간이 아닌 순차적인 숫자 x가 있는 데이터셋에 사용됩니다.
    - [XY 차트](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/xy-chart/)는 그래프에 임의의 x 및 y 값을 시각화하는 방법을 제공합니다.
- 통계와 숫자
    - [통계](stat/index.md)는 큰 통계와 선택적 스파크라인을 표시합니다.
    - [막대 게이지](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/bar-gauge/)는 가로 또는 세로 막대 게이지입니다.
- 기타
    - [테이블](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/table/)은 주요하고 유일한 테이블 시각화입니다.
    - [로그](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/logs/)는 로그의 주요 시각화입니다.
    - [노드 그래프](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/node-graph/)는 방향 그래프나 네트워크에 사용됩니다.
    - [트레이스](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/traces/)는 트레이스의 주요 시각화입니다.
    - [플레임 그래프](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/flame-graph/)는 프로파일링의 주요 시각화입니다.
    - [캔버스](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/canvas/)를 사용하면 정적 및 동적 레이아웃 안에 요소를 명시적으로 배치할 수 있습니다.
    - [지오맵](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/geomap/)은 지리 공간 데이터를 시각화하는 데 도움이 됩니다.
- 위젯
    - [대시보드 목록](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/dashboard-list/)은 대시보드를 나열할 수 있습니다.
    - [경보 목록](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/alert-list/)은 경보를 나열할 수 있습니다.
    - [어노테이션 목록](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/annotations/)은 사용할 수 있는 어노테이션을 나열할 수 있습니다.
    - [텍스트](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/text/)는 마크다운과 html을 표시할 수 있습니다.
    - [뉴스](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/news/)는 RSS 피드를 표시할 수 있습니다.

다음 동영상은 게이지, 시계열 선 그래프, 통계, 로그, 노드 그래프 시각화를 만드는 방법을 보여 줍니다.

[동영상](https://www.youtube.com/watch?v=yNRnLyVntUw)

## 더 많은 시각화 얻기

[패널 플러그인](https://grafana.com/grafana/plugins/?type=panel)을 설치하여 더 많은 시각화 유형을 추가할 수 있습니다.

## 예제

아래에서 Grafana의 모든 시각화를 설정하는 방법에 대한 좋은 예를 찾을 수 있습니다. 다양한 시각화를 모두 보여 주는 많은 데모 대시보드가 있는 [play.grafana.org](https://play.grafana.org)도 살펴볼 수 있습니다.

### 그래프

시간 기반 선, 영역, 막대 차트에는 기본 [시계열](time-series/index.md) 시각화를 권장합니다. [이 공개 데모 대시보드](https://play.grafana.org/d/000000016/1-time-series-graphs?orgId=1)에는 이 시각화를 설정하고 스타일을 지정하는 방법에 대한 다양한 예가 포함되어 있습니다.

[그림: 시계열](https://grafana.com/static/img/docs/time-series-panel/time_series_small_example.png)

범주형 데이터에는 [막대 차트](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/bar-chart/)를 사용합니다.

[그림: 막대 차트](https://grafana.com/static/img/docs/bar-chart-panel/barchart_small_example.png)

### 큰 숫자와 통계

[통계](stat/index.md)는 하나의 큰 통계 값과 선택적 그래프 스파크라인을 표시합니다. 임계값이나 색 눈금을 사용하여 배경이나 값의 색을 제어할 수 있습니다.

[그림: 통계](https://grafana.com/static/img/docs/v66/stat_panel_dark3.png)

### 게이지

최솟값과 최댓값에 관련하여 값을 표시하려면 두 가지 옵션이 있습니다. 첫 번째는 아래에 표시된 표준 방사형 [게이지](gauge/index.md)입니다.

[그림: 게이지 시각화](https://grafana.com/static/img/docs/v66/gauge_panel_cover.png)

두 번째로 Grafana에는 서로 다른 세 가지 표시 모드가 있는 가로 또는 세로 [막대 게이지](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/bar-gauge/)도 있습니다.

[그림: 막대 게이지 시각화](https://grafana.com/static/img/docs/v66/bar_gauge_lcd.png)

### 테이블

데이터를 테이블 레이아웃으로 표시하려면 [테이블](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/table/)을 사용합니다.

[그림: 테이블 시각화](https://grafana.com/static/img/docs/tables/table_visualization.png)

### 원형 차트

하나 이상의 쿼리에서 축소된 시리즈 또는 시리즈의 값을 서로 관련지어 표시하려면 [원형 차트](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/pie-chart/)를 사용합니다.

[그림: 원형 차트](https://grafana.com/static/img/docs/pie-chart-panel/pie-chart-example.png)

### 히트맵

시간에 따른 값 분포를 표시하려면 [히트맵](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/heatmap/)을 사용합니다.

[그림: 히트맵](https://grafana.com/static/img/docs/v43/heatmap_panel_cover.jpg)

### 상태 타임라인

상태 타임라인은 시간에 따른 개별 상태 변화를 보여 줍니다. 시계열과 함께 사용하면 임계값이 숫자 값을 개별 상태 영역으로 바꾸는 데 사용됩니다.

[그림: 문자열 상태가 있는 상태 타임라인](https://grafana.com/static/img/docs/v8/state_timeline_strings.png)
