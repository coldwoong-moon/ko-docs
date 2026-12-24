<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.plot

**DataFrame.plot()**
  Series나 DataFrame의 플롯을 만듭니다.

  `plotting.backend` 옵션에 지정된 백엔드를 사용합니다. 기본적으로 matplotlib을 사용합니다.

  **매개변수:**
    **data : Series 또는 DataFrame**
      메서드를 호출하는 객체입니다.

  어트리뷰트

  |  |  |
  | --- | --- |
  | **x** | (label or position, default None) data가 DataFrame인 경우에만 사용합니다. |
  | **y** | (label, position or list of label, positions, default None) 한 열을 다른 열에 대해 플로팅할 수 있게 합니다. data가 DataFrame인 경우에만 사용합니다. |
  | **kind** | (str) 만들 플롯의 종류입니다. - ‘line’ : 선 플롯(기본값) - ‘bar’ : 세로 막대 플롯 - ‘barh’ : 가로 막대 플롯 - ‘hist’ : 히스토그램 - ‘box’ : 상자 그림 - ‘kde’ : 커널 밀도 추정 플롯 - ‘density’ : ‘kde’와 같음 - ‘area’ : 영역 플롯 - ‘pie’ : 원형 플롯 - ‘scatter’ : 산점도(DataFrame만) - ‘hexbin’ : 육각형 구간 플롯(DataFrame만) |
  | **by** | (str or sequence of str, optional) 그룹화 기준으로 사용할 DataFrame의 열 레이블입니다. `kind="hist"` 또는 `kind="box"`일 때만 사용하며 다른 종류에서는 무시합니다. [`DataFrame.plot.hist()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.hist.html)와 [`DataFrame.plot.box()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.box.html)를 참고하세요. |
  | **ax** | (matplotlib axes object, default None) 플롯을 그릴 axes입니다. None이면 `Series.plot`은 그림이 이미 있을 때 현재 axes(`matplotlib.pyplot.gca()`)에 그리지만, `DataFrame.plot`은 항상 새 그림을 만듭니다. |
  | **subplots** | (bool or sequence of iterables, default False) 열을 서브플롯으로 묶을지 여부입니다. - `False` : 서브플롯을 사용하지 않습니다 - `True` : 각 열마다 별도의 서브플롯을 만듭니다. - 열 레이블의 이터러블로 이루어진 시퀀스: 각 열 그룹마다 서브플롯을 만듭니다. 예를 들어 [(‘a’, ‘c’), (‘b’, ‘d’)]는 서브플롯 2개를 만듭니다. 하나는 열 ‘a’와 ‘c’, 다른 하나는 열 ‘b’와 ‘d’를 담습니다. 지정하지 않은 나머지 열은 추가 서브플롯(열마다 하나)에 그려집니다. |
  | **sharex** | (bool, default True if ax is None else False) `subplots=True`인 경우 x축을 공유하고 일부 x축 레이블을 보이지 않게 설정합니다. 기본값은 ax가 None이면 True이고, ax를 전달하면 False입니다. ax와 `sharex=True`를 모두 전달하면 그림에 있는 모든 축의 모든 x축 레이블이 변경된다는 점에 주의하세요. |
  | **sharey** | (bool, default False) `subplots=True`인 경우 y축을 공유하고 일부 y축 레이블을 보이지 않게 설정합니다. |
  | **layout** | (tuple, optional) 서브플롯 배치의 (행 수, 열 수)입니다. |
  | **figsize** | (a tuple (width, height) in inches) 그림 객체의 크기입니다. |
  | **use_index** | (bool, default True) 인덱스를 x축 눈금으로 사용합니다. |
  | **title** | (str or list) 플롯에 사용할 제목입니다. 문자열을 전달하면 그림 위쪽에 그 문자열을 출력합니다. 리스트를 전달하고 subplots가 True이면 리스트의 각 항목을 대응하는 서브플롯 위에 출력합니다. |
  | **grid** | (bool, default None (matlab style default)) 축 격자선입니다. |
  | **legend** | (bool or {‘reverse’}) 축 서브플롯에 범례를 배치합니다. |
  | **style** | (list or dict) 열별 matplotlib 선 스타일입니다. |
  | **logx** | (bool or ‘sym’, default False) x축에 로그 스케일 또는 symlog 스케일을 사용합니다. |
  | **logy** | (bool or ‘sym’ default False) y축에 로그 스케일 또는 symlog 스케일을 사용합니다. |
  | **loglog** | (bool or ‘sym’, default False) x축과 y축 모두에 로그 스케일 또는 symlog 스케일을 사용합니다. |
  | **xticks** | (sequence) x축 눈금에 사용할 값입니다. |
  | **yticks** | (sequence) y축 눈금에 사용할 값입니다. |
  | **xlim** | (2-tuple/list) 현재 axes의 x축 범위를 설정합니다. |
  | **ylim** | (2-tuple/list) 현재 axes의 y축 범위를 설정합니다. |
  | **xlabel** | (label, optional) x축의 xlabel에 사용할 이름입니다. 기본값은 인덱스 이름을 xlabel로 사용하며, 평면 플롯에서는 x열 이름을 사용합니다. 버전 2.0.0에서 변경: 이제 히스토그램에도 적용됩니다. |
  | **ylabel** | (label, optional) y축의 ylabel에 사용할 이름입니다. 기본값은 ylabel을 표시하지 않으며, 평면 플롯에서는 y열 이름을 사용합니다. 버전 2.0.0에서 변경: 이제 히스토그램에도 적용됩니다. |
  | **rot** | (float, default None) 눈금의 회전 각도입니다(세로 플롯에서는 x축 눈금, 가로 플롯에서는 y축 눈금). |
  | **fontsize** | (float, default None) x축 눈금과 y축 눈금의 글꼴 크기입니다. |
  | **colormap** | (str or matplotlib colormap object, default None) 색을 선택할 컬러맵입니다. 문자열이면 matplotlib에서 그 이름의 컬러맵을 불러옵니다. |
  | **color** | (str, array-like, or dict, optional) 기본 `matplotlib` 백엔드를 사용할 때 플롯 요소의 색입니다. `kind` 값 `"line"`, `"bar"`, `"barh"`, `"hist"`, `"kde"`, `"density"`, `"area"`, `"box"`, `"scatter"`에서 지원됩니다. 상자 그림과 산점도를 제외하면 dict는 DataFrame 열 이름을 색에 매핑합니다. 상자 그림에서는 dict가 `"boxes"`, `"whiskers"`, `"medians"`, `"caps"`를 색에 매핑합니다. 산점도에서는 배열형 객체가 각 점의 색을 지정합니다. |
  | **colorbar** | (bool, optional) True이면 컬러바를 그립니다(‘scatter’와 ‘hexbin’ 플롯에만 해당). |
  | **position** | (float) 막대 플롯 배치의 상대적 정렬을 지정합니다. 0(왼쪽/아래쪽 끝)부터 1(오른쪽/위쪽 끝)까지입니다. 기본값은 0.5(가운데)입니다. |
  | **table** | (bool, Series or DataFrame, default False) True이면 DataFrame의 데이터를 사용해 표를 그리며, 데이터는 matplotlib의 기본 배치에 맞게 전치됩니다. Series나 DataFrame을 전달하면 전달된 데이터를 사용해 표를 그립니다. |
  | **yerr** | (DataFrame, Series, array-like, dict and str) 자세한 내용은 [오차 막대가 있는 플로팅](../../user_guide/visualization.md#visualization-errorbars)을 참고하세요. |
  | **xerr** | (DataFrame, Series, array-like, dict and str) yerr와 동등합니다. |
  | **stacked** | (bool, default False in line and bar plots, and True in area plot) True이면 누적 플롯을 만듭니다. |
  | **secondary_y** | (bool or sequence, default False) 보조 y축에 플롯을 그릴지 여부입니다. 리스트/튜플이면 보조 y축에 그릴 열을 나타냅니다. |
  | **mark_right** | (bool, default True) secondary_y 축을 사용할 때 범례의 열 레이블에 “(right)”를 자동으로 표시합니다. |
  | **include_bool** | (bool, default is False) True이면 불리언 값을 플로팅할 수 있습니다. |
  | **backend** | (str, default None) `plotting.backend` 옵션에 지정된 백엔드 대신 사용할 백엔드입니다. 예를 들면 ‘matplotlib’입니다. 또는 전체 세션의 `plotting.backend`를 지정하려면 `pd.options.plotting.backend`를 설정하세요. |
  | ****kwargs** | matplotlib 플로팅 메서드에 전달할 옵션입니다. |

  **반환값:**
    **`matplotlib.axes.Axes` 또는 그 numpy.ndarray**
      백엔드가 기본 matplotlib이 아니면 반환 값은 해당 백엔드가 반환하는 객체입니다.

  더 보기

  **`matplotlib.pyplot.plot`**
    y 대 x를 선 및/또는 마커로 그립니다.

  **[`DataFrame.hist`](pandas.DataFrame.hist.md#pandas.DataFrame.hist "pandas.DataFrame.hist")**
    히스토그램을 만듭니다.

  **[`DataFrame.boxplot`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.boxplot.html)**
    상자 그림을 만듭니다.

  **[`DataFrame.plot.scatter`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.scatter.html)**
    마커의 점 크기와 색을 다르게 할 수 있는 산점도를 그립니다.

  **[`DataFrame.plot.hexbin`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.hexbin.html)**
    두 변수의 육각형 구간 플롯을 만듭니다.

  **[`DataFrame.plot.kde`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.kde.html)**
    가우스 커널을 사용해 커널 밀도 추정 플롯을 만듭니다.

  **[`DataFrame.plot.area`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.area.html)**
    누적 영역 그래프를 그립니다.

  **[`DataFrame.plot.bar`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.bar.html)**
    막대 플롯을 만듭니다.

  **[`DataFrame.plot.barh`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.barh.html)**
    수평 막대그래프를 그립니다.

  비고

  - 이 주제에 대한 자세한 내용은 matplotlib 온라인 문서를 참고하세요
  - kind = ‘bar’ 또는 ‘barh’이면 position 키워드로 막대 플롯 배치의 상대적 정렬을 지정할 수 있습니다. 0(왼쪽/아래쪽 끝)부터 1(오른쪽/위쪽 끝)까지입니다. 기본값은 0.5(가운데)입니다

  예제

  Series의 경우:

  ```python
  >>> ser = pd.Series([1, 2, 3, 3])
  >>> plot = ser.plot(kind="hist", title="My plot")
  ```

  ![../../../../../pandas/_images/pandas-DataFrame-plot-1.png.webp](../../../../pandas/_images/pandas-DataFrame-plot-1.png.webp)

  DataFrame의 경우:

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "length": [1.5, 0.5, 1.2, 0.9, 3],
  ...         "width": [0.7, 0.2, 0.15, 0.2, 1.1],
  ...     },
  ...     index=["pig", "rabbit", "duck", "chicken", "horse"],
  ... )
  >>> plot = df.plot(title="DataFrame Plot")
  ```

  ![../../../../../pandas/_images/pandas-DataFrame-plot-2.png.webp](../../../../pandas/_images/pandas-DataFrame-plot-2.png.webp)

  SeriesGroupBy의 경우:

  ```python
  >>> lst = [-1, -2, -3, 1, 2, 3]
  >>> ser = pd.Series([1, 2, 2, 4, 6, 6], index=lst)
  >>> plot = ser.groupby(lambda x: x > 0).plot(title="SeriesGroupBy Plot")
  ```

  ![../../../../../pandas/_images/pandas-DataFrame-plot-3.png.webp](../../../../pandas/_images/pandas-DataFrame-plot-3.png.webp)

  DataFrameGroupBy의 경우:

  ```python
  >>> df = pd.DataFrame({"col1": [1, 2, 3, 4], "col2": ["A", "B", "A", "B"]})
  >>> plot = df.groupby("col2").plot(kind="bar", title="DataFrameGroupBy Plot")
  ```

  ![../../../../../pandas/_images/pandas-DataFrame-plot-4_00.png](../../../../pandas/_images/pandas-DataFrame-plot-4_00.png)

  ![../../../../../pandas/_images/pandas-DataFrame-plot-4_01.png.webp](../../../../pandas/_images/pandas-DataFrame-plot-4_01.png.webp)
