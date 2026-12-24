<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.T.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.T

**property DataFrame.T**
  DataFrame의 전치입니다.

  이 프로퍼티는 주대각선을 기준으로 데이터를 뒤집어 행과 열을 맞바꾼 DataFrame을 반환합니다.

  **반환값:**
    **DataFrame**
      전치된 DataFrame입니다.

  더 보기

  **[`DataFrame.transpose`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.transpose.html)**
    인덱스와 열을 전치합니다.

  예제

  ```python
  >>> df = pd.DataFrame({"col1": [1, 2], "col2": [3, 4]})
  >>> df
     col1  col2
  0     1     3
  1     2     4
  ```

  ```python
  >>> df.T
        0  1
  col1  1  2
  col2  3  4
  ```
