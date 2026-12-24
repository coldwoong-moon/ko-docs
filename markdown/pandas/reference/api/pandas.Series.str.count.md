<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.str.count.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.str.count

**Series.str.count(*pat*, *flags=0*)**
  Series/Index의 각 문자열에서 패턴이 나타나는 횟수를 셉니다.

  이 함수는 [`Series`](pandas.Series.md#pandas.Series "pandas.Series")의 각 문자열 요소에서 특정 정규식 패턴이 반복되는 횟수를 세는 데 사용합니다.

  **매개변수:**
    **pat : str**
      유효한 정규 표현식입니다.

    **flags : int, default 0, 플래그 없음을 의미**
      re 모듈의 플래그입니다. 전체 목록은 [여기](https://docs.python.org/3/howto/regex.html#compilation-flags)를 참고하세요.

  **반환값:**
    **Series or Index**
      정수 개수를 담은, 호출한 객체와 같은 타입입니다.

  더 보기

  **[`re`](../../../python/library/re.md#module-re "(in Python v3.15)")**
    정규 표현식을 위한 표준 라이브러리 모듈입니다.

  **[`str.count`](../../../python/builtins/stdtypes.md#str.count "(in Python v3.15)")**
    정규 표현식을 지원하지 않는 표준 라이브러리 버전입니다.

  비고

  pat에 전달할 때 일부 문자는 이스케이프해야 합니다. 예를 들어 `'$'`는 정규식에서 특별한 의미가 있으므로 이 문자 자체를 찾을 때는 이스케이프해야 합니다.

  예제

  ```python
  >>> s = pd.Series(["A", "B", "Aaba", "Baca", np.nan, "CABA", "cat"])
  >>> s.str.count("a")
  0    0.0
  1    0.0
  2    2.0
  3    2.0
  4    NaN
  5    0.0
  6    1.0
  dtype: float64
  ```

  달러 기호 자체를 찾으려면 `'$'`를 이스케이프합니다.

  ```python
  >>> s = pd.Series(["$", "B", "Aab$", "$$ca", "C$B$", "cat"])
  >>> s.str.count("\\$")
  0    1
  1    0
  2    1
  3    2
  4    2
  5    0
  dtype: int64
  ```

  Index에서도 사용할 수 있습니다

  ```python
  >>> pd.Index(["A", "A", "Aaba", "cat"]).str.count("a")
  Index([0, 0, 2, 1], dtype='int64')
  ```
