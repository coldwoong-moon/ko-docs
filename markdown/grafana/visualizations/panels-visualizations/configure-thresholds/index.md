<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/configure-thresholds/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 임계값 설정하기

대시보드에서 임계값은 메트릭에 설정하는 값이나 한도로, 충족하거나 초과하면 시각적으로 반영됩니다. 임계값은 쿼리 결과에 따라 시각화의 스타일과 색을 조건부로 지정할 수 있는 한 가지 방법입니다.

임계값을 사용하면 시계열 시각화의 격자선과 영역에 색을 지정할 수 있습니다.
[그림: 녹색, 파란색, 보라색 임계값 선과 영역이 있는 시계열 시각화](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-thresholds-lines-regions-v10.4.png)

통계 시각화의 배경이나 값 텍스트에 색을 지정할 수 있습니다.
[그림: 녹색과 주황색의 값 세 개가 있는 통계 시각화](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-thresholds-value-v10.4.png)

상태 타임라인에서 영역과 영역 색을 정의할 수 있습니다.
[그림: 녹색, 파란색, 분홍색 영역 임계값이 있는 상태 타임라인](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-thresholds-state-timeline-v10.4.png)

임계값을 사용하여 다음도 할 수 있습니다.

- 시계열 시각화의 선에 색 지정
- 게이지의 게이지와 임계값 마커에 색 지정
- 지오맵의 마커에 색 지정
- 테이블의 셀 텍스트나 배경에 색 지정

[Grafana Play: 임계값 예제](https://play.grafana.org/d/000000167/)

## 지원되는 시각화

다음 시각화에 임계값을 설정할 수 있습니다.

- [막대 차트](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/bar-chart/)
- [막대 게이지](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/bar-gauge/)
- [캔들스틱](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/candlestick/)
- [캔버스](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/canvas/)
- [게이지](../visualizations/gauge/index.md)
- [지오맵](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/geomap/)
- [히스토그램](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/histogram/)
- [통계](../visualizations/stat/index.md)
- [상태 타임라인](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/state-timeline/)
- [상태 이력](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/status-history/)
- [테이블](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/table/)
- [시계열](../visualizations/time-series/index.md)
- [추세](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/trend/)

## 기본 임계값

임계값을 지원하는 시각화에서 Grafana의 기본 임계값 설정은 다음과 같습니다.

- 80 = 빨간색
- Base = 녹색
- Mode = Absolute
- Show thresholds = Off (일부 시각화). 자세한 내용은 [Show thresholds](#show-thresholds) 옵션을 참고하세요.

## 임계값 옵션

다음 옵션을 설정하여 임계값의 모양을 더 자세히 정의할 수 있습니다.

### 임계값의 값

이 숫자는 임계값을 트리거하는 값입니다. 이 필드에서 임계값과 연결된 색도 설정할 수 있습니다.

**Base** 값은 음의 무한대를 나타냅니다. 기본적으로 녹색으로 설정되며, 일반적으로 "좋음"을 나타내는 색입니다.

### 임계값 모드

임계값 모드는 두 가지입니다.

- **Absolute** 임계값은 숫자로 정의합니다. 예를 들어 1에서 150까지의 척도에서 80입니다.
- **Percentage** 임계값은 최솟값이나 최댓값을 기준으로 정의합니다. 예를 들어 80퍼센트입니다.

### Show thresholds

!!! note

    이 옵션은 막대 차트, 캔들스틱, 시계열, 추세 시각화에서 지원됩니다.

다음 옵션으로 임계값을 표시할지와 표시하는 방법을 설정합니다.

| 옵션 | 예 |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Off                                  |                                                                                                                                                                                                      |
| As lines | [그림: 임계값이 선으로 표시된 시각화](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-thresholds-lines-v10.4.png) |
| As lines (dashed) | [그림: 임계값이 점선으로 표시된 시각화](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-thresholds-dashed-lines-v10.4.png) |
| As filled regions | [그림: 임계값이 영역으로 표시된 시각화](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-thresholds-regions-v10.4.png) |
| As filled regions and lines | [그림: 임계값이 영역과 선으로 표시된 시각화](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-thresholds-lines-regions-v10.4.png) |
| As filled regions and lines (dashed) | [그림: 임계값이 영역과 점선으로 표시된 시각화](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-thresholds-dashed-lines-regions-v10.4.png) |

## 임계값 추가하기

시각화에 원하는 만큼 임계값을 추가할 수 있습니다. Grafana는 임계값을 가장 높은 값부터 가장 낮은 값 순으로 자동 정렬합니다.

1. 업데이트하려는 패널로 이동합니다.
1. 작업하려는 패널의 아무 부분에나 커서를 올려 오른쪽 위 모서리에 메뉴를 표시합니다.
1. 메뉴를 클릭하고 **Edit**를 선택합니다.
1. **Thresholds** 섹션으로 스크롤하거나 패널 편집 창 위쪽의 검색 창에 `thresholds`를 입력합니다.
1. **+ Add threshold**를 클릭합니다.
1. 새 임계값을 입력하거나 필드 오른쪽의 위쪽 및 아래쪽 화살표를 사용하여 값을 조금씩 늘리거나 줄입니다.
1. 임계값 왼쪽의 색 원을 클릭하여 임계값 색을 업데이트할 수 있는 색 선택기를 엽니다.
1. **Thresholds mode** 아래에서 **Absolute** 또는 **Percentage**를 선택합니다.
1. **Show thresholds** 아래에서 임계값 표시 방법을 설정하거나 끕니다.
1. 오른쪽 위 모서리의 **Save**를 클릭합니다.
1. 변경 사항에 대한 설명을 선택적으로 입력하고 **Save**를 클릭합니다.
1. **Back**을 클릭합니다.
1. 대시보드 모드 드롭다운 목록에서 **Viewing**을 선택합니다.

임계값을 삭제하려면 임계값이 있는 패널로 이동하여 제거하려는 임계값 옆의 휴지통 아이콘을 클릭합니다.
