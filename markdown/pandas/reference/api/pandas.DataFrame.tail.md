<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.tail.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.tail

**DataFrame.tail(*n=5*)**
  마지막 n개의 행을 반환합니다.

  이 함수는 위치를 기준으로 객체의 마지막 n개 행을 반환합니다. 예를 들어 행을 정렬하거나 추가한 후 데이터를 빠르게 확인할 때 유용합니다.

  n이 음수이면 이 함수는 처음 |n|개 행을 제외한 모든 행을 반환하며, `df[|n|:]`과 동등합니다.

  `n`이 행 수보다 크면 이 함수는 모든 행을 반환합니다.

  **매개변수:**
    **n : int, default 5**
      선택할 행의 수입니다.

  **반환값:**
    **type of caller**
      호출한 객체의 마지막 n개 행입니다.

  더 보기

  **[`DataFrame.head`](pandas.DataFrame.head.md#pandas.DataFrame.head "pandas.DataFrame.head")**
    호출한 객체의 처음 n개 행입니다.

  예제

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "animal": [
  ...             "alligator",
  ...             "bee",
  ...             "falcon",
  ...             "lion",
  ...             "monkey",
  ...             "parrot",
  ...             "shark",
  ...             "whale",
  ...             "zebra",
  ...         ]
  ...     }
  ... )
  >>> df
        animal
  0  alligator
  1        bee
  2     falcon
  3       lion
  4     monkey
  5     parrot
  6      shark
  7      whale
  8      zebra
  ```

  마지막 5줄 보기

  ```python
  >>> df.tail()
     animal
  4  monkey
  5  parrot
  6   shark
  7   whale
  8   zebra
  ```

  마지막 n줄 보기(이 경우 3줄)

  ```python
  >>> df.tail(3)
    animal
  6  shark
  7  whale
  8  zebra
  ```

  n이 음수인 경우

  ```python
  >>> df.tail(-3)
     animal
  3    lion
  4  monkey
  5  parrot
  6   shark
  7   whale
  8   zebra
  ```
