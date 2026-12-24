<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.str.join.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.str.join

**Series.str.join(*sep*)**
  Series/Index에 요소로 들어 있는 리스트를 전달된 구분자로 이어 붙입니다.

  Series의 요소 자체가 리스트이면 함수에 전달된 구분자를 사용해 이러한 리스트의 내용을 결합합니다. 이 함수는 [`str.join()`](../../../python/builtins/stdtypes.md#str.join "(in Python v3.15)")에 해당합니다.

  **매개변수:**
    **sep : str**
      리스트 항목 사이에 사용할 구분자입니다.

  **반환값:**
    **Series/Index: object**
      구분자를 사이에 넣어 연결한 리스트 항목입니다.

  **예외:**
    **AttributeError**
      제공한 Series에 문자열도 리스트도 없는 경우.

  더 보기

  **[`str.join`](../../../python/builtins/stdtypes.md#str.join "(in Python v3.15)")**
    이 메서드의 표준 라이브러리 버전입니다.

  **[`Series.str.split`](pandas.Series.str.split.md#pandas.Series.str.split "pandas.Series.str.split")**
    주어진 구분자를 기준으로 문자열을 분할합니다.

  비고

  리스트 항목 중 하나라도 문자열 객체가 아니면 결합 결과는 NaN입니다.

  예제

  문자열이 아닌 요소가 포함된 리스트의 예입니다.

  ```python
  >>> s = pd.Series(
  ...     [
  ...         ["lion", "elephant", "zebra"],
  ...         [1.1, 2.2, 3.3],
  ...         ["cat", np.nan, "dog"],
  ...         ["cow", 4.5, "goat"],
  ...         ["duck", ["swan", "fish"], "guppy"],
  ...     ]
  ... )
  >>> s
  0        [lion, elephant, zebra]
  1                [1.1, 2.2, 3.3]
  2                [cat, nan, dog]
  3               [cow, 4.5, goat]
  4    [duck, [swan, fish], guppy]
  dtype: object
  ```

  ‘-‘를 사용해 모든 리스트를 결합합니다. str이 아닌 타입의 객체가 포함된 리스트는 NaN이 됩니다.

  ```python
  >>> s.str.join("-")
  0    lion-elephant-zebra
  1                    NaN
  2                    NaN
  3                    NaN
  4                    NaN
  dtype: object
  ```
