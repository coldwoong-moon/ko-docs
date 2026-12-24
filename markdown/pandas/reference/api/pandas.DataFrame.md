<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame

**class pandas.DataFrame(*data=None*, *index=None*, *columns=None*, *dtype=None*, *copy=None*)**
  크기를 변경할 수 있고 서로 다른 타입을 담을 수 있는 2차원 표 형식 데이터입니다.

  데이터 구조에는 레이블이 있는 축(행과 열)도 포함됩니다. 산술 연산은 행 레이블과 열 레이블을 모두 기준으로 맞춰집니다. Series 객체를 담는 dict 유사 컨테이너로 생각할 수 있습니다. pandas의 주요 데이터 구조입니다.

  **매개변수:**
    **data : ndarray(구조화 또는 동종), Iterable, dict 또는 DataFrame**
      dict는 Series, 배열, 상수, dataclass 또는 리스트형 객체를 담을 수 있습니다. 데이터가 dict이면 열 순서는 삽입 순서를 따릅니다. dict에 인덱스가 정의된 Series가 있으면 그 인덱스를 기준으로 맞춥니다. 데이터 자체가 Series나 DataFrame인 경우에도 이렇게 맞춥니다. 정렬(맞춤)은 Series/DataFrame 입력에 대해 수행합니다.

      데이터가 dict의 리스트이면 열 순서는 삽입 순서를 따릅니다.

    **index : Index or array-like**
      결과 프레임에 사용할 인덱스입니다. 입력 데이터에 인덱싱 정보가 없고 인덱스도 지정하지 않으면 기본값은 RangeIndex입니다.

    **columns : Index or array-like**
      데이터에 열 레이블이 없을 때 결과 프레임에 사용할 열 레이블이며, 기본값은 RangeIndex(0, 1, 2, …, n)입니다. 데이터에 열 레이블이 있으면 대신 열 선택을 수행합니다.

    **dtype : dtype, default None**
      강제로 적용할 데이터 타입입니다. 하나의 dtype만 허용됩니다. None이면 추론합니다. `data`가 DataFrame이면 무시합니다. `data`의 결측값은 형 변환하지 않습니다. 예를 들어 `dtype=str`을 사용해도 `NaN` 항목은 문자열 `"nan"`이 되지 않고 결측으로 남습니다.

    **copy : bool or None, default None**
      입력에서 데이터를 복사합니다. dict 데이터에서는 기본값 None이 `copy=True`처럼 동작합니다. DataFrame이나 2차원 ndarray 입력에서는 기본값 None이 `copy=False`처럼 동작합니다. 데이터가 하나 이상의 Series(dtype이 서로 다를 수 있음)를 담은 dict이면 `copy=False`는 이러한 입력이 복사되지 않도록 보장합니다.

  더 보기

  **[`DataFrame.from_records`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.from_records.html)**
    튜플이나 레코드 배열로부터 생성하는 생성자입니다.

  **[`DataFrame.from_dict`](pandas.DataFrame.from_dict.md#pandas.DataFrame.from_dict "pandas.DataFrame.from_dict")**
    Series, 배열 또는 dict를 담은 dict로부터 생성합니다.

  **[`read_csv`](pandas.read_csv.md#pandas.read_csv "pandas.read_csv")**
    쉼표로 구분된 값(csv) 파일을 DataFrame으로 읽습니다.

  **[`read_table`](https://pandas.pydata.org/docs/reference/api/pandas.read_table.html)**
    일반적인 구분자로 구분된 파일을 DataFrame으로 읽습니다.

  **[`read_clipboard`](https://pandas.pydata.org/docs/reference/api/pandas.read_clipboard.html)**
    클립보드의 텍스트를 읽어 DataFrame으로 만듭니다.

  비고

  자세한 내용은 [사용자 가이드](../../user_guide/dsintro.md#basics-dataframe)를 참고하세요.

  예제

  딕셔너리로 DataFrame을 생성합니다.

  ```python
  >>> d = {"col1": [1, 2], "col2": [3, 4]}
  >>> df = pd.DataFrame(data=d)
  >>> df
     col1  col2
  0     1     3
  1     2     4
  ```

  추론된 dtype이 int64라는 점에 주목하세요.

  ```python
  >>> df.dtypes
  col1    int64
  col2    int64
  dtype: object
  ```

  단일 dtype을 강제로 적용하려면 다음과 같이 합니다.

  ```python
  >>> df = pd.DataFrame(data=d, dtype=np.int8)
  >>> df.dtypes
  col1    int8
  col2    int8
  dtype: object
  ```

  Series를 포함한 딕셔너리로 DataFrame을 생성합니다.

  ```python
  >>> d = {"col1": [0, 1, 2, 3], "col2": pd.Series([2, 3], index=[2, 3])}
  >>> pd.DataFrame(data=d, index=[0, 1, 2, 3])
     col1  col2
  0     0   NaN
  1     1   NaN
  2     2   2.0
  3     3   3.0
  ```

  numpy ndarray로 DataFrame을 생성합니다.

  ```python
  >>> df2 = pd.DataFrame(
  ...     np.array([[1, 2, 3], [4, 5, 6], [7, 8, 9]]), columns=["a", "b", "c"]
  ... )
  >>> df2
     a  b  c
  0  1  2  3
  1  4  5  6
  2  7  8  9
  ```

  열에 레이블이 있는 numpy ndarray로 DataFrame을 생성합니다.

  ```python
  >>> data = np.array(
  ...     [(1, 2, 3), (4, 5, 6), (7, 8, 9)],
  ...     dtype=[("a", "i4"), ("b", "i4"), ("c", "i4")],
  ... )
  >>> df3 = pd.DataFrame(data, columns=["c", "a"])
  >>> df3
     c  a
  0  3  1
  1  6  4
  2  9  7
  ```

  dataclass로 DataFrame을 생성합니다.

  ```python
  >>> from dataclasses import make_dataclass
  >>> Point = make_dataclass("Point", [("x", int), ("y", int)])
  >>> pd.DataFrame([Point(0, 0), Point(0, 3), Point(2, 3)])
     x  y
  0  0  0
  1  0  3
  2  2  3
  ```

  Series/DataFrame으로 DataFrame을 생성합니다.

  ```python
  >>> ser = pd.Series([1, 2, 3], index=["a", "b", "c"])
  >>> df = pd.DataFrame(data=ser, index=["a", "c"])
  >>> df
     0
  a  1
  c  3
  ```

  ```python
  >>> df1 = pd.DataFrame([1, 2, 3], index=["a", "b", "c"], columns=["x"])
  >>> df2 = pd.DataFrame(data=df1, index=["a", "c"])
  >>> df2
     x
  a  1
  c  3
  ```
