<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.str.contains.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.str.contains

**Series.str.contains(*pat*, *case=True*, *flags=0*, *na=<no_default>*, *regex=True*)**
  패턴 또는 정규식이 Series 또는 Index의 문자열 안에 포함되어 있는지 검사합니다.

  주어진 패턴이나 정규식이 Series 또는 Index의 문자열에 포함되어 있는지에 따라 불리언 Series 또는 Index를 반환합니다.

  **매개변수:**
    **pat : str**
      문자 시퀀스 또는 정규 표현식입니다.

    **case : bool, default True**
      True이면 대소문자를 구분합니다.

    **flags : int, default 0 (no flags)**
      re 모듈에 전달할 플래그입니다. 예: re.IGNORECASE.

    **na : scalar, optional**
      결측값을 채울 값입니다. 기본값은 배열의 dtype에 따라 달라집니다. `"str"` dtype에서는 `False`를 사용합니다. object dtype에서는 `numpy.nan`을 사용합니다. 널 허용 `StringDtype`에서는 `pandas.NA`를 사용합니다.

    **regex : bool, default True**
      True이면 pat을 정규 표현식으로 간주합니다.

      False이면 pat을 리터럴 문자열로 취급합니다.

  **반환값:**
    **불리언 값의 Series 또는 Index**
      주어진 패턴이 Series 또는 Index의 각 요소의 문자열에 포함되어 있는지를 나타내는 불리언 값의 Series 또는 Index입니다.

  더 보기

  **[`match`](pandas.Series.str.match.md#pandas.Series.str.match "pandas.Series.str.match")**
    비슷하지만 re.search 대신 re.match를 사용하므로 더 엄격합니다.

  **[`Series.str.startswith`](pandas.Series.str.startswith.md#pandas.Series.str.startswith "pandas.Series.str.startswith")**
    각 문자열 요소의 시작이 패턴과 일치하는지 검사합니다.

  **[`Series.str.endswith`](pandas.Series.str.endswith.md#pandas.Series.str.endswith "pandas.Series.str.endswith")**
    startswith와 같지만 문자열의 끝을 검사합니다.

  예제

  리터럴 패턴만 사용해 불리언 Series를 반환합니다.

  ```python
  >>> s1 = pd.Series(["Mouse", "dog", "house and parrot", "23", np.nan])
  >>> s1.str.contains("og", regex=False)
  0    False
  1     True
  2    False
  3    False
  4    False
  dtype: bool
  ```

  리터럴 패턴만 사용해 불리언 Index를 반환합니다.

  ```python
  >>> ind = pd.Index(["Mouse", "dog", "house and parrot", "23.0", np.nan])
  >>> ind.str.contains("23", regex=False)
  array([False, False, False,  True, False])
  ```

  case를 사용해 대소문자 구분을 지정합니다.

  ```python
  >>> s1.str.contains("oG", case=True, regex=True)
  0    False
  1    False
  2    False
  3    False
  4    False
  dtype: bool
  ```

  문자열에 ‘house’ 또는 ‘dog’ 표현식이 나타나면 반환합니다.

  ```python
  >>> s1.str.contains("house|dog", regex=True)
  0    False
  1     True
  2     True
  3    False
  4    False
  dtype: bool
  ```

  정규식과 함께 flags를 사용해 대소문자를 구분하지 않습니다.

  ```python
  >>> import re
  >>> s1.str.contains("PARROT", flags=re.IGNORECASE, regex=True)
  0    False
  1    False
  2     True
  3    False
  4    False
  dtype: bool
  ```

  정규 표현식을 사용해 임의의 숫자를 반환합니다.

  ```python
  >>> s1.str.contains("\\d", regex=True)
  0    False
  1    False
  2    False
  3     True
  4    False
  dtype: bool
  ```

  regex를 True로 설정했을 때는 pat이 리터럴 패턴이 아닌지 확인하세요. 다음 예에서 s2[1]과 s2[3]만 True를 반환할 것으로 기대할 수 있습니다. 그러나 정규식 ‘.0’은 임의의 문자 뒤에 0이 오는 것과 일치합니다.

  ```python
  >>> s2 = pd.Series(["40", "40.0", "41", "41.0", "35"])
  >>> s2.str.contains(".0", regex=True)
  0     True
  1     True
  2    False
  3     True
  4    False
  dtype: bool
  ```
