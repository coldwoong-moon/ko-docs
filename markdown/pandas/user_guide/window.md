<!-- 원문: https://pandas.pydata.org/docs/user_guide/window.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 윈도우 연산

pandas에는 윈도우 연산, 즉 값의 슬라이딩 분할에 대해 집계를 수행하는 연산을 위한 간결한 API 모음이 있습니다. [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")와 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에서 필요한 매개변수로 윈도우 메서드를 호출한 다음 집계 함수를 호출한다는 점에서 이 API는 `groupby` API와 비슷하게 동작합니다.

```ipython
In [1]: s = pd.Series(range(5))

In [2]: s.rolling(window=2).sum()
Out[2]: 
0    NaN
1    1.0
2    3.0
3    5.0
4    7.0
dtype: float64
```

윈도우는 현재 관측값에서 윈도우 길이만큼 뒤로 돌아보아 만들어집니다. 위 결과는 다음과 같이 윈도우로 분할된 데이터의 합을 구해 도출할 수 있습니다.

```ipython
In [3]: for window in s.rolling(window=2):
   ...:     print(window)
   ...: 
0    0
dtype: int64
0    0
1    1
dtype: int64
1    1
2    2
dtype: int64
2    2
3    3
dtype: int64
3    3
4    4
dtype: int64
```

## 개요

pandas는 4가지 유형의 윈도우 연산을 지원합니다.

1. 롤링 윈도우: 값에 대한 고정 또는 가변 크기의 일반적인 슬라이딩 윈도우.
2. 가중 윈도우: `scipy.signal` 라이브러리가 제공하는, 직사각형이 아닌 가중 윈도우.
3. 확장 윈도우: 값에 대한 누적 윈도우.
4. 지수 가중 윈도우: 값에 대한 누적 지수 가중 윈도우.

| 개념 | 메서드 | 반환되는 객체 | 시간 기반 윈도우 지원 | 연결된 groupby 지원 | table 메서드 지원 | 온라인 연산 지원 |
| --- | --- | --- | --- | --- | --- | --- |
| 롤링 윈도우 | `rolling` | `pandas.api.typing.Rolling` | 예 | 예 | 예 | 아니요 |
| 가중 윈도우 | `rolling` | `pandas.api.typing.Window` | 아니요 | 아니요 | 아니요 | 아니요 |
| 확장 윈도우 | `expanding` | `pandas.api.typing.Expanding` | 아니요 | 예 | 예 | 아니요 |
| 지수 가중 윈도우 | `ewm` | `pandas.api.typing.ExponentialMovingWindow` | 아니요 | 예 | 아니요 | 예 |

위에서 언급했듯이 일부 연산은 시간 오프셋에 기반한 윈도우 지정을 지원합니다.

```ipython
In [4]: s = pd.Series(range(5), index=pd.date_range('2020-01-01', periods=5, freq='1D'))

In [5]: s.rolling(window='2D').sum()
Out[5]: 
2020-01-01    0.0
2020-01-02    1.0
2020-01-03    3.0
2020-01-04    5.0
2020-01-05    7.0
Freq: D, dtype: float64
```

또한 일부 메서드는 `groupby` 연산과 윈도우 연산의 연결을 지원합니다. 이는 먼저 지정한 키로 데이터를 그룹화한 다음 그룹마다 윈도우 연산을 수행합니다.

```ipython
In [6]: df = pd.DataFrame({'A': ['a', 'b', 'a', 'b', 'a'], 'B': range(5)})

In [7]: df.groupby('A').expanding().sum()
Out[7]: 
       B
A       
a 0  0.0
  2  2.0
  4  6.0
b 1  1.0
  3  4.0
```

참고

윈도우 연산은 현재 숫자 데이터(정수와 부동소수점)만 지원하며 항상 `float64` 값을 반환합니다.

경고

일부 윈도우 집계 메서드(`mean`, `sum`, `var`, `std`)는 내부 윈도우 알고리즘이 합을 누적하기 때문에 수치적으로 부정확할 수 있습니다. 값의 크기 차이가 `1/np.finfo(np.double).eps`(약 \(4.5 \times 10^{15}\))이면 잘림이 발생합니다. 큰 값은 그 값을 포함하지 않는 윈도우에도 영향을 줄 수 있다는 점에 유의해야 합니다. 정확도를 가능한 한 보존하기 위해 롤링 합을 계산하는 데 [Kahan 합산](https://en.wikipedia.org/wiki/Kahan_summation_algorithm)을 사용합니다.

일부 윈도우 연산은 생성자에서 `method='table'` 옵션도 지원합니다. 이 옵션은 한 번에 한 열이 아니라 전체 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에 대해 윈도우 연산을 수행합니다. 열이 많은 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에서 유용한 성능상 이점을 제공하거나, 윈도우 연산 중에 다른 열을 활용할 수 있게 합니다. `method='table'` 옵션은 해당 메서드 호출에 `engine='numba'`를 지정한 경우에만 사용할 수 있습니다.

예를 들어 가중치가 담긴 별도의 열을 지정해 [`apply()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Rolling.apply.html#pandas.api.typing.Rolling.apply "(pandasref에서)")로 [가중 평균](https://en.wikipedia.org/wiki/Weighted_arithmetic_mean)을 계산할 수 있습니다.

```ipython
In [8]: def weighted_mean(x):
   ...:     arr = np.ones((1, x.shape[1]))
   ...:     arr[:, :2] = (x[:, :2] * x[:, 2]).sum(axis=0) / x[:, 2].sum()
   ...:     return arr
   ...: 

In [9]: df = pd.DataFrame([[1, 2, 0.6], [2, 3, 0.4], [3, 4, 0.2], [4, 5, 0.7]])

In [10]: df.rolling(2, method="table", min_periods=0).apply(weighted_mean, raw=True, engine="numba")  # noqa: E501
Out[10]: 
          0         1    2
0  1.000000  2.000000  1.0
1  1.800000  2.000000  1.0
2  3.333333  2.333333  1.0
3  1.555556  7.000000  1.0
```

일부 윈도우 연산은 윈도우 객체를 구성한 뒤 `online` 메서드도 지원합니다. 이 메서드는 새 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")이나 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)") 객체를 전달해 새 값으로 윈도우 계산을 계속하는 것(즉 온라인 계산)을 지원하는 새 객체를 반환합니다.

이 새 윈도우 객체의 메서드는 먼저 집계 메서드를 호출해 온라인 계산의 초기 상태를 “준비”해야 합니다. 그런 다음 `update` 인수에 새 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")이나 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)") 객체를 전달해 윈도우 계산을 계속할 수 있습니다.

```ipython
In [11]: df = pd.DataFrame([[1, 2, 0.6], [2, 3, 0.4], [3, 4, 0.2], [4, 5, 0.7]])

In [12]: df.ewm(0.5).mean()
Out[12]: 
          0         1         2
0  1.000000  2.000000  0.600000
1  1.750000  2.750000  0.450000
2  2.615385  3.615385  0.276923
3  3.550000  4.550000  0.562500
```

```ipython
In [13]: online_ewm = df.head(2).ewm(0.5).online()

In [14]: online_ewm.mean()
Out[14]: 
      0     1     2
0  1.00  2.00  0.60
1  1.75  2.75  0.45

In [15]: online_ewm.mean(update=df.tail(1))
Out[15]: 
          0         1         2
3  3.307692  4.307692  0.623077
```

모든 윈도우 연산은 윈도우에 있어야 하는 `np.nan`이 아닌 값의 최소 개수를 정하는 `min_periods` 인수를 지원합니다. 이를 만족하지 않으면 결과 값은 `np.nan`입니다. `min_periods`의 기본값은 시간 기반 윈도우에서는 1이고 고정 윈도우에서는 `window`입니다.

```ipython
In [16]: s = pd.Series([np.nan, 1, 2, np.nan, np.nan, 3])

In [17]: s.rolling(window=3, min_periods=1).sum()
Out[17]: 
0    NaN
1    1.0
2    3.0
3    3.0
4    2.0
5    3.0
dtype: float64

In [18]: s.rolling(window=3, min_periods=2).sum()
Out[18]: 
0    NaN
1    NaN
2    3.0
3    3.0
4    NaN
5    NaN
dtype: float64

# Equivalent to min_periods=3
In [19]: s.rolling(window=3, min_periods=None).sum()
Out[19]: 
0   NaN
1   NaN
2   NaN
3   NaN
4   NaN
5   NaN
dtype: float64
```

또한 모든 윈도우 연산은 윈도우에 적용한 여러 집계의 결과를 반환하는 `aggregate` 메서드를 지원합니다.

```ipython
In [20]: df = pd.DataFrame({"A": range(5), "B": range(10, 15)})

In [21]: df.expanding().agg(["sum", "mean", "std"])
Out[21]: 
      A                    B                
    sum mean       std   sum  mean       std
0   0.0  0.0       NaN  10.0  10.0       NaN
1   1.0  0.5  0.707107  21.0  10.5  0.707107
2   3.0  1.0  1.000000  33.0  11.0  1.000000
3   6.0  1.5  1.290994  46.0  11.5  1.290994
4  10.0  2.0  1.581139  60.0  12.0  1.581139
```

## 롤링 윈도우

일반적인 롤링 윈도우는 윈도우를 고정된 수의 관측값이나 오프셋에 기반한 가변적인 수의 관측값으로 지정하는 것을 지원합니다. 시간 기반 오프셋을 제공하면 해당 시간 기반 인덱스가 단조로워야 합니다.

```ipython
In [22]: times = ['2020-01-01', '2020-01-03', '2020-01-04', '2020-01-05', '2020-01-29']

In [23]: s = pd.Series(range(5), index=pd.DatetimeIndex(times))

In [24]: s
Out[24]: 
2020-01-01    0
2020-01-03    1
2020-01-04    2
2020-01-05    3
2020-01-29    4
dtype: int64

# Window with 2 observations
In [25]: s.rolling(window=2).sum()
Out[25]: 
2020-01-01    NaN
2020-01-03    1.0
2020-01-04    3.0
2020-01-05    5.0
2020-01-29    7.0
dtype: float64

# Window with 2 days worth of observations
In [26]: s.rolling(window='2D').sum()
Out[26]: 
2020-01-01    0.0
2020-01-03    1.0
2020-01-04    3.0
2020-01-05    5.0
2020-01-29    4.0
dtype: float64
```

지원되는 모든 집계 함수는 [Rolling window functions](https://pandas.pydata.org/docs/reference/window.html#api-functions-rolling "(pandasref에서)")을 참고하세요.

### 윈도우를 가운데 맞추기

기본적으로 레이블은 윈도우의 오른쪽 가장자리에 설정되지만, `center` 키워드를 사용하면 레이블을 가운데에 설정할 수 있습니다.

```ipython
In [27]: s = pd.Series(range(10))

In [28]: s.rolling(window=5).mean()
Out[28]: 
0    NaN
1    NaN
2    NaN
3    NaN
4    2.0
5    3.0
6    4.0
7    5.0
8    6.0
9    7.0
dtype: float64

In [29]: s.rolling(window=5, center=True).mean()
Out[29]: 
0    NaN
1    NaN
2    2.0
3    3.0
4    4.0
5    5.0
6    6.0
7    7.0
8    NaN
9    NaN
dtype: float64
```

이는 datetime 유사 인덱스에도 적용할 수 있습니다.

```ipython
In [30]: df = pd.DataFrame(
   ....:     {"A": [0, 1, 2, 3, 4]}, index=pd.date_range("2020", periods=5, freq="1D")
   ....: )
   ....: 

In [31]: df
Out[31]: 
            A
2020-01-01  0
2020-01-02  1
2020-01-03  2
2020-01-04  3
2020-01-05  4

In [32]: df.rolling("2D", center=False).mean()
Out[32]: 
              A
2020-01-01  0.0
2020-01-02  0.5
2020-01-03  1.5
2020-01-04  2.5
2020-01-05  3.5

In [33]: df.rolling("2D", center=True).mean()
Out[33]: 
              A
2020-01-01  0.5
2020-01-02  1.5
2020-01-03  2.5
2020-01-04  3.5
2020-01-05  4.0
```

### 롤링 윈도우의 끝점

롤링 윈도우 계산에서 구간 끝점의 포함 여부는 `closed` 매개변수로 지정할 수 있습니다.

| 값 | 동작 |
| --- | --- |
| `'right'` | 오른쪽 끝점을 닫음 |
| `'left'` | 왼쪽 끝점을 닫음 |
| `'both'` | 양쪽 끝점을 닫음 |
| `'neither'` | 끝점을 엶 |

예를 들어 오른쪽 끝점을 여는 것은 현재 정보가 과거 정보로 새어 들어가지 않아야 하는 많은 문제에서 유용합니다. 이렇게 하면 롤링 윈도우가 “그 시점까지”의 통계량을 계산하되 그 시점은 포함하지 않을 수 있습니다.

```ipython
In [34]: df = pd.DataFrame(
   ....:     {"x": 1},
   ....:     index=[
   ....:         pd.Timestamp("20130101 09:00:01"),
   ....:         pd.Timestamp("20130101 09:00:02"),
   ....:         pd.Timestamp("20130101 09:00:03"),
   ....:         pd.Timestamp("20130101 09:00:04"),
   ....:         pd.Timestamp("20130101 09:00:06"),
   ....:     ],
   ....: )
   ....: 

In [35]: df["right"] = df.rolling("2s", closed="right").x.sum()  # default

In [36]: df["both"] = df.rolling("2s", closed="both").x.sum()

In [37]: df["left"] = df.rolling("2s", closed="left").x.sum()

In [38]: df["neither"] = df.rolling("2s", closed="neither").x.sum()

In [39]: df
Out[39]: 
                     x  right  both  left  neither
2013-01-01 09:00:01  1    1.0   1.0   NaN      NaN
2013-01-01 09:00:02  1    2.0   2.0   1.0      1.0
2013-01-01 09:00:03  1    2.0   3.0   2.0      1.0
2013-01-01 09:00:04  1    2.0   3.0   2.0      1.0
2013-01-01 09:00:06  1    1.0   2.0   1.0      NaN
```

### 사용자 지정 윈도우 롤링

`rolling`은 `window` 인수로 정수나 오프셋 외에 `BaseIndexer` 서브클래스도 받으며, 이를 통해 윈도우 경계를 계산하는 사용자 지정 메서드를 정의할 수 있습니다. `BaseIndexer` 서브클래스는 두 배열의 튜플을 반환하는 `get_window_bounds` 메서드를 정의해야 합니다. 첫 번째 배열은 윈도우의 시작 인덱스이고 두 번째 배열은 윈도우의 끝 인덱스입니다. 또한 `num_values`, `min_periods`, `center`, `closed`, `step`이 `get_window_bounds`에 자동으로 전달되므로, 정의한 메서드는 항상 이 인수들을 받아야 합니다.

예를 들어 다음 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")이 있고

```ipython
In [40]: use_expanding = [True, False, True, False, True]

In [41]: use_expanding
Out[41]: [True, False, True, False, True]

In [42]: df = pd.DataFrame({"values": range(5)})

In [43]: df
Out[43]: 
   values
0       0
1       1
2       2
3       3
4       4
```

`use_expanding`이 `True`인 곳에서는 확장 윈도우를, 그렇지 않으면 크기가 1인 윈도우를 사용하고 싶다면 다음과 같은 `BaseIndexer` 서브클래스를 만들 수 있습니다.

```ipython
In [44]: from pandas.api.indexers import BaseIndexer

In [45]: class CustomIndexer(BaseIndexer):
   ....:      def get_window_bounds(self, num_values, min_periods, center, closed, step):
   ....:          start = np.empty(num_values, dtype=np.int64)
   ....:          end = np.empty(num_values, dtype=np.int64)
   ....:          for i in range(num_values):
   ....:              if self.use_expanding[i]:
   ....:                  start[i] = 0
   ....:                  end[i] = i + 1
   ....:              else:
   ....:                  start[i] = i
   ....:                  end[i] = i + self.window_size
   ....:          return start, end
   ....: 

In [46]: indexer = CustomIndexer(window_size=1, use_expanding=use_expanding)

In [47]: df.rolling(indexer).sum()
Out[47]: 
   values
0     0.0
1     1.0
2     3.0
3     3.0
4    10.0
```

`BaseIndexer` 서브클래스의 다른 예제는 [여기](https://github.com/pandas-dev/pandas/blob/main/pandas/core/indexers/objects.py)에서 볼 수 있습니다

그 예제들 중 주목할 만한 서브클래스는 `BusinessDay` 같은 고정되지 않은 오프셋에 대한 롤링 연산을 가능하게 하는 `VariableOffsetWindowIndexer`입니다.

```ipython
In [48]: from pandas.api.indexers import VariableOffsetWindowIndexer

In [49]: df = pd.DataFrame(range(10), index=pd.date_range("2020", periods=10))

In [50]: offset = pd.offsets.BDay(1)

In [51]: indexer = VariableOffsetWindowIndexer(index=df.index, offset=offset)

In [52]: df
Out[52]: 
            0
2020-01-01  0
2020-01-02  1
2020-01-03  2
2020-01-04  3
2020-01-05  4
2020-01-06  5
2020-01-07  6
2020-01-08  7
2020-01-09  8
2020-01-10  9

In [53]: df.rolling(indexer).sum()
Out[53]: 
               0
2020-01-01   0.0
2020-01-02   1.0
2020-01-03   2.0
2020-01-04   3.0
2020-01-05   7.0
2020-01-06  12.0
2020-01-07   6.0
2020-01-08   7.0
2020-01-09   8.0
2020-01-10   9.0
```

어떤 문제에서는 미래에 관한 지식을 분석에 사용할 수 있습니다. 예를 들어 각 데이터 점이 실험에서 읽은 전체 시계열이고 과제가 기저 조건을 추출하는 것일 때 그렇습니다. 이런 경우 앞을 내다보는 롤링 윈도우 계산을 수행하는 것이 유용할 수 있습니다. 이를 위해 [`FixedForwardWindowIndexer`](https://pandas.pydata.org/docs/reference/api/pandas.api.indexers.FixedForwardWindowIndexer.html#pandas.api.indexers.FixedForwardWindowIndexer "(pandasref에서)") 클래스를 사용할 수 있습니다. 이 [`BaseIndexer`](https://pandas.pydata.org/docs/reference/api/pandas.api.indexers.BaseIndexer.html#pandas.api.indexers.BaseIndexer "(pandasref에서)") 서브클래스는 닫힌 고정 너비의 전방 롤링 윈도우를 구현하며, 다음과 같이 사용할 수 있습니다.

```ipython
In [54]: from pandas.api.indexers import FixedForwardWindowIndexer

In [55]: indexer = FixedForwardWindowIndexer(window_size=2)

In [56]: df.rolling(indexer, min_periods=1).sum()
Out[56]: 
               0
2020-01-01   1.0
2020-01-02   3.0
2020-01-03   5.0
2020-01-04   7.0
2020-01-05   9.0
2020-01-06  11.0
2020-01-07  13.0
2020-01-08  15.0
2020-01-09  17.0
2020-01-10   9.0
```

아래 예제와 같이 슬라이싱을 사용하고 롤링 집계를 적용한 다음 결과를 뒤집어 같은 일을 할 수도 있습니다.

```ipython
In [57]: df = pd.DataFrame(
   ....:     data=[
   ....:         [pd.Timestamp("2018-01-01 00:00:00"), 100],
   ....:         [pd.Timestamp("2018-01-01 00:00:01"), 101],
   ....:         [pd.Timestamp("2018-01-01 00:00:03"), 103],
   ....:         [pd.Timestamp("2018-01-01 00:00:04"), 111],
   ....:     ],
   ....:     columns=["time", "value"],
   ....: ).set_index("time")
   ....: 

In [58]: df
Out[58]: 
                     value
time                      
2018-01-01 00:00:00    100
2018-01-01 00:00:01    101
2018-01-01 00:00:03    103
2018-01-01 00:00:04    111

In [59]: reversed_df = df[::-1].rolling("2s").sum()[::-1]

In [60]: reversed_df
Out[60]: 
                     value
time                      
2018-01-01 00:00:00  201.0
2018-01-01 00:00:01  101.0
2018-01-01 00:00:03  214.0
2018-01-01 00:00:04  111.0
```

### 롤링 apply

[`apply()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Rolling.apply.html#pandas.api.typing.Rolling.apply "(pandasref에서)") 함수는 추가 `func` 인수를 받아 일반적인 롤링 계산을 수행합니다. `func` 인수는 ndarray 입력에서 단일 값을 만드는 단일 함수여야 합니다. `raw`는 윈도우를 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)") 객체로 변환할지(`raw=False`) ndarray 객체로 변환할지(`raw=True`) 지정합니다.

```ipython
In [61]: def mad(x):
   ....:     return np.fabs(x - x.mean()).mean()
   ....: 

In [62]: s = pd.Series(range(10))

In [63]: s.rolling(window=4).apply(mad, raw=True)
Out[63]: 
0    NaN
1    NaN
2    NaN
3    1.0
4    1.0
5    1.0
6    1.0
7    1.0
8    1.0
9    1.0
dtype: float64
```

### Numba 엔진

또한 [Numba](https://numba.pydata.org/)가 선택적 의존성으로 설치되어 있으면 [`apply()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Rolling.apply.html#pandas.api.typing.Rolling.apply "(pandasref에서)")에서 활용할 수 있습니다. `engine='numba'`와 `engine_kwargs` 인수를 지정하면 apply 집계를 Numba로 실행할 수 있습니다(`raw`도 `True`로 설정해야 함). 이 인수들의 일반적인 사용법과 성능 고려 사항은 [Numba로 성능 향상하기](enhancingperf.md#enhancingperf-numba)를 참고하세요.

Numba는 다음 두 루틴에 적용될 수 있습니다.

1. `func`가 표준 Python 함수이면 엔진은 전달한 함수를 [JIT](https://numba.readthedocs.io/en/stable/user/overview.html)합니다. `func`는 이미 JIT된 함수일 수도 있으며, 이 경우 엔진은 함수를 다시 JIT하지 않습니다.
2. 엔진은 apply 함수를 각 윈도우에 적용하는 for 루프를 JIT합니다.

`engine_kwargs` 인수는 [numba.jit 데코레이터](https://numba.readthedocs.io/en/stable/user/jit.html)에 전달될 키워드 인수의 딕셔너리입니다. 이 키워드 인수는 전달한 함수(표준 Python 함수인 경우)와 각 윈도우에 대한 apply for 루프 *모두*에 적용됩니다.

`mean`, `median`, `max`, `min`, `sum`, `std`, `var`도 `engine`과 `engine_kwargs` 인수를 지원합니다.

### 이항 윈도우 함수

[`cov()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Rolling.cov.html#pandas.api.typing.Rolling.cov "(pandasref에서)")와 [`corr()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Rolling.corr.html#pandas.api.typing.Rolling.corr "(pandasref에서)")는 두 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)"), 또는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")/[`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")나 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")/[`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 모든 조합에 대한 이동 윈도우 통계량을 계산할 수 있습니다. 각 경우의 동작은 다음과 같습니다.

- 두 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)"): 해당 쌍의 통계량을 계산합니다.
- [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")/[`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)"): 전달한 Series와 DataFrame의 각 열에 대한 통계량을 계산하여 DataFrame을 반환합니다.
- [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")/[`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)"): 기본적으로 일치하는 열 이름에 대한 통계량을 계산해 DataFrame을 반환합니다. 키워드 인수 `pairwise=True`를 전달하면 각 열 쌍의 통계량을 계산하여, 값이 해당 날짜인 [`MultiIndex`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.html#pandas.MultiIndex "(pandasref에서)")가 있는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")을 반환합니다([다음 섹션](#window-corr-pairwise) 참고).

예를 들면 다음과 같습니다.

```ipython
In [64]: df = pd.DataFrame(
   ....:     np.random.randn(10, 4),
   ....:     index=pd.date_range("2020-01-01", periods=10),
   ....:     columns=["A", "B", "C", "D"],
   ....: )
   ....: 

In [65]: df = df.cumsum()

In [66]: df2 = df[:4]

In [67]: df2.rolling(window=2).corr(df2["B"])
Out[67]: 
              A    B    C    D
2020-01-01  NaN  NaN  NaN  NaN
2020-01-02 -1.0  1.0 -1.0  1.0
2020-01-03  1.0  1.0  1.0 -1.0
2020-01-04 -1.0  1.0  1.0 -1.0
```

### 롤링 쌍별 공분산과 상관관계 계산하기

금융 데이터 분석과 다른 분야에서는 시계열 모음의 공분산 행렬과 상관 행렬을 계산하는 일이 흔합니다. 이동 윈도우의 공분산 행렬과 상관 행렬에 관심이 있는 경우도 많습니다. `pairwise` 키워드 인수를 전달하면 이를 할 수 있으며, 입력이 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")인 경우 `index`가 해당 날짜인 MultiIndex가 있는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")이 만들어집니다. 인수로 단일 DataFrame을 사용하는 경우에는 `pairwise` 인수를 생략할 수도 있습니다.

참고

결측값은 무시되며 각 항목은 쌍별로 완전한 관측값을 사용해 계산됩니다.

결측 데이터가 무작위로 결측되었다고 가정하면 이는 편향되지 않은 공분산 행렬 추정치가 됩니다. 그러나 추정된 공분산 행렬이 양의 준정부호라고 보장되지 않으므로 많은 응용에서는 이 추정치를 받아들일 수 없을 수 있습니다. 이로 인해 추정된 상관관계의 절댓값이 1보다 크거나 공분산 행렬이 가역적이지 않을 수 있습니다. 자세한 내용은 [공분산 행렬의 추정](https://en.wikipedia.org/w/index.php?title=Estimation_of_covariance_matrices)을 참고하세요.

```ipython
In [68]: covs = (
   ....:     df[["B", "C", "D"]]
   ....:     .rolling(window=4)
   ....:     .cov(df[["A", "B", "C"]], pairwise=True)
   ....: )
   ....: 

In [69]: covs
Out[69]: 
                     B         C         D
2020-01-01 A       NaN       NaN       NaN
           B       NaN       NaN       NaN
           C       NaN       NaN       NaN
2020-01-02 A       NaN       NaN       NaN
           B       NaN       NaN       NaN
...                ...       ...       ...
2020-01-09 B  0.342006  0.230190  0.052849
           C  0.230190  1.575251  0.082901
2020-01-10 A -0.333945  0.006871 -0.655514
           B  0.649711  0.430860  0.469271
           C  0.430860  0.829721  0.055300

[30 rows x 3 columns]
```

## 가중 윈도우

`.rolling`의 `win_type` 인수는 필터링과 스펙트럼 추정에 흔히 사용되는 가중 윈도우를 생성합니다. `win_type`은 [scipy.signal 윈도우 함수](https://docs.scipy.org/doc/scipy/reference/signal.windows.html#module-scipy.signal.windows)에 해당하는 문자열이어야 합니다. 이 윈도우를 사용하려면 Scipy가 설치되어 있어야 하며, Scipy 윈도우 메서드가 받는 추가 인수는 집계 함수에 지정해야 합니다.

```ipython
In [70]: s = pd.Series(range(10))

In [71]: s.rolling(window=5).mean()
Out[71]: 
0    NaN
1    NaN
2    NaN
3    NaN
4    2.0
5    3.0
6    4.0
7    5.0
8    6.0
9    7.0
dtype: float64

In [72]: s.rolling(window=5, win_type="triang").mean()
Out[72]: 
0    NaN
1    NaN
2    NaN
3    NaN
4    2.0
5    3.0
6    4.0
7    5.0
8    6.0
9    7.0
dtype: float64

# Supplementary Scipy arguments passed in the aggregation function
In [73]: s.rolling(window=5, win_type="gaussian").mean(std=0.1)
Out[73]: 
0    NaN
1    NaN
2    NaN
3    NaN
4    2.0
5    3.0
6    4.0
7    5.0
8    6.0
9    7.0
dtype: float64
```

지원되는 모든 집계 함수는 [Weighted window functions](https://pandas.pydata.org/docs/reference/window.html#api-functions-window "(pandasref에서)")를 참고하세요.

## 확장 윈도우

확장 윈도우는 그 시점까지 사용할 수 있는 모든 데이터로 구한 집계 통계량의 값을 산출합니다. 이 계산은 롤링 통계의 특수한 경우이므로, pandas에서는 다음 두 호출이 같도록 구현되어 있습니다.

```ipython
In [74]: df = pd.DataFrame(range(5))

In [75]: df.rolling(window=len(df), min_periods=1).mean()
Out[75]: 
     0
0  0.0
1  0.5
2  1.0
3  1.5
4  2.0

In [76]: df.expanding(min_periods=1).mean()
Out[76]: 
     0
0  0.0
1  0.5
2  1.0
3  1.5
4  2.0
```

지원되는 모든 집계 함수는 [Expanding window functions](https://pandas.pydata.org/docs/reference/window.html#api-functions-expanding "(pandasref에서)")을 참고하세요.

## 지수 가중 윈도우

지수 가중 윈도우는 확장 윈도우와 비슷하지만, 각 이전 점의 가중치가 현재 점을 기준으로 지수적으로 줄어듭니다.

일반적으로 가중 이동 평균은 다음과 같이 계산합니다

\[y_t = \frac{\sum_{i=0}^t w_i x_{t-i}}{\sum_{i=0}^t w_i},\]

여기서 \(x_t\)는 입력, \(y_t\)는 결과, \(w_i\)는 가중치입니다.

지원되는 모든 집계 함수는 [Exponentially-weighted window functions](https://pandas.pydata.org/docs/reference/window.html#api-functions-ewm "(pandasref에서)")을 참고하세요.

EW 함수는 두 가지 변형의 지수 가중치를 지원합니다. 기본값인 `adjust=True`는 가중치 \(w_i = (1 - \alpha)^i\)를 사용하며, 이는 다음과 같습니다

\[y_t = \frac{x_t + (1 - \alpha)x_{t-1} + (1 - \alpha)^2 x_{t-2} + ... + (1 - \alpha)^t x_{0}}{1 + (1 - \alpha) + (1 - \alpha)^2 + ... + (1 - \alpha)^t}\]

`adjust=False`를 지정하면 이동 평균은 다음과 같이 계산합니다

\[\begin{split}y_0 &= x_0 \\ y_t &= (1 - \alpha) y_{t-1} + \alpha x_t,\end{split}\]

이는 다음 가중치를 사용하는 것과 같습니다

\[\begin{split}w_i = \begin{cases} \alpha (1 - \alpha)^i & \text{if } i < t \\ (1 - \alpha)^i & \text{if } i = t. \end{cases}\end{split}\]

참고

이 식들은 때때로 \(\alpha' = 1 - \alpha\)를 사용해 표현하기도 합니다. 예를 들면 다음과 같습니다.

\[y_t = \alpha' y_{t-1} + (1 - \alpha') x_t.\]

위 두 변형 사이의 차이는 유한한 이력을 가진 series를 다루기 때문에 생깁니다. `adjust=True`이고 이력이 무한한 series를 생각해 봅시다.

\[y_t = \frac{x_t + (1 - \alpha)x_{t-1} + (1 - \alpha)^2 x_{t-2} + ...} {1 + (1 - \alpha) + (1 - \alpha)^2 + ...}\]

분모가 초항이 1이고 공비가 \(1 - \alpha\)인 등비급수임에 주목하면 다음을 얻습니다

\[\begin{split}y_t &= \frac{x_t + (1 - \alpha)x_{t-1} + (1 - \alpha)^2 x_{t-2} + ...} {\frac{1}{1 - (1 - \alpha)}}\\ &= [x_t + (1 - \alpha)x_{t-1} + (1 - \alpha)^2 x_{t-2} + ...] \alpha \\ &= \alpha x_t + [(1-\alpha)x_{t-1} + (1 - \alpha)^2 x_{t-2} + ...]\alpha \\ &= \alpha x_t + (1 - \alpha)[x_{t-1} + (1 - \alpha) x_{t-2} + ...]\alpha\\ &= \alpha x_t + (1 - \alpha) y_{t-1}\end{split}\]

이는 위의 `adjust=False`와 같은 식이므로 무한한 series에서 두 변형이 동등함을 보여 줍니다. `adjust=False`이면 \(y_0 = x_0\)이고 \(y_t = \alpha x_t + (1 - \alpha) y_{t-1}\)입니다. 따라서 \(x_0\)는 평범한 값이 아니라 그 시점까지의 무한한 series의 지수 가중 모멘트라는 가정이 있습니다.

\(0 < \alpha \leq 1\)이어야 하며, \(\alpha\)를 직접 전달할 수 있지만 EW 모멘트의 **span**, **질량 중심(com)**, **반감기** 중 하나로 생각하는 것이 더 쉬운 경우가 많습니다.

\[\begin{split}\alpha = \begin{cases} \frac{2}{s + 1}, & \text{for span}\ s \geq 1\\ \frac{1}{1 + c}, & \text{for center of mass}\ c \geq 0\\ 1 - e^{\frac{\log 0.5}{h}}, & \text{for half-life}\ h > 0 \end{cases}\end{split}\]

EW 함수에는 **span**, **질량 중심**, **반감기**, **alpha** 중 정확히 하나를 지정해야 합니다.

- **span**은 흔히 “N일 EW 이동 평균”이라고 부르는 것에 해당합니다.
- **질량 중심**은 더 물리적인 해석을 가지며 span으로 생각할 수 있습니다: \(c = (s - 1) / 2\).
- **반감기**는 지수 가중치가 절반으로 줄어드는 데 걸리는 기간입니다.
- **alpha**는 평활 계수를 직접 지정합니다.

`times` 시퀀스를 함께 지정하면, timedelta로 변환할 수 있는 단위로 `halflife`를 지정해 관측값이 절반으로 감쇠하는 데 걸리는 시간을 나타낼 수도 있습니다.

```ipython
In [77]: df = pd.DataFrame({"B": [0, 1, 2, np.nan, 4]})

In [78]: df
Out[78]: 
     B
0  0.0
1  1.0
2  2.0
3  NaN
4  4.0

In [79]: times = ["2020-01-01", "2020-01-03", "2020-01-10", "2020-01-15", "2020-01-17"]

In [80]: df.ewm(halflife="4 days", times=pd.DatetimeIndex(times)).mean()
Out[80]: 
          B
0  0.000000
1  0.585786
2  1.523889
3  1.523889
4  3.233686
```

시간의 입력 벡터로 지수 가중 평균을 계산하는 데는 다음 공식을 사용합니다.

\[y_t = \frac{\sum_{i=0}^t 0.5^\frac{t_{t} - t_{i}}{\lambda} x_{i}}{\sum_{i=0}^t 0.5^\frac{t_{t} - t_{i}}{\lambda}},\]

ExponentialMovingWindow에는 중간의 널 값이 가중치 계산에 어떤 영향을 주는지 결정하는 `ignore_na` 인수도 있습니다. `ignore_na=False`(기본값)이면 가중치는 절대 위치에 기반해 계산되므로 중간의 널 값이 결과에 영향을 줍니다. `ignore_na=True`이면 가중치는 중간의 널 값을 무시하고 계산됩니다. 예를 들어 `adjust=True`라고 가정하면, `ignore_na=False`일 때 `3, NaN, 5`의 가중 평균은 다음과 같이 계산됩니다

\[\frac{(1-\alpha)^2 \cdot 3 + 1 \cdot 5}{(1-\alpha)^2 + 1}.\]

반면 `ignore_na=True`이면 가중 평균은 다음과 같이 계산됩니다

\[\frac{(1-\alpha) \cdot 3 + 1 \cdot 5}{(1-\alpha) + 1}.\]

위에 제시한 `adjust=False` 가중치를 사용하는 `adjust=False`일 때도 마찬가지입니다. `adjust=False`라고 가정하면, `ignore_na=False`일 때 `3, NaN, 5`의 가중 평균은 다음과 같이 계산됩니다

\[\frac{(1-\alpha)^2 \cdot 3 + \alpha \cdot 5}{(1-\alpha)^2 + \alpha},\]

반면 `ignore_na=True`이면 다음과 같이 계산됩니다

\[\frac{(1-\alpha) \cdot 3 + \alpha \cdot 5}{(1-\alpha) + \alpha}.\]

참고

위에서 `adjust=False`에 대해 제시한 점화식 \(y_t = (1 - \alpha) y_{t-1} + \alpha x_t\)는 결측값이 없다고 가정합니다. 이 식은 가중치의 합이 정확히 1이기 때문에 성립합니다. 값이 결측이면 나머지 관측값의 가중치 합은 더 이상 1이 아니어서 다시 정규화되므로, 결측 항목 양쪽의 값에 이 점화식을 직접 적용하면 결과가 재현되지 않습니다.

```ipython
In [81]: ser = pd.Series([3, np.nan, 5])

In [82]: ser.ewm(alpha=2 / 3, adjust=False, ignore_na=False).mean()
Out[82]: 
0    3.000000
1    3.000000
2    4.714286
dtype: float64

In [83]: ser.ewm(alpha=2 / 3, adjust=False, ignore_na=True).mean()
Out[83]: 
0    3.000000
1    3.000000
2    4.333333
dtype: float64
```

[`var()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.ExponentialMovingWindow.var.html#pandas.api.typing.ExponentialMovingWindow.var "(pandasref에서)"), [`std()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.ExponentialMovingWindow.std.html#pandas.api.typing.ExponentialMovingWindow.std "(pandasref에서)"), [`cov()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.ExponentialMovingWindow.cov.html#pandas.api.typing.ExponentialMovingWindow.cov "(pandasref에서)") 함수에는 결과가 편향된 통계량이어야 하는지 편향되지 않은 통계량이어야 하는지를 지정하는 `bias` 인수가 있습니다. 예를 들어 `bias=True`이면 `ewmvar(x)`는 `ewmvar(x) = ewma(x**2) - ewma(x)**2`로 계산되고, `bias=False`(기본값)이면 편향된 분산 통계량에 다음의 편향 제거 계수를 곱합니다

\[\frac{\left(\sum_{i=0}^t w_i\right)^2}{\left(\sum_{i=0}^t w_i\right)^2 - \sum_{i=0}^t w_i^2}.\]

(\(w_i = 1\)이면 이는 \(N = t + 1\)인 일반적인 \(N / (N - 1)\) 계수로 줄어듭니다.) 자세한 내용은 Wikipedia의 [가중 표본 분산](https://en.wikipedia.org/wiki/Weighted_arithmetic_mean#Weighted_sample_variance)을 참고하세요.
