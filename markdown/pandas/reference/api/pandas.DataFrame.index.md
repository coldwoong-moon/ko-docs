<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.index.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.index

**DataFrame.index**
  DataFrame의 인덱스(행 레이블)입니다.

  DataFrame의 인덱스는 각 행을 식별하는 일련의 레이블입니다. 레이블은 정수, 문자열 또는 그 밖의 해시 가능한 타입일 수 있습니다. 인덱스는 레이블 기반 접근과 정렬(맞춤)에 사용되며, 이 어트리뷰트를 사용해 접근하거나 수정할 수 있습니다.

  **반환값:**
    **pandas.Index**
      DataFrame의 인덱스 레이블입니다.

  더 보기

  **[`DataFrame.columns`](pandas.DataFrame.columns.md#pandas.DataFrame.columns "pandas.DataFrame.columns")**
    DataFrame의 열 레이블입니다.

  **[`DataFrame.to_numpy`](pandas.DataFrame.to_numpy.md#pandas.DataFrame.to_numpy "pandas.DataFrame.to_numpy")**
    DataFrame을 NumPy 배열로 변환합니다.

  예제

  ```python
  >>> df = pd.DataFrame({'Name': ['Alice', 'Bob', 'Aritra'],
  ...                    'Age': [25, 30, 35],
  ...                    'Location': ['Seattle', 'New York', 'Kona']},
  ...                   index=([10, 20, 30]))
  >>> df.index
  Index([10, 20, 30], dtype='int64')
  ```

  이 예제에서는 Name, Age, Location 정보를 포함하는 3행 3열의 DataFrame을 만듭니다. 인덱스 레이블을 정수 10, 20, 30으로 설정합니다. 그런 다음 DataFrame의 index 어트리뷰트에 접근하면 인덱스 레이블을 담은 Index 객체가 반환됩니다.

  ```python
  >>> df.index = [100, 200, 300]
  >>> df
      Name  Age Location
  100  Alice   25  Seattle
  200    Bob   30 New York
  300  Aritra  35    Kona
  ```

  이 예제에서는 index 어트리뷰트에 새 레이블 리스트를 할당해 DataFrame의 인덱스 레이블을 수정합니다. 그러면 DataFrame이 새 레이블로 업데이트되고, 출력에 수정된 DataFrame이 표시됩니다.
