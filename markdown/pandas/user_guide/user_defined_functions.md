<!-- 원문: https://pandas.pydata.org/docs/user_guide/user_defined_functions.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 사용자 정의 함수(UDF)

pandas에서 사용자 정의 함수(UDF)는 사용자가 데이터에 사용자 지정 계산을 적용할 수 있게 하여 라이브러리의 기능을 확장하는 방법을 제공합니다. pandas에는 데이터 조작을 위한 내장 함수가 있지만, UDF는 내장 메서드로 충분하지 않을 때 유연성을 제공합니다. 이 함수들은 요소별, 행별, 열별, 그룹별 등 서로 다른 수준에서 적용할 수 있으며, 사용하는 메서드에 따라 다르게 동작합니다.

다음은 Series에 적용한 UDF를 보여 주는 간단한 예제입니다.

```ipython
In [1]: s = pd.Series([1, 2, 3])

# Simple UDF that adds 1 to a value
In [2]: def add_one(x):
   ...:     return x + 1
   ...: 

# Apply the function element-wise using .map
In [3]: s.map(add_one)
Out[3]: 
0    2
1    3
2    4
dtype: int64
```

## 사용자 정의 함수를 사용하지 않아야 하는 이유

UDF는 유연성을 제공하지만 주로 성능 및 동작과 관련된 상당한 단점이 있습니다. UDF를 사용할 때 pandas는 결과에 대해 추론을 수행해야 하며, 그 추론은 잘못될 수 있습니다. 나아가 벡터화된 연산과 달리 UDF는 pandas가 계산을 최적화할 수 없어 더 느리며, 비효율적인 처리로 이어집니다.

참고

일반적으로 대부분의 작업은 pandas의 내장 메서드나 벡터화된 연산으로 수행할 수 있으며 그렇게 해야 합니다.

단점에도 불구하고 UDF는 다음과 같은 경우에 도움이 될 수 있습니다.

- **사용자 지정 계산이 필요한 경우**: pandas의 내장 메서드가 처리할 수 없는 복잡한 논리나 도메인에 특화된 계산을 구현합니다.
- **pandas의 기능 확장**: pandas에서 사용할 수 없는 외부 라이브러리나 특수한 알고리즘을 적용합니다.
- **복잡한 그룹 연산 처리**: 표준 메서드가 지원하지 않는 연산을 그룹화된 데이터에 수행합니다.

예를 들면 다음과 같습니다.

```python
from sklearn.linear_model import LinearRegression

# Sample data
df = pd.DataFrame({
    'group': ['A', 'A', 'A', 'B', 'B', 'B'],
    'x': [1, 2, 3, 1, 2, 3],
    'y': [2, 4, 6, 1, 2, 1.5]
})

# Function to fit a model to each group
def fit_model(group):
    model = LinearRegression()
    model.fit(group[['x']], group['y'])
    group['y_pred'] = model.predict(group[['x']])
    return group

result = df.groupby('group').apply(fit_model)
```

## 사용자 정의 함수를 지원하는 메서드

사용자 정의 함수는 여러 pandas 메서드에 걸쳐 적용할 수 있습니다.

| 메서드 | 함수 입력 | 함수 출력 | 설명 |
| --- | --- | --- | --- |
| [Series.map()과 DataFrame.map()](#udf-map) | 스칼라 | 스칼라 | 각 요소에 함수를 적용합니다 |
| [Series.apply()와 DataFrame.apply()](#udf-apply) (axis=0) | 열(Series) | 열(Series) | 각 열에 함수를 적용합니다 |
| [Series.apply()와 DataFrame.apply()](#udf-apply) (axis=1) | 행(Series) | 행(Series) | 각 행에 함수를 적용합니다 |
| [Series.pipe()와 DataFrame.pipe()](#udf-pipe) | Series 또는 DataFrame | Series 또는 DataFrame | Series나 DataFrame에 적용할 함수를 연쇄합니다 |
| [Series.filter()와 DataFrame.filter()](#udf-filter) | Series 또는 DataFrame | 불리언 마스크 | 함수가 객체와 함께 호출되어 불리언 마스크를 반환합니다. 마스크가 `False`인 행은 결과에서 제거됩니다 |
| [Series.agg()와 DataFrame.agg()](#udf-agg) | Series 또는 DataFrame | 스칼라 또는 Series | 값을 집계하고 요약합니다(예: 합계나 사용자 지정 축소 함수) |
| [Series.transform()과 DataFrame.transform()](#udf-transform) (axis=0) | 열(Series) | 열(Series) | (axis=0)인 `apply()`와 같지만, 함수가 데이터의 형상을 바꾸면 예외를 발생시킵니다 |
| [Series.transform()과 DataFrame.transform()](#udf-transform) (axis=1) | 행(Series) | 행(Series) | (axis=1)인 `apply()`와 같지만, 함수가 데이터의 형상을 바꾸면 예외를 발생시킵니다 |

pandas에서 UDF를 적용할 때는 특정 작업에 맞는 적절한 메서드를 선택하는 것이 필수적입니다. 각 메서드에는 장점이 있으며 서로 다른 용도로 설계되었습니다. 각 메서드의 목적과 동작을 이해하면 정보에 근거한 결정을 내릴 수 있어, 더 효율적이고 유지 관리하기 쉬운 코드를 작성할 수 있습니다.

참고

이 메서드 중 일부는 groupby, resample, 여러 윈도우 객체에도 적용할 수 있습니다. 자세한 내용은 [Group by: 분할-적용-결합](groupby.md#groupby), [resample()](timeseries.md#timeseries), [rolling()](window.md#window), [expanding()](window.md#window), [ewm()](window.md#window)을 참고하세요.

### [`Series.map()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.map.html#pandas.Series.map "(pandasref에서)")과 [`DataFrame.map()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.map.html#pandas.DataFrame.map "(pandasref에서)")

`map()` 메서드는 특별히 요소별 UDF를 적용하는 데 사용합니다. 이는 `Series`나 `DataFrame`의 각 요소에 대해 함수가 호출되며, 개별 값이나 셀이 함수 인수가 된다는 뜻입니다.

```ipython
In [4]: temperature_celsius = pd.DataFrame({
   ...:     "NYC": [14, 21, 23],
   ...:     "Los Angeles": [22, 28, 31],
   ...: })
   ...: 

In [5]: def to_fahrenheit(value):
   ...:     return value * (9 / 5) + 32
   ...: 

In [6]: temperature_celsius.map(to_fahrenheit)
Out[6]: 
    NYC  Los Angeles
0  57.2         71.6
1  69.8         82.4
2  73.4         87.8
```

이 예제에서 `to_fahrenheit` 함수는 `DataFrame`의 각 값마다 한 번씩 6번 호출됩니다. 그리고 각 호출의 결과는 결과 `DataFrame`의 대응하는 셀에 반환됩니다.

일반적으로 `map`은 벡터화를 활용하지 않으므로 느립니다. 대신 각 값마다 Python 함수 호출이 필요하며, 중간 크기나 큰 데이터를 다룰 때는 속도가 상당히 느려집니다.

사용 시기: DataFrame이나 Series에 요소별 UDF를 적용하려면 `map()`을 사용하세요.

### [`Series.apply()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.apply.html#pandas.Series.apply "(pandasref에서)")와 [`DataFrame.apply()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.apply.html#pandas.DataFrame.apply "(pandasref에서)")

`apply()` 메서드를 사용하면 열이나 행 전체에 UDF를 적용할 수 있습니다. 이는 함수가 각 개별 값이 아니라 각 열(또는 행)에 대해 호출된다는 점에서 `map()`과 다릅니다.

```ipython
In [7]: temperature_celsius = pd.DataFrame({
   ...:     "NYC": [14, 21, 23],
   ...:     "Los Angeles": [22, 28, 31],
   ...: })
   ...: 

In [8]: def to_fahrenheit(column):
   ...:     return column * (9 / 5) + 32
   ...: 

In [9]: temperature_celsius.apply(to_fahrenheit)
Out[9]: 
    NYC  Los Angeles
0  57.2         71.6
1  69.8         82.4
2  73.4         87.8
```

예제에서 `to_fahrenheit`는 `map()`에서 6번 호출된 것과 달리 두 번만 호출됩니다. 각 열에 대한 연산이 벡터화되고, Python에서 데이터를 순회하고 Python 함수를 호출하는 오버헤드가 상당히 줄어들므로 `map()`을 사용하는 것보다 빠릅니다.

경우에 따라 함수가 결과를 계산하는 데 모든 데이터가 필요할 수 있습니다. `map()`에서는 함수가 한 번에 하나의 요소에만 접근할 수 있으므로 `apply()`가 필요합니다.

```ipython
In [10]: temperature = pd.DataFrame({
   ....:     "NYC": [14, 21, 23],
   ....:     "Los Angeles": [22, 28, 31],
   ....: })
   ....: 

In [11]: def normalize(column):
   ....:     return column / column.mean()
   ....: 

In [12]: temperature.apply(normalize)
Out[12]: 
        NYC  Los Angeles
0  0.724138     0.814815
1  1.086207     1.037037
2  1.189655     1.148148
```

예제에서 `normalize` 함수는 각 요소를 열 전체의 평균으로 나누기 위해 평균을 계산해야 합니다. 따라서 각 요소에 대해 함수를 호출할 수 없으며, 함수가 열 전체를 받아야 합니다.

`apply()`는 `axis=1`을 지정해 행별로 함수를 실행할 수도 있습니다.

```ipython
In [13]: temperature = pd.DataFrame({
   ....:     "NYC": [14, 21, 23],
   ....:     "Los Angeles": [22, 28, 31],
   ....: })
   ....: 

In [14]: def hotter(row):
   ....:     return row["Los Angeles"] - row["NYC"]
   ....: 

In [15]: temperature.apply(hotter, axis=1)
Out[15]: 
0    8
1    7
2    8
dtype: int64
```

예제에서 `hotter` 함수는 각 행마다 한 번씩 3번 호출됩니다. 그리고 각 호출은 행 전체를 인수로 받으므로, 행의 값이 둘 이상 필요한 계산을 할 수 있습니다.

`apply`는 [`SeriesGroupBy.apply()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.apply.html#pandas.api.typing.SeriesGroupBy.apply "(pandasref에서)"), [`DataFrameGroupBy.apply()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.apply.html#pandas.api.typing.DataFrameGroupBy.apply "(pandasref에서)"), [`Rolling.apply()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Rolling.apply.html#pandas.api.typing.Rolling.apply "(pandasref에서)"), [`Expanding.apply()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Expanding.apply.html#pandas.api.typing.Expanding.apply "(pandasref에서)"), [`Resampler.apply()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Resampler.apply.html#pandas.api.typing.Resampler.apply "(pandasref에서)")에서도 사용할 수 있습니다. groupby 연산의 `apply`에 관한 자세한 내용은 [유연한 apply](groupby.md#groupby-apply)에서 읽을 수 있습니다.

사용 시기: `apply()`는 다른 벡터화된 메서드나 UDF 메서드를 사용할 수 없을 때 적합하지만, 가능한 한 벡터화된 연산으로 성능을 최적화하는 것을 고려하세요.

### [`Series.pipe()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.pipe.html#pandas.Series.pipe "(pandasref에서)")와 [`DataFrame.pipe()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.pipe.html#pandas.DataFrame.pipe "(pandasref에서)")

`pipe` 메서드는 `map`및 `apply`와 비슷하지만, 함수가 메서드를 호출한 `Series`나 `DataFrame` 전체를 받습니다.

```ipython
In [16]: temperature = pd.DataFrame({
   ....:     "NYC": [14, 21, 23],
   ....:     "Los Angeles": [22, 28, 31],
   ....: })
   ....: 

In [17]: def normalize(df):
   ....:     return df / df.mean().mean()
   ....: 

In [18]: temperature.pipe(normalize)
Out[18]: 
        NYC  Los Angeles
0  0.604317     0.949640
1  0.906475     1.208633
2  0.992806     1.338129
```

이는 `DataFrame`을 매개변수로 하여 `normalize` 함수를 호출하는 것과 같습니다.

```ipython
In [19]: normalize(temperature)
Out[19]: 
        NYC  Los Angeles
0  0.604317     0.949640
1  0.906475     1.208633
2  0.992806     1.338129
```

`pipe`를 사용하는 주된 장점은 가독성입니다. 여러 함수를 호출할 때 메서드 연쇄와 더 명확한 코드를 가능하게 합니다.

```ipython
In [20]: temperature_celsius = pd.DataFrame({
   ....:     "NYC": [14, 21, 23],
   ....:     "Los Angeles": [22, 28, 31],
   ....: })
   ....: 

In [21]: def multiply_by_9(value):
   ....:     return value * 9
   ....: 

In [22]: def divide_by_5(value):
   ....:     return value / 5
   ....: 

In [23]: def add_32(value):
   ....:     return value + 32
   ....: 

# Without `pipe`:
In [24]: fahrenheit = add_32(divide_by_5(multiply_by_9(temperature_celsius)))

# With `pipe`:
In [25]: fahrenheit = (temperature_celsius.pipe(multiply_by_9)
   ....:                                  .pipe(divide_by_5)
   ....:                                  .pipe(add_32))
   ....:
```

`pipe`는 [`SeriesGroupBy.pipe()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.pipe.html#pandas.api.typing.SeriesGroupBy.pipe "(pandasref에서)"), [`DataFrameGroupBy.pipe()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.pipe.html#pandas.api.typing.DataFrameGroupBy.pipe "(pandasref에서)"), [`Resampler.pipe()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Resampler.pipe.html#pandas.api.typing.Resampler.pipe "(pandasref에서)")에서도 사용할 수 있습니다. groupby 연산의 `pipe`에 관한 자세한 내용은 [함수 호출 파이프하기](groupby.md#groupby-pipe)에서 읽을 수 있습니다.

사용 시기: 연산의 파이프라인을 만들어야 하고 코드를 읽기 쉽고 유지 관리하기 쉽게 유지하려면 `pipe()`를 사용하세요.

### [`Series.filter()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.filter.html#pandas.Series.filter "(pandasref에서)")와 [`DataFrame.filter()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.filter.html#pandas.DataFrame.filter "(pandasref에서)")

`filter` 메서드는 특정 기준과 일치하는 행의 부분 집합을 선택하는 데 사용합니다. [`Series.filter()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.filter.html#pandas.Series.filter "(pandasref에서)")와 [`DataFrame.filter()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.filter.html#pandas.DataFrame.filter "(pandasref에서)")는 객체를 전달받아 불리언 마스크를 반환하는 콜러블을 받으며, 마스크가 True인 행이 유지됩니다. 이는 중간 객체에 이름이 없는 메서드 연쇄에서 편리합니다.

```ipython
In [26]: df = pd.DataFrame({"a": [1, 2, 3], "b": [4, 5, 6]})

In [27]: df.assign(c=df["a"] + df["b"]).filter(lambda df: df["c"] > 5)
Out[27]: 
   a  b  c
1  2  5  7
2  3  6  9
```

불리언 마스크를 사용한 필터링에 관한 자세한 내용은 [DataFrame.filter로 필터링하기](indexing.md#indexing-boolean-filter)에서 읽을 수 있습니다. [`SeriesGroupBy.filter()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.filter.html#pandas.api.typing.SeriesGroupBy.filter "(pandasref에서)")와 [`DataFrameGroupBy.filter()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.filter.html#pandas.api.typing.DataFrameGroupBy.filter "(pandasref에서)")는 대신 그룹마다 함수를 한 번 호출합니다. groupby 연산의 `filter`에 관한 자세한 내용은 [필터링](groupby.md#groupby-filter)에서 읽을 수 있습니다.

### [`Series.agg()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.agg.html#pandas.Series.agg "(pandasref에서)")와 [`DataFrame.agg()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.agg.html#pandas.DataFrame.agg "(pandasref에서)")

`agg` 메서드는 데이터 점의 집합을 하나로 집계하는 데 사용합니다. `min`, `max`, `mean`, `sum` 등 가장 일반적인 집계 함수는 이미 pandas에 구현되어 있습니다. `agg`를 사용하면 다른 사용자 지정 집계 함수를 구현할 수 있습니다.

```ipython
In [28]: temperature = pd.DataFrame({
   ....:     "NYC": [14, 21, 23],
   ....:     "Los Angeles": [22, 28, 31],
   ....: })
   ....: 

In [29]: def highest_jump(column):
   ....:     return column.pct_change().max()
   ....: 

In [30]: temperature.agg(highest_jump)
Out[30]: 
NYC            0.500000
Los Angeles    0.272727
dtype: float64
```

사용 시기: 연산이 각 입력에 대해 스칼라 값을 반환하는 사용자 지정 집계를 수행하려면 `agg()`를 사용하세요.

### [`Series.transform()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.transform.html#pandas.Series.transform "(pandasref에서)")과 [`DataFrame.transform()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.transform.html#pandas.DataFrame.transform "(pandasref에서)")

`transform` 메서드는 집계와 비슷하지만, 결과가 원래 데이터로 브로드캐스팅된다는 차이가 있습니다.

```ipython
In [31]: temperature = pd.DataFrame({
   ....:     "NYC": [14, 21, 23],
   ....:     "Los Angeles": [22, 28, 31]},
   ....:     index=pd.date_range("2000-01-01", "2000-01-03"))
   ....: 

In [32]: def warm_up_all_days(column):
   ....:     return pd.Series(column.max(), index=column.index)
   ....: 

In [33]: temperature.transform(warm_up_all_days)
Out[33]: 
            NYC  Los Angeles
2000-01-01   23           31
2000-01-02   23           31
2000-01-03   23           31
```

예제에서 `warm_up_all_days` 함수는 집계처럼 `max`를 계산하지만, 최댓값만 반환하는 대신 각 날의 값이 그 도시의 최고 기온으로 대체된, 원래와 같은 형상의 `DataFrame`을 반환합니다.

`transform`은 더 일반적으로 쓰이는 [`SeriesGroupBy.transform()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.transform.html#pandas.api.typing.SeriesGroupBy.transform "(pandasref에서)"), [`DataFrameGroupBy.transform()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.transform.html#pandas.api.typing.DataFrameGroupBy.transform "(pandasref에서)"), [`Resampler.transform()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Resampler.transform.html#pandas.api.typing.Resampler.transform "(pandasref에서)")에서도 사용할 수 있습니다. groupby 연산의 `transform`에 관한 자세한 내용은 [변환](groupby.md#groupby-transform)에서 읽을 수 있습니다.

사용 시기: DataFrame의 원래 구조로 반환될 집계를 수행해야 할 때 사용하세요.

## 성능

UDF는 유연성을 제공하지만, 특히 순수 Python으로 작성하면 성능 문제를 일으킬 수 있으므로 일반적으로 권장하지 않습니다. 효율성을 높이려면 일반적인 연산에 UDF 대신 내장 `NumPy`나 `pandas` 함수를 사용하는 것을 고려하세요.

참고

성능이 매우 중요하다면 UDF를 사용하기 전에 **벡터화된 연산**을 살펴보세요.

### 벡터화된 연산

다음은 UDF를 사용하는 것과 벡터화된 연산을 사용하는 것을 비교한 것입니다.

```python
# User-defined function
def calc_ratio(row):
    return 100 * (row["one"] / row["two"])

df["new_col"] = df.apply(calc_ratio, axis=1)

# Vectorized Operation
df["new_col2"] = 100 * (df["one"] / df["two"])
```

각 연산에 걸리는 시간 측정하기:

```text
User-defined function:  5.6435 secs
Vectorized:             0.0043 secs
```

pandas의 벡터화된 연산은 `NumPy`를 통해 고도로 최적화된 C 함수를 활용해 배열 전체를 한 번에 처리하므로, UDF와 함께 [`DataFrame.apply()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.apply.html#pandas.DataFrame.apply "(pandasref에서)")를 사용하는 것보다 상당히 빠릅니다. 이 방식은 Python에서 행을 순회하고 각 행마다 별도로 함수를 호출하는 느리고 비효율적인 오버헤드를 피합니다. 또한 `NumPy` 배열은 메모리 효율성과 CPU 수준 최적화의 이점을 얻으므로, 가능할 때마다 벡터화된 연산을 우선해서 선택하는 것이 좋습니다.

### UDF의 성능 향상하기

UDF가 필요한 상황에서도 성능상의 단점을 완화할 방법이 있습니다. 한 가지 방법은 런타임에 Python 함수를 최적화된 기계어 코드로 컴파일해 수치 Python 코드의 속도를 상당히 높일 수 있는 JIT(Just-In-Time) 컴파일러인 **Numba**를 사용하는 것입니다.

UDF에 `@numba.jit`어노테이션을 달면, 특히 계산량이 많은 작업에서 벡터화된 연산에 더 가까운 성능을 얻을 수 있습니다.

참고

**Numba** 사용에 관한 더 자세한 안내는 사용자 안내서의 [성능 향상하기](enhancingperf.md#enhancingperf-numba)를 참고할 수도 있습니다.

### 조합 가능한 논리에 [`DataFrame.pipe()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.pipe.html#pandas.DataFrame.pipe "(pandasref에서)") 사용하기

특히 벡터화된 논리와 UDF를 섞을 때 가독성과 조합성을 높이는 또 다른 유용한 패턴은 [`DataFrame.pipe()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.pipe.html#pandas.DataFrame.pipe "(pandasref에서)") 메서드를 사용하는 것입니다.

[`DataFrame.pipe()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.pipe.html#pandas.DataFrame.pipe "(pandasref에서)")가 성능을 직접 향상하지는 않지만, 객체 전체를 함수에 전달해 더 깔끔한 메서드 연쇄를 가능하게 합니다. 이는 사용자 지정 변환을 연쇄할 때 특히 유용합니다.

```python
def add_ratio_column(df):
    df["ratio"] = 100 * (df["one"] / df["two"])
    return df

df = (
    df
    .query("one > 0")
    .pipe(add_ratio_column)
    .dropna()
)
```

이는 기능적으로 `add_ratio_column(df)`를 호출하는 것과 같지만, 코드를 깔끔하고 조합 가능하게 유지합니다. [`DataFrame.pipe()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.pipe.html#pandas.DataFrame.pipe "(pandasref에서)")에 전달하는 함수는 벡터화된 연산, 행별 UDF, 또는 다른 어떤 논리든 사용할 수 있습니다. [`DataFrame.pipe()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.pipe.html#pandas.DataFrame.pipe "(pandasref에서)")는 이를 구분하지 않습니다.

참고

[`DataFrame.pipe()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.pipe.html#pandas.DataFrame.pipe "(pandasref에서)")는 그 자체로 성능을 향상하지는 않지만, 깔끔하고 모듈화된 설계를 촉진하며 벡터화된 논리와 UDF 기반 논리를 모두 메서드 연쇄로 조합할 수 있게 합니다.
