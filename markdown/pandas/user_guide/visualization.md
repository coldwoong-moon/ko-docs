<!-- 원문: https://pandas.pydata.org/docs/user_guide/visualization.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 차트 시각화

참고

아래 예제는 [Jupyter](https://jupyter.org/)를 사용한다고 가정합니다.

이 섹션에서는 차트를 통한 시각화를 보여 줍니다. 표 형식 데이터의 시각화에 관한 정보는 [테이블 시각화](style.md) 섹션을 참고하세요.

matplotlib API를 참조하는 표준 관례를 사용합니다.

```ipython
In [1]: import matplotlib.pyplot as plt

In [2]: plt.close("all")
```

pandas는 보기 좋은 그림을 쉽게 만들 수 있는 기본 기능을 제공합니다. 여기에 설명된 기본 기능을 넘어서는 시각화 라이브러리는 [생태계 페이지](https://pandas.pydata.org/community/ecosystem.html)를 참고하세요.

참고

`np.random`에 대한 모든 호출의 시드는 123456입니다.

## 기본 플롯: `plot`

여기서는 기본 사항을 보여 줍니다. 몇 가지 고급 전략은 [쿡북](cookbook.md#cookbook-plotting)을 참고하세요.

Series와 DataFrame의 `plot` 메서드는 `plt.plot()`을 감싼 간단한 래퍼입니다.

```ipython
In [3]: np.random.seed(123456)

In [4]: ts = pd.Series(np.random.randn(1000), index=pd.date_range("1/1/2000", periods=1000))

In [5]: ts = ts.cumsum()

In [6]: ts.plot();
```

![../../../../pandas/_images/series_plot_basic.png.webp](../../../pandas/_images/series_plot_basic.png.webp)

인덱스가 날짜로 이루어져 있으면, 위와 같이 x축의 형식을 보기 좋게 지정하기 위해 `gcf().autofmt_xdate()`를 호출합니다.

DataFrame에서 [`plot()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.html#pandas.DataFrame.plot "(pandasref에서)")은 모든 열을 레이블과 함께 그리는 편의 기능입니다.

```ipython
In [7]: df = pd.DataFrame(np.random.randn(1000, 4), index=ts.index, columns=list("ABCD"))

In [8]: df = df.cumsum()

In [9]: plt.figure();

In [10]: df.plot();
```

![../../../../pandas/_images/frame_plot_basic.png.webp](../../../pandas/_images/frame_plot_basic.png.webp)

[`plot()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.html#pandas.DataFrame.plot "(pandasref에서)")의 `x`와 `y` 키워드를 사용하면 한 열을 다른 열에 대해 그릴 수 있습니다.

```ipython
In [11]: df3 = pd.DataFrame(np.random.randn(1000, 2), columns=["B", "C"]).cumsum()

In [12]: df3["A"] = pd.Series(list(range(len(df))))

In [13]: df3.plot(x="A", y="B");
```

![../../../../pandas/_images/df_plot_xy.png.webp](../../../pandas/_images/df_plot_xy.png.webp)

참고

더 많은 서식 및 스타일 옵션은 아래의 [서식](#visualization-formatting)을 참고하세요.

## 다른 그림

플롯 메서드는 기본 선 그림 외에 몇 가지 그림 스타일을 지원합니다. 이는 [`plot()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.html#pandas.DataFrame.plot "(pandasref에서)")의 `kind` 키워드 인수로 제공할 수 있으며, 다음을 포함합니다.

- 막대 그림을 위한 [‘bar’](#visualization-barplot) 또는 [‘barh’](#visualization-barplot)
- 히스토그램을 위한 [‘hist’](#visualization-hist)
- 상자 그림을 위한 [‘box’](#visualization-box)
- 밀도 그림을 위한 [‘kde’](#visualization-kde) 또는 [‘density’](#visualization-kde)
- 영역 그림을 위한 [‘area’](#visualization-area-plot)
- 산점도를 위한 [‘scatter’](#visualization-scatter)
- 육각형 구간 그림을 위한 [‘hexbin’](#visualization-hexbin)
- 원 그림을 위한 [‘pie’](#visualization-pie)

예를 들어 막대 그림은 다음과 같이 만들 수 있습니다.

```ipython
In [14]: plt.figure();

In [15]: df.iloc[5].plot(kind="bar");
```

![../../../../pandas/_images/bar_plot_ex.png.webp](../../../pandas/_images/bar_plot_ex.png.webp)

`kind` 키워드 인수를 제공하는 대신 `DataFrame.plot.<kind>` 메서드를 사용해 이 다른 그림들을 만들 수도 있습니다. 이렇게 하면 플롯 메서드와 각 메서드가 사용하는 특정 인수를 더 쉽게 찾을 수 있습니다.

```ipython
In [16]: df = pd.DataFrame()

In [17]: df.plot.<TAB>  # noqa: E225, E999
df.plot.area     df.plot.barh     df.plot.density  df.plot.hist     df.plot.line     df.plot.scatter
df.plot.bar      df.plot.box      df.plot.hexbin   df.plot.kde      df.plot.pie
```

이러한 `kind` 외에도 별도의 인터페이스를 사용하는 [DataFrame.hist()](#visualization-hist)와 [DataFrame.boxplot()](#visualization-box) 메서드가 있습니다.

마지막으로 `pandas.plotting`에는 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")나 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")을 인수로 받는 여러 [플롯 함수](#visualization-tools)가 있습니다. 여기에는 다음이 포함됩니다.

- [산점도 행렬](#visualization-scatter-matrix)
- [앤드루스 곡선](#visualization-andrews-curves)
- [평행 좌표](#visualization-parallel-coordinates)
- [시차 그림](#visualization-lag)
- [자기상관 그림](#visualization-autocorrelation)
- [부트스트랩 그림](#visualization-bootstrap)
- [RadViz](#visualization-radviz)

그림에 [오차 막대](#visualization-errorbars)나 [테이블](#visualization-table)을 곁들일 수도 있습니다.

### 막대 그림

레이블이 있고 시계열이 아닌 데이터에는 막대 그림을 만들고 싶을 수 있습니다.

```ipython
In [18]: plt.figure();

In [19]: df.iloc[5].plot.bar();

In [20]: plt.axhline(0, color="k");
```

![../../../../pandas/_images/bar_plot_ex.png.webp](../../../pandas/_images/bar_plot_ex.png.webp)

DataFrame의 [`plot.bar()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.bar.html#pandas.DataFrame.plot.bar "(pandasref에서)") 메서드를 호출하면 다중 막대 그림이 만들어집니다.

```ipython
In [21]: df2 = pd.DataFrame(np.random.rand(10, 4), columns=["a", "b", "c", "d"])

In [22]: df2.plot.bar();
```

![../../../../pandas/_images/bar_plot_multi_ex.png.webp](../../../pandas/_images/bar_plot_multi_ex.png.webp)

누적 막대 그림을 만들려면 `stacked=True`를 전달하세요.

```ipython
In [23]: df2.plot.bar(stacked=True);
```

![../../../../pandas/_images/bar_plot_stacked_ex.png.webp](../../../pandas/_images/bar_plot_stacked_ex.png.webp)

가로 막대 그림을 얻으려면 `barh` 메서드를 사용하세요.

```ipython
In [24]: df2.plot.barh(stacked=True);
```

![../../../../pandas/_images/barh_plot_stacked_ex.png.webp](../../../pandas/_images/barh_plot_stacked_ex.png.webp)

### 히스토그램

히스토그램은 [`DataFrame.plot.hist()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.hist.html#pandas.DataFrame.plot.hist "(pandasref에서)")와 [`Series.plot.hist()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.plot.hist.html#pandas.Series.plot.hist "(pandasref에서)") 메서드로 그릴 수 있습니다.

```ipython
In [25]: df4 = pd.DataFrame(
   ....:     {
   ....:         "a": np.random.randn(1000) + 1,
   ....:         "b": np.random.randn(1000),
   ....:         "c": np.random.randn(1000) - 1,
   ....:     },
   ....:     columns=["a", "b", "c"],
   ....: )
   ....: 

In [26]: plt.figure();

In [27]: df4.plot.hist(alpha=0.5);
```

![../../../../pandas/_images/hist_new.png.webp](../../../pandas/_images/hist_new.png.webp)

히스토그램은 `stacked=True`로 누적할 수 있습니다. 구간 크기는 `bins` 키워드로 바꿀 수 있습니다.

```ipython
In [28]: plt.figure();

In [29]: df4.plot.hist(stacked=True, bins=20);
```

![../../../../pandas/_images/hist_new_stacked.png.webp](../../../pandas/_images/hist_new_stacked.png.webp)

matplotlib `hist`가 지원하는 다른 키워드를 전달할 수 있습니다. 예를 들어 가로 누적 히스토그램은 `orientation='horizontal'`과 `cumulative=True`로 그릴 수 있습니다.

```ipython
In [30]: plt.figure();

In [31]: df4["a"].plot.hist(orientation="horizontal", cumulative=True);
```

![../../../../pandas/_images/hist_new_kwargs.png.webp](../../../pandas/_images/hist_new_kwargs.png.webp)

자세한 내용은 `hist` 메서드와 [matplotlib hist 문서](https://matplotlib.org/stable/api/_as_gen/matplotlib.pyplot.hist.html)를 참고하세요.

히스토그램을 그리는 기존 인터페이스 `DataFrame.hist`도 여전히 사용할 수 있습니다.

```ipython
In [32]: plt.figure();

In [33]: df["A"].diff().hist();
```

![../../../../pandas/_images/hist_plot_ex.png.webp](../../../pandas/_images/hist_plot_ex.png.webp)

[`DataFrame.hist()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.hist.html#pandas.DataFrame.hist "(pandasref에서)")는 여러 서브플롯에 열의 히스토그램을 그립니다.

```ipython
In [34]: plt.figure();

In [35]: df.diff().hist(color="k", alpha=0.5, bins=50);
```

![../../../../pandas/_images/frame_hist_ex.png.webp](../../../pandas/_images/frame_hist_ex.png.webp)

`by` 키워드를 지정하면 그룹화된 히스토그램을 그릴 수 있습니다.

```ipython
In [36]: data = pd.Series(np.random.randn(1000))

In [37]: data.hist(by=np.random.randint(0, 4, 1000), figsize=(6, 4));
```

![../../../../pandas/_images/grouped_hist.png.webp](../../../pandas/_images/grouped_hist.png.webp)

또한 `by` 키워드는 [`DataFrame.plot.hist()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.hist.html#pandas.DataFrame.plot.hist "(pandasref에서)")에서도 지정할 수 있습니다.

```ipython
In [38]: data = pd.DataFrame(
   ....:     {
   ....:         "a": np.random.choice(["x", "y", "z"], 1000),
   ....:         "b": np.random.choice(["e", "f", "g"], 1000),
   ....:         "c": np.random.randn(1000),
   ....:         "d": np.random.randn(1000) - 1,
   ....:     },
   ....: )
   ....: 

In [39]: data.plot.hist(by=["a", "b"], figsize=(10, 5));
```

![../../../../pandas/_images/grouped_hist_by.png.webp](../../../pandas/_images/grouped_hist_by.png.webp)

### 상자 그림

각 열의 값 분포를 시각화하는 상자 그림은 [`Series.plot.box()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.plot.box.html#pandas.Series.plot.box "(pandasref에서)")와 [`DataFrame.plot.box()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.box.html#pandas.DataFrame.plot.box "(pandasref에서)"), 또는 [`DataFrame.boxplot()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.boxplot.html#pandas.DataFrame.boxplot "(pandasref에서)")을 호출해 그릴 수 있습니다.

예를 들어 다음은 [0,1) 위의 균등 확률 변수를 10회씩 관측한 시행 다섯 번을 나타내는 상자 그림입니다.

```ipython
In [40]: df = pd.DataFrame(np.random.rand(10, 5), columns=["A", "B", "C", "D", "E"])

In [41]: df.plot.box();
```

![../../../../pandas/_images/box_plot_new.png.webp](../../../pandas/_images/box_plot_new.png.webp)

`color` 키워드를 전달해 상자 그림에 색을 입힐 수 있습니다. 키가 `boxes`, `whiskers`, `medians`, `caps`인 `dict`를 전달할 수 있습니다. `dict`에 없는 키가 있으면 해당 아티스트에 기본 색을 사용합니다. 또한 상자 그림에는 이상치 스타일을 지정하는 `sym` 키워드가 있습니다.

`color` 키워드로 다른 타입의 인수를 전달하면 모든 `boxes`, `whiskers`, `medians`, `caps`의 색을 입히는 데 쓰이도록 matplotlib에 직접 전달됩니다.

색은 그려질 모든 상자에 적용됩니다. 더 복잡하게 색을 입히고 싶다면 [return_type](#visualization-box-return)을 전달해 그려진 각 아티스트를 얻을 수 있습니다.

```ipython
In [42]: color = {
   ....:     "boxes": "DarkGreen",
   ....:     "whiskers": "DarkOrange",
   ....:     "medians": "DarkBlue",
   ....:     "caps": "Gray",
   ....: }
   ....: 

In [43]: df.plot.box(color=color, sym="r+");
```

![../../../../pandas/_images/box_new_colorize.png.webp](../../../pandas/_images/box_new_colorize.png.webp)

또한 matplotlib `boxplot`이 지원하는 다른 키워드를 전달할 수 있습니다. 예를 들어 위치를 지정한 가로 상자 그림은 `vert=False`와 `positions` 키워드로 그릴 수 있습니다.

```ipython
In [44]: df.plot.box(vert=False, positions=[1, 4, 5, 6, 8]);
```

![../../../../pandas/_images/box_new_kwargs.png.webp](../../../pandas/_images/box_new_kwargs.png.webp)

자세한 내용은 `boxplot` 메서드와 [matplotlib boxplot 문서](https://matplotlib.org/stable/api/_as_gen/matplotlib.pyplot.boxplot.html)를 참고하세요.

상자 그림을 그리는 기존 인터페이스 `DataFrame.boxplot`도 여전히 사용할 수 있습니다.

```ipython
In [45]: df = pd.DataFrame(np.random.rand(10, 5))

In [46]: plt.figure();

In [47]: bp = df.boxplot()
```

![../../../../pandas/_images/box_plot_ex.png.webp](../../../pandas/_images/box_plot_ex.png.webp)

`by` 키워드 인수로 그룹을 만들어 층화된 상자 그림을 만들 수 있습니다. 예를 들면 다음과 같습니다.

```ipython
In [48]: df = pd.DataFrame(np.random.rand(10, 2), columns=["Col1", "Col2"])

In [49]: df["X"] = pd.Series(["A", "A", "A", "A", "A", "B", "B", "B", "B", "B"])

In [50]: plt.figure();

In [51]: bp = df.boxplot(by="X")
```

![../../../../pandas/_images/box_plot_ex2.png.webp](../../../pandas/_images/box_plot_ex2.png.webp)

그릴 열의 일부를 전달하고 여러 열로 그룹화할 수도 있습니다.

```ipython
In [52]: df = pd.DataFrame(np.random.rand(10, 3), columns=["Col1", "Col2", "Col3"])

In [53]: df["X"] = pd.Series(["A", "A", "A", "A", "A", "B", "B", "B", "B", "B"])

In [54]: df["Y"] = pd.Series(["A", "B", "A", "B", "A", "B", "A", "B", "A", "B"])

In [55]: plt.figure();

In [56]: bp = df.boxplot(column=["Col1", "Col2"], by=["X", "Y"])
```

![../../../../pandas/_images/box_plot_ex3.png.webp](../../../pandas/_images/box_plot_ex3.png.webp)

[`DataFrame.plot.box()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.box.html#pandas.DataFrame.plot.box "(pandasref에서)")로도 그룹을 만들 수 있습니다. 예를 들면 다음과 같습니다.

```ipython
In [57]: df = pd.DataFrame(np.random.rand(10, 3), columns=["Col1", "Col2", "Col3"])

In [58]: df["X"] = pd.Series(["A", "A", "A", "A", "A", "B", "B", "B", "B", "B"])

In [59]: plt.figure();

In [60]: bp = df.plot.box(column=["Col1", "Col2"], by="X")
```

![../../../../pandas/_images/box_plot_ex4.png.webp](../../../pandas/_images/box_plot_ex4.png.webp)

`boxplot`에서 반환 타입은 `return_type` 키워드로 제어할 수 있습니다. 유효한 선택지는 `{"axes", "dict", "both", None}`입니다. `by` 키워드를 사용한 `DataFrame.boxplot`으로 만든 패싯도 출력 타입에 영향을 줍니다.

| `return_type` | 패싯 여부 | 출력 타입 |
| --- | --- | --- |
| `None` | 아니요 | axes |
| `None` | 예 | axes의 2차원 ndarray |
| `'axes'` | 아니요 | axes |
| `'axes'` | 예 | axes의 Series |
| `'dict'` | 아니요 | 아티스트의 딕셔너리 |
| `'dict'` | 예 | 아티스트 딕셔너리의 Series |
| `'both'` | 아니요 | namedtuple |
| `'both'` | 예 | namedtuple의 Series |

`Groupby.boxplot`은 항상 `return_type`의 `Series`를 반환합니다.

```ipython
In [61]: np.random.seed(1234)

In [62]: df_box = pd.DataFrame(np.random.randn(50, 2))

In [63]: df_box["g"] = np.random.choice(["A", "B"], size=50)

In [64]: df_box.loc[df_box["g"] == "B", 1] += 3

In [65]: bp = df_box.boxplot(by="g")
```

![../../../../pandas/_images/boxplot_groupby.png.webp](../../../pandas/_images/boxplot_groupby.png.webp)

위의 서브플롯은 먼저 숫자 열로, 그다음 `g` 열의 값으로 나뉩니다. 아래의 서브플롯은 먼저 `g`의 값으로, 그다음 숫자 열로 나뉩니다.

```ipython
In [66]: bp = df_box.groupby("g").boxplot()
```

![../../../../pandas/_images/groupby_boxplot_vis.png.webp](../../../pandas/_images/groupby_boxplot_vis.png.webp)

### 영역 그림

영역 그림은 [`Series.plot.area()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.plot.area.html#pandas.Series.plot.area "(pandasref에서)")와 [`DataFrame.plot.area()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.area.html#pandas.DataFrame.plot.area "(pandasref에서)")로 만들 수 있습니다. 영역 그림은 기본적으로 누적됩니다. 누적 영역 그림을 만들려면 각 열의 값이 모두 양수이거나 모두 음수여야 합니다.

입력 데이터에 `NaN`이 있으면 자동으로 0으로 채워집니다. 삭제하거나 다른 값으로 채우려면 `plot`을 호출하기 전에 `dataframe.dropna()`나 `dataframe.fillna()`를 사용하세요.

```ipython
In [67]: df = pd.DataFrame(np.random.rand(10, 4), columns=["a", "b", "c", "d"])

In [68]: df.plot.area();
```

![../../../../pandas/_images/area_plot_stacked.png.webp](../../../pandas/_images/area_plot_stacked.png.webp)

누적되지 않은 그림을 만들려면 `stacked=False`를 전달하세요. 달리 지정하지 않으면 알파 값은 0.5로 설정됩니다.

```ipython
In [69]: df.plot.area(stacked=False);
```

![../../../../pandas/_images/area_plot_unstacked.png.webp](../../../pandas/_images/area_plot_unstacked.png.webp)

### 산점도

산점도는 [`DataFrame.plot.scatter()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.scatter.html#pandas.DataFrame.plot.scatter "(pandasref에서)") 메서드로 그릴 수 있습니다. 산점도에는 x축과 y축에 숫자 열이 필요합니다. 이는 `x`와 `y` 키워드로 지정할 수 있습니다.

```ipython
In [70]: df = pd.DataFrame(np.random.rand(50, 4), columns=["a", "b", "c", "d"])

In [71]: df["species"] = pd.Categorical(
   ....:     ["setosa"] * 20 + ["versicolor"] * 20 + ["virginica"] * 10
   ....: )
   ....: 

In [72]: df.plot.scatter(x="a", y="b");
```

![../../../../pandas/_images/scatter_plot.png.webp](../../../pandas/_images/scatter_plot.png.webp)

단일 axes에 여러 열 그룹을 그리려면 대상 `ax`를 지정해 `plot` 메서드를 반복하세요. 각 그룹을 구별하기 위해 `color`와 `label` 키워드를 지정하는 것이 좋습니다.

```ipython
In [73]: ax = df.plot.scatter(x="a", y="b", color="DarkBlue", label="Group 1")

In [74]: df.plot.scatter(x="c", y="d", color="DarkGreen", label="Group 2", ax=ax);
```

![../../../../pandas/_images/scatter_plot_repeated.png.webp](../../../pandas/_images/scatter_plot_repeated.png.webp)

각 점의 색을 제공하는 열의 이름을 `c` 키워드로 지정할 수 있습니다.

```ipython
In [75]: df.plot.scatter(x="a", y="b", c="c", s=50);
```

![../../../../pandas/_images/scatter_plot_colored.png.webp](../../../pandas/_images/scatter_plot_colored.png.webp)

`c`에 범주형 열을 전달하면 이산 색상 막대가 만들어집니다.

```ipython
In [76]: df.plot.scatter(x="a", y="b", c="species", cmap="viridis", s=50);
```

![../../../../pandas/_images/scatter_plot_categorical.png.webp](../../../pandas/_images/scatter_plot_categorical.png.webp)

matplotlib `scatter`가 지원하는 다른 키워드를 전달할 수 있습니다. 아래 예제는 `DataFrame`의 열을 거품 크기로 사용하는 거품 차트를 보여 줍니다.

```ipython
In [77]: df.plot.scatter(x="a", y="b", s=df["c"] * 200);
```

![../../../../pandas/_images/scatter_plot_bubble.png.webp](../../../pandas/_images/scatter_plot_bubble.png.webp)

자세한 내용은 `scatter` 메서드와 [matplotlib scatter 문서](https://matplotlib.org/stable/api/_as_gen/matplotlib.pyplot.scatter.html)를 참고하세요.

### 육각형 구간 그림

육각형 구간 그림은 [`DataFrame.plot.hexbin()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.hexbin.html#pandas.DataFrame.plot.hexbin "(pandasref에서)")으로 만들 수 있습니다. 데이터가 너무 조밀해 각 점을 개별적으로 그릴 수 없다면 육각형 구간 그림이 산점도의 유용한 대안이 될 수 있습니다.

```ipython
In [78]: df = pd.DataFrame(np.random.randn(1000, 2), columns=["a", "b"])

In [79]: df["b"] = df["b"] + np.arange(1000)

In [80]: df.plot.hexbin(x="a", y="b", gridsize=25);
```

![../../../../pandas/_images/hexbin_plot.png.webp](../../../pandas/_images/hexbin_plot.png.webp)

유용한 키워드 인수는 `gridsize`입니다. x 방향의 육각형 수를 제어하며 기본값은 100입니다. `gridsize`가 클수록 더 작은 구간이 더 많아집니다.

기본적으로 각 `(x, y)` 점 주위의 개수에 대한 히스토그램을 계산합니다. `C`와 `reduce_C_function` 인수에 값을 전달해 다른 집계를 지정할 수 있습니다. `C`는 각 `(x, y)` 점에서의 값을 지정하고, `reduce_C_function`은 구간 안의 모든 값을 하나의 수로 줄이는 인수 하나짜리 함수입니다(예: `mean`, `max`, `sum`, `std`). 이 예제에서 위치는 열 `a`와 `b`로, 값은 열 `z`로 주어집니다. 구간은 NumPy의 `max` 함수로 집계됩니다.

```ipython
In [81]: df = pd.DataFrame(np.random.randn(1000, 2), columns=["a", "b"])

In [82]: df["b"] = df["b"] + np.arange(1000)

In [83]: df["z"] = np.random.uniform(0, 3, 1000)

In [84]: df.plot.hexbin(x="a", y="b", C="z", reduce_C_function=np.max, gridsize=25);
```

![../../../../pandas/_images/hexbin_plot_agg.png.webp](../../../pandas/_images/hexbin_plot_agg.png.webp)

자세한 내용은 `hexbin` 메서드와 [matplotlib hexbin 문서](https://matplotlib.org/stable/api/_as_gen/matplotlib.pyplot.hexbin.html)를 참고하세요.

### 원 그림

원 그림은 [`DataFrame.plot.pie()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.pie.html#pandas.DataFrame.plot.pie "(pandasref에서)")나 [`Series.plot.pie()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.plot.pie.html#pandas.Series.plot.pie "(pandasref에서)")로 만들 수 있습니다. 데이터에 `NaN`이 있으면 자동으로 0으로 채워집니다. 데이터에 음수 값이 있으면 `ValueError`가 발생합니다.

```ipython
In [85]: series = pd.Series(3 * np.random.rand(4), index=["a", "b", "c", "d"], name="series")

In [86]: series.plot.pie(figsize=(6, 6));
```

![../../../../pandas/_images/series_pie_plot.png.webp](../../../pandas/_images/series_pie_plot.png.webp)

원 그림에는 정사각형 그림, 즉 가로세로 비율이 1인 그림을 사용하는 것이 가장 좋습니다. 너비와 높이가 같은 그림을 만들거나, 그린 뒤 반환된 `axes` 객체에 `ax.set_aspect('equal')`을 호출해 가로세로 비율이 같도록 강제할 수 있습니다.

[`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")을 사용한 원 그림에는 `y` 인수로 대상 열을 지정하거나 `subplots=True`를 지정해야 한다는 점에 유의하세요. `y`를 지정하면 선택한 열의 원 그림이 그려집니다. `subplots=True`를 지정하면 각 열의 원 그림이 서브플롯으로 그려집니다. 기본적으로 각 원 그림에 범례가 그려지며, 숨기려면 `legend=False`를 지정하세요.

```ipython
In [87]: df = pd.DataFrame(
   ....:     3 * np.random.rand(4, 2), index=["a", "b", "c", "d"], columns=["x", "y"]
   ....: )
   ....: 

In [88]: df.plot.pie(subplots=True, figsize=(8, 4));
```

![../../../../pandas/_images/df_pie_plot.png.webp](../../../pandas/_images/df_pie_plot.png.webp)

`labels`와 `colors` 키워드를 사용해 각 조각의 레이블과 색을 지정할 수 있습니다.

경고

대부분의 pandas 그림은 `label`과 `color` 인수를 사용합니다(“s”가 없다는 점에 유의하세요). `matplotlib.pyplot.pie()`와 일관되도록 `labels`와 `colors`를 사용해야 합니다.

조각 레이블을 숨기려면 `labels=None`을 지정하세요. `fontsize`를 지정하면 그 값이 조각 레이블에 적용됩니다. 또한 `matplotlib.pyplot.pie()`가 지원하는 다른 키워드를 사용할 수 있습니다.

```ipython
In [89]: series.plot.pie(
   ....:     labels=["AA", "BB", "CC", "DD"],
   ....:     colors=["r", "g", "b", "c"],
   ....:     autopct="%.2f",
   ....:     fontsize=20,
   ....:     figsize=(6, 6),
   ....: );
   ....:
```

![../../../../pandas/_images/series_pie_plot_options.png.webp](../../../pandas/_images/series_pie_plot_options.png.webp)

합계가 1.0보다 작은 값을 전달하면 합이 1이 되도록 다시 조정됩니다.

```ipython
In [90]: series = pd.Series([0.1] * 4, index=["a", "b", "c", "d"], name="series2")

In [91]: series.plot.pie(figsize=(6, 6));
```

![../../../../pandas/_images/series_pie_plot_semi.png.webp](../../../pandas/_images/series_pie_plot_semi.png.webp)

자세한 내용은 [matplotlib pie 문서](https://matplotlib.org/stable/api/_as_gen/matplotlib.pyplot.pie.html)를 참고하세요.

## 결측 데이터가 있는 그림

pandas는 결측 데이터가 있는 `DataFrames`나 `Series`를 그릴 때 실용적으로 처리하려고 합니다. 그림 유형에 따라 결측값을 삭제하거나, 제외하거나, 채웁니다.

| 그림 유형 | NaN 처리 |
| --- | --- |
| 선 | NaN 위치를 비워 둠 |
| 선(누적) | 0으로 채움 |
| 막대 | 0으로 채움 |
| 산점도 | NaN 삭제 |
| 히스토그램 | NaN 삭제(열별) |
| 상자 | NaN 삭제(열별) |
| 영역 | 0으로 채움 |
| KDE | NaN 삭제(열별) |
| 육각형 구간 | NaN 삭제 |
| 원 | 0으로 채움 |

이러한 기본값이 원하는 것이 아니거나 결측값을 처리하는 방법을 명시하고 싶다면, 그리기 전에 [`fillna()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.fillna.html#pandas.DataFrame.fillna "(pandasref에서)")나 [`dropna()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.dropna.html#pandas.DataFrame.dropna "(pandasref에서)")를 사용하는 것을 고려하세요.

## 플롯 도구

이 함수들은 `pandas.plotting`에서 가져올 수 있으며 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")나 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")을 인수로 받습니다.

### 산점도 행렬

`pandas.plotting`의 `scatter_matrix` 메서드를 사용해 산점도 행렬을 만들 수 있습니다.

```ipython
In [92]: from pandas.plotting import scatter_matrix

In [93]: df = pd.DataFrame(np.random.randn(1000, 4), columns=["a", "b", "c", "d"])

In [94]: scatter_matrix(df, alpha=0.2, figsize=(6, 6), diagonal="kde");
```

![../../../../pandas/_images/scatter_matrix_kde.png.webp](../../../pandas/_images/scatter_matrix_kde.png.webp)

### 밀도 그림

밀도 그림은 [`Series.plot.kde()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.plot.kde.html#pandas.Series.plot.kde "(pandasref에서)")와 [`DataFrame.plot.kde()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.kde.html#pandas.DataFrame.plot.kde "(pandasref에서)") 메서드로 만들 수 있습니다.

```ipython
In [95]: ser = pd.Series(np.random.randn(1000))

In [96]: ser.plot.kde();
```

![../../../../pandas/_images/kde_plot.png.webp](../../../pandas/_images/kde_plot.png.webp)

### 앤드루스 곡선

앤드루스 곡선을 사용하면 표본의 속성을 푸리에 급수의 계수로 사용해 만든 많은 수의 곡선으로 다변량 데이터를 그릴 수 있습니다. 자세한 내용은 [Wikipedia 항목](https://en.wikipedia.org/wiki/Andrews_plot)을 참고하세요. 이 곡선들을 클래스마다 다른 색으로 칠하면 데이터 군집을 시각화할 수 있습니다. 같은 클래스의 표본에 속하는 곡선은 보통 서로 더 가까이 있으며 더 큰 구조를 이룹니다.

**참고**: “Iris” 데이터셋은 [여기](https://raw.githubusercontent.com/pandas-dev/pandas/main/pandas/tests/io/data/csv/iris.csv)에서 받을 수 있습니다.

```ipython
In [97]: from pandas.plotting import andrews_curves

In [98]: data = pd.read_csv("data/iris.data")

In [99]: plt.figure();

In [100]: andrews_curves(data, "Name");
```

![../../../../pandas/_images/andrews_curves.png.webp](../../../pandas/_images/andrews_curves.png.webp)

### 평행 좌표

평행 좌표는 다변량 데이터를 그리는 플롯 기법입니다. 소개는 [Wikipedia 항목](https://en.wikipedia.org/wiki/Parallel_coordinates)을 참고하세요. 평행 좌표를 사용하면 데이터의 군집을 보고 다른 통계량을 시각적으로 추정할 수 있습니다. 평행 좌표에서 점은 연결된 선분으로 표현됩니다. 각 수직선은 하나의 속성을 나타냅니다. 연결된 선분의 집합 하나는 데이터 점 하나를 나타냅니다. 군집을 이루는 경향이 있는 점들은 서로 더 가까이 나타납니다.

```ipython
In [101]: from pandas.plotting import parallel_coordinates

In [102]: data = pd.read_csv("data/iris.data")

In [103]: plt.figure();

In [104]: parallel_coordinates(data, "Name");
```

![../../../../pandas/_images/parallel_coordinates.png.webp](../../../pandas/_images/parallel_coordinates.png.webp)

### 시차 그림

시차 그림은 데이터셋이나 시계열이 무작위인지 확인하는 데 사용합니다. 무작위 데이터는 시차 그림에서 어떤 구조도 나타내지 않아야 합니다. 무작위가 아닌 구조는 기반 데이터가 무작위가 아님을 뜻합니다. `lag` 인수를 전달할 수 있으며, `lag=1`이면 그림은 본질적으로 `data[:-1]` 대 `data[1:]`입니다.

```ipython
In [105]: from pandas.plotting import lag_plot

In [106]: plt.figure();

In [107]: spacing = np.linspace(-99 * np.pi, 99 * np.pi, num=1000)

In [108]: data = pd.Series(0.1 * np.random.rand(1000) + 0.9 * np.sin(spacing))

In [109]: lag_plot(data);
```

![../../../../pandas/_images/lag_plot.png.webp](../../../pandas/_images/lag_plot.png.webp)

### 자기상관 그림

자기상관 그림은 시계열의 무작위성을 확인하는 데 자주 사용합니다. 이는 여러 시차에서 데이터 값의 자기상관을 계산하는 방식으로 이루어집니다. 시계열이 무작위이면 모든 시차 간격에서 이러한 자기상관은 0에 가까워야 합니다. 시계열이 무작위가 아니면 하나 이상의 자기상관이 유의하게 0이 아닙니다. 그림에 표시된 수평선은 95%와 99% 신뢰 대역에 해당합니다. 파선은 99% 신뢰 대역입니다. 자기상관 그림에 관한 자세한 내용은 [Wikipedia 항목](https://en.wikipedia.org/wiki/Correlogram)을 참고하세요.

```ipython
In [110]: from pandas.plotting import autocorrelation_plot

In [111]: plt.figure();

In [112]: spacing = np.linspace(-9 * np.pi, 9 * np.pi, num=1000)

In [113]: data = pd.Series(0.7 * np.random.rand(1000) + 0.3 * np.sin(spacing))

In [114]: autocorrelation_plot(data);
```

![../../../../pandas/_images/autocorrelation_plot.png.webp](../../../pandas/_images/autocorrelation_plot.png.webp)

### 부트스트랩 그림

부트스트랩 그림은 평균, 중앙값, 중간 범위 등과 같은 통계량의 불확실성을 시각적으로 평가하는 데 사용합니다. 데이터셋에서 지정한 크기의 무작위 부분 집합을 선택하고, 이 부분 집합에 대해 해당 통계량을 계산하며, 이 과정을 지정한 횟수만큼 반복합니다. 그 결과로 나온 그림과 히스토그램이 부트스트랩 그림을 구성합니다.

```ipython
In [115]: from pandas.plotting import bootstrap_plot

In [116]: data = pd.Series(np.random.rand(1000))

In [117]: bootstrap_plot(data, size=50, samples=500, color="grey");
```

![../../../../pandas/_images/bootstrap_plot.png.webp](../../../pandas/_images/bootstrap_plot.png.webp)

### RadViz

RadViz는 다변량 데이터를 시각화하는 방법입니다. 간단한 스프링 장력 최소화 알고리즘에 기반합니다. 기본적으로 평면에 여러 점을 설정합니다. 여기서는 단위원 위에 같은 간격으로 놓입니다. 각 점은 하나의 속성을 나타냅니다. 그런 다음 데이터셋의 각 표본이 스프링으로 이 점들 각각에 연결되어 있다고 가정하며, 스프링의 강성은 그 속성의 숫자 값(단위 구간으로 정규화됨)에 비례합니다. 표본이 자리 잡는 평면 위의 점(표본에 작용하는 힘이 평형을 이루는 곳)에 표본을 나타내는 점이 그려집니다. 표본이 속한 클래스에 따라 다른 색으로 칠해집니다. 자세한 내용은 R 패키지 [Radviz](https://cran.r-project.org/web/packages/Radviz/index.html)를 참고하세요.

**참고**: “Iris” 데이터셋은 [여기](https://raw.githubusercontent.com/pandas-dev/pandas/main/pandas/tests/io/data/csv/iris.csv)에서 받을 수 있습니다.

```ipython
In [118]: from pandas.plotting import radviz

In [119]: data = pd.read_csv("data/iris.data")

In [120]: plt.figure();

In [121]: radviz(data, "Name");
```

![../../../../pandas/_images/radviz.png.webp](../../../pandas/_images/radviz.png.webp)

## 그림 서식

### 그림 스타일 설정하기

버전 1.5부터 matplotlib은 미리 구성된 다양한 플롯 스타일을 제공합니다. 스타일을 설정하면 그림에 원하는 전반적인 모양을 쉽게 부여할 수 있습니다. 스타일을 설정하려면 그림을 만들기 전에 `matplotlib.style.use(my_plot_style)`을 호출하기만 하면 됩니다. 예를 들어 ggplot 스타일의 그림을 원하면 `matplotlib.style.use('ggplot')`이라고 쓸 수 있습니다.

사용할 수 있는 여러 스타일 이름은 `matplotlib.style.available`에서 볼 수 있으며 매우 쉽게 시험해 볼 수 있습니다.

### 일반 그림 스타일 인수

대부분의 플롯 메서드에는 반환되는 그림의 레이아웃과 서식을 제어하는 키워드 인수가 있습니다.

```ipython
In [122]: plt.figure();

In [123]: ts.plot(style="k--", label="Series");
```

![../../../../pandas/_images/series_plot_basic2.png.webp](../../../pandas/_images/series_plot_basic2.png.webp)

각 그림 종류(예: `line`, `bar`, `scatter`)에 대해 추가 키워드 인수는 해당하는 matplotlib 함수(`ax.plot()`, `ax.bar()`, `ax.scatter()`)에 그대로 전달됩니다. 이를 사용해 pandas가 제공하는 것 이상의 스타일을 제어할 수 있습니다.

### 범례 제어하기

기본적으로 표시되는 범례를 숨기려면 `legend` 인수를 `False`로 설정하면 됩니다.

```ipython
In [124]: df = pd.DataFrame(np.random.randn(1000, 4), index=ts.index, columns=list("ABCD"))

In [125]: df = df.cumsum()

In [126]: df.plot(legend=False);
```

![../../../../pandas/_images/frame_plot_basic_noleg.png.webp](../../../pandas/_images/frame_plot_basic_noleg.png.webp)

### 레이블 제어하기

`xlabel`과 `ylabel` 인수를 설정해 그림의 x축과 y축에 사용자 지정 레이블을 부여할 수 있습니다. 기본적으로 pandas는 인덱스 이름을 xlabel로 사용하고 ylabel은 비워 둡니다.

```ipython
In [127]: df.plot();

In [128]: df.plot(xlabel="new x", ylabel="new y");
```

![../../../../pandas/_images/plot_xlabel_ylabel.png.webp](../../../pandas/_images/plot_xlabel_ylabel.png.webp)

### 눈금 척도

`logy`를 전달하면 로그 척도 Y축을 얻을 수 있습니다.

```ipython
In [129]: ts = pd.Series(np.random.randn(1000), index=pd.date_range("1/1/2000", periods=1000))

In [130]: ts = np.exp(ts.cumsum())

In [131]: ts.plot(logy=True);
```

![../../../../pandas/_images/series_plot_logy.png.webp](../../../pandas/_images/series_plot_logy.png.webp)

`logx`와 `loglog` 키워드 인수도 참고하세요.

### 보조 y축에 그리기

보조 y축에 데이터를 그리려면 `secondary_y` 키워드를 사용하세요.

```ipython
In [132]: df["A"].plot();

In [133]: df["B"].plot(secondary_y=True, style="g");
```

![../../../../pandas/_images/series_plot_secondary_y.png.webp](../../../pandas/_images/series_plot_secondary_y.png.webp)

`DataFrame`의 일부 열을 그리려면 `secondary_y` 키워드에 열 이름을 지정하세요.

```ipython
In [134]: plt.figure();

In [135]: ax = df.plot(secondary_y=["A", "B"])

In [136]: ax.set_ylabel("CD scale");

In [137]: ax.right_ax.set_ylabel("AB scale");
```

![../../../../pandas/_images/frame_plot_secondary_y.png.webp](../../../pandas/_images/frame_plot_secondary_y.png.webp)

보조 y축에 그려진 열은 범례에 자동으로 “(right)”로 표시된다는 점에 유의하세요. 자동 표시를 끄려면 `mark_right=False` 키워드를 사용하세요.

```ipython
In [138]: plt.figure();

In [139]: df.plot(secondary_y=["A", "B"], mark_right=False);
```

![../../../../pandas/_images/frame_plot_secondary_y_no_right.png.webp](../../../pandas/_images/frame_plot_secondary_y_no_right.png.webp)

### 시계열 그림의 사용자 지정 포매터

pandas는 시계열 그림을 위한 사용자 지정 포매터를 제공합니다. 이는 날짜와 시간에 대한 축 레이블의 형식을 바꿉니다. 기본적으로 사용자 지정 포매터는 [`DataFrame.plot()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.html#pandas.DataFrame.plot "(pandasref에서)")이나 [`Series.plot()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.plot.html#pandas.Series.plot "(pandasref에서)")으로 pandas가 만든 그림에만 적용됩니다. matplotlib으로 만든 것을 포함한 모든 그림에 적용하려면 `pd.options.plotting.matplotlib.register_converters = True` 옵션을 설정하거나 [`pandas.plotting.register_matplotlib_converters()`](https://pandas.pydata.org/docs/reference/api/pandas.plotting.register_matplotlib_converters.html#pandas.plotting.register_matplotlib_converters "(pandasref에서)")를 사용하세요.

### 눈금 해상도 조정 막기

pandas에는 빈도가 규칙적인 시계열 데이터를 위한 자동 눈금 해상도 조정이 포함되어 있습니다. pandas가 빈도 정보를 추론할 수 없는 제한된 경우(예: 외부에서 만든 `twinx`)에는 정렬을 위해 이 동작을 막을 수 있습니다.

기본 동작은 다음과 같습니다. x축 눈금 레이블이 어떻게 붙는지 주목하세요.

```ipython
In [140]: plt.figure();

In [141]: df["A"].plot();
```

![../../../../pandas/_images/ser_plot_suppress.png.webp](../../../pandas/_images/ser_plot_suppress.png.webp)

`x_compat` 매개변수를 사용하면 이 동작을 막을 수 있습니다.

```ipython
In [142]: plt.figure();

In [143]: df["A"].plot(x_compat=True);
```

![../../../../pandas/_images/ser_plot_suppress_parm.png.webp](../../../pandas/_images/ser_plot_suppress_parm.png.webp)

이 동작을 막아야 하는 그림이 둘 이상이면 `with` 문에서 `pandas.plotting.plot_params`의 `use` 메서드를 사용할 수 있습니다.

```ipython
In [144]: plt.figure();

In [145]: with pd.plotting.plot_params.use("x_compat", True):
   .....:     df["A"].plot(color="r")
   .....:     df["B"].plot(color="g")
   .....:     df["C"].plot(color="b")
   .....:
```

![../../../../pandas/_images/ser_plot_suppress_context.png.webp](../../../pandas/_images/ser_plot_suppress_context.png.webp)

### 자동 날짜 눈금 조정

`TimedeltaIndex`는 이제 matplotlib의 네이티브 눈금 위치 지정 메서드를 사용하므로, 눈금 레이블이 겹치는 그림에서는 matplotlib의 자동 날짜 눈금 조정을 호출하는 것이 유용합니다.

`autofmt_xdate` 메서드를 참고하세요.

### 서브플롯

`subplots` 키워드를 사용하면 `DataFrame`의 각 `Series`를 서로 다른 축에 그릴 수 있습니다.

```ipython
In [146]: df.plot(subplots=True, figsize=(6, 6));
```

![../../../../pandas/_images/frame_plot_subplots.png.webp](../../../pandas/_images/frame_plot_subplots.png.webp)

### 레이아웃 사용과 여러 axes 지정

서브플롯의 레이아웃은 `layout` 키워드로 지정할 수 있습니다. `(rows, columns)`를 받습니다. `layout` 키워드는 `hist`와 `boxplot`에서도 사용할 수 있습니다. 입력이 유효하지 않으면 `ValueError`가 발생합니다.

`layout`으로 지정한 행 x 열이 담을 수 있는 axes의 수는 필요한 서브플롯의 수보다 커야 합니다. 레이아웃이 필요한 것보다 많은 axes를 담을 수 있으면 빈 axes는 그려지지 않습니다. NumPy 배열의 `reshape` 메서드와 비슷하게, 한 차원에 `-1`을 사용하면 다른 차원이 주어졌을 때 필요한 행이나 열의 수를 자동으로 계산합니다.

```ipython
In [147]: df.plot(subplots=True, layout=(2, 3), figsize=(6, 6), sharex=False);
```

![../../../../pandas/_images/frame_plot_subplots_layout.png.webp](../../../pandas/_images/frame_plot_subplots_layout.png.webp)

위 예제는 다음을 사용하는 것과 똑같습니다.

```ipython
In [148]: df.plot(subplots=True, layout=(2, -1), figsize=(6, 6), sharex=False);
```

필요한 열의 수(3)는 그릴 series의 수와 주어진 행의 수(2)에서 추론됩니다.

미리 만든 여러 axes를 `ax` 키워드에 리스트 유사 객체로 전달할 수 있습니다. 이를 통해 더 복잡한 레이아웃을 만들 수 있습니다. 전달한 axes의 수는 그려지는 서브플롯의 수와 같아야 합니다.

`ax` 키워드로 여러 axes를 전달하면 `layout`, `sharex`, `sharey` 키워드는 출력에 영향을 주지 않습니다. `sharex=False`와 `sharey=False`를 명시적으로 전달해야 하며, 그렇지 않으면 경고가 표시됩니다.

```ipython
In [149]: fig, axes = plt.subplots(4, 4, figsize=(9, 9))

In [150]: plt.subplots_adjust(wspace=0.5, hspace=0.5)

In [151]: target1 = [axes[0][0], axes[1][1], axes[2][2], axes[3][3]]

In [152]: target2 = [axes[3][0], axes[2][1], axes[1][2], axes[0][3]]

In [153]: df.plot(subplots=True, ax=target1, legend=False, sharex=False, sharey=False);

In [154]: (-df).plot(subplots=True, ax=target2, legend=False, sharex=False, sharey=False);
```

![../../../../pandas/_images/frame_plot_subplots_multi_ax.png.webp](../../../pandas/_images/frame_plot_subplots_multi_ax.png.webp)

또 다른 방법은 [`Series.plot()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.plot.html#pandas.Series.plot "(pandasref에서)")에 `ax` 인수를 전달해 특정 축에 그리는 것입니다.

```ipython
In [155]: np.random.seed(123456)

In [156]: ts = pd.Series(np.random.randn(1000), index=pd.date_range("1/1/2000", periods=1000))

In [157]: ts = ts.cumsum()

In [158]: df = pd.DataFrame(np.random.randn(1000, 4), index=ts.index, columns=list("ABCD"))

In [159]: df = df.cumsum()
```

```ipython
In [160]: fig, axes = plt.subplots(nrows=2, ncols=2)

In [161]: plt.subplots_adjust(wspace=0.2, hspace=0.5)

In [162]: df["A"].plot(ax=axes[0, 0]);

In [163]: axes[0, 0].set_title("A");

In [164]: df["B"].plot(ax=axes[0, 1]);

In [165]: axes[0, 1].set_title("B");

In [166]: df["C"].plot(ax=axes[1, 0]);

In [167]: axes[1, 0].set_title("C");

In [168]: df["D"].plot(ax=axes[1, 1]);

In [169]: axes[1, 1].set_title("D");
```

![../../../../pandas/_images/series_plot_multi.png.webp](../../../pandas/_images/series_plot_multi.png.webp)

### 오차 막대가 있는 그림

오차 막대가 있는 그림은 [`DataFrame.plot()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.html#pandas.DataFrame.plot "(pandasref에서)")과 [`Series.plot()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.plot.html#pandas.Series.plot "(pandasref에서)")에서 지원됩니다.

가로 및 세로 오차 막대는 [`plot()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.html#pandas.DataFrame.plot "(pandasref에서)")의 `xerr`과 `yerr` 키워드 인수에 제공할 수 있습니다. 오차 값은 다양한 형식으로 지정할 수 있습니다.

- 열 이름이 그리는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 `columns` 어트리뷰트와 일치하거나 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")의 `name` 어트리뷰트와 일치하는 오차의 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 또는 `dict`로 지정합니다.
- 그리는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 열 중 오차 값이 담긴 열을 나타내는 `str`로 지정합니다.
- 원시 값(`list`, `tuple`, `np.ndarray`)으로 지정합니다. 그리는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")/[`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")와 길이가 같아야 합니다.

다음은 원시 데이터에서 표준 편차와 함께 그룹 평균을 쉽게 그리는 한 가지 방법의 예입니다.

```ipython
# Generate the data
In [170]: ix3 = pd.MultiIndex.from_arrays(
   .....:     [
   .....:         ["a", "a", "a", "a", "a", "b", "b", "b", "b", "b"],
   .....:         ["foo", "foo", "foo", "bar", "bar", "foo", "foo", "bar", "bar", "bar"],
   .....:     ],
   .....:     names=["letter", "word"],
   .....: )
   .....: 

In [171]: df3 = pd.DataFrame(
   .....:     {
   .....:         "data1": [9, 3, 2, 4, 3, 2, 4, 6, 3, 2],
   .....:         "data2": [9, 6, 5, 7, 5, 4, 5, 6, 5, 1],
   .....:     },
   .....:     index=ix3,
   .....: )
   .....: 

# Group by index labels and take the means and standard deviations
# for each group
In [172]: gp3 = df3.groupby(level=("letter", "word"))

In [173]: means = gp3.mean()

In [174]: errors = gp3.std()

In [175]: means
Out[175]: 
                data1     data2
letter word                    
a      bar   3.500000  6.000000
       foo   4.666667  6.666667
b      bar   3.666667  4.000000
       foo   3.000000  4.500000

In [176]: errors
Out[176]: 
                data1     data2
letter word                    
a      bar   0.707107  1.414214
       foo   3.785939  2.081666
b      bar   2.081666  2.645751
       foo   1.414214  0.707107

# Plot
In [177]: fig, ax = plt.subplots()

In [178]: means.plot.bar(yerr=errors, ax=ax, capsize=4, rot=0);
```

![../../../../pandas/_images/errorbar_example.png.webp](../../../pandas/_images/errorbar_example.png.webp)

비대칭 오차 막대도 지원되지만, 이 경우에는 원시 오차 값을 제공해야 합니다. 길이가 `N`인 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")에는 아래쪽과 위쪽(또는 왼쪽과 오른쪽) 오차를 나타내는 `2xN` 배열을 제공해야 합니다. `MxN` [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에서 비대칭 오차는 `Mx2xN` 배열이어야 합니다.

다음은 비대칭 오차 막대를 사용해 최소/최대 범위를 그리는 한 가지 방법의 예입니다.

```ipython
In [179]: mins = gp3.min()

In [180]: maxs = gp3.max()

# errors should be positive, and defined in the order of lower, upper
In [181]: errors = [[means[c] - mins[c], maxs[c] - means[c]] for c in df3.columns]

# Plot
In [182]: fig, ax = plt.subplots()

In [183]: means.plot.bar(yerr=errors, ax=ax, capsize=4, rot=0);
```

![../../../../pandas/_images/errorbar_asymmetrical_example.png.webp](../../../pandas/_images/errorbar_asymmetrical_example.png.webp)

### 테이블 그리기

[`DataFrame.plot()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.html#pandas.DataFrame.plot "(pandasref에서)")과 [`Series.plot()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.plot.html#pandas.Series.plot "(pandasref에서)")에서 `table` 키워드로 matplotlib 테이블을 함께 그릴 수 있습니다. `table` 키워드는 `bool`, [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)"), [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")를 받을 수 있습니다. 테이블을 그리는 간단한 방법은 `table=True`를 지정하는 것입니다. 데이터는 matplotlib의 기본 레이아웃에 맞게 전치됩니다.

```ipython
In [184]: np.random.seed(123456)

In [185]: fig, ax = plt.subplots(1, 1, figsize=(7, 6.5))

In [186]: df = pd.DataFrame(np.random.rand(5, 3), columns=["a", "b", "c"])

In [187]: ax.xaxis.tick_top()  # Display x-axis ticks on top.

In [188]: df.plot(table=True, ax=ax);
```

![../../../../pandas/_images/line_plot_table_true.png.webp](../../../pandas/_images/line_plot_table_true.png.webp)

또한 `table` 키워드에 다른 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")이나 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")를 전달할 수 있습니다. 데이터는 출력 메서드에 표시되는 대로 그려집니다(자동으로 전치되지 않음). 필요하면 아래 예제와 같이 직접 전치해야 합니다.

```ipython
In [189]: fig, ax = plt.subplots(1, 1, figsize=(7, 6.75))

In [190]: ax.xaxis.tick_top()  # Display x-axis ticks on top.

In [191]: df.plot(table=np.round(df.T, 2), ax=ax);
```

![../../../../pandas/_images/line_plot_table_data.png.webp](../../../pandas/_images/line_plot_table_data.png.webp)

[`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")이나 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")에서 테이블을 만들어 `matplotlib.Axes` 인스턴스에 추가하는 헬퍼 함수 `pandas.plotting.table`도 있습니다. 이 함수는 matplotlib [table](https://matplotlib.org/stable/api/_as_gen/matplotlib.axes.Axes.table.html)이 가진 키워드를 받을 수 있습니다.

```ipython
In [192]: from pandas.plotting import table

In [193]: fig, ax = plt.subplots(1, 1)

In [194]: table(ax, np.round(df.describe(), 2), loc="upper right", colWidths=[0.2, 0.2, 0.2]);

In [195]: df.plot(ax=ax, ylim=(0, 2), legend=None);
```

![../../../../pandas/_images/line_plot_table_describe.png.webp](../../../pandas/_images/line_plot_table_describe.png.webp)

**참고**: `axes.tables` 프로퍼티를 사용해 axes의 테이블 인스턴스를 얻어 추가로 꾸밀 수 있습니다. 자세한 내용은 [matplotlib table 문서](https://matplotlib.org/api/axes_api.html#matplotlib.axes.Axes.table)를 참고하세요.

### 컬러맵

많은 수의 열을 그릴 때 생길 수 있는 문제는 기본 색이 반복되어 일부 series를 구별하기 어려울 수 있다는 것입니다. 이를 해결하기 위해 `DataFrame` 플롯은 `colormap` 인수를 지원하며, 이 인수는 Matplotlib [컬러맵](https://matplotlib.org/api/cm_api.html)이나 Matplotlib에 등록된 컬러맵의 이름 문자열을 받습니다. 기본 matplotlib 컬러맵의 시각화는 [여기](https://matplotlib.org/stable/gallery/color/colormap_reference.html)에서 볼 수 있습니다.

matplotlib은 선 기반 그림에 컬러맵을 직접 지원하지 않으므로, 색은 `DataFrame`의 열 수로 결정되는 균등한 간격에 따라 선택됩니다. 배경색은 고려하지 않으므로 일부 컬러맵에서는 잘 보이지 않는 선이 만들어집니다.

cubehelix 컬러맵을 사용하려면 `colormap='cubehelix'`를 전달하면 됩니다.

```ipython
In [196]: np.random.seed(123456)

In [197]: df = pd.DataFrame(np.random.randn(1000, 10), index=ts.index)

In [198]: df = df.cumsum()

In [199]: plt.figure();

In [200]: df.plot(colormap="cubehelix");
```

![../../../../pandas/_images/cubehelix.png.webp](../../../pandas/_images/cubehelix.png.webp)

또는 컬러맵 자체를 전달할 수 있습니다.

```ipython
In [201]: from matplotlib import cm

In [202]: plt.figure();

In [203]: df.plot(colormap=cm.cubehelix);
```

![../../../../pandas/_images/cubehelix_cm.png.webp](../../../pandas/_images/cubehelix_cm.png.webp)

컬러맵은 막대 차트 같은 다른 그림 유형에도 사용할 수 있습니다.

```ipython
In [204]: np.random.seed(123456)

In [205]: dd = pd.DataFrame(np.random.randn(10, 10)).map(abs)

In [206]: dd = dd.cumsum()

In [207]: plt.figure();

In [208]: dd.plot.bar(colormap="Greens");
```

![../../../../pandas/_images/greens.png.webp](../../../pandas/_images/greens.png.webp)

평행 좌표 차트:

```ipython
In [209]: plt.figure();

In [210]: parallel_coordinates(data, "Name", colormap="gist_rainbow");
```

![../../../../pandas/_images/parallel_gist_rainbow.png.webp](../../../pandas/_images/parallel_gist_rainbow.png.webp)

앤드루스 곡선 차트:

```ipython
In [211]: plt.figure();

In [212]: andrews_curves(data, "Name", colormap="winter");
```

![../../../../pandas/_images/andrews_curve_winter.png.webp](../../../pandas/_images/andrews_curve_winter.png.webp)

## Matplotlib으로 직접 그리기

어떤 상황에서는, 예를 들어 특정 유형의 그림이나 사용자 지정이 pandas에서 (아직) 지원되지 않을 때는 matplotlib으로 그림을 직접 준비하는 것이 여전히 더 낫거나 필요할 수 있습니다. `Series`와 `DataFrame` 객체는 배열처럼 동작하므로 명시적 변환 없이 matplotlib 함수에 직접 전달할 수 있습니다.

pandas는 날짜 인덱스를 인식하는 포매터와 로케이터도 자동으로 등록하여, matplotlib에서 사용할 수 있는 사실상 모든 그림 유형으로 날짜와 시간 지원을 확장합니다. 이 서식이 pandas를 통해 그릴 때만큼 세련된 수준을 제공하지는 않지만, 많은 수의 점을 그릴 때는 더 빠를 수 있습니다.

```ipython
In [213]: np.random.seed(123456)

In [214]: price = pd.Series(
   .....:     np.random.randn(150).cumsum(),
   .....:     index=pd.date_range("2000-1-1", periods=150, freq="B"),
   .....: )
   .....: 

In [215]: ma = price.rolling(20).mean()

In [216]: mstd = price.rolling(20).std()

In [217]: plt.figure();

In [218]: plt.plot(price.index, price, "k");

In [219]: plt.plot(ma.index, ma, "b");

In [220]: plt.fill_between(mstd.index, ma - 2 * mstd, ma + 2 * mstd, color="b", alpha=0.2);
```

![../../../../pandas/_images/bollinger.png.webp](../../../pandas/_images/bollinger.png.webp)

## 플롯 백엔드

pandas는 서드파티 플롯 백엔드로 확장할 수 있습니다. 주된 발상은 사용자가 Matplotlib에 기반해 제공되는 것과 다른 플롯 백엔드를 선택할 수 있게 하는 것입니다.

`plot` 함수의 `backend` 인수로 ‘backend.module’을 전달하면 됩니다. 예를 들면 다음과 같습니다.

```python
>>> Series([1, 2, 3]).plot(backend="backend.module")
```

또는 이 옵션을 전역으로 설정할 수도 있으며, 그러면 `plot`을 호출할 때마다 키워드를 지정할 필요가 없습니다. 예를 들면 다음과 같습니다.

```python
>>> pd.set_option("plotting.backend", "backend.module")
>>> pd.Series([1, 2, 3]).plot()
```

또는

```python
>>> pd.options.plotting.backend = "backend.module"
>>> pd.Series([1, 2, 3]).plot()
```

이는 다음과 거의 같습니다.

```python
>>> import backend.module
>>> backend.module.plot(pd.Series([1, 2, 3]))
```

그러면 백엔드 모듈은 다른 시각화 도구(Bokeh, Altair, hvplot 등)를 사용해 그림을 생성할 수 있습니다. pandas용 백엔드를 구현한 일부 라이브러리는 [생태계 페이지](https://pandas.pydata.org/community/ecosystem.html#plotting-backends)에 나열되어 있습니다.

개발자 안내서는 [Plotting backends](https://pandas.pydata.org/docs/development/extending.html#extending-plotting-backends "(pandasref에서)")를 참고하세요.
