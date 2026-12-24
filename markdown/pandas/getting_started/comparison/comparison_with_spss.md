<!-- 원문: https://pandas.pydata.org/docs/getting_started/comparison/comparison_with_spss.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# SPSS와의 비교

이 페이지는 [SPSS](https://www.ibm.com/spss)를 사용해 온 잠재적 사용자를 위해, 여러 SPSS 연산을 pandas로 어떻게 수행하는지 보여 줍니다.

pandas가 처음이라면 먼저 [10분 만에 배우는 pandas](../../user_guide/10min.md#min)를 읽어 라이브러리에 익숙해지는 것이 좋습니다.

관례에 따라 pandas와 NumPy를 다음과 같이 임포트합니다.

```ipython
In [1]: import pandas as pd

In [2]: import numpy as np
```

## 자료 구조

### 일반 용어 대응

| pandas | SPSS |
| --- | --- |
| [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") | 데이터 파일 |
| 열 | 변수 |
| 행 | 케이스 |
| groupby | 파일 분할 |
| `NaN` | 시스템 결측 |

### [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")

pandas의 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")은 SPSS 데이터 파일과 유사합니다. 즉, 타입이 서로 다를 수 있는 레이블이 붙은 열을 가진 2차원 데이터 소스입니다. 이 문서에서 보겠지만, SPSS에서 수행할 수 있는 거의 모든 연산은 pandas에서도 할 수 있습니다.

### [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")

[`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 열 하나를 나타내는 자료 구조입니다. SPSS에는 단일 변수를 위한 별도의 자료 구조가 없지만, 일반적으로 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")를 다루는 것은 SPSS에서 변수를 다루는 것과 유사합니다.

### [`Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html#pandas.Index "(pandasref에서)")

모든 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")과 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")에는 데이터의 *행*에 붙는 레이블인 [`Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html#pandas.Index "(pandasref에서)")가 있습니다. SPSS에서는 케이스에 1부터 순서대로 번호가 매겨질 뿐이므로 정확히 대응하는 것이 없습니다. pandas에서 인덱스를 지정하지 않으면 기본적으로 [`RangeIndex`](https://pandas.pydata.org/docs/reference/api/pandas.RangeIndex.html#pandas.RangeIndex "(pandasref에서)")가 사용됩니다(첫 번째 행 = 0, 두 번째 행 = 1 등).

레이블이 있는 [`Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html#pandas.Index "(pandasref에서)")나 [`MultiIndex`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.html#pandas.MultiIndex "(pandasref에서)")를 사용하면 정교한 분석이 가능하고 궁극적으로 pandas에서 이해해야 할 중요한 부분이지만, 이 비교에서는 사실상 [`Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html#pandas.Index "(pandasref에서)")를 무시하고 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")을 단순히 열의 모음으로 다루겠습니다. [`Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html#pandas.Index "(pandasref에서)")를 효과적으로 사용하는 방법에 관한 더 많은 내용은 [인덱싱 문서](../../user_guide/indexing.md#indexing)를 참고하세요.

## 사본과 제자리 연산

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

### 외부 데이터 읽기

SPSS처럼 pandas도 여러 형식에서 데이터를 읽어 들이는 유틸리티를 제공합니다. 다음의 많은 예제에서는 pandas 테스트에 있는 `tips` 데이터셋([csv](https://raw.githubusercontent.com/pandas-dev/pandas/main/pandas/tests/io/data/csv/tips.csv))을 사용합니다.

SPSS에서는 File > Open > Data로 CSV 파일을 가져옵니다.

```text
FILE > OPEN > DATA
/TYPE=CSV
/FILE='tips.csv'
/DELIMITERS=","
/FIRSTCASE=2
/VARIABLES=col1 col2 col3.
```

pandas에서는 [`read_csv()`](https://pandas.pydata.org/docs/reference/api/pandas.read_csv.html#pandas.read_csv "(pandasref에서)")를 사용합니다.

```python
url = (
    "https://raw.githubusercontent.com/pandas-dev"
    "/pandas/main/pandas/tests/io/data/csv/tips.csv"
)
tips = pd.read_csv(url)
tips
```

SPSS의 데이터 가져오기 마법사처럼 `read_csv`도 데이터를 어떻게 파싱할지 지정하는 여러 매개변수를 받을 수 있습니다. 예를 들어 데이터가 탭으로 구분되어 있고 열 이름이 없다면 pandas 명령은 다음과 같습니다.

```python
tips = pd.read_csv("tips.csv", sep="\t", header=None)

# alternatively, read_table is an alias to read_csv with tab delimiter
tips = pd.read_table("tips.csv", header=None)
```

## 데이터 연산

### 필터링

SPSS에서 필터링은 Data > Select Cases로 수행합니다.

```text
SELECT IF (total_bill > 10).
EXECUTE.
```

pandas에서는 불리언 인덱싱을 사용할 수 있습니다.

```python
tips[tips["total_bill"] > 10]
```

### 정렬

SPSS에서 정렬은 Data > Sort Cases로 수행합니다.

```text
SORT CASES BY sex total_bill.
EXECUTE.
```

pandas에서는 다음과 같이 작성합니다.

```python
tips.sort_values(["sex", "total_bill"])
```

## 문자열 처리

### 문자열의 길이 구하기

SPSS에서는 다음과 같이 합니다.

```text
COMPUTE length = LENGTH(time).
EXECUTE.
```

[`Series.str.len()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.len.html#pandas.Series.str.len "(pandasref에서)")으로 문자열의 길이를 구할 수 있습니다. Python 3에서 모든 문자열은 유니코드 문자열입니다. `len`은 뒤쪽 공백을 포함합니다. 뒤쪽 공백을 제외하려면 `len`과 `rstrip`을 함께 사용하세요.

```ipython
In [3]: tips["time"].str.len()
Out[3]: 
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

In [4]: tips["time"].str.rstrip().str.len()
Out[4]: 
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

### 대소문자 바꾸기

SPSS에서는 다음과 같이 합니다.

```text
COMPUTE upper = UPCASE(time).
COMPUTE lower = LOWER(time).
EXECUTE.
```

대응하는 pandas 메서드는 [`Series.str.upper()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.upper.html#pandas.Series.str.upper "(pandasref에서)"), [`Series.str.lower()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.lower.html#pandas.Series.str.lower "(pandasref에서)"), [`Series.str.title()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.title.html#pandas.Series.str.title "(pandasref에서)")입니다.

```ipython
In [5]: firstlast = pd.DataFrame({"string": ["John Smith", "Jane Cook"]})

In [6]: firstlast["upper"] = firstlast["string"].str.upper()

In [7]: firstlast["lower"] = firstlast["string"].str.lower()

In [8]: firstlast["title"] = firstlast["string"].str.title()

In [9]: firstlast
Out[9]: 
       string       upper       lower       title
0  John Smith  JOHN SMITH  john smith  John Smith
1   Jane Cook   JANE COOK   jane cook   Jane Cook
```

## 병합

SPSS에서 데이터 파일 병합은 Data > Merge Files로 수행합니다.

병합 예제에서는 다음 테이블을 사용합니다.

```ipython
In [10]: df1 = pd.DataFrame({"key": ["A", "B", "C", "D"], "value": np.random.randn(4)})

In [11]: df1
Out[11]: 
  key     value
0   A  0.469112
1   B -0.282863
2   C -1.509059
3   D -1.135632

In [12]: df2 = pd.DataFrame({"key": ["B", "D", "D", "E"], "value": np.random.randn(4)})

In [13]: df2
Out[13]: 
  key     value
0   B  1.212112
1   D -0.173215
2   D  0.119209
3   E -1.044236
```

pandas DataFrame에는 비슷한 기능을 제공하는 [`merge()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.merge.html#pandas.DataFrame.merge "(pandasref에서)") 메서드가 있습니다. 데이터를 미리 정렬할 필요가 없으며, 여러 조인 종류는 `how` 키워드로 수행합니다.

```ipython
In [14]: inner_join = df1.merge(df2, on=["key"], how="inner")

In [15]: inner_join
Out[15]: 
  key   value_x   value_y
0   B -0.282863  1.212112
1   D -1.135632 -0.173215
2   D -1.135632  0.119209

In [16]: left_join = df1.merge(df2, on=["key"], how="left")

In [17]: left_join
Out[17]: 
  key   value_x   value_y
0   A  0.469112       NaN
1   B -0.282863  1.212112
2   C -1.509059       NaN
3   D -1.135632 -0.173215
4   D -1.135632  0.119209

In [18]: right_join = df1.merge(df2, on=["key"], how="right")

In [19]: right_join
Out[19]: 
  key   value_x   value_y
0   B -0.282863  1.212112
1   D -1.135632 -0.173215
2   D -1.135632  0.119209
3   E       NaN -1.044236

In [20]: outer_join = df1.merge(df2, on=["key"], how="outer")

In [21]: outer_join
Out[21]: 
  key   value_x   value_y
0   A  0.469112       NaN
1   B -0.282863  1.212112
2   C -1.509059       NaN
3   D -1.135632 -0.173215
4   D -1.135632  0.119209
5   E       NaN -1.044236
```

## GroupBy 연산

### 파일 분할 처리

SPSS에서 파일 분할 분석은 Data > Split File로 수행합니다.

```text
SORT CASES BY sex.
SPLIT FILE BY sex.
DESCRIPTIVES VARIABLES=total_bill tip
  /STATISTICS=MEAN STDDEV MIN MAX.
```

대응하는 pandas 코드는 다음과 같습니다.

```python
tips.groupby("sex")[["total_bill", "tip"]].agg(["mean", "std", "min", "max"])
```

## 결측 데이터

SPSS는 숫자 결측값에 마침표(`.`)를, 문자열 결측값에 빈 공백을 사용합니다. pandas는 숫자 결측값에 `NaN`(숫자가 아님)을, 문자열 결측값에 `None`이나 `NaN`을 사용합니다.

pandas에서는 [`Series.isna()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.isna.html#pandas.Series.isna "(pandasref에서)")와 [`Series.notna()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.notna.html#pandas.Series.notna "(pandasref에서)")를 사용해 행을 필터링할 수 있습니다.

```ipython
In [22]: outer_join[outer_join["value_x"].isna()]
Out[22]: 
  key  value_x   value_y
5   E      NaN -1.044236

In [23]: outer_join[outer_join["value_x"].notna()]
Out[23]: 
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
In [24]: outer_join.dropna()
Out[24]: 
  key   value_x   value_y
1   B -0.282863  1.212112
3   D -1.135632 -0.173215
4   D -1.135632  0.119209
```

### 이전 행에서 앞으로 채우기

```ipython
In [25]: outer_join.ffill()
Out[25]: 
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
In [26]: outer_join["value_x"].fillna(outer_join["value_x"].mean())
Out[26]: 
0    0.469112
1   -0.282863
2   -1.509059
3   -1.135632
4   -1.135632
5   -0.718815
Name: value_x, dtype: float64
```

## 그 밖의 고려 사항

## 출력 관리

pandas에는 SPSS의 출력 관리 시스템(OMS)에 직접 대응하는 기능이 없지만, 다양한 방법으로 결과를 저장하고 내보낼 수 있습니다.

```python
# Save summary statistics to CSV
tips.groupby('sex')[['total_bill', 'tip']].mean().to_csv('summary.csv')

# Save multiple results to Excel sheets
with pd.ExcelWriter('results.xlsx') as writer:
    tips.describe().to_excel(writer, sheet_name='Descriptives')
    tips.groupby('sex').mean().to_excel(writer, sheet_name='Means by Gender')
```
