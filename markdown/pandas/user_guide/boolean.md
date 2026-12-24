<!-- 원문: https://pandas.pydata.org/docs/user_guide/boolean.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 널 허용 불리언 데이터 타입

## NA 값으로 인덱싱하기

pandas에서는 불리언 배열에 있는 `NA` 값으로 인덱싱할 수 있으며, 이 값은 `False`로 취급됩니다.

```ipython
In [1]: s = pd.Series([1, 2, 3])

In [2]: mask = pd.array([True, False, pd.NA], dtype="boolean")

In [3]: s[mask]
Out[3]: 
0    1
dtype: int64
```

`NA` 값을 유지하고 싶다면 `fillna(True)`로 직접 채울 수 있습니다.

```ipython
In [4]: s[mask.fillna(True)]
Out[4]: 
0    1
2    3
dtype: int64
```

(예컨대 나중에 채우려고) `df['new_col'] = pd.NA`로 `NA` 값의 열을 만들면 새 열의 `dtype`은 `object`로 설정됩니다. 이 열의 성능은 적절한 타입을 사용할 때보다 나쁩니다. `df['new_col'] = pd.Series(pd.NA, dtype="boolean")`(또는 `NA`를 지원하는 다른 `dtype`)을 사용하는 것이 더 좋습니다.

```ipython
In [5]: df = pd.DataFrame()

In [6]: df['objects'] = pd.NA

In [7]: df.dtypes
Out[7]: 
objects    object
dtype: object
```

## 클레이니 논리 연산

[`arrays.BooleanArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.BooleanArray.html#pandas.arrays.BooleanArray "(pandasref에서)")는 `&`(and), `|`(or), `^`(배타적 or) 같은 논리 연산에 [Kleene Logic](https://en.wikipedia.org/wiki/Three-valued_logic#Kleene_and_Priest_logics)(클레이니 논리, 때로는 3값 논리라고도 함)을 구현합니다.

이 표는 모든 조합의 결과를 보여 줍니다. 이 연산들은 대칭이므로 좌변과 우변을 바꾸어도 결과에 차이가 없습니다.

| 표현식 | 결과 |
| --- | --- |
| `True & True` | `True` |
| `True & False` | `False` |
| `True & NA` | `NA` |
| `False & False` | `False` |
| `False & NA` | `False` |
| `NA & NA` | `NA` |
| `True | True` | `True` |
| `True | False` | `True` |
| `True | NA` | `True` |
| `False | False` | `False` |
| `False | NA` | `NA` |
| `NA | NA` | `NA` |
| `True ^ True` | `False` |
| `True ^ False` | `True` |
| `True ^ NA` | `NA` |
| `False ^ False` | `False` |
| `False ^ NA` | `NA` |
| `NA ^ NA` | `NA` |

연산에 `NA`가 있으면, 다른 입력만으로 결과를 결정할 수 없는 경우에만 출력 값이 `NA`가 됩니다. 예를 들어 `True | True`와 `True | False`가 모두 `True`이므로 `True | NA`는 `True`입니다. 이 경우에는 `NA`의 값을 실제로 고려할 필요가 없습니다.

반면 `True & NA`는 `NA`입니다. `True & True`는 `True`이지만 `True & False`는 `False`이므로, 결과는 `NA`가 실제로 `True`인지 `False`인지에 달려 있어 출력을 결정할 수 없습니다.

이는 논리 연산에서 `np.nan`이 동작하는 방식과 다릅니다. pandas는 `np.nan`을 *출력에서 항상 거짓*으로 취급했습니다.

`or`에서

```ipython
In [8]: pd.Series([True, False, np.nan], dtype="object") | True
Out[8]: 
0     True
1     True
2    False
dtype: bool

In [9]: pd.Series([True, False, np.nan], dtype="boolean") | True
Out[9]: 
0    True
1    True
2    True
dtype: boolean
```

`and`에서

```ipython
In [10]: pd.Series([True, False, np.nan], dtype="object") & True
Out[10]: 
0     True
1    False
2    False
dtype: bool

In [11]: pd.Series([True, False, np.nan], dtype="boolean") & True
Out[11]: 
0     True
1    False
2     <NA>
dtype: boolean
```
