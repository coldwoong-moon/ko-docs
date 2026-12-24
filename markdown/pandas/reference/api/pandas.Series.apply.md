<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.apply.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.apply

**Series.apply(*func*, *args=()*, *, *by_row='compat'*, *kwargs*)**
  Series의 값에 함수를 호출합니다.

  ufunc(Series 전체에 적용되는 NumPy 함수) 또는 단일 값에만 동작하는 Python 함수일 수 있습니다.

  **매개변수:**
    **func : function**
      적용할 Python 함수 또는 NumPy ufunc입니다.

    **args : tuple**
      func에서 Series 값 다음에 전달되는 위치 인수입니다.

    **by_row : False or “compat”, default “compat”**
      `"compat"`이고 func가 콜러블이면 `Series.map`처럼 Series의 각 요소가 func에 전달됩니다. func가 콜러블의 리스트나 딕셔너리이면 먼저 각 func를 pandas 메서드로 변환하려고 시도합니다. 그것이 동작하지 않으면 `by_row="compat"`으로 apply를 다시 호출하고, 그것도 실패하면 `by_row=False`로 apply를 다시 호출합니다(하위 호환). False이면 Series 전체가 한 번에 func에 전달됩니다.

      `func`가 문자열이면 `by_row`는 아무 효과가 없습니다.

      버전 2.1.0에 추가.

    **kwargs**
      func에 전달되는 추가 키워드 인수입니다.

  **반환값:**
    **Series 또는 DataFrame**
      func가 Series 객체를 반환하면 결과는 DataFrame입니다.

  더 보기

  **[`Series.map`](pandas.Series.map.md#pandas.Series.map "pandas.Series.map")**
    요소별 연산에 사용합니다.

  **[`Series.agg`](pandas.Series.agg.md#pandas.Series.agg "pandas.Series.agg")**
    집계 유형의 연산만 수행합니다.

  **[`Series.transform`](pandas.Series.transform.md#pandas.Series.transform "pandas.Series.transform")**
    변환 유형의 연산만 수행합니다.

  비고

  전달된 객체를 변경하는 함수는 예기치 않은 동작이나 오류를 일으킬 수 있으며 지원되지 않습니다. 자세한 내용은 [사용자 정의 함수(UDF) 메서드에서의 변경](../../user_guide/gotchas.md#gotchas-udf-mutation)을 참고하세요.

  예제

  각 도시의 일반적인 여름 기온을 담은 Series를 만듭니다.

  ```python
  >>> s = pd.Series([20, 21, 12], index=["London", "New York", "Helsinki"])
  >>> s
  London      20
  New York    21
  Helsinki    12
  dtype: int64
  ```

  함수를 정의하고 `apply()`에 인수로 전달해 값을 제곱합니다.

  ```python
  >>> def square(x):
  ...     return x**2
  >>> s.apply(square)
  London      400
  New York    441
  Helsinki    144
  dtype: int64
  ```

  익명 함수를 `apply()`에 인수로 전달해 값을 제곱합니다.

  ```python
  >>> s.apply(lambda x: x**2)
  London      400
  New York    441
  Helsinki    144
  dtype: int64
  ```

  추가 위치 인수가 필요한 사용자 정의 함수를 정의하고 `args` 키워드를 사용해 이러한 추가 인수를 전달합니다.

  ```python
  >>> def subtract_custom_value(x, custom_value):
  ...     return x - custom_value
  ```

  ```python
  >>> s.apply(subtract_custom_value, args=(5,))
  London      15
  New York    16
  Helsinki     7
  dtype: int64
  ```

  키워드 인수를 받는 사용자 정의 함수를 정의하고 이러한 인수를 `apply`에 전달합니다.

  ```python
  >>> def add_custom_values(x, **kwargs):
  ...     for month in kwargs:
  ...         x += kwargs[month]
  ...     return x
  ```

  ```python
  >>> s.apply(add_custom_values, june=30, july=20, august=25)
  London      95
  New York    96
  Helsinki    87
  dtype: int64
  ```

  NumPy 라이브러리의 함수를 사용합니다.

  ```python
  >>> s.apply(np.log)
  London      2.995732
  New York    3.044522
  Helsinki    2.484907
  dtype: float64
  ```
