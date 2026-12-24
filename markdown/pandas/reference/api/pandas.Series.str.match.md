<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.str.match.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.str.match

**Series.str.match(*pat*, *case=<no_default>*, *flags=<no_default>*, *na=<no_default>*)**
  각 문자열이 정규 표현식과 일치하는 부분으로 시작하는지 판별합니다.

  Series 또는 Index의 각 문자열이 지정한 정규 표현식과 일치하는 부분으로 시작하는지 판단합니다. 이 함수는 코드, 태그 또는 식별자가 특정 패턴으로 시작하는지 확인하는 등 접두사를 검증할 때 특히 유용합니다.

  **매개변수:**
    **pat : str 또는 컴파일된 정규식**
      문자 시퀀스 또는 정규 표현식입니다.

    **case : bool, default True**
      True이면 대소문자를 구분합니다.

    **flags : int, default 0 (no flags)**
      정규식 모듈 플래그입니다. 예: re.IGNORECASE.

    **na : scalar, optional**
      결측값을 채울 값입니다. 기본값은 배열의 dtype에 따라 달라집니다. `"str"` dtype에서는 `False`를 사용합니다. object dtype에서는 `numpy.nan`을 사용합니다. 널 허용 `StringDtype`에서는 `pandas.NA`를 사용합니다.

  **반환값:**
    **불리언 값의 Series/Index/배열**
      각 문자열의 시작이 패턴과 일치하는지를 나타내는 불리언 값의 Series, Index 또는 배열입니다. 결과는 입력과 같은 타입입니다.

  더 보기

  **[`fullmatch`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.fullmatch.html#pandas.Series.str.fullmatch "(pandasref에서)")**
    문자열 전체가 일치해야 하는 더 엄격한 일치입니다.

  **[`contains`](pandas.Series.str.contains.md#pandas.Series.str.contains "pandas.Series.str.contains")**
    비슷하지만 re.match 대신 re.search를 사용하므로 덜 엄격합니다.

  **[`extract`](pandas.Series.str.extract.md#pandas.Series.str.extract "pandas.Series.str.extract")**
    일치한 그룹을 추출합니다.

  예제

  ```python
  >>> ser = pd.Series(["horse", "eagle", "donkey"])
  >>> ser.str.match("e")
  0   False
  1   True
  2   False
  dtype: bool
  ```
