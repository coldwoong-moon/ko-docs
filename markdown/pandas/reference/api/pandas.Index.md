<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Index.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Index

**class pandas.Index(*data=None*, *dtype=None*, *copy=None*, *name=None*, *tupleize_cols=True*)**
  인덱싱과 정렬에 사용되는 불변 시퀀스입니다.

  모든 pandas 객체의 축 레이블을 저장하는 기본 객체입니다.

  버전 2.0.0에서 변경: Index는 모든 NumPy 숫자 dtype(float16 제외)을 담을 수 있습니다. 이전에는 int64/uint64/float64 dtype만 허용되었습니다.

  **매개변수:**
    **data : array-like (1-dimensional)**
      인덱스의 데이터를 담은 배열형 구조입니다. Python 리스트, NumPy 배열, pandas Series일 수 있습니다.

    **dtype : str, numpy.dtype, or ExtensionDtype, optional**
      출력 Index의 데이터 타입입니다. 지정하지 않으면 data에서 추론합니다. 더 많은 사용법은 [사용자 가이드](../../user_guide/basics.md#basics-dtypes)를 참고하세요.

    **copy : bool, default None**
      입력 데이터를 복사할지 여부로, 배열, Series, Index 입력에만 관련됩니다(다른 입력, 예를 들어 리스트의 경우 어차피 새 배열이 만들어집니다). 기본값은 배열 입력이면 True, Index/Series이면 False입니다. 배열 입력의 복사를 피하려면 False로 설정할 수 있으며 그에 따른 위험은 사용자가 감수해야 합니다(입력 데이터가 다른 곳에서 수정되지 않음을 아는 경우). Series/Index 입력을 미리 강제로 복사하려면 True로 설정하세요.

    **name : object**
      인덱스에 저장할 이름입니다.

    **tupleize_cols : bool (default: True)**
      True이면 가능한 경우 MultiIndex를 만들려고 시도합니다.

  더 보기

  **[`RangeIndex`](https://pandas.pydata.org/docs/reference/api/pandas.RangeIndex.html)**
    단조 정수 범위를 구현하는 Index입니다.

  **[`CategoricalIndex`](https://pandas.pydata.org/docs/reference/api/pandas.CategoricalIndex.html)**
    [`Categorical`](pandas.Categorical.md#pandas.Categorical "pandas.Categorical")의 Index입니다.

  **[`MultiIndex`](pandas.MultiIndex.md#pandas.MultiIndex "pandas.MultiIndex")**
    다중 레벨 또는 계층적 Index입니다.

  **[`IntervalIndex`](https://pandas.pydata.org/docs/reference/api/pandas.IntervalIndex.html)**
    [`Interval`](https://pandas.pydata.org/docs/reference/api/pandas.Interval.html)의 Index입니다.

  **[`DatetimeIndex`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.html)**
    datetime64 데이터의 Index입니다.

  **[`TimedeltaIndex`](https://pandas.pydata.org/docs/reference/api/pandas.TimedeltaIndex.html)**
    timedelta64 데이터의 Index입니다.

  **[`PeriodIndex`](https://pandas.pydata.org/docs/reference/api/pandas.PeriodIndex.html)**
    Period 데이터의 Index입니다.

  비고

  Index 인스턴스는 해시 가능한 객체 **만** 담을 수 있습니다. Index 인스턴스는 NumPy float16 dtype을 담을 수 *없습니다*.

  `dtype=object`인 NumPy 배열은 다른 리스트형 입력처럼 처리됩니다. pandas는 NumPy object dtype을 보존하는 대신 더 구체적인 dtype(예: Python 문자열 배열의 `str`)을 추론할 수 있습니다. NumPy가 이미 전용 dtype으로 저장한 값(예: `int64` 정수)은 같은 방식으로 변경되지 않습니다. 강제로 object dtype을 사용하려면 `dtype=object`를 전달하세요.

  예제

  ```python
  >>> pd.Index([1, 2, 3])
  Index([1, 2, 3], dtype='int64')
  ```

  ```python
  >>> pd.Index(list("abc"))
  Index(['a', 'b', 'c'], dtype='str')
  ```

  ```python
  >>> pd.Index([1, 2, 3], dtype="uint8")
  Index([1, 2, 3], dtype='uint8')
  ```
