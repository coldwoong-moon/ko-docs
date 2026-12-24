<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.to_numeric.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.to_numeric

**pandas.to_numeric(*arg*, *errors='raise'*, *downcast=None*, *dtype_backend=<no_default>*)**
  인수를 숫자 타입으로 변환합니다.

  입력이 이미 숫자 dtype이면 그 dtype이 유지됩니다. 숫자가 아닌 입력의 경우 기본 반환 dtype은 제공된 데이터에 따라 float64 또는 int64입니다. 다른 dtype을 얻으려면 downcast 매개변수를 사용하세요.

  매우 큰 숫자를 전달하면 정밀도가 손실될 수 있다는 점에 유의하세요. ndarray의 내부 제한 때문에 -9223372036854775808 (np.iinfo(np.int64).min)보다 작거나 18446744073709551615 (np.iinfo(np.uint64).max)보다 큰 숫자를 전달하면 ndarray에 저장할 수 있도록 float으로 변환될 가능성이 매우 높습니다. Series도 내부적으로 ndarray를 활용하므로 이 경고가 마찬가지로 적용됩니다.

  **매개변수:**
    **arg : 스칼라, list, tuple, 1차원 배열, Index 또는 Series**
      변환할 인수입니다.

    **errors : {‘raise’, ‘coerce’}, default ‘raise’**
      - ‘raise’이면 유효하지 않은 구문 분석에서 예외가 발생합니다.
      - ‘coerce’이면 유효하지 않은 구문 분석 결과는 NaN으로 설정됩니다.

    **downcast : str, default None**
      ‘integer’, ‘signed’, ‘unsigned’, ‘float’ 중 하나일 수 있습니다. None이 아니고 데이터가 숫자 dtype으로 성공적으로 변환되었으면(또는 데이터가 처음부터 숫자였으면), 다음 규칙에 따라 결과 데이터를 가능한 가장 작은 숫자 dtype으로 다운캐스트합니다.

      - ‘integer’ 또는 ‘signed’: 가장 작은 부호 있는 int dtype (최소: np.int8)
      - ‘unsigned’: 가장 작은 부호 없는 int dtype (최소: np.uint8)
      - ‘float’: 가장 작은 float dtype (최소: np.float32)

      이 동작은 숫자 값으로의 핵심 변환과 별개이므로, 다운캐스트 중에 발생한 오류는 ‘errors’ 입력의 값과 관계없이 드러납니다.

      또한 다운캐스트는 결과 데이터의 dtype 크기가 변환 대상 dtype보다 엄격하게 클 때만 이루어집니다. 따라서 확인한 dtype 중 이 조건을 만족하는 것이 없으면 데이터에 다운캐스트를 수행하지 않습니다.

    **dtype_backend : {‘numpy_nullable’, ‘pyarrow’}**
      결과에 적용할 백엔드 데이터 타입입니다(아직 실험적). 지정하지 않으면 기본 동작은 널 허용 데이터 타입을 사용하지 않는 것입니다. 지정하면 동작은 다음과 같습니다.

      - `"numpy_nullable"`: 널 허용 dtype 기반 객체를 반환합니다.
      - `"pyarrow"`: pyarrow 기반의 널 허용 객체를 반환합니다.

      버전 2.0에 추가.

  **반환값:**
    **scalar, Series, Index, numpy.ndarray, or ExtensionArray**
      숫자 스칼라는 변경 없이 반환됩니다. 그 밖의 스칼라는 `downcast`를 적용하기 전에 NumPy 스칼라로 반환됩니다. 가능하면 `np.int64`(`int64` 최댓값보다 큰 양수 값은 `np.uint64`)이고, 그렇지 않으면 `np.float64`입니다. `dtype_backend="pyarrow"`를 사용하면 대신 Python 스칼라가 반환됩니다. 1차원의 경우 Series이면 [`Series`](pandas.Series.md#pandas.Series "pandas.Series"), Index이면 [`Index`](pandas.Index.md#pandas.Index "pandas.Index"), 그 밖에는 `dtype_backend`로 지정한 배열이 반환됩니다.

      `errors='coerce'`이면 구문 분석할 수 없는 값은 `NaN`(`dtype_backend`가 기본값이 아니면 `pd.NA`)이 됩니다. `errors='raise'`(기본값)이면 유효하지 않은 값에 대해 [`ValueError`](../../../python/builtins/exceptions.md#ValueError "(in Python v3.15)")가 발생합니다.

  **예외:**
    **ValueError**
      입력에 숫자가 아닌 값이 있고 errors=’raise’인 경우.

    **TypeError**
      입력이 리스트형이나 1차원이 아니고 숫자로 변환할 수 있는 스칼라도 아닌 경우(예: 중첩 리스트나 dict 같은 지원되지 않는 입력 타입).

  더 보기

  **[`DataFrame.astype`](pandas.DataFrame.astype.md#pandas.DataFrame.astype "pandas.DataFrame.astype")**
    인수를 지정한 dtype으로 변환합니다.

  **[`to_datetime`](pandas.to_datetime.md#pandas.to_datetime "pandas.to_datetime")**
    인수를 datetime으로 변환합니다.

  **[`to_timedelta`](pandas.to_timedelta.md#pandas.to_timedelta "pandas.to_timedelta")**
    인수를 timedelta로 변환합니다.

  **[`numpy.ndarray.astype`](https://numpy.org/doc/stable/reference/generated/numpy.ndarray.astype.html#numpy.ndarray.astype "(numpyref에서)")**
    numpy 배열을 지정한 타입으로 변환합니다.

  **[`DataFrame.convert_dtypes`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.convert_dtypes.html#pandas.DataFrame.convert_dtypes "(pandasref에서)")**
    dtype을 변환합니다.

  예제

  별도의 시리즈를 받아 숫자로 변환하며, 지정한 경우 강제 변환합니다.

  ```python
  >>> s = pd.Series(["1.0", "2", -3])
  >>> pd.to_numeric(s)
  0    1.0
  1    2.0
  2   -3.0
  dtype: float64
  >>> pd.to_numeric(s, downcast="float")
  0    1.0
  1    2.0
  2   -3.0
  dtype: float32
  >>> pd.to_numeric(s, downcast="signed")
  0    1
  1    2
  2   -3
  dtype: int8
  >>> s = pd.Series(["apple", "1.0", "2", -3])
  >>> pd.to_numeric(s, errors="coerce")
  0    NaN
  1    1.0
  2    2.0
  3   -3.0
  dtype: float64
  ```

  널 허용 정수 및 부동소수점 dtype의 다운캐스트가 지원됩니다.

  ```python
  >>> s = pd.Series([1, 2, 3], dtype="Int64")
  >>> pd.to_numeric(s, downcast="integer")
  0    1
  1    2
  2    3
  dtype: Int8
  >>> s = pd.Series([1.0, 2.1, 3.0], dtype="Float64")
  >>> pd.to_numeric(s, downcast="float")
  0    1.0
  1    2.1
  2    3.0
  dtype: Float32
  ```

  스칼라 입력은 스칼라를 반환합니다.

  ```python
  >>> pd.to_numeric("42")
  np.int64(42)
  >>> pd.to_numeric("3.14")
  np.float64(3.14)
  ```

  Index 입력은 Index를 반환합니다.

  ```python
  >>> pd.to_numeric(pd.Index(["1", "2", "3"]))
  Index([1, 2, 3], dtype='int64')
  ```
