<!-- 원문: https://pandas.pydata.org/docs/getting_started/comparison/comparison_with_sas.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# SAS와의 비교

이 페이지는 [SAS](https://en.wikipedia.org/wiki/SAS_(software))를 사용해 온 잠재적 사용자를 위해, 여러 SAS 연산을 pandas에서 어떻게 수행하는지 보여 줍니다.

pandas가 처음이라면 먼저 [10분 만에 배우는 pandas](../../user_guide/10min.md#min)를 읽어 라이브러리에 익숙해지는 것이 좋습니다.

관례에 따라 pandas와 NumPy를 다음과 같이 임포트합니다.

```ipython
In [1]: import pandas as pd

In [2]: import numpy as np
```

## 자료 구조

### 일반 용어 대응

| pandas | SAS |
| --- | --- |
| `DataFrame` | 데이터셋 |
| 열 | 변수 |
| 행 | 관측 |
| groupby | BY-그룹 |
| `NaN` | `.` |

### `DataFrame`

pandas의 `DataFrame`은 SAS 데이터셋과 유사합니다. 즉, 타입이 서로 다를 수 있는 레이블이 붙은 열을 가진 2차원 데이터 소스입니다. 이 문서에서 보겠지만, SAS의 `DATA` 단계를 사용해 데이터셋에 적용할 수 있는 거의 모든 연산은 pandas에서도 할 수 있습니다.

### `Series`

`Series`는 `DataFrame`의 열 하나를 나타내는 자료 구조입니다. SAS에는 단일 열을 위한 별도의 자료 구조가 없지만, 일반적으로 `Series`를 다루는 것은 `DATA` 단계에서 열을 참조하는 것과 유사합니다.

### `Index`

모든 `DataFrame`과 `Series`에는 데이터의 *행*에 붙는 레이블인 `Index`가 있습니다. SAS에는 정확히 대응하는 개념이 없습니다. 데이터셋의 행은 `DATA` 단계에서 접근할 수 있는 암시적 정수 인덱스(`_N_`)를 제외하면 사실상 레이블이 없습니다.

pandas에서도 인덱스를 지정하지 않으면 기본적으로 정수 인덱스가 사용됩니다(첫 번째 행 = 0, 두 번째 행 = 1 등). 레이블이 있는 `Index`나 `MultiIndex`를 사용하면 정교한 분석이 가능하고 궁극적으로 pandas에서 이해해야 할 중요한 부분이지만, 이 비교에서는 사실상 `Index`를 무시하고 `DataFrame`을 단순히 열의 모음으로 다루겠습니다. `Index`를 효과적으로 사용하는 방법에 관한 더 많은 내용은 [인덱싱 문서](../../user_guide/indexing.md#indexing)를 참고하세요.

### 사본과 제자리 연산

대부분의 pandas 연산은 `Series`/`DataFrame`의 사본을 반환합니다. 변경 사항을 “유지”하려면 새 변수에 할당하거나

> ```python
> sorted_df = df.sort_values("col1")
> ```

원래 변수를 덮어써야 합니다.

> ```python
> df = df.sort_values("col1")
> ```

참고

일부 메서드에는 `inplace=True`나 `copy=False` 키워드 인수가 있습니다.

```python
df.replace(5, inplace=True)
```

(`replace`를 포함한) 매우 적은 일부 메서드를 제외한 대부분의 메서드(예: `dropna`)에서 `inplace`와 `copy`를 사용 중단하고 제거하는 것에 관한 논의가 활발히 진행 중입니다. Copy-on-Write 맥락에서는 두 키워드 모두 더 이상 필요하지 않게 됩니다. 제안은 [여기](https://github.com/pandas-dev/pandas/pull/51466)에서 볼 수 있습니다.

## 데이터 입력 / 출력

### 값으로 DataFrame 만들기

SAS 데이터셋은 `datalines` 문 뒤에 데이터를 두고 열 이름을 지정해 특정 값으로 만들 수 있습니다.

```sas
data df;
    input x y;
    datalines;
    1 2
    3 4
    5 6
    ;
run;
```

pandas `DataFrame`은 여러 가지 방법으로 만들 수 있지만, 값이 적을 때는 키가 열 이름이고 값이 데이터인 Python 딕셔너리로 지정하는 것이 편리한 경우가 많습니다.

```ipython
In [1]: df = pd.DataFrame({"x": [1, 3, 5], "y": [2, 4, 6]})

In [2]: df
Out[2]: 
   x  y
0  1  2
1  3  4
2  5  6
```

### 외부 데이터 읽기

SAS처럼 pandas도 여러 형식에서 데이터를 읽어 들이는 유틸리티를 제공합니다. 다음의 많은 예제에서는 pandas 테스트에 있는 `tips` 데이터셋([csv](https://raw.githubusercontent.com/pandas-dev/pandas/main/pandas/tests/io/data/csv/tips.csv))을 사용합니다.

SAS는 csv 데이터를 데이터셋으로 읽어 들이는 `PROC IMPORT`를 제공합니다.

```sas
proc import datafile='tips.csv' dbms=csv out=tips replace;
    getnames=yes;
run;
```

pandas의 메서드는 [`read_csv()`](https://pandas.pydata.org/docs/reference/api/pandas.read_csv.html#pandas.read_csv "(pandasref에서)")이며 비슷하게 동작합니다.

```ipython
In [3]: url = (
   ...:     "https://raw.githubusercontent.com/pandas-dev/"
   ...:     "pandas/main/pandas/tests/io/data/csv/tips.csv"
   ...: )
   ...: 

In [4]: tips = pd.read_csv(url)

In [5]: tips
Out[5]: 
     total_bill   tip     sex smoker   day    time  size
0         16.99  1.01  Female     No   Sun  Dinner     2
1         10.34  1.66    Male     No   Sun  Dinner     3
2         21.01  3.50    Male     No   Sun  Dinner     3
3         23.68  3.31    Male     No   Sun  Dinner     2
4         24.59  3.61  Female     No   Sun  Dinner     4
..          ...   ...     ...    ...   ...     ...   ...
239       29.03  5.92    Male     No   Sat  Dinner     3
240       27.18  2.00  Female    Yes   Sat  Dinner     2
241       22.67  2.00    Male    Yes   Sat  Dinner     2
242       17.82  1.75    Male     No   Sat  Dinner     2
243       18.78  3.00  Female     No  Thur  Dinner     2

[244 rows x 7 columns]
```

`PROC IMPORT`처럼 `read_csv`도 데이터를 어떻게 파싱할지 지정하는 여러 매개변수를 받을 수 있습니다. 예를 들어 데이터가 탭으로 구분되어 있고 열 이름이 없다면 pandas 명령은 다음과 같습니다.

```python
tips = pd.read_csv("tips.csv", sep="\t", header=None)

# alternatively, read_table is an alias to read_csv with tab delimiter
tips = pd.read_table("tips.csv", header=None)
```

텍스트/csv 외에도 pandas는 Excel, HDF5, SQL 데이터베이스 등 다양한 데이터 형식을 지원합니다. 이들은 모두 `pd.read_*` 함수로 읽습니다. 자세한 내용은 [입출력 문서](../../user_guide/io.md#io)를 참고하세요.

### 출력 제한하기

기본적으로 pandas는 큰 `DataFrame`의 출력을 잘라 처음과 마지막 행만 보여 줍니다. 이는 [pandas 옵션을 변경](../../user_guide/options.md#options)하거나 [`DataFrame.head()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.head.html#pandas.DataFrame.head "(pandasref에서)") 또는 [`DataFrame.tail()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.tail.html#pandas.DataFrame.tail "(pandasref에서)")을 사용해 바꿀 수 있습니다.

```ipython
In [1]: tips.head(5)
Out[1]: 
   total_bill   tip     sex smoker  day    time  size
0       16.99  1.01  Female     No  Sun  Dinner     2
1       10.34  1.66    Male     No  Sun  Dinner     3
2       21.01  3.50    Male     No  Sun  Dinner     3
3       23.68  3.31    Male     No  Sun  Dinner     2
4       24.59  3.61  Female     No  Sun  Dinner     4
```

SAS에서 대응하는 코드는 다음과 같습니다.

```sas
proc print data=df(obs=5);
run;
```

### 데이터 내보내기

SAS에서 `PROC IMPORT`의 반대는 `PROC EXPORT`입니다

```sas
proc export data=tips outfile='tips2.csv' dbms=csv;
run;
```

마찬가지로 pandas에서 `read_csv`의 반대는 [`to_csv()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_csv.html#pandas.DataFrame.to_csv "(pandasref에서)")이며, 다른 데이터 형식도 비슷한 api를 따릅니다.

```python
tips.to_csv("tips2.csv")
```

## 데이터 연산

### 열에 대한 연산

`DATA` 단계에서는 새 열이나 기존 열에 임의의 수학 표현식을 사용할 수 있습니다.

```sas
data tips;
    set tips;
    total_bill = total_bill - 2;
    new_bill = total_bill / 2;
run;
```

pandas는 `DataFrame`의 개별 `Series`를 지정하는 방식으로 벡터화 연산을 제공합니다. 새 열도 같은 방법으로 할당할 수 있습니다. [`DataFrame.drop()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.drop.html#pandas.DataFrame.drop "(pandasref에서)") 메서드는 `DataFrame`에서 열을 삭제합니다.

```ipython
In [1]: tips["total_bill"] = tips["total_bill"] - 2

In [2]: tips["new_bill"] = tips["total_bill"] / 2

In [3]: tips
Out[3]: 
     total_bill   tip     sex smoker   day    time  size  new_bill
0         14.99  1.01  Female     No   Sun  Dinner     2     7.495
1          8.34  1.66    Male     No   Sun  Dinner     3     4.170
2         19.01  3.50    Male     No   Sun  Dinner     3     9.505
3         21.68  3.31    Male     No   Sun  Dinner     2    10.840
4         22.59  3.61  Female     No   Sun  Dinner     4    11.295
..          ...   ...     ...    ...   ...     ...   ...       ...
239       27.03  5.92    Male     No   Sat  Dinner     3    13.515
240       25.18  2.00  Female    Yes   Sat  Dinner     2    12.590
241       20.67  2.00    Male    Yes   Sat  Dinner     2    10.335
242       15.82  1.75    Male     No   Sat  Dinner     2     7.910
243       16.78  3.00  Female     No  Thur  Dinner     2     8.390

[244 rows x 8 columns]

In [4]: tips = tips.drop("new_bill", axis=1)
```

### 필터링

SAS에서 필터링은 하나 이상의 열에 `if`나 `where` 문을 사용해 수행합니다.

```sas
data tips;
    set tips;
    if total_bill > 10;
run;

data tips;
    set tips;
    where total_bill > 10;
    /* equivalent in this case - where happens before the
       DATA step begins and can also be used in PROC statements */
run;
```

DataFrame은 여러 방법으로 필터링할 수 있으며, 그중 가장 직관적인 방법은 [불리언 인덱싱](../../user_guide/indexing.md#indexing-boolean)을 사용하는 것입니다.

```ipython
In [1]: tips[tips["total_bill"] > 10]
Out[1]: 
     total_bill   tip     sex smoker   day    time  size
0         14.99  1.01  Female     No   Sun  Dinner     2
2         19.01  3.50    Male     No   Sun  Dinner     3
3         21.68  3.31    Male     No   Sun  Dinner     2
4         22.59  3.61  Female     No   Sun  Dinner     4
5         23.29  4.71    Male     No   Sun  Dinner     4
..          ...   ...     ...    ...   ...     ...   ...
239       27.03  5.92    Male     No   Sat  Dinner     3
240       25.18  2.00  Female    Yes   Sat  Dinner     2
241       20.67  2.00    Male    Yes   Sat  Dinner     2
242       15.82  1.75    Male     No   Sat  Dinner     2
243       16.78  3.00  Female     No  Thur  Dinner     2

[204 rows x 7 columns]
```

위 문장은 단순히 `True`/`False` 객체의 `Series`를 DataFrame에 전달해 `True`인 모든 행을 반환합니다.

```ipython
In [2]: is_dinner = tips["time"] == "Dinner"

In [3]: is_dinner
Out[3]: 
0      True
1      True
2      True
3      True
4      True
       ... 
239    True
240    True
241    True
242    True
243    True
Name: time, Length: 244, dtype: bool

In [4]: is_dinner.value_counts()
Out[4]: 
time
True     176
False     68
Name: count, dtype: int64

In [5]: tips[is_dinner]
Out[5]: 
     total_bill   tip     sex smoker   day    time  size
0         14.99  1.01  Female     No   Sun  Dinner     2
1          8.34  1.66    Male     No   Sun  Dinner     3
2         19.01  3.50    Male     No   Sun  Dinner     3
3         21.68  3.31    Male     No   Sun  Dinner     2
4         22.59  3.61  Female     No   Sun  Dinner     4
..          ...   ...     ...    ...   ...     ...   ...
239       27.03  5.92    Male     No   Sat  Dinner     3
240       25.18  2.00  Female    Yes   Sat  Dinner     2
241       20.67  2.00    Male    Yes   Sat  Dinner     2
242       15.82  1.75    Male     No   Sat  Dinner     2
243       16.78  3.00  Female     No  Thur  Dinner     2

[176 rows x 7 columns]
```

### if/then 논리

SAS에서는 if/then 논리로 새 열을 만들 수 있습니다.

```sas
data tips;
    set tips;
    format bucket $4.;

    if total_bill < 10 then bucket = 'low';
    else bucket = 'high';
run;
```

pandas에서는 `numpy`의 `where` 메서드로 같은 연산을 할 수 있습니다.

```ipython
In [1]: tips["bucket"] = np.where(tips["total_bill"] < 10, "low", "high")

In [2]: tips
Out[2]: 
     total_bill   tip     sex smoker   day    time  size bucket
0         14.99  1.01  Female     No   Sun  Dinner     2   high
1          8.34  1.66    Male     No   Sun  Dinner     3    low
2         19.01  3.50    Male     No   Sun  Dinner     3   high
3         21.68  3.31    Male     No   Sun  Dinner     2   high
4         22.59  3.61  Female     No   Sun  Dinner     4   high
..          ...   ...     ...    ...   ...     ...   ...    ...
239       27.03  5.92    Male     No   Sat  Dinner     3   high
240       25.18  2.00  Female    Yes   Sat  Dinner     2   high
241       20.67  2.00    Male    Yes   Sat  Dinner     2   high
242       15.82  1.75    Male     No   Sat  Dinner     2   high
243       16.78  3.00  Female     No  Thur  Dinner     2   high

[244 rows x 8 columns]
```

### 날짜 기능

SAS는 date/datetime 열에 연산을 수행하는 다양한 함수를 제공합니다.

```sas
data tips;
    set tips;
    format date1 date2 date1_plusmonth mmddyy10.;
    date1 = mdy(1, 15, 2013);
    date2 = mdy(2, 15, 2015);
    date1_year = year(date1);
    date2_month = month(date2);
    * shift date to beginning of next interval;
    date1_next = intnx('MONTH', date1, 1);
    * count intervals between dates;
    months_between = intck('MONTH', date1, date2);
run;
```

대응하는 pandas 연산은 아래와 같습니다. 이 함수들 외에도 pandas는 Base SAS에 없는 다른 시계열 기능(리샘플링, 사용자 지정 오프셋 등)을 지원합니다. 자세한 내용은 [시계열 문서](../../user_guide/timeseries.md#timeseries)를 참고하세요.

```ipython
In [1]: tips["date1"] = pd.Timestamp("2013-01-15")

In [2]: tips["date2"] = pd.Timestamp("2015-02-15")

In [3]: tips["date1_year"] = tips["date1"].dt.year

In [4]: tips["date2_month"] = tips["date2"].dt.month

In [5]: tips["date1_next"] = tips["date1"] + pd.offsets.MonthBegin()

In [6]: tips["months_between"] = tips["date2"].dt.to_period("M") - tips[
   ...:     "date1"
   ...: ].dt.to_period("M")
   ...: 

In [7]: tips[
   ...:     ["date1", "date2", "date1_year", "date2_month", "date1_next", "months_between"]
   ...: ]
   ...: 
Out[7]: 
         date1      date2  date1_year  date2_month date1_next    months_between
0   2013-01-15 2015-02-15        2013            2 2013-02-01  <25 * MonthEnds>
1   2013-01-15 2015-02-15        2013            2 2013-02-01  <25 * MonthEnds>
2   2013-01-15 2015-02-15        2013            2 2013-02-01  <25 * MonthEnds>
3   2013-01-15 2015-02-15        2013            2 2013-02-01  <25 * MonthEnds>
4   2013-01-15 2015-02-15        2013            2 2013-02-01  <25 * MonthEnds>
..         ...        ...         ...          ...        ...               ...
239 2013-01-15 2015-02-15        2013            2 2013-02-01  <25 * MonthEnds>
240 2013-01-15 2015-02-15        2013            2 2013-02-01  <25 * MonthEnds>
241 2013-01-15 2015-02-15        2013            2 2013-02-01  <25 * MonthEnds>
242 2013-01-15 2015-02-15        2013            2 2013-02-01  <25 * MonthEnds>
243 2013-01-15 2015-02-15        2013            2 2013-02-01  <25 * MonthEnds>

[244 rows x 6 columns]
```

### 열 선택

SAS는 `DATA` 단계에서 열을 선택하고, 삭제하고, 이름을 바꾸는 키워드를 제공합니다.

```sas
data tips;
    set tips;
    keep sex total_bill tip;
run;

data tips;
    set tips;
    drop sex;
run;

data tips;
    set tips;
    rename total_bill=total_bill_2;
run;
```

같은 연산을 pandas로 나타내면 아래와 같습니다.

#### 특정 열 유지하기

```ipython
In [1]: tips[["sex", "total_bill", "tip"]]
Out[1]: 
        sex  total_bill   tip
0    Female       14.99  1.01
1      Male        8.34  1.66
2      Male       19.01  3.50
3      Male       21.68  3.31
4    Female       22.59  3.61
..      ...         ...   ...
239    Male       27.03  5.92
240  Female       25.18  2.00
241    Male       20.67  2.00
242    Male       15.82  1.75
243  Female       16.78  3.00

[244 rows x 3 columns]
```

#### 열 삭제하기

```ipython
In [2]: tips.drop("sex", axis=1)
Out[2]: 
     total_bill   tip smoker   day    time  size
0         14.99  1.01     No   Sun  Dinner     2
1          8.34  1.66     No   Sun  Dinner     3
2         19.01  3.50     No   Sun  Dinner     3
3         21.68  3.31     No   Sun  Dinner     2
4         22.59  3.61     No   Sun  Dinner     4
..          ...   ...    ...   ...     ...   ...
239       27.03  5.92     No   Sat  Dinner     3
240       25.18  2.00    Yes   Sat  Dinner     2
241       20.67  2.00    Yes   Sat  Dinner     2
242       15.82  1.75     No   Sat  Dinner     2
243       16.78  3.00     No  Thur  Dinner     2

[244 rows x 6 columns]
```

#### 열 이름 바꾸기

```ipython
In [3]: tips.rename(columns={"total_bill": "total_bill_2"})
Out[3]: 
     total_bill_2   tip     sex smoker   day    time  size
0           14.99  1.01  Female     No   Sun  Dinner     2
1            8.34  1.66    Male     No   Sun  Dinner     3
2           19.01  3.50    Male     No   Sun  Dinner     3
3           21.68  3.31    Male     No   Sun  Dinner     2
4           22.59  3.61  Female     No   Sun  Dinner     4
..            ...   ...     ...    ...   ...     ...   ...
239         27.03  5.92    Male     No   Sat  Dinner     3
240         25.18  2.00  Female    Yes   Sat  Dinner     2
241         20.67  2.00    Male    Yes   Sat  Dinner     2
242         15.82  1.75    Male     No   Sat  Dinner     2
243         16.78  3.00  Female     No  Thur  Dinner     2

[244 rows x 7 columns]
```

### 값으로 정렬하기

SAS에서 정렬은 `PROC SORT`로 수행합니다

```sas
proc sort data=tips;
    by sex total_bill;
run;
```

pandas에는 정렬 기준 열의 리스트를 받는 [`DataFrame.sort_values()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.sort_values.html#pandas.DataFrame.sort_values "(pandasref에서)") 메서드가 있습니다.

```ipython
In [1]: tips = tips.sort_values(["sex", "total_bill"])

In [2]: tips
Out[2]: 
     total_bill    tip     sex smoker   day    time  size
67         1.07   1.00  Female    Yes   Sat  Dinner     1
92         3.75   1.00  Female    Yes   Fri  Dinner     2
111        5.25   1.00  Female     No   Sat  Dinner     1
145        6.35   1.50  Female     No  Thur   Lunch     2
135        6.51   1.25  Female     No  Thur   Lunch     2
..          ...    ...     ...    ...   ...     ...   ...
182       43.35   3.50    Male    Yes   Sun  Dinner     3
156       46.17   5.00    Male     No   Sun  Dinner     6
59        46.27   6.73    Male     No   Sat  Dinner     4
212       46.33   9.00    Male     No   Sat  Dinner     4
170       48.81  10.00    Male    Yes   Sat  Dinner     3

[244 rows x 7 columns]
```

## 문자열 처리

### 문자열의 길이 구하기

SAS는 [LENGTHN](https://support.sas.com/documentation/cdl/en/lrdict/64316/HTML/default/viewer.htm#a002284668.htm)과 [LENGTHC](https://support.sas.com/documentation/cdl/en/lrdict/64316/HTML/default/viewer.htm#a002283942.htm) 함수로 문자열의 길이를 구합니다. `LENGTHN`은 뒤쪽 공백을 제외하고 `LENGTHC`는 뒤쪽 공백을 포함합니다.

```sas
data _null_;
set tips;
put(LENGTHN(time));
put(LENGTHC(time));
run;
```

[`Series.str.len()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.len.html#pandas.Series.str.len "(pandasref에서)")으로 문자열의 길이를 구할 수 있습니다. Python 3에서 모든 문자열은 유니코드 문자열입니다. `len`은 뒤쪽 공백을 포함합니다. 뒤쪽 공백을 제외하려면 `len`과 `rstrip`을 함께 사용하세요.

```ipython
In [1]: tips["time"].str.len()
Out[1]: 
67     6
92     6
111    6
145    5
135    5
      ..
182    6
156    6
59     6
212    6
170    6
Name: time, Length: 244, dtype: int64

In [2]: tips["time"].str.rstrip().str.len()
Out[2]: 
67     6
92     6
111    6
145    5
135    5
      ..
182    6
156    6
59     6
212    6
170    6
Name: time, Length: 244, dtype: int64
```

### 부분 문자열의 위치 찾기

SAS는 [FINDW](https://support.sas.com/documentation/cdl/en/lrdict/64316/HTML/default/viewer.htm#a002978282.htm) 함수로 문자열에서 문자의 위치를 구합니다. `FINDW`는 첫 번째 인수로 정의된 문자열을 받아, 두 번째 인수로 제공한 부분 문자열이 처음 나타나는 위치를 찾습니다.

```sas
data _null_;
set tips;
put(FINDW(sex,'ale'));
run;
```

[`Series.str.find()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.find.html#pandas.Series.str.find "(pandasref에서)") 메서드로 문자열 열에서 문자의 위치를 찾을 수 있습니다. `find`는 부분 문자열이 처음 나타나는 위치를 찾습니다. 부분 문자열이 발견되면 그 위치를 반환하고, 발견되지 않으면 `-1`을 반환합니다. Python 인덱스는 0부터 시작한다는 점에 유의하세요.

```ipython
In [1]: tips["sex"].str.find("ale")
Out[1]: 
67     3
92     3
111    3
145    3
135    3
      ..
182    1
156    1
59     1
212    1
170    1
Name: sex, Length: 244, dtype: int64
```

### 위치로 부분 문자열 추출하기

SAS는 [SUBSTR](https://support.sas.com/documentation/cdl/en/imlug/66845/HTML/default/viewer.htm#imlug_langref_sect455.htm) 함수로 위치를 기준으로 문자열에서 부분 문자열을 추출합니다.

```sas
data _null_;
set tips;
put(substr(sex,1,1));
run;
```

pandas에서는 `[]` 표기법을 사용해 위치로 문자열에서 부분 문자열을 추출할 수 있습니다. Python 인덱스는 0부터 시작한다는 점에 유의하세요.

```ipython
In [1]: tips["sex"].str[0:1]
Out[1]: 
67     F
92     F
111    F
145    F
135    F
      ..
182    M
156    M
59     M
212    M
170    M
Name: sex, Length: 244, dtype: str
```

### n번째 단어 추출하기

SAS의 [SCAN](https://support.sas.com/documentation/cdl/en/lrdict/64316/HTML/default/viewer.htm#a000214639.htm) 함수는 문자열에서 n번째 단어를 반환합니다. 첫 번째 인수는 파싱할 문자열이고 두 번째 인수는 추출할 단어를 지정합니다.

```sas
data firstlast;
input String $60.;
First_Name = scan(string, 1);
Last_Name = scan(string, -1);
datalines2;
John Smith;
Jane Cook;
;;;
run;
```

pandas에서 단어를 추출하는 가장 간단한 방법은 문자열을 공백으로 나눈 다음 인덱스로 단어를 참조하는 것입니다. 필요하다면 더 강력한 방법도 있습니다.

```ipython
In [1]: firstlast = pd.DataFrame({"String": ["John Smith", "Jane Cook"]})

In [2]: firstlast["First_Name"] = firstlast["String"].str.split(" ", expand=True)[0]

In [3]: firstlast["Last_Name"] = firstlast["String"].str.rsplit(" ", expand=True)[1]

In [4]: firstlast
Out[4]: 
       String First_Name Last_Name
0  John Smith       John     Smith
1   Jane Cook       Jane      Cook
```

### 대소문자 바꾸기

SAS의 [UPCASE](https://support.sas.com/documentation/cdl/en/lrdict/64316/HTML/default/viewer.htm#a000245965.htm), [LOWCASE](https://support.sas.com/documentation/cdl/en/lrdict/64316/HTML/default/viewer.htm#a000245912.htm), [PROPCASE](https://support.sas.com/documentation/cdl/en/lrdict/64316/HTML/default/a002598106.htm) 함수는 인수의 대소문자를 바꿉니다.

```sas
data firstlast;
input String $60.;
string_up = UPCASE(string);
string_low = LOWCASE(string);
string_prop = PROPCASE(string);
datalines2;
John Smith;
Jane Cook;
;;;
run;
```

대응하는 pandas 메서드는 [`Series.str.upper()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.upper.html#pandas.Series.str.upper "(pandasref에서)"), [`Series.str.lower()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.lower.html#pandas.Series.str.lower "(pandasref에서)"), [`Series.str.title()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.title.html#pandas.Series.str.title "(pandasref에서)")입니다.

```ipython
In [1]: firstlast = pd.DataFrame({"string": ["John Smith", "Jane Cook"]})

In [2]: firstlast["upper"] = firstlast["string"].str.upper()

In [3]: firstlast["lower"] = firstlast["string"].str.lower()

In [4]: firstlast["title"] = firstlast["string"].str.title()

In [5]: firstlast
Out[5]: 
       string       upper       lower       title
0  John Smith  JOHN SMITH  john smith  John Smith
1   Jane Cook   JANE COOK   jane cook   Jane Cook
```

## 병합

병합 예제에서는 다음 테이블을 사용합니다.

```ipython
In [1]: df1 = pd.DataFrame({"key": ["A", "B", "C", "D"], "value": np.random.randn(4)})

In [2]: df1
Out[2]: 
  key     value
0   A  0.469112
1   B -0.282863
2   C -1.509059
3   D -1.135632

In [3]: df2 = pd.DataFrame({"key": ["B", "D", "D", "E"], "value": np.random.randn(4)})

In [4]: df2
Out[4]: 
  key     value
0   B  1.212112
1   D -0.173215
2   D  0.119209
3   E -1.044236
```

SAS에서는 병합하기 전에 데이터를 명시적으로 정렬해야 합니다. `in=` 더미 변수를 사용해 한쪽 또는 양쪽 입력 프레임에서 일치하는 항목이 있었는지 추적하는 방법으로 여러 종류의 조인을 수행합니다.

```sas
proc sort data=df1;
    by key;
run;

proc sort data=df2;
    by key;
run;

data left_join inner_join right_join outer_join;
    merge df1(in=a) df2(in=b);

    if a and b then output inner_join;
    if a then output left_join;
    if b then output right_join;
    if a or b then output outer_join;
run;
```

pandas DataFrame에는 비슷한 기능을 제공하는 [`merge()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.merge.html#pandas.DataFrame.merge "(pandasref에서)") 메서드가 있습니다. 데이터를 미리 정렬할 필요가 없으며, 여러 조인 종류는 `how` 키워드로 수행합니다.

```ipython
In [1]: inner_join = df1.merge(df2, on=["key"], how="inner")

In [2]: inner_join
Out[2]: 
  key   value_x   value_y
0   B -0.282863  1.212112
1   D -1.135632 -0.173215
2   D -1.135632  0.119209

In [3]: left_join = df1.merge(df2, on=["key"], how="left")

In [4]: left_join
Out[4]: 
  key   value_x   value_y
0   A  0.469112       NaN
1   B -0.282863  1.212112
2   C -1.509059       NaN
3   D -1.135632 -0.173215
4   D -1.135632  0.119209

In [5]: right_join = df1.merge(df2, on=["key"], how="right")

In [6]: right_join
Out[6]: 
  key   value_x   value_y
0   B -0.282863  1.212112
1   D -1.135632 -0.173215
2   D -1.135632  0.119209
3   E       NaN -1.044236

In [7]: outer_join = df1.merge(df2, on=["key"], how="outer")

In [8]: outer_join
Out[8]: 
  key   value_x   value_y
0   A  0.469112       NaN
1   B -0.282863  1.212112
2   C -1.509059       NaN
3   D -1.135632 -0.173215
4   D -1.135632  0.119209
5   E       NaN -1.044236
```

## 결측 데이터

pandas와 SAS에는 모두 결측 데이터를 나타내는 표현이 있습니다.

pandas는 결측 데이터를 특수한 부동소수점 값 `NaN`(숫자가 아님)으로 나타냅니다. 의미의 많은 부분이 같습니다. 예를 들어 결측 데이터는 숫자 연산을 통해 전파되고, 집계에서는 기본적으로 무시됩니다.

```ipython
In [1]: outer_join
Out[1]: 
  key   value_x   value_y
0   A  0.469112       NaN
1   B -0.282863  1.212112
2   C -1.509059       NaN
3   D -1.135632 -0.173215
4   D -1.135632  0.119209
5   E       NaN -1.044236

In [2]: outer_join["value_x"] + outer_join["value_y"]
Out[2]: 
0         NaN
1    0.929249
2         NaN
3   -1.308847
4   -1.016424
5         NaN
dtype: float64

In [3]: outer_join["value_x"].sum()
Out[3]: np.float64(-3.5940742896293765)
```

한 가지 차이점은 결측 데이터를 그 센티널 값과 비교할 수 없다는 것입니다. 예를 들어 SAS에서는 다음과 같이 결측값을 필터링할 수 있습니다.

```sas
data outer_join_nulls;
    set outer_join;
    if value_x = .;
run;

data outer_join_no_nulls;
    set outer_join;
    if value_x ^= .;
run;
```

pandas에서는 [`Series.isna()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.isna.html#pandas.Series.isna "(pandasref에서)")와 [`Series.notna()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.notna.html#pandas.Series.notna "(pandasref에서)")를 사용해 행을 필터링할 수 있습니다.

```ipython
In [1]: outer_join[outer_join["value_x"].isna()]
Out[1]: 
  key  value_x   value_y
5   E      NaN -1.044236

In [2]: outer_join[outer_join["value_x"].notna()]
Out[2]: 
  key   value_x   value_y
0   A  0.469112       NaN
1   B -0.282863  1.212112
2   C -1.509059       NaN
3   D -1.135632 -0.173215
4   D -1.135632  0.119209
```

pandas는 [결측 데이터를 다루는 다양한 메서드](../../user_guide/missing_data.md#missing-data)를 제공합니다. 몇 가지 예는 다음과 같습니다.

### 결측값이 있는 행 삭제하기

```ipython
In [3]: outer_join.dropna()
Out[3]: 
  key   value_x   value_y
1   B -0.282863  1.212112
3   D -1.135632 -0.173215
4   D -1.135632  0.119209
```

### 이전 행에서 앞으로 채우기

```ipython
In [4]: outer_join.ffill()
Out[4]: 
  key   value_x   value_y
0   A  0.469112       NaN
1   B -0.282863  1.212112
2   C -1.509059  1.212112
3   D -1.135632 -0.173215
4   D -1.135632  0.119209
5   E -1.135632 -1.044236
```

### 결측값을 지정한 값으로 바꾸기

평균 사용:

```ipython
In [5]: outer_join["value_x"].fillna(outer_join["value_x"].mean())
Out[5]: 
0    0.469112
1   -0.282863
2   -1.509059
3   -1.135632
4   -1.135632
5   -0.718815
Name: value_x, dtype: float64
```

## GroupBy

### 집계

SAS의 `PROC SUMMARY`를 사용하면 하나 이상의 키 변수로 그룹화하고 숫자 열에 대해 집계를 계산할 수 있습니다.

```sas
proc summary data=tips nway;
    class sex smoker;
    var total_bill tip;
    output out=tips_summed sum=;
run;
```

pandas는 비슷한 집계를 할 수 있는 유연한 `groupby` 메커니즘을 제공합니다. 자세한 내용과 예제는 [groupby 문서](../../user_guide/groupby.md#groupby)를 참고하세요.

```ipython
In [1]: tips_summed = tips.groupby(["sex", "smoker"])[["total_bill", "tip"]].sum()

In [2]: tips_summed
Out[2]: 
               total_bill     tip
sex    smoker                    
Female No          869.68  149.77
       Yes         527.27   96.74
Male   No         1725.75  302.00
       Yes        1217.07  183.07
```

### 변환

SAS에서 그룹 집계를 원래 프레임과 함께 사용해야 한다면 다시 병합해야 합니다. 예를 들어 흡연자 그룹별로 각 관측에서 평균을 빼는 경우입니다.

```sas
proc summary data=tips missing nway;
    class smoker;
    var total_bill;
    output out=smoker_means mean(total_bill)=group_bill;
run;

proc sort data=tips;
    by smoker;
run;

data tips;
    merge tips(in=a) smoker_means(in=b);
    by smoker;
    adj_total_bill = total_bill - group_bill;
    if a and b;
run;
```

pandas는 이러한 종류의 연산을 하나의 연산으로 간결하게 표현할 수 있는 [변환](../../user_guide/groupby.md#groupby-transform) 메커니즘을 제공합니다.

```ipython
In [1]: gb = tips.groupby("smoker")["total_bill"]

In [2]: tips["adj_total_bill"] = tips["total_bill"] - gb.transform("mean")

In [3]: tips
Out[3]: 
     total_bill    tip     sex smoker   day    time  size  adj_total_bill
67         1.07   1.00  Female    Yes   Sat  Dinner     1      -17.686344
92         3.75   1.00  Female    Yes   Fri  Dinner     2      -15.006344
111        5.25   1.00  Female     No   Sat  Dinner     1      -11.938278
145        6.35   1.50  Female     No  Thur   Lunch     2      -10.838278
135        6.51   1.25  Female     No  Thur   Lunch     2      -10.678278
..          ...    ...     ...    ...   ...     ...   ...             ...
182       43.35   3.50    Male    Yes   Sun  Dinner     3       24.593656
156       46.17   5.00    Male     No   Sun  Dinner     6       28.981722
59        46.27   6.73    Male     No   Sat  Dinner     4       29.081722
212       46.33   9.00    Male     No   Sat  Dinner     4       29.141722
170       48.81  10.00    Male    Yes   Sat  Dinner     3       30.053656

[244 rows x 8 columns]
```

### 그룹별 처리

집계 외에도 pandas `groupby`를 사용해 SAS의 다른 그룹별 처리를 대부분 재현할 수 있습니다. 예를 들어 다음 `DATA` 단계는 성별/흡연자 그룹별로 데이터를 읽고 각 그룹의 첫 번째 항목만 필터링합니다.

```sas
proc sort data=tips;
   by sex smoker;
run;

data tips_first;
    set tips;
    by sex smoker;
    if FIRST.sex or FIRST.smoker then output;
run;
```

pandas에서는 다음과 같이 작성합니다.

```ipython
In [4]: tips.groupby(["sex", "smoker"]).first()
Out[4]: 
               total_bill   tip   day    time  size  adj_total_bill
sex    smoker                                                      
Female No            5.25  1.00   Sat  Dinner     1      -11.938278
       Yes           1.07  1.00   Sat  Dinner     1      -17.686344
Male   No            5.51  2.00  Thur   Lunch     2      -11.678278
       Yes           5.25  5.15   Sun  Dinner     2      -13.506344
```

## 그 밖의 고려 사항

### 디스크와 메모리

SAS 데이터셋은 디스크에 존재하지만 pandas는 메모리에서만 동작합니다. 따라서 pandas에 불러올 수 있는 데이터의 크기는 컴퓨터의 메모리에 의해 제한되지만, 그 데이터에 대한 연산은 더 빠를 수 있습니다.

메모리 외부(out of core) 처리가 필요하다면 디스크에 있는 `DataFrame`에 대해 pandas 기능의 일부를 제공하는 [dask.dataframe](https://docs.dask.org/en/latest/dataframe.html) 라이브러리(현재 개발 중)가 한 가지 방법입니다

### 데이터 상호 운용

pandas는 XPORT나 SAS7BDAT 바이너리 형식으로 저장된 SAS 데이터를 읽을 수 있는 [`read_sas()`](https://pandas.pydata.org/docs/reference/api/pandas.read_sas.html#pandas.read_sas "(pandasref에서)") 메서드를 제공합니다.

```sas
libname xportout xport 'transport-file.xpt';
data xportout.tips;
    set tips(rename=(total_bill=tbill));
    * xport variable names limited to 6 characters;
run;
```

```python
df = pd.read_sas("transport-file.xpt")
df = pd.read_sas("binary-file.sas7bdat")
```

파일 형식을 직접 지정할 수도 있습니다. 기본적으로 pandas는 확장자를 바탕으로 파일 형식을 추론하려고 합니다.

```python
df = pd.read_sas("transport-file.xpt", format="xport")
df = pd.read_sas("binary-file.sas7bdat", format="sas7bdat")
```

XPORT는 비교적 제한적인 형식이며, 이 형식의 파싱은 다른 일부 pandas 리더만큼 최적화되어 있지 않습니다. SAS와 pandas 사이에서 데이터를 주고받는 다른 방법은 csv로 직렬화하는 것입니다.

```ipython
# version 0.17, 10M rows

In [8]: %time df = pd.read_sas('big.xpt')
Wall time: 14.6 s

In [9]: %time df = pd.read_csv('big.csv')
Wall time: 4.86 s
```
