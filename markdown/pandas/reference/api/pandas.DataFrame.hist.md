<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.hist.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.hist

**DataFrame.hist(*column=None*, *by=None*, *grid=True*, *xlabelsize=None*, *xrot=None*, *ylabelsize=None*, *yrot=None*, *ax=None*, *sharex=False*, *sharey=False*, *figsize=None*, *layout=None*, *bins=10*, *backend=None*, *legend=False*, *kwargs*)**
  DataFrame 열의 히스토그램을 그립니다.

  [histogram](https://en.wikipedia.org/wiki/Histogram)은 데이터 분포를 나타낸 것입니다. 이 함수는 DataFrame의 각 시리즈에 대해 `matplotlib.pyplot.hist()`를 호출하며, 그 결과 열마다 히스토그램이 하나씩 만들어집니다.

  **매개변수:**
    **data : DataFrame**
      데이터를 담고 있는 pandas 객체입니다.

    **column : str or sequence, optional**
      전달하면 데이터를 열의 부분집합으로 제한하는 데 사용됩니다.

    **by : object, optional**
      전달하면 별도의 그룹에 대한 히스토그램을 만드는 데 사용합니다.

    **grid : bool, default True**
      축 격자선을 표시할지 여부입니다.

    **xlabelsize : int, default None**
      지정하면 x축 레이블 크기를 변경합니다.

    **xrot : float, default None**
      x축 레이블의 회전입니다. 예를 들어 값이 90이면 x 레이블을 시계 방향으로 90도 회전해 표시합니다.

    **ylabelsize : int, default None**
      지정하면 y축 레이블 크기를 변경합니다.

    **yrot : float, default None**
      y축 레이블의 회전입니다. 예를 들어 값이 90이면 y 레이블을 시계 방향으로 90도 회전해 표시합니다.

    **ax : Matplotlib axes 객체, default None**
      히스토그램을 그릴 axes입니다.

    **sharex : bool, ax가 None이면 default True, 그렇지 않으면 False**
      subplots=True인 경우 x축을 공유하고 일부 x축 레이블을 보이지 않게 설정합니다. ax가 None이면 기본값은 True이고, ax를 전달하면 False입니다. ax와 sharex=True를 함께 전달하면 figure의 모든 서브플롯에서 모든 x축 레이블이 변경된다는 점에 유의하세요.

    **sharey : bool, default False**
      subplots=True인 경우 y축을 공유하고 일부 y축 레이블을 보이지 않게 설정합니다.

    **figsize : tuple, optional**
      만들 figure의 크기(인치)입니다. 기본적으로 matplotlib.rcParams의 값을 사용합니다.

    **layout : tuple, optional**
      히스토그램 배치를 위한 (행, 열) 튜플입니다.

    **bins : int or sequence, default 10**
      사용할 히스토그램 구간의 수입니다. 정수를 지정하면 bins + 1개의 구간 경계를 계산해 반환합니다. bins가 시퀀스이면 첫 번째 구간의 왼쪽 경계와 마지막 구간의 오른쪽 경계를 포함한 구간 경계를 나타냅니다. 이 경우 bins는 수정되지 않은 채 반환됩니다.

    **backend : str, default None**
      `plotting.backend` 옵션에 지정된 백엔드 대신 사용할 백엔드입니다. 예를 들면 ‘matplotlib’입니다. 또는 전체 세션의 `plotting.backend`를 지정하려면 `pd.options.plotting.backend`를 설정하세요.

    **legend : bool, default False**
      범례를 표시할지 여부입니다.

    **kwargs**
      `matplotlib.pyplot.hist()`에 전달할 그 밖의 모든 플로팅 키워드 인수입니다.

  **반환값:**
    **np.ndarray**
      `matplotlib.axes.Axes`의 2차원 NumPy 배열입니다.

  더 보기

  **`matplotlib.pyplot.hist`**
    matplotlib을 사용해 히스토그램을 그립니다.

  예제

  이 예제는 몇몇 동물의 길이와 너비를 바탕으로 세 개의 구간으로 표시되는 히스토그램을 그립니다.

  ```python
  >>> data = {
  ...     "length": [1.5, 0.5, 1.2, 0.9, 3],
  ...     "width": [0.7, 0.2, 0.15, 0.2, 1.1],
  ... }
  >>> index = ["pig", "rabbit", "duck", "chicken", "horse"]
  >>> df = pd.DataFrame(data, index=index)
  >>> hist = df.hist(bins=3)
  ```

  ![../../../../../pandas/_images/pandas-DataFrame-hist-1.png.webp](../../../../pandas/_images/pandas-DataFrame-hist-1.png.webp)
