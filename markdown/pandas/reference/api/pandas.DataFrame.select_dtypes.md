<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.select_dtypes.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.select_dtypes

**DataFrame.select_dtypes(*include=None*, *exclude=None*)**
  열 dtype을 기준으로 DataFrame 열의 부분집합을 반환합니다.

  이 메서드로 데이터 타입에 따라 열을 필터링할 수 있습니다. 특정 데이터 타입의 부분 집합에만 연산을 수행해야 하는 이질적인 DataFrame을 다룰 때 유용합니다.

  **매개변수:**
    **include, exclude : scalar or list-like**
      포함하거나 제외할 dtype 또는 문자열의 모음입니다. 이 매개변수 중 적어도 하나는 제공해야 합니다.

  **반환값:**
    **DataFrame**
      `include`의 dtype을 포함하고 `exclude`의 dtype을 제외한 DataFrame의 부분 집합입니다.

  **예외:**
    **ValueError**
      - `include`와 `exclude`가 모두 비어 있는 경우.
      - `include`와 `exclude`에 겹치는 요소가 있는 경우.
      - datetime64/timedelta64 지정이나 구간 지정의 하위 타입이 어떤 열도 가질 수 없는 해상도를 나타내는 경우. 예: `'datetime64[10s]'`
      - [`IntervalDtype`](https://pandas.pydata.org/docs/reference/api/pandas.IntervalDtype.html) 또는 [`CategoricalDtype`](pandas.CategoricalDtype.md#pandas.CategoricalDtype "pandas.CategoricalDtype") 지정이 어트리뷰트를 전부가 아니라 일부만 제공하거나, 구간 하위 타입의 해상도를 설정하지 않은 경우. 예: `pd.IntervalDtype('int64')` 또는 `'interval[datetime64]'`

    **TypeError**
      - NumPy 문자열 또는 바이트 dtype을 전달한 경우. 예: `np.str_`, `'<U8'`, `bytes`

  더 보기

  **[`DataFrame.dtypes`](pandas.DataFrame.dtypes.md#pandas.DataFrame.dtypes "pandas.DataFrame.dtypes")**
    각 열의 데이터 타입을 담은 Series를 반환합니다.

  비고

  - 모든 *숫자* 타입을 선택하려면 `np.number` 또는 `'number'`를 사용합니다.
  - 문자열을 선택하려면 내장 `str`을 사용합니다. 이는 [`pandas.StringDtype`](https://pandas.pydata.org/docs/reference/api/pandas.StringDtype.html#pandas.StringDtype "(pandasref에서)") 열과 [`pandas.ArrowDtype`](https://pandas.pydata.org/docs/reference/api/pandas.ArrowDtype.html#pandas.ArrowDtype "(pandasref에서)") `string`/`large_string` 열을 선택합니다. 문자열 지정 `'str'`은 [`pandas.StringDtype`](https://pandas.pydata.org/docs/reference/api/pandas.StringDtype.html#pandas.StringDtype "(pandasref에서)") 열만 선택합니다.
  - [NumPy dtype 계층 구조](https://numpy.org/doc/stable/reference/arrays.scalars.html)를 참고하세요.
  - dtype 인스턴스(예: `np.dtype("int32")` 또는 `pd.CategoricalDtype(["a", "b"])`)는 정확히 그 dtype인 열만 선택하지만, 클래스나 문자열은 dtype 계열을 선택합니다. 인수 없는 `pd.CategoricalDtype()` 또는 `pd.IntervalDtype()`도 계열을 나타내지만, 어트리뷰트를 일부만 제공하는 인스턴스는 그런 dtype을 가진 열이 없으므로 예외가 발생합니다. `pd.IntervalDtype("int64")`는 `closed`를, `pd.CategoricalDtype(ordered=True)`는 범주를 설정하지 않은 채로 둡니다.
  - datetime을 선택하려면 `np.datetime64`, `'datetime'` 또는 `'datetime64'`를 사용합니다.
  - timedelta를 선택하려면 `np.timedelta64`, `'timedelta'` 또는 `'timedelta64'`를 사용합니다.
  - 특정 해상도의 datetime이나 timedelta를 선택하려면 `'datetime64[us]'` 또는 `'timedelta64[ms]'`처럼 단위를 붙인 dtype을 전달합니다. 이는 정확히 그 해상도인 열에만 일치하고, 단위를 붙이지 않은 지정은 모든 해상도에 일치합니다.
  - pandas 범주형 dtype을 선택하려면 `'category'`를 사용합니다.
  - 시간대를 인식하는 모든 datetime dtype을 선택하려면 `'datetimetz'` 또는 [`pandas.DatetimeTZDtype`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeTZDtype.html#pandas.DatetimeTZDtype "(pandasref에서)")을 사용합니다. `'datetime64[ns, US/Eastern]'` 같은 문자열은 정확히 그 dtype만 선택합니다.
  - 모든 기간 dtype을 선택하려면 [`pandas.PeriodDtype`](https://pandas.pydata.org/docs/reference/api/pandas.PeriodDtype.html#pandas.PeriodDtype "(pandasref에서)")을 사용합니다. `'period[D]'` 같은 문자열은 그 빈도만 선택합니다.
  - [`ExtensionDtype`](https://pandas.pydata.org/docs/reference/api/pandas.api.extensions.ExtensionDtype.html#pandas.api.extensions.ExtensionDtype "(pandasref에서)") 서브클래스는 매개변수화와 관계없이 그 서브클래스의 모든 인스턴스에 일치합니다. 예를 들어 `pd.ArrowDtype`은 pyarrow 기반의 모든 열을, `pd.CategoricalDtype`은 모든 범주형 열을 선택합니다.

  예제

  ```python
  >>> df = pd.DataFrame(
  ...     {"a": [1, 2] * 3, "b": [True, False] * 3, "c": [1.0, 2.0] * 3}
  ... )
  >>> df
          a      b  c
  0       1   True  1.0
  1       2  False  2.0
  2       1   True  1.0
  3       2  False  2.0
  4       1   True  1.0
  5       2  False  2.0
  ```

  ```python
  >>> df.select_dtypes(include="bool")
     b
  0  True
  1  False
  2  True
  3  False
  4  True
  5  False
  ```

  ```python
  >>> df.select_dtypes(include=["float64"])
     c
  0  1.0
  1  2.0
  2  1.0
  3  2.0
  4  1.0
  5  2.0
  ```

  ```python
  >>> df.select_dtypes(exclude=["int64"])
         b    c
  0   True  1.0
  1  False  2.0
  2   True  1.0
  3  False  2.0
  4   True  1.0
  5  False  2.0
  ```
