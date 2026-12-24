<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.where.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.where

**DataFrame.where(*cond*, *other=<no_default>*, *, *inplace=False*, *axis=None*, *level=None*)**
  조건이 False인 곳의 값을 바꿉니다.

  이 메서드는 조건에 따라 값을 대체할 수 있게 해 줍니다. 조건이 True로 평가되는 곳에서는 원래 값을 유지하고, False로 평가되는 곳에서는 `other`의 대응하는 항목으로 값을 대체합니다.

  **매개변수:**
    **cond : bool Series/DataFrame, array-like, or callable**
      cond가 True인 곳에서는 원래 값을 유지합니다. False인 곳에서는 other의 대응하는 값으로 대체합니다. cond가 콜러블이면 Series/DataFrame에 대해 계산하며, 불리언 Series/DataFrame 또는 배열을 반환해야 합니다. 콜러블은 입력 Series/DataFrame을 변경해서는 안 됩니다(pandas가 이를 확인하지는 않습니다).

    **other : scalar, array-like, Series/DataFrame, Index, or callable**
      cond가 False인 항목은 other의 대응하는 값으로 대체됩니다. other가 콜러블이면 Series/DataFrame에 대해 계산하며, 스칼라 또는 Series/DataFrame을 반환해야 합니다. 콜러블은 입력 Series/DataFrame을 변경해서는 안 됩니다(pandas가 이를 확인하지는 않습니다). 지정하지 않으면 항목은 대응하는 NULL 값(numpy dtype은 `np.nan`, 확장 dtype은 `pd.NA`)으로 채워집니다.

    **inplace : bool, default False**
      데이터에 대해 제자리에서 연산을 수행할지 여부입니다.

    **axis : int, default None**
      정렬(맞춤) 축입니다. other를 호출 객체에 맞출 때만 사용합니다. cond의 정렬에는 영향을 주지 않으며, cond는 항상 호출 객체의 레이블에 맞춰집니다. Series에서는 이 매개변수가 사용되지 않으며 기본값은 0입니다.

    **level : int, default None**
      정렬(맞춤) 레벨입니다. other를 호출 객체에 맞출 때만 사용합니다. cond의 정렬에는 영향을 주지 않습니다.

  **반환값:**
    **Series 또는 DataFrame**
      Series에 적용하면 함수는 Series를 반환하고, DataFrame에 적용하면 DataFrame을 반환합니다.

  더 보기

  **[`DataFrame.mask()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.mask.html)**
    호출자와 형상이 같은 객체를 반환합니다.

  **[`Series.mask()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.mask.html)**
    호출자와 형상이 같은 객체를 반환합니다.

  비고

  where 메서드는 if-then 관용구를 적용한 것입니다. 호출자의 각 요소에 대해 `cond`가 `True`이면 그 요소를 사용하고, 그렇지 않으면 `other`의 대응하는 요소를 사용합니다. `cond`의 축이 호출자 Series/DataFrame과 맞지 않으면, 맞지 않는 인덱스 위치의 `cond` 값은 False로 채워집니다.

  [`Series.where()`](pandas.Series.where.md#pandas.Series.where "pandas.Series.where") 또는 [`DataFrame.where()`](#pandas.DataFrame.where "pandas.DataFrame.where")의 시그니처는 [`numpy.where()`](https://numpy.org/doc/stable/reference/generated/numpy.where.html#numpy.where "(numpyref에서)")와 다릅니다. 대략 `df1.where(m, df2)`는 `np.where(m, df1, df2)`와 동등합니다.

  더 자세한 내용과 예제는 [인덱싱](../../user_guide/indexing.md#indexing-where-mask)의 `where` 문서를 참고하세요.

  객체의 dtype이 우선합니다. 손실 없이 할 수 있다면 채울 값을 객체의 dtype으로 변환합니다.

  예제

  ```python
  >>> s = pd.Series(range(5))
  >>> s.where(s > 0)
  0    NaN
  1    1.0
  2    2.0
  3    3.0
  4    4.0
  dtype: float64
  >>> s.mask(s > 0)
  0    0.0
  1    NaN
  2    NaN
  3    NaN
  4    NaN
  dtype: float64
  ```

  ```python
  >>> s = pd.Series(range(5))
  >>> t = pd.Series([True, False])
  >>> s.where(t, 99)
  0     0
  1    99
  2    99
  3    99
  4    99
  dtype: int64
  >>> s.mask(t, 99)
  0    99
  1     1
  2    99
  3    99
  4    99
  dtype: int64
  ```

  ```python
  >>> s.where(s > 1, 10)
  0    10
  1    10
  2    2
  3    3
  4    4
  dtype: int64
  >>> s.mask(s > 1, 10)
  0     0
  1     1
  2    10
  3    10
  4    10
  dtype: int64
  ```

  ```python
  >>> df = pd.DataFrame(np.arange(10).reshape(-1, 2), columns=["A", "B"])
  >>> df
     A  B
  0  0  1
  1  2  3
  2  4  5
  3  6  7
  4  8  9
  >>> m = df % 3 == 0
  >>> df.where(m, -df)
     A  B
  0  0 -1
  1 -2  3
  2 -4 -5
  3  6 -7
  4 -8  9
  >>> df.where(m, -df) == np.where(m, df, -df)
        A     B
  0  True  True
  1  True  True
  2  True  True
  3  True  True
  4  True  True
  >>> df.where(m, -df) == df.mask(~m, -df)
        A     B
  0  True  True
  1  True  True
  2  True  True
  3  True  True
  4  True  True
  ```
