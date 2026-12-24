<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series

**class pandas.Series(*data=None*, *index=None*, *dtype=None*, *name=None*, *copy=None*)**
  축 레이블이 있는 1차원 ndarray입니다(시계열 포함).

  레이블은 고유할 필요는 없지만 해시 가능한 타입이어야 합니다. 이 객체는 정수 기반 인덱싱과 레이블 기반 인덱싱을 모두 지원하며, 인덱스와 관련된 연산을 수행하는 다양한 메서드를 제공합니다. ndarray의 통계 메서드는 결측 데이터(현재 NaN으로 표현)를 자동으로 제외하도록 재정의되었습니다.

  Series 사이의 연산(+, -, /, *, **)은 연결된 인덱스 값을 기준으로 값을 정렬(맞춤)합니다. 길이가 같을 필요는 없습니다. 결과 인덱스는 두 인덱스의 정렬된 합집합입니다.

  **매개변수:**
    **data : 배열형 객체, Iterable, dict 또는 스칼라 값**
      Series에 저장할 데이터를 담습니다. data가 dict이면 인수의 순서가 유지됩니다. 순서가 없는 집합은 지원되지 않습니다.

    **index : array-like or Index (1d)**
      값은 해시 가능해야 하며 data와 길이가 같아야 합니다. 고유하지 않은 인덱스 값도 허용됩니다. 제공하지 않으면 기본값은 RangeIndex (0, 1, 2, …, n)입니다. data가 dict와 유사하고 index가 None이면 data의 키를 인덱스로 사용합니다. index가 None이 아니면 결과 Series를 인덱스 값으로 재인덱싱합니다.

    **dtype : str, numpy.dtype, or ExtensionDtype, optional**
      출력 Series의 데이터 타입입니다. 지정하지 않으면 data에서 추론합니다. 더 많은 사용법은 [사용자 안내서](../../user_guide/basics.md#basics-dtypes)를 참고하세요.

    **name : Hashable, default None**
      Series에 부여할 이름입니다.

    **copy : bool, default None**
      입력 데이터를 복사할지 여부입니다. 배열, Series, Index 입력에만 해당합니다(리스트 등 다른 입력에서는 어차피 새 배열을 만듭니다). 기본값은 배열 입력이면 True이고 Index/Series이면 False입니다. Index/Series에서 False이더라도 데이터의 얕은 사본은 만들어집니다. 배열 입력의 복사를 피하려면 위험을 감수하고 False로 설정하세요(입력 데이터가 다른 곳에서 수정되지 않는다는 것을 알고 있는 경우). Series/Index 입력을 미리 강제로 복사하려면 True로 설정하세요.

  더 보기

  **[`DataFrame`](pandas.DataFrame.md#pandas.DataFrame "pandas.DataFrame")**
    크기를 변경할 수 있고 서로 다른 타입을 담을 수 있는 2차원 표 형식 데이터입니다.

  **[`Index`](pandas.Index.md#pandas.Index "pandas.Index")**
    인덱싱과 정렬에 사용되는 불변 시퀀스입니다.

  비고

  자세한 내용은 [사용자 안내서](../../user_guide/dsintro.md#basics-series)를 참고하세요.

  `dtype=object`인 NumPy 배열은 Python 리스트를 전달할 때와 비슷하게, object dtype을 유지하지 않고 더 구체적인 dtype(예: 문자열이나 datetime)으로 추론될 수 있습니다. object dtype이 필요하면 `dtype=object`를 전달하세요. 이러한 배열로 [`Index`](pandas.Index.md#pandas.Index "pandas.Index")를 만들 때도 같은 추론 규칙이 적용됩니다.

  예제

  Index를 지정해 딕셔너리에서 Series 생성하기

  ```python
  >>> d = {"a": 1, "b": 2, "c": 3}
  >>> ser = pd.Series(data=d, index=["a", "b", "c"])
  >>> ser
  a   1
  b   2
  c   3
  dtype: int64
  ```

  딕셔너리의 키가 Index 값과 일치하므로 Index 값은 아무 효과가 없습니다.

  ```python
  >>> d = {"a": 1, "b": 2, "c": 3}
  >>> ser = pd.Series(data=d, index=["x", "y", "z"])
  >>> ser
  x   NaN
  y   NaN
  z   NaN
  dtype: float64
  ```

  먼저 딕셔너리의 키로 Index가 만들어진다는 점에 유의하세요. 그런 다음 주어진 Index 값으로 Series를 재인덱싱하므로 결과가 모두 NaN이 됩니다.

  copy=False로 리스트에서 Series를 생성합니다.

  ```python
  >>> r = [1, 2]
  >>> ser = pd.Series(r, copy=False)
  >>> ser.iloc[0] = 999
  >>> r
  [1, 2]
  >>> ser
  0    999
  1      2
  dtype: int64
  ```

  입력 데이터 타입 때문에 copy=False이더라도 Series는 원본 데이터의 copy를 가지므로 데이터가 변경되지 않습니다.

  copy=False로 1차원 ndarray에서 Series를 생성합니다.

  ```python
  >>> r = np.array([1, 2])
  >>> ser = pd.Series(r, copy=False)
  >>> ser.iloc[0] = 999
  >>> r
  array([999,   2])
  >>> ser
  0    999
  1      2
  dtype: int64
  ```

  입력 데이터 타입 때문에 Series는 원본 데이터에 대한 view를 가지므로 데이터도 함께 변경됩니다.
