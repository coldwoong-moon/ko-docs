<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.expanding.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.expanding

**DataFrame.expanding(*min_periods=1*, *method='single'*)**
  확장 윈도우 계산을 제공합니다.

  확장 윈도우는 해당 시점까지 사용할 수 있는 모든 데이터로 구한 집계 통계량의 값을 산출합니다.

  **매개변수:**
    **min_periods : int, default 1**
      값을 갖기 위해 윈도우 안에 필요한 최소 관측값 개수입니다. 그보다 적으면 결과는 `np.nan`입니다.

    **method : str {‘single’, ‘table’}, default ‘single’**
      롤링 연산을 단일 열 또는 행마다(`'single'`) 실행할지, 전체 객체에 대해(`'table'`) 실행할지 지정합니다.

      이 인수는 메서드 호출에서 `engine='numba'`를 지정한 경우에만 구현되어 있습니다.

  **반환값:**
    **pandas.api.typing.Expanding**
      `sum` 메서드 사용 등 이후의 확장 윈도우 계산에 쓰는 Expanding 인스턴스입니다.

  더 보기

  **[`rolling`](pandas.DataFrame.rolling.md#pandas.DataFrame.rolling "pandas.DataFrame.rolling")**
    롤링 윈도우 계산을 제공합니다.

  **[`ewm`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.ewm.html#pandas.DataFrame.ewm "(pandasref에서)")**
    지수 가중 함수를 제공합니다.

  비고

  자세한 사용법과 예제는 [윈도우 연산](../../user_guide/window.md#window-expanding)을 참고하세요.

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

  **min_periods**

  값을 계산하는 데 필요한 관측값이 1개일 때와 3개일 때의 확장 합입니다.

  ```python
  >>> df.expanding(1).sum()
       B
  0  0.0
  1  1.0
  2  3.0
  3  3.0
  4  7.0
  >>> df.expanding(3).sum()
       B
  0  NaN
  1  NaN
  2  3.0
  3  3.0
  4  7.0
  ```
