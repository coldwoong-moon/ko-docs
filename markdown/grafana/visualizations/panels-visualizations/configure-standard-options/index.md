<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/configure-standard-options/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 표준 옵션 설정하기

패널 편집기 창의 **Standard options**를 사용하면 시각화에서 필드 데이터가 표시되는 방식을 변경할 수 있습니다. 적용하는 옵션은 데이터를 변경하지 않고 Grafana가 데이터를 *표시하는* 방식만 변경합니다.

표준 옵션을 설정하면 변경 사항이 모든 필드나 시리즈에 적용됩니다. 예를 들어 **Unit** 옵션을 **Percentage**로 설정하면 숫자 값이 있는 모든 필드가 백분율로 표시됩니다.

필드 표시를 더 세밀하게 제어하려면 [재정의 설정하기](../configure-overrides/index.md)를 참고하세요.

## 지원되는 시각화

다음 시각화에 표준 옵션을 설정할 수 있습니다.

- [막대 차트](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/bar-chart/)
- [막대 게이지](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/bar-gauge/)
- [캔들스틱](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/candlestick/)
- [캔버스](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/canvas/)
- [게이지](../visualizations/gauge/index.md)
- [지오맵](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/geomap/)
- [히스토그램](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/histogram/)
- [원형 차트](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/pie-chart/)
- [통계](../visualizations/stat/index.md)
- [상태 타임라인](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/state-timeline/)
- [상태 이력](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/status-history/)
- [테이블](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/table/)
- [시계열](../visualizations/time-series/index.md)
- [추세](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/trend/)
- [XY 차트](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/xy-chart/)

## 표준 옵션

이 절에서는 사용할 수 있는 모든 표준 옵션을 설명합니다.

이러한 옵션을 설정하려면 패널 편집기 창에서 **Standard options** 섹션을 펼칩니다. 대부분의 필드 옵션은 편집 중인 필드 옵션 상자 밖을 클릭하거나 Enter를 누를 때까지 시각화에 영향을 주지 않습니다.

!!! note

    나열된 모든 옵션이 표준 옵션이 있는 모든 시각화에 적용되는 것은 아닙니다.

### Unit

이 옵션을 사용하면 필드가 사용할 단위를 선택할 수 있습니다. **Unit** 필드를 클릭한 다음 원하는 단위를 찾을 때까지 하위 항목으로 들어갑니다. 선택한 단위는 시간을 제외한 모든 필드에 적용됩니다.

#### 사용자 지정 단위

**Unit** 드롭다운을 사용하여 사용자 지정 단위, 사용자 지정 접두사나 접미사, 날짜 시간 형식을 지정할 수도 있습니다.

사용자 지정 단위를 설정하려면 사용하려는 단위를 입력한 다음 드롭다운에서 선택합니다. 나열된 마지막 옵션입니다. 예를 들어 "Hearts"라는 단위를 입력하면 드롭다운에 **Custom unit: Hearts** 옵션이 포함됩니다.

특정 구문으로 사용자 지정 단위를 더 자세히 정의할 수 있습니다. 예를 들어 "Gems"라는 사용자 지정 통화 단위를 설정하려면 필드에 `currency:Gems`를 입력합니다. 드롭다운에 **Custom unit: currency:Gems** 옵션이 포함됩니다.

[그림: Unit 드롭다운에 있는 Gems라는 사용자 지정 통화 단위](https://grafana.com/media/docs/grafana/panels-visualizations/custom_unit_currency_v11.0.png)

다음 표는 사용자 지정 단위의 특수 구문 옵션을 나열합니다.

| 사용자 지정 단위 | 설명 |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `suffix:<suffix>` | 값 뒤에 와야 하는 사용자 지정 단위. |
| `prefix:<prefix>` | 값 앞에 와야 하는 사용자 지정 단위. |
| `time:<format>` | `time:YYYY-MM-DD` 같은 사용자 지정 날짜 시간 형식 유형. 형식 구문과 옵션은 [형식](https://momentjs.com/docs/#/displaying/)을 참고하세요. |
| `si:<base scale><unit characters>` | `si: mF` 같은 사용자 지정 SI 단위. 단위와 원본 데이터 배율을 모두 지정할 수 있습니다. 예를 들어 원본 데이터가 밀리 단위로 표현되어 있으면 단위 앞에 `m` SI 배율 문자를 붙입니다. |
| `count:<unit>` | 사용자 지정 개수 단위. |
| `currency:<unit>` | 사용자 지정 통화 단위. |
| `currency:financial:<unit>` | 약어가 없는 전체 형식 통화 단위. 배율 약어(K: 천, M: 백만, B: 십억, T: 조) 대신 전체 숫자 값을 표시합니다. 예를 들어 `currency:financial:$`는 `$501K` 대신 `500,555`를 표시합니다. 기호를 숫자 뒤에 배치하려면 `:suffix`를 추가합니다. `currency:financial:€:suffix`는 `500,555€`를 표시합니다. |

**Unit** 드롭다운에 기본 이모지를 붙여 넣고 사용자 지정 단위로 선택할 수도 있습니다.

[그림: 사용자 지정 단위로 사용한 엄지척 이모지](https://grafana.com/media/docs/grafana/panels-visualizations/custom_unit_thumbsup_v11.0.png)

[그림: 사용자 지정 엄지척 이모지 단위를 사용하는 시계열 시각화](https://grafana.com/media/docs/grafana/panels-visualizations/thumbsup_panel_v11.0.png)

##### 시간 형식 단위

Grafana의 모든 **Date & time** 형식 단위(**Datetime ISO** 또는 **Datetime US** 등)는 입력 값이 Unix epoch(1970년 1월 1일) 이후의 밀리초 단위라고 가정합니다. 데이터 소스가 초 단위 타임스탬프를 제공하면 1970년 1월 1일에 매우 가까운 날짜로 잘못 해석됩니다.

epoch 이후 초 단위인 타임스탬프를 표시하려면 다음 단계에 따라 변환을 사용하여 타임스탬프 값에 1000을 곱합니다.

1. 패널 편집기에서 **Transformations** 탭을 클릭합니다.
1. **Add transformation**을 클릭합니다.
1. **Add field from calculation** 변환을 선택합니다.
1. 다음 옵션을 설정합니다.
    - **Mode** - **Binary operation**
    - **Operation**
        - 타임스탬프 필드를 선택합니다
        - 곱하기를 나타내는 별표(`*`)를 선택합니다
        - **Field or Number** 필드에 1000을 입력합니다
    - 계산된 필드를 보려면 **Replace all fields** 스위치를 켭니다.

#### 단위 배율 제어하기

기본적으로 Grafana는 값의 크기에 따라 단위의 배율을 자동으로 조정합니다. 예를 들어 0.14kW와 3000kW 값이 있으면 Grafana는 이를 각각 140W와 3MW로 표시합니다. 접두사, 접미사 또는 사용자 지정 SI 단위를 설정하는 방식으로 사용자 지정 단위를 사용하여 이 동작을 제어할 수 있습니다.

#### 문자열 단위

때로는 Grafana가 문자열을 지나치게 적극적으로 해석하여 숫자로 표시합니다. 원래 문자열 값을 표시하도록 Grafana를 설정하려면 **Unit** 드롭다운에서 **Misc > String**을 선택합니다.

### Min

백분율 임계값 계산에 사용하는 최솟값을 설정합니다. 최솟값을 자동으로 계산하려면 이 필드를 비워 둡니다.

### Max

백분율 임계값 계산에 사용하는 최댓값을 설정합니다. 최댓값을 자동으로 계산하려면 이 필드를 비워 둡니다.

### Field min/max

기본적으로 계산된 **Min**과 **Max**는 모든 시리즈와 필드의 최솟값과 최댓값을 기준으로 합니다. **Field min/max**를 활성화하면 Grafana는 필드의 최솟값이나 최댓값을 기준으로 각 필드의 최소 또는 최대를 개별적으로 계산합니다.

### Decimals

Grafana가 렌더링된 값에 포함하는 소수 자릿수를 지정합니다. 이 필드를 비워 두면 Grafana는 값에 따라 소수 자릿수를 자동으로 줄입니다. 예를 들어 1.1234는 1.12로, 100.456은 100으로 표시됩니다.

모든 소수 자릿수를 표시하려면 단위를 **String**으로 설정합니다.

### Display name

모든 필드의 표시 제목을 설정합니다. 필드 제목에 [변수](../../dashboards/variables/index.md)를 사용할 수 있습니다.

여러 통계, 필드 또는 시리즈가 표시되면 이 필드가 각 통계의 제목을 제어합니다. `${__field.name}` 같은 표현식을 사용하여 제목에 시리즈 이름이나 필드 이름만 사용할 수 있습니다.

다음 표는 다양한 표현식을 사용하여 생성되는 여러 필드 이름의 예를 보여 줍니다. 이 예에는 이름이 "Temp"이고 레이블이 {"Loc"="PBI", "Sensor"="3"}인 필드가 있습니다.

| 표현식 구문 | 예 | 렌더링 결과 | 설명 |
| ---------------------------- | ----------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `${__field.displayName}` | 구문과 같음 | `Temp {Loc="PBI", Sensor="3"}` | 필드 이름과, 레이블이 있으면 `{}` 안에 레이블을 표시합니다. 응답에 레이블 키가 하나만 있으면 Grafana는 레이블 부분에 감싸는 중괄호 없이 레이블의 값을 표시합니다. |
| `${__field.name}` | 구문과 같음 | `Temp` | 필드의 이름을 (레이블 없이) 표시합니다. |
| `${__field.labels}` | 구문과 같음 | `Loc="PBI", Sensor="3"` | 이름 없이 레이블을 표시합니다. |
| `${__field.labels.X}` | `${__field.labels.Loc}` | `PBI` | 지정한 레이블 키의 값을 표시합니다. |
| `${__field.labels.__values}` | 구문과 같음 | `PBI, 3` | 쉼표로 구분된 레이블의 값을 (레이블 키 없이) 표시합니다. |

특정 필드에 대해 표현식을 렌더링한 후 값이 빈 문자열이면 기본 표시 방법이 적용됩니다.

### Color scheme

**Color scheme** 옵션을 사용하면 전체 시각화에 하나 또는 여러 개의 색을 설정할 수 있습니다.

색 옵션과 시각화에 미치는 영향은 사용 중인 시각화에 따라 다르며 일부 시각화에는 다른 색 옵션이 있습니다.

다음 구성표 중 하나를 선택합니다.

| 색 구성표 | 설명 |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Single color | 단일 색을 지정합니다. |
| Shades of a color | Grafana가 단일 색의 여러 색조를 선택합니다. |
| From thresholds (by value) | 일치하는 [임계값](../configure-thresholds/index.md)에서 색을 가져옵니다. 일부 시각화에서는 필드나 시리즈의 **Last**, **Min** 또는 **Max** 값 중 무엇으로 색을 설정할지도 선택해야 합니다. |
| Classic palette | Grafana가 순서에 따라 각 필드나 시리즈에 색을 자동으로 할당합니다. 쿼리에서 필드의 순서가 변경되면 색도 변경됩니다. 그래프, 원형 차트, 그 밖의 범주형 데이터 시각화에 유용합니다. |
| Classic palette (by series name) | Grafana가 시리즈의 이름에 따라 색을 자동으로 할당합니다. 사용할 수 있는 데이터에 따라 시각화할 시리즈 이름이 변경될 수 있을 때 유용합니다. |
| Multiple continuous colors (by value) | Grafana가 필드나 시리즈의 최소 및 최대에 대한 값의 백분율에 따라 색을 자동으로 할당합니다. 일부 시각화에서는 필드나 시리즈의 **Last**, **Min** 또는 **Max** 값 중 무엇으로 색을 설정할지도 선택해야 합니다. **Green-Yellow-Red**, **Red-Yellow-Green**, **Blue-Yellow-Red**, **Yellow-Red**, **Blue-Purple**, **Yellow-Blue** 중에서 선택합니다. |
| Single continuous color (by value) | Grafana가 필드나 시리즈의 최소 및 최대에 대한 값의 백분율에 따라 한 색의 여러 색조를 자동으로 할당합니다. 일부 시각화에서는 필드나 시리즈의 **Last**, **Min** 또는 **Max** 값 중 무엇으로 색을 설정할지도 선택해야 합니다. **Blues**, **Reds**, **Greens**, **Purples** 중에서 선택합니다. |

범례의 시리즈 색 아이콘을 클릭하여 색 선택기를 열 수도 있습니다. 이 방법으로 색을 설정하면 특정 시리즈에 특정 색을 설정하는 재정의 규칙이 자동으로 만들어집니다.

### No value

필드 값이 비어 있거나 null일 때 Grafana가 표시할 내용을 입력합니다. 기본값은 하이픈(-)입니다.
