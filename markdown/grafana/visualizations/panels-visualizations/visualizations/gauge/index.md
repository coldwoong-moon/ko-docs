<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/gauge/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 게이지

게이지는 정의되거나 계산된 최소 및 최대 범위 안에서 값이 어디에 있는지 빠르게 시각화할 수 있는 단일 값 시각화입니다. 반복 옵션을 사용하면 각각 다른 시리즈, 열 또는 행에 해당하는 여러 게이지를 표시할 수 있습니다.

[그림: 게이지 시각화](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-gauge-visualization-v13.0.png)

다음을 추적해야 하는 경우 게이지를 사용할 수 있습니다.

- 서비스 수준 목표(SLO)
- 장비가 얼마나 차 있는지
- 차량이 일정한 한도 안에서 얼마나 빨리 움직이는지
- 네트워크 지연 시간
- 설정점과 경보 임계값이 있는 장비 상태
- CPU 사용량(0~100%)
- RAM 가용성

## 게이지 시각화 설정하기

다음 동영상은 게이지 패널을 만드는 초보자용 단계를 제공합니다. 데이터 요구 사항과 주의 사항, 특수 사용자 지정 등을 배울 수 있습니다.

[동영상](https://www.youtube.com/watch?v=S3qJ1cuWHkI)

[Grafana Play: Grafana 게이지 시각화](https://play.grafana.org/d/KIhkVD6Gk/)

## 지원되는 데이터 형식

게이지 시각화를 만들려면 숫자 필드가 하나 이상 포함된 데이터셋이 필요합니다. 이러한 값은 필드 이름으로 식별됩니다. 추가 텍스트 필드는 필수가 아니지만 식별과 레이블 지정에 사용할 수 있습니다.

### 예제 - 한 행, 여러 값

게이지 시각화는 데이터셋의 여러 필드를 지원할 수 있습니다.

| value1 | value2 | value3 |
| ------ | ------ | ------ |
| 5      | 3      | 10     |

[그림: 단일 행에 여러 숫자 값이 있는 게이지 시각화](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-gauge-1-row-many-vals-v13.0.png)

데이터셋에 여러 값이 있으면 시각화는 여러 게이지를 표시하고 최솟값과 최댓값을 자동으로 정의합니다. 이 경우 3과 10입니다. 최솟값과 최댓값이 정의되어 있으므로 각 게이지는 최솟값과 최댓값에 관련하여 해당 값을 보여 주도록 채워집니다.

### 예제 - 여러 행과 값

게이지 시각화는 여러 데이터 행이 있는 데이터셋이나 여러 데이터셋도 표시할 수 있습니다.

| Identifier | value1 | value2 | value3 |
| ---------- | ------ | ------ | ------ |
| A          | 5      | 3      | 10     |
| B          | 6      | 9      | 15     |
| C          | 1      | 4      | 8      |

[그림: 여러 행과 열의 숫자 값이 있고 마지막 행을 표시하는 게이지 시각화](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-gauge-multi-rows-values-v13.0.png)

기본적으로 시각화는 열이나 시리즈마다 단일 값을 [계산](#value-options)하고 데이터의 마지막 행만 표시합니다. 하지만 최솟값과 최댓값은 해당 값이 보이지 않더라도 전체 데이터셋에서 도출합니다.

이 예제에서는 데이터의 마지막 행인 C 행만 게이지에 표시되고 최솟값과 최댓값은 1과 15입니다. 값 1은 마지막 행에 있으므로 표시되지만 15는 표시되지 않습니다.

테이블 셀마다 게이지를 하나씩 표시하려면 **Value options**에서 **Show** 설정을 **Calculate**에서 **All values**로 변경합니다. 각 게이지 레이블은 텍스트 열과 각 값의 열 이름을 연결한 것입니다.

[그림: 여러 행과 열의 숫자 값이 있고 모든 값을 표시하는 게이지 시각화](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-multi-rows-values-show-all-v13.0.png)

### 예제 - 최솟값과 최댓값 제어하기

데이터셋에 직접 정의하여 최솟값과 최댓값을 제어할 수 있습니다.
이는 필드 옵션에서 직접 설정하는 방법의 대안입니다.

| value | max | min |
| ----- | --- | --- |
| 5     | 10  | 2   |

[그림: 최댓값과 최솟값을 정의하는 숫자 값이 있는 게이지 시각화](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-gauge-defined-min-max-v13.0.png)

이 예제에서 min과 max 필드를 숨기려면 **Value options > Fields**에서 "value" 필드를 선택합니다.

[그림: 최댓값과 최솟값을 정의하지만 숨긴 숫자 값이 있는 게이지 시각화](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-gauge-hidden-min-max-v13.0.png)

최솟값과 최댓값이 표시되지 않아도 시각화는 여전히 해당 값에서 범위를 가져옵니다.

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

### Value options

시각화가 값을 표시하는 방식을 조정하려면 다음 옵션을 사용합니다.

| 옵션 | 설명 |
| ------ | ----------- |
| Show | Grafana가 데이터를 표시하는 방식을 설정합니다. 다음 중에서 선택합니다.<ul><li>**Calculate** - 모든 행을 기반으로 계산된 값을 표시합니다.</li><li>**All values** - 행마다 별도의 값을 표시합니다. 이 옵션을 선택하면 표시할 행 수도 제한할 수 있습니다.</li></ul> |
| Calculation | **Show** 옵션으로 **Calculate**를 선택한 경우 Grafana가 여러 필드를 단일 값으로 축소하는 데 사용할 리듀서 함수를 선택합니다. 사용할 수 있는 계산 목록은 [계산 유형](../../query-transform-data/calculation-types/index.md)을 참고하세요. |
| Limit | **Show** 옵션으로 **All values**를 선택한 경우 표시할 최대 행 수를 입력합니다. 기본값은 25이고 최댓값은 5,000입니다. |
| Fields | 패널에 표시할 필드를 선택합니다. |

### Gauge options

게이지가 표시되는 방식을 조정합니다.

| 옵션 | 설명 |
| ------ | ----------- |
| Style | 게이지 모양을 선택합니다.<ul><li>**Circle** - 12시 위치에서 시작하여 원을 따라 시계 방향으로 채웁니다.</li><li>**Arc** - 호를 따라 왼쪽에서 오른쪽으로 채웁니다.</li></ul> |
| Orientation | 쌓는 방향을 선택합니다.<ul><li>**Auto** - 게이지가 행과 열로 표시됩니다.</li><li>**Horizontal** - 게이지가 위에서 아래로 표시됩니다.</li><li>**Vertical** - 게이지가 왼쪽에서 오른쪽으로 표시됩니다.</li></ul> |
| Gauge size | 게이지 크기 모드를 선택합니다.<ul><li>**Auto** - Grafana가 가장 적합한 게이지 크기를 결정합니다.</li><li>**Manual** - 게이지 크기를 직접 설정합니다.</li></ul>이 옵션은 **Orientation**이 **Horizontal** 또는 **Vertical**로 설정된 경우에만 적용됩니다. |
| Min width | 세로 방향 게이지의 최소 너비를 설정합니다. 최소 너비를 설정하면 데이터가 많을 때 x축 스크롤 막대가 자동으로 표시됩니다. 이 옵션은 **Gauge orientation**이 **Vertical**이고 **Gauge size**가 **Manual**로 설정된 경우에만 적용됩니다. |
| Min height | 가로 방향 게이지의 최소 높이를 설정합니다. 최소 높이를 설정하면 데이터가 많을 때 y축 스크롤 막대가 자동으로 표시됩니다. 이 옵션은 **Gauge orientation**이 **Horizontal**이고 **Gauge size**가 **Manual**로 설정된 경우에만 적용됩니다. |
| Bar width factor | 전체 게이지 영역을 기준으로 게이지 막대의 너비를 제어하는 0.1에서 1 사이의 계수를 설정합니다. |
| Segments | 게이지를 같은 크기의 세그먼트로 나누려면 1에서 100 사이의 값을 입력합니다. 게이지의 현재 값이 세그먼트 안에 있더라도 세그먼트는 항상 완전히 채워집니다. |
| Bar style | 게이지 막대의 모양을 선택합니다. **Flat** 또는 **Rounded** 중에서 선택합니다. **Segments**가 `1`로 설정된 경우에만 적용됩니다. 참고: 세그먼트로 나뉜 모든 게이지는 평평합니다. |
| Segment spacing | 각 세그먼트 사이 간격의 크기를 제어하는 계수를 설정하려면 0에서 1 사이의 값을 입력합니다. 이 옵션은 **Segments** 값이 `1`보다 큰 경우에만 적용됩니다. |
| Text mode | 게이지에 렌더링할 텍스트를 선택합니다.<ul><li>**Auto** - Grafana가 표시할 텍스트를 결정합니다.</li><li>**Value and name** - 값과 시리즈 이름을 모두 렌더링합니다.</li><li>**Value** - 값만 렌더링합니다.</li><li>**Name** - 시리즈 이름만 렌더링합니다.</li><li>**None** - 레이블 없이 게이지를 렌더링합니다.</li></ul> |
| [Neutral value](#neutral-value) | 모든 게이지를 채우기 시작할 시작 값을 설정합니다. |
| [Show sparkline](#show-sparkline) | 스위치를 켜면 게이지의 시리즈 데이터가 포함된 스파크라인을 렌더링합니다. 이 옵션은 기본적으로 켜져 있습니다. |
| [Show thresholds](#show-threshold-markers) | 안쪽 게이지 값 띠의 바깥에 임계값 띠를 표시할지 여부를 제어합니다. |
| Show labels | 게이지 바깥에 임계값과 중립 레이블을 표시할지 여부를 제어합니다. |
| Endpoint marker | 현재 값의 끝점을 표시하는 방법을 선택합니다. **Point**, **Glow**, **None** 중에서 선택합니다. **Glow**는 어두운 모드에서만 사용할 수 있습니다. 이 옵션은 **Bar style**이 **Rounded**인 경우에만 적용됩니다. |
| Effects | 게이지에 적용할 수 있는 다른 스타일 선택 사항은 다음과 같습니다. <ul><li>**Gradient** - 값에 따라 게이지 색이 달라지는 색 구성표에서 색 전환을 그라데이션으로 표현합니다. 이 효과는 기본적으로 켜져 있습니다.</li><li>**Bar glow** - 게이지 막대 바깥에 빛나는 그림자를 추가합니다.</li><li>**Center glow** - 현재 게이지 값을 나타내는 색이 게이지 중앙에 보입니다.</li></ul> |

#### Neutral value

기본적으로 게이지의 시작 값은 0이 아니라 최솟값입니다.
시작 값이 최솟값이 아니기를 원하면 모든 게이지를 채우기 시작할 시작 값을 변경할 수 있습니다.
이 옵션은 데이터 값의 범위에 음수가 포함된 경우에 특히 유용합니다.
비워 두면 Grafana는 설정된 최솟값을 사용합니다.

예를 들어 여러 배터리의 저장량을 표시하려고 하고 전력 범위가 -2.5kW(방전)에서 2.5kW라고 가정합니다.
최솟값을 게이지의 시작점으로 사용하면 시각화는 다음과 같습니다.

[그림: 최솟값을 중립으로 사용하는 게이지](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-gauge-neutral-min-v13.0.png)

중립 값으로 `0`을 입력하면 시각화는 다음과 같으며 이해하기 더 쉽습니다.

[그림: 0을 중립으로 사용하는 게이지](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-gauge-neutral-0-v13.0.png)

#### Show sparkline

계산된 게이지 값과 함께 값 목록을 시계열로 시각화하려면 **Show sparkline** 스위치를 켭니다.
각 게이지는 원이나 호 안에 스파크라인을 표시합니다.

[그림: 스파크라인이 있는 게이지](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-gauge-w-sparkline-v12.4.png)

#### Show thresholds {#show-threshold-markers}

안쪽 게이지 값 띠의 바깥에 임계값 띠를 표시할지 여부를 제어합니다.

[그림: 여러 행과 열의 숫자 값이 있고 모든 값과 0-6-11로 정의된 임계값을 표시하는 게이지 시각화](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-gauge-w-thresholds-v13.0.png)

### Text size options {#text-size}

게이지 텍스트의 크기를 조정합니다.

- **Title** - 게이지 제목 크기의 숫자 값을 입력합니다.
- **Value** - 게이지 값 크기의 숫자 값을 입력합니다.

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

데이터 링크를 사용하면 원본 패널의 맥락을 유지하면서 다른 패널, 대시보드, 외부 리소스로 연결할 수 있습니다.
시리즈 이름이나 커서 아래의 값까지 포함하는 링크를 만들 수 있습니다.
더 알아보려면 [데이터 링크와 액션 설정하기](../../configure-data-links/index.md)를 참고하세요.

!!! note

    이 시각화에서는 액션이 지원되지 않습니다.

데이터 링크마다 다음 옵션을 설정합니다.

- **Title**
- **URL**
- **Open in new tab**

이 시각화의 데이터 링크에는 **One click** 스위치가 없지만, 설정된 데이터 링크가 하나뿐이면 해당 데이터 링크는 한 번 클릭 기능을 가집니다.
여러 데이터 링크가 설정되어 있으면 시각화를 클릭할 때 모든 데이터 링크를 표시하는 메뉴가 열립니다.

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
