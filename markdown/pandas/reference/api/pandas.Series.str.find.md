<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.str.find.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.str.find

**Series.str.find(*sub*, *start=0*, *end=None*)**
  Series/Index의 각 문자열에서 가장 낮은 인덱스를 반환합니다.

  반환되는 각 인덱스는 부분 문자열이 [start:end] 사이에 완전히 포함되는 위치에 해당합니다. 찾지 못하면 -1을 반환합니다. 표준 [`str.find()`](../../../python/builtins/stdtypes.md#str.find "(in Python v3.15)")와 동등합니다.

  **매개변수:**
    **sub : str**
      검색할 부분 문자열입니다.

    **start : int**
      왼쪽 경계 인덱스입니다.

    **end : int**
      오른쪽 경계 인덱스입니다.

  **반환값:**
    **int의 Series 또는 Index입니다.**
      입력의 각 문자열에서 부분 문자열을 찾은 위치에 해당하는 가장 낮은 인덱스의 Series(입력이 Series인 경우) 또는 Index(입력이 Index인 경우)입니다.

  더 보기

  **[`rfind`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.rfind.html#pandas.Series.str.rfind "(pandasref에서)")**
    각 문자열에서 가장 높은 인덱스를 반환합니다.

  예제

  Series.str.find의 경우:

  ```python
  >>> ser = pd.Series(["_cow_", "duck_", "do_v_e"])
  >>> ser.str.find("_")
  0   0
  1   4
  2   2
  dtype: int64
  ```

  Series.str.rfind의 경우:

  ```python
  >>> ser = pd.Series(["_cow_", "duck_", "do_v_e"])
  >>> ser.str.rfind("_")
  0   4
  1   4
  2   4
  dtype: int64
  ```
