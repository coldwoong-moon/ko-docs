<!-- 원문: https://pandas.pydata.org/docs/user_guide/duplicates.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 중복 레이블

[`Index`](../reference/api/pandas.Index.md) 객체는 고유하지 않아도 됩니다. 행 레이블이나 열 레이블이 중복될 수 있습니다. 처음에는 조금 혼란스러울 수 있습니다. SQL에 익숙하다면 행 레이블이 테이블의 기본 키와 비슷하며 SQL 테이블에서는 중복을 절대 원하지 않는다는 것을 알 것입니다. 그러나 pandas의 역할 중 하나는 지저분한 실제 데이터를 다운스트림 시스템으로 보내기 전에 정리하는 것입니다. 그리고 실제 데이터에는 고유해야 하는 필드에도 중복이 있습니다.

이 섹션에서는 중복 레이블이 특정 연산의 동작을 어떻게 바꾸는지, 그리고 연산 중에 중복이 생기는 것을 막거나 중복이 생겼을 때 감지하는 방법을 설명합니다.

```ipython
In [1]: import pandas as pd

In [2]: import numpy as np
```

## 중복 레이블의 결과

일부 pandas 메서드(예: [`Series.reindex()`](../reference/api/pandas.Series.reindex.md))는 중복이 있으면 아예 동작하지 않습니다. 출력을 결정할 수 없으므로 pandas는 예외를 발생시킵니다.

```ipython
In [3]: s1 = pd.Series([0, 1, 2], index=["a", "b", "b"])

In [4]: s1.reindex(["a", "b", "c"])
---------------------------------------------------------------------------
ValueError                                Traceback (most recent call last)
Cell In[4], line 1
----> 1 s1.reindex(["a", "b", "c"])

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

인덱싱 같은 다른 메서드는 매우 놀라운 결과를 낼 수 있습니다. 보통 스칼라로 인덱싱하면 *차원이 줄어듭니다*. `DataFrame`을 스칼라로 슬라이싱하면 `Series`를 반환합니다. `Series`를 스칼라로 슬라이싱하면 스칼라를 반환합니다. 그러나 중복이 있으면 그렇지 않습니다.

```ipython
In [5]: df1 = pd.DataFrame([[0, 1, 2], [3, 4, 5]], columns=["A", "A", "B"])

In [6]: df1
Out[6]: 
   A  A  B
0  0  1  2
1  3  4  5
```

열에 중복이 있습니다. `'B'`를 슬라이싱하면 `Series`를 돌려받습니다

```ipython
In [7]: df1["B"]  # a series
Out[7]: 
0    2
1    5
Name: B, dtype: int64
```

그러나 `'A'`를 슬라이싱하면 `DataFrame`을 반환합니다

```ipython
In [8]: df1["A"]  # a DataFrame
Out[8]: 
   A  A
0  0  1
1  3  4
```

이는 행 레이블에도 적용됩니다

```ipython
In [9]: df2 = pd.DataFrame({"A": [0, 1, 2]}, index=["a", "a", "b"])

In [10]: df2
Out[10]: 
   A
a  0
a  1
b  2

In [11]: df2.loc["b", "A"]  # a scalar
Out[11]: np.int64(2)

In [12]: df2.loc["a", "A"]  # a Series
Out[12]: 
a    0
a    1
Name: A, dtype: int64
```

## 중복 레이블 감지

(행 레이블이나 열 레이블을 저장하는) [`Index`](../reference/api/pandas.Index.md)가 고유한지는 [`Index.is_unique`](https://pandas.pydata.org/docs/reference/api/pandas.Index.is_unique.html)로 확인할 수 있습니다.

```ipython
In [13]: df2
Out[13]: 
   A
a  0
a  1
b  2

In [14]: df2.index.is_unique
Out[14]: False

In [15]: df2.columns.is_unique
Out[15]: True
```

참고

큰 데이터셋에서 인덱스가 고유한지 확인하는 것은 비용이 다소 큽니다. pandas는 이 결과를 캐싱하므로 같은 인덱스를 다시 확인하는 것은 매우 빠릅니다.

[`Index.duplicated()`](https://pandas.pydata.org/docs/reference/api/pandas.Index.duplicated.html)는 레이블이 반복되는지를 나타내는 불리언 ndarray를 반환합니다.

```ipython
In [16]: df2.index.duplicated()
Out[16]: array([False,  True, False])
```

이를 불리언 필터로 사용해 중복된 행을 삭제할 수 있습니다.

```ipython
In [17]: df2.loc[~df2.index.duplicated(), :]
Out[17]: 
   A
a  0
b  2
```

이 방법은 각 레이블이 처음 나타난 것을 유지합니다. 대신 마지막에 나타난 것을 유지하려면 `keep="last"`를 전달하세요.

```ipython
In [18]: df2.loc[~df2.index.duplicated(keep="last"), :]
Out[18]: 
   A
a  1
b  2
```

중복된 레이블이 나타난 것을 모두 제거하려면 `keep=False`를 사용하세요.

```ipython
In [19]: df2.loc[~df2.index.duplicated(keep=False), :]
Out[19]: 
   A
b  2
```

단순히 반복을 삭제하는 것이 아니라 중복 레이블을 처리하는 추가 논리가 필요하다면, 인덱스에 [`groupby()`](../reference/api/pandas.DataFrame.groupby.md)를 사용하는 것이 일반적인 요령입니다. 예를 들어 레이블이 같은 모든 행의 평균을 취해 중복을 해결하겠습니다.

```ipython
In [20]: df2.groupby(level=0).mean()
Out[20]: 
     A
a  0.5
b  2.0
```

## 중복 레이블 금지하기

위에서 언급했듯이 중복 처리는 원시 데이터를 읽어 들일 때 중요한 기능입니다. 그렇지만 ([`pandas.concat()`](../reference/api/pandas.concat.md#pandas.concat "pandas.concat"), [`rename()`](../reference/api/pandas.DataFrame.rename.md) 등의 메서드로) 데이터 처리 파이프라인의 일부에서 중복이 생기는 것은 피하고 싶을 수 있습니다. [`Series`](../reference/api/pandas.Series.md)와 [`DataFrame`](../reference/api/pandas.DataFrame.md)은 모두 `.set_flags(allows_duplicate_labels=False)`를 호출해 중복 레이블을 *금지합니다*(기본값은 허용). 중복 레이블이 있으면 예외가 발생합니다.

```ipython
In [21]: pd.Series([0, 1, 2], index=["a", "b", "b"]).set_flags(allows_duplicate_labels=False)
---------------------------------------------------------------------------
DuplicateLabelError                       Traceback (most recent call last)
Cell In[21], line 1
----> 1 pd.Series([0, 1, 2], index=["a", "b", "b"]).set_flags(allows_duplicate_labels=False)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/generic.py:484, in NDFrame.set_flags(self, copy, allows_duplicate_labels)
    480         """
    481         self._check_copy_deprecation(copy)
    482         df = self.copy(deep=False)
    483         if allows_duplicate_labels is not None:
--> 484             df.flags["allows_duplicate_labels"] = allows_duplicate_labels
    485         return df

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/flags.py:121, in Flags.__setitem__(self, key, value)
    119 if key not in self._keys:
    120     raise ValueError(f"Unknown flag {key}. Must be one of {self._keys}")
--> 121 setattr(self, key, value)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/flags.py:108, in Flags.allows_duplicate_labels(self, value)
    106 if not value:
    107     for ax in obj.axes:
--> 108         ax._maybe_check_unique()
    110 self._allows_duplicate_labels = value

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexes/base.py:726, in Index._maybe_check_unique(self)
    723 duplicates = self._format_duplicate_message()
    724 msg += f"\n{duplicates}"
--> 726 raise DuplicateLabelError(msg)

DuplicateLabelError: Index has duplicates.
      positions
label          
b        [1, 2]
```

이는 [`DataFrame`](../reference/api/pandas.DataFrame.md)의 행 레이블과 열 레이블 모두에 적용됩니다

```ipython
In [22]: pd.DataFrame([[0, 1, 2], [3, 4, 5]], columns=["A", "B", "C"],).set_flags(
   ....:     allows_duplicate_labels=False
   ....: )
   ....: 
Out[22]: 
   A  B  C
0  0  1  2
1  3  4  5
```

이 어트리뷰트는 해당 객체에 중복 레이블이 있을 수 있는지를 나타내는 `allows_duplicate_labels`로 확인하거나 설정할 수 있습니다.

```ipython
In [23]: df = pd.DataFrame({"A": [0, 1, 2, 3]}, index=["x", "y", "X", "Y"]).set_flags(
   ....:     allows_duplicate_labels=False
   ....: )
   ....: 

In [24]: df
Out[24]: 
   A
x  0
y  1
X  2
Y  3

In [25]: df.flags.allows_duplicate_labels
Out[25]: False
```

[`DataFrame.set_flags()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.set_flags.html)를 사용하면 `allows_duplicate_labels` 같은 어트리뷰트를 어떤 값으로 설정한 새 `DataFrame`을 반환할 수 있습니다

```ipython
In [26]: df2 = df.set_flags(allows_duplicate_labels=True)

In [27]: df2.flags.allows_duplicate_labels
Out[27]: True
```

반환된 새 `DataFrame`은 이전 `DataFrame`과 같은 데이터에 대한 뷰입니다. 또는 같은 객체에 프로퍼티를 직접 설정할 수도 있습니다

```ipython
In [28]: df2.flags.allows_duplicate_labels = False

In [29]: df2.flags.allows_duplicate_labels
Out[29]: False
```

지저분한 원시 데이터를 처리할 때는 처음에 (중복 레이블이 있을 수 있는) 지저분한 데이터를 읽어 들이고 중복을 제거한 다음, 데이터 파이프라인에서 중복이 생기지 않도록 이후에는 중복을 금지할 수 있습니다.

```python
>>> raw = pd.read_csv("...")
>>> deduplicated = raw.groupby(level=0).first()  # remove duplicates
>>> deduplicated.flags.allows_duplicate_labels = False  # disallow going forward
```

중복 레이블이 있는 `Series`나 `DataFrame`에 `allows_duplicate_labels=False`를 설정하거나, 중복을 금지하는 `Series`나 `DataFrame`에 중복 레이블이 생기는 연산을 수행하면 [`errors.DuplicateLabelError`](https://pandas.pydata.org/docs/reference/api/pandas.errors.DuplicateLabelError.html)가 발생합니다.

```ipython
In [30]: df.rename(str.upper)
---------------------------------------------------------------------------
DuplicateLabelError                       Traceback (most recent call last)
Cell In[30], line 1
----> 1 df.rename(str.upper)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/frame.py:7167, in DataFrame.rename(self, mapper, index, columns, axis, copy, inplace, level, errors)
   7163         """
   7164         inplace = self._check_inplace_deprecation(inplace, "rename")
   7165         self._check_copy_deprecation(copy)
   7166 
-> 7167         return super()._rename(
   7168             mapper=mapper,
   7169             index=index,
   7170             columns=columns,

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/generic.py:1078, in NDFrame._rename(self, mapper, index, columns, axis, inplace, level, errors)
   1074         if inplace:
   1075             self._update_inplace(result)
   1076             return None
   1077         else:
-> 1078             return result.__finalize__(self, method="rename")

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/generic.py:6398, in NDFrame.__finalize__(self, other, method, **kwargs)
   6394                 self.attrs = deepcopy(other.attrs)
   6395             # Since new objects always start with allows_duplicate_labels=True,
   6396             # we only need to act when other has it set to False.
   6397             if not other._flags._allows_duplicate_labels:
-> 6398                 self.flags.allows_duplicate_labels = False
   6399             # For subclasses using _metadata.
   6400             for name in set(self._metadata) & set(other._metadata):
   6401                 assert isinstance(name, str)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/flags.py:108, in Flags.allows_duplicate_labels(self, value)
    106 if not value:
    107     for ax in obj.axes:
--> 108         ax._maybe_check_unique()
    110 self._allows_duplicate_labels = value

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexes/base.py:726, in Index._maybe_check_unique(self)
    723 duplicates = self._format_duplicate_message()
    724 msg += f"\n{duplicates}"
--> 726 raise DuplicateLabelError(msg)

DuplicateLabelError: Index has duplicates.
      positions
label          
X        [0, 2]
Y        [1, 3]
```

이 오류 메시지에는 중복된 레이블과, `Series`나 `DataFrame`에 있는 모든 중복(“원본” 포함)의 숫자 위치가 담겨 있습니다

### 중복 레이블 전파

일반적으로 중복 금지는 “끈끈합니다”. 연산을 거쳐도 보존됩니다.

```ipython
In [31]: s1 = pd.Series(0, index=["a", "b"]).set_flags(allows_duplicate_labels=False)

In [32]: s1
Out[32]: 
a    0
b    0
dtype: int64

In [33]: s1.head().rename({"a": "b"})
---------------------------------------------------------------------------
DuplicateLabelError                       Traceback (most recent call last)
Cell In[33], line 1
----> 1 s1.head().rename({"a": "b"})

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/series.py:5734, in Series.rename(self, index, axis, copy, inplace, level, errors)
   5730             # error: Argument 1 to "_rename" of "NDFrame" has incompatible
   5731             # type "Union[Union[Mapping[Any, Hashable], Callable[[Any],
   5732             # Hashable]], Hashable, None]"; expected "Union[Mapping[Any,
   5733             # Hashable], Callable[[Any], Hashable], None]"
-> 5734             return super()._rename(
   5735                 index,  # type: ignore[arg-type]
   5736                 inplace=inplace,
   5737                 level=level,

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/generic.py:1078, in NDFrame._rename(self, mapper, index, columns, axis, inplace, level, errors)
   1074         if inplace:
   1075             self._update_inplace(result)
   1076             return None
   1077         else:
-> 1078             return result.__finalize__(self, method="rename")

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/generic.py:6398, in NDFrame.__finalize__(self, other, method, **kwargs)
   6394                 self.attrs = deepcopy(other.attrs)
   6395             # Since new objects always start with allows_duplicate_labels=True,
   6396             # we only need to act when other has it set to False.
   6397             if not other._flags._allows_duplicate_labels:
-> 6398                 self.flags.allows_duplicate_labels = False
   6399             # For subclasses using _metadata.
   6400             for name in set(self._metadata) & set(other._metadata):
   6401                 assert isinstance(name, str)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/flags.py:108, in Flags.allows_duplicate_labels(self, value)
    106 if not value:
    107     for ax in obj.axes:
--> 108         ax._maybe_check_unique()
    110 self._allows_duplicate_labels = value

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexes/base.py:726, in Index._maybe_check_unique(self)
    723 duplicates = self._format_duplicate_message()
    724 msg += f"\n{duplicates}"
--> 726 raise DuplicateLabelError(msg)

DuplicateLabelError: Index has duplicates.
      positions
label          
b        [0, 1]
```

경고

많은 메서드가 아직 `allows_duplicate_labels` 값을 결과에 전파하지 않습니다. 장기적인 목표는 [`DataFrame`](../reference/api/pandas.DataFrame.md)이나 [`Series`](../reference/api/pandas.Series.md)를 받거나 반환하는 모든 메서드가 이를 보존하는 것입니다.
