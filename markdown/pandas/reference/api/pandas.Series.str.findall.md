<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.str.findall.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.str.findall

**Series.str.findall(*pat*, *flags=0*)**
  Series/Index에서 패턴 또는 정규 표현식이 나타나는 곳을 모두 찾습니다.

  Series/Index의 모든 요소에 [`re.findall()`](../../../python/library/re.md#re.findall "(in Python v3.15)")을 적용하는 것과 동등합니다.

  **매개변수:**
    **pat : str**
      패턴 또는 정규 표현식입니다.

    **flags : int, default 0**
      `re` 모듈의 플래그입니다. 예: re.IGNORECASE(기본값은 0이며 플래그 없음을 의미합니다).

  **반환값:**
    **Series/Index of lists of strings**
      이 Series/Index의 각 문자열에서 패턴 또는 정규 표현식과 겹치지 않게 일치하는 모든 항목입니다.

  더 보기

  **[`count`](pandas.Series.str.count.md#pandas.Series.str.count "pandas.Series.str.count")**
    Series/Index의 각 문자열에서 패턴 또는 정규 표현식이 나타나는 횟수를 셉니다.

  **[`extractall`](pandas.Series.str.extractall.md#pandas.Series.str.extractall "pandas.Series.str.extractall")**
    Series의 각 문자열에 대해 정규 표현식의 모든 일치에서 그룹을 추출하고, 일치마다 행이 하나씩, 그룹마다 열이 하나씩 있는 DataFrame을 반환합니다.

  **[`re.findall`](../../../python/library/re.md#re.findall "(in Python v3.15)")**
    문자열에서 패턴 또는 정규 표현식과 겹치지 않게 일치하는 모든 항목을 문자열 리스트로 반환하는 동등한 `re` 함수입니다.

  예제

  ```python
  >>> s = pd.Series(["Lion", "Monkey", "Rabbit"])
  ```

  패턴 ‘Monkey’를 검색하면 일치 하나를 반환합니다.

  ```python
  >>> s.str.findall("Monkey")
  0          []
  1    [Monkey]
  2          []
  dtype: object
  ```

  반면 패턴 ‘MONKEY’를 검색하면 일치를 반환하지 않습니다.

  ```python
  >>> s.str.findall("MONKEY")
  0    []
  1    []
  2    []
  dtype: object
  ```

  패턴이나 정규 표현식에 플래그를 추가할 수 있습니다. 예를 들어 대소문자를 무시하고 패턴 ‘MONKEY’를 찾으려면 다음과 같이 합니다.

  ```python
  >>> import re
  >>> s.str.findall("MONKEY", flags=re.IGNORECASE)
  0          []
  1    [Monkey]
  2          []
  dtype: object
  ```

  패턴이 Series의 둘 이상의 문자열과 일치하면 모든 일치를 반환합니다.

  ```python
  >>> s.str.findall("on")
  0    [on]
  1    [on]
  2      []
  dtype: object
  ```

  정규 표현식도 지원됩니다. 예를 들어 ‘on’이라는 단어로 끝나는 모든 문자열을 검색하는 방법은 다음과 같습니다.

  ```python
  >>> s.str.findall("on$")
  0    [on]
  1      []
  2      []
  dtype: object
  ```

  같은 문자열에서 패턴을 두 번 이상 찾으면 여러 문자열의 리스트를 반환합니다.

  ```python
  >>> s.str.findall("b")
  0        []
  1        []
  2    [b, b]
  dtype: object
  ```
