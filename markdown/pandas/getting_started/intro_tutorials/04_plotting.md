<!-- 원문: https://pandas.pydata.org/docs/getting_started/intro_tutorials/04_plotting.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas에서 플롯을 어떻게 만드나요?

![../../../../../pandas/_images/04_plot_overview.svg](../../../../pandas/_images/04_plot_overview.svg)

```ipython
In [1]: import pandas as pd

In [2]: import matplotlib.pyplot as plt
```

이 튜토리얼에서 사용하는 데이터:

- 대기질 데이터

  이 튜토리얼에서는 [OpenAQ](https://openaq.org)가 제공하고 [py-openaq](http://dhhagan.github.io/py-openaq/index.html) 패키지를 사용해 얻은 \(NO_2\) 관련 대기질 데이터를 사용합니다. `air_quality_no2.csv` 데이터셋은 각각 파리, 안트베르펜, 런던에 있는 측정소 *FR04014*, *BETR801*, *London Westminster*의 \(NO_2\) 값을 제공합니다.

  [원시 데이터로 이동](https://github.com/pandas-dev/pandas/tree/main/doc/data/air_quality_no2.csv)

  ```ipython
  In [3]: air_quality = pd.read_csv("data/air_quality_no2.csv", index_col=0, parse_dates=True)

  In [4]: air_quality.head()
  Out[4]: 
                       station_antwerp  station_paris  station_london
  datetime                                                           
  2019-05-07 02:00:00              NaN            NaN            23.0
  2019-05-07 03:00:00             50.5           25.0            19.0
  2019-05-07 04:00:00             45.0           27.7            19.0
  2019-05-07 05:00:00              NaN           50.4            16.0
  2019-05-07 06:00:00              NaN           61.9             NaN
  ```

  참고

  `read_csv` 함수에 전달한 `index_col=0`과 `parse_dates=True` 매개변수는 각각 첫 번째(0번째) 열을 결과 `DataFrame`의 인덱스로 정의하고, 그 열의 날짜를 [`Timestamp`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.html#pandas.Timestamp "(pandasref에서)") 객체로 변환합니다.

- 데이터를 눈으로 빠르게 확인하고 싶습니다.

  ```ipython
  In [5]: air_quality.plot()
  Out[5]: <Axes: xlabel='datetime'>

  In [6]: plt.show()
  ```

  ![../../../../../pandas/_images/04_airqual_quick.png.webp](../../../../pandas/_images/04_airqual_quick.png.webp)

  `DataFrame`에서는 pandas가 기본적으로 숫자 데이터가 있는 각 열마다 선 그래프 하나를 만듭니다.

- 데이터 테이블에서 파리의 데이터가 있는 열만 그리고 싶습니다.

  ```ipython
  In [7]: air_quality["station_paris"].plot()
  Out[7]: <Axes: xlabel='datetime'>

  In [8]: plt.show()
  ```

  ![../../../../../pandas/_images/04_airqual_paris.png.webp](../../../../pandas/_images/04_airqual_paris.png.webp)

  특정 열을 그리려면 [데이터 부분 선택 튜토리얼](03_subset_data.md#min-tut-03-subset)의 선택 방법을 [`plot()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.html#pandas.DataFrame.plot "(pandasref에서)") 메서드와 함께 사용합니다. 따라서 [`plot()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.html#pandas.DataFrame.plot "(pandasref에서)") 메서드는 `Series`와 `DataFrame` 모두에서 동작합니다.

- 런던과 파리에서 측정한 \(NO_2\) 값을 눈으로 비교하고 싶습니다.

  ```ipython
  In [9]: air_quality.plot.scatter(x="station_london", y="station_paris", alpha=0.5)
  Out[9]: <Axes: xlabel='station_london', ylabel='station_paris'>

  In [10]: plt.show()
  ```

  ![../../../../../pandas/_images/04_airqual_scatter.png.webp](../../../../pandas/_images/04_airqual_scatter.png.webp)

`plot` 함수를 사용할 때 기본인 `line` 플롯 외에도 데이터를 그리는 여러 방법이 있습니다. 표준 Python을 사용해 사용할 수 있는 플롯 메서드를 훑어봅시다.

```ipython
In [11]: [
   ....:     method_name
   ....:     for method_name in dir(air_quality.plot)
   ....:     if not method_name.startswith("_")
   ....: ]
   ....: 
Out[11]: 
['area',
 'bar',
 'barh',
 'box',
 'density',
 'hexbin',
 'hist',
 'kde',
 'line',
 'pie',
 'scatter']
```

참고

IPython이나 Jupyter Notebook 같은 많은 개발 환경에서는 TAB 버튼을 사용해 사용할 수 있는 메서드를 훑어볼 수 있습니다. 예를 들어 `air_quality.plot.` + TAB을 누르세요.

그중 하나가 [상자 그림](https://en.wikipedia.org/wiki/Box_plot)을 뜻하는 [`DataFrame.plot.box()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.box.html#pandas.DataFrame.plot.box "(pandasref에서)")입니다. `box` 메서드는 대기질 예제 데이터에 적용할 수 있습니다.

```ipython
In [12]: air_quality.plot.box()
Out[12]: <Axes: >

In [13]: plt.show()
```

![../../../../../pandas/_images/04_airqual_boxplot.png.webp](../../../../pandas/_images/04_airqual_boxplot.png.webp)

사용자 안내서로 이동

기본 선 그래프 외의 플롯에 관한 소개는 사용자 안내서의 [지원되는 플롯 스타일](../../user_guide/visualization.md#visualization-other) 절을 참고하세요.

- 각 열을 별도의 서브플롯에 그리고 싶습니다.

  ```ipython
  In [14]: axs = air_quality.plot.area(figsize=(12, 4), subplots=True)

  In [15]: plt.show()
  ```

  ![../../../../../pandas/_images/04_airqual_area_subplot.png.webp](../../../../pandas/_images/04_airqual_area_subplot.png.webp)

  각 데이터 열의 별도 서브플롯은 `plot` 함수의 `subplots` 인수가 지원합니다. pandas의 각 플롯 함수에 내장된 옵션은 살펴볼 만한 가치가 있습니다.

사용자 안내서로 이동

더 많은 서식 옵션은 사용자 안내서의 [플롯 서식 지정](../../user_guide/visualization.md#visualization-formatting) 절에서 설명합니다.

- 결과 플롯을 더 세부적으로 꾸미거나 확장하거나 저장하고 싶습니다.

  ```ipython
  In [16]: fig, axs = plt.subplots(figsize=(12, 4))

  In [17]: air_quality.plot.area(ax=axs)
  Out[17]: <Axes: xlabel='datetime'>

  In [18]: axs.set_ylabel("NO$_2$ concentration")
  Out[18]: Text(0, 0.5, 'NO$_2$ concentration')

  In [19]: fig.savefig("no2_concentrations.png")

  In [20]: plt.show()
  ```

  ![../../../../../pandas/_images/04_airqual_customized.png.webp](../../../../pandas/_images/04_airqual_customized.png.webp)

pandas가 만드는 각 플롯 객체는 [Matplotlib](https://matplotlib.org/) 객체입니다. Matplotlib은 플롯을 꾸미는 옵션을 풍부하게 제공하므로, pandas와 Matplotlib의 연결을 명시적으로 만들면 플롯에 Matplotlib의 모든 기능을 활용할 수 있습니다. 앞의 예제에 이 전략을 적용하면 다음과 같습니다.

```python
fig, axs = plt.subplots(figsize=(12, 4))        # Create an empty Matplotlib Figure and Axes
air_quality.plot.area(ax=axs)                   # Use pandas to put the area plot on the prepared Figure/Axes
axs.set_ylabel("NO$_2$ concentration")          # Do any Matplotlib customization you like
fig.savefig("no2_concentrations.png")           # Save the Figure/Axes using the existing Matplotlib method.
plt.show()                                      # Display the plot
```

#### 기억하기

- `.plot.*` 메서드는 Series와 DataFrame 모두에 적용할 수 있습니다.
- 기본적으로 각 열은 서로 다른 요소(선, 상자 그림 등)로 그려집니다.
- pandas가 만든 모든 플롯은 Matplotlib 객체입니다.

사용자 안내서로 이동

pandas의 플롯 기능에 관한 전체 개요는 [시각화 페이지](../../user_guide/visualization.md#visualization)에 있습니다.
