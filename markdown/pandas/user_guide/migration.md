<!-- 원문: https://pandas.pydata.org/docs/user_guide/migration.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 마이그레이션 안내서

사용자 친화적인 방식으로 사용 중단하기 어렵거나 불가능한 큰 변경의 경우, pandas는 `future` 설정 아래에 변경을 구현합니다. 이 섹션에서는 이러한 각 변경을 자세히 설명합니다.

## 쓰기 시 복사(Copy-on-Write, CoW)

참고

Copy-on-Write는 이제 pandas 3.0의 기본값입니다.

Copy-on-Write는 버전 1.5.0에서 처음 도입되었습니다. 버전 2.0부터 CoW로 가능해지는 최적화의 대부분이 구현되고 지원됩니다. 가능한 모든 최적화는 pandas 2.1부터 지원됩니다.

CoW에서는 하나의 문으로 둘 이상의 객체를 갱신할 수 없으므로 동작이 더 예측 가능해집니다. 예를 들어 인덱싱 연산이나 메서드에 부작용이 없습니다. 또한 사본 만들기를 가능한 한 늦춤으로써 평균적인 성능과 메모리 사용량이 개선됩니다.

### 이전 동작

pandas의 인덱싱 동작은 이해하기 까다롭습니다. 일부 연산은 뷰를 반환하고 다른 연산은 사본을 반환합니다. 연산의 결과에 따라 한 객체를 변경하면 실수로 다른 객체가 변경될 수 있습니다.

```ipython
In [1]: df = pd.DataFrame({"foo": [1, 2, 3], "bar": [4, 5, 6]})
In [2]: subset = df["foo"]
In [3]: subset.iloc[0] = 100
In [4]: df
Out[4]:
   foo  bar
0  100    4
1    2    5
2    3    6
```

`subset`을 변경하면(예: 값 갱신) `df`도 갱신되었습니다. 정확한 동작은 예측하기 어려웠습니다. Copy-on-Write는 실수로 둘 이상의 객체를 수정하는 문제를 해결하며, 이를 명시적으로 허용하지 않습니다. `df`는 바뀌지 않습니다.

```ipython
In [1]: df = pd.DataFrame({"foo": [1, 2, 3], "bar": [4, 5, 6]})

In [2]: subset = df["foo"]

In [3]: subset.iloc[0] = 100

In [4]: df
Out[4]: 
   foo  bar
0    1    4
1    2    5
2    3    6
```

다음 섹션에서는 이것이 무엇을 의미하며 기존 애플리케이션에 어떤 영향을 주는지 설명합니다.

### Copy-on-Write로 마이그레이션하기

Copy-on-Write는 pandas 3.0의 기본이자 유일한 모드입니다. 이는 사용자가 CoW 규칙을 준수하도록 코드를 마이그레이션해야 한다는 뜻입니다.

참고

pandas 2.x에서는 `pd.options.mode.copy_on_write = "warn"`으로 경고 모드를 사용할 수 있었습니다. 이제 Copy-on-Write가 항상 활성화되므로 이 옵션은 pandas 3.0에서 사용 중단되었으며 효과가 없습니다.

다음 항목은 사용자가 볼 수 있는 변경 사항을 설명합니다.

**연쇄 할당은 절대 동작하지 않습니다**

대안으로 `loc`을 사용해야 합니다. 자세한 내용은 [연쇄 할당 섹션](#copy-on-write-chained-assignment)을 확인하세요.

**pandas 객체의 기반 배열에 접근하면 읽기 전용 뷰를 반환합니다**

```ipython
In [5]: ser = pd.Series([1, 2, 3])

In [6]: ser.to_numpy()
Out[6]: array([1, 2, 3])
```

이 예제는 Series 객체의 뷰인 NumPy 배열을 반환합니다. 이 뷰를 수정하면 pandas 객체도 수정될 수 있습니다. 이는 CoW 규칙을 준수하지 않습니다. 이러한 동작을 막기 위해 반환된 배열은 쓰기 불가로 설정됩니다. 이 배열의 사본을 만들면 수정할 수 있습니다. pandas 객체가 더 이상 중요하지 않다면 배열을 다시 쓰기 가능하게 만들 수도 있습니다.

자세한 내용은 [읽기 전용 NumPy 배열](#copy-on-write-read-only-na)에 관한 섹션을 참고하세요.

**한 번에 하나의 pandas 객체만 갱신됩니다**

다음 코드 조각은 CoW가 없을 때 `df`와 `subset`을 모두 갱신했습니다.

```ipython
In [1]: df = pd.DataFrame({"foo": [1, 2, 3], "bar": [4, 5, 6]})
In [2]: subset = df["foo"]
In [3]: subset.iloc[0] = 100
In [4]: df
Out[4]:
   foo  bar
0  100    4
1    2    5
2    3    6
```

CoW 규칙이 이를 명시적으로 금지하므로 CoW에서는 더 이상 가능하지 않습니다. 여기에는 단일 열을 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")로 갱신하고 그 변경이 부모 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")으로 전파되는 것에 의존하는 것도 포함됩니다. 이런 종류의 연산을 수행하는 방법은 [연쇄 할당 섹션](#copy-on-write-chained-assignment)을 참고하세요.

[`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에서 선택한 열을 inplace 메서드로 갱신하는 것도 더 이상 동작하지 않습니다.

```ipython
In [7]: df = pd.DataFrame({"foo": [1, 2, 3], "bar": [4, 5, 6]})

In [8]: df["foo"].replace(1, 5, inplace=True)
Out[8]: 
0    5
1    2
2    3
Name: foo, dtype: int64

In [9]: df
Out[9]: 
   foo  bar
0    1    4
1    2    5
2    3    6
```

이는 연쇄 할당의 또 다른 형태입니다. 일반적으로 2가지 다른 형태로 다시 작성할 수 있습니다.

```ipython
In [10]: df = pd.DataFrame({"foo": [1, 2, 3], "bar": [4, 5, 6]})

In [11]: df.replace({"foo": {1: 5}}, inplace=True)
Out[11]: 
   foo  bar
0    5    4
1    2    5
2    3    6

In [12]: df
Out[12]: 
   foo  bar
0    5    4
1    2    5
2    3    6
```

또 다른 대안은 `inplace`를 사용하지 않는 것입니다.

```ipython
In [13]: df = pd.DataFrame({"foo": [1, 2, 3], "bar": [4, 5, 6]})

In [14]: df["foo"] = df["foo"].replace(1, 5)

In [15]: df
Out[15]: 
   foo  bar
0    5    4
1    2    5
2    3    6
```

**선택한 열에 설정한 어트리뷰트는 유지되지 않습니다**

이제 열을 선택하면 캐싱된 객체가 아니라 매번 새 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)") 객체를 반환하므로, 선택한 열에 [`Series.attrs`](https://pandas.pydata.org/docs/reference/api/pandas.Series.attrs.html#pandas.Series.attrs "(pandasref에서)")를 설정해도(예: `df["foo"].attrs[...] = ...`) 이후에 그 열을 선택할 때 더 이상 보이지 않습니다. 이러한 메타데이터는 대신 부모 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 [`attrs`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.attrs.html#pandas.DataFrame.attrs "(pandasref에서)")에 저장하세요.

**이제 생성자는 기본적으로 NumPy 배열을 복사합니다**

이제 Series와 DataFrame 생성자는 달리 지정하지 않으면 기본적으로 NumPy 배열을 복사합니다. 이는 pandas 밖에서 NumPy 배열이 제자리에서 변경될 때 pandas 객체가 변경되는 것을 피하기 위해 바뀌었습니다. 이 복사를 피하려면 `copy=False`를 설정하면 됩니다.

### 설명

CoW는 다른 DataFrame이나 Series에서 어떤 방식으로든 파생된 모든 DataFrame이나 Series가 항상 사본으로 동작한다는 뜻입니다. 그 결과 객체 자체를 수정해야만 객체의 값을 바꿀 수 있습니다. CoW는 다른 DataFrame이나 Series 객체와 데이터를 공유하는 DataFrame이나 Series를 제자리에서 갱신하는 것을 허용하지 않습니다.

이렇게 하면 값을 수정할 때 부작용을 피할 수 있으므로, 대부분의 메서드가 데이터를 실제로 복사하지 않고 필요할 때만 복사를 일으킬 수 있습니다.

다음 예제는 제자리에서 동작합니다.

```ipython
In [16]: df = pd.DataFrame({"foo": [1, 2, 3], "bar": [4, 5, 6]})

In [17]: df.iloc[0, 0] = 100

In [18]: df
Out[18]: 
   foo  bar
0  100    4
1    2    5
2    3    6
```

객체 `df`는 다른 어떤 객체와도 데이터를 공유하지 않으므로 값을 갱신할 때 복사가 일어나지 않습니다. 이와 대조적으로 다음 연산은 CoW에서 데이터의 복사를 일으킵니다.

```ipython
In [19]: df = pd.DataFrame({"foo": [1, 2, 3], "bar": [4, 5, 6]})

In [20]: df2 = df.reset_index(drop=True)

In [21]: df2.iloc[0, 0] = 100

In [22]: df
Out[22]: 
   foo  bar
0    1    4
1    2    5
2    3    6

In [23]: df2
Out[23]: 
   foo  bar
0  100    4
1    2    5
2    3    6
```

`reset_index`는 CoW에서는 지연된 사본을 반환하지만 CoW가 없으면 데이터를 복사합니다. 두 객체 `df`와 `df2`가 같은 데이터를 공유하므로 `df2`를 수정할 때 복사가 일어납니다. `df2`는 수정되었지만 객체 `df`의 값은 여전히 처음과 같습니다.

`reset_index` 연산을 수행한 뒤 객체 `df`가 더 이상 필요하지 않으면, `reset_index`의 출력을 같은 변수에 할당해 제자리 연산과 비슷한 연산을 흉내 낼 수 있습니다.

```ipython
In [24]: df = pd.DataFrame({"foo": [1, 2, 3], "bar": [4, 5, 6]})

In [25]: df = df.reset_index(drop=True)

In [26]: df.iloc[0, 0] = 100

In [27]: df
Out[27]: 
   foo  bar
0  100    4
1    2    5
2    3    6
```

`reset_index`의 결과가 다시 할당되는 즉시 처음 객체는 스코프를 벗어나므로 `df`는 다른 어떤 객체와도 데이터를 공유하지 않습니다. 객체를 수정할 때 복사가 필요하지 않습니다. 이는 일반적으로 [Copy-on-Write 최적화](#copy-on-write-optimizations)에 나열된 모든 메서드에 해당합니다.

이전에는 뷰에 대해 연산하면 뷰와 부모 객체가 모두 수정되었습니다.

```ipython
In [1]: df = pd.DataFrame({"foo": [1, 2, 3], "bar": [4, 5, 6]})
In [2]: subset = df["foo"]
In [3]: subset.iloc[0] = 100
In [4]: df
Out[4]:
   foo  bar
0  100    4
1    2    5
2    3    6
```

CoW는 `df`가 변경될 때 복사를 일으켜 `view`까지 변경되는 것을 피합니다.

```ipython
In [28]: df = pd.DataFrame({"foo": [1, 2, 3], "bar": [4, 5, 6]})

In [29]: view = df[:]

In [30]: df.iloc[0, 0] = 100

In [31]: df
Out[31]: 
   foo  bar
0  100    4
1    2    5
2    3    6

In [32]: view
Out[32]: 
   foo  bar
0    1    4
1    2    5
2    3    6
```

### 연쇄 할당

연쇄 할당은 두 번의 연속된 인덱싱 연산을 통해 객체를 갱신하는 기법을 말합니다. 예를 들면 다음과 같습니다

```ipython
In [1]: df = pd.DataFrame({"foo": [1, 2, 3], "bar": [4, 5, 6]})
In [2]: df["foo"][df["bar"] > 5] = 100
In [3]: df
Out[3]:
   foo  bar
0    1    4
1    2    5
2  100    6
```

열 `bar`가 5보다 큰 곳에서 열 `foo`가 갱신되었습니다. 그러나 이는 뷰 `df["foo"]`와 `df`를 한 단계에서 수정해야 하므로 CoW 원칙을 위반했습니다. 따라서 CoW가 활성화되어 있으면 연쇄 할당은 일관되게 절대 동작하지 않으며 `ChainedAssignmentError` 경고를 발생시킵니다.

```ipython
In [33]: df = pd.DataFrame({"foo": [1, 2, 3], "bar": [4, 5, 6]})

In [34]: df["foo"][df["bar"] > 5] = 100
```

Copy-on-Write에서는 `loc`을 사용해 이를 수행할 수 있습니다.

```ipython
In [35]: df.loc[df["bar"] > 5, "foo"] = 100
```

열이 이름으로 주어지고(`loc`) 행이 위치로 주어지면(`iloc`), [`Index.get_loc()`](https://pandas.pydata.org/docs/reference/api/pandas.Index.get_loc.html#pandas.Index.get_loc "(pandasref에서)")을 사용해 열 이름을 위치로 변환하거나 행 위치를 인덱스로 변환해야 합니다. 두 가지 방법 모두 다음 예제에 나와 있습니다.

```ipython
In [36]: df = pd.DataFrame({"foo": [1, 2, 3], "bar": [4, 5, 6]})

In [37]: df.iloc[0, df.columns.get_loc("foo")] = 100

In [38]: df.loc[df.index[1], "bar"] = 200

In [39]: df
Out[39]: 
   foo  bar
0  100    4
1    2  200
2    3    6
```

`iloc`을 사용한 방법은 연쇄 할당 `df["foo"].iloc[0] = 100`을 직접 대체하는 반면, `loc`을 사용한 방법은 먼저 위치를 인덱스로 변환한 다음 그 인덱스가 있는 모든 위치를 찾습니다. 후자는 더 많은 작업을 하며 DataFrame의 행 인덱스가 고유한 경우에만 동등합니다.

코드에 이러한 문이 많으면 성능이 저하될 수 있다는 점에 유의하세요. 가능하면 열 전체를 한 번에 갱신하는 것이 좋습니다. 불리언 마스크가 있다면 [`DataFrame.where()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.where.html#pandas.DataFrame.where "(pandasref에서)")가 이 경우에 적합한 또 다른 대안입니다.

### 읽기 전용 NumPy 배열

DataFrame의 기반 NumPy 배열에 접근할 때 배열이 처음 DataFrame과 데이터를 공유하면 읽기 전용 배열을 반환합니다.

처음 DataFrame이 둘 이상의 배열로 이루어져 있으면 배열은 사본입니다.

```ipython
In [40]: df = pd.DataFrame({"a": [1, 2], "b": [1.5, 2.5]})

In [41]: df.to_numpy()
Out[41]: 
array([[1. , 1.5],
       [2. , 2.5]])
```

DataFrame이 단 하나의 NumPy 배열로 이루어져 있으면 배열은 DataFrame과 데이터를 공유합니다.

```ipython
In [42]: df = pd.DataFrame({"a": [1, 2], "b": [3, 4]})

In [43]: df.to_numpy()
Out[43]: 
array([[1, 3],
       [2, 4]])
```

이 배열은 읽기 전용이며, 이는 제자리에서 수정할 수 없다는 뜻입니다.

```ipython
In [44]: arr = df.to_numpy()

In [45]: arr[0, 0] = 100
---------------------------------------------------------------------------
ValueError                                Traceback (most recent call last)
Cell In[45], line 1
----> 1 arr[0, 0] = 100

ValueError: assignment destination is read-only
```

Series는 항상 단일 배열로 이루어지므로 Series에서도 마찬가지입니다.

이에 대한 두 가지 가능한 해결책이 있습니다.

- 배열과 메모리를 공유하는 DataFrame이 갱신되는 것을 피하고 싶다면 직접 복사를 일으킵니다.
- 배열을 쓰기 가능하게 만듭니다. 이는 성능이 더 좋은 해결책이지만 Copy-on-Write 규칙을 우회하므로 주의해서 사용해야 합니다.

```ipython
In [46]: arr = df.to_numpy()

In [47]: arr.flags.writeable = True

In [48]: arr[0, 0] = 100

In [49]: arr
Out[49]: 
array([[100,   3],
       [  2,   4]])
```

### 피해야 할 패턴

한 객체를 제자리에서 수정하는 동안 두 객체가 같은 데이터를 공유하면 방어적 복사가 수행되지 않습니다.

```ipython
In [50]: df = pd.DataFrame({"a": [1, 2, 3], "b": [4, 5, 6]})

In [51]: df2 = df.reset_index(drop=True)

In [52]: df2.iloc[0, 0] = 100
```

이는 데이터를 공유하는 두 객체를 만들므로 setitem 연산이 복사를 일으킵니다. 처음 객체 `df`가 더 이상 필요하지 않다면 이는 불필요합니다. 같은 변수에 다시 할당하기만 하면 그 객체가 가진 참조가 무효화됩니다.

```ipython
In [53]: df = pd.DataFrame({"a": [1, 2, 3], "b": [4, 5, 6]})

In [54]: df = df.reset_index(drop=True)

In [55]: df.iloc[0, 0] = 100
```

이 예제에서는 복사가 필요하지 않습니다. 여러 참조를 만들면 불필요한 참조가 살아 있게 되므로 Copy-on-Write에서 성능이 저하됩니다.

### Copy-on-Write 최적화

문제의 객체가 수정될 때까지, 그리고 이 객체가 다른 객체와 데이터를 공유하는 경우에만 복사하도록 미루는 새로운 지연 복사 방식입니다. 이 방식은 기반 데이터의 사본이 필요하지 않은 메서드에 추가되었습니다. 대표적인 예는 `axis=1`에 대한 [`DataFrame.drop()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.drop.html#pandas.DataFrame.drop "(pandasref에서)")과 [`DataFrame.rename()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.rename.html#pandas.DataFrame.rename "(pandasref에서)")입니다.

이 메서드들은 Copy-on-Write가 활성화되어 있을 때 뷰를 반환하며, 이는 일반적인 실행에 비해 성능을 상당히 향상합니다.

## 새로운 문자열 데이터 타입

곧 나올 pandas 3.0 릴리스는 새로운 기본 문자열 데이터 타입을 도입합니다. 이로 인해 pandas 3.0으로 업그레이드할 때 작업이 필요할 가능성이 크며, 이 페이지에서는 마주칠 수 있는 문제를 개괄하고 해결 방법을 안내합니다.

이 새로운 dtype은 pandas 2.3 릴리스에서 이미 사용할 수 있으며, 다음과 같이 활성화할 수 있습니다.

```python
pd.options.future.infer_string = True
```

이렇게 하면 최종 3.0 릴리스 전에 코드를 테스트할 수 있습니다.

참고

이 마이그레이션 안내서는 pandas < 3.0에서 기본으로 사용되는 `object` dtype을 현재 문자열 데이터에 사용하고 있을 때 필요한 변경과 마이그레이션 단계에 초점을 맞춥니다. 이미 선택적으로 켜는 문자열 dtype 중 하나를 사용하고 있다면 변경 없이 계속 사용할 수 있습니다. 자세한 내용은 [널 허용 StringDtype의 기존 사용자](#string-migration-guide-for-existing-users)를 참고하세요.

### 배경

역사적으로 pandas는 텍스트 데이터를 저장하는 기본값으로 항상 NumPy `object` dtype을 사용했습니다. 여기에는 두 가지 주된 단점이 있습니다. 첫째, `object` dtype은 문자열 전용이 아닙니다. 문자열뿐 아니라 모든 Python 객체를 `object` dtype 배열에 저장할 수 있으며, 문자열이 있는 열의 dtype이 `object`로 보이는 것은 사용자에게 혼란을 줍니다. 둘째, 이는 (성능과 메모리 사용량 모두에서) 항상 매우 효율적이지는 않습니다.

pandas 1.0부터 선택적으로 켜는 문자열 데이터 타입을 사용할 수 있었지만, 아직 기본값이 되지는 않았으며 결측값을 나타내는 데 `pd.NA` 스칼라를 사용합니다.

Pandas 3.0은 문자열의 기본 dtype을 새로운 문자열 데이터 타입으로 바꿉니다. 이는 기존의 선택적 문자열 데이터 타입의 변형이지만, 다른 기본 데이터 타입과의 일관성을 위해 결측값 표시자로 `NaN`을 사용합니다.

성능을 향상하기 위해 새로운 문자열 데이터 타입은 `pyarrow` 패키지가 설치되어 있으면 기본적으로 이를 사용합니다(그렇지 않으면 대체 수단으로 내부적으로 object dtype을 사용합니다).

더 많은 배경과 자세한 내용은 [PDEP-14: pandas 3.0의 전용 문자열 데이터 타입](https://pandas.pydata.org/pdeps/0014-string-dtype.html)을 참고하세요.

### 새로운 기본 문자열 dtype의 간단한 소개

기본적으로 pandas는 (생성자나 입출력 함수 등에서 pandas 객체를 만들 때) 문자열 데이터에 대해 object dtype 대신 이 새로운 문자열 dtype을 추론합니다.

기본 dtype이라는 것은 dtype을 추론하는 중이고 입력이 문자열 데이터로 추론될 때 입출력 메서드나 생성자에서 문자열 dtype이 사용된다는 뜻입니다.

```python
>>> pd.Series(["a", "b", None])
0      a
1      b
2    NaN
dtype: str
```

`"str"` 별칭을 사용해 명시적으로 지정할 수도 있습니다.

```python
>>> pd.Series(["a", "b", None], dtype="str")
0      a
1      b
2    NaN
dtype: str
```

마찬가지로 [`read_csv()`](https://pandas.pydata.org/docs/reference/api/pandas.read_csv.html#pandas.read_csv "(pandasref에서)"), [`read_parquet()`](https://pandas.pydata.org/docs/reference/api/pandas.read_parquet.html#pandas.read_parquet "(pandasref에서)") 등의 함수는 이제 문자열 데이터를 읽을 때 새로운 문자열 dtype을 사용합니다.

현재의 object dtype과 대조적으로 새로운 문자열 dtype은 문자열만 저장합니다. 이는 문자열이 아닌 값을 저장하려고 하면 오류가 발생한다는 뜻이기도 합니다(자세한 내용은 아래 참고).

새로운 문자열 dtype의 결측값은 항상 `NaN`(`np.nan`)으로 나타내며, 결측값 동작은 다른 기본 dtype과 비슷합니다.

그 밖에는 이 새로운 문자열 dtype이 사용자에게 익숙한 기존 `object` dtype과 똑같이 동작해야 합니다. 예를 들어 `str` 접근자를 통한 모든 문자열 전용 메서드는 똑같이 동작합니다.

```python
>>> ser = pd.Series(["a", "b", None], dtype="str")
>>> ser.str.upper()
0    A
1    B
2  NaN
dtype: str
```

참고

새로운 기본 문자열 dtype은 [`pandas.StringDtype`](https://pandas.pydata.org/docs/reference/api/pandas.StringDtype.html#pandas.StringDtype "(pandasref에서)") 클래스의 인스턴스입니다. dtype은 `pd.StringDtype(na_value=np.nan)`으로 구성할 수 있지만, 일반적인 용도에는 더 짧은 `"str"` 별칭을 사용할 것을 권장합니다.

### 동작 차이 개요와 해결 방법

#### dtype이 더 이상 numpy “object” dtype이 아님

문자열 데이터를 추론하거나 읽을 때, 결과 DataFrame 열이나 Series의 데이터 타입은 조용히 numpy `"object"` dtype 대신 새로운 `"str"` dtype이 되기 시작하며, 이는 코드에 영향을 줄 수 있습니다.

새로운 문자열 dtype은 pandas 데이터 타입(“확장 dtype”)이며 더 이상 numpy `np.dtype` 인스턴스가 아닙니다. 따라서 문자열 열의 dtype을 numpy 함수에 전달하는 것은 더 이상 동작하지 않습니다(예: numpy 함수의 `dtype=` 인수에 전달하거나 `np.issubdtype`을 사용해 dtype을 확인하는 경우).

##### dtype 확인하기

dtype을 확인할 때 현재 코드는 다음과 같을 수 있습니다.

```python
>>> ser = pd.Series(["a", "b", "c"])
>>> ser.dtype == "object"
```

이는 (dtype이 `"object"`인지 확인하여) 문자열 데이터가 있는 열을 확인하려는 것입니다. pandas 3+에서는 새로운 기본 문자열 dtype으로 인해 `ser.dtype`이 이제 `"str"`이고 위의 검사는 `False`를 반환하므로, 더 이상 동작하지 않습니다.

문자열 데이터가 있는 열을 확인하려면 대신 다음을 사용해야 합니다.

```python
>>> ser.dtype == "str"
```

**호환되는 코드를 작성하는 방법**

pandas 2.x와 3.x 모두에서 동작해야 하는 코드에는 [`pandas.api.types.is_string_dtype()`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.is_string_dtype.html#pandas.api.types.is_string_dtype "(pandasref에서)") 함수를 사용할 수 있습니다.

```python
>>> pd.api.types.is_string_dtype(ser.dtype)
True
```

이는 object dtype과 문자열 dtype 모두에 대해 `True`를 반환합니다.

##### 하드코딩된 object dtype 사용

다음과 같이 생성자에 dtype이 하드코딩된 코드가 있다면

```python
>>> pd.Series(["a", "b", "c"], dtype="object")
```

계속 object dtype을 사용하게 됩니다. 새로운 문자열 dtype의 이점을 얻으려면 이 코드를 갱신하는 것이 좋습니다.

**호환되는 코드를 작성하는 방법은 무엇인가요?**

먼저, 많은 경우 특정 데이터 타입을 제거하고 pandas가 추론하게 하는 것으로 충분할 수 있습니다. 그러나 구체적으로 지정하고 싶다면 `"str"` dtype을 지정할 수 있습니다.

```python
>>> pd.Series(["a", "b", "c"], dtype="str")
```

pandas < 3에서 `dtype="str"`은 본질적으로 object dtype의 별칭으로 취급되었으므로, 이는 실제로 pandas 2.x와도 호환됩니다.

주의

생성자에서 `dtype="str"`을 사용하는 것은 pandas 2.x와 호환되지만, [`astype()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.astype.html#pandas.Series.astype "(pandasref에서)")에서 dtype으로 지정하면 pandas 2.x에서 결측값도 문자열로 만드는 문제가 생깁니다. 자세한 내용은 [결측값을 보존하는 astype(str)](#string-migration-guide-astype-str) 섹션을 참고하세요.

pandas 2.x와 3.x에 호환되는 방식으로 [`select_dtypes()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.select_dtypes.html#pandas.DataFrame.select_dtypes "(pandasref에서)")를 사용해 문자열 열을 선택하려면 `"str"`을 사용할 수 없습니다. 이는 pandas 3.x에서는 동작하지만 pandas 2.x에서는 오류를 발생시킵니다. 대안으로 `object`(pandas 2.x용)와 `"string"`(pandas 3.x용. 기본 `str` dtype도 선택하며 pandas 2.x에서 오류가 발생하지 않음)을 모두 선택할 수 있습니다.

```python
# can use ``include=["str"]`` for pandas >= 3
>>> df.select_dtypes(include=["object", "string"])
```

#### 결측값 표식이 이제 항상 NaN임

object dtype을 사용할 때는 `None`과 `np.nan`을 포함한 여러 가능한 결측값 표식이 지원됩니다. 새로운 기본 문자열 dtype에서 결측값 표식은 항상 NaN(`np.nan`)입니다.

```python
# with object dtype, None is preserved as None and seen as missing
>>> ser = pd.Series(["a", "b", None], dtype="object")
>>> ser
0       a
1       b
2    None
dtype: object
>>> print(ser[2])
None

# with the new string dtype, any missing value like None is coerced to NaN
>>> ser = pd.Series(["a", "b", None], dtype="str")
>>> ser
0      a
1      b
2    NaN
dtype: str
>>> print(ser[2])
nan
```

일반적으로 pandas 메서드의 결측값 동작에 의존할 때는 문제가 되지 않습니다(예: `ser.isna()`는 이전과 같은 결과를 냅니다). 그러나 정확히 `None` 값이 있다는 점에 의존했다면 코드에 영향을 줄 수 있습니다.

**호환되는 코드를 작성하는 방법은 무엇인가요?**

결측값을 확인할 때는 정확한 값 `None`이나 `np.nan`을 확인하는 대신 [`pandas.isna()`](https://pandas.pydata.org/docs/reference/api/pandas.isna.html#pandas.isna "(pandasref에서)") 함수를 사용해야 합니다. 이는 dtype과 정확한 결측값 표식에 관계없이 동작하므로 결측값을 확인하는 가장 견고한 방법입니다.

```python
>>> pd.isna(ser[2])
True
```

한 가지 주의할 점은 이 함수가 스칼라와 배열 유사 객체 모두에서 동작하며, 후자의 경우 불리언의 배열을 반환한다는 것입니다. 불리언 맥락(예: `if pd.isna(..): ..`)에서 사용할 때는 반드시 스칼라만 전달하세요.

#### 이제 문자열이 아닌 데이터에 대한 “setitem” 연산이 오류를 발생시킴

새로운 문자열 dtype에서는 Series나 DataFrame에 문자열이 아닌 값을 설정하려고 하면 오류가 발생합니다.

```python
>>> ser = pd.Series(["a", "b", None], dtype="str")
>>> ser[1] = 2.5
---------------------------------------------------------------------------
TypeError                                 Traceback (most recent call last)
...
TypeError: Invalid value '2.5' for dtype 'str'. Value should be a string or missing value, got 'float' instead.
```

모든 Python 객체를 담을 수 있는 object dtype의 유연한 성질에 의존했지만 초기 데이터가 문자열로 추론되었다면, 코드가 이 변경의 영향을 받을 수 있습니다.

**호환되는 코드를 작성하는 방법은 무엇인가요?**

이러한 열에 문자열 값만 설정하도록 코드를 갱신하거나, 그렇지 않으면 먼저 열이 object dtype이 되도록 명시적으로 보장할 수 있습니다. 이는 생성자에서 dtype을 명시적으로 지정하거나 [`astype()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.astype.html#pandas.Series.astype "(pandasref에서)") 메서드를 사용해 할 수 있습니다.

```python
>>> ser = pd.Series(["a", "b", None], dtype="str")
>>> ser = ser.astype("object")
>>> ser[1] = 2.5
```

이 `astype("object")` 호출은 pandas 2.x를 사용할 때는 불필요하지만, 이 코드는 모든 버전에서 동작합니다.

#### 유효하지 않은 유니코드 입력

Python에서는 유효하지 않은 유니코드 데이터를 나타내는 내장 `str` 객체를 가질 수 있습니다. 그리고 `object` dtype은 모든 Python 객체를 담을 수 있으므로, 이러한 유효하지 않은 유니코드 데이터가 있는 pandas Series를 가질 수 있습니다.

```python
>>> ser = pd.Series(["\u2600", "\ud83d"], dtype=object)
>>> ser
0    ☀
1    \ud83d
dtype: object
```

그러나 내부적으로 `pyarrow`를 사용하는 문자열 dtype을 사용하면 유효한 유니코드 데이터만 저장할 수 있으며, 그렇지 않으면 오류가 발생합니다.

```python
>>> ser = pd.Series(["\u2600", "\ud83d"])
---------------------------------------------------------------------------
UnicodeEncodeError                        Traceback (most recent call last)
...
UnicodeEncodeError: 'utf-8' codec can't encode character '\ud83d' in position 0: surrogates not allowed
```

이전 동작을 유지하려면 `dtype=object`를 명시적으로 지정해 object dtype으로 계속 작업할 수 있습니다.

`decode()`를 사용해 문자열로 변환하려는 바이트 데이터가 있는 경우, 이 용도를 위해 문자열 dtype이라는 기본값 대신 object dtype을 지정할 수 있도록 [`decode()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.decode.html#pandas.Series.str.decode "(pandasref에서)") 메서드에 이제 `dtype` 매개변수가 있습니다.

#### [`Series.values()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.values.html#pandas.Series.values "(pandasref에서)")가 이제 [`ExtensionArray`](https://pandas.pydata.org/docs/reference/api/pandas.api.extensions.ExtensionArray.html#pandas.api.extensions.ExtensionArray "(pandasref에서)")를 반환함

object dtype에서 Series에 `.values`를 사용하면 기반 NumPy 배열을 반환합니다.

```python
>>> ser = pd.Series(["a", "b", np.nan], dtype="object")
>>> type(ser.values)
<class 'numpy.ndarray'>
```

그러나 새로운 문자열 dtype에서는 기반 ExtensionArray가 대신 반환됩니다.

```python
>>> ser = pd.Series(["a", "b", pd.NA], dtype="str")
>>> ser.values
<ArrowStringArray>
['a', 'b', nan]
Length: 3, dtype: str
```

코드에 NumPy 배열이 필요하면 [`Series.to_numpy()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.to_numpy.html#pandas.Series.to_numpy "(pandasref에서)")를 사용해야 합니다.

```python
>>> ser = pd.Series(["a", "b", pd.NA], dtype="str")
>>> ser.to_numpy()
['a' 'b' nan]
```

일반적으로 [`Series.values()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.values.html#pandas.Series.values "(pandasref에서)")를 사용하기보다, NumPy 배열을 얻으려면 [`Series.to_numpy()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.to_numpy.html#pandas.Series.to_numpy "(pandasref에서)")를, ExtensionArray를 얻으려면 [`Series.array()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.array.html#pandas.Series.array "(pandasref에서)")를 항상 우선해서 사용해야 합니다.

#### 주목할 만한 버그 수정

##### 결측값을 보존하는 `astype(str)`

결측값을 문자열로 만드는 것은 <https://github.com/pandas-dev/pandas/issues/25353> 에서 논의된 것처럼 오래된 “버그” 또는 잘못된 기능이지만, 이를 수정하면 상당한 동작 변경이 생깁니다.

pandas < 3에서 `astype(str)`이나 `astype("str")`을 사용하면 연산이 결측값을 포함한 모든 요소를 문자열로 변환했습니다.

```python
# OLD behavior in pandas < 3
>>> ser = pd.Series([1.5, np.nan])
>>> ser
0    1.5
1    NaN
dtype: float64
>>> ser.astype("str")
0    1.5
1    nan
dtype: object
>>> ser.astype("str").to_numpy()
array(['1.5', 'nan'], dtype=object)
```

`NaN`(`np.nan`)이 문자열 `"nan"`으로 변환된 것에 주목하세요. 이는 의도한 동작이 아니었으며, 다른 dtype이 결측값을 처리하는 방식과 일치하지 않았습니다.

pandas 3에서는 이 동작이 수정되어, 이제 `astype("str")`이 결측값을 보존하는 새로운 문자열 dtype으로 캐스팅합니다.

```python
# NEW behavior in pandas 3
>>> pd.options.future.infer_string = True
>>> ser = pd.Series([1.5, np.nan])
>>> ser.astype("str")
0    1.5
1    NaN
dtype: str
>>> ser.astype("str").to_numpy()
array(['1.5', nan], dtype=object)
```

모든 객체를 문자열로 변환하는 이전 동작을 유지하려면 대신 `ser.map(str)`을 사용할 수 있습니다. pandas 2.x와 3.x 모두에서 동작하는 방식으로 결측값을 보존하면서 이러한 변환을 하려면 `ser.map(str, na_action="ignore")`를 사용할 수 있습니다(pandas 3.x에서만이라면 `ser.astype("str")`을 사용할 수 있습니다).

각 개별 요소를 문자열로 만들 필요 없이 pandas 2.x와 3.x에서 각각 object나 문자열 dtype으로 변환하려면 pandas 버전에 대한 조건 검사를 사용해야 합니다. 예를 들어 문자열 범주가 있는 범주형 Series를 object나 문자열 dtype의 밀집된 비범주형 버전으로 변환하려면 다음과 같이 합니다.

```python
>>> import pandas as pd
>>> ser = pd.Series(["a", np.nan], dtype="category")
>>> ser.astype(object if pd.__version__ < "3" else "str")
```

##### 문자열 데이터에 대해 예외를 발생시키는 `prod()`

pandas < 3에서 문자열 데이터가 있는 Series에 [`prod()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.prod.html#pandas.Series.prod "(pandasref에서)") 메서드를 호출하면, Series가 비어 있거나 (결측값이 있을 수 있는) 단일 문자열만 있는 경우를 제외하고 일반적으로 오류가 발생했습니다.

```python
>>> ser = pd.Series(["a", None], dtype=object)
>>> ser.prod()
'a'
```

Series에 여러 문자열이 있으면 `TypeError`가 발생합니다. 유연한 `object` dtype을 사용할 때 이 동작은 pandas 3에서도 그대로입니다. 그러나 새로운 문자열 dtype을 사용하면 문자열의 수와 관계없이 일반적으로 일관되게 오류가 발생합니다.

```python
>>> ser = pd.Series(["a", None], dtype="str")
>>> ser.prod()
---------------------------------------------------------------------------
TypeError                                 Traceback (most recent call last)
...
TypeError: Cannot perform reduction 'prod' with string dtype
```

### 널 허용 `StringDtype`의 기존 사용자

pandas 3.0은 새로운 _기본_ 문자열 데이터 타입을 도입하지만, pandas에는 pandas 1.0부터 `dtype="string"`으로 지정할 수 있는 선택적인 널 허용 문자열 데이터 타입이 있었습니다. 이 널 허용 문자열 dtype은 결측값 표시자로 `pd.NA`를 사용합니다. 또한 pandas 1.5부터는 (`dtypes_backend="pyarrow"`를 사용해) [`ArrowDtype`](https://pandas.pydata.org/docs/reference/api/pandas.ArrowDtype.html#pandas.ArrowDtype "(pandasref에서)")을 통해서도 이미 전용 문자열 dtype을 사용할 수 있었습니다.

예를 들어 `dtype="string"`을 지정하거나, [`convert_dtypes()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.convert_dtypes.html#pandas.DataFrame.convert_dtypes "(pandasref에서)")를 사용하거나, 입출력 함수에서 `dtype_backend` 인수를 지정하여 이미 널 허용 문자열 dtype 중 하나를 사용하고 있다면 변경 없이 계속 사용할 수 있습니다.

위의 마이그레이션 안내서는 현재(< 3.0) 문자열 데이터에 object dtype을 사용하는 코드에 적용됩니다.
