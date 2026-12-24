<!-- 원문: https://pandas.pydata.org/docs/user_guide/merging.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 병합, 조인, 이어 붙이기, 비교

pandas는 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")나 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")을 결합하고 비교하는 여러 메서드를 제공합니다.

- [`concat()`](https://pandas.pydata.org/docs/reference/api/pandas.concat.html#pandas.concat "(pandasref에서)"): 공유 인덱스나 열을 따라 여러 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)") 또는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 객체를 병합합니다
- [`DataFrame.join()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.join.html#pandas.DataFrame.join "(pandasref에서)"): 열을 따라 여러 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 객체를 병합합니다
- [`DataFrame.combine_first()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.combine_first.html#pandas.DataFrame.combine_first "(pandasref에서)"): 결측값을 같은 위치의 결측이 아닌 값으로 갱신합니다
- [`merge()`](https://pandas.pydata.org/docs/reference/api/pandas.merge.html#pandas.merge "(pandasref에서)"): SQL 방식 조인으로 두 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)") 또는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 객체를 결합합니다
- [`merge_ordered()`](https://pandas.pydata.org/docs/reference/api/pandas.merge_ordered.html#pandas.merge_ordered "(pandasref에서)"): 순서 있는 축을 따라 두 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)") 또는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 객체를 결합합니다
- [`merge_asof()`](https://pandas.pydata.org/docs/reference/api/pandas.merge_asof.html#pandas.merge_asof "(pandasref에서)"): 정확히 일치하는 키 대신 가까운 키로 두 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)") 또는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 객체를 결합합니다
- [`Series.compare()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.compare.html#pandas.Series.compare "(pandasref에서)")와 [`DataFrame.compare()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.compare.html#pandas.DataFrame.compare "(pandasref에서)"): 두 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)") 또는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 객체 사이의 값 차이를 보여 줍니다

## [`concat()`](https://pandas.pydata.org/docs/reference/api/pandas.concat.html#pandas.concat "(pandasref에서)")

[`concat()`](https://pandas.pydata.org/docs/reference/api/pandas.concat.html#pandas.concat "(pandasref에서)") 함수는 한 축을 따라 임의의 개수의 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")나 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 객체를 이어 붙이면서, 다른 축의 인덱스에 대해 선택적으로 집합 논리(합집합 또는 교집합)를 수행합니다. `numpy.concatenate`처럼 [`concat()`](https://pandas.pydata.org/docs/reference/api/pandas.concat.html#pandas.concat "(pandasref에서)")은 동종 타입 객체의 리스트나 딕셔너리를 받아 이어 붙입니다.

```ipython
In [1]: df1 = pd.DataFrame(
   ...:     {
   ...:         "A": ["A0", "A1", "A2", "A3"],
   ...:         "B": ["B0", "B1", "B2", "B3"],
   ...:         "C": ["C0", "C1", "C2", "C3"],
   ...:         "D": ["D0", "D1", "D2", "D3"],
   ...:     },
   ...:     index=[0, 1, 2, 3],
   ...: )
   ...: 

In [2]: df2 = pd.DataFrame(
   ...:     {
   ...:         "A": ["A4", "A5", "A6", "A7"],
   ...:         "B": ["B4", "B5", "B6", "B7"],
   ...:         "C": ["C4", "C5", "C6", "C7"],
   ...:         "D": ["D4", "D5", "D6", "D7"],
   ...:     },
   ...:     index=[4, 5, 6, 7],
   ...: )
   ...: 

In [3]: df3 = pd.DataFrame(
   ...:     {
   ...:         "A": ["A8", "A9", "A10", "A11"],
   ...:         "B": ["B8", "B9", "B10", "B11"],
   ...:         "C": ["C8", "C9", "C10", "C11"],
   ...:         "D": ["D8", "D9", "D10", "D11"],
   ...:     },
   ...:     index=[8, 9, 10, 11],
   ...: )
   ...: 

In [4]: frames = [df1, df2, df3]

In [5]: result = pd.concat(frames)

In [6]: result
Out[6]: 
      A    B    C    D
0    A0   B0   C0   D0
1    A1   B1   C1   D1
2    A2   B2   C2   D2
3    A3   B3   C3   D3
4    A4   B4   C4   D4
5    A5   B5   C5   D5
6    A6   B6   C6   D6
7    A7   B7   C7   D7
8    A8   B8   C8   D8
9    A9   B9   C9   D9
10  A10  B10  C10  D10
11  A11  B11  C11  D11
```

```ipython

```

![../../../../pandas/_images/merging_concat_basic.png.webp](../../../pandas/_images/merging_concat_basic.png.webp)

참고

[`concat()`](https://pandas.pydata.org/docs/reference/api/pandas.concat.html#pandas.concat "(pandasref에서)")은 데이터의 완전한 사본을 만들며, [`concat()`](https://pandas.pydata.org/docs/reference/api/pandas.concat.html#pandas.concat "(pandasref에서)")을 반복해서 재사용하면 불필요한 사본이 만들어질 수 있습니다. [`concat()`](https://pandas.pydata.org/docs/reference/api/pandas.concat.html#pandas.concat "(pandasref에서)")을 사용하기 전에 모든 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")이나 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)") 객체를 리스트에 모으세요.

```python
frames = [process_your_file(f) for f in files]
result = pd.concat(frames)
```

참고

축에 이름이 있는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")을 이어 붙일 때 pandas는 가능하면 이 인덱스/열 이름을 보존하려고 합니다. 모든 입력이 공통 이름을 공유하면 그 이름이 결과에 할당됩니다. 입력 이름이 모두 일치하지는 않으면 결과에는 이름이 없습니다. [`MultiIndex`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.html#pandas.MultiIndex "(pandasref에서)")도 마찬가지이지만, 이 논리는 레벨별로 따로 적용됩니다.

### 결과 축의 조인 논리

`join` 키워드는 첫 번째 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에 없는 축 값을 처리하는 방법을 지정합니다.

`join='outer'`는 모든 축 값의 합집합을 취합니다.

```ipython
In [7]: df4 = pd.DataFrame(
   ...:     {
   ...:         "B": ["B2", "B3", "B6", "B7"],
   ...:         "D": ["D2", "D3", "D6", "D7"],
   ...:         "F": ["F2", "F3", "F6", "F7"],
   ...:     },
   ...:     index=[2, 3, 6, 7],
   ...: )
   ...: 

In [8]: result = pd.concat([df1, df4], axis=1)

In [9]: result
Out[9]: 
     A    B    C    D    B    D    F
0   A0   B0   C0   D0  NaN  NaN  NaN
1   A1   B1   C1   D1  NaN  NaN  NaN
2   A2   B2   C2   D2   B2   D2   F2
3   A3   B3   C3   D3   B3   D3   F3
6  NaN  NaN  NaN  NaN   B6   D6   F6
7  NaN  NaN  NaN  NaN   B7   D7   F7
```

```ipython

```

![../../../../pandas/_images/merging_concat_axis1.png.webp](../../../pandas/_images/merging_concat_axis1.png.webp)

`join='inner'`는 축 값의 교집합을 취합니다.

```ipython
In [10]: result = pd.concat([df1, df4], axis=1, join="inner")

In [11]: result
Out[11]: 
    A   B   C   D   B   D   F
2  A2  B2  C2  D2  B2  D2  F2
3  A3  B3  C3  D3  B3  D3  F3
```

```ipython

```

![../../../../pandas/_images/merging_concat_axis1_inner.png.webp](../../../pandas/_images/merging_concat_axis1_inner.png.webp)

원래 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 *정확한 인덱스*를 사용해 사실상의 “왼쪽” 조인을 수행하려면 결과를 재인덱싱하면 됩니다.

```ipython
In [12]: result = pd.concat([df1, df4], axis=1).reindex(df1.index)

In [13]: result
Out[13]: 
    A   B   C   D    B    D    F
0  A0  B0  C0  D0  NaN  NaN  NaN
1  A1  B1  C1  D1  NaN  NaN  NaN
2  A2  B2  C2  D2   B2   D2   F2
3  A3  B3  C3  D3   B3   D3   F3
```

```ipython

```

![../../../../pandas/_images/merging_concat_axis1_join_axes.png.webp](../../../pandas/_images/merging_concat_axis1_join_axes.png.webp)

### 이어 붙이는 축의 인덱스 무시하기

의미 있는 인덱스가 없는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 객체의 경우 `ignore_index`를 사용하면 겹치는 인덱스를 무시합니다.

```ipython
In [14]: result = pd.concat([df1, df4], ignore_index=True, sort=False)

In [15]: result
Out[15]: 
     A   B    C   D    F
0   A0  B0   C0  D0  NaN
1   A1  B1   C1  D1  NaN
2   A2  B2   C2  D2  NaN
3   A3  B3   C3  D3  NaN
4  NaN  B2  NaN  D2   F2
5  NaN  B3  NaN  D3   F3
6  NaN  B6  NaN  D6   F6
7  NaN  B7  NaN  D7   F7
```

```ipython

```

![../../../../pandas/_images/merging_concat_ignore_index.png.webp](../../../pandas/_images/merging_concat_ignore_index.png.webp)

### [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")와 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")을 함께 이어 붙이기

[`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")와 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 객체를 섞어 이어 붙일 수 있습니다. [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")는 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")의 이름을 열 이름으로 하는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")으로 변환됩니다.

```ipython
In [16]: s1 = pd.Series(["X0", "X1", "X2", "X3"], name="X")

In [17]: result = pd.concat([df1, s1], axis=1)

In [18]: result
Out[18]: 
    A   B   C   D   X
0  A0  B0  C0  D0  X0
1  A1  B1  C1  D1  X1
2  A2  B2  C2  D2  X2
3  A3  B3  C3  D3  X3
```

```ipython

```

![../../../../pandas/_images/merging_concat_mixed_ndim.png.webp](../../../pandas/_images/merging_concat_mixed_ndim.png.webp)

이름 없는 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")에는 연속된 번호가 매겨집니다.

```ipython
In [19]: s2 = pd.Series(["_0", "_1", "_2", "_3"])

In [20]: result = pd.concat([df1, s2, s2, s2], axis=1)

In [21]: result
Out[21]: 
    A   B   C   D   0   1   2
0  A0  B0  C0  D0  _0  _0  _0
1  A1  B1  C1  D1  _1  _1  _1
2  A2  B2  C2  D2  _2  _2  _2
3  A3  B3  C3  D3  _3  _3  _3
```

```ipython

```

![../../../../pandas/_images/merging_concat_unnamed_series.png.webp](../../../pandas/_images/merging_concat_unnamed_series.png.webp)

`ignore_index=True`는 모든 이름 참조를 삭제합니다.

```ipython
In [22]: result = pd.concat([df1, s1], axis=1, ignore_index=True)

In [23]: result
Out[23]: 
    0   1   2   3   4
0  A0  B0  C0  D0  X0
1  A1  B1  C1  D1  X1
2  A2  B2  C2  D2  X2
3  A3  B3  C3  D3  X3
```

```ipython

```

![../../../../pandas/_images/merging_concat_series_ignore_index.png.webp](../../../pandas/_images/merging_concat_series_ignore_index.png.webp)

### 결과의 `keys`

`keys` 인수는 결과 인덱스나 열에 축 레벨을 하나 더 추가해([`MultiIndex`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.html#pandas.MultiIndex "(pandasref에서)")를 만들어) 특정 키를 각각의 원래 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")과 연관시킵니다.

```ipython
In [24]: result = pd.concat(frames, keys=["x", "y", "z"])

In [25]: result
Out[25]: 
        A    B    C    D
x 0    A0   B0   C0   D0
  1    A1   B1   C1   D1
  2    A2   B2   C2   D2
  3    A3   B3   C3   D3
y 4    A4   B4   C4   D4
  5    A5   B5   C5   D5
  6    A6   B6   C6   D6
  7    A7   B7   C7   D7
z 8    A8   B8   C8   D8
  9    A9   B9   C9   D9
  10  A10  B10  C10  D10
  11  A11  B11  C11  D11

In [26]: result.loc["y"]
Out[26]: 
    A   B   C   D
4  A4  B4  C4  D4
5  A5  B5  C5  D5
6  A6  B6  C6  D6
7  A7  B7  C7  D7
```

```ipython

```

![../../../../pandas/_images/merging_concat_keys.png.webp](../../../pandas/_images/merging_concat_keys.png.webp)

기존 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")에 기반해 새 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")을 만들 때 `keys` 인수로 열 이름을 재정의할 수 있습니다.

```ipython
In [27]: s3 = pd.Series([0, 1, 2, 3], name="foo")

In [28]: s4 = pd.Series([0, 1, 2, 3])

In [29]: s5 = pd.Series([0, 1, 4, 5])

In [30]: pd.concat([s3, s4, s5], axis=1)
Out[30]: 
   foo  0  1
0    0  0  0
1    1  1  1
2    2  2  4
3    3  3  5

In [31]: pd.concat([s3, s4, s5], axis=1, keys=["red", "blue", "yellow"])
Out[31]: 
   red  blue  yellow
0    0     0       0
1    1     1       1
2    2     2       4
3    3     3       5
```

[`concat()`](https://pandas.pydata.org/docs/reference/api/pandas.concat.html#pandas.concat "(pandasref에서)")에 딕셔너리를 전달할 수도 있으며, 이 경우 다른 `keys` 인수를 지정하지 않는 한 딕셔너리 키가 `keys` 인수로 사용됩니다.

```ipython
In [32]: pieces = {"x": df1, "y": df2, "z": df3}

In [33]: result = pd.concat(pieces)

In [34]: result
Out[34]: 
        A    B    C    D
x 0    A0   B0   C0   D0
  1    A1   B1   C1   D1
  2    A2   B2   C2   D2
  3    A3   B3   C3   D3
y 4    A4   B4   C4   D4
  5    A5   B5   C5   D5
  6    A6   B6   C6   D6
  7    A7   B7   C7   D7
z 8    A8   B8   C8   D8
  9    A9   B9   C9   D9
  10  A10  B10  C10  D10
  11  A11  B11  C11  D11
```

```ipython

```

![../../../../pandas/_images/merging_concat_dict.png.webp](../../../pandas/_images/merging_concat_dict.png.webp)

```ipython
In [35]: result = pd.concat(pieces, keys=["z", "y"])

In [36]: result
Out[36]: 
        A    B    C    D
z 8    A8   B8   C8   D8
  9    A9   B9   C9   D9
  10  A10  B10  C10  D10
  11  A11  B11  C11  D11
y 4    A4   B4   C4   D4
  5    A5   B5   C5   D5
  6    A6   B6   C6   D6
  7    A7   B7   C7   D7
```

```ipython

```

![../../../../pandas/_images/merging_concat_dict_keys.png.webp](../../../pandas/_images/merging_concat_dict_keys.png.webp)

만들어진 [`MultiIndex`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.html#pandas.MultiIndex "(pandasref에서)")의 레벨은 전달한 키와 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 조각의 인덱스로 구성됩니다.

```ipython
In [37]: result.index.levels
Out[37]: FrozenList([['z', 'y'], [4, 5, 6, 7, 8, 9, 10, 11]])
```

`levels` 인수를 사용하면 `keys`와 연관된 결과 레벨을 지정할 수 있습니다.

```ipython
In [38]: result = pd.concat(
   ....:     pieces, keys=["x", "y", "z"], levels=[["z", "y", "x", "w"]], names=["group_key"]
   ....: )
   ....: 

In [39]: result
Out[39]: 
                A    B    C    D
group_key                       
x         0    A0   B0   C0   D0
          1    A1   B1   C1   D1
          2    A2   B2   C2   D2
          3    A3   B3   C3   D3
y         4    A4   B4   C4   D4
          5    A5   B5   C5   D5
          6    A6   B6   C6   D6
          7    A7   B7   C7   D7
z         8    A8   B8   C8   D8
          9    A9   B9   C9   D9
          10  A10  B10  C10  D10
          11  A11  B11  C11  D11
```

```ipython

```

![../../../../pandas/_images/merging_concat_dict_keys_names.png.webp](../../../pandas/_images/merging_concat_dict_keys_names.png.webp)

```ipython
In [40]: result.index.levels
Out[40]: FrozenList([['z', 'y', 'x', 'w'], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]])
```

### [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에 행 덧붙이기

[`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에 단일 행으로 덧붙이려는 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")가 있다면, 행을 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")으로 변환하고 [`concat()`](https://pandas.pydata.org/docs/reference/api/pandas.concat.html#pandas.concat "(pandasref에서)")을 사용하면 됩니다.

```ipython
In [41]: s2 = pd.Series(["X0", "X1", "X2", "X3"], index=["A", "B", "C", "D"])

In [42]: result = pd.concat([df1, s2.to_frame().T], ignore_index=True)

In [43]: result
Out[43]: 
    A   B   C   D
0  A0  B0  C0  D0
1  A1  B1  C1  D1
2  A2  B2  C2  D2
3  A3  B3  C3  D3
4  X0  X1  X2  X3
```

```ipython

```

![../../../../pandas/_images/merging_append_series_as_row.png.webp](../../../pandas/_images/merging_append_series_as_row.png.webp)

## [`merge()`](https://pandas.pydata.org/docs/reference/api/pandas.merge.html#pandas.merge "(pandasref에서)")

[`merge()`](https://pandas.pydata.org/docs/reference/api/pandas.merge.html#pandas.merge "(pandasref에서)")는 SQL 같은 관계형 데이터베이스와 비슷한 조인 연산을 수행합니다. SQL에는 익숙하지만 pandas는 처음인 사용자는 [SQL과의 비교](../getting_started/comparison/comparison_with_sql.md#compare-with-sql-join)를 참고할 수 있습니다.

### 병합 유형

[`merge()`](https://pandas.pydata.org/docs/reference/api/pandas.merge.html#pandas.merge "(pandasref에서)")는 일반적인 SQL 방식 조인 연산을 구현합니다.

- **일대일**: 고유한 값을 담고 있어야 하는 인덱스를 기준으로 두 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 객체를 조인합니다.
- **다대일**: 고유한 인덱스를 다른 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 하나 이상의 열에 조인합니다.
- **다대다**: 열과 열을 조인합니다.

참고

열과 열을 조인할 때(다대다 조인일 수 있음) 전달한 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 객체의 인덱스는 **버려집니다**.

**다대다** 조인에서 키 조합이 두 테이블 모두에 두 번 이상 나타나면 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에는 연관된 데이터의 **데카르트 곱**이 들어갑니다.

```ipython
In [44]: left = pd.DataFrame(
   ....:     {
   ....:         "key": ["K0", "K1", "K2", "K3"],
   ....:         "A": ["A0", "A1", "A2", "A3"],
   ....:         "B": ["B0", "B1", "B2", "B3"],
   ....:     }
   ....: )
   ....: 

In [45]: right = pd.DataFrame(
   ....:     {
   ....:         "key": ["K0", "K1", "K2", "K3"],
   ....:         "C": ["C0", "C1", "C2", "C3"],
   ....:         "D": ["D0", "D1", "D2", "D3"],
   ....:     }
   ....: )
   ....: 

In [46]: result = pd.merge(left, right, on="key")

In [47]: result
Out[47]: 
  key   A   B   C   D
0  K0  A0  B0  C0  D0
1  K1  A1  B1  C1  D1
2  K2  A2  B2  C2  D2
3  K3  A3  B3  C3  D3
```

```ipython

```

![../../../../pandas/_images/merging_merge_on_key.png.webp](../../../pandas/_images/merging_merge_on_key.png.webp)

[`merge()`](https://pandas.pydata.org/docs/reference/api/pandas.merge.html#pandas.merge "(pandasref에서)")의 `how` 인수는 결과 테이블에 어떤 키가 포함될지 지정합니다. 키 조합이 왼쪽이나 오른쪽 테이블에 **나타나지 않으면** 조인된 테이블의 값은 `NA`가 됩니다. `how` 옵션과 이에 해당하는 SQL 이름을 요약하면 다음과 같습니다.

| 병합 방법 | SQL 조인 이름 | 설명 |
| --- | --- | --- |
| `left` | `LEFT OUTER JOIN` | 왼쪽 프레임의 키만 사용 |
| `right` | `RIGHT OUTER JOIN` | 오른쪽 프레임의 키만 사용 |
| `outer` | `FULL OUTER JOIN` | 두 프레임 키의 합집합 사용 |
| `inner` | `INNER JOIN` | 두 프레임 키의 교집합 사용 |
| `cross` | `CROSS JOIN` | 두 프레임 행의 데카르트 곱 생성 |

```ipython
In [48]: left = pd.DataFrame(
   ....:    {
   ....:       "key1": ["K0", "K0", "K1", "K2"],
   ....:       "key2": ["K0", "K1", "K0", "K1"],
   ....:       "A": ["A0", "A1", "A2", "A3"],
   ....:       "B": ["B0", "B1", "B2", "B3"],
   ....:    }
   ....: )
   ....: 

In [49]: right = pd.DataFrame(
   ....:    {
   ....:       "key1": ["K0", "K1", "K1", "K2"],
   ....:       "key2": ["K0", "K0", "K0", "K0"],
   ....:       "C": ["C0", "C1", "C2", "C3"],
   ....:       "D": ["D0", "D1", "D2", "D3"],
   ....:    }
   ....: )
   ....: 

In [50]: result = pd.merge(left, right, how="left", on=["key1", "key2"])

In [51]: result
Out[51]: 
  key1 key2   A   B    C    D
0   K0   K0  A0  B0   C0   D0
1   K0   K1  A1  B1  NaN  NaN
2   K1   K0  A2  B2   C1   D1
3   K1   K0  A2  B2   C2   D2
4   K2   K1  A3  B3  NaN  NaN
```

```ipython

```

![../../../../pandas/_images/merging_merge_on_key_left.png.webp](../../../pandas/_images/merging_merge_on_key_left.png.webp)

```ipython
In [52]: result = pd.merge(left, right, how="right", on=["key1", "key2"])

In [53]: result
Out[53]: 
  key1 key2    A    B   C   D
0   K0   K0   A0   B0  C0  D0
1   K1   K0   A2   B2  C1  D1
2   K1   K0   A2   B2  C2  D2
3   K2   K0  NaN  NaN  C3  D3
```

```ipython

```

![../../../../pandas/_images/merging_merge_on_key_right.png.webp](../../../pandas/_images/merging_merge_on_key_right.png.webp)

```ipython
In [54]: result = pd.merge(left, right, how="outer", on=["key1", "key2"])

In [55]: result
Out[55]: 
  key1 key2    A    B    C    D
0   K0   K0   A0   B0   C0   D0
1   K0   K1   A1   B1  NaN  NaN
2   K1   K0   A2   B2   C1   D1
3   K1   K0   A2   B2   C2   D2
4   K2   K0  NaN  NaN   C3   D3
5   K2   K1   A3   B3  NaN  NaN
```

```ipython

```

![../../../../pandas/_images/merging_merge_on_key_outer.png.webp](../../../pandas/_images/merging_merge_on_key_outer.png.webp)

```ipython
In [56]: result = pd.merge(left, right, how="inner", on=["key1", "key2"])

In [57]: result
Out[57]: 
  key1 key2   A   B   C   D
0   K0   K0  A0  B0  C0  D0
1   K1   K0  A2  B2  C1  D1
2   K1   K0  A2  B2  C2  D2
```

```ipython

```

![../../../../pandas/_images/merging_merge_on_key_inner.png.webp](../../../pandas/_images/merging_merge_on_key_inner.png.webp)

```ipython
In [58]: result = pd.merge(left, right, how="cross")

In [59]: result
Out[59]: 
   key1_x key2_x   A   B key1_y key2_y   C   D
0      K0     K0  A0  B0     K0     K0  C0  D0
1      K0     K0  A0  B0     K1     K0  C1  D1
2      K0     K0  A0  B0     K1     K0  C2  D2
3      K0     K0  A0  B0     K2     K0  C3  D3
4      K0     K1  A1  B1     K0     K0  C0  D0
..    ...    ...  ..  ..    ...    ...  ..  ..
11     K1     K0  A2  B2     K2     K0  C3  D3
12     K2     K1  A3  B3     K0     K0  C0  D0
13     K2     K1  A3  B3     K1     K0  C1  D1
14     K2     K1  A3  B3     K1     K0  C2  D2
15     K2     K1  A3  B3     K2     K0  C3  D3

[16 rows x 8 columns]
```

```ipython

```

![../../../../pandas/_images/merging_merge_cross.png.webp](../../../pandas/_images/merging_merge_cross.png.webp)

[`MultiIndex`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.html#pandas.MultiIndex "(pandasref에서)")의 이름이 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 열에 해당하면, [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")와 [`MultiIndex`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.html#pandas.MultiIndex "(pandasref에서)")가 있는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")을 병합할 수 있습니다. 병합하기 전에 [`Series.reset_index()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.reset_index.html#pandas.Series.reset_index "(pandasref에서)")를 사용해 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")를 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")으로 변환할 수도 있습니다.

```ipython
In [60]: df = pd.DataFrame({"Let": ["A", "B", "C"], "Num": [1, 2, 3]})

In [61]: df
Out[61]: 
  Let  Num
0   A    1
1   B    2
2   C    3

In [62]: ser = pd.Series(
   ....:     ["a", "b", "c", "d", "e", "f"],
   ....:     index=pd.MultiIndex.from_arrays(
   ....:         [["A", "B", "C"] * 2, [1, 2, 3, 4, 5, 6]], names=["Let", "Num"]
   ....:     ),
   ....: )
   ....: 

In [63]: ser
Out[63]: 
Let  Num
A    1      a
B    2      b
C    3      c
A    4      d
B    5      e
C    6      f
dtype: str

In [64]: pd.merge(df, ser.reset_index(), on=["Let", "Num"])
Out[64]: 
  Let  Num  0
0   A    1  a
1   B    2  b
2   C    3  c
```

[`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에 중복된 조인 키가 있는 외부 조인 수행하기:

```ipython
In [65]: left = pd.DataFrame({"A": [1, 2], "B": [2, 2]})

In [66]: right = pd.DataFrame({"A": [4, 5, 6], "B": [2, 2, 2]})

In [67]: result = pd.merge(left, right, on="B", how="outer")

In [68]: result
Out[68]: 
   A_x  B  A_y
0    1  2    4
1    1  2    5
2    1  2    6
3    2  2    4
4    2  2    5
5    2  2    6
```

```ipython

```

![../../../../pandas/_images/merging_merge_on_key_dup.png.webp](../../../pandas/_images/merging_merge_on_key_dup.png.webp)

경고

중복된 키로 병합하면 결과의 차원이 크게 늘어나 메모리 오버플로가 일어날 수 있습니다.

### 병합 키의 고유성

`validate` 인수는 병합 키의 고유성을 확인합니다. 키의 고유성은 병합 연산 전에 확인되므로 메모리 오버플로와 예상치 못한 키 중복을 막을 수 있습니다.

```ipython
In [69]: left = pd.DataFrame({"A": [1, 2], "B": [1, 2]})

In [70]: right = pd.DataFrame({"A": [4, 5, 6], "B": [2, 2, 2]})

In [71]: result = pd.merge(left, right, on="B", how="outer", validate="one_to_one")
---------------------------------------------------------------------------
MergeError                                Traceback (most recent call last)
Cell In[71], line 1
----> 1 result = pd.merge(left, right, on="B", how="outer", validate="one_to_one")

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/reshape/merge.py:391, in merge(left, right, how, on, left_on, right_on, left_index, right_index, sort, suffixes, copy, indicator, validate)
    377     return _cross_merge(
    378         left_df,
    379         right_df,
   (...)    388         validate=validate,
    389     )
    390 else:
--> 391     op = _MergeOperation(
    392         left_df,
    393         right_df,
    394         how=how,
    395         on=on,
    396         left_on=left_on,
    397         right_on=right_on,
    398         left_index=left_index,
    399         right_index=right_index,
    400         sort=sort,
    401         suffixes=suffixes,
    402         indicator=indicator,
    403         validate=validate,
    404     )
    405     return op.get_result()

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/reshape/merge.py:1033, in _MergeOperation.__init__(self, left, right, how, on, left_on, right_on, left_index, right_index, sort, suffixes, indicator, validate)
   1029 # If argument passed to validate,
   1030 # check if columns specified as unique
   1031 # are in fact unique.
   1032 if validate is not None:
-> 1033     self._validate_validate_kwd(validate)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/reshape/merge.py:2014, in _MergeOperation._validate_validate_kwd(self, validate)
   2009         raise MergeError(
   2010             "Merge keys are not unique in left dataset; not a one-to-one merge"
   2011             f"{left_error_msg(left_join_index)}"
   2012         )
   2013     if not right_unique:
-> 2014         raise MergeError(
   2015             "Merge keys are not unique in right dataset; not a one-to-one merge"
   2016             f"{right_error_msg(right_join_index)}"
   2017         )
   2019 elif validate in ["one_to_many", "1:m"]:
   2020     if not left_unique:

MergeError: Merge keys are not unique in right dataset; not a one-to-one merge
Duplicates in right:
  B
 2
 2 ...
```

오른쪽 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 중복은 알고 있지만 왼쪽 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에 중복이 없음을 보장하고 싶다면, 대신 `validate='one_to_many'` 인수를 사용할 수 있으며 이때는 예외가 발생하지 않습니다.

```ipython
In [72]: pd.merge(left, right, on="B", how="outer", validate="one_to_many")
Out[72]: 
   A_x  B  A_y
0    1  1  NaN
1    2  2  4.0
2    2  2  5.0
3    2  2  6.0
```

### 병합 결과 표시자

[`merge()`](https://pandas.pydata.org/docs/reference/api/pandas.merge.html#pandas.merge "(pandasref에서)")는 `indicator` 인수를 받습니다. `True`이면 다음 값을 갖는 `_merge`라는 Categorical 타입 열이 출력 객체에 추가됩니다.

> | 관측값의 출처 | `_merge` 값 |
> | --- | --- |
> | 병합 키가 `'left'` 프레임에만 있음 | `left_only` |
> | 병합 키가 `'right'` 프레임에만 있음 | `right_only` |
> | 병합 키가 두 프레임 모두에 있음 | `both` |

```ipython
In [73]: df1 = pd.DataFrame({"col1": [0, 1], "col_left": ["a", "b"]})

In [74]: df2 = pd.DataFrame({"col1": [1, 2, 2], "col_right": [2, 2, 2]})

In [75]: pd.merge(df1, df2, on="col1", how="outer", indicator=True)
Out[75]: 
   col1 col_left  col_right      _merge
0     0        a        NaN   left_only
1     1        b        2.0        both
2     2      NaN        2.0  right_only
3     2      NaN        2.0  right_only
```

`indicator`에 문자열 인수를 지정하면 그 값을 표시자 열의 이름으로 사용합니다.

```ipython
In [76]: pd.merge(df1, df2, on="col1", how="outer", indicator="indicator_column")
Out[76]: 
   col1 col_left  col_right indicator_column
0     0        a        NaN        left_only
1     1        b        2.0             both
2     2      NaN        2.0       right_only
3     2      NaN        2.0       right_only
```

### 겹치는 값 열

병합의 `suffixes` 인수는 입력 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에서 겹치는 열 이름에 덧붙여 결과 열을 구별할 문자열의 튜플이나 리스트를 받습니다.

```ipython
In [77]: left = pd.DataFrame({"k": ["K0", "K1", "K2"], "v": [1, 2, 3]})

In [78]: right = pd.DataFrame({"k": ["K0", "K0", "K3"], "v": [4, 5, 6]})

In [79]: result = pd.merge(left, right, on="k")

In [80]: result
Out[80]: 
    k  v_x  v_y
0  K0    1    4
1  K0    1    5
```

```ipython

```

![../../../../pandas/_images/merging_merge_overlapped.png.webp](../../../pandas/_images/merging_merge_overlapped.png.webp)

```ipython
In [81]: result = pd.merge(left, right, on="k", suffixes=("_l", "_r"))

In [82]: result
Out[82]: 
    k  v_l  v_r
0  K0    1    4
1  K0    1    5
```

```ipython

```

![../../../../pandas/_images/merging_merge_overlapped_suffix.png.webp](../../../pandas/_images/merging_merge_overlapped_suffix.png.webp)

## [`DataFrame.join()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.join.html#pandas.DataFrame.join "(pandasref에서)")

[`DataFrame.join()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.join.html#pandas.DataFrame.join "(pandasref에서)")은 서로 다르게 인덱싱되었을 수 있는 여러 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 열을 하나의 결과 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")으로 결합합니다.

```ipython
In [83]: left = pd.DataFrame(
   ....:     {"A": ["A0", "A1", "A2"], "B": ["B0", "B1", "B2"]}, index=["K0", "K1", "K2"]
   ....: )
   ....: 

In [84]: right = pd.DataFrame(
   ....:     {"C": ["C0", "C2", "C3"], "D": ["D0", "D2", "D3"]}, index=["K0", "K2", "K3"]
   ....: )
   ....: 

In [85]: result = left.join(right)

In [86]: result
Out[86]: 
     A   B    C    D
K0  A0  B0   C0   D0
K1  A1  B1  NaN  NaN
K2  A2  B2   C2   D2
```

```ipython

```

![../../../../pandas/_images/merging_join.png.webp](../../../pandas/_images/merging_join.png.webp)

```ipython
In [87]: result = left.join(right, how="outer")

In [88]: result
Out[88]: 
      A    B    C    D
K0   A0   B0   C0   D0
K1   A1   B1  NaN  NaN
K2   A2   B2   C2   D2
K3  NaN  NaN   C3   D3
```

```ipython

```

![../../../../pandas/_images/merging_join_outer.png.webp](../../../pandas/_images/merging_join_outer.png.webp)

```ipython
In [89]: result = left.join(right, how="inner")

In [90]: result
Out[90]: 
     A   B   C   D
K0  A0  B0  C0  D0
K2  A2  B2  C2  D2
```

```ipython

```

![../../../../pandas/_images/merging_join_inner.png.webp](../../../pandas/_images/merging_join_inner.png.webp)

[`DataFrame.join()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.join.html#pandas.DataFrame.join "(pandasref에서)")은 전달한 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")을 정렬할 기준이 되는 열 이름 하나 또는 여러 개를 나타내는 선택적 `on` 인수를 받습니다.

```ipython
In [91]: left = pd.DataFrame(
   ....:     {
   ....:         "A": ["A0", "A1", "A2", "A3"],
   ....:         "B": ["B0", "B1", "B2", "B3"],
   ....:         "key": ["K0", "K1", "K0", "K1"],
   ....:     }
   ....: )
   ....: 

In [92]: right = pd.DataFrame({"C": ["C0", "C1"], "D": ["D0", "D1"]}, index=["K0", "K1"])

In [93]: result = left.join(right, on="key")

In [94]: result
Out[94]: 
    A   B key   C   D
0  A0  B0  K0  C0  D0
1  A1  B1  K1  C1  D1
2  A2  B2  K0  C0  D0
3  A3  B3  K1  C1  D1
```

```ipython

```

![../../../../pandas/_images/merging_join_key_columns.png.webp](../../../pandas/_images/merging_join_key_columns.png.webp)

```ipython
In [95]: result = pd.merge(
   ....:     left, right, left_on="key", right_index=True, how="left", sort=False
   ....: )
   ....: 

In [96]: result
Out[96]: 
    A   B key   C   D
0  A0  B0  K0  C0  D0
1  A1  B1  K1  C1  D1
2  A2  B2  K0  C0  D0
3  A3  B3  K1  C1  D1
```

```ipython

```

![../../../../pandas/_images/merging_merge_key_columns.png.webp](../../../pandas/_images/merging_merge_key_columns.png.webp)

여러 키로 조인하려면 전달한 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에 [`MultiIndex`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.html#pandas.MultiIndex "(pandasref에서)")가 있어야 합니다.

```ipython
In [97]: left = pd.DataFrame(
   ....:     {
   ....:         "A": ["A0", "A1", "A2", "A3"],
   ....:         "B": ["B0", "B1", "B2", "B3"],
   ....:         "key1": ["K0", "K0", "K1", "K2"],
   ....:         "key2": ["K0", "K1", "K0", "K1"],
   ....:     }
   ....: )
   ....: 

In [98]: index = pd.MultiIndex.from_tuples(
   ....:     [("K0", "K0"), ("K1", "K0"), ("K2", "K0"), ("K2", "K1")]
   ....: )
   ....: 

In [99]: right = pd.DataFrame(
   ....:     {"C": ["C0", "C1", "C2", "C3"], "D": ["D0", "D1", "D2", "D3"]}, index=index
   ....: )
   ....: 

In [100]: result = left.join(right, on=["key1", "key2"])

In [101]: result
Out[101]: 
    A   B key1 key2    C    D
0  A0  B0   K0   K0   C0   D0
1  A1  B1   K0   K1  NaN  NaN
2  A2  B2   K1   K0   C1   D1
3  A3  B3   K2   K1   C3   D3
```

```ipython

```

![../../../../pandas/_images/merging_join_multikeys.png.webp](../../../pandas/_images/merging_join_multikeys.png.webp)

[`DataFrame.join`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.join.html#pandas.DataFrame.join "(pandasref에서)")의 기본 동작은 호출하는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에 있는 키만 사용하는 왼쪽 조인을 수행하는 것입니다. 다른 조인 유형은 `how`로 지정할 수 있습니다.

```ipython
In [102]: result = left.join(right, on=["key1", "key2"], how="inner")

In [103]: result
Out[103]: 
    A   B key1 key2   C   D
0  A0  B0   K0   K0  C0  D0
2  A2  B2   K1   K0  C1  D1
3  A3  B3   K2   K1  C3  D3
```

```ipython

```

![../../../../pandas/_images/merging_join_multikeys_inner.png.webp](../../../pandas/_images/merging_join_multikeys_inner.png.webp)

### 단일 Index를 MultiIndex에 조인하기

[`Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html#pandas.Index "(pandasref에서)")가 있는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")을 [`MultiIndex`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.html#pandas.MultiIndex "(pandasref에서)")가 있는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에 한 레벨을 기준으로 조인할 수 있습니다. [`Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html#pandas.Index "(pandasref에서)")의 `name`은 [`MultiIndex`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.html#pandas.MultiIndex "(pandasref에서)")의 레벨 이름과 맞춰집니다.

```ipython
In [104]: left = pd.DataFrame(
   .....:     {"A": ["A0", "A1", "A2"], "B": ["B0", "B1", "B2"]},
   .....:     index=pd.Index(["K0", "K1", "K2"], name="key"),
   .....: )
   .....: 

In [105]: index = pd.MultiIndex.from_tuples(
   .....:     [("K0", "Y0"), ("K1", "Y1"), ("K2", "Y2"), ("K2", "Y3")],
   .....:     names=["key", "Y"],
   .....: )
   .....: 

In [106]: right = pd.DataFrame(
   .....:     {"C": ["C0", "C1", "C2", "C3"], "D": ["D0", "D1", "D2", "D3"]},
   .....:     index=index,
   .....: )
   .....: 

In [107]: result = left.join(right, how="inner")

In [108]: result
Out[108]: 
         A   B   C   D
key Y                 
K0  Y0  A0  B0  C0  D0
K1  Y1  A1  B1  C1  D1
K2  Y2  A2  B2  C2  D2
    Y3  A2  B2  C3  D3
```

```ipython

```

![../../../../pandas/_images/merging_join_multiindex_inner.png.webp](../../../pandas/_images/merging_join_multiindex_inner.png.webp)

### 두 [`MultiIndex`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.html#pandas.MultiIndex "(pandasref에서)")로 조인하기

입력 인수의 [`MultiIndex`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.html#pandas.MultiIndex "(pandasref에서)")는 조인에 완전히 사용되어야 하며, 왼쪽 인수의 인덱스의 부분 집합이어야 합니다.

```ipython
In [109]: leftindex = pd.MultiIndex.from_product(
   .....:     [list("abc"), list("xy"), [1, 2]], names=["abc", "xy", "num"]
   .....: )
   .....: 

In [110]: left = pd.DataFrame({"v1": range(12)}, index=leftindex)

In [111]: left
Out[111]: 
            v1
abc xy num    
a   x  1     0
       2     1
    y  1     2
       2     3
b   x  1     4
       2     5
    y  1     6
       2     7
c   x  1     8
       2     9
    y  1    10
       2    11

In [112]: rightindex = pd.MultiIndex.from_product(
   .....:     [list("abc"), list("xy")], names=["abc", "xy"]
   .....: )
   .....: 

In [113]: right = pd.DataFrame({"v2": [100 * i for i in range(1, 7)]}, index=rightindex)

In [114]: right
Out[114]: 
         v2
abc xy     
a   x   100
    y   200
b   x   300
    y   400
c   x   500
    y   600

In [115]: left.join(right, on=["abc", "xy"], how="inner")
Out[115]: 
            v1   v2
abc xy num         
a   x  1     0  100
       2     1  100
    y  1     2  200
       2     3  200
b   x  1     4  300
       2     5  300
    y  1     6  400
       2     7  400
c   x  1     8  500
       2     9  500
    y  1    10  600
       2    11  600
```

```ipython
In [116]: leftindex = pd.MultiIndex.from_tuples(
   .....:     [("K0", "X0"), ("K0", "X1"), ("K1", "X2")], names=["key", "X"]
   .....: )
   .....: 

In [117]: left = pd.DataFrame(
   .....:     {"A": ["A0", "A1", "A2"], "B": ["B0", "B1", "B2"]}, index=leftindex
   .....: )
   .....: 

In [118]: rightindex = pd.MultiIndex.from_tuples(
   .....:     [("K0", "Y0"), ("K1", "Y1"), ("K2", "Y2"), ("K2", "Y3")], names=["key", "Y"]
   .....: )
   .....: 

In [119]: right = pd.DataFrame(
   .....:     {"C": ["C0", "C1", "C2", "C3"], "D": ["D0", "D1", "D2", "D3"]}, index=rightindex
   .....: )
   .....: 

In [120]: result = pd.merge(
   .....:     left.reset_index(), right.reset_index(), on=["key"], how="inner"
   .....: ).set_index(["key", "X", "Y"])
   .....: 

In [121]: result
Out[121]: 
            A   B   C   D
key X  Y                 
K0  X0 Y0  A0  B0  C0  D0
    X1 Y0  A1  B1  C0  D0
K1  X2 Y1  A2  B2  C1  D1
```

```ipython

```

![../../../../pandas/_images/merging_merge_two_multiindex.png.webp](../../../pandas/_images/merging_merge_two_multiindex.png.webp)

### 열과 인덱스 레벨의 조합으로 병합하기

`on`, `left_on`, `right_on` 매개변수로 전달한 문자열은 열 이름이나 인덱스 레벨 이름을 가리킬 수 있습니다. 이를 통해 인덱스를 재설정하지 않고도 인덱스 레벨과 열의 조합으로 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 인스턴스를 병합할 수 있습니다.

```ipython
In [122]: left_index = pd.Index(["K0", "K0", "K1", "K2"], name="key1")

In [123]: left = pd.DataFrame(
   .....:     {
   .....:         "A": ["A0", "A1", "A2", "A3"],
   .....:         "B": ["B0", "B1", "B2", "B3"],
   .....:         "key2": ["K0", "K1", "K0", "K1"],
   .....:     },
   .....:     index=left_index,
   .....: )
   .....: 

In [124]: right_index = pd.Index(["K0", "K1", "K2", "K2"], name="key1")

In [125]: right = pd.DataFrame(
   .....:     {
   .....:         "C": ["C0", "C1", "C2", "C3"],
   .....:         "D": ["D0", "D1", "D2", "D3"],
   .....:         "key2": ["K0", "K0", "K0", "K1"],
   .....:     },
   .....:     index=right_index,
   .....: )
   .....: 

In [126]: result = left.merge(right, on=["key1", "key2"])

In [127]: result
Out[127]: 
       A   B key2   C   D
key1                     
K0    A0  B0   K0  C0  D0
K1    A2  B2   K0  C1  D1
K2    A3  B3   K1  C3  D3
```

```ipython

```

![../../../../pandas/_images/merge_on_index_and_column.png.webp](../../../pandas/_images/merge_on_index_and_column.png.webp)

참고

두 인수 모두의 인덱스 레벨과 일치하는 문자열로 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")을 조인하면, 그 인덱스 레벨은 결과 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에서 인덱스 레벨로 보존됩니다.

참고

[`MultiIndex`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.html#pandas.MultiIndex "(pandasref에서)")의 일부 레벨만 사용해 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")을 조인하면 나머지 레벨은 결과 조인에서 삭제됩니다. 그 레벨을 보존하려면 조인하기 전에 해당 레벨 이름에 [`DataFrame.reset_index()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.reset_index.html#pandas.DataFrame.reset_index "(pandasref에서)")를 사용해 레벨을 열로 옮기세요.

### 여러 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 조인하기

[`join()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.join.html#pandas.DataFrame.join "(pandasref에서)")에 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 리스트나 튜플을 전달해 인덱스를 기준으로 함께 조인할 수도 있습니다.

```ipython
In [128]: right2 = pd.DataFrame({"v": [7, 8, 9]}, index=["K1", "K1", "K2"])

In [129]: result = left.join([right, right2])
```

```ipython

```

![../../../../pandas/_images/merging_join_multi_df.png.webp](../../../pandas/_images/merging_join_multi_df.png.webp)

### [`DataFrame.combine_first()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.combine_first.html#pandas.DataFrame.combine_first "(pandasref에서)")

[`DataFrame.combine_first()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.combine_first.html#pandas.DataFrame.combine_first "(pandasref에서)")는 한 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 결측값을 다른 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 해당 위치에 있는 결측이 아닌 값으로 갱신합니다.

```ipython
In [130]: df1 = pd.DataFrame(
   .....:     [[np.nan, 3.0, 5.0], [-4.6, np.nan, np.nan], [np.nan, 7.0, np.nan]]
   .....: )
   .....: 

In [131]: df2 = pd.DataFrame([[-42.6, np.nan, -8.2], [-5.0, 1.6, 4]], index=[1, 2])

In [132]: result = df1.combine_first(df2)

In [133]: result
Out[133]: 
     0    1    2
0  NaN  3.0  5.0
1 -4.6  NaN -8.2
2 -5.0  7.0  4.0
```

```ipython

```

![../../../../pandas/_images/merging_combine_first.png.webp](../../../pandas/_images/merging_combine_first.png.webp)

## [`merge_ordered()`](https://pandas.pydata.org/docs/reference/api/pandas.merge_ordered.html#pandas.merge_ordered "(pandasref에서)")

[`merge_ordered()`](https://pandas.pydata.org/docs/reference/api/pandas.merge_ordered.html#pandas.merge_ordered "(pandasref에서)")는 숫자나 시계열 데이터 같은 순서 있는 데이터를 결합하며, 선택적으로 `fill_method`를 사용해 결측 데이터를 채웁니다.

```ipython
In [134]: left = pd.DataFrame(
   .....:     {"k": ["K0", "K1", "K1", "K2"], "lv": [1, 2, 3, 4], "s": ["a", "b", "c", "d"]}
   .....: )
   .....: 

In [135]: right = pd.DataFrame({"k": ["K1", "K2", "K4"], "rv": [1, 2, 3]})

In [136]: pd.merge_ordered(left, right, fill_method="ffill", left_by="s")
Out[136]: 
     k   lv  s   rv
0   K0  1.0  a  NaN
1   K1  1.0  a  1.0
2   K2  1.0  a  2.0
3   K4  1.0  a  3.0
4   K1  2.0  b  1.0
5   K2  2.0  b  2.0
6   K4  2.0  b  3.0
7   K1  3.0  c  1.0
8   K2  3.0  c  2.0
9   K4  3.0  c  3.0
10  K1  NaN  d  1.0
11  K2  4.0  d  2.0
12  K4  4.0  d  3.0
```

## [`merge_asof()`](https://pandas.pydata.org/docs/reference/api/pandas.merge_asof.html#pandas.merge_asof "(pandasref에서)")

[`merge_asof()`](https://pandas.pydata.org/docs/reference/api/pandas.merge_asof.html#pandas.merge_asof "(pandasref에서)")는 같은 키가 아니라 가장 가까운 키로 맞춘다는 점을 제외하면 순서 있는 왼쪽 조인과 비슷합니다. `left` [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 각 행에 대해, `right` [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에서 `on` 키가 왼쪽의 키보다 작거나 같은 마지막 행을 선택합니다. 두 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 모두 키로 정렬되어 있어야 합니다.

선택적으로 [`merge_asof()`](https://pandas.pydata.org/docs/reference/api/pandas.merge_asof.html#pandas.merge_asof "(pandasref에서)")는 `on` 키의 가장 가까운 일치에 더해 `by` 키를 맞춰 그룹별 병합을 수행할 수 있습니다.

```ipython
In [137]: trades = pd.DataFrame(
   .....:     {
   .....:         "time": pd.to_datetime(
   .....:             [
   .....:                 "20160525 13:30:00.023",
   .....:                 "20160525 13:30:00.038",
   .....:                 "20160525 13:30:00.048",
   .....:                 "20160525 13:30:00.048",
   .....:                 "20160525 13:30:00.048",
   .....:             ]
   .....:         ),
   .....:         "ticker": ["MSFT", "MSFT", "GOOG", "GOOG", "AAPL"],
   .....:         "price": [51.95, 51.95, 720.77, 720.92, 98.00],
   .....:         "quantity": [75, 155, 100, 100, 100],
   .....:     },
   .....:     columns=["time", "ticker", "price", "quantity"],
   .....: )
   .....: 

In [138]: quotes = pd.DataFrame(
   .....:     {
   .....:         "time": pd.to_datetime(
   .....:             [
   .....:                 "20160525 13:30:00.023",
   .....:                 "20160525 13:30:00.023",
   .....:                 "20160525 13:30:00.030",
   .....:                 "20160525 13:30:00.041",
   .....:                 "20160525 13:30:00.048",
   .....:                 "20160525 13:30:00.049",
   .....:                 "20160525 13:30:00.072",
   .....:                 "20160525 13:30:00.075",
   .....:             ]
   .....:         ),
   .....:         "ticker": ["GOOG", "MSFT", "MSFT", "MSFT", "GOOG", "AAPL", "GOOG", "MSFT"],
   .....:         "bid": [720.50, 51.95, 51.97, 51.99, 720.50, 97.99, 720.50, 52.01],
   .....:         "ask": [720.93, 51.96, 51.98, 52.00, 720.93, 98.01, 720.88, 52.03],
   .....:     },
   .....:     columns=["time", "ticker", "bid", "ask"],
   .....: )
   .....: 

In [139]: trades
Out[139]: 
                     time ticker   price  quantity
0 2016-05-25 13:30:00.023   MSFT   51.95        75
1 2016-05-25 13:30:00.038   MSFT   51.95       155
2 2016-05-25 13:30:00.048   GOOG  720.77       100
3 2016-05-25 13:30:00.048   GOOG  720.92       100
4 2016-05-25 13:30:00.048   AAPL   98.00       100

In [140]: quotes
Out[140]: 
                     time ticker     bid     ask
0 2016-05-25 13:30:00.023   GOOG  720.50  720.93
1 2016-05-25 13:30:00.023   MSFT   51.95   51.96
2 2016-05-25 13:30:00.030   MSFT   51.97   51.98
3 2016-05-25 13:30:00.041   MSFT   51.99   52.00
4 2016-05-25 13:30:00.048   GOOG  720.50  720.93
5 2016-05-25 13:30:00.049   AAPL   97.99   98.01
6 2016-05-25 13:30:00.072   GOOG  720.50  720.88
7 2016-05-25 13:30:00.075   MSFT   52.01   52.03

In [141]: pd.merge_asof(trades, quotes, on="time", by="ticker")
Out[141]: 
                     time ticker   price  quantity     bid     ask
0 2016-05-25 13:30:00.023   MSFT   51.95        75   51.95   51.96
1 2016-05-25 13:30:00.038   MSFT   51.95       155   51.97   51.98
2 2016-05-25 13:30:00.048   GOOG  720.77       100  720.50  720.93
3 2016-05-25 13:30:00.048   GOOG  720.92       100  720.50  720.93
4 2016-05-25 13:30:00.048   AAPL   98.00       100     NaN     NaN
```

호가 시각과 거래 시각의 차이가 `2ms` 이내인 [`merge_asof()`](https://pandas.pydata.org/docs/reference/api/pandas.merge_asof.html#pandas.merge_asof "(pandasref에서)")입니다.

```ipython
In [142]: pd.merge_asof(trades, quotes, on="time", by="ticker", tolerance=pd.Timedelta("2ms"))
Out[142]: 
                     time ticker   price  quantity     bid     ask
0 2016-05-25 13:30:00.023   MSFT   51.95        75   51.95   51.96
1 2016-05-25 13:30:00.038   MSFT   51.95       155     NaN     NaN
2 2016-05-25 13:30:00.048   GOOG  720.77       100  720.50  720.93
3 2016-05-25 13:30:00.048   GOOG  720.92       100  720.50  720.93
4 2016-05-25 13:30:00.048   AAPL   98.00       100     NaN     NaN
```

호가 시각과 거래 시각의 차이가 `10ms` 이내이고 시각이 정확히 일치하는 것을 제외한 [`merge_asof()`](https://pandas.pydata.org/docs/reference/api/pandas.merge_asof.html#pandas.merge_asof "(pandasref에서)")입니다. (호가의) 정확한 일치를 제외하더라도 이전 호가는 그 시점까지 전파**된다는** 점에 유의하세요.

```ipython
In [143]: pd.merge_asof(
   .....:     trades,
   .....:     quotes,
   .....:     on="time",
   .....:     by="ticker",
   .....:     tolerance=pd.Timedelta("10ms"),
   .....:     allow_exact_matches=False,
   .....: )
   .....: 
Out[143]: 
                     time ticker   price  quantity    bid    ask
0 2016-05-25 13:30:00.023   MSFT   51.95        75    NaN    NaN
1 2016-05-25 13:30:00.038   MSFT   51.95       155  51.97  51.98
2 2016-05-25 13:30:00.048   GOOG  720.77       100    NaN    NaN
3 2016-05-25 13:30:00.048   GOOG  720.92       100    NaN    NaN
4 2016-05-25 13:30:00.048   AAPL   98.00       100    NaN    NaN
```

## [`compare()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.compare.html#pandas.Series.compare "(pandasref에서)")

[`Series.compare()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.compare.html#pandas.Series.compare "(pandasref에서)")와 [`DataFrame.compare()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.compare.html#pandas.DataFrame.compare "(pandasref에서)") 메서드를 사용하면 각각 두 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 또는 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")를 비교하고 차이를 요약할 수 있습니다.

```ipython
In [144]: df = pd.DataFrame(
   .....:     {
   .....:         "col1": ["a", "a", "b", "b", "a"],
   .....:         "col2": [1.0, 2.0, 3.0, np.nan, 5.0],
   .....:         "col3": [1.0, 2.0, 3.0, 4.0, 5.0],
   .....:     },
   .....:     columns=["col1", "col2", "col3"],
   .....: )
   .....: 

In [145]: df
Out[145]: 
  col1  col2  col3
0    a   1.0   1.0
1    a   2.0   2.0
2    b   3.0   3.0
3    b   NaN   4.0
4    a   5.0   5.0

In [146]: df2 = df.copy()

In [147]: df2.loc[0, "col1"] = "c"

In [148]: df2.loc[2, "col3"] = 4.0

In [149]: df2
Out[149]: 
  col1  col2  col3
0    c   1.0   1.0
1    a   2.0   2.0
2    b   3.0   4.0
3    b   NaN   4.0
4    a   5.0   5.0

In [150]: df.compare(df2)
Out[150]: 
  col1       col3      
  self other self other
0    a     c  NaN   NaN
2  NaN   NaN  3.0   4.0
```

기본적으로 대응하는 두 값이 같으면 `NaN`으로 표시됩니다. 또한 행이나 열 전체의 값이 모두 같으면 그 행이나 열은 결과에서 생략됩니다. 나머지 차이는 열을 기준으로 정렬됩니다.

차이를 행으로 쌓습니다.

```ipython
In [151]: df.compare(df2, align_axis=0)
Out[151]: 
        col1  col3
0 self     a   NaN
  other    c   NaN
2 self   NaN   3.0
  other  NaN   4.0
```

`keep_shape=True`로 원래의 모든 행과 열을 유지합니다.

```ipython
In [152]: df.compare(df2, keep_shape=True)
Out[152]: 
  col1       col2       col3      
  self other self other self other
0    a     c  NaN   NaN  NaN   NaN
1  NaN   NaN  NaN   NaN  NaN   NaN
2  NaN   NaN  NaN   NaN  3.0   4.0
3  NaN   NaN  NaN   NaN  NaN   NaN
4  NaN   NaN  NaN   NaN  NaN   NaN
```

값이 같더라도 원래 값을 모두 유지합니다.

```ipython
In [153]: df.compare(df2, keep_shape=True, keep_equal=True)
Out[153]: 
  col1       col2       col3      
  self other self other self other
0    a     c  1.0   1.0  1.0   1.0
1    a     a  2.0   2.0  2.0   2.0
2    b     b  3.0   3.0  3.0   4.0
3    b     b  NaN   NaN  4.0   4.0
4    a     a  5.0   5.0  5.0   5.0
```
