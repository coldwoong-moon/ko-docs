<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.iloc.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.iloc

**property DataFrame.iloc**
  위치로 선택하기 위한, 순수하게 정수 위치에 기반한 인덱싱입니다.

  버전 3.0에서 변경: 튜플을 반환하는 콜러블을 입력으로 사용하는 것은 사용 중단되었습니다.

  `.iloc[]`은 주로 정수 위치(축의 `0`부터 `length-1`까지)를 기반으로 하지만, 불리언 배열과 함께 사용할 수도 있습니다.

  허용되는 입력은 다음과 같습니다.

  - 정수, 예: `5`.
  - 정수의 리스트 또는 배열, 예: `[4, 3, 0]`.
  - 정수로 된 슬라이스 객체, 예: `1:7`.
  - 불리언 배열.
  - 인수 하나(호출한 Series 또는 DataFrame)를 받아 인덱싱에 유효한 출력(위의 항목 중 하나)을 반환하는 `callable` 함수. 메서드 체인에서 호출한 객체에 대한 참조는 없지만 어떤 값을 기준으로 선택하고 싶을 때 유용합니다.
  - 행 인덱스와 열 인덱스의 튜플. 튜플의 요소는 위의 입력 중 하나로 이루어집니다. 예: `(0, 1)`.

  요청한 인덱서가 범위를 벗어나면 `.iloc`는 `IndexError`를 발생시킵니다. 다만 *슬라이스* 인덱서는 범위를 벗어난 인덱싱을 허용합니다(이는 Python/NumPy *슬라이스* 의미 체계를 따릅니다).

  자세한 내용은 [위치로 선택하기](../../user_guide/indexing.md#indexing-integer)를 참고하세요.

  더 보기

  **[`DataFrame.iat`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.iat.html)**
    빠른 정수 위치 스칼라 접근자입니다.

  **[`DataFrame.loc`](pandas.DataFrame.loc.md#pandas.DataFrame.loc "pandas.DataFrame.loc")**
    레이블로 선택하기 위한, 순수하게 레이블 위치 기반인 인덱서입니다.

  **[`Series.iloc`](pandas.Series.iloc.md#pandas.Series.iloc "pandas.Series.iloc")**
    위치로 선택하기 위한, 순수하게 정수 위치에 기반한 인덱싱입니다.

  예제

  ```python
  >>> mydict = [
  ...     {"a": 1, "b": 2, "c": 3, "d": 4},
  ...     {"a": 100, "b": 200, "c": 300, "d": 400},
  ...     {"a": 1000, "b": 2000, "c": 3000, "d": 4000},
  ... ]
  >>> df = pd.DataFrame(mydict)
  >>> df
        a     b     c     d
  0     1     2     3     4
  1   100   200   300   400
  2  1000  2000  3000  4000
  ```

  **행만 인덱싱하기**

  스칼라 정수를 사용하는 경우입니다.

  ```python
  >>> type(df.iloc[0])
  <class 'pandas.Series'>
  >>> df.iloc[0]
  a    1
  b    2
  c    3
  d    4
  Name: 0, dtype: int64
  ```

  정수의 리스트를 사용하는 경우입니다.

  ```python
  >>> df.iloc[[0]]
     a  b  c  d
  0  1  2  3  4
  >>> type(df.iloc[[0]])
  <class 'pandas.DataFrame'>
  ```

  ```python
  >>> df.iloc[[0, 1]]
       a    b    c    d
  0    1    2    3    4
  1  100  200  300  400
  ```

  slice 객체를 사용하는 경우입니다.

  ```python
  >>> df.iloc[:3]
        a     b     c     d
  0     1     2     3     4
  1   100   200   300   400
  2  1000  2000  3000  4000
  ```

  인덱스와 길이가 같은 불리언 마스크를 사용하는 경우입니다.

  ```python
  >>> df.iloc[[True, False, True]]
        a     b     c     d
  0     1     2     3     4
  2  1000  2000  3000  4000
  ```

  콜러블을 사용하는 경우이며, 메서드 체인에서 유용합니다. `lambda`에 전달되는 x는 슬라이싱하는 DataFrame입니다. 이 예는 인덱스 레이블이 짝수인 행을 선택합니다.

  ```python
  >>> df.iloc[lambda x: x.index % 2 == 0]
        a     b     c     d
  0     1     2     3     4
  2  1000  2000  3000  4000
  ```

  **두 축 모두 인덱싱하기**

  인덱스와 열에 서로 다른 유형의 인덱서를 섞어 사용할 수 있습니다. 축 전체를 선택하려면 `:`를 사용합니다.

  스칼라 정수를 사용하는 경우입니다.

  ```python
  >>> df.iloc[0, 1]
  2
  ```

  정수의 리스트를 사용하는 경우입니다.

  ```python
  >>> df.iloc[[0, 2], [1, 3]]
        b     d
  0     2     4
  2  2000  4000
  ```

  slice 객체를 사용하는 경우입니다.

  ```python
  >>> df.iloc[1:3, 0:3]
        a     b     c
  1   100   200   300
  2  1000  2000  3000
  ```

  열과 길이가 일치하는 불리언 배열을 사용하는 경우입니다.

  ```python
  >>> df.iloc[:, [True, False, True, False]]
        a     c
  0     1     3
  1   100   300
  2  1000  3000
  ```

  Series나 DataFrame을 받는 콜러블 함수를 사용하는 경우입니다.

  ```python
  >>> df.iloc[:, lambda df: [0, 2]]
        a     c
  0     1     3
  1   100   300
  2  1000  3000
  ```

  **명시적인 축을 따라 선택하기**

  `.iloc`를 `axis` 인수와 함께 호출하면 해당 축에 단일 인덱서를 적용할 수 있습니다.

  ```python
  >>> df.iloc(axis=0)[1]
  a    100
  b    200
  c    300
  d    400
  Name: 1, dtype: int64
  ```

  ```python
  >>> df.iloc(axis=1)[1]
  0       2
  1     200
  2    2000
  Name: b, dtype: int64
  ```
