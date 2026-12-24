<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.replace.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.replace

**DataFrame.replace(*to_replace=None*, *value=<no_default>*, *, *inplace=False*, *regex=False*)**
  to_replace에 주어진 값을 value로 바꿉니다.

  Series/DataFrame의 값을 다른 값으로 동적으로 대체합니다. 이는 어떤 값으로 갱신할 위치를 지정해야 하는 `.loc`나 `.iloc`를 사용한 갱신과 다릅니다.

  **매개변수:**
    **to_replace : str, regex, list, dict, Series, int, float, or None**
      대체할 값을 찾는 방법입니다.

      - 숫자, str 또는 정규식:

        > - 숫자: to_replace와 같은 숫자 값을 value로 대체합니다
        > - str: to_replace와 정확히 일치하는 문자열을 value로 대체합니다
        > - 정규식: to_replace와 일치하는 정규식을 value로 대체합니다
      - str, 정규식 또는 숫자의 리스트:

        > - 첫째, to_replace와 value가 모두 리스트이면 길이가 **반드시** 같아야 합니다.
        > - 둘째, `regex=True`이면 **두** 리스트의 모든 문자열을 정규식으로 해석하고, 그렇지 않으면 직접 일치시킵니다. 사용할 수 있는 치환 정규식은 몇 가지뿐이므로 value에서는 크게 중요하지 않습니다.
        > - str, 정규식, 숫자 규칙은 위와 같이 적용됩니다.
      - dict:

        > - dict를 사용하면 서로 다른 기존 값에 서로 다른 대체값을 지정할 수 있습니다. 예를 들어 `{'a': 'b', 'y': 'z'}`는 값 ‘a’를 ‘b’로, ‘y’를 ‘z’로 대체합니다. 이런 방식으로 dict를 사용하려면 선택적 value 매개변수를 지정하지 않아야 합니다.
        > - DataFrame에서는 dict로 열마다 서로 다른 값을 대체하도록 지정할 수 있습니다. 예를 들어 `{'a': 1, 'b': 'z'}`는 열 ‘a’에서 값 1을, 열 ‘b’에서 값 ‘z’를 찾아 value에 지정된 값으로 대체합니다. 이 경우 value 매개변수는 `None`이면 안 됩니다. 검색할 열을 지정한다는 점을 제외하면 두 개의 리스트를 전달하는 특수한 경우로 볼 수 있습니다.
        > - DataFrame에서 `{'a': {'b': np.nan}}`과 같은 중첩 딕셔너리는 다음과 같이 읽습니다. 열 ‘a’에서 값 ‘b’를 찾아 NaN으로 대체합니다. 이런 방식으로 중첩 dict를 사용하려면 선택적 value 매개변수를 지정하지 않아야 합니다. 정규 표현식도 중첩할 수 있습니다. 열 이름(중첩 딕셔너리의 최상위 딕셔너리 키)은 정규 표현식일 수 **없다**는 점에 유의하세요.
      - None:

        > - 이는 regex 인수가 문자열, 컴파일된 정규 표현식, 또는 그러한 요소의 리스트, dict, ndarray, Series여야 한다는 뜻입니다. value도 `None`이면 이는 **반드시** 중첩 딕셔너리나 Series여야 합니다.

      각각의 예는 예제 절을 참고하세요.

    **value : scalar, dict, list, str, regex, default None**
      to_replace와 일치하는 값을 대체할 값입니다. DataFrame에서는 값의 dict를 사용해 각 열에 사용할 값을 지정할 수 있습니다(dict에 없는 열은 채워지지 않습니다). 정규 표현식, 문자열, 그리고 그러한 객체의 리스트나 dict도 허용됩니다.

    **inplace : bool, default False**
      True이면 연산을 제자리에서 수행합니다.

    **regex : bool 또는 to_replace와 같은 타입, default False : bool 또는 to_replace와 같은 타입, default False**
      to_replace 및/또는 value를 정규 표현식으로 해석할지 여부입니다. 또는 정규 표현식이거나 정규 표현식의 리스트, dict, 배열일 수 있으며, 이 경우 to_replace는 `None`이어야 합니다. 패턴은 문자열이나 컴파일된 정규식 객체(`re.compile(...)`)로 전달할 수 있습니다. `replace`는 별도의 `flags` 인수를 받지 않으므로 `re.IGNORECASE` 같은 플래그를 설정해야 할 때는 컴파일된 객체를 사용하세요.

  **반환값:**
    **Series/DataFrame**
      대체한 후의 객체입니다.

  **예외:**
    **AssertionError**
      - regex가 `bool`이 아니고 to_replace가 `None`이 아닌 경우.

    **TypeError**
      - to_replace가 스칼라, 배열형 객체, `dict`, `None` 중 어느 것도 아닌 경우
      - to_replace가 `dict`이고 value가 `list`, `dict`, `ndarray`, `Series` 중 어느 것도 아닌 경우
      - to_replace가 `None`이고 regex를 정규 표현식으로 컴파일할 수 없거나 리스트, dict, ndarray 또는 Series인 경우.
      - 여러 `bool` 또는 `datetime64` 객체를 대체할 때 to_replace의 인수가 대체되는 값의 타입과 일치하지 않는 경우

    **ValueError**
      - to_replace와 value에 `list`나 `ndarray`를 전달했지만 길이가 같지 않은 경우.

  더 보기

  **[`Series.fillna`](pandas.Series.fillna.md#pandas.Series.fillna "pandas.Series.fillna")**
    NA 값을 채웁니다.

  **[`DataFrame.fillna`](pandas.DataFrame.fillna.md#pandas.DataFrame.fillna "pandas.DataFrame.fillna")**
    NA 값을 채웁니다.

  **[`Series.where`](pandas.Series.where.md#pandas.Series.where "pandas.Series.where")**
    불리언 조건에 따라 값을 대체합니다.

  **[`DataFrame.where`](pandas.DataFrame.where.md#pandas.DataFrame.where "pandas.DataFrame.where")**
    불리언 조건에 따라 값을 대체합니다.

  **[`DataFrame.map`](pandas.DataFrame.map.md#pandas.DataFrame.map "pandas.DataFrame.map")**
    DataFrame에 함수를 요소별로 적용합니다.

  **[`Series.map`](pandas.Series.map.md#pandas.Series.map "pandas.Series.map")**
    입력 매핑 또는 함수에 따라 Series의 값을 매핑합니다.

  **[`Series.str.replace`](pandas.Series.str.replace.md#pandas.Series.str.replace "pandas.Series.str.replace")**
    단순한 문자열 대체입니다.

  비고

  - 정규식 치환은 내부적으로 `re.sub`로 수행됩니다. 치환 규칙은 `re.sub`의 규칙과 같습니다.
  - 정규 표현식은 문자열에서만 치환합니다. 즉, 예를 들어 부동소수점 숫자와 일치하는 정규 표현식을 지정하고 프레임에서 숫자 dtype을 가진 열이 일치하기를 기대할 수는 없습니다. 그러나 그 부동소수점 숫자가 *문자열이라면* 가능합니다.
  - 이 메서드에는 옵션이 *아주 많습니다*. 이 메서드를 직접 실험하고 사용해 보면서 동작 방식에 대한 감을 익히기를 권장합니다.
  - dict를 to_replace 값으로 사용하면 dict의 키가 to_replace 부분이고 dict의 값이 value 매개변수인 것과 같습니다.
  - regex가 True가 아니면 키는 값의 부분 문자열이 아니라 값 전체와 같을 때만 일치합니다. `{"b": "z"}`는 값 `"b"`를 대체하지만 `"a b c"`는 변경하지 않습니다.
  - dict 항목은 삽입 순서대로 하나씩 적용됩니다. 어떤 항목을 요소에 적용할지는 모든 키를 원래 값과 비교해 미리 결정하지만, 각 치환은 이전 치환의 결과에 대해 이루어집니다. 따라서 앞선 항목이 대상 텍스트를 이미 바꿔 썼다면 어떤 항목은 아무 작업도 하지 않게 될 수 있습니다. `regex=True`일 때 `{"x": "1", "x y": "2"}`는 `"x y"`를 `"1 y"`로 바꾸지만, `{"x y": "2", "x": "1"}`은 `"2"`로 바꿉니다. 반대로 뒤의 항목이 앞선 항목의 결과를 바꿔 쓸 수도 있습니다. `{"ab": "ba", "ba": "zz"}`는 `"ab ba"`를 `"zz zz"`로 바꿉니다. 키가 겹치면 가장 구체적인 것이 먼저 오도록 dict의 순서를 정하세요.
  - 대체는 동일성(identity)이 아니라 동등성(equality)을 기준으로 합니다. Python은 `True == 1`과 `False == 0`으로 취급하므로, 둘이 같은 dtype(예: `object`)을 공유하면 하나를 대체할 때 다른 하나에도 영향을 줍니다.

  예제

  **스칼라 `to_replace`와 `value`**

  ```python
  >>> s = pd.Series([1, 2, 3, 4, 5])
  >>> s.replace(1, 5)
  0    5
  1    2
  2    3
  3    4
  4    5
  dtype: int64
  ```

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "A": [0, 1, 2, 3, 4],
  ...         "B": [5, 6, 7, 8, 9],
  ...         "C": ["a", "b", "c", "d", "e"],
  ...     }
  ... )
  >>> df.replace(0, 5)
      A  B  C
  0  5  5  a
  1  1  6  b
  2  2  7  c
  3  3  8  d
  4  4  9  e
  ```

  **리스트형 `to_replace`**

  ```python
  >>> df.replace([0, 1, 2, 3], 4)
      A  B  C
  0  4  5  a
  1  4  6  b
  2  4  7  c
  3  4  8  d
  4  4  9  e
  ```

  ```python
  >>> df.replace([0, 1, 2, 3], [4, 3, 2, 1])
      A  B  C
  0  4  5  a
  1  3  6  b
  2  2  7  c
  3  1  8  d
  4  4  9  e
  ```

  **딕셔너리형 `to_replace`**

  ```python
  >>> df.replace({0: 10, 1: 100})
          A  B  C
  0   10  5  a
  1  100  6  b
  2    2  7  c
  3    3  8  d
  4    4  9  e
  ```

  ```python
  >>> df.replace({"A": 0, "B": 5}, 100)
          A    B  C
  0  100  100  a
  1    1    6  b
  2    2    7  c
  3    3    8  d
  4    4    9  e
  ```

  ```python
  >>> df.replace({"A": {0: 100, 4: 400}})
          A  B  C
  0  100  5  a
  1    1  6  b
  2    2  7  c
  3    3  8  d
  4  400  9  e
  ```

  **정규 표현식 `to_replace`**

  ```python
  >>> df = pd.DataFrame({"A": ["bat", "foo", "bait"], "B": ["abc", "bar", "xyz"]})
  >>> df.replace(to_replace=r"^ba.$", value="new", regex=True)
          A    B
  0   new  abc
  1   foo  new
  2  bait  xyz
  ```

  ```python
  >>> df.replace({"A": r"^ba.$"}, {"A": "new"}, regex=True)
          A    B
  0   new  abc
  1   foo  bar
  2  bait  xyz
  ```

  ```python
  >>> df.replace(regex=r"^ba.$", value="new")
          A    B
  0   new  abc
  1   foo  new
  2  bait  xyz
  ```

  ```python
  >>> df.replace(regex={r"^ba.$": "new", "foo": "xyz"})
          A    B
  0   new  abc
  1   xyz  new
  2  bait  xyz
  ```

  ```python
  >>> df.replace(regex=[r"^ba.$", "foo"], value="new")
          A    B
  0   new  abc
  1   new  new
  2  bait  xyz
  ```

  대소문자를 구분하지 않고 일치시키거나 다른 `re` 플래그를 적용하려면 컴파일된 정규식 객체를 전달하세요. `replace`는 별도의 `flags` 인수를 받지 않으므로 플래그를 컴파일된 패턴에 포함해야 합니다.

  ```python
  >>> import re
  >>> df = pd.DataFrame({"A": ["Foo", "FOO", "bar"], "B": ["foo", "Bar", "BAR"]})
  >>> df.replace(re.compile(r"foo", flags=re.IGNORECASE), "new", regex=True)
       A    B
  0  new  new
  1  new  Bar
  2  bar  BAR
  ```

  `s.replace({'a': None})`과 `s.replace('a', None)`의 동작을 비교해 to_replace 매개변수의 특이한 점을 이해해 보세요.

  ```python
  >>> s = pd.Series([10, "a", "a", "b", "a"])
  ```

  dict를 to_replace 값으로 사용하면 dict의 값이 value 매개변수와 같은 역할을 합니다. `s.replace({'a': None})`은 `s.replace(to_replace={'a': None}, value=None)`과 동등합니다.

  ```python
  >>> s.replace({"a": None})
  0      10
  1    None
  2    None
  3       b
  4    None
  dtype: object
  ```

  `value`에 `None`을 명시적으로 전달하면 그대로 적용됩니다.

  ```python
  >>> s.replace("a", None)
  0      10
  1    None
  2    None
  3       b
  4    None
  dtype: object
  ```

  `regex=True`이고 `value`가 `None`이 아니며 to_replace가 문자열이면 DataFrame의 모든 열에 대체가 적용됩니다.

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "A": [0, 1, 2, 3, 4],
  ...         "B": ["a", "b", "c", "d", "e"],
  ...         "C": ["f", "g", "h", "i", "j"],
  ...     }
  ... )
  ```

  ```python
  >>> df.replace(to_replace="^[a-g]", value="e", regex=True)
      A  B  C
  0  0  e  e
  1  1  e  e
  2  2  e  h
  3  3  e  i
  4  4  e  j
  ```

  `value`가 `None`이 아니고 to_replace가 딕셔너리이면 딕셔너리의 키는 대체를 적용할 DataFrame 열입니다.

  ```python
  >>> df.replace(to_replace={"B": "^[a-c]", "C": "^[h-j]"}, value="e", regex=True)
      A  B  C
  0  0  e  f
  1  1  e  g
  2  2  e  e
  3  3  d  e
  4  4  e  e
  ```
