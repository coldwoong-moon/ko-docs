<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.clip.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.clip

**DataFrame.clip(*lower=None*, *upper=None*, *, *axis=None*, *inplace=False*, *kwargs*)**
  입력 임계값에서 값을 잘라 냅니다.

  경계를 벗어난 값에 경계값을 할당합니다. 임계값은 단일 값이거나 배열과 유사한 객체일 수 있으며, 후자의 경우 지정한 축에서 요소별로 자릅니다.

  **매개변수:**
    **lower : float or array-like, default None**
      최소 임계값입니다. 이 임계값보다 작은 모든 값은 이 값으로 설정됩니다. 결측 임계값(예: NA)은 값을 자르지 않습니다.

    **upper : float or array-like, default None**
      최대 임계값입니다. 이 임계값보다 큰 모든 값은 이 값으로 설정됩니다. 결측 임계값(예: NA)은 값을 자르지 않습니다.

    **axis : {0 or ‘index’, 1 or ‘columns’, None}, default None**
      지정한 축을 따라 객체를 lower 및 upper와 정렬(맞춤)합니다. Series에서는 이 매개변수를 사용하지 않으며 기본값은 None입니다.

    **inplace : bool, default False**
      데이터에 대해 제자리에서 연산을 수행할지 여부입니다.

    **kwargs**
      NumPy와의 호환성을 위한 것입니다. 자세한 내용은 [NumPy 호환성 kwargs](../../user_guide/gotchas.md#gotchas-numpy-kwargs)를 참고하세요.

  **반환값:**
    **Series 또는 DataFrame**
      자르기 경계를 벗어난 값이 대체된, 호출한 객체와 같은 타입입니다.

  더 보기

  **[`Series.clip`](pandas.Series.clip.md#pandas.Series.clip "pandas.Series.clip")**
    Series의 값을 입력 임계값에서 자릅니다.

  **[`DataFrame.clip`](#pandas.DataFrame.clip "pandas.DataFrame.clip")**
    DataFrame의 값을 입력 임계값에서 자릅니다.

  **[`numpy.clip`](https://numpy.org/doc/stable/reference/generated/numpy.clip.html#numpy.clip "(numpyref에서)")**
    배열의 값을 자릅니다(제한합니다).

  예제

  ```python
  >>> data = {"col_0": [9, -3, 0, -1, 5], "col_1": [-2, -7, 6, 8, -5]}
  >>> df = pd.DataFrame(data)
  >>> df
     col_0  col_1
  0      9     -2
  1     -3     -7
  2      0      6
  3     -1      8
  4      5     -5
  ```

  하한과 상한 임계값을 사용해 열별로 자릅니다.

  ```python
  >>> df.clip(-4, 6)
     col_0  col_1
  0      6     -2
  1     -3     -4
  2      0      6
  3     -1      6
  4      5     -4
  ```

  열마다 특정한 하한과 상한 임계값을 사용해 자릅니다.

  ```python
  >>> df.clip([-2, -1], [4, 5])
      col_0  col_1
  0      4     -1
  1     -2     -1
  2      0      5
  3     -1      5
  4      4     -1
  ```

  열 요소마다 특정한 하한과 상한 임계값을 사용해 자릅니다.

  ```python
  >>> t = pd.Series([2, -4, -1, 6, 3])
  >>> t
  0    2
  1   -4
  2   -1
  3    6
  4    3
  dtype: int64
  ```

  ```python
  >>> df.clip(t, t + 4, axis=0)
     col_0  col_1
  0      6      2
  1     -3     -4
  2      0      3
  3      6      8
  4      5      3
  ```

  열 요소마다 특정한 하한 임계값을 사용해 자릅니다. 결측값이 포함되어 있습니다.

  ```python
  >>> t = pd.Series([2, -4, np.nan, 6, 3])
  >>> t
  0    2.0
  1   -4.0
  2    NaN
  3    6.0
  4    3.0
  dtype: float64
  ```

  ```python
  >>> df.clip(t, axis=0)
  col_0  col_1
  0      9.0    2.0
  1     -3.0   -4.0
  2      0.0    6.0
  3      6.0    8.0
  4      5.0    3.0
  ```
