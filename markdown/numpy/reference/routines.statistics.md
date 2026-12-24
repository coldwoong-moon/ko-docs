<!-- 원문: https://numpy.org/doc/stable/reference/routines.statistics.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 통계

## 순서 통계량

|  |  |
| --- | --- |
| [`ptp`](generated/numpy.ptp.md#numpy.ptp "numpy.ptp")(a[, axis, out, keepdims]) | 축을 따른 값의 범위(최댓값 - 최솟값)입니다. |
| [`percentile`](generated/numpy.percentile.md#numpy.percentile "numpy.percentile")(a, q[, axis, out, ...]) | 지정한 축을 따라 데이터의 q번째 백분위수를 계산합니다. |
| [`nanpercentile`](generated/numpy.nanpercentile.md#numpy.nanpercentile "numpy.nanpercentile")(a, q[, axis, out, ...]) | nan 값을 무시하면서 지정한 축을 따라 데이터의 q번째 백분위수를 계산합니다. |
| [`quantile`](generated/numpy.quantile.md#numpy.quantile "numpy.quantile")(a, q[, axis, out, overwrite_input, ...]) | 지정한 축을 따라 데이터의 q번째 분위수를 계산합니다. |
| [`nanquantile`](https://numpy.org/doc/2.5/reference/generated/numpy.nanquantile.html#numpy.nanquantile "(numpyref에서)")(a, q[, axis, out, ...]) | nan 값을 무시하면서 지정한 축을 따라 데이터의 q번째 분위수를 계산합니다. |

## 평균과 분산

|  |  |
| --- | --- |
| [`median`](generated/numpy.median.md#numpy.median "numpy.median")(a[, axis, out, overwrite_input, keepdims]) | 지정한 축을 따라 중앙값을 계산합니다. |
| [`average`](generated/numpy.average.md#numpy.average "numpy.average")(a[, axis, weights, returned, keepdims]) | 지정한 축을 따라 가중 평균을 계산합니다. |
| [`mean`](generated/numpy.mean.md#numpy.mean "numpy.mean")(a[, axis, dtype, out, keepdims, where]) | 지정한 축을 따라 산술 평균을 계산합니다. |
| [`std`](generated/numpy.std.md#numpy.std "numpy.std")(a[, axis, dtype, out, ddof, keepdims, ...]) | 지정한 축을 따라 표준 편차를 계산합니다. |
| [`var`](generated/numpy.var.md#numpy.var "numpy.var")(a[, axis, dtype, out, ddof, keepdims, ...]) | 지정한 축을 따라 분산을 계산합니다. |
| [`nanmedian`](https://numpy.org/doc/2.5/reference/generated/numpy.nanmedian.html#numpy.nanmedian "(numpyref에서)")(a[, axis, out, overwrite_input, ...]) | NaN을 무시하면서 지정한 축을 따라 중앙값을 계산합니다. |
| [`nanmean`](generated/numpy.nanmean.md#numpy.nanmean "numpy.nanmean")(a[, axis, dtype, out, keepdims, where]) | NaN을 무시하고 지정한 축을 따라 산술 평균을 계산합니다. |
| [`nanstd`](generated/numpy.nanstd.md#numpy.nanstd "numpy.nanstd")(a[, axis, dtype, out, ddof, ...]) | NaN을 무시하면서 지정한 축을 따라 표준 편차를 계산합니다. |
| [`nanvar`](https://numpy.org/doc/2.5/reference/generated/numpy.nanvar.html#numpy.nanvar "(numpyref에서)")(a[, axis, dtype, out, ddof, ...]) | NaN을 무시하면서 지정한 축을 따라 분산을 계산합니다. |

## 상관

|  |  |
| --- | --- |
| [`corrcoef`](generated/numpy.corrcoef.md#numpy.corrcoef "numpy.corrcoef")(x[, y, rowvar, dtype]) | 피어슨 적률 상관 계수를 반환합니다. |
| [`correlate`](https://numpy.org/doc/2.5/reference/generated/numpy.correlate.html#numpy.correlate "(numpyref에서)")(a, v[, mode]) | 두 1차원 시퀀스의 교차 상관입니다. |
| [`cov`](generated/numpy.cov.md#numpy.cov "numpy.cov")(m[, y, rowvar, bias, ddof, fweights, ...]) | 주어진 데이터와 가중치로 공분산 행렬을 추정합니다. |

## 히스토그램

|  |  |
| --- | --- |
| [`histogram`](generated/numpy.histogram.md#numpy.histogram "numpy.histogram")(a[, bins, range, density, weights]) | 데이터세트의 히스토그램을 계산합니다. |
| [`histogram2d`](generated/numpy.histogram2d.md#numpy.histogram2d "numpy.histogram2d")(x, y[, bins, range, density, ...]) | 두 데이터 샘플의 2차원 히스토그램을 계산합니다. |
| [`histogramdd`](https://numpy.org/doc/2.5/reference/generated/numpy.histogramdd.html#numpy.histogramdd "(numpyref에서)")(sample[, bins, range, density, ...]) | 어떤 데이터의 다차원 히스토그램을 계산합니다. |
| [`bincount`](generated/numpy.bincount.md#numpy.bincount "numpy.bincount")(x, /[, weights, minlength]) | 음이 아닌 정수 배열에서 각 값이 나타나는 횟수를 셉니다. |
| [`histogram_bin_edges`](https://numpy.org/doc/2.5/reference/generated/numpy.histogram_bin_edges.html#numpy.histogram_bin_edges "(numpyref에서)")(a[, bins, range, weights]) | [`histogram`](generated/numpy.histogram.md#numpy.histogram "numpy.histogram") 함수가 사용하는 구간(bin)의 경계만 계산하는 함수입니다. |
| [`digitize`](generated/numpy.digitize.md#numpy.digitize "numpy.digitize")(x, bins[, right]) | 입력 배열의 각 값이 속하는 구간(bin)의 인덱스를 반환합니다. |
