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
| 2021-01-01 | 3.838262 | 1.963191 |
| 2021-01-02 | 2.398225 | 3.402122 |
| 2021-01-03 | 1.841217 | 4.235842 |
| 2021-01-04 | 3.467157 | 0.842230 |
| 2021-01-05 | 0.047376 | 0.976704 |
| 2021-01-06 | 3.160112 | 4.734744 |
| 2021-01-07 | 1.671753 | 0.265153 |
| 2021-01-08 | 1.076287 | 3.635748 |
| 2021-01-09 | 0.166444 | 2.891875 |
| 2021-01-10 | 4.875542 | 1.172893 |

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
| Monday | Heavy Rain | Dry |
| Tuesday | Dry | Dry |
| Wednesday | Heavy Rain | Heavy Rain |
| Thursday | Dry | Dry |
| Friday | Dry | Heavy Rain |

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
| 1 | -0.332967 | -2.533505 |
| 3 | -1.726258 | -1.388692 |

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
| 0 | -1.269381 | -0.234594 | -0.255258 |
| 2 | -1.207705 | 0.176010 | -0.072968 |
| 4 | -0.862858 | -1.445613 | 0.169196 |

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
| 0 | -1.3 | 0.1 | -0.2 | 1.6 | -0.3 |
| 1 | -0.2 | -0.3 | 0.5 | -2.5 | 1.2 |
| 2 | -1.2 | -2.1 | 0.2 | -0.7 | -0.1 |
| 3 | 1.1 | -1.7 | 0.8 | -1.4 | -0.4 |
| 4 | -0.9 | 0.3 | -1.4 | -0.2 | 0.2 |
| Sum | -2.522 | -3.701 | -0.234 | -3.207 | 0.584 |
| Average | -0.504 | -0.740 | -0.047 | -0.641 | 0.117 |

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
| A | r1 | 0.214604 | -0.483004 | -1.800522 | -1.150690 |
| r2 | 0.291441 | 2.010541 | -0.411796 | 0.999801 |
| B | r1 | -1.349532 | 1.566654 | -0.861423 | -1.985182 |
| r2 | -0.181682 | -0.312855 | 0.296533 | -0.997481 |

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
| A | r1 | 0.214604 | -0.483004 | -1.800522 | -1.150690 |
| r2 | 0.291441 | 2.010541 | -0.411796 | 0.999801 |
| B | r1 | -1.349532 | 1.566654 | -0.861423 | -1.985182 |
| r2 | -0.181682 | -0.312855 | 0.296533 | -0.997481 |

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
| A | r1 | 0.214604 | -0.483004 | -1.800522 | -1.150690 |
| r2 | 0.291441 | 2.010541 | -0.411796 | 0.999801 |
| B | r1 | -1.349532 | 1.566654 | -0.861423 | -1.985182 |
| r2 | -0.181682 | -0.312855 | 0.296533 | -0.997481 |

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
| A | r1 | 0.214604 | -0.483004 | -1.800522 | -1.150690 |
| r2 | 0.291441 | 2.010541 | -0.411796 | 0.999801 |
| B | r1 | -1.349532 | 1.566654 | -0.861423 | -1.985182 |
| r2 | -0.181682 | -0.312855 | 0.296533 | -0.997481 |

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
| A | r1 | 0.214604 | -0.483004 | -1.800522 | -1.150690 |
| r2 | 0.291441 | 2.010541 | -0.411796 | 0.999801 |
| B | r1 | -1.349532 | 1.566654 | -0.861423 | -1.985182 |
| r2 | -0.181682 | -0.312855 | 0.296533 | -0.997481 |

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
| 0.214604 | -0.483004 | -1.800522 | -1.150690 |
| 0.291441 | 2.010541 | -0.411796 | 0.999801 |
| -1.349532 | 1.566654 | -0.861423 | -1.985182 |
| -0.181682 | -0.312855 | 0.296533 | -0.997481 |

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
| 0 | -0.338346 | -0.516789 | 1.538362 | 1.272827 | -0.798835 | 0.931073 | -0.121974 | -1.015713 | -0.364593 | 2.283445 | 1.108746 | 0.391127 | -1.133560 | 0.805904 | -0.380019 | -0.316619 | -0.941157 | -0.938277 | -0.508823 | 0.473990 | -1.163964 | -0.247710 | -0.307802 | -0.218922 | 0.972832 | 0.582885 | -1.605953 | -0.884609 | -0.485650 | -0.448892 | -2.410760 | -1.304817 | 0.199315 | 0.626191 | 1.563687 | -0.562858 | -0.471449 | 1.226496 | -0.637881 | -0.184230 | 0.776614 | -0.249748 | 0.308797 | -1.473428 | 0.096908 | 1.259458 | 0.732095 | 0.881240 | 0.129810 | -0.087715 | 0.527637 | 1.059006 | 0.712577 | 0.674708 | 0.186464 | 1.892978 | 0.163839 | -1.166486 | -0.480719 | 0.746413 | -1.532142 | 1.984278 | 0.910476 | 1.332549 | 0.502512 | -0.437375 | 0.556800 | -0.043884 | 1.276927 | -0.381645 | -0.176330 | 0.799217 | -0.156039 | -0.671933 | -2.244699 | -0.340959 | 0.201267 | -0.508436 | -0.166040 | 0.910837 | 1.774556 | 1.424489 | 3.018047 | 0.254913 | -0.043932 | 0.466518 | 1.049591 | 0.055113 | 0.456323 | -0.675834 | 1.034018 | 0.967912 | -0.813483 | 0.797703 | -0.994208 | 0.278320 | 0.271811 | 0.457589 | 0.496431 | -1.309411 |
| 1 | -1.381418 | 1.046485 | -1.381049 | 0.525607 | 0.209647 | 0.972482 | -0.299156 | -0.119220 | -0.762554 | 0.332326 | -0.858707 | -1.537875 | 1.053492 | -0.430651 | 0.958389 | -0.194888 | -1.553893 | 1.471336 | 0.451690 | -0.341759 | -1.174908 | 0.960381 | 1.139163 | 0.387363 | -0.750635 | 0.242213 | -0.631328 | 1.332338 | 0.688910 | -1.790893 | -0.465666 | -2.096508 | 1.882680 | -0.671005 | 1.831137 | -2.579736 | 1.012735 | 1.325291 | -0.350717 | 0.912376 | 0.831512 | 0.966425 | -0.199086 | -0.825568 | 1.716344 | 0.516156 | 0.250914 | 0.042189 | 0.132102 | -0.251565 | -2.171626 | -0.024704 | 0.864964 | 0.144691 | 0.293129 | 0.990471 | 0.102367 | 1.049731 | 1.020482 | -1.275814 | -0.613954 | -1.103133 | -0.820543 | 0.222139 | -1.571341 | -0.188628 | 1.469271 | -1.070576 | -0.242474 | -0.590079 | 0.807742 | -0.231124 | -0.008085 | -1.159918 | -1.185674 | 1.316777 | 0.004807 | -1.195143 | 0.262302 | -1.192747 | -1.188380 | -0.260469 | -1.413089 | -0.693915 | -0.001391 | -1.632111 | 0.825827 | 0.035866 | -0.997151 | 0.781279 | -0.680220 | 0.766773 | 2.034003 | -0.562890 | -0.800701 | -0.859688 | -0.833253 | 2.003625 | 1.249220 | 0.236953 |
| 2 | 0.127187 | -1.412410 | 0.983489 | 0.348640 | -0.311237 | -1.098924 | 0.786671 | 0.881067 | -1.099604 | 0.919261 | 0.565967 | 0.570532 | 0.423341 | 0.935501 | -0.498214 | 0.591378 | 1.155607 | 0.023804 | 1.082682 | -0.456764 | -2.366213 | 0.594620 | -1.381850 | 1.989463 | -1.529839 | -1.356771 | -0.203114 | 1.369505 | 0.260123 | -0.127931 | 0.898199 | -0.268501 | 0.048306 | 0.425730 | -0.763568 | -0.801299 | -1.568404 | -0.725373 | -0.992192 | -1.331726 | 0.360748 | 0.968771 | -0.272546 | 0.782751 | -0.664741 | -0.132580 | -1.039297 | -0.455834 | 1.418531 | -0.668576 | -0.446769 | -0.665644 | -1.438943 | -0.748196 | -0.345849 | -0.295132 | 0.039096 | 1.092683 | 1.294522 | 0.017692 | -0.934775 | 0.120050 | 0.183797 | -0.508040 | 0.018402 | 0.206824 | -0.327200 | 0.678533 | -0.959698 | 0.621567 | 0.954454 | 0.794940 | 0.055225 | 0.026454 | 0.748994 | -1.058469 | 2.600333 | -1.160516 | 0.744947 | -0.114159 | -1.212453 | 0.796463 | 0.721215 | 0.573153 | 1.242919 | 0.589861 | 0.556584 | -0.199965 | 1.983050 | 0.352044 | 0.151041 | -1.102931 | 0.219677 | 1.722447 | -0.423417 | -0.288111 | 0.138578 | 0.328483 | -0.759218 | 1.768720 |
| 3 | 0.101596 | 1.662715 | 0.490068 | 0.647495 | 0.403205 | 0.261907 | -1.258571 | 1.902339 | 0.276987 | -0.998073 | 1.753676 | -1.619964 | -0.556623 | 1.262992 | -1.510000 | 0.349420 | -1.403744 | -0.832389 | -1.247575 | -0.314752 | -0.010641 | -1.445711 | 0.479428 | 1.972837 | 1.038756 | 0.173943 | 0.861591 | 1.165425 | 0.162876 | -0.976986 | 0.071708 | 0.034727 | -0.847216 | -0.512537 | -0.838777 | 0.504591 | 0.402200 | -1.785665 | 0.314469 | -0.920924 | -0.649220 | -0.148653 | -0.078073 | 0.760535 | 1.950098 | 0.385016 | -0.098259 | 0.355695 | -0.007695 | 0.595279 | 0.312629 | -1.582623 | 1.224577 | 0.061880 | 0.125064 | 0.781115 | 1.083097 | 0.316944 | -0.883337 | 0.269010 | 0.445043 | 1.880015 | 0.207511 | -0.053847 | 1.617317 | 0.510094 | 1.666950 | -0.406939 | 0.769890 | 1.675840 | -0.871815 | -1.163665 | -0.993878 | -0.379337 | 1.243998 | -0.314842 | -0.404183 | 0.057809 | -0.034965 | 0.405599 | 0.836623 | -0.141891 | 1.063992 | 1.740811 | 0.437542 | 0.943478 | 2.136269 | 0.878187 | 1.337281 | -1.047167 | 0.413876 | 0.276702 | 0.503535 | -0.986208 | 0.065354 | -1.176332 | 0.246374 | 0.694304 | 0.853680 | 0.660675 |
| 4 | 0.445335 | -2.817812 | 0.978608 | -0.214257 | -0.148585 | 0.340298 | 1.877733 | -0.214277 | -0.220120 | -0.016277 | -1.511954 | 1.996288 | -0.791061 | 0.878098 | 1.222510 | -0.699232 | -0.526848 | -0.374833 | 0.153393 | -1.012134 | -0.159457 | -1.054863 | 0.674948 | 0.475027 | -1.758487 | -0.291463 | -0.149142 | 0.023464 | -0.102369 | 0.538177 | 0.045166 | -1.084199 | 0.416224 | -0.269495 | 1.519679 | -0.680688 | -0.133086 | -0.442247 | 0.340525 | -0.199157 | 0.894498 | -1.135281 | 0.634649 | -0.674413 | 0.156326 | 0.431637 | 0.474414 | 0.412405 | 0.183598 | -0.902477 | 1.113947 | -1.573963 | -2.167932 | 0.528458 | 0.905542 | 0.649652 | 1.152164 | 2.002975 | -1.138063 | 1.248785 | 0.253369 | -0.270389 | -0.245226 | 1.121532 | -0.515412 | 0.689609 | -0.404364 | 0.348413 | -0.571761 | 0.705407 | -0.079321 | -0.961233 | -0.612256 | -0.478346 | -0.758645 | -1.362167 | -0.012019 | -0.925986 | 0.339517 | -2.199497 | -0.968905 | 0.517879 | -0.206632 | 0.340838 | -0.451181 | 0.281586 | -0.710148 | 0.608890 | -1.613578 | 0.814932 | 0.238231 | 0.470988 | 0.485328 | -0.069873 | -1.729962 | -0.574022 | -0.865715 | 0.077359 | 1.294930 | -0.333311 |
| 5 | -0.412300 | 0.056384 | -0.176058 | -0.426700 | 0.136996 | 0.670003 | -0.854405 | -0.253459 | 1.919849 | -0.052639 | -0.639704 | -0.698405 | 0.533521 | 0.082443 | -0.821798 | 0.088669 | 0.723411 | 0.149068 | -0.815636 | 0.698648 | -1.659203 | 1.001105 | -0.122749 | 1.413655 | 2.443353 | 0.501188 | 0.761593 | 0.278830 | 0.669778 | 0.436012 | -1.410642 | 0.571112 | 0.493643 | 0.606590 | 1.322433 | -0.808591 | -1.441511 | 1.083647 | -1.442827 | 0.017259 | -0.122625 | 0.545755 | 0.034506 | -0.653316 | 0.507721 | -1.369007 | 0.260526 | 0.846503 | -0.513009 | -0.075943 | 0.915925 | -0.035549 | -0.098244 | -1.453111 | -0.485015 | -0.351777 | 1.032120 | -1.306726 | -0.962902 | 0.504192 | 0.897749 | -1.275729 | -2.648384 | -2.249572 | 1.011205 | -0.435433 | 0.041954 | 0.136179 | 0.751570 | 0.421662 | 0.479171 | -1.611596 | 0.615019 | -0.696278 | 0.184085 | 0.410699 | -1.500609 | -0.155135 | -1.053363 | -0.631434 | 0.805268 | -0.444054 | 0.273469 | -0.185568 | -0.701655 | 0.452115 | 0.835494 | 0.087764 | -0.613413 | -0.735351 | -1.243487 | 0.121500 | 0.941302 | -0.810680 | 0.200661 | -0.163518 | 0.136404 | -0.314539 | 0.250185 | 0.179919 |
| 6 | -0.779787 | 0.012945 | 1.321949 | -0.679753 | 1.008455 | 0.570003 | 0.126911 | 0.132042 | -0.790505 | 0.593968 | 1.648499 | -0.056482 | 0.484844 | -0.037874 | 0.090689 | -0.404655 | -0.495529 | -0.809745 | 0.518565 | -0.010274 | 0.094776 | 0.216050 | 0.636709 | 0.854903 | -0.173284 | -0.257399 | -1.452141 | 1.186791 | 2.075590 | -0.589938 | -0.019056 | -0.095361 | 0.451415 | -1.928933 | 0.075051 | 1.815537 | 0.996854 | 0.746374 | 0.343354 | 0.477533 | 0.335256 | 1.843786 | 0.606776 | 0.940261 | 0.326675 | -1.315970 | 2.051479 | 0.192899 | 0.093766 | -0.383386 | -0.562394 | 0.518733 | -0.996320 | -1.868021 | 0.288730 | -0.717198 | -0.628004 | -0.940367 | -0.064325 | 1.028189 | -0.654775 | -0.329079 | -1.768017 | -0.930289 | -0.143143 | 0.557314 | 1.308703 | 1.917025 | -0.719014 | -0.229473 | -0.210456 | -0.274606 | 0.325540 | -0.423427 | 2.086744 | -0.187900 | 1.385126 | 0.477146 | -0.262610 | -0.899653 | -0.251047 | 0.451548 | -0.327762 | -1.023971 | -0.171932 | 1.050535 | -1.378482 | 0.954300 | 0.950342 | 1.557099 | -0.360188 | 0.503073 | 1.710267 | -0.163726 | 0.831496 | -0.885105 | 0.411509 | -0.531133 | 0.084529 | 0.585848 |
| 7 | -1.731288 | 1.120510 | 1.804932 | -0.012370 | -2.044675 | 0.297585 | 0.436340 | -0.050032 | -0.421836 | 1.271813 | -0.299330 | -0.123893 | 0.081001 | -0.736983 | -0.714852 | -2.314317 | -0.291999 | 0.268906 | -0.368981 | -0.396048 | 0.979591 | 2.049271 | 1.005410 | -0.374131 | -0.401311 | -1.181964 | 1.066690 | 0.078540 | -0.359809 | -0.461501 | -1.321563 | 0.685465 | -0.451446 | 0.242941 | 1.287982 | 0.937965 | 0.921024 | 0.434743 | -0.560114 | 0.193925 | 2.104157 | -1.291512 | 0.402987 | 0.714612 | -0.689880 | 0.555993 | -1.585066 | -1.707926 | -0.172502 | -1.019614 | -1.655606 | -1.718637 | -0.497243 | 0.842659 | 0.956027 | 0.125328 | 0.332978 | -0.901565 | -0.912725 | 1.379235 | 0.709028 | -0.110138 | -0.405960 | 0.290686 | -3.292491 | 0.161536 | 0.187314 | 0.605423 | 2.122470 | 0.352578 | 1.876635 | 0.107636 | 0.459597 | 0.317137 | 1.139056 | 1.783841 | -1.536479 | 0.636748 | 0.277279 | 0.160661 | -1.251487 | 0.417150 | -0.703238 | 0.171611 | -0.565983 | 0.171964 | -0.024139 | -0.347852 | -0.276172 | 0.202491 | 0.782768 | -0.551889 | -1.718902 | -1.614919 | -0.020617 | -0.349947 | 0.678585 | -0.409786 | 0.022639 | -1.968467 |
| 8 | -0.842279 | 0.074653 | -0.565231 | 0.634500 | -1.396387 | 0.531789 | -1.570296 | -1.500734 | -0.252733 | -0.401323 | -1.817642 | 0.440629 | -1.048881 | -0.466652 | 0.674336 | -0.549921 | -0.453503 | -0.516617 | -0.614753 | 0.373653 | -0.628964 | -0.216913 | -0.296370 | 1.139139 | -1.174809 | -1.177460 | -0.349500 | -1.325943 | 0.101476 | -0.444016 | 0.527206 | -0.276079 | 0.830000 | 0.340792 | 1.628306 | 0.248607 | -0.112791 | -1.695223 | -0.057513 | 0.840281 | -2.342002 | -0.109449 | -1.533884 | 0.002864 | -0.868398 | -0.208417 | 2.243871 | -1.721625 | 0.467011 | -1.442883 | 0.826724 | -1.373292 | 0.440255 | 0.423855 | -0.604215 | 0.180204 | 0.540988 | -0.672908 | -0.419484 | 0.330034 | 1.463344 | -0.292336 | -0.088142 | -1.061820 | 1.263924 | -0.753379 | 0.794841 | 0.193254 | -0.703408 | 0.554434 | 1.207107 | -1.313341 | -0.946981 | -0.043777 | -1.089823 | 0.554229 | -1.672669 | -0.776647 | -0.316438 | -0.549524 | 0.102763 | 1.027793 | 0.442294 | -0.030627 | 0.512025 | -0.878093 | 1.146616 | -0.634945 | -1.381080 | 1.634842 | 1.920356 | 0.177679 | 0.909956 | 0.693182 | -1.451179 | -1.499592 | -0.762238 | -0.462203 | 0.164914 | -0.538710 |
| 9 | 0.128664 | 1.092155 | -0.468646 | -0.969977 | -0.378073 | 0.903501 | 1.235939 | -0.304485 | -0.007865 | -1.028790 | 0.156755 | -0.663109 | 0.320198 | -0.488072 | 1.164135 | -0.908068 | 0.765809 | 1.061928 | -1.427368 | 0.177429 | -2.078995 | -0.875427 | 1.008617 | -0.565792 | 1.222481 | -0.772635 | 0.783952 | 0.308714 | 0.228087 | 0.703672 | -1.410367 | -0.935969 | 0.692711 | 0.167411 | 0.379772 | 0.563385 | -0.368274 | -0.218329 | 0.713776 | 1.050377 | -2.457659 | -0.502448 | -0.600922 | 0.369712 | 0.430654 | -0.690402 | -0.694482 | -0.533154 | 1.023937 | 1.038203 | -0.912214 | 0.237020 | 1.266216 | 0.074070 | 2.001479 | -0.256636 | 0.027477 | 1.643212 | -1.484224 | 0.716074 | 1.294527 | 1.187589 | -0.700465 | 0.256079 | 0.468117 | -0.716659 | -0.309460 | 0.320555 | -1.217634 | 0.863015 | -0.356494 | -1.329340 | 1.356515 | -0.589623 | 0.683664 | -0.160697 | 0.024250 | 0.394661 | -0.708738 | -0.080354 | -0.103483 | -0.596171 | 0.479513 | -1.218182 | -1.407313 | -0.451329 | -0.099885 | -1.211700 | 2.213643 | 0.571069 | -0.283744 | -0.619895 | -1.070965 | -0.151672 | -2.243046 | 0.018448 | 0.592253 | -1.383284 | 0.430283 | -0.243046 |
| 10 | 1.215940 | -0.530667 | -1.814981 | 0.956529 | -0.293393 | -1.232015 | 0.262631 | -0.846016 | 0.400516 | 0.239961 | 0.373134 | -0.475427 | 2.100699 | 0.905769 | 0.053770 | 1.007650 | -0.461915 | -0.025820 | -1.292985 | 0.644277 | -0.508192 | -1.647144 | 1.387357 | -0.564222 | -0.307144 | 0.229378 | 1.451900 | -0.829614 | -1.006792 | 2.373964 | -1.401336 | -0.076493 | -0.074159 | 1.778834 | -0.707281 | -0.947150 | -0.089124 | 0.248574 | -0.519599 | -1.043083 | 0.210646 | -1.409959 | -2.054175 | 0.470792 | 0.149712 | 0.285459 | 0.563276 | 0.263238 | 0.175123 | -0.156821 | -0.128103 | 1.202046 | -0.093404 | 0.530863 | 1.573528 | -0.227743 | -1.212943 | -0.105690 | -0.594923 | -0.011642 | -1.005374 | 0.932923 | 0.476722 | -1.125856 | 1.392706 | -0.398110 | 1.210145 | 2.019673 | 1.116669 | 0.741443 | 0.526851 | -0.254845 | 0.035834 | 0.435709 | 0.372599 | -0.778530 | -0.232883 | 1.000929 | -0.490920 | 0.650662 | -0.201711 | 0.518146 | -0.496257 | -1.191815 | -0.240767 | 1.946501 | 1.186997 | 0.623221 | -0.440147 | -0.373668 | 2.262191 | 0.863047 | 0.994691 | -0.247500 | -2.707165 | 0.933512 | -0.308594 | -0.223705 | 0.498511 | -0.684293 |
| 11 | 0.374051 | -1.204309 | 0.926619 | -0.417594 | -1.214007 | 0.767903 | -0.383209 | -1.106476 | 0.355883 | 0.616343 | -0.212261 | 0.695368 | -0.599497 | -0.262393 | -1.222917 | 1.127502 | -0.105245 | 0.151539 | 0.583433 | -1.793813 | 0.030902 | 1.016799 | -1.745272 | 0.739173 | 0.522507 | 1.380905 | -0.870178 | -2.621062 | -0.452457 | -0.730256 | -0.990446 | 0.707104 | -1.441391 | -1.803572 | -0.491440 | 1.004367 | 0.369260 | -0.444492 | 0.288839 | -0.318638 | 2.177446 | 0.058587 | 0.331059 | -0.734444 | 0.165964 | 0.105388 | -2.135257 | -0.739967 | -0.702908 | -1.027988 | 0.206293 | 0.118218 | 0.617024 | -0.517201 | 0.061891 | 0.665445 | -0.568867 | 1.769760 | 1.417206 | 0.408507 | 0.302794 | 0.519878 | 0.414832 | 1.039590 | -1.559345 | -0.129122 | 1.179648 | 0.562033 | -0.536810 | 1.481086 | -0.948664 | -0.459779 | -0.060148 | 1.357222 | 1.512898 | -0.720026 | -0.327973 | 0.655560 | 0.557166 | -1.547855 | 0.887580 | -0.341128 | -0.291177 | -0.758951 | -0.510375 | 0.103350 | 0.743350 | 0.938126 | 0.478248 | -0.077843 | 0.443195 | 0.820414 | -0.391269 | -1.370583 | 0.911538 | -1.457231 | 1.175768 | -0.524147 | -1.417234 | -0.465053 |
| 12 | -1.556464 | -0.328599 | 1.672507 | -0.814599 | 0.638764 | -0.349963 | -1.839047 | -0.526191 | 0.184098 | -0.925116 | -1.778999 | 0.946125 | 0.644903 | -0.147655 | -1.575573 | 0.274826 | 0.149890 | -0.026547 | 0.535454 | -1.654901 | -0.318534 | 0.900668 | -0.420704 | 1.328866 | 1.241526 | -0.131050 | 0.367830 | -0.963814 | -0.318613 | -1.505789 | 0.719797 | -0.562628 | -0.890247 | -1.870402 | -0.680042 | -0.649514 | 0.304893 | 0.265683 | 1.019991 | -1.628379 | -0.946154 | 0.891606 | -1.553028 | 1.509991 | -0.355113 | 0.807818 | -1.742037 | -0.347915 | 0.097824 | 0.820191 | 1.978712 | -0.635043 | -1.994112 | 1.374207 | -0.328818 | 0.449022 | -0.731695 | 1.408200 | 2.035045 | -0.699196 | 0.679169 | -1.160144 | 0.228948 | -0.310263 | -1.072113 | 1.197332 | 1.720611 | 0.037060 | 0.523781 | -1.593903 | -0.775132 | 0.201007 | -0.441453 | 0.463065 | -1.117298 | -0.491240 | -0.637506 | 0.164330 | 2.399388 | -0.552301 | -0.457573 | -0.413607 | -0.020370 | -1.495253 | -0.695644 | 1.317696 | -0.245584 | 1.260809 | -0.796326 | 1.303553 | 1.167682 | 1.415681 | 0.152192 | 2.386859 | 0.040319 | -0.267386 | 1.020325 | -1.045594 | -0.173886 | -0.718832 |
| 13 | -0.363768 | -1.121614 | -0.141680 | 0.580281 | 1.656376 | -2.062687 | 0.247306 | -0.149885 | -2.394574 | -0.619219 | -0.100206 | 1.495079 | 0.955763 | -0.892906 | -1.451839 | 0.197450 | 1.257939 | 1.939121 | 0.642921 | 0.206600 | 0.339520 | -0.773375 | 2.098697 | 0.726475 | -1.527774 | 0.760143 | 1.755895 | 0.550977 | -0.066379 | 0.364709 | 2.888398 | -0.776315 | -0.054051 | 0.082748 | 0.739750 | -1.494427 | 2.627258 | -0.805179 | -1.738361 | 0.206988 | -0.343454 | -0.227663 | 0.979603 | -1.097866 | 0.666828 | 1.291547 | 0.412929 | 0.138587 | -0.041889 | -0.510162 | 0.778956 | 0.046563 | -0.985924 | 2.007812 | -0.176682 | 0.742940 | -0.624061 | -0.569297 | 0.459898 | -0.773552 | -0.090751 | 0.715567 | 1.650318 | -1.418292 | -0.855368 | 0.869525 | -1.265145 | 2.117521 | -0.371455 | -2.619211 | -2.907703 | 0.953845 | 0.410936 | 0.638836 | -0.022627 | 0.120756 | -1.006199 | 0.650827 | 0.533807 | 0.451052 | -0.945058 | -1.410254 | 1.077519 | -0.014084 | -0.885579 | 1.594704 | -2.811900 | -1.948072 | 0.130931 | 0.279590 | 0.292455 | 0.772258 | 0.145033 | -0.739188 | 2.860064 | 0.330918 | -0.471841 | -0.758596 | 1.019434 | -0.221064 |
| 14 | -0.342442 | 0.803345 | 0.450747 | -0.387593 | -0.308819 | -0.151435 | -0.076111 | -0.449587 | -1.203633 | 0.846594 | 0.552802 | -0.698530 | 0.757430 | -0.426020 | -1.779480 | 0.501481 | 0.513732 | -0.618436 | 2.782121 | 0.064841 | -0.586951 | 1.042057 | -1.098351 | -1.165900 | -0.629601 | 0.212291 | 1.723831 | 0.984786 | 0.235184 | 0.805994 | 0.064447 | 0.000113 | 0.291065 | 0.450921 | -1.694208 | -1.340507 | -1.863885 | -2.068050 | -0.277079 | -0.769478 | -0.881939 | 1.428089 | 0.678368 | 1.193212 | -1.243254 | 0.883293 | -0.909470 | 0.667869 | 0.539327 | -0.454088 | -2.982348 | -0.648499 | 0.689121 | -0.075493 | -0.873525 | 0.286991 | -0.769688 | 0.768598 | -0.169853 | -0.245086 | -1.410594 | 0.258398 | -0.067352 | 0.457920 | -0.508869 | 1.248389 | -0.365727 | -0.680940 | 0.387687 | 0.593540 | -1.050914 | -0.375180 | 1.470417 | 0.044820 | -0.199694 | 0.453586 | 0.697972 | 0.131076 | -0.331608 | 1.102686 | -0.396649 | -0.528860 | 0.315555 | -1.559927 | 0.925284 | -1.026085 | 0.253942 | -1.483919 | 0.146567 | 1.174031 | -1.270481 | 0.870648 | 0.340805 | 0.653091 | -0.772301 | 0.355353 | -1.936327 | 0.451706 | -0.482324 | 2.046871 |
| 15 | 0.579503 | -0.381315 | 1.095370 | -1.411588 | -1.340756 | 0.701929 | -0.260969 | 2.316959 | -0.029528 | -0.234420 | -0.099911 | 0.884531 | -1.809642 | 1.065110 | 1.924039 | -0.823546 | -1.131023 | -0.598574 | 0.345590 | 0.602213 | -1.087037 | -0.745245 | -0.499460 | 0.497337 | 1.083230 | 0.940258 | -1.660723 | 1.460326 | 0.437661 | 0.860381 | 0.048479 | -0.184061 | -2.599380 | 0.838611 | -0.076069 | 0.244274 | -0.807776 | 1.214235 | -1.446330 | -1.001934 | -0.960223 | 1.725567 | 1.567428 | 0.341337 | 1.286767 | -0.758026 | 0.245793 | -0.193536 | -1.706828 | -0.513681 | 1.109145 | 0.606024 | -0.767720 | -1.138977 | 0.120574 | 0.938048 | 1.209908 | 0.408824 | -0.076971 | -0.117430 | -0.753335 | -0.657528 | -0.100765 | -0.092634 | -1.145205 | -1.025036 | 1.731155 | 0.169701 | -1.034444 | -0.832262 | 0.486009 | 0.579749 | -0.078130 | -0.334917 | 0.793693 | 0.357648 | 0.572689 | 0.389624 | -1.860428 | 1.891870 | -0.450976 | 0.171009 | 0.383292 | -0.032429 | 0.506391 | -2.135137 | -1.370045 | 0.845949 | 1.045930 | -1.283311 | -1.585227 | 0.159106 | -1.479717 | -0.931679 | -2.016842 | 0.754132 | -0.191701 | 0.138560 | -0.452451 | -0.487338 |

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
| A | 0 | 0 | -0.338346 | -0.516789 | 1.538362 | 1.272827 | -0.798835 | 0.931073 | -0.121974 | -1.015713 | -0.364593 | 2.283445 | 1.108746 | 0.391127 | -1.133560 | 0.805904 | -0.380019 | -0.316619 | -0.941157 | -0.938277 | -0.508823 | 0.473990 | -1.163964 | -0.247710 | -0.307802 | -0.218922 | 0.972832 | 0.582885 | -1.605953 | -0.884609 | -0.485650 | -0.448892 | -2.410760 | -1.304817 | 0.199315 | 0.626191 | 1.563687 | -0.562858 | -0.471449 | 1.226496 | -0.637881 | -0.184230 | 0.776614 | -0.249748 | 0.308797 | -1.473428 | 0.096908 | 1.259458 | 0.732095 | 0.881240 | 0.129810 | -0.087715 | 0.527637 | 1.059006 | 0.712577 | 0.674708 | 0.186464 | 1.892978 | 0.163839 | -1.166486 | -0.480719 | 0.746413 | -1.532142 | 1.984278 | 0.910476 | 1.332549 | 0.502512 | -0.437375 | 0.556800 | -0.043884 | 1.276927 | -0.381645 | -0.176330 | 0.799217 | -0.156039 | -0.671933 | -2.244699 | -0.340959 | 0.201267 | -0.508436 | -0.166040 | 0.910837 | 1.774556 | 1.424489 | 3.018047 | 0.254913 | -0.043932 | 0.466518 | 1.049591 | 0.055113 | 0.456323 | -0.675834 | 1.034018 | 0.967912 | -0.813483 | 0.797703 | -0.994208 | 0.278320 | 0.271811 | 0.457589 | 0.496431 | -1.309411 |
| 1 | -1.381418 | 1.046485 | -1.381049 | 0.525607 | 0.209647 | 0.972482 | -0.299156 | -0.119220 | -0.762554 | 0.332326 | -0.858707 | -1.537875 | 1.053492 | -0.430651 | 0.958389 | -0.194888 | -1.553893 | 1.471336 | 0.451690 | -0.341759 | -1.174908 | 0.960381 | 1.139163 | 0.387363 | -0.750635 | 0.242213 | -0.631328 | 1.332338 | 0.688910 | -1.790893 | -0.465666 | -2.096508 | 1.882680 | -0.671005 | 1.831137 | -2.579736 | 1.012735 | 1.325291 | -0.350717 | 0.912376 | 0.831512 | 0.966425 | -0.199086 | -0.825568 | 1.716344 | 0.516156 | 0.250914 | 0.042189 | 0.132102 | -0.251565 | -2.171626 | -0.024704 | 0.864964 | 0.144691 | 0.293129 | 0.990471 | 0.102367 | 1.049731 | 1.020482 | -1.275814 | -0.613954 | -1.103133 | -0.820543 | 0.222139 | -1.571341 | -0.188628 | 1.469271 | -1.070576 | -0.242474 | -0.590079 | 0.807742 | -0.231124 | -0.008085 | -1.159918 | -1.185674 | 1.316777 | 0.004807 | -1.195143 | 0.262302 | -1.192747 | -1.188380 | -0.260469 | -1.413089 | -0.693915 | -0.001391 | -1.632111 | 0.825827 | 0.035866 | -0.997151 | 0.781279 | -0.680220 | 0.766773 | 2.034003 | -0.562890 | -0.800701 | -0.859688 | -0.833253 | 2.003625 | 1.249220 | 0.236953 |
| 2 | 0.127187 | -1.412410 | 0.983489 | 0.348640 | -0.311237 | -1.098924 | 0.786671 | 0.881067 | -1.099604 | 0.919261 | 0.565967 | 0.570532 | 0.423341 | 0.935501 | -0.498214 | 0.591378 | 1.155607 | 0.023804 | 1.082682 | -0.456764 | -2.366213 | 0.594620 | -1.381850 | 1.989463 | -1.529839 | -1.356771 | -0.203114 | 1.369505 | 0.260123 | -0.127931 | 0.898199 | -0.268501 | 0.048306 | 0.425730 | -0.763568 | -0.801299 | -1.568404 | -0.725373 | -0.992192 | -1.331726 | 0.360748 | 0.968771 | -0.272546 | 0.782751 | -0.664741 | -0.132580 | -1.039297 | -0.455834 | 1.418531 | -0.668576 | -0.446769 | -0.665644 | -1.438943 | -0.748196 | -0.345849 | -0.295132 | 0.039096 | 1.092683 | 1.294522 | 0.017692 | -0.934775 | 0.120050 | 0.183797 | -0.508040 | 0.018402 | 0.206824 | -0.327200 | 0.678533 | -0.959698 | 0.621567 | 0.954454 | 0.794940 | 0.055225 | 0.026454 | 0.748994 | -1.058469 | 2.600333 | -1.160516 | 0.744947 | -0.114159 | -1.212453 | 0.796463 | 0.721215 | 0.573153 | 1.242919 | 0.589861 | 0.556584 | -0.199965 | 1.983050 | 0.352044 | 0.151041 | -1.102931 | 0.219677 | 1.722447 | -0.423417 | -0.288111 | 0.138578 | 0.328483 | -0.759218 | 1.768720 |
| 3 | 0.101596 | 1.662715 | 0.490068 | 0.647495 | 0.403205 | 0.261907 | -1.258571 | 1.902339 | 0.276987 | -0.998073 | 1.753676 | -1.619964 | -0.556623 | 1.262992 | -1.510000 | 0.349420 | -1.403744 | -0.832389 | -1.247575 | -0.314752 | -0.010641 | -1.445711 | 0.479428 | 1.972837 | 1.038756 | 0.173943 | 0.861591 | 1.165425 | 0.162876 | -0.976986 | 0.071708 | 0.034727 | -0.847216 | -0.512537 | -0.838777 | 0.504591 | 0.402200 | -1.785665 | 0.314469 | -0.920924 | -0.649220 | -0.148653 | -0.078073 | 0.760535 | 1.950098 | 0.385016 | -0.098259 | 0.355695 | -0.007695 | 0.595279 | 0.312629 | -1.582623 | 1.224577 | 0.061880 | 0.125064 | 0.781115 | 1.083097 | 0.316944 | -0.883337 | 0.269010 | 0.445043 | 1.880015 | 0.207511 | -0.053847 | 1.617317 | 0.510094 | 1.666950 | -0.406939 | 0.769890 | 1.675840 | -0.871815 | -1.163665 | -0.993878 | -0.379337 | 1.243998 | -0.314842 | -0.404183 | 0.057809 | -0.034965 | 0.405599 | 0.836623 | -0.141891 | 1.063992 | 1.740811 | 0.437542 | 0.943478 | 2.136269 | 0.878187 | 1.337281 | -1.047167 | 0.413876 | 0.276702 | 0.503535 | -0.986208 | 0.065354 | -1.176332 | 0.246374 | 0.694304 | 0.853680 | 0.660675 |
| 1 | 0 | 0.445335 | -2.817812 | 0.978608 | -0.214257 | -0.148585 | 0.340298 | 1.877733 | -0.214277 | -0.220120 | -0.016277 | -1.511954 | 1.996288 | -0.791061 | 0.878098 | 1.222510 | -0.699232 | -0.526848 | -0.374833 | 0.153393 | -1.012134 | -0.159457 | -1.054863 | 0.674948 | 0.475027 | -1.758487 | -0.291463 | -0.149142 | 0.023464 | -0.102369 | 0.538177 | 0.045166 | -1.084199 | 0.416224 | -0.269495 | 1.519679 | -0.680688 | -0.133086 | -0.442247 | 0.340525 | -0.199157 | 0.894498 | -1.135281 | 0.634649 | -0.674413 | 0.156326 | 0.431637 | 0.474414 | 0.412405 | 0.183598 | -0.902477 | 1.113947 | -1.573963 | -2.167932 | 0.528458 | 0.905542 | 0.649652 | 1.152164 | 2.002975 | -1.138063 | 1.248785 | 0.253369 | -0.270389 | -0.245226 | 1.121532 | -0.515412 | 0.689609 | -0.404364 | 0.348413 | -0.571761 | 0.705407 | -0.079321 | -0.961233 | -0.612256 | -0.478346 | -0.758645 | -1.362167 | -0.012019 | -0.925986 | 0.339517 | -2.199497 | -0.968905 | 0.517879 | -0.206632 | 0.340838 | -0.451181 | 0.281586 | -0.710148 | 0.608890 | -1.613578 | 0.814932 | 0.238231 | 0.470988 | 0.485328 | -0.069873 | -1.729962 | -0.574022 | -0.865715 | 0.077359 | 1.294930 | -0.333311 |
| 1 | -0.412300 | 0.056384 | -0.176058 | -0.426700 | 0.136996 | 0.670003 | -0.854405 | -0.253459 | 1.919849 | -0.052639 | -0.639704 | -0.698405 | 0.533521 | 0.082443 | -0.821798 | 0.088669 | 0.723411 | 0.149068 | -0.815636 | 0.698648 | -1.659203 | 1.001105 | -0.122749 | 1.413655 | 2.443353 | 0.501188 | 0.761593 | 0.278830 | 0.669778 | 0.436012 | -1.410642 | 0.571112 | 0.493643 | 0.606590 | 1.322433 | -0.808591 | -1.441511 | 1.083647 | -1.442827 | 0.017259 | -0.122625 | 0.545755 | 0.034506 | -0.653316 | 0.507721 | -1.369007 | 0.260526 | 0.846503 | -0.513009 | -0.075943 | 0.915925 | -0.035549 | -0.098244 | -1.453111 | -0.485015 | -0.351777 | 1.032120 | -1.306726 | -0.962902 | 0.504192 | 0.897749 | -1.275729 | -2.648384 | -2.249572 | 1.011205 | -0.435433 | 0.041954 | 0.136179 | 0.751570 | 0.421662 | 0.479171 | -1.611596 | 0.615019 | -0.696278 | 0.184085 | 0.410699 | -1.500609 | -0.155135 | -1.053363 | -0.631434 | 0.805268 | -0.444054 | 0.273469 | -0.185568 | -0.701655 | 0.452115 | 0.835494 | 0.087764 | -0.613413 | -0.735351 | -1.243487 | 0.121500 | 0.941302 | -0.810680 | 0.200661 | -0.163518 | 0.136404 | -0.314539 | 0.250185 | 0.179919 |
| 2 | -0.779787 | 0.012945 | 1.321949 | -0.679753 | 1.008455 | 0.570003 | 0.126911 | 0.132042 | -0.790505 | 0.593968 | 1.648499 | -0.056482 | 0.484844 | -0.037874 | 0.090689 | -0.404655 | -0.495529 | -0.809745 | 0.518565 | -0.010274 | 0.094776 | 0.216050 | 0.636709 | 0.854903 | -0.173284 | -0.257399 | -1.452141 | 1.186791 | 2.075590 | -0.589938 | -0.019056 | -0.095361 | 0.451415 | -1.928933 | 0.075051 | 1.815537 | 0.996854 | 0.746374 | 0.343354 | 0.477533 | 0.335256 | 1.843786 | 0.606776 | 0.940261 | 0.326675 | -1.315970 | 2.051479 | 0.192899 | 0.093766 | -0.383386 | -0.562394 | 0.518733 | -0.996320 | -1.868021 | 0.288730 | -0.717198 | -0.628004 | -0.940367 | -0.064325 | 1.028189 | -0.654775 | -0.329079 | -1.768017 | -0.930289 | -0.143143 | 0.557314 | 1.308703 | 1.917025 | -0.719014 | -0.229473 | -0.210456 | -0.274606 | 0.325540 | -0.423427 | 2.086744 | -0.187900 | 1.385126 | 0.477146 | -0.262610 | -0.899653 | -0.251047 | 0.451548 | -0.327762 | -1.023971 | -0.171932 | 1.050535 | -1.378482 | 0.954300 | 0.950342 | 1.557099 | -0.360188 | 0.503073 | 1.710267 | -0.163726 | 0.831496 | -0.885105 | 0.411509 | -0.531133 | 0.084529 | 0.585848 |
| 3 | -1.731288 | 1.120510 | 1.804932 | -0.012370 | -2.044675 | 0.297585 | 0.436340 | -0.050032 | -0.421836 | 1.271813 | -0.299330 | -0.123893 | 0.081001 | -0.736983 | -0.714852 | -2.314317 | -0.291999 | 0.268906 | -0.368981 | -0.396048 | 0.979591 | 2.049271 | 1.005410 | -0.374131 | -0.401311 | -1.181964 | 1.066690 | 0.078540 | -0.359809 | -0.461501 | -1.321563 | 0.685465 | -0.451446 | 0.242941 | 1.287982 | 0.937965 | 0.921024 | 0.434743 | -0.560114 | 0.193925 | 2.104157 | -1.291512 | 0.402987 | 0.714612 | -0.689880 | 0.555993 | -1.585066 | -1.707926 | -0.172502 | -1.019614 | -1.655606 | -1.718637 | -0.497243 | 0.842659 | 0.956027 | 0.125328 | 0.332978 | -0.901565 | -0.912725 | 1.379235 | 0.709028 | -0.110138 | -0.405960 | 0.290686 | -3.292491 | 0.161536 | 0.187314 | 0.605423 | 2.122470 | 0.352578 | 1.876635 | 0.107636 | 0.459597 | 0.317137 | 1.139056 | 1.783841 | -1.536479 | 0.636748 | 0.277279 | 0.160661 | -1.251487 | 0.417150 | -0.703238 | 0.171611 | -0.565983 | 0.171964 | -0.024139 | -0.347852 | -0.276172 | 0.202491 | 0.782768 | -0.551889 | -1.718902 | -1.614919 | -0.020617 | -0.349947 | 0.678585 | -0.409786 | 0.022639 | -1.968467 |
| B | 0 | 0 | -0.842279 | 0.074653 | -0.565231 | 0.634500 | -1.396387 | 0.531789 | -1.570296 | -1.500734 | -0.252733 | -0.401323 | -1.817642 | 0.440629 | -1.048881 | -0.466652 | 0.674336 | -0.549921 | -0.453503 | -0.516617 | -0.614753 | 0.373653 | -0.628964 | -0.216913 | -0.296370 | 1.139139 | -1.174809 | -1.177460 | -0.349500 | -1.325943 | 0.101476 | -0.444016 | 0.527206 | -0.276079 | 0.830000 | 0.340792 | 1.628306 | 0.248607 | -0.112791 | -1.695223 | -0.057513 | 0.840281 | -2.342002 | -0.109449 | -1.533884 | 0.002864 | -0.868398 | -0.208417 | 2.243871 | -1.721625 | 0.467011 | -1.442883 | 0.826724 | -1.373292 | 0.440255 | 0.423855 | -0.604215 | 0.180204 | 0.540988 | -0.672908 | -0.419484 | 0.330034 | 1.463344 | -0.292336 | -0.088142 | -1.061820 | 1.263924 | -0.753379 | 0.794841 | 0.193254 | -0.703408 | 0.554434 | 1.207107 | -1.313341 | -0.946981 | -0.043777 | -1.089823 | 0.554229 | -1.672669 | -0.776647 | -0.316438 | -0.549524 | 0.102763 | 1.027793 | 0.442294 | -0.030627 | 0.512025 | -0.878093 | 1.146616 | -0.634945 | -1.381080 | 1.634842 | 1.920356 | 0.177679 | 0.909956 | 0.693182 | -1.451179 | -1.499592 | -0.762238 | -0.462203 | 0.164914 | -0.538710 |
| 1 | 0.128664 | 1.092155 | -0.468646 | -0.969977 | -0.378073 | 0.903501 | 1.235939 | -0.304485 | -0.007865 | -1.028790 | 0.156755 | -0.663109 | 0.320198 | -0.488072 | 1.164135 | -0.908068 | 0.765809 | 1.061928 | -1.427368 | 0.177429 | -2.078995 | -0.875427 | 1.008617 | -0.565792 | 1.222481 | -0.772635 | 0.783952 | 0.308714 | 0.228087 | 0.703672 | -1.410367 | -0.935969 | 0.692711 | 0.167411 | 0.379772 | 0.563385 | -0.368274 | -0.218329 | 0.713776 | 1.050377 | -2.457659 | -0.502448 | -0.600922 | 0.369712 | 0.430654 | -0.690402 | -0.694482 | -0.533154 | 1.023937 | 1.038203 | -0.912214 | 0.237020 | 1.266216 | 0.074070 | 2.001479 | -0.256636 | 0.027477 | 1.643212 | -1.484224 | 0.716074 | 1.294527 | 1.187589 | -0.700465 | 0.256079 | 0.468117 | -0.716659 | -0.309460 | 0.320555 | -1.217634 | 0.863015 | -0.356494 | -1.329340 | 1.356515 | -0.589623 | 0.683664 | -0.160697 | 0.024250 | 0.394661 | -0.708738 | -0.080354 | -0.103483 | -0.596171 | 0.479513 | -1.218182 | -1.407313 | -0.451329 | -0.099885 | -1.211700 | 2.213643 | 0.571069 | -0.283744 | -0.619895 | -1.070965 | -0.151672 | -2.243046 | 0.018448 | 0.592253 | -1.383284 | 0.430283 | -0.243046 |
| 2 | 1.215940 | -0.530667 | -1.814981 | 0.956529 | -0.293393 | -1.232015 | 0.262631 | -0.846016 | 0.400516 | 0.239961 | 0.373134 | -0.475427 | 2.100699 | 0.905769 | 0.053770 | 1.007650 | -0.461915 | -0.025820 | -1.292985 | 0.644277 | -0.508192 | -1.647144 | 1.387357 | -0.564222 | -0.307144 | 0.229378 | 1.451900 | -0.829614 | -1.006792 | 2.373964 | -1.401336 | -0.076493 | -0.074159 | 1.778834 | -0.707281 | -0.947150 | -0.089124 | 0.248574 | -0.519599 | -1.043083 | 0.210646 | -1.409959 | -2.054175 | 0.470792 | 0.149712 | 0.285459 | 0.563276 | 0.263238 | 0.175123 | -0.156821 | -0.128103 | 1.202046 | -0.093404 | 0.530863 | 1.573528 | -0.227743 | -1.212943 | -0.105690 | -0.594923 | -0.011642 | -1.005374 | 0.932923 | 0.476722 | -1.125856 | 1.392706 | -0.398110 | 1.210145 | 2.019673 | 1.116669 | 0.741443 | 0.526851 | -0.254845 | 0.035834 | 0.435709 | 0.372599 | -0.778530 | -0.232883 | 1.000929 | -0.490920 | 0.650662 | -0.201711 | 0.518146 | -0.496257 | -1.191815 | -0.240767 | 1.946501 | 1.186997 | 0.623221 | -0.440147 | -0.373668 | 2.262191 | 0.863047 | 0.994691 | -0.247500 | -2.707165 | 0.933512 | -0.308594 | -0.223705 | 0.498511 | -0.684293 |
| 3 | 0.374051 | -1.204309 | 0.926619 | -0.417594 | -1.214007 | 0.767903 | -0.383209 | -1.106476 | 0.355883 | 0.616343 | -0.212261 | 0.695368 | -0.599497 | -0.262393 | -1.222917 | 1.127502 | -0.105245 | 0.151539 | 0.583433 | -1.793813 | 0.030902 | 1.016799 | -1.745272 | 0.739173 | 0.522507 | 1.380905 | -0.870178 | -2.621062 | -0.452457 | -0.730256 | -0.990446 | 0.707104 | -1.441391 | -1.803572 | -0.491440 | 1.004367 | 0.369260 | -0.444492 | 0.288839 | -0.318638 | 2.177446 | 0.058587 | 0.331059 | -0.734444 | 0.165964 | 0.105388 | -2.135257 | -0.739967 | -0.702908 | -1.027988 | 0.206293 | 0.118218 | 0.617024 | -0.517201 | 0.061891 | 0.665445 | -0.568867 | 1.769760 | 1.417206 | 0.408507 | 0.302794 | 0.519878 | 0.414832 | 1.039590 | -1.559345 | -0.129122 | 1.179648 | 0.562033 | -0.536810 | 1.481086 | -0.948664 | -0.459779 | -0.060148 | 1.357222 | 1.512898 | -0.720026 | -0.327973 | 0.655560 | 0.557166 | -1.547855 | 0.887580 | -0.341128 | -0.291177 | -0.758951 | -0.510375 | 0.103350 | 0.743350 | 0.938126 | 0.478248 | -0.077843 | 0.443195 | 0.820414 | -0.391269 | -1.370583 | 0.911538 | -1.457231 | 1.175768 | -0.524147 | -1.417234 | -0.465053 |
| 1 | 0 | -1.556464 | -0.328599 | 1.672507 | -0.814599 | 0.638764 | -0.349963 | -1.839047 | -0.526191 | 0.184098 | -0.925116 | -1.778999 | 0.946125 | 0.644903 | -0.147655 | -1.575573 | 0.274826 | 0.149890 | -0.026547 | 0.535454 | -1.654901 | -0.318534 | 0.900668 | -0.420704 | 1.328866 | 1.241526 | -0.131050 | 0.367830 | -0.963814 | -0.318613 | -1.505789 | 0.719797 | -0.562628 | -0.890247 | -1.870402 | -0.680042 | -0.649514 | 0.304893 | 0.265683 | 1.019991 | -1.628379 | -0.946154 | 0.891606 | -1.553028 | 1.509991 | -0.355113 | 0.807818 | -1.742037 | -0.347915 | 0.097824 | 0.820191 | 1.978712 | -0.635043 | -1.994112 | 1.374207 | -0.328818 | 0.449022 | -0.731695 | 1.408200 | 2.035045 | -0.699196 | 0.679169 | -1.160144 | 0.228948 | -0.310263 | -1.072113 | 1.197332 | 1.720611 | 0.037060 | 0.523781 | -1.593903 | -0.775132 | 0.201007 | -0.441453 | 0.463065 | -1.117298 | -0.491240 | -0.637506 | 0.164330 | 2.399388 | -0.552301 | -0.457573 | -0.413607 | -0.020370 | -1.495253 | -0.695644 | 1.317696 | -0.245584 | 1.260809 | -0.796326 | 1.303553 | 1.167682 | 1.415681 | 0.152192 | 2.386859 | 0.040319 | -0.267386 | 1.020325 | -1.045594 | -0.173886 | -0.718832 |
| 1 | -0.363768 | -1.121614 | -0.141680 | 0.580281 | 1.656376 | -2.062687 | 0.247306 | -0.149885 | -2.394574 | -0.619219 | -0.100206 | 1.495079 | 0.955763 | -0.892906 | -1.451839 | 0.197450 | 1.257939 | 1.939121 | 0.642921 | 0.206600 | 0.339520 | -0.773375 | 2.098697 | 0.726475 | -1.527774 | 0.760143 | 1.755895 | 0.550977 | -0.066379 | 0.364709 | 2.888398 | -0.776315 | -0.054051 | 0.082748 | 0.739750 | -1.494427 | 2.627258 | -0.805179 | -1.738361 | 0.206988 | -0.343454 | -0.227663 | 0.979603 | -1.097866 | 0.666828 | 1.291547 | 0.412929 | 0.138587 | -0.041889 | -0.510162 | 0.778956 | 0.046563 | -0.985924 | 2.007812 | -0.176682 | 0.742940 | -0.624061 | -0.569297 | 0.459898 | -0.773552 | -0.090751 | 0.715567 | 1.650318 | -1.418292 | -0.855368 | 0.869525 | -1.265145 | 2.117521 | -0.371455 | -2.619211 | -2.907703 | 0.953845 | 0.410936 | 0.638836 | -0.022627 | 0.120756 | -1.006199 | 0.650827 | 0.533807 | 0.451052 | -0.945058 | -1.410254 | 1.077519 | -0.014084 | -0.885579 | 1.594704 | -2.811900 | -1.948072 | 0.130931 | 0.279590 | 0.292455 | 0.772258 | 0.145033 | -0.739188 | 2.860064 | 0.330918 | -0.471841 | -0.758596 | 1.019434 | -0.221064 |
| 2 | -0.342442 | 0.803345 | 0.450747 | -0.387593 | -0.308819 | -0.151435 | -0.076111 | -0.449587 | -1.203633 | 0.846594 | 0.552802 | -0.698530 | 0.757430 | -0.426020 | -1.779480 | 0.501481 | 0.513732 | -0.618436 | 2.782121 | 0.064841 | -0.586951 | 1.042057 | -1.098351 | -1.165900 | -0.629601 | 0.212291 | 1.723831 | 0.984786 | 0.235184 | 0.805994 | 0.064447 | 0.000113 | 0.291065 | 0.450921 | -1.694208 | -1.340507 | -1.863885 | -2.068050 | -0.277079 | -0.769478 | -0.881939 | 1.428089 | 0.678368 | 1.193212 | -1.243254 | 0.883293 | -0.909470 | 0.667869 | 0.539327 | -0.454088 | -2.982348 | -0.648499 | 0.689121 | -0.075493 | -0.873525 | 0.286991 | -0.769688 | 0.768598 | -0.169853 | -0.245086 | -1.410594 | 0.258398 | -0.067352 | 0.457920 | -0.508869 | 1.248389 | -0.365727 | -0.680940 | 0.387687 | 0.593540 | -1.050914 | -0.375180 | 1.470417 | 0.044820 | -0.199694 | 0.453586 | 0.697972 | 0.131076 | -0.331608 | 1.102686 | -0.396649 | -0.528860 | 0.315555 | -1.559927 | 0.925284 | -1.026085 | 0.253942 | -1.483919 | 0.146567 | 1.174031 | -1.270481 | 0.870648 | 0.340805 | 0.653091 | -0.772301 | 0.355353 | -1.936327 | 0.451706 | -0.482324 | 2.046871 |
| 3 | 0.579503 | -0.381315 | 1.095370 | -1.411588 | -1.340756 | 0.701929 | -0.260969 | 2.316959 | -0.029528 | -0.234420 | -0.099911 | 0.884531 | -1.809642 | 1.065110 | 1.924039 | -0.823546 | -1.131023 | -0.598574 | 0.345590 | 0.602213 | -1.087037 | -0.745245 | -0.499460 | 0.497337 | 1.083230 | 0.940258 | -1.660723 | 1.460326 | 0.437661 | 0.860381 | 0.048479 | -0.184061 | -2.599380 | 0.838611 | -0.076069 | 0.244274 | -0.807776 | 1.214235 | -1.446330 | -1.001934 | -0.960223 | 1.725567 | 1.567428 | 0.341337 | 1.286767 | -0.758026 | 0.245793 | -0.193536 | -1.706828 | -0.513681 | 1.109145 | 0.606024 | -0.767720 | -1.138977 | 0.120574 | 0.938048 | 1.209908 | 0.408824 | -0.076971 | -0.117430 | -0.753335 | -0.657528 | -0.100765 | -0.092634 | -1.145205 | -1.025036 | 1.731155 | 0.169701 | -1.034444 | -0.832262 | 0.486009 | 0.579749 | -0.078130 | -0.334917 | 0.793693 | 0.357648 | 0.572689 | 0.389624 | -1.860428 | 1.891870 | -0.450976 | 0.171009 | 0.383292 | -0.032429 | 0.506391 | -2.135137 | -1.370045 | 0.845949 | 1.045930 | -1.283311 | -1.585227 | 0.159106 | -1.479717 | -0.931679 | -2.016842 | 0.754132 | -0.191701 | 0.138560 | -0.452451 | -0.487338 |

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
<table id="T_9f009">
  <thead>
    <tr>
      <th class="blank level0" >&nbsp;</th>
      <th id="T_9f009_level0_col0" class="col_heading level0 col0" >c1</th>
      <th id="T_9f009_level0_col1" class="col_heading level0 col1" >c2</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th id="T_9f009_level0_row0" class="row_heading level0 row0" >i1</th>
      <td id="T_9f009_row0_col0" class="data row0 col0" >1</td>
      <td id="T_9f009_row0_col1" class="data row0 col1" >2</td>
    </tr>
    <tr>
      <th id="T_9f009_level0_row1" class="row_heading level0 row1" >i2</th>
      <td id="T_9f009_row1_col0" class="data row1 col0" >3</td>
      <td id="T_9f009_row1_col1" class="data row1 col1" >4</td>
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
| A | r1 | 0.214604 | -0.483004 | -1.800522 | -1.150690 |
| r2 | 0.291441 | 2.010541 | -0.411796 | 0.999801 |
| B | r1 | -1.349532 | 1.566654 | -0.861423 | -1.985182 |
| r2 | -0.181682 | -0.312855 | 0.296533 | -0.997481 |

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
| A | r1 | 0.214604 | -0.483004 | -1.800522 | -1.150690 |
| r2 | 0.291441 | 2.010541 | -0.411796 | 0.999801 |
| B | r1 | -1.349532 | 1.566654 | -0.861423 | -1.985182 |
| r2 | -0.181682 | -0.312855 | 0.296533 | -0.997481 |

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
| A | r1 | 0.214604 | -0.483004 | -1.800522 | -1.150690 |
| r2 | 0.291441 | 2.010541 | -0.411796 | 0.999801 |
| B | r1 | -1.349532 | 1.566654 | -0.861423 | -1.985182 |
| r2 | -0.181682 | -0.312855 | 0.296533 | -0.997481 |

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
