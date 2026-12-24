<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.str.upper.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.str.upper

**Series.str.upper()**
  Series/Index의 문자열을 대문자로 변환합니다.

  [`str.upper()`](../../../python/builtins/stdtypes.md#str.upper "(in Python v3.15)")와 동등합니다.

  **반환값:**
    **Series or Index of objects**
      문자열이 [`str.upper()`](../../../python/builtins/stdtypes.md#str.upper "(in Python v3.15)")로 수정된 Series 또는 Index입니다.

  더 보기

  **[`Series.str.lower`](pandas.Series.str.lower.md#pandas.Series.str.lower "pandas.Series.str.lower")**
    모든 문자를 소문자로 변환합니다.

  **[`Series.str.upper`](#pandas.Series.str.upper "pandas.Series.str.upper")**
    모든 문자를 대문자로 변환합니다.

  **[`Series.str.title`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.title.html)**
    각 단어의 첫 문자를 대문자로, 나머지를 소문자로 변환합니다.

  **[`Series.str.capitalize`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.capitalize.html)**
    첫 문자를 대문자로, 나머지를 소문자로 변환합니다.

  **[`Series.str.swapcase`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.swapcase.html)**
    대문자를 소문자로, 소문자를 대문자로 변환합니다.

  **[`Series.str.casefold`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.casefold.html)**
    문자열에서 모든 대소문자 구분을 제거합니다.

  예제

  ```python
  >>> s = pd.Series(["lower", "CAPITALS", "this is a sentence", "SwApCaSe"])
  >>> s
  0                 lower
  1              CAPITALS
  2    this is a sentence
  3              SwApCaSe
  dtype: str
  ```

  ```python
  >>> s.str.lower()
  0                 lower
  1              capitals
  2    this is a sentence
  3              swapcase
  dtype: str
  ```

  ```python
  >>> s.str.upper()
  0                 LOWER
  1              CAPITALS
  2    THIS IS A SENTENCE
  3              SWAPCASE
  dtype: str
  ```

  ```python
  >>> s.str.title()
  0                 Lower
  1              Capitals
  2    This Is A Sentence
  3              Swapcase
  dtype: str
  ```

  ```python
  >>> s.str.capitalize()
  0                 Lower
  1              Capitals
  2    This is a sentence
  3              Swapcase
  dtype: str
  ```

  ```python
  >>> s.str.swapcase()
  0                 LOWER
  1              capitals
  2    THIS IS A SENTENCE
  3              sWaPcAsE
  dtype: str
  ```
