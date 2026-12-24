<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.str.get_dummies.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.str.get_dummies

**Series.str.get_dummies(*sep='|'*, *dtype=None*)**
  Series에 대한 더미/지시 변수의 DataFrame을 반환합니다.

  Series의 각 문자열을 sep으로 분할하고 더미/지시 변수의 DataFrame으로 반환합니다.

  **매개변수:**
    **sep : str, default “|”**
      분할 기준으로 사용할 문자열입니다.

    **dtype : dtype, default np.int64**
      새 열의 데이터 타입입니다. 하나의 dtype만 허용됩니다.

  **반환값:**
    **DataFrame**
      Series의 값에 해당하는 더미 변수입니다.

  더 보기

  **[`get_dummies`](pandas.get_dummies.md#pandas.get_dummies "pandas.get_dummies")**
    범주형 변수를 더미/지시 변수로 변환합니다.

  예제

  ```python
  >>> pd.Series(["a|b", "a", "a|c"]).str.get_dummies()
     a  b  c
  0  1  1  0
  1  1  0  0
  2  1  0  1
  ```

  ```python
  >>> pd.Series(["a|b", np.nan, "a|c"]).str.get_dummies()
     a  b  c
  0  1  1  0
  1  0  0  0
  2  1  0  1
  ```

  ```python
  >>> pd.Series(["a|b", np.nan, "a|c"]).str.get_dummies(dtype=bool)
          a      b      c
  0   True   True    False
  1   False  False   False
  2   True   False   True
  ```
