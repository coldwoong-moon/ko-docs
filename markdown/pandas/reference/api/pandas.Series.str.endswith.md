<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.str.endswith.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.str.endswith

**Series.str.endswith(*pat*, *na=<no_default>*)**
  각 문자열 요소의 끝이 패턴과 일치하는지 검사합니다.

  [`str.endswith()`](../../../python/builtins/stdtypes.md#str.endswith "(in Python v3.15)")와 동등합니다.

  **매개변수:**
    **pat : str or tuple[str, …]**
      문자 시퀀스 또는 문자열의 튜플입니다. 정규 표현식은 허용되지 않습니다.

    **na : scalar, optional**
      검사한 요소가 문자열이 아닐 때 표시할 객체입니다. 기본값은 배열의 dtype에 따라 달라집니다. `"str"` dtype에서는 `False`를 사용합니다. object dtype에서는 `numpy.nan`을 사용합니다. 널 허용 `StringDtype`에서는 `pandas.NA`를 사용합니다.

  **반환값:**
    **Series or Index of bool**
      주어진 패턴이 각 문자열 요소의 끝과 일치하는지를 나타내는 불리언 Series입니다.

  더 보기

  **[`str.endswith`](../../../python/builtins/stdtypes.md#str.endswith "(in Python v3.15)")**
    Python 표준 라이브러리의 문자열 메서드입니다.

  **[`Series.str.startswith`](pandas.Series.str.startswith.md#pandas.Series.str.startswith "pandas.Series.str.startswith")**
    endswith와 같지만 문자열의 시작을 검사합니다.

  **[`Series.str.contains`](pandas.Series.str.contains.md#pandas.Series.str.contains "pandas.Series.str.contains")**
    문자열 요소에 패턴이 포함되어 있는지 검사합니다.

  예제

  ```python
  >>> s = pd.Series(["bat", "bear", "caT", np.nan])
  >>> s
  0     bat
  1    bear
  2     caT
  3     NaN
  dtype: str
  ```

  ```python
  >>> s.str.endswith("t")
  0     True
  1    False
  2    False
  3    False
  dtype: bool
  ```

  ```python
  >>> s.str.endswith(("t", "T"))
  0     True
  1    False
  2     True
  3    False
  dtype: bool
  ```
