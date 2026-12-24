<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/panel-editor-overview/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 패널 편집기

패널 편집기에서는 데이터 소스, 쿼리, 시간 범위, 시각화 표시 옵션을 포함한 시각화의 모든 요소를 업데이트할 수 있습니다.

[그림: 패널 편집기](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-panel-editor-2-v12.4.png)

다음 절에서는 Grafana 패널 편집기의 각 영역을 설명합니다.

## 패널 헤더

헤더 섹션에는 패널이 나타나는 대시보드와 다음 제어가 표시됩니다.

- **Back** - 변경 사항이 적용되었지만 아직 저장되지 않은 상태로 대시보드로 돌아갑니다.
- **Discard** - 대시보드를 마지막으로 저장한 이후 패널에 적용한 변경 사항을 취소합니다.
- **Save** - 변경 사항을 대시보드에 저장합니다.

## 시각화 미리 보기

시각화 미리 보기 섹션에는 다음 옵션이 있습니다.

- **Table view** - 데이터를 볼 수 있도록 모든 시각화를 테이블로 변환합니다. 테이블 뷰는 문제 해결에 유용합니다. 이 뷰에는 원시 데이터만 포함됩니다. 데이터에 적용한 변환이나 [테이블](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/table/) 시각화에서 사용할 수 있는 형식 옵션은 포함되지 않습니다.
- **시간 범위 제어** - **Default**는 브라우저의 로컬 시간대이거나 상위 수준에서 선택한 시간대입니다.
- **Refresh** - 데이터 소스를 쿼리합니다.

## 데이터 섹션

데이터 섹션에는 쿼리를 입력하고, 데이터를 변환하고, (해당하는 경우) 경보 규칙을 만드는 탭이 있습니다.

- **Queries**
    - 데이터 소스를 선택합니다. **Queries** 탭의 드롭다운 메뉴를 사용하여 기존 대시보드에서 데이터 소스를 설정하거나 업데이트할 수도 있습니다.
    - **Saved queries**:
        - **Save query** - 재사용하기 위해 [쿼리를 저장](../query-transform-data/index.md#save-a-query)하려면 **Save query** 버튼(또는 아이콘)을 클릭합니다.
        - **Replace query** - 저장된 쿼리를 재사용합니다.
    - **+ Add query** - 쿼리를 더 추가합니다.
    - **+ Add from saved queries** - 저장된 쿼리를 재사용하여 쿼리를 더 추가합니다.

    !!! note

        [저장된 쿼리](../query-transform-data/index.md#saved-queries)는 Grafana Enterprise와 Grafana Cloud에서만 사용할 수 있습니다.

- **Transformations** - 데이터 변환을 적용합니다. 자세한 내용은 [데이터 변환하기](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/query-transform-data/transform-data/)를 참고하세요.
- **Alert** - 경보 규칙을 작성합니다. 자세한 내용은 [Grafana Alerting 개요](../../../alerting/index.md)를 참고하세요.

## 패널 표시 옵션

표시 옵션 섹션에는 데이터 시각화의 거의 모든 측면을 설정하는 탭이 있습니다.

패널 편집기를 처음 열면 Grafana가 쿼리 결과를 분석하고 데이터의 형태에 맞는 시각화를 제안합니다. 제안된 시각화를 선택하거나 **All visualizations**를 클릭하여 사용할 수 있는 패널 유형의 전체 목록을 둘러볼 수 있습니다. 시각화를 선택하면 표시 옵션 섹션에서 추가 설정을 제공합니다.

개별 시각화에 대한 자세한 내용은 [시각화 옵션](../visualizations/index.md)을 참고하세요.

### 패널 스타일

시각화 제안은 *어떤* 패널 유형을 사용할지 선택하는 데 도움을 주고, 패널 스타일은 해당 패널이 *어떻게* 보여야 하는지 결정하는 데 도움을 줍니다. 패널 편집기 사이드바의 **Panel styles** 섹션에는 현재 선택한 시각화에 대한 미리 설정된 옵션이 있습니다. 이 섹션은 시각화를 선택했고 패널에 데이터가 있을 때 나타납니다.

[그림: 시계열 시각화의 패널 스타일 예](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-visualization-presets-v13.0.png)

각 스타일은 시각화가 어떻게 변하는지 보여 주는 실시간 미리 보기 카드로 표시됩니다. 스타일을 클릭하면 표시 옵션과 필드 설정의 조합이 패널에 적용됩니다. 예를 들어 스타일을 변경하면 시계열 시각화가 그라데이션 채우기가 있는 선 차트에서 누적 막대 차트로 전환되거나, 통계 시각화의 색 구성표와 그래프 모드가 업데이트될 수 있습니다.

패널 스타일은 다음과 같이 설정을 패널의 기존 기본값과 병합합니다.

- 스타일이 정의하는 필드만 변경됩니다.
- 스타일은 임계값과 색 설정을 수정할 수 있습니다. 임계값을 수정하는 프리셋은 미리 보기 카드에 배지를 표시합니다.
- 스타일은 필드 재정의에 영향을 주지 않습니다

스타일을 적용한 후 패널을 더 맞춤 설정할 수 있습니다.

패널 스타일은 다음 시각화에서 사용할 수 있습니다.

- 막대 차트
- 막대 게이지
- 캔들스틱
- 게이지
- 히트맵
- 히스토그램
- 원형 차트
- 통계
- 상태 타임라인
- 상태 이력
- 시계열
- 추세
- XY 차트

하지만 플러그인 작성자도 자신의 패널 플러그인에 패널 스타일 지원을 추가할 수 있습니다.

### 패널 스타일 복사 및 붙여넣기

한 패널의 스타일을 시각화 유형이 같은 다른 패널에 복제할 수 있습니다.
이렇게 하려면 **Copy styles**와 **Paste styles** 옵션을 사용합니다.

[동영상](https://grafana.com/media/docs/grafana/panels-visualizations/screenrecord-copy-paste-styles.mp4)

패널 스타일을 복사하여 붙여 넣으려면 다음 단계를 따르세요.

1. 업데이트하려는 대시보드로 이동합니다.
1. 대시보드 모드 드롭다운 목록에서 **Editing**을 선택합니다.
1. 복사하려는 스타일이 있는 패널로 이동합니다.
1. 작업하려는 패널의 아무 부분에나 커서를 올려 오른쪽 위 모서리에 메뉴를 표시합니다.
1. 메뉴를 클릭하고 **Styles > Copy styles**를 선택합니다.
1. 스타일을 복사하려는 대상 패널로 이동합니다.
1. 패널 메뉴를 클릭하고 **Styles > Paste styles**를 선택합니다.
1. 변경 사항을 저장합니다.

!!! note

    스타일을 복사하여 붙여 넣어도 쿼리 정보나 필드 재정의는 복사되지 않습니다.
