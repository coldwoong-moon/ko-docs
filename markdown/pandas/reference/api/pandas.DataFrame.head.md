<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.head.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.head

**DataFrame.head(*n=5*)**
  처음 n개의 행을 반환합니다.

  이 함수는 `df[:n]`과 같은 동작을 하며, 위치를 기준으로 처음 `n`개의 행을 반환합니다. 객체에 올바른 타입의 데이터가 있는지 빠르게 확인할 때 유용합니다.

  `n`이 양수이면 처음 `n`개의 행을 반환합니다. `n`이 0이면 빈 객체를 반환합니다. `n`이 음수이면 `df[:n]`의 동작과 마찬가지로 마지막 `|n|`개의 행을 제외한 모든 행을 반환합니다.

  `n`이 행 수보다 크면 이 함수는 모든 행을 반환합니다.

  **매개변수:**
    **n : int, default 5**
      선택할 행의 수입니다.

  **반환값:**
    **same type as caller**
      호출한 객체의 처음 n개 행입니다.

  더 보기

  **[`DataFrame.tail`](pandas.DataFrame.tail.md#pandas.DataFrame.tail "pandas.DataFrame.tail")**
    마지막 n개 행을 반환합니다.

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

  처음 5줄 보기

  ```python
  >>> df.head()
        animal
  0  alligator
  1        bee
  2     falcon
  3       lion
  4     monkey
  ```

  처음 n줄 보기(이 경우 3줄)

  ```python
  >>> df.head(3)
        animal
  0  alligator
  1        bee
  2     falcon
  ```

  n이 음수인 경우

  ```python
  >>> df.head(-3)
        animal
  0  alligator
  1        bee
  2     falcon
  3       lion
  4     monkey
  5     parrot
  ```
