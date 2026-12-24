<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.hist.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.hist

**Series.hist(*by=None*, *ax=None*, *grid=True*, *xlabelsize=None*, *xrot=None*, *ylabelsize=None*, *yrot=None*, *figsize=None*, *bins=10*, *backend=None*, *legend=False*, *kwargs*)**
  matplotlib을 사용해 입력 Series의 히스토그램을 그립니다.

  히스토그램은 고정 너비 또는 가변 너비의 구간에 대해 계산되며 matplotlib 라이브러리를 사용해 그려집니다. 데이터의 분포를 시각화할 때 유용합니다.

  **매개변수:**
    **by : object, optional**
      전달하면 별도의 그룹에 대한 히스토그램을 만드는 데 사용합니다.

    **ax : matplotlib axis object**
      전달하지 않으면 gca()를 사용합니다.

    **grid : bool, default True**
      축 격자선을 표시할지 여부입니다.

    **xlabelsize : int, default None**
      지정하면 x축 레이블 크기를 변경합니다.

    **xrot : float, default None**
      x축 레이블의 회전 각도입니다.

    **ylabelsize : int, default None**
      지정하면 y축 레이블 크기를 변경합니다.

    **yrot : float, default None**
      y축 레이블의 회전 각도입니다.

    **figsize : tuple, default None**
      그림 크기이며, 기본 단위는 인치입니다.

    **bins : int or sequence, default 10**
      사용할 히스토그램 구간의 수입니다. 정수를 지정하면 bins + 1개의 구간 경계를 계산해 반환합니다. bins가 시퀀스이면 첫 번째 구간의 왼쪽 경계와 마지막 구간의 오른쪽 경계를 포함한 구간 경계를 나타냅니다. 이 경우 bins는 수정되지 않은 채 반환됩니다.

    **backend : str, default None**
      `plotting.backend` 옵션에 지정된 백엔드 대신 사용할 백엔드입니다. 예를 들면 ‘matplotlib’입니다. 또는 전체 세션의 `plotting.backend`를 지정하려면 `pd.options.plotting.backend`를 설정하세요.

    **legend : bool, default False**
      범례를 표시할지 여부입니다.

    **kwargs**
      실제 플로팅 함수에 전달됩니다.

  **반환값:**
    **matplotlib.axes.Axes**
      히스토그램 플롯입니다.

  더 보기

  **`matplotlib.axes.Axes.hist`**
    matplotlib을 사용해 히스토그램을 그립니다.

  예제

  Series의 경우:

  ```python
  >>> lst = ["a", "a", "a", "b", "b", "b"]
  >>> ser = pd.Series([1, 2, 2, 4, 6, 6], index=lst)
  >>> hist = ser.hist()
  ```

  ![../../../../../pandas/_images/pandas-Series-hist-1.png](../../../../pandas/_images/pandas-Series-hist-1.png)

  Groupby의 경우:

  ```python
  >>> lst = ["a", "a", "a", "b", "b", "b"]
  >>> ser = pd.Series([1, 2, 2, 4, 6, 6], index=lst)
  >>> hist = ser.groupby(level=0).hist()
  ```

  ![../../../../../pandas/_images/pandas-Series-hist-2.png](../../../../pandas/_images/pandas-Series-hist-2.png)
