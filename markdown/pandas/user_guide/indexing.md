<!-- 원문: https://pandas.pydata.org/docs/user_guide/indexing.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 데이터 인덱싱과 선택

pandas 객체의 축 레이블 정보는 여러 가지 목적으로 쓰입니다.

- 분석, 시각화, 대화형 콘솔 표시에 중요한 알려진 지표를 사용해 데이터를 식별합니다(즉 *메타데이터*를 제공합니다).
- 자동 및 명시적 데이터 정렬을 가능하게 합니다.
- 데이터셋의 일부를 직관적으로 가져오고 설정할 수 있게 합니다.

이 섹션에서는 마지막 항목, 즉 pandas 객체를 자르고 나누며 전반적으로 일부를 가져오고 설정하는 방법에 초점을 맞춥니다. Series와 DataFrame이 이 영역에서 더 많이 개발되었으므로 주로 이 둘을 다룹니다.

참고

Python과 NumPy의 인덱싱 연산자 `[]`와 어트리뷰트 연산자 `.`는 광범위한 사용 사례에서 pandas 자료 구조에 빠르고 쉽게 접근할 수 있게 합니다. Python 딕셔너리와 NumPy 배열을 다루는 방법을 이미 안다면 새로 배울 것이 거의 없으므로 대화형 작업이 직관적입니다. 그러나 접근할 데이터의 타입을 미리 알 수 없으므로 표준 연산자를 직접 사용하면 최적화에 한계가 있습니다. 프로덕션 코드에서는 이 장에서 소개하는 최적화된 pandas 데이터 접근 메서드를 활용하는 것이 좋습니다.

`MultiIndex`와 더 고급 인덱싱에 관한 문서는 [MultiIndex / 고급 인덱싱](advanced.md#advanced)을 참고하세요.

몇 가지 고급 전략은 [쿡북](cookbook.md#cookbook-selection)을 참고하세요.

## 인덱싱의 여러 선택지

더 명시적인 위치 기반 인덱싱을 지원하기 위해 객체 선택에는 사용자가 요청한 여러 기능이 추가되었습니다. pandas는 이제 세 가지 유형의 다축 인덱싱을 지원합니다.

- `.loc`은 주로 레이블 기반이지만 불리언 배열과 함께 사용할 수도 있습니다. 항목을 찾지 못하면 `.loc`은 `KeyError`를 발생시킵니다. 허용되는 입력은 다음과 같습니다.

  > - 단일 레이블. 예: `5` 또는 `'a'`(`5`는 인덱스의 *레이블*로 해석된다는 점에 유의하세요. 이 용법은 인덱스상의 정수 위치가 **아닙니다**.).
  > - 레이블의 리스트 또는 배열 `['a', 'b', 'c']`.
  > - 레이블이 있는 슬라이스 객체 `'a':'f'`(일반적인 Python 슬라이스와 달리 인덱스에 있으면 시작과 끝이 **모두** 포함된다는 점에 유의하세요! [레이블로 슬라이싱하기](#indexing-slicing-with-labels)와 [끝점은 포함됩니다](advanced.md#advanced-endpoints-are-inclusive)를 참고하세요.)
  > - 불리언 배열(모든 `NA` 값은 `False`로 취급됩니다).
  > - 인수 하나(호출하는 Series 또는 DataFrame)를 받아 인덱싱에 유효한 출력(위의 것 중 하나)을 반환하는 `callable` 함수.
  > - 요소가 위 입력 중 하나인 행(과 열) 인덱스의 튜플.

  자세한 내용은 [레이블로 선택하기](#indexing-label)를 참고하세요.
- `.iloc`은 주로 (축의 `0`에서 `length-1`까지의) 정수 위치 기반이지만 불리언 배열과 함께 사용할 수도 있습니다. 요청한 인덱서가 범위를 벗어나면 `.iloc`은 `IndexError`를 발생시킵니다. 다만 *슬라이스* 인덱서는 범위를 벗어난 인덱싱을 허용합니다(이는 Python/NumPy의 *슬라이스* 의미와 일치합니다). 허용되는 입력은 다음과 같습니다.

  > - 정수. 예: `5`.
  > - 정수의 리스트 또는 배열 `[4, 3, 0]`.
  > - 정수가 있는 슬라이스 객체 `1:7`.
  > - 불리언 배열(모든 `NA` 값은 `False`로 취급됩니다).
  > - 인수 하나(호출하는 Series 또는 DataFrame)를 받아 인덱싱에 유효한 출력(위의 것 중 하나)을 반환하는 `callable` 함수.
  > - 요소가 위 입력 중 하나인 행(과 열) 인덱스의 튜플.

  자세한 내용은 [위치로 선택하기](#indexing-integer), [고급 인덱싱](advanced.md#advanced), [고급 계층적 인덱싱](advanced.md#advanced-advanced-hierarchical)을 참고하세요.
- `.loc`, `.iloc`, 그리고 `[]` 인덱싱은 `callable`을 인덱서로 받을 수 있습니다. 자세한 내용은 [콜러블로 선택하기](#indexing-callable)를 참고하세요.

  참고

  튜플 키를 행(과 열) 인덱스로 분해하는 작업은 콜러블을 적용하기 *전에* 일어나므로, 행과 열을 모두 인덱싱하기 위해 콜러블에서 튜플을 반환할 수는 없습니다.

다축 선택으로 객체에서 값을 가져올 때는 다음 표기법을 사용합니다(`.loc`을 예로 사용하지만 다음 내용은 `.iloc`에도 적용됩니다). 어떤 축 접근자든 널 슬라이스 `:`일 수 있습니다. 지정에서 빠진 축은 `:`으로 간주합니다. 예를 들어 `p.loc['a']`는 `p.loc['a', :]`와 같습니다.

```ipython
In [1]: ser = pd.Series(range(5), index=list("abcde"))

In [2]: ser.loc[["a", "c", "e"]]
Out[2]: 
a    0
c    2
e    4
dtype: int64

In [3]: df = pd.DataFrame(np.arange(25).reshape(5, 5), index=list("abcde"), columns=list("abcde"))

In [4]: df.loc[["a", "c", "e"], ["b", "d"]]
Out[4]: 
    b   d
a   1   3
c  11  13
e  21  23
```

## 기본 사항

[지난 섹션](basics.md#basics)에서 자료 구조를 소개할 때 언급했듯이, `[]`(Python에서 클래스 동작을 구현하는 데 익숙한 사람들에게는 `__getitem__`)를 사용한 인덱싱의 주된 기능은 더 낮은 차원의 슬라이스를 선택하는 것입니다. 다음 표는 `[]`로 pandas 객체를 인덱싱할 때의 반환 타입을 보여 줍니다.

| 객체 타입 | 선택 | 반환값 타입 |
| --- | --- | --- |
| Series | `series[label]` | 스칼라 값 |
| DataFrame | `frame[colname]` | colname에 해당하는 `Series` |
| DataFrame | `frame[[colname]]` | `[colname]`에 해당하는 열이 있는 `DataFrame` |
| DataFrame | `frame[list_of_colnames]` | `list_of_colnames`에 해당하는 열이 있는 `DataFrame` |

`.loc`을 사용한 레이블 기반 선택에도 같은 원칙이 적용됩니다. 레이블의 리스트 유사 객체는 해당 축을 보존하는 반면(따라서 `df.loc[:, ["A"]]`는 리스트에 레이블이 하나만 있어도 `DataFrame`을 반환함), 스칼라 레이블은 그 축의 레이블이 고유할 때 축을 줄입니다(따라서 `df.loc[:, "A"]`는 보통 `Series`를 반환하며, `"A"`가 축에서 중복되면 대신 `DataFrame`이 반환됨). 자세한 내용은 [레이블로 선택하기](#indexing-label)을 참고하세요.

여기서는 인덱싱 기능을 보여 주는 데 사용할 간단한 시계열 데이터셋을 구성합니다.

```ipython
In [5]: dates = pd.date_range('1/1/2000', periods=8)

In [6]: df = pd.DataFrame(np.random.randn(8, 4),
   ...:                   index=dates, columns=['A', 'B', 'C', 'D'])
   ...: 

In [7]: df
Out[7]: 
                   A         B         C         D
2000-01-01  0.469112 -0.282863 -1.509059 -1.135632
2000-01-02  1.212112 -0.173215  0.119209 -1.044236
2000-01-03 -0.861849 -2.104569 -0.494929  1.071804
2000-01-04  0.721555 -0.706771 -1.039575  0.271860
2000-01-05 -0.424972  0.567020  0.276232 -1.087401
2000-01-06 -0.673690  0.113648 -1.478427  0.524988
2000-01-07  0.404705  0.577046 -1.715002 -1.039268
2000-01-08 -0.370647 -1.157892 -1.344312  0.844885
```

참고

특별히 언급하지 않는 한 인덱싱 기능 중 시계열에만 해당하는 것은 없습니다.

따라서 위에서 말한 대로 `[]`를 사용한 가장 기본적인 인덱싱은 다음과 같습니다.

```ipython
In [8]: s = df['A']

In [9]: s[dates[5]]
Out[9]: np.float64(-0.6736897080883706)
```

`[]`에 열의 리스트를 전달하면 그 순서대로 열을 선택할 수 있습니다. DataFrame에 열이 없으면 예외가 발생합니다. 이 방식으로 여러 열을 설정할 수도 있습니다.

```ipython
In [10]: df
Out[10]: 
                   A         B         C         D
2000-01-01  0.469112 -0.282863 -1.509059 -1.135632
2000-01-02  1.212112 -0.173215  0.119209 -1.044236
2000-01-03 -0.861849 -2.104569 -0.494929  1.071804
2000-01-04  0.721555 -0.706771 -1.039575  0.271860
2000-01-05 -0.424972  0.567020  0.276232 -1.087401
2000-01-06 -0.673690  0.113648 -1.478427  0.524988
2000-01-07  0.404705  0.577046 -1.715002 -1.039268
2000-01-08 -0.370647 -1.157892 -1.344312  0.844885

In [11]: df[['B', 'A']] = df[['A', 'B']]

In [12]: df
Out[12]: 
                   A         B         C         D
2000-01-01 -0.282863  0.469112 -1.509059 -1.135632
2000-01-02 -0.173215  1.212112  0.119209 -1.044236
2000-01-03 -2.104569 -0.861849 -0.494929  1.071804
2000-01-04 -0.706771  0.721555 -1.039575  0.271860
2000-01-05  0.567020 -0.424972  0.276232 -1.087401
2000-01-06  0.113648 -0.673690 -1.478427  0.524988
2000-01-07  0.577046  0.404705 -1.715002 -1.039268
2000-01-08 -1.157892 -0.370647 -1.344312  0.844885
```

이는 열의 일부에 (제자리) 변환을 적용하는 데 유용할 수 있습니다.

경고

pandas는 `.loc`으로 `Series`와 `DataFrame`을 설정할 때 모든 축을 정렬합니다.

열 정렬이 값 할당 전에 일어나므로 이는 `df`를 수정하지 **않습니다**.

```ipython
In [13]: df[['A', 'B']]
Out[13]: 
                   A         B
2000-01-01 -0.282863  0.469112
2000-01-02 -0.173215  1.212112
2000-01-03 -2.104569 -0.861849
2000-01-04 -0.706771  0.721555
2000-01-05  0.567020 -0.424972
2000-01-06  0.113648 -0.673690
2000-01-07  0.577046  0.404705
2000-01-08 -1.157892 -0.370647

In [14]: df.loc[:, ['B', 'A']] = df[['A', 'B']]

In [15]: df[['A', 'B']]
Out[15]: 
                   A         B
2000-01-01 -0.282863  0.469112
2000-01-02 -0.173215  1.212112
2000-01-03 -2.104569 -0.861849
2000-01-04 -0.706771  0.721555
2000-01-05  0.567020 -0.424972
2000-01-06  0.113648 -0.673690
2000-01-07  0.577046  0.404705
2000-01-08 -1.157892 -0.370647
```

열 값을 맞바꾸는 올바른 방법은 원시 값을 사용하는 것입니다.

```ipython
In [16]: df.loc[:, ['B', 'A']] = df[['A', 'B']].to_numpy()

In [17]: df[['A', 'B']]
Out[17]: 
                   A         B
2000-01-01  0.469112 -0.282863
2000-01-02  1.212112 -0.173215
2000-01-03 -0.861849 -2.104569
2000-01-04  0.721555 -0.706771
2000-01-05 -0.424972  0.567020
2000-01-06 -0.673690  0.113648
2000-01-07  0.404705  0.577046
2000-01-08 -0.370647 -1.157892
```

그러나 `.iloc`은 위치로 동작하므로, pandas는 `.iloc`으로 `Series`와 `DataFrame`을 설정할 때 축을 정렬하지 않습니다.

값 할당 전에 열 정렬을 하지 않으므로 이는 `df`를 수정합니다.

```ipython
In [18]: df[['A', 'B']]
Out[18]: 
                   A         B
2000-01-01  0.469112 -0.282863
2000-01-02  1.212112 -0.173215
2000-01-03 -0.861849 -2.104569
2000-01-04  0.721555 -0.706771
2000-01-05 -0.424972  0.567020
2000-01-06 -0.673690  0.113648
2000-01-07  0.404705  0.577046
2000-01-08 -0.370647 -1.157892

In [19]: df.iloc[:, [1, 0]] = df[['A', 'B']]

In [20]: df[['A','B']]
Out[20]: 
                   A         B
2000-01-01 -0.282863  0.469112
2000-01-02 -0.173215  1.212112
2000-01-03 -2.104569 -0.861849
2000-01-04 -0.706771  0.721555
2000-01-05  0.567020 -0.424972
2000-01-06  0.113648 -0.673690
2000-01-07  0.577046  0.404705
2000-01-08 -1.157892 -0.370647
```

### `select`로 열 선택하기

[`DataFrame.select()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.select.html#pandas.DataFrame.select "(pandasref에서)")는 `[]`에 열의 리스트를 전달하는 것과 비슷하게, 요청한 열이 주어진 순서대로 있는 DataFrame을 반환합니다. 메서드이므로 연산 체인 안에서 사용할 수 있습니다. 열은 개별 인수로 지정하거나 하나의 리스트로 지정할 수 있습니다.

```ipython
In [21]: df.select('B', 'A')
Out[21]: 
                   B         A
2000-01-01  0.469112 -0.282863
2000-01-02  1.212112 -0.173215
2000-01-03 -0.861849 -2.104569
2000-01-04  0.721555 -0.706771
2000-01-05 -0.424972  0.567020
2000-01-06 -0.673690  0.113648
2000-01-07  0.404705  0.577046
2000-01-08 -0.370647 -1.157892

In [22]: df.select(['B', 'A'])
Out[22]: 
                   B         A
2000-01-01  0.469112 -0.282863
2000-01-02  1.212112 -0.173215
2000-01-03 -0.861849 -2.104569
2000-01-04  0.721555 -0.706771
2000-01-05 -0.424972  0.567020
2000-01-06 -0.673690  0.113648
2000-01-07  0.404705  0.577046
2000-01-08 -0.370647 -1.157892
```

기존 열 외에도 [`pandas.col()`](https://pandas.pydata.org/docs/reference/api/pandas.col.html#pandas.col "(pandasref에서)") 표현식이나 콜러블을 통해 계산된 열을 포함할 수 있습니다. 위치 표현식은 기반이 되는 열의 이름을 유지하고, 키워드 인수는 결과 열의 이름을 정합니다. 뒤의 인수는 같은 호출에서 앞서 계산된 열을 참조할 수 있습니다.

```ipython
In [23]: df.select('A', pd.col('B') * 2, C=pd.col('A') + pd.col('B'), D=pd.col('C') > 0)
Out[23]: 
                   A         B         C      D
2000-01-01 -0.282863  0.938225  0.655361   True
2000-01-02 -0.173215  2.424224  2.251009   True
2000-01-03 -2.104569 -1.723698 -3.828267  False
2000-01-04 -0.706771  1.443110  0.736339   True
2000-01-05  0.567020 -0.849945 -0.282924  False
2000-01-06  0.113648 -1.347379 -1.233731  False
2000-01-07  0.577046  0.809410  1.386456   True
2000-01-08 -1.157892 -0.741294 -1.899186  False
```

기존 열과 이름이 같은 계산된 열은 뒤의 인수에 대해 기존 열을 대체합니다. 이미 선택된 열은 대체하지 않으므로 결과에 중복된 열 레이블이 있을 수 있습니다.

```ipython
In [24]: df.select('A', A=pd.col('A') * 2, E=pd.col('A'))
Out[24]: 
                   A         A         E
2000-01-01 -0.282863 -0.565727 -0.565727
2000-01-02 -0.173215 -0.346429 -0.346429
2000-01-03 -2.104569 -4.209138 -4.209138
2000-01-04 -0.706771 -1.413542 -1.413542
2000-01-05  0.567020  1.134041  1.134041
2000-01-06  0.113648  0.227297  0.227297
2000-01-07  0.577046  1.154092  1.154092
2000-01-08 -1.157892 -2.315785 -2.315785
```

## 어트리뷰트 접근

`Series`의 인덱스나 `DataFrame`의 열에 어트리뷰트로 직접 접근할 수 있습니다.

```ipython
In [25]: sa = pd.Series([1, 2, 3], index=list('abc'))

In [26]: dfa = df.copy()
```

```ipython
In [27]: sa.b
Out[27]: np.int64(2)

In [28]: dfa.A
Out[28]: 
2000-01-01   -0.282863
2000-01-02   -0.173215
2000-01-03   -2.104569
2000-01-04   -0.706771
2000-01-05    0.567020
2000-01-06    0.113648
2000-01-07    0.577046
2000-01-08   -1.157892
Freq: D, Name: A, dtype: float64
```

```ipython
In [29]: sa.a = 5

In [30]: sa
Out[30]: 
a    5
b    2
c    3
dtype: int64

In [31]: dfa.A = list(range(len(dfa.index)))  # ok if A already exists

In [32]: dfa
Out[32]: 
            A         B         C         D
2000-01-01  0  0.469112 -1.509059 -1.135632
2000-01-02  1  1.212112  0.119209 -1.044236
2000-01-03  2 -0.861849 -0.494929  1.071804
2000-01-04  3  0.721555 -1.039575  0.271860
2000-01-05  4 -0.424972  0.276232 -1.087401
2000-01-06  5 -0.673690 -1.478427  0.524988
2000-01-07  6  0.404705 -1.715002 -1.039268
2000-01-08  7 -0.370647 -1.344312  0.844885

In [33]: dfa['A'] = list(range(len(dfa.index)))  # use this form to create a new column

In [34]: dfa
Out[34]: 
            A         B         C         D
2000-01-01  0  0.469112 -1.509059 -1.135632
2000-01-02  1  1.212112  0.119209 -1.044236
2000-01-03  2 -0.861849 -0.494929  1.071804
2000-01-04  3  0.721555 -1.039575  0.271860
2000-01-05  4 -0.424972  0.276232 -1.087401
2000-01-06  5 -0.673690 -1.478427  0.524988
2000-01-07  6  0.404705 -1.715002 -1.039268
2000-01-08  7 -0.370647 -1.344312  0.844885
```

경고

- 이 접근은 인덱스 요소가 유효한 Python 식별자일 때만 사용할 수 있습니다. 예를 들어 `s.1`은 허용되지 않습니다. [유효한 식별자에 관한 설명은 여기](https://docs.python.org/3/reference/lexical_analysis.html#identifiers)를 참고하세요.
- 기존 메서드 이름과 충돌하면 어트리뷰트를 사용할 수 없습니다. 예를 들어 `s.min`은 허용되지 않지만 `s['min']`은 가능합니다.
- 마찬가지로 다음 목록 중 하나와 충돌하면 어트리뷰트를 사용할 수 없습니다. `index`, `major_axis`, `minor_axis`, `items`.
- 이런 모든 경우에도 표준 인덱싱은 여전히 동작합니다. 예를 들어 `s['1']`, `s['min']`, `s['index']`는 해당 요소나 열에 접근합니다.

IPython 환경을 사용한다면 탭 완성으로 접근할 수 있는 어트리뷰트를 볼 수도 있습니다.

`DataFrame`의 행에 `dict`를 할당할 수도 있습니다.

```ipython
In [35]: x = pd.DataFrame({'x': [1, 2, 3], 'y': [3, 4, 5]})

In [36]: x.iloc[1] = {'x': 9, 'y': 99}

In [37]: x
Out[37]: 
   x   y
0  1   3
1  9  99
2  3   5
```

어트리뷰트 접근을 사용해 Series의 기존 요소나 DataFrame의 기존 열을 수정할 수 있지만 주의하세요. 어트리뷰트 접근으로 새 열을 만들려고 하면 새 열이 아니라 새 어트리뷰트가 만들어지며 `UserWarning`이 발생합니다.

```ipython
In [38]: df_new = pd.DataFrame({'one': [1., 2., 3.]})

In [39]: df_new.two = [4, 5, 6]

In [40]: df_new
Out[40]: 
   one
0  1.0
1  2.0
2  3.0
```

## 범위 슬라이싱

임의의 축을 따라 범위를 슬라이싱하는 가장 견고하고 일관된 방법은 `.iloc` 메서드를 자세히 설명하는 [위치로 선택하기](#indexing-integer) 섹션에 있습니다. 지금은 `[]` 연산자를 사용한 슬라이싱의 의미를 설명합니다.

> 참고
>
> [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")에 부동소수점 인덱스가 있으면 슬라이싱은 위치로 선택합니다.

Series의 구문은 ndarray와 정확히 똑같이 동작하며, 값의 슬라이스와 해당 레이블을 반환합니다.

```ipython
In [41]: s[:5]
Out[41]: 
2000-01-01    0.469112
2000-01-02    1.212112
2000-01-03   -0.861849
2000-01-04    0.721555
2000-01-05   -0.424972
Freq: D, Name: A, dtype: float64

In [42]: s[::2]
Out[42]: 
2000-01-01    0.469112
2000-01-03   -0.861849
2000-01-05   -0.424972
2000-01-07    0.404705
Freq: 2D, Name: A, dtype: float64

In [43]: s[::-1]
Out[43]: 
2000-01-08   -0.370647
2000-01-07    0.404705
2000-01-06   -0.673690
2000-01-05   -0.424972
2000-01-04    0.721555
2000-01-03   -0.861849
2000-01-02    1.212112
2000-01-01    0.469112
Freq: -1D, Name: A, dtype: float64
```

설정도 동작한다는 점에 유의하세요.

```ipython
In [44]: s2 = s.copy()

In [45]: s2[:5] = 0

In [46]: s2
Out[46]: 
2000-01-01    0.000000
2000-01-02    0.000000
2000-01-03    0.000000
2000-01-04    0.000000
2000-01-05    0.000000
2000-01-06   -0.673690
2000-01-07    0.404705
2000-01-08   -0.370647
Freq: D, Name: A, dtype: float64
```

DataFrame의 경우 `[]` 안의 슬라이싱은 **행을 슬라이싱합니다**. 이는 매우 흔한 연산이므로 주로 편의를 위해 제공됩니다.

```ipython
In [47]: df[:3]
Out[47]: 
                   A         B         C         D
2000-01-01 -0.282863  0.469112 -1.509059 -1.135632
2000-01-02 -0.173215  1.212112  0.119209 -1.044236
2000-01-03 -2.104569 -0.861849 -0.494929  1.071804

In [48]: df[::-1]
Out[48]: 
                   A         B         C         D
2000-01-08 -1.157892 -0.370647 -1.344312  0.844885
2000-01-07  0.577046  0.404705 -1.715002 -1.039268
2000-01-06  0.113648 -0.673690 -1.478427  0.524988
2000-01-05  0.567020 -0.424972  0.276232 -1.087401
2000-01-04 -0.706771  0.721555 -1.039575  0.271860
2000-01-03 -2.104569 -0.861849 -0.494929  1.071804
2000-01-02 -0.173215  1.212112  0.119209 -1.044236
2000-01-01 -0.282863  0.469112 -1.509059 -1.135632
```

## 레이블로 선택하기

경고

> 인덱스 타입과 호환되지 않는(또는 변환할 수 없는) 슬라이서를 제시하면 `.loc`은 엄격하게 동작합니다. 예를 들어 `DatetimeIndex`에 정수를 사용하는 경우가 그렇습니다. 이때 `TypeError`가 발생합니다.
>
> ```ipython
> In [49]: dfl = pd.DataFrame(np.random.randn(5, 4),
>    ....:                    columns=list('ABCD'),
>    ....:                    index=pd.date_range('20130101', periods=5))
>    ....: 
>
> In [50]: dfl
> Out[50]: 
>                    A         B         C         D
> 2013-01-01  1.075770 -0.109050  1.643563 -1.469388
> 2013-01-02  0.357021 -0.674600 -1.776904 -0.968914
> 2013-01-03 -1.294524  0.413738  0.276662 -0.472035
> 2013-01-04 -0.013960 -0.362543 -0.006154 -0.923061
> 2013-01-05  0.895717  0.805244 -1.206412  2.565646
>
> In [51]: dfl.loc[2:3]
> ---------------------------------------------------------------------------
> TypeError                                 Traceback (most recent call last)
> Cell In[51], line 1
> ----> 1 dfl.loc[2:3]
>
> File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexing.py:1342, in _LocationIndexer.__getitem__(self, key)
>    1340 maybe_callable = com.apply_if_callable(key, self.obj)
>    1341 maybe_callable = self._raise_callable_usage(key, maybe_callable)
> -> 1342 return self._getitem_axis(maybe_callable, axis=axis)
>
> File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexing.py:1914, in _LocIndexer._getitem_axis(self, key, axis)
>    1912 if isinstance(key, slice):
>    1913     self._validate_key(key, axis)
> -> 1914     return self._get_slice_axis(key, axis=axis)
>    1915 elif com.is_bool_indexer(key):
>    1916     return self._getbool_axis(key, axis=axis)
>
> File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexing.py:1978, in _LocIndexer._get_slice_axis(self, slice_obj, axis)
>    1975     return obj.copy(deep=False)
>    1977 labels = obj._get_axis(axis)
> -> 1978 indexer = labels.slice_indexer(slice_obj.start, slice_obj.stop, slice_obj.step)
>    1980 if isinstance(indexer, slice):
>    1981     return self.obj._slice(indexer, axis=axis)
>
> File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexes/datetimes.py:2316, in DatetimeIndex.slice_indexer(self, start, end, step)
>    2308 # GH#33146 if start and end are combinations of str and None and Index is not
>    2309 # monotonic, we can not use Index.slice_indexer because it does not honor the
>    2310 # actual elements, is only searching for start and end
>    2311 if (
>    2312     check_str_or_none(start)
>    2313     or check_str_or_none(end)
>    2314     or self.is_monotonic_increasing
>    2315 ):
> -> 2316     return Index.slice_indexer(self, start, end, step)
>    2318 mask = np.array(True)
>    2319 in_index = True
>
> File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexes/base.py:7136, in Index.slice_indexer(self, start, end, step)
>    7085 def slice_indexer(
>    7086     self,
>    7087     start: Hashable | None = None,
>    7088     end: Hashable | None = None,
>    7089     step: int | None = None,
>    7090 ) -> slice:
>    7091     """
>    7092     Compute the slice indexer for input labels and step.
>    7093 
>    (...)   7134     slice(1, 3, None)
>    7135     """
> -> 7136     start_slice, end_slice = self.slice_locs(start, end, step=step)
>    7138     # return a slice
>    7139     if not is_scalar(start_slice):
>
> File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexes/base.py:7413, in Index.slice_locs(self, start, end, step)
>    7411 start_slice = None
>    7412 if start is not None:
> -> 7413     start_slice = self.get_slice_bound(start, "left")
>    7414 if start_slice is None:
>    7415     start_slice = 0
>
> File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexes/base.py:7299, in Index.get_slice_bound(self, label, side)
>    7295 original_label = label
>    7297 # For datetime indices label may be a string that has to be converted
>    7298 # to datetime boundary according to its resolution.
> -> 7299 label = self._maybe_cast_slice_bound(label, side)
>    7301 # we need to look up the label
>    7302 try:
>
> File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexes/datetimes.py:2276, in DatetimeIndex._maybe_cast_slice_bound(self, label, side)
>    2267     label = Timestamp(label).to_pydatetime()
>    2268     warnings.warn(
>    2269         # GH#35830 deprecate last remaining inconsistent date treatment
>    2270         "Slicing with a datetime.date object is deprecated. "
>    (...)   2273         stacklevel=find_stack_level(),
>    2274     )
> -> 2276 label = super()._maybe_cast_slice_bound(label, side)
>    2277 self._data._assert_tzawareness_compat(label)
>    2278 return Timestamp(label)
>
> File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexes/datetimelike.py:628, in DatetimeIndexOpsMixin._maybe_cast_slice_bound(self, label, side)
>     626     return lower if side == "left" else upper
>     627 elif not isinstance(label, self._data._recognized_scalars):
> --> 628     self._raise_invalid_indexer("slice", label)
>     630 return label
>
> File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexes/base.py:4317, in Index._raise_invalid_indexer(self, form, key, reraise)
>    4315 if reraise is not lib.no_default:
>    4316     raise TypeError(msg) from reraise
> -> 4317 raise TypeError(msg)
>
> TypeError: cannot do slice indexing on DatetimeIndex with these indexers [2] of type int
> ```

슬라이싱에 쓰인 문자열 유사 객체는 인덱스의 타입으로 *변환될 수 있으며* 자연스러운 슬라이싱으로 이어집니다.

```ipython
In [52]: dfl.loc['20130102':'20130104']
Out[52]: 
                   A         B         C         D
2013-01-02  0.357021 -0.674600 -1.776904 -0.968914
2013-01-03 -1.294524  0.413738  0.276662 -0.472035
2013-01-04 -0.013960 -0.362543 -0.006154 -0.923061
```

pandas는 **순수하게 레이블에 기반한 인덱싱**을 위한 메서드 모음을 제공합니다. 이는 엄격한 포함 기반 프로토콜입니다. 요청한 모든 레이블이 인덱스에 있어야 하며, 그렇지 않으면 `KeyError`가 발생합니다. 슬라이싱할 때 인덱스에 있으면 시작 경계와 끝 경계가 **모두** *포함됩니다*. 정수는 유효한 레이블이지만 **위치가 아니라** 레이블을 가리킵니다.

`.loc` 어트리뷰트가 주된 접근 방법입니다. 다음은 유효한 입력입니다.

- 단일 레이블. 예: `5` 또는 `'a'`(`5`는 인덱스의 *레이블*로 해석된다는 점에 유의하세요. 이 용법은 인덱스상의 정수 위치가 **아닙니다**.).
- 레이블의 리스트 또는 배열 `['a', 'b', 'c']`.
- 레이블이 있는 슬라이스 객체 `'a':'f'`. 일반적인 Python 슬라이스와 달리 인덱스에 있으면 시작과 끝이 **모두** 포함된다는 점에 유의하세요! [레이블로 슬라이싱하기](#indexing-slicing-with-labels)를 참고하세요.
- 불리언 배열.
- `callable`. [콜러블로 선택하기](#indexing-callable)를 참고하세요.

```ipython
In [53]: s1 = pd.Series(np.random.randn(6), index=list('abcdef'))

In [54]: s1
Out[54]: 
a    1.431256
b    1.340309
c   -1.170299
d   -0.226169
e    0.410835
f    0.813850
dtype: float64

In [55]: s1.loc['c':]
Out[55]: 
c   -1.170299
d   -0.226169
e    0.410835
f    0.813850
dtype: float64

In [56]: s1.loc['b']
Out[56]: np.float64(1.3403088497993827)
```

설정도 동작한다는 점에 유의하세요.

```ipython
In [57]: s1.loc['c':] = 0

In [58]: s1
Out[58]: 
a    1.431256
b    1.340309
c    0.000000
d    0.000000
e    0.000000
f    0.000000
dtype: float64
```

DataFrame의 경우:

```ipython
In [59]: df1 = pd.DataFrame(np.random.randn(6, 4),
   ....:                    index=list('abcdef'),
   ....:                    columns=list('ABCD'))
   ....: 

In [60]: df1
Out[60]: 
          A         B         C         D
a  0.132003 -0.827317 -0.076467 -1.187678
b  1.130127 -1.436737 -1.413681  1.607920
c  1.024180  0.569605  0.875906 -2.211372
d  0.974466 -2.006747 -0.410001 -0.078638
e  0.545952 -1.219217 -1.226825  0.769804
f -1.281247 -0.727707 -0.121306 -0.097883

In [61]: df1.loc[['a', 'b', 'd'], :]
Out[61]: 
          A         B         C         D
a  0.132003 -0.827317 -0.076467 -1.187678
b  1.130127 -1.436737 -1.413681  1.607920
d  0.974466 -2.006747 -0.410001 -0.078638
```

레이블 슬라이스로 접근하기:

```ipython
In [62]: df1.loc['d':, 'A':'C']
Out[62]: 
          A         B         C
d  0.974466 -2.006747 -0.410001
e  0.545952 -1.219217 -1.226825
f -1.281247 -0.727707 -0.121306
```

레이블을 사용해 횡단면 가져오기(`df.xs('a')`와 같음):

```ipython
In [63]: df1.loc['a']
Out[63]: 
A    0.132003
B   -0.827317
C   -0.076467
D   -1.187678
Name: a, dtype: float64
```

불리언 배열로 값 가져오기:

```ipython
In [64]: df1.loc['a'] > 0
Out[64]: 
A     True
B    False
C    False
D    False
Name: a, dtype: bool

In [65]: df1.loc[:, df1.loc['a'] > 0]
Out[65]: 
          A
a  0.132003
b  1.130127
c  1.024180
d  0.974466
e  0.545952
f -1.281247
```

불리언 배열의 NA 값은 `False`로 전파됩니다.

```ipython
In [66]: mask = pd.array([True, False, True, False, pd.NA, False], dtype="boolean")

In [67]: mask
Out[67]: 
<BooleanArray>
[True, False, True, False, <NA>, False]
Length: 6, dtype: boolean

In [68]: df1[mask]
Out[68]: 
          A         B         C         D
a  0.132003 -0.827317 -0.076467 -1.187678
c  1.024180  0.569605  0.875906 -2.211372
```

명시적으로 값을 가져오려면 다음과 같이 합니다.

```ipython
# this is also equivalent to ``df1.at['a','A']``
In [69]: df1.loc['a', 'A']
Out[69]: np.float64(0.13200317033032932)
```

### 레이블로 슬라이싱하기

`.loc`을 슬라이스와 함께 사용할 때 시작 레이블과 끝 레이블이 모두 인덱스에 있으면, 둘 사이에 *위치한* 요소가 (둘을 포함해) 반환됩니다.

```ipython
In [70]: s = pd.Series(list('abcde'), index=[0, 3, 2, 5, 4])

In [71]: s.loc[3:5]
Out[71]: 
3    b
2    c
5    d
dtype: str
```

인덱스가 정렬되어 있고 시작 및 끝 레이블과 비교할 수 있으면, 둘 사이의 *순위에 있는* 레이블을 선택하여 슬라이싱이 여전히 예상대로 동작합니다.

```ipython
In [72]: s.sort_index()
Out[72]: 
0    a
2    c
3    b
4    e
5    d
dtype: str

In [73]: s.sort_index().loc[1:6]
Out[73]: 
2    c
3    b
4    e
5    d
dtype: str
```

그러나 둘 중 적어도 하나가 없고 *또한* 인덱스가 정렬되어 있지 않으면 오류가 발생합니다(그렇게 하지 않으면 계산 비용이 크고, 혼합 타입 인덱스에서는 모호할 수도 있기 때문입니다). 예를 들어 위 예제에서 `s.loc[1:6]`은 `KeyError`를 발생시킵니다.

이 동작의 근거는 [끝점은 포함됩니다](advanced.md#advanced-endpoints-are-inclusive)를 참고하세요.

```ipython
In [74]: s = pd.Series(list('abcdef'), index=[0, 3, 2, 5, 4, 2])

In [75]: s.loc[3:5]
Out[75]: 
3    b
2    c
5    d
dtype: str
```

또한 인덱스에 중복 레이블이 있고 *또한* 시작 레이블이나 끝 레이블이 중복되면 오류가 발생합니다. 예를 들어 위 예제에서 `s.loc[2:5]`는 `KeyError`를 발생시킵니다.

중복 레이블에 관한 자세한 내용은 [중복 레이블](duplicates.md#duplicates)을 참고하세요.

`.loc[start:stop:step]`처럼 간격이 있는 슬라이스를 사용할 때 *start*와 *stop*은 **레이블**로 해석되고, *step*은 그 레이블 범위 안의 **위치 인덱스**에 적용된다는 점에 유의하세요. 즉 인덱스가 연속된 정수가 아니면 간격이 있는 슬라이스는 레이블 `range(start, stop, step)`을 사용하는 것과 다르게 동작합니다.

예를 들어 연속되지 않은 정수 인덱스가 있는 `Series`에서는 다음과 같습니다.

```ipython
In [76]: s = pd.Series(range(10), index=[0, 5, 10, 15, 20, 25, 30, 35, 40, 45])

In [77]: s.loc[10:50:5]              # (10), then skip 5 positions → 35 only
Out[77]: 
10    2
35    7
dtype: int64

In [78]: s.loc[[10, 15, 20, 25]]     # explicit label selection
Out[78]: 
10    2
15    3
20    4
25    5
dtype: int64
```

첫 번째는 시작/끝 레이블 사이의 **위치**에 *step*을 적용합니다. 두 번째는 각 레이블을 직접 선택합니다.

마찬가지로 문자열 기반 인덱스에서도 동작은 똑같습니다.

```ipython
In [79]: s = pd.Series(range(10), index=['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'])

In [80]: s.loc['b':'i':2]            # Start at 'b' (position 1), stop at 'i' (position 8), step 2 positions → 'b', 'd', 'f', 'h'
Out[80]: 
b    1
d    3
f    5
h    7
dtype: int64

In [81]: s.loc[['b', 'd', 'f', 'h']] # explicit label selection
Out[81]: 
b    1
d    3
f    5
h    7
dtype: int64
```

두 경우 모두 인덱스 타입과 관계없이 *start*와 *stop*은 레이블 경계를 (포함하여) 결정하고, *step*은 그 범위 안에서 위치를 건너뜁니다.

## 위치로 선택하기

pandas는 **순수하게 정수에 기반한 인덱싱**을 위한 메서드 모음을 제공합니다. 의미는 Python 및 NumPy 슬라이싱을 충실히 따릅니다. 이들은 `0-based` 인덱싱입니다. 슬라이싱할 때 시작 경계는 *포함되고* 위쪽 경계는 *제외됩니다*. 정수가 아닌 것을 사용하려고 하면 **유효한** 레이블이라도 `IndexError`가 발생합니다.

`.iloc` 어트리뷰트가 주된 접근 방법입니다. 다음은 유효한 입력입니다.

- 정수. 예: `5`.
- 정수의 리스트 또는 배열 `[4, 3, 0]`.
- 정수가 있는 슬라이스 객체 `1:7`.
- 불리언 배열.
- `callable`. [콜러블로 선택하기](#indexing-callable)를 참고하세요.
- 요소가 위 타입 중 하나인 행(과 열) 인덱스의 튜플.

```ipython
In [82]: s1 = pd.Series(np.random.randn(5), index=list(range(0, 10, 2)))

In [83]: s1
Out[83]: 
0    0.695775
2    0.341734
4    0.959726
6   -1.110336
8   -0.619976
dtype: float64

In [84]: s1.iloc[:3]
Out[84]: 
0    0.695775
2    0.341734
4    0.959726
dtype: float64

In [85]: s1.iloc[3]
Out[85]: np.float64(-1.110336102891167)
```

설정도 동작한다는 점에 유의하세요.

```ipython
In [86]: s1.iloc[:3] = 0

In [87]: s1
Out[87]: 
0    0.000000
2    0.000000
4    0.000000
6   -1.110336
8   -0.619976
dtype: float64
```

DataFrame의 경우:

```ipython
In [88]: df1 = pd.DataFrame(np.random.randn(6, 4),
   ....:                    index=list(range(0, 12, 2)),
   ....:                    columns=list(range(0, 8, 2)))
   ....: 

In [89]: df1
Out[89]: 
           0         2         4         6
0   0.149748 -0.732339  0.687738  0.176444
2   0.403310 -0.154951  0.301624 -2.179861
4  -1.369849 -0.954208  1.462696 -1.743161
6  -0.826591 -0.345352  1.314232  0.690579
8   0.995761  2.396780  0.014871  3.357427
10 -0.317441 -1.236269  0.896171 -0.487602
```

정수 슬라이싱으로 선택하기:

```ipython
In [90]: df1.iloc[:3]
Out[90]: 
          0         2         4         6
0  0.149748 -0.732339  0.687738  0.176444
2  0.403310 -0.154951  0.301624 -2.179861
4 -1.369849 -0.954208  1.462696 -1.743161

In [91]: df1.iloc[1:5, 2:4]
Out[91]: 
          4         6
2  0.301624 -2.179861
4  1.462696 -1.743161
6  1.314232  0.690579
8  0.014871  3.357427
```

정수 리스트로 선택하기:

```ipython
In [92]: df1.iloc[[1, 3, 5], [1, 3]]
Out[92]: 
           2         6
2  -0.154951 -2.179861
6  -0.345352  0.690579
10 -1.236269 -0.487602
```

```ipython
In [93]: df1.iloc[1:3, :]
Out[93]: 
          0         2         4         6
2  0.403310 -0.154951  0.301624 -2.179861
4 -1.369849 -0.954208  1.462696 -1.743161
```

```ipython
In [94]: df1.iloc[:, 1:3]
Out[94]: 
           2         4
0  -0.732339  0.687738
2  -0.154951  0.301624
4  -0.954208  1.462696
6  -0.345352  1.314232
8   2.396780  0.014871
10 -1.236269  0.896171
```

```ipython
# this is also equivalent to ``df1.iat[1,1]``
In [95]: df1.iloc[1, 1]
Out[95]: np.float64(-0.1549507744249032)
```

정수 위치를 사용해 횡단면 가져오기(`df.xs(1)`과 같음):

```ipython
In [96]: df1.iloc[1]
Out[96]: 
0    0.403310
2   -0.154951
4    0.301624
6   -2.179861
Name: 2, dtype: float64
```

범위를 벗어난 슬라이스 인덱스는 Python/NumPy에서와 똑같이 매끄럽게 처리됩니다.

```ipython
# these are allowed in Python/NumPy.
In [97]: x = list('abcdef')

In [98]: x
Out[98]: ['a', 'b', 'c', 'd', 'e', 'f']

In [99]: x[4:10]
Out[99]: ['e', 'f']

In [100]: x[8:10]
Out[100]: []

In [101]: s = pd.Series(x)

In [102]: s
Out[102]: 
0    a
1    b
2    c
3    d
4    e
5    f
dtype: str

In [103]: s.iloc[4:10]
Out[103]: 
4    e
5    f
dtype: str

In [104]: s.iloc[8:10]
Out[104]: Series([], dtype: str)
```

범위를 벗어난 슬라이스를 사용하면 빈 축이 생길 수 있다는 점에 유의하세요(예: 빈 DataFrame이 반환됨).

```ipython
In [105]: dfl = pd.DataFrame(np.random.randn(5, 2), columns=list('AB'))

In [106]: dfl
Out[106]: 
          A         B
0 -0.082240 -2.182937
1  0.380396  0.084844
2  0.432390  1.519970
3 -0.493662  0.600178
4  0.274230  0.132885

In [107]: dfl.iloc[:, 2:3]
Out[107]: 
Empty DataFrame
Columns: []
Index: [0, 1, 2, 3, 4]

In [108]: dfl.iloc[:, 1:3]
Out[108]: 
          B
0 -2.182937
1  0.084844
2  1.519970
3  0.600178
4  0.132885

In [109]: dfl.iloc[4:6]
Out[109]: 
         A         B
4  0.27423  0.132885
```

범위를 벗어난 단일 인덱서는 `IndexError`를 발생시킵니다. 범위를 벗어난 요소가 하나라도 있는 인덱서 리스트는 `IndexError`를 발생시킵니다.

```ipython
In [110]: dfl.iloc[[4, 5, 6]]
---------------------------------------------------------------------------
IndexError                                Traceback (most recent call last)
File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexing.py:2394, in _iLocIndexer._get_list_axis(self, key, axis)
   2393 try:
-> 2394     return self.obj.take(key, axis=axis)
   2395 except IndexError as err:
   2396     # re-raise with different error message, e.g. test_getitem_ndarray_3d

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/generic.py:4139, in NDFrame.take(self, indices, axis, **kwargs)
   4137             return self.copy(deep=False)
   4138 
-> 4139         new_data = self._mgr.take(
   4140             indices,

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/internals/managers.py:1091, in BaseBlockManager.take(self, indexer, axis, verify)
   1090 n = self.shape[axis]
-> 1091 indexer = maybe_convert_indices(indexer, n, verify=verify)
   1093 new_labels = self.axes[axis].take(indexer)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexers/utils.py:284, in maybe_convert_indices(indices, n, verify)
    283     if mask.any():
--> 284         raise IndexError("indices are out-of-bounds")
    285 return indices

IndexError: indices are out-of-bounds

The above exception was the direct cause of the following exception:

IndexError                                Traceback (most recent call last)
Cell In[110], line 1
----> 1 dfl.iloc[[4, 5, 6]]

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexing.py:1342, in _LocationIndexer.__getitem__(self, key)
   1340 maybe_callable = com.apply_if_callable(key, self.obj)
   1341 maybe_callable = self._raise_callable_usage(key, maybe_callable)
-> 1342 return self._getitem_axis(maybe_callable, axis=axis)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexing.py:2423, in _iLocIndexer._getitem_axis(self, key, axis)
   2421 # a list of integers
   2422 elif is_list_like_indexer(key):
-> 2423     return self._get_list_axis(key, axis=axis)
   2425 # a single integer
   2426 else:
   2427     key = item_from_zerodim(key)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexing.py:2397, in _iLocIndexer._get_list_axis(self, key, axis)
   2394     return self.obj.take(key, axis=axis)
   2395 except IndexError as err:
   2396     # re-raise with different error message, e.g. test_getitem_ndarray_3d
-> 2397     raise IndexError("positional indexers are out-of-bounds") from err

IndexError: positional indexers are out-of-bounds
```

```ipython
In [111]: dfl.iloc[:, 4]
---------------------------------------------------------------------------
IndexError                                Traceback (most recent call last)
Cell In[111], line 1
----> 1 dfl.iloc[:, 4]

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexing.py:1335, in _LocationIndexer.__getitem__(self, key)
   1333     if self._is_scalar_access(key):
   1334         return self.obj._get_value(*key, takeable=self._takeable)
-> 1335     return self._getitem_tuple(key)
   1336 else:
   1337     # we by definition only have the 0th axis
   1338     axis = self.axis or 0

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexing.py:2370, in _iLocIndexer._getitem_tuple(self, tup)
   2369 def _getitem_tuple(self, tup: tuple):
-> 2370     tup = self._validate_tuple_indexer(tup)
   2371     with suppress(IndexingError):
   2372         return self._getitem_lowerdim(tup)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexing.py:1124, in _LocationIndexer._validate_tuple_indexer(self, key)
   1122 for i, k in enumerate(key):
   1123     try:
-> 1124         self._validate_key(k, i)
   1125     except ValueError as err:
   1126         raise ValueError(
   1127             f"Location based indexing can only have [{self._valid_types}] types"
   1128         ) from err

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexing.py:2264, in _iLocIndexer._validate_key(self, key, axis)
   2262     return
   2263 elif is_integer(key):
-> 2264     self._validate_integer(key, axis)
   2265 elif isinstance(key, tuple):
   2266     # a tuple should already have been caught by this point
   2267     # so don't treat a tuple as a valid indexer
   2268     raise IndexingError("Too many indexers")

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexing.py:2365, in _iLocIndexer._validate_integer(self, key, axis)
   2363 len_axis = len(self.obj._get_axis(axis))
   2364 if key >= len_axis or key < -len_axis:
-> 2365     raise IndexError("single positional indexer is out-of-bounds")

IndexError: single positional indexer is out-of-bounds
```

## 콜러블로 선택하기

`.loc`, `.iloc`, 그리고 `[]` 인덱싱은 `callable`을 인덱서로 받을 수 있습니다. `callable`은 인수 하나(호출하는 Series 또는 DataFrame)를 받아 인덱싱에 유효한 출력을 반환하는 함수여야 합니다.

참고

`.iloc` 인덱싱의 경우 콜러블에서 튜플을 반환하는 것은 지원되지 않습니다. 행과 열 인덱스를 위한 튜플 분해가 콜러블을 적용하기 *전에* 일어나기 때문입니다.

```ipython
In [112]: df1 = pd.DataFrame(np.random.randn(6, 4),
   .....:                    index=list('abcdef'),
   .....:                    columns=list('ABCD'))
   .....: 

In [113]: df1
Out[113]: 
          A         B         C         D
a -0.023688  2.410179  1.450520  0.206053
b -0.251905 -2.213588  1.063327  1.266143
c  0.299368 -0.863838  0.408204 -1.048089
d -0.025747 -0.988387  0.094055  1.262731
e  1.289997  0.082423 -0.055758  0.536580
f -0.489682  0.369374 -0.034571 -2.484478

In [114]: df1.loc[lambda df: df['A'] > 0, :]
Out[114]: 
          A         B         C         D
c  0.299368 -0.863838  0.408204 -1.048089
e  1.289997  0.082423 -0.055758  0.536580

In [115]: df1.loc[:, lambda df: ['A', 'B']]
Out[115]: 
          A         B
a -0.023688  2.410179
b -0.251905 -2.213588
c  0.299368 -0.863838
d -0.025747 -0.988387
e  1.289997  0.082423
f -0.489682  0.369374

In [116]: df1.iloc[:, lambda df: [0, 1]]
Out[116]: 
          A         B
a -0.023688  2.410179
b -0.251905 -2.213588
c  0.299368 -0.863838
d -0.025747 -0.988387
e  1.289997  0.082423
f -0.489682  0.369374

In [117]: df1[lambda df: df.columns[0]]
Out[117]: 
a   -0.023688
b   -0.251905
c    0.299368
d   -0.025747
e    1.289997
f   -0.489682
Name: A, dtype: float64
```

`Series`에서 콜러블 인덱싱을 사용할 수 있습니다.

```ipython
In [118]: df1['A'].loc[lambda s: s > 0]
Out[118]: 
c    0.299368
e    1.289997
Name: A, dtype: float64
```

이 메서드/인덱서를 사용하면 임시 변수를 사용하지 않고 데이터 선택 연산을 연결할 수 있습니다.

```ipython
In [119]: bb = pd.read_csv('data/baseball.csv', index_col='id')

In [120]: (bb.groupby(['year', 'team']).sum(numeric_only=True)
   .....:    .loc[lambda df: df['r'] > 100])
   .....: 
Out[120]: 
           stint    g    ab    r    h  ...   ibb   hbp    sh    sf  gidp
year team                              ...                              
2007 CIN       6  379   745  101  203  ...  14.0   1.0   1.0  15.0  18.0
     DET       5  301  1062  162  283  ...   3.0  10.0   4.0   8.0  28.0
     HOU       4  311   926  109  218  ...   3.0   9.0  16.0   6.0  17.0
     LAN      11  413  1021  153  293  ...   8.0   9.0   3.0   8.0  29.0
     NYN      13  622  1854  240  509  ...  24.0  23.0  18.0  15.0  48.0
     SFN       5  482  1305  198  337  ...  51.0   8.0  16.0   6.0  41.0
     TEX       2  198   729  115  200  ...   4.0   5.0   2.0   8.0  16.0
     TOR       4  459  1408  187  378  ...  16.0  12.0   4.0  16.0  38.0

[8 rows x 18 columns]
```

## 위치 기반 인덱싱과 레이블 기반 인덱싱 결합하기

‘A’ 열에서 인덱스의 0번째와 2번째 요소를 가져오고 싶다면 다음과 같이 할 수 있습니다.

```ipython
In [121]: dfd = pd.DataFrame({'A': [1, 2, 3],
   .....:                     'B': [4, 5, 6]},
   .....:                    index=list('abc'))
   .....: 

In [122]: dfd
Out[122]: 
   A  B
a  1  4
b  2  5
c  3  6

In [123]: dfd.loc[dfd.index[[0, 2]], 'A']
Out[123]: 
a    1
c    3
Name: A, dtype: int64
```

이는 인덱서의 위치를 명시적으로 얻고 *위치* 인덱싱을 사용해 선택하는 방식으로 `.iloc`을 사용해 표현할 수도 있습니다.

```ipython
In [124]: dfd.iloc[[0, 2], dfd.columns.get_loc('A')]
Out[124]: 
a    1
c    3
Name: A, dtype: int64
```

*여러* 인덱서를 얻으려면 `.get_indexer`를 사용합니다.

```ipython
In [125]: dfd.iloc[[0, 2], dfd.columns.get_indexer(['A', 'B'])]
Out[125]: 
   A  B
a  1  4
c  3  6
```

### 재인덱싱

존재하지 않을 수 있는 요소를 선택하는 관용적인 방법은 `.reindex()`를 사용하는 것입니다. [재인덱싱](basics.md#basics-reindexing) 섹션도 참고하세요.

```ipython
In [126]: s = pd.Series([1, 2, 3])

In [127]: s.reindex([1, 2, 3])
Out[127]: 
1    2.0
2    3.0
3    NaN
dtype: float64
```

또는 *유효한* 키만 선택하고 싶다면 다음이 관용적이고 효율적입니다. 선택 결과의 dtype이 보존된다고 보장됩니다.

```ipython
In [128]: labels = [1, 2, 3]

In [129]: s.loc[s.index.intersection(labels)]
Out[129]: 
1    2
2    3
dtype: int64
```

중복된 인덱스가 있으면 `.reindex()`에서 예외가 발생합니다.

```ipython
In [130]: s = pd.Series(np.arange(4), index=['a', 'a', 'b', 'c'])

In [131]: labels = ['c', 'd']

In [132]: s.reindex(labels)
---------------------------------------------------------------------------
ValueError                                Traceback (most recent call last)
Cell In[132], line 1
----> 1 s.reindex(labels)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/series.py:6038, in Series.reindex(self, index, axis, method, copy, level, fill_value, limit, tolerance)
   6034         original index entry) unfilled.
   6035 
   6036         See the :ref:`user guide <basics.reindexing>` for more.
   6037         """
-> 6038         return super().reindex(
   6039             index=index,
   6040             method=method,
   6041             level=level,

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/generic.py:5544, in NDFrame.reindex(self, labels, index, columns, axis, method, copy, level, fill_value, limit, tolerance)
   5540         if self._needs_reindex_multi(axes, method, level):
   5541             return self._reindex_multi(axes, fill_value)
   5542 
   5543         # perform the reindex on the axes
-> 5544         return self._reindex_axes(
   5545             axes, level, limit, tolerance, method, fill_value
   5546         ).__finalize__(self, method="reindex")

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/generic.py:5566, in NDFrame._reindex_axes(self, axes, level, limit, tolerance, method, fill_value)
   5562             if labels is None:
   5563                 continue
   5564 
   5565             ax = self._get_axis(a)
-> 5566             new_index, indexer = ax.reindex(
   5567                 labels, level=level, limit=limit, tolerance=tolerance, method=method
   5568             )
   5569 

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexes/base.py:4450, in Index.reindex(self, target, method, level, limit, tolerance)
   4447     raise ValueError("cannot handle a non-unique multi-index!")
   4448 elif not self.is_unique:
   4449     # GH#42568
-> 4450     raise ValueError("cannot reindex on an axis with duplicate labels")
   4451 else:
   4452     indexer, _ = self.get_indexer_non_unique(target)

ValueError: cannot reindex on an axis with duplicate labels
```

일반적으로 원하는 레이블과 현재 축의 교집합을 구한 다음 재인덱싱할 수 있습니다.

```ipython
In [133]: s.loc[s.index.intersection(labels)].reindex(labels)
Out[133]: 
c    3.0
d    NaN
dtype: float64
```

그러나 결과 인덱스가 중복되면 *여전히* 예외가 발생합니다.

```ipython
In [134]: labels = ['a', 'd']

In [135]: s.loc[s.index.intersection(labels)].reindex(labels)
---------------------------------------------------------------------------
ValueError                                Traceback (most recent call last)
Cell In[135], line 1
----> 1 s.loc[s.index.intersection(labels)].reindex(labels)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/series.py:6038, in Series.reindex(self, index, axis, method, copy, level, fill_value, limit, tolerance)
   6034         original index entry) unfilled.
   6035 
   6036         See the :ref:`user guide <basics.reindexing>` for more.
   6037         """
-> 6038         return super().reindex(
   6039             index=index,
   6040             method=method,
   6041             level=level,

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/generic.py:5544, in NDFrame.reindex(self, labels, index, columns, axis, method, copy, level, fill_value, limit, tolerance)
   5540         if self._needs_reindex_multi(axes, method, level):
   5541             return self._reindex_multi(axes, fill_value)
   5542 
   5543         # perform the reindex on the axes
-> 5544         return self._reindex_axes(
   5545             axes, level, limit, tolerance, method, fill_value
   5546         ).__finalize__(self, method="reindex")

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/generic.py:5566, in NDFrame._reindex_axes(self, axes, level, limit, tolerance, method, fill_value)
   5562             if labels is None:
   5563                 continue
   5564 
   5565             ax = self._get_axis(a)
-> 5566             new_index, indexer = ax.reindex(
   5567                 labels, level=level, limit=limit, tolerance=tolerance, method=method
   5568             )
   5569 

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexes/base.py:4450, in Index.reindex(self, target, method, level, limit, tolerance)
   4447     raise ValueError("cannot handle a non-unique multi-index!")
   4448 elif not self.is_unique:
   4449     # GH#42568
-> 4450     raise ValueError("cannot reindex on an axis with duplicate labels")
   4451 else:
   4452     indexer, _ = self.get_indexer_non_unique(target)

ValueError: cannot reindex on an axis with duplicate labels
```

## 무작위 표본 선택하기

[`sample()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.sample.html#pandas.DataFrame.sample "(pandasref에서)") 메서드를 사용해 Series나 DataFrame에서 행이나 열을 무작위로 선택합니다. 이 메서드는 기본적으로 행을 표본 추출하며, 반환할 행/열의 구체적인 수나 행의 비율을 받습니다.

```ipython
In [136]: s = pd.Series([0, 1, 2, 3, 4, 5])

# When no arguments are passed, returns 1 row.
In [137]: s.sample()
Out[137]: 
4    4
dtype: int64

# One may specify either a number of rows:
In [138]: s.sample(n=3)
Out[138]: 
0    0
4    4
1    1
dtype: int64

# Or a fraction of the rows:
In [139]: s.sample(frac=0.5)
Out[139]: 
5    5
3    3
1    1
dtype: int64
```

기본적으로 `sample`은 각 행을 최대 한 번 반환하지만, `replace` 옵션을 사용하면 복원 추출도 할 수 있습니다.

```ipython
In [140]: s = pd.Series([0, 1, 2, 3, 4, 5])

# Without replacement (default):
In [141]: s.sample(n=6, replace=False)
Out[141]: 
0    0
1    1
5    5
3    3
2    2
4    4
dtype: int64

# With replacement:
In [142]: s.sample(n=6, replace=True)
Out[142]: 
0    0
4    4
3    3
2    2
4    4
4    4
dtype: int64
```

기본적으로 각 행이 선택될 확률은 같지만, 행마다 다른 확률을 주고 싶다면 `sample` 함수에 표본 추출 가중치를 `weights`로 전달할 수 있습니다. 이 가중치는 리스트, NumPy 배열, Series일 수 있지만 표본을 추출하는 객체와 길이가 같아야 합니다. 결측값은 가중치 0으로 취급하며 inf 값은 허용되지 않습니다. 가중치의 합이 1이 아니면 모든 가중치를 가중치의 합으로 나누어 다시 정규화합니다. 예를 들면 다음과 같습니다.

```ipython
In [143]: s = pd.Series([0, 1, 2, 3, 4, 5])

In [144]: example_weights = [0, 0, 0.2, 0.2, 0.2, 0.4]

In [145]: s.sample(n=2, weights=example_weights)
Out[145]: 
5    5
4    4
dtype: int64

# Weights will be re-normalized automatically
In [146]: example_weights2 = [0.5, 0, 0, 0, 0, 0]

In [147]: s.sample(n=1, weights=example_weights2)
Out[147]: 
0    0
dtype: int64
```

DataFrame에 적용할 때 (열이 아니라 행을 표본 추출한다면) 열 이름을 문자열로 전달하기만 하면 DataFrame의 열을 표본 추출 가중치로 사용할 수 있습니다.

```ipython
In [148]: df2 = pd.DataFrame({'col1': [9, 8, 7, 6],
   .....:                     'weight_column': [0.5, 0.4, 0.1, 0]})
   .....: 

In [149]: df2.sample(n=2, weights='weight_column')
Out[149]: 
   col1  weight_column
0     9            0.5
1     8            0.4
```

`sample`에서는 `axis` 인수를 사용해 행 대신 열을 표본 추출할 수도 있습니다.

```ipython
In [150]: df3 = pd.DataFrame({'col1': [1, 2, 3], 'col2': [2, 3, 4]})

In [151]: df3.sample(n=1, axis=1)
Out[151]: 
   col2
0     2
1     3
2     4
```

마지막으로 `random_state` 인수를 사용해 `sample`의 난수 생성기에 시드를 설정할 수도 있습니다. 이 인수는 정수(시드) 또는 NumPy RandomState 객체를 받습니다.

```ipython
In [152]: df4 = pd.DataFrame({'col1': [1, 2, 3], 'col2': [2, 3, 4]})

# With a given seed, the sample will always draw the same rows.
In [153]: df4.sample(n=2, random_state=2)
Out[153]: 
   col1  col2
2     3     4
1     2     3

In [154]: df4.sample(n=2, random_state=2)
Out[154]: 
   col1  col2
2     3     4
1     2     3
```

## 확장하며 설정하기

`.loc/[]` 연산은 그 축에 존재하지 않는 키를 설정할 때 확장을 수행할 수 있습니다.

`Series`의 경우 이는 사실상 덧붙이기 연산입니다.

```ipython
In [155]: se = pd.Series([1, 2, 3])

In [156]: se
Out[156]: 
0    1
1    2
2    3
dtype: int64

In [157]: se[5] = 5.

In [158]: se
Out[158]: 
0    1
1    2
2    3
5    5
dtype: int64
```

`DataFrame`은 `.loc`을 통해 어느 축으로든 확장할 수 있습니다.

```ipython
In [159]: dfi = pd.DataFrame(np.arange(6).reshape(3, 2),
   .....:                    columns=['A', 'B'])
   .....: 

In [160]: dfi
Out[160]: 
   A  B
0  0  1
1  2  3
2  4  5

In [161]: dfi.loc[:, 'C'] = dfi.loc[:, 'A']

In [162]: dfi
Out[162]: 
   A  B  C
0  0  1  0
1  2  3  2
2  4  5  4
```

이는 `DataFrame`에 대한 `append` 연산과 같습니다.

```ipython
In [163]: dfi.loc[3] = 5

In [164]: dfi
Out[164]: 
   A  B  C
0  0  1  0
1  2  3  2
2  4  5  4
3  5  5  5
```

## 빠르게 스칼라 값 가져오고 설정하기

`[]`를 사용한 인덱싱은 많은 경우(단일 레이블 접근, 슬라이싱, 불리언 인덱싱 등)를 처리해야 하므로, 무엇을 요청하는지 알아내는 데 약간의 오버헤드가 있습니다. 스칼라 값에만 접근하려면 모든 자료 구조에 구현되어 있는 `at`과 `iat` 메서드를 사용하는 것이 가장 빠릅니다.

`loc`과 비슷하게 `at`은 **레이블** 기반 스칼라 조회를 제공하고, `iat`은 `iloc`과 유사하게 **정수** 기반 조회를 제공합니다

```ipython
In [165]: s.iat[5]
Out[165]: np.int64(5)

In [166]: df.at[dates[5], 'A']
Out[166]: np.float64(0.1136484096888855)

In [167]: df.iat[3, 0]
Out[167]: np.float64(-0.7067711336300845)
```

같은 인덱서를 사용해 설정할 수도 있습니다.

```ipython
In [168]: df.at[dates[5], 'A'] = 7

In [169]: df.iat[3, 0] = 7
```

이전에는 인덱서가 없으면 `at`이 객체를 제자리에서 확장할 수 있었지만 이 동작은 사용 중단되었습니다. 새 키로 값을 설정하려면 대신 `.loc`을 사용하세요.

```ipython
In [170]: df.loc[dates[-1] + pd.Timedelta('1 day'), 0] = 7

In [171]: df
Out[171]: 
                   A         B         C         D    0
2000-01-01 -0.282863  0.469112 -1.509059 -1.135632  NaN
2000-01-02 -0.173215  1.212112  0.119209 -1.044236  NaN
2000-01-03 -2.104569 -0.861849 -0.494929  1.071804  NaN
2000-01-04  7.000000  0.721555 -1.039575  0.271860  NaN
2000-01-05  0.567020 -0.424972  0.276232 -1.087401  NaN
2000-01-06  7.000000 -0.673690 -1.478427  0.524988  NaN
2000-01-07  0.577046  0.404705 -1.715002 -1.039268  NaN
2000-01-08 -1.157892 -0.370647 -1.344312  0.844885  NaN
2000-01-09       NaN       NaN       NaN       NaN  7.0
```

## 불리언 인덱싱

또 다른 일반적인 연산은 불리언 벡터를 사용해 데이터를 필터링하는 것입니다. 연산자는 `or`에 `|`, `and`에 `&`, `not`에 `~`입니다. 이들은 **반드시** 괄호로 묶어야 합니다. 기본적으로 Python은 `df['A'] > 2 & df['B'] < 3` 같은 표현식을 `df['A'] > (2 & df['B']) < 3`으로 평가하지만, 원하는 평가 순서는 `(df['A'] > 2) & (df['B'] < 3)`이기 때문입니다.

불리언 벡터로 Series를 인덱싱하면 NumPy ndarray에서와 정확히 똑같이 동작합니다.

```ipython
In [172]: s = pd.Series(range(-3, 4))

In [173]: s
Out[173]: 
0   -3
1   -2
2   -1
3    0
4    1
5    2
6    3
dtype: int64

In [174]: s[s > 0]
Out[174]: 
4    1
5    2
6    3
dtype: int64

In [175]: s[(s < -1) | (s > 0.5)]
Out[175]: 
0   -3
1   -2
4    1
5    2
6    3
dtype: int64

In [176]: s[~(s < 0)]
Out[176]: 
3    0
4    1
5    2
6    3
dtype: int64
```

DataFrame의 인덱스와 길이가 같은 불리언 벡터(예를 들어 DataFrame의 열 중 하나에서 파생된 것)를 사용해 DataFrame에서 행을 선택할 수 있습니다.

```ipython
In [177]: df[df['A'] > 0]
Out[177]: 
                   A         B         C         D   0
2000-01-04  7.000000  0.721555 -1.039575  0.271860 NaN
2000-01-05  0.567020 -0.424972  0.276232 -1.087401 NaN
2000-01-06  7.000000 -0.673690 -1.478427  0.524988 NaN
2000-01-07  0.577046  0.404705 -1.715002 -1.039268 NaN
```

리스트 컴프리헨션과 Series의 `map` 메서드로 더 복잡한 기준을 만들 수도 있습니다.

```ipython
In [178]: df2 = pd.DataFrame({'a': ['one', 'one', 'two', 'three', 'two', 'one', 'six'],
   .....:                     'b': ['x', 'y', 'y', 'x', 'y', 'x', 'x'],
   .....:                     'c': np.random.randn(7)})
   .....: 

# only want 'two' or 'three'
In [179]: criterion = df2['a'].map(lambda x: x.startswith('t'))

In [180]: df2[criterion]
Out[180]: 
       a  b         c
2    two  y  2.543083
3  three  x  0.831311
4    two  y -0.816973

# equivalent but slower
In [181]: df2[[x.startswith('t') for x in df2['a']]]
Out[181]: 
       a  b         c
2    two  y  2.543083
3  three  x  0.831311
4    two  y -0.816973

# Multiple criteria
In [182]: df2[criterion & (df2['b'] == 'x')]
Out[182]: 
       a  b         c
3  three  x  0.831311
```

선택 메서드인 [레이블로 선택하기](#indexing-label), [위치로 선택하기](#indexing-integer), [고급 인덱싱](advanced.md#advanced)을 사용하면 불리언 벡터를 다른 인덱싱 표현식과 결합해 둘 이상의 축을 따라 선택할 수 있습니다.

```ipython
In [183]: df2.loc[criterion & (df2['b'] == 'x'), 'b':'c']
Out[183]: 
   b         c
3  x  0.831311
```

경고

`loc`은 두 종류의 불리언 인덱싱을 지원하지만 `iloc`은 불리언 배열을 사용한 인덱싱만 지원합니다. 인덱서가 불리언 `Series`이면 오류가 발생합니다. 예를 들어 다음 예제에서 `df.iloc[s.values, 1]`은 괜찮습니다. 불리언 인덱서가 배열이기 때문입니다. 그러나 `df.iloc[s, 1]`은 `ValueError`를 발생시킵니다.

```ipython
In [184]: df = pd.DataFrame([[1, 2], [3, 4], [5, 6]],
   .....:                   index=list('abc'),
   .....:                   columns=['A', 'B'])
   .....: 

In [185]: s = (df['A'] > 2)

In [186]: s
Out[186]: 
a    False
b     True
c     True
Name: A, dtype: bool

In [187]: df.loc[s, 'B']
Out[187]: 
b    4
c    6
Name: B, dtype: int64

In [188]: df.iloc[s.values, 1]
Out[188]: 
b    4
c    6
Name: B, dtype: int64
```

### `DataFrame.filter`로 필터링하기

버전 3.1.0에 추가.

[`DataFrame.filter()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.filter.html#pandas.DataFrame.filter "(pandasref에서)")와 [`Series.filter()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.filter.html#pandas.Series.filter "(pandasref에서)")도 `cond` 키워드로 불리언 마스크를 받아 마스크가 True인 행을 유지합니다. [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)") 마스크는 인덱스를 기준으로 정렬되며, 다른 배열 유사 객체는 인덱스와 길이가 같아야 합니다.

```ipython
In [189]: df = pd.DataFrame({'A': [1, 2, 3], 'B': [4, 5, 6]}, index=list('abc'))

In [190]: df.filter(cond=df['A'] > 1)
Out[190]: 
   A  B
b  2  5
c  3  6
```

`cond`는 불리언 마스크를 반환하는 콜러블이나 [`pandas.col()`](https://pandas.pydata.org/docs/reference/api/pandas.col.html#pandas.col "(pandasref에서)")로 만든 표현식일 수도 있습니다. 이 두 형태는 위치 인수로 전달할 수 있으며, 이는 중간 객체에 이름이 없는 메서드 체인에서 편리합니다.

```ipython
In [191]: df.filter(pd.col('A') > 1)
Out[191]: 
   A  B
b  2  5
c  3  6

In [192]: df.assign(C=pd.col('A') + pd.col('B')).filter(lambda df: df['C'] > 5)
Out[192]: 
   A  B  C
b  2  5  7
c  3  6  9
```

행 대신 열을 필터링하려면 `axis=1`을 전달하세요.

```ipython
In [193]: df.filter(cond=df.columns.str.startswith('A'), axis=1)
Out[193]: 
   A
a  1
b  2
c  3
```

마스크의 결측값은 기본적으로 False로 취급되며, 이는 널 허용 불리언 dtype 마스크에 대한 `df[mask]`와 같습니다. 대신 해당 행을 유지하려면 `na=True`를, 오류를 발생시키려면 `na="raise"`를 전달하세요.

```ipython
In [194]: mask = pd.array([True, None, False], dtype="boolean")

In [195]: df.filter(cond=mask)
Out[195]: 
   A  B
a  1  4

In [196]: df.filter(cond=mask, na=True)
Out[196]: 
   A  B
a  1  4
b  2  5
```

## isin으로 인덱싱하기

`Series`의 [`isin()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.isin.html#pandas.Series.isin "(pandasref에서)") 메서드를 생각해 봅시다. 이 메서드는 `Series` 요소가 전달한 리스트에 있는 곳마다 참인 불리언 벡터를 반환합니다. 이를 통해 하나 이상의 열에 원하는 값이 있는 행을 선택할 수 있습니다.

```ipython
In [197]: s = pd.Series(np.arange(5), index=np.arange(5)[::-1], dtype='int64')

In [198]: s
Out[198]: 
4    0
3    1
2    2
1    3
0    4
dtype: int64

In [199]: s.isin([2, 4, 6])
Out[199]: 
4    False
3    False
2     True
1    False
0     True
dtype: bool

In [200]: s[s.isin([2, 4, 6])]
Out[200]: 
2    2
0    4
dtype: int64
```

`Index` 객체에도 같은 메서드가 있으며, 찾는 레이블 중 어느 것이 실제로 있는지 모르는 경우에 유용합니다.

```ipython
In [201]: s[s.index.isin([2, 4, 6])]
Out[201]: 
4    0
2    2
dtype: int64

# compare it to the following
In [202]: s.reindex([2, 4, 6])
Out[202]: 
2    2.0
4    0.0
6    NaN
dtype: float64
```

그뿐 아니라 `MultiIndex`에서는 소속 검사에 사용할 별도의 레벨을 선택할 수 있습니다.

```ipython
In [203]: s_mi = pd.Series(np.arange(6),
   .....:                  index=pd.MultiIndex.from_product([[0, 1], ['a', 'b', 'c']]))
   .....: 

In [204]: s_mi
Out[204]: 
0  a    0
   b    1
   c    2
1  a    3
   b    4
   c    5
dtype: int64

In [205]: s_mi.iloc[s_mi.index.isin([(1, 'a'), (2, 'b'), (0, 'c')])]
Out[205]: 
0  c    2
1  a    3
dtype: int64

In [206]: s_mi.iloc[s_mi.index.isin(['a', 'c', 'e'], level=1)]
Out[206]: 
0  a    0
   c    2
1  a    3
   c    5
dtype: int64
```

DataFrame에도 [`isin()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.isin.html#pandas.DataFrame.isin "(pandasref에서)") 메서드가 있습니다. `isin`을 호출할 때 값의 집합을 배열이나 딕셔너리로 전달하세요. 값이 배열이면 `isin`은 원래 DataFrame과 형상이 같고, 요소가 값 시퀀스에 있는 곳마다 True인 불리언 DataFrame을 반환합니다.

```ipython
In [207]: df = pd.DataFrame({'vals': [1, 2, 3, 4], 'ids': ['a', 'b', 'f', 'n'],
   .....:                    'ids2': ['a', 'n', 'c', 'n']})
   .....: 

In [208]: values = ['a', 'b', 1, 3]

In [209]: df.isin(values)
Out[209]: 
    vals    ids   ids2
0   True   True   True
1  False   True  False
2   True  False  False
3  False  False  False
```

특정 값을 특정 열과 맞춰 보고 싶은 경우가 많습니다. 키가 열이고 값이 확인할 항목의 리스트인 `dict`를 값으로 지정하면 됩니다.

```ipython
In [210]: values = {'ids': ['a', 'b'], 'vals': [1, 3]}

In [211]: df.isin(values)
Out[211]: 
    vals    ids   ids2
0   True   True  False
1  False   True  False
2   True  False  False
3  False  False  False
```

값이 원래 DataFrame에 *없는* 곳을 나타내는 불리언 DataFrame을 반환하려면 `~` 연산자를 사용하세요.

```ipython
In [212]: values = {'ids': ['a', 'b'], 'vals': [1, 3]}

In [213]: ~df.isin(values)
Out[213]: 
    vals    ids  ids2
0  False  False  True
1   True  False  True
2  False   True  True
3   True   True  True
```

DataFrame의 `isin`을 `any()` 및 `all()` 메서드와 결합하면 주어진 기준을 만족하는 데이터의 일부를 빠르게 선택할 수 있습니다. 각 열이 자체 기준을 만족하는 행을 선택하려면 다음과 같이 합니다.

```ipython
In [214]: values = {'ids': ['a', 'b'], 'ids2': ['a', 'c'], 'vals': [1, 3]}

In [215]: row_mask = df.isin(values).all(axis=1)

In [216]: df[row_mask]
Out[216]: 
   vals ids ids2
0     1   a    a
```

## [`where()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.where.html#pandas.DataFrame.where "(pandasref에서)") 메서드와 마스킹

불리언 벡터로 Series에서 값을 선택하면 일반적으로 데이터의 일부가 반환됩니다. 선택 출력의 형상이 원래 데이터와 같도록 보장하려면 `Series`와 `DataFrame`의 `where` 메서드를 사용할 수 있습니다.

선택된 행만 반환하기:

```ipython
In [217]: s[s > 0]
Out[217]: 
3    1
2    2
1    3
0    4
dtype: int64
```

원본과 형상이 같은 Series 반환하기:

```ipython
In [218]: s.where(s > 0)
Out[218]: 
4    NaN
3    1.0
2    2.0
1    3.0
0    4.0
dtype: float64
```

불리언 기준으로 DataFrame에서 값을 선택해도 이제 입력 데이터의 형상이 보존됩니다. 내부적으로 `where`가 구현에 사용됩니다. 아래 코드는 `df.where(df < 0)`과 같습니다.

```ipython
In [219]: dates = pd.date_range('1/1/2000', periods=8)

In [220]: df = pd.DataFrame(np.random.randn(8, 4),
   .....:                   index=dates, columns=['A', 'B', 'C', 'D'])
   .....: 

In [221]: df[df < 0]
Out[221]: 
                   A         B         C         D
2000-01-01       NaN       NaN -0.250643 -1.350999
2000-01-02       NaN -0.026679       NaN       NaN
2000-01-03       NaN -1.112060       NaN -1.281223
2000-01-04       NaN       NaN -0.592066 -0.650567
2000-01-05 -0.374599       NaN -1.133167       NaN
2000-01-06 -1.254148       NaN       NaN       NaN
2000-01-07 -0.524443 -0.712053 -0.267772       NaN
2000-01-08 -0.076848       NaN -1.819296 -1.122503
```

또한 `where`는 반환되는 사본에서 조건이 False인 값을 대체하는 선택적 `other` 인수를 받습니다.

```ipython
In [222]: df.where(df < 0, -df)
Out[222]: 
                   A         B         C         D
2000-01-01 -0.368085 -0.224661 -0.250643 -1.350999
2000-01-02 -0.142692 -0.026679 -1.345835 -0.938848
2000-01-03 -0.509624 -1.112060 -1.648517 -1.281223
2000-01-04 -0.553689 -0.359996 -0.592066 -0.650567
2000-01-05 -0.374599 -0.592071 -1.133167 -0.661259
2000-01-06 -1.254148 -0.627193 -0.411295 -1.282903
2000-01-07 -0.524443 -0.712053 -0.267772 -1.762567
2000-01-08 -0.076848 -2.431230 -1.819296 -1.122503
```

어떤 불리언 기준에 따라 값을 설정하고 싶을 수 있습니다. 다음과 같이 직관적으로 할 수 있습니다.

```ipython
In [223]: s2 = s.copy()

In [224]: s2[s2 < 0] = 0

In [225]: s2
Out[225]: 
4    0
3    1
2    2
1    3
0    4
dtype: int64

In [226]: df2 = df.copy()

In [227]: df2[df2 < 0] = 0

In [228]: df2
Out[228]: 
                   A         B         C         D
2000-01-01  0.368085  0.224661  0.000000  0.000000
2000-01-02  0.142692  0.000000  1.345835  0.938848
2000-01-03  0.509624  0.000000  1.648517  0.000000
2000-01-04  0.553689  0.359996  0.000000  0.000000
2000-01-05  0.000000  0.592071  0.000000  0.661259
2000-01-06  0.000000  0.627193  0.411295  1.282903
2000-01-07  0.000000  0.000000  0.000000  1.762567
2000-01-08  0.000000  2.431230  0.000000  0.000000
```

`where`는 데이터의 수정된 사본을 반환합니다.

참고

[`DataFrame.where()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.where.html#pandas.DataFrame.where "(pandasref에서)")의 시그니처는 [`numpy.where()`](https://numpy.org/doc/stable/reference/generated/numpy.where.html#numpy.where "(numpyref에서)")와 다릅니다. 대략 `df1.where(m, df2)`는 `np.where(m, df1, df2)`와 같습니다.

```ipython
In [229]: df.where(df < 0, -df) == np.where(df < 0, df, -df)
Out[229]: 
               A     B     C     D
2000-01-01  True  True  True  True
2000-01-02  True  True  True  True
2000-01-03  True  True  True  True
2000-01-04  True  True  True  True
2000-01-05  True  True  True  True
2000-01-06  True  True  True  True
2000-01-07  True  True  True  True
2000-01-08  True  True  True  True
```

**정렬**

나아가 `where`는 입력 불리언 조건(ndarray 또는 DataFrame)을 정렬하므로 부분 선택과 설정이 가능합니다. 이는 `.loc`을 통한 부분 설정과 유사합니다(단, 축 레이블이 아니라 내용에 대해 동작합니다).

```ipython
In [230]: df2 = df.copy()

In [231]: df2[df2[1:4] > 0] = 3

In [232]: df2
Out[232]: 
                   A         B         C         D
2000-01-01  0.368085  0.224661 -0.250643 -1.350999
2000-01-02  3.000000 -0.026679  3.000000  3.000000
2000-01-03  3.000000 -1.112060  3.000000 -1.281223
2000-01-04  3.000000  3.000000 -0.592066 -0.650567
2000-01-05 -0.374599  0.592071 -1.133167  0.661259
2000-01-06 -1.254148  0.627193  0.411295  1.282903
2000-01-07 -0.524443 -0.712053 -0.267772  1.762567
2000-01-08 -0.076848  2.431230 -1.819296 -1.122503
```

where는 `where`를 수행할 때 입력을 정렬하기 위한 `axis`와 `level` 매개변수도 받을 수 있습니다.

```ipython
In [233]: df2 = df.copy()

In [234]: df2.where(df2 > 0, df2['A'], axis='index')
Out[234]: 
                   A         B         C         D
2000-01-01  0.368085  0.224661  0.368085  0.368085
2000-01-02  0.142692  0.142692  1.345835  0.938848
2000-01-03  0.509624  0.509624  1.648517  0.509624
2000-01-04  0.553689  0.359996  0.553689  0.553689
2000-01-05 -0.374599  0.592071 -0.374599  0.661259
2000-01-06 -1.254148  0.627193  0.411295  1.282903
2000-01-07 -0.524443 -0.524443 -0.524443  1.762567
2000-01-08 -0.076848  2.431230 -0.076848 -0.076848
```

이는 다음과 같습니다(단, 더 빠릅니다).

```ipython
In [235]: df2 = df.copy()

In [236]: df.apply(lambda x, y: x.where(x > 0, y), y=df['A'])
Out[236]: 
                   A         B         C         D
2000-01-01  0.368085  0.224661  0.368085  0.368085
2000-01-02  0.142692  0.142692  1.345835  0.938848
2000-01-03  0.509624  0.509624  1.648517  0.509624
2000-01-04  0.553689  0.359996  0.553689  0.553689
2000-01-05 -0.374599  0.592071 -0.374599  0.661259
2000-01-06 -1.254148  0.627193  0.411295  1.282903
2000-01-07 -0.524443 -0.524443 -0.524443  1.762567
2000-01-08 -0.076848  2.431230 -0.076848 -0.076848
```

`where`는 조건과 `other` 인수로 콜러블을 받을 수 있습니다. 함수는 인수 하나(호출하는 Series 또는 DataFrame)를 받아 조건과 `other` 인수로 유효한 출력을 반환해야 합니다.

```ipython
In [237]: df3 = pd.DataFrame({'A': [1, 2, 3],
   .....:                     'B': [4, 5, 6],
   .....:                     'C': [7, 8, 9]})
   .....: 

In [238]: df3.where(lambda x: x > 4, lambda x: x + 10)
Out[238]: 
    A   B  C
0  11  14  7
1  12   5  8
2  13   6  9
```

### 마스크

[`mask()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.mask.html#pandas.DataFrame.mask "(pandasref에서)")는 `where`의 역 불리언 연산입니다.

```ipython
In [239]: s.mask(s >= 0)
Out[239]: 
4   NaN
3   NaN
2   NaN
1   NaN
0   NaN
dtype: float64

In [240]: df.mask(df >= 0)
Out[240]: 
                   A         B         C         D
2000-01-01       NaN       NaN -0.250643 -1.350999
2000-01-02       NaN -0.026679       NaN       NaN
2000-01-03       NaN -1.112060       NaN -1.281223
2000-01-04       NaN       NaN -0.592066 -0.650567
2000-01-05 -0.374599       NaN -1.133167       NaN
2000-01-06 -1.254148       NaN       NaN       NaN
2000-01-07 -0.524443 -0.712053 -0.267772       NaN
2000-01-08 -0.076848       NaN -1.819296 -1.122503
```

## `numpy()`를 사용해 조건부로 확장하며 설정하기

[`where()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.where.html#pandas.DataFrame.where "(pandasref에서)")의 대안은 [`numpy.where()`](https://numpy.org/doc/stable/reference/generated/numpy.where.html#numpy.where "(numpyref에서)")를 사용하는 것입니다. 새 열 설정과 결합하면 값이 조건에 따라 결정되는 DataFrame을 확장하는 데 사용할 수 있습니다.

다음 DataFrame에서 고를 수 있는 선택지가 두 개 있다고 합시다. 그리고 두 번째 열이 ‘Z’일 때 새 열 color를 ‘green’으로 설정하고 싶다고 합시다. 다음과 같이 할 수 있습니다.

```ipython
In [241]: df = pd.DataFrame({'col1': list('ABBC'), 'col2': list('ZZXY')})

In [242]: df['color'] = np.where(df['col2'] == 'Z', 'green', 'red')

In [243]: df
Out[243]: 
  col1 col2  color
0    A    Z  green
1    B    Z  green
2    B    X    red
3    C    Y    red
```

조건이 여러 개이면 [`numpy.select()`](https://numpy.org/doc/stable/reference/generated/numpy.select.html#numpy.select "(numpyref에서)")를 사용할 수 있습니다. 세 가지 조건에 대응하는 색 선택지가 세 개 있고 네 번째 색이 대체값이라면 다음과 같이 할 수 있습니다.

```ipython
In [244]: conditions = [
   .....:     (df['col2'] == 'Z') & (df['col1'] == 'A'),
   .....:     (df['col2'] == 'Z') & (df['col1'] == 'B'),
   .....:     (df['col1'] == 'B')
   .....: ]
   .....: 

In [245]: choices = ['yellow', 'blue', 'purple']

In [246]: df['color'] = np.select(conditions, choices, default='black')

In [247]: df
Out[247]: 
  col1 col2   color
0    A    Z  yellow
1    B    Z    blue
2    B    X  purple
3    C    Y   black
```

## [`query()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.query.html#pandas.DataFrame.query "(pandasref에서)") 메서드

[`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 객체에는 표현식을 사용해 선택할 수 있는 [`query()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.query.html#pandas.DataFrame.query "(pandasref에서)") 메서드가 있습니다.

열 `b`의 값이 열 `a`와 `c`의 값 사이에 있는 프레임의 값을 얻을 수 있습니다. 예를 들면 다음과 같습니다.

```ipython
In [248]: n = 10

In [249]: df = pd.DataFrame(np.random.rand(n, 3), columns=list('abc'))

In [250]: df
Out[250]: 
          a         b         c
0  0.977227  0.727376  0.630865
1  0.076462  0.474453  0.438921
2  0.118680  0.863670  0.138138
3  0.577363  0.686602  0.595307
4  0.564592  0.520630  0.913052
5  0.926075  0.616184  0.078718
6  0.854477  0.898725  0.076404
7  0.523211  0.591538  0.792342
8  0.216974  0.564056  0.397890
9  0.454131  0.915716  0.074315

# pure python
In [251]: df[(df['a'] < df['b']) & (df['b'] < df['c'])]
Out[251]: 
          a         b         c
7  0.523211  0.591538  0.792342

# query
In [252]: df.query('(a < b) & (b < c)')
Out[252]: 
          a         b         c
7  0.523211  0.591538  0.792342
```

같은 일을 하되, 이름이 `a`인 열이 없으면 이름 있는 인덱스로 대체합니다.

```ipython
In [253]: df = pd.DataFrame(np.random.randint(n / 2, size=(n, 2)), columns=list('bc'))

In [254]: df.index.name = 'a'

In [255]: df
Out[255]: 
   b  c
a      
0  0  0
1  3  1
2  3  4
3  0  4
4  0  1
5  3  4
6  4  3
7  1  4
8  0  3
9  0  1

In [256]: df.query('a < b and b < c')
Out[256]: 
   b  c
a      
2  3  4
```

인덱스에 이름을 붙이고 싶지 않거나 붙일 수 없다면 쿼리 표현식에서 `index`라는 이름을 사용할 수 있습니다.

```ipython
In [257]: df = pd.DataFrame(np.random.randint(n, size=(n, 2)), columns=list('bc'))

In [258]: df
Out[258]: 
   b  c
0  2  3
1  9  1
2  3  1
3  3  0
4  5  6
5  5  2
6  7  4
7  0  1
8  2  5
9  0  1

In [259]: df.query('index < b < c')
Out[259]: 
   b  c
0  2  3
4  5  6
```

참고

인덱스의 이름이 열 이름과 겹치면 열 이름이 우선합니다. 예를 들면 다음과 같습니다.

```ipython
In [260]: df = pd.DataFrame({'a': np.random.randint(5, size=5)})

In [261]: df.index.name = 'a'

In [262]: df.query('a > 2')  # uses the column 'a', not the index
Out[262]: 
   a
a   
3  3
```

특수 식별자 ‘index’를 사용하면 쿼리 표현식에서 여전히 인덱스를 사용할 수 있습니다.

```ipython
In [263]: df.query('index > 2')
Out[263]: 
   a
a   
3  3
4  1
```

어떤 이유로 이름이 `index`인 열이 있다면 인덱스를 `ilevel_0`으로도 참조할 수 있지만, 이쯤 되면 열 이름을 덜 모호한 것으로 바꾸는 것을 고려해야 합니다.

### [`MultiIndex`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.html#pandas.MultiIndex "(pandasref에서)") [`query()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.query.html#pandas.DataFrame.query "(pandasref에서)") 구문

[`MultiIndex`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.html#pandas.MultiIndex "(pandasref에서)")가 있는 `DataFrame`의 레벨을 프레임의 열인 것처럼 사용할 수도 있습니다.

```ipython
In [264]: n = 10

In [265]: colors = np.random.choice(['red', 'green'], size=n)

In [266]: foods = np.random.choice(['eggs', 'ham'], size=n)

In [267]: colors
Out[267]: 
array(['green', 'green', 'red', 'green', 'red', 'red', 'red', 'red',
       'green', 'green'], dtype='<U5')

In [268]: foods
Out[268]: 
array(['ham', 'ham', 'ham', 'ham', 'ham', 'ham', 'ham', 'eggs', 'eggs',
       'eggs'], dtype='<U4')

In [269]: index = pd.MultiIndex.from_arrays([colors, foods], names=['color', 'food'])

In [270]: df = pd.DataFrame(np.random.randn(n, 2), index=index)

In [271]: df
Out[271]: 
                   0         1
color food                    
green ham  -1.087664 -0.883833
      ham  -1.554827 -0.118953
red   ham  -1.460084 -0.020351
green ham  -0.256125  0.358575
red   ham   1.112033 -0.200521
      ham  -0.508784 -0.327758
      ham   0.627056  0.067058
      eggs -1.376511  1.162330
green eggs -0.482120 -0.455309
      eggs -0.985682  1.383438

In [272]: df.query('color == "red"')
Out[272]: 
                   0         1
color food                    
red   ham  -1.460084 -0.020351
      ham   1.112033 -0.200521
      ham  -0.508784 -0.327758
      ham   0.627056  0.067058
      eggs -1.376511  1.162330
```

`MultiIndex`의 레벨에 이름이 없으면 특수 이름을 사용해 참조할 수 있습니다.

```ipython
In [273]: df.index.names = [None, None]

In [274]: df
Out[274]: 
                   0         1
green ham  -1.087664 -0.883833
      ham  -1.554827 -0.118953
red   ham  -1.460084 -0.020351
green ham  -0.256125  0.358575
red   ham   1.112033 -0.200521
      ham  -0.508784 -0.327758
      ham   0.627056  0.067058
      eggs -1.376511  1.162330
green eggs -0.482120 -0.455309
      eggs -0.985682  1.383438

In [275]: df.query('ilevel_0 == "red"')
Out[275]: 
                 0         1
red ham  -1.460084 -0.020351
    ham   1.112033 -0.200521
    ham  -0.508784 -0.327758
    ham   0.627056  0.067058
    eggs -1.376511  1.162330
```

규칙은 `ilevel_0`이며, 이는 `index`의 0번째 레벨에 대한 “인덱스 레벨 0”을 뜻합니다.

### [`query()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.query.html#pandas.DataFrame.query "(pandasref에서)") 사용 사례

[`query()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.query.html#pandas.DataFrame.query "(pandasref에서)")의 사용 사례 중 하나는 열 이름(또는 인덱스 레벨/이름)의 일부를 공통으로 가지는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 객체의 모음이 있을 때입니다. 어느 프레임을 쿼리할지 *지정하지 않고도* 두 프레임에 같은 쿼리를 전달할 수 있습니다

```ipython
In [276]: df = pd.DataFrame(np.random.rand(n, 3), columns=list('abc'))

In [277]: df
Out[277]: 
          a         b         c
0  0.972314  0.789179  0.293847
1  0.374439  0.739133  0.221186
2  0.900625  0.534438  0.608763
3  0.166933  0.731582  0.965147
4  0.763981  0.372737  0.639792
5  0.702270  0.730804  0.134089
6  0.522758  0.311910  0.656542
7  0.258647  0.655096  0.654920
8  0.452594  0.454307  0.918260
9  0.581556  0.470410  0.417434

In [278]: df2 = pd.DataFrame(np.random.rand(n + 2, 3), columns=df.columns)

In [279]: df2
Out[279]: 
           a         b         c
0   0.552021  0.483125  0.807046
1   0.277950  0.213500  0.471524
2   0.501458  0.141708  0.763617
3   0.081639  0.906284  0.480101
4   0.472250  0.380061  0.822149
5   0.459151  0.851196  0.125791
6   0.857816  0.795472  0.527728
7   0.561164  0.945324  0.622249
8   0.511283  0.577675  0.989138
9   0.528050  0.627750  0.652326
10  0.393289  0.103627  0.056786
11  0.749255  0.505533  0.883673

In [280]: expr = '0.0 <= a <= c <= 0.5'

In [281]: map(lambda frame: frame.query(expr), [df, df2])
Out[281]: <map at 0x7fd89b75b790>
```

### [`query()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.query.html#pandas.DataFrame.query "(pandasref에서)") Python과 pandas의 구문 비교

완전한 numpy 방식 구문:

```ipython
In [282]: df = pd.DataFrame(np.random.randint(n, size=(n, 3)), columns=list('abc'))

In [283]: df
Out[283]: 
   a  b  c
0  6  2  2
1  2  6  3
2  3  8  2
3  1  7  2
4  5  1  5
5  9  8  0
6  1  5  0
7  4  9  6
8  2  3  0
9  6  5  4

In [284]: df.query('(a < b) & (b < c)')
Out[284]: 
Empty DataFrame
Columns: [a, b, c]
Index: []

In [285]: df[(df['a'] < df['b']) & (df['b'] < df['c'])]
Out[285]: 
Empty DataFrame
Columns: [a, b, c]
Index: []
```

괄호를 제거해 조금 더 깔끔하게(비교 연산자는 `&`와 `|`보다 강하게 결합됨):

```ipython
In [286]: df.query('a < b & b < c')
Out[286]: 
Empty DataFrame
Columns: [a, b, c]
Index: []
```

기호 대신 영어 사용하기:

```ipython
In [287]: df.query('a < b and b < c')
Out[287]: 
Empty DataFrame
Columns: [a, b, c]
Index: []
```

종이에 쓰는 방식과 꽤 비슷하게:

```ipython
In [288]: df.query('a < b < c')
Out[288]: 
Empty DataFrame
Columns: [a, b, c]
Index: []
```

### `in`과 `not in` 연산자

[`query()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.query.html#pandas.DataFrame.query "(pandasref에서)")는 Python의 `in`과 `not in` 비교 연산자의 특수한 용법도 지원하여, `Series`나 `DataFrame`의 `isin` 메서드를 호출하는 간결한 구문을 제공합니다.

```ipython
# get all rows where columns "a" and "b" have overlapping values
In [289]: df = pd.DataFrame({'a': list('aabbccddeeff'), 'b': list('aaaabbbbcccc'),
   .....:                    'c': np.random.randint(5, size=12),
   .....:                    'd': np.random.randint(9, size=12)})
   .....: 

In [290]: df
Out[290]: 
    a  b  c  d
0   a  a  2  3
1   a  a  0  0
2   b  a  1  6
3   b  a  2  2
4   c  b  1  7
5   c  b  2  7
6   d  b  3  6
7   d  b  2  7
8   e  c  2  8
9   e  c  2  8
10  f  c  3  3
11  f  c  1  3

In [291]: df.query('a in b')
Out[291]: 
   a  b  c  d
0  a  a  2  3
1  a  a  0  0
2  b  a  1  6
3  b  a  2  2
4  c  b  1  7
5  c  b  2  7

# How you'd do it in pure Python
In [292]: df[df['a'].isin(df['b'])]
Out[292]: 
   a  b  c  d
0  a  a  2  3
1  a  a  0  0
2  b  a  1  6
3  b  a  2  2
4  c  b  1  7
5  c  b  2  7

In [293]: df.query('a not in b')
Out[293]: 
    a  b  c  d
6   d  b  3  6
7   d  b  2  7
8   e  c  2  8
9   e  c  2  8
10  f  c  3  3
11  f  c  1  3

# pure Python
In [294]: df[~df['a'].isin(df['b'])]
Out[294]: 
    a  b  c  d
6   d  b  3  6
7   d  b  2  7
8   e  c  2  8
9   e  c  2  8
10  f  c  3  3
11  f  c  1  3
```

이를 다른 표현식과 결합해 매우 간결한 쿼리를 만들 수 있습니다.

```ipython
# rows where cols a and b have overlapping values
# and col c's values are less than col d's
In [295]: df.query('a in b and c < d')
Out[295]: 
   a  b  c  d
0  a  a  2  3
2  b  a  1  6
4  c  b  1  7
5  c  b  2  7

# pure Python
In [296]: df[df['b'].isin(df['a']) & (df['c'] < df['d'])]
Out[296]: 
    a  b  c  d
0   a  a  2  3
2   b  a  1  6
4   c  b  1  7
5   c  b  2  7
6   d  b  3  6
7   d  b  2  7
8   e  c  2  8
9   e  c  2  8
11  f  c  1  3
```

참고

`numexpr`에는 이 연산에 해당하는 것이 없으므로 `in`과 `not in`은 Python에서 평가된다는 점에 유의하세요. 그러나 `in`/`not in` **표현식 자체만** 일반 Python에서 평가됩니다. 예를 들어 다음 표현식에서

```python
df.query('a in b + c + d')
```

`(b + c + d)`는 `numexpr`로 평가되고 *그다음* `in` 연산이 일반 Python에서 평가됩니다. 일반적으로 `numexpr`로 평가할 수 있는 연산은 모두 그렇게 평가됩니다.

### `list` 객체와 `==` 연산자의 특수한 용법

`==`/`!=`를 사용해 값의 `list`를 열과 비교하면 `in`/`not in`과 비슷하게 동작합니다.

```ipython
In [297]: df.query('b == ["a", "b", "c"]')
Out[297]: 
    a  b  c  d
0   a  a  2  3
1   a  a  0  0
2   b  a  1  6
3   b  a  2  2
4   c  b  1  7
5   c  b  2  7
6   d  b  3  6
7   d  b  2  7
8   e  c  2  8
9   e  c  2  8
10  f  c  3  3
11  f  c  1  3

# pure Python
In [298]: df[df['b'].isin(["a", "b", "c"])]
Out[298]: 
    a  b  c  d
0   a  a  2  3
1   a  a  0  0
2   b  a  1  6
3   b  a  2  2
4   c  b  1  7
5   c  b  2  7
6   d  b  3  6
7   d  b  2  7
8   e  c  2  8
9   e  c  2  8
10  f  c  3  3
11  f  c  1  3

In [299]: df.query('c == [1, 2]')
Out[299]: 
    a  b  c  d
0   a  a  2  3
2   b  a  1  6
3   b  a  2  2
4   c  b  1  7
5   c  b  2  7
7   d  b  2  7
8   e  c  2  8
9   e  c  2  8
11  f  c  1  3

In [300]: df.query('c != [1, 2]')
Out[300]: 
    a  b  c  d
1   a  a  0  0
6   d  b  3  6
10  f  c  3  3

# using in/not in
In [301]: df.query('[1, 2] in c')
Out[301]: 
    a  b  c  d
0   a  a  2  3
2   b  a  1  6
3   b  a  2  2
4   c  b  1  7
5   c  b  2  7
7   d  b  2  7
8   e  c  2  8
9   e  c  2  8
11  f  c  1  3

In [302]: df.query('[1, 2] not in c')
Out[302]: 
    a  b  c  d
1   a  a  0  0
6   d  b  3  6
10  f  c  3  3

# pure Python
In [303]: df[df['c'].isin([1, 2])]
Out[303]: 
    a  b  c  d
0   a  a  2  3
2   b  a  1  6
3   b  a  2  2
4   c  b  1  7
5   c  b  2  7
7   d  b  2  7
8   e  c  2  8
9   e  c  2  8
11  f  c  1  3
```

### 불리언 연산자

단어 `not`이나 `~` 연산자로 불리언 표현식을 부정할 수 있습니다.

```ipython
In [304]: df = pd.DataFrame(np.random.rand(n, 3), columns=list('abc'))

In [305]: df['bools'] = np.random.rand(len(df)) > 0.5

In [306]: df.query('~bools')
Out[306]: 
          a         b         c  bools
4  0.580078  0.620439  0.434445  False
7  0.260776  0.290751  0.462080  False
9  0.165948  0.902260  0.825007  False

In [307]: df.query('not bools')
Out[307]: 
          a         b         c  bools
4  0.580078  0.620439  0.434445  False
7  0.260776  0.290751  0.462080  False
9  0.165948  0.902260  0.825007  False

In [308]: df.query('not bools') == df[~df['bools']]
Out[308]: 
      a     b     c  bools
4  True  True  True   True
7  True  True  True   True
9  True  True  True   True
```

물론 표현식은 얼마든지 복잡할 수 있습니다.

```ipython
# short query syntax
In [309]: shorter = df.query('a < b < c and (not bools) or bools > 2')

# equivalent in pure Python
In [310]: longer = df[(df['a'] < df['b'])
   .....:             & (df['b'] < df['c'])
   .....:             & (~df['bools'])
   .....:             | (df['bools'] > 2)]
   .....: 

In [311]: shorter
Out[311]: 
          a         b        c  bools
7  0.260776  0.290751  0.46208  False

In [312]: longer
Out[312]: 
          a         b        c  bools
7  0.260776  0.290751  0.46208  False

In [313]: shorter == longer
Out[313]: 
      a     b     c  bools
7  True  True  True   True
```

### [`query()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.query.html#pandas.DataFrame.query "(pandasref에서)")의 성능

`numexpr`을 사용하는 `DataFrame.query()`는 큰 프레임에서 Python보다 약간 빠릅니다.

![../../../../pandas/_images/query-perf.png.webp](../../../pandas/_images/query-perf.png.webp)

프레임의 행이 대략 100,000개를 넘을 때만 `DataFrame.query()`에서 `numexpr` 엔진을 사용하는 성능상 이점을 볼 수 있습니다.

이 그림은 `numpy.random.randn()`으로 생성한 부동소수점 값이 담긴 열 3개가 있는 `DataFrame`을 사용해 만들었습니다.

```ipython
In [314]: df = pd.DataFrame(np.random.randn(8, 4),
   .....:                   index=dates, columns=['A', 'B', 'C', 'D'])
   .....: 

In [315]: df2 = df.copy()
```

## 중복 데이터

DataFrame에서 중복된 행을 식별하고 제거하려면 `duplicated`와 `drop_duplicates` 두 메서드를 사용할 수 있습니다. 각 메서드는 중복된 행을 식별하는 데 사용할 열을 인수로 받습니다.

- `duplicated`는 길이가 행의 수와 같고 행이 중복되었는지를 나타내는 불리언 벡터를 반환합니다.
- `drop_duplicates`는 중복된 행을 제거합니다.

기본적으로 중복 집합에서 처음 나타난 행을 고유한 것으로 간주하지만, 각 메서드에는 유지할 대상을 지정하는 `keep` 매개변수가 있습니다.

- `keep='first'`(기본값): 처음 나타난 것을 제외하고 중복을 표시/삭제합니다.
- `keep='last'`: 마지막에 나타난 것을 제외하고 중복을 표시/삭제합니다.
- `keep=False`: 모든 중복을 표시/삭제합니다.

```ipython
In [316]: df2 = pd.DataFrame({'a': ['one', 'one', 'two', 'two', 'two', 'three', 'four'],
   .....:                     'b': ['x', 'y', 'x', 'y', 'x', 'x', 'x'],
   .....:                     'c': np.random.randn(7)})
   .....: 

In [317]: df2
Out[317]: 
       a  b         c
0    one  x -1.467157
1    one  y  0.113937
2    two  x -1.428572
3    two  y  0.337109
4    two  x  0.052469
5  three  x -2.294560
6   four  x  2.148507

In [318]: df2.duplicated('a')
Out[318]: 
0    False
1     True
2    False
3     True
4     True
5    False
6    False
dtype: bool

In [319]: df2.duplicated('a', keep='last')
Out[319]: 
0     True
1    False
2     True
3     True
4    False
5    False
6    False
dtype: bool

In [320]: df2.duplicated('a', keep=False)
Out[320]: 
0     True
1     True
2     True
3     True
4     True
5    False
6    False
dtype: bool

In [321]: df2.drop_duplicates('a')
Out[321]: 
       a  b         c
0    one  x -1.467157
2    two  x -1.428572
5  three  x -2.294560
6   four  x  2.148507

In [322]: df2.drop_duplicates('a', keep='last')
Out[322]: 
       a  b         c
1    one  y  0.113937
4    two  x  0.052469
5  three  x -2.294560
6   four  x  2.148507

In [323]: df2.drop_duplicates('a', keep=False)
Out[323]: 
       a  b         c
5  three  x -2.294560
6   four  x  2.148507
```

중복을 식별할 열의 리스트를 전달할 수도 있습니다.

```ipython
In [324]: df2.duplicated(['a', 'b'])
Out[324]: 
0    False
1    False
2    False
3    False
4     True
5    False
6    False
dtype: bool

In [325]: df2.drop_duplicates(['a', 'b'])
Out[325]: 
       a  b         c
0    one  x -1.467157
1    one  y  0.113937
2    two  x -1.428572
3    two  y  0.337109
5  three  x -2.294560
6   four  x  2.148507
```

인덱스 값으로 중복을 삭제하려면 `Index.duplicated`를 사용한 다음 슬라이싱을 수행하세요. `keep` 매개변수에 같은 옵션을 사용할 수 있습니다.

```ipython
In [326]: df3 = pd.DataFrame({'a': np.arange(6),
   .....:                     'b': np.random.randn(6)},
   .....:                    index=['a', 'a', 'b', 'c', 'b', 'a'])
   .....: 

In [327]: df3
Out[327]: 
   a         b
a  0 -0.293144
a  1 -1.596615
b  2  0.149716
c  3  0.173897
b  4 -0.049440
a  5  1.394590

In [328]: df3.index.duplicated()
Out[328]: array([False,  True, False, False,  True,  True])

In [329]: df3[~df3.index.duplicated()]
Out[329]: 
   a         b
a  0 -0.293144
b  2  0.149716
c  3  0.173897

In [330]: df3[~df3.index.duplicated(keep='last')]
Out[330]: 
   a         b
c  3  0.173897
b  4 -0.049440
a  5  1.394590

In [331]: df3[~df3.index.duplicated(keep=False)]
Out[331]: 
   a         b
c  3  0.173897
```

## 딕셔너리와 비슷한 [`get()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.get.html#pandas.DataFrame.get "(pandasref에서)") 메서드

Series와 DataFrame에는 각각 기본값을 반환할 수 있는 `get` 메서드가 있습니다.

```ipython
In [332]: s = pd.Series([1, 2, 3], index=['a', 'b', 'c'])

In [333]: s.get('a')  # equivalent to s['a']
Out[333]: np.int64(1)

In [334]: s.get('x', default=-1)
Out[334]: -1
```

## 인덱스/열 레이블로 값 조회하기

때로는 행 레이블과 열 레이블의 시퀀스가 주어졌을 때 값의 집합을 추출하고 싶을 수 있습니다. 이는 `pandas.factorize`와 NumPy 인덱싱으로 할 수 있습니다.

이종 열 타입의 경우 불필요한 NumPy 변환을 피하기 위해 열의 일부를 선택합니다.

```python
def pd_lookup_het(df, row_labels, col_labels):
   rows = df.index.get_indexer(row_labels)
   cols = df.columns.get_indexer(col_labels)
   sub = df.take(np.unique(cols), axis=1)
   sub = sub.take(np.unique(rows), axis=0)
   rows = sub.index.get_indexer(row_labels)
   values = sub.melt()["value"]
   cols = sub.columns.get_indexer(col_labels)
   flat_index = rows + cols * len(sub)
   result = values[flat_index]
   return result
```

동종 열 타입의 경우 열의 일부를 선택하는 것을 건너뛰고 바로 NumPy로 가는 것이 가장 빠릅니다.

```python
def pd_lookup_hom(df, row_labels, col_labels):
    rows = df.index.get_indexer(row_labels)
    df = df.loc[:, sorted(set(col_labels))]
    cols = df.columns.get_indexer(col_labels)
    result = df.to_numpy()[rows, cols]
    return result
```

이전에는 전용 `DataFrame.lookup` 메서드로 이를 할 수 있었지만, 이 메서드는 버전 1.2.0에서 사용 중단되고 버전 2.0.0에서 제거되었습니다.

## Index 객체

pandas [`Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html#pandas.Index "(pandasref에서)") 클래스와 그 서브클래스는 *순서 있는 다중 집합*을 구현하는 것으로 볼 수 있습니다. 중복이 허용됩니다.

[`Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html#pandas.Index "(pandasref에서)")는 조회, 데이터 정렬, 재인덱싱에 필요한 기반도 제공합니다. [`Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html#pandas.Index "(pandasref에서)")를 직접 만드는 가장 쉬운 방법은 `list`나 다른 시퀀스를 [`Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html#pandas.Index "(pandasref에서)")에 전달하는 것입니다.

```ipython
In [335]: index = pd.Index(['e', 'd', 'a', 'b'])

In [336]: index
Out[336]: Index(['e', 'd', 'a', 'b'], dtype='str')

In [337]: 'd' in index
Out[337]: True
```

또는 숫자를 사용합니다.

```ipython
In [338]: index = pd.Index([1, 5, 12])

In [339]: index
Out[339]: Index([1, 5, 12], dtype='int64')

In [340]: 5 in index
Out[340]: True
```

dtype을 지정하지 않으면 `Index`는 데이터에서 dtype을 추론하려고 합니다. [`Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html#pandas.Index "(pandasref에서)")를 인스턴스화할 때 명시적 dtype을 지정할 수도 있습니다.

```ipython
In [341]: index = pd.Index(['e', 'd', 'a', 'b'], dtype="string")

In [342]: index
Out[342]: Index(['e', 'd', 'a', 'b'], dtype='string')

In [343]: index = pd.Index([1, 5, 12], dtype="int8")

In [344]: index
Out[344]: Index([1, 5, 12], dtype='int8')

In [345]: index = pd.Index([1, 5, 12], dtype="float32")

In [346]: index
Out[346]: Index([1.0, 5.0, 12.0], dtype='float32')
```

인덱스에 저장할 `name`을 전달할 수도 있습니다.

```ipython
In [347]: index = pd.Index(['e', 'd', 'a', 'b'], name='something')

In [348]: index.name
Out[348]: 'something'
```

이름을 설정하면 콘솔 표시에 나타납니다.

```ipython
In [349]: index = pd.Index(list(range(5)), name='rows')

In [350]: columns = pd.Index(['A', 'B', 'C'], name='cols')

In [351]: df = pd.DataFrame(np.random.randn(5, 3), index=index, columns=columns)

In [352]: df
Out[352]: 
cols         A         B         C
rows                              
0     0.698035  0.631397  0.816412
1     0.709404 -1.193616 -0.263520
2    -0.878602  0.035458 -0.285808
3    -0.957431  2.243279 -1.124957
4    -1.994374  0.050270  0.512794

In [353]: df['A']
Out[353]: 
rows
0    0.698035
1    0.709404
2   -0.878602
3   -0.957431
4   -1.994374
Name: A, dtype: float64
```

### 메타데이터 설정하기

인덱스는 “대체로 불변”이지만 `name` 어트리뷰트를 설정하고 변경할 수 있습니다. `rename`, `set_names`를 사용해 이 어트리뷰트를 직접 설정할 수 있으며, 이들은 기본적으로 사본을 반환합니다.

MultiIndex의 사용법은 [고급 인덱싱](advanced.md#advanced)을 참고하세요.

```ipython
In [354]: ind = pd.Index([1, 2, 3])

In [355]: ind.rename("apple")
Out[355]: Index([1, 2, 3], dtype='int64', name='apple')

In [356]: ind
Out[356]: Index([1, 2, 3], dtype='int64')

In [357]: ind = ind.set_names(["apple"])

In [358]: ind.name = "bob"

In [359]: ind
Out[359]: Index([1, 2, 3], dtype='int64', name='bob')
```

`set_names`, `set_levels`, `set_codes`는 선택적 `level` 인수도 받습니다

```ipython
In [360]: index = pd.MultiIndex.from_product([range(3), ['one', 'two']], names=['first', 'second'])

In [361]: index
Out[361]: 
MultiIndex([(0, 'one'),
            (0, 'two'),
            (1, 'one'),
            (1, 'two'),
            (2, 'one'),
            (2, 'two')],
           names=['first', 'second'])

In [362]: index.levels[1]
Out[362]: Index(['one', 'two'], dtype='str', name='second')

In [363]: index.set_levels(["a", "b"], level=1)
Out[363]: 
MultiIndex([(0, 'a'),
            (0, 'b'),
            (1, 'a'),
            (1, 'b'),
            (2, 'a'),
            (2, 'b')],
           names=['first', 'second'])
```

### Index 객체의 집합 연산

두 가지 주요 연산은 `union`과 `intersection`입니다. 차집합은 `.difference()` 메서드로 제공됩니다.

```ipython
In [364]: a = pd.Index(['c', 'b', 'a'])

In [365]: b = pd.Index(['c', 'e', 'd'])

In [366]: a.difference(b)
Out[366]: Index(['a', 'b'], dtype='str')
```

`symmetric_difference` 연산도 사용할 수 있으며, `idx1`이나 `idx2` 중 하나에 나타나지만 둘 다에는 나타나지 않는 요소를 반환합니다. 이는 중복을 삭제한 `idx1.difference(idx2).union(idx2.difference(idx1))`로 만든 Index와 같습니다.

```ipython
In [367]: idx1 = pd.Index([1, 2, 3, 4])

In [368]: idx2 = pd.Index([2, 3, 4, 5])

In [369]: idx1.symmetric_difference(idx2)
Out[369]: Index([1, 5], dtype='int64')
```

참고

집합 연산의 결과 인덱스는 오름차순으로 정렬됩니다.

dtype이 다른 인덱스 사이에 [`Index.union()`](https://pandas.pydata.org/docs/reference/api/pandas.Index.union.html#pandas.Index.union "(pandasref에서)")을 수행할 때는 인덱스를 공통 dtype으로 변환해야 합니다. 항상은 아니지만 보통 object dtype입니다. 예외는 정수 데이터와 부동소수점 데이터의 합집합을 구할 때입니다. 이 경우 정수 값은 부동소수점으로 변환됩니다

```ipython
In [370]: idx1 = pd.Index([0, 1, 2])

In [371]: idx2 = pd.Index([0.5, 1.5])

In [372]: idx1.union(idx2)
Out[372]: Index([0.0, 0.5, 1.0, 1.5, 2.0], dtype='float64')
```

### 결측값

중요

`Index`에 결측값(`NaN`)을 담을 수 있지만, 예상치 못한 결과를 원하지 않는다면 피해야 합니다. 예를 들어 일부 연산은 결측값을 암시적으로 제외합니다.

`Index.fillna`는 결측값을 지정한 스칼라 값으로 채웁니다.

```ipython
In [373]: idx1 = pd.Index([1, np.nan, 3, 4])

In [374]: idx1
Out[374]: Index([1.0, nan, 3.0, 4.0], dtype='float64')

In [375]: idx1.fillna(2)
Out[375]: Index([1.0, 2.0, 3.0, 4.0], dtype='float64')

In [376]: idx2 = pd.DatetimeIndex([pd.Timestamp('2011-01-01'),
   .....:                          pd.NaT,
   .....:                          pd.Timestamp('2011-01-03')])
   .....: 

In [377]: idx2
Out[377]: 
DatetimeIndex(['2011-01-01', 'NaT', '2011-01-03'], dtype='datetime64[us]',
              freq=None)

In [378]: idx2.fillna(pd.Timestamp('2011-01-02'))
Out[378]: 
DatetimeIndex(['2011-01-01', '2011-01-02', '2011-01-03'],
              dtype='datetime64[us]', freq=None)
```

## 인덱스 설정/재설정

때로는 데이터셋을 DataFrame으로 불러오거나 만든 뒤에 인덱스를 추가하고 싶을 때가 있습니다. 몇 가지 방법이 있습니다.

### 인덱스 설정하기

DataFrame에는 (일반 `Index`의 경우) 열 이름이나 (`MultiIndex`의 경우) 열 이름의 리스트를 받는 [`set_index()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.set_index.html#pandas.DataFrame.set_index "(pandasref에서)") 메서드가 있습니다. 다시 인덱싱된 새 DataFrame을 만들려면 다음과 같이 합니다.

```ipython
In [379]: data = pd.DataFrame({'a': ['bar', 'bar', 'foo', 'foo'],
   .....:                      'b': ['one', 'two', 'one', 'two'],
   .....:                      'c': ['z', 'y', 'x', 'w'],
   .....:                      'd': [1., 2., 3, 4]})
   .....: 

In [380]: data
Out[380]: 
     a    b  c    d
0  bar  one  z  1.0
1  bar  two  y  2.0
2  foo  one  x  3.0
3  foo  two  w  4.0

In [381]: indexed1 = data.set_index('c')

In [382]: indexed1
Out[382]: 
     a    b    d
c               
z  bar  one  1.0
y  bar  two  2.0
x  foo  one  3.0
w  foo  two  4.0

In [383]: indexed2 = data.set_index(['a', 'b'])

In [384]: indexed2
Out[384]: 
         c    d
a   b          
bar one  z  1.0
    two  y  2.0
foo one  x  3.0
    two  w  4.0
```

`append` 키워드 옵션을 사용하면 기존 인덱스를 유지하고 주어진 열을 MultiIndex에 덧붙일 수 있습니다.

```ipython
In [385]: frame = data.set_index('c', drop=False)

In [386]: frame = frame.set_index(['a', 'b'], append=True)

In [387]: frame
Out[387]: 
           c    d
c a   b          
z bar one  z  1.0
y bar two  y  2.0
x foo one  x  3.0
w foo two  w  4.0
```

`set_index`의 다른 옵션을 사용하면 인덱스 열을 삭제하지 않을 수 있습니다.

```ipython
In [388]: data.set_index('c', drop=False)
Out[388]: 
     a    b  c    d
c                  
z  bar  one  z  1.0
y  bar  two  y  2.0
x  foo  one  x  3.0
w  foo  two  w  4.0
```

### 인덱스 재설정하기

편의를 위해 DataFrame에는 인덱스 값을 DataFrame의 열로 옮기고 간단한 정수 인덱스를 설정하는 [`reset_index()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.reset_index.html#pandas.DataFrame.reset_index "(pandasref에서)")라는 새 함수가 있습니다. 이는 [`set_index()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.set_index.html#pandas.DataFrame.set_index "(pandasref에서)")의 역연산입니다.

```ipython
In [389]: data
Out[389]: 
     a    b  c    d
0  bar  one  z  1.0
1  bar  two  y  2.0
2  foo  one  x  3.0
3  foo  two  w  4.0

In [390]: data.reset_index()
Out[390]: 
   index    a    b  c    d
0      0  bar  one  z  1.0
1      1  bar  two  y  2.0
2      2  foo  one  x  3.0
3      3  foo  two  w  4.0
```

출력은 SQL 테이블이나 레코드 배열과 더 비슷합니다. 인덱스에서 파생된 열의 이름은 `names` 어트리뷰트에 저장된 것입니다.

`level` 키워드를 사용하면 인덱스의 일부만 제거할 수 있습니다.

```ipython
In [391]: frame
Out[391]: 
           c    d
c a   b          
z bar one  z  1.0
y bar two  y  2.0
x foo one  x  3.0
w foo two  w  4.0

In [392]: frame.reset_index(level=1)
Out[392]: 
         a  c    d
c b               
z one  bar  z  1.0
y two  bar  y  2.0
x one  foo  x  3.0
w two  foo  w  4.0
```

`reset_index`는 선택적 매개변수 `drop`을 받으며, 이 값이 참이면 인덱스 값을 DataFrame의 열에 넣지 않고 그냥 인덱스를 버립니다.

### 임시 인덱스 추가하기

`index` 어트리뷰트에 사용자 지정 인덱스를 할당할 수 있습니다.

```ipython
In [393]: df_idx = pd.DataFrame(range(4))

In [394]: df_idx.index = pd.Index([10, 20, 30, 40], name="a")

In [395]: df_idx
Out[395]: 
    0
a    
10  0
20  1
30  2
40  3
```

### 체인 인덱싱을 사용하면 할당이 실패하는 이유는 무엇인가요?

[Copy-on-Write](migration.md#copy-on-write)는 pandas 3.0의 새로운 기본값입니다. 이는 체인 인덱싱이 절대 동작하지 않는다는 뜻입니다. 자세한 맥락은 [이 섹션](migration.md#copy-on-write-chained-assignment)을 참고하세요.

## Series 할당과 인덱스 정렬

Series를 DataFrame 열에 할당하면 pandas는 인덱스 레이블에 기반해 자동 정렬을 수행합니다. 이는 위치 기반 할당을 예상할 수 있는 신규 사용자에게 놀라울 수 있는 근본적인 동작입니다.

### 핵심 사항:

- Series 값은 인덱스 레이블로 DataFrame 행과 맞춰집니다
- Series의 위치/순서는 중요하지 않습니다
- 없는 인덱스 레이블은 NaN 값이 됩니다
- 이 동작은 df[col] = series와 df.loc[:, col] = series에서 일관됩니다

이는 할당 전에 Series를 DataFrame 인덱스로 재인덱싱하는 것으로 생각할 수 있습니다(예: `df[col] = series.reindex(df.index)`).

예: .. ipython:: python

> import pandas as pd
>
> # Create a DataFrame
> df = pd.DataFrame({‘values’: [1, 2, 3]}, index=[‘x’, ‘y’, ‘z’])
>
> # Series with matching indices (different order) s1 = pd.Series([10, 20, 30], index=[‘z’, ‘x’, ‘y’]) df[‘aligned’] = s1 # Aligns by index, not position print(df)
>
> # Series with partial index match s2 = pd.Series([100, 200], index=[‘x’, ‘z’]) df[‘partial’] = s2 # Missing ‘y’ gets NaN print(df)
>
> # Series with non-matching indices s3 = pd.Series([1000, 2000], index=[‘a’, ‘b’]) df[‘nomatch’] = s3 # All values become NaN print(df)
>
> #Avoiding Confusion:
> #If you want positional assignment instead of index alignment:
> # reset the Series index to match DataFrame index
> df[‘s1_values’] = s1.reindex(df.index)

## 열 할당과 제자리 설정의 비교

인덱스 정렬은 `df[col] = value`와 `df.loc[:, col] = value`에서 일관되지만(앞 섹션 참고), 두 형태는 열의 기존 dtype을 다루는 방식이 다릅니다.

- `df[col] = value`는 열을 **대체합니다**. 새 열의 dtype은 이전 열의 dtype과 관계없이 `value`에서 추론됩니다.
- `df.loc[:, col] = value`(및 `df.iloc[:, i] = value`)는 기존 열에 **값을 제자리에서 설정합니다**. 원래 dtype이 보존되며, `value`가 그 dtype과 호환되지 않으면 할당에서 `TypeError`가 발생합니다.

이는 `category`, `Int64`, `boolean`, `string` 같은 `ExtensionDtype` 열에서 가장 잘 드러나며, 여기서 대체 형태는 확장 dtype을 조용히 버립니다.

```ipython
In [396]: df = pd.DataFrame({"a": pd.Categorical(["x", "y"], categories=["x", "y", "z"])})

In [397]: df["a"] = "z"          # replaces the column

In [398]: df.dtypes
Out[398]: 
a    str
dtype: object

In [399]: df = pd.DataFrame({"a": pd.Categorical(["x", "y"], categories=["x", "y", "z"])})

In [400]: df.loc[:, "a"] = "z"   # sets values in place

In [401]: df.dtypes
Out[401]: 
a    category
dtype: object
```

널 허용 숫자 dtype과 불리언 dtype에도 같은 구별이 적용됩니다.

```ipython
In [402]: df = pd.DataFrame({"a": pd.array([1, 2], dtype="Int64")})

In [403]: df["a"] = 5

In [404]: df.dtypes
Out[404]: 
a    int64
dtype: object

In [405]: df = pd.DataFrame({"a": pd.array([1, 2], dtype="Int64")})

In [406]: df.loc[:, "a"] = 5

In [407]: df.dtypes
Out[407]: 
a    Int64
dtype: object
```

dtype을 유지하면서 기존 열의 모든 값을 갱신하려면 `df.loc[:, col] = value`(또는 `.iloc`)를 사용하세요.
