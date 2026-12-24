<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.round.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.round

**Series.round(*decimals=0*, args*, *kwargs*)**
  Series의 각 값을 주어진 소수 자릿수로 반올림합니다.

  이 메서드는 각 요소를 지정한 소수 자릿수로 반올림한 새 Series를 반환합니다. 절반이면 짝수로 반올림하는 전략을 사용합니다.

  **매개변수:**
    **decimals : int, default 0**
      반올림할 소수 자릿수입니다. decimals가 음수이면 소수점 왼쪽의 자릿수를 지정합니다.

    ***args, kwargs**
      추가 인수와 키워드는 아무 효과가 없지만 NumPy와의 호환성을 위해 허용될 수 있습니다. 자세한 내용은 [NumPy 호환성 kwargs](../../user_guide/gotchas.md#gotchas-numpy-kwargs)를 참고하세요.

  **반환값:**
    **Series**
      Series의 값을 반올림한 결과입니다.

  더 보기

  **[`numpy.around`](https://numpy.org/doc/stable/reference/generated/numpy.around.html#numpy.around "(numpyref에서)")**
    np.array의 값을 반올림합니다.

  **[`DataFrame.round`](pandas.DataFrame.round.md#pandas.DataFrame.round "pandas.DataFrame.round")**
    DataFrame의 값을 반올림합니다.

  **[`Series.dt.round`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.round.html)**
    데이터의 값을 지정한 freq로 반올림합니다.

  비고

  반올림한 두 소숫값의 정확히 중간에 있는 값은 가장 가까운 짝수 값으로 반올림합니다(예: -0.5와 0.5는 0.0으로, 1.5와 2.5는 2.0으로 반올림합니다).

  예제

  ```python
  >>> s = pd.Series([-0.5, 0.1, 2.5, 1.3, 2.7])
  >>> s.round()
  0   -0.0
  1    0.0
  2    2.0
  3    1.0
  4    3.0
  dtype: float64
  ```
