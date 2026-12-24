<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.to_frame.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.to_frame

**Series.to_frame(*name=<no_default>*)**
  Series를 DataFrame으로 변환합니다.

  결과 DataFrame에는 열이 하나 있습니다. 열의 이름은 `name` 매개변수로 설정할 수 있으며, 설정하지 않으면 기본값은 Series의 이름입니다.

  **매개변수:**
    **name : object, optional**
      전달된 이름이 Series의 이름을 대신합니다(이름이 있는 경우).

  **반환값:**
    **DataFrame**
      Series의 DataFrame 표현입니다.

  더 보기

  **[`Series.to_dict`](pandas.Series.to_dict.md#pandas.Series.to_dict "pandas.Series.to_dict")**
    Series를 dict 객체로 변환합니다.

  예제

  ```python
  >>> s = pd.Series(["a", "b", "c"], name="vals")
  >>> s.to_frame()
    vals
  0    a
  1    b
  2    c
  ```
