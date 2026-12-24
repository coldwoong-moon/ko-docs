<!-- 원문: https://pandas.pydata.org/docs/user_guide/style.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 테이블 시각화

이 섹션에서는 [Styler](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.html) 클래스를 사용한 표 형식 데이터의 시각화를 보여 줍니다. 차트를 사용한 시각화에 관한 정보는 [차트 시각화](visualization.md)를 참고하세요. 이 문서는 Jupyter Notebook으로 작성되었으며 [여기](https://nbviewer.org/github/pandas-dev/pandas/blob/main/doc/source/user_guide/style.ipynb)에서 보거나 다운로드할 수 있습니다.

## Styler 객체와 표시 사용자 지정

스타일링과 출력 표시의 사용자 지정은 DataFrame의 데이터를 처리한 **후에** 수행해야 합니다. DataFrame을 더 변경해도 Styler는 동적으로 갱신되지 **않습니다**. `DataFrame.style` 어트리뷰트는 [Styler](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.html) 객체를 반환하는 프로퍼티입니다. 이 객체에는 `_repr_html_` 메서드가 정의되어 있어 Jupyter Notebook에서 자동으로 렌더링됩니다.

Styler는 큰 데이터에도 사용할 수 있지만 주로 작은 데이터를 위해 설계되었으며, 현재 다음 형식으로 출력할 수 있습니다.

- HTML
- LaTeX
- 문자열(그리고 확장하여 CSV)
- Excel
- (JSON은 현재 사용할 수 없습니다)

이 중 처음 세 가지에는 출력의 서식을 지정하고 사용자 지정하도록 설계된 표시 사용자 지정 메서드가 있습니다. 여기에는 다음이 포함됩니다.

- [.format()](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.format.html)과 [.format_index()](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.format_index.html)를 사용해 값, 인덱스, 열 머리글의 서식 지정하기
- [.relabel_index()](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.relabel_index.html)를 사용해 인덱스나 열 머리글 레이블의 이름 바꾸기
- [.hide()](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.hide.html)를 사용해 특정 열, 인덱스 및/또는 열 머리글, 또는 인덱스 이름 숨기기
- [.concat()](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.concat.html)을 사용해 비슷한 DataFrame 이어 붙이기

## 표시 서식 지정하기

### 값의 서식 지정하기

[Styler](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.html)는 데이터 값과 인덱스 또는 열 머리글 모두에서 *표시* 값을 *실제* 값과 구별합니다. 표시 값을 제어하기 위해 각 셀에 텍스트가 문자열로 출력되며, [.format()](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.format.html)과 [.format_index()](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.format_index.html) 메서드를 사용해 [형식 지정 문자열](https://docs.python.org/3/library/string.html#format-specification-mini-language)이나 단일 값을 받아 문자열을 반환하는 콜러블에 따라 이를 조작할 수 있습니다. 테이블 전체, 인덱스, 개별 열, MultiIndex 레벨에 대해 이를 정의할 수 있습니다. 인덱스 이름을 덮어쓸 수도 있습니다.

또한 format 함수에는 부동소수점 수의 서식을 지정하는 데 특히 도움이 되는 **precision** 인수, 다른 로캘을 지원하기 위한 **decimal** 및 **thousands** 구분자, 결측 데이터를 표시하기 위한 **na_rep** 인수, 안전한 HTML이나 안전한 LaTeX을 표시하는 데 도움이 되는 **escape** 및 **hyperlinks** 인수가 있습니다. 기본 포매터는 `styler.format.precision` 옵션 같은 pandas의 전역 옵션을 채택하도록 설정되어 있으며, `with pd.option_context('format.precision', 2):`를 사용해 제어할 수 있습니다

```text
[1]:
```

```ipython3
import pandas as pd
import numpy as np

df = pd.DataFrame(
    {"strings": ["Adam", "Mike"], "ints": [1, 3], "floats": [1.123, 1000.23]}
)
df.style.format(precision=3, thousands=".", decimal=",").format_index(
    str.upper, axis=1
).relabel_index(["row 1", "row 2"], axis=0)
```

```text
[1]:
```

|  | STRINGS | INTS | FLOATS |
| --- | --- | --- | --- |
| row 1 | Adam | 1 | 1,123 |
| row 2 | Mike | 3 | 1.000,230 |

Styler를 사용해 표시를 조작하는 것은 유용한 기능입니다. 다른 목적을 위해 인덱싱과 데이터 값을 유지하면 더 많은 제어가 가능하기 때문입니다. 원하는 대로 표시하기 위해 DataFrame을 덮어쓸 필요가 없습니다. 다음은 인덱싱과 계산에는 여전히 기반 데이터에 의존하면서 서식 지정 함수를 사용하는 더 포괄적인 예제입니다.

```text
[2]:
```

```ipython3
weather_df = pd.DataFrame(
    np.random.default_rng().random((10, 2)) * 5,
    index=pd.date_range(start="2021-01-01", periods=10),
    columns=["Tokyo", "Beijing"],
)

def rain_condition(v):
    if v < 1.75:
        return "Dry"
    elif v < 2.75:
        return "Rain"
    return "Heavy Rain"

def make_pretty(styler):
    styler.set_caption("Weather Conditions")
    styler.format(rain_condition)
    styler.format_index(lambda v: v.strftime("%A"))
    styler.background_gradient(axis=None, vmin=1, vmax=5, cmap="YlGnBu")
    return styler

weather_df
```

```text
[2]:
```

|  | Tokyo | Beijing |
| --- | --- | --- |
| 2021-01-01 | 4.997288 | 2.380893 |
| 2021-01-02 | 1.460521 | 1.719045 |
| 2021-01-03 | 1.571574 | 2.119151 |
| 2021-01-04 | 1.470991 | 1.315959 |
| 2021-01-05 | 3.324847 | 2.987937 |
| 2021-01-06 | 1.912105 | 2.726433 |
| 2021-01-07 | 0.274498 | 2.022097 |
| 2021-01-08 | 1.656206 | 2.930275 |
| 2021-01-09 | 0.824046 | 3.267614 |
| 2021-01-10 | 4.023342 | 0.283383 |

```text
[3]:
```

```ipython3
weather_df.loc["2021-01-04":"2021-01-08"].style.pipe(make_pretty)
```

```text
[3]:
```

Weather Conditions

|  | Tokyo | Beijing |
| --- | --- | --- |
| Monday | Dry | Dry |
| Tuesday | Heavy Rain | Heavy Rain |
| Wednesday | Rain | Rain |
| Thursday | Dry | Rain |
| Friday | Dry | Heavy Rain |

### 데이터 숨기기

인덱스와 열 머리글을 완전히 숨길 수 있으며, 제외하려는 행이나 열을 부분 선택할 수도 있습니다. 이 두 옵션은 모두 같은 메서드를 사용해 수행합니다.

인수 없이 [.hide()](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.hide.html)를 호출하면 인덱스가 렌더링되지 않게 숨길 수 있으며, 이는 인덱스가 정수 기반일 때 유용할 수 있습니다. 마찬가지로 다른 인수 없이 [.hide(axis=”columns”)](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.hide.html)를 호출하면 열 머리글을 숨길 수 있습니다.

같은 [.hide()](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.hide.html) 메서드를 호출하고 `subset` 인수에 행/열 레이블, 리스트형 객체, 또는 행/열 레이블의 슬라이스를 전달하면 특정 행이나 열이 렌더링되지 않게 숨길 수 있습니다.

숨기기는 CSS 클래스의 정수 배치를 바꾸지 않습니다. 예를 들어 DataFrame의 처음 두 열을 숨기면 `col0`과 `col1`은 단순히 무시되므로 열 클래스 인덱싱은 여전히 `col2`에서 시작합니다.

```text
[4]:
```

```ipython3
df = pd.DataFrame(np.random.default_rng().standard_normal((5, 5)))
df.style.hide(subset=[0, 2, 4], axis=0).hide(subset=[0, 2, 4], axis=1)
```

```text
[4]:
```

|  | 1 | 3 |
| --- | --- | --- |
| 1 | -0.472723 | 0.357714 |
| 3 | 0.254137 | 0.309301 |

기능을 뒤집어 **표시** 기능으로 만들려면 숨길 항목의 리스트를 구성하는 것이 가장 좋습니다.

```text
[5]:
```

```ipython3
show = [0, 2, 4]
df.style.hide([row for row in df.index if row not in show], axis=0).hide(
    [col for col in df.columns if col not in show], axis=1
)
```

```text
[5]:
```

|  | 0 | 2 | 4 |
| --- | --- | --- | --- |
| 0 | 0.164919 | -0.235936 | 0.973647 |
| 2 | 0.101027 | -1.530900 | -0.363865 |
| 4 | -0.432956 | 0.366520 | 0.089068 |

### DataFrame 출력 이어 붙이기

같은 열을 공유하기만 하면 둘 이상의 Styler를 이어 붙일 수 있습니다. 이는 DataFrame의 요약 통계를 표시하는 데 매우 유용하며, 흔히 DataFrame.agg와 함께 사용합니다.

이어 붙이는 객체가 Styler이므로 아래에서 보듯이 독립적으로 스타일을 지정할 수 있으며, 이어 붙여도 그 스타일이 보존됩니다.

```text
[6]:
```

```ipython3
summary_styler = (
    df.agg(["sum", "mean"]).style.format(precision=3).relabel_index(["Sum", "Average"])
)
df.style.format(precision=1).concat(summary_styler)
```

```text
[6]:
```

|  | 0 | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- | --- |
| 0 | 0.2 | 0.0 | -0.2 | 2.0 | 1.0 |
| 1 | 1.3 | -0.5 | -0.9 | 0.4 | 0.7 |
| 2 | 0.1 | 2.2 | -1.5 | 1.6 | -0.4 |
| 3 | 0.2 | 0.3 | 1.5 | 0.3 | -0.9 |
| 4 | -0.4 | 0.2 | 0.4 | 0.6 | 0.1 |
| Sum | 1.302 | 2.228 | -0.808 | 4.829 | 0.578 |
| Average | 0.260 | 0.446 | -0.162 | 0.966 | 0.116 |

## Styler 객체와 HTML

[Styler](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.html)는 원래 다양한 HTML 서식 옵션을 지원하도록 만들어졌습니다. HTML 출력은 HTML `<table>`을 만들고 CSS 스타일 언어를 활용해 색, 글꼴, 테두리, 배경 등 많은 매개변수를 조작합니다. HTML 테이블의 스타일링에 관한 자세한 정보는 [여기](https://www.w3schools.com/html/html_tables.asp)를 참고하세요. 이는 별도 설정 없이도 많은 유연성을 제공하며, 웹 개발자가 DataFrame을 기존 사용자 인터페이스 디자인에 통합할 수 있게도 합니다.

아래에서는 표준 DataFrame HTML 표현과 매우 비슷해 보이는 기본 출력을 보여 줍니다. 그러나 여기의 HTML은 아직 아무 스타일도 만들지 않았는데도 이미 각 셀에 CSS 클래스가 붙어 있습니다. [.to_html()](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.to_html.html) 메서드를 호출해 이를 볼 수 있습니다. 이 메서드는 원시 HTML을 문자열로 반환하며, 이는 추가 처리나 파일에 추가하는 데 유용합니다. [CSS와 HTML에 관한 추가 정보](#more-about-css-and-html)에서 이어서 읽어 보세요. 이 섹션에서는 이 기본 출력을 더 전달력 있는 DataFrame 출력으로 변환하는 과정도 안내합니다. 예를 들어 `s`를 만드는 방법은 다음과 같습니다.

```text
[7]:
```

```ipython3
idx = pd.Index(["Tumour (Positive)", "Non-Tumour (Negative)"], name="Actual Label:")
cols = pd.MultiIndex.from_product(
    [["Decision Tree", "Regression", "Random"], ["Tumour", "Non-Tumour"]],
    names=["Model:", "Predicted:"],
)
df = pd.DataFrame(
    [[38.0, 2.0, 18.0, 22.0, 21, np.nan], [19, 439, 6, 452, 226, 232]],
    index=idx,
    columns=cols,
)
df.style
```

```text
[7]:
```

| Model: | Decision Tree | | Regression | | Random | |
| --- | --- | --- | --- | --- | --- | --- |
| Predicted: | Tumour | Non-Tumour | Tumour | Non-Tumour | Tumour | Non-Tumour |
| Actual Label: |  |  |  |  |  |  |
| Tumour (Positive) | 38.000000 | 2.000000 | 18.000000 | 22.000000 | 21 | nan |
| Non-Tumour (Negative) | 19.000000 | 439.000000 | 6.000000 | 452.000000 | 226 | 232.000000 |

```text
[9]:
```

```ipython3
s
```

```text
[9]:
```

Confusion matrix for multiple cancer prediction models.

| Model: | Decision Tree | | Regression | |
| --- | --- | --- | --- | --- |
| Predicted: | Tumour | Non-Tumour | Tumour | Non-Tumour |
| Actual Label: |  |  |  |  |
| Tumour (Positive) | 38 | 2 | 18 | 22 |
| Non-Tumour (Negative) | 19 | 439 | 6 | 452 |

첫 단계로 DataFrame에서 Styler 객체를 만든 다음, [.hide()](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.hide.html)로 원하지 않는 열을 숨겨 관심 범위를 선택했습니다.

```text
[10]:
```

```ipython3
s = df.style.format("{:.0f}").hide(
    [("Random", "Tumour"), ("Random", "Non-Tumour")], axis="columns"
)
s
```

```text
[10]:
```

| Model: | Decision Tree | | Regression | |
| --- | --- | --- | --- | --- |
| Predicted: | Tumour | Non-Tumour | Tumour | Non-Tumour |
| Actual Label: |  |  |  |  |
| Tumour (Positive) | 38 | 2 | 18 | 22 |
| Non-Tumour (Negative) | 19 | 439 | 6 | 452 |

## 스타일을 추가하는 메서드

[Styler](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.html)에 **사용자 지정 CSS 스타일을 추가하는 3가지 주된 방법**이 있습니다.

- [.set_table_styles()](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.set_table_styles.html)를 사용해 지정한 내부 CSS로 테이블의 더 넓은 영역을 제어합니다. 테이블 스타일을 사용하면 테이블의 모든 개별 부분을 제어하는 CSS 선택자와 프로퍼티를 추가하는 유연성을 얻지만, 개별 셀을 지정하기에는 다루기 어렵습니다. 또한 테이블 스타일은 Excel로 내보낼 수 없다는 점에 유의하세요.
- [.set_td_classes()](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.set_td_classes.html)를 사용해 외부 CSS 클래스를 데이터 셀에 직접 연결하거나, [.set_table_styles()](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.set_table_styles.html)로 만든 내부 CSS 클래스를 연결합니다. [여기](#setting-classes-and-linking-to-external-css)를 참고하세요. 이는 열 머리글 행이나 인덱스에 사용할 수 없으며, Excel로 내보내지지도 않습니다.
- [.apply()](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.apply.html)와 [.map()](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.map.html) 함수를 사용해 특정 데이터 셀에 직접 내부 CSS를 추가합니다. [여기](#styler-functions)를 참고하세요. v1.4.0부터는 열 머리글 행이나 인덱스에 직접 동작하는 메서드 [.apply_index()](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.apply_index.html)와 [.map_index()](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.map_index.html)도 있습니다. 이 메서드들만 Excel로 내보내지는 스타일을 추가한다는 점에 유의하세요. 이 메서드들은 [DataFrame.apply()](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.apply.html) 및 [DataFrame.map()](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.map.html)과 비슷한 방식으로 동작합니다.

## 테이블 스타일

테이블 스타일은 열 머리글과 인덱스를 포함해 테이블의 모든 개별 부분을 제어할 만큼 유연합니다. 그러나 개별 데이터 셀이나 어떤 종류의 조건부 서식에 대해 입력하기에는 번거로울 수 있으므로, 한 번에 행이나 열 전체를 지정하는 것 같은 넓은 스타일링에 테이블 스타일을 사용할 것을 권장합니다.

테이블 스타일은 일반적인 호버 기능을 만드는 것처럼 테이블 전체에 한 번에 적용할 수 있는 기능을 제어하는 데도 사용합니다. `:hover` 의사 선택자와 다른 의사 선택자는 이 방법으로만 사용할 수 있습니다.

CSS 선택자와 프로퍼티(어트리뷰트 값 쌍)의 일반적인 형식을 재현하려면, 예를 들어 다음과 같은 경우

```python
tr:hover {
  background-color: #ffff99;
}
```

[.set_table_styles()](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.set_table_styles.html)에 스타일을 전달하는 데 필요한 형식은 각각 CSS 선택자 태그와 CSS 프로퍼티가 있는 딕셔너리의 리스트입니다. 프로퍼티는 2-튜플의 리스트이거나 일반 CSS 문자열일 수 있습니다. 예를 들면 다음과 같습니다.

```text
[12]:
```

```ipython3
cell_hover = {  # for row hover use <tr> instead of <td>
    "selector": "td:hover",
    "props": [("background-color", "#ffffb3")],
}
index_names = {
    "selector": ".index_name",
    "props": "font-style: italic; color: darkgrey; font-weight:normal;",
}
headers = {
    "selector": "th:not(.index_name)",
    "props": "background-color: #000066; color: white;",
}
s.set_table_styles([cell_hover, index_names, headers])
```

```text
[12]:
```

| Model: | Decision Tree | | Regression | |
| --- | --- | --- | --- | --- |
| Predicted: | Tumour | Non-Tumour | Tumour | Non-Tumour |
| Actual Label: |  |  |  |  |
| Tumour (Positive) | 38 | 2 | 18 | 22 |
| Non-Tumour (Negative) | 19 | 439 | 6 | 452 |

다음으로 테이블의 특정 부분을 대상으로 하는 스타일 요소를 몇 가지 더 추가합니다. 여기서는 주의하세요. *메서드를 연쇄*하고 있으므로 기존 스타일을 `overwrite`**하지 않도록** 메서드에 명시적으로 지시해야 합니다.

```text
[14]:
```

```ipython3
s.set_table_styles(
    [
        {"selector": "th.col_heading", "props": "text-align: center;"},
        {"selector": "th.col_heading.level0", "props": "font-size: 1.5em;"},
        {"selector": "td", "props": "text-align: center; font-weight: bold;"},
    ],
    overwrite=False,
)
```

```text
[14]:
```

| Model: | Decision Tree | | Regression | |
| --- | --- | --- | --- | --- |
| Predicted: | Tumour | Non-Tumour | Tumour | Non-Tumour |
| Actual Label: |  |  |  |  |
| Tumour (Positive) | 38 | 2 | 18 | 22 |
| Non-Tumour (Negative) | 19 | 439 | 6 | 452 |

편의 방법으로(*버전 1.2.0부터*) 행이나 열 키가 있는 **딕셔너리**를 [.set_table_styles()](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.set_table_styles.html)에 전달할 수도 있습니다. 내부적으로 Styler는 키를 인덱싱하고 필요에 따라 주어진 CSS 선택자에 관련 `.col<m>`이나 `.row<n>` 클래스를 추가합니다.

```text
[16]:
```

```ipython3
s.set_table_styles(
    {
        ("Regression", "Tumour"): [
            {"selector": "th", "props": "border-left: 1px solid white"},
            {"selector": "td", "props": "border-left: 1px solid #000066"},
        ]
    },
    overwrite=False,
    axis=0,
)
```

```text
[16]:
```

| Model: | Decision Tree | | Regression | |
| --- | --- | --- | --- | --- |
| Predicted: | Tumour | Non-Tumour | Tumour | Non-Tumour |
| Actual Label: |  |  |  |  |
| Tumour (Positive) | 38 | 2 | 18 | 22 |
| Non-Tumour (Negative) | 19 | 439 | 6 | 452 |

## 클래스 설정과 외부 CSS 연결하기

웹사이트를 디자인했다면 그 안의 테이블과 셀 객체의 스타일을 제어하는 외부 CSS 파일이 이미 있을 가능성이 큽니다. 모든 CSS를 python에서 중복하고 유지 관리 작업도 중복하는 대신 이 네이티브 파일을 사용하고 싶을 수 있습니다.

### 테이블 어트리뷰트

[.set_table_attributes()](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.set_table_attributes.html)를 사용하면 주 `<table>`에 `class`를 매우 쉽게 추가할 수 있습니다. 이 메서드는 인라인 스타일도 붙일 수 있습니다. 자세한 내용은 [CSS 계층](#css-hierarchies)에서 읽어 보세요.

```text
[18]:
```

```ipython3
out = s.set_table_attributes('class="my-table-cls"').to_html()
print(out[out.find("<table") :][:109])
```

```

<table id="T_xyz01" class="my-table-cls">
  <thead>
    <tr>
      <th class="index_name level0" >Model:</th>
```

### 데이터 셀 CSS 클래스

*버전 1.2.0에서 새로 추가됨*

[.set_td_classes()](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.set_td_classes.html) 메서드는 기반 [Styler](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.html)의 DataFrame과 인덱스 및 열이 일치하는 DataFrame을 받습니다. 그 DataFrame에는 개별 데이터 셀, 즉 `<table>`의 `<td>` 요소에 추가할 css 클래스가 문자열로 들어 있습니다. 외부 CSS를 사용하는 대신 내부에서 클래스를 만들고 테이블 스타일에 추가하겠습니다. 테두리 추가는 [툴팁에 관한 섹션](#tooltips-and-captions)까지 남겨 두겠습니다.

```text
[19]:
```

```ipython3
s.set_table_styles(
    [  # create internal CSS classes
        {"selector": ".true", "props": "background-color: #e6ffe6;"},
        {"selector": ".false", "props": "background-color: #ffe6e6;"},
    ],
    overwrite=False,
)
cell_color = pd.DataFrame(
    [["true ", "false ", "true ", "false "], ["false ", "true ", "false ", "true "]],
    index=df.index,
    columns=df.columns[:4],
)
s.set_td_classes(cell_color)
```

```text
[19]:
```

| Model: | Decision Tree | | Regression | |
| --- | --- | --- | --- | --- |
| Predicted: | Tumour | Non-Tumour | Tumour | Non-Tumour |
| Actual Label: |  |  |  |  |
| Tumour (Positive) | 38 | 2 | 18 | 22 |
| Non-Tumour (Negative) | 19 | 439 | 6 | 452 |

## Styler 함수

### 데이터에 적용하기

스타일 함수를 전달하는 데는 다음 메서드를 사용합니다. 두 메서드 모두 함수(와 몇 가지 다른 키워드 인수)를 받아 특정한 방식으로 DataFrame에 적용하고 CSS 스타일을 렌더링합니다.

- [.map()](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.map.html)(요소별): 단일 값을 받아 CSS 어트리뷰트-값 쌍의 문자열을 반환하는 함수를 받습니다.
- [.apply()](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.apply.html)(열별/행별/테이블별): Series나 DataFrame을 받아, 각 요소가 CSS 어트리뷰트-값 쌍의 문자열이고 형상이 똑같은 Series, DataFrame, 또는 numpy 배열을 반환하는 함수를 받습니다. 이 메서드는 `axis` 키워드 인수에 따라 DataFrame의 각 열이나 행을 한 번에 하나씩, 또는 테이블 전체를 한꺼번에 전달합니다. 열별에는 `axis=0`, 행별에는 `axis=1`, 테이블 전체를 한 번에 처리하려면 `axis=None`을 사용하세요.

이 메서드는 데이터 셀에 여러 가지 복잡한 논리를 적용하는 데 강력합니다. 이를 보여 주기 위해 새 DataFrame을 만듭니다.

```text
[21]:
```

```ipython3
df2 = pd.DataFrame(
    np.random.default_rng(0).standard_normal((10, 4)), columns=["A", "B", "C", "D"]
)
df2.style
```

```text
[21]:
```

|  | A | B | C | D |
| --- | --- | --- | --- | --- |
| 0 | 0.125730 | -0.132105 | 0.640423 | 0.104900 |
| 1 | -0.535669 | 0.361595 | 1.304000 | 0.947081 |
| 2 | -0.703735 | -1.265421 | -0.623274 | 0.041326 |
| 3 | -2.325031 | -0.218792 | -1.245911 | -0.732267 |
| 4 | -0.544259 | -0.316300 | 0.411631 | 1.042513 |
| 5 | -0.128535 | 1.366463 | -0.665195 | 0.351510 |
| 6 | 0.903470 | 0.094012 | -0.743499 | -0.921725 |
| 7 | -0.457726 | 0.220195 | -1.009618 | -0.209176 |
| 8 | -0.159225 | 0.540846 | 0.214659 | 0.355373 |
| 9 | -0.653829 | -0.129614 | 0.783975 | 1.493431 |

예를 들어 음수이면 텍스트에 색을 입히는 함수를 만들고, 이를 무시할 만한 값의 셀을 부분적으로 흐리게 하는 함수와 연쇄할 수 있습니다. 이는 각 요소를 차례로 살펴보므로 `map`을 사용합니다.

```text
[22]:
```

```ipython3
def style_negative(v, props=""):
    return props if v < 0 else None

s2 = df2.style.map(style_negative, props="color:red;").map(
    lambda v: "opacity: 20%;" if (v < 0.3) and (v > -0.3) else None
)
s2
```

```text
[22]:
```

|  | A | B | C | D |
| --- | --- | --- | --- | --- |
| 0 | 0.125730 | -0.132105 | 0.640423 | 0.104900 |
| 1 | -0.535669 | 0.361595 | 1.304000 | 0.947081 |
| 2 | -0.703735 | -1.265421 | -0.623274 | 0.041326 |
| 3 | -2.325031 | -0.218792 | -1.245911 | -0.732267 |
| 4 | -0.544259 | -0.316300 | 0.411631 | 1.042513 |
| 5 | -0.128535 | 1.366463 | -0.665195 | 0.351510 |
| 6 | 0.903470 | 0.094012 | -0.743499 | -0.921725 |
| 7 | -0.457726 | 0.220195 | -1.009618 | -0.209176 |
| 8 | -0.159225 | 0.540846 | 0.214659 | 0.355373 |
| 9 | -0.653829 | -0.129614 | 0.783975 | 1.493431 |

행, 열, 그리고 DataFrame 전체에 걸쳐 최댓값을 강조하는 함수도 만들 수 있습니다. 이 경우에는 `apply`를 사용합니다. 아래에서는 열의 최댓값을 강조합니다.

```text
[24]:
```

```ipython3
def highlight_max(s, props=""):
    return np.where(s == np.nanmax(s.values), props, "")

s2.apply(highlight_max, props="color:white;background-color:darkblue", axis=0)
```

```text
[24]:
```

|  | A | B | C | D |
| --- | --- | --- | --- | --- |
| 0 | 0.125730 | -0.132105 | 0.640423 | 0.104900 |
| 1 | -0.535669 | 0.361595 | 1.304000 | 0.947081 |
| 2 | -0.703735 | -1.265421 | -0.623274 | 0.041326 |
| 3 | -2.325031 | -0.218792 | -1.245911 | -0.732267 |
| 4 | -0.544259 | -0.316300 | 0.411631 | 1.042513 |
| 5 | -0.128535 | 1.366463 | -0.665195 | 0.351510 |
| 6 | 0.903470 | 0.094012 | -0.743499 | -0.921725 |
| 7 | -0.457726 | 0.220195 | -1.009618 | -0.209176 |
| 8 | -0.159225 | 0.540846 | 0.214659 | 0.355373 |
| 9 | -0.653829 | -0.129614 | 0.783975 | 1.493431 |

서로 다른 축에 같은 함수를 사용할 수 있습니다. 여기서는 DataFrame의 최댓값을 보라색으로, 행의 최댓값을 분홍색으로 강조합니다.

```text
[26]:
```

```ipython3
s2.apply(highlight_max, props="color:white;background-color:pink;", axis=1).apply(
    highlight_max, props="color:white;background-color:purple", axis=None
)
```

```text
[26]:
```

|  | A | B | C | D |
| --- | --- | --- | --- | --- |
| 0 | 0.125730 | -0.132105 | 0.640423 | 0.104900 |
| 1 | -0.535669 | 0.361595 | 1.304000 | 0.947081 |
| 2 | -0.703735 | -1.265421 | -0.623274 | 0.041326 |
| 3 | -2.325031 | -0.218792 | -1.245911 | -0.732267 |
| 4 | -0.544259 | -0.316300 | 0.411631 | 1.042513 |
| 5 | -0.128535 | 1.366463 | -0.665195 | 0.351510 |
| 6 | 0.903470 | 0.094012 | -0.743499 | -0.921725 |
| 7 | -0.457726 | 0.220195 | -1.009618 | -0.209176 |
| 8 | -0.159225 | 0.540846 | 0.214659 | 0.355373 |
| 9 | -0.653829 | -0.129614 | 0.783975 | 1.493431 |

이 마지막 예제는 일부 스타일이 다른 스타일로 덮어써진 모습을 보여 줍니다. 일반적으로 가장 최근에 적용된 스타일이 활성화되지만, 자세한 내용은 [CSS 계층에 관한 섹션](#css-hierarchies)에서 읽을 수 있습니다. DataFrame의 더 세분화된 부분에 이 스타일들을 적용할 수도 있습니다. 자세한 내용은 [subset 슬라이싱](#finer-control-with-slicing)에 관한 섹션에서 읽어 보세요.

클래스만 사용해 이 기능의 일부를 재현할 수 있지만 더 번거로울 수 있습니다. [최적화의 항목 3)](#optimization)을 참고하세요

*디버깅 팁*: 스타일 함수를 작성하는 데 어려움이 있다면 `DataFrame.apply`에 그대로 전달해 보세요. 내부적으로 `Styler.apply`는 `DataFrame.apply`를 사용하므로 결과가 같아야 하며, `DataFrame.apply`를 사용하면 의도한 함수의 CSS 문자열 출력을 각 셀에서 살펴볼 수 있습니다.

### 인덱스와 열 머리글에 적용하기

머리글에도 다음을 사용해 비슷하게 적용할 수 있습니다.

- [.map_index()](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.map_index.html)(요소별): 단일 값을 받아 CSS 어트리뷰트-값 쌍의 문자열을 반환하는 함수를 받습니다.
- [.apply_index()](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.apply_index.html)(레벨별): Series를 받아, 각 요소가 CSS 어트리뷰트-값 쌍의 문자열이고 형상이 똑같은 Series나 numpy 배열을 반환하는 함수를 받습니다. 이 메서드는 Index의 각 레벨을 한 번에 하나씩 전달합니다. 인덱스의 스타일을 지정하려면 `axis=0`을, 열 머리글의 스타일을 지정하려면 `axis=1`을 사용하세요.

`MultiIndex`의 `level`을 선택할 수 있지만, 현재 이 메서드들에는 비슷한 `subset` 적용을 사용할 수 없습니다.

```text
[28]:
```

```ipython3
s2.map_index(lambda v: "color:pink;" if v > 4 else "color:darkblue;", axis=0)
s2.apply_index(
    lambda s: np.where(s.isin(["A", "B"]), "color:pink;", "color:darkblue;"), axis=1
)
```

```text
[28]:
```

|  | A | B | C | D |
| --- | --- | --- | --- | --- |
| 0 | 0.125730 | -0.132105 | 0.640423 | 0.104900 |
| 1 | -0.535669 | 0.361595 | 1.304000 | 0.947081 |
| 2 | -0.703735 | -1.265421 | -0.623274 | 0.041326 |
| 3 | -2.325031 | -0.218792 | -1.245911 | -0.732267 |
| 4 | -0.544259 | -0.316300 | 0.411631 | 1.042513 |
| 5 | -0.128535 | 1.366463 | -0.665195 | 0.351510 |
| 6 | 0.903470 | 0.094012 | -0.743499 | -0.921725 |
| 7 | -0.457726 | 0.220195 | -1.009618 | -0.209176 |
| 8 | -0.159225 | 0.540846 | 0.214659 | 0.355373 |
| 9 | -0.653829 | -0.129614 | 0.783975 | 1.493431 |

## 툴팁과 캡션

[.set_caption()](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.set_caption.html) 메서드로 테이블 캡션을 추가할 수 있습니다. 테이블 스타일을 사용해 캡션과 관련된 CSS를 제어할 수 있습니다.

```text
[29]:
```

```ipython3
s.set_caption(
    "Confusion matrix for multiple cancer prediction models."
).set_table_styles(
    [{"selector": "caption", "props": "caption-side: bottom; font-size:1.25em;"}],
    overwrite=False,
)
```

```text
[29]:
```

Confusion matrix for multiple cancer prediction models.

| Model: | Decision Tree | | Regression | |
| --- | --- | --- | --- | --- |
| Predicted: | Tumour | Non-Tumour | Tumour | Non-Tumour |
| Actual Label: |  |  |  |  |
| Tumour (Positive) | 38 | 2 | 18 | 22 |
| Non-Tumour (Negative) | 19 | 439 | 6 | 452 |

툴팁 추가(*버전 1.3.0부터*)는 [.set_tooltips()](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.set_tooltips.html) 메서드로 할 수 있습니다. 데이터 셀에 CSS 클래스를 추가하는 것과 같은 방식으로, 교차하는 인덱스와 열이 있는 문자열 기반 DataFrame을 제공하면 됩니다. 표준 기본값이 있으므로 툴팁의 `css_class` 이름이나 css `props`를 지정하지 않아도 되지만, 시각적으로 더 제어하고 싶다면 지정할 수 있습니다.

```text
[31]:
```

```ipython3
tt = pd.DataFrame(
    [
        [
            "This model has a very strong true positive rate",
            "This model's total number of false negatives is too high",
        ]
    ],
    index=["Tumour (Positive)"],
    columns=df.columns[[0, 3]],
)
s.set_tooltips(
    tt,
    props="visibility: hidden; position: absolute; z-index: 1; "
    "border: 1px solid #000066;"
    "background-color: white; color: #000066; font-size: 0.8em;"
    "transform: translate(0px, -24px); padding: 0.6em; "
    "border-radius: 0.5em;",
)
```

```text
[31]:
```

Confusion matrix for multiple cancer prediction models.

| Model: | Decision Tree | | Regression | |
| --- | --- | --- | --- | --- |
| Predicted: | Tumour | Non-Tumour | Tumour | Non-Tumour |
| Actual Label: |  |  |  |  |
| Tumour (Positive) | 38 | 2 | 18 | 22 |
| Non-Tumour (Negative) | 19 | 439 | 6 | 452 |

이 테이블에 남은 일은 보는 사람의 주의를 툴팁으로 끌기 위해 강조 테두리를 추가하는 것뿐입니다. 앞에서처럼 테이블 스타일을 사용해 내부 CSS 클래스를 만들겠습니다. **클래스를 설정하면 항상 덮어쓰므로** 이전 클래스를 반드시 추가해야 합니다.

```text
[33]:
```

```ipython3
s.set_table_styles(
    [  # create internal CSS classes
        {"selector": ".border-red", "props": "border: 2px dashed red;"},
        {"selector": ".border-green", "props": "border: 2px dashed green;"},
    ],
    overwrite=False,
)
cell_border = pd.DataFrame(
    [["border-green ", " ", " ", "border-red "], [" ", " ", " ", " "]],
    index=df.index,
    columns=df.columns[:4],
)
s.set_td_classes(cell_color + cell_border)
```

```text
[33]:
```

Confusion matrix for multiple cancer prediction models.

| Model: | Decision Tree | | Regression | |
| --- | --- | --- | --- | --- |
| Predicted: | Tumour | Non-Tumour | Tumour | Non-Tumour |
| Actual Label: |  |  |  |  |
| Tumour (Positive) | 38 | 2 | 18 | 22 |
| Non-Tumour (Negative) | 19 | 439 | 6 | 452 |

## 슬라이싱으로 더 세밀하게 제어하기

지금까지 살펴본 `Styler.apply`와 `Styler.map` 함수의 예제에서는 `subset` 인수의 사용을 보여 주지 않았습니다. 이는 많은 유연성을 제공하는 유용한 인수로, `style` 함수에 그 논리를 코딩하지 않고도 특정 행이나 열에 스타일을 적용할 수 있게 합니다.

`subset`에 전달하는 값은 DataFrame을 슬라이싱하는 것과 비슷하게 동작합니다.

- 스칼라는 열 레이블로 취급합니다
- 리스트(또는 Series나 NumPy 배열)는 여러 열 레이블로 취급합니다
- 튜플은 `(row_indexer, column_indexer)`로 취급합니다

마지막 경우의 튜플을 구성하려면 `pd.IndexSlice`를 사용하는 것을 고려하세요. 이 기능을 보여 주기 위해 MultiIndex가 있는 DataFrame을 만들겠습니다.

```text
[35]:
```

```ipython3
df3 = pd.DataFrame(
    np.random.default_rng().standard_normal((4, 4)),
    pd.MultiIndex.from_product([["A", "B"], ["r1", "r2"]]),
    columns=["c1", "c2", "c3", "c4"],
)
df3
```

```text
[35]:
```

|  |  | c1 | c2 | c3 | c4 |
| --- | --- | --- | --- | --- | --- |
| A | r1 | -0.701718 | 0.469227 | -0.334537 | 0.028840 |
| r2 | -2.904423 | 0.181045 | -0.366432 | 1.440390 |
| B | r1 | -1.892827 | -0.483909 | 1.364725 | 0.645419 |
| r2 | -0.067925 | 0.286185 | 0.174025 | -1.096230 |

subset을 사용해 세 번째와 네 번째 열의 최댓값을 빨간색 텍스트로 강조합니다. subset으로 슬라이싱한 영역은 노란색으로 강조합니다.

```text
[36]:
```

```ipython3
slice_ = ["c3", "c4"]
df3.style.apply(
    highlight_max, props="color:red;", axis=0, subset=slice_
).set_properties(**{"background-color": "#ffffb3"}, subset=slice_)
```

```text
[36]:
```

|  |  | c1 | c2 | c3 | c4 |
| --- | --- | --- | --- | --- | --- |
| A | r1 | -0.701718 | 0.469227 | -0.334537 | 0.028840 |
| r2 | -2.904423 | 0.181045 | -0.366432 | 1.440390 |
| B | r1 | -1.892827 | -0.483909 | 1.364725 | 0.645419 |
| r2 | -0.067925 | 0.286185 | 0.174025 | -1.096230 |

제안한 대로 `IndexSlice`와 결합하면 더 유연하게 두 차원에 걸쳐 인덱싱할 수 있습니다.

```text
[37]:
```

```ipython3
idx = pd.IndexSlice
slice_ = idx[idx[:, "r1"], idx["c2":"c4"]]
df3.style.apply(
    highlight_max, props="color:red;", axis=0, subset=slice_
).set_properties(**{"background-color": "#ffffb3"}, subset=slice_)
```

```text
[37]:
```

|  |  | c1 | c2 | c3 | c4 |
| --- | --- | --- | --- | --- | --- |
| A | r1 | -0.701718 | 0.469227 | -0.334537 | 0.028840 |
| r2 | -2.904423 | 0.181045 | -0.366432 | 1.440390 |
| B | r1 | -1.892827 | -0.483909 | 1.364725 | 0.645419 |
| r2 | -0.067925 | 0.286185 | 0.174025 | -1.096230 |

이는 `axis=1`과 함께 사용할 때 행을 부분 선택하는 유연성도 제공합니다.

```text
[38]:
```

```ipython3
slice_ = idx[idx[:, "r2"], :]
df3.style.apply(
    highlight_max, props="color:red;", axis=1, subset=slice_
).set_properties(**{"background-color": "#ffffb3"}, subset=slice_)
```

```text
[38]:
```

|  |  | c1 | c2 | c3 | c4 |
| --- | --- | --- | --- | --- | --- |
| A | r1 | -0.701718 | 0.469227 | -0.334537 | 0.028840 |
| r2 | -2.904423 | 0.181045 | -0.366432 | 1.440390 |
| B | r1 | -1.892827 | -0.483909 | 1.364725 | 0.645419 |
| r2 | -0.067925 | 0.286185 | 0.174025 | -1.096230 |

**조건부 필터링**을 제공할 수도 있습니다.

열 1과 3의 합이 -2.0보다 작은 경우에만 열 2와 4에 걸쳐 최댓값을 강조하고 싶다고 가정해 봅시다 *(본질적으로* `(:,'r2')` *행을 제외함)*.

```text
[39]:
```

```ipython3
slice_ = idx[idx[(df3["c1"] + df3["c3"]) < -2.0], ["c2", "c4"]]
df3.style.apply(
    highlight_max, props="color:red;", axis=1, subset=slice_
).set_properties(**{"background-color": "#ffffb3"}, subset=slice_)
```

```text
[39]:
```

|  |  | c1 | c2 | c3 | c4 |
| --- | --- | --- | --- | --- | --- |
| A | r1 | -0.701718 | 0.469227 | -0.334537 | 0.028840 |
| r2 | -2.904423 | 0.181045 | -0.366432 | 1.440390 |
| B | r1 | -1.892827 | -0.483909 | 1.364725 | 0.645419 |
| r2 | -0.067925 | 0.286185 | 0.174025 | -1.096230 |

현재는 레이블 기반 슬라이싱만 지원되며, 위치 기반 슬라이싱과 콜러블은 지원되지 않습니다.

스타일 함수가 `subset`이나 `axis` 키워드 인수를 사용한다면, 함수를 `functools.partial`로 감싸 그 키워드를 부분 적용하는 것을 고려하세요.

```python
my_func2 = functools.partial(my_func, subset=42)
```

## 최적화

일반적으로 작은 테이블과 대부분의 경우에는 렌더링된 HTML을 최적화할 필요가 없으며, 그다지 권장하지도 않습니다. 고려할 만한 경우는 두 가지입니다.

- 매우 큰 HTML 테이블을 렌더링하고 스타일을 지정하는 경우 특정 브라우저에서 성능 문제가 있습니다.
- `Styler`를 사용해 온라인 사용자 인터페이스의 일부를 동적으로 만들고 네트워크 성능을 개선하려는 경우.

이때는 다음 단계를 구현하는 것을 권장합니다.

### 1. UUID와 cell_ids 제거하기

`uuid`를 무시하고 `cell_ids`를 `False`로 설정하세요. 이렇게 하면 불필요한 HTML을 방지할 수 있습니다.

다음은 최적이 아닙니다.

```text
[40]:
```

```ipython3
df4 = pd.DataFrame([[1, 2], [3, 4]])
s4 = df4.style
```

다음이 더 낫습니다.

```text
[41]:
```

```ipython3
from pandas.io.formats.style import Styler

s4 = Styler(df4, uuid_len=0, cell_ids=False)
```

### 2. 테이블 스타일 사용하기

CSS는 거의 항상 다른 형식보다 효율적이므로, 가능한 곳(예: 모든 셀, 행, 열을 한 번에 지정할 때)에서는 테이블 스타일을 사용하세요.

다음은 최적이 아닙니다.

```text
[42]:
```

```ipython3
props = 'font-family: "Times New Roman", Times, serif; color: #e83e8c; font-size:1.3em;'
df4.style.map(lambda x: props, subset=[1])
```

```text
[42]:
```

|  | 0 | 1 |
| --- | --- | --- |
| 0 | 1 | 2 |
| 1 | 3 | 4 |

다음이 더 낫습니다.

```text
[43]:
```

```ipython3
df4.style.set_table_styles([{"selector": "td.col1", "props": props}])
```

```text
[43]:
```

|  | 0 | 1 |
| --- | --- | --- |
| 0 | 1 | 2 |
| 1 | 3 | 4 |

### 3. Styler 함수를 사용하는 대신 클래스 설정하기

많은 셀에 같은 스타일이 적용되는 큰 DataFrame에서는 셀에 스타일을 직접 적용하는 것보다 스타일을 클래스로 선언한 다음 그 클래스를 데이터 셀에 적용하는 것이 더 효율적일 수 있습니다. 그러나 최적화에 관심이 없을 때는 여전히 Styler 함수 api를 사용하는 것이 아마 더 쉬울 것입니다.

다음은 최적이 아닙니다.

```text
[44]:
```

```ipython3
df2.style.apply(
    highlight_max, props="color:white;background-color:darkblue;", axis=0
).apply(highlight_max, props="color:white;background-color:pink;", axis=1).apply(
    highlight_max, props="color:white;background-color:purple", axis=None
)
```

```text
[44]:
```

|  | A | B | C | D |
| --- | --- | --- | --- | --- |
| 0 | 0.125730 | -0.132105 | 0.640423 | 0.104900 |
| 1 | -0.535669 | 0.361595 | 1.304000 | 0.947081 |
| 2 | -0.703735 | -1.265421 | -0.623274 | 0.041326 |
| 3 | -2.325031 | -0.218792 | -1.245911 | -0.732267 |
| 4 | -0.544259 | -0.316300 | 0.411631 | 1.042513 |
| 5 | -0.128535 | 1.366463 | -0.665195 | 0.351510 |
| 6 | 0.903470 | 0.094012 | -0.743499 | -0.921725 |
| 7 | -0.457726 | 0.220195 | -1.009618 | -0.209176 |
| 8 | -0.159225 | 0.540846 | 0.214659 | 0.355373 |
| 9 | -0.653829 | -0.129614 | 0.783975 | 1.493431 |

다음이 더 낫습니다.

```text
[45]:
```

```ipython3
build = lambda x: pd.DataFrame(x, index=df2.index, columns=df2.columns)
cls1 = build(df2.apply(highlight_max, props="cls-1 ", axis=0))
cls2 = build(
    df2.apply(highlight_max, props="cls-2 ", axis=1, result_type="expand").values
)
cls3 = build(highlight_max(df2, props="cls-3 "))
df2.style.set_table_styles(
    [
        {"selector": ".cls-1", "props": "color:white;background-color:darkblue;"},
        {"selector": ".cls-2", "props": "color:white;background-color:pink;"},
        {"selector": ".cls-3", "props": "color:white;background-color:purple;"},
    ]
).set_td_classes(cls1 + cls2 + cls3)
```

```text
[45]:
```

|  | A | B | C | D |
| --- | --- | --- | --- | --- |
| 0 | 0.125730 | -0.132105 | 0.640423 | 0.104900 |
| 1 | -0.535669 | 0.361595 | 1.304000 | 0.947081 |
| 2 | -0.703735 | -1.265421 | -0.623274 | 0.041326 |
| 3 | -2.325031 | -0.218792 | -1.245911 | -0.732267 |
| 4 | -0.544259 | -0.316300 | 0.411631 | 1.042513 |
| 5 | -0.128535 | 1.366463 | -0.665195 | 0.351510 |
| 6 | 0.903470 | 0.094012 | -0.743499 | -0.921725 |
| 7 | -0.457726 | 0.220195 | -1.009618 | -0.209176 |
| 8 | -0.159225 | 0.540846 | 0.214659 | 0.355373 |
| 9 | -0.653829 | -0.129614 | 0.783975 | 1.493431 |

### 4. 툴팁 사용하지 않기

툴팁이 동작하려면 `cell_ids`가 필요하며, *모든* 데이터 셀마다 추가 HTML 요소가 생성됩니다.

### 5. 바이트 하나하나가 중요하면 문자열 대체 사용하기

불필요한 HTML을 제거하거나, 기본 css 딕셔너리를 대체해 기본 클래스 이름을 줄일 수 있습니다. CSS에 관한 내용은 [아래](#more-about-css-and-html)에서 조금 더 읽을 수 있습니다.

```text
[46]:
```

```ipython3
my_css = {
    "row_heading": "",
    "col_heading": "",
    "index_name": "",
    "col": "c",
    "row": "r",
    "col_trim": "",
    "row_trim": "",
    "level": "l",
    "data": "",
    "blank": "",
}
html = Styler(df4, uuid_len=0, cell_ids=False)
html.set_table_styles(
    [
        {"selector": "td", "props": props},
        {"selector": ".c1", "props": "color:green;"},
        {"selector": ".l0", "props": "color:blue;"},
    ],
    css_class_names=my_css,
)
print(html.to_html())
```

```

<style type="text/css">
#T_ td {
  font-family: "Times New Roman", Times, serif;
  color: #e83e8c;
  font-size: 1.3em;
}
#T_ .c1 {
  color: green;
}
#T_ .l0 {
  color: blue;
}
</style>
<table id="T_">
  <thead>
    <tr>
      <th class=" l0" >&nbsp;</th>
      <th class=" l0 c0" >0</th>
      <th class=" l0 c1" >1</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th class=" l0 r0" >0</th>
      <td class=" r0 c0" >1</td>
      <td class=" r0 c1" >2</td>
    </tr>
    <tr>
      <th class=" l0 r1" >1</th>
      <td class=" r1 c0" >3</td>
      <td class=" r1 c1" >4</td>
    </tr>
  </tbody>
</table>
```

```text
[47]:
```

```ipython3
html
```

```text
[47]:
```

|  | 0 | 1 |
| --- | --- | --- |
| 0 | 1 | 2 |
| 1 | 3 | 4 |

## 내장 스타일

일부 스타일링 함수는 직접 작성하고 적용하지 않아도 되도록 `Styler`에 “내장”했을 만큼 일반적입니다. 현재 이러한 함수의 목록은 다음과 같습니다.

- [.highlight_null](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.highlight_null.html): 결측 데이터를 식별하는 데 사용합니다.
- [.highlight_min](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.highlight_min.html)과 [.highlight_max](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.highlight_max.html): 데이터의 극값을 식별하는 데 사용합니다.
- [.highlight_between](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.highlight_between.html)과 [.highlight_quantile](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.highlight_quantile.html): 데이터 안의 계급을 식별하는 데 사용합니다.
- [.background_gradient](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.background_gradient.html): 셀 자체의 값이나 다른 값을 기준으로 숫자 척도에 따라 셀을 강조하는 유연한 메서드입니다.
- [.text_gradient](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.text_gradient.html): 셀 자체의 값이나 다른 값을 기준으로 숫자 척도에 따라 텍스트를 강조하는 비슷한 메서드입니다.
- [.bar](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.bar.html): 셀 배경 안에 작은 차트를 표시합니다.

각 함수의 개별 문서에는 인수에 관한 더 많은 예제가 있는 경우가 많습니다.

### 널 강조

```text
[48]:
```

```ipython3
df2.iloc[0, 2] = np.nan
df2.iloc[4, 3] = np.nan
df2.loc[:4].style.highlight_null(color="yellow")
```

```text
[48]:
```

|  | A | B | C | D |
| --- | --- | --- | --- | --- |
| 0 | 0.125730 | -0.132105 | nan | 0.104900 |
| 1 | -0.535669 | 0.361595 | 1.304000 | 0.947081 |
| 2 | -0.703735 | -1.265421 | -0.623274 | 0.041326 |
| 3 | -2.325031 | -0.218792 | -1.245911 | -0.732267 |
| 4 | -0.544259 | -0.316300 | 0.411631 | nan |

### 최솟값 또는 최댓값 강조

```text
[49]:
```

```ipython3
df2.loc[:4].style.highlight_max(
    axis=1, props=("color:white; font-weight:bold; background-color:darkblue;")
)
```

```text
[49]:
```

|  | A | B | C | D |
| --- | --- | --- | --- | --- |
| 0 | 0.125730 | -0.132105 | nan | 0.104900 |
| 1 | -0.535669 | 0.361595 | 1.304000 | 0.947081 |
| 2 | -0.703735 | -1.265421 | -0.623274 | 0.041326 |
| 3 | -2.325031 | -0.218792 | -1.245911 | -0.732267 |
| 4 | -0.544259 | -0.316300 | 0.411631 | nan |

### 범위 강조

이 메서드는 범위를 부동소수점 수로 받거나, 인덱스가 일치한다면 NumPy 배열이나 Series로 받습니다.

```text
[50]:
```

```ipython3
left = pd.Series([1.0, 0.0, 1.0], index=["A", "B", "D"])
df2.loc[:4].style.highlight_between(
    left=left, right=1.5, axis=1, props="color:white; background-color:purple;"
)
```

```text
[50]:
```

|  | A | B | C | D |
| --- | --- | --- | --- | --- |
| 0 | 0.125730 | -0.132105 | nan | 0.104900 |
| 1 | -0.535669 | 0.361595 | 1.304000 | 0.947081 |
| 2 | -0.703735 | -1.265421 | -0.623274 | 0.041326 |
| 3 | -2.325031 | -0.218792 | -1.245911 | -0.732267 |
| 4 | -0.544259 | -0.316300 | 0.411631 | nan |

### 분위수 강조

가장 높거나 낮은 백분위수 값을 감지하는 데 유용합니다

```text
[51]:
```

```ipython3
df2.loc[:4].style.highlight_quantile(q_left=0.85, axis=None, color="yellow")
```

```text
[51]:
```

|  | A | B | C | D |
| --- | --- | --- | --- | --- |
| 0 | 0.125730 | -0.132105 | nan | 0.104900 |
| 1 | -0.535669 | 0.361595 | 1.304000 | 0.947081 |
| 2 | -0.703735 | -1.265421 | -0.623274 | 0.041326 |
| 3 | -2.325031 | -0.218792 | -1.245911 | -0.732267 |
| 4 | -0.544259 | -0.316300 | 0.411631 | nan |

### 배경 그라데이션과 텍스트 그라데이션

`background_gradient`와 `text_gradient` 메서드로 “히트맵”을 만들 수 있습니다. 여기에는 matplotlib이 필요하며, 보기 좋은 컬러맵을 얻기 위해 [Seaborn](https://seaborn.pydata.org/)을 사용하겠습니다.

```text
[52]:
```

```ipython3
import seaborn as sns

cm = sns.light_palette("green", as_cmap=True)

df2.style.background_gradient(cmap=cm)
```

```text
[52]:
```

|  | A | B | C | D |
| --- | --- | --- | --- | --- |
| 0 | 0.125730 | -0.132105 | nan | 0.104900 |
| 1 | -0.535669 | 0.361595 | 1.304000 | 0.947081 |
| 2 | -0.703735 | -1.265421 | -0.623274 | 0.041326 |
| 3 | -2.325031 | -0.218792 | -1.245911 | -0.732267 |
| 4 | -0.544259 | -0.316300 | 0.411631 | nan |
| 5 | -0.128535 | 1.366463 | -0.665195 | 0.351510 |
| 6 | 0.903470 | 0.094012 | -0.743499 | -0.921725 |
| 7 | -0.457726 | 0.220195 | -1.009618 | -0.209176 |
| 8 | -0.159225 | 0.540846 | 0.214659 | 0.355373 |
| 9 | -0.653829 | -0.129614 | 0.783975 | 1.493431 |

```text
[53]:
```

```ipython3
df2.style.text_gradient(cmap=cm)
```

```text
[53]:
```

|  | A | B | C | D |
| --- | --- | --- | --- | --- |
| 0 | 0.125730 | -0.132105 | nan | 0.104900 |
| 1 | -0.535669 | 0.361595 | 1.304000 | 0.947081 |
| 2 | -0.703735 | -1.265421 | -0.623274 | 0.041326 |
| 3 | -2.325031 | -0.218792 | -1.245911 | -0.732267 |
| 4 | -0.544259 | -0.316300 | 0.411631 | nan |
| 5 | -0.128535 | 1.366463 | -0.665195 | 0.351510 |
| 6 | 0.903470 | 0.094012 | -0.743499 | -0.921725 |
| 7 | -0.457726 | 0.220195 | -1.009618 | -0.209176 |
| 8 | -0.159225 | 0.540846 | 0.214659 | 0.355373 |
| 9 | -0.653829 | -0.129614 | 0.783975 | 1.493431 |

[.background_gradient](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.background_gradient.html)와 [.text_gradient](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.text_gradient.html)에는 그라데이션과 색을 사용자 지정하는 여러 키워드 인수가 있습니다. 문서를 참고하세요.

### 프로퍼티 설정

스타일이 실제로 값에 의존하지 않을 때는 `Styler.set_properties`를 사용하세요. 이는 함수가 모든 셀에 대해 같은 프로퍼티를 반환하는 `.map`의 간단한 래퍼일 뿐입니다.

```text
[54]:
```

```ipython3
df2.loc[:4].style.set_properties(
    **{"background-color": "black", "color": "lawngreen", "border-color": "white"}
)
```

```text
[54]:
```

|  | A | B | C | D |
| --- | --- | --- | --- | --- |
| 0 | 0.125730 | -0.132105 | nan | 0.104900 |
| 1 | -0.535669 | 0.361595 | 1.304000 | 0.947081 |
| 2 | -0.703735 | -1.265421 | -0.623274 | 0.041326 |
| 3 | -2.325031 | -0.218792 | -1.245911 | -0.732267 |
| 4 | -0.544259 | -0.316300 | 0.411631 | nan |

### 막대 차트

DataFrame에 “막대 차트”를 넣을 수 있습니다.

```text
[55]:
```

```ipython3
df2.style.bar(subset=["A", "B"], color="#d65f5f")
```

```text
[55]:
```

|  | A | B | C | D |
| --- | --- | --- | --- | --- |
| 0 | 0.125730 | -0.132105 | nan | 0.104900 |
| 1 | -0.535669 | 0.361595 | 1.304000 | 0.947081 |
| 2 | -0.703735 | -1.265421 | -0.623274 | 0.041326 |
| 3 | -2.325031 | -0.218792 | -1.245911 | -0.732267 |
| 4 | -0.544259 | -0.316300 | 0.411631 | nan |
| 5 | -0.128535 | 1.366463 | -0.665195 | 0.351510 |
| 6 | 0.903470 | 0.094012 | -0.743499 | -0.921725 |
| 7 | -0.457726 | 0.220195 | -1.009618 | -0.209176 |
| 8 | -0.159225 | 0.540846 | 0.214659 | 0.355373 |
| 9 | -0.653829 | -0.129614 | 0.783975 | 1.493431 |

추가 키워드 인수를 사용하면 가운데 맞춤과 위치를 더 제어할 수 있으며, `[color_negative, color_positive]`의 리스트를 전달해 낮은 값과 높은 값을 강조하거나 matplotlib 컬러맵을 전달할 수 있습니다.

예를 보여 주기 위해, 새 `align` 옵션을 `vmin`과 `vmax` 한계 설정, 그림의 `width`, 셀의 기반 css `props`와 결합해 텍스트와 막대를 표시할 공간을 남기도록 위의 것을 바꾸는 방법은 다음과 같습니다. `text_gradient`도 사용해 matplotlib 컬러맵으로 텍스트를 막대와 같은 색으로 입힙니다(다만 이 경우에는 이 추가 효과가 없는 시각화가 아마 더 나을 것입니다).

```text
[56]:
```

```ipython3
df2.style.format("{:.3f}", na_rep="").bar(
    align=0,
    vmin=-2.5,
    vmax=2.5,
    cmap="bwr",
    height=50,
    width=60,
    props="width: 120px; border-right: 1px solid black;",
).text_gradient(cmap="bwr", vmin=-2.5, vmax=2.5)
```

```text
[56]:
```

|  | A | B | C | D |
| --- | --- | --- | --- | --- |
| 0 | 0.126 | -0.132 |  | 0.105 |
| 1 | -0.536 | 0.362 | 1.304 | 0.947 |
| 2 | -0.704 | -1.265 | -0.623 | 0.041 |
| 3 | -2.325 | -0.219 | -1.246 | -0.732 |
| 4 | -0.544 | -0.316 | 0.412 |  |
| 5 | -0.129 | 1.366 | -0.665 | 0.352 |
| 6 | 0.903 | 0.094 | -0.743 | -0.922 |
| 7 | -0.458 | 0.220 | -1.010 | -0.209 |
| 8 | -0.159 | 0.541 | 0.215 | 0.355 |
| 9 | -0.654 | -0.130 | 0.784 | 1.493 |

다음 예제는 새로운 align 옵션의 동작을 부각하는 것을 목표로 합니다.

```text
[58]:
```

```ipython3
HTML(head)
```

```text
[58]:
```

Align | All Negative | Both Neg and Pos | All Positive | Large Positive || left | |  | | --- | | -100 | | -60 | | -30 | | -20 | | |  | | --- | | -10 | | -5 | | 0 | | 90 | | |  | | --- | | 10 | | 20 | | 50 | | 100 | | |  | | --- | | 100 | | 103 | | 101 | | 102 | |
| right | |  | | --- | | -100 | | -60 | | -30 | | -20 | | |  | | --- | | -10 | | -5 | | 0 | | 90 | | |  | | --- | | 10 | | 20 | | 50 | | 100 | | |  | | --- | | 100 | | 103 | | 101 | | 102 | |
| zero | |  | | --- | | -100 | | -60 | | -30 | | -20 | | |  | | --- | | -10 | | -5 | | 0 | | 90 | | |  | | --- | | 10 | | 20 | | 50 | | 100 | | |  | | --- | | 100 | | 103 | | 101 | | 102 | |
| mid | |  | | --- | | -100 | | -60 | | -30 | | -20 | | |  | | --- | | -10 | | -5 | | 0 | | 90 | | |  | | --- | | 10 | | 20 | | 50 | | 100 | | |  | | --- | | 100 | | 103 | | 101 | | 102 | |
| mean | |  | | --- | | -100 | | -60 | | -30 | | -20 | | |  | | --- | | -10 | | -5 | | 0 | | 90 | | |  | | --- | | 10 | | 20 | | 50 | | 100 | | |  | | --- | | 100 | | 103 | | 101 | | 102 | |
| 99 | |  | | --- | | -100 | | -60 | | -30 | | -20 | | |  | | --- | | -10 | | -5 | | 0 | | 90 | | |  | | --- | | 10 | | 20 | | 50 | | 100 | | |  | | --- | | 100 | | 103 | | 101 | | 102 | |

## 스타일 공유하기

어떤 DataFrame을 위해 멋진 스타일을 만들었고, 이제 같은 스타일을 두 번째 DataFrame에 적용하고 싶다고 해 봅시다. `df1.style.export`로 스타일을 내보내고, 두 번째 DataFrame에서 `df1.style.set`으로 가져오세요

```text
[59]:
```

```ipython3
style1 = (
    df2.style.map(style_negative, props="color:red;")
    .map(lambda v: "opacity: 20%;" if (v < 0.3) and (v > -0.3) else None)
    .set_table_styles([{"selector": "th", "props": "color: blue;"}])
    .hide(axis="index")
)
style1
```

```text
[59]:
```

| A | B | C | D |
| --- | --- | --- | --- |
| 0.125730 | -0.132105 | nan | 0.104900 |
| -0.535669 | 0.361595 | 1.304000 | 0.947081 |
| -0.703735 | -1.265421 | -0.623274 | 0.041326 |
| -2.325031 | -0.218792 | -1.245911 | -0.732267 |
| -0.544259 | -0.316300 | 0.411631 | nan |
| -0.128535 | 1.366463 | -0.665195 | 0.351510 |
| 0.903470 | 0.094012 | -0.743499 | -0.921725 |
| -0.457726 | 0.220195 | -1.009618 | -0.209176 |
| -0.159225 | 0.540846 | 0.214659 | 0.355373 |
| -0.653829 | -0.129614 | 0.783975 | 1.493431 |

```text
[60]:
```

```ipython3
style2 = df3.style
style2.use(style1.export())
style2
```

```text
[60]:
```

| c1 | c2 | c3 | c4 |
| --- | --- | --- | --- |
| -0.701718 | 0.469227 | -0.334537 | 0.028840 |
| -2.904423 | 0.181045 | -0.366432 | 1.440390 |
| -1.892827 | -0.483909 | 1.364725 | 0.645419 |
| -0.067925 | 0.286185 | 0.174025 | -1.096230 |

스타일이 데이터를 인식하더라도 공유할 수 있다는 점에 주목하세요. 스타일은 `use`된 새 DataFrame에서 다시 평가됩니다.

## 한계

- DataFrame만 지원합니다(`Series.to_frame().style`을 사용하세요)
- 인덱스와 열이 고유할 필요는 없지만, 특정 스타일링 함수는 고유한 인덱스에서만 동작할 수 있습니다.
- 큰 repr이 없고 구성 성능이 좋지 않습니다. 다만 몇 가지 [HTML 최적화](#optimization)가 있습니다
- 스타일만 적용할 수 있으며, 서브클래싱을 통하지 않고는 새 HTML 엔티티를 삽입할 수 없습니다.

## 그 밖의 재미있고 유용한 것들

다음은 몇 가지 흥미로운 예제입니다.

### 위젯

`Styler`는 위젯과 꽤 잘 상호 작용합니다. 노트북을 직접 실행하지 않고 온라인에서 보고 있다면 색상 팔레트를 대화형으로 조정하는 경험을 놓치고 있는 것입니다.

```text
[61]:
```

```ipython3
from ipywidgets import widgets

@widgets.interact
def f(h_neg=(0, 359, 1), h_pos=(0, 359), s=(0.0, 99.9), l_post=(0.0, 99.9)):
    return df2.style.background_gradient(
        cmap=sns.palettes.diverging_palette(
            h_neg=h_neg, h_pos=h_pos, s=s, l=l_post, as_cmap=True
        )
    )
```

|  | A | B | C | D |
| --- | --- | --- | --- | --- |
| 0 | 0.125730 | -0.132105 | nan | 0.104900 |
| 1 | -0.535669 | 0.361595 | 1.304000 | 0.947081 |
| 2 | -0.703735 | -1.265421 | -0.623274 | 0.041326 |
| 3 | -2.325031 | -0.218792 | -1.245911 | -0.732267 |
| 4 | -0.544259 | -0.316300 | 0.411631 | nan |
| 5 | -0.128535 | 1.366463 | -0.665195 | 0.351510 |
| 6 | 0.903470 | 0.094012 | -0.743499 | -0.921725 |
| 7 | -0.457726 | 0.220195 | -1.009618 | -0.209176 |
| 8 | -0.159225 | 0.540846 | 0.214659 | 0.355373 |
| 9 | -0.653829 | -0.129614 | 0.783975 | 1.493431 |

### 확대

```text
[62]:
```

```ipython3
def magnify():
    return [
        {"selector": "th", "props": [("font-size", "4pt")]},
        {"selector": "td", "props": [("padding", "0em 0em")]},
        {"selector": "th:hover", "props": [("font-size", "12pt")]},
        {
            "selector": "tr:hover td:hover",
            "props": [("max-width", "200px"), ("font-size", "12pt")],
        },
    ]
```

```text
[63]:
```

```ipython3
cmap = sns.diverging_palette(5, 250, as_cmap=True)
bigdf = pd.DataFrame(np.random.default_rng(25).standard_normal((20, 25))).cumsum()

bigdf.style.background_gradient(cmap, axis=1).set_properties(
    **{"max-width": "80px", "font-size": "1pt"}
).set_caption("Hover to magnify").format(precision=2).set_table_styles(magnify())
```

```text
[63]:
```

Hover to magnify

|  | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 0.35 | -0.00 | -0.53 | -2.28 | 0.02 | 0.93 | 1.04 | -0.54 | 2.23 | 1.94 | -0.23 | -0.16 | 0.96 | -0.25 | 0.22 | 1.22 | 1.19 | -0.53 | -0.46 | -0.55 | -0.01 | 0.07 | -0.39 | 0.77 | 0.05 |
| 1 | 0.37 | -1.97 | -1.92 | -2.97 | 0.38 | 0.06 | 2.60 | -0.39 | 2.49 | 2.06 | 0.26 | 0.77 | 0.41 | 1.31 | -0.55 | 1.74 | 0.98 | -0.70 | 0.21 | -0.35 | 1.59 | -0.43 | 0.13 | 1.36 | 2.16 |
| 2 | 1.98 | -1.27 | -0.24 | -2.12 | -0.40 | 0.39 | 3.83 | -0.91 | 4.01 | 2.42 | -0.36 | 1.23 | -1.16 | 0.62 | -1.60 | 2.24 | -0.04 | -2.26 | 0.52 | -0.83 | 0.87 | -1.03 | 1.17 | 1.53 | 1.41 |
| 3 | 4.78 | -0.78 | 1.67 | -1.07 | 0.96 | -0.48 | 3.26 | -0.27 | 3.93 | 2.50 | 0.72 | -1.07 | -1.49 | 2.16 | -2.07 | 2.28 | 0.34 | -1.94 | 0.83 | -1.76 | 1.20 | -1.63 | 2.75 | 0.90 | 1.67 |
| 4 | 4.58 | 0.35 | 1.79 | -0.36 | 0.40 | -0.86 | 2.31 | -0.44 | 3.65 | 1.36 | -0.53 | -0.91 | -1.67 | 1.45 | -2.99 | 1.17 | 0.44 | -2.48 | 0.20 | -2.32 | 0.73 | -1.94 | 2.84 | -0.86 | 1.41 |
| 5 | 3.38 | -0.02 | 3.04 | -2.28 | -0.89 | -1.38 | 0.01 | 1.95 | 3.01 | 2.98 | -0.62 | 0.27 | -0.86 | 1.15 | -2.49 | 0.51 | -0.04 | -0.99 | -0.67 | -3.24 | 3.28 | -2.33 | 3.14 | 0.78 | 0.92 |
| 6 | 2.81 | 1.80 | 3.02 | -2.01 | -1.23 | -0.85 | -1.57 | 2.12 | 4.01 | 3.94 | -1.13 | 0.91 | 1.28 | 1.27 | -1.81 | 0.15 | -1.77 | -0.25 | -1.63 | -3.94 | 3.34 | -2.35 | 3.01 | 1.90 | 1.05 |
| 7 | 2.85 | 0.72 | 3.92 | -3.29 | -3.49 | -1.67 | -0.87 | 2.46 | 5.28 | 4.34 | -0.76 | 1.24 | 0.64 | 0.81 | -2.27 | 0.34 | -2.71 | -0.67 | -1.35 | -4.01 | 3.06 | -2.55 | 1.78 | 0.54 | 0.25 |
| 8 | 3.80 | 1.51 | 4.19 | -2.67 | -2.71 | -4.04 | -1.42 | 3.30 | 7.04 | 4.52 | 0.96 | 2.40 | 0.78 | -0.24 | -3.28 | 0.28 | -2.51 | -0.74 | -0.74 | -3.44 | 3.11 | -2.12 | 2.07 | -1.35 | -1.03 |
| 9 | 4.11 | 2.27 | 4.29 | -2.97 | -2.50 | -3.58 | -1.25 | 1.32 | 7.36 | 5.25 | 1.08 | 4.60 | -0.64 | -2.05 | 0.09 | -0.72 | -4.96 | -1.31 | 0.09 | -4.16 | 2.68 | -1.37 | 4.02 | -0.59 | -0.72 |
| 10 | 3.67 | 3.02 | 7.08 | -4.10 | -3.57 | -3.95 | -0.53 | 1.94 | 7.14 | 4.78 | 2.44 | 5.06 | 0.69 | -2.28 | 1.23 | -1.56 | -2.90 | -1.71 | -0.27 | -3.72 | 2.50 | -1.97 | 4.47 | -1.23 | 1.21 |
| 11 | 2.98 | 3.85 | 6.33 | -5.84 | -5.90 | -3.91 | -1.94 | 2.08 | 6.33 | 4.70 | 2.41 | 6.84 | 0.50 | -3.68 | -1.10 | -0.67 | -2.80 | -0.28 | -1.88 | -3.91 | 1.67 | -1.48 | 4.15 | 0.17 | 0.79 |
| 12 | 2.76 | 3.21 | 6.80 | -4.75 | -5.36 | -4.53 | -3.00 | 1.17 | 6.52 | 4.20 | 2.25 | 7.97 | 0.98 | -3.45 | -1.59 | -0.86 | -3.09 | -0.24 | -2.08 | -3.73 | 1.03 | -0.18 | 4.54 | 0.48 | 1.69 |
| 13 | 1.69 | 2.02 | 5.31 | -5.51 | -4.79 | -4.34 | -1.42 | -0.24 | 6.96 | 2.92 | 0.97 | 6.70 | 2.18 | -3.38 | -0.33 | -0.77 | -2.39 | 0.42 | -1.53 | -3.59 | 1.98 | 0.01 | 4.61 | 0.52 | 1.11 |
| 14 | 0.17 | 1.26 | 7.10 | -5.35 | -5.81 | -4.61 | -0.45 | 1.61 | 5.10 | 1.31 | -1.18 | 6.09 | 1.25 | -2.23 | 0.32 | -1.33 | -0.08 | -0.19 | -1.21 | -2.83 | 0.97 | 0.13 | 4.89 | 0.36 | 1.83 |
| 15 | 0.01 | 0.61 | 7.94 | -5.85 | -5.35 | -5.10 | 0.14 | 1.76 | 3.89 | 1.72 | -1.61 | 7.86 | 0.71 | -1.38 | -1.95 | -1.84 | -1.88 | -0.14 | -2.02 | -1.45 | 1.68 | 1.62 | 3.97 | -1.88 | 1.80 |
| 16 | 1.42 | 0.91 | 9.86 | -6.10 | -6.02 | -4.56 | 1.24 | 1.38 | 3.25 | 1.05 | 0.38 | 5.77 | 1.92 | -1.51 | -0.36 | -1.01 | -3.01 | 0.10 | -2.50 | -1.99 | 0.29 | 2.91 | 2.07 | -1.64 | 3.87 |
| 17 | 1.94 | 2.55 | 10.78 | -4.77 | -6.87 | -4.38 | 1.74 | 1.63 | 2.34 | 0.06 | 0.41 | 6.21 | 2.20 | -3.13 | -0.88 | -1.57 | -2.59 | -0.76 | -2.38 | -3.21 | -0.11 | 3.62 | 2.91 | -2.87 | 3.98 |
| 18 | 1.27 | 4.45 | 11.25 | -4.68 | -4.93 | -7.30 | 0.92 | 2.30 | 2.34 | 0.52 | -0.15 | 6.01 | 2.52 | -1.89 | 1.37 | -2.65 | -1.98 | -2.85 | -2.78 | -2.81 | -0.86 | 3.93 | 2.83 | -1.04 | 4.17 |
| 19 | 0.72 | 2.89 | 10.94 | -3.85 | -2.50 | -7.04 | 0.77 | 2.27 | 2.83 | 1.63 | 0.94 | 6.26 | 3.07 | -1.99 | 2.65 | -4.04 | -0.91 | -2.69 | -2.70 | -2.49 | -0.86 | 3.16 | 2.88 | -0.85 | 4.54 |

### 고정 머리글

노트북에 큰 행렬이나 DataFrame을 표시하면서 열과 행 머리글을 항상 보고 싶다면, 테이블 스타일 CSS를 조작하는 [.set_sticky](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.set_sticky.html) 메서드를 사용할 수 있습니다.

```text
[64]:
```

```ipython3
bigdf = pd.DataFrame(np.random.default_rng().standard_normal((16, 100)))
bigdf.style.set_sticky(axis="index")
```

```text
[64]:
```

|  | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 | 25 | 26 | 27 | 28 | 29 | 30 | 31 | 32 | 33 | 34 | 35 | 36 | 37 | 38 | 39 | 40 | 41 | 42 | 43 | 44 | 45 | 46 | 47 | 48 | 49 | 50 | 51 | 52 | 53 | 54 | 55 | 56 | 57 | 58 | 59 | 60 | 61 | 62 | 63 | 64 | 65 | 66 | 67 | 68 | 69 | 70 | 71 | 72 | 73 | 74 | 75 | 76 | 77 | 78 | 79 | 80 | 81 | 82 | 83 | 84 | 85 | 86 | 87 | 88 | 89 | 90 | 91 | 92 | 93 | 94 | 95 | 96 | 97 | 98 | 99 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | -0.375484 | -1.560362 | -0.779624 | 1.965628 | 0.880333 | 1.368510 | -0.857727 | 0.169821 | -0.131891 | -1.712875 | -0.572000 | 0.732959 | 0.294775 | 0.101702 | -1.562619 | 0.204425 | -0.533576 | -1.415100 | 0.047307 | 2.050961 | 0.221930 | 1.687810 | 0.011113 | 1.066620 | 0.561430 | -0.248496 | 0.237454 | 1.860004 | -0.600148 | -0.056278 | 2.082201 | 1.599549 | 1.822886 | -1.558489 | 0.020764 | -1.295788 | -2.684057 | 0.746800 | 0.267846 | 0.732937 | -2.102588 | 0.446149 | 2.542907 | -0.840525 | -1.259587 | 1.109809 | -0.464116 | 0.875201 | -0.084632 | -1.342287 | 0.062040 | -0.826516 | -0.688917 | -0.646798 | 0.618943 | -0.532751 | -1.836491 | -0.266589 | -1.361266 | -0.277247 | -0.521833 | 0.807013 | 0.607400 | 1.428693 | 0.777578 | 0.500797 | -0.726323 | 0.047846 | 0.568406 | -0.283767 | -0.212304 | -0.295274 | 1.364728 | 1.577093 | -0.244491 | 1.009662 | 3.140385 | 0.253485 | -0.329584 | -0.854498 | -1.288038 | -0.338526 | -0.519557 | 0.419242 | 1.513026 | 1.773426 | 0.734273 | 0.208615 | 1.416795 | -1.137158 | -1.675199 | 1.064373 | 0.626483 | 0.215796 | 1.317787 | -0.639494 | 0.264127 | -0.207930 | 0.175121 | -0.465466 |
| 1 | 1.306602 | -0.438584 | 0.757464 | 0.213950 | -0.556264 | 0.608955 | -0.797629 | -0.108887 | -0.975905 | 0.842050 | -0.825623 | -1.435328 | 0.195554 | 0.207415 | 0.499228 | 0.455588 | 0.749420 | -0.483847 | 0.565601 | 3.427372 | -0.202767 | -0.222392 | -0.465585 | 0.923776 | -0.385510 | 0.702111 | -0.979203 | -0.648306 | 1.150183 | -1.303033 | -0.305187 | -0.132432 | -0.500269 | -0.510908 | 0.668015 | 0.002401 | 1.020527 | 1.735233 | -1.187065 | 1.916365 | -0.119063 | 0.216400 | 0.390327 | 2.279117 | -0.171073 | 0.114810 | 0.602216 | -0.528671 | -1.306988 | -1.134190 | 0.678564 | 1.019344 | -0.181667 | -0.447138 | -2.000107 | 0.407039 | -1.858440 | 0.964959 | 0.420224 | -0.935059 | 0.673344 | -0.027717 | -0.134275 | -0.341416 | -1.462336 | -0.003560 | -0.313824 | 0.116182 | 1.119785 | 1.146882 | 1.058261 | 1.165944 | -1.027471 | -0.479299 | 0.412058 | -2.107643 | 1.234594 | -0.290628 | -0.124036 | 1.277652 | 0.818267 | 1.023205 | 0.944396 | -0.498060 | -0.063877 | -1.019810 | 0.715059 | 0.902155 | -0.604293 | 0.556657 | -1.509195 | -1.643942 | -1.270299 | -0.990831 | 0.621777 | -0.313728 | 0.891913 | -0.235695 | 2.532282 | -0.202519 |
| 2 | 1.175659 | -1.838021 | 0.024101 | -0.613818 | -1.523018 | 0.182762 | -1.642208 | -0.273319 | 1.116729 | 0.430197 | 0.210303 | 0.415039 | 0.464253 | 0.104747 | 1.270654 | -0.537495 | 0.084854 | -0.044769 | -0.228252 | -0.593000 | 0.826025 | -0.444713 | 0.211796 | -1.804375 | -0.133684 | -0.752700 | -0.493450 | 0.138372 | -1.561976 | 1.249938 | 0.054324 | 0.859846 | -0.098921 | -1.781272 | -3.314823 | -0.554095 | -0.610755 | -0.148964 | -0.838022 | -0.658267 | 1.044766 | -0.149746 | -0.551732 | 1.904032 | 1.325358 | -1.467660 | -0.262407 | -0.647781 | -1.084223 | 1.084151 | 1.046395 | -0.778128 | 1.826241 | -0.532986 | -1.176371 | -0.265881 | 0.220108 | -0.467885 | -1.642546 | 0.137506 | -0.457237 | -0.388825 | -0.822223 | -1.286890 | 0.093303 | -0.802846 | 0.372621 | -1.854317 | -0.159702 | -0.719306 | 0.030469 | -1.018079 | -0.541816 | -0.269705 | -1.146377 | 0.928263 | -0.085355 | 0.679825 | 0.138965 | -2.039896 | 1.802304 | 0.298439 | -2.648823 | -0.663237 | 1.744228 | -0.039055 | -2.499673 | 1.919486 | 0.263110 | 0.275779 | -0.174559 | 1.626625 | -0.062769 | -0.078016 | -0.007624 | 0.408067 | -1.496522 | -0.509813 | 0.575880 | -0.968972 |
| 3 | 0.854185 | 0.822989 | -0.009081 | -0.678659 | -0.467497 | 0.254865 | -0.203730 | 0.638394 | -0.345683 | 0.092180 | -0.809886 | -0.748338 | -0.204979 | 1.592776 | 0.730567 | -0.282153 | 0.092431 | 0.807343 | -1.942183 | -0.522671 | 0.233831 | -0.698743 | -0.615535 | -0.967182 | 0.917026 | -0.210709 | 1.842003 | -0.464295 | 1.247690 | -0.451033 | 0.015091 | -0.609793 | -0.946981 | 1.003490 | 0.374218 | 0.259775 | 0.647918 | -1.603908 | 0.802712 | -0.180602 | -1.512369 | 0.280906 | 1.818821 | -0.141175 | 0.361073 | -0.803744 | 0.033872 | 0.644449 | -0.504286 | 0.414866 | 0.135527 | -0.566277 | -0.788781 | 0.522665 | 0.779777 | -1.027497 | 1.525274 | 0.708527 | 2.101590 | 0.210333 | -0.172272 | -1.465596 | -0.984106 | -2.312848 | 0.324373 | 1.255711 | -1.775693 | 0.395808 | 1.741593 | -0.977710 | 0.865187 | -0.027625 | 0.871958 | 0.417196 | -0.296176 | 0.488483 | 0.725934 | 0.469319 | -0.434492 | 0.013477 | -1.139970 | 0.682888 | 0.545923 | 0.662846 | -0.598605 | 0.987719 | -0.056015 | -0.119081 | 0.205106 | 0.854805 | -1.605989 | -1.101168 | 0.252116 | -0.351050 | 0.098806 | -1.914571 | 1.700179 | 0.473463 | 0.008086 | -0.338789 |
| 4 | -0.381376 | -0.003091 | 0.203846 | 0.308957 | 0.856419 | -0.214286 | -1.310587 | 0.352610 | 0.791509 | 0.655781 | -0.812997 | 0.927925 | 0.110756 | 1.242048 | -2.590049 | 1.204094 | -0.511718 | -0.087798 | 0.882249 | 0.921918 | -0.211741 | -0.041127 | 0.408724 | 0.063751 | 1.033396 | 0.325898 | 0.392554 | -0.906926 | -0.893958 | 0.101766 | 1.739852 | -0.659910 | 1.375661 | 1.451442 | 0.175423 | -0.910497 | -1.702221 | 1.369739 | -0.083810 | -0.400917 | 0.153858 | -1.207760 | 0.141220 | -0.195771 | -0.778608 | -0.324721 | -1.411354 | -1.393818 | 1.402250 | -0.194732 | -0.732505 | 1.045018 | 1.344862 | 0.993483 | 1.090244 | -0.104246 | 0.048522 | 0.723895 | 0.249976 | -0.849337 | -2.316339 | -0.801842 | 0.455671 | 1.689661 | 0.140249 | 0.347981 | 0.451206 | -0.365892 | 1.076722 | -0.698443 | -0.194036 | 0.840969 | -0.845267 | -1.608380 | -0.442743 | -1.740210 | 2.448876 | 0.593126 | 1.006122 | -0.536514 | 0.720595 | -0.298028 | 1.061558 | 0.205363 | 0.977553 | 0.561280 | -1.161830 | -0.472597 | -1.019709 | 1.575264 | 0.420831 | -0.868819 | 1.261655 | -0.044682 | 1.263482 | -1.836921 | 0.087075 | -0.098850 | 2.057551 | -1.171303 |
| 5 | -0.313450 | 0.178964 | -0.639593 | 0.609230 | 1.129453 | -1.222107 | 0.861718 | 0.607693 | -0.845254 | 1.380331 | 1.433094 | 0.633455 | 1.168604 | -0.757451 | -1.305778 | -0.355054 | 0.019778 | -0.493231 | 0.155679 | 0.587778 | 0.942069 | 0.457615 | 0.161924 | 0.545142 | -0.458685 | -1.472541 | -0.118789 | -0.956729 | -1.106039 | 0.035846 | -0.086235 | -0.568012 | -1.545260 | -1.686355 | -0.207508 | 0.821472 | -0.116355 | -0.231742 | -1.279038 | 0.111629 | 0.355791 | 0.143869 | 3.083978 | 1.863195 | -0.093059 | 0.084284 | 1.330798 | 0.001045 | -0.262464 | 0.311092 | -0.194448 | 0.274580 | -0.438415 | 0.424759 | -1.136654 | 0.098436 | -0.681477 | 1.077476 | -0.639696 | 1.672279 | -0.343563 | 0.339388 | 1.860311 | 0.352175 | -0.193312 | -0.912148 | 0.400402 | 0.264435 | 1.514043 | 1.643273 | -1.046252 | -1.132858 | -0.678198 | -1.291662 | 0.218173 | 0.136629 | -0.793933 | -2.081982 | 0.810040 | 1.250298 | -1.872061 | -1.632747 | -0.542694 | -0.861361 | 0.435512 | 1.590421 | -0.464632 | 0.192020 | -0.876978 | -0.280773 | -0.481501 | -0.446779 | -1.366648 | 1.091546 | 1.157736 | -0.458353 | 0.636027 | -0.268512 | -1.726167 | -0.706713 |
| 6 | -1.411406 | -0.242386 | -0.259812 | -1.003956 | -0.808982 | 0.899848 | 0.329237 | 0.216483 | -0.381112 | 0.740838 | 0.314941 | -1.319865 | -0.099929 | -0.066489 | -0.620330 | 0.447677 | -0.002281 | -0.984468 | -0.398960 | 0.309179 | -0.060624 | 0.860959 | -0.459388 | -0.190942 | -1.657547 | -0.732025 | 0.917905 | -1.257578 | 1.046706 | 0.034417 | -1.021292 | 1.415550 | 0.781965 | 1.243422 | -1.973072 | 1.695802 | 0.555610 | -1.333706 | 0.701239 | -0.398607 | 0.616477 | -0.675092 | -0.056549 | -0.287841 | -0.132808 | -0.383856 | -0.955790 | 0.499116 | -1.250597 | 1.373110 | 0.259968 | -0.587033 | 0.344345 | 0.897738 | -0.381932 | 0.026276 | -0.907456 | 1.827235 | -0.994223 | -1.156476 | 1.383305 | -0.121405 | 0.912215 | -0.598989 | -1.577749 | 1.116089 | -1.235269 | 0.149476 | -1.491259 | -0.041546 | 0.387598 | -1.093595 | -0.916879 | 0.801787 | -1.393669 | -0.331842 | 0.945192 | 0.006868 | -0.037676 | -0.246686 | -1.520714 | 0.091585 | -0.968862 | 0.415575 | -1.554272 | 1.071640 | -0.154801 | -0.844817 | -0.833477 | -0.811328 | 0.519819 | -0.589374 | -0.343596 | 0.171067 | -0.315574 | -0.097047 | 0.091401 | -2.136433 | 1.678438 | 0.666269 |
| 7 | 0.933033 | 0.490599 | -0.144097 | -0.063714 | 0.274690 | 0.477724 | -0.756220 | -0.073778 | -0.925209 | 0.492742 | -1.945419 | 1.164978 | 0.159572 | 0.979961 | 0.517839 | -0.349094 | -1.880143 | -0.598015 | 0.529705 | 0.937681 | -2.039408 | 1.236974 | -3.199615 | 0.470235 | 0.242944 | -1.708524 | 0.772078 | -0.272912 | 0.894184 | -1.407348 | 0.665458 | 0.324681 | 0.123441 | 0.152827 | 2.168114 | -1.826657 | -1.235389 | 0.038585 | 0.024028 | 1.398425 | -0.235507 | 0.132776 | 0.712658 | -0.395979 | -0.863186 | 0.457064 | -0.818207 | 0.749390 | -0.340041 | -0.533931 | 2.326385 | 1.024768 | 1.797251 | 0.947823 | -1.333034 | -0.594014 | 0.673679 | 0.836756 | 1.041617 | 0.245126 | 0.842261 | -0.726955 | 0.792494 | 1.190222 | -0.315714 | -0.267434 | 1.982858 | 0.579360 | 1.113284 | 0.948094 | -0.001473 | -0.414224 | -0.735487 | -1.308814 | 0.355157 | -0.660735 | -0.210568 | -0.077343 | 0.413231 | 0.226772 | 1.664902 | 0.130952 | -0.189856 | 1.562008 | -1.052998 | 0.574446 | 1.138583 | 0.113960 | -0.504802 | -0.303842 | 0.799869 | 0.681883 | 1.840747 | 0.381826 | -0.786307 | -0.374267 | 1.771169 | -0.824664 | -1.026859 | -0.112904 |
| 8 | 0.795909 | -0.480365 | -0.263038 | 2.391485 | -1.357128 | -0.410611 | 1.727841 | 0.232264 | 0.264477 | 2.473886 | 0.091993 | -0.410912 | -0.176476 | 0.601425 | -0.210718 | -1.731256 | -0.499271 | -0.255195 | 0.063771 | -0.912425 | 0.498813 | -1.008844 | -1.051762 | -0.722193 | -0.033195 | 0.857448 | 0.713491 | -0.667984 | 1.173386 | -0.304746 | 0.133579 | 1.168329 | 0.589648 | -0.526903 | 0.048773 | 0.449847 | -0.085986 | -0.715559 | -0.258173 | 1.210971 | 1.131434 | -1.838114 | -0.321935 | -1.475487 | -3.119661 | 0.162814 | 1.218257 | 1.294696 | -0.276383 | 1.135020 | 0.971349 | 1.519659 | -0.230786 | -0.033197 | -0.625549 | -1.775881 | -0.429091 | 0.326450 | -0.027984 | 0.341988 | -0.523565 | 0.030727 | 1.221052 | 0.133369 | -1.298414 | -0.777046 | 1.067559 | 0.237975 | -0.290932 | 0.442618 | -1.214601 | -0.230092 | 0.700968 | 0.920326 | 1.454315 | -0.508245 | -0.817870 | 0.354330 | 1.922613 | -0.032869 | 0.518079 | 1.426438 | -0.788612 | 0.051500 | 0.155212 | -0.156480 | 0.848021 | -0.882034 | 0.229477 | 0.249271 | 0.444429 | 1.441402 | 1.685687 | 0.803572 | 0.140964 | -0.053649 | -0.056123 | 0.041309 | 0.654992 | 1.365226 |
| 9 | 0.504737 | -0.708665 | 0.558975 | -0.196984 | 1.002530 | -0.375311 | -0.643155 | -0.252633 | 0.857173 | -0.406407 | -0.055871 | -0.833956 | -1.522015 | 1.511706 | -1.898387 | -0.637866 | -0.572130 | -0.029154 | -0.098278 | -0.693398 | -1.713944 | -0.217504 | 0.389373 | 1.020471 | -2.181905 | 0.420496 | 0.105685 | -1.774189 | 0.205094 | -0.553986 | 0.381554 | -0.757790 | -0.171942 | 1.907541 | 1.708979 | -1.088153 | -0.848125 | 1.015689 | 2.428553 | 0.921458 | 0.015912 | 0.368434 | 0.330604 | 2.709465 | -1.317651 | -0.304573 | -1.454025 | 0.722303 | 0.414211 | 2.558099 | 0.476856 | -0.371562 | -0.490241 | -0.079635 | -0.177123 | 0.653186 | 2.580770 | -0.970238 | -1.133386 | 0.494677 | -0.322775 | 1.044918 | -0.175694 | 1.278153 | -0.661029 | 1.030919 | 1.140822 | 1.202532 | -1.201286 | -0.245462 | 1.389625 | -2.504611 | 1.518078 | -1.409075 | 1.664115 | -1.505310 | -0.045082 | -1.506359 | -0.456025 | 0.230858 | -0.520436 | 0.981792 | -0.160603 | -1.330769 | 1.387186 | -1.228329 | -0.063493 | 0.392427 | -1.674641 | 0.516113 | -0.785030 | 1.089052 | -1.061613 | -1.095643 | 0.787098 | 0.328432 | -0.505559 | -2.393999 | 0.439537 | -0.924115 |
| 10 | 0.236464 | -0.225501 | 0.458885 | 0.860560 | 0.613578 | 0.439281 | -0.212147 | 1.453184 | -1.005914 | -0.800227 | -0.586296 | -0.095779 | -0.545780 | 0.611670 | -1.251438 | -0.266261 | -0.285800 | -0.193670 | -1.430490 | 0.865916 | 1.084348 | 0.630543 | 1.852667 | -0.152863 | 0.305056 | -1.686317 | 0.235655 | -0.523258 | 0.780644 | -0.762559 | -0.105186 | 0.406522 | 0.506566 | -1.344267 | -1.618025 | 1.168010 | 0.267052 | 1.250927 | 0.085877 | -0.334282 | -0.336818 | -2.267134 | 0.223953 | 0.582971 | -2.069325 | 0.083557 | -0.190051 | 1.070370 | 0.235082 | 0.698206 | -0.985985 | -2.113007 | 1.966694 | 1.748699 | -0.374483 | 0.836359 | 0.431041 | 1.053618 | -0.098779 | 0.968534 | 0.242225 | 0.676055 | 0.356041 | 0.693282 | -0.556370 | 0.367841 | -0.374176 | 0.962861 | 0.223004 | 0.767444 | 1.240059 | 0.188099 | -0.550868 | -0.970062 | 0.140230 | -0.320096 | 0.334144 | 0.622367 | 0.982929 | 1.126765 | -0.108919 | -1.390436 | 0.943709 | 1.396280 | -0.192334 | 2.222334 | 0.015348 | -0.779542 | -1.183571 | 0.175226 | -0.597466 | 0.901086 | -0.505957 | -0.184847 | -1.150855 | -0.849445 | -1.182969 | -0.771536 | 0.180670 | -1.871776 |
| 11 | 0.425179 | 0.502063 | 0.344174 | -2.159600 | -0.797853 | -0.542780 | 0.234457 | 1.115151 | -0.238054 | 0.898914 | -0.432408 | 0.887573 | -0.307135 | -0.661016 | 0.712312 | -0.566206 | 0.725652 | 0.704844 | 0.846851 | -0.844158 | -2.321037 | -1.528589 | 0.092241 | 1.190981 | -0.094569 | 0.984574 | -1.041418 | 0.135770 | -1.952825 | -0.720798 | -0.754066 | -0.196130 | 0.188867 | -0.765040 | -1.250821 | 0.049072 | 0.982965 | 1.623612 | -1.559347 | 1.020710 | -1.544274 | 1.887325 | 1.720344 | 1.489182 | 1.344101 | -0.342925 | 0.644210 | -0.208782 | -0.569341 | -0.457765 | 0.085305 | -0.411903 | 1.150911 | -0.120766 | -1.379008 | -0.588406 | 0.480103 | -0.515367 | 0.889479 | -0.260452 | 0.445128 | 0.334497 | 0.251873 | 0.592968 | -1.196695 | 0.806222 | -0.232107 | 0.055057 | 0.818523 | -1.498746 | -0.294527 | -0.153048 | 1.111674 | -0.026104 | 0.706688 | -0.042544 | 0.051270 | 0.767066 | -0.672794 | 1.612994 | -1.996605 | 0.634365 | -1.177997 | -0.096044 | -0.352876 | -0.446781 | 0.541209 | -0.287568 | -1.434333 | -1.747530 | 0.288358 | 2.101609 | 0.246996 | -2.624488 | 0.287105 | -0.921525 | 1.719454 | 1.571311 | -0.559287 | 0.746932 |
| 12 | 0.880453 | -0.875383 | 0.568665 | -0.674217 | 0.545661 | -0.135993 | -0.754019 | -0.456851 | -0.260124 | -0.272003 | 0.593415 | -0.349228 | -0.357454 | -0.107266 | -0.950024 | -1.978537 | 0.393269 | -0.080036 | -0.091971 | 1.820500 | -1.369451 | -0.933453 | -2.087340 | -0.696963 | -0.649386 | -1.177948 | 0.574916 | -0.496841 | -0.553769 | 0.392577 | -0.888200 | -0.658113 | 0.612985 | 1.773812 | 0.632360 | 0.209324 | -0.523424 | 0.733087 | -0.599281 | -0.555804 | -1.480524 | 0.045312 | -0.009395 | 0.487327 | 1.759921 | -1.424495 | -0.728098 | -0.468747 | 0.837537 | 0.265737 | 1.454417 | 0.292668 | 1.744643 | -1.967571 | -0.792555 | -1.890748 | 0.318072 | 0.277435 | -0.115531 | 0.174342 | 1.933609 | 1.147486 | 0.591764 | -0.558300 | 0.352442 | -0.103734 | -0.091050 | -0.928220 | -0.719529 | -0.288191 | -0.712636 | -1.461745 | -0.710876 | -0.011978 | 0.315800 | -0.988556 | 0.466944 | -2.644067 | -0.331433 | 1.560037 | -0.094210 | -1.039979 | 1.329288 | 0.756792 | -0.084700 | 0.845528 | 1.368311 | -1.481829 | 0.367007 | -0.244691 | -0.934487 | -0.367687 | -0.208480 | -0.069008 | -0.466615 | 0.919771 | -0.242246 | 0.178615 | 0.486132 | 0.492027 |
| 13 | -0.225172 | 1.475394 | -0.422715 | 0.198052 | 0.767112 | 0.736330 | -1.081234 | -1.462387 | 1.977659 | -0.406247 | 0.240194 | 0.482867 | -0.869659 | 0.524486 | 0.477372 | 0.679857 | -0.536476 | -1.081676 | 0.322082 | -0.057977 | -1.051470 | 0.269045 | 0.627518 | 0.803016 | -0.481742 | 1.318325 | -1.150571 | -0.179936 | 0.149599 | 0.315014 | 1.201404 | 0.520644 | 0.133545 | -0.277727 | -0.296189 | -0.848913 | 0.325770 | 1.383582 | -0.193797 | 1.213762 | 0.443615 | 1.110783 | 3.457861 | -1.762080 | 0.146048 | -0.305244 | 0.442761 | 0.947239 | 0.478374 | -0.547513 | -1.438895 | 1.451669 | -1.178433 | 0.017968 | -0.229454 | -0.245784 | -0.188913 | 0.152020 | 0.313709 | -0.152245 | 0.673715 | 0.362419 | 0.045459 | 1.673456 | 0.530025 | 0.222602 | 0.676882 | -0.009304 | 0.323786 | 0.099728 | 0.649636 | -0.070556 | -1.216567 | 0.688339 | 0.395539 | -0.687106 | -0.899501 | -0.535185 | -1.815590 | -0.168687 | -1.003038 | 0.263727 | 1.627011 | -1.275967 | -0.005025 | 1.081198 | 0.201531 | 0.535945 | 0.893168 | -0.689108 | -0.140373 | 0.381909 | 1.344973 | 0.168530 | -0.731382 | -0.482722 | 1.813829 | -0.221549 | -1.563086 | -0.724461 |
| 14 | -1.952252 | -0.037432 | -0.804623 | 0.236182 | -0.257451 | 0.462477 | -0.704162 | -1.480054 | -1.013622 | 0.788260 | -0.434391 | -1.537367 | 2.114610 | 0.346063 | 0.901629 | 0.710754 | -1.234659 | -1.225547 | -0.165969 | -0.668852 | -0.144158 | 1.039390 | 1.428934 | -0.353983 | -1.226367 | -0.128760 | 1.353521 | 0.334841 | -0.480375 | 1.049843 | -1.048680 | -1.268664 | -1.078030 | 0.112319 | -0.181771 | 0.275209 | 0.747978 | -0.017400 | -0.262034 | -0.597222 | -1.915668 | -0.554338 | -1.185220 | 0.324893 | -1.539992 | -1.382186 | -0.014294 | -0.577520 | -0.433281 | 0.160721 | 1.250770 | -1.158523 | -1.034245 | -0.116316 | -1.446180 | -0.454507 | 0.590643 | -0.317213 | -0.320573 | 1.703326 | 0.514568 | -0.354801 | 0.610823 | -2.002569 | -0.714235 | 0.585344 | 1.710529 | -0.536655 | 0.188951 | -1.106462 | -0.181435 | 0.628134 | -1.099607 | 0.944427 | 0.309908 | 1.150973 | -0.056017 | -0.695922 | 0.818408 | 0.060943 | 0.381443 | 0.290450 | 0.499667 | -2.579865 | 0.673831 | 1.291925 | -1.390822 | 1.513625 | -0.654990 | 0.769738 | -0.467866 | 0.347630 | -0.953941 | -0.475259 | -1.271441 | 0.967325 | -1.454799 | -0.440511 | -0.035293 | 1.256670 |
| 15 | -0.930499 | 0.296473 | 2.515425 | 0.851348 | 0.289472 | 0.980019 | -0.341729 | -0.066945 | 0.815954 | -0.185224 | 1.016955 | -0.375385 | 0.886444 | -0.189113 | 0.461451 | -0.103064 | 1.085860 | -0.173932 | 0.486925 | 0.209746 | -0.821801 | -1.512145 | 1.630245 | -1.193791 | 2.418614 | 0.019362 | -0.553064 | -0.897046 | -0.932432 | -0.431653 | -0.958937 | 0.388255 | 0.872825 | -1.471760 | -1.057562 | 1.010814 | 0.079484 | 0.380176 | 0.808857 | 0.429851 | -0.849361 | -1.047370 | -0.821776 | 0.526724 | 0.006653 | 1.147496 | -1.451624 | 0.021058 | -0.306067 | 0.486039 | -0.228459 | 1.097796 | -1.634967 | -0.453994 | -0.443280 | 0.208120 | 1.528884 | 1.263432 | 0.974205 | 1.768482 | -0.392597 | 0.607861 | 1.009057 | -1.518680 | -0.863065 | -0.881208 | -0.673588 | 0.435574 | 1.114069 | 0.754795 | 0.466169 | 0.356650 | -0.345756 | 0.728640 | -0.424873 | -1.041780 | 0.007979 | 0.452060 | 0.783585 | 0.636577 | 0.817772 | -0.077005 | 0.248547 | 1.392281 | 0.238476 | 0.602960 | 1.572398 | 0.890621 | 0.364319 | 1.641449 | 0.851760 | 1.978167 | 0.091898 | -1.352323 | -0.823150 | -0.249900 | -0.323598 | -0.791631 | -1.432814 | -0.546944 |

MultiIndex를 고정하거나 특정 레벨만 고정할 수도 있습니다.

```text
[65]:
```

```ipython3
bigdf.index = pd.MultiIndex.from_product([["A", "B"], [0, 1], [0, 1, 2, 3]])
bigdf.style.set_sticky(axis="index", pixel_size=18, levels=[1, 2])
```

```text
[65]:
```

|  |  |  | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 | 25 | 26 | 27 | 28 | 29 | 30 | 31 | 32 | 33 | 34 | 35 | 36 | 37 | 38 | 39 | 40 | 41 | 42 | 43 | 44 | 45 | 46 | 47 | 48 | 49 | 50 | 51 | 52 | 53 | 54 | 55 | 56 | 57 | 58 | 59 | 60 | 61 | 62 | 63 | 64 | 65 | 66 | 67 | 68 | 69 | 70 | 71 | 72 | 73 | 74 | 75 | 76 | 77 | 78 | 79 | 80 | 81 | 82 | 83 | 84 | 85 | 86 | 87 | 88 | 89 | 90 | 91 | 92 | 93 | 94 | 95 | 96 | 97 | 98 | 99 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A | 0 | 0 | -0.375484 | -1.560362 | -0.779624 | 1.965628 | 0.880333 | 1.368510 | -0.857727 | 0.169821 | -0.131891 | -1.712875 | -0.572000 | 0.732959 | 0.294775 | 0.101702 | -1.562619 | 0.204425 | -0.533576 | -1.415100 | 0.047307 | 2.050961 | 0.221930 | 1.687810 | 0.011113 | 1.066620 | 0.561430 | -0.248496 | 0.237454 | 1.860004 | -0.600148 | -0.056278 | 2.082201 | 1.599549 | 1.822886 | -1.558489 | 0.020764 | -1.295788 | -2.684057 | 0.746800 | 0.267846 | 0.732937 | -2.102588 | 0.446149 | 2.542907 | -0.840525 | -1.259587 | 1.109809 | -0.464116 | 0.875201 | -0.084632 | -1.342287 | 0.062040 | -0.826516 | -0.688917 | -0.646798 | 0.618943 | -0.532751 | -1.836491 | -0.266589 | -1.361266 | -0.277247 | -0.521833 | 0.807013 | 0.607400 | 1.428693 | 0.777578 | 0.500797 | -0.726323 | 0.047846 | 0.568406 | -0.283767 | -0.212304 | -0.295274 | 1.364728 | 1.577093 | -0.244491 | 1.009662 | 3.140385 | 0.253485 | -0.329584 | -0.854498 | -1.288038 | -0.338526 | -0.519557 | 0.419242 | 1.513026 | 1.773426 | 0.734273 | 0.208615 | 1.416795 | -1.137158 | -1.675199 | 1.064373 | 0.626483 | 0.215796 | 1.317787 | -0.639494 | 0.264127 | -0.207930 | 0.175121 | -0.465466 |
| 1 | 1.306602 | -0.438584 | 0.757464 | 0.213950 | -0.556264 | 0.608955 | -0.797629 | -0.108887 | -0.975905 | 0.842050 | -0.825623 | -1.435328 | 0.195554 | 0.207415 | 0.499228 | 0.455588 | 0.749420 | -0.483847 | 0.565601 | 3.427372 | -0.202767 | -0.222392 | -0.465585 | 0.923776 | -0.385510 | 0.702111 | -0.979203 | -0.648306 | 1.150183 | -1.303033 | -0.305187 | -0.132432 | -0.500269 | -0.510908 | 0.668015 | 0.002401 | 1.020527 | 1.735233 | -1.187065 | 1.916365 | -0.119063 | 0.216400 | 0.390327 | 2.279117 | -0.171073 | 0.114810 | 0.602216 | -0.528671 | -1.306988 | -1.134190 | 0.678564 | 1.019344 | -0.181667 | -0.447138 | -2.000107 | 0.407039 | -1.858440 | 0.964959 | 0.420224 | -0.935059 | 0.673344 | -0.027717 | -0.134275 | -0.341416 | -1.462336 | -0.003560 | -0.313824 | 0.116182 | 1.119785 | 1.146882 | 1.058261 | 1.165944 | -1.027471 | -0.479299 | 0.412058 | -2.107643 | 1.234594 | -0.290628 | -0.124036 | 1.277652 | 0.818267 | 1.023205 | 0.944396 | -0.498060 | -0.063877 | -1.019810 | 0.715059 | 0.902155 | -0.604293 | 0.556657 | -1.509195 | -1.643942 | -1.270299 | -0.990831 | 0.621777 | -0.313728 | 0.891913 | -0.235695 | 2.532282 | -0.202519 |
| 2 | 1.175659 | -1.838021 | 0.024101 | -0.613818 | -1.523018 | 0.182762 | -1.642208 | -0.273319 | 1.116729 | 0.430197 | 0.210303 | 0.415039 | 0.464253 | 0.104747 | 1.270654 | -0.537495 | 0.084854 | -0.044769 | -0.228252 | -0.593000 | 0.826025 | -0.444713 | 0.211796 | -1.804375 | -0.133684 | -0.752700 | -0.493450 | 0.138372 | -1.561976 | 1.249938 | 0.054324 | 0.859846 | -0.098921 | -1.781272 | -3.314823 | -0.554095 | -0.610755 | -0.148964 | -0.838022 | -0.658267 | 1.044766 | -0.149746 | -0.551732 | 1.904032 | 1.325358 | -1.467660 | -0.262407 | -0.647781 | -1.084223 | 1.084151 | 1.046395 | -0.778128 | 1.826241 | -0.532986 | -1.176371 | -0.265881 | 0.220108 | -0.467885 | -1.642546 | 0.137506 | -0.457237 | -0.388825 | -0.822223 | -1.286890 | 0.093303 | -0.802846 | 0.372621 | -1.854317 | -0.159702 | -0.719306 | 0.030469 | -1.018079 | -0.541816 | -0.269705 | -1.146377 | 0.928263 | -0.085355 | 0.679825 | 0.138965 | -2.039896 | 1.802304 | 0.298439 | -2.648823 | -0.663237 | 1.744228 | -0.039055 | -2.499673 | 1.919486 | 0.263110 | 0.275779 | -0.174559 | 1.626625 | -0.062769 | -0.078016 | -0.007624 | 0.408067 | -1.496522 | -0.509813 | 0.575880 | -0.968972 |
| 3 | 0.854185 | 0.822989 | -0.009081 | -0.678659 | -0.467497 | 0.254865 | -0.203730 | 0.638394 | -0.345683 | 0.092180 | -0.809886 | -0.748338 | -0.204979 | 1.592776 | 0.730567 | -0.282153 | 0.092431 | 0.807343 | -1.942183 | -0.522671 | 0.233831 | -0.698743 | -0.615535 | -0.967182 | 0.917026 | -0.210709 | 1.842003 | -0.464295 | 1.247690 | -0.451033 | 0.015091 | -0.609793 | -0.946981 | 1.003490 | 0.374218 | 0.259775 | 0.647918 | -1.603908 | 0.802712 | -0.180602 | -1.512369 | 0.280906 | 1.818821 | -0.141175 | 0.361073 | -0.803744 | 0.033872 | 0.644449 | -0.504286 | 0.414866 | 0.135527 | -0.566277 | -0.788781 | 0.522665 | 0.779777 | -1.027497 | 1.525274 | 0.708527 | 2.101590 | 0.210333 | -0.172272 | -1.465596 | -0.984106 | -2.312848 | 0.324373 | 1.255711 | -1.775693 | 0.395808 | 1.741593 | -0.977710 | 0.865187 | -0.027625 | 0.871958 | 0.417196 | -0.296176 | 0.488483 | 0.725934 | 0.469319 | -0.434492 | 0.013477 | -1.139970 | 0.682888 | 0.545923 | 0.662846 | -0.598605 | 0.987719 | -0.056015 | -0.119081 | 0.205106 | 0.854805 | -1.605989 | -1.101168 | 0.252116 | -0.351050 | 0.098806 | -1.914571 | 1.700179 | 0.473463 | 0.008086 | -0.338789 |
| 1 | 0 | -0.381376 | -0.003091 | 0.203846 | 0.308957 | 0.856419 | -0.214286 | -1.310587 | 0.352610 | 0.791509 | 0.655781 | -0.812997 | 0.927925 | 0.110756 | 1.242048 | -2.590049 | 1.204094 | -0.511718 | -0.087798 | 0.882249 | 0.921918 | -0.211741 | -0.041127 | 0.408724 | 0.063751 | 1.033396 | 0.325898 | 0.392554 | -0.906926 | -0.893958 | 0.101766 | 1.739852 | -0.659910 | 1.375661 | 1.451442 | 0.175423 | -0.910497 | -1.702221 | 1.369739 | -0.083810 | -0.400917 | 0.153858 | -1.207760 | 0.141220 | -0.195771 | -0.778608 | -0.324721 | -1.411354 | -1.393818 | 1.402250 | -0.194732 | -0.732505 | 1.045018 | 1.344862 | 0.993483 | 1.090244 | -0.104246 | 0.048522 | 0.723895 | 0.249976 | -0.849337 | -2.316339 | -0.801842 | 0.455671 | 1.689661 | 0.140249 | 0.347981 | 0.451206 | -0.365892 | 1.076722 | -0.698443 | -0.194036 | 0.840969 | -0.845267 | -1.608380 | -0.442743 | -1.740210 | 2.448876 | 0.593126 | 1.006122 | -0.536514 | 0.720595 | -0.298028 | 1.061558 | 0.205363 | 0.977553 | 0.561280 | -1.161830 | -0.472597 | -1.019709 | 1.575264 | 0.420831 | -0.868819 | 1.261655 | -0.044682 | 1.263482 | -1.836921 | 0.087075 | -0.098850 | 2.057551 | -1.171303 |
| 1 | -0.313450 | 0.178964 | -0.639593 | 0.609230 | 1.129453 | -1.222107 | 0.861718 | 0.607693 | -0.845254 | 1.380331 | 1.433094 | 0.633455 | 1.168604 | -0.757451 | -1.305778 | -0.355054 | 0.019778 | -0.493231 | 0.155679 | 0.587778 | 0.942069 | 0.457615 | 0.161924 | 0.545142 | -0.458685 | -1.472541 | -0.118789 | -0.956729 | -1.106039 | 0.035846 | -0.086235 | -0.568012 | -1.545260 | -1.686355 | -0.207508 | 0.821472 | -0.116355 | -0.231742 | -1.279038 | 0.111629 | 0.355791 | 0.143869 | 3.083978 | 1.863195 | -0.093059 | 0.084284 | 1.330798 | 0.001045 | -0.262464 | 0.311092 | -0.194448 | 0.274580 | -0.438415 | 0.424759 | -1.136654 | 0.098436 | -0.681477 | 1.077476 | -0.639696 | 1.672279 | -0.343563 | 0.339388 | 1.860311 | 0.352175 | -0.193312 | -0.912148 | 0.400402 | 0.264435 | 1.514043 | 1.643273 | -1.046252 | -1.132858 | -0.678198 | -1.291662 | 0.218173 | 0.136629 | -0.793933 | -2.081982 | 0.810040 | 1.250298 | -1.872061 | -1.632747 | -0.542694 | -0.861361 | 0.435512 | 1.590421 | -0.464632 | 0.192020 | -0.876978 | -0.280773 | -0.481501 | -0.446779 | -1.366648 | 1.091546 | 1.157736 | -0.458353 | 0.636027 | -0.268512 | -1.726167 | -0.706713 |
| 2 | -1.411406 | -0.242386 | -0.259812 | -1.003956 | -0.808982 | 0.899848 | 0.329237 | 0.216483 | -0.381112 | 0.740838 | 0.314941 | -1.319865 | -0.099929 | -0.066489 | -0.620330 | 0.447677 | -0.002281 | -0.984468 | -0.398960 | 0.309179 | -0.060624 | 0.860959 | -0.459388 | -0.190942 | -1.657547 | -0.732025 | 0.917905 | -1.257578 | 1.046706 | 0.034417 | -1.021292 | 1.415550 | 0.781965 | 1.243422 | -1.973072 | 1.695802 | 0.555610 | -1.333706 | 0.701239 | -0.398607 | 0.616477 | -0.675092 | -0.056549 | -0.287841 | -0.132808 | -0.383856 | -0.955790 | 0.499116 | -1.250597 | 1.373110 | 0.259968 | -0.587033 | 0.344345 | 0.897738 | -0.381932 | 0.026276 | -0.907456 | 1.827235 | -0.994223 | -1.156476 | 1.383305 | -0.121405 | 0.912215 | -0.598989 | -1.577749 | 1.116089 | -1.235269 | 0.149476 | -1.491259 | -0.041546 | 0.387598 | -1.093595 | -0.916879 | 0.801787 | -1.393669 | -0.331842 | 0.945192 | 0.006868 | -0.037676 | -0.246686 | -1.520714 | 0.091585 | -0.968862 | 0.415575 | -1.554272 | 1.071640 | -0.154801 | -0.844817 | -0.833477 | -0.811328 | 0.519819 | -0.589374 | -0.343596 | 0.171067 | -0.315574 | -0.097047 | 0.091401 | -2.136433 | 1.678438 | 0.666269 |
| 3 | 0.933033 | 0.490599 | -0.144097 | -0.063714 | 0.274690 | 0.477724 | -0.756220 | -0.073778 | -0.925209 | 0.492742 | -1.945419 | 1.164978 | 0.159572 | 0.979961 | 0.517839 | -0.349094 | -1.880143 | -0.598015 | 0.529705 | 0.937681 | -2.039408 | 1.236974 | -3.199615 | 0.470235 | 0.242944 | -1.708524 | 0.772078 | -0.272912 | 0.894184 | -1.407348 | 0.665458 | 0.324681 | 0.123441 | 0.152827 | 2.168114 | -1.826657 | -1.235389 | 0.038585 | 0.024028 | 1.398425 | -0.235507 | 0.132776 | 0.712658 | -0.395979 | -0.863186 | 0.457064 | -0.818207 | 0.749390 | -0.340041 | -0.533931 | 2.326385 | 1.024768 | 1.797251 | 0.947823 | -1.333034 | -0.594014 | 0.673679 | 0.836756 | 1.041617 | 0.245126 | 0.842261 | -0.726955 | 0.792494 | 1.190222 | -0.315714 | -0.267434 | 1.982858 | 0.579360 | 1.113284 | 0.948094 | -0.001473 | -0.414224 | -0.735487 | -1.308814 | 0.355157 | -0.660735 | -0.210568 | -0.077343 | 0.413231 | 0.226772 | 1.664902 | 0.130952 | -0.189856 | 1.562008 | -1.052998 | 0.574446 | 1.138583 | 0.113960 | -0.504802 | -0.303842 | 0.799869 | 0.681883 | 1.840747 | 0.381826 | -0.786307 | -0.374267 | 1.771169 | -0.824664 | -1.026859 | -0.112904 |
| B | 0 | 0 | 0.795909 | -0.480365 | -0.263038 | 2.391485 | -1.357128 | -0.410611 | 1.727841 | 0.232264 | 0.264477 | 2.473886 | 0.091993 | -0.410912 | -0.176476 | 0.601425 | -0.210718 | -1.731256 | -0.499271 | -0.255195 | 0.063771 | -0.912425 | 0.498813 | -1.008844 | -1.051762 | -0.722193 | -0.033195 | 0.857448 | 0.713491 | -0.667984 | 1.173386 | -0.304746 | 0.133579 | 1.168329 | 0.589648 | -0.526903 | 0.048773 | 0.449847 | -0.085986 | -0.715559 | -0.258173 | 1.210971 | 1.131434 | -1.838114 | -0.321935 | -1.475487 | -3.119661 | 0.162814 | 1.218257 | 1.294696 | -0.276383 | 1.135020 | 0.971349 | 1.519659 | -0.230786 | -0.033197 | -0.625549 | -1.775881 | -0.429091 | 0.326450 | -0.027984 | 0.341988 | -0.523565 | 0.030727 | 1.221052 | 0.133369 | -1.298414 | -0.777046 | 1.067559 | 0.237975 | -0.290932 | 0.442618 | -1.214601 | -0.230092 | 0.700968 | 0.920326 | 1.454315 | -0.508245 | -0.817870 | 0.354330 | 1.922613 | -0.032869 | 0.518079 | 1.426438 | -0.788612 | 0.051500 | 0.155212 | -0.156480 | 0.848021 | -0.882034 | 0.229477 | 0.249271 | 0.444429 | 1.441402 | 1.685687 | 0.803572 | 0.140964 | -0.053649 | -0.056123 | 0.041309 | 0.654992 | 1.365226 |
| 1 | 0.504737 | -0.708665 | 0.558975 | -0.196984 | 1.002530 | -0.375311 | -0.643155 | -0.252633 | 0.857173 | -0.406407 | -0.055871 | -0.833956 | -1.522015 | 1.511706 | -1.898387 | -0.637866 | -0.572130 | -0.029154 | -0.098278 | -0.693398 | -1.713944 | -0.217504 | 0.389373 | 1.020471 | -2.181905 | 0.420496 | 0.105685 | -1.774189 | 0.205094 | -0.553986 | 0.381554 | -0.757790 | -0.171942 | 1.907541 | 1.708979 | -1.088153 | -0.848125 | 1.015689 | 2.428553 | 0.921458 | 0.015912 | 0.368434 | 0.330604 | 2.709465 | -1.317651 | -0.304573 | -1.454025 | 0.722303 | 0.414211 | 2.558099 | 0.476856 | -0.371562 | -0.490241 | -0.079635 | -0.177123 | 0.653186 | 2.580770 | -0.970238 | -1.133386 | 0.494677 | -0.322775 | 1.044918 | -0.175694 | 1.278153 | -0.661029 | 1.030919 | 1.140822 | 1.202532 | -1.201286 | -0.245462 | 1.389625 | -2.504611 | 1.518078 | -1.409075 | 1.664115 | -1.505310 | -0.045082 | -1.506359 | -0.456025 | 0.230858 | -0.520436 | 0.981792 | -0.160603 | -1.330769 | 1.387186 | -1.228329 | -0.063493 | 0.392427 | -1.674641 | 0.516113 | -0.785030 | 1.089052 | -1.061613 | -1.095643 | 0.787098 | 0.328432 | -0.505559 | -2.393999 | 0.439537 | -0.924115 |
| 2 | 0.236464 | -0.225501 | 0.458885 | 0.860560 | 0.613578 | 0.439281 | -0.212147 | 1.453184 | -1.005914 | -0.800227 | -0.586296 | -0.095779 | -0.545780 | 0.611670 | -1.251438 | -0.266261 | -0.285800 | -0.193670 | -1.430490 | 0.865916 | 1.084348 | 0.630543 | 1.852667 | -0.152863 | 0.305056 | -1.686317 | 0.235655 | -0.523258 | 0.780644 | -0.762559 | -0.105186 | 0.406522 | 0.506566 | -1.344267 | -1.618025 | 1.168010 | 0.267052 | 1.250927 | 0.085877 | -0.334282 | -0.336818 | -2.267134 | 0.223953 | 0.582971 | -2.069325 | 0.083557 | -0.190051 | 1.070370 | 0.235082 | 0.698206 | -0.985985 | -2.113007 | 1.966694 | 1.748699 | -0.374483 | 0.836359 | 0.431041 | 1.053618 | -0.098779 | 0.968534 | 0.242225 | 0.676055 | 0.356041 | 0.693282 | -0.556370 | 0.367841 | -0.374176 | 0.962861 | 0.223004 | 0.767444 | 1.240059 | 0.188099 | -0.550868 | -0.970062 | 0.140230 | -0.320096 | 0.334144 | 0.622367 | 0.982929 | 1.126765 | -0.108919 | -1.390436 | 0.943709 | 1.396280 | -0.192334 | 2.222334 | 0.015348 | -0.779542 | -1.183571 | 0.175226 | -0.597466 | 0.901086 | -0.505957 | -0.184847 | -1.150855 | -0.849445 | -1.182969 | -0.771536 | 0.180670 | -1.871776 |
| 3 | 0.425179 | 0.502063 | 0.344174 | -2.159600 | -0.797853 | -0.542780 | 0.234457 | 1.115151 | -0.238054 | 0.898914 | -0.432408 | 0.887573 | -0.307135 | -0.661016 | 0.712312 | -0.566206 | 0.725652 | 0.704844 | 0.846851 | -0.844158 | -2.321037 | -1.528589 | 0.092241 | 1.190981 | -0.094569 | 0.984574 | -1.041418 | 0.135770 | -1.952825 | -0.720798 | -0.754066 | -0.196130 | 0.188867 | -0.765040 | -1.250821 | 0.049072 | 0.982965 | 1.623612 | -1.559347 | 1.020710 | -1.544274 | 1.887325 | 1.720344 | 1.489182 | 1.344101 | -0.342925 | 0.644210 | -0.208782 | -0.569341 | -0.457765 | 0.085305 | -0.411903 | 1.150911 | -0.120766 | -1.379008 | -0.588406 | 0.480103 | -0.515367 | 0.889479 | -0.260452 | 0.445128 | 0.334497 | 0.251873 | 0.592968 | -1.196695 | 0.806222 | -0.232107 | 0.055057 | 0.818523 | -1.498746 | -0.294527 | -0.153048 | 1.111674 | -0.026104 | 0.706688 | -0.042544 | 0.051270 | 0.767066 | -0.672794 | 1.612994 | -1.996605 | 0.634365 | -1.177997 | -0.096044 | -0.352876 | -0.446781 | 0.541209 | -0.287568 | -1.434333 | -1.747530 | 0.288358 | 2.101609 | 0.246996 | -2.624488 | 0.287105 | -0.921525 | 1.719454 | 1.571311 | -0.559287 | 0.746932 |
| 1 | 0 | 0.880453 | -0.875383 | 0.568665 | -0.674217 | 0.545661 | -0.135993 | -0.754019 | -0.456851 | -0.260124 | -0.272003 | 0.593415 | -0.349228 | -0.357454 | -0.107266 | -0.950024 | -1.978537 | 0.393269 | -0.080036 | -0.091971 | 1.820500 | -1.369451 | -0.933453 | -2.087340 | -0.696963 | -0.649386 | -1.177948 | 0.574916 | -0.496841 | -0.553769 | 0.392577 | -0.888200 | -0.658113 | 0.612985 | 1.773812 | 0.632360 | 0.209324 | -0.523424 | 0.733087 | -0.599281 | -0.555804 | -1.480524 | 0.045312 | -0.009395 | 0.487327 | 1.759921 | -1.424495 | -0.728098 | -0.468747 | 0.837537 | 0.265737 | 1.454417 | 0.292668 | 1.744643 | -1.967571 | -0.792555 | -1.890748 | 0.318072 | 0.277435 | -0.115531 | 0.174342 | 1.933609 | 1.147486 | 0.591764 | -0.558300 | 0.352442 | -0.103734 | -0.091050 | -0.928220 | -0.719529 | -0.288191 | -0.712636 | -1.461745 | -0.710876 | -0.011978 | 0.315800 | -0.988556 | 0.466944 | -2.644067 | -0.331433 | 1.560037 | -0.094210 | -1.039979 | 1.329288 | 0.756792 | -0.084700 | 0.845528 | 1.368311 | -1.481829 | 0.367007 | -0.244691 | -0.934487 | -0.367687 | -0.208480 | -0.069008 | -0.466615 | 0.919771 | -0.242246 | 0.178615 | 0.486132 | 0.492027 |
| 1 | -0.225172 | 1.475394 | -0.422715 | 0.198052 | 0.767112 | 0.736330 | -1.081234 | -1.462387 | 1.977659 | -0.406247 | 0.240194 | 0.482867 | -0.869659 | 0.524486 | 0.477372 | 0.679857 | -0.536476 | -1.081676 | 0.322082 | -0.057977 | -1.051470 | 0.269045 | 0.627518 | 0.803016 | -0.481742 | 1.318325 | -1.150571 | -0.179936 | 0.149599 | 0.315014 | 1.201404 | 0.520644 | 0.133545 | -0.277727 | -0.296189 | -0.848913 | 0.325770 | 1.383582 | -0.193797 | 1.213762 | 0.443615 | 1.110783 | 3.457861 | -1.762080 | 0.146048 | -0.305244 | 0.442761 | 0.947239 | 0.478374 | -0.547513 | -1.438895 | 1.451669 | -1.178433 | 0.017968 | -0.229454 | -0.245784 | -0.188913 | 0.152020 | 0.313709 | -0.152245 | 0.673715 | 0.362419 | 0.045459 | 1.673456 | 0.530025 | 0.222602 | 0.676882 | -0.009304 | 0.323786 | 0.099728 | 0.649636 | -0.070556 | -1.216567 | 0.688339 | 0.395539 | -0.687106 | -0.899501 | -0.535185 | -1.815590 | -0.168687 | -1.003038 | 0.263727 | 1.627011 | -1.275967 | -0.005025 | 1.081198 | 0.201531 | 0.535945 | 0.893168 | -0.689108 | -0.140373 | 0.381909 | 1.344973 | 0.168530 | -0.731382 | -0.482722 | 1.813829 | -0.221549 | -1.563086 | -0.724461 |
| 2 | -1.952252 | -0.037432 | -0.804623 | 0.236182 | -0.257451 | 0.462477 | -0.704162 | -1.480054 | -1.013622 | 0.788260 | -0.434391 | -1.537367 | 2.114610 | 0.346063 | 0.901629 | 0.710754 | -1.234659 | -1.225547 | -0.165969 | -0.668852 | -0.144158 | 1.039390 | 1.428934 | -0.353983 | -1.226367 | -0.128760 | 1.353521 | 0.334841 | -0.480375 | 1.049843 | -1.048680 | -1.268664 | -1.078030 | 0.112319 | -0.181771 | 0.275209 | 0.747978 | -0.017400 | -0.262034 | -0.597222 | -1.915668 | -0.554338 | -1.185220 | 0.324893 | -1.539992 | -1.382186 | -0.014294 | -0.577520 | -0.433281 | 0.160721 | 1.250770 | -1.158523 | -1.034245 | -0.116316 | -1.446180 | -0.454507 | 0.590643 | -0.317213 | -0.320573 | 1.703326 | 0.514568 | -0.354801 | 0.610823 | -2.002569 | -0.714235 | 0.585344 | 1.710529 | -0.536655 | 0.188951 | -1.106462 | -0.181435 | 0.628134 | -1.099607 | 0.944427 | 0.309908 | 1.150973 | -0.056017 | -0.695922 | 0.818408 | 0.060943 | 0.381443 | 0.290450 | 0.499667 | -2.579865 | 0.673831 | 1.291925 | -1.390822 | 1.513625 | -0.654990 | 0.769738 | -0.467866 | 0.347630 | -0.953941 | -0.475259 | -1.271441 | 0.967325 | -1.454799 | -0.440511 | -0.035293 | 1.256670 |
| 3 | -0.930499 | 0.296473 | 2.515425 | 0.851348 | 0.289472 | 0.980019 | -0.341729 | -0.066945 | 0.815954 | -0.185224 | 1.016955 | -0.375385 | 0.886444 | -0.189113 | 0.461451 | -0.103064 | 1.085860 | -0.173932 | 0.486925 | 0.209746 | -0.821801 | -1.512145 | 1.630245 | -1.193791 | 2.418614 | 0.019362 | -0.553064 | -0.897046 | -0.932432 | -0.431653 | -0.958937 | 0.388255 | 0.872825 | -1.471760 | -1.057562 | 1.010814 | 0.079484 | 0.380176 | 0.808857 | 0.429851 | -0.849361 | -1.047370 | -0.821776 | 0.526724 | 0.006653 | 1.147496 | -1.451624 | 0.021058 | -0.306067 | 0.486039 | -0.228459 | 1.097796 | -1.634967 | -0.453994 | -0.443280 | 0.208120 | 1.528884 | 1.263432 | 0.974205 | 1.768482 | -0.392597 | 0.607861 | 1.009057 | -1.518680 | -0.863065 | -0.881208 | -0.673588 | 0.435574 | 1.114069 | 0.754795 | 0.466169 | 0.356650 | -0.345756 | 0.728640 | -0.424873 | -1.041780 | 0.007979 | 0.452060 | 0.783585 | 0.636577 | 0.817772 | -0.077005 | 0.248547 | 1.392281 | 0.238476 | 0.602960 | 1.572398 | 0.890621 | 0.364319 | 1.641449 | 0.851760 | 1.978167 | 0.091898 | -1.352323 | -0.823150 | -0.249900 | -0.323598 | -0.791631 | -1.432814 | -0.546944 |

### HTML 이스케이프

HTML 안에 HTML을 표시해야 한다고 가정해 봅시다. 렌더러가 구별할 수 없으면 조금 골치 아플 수 있습니다. `escape` 서식 옵션을 사용해 이를 처리할 수 있으며, HTML 자체가 들어 있는 포매터 안에서도 사용할 수 있습니다.

신뢰할 수 없는 사용자 제공 입력에 `Styler`를 사용해 HTML을 제공한다면, 보안 취약점을 막기 위해 입력을 이스케이프해야 한다는 점에 유의하세요. 자세한 내용은 Jinja2 문서를 참고하세요.

```text
[66]:
```

```ipython3
df4 = pd.DataFrame([["<div></div>", '"&other"', "<span></span>"]])
df4.style
```

```text
[66]:
```

|  | 0 | 1 | 2 |
| --- | --- | --- | --- |
| 0 |  | "&other" |  |

```text
[67]:
```

```ipython3
df4.style.format(escape="html")
```

```text
[67]:
```

|  | 0 | 1 | 2 |
| --- | --- | --- | --- |
| 0 | <div></div> | "&other" | <span></span> |

```text
[68]:
```

```ipython3
df4.style.format(
    '<a href="https://pandas.pydata.org" target="_blank">{}</a>', escape="html"
)
```

```text
[68]:
```

|  | 0 | 1 | 2 |
| --- | --- | --- | --- |
| 0 | [<div></div>](https://pandas.pydata.org) | ["&other"](https://pandas.pydata.org) | [<span></span>](https://pandas.pydata.org) |

## Excel로 내보내기

`OpenPyXL`이나 `XlsxWriter` 엔진을 사용해 스타일이 지정된 `DataFrames`를 Excel 워크시트로 내보내는 기능이 일부 지원됩니다(*버전 0.20.0부터*). 처리되는 CSS2.2 프로퍼티는 다음과 같습니다.

- `background-color`
- `border-style` 프로퍼티
- `border-width` 프로퍼티
- `border-color` 프로퍼티
- `color`
- `font-family`
- `font-style`
- `font-weight`
- `text-align`
- `text-decoration`
- `vertical-align`
- `white-space: nowrap`
- 모든 변(`border: 1px solid green`) 또는 지정한 변(`border-left: 1px solid green`)에 대한 `border` 단축형뿐 아니라, 단축형과 변별 테두리 프로퍼티(예: `border-style`과 `border-left-style`)도 지원됩니다. `border` 단축형을 사용하면 그 전에 설정된 모든 테두리 프로퍼티를 재정의합니다(자세한 내용은 [CSS 작업 그룹](https://drafts.csswg.org/css-backgrounds/#border-shorthands) 참고)
- 현재 CSS2의 이름 있는 색과 `#rgb` 또는 `#rrggbb` 형식의 16진수 색만 지원됩니다.
- Excel 전용 스타일 프로퍼티를 설정하는 데 다음 의사 CSS 프로퍼티도 사용할 수 있습니다.

  - `number-format`
  - `border-style`(Excel 전용 스타일: “hair”, “mediumDashDot”, “dashDotDot”, “mediumDashDotDot”, “dashDot”, “slantDashDot”, “mediumDashed”)

테이블 수준 스타일과 데이터 셀 CSS 클래스는 Excel로 내보낼 때 포함되지 않습니다. 개별 셀의 프로퍼티는 `Styler.apply` 및/또는 `Styler.map` 메서드로 대응시켜야 합니다.

```text
[69]:
```

```ipython3
df2.style.map(style_negative, props="color:red;").highlight_max(axis=0).to_excel(
    "styled.xlsx", engine="openpyxl"
)
```

출력의 스크린샷:

![스타일이 지정된 DataFrame이 있는 Excel 스프레드시트](../../../pandas/_images/style-excel.png.webp)

## LaTeX으로 내보내기

`Styler`를 LaTeX으로 내보내는 기능이 지원됩니다(*버전 1.3.0부터*). [.to_latex](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.to_latex.html) 메서드의 문서에서 더 자세한 내용과 수많은 예제를 제공합니다.

## CSS와 HTML에 관한 추가 정보

브라우저가 HTML 요소를 렌더링하는 방식에 영향을 주도록 설계된 CSS(Cascading Style Sheet) 언어에는 고유한 특이점이 있습니다. CSS는 오류를 절대 보고하지 않습니다. 조용히 무시하고 의도한 대로 객체를 렌더링하지 않으므로 때로는 답답할 수 있습니다. 다음은 `Styler`가 HTML을 만들고 CSS와 상호 작용하는 방식에 대한 아주 짧은 입문이며, 피해야 할 흔한 함정에 대한 조언도 있습니다.

### CSS 클래스와 Id

각 셀에 붙는 CSS `class`의 정확한 구조는 다음과 같습니다.

- 인덱스 이름과 열 이름이 있는 셀에는 `index_name`과 `level<k>`가 포함되며, 여기서 `k`는 MultiIndex에서의 레벨입니다
- 인덱스 레이블 셀에는 다음이 포함됩니다

  - `row_heading`
  - `level<k>`. 여기서 `k`는 MultiIndex에서의 레벨입니다
  - `row<m>`. 여기서 `m`은 행의 숫자 위치입니다
- 열 레이블 셀에는 다음이 포함됩니다

  - `col_heading`
  - `level<k>`. 여기서 `k`는 MultiIndex에서의 레벨입니다
  - `col<n>`. 여기서 `n`은 열의 숫자 위치입니다
- 데이터 셀에는 다음이 포함됩니다

  - `data`
  - `row<m>`. 여기서 `m`은 셀의 숫자 위치입니다.
  - `col<n>`. 여기서 `n`은 셀의 숫자 위치입니다.
- 빈 셀에는 `blank`가 포함됩니다
- 잘린 셀에는 `col_trim`이나 `row_trim`이 포함됩니다

`id`의 구조는 `T_uuid_level<k>_row<m>_col<n>`이며, 여기서 `level<k>`는 머리글에만 사용되고 머리글에는 `row<m>`과 `col<n>` 중 필요한 것만 있습니다. 또한 기본적으로 각 DataFrame에 고유한 UUID를 각 행/열 식별자 앞에 붙여, 같은 노트북이나 페이지 안에서 한 DataFrame의 스타일이 다른 DataFrame의 스타일과 충돌하지 않게 합니다. UUID의 사용에 관한 자세한 내용은 [최적화](#optimization)에서 읽을 수 있습니다.

[.to_html()](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.to_html.html) 메서드를 호출해 HTML의 예를 볼 수 있습니다.

```text
[70]:
```

```ipython3
print(
    pd.DataFrame(
        [[1, 2], [3, 4]], index=["i1", "i2"], columns=["c1", "c2"]
    ).style.to_html()
)
```

```

<style type="text/css">
</style>
<table id="T_6743d">
  <thead>
    <tr>
      <th class="blank level0" >&nbsp;</th>
      <th id="T_6743d_level0_col0" class="col_heading level0 col0" >c1</th>
      <th id="T_6743d_level0_col1" class="col_heading level0 col1" >c2</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th id="T_6743d_level0_row0" class="row_heading level0 row0" >i1</th>
      <td id="T_6743d_row0_col0" class="data row0 col0" >1</td>
      <td id="T_6743d_row0_col1" class="data row0 col1" >2</td>
    </tr>
    <tr>
      <th id="T_6743d_level0_row1" class="row_heading level0 row1" >i2</th>
      <td id="T_6743d_row1_col0" class="data row1 col0" >3</td>
      <td id="T_6743d_row1_col1" class="data row1 col1" >4</td>
    </tr>
  </tbody>
</table>
```

### CSS 계층

예제들은 CSS 스타일이 겹칠 때 HTML 렌더링에서 마지막에 오는 것이 우선한다는 것을 보여 주었습니다. 따라서 다음은 서로 다른 결과를 냅니다.

```text
[71]:
```

```ipython3
df4 = pd.DataFrame([["text"]])
df4.style.map(lambda x: "color:green;").map(lambda x: "color:red;")
```

```text
[71]:
```

|  | 0 |
| --- | --- |
| 0 | text |

```text
[72]:
```

```ipython3
df4.style.map(lambda x: "color:red;").map(lambda x: "color:green;")
```

```text
[72]:
```

|  | 0 |
| --- | --- |
| 0 | text |

이는 계층, 즉 중요도가 동등한 CSS 규칙에만 해당합니다. [CSS 명시도에 관한 자세한 내용은 여기](https://www.w3schools.com/css/css_specificity.asp)에서 읽을 수 있지만, 이 문서의 목적상 핵심 사항을 요약하는 것으로 충분합니다.

각 HTML 요소의 CSS 중요도 점수는 0에서 시작해 다음을 더하여 구합니다.

- 인라인 style 어트리뷰트마다 1000
- 각 ID마다 100
- 각 어트리뷰트, 클래스, 의사 클래스마다 10
- 각 요소 이름이나 의사 요소마다 1

이를 사용해 다음 구성의 동작을 설명해 봅시다

```text
[73]:
```

```ipython3
df4.style.set_uuid("a_").set_table_styles(
    [{"selector": "td", "props": "color:red;"}]
).map(lambda x: "color:green;")
```

```text
[73]:
```

|  | 0 |
| --- | --- |
| 0 | text |

생성된 선택자 `#T_a_ td`의 점수는 101(ID 더하기 요소)인 반면 `#T_a_row0_col0`의 점수는 100(ID)에 불과하므로, 후자가 HTML에서 전자 뒤에 오더라도 하위로 간주되어 이 텍스트는 빨간색입니다.

```text
[74]:
```

```ipython3
df4.style.set_uuid("b_").set_table_styles(
    [
        {"selector": "td", "props": "color:red;"},
        {"selector": ".cls-1", "props": "color:blue;"},
    ]
).map(lambda x: "color:green;").set_td_classes(pd.DataFrame([["cls-1"]]))
```

```text
[74]:
```

|  | 0 |
| --- | --- |
| 0 | text |

위의 경우 선택자 `#T_b_ .cls-1`의 점수가 110(ID 더하기 클래스)이어서 우선하므로 텍스트는 파란색입니다.

```text
[75]:
```

```ipython3
df4.style.set_uuid("c_").set_table_styles(
    [
        {"selector": "td", "props": "color:red;"},
        {"selector": ".cls-1", "props": "color:blue;"},
        {"selector": "td.data", "props": "color:yellow;"},
    ]
).map(lambda x: "color:green;").set_td_classes(pd.DataFrame([["cls-1"]]))
```

```text
[75]:
```

|  | 0 |
| --- | --- |
| 0 | text |

이제 또 다른 테이블 스타일을 만들었으며, 이번에는 선택자 `T_c_ td.data`(ID 더하기 요소 더하기 클래스)의 점수가 111로 올라갑니다.

스타일이 적용되지 않아 정말 답답하다면 `!important`라는 비장의 카드를 사용해 보세요.

```text
[76]:
```

```ipython3
df4.style.set_uuid("d_").set_table_styles(
    [
        {"selector": "td", "props": "color:red;"},
        {"selector": ".cls-1", "props": "color:blue;"},
        {"selector": "td.data", "props": "color:yellow;"},
    ]
).map(lambda x: "color:green !important;").set_td_classes(pd.DataFrame([["cls-1"]]))
```

```text
[76]:
```

|  | 0 |
| --- | --- |
| 0 | text |

드디어 초록색 텍스트를 얻었습니다!

## 확장성

pandas의 핵심은 “고성능의 사용하기 쉬운 자료 구조”이며 앞으로도 그럴 것입니다. 이를 염두에 두고 `DataFrame.style`이 두 가지 목표를 달성하기를 바랍니다

- 대화형으로 사용하기 즐겁고 많은 작업에 “충분히 좋은” API 제공하기
- 전용 라이브러리가 그 위에 구축될 수 있는 기반 제공하기

이를 기반으로 훌륭한 라이브러리를 만들었다면 알려 주세요. [링크](https://pandas.pydata.org/community/ecosystem.html)하겠습니다.

### 서브클래싱

기본 템플릿이 필요에 꼭 맞지 않으면 Styler를 서브클래싱하고 템플릿을 확장하거나 재정의할 수 있습니다. 각 테이블 앞에 사용자 지정 머리글을 삽입하도록 기본 템플릿을 확장하는 예를 살펴보겠습니다.

```text
[77]:
```

```ipython3
from jinja2 import Environment, ChoiceLoader, FileSystemLoader
from IPython.display import HTML
from pandas.io.formats.style import Styler
```

다음 템플릿을 사용하겠습니다.

```text
[78]:
```

```ipython3
with open("templates/myhtml.tpl") as f_html:
    print(f_html.read())
```

```

{% extends "html_table.tpl" %}
{% block table %}
<h1>{{ table_title|default("My Table") }}</h1>
{{ super() }}
{% endblock table %}
```

이제 템플릿을 만들었으므로 이를 아는 `Styler`의 서브클래스를 설정해야 합니다.

```text
[79]:
```

```ipython3
class MyStyler(Styler):
    env = Environment(
        loader=ChoiceLoader(
            [
                FileSystemLoader("templates"),  # contains ours
                Styler.loader,  # the default
            ]
        )
    )
    template_html_table = env.get_template("myhtml.tpl")
```

환경의 로더에 원래 로더를 포함한 것에 주목하세요. 원래 템플릿을 확장하므로 Jinja 환경이 원래 템플릿을 찾을 수 있어야 하기 때문입니다.

이제 그 사용자 지정 스타일러를 사용할 수 있습니다. `__init__`은 DataFrame을 받습니다.

```text
[80]:
```

```ipython3
MyStyler(df3)
```

```text
[80]:
```

# My Table

|  |  | c1 | c2 | c3 | c4 |
| --- | --- | --- | --- | --- | --- |
| A | r1 | -0.701718 | 0.469227 | -0.334537 | 0.028840 |
| r2 | -2.904423 | 0.181045 | -0.366432 | 1.440390 |
| B | r1 | -1.892827 | -0.483909 | 1.364725 | 0.645419 |
| r2 | -0.067925 | 0.286185 | 0.174025 | -1.096230 |

사용자 지정 템플릿은 `table_title` 키워드를 받습니다. `.to_html` 메서드에서 값을 제공할 수 있습니다.

```text
[81]:
```

```ipython3
HTML(MyStyler(df3).to_html(table_title="Extending Example"))
```

```text
[81]:
```

# Extending Example

|  |  | c1 | c2 | c3 | c4 |
| --- | --- | --- | --- | --- | --- |
| A | r1 | -0.701718 | 0.469227 | -0.334537 | 0.028840 |
| r2 | -2.904423 | 0.181045 | -0.366432 | 1.440390 |
| B | r1 | -1.892827 | -0.483909 | 1.364725 | 0.645419 |
| r2 | -0.067925 | 0.286185 | 0.174025 | -1.096230 |

편의를 위해 사용자 지정 서브클래스와 같은 일을 하는 `Styler.from_custom_template` 메서드를 제공합니다.

```text
[82]:
```

```ipython3
EasyStyler = Styler.from_custom_template("templates", "myhtml.tpl")
HTML(EasyStyler(df3).to_html(table_title="Another Title"))
```

```text
[82]:
```

# Another Title

|  |  | c1 | c2 | c3 | c4 |
| --- | --- | --- | --- | --- | --- |
| A | r1 | -0.701718 | 0.469227 | -0.334537 | 0.028840 |
| r2 | -2.904423 | 0.181045 | -0.366432 | 1.440390 |
| B | r1 | -1.892827 | -0.483909 | 1.364725 | 0.645419 |
| r2 | -0.067925 | 0.286185 | 0.174025 | -1.096230 |

#### 템플릿 구조

다음은 스타일 생성 템플릿과 테이블 생성 템플릿의 템플릿 구조입니다.

스타일 템플릿:

```text
[84]:
```

```ipython3
HTML(style_structure)
```

```text
[84]:
```

before_style

style

```
<style type="text/css">
```

table_styles

before_cellstyle

cellstyle

```
</style>
```

테이블 템플릿:

```text
[86]:
```

```ipython3
HTML(table_structure)
```

```text
[86]:
```

before_table

table

```
<table ...>
```

caption

thead

before_head_rows

head_tr (loop over headers)

after_head_rows

tbody

before_rows

tr (loop over data rows)

after_rows

```
</table>
```

after_table

자세한 내용은 [GitHub 저장소](https://github.com/pandas-dev/pandas)의 템플릿을 참고하세요.
