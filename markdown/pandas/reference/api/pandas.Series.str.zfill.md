<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.str.zfill.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.str.zfill

**Series.str.zfill(*width*)**
  앞에 ‘0’ 문자를 붙여 Series/Index의 문자열을 채웁니다.

  Series/Index의 문자열 왼쪽을 ‘0’ 문자로 채워 전체 문자열 길이가 width가 되도록 합니다. 길이가 width 이상인 Series/Index의 문자열은 변경되지 않습니다.

  **매개변수:**
    **width : int**
      결과 문자열의 최소 길이입니다. 길이가 width보다 짧은 문자열은 앞에 ‘0’ 문자를 붙입니다.

  **반환값:**
    **객체의 Series/Index입니다.**
      문자열 앞에 ‘0’ 문자를 붙인 Series 또는 Index입니다.

  더 보기

  **[`Series.str.rjust`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.rjust.html)**
    임의의 문자로 문자열의 왼쪽을 채웁니다.

  **[`Series.str.ljust`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.ljust.html)**
    임의의 문자로 문자열의 오른쪽을 채웁니다.

  **[`Series.str.pad`](pandas.Series.str.pad.md#pandas.Series.str.pad "pandas.Series.str.pad")**
    임의의 문자로 문자열의 지정한 쪽을 채웁니다.

  **[`Series.str.center`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.center.html)**
    임의의 문자로 문자열의 양쪽을 채웁니다.

  비고

  [`str.zfill()`](../../../python/builtins/stdtypes.md#str.zfill "(in Python v3.15)")과 같은 규칙을 따릅니다. 앞에 오는 부호 문자(‘+’/’-‘)는 문자열 맨 앞에 유지되고 ‘0’ 채움은 그 뒤에 삽입됩니다.

  예제

  ```python
  >>> s = pd.Series(["-1", "1", "1000", 10, np.nan])
  >>> s
  0      -1
  1       1
  2    1000
  3      10
  4     NaN
  dtype: object
  ```

  `10`과 `NaN`은 문자열이 아니므로 `NaN`으로 변환된다는 점에 유의하세요. `'-1'`의 음수 부호는 [`str.zfill()`](../../../python/builtins/stdtypes.md#str.zfill "(in Python v3.15)")과 마찬가지로 문자열 맨 앞에 유지되고 ‘0’ 채움은 그 뒤에 삽입됩니다. `1000`은 width보다 길므로 변경되지 않습니다.

  ```python
  >>> s.str.zfill(3)
  0     -01
  1     001
  2    1000
  3     NaN
  4     NaN
  dtype: object
  ```
