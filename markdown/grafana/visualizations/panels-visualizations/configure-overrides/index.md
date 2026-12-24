<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/configure-overrides/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 필드 재정의 설정하기

재정의를 사용하면 특정 필드나 시리즈의 시각화 설정을 맞춤 설정할 수 있습니다. 재정의 규칙을 추가하면 특정 필드 집합을 대상으로 하며 해당 필드가 표시되는 방식에 대한 여러 옵션을 정의할 수 있습니다.

예를 들어 **Fields with name matching regex** 매처를 사용하여 재정의를 추가한 다음 재정의 규칙에 **Standard options > Unit** 설정을 추가하면 "bytes" 텍스트가 포함된 모든 필드의 기본 측정 단위를 재정의할 수 있습니다.

[그림: 단위 재정의가 있는 필드](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-unit-override-v10.3.png)

재정의를 설정하면 패널 편집기 창의 **All**과 **Overrides** 탭 모두에 나타납니다.

[그림: 패널 편집기 창의 All 및 Overrides 탭](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-all-overrides-tabs-v11.png)

## 지원되는 시각화

다음 시각화에 필드 재정의를 설정할 수 있습니다.

- [막대 차트](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/bar-chart/)
- [막대 게이지](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/bar-gauge/)
- [캔들스틱](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/candlestick/)
- [캔버스](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/canvas/)
- [게이지](../visualizations/gauge/index.md)
- [지오맵](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/geomap/)
- [히트맵](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/heatmap/)
- [히스토그램](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/histogram/)
- [원형 차트](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/pie-chart/)
- [통계](../visualizations/stat/index.md)
- [상태 타임라인](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/state-timeline/)
- [상태 이력](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/status-history/)
- [테이블](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/table/)
- [시계열](../visualizations/time-series/index.md)
- [추세](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/trend/)
- [XY 차트](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/xy-chart/)

## 재정의 규칙

다음 절에서 설명하는 다섯 가지 유형의 재정의 규칙 중에서 선택할 수 있습니다.

### Fields with name

사용할 수 있는 모든 필드의 목록에서 필드를 선택합니다. 이 유형의 규칙에 추가한 프로퍼티는 이 단일 필드에만 적용됩니다.

### Fields with name matching regex

정규 표현식으로 재정의할 필드를 지정합니다. 이 유형의 규칙에 추가한 프로퍼티는 필드 이름이 정규 표현식과 일치하는 모든 필드에 적용됩니다. 이 재정의는 필드의 이름을 바꾸지 않습니다. 이름을 바꾸려면 [Rename by regex 변환](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/query-transform-data/transform-data/#rename-by-regex)을 사용하세요.

### Fields with type

문자열, 숫자, 시간 같은 유형으로 필드를 선택합니다. 이 유형의 규칙에 추가한 프로퍼티는 선택한 유형과 일치하는 모든 필드에 적용됩니다.

### Fields returned by query

A, B, C처럼 특정 쿼리가 반환한 모든 필드를 선택합니다. 이 유형의 규칙에 추가한 프로퍼티는 선택한 쿼리가 반환한 모든 필드에 적용됩니다.

### Fields with values

**Min**, **Max**, **Count**, **Total**처럼 정의한 리듀서 조건이 반환한 모든 필드를 선택합니다. 이 유형의 규칙에 추가한 프로퍼티는 선택한 조건이 반환한 모든 필드에 적용됩니다.

## 예제

다음 예제는 재정의 규칙을 사용하여 시각화에서 필드 표시를 변경하는 방법을 보여 줍니다.

### 예제 1: 온도 형식 지정하기

다음 결과 집합은 시간과 온도라는 두 필드로 구성된 데이터 프레임입니다.

|        time         | temperature |
| :-----------------: | :---------: |
| 2020-01-02 03:04:00 |    45.0     |
| 2020-01-02 03:05:00 |    47.0     |
| 2020-01-02 03:06:00 |    48.0     |

이 구조의 각 필드(열)에 필드 옵션을 적용하여 값이 표시되는 방식을 변경할 수 있습니다. 예를 들어 다음 재정의 규칙을 설정할 수 있습니다.

- 규칙: **Fields with type**
- 필드: temperature
- 재정의 프로퍼티: **Standard options > Unit**
    - 선택: **Temperature > Celsius**

결과는 다음 표와 같습니다.

|        time         | temperature |
| :-----------------: | :---------: |
| 2020-01-02 03:04:00 |   45.0 °C   |
| 2020-01-02 03:05:00 |   47.0 °C   |
| 2020-01-02 03:06:00 |   48.0 °C   |

또한 소수 자릿수는 필요하지 않으므로 **Standard options > Decimals** 설정을 **auto**에서 `0`으로 변경하는 재정의 프로퍼티를 추가하여 제거할 수 있습니다. 결과는 다음 표와 같습니다.

|        time         | temperature |
| :-----------------: | :---------: |
| 2020-01-02 03:04:00 |    45 °C    |
| 2020-01-02 03:05:00 |    47 °C    |
| 2020-01-02 03:06:00 |    48 °C    |

### 예제 2: 온도와 습도 형식 지정하기

다음 결과 집합은 시간, 최고 온도, 최저 온도, 습도라는 네 필드로 구성된 데이터 프레임입니다.

| time                | high temp | low temp | humidity |
| ------------------- | --------- | -------- | -------- |
| 2020-01-02 03:04:00 | 45.0      | 30.0     | 67       |
| 2020-01-02 03:05:00 | 47.0      | 34.0     | 68       |
| 2020-01-02 03:06:00 | 48.0      | 31.0     | 68       |

다음 재정의 규칙과 프로퍼티를 사용하여 **Celsius** 단위 옵션을 추가하고 소수 자릿수를 제거합니다.

- 규칙: **Fields with type**
- 필드: temperature
- 재정의 프로퍼티: **Standard options > Unit**
    - 선택: **Temperature > Celsius**
- 재정의 프로퍼티: **Standard options > Decimals**
    -설정을 **auto**에서 `0`으로 변경

결과는 다음 표와 같습니다.

| time                | high temp | low temp | humidity |
| ------------------- | --------- | -------- | -------- |
| 2020-01-02 03:04:00 | 45 °C     | 30 °C    | 67 °C    |
| 2020-01-02 03:05:00 | 47 °C     | 34 °C    | 68 °C    |
| 2020-01-02 03:06:00 | 48 °C     | 31 °C    | 68 °C    |

온도 필드는 올바르게 표시되지만 습도의 단위가 잘못되었습니다. 습도 필드에 **Misc > Percent (0-100)** 재정의를 적용하여 수정할 수 있습니다. 결과는 다음 표와 같습니다.

| time                | high temp | low temp | humidity |
| ------------------- | --------- | -------- | -------- |
| 2020-01-02 03:04:00 | 45 °C     | 30 °C    | 67%      |
| 2020-01-02 03:05:00 | 47 °C     | 34 °C    | 68%      |
| 2020-01-02 03:06:00 | 48 °C     | 31 °C    | 68%      |

## 필드 재정의 추가하기

필드 재정의를 추가하려면 다음 단계를 따르세요.

1. 데이터 링크를 추가하려는 패널로 이동합니다.
1. 패널의 아무 부분에나 커서를 올려 오른쪽 위 모서리에 메뉴 아이콘을 표시합니다.
1. 메뉴 아이콘을 클릭하고 **Edit**를 선택하여 패널 편집기를 엽니다.
1. 패널 편집기 창 아래쪽에서 **Add field override**를 클릭합니다.
1. 재정의를 적용할 필드를 선택합니다.
    - **Fields with name**
    - **Fields with name matching regex**
    - **Fields with type**
    - **Fields returned by query**
    - **Fields with values**
1. **Add override property**를 클릭합니다.
1. 적용하려는 필드 옵션을 선택합니다.
1. **Add override property**를 클릭하여 이 필드에 재정의를 계속 추가합니다.
1. 필요한 만큼 재정의를 추가합니다.
1. 마치면 오른쪽 위 모서리의 **Save**를 클릭합니다.
1. 변경 사항에 대한 설명을 선택적으로 입력하고 **Save**를 클릭합니다.
1. **Back**을 클릭합니다.
1. 대시보드 모드 드롭다운 목록에서 **Viewing**을 선택합니다.

## 필드 재정의 편집하기

필드 재정의를 편집하려면 다음 단계를 따르세요.

1. 데이터 링크를 추가하려는 패널로 이동합니다.
1. 패널의 아무 부분에나 커서를 올려 오른쪽 위 모서리에 메뉴 아이콘을 표시합니다.
1. 메뉴 아이콘을 클릭하고 **Edit**를 선택하여 패널 편집기를 엽니다.
1. 패널 편집기 창에서 **Overrides** 탭을 클릭합니다.
1. 변경하려는 재정의를 찾습니다.
1. 다음 작업 중 하나를 수행합니다.
    - 기존 재정의의 설정이나 필드 선택 매개변수를 편집합니다.
    - 프로퍼티 옆의 **X**를 클릭하여 기존 재정의 프로퍼티를 삭제합니다.
    - 오른쪽 위 모서리의 휴지통 아이콘을 클릭하여 재정의를 완전히 삭제합니다.
1. 오른쪽 위 모서리의 **Save**를 클릭합니다.
1. 변경 사항에 대한 설명을 선택적으로 입력하고 **Save**를 클릭합니다.
1. **Back**을 클릭합니다.
1. 대시보드 모드 드롭다운 목록에서 **Viewing**을 선택합니다.

변경 사항은 즉시 적용됩니다.
