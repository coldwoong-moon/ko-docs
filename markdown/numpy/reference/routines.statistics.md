<!-- 원문: https://numpy.org/doc/stable/reference/routines.statistics.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 통계

## 순서 통계량

|  |  |
| --- | --- |
| [`ptp`](https://numpy.org/doc/2.5/reference/generated/numpy.ptp.html#numpy.ptp "(numpyref에서)")(a[, axis, out, keepdims]) | 축을 따른 값의 범위(최댓값 - 최솟값)입니다. |
| [`percentile`](https://numpy.org/doc/2.5/reference/generated/numpy.percentile.html#numpy.percentile "(numpyref에서)")(a, q[, axis, out, ...]) | 지정한 축을 따라 데이터의 q번째 백분위수를 계산합니다. |
| [`nanpercentile`](https://numpy.org/doc/2.5/reference/generated/numpy.nanpercentile.html#numpy.nanpercentile "(numpyref에서)")(a, q[, axis, out, ...]) | nan 값을 무시하면서 지정한 축을 따라 데이터의 q번째 백분위수를 계산합니다. |
| [`quantile`](https://numpy.org/doc/2.5/reference/generated/numpy.quantile.html#numpy.quantile "(numpyref에서)")(a, q[, axis, out, overwrite_input, ...]) | 지정한 축을 따라 데이터의 q번째 분위수를 계산합니다. |
| [`nanquantile`](https://numpy.org/doc/2.5/reference/generated/numpy.nanquantile.html#numpy.nanquantile "(numpyref에서)")(a, q[, axis, out, ...]) | nan 값을 무시하면서 지정한 축을 따라 데이터의 q번째 분위수를 계산합니다. |

## 평균과 분산

|  |  |
| --- | --- |
| [`median`](https://numpy.org/doc/2.5/reference/generated/numpy.median.html#numpy.median "(numpyref에서)")(a[, axis, out, overwrite_input, keepdims]) | 지정한 축을 따라 중앙값을 계산합니다. |
| [`average`](https://numpy.org/doc/2.5/reference/generated/numpy.average.html#numpy.average "(numpyref에서)")(a[, axis, weights, returned, keepdims]) | 지정한 축을 따라 가중 평균을 계산합니다. |
| [`mean`](https://numpy.org/doc/2.5/reference/generated/numpy.mean.html#numpy.mean "(numpyref에서)")(a[, axis, dtype, out, keepdims, where]) | 지정한 축을 따라 산술 평균을 계산합니다. |
| [`std`](https://numpy.org/doc/2.5/reference/generated/numpy.std.html#numpy.std "(numpyref에서)")(a[, axis, dtype, out, ddof, keepdims, ...]) | 지정한 축을 따라 표준 편차를 계산합니다. |
| [`var`](https://numpy.org/doc/2.5/reference/generated/numpy.var.html#numpy.var "(numpyref에서)")(a[, axis, dtype, out, ddof, keepdims, ...]) | 지정한 축을 따라 분산을 계산합니다. |
| [`nanmedian`](https://numpy.org/doc/2.5/reference/generated/numpy.nanmedian.html#numpy.nanmedian "(numpyref에서)")(a[, axis, out, overwrite_input, ...]) | NaN을 무시하면서 지정한 축을 따라 중앙값을 계산합니다. |
| [`nanmean`](https://numpy.org/doc/2.5/reference/generated/numpy.nanmean.html#numpy.nanmean "(numpyref에서)")(a[, axis, dtype, out, keepdims, where]) | NaN을 무시하고 지정한 축을 따라 산술 평균을 계산합니다. |
| [`nanstd`](https://numpy.org/doc/2.5/reference/generated/numpy.nanstd.html#numpy.nanstd "(numpyref에서)")(a[, axis, dtype, out, ddof, ...]) | NaN을 무시하면서 지정한 축을 따라 표준 편차를 계산합니다. |
| [`nanvar`](https://numpy.org/doc/2.5/reference/generated/numpy.nanvar.html#numpy.nanvar "(numpyref에서)")(a[, axis, dtype, out, ddof, ...]) | NaN을 무시하면서 지정한 축을 따라 분산을 계산합니다. |

## 상관

|  |  |
| --- | --- |
| [`corrcoef`](https://numpy.org/doc/2.5/reference/generated/numpy.corrcoef.html#numpy.corrcoef "(numpyref에서)")(x[, y, rowvar, dtype]) | 피어슨 적률 상관 계수를 반환합니다. |
| [`correlate`](https://numpy.org/doc/2.5/reference/generated/numpy.correlate.html#numpy.correlate "(numpyref에서)")(a, v[, mode]) | 두 1차원 시퀀스의 교차 상관입니다. |
| [`cov`](https://numpy.org/doc/2.5/reference/generated/numpy.cov.html#numpy.cov "(numpyref에서)")(m[, y, rowvar, bias, ddof, fweights, ...]) | 주어진 데이터와 가중치로 공분산 행렬을 추정합니다. |

## 히스토그램

|  |  |
| --- | --- |
| [`histogram`](https://numpy.org/doc/2.5/reference/generated/numpy.histogram.html#numpy.histogram "(numpyref에서)")(a[, bins, range, density, weights]) | 데이터세트의 히스토그램을 계산합니다. |
| [`histogram2d`](https://numpy.org/doc/2.5/reference/generated/numpy.histogram2d.html#numpy.histogram2d "(numpyref에서)")(x, y[, bins, range, density, ...]) | 두 데이터 샘플의 2차원 히스토그램을 계산합니다. |
| [`histogramdd`](https://numpy.org/doc/2.5/reference/generated/numpy.histogramdd.html#numpy.histogramdd "(numpyref에서)")(sample[, bins, range, density, ...]) | 어떤 데이터의 다차원 히스토그램을 계산합니다. |
| [`bincount`](https://numpy.org/doc/2.5/reference/generated/numpy.bincount.html#numpy.bincount "(numpyref에서)")(x, /[, weights, minlength]) | 음이 아닌 정수 배열에서 각 값이 나타나는 횟수를 셉니다. |
| [`histogram_bin_edges`](https://numpy.org/doc/2.5/reference/generated/numpy.histogram_bin_edges.html#numpy.histogram_bin_edges "(numpyref에서)")(a[, bins, range, weights]) | [`histogram`](https://numpy.org/doc/2.5/reference/generated/numpy.histogram.html#numpy.histogram "(numpyref에서)") 함수가 사용하는 구간(bin)의 경계만 계산하는 함수입니다. |
| [`digitize`](https://numpy.org/doc/2.5/reference/generated/numpy.digitize.html#numpy.digitize "(numpyref에서)")(x, bins[, right]) | 입력 배열의 각 값이 속하는 구간(bin)의 인덱스를 반환합니다. |
