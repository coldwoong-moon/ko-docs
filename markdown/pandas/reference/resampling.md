<!-- 원문: https://pandas.pydata.org/docs/reference/resampling.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 리샘플링

참고

개요는 [시계열 / 날짜 기능](../user_guide/timeseries.md#timeseries)를 참고하세요.

`pandas.api.typing.Resampler` 인스턴스는 resample 호출인 [`pandas.DataFrame.resample()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.resample.html#pandas.DataFrame.resample "(pandasref에서)"), [`pandas.Series.resample()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.resample.html#pandas.Series.resample "(pandasref에서)")이 반환합니다.

## 인덱싱, 반복

|  |  |
| --- | --- |
| [`Resampler.__iter__`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Resampler.__iter__.html#pandas.api.typing.Resampler.__iter__ "(pandasref에서)")() | GroupBy 이터레이터입니다. |
| [`Resampler.groups`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Resampler.groups.html#pandas.api.typing.Resampler.groups "(pandasref에서)") | 딕셔너리 {그룹 이름 -> 그룹 레이블}입니다. |
| [`Resampler.indices`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Resampler.indices.html#pandas.api.typing.Resampler.indices "(pandasref에서)") | 딕셔너리 {그룹 이름 -> 그룹 인덱스}입니다. |
| [`Resampler.get_group`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Resampler.get_group.html#pandas.api.typing.Resampler.get_group "(pandasref에서)")(name) | 제공된 이름의 그룹으로 DataFrame을 생성합니다. |

## 함수 적용

|  |  |
| --- | --- |
| [`Resampler.apply`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Resampler.apply.html#pandas.api.typing.Resampler.apply "(pandasref에서)")([func]) | 지정한 축을 따라 하나 이상의 연산으로 집계합니다. |
| [`Resampler.aggregate`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Resampler.aggregate.html#pandas.api.typing.Resampler.aggregate "(pandasref에서)")([func]) | 지정한 축을 따라 하나 이상의 연산으로 집계합니다. |
| [`Resampler.transform`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Resampler.transform.html#pandas.api.typing.Resampler.transform "(pandasref에서)")(arg, *args, **kwargs) | 각 그룹에 대해 같은 인덱스를 가진 Series를 생성하는 함수를 호출합니다. |
| [`Resampler.pipe`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Resampler.pipe.html#pandas.api.typing.Resampler.pipe "(pandasref에서)")(func, *args, **kwargs) | 이 Resampler 객체에 `func`를 인수와 함께 적용하고 그 결과를 반환합니다. |

## 업샘플링

|  |  |
| --- | --- |
| [`Resampler.ffill`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Resampler.ffill.html#pandas.api.typing.Resampler.ffill "(pandasref에서)")([limit]) | 값을 앞에서부터 채웁니다(forward fill). |
| [`Resampler.bfill`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Resampler.bfill.html#pandas.api.typing.Resampler.bfill "(pandasref에서)")([limit]) | 리샘플링된 데이터에서 새로 생긴 결측값을 뒤에서부터 채웁니다(backward fill). |
| [`Resampler.nearest`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Resampler.nearest.html#pandas.api.typing.Resampler.nearest "(pandasref에서)")([limit]) | 가장 가까운 값을 사용해 리샘플링합니다. |
| [`Resampler.asfreq`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Resampler.asfreq.html#pandas.api.typing.Resampler.asfreq "(pandasref에서)")([fill_value]) | 새 빈도에서의 값을 반환하며, 본질적으로 재인덱싱입니다. |
| [`Resampler.interpolate`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Resampler.interpolate.html#pandas.api.typing.Resampler.interpolate "(pandasref에서)")([method, axis, limit, ...]) | 여러 방법에 따라 대상 타임스탬프 사이의 값을 보간합니다. |

## 계산 / 기술 통계

|  |  |
| --- | --- |
| [`Resampler.count`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Resampler.count.html#pandas.api.typing.Resampler.count "(pandasref에서)")() | 결측값을 제외하고 그룹의 개수를 계산합니다. |
| [`Resampler.nunique`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Resampler.nunique.html#pandas.api.typing.Resampler.nunique "(pandasref에서)")() | 그룹에 있는 고유한 요소의 수를 반환합니다. |
| [`Resampler.first`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Resampler.first.html#pandas.api.typing.Resampler.first "(pandasref에서)")([numeric_only, min_count, ...]) | 각 열에서 널이 아닌 첫 번째 항목을 계산합니다. |
| [`Resampler.last`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Resampler.last.html#pandas.api.typing.Resampler.last "(pandasref에서)")([numeric_only, min_count, skipna]) | 각 열에서 널이 아닌 마지막 항목을 계산합니다. |
| [`Resampler.max`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Resampler.max.html#pandas.api.typing.Resampler.max "(pandasref에서)")([numeric_only, min_count]) | 그룹의 최댓값을 계산합니다. |
| [`Resampler.mean`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Resampler.mean.html#pandas.api.typing.Resampler.mean "(pandasref에서)")([numeric_only]) | 결측값을 제외하고 그룹의 평균을 계산합니다. |
| [`Resampler.median`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Resampler.median.html#pandas.api.typing.Resampler.median "(pandasref에서)")([numeric_only]) | 결측값을 제외하고 그룹의 중앙값을 계산합니다. |
| [`Resampler.min`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Resampler.min.html#pandas.api.typing.Resampler.min "(pandasref에서)")([numeric_only, min_count]) | 그룹의 최솟값을 계산합니다. |
| [`Resampler.ohlc`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Resampler.ohlc.html#pandas.api.typing.Resampler.ohlc "(pandasref에서)")() | 결측값을 제외하고 그룹의 시가, 고가, 저가, 종가를 계산합니다. |
| [`Resampler.prod`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Resampler.prod.html#pandas.api.typing.Resampler.prod "(pandasref에서)")([numeric_only, min_count]) | 그룹 값의 곱을 계산합니다. |
| [`Resampler.size`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Resampler.size.html#pandas.api.typing.Resampler.size "(pandasref에서)")() | 그룹 크기를 계산합니다. |
| [`Resampler.sem`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Resampler.sem.html#pandas.api.typing.Resampler.sem "(pandasref에서)")([ddof, numeric_only]) | 결측값을 제외하고 그룹 평균의 표준 오차를 계산합니다. |
| [`Resampler.std`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Resampler.std.html#pandas.api.typing.Resampler.std "(pandasref에서)")([ddof, numeric_only]) | 결측값을 제외하고 그룹의 표준 편차를 계산합니다. |
| [`Resampler.sum`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Resampler.sum.html#pandas.api.typing.Resampler.sum "(pandasref에서)")([numeric_only, min_count]) | 그룹 값의 합을 계산합니다. |
| [`Resampler.var`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Resampler.var.html#pandas.api.typing.Resampler.var "(pandasref에서)")([ddof, numeric_only]) | 결측값을 제외하고 그룹의 분산을 계산합니다. |
| [`Resampler.quantile`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Resampler.quantile.html#pandas.api.typing.Resampler.quantile "(pandasref에서)")([q]) | 주어진 분위수에 해당하는 값을 반환합니다. |
