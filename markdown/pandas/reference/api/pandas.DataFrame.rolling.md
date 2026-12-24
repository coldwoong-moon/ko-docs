<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.rolling.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.rolling

**DataFrame.rolling(*window*, *min_periods=None*, *center=False*, *win_type=None*, *on=None*, *closed=None*, *step=None*, *method='single'*)**
  롤링 윈도우 계산을 제공합니다.

  이 메서드는 롤링 윈도우 객체를 반환하며, 지정한 크기의 슬라이딩 윈도우에 대해 집계, 변환 및 기타 연산을 수행할 수 있게 합니다.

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

      `on`을 지정하면 `raw=False`일 때 [`Rolling.apply()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Rolling.apply.html#pandas.api.typing.Rolling.apply "(pandasref에서)")에 전달되는 [`Series`](pandas.Series.md#pandas.Series "pandas.Series")의 인덱스도 원래 [`DataFrame`](pandas.DataFrame.md#pandas.DataFrame "pandas.DataFrame") 인덱스 대신 해당 열의 값이 됩니다.

    **closed : str, default None**
      윈도우 안의 점을 포함하는 방식을 결정합니다.

      `'right'`이면 윈도우 (first, last]를 사용하며, 마지막 점이 계산에 포함됨을 뜻합니다.

      `'left'`이면 윈도우 [first, last)를 사용하며, 첫 번째 점이 계산에 포함됨을 뜻합니다.

      `'both'`이면 윈도우 [first, last]를 사용하며, 윈도우 안의 모든 점이 계산에 포함됨을 뜻합니다.

      `'neither'`이면 윈도우 (first, last)를 사용하며, 윈도우의 첫 번째 점과 마지막 점이 계산에서 제외됨을 뜻합니다.

      ()와 []는 각각 열린 집합과 닫힌 집합 표기를 가리킵니다.

      기본값은 `None`(`'right'`)입니다.

    **step : int, default None**
      `step`번째 결과마다 윈도우를 평가하며, `[::step]`으로 슬라이싱하는 것과 동등합니다. `window`는 정수여야 합니다. step 인수에 None이나 1이 아닌 값을 사용하면 입력과 형상이 다른 결과가 나옵니다.

    **method : str {‘single’, ‘table’}, default ‘single’**
      롤링 연산을 단일 열 또는 행마다(`'single'`) 실행할지, 전체 객체에 대해(`'table'`) 실행할지 지정합니다.

      이 인수는 메서드 호출에서 `engine='numba'`를 지정한 경우에만 구현되어 있습니다.

  **반환값:**
    **pandas.api.typing.Window or pandas.api.typing.Rolling**
      `win_type`을 전달하면 Window 인스턴스를 반환합니다. 그렇지 않으면 Rolling 인스턴스를 반환합니다.

  더 보기

  **[`expanding`](pandas.DataFrame.expanding.md#pandas.DataFrame.expanding "pandas.DataFrame.expanding")**
    확장 변환을 제공합니다.

  **[`ewm`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.ewm.html#pandas.DataFrame.ewm "(pandasref에서)")**
    지수 가중 함수를 제공합니다.

  비고

  자세한 사용법과 예제는 [윈도우 연산](../../user_guide/window.md#window-generic)을 참고하세요.

  예제

  ```python
  >>> df = pd.DataFrame({"B": [0, 1, 2, np.nan, 4]})
  >>> df
       B
  0  0.0
  1  1.0
  2  2.0
  3  NaN
  4  4.0
  ```

  **window**

  윈도우 길이가 관측값 2개인 롤링 합입니다.

  ```python
  >>> df.rolling(2).sum()
       B
  0  NaN
  1  1.0
  2  3.0
  3  NaN
  4  NaN
  ```

  윈도우 범위가 2초인 롤링 합입니다.

  ```python
  >>> df_time = pd.DataFrame(
  ...     {"B": [0, 1, 2, np.nan, 4]},
  ...     index=[
  ...         pd.Timestamp("20130101 09:00:00"),
  ...         pd.Timestamp("20130101 09:00:02"),
  ...         pd.Timestamp("20130101 09:00:03"),
  ...         pd.Timestamp("20130101 09:00:05"),
  ...         pd.Timestamp("20130101 09:00:06"),
  ...     ],
  ... )
  ```

  ```python
  >>> df_time
                         B
  2013-01-01 09:00:00  0.0
  2013-01-01 09:00:02  1.0
  2013-01-01 09:00:03  2.0
  2013-01-01 09:00:05  NaN
  2013-01-01 09:00:06  4.0
  ```

  ```python
  >>> df_time.rolling("2s").sum()
                         B
  2013-01-01 09:00:00  0.0
  2013-01-01 09:00:02  1.0
  2013-01-01 09:00:03  3.0
  2013-01-01 09:00:05  NaN
  2013-01-01 09:00:06  4.0
  ```

  3초의 전방 윈도우를 사용하는 롤링 합입니다.

  ```python
  >>> df_time.iloc[::-1].rolling("3s").sum().iloc[::-1]
                         B
  2013-01-01 09:00:00  1.0
  2013-01-01 09:00:02  3.0
  2013-01-01 09:00:03  2.0
  2013-01-01 09:00:05  4.0
  2013-01-01 09:00:06  4.0
  ```

  참고

  음수 오프셋 문자열(예: `"-5h"`)은 전방 윈도우를 만들지 않으므로 사용하지 않아야 합니다. 이러한 문자열은 요소가 하나인 윈도우로 축소됩니다.

  관측값 2개의 전방 윈도우를 사용하는 롤링 합입니다.

  ```python
  >>> indexer = pd.api.indexers.FixedForwardWindowIndexer(window_size=2)
  >>> df.rolling(window=indexer, min_periods=1).sum()
       B
  0  1.0
  1  3.0
  2  2.0
  3  4.0
  4  4.0
  ```

  **min_periods**

  윈도우 길이가 관측값 2개이지만, 값을 계산하는 데 최소 관측값 1개만 필요한 롤링 합입니다.

  ```python
  >>> df.rolling(2, min_periods=1).sum()
       B
  0  0.0
  1  1.0
  2  3.0
  3  2.0
  4  4.0
  ```

  **center**

  결과를 윈도우 인덱스의 가운데에 할당하는 롤링 합입니다.

  ```python
  >>> df.rolling(3, min_periods=1, center=True).sum()
       B
  0  1.0
  1  3.0
  2  3.0
  3  6.0
  4  4.0
  ```

  ```python
  >>> df.rolling(3, min_periods=1, center=False).sum()
       B
  0  0.0
  1  1.0
  2  3.0
  3  3.0
  4  6.0
  ```

  **step**

  윈도우 길이가 관측값 2개이고, 값을 계산하는 데 최소 관측값 1개가 필요하며, step이 2인 롤링 합입니다.

  ```python
  >>> df.rolling(2, min_periods=1, step=2).sum()
       B
  0  0.0
  2  3.0
  4  4.0
  ```

  **win_type**

  SciPy `'gaussian'` 윈도우 유형을 사용하는, 윈도우 길이가 2인 롤링 합입니다. 집계 함수에 `std`가 필요합니다.

  ```python
  >>> df.rolling(2, win_type="gaussian").sum(std=3)
            B
  0        NaN
  1   0.986207
  2   2.958621
  3        NaN
  4        NaN
  ```

  **on**

  윈도우 길이가 2일인 롤링 합입니다.

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "A": [
  ...             pd.to_datetime("2020-01-01"),
  ...             pd.to_datetime("2020-01-01"),
  ...             pd.to_datetime("2020-01-02"),
  ...         ],
  ...         "B": [1, 2, 3],
  ...     },
  ...     index=pd.date_range("2020", periods=3),
  ... )
  ```

  ```python
  >>> df
                      A  B
  2020-01-01 2020-01-01  1
  2020-01-02 2020-01-01  2
  2020-01-03 2020-01-02  3
  ```

  ```python
  >>> df.rolling("2D", on="A").sum()
                      A    B
  2020-01-01 2020-01-01  1.0
  2020-01-02 2020-01-01  3.0
  2020-01-03 2020-01-02  6.0
  ```
