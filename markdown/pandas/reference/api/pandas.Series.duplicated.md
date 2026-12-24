<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.duplicated.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.duplicated

**Series.duplicated(*keep='first'*)**
  중복된 Series 값을 표시합니다.

  중복된 값은 결과 Series에서 `True` 값으로 표시됩니다. 같은 값이 두 번 이상 나타나면 중복된 것으로 간주합니다. 중복된 값 모두, 첫 번째 항목을 제외한 모두, 또는 마지막 항목을 제외한 모두를 표시할 수 있습니다.

  **매개변수:**
    **keep : {‘first’, ‘last’, False}, default ‘first’**
      중복을 삭제하는 방식입니다.

      - ‘first’ : 첫 번째 항목을 제외한 중복을 `True`로 표시합니다.
      - ‘last’ : 마지막 항목을 제외한 중복을 `True`로 표시합니다.
      - `False` : 모든 중복을 `True`로 표시합니다.

  **반환값:**
    **Series[bool]**
      `keep`에 따라 각 값이 중복된 값인지를 나타내는 Series입니다.

  더 보기

  **[`Index.duplicated`](https://pandas.pydata.org/docs/reference/api/pandas.Index.duplicated.html)**
    pandas.Index의 동등한 메서드입니다.

  **[`DataFrame.duplicated`](pandas.DataFrame.duplicated.md#pandas.DataFrame.duplicated "pandas.DataFrame.duplicated")**
    pandas.DataFrame의 동등한 메서드입니다.

  **[`Series.drop_duplicates`](pandas.Series.drop_duplicates.md#pandas.Series.drop_duplicates "pandas.Series.drop_duplicates")**
    Series에서 중복된 값을 제거합니다.

  예제

  기본적으로 중복된 값의 각 집합에서 첫 번째 항목은 False로, 나머지는 모두 True로 설정됩니다.

  ```python
  >>> animals = pd.Series(["llama", "cow", "llama", "beetle", "llama"])
  >>> animals.duplicated()
  0    False
  1    False
  2     True
  3    False
  4     True
  dtype: bool
  ```

  이는 다음과 동등합니다

  ```python
  >>> animals.duplicated(keep="first")
  0    False
  1    False
  2     True
  3    False
  4     True
  dtype: bool
  ```

  ‘last’를 사용하면 중복된 값의 각 집합에서 마지막 항목은 False로, 나머지는 모두 True로 설정됩니다.

  ```python
  >>> animals.duplicated(keep="last")
  0     True
  1    False
  2     True
  3    False
  4    False
  dtype: bool
  ```

  keep을 `False`로 설정하면 모든 중복이 True입니다.

  ```python
  >>> animals.duplicated(keep=False)
  0     True
  1    False
  2     True
  3    False
  4     True
  dtype: bool
  ```
