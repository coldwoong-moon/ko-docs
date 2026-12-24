<!-- 원문: https://pandas.pydata.org/docs/getting_started/comparison/comparison_with_spreadsheets.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 스프레드시트와의 비교

많은 잠재적 pandas 사용자가 [Excel](https://support.microsoft.com/en-us/excel) 같은 스프레드시트 프로그램에 어느 정도 익숙하므로, 이 페이지는 여러 스프레드시트 연산을 pandas로 수행하는 예제를 제공합니다. 이 페이지에서는 Excel의 용어를 사용하고 Excel 문서로 링크하지만, [Google Sheets](https://support.google.com/a/users/answer/9282959), [LibreOffice Calc](https://help.libreoffice.org/latest/en-US/text/scalc/main0000.html?DbPAR=CALC), [Apple Numbers](https://www.apple.com/numbers/compatibility/), 그리고 다른 Excel 호환 스프레드시트 소프트웨어에서도 대부분 같거나 비슷합니다.

pandas가 처음이라면 먼저 [10분 만에 배우는 pandas](../../user_guide/10min.md#min)를 읽어 라이브러리에 익숙해지는 것이 좋습니다.

관례에 따라 pandas와 NumPy를 다음과 같이 임포트합니다.

```ipython
In [1]: import pandas as pd

In [2]: import numpy as np
```

## 자료 구조

### 일반 용어 대응

| pandas | Excel |
| --- | --- |
| `DataFrame` | 워크시트 |
| `Series` | 열 |
| `Index` | 행 머리글 |
| 행 | 행 |
| `NaN` | 빈 셀 |

### `DataFrame`

pandas의 `DataFrame`은 Excel 워크시트와 유사합니다. Excel 통합 문서에는 여러 워크시트가 들어갈 수 있지만 pandas `DataFrame`은 독립적으로 존재합니다.

### `Series`

`Series`는 `DataFrame`의 열 하나를 나타내는 자료 구조입니다. `Series`를 다루는 것은 스프레드시트의 열을 참조하는 것과 유사합니다.

### `Index`

모든 `DataFrame`과 `Series`에는 데이터의 *행*에 붙는 레이블인 `Index`가 있습니다. pandas에서 인덱스를 지정하지 않으면 기본적으로 스프레드시트의 행 머리글/번호와 유사한 [`RangeIndex`](https://pandas.pydata.org/docs/reference/api/pandas.RangeIndex.html#pandas.RangeIndex "(pandasref에서)")가 사용됩니다(첫 번째 행 = 0, 두 번째 행 = 1 등).

pandas에서는 하나 또는 여러 개의 고유 값을 인덱스로 설정할 수 있으며, 이는 워크시트에서 행 식별자로 사용하는 열을 두는 것과 같습니다. 대부분의 스프레드시트와 달리 이러한 `Index` 값을 실제로 행을 참조하는 데 사용할 수 있습니다. ([Excel에서는 구조적 참조로 이렇게 할 수 있습니다](https://support.microsoft.com/en-us/office/using-structured-references-with-excel-tables-f5ed2452-2337-4f71-bed3-c8ae6d2b276e).) 예를 들어 스프레드시트에서는 첫 번째 행을 `A1:Z1`로 참조하지만, pandas에서는 `populations.loc['Chicago']`를 사용할 수 있습니다.

인덱스 값은 지속되므로 `DataFrame`의 행 순서를 바꾸더라도 특정 행의 레이블은 바뀌지 않습니다.

`Index`를 효과적으로 사용하는 방법에 관한 더 많은 내용은 [인덱싱 문서](../../user_guide/indexing.md#indexing)를 참고하세요.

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

스프레드시트에서는 [셀에 값을 직접 입력할 수 있습니다](https://support.microsoft.com/en-us/office/enter-data-manually-in-worksheet-cells-c798181d-d75a-41b1-92ad-6c0800f80038).

pandas `DataFrame`은 여러 가지 방법으로 만들 수 있지만, 값이 적을 때는 키가 열 이름이고 값이 데이터인 Python 딕셔너리로 지정하는 것이 편리한 경우가 많습니다.

```ipython
In [3]: df = pd.DataFrame({"x": [1, 3, 5], "y": [2, 4, 6]})

In [4]: df
Out[4]: 
   x  y
0  1  2
1  3  4
2  5  6
```

### 외부 데이터 읽기

[Excel](https://support.microsoft.com/en-us/office/import-data-from-data-sources-power-query-be4330b3-5356-486c-a168-b68e9e616f5a)과 [pandas](../intro_tutorials/02_read_write.md#min-tut-02-read-write) 모두 여러 소스에서 여러 형식의 데이터를 가져올 수 있습니다.

#### CSV

pandas 테스트에 있는 CSV 파일인 [tips](https://github.com/pandas-dev/pandas/blob/main/pandas/tests/io/data/csv/tips.csv) 데이터셋을 불러와 표시해 봅시다. Excel에서는 파일을 내려받은 다음 [CSV를 엽니다](https://support.microsoft.com/en-us/office/import-or-export-text-txt-or-csv-files-5250ac4c-663c-47ce-937b-339e391393ba). pandas에서는 CSV 파일의 URL이나 로컬 경로를 [`read_csv()`](https://pandas.pydata.org/docs/reference/api/pandas.read_csv.html#pandas.read_csv "(pandasref에서)")에 전달합니다.

```ipython
In [5]: url = (
   ...:     "https://raw.githubusercontent.com/pandas-dev"
   ...:     "/pandas/main/pandas/tests/io/data/csv/tips.csv"
   ...: )
   ...: 

In [6]: tips = pd.read_csv(url)

In [7]: tips
Out[7]: 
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

[Excel의 텍스트 마법사](https://support.microsoft.com/en-us/office/text-import-wizard-c5b02af6-fda1-4440-899f-f78bafe41857)처럼 `read_csv`도 데이터를 어떻게 파싱할지 지정하는 여러 매개변수를 받을 수 있습니다. 예를 들어 데이터가 탭으로 구분되어 있고 열 이름이 없다면 pandas 명령은 다음과 같습니다.

```python
tips = pd.read_csv("tips.csv", sep="\t", header=None)

# alternatively, read_table is an alias to read_csv with tab delimiter
tips = pd.read_table("tips.csv", header=None)
```

#### Excel 파일

Excel은 파일을 두 번 클릭하거나 [열기 메뉴](https://support.microsoft.com/en-us/office/open-files-from-the-file-menu-97f087d8-3136-4485-8e86-c5b12a8c4176)를 사용해 [여러 Excel 파일 형식](https://support.microsoft.com/en-us/office/file-formats-that-are-supported-in-excel-0943ff2c-6014-4e8d-aaea-b83d51d46247)을 엽니다. pandas에서는 [Excel 파일을 읽고 쓰는 전용 메서드](../../user_guide/io.md#io-excel)를 사용합니다.

먼저 위 예제의 `tips` 데이터프레임을 바탕으로 [새 Excel 파일을 만들어](../../user_guide/io.md#io-excel-writer) 봅시다.

```python
tips.to_excel("./tips.xlsx")
```

이후 `tips.xlsx` 파일의 데이터에 접근하려면 다음과 같이 모듈로 읽어 들일 수 있습니다

```python
tips_df = pd.read_excel("./tips.xlsx", index_col=0)
```

방금 pandas로 Excel 파일을 읽어 들였습니다!

### 출력 제한하기

스프레드시트 프로그램은 한 번에 한 화면 분량의 데이터만 보여 주고 스크롤할 수 있게 하므로 출력을 제한할 필요가 별로 없습니다. pandas에서는 `DataFrame`이 표시되는 방식을 제어하는 데 조금 더 신경 써야 합니다.

기본적으로 pandas는 큰 `DataFrame`의 출력을 잘라 처음과 마지막 행만 보여 줍니다. 이는 [pandas 옵션을 변경](../../user_guide/options.md#options)하거나 [`DataFrame.head()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.head.html#pandas.DataFrame.head "(pandasref에서)") 또는 [`DataFrame.tail()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.tail.html#pandas.DataFrame.tail "(pandasref에서)")을 사용해 바꿀 수 있습니다.

```ipython
In [8]: tips.head(5)
Out[8]: 
   total_bill   tip     sex smoker  day    time  size
0       16.99  1.01  Female     No  Sun  Dinner     2
1       10.34  1.66    Male     No  Sun  Dinner     3
2       21.01  3.50    Male     No  Sun  Dinner     3
3       23.68  3.31    Male     No  Sun  Dinner     2
4       24.59  3.61  Female     No  Sun  Dinner     4
```

### 데이터 내보내기

기본적으로 데스크톱 스프레드시트 소프트웨어는 각자의 파일 형식(`.xlsx`, `.ods` 등)으로 저장합니다. 하지만 [다른 파일 형식으로 저장](https://support.microsoft.com/en-us/office/save-a-workbook-in-another-file-format-6a16c862-4a36-48f9-a300-c2ca0065286e)할 수도 있습니다.

[pandas는 Excel 파일](../../user_guide/io.md#io-excel-writer), [CSV](../../user_guide/io.md#io-store-in-csv), 또는 [여러 다른 형식](../../user_guide/io.md#io)의 파일을 만들 수 있습니다.

## 데이터 연산

### 열에 대한 연산

스프레드시트에서는 [수식](https://support.microsoft.com/en-us/office/overview-of-formulas-in-excel-ecfdc708-9162-49e8-b993-c311f47ca173)을 보통 개별 셀에 만든 다음 다른 셀로 [끌어서](https://support.microsoft.com/en-us/office/copy-a-formula-by-dragging-the-fill-handle-in-excel-for-mac-dd928259-622b-473f-9a33-83aa1a63e218) 다른 열에 대해 계산합니다. pandas에서는 열 전체에 직접 연산을 할 수 있습니다.

pandas는 `DataFrame`의 개별 `Series`를 지정하는 방식으로 벡터화 연산을 제공합니다. 새 열도 같은 방법으로 할당할 수 있습니다. [`DataFrame.drop()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.drop.html#pandas.DataFrame.drop "(pandasref에서)") 메서드는 `DataFrame`에서 열을 삭제합니다.

```ipython
In [9]: tips["total_bill"] = tips["total_bill"] - 2

In [10]: tips["new_bill"] = tips["total_bill"] / 2

In [11]: tips
Out[11]: 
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

In [12]: tips = tips.drop("new_bill", axis=1)
```

뺄셈을 셀마다 하나씩 하라고 지시할 필요가 없다는 점에 주목하세요. pandas가 대신 처리합니다. [기존 열에서 파생된 새 열을 만드는 방법](../intro_tutorials/05_add_columns.md#min-tut-05-columns)을 참고하세요.

### 필터링

[Excel에서 필터링은 그래픽 메뉴를 통해 수행합니다.](https://support.microsoft.com/en-us/office/filter-data-in-a-range-or-table-01832226-31b5-4568-8806-38c37dcc180e)

![total_bill 열을 10보다 큰 값으로 필터링하는 스크린숏](../../../../pandas/_images/filter.png.webp)

DataFrame은 여러 방법으로 필터링할 수 있으며, 그중 가장 직관적인 방법은 [불리언 인덱싱](../../user_guide/indexing.md#indexing-boolean)을 사용하는 것입니다.

```ipython
In [13]: tips[tips["total_bill"] > 10]
Out[13]: 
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
In [14]: is_dinner = tips["time"] == "Dinner"

In [15]: is_dinner
Out[15]: 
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

In [16]: is_dinner.value_counts()
Out[16]: 
time
True     176
False     68
Name: count, dtype: int64

In [17]: tips[is_dinner]
Out[17]: 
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

`total_bill`이 $10보다 작은지 큰지에 따라 `low`와 `high` 값을 갖는 `bucket` 열을 만들고 싶다고 합시다.

스프레드시트에서는 [조건부 수식](https://support.microsoft.com/en-us/office/create-conditional-formulas-ca916c57-abd8-4b44-997c-c309b7307831)으로 논리 비교를 할 수 있습니다. `=IF(A2 < 10, "low", "high")` 수식을 새 `bucket` 열의 모든 셀로 끌어 사용합니다.

![tips 스프레드시트의 bucket 열에 있는 위 수식을 보여 주는 스크린숏](../../../../pandas/_images/conditional.png.webp)

pandas에서는 `numpy`의 `where` 메서드로 같은 연산을 할 수 있습니다.

```ipython
In [18]: tips["bucket"] = np.where(tips["total_bill"] < 10, "low", "high")

In [19]: tips
Out[19]: 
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

*이 절에서는 “날짜”라고 하지만 타임스탬프도 비슷하게 처리됩니다.*

날짜 기능은 파싱과 출력의 두 부분으로 생각할 수 있습니다. 스프레드시트에서 날짜 값은 일반적으로 자동으로 파싱되지만, 필요하면 사용할 수 있는 [DATEVALUE](https://support.microsoft.com/en-us/office/datevalue-function-df8b07d4-7761-4a93-bc33-b7471bbff252) 함수가 있습니다. pandas에서는 [CSV에서 읽을 때](../../user_guide/io.md#io-read-csv-table-datetime)나 [DataFrame에 들어온 뒤](../intro_tutorials/09_timeseries.md#min-tut-09-timeseries-properties) 일반 텍스트를 datetime 객체로 명시적으로 변환해야 합니다.

파싱하고 나면 스프레드시트는 날짜를 기본 형식으로 표시하지만, [형식을 변경할 수 있습니다](https://support.microsoft.com/en-us/office/format-a-date-the-way-you-want-8e10019e-d5d8-47a1-ba95-db95123d273e). pandas에서는 날짜로 계산하는 동안 보통 날짜를 `datetime` 객체로 유지하는 것이 좋습니다. 날짜의 *일부*(예: 연도)를 출력하는 일은 스프레드시트에서는 [날짜 함수](https://support.microsoft.com/en-us/office/date-and-time-functions-reference-fd1b5961-c1ae-4677-be58-074152f97b81)로, pandas에서는 [datetime 프로퍼티](../intro_tutorials/09_timeseries.md#min-tut-09-timeseries-properties)로 합니다.

스프레드시트의 `A`와 `B` 열에 `date1`과 `date2`가 있다면 다음과 같은 수식을 사용할 수 있습니다.

| 열 | 수식 |
| --- | --- |
| `date1_year` | `=YEAR(A2)` |
| `date2_month` | `=MONTH(B2)` |
| `date1_next` | `=DATE(YEAR(A2),MONTH(A2)+1,1)` |
| `months_between` | `=DATEDIF(A2,B2,"M")` |

대응하는 pandas 연산은 아래와 같습니다.

```ipython
In [20]: tips["date1"] = pd.Timestamp("2013-01-15")

In [21]: tips["date2"] = pd.Timestamp("2015-02-15")

In [22]: tips["date1_year"] = tips["date1"].dt.year

In [23]: tips["date2_month"] = tips["date2"].dt.month

In [24]: tips["date1_next"] = tips["date1"] + pd.offsets.MonthBegin()

In [25]: tips["months_between"] = tips["date2"].dt.to_period("M") - tips[
   ....:     "date1"
   ....: ].dt.to_period("M")
   ....: 

In [26]: tips[
   ....:     ["date1", "date2", "date1_year", "date2_month", "date1_next", "months_between"]
   ....: ]
   ....: 
Out[26]: 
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

자세한 내용은 [시계열 / 날짜 기능](../../user_guide/timeseries.md#timeseries)를 참고하세요.

### 열 선택

스프레드시트에서는 다음 방법으로 원하는 열을 선택할 수 있습니다.

- [열 숨기기](https://support.microsoft.com/en-us/office/hide-or-show-rows-or-columns-659c2cad-802e-44ee-a614-dde8443579f8)
- [열 삭제하기](https://support.microsoft.com/en-us/office/insert-or-delete-rows-and-columns-6f40e6e4-85af-45e0-b39d-65dd504a3246)
- 한 워크시트에서 다른 워크시트로 [범위 참조하기](https://support.microsoft.com/en-us/office/create-or-change-a-cell-reference-c7b8b95d-c594-4488-947e-c835903cebaa)

스프레드시트의 열은 일반적으로 [머리글 행에 이름이 지정](https://support.microsoft.com/en-us/office/turn-excel-table-headers-on-or-off-c91d1742-312c-4480-820f-cf4b534c8b3b)되므로, 열 이름을 바꾸는 것은 단순히 첫 번째 셀의 텍스트를 바꾸는 일입니다.

같은 연산을 pandas로 나타내면 아래와 같습니다.

#### 특정 열 유지하기

```ipython
In [27]: tips[["sex", "total_bill", "tip"]]
Out[27]: 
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
In [28]: tips.drop("sex", axis=1)
Out[28]: 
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
In [29]: tips.rename(columns={"total_bill": "total_bill_2"})
Out[29]: 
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

스프레드시트에서 정렬은 [정렬 대화 상자](https://support.microsoft.com/en-us/office/sort-data-in-a-range-or-table-62d0b95d-2a90-4610-a6ae-2e545c4a4654)로 수행합니다.

![sex 열 다음 total_bill 열로 정렬하는 Excel 대화 상자의 스크린숏](../../../../pandas/_images/sort.png.webp)

pandas에는 정렬 기준 열의 리스트를 받는 [`DataFrame.sort_values()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.sort_values.html#pandas.DataFrame.sort_values "(pandasref에서)") 메서드가 있습니다.

```ipython
In [30]: tips = tips.sort_values(["sex", "total_bill"])

In [31]: tips
Out[31]: 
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

스프레드시트에서는 [LEN](https://support.microsoft.com/en-us/office/len-lenb-functions-29236f94-cedc-429d-affd-b5e33d2c67cb) 함수로 텍스트의 문자 수를 구할 수 있습니다. 이를 [TRIM](https://support.microsoft.com/en-us/office/trim-function-410388fa-c5df-49c6-b16c-9e5630b479f9) 함수와 함께 사용하면 여분의 공백을 제거할 수 있습니다.

```python
=LEN(TRIM(A2))
```

[`Series.str.len()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.len.html#pandas.Series.str.len "(pandasref에서)")으로 문자열의 길이를 구할 수 있습니다. Python 3에서 모든 문자열은 유니코드 문자열입니다. `len`은 뒤쪽 공백을 포함합니다. 뒤쪽 공백을 제외하려면 `len`과 `rstrip`을 함께 사용하세요.

```ipython
In [32]: tips["time"].str.len()
Out[32]: 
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

In [33]: tips["time"].str.rstrip().str.len()
Out[33]: 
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

이렇게 해도 문자열 안의 여러 공백은 여전히 포함되므로 100% 동등하지는 않습니다.

### 부분 문자열의 위치 찾기

스프레드시트 함수 [FIND](https://support.microsoft.com/en-us/office/find-findb-functions-c7912941-af2a-4bdf-a553-d0d89b0a0628)는 부분 문자열의 위치를 반환하며, 첫 번째 문자의 위치는 `1`입니다.

![Excel에서 사용 중인 FIND 수식의 스크린숏](../../../../pandas/_images/sort.png.webp)

[`Series.str.find()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.find.html#pandas.Series.str.find "(pandasref에서)") 메서드로 문자열 열에서 문자의 위치를 찾을 수 있습니다. `find`는 부분 문자열이 처음 나타나는 위치를 찾습니다. 부분 문자열이 발견되면 그 위치를 반환하고, 발견되지 않으면 `-1`을 반환합니다. Python 인덱스는 0부터 시작한다는 점에 유의하세요.

```ipython
In [34]: tips["sex"].str.find("ale")
Out[34]: 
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

스프레드시트에는 주어진 위치에서 부분 문자열을 추출하는 [MID](https://support.microsoft.com/en-us/office/mid-midb-functions-d5f9e25c-d7d6-472e-b568-4ecb12433028) 수식이 있습니다. 첫 번째 문자를 얻으려면 다음과 같이 합니다:

```python
=MID(A2,1,1)
```

pandas에서는 `[]` 표기법을 사용해 위치로 문자열에서 부분 문자열을 추출할 수 있습니다. Python 인덱스는 0부터 시작한다는 점에 유의하세요.

```ipython
In [35]: tips["sex"].str[0:1]
Out[35]: 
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

Excel에서는 텍스트를 나누고 특정 열을 가져오는 데 [텍스트 나누기 마법사](https://support.microsoft.com/en-us/office/split-text-into-different-columns-with-the-convert-text-to-columns-wizard-30b14928-5550-41f5-97ca-7a3e9c363ed7)를 사용할 수 있습니다. ([수식으로도 할 수 있습니다](https://exceljet.net/formula/extract-nth-word-from-text-string).)

pandas에서 단어를 추출하는 가장 간단한 방법은 문자열을 공백으로 나눈 다음 인덱스로 단어를 참조하는 것입니다. 필요하다면 더 강력한 방법도 있습니다.

```ipython
In [36]: firstlast = pd.DataFrame({"String": ["John Smith", "Jane Cook"]})

In [37]: firstlast["First_Name"] = firstlast["String"].str.split(" ", expand=True)[0]

In [38]: firstlast["Last_Name"] = firstlast["String"].str.rsplit(" ", expand=True)[1]

In [39]: firstlast
Out[39]: 
       String First_Name Last_Name
0  John Smith       John     Smith
1   Jane Cook       Jane      Cook
```

### 대소문자 바꾸기

스프레드시트는 텍스트를 각각 대문자, 소문자, 제목 표기로 변환하는 [UPPER, LOWER, PROPER 함수](https://support.microsoft.com/en-us/office/change-the-case-of-text-01481046-0fa7-4f3b-a693-496795a7a44d)를 제공합니다.

대응하는 pandas 메서드는 [`Series.str.upper()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.upper.html#pandas.Series.str.upper "(pandasref에서)"), [`Series.str.lower()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.lower.html#pandas.Series.str.lower "(pandasref에서)"), [`Series.str.title()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.title.html#pandas.Series.str.title "(pandasref에서)")입니다.

```ipython
In [40]: firstlast = pd.DataFrame({"string": ["John Smith", "Jane Cook"]})

In [41]: firstlast["upper"] = firstlast["string"].str.upper()

In [42]: firstlast["lower"] = firstlast["string"].str.lower()

In [43]: firstlast["title"] = firstlast["string"].str.title()

In [44]: firstlast
Out[44]: 
       string       upper       lower       title
0  John Smith  JOHN SMITH  john smith  John Smith
1   Jane Cook   JANE COOK   jane cook   Jane Cook
```

## 병합

병합 예제에서는 다음 테이블을 사용합니다.

```ipython
In [45]: df1 = pd.DataFrame({"key": ["A", "B", "C", "D"], "value": np.random.randn(4)})

In [46]: df1
Out[46]: 
  key     value
0   A  0.469112
1   B -0.282863
2   C -1.509059
3   D -1.135632

In [47]: df2 = pd.DataFrame({"key": ["B", "D", "D", "E"], "value": np.random.randn(4)})

In [48]: df2
Out[48]: 
  key     value
0   B  1.212112
1   D -0.173215
2   D  0.119209
3   E -1.044236
```

Excel에서는 [VLOOKUP으로 테이블을 병합할 수 있습니다](https://support.microsoft.com/en-us/office/how-can-i-merge-two-or-more-tables-c80a9fce-c1ab-4425-bb96-497dd906d656).

![Excel에서 두 테이블 사이의 VLOOKUP 수식을 보여 주는 스크린숏. 일부 값은 채워지고 나머지는 "#N/A"로 표시됨](../../../../pandas/_images/vlookup.png.webp)

pandas DataFrame에는 비슷한 기능을 제공하는 [`merge()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.merge.html#pandas.DataFrame.merge "(pandasref에서)") 메서드가 있습니다. 데이터를 미리 정렬할 필요가 없으며, 여러 조인 종류는 `how` 키워드로 수행합니다.

```ipython
In [49]: inner_join = df1.merge(df2, on=["key"], how="inner")

In [50]: inner_join
Out[50]: 
  key   value_x   value_y
0   B -0.282863  1.212112
1   D -1.135632 -0.173215
2   D -1.135632  0.119209

In [51]: left_join = df1.merge(df2, on=["key"], how="left")

In [52]: left_join
Out[52]: 
  key   value_x   value_y
0   A  0.469112       NaN
1   B -0.282863  1.212112
2   C -1.509059       NaN
3   D -1.135632 -0.173215
4   D -1.135632  0.119209

In [53]: right_join = df1.merge(df2, on=["key"], how="right")

In [54]: right_join
Out[54]: 
  key   value_x   value_y
0   B -0.282863  1.212112
1   D -1.135632 -0.173215
2   D -1.135632  0.119209
3   E       NaN -1.044236

In [55]: outer_join = df1.merge(df2, on=["key"], how="outer")

In [56]: outer_join
Out[56]: 
  key   value_x   value_y
0   A  0.469112       NaN
1   B -0.282863  1.212112
2   C -1.509059       NaN
3   D -1.135632 -0.173215
4   D -1.135632  0.119209
5   E       NaN -1.044236
```

`merge`는 `VLOOKUP`에 비해 여러 장점이 있습니다.

- 조회 값이 조회 테이블의 첫 번째 열일 필요가 없습니다
- 여러 행이 일치하면 첫 번째 행뿐 아니라 일치하는 항목마다 한 행씩 나옵니다
- 지정한 열 하나가 아니라 조회 테이블의 모든 열을 포함합니다
- [더 복잡한 조인 연산](../../user_guide/merging.md#merging-join)을 지원합니다

## 그 밖의 고려 사항

### 채우기 핸들

특정 셀 집합에 정해진 패턴을 따르는 일련의 숫자를 만듭니다. 스프레드시트에서는 첫 번째 숫자를 입력한 뒤 shift+끌기를 하거나, 처음 두세 개의 값을 입력한 다음 끌어서 할 수 있습니다.

pandas에서는 series를 만들어 원하는 셀에 할당하면 됩니다.

```ipython
In [57]: df = pd.DataFrame({"AAA": [1] * 8, "BBB": list(range(0, 8))})

In [58]: df
Out[58]: 
   AAA  BBB
0    1    0
1    1    1
2    1    2
3    1    3
4    1    4
5    1    5
6    1    6
7    1    7

In [59]: series = list(range(1, 5))

In [60]: series
Out[60]: [1, 2, 3, 4]

In [61]: df.loc[2:5, "AAA"] = series

In [62]: df
Out[62]: 
   AAA  BBB
0    1    0
1    1    1
2    1    2
3    2    3
4    3    4
5    4    5
6    1    6
7    1    7
```

### 중복 항목 삭제

Excel에는 [중복 값을 제거](https://support.microsoft.com/en-us/office/find-and-remove-duplicates-00e35bea-b46a-4d5d-b28e-66a552dc138d)하는 기능이 내장되어 있습니다. pandas에서는 [`drop_duplicates()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.drop_duplicates.html#pandas.DataFrame.drop_duplicates "(pandasref에서)")로 지원합니다.

```ipython
In [63]: df = pd.DataFrame(
   ....:     {
   ....:         "class": ["A", "A", "A", "B", "C", "D"],
   ....:         "student_count": [42, 35, 42, 50, 47, 45],
   ....:         "all_pass": ["Yes", "Yes", "Yes", "No", "No", "Yes"],
   ....:     }
   ....: )
   ....: 

In [64]: df.drop_duplicates()
Out[64]: 
  class  student_count all_pass
0     A             42      Yes
1     A             35      Yes
3     B             50       No
4     C             47       No
5     D             45      Yes

In [65]: df.drop_duplicates(["class", "student_count"])
Out[65]: 
  class  student_count all_pass
0     A             42      Yes
1     A             35      Yes
3     B             50       No
4     C             47       No
5     D             45      Yes
```

### 피벗 테이블

스프레드시트의 [피벗 테이블](https://support.microsoft.com/en-us/office/create-a-pivottable-to-analyze-worksheet-data-a9a84538-bfe9-40a9-a8e9-f99134456576)은 pandas에서 [재구성과 피벗 테이블](../../user_guide/reshaping.md#reshaping)으로 재현할 수 있습니다. 다시 `tips` 데이터셋을 사용해 일행의 규모와 종업원의 성별에 따른 평균 팁을 구해 봅시다.

Excel에서는 피벗 테이블에 다음 구성을 사용합니다.

![Excel의 피벗 테이블 스크린숏. sex를 열로, size를 행으로, 평균 tip을 값으로 사용](../../../../pandas/_images/pivot.png.webp)

pandas에서 대응하는 코드는 다음과 같습니다.

```ipython
In [66]: pd.pivot_table(
   ....:     tips, values="tip", index=["size"], columns=["sex"], aggfunc=np.average
   ....: )
   ....: 
Out[66]: 
sex     Female      Male
size                    
1     1.276667  1.920000
2     2.528448  2.614184
3     3.250000  3.476667
4     4.021111  4.172143
5     5.140000  3.750000
6     4.600000  5.850000
```

### 행 추가하기

[`RangeIndex`](https://pandas.pydata.org/docs/reference/api/pandas.RangeIndex.html#pandas.RangeIndex "(pandasref에서)")(`0`, `1` 등으로 번호를 매김)를 사용한다고 가정하면, [`concat()`](https://pandas.pydata.org/docs/reference/api/pandas.concat.html#pandas.concat "(pandasref에서)")을 사용해 `DataFrame`의 맨 아래에 행을 추가할 수 있습니다.

```ipython
In [67]: df
Out[67]: 
  class  student_count all_pass
0     A             42      Yes
1     A             35      Yes
2     A             42      Yes
3     B             50       No
4     C             47       No
5     D             45      Yes

In [68]: new_row = pd.DataFrame([["E", 51, True]],
   ....:                        columns=["class", "student_count", "all_pass"])
   ....: 

In [69]: pd.concat([df, new_row])
Out[69]: 
  class  student_count all_pass
0     A             42      Yes
1     A             35      Yes
2     A             42      Yes
3     B             50       No
4     C             47       No
5     D             45      Yes
0     E             51     True
```

### 찾기 및 바꾸기

[Excel의 찾기 대화 상자](https://support.microsoft.com/en-us/office/find-or-replace-text-and-numbers-on-a-worksheet-0e304ca5-ecef-4808-b90f-fdb42f892e90)는 일치하는 셀로 하나씩 이동합니다. pandas에서는 보통 [조건 표현식](../intro_tutorials/03_subset_data.md#min-tut-03-subset-rows-and-columns)으로 열 전체나 `DataFrame` 전체에 대해 한 번에 이 작업을 합니다.

```ipython
In [70]: tips
Out[70]: 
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

In [71]: tips == "Sun"
Out[71]: 
     total_bill    tip    sex  smoker    day   time   size
67        False  False  False   False  False  False  False
92        False  False  False   False  False  False  False
111       False  False  False   False  False  False  False
145       False  False  False   False  False  False  False
135       False  False  False   False  False  False  False
..          ...    ...    ...     ...    ...    ...    ...
182       False  False  False   False   True  False  False
156       False  False  False   False   True  False  False
59        False  False  False   False  False  False  False
212       False  False  False   False  False  False  False
170       False  False  False   False  False  False  False

[244 rows x 7 columns]

In [72]: tips["day"].str.contains("S")
Out[72]: 
67      True
92     False
111     True
145    False
135    False
       ...  
182     True
156     True
59      True
212     True
170     True
Name: day, Length: 244, dtype: bool
```

pandas의 [`replace()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.replace.html#pandas.DataFrame.replace "(pandasref에서)")는 Excel의 `Replace All`에 해당합니다.

```ipython
In [73]: tips.replace("Thu", "Thursday")
Out[73]: 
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
