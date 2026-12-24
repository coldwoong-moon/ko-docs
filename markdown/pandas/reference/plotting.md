<!-- 원문: https://pandas.pydata.org/docs/reference/plotting.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 플롯

참고

개요는 [차트 시각화](../user_guide/visualization.md#visualization)을 참고하세요.

다음 함수들은 `pandas.plotting` 모듈에 들어 있습니다.

|  |  |
| --- | --- |
| [`andrews_curves`](https://pandas.pydata.org/docs/reference/api/pandas.plotting.andrews_curves.html#pandas.plotting.andrews_curves "(pandasref에서)")(frame, class_column[, ax, ...]) | 다변량 데이터의 군집을 시각화하기 위한 matplotlib 그래프를 생성합니다. |
| [`autocorrelation_plot`](https://pandas.pydata.org/docs/reference/api/pandas.plotting.autocorrelation_plot.html#pandas.plotting.autocorrelation_plot "(pandasref에서)")(series[, ax]) | 시계열의 자기상관 그래프입니다. |
| [`bootstrap_plot`](https://pandas.pydata.org/docs/reference/api/pandas.plotting.bootstrap_plot.html#pandas.plotting.bootstrap_plot "(pandasref에서)")(series[, fig, size, samples]) | 평균, 중앙값, 중간 범위(mid-range) 통계량에 대한 부트스트랩 그래프입니다. |
| [`boxplot`](https://pandas.pydata.org/docs/reference/api/pandas.plotting.boxplot.html#pandas.plotting.boxplot "(pandasref에서)")(data[, column, by, ax, fontsize, ...]) | DataFrame의 열로 상자 그림을 그립니다. |
| [`deregister_matplotlib_converters`](https://pandas.pydata.org/docs/reference/api/pandas.plotting.deregister_matplotlib_converters.html#pandas.plotting.deregister_matplotlib_converters "(pandasref에서)")() | pandas 포매터와 변환기를 제거합니다. |
| [`lag_plot`](https://pandas.pydata.org/docs/reference/api/pandas.plotting.lag_plot.html#pandas.plotting.lag_plot "(pandasref에서)")(series[, lag, ax]) | 시계열의 시차 그래프입니다. |
| [`parallel_coordinates`](https://pandas.pydata.org/docs/reference/api/pandas.plotting.parallel_coordinates.html#pandas.plotting.parallel_coordinates "(pandasref에서)")(frame, class_column[, ...]) | 평행 좌표 그래프를 그립니다. |
| [`plot_params`](https://pandas.pydata.org/docs/reference/api/pandas.plotting.plot_params.html#pandas.plotting.plot_params "(pandasref에서)") | pandas 플로팅 옵션을 저장합니다. |
| [`radviz`](https://pandas.pydata.org/docs/reference/api/pandas.plotting.radviz.html#pandas.plotting.radviz "(pandasref에서)")(frame, class_column[, ax, color, ...]) | 다차원 데이터셋을 2차원으로 그립니다. |
| [`register_matplotlib_converters`](https://pandas.pydata.org/docs/reference/api/pandas.plotting.register_matplotlib_converters.html#pandas.plotting.register_matplotlib_converters "(pandasref에서)")() | matplotlib에 pandas 포매터와 변환기를 등록합니다. |
| [`scatter_matrix`](https://pandas.pydata.org/docs/reference/api/pandas.plotting.scatter_matrix.html#pandas.plotting.scatter_matrix "(pandasref에서)")(frame[, alpha, figsize, ax, ...]) | 산점도 행렬을 그립니다. |
| [`table`](https://pandas.pydata.org/docs/reference/api/pandas.plotting.table.html#pandas.plotting.table "(pandasref에서)")(ax, data, **kwargs) | DataFrame과 Series를 matplotlib.table로 변환하는 도우미 함수입니다. |
