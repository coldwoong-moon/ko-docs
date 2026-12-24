<!-- 원문: https://pandas.pydata.org/docs/user_guide/gotchas.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 자주 묻는 질문(FAQ)

## DataFrame 메모리 사용량

[`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")(인덱스 포함)의 메모리 사용량은 [`info()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.info.html#pandas.DataFrame.info "(pandasref에서)")를 호출할 때 표시됩니다. 설정 옵션 `display.memory_usage`([옵션 목록](options.md#options-available) 참고)는 [`info()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.info.html#pandas.DataFrame.info "(pandasref에서)") 메서드를 호출할 때 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 메모리 사용량을 표시할지 지정합니다.

예를 들어 아래 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 메모리 사용량은 [`info()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.info.html#pandas.DataFrame.info "(pandasref에서)")를 호출할 때 표시됩니다.

```ipython
In [1]: dtypes = [
   ...:     "int64",
   ...:     "float64",
   ...:     "datetime64[ns]",
   ...:     "timedelta64[ns]",
   ...:     "complex128",
   ...:     "object",
   ...:     "bool",
   ...: ]
   ...: 

In [2]: n = 5000

In [3]: data = {t: np.random.randint(100, size=n).astype(t) for t in dtypes}

In [4]: df = pd.DataFrame(data)

In [5]: df["categorical"] = df["object"].astype("category")

In [6]: df.info()
<class 'pandas.DataFrame'>
RangeIndex: 5000 entries, 0 to 4999
Data columns (total 8 columns):
 #   Column           Non-Null Count  Dtype          
---  ------           --------------  -----          
 0   int64            5000 non-null   int64          
 1   float64          5000 non-null   float64        
 2   datetime64[ns]   5000 non-null   datetime64[ns] 
 3   timedelta64[ns]  5000 non-null   timedelta64[ns]
 4   complex128       5000 non-null   complex128     
 5   object           5000 non-null   object         
 6   bool             5000 non-null   bool           
 7   categorical      5000 non-null   category       
dtypes: bool(1), category(1), complex128(1), datetime64[ns](1), float64(1), int64(1), object(1), timedelta64[ns](1)
memory usage: 284.1+ KB
```

`+` 기호는 실제 메모리 사용량이 더 클 수 있음을 나타냅니다. pandas는 `dtype=object`인 열의 값이 사용하는 메모리를 세지 않기 때문입니다.

`memory_usage='deep'`을 전달하면 포함된 객체의 전체 사용량을 반영하는 더 정확한 메모리 사용량 보고가 활성화됩니다. 이렇게 더 깊이 조사하는 것은 비용이 클 수 있으므로 선택 사항입니다.

```ipython
In [7]: df.info(memory_usage="deep")
<class 'pandas.DataFrame'>
RangeIndex: 5000 entries, 0 to 4999
Data columns (total 8 columns):
 #   Column           Non-Null Count  Dtype          
---  ------           --------------  -----          
 0   int64            5000 non-null   int64          
 1   float64          5000 non-null   float64        
 2   datetime64[ns]   5000 non-null   datetime64[ns] 
 3   timedelta64[ns]  5000 non-null   timedelta64[ns]
 4   complex128       5000 non-null   complex128     
 5   object           5000 non-null   object         
 6   bool             5000 non-null   bool           
 7   categorical      5000 non-null   category       
dtypes: bool(1), category(1), complex128(1), datetime64[ns](1), float64(1), int64(1), object(1), timedelta64[ns](1)
memory usage: 420.8 KB
```

기본적으로 표시 옵션은 `True`로 설정되어 있지만 [`info()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.info.html#pandas.DataFrame.info "(pandasref에서)")를 호출할 때 `memory_usage` 인수를 전달해 명시적으로 재정의할 수 있습니다.

각 열의 메모리 사용량은 [`memory_usage()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.memory_usage.html#pandas.DataFrame.memory_usage "(pandasref에서)") 메서드를 호출해 확인할 수 있습니다. 이는 인덱스가 열 이름이고 각 열의 메모리 사용량이 바이트로 표시된 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")를 반환합니다. 위 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 경우 각 열의 메모리 사용량과 전체 메모리 사용량은 [`memory_usage()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.memory_usage.html#pandas.DataFrame.memory_usage "(pandasref에서)") 메서드로 확인할 수 있습니다.

```ipython
In [8]: df.memory_usage()
Out[8]: 
Index                132
int64              40000
float64            40000
datetime64[ns]     40000
timedelta64[ns]    40000
complex128         80000
object             40000
bool                5000
categorical         5800
dtype: int64

# total memory usage of dataframe
In [9]: df.memory_usage().sum()
Out[9]: np.int64(290932)
```

기본적으로 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 인덱스의 메모리 사용량이 반환된 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")에 표시되며, `index=False` 인수를 전달해 인덱스의 메모리 사용량을 표시하지 않을 수 있습니다.

```ipython
In [10]: df.memory_usage(index=False)
Out[10]: 
int64              40000
float64            40000
datetime64[ns]     40000
timedelta64[ns]    40000
complex128         80000
object             40000
bool                5000
categorical         5800
dtype: int64
```

[`info()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.info.html#pandas.DataFrame.info "(pandasref에서)") 메서드가 표시하는 메모리 사용량은 [`memory_usage()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.memory_usage.html#pandas.DataFrame.memory_usage "(pandasref에서)") 메서드를 활용해 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 메모리 사용량을 결정하면서, 출력을 사람이 읽기 쉬운 단위(2진 표현, 즉 1KB = 1024바이트)로 서식화합니다.

[범주형 메모리 사용량](categorical.md#categorical-memory)도 참고하세요.

## pandas에서 if/진릿값 문 사용하기

pandas는 무언가를 `bool`로 변환하려고 할 때 오류를 발생시키는 NumPy의 관례를 따릅니다. 이는 `if` 문에서나 불리언 연산 `and`, `or`, `not`을 사용할 때 일어납니다. 다음 코드의 결과가 무엇이어야 하는지는 분명하지 않습니다.

```python
>>> if pd.Series([False, True, False]):
...     pass
```

길이가 0이 아니므로 `True`여야 할까요, 아니면 `False` 값이 있으므로 `False`여야 할까요? 분명하지 않으므로 pandas는 대신 `ValueError`를 발생시킵니다.

```ipython
In [11]: if pd.Series([False, True, False]):
   ....:     print("I was true")
   ....: 
---------------------------------------------------------------------------
ValueError                                Traceback (most recent call last)
Cell In[11], line 1
----> 1 if pd.Series([False, True, False]):
      2     print("I was true")

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/generic.py:1445, in NDFrame.__bool__(self)
   1443     @final
   1444     def __bool__(self) -> NoReturn:
-> 1445         raise ValueError(
   1446             f"The truth value of a {type(self).__name__} is ambiguous. "
   1447             "Use a.empty, a.item(), a.any() or a.all()."
   1448         )

ValueError: The truth value of a Series is ambiguous. Use a.empty, a.item(), a.any() or a.all().
```

[`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")으로 무엇을 할지 명시적으로 선택해야 합니다. 예를 들어 [`any()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.any.html#pandas.DataFrame.any "(pandasref에서)"), [`all()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.all.html#pandas.DataFrame.all "(pandasref에서)"), [`empty()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.empty.html#pandas.DataFrame.empty "(pandasref에서)")를 사용하세요. 또는 pandas 객체가 `None`인지 비교하고 싶을 수도 있습니다.

```ipython
In [12]: if pd.Series([False, True, False]) is not None:
   ....:     print("I was not None")
   ....: 
I was not None
```

다음은 값 중 하나라도 `True`인지 확인하는 방법입니다.

```ipython
In [13]: if pd.Series([False, True, False]).any():
   ....:     print("I am any")
   ....: 
I am any
```

### 비트별 불리언

`==`와 `!=` 같은 비트별 불리언 연산자는 스칼라와 비교할 때 요소별 비교를 수행하는 불리언 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")를 반환합니다.

```ipython
In [14]: s = pd.Series(range(5))

In [15]: s == 4
Out[15]: 
0    False
1    False
2    False
3    False
4     True
dtype: bool
```

더 많은 예제는 [불리언 비교](basics.md#basics-compare)를 참고하세요.

### `in` 연산자 사용하기

[`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")에 Python `in` 연산자를 사용하면 값 중에 포함되는지가 아니라 **인덱스**에 포함되는지를 검사합니다.

```ipython
In [16]: s = pd.Series(range(5), index=list("abcde"))

In [17]: 2 in s
Out[17]: False

In [18]: 'b' in s
Out[18]: True
```

이 동작이 뜻밖이라면, Python 딕셔너리에 `in`을 사용하면 값이 아니라 키를 검사하며 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")는 딕셔너리와 유사하다는 점을 기억하세요. 값에 포함되는지 검사하려면 [`isin()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.isin.html#pandas.Series.isin "(pandasref에서)") 메서드를 사용하세요.

```ipython
In [19]: s.isin([2])
Out[19]: 
a    False
b    False
c     True
d    False
e    False
dtype: bool

In [20]: s.isin([2]).any()
Out[20]: np.True_
```

[`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 경우에도 마찬가지로 `in`은 열 축에 적용되어 열 이름 목록에 포함되는지 검사합니다.

## 사용자 정의 함수(UDF) 메서드에서의 변경

이 섹션은 UDF를 받는 pandas 메서드에 적용됩니다. 특히 [`DataFrame.apply()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.apply.html#pandas.DataFrame.apply "(pandasref에서)"), [`DataFrame.aggregate()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.aggregate.html#pandas.DataFrame.aggregate "(pandasref에서)"), [`DataFrame.transform()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.transform.html#pandas.DataFrame.transform "(pandasref에서)"), [`DataFrame.filter()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.filter.html#pandas.DataFrame.filter "(pandasref에서)") 메서드가 해당합니다.

컨테이너를 순회하는 동안에는 컨테이너를 변경하지 않아야 한다는 것이 프로그래밍의 일반적인 규칙입니다. 변경하면 이터레이터가 무효화되어 예상치 못한 동작이 일어납니다. 다음 예를 생각해 봅시다.

```ipython
In [21]: values = [0, 1, 2, 3, 4, 5]

In [22]: n_removed = 0

In [23]: for k, value in enumerate(values):
   ....:     idx = k - n_removed
   ....:     if value % 2 == 1:
   ....:         del values[idx]
   ....:         n_removed += 1
   ....:     else:
   ....:         values[idx] = value + 1
   ....: 

In [24]: values
Out[24]: [1, 4, 5]
```

아마 결과가 `[1, 3, 5]`일 것이라고 예상했을 것입니다. UDF를 받는 pandas 메서드를 사용할 때 내부적으로 pandas는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")이나 다른 pandas 객체를 순회하는 경우가 많습니다. 따라서 UDF가 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")을 변경하면 예상치 못한 동작이 생길 수 있습니다.

다음은 [`DataFrame.apply()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.apply.html#pandas.DataFrame.apply "(pandasref에서)")를 사용한 비슷한 예입니다.

```ipython
In [25]: def f(s):
   ....:     s.pop("a")
   ....:     return s
   ....: 

In [26]: df = pd.DataFrame({"a": [1, 2, 3], "b": [4, 5, 6]})

In [27]: df.apply(f, axis="columns")
---------------------------------------------------------------------------
KeyError                                  Traceback (most recent call last)
File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexes/base.py:3816, in Index.get_loc(self, key)
   3815 try:
-> 3816     return self._engine.get_loc(casted_key)
   3817 except KeyError as err:

File pandas/_libs/index.pyx:172, in pandas._libs.index.IndexEngine.get_loc()
--> 172 'Could not get source, probably due dynamically evaluated source code.'
File pandas/_libs/index.pyx:201, in pandas._libs.index.IndexEngine.get_loc()
--> 201 'Could not get source, probably due dynamically evaluated source code.'
File pandas/_libs/hashtable_class_helper.pxi:7726, in pandas._libs.hashtable.PyObjectHashTable.get_item()
-> 7726 'Could not get source, probably due dynamically evaluated source code.'
File pandas/_libs/hashtable_class_helper.pxi:7734, in pandas._libs.hashtable.PyObjectHashTable.get_item()
-> 7734 'Could not get source, probably due dynamically evaluated source code.'
KeyError: 'a'

The above exception was the direct cause of the following exception:

KeyError                                  Traceback (most recent call last)
Cell In[27], line 1
----> 1 df.apply(f, axis="columns")

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/frame.py:15427, in DataFrame.apply(self, func, axis, raw, result_type, args, by_row, engine, engine_kwargs, **kwargs)
  15423                 engine_kwargs=engine_kwargs,
  15424                 args=args,
  15425                 kwargs=kwargs,
  15426             )
> 15427             return op.apply().__finalize__(self, method="apply")
  15428         elif hasattr(engine, "__pandas_udf__"):
  15429             if result_type is not None:
  15430                 raise NotImplementedError(

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/apply.py:1106, in FrameApply.apply(self)
   1103 elif self.raw:
   1104     return self.apply_raw(engine=self.engine, engine_kwargs=self.engine_kwargs)
-> 1106 return self.apply_standard()

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/apply.py:1334, in FrameApply.apply_standard(self)
   1332 def apply_standard(self):
   1333     if self.engine == "python":
-> 1334         results, res_index = self.apply_series_generator()
   1335     else:
   1336         results, res_index = self.apply_series_numba()

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/apply.py:1350, in FrameApply.apply_series_generator(self)
   1347 results = {}
   1349 for i, v in enumerate(series_gen):
-> 1350     results[i] = self.func(v, *self.args, **self.kwargs)
   1351     if isinstance(results[i], ABCSeries):
   1352         # If we have a view on v, we need to make a copy because
   1353         #  series_generator will swap out the underlying data
   1354         results[i] = results[i].copy(deep=False)

Cell In[25], line 2, in f(s)
      1 def f(s):
----> 2     s.pop("a")
      3     return s

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/series.py:6360, in Series.pop(self, item)
   6356         1    2
   6357         2    3
   6358         dtype: int64
   6359         """
-> 6360         return super().pop(item=item)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/generic.py:845, in NDFrame.pop(self, item)
    844     def pop(self, item: Hashable) -> Series | Any:
--> 845         result = self[item]
    846         del self[item]
    847 
    848         return result

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/series.py:1102, in Series.__getitem__(self, key)
   1098 
   1099         elif key_is_scalar:
   1100             # Note: GH#50617 in 3.0 we changed int key to always be treated as
   1101             #  a label, matching DataFrame behavior.
-> 1102             return self._get_value(key)
   1103 
   1104         # Convert generator to list before going through hashable part
   1105         # (We will iterate through the generator there to check for slices)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/series.py:1189, in Series._get_value(self, label, takeable)
   1185         if takeable:
   1186             return self._ixs(label)
   1187 
   1188         # Similar to Index.get_value, but we do not fall back to positional
-> 1189         loc = self.index.get_loc(label)
   1190 
   1191         if is_integer(loc):
   1192             return self._ixs(loc)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexes/base.py:3823, in Index.get_loc(self, key)
   3818     if isinstance(casted_key, slice) or (
   3819         isinstance(casted_key, abc.Iterable)
   3820         and any(isinstance(x, slice) for x in casted_key)
   3821     ):
   3822         raise InvalidIndexError(key) from err
-> 3823     raise KeyError(key) from err
   3824 except TypeError:
   3825     # If we have a listlike key, _check_indexing_error will raise
   3826     #  InvalidIndexError. Otherwise we fall through and re-raise
   3827     #  the TypeError.
   3828     self._check_indexing_error(key)

KeyError: 'a'
```

이 문제를 해결하려면 사본을 만들어 순회 중인 컨테이너에 변경이 적용되지 않게 하면 됩니다.

```ipython
In [28]: values = [0, 1, 2, 3, 4, 5]

In [29]: n_removed = 0

In [30]: for k, value in enumerate(values.copy()):
   ....:     idx = k - n_removed
   ....:     if value % 2 == 1:
   ....:         del values[idx]
   ....:         n_removed += 1
   ....:     else:
   ....:         values[idx] = value + 1
   ....: 

In [31]: values
Out[31]: [1, 3, 5]
```

```ipython
In [32]: def f(s):
   ....:     s = s.copy()
   ....:     s.pop("a")
   ....:     return s
   ....: 

In [33]: df = pd.DataFrame({"a": [1, 2, 3], 'b': [4, 5, 6]})

In [34]: df.apply(f, axis="columns")
Out[34]: 
   b
0  4
1  5
2  6
```

## NumPy 타입의 결측값 표현

### NumPy 타입의 `NA` 표현으로서의 `np.nan`

NumPy와 Python 전반에 처음부터 `NA`(결측) 지원이 없었으므로 `NA`는 다음과 같은 방법으로 표현할 수 있었습니다.

- *마스크된 배열* 해법: 데이터 배열과, 값이 있는지 결측인지를 나타내는 불리언 값의 배열.
- 특별한 표식 값, 비트 패턴, 또는 표식 값의 집합을 사용해 여러 dtype에 걸쳐 `NA`를 나타내기.

NumPy 타입의 `NA` 값으로 특별한 값 `np.nan`(숫자가 아님)이 선택되었으며, 여러 dtype에 걸쳐 NA 값을 감지하는 데 사용할 수 있는 [`DataFrame.isna()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.isna.html#pandas.DataFrame.isna "(pandasref에서)")와 [`DataFrame.notna()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.notna.html#pandas.DataFrame.notna "(pandasref에서)") 같은 API 함수가 있습니다. 그러나 이 선택에는 [정수 NA 지원](#gotchas-intna)에서 보듯이 결측이 있는 정수 데이터를 부동소수점 타입으로 강제 변환한다는 단점이 있습니다.

### NumPy 타입의 `NA` 타입 승격

[`reindex()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.reindex.html#pandas.Series.reindex "(pandasref에서)")나 다른 방법으로 기존 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")나 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에 NA를 도입하면, NA를 저장하기 위해 불리언과 정수 타입이 다른 dtype으로 승격됩니다. 승격은 다음 표에 요약되어 있습니다.

| 타입 클래스 | NA 저장을 위한 승격 dtype |
| --- | --- |
| `floating` | 변화 없음 |
| `object` | 변화 없음 |
| `integer` | `float64`로 캐스팅 |
| `boolean` | `object`로 캐스팅 |

### 정수 `NA` 지원

고성능 `NA` 지원이 처음부터 NumPy에 내장되어 있지 않기 때문에, 주된 희생은 정수 배열에서 NA를 표현하는 능력입니다. 예를 들면 다음과 같습니다.

```ipython
In [35]: s = pd.Series([1, 2, 3, 4, 5], index=list("abcde"))

In [36]: s
Out[36]: 
a    1
b    2
c    3
d    4
e    5
dtype: int64

In [37]: s.dtype
Out[37]: dtype('int64')

In [38]: s2 = s.reindex(["a", "b", "c", "f", "u"])

In [39]: s2
Out[39]: 
a    1.0
b    2.0
c    3.0
f    NaN
u    NaN
dtype: float64

In [40]: s2.dtype
Out[40]: dtype('float64')
```

이 절충은 주로 메모리와 성능상의 이유로, 그리고 결과 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")가 계속 “숫자”이도록 하기 위해 이루어졌습니다.

결측값이 있을 수 있는 정수를 표현해야 한다면 pandas나 pyarrow가 제공하는 널 허용 정수 확장 dtype 중 하나를 사용하세요

- [`Int8Dtype`](https://pandas.pydata.org/docs/reference/api/pandas.Int8Dtype.html#pandas.Int8Dtype "(pandasref에서)")
- [`Int16Dtype`](https://pandas.pydata.org/docs/reference/api/pandas.Int16Dtype.html#pandas.Int16Dtype "(pandasref에서)")
- [`Int32Dtype`](https://pandas.pydata.org/docs/reference/api/pandas.Int32Dtype.html#pandas.Int32Dtype "(pandasref에서)")
- [`Int64Dtype`](https://pandas.pydata.org/docs/reference/api/pandas.Int64Dtype.html#pandas.Int64Dtype "(pandasref에서)")
- [`ArrowDtype`](https://pandas.pydata.org/docs/reference/api/pandas.ArrowDtype.html#pandas.ArrowDtype "(pandasref에서)")

```ipython
In [41]: s_int = pd.Series([1, 2, 3, 4, 5], index=list("abcde"), dtype=pd.Int64Dtype())

In [42]: s_int
Out[42]: 
a    1
b    2
c    3
d    4
e    5
dtype: Int64

In [43]: s_int.dtype
Out[43]: Int64Dtype()

In [44]: s2_int = s_int.reindex(["a", "b", "c", "f", "u"])

In [45]: s2_int
Out[45]: 
a       1
b       2
c       3
f    <NA>
u    <NA>
dtype: Int64

In [46]: s2_int.dtype
Out[46]: Int64Dtype()

In [47]: s_int_pa = pd.Series([1, 2, None], dtype="int64[pyarrow]")

In [48]: s_int_pa
Out[48]: 
0       1
1       2
2    <NA>
dtype: int64[pyarrow]
```

자세한 내용은 [널 허용 정수 데이터 타입](integer_na.md#integer-na)와 [PyArrow 기능](pyarrow.md#pyarrow)를 참고하세요.

### 왜 NumPy를 R처럼 만들지 않나요?

많은 사람이 더 도메인에 특화된 통계 프로그래밍 언어 [R](https://www.r-project.org/)에 있는 `NA` 지원을 NumPy가 그대로 흉내 내야 한다고 제안했습니다. 그렇게 하지 않은 이유의 일부는 [NumPy 타입 계층](https://numpy.org/doc/stable/user/basics.types.html)입니다.

이와 대조적으로 R 언어에는 `integer`, `numeric`(부동소수점), `character`, `boolean`이라는 소수의 내장 데이터 타입만 있습니다. `NA` 타입은 각 타입마다 결측값으로 사용할 특별한 비트 패턴을 예약해 구현됩니다. 전체 NumPy 타입 계층에서 이렇게 하는 것도 가능하겠지만, (특히 8비트와 16비트 데이터 타입에서) 더 큰 절충과 구현 작업이 필요합니다.

그러나 이제 [`Int64Dtype`](https://pandas.pydata.org/docs/reference/api/pandas.Int64Dtype.html#pandas.Int64Dtype "(pandasref에서)") 같은 마스크된 NumPy 타입이나 PyArrow 타입([`ArrowDtype`](https://pandas.pydata.org/docs/reference/api/pandas.ArrowDtype.html#pandas.ArrowDtype "(pandasref에서)"))을 사용해 R의 `NA` 의미를 이용할 수 있습니다.

## 정수 오버플로

pandas는 Python의 임의 정밀도 정수가 아니라 NumPy의 고정 너비 정수 타입(기본값 `int64`)을 사용합니다. 이는 정수 산술이 오류를 발생시키지 않고 조용히 오버플로될 수 있다는 뜻입니다.

```ipython
In [49]: series = pd.Series([406, 372, 496, 41, 63, 118, 311, 271, 431, 95, 57, 52])

In [50]: series.dtype
Out[50]: dtype('int64')
```

이 정수들의 곱은 `int64`의 범위를 넘으므로 결과가 조용히 순환합니다.

```ipython
In [51]: series.prod()
Out[51]: np.int64(3321523566636606464)
```

임의 정밀도 정수를 사용해 올바른 결과를 내는 순수 Python과 비교해 보세요.

```ipython
In [52]: python_product = 1

In [53]: for val in [406, 372, 496, 41, 63, 118, 311, 271, 431, 95, 57, 52]:
   ....:     python_product *= val
   ....: 

In [54]: python_product
Out[54]: 233542442569297099243299840
```

이 동작은 NumPy에서 비롯되며 [`prod()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.prod.html#pandas.Series.prod "(pandasref에서)")뿐 아니라 모든 정수 산술 연산(덧셈, 뺄셈, 곱셈 등)에 영향을 줍니다. 자세한 내용은 [오버플로 오류에 관한 NumPy 문서](https://numpy.org/doc/stable/user/basics.types.html#overflow-errors)를 참고하세요.

계산이 `int64` 범위를 넘을 수 있다면 (매우 큰 값의 정밀도를 희생하고) 먼저 `float64`로 변환하거나, `object` dtype을 통해 Python의 내장 정수를 사용할 수 있습니다.

```ipython
In [55]: series.astype("float64").prod()
Out[55]: np.float64(2.3354244256929707e+26)

In [56]: series.astype("object").prod()
Out[56]: 233542442569297099243299840
```

## NumPy 호환성 kwargs

많은 pandas 메서드는 NumPy API와의 호환성을 보장하기 위해 추가 키워드 인수(흔히 `**kwargs`로 전달됨)를 받습니다. pandas 객체를 NumPy 함수에 전달하면(예: `np.sum(df)`) NumPy는 흔히 자체 인수(`out`이나 `keepdims` 등)를 pandas 메서드에 전달합니다. 오류를 막기 위해 pandas는 이 키워드들이 기본값으로 전달되면 받아들입니다.

pandas는 과거에 이러한 추가 인수 중 다수를 무시했지만, 이제 라이브러리는 이를 엄격하게 검증하거나(즉 기본값으로만 전달되도록 보장), NumPy 호환성에 필요하지 않은 경우 사용 중단합니다. pandas가 구현하지 않는 인수를 전달하면 오류가 발생하거나 사용 중단 경고가 나옵니다. pandas 메서드 시그니처에 명시적으로 문서화된 인수에만 의존해야 합니다.

## NumPy와의 차이점

[`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")와 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 객체에서 [`var()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.var.html#pandas.DataFrame.var "(pandasref에서)")는 [모분산의 불편 추정값](https://en.wikipedia.org/wiki/Bias_of_an_estimator)을 내기 위해 `N-1`로 정규화하는 반면, NumPy의 `numpy.var()`는 표본의 분산을 측정하는 N으로 정규화합니다. [`cov()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.cov.html#pandas.DataFrame.cov "(pandasref에서)")는 pandas와 NumPy 모두에서 `N-1`로 정규화한다는 점에 유의하세요.

## 스레드 안전성

pandas는 100% 스레드 안전하지 않습니다. 알려진 문제는 [`copy()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.copy.html#pandas.DataFrame.copy "(pandasref에서)") 메서드와 관련이 있습니다. 스레드 사이에 공유되는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 객체를 많이 복사한다면, 데이터 복사가 일어나는 스레드 안에서 락을 잡고 있는 것을 권장합니다.

자세한 내용은 [이 링크](https://stackoverflow.com/questions/13592618/python-pandas-dataframe-thread-safe)를 참고하세요.

## 바이트 순서 문제

때로는 Python을 실행하는 기계와 바이트 순서가 다른 기계에서 만들어진 데이터를 다루어야 할 수 있습니다. 이 문제의 흔한 증상은 다음과 같은 오류입니다.

```python
Traceback
    ...
ValueError: Big-endian buffer not supported on little-endian compiler
```

이 문제를 처리하려면 다음과 비슷한 방법으로 기반 NumPy 배열을 네이티브 시스템 바이트 순서로 변환한 *다음에* [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")나 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 생성자에 전달해야 합니다.

```ipython
In [57]: x = np.array(list(range(10)), ">i4")  # big endian

In [58]: newx = x.byteswap().view(x.dtype.newbyteorder())  # force native byteorder

In [59]: s = pd.Series(newx)
```

자세한 내용은 [바이트 순서에 관한 NumPy 문서](https://numpy.org/doc/stable/user/byteswapping.html)를 참고하세요.

## `DataFrame`이나 `Series` 안에 리스트 저장하기

`DataFrame`이나 `Series`의 셀에 Python 리스트(또는 다른 컬렉션)를 저장할 수 있지만 피하는 것이 가장 좋습니다. 리스트가 있는 열의 dtype은 `object`입니다. 각 셀이 별도의 Python 객체에 대한 참조를 담으므로 열은 네이티브 dtype 열보다 훨씬 많은 메모리를 사용하며, 이 열에 대한 어떤 연산도 pandas의 벡터화된 코드 경로를 사용할 수 없습니다. 리스트는 해시할 수 없으므로 이러한 열은 그룹 키나 병합 키로도 사용할 수 없고, [`drop_duplicates()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.drop_duplicates.html#pandas.DataFrame.drop_duplicates "(pandasref에서)")처럼 값을 해시해야 하는 메서드는 `TypeError`를 발생시킵니다.

```ipython
In [60]: df = pd.DataFrame(
   ....:     {
   ....:         "name": ["A.J. Price"] * 3,
   ....:         "opponent": ["76ers", "blazers", "bobcats"],
   ....:     }
   ....: )
   ....: 

In [61]: df["nearest_neighbors"] = [["Zach LaVine", "Jeremy Lin", "Nate Robinson"]] * 3

In [62]: df
Out[62]: 
         name opponent                         nearest_neighbors
0  A.J. Price    76ers  [Zach LaVine, Jeremy Lin, Nate Robinson]
1  A.J. Price  blazers  [Zach LaVine, Jeremy Lin, Nate Robinson]
2  A.J. Price  bobcats  [Zach LaVine, Jeremy Lin, Nate Robinson]

In [63]: df.dtypes
Out[63]: 
name                    str
opponent                str
nearest_neighbors    object
dtype: object
```

대신 리스트 요소마다 행이 하나인 “긴” 형식을 사용하는 것이 좋습니다. 기존의 리스트 값 셀은 [`explode()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.explode.html#pandas.DataFrame.explode "(pandasref에서)")로 변환할 수 있습니다.

```ipython
In [64]: exploded = df.explode("nearest_neighbors")

In [65]: exploded
Out[65]: 
         name opponent nearest_neighbors
0  A.J. Price    76ers       Zach LaVine
0  A.J. Price    76ers        Jeremy Lin
0  A.J. Price    76ers     Nate Robinson
1  A.J. Price  blazers       Zach LaVine
1  A.J. Price  blazers        Jeremy Lin
1  A.J. Price  blazers     Nate Robinson
2  A.J. Price  bobcats       Zach LaVine
2  A.J. Price  bobcats        Jeremy Lin
2  A.J. Price  bobcats     Nate Robinson

In [66]: exploded.dtypes
Out[66]: 
name                 str
opponent             str
nearest_neighbors    str
dtype: object
```

이제 각 요소가 네이티브 타입 열에서 자체 행을 차지하며, 일반적인 벡터화된 연산, 그룹화, 조인이 모두 적용됩니다. 계산 끝에 중첩된 표현이 필요하면 `agg(list)`로 리스트를 다시 만들 수 있습니다.

```ipython
In [67]: exploded.groupby(["name", "opponent"], sort=False)["nearest_neighbors"].agg(list)
Out[67]: 
name        opponent
A.J. Price  76ers       [Zach LaVine, Jeremy Lin, Nate Robinson]
            blazers     [Zach LaVine, Jeremy Lin, Nate Robinson]
            bobcats     [Zach LaVine, Jeremy Lin, Nate Robinson]
Name: nearest_neighbors, dtype: object
```

구분된 문자열이 있는 열의 경우 중간 단계로 리스트를 만들지 말고 `.str` 메서드로 열이나 지시 변수로 직접 나누세요.

```ipython
In [68]: ser = pd.Series(["a|b", "b", "a|c"])

In [69]: ser.str.split("|", expand=True)
Out[69]: 
   0    1
0  a    b
1  b  NaN
2  a    c

In [70]: ser.str.get_dummies(sep="|")
Out[70]: 
   a  b  c
0  1  1  0
1  0  1  0
2  1  0  1
```
