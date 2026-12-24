<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.str.pad.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.str.pad

**Series.str.pad(*width*, *side='left'*, *fillchar=' '*)**
  Series/Index의 문자열을 width까지 채웁니다.

  이 함수는 Series 또는 Index의 문자열을 지정한 너비로 채우며, 남는 공간을 선택한 문자로 메웁니다. 채움 위치를 왼쪽, 오른쪽 또는 양쪽으로 유연하게 지정할 수 있습니다. 데이터 처리에서 텍스트를 정렬하거나 문자열 길이를 일정하게 맞추도록 문자열의 형식을 지정할 때 유용합니다.

  **매개변수:**
    **width : int**
      결과 문자열의 최소 너비입니다. 추가 문자는 fillchar에 정의된 문자로 채웁니다.

    **side : {‘left’, ‘right’, ‘both’}, default ‘left’**
      결과 문자열을 채울 쪽입니다.

    **fillchar : str, default ‘ ‘**
      채우는 데 사용할 추가 문자이며, 기본값은 공백입니다.

  **반환값:**
    **Series or Index of object**
      객체에 최소 문자 수를 갖춘 Series 또는 Index를 반환합니다.

  더 보기

  **[`Series.str.rjust`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.rjust.html)**
    임의의 문자로 문자열의 왼쪽을 채웁니다. `Series.str.pad(side='left')`와 동등합니다.

  **[`Series.str.ljust`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.ljust.html)**
    임의의 문자로 문자열의 오른쪽을 채웁니다. `Series.str.pad(side='right')`와 동등합니다.

  **[`Series.str.center`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.center.html)**
    임의의 문자로 문자열의 양쪽을 채웁니다. `Series.str.pad(side='both')`와 동등합니다.

  **[`Series.str.zfill`](pandas.Series.str.zfill.md#pandas.Series.str.zfill "pandas.Series.str.zfill")**
    앞에 ‘0’ 문자를 붙여 Series/Index의 문자열을 채웁니다. `Series.str.pad(side='left', fillchar='0')`과 동등합니다.

  예제

  ```python
  >>> s = pd.Series(["caribou", "tiger"])
  >>> s
  0    caribou
  1      tiger
  dtype: str
  ```

  ```python
  >>> s.str.pad(width=10)
  0       caribou
  1         tiger
  dtype: str
  ```

  ```python
  >>> s.str.pad(width=10, side="right", fillchar="-")
  0    caribou---
  1    tiger-----
  dtype: str
  ```

  ```python
  >>> s.str.pad(width=10, side="both", fillchar="-")
  0    -caribou--
  1    --tiger---
  dtype: str
  ```
