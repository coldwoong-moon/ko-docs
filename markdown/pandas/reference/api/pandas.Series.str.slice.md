<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.str.slice.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.str.slice

**Series.str.slice(*start=None*, *stop=None*, *step=None*)**
  Series 또는 Index의 각 요소에서 부분 문자열을 슬라이싱합니다.

  Series 또는 Index의 문자열에서 부분 문자열을 슬라이싱하면 데이터의 특정 부분을 추출할 수 있어 텍스트를 분석하거나 조작하기가 쉬워집니다. 구조화된 텍스트 필드를 파싱하거나 형식이 일정한 문자열의 일부를 분리하는 등의 작업에 유용합니다.

  **매개변수:**
    **start : int, optional**
      슬라이스 연산의 시작 위치입니다.

    **stop : int, optional**
      슬라이스 연산의 종료 위치입니다.

    **step : int, optional**
      슬라이스 연산의 스텝 크기입니다.

  **반환값:**
    **Series or Index of object**
      원래 문자열 객체에서 슬라이싱한 부분 문자열의 Series 또는 Index입니다.

  더 보기

  **[`Series.str.slice_replace`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.slice_replace.html)**
    슬라이스를 문자열로 대체합니다.

  **[`Series.str.get`](pandas.Series.str.get.md#pandas.Series.str.get "pandas.Series.str.get")**
    해당 위치의 요소를 반환합니다. i가 위치일 때 Series.str.slice(start=i, stop=i+1)과 동등합니다.

  예제

  ```python
  >>> s = pd.Series(["koala", "dog", "chameleon"])
  >>> s
  0        koala
  1          dog
  2    chameleon
  dtype: str
  ```

  ```python
  >>> s.str.slice(start=1)
  0        oala
  1          og
  2    hameleon
  dtype: str
  ```

  ```python
  >>> s.str.slice(start=-1)
  0           a
  1           g
  2           n
  dtype: str
  ```

  ```python
  >>> s.str.slice(stop=2)
  0    ko
  1    do
  2    ch
  dtype: str
  ```

  ```python
  >>> s.str.slice(step=2)
  0      kaa
  1       dg
  2    caeen
  dtype: str
  ```

  ```python
  >>> s.str.slice(start=0, stop=5, step=3)
  0    kl
  1     d
  2    cm
  dtype: str
  ```

  다음과 동등한 동작입니다.

  ```python
  >>> s.str[0:5:3]
  0    kl
  1     d
  2    cm
  dtype: str
  ```
