<!-- 원문: https://pandas.pydata.org/docs/user_guide/text.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 텍스트 데이터 다루기

버전 3.0에서 변경: pandas 3.0에서 문자열의 추론과 동작이 크게 바뀌었습니다. [새로운 문자열 데이터 타입](migration.md#string-migration-guide)를 참고하세요.

## 텍스트 데이터 타입

pandas에서 텍스트 데이터를 저장하는 방법은 두 가지입니다.

1. [`StringDtype`](https://pandas.pydata.org/docs/reference/api/pandas.StringDtype.html#pandas.StringDtype "(pandasref에서)") 확장 타입.
2. NumPy `object` dtype.

텍스트 데이터를 저장하는 데는 별칭 `dtype="str"`(문자열의 dtype이 추론될 때의 기본값)을 통해 [`StringDtype`](https://pandas.pydata.org/docs/reference/api/pandas.StringDtype.html#pandas.StringDtype "(pandasref에서)")을 사용하는 것을 권장합니다. 자세한 내용은 아래를 참고하세요.

pandas 1.0 이전에는 `object` dtype이 유일한 선택지였습니다. 이는 여러 가지 이유로 아쉬운 점이 있었습니다.

1. `object` dtype 배열에 문자열과 문자열이 아닌 것을 실수로 *섞어* 저장할 수 있습니다. 전용 dtype이 있는 것이 더 좋습니다.
2. `object` dtype은 [`DataFrame.select_dtypes()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.select_dtypes.html#pandas.DataFrame.select_dtypes "(pandasref에서)") 같은 dtype별 연산을 망가뜨립니다. 텍스트가 아니면서 object dtype인 열을 제외하고 텍스트*만* 선택하는 명확한 방법이 없습니다.
3. 코드를 읽을 때 `object` dtype 배열의 내용은 `'string'`보다 덜 명확합니다.

저장 방식으로 PyArrow를 사용하는(아래 참고) [`StringDtype`](https://pandas.pydata.org/docs/reference/api/pandas.StringDtype.html#pandas.StringDtype "(pandasref에서)")을 쓰면 `object` dtype 배열과 비교해 메모리뿐 아니라 특정 연산의 시간도 크게 개선됩니다. 저장 방식으로 PyArrow를 사용하지 않으면 [`StringDtype`](https://pandas.pydata.org/docs/reference/api/pandas.StringDtype.html#pandas.StringDtype "(pandasref에서)")의 성능은 `object`와 거의 같습니다. 이 경우에도 향후 개선을 통해 [`StringDtype`](https://pandas.pydata.org/docs/reference/api/pandas.StringDtype.html#pandas.StringDtype "(pandasref에서)")의 성능이 크게 높아지고 메모리 오버헤드가 줄어들 것으로 기대합니다.

버전 3.0에서 변경: pandas가 문자열 모음의 dtype을 추론할 때의 기본값은 `dtype='str'`을 사용하는 것입니다. 이는 NA 값으로 `np.nan`을 사용하며, PyArrow가 설치되어 있으면 PyArrow 문자열 배열로, PyArrow가 설치되어 있지 않으면 NumPy `object` 배열로 뒷받침됩니다.

```ipython
In [1]: pd.Series(["a", "b", "c"])
Out[1]: 
0    a
1    b
2    c
dtype: str
```

## [`StringDtype`](https://pandas.pydata.org/docs/reference/api/pandas.StringDtype.html#pandas.StringDtype "(pandasref에서)")을 명시적으로 지정하기

dtype을 명시적으로 지정하고 싶을 때, NA 값으로 `np.nan`을 원하면 별칭 `dtype="str"`을, `pd.NA`를 원하면 별칭 `dtype="string"`을 사용하는 것을 일반적으로 권장합니다.

```ipython
In [2]: pd.Series(["a", "b", None], dtype="str")
Out[2]: 
0      a
1      b
2    NaN
dtype: str

In [3]: pd.Series(["a", "b", None], dtype="string")
Out[3]: 
0       a
1       b
2    <NA>
dtype: string
```

두 별칭 중 어느 것을 지정해도 문자열이 아닌 데이터가 문자열로 변환됩니다.

```ipython
In [4]: s = pd.Series(["a", 2, np.nan], dtype="str")

In [5]: s
Out[5]: 
0      a
1      2
2    NaN
dtype: str

In [6]: type(s[1])
Out[6]: str
```

또는 기존 pandas 데이터에서 변환합니다.

```ipython
In [7]: s1 = pd.Series([1, 2, pd.NA], dtype="Int64")

In [8]: s1
Out[8]: 
0       1
1       2
2    <NA>
dtype: Int64

In [9]: s2 = s1.astype("string")

In [10]: s2
Out[10]: 
0       1
1       2
2    <NA>
dtype: string

In [11]: type(s2[0])
Out[11]: str
```

그러나 활용할 수 있는 서로 다른 [`StringDtype`](https://pandas.pydata.org/docs/reference/api/pandas.StringDtype.html#pandas.StringDtype "(pandasref에서)") 변형은 네 가지입니다. 자세한 내용은 아래의 [네 가지 StringDtype 변형](#text-four-string-variants) 섹션을 참고하세요.

## 문자열 메서드

Series와 Index에는 배열의 각 요소를 쉽게 처리할 수 있는 문자열 처리 메서드가 갖춰져 있습니다. 아마도 가장 중요한 점은 이 메서드들이 결측값/NA 값을 자동으로 제외한다는 것입니다. 이들은 `str` 어트리뷰트를 통해 접근하며 일반적으로 이름이 해당하는 (스칼라) 내장 문자열 메서드와 같습니다.

```ipython
In [12]: s = pd.Series(
   ....:     ["A", "B", "C", "Aaba", np.nan, "dog", "cat"],
   ....:     dtype="str",
   ....: )
   ....: 

In [13]: s.str.lower()
Out[13]: 
0       a
1       b
2       c
3    aaba
4     NaN
5     dog
6     cat
dtype: str

In [14]: s.str.upper()
Out[14]: 
0       A
1       B
2       C
3    AABA
4     NaN
5     DOG
6     CAT
dtype: str

In [15]: s.str.len()
Out[15]: 
0    1.0
1    1.0
2    1.0
3    4.0
4    NaN
5    3.0
6    3.0
dtype: float64
```

```ipython
In [16]: idx = pd.Index([" jack", "jill ", " jesse ", "frank"])

In [17]: idx.str.strip()
Out[17]: Index(['jack', 'jill', 'jesse', 'frank'], dtype='str')

In [18]: idx.str.lstrip()
Out[18]: Index(['jack', 'jill ', 'jesse ', 'frank'], dtype='str')

In [19]: idx.str.rstrip()
Out[19]: Index([' jack', 'jill', ' jesse', 'frank'], dtype='str')
```

Index의 문자열 메서드는 DataFrame 열을 정리하거나 변환하는 데 특히 유용합니다. 예를 들어 앞뒤에 공백이 있는 열이 있을 수 있습니다.

```ipython
In [20]: df = pd.DataFrame(
   ....:     np.random.randn(3, 2),
   ....:     columns=[" Column A ", " Column B "],
   ....:     index=range(3),
   ....: )
   ....: 

In [21]: df
Out[21]: 
   Column A   Column B 
0   0.469112  -0.282863
1  -1.509059  -1.135632
2   1.212112  -0.173215
```

`df.columns`는 Index 객체이므로 `.str` 접근자를 사용할 수 있습니다

```ipython
In [22]: df.columns.str.strip()
Out[22]: Index(['Column A', 'Column B'], dtype='str')

In [23]: df.columns.str.lower()
Out[23]: Index([' column a ', ' column b '], dtype='str')
```

그런 다음 이 문자열 메서드를 사용해 필요에 따라 열을 정리할 수 있습니다. 여기서는 앞뒤 공백을 제거하고, 모든 이름을 소문자로 바꾸고, 남은 공백을 밑줄로 바꿉니다.

```ipython
In [24]: df.columns = df.columns.str.strip().str.lower().str.replace(" ", "_")

In [25]: df
Out[25]: 
   column_a  column_b
0  0.469112 -0.282863
1 -1.509059 -1.135632
2  1.212112 -0.173215
```

참고

많은 요소가 반복되는 `Series`가 있다면(즉 `Series`의 고유한 요소 수가 `Series`의 길이보다 훨씬 작다면), 원래 `Series`를 `category` 타입으로 변환한 다음 거기에 `.str.<method>`나 `.dt.<property>`를 사용하는 것이 더 빠를 수 있습니다. 성능 차이는 `category` 타입의 `Series`에서는 문자열 연산이 `Series`의 각 요소가 아니라 `.categories`에 대해 수행된다는 사실에서 나옵니다.

문자열 `.categories`가 있는 `category` 타입의 `Series`에는 문자열 타입의 `Series`에 비해 몇 가지 제한이 있다는 점에 유의하세요(예: 문자열을 서로 더할 수 없습니다. `s`가 `category` 타입의 `Series`이면 `s + " " + s`는 동작하지 않습니다). 또한 `list` 타입의 요소에 대해 동작하는 `.str` 메서드는 이러한 `Series`에서 사용할 수 없습니다.

경고

Series의 타입은 추론되며 허용되는 타입(즉 문자열) 중 하나입니다.

일반적으로 `.str` 접근자는 문자열에만 사용하도록 만들어졌습니다. 극히 일부 예외를 제외하면 다른 용도는 지원되지 않으며 나중에 비활성화될 수 있습니다.

## 문자열 분할과 치환

`split` 같은 메서드는 리스트의 Series를 반환합니다.

```ipython
In [26]: s2 = pd.Series(["a_b_c", "c_d_e", np.nan, "f_g_h"], dtype="str")

In [27]: s2.str.split("_")
Out[27]: 
0    [a, b, c]
1    [c, d, e]
2          NaN
3    [f, g, h]
dtype: object
```

분할된 리스트의 요소에는 `get`이나 `[]` 표기법으로 접근할 수 있습니다.

```ipython
In [28]: s2.str.split("_").str.get(1)
Out[28]: 
0      b
1      d
2    NaN
3      g
dtype: object

In [29]: s2.str.split("_").str[1]
Out[29]: 
0      b
1      d
2    NaN
3      g
dtype: object
```

`expand`를 사용해 이를 확장하여 DataFrame을 반환하는 것은 쉽습니다.

```ipython
In [30]: s2.str.split("_", expand=True)
Out[30]: 
     0    1    2
0    a    b    c
1    c    d    e
2  NaN  NaN  NaN
3    f    g    h
```

원래 `Series`가 [`StringDtype`](https://pandas.pydata.org/docs/reference/api/pandas.StringDtype.html#pandas.StringDtype "(pandasref에서)")이면 출력 열도 모두 [`StringDtype`](https://pandas.pydata.org/docs/reference/api/pandas.StringDtype.html#pandas.StringDtype "(pandasref에서)")이 됩니다.

분할 횟수를 제한할 수도 있습니다.

```ipython
In [31]: s2.str.split("_", expand=True, n=1)
Out[31]: 
     0    1
0    a  b_c
1    c  d_e
2  NaN  NaN
3    f  g_h
```

`rsplit`은 `split`과 비슷하지만 반대 방향으로, 즉 문자열의 끝에서 시작 쪽으로 동작합니다.

```ipython
In [32]: s2.str.rsplit("_", expand=True, n=1)
Out[32]: 
     0    1
0  a_b    c
1  c_d    e
2  NaN  NaN
3  f_g    h
```

`replace`는 선택적으로 [정규식](https://docs.python.org/3/library/re.html)을 사용합니다.

```ipython
In [33]: s3 = pd.Series(
   ....:     ["A", "B", "C", "Aaba", "Baca", "", np.nan, "CABA", "dog", "cat"],
   ....:     dtype="str",
   ....: )
   ....: 

In [34]: s3
Out[34]: 
0       A
1       B
2       C
3    Aaba
4    Baca
5        
6     NaN
7    CABA
8     dog
9     cat
dtype: str

In [35]: s3.str.replace("^.a|dog", "XX-XX ", case=False, regex=True)
Out[35]: 
0           A
1           B
2           C
3    XX-XX ba
4    XX-XX ca
5            
6         NaN
7    XX-XX BA
8      XX-XX 
9     XX-XX t
dtype: str
```

버전 2.0에서 변경: `regex=True`와 함께 쓴 단일 문자 패턴도 정규식으로 취급됩니다.

```ipython
In [36]: s4 = pd.Series(["a.b", ".", "b", np.nan, ""], dtype="str")

In [37]: s4
Out[37]: 
0    a.b
1      .
2      b
3    NaN
4       
dtype: str

In [38]: s4.str.replace(".", "a", regex=True)
Out[38]: 
0    aaa
1      a
2      a
3    NaN
4       
dtype: str
```

문자열을 리터럴로 치환하고 싶다면([`str.replace()`](../../python/builtins/stdtypes.md#str.replace "(in Python v3.15)")와 같음) 각 문자를 이스케이프하는 대신 선택적 `regex` 매개변수를 `False`로 설정하면 됩니다. 이 경우 `pat`과 `repl`은 모두 문자열이어야 합니다.

```ipython
In [39]: dollars = pd.Series(["12", "-$10", "$10,000"], dtype="str")

# These lines are equivalent
In [40]: dollars.str.replace(r"-\$", "-", regex=True)
Out[40]: 
0         12
1        -10
2    $10,000
dtype: str

In [41]: dollars.str.replace("-$", "-", regex=False)
Out[41]: 
0         12
1        -10
2    $10,000
dtype: str
```

`replace` 메서드는 치환할 것으로 콜러블도 받을 수 있습니다. 콜러블은 [`re.sub()`](../../python/library/re.md#re.sub "(in Python v3.15)")를 사용해 모든 `pat`에 대해 호출됩니다. 콜러블은 위치 인수 하나(정규식 객체)를 받아 문자열을 반환해야 합니다.

```ipython
# Reverse every lowercase alphabetic word
In [42]: pat = r"[a-z]+"

In [43]: def repl(m):
   ....:     return m.group(0)[::-1]
   ....: 

In [44]: pd.Series(["foo 123", "bar baz", np.nan], dtype="str").str.replace(
   ....:     pat, repl, regex=True
   ....: )
   ....: 
Out[44]: 
0    oof 123
1    rab zab
2        NaN
dtype: str

# Using regex groups
In [45]: pat = r"(?P<one>\w+) (?P<two>\w+) (?P<three>\w+)"

In [46]: def repl(m):
   ....:     return m.group("two").swapcase()
   ....: 

In [47]: pd.Series(["Foo Bar Baz", np.nan], dtype="str").str.replace(
   ....:     pat, repl, regex=True
   ....: )
   ....: 
Out[47]: 
0    bAR
1    NaN
dtype: str
```

`replace` 메서드는 [`re.compile()`](../../python/library/re.md#re.compile "(in Python v3.15)")로 컴파일한 정규식 객체도 패턴으로 받습니다. 모든 플래그는 컴파일된 정규식 객체에 포함해야 합니다.

```ipython
In [48]: import re

In [49]: regex_pat = re.compile(r"^.a|dog", flags=re.IGNORECASE)

In [50]: s3.str.replace(regex_pat, "XX-XX ", regex=True)
Out[50]: 
0           A
1           B
2           C
3    XX-XX ba
4    XX-XX ca
5            
6         NaN
7    XX-XX BA
8      XX-XX 
9     XX-XX t
dtype: str
```

컴파일된 정규식 객체로 `replace`를 호출하면서 `flags` 인수를 포함하면 `ValueError`가 발생합니다.

```ipython
In [51]: s3.str.replace(regex_pat, 'XX-XX ', flags=re.IGNORECASE)
---------------------------------------------------------------------------
ValueError: case and flags cannot be set when pat is a compiled regex
```

`removeprefix`와 `removesuffix`는 [Python 3.9](https://docs.python.org/3/library/stdtypes.html#str.removeprefix)에 추가된 `str.removeprefix` 및 `str.removesuffix`와 효과가 같습니다.

```ipython
In [52]: s = pd.Series(["str_foo", "str_bar", "no_prefix"])

In [53]: s.str.removeprefix("str_")
Out[53]: 
0          foo
1          bar
2    no_prefix
dtype: str

In [54]: s = pd.Series(["foo_str", "bar_str", "no_suffix"])

In [55]: s.str.removesuffix("_str")
Out[55]: 
0          foo
1          bar
2    no_suffix
dtype: str
```

## 이어 붙이기

`Series`나 `Index`를 자기 자신이나 다른 것과 이어 붙이는 방법은 여러 가지이며, 모두 [`cat()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.cat.html#pandas.Series.str.cat "(pandasref에서)") 또는 `Index.str.cat`에 기반합니다.

### 단일 Series를 문자열 하나로 이어 붙이기

`Series`(또는 `Index`)의 내용을 이어 붙일 수 있습니다.

```ipython
In [56]: s = pd.Series(["a", "b", "c", "d"], dtype="str")

In [57]: s.str.cat(sep=",")
Out[57]: 'a,b,c,d'
```

지정하지 않으면 구분자를 위한 키워드 `sep`의 기본값은 빈 문자열 `sep=''`입니다.

```ipython
In [58]: s.str.cat()
Out[58]: 'abcd'
```

기본적으로 결측값은 무시됩니다. `na_rep`을 사용하면 결측값에 표현을 부여할 수 있습니다.

```ipython
In [59]: t = pd.Series(["a", "b", np.nan, "d"], dtype="str")

In [60]: t.str.cat(sep=",")
Out[60]: 'a,b,d'

In [61]: t.str.cat(sep=",", na_rep="-")
Out[61]: 'a,b,-,d'
```

### Series와 리스트 유사 객체를 Series로 이어 붙이기

[`cat()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.cat.html#pandas.Series.str.cat "(pandasref에서)")의 첫 번째 인수는 호출하는 `Series`(또는 `Index`)와 길이가 같은 리스트 유사 객체일 수 있습니다.

```ipython
In [62]: s.str.cat(["A", "B", "C", "D"])
Out[62]: 
0    aA
1    bB
2    cC
3    dD
dtype: str
```

`na_rep`을 지정하지 *않는 한* 어느 쪽에든 결측값이 있으면 결과에도 결측값이 생깁니다.

```ipython
In [63]: s.str.cat(t)
Out[63]: 
0     aa
1     bb
2    NaN
3     dd
dtype: str

In [64]: s.str.cat(t, na_rep="-")
Out[64]: 
0    aa
1    bb
2    c-
3    dd
dtype: str
```

### Series와 배열 유사 객체를 Series로 이어 붙이기

매개변수 `others`는 2차원일 수도 있습니다. 이 경우 행의 수가 호출하는 `Series`(또는 `Index`)의 길이와 같아야 합니다.

```ipython
In [65]: d = pd.concat([t, s], axis=1)

In [66]: s
Out[66]: 
0    a
1    b
2    c
3    d
dtype: str

In [67]: d
Out[67]: 
     0  1
0    a  a
1    b  b
2  NaN  c
3    d  d

In [68]: s.str.cat(d, na_rep="-")
Out[68]: 
0    aaa
1    bbb
2    c-c
3    ddd
dtype: str
```

### 정렬하면서 Series와 인덱싱된 객체를 Series로 이어 붙이기

`Series`나 `DataFrame`과 이어 붙일 때는 `join` 키워드를 설정해 이어 붙이기 전에 인덱스를 정렬할 수 있습니다.

```ipython
In [69]: u = pd.Series(["b", "d", "a", "c"], index=[1, 3, 0, 2], dtype="str")

In [70]: s
Out[70]: 
0    a
1    b
2    c
3    d
dtype: str

In [71]: u
Out[71]: 
1    b
3    d
0    a
2    c
dtype: str

In [72]: s.str.cat(u)
Out[72]: 
0    aa
1    bb
2    cc
3    dd
dtype: str

In [73]: s.str.cat(u, join="left")
Out[73]: 
0    aa
1    bb
2    cc
3    dd
dtype: str
```

`join`에는 일반적인 옵션(`'left', 'outer', 'inner', 'right'` 중 하나)을 사용할 수 있습니다. 특히 정렬한다는 것은 길이가 더 이상 일치할 필요가 없다는 뜻이기도 합니다.

```ipython
In [74]: v = pd.Series(["z", "a", "b", "d", "e"], index=[-1, 0, 1, 3, 4], dtype="str")

In [75]: s
Out[75]: 
0    a
1    b
2    c
3    d
dtype: str

In [76]: v
Out[76]: 
-1    z
 0    a
 1    b
 3    d
 4    e
dtype: str

In [77]: s.str.cat(v, join="left", na_rep="-")
Out[77]: 
0    aa
1    bb
2    c-
3    dd
dtype: str

In [78]: s.str.cat(v, join="outer", na_rep="-")
Out[78]: 
-1    -z
0     aa
1     bb
2     c-
3     dd
4     -e
dtype: str
```

`others`가 `DataFrame`일 때도 같은 정렬을 사용할 수 있습니다.

```ipython
In [79]: f = d.loc[[3, 2, 1, 0], :]

In [80]: s
Out[80]: 
0    a
1    b
2    c
3    d
dtype: str

In [81]: f
Out[81]: 
     0  1
3    d  d
2  NaN  c
1    b  b
0    a  a

In [82]: s.str.cat(f, join="left", na_rep="-")
Out[82]: 
0    aaa
1    bbb
2    c-c
3    ddd
dtype: str
```

### Series와 여러 객체를 Series로 이어 붙이기

여러 배열 유사 항목(구체적으로 `Series`, `Index`, `np.ndarray`의 1차원 변형)을 리스트 유사 컨테이너(이터레이터, `dict` 뷰 등 포함)에 담아 결합할 수 있습니다.

```ipython
In [83]: s
Out[83]: 
0    a
1    b
2    c
3    d
dtype: str

In [84]: u
Out[84]: 
1    b
3    d
0    a
2    c
dtype: str

In [85]: s.str.cat([u, u.to_numpy()], join="left")
Out[85]: 
0    aab
1    bbd
2    cca
3    ddc
dtype: str
```

전달한 리스트 유사 객체 안에서 인덱스가 없는 모든 요소(예: `np.ndarray`)는 호출하는 `Series`(또는 `Index`)와 길이가 같아야 하지만, `Series`와 `Index`는 (`join=None`으로 정렬을 끄지 않는 한) 길이가 임의일 수 있습니다.

```ipython
In [86]: v
Out[86]: 
-1    z
 0    a
 1    b
 3    d
 4    e
dtype: str

In [87]: s.str.cat([v, u, u.to_numpy()], join="outer", na_rep="-")
Out[87]: 
-1    -z--
0     aaab
1     bbbd
2     c-ca
3     dddc
4     -e--
dtype: str
```

서로 다른 인덱스를 담은 `others` 리스트 유사 객체에 `join='right'`를 사용하면, 이 인덱스들의 합집합이 최종 이어 붙이기의 기준으로 사용됩니다.

```ipython
In [88]: u.loc[[3]]
Out[88]: 
3    d
dtype: str

In [89]: v.loc[[-1, 0]]
Out[89]: 
-1    z
 0    a
dtype: str

In [90]: s.str.cat([u.loc[[3]], v.loc[[-1, 0]]], join="right", na_rep="-")
Out[90]: 
 3    dd-
-1    --z
 0    a-a
dtype: str
```

## `.str`로 인덱싱하기

`[]` 표기법을 사용해 위치로 직접 인덱싱할 수 있습니다. 문자열의 끝을 넘어 인덱싱하면 결과는 `NaN`입니다.

```ipython
In [91]: s = pd.Series(
   ....:     ["A", "B", "C", "Aaba", "Baca", np.nan, "CABA", "dog", "cat"], dtype="str"
   ....: )
   ....: 

In [92]: s.str[0]
Out[92]: 
0      A
1      B
2      C
3      A
4      B
5    NaN
6      C
7      d
8      c
dtype: str

In [93]: s.str[1]
Out[93]: 
0    NaN
1    NaN
2    NaN
3      a
4      a
5    NaN
6      A
7      o
8      a
dtype: str
```

## 부분 문자열 추출하기

### 각 대상에서 첫 번째 일치 추출하기(extract)

`extract` 메서드는 캡처 그룹이 적어도 하나 있는 [정규식](https://docs.python.org/3/library/re.html)을 받습니다.

그룹이 둘 이상인 정규식을 추출하면 그룹마다 열이 하나씩 있는 DataFrame을 반환합니다.

```ipython
In [94]: pd.Series(
   ....:     ["a1", "b2", "c3"],
   ....:     dtype="str",
   ....: ).str.extract(r"([ab])(\d)", expand=False)
   ....: 
Out[94]: 
     0    1
0    a    1
1    b    2
2  NaN  NaN
```

일치하지 않는 요소는 `NaN`으로 채워진 행을 반환합니다. 따라서 지저분한 문자열의 Series를, 튜플에 접근하기 위한 `get()`이나 `re.match` 객체 없이도, 정리되었거나 더 유용한 문자열이 있고 인덱스가 같은 Series나 DataFrame으로 “변환”할 수 있습니다. 일치하는 것이 없어 결과에 `NaN`만 있더라도 결과의 dtype은 항상 object입니다.

다음과 같은 이름 있는 그룹과

```ipython
In [95]: pd.Series(["a1", "b2", "c3"], dtype="str").str.extract(
   ....:     r"(?P<letter>[ab])(?P<digit>\d)", expand=False
   ....: )
   ....: 
Out[95]: 
  letter digit
0      a     1
1      b     2
2    NaN   NaN
```

다음과 같은 선택적 그룹도

```ipython
In [96]: pd.Series(
   ....:     ["a1", "b2", "3"],
   ....:     dtype="str",
   ....: ).str.extract(r"([ab])?(\d)", expand=False)
   ....: 
Out[96]: 
     0  1
0    a  1
1    b  2
2  NaN  3
```

사용할 수 있습니다. 정규식에 캡처 그룹 이름이 있으면 열 이름으로 사용되고, 그렇지 않으면 캡처 그룹 번호가 사용된다는 점에 유의하세요.

그룹이 하나인 정규식을 추출할 때 `expand=True`이면 열이 하나인 `DataFrame`을 반환합니다.

```ipython
In [97]: pd.Series(["a1", "b2", "c3"], dtype="str").str.extract(r"[ab](\d)", expand=True)
Out[97]: 
     0
0    1
1    2
2  NaN
```

`expand=False`이면 Series를 반환합니다.

```ipython
In [98]: pd.Series(["a1", "b2", "c3"], dtype="str").str.extract(r"[ab](\d)", expand=False)
Out[98]: 
0      1
1      2
2    NaN
dtype: str
```

캡처 그룹이 정확히 하나인 정규식으로 `Index`에 호출할 때 `expand=True`이면 열이 하나인 `DataFrame`을 반환합니다.

```ipython
In [99]: s = pd.Series(["a1", "b2", "c3"], ["A11", "B22", "C33"], dtype="str")

In [100]: s
Out[100]: 
A11    a1
B22    b2
C33    c3
dtype: str

In [101]: s.index.str.extract("(?P<letter>[a-zA-Z])", expand=True)
Out[101]: 
  letter
0      A
1      B
2      C
```

`expand=False`이면 `Index`를 반환합니다.

```ipython
In [102]: s.index.str.extract("(?P<letter>[a-zA-Z])", expand=False)
Out[102]: Index(['A', 'B', 'C'], dtype='str', name='letter')
```

캡처 그룹이 둘 이상인 정규식으로 `Index`에 호출할 때 `expand=True`이면 `DataFrame`을 반환합니다.

```ipython
In [103]: s.index.str.extract("(?P<letter>[a-zA-Z])([0-9]+)", expand=True)
Out[103]: 
  letter   1
0      A  11
1      B  22
2      C  33
```

`expand=False`이면 `ValueError`가 발생합니다.

```ipython
In [104]: s.index.str.extract("(?P<letter>[a-zA-Z])([0-9]+)", expand=False)
---------------------------------------------------------------------------
ValueError                                Traceback (most recent call last)
Cell In[104], line 1
----> 1 s.index.str.extract("(?P<letter>[a-zA-Z])([0-9]+)", expand=False)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/strings/accessor.py:142, in forbid_nonstring_types.<locals>._forbid_nonstring_types.<locals>.wrapper(self, *args, **kwargs)
    137     msg = (
    138         f"Cannot use .str.{func_name} with values of "
    139         f"inferred dtype '{self._inferred_dtype}'."
    140     )
    141     raise TypeError(msg)
--> 142 return func(self, *args, **kwargs)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/strings/accessor.py:3498, in StringMethods.extract(self, pat, flags, expand)
   3495     raise ValueError("pattern contains no capture groups")
   3497 if not expand and regex.groups > 1 and isinstance(self._data, ABCIndex):
-> 3498     raise ValueError("only one regex group is supported with Index")
   3500 obj = self._data
   3501 result_dtype = _result_dtype(obj)

ValueError: only one regex group is supported with Index
```

아래 표는 `extract(expand=False)`의 동작을 요약합니다(첫 번째 열은 입력 대상, 첫 번째 행은 정규식의 그룹 수)

|  |  |  |
| --- | --- | --- |
|  | 그룹 1개 | 그룹 2개 이상 |
| Index | Index | ValueError |
| Series | Series | DataFrame |

### 각 대상에서 모든 일치 추출하기(extractall)

(첫 번째 일치만 반환하는) `extract`와 달리

```ipython
In [105]: s = pd.Series(["a1a2", "b1", "c1"], index=["A", "B", "C"], dtype="str")

In [106]: s
Out[106]: 
A    a1a2
B      b1
C      c1
dtype: str

In [107]: two_groups = "(?P<letter>[a-z])(?P<digit>[0-9])"

In [108]: s.str.extract(two_groups, expand=True)
Out[108]: 
  letter digit
A      a     1
B      b     1
C      c     1
```

`extractall` 메서드는 모든 일치를 반환합니다. `extractall`의 결과는 항상 행에 `MultiIndex`가 있는 `DataFrame`입니다. `MultiIndex`의 마지막 레벨은 이름이 `match`이며 대상 안에서의 순서를 나타냅니다.

```ipython
In [109]: s.str.extractall(two_groups)
Out[109]: 
        letter digit
  match             
A 0          a     1
  1          a     2
B 0          b     1
C 0          c     1
```

Series의 각 대상 문자열에 일치가 정확히 하나 있으면

```ipython
In [110]: s = pd.Series(["a3", "b3", "c2"], dtype="str")

In [111]: s
Out[111]: 
0    a3
1    b3
2    c2
dtype: str
```

`extractall(pat).xs(0, level='match')`는 `extract(pat)`와 같은 결과를 냅니다.

```ipython
In [112]: extract_result = s.str.extract(two_groups, expand=True)

In [113]: extract_result
Out[113]: 
  letter digit
0      a     3
1      b     3
2      c     2

In [114]: extractall_result = s.str.extractall(two_groups)

In [115]: extractall_result
Out[115]: 
        letter digit
  match             
0 0          a     3
1 0          b     3
2 0          c     2

In [116]: extractall_result.xs(0, level="match")
Out[116]: 
  letter digit
0      a     3
1      b     3
2      c     2
```

`Index`도 `.str.extractall`을 지원합니다. 이는 기본 인덱스(0부터 시작)가 있는 `Series.str.extractall`과 결과가 같은 `DataFrame`을 반환합니다.

```ipython
In [117]: pd.Index(["a1a2", "b1", "c1"]).str.extractall(two_groups)
Out[117]: 
        letter digit
  match             
0 0          a     1
  1          a     2
1 0          b     1
2 0          c     1

In [118]: pd.Series(["a1a2", "b1", "c1"], dtype="str").str.extractall(two_groups)
Out[118]: 
        letter digit
  match             
0 0          a     1
  1          a     2
1 0          b     1
2 0          c     1
```

## 패턴과 일치하거나 패턴을 포함하는 문자열 검사하기

요소에 패턴이 포함되어 있는지 확인할 수 있습니다.

```ipython
In [119]: pattern = r"[0-9][a-z]"

In [120]: pd.Series(
   .....:     ["1", "2", "3a", "3b", "03c", "4dx"],
   .....:     dtype="str",
   .....: ).str.contains(pattern)
   .....: 
Out[120]: 
0    False
1    False
2     True
3     True
4     True
5     True
dtype: bool
```

또는 요소가 패턴과 일치하는지 확인할 수 있습니다.

```ipython
In [121]: pd.Series(
   .....:     ["1", "2", "3a", "3b", "03c", "4dx"],
   .....:     dtype="str",
   .....: ).str.match(pattern)
   .....: 
Out[121]: 
0    False
1    False
2     True
3     True
4    False
5     True
dtype: bool
```

```ipython
In [122]: pd.Series(
   .....:     ["1", "2", "3a", "3b", "03c", "4dx"],
   .....:     dtype="str",
   .....: ).str.fullmatch(pattern)
   .....: 
Out[122]: 
0    False
1    False
2     True
3     True
4    False
5    False
dtype: bool
```

참고

`match`, `fullmatch`, `contains`의 차이는 엄격함입니다. `fullmatch`는 문자열 전체가 정규식과 일치하는지 검사하고, `match`는 문자열의 첫 문자에서 시작하는 정규식 일치가 있는지 검사하며, `contains`는 문자열 안의 어느 위치에든 정규식 일치가 있는지 검사합니다.

이 세 일치 모드에 해당하는 `re` 패키지의 함수는 각각 [re.fullmatch](https://docs.python.org/3/library/re.html#re.fullmatch), [re.match](https://docs.python.org/3/library/re.html#re.match), [re.search](https://docs.python.org/3/library/re.html#re.search)입니다.

`match`, `fullmatch`, `contains`, `startswith`, `endswith` 같은 메서드는 결측값을 True나 False로 간주할 수 있도록 추가 `na` 인수를 받습니다.

```ipython
In [123]: s4 = pd.Series(
   .....:     ["A", "B", "C", "Aaba", "Baca", np.nan, "CABA", "dog", "cat"], dtype="str"
   .....: )
   .....: 

In [124]: s4.str.contains("A", na=False)
Out[124]: 
0     True
1    False
2    False
3     True
4    False
5    False
6     True
7    False
8    False
dtype: bool
```

## 지시 변수 만들기

문자열 열에서 더미 변수를 추출할 수 있습니다. 예를 들어 `'|'`로 구분되어 있으면 다음과 같이 합니다.

```ipython
In [125]: s = pd.Series(["a", "a|b", np.nan, "a|c"], dtype="str")

In [126]: s.str.get_dummies(sep="|")
Out[126]: 
   a  b  c
0  1  0  0
1  1  1  0
2  0  0  0
3  1  0  1
```

문자열 `Index`도 `get_dummies`를 지원하며 `MultiIndex`를 반환합니다.

```ipython
In [127]: idx = pd.Index(["a", "a|b", np.nan, "a|c"])

In [128]: idx.str.get_dummies(sep="|")
Out[128]: 
MultiIndex([(1, 0, 0),
            (1, 1, 0),
            (0, 0, 0),
            (1, 0, 1)],
           names=['a', 'b', 'c'])
```

[`get_dummies()`](https://pandas.pydata.org/docs/reference/api/pandas.get_dummies.html#pandas.get_dummies "(pandasref에서)")도 참고하세요.

## 동작의 차이

동작의 차이는 주로 NA 값의 종류 때문에 생깁니다.

### NA 값이 `np.nan`인 `StringDtype`

1. `dtype="object"`와 마찬가지로, **정수** 출력을 반환하는 [문자열 접근자 메서드](https://pandas.pydata.org/docs/reference/series.html#api-series-str "(pandasref에서)")는 NA 값이 있는지에 따라 dtype이 int이거나 float인 NumPy 배열을 반환합니다. **불리언** 출력을 반환하는 메서드는 dtype이 bool인 NumPy 배열을 반환하며, NA 값을 만나면 값은 `False`입니다.

   ```ipython
   In [129]: s = pd.Series(["a", None, "b"], dtype="str")

   In [130]: s
   Out[130]: 
   0      a
   1    NaN
   2      b
   dtype: str

   In [131]: s.str.count("a")
   Out[131]: 
   0    1.0
   1    NaN
   2    0.0
   dtype: float64

   In [132]: s.dropna().str.count("a")
   Out[132]: 
   0    1
   2    0
   dtype: int64
   ```

   NA 값이 있으면 출력 dtype은 float64입니다. 그러나 **불리언** 출력에서는 NA 값에 대해 `False`가 됩니다.

   ```ipython
   In [133]: s.str.isdigit()
   Out[133]: 
   0    False
   1    False
   2    False
   dtype: bool

   In [134]: s.str.match("a")
   Out[134]: 
   0     True
   1    False
   2    False
   dtype: bool
   ```
2. 기반 배열에는 바이트가 아니라 문자열만 담을 수 있으므로 [`Series.str.decode()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.decode.html#pandas.Series.str.decode "(pandasref에서)") 같은 일부 문자열 메서드는 사용할 수 없습니다.
3. 비교 연산은 dtype이 bool인 NumPy 배열을 반환합니다. 결측값은 `np.nan`과 마찬가지로 비교하면 항상 같지 않습니다.

### NA 값이 `pd.NA`인 `StringDtype`

1. **정수** 출력을 반환하는 [문자열 접근자 메서드](https://pandas.pydata.org/docs/reference/series.html#api-series-str "(pandasref에서)")는 (NA 값이 있는지에 따라) int나 float dtype이 아니라 항상 널 허용 정수 dtype을 반환합니다. **불리언** 출력을 반환하는 메서드는 널 허용 불리언 dtype을 반환합니다.

   ```ipython
   In [135]: s = pd.Series(["a", None, "b"], dtype="string")

   In [136]: s
   Out[136]: 
   0       a
   1    <NA>
   2       b
   dtype: string

   In [137]: s.str.count("a")
   Out[137]: 
   0       1
   1    <NA>
   2       0
   dtype: Int64

   In [138]: s.dropna().str.count("a")
   Out[138]: 
   0    1
   2    0
   dtype: Int64
   ```

   두 출력 모두 `Int64` dtype입니다. 불리언 값을 반환하는 메서드도 마찬가지입니다.

   ```ipython
   In [139]: s.str.isdigit()
   Out[139]: 
   0    False
   1     <NA>
   2    False
   dtype: boolean

   In [140]: s.str.match("a")
   Out[140]: 
   0     True
   1     <NA>
   2    False
   dtype: boolean
   ```
2. 기반 배열에는 바이트가 아니라 문자열만 담을 수 있으므로 [`Series.str.decode()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.decode.html#pandas.Series.str.decode "(pandasref에서)") 같은 일부 문자열 메서드는 사용할 수 없습니다.
3. 비교 연산은 `bool` dtype 객체가 아니라 [`BooleanDtype`](https://pandas.pydata.org/docs/reference/api/pandas.BooleanDtype.html#pandas.BooleanDtype "(pandasref에서)") 객체를 반환합니다. 결측값은 `numpy.nan`처럼 항상 같지 않다고 비교되는 대신 비교 연산에서 전파됩니다.

중요

이 문서의 나머지 부분에 나오는 모든 내용은 `'str'`, `'string'`, `object` dtype에 똑같이 적용됩니다.

## 네 가지 [`StringDtype`](https://pandas.pydata.org/docs/reference/api/pandas.StringDtype.html#pandas.StringDtype "(pandasref에서)") 변형

사용자가 사용할 수 있는 [`StringDtype`](https://pandas.pydata.org/docs/reference/api/pandas.StringDtype.html#pandas.StringDtype "(pandasref에서)") 변형은 네 가지이며, [`StringDtype`](https://pandas.pydata.org/docs/reference/api/pandas.StringDtype.html#pandas.StringDtype "(pandasref에서)")의 `storage`와 `na_value` 매개변수로 제어합니다. 런타임에는 [`StringDtype.storage`](https://pandas.pydata.org/docs/reference/api/pandas.StringDtype.storage.html#pandas.StringDtype.storage "(pandasref에서)")와 [`StringDtype.na_value`](https://pandas.pydata.org/docs/reference/api/pandas.StringDtype.na_value.html#pandas.StringDtype.na_value "(pandasref에서)") 어트리뷰트로 확인할 수 있습니다.

### `np.nan` 값을 사용하는 Python 저장 방식

참고

이는 *PyArrow가 설치되어 있지 않을 때*의 `dtype='str'`과 같습니다.

구현은 Python 문자열 객체를 직접 저장하는 NumPy object 배열을 사용하며, 그래서 여기서 저장 방식을 `'python'`이라고 부릅니다. 이 배열의 NA 값은 `np.nan`으로 표현되고 그와 같이 동작합니다.

```ipython
In [141]: pd.Series(
   .....:     ["a", "b", None, np.nan, pd.NA],
   .....:     dtype=pd.StringDtype(storage="python", na_value=np.nan)
   .....: )
   .....: 
Out[141]: 
0      a
1      b
2    NaN
3    NaN
4    NaN
dtype: str
```

마지막 세 값은 모두 pandas가 NA 값으로 추론하므로 `np.nan`으로 저장된다는 점에 주목하세요.

### `np.nan` 값을 사용하는 PyArrow 저장 방식

참고

이는 *PyArrow가 설치되어 있을 때*의 `dtype='str'`과 같습니다.

구현은 PyArrow 배열을 사용하지만, 이 배열의 NA 값은 `np.nan`으로 표현되고 그와 같이 동작합니다.

```ipython
In [142]: pd.Series(
   .....:     ["a", "b", None, np.nan, pd.NA],
   .....:     dtype=pd.StringDtype(storage="pyarrow", na_value=np.nan)
   .....: )
   .....: 
Out[142]: 
0      a
1      b
2    NaN
3    NaN
4    NaN
dtype: str
```

마지막 세 값은 모두 pandas가 NA 값으로 추론하므로 `np.nan`으로 저장된다는 점에 주목하세요.

### `pd.NA` 값을 사용하는 Python 저장 방식

참고

이는 *PyArrow가 설치되어 있지 않을 때*의 `dtype='string'`과 같습니다.

구현은 Python 문자열 객체를 직접 저장하는 NumPy object 배열을 사용하며, 그래서 여기서 저장 방식을 `'python'`이라고 부릅니다. 이 배열의 NA 값은 `pd.NA`로 표현되고 그와 같이 동작합니다.

```ipython
In [143]: pd.Series(
   .....:     ["a", "b", None, np.nan, pd.NA],
   .....:     dtype=pd.StringDtype(storage="python", na_value=pd.NA)
   .....: )
   .....: 
Out[143]: 
0       a
1       b
2    <NA>
3    <NA>
4    <NA>
dtype: string
```

마지막 세 값은 모두 pandas가 NA 값으로 추론하므로 `pd.NA`로 저장된다는 점에 주목하세요.

### `pd.NA` 값을 사용하는 PyArrow 저장 방식

참고

이는 *PyArrow가 설치되어 있을 때*의 `dtype='string'`과 같습니다.

구현은 PyArrow 배열을 사용합니다. 이 배열의 NA 값은 `pd.NA`로 표현되고 그와 같이 동작합니다.

```ipython
In [144]: pd.Series(
   .....:     ["a", "b", None, np.nan, pd.NA],
   .....:     dtype=pd.StringDtype(storage="pyarrow", na_value=pd.NA)
   .....: )
   .....: 
Out[144]: 
0       a
1       b
2    <NA>
3    <NA>
4    <NA>
dtype: string
```

마지막 세 값은 모두 pandas가 NA 값으로 추론하므로 `pd.NA`로 저장된다는 점에 주목하세요.

## 메서드 요약

| 메서드 | 설명 |
| --- | --- |
| [`cat()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.cat.html#pandas.Series.str.cat "(pandasref에서)") | 문자열을 이어 붙입니다 |
| [`split()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.split.html#pandas.Series.str.split "(pandasref에서)") | 구분자로 문자열을 분할합니다 |
| [`rsplit()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.rsplit.html#pandas.Series.str.rsplit "(pandasref에서)") | 문자열의 끝에서부터 구분자로 문자열을 분할합니다 |
| [`get()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.get.html#pandas.Series.str.get "(pandasref에서)") | 각 요소를 인덱싱합니다(i번째 요소를 가져옴) |
| [`join()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.join.html#pandas.Series.str.join "(pandasref에서)") | Series의 각 요소에 있는 문자열을 전달한 구분자로 결합합니다 |
| [`get_dummies()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.get_dummies.html#pandas.Series.str.get_dummies "(pandasref에서)") | 구분자로 문자열을 분할해 더미 변수의 DataFrame을 반환합니다 |
| [`contains()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.contains.html#pandas.Series.str.contains "(pandasref에서)") | 각 문자열에 패턴/정규식이 포함되어 있는지를 나타내는 불리언 배열을 반환합니다 |
| [`replace()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.replace.html#pandas.Series.str.replace "(pandasref에서)") | 패턴/정규식/문자열이 나타난 곳을 다른 문자열이나, 나타난 것을 인수로 받은 콜러블의 반환값으로 치환합니다 |
| [`removeprefix()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.removeprefix.html#pandas.Series.str.removeprefix "(pandasref에서)") | 문자열에서 접두사를 제거합니다. 즉 문자열이 접두사로 시작할 때만 제거합니다. |
| [`removesuffix()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.removesuffix.html#pandas.Series.str.removesuffix "(pandasref에서)") | 문자열에서 접미사를 제거합니다. 즉 문자열이 접미사로 끝날 때만 제거합니다. |
| [`repeat()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.repeat.html#pandas.Series.str.repeat "(pandasref에서)") | 값을 반복합니다(`s.str.repeat(3)`은 `x * 3`과 같음) |
| [`pad()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.pad.html#pandas.Series.str.pad "(pandasref에서)") | 문자열의 양옆에 공백을 추가합니다 |
| [`center()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.center.html#pandas.Series.str.center "(pandasref에서)") | `str.center`와 같습니다 |
| [`ljust()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.ljust.html#pandas.Series.str.ljust "(pandasref에서)") | `str.ljust`와 같습니다 |
| [`rjust()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.rjust.html#pandas.Series.str.rjust "(pandasref에서)") | `str.rjust`와 같습니다 |
| [`zfill()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.zfill.html#pandas.Series.str.zfill "(pandasref에서)") | `str.zfill`과 같습니다 |
| [`wrap()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.wrap.html#pandas.Series.str.wrap "(pandasref에서)") | 긴 문자열을 길이가 주어진 너비보다 작은 줄로 분할합니다 |
| [`slice()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.slice.html#pandas.Series.str.slice "(pandasref에서)") | Series의 각 문자열을 슬라이싱합니다 |
| [`slice_replace()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.slice_replace.html#pandas.Series.str.slice_replace "(pandasref에서)") | 각 문자열의 슬라이스를 전달한 값으로 바꿉니다 |
| [`count()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.count.html#pandas.Series.str.count "(pandasref에서)") | 패턴이 나타난 횟수를 셉니다 |
| [`startswith()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.startswith.html#pandas.Series.str.startswith "(pandasref에서)") | 각 요소에 대한 `str.startswith(pat)`와 같습니다 |
| [`endswith()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.endswith.html#pandas.Series.str.endswith "(pandasref에서)") | 각 요소에 대한 `str.endswith(pat)`와 같습니다 |
| [`findall()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.findall.html#pandas.Series.str.findall "(pandasref에서)") | 각 문자열에서 패턴/정규식이 나타난 모든 것의 리스트를 계산합니다 |
| [`match()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.match.html#pandas.Series.str.match "(pandasref에서)") | 각 요소에 `re.match`를 호출해 일치한 그룹을 리스트로 반환합니다 |
| [`extract()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.extract.html#pandas.Series.str.extract "(pandasref에서)") | 각 요소에 `re.search`를 호출해, 요소마다 행이 하나이고 정규식 캡처 그룹마다 열이 하나인 DataFrame을 반환합니다 |
| [`extractall()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.extractall.html#pandas.Series.str.extractall "(pandasref에서)") | 각 요소에 `re.findall`을 호출해, 일치마다 행이 하나이고 정규식 캡처 그룹마다 열이 하나인 DataFrame을 반환합니다 |
| [`len()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.len.html#pandas.Series.str.len "(pandasref에서)") | 문자열의 길이를 계산합니다 |
| [`strip()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.strip.html#pandas.Series.str.strip "(pandasref에서)") | `str.strip`과 같습니다 |
| [`rstrip()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.rstrip.html#pandas.Series.str.rstrip "(pandasref에서)") | `str.rstrip`과 같습니다 |
| [`lstrip()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.lstrip.html#pandas.Series.str.lstrip "(pandasref에서)") | `str.lstrip`과 같습니다 |
| [`partition()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.partition.html#pandas.Series.str.partition "(pandasref에서)") | `str.partition`과 같습니다 |
| [`rpartition()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.rpartition.html#pandas.Series.str.rpartition "(pandasref에서)") | `str.rpartition`과 같습니다 |
| [`lower()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.lower.html#pandas.Series.str.lower "(pandasref에서)") | `str.lower`와 같습니다 |
| [`casefold()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.casefold.html#pandas.Series.str.casefold "(pandasref에서)") | `str.casefold`와 같습니다 |
| [`upper()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.upper.html#pandas.Series.str.upper "(pandasref에서)") | `str.upper`와 같습니다 |
| [`find()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.find.html#pandas.Series.str.find "(pandasref에서)") | `str.find`와 같습니다 |
| [`rfind()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.rfind.html#pandas.Series.str.rfind "(pandasref에서)") | `str.rfind`와 같습니다 |
| [`index()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.index.html#pandas.Series.str.index "(pandasref에서)") | `str.index`와 같습니다 |
| [`rindex()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.rindex.html#pandas.Series.str.rindex "(pandasref에서)") | `str.rindex`와 같습니다 |
| [`capitalize()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.capitalize.html#pandas.Series.str.capitalize "(pandasref에서)") | `str.capitalize`와 같습니다 |
| [`swapcase()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.swapcase.html#pandas.Series.str.swapcase "(pandasref에서)") | `str.swapcase`와 같습니다 |
| [`normalize()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.normalize.html#pandas.Series.str.normalize "(pandasref에서)") | 유니코드 정규형을 반환합니다. `unicodedata.normalize`와 같습니다 |
| [`translate()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.translate.html#pandas.Series.str.translate "(pandasref에서)") | `str.translate`와 같습니다 |
| [`isalnum()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.isalnum.html#pandas.Series.str.isalnum "(pandasref에서)") | `str.isalnum`과 같습니다 |
| [`isalpha()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.isalpha.html#pandas.Series.str.isalpha "(pandasref에서)") | `str.isalpha`와 같습니다 |
| [`isdigit()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.isdigit.html#pandas.Series.str.isdigit "(pandasref에서)") | `str.isdigit`과 같습니다 |
| [`isspace()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.isspace.html#pandas.Series.str.isspace "(pandasref에서)") | `str.isspace`와 같습니다 |
| [`islower()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.islower.html#pandas.Series.str.islower "(pandasref에서)") | `str.islower`와 같습니다 |
| [`isupper()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.isupper.html#pandas.Series.str.isupper "(pandasref에서)") | `str.isupper`와 같습니다 |
| [`istitle()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.istitle.html#pandas.Series.str.istitle "(pandasref에서)") | `str.istitle`과 같습니다 |
| [`isnumeric()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.isnumeric.html#pandas.Series.str.isnumeric "(pandasref에서)") | `str.isnumeric`과 같습니다 |
| [`isdecimal()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.isdecimal.html#pandas.Series.str.isdecimal "(pandasref에서)") | `str.isdecimal`과 같습니다 |
