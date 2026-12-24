<!-- 원문: https://pandas.pydata.org/docs/user_guide/scale.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 대규모 데이터 집합으로 확장하기

pandas는 메모리 내 분석을 위한 자료 구조를 제공하므로, 메모리보다 큰 데이터 집합을 pandas로 분석하는 것은 다소 까다롭습니다. 일부 pandas 연산은 중간 사본을 만들어야 하므로 메모리의 상당 부분을 차지하는 데이터 집합도 다루기 어려워집니다.

이 문서에서는 더 큰 데이터 집합으로 분석을 확장하기 위한 몇 가지 권장 사항을 제공합니다. 이는 메모리에 들어가는 데이터 집합의 분석 속도를 높이는 데 초점을 맞춘 [성능 향상하기](enhancingperf.md#enhancingperf)를 보완합니다.

## 데이터를 적게 읽기

디스크에 있는 원시 데이터 집합에 많은 열이 있다고 가정해 봅시다.

```ipython
In [1]: import pandas as pd

In [2]: import numpy as np

In [3]: def make_timeseries(start="2000-01-01", end="2000-12-31", freq="1D", seed=None):
   ...:     index = pd.date_range(start=start, end=end, freq=freq, name="timestamp")
   ...:     n = len(index)
   ...:     state = np.random.RandomState(seed)
   ...:     columns = {
   ...:         "name": state.choice(["Alice", "Bob", "Charlie"], size=n),
   ...:         "id": state.poisson(1000, size=n),
   ...:         "x": state.rand(n) * 2 - 1,
   ...:         "y": state.rand(n) * 2 - 1,
   ...:     }
   ...:     df = pd.DataFrame(columns, index=index, columns=sorted(columns))
   ...:     if df.index[-1] == end:
   ...:         df = df.iloc[:-1]
   ...:     return df
   ...: 

In [4]: timeseries = [
   ...:     make_timeseries(freq="1min", seed=i).rename(columns=lambda x: f"{x}_{i}")
   ...:     for i in range(10)
   ...: ]
   ...: 

In [5]: ts_wide = pd.concat(timeseries, axis=1)

In [6]: ts_wide.head()
Out[6]: 
                     id_0 name_0       x_0  ...   name_9       x_9       y_9
timestamp                                   ...                             
2000-01-01 00:00:00   977  Alice -0.821225  ...  Charlie -0.957208 -0.757508
2000-01-01 00:01:00  1018    Bob -0.219182  ...    Alice -0.414445 -0.100298
2000-01-01 00:02:00   927  Alice  0.660908  ...  Charlie -0.325838  0.581859
2000-01-01 00:03:00   997    Bob -0.852458  ...      Bob  0.992033 -0.686692
2000-01-01 00:04:00   965    Bob  0.717283  ...  Charlie -0.924556 -0.184161

[5 rows x 40 columns]

In [7]: ts_wide.to_parquet("timeseries_wide.parquet")
```

원하는 열을 읽는 데는 두 가지 방법이 있습니다. 방법 1은 모든 데이터를 읽은 다음 필요한 것만 걸러 냅니다.

```ipython
In [8]: columns = ["id_0", "name_0", "x_0", "y_0"]

In [9]: pd.read_parquet("timeseries_wide.parquet")[columns]
Out[9]: 
                     id_0 name_0       x_0       y_0
timestamp                                           
2000-01-01 00:00:00   977  Alice -0.821225  0.906222
2000-01-01 00:01:00  1018    Bob -0.219182  0.350855
2000-01-01 00:02:00   927  Alice  0.660908 -0.798511
2000-01-01 00:03:00   997    Bob -0.852458  0.735260
2000-01-01 00:04:00   965    Bob  0.717283  0.393391
...                   ...    ...       ...       ...
2000-12-30 23:56:00  1037    Bob -0.814321  0.612836
2000-12-30 23:57:00   980    Bob  0.232195 -0.618828
2000-12-30 23:58:00   965  Alice -0.231131  0.026310
2000-12-30 23:59:00   984  Alice  0.942819  0.853128
2000-12-31 00:00:00  1003  Alice  0.201125 -0.136655

[525601 rows x 4 columns]
```

방법 2는 요청한 열만 읽습니다.

```ipython
In [10]: pd.read_parquet("timeseries_wide.parquet", columns=columns)
Out[10]: 
                     id_0 name_0       x_0       y_0
timestamp                                           
2000-01-01 00:00:00   977  Alice -0.821225  0.906222
2000-01-01 00:01:00  1018    Bob -0.219182  0.350855
2000-01-01 00:02:00   927  Alice  0.660908 -0.798511
2000-01-01 00:03:00   997    Bob -0.852458  0.735260
2000-01-01 00:04:00   965    Bob  0.717283  0.393391
...                   ...    ...       ...       ...
2000-12-30 23:56:00  1037    Bob -0.814321  0.612836
2000-12-30 23:57:00   980    Bob  0.232195 -0.618828
2000-12-30 23:58:00   965  Alice -0.231131  0.026310
2000-12-30 23:59:00   984  Alice  0.942819  0.853128
2000-12-31 00:00:00  1003  Alice  0.201125 -0.136655

[525601 rows x 4 columns]
```

두 호출의 메모리 사용량을 측정해 보면, 이 경우 `columns`를 지정하면 메모리를 약 1/10만 사용한다는 것을 알 수 있습니다.

[`pandas.read_csv()`](https://pandas.pydata.org/docs/reference/api/pandas.read_csv.html#pandas.read_csv "(pandasref에서)")에서는 `usecols`를 지정해 메모리로 읽어 들이는 열을 제한할 수 있습니다. pandas가 읽을 수 있는 모든 파일 형식이 열의 부분 집합을 읽는 옵션을 제공하지는 않습니다.

## 효율적인 데이터 타입 사용하기

pandas의 기본 데이터 타입은 메모리 효율이 가장 좋은 것은 아닙니다. 고유한 값이 비교적 적은 텍스트 데이터 열(흔히 “낮은 카디널리티” 데이터라고 함)에서 특히 그렇습니다. 더 효율적인 데이터 타입을 사용하면 더 큰 데이터 집합을 메모리에 저장할 수 있습니다.

```ipython
In [11]: ts = make_timeseries(freq="30s", seed=0)

In [12]: ts.to_parquet("timeseries.parquet")

In [13]: ts = pd.read_parquet("timeseries.parquet")

In [14]: ts
Out[14]: 
                       id     name         x         y
timestamp                                             
2000-01-01 00:00:00  1041    Alice  0.889987  0.281011
2000-01-01 00:00:30   988      Bob -0.455299  0.488153
2000-01-01 00:01:00  1018    Alice  0.096061  0.580473
2000-01-01 00:01:30   992      Bob  0.142482  0.041665
2000-01-01 00:02:00   960      Bob -0.036235  0.802159
...                   ...      ...       ...       ...
2000-12-30 23:58:00  1022    Alice  0.266191  0.875579
2000-12-30 23:58:30   974    Alice -0.009826  0.413686
2000-12-30 23:59:00  1028  Charlie  0.307108 -0.656789
2000-12-30 23:59:30  1002    Alice  0.202602  0.541335
2000-12-31 00:00:00   987    Alice  0.200832  0.615972

[1051201 rows x 4 columns]
```

이제 데이터 타입과 메모리 사용량을 살펴보고 어디에 주의를 집중해야 할지 확인해 봅시다.

```ipython
In [15]: ts.dtypes
Out[15]: 
id        int64
name        str
x       float64
y       float64
dtype: object
```

```ipython
In [16]: ts.memory_usage(deep=True)  # memory usage in bytes
Out[16]: 
Index     8409608
id        8409608
name     13667585
x         8409608
y         8409608
dtype: int64
```

`name` 열은 다른 어떤 열보다 훨씬 많은 메모리를 차지합니다. 고유한 값이 몇 개뿐이므로 [`pandas.Categorical`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.html#pandas.Categorical "(pandasref에서)")로 변환하기에 좋은 후보입니다. [`pandas.Categorical`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.html#pandas.Categorical "(pandasref에서)")을 사용하면 각 고유한 이름을 한 번만 저장하고, 각 행에서 어떤 이름이 사용되는지 아는 데 공간 효율적인 정수를 사용합니다.

```ipython
In [17]: ts2 = ts.copy()

In [18]: ts2["name"] = ts2["name"].astype("category")

In [19]: ts2.memory_usage(deep=True)
Out[19]: 
Index    8409608
id       8409608
name     1051241
x        8409608
y        8409608
dtype: int64
```

여기서 더 나아가 [`pandas.to_numeric()`](https://pandas.pydata.org/docs/reference/api/pandas.to_numeric.html#pandas.to_numeric "(pandasref에서)")을 사용해 숫자 열을 가장 작은 타입으로 다운캐스팅할 수 있습니다.

```ipython
In [20]: ts2["id"] = pd.to_numeric(ts2["id"], downcast="unsigned")

In [21]: ts2[["x", "y"]] = ts2[["x", "y"]].apply(pd.to_numeric, downcast="float")

In [22]: ts2.dtypes
Out[22]: 
id        uint16
name    category
x        float32
y        float32
dtype: object
```

```ipython
In [23]: ts2.memory_usage(deep=True)
Out[23]: 
Index    8409608
id       2102402
name     1051241
x        4204804
y        4204804
dtype: int64
```

```ipython
In [24]: reduction = ts2.memory_usage(deep=True).sum() / ts.memory_usage(deep=True).sum()

In [25]: print(f"{reduction:0.2f}")
0.42
```

전체적으로 이 데이터 집합의 메모리 내 크기를 원래 크기의 1/5로 줄였습니다.

[`pandas.Categorical`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.html#pandas.Categorical "(pandasref에서)")에 관한 자세한 내용은 [범주형 데이터](categorical.md#categorical)을, 모든 pandas dtype의 개요는 [dtypes](basics.md#basics-dtypes)를 참고하세요.

## 청크 나누기 사용하기

일부 작업은 큰 문제를 여러 개의 작은 문제로 나누는 청크 나누기로 달성할 수 있습니다. 개별 CSV 파일을 Parquet 파일로 변환하고 디렉터리의 각 파일에 대해 이를 반복하는 것이 그 예입니다. 각 청크가 메모리에 들어가기만 하면 메모리보다 훨씬 큰 데이터 집합을 다룰 수 있습니다.

참고

청크 나누기는 수행하는 연산이 청크 사이의 조정을 전혀 또는 거의 요구하지 않을 때 잘 동작합니다. 더 복잡한 작업 흐름에는 [다른 라이브러리를 사용하는 것](#scale-other-libraries)이 좋습니다.

디스크에 parquet 파일의 디렉터리로 이루어진 훨씬 더 큰 “논리적 데이터 집합”이 있다고 가정해 봅시다. 디렉터리의 각 파일은 전체 데이터 집합의 서로 다른 연도를 나타냅니다.

```ipython
In [26]: import glob

In [27]: import tempfile

In [28]: N = 12

In [29]: starts = [f"20{i:>02d}-01-01" for i in range(N)]

In [30]: ends = [f"20{i:>02d}-12-13" for i in range(N)]

In [31]: tmpdir = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)

In [32]: for i, (start, end) in enumerate(zip(starts, ends)):
   ....:     ts = make_timeseries(start=start, end=end, freq="1min", seed=i)
   ....:     ts.to_parquet(f"{tmpdir.name}/ts-{i:0>2d}.parquet")
   ....:
```

```python
tmpdir
├── ts-00.parquet
├── ts-01.parquet
├── ts-02.parquet
├── ts-03.parquet
├── ts-04.parquet
├── ts-05.parquet
├── ts-06.parquet
├── ts-07.parquet
├── ts-08.parquet
├── ts-09.parquet
├── ts-10.parquet
└── ts-11.parquet
```

이제 메모리 외부(out-of-core) [`pandas.Series.value_counts()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.value_counts.html#pandas.Series.value_counts "(pandasref에서)")를 구현해 봅시다. 이 작업 흐름의 최대 메모리 사용량은 가장 큰 단일 청크에, 이 시점까지의 고유한 값 개수를 저장하는 작은 series를 더한 것입니다. 각 개별 파일이 메모리에 들어가기만 하면 임의 크기의 데이터 집합에서 동작합니다.

```ipython
In [33]: %%time
   ....: files = glob.iglob(f"{tmpdir.name}/ts*.parquet")
   ....: counts = pd.Series(dtype=int)
   ....: for path in files:
   ....:     df = pd.read_parquet(path)
   ....:     counts = counts.add(df["name"].value_counts(), fill_value=0)
   ....: counts.astype(int)
   ....: 
CPU times: user 392 ms, sys: 71.7 ms, total: 463 ms
Wall time: 323 ms
Out[33]: 
name
Alice      1994645
Bob        1993692
Charlie    1994875
dtype: int64
```

[`pandas.read_csv()`](https://pandas.pydata.org/docs/reference/api/pandas.read_csv.html#pandas.read_csv "(pandasref에서)") 같은 일부 리더는 단일 파일을 읽을 때 `chunksize`를 제어하는 매개변수를 제공합니다.

수동으로 청크를 나누는 것은 지나치게 정교한 연산이 필요하지 않은 작업 흐름에 괜찮은 선택지입니다. [`pandas.DataFrame.groupby()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.groupby.html#pandas.DataFrame.groupby "(pandasref에서)") 같은 일부 연산은 청크별로 수행하기가 훨씬 어렵습니다. 이런 경우에는 이러한 메모리 외부 알고리즘을 대신 구현해 주는 다른 라이브러리로 바꾸는 것이 나을 수 있습니다.

## 다른 라이브러리 사용하기

pandas와 비슷한 API를 제공하고 pandas DataFrame과 잘 동작하며, 병렬 런타임, 분산 메모리, 클러스터링 등으로 대규모 데이터 집합의 처리와 분석을 확장할 수 있게 하는 다른 라이브러리들이 있습니다. 자세한 내용은 [생태계 페이지](https://pandas.pydata.org/community/ecosystem.html#out-of-core)에서 찾을 수 있습니다.
