<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/panel-overview/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 패널 개요

Grafana 패널은 [쿼리](../query-transform-data/index.md)와 [시각화](../visualizations/index.md)로 구성된 데이터의 시각적 표현입니다. 패널 안에서 [변환](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/query-transform-data/transform-data/)을 적용할 수 있으며, 변환은 쿼리 결과가 시각화로 전달되기 전에 이를 처리합니다. 데이터 형식을 지정하고 시각화 옵션을 설정하여 패널을 더 맞춤 설정할 수도 있습니다.

각 패널에는 패널에서 선택한 데이터 소스에 맞는 쿼리 편집기가 있습니다. 쿼리 편집기를 사용하면 시각화하려는 데이터를 반환하는 쿼리를 만들 수 있습니다.

패널은 필드 값에 따른 색 적용부터 사용자 지정 단위 만들기까지 다양한 형식 및 스타일 옵션을 제공합니다. 각 시각화에는 데이터 표시 방식을 더 세밀하게 제어할 수 있는 고유한 옵션도 있습니다. 패널을 끌어서 놓고 크기를 조절하여 대시보드에서 다시 배열할 수도 있습니다.

패널 추가를 시작하려면 데이터 소스를 설정했는지 확인하세요.

- 데이터 소스 사용에 대한 자세한 내용은 [데이터 소스](../../../datasources/index.md)를 참고하세요.
- 관리자로서 데이터 소스를 관리하는 방법에 대한 자세한 내용은 [데이터 소스 관리](../../../administration/data-source-management/index.md)를 참고하세요.

    !!! note

        [데이터 소스 관리](../../../administration/data-source-management/index.md)는 [Grafana Enterprise](../../../introduction/grafana-enterprise.md)와 [Grafana Cloud](https://grafana.com/docs/grafana-cloud/)에서만 사용할 수 있습니다.

## 패널 기능 개요

다음 이미지와 설명은 패널 기능을 보여 줍니다.

[그림: 시계열 시각화가 있는 주석이 달린 패널](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-panel-overview-ann-v11.0.png)

1. **패널 제목** - 패널 제목을 직접 만들거나 [생성형 AI 기능](https://grafana.com/docs/grafana/latest/visualizations/dashboards/manage-dashboards/#set-up-generative-ai-features-for-dashboards)을 사용하여 Grafana가 만들게 할 수 있습니다.
1. **패널 설명** - 패널 설명을 직접 만들거나 [생성형 AI 기능](https://grafana.com/docs/grafana/latest/visualizations/dashboards/manage-dashboards/#set-up-generative-ai-features-for-dashboards)을 사용하여 Grafana가 만들게 할 수 있습니다
1. **링크** - 다른 대시보드, 패널 또는 외부 사이트로 연결되는 [패널 링크](../../dashboards/build-dashboards/manage-dashboard-links/index.md#panel-links)를 추가합니다.
1. **패널 메뉴** - [패널 메뉴](#panel-menu)에서 **View**, **Edit**, **Inspect**, **Remove** 같은 작업에 접근합니다.
1. **범례** - [범례](../configure-legend/index.md)에서 직접 시리즈 색, y축, 시리즈 표시 여부를 변경합니다.
1. **툴팁** - [툴팁](../configure-tooltips/index.md)을 보고 데이터 포인트에 대한 더 많은 정보를 얻습니다.

## 패널 메뉴

패널 편집기에 접근하려면 패널의 오른쪽 위 모서리에 커서를 올립니다.
나타나는 패널 메뉴 아이콘을 클릭하고 **Edit**를 선택합니다.

패널 메뉴에서는 여러 작업에도 접근할 수 있습니다.
옵션이 보기 모드나 편집 모드에서만 사용할 수 있는 경우에는 이를 표시했습니다.

- **View**: 패널을 전체 화면으로 봅니다. [패널 보기 사이드바](#view-mode-panel-controls)를 열고, 활성화된 경우 지원되는 시각화에 대한 제어를 표시합니다.
- **Edit**: 패널 편집기를 열어 패널과 시각화 옵션을 편집합니다.
- **Share**: 패널을 링크, 임베드 또는 스냅숏으로 공유합니다.
- **Explore**: 쿼리에 집중할 수 있는 **Explore**에서 패널을 엽니다.
- **Inspect**: 패널 데이터, 통계, 메타데이터, JSON, 쿼리를 검토할 수 있는 **Inspect** 서랍을 엽니다.
    - **Data**: **Data** 탭에서 **Inspect** 서랍을 엽니다.
    - **Query**: **Query** 탭에서 **Inspect** 서랍을 엽니다.
    - **Panel JSON**: **JSON** 탭에서 **Inspect** 서랍을 엽니다.
- **Time settings**: 패널별 시간 옵션을 설정할 수 있는 **Panel time settings** 서랍을 엽니다. 자세한 내용은 [패널 시간 설정](#panel-time-settings)을 참고하세요.
- **Styles**: 편집 모드 전용. 같은 대시보드의 한 패널에서 다른 패널로 스타일을 복사하여 붙여 넣습니다. 자세한 내용은 [패널 스타일 복사 및 붙여넣기](../panel-editor-overview/index.md#copy-and-paste-panel-styles)를 참고하세요.
- **Assistant**: 보기 모드 전용. Grafana Assistant 도움말 옵션에 접근합니다. 이 옵션은 Grafana Cloud에서만 사용할 수 있습니다.
- **Metrics drilldown**: 추가 탐색을 위해 **Drilldown > Metrics** 기능에서 패널을 엽니다. 자세한 내용은 [Metrics drilldown](https://grafana.com/docs/grafana/latest/visualizations/simplified-exploration/metrics/)을 참고하세요.
- **Extensions**: 보기 모드 전용. 인시던트 선언처럼 설치된 애플리케이션이 제공하는 다른 작업에 접근합니다. 이 옵션은 보기 모드에서만 사용할 수 있으며 패널 메뉴에 [확장](https://grafana.com/developers/plugin-tools/key-concepts/ui-extensions)을 제공하는 앱 플러그인이 설치되어 있는 경우에만 나타납니다.
- **More**: 다른 패널 작업에 접근합니다.
    - **Duplicate**: 편집 모드 전용. 패널의 사본을 만듭니다. 복제된 패널은 원래 패널과 별도로 데이터를 쿼리합니다. 대신 특수 `Dashboard` 데이터 소스를 사용하여 [패널 간에 같은 쿼리 결과를 공유](../query-transform-data/share-query/index.md)할 수 있습니다.
    - **Copy**: 패널을 클립보드에 복사합니다.
    - **New library panel**: 편집 모드 전용. 다른 대시보드로 가져올 수 있는 패널을 만듭니다.
    - **New alert rule**: 패널 쿼리를 기반으로 [Grafana 관리형 경보를 만들](../../../alerting/alerting-rules/create-grafana-managed-rule.md#create-alerts-from-panels) 수 있는 **Alerting**의 경보 규칙 설정 페이지를 엽니다.
    - **Hide/Show legend**: 패널 범례를 숨기거나 표시합니다.
    - **Get help**: 스냅숏이나 패널 데이터를 Grafana Labs 기술 지원팀에 보냅니다.
- **Add to notebook**: 새 노트북이나 기존 노트북에 패널의 사본을 추가합니다. 이 옵션은 노트북이 활성화되어 있고 노트북을 편집하거나 만들 권한이 있는 경우에만 사용할 수 있습니다. 자세한 내용은 [대시보드에서 패널 추가하기](https://grafana.com/docs/grafana/latest/visualizations/notebooks/#add-a-panel-from-a-dashboard)를 참고하세요.
- **Remove**: 편집 모드 전용. 대시보드에서 패널을 제거합니다.

## 보기 모드 패널 제어

!!! note

    패널 보기 사이드바는 현재 공개 미리 보기 상태입니다. Grafana Labs는 제한된 지원을 제공하며, 기능이 정식 출시되기 전에 호환되지 않는 변경이 발생할 수 있습니다.

    이 기능은 기본적으로 활성화되어 있습니다. 끄려면 Grafana 설정 파일에서 `viewPanelPane` 기능 토글을 비활성화하거나 지원팀에 문의하세요.

전체 화면 보기 모드에서 패널을 열면 Grafana는 패널을 조정하는 제어가 있는 **View panel** 사이드바를 표시합니다.
이러한 제어를 사용하면 특정 데이터를 보거나 패턴과 상관관계를 식별하기가 더 쉬워집니다.
이러한 제어는 보기 모드에 있으므로 사용하는 데 편집 권한이 필요하지 않으며, 변경 사항은 저장된 대시보드에 영향을 주지 않습니다.

사이드바를 닫으면 패널을 다시 볼 때도 닫힌 상태로 유지됩니다.
도구 모음에서 **View panel controls**를 선택하면 다시 열리고 자동 열기도 다시 켜집니다.

사이드바에는 다음 제어가 있습니다.

- **빠른 토글**: 범례 표시 여부와 기본 그래프 스타일 같은 일반적인 시각화 옵션을 조정합니다.
- **시리즈 또는 레이블별 팬아웃**: 하나의 그래프를 시리즈나 레이블 값마다 여러 그래프로 나눕니다. 하나의 그래프에 시리즈가 많고 어떤 시리즈나 레이블이 이상 징후를 공유하는지 찾아야 할 때 유용합니다.

[그림: 사이드바가 있는 보기 모드의 패널](https://grafana.com/media/docs/grafana/dashboards/screenshot-view-panel-sidebar-2-v13.2.png)

!!! note

    이 기능은 시계열 시각화에서 지원됩니다.
    더 많은 시각화에 추가되면 사용할 수 있는 빠른 토글과 팬아웃 지원은 시각화 유형에 따라 달라집니다.

### 시리즈 또는 레이블별 팬아웃

팬아웃은 하나의 패널을 여러 패널로 나누어 시리즈나 레이블 값을 나란히 비교할 수 있게 해 줍니다.
하나의 그래프에 시리즈가 많고 어떤 시리즈나 레이블이 이상 징후를 공유하는지 찾아야 할 때 유용합니다.

**Fan-out by series or label** 섹션에서 다음 중 하나를 선택합니다.

| 옵션 | 설명 |
| ------------- | ------------------------------------------------------------------------------------- |
| **Disabled** | 원래의 단일 패널을 표시합니다. |
| **By series** | 시리즈마다 패널을 하나씩 만듭니다. |
| **Labels** | 선택한 레이블(예: `method` 또는 `status`)의 값마다 패널을 하나씩 만듭니다. |

패널 데이터에 레이블이 없으면 Grafana는 **Labels** 아래에 **Data has no labels**를 표시합니다.

[그림: 시리즈에 팬아웃이 적용된 보기 모드의 패널](https://grafana.com/media/docs/grafana/dashboards/screenshot-view-panel-sidebar-v13.2.png)

팬아웃 모드를 선택하면 Grafana는 나눈 뷰를 공유할 수 있도록 대시보드 URL을 `fanout` 쿼리 매개변수로 업데이트합니다.
보기 모드를 종료하면 해당 매개변수가 제거됩니다.

## 키보드 단축키

Grafana에는 패널 전용 키보드 단축키가 여러 개 있습니다. 키보드에서 `?`를 누르면 사용 중인 Grafana 버전에서 사용할 수 있는 모든 키보드 단축키가 표시됩니다.

패널 위에 마우스를 올리면 해당 패널을 대상으로 하는 몇 가지 단축키를 사용할 수 있습니다.

- `e`: 패널 편집 뷰 토글
- `v`: 패널 전체 화면 뷰 토글
- `pu`: 패널 공유 링크 복사
- `pe`: 임베드 공유
- `ps`: 스냅숏 공유
- `px`: **Explore**에서 패널 열기
- `pc`: 패널 복사
- `pv`: 패널 붙여넣기
- `pd`: 패널 복제
- `i`: 검사
- `pl`: 범례 숨기기 또는 표시
- `pr`: 패널 제거

## 패널 시간 설정

다음 설정을 지정하여 패널의 시간 범위를 제어할 수 있습니다.

| 옵션 | 설명 |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Panel time range | 대시보드 시간 범위를 재정의합니다. 미리 설정된 값 중 하나를 사용하거나 `5m` 또는 `2h` 같은 사용자 지정 값을 입력합니다. |
| Time shift | 대시보드 또는 패널 시간 범위를 기준으로 시간 이동을 추가합니다. 미리 설정된 값 중 하나를 사용하거나 `5m` 또는 `2h` 같은 사용자 지정 값을 입력합니다. |
| Time comparison | 하루 전이나 일주일 전처럼 이전 시간 범위와 데이터를 비교합니다. 함께 사용하면 **Time shift** 이후에 적용됩니다. |
| Comparison tooltip delta color | 툴팁에서 원래 값과 비교 값 사이의 변화에 색을 지정합니다. 증가는 **Standard**에서 녹색, **Inverted**에서 빨간색, **Same as value**에서 시리즈 색입니다. **Time comparison**이 설정된 시계열 시각화에서만 표시됩니다. |
| Hide panel time range | 패널 헤더에 패널 시간 범위를 표시하지 않습니다. |

## 패널 시간 범위 이동 및 확대/축소하기

패널 시간 범위를 왼쪽과 오른쪽으로 이동하고 확대하거나 축소할 수 있습니다.
그러면 대시보드 시간 범위도 변경됩니다.

이 기능은 다음 시각화에서 지원됩니다.

- 캔들스틱
- 히트맵
- 상태 타임라인
- 상태 이력
- 시계열

### 확대

패널에서 클릭하여 끌면 특정 시간 범위로 확대됩니다.

다음 화면 녹화는 시계열과 캔들스틱 시각화에서 이 상호작용을 보여 줍니다.

시계열

[동영상](https://grafana.com/media/docs/grafana/panels-visualizations/recording-ts-time-zoom-in-mouse.mp4)

캔들스틱

[동영상](https://grafana.com/media/docs/grafana/panels-visualizations/recording-candle-panel-time-zoom-in-mouse.mp4)

### 축소

패널의 아무 곳이나 두 번 클릭하면 시간 범위가 축소됩니다.

두 번 클릭할 때마다 범위가 두 배로 늘어나며 범위의 양쪽에 같은 시간이 추가됩니다.
예를 들어 원래 시간 범위가 9:00부터 9:59까지이면 두 번 클릭할 때마다 시간 범위가 다음과 같이 변경됩니다.

- 다음 범위: 8:30 - 10:29
- 다음 범위: 7:30 - 11:29

다음 화면 녹화는 시계열과 히트맵 시각화에서 앞의 예를 보여 줍니다.

시계열

[동영상](https://grafana.com/media/docs/grafana/panels-visualizations/recording-ts-time-zoom-out-mouse.mp4)

히트맵

[동영상](https://grafana.com/media/docs/grafana/panels-visualizations/recording-heatmap-panel-time-zoom-out-mouse.mp4)

### 이동

패널의 x축 영역을 클릭하여 끌면 시간 범위가 이동합니다.

시간 범위는 끈 거리만큼 이동합니다.
예를 들어 원래 시간 범위가 9:00부터 9:59까지이고 오른쪽으로 30분을 끌면 시간 범위는 9:30부터 10:29까지로 변경됩니다.

다음 화면 녹화는 시계열 시각화에서 이 상호작용을 보여 줍니다.

시계열

[동영상](https://grafana.com/media/docs/grafana/panels-visualizations/recording-ts-time-pan-mouse.mp4)

## 패널 추가하기

빈 대시보드에 패널을 추가하려면 **+ Add visualization**을 클릭합니다.

[그림: 빈 대시보드 상태](https://grafana.com/media/docs/grafana/dashboards/screenshot-empty-dashboard-v13.4.png)

기존 대시보드에 패널을 추가하려면 다음 단계를 따르세요.

1. 대시보드 모드 드롭다운 목록에서 **Editing**을 선택합니다.
1. **Add new element** 아이콘(파란색 더하기 기호)을 클릭합니다.

    [그림: 요소 추가 아이콘](https://grafana.com/media/docs/grafana/dashboards/screenshot-add-element-icon-v13.1.png)

1. 패널을 클릭하거나 대시보드로 끕니다.

## 패널 설정

패널을 설정하려면 다음 하위 주제를 참고하세요.

- [패널 옵션 설정하기](../configure-panel-options/index.md)
- [표준 옵션 설정하기](../configure-standard-options/index.md)
- [범례 설정하기](../configure-legend/index.md)
- [툴팁 설정하기](../configure-tooltips/index.md)
- [데이터 링크 설정하기](../configure-data-links/index.md)
- [값 매핑 설정하기](../configure-value-mappings/index.md)
- [임계값 설정하기](../configure-thresholds/index.md)
- [필드 재정의 설정하기](../configure-overrides/index.md)
