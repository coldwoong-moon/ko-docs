<!-- 원문: https://pandas.pydata.org/docs/user_guide/categorical.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 범주형 데이터

이 문서는 R의 `factor`와의 간단한 비교를 포함해 pandas 범주형 데이터 타입을 소개합니다.

`Categoricals`는 통계의 범주형 변수에 해당하는 pandas 데이터 타입입니다. 범주형 변수는 제한되고 보통 고정된 수의 가능한 값(`categories`, R에서는 `levels`)을 갖습니다. 예로는 성별, 사회 계층, 혈액형, 국가 소속, 관측 시각, 리커트 척도를 통한 평점 등이 있습니다.

통계적 범주형 변수와 달리 범주형 데이터에는 순서가 있을 수 있지만(예: ‘매우 동의’ 대 ‘동의’, ‘첫 번째 관측’ 대 ‘두 번째 관측’), 숫자 연산(덧셈, 나눗셈 등)은 할 수 없습니다.

범주형 데이터의 모든 값은 `categories`에 있거나 `np.nan`입니다. 순서는 값의 사전순이 아니라 `categories`의 순서로 정의됩니다. 내부적으로 자료 구조는 `categories` 배열과, `categories` 배열의 실제 값을 가리키는 `codes` 정수 배열로 구성됩니다.

범주형 데이터 타입은 다음과 같은 경우에 유용합니다.

- 서로 다른 값이 몇 개뿐인 문자열 변수. 이러한 문자열 변수를 범주형 변수로 변환하면 메모리가 절약됩니다. [메모리 사용량](#categorical-memory) 섹션을 참고하세요.
- 변수의 사전순이 논리적 순서(“one”, “two”, “three”)와 같지 않은 경우. 범주형으로 변환하고 범주의 순서를 지정하면 정렬과 min/max에서 사전순 대신 논리적 순서를 사용합니다. [정렬과 순서](#categorical-sort) 섹션을 참고하세요.
- 이 열을 범주형 변수로 취급해야 한다는(예컨대 적합한 통계 방법이나 그림 유형을 사용하도록) 신호를 다른 Python 라이브러리에 보내는 경우.

[범주형에 관한 API 문서](https://pandas.pydata.org/docs/reference/arrays.html#api-arrays-categorical "(pandasref에서)")도 참고하세요.

## 객체 생성

### Series 만들기

범주형 `Series`나 `DataFrame`의 범주형 열은 여러 가지 방법으로 만들 수 있습니다.

`Series`를 구성할 때 `dtype="category"`를 지정합니다.

```ipython
In [1]: s = pd.Series(["a", "b", "c", "a"], dtype="category")

In [2]: s
Out[2]: 
0    a
1    b
2    c
3    a
dtype: category
Categories (3, str): ['a', 'b', 'c']
```

기존 `Series`나 열을 `category` dtype으로 변환합니다.

```ipython
In [3]: df = pd.DataFrame({"A": ["a", "b", "c", "a"]})

In [4]: df["B"] = df["A"].astype("category")

In [5]: df
Out[5]: 
   A  B
0  a  a
1  b  b
2  c  c
3  a  a
```

데이터를 이산 구간으로 그룹화하는 [`cut()`](https://pandas.pydata.org/docs/reference/api/pandas.cut.html#pandas.cut "(pandasref에서)") 같은 특수 함수를 사용합니다. 문서의 [구간 나누기 예제](reshaping.md#reshaping-tile-cut)를 참고하세요.

```ipython
In [6]: df = pd.DataFrame({"value": np.random.randint(0, 100, 20)})

In [7]: labels = ["{0} - {1}".format(i, i + 9) for i in range(0, 100, 10)]

In [8]: df["group"] = pd.cut(df.value, range(0, 105, 10), right=False, labels=labels)

In [9]: df.head(10)
Out[9]: 
   value    group
0     65  60 - 69
1     49  40 - 49
2     56  50 - 59
3     43  40 - 49
4     43  40 - 49
5     91  90 - 99
6     32  30 - 39
7     87  80 - 89
8     36  30 - 39
9      8    0 - 9
```

[`pandas.Categorical`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.html#pandas.Categorical "(pandasref에서)") 객체를 `Series`에 전달하거나 `DataFrame`에 할당합니다.

```ipython
In [10]: raw_cat = pd.Categorical(
   ....:     [None, "b", "c", None], categories=["b", "c", "d"], ordered=False
   ....: )
   ....: 

In [11]: s = pd.Series(raw_cat)

In [12]: s
Out[12]: 
0    NaN
1      b
2      c
3    NaN
dtype: category
Categories (3, str): ['b', 'c', 'd']

In [13]: df = pd.DataFrame({"A": ["a", "b", "c", "a"]})

In [14]: df["B"] = raw_cat

In [15]: df
Out[15]: 
   A    B
0  a  NaN
1  b    b
2  c    c
3  a  NaN
```

범주형 데이터에는 고유한 `category` [dtype](basics.md#basics-dtypes)이 있습니다.

```ipython
In [16]: df.dtypes
Out[16]: 
A         str
B    category
dtype: object
```

### DataFrame 만들기

단일 열을 범주형으로 변환한 앞 섹션과 비슷하게, `DataFrame`의 모든 열을 구성 중이나 구성 후에 일괄적으로 범주형으로 변환할 수 있습니다.

`DataFrame` 생성자에 `dtype="category"`를 지정하면 구성 중에 변환할 수 있습니다.

```ipython
In [17]: df = pd.DataFrame({"A": list("abca"), "B": list("bccd")}, dtype="category")

In [18]: df.dtypes
Out[18]: 
A    category
B    category
dtype: object
```

각 열에 있는 범주가 다르다는 점에 유의하세요. 변환은 열별로 이루어지므로 주어진 열에 있는 레이블만 범주가 됩니다.

```ipython
In [19]: df["A"]
Out[19]: 
0    a
1    b
2    c
3    a
Name: A, dtype: category
Categories (3, str): ['a', 'b', 'c']

In [20]: df["B"]
Out[20]: 
0    b
1    c
2    c
3    d
Name: B, dtype: category
Categories (3, str): ['b', 'c', 'd']
```

마찬가지로 기존 `DataFrame`의 모든 열은 [`DataFrame.astype()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.astype.html#pandas.DataFrame.astype "(pandasref에서)")을 사용해 일괄 변환할 수 있습니다.

```ipython
In [21]: df = pd.DataFrame({"A": list("abca"), "B": list("bccd")})

In [22]: df_cat = df.astype("category")

In [23]: df_cat.dtypes
Out[23]: 
A    category
B    category
dtype: object
```

이 변환도 마찬가지로 열별로 이루어집니다.

```ipython
In [24]: df_cat["A"]
Out[24]: 
0    a
1    b
2    c
3    a
Name: A, dtype: category
Categories (3, str): ['a', 'b', 'c']

In [25]: df_cat["B"]
Out[25]: 
0    b
1    c
2    c
3    d
Name: B, dtype: category
Categories (3, str): ['b', 'c', 'd']
```

### 동작 제어하기

위에서 `dtype='category'`를 전달한 예제에서는 기본 동작을 사용했습니다.

1. 범주는 데이터에서 추론됩니다.
2. 범주에는 순서가 없습니다.

이 동작들을 제어하려면 `'category'`를 전달하는 대신 `CategoricalDtype`의 인스턴스를 사용하세요.

```ipython
In [26]: from pandas.api.types import CategoricalDtype

In [27]: s = pd.Series([None, "b", "c", None])

In [28]: cat_type = CategoricalDtype(categories=["b", "c", "d"], ordered=True)

In [29]: s_cat = s.astype(cat_type)

In [30]: s_cat
Out[30]: 
0    NaN
1      b
2      c
3    NaN
dtype: category
Categories (3, str): ['b' < 'c' < 'd']
```

마찬가지로 모든 열에서 범주가 일관되도록 `DataFrame`에 `CategoricalDtype`을 사용할 수 있습니다.

```ipython
In [31]: from pandas.api.types import CategoricalDtype

In [32]: df = pd.DataFrame({"A": list("abca"), "B": list("bccd")})

In [33]: cat_type = CategoricalDtype(categories=list("abcd"), ordered=True)

In [34]: df_cat = df.astype(cat_type)

In [35]: df_cat["A"]
Out[35]: 
0    a
1    b
2    c
3    a
Name: A, dtype: category
Categories (4, str): ['a' < 'b' < 'c' < 'd']

In [36]: df_cat["B"]
Out[36]: 
0    b
1    c
2    c
3    d
Name: B, dtype: category
Categories (4, str): ['a' < 'b' < 'c' < 'd']
```

참고

전체 `DataFrame`의 모든 레이블을 각 열의 범주로 사용하는 테이블 단위 변환을 수행하려면, `categories = pd.unique(df.to_numpy().ravel())`로 `categories` 매개변수를 프로그래밍 방식으로 결정할 수 있습니다.

이미 `codes`와 `categories`가 있다면 [`from_codes()`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.from_codes.html#pandas.Categorical.from_codes "(pandasref에서)") 생성자를 사용해 일반 생성자 모드의 인수분해 단계를 생략할 수 있습니다.

```ipython
In [37]: splitter = np.random.choice([0, 1], 5, p=[0.5, 0.5])

In [38]: s = pd.Series(pd.Categorical.from_codes(splitter, categories=["train", "test"]))
```

### 원래 데이터 되찾기

원래 `Series`나 NumPy 배열로 돌아가려면 `Series.astype(original_dtype)`이나 `np.asarray(categorical)`을 사용하세요.

```ipython
In [39]: s = pd.Series(["a", "b", "c", "a"])

In [40]: s
Out[40]: 
0    a
1    b
2    c
3    a
dtype: str

In [41]: s2 = s.astype("category")

In [42]: s2
Out[42]: 
0    a
1    b
2    c
3    a
dtype: category
Categories (3, str): ['a', 'b', 'c']

In [43]: s2.astype(str)
Out[43]: 
0    a
1    b
2    c
3    a
dtype: str

In [44]: np.asarray(s2)
Out[44]: array(['a', 'b', 'c', 'a'], dtype=object)
```

참고

R의 `factor` 함수와 달리 범주형 데이터는 입력 값을 문자열로 변환하지 않습니다. 범주는 원래 값과 같은 데이터 타입이 됩니다.

참고

R의 `factor` 함수와 달리 현재 만들 때 레이블을 할당하거나 변경하는 방법은 없습니다. 만든 뒤에 범주를 변경하려면 `categories`를 사용하세요.

## CategoricalDtype

범주형의 타입은 다음으로 완전히 기술됩니다

1. `categories`: 고유한 값의 시퀀스이며 결측값이 없음
2. `ordered`: 불리언

이 정보는 `CategoricalDtype`에 저장할 수 있습니다. `categories` 인수는 선택 사항이며, 생략하면 실제 범주는 [`pandas.Categorical`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.html#pandas.Categorical "(pandasref에서)")을 만들 때 데이터에 있는 것에서 추론됩니다. 범주에는 기본적으로 순서가 없는 것으로 간주합니다.

```ipython
In [45]: from pandas.api.types import CategoricalDtype

In [46]: CategoricalDtype(["a", "b", "c"])
Out[46]: CategoricalDtype(categories=['a', 'b', 'c'], ordered=False, categories_dtype=str)

In [47]: CategoricalDtype(["a", "b", "c"], ordered=True)
Out[47]: CategoricalDtype(categories=['a', 'b', 'c'], ordered=True, categories_dtype=str)

In [48]: CategoricalDtype()
Out[48]: CategoricalDtype(categories=None, ordered=False, categories_dtype=None)
```

`CategoricalDtype`은 pandas가 `dtype`을 기대하는 모든 곳에 사용할 수 있습니다. 예를 들어 [`pandas.read_csv()`](https://pandas.pydata.org/docs/reference/api/pandas.read_csv.html#pandas.read_csv "(pandasref에서)"), [`pandas.DataFrame.astype()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.astype.html#pandas.DataFrame.astype "(pandasref에서)"), `Series` 생성자가 그렇습니다.

참고

편의를 위해, 범주에 순서가 없고 범주가 배열에 있는 값의 집합과 같은 기본 동작을 원한다면 `CategoricalDtype` 대신 문자열 `'category'`를 사용할 수 있습니다. 다시 말해 `dtype='category'`는 `dtype=CategoricalDtype()`과 같습니다.

### 동등성 의미

`CategoricalDtype`의 두 인스턴스는 범주와 순서가 같으면 같다고 비교됩니다. 순서가 없는 두 범주형을 비교할 때는 `categories`의 순서를 고려하지 않습니다. dtype이 다른 범주는 같지 않다는 점에 유의하세요.

```ipython
In [49]: c1 = CategoricalDtype(["a", "b", "c"], ordered=False)

# Equal, since order is not considered when ordered=False
In [50]: c1 == CategoricalDtype(["b", "c", "a"], ordered=False)
Out[50]: True

# Unequal, since the second CategoricalDtype is ordered
In [51]: c1 == CategoricalDtype(["a", "b", "c"], ordered=True)
Out[51]: False
```

`CategoricalDtype`의 모든 인스턴스는 문자열 `'category'`와 같다고 비교됩니다.

```ipython
In [52]: c1 == "category"
Out[52]: True
```

특히 비어 있는 두 `CategoricalDtype` 인스턴스를 비교할 때는 `categories_dtype`을 고려해야 한다는 점에 주목하세요.

```ipython
In [53]: c2 = pd.Categorical(np.array([], dtype=object))

In [54]: c3 = pd.Categorical(np.array([], dtype=float))

In [55]: c2.dtype == c3.dtype
Out[55]: False
```

## 설명

범주형 데이터에 [`describe()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.describe.html#pandas.DataFrame.describe "(pandasref에서)")를 사용하면 `string` 타입의 `Series`나 `DataFrame`과 비슷한 출력이 나옵니다.

```ipython
In [56]: cat = pd.Categorical(["a", "c", "c", np.nan], categories=["b", "a", "c"])

In [57]: df = pd.DataFrame({"cat": cat, "s": ["a", "c", "c", np.nan]})

In [58]: df.describe()
Out[58]: 
       cat  s
count    3  3
unique   2  2
top      c  c
freq     2  2

In [59]: df["cat"].describe()
Out[59]: 
count     3
unique    2
top       c
freq      2
Name: cat, dtype: object
```

## 범주 다루기

범주형 데이터에는 가능한 값과 순서가 의미 있는지를 나타내는 `categories`와 `ordered` 프로퍼티가 있습니다. 이 프로퍼티들은 `s.cat.categories`와 `s.cat.ordered`로 노출됩니다. 범주와 순서를 직접 지정하지 않으면 전달한 인수에서 추론됩니다.

```ipython
In [60]: s = pd.Series(["a", "b", "c", "a"], dtype="category")

In [61]: s.cat.categories
Out[61]: Index(['a', 'b', 'c'], dtype='str')

In [62]: s.cat.ordered
Out[62]: False
```

범주를 특정 순서로 전달할 수도 있습니다.

```ipython
In [63]: s = pd.Series(pd.Categorical(["a", "b", "c", "a"], categories=["c", "b", "a"]))

In [64]: s.cat.categories
Out[64]: Index(['c', 'b', 'a'], dtype='str')

In [65]: s.cat.ordered
Out[65]: False
```

참고

새 범주형 데이터에는 자동으로 순서가 부여되지 **않습니다**. 순서 있는 `Categorical`을 나타내려면 `ordered=True`를 명시적으로 전달해야 합니다.

참고

[`unique()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.unique.html#pandas.Series.unique "(pandasref에서)")의 결과가 항상 `Series.cat.categories`와 같지는 않습니다. `Series.unique()`에는 몇 가지 보장이 있기 때문입니다. 즉 범주를 나타난 순서대로 반환하며, 실제로 있는 값만 포함합니다.

```ipython
In [66]: s = pd.Series(list("babc")).astype(CategoricalDtype(list("abcd")))

In [67]: s
Out[67]: 
0    b
1    a
2    b
3    c
dtype: category
Categories (4, str): ['a', 'b', 'c', 'd']

# categories
In [68]: s.cat.categories
Out[68]: Index(['a', 'b', 'c', 'd'], dtype='str')

# uniques
In [69]: s.unique()
Out[69]: 
['b', 'a', 'c']
Categories (4, str): ['a', 'b', 'c', 'd']
```

### 범주 이름 바꾸기

범주의 이름은 [`rename_categories()`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.rename_categories.html#pandas.Categorical.rename_categories "(pandasref에서)") 메서드로 바꿉니다.

```ipython
In [70]: s = pd.Series(["a", "b", "c", "a"], dtype="category")

In [71]: s
Out[71]: 
0    a
1    b
2    c
3    a
dtype: category
Categories (3, str): ['a', 'b', 'c']

In [72]: new_categories = ["Group %s" % g for g in s.cat.categories]

In [73]: s = s.cat.rename_categories(new_categories)

In [74]: s
Out[74]: 
0    Group a
1    Group b
2    Group c
3    Group a
dtype: category
Categories (3, str): ['Group a', 'Group b', 'Group c']

# You can also pass a dict-like object to map the renaming
In [75]: s = s.cat.rename_categories({"Group a": "x", "Group b": "y", "Group c": "z"})

In [76]: s
Out[76]: 
0    x
1    y
2    z
3    x
dtype: category
Categories (3, str): ['x', 'y', 'z']
```

참고

R의 `factor`와 달리 범주형 데이터에는 문자열이 아닌 타입의 범주가 있을 수 있습니다.

범주는 고유해야 하며, 그렇지 않으면 `ValueError`가 발생합니다.

```ipython
In [77]: try:
   ....:     s = s.cat.rename_categories([1, 1, 1])
   ....: except ValueError as e:
   ....:     print("ValueError:", str(e))
   ....: 
ValueError: Categorical categories must be unique
```

범주는 `NaN`이어서도 안 되며, 그렇지 않으면 `ValueError`가 발생합니다.

```ipython
In [78]: try:
   ....:     s = s.cat.rename_categories([1, 2, np.nan])
   ....: except ValueError as e:
   ....:     print("ValueError:", str(e))
   ....: 
ValueError: Categorical categories cannot be null
```

여러 범주를 하나로 합치려면 [`Series.replace()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.replace.html#pandas.Series.replace "(pandasref에서)")로 값을 대체한 다음 [`remove_unused_categories()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.cat.remove_unused_categories.html#pandas.Series.cat.remove_unused_categories "(pandasref에서)")로 더 이상 사용하지 않는 범주를 삭제하세요.

```ipython
In [79]: s = pd.Series(["a", "b", "c", "a"], dtype="category")

In [80]: s = s.replace({"a": "b"}).cat.remove_unused_categories()

In [81]: s
Out[81]: 
0    b
1    b
2    c
3    b
dtype: category
Categories (2, str): ['b', 'c']
```

### 새 범주 덧붙이기

범주는 [`add_categories()`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.add_categories.html#pandas.Categorical.add_categories "(pandasref에서)") 메서드로 덧붙일 수 있습니다.

```ipython
In [82]: s = s.cat.add_categories([4])

In [83]: s.cat.categories
Out[83]: Index(['b', 'c', 4], dtype='object')

In [84]: s
Out[84]: 
0    b
1    b
2    c
3    b
dtype: category
Categories (3, object): ['b', 'c', 4]
```

### 범주 제거하기

범주는 [`remove_categories()`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.remove_categories.html#pandas.Categorical.remove_categories "(pandasref에서)") 메서드로 제거할 수 있습니다. 제거된 값은 `np.nan`으로 대체됩니다.

```ipython
In [85]: s = s.cat.remove_categories([4])

In [86]: s
Out[86]: 
0    b
1    b
2    c
3    b
dtype: category
Categories (2, object): ['b', 'c']
```

### 사용하지 않는 범주 제거하기

사용하지 않는 범주를 제거할 수도 있습니다.

```ipython
In [87]: s = pd.Series(pd.Categorical(["a", "b", "a"], categories=["a", "b", "c", "d"]))

In [88]: s
Out[88]: 
0    a
1    b
2    a
dtype: category
Categories (4, str): ['a', 'b', 'c', 'd']

In [89]: s.cat.remove_unused_categories()
Out[89]: 
0    a
1    b
2    a
dtype: category
Categories (2, str): ['a', 'b']
```

### 범주 설정하기

한 번에 범주를 제거하고 새 범주를 추가하거나(속도상 이점이 있음) 단순히 범주를 미리 정의된 척도로 설정하려면 [`set_categories()`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.set_categories.html#pandas.Categorical.set_categories "(pandasref에서)")를 사용하세요.

```ipython
In [90]: s = pd.Series(["one", "two", "four", "-"], dtype="category")

In [91]: s
Out[91]: 
0     one
1     two
2    four
3       -
dtype: category
Categories (4, str): ['-', 'four', 'one', 'two']

In [92]: s = s.cat.set_categories(["one", "two", "three", "four"])

In [93]: s
Out[93]: 
0     one
1     two
2    four
3     NaN
dtype: category
Categories (4, str): ['one', 'two', 'three', 'four']
```

참고

[`Categorical.set_categories()`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.set_categories.html#pandas.Categorical.set_categories "(pandasref에서)")는 어떤 범주가 의도적으로 생략되었는지, 철자가 잘못되었기 때문인지, 또는 (Python3에서) 타입 차이(예: NumPy S1 dtype과 Python 문자열) 때문인지 알 수 없다는 점에 주의하세요. 이로 인해 놀라운 동작이 나타날 수 있습니다!

## 정렬과 순서

범주형 데이터에 순서가 있으면(`s.cat.ordered == True`) 범주의 순서에 의미가 있고 특정 연산을 할 수 있습니다. 범주형에 순서가 없으면 `.min()/.max()`는 `TypeError`를 발생시킵니다.

```ipython
In [94]: s = pd.Series(pd.Categorical(["a", "b", "c", "a"], ordered=False))

In [95]: s = s.sort_values()

In [96]: s = pd.Series(["a", "b", "c", "a"]).astype(CategoricalDtype(ordered=True))

In [97]: s = s.sort_values()

In [98]: s
Out[98]: 
0    a
3    a
1    b
2    c
dtype: category
Categories (3, str): ['a' < 'b' < 'c']

In [99]: s.min(), s.max()
Out[99]: ('a', 'c')
```

`as_ordered()`를 사용해 범주형 데이터에 순서가 있도록, `as_unordered()`를 사용해 순서가 없도록 설정할 수 있습니다. 이들은 기본적으로 *새* 객체를 반환합니다.

```ipython
In [100]: s.cat.as_ordered()
Out[100]: 
0    a
3    a
1    b
2    c
dtype: category
Categories (3, str): ['a' < 'b' < 'c']

In [101]: s.cat.as_unordered()
Out[101]: 
0    a
3    a
1    b
2    c
dtype: category
Categories (3, str): ['a', 'b', 'c']
```

정렬에는 데이터 타입에 있는 사전순이 아니라 범주가 정의한 순서를 사용합니다. 이는 문자열과 숫자 데이터에서도 마찬가지입니다.

```ipython
In [102]: s = pd.Series([1, 2, 3, 1], dtype="category")

In [103]: s = s.cat.set_categories([2, 3, 1], ordered=True)

In [104]: s
Out[104]: 
0    1
1    2
2    3
3    1
dtype: category
Categories (3, int64): [2 < 3 < 1]

In [105]: s = s.sort_values()

In [106]: s
Out[106]: 
1    2
2    3
0    1
3    1
dtype: category
Categories (3, int64): [2 < 3 < 1]

In [107]: s.min(), s.max()
Out[107]: (np.int64(2), np.int64(1))
```

### 순서 바꾸기

범주의 순서는 [`Categorical.reorder_categories()`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.reorder_categories.html#pandas.Categorical.reorder_categories "(pandasref에서)")와 [`Categorical.set_categories()`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.set_categories.html#pandas.Categorical.set_categories "(pandasref에서)") 메서드로 바꿀 수 있습니다. [`Categorical.reorder_categories()`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.reorder_categories.html#pandas.Categorical.reorder_categories "(pandasref에서)")의 경우 이전 범주가 모두 새 범주에 포함되어야 하며 새로운 범주는 허용되지 않습니다. 이렇게 하면 필연적으로 정렬 순서가 범주 순서와 같아집니다.

```ipython
In [108]: s = pd.Series([1, 2, 3, 1], dtype="category")

In [109]: s = s.cat.reorder_categories([2, 3, 1], ordered=True)

In [110]: s
Out[110]: 
0    1
1    2
2    3
3    1
dtype: category
Categories (3, int64): [2 < 3 < 1]

In [111]: s = s.sort_values()

In [112]: s
Out[112]: 
1    2
2    3
0    1
3    1
dtype: category
Categories (3, int64): [2 < 3 < 1]

In [113]: s.min(), s.max()
Out[113]: (np.int64(2), np.int64(1))
```

참고

새 범주를 할당하는 것과 범주의 순서를 바꾸는 것의 차이에 유의하세요. 전자는 범주의 이름을 바꾸므로 `Series`의 개별 값도 바뀌지만, 첫 번째 위치가 마지막으로 정렬되었다면 이름이 바뀐 값도 여전히 마지막으로 정렬됩니다. 순서를 바꾼다는 것은 이후 값이 정렬되는 방식이 달라진다는 뜻이며, `Series`의 개별 값이 바뀐다는 뜻은 아닙니다.

참고

`Categorical`에 순서가 없으면 [`Series.min()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.min.html#pandas.Series.min "(pandasref에서)")과 [`Series.max()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.max.html#pandas.Series.max "(pandasref에서)")는 `TypeError`를 발생시킵니다. `+`, `-`, `*`, `/` 같은 숫자 연산과 이에 기반한 연산(예: 배열의 길이가 짝수이면 두 값 사이의 평균을 계산해야 하는 [`Series.median()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.median.html#pandas.Series.median "(pandasref에서)"))은 동작하지 않으며 `TypeError`가 발생합니다.

### 여러 열로 정렬하기

범주형 dtype의 열은 다른 열과 비슷한 방식으로 여러 열 정렬에 참여합니다. 범주형의 순서는 그 열의 `categories`로 결정됩니다.

```ipython
In [114]: dfs = pd.DataFrame(
   .....:     {
   .....:         "A": pd.Categorical(
   .....:             list("bbeebbaa"),
   .....:             categories=["e", "a", "b"],
   .....:             ordered=True,
   .....:         ),
   .....:         "B": [1, 2, 1, 2, 2, 1, 2, 1],
   .....:     }
   .....: )
   .....: 

In [115]: dfs.sort_values(by=["A", "B"])
Out[115]: 
   A  B
2  e  1
3  e  2
7  a  1
6  a  2
0  b  1
5  b  1
1  b  2
4  b  2
```

`categories`의 순서를 바꾸면 이후의 정렬이 바뀝니다.

```ipython
In [116]: dfs["A"] = dfs["A"].cat.reorder_categories(["a", "b", "e"])

In [117]: dfs.sort_values(by=["A", "B"])
Out[117]: 
   A  B
7  a  1
6  a  2
0  b  1
5  b  1
1  b  2
4  b  2
2  e  1
3  e  2
```

## 비교

범주형 데이터를 다른 객체와 비교하는 것은 세 가지 경우에 가능합니다.

- 범주형 데이터와 길이가 같은 리스트 유사 객체(리스트, Series, 배열 등)와의 동등성 비교(`==`와 `!=`).
- `ordered==True`이고 `categories`가 같을 때, 범주형 데이터와 다른 범주형 Series의 모든 비교(`==`, `!=`, `>`, `>=`, `<`, `<=`).
- 범주형 데이터와 스칼라의 모든 비교.

다른 모든 비교, 특히 범주가 다른 두 범주형 사이의 “동등성이 아닌” 비교나 범주형과 리스트 유사 객체의 비교는 `TypeError`를 발생시킵니다.

참고

범주형 데이터를 `Series`, `np.array`, `list`, 또는 범주나 순서가 다른 범주형 데이터와 “동등성이 아닌” 방식으로 비교하면 `TypeError`가 발생합니다. 사용자 지정 범주 순서는 순서를 고려하는 것과 고려하지 않는 것의 두 가지로 해석될 수 있기 때문입니다.

```ipython
In [118]: cat = pd.Series([1, 2, 3]).astype(CategoricalDtype([3, 2, 1], ordered=True))

In [119]: cat_base = pd.Series([2, 2, 2]).astype(CategoricalDtype([3, 2, 1], ordered=True))

In [120]: cat_base2 = pd.Series([2, 2, 2]).astype(CategoricalDtype(ordered=True))

In [121]: cat
Out[121]: 
0    1
1    2
2    3
dtype: category
Categories (3, int64): [3 < 2 < 1]

In [122]: cat_base
Out[122]: 
0    2
1    2
2    2
dtype: category
Categories (3, int64): [3 < 2 < 1]

In [123]: cat_base2
Out[123]: 
0    2
1    2
2    2
dtype: category
Categories (1, int64): [2]
```

범주와 순서가 같은 범주형이나 스칼라와의 비교는 동작합니다.

```ipython
In [124]: cat > cat_base
Out[124]: 
0     True
1    False
2    False
dtype: bool

In [125]: cat > 2
Out[125]: 
0     True
1    False
2    False
dtype: bool
```

동등성 비교는 길이가 같은 모든 리스트 유사 객체 및 스칼라와 동작합니다.

```ipython
In [126]: cat == cat_base
Out[126]: 
0    False
1     True
2    False
dtype: bool

In [127]: cat == np.array([1, 2, 3])
Out[127]: 
0    True
1    True
2    True
dtype: bool

In [128]: cat == 2
Out[128]: 
0    False
1     True
2    False
dtype: bool
```

다음은 범주가 같지 않으므로 동작하지 않습니다.

```ipython
In [129]: try:
   .....:     cat > cat_base2
   .....: except TypeError as e:
   .....:     print("TypeError:", str(e))
   .....: 
TypeError: Categoricals can only be compared if 'categories' are the same.
```

범주형 series를 범주형 데이터가 아닌 리스트 유사 객체와 “동등성이 아닌” 방식으로 비교하고 싶다면, 명시적으로 범주형 데이터를 원래 값으로 다시 변환해야 합니다.

```ipython
In [130]: base = np.array([1, 2, 3])

In [131]: try:
   .....:     cat > base
   .....: except TypeError as e:
   .....:     print("TypeError:", str(e))
   .....: 
TypeError: Cannot compare a Categorical for op __gt__ with type <class 'numpy.ndarray'>.
If you want to compare values, use 'np.asarray(cat) <op> other'.

In [132]: np.asarray(cat) > base
Out[132]: array([False, False, False])
```

범주가 같고 순서가 없는 두 범주형을 비교할 때는 순서를 고려하지 않습니다.

```ipython
In [133]: c1 = pd.Categorical(["a", "b"], categories=["a", "b"], ordered=False)

In [134]: c2 = pd.Categorical(["a", "b"], categories=["b", "a"], ordered=False)

In [135]: c1 == c2
Out[135]: array([ True,  True])
```

## 연산

[`Series.min()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.min.html#pandas.Series.min "(pandasref에서)"), [`Series.max()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.max.html#pandas.Series.max "(pandasref에서)"), [`Series.mode()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.mode.html#pandas.Series.mode "(pandasref에서)") 외에 범주형 데이터로 할 수 있는 연산은 다음과 같습니다.

[`Series.value_counts()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.value_counts.html#pandas.Series.value_counts "(pandasref에서)") 같은 `Series` 메서드는 일부 범주가 데이터에 없더라도 모든 범주를 사용합니다.

```ipython
In [136]: s = pd.Series(pd.Categorical(["a", "b", "c", "c"], categories=["c", "a", "b", "d"]))

In [137]: s.value_counts()
Out[137]: 
c    2
a    1
b    1
d    0
Name: count, dtype: int64
```

[`DataFrame.sum()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.sum.html#pandas.DataFrame.sum "(pandasref에서)") 같은 `DataFrame` 메서드도 `observed=False`이면 “사용하지 않는” 범주를 보여 줍니다.

```ipython
In [138]: columns = pd.Categorical(
   .....:     ["One", "One", "Two"], categories=["One", "Two", "Three"], ordered=True
   .....: )
   .....: 

In [139]: df = pd.DataFrame(
   .....:     data=[[1, 2, 3], [4, 5, 6]],
   .....:     columns=pd.MultiIndex.from_arrays([["A", "B", "B"], columns]),
   .....: ).T
   .....: 

In [140]: df.groupby(level=1, observed=False).sum()
Out[140]: 
       0  1
One    3  9
Two    3  6
Three  0  0
```

groupby도 `observed=False`이면 “사용하지 않는” 범주를 보여 줍니다.

```ipython
In [141]: cats = pd.Categorical(
   .....:     ["a", "b", "b", "b", "c", "c", "c"], categories=["a", "b", "c", "d"]
   .....: )
   .....: 

In [142]: df = pd.DataFrame({"cats": cats, "values": [1, 2, 2, 2, 3, 4, 5]})

In [143]: df.groupby("cats", observed=False).mean()
Out[143]: 
      values
cats        
a        1.0
b        2.0
c        4.0
d        NaN

In [144]: cats2 = pd.Categorical(["a", "a", "b", "b"], categories=["a", "b", "c"])

In [145]: df2 = pd.DataFrame(
   .....:     {
   .....:         "cats": cats2,
   .....:         "B": ["c", "d", "c", "d"],
   .....:         "values": [1, 2, 3, 4],
   .....:     }
   .....: )
   .....: 

In [146]: df2.groupby(["cats", "B"], observed=False).mean()
Out[146]: 
        values
cats B        
a    c     1.0
     d     2.0
b    c     3.0
     d     4.0
c    c     NaN
     d     NaN
```

피벗 테이블:

```ipython
In [147]: raw_cat = pd.Categorical(["a", "a", "b", "b"], categories=["a", "b", "c"])

In [148]: df = pd.DataFrame({"A": raw_cat, "B": ["c", "d", "c", "d"], "values": [1, 2, 3, 4]})

In [149]: pd.pivot_table(df, values="values", index=["A", "B"], observed=False)
Out[149]: 
     values
A B        
a c     1.0
  d     2.0
b c     3.0
  d     4.0
```

## 데이터 먼징

최적화된 pandas 데이터 접근 메서드 `.loc`, `.iloc`, `.at`, `.iat`은 평소처럼 동작합니다. 유일한 차이는 (가져올 때의) 반환 타입과, 이미 `categories`에 있는 값만 할당할 수 있다는 점입니다.

### 가져오기

슬라이싱 연산이 `DataFrame`이나 `Series` 타입의 열을 반환하면 `category` dtype이 보존됩니다.

```ipython
In [150]: idx = pd.Index(["h", "i", "j", "k", "l", "m", "n"])

In [151]: cats = pd.Series(["a", "b", "b", "b", "c", "c", "c"], dtype="category", index=idx)

In [152]: values = [1, 2, 2, 2, 3, 4, 5]

In [153]: df = pd.DataFrame({"cats": cats, "values": values}, index=idx)

In [154]: df.iloc[2:4, :]
Out[154]: 
  cats  values
j    b       2
k    b       2

In [155]: df.iloc[2:4, :].dtypes
Out[155]: 
cats      category
values       int64
dtype: object

In [156]: df.loc["h":"j", "cats"]
Out[156]: 
h    a
i    b
j    b
Name: cats, dtype: category
Categories (3, str): ['a', 'b', 'c']

In [157]: df[df["cats"] == "b"]
Out[157]: 
  cats  values
i    b       2
j    b       2
k    b       2
```

category 타입이 보존되지 않는 예는 단일 행을 가져오는 경우입니다. 결과 `Series`의 dtype은 `object`입니다.

```ipython
# get the complete "h" row as a Series
In [158]: df.loc["h", :]
Out[158]: 
cats      a
values    1
Name: h, dtype: object
```

범주형 데이터에서 단일 항목을 반환할 때도 길이가 “1”인 범주형이 아니라 값을 반환합니다.

```ipython
In [159]: df.iat[0, 0]
Out[159]: 'a'

In [160]: df["cats"] = df["cats"].cat.rename_categories(["x", "y", "z"])

In [161]: df.at["h", "cats"]  # returns a string
Out[161]: 'x'
```

참고

이는 `factor(c(1,2,3))[1]`이 단일 값 `factor`를 반환하는 R의 `factor` 함수와 다릅니다.

`category` 타입의 단일 값 `Series`를 얻으려면 값 하나가 있는 리스트를 전달하세요.

```ipython
In [162]: df.loc[["h"], "cats"]
Out[162]: 
h    x
Name: cats, dtype: category
Categories (3, str): ['x', 'y', 'z']
```

### 문자열 및 날짜 시간 접근자

`s.cat.categories`가 적절한 타입이면 `.dt`와 `.str` 접근자가 동작합니다.

```ipython
In [163]: str_s = pd.Series(list("aabb"))

In [164]: str_cat = str_s.astype("category")

In [165]: str_cat
Out[165]: 
0    a
1    a
2    b
3    b
dtype: category
Categories (2, str): ['a', 'b']

In [166]: str_cat.str.contains("a")
Out[166]: 
0     True
1     True
2    False
3    False
dtype: bool

In [167]: date_s = pd.Series(pd.date_range("1/1/2015", periods=5))

In [168]: date_cat = date_s.astype("category")

In [169]: date_cat
Out[169]: 
0   2015-01-01
1   2015-01-02
2   2015-01-03
3   2015-01-04
4   2015-01-05
dtype: category
Categories (5, datetime64[us]): [2015-01-01, 2015-01-02, 2015-01-03, 2015-01-04,
                                 2015-01-05]

In [170]: date_cat.dt.day
Out[170]: 
0    1
1    2
2    3
3    4
4    5
dtype: int32
```

참고

반환된 `Series`(또는 `DataFrame`)는 (`category` 타입이 아니라!) 해당 타입의 `Series`에 `.str.<method>` / `.dt.<method>`를 사용한 것과 같은 타입입니다.

즉 `Series`의 접근자에 있는 메서드와 프로퍼티의 반환값은, 이 `Series`를 `category` 타입으로 변환한 것의 접근자에 있는 메서드와 프로퍼티의 반환값과 같습니다.

```ipython
In [171]: ret_s = str_s.str.contains("a")

In [172]: ret_cat = str_cat.str.contains("a")

In [173]: ret_s.dtype == ret_cat.dtype
Out[173]: True

In [174]: ret_s == ret_cat
Out[174]: 
0    True
1    True
2    True
3    True
dtype: bool
```

참고

작업은 `categories`에 대해 이루어진 다음 새 `Series`가 구성됩니다. 이는 많은 요소가 반복되는(즉 `Series`의 고유한 요소 수가 `Series`의 길이보다 훨씬 작은) 문자열 타입의 `Series`가 있을 때 성능에 영향을 줍니다. 이 경우 원래 `Series`를 `category` 타입으로 변환하고 거기에 `.str.<method>`나 `.dt.<property>`를 사용하는 것이 더 빠를 수 있습니다.

### 설정

범주형 열(또는 `Series`)에 값을 설정하는 것은 값이 `categories`에 포함되어 있는 한 동작합니다.

```ipython
In [175]: idx = pd.Index(["h", "i", "j", "k", "l", "m", "n"])

In [176]: cats = pd.Categorical(["a", "a", "a", "a", "a", "a", "a"], categories=["a", "b"])

In [177]: values = [1, 1, 1, 1, 1, 1, 1]

In [178]: df = pd.DataFrame({"cats": cats, "values": values}, index=idx)

In [179]: df.iloc[2:4, :] = [["b", 2], ["b", 2]]

In [180]: df
Out[180]: 
  cats  values
h    a       1
i    a       1
j    b       2
k    b       2
l    a       1
m    a       1
n    a       1

In [181]: try:
   .....:     df.iloc[2:4, :] = [["c", 3], ["c", 3]]
   .....: except TypeError as e:
   .....:     print("TypeError:", str(e))
   .....: 
TypeError: Cannot setitem on a Categorical with a new category, set the categories first
```

범주형 데이터를 할당해 값을 설정할 때도 `categories`가 일치하는지 확인합니다.

```ipython
In [182]: df.loc["j":"k", "cats"] = pd.Categorical(["a", "a"], categories=["a", "b"])

In [183]: df
Out[183]: 
  cats  values
h    a       1
i    a       1
j    a       2
k    a       2
l    a       1
m    a       1
n    a       1

In [184]: try:
   .....:     df.loc["j":"k", "cats"] = pd.Categorical(["b", "b"], categories=["a", "b", "c"])
   .....: except TypeError as e:
   .....:     print("TypeError:", str(e))
   .....: 
TypeError: Cannot set a Categorical with another, without identical categories
```

다른 타입의 열 일부에 `Categorical`을 할당하면 값을 사용합니다.

```ipython
In [185]: df = pd.DataFrame({"a": [1, 1, 1, 1, 1], "b": ["a", "a", "a", "a", "a"]})

In [186]: df.loc[1:2, "a"] = pd.Categorical([2, 2], categories=[2, 3])

In [187]: df.loc[2:3, "b"] = pd.Categorical(["b", "b"], categories=["a", "b"])

In [188]: df
Out[188]: 
   a  b
0  1  a
1  2  a
2  2  b
3  1  b
4  1  a

In [189]: df.dtypes
Out[189]: 
a    int64
b      str
dtype: object
```

참고

위 예제들은 `.loc` / `.iloc`을 사용해 기존 범주형 열 *안에서* 값을 설정하며, 이는 `category` dtype을 보존합니다. 대신 `df["cats"] = value`로 전체 열에 할당하면 열이 **대체되므로** dtype은 유지되지 않고 `value`에서 추론됩니다. 자세한 내용은 [열 할당과 제자리 설정의 비교](indexing.md#indexing-column-assignment-vs-in-place)를 참고하세요.

### 병합 / 이어 붙이기

기본적으로 범주가 같은 `Series`나 `DataFrames`를 결합하면 `category` dtype이 되고, 그렇지 않으면 결과는 기반 범주의 dtype에 따라 달라집니다. 결과가 범주형이 아닌 dtype이 되는 병합은 메모리 사용량이 더 많을 가능성이 높습니다. 결과가 `category`가 되도록 하려면 `union_categories=True`, `.astype`, `union_categoricals`를 사용하세요.

```ipython
In [190]: from pandas.api.types import union_categoricals

# same categories
In [191]: s1 = pd.Series(["a", "b"], dtype="category")

In [192]: s2 = pd.Series(["a", "b", "a"], dtype="category")

In [193]: pd.concat([s1, s2])
Out[193]: 
0    a
1    b
0    a
1    b
2    a
dtype: category
Categories (2, str): ['a', 'b']

# different categories
In [194]: s3 = pd.Series(["b", "c"], dtype="category")

In [195]: pd.concat([s1, s3])
Out[195]: 
0    a
1    b
0    b
1    c
dtype: str

# Output dtype is inferred based on categories values
In [196]: int_cats = pd.Series([1, 2], dtype="category")

In [197]: float_cats = pd.Series([3.0, 4.0], dtype="category")

In [198]: pd.concat([int_cats, float_cats])
Out[198]: 
0    1.0
1    2.0
0    3.0
1    4.0
dtype: float64

In [199]: pd.concat([s1, s3], union_categories=True)
Out[199]: 
0    a
1    b
0    b
1    c
dtype: category
Categories (3, str): ['a', 'b', 'c']

In [200]: pd.concat([int_cats, float_cats], union_categories=True)
Out[200]: 
0    1.0
1    2.0
0    3.0
1    4.0
dtype: category
Categories (4, float64): [1.0, 2.0, 3.0, 4.0]

In [201]: pd.concat([s1, s3]).astype("category")
Out[201]: 
0    a
1    b
0    b
1    c
dtype: category
Categories (3, str): ['a', 'b', 'c']

In [202]: union_categoricals([s1.array, s3.array])
Out[202]: 
['a', 'b', 'b', 'c']
Categories (3, str): ['a', 'b', 'c']
```

다음 표는 `Categoricals`를 병합한 결과를 요약합니다.

| arg1 | arg2 | 동일 여부 | 결과 |
| --- | --- | --- | --- |
| category | category | True | category |
| category (object) | category (object) | False | object(dtype이 추론됨) |
| category (int) | category (float) | False | float(dtype이 추론됨) |

### 합집합 구하기

범주가 반드시 같지는 않은 범주형들을 결합하려면 [`union_categoricals()`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.union_categoricals.html#pandas.api.types.union_categoricals "(pandasref에서)") 함수로 범주형의 리스트 유사 객체를 결합할 수 있습니다. 새 범주는 결합되는 범주들의 합집합이 됩니다.

```ipython
In [203]: from pandas.api.types import union_categoricals

In [204]: a = pd.Categorical(["b", "c"])

In [205]: b = pd.Categorical(["a", "b"])

In [206]: union_categoricals([a, b])
Out[206]: 
['b', 'c', 'a', 'b']
Categories (3, str): ['b', 'c', 'a']
```

기본적으로 결과 범주의 순서는 데이터에 나타난 순서입니다. 범주를 사전순으로 정렬하려면 `sort_categories=True` 인수를 사용하세요.

```ipython
In [207]: union_categoricals([a, b], sort_categories=True)
Out[207]: 
['b', 'c', 'a', 'b']
Categories (3, str): ['a', 'b', 'c']
```

`union_categoricals`는 범주와 순서 정보가 같은 두 범주형을 결합하는 “쉬운” 경우에도 동작합니다(예: `append`로도 할 수 있는 경우).

```ipython
In [208]: a = pd.Categorical(["a", "b"], ordered=True)

In [209]: b = pd.Categorical(["a", "b", "a"], ordered=True)

In [210]: union_categoricals([a, b])
Out[210]: 
['a', 'b', 'a', 'b', 'a']
Categories (2, str): ['a' < 'b']
```

아래는 범주에 순서가 있고 동일하지 않으므로 `TypeError`를 발생시킵니다.

```ipython
In [211]: a = pd.Categorical(["a", "b"], ordered=True)

In [212]: b = pd.Categorical(["a", "b", "c"], ordered=True)

In [213]: union_categoricals([a, b])
---------------------------------------------------------------------------
TypeError                                 Traceback (most recent call last)
Cell In[213], line 1
----> 1 union_categoricals([a, b])

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/dtypes/concat.py:393, in union_categoricals(to_union, sort_categories, ignore_order)
    391     if all(c.ordered for c in to_union):
    392         msg = "to union ordered Categoricals, all categories must be the same"
--> 393         raise TypeError(msg)
    394     raise TypeError("Categorical.ordered must be the same")
    396 if ignore_order:

TypeError: to union ordered Categoricals, all categories must be the same
```

범주나 순서가 다른 순서 있는 범주형은 `ignore_order=True` 인수를 사용해 결합할 수 있습니다.

```ipython
In [214]: a = pd.Categorical(["a", "b", "c"], ordered=True)

In [215]: b = pd.Categorical(["c", "b", "a"], ordered=True)

In [216]: union_categoricals([a, b], ignore_order=True)
Out[216]: 
['a', 'b', 'c', 'c', 'b', 'a']
Categories (3, str): ['a', 'b', 'c']
```

[`union_categoricals()`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.union_categoricals.html#pandas.api.types.union_categoricals "(pandasref에서)")는 `CategoricalIndex`나 범주형 데이터가 있는 `Series`에서도 동작하지만, 결과 배열은 항상 일반 `Categorical`이라는 점에 유의하세요.

```ipython
In [217]: a = pd.Series(["b", "c"], dtype="category")

In [218]: b = pd.Series(["a", "b"], dtype="category")

In [219]: union_categoricals([a, b])
Out[219]: 
['b', 'c', 'a', 'b']
Categories (3, str): ['b', 'c', 'a']
```

참고

`union_categoricals`는 범주형을 결합할 때 범주의 정수 코드를 다시 매길 수 있습니다. 대개는 원하는 동작이겠지만, 범주의 정확한 번호에 의존한다면 주의하세요.

```ipython
In [220]: c1 = pd.Categorical(["b", "c"])

In [221]: c2 = pd.Categorical(["a", "b"])

In [222]: c1
Out[222]: 
['b', 'c']
Categories (2, str): ['b', 'c']

# "b" is coded to 0
In [223]: c1.codes
Out[223]: array([0, 1], dtype=int8)

In [224]: c2
Out[224]: 
['a', 'b']
Categories (2, str): ['a', 'b']

# "b" is coded to 1
In [225]: c2.codes
Out[225]: array([0, 1], dtype=int8)

In [226]: c = union_categoricals([c1, c2])

In [227]: c
Out[227]: 
['b', 'c', 'a', 'b']
Categories (3, str): ['b', 'c', 'a']

# "b" is coded to 0 throughout, same as c1, different from c2
In [228]: c.codes
Out[228]: array([0, 1, 2, 0], dtype=int8)
```

## 데이터 가져오기/내보내기

`category` dtype이 있는 데이터를 `HDFStore`에 쓸 수 있습니다. 예제와 주의 사항은 [여기](io.md#io-hdf5-categorical)를 참고하세요.

*Stata* 형식 파일에 데이터를 쓰고 읽을 수도 있습니다. 예제와 주의 사항은 [여기](io.md#io-stata-categorical)를 참고하세요.

CSV 파일에 쓰면 데이터가 변환되어 범주형에 관한 모든 정보(범주와 순서)가 사실상 제거됩니다. 따라서 CSV 파일을 다시 읽어 들이면 관련 열을 `category`로 다시 변환하고 올바른 범주와 범주 순서를 할당해야 합니다.

```ipython
In [229]: import io

In [230]: s = pd.Series(pd.Categorical(["a", "b", "b", "a", "a", "d"]))

# rename the categories
In [231]: s = s.cat.rename_categories(["very good", "good", "bad"])

# reorder the categories and add missing categories
In [232]: s = s.cat.set_categories(["very bad", "bad", "medium", "good", "very good"])

In [233]: df = pd.DataFrame({"cats": s, "vals": [1, 2, 3, 4, 5, 6]})

In [234]: csv = io.StringIO()

In [235]: df.to_csv(csv)

In [236]: df2 = pd.read_csv(io.StringIO(csv.getvalue()))

In [237]: df2.dtypes
Out[237]: 
Unnamed: 0    int64
cats            str
vals          int64
dtype: object

In [238]: df2["cats"]
Out[238]: 
0    very good
1         good
2         good
3    very good
4    very good
5          bad
Name: cats, dtype: str

# Redo the category
In [239]: df2["cats"] = df2["cats"].astype("category")

In [240]: df2["cats"] = df2["cats"].cat.set_categories(
   .....:     ["very bad", "bad", "medium", "good", "very good"]
   .....: )
   .....: 

In [241]: df2.dtypes
Out[241]: 
Unnamed: 0       int64
cats          category
vals             int64
dtype: object

In [242]: df2["cats"]
Out[242]: 
0    very good
1         good
2         good
3    very good
4    very good
5          bad
Name: cats, dtype: category
Categories (5, str): ['very bad', 'bad', 'medium', 'good', 'very good']
```

`to_sql`로 SQL 데이터베이스에 쓸 때도 마찬가지입니다.

## 결측 데이터

pandas는 결측 데이터를 나타내는 데 주로 `np.nan` 값을 사용합니다. 이 값은 기본적으로 계산에 포함되지 않습니다. [결측 데이터 다루기](missing_data.md#missing-data)를 참고하세요.

결측값은 Categorical의 `categories`에 포함하면 **안 되며** `values`에만 있어야 합니다. 대신 NaN은 다르며 언제나 가능한 값이라고 간주합니다. Categorical의 `codes`를 다룰 때 결측값의 코드는 항상 `-1`입니다.

```ipython
In [243]: s = pd.Series(["a", "b", np.nan, "a"], dtype="category")

# only two categories
In [244]: s
Out[244]: 
0      a
1      b
2    NaN
3      a
dtype: category
Categories (2, str): ['a', 'b']

In [245]: s.cat.codes
Out[245]: 
0    0
1    1
2   -1
3    0
dtype: int8
```

결측 데이터를 다루는 메서드(예: [`isna()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.isna.html#pandas.Series.isna "(pandasref에서)"), [`fillna()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.fillna.html#pandas.Series.fillna "(pandasref에서)"), [`dropna()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dropna.html#pandas.Series.dropna "(pandasref에서)"))는 모두 평소처럼 동작합니다.

```ipython
In [246]: s = pd.Series(["a", "b", np.nan], dtype="category")

In [247]: s
Out[247]: 
0      a
1      b
2    NaN
dtype: category
Categories (2, str): ['a', 'b']

In [248]: pd.isna(s)
Out[248]: 
0    False
1    False
2     True
dtype: bool

In [249]: s.fillna("a")
Out[249]: 
0    a
1    b
2    a
dtype: category
Categories (2, str): ['a', 'b']
```

## R의 `factor`와의 차이점

R의 factor 함수와는 다음과 같은 차이점이 있습니다.

- R의 `levels`는 `categories`라고 부릅니다.
- R의 `levels`는 항상 문자열 타입이지만 pandas의 `categories`는 어떤 dtype이든 될 수 있습니다.
- 만들 때 레이블을 지정할 수 없습니다. 나중에 `s.cat.rename_categories(new_labels)`를 사용하세요.
- R의 `factor` 함수와 달리, 범주형 데이터를 유일한 입력으로 사용해 새 범주형 series를 만들면 사용하지 않는 범주가 제거되지 *않고* 전달한 것과 같은 새 범주형 series가 만들어집니다!
- R에서는 `levels`(pandas의 `categories`)에 결측값을 포함할 수 있습니다. pandas는 `NaN` 범주를 허용하지 않지만 결측값은 여전히 `values`에 있을 수 있습니다.

## 주의할 점

### 메모리 사용량

`Categorical`의 메모리 사용량은 범주의 수*와 크기*에 데이터의 길이를 더한 것에 비례합니다. 이와 달리 `object` dtype은 객체의 크기에 데이터의 길이를 곱한 것에 비례합니다.

```ipython
In [250]: s = pd.Series(["foo", "bar"] * 1000, dtype="object")

# object dtype
In [251]: s.memory_usage(deep=True)
Out[251]: 104132

# category dtype
In [252]: s.astype("category").memory_usage(deep=True)
Out[252]: 2155
```

참고

범주의 수가 데이터의 길이에 가까워지면 `Categorical`은 동등한 `object` dtype 표현과 거의 같거나 더 많은 메모리를 사용합니다.

```ipython
In [253]: s = pd.Series(["foo%04d" % i for i in range(2000)], dtype="object")

# object dtype
In [254]: s.memory_usage(deep=True)
Out[254]: 112132

# category dtype
In [255]: s.astype("category").memory_usage(deep=True)
Out[255]: 34382
```

### `Categorical`은 `numpy` 배열이 아님

현재 범주형 데이터와 그 기반인 `Categorical`은 저수준 NumPy 배열 dtype이 아니라 Python 객체로 구현되어 있습니다. 이로 인해 몇 가지 문제가 생깁니다.

NumPy 자체는 새로운 `dtype`을 알지 못합니다.

```ipython
In [256]: try:
   .....:     np.dtype("category")
   .....: except TypeError as e:
   .....:     print("TypeError:", str(e))
   .....: 
TypeError: data type 'category' not understood

In [257]: dtype = pd.Categorical(["a"]).dtype

In [258]: try:
   .....:     np.dtype(dtype)
   .....: except TypeError as e:
   .....:     print("TypeError:", str(e))
   .....: 
TypeError: Cannot interpret 'CategoricalDtype(categories=['a'], ordered=False, categories_dtype=str)' as a data type
```

dtype 비교는 동작합니다.

```ipython
In [259]: dtype == np.str_
Out[259]: False

In [260]: np.str_ == dtype
Out[260]: False
```

Series에 범주형 데이터가 있는지 확인하려면 `hasattr(s, 'cat')`을 사용하세요.

```ipython
In [261]: hasattr(pd.Series(["a"], dtype="category"), "cat")
Out[261]: True

In [262]: hasattr(pd.Series(["a"]), "cat")
Out[262]: False
```

(`.categories`가 숫자인 경우에도) `Categoricals`는 숫자 데이터가 아니므로 `category` 타입의 `Series`에 NumPy 함수를 사용하는 것은 동작하지 않아야 합니다.

```ipython
In [263]: s = pd.Series(pd.Categorical([1, 2, 3, 4]))

In [264]: try:
   .....:     np.sum(s)
   .....: except TypeError as e:
   .....:     print("TypeError:", str(e))
   .....: 
TypeError: 'Categorical' with dtype category does not support operation 'sum'
```

참고

그러한 함수가 동작한다면 <https://github.com/pandas-dev/pandas> 에 버그를 신고해 주세요!

### apply에서의 dtype

pandas는 현재 apply 함수에서 dtype을 보존하지 않습니다. 행을 따라 적용하면 `object` `dtype`의 `Series`를 얻으며(행을 가져오는 것과 같음 -> 요소 하나를 가져오면 기본 타입이 반환됨), 열을 따라 적용해도 object로 변환됩니다. `NaN` 값은 영향을 받지 않습니다. 함수를 적용하기 전에 `fillna`를 사용해 결측값을 처리할 수 있습니다.

```ipython
In [265]: df = pd.DataFrame(
   .....:     {
   .....:         "a": [1, 2, 3, 4],
   .....:         "b": ["a", "b", "c", "d"],
   .....:         "cats": pd.Categorical([1, 2, 3, 2]),
   .....:     }
   .....: )
   .....: 

In [266]: df.apply(lambda row: type(row["cats"]), axis=1)
Out[266]: 
0    <class 'int'>
1    <class 'int'>
2    <class 'int'>
3    <class 'int'>
dtype: object

In [267]: df.apply(lambda col: col.dtype, axis=0)
Out[267]: 
a          int64
b            str
cats    category
dtype: object
```

### 범주형 인덱스

`CategoricalIndex`는 중복이 있는 인덱싱을 지원하는 데 유용한 인덱스 타입입니다. 이는 `Categorical`을 감싸는 컨테이너이며, 중복 요소가 많은 인덱스를 효율적으로 인덱싱하고 저장할 수 있게 합니다. 더 자세한 설명은 [고급 인덱싱 문서](advanced.md#advanced-categoricalindex)를 참고하세요.

인덱스를 설정하면 `CategoricalIndex`가 만들어집니다.

```ipython
In [268]: cats = pd.Categorical([1, 2, 3, 4], categories=[4, 2, 3, 1])

In [269]: strings = ["a", "b", "c", "d"]

In [270]: values = [4, 2, 3, 1]

In [271]: df = pd.DataFrame({"strings": strings, "values": values}, index=cats)

In [272]: df.index
Out[272]: 
CategoricalIndex([1, 2, 3, 4], categories=[4, 2, 3, 1], ordered=False,
                 dtype='category')

# This now sorts by the categories order
In [273]: df.sort_index()
Out[273]: 
  strings  values
4       d       1
2       b       2
3       c       3
1       a       4
```
