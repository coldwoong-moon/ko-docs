<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.astype.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.astype

**DataFrame.astype(*dtype*, *copy=<no_default>*, *errors='raise'*)**
  pandas 객체를 지정한 dtype `dtype`으로 형 변환합니다.

  이 메서드를 사용하면 DataFrame과 Series를 포함한 pandas 객체의 데이터 타입을 지정한 dtype으로 변환할 수 있습니다. 객체 전체를 하나의 데이터 타입으로 캐스팅하거나, 매핑을 사용해 개별 열에 서로 다른 데이터 타입을 적용할 수 있습니다.

  **매개변수:**
    **dtype : str, data type, Series or Mapping of column name -> data type**
      str, numpy.dtype, pandas.ExtensionDtype 또는 Python 타입을 사용해 pandas 객체 전체를 같은 타입으로 캐스팅합니다. 또는 {col: dtype, …}과 같은 매핑을 사용해 DataFrame의 열 하나 이상을 열별 타입으로 캐스팅합니다. 여기서 col은 열 레이블이고 dtype은 numpy.dtype 또는 Python 타입입니다. 매핑은 `dict`이거나 열 레이블을 인덱스로 하는 [`Series`](pandas.Series.md#pandas.Series "pandas.Series")일 수 있으며, 레이블이 매핑에 없는 열은 변경되지 않습니다. Python 타입(예: `int`, `float`, `str`, `bool`)은 대응하는 dtype으로 매핑됩니다. `datetime.datetime`처럼 그러한 매핑이 없는 타입은 `TypeError`를 발생시킵니다.

    **copy : bool, default False**
      이 키워드는 이제 무시됩니다. 값을 바꾸어도 메서드에 아무런 영향이 없습니다.

      버전 3.0.0부터 폐지됨: 이 키워드는 무시되며 pandas 4.0에서 제거될 예정입니다. pandas 3.0부터 이 메서드는 필요할 때까지 복사를 미루는 지연 복사 메커니즘(Copy-on-Write)을 사용해 항상 새 객체를 반환합니다. 자세한 내용은 [Copy-on-Write 사용자 안내서](https://pandas.pydata.org/docs/dev/user_guide/migration.html)를 참고하세요.

    **errors : {‘raise’, ‘ignore’}, default ‘raise’**
      데이터가 지정한 dtype에 유효하지 않을 때 예외를 발생시킬지 제어합니다.

      - `raise` : 예외가 발생하도록 허용합니다
      - `ignore` : 예외를 억제합니다. 오류가 발생하면 원래 객체를 반환합니다.

      이는 `dtype` 매핑의 키 중 열 레이블이 아닌 것(Series의 경우 그 이름이 아닌 것)에는 적용되지 않습니다. 그러한 키는 항상 `KeyError`를 발생시킵니다.

  **반환값:**
    **same type as caller**
      지정한 `dtype`으로 캐스팅된 pandas 객체입니다.

  더 보기

  **[`to_datetime`](pandas.to_datetime.md#pandas.to_datetime "pandas.to_datetime")**
    인수를 datetime으로 변환합니다.

  **[`to_timedelta`](pandas.to_timedelta.md#pandas.to_timedelta "pandas.to_timedelta")**
    인수를 timedelta로 변환합니다.

  **[`to_numeric`](pandas.to_numeric.md#pandas.to_numeric "pandas.to_numeric")**
    인수를 숫자 타입으로 변환합니다.

  **[`numpy.ndarray.astype`](https://numpy.org/doc/stable/reference/generated/numpy.ndarray.astype.html#numpy.ndarray.astype "(numpyref에서)")**
    numpy 배열을 지정한 타입으로 변환합니다.

  비고

  버전 2.0.0에서 변경: `astype`을 사용해 시간대 정보가 없는 dtype을 시간대 정보가 있는 dtype으로 변환하면 예외가 발생합니다. 대신 [`Series.dt.tz_localize()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.tz_localize.html)를 사용하세요.

  예제

  DataFrame을 만듭니다.

  ```python
  >>> d = {"col1": [1, 2], "col2": [3, 4]}
  >>> df = pd.DataFrame(data=d)
  >>> df.dtypes
  col1    int64
  col2    int64
  dtype: object
  ```

  모든 열을 int32로 캐스팅합니다.

  ```python
  >>> df.astype("int32").dtypes
  col1    int32
  col2    int32
  dtype: object
  ```

  딕셔너리를 사용해 col1을 int32로 캐스팅합니다.

  ```python
  >>> df.astype({"col1": "int32"}).dtypes
  col1    int32
  col2    int64
  dtype: object
  ```

  Series를 만듭니다.

  ```python
  >>> ser = pd.Series([1, 2], dtype="int32")
  >>> ser
  0    1
  1    2
  dtype: int32
  >>> ser.astype("int64")
  0    1
  1    2
  dtype: int64
  ```

  범주형 타입으로 변환합니다.

  ```python
  >>> ser.astype("category")
  0    1
  1    2
  dtype: category
  Categories (2, int32): [1, 2]
  ```

  사용자 정의 순서를 가진 순서 있는 범주형 타입으로 변환합니다.

  ```python
  >>> from pandas.api.types import CategoricalDtype
  >>> cat_dtype = CategoricalDtype(categories=[2, 1], ordered=True)
  >>> ser.astype(cat_dtype)
  0    1
  1    2
  dtype: category
  Categories (2, int64): [2 < 1]
  ```

  날짜로 이루어진 Series를 만듭니다.

  ```python
  >>> ser_date = pd.Series(pd.date_range("20200101", periods=3))
  >>> ser_date
  0   2020-01-01
  1   2020-01-02
  2   2020-01-03
  dtype: datetime64[us]
  ```
