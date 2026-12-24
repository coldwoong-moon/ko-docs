<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.values.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.values

**property DataFrame.values**
  DataFrame의 Numpy 표현을 반환합니다.

  경고

  대신 [`DataFrame.to_numpy()`](pandas.DataFrame.to_numpy.md#pandas.DataFrame.to_numpy "pandas.DataFrame.to_numpy")를 사용하는 것을 권장합니다. `.values`는 출력 `dtype`, 복사 의미론, 결측 항목을 채우는 데 사용할 값을 제어할 방법을 제공하지 않지만, [`DataFrame.to_numpy()`](pandas.DataFrame.to_numpy.md#pandas.DataFrame.to_numpy "pandas.DataFrame.to_numpy")는 이를 `dtype`, `copy`, `na_value` 인수로 제공합니다. 결과의 변경 가능 여부는 DataFrame의 내부 블록 배치에 따라서도 달라집니다. DataFrame이 단일 블록으로 구성되면 결과는 읽기 전용 뷰이며(쓰면 예외가 발생합니다), 여러 블록이 있으면 결과는 쓸 수 있는 사본이고 이를 변경해도 DataFrame에 반영되지 않습니다.

  DataFrame의 값만 반환되고 축 레이블은 제거됩니다.

  **반환값:**
    **numpy.ndarray**
      DataFrame의 값입니다.

  더 보기

  **[`DataFrame.to_numpy`](pandas.DataFrame.to_numpy.md#pandas.DataFrame.to_numpy "pandas.DataFrame.to_numpy")**
    이 메서드 대신 권장되는 방법입니다.

  **[`DataFrame.index`](pandas.DataFrame.index.md#pandas.DataFrame.index "pandas.DataFrame.index")**
    인덱스 레이블을 가져옵니다.

  **[`DataFrame.columns`](pandas.DataFrame.columns.md#pandas.DataFrame.columns "pandas.DataFrame.columns")**
    열 이름을 가져옵니다.

  비고

  반환된 배열은 쓰기용이 아닙니다. DataFrame이 단일 NumPy 배열(단일 dtype, 단일 블록)로 구성되면 결과는 읽기 전용 뷰입니다. DataFrame에 여러 내부 블록이 있으면(예: 새 열을 추가한 후) 결과는 사본이며 이를 수정해도 원본 DataFrame에 반영되지 않습니다. 복사 동작을 더 명시적으로 제어하려면 [`DataFrame.to_numpy()`](pandas.DataFrame.to_numpy.md#pandas.DataFrame.to_numpy "pandas.DataFrame.to_numpy")를 사용하고, 값을 제자리에서 수정하려면 [`DataFrame.iloc`](pandas.DataFrame.iloc.md#pandas.DataFrame.iloc "pandas.DataFrame.iloc")을 사용하세요.

  dtype은 최소 공통 dtype이 됩니다(암시적 업캐스팅). 즉, dtype이 (숫자 타입끼리라도) 섞여 있으면 모두를 수용하는 dtype이 선택됩니다. 블록을 다루는 것이 아니라면 주의해서 사용하세요.

  예를 들어 dtype이 float16과 float32이면 dtype은 float32로 업캐스팅됩니다. dtype이 int32와 uint8이면 dtype은 int32로 업캐스팅됩니다. [`numpy.find_common_type()`](https://numpy.org/doc/stable/reference/generated/numpy.find_common_type.html) 규칙에 따라 int64와 uint64를 섞으면 float64 dtype이 됩니다.

  예제

  모든 열의 타입이 같은(예: int64) DataFrame은 같은 타입의 배열이 됩니다.

  ```python
  >>> df = pd.DataFrame(
  ...     {"age": [3, 29], "height": [94, 170], "weight": [31, 115]}
  ... )
  >>> df
     age  height  weight
  0    3      94      31
  1   29     170     115
  >>> df.dtypes
  age       int64
  height    int64
  weight    int64
  dtype: object
  >>> df.values
  array([[  3,  94,  31],
         [ 29, 170, 115]])
  ```

  열의 타입이 섞여 있는(예: str/object, int64, float32) DataFrame은 이 섞인 타입을 수용하는 가장 넓은 타입(예: object)의 ndarray가 됩니다.

  ```python
  >>> df2 = pd.DataFrame(
  ...     [
  ...         ("parrot", 24.0, "second"),
  ...         ("lion", 80.5, 1),
  ...         ("monkey", np.nan, None),
  ...     ],
  ...     columns=("name", "max_speed", "rank"),
  ... )
  >>> df2.dtypes
  name             str
  max_speed    float64
  rank          object
  dtype: object
  >>> df2.values
  array([['parrot', 24.0, 'second'],
         ['lion', 80.5, 1],
         ['monkey', nan, None]], dtype=object)
  ```

  `DataFrame.to_numpy`는 기본적으로 같은 배열을 만들지만, 결측값을 표현하는 방식을 선택하고 사본을 보장하도록 요청할 수 있습니다.

  ```python
  >>> df3 = pd.DataFrame({"a": [1, 2], "b": [3.0, np.nan]})
  >>> df3.values
  array([[ 1.,  3.],
         [ 2., nan]])
  >>> df3.to_numpy(na_value=-1)
  array([[ 1.,  3.],
         [ 2., -1.]])
  >>> df3.to_numpy(dtype="float32", copy=True)
  array([[ 1.,  3.],
         [ 2., nan]], dtype=float32)
  ```
