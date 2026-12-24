<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.rolling.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.api.typing.DataFrameGroupBy.rolling

**DataFrameGroupBy.rolling(*window*, *min_periods=None*, *center=False*, *win_type=None*, *on=None*, *closed=None*, *method='single'*)**
  그룹별로 롤링 기능을 제공하는 롤링 그룹화 객체를 반환합니다.

  groupby 키로 정의된 각 그룹 안에서 독립적으로 롤링 윈도우 연산(예: 이동 평균)을 적용할 수 있게 해 줍니다.

  **매개변수:**
    **window : int, timedelta, str, offset 또는 BaseIndexer 서브클래스**
      이동 윈도우의 구간입니다.

      정수이면 각 윈도우의 시작과 끝 사이의 간격입니다. 윈도우 안의 점의 개수는 `closed` 인수에 따라 달라집니다.

      timedelta, str 또는 offset이면 각 윈도우의 기간입니다. 각 윈도우는 그 기간에 포함된 관측값에 따라 크기가 달라집니다. 이는 datetime 유사 인덱스에서만 유효합니다. 오프셋은 고정 빈도에 해당해야 합니다(예: `'2D'` 또는 `'1h'`). `'B'`(영업일)나 `'ME'`(월말) 같은 고정되지 않은 빈도는 지원되지 않으며 `ValueError`가 발생합니다. 오프셋과 빈도 문자열을 더 알아보려면 [이 링크](../../user_guide/timeseries.md#timeseries-offset-aliases)를 참고하세요.

      BaseIndexer 서브클래스이면 정의된 `get_window_bounds` 메서드에 따라 윈도우 경계가 정해집니다. 추가 롤링 키워드 인수인 `min_periods`, `center`, `closed`, `step`은 `get_window_bounds`에 전달됩니다.

    **min_periods : int, default None**
      값을 갖기 위해 윈도우 안에 필요한 최소 관측값 개수입니다. 그보다 적으면 결과는 `np.nan`입니다.

      오프셋으로 지정한 윈도우의 경우 `min_periods`의 기본값은 1입니다.

      정수로 지정한 윈도우의 경우 `min_periods`의 기본값은 윈도우의 크기입니다.

    **center : bool, default False**
      False이면 윈도우 레이블을 윈도우 인덱스의 오른쪽 가장자리로 설정합니다.

      True이면 윈도우 레이블을 윈도우 인덱스의 가운데로 설정합니다.

    **win_type : str, default None**
      `None`이면 모든 점에 같은 가중치를 줍니다.

      문자열이면 유효한 [scipy.signal 윈도우 함수](https://docs.scipy.org/doc/scipy/reference/signal.windows.html#module-scipy.signal.windows)여야 합니다.

      일부 Scipy 윈도우 타입은 집계 함수에 추가 매개변수를 전달해야 합니다. 추가 매개변수는 Scipy 윈도우 타입 메서드 시그니처에 지정된 키워드와 일치해야 합니다.

    **on : str, 선택 사항**
      DataFrame의 경우, DataFrame의 인덱스 대신 롤링 윈도우를 계산하는 기준이 되는 열 레이블 또는 Index 레벨입니다.

      정수 `window` 값의 경우 윈도우 경계는 관측값의 개수를 기준으로 하며, `on` 열의 값을 사용해 계산하지 않습니다. `on` 열은 집계에서 제외되지만, 그 값이 객체의 인덱스와 다르면 결과에 포함됩니다.

    **closed : str, default None**
      윈도우 안의 점을 포함하는 방식을 결정합니다.

      `'right'`이면 윈도우 (first, last]를 사용하며, 마지막 점이 계산에 포함됨을 뜻합니다.

      `'left'`이면 윈도우 [first, last)를 사용하며, 첫 번째 점이 계산에 포함됨을 뜻합니다.

      `'both'`이면 윈도우 [first, last]를 사용하며, 윈도우 안의 모든 점이 계산에 포함됨을 뜻합니다.

      `'neither'`이면 윈도우 (first, last)를 사용하며, 윈도우의 첫 번째 점과 마지막 점이 계산에서 제외됨을 뜻합니다.

      ()와 []는 각각 열린 집합과 닫힌 집합 표기를 가리킵니다.

      기본값은 `None`(`'right'`)입니다.

    **method : str {‘single’, ‘table’}, default ‘single’**
      롤링 연산을 단일 열 또는 행마다(`'single'`) 실행할지, 전체 객체에 대해(`'table'`) 실행할지 지정합니다.

      이 인수는 메서드 호출에서 `engine='numba'`를 지정한 경우에만 구현되어 있습니다.

  **반환값:**
    **pandas.api.typing.RollingGroupBy**
      롤링을 덧붙인 새 그루퍼를 반환합니다.

  더 보기

  **[`Series.rolling`](pandas.Series.rolling.md)**
    Series 데이터로 호출하는 객체입니다.

  **[`DataFrame.rolling`](pandas.DataFrame.rolling.md)**
    DataFrame으로 호출하는 객체입니다.

  **[`Series.groupby`](pandas.Series.groupby.md)**
    Series에 groupby 함수를 적용합니다.

  **[`DataFrame.groupby`](pandas.DataFrame.groupby.md)**
    groupby 함수를 적용합니다.

  예제

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "A": [1, 1, 2, 2],
  ...         "B": [1, 2, 3, 4],
  ...         "C": [0.362, 0.227, 1.267, -0.562],
  ...     }
  ... )
  >>> df
        A  B      C
  0     1  1  0.362
  1     1  2  0.227
  2     2  3  1.267
  3     2  4 -0.562
  ```

  ```python
  >>> df.groupby("A").rolling(2).sum()
      B      C
  A
  1 0  NaN    NaN
    1  3.0  0.589
  2 2  NaN    NaN
    3  7.0  0.705
  ```

  ```python
  >>> df.groupby("A").rolling(2, min_periods=1).sum()
      B      C
  A
  1 0  1.0  0.362
    1  3.0  0.589
  2 2  3.0  1.267
    3  7.0  0.705
  ```

  ```python
  >>> df.groupby("A").rolling(2, on="B").sum()
      B      C
  A
  1 0  1    NaN
    1  2  0.589
  2 2  3    NaN
    3  4  0.705
  ```
