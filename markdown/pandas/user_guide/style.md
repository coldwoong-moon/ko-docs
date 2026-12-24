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
| 2021-01-01 | 2.724919 | 4.258744 |
| 2021-01-02 | 2.852873 | 4.228275 |
| 2021-01-03 | 1.328958 | 3.438523 |
| 2021-01-04 | 3.748252 | 4.529378 |
| 2021-01-05 | 2.279849 | 2.956347 |
| 2021-01-06 | 2.679074 | 1.561666 |
| 2021-01-07 | 3.574229 | 2.083989 |
| 2021-01-08 | 2.792655 | 0.303465 |
| 2021-01-09 | 3.747310 | 3.273655 |
| 2021-01-10 | 4.989694 | 3.348335 |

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
| Monday | Heavy Rain | Heavy Rain |
| Tuesday | Rain | Heavy Rain |
| Wednesday | Rain | Dry |
| Thursday | Heavy Rain | Rain |
| Friday | Heavy Rain | Dry |

### 데이터 숨기기

인덱스와 열 머리글을 완전히 숨길 수 있으며, 제외하려는 행이나 열을 부분 선택할 수도 있습니다. 이 두 옵션은 모두 같은 메서드를 사용해 수행합니다.

인수 없이 [.hide()](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.hide.html)를 호출하면 인덱스가 렌더링되지 않게 숨길 수 있으며, 이는 인덱스가 정수 기반일 때 유용할 수 있습니다. 마찬가지로 다른 인수 없이 [.hide(axis=”columns”)](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.hide.html)를 호출하면 열 머리글을 숨길 수 있습니다.

같은 [.hide()](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.hide.html) 메서드를 호출하고 `subset` 인수에 행/열 레이블, 리스트 유사 객체, 또는 행/열 레이블의 슬라이스를 전달하면 특정 행이나 열이 렌더링되지 않게 숨길 수 있습니다.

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
| 1 | -0.792988 | -0.974226 |
| 3 | 0.284424 | 0.849234 |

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
| 0 | -0.472839 | -0.387288 | 0.557748 |
| 2 | -2.169406 | 0.803413 | 1.638826 |
| 4 | -0.418831 | -0.393805 | 0.717226 |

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
| 0 | -0.5 | -0.7 | -0.4 | -1.0 | 0.6 |
| 1 | -0.7 | -0.8 | -0.1 | -1.0 | -0.5 |
| 2 | -2.2 | -0.6 | 0.8 | 0.6 | 1.6 |
| 3 | -0.2 | 0.3 | 1.7 | 0.8 | 0.2 |
| 4 | -0.4 | 0.6 | -0.4 | 0.1 | 0.7 |
| Sum | -3.975 | -1.219 | 1.650 | -0.355 | 2.569 |
| Average | -0.795 | -0.244 | 0.330 | -0.071 | 0.514 |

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
| A | r1 | 1.183846 | 0.894789 | -0.254775 | -0.492576 |
| r2 | -0.093442 | -1.663286 | 1.091275 | 0.751732 |
| B | r1 | -0.101773 | 0.946354 | 0.380268 | 1.383382 |
| r2 | -0.568331 | -0.656837 | -2.022652 | -1.179506 |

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
| A | r1 | 1.183846 | 0.894789 | -0.254775 | -0.492576 |
| r2 | -0.093442 | -1.663286 | 1.091275 | 0.751732 |
| B | r1 | -0.101773 | 0.946354 | 0.380268 | 1.383382 |
| r2 | -0.568331 | -0.656837 | -2.022652 | -1.179506 |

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
| A | r1 | 1.183846 | 0.894789 | -0.254775 | -0.492576 |
| r2 | -0.093442 | -1.663286 | 1.091275 | 0.751732 |
| B | r1 | -0.101773 | 0.946354 | 0.380268 | 1.383382 |
| r2 | -0.568331 | -0.656837 | -2.022652 | -1.179506 |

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
| A | r1 | 1.183846 | 0.894789 | -0.254775 | -0.492576 |
| r2 | -0.093442 | -1.663286 | 1.091275 | 0.751732 |
| B | r1 | -0.101773 | 0.946354 | 0.380268 | 1.383382 |
| r2 | -0.568331 | -0.656837 | -2.022652 | -1.179506 |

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
| A | r1 | 1.183846 | 0.894789 | -0.254775 | -0.492576 |
| r2 | -0.093442 | -1.663286 | 1.091275 | 0.751732 |
| B | r1 | -0.101773 | 0.946354 | 0.380268 | 1.383382 |
| r2 | -0.568331 | -0.656837 | -2.022652 | -1.179506 |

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
| 1.183846 | 0.894789 | -0.254775 | -0.492576 |
| -0.093442 | -1.663286 | 1.091275 | 0.751732 |
| -0.101773 | 0.946354 | 0.380268 | 1.383382 |
| -0.568331 | -0.656837 | -2.022652 | -1.179506 |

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
| 0 | 0.401163 | -0.294344 | -1.819747 | 0.480416 | -0.231255 | -0.148677 | 2.059743 | -0.013559 | 0.532872 | 0.678510 | 0.201364 | -1.877001 | -0.970092 | 0.105940 | 0.539787 | -0.567238 | 1.019832 | -1.759062 | 1.528344 | 0.289415 | 0.442096 | -0.139827 | -0.385461 | 0.263301 | 0.239760 | 0.397317 | -0.596211 | -1.083609 | 0.784920 | -1.591188 | -1.089849 | 0.060757 | 0.172503 | 0.551764 | -0.106116 | -0.977988 | 2.228292 | -0.046246 | -1.178937 | -0.083786 | 0.343207 | 0.878907 | 1.662050 | -0.391689 | -0.687349 | -0.252086 | 0.172729 | 1.917089 | 0.157070 | 0.737791 | -1.106860 | 1.273805 | 1.637931 | 1.126938 | -0.519896 | -1.576362 | 0.396578 | -0.443972 | -1.027585 | -0.089685 | -4.133351 | 1.505019 | 2.520350 | -1.823311 | 0.538440 | -0.478647 | 0.785193 | 0.280905 | -0.612487 | 0.825403 | 0.024842 | 1.652787 | 0.769104 | 0.770858 | -0.558522 | -0.064561 | 1.280084 | -0.548956 | -1.970934 | -1.196926 | 0.624364 | -0.833114 | 0.005236 | -1.424315 | -0.065370 | 0.441523 | -2.039451 | -0.234362 | -1.917217 | 0.069276 | -0.245426 | -3.291316 | -1.333494 | -0.117383 | 0.201290 | -0.263045 | 0.894611 | 1.478916 | -0.855398 | -0.053496 |
| 1 | 1.157103 | -0.258638 | -0.338109 | -0.353958 | 1.021051 | 0.636240 | -0.249918 | 0.969650 | 0.025879 | -0.028519 | -0.416140 | -1.518557 | -0.242216 | -1.434530 | -0.609003 | -0.975055 | 0.861889 | 0.733757 | 2.377817 | 0.391074 | 0.822610 | -0.820505 | -1.002911 | -1.509890 | 1.580893 | -0.075558 | 0.962356 | 1.760622 | -0.203638 | 0.357883 | -0.427273 | -1.458773 | -0.337978 | -1.133589 | 1.556258 | 1.401344 | 0.216065 | -0.614629 | -1.059222 | -1.196879 | -0.382355 | -0.135300 | 1.104773 | -1.758307 | -0.604170 | -0.268308 | 0.865145 | -0.636983 | 1.319341 | -0.273345 | 1.671762 | -2.101024 | 1.978940 | 0.674919 | -0.058198 | 1.355467 | 1.279560 | -0.673117 | -1.506431 | 0.939917 | 0.269036 | 0.055086 | -0.607943 | 0.566783 | 0.095529 | -1.600097 | 1.054944 | 1.642855 | -1.406377 | 0.228685 | -0.934813 | -0.124016 | 0.598911 | 0.532746 | 0.180056 | 0.809103 | -0.245920 | -0.370062 | 1.655781 | 0.188476 | -0.415611 | 0.527123 | -0.759624 | 0.245069 | -1.266421 | -0.029288 | -0.525176 | -1.062404 | 1.170335 | -1.192894 | -0.264179 | -0.211042 | 0.823338 | -1.335623 | -0.491470 | 0.881850 | 0.073079 | -0.542196 | -0.065708 | 0.210661 |
| 2 | -0.946752 | -0.273491 | 0.048618 | -0.213393 | -0.192986 | -0.082878 | 2.309992 | -0.766206 | -0.627548 | -0.671058 | -1.322571 | -0.562234 | -0.283081 | 0.136775 | 1.723604 | -0.117659 | -1.317988 | 0.363279 | -0.277050 | -0.571089 | 1.577801 | -1.322768 | 0.704858 | 1.909088 | -1.100197 | 1.926390 | 1.004583 | 1.323553 | 1.140201 | -0.341827 | 0.169695 | -0.433687 | 0.660520 | -0.310395 | 0.310096 | -1.139859 | -1.327669 | 1.631245 | -0.344451 | 1.048508 | 0.931496 | 0.580683 | -0.847996 | 0.084418 | 0.492283 | -0.959638 | -1.255895 | -0.413293 | -0.541169 | 0.547608 | 0.517267 | -0.023047 | 0.241756 | 0.551114 | 1.761429 | -1.302670 | 0.319223 | 0.263780 | 2.145557 | -0.488839 | -0.473603 | -0.283009 | -0.799428 | -3.194428 | -1.084629 | 0.737435 | 1.500338 | -0.819284 | -1.201085 | 0.949149 | 1.404617 | -1.486347 | -1.104838 | -0.962043 | -0.191684 | -0.439817 | 1.359929 | -0.598282 | -0.356564 | 0.364576 | -0.513336 | 0.286595 | 1.605538 | -0.154900 | 0.824022 | 0.243053 | 0.236549 | 1.466388 | -0.981916 | 0.555741 | -0.363123 | 0.778501 | 1.767095 | -0.476952 | 0.049329 | 0.879606 | -0.364928 | 0.128411 | 2.749457 | -1.010847 |
| 3 | -1.387220 | -1.534917 | -0.066422 | -0.088264 | -0.029402 | -0.071118 | -0.757688 | 0.735592 | 1.773338 | -0.434638 | 2.043319 | -0.435111 | -0.110357 | 0.746003 | -0.104525 | -2.133497 | -0.676785 | 0.724912 | -1.046193 | 0.801386 | -0.937223 | 1.384822 | 0.414413 | -0.295478 | 0.610605 | -1.693947 | 0.966431 | 1.385977 | -0.168164 | -1.130732 | 1.268885 | -0.570681 | 0.808352 | 0.670478 | 1.285400 | -0.089506 | -0.651642 | -0.400482 | 2.559269 | 0.518335 | -1.024258 | -2.043574 | -0.475778 | 0.298188 | -1.432107 | 0.511734 | -1.834610 | 2.098122 | -0.515306 | -0.596028 | -0.394286 | -0.162174 | -0.050713 | -0.889216 | 1.099795 | -0.204395 | 0.012405 | -0.504190 | 0.225080 | -2.262695 | 0.920308 | 0.048130 | -0.165522 | -0.310903 | -0.345060 | 0.032862 | -0.005859 | -1.848536 | -1.124328 | -0.838333 | -1.897024 | -0.229243 | 0.457115 | 0.094998 | 0.138301 | 1.758663 | 0.133132 | 0.307533 | -0.539945 | -0.199782 | -2.567191 | 0.890538 | 0.650648 | 1.213533 | 0.467133 | 0.050081 | 0.387966 | 1.065724 | 0.795992 | -0.061138 | -0.111624 | -0.440810 | -0.230357 | -0.884756 | 0.652313 | -1.728789 | -0.450386 | 0.644713 | 0.291186 | -0.522885 |
| 4 | -0.775048 | -1.322793 | -0.235352 | -0.294253 | 0.127108 | 0.092107 | -0.630032 | 1.087019 | -0.783905 | 0.251166 | -0.137515 | 1.617360 | -0.561545 | 1.310734 | 0.631320 | -0.072578 | -0.865085 | -1.219029 | -1.356359 | -0.467649 | 1.030402 | -1.911073 | -0.092631 | -0.178820 | 0.147365 | 0.130019 | -0.101823 | 0.714367 | -0.074302 | -0.755142 | -0.602169 | -0.085107 | 1.129640 | -0.235763 | 0.715382 | 0.024848 | 0.100154 | -0.158527 | 1.357464 | -1.643775 | 0.928006 | -0.037274 | -0.442612 | 1.141942 | -0.808599 | -0.527370 | 1.939088 | 0.125319 | 1.889721 | -0.060412 | -1.167274 | 0.117425 | -0.135198 | 0.110207 | -0.884382 | 0.246614 | 0.192397 | -0.982498 | 1.099040 | 0.549792 | 0.365839 | -0.265884 | 1.657357 | 0.257943 | -1.433409 | -0.466204 | -0.943965 | 2.228402 | 2.380987 | -0.517778 | -1.060250 | -1.163790 | -0.526760 | -0.132170 | 0.163481 | -0.552927 | -1.967059 | 0.235360 | -1.701061 | -2.497817 | 0.178138 | -0.707005 | 1.658619 | -1.077374 | 0.435998 | -0.328984 | -2.299887 | -1.598410 | -0.389210 | -1.358062 | -0.469843 | -0.617446 | 2.099374 | 1.089985 | -1.072374 | 0.436813 | 0.303935 | -1.326014 | 0.784218 | 0.363472 |
| 5 | -0.080335 | -0.943276 | -0.645087 | 0.141489 | -0.451724 | 0.458453 | -2.276437 | 0.680802 | -1.327351 | -1.805111 | -0.652033 | 1.294817 | -0.290068 | -0.180925 | 1.357714 | -0.820235 | 1.467995 | 1.737124 | -0.312363 | 0.501873 | -1.014243 | -0.394802 | 1.440092 | -0.561304 | -1.461889 | 0.689953 | -1.597091 | 0.826629 | 0.274547 | 0.511533 | -1.261085 | 0.322259 | 0.969549 | -2.282244 | -0.016527 | -1.044981 | -0.774399 | 0.037686 | 0.037001 | 0.616157 | -0.303891 | 0.557523 | -0.725930 | 0.907286 | 0.569038 | 1.399535 | 0.265773 | 0.544130 | -0.408473 | 0.747766 | -0.855227 | -1.412677 | -1.836132 | 1.589866 | -1.317803 | 1.068001 | -0.834996 | 1.172594 | 0.828223 | -1.226412 | -0.094523 | -1.192669 | -0.241933 | -0.055338 | -1.550518 | -0.948962 | -0.208797 | -0.792228 | -0.869082 | -0.805022 | -0.211612 | -1.516615 | -0.491590 | 0.863085 | 0.317145 | -0.416597 | -0.302314 | -1.478190 | -0.587574 | -0.072956 | -0.066274 | -0.637828 | -1.669265 | 0.805055 | 1.719470 | -2.275195 | -0.577088 | -0.814041 | -0.200500 | -0.982366 | -1.143118 | 0.701915 | -1.424620 | 1.144449 | -0.546939 | 2.073043 | -0.769523 | -2.229465 | -1.116451 | -0.961431 |
| 6 | -1.488451 | 0.126908 | 1.189080 | -0.182084 | 0.961230 | 0.468225 | 1.085605 | 2.748414 | -0.913140 | -1.532465 | -0.202076 | -0.847412 | -0.016990 | -0.142312 | 0.320635 | -0.017798 | 0.753697 | -0.744811 | -0.824673 | -0.776922 | 0.757231 | 0.442355 | -0.879120 | -0.264243 | -2.562268 | -0.663826 | 1.119185 | 0.880517 | 1.015305 | -0.344245 | -1.851740 | -0.212819 | -1.685163 | -0.477547 | -0.772681 | 1.031310 | -1.216104 | -2.454327 | 0.662238 | 1.108213 | -0.397356 | 0.362048 | -1.092276 | 2.741907 | -0.115820 | 1.586899 | 0.672810 | 0.332536 | -1.060590 | 0.260758 | -0.050721 | 0.627747 | 1.162922 | 0.766537 | -1.381602 | -0.523921 | -1.344495 | 0.683903 | -0.328689 | -0.541843 | 1.609117 | -0.550410 | 0.562979 | 0.682037 | -1.228026 | 1.417586 | -0.521170 | -2.366374 | -0.788556 | 0.650348 | -0.346936 | 1.768988 | -0.175967 | 1.908035 | 0.820664 | -0.326453 | 0.684736 | -0.234297 | 0.038741 | -0.009483 | -1.180871 | -0.538508 | 0.212708 | -1.051730 | -1.094652 | 0.404436 | 0.865372 | 0.659692 | -0.310993 | 0.108985 | 1.022325 | -0.996045 | 0.309449 | -0.978659 | 0.075938 | 0.514214 | 0.159293 | 1.718410 | 0.204179 | -1.207895 |
| 7 | 0.286472 | -1.534012 | -0.226882 | 0.338852 | 2.122907 | 0.489026 | -1.527093 | -1.247740 | 0.234924 | 1.625664 | 0.445660 | 0.098292 | -0.500847 | 1.206076 | 1.409094 | -1.901574 | -0.972437 | 2.531080 | 2.651186 | 0.479345 | 0.981630 | 0.865495 | 0.343510 | -0.459186 | 0.355610 | 0.961723 | 0.013376 | -0.595588 | -1.445703 | -0.253619 | 0.019586 | -0.124790 | -0.541355 | 0.403232 | 0.697630 | 0.185060 | -0.035948 | 1.551134 | 1.154158 | -0.381483 | 0.743617 | 0.102521 | 0.841814 | 0.149571 | 1.142653 | 1.529510 | -0.503620 | 0.807254 | -0.057091 | 1.176818 | -0.822768 | -0.736724 | 0.106161 | 0.258829 | -1.809717 | -0.545601 | 0.574977 | -0.926768 | 0.438019 | -0.457370 | -0.624176 | 0.265460 | 0.521684 | -0.064147 | -1.310288 | 1.225904 | 0.937010 | -0.301910 | -0.149973 | 1.930249 | -0.069998 | 1.012497 | 0.661241 | -0.680191 | 0.614597 | 0.802608 | -0.563782 | 0.158757 | 0.878844 | -1.956311 | 0.222202 | 1.448646 | -0.518243 | -0.649675 | -1.185630 | 0.273132 | -1.369060 | 0.614988 | 1.150410 | -0.495914 | 0.115284 | 0.956114 | 0.065974 | 0.388847 | -0.156504 | -0.479810 | 0.135621 | 0.369009 | 0.959028 | 0.718540 |
| 8 | -0.447856 | 1.045882 | 0.482877 | -1.058106 | 1.029734 | -2.596896 | -1.724348 | 0.586443 | 0.843541 | -0.325004 | -0.283279 | 0.770573 | -0.088651 | 0.785570 | -0.276584 | 0.147415 | 0.272645 | -1.247322 | 2.111648 | 1.430336 | 0.669702 | 0.328802 | -0.224411 | -0.587560 | 0.074323 | 0.092609 | 0.255137 | -0.948627 | -0.828165 | -1.071434 | -0.827305 | -1.349581 | -0.665095 | 3.423394 | 0.993911 | 0.204555 | -1.596853 | -0.943907 | 1.077452 | 0.660019 | 0.287859 | 1.301973 | -0.021436 | 0.898732 | -0.607440 | -0.225480 | 0.913380 | -0.863593 | -1.351949 | 0.253094 | 0.127036 | -0.296113 | 1.109066 | 0.094612 | -0.040919 | -0.833064 | -0.427677 | 0.525910 | -1.809520 | 0.885585 | 0.726529 | -2.070186 | 1.197683 | -0.648302 | 1.148651 | 1.095012 | 0.449124 | 0.835786 | -1.176733 | -1.371338 | 0.256681 | -0.478715 | -1.175634 | -2.143647 | 1.343452 | -1.475402 | -1.596583 | -0.679281 | 1.128381 | 0.458818 | 0.303889 | 0.305150 | 1.005947 | -0.956427 | 0.274486 | -0.846552 | 1.209945 | 0.658084 | -0.714602 | -0.620706 | 0.333845 | 0.177035 | -0.116794 | 0.153268 | 0.468587 | -2.192935 | -0.689951 | -0.293814 | 0.485116 | 0.334806 |
| 9 | 0.347480 | 0.618883 | 0.549647 | -0.415852 | 0.029222 | -1.389495 | -1.427595 | -0.231618 | 0.435496 | 0.388910 | 1.002338 | -0.462431 | -0.099404 | -0.916892 | -0.506537 | 2.251996 | -0.662906 | -0.844510 | 1.064301 | -1.520419 | -0.619414 | -0.670453 | 1.281409 | 1.338395 | 0.372494 | -1.215628 | -1.486572 | 0.889186 | 0.959441 | 1.396477 | 0.808311 | 0.283455 | -0.458633 | 0.499846 | 0.194088 | -1.960958 | 1.889768 | 0.392296 | 0.819627 | 0.729449 | 0.342152 | -0.457284 | 0.361187 | 0.079288 | -1.845328 | -1.204337 | 1.115074 | 1.316234 | -0.348681 | -0.140774 | -0.388398 | 0.170001 | -1.043153 | -2.073123 | 0.781822 | -0.791335 | 1.291572 | -0.572238 | -0.458099 | -0.445831 | 0.851885 | 0.520380 | -0.661242 | 0.040326 | -0.269235 | 0.092172 | 0.395646 | 0.665700 | -1.396582 | -0.887655 | -1.081352 | 0.882378 | -0.073831 | -0.385060 | 0.026628 | 0.511803 | -0.393142 | 0.060187 | 0.339926 | 1.838059 | -0.312538 | -0.274933 | 0.519206 | -0.125611 | -0.797443 | 0.344124 | -0.198020 | -1.021953 | -0.184051 | 1.083779 | 1.695107 | 0.282316 | 0.038833 | 0.849765 | 1.083894 | -1.236913 | -0.697066 | 0.110896 | -0.047088 | -1.617978 |
| 10 | 0.441461 | 0.907560 | -1.653905 | -0.496281 | 2.670706 | -1.876297 | 0.236819 | 1.204385 | -0.933640 | 0.163586 | 1.166799 | 0.046406 | 1.667024 | -0.302887 | 1.604581 | -1.315828 | -0.495805 | 0.352752 | -0.651755 | -0.843650 | 0.524688 | -0.783756 | 0.033822 | 0.699971 | 0.318519 | -0.027963 | -0.165197 | 0.201273 | -0.743809 | -0.709437 | -0.980790 | -1.278165 | -0.079601 | -0.119517 | 0.238626 | 0.417613 | -0.420896 | -1.149342 | 1.655411 | -0.481972 | 0.679773 | 1.253915 | -1.217249 | -1.503279 | 1.826684 | 0.403318 | -0.479396 | -1.422982 | -0.049957 | 0.986830 | 0.142909 | -2.752413 | 0.148747 | 0.342798 | -1.092840 | -0.164047 | -0.137808 | -0.063046 | 0.215079 | -1.003206 | 0.260319 | 0.011398 | -0.483655 | -0.066000 | -0.625011 | -0.085372 | 0.520538 | -0.302514 | -0.221998 | -0.589739 | 0.572292 | 0.424270 | -1.264189 | -1.024026 | 0.711311 | -0.627741 | -0.283410 | 0.846727 | 0.192726 | 0.647382 | 0.543291 | -1.118452 | 0.103448 | -1.242288 | 0.982490 | -0.776254 | 1.832556 | 0.443128 | -0.354471 | 0.853723 | -0.058238 | 0.218617 | -0.745218 | -0.540488 | -0.215999 | -0.299703 | -1.058944 | 0.587957 | 0.203032 | 1.360473 |
| 11 | -0.646125 | 0.174874 | 0.053013 | -0.779909 | -1.591733 | 0.513934 | 2.437710 | -1.324330 | 0.582249 | -0.906698 | 0.526615 | -1.041471 | 0.389680 | 1.695538 | 0.772654 | 0.112731 | -0.170210 | 0.685912 | -0.271861 | -1.177548 | 0.212951 | 0.846986 | -2.075929 | 1.036487 | -0.033262 | -0.181538 | 1.936826 | 0.307116 | -0.389530 | 0.081393 | -0.172243 | 0.499961 | 1.166442 | -1.426367 | 0.093238 | -0.932441 | 1.153108 | 1.262518 | -0.137963 | -1.093136 | -0.007954 | -0.552793 | 0.384380 | -0.650977 | 0.346300 | -1.721331 | 0.962296 | 0.088728 | 0.264382 | 0.283713 | -0.582046 | -1.169949 | 1.692721 | -0.288120 | 1.592322 | 1.296432 | 0.280509 | 0.067892 | 0.985161 | -0.252103 | 0.080729 | 0.808056 | -0.694683 | 1.060823 | 0.718623 | -1.264144 | -2.407523 | -0.126773 | 0.665170 | 0.322832 | 0.780788 | 1.824677 | 1.432669 | 1.765027 | 0.725970 | -2.264705 | 0.336495 | 1.164323 | -0.564543 | 1.624526 | -1.779062 | -1.264981 | 1.026026 | 1.116088 | 0.468142 | 0.012935 | 0.557476 | -0.527578 | -0.840951 | 2.231445 | 0.869708 | -0.994932 | -1.032399 | -0.443402 | -0.881692 | 0.160978 | -0.789478 | -0.666533 | -2.805113 | 0.453382 |
| 12 | 0.948988 | -0.853412 | -1.196164 | 2.731993 | 0.296066 | -0.204471 | 0.317078 | -0.877148 | -1.431847 | -0.044065 | -0.365091 | -0.428174 | -0.339353 | 2.004689 | -0.080395 | -0.442292 | 0.278239 | -0.759201 | -0.019216 | 0.618994 | 1.261925 | -1.275646 | 0.433596 | -1.170885 | -1.112782 | -0.432046 | 0.265471 | -0.500993 | 0.935088 | 2.528680 | 1.583809 | 0.178768 | 0.315660 | -1.195633 | 0.648478 | -1.516979 | -1.101153 | 1.173616 | -0.431871 | -1.061645 | 0.599014 | 0.172550 | 0.955667 | 1.140384 | 1.201485 | -0.721876 | 0.693461 | -0.321924 | -0.437763 | 0.438030 | 0.097029 | 0.847195 | 0.789094 | 0.148428 | 0.041313 | -0.759424 | 0.839221 | -1.140863 | -0.618955 | 0.501798 | -0.267875 | 0.658800 | -0.556564 | -2.268237 | 0.617289 | 0.555501 | 1.627797 | -1.865598 | 1.417398 | 2.402963 | 0.161924 | -0.662892 | 0.763113 | 1.242690 | -0.867213 | -0.121499 | -0.191335 | 0.250297 | 1.144850 | 0.205816 | 1.197560 | 1.122772 | -0.776253 | 0.827030 | -0.538310 | -0.780036 | 1.459183 | 0.361616 | 0.290079 | 0.150505 | -1.163992 | -0.713990 | -0.580532 | 0.589687 | -0.153785 | -0.043701 | 0.628577 | -1.104668 | -0.629965 | -1.525120 |
| 13 | 1.621971 | 0.995606 | -0.872167 | -0.780289 | 0.956716 | -0.156825 | -0.504695 | 0.925700 | -0.678389 | 1.694838 | 0.502272 | -0.590113 | -0.522866 | -0.099004 | -1.988062 | -1.098673 | -1.841698 | 1.178956 | -2.706702 | -0.478605 | 1.177141 | -0.515479 | -0.402335 | -0.832978 | -0.152030 | -0.347423 | -0.273446 | 1.202697 | 0.468335 | -1.157536 | -2.213232 | -0.501185 | -1.823858 | 2.115264 | 0.755460 | 0.334774 | 0.332466 | -0.609013 | 0.909790 | -0.016546 | -1.609345 | 1.614166 | -0.810888 | 0.798551 | 1.678686 | 0.481248 | 0.961285 | -0.063173 | 0.398677 | -0.398891 | 0.249499 | 0.172473 | 0.405300 | -0.416043 | 0.305549 | 0.142295 | -1.136132 | 1.342359 | -0.130286 | 0.142391 | 0.071631 | 0.486035 | -0.144565 | -0.878337 | 0.169532 | -0.175691 | 0.091485 | -0.897114 | -0.193903 | 2.258670 | 0.143906 | 0.099816 | 0.791653 | -1.397661 | 0.482550 | 1.358030 | 1.560600 | -1.381477 | -1.578211 | 0.664002 | -1.158867 | -0.375162 | -0.979115 | 0.840685 | 0.604745 | 0.097887 | 0.716368 | 0.944855 | 0.038801 | 1.107434 | 1.500065 | 0.075016 | 0.443514 | -0.105465 | 0.318458 | 0.376682 | 0.597129 | 1.415526 | 0.994937 | -0.884685 |
| 14 | 0.071166 | 0.343662 | 2.433938 | -0.042587 | 0.910802 | 0.481342 | -0.360796 | 0.589778 | 0.471210 | 0.564315 | -0.225857 | 0.969018 | 0.855878 | 0.931441 | -1.710780 | -2.697154 | 0.089796 | -0.615560 | -0.537598 | 1.102773 | 0.693529 | -0.524739 | -0.299794 | -2.347619 | 0.037542 | -0.558815 | 0.013794 | 0.744140 | -0.377256 | -0.319094 | 0.603276 | -0.438833 | 0.180760 | -0.152453 | 0.028693 | 0.650226 | -0.067746 | -1.093757 | 0.037948 | -0.689346 | -0.761600 | 1.023280 | -0.363505 | 1.068503 | 0.932315 | 0.378817 | -0.891562 | 0.742064 | 1.325129 | 0.837327 | 0.690786 | -0.288541 | 1.745881 | -0.955266 | -1.910782 | -1.065206 | 1.325527 | -0.323187 | -0.091827 | 0.955824 | -1.007064 | 0.434186 | -1.230731 | 1.587210 | 0.362208 | -0.331853 | -0.632472 | -1.079229 | -0.202143 | -0.275998 | -0.308350 | 1.520885 | 0.459330 | -0.253304 | 0.625058 | -1.919540 | -0.697442 | 0.764770 | -1.249237 | 0.665884 | -1.201136 | 0.079870 | 0.658896 | -0.499730 | -0.367358 | 0.471484 | -0.114086 | -0.383408 | 0.101132 | -0.499628 | 0.703188 | 0.403480 | -1.655196 | 0.589022 | -0.121515 | -1.047791 | -1.683455 | 1.171111 | 1.006329 | 1.297786 |
| 15 | 1.029879 | -0.698930 | -0.184832 | 1.150489 | 0.384422 | 1.693125 | -0.461837 | -0.068983 | 1.207094 | 0.813055 | 0.119659 | 1.832619 | -0.469535 | -0.232179 | -0.984775 | -1.803157 | 1.311682 | 1.470984 | -1.011112 | -0.744857 | -0.871453 | -1.042460 | 0.598914 | 0.329399 | 0.786636 | -0.108324 | 0.469500 | 0.221406 | 0.221537 | 1.066485 | 0.221090 | -2.009153 | -1.038680 | -0.162111 | 0.579386 | 0.701756 | 1.335109 | -0.858699 | -0.692571 | 0.074357 | -0.176621 | 2.610293 | 0.142230 | -1.041303 | 0.496700 | -0.007926 | 0.849595 | -1.402649 | 0.779395 | 0.640210 | -1.028239 | 0.541264 | 0.430742 | 1.180286 | 0.835227 | -1.331011 | 0.178413 | -1.223987 | 1.876090 | -0.554517 | 0.500480 | -0.742559 | 0.798072 | -1.751768 | -0.107674 | 0.126327 | -0.750153 | 0.923747 | -1.273433 | 0.062716 | 2.997175 | 0.317092 | 0.420286 | 0.041876 | 1.624116 | 0.990865 | -0.589650 | 0.346901 | -0.659189 | -0.013453 | -0.877305 | 0.140773 | 0.897742 | 2.120976 | -1.667763 | -1.056205 | -0.341809 | -0.546300 | 0.554935 | -0.099859 | 0.299544 | 0.929747 | -0.333904 | -0.798100 | -1.724041 | 0.376362 | -0.532587 | 0.357206 | 0.427705 | 0.235769 |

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
| A | 0 | 0 | 0.401163 | -0.294344 | -1.819747 | 0.480416 | -0.231255 | -0.148677 | 2.059743 | -0.013559 | 0.532872 | 0.678510 | 0.201364 | -1.877001 | -0.970092 | 0.105940 | 0.539787 | -0.567238 | 1.019832 | -1.759062 | 1.528344 | 0.289415 | 0.442096 | -0.139827 | -0.385461 | 0.263301 | 0.239760 | 0.397317 | -0.596211 | -1.083609 | 0.784920 | -1.591188 | -1.089849 | 0.060757 | 0.172503 | 0.551764 | -0.106116 | -0.977988 | 2.228292 | -0.046246 | -1.178937 | -0.083786 | 0.343207 | 0.878907 | 1.662050 | -0.391689 | -0.687349 | -0.252086 | 0.172729 | 1.917089 | 0.157070 | 0.737791 | -1.106860 | 1.273805 | 1.637931 | 1.126938 | -0.519896 | -1.576362 | 0.396578 | -0.443972 | -1.027585 | -0.089685 | -4.133351 | 1.505019 | 2.520350 | -1.823311 | 0.538440 | -0.478647 | 0.785193 | 0.280905 | -0.612487 | 0.825403 | 0.024842 | 1.652787 | 0.769104 | 0.770858 | -0.558522 | -0.064561 | 1.280084 | -0.548956 | -1.970934 | -1.196926 | 0.624364 | -0.833114 | 0.005236 | -1.424315 | -0.065370 | 0.441523 | -2.039451 | -0.234362 | -1.917217 | 0.069276 | -0.245426 | -3.291316 | -1.333494 | -0.117383 | 0.201290 | -0.263045 | 0.894611 | 1.478916 | -0.855398 | -0.053496 |
| 1 | 1.157103 | -0.258638 | -0.338109 | -0.353958 | 1.021051 | 0.636240 | -0.249918 | 0.969650 | 0.025879 | -0.028519 | -0.416140 | -1.518557 | -0.242216 | -1.434530 | -0.609003 | -0.975055 | 0.861889 | 0.733757 | 2.377817 | 0.391074 | 0.822610 | -0.820505 | -1.002911 | -1.509890 | 1.580893 | -0.075558 | 0.962356 | 1.760622 | -0.203638 | 0.357883 | -0.427273 | -1.458773 | -0.337978 | -1.133589 | 1.556258 | 1.401344 | 0.216065 | -0.614629 | -1.059222 | -1.196879 | -0.382355 | -0.135300 | 1.104773 | -1.758307 | -0.604170 | -0.268308 | 0.865145 | -0.636983 | 1.319341 | -0.273345 | 1.671762 | -2.101024 | 1.978940 | 0.674919 | -0.058198 | 1.355467 | 1.279560 | -0.673117 | -1.506431 | 0.939917 | 0.269036 | 0.055086 | -0.607943 | 0.566783 | 0.095529 | -1.600097 | 1.054944 | 1.642855 | -1.406377 | 0.228685 | -0.934813 | -0.124016 | 0.598911 | 0.532746 | 0.180056 | 0.809103 | -0.245920 | -0.370062 | 1.655781 | 0.188476 | -0.415611 | 0.527123 | -0.759624 | 0.245069 | -1.266421 | -0.029288 | -0.525176 | -1.062404 | 1.170335 | -1.192894 | -0.264179 | -0.211042 | 0.823338 | -1.335623 | -0.491470 | 0.881850 | 0.073079 | -0.542196 | -0.065708 | 0.210661 |
| 2 | -0.946752 | -0.273491 | 0.048618 | -0.213393 | -0.192986 | -0.082878 | 2.309992 | -0.766206 | -0.627548 | -0.671058 | -1.322571 | -0.562234 | -0.283081 | 0.136775 | 1.723604 | -0.117659 | -1.317988 | 0.363279 | -0.277050 | -0.571089 | 1.577801 | -1.322768 | 0.704858 | 1.909088 | -1.100197 | 1.926390 | 1.004583 | 1.323553 | 1.140201 | -0.341827 | 0.169695 | -0.433687 | 0.660520 | -0.310395 | 0.310096 | -1.139859 | -1.327669 | 1.631245 | -0.344451 | 1.048508 | 0.931496 | 0.580683 | -0.847996 | 0.084418 | 0.492283 | -0.959638 | -1.255895 | -0.413293 | -0.541169 | 0.547608 | 0.517267 | -0.023047 | 0.241756 | 0.551114 | 1.761429 | -1.302670 | 0.319223 | 0.263780 | 2.145557 | -0.488839 | -0.473603 | -0.283009 | -0.799428 | -3.194428 | -1.084629 | 0.737435 | 1.500338 | -0.819284 | -1.201085 | 0.949149 | 1.404617 | -1.486347 | -1.104838 | -0.962043 | -0.191684 | -0.439817 | 1.359929 | -0.598282 | -0.356564 | 0.364576 | -0.513336 | 0.286595 | 1.605538 | -0.154900 | 0.824022 | 0.243053 | 0.236549 | 1.466388 | -0.981916 | 0.555741 | -0.363123 | 0.778501 | 1.767095 | -0.476952 | 0.049329 | 0.879606 | -0.364928 | 0.128411 | 2.749457 | -1.010847 |
| 3 | -1.387220 | -1.534917 | -0.066422 | -0.088264 | -0.029402 | -0.071118 | -0.757688 | 0.735592 | 1.773338 | -0.434638 | 2.043319 | -0.435111 | -0.110357 | 0.746003 | -0.104525 | -2.133497 | -0.676785 | 0.724912 | -1.046193 | 0.801386 | -0.937223 | 1.384822 | 0.414413 | -0.295478 | 0.610605 | -1.693947 | 0.966431 | 1.385977 | -0.168164 | -1.130732 | 1.268885 | -0.570681 | 0.808352 | 0.670478 | 1.285400 | -0.089506 | -0.651642 | -0.400482 | 2.559269 | 0.518335 | -1.024258 | -2.043574 | -0.475778 | 0.298188 | -1.432107 | 0.511734 | -1.834610 | 2.098122 | -0.515306 | -0.596028 | -0.394286 | -0.162174 | -0.050713 | -0.889216 | 1.099795 | -0.204395 | 0.012405 | -0.504190 | 0.225080 | -2.262695 | 0.920308 | 0.048130 | -0.165522 | -0.310903 | -0.345060 | 0.032862 | -0.005859 | -1.848536 | -1.124328 | -0.838333 | -1.897024 | -0.229243 | 0.457115 | 0.094998 | 0.138301 | 1.758663 | 0.133132 | 0.307533 | -0.539945 | -0.199782 | -2.567191 | 0.890538 | 0.650648 | 1.213533 | 0.467133 | 0.050081 | 0.387966 | 1.065724 | 0.795992 | -0.061138 | -0.111624 | -0.440810 | -0.230357 | -0.884756 | 0.652313 | -1.728789 | -0.450386 | 0.644713 | 0.291186 | -0.522885 |
| 1 | 0 | -0.775048 | -1.322793 | -0.235352 | -0.294253 | 0.127108 | 0.092107 | -0.630032 | 1.087019 | -0.783905 | 0.251166 | -0.137515 | 1.617360 | -0.561545 | 1.310734 | 0.631320 | -0.072578 | -0.865085 | -1.219029 | -1.356359 | -0.467649 | 1.030402 | -1.911073 | -0.092631 | -0.178820 | 0.147365 | 0.130019 | -0.101823 | 0.714367 | -0.074302 | -0.755142 | -0.602169 | -0.085107 | 1.129640 | -0.235763 | 0.715382 | 0.024848 | 0.100154 | -0.158527 | 1.357464 | -1.643775 | 0.928006 | -0.037274 | -0.442612 | 1.141942 | -0.808599 | -0.527370 | 1.939088 | 0.125319 | 1.889721 | -0.060412 | -1.167274 | 0.117425 | -0.135198 | 0.110207 | -0.884382 | 0.246614 | 0.192397 | -0.982498 | 1.099040 | 0.549792 | 0.365839 | -0.265884 | 1.657357 | 0.257943 | -1.433409 | -0.466204 | -0.943965 | 2.228402 | 2.380987 | -0.517778 | -1.060250 | -1.163790 | -0.526760 | -0.132170 | 0.163481 | -0.552927 | -1.967059 | 0.235360 | -1.701061 | -2.497817 | 0.178138 | -0.707005 | 1.658619 | -1.077374 | 0.435998 | -0.328984 | -2.299887 | -1.598410 | -0.389210 | -1.358062 | -0.469843 | -0.617446 | 2.099374 | 1.089985 | -1.072374 | 0.436813 | 0.303935 | -1.326014 | 0.784218 | 0.363472 |
| 1 | -0.080335 | -0.943276 | -0.645087 | 0.141489 | -0.451724 | 0.458453 | -2.276437 | 0.680802 | -1.327351 | -1.805111 | -0.652033 | 1.294817 | -0.290068 | -0.180925 | 1.357714 | -0.820235 | 1.467995 | 1.737124 | -0.312363 | 0.501873 | -1.014243 | -0.394802 | 1.440092 | -0.561304 | -1.461889 | 0.689953 | -1.597091 | 0.826629 | 0.274547 | 0.511533 | -1.261085 | 0.322259 | 0.969549 | -2.282244 | -0.016527 | -1.044981 | -0.774399 | 0.037686 | 0.037001 | 0.616157 | -0.303891 | 0.557523 | -0.725930 | 0.907286 | 0.569038 | 1.399535 | 0.265773 | 0.544130 | -0.408473 | 0.747766 | -0.855227 | -1.412677 | -1.836132 | 1.589866 | -1.317803 | 1.068001 | -0.834996 | 1.172594 | 0.828223 | -1.226412 | -0.094523 | -1.192669 | -0.241933 | -0.055338 | -1.550518 | -0.948962 | -0.208797 | -0.792228 | -0.869082 | -0.805022 | -0.211612 | -1.516615 | -0.491590 | 0.863085 | 0.317145 | -0.416597 | -0.302314 | -1.478190 | -0.587574 | -0.072956 | -0.066274 | -0.637828 | -1.669265 | 0.805055 | 1.719470 | -2.275195 | -0.577088 | -0.814041 | -0.200500 | -0.982366 | -1.143118 | 0.701915 | -1.424620 | 1.144449 | -0.546939 | 2.073043 | -0.769523 | -2.229465 | -1.116451 | -0.961431 |
| 2 | -1.488451 | 0.126908 | 1.189080 | -0.182084 | 0.961230 | 0.468225 | 1.085605 | 2.748414 | -0.913140 | -1.532465 | -0.202076 | -0.847412 | -0.016990 | -0.142312 | 0.320635 | -0.017798 | 0.753697 | -0.744811 | -0.824673 | -0.776922 | 0.757231 | 0.442355 | -0.879120 | -0.264243 | -2.562268 | -0.663826 | 1.119185 | 0.880517 | 1.015305 | -0.344245 | -1.851740 | -0.212819 | -1.685163 | -0.477547 | -0.772681 | 1.031310 | -1.216104 | -2.454327 | 0.662238 | 1.108213 | -0.397356 | 0.362048 | -1.092276 | 2.741907 | -0.115820 | 1.586899 | 0.672810 | 0.332536 | -1.060590 | 0.260758 | -0.050721 | 0.627747 | 1.162922 | 0.766537 | -1.381602 | -0.523921 | -1.344495 | 0.683903 | -0.328689 | -0.541843 | 1.609117 | -0.550410 | 0.562979 | 0.682037 | -1.228026 | 1.417586 | -0.521170 | -2.366374 | -0.788556 | 0.650348 | -0.346936 | 1.768988 | -0.175967 | 1.908035 | 0.820664 | -0.326453 | 0.684736 | -0.234297 | 0.038741 | -0.009483 | -1.180871 | -0.538508 | 0.212708 | -1.051730 | -1.094652 | 0.404436 | 0.865372 | 0.659692 | -0.310993 | 0.108985 | 1.022325 | -0.996045 | 0.309449 | -0.978659 | 0.075938 | 0.514214 | 0.159293 | 1.718410 | 0.204179 | -1.207895 |
| 3 | 0.286472 | -1.534012 | -0.226882 | 0.338852 | 2.122907 | 0.489026 | -1.527093 | -1.247740 | 0.234924 | 1.625664 | 0.445660 | 0.098292 | -0.500847 | 1.206076 | 1.409094 | -1.901574 | -0.972437 | 2.531080 | 2.651186 | 0.479345 | 0.981630 | 0.865495 | 0.343510 | -0.459186 | 0.355610 | 0.961723 | 0.013376 | -0.595588 | -1.445703 | -0.253619 | 0.019586 | -0.124790 | -0.541355 | 0.403232 | 0.697630 | 0.185060 | -0.035948 | 1.551134 | 1.154158 | -0.381483 | 0.743617 | 0.102521 | 0.841814 | 0.149571 | 1.142653 | 1.529510 | -0.503620 | 0.807254 | -0.057091 | 1.176818 | -0.822768 | -0.736724 | 0.106161 | 0.258829 | -1.809717 | -0.545601 | 0.574977 | -0.926768 | 0.438019 | -0.457370 | -0.624176 | 0.265460 | 0.521684 | -0.064147 | -1.310288 | 1.225904 | 0.937010 | -0.301910 | -0.149973 | 1.930249 | -0.069998 | 1.012497 | 0.661241 | -0.680191 | 0.614597 | 0.802608 | -0.563782 | 0.158757 | 0.878844 | -1.956311 | 0.222202 | 1.448646 | -0.518243 | -0.649675 | -1.185630 | 0.273132 | -1.369060 | 0.614988 | 1.150410 | -0.495914 | 0.115284 | 0.956114 | 0.065974 | 0.388847 | -0.156504 | -0.479810 | 0.135621 | 0.369009 | 0.959028 | 0.718540 |
| B | 0 | 0 | -0.447856 | 1.045882 | 0.482877 | -1.058106 | 1.029734 | -2.596896 | -1.724348 | 0.586443 | 0.843541 | -0.325004 | -0.283279 | 0.770573 | -0.088651 | 0.785570 | -0.276584 | 0.147415 | 0.272645 | -1.247322 | 2.111648 | 1.430336 | 0.669702 | 0.328802 | -0.224411 | -0.587560 | 0.074323 | 0.092609 | 0.255137 | -0.948627 | -0.828165 | -1.071434 | -0.827305 | -1.349581 | -0.665095 | 3.423394 | 0.993911 | 0.204555 | -1.596853 | -0.943907 | 1.077452 | 0.660019 | 0.287859 | 1.301973 | -0.021436 | 0.898732 | -0.607440 | -0.225480 | 0.913380 | -0.863593 | -1.351949 | 0.253094 | 0.127036 | -0.296113 | 1.109066 | 0.094612 | -0.040919 | -0.833064 | -0.427677 | 0.525910 | -1.809520 | 0.885585 | 0.726529 | -2.070186 | 1.197683 | -0.648302 | 1.148651 | 1.095012 | 0.449124 | 0.835786 | -1.176733 | -1.371338 | 0.256681 | -0.478715 | -1.175634 | -2.143647 | 1.343452 | -1.475402 | -1.596583 | -0.679281 | 1.128381 | 0.458818 | 0.303889 | 0.305150 | 1.005947 | -0.956427 | 0.274486 | -0.846552 | 1.209945 | 0.658084 | -0.714602 | -0.620706 | 0.333845 | 0.177035 | -0.116794 | 0.153268 | 0.468587 | -2.192935 | -0.689951 | -0.293814 | 0.485116 | 0.334806 |
| 1 | 0.347480 | 0.618883 | 0.549647 | -0.415852 | 0.029222 | -1.389495 | -1.427595 | -0.231618 | 0.435496 | 0.388910 | 1.002338 | -0.462431 | -0.099404 | -0.916892 | -0.506537 | 2.251996 | -0.662906 | -0.844510 | 1.064301 | -1.520419 | -0.619414 | -0.670453 | 1.281409 | 1.338395 | 0.372494 | -1.215628 | -1.486572 | 0.889186 | 0.959441 | 1.396477 | 0.808311 | 0.283455 | -0.458633 | 0.499846 | 0.194088 | -1.960958 | 1.889768 | 0.392296 | 0.819627 | 0.729449 | 0.342152 | -0.457284 | 0.361187 | 0.079288 | -1.845328 | -1.204337 | 1.115074 | 1.316234 | -0.348681 | -0.140774 | -0.388398 | 0.170001 | -1.043153 | -2.073123 | 0.781822 | -0.791335 | 1.291572 | -0.572238 | -0.458099 | -0.445831 | 0.851885 | 0.520380 | -0.661242 | 0.040326 | -0.269235 | 0.092172 | 0.395646 | 0.665700 | -1.396582 | -0.887655 | -1.081352 | 0.882378 | -0.073831 | -0.385060 | 0.026628 | 0.511803 | -0.393142 | 0.060187 | 0.339926 | 1.838059 | -0.312538 | -0.274933 | 0.519206 | -0.125611 | -0.797443 | 0.344124 | -0.198020 | -1.021953 | -0.184051 | 1.083779 | 1.695107 | 0.282316 | 0.038833 | 0.849765 | 1.083894 | -1.236913 | -0.697066 | 0.110896 | -0.047088 | -1.617978 |
| 2 | 0.441461 | 0.907560 | -1.653905 | -0.496281 | 2.670706 | -1.876297 | 0.236819 | 1.204385 | -0.933640 | 0.163586 | 1.166799 | 0.046406 | 1.667024 | -0.302887 | 1.604581 | -1.315828 | -0.495805 | 0.352752 | -0.651755 | -0.843650 | 0.524688 | -0.783756 | 0.033822 | 0.699971 | 0.318519 | -0.027963 | -0.165197 | 0.201273 | -0.743809 | -0.709437 | -0.980790 | -1.278165 | -0.079601 | -0.119517 | 0.238626 | 0.417613 | -0.420896 | -1.149342 | 1.655411 | -0.481972 | 0.679773 | 1.253915 | -1.217249 | -1.503279 | 1.826684 | 0.403318 | -0.479396 | -1.422982 | -0.049957 | 0.986830 | 0.142909 | -2.752413 | 0.148747 | 0.342798 | -1.092840 | -0.164047 | -0.137808 | -0.063046 | 0.215079 | -1.003206 | 0.260319 | 0.011398 | -0.483655 | -0.066000 | -0.625011 | -0.085372 | 0.520538 | -0.302514 | -0.221998 | -0.589739 | 0.572292 | 0.424270 | -1.264189 | -1.024026 | 0.711311 | -0.627741 | -0.283410 | 0.846727 | 0.192726 | 0.647382 | 0.543291 | -1.118452 | 0.103448 | -1.242288 | 0.982490 | -0.776254 | 1.832556 | 0.443128 | -0.354471 | 0.853723 | -0.058238 | 0.218617 | -0.745218 | -0.540488 | -0.215999 | -0.299703 | -1.058944 | 0.587957 | 0.203032 | 1.360473 |
| 3 | -0.646125 | 0.174874 | 0.053013 | -0.779909 | -1.591733 | 0.513934 | 2.437710 | -1.324330 | 0.582249 | -0.906698 | 0.526615 | -1.041471 | 0.389680 | 1.695538 | 0.772654 | 0.112731 | -0.170210 | 0.685912 | -0.271861 | -1.177548 | 0.212951 | 0.846986 | -2.075929 | 1.036487 | -0.033262 | -0.181538 | 1.936826 | 0.307116 | -0.389530 | 0.081393 | -0.172243 | 0.499961 | 1.166442 | -1.426367 | 0.093238 | -0.932441 | 1.153108 | 1.262518 | -0.137963 | -1.093136 | -0.007954 | -0.552793 | 0.384380 | -0.650977 | 0.346300 | -1.721331 | 0.962296 | 0.088728 | 0.264382 | 0.283713 | -0.582046 | -1.169949 | 1.692721 | -0.288120 | 1.592322 | 1.296432 | 0.280509 | 0.067892 | 0.985161 | -0.252103 | 0.080729 | 0.808056 | -0.694683 | 1.060823 | 0.718623 | -1.264144 | -2.407523 | -0.126773 | 0.665170 | 0.322832 | 0.780788 | 1.824677 | 1.432669 | 1.765027 | 0.725970 | -2.264705 | 0.336495 | 1.164323 | -0.564543 | 1.624526 | -1.779062 | -1.264981 | 1.026026 | 1.116088 | 0.468142 | 0.012935 | 0.557476 | -0.527578 | -0.840951 | 2.231445 | 0.869708 | -0.994932 | -1.032399 | -0.443402 | -0.881692 | 0.160978 | -0.789478 | -0.666533 | -2.805113 | 0.453382 |
| 1 | 0 | 0.948988 | -0.853412 | -1.196164 | 2.731993 | 0.296066 | -0.204471 | 0.317078 | -0.877148 | -1.431847 | -0.044065 | -0.365091 | -0.428174 | -0.339353 | 2.004689 | -0.080395 | -0.442292 | 0.278239 | -0.759201 | -0.019216 | 0.618994 | 1.261925 | -1.275646 | 0.433596 | -1.170885 | -1.112782 | -0.432046 | 0.265471 | -0.500993 | 0.935088 | 2.528680 | 1.583809 | 0.178768 | 0.315660 | -1.195633 | 0.648478 | -1.516979 | -1.101153 | 1.173616 | -0.431871 | -1.061645 | 0.599014 | 0.172550 | 0.955667 | 1.140384 | 1.201485 | -0.721876 | 0.693461 | -0.321924 | -0.437763 | 0.438030 | 0.097029 | 0.847195 | 0.789094 | 0.148428 | 0.041313 | -0.759424 | 0.839221 | -1.140863 | -0.618955 | 0.501798 | -0.267875 | 0.658800 | -0.556564 | -2.268237 | 0.617289 | 0.555501 | 1.627797 | -1.865598 | 1.417398 | 2.402963 | 0.161924 | -0.662892 | 0.763113 | 1.242690 | -0.867213 | -0.121499 | -0.191335 | 0.250297 | 1.144850 | 0.205816 | 1.197560 | 1.122772 | -0.776253 | 0.827030 | -0.538310 | -0.780036 | 1.459183 | 0.361616 | 0.290079 | 0.150505 | -1.163992 | -0.713990 | -0.580532 | 0.589687 | -0.153785 | -0.043701 | 0.628577 | -1.104668 | -0.629965 | -1.525120 |
| 1 | 1.621971 | 0.995606 | -0.872167 | -0.780289 | 0.956716 | -0.156825 | -0.504695 | 0.925700 | -0.678389 | 1.694838 | 0.502272 | -0.590113 | -0.522866 | -0.099004 | -1.988062 | -1.098673 | -1.841698 | 1.178956 | -2.706702 | -0.478605 | 1.177141 | -0.515479 | -0.402335 | -0.832978 | -0.152030 | -0.347423 | -0.273446 | 1.202697 | 0.468335 | -1.157536 | -2.213232 | -0.501185 | -1.823858 | 2.115264 | 0.755460 | 0.334774 | 0.332466 | -0.609013 | 0.909790 | -0.016546 | -1.609345 | 1.614166 | -0.810888 | 0.798551 | 1.678686 | 0.481248 | 0.961285 | -0.063173 | 0.398677 | -0.398891 | 0.249499 | 0.172473 | 0.405300 | -0.416043 | 0.305549 | 0.142295 | -1.136132 | 1.342359 | -0.130286 | 0.142391 | 0.071631 | 0.486035 | -0.144565 | -0.878337 | 0.169532 | -0.175691 | 0.091485 | -0.897114 | -0.193903 | 2.258670 | 0.143906 | 0.099816 | 0.791653 | -1.397661 | 0.482550 | 1.358030 | 1.560600 | -1.381477 | -1.578211 | 0.664002 | -1.158867 | -0.375162 | -0.979115 | 0.840685 | 0.604745 | 0.097887 | 0.716368 | 0.944855 | 0.038801 | 1.107434 | 1.500065 | 0.075016 | 0.443514 | -0.105465 | 0.318458 | 0.376682 | 0.597129 | 1.415526 | 0.994937 | -0.884685 |
| 2 | 0.071166 | 0.343662 | 2.433938 | -0.042587 | 0.910802 | 0.481342 | -0.360796 | 0.589778 | 0.471210 | 0.564315 | -0.225857 | 0.969018 | 0.855878 | 0.931441 | -1.710780 | -2.697154 | 0.089796 | -0.615560 | -0.537598 | 1.102773 | 0.693529 | -0.524739 | -0.299794 | -2.347619 | 0.037542 | -0.558815 | 0.013794 | 0.744140 | -0.377256 | -0.319094 | 0.603276 | -0.438833 | 0.180760 | -0.152453 | 0.028693 | 0.650226 | -0.067746 | -1.093757 | 0.037948 | -0.689346 | -0.761600 | 1.023280 | -0.363505 | 1.068503 | 0.932315 | 0.378817 | -0.891562 | 0.742064 | 1.325129 | 0.837327 | 0.690786 | -0.288541 | 1.745881 | -0.955266 | -1.910782 | -1.065206 | 1.325527 | -0.323187 | -0.091827 | 0.955824 | -1.007064 | 0.434186 | -1.230731 | 1.587210 | 0.362208 | -0.331853 | -0.632472 | -1.079229 | -0.202143 | -0.275998 | -0.308350 | 1.520885 | 0.459330 | -0.253304 | 0.625058 | -1.919540 | -0.697442 | 0.764770 | -1.249237 | 0.665884 | -1.201136 | 0.079870 | 0.658896 | -0.499730 | -0.367358 | 0.471484 | -0.114086 | -0.383408 | 0.101132 | -0.499628 | 0.703188 | 0.403480 | -1.655196 | 0.589022 | -0.121515 | -1.047791 | -1.683455 | 1.171111 | 1.006329 | 1.297786 |
| 3 | 1.029879 | -0.698930 | -0.184832 | 1.150489 | 0.384422 | 1.693125 | -0.461837 | -0.068983 | 1.207094 | 0.813055 | 0.119659 | 1.832619 | -0.469535 | -0.232179 | -0.984775 | -1.803157 | 1.311682 | 1.470984 | -1.011112 | -0.744857 | -0.871453 | -1.042460 | 0.598914 | 0.329399 | 0.786636 | -0.108324 | 0.469500 | 0.221406 | 0.221537 | 1.066485 | 0.221090 | -2.009153 | -1.038680 | -0.162111 | 0.579386 | 0.701756 | 1.335109 | -0.858699 | -0.692571 | 0.074357 | -0.176621 | 2.610293 | 0.142230 | -1.041303 | 0.496700 | -0.007926 | 0.849595 | -1.402649 | 0.779395 | 0.640210 | -1.028239 | 0.541264 | 0.430742 | 1.180286 | 0.835227 | -1.331011 | 0.178413 | -1.223987 | 1.876090 | -0.554517 | 0.500480 | -0.742559 | 0.798072 | -1.751768 | -0.107674 | 0.126327 | -0.750153 | 0.923747 | -1.273433 | 0.062716 | 2.997175 | 0.317092 | 0.420286 | 0.041876 | 1.624116 | 0.990865 | -0.589650 | 0.346901 | -0.659189 | -0.013453 | -0.877305 | 0.140773 | 0.897742 | 2.120976 | -1.667763 | -1.056205 | -0.341809 | -0.546300 | 0.554935 | -0.099859 | 0.299544 | 0.929747 | -0.333904 | -0.798100 | -1.724041 | 0.376362 | -0.532587 | 0.357206 | 0.427705 | 0.235769 |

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
<table id="T_5f5e6">
  <thead>
    <tr>
      <th class="blank level0" >&nbsp;</th>
      <th id="T_5f5e6_level0_col0" class="col_heading level0 col0" >c1</th>
      <th id="T_5f5e6_level0_col1" class="col_heading level0 col1" >c2</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th id="T_5f5e6_level0_row0" class="row_heading level0 row0" >i1</th>
      <td id="T_5f5e6_row0_col0" class="data row0 col0" >1</td>
      <td id="T_5f5e6_row0_col1" class="data row0 col1" >2</td>
    </tr>
    <tr>
      <th id="T_5f5e6_level0_row1" class="row_heading level0 row1" >i2</th>
      <td id="T_5f5e6_row1_col0" class="data row1 col0" >3</td>
      <td id="T_5f5e6_row1_col1" class="data row1 col1" >4</td>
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
| A | r1 | 1.183846 | 0.894789 | -0.254775 | -0.492576 |
| r2 | -0.093442 | -1.663286 | 1.091275 | 0.751732 |
| B | r1 | -0.101773 | 0.946354 | 0.380268 | 1.383382 |
| r2 | -0.568331 | -0.656837 | -2.022652 | -1.179506 |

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
| A | r1 | 1.183846 | 0.894789 | -0.254775 | -0.492576 |
| r2 | -0.093442 | -1.663286 | 1.091275 | 0.751732 |
| B | r1 | -0.101773 | 0.946354 | 0.380268 | 1.383382 |
| r2 | -0.568331 | -0.656837 | -2.022652 | -1.179506 |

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
| A | r1 | 1.183846 | 0.894789 | -0.254775 | -0.492576 |
| r2 | -0.093442 | -1.663286 | 1.091275 | 0.751732 |
| B | r1 | -0.101773 | 0.946354 | 0.380268 | 1.383382 |
| r2 | -0.568331 | -0.656837 | -2.022652 | -1.179506 |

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
