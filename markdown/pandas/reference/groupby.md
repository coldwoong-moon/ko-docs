<!-- 원문: https://pandas.pydata.org/docs/reference/groupby.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# GroupBy

참고

개요는 [Group by: 분할-적용-결합](../user_guide/groupby.md#groupby)를 참고하세요.

`pandas.api.typing.DataFrameGroupBy`와 `pandas.api.typing.SeriesGroupBy` 인스턴스는 각각 groupby 호출인 [`pandas.DataFrame.groupby()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.groupby.html#pandas.DataFrame.groupby "(pandasref에서)")와 [`pandas.Series.groupby()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.groupby.html#pandas.Series.groupby "(pandasref에서)")가 반환합니다.

## 인덱싱, 반복

|  |  |
| --- | --- |
| [`DataFrameGroupBy.__iter__`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.__iter__.html#pandas.api.typing.DataFrameGroupBy.__iter__ "(pandasref에서)")() | GroupBy 이터레이터입니다. |
| [`SeriesGroupBy.__iter__`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.__iter__.html#pandas.api.typing.SeriesGroupBy.__iter__ "(pandasref에서)")() | GroupBy 이터레이터입니다. |
| [`DataFrameGroupBy.groups`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.groups.html#pandas.api.typing.DataFrameGroupBy.groups "(pandasref에서)") | 딕셔너리 {그룹 이름 -> 그룹 레이블}입니다. |
| [`SeriesGroupBy.groups`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.groups.html#pandas.api.typing.SeriesGroupBy.groups "(pandasref에서)") | 딕셔너리 {그룹 이름 -> 그룹 레이블}입니다. |
| [`DataFrameGroupBy.indices`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.indices.html#pandas.api.typing.DataFrameGroupBy.indices "(pandasref에서)") | 딕셔너리 {그룹 이름 -> 그룹 인덱스}입니다. |
| [`SeriesGroupBy.indices`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.indices.html#pandas.api.typing.SeriesGroupBy.indices "(pandasref에서)") | 딕셔너리 {그룹 이름 -> 그룹 인덱스}입니다. |
| [`DataFrameGroupBy.get_group`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.get_group.html#pandas.api.typing.DataFrameGroupBy.get_group "(pandasref에서)")(name) | 제공된 이름의 그룹으로 DataFrame을 생성합니다. |
| [`SeriesGroupBy.get_group`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.get_group.html#pandas.api.typing.SeriesGroupBy.get_group "(pandasref에서)")(name) | 제공된 이름의 그룹으로 DataFrame을 생성합니다. |

|  |  |
| --- | --- |
| [`Grouper`](https://pandas.pydata.org/docs/reference/api/pandas.Grouper.html#pandas.Grouper "(pandasref에서)")(*args, **kwargs) | Grouper를 사용하면 객체에 대한 groupby 지시를 지정할 수 있습니다. |

## 함수 적용 도우미

|  |  |
| --- | --- |
| [`NamedAgg`](https://pandas.pydata.org/docs/reference/api/pandas.NamedAgg.html#pandas.NamedAgg "(pandasref에서)")(column, aggfunc, *args, **kwargs) | 출력 열 이름을 제어하면서 열별로 집계하기 위한 도우미입니다. |

## 함수 적용

|  |  |
| --- | --- |
| [`SeriesGroupBy.apply`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.apply.html#pandas.api.typing.SeriesGroupBy.apply "(pandasref에서)")(func, *args, **kwargs) | 함수 `func`를 그룹별로 적용하고 결과를 결합합니다. |
| [`DataFrameGroupBy.apply`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.apply.html#pandas.api.typing.DataFrameGroupBy.apply "(pandasref에서)")(func, *args[, ...]) | 함수 `func`를 그룹별로 적용하고 결과를 결합합니다. |
| [`SeriesGroupBy.agg`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.agg.html#pandas.api.typing.SeriesGroupBy.agg "(pandasref에서)")([func, engine, engine_kwargs]) | 하나 이상의 연산으로 집계합니다. |
| [`DataFrameGroupBy.agg`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.agg.html#pandas.api.typing.DataFrameGroupBy.agg "(pandasref에서)")([func, engine, ...]) | 하나 이상의 연산으로 집계합니다. |
| [`SeriesGroupBy.aggregate`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.aggregate.html#pandas.api.typing.SeriesGroupBy.aggregate "(pandasref에서)")([func, engine, ...]) | 하나 이상의 연산으로 집계합니다. |
| [`DataFrameGroupBy.aggregate`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.aggregate.html#pandas.api.typing.DataFrameGroupBy.aggregate "(pandasref에서)")([func, engine, ...]) | 하나 이상의 연산으로 집계합니다. |
| [`SeriesGroupBy.transform`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.transform.html#pandas.api.typing.SeriesGroupBy.transform "(pandasref에서)")(func, *args[, ...]) | 각 그룹에 대해 인덱스가 같은 Series를 만드는 함수를 호출합니다. |
| [`DataFrameGroupBy.transform`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.transform.html#pandas.api.typing.DataFrameGroupBy.transform "(pandasref에서)")([func, engine, ...]) | 각 그룹에 대해 인덱스가 같은 DataFrame을 만드는 함수를 호출합니다. |
| [`SeriesGroupBy.pipe`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.pipe.html#pandas.api.typing.SeriesGroupBy.pipe "(pandasref에서)")(func, *args, **kwargs) | 이 GroupBy 객체에 `func`를 인수와 함께 적용하고 그 결과를 반환합니다. |
| [`DataFrameGroupBy.pipe`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.pipe.html#pandas.api.typing.DataFrameGroupBy.pipe "(pandasref에서)")(func, *args, **kwargs) | 이 GroupBy 객체에 `func`를 인수와 함께 적용하고 그 결과를 반환합니다. |
| [`DataFrameGroupBy.filter`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.filter.html#pandas.api.typing.DataFrameGroupBy.filter "(pandasref에서)")(func[, dropna]) | 기준을 만족하지 않는 그룹의 요소를 걸러 냅니다. |
| [`SeriesGroupBy.filter`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.filter.html#pandas.api.typing.SeriesGroupBy.filter "(pandasref에서)")(func[, dropna]) | 기준을 만족하지 않는 그룹의 요소를 걸러 냅니다. |

## `DataFrameGroupBy` 계산 / 기술 통계

|  |  |
| --- | --- |
| [`DataFrameGroupBy.all`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.all.html#pandas.api.typing.DataFrameGroupBy.all "(pandasref에서)")([skipna]) | 그룹의 모든 값이 참으로 평가되면 True를, 그렇지 않으면 False를 반환합니다. |
| [`DataFrameGroupBy.any`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.any.html#pandas.api.typing.DataFrameGroupBy.any "(pandasref에서)")([skipna]) | 그룹의 값 중 하나라도 참으로 평가되면 True를, 그렇지 않으면 False를 반환합니다. |
| [`DataFrameGroupBy.bfill`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.bfill.html#pandas.api.typing.DataFrameGroupBy.bfill "(pandasref에서)")([limit]) | 값을 역방향으로 채웁니다. |
| [`DataFrameGroupBy.corr`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.corr.html#pandas.api.typing.DataFrameGroupBy.corr "(pandasref에서)")([method, min_periods, ...]) | NA/null 값을 제외하고 열의 쌍별 상관관계를 계산합니다. |
| [`DataFrameGroupBy.corrwith`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.corrwith.html#pandas.api.typing.DataFrameGroupBy.corrwith "(pandasref에서)")(other[, drop, ...]) | (사용 중단됨) 쌍별 상관관계를 계산합니다. |
| [`DataFrameGroupBy.count`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.count.html#pandas.api.typing.DataFrameGroupBy.count "(pandasref에서)")() | 결측값을 제외하고 그룹의 개수를 계산합니다. |
| [`DataFrameGroupBy.cov`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.cov.html#pandas.api.typing.DataFrameGroupBy.cov "(pandasref에서)")([min_periods, ddof, ...]) | NA/null 값을 제외하고 열의 쌍별 공분산을 계산합니다. |
| [`DataFrameGroupBy.cumcount`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.cumcount.html#pandas.api.typing.DataFrameGroupBy.cumcount "(pandasref에서)")([ascending]) | 각 그룹의 항목에 0부터 그 그룹의 길이 - 1까지 번호를 매깁니다. |
| [`DataFrameGroupBy.cummax`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.cummax.html#pandas.api.typing.DataFrameGroupBy.cummax "(pandasref에서)")([numeric_only, skipna]) | 각 그룹의 누적 최댓값입니다. |
| [`DataFrameGroupBy.cummin`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.cummin.html#pandas.api.typing.DataFrameGroupBy.cummin "(pandasref에서)")([numeric_only, skipna]) | 각 그룹의 누적 최솟값입니다. |
| [`DataFrameGroupBy.cumprod`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.cumprod.html#pandas.api.typing.DataFrameGroupBy.cumprod "(pandasref에서)")([numeric_only, skipna]) | 각 그룹의 누적 곱입니다. |
| [`DataFrameGroupBy.cumsum`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.cumsum.html#pandas.api.typing.DataFrameGroupBy.cumsum "(pandasref에서)")([numeric_only, skipna]) | 각 그룹의 누적 합입니다. |
| [`DataFrameGroupBy.describe`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.describe.html#pandas.api.typing.DataFrameGroupBy.describe "(pandasref에서)")([percentiles, ...]) | 각 그룹의 기술 통계를 생성합니다. |
| [`DataFrameGroupBy.diff`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.diff.html#pandas.api.typing.DataFrameGroupBy.diff "(pandasref에서)")([periods]) | 요소의 1차 이산 차분입니다. |
| [`DataFrameGroupBy.ewm`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.ewm.html#pandas.api.typing.DataFrameGroupBy.ewm "(pandasref에서)")([com, span, halflife, ...]) | 그룹별로 ewm 기능을 제공하는 ewm 그룹화 객체를 반환합니다. |
| [`DataFrameGroupBy.expanding`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.expanding.html#pandas.api.typing.DataFrameGroupBy.expanding "(pandasref에서)")([min_periods, method]) | 그룹별로 확장 기능을 제공하는 확장 그룹화 객체를 반환합니다. |
| [`DataFrameGroupBy.ffill`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.ffill.html#pandas.api.typing.DataFrameGroupBy.ffill "(pandasref에서)")([limit]) | 값을 앞에서부터 채웁니다(forward fill). |
| [`DataFrameGroupBy.first`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.first.html#pandas.api.typing.DataFrameGroupBy.first "(pandasref에서)")([numeric_only, ...]) | 각 그룹 안에서 각 열의 첫 번째 항목을 계산합니다. |
| [`DataFrameGroupBy.head`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.head.html#pandas.api.typing.DataFrameGroupBy.head "(pandasref에서)")([n]) | 각 그룹의 처음 n개 행을 반환합니다. |
| [`DataFrameGroupBy.idxmax`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.idxmax.html#pandas.api.typing.DataFrameGroupBy.idxmax "(pandasref에서)")([skipna, numeric_only]) | 각 그룹에서 최댓값이 처음 나타나는 인덱스를 반환합니다. |
| [`DataFrameGroupBy.idxmin`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.idxmin.html#pandas.api.typing.DataFrameGroupBy.idxmin "(pandasref에서)")([skipna, numeric_only]) | 각 그룹에서 최솟값이 처음 나타나는 인덱스를 반환합니다. |
| [`DataFrameGroupBy.last`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.last.html#pandas.api.typing.DataFrameGroupBy.last "(pandasref에서)")([numeric_only, ...]) | 각 그룹 안에서 각 열의 마지막 항목을 계산합니다. |
| [`DataFrameGroupBy.max`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.max.html#pandas.api.typing.DataFrameGroupBy.max "(pandasref에서)")([numeric_only, ...]) | 그룹 값의 최댓값을 계산합니다. |
| [`DataFrameGroupBy.mean`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.mean.html#pandas.api.typing.DataFrameGroupBy.mean "(pandasref에서)")([numeric_only, ...]) | 결측값을 제외하고 그룹의 평균을 계산합니다. |
| [`DataFrameGroupBy.median`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.median.html#pandas.api.typing.DataFrameGroupBy.median "(pandasref에서)")([numeric_only, skipna]) | 결측값을 제외하고 그룹의 중앙값을 계산합니다. |
| [`DataFrameGroupBy.min`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.min.html#pandas.api.typing.DataFrameGroupBy.min "(pandasref에서)")([numeric_only, ...]) | 그룹 값의 최솟값을 계산합니다. |
| [`DataFrameGroupBy.ngroup`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.ngroup.html#pandas.api.typing.DataFrameGroupBy.ngroup "(pandasref에서)")([ascending]) | 각 그룹에 0부터 그룹 수 - 1까지 번호를 매깁니다. |
| [`DataFrameGroupBy.nth`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.nth.html#pandas.api.typing.DataFrameGroupBy.nth "(pandasref에서)") | (사용 중단됨) n이 정수이면 각 그룹에서 n번째 행을, 그렇지 않으면 행의 부분집합을 가져옵니다. |
| [`DataFrameGroupBy.nunique`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.nunique.html#pandas.api.typing.DataFrameGroupBy.nunique "(pandasref에서)")([dropna]) | 각 위치의 고유한 요소 개수를 담은 DataFrame을 반환합니다. |
| [`DataFrameGroupBy.ohlc`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.ohlc.html#pandas.api.typing.DataFrameGroupBy.ohlc "(pandasref에서)")() | 결측값을 제외하고 그룹의 시가, 고가, 저가, 종가를 계산합니다. |
| [`DataFrameGroupBy.pct_change`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.pct_change.html#pandas.api.typing.DataFrameGroupBy.pct_change "(pandasref에서)")([periods, ...]) | 그룹에서 각 값의 이전 항목에 대한 pct_change를 계산합니다. |
| [`DataFrameGroupBy.prod`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.prod.html#pandas.api.typing.DataFrameGroupBy.prod "(pandasref에서)")([numeric_only, ...]) | 그룹 값의 곱을 계산합니다. |
| [`DataFrameGroupBy.quantile`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.quantile.html#pandas.api.typing.DataFrameGroupBy.quantile "(pandasref에서)")([q, ...]) | numpy.percentile처럼 주어진 분위수에 해당하는 그룹 값을 반환합니다. |
| [`DataFrameGroupBy.rank`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.rank.html#pandas.api.typing.DataFrameGroupBy.rank "(pandasref에서)")([method, ascending, ...]) | 각 그룹 안에서 값의 순위를 제공합니다. |
| [`DataFrameGroupBy.resample`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.resample.html#pandas.api.typing.DataFrameGroupBy.resample "(pandasref에서)")(rule[, closed, ...]) | groupby의 각 그룹 안에서 리샘플링을 제공합니다. |
| [`DataFrameGroupBy.rolling`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.rolling.html#pandas.api.typing.DataFrameGroupBy.rolling "(pandasref에서)")(window[, ...]) | 그룹별로 롤링 기능을 제공하는 롤링 그룹화 객체를 반환합니다. |
| [`DataFrameGroupBy.sample`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.sample.html#pandas.api.typing.DataFrameGroupBy.sample "(pandasref에서)")([n, frac, replace, ...]) | 각 그룹에서 항목의 무작위 표본을 반환합니다. |
| [`DataFrameGroupBy.sem`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.sem.html#pandas.api.typing.DataFrameGroupBy.sem "(pandasref에서)")([ddof, numeric_only, ...]) | 결측값을 제외하고 그룹 평균의 표준 오차를 계산합니다. |
| [`DataFrameGroupBy.shift`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.shift.html#pandas.api.typing.DataFrameGroupBy.shift "(pandasref에서)")([periods, freq, ...]) | 각 그룹을 periods만큼의 관측값 수로 이동합니다. |
| [`DataFrameGroupBy.size`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.size.html#pandas.api.typing.DataFrameGroupBy.size "(pandasref에서)")() | 그룹 크기를 계산합니다. |
| [`DataFrameGroupBy.skew`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.skew.html#pandas.api.typing.DataFrameGroupBy.skew "(pandasref에서)")([skipna, numeric_only]) | 그룹 안에서 비편향 왜도를 반환합니다. |
| [`DataFrameGroupBy.kurt`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.kurt.html#pandas.api.typing.DataFrameGroupBy.kurt "(pandasref에서)")([skipna, numeric_only]) | 그룹 안에서 비편향 첨도를 반환합니다. |
| [`DataFrameGroupBy.std`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.std.html#pandas.api.typing.DataFrameGroupBy.std "(pandasref에서)")([ddof, engine, ...]) | 결측값을 제외하고 그룹의 표준 편차를 계산합니다. |
| [`DataFrameGroupBy.sum`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.sum.html#pandas.api.typing.DataFrameGroupBy.sum "(pandasref에서)")([numeric_only, ...]) | 그룹 값의 합을 계산합니다. |
| [`DataFrameGroupBy.var`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.var.html#pandas.api.typing.DataFrameGroupBy.var "(pandasref에서)")([ddof, engine, ...]) | 결측값을 제외하고 그룹의 분산을 계산합니다. |
| [`DataFrameGroupBy.tail`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.tail.html#pandas.api.typing.DataFrameGroupBy.tail "(pandasref에서)")([n]) | 각 그룹의 마지막 n개 행을 반환합니다. |
| [`DataFrameGroupBy.take`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.take.html#pandas.api.typing.DataFrameGroupBy.take "(pandasref에서)")(indices, **kwargs) | 각 그룹에서 주어진 *위치* 인덱스에 있는 요소를 반환합니다. |
| [`DataFrameGroupBy.value_counts`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.value_counts.html#pandas.api.typing.DataFrameGroupBy.value_counts "(pandasref에서)")([subset, ...]) | 고유한 행의 개수를 담은 Series 또는 DataFrame을 반환합니다. |

## `SeriesGroupBy` 계산 / 기술 통계

|  |  |
| --- | --- |
| [`SeriesGroupBy.all`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.all.html#pandas.api.typing.SeriesGroupBy.all "(pandasref에서)")([skipna]) | 그룹의 모든 값이 참으로 평가되면 True를, 그렇지 않으면 False를 반환합니다. |
| [`SeriesGroupBy.any`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.any.html#pandas.api.typing.SeriesGroupBy.any "(pandasref에서)")([skipna]) | 그룹의 값 중 하나라도 참으로 평가되면 True를, 그렇지 않으면 False를 반환합니다. |
| [`SeriesGroupBy.bfill`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.bfill.html#pandas.api.typing.SeriesGroupBy.bfill "(pandasref에서)")([limit]) | 값을 역방향으로 채웁니다. |
| [`SeriesGroupBy.corr`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.corr.html#pandas.api.typing.SeriesGroupBy.corr "(pandasref에서)")(other[, method, min_periods]) | 각 그룹과 다른 Series 사이의 상관관계를 계산합니다. |
| [`SeriesGroupBy.count`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.count.html#pandas.api.typing.SeriesGroupBy.count "(pandasref에서)")() | 결측값을 제외하고 그룹의 개수를 계산합니다. |
| [`SeriesGroupBy.cov`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.cov.html#pandas.api.typing.SeriesGroupBy.cov "(pandasref에서)")(other[, min_periods, ddof]) | 각 그룹과 다른 Series 사이의 공분산을 계산합니다. |
| [`SeriesGroupBy.cumcount`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.cumcount.html#pandas.api.typing.SeriesGroupBy.cumcount "(pandasref에서)")([ascending]) | 각 그룹의 항목에 0부터 그 그룹의 길이 - 1까지 번호를 매깁니다. |
| [`SeriesGroupBy.cummax`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.cummax.html#pandas.api.typing.SeriesGroupBy.cummax "(pandasref에서)")([numeric_only, skipna]) | 각 그룹의 누적 최댓값입니다. |
| [`SeriesGroupBy.cummin`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.cummin.html#pandas.api.typing.SeriesGroupBy.cummin "(pandasref에서)")([numeric_only, skipna]) | 각 그룹의 누적 최솟값입니다. |
| [`SeriesGroupBy.cumprod`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.cumprod.html#pandas.api.typing.SeriesGroupBy.cumprod "(pandasref에서)")([numeric_only, skipna]) | 각 그룹의 누적 곱입니다. |
| [`SeriesGroupBy.cumsum`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.cumsum.html#pandas.api.typing.SeriesGroupBy.cumsum "(pandasref에서)")([numeric_only, skipna]) | 각 그룹의 누적 합입니다. |
| [`SeriesGroupBy.describe`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.describe.html#pandas.api.typing.SeriesGroupBy.describe "(pandasref에서)")([percentiles, ...]) | 각 그룹의 기술 통계를 생성합니다. |
| [`SeriesGroupBy.diff`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.diff.html#pandas.api.typing.SeriesGroupBy.diff "(pandasref에서)")([periods]) | 요소의 1차 이산 차분입니다. |
| [`SeriesGroupBy.ewm`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.ewm.html#pandas.api.typing.SeriesGroupBy.ewm "(pandasref에서)")([com, span, halflife, ...]) | 그룹별로 ewm 기능을 제공하는 ewm 그룹화 객체를 반환합니다. |
| [`SeriesGroupBy.expanding`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.expanding.html#pandas.api.typing.SeriesGroupBy.expanding "(pandasref에서)")([min_periods, method]) | 그룹별로 확장 기능을 제공하는 확장 그룹화 객체를 반환합니다. |
| [`SeriesGroupBy.ffill`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.ffill.html#pandas.api.typing.SeriesGroupBy.ffill "(pandasref에서)")([limit]) | 값을 앞에서부터 채웁니다(forward fill). |
| [`SeriesGroupBy.first`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.first.html#pandas.api.typing.SeriesGroupBy.first "(pandasref에서)")([numeric_only, ...]) | 각 그룹 안에서 각 열의 첫 번째 항목을 계산합니다. |
| [`SeriesGroupBy.head`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.head.html#pandas.api.typing.SeriesGroupBy.head "(pandasref에서)")([n]) | 각 그룹의 처음 n개 행을 반환합니다. |
| [`SeriesGroupBy.last`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.last.html#pandas.api.typing.SeriesGroupBy.last "(pandasref에서)")([numeric_only, ...]) | 각 그룹 안에서 각 열의 마지막 항목을 계산합니다. |
| [`SeriesGroupBy.idxmax`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.idxmax.html#pandas.api.typing.SeriesGroupBy.idxmax "(pandasref에서)")([skipna]) | 최댓값의 행 레이블을 반환합니다. |
| [`SeriesGroupBy.idxmin`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.idxmin.html#pandas.api.typing.SeriesGroupBy.idxmin "(pandasref에서)")([skipna]) | 최솟값의 행 레이블을 반환합니다. |
| [`SeriesGroupBy.is_monotonic_increasing`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.is_monotonic_increasing.html#pandas.api.typing.SeriesGroupBy.is_monotonic_increasing "(pandasref에서)") | 각 그룹의 값이 단조 증가하는지를 반환합니다. |
| [`SeriesGroupBy.is_monotonic_decreasing`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.is_monotonic_decreasing.html#pandas.api.typing.SeriesGroupBy.is_monotonic_decreasing "(pandasref에서)") | 각 그룹의 값이 단조 감소하는지를 반환합니다. |
| [`SeriesGroupBy.max`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.max.html#pandas.api.typing.SeriesGroupBy.max "(pandasref에서)")([numeric_only, min_count, ...]) | 그룹 값의 최댓값을 계산합니다. |
| [`SeriesGroupBy.mean`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.mean.html#pandas.api.typing.SeriesGroupBy.mean "(pandasref에서)")([numeric_only, skipna, ...]) | 결측값을 제외하고 그룹의 평균을 계산합니다. |
| [`SeriesGroupBy.median`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.median.html#pandas.api.typing.SeriesGroupBy.median "(pandasref에서)")([numeric_only, skipna]) | 결측값을 제외하고 그룹의 중앙값을 계산합니다. |
| [`SeriesGroupBy.min`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.min.html#pandas.api.typing.SeriesGroupBy.min "(pandasref에서)")([numeric_only, min_count, ...]) | 그룹 값의 최솟값을 계산합니다. |
| [`SeriesGroupBy.ngroup`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.ngroup.html#pandas.api.typing.SeriesGroupBy.ngroup "(pandasref에서)")([ascending]) | 각 그룹에 0부터 그룹 수 - 1까지 번호를 매깁니다. |
| [`SeriesGroupBy.nlargest`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.nlargest.html#pandas.api.typing.SeriesGroupBy.nlargest "(pandasref에서)")([n, keep]) | 가장 큰 n개의 요소를 반환합니다. |
| [`SeriesGroupBy.nsmallest`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.nsmallest.html#pandas.api.typing.SeriesGroupBy.nsmallest "(pandasref에서)")([n, keep]) | 가장 작은 n개의 요소를 반환합니다. |
| [`SeriesGroupBy.nth`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.nth.html#pandas.api.typing.SeriesGroupBy.nth "(pandasref에서)") | (사용 중단됨) n이 정수이면 각 그룹에서 n번째 행을, 그렇지 않으면 행의 부분집합을 가져옵니다. |
| [`SeriesGroupBy.nunique`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.nunique.html#pandas.api.typing.SeriesGroupBy.nunique "(pandasref에서)")([dropna]) | 그룹에 있는 고유한 요소의 수를 반환합니다. |
| [`SeriesGroupBy.unique`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.unique.html#pandas.api.typing.SeriesGroupBy.unique "(pandasref에서)")() | 각 그룹의 고유한 값을 반환합니다. |
| [`SeriesGroupBy.ohlc`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.ohlc.html#pandas.api.typing.SeriesGroupBy.ohlc "(pandasref에서)")() | 결측값을 제외하고 그룹의 시가, 고가, 저가, 종가를 계산합니다. |
| [`SeriesGroupBy.pct_change`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.pct_change.html#pandas.api.typing.SeriesGroupBy.pct_change "(pandasref에서)")([periods, ...]) | 그룹에서 각 값의 이전 항목에 대한 pct_change를 계산합니다. |
| [`SeriesGroupBy.prod`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.prod.html#pandas.api.typing.SeriesGroupBy.prod "(pandasref에서)")([numeric_only, ...]) | 그룹 값의 곱을 계산합니다. |
| [`SeriesGroupBy.quantile`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.quantile.html#pandas.api.typing.SeriesGroupBy.quantile "(pandasref에서)")([q, interpolation, ...]) | numpy.percentile처럼 주어진 분위수에 해당하는 그룹 값을 반환합니다. |
| [`SeriesGroupBy.rank`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.rank.html#pandas.api.typing.SeriesGroupBy.rank "(pandasref에서)")([method, ascending, ...]) | 각 그룹 안에서 값의 순위를 제공합니다. |
| [`SeriesGroupBy.resample`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.resample.html#pandas.api.typing.SeriesGroupBy.resample "(pandasref에서)")(rule[, closed, ...]) | groupby의 각 그룹 안에서 리샘플링을 제공합니다. |
| [`SeriesGroupBy.rolling`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.rolling.html#pandas.api.typing.SeriesGroupBy.rolling "(pandasref에서)")(window[, min_periods, ...]) | 그룹별로 롤링 기능을 제공하는 롤링 그룹화 객체를 반환합니다. |
| [`SeriesGroupBy.sample`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.sample.html#pandas.api.typing.SeriesGroupBy.sample "(pandasref에서)")([n, frac, replace, ...]) | 각 그룹에서 항목의 무작위 표본을 반환합니다. |
| [`SeriesGroupBy.sem`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.sem.html#pandas.api.typing.SeriesGroupBy.sem "(pandasref에서)")([ddof, numeric_only, skipna]) | 결측값을 제외하고 그룹 평균의 표준 오차를 계산합니다. |
| [`SeriesGroupBy.shift`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.shift.html#pandas.api.typing.SeriesGroupBy.shift "(pandasref에서)")([periods, freq, ...]) | 각 그룹을 periods만큼의 관측값 수로 이동합니다. |
| [`SeriesGroupBy.size`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.size.html#pandas.api.typing.SeriesGroupBy.size "(pandasref에서)")() | 그룹 크기를 계산합니다. |
| [`SeriesGroupBy.skew`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.skew.html#pandas.api.typing.SeriesGroupBy.skew "(pandasref에서)")([skipna, numeric_only]) | 그룹 안에서 비편향 왜도를 반환합니다. |
| [`SeriesGroupBy.kurt`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.kurt.html#pandas.api.typing.SeriesGroupBy.kurt "(pandasref에서)")([skipna, numeric_only]) | 그룹 안에서 비편향 첨도를 반환합니다. |
| [`SeriesGroupBy.std`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.std.html#pandas.api.typing.SeriesGroupBy.std "(pandasref에서)")([ddof, engine, ...]) | 결측값을 제외하고 그룹의 표준 편차를 계산합니다. |
| [`SeriesGroupBy.sum`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.sum.html#pandas.api.typing.SeriesGroupBy.sum "(pandasref에서)")([numeric_only, min_count, ...]) | 그룹 값의 합을 계산합니다. |
| [`SeriesGroupBy.var`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.var.html#pandas.api.typing.SeriesGroupBy.var "(pandasref에서)")([ddof, engine, ...]) | 결측값을 제외하고 그룹의 분산을 계산합니다. |
| [`SeriesGroupBy.tail`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.tail.html#pandas.api.typing.SeriesGroupBy.tail "(pandasref에서)")([n]) | 각 그룹의 마지막 n개 행을 반환합니다. |
| [`SeriesGroupBy.take`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.take.html#pandas.api.typing.SeriesGroupBy.take "(pandasref에서)")(indices, **kwargs) | 각 그룹에서 주어진 *위치* 인덱스에 있는 요소를 반환합니다. |
| [`SeriesGroupBy.value_counts`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.value_counts.html#pandas.api.typing.SeriesGroupBy.value_counts "(pandasref에서)")([normalize, ...]) | 고유한 행의 개수를 담은 Series 또는 DataFrame을 반환합니다. |

## 플로팅과 시각화

|  |  |
| --- | --- |
| [`DataFrameGroupBy.boxplot`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.boxplot.html#pandas.api.typing.DataFrameGroupBy.boxplot "(pandasref에서)")([subplots, column, ...]) | DataFrameGroupBy 데이터로 상자 그림을 그립니다. |
| [`DataFrameGroupBy.hist`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.hist.html#pandas.api.typing.DataFrameGroupBy.hist "(pandasref에서)")([column, by, grid, ...]) | 각 그룹에 대해 DataFrame 열의 히스토그램을 그립니다. |
| [`SeriesGroupBy.hist`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.hist.html#pandas.api.typing.SeriesGroupBy.hist "(pandasref에서)")([by, ax, grid, ...]) | `Series.hist()` API를 사용해 각 그룹 값의 히스토그램을 그립니다. |
| [`DataFrameGroupBy.plot`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.plot.html#pandas.api.typing.DataFrameGroupBy.plot "(pandasref에서)") | DataFrame의 그룹에 대한 그래프를 그립니다. |
| [`SeriesGroupBy.plot`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.plot.html#pandas.api.typing.SeriesGroupBy.plot "(pandasref에서)") | Series의 그룹에 대한 그래프를 그립니다. |
