<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/pie-chart/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 파이 차트

파이 차트는 데이터를 전체에 비례하는 원의 조각으로 표시하여 잘린 파이처럼 보이게 하는 그래프입니다. 각 조각은 값이나 측정값에 해당합니다.

[그림: 파이 차트 시각화](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-pie-chart-v11.4.png)

파이 차트 시각화는 합하면 전체가 되는 데이터가 있고, 각 값의 비율을 다른 조각이나 파이 전체와 비교하여 보여 주려는 경우에 적합합니다.

다음을 비교해야 하는 경우 파이 차트를 사용할 수 있습니다.

- 시장의 브라우저 점유율 분포
- 범주별 인시던트 원인
- 네트워크 트래픽 소스
- 사용자 인구 통계

## 파이 차트 시각화 설정하기

다음 동영상은 파이 차트 시각화를 만드는 단계와 일반적인 맞춤 설정을 안내하며 초보자에게 매우 유용합니다.

[동영상](https://www.youtube.com/watch?v=A_lDhM9w4_g)

[Grafana Play: Grafana 막대 차트와 파이 차트](https://play.grafana.org/d/ktMs4D6Mk/)

## 지원되는 데이터 형식

파이 차트는 쿼리한 데이터셋, 필드, 레코드의 수와 관계없이 파이를 하나만 표시한다는 점에서 다른 시각화와 다릅니다.

파이 차트 시각화를 만들려면 행이나 열 또는 둘 다에 숫자 값 집합이 포함된 데이터셋이 필요합니다.

### 예제 - 한 행

파이 차트 시각화에 데이터를 제공하는 가장 쉬운 방법은 다음 예제처럼 파이에 넣을 필드(또는 열)가 포함된 단일 레코드(또는 행)가 있는 데이터셋을 사용하는 것입니다. 파이 차트 시각화의 기본 설정은 각 열을 파이 조각으로 자동으로 표시합니다.

| Value1 | Value2 | Value3 | Optional |
| ------ | ------ | ------ | -------- |
| 5 | 3 | 2 | Sums10 |

[그림: 단일 행에 여러 값이 있는 파이 차트 시각화](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-grafana-12.1-pie-example1.png)

### 예제 - 여러 행

여러 행에 있는 숫자 데이터를 사용해야 하는 경우, 시각화 [Value options](#value-options)의 기본 **Show** 매개변수는 **Calculate**로 설정되어 있으며 마지막 행의 데이터를 사용합니다.

| Value | Label |
| ----- | ------ |
| 5 | Value1 |
| 3 | Value2 |
| 2 | Value3 |

[그림: 여러 행의 값 중 마지막 값을 표시하는 파이 차트 시각화](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-grafana-12.1-pie-example2.png)

기본적으로 시각화는 열이나 시리즈마다 단일 값을 [계산](#value-options)하고 데이터의 마지막 행만 표시하도록 설정되어 있습니다.

여러 행의 값을 표시하려면 [Value options](#value-options)의 **Show** 설정을 **Calculate**에서 **All values**로 변경합니다.

[그림: 여러 행의 모든 값을 표시하는 파이 차트 시각화](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-grafana-12.1-pie-example3.png)

### 예제 - 여러 행과 열

데이터셋에 숫자 데이터가 있는 행과 열이 여러 개이면 기본적으로 마지막 행의 값만 합산됩니다.

| Value1 | Value2 | Value3 | Optional |
| ------ | ------ | ------ | -------- |
| 5 | 3 | 2 | Sums10 |
| 10 | 6 | 4 | Sums20 |
| 20 | 8 | 2 | Sums30 |

[그림: 여러 행과 열 중 마지막 행을 표시하는 파이 차트 시각화](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-grafana-12.1-pie-example4.png)

모든 셀을 표시하려면 [Value options](#value-options)의 **Show** 설정을 **Calculate**에서 **All values**로 변경합니다. 이렇게 하면 모든 텍스트 필드(있는 경우)를 열 이름과 연결하여 요소의 레이블도 지정합니다.

[그림: 여러 행과 열의 모든 값을 표시하는 파이 차트 시각화](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-grafana-12.1-pie-example5.png)

특정 필드(또는 열)의 값만 표시하려면 [Value options](#value-options)의 **Show** 설정을 **All values**로 설정한 다음 **Fields** 옵션을 표시에서 합산하려는 열로 설정합니다. 값 레이블도 앞에서 설명한 대로 연결됩니다.

[그림: 여러 행과 열 중 한 열의 값을 표시하는 파이 차트 시각화](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-grafana-12.1-pie-example6.png)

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

시각화의 값을 조정하려면 다음 옵션을 사용합니다.

| 옵션 | 설명 |
| ------ | ----------- |
| Show | 표시할 정보의 양을 설정합니다. 다음 중에서 선택합니다.<ul><li>**Calculate** - 각 값을 시리즈당 단일 값으로 축소합니다.</li><li>**All values** - 단일 시리즈의 모든 값을 표시합니다.</li></ul> |
| Calculation | **Show** 옵션으로 **Calculate**를 선택한 경우 각 시리즈를 축소할 계산을 선택합니다. 사용할 수 있는 계산에 대한 내용은 [계산 유형](../../query-transform-data/calculation-types/index.md)을 참고하세요. |
| Limit | **Show** 옵션으로 **All values**를 선택한 경우 표시되는 값의 수를 제한할 값을 입력합니다. |
| Fields | 시각화에 표시할 필드를 하나 이상 선택합니다. 각 필드 이름을 목록에서 선택하거나 다음 옵션 중 하나를 선택할 수 있습니다.<ul><li>**Numeric Fields** - 숫자 값이 있는 모든 필드입니다.</li><li>**All Fields** - 변환으로 제거되지 않은 모든 필드입니다.</li></ul> |

### Pie chart options

시각화의 모양을 조정하려면 다음 옵션을 사용합니다.

#### Pie chart type

파이 차트 표시 스타일을 선택합니다. **Pie** 또는 **Donut** 중에서 선택합니다.

[그림: 파이 차트 유형](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-pie-chart-types.png)

#### Slice sorting

기본적으로 파이 차트는 조각의 크기가 원을 따라 시계 방향으로 작아지도록 정렬됩니다.
다음 옵션으로 조각의 정렬과 그에 따른 범례의 정렬을 설정할 수 있습니다.

- **Descending** - 조각의 크기가 시계 방향으로 작아집니다(기본값).
- **Ascending** - 조각의 크기가 시계 방향으로 커집니다.
- **None** - 정렬을 적용하지 않습니다. 데이터의 원래 순서가 유지됩니다.

#### Labels

파이 차트에 표시할 레이블을 선택합니다. 둘 이상 선택할 수 있습니다.

- **Name** - 시리즈 또는 필드 이름입니다.
- **Percent** - 전체에 대한 백분율입니다.
- **Value** - 원시 숫자 값입니다.

레이블은 차트 본문 위에 흰색으로 표시됩니다. 레이블이 더 잘 보이도록 더 어두운 차트 색을 선택해야 할 수도 있습니다. 긴 이름이나 숫자는 잘릴 수 있습니다.

다음 예제는 **Name**과 **Percent** 레이블이 표시된 파이 차트를 보여 줍니다.

[그림: 파이 차트 레이블](https://grafana.com/static/img/docs/pie-chart-panel/pie-chart-labels-7-5.png)

### Tooltip options

Tooltip options는 시각화의 데이터 포인트 위에 커서를 올렸을 때 나타나는 정보 오버레이를 제어합니다.

| 옵션 | 설명 |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Tooltip mode](#tooltip-mode) | 시각화 위에 커서를 올리면 Grafana가 툴팁을 표시할 수 있습니다. 툴팁의 동작 방식을 선택합니다. |
| [Values sort order](#values-sort-order) | 이 옵션은 툴팁에 값이 나열되는 순서를 제어합니다. |
| Hide zeros | **Tooltip mode**를 **All**로 설정하면 **Hide zeros** 옵션이 표시됩니다. 이 옵션은 값이 `0`인 시리즈를 툴팁의 목록에 표시할지 여부를 제어합니다. |
| Max width | 툴팁 상자의 최대 너비를 설정합니다. |
| Max height | 툴팁 상자의 최대 높이를 설정합니다. 기본값은 600픽셀입니다. |

#### Tooltip mode

시각화 위에 커서를 올리면 Grafana가 툴팁을 표시할 수 있습니다. 툴팁의 동작 방식을 선택합니다.

- **Single** - 호버 툴팁에 시각화에서 마우스를 올려놓은 단일 시리즈만 표시됩니다.
- **All** - 호버 툴팁에 시각화의 모든 시리즈가 표시됩니다. Grafana는 툴팁의 시리즈 목록에서 마우스를 올려놓은 시리즈를 굵게 강조 표시합니다.
- **Hidden** - 시각화와 상호작용할 때 툴팁을 표시하지 않습니다.

개별 시리즈를 툴팁에서 숨기려면 재정의를 사용합니다.

#### Values sort order

**Tooltip mode**를 **All**로 설정하면 **Values sort order** 옵션이 표시됩니다. 이 옵션은 툴팁에 값이 나열되는 순서를 제어합니다. 다음 중에서 선택합니다.

- **None** - Grafana가 툴팁에 표시되는 값을 자동으로 정렬합니다.
- **Ascending** - 툴팁의 값이 가장 작은 값부터 가장 큰 값 순으로 나열됩니다.
- **Descending** - 툴팁의 값이 가장 큰 값부터 가장 작은 값 순으로 나열됩니다.

### Legend options

시각화에 범례가 표시되는 방식을 정의하려면 다음 설정을 사용합니다. 범례에 대한 자세한 내용은 [범례 설정하기](../../configure-legend/index.md)를 참고하세요.

| 옵션 | 설명 |
| ------ | ----------- |
| Visibility | 스위치를 토글하여 범례를 켜거나 끕니다. |
| Mode | 시각화에 범례가 표시되는 방식을 정의하려면 이 설정을 사용합니다. 다음 중에서 선택합니다.<ul><li>**List** - 범례를 목록으로 표시합니다. 범례의 기본 표시 모드입니다.</li><li>**Table** - 범례를 테이블로 표시합니다.</li></ul> |
| Placement | 범례를 표시할 위치를 선택합니다. **Bottom** 또는 **Right**를 선택합니다. |
| Width | 범례가 시각화의 오른쪽에 배치되었을 때의 너비를 제어합니다. 이 옵션은 범례 배치를 **Right**로 설정한 경우에만 표시됩니다. |
| Legend values | 범례에 표시할 값을 선택합니다. 둘 이상 선택할 수 있습니다.<ul><li>**Percent** - 전체에 대한 백분율입니다.</li><li>**Value** - 원시 숫자 값입니다.</li></ul> |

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
