<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/configure-value-mappings/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 값 매핑 설정하기

필드 재정의 외에도 값 매핑은 시각화에서 데이터가 나타나는 방식을 변경하는 데 사용할 수 있는 기법입니다.

예를 들어 다음 이미지에 적용된 매핑은 시각화가 실제 온도 값 대신 온도 범위에 대해 `Cold`, `Good`, `Hot` 텍스트를 파란색, 녹색, 빨간색으로 표시하게 합니다. 이런 식으로 값 매핑을 사용하면 데이터를 더 빠르고 쉽게 이해하고 해석할 수 있습니다.

[그림: 게이지 시각화에 적용된 값 매핑](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-value-mappings-v10.4.png)

값 매핑은 색이나 표시되는 소수 자릿수처럼 패널 편집기의 **Standard options** 섹션에서 설정한 단위 형식을 우회합니다. 패널에 값 매핑이 있으면 Grafana는 편집기 패널의 **Value mappings** 섹션에 요약을 표시합니다.

## 지원되는 시각화

다음 시각화에 값 매핑을 설정할 수 있습니다.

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

## 값 매핑 유형

Grafana는 다음 값 매핑 유형을 지원합니다.

### Value

**Value** 매핑은 특정 값을 텍스트와 색에 매핑합니다. 예를 들어 값 `10`의 모든 인스턴스가 숫자 대신 **Perfection!**으로 나타나도록 매핑을 설정할 수 있습니다. 단일 값의 형식을 지정하려면 **Value** 매핑을 사용합니다.
[그림: Perfection! 텍스트에 매핑된 값 10](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-map-value-v10.4.png)

### Range

**Range** 매핑은 숫자 범위를 텍스트와 색에 매핑합니다. 예를 들어 값이 특정 범위 안에 있으면 숫자 대신 **Low** 또는 **High**를 표시하도록 범위 값 매핑을 설정할 수 있습니다. 여러 연속 값의 형식을 지정하려면 **Range** 매핑을 사용합니다.
[그림: 노란색과 빨간색의 Low 및 High 텍스트에 매핑된 숫자 범위](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-map-range-v10.4.png)

### Regex

**Regex** 매핑은 정규 표현식을 텍스트와 색에 매핑합니다. 예를 들어 값이 `www.example.com`이면 Grafana가 **www**를 표시하고 도메인을 잘라 내도록 정규 표현식 값 매핑을 설정할 수 있습니다. 정규 표현식 값의 텍스트와 색 형식을 지정하려면 **Regex** 매핑을 사용합니다.
[그림: 전체 URL을 wwww 텍스트로 잘라 내는 데 사용된 정규 표현식](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-map-regex-v10.4.png)

!!! note

    문자 `.`는 기본적으로 줄 바꿈 문자 `\n` 및 `\r`과 일치하지 않습니다.
    데이터에 여러 줄 문자열이 포함되어 있으면 줄 바꿈을 포함한 모든 문자와 일치하도록 `.` 대신 `[\s\S]`를 사용합니다.
    더 자세한 내용은 [여러 줄 정규 표현식 예제](#multiline-regular-expression-example)를 참고하세요.

### Special

**Special** 매핑은 `Null`, `NaN`(숫자가 아님) 같은 특수 값과 `true`, `false` 같은 부울 값을 텍스트와 색에 매핑합니다. 예를 들어 `null` 값이 **N/A**로 나타나도록 특수 값 매핑을 설정할 수 있습니다. 흔하지 않은 값, 부울 값, 빈 값의 형식을 지정하려면 **Special** 매핑을 사용합니다.
[그림: N/A 텍스트에 매핑된 null 값](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-map-special-v10.4.png)

## 예제

값 매핑에 대해 더 알아보려면 다음 예제를 참고하세요.

### 시계열 예제

다음 이미지는 값 매핑이 있는 시계열 시각화를 보여 줍니다. 값 매핑 색은 이 시각화에 적용되지 않지만 표시 텍스트는 축에 표시됩니다.

[그림: 값 매핑 시계열 예제](https://grafana.com/static/img/docs/value-mappings/value-mappings-summary-example-8-0.png)

### 통계 예제

다음 이미지는 값 매핑과 텍스트 색이 적용된 통계 시각화를 보여 줍니다. 값을 방해하지 않도록 스파크라인을 숨길 수 있습니다.

[그림: 값 매핑 통계 예제](https://grafana.com/static/img/docs/value-mappings/value-mappings-stat-example-8-0.png)

### 막대 게이지 예제

다음 이미지는 값 매핑이 있는 막대 게이지 시각화를 보여 줍니다. 값 매핑 색은 텍스트에 적용되지만 게이지에는 적용되지 않습니다.

[그림: 값 매핑 막대 게이지 예제](https://grafana.com/static/img/docs/value-mappings/value-mappings-bar-gauge-example-8-0.png)

### 테이블 예제

다음 이미지는 값 매핑이 있는 테이블 시각화를 보여 줍니다. 테이블에 값 매핑 색을 표시하려면 셀 표시 모드를 **Color text** 또는 **Color background**로 설정합니다.

[그림: 값 매핑 테이블 예제](https://grafana.com/static/img/docs/value-mappings/value-mappings-table-example-8-0.png)

### 여러 줄 정규 표현식 예제

데이터 소스가 `\r\n` 줄 바꿈이 포함된 Windows 이벤트 로그 항목 같은 여러 줄 문자열을 반환하면 `.`를 사용하는 정규 표현식 패턴은 이러한 줄 바꿈을 넘어 일치하지 않습니다. 줄 바꿈을 포함한 모든 문자와 일치시키려면 `[\s\S]`를 사용하세요.

| 패턴 | 일치 대상 |
| --------- | ------------------------------ |
| `.*` | 한 줄 텍스트만 |
| `[\s\S]*` | 한 줄 및 여러 줄 텍스트 |

예를 들어 `ERROR`로 시작하는 모든 여러 줄 로그 항목을 표시 텍스트 **Error**에 매핑하려는 경우, `ERROR.*`를 사용하면 첫 번째 줄 바꿈까지의 텍스트만 일치하므로 전체 항목을 매핑하지 못합니다.

대신 다음 패턴을 사용해야 합니다.

```text
ERROR[\s\S]*
```

## 값 매핑 추가하기

1. 업데이트하려는 패널로 이동합니다.
1. 작업하려는 패널의 아무 부분에나 커서를 올려 오른쪽 위 모서리에 메뉴를 표시합니다.
1. 메뉴를 클릭하고 **Edit**를 선택합니다.
1. **Value mappings** 섹션으로 스크롤하여 펼칩니다.
1. **Add value mappings**를 클릭합니다.
1. **Add a new mapping**을 클릭한 다음 아래 항목 중 하나를 선택합니다.
    - **Value** - 일치시킬 단일 값을 입력합니다.
    - **Range** - 일치시킬 범위의 시작 값과 끝 값을 입력합니다.
    - **Regex** - 일치시킬 정규 표현식 패턴을 입력합니다.
    - **Special** - 일치시킬 특수 값을 선택합니다.

1. (선택 사항) 표시 텍스트를 입력합니다.
1. (선택 사항) 색을 설정합니다.
1. (선택 사항) 아이콘을 설정합니다(캔버스 시각화만 해당).
1. **Update**를 클릭하여 값 매핑을 저장합니다.

매핑을 추가하면 **Add value mappings** 버튼이 **Edit value mappings** 버튼으로 바뀝니다. 편집 버튼을 클릭하여 매핑을 추가하거나 업데이트합니다.

1. **Save dashboard**를 클릭합니다.
1. **Back**을 클릭합니다.
1. 대시보드 모드 드롭다운 목록에서 **Viewing**을 선택합니다.
