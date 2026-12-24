<!-- 원문: https://pandas.pydata.org/docs/user_guide/advanced.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# MultiIndex / 고급 인덱싱

이 섹션에서는 [MultiIndex로 인덱싱하기](#advanced-hierarchical)와 [다른 고급 인덱싱 기능](#advanced-index-types)을 다룹니다.

일반적인 인덱싱 문서는 [데이터 인덱싱과 선택](indexing.md#indexing)을 참고하세요.

몇 가지 고급 전략은 [쿡북](cookbook.md#cookbook-selection)을 참고하세요.

## 계층적 인덱싱(MultiIndex)

계층적/다중 레벨 인덱싱은 특히 고차원 데이터를 다룰 때 상당히 정교한 데이터 분석과 조작의 문을 열어 주므로 매우 흥미롭습니다. 본질적으로 이를 통해 `Series`(1차원)와 `DataFrame`(2차원) 같은 저차원 자료 구조에 임의의 차원 수를 가진 데이터를 저장하고 조작할 수 있습니다.

이 섹션에서는 “계층적” 인덱싱이 정확히 무엇을 뜻하는지, 그리고 위와 앞 섹션에서 설명한 모든 pandas 인덱싱 기능과 어떻게 통합되는지 보여 줍니다. 나중에 [그룹화](groupby.md#groupby)와 [데이터 피벗 및 재구성](reshaping.md#reshaping)을 다룰 때, 분석을 위해 데이터를 구조화하는 데 이것이 어떻게 도움이 되는지 보여 주는 간단하지 않은 응용을 소개합니다.

몇 가지 고급 전략은 [쿡북](cookbook.md#cookbook-multi-index)을 참고하세요.

### MultiIndex(계층적 인덱스) 객체 만들기

[`MultiIndex`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.html#pandas.MultiIndex "(pandasref에서)") 객체는 보통 pandas 객체의 축 레이블을 저장하는 표준 [`Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html#pandas.Index "(pandasref에서)") 객체의 계층적 대응물입니다. `MultiIndex`는 각 튜플이 고유한 튜플의 배열로 생각할 수 있습니다. `MultiIndex`는 배열의 리스트에서([`MultiIndex.from_arrays()`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.from_arrays.html#pandas.MultiIndex.from_arrays "(pandasref에서)") 사용), 튜플의 배열에서([`MultiIndex.from_tuples()`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.from_tuples.html#pandas.MultiIndex.from_tuples "(pandasref에서)") 사용), 이터러블의 교차 집합에서([`MultiIndex.from_product()`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.from_product.html#pandas.MultiIndex.from_product "(pandasref에서)") 사용), 또는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에서([`MultiIndex.from_frame()`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.from_frame.html#pandas.MultiIndex.from_frame "(pandasref에서)") 사용) 만들 수 있습니다. `Index` 생성자는 튜플의 리스트를 전달받으면 `MultiIndex`를 반환하려고 합니다. 다음 예제들은 MultiIndex를 초기화하는 여러 방법을 보여 줍니다.

```ipython
In [1]: arrays = [
   ...:     ["bar", "bar", "baz", "baz", "foo", "foo", "qux", "qux"],
   ...:     ["one", "two", "one", "two", "one", "two", "one", "two"],
   ...: ]
   ...: 

In [2]: tuples = list(zip(*arrays))

In [3]: tuples
Out[3]: 
[('bar', 'one'),
 ('bar', 'two'),
 ('baz', 'one'),
 ('baz', 'two'),
 ('foo', 'one'),
 ('foo', 'two'),
 ('qux', 'one'),
 ('qux', 'two')]

In [4]: index = pd.MultiIndex.from_tuples(tuples, names=["first", "second"])

In [5]: index
Out[5]: 
MultiIndex([('bar', 'one'),
            ('bar', 'two'),
            ('baz', 'one'),
            ('baz', 'two'),
            ('foo', 'one'),
            ('foo', 'two'),
            ('qux', 'one'),
            ('qux', 'two')],
           names=['first', 'second'])

In [6]: s = pd.Series(np.random.randn(8), index=index)

In [7]: s
Out[7]: 
first  second
bar    one       0.469112
       two      -0.282863
baz    one      -1.509059
       two      -1.135632
foo    one       1.212112
       two      -0.173215
qux    one       0.119209
       two      -1.044236
dtype: float64
```

두 이터러블의 요소로 만들 수 있는 모든 쌍을 원한다면 [`MultiIndex.from_product()`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.from_product.html#pandas.MultiIndex.from_product "(pandasref에서)") 메서드를 사용하는 것이 더 쉬울 수 있습니다.

```ipython
In [8]: iterables = [["bar", "baz", "foo", "qux"], ["one", "two"]]

In [9]: pd.MultiIndex.from_product(iterables, names=["first", "second"])
Out[9]: 
MultiIndex([('bar', 'one'),
            ('bar', 'two'),
            ('baz', 'one'),
            ('baz', 'two'),
            ('foo', 'one'),
            ('foo', 'two'),
            ('qux', 'one'),
            ('qux', 'two')],
           names=['first', 'second'])
```

[`MultiIndex.from_frame()`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.from_frame.html#pandas.MultiIndex.from_frame "(pandasref에서)") 메서드를 사용해 `DataFrame`에서 직접 `MultiIndex`를 구성할 수도 있습니다. 이는 [`MultiIndex.to_frame()`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.to_frame.html#pandas.MultiIndex.to_frame "(pandasref에서)")을 보완하는 메서드입니다.

```ipython
In [10]: df = pd.DataFrame(
   ....:     [["bar", "one"], ["bar", "two"], ["foo", "one"], ["foo", "two"]],
   ....:     columns=["first", "second"],
   ....: )
   ....: 

In [11]: pd.MultiIndex.from_frame(df)
Out[11]: 
MultiIndex([('bar', 'one'),
            ('bar', 'two'),
            ('foo', 'one'),
            ('foo', 'two')],
           names=['first', 'second'])
```

편의를 위해 배열의 리스트를 `Series`나 `DataFrame`에 직접 전달해 `MultiIndex`를 자동으로 구성할 수 있습니다.

```ipython
In [12]: arrays = [
   ....:     np.array(["bar", "bar", "baz", "baz", "foo", "foo", "qux", "qux"]),
   ....:     np.array(["one", "two", "one", "two", "one", "two", "one", "two"]),
   ....: ]
   ....: 

In [13]: s = pd.Series(np.random.randn(8), index=arrays)

In [14]: s
Out[14]: 
bar  one   -0.861849
     two   -2.104569
baz  one   -0.494929
     two    1.071804
foo  one    0.721555
     two   -0.706771
qux  one   -1.039575
     two    0.271860
dtype: float64

In [15]: df = pd.DataFrame(np.random.randn(8, 4), index=arrays)

In [16]: df
Out[16]: 
                0         1         2         3
bar one -0.424972  0.567020  0.276232 -1.087401
    two -0.673690  0.113648 -1.478427  0.524988
baz one  0.404705  0.577046 -1.715002 -1.039268
    two -0.370647 -1.157892 -1.344312  0.844885
foo one  1.075770 -0.109050  1.643563 -1.469388
    two  0.357021 -0.674600 -1.776904 -0.968914
qux one -1.294524  0.413738  0.276662 -0.472035
    two -0.013960 -0.362543 -0.006154 -0.923061
```

모든 `MultiIndex` 생성자는 레벨 자체의 문자열 이름을 저장하는 `names` 인수를 받습니다. 이름을 제공하지 않으면 `None`이 할당됩니다.

```ipython
In [17]: df.index.names
Out[17]: FrozenList([None, None])
```

이 인덱스는 pandas 객체의 어느 축이든 뒷받침할 수 있으며, 인덱스의 **레벨** 수는 사용자가 정합니다.

```ipython
In [18]: df = pd.DataFrame(np.random.randn(3, 8), index=["A", "B", "C"], columns=index)

In [19]: df
Out[19]: 
first        bar                 baz  ...                 qux          
second       one       two       one  ...       two       one       two
A       0.895717  0.805244 -1.206412  ...  1.340309 -1.170299 -0.226169
B       0.410835  0.813850  0.132003  ... -1.187678  1.130127 -1.436737
C      -1.413681  1.607920  1.024180  ... -2.211372  0.974466 -2.006747

[3 rows x 8 columns]

In [20]: pd.DataFrame(np.random.randn(6, 6), index=index[:6], columns=index[:6])
Out[20]: 
first              bar                 baz                 foo          
second             one       two       one       two       one       two
first second                                                            
bar   one    -0.410001 -0.078638  0.545952 -1.219217 -1.226825  0.769804
      two    -1.281247 -0.727707 -0.121306 -0.097883  0.695775  0.341734
baz   one     0.959726 -1.110336 -0.619976  0.149748 -0.732339  0.687738
      two     0.176444  0.403310 -0.154951  0.301624 -2.179861 -1.369849
foo   one    -0.954208  1.462696 -1.743161 -0.826591 -0.345352  1.314232
      two     0.690579  0.995761  2.396780  0.014871  3.357427 -0.317441
```

콘솔 출력을 조금 더 보기 편하게 만들기 위해 인덱스의 상위 레벨을 “희소화”했습니다. 인덱스가 표시되는 방식은 `pandas.set_option()`의 `multi_sparse` 옵션으로 제어할 수 있다는 점에 유의하세요.

```ipython
In [21]: with pd.option_context("display.multi_sparse", False):
   ....:     df
   ....:
```

축에서 튜플을 원자적 레이블로 사용하는 것을 막는 것은 아무것도 없다는 점을 기억해 두면 좋습니다.

```ipython
In [22]: pd.Series(np.random.randn(8), index=tuples)
Out[22]: 
(bar, one)   -1.236269
(bar, two)    0.896171
(baz, one)   -0.487602
(baz, two)   -0.082240
(foo, one)   -2.182937
(foo, two)    0.380396
(qux, one)    0.084844
(qux, two)    0.432390
dtype: float64
```

`MultiIndex`가 중요한 이유는 아래와 문서의 이후 부분에서 설명할 그룹화, 선택, 재구성 연산을 할 수 있게 해 주기 때문입니다. 이후 섹션에서 보게 되듯이 `MultiIndex`를 직접 명시적으로 만들지 않고도 계층적으로 인덱싱된 데이터를 다루게 될 수 있습니다. 그러나 파일에서 데이터를 불러올 때는 데이터셋을 준비하면서 자체 `MultiIndex`를 생성하고 싶을 수 있습니다.

### 레벨 레이블 재구성하기

[`get_level_values()`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.get_level_values.html#pandas.MultiIndex.get_level_values "(pandasref에서)") 메서드는 특정 레벨에서 각 위치의 레이블로 이루어진 벡터를 반환합니다.

```ipython
In [23]: index.get_level_values(0)
Out[23]: 
Index(['bar', 'bar', 'baz', 'baz', 'foo', 'foo', 'qux', 'qux'], dtype='str',
      name='first')

In [24]: index.get_level_values("second")
Out[24]: 
Index(['one', 'two', 'one', 'two', 'one', 'two', 'one', 'two'], dtype='str',
      name='second')
```

### MultiIndex가 있는 축의 기본 인덱싱

계층적 인덱싱의 중요한 특징 중 하나는 데이터의 하위 그룹을 식별하는 “부분” 레이블로 데이터를 선택할 수 있다는 것입니다. **부분** 선택은 일반 DataFrame에서 열을 선택하는 것과 완전히 유사한 방식으로 결과에서 계층적 인덱스의 레벨을 “삭제”합니다.

```ipython
In [25]: df["bar"]
Out[25]: 
second       one       two
A       0.895717  0.805244
B       0.410835  0.813850
C      -1.413681  1.607920

In [26]: df["bar", "one"]
Out[26]: 
A    0.895717
B    0.410835
C   -1.413681
Name: (bar, one), dtype: float64

In [27]: df["bar"]["one"]
Out[27]: 
A    0.895717
B    0.410835
C   -1.413681
Name: one, dtype: float64

In [28]: s["qux"]
Out[28]: 
one   -1.039575
two    0.271860
dtype: float64
```

`Series`의 경우 `[]`는 인덱스에서 선택하므로 위의 `s["qux"]`는 행 레이블에 대한 부분 선택을 수행합니다. 그러나 `DataFrame`의 경우 `[]`는 *열*을 선택합니다. 위의 `df["bar"]`가 동작하는 것은 이 `df`의 열에 `MultiIndex`가 있기 때문입니다. `MultiIndex`가 행에 있다면 `[]`로 부분 레이블을 선택할 때 `KeyError`가 발생합니다. 행에 대한 부분 선택에는 `.loc`을 사용하세요.

```ipython
In [29]: df.T["bar"]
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
KeyError: 'bar'

The above exception was the direct cause of the following exception:

KeyError                                  Traceback (most recent call last)
Cell In[29], line 1
----> 1 df.T["bar"]

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/frame.py:4330, in DataFrame.__getitem__(self, key)
   4326 
   4327         if is_single_key:
   4328             if self.columns.nlevels > 1:
   4329                 return self._getitem_multilevel(key)
-> 4330             indexer = self.columns.get_loc(key)
   4331             if is_integer(indexer):
   4332                 indexer = [indexer]  # type: ignore[assignment]
   4333         else:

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

KeyError: 'bar'
```

```ipython
In [30]: df.T.loc["bar"]
Out[30]: 
               A         B         C
second                              
one     0.895717  0.410835 -1.413681
two     0.805244  0.813850  1.607920
```

더 깊은 레벨에서 선택하는 방법은 [계층적 인덱스의 횡단면](#advanced-xs)을 참고하세요.

참고

열의 `MultiIndex`에 있는 빈 문자열은 `[]`로 선택할 때 결측 레벨 값으로 취급됩니다. 예를 들어 열이 `pd.MultiIndex.from_tuples([("a", ""), ("b", "c")])`일 때 `df["a"]`를 선택하면 빈 레벨이 삭제되고, 레이블이 `""`인 단일 열이 있는 `DataFrame`이 아니라 `Series`가 반환됩니다.

### 정의된 레벨

[`MultiIndex`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.html#pandas.MultiIndex "(pandasref에서)")는 실제로 사용되지 않더라도 인덱스의 정의된 레벨을 모두 유지합니다. 인덱스를 슬라이싱할 때 이를 알아차릴 수 있습니다. 예를 들면 다음과 같습니다.

```ipython
In [31]: df.columns.levels  # original MultiIndex
Out[31]: FrozenList([['bar', 'baz', 'foo', 'qux'], ['one', 'two']])

In [32]: df[["foo","qux"]].columns.levels  # sliced
Out[32]: FrozenList([['bar', 'baz', 'foo', 'qux'], ['one', 'two']])
```

이는 슬라이싱의 성능을 높이기 위해 레벨을 다시 계산하지 않으려는 것입니다. 사용된 레벨만 보려면 [`get_level_values()`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.get_level_values.html#pandas.MultiIndex.get_level_values "(pandasref에서)") 메서드를 사용할 수 있습니다.

```ipython
In [33]: df[["foo", "qux"]].columns.to_numpy()
Out[33]: 
array([('foo', 'one'), ('foo', 'two'), ('qux', 'one'), ('qux', 'two')],
      dtype=object)

# for a specific level
In [34]: df[["foo", "qux"]].columns.get_level_values(0)
Out[34]: Index(['foo', 'foo', 'qux', 'qux'], dtype='str', name='first')
```

사용된 레벨만으로 `MultiIndex`를 재구성하려면 [`remove_unused_levels()`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.remove_unused_levels.html#pandas.MultiIndex.remove_unused_levels "(pandasref에서)") 메서드를 사용할 수 있습니다.

```ipython
In [35]: new_mi = df[["foo", "qux"]].columns.remove_unused_levels()

In [36]: new_mi.levels
Out[36]: FrozenList([['foo', 'qux'], ['one', 'two']])
```

### 데이터 정렬과 `reindex` 사용하기

축에 `MultiIndex`가 있는, 서로 다르게 인덱싱된 객체 사이의 연산은 예상대로 동작합니다. 데이터 정렬은 튜플로 이루어진 Index와 똑같이 동작합니다.

```ipython
In [37]: s + s[:-2]
Out[37]: 
bar  one   -1.723698
     two   -4.209138
baz  one   -0.989859
     two    2.143608
foo  one    1.443110
     two   -1.413542
qux  one         NaN
     two         NaN
dtype: float64

In [38]: s + s[::2]
Out[38]: 
bar  one   -1.723698
     two         NaN
baz  one   -0.989859
     two         NaN
foo  one    1.443110
     two         NaN
qux  one   -2.079150
     two         NaN
dtype: float64
```

`Series`/`DataFrames`의 [`reindex()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.reindex.html#pandas.DataFrame.reindex "(pandasref에서)") 메서드는 다른 `MultiIndex`나 튜플의 리스트 또는 배열로도 호출할 수 있습니다.

```ipython
In [39]: s.reindex(index[:3])
Out[39]: 
first  second
bar    one      -0.861849
       two      -2.104569
baz    one      -0.494929
dtype: float64

In [40]: s.reindex([("foo", "two"), ("bar", "one"), ("qux", "one"), ("baz", "one")])
Out[40]: 
foo  two   -0.706771
bar  one   -0.861849
qux  one   -1.039575
baz  one   -0.494929
dtype: float64
```

## 계층적 인덱스를 사용한 고급 인덱싱

`MultiIndex`를 `.loc`을 사용한 고급 인덱싱에 구문적으로 통합하는 것은 조금 까다롭지만, 그렇게 하기 위해 모든 노력을 기울였습니다. 일반적으로 MultiIndex 키는 튜플 형태입니다. 예를 들어 다음은 예상대로 동작합니다.

```ipython
In [41]: df = df.T

In [42]: df
Out[42]: 
                     A         B         C
first second                              
bar   one     0.895717  0.410835 -1.413681
      two     0.805244  0.813850  1.607920
baz   one    -1.206412  0.132003  1.024180
      two     2.565646 -0.827317  0.569605
foo   one     1.431256 -0.076467  0.875906
      two     1.340309 -1.187678 -2.211372
qux   one    -1.170299  1.130127  0.974466
      two    -0.226169 -1.436737 -2.006747

In [43]: df.loc[("bar", "two")]
Out[43]: 
A    0.805244
B    0.813850
C    1.607920
Name: (bar, two), dtype: float64
```

이 예제에서 `df.loc['bar', 'two']`도 동작하지만, 이 축약 표기법은 일반적으로 모호함을 일으킬 수 있다는 점에 유의하세요.

`.loc`으로 특정 열도 인덱싱하려면 다음과 같이 튜플을 사용해야 합니다.

```ipython
In [44]: df.loc[("bar", "two"), "A"]
Out[44]: np.float64(0.8052440253863785)
```

튜플의 앞쪽 요소만 전달하면 `MultiIndex`의 모든 레벨을 지정하지 않아도 됩니다. 예를 들어 다음과 같이 “부분” 인덱싱을 사용해 첫 번째 레벨이 `bar`인 모든 요소를 얻을 수 있습니다.

```ipython
In [45]: df.loc["bar"]
Out[45]: 
               A         B         C
second                              
one     0.895717  0.410835 -1.413681
two     0.805244  0.813850  1.607920
```

이는 약간 더 장황한 표기법 `df.loc[('bar',),]`(이 예제에서는 `df.loc['bar',]`와 같음)의 단축 표기입니다.

“부분” 슬라이싱도 꽤 잘 동작합니다.

```ipython
In [46]: df.loc["baz":"foo"]
Out[46]: 
                     A         B         C
first second                              
baz   one    -1.206412  0.132003  1.024180
      two     2.565646 -0.827317  0.569605
foo   one     1.431256 -0.076467  0.875906
      two     1.340309 -1.187678 -2.211372
```

튜플의 슬라이스를 제공해 값의 ‘범위’로 슬라이싱할 수 있습니다.

```ipython
In [47]: df.loc[("baz", "two"):("qux", "one")]
Out[47]: 
                     A         B         C
first second                              
baz   two     2.565646 -0.827317  0.569605
foo   one     1.431256 -0.076467  0.875906
      two     1.340309 -1.187678 -2.211372
qux   one    -1.170299  1.130127  0.974466

In [48]: df.loc[("baz", "two"):"foo"]
Out[48]: 
                     A         B         C
first second                              
baz   two     2.565646 -0.827317  0.569605
foo   one     1.431256 -0.076467  0.875906
      two     1.340309 -1.187678 -2.211372
```

레이블이나 튜플의 리스트를 전달하면 재인덱싱과 비슷하게 동작합니다.

```ipython
In [49]: df.loc[[("bar", "two"), ("qux", "one")]]
Out[49]: 
                     A         B         C
first second                              
bar   two     0.805244  0.813850  1.607920
qux   one    -1.170299  1.130127  0.974466
```

참고

인덱싱에 관해 pandas에서 튜플과 리스트가 똑같이 취급되지 않는다는 점에 유의하는 것이 중요합니다. 튜플은 하나의 다중 레벨 키로 해석되는 반면 리스트는 여러 키를 지정하는 데 사용됩니다. 다시 말해 튜플은 가로로 진행하고(레벨을 횡단) 리스트는 세로로 진행합니다(레벨을 훑음).

중요한 점은 튜플의 리스트는 여러 개의 완전한 `MultiIndex` 키를 인덱싱하는 반면, 리스트의 튜플은 한 레벨 안의 여러 값을 가리킨다는 것입니다.

```ipython
In [50]: s = pd.Series(
   ....:     [1, 2, 3, 4, 5, 6],
   ....:     index=pd.MultiIndex.from_product([["A", "B"], ["c", "d", "e"]]),
   ....: )
   ....: 

In [51]: s.loc[[("A", "c"), ("B", "d")]]  # list of tuples
Out[51]: 
A  c    1
B  d    5
dtype: int64

In [52]: s.loc[(["A", "B"], ["c", "d"])]  # tuple of lists
Out[52]: 
A  c    1
   d    2
B  c    4
   d    5
dtype: int64
```

### 슬라이서 사용하기

여러 인덱서를 제공해 `MultiIndex`를 슬라이싱할 수 있습니다.

레이블로 인덱싱할 때처럼 슬라이스, 레이블의 리스트, 레이블, 불리언 인덱서를 포함한 어떤 선택자든 제공할 수 있습니다. [레이블로 선택하기](indexing.md#indexing-label)를 참고하세요.

`slice(None)`을 사용하면 *그* 레벨의 모든 내용을 선택할 수 있습니다. *더 깊은* 레벨을 모두 지정할 필요는 없으며, 이들은 `slice(None)`으로 간주됩니다.

평소와 같이 이는 레이블 인덱싱이므로 슬라이서의 **양쪽 끝**이 포함됩니다.

경고

`.loc` 지정자에 모든 축을 지정해야 합니다. 즉 **인덱스**와 **열**의 인덱서를 모두 지정해야 합니다. 전달한 인덱서가 예컨대 행의 `MultiIndex`가 아니라 *두* 축을 모두 인덱싱하는 것으로 잘못 해석될 수 있는 모호한 경우가 있습니다.

다음과 같이 해야 합니다.

```python
df.loc[(slice("A1", "A3"), ...), :]  # noqa: E999
```

다음과 같이 하면 **안 됩니다**.

```python
df.loc[(slice("A1", "A3"), ...)]  # noqa: E999
```

정수 레이블에서도 같은 모호함이 생깁니다. `df.loc[0, 0]`은 먼저 행 `MultiIndex`에 대한 단일 키인 `df.loc[(0, 0)]`으로 시도되고, 그 조회가 실패할 때만 열 레이블 `0`의 행 레이블 `0`으로 해석됩니다. 모호함을 없애려면 [`pandas.IndexSlice`](https://pandas.pydata.org/docs/reference/api/pandas.IndexSlice.html#pandas.IndexSlice "(pandasref에서)")를 사용하거나(예: `df.loc[pd.IndexSlice[0, :], 0]`) 행에 길이 1인 튜플을 전달하세요(예: `df.loc[(0,), 0]`).

```ipython
In [53]: def mklbl(prefix, n):
   ....:     return ["%s%s" % (prefix, i) for i in range(n)]
   ....: 

In [54]: miindex = pd.MultiIndex.from_product(
   ....:     [mklbl("A", 4), mklbl("B", 2), mklbl("C", 4), mklbl("D", 2)]
   ....: )
   ....: 

In [55]: micolumns = pd.MultiIndex.from_tuples(
   ....:     [("a", "foo"), ("a", "bar"), ("b", "foo"), ("b", "bah")], names=["lvl0", "lvl1"]
   ....: )
   ....: 

In [56]: dfmi = (
   ....:     pd.DataFrame(
   ....:         np.arange(len(miindex) * len(micolumns)).reshape(
   ....:             (len(miindex), len(micolumns))
   ....:         ),
   ....:         index=miindex,
   ....:         columns=micolumns,
   ....:     )
   ....:     .sort_index()
   ....:     .sort_index(axis=1)
   ....: )
   ....: 

In [57]: dfmi
Out[57]: 
lvl0           a         b     
lvl1         bar  foo  bah  foo
A0 B0 C0 D0    1    0    3    2
         D1    5    4    7    6
      C1 D0    9    8   11   10
         D1   13   12   15   14
      C2 D0   17   16   19   18
...          ...  ...  ...  ...
A3 B1 C1 D1  237  236  239  238
      C2 D0  241  240  243  242
         D1  245  244  247  246
      C3 D0  249  248  251  250
         D1  253  252  255  254

[64 rows x 4 columns]
```

슬라이스, 리스트, 레이블을 사용한 기본 MultiIndex 슬라이싱입니다.

```ipython
In [58]: dfmi.loc[(slice("A1", "A3"), slice(None), ["C1", "C3"]), :]
Out[58]: 
lvl0           a         b     
lvl1         bar  foo  bah  foo
A1 B0 C1 D0   73   72   75   74
         D1   77   76   79   78
      C3 D0   89   88   91   90
         D1   93   92   95   94
   B1 C1 D0  105  104  107  106
...          ...  ...  ...  ...
A3 B0 C3 D1  221  220  223  222
   B1 C1 D0  233  232  235  234
         D1  237  236  239  238
      C3 D0  249  248  251  250
         D1  253  252  255  254

[24 rows x 4 columns]
```

`slice(None)` 대신 `:`을 사용하는 더 자연스러운 구문을 위해 [`pandas.IndexSlice`](https://pandas.pydata.org/docs/reference/api/pandas.IndexSlice.html#pandas.IndexSlice "(pandasref에서)")를 사용할 수 있습니다.

```ipython
In [59]: idx = pd.IndexSlice

In [60]: dfmi.loc[idx[:, :, ["C1", "C3"]], idx[:, "foo"]]
Out[60]: 
lvl0           a    b
lvl1         foo  foo
A0 B0 C1 D0    8   10
         D1   12   14
      C3 D0   24   26
         D1   28   30
   B1 C1 D0   40   42
...          ...  ...
A3 B0 C3 D1  220  222
   B1 C1 D0  232  234
         D1  236  238
      C3 D0  248  250
         D1  252  254

[32 rows x 2 columns]
```

이 방법을 사용해 여러 축에서 동시에 꽤 복잡한 선택을 할 수 있습니다.

```ipython
In [61]: dfmi.loc["A1", (slice(None), "foo")]
Out[61]: 
lvl0        a    b
lvl1      foo  foo
B0 C0 D0   64   66
      D1   68   70
   C1 D0   72   74
      D1   76   78
   C2 D0   80   82
...       ...  ...
B1 C1 D1  108  110
   C2 D0  112  114
      D1  116  118
   C3 D0  120  122
      D1  124  126

[16 rows x 2 columns]

In [62]: dfmi.loc[idx[:, :, ["C1", "C3"]], idx[:, "foo"]]
Out[62]: 
lvl0           a    b
lvl1         foo  foo
A0 B0 C1 D0    8   10
         D1   12   14
      C3 D0   24   26
         D1   28   30
   B1 C1 D0   40   42
...          ...  ...
A3 B0 C3 D1  220  222
   B1 C1 D0  232  234
         D1  236  238
      C3 D0  248  250
         D1  252  254

[32 rows x 2 columns]
```

불리언 인덱서를 사용하면 *값*과 관련된 선택을 제공할 수 있습니다.

```ipython
In [63]: mask = dfmi[("a", "foo")] > 200

In [64]: dfmi.loc[idx[mask, :, ["C1", "C3"]], idx[:, "foo"]]
Out[64]: 
lvl0           a    b
lvl1         foo  foo
A3 B0 C1 D1  204  206
      C3 D0  216  218
         D1  220  222
   B1 C1 D0  232  234
         D1  236  238
      C3 D0  248  250
         D1  252  254
```

`.loc`에 `axis` 인수를 지정해 전달한 슬라이서를 단일 축에 대해 해석할 수도 있습니다.

```ipython
In [65]: dfmi.loc(axis=0)[:, :, ["C1", "C3"]]
Out[65]: 
lvl0           a         b     
lvl1         bar  foo  bah  foo
A0 B0 C1 D0    9    8   11   10
         D1   13   12   15   14
      C3 D0   25   24   27   26
         D1   29   28   31   30
   B1 C1 D0   41   40   43   42
...          ...  ...  ...  ...
A3 B0 C3 D1  221  220  223  222
   B1 C1 D0  233  232  235  234
         D1  237  236  239  238
      C3 D0  249  248  251  250
         D1  253  252  255  254

[32 rows x 4 columns]
```

나아가 다음 방법으로 값을 *설정할* 수 있습니다.

```ipython
In [66]: df2 = dfmi.copy()

In [67]: df2.loc(axis=0)[:, :, ["C1", "C3"]] = -10

In [68]: df2
Out[68]: 
lvl0           a         b     
lvl1         bar  foo  bah  foo
A0 B0 C0 D0    1    0    3    2
         D1    5    4    7    6
      C1 D0  -10  -10  -10  -10
         D1  -10  -10  -10  -10
      C2 D0   17   16   19   18
...          ...  ...  ...  ...
A3 B1 C1 D1  -10  -10  -10  -10
      C2 D0  241  240  243  242
         D1  245  244  247  246
      C3 D0  -10  -10  -10  -10
         D1  -10  -10  -10  -10

[64 rows x 4 columns]
```

정렬 가능한 객체를 우변으로 사용할 수도 있습니다.

```ipython
In [69]: df2 = dfmi.copy()

In [70]: df2.loc[idx[:, :, ["C1", "C3"]], :] = df2 * 1000

In [71]: df2
Out[71]: 
lvl0              a               b        
lvl1            bar     foo     bah     foo
A0 B0 C0 D0       1       0       3       2
         D1       5       4       7       6
      C1 D0    9000    8000   11000   10000
         D1   13000   12000   15000   14000
      C2 D0      17      16      19      18
...             ...     ...     ...     ...
A3 B1 C1 D1  237000  236000  239000  238000
      C2 D0     241     240     243     242
         D1     245     244     247     246
      C3 D0  249000  248000  251000  250000
         D1  253000  252000  255000  254000

[64 rows x 4 columns]
```

### 횡단면

`DataFrame`의 [`xs()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.xs.html#pandas.DataFrame.xs "(pandasref에서)") 메서드는 추가로 level 인수를 받아 `MultiIndex`의 특정 레벨에서 데이터를 더 쉽게 선택할 수 있게 합니다.

```ipython
In [72]: df
Out[72]: 
                     A         B         C
first second                              
bar   one     0.895717  0.410835 -1.413681
      two     0.805244  0.813850  1.607920
baz   one    -1.206412  0.132003  1.024180
      two     2.565646 -0.827317  0.569605
foo   one     1.431256 -0.076467  0.875906
      two     1.340309 -1.187678 -2.211372
qux   one    -1.170299  1.130127  0.974466
      two    -0.226169 -1.436737 -2.006747

In [73]: df.xs("one", level="second")
Out[73]: 
              A         B         C
first                              
bar    0.895717  0.410835 -1.413681
baz   -1.206412  0.132003  1.024180
foo    1.431256 -0.076467  0.875906
qux   -1.170299  1.130127  0.974466
```

```ipython
# using the slicers
In [74]: df.loc[(slice(None), "one"), :]
Out[74]: 
                     A         B         C
first second                              
bar   one     0.895717  0.410835 -1.413681
baz   one    -1.206412  0.132003  1.024180
foo   one     1.431256 -0.076467  0.875906
qux   one    -1.170299  1.130127  0.974466
```

axis 인수를 제공하면 `xs`로 열에서 선택할 수도 있습니다.

```ipython
In [75]: df = df.T

In [76]: df.xs("one", level="second", axis=1)
Out[76]: 
first       bar       baz       foo       qux
A      0.895717 -1.206412  1.431256 -1.170299
B      0.410835  0.132003 -0.076467  1.130127
C     -1.413681  1.024180  0.875906  0.974466
```

```ipython
# using the slicers
In [77]: df.loc[:, (slice(None), "one")]
Out[77]: 
first        bar       baz       foo       qux
second       one       one       one       one
A       0.895717 -1.206412  1.431256 -1.170299
B       0.410835  0.132003 -0.076467  1.130127
C      -1.413681  1.024180  0.875906  0.974466
```

`xs`에서는 여러 키로 선택할 수도 있습니다.

```ipython
In [78]: df.xs(("one", "bar"), level=("second", "first"), axis=1)
Out[78]: 
first        bar
second       one
A       0.895717
B       0.410835
C      -1.413681
```

```ipython
# using the slicers
In [79]: df.loc[:, ("bar", "one")]
Out[79]: 
A    0.895717
B    0.410835
C   -1.413681
Name: (bar, one), dtype: float64
```

선택한 레벨을 유지하려면 `xs`에 `drop_level=False`를 전달할 수 있습니다.

```ipython
In [80]: df.xs("one", level="second", axis=1, drop_level=False)
Out[80]: 
first        bar       baz       foo       qux
second       one       one       one       one
A       0.895717 -1.206412  1.431256 -1.170299
B       0.410835  0.132003 -0.076467  1.130127
C      -1.413681  1.024180  0.875906  0.974466
```

위 결과를 `drop_level=True`(기본값)를 사용한 결과와 비교해 보세요.

```ipython
In [81]: df.xs("one", level="second", axis=1, drop_level=True)
Out[81]: 
first       bar       baz       foo       qux
A      0.895717 -1.206412  1.431256 -1.170299
B      0.410835  0.132003 -0.076467  1.130127
C     -1.413681  1.024180  0.875906  0.974466
```

### 고급 재인덱싱과 정렬

pandas 객체의 [`reindex()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.reindex.html#pandas.DataFrame.reindex "(pandasref에서)")와 [`align()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.align.html#pandas.DataFrame.align "(pandasref에서)") 메서드에서 `level` 매개변수를 사용하면 한 레벨에 걸쳐 값을 브로드캐스팅하는 데 유용합니다. 예를 들면 다음과 같습니다.

```ipython
In [82]: midx = pd.MultiIndex(
   ....:     levels=[["zero", "one"], ["x", "y"]], codes=[[1, 1, 0, 0], [1, 0, 1, 0]]
   ....: )
   ....: 

In [83]: df = pd.DataFrame(np.random.randn(4, 2), index=midx)

In [84]: df
Out[84]: 
               0         1
one  y  1.519970 -0.493662
     x  0.600178  0.274230
zero y  0.132885 -0.023688
     x  2.410179  1.450520

In [85]: df2 = df.groupby(level=0).mean()

In [86]: df2
Out[86]: 
             0         1
one   1.060074 -0.109716
zero  1.271532  0.713416

In [87]: df2.reindex(df.index, level=0)
Out[87]: 
               0         1
one  y  1.060074 -0.109716
     x  1.060074 -0.109716
zero y  1.271532  0.713416
     x  1.271532  0.713416

# aligning
In [88]: df_aligned, df2_aligned = df.align(df2, level=0)

In [89]: df_aligned
Out[89]: 
               0         1
one  y  1.519970 -0.493662
     x  0.600178  0.274230
zero y  0.132885 -0.023688
     x  2.410179  1.450520

In [90]: df2_aligned
Out[90]: 
               0         1
one  y  1.060074 -0.109716
     x  1.060074 -0.109716
zero y  1.271532  0.713416
     x  1.271532  0.713416
```

### `swaplevel`로 레벨 맞바꾸기

[`swaplevel()`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.swaplevel.html#pandas.MultiIndex.swaplevel "(pandasref에서)") 메서드는 두 레벨의 순서를 바꿀 수 있습니다.

```ipython
In [91]: df[:5]
Out[91]: 
               0         1
one  y  1.519970 -0.493662
     x  0.600178  0.274230
zero y  0.132885 -0.023688
     x  2.410179  1.450520

In [92]: df[:5].swaplevel(0, 1, axis=0)
Out[92]: 
               0         1
y one   1.519970 -0.493662
x one   0.600178  0.274230
y zero  0.132885 -0.023688
x zero  2.410179  1.450520
```

### `reorder_levels`로 레벨 순서 바꾸기

[`reorder_levels()`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.reorder_levels.html#pandas.MultiIndex.reorder_levels "(pandasref에서)") 메서드는 `swaplevel` 메서드를 일반화하여 계층적 인덱스 레벨의 순서를 한 번에 바꿀 수 있게 합니다.

```ipython
In [93]: df[:5].reorder_levels([1, 0], axis=0)
Out[93]: 
               0         1
y one   1.519970 -0.493662
x one   0.600178  0.274230
y zero  0.132885 -0.023688
x zero  2.410179  1.450520
```

### `Index`나 `MultiIndex`의 이름 바꾸기

[`rename()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.rename.html#pandas.DataFrame.rename "(pandasref에서)") 메서드는 `MultiIndex`의 레이블 이름을 바꾸는 데 사용하며, 보통 `DataFrame`의 열 이름을 바꾸는 데 사용합니다. `rename`의 `columns` 인수에는 이름을 바꾸려는 열만 포함하는 딕셔너리를 지정할 수 있습니다.

```ipython
In [94]: df.rename(columns={0: "col0", 1: "col1"})
Out[94]: 
            col0      col1
one  y  1.519970 -0.493662
     x  0.600178  0.274230
zero y  0.132885 -0.023688
     x  2.410179  1.450520
```

이 메서드는 `DataFrame`의 주 인덱스의 특정 레이블 이름을 바꾸는 데도 사용할 수 있습니다.

```ipython
In [95]: df.rename(index={"one": "two", "y": "z"})
Out[95]: 
               0         1
two  z  1.519970 -0.493662
     x  0.600178  0.274230
zero z  0.132885 -0.023688
     x  2.410179  1.450520
```

[`rename_axis()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.rename_axis.html#pandas.DataFrame.rename_axis "(pandasref에서)") 메서드는 `Index`나 `MultiIndex`의 이름을 바꾸는 데 사용합니다. 특히 `MultiIndex` 레벨의 이름을 지정할 수 있으며, 이는 나중에 `reset_index()`를 사용해 값을 `MultiIndex`에서 열로 옮길 때 유용합니다.

```ipython
In [96]: df.rename_axis(index=["abc", "def"])
Out[96]: 
                 0         1
abc  def                    
one  y    1.519970 -0.493662
     x    0.600178  0.274230
zero y    0.132885 -0.023688
     x    2.410179  1.450520
```

`DataFrame`의 열은 인덱스이므로, `columns` 인수와 함께 `rename_axis`를 사용하면 그 인덱스의 이름이 바뀐다는 점에 유의하세요.

```ipython
In [97]: df.rename_axis(columns="Cols").columns
Out[97]: RangeIndex(start=0, stop=2, step=1, name='Cols')
```

`rename`과 `rename_axis`는 모두 레이블/이름을 새 값에 대응시키는 딕셔너리, `Series`, 매핑 함수를 지정하는 것을 지원합니다.

`DataFrame`을 통하지 않고 `Index` 객체를 직접 다룰 때는 [`Index.set_names()`](https://pandas.pydata.org/docs/reference/api/pandas.Index.set_names.html#pandas.Index.set_names "(pandasref에서)")를 사용해 이름을 바꿀 수 있습니다.

```ipython
In [98]: mi = pd.MultiIndex.from_product([[1, 2], ["a", "b"]], names=["x", "y"])

In [99]: mi.names
Out[99]: FrozenList(['x', 'y'])

In [100]: mi2 = mi.rename("new name", level=0)

In [101]: mi2
Out[101]: 
MultiIndex([(1, 'a'),
            (1, 'b'),
            (2, 'a'),
            (2, 'b')],
           names=['new name', 'y'])
```

레벨을 통해 MultiIndex의 이름을 설정할 수는 없습니다.

```ipython
In [102]: mi.levels[0].name = "name via level"
---------------------------------------------------------------------------
RuntimeError                              Traceback (most recent call last)
Cell In[102], line 1
----> 1 mi.levels[0].name = "name via level"

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexes/base.py:1869, in Index.name(self, value)
   1865 @name.setter
   1866 def name(self, value: Hashable) -> None:
   1867     if self._no_setting_name:
   1868         # Used in MultiIndex.levels to avoid silently ignoring name updates.
-> 1869         raise RuntimeError(
   1870             "Cannot set name on a level of a MultiIndex. Use "
   1871             "'MultiIndex.set_names' instead."
   1872         )
   1873     maybe_extract_name(value, None, type(self))
   1874     self._name = value

RuntimeError: Cannot set name on a level of a MultiIndex. Use 'MultiIndex.set_names' instead.
```

대신 [`Index.set_names()`](https://pandas.pydata.org/docs/reference/api/pandas.Index.set_names.html#pandas.Index.set_names "(pandasref에서)")를 사용하세요.

## `MultiIndex` 정렬하기

[`MultiIndex`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.html#pandas.MultiIndex "(pandasref에서)")로 인덱싱된 객체를 효과적으로 인덱싱하고 슬라이싱하려면 정렬되어 있어야 합니다. 다른 인덱스와 마찬가지로 [`sort_index()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.sort_index.html#pandas.DataFrame.sort_index "(pandasref에서)")를 사용할 수 있습니다.

```ipython
In [103]: import random

In [104]: random.shuffle(tuples)

In [105]: s = pd.Series(np.random.randn(8), index=pd.MultiIndex.from_tuples(tuples))

In [106]: s
Out[106]: 
foo  two    0.206053
qux  one   -0.251905
     two   -2.213588
bar  two    1.063327
baz  one    1.266143
bar  one    0.299368
foo  one   -0.863838
baz  two    0.408204
dtype: float64

In [107]: s.sort_index()
Out[107]: 
bar  one    0.299368
     two    1.063327
baz  one    1.266143
     two    0.408204
foo  one   -0.863838
     two    0.206053
qux  one   -0.251905
     two   -2.213588
dtype: float64

In [108]: s.sort_index(level=0)
Out[108]: 
bar  one    0.299368
     two    1.063327
baz  one    1.266143
     two    0.408204
foo  one   -0.863838
     two    0.206053
qux  one   -0.251905
     two   -2.213588
dtype: float64

In [109]: s.sort_index(level=1)
Out[109]: 
bar  one    0.299368
baz  one    1.266143
foo  one   -0.863838
qux  one   -0.251905
bar  two    1.063327
baz  two    0.408204
foo  two    0.206053
qux  two   -2.213588
dtype: float64
```

`MultiIndex` 레벨에 이름이 있으면 `sort_index`에 레벨 이름을 전달할 수도 있습니다.

```ipython
In [110]: s.index = s.index.set_names(["L1", "L2"])

In [111]: s.sort_index(level="L1")
Out[111]: 
L1   L2 
bar  one    0.299368
     two    1.063327
baz  one    1.266143
     two    0.408204
foo  one   -0.863838
     two    0.206053
qux  one   -0.251905
     two   -2.213588
dtype: float64

In [112]: s.sort_index(level="L2")
Out[112]: 
L1   L2 
bar  one    0.299368
baz  one    1.266143
foo  one   -0.863838
qux  one   -0.251905
bar  two    1.063327
baz  two    0.408204
foo  two    0.206053
qux  two   -2.213588
dtype: float64
```

고차원 객체에서는 다른 축에 `MultiIndex`가 있으면 그 축을 레벨별로 정렬할 수 있습니다.

```ipython
In [113]: df.T.sort_index(level=1, axis=1)
Out[113]: 
        one      zero       one      zero
          x         x         y         y
0  0.600178  2.410179  1.519970  0.132885
1  0.274230  1.450520 -0.493662 -0.023688
```

데이터가 정렬되어 있지 않아도 인덱싱은 동작하지만 상당히 비효율적입니다(그리고 `PerformanceWarning`이 표시됩니다). 또한 뷰가 아니라 데이터의 사본을 반환합니다.

```ipython
In [114]: dfm = pd.DataFrame(
   .....:     {"jim": [0, 0, 1, 1], "joe": ["x", "x", "z", "y"], "jolie": np.random.rand(4)}
   .....: )
   .....: 

In [115]: dfm = dfm.set_index(["jim", "joe"])

In [116]: dfm
Out[116]: 
            jolie
jim joe          
0   x    0.490671
    x    0.120248
1   z    0.537020
    y    0.110968

In [117]: dfm.loc[(1, 'z')]
Out[117]: 
jolie    0.53702
Name: (1, z), dtype: float64
```

나아가 완전히 사전순으로 정렬되지 않은 것을 인덱싱하려고 하면 예외가 발생할 수 있습니다.

```ipython
In [118]: dfm.loc[(0, 'y'):(1, 'z')]
---------------------------------------------------------------------------
UnsortedIndexError                        Traceback (most recent call last)
Cell In[118], line 1
----> 1 dfm.loc[(0, 'y'):(1, 'z')]

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexing.py:1342, in _LocationIndexer.__getitem__(self, key)
   1340 maybe_callable = com.apply_if_callable(key, self.obj)
   1341 maybe_callable = self._raise_callable_usage(key, maybe_callable)
-> 1342 return self._getitem_axis(maybe_callable, axis=axis)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexing.py:1914, in _LocIndexer._getitem_axis(self, key, axis)
   1912 if isinstance(key, slice):
   1913     self._validate_key(key, axis)
-> 1914     return self._get_slice_axis(key, axis=axis)
   1915 elif com.is_bool_indexer(key):
   1916     return self._getbool_axis(key, axis=axis)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexing.py:1978, in _LocIndexer._get_slice_axis(self, slice_obj, axis)
   1975     return obj.copy(deep=False)
   1977 labels = obj._get_axis(axis)
-> 1978 indexer = labels.slice_indexer(slice_obj.start, slice_obj.stop, slice_obj.step)
   1980 if isinstance(indexer, slice):
   1981     return self.obj._slice(indexer, axis=axis)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexes/base.py:7136, in Index.slice_indexer(self, start, end, step)
   7085 def slice_indexer(
   7086     self,
   7087     start: Hashable | None = None,
   7088     end: Hashable | None = None,
   7089     step: int | None = None,
   7090 ) -> slice:
   7091     """
   7092     Compute the slice indexer for input labels and step.
   7093 
   (...)   7134     slice(1, 3, None)
   7135     """
-> 7136     start_slice, end_slice = self.slice_locs(start, end, step=step)
   7138     # return a slice
   7139     if not is_scalar(start_slice):

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexes/multi.py:3547, in MultiIndex.slice_locs(self, start, end, step)
   3494 """
   3495 For an ordered MultiIndex, compute the slice locations for input
   3496 labels.
   (...)   3543                       sequence of such.
   3544 """
   3545 # This function adds nothing to its parent implementation (the magic
   3546 # happens in get_slice_bound method), but it adds meaningful doc.
-> 3547 return super().slice_locs(start, end, step)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexes/base.py:7413, in Index.slice_locs(self, start, end, step)
   7411 start_slice = None
   7412 if start is not None:
-> 7413     start_slice = self.get_slice_bound(start, "left")
   7414 if start_slice is None:
   7415     start_slice = 0

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexes/multi.py:3489, in MultiIndex.get_slice_bound(self, label, side)
   3487 if not isinstance(label, tuple):
   3488     label = (label,)
-> 3489 result = self._partial_tup_index(label, side=side)
   3490 result = maybe_unbox_numpy_scalar(result)
   3491 return result

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexes/multi.py:3555, in MultiIndex._partial_tup_index(self, tup, side)
   3553     _raise_key_length_error(len(tup), self.nlevels)
   3554 if len(tup) > self._lexsort_depth:
-> 3555     raise UnsortedIndexError(
   3556         f"Key length ({len(tup)}) was greater than MultiIndex lexsort depth "
   3557         f"({self._lexsort_depth})"
   3558     )
   3560 n = len(tup)
   3561 start, end = 0, len(self)

UnsortedIndexError: 'Key length (2) was greater than MultiIndex lexsort depth (1)'
```

`MultiIndex`의 `is_monotonic_increasing()` 메서드는 인덱스가 정렬되어 있는지 보여 줍니다.

```ipython
In [119]: dfm.index.is_monotonic_increasing
Out[119]: False
```

```ipython
In [120]: dfm = dfm.sort_index()

In [121]: dfm
Out[121]: 
            jolie
jim joe          
0   x    0.490671
    x    0.120248
1   y    0.110968
    z    0.537020

In [122]: dfm.index.is_monotonic_increasing
Out[122]: True
```

이제 선택이 예상대로 동작합니다.

```ipython
In [123]: dfm.loc[(0, "y"):(1, "z")]
Out[123]: 
            jolie
jim joe          
1   y    0.110968
    z    0.537020
```

## take 메서드

NumPy ndarray와 비슷하게 pandas `Index`, `Series`, `DataFrame`도 주어진 축을 따라 주어진 인덱스의 요소를 가져오는 [`take()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.take.html#pandas.DataFrame.take "(pandasref에서)") 메서드를 제공합니다. 주어진 인덱스는 정수 인덱스 위치의 리스트나 ndarray여야 합니다. `take`는 음의 정수도 객체의 끝에 대한 상대 위치로 받습니다.

```ipython
In [124]: index = pd.Index(np.random.randint(0, 1000, 10))

In [125]: index
Out[125]: Index([214, 502, 712, 567, 786, 175, 993, 133, 758, 329], dtype='int64')

In [126]: positions = [0, 9, 3]

In [127]: index[positions]
Out[127]: Index([214, 329, 567], dtype='int64')

In [128]: index.take(positions)
Out[128]: Index([214, 329, 567], dtype='int64')

In [129]: ser = pd.Series(np.random.randn(10))

In [130]: ser.iloc[positions]
Out[130]: 
0   -0.179666
9    1.824375
3    0.392149
dtype: float64

In [131]: ser.take(positions)
Out[131]: 
0   -0.179666
9    1.824375
3    0.392149
dtype: float64
```

DataFrame의 경우 주어진 인덱스는 행 또는 열 위치를 지정하는 1차원 리스트나 ndarray여야 합니다.

```ipython
In [132]: frm = pd.DataFrame(np.random.randn(5, 3))

In [133]: frm.take([1, 4, 3])
Out[133]: 
          0         1         2
1 -1.237881  0.106854 -1.276829
4  0.629675 -1.425966  1.857704
3  0.979542 -1.633678  0.615855

In [134]: frm.take([0, 2], axis=1)
Out[134]: 
          0         2
0  0.595974  0.601544
1 -1.237881 -1.276829
2 -0.767101  1.499591
3  0.979542  0.615855
4  0.629675  1.857704
```

pandas 객체의 `take` 메서드는 불리언 인덱스에 사용하도록 만들어진 것이 아니며 예상치 못한 결과를 반환할 수 있다는 점에 유의하는 것이 중요합니다.

```ipython
In [135]: arr = np.random.randn(10)

In [136]: arr.take([False, False, True, True])
Out[136]: array([-1.1935, -1.1935,  0.6775,  0.6775])

In [137]: arr[[0, 1]]
Out[137]: array([-1.1935,  0.6775])

In [138]: ser = pd.Series(np.random.randn(10))

In [139]: ser.take([False, False, True, True])
Out[139]: 
0    0.233141
0    0.233141
1   -0.223540
1   -0.223540
dtype: float64

In [140]: ser.iloc[[0, 1]]
Out[140]: 
0    0.233141
1   -0.223540
dtype: float64
```

마지막으로 성능에 관해 덧붙이면, `take` 메서드는 더 좁은 범위의 입력을 처리하므로 팬시 인덱싱보다 상당히 빠른 성능을 낼 수 있습니다.

```ipython
In [141]: arr = np.random.randn(10000, 5)

In [142]: indexer = np.arange(10000)

In [143]: random.shuffle(indexer)

In [144]: %timeit arr[indexer]
   .....: %timeit arr.take(indexer, axis=0)
   .....: 
180 us +- 3.98 us per loop (mean +- std. dev. of 7 runs, 10,000 loops each)
45.5 us +- 2.46 us per loop (mean +- std. dev. of 7 runs, 10,000 loops each)
```

```ipython
In [145]: ser = pd.Series(arr[:, 0])

In [146]: %timeit ser.iloc[indexer]
   .....: %timeit ser.take(indexer)
   .....: 
63.2 us +- 3.9 us per loop (mean +- std. dev. of 7 runs, 10,000 loops each)
62.7 us +- 4.54 us per loop (mean +- std. dev. of 7 runs, 10,000 loops each)
```

## 인덱스 타입

앞 섹션들에서 `MultiIndex`를 꽤 폭넓게 다루었습니다. `DatetimeIndex`와 `PeriodIndex`에 관한 문서는 [여기](timeseries.md#timeseries-overview)에, `TimedeltaIndex`에 관한 문서는 [여기](timedeltas.md#timedeltas-index)에 있습니다.

다음 하위 섹션에서는 다른 인덱스 타입 몇 가지를 살펴봅니다.

### CategoricalIndex

[`CategoricalIndex`](https://pandas.pydata.org/docs/reference/api/pandas.CategoricalIndex.html#pandas.CategoricalIndex "(pandasref에서)")는 중복이 있는 인덱싱을 지원하는 데 유용한 인덱스 타입입니다. 이는 [`Categorical`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.html#pandas.Categorical "(pandasref에서)")을 감싸는 컨테이너이며, 중복 요소가 많은 인덱스를 효율적으로 인덱싱하고 저장할 수 있게 합니다.

```ipython
In [147]: from pandas.api.types import CategoricalDtype

In [148]: df = pd.DataFrame({"A": np.arange(6), "B": list("aabbca")})

In [149]: df["B"] = df["B"].astype(CategoricalDtype(list("cab")))

In [150]: df
Out[150]: 
   A  B
0  0  a
1  1  a
2  2  b
3  3  b
4  4  c
5  5  a

In [151]: df.dtypes
Out[151]: 
A       int64
B    category
dtype: object

In [152]: df["B"].cat.categories
Out[152]: Index(['c', 'a', 'b'], dtype='str')
```

인덱스를 설정하면 `CategoricalIndex`가 만들어집니다.

```ipython
In [153]: df2 = df.set_index("B")

In [154]: df2.index
Out[154]: 
CategoricalIndex(['a', 'a', 'b', 'b', 'c', 'a'], categories=['c', 'a', 'b'],
                 ordered=False, dtype='category', name='B')
```

`__getitem__/.iloc/.loc`을 사용한 인덱싱은 중복이 있는 `Index`와 비슷하게 동작합니다. 인덱서는 **반드시** 범주에 있어야 하며, 그렇지 않으면 연산에서 `KeyError`가 발생합니다.

```ipython
In [155]: df2.loc["a"]
Out[155]: 
   A
B   
a  0
a  1
a  5
```

`CategoricalIndex`는 인덱싱 후에도 **보존됩니다**.

```ipython
In [156]: df2.loc["a"].index
Out[156]: 
CategoricalIndex(['a', 'a', 'a'], categories=['c', 'a', 'b'], ordered=False,
                 dtype='category', name='B')
```

인덱스를 정렬하면 범주의 순서대로 정렬됩니다(`CategoricalDtype(list('cab'))`로 인덱스를 만들었으므로 정렬된 순서는 `cab`임을 떠올리세요).

```ipython
In [157]: df2.sort_index()
Out[157]: 
   A
B   
c  4
a  0
a  1
a  5
b  2
b  3
```

인덱스에 대한 groupby 연산도 인덱스의 성질을 보존합니다.

```ipython
In [158]: df2.groupby(level=0, observed=True).sum()
Out[158]: 
   A
B   
c  4
a  6
b  5

In [159]: df2.groupby(level=0, observed=True).sum().index
Out[159]: 
CategoricalIndex(['c', 'a', 'b'], categories=['c', 'a', 'b'], ordered=False,
                 dtype='category', name='B')
```

재인덱싱 연산은 전달한 인덱서의 타입에 기반한 결과 인덱스를 반환합니다. 리스트를 전달하면 평범한 `Index`를 반환하고, `Categorical`로 인덱싱하면 **전달한** `Categorical` dtype의 범주에 따라 인덱싱된 `CategoricalIndex`를 반환합니다. 이를 통해 **어떤** pandas 인덱스든 재인덱싱할 수 있는 것과 비슷하게, 범주에 **없는** 값으로도 임의로 인덱싱할 수 있습니다.

```ipython
In [160]: df3 = pd.DataFrame(
   .....:     {"A": np.arange(3), "B": pd.Series(list("abc")).astype("category")}
   .....: )
   .....: 

In [161]: df3 = df3.set_index("B")

In [162]: df3
Out[162]: 
   A
B   
a  0
b  1
c  2
```

```ipython
In [163]: df3.reindex(["a", "e"])
Out[163]: 
     A
B     
a  0.0
e  NaN

In [164]: df3.reindex(["a", "e"]).index
Out[164]: Index(['a', 'e'], dtype='str', name='B')

In [165]: df3.reindex(pd.Categorical(["a", "e"], categories=list("abe")))
Out[165]: 
     A
B     
a  0.0
e  NaN

In [166]: df3.reindex(pd.Categorical(["a", "e"], categories=list("abe"))).index
Out[166]: 
CategoricalIndex(['a', 'e'], categories=['a', 'b', 'e'], ordered=False,
                 dtype='category', name='B')
```

경고

`CategoricalIndex`에 대한 재구성 및 비교 연산은 범주가 같아야 하며, 그렇지 않으면 `TypeError`가 발생합니다.

```ipython
In [167]: df4 = pd.DataFrame({"A": np.arange(2), "B": list("ba")})

In [168]: df4["B"] = df4["B"].astype(CategoricalDtype(list("ab")))

In [169]: df4 = df4.set_index("B")

In [170]: df4.index
Out[170]: 
CategoricalIndex(['b', 'a'], categories=['a', 'b'], ordered=False,
                 dtype='category', name='B')

In [171]: df5 = pd.DataFrame({"A": np.arange(2), "B": list("bc")})

In [172]: df5["B"] = df5["B"].astype(CategoricalDtype(list("bc")))

In [173]: df5 = df5.set_index("B")

In [174]: df5.index
Out[174]: 
CategoricalIndex(['b', 'c'], categories=['b', 'c'], ordered=False,
                 dtype='category', name='B')
```

```ipython
In [175]: pd.concat([df4, df5])
Out[175]: 
   A
B   
b  0
a  1
b  0
c  1
```

### RangeIndex

[`RangeIndex`](https://pandas.pydata.org/docs/reference/api/pandas.RangeIndex.html#pandas.RangeIndex "(pandasref에서)")는 모든 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")과 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)") 객체에 기본 인덱스를 제공하는 [`Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html#pandas.Index "(pandasref에서)")의 서브클래스입니다. `RangeIndex`는 단조로운 순서 집합을 나타낼 수 있는 `Index`의 최적화된 버전입니다. 이는 Python의 [range 타입](https://docs.python.org/3/library/stdtypes.html#typesseq-range)과 유사합니다. `RangeIndex`의 dtype은 항상 `int64`입니다.

```ipython
In [176]: idx = pd.RangeIndex(5)

In [177]: idx
Out[177]: RangeIndex(start=0, stop=5, step=1)
```

`RangeIndex`는 모든 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")과 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)") 객체의 기본 인덱스입니다.

```ipython
In [178]: ser = pd.Series([1, 2, 3])

In [179]: ser.index
Out[179]: RangeIndex(start=0, stop=3, step=1)

In [180]: df = pd.DataFrame([[1, 2], [3, 4]])

In [181]: df.index
Out[181]: RangeIndex(start=0, stop=2, step=1)

In [182]: df.columns
Out[182]: RangeIndex(start=0, stop=2, step=1)
```

`RangeIndex`는 `int64` dtype의 [`Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html#pandas.Index "(pandasref에서)")와 비슷하게 동작합니다. 결과를 `RangeIndex`로 나타낼 수 없지만 정수 dtype이어야 하는 `RangeIndex` 연산은 `int64`의 `Index`로 변환됩니다. 예를 들면 다음과 같습니다.

```ipython
In [183]: idx[[0, 2]]
Out[183]: RangeIndex(start=0, stop=4, step=2)
```

### 구간

[`Interval`](https://pandas.pydata.org/docs/reference/api/pandas.Interval.html#pandas.Interval "(pandasref에서)")은 단일 구간을 나타내고, 구간의 모음은 (해당 dtype이 `IntervalDtype`인) [`IntervalIndex`](https://pandas.pydata.org/docs/reference/api/pandas.IntervalIndex.html#pandas.IntervalIndex "(pandasref에서)")에 담을 수 있습니다. 이들은 함께 pandas에서 구간 표기법을 일급으로 지원합니다. `IntervalIndex`를 사용하면 몇 가지 고유한 인덱싱을 할 수 있으며, [`cut()`](https://pandas.pydata.org/docs/reference/api/pandas.cut.html#pandas.cut "(pandasref에서)")과 [`qcut()`](https://pandas.pydata.org/docs/reference/api/pandas.qcut.html#pandas.qcut "(pandasref에서)")에서 범주의 반환 타입으로도 사용됩니다.

#### `Interval` 스칼라

[`Interval`](https://pandas.pydata.org/docs/reference/api/pandas.Interval.html#pandas.Interval "(pandasref에서)")은 왼쪽 끝점과 오른쪽 끝점으로 구성합니다.

```ipython
In [184]: iv = pd.Interval(0, 5)

In [185]: iv
Out[185]: Interval(0, 5, closed='right')
```

기본적으로 `Interval`은 오른쪽이 닫혀 있습니다. `closed` 인수는 어느 쪽이 포함되는지를 제어하며 `"right"`, `"left"`, `"both"`, `"neither"` 중 하나입니다.

```ipython
In [186]: pd.Interval(0, 5, closed="left")
Out[186]: Interval(0, 5, closed='left')

In [187]: pd.Interval(0, 5, closed="both")
Out[187]: Interval(0, 5, closed='both')

In [188]: pd.Interval(0, 5, closed="neither")
Out[188]: Interval(0, 5, closed='neither')
```

끝점과 파생된 양은 어트리뷰트로 접근할 수 있습니다.

```ipython
In [189]: iv.left, iv.right
Out[189]: (0, 5)

In [190]: iv.mid
Out[190]: 2.5

In [191]: iv.length
Out[191]: 5
```

소속 여부는 `in`으로 검사합니다. 포함 여부는 `closed` 설정을 따르므로, 끝점은 그쪽이 닫혀 있을 때만 포함됩니다.

```ipython
In [192]: 2.5 in iv
Out[192]: True

In [193]: 0 in iv
Out[193]: False

In [194]: 5 in iv
Out[194]: True

In [195]: 0 in pd.Interval(0, 5, closed="left")
Out[195]: True
```

두 구간은 [`Interval.overlaps()`](https://pandas.pydata.org/docs/reference/api/pandas.Interval.overlaps.html#pandas.Interval.overlaps "(pandasref에서)")로 비교할 수 있습니다. 열린 끝점만 공유하는 구간은 겹치지 않습니다.

```ipython
In [196]: iv.overlaps(pd.Interval(3, 8))
Out[196]: True

In [197]: iv.overlaps(pd.Interval(5, 10))
Out[197]: False

In [198]: iv.overlaps(pd.Interval(5, 10, closed="both"))
Out[198]: True
```

끝점은 [`Timestamp`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.html#pandas.Timestamp "(pandasref에서)")나 [`Timedelta`](https://pandas.pydata.org/docs/reference/api/pandas.Timedelta.html#pandas.Timedelta "(pandasref에서)") 값일 수도 있어서, `Interval`은 시간 범위를 나타내는 데 유용합니다.

```ipython
In [199]: pd.Interval(pd.Timestamp("2017-01-01"), pd.Timestamp("2017-01-08"))
Out[199]: Interval(2017-01-01 00:00:00, 2017-01-08 00:00:00, closed='right')
```

#### `IntervalIndex`로 인덱싱하기

`IntervalIndex`는 `Series`와 `DataFrame`에서 인덱스로 사용할 수 있습니다.

```ipython
In [200]: df = pd.DataFrame(
   .....:     {"A": [1, 2, 3, 4]}, index=pd.IntervalIndex.from_breaks([0, 1, 2, 3, 4])
   .....: )
   .....: 

In [201]: df
Out[201]: 
        A
(0, 1]  1
(1, 2]  2
(2, 3]  3
(3, 4]  4
```

구간의 가장자리를 따라 `.loc`을 통한 레이블 기반 인덱싱은 예상대로 동작하며 해당 구간을 선택합니다.

```ipython
In [202]: df.loc[2]
Out[202]: 
A    2
Name: (1, 2], dtype: int64

In [203]: df.loc[[2, 3]]
Out[203]: 
        A
(1, 2]  2
(2, 3]  3
```

구간 안에 *포함된* 레이블을 선택해도 그 구간이 선택됩니다.

```ipython
In [204]: df.loc[2.5]
Out[204]: 
A    3
Name: (2, 3], dtype: int64

In [205]: df.loc[[2.5, 3.5]]
Out[205]: 
        A
(2, 3]  3
(3, 4]  4
```

`Interval`을 사용해 선택하면 정확히 일치하는 것만 반환됩니다.

```ipython
In [206]: df.loc[pd.Interval(1, 2)]
Out[206]: 
A    2
Name: (1, 2], dtype: int64
```

`IntervalIndex`에 정확히 들어 있지 않은 `Interval`을 선택하려고 하면 `KeyError`가 발생합니다.

```ipython
In [207]: df.loc[pd.Interval(0.5, 2.5)]
---------------------------------------------------------------------------
KeyError                                  Traceback (most recent call last)
Cell In[207], line 1
----> 1 df.loc[pd.Interval(0.5, 2.5)]

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexing.py:1342, in _LocationIndexer.__getitem__(self, key)
   1340 maybe_callable = com.apply_if_callable(key, self.obj)
   1341 maybe_callable = self._raise_callable_usage(key, maybe_callable)
-> 1342 return self._getitem_axis(maybe_callable, axis=axis)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexing.py:1966, in _LocIndexer._getitem_axis(self, key, axis)
   1964 # fall thru to straight lookup
   1965 self._validate_key(key, axis)
-> 1966 return self._get_label(key, axis=axis)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexing.py:1884, in _LocIndexer._get_label(self, label, axis)
   1882 def _get_label(self, label, axis: AxisInt):
   1883     # GH#5567 this will fail if the label is not present in the axis.
-> 1884     return self.obj.xs(label, axis=axis)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/generic.py:4291, in NDFrame.xs(self, key, axis, level, drop_level)
   4287                     new_index = index[loc : loc + 1]
   4288                 else:
   4289                     new_index = index[loc]
   4290         else:
-> 4291             loc = index.get_loc(key)
   4292 
   4293             if isinstance(loc, np.ndarray):
   4294                 if loc.dtype == np.bool_:

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexes/interval.py:1170, in IntervalIndex.get_loc(self, key)
   1168 matches = mask.sum()
   1169 if matches == 0:
-> 1170     raise KeyError(key)
   1171 if matches == 1:
   1172     return maybe_unbox_numpy_scalar(mask.argmax())

KeyError: Interval(0.5, 2.5, closed='right')
```

주어진 `Interval`과 겹치는 모든 `Intervals`를 선택하려면 [`overlaps()`](https://pandas.pydata.org/docs/reference/api/pandas.IntervalIndex.overlaps.html#pandas.IntervalIndex.overlaps "(pandasref에서)") 메서드를 사용해 불리언 인덱서를 만들면 됩니다.

```ipython
In [208]: idxr = df.index.overlaps(pd.Interval(0.5, 2.5))

In [209]: idxr
Out[209]: array([ True,  True,  True, False])

In [210]: df[idxr]
Out[210]: 
        A
(0, 1]  1
(1, 2]  2
(2, 3]  3
```

#### `cut`과 `qcut`으로 데이터를 구간으로 나누기

[`cut()`](https://pandas.pydata.org/docs/reference/api/pandas.cut.html#pandas.cut "(pandasref에서)")과 [`qcut()`](https://pandas.pydata.org/docs/reference/api/pandas.qcut.html#pandas.qcut "(pandasref에서)")은 모두 `Categorical` 객체를 반환하며, 이들이 만드는 구간은 `.categories` 어트리뷰트에 `IntervalIndex`로 저장됩니다.

```ipython
In [211]: c = pd.cut(range(4), bins=2)

In [212]: c
Out[212]: 
[(-0.003, 1.5], (-0.003, 1.5], (1.5, 3.0], (1.5, 3.0]]
Categories (2, interval[float64, right]): [(-0.003, 1.5] < (1.5, 3.0]]

In [213]: c.categories
Out[213]: IntervalIndex([(-0.003, 1.5], (1.5, 3.0]], dtype='interval[float64, right]')
```

[`cut()`](https://pandas.pydata.org/docs/reference/api/pandas.cut.html#pandas.cut "(pandasref에서)")의 `bins` 인수에는 `IntervalIndex`도 지정할 수 있으며, 이를 통해 유용한 pandas 관용구를 사용할 수 있습니다. 먼저 어떤 데이터와 고정된 수로 설정한 `bins`로 [`cut()`](https://pandas.pydata.org/docs/reference/api/pandas.cut.html#pandas.cut "(pandasref에서)")을 호출해 구간을 생성합니다. 그런 다음 이후 [`cut()`](https://pandas.pydata.org/docs/reference/api/pandas.cut.html#pandas.cut "(pandasref에서)")을 호출할 때 `.categories`의 값을 `bins` 인수로 전달하면서, 같은 구간으로 나눌 새 데이터를 제공합니다.

```ipython
In [214]: pd.cut([0, 3, 5, 1], bins=c.categories)
Out[214]: 
[(-0.003, 1.5], (1.5, 3.0], NaN, (-0.003, 1.5]]
Categories (2, interval[float64, right]): [(-0.003, 1.5] < (1.5, 3.0]]
```

모든 구간을 벗어나는 값에는 `NaN` 값이 할당됩니다.

#### 구간의 범위 생성하기

규칙적인 빈도의 구간이 필요하면 [`interval_range()`](https://pandas.pydata.org/docs/reference/api/pandas.interval_range.html#pandas.interval_range "(pandasref에서)") 함수를 사용해 `start`, `end`, `periods`의 여러 조합으로 `IntervalIndex`를 만들 수 있습니다. `interval_range`의 기본 빈도는 숫자 구간의 경우 1이고 datetime 유사 구간의 경우 달력상의 하루입니다.

```ipython
In [215]: pd.interval_range(start=0, end=5)
Out[215]: 
IntervalIndex([(0, 1], (1, 2], (2, 3], (3, 4], (4, 5]],
              dtype='interval[int64, right]')

In [216]: pd.interval_range(start=pd.Timestamp("2017-01-01"), periods=4)
Out[216]: 
IntervalIndex([(2017-01-01 00:00:00, 2017-01-02 00:00:00],
               (2017-01-02 00:00:00, 2017-01-03 00:00:00],
               (2017-01-03 00:00:00, 2017-01-04 00:00:00],
               (2017-01-04 00:00:00, 2017-01-05 00:00:00]],
              dtype='interval[datetime64[us], right]')

In [217]: pd.interval_range(end=pd.Timedelta("3 days"), periods=3)
Out[217]: 
IntervalIndex([(0 days 00:00:00, 1 days 00:00:00],
               (1 days 00:00:00, 2 days 00:00:00],
               (2 days 00:00:00, 3 days 00:00:00]],
              dtype='interval[timedelta64[us], right]')
```

`freq` 매개변수를 사용하면 기본값이 아닌 빈도를 지정할 수 있으며, datetime 유사 구간에서는 다양한 [빈도 별칭](timeseries.md#timeseries-offset-aliases)을 활용할 수 있습니다.

```ipython
In [218]: pd.interval_range(start=0, periods=5, freq=1.5)
Out[218]: 
IntervalIndex([(0.0, 1.5], (1.5, 3.0], (3.0, 4.5], (4.5, 6.0], (6.0, 7.5]],
              dtype='interval[float64, right]')

In [219]: pd.interval_range(start=pd.Timestamp("2017-01-01"), periods=4, freq="W")
Out[219]: 
IntervalIndex([(2017-01-01 00:00:00, 2017-01-08 00:00:00],
               (2017-01-08 00:00:00, 2017-01-15 00:00:00],
               (2017-01-15 00:00:00, 2017-01-22 00:00:00],
               (2017-01-22 00:00:00, 2017-01-29 00:00:00]],
              dtype='interval[datetime64[us], right]')

In [220]: pd.interval_range(start=pd.Timedelta("0 days"), periods=3, freq="9h")
Out[220]: 
IntervalIndex([(0 days 00:00:00, 0 days 09:00:00],
               (0 days 09:00:00, 0 days 18:00:00],
               (0 days 18:00:00, 1 days 03:00:00]],
              dtype='interval[timedelta64[us], right]')
```

또한 `closed` 매개변수를 사용해 구간의 어느 쪽이 닫혀 있는지 지정할 수 있습니다. 구간은 기본적으로 오른쪽이 닫혀 있습니다.

```ipython
In [221]: pd.interval_range(start=0, end=4, closed="both")
Out[221]: IntervalIndex([[0, 1], [1, 2], [2, 3], [3, 4]], dtype='interval[int64, both]')

In [222]: pd.interval_range(start=0, end=4, closed="neither")
Out[222]: IntervalIndex([(0, 1), (1, 2), (2, 3), (3, 4)], dtype='interval[int64, neither]')
```

`start`, `end`, `periods`를 지정하면 `start`부터 `end`까지(양 끝 포함) 균등한 간격의 구간 범위가 생성되며, 결과 `IntervalIndex`의 요소 수는 `periods`입니다.

```ipython
In [223]: pd.interval_range(start=0, end=6, periods=4)
Out[223]: 
IntervalIndex([(0.0, 1.5], (1.5, 3.0], (3.0, 4.5], (4.5, 6.0]],
              dtype='interval[float64, right]')

In [224]: pd.interval_range(pd.Timestamp("2018-01-01"), pd.Timestamp("2018-02-28"), periods=3)
Out[224]: 
IntervalIndex([(2018-01-01 00:00:00, 2018-01-20 08:00:00],
               (2018-01-20 08:00:00, 2018-02-08 16:00:00],
               (2018-02-08 16:00:00, 2018-02-28 00:00:00]],
              dtype='interval[datetime64[us], right]')
```

## 기타 인덱싱 FAQ

### 정수 인덱싱

정수 축 레이블을 사용한 레이블 기반 인덱싱은 까다로운 주제입니다. 메일링 리스트와 과학 Python 커뮤니티의 여러 구성원 사이에서 많이 논의되었습니다. pandas의 일반적인 관점은 정수 위치보다 레이블이 더 중요하다는 것입니다. 따라서 정수 축 인덱스에서는 `.loc` 같은 표준 도구로 레이블 기반 인덱싱*만* 가능합니다. 다음 코드는 예외를 발생시킵니다.

```ipython
In [225]: s = pd.Series(range(5))

In [226]: s[-1]
---------------------------------------------------------------------------
ValueError                                Traceback (most recent call last)
File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexes/range.py:545, in RangeIndex.get_loc(self, key)
    544 try:
--> 545     return self._range.index(new_key)
    546 except ValueError as err:

ValueError: -1 is not in range

The above exception was the direct cause of the following exception:

KeyError                                  Traceback (most recent call last)
Cell In[226], line 1
----> 1 s[-1]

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

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexes/range.py:547, in RangeIndex.get_loc(self, key)
    545         return self._range.index(new_key)
    546     except ValueError as err:
--> 547         raise KeyError(key) from err
    548 if isinstance(key, Hashable):
    549     raise KeyError(key)

KeyError: -1

In [227]: df = pd.DataFrame(np.random.randn(5, 4))

In [228]: df
Out[228]: 
          0         1         2         3
0 -0.435772 -1.188928 -0.808286 -0.284634
1 -1.815703  1.347213 -0.243487  0.514704
2  1.162969 -0.287725 -0.179734  0.993962
3 -0.212673  0.909872 -0.733333 -0.349893
4  0.456434 -0.306735  0.553396  0.166221

In [229]: df.loc[-2:]
Out[229]: 
          0         1         2         3
0 -0.435772 -1.188928 -0.808286 -0.284634
1 -1.815703  1.347213 -0.243487  0.514704
2  1.162969 -0.287725 -0.179734  0.993962
3 -0.212673  0.909872 -0.733333 -0.349893
4  0.456434 -0.306735  0.553396  0.166221
```

이 의도적인 결정은 모호함과 미묘한 버그를 막기 위해 내려졌습니다(위치 기반 인덱싱으로 “대체”하는 것을 중단하도록 API를 변경했을 때 많은 사용자가 버그를 발견했다고 보고했습니다).

### 단조롭지 않은 인덱스에는 정확한 일치가 필요합니다

`Series`나 `DataFrame`의 인덱스가 단조 증가하거나 단조 감소하면, 일반적인 Python `list`의 슬라이스 인덱싱과 마찬가지로 레이블 기반 슬라이스의 경계가 인덱스 범위를 벗어날 수 있습니다. 인덱스의 단조성은 [`is_monotonic_increasing()`](https://pandas.pydata.org/docs/reference/api/pandas.Index.is_monotonic_increasing.html#pandas.Index.is_monotonic_increasing "(pandasref에서)")과 [`is_monotonic_decreasing()`](https://pandas.pydata.org/docs/reference/api/pandas.Index.is_monotonic_decreasing.html#pandas.Index.is_monotonic_decreasing "(pandasref에서)") 어트리뷰트로 검사할 수 있습니다.

```ipython
In [230]: df = pd.DataFrame(index=[2, 3, 3, 4, 5], columns=["data"], data=list(range(5)))

In [231]: df.index.is_monotonic_increasing
Out[231]: True

# no rows 0 or 1, but still returns rows 2, 3 (both of them), and 4:
In [232]: df.loc[0:4, :]
Out[232]: 
   data
2     0
3     1
3     2
4     3

# slice is are outside the index, so empty DataFrame is returned
In [233]: df.loc[13:15, :]
Out[233]: 
Empty DataFrame
Columns: [data]
Index: []
```

반면 인덱스가 단조롭지 않으면 슬라이스의 두 경계가 모두 인덱스의 *고유한* 구성원이어야 합니다.

```ipython
In [234]: df = pd.DataFrame(index=[2, 3, 1, 4, 3, 5], columns=["data"], data=list(range(6)))

In [235]: df.index.is_monotonic_increasing
Out[235]: False

# OK because 2 and 4 are in the index
In [236]: df.loc[2:4, :]
Out[236]: 
   data
2     0
3     1
1     2
4     3
```

```ipython
 # 0 is not in the index
In [237]: df.loc[0:4, :]
---------------------------------------------------------------------------
KeyError                                  Traceback (most recent call last)
Cell In[237], line 1
----> 1 df.loc[0:4, :]

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexing.py:1335, in _LocationIndexer.__getitem__(self, key)
   1333     if self._is_scalar_access(key):
   1334         return self.obj._get_value(*key, takeable=self._takeable)
-> 1335     return self._getitem_tuple(key)
   1336 else:
   1337     # we by definition only have the 0th axis
   1338     axis = self.axis or 0

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexing.py:1871, in _LocIndexer._getitem_tuple(self, tup)
   1869 with suppress(IndexingError):
   1870     tup = self._expand_ellipsis(tup)
-> 1871     return self._getitem_lowerdim(tup)
   1873 # no multi-index, so validate all of the indexers
   1874 tup = self._validate_tuple_indexer(tup)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexing.py:1228, in _LocationIndexer._getitem_lowerdim(self, tup)
   1220 for i, key in zip(range(len(tup) - 1, -1, -1), reversed(tup), strict=True):
   1221     if (
   1222         is_label_like(key)
   1223         or is_list_like(key)
   (...)   1226         # We don't need to check for tuples here because those are
   1227         #  caught by the _is_nested_tuple_indexer check above.
-> 1228         section = self._getitem_axis(key, axis=i)
   1230         # We should never have a scalar section here, because
   1231         #  _getitem_lowerdim is only called after a check for
   1232         #  is_scalar_access, which that would be.
   1233         if section.ndim == self.ndim:
   1234             # we're in the middle of slicing through a MultiIndex
   1235             # revise the key wrt to `section` by inserting an _NS

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexing.py:1914, in _LocIndexer._getitem_axis(self, key, axis)
   1912 if isinstance(key, slice):
   1913     self._validate_key(key, axis)
-> 1914     return self._get_slice_axis(key, axis=axis)
   1915 elif com.is_bool_indexer(key):
   1916     return self._getbool_axis(key, axis=axis)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexing.py:1978, in _LocIndexer._get_slice_axis(self, slice_obj, axis)
   1975     return obj.copy(deep=False)
   1977 labels = obj._get_axis(axis)
-> 1978 indexer = labels.slice_indexer(slice_obj.start, slice_obj.stop, slice_obj.step)
   1980 if isinstance(indexer, slice):
   1981     return self.obj._slice(indexer, axis=axis)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexes/base.py:7136, in Index.slice_indexer(self, start, end, step)
   7085 def slice_indexer(
   7086     self,
   7087     start: Hashable | None = None,
   7088     end: Hashable | None = None,
   7089     step: int | None = None,
   7090 ) -> slice:
   7091     """
   7092     Compute the slice indexer for input labels and step.
   7093 
   (...)   7134     slice(1, 3, None)
   7135     """
-> 7136     start_slice, end_slice = self.slice_locs(start, end, step=step)
   7138     # return a slice
   7139     if not is_scalar(start_slice):

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexes/base.py:7413, in Index.slice_locs(self, start, end, step)
   7411 start_slice = None
   7412 if start is not None:
-> 7413     start_slice = self.get_slice_bound(start, "left")
   7414 if start_slice is None:
   7415     start_slice = 0

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexes/base.py:7308, in Index.get_slice_bound(self, label, side)
   7306         return self._searchsorted_monotonic(label, side)
   7307     except ValueError:
-> 7308         raise KeyError(
   7309             f"Cannot get {side} slice bound for non-monotonic index "
   7310             f"with a missing label {original_label!r}. "
   7311             "Either sort the index or specify an existing label."
   7312         ) from None
   7314 if isinstance(slc, np.ndarray):
   7315     # get_loc may return a boolean array, which
   7316     # is OK as long as they are representable by a slice.
   7317     assert is_bool_dtype(slc.dtype)

KeyError: 'Cannot get left slice bound for non-monotonic index with a missing label 0. Either sort the index or specify an existing label.'

 # 3 is not a unique label
In [238]: df.loc[2:3, :]
---------------------------------------------------------------------------
KeyError                                  Traceback (most recent call last)
Cell In[238], line 1
----> 1 df.loc[2:3, :]

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexing.py:1335, in _LocationIndexer.__getitem__(self, key)
   1333     if self._is_scalar_access(key):
   1334         return self.obj._get_value(*key, takeable=self._takeable)
-> 1335     return self._getitem_tuple(key)
   1336 else:
   1337     # we by definition only have the 0th axis
   1338     axis = self.axis or 0

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexing.py:1871, in _LocIndexer._getitem_tuple(self, tup)
   1869 with suppress(IndexingError):
   1870     tup = self._expand_ellipsis(tup)
-> 1871     return self._getitem_lowerdim(tup)
   1873 # no multi-index, so validate all of the indexers
   1874 tup = self._validate_tuple_indexer(tup)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexing.py:1228, in _LocationIndexer._getitem_lowerdim(self, tup)
   1220 for i, key in zip(range(len(tup) - 1, -1, -1), reversed(tup), strict=True):
   1221     if (
   1222         is_label_like(key)
   1223         or is_list_like(key)
   (...)   1226         # We don't need to check for tuples here because those are
   1227         #  caught by the _is_nested_tuple_indexer check above.
-> 1228         section = self._getitem_axis(key, axis=i)
   1230         # We should never have a scalar section here, because
   1231         #  _getitem_lowerdim is only called after a check for
   1232         #  is_scalar_access, which that would be.
   1233         if section.ndim == self.ndim:
   1234             # we're in the middle of slicing through a MultiIndex
   1235             # revise the key wrt to `section` by inserting an _NS

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexing.py:1914, in _LocIndexer._getitem_axis(self, key, axis)
   1912 if isinstance(key, slice):
   1913     self._validate_key(key, axis)
-> 1914     return self._get_slice_axis(key, axis=axis)
   1915 elif com.is_bool_indexer(key):
   1916     return self._getbool_axis(key, axis=axis)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexing.py:1978, in _LocIndexer._get_slice_axis(self, slice_obj, axis)
   1975     return obj.copy(deep=False)
   1977 labels = obj._get_axis(axis)
-> 1978 indexer = labels.slice_indexer(slice_obj.start, slice_obj.stop, slice_obj.step)
   1980 if isinstance(indexer, slice):
   1981     return self.obj._slice(indexer, axis=axis)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexes/base.py:7136, in Index.slice_indexer(self, start, end, step)
   7085 def slice_indexer(
   7086     self,
   7087     start: Hashable | None = None,
   7088     end: Hashable | None = None,
   7089     step: int | None = None,
   7090 ) -> slice:
   7091     """
   7092     Compute the slice indexer for input labels and step.
   7093 
   (...)   7134     slice(1, 3, None)
   7135     """
-> 7136     start_slice, end_slice = self.slice_locs(start, end, step=step)
   7138     # return a slice
   7139     if not is_scalar(start_slice):

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexes/base.py:7419, in Index.slice_locs(self, start, end, step)
   7417 end_slice = None
   7418 if end is not None:
-> 7419     end_slice = self.get_slice_bound(end, "right")
   7420 if end_slice is None:
   7421     end_slice = len(self)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexes/base.py:7320, in Index.get_slice_bound(self, label, side)
   7318     slc = lib.maybe_booleans_to_slice(slc.view("u1"))  # type: ignore[assignment]
   7319     if isinstance(slc, np.ndarray):
-> 7320         raise KeyError(
   7321             f"Cannot get {side} slice bound for non-unique "
   7322             f"label: {original_label!r}"
   7323         )
   7325 if isinstance(slc, slice):
   7326     if side == "left":

KeyError: 'Cannot get right slice bound for non-unique label: 3'
```

`Index.is_monotonic_increasing`과 `Index.is_monotonic_decreasing`은 인덱스가 약한 의미에서 단조로운지만 확인합니다. 엄격한 단조성을 확인하려면 그중 하나를 [`is_unique()`](https://pandas.pydata.org/docs/reference/api/pandas.Index.is_unique.html#pandas.Index.is_unique "(pandasref에서)") 어트리뷰트와 결합하면 됩니다.

```ipython
In [239]: weakly_monotonic = pd.Index(["a", "b", "c", "c"])

In [240]: weakly_monotonic
Out[240]: Index(['a', 'b', 'c', 'c'], dtype='str')

In [241]: weakly_monotonic.is_monotonic_increasing
Out[241]: True

In [242]: weakly_monotonic.is_monotonic_increasing & weakly_monotonic.is_unique
Out[242]: False
```

### 끝점은 포함됩니다

슬라이스 끝점이 포함되지 않는 표준 Python 시퀀스 슬라이싱과 달리, pandas의 레이블 기반 슬라이싱은 **끝점을 포함합니다**. 주된 이유는 인덱스에서 특정 레이블의 “후속” 요소, 즉 다음 요소를 쉽게 결정할 수 없는 경우가 많기 때문입니다. 예를 들어 다음 `Series`를 생각해 봅시다.

```ipython
In [243]: s = pd.Series(np.random.randn(6), index=list("abcdef"))

In [244]: s
Out[244]: 
a   -0.101684
b   -0.734907
c   -0.130121
d   -0.476046
e    0.759104
f    0.213379
dtype: float64
```

`c`에서 `e`까지 슬라이싱하고 싶다고 합시다. 정수를 사용하면 다음과 같이 할 수 있습니다.

```ipython
In [245]: s[2:5]
Out[245]: 
c   -0.130121
d   -0.476046
e    0.759104
dtype: float64
```

그러나 `c`와 `e`만 있다면 인덱스에서 다음 요소를 결정하는 것이 다소 복잡할 수 있습니다. 예를 들어 다음은 동작하지 않습니다.

```ipython
In [246]: s.loc['c':'e' + 1]
---------------------------------------------------------------------------
TypeError                                 Traceback (most recent call last)
Cell In[246], line 1
----> 1 s.loc['c':'e' + 1]

TypeError: can only concatenate str (not "int") to str
```

매우 흔한 사용 사례는 시계열을 특정한 두 날짜에서 시작하고 끝나도록 제한하는 것입니다. 이를 위해 레이블 기반 슬라이싱이 두 끝점을 모두 포함하도록 설계했습니다.

```ipython
In [247]: s.loc["c":"e"]
Out[247]: 
c   -0.130121
d   -0.476046
e    0.759104
dtype: float64
```

이는 분명히 “실용성이 순수성을 이긴다”는 부류의 결정이지만, 레이블 기반 슬라이싱이 표준 Python 정수 슬라이싱과 정확히 똑같이 동작할 것으로 예상한다면 주의해야 합니다.

### 인덱싱은 기반 Series의 dtype을 바꿀 수 있습니다

여러 인덱싱 연산은 `Series`의 dtype을 바꿀 수 있습니다.

```ipython
In [248]: series1 = pd.Series([1, 2, 3])

In [249]: series1.dtype
Out[249]: dtype('int64')

In [250]: res = series1.reindex([0, 4])

In [251]: res.dtype
Out[251]: dtype('float64')

In [252]: res
Out[252]: 
0    1.0
4    NaN
dtype: float64
```

```ipython
In [253]: series2 = pd.Series([True])

In [254]: series2.dtype
Out[254]: dtype('bool')

In [255]: res = series2.reindex_like(series1)

In [256]: res.dtype
Out[256]: dtype('O')

In [257]: res
Out[257]: 
0    True
1     NaN
2     NaN
dtype: object
```

이는 위의 (재)인덱싱 연산이 `NaNs`를 조용히 삽입하고 그에 따라 `dtype`이 바뀌기 때문입니다. 이로 인해 `numpy.logical_and` 같은 `numpy` `ufuncs`를 사용할 때 문제가 생길 수 있습니다.

더 자세한 논의는 [GH 2388](https://github.com/pandas-dev/pandas/issues/2388)을 참고하세요.
