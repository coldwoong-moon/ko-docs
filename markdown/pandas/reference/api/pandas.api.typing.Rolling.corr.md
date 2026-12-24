<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Rolling.corr.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.api.typing.Rolling.corr

**Rolling.corr(*other=None*, *pairwise=None*, *ddof=1*, *numeric_only=False*)**
  롤링 상관관계를 계산합니다.

  각 롤링 윈도우에서 호출 객체와 `other` 사이의 피어슨 상관 계수를 계산합니다. `other`를 제공하지 않으면 열의 쌍별 상관을 계산합니다.

  **매개변수:**
    **other : Series or DataFrame, optional**
      제공하지 않으면 기본값으로 self를 사용하고 쌍별 출력을 만듭니다.

    **pairwise : bool, default None**
      False이면 self와 other에서 일치하는 열만 사용하며 출력은 DataFrame입니다. True이면 모든 쌍별 조합을 계산하며, 입력이 DataFrame인 경우 출력은 MultiIndex를 갖는 DataFrame입니다. 누락된 요소가 있으면 완전한 쌍별 관측값만 사용합니다.

    **ddof : int, default 1**
      델타 자유도입니다. 계산에 사용하는 제수는 `N - ddof`이며, 여기서 `N`은 요소의 개수를 나타냅니다.

    **numeric_only : bool, default False**
      float, int, boolean 열만 포함합니다.

  **반환값:**
    **Series 또는 DataFrame**
      반환 타입은 원래 객체와 같으며 dtype은 `np.float64`입니다.

  더 보기

  **[`cov`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Rolling.cov.html#pandas.api.typing.Rolling.cov "(pandasref에서)")**
    공분산을 계산하는 비슷한 메서드입니다.

  **[`numpy.corrcoef`](https://numpy.org/doc/stable/reference/generated/numpy.corrcoef.html#numpy.corrcoef "(numpyref에서)")**
    NumPy의 피어슨 상관 계산입니다.

  **[`Series.rolling`](pandas.Series.rolling.md)**
    Series 데이터로 rolling을 호출합니다.

  **[`DataFrame.rolling`](pandas.DataFrame.rolling.md)**
    DataFrame으로 rolling을 호출합니다.

  **[`Series.corr`](pandas.Series.corr.md)**
    Series에 대한 corr 집계입니다.

  **[`DataFrame.corr`](pandas.DataFrame.corr.md)**
    DataFrame에 대한 corr 집계입니다.

  비고

  이 함수는 피어슨의 상관 정의(<https://en.wikipedia.org/wiki/Pearson_correlation_coefficient>)를 사용합니다.

  other를 지정하지 않으면 출력은 자기 상관(예: 모두 1)이 됩니다. 단, pairwise를 True로 설정한 [`DataFrame`](pandas.DataFrame.md#pandas.DataFrame "pandas.DataFrame") 입력은 예외입니다.

  값이 모두 같은 시퀀스의 상관에 대해 함수는 `NaN`을 반환합니다. 이는 0/0 나눗셈 오류의 결과입니다.

  pairwise를 False로 설정하면 self와 other에서 일치하는 열만 사용합니다.

  pairwise를 True로 설정하면 출력은 첫 번째 레벨에 원래 인덱스가 있고 두 번째 레벨에 other DataFrame의 열이 있는 MultiIndex DataFrame입니다.

  누락된 요소가 있으면 완전한 쌍별 관측값만 사용합니다.

  예제

  아래 예제는 윈도우 크기가 4인 롤링 계산이 [`numpy.corrcoef()`](https://numpy.org/doc/stable/reference/generated/numpy.corrcoef.html)를 사용한 동등한 함수 호출과 일치함을 보여 줍니다.

  ```python
  >>> v1 = [3, 3, 3, 5, 8]
  >>> v2 = [3, 4, 4, 4, 8]
  >>> np.corrcoef(v1[:-1], v2[:-1])
  array([[1.        , 0.33333333],
      [0.33333333, 1.        ]])
  >>> np.corrcoef(v1[1:], v2[1:])
  array([[1.       , 0.9169493],
      [0.9169493, 1.       ]])
  >>> s1 = pd.Series(v1)
  >>> s2 = pd.Series(v2)
  >>> s1.rolling(4).corr(s2)
  0         NaN
  1         NaN
  2         NaN
  3    0.333333
  4    0.916949
  dtype: float64
  ```

  아래 예제는 pairwise 옵션을 사용해 DataFrame에 비슷한 롤링 계산을 하는 것을 보여 줍니다.

  ```python
  >>> matrix = np.array(
  ...     [[51.0, 35.0], [49.0, 30.0], [47.0, 32.0], [46.0, 31.0], [50.0, 36.0]]
  ... )
  >>> np.corrcoef(matrix[:-1, 0], matrix[:-1, 1])
  array([[1.       , 0.6263001],
      [0.6263001, 1.       ]])
  >>> np.corrcoef(matrix[1:, 0], matrix[1:, 1])
  array([[1.        , 0.55536811],
      [0.55536811, 1.        ]])
  >>> df = pd.DataFrame(matrix, columns=["X", "Y"])
  >>> df
        X     Y
  0  51.0  35.0
  1  49.0  30.0
  2  47.0  32.0
  3  46.0  31.0
  4  50.0  36.0
  >>> df.rolling(4).corr(pairwise=True)
              X         Y
  0 X        NaN       NaN
    Y        NaN       NaN
  1 X        NaN       NaN
    Y        NaN       NaN
  2 X        NaN       NaN
    Y        NaN       NaN
  3 X   1.000000  0.626300
    Y   0.626300  1.000000
  4 X   1.000000  0.555368
    Y   0.555368  1.000000
  ```
