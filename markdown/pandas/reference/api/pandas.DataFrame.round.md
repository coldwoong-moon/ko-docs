<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.round.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.round

**DataFrame.round(*decimals=0*, args*, *kwargs*)**
  DataFrame의 숫자 열을 열마다 다르게 지정할 수 있는 소수 자릿수로 반올림합니다.

  열 이름을 원하는 정밀도에 매핑하는 딕셔너리나 Series를 전달하면 각 열을 서로 다른 소수점 자릿수로 반올림할 수 있습니다. 숫자가 아닌 열은 변경되지 않습니다.

  **매개변수:**
    **decimals : int, dict, Series**
      각 열을 반올림할 소수점 자릿수입니다. int를 지정하면 모든 열을 같은 자릿수로 반올림합니다. 딕셔너리와 Series를 지정하면 열마다 다른 자릿수로 반올림합니다. decimals가 딕셔너리형이면 열 이름이 키에 있어야 하고, decimals가 Series이면 인덱스에 있어야 합니다. decimals에 포함되지 않은 열은 그대로 둡니다. decimals의 요소 중 입력의 열이 아닌 것은 무시됩니다.

    ***args**
      추가 키워드 인수는 아무 효과가 없지만 NumPy와의 호환성을 위해 허용될 수 있습니다. 자세한 내용은 [NumPy 호환성 kwargs](../../user_guide/gotchas.md#gotchas-numpy-kwargs)를 참고하세요.

    **kwargs**
      추가 키워드 인수는 아무 효과가 없지만 NumPy와의 호환성을 위해 허용될 수 있습니다. 자세한 내용은 [NumPy 호환성 kwargs](../../user_guide/gotchas.md#gotchas-numpy-kwargs)를 참고하세요.

  **반환값:**
    **DataFrame**
      해당 열을 지정한 소수점 자릿수로 반올림한 DataFrame입니다.

  더 보기

  **[`numpy.around`](https://numpy.org/doc/stable/reference/generated/numpy.around.html#numpy.around "(numpyref에서)")**
    NumPy 배열을 주어진 소수점 자릿수로 반올림합니다.

  **[`Series.round`](pandas.Series.round.md#pandas.Series.round "pandas.Series.round")**
    Series를 주어진 소수점 자릿수로 반올림합니다.

  비고

  반올림한 두 소숫값의 정확히 중간에 있는 값은 가장 가까운 짝수 값으로 반올림합니다(예: -0.5와 0.5는 0.0으로, 1.5와 2.5는 2.0으로 반올림합니다).

  예제

  ```python
  >>> df = pd.DataFrame(
  ...     [(0.21, 0.32), (0.01, 0.67), (0.66, 0.03), (0.21, 0.18)],
  ...     columns=["dogs", "cats"],
  ... )
  >>> df
      dogs  cats
  0  0.21  0.32
  1  0.01  0.67
  2  0.66  0.03
  3  0.21  0.18
  ```

  정수를 전달하면 모든 열을 같은 소수점 자릿수로 반올림합니다.

  ```python
  >>> df.round(1)
      dogs  cats
  0   0.2   0.3
  1   0.0   0.7
  2   0.7   0.0
  3   0.2   0.2
  ```

  딕셔너리를 사용하면 열 이름을 키로, 소수점 자릿수를 값으로 하여 특정 열의 자릿수를 지정할 수 있습니다.

  ```python
  >>> df.round({"dogs": 1, "cats": 0})
      dogs  cats
  0   0.2   0.0
  1   0.0   1.0
  2   0.7   0.0
  3   0.2   0.0
  ```

  Series를 사용하면 열 이름을 인덱스로, 소수점 자릿수를 값으로 하여 특정 열의 자릿수를 지정할 수 있습니다.

  ```python
  >>> decimals = pd.Series([0, 1], index=["cats", "dogs"])
  >>> df.round(decimals)
      dogs  cats
  0   0.2   0.0
  1   0.0   1.0
  2   0.7   0.0
  3   0.2   0.0
  ```
