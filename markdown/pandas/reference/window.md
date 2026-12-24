<!-- 원문: https://pandas.pydata.org/docs/reference/window.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 윈도우

참고

개요는 [윈도우 연산](../user_guide/window.md#window)를 참고하세요.

`pandas.api.typing.Rolling` 인스턴스는 `.rolling` 호출인 [`pandas.DataFrame.rolling()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.rolling.html#pandas.DataFrame.rolling "(pandasref에서)")과 [`pandas.Series.rolling()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.rolling.html#pandas.Series.rolling "(pandasref에서)")이 반환합니다. `pandas.api.typing.Expanding` 인스턴스는 `.expanding` 호출인 [`pandas.DataFrame.expanding()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.expanding.html#pandas.DataFrame.expanding "(pandasref에서)")과 [`pandas.Series.expanding()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.expanding.html#pandas.Series.expanding "(pandasref에서)")이 반환합니다. `pandas.api.typing.ExponentialMovingWindow` 인스턴스는 `.ewm` 호출인 [`pandas.DataFrame.ewm()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.ewm.html#pandas.DataFrame.ewm "(pandasref에서)")과 [`pandas.Series.ewm()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.ewm.html#pandas.Series.ewm "(pandasref에서)")이 반환합니다.

## 롤링 윈도우 함수

|  |  |
| --- | --- |
| [`Rolling.count`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Rolling.count.html#pandas.api.typing.Rolling.count "(pandasref에서)")([numeric_only]) | NaN이 아닌 관측값의 롤링 개수를 계산합니다. |
| [`Rolling.sum`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Rolling.sum.html#pandas.api.typing.Rolling.sum "(pandasref에서)")([numeric_only, engine, ...]) | 롤링 합을 계산합니다. |
| [`Rolling.mean`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Rolling.mean.html#pandas.api.typing.Rolling.mean "(pandasref에서)")([numeric_only, engine, ...]) | 롤링 평균을 계산합니다. |
| [`Rolling.median`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Rolling.median.html#pandas.api.typing.Rolling.median "(pandasref에서)")([numeric_only, engine, ...]) | 롤링 중앙값을 계산합니다. |
| [`Rolling.var`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Rolling.var.html#pandas.api.typing.Rolling.var "(pandasref에서)")([ddof, numeric_only, engine, ...]) | 롤링 분산을 계산합니다. |
| [`Rolling.std`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Rolling.std.html#pandas.api.typing.Rolling.std "(pandasref에서)")([ddof, numeric_only, engine, ...]) | 롤링 표준 편차를 계산합니다. |
| [`Rolling.min`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Rolling.min.html#pandas.api.typing.Rolling.min "(pandasref에서)")([numeric_only, engine, ...]) | 롤링 최솟값을 계산합니다. |
| [`Rolling.max`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Rolling.max.html#pandas.api.typing.Rolling.max "(pandasref에서)")([numeric_only, engine, ...]) | 롤링 최댓값을 계산합니다. |
| [`Rolling.first`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Rolling.first.html#pandas.api.typing.Rolling.first "(pandasref에서)")([numeric_only]) | 롤링 윈도우의 첫 번째(가장 왼쪽) 요소를 계산합니다. |
| [`Rolling.last`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Rolling.last.html#pandas.api.typing.Rolling.last "(pandasref에서)")([numeric_only]) | 롤링 윈도우의 마지막(가장 오른쪽) 요소를 계산합니다. |
| [`Rolling.corr`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Rolling.corr.html#pandas.api.typing.Rolling.corr "(pandasref에서)")([other, pairwise, ddof, ...]) | 롤링 상관관계를 계산합니다. |
| [`Rolling.cov`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Rolling.cov.html#pandas.api.typing.Rolling.cov "(pandasref에서)")([other, pairwise, ddof, ...]) | 롤링 표본 공분산을 계산합니다. |
| [`Rolling.skew`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Rolling.skew.html#pandas.api.typing.Rolling.skew "(pandasref에서)")([numeric_only]) | 롤링 비편향 왜도를 계산합니다. |
| [`Rolling.kurt`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Rolling.kurt.html#pandas.api.typing.Rolling.kurt "(pandasref에서)")([numeric_only]) | 편향 없이 피셔(Fisher)의 정의에 따른 롤링 첨도를 계산합니다. |
| [`Rolling.apply`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Rolling.apply.html#pandas.api.typing.Rolling.apply "(pandasref에서)")(func[, raw, engine, ...]) | 롤링 사용자 정의 집계 함수를 계산합니다. |
| [`Rolling.pipe`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Rolling.pipe.html#pandas.api.typing.Rolling.pipe "(pandasref에서)")(func, *args, **kwargs) | 이 Rolling 객체에 `func`를 인수와 함께 적용하고 그 결과를 반환합니다. |
| [`Rolling.aggregate`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Rolling.aggregate.html#pandas.api.typing.Rolling.aggregate "(pandasref에서)")([func]) | 지정한 축을 따라 하나 이상의 연산으로 집계합니다. |
| [`Rolling.quantile`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Rolling.quantile.html#pandas.api.typing.Rolling.quantile "(pandasref에서)")(q[, interpolation, ...]) | 롤링 분위수를 계산합니다. |
| [`Rolling.sem`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Rolling.sem.html#pandas.api.typing.Rolling.sem "(pandasref에서)")([ddof, numeric_only]) | 평균의 롤링 표준 오차를 계산합니다. |
| [`Rolling.rank`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Rolling.rank.html#pandas.api.typing.Rolling.rank "(pandasref에서)")([method, ascending, pct, ...]) | 롤링 순위를 계산합니다. |
| [`Rolling.nunique`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Rolling.nunique.html#pandas.api.typing.Rolling.nunique "(pandasref에서)")([numeric_only]) | 고유한 값의 롤링 개수(nunique)를 계산합니다. |

## 가중 윈도우 함수

|  |  |
| --- | --- |
| [`Window.mean`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Window.mean.html#pandas.api.typing.Window.mean "(pandasref에서)")([numeric_only]) | 롤링 가중 윈도우 평균을 계산합니다. |
| [`Window.sum`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Window.sum.html#pandas.api.typing.Window.sum "(pandasref에서)")([numeric_only]) | 롤링 가중 윈도우 합을 계산합니다. |
| [`Window.var`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Window.var.html#pandas.api.typing.Window.var "(pandasref에서)")([ddof, numeric_only]) | 롤링 가중 윈도우 분산을 계산합니다. |
| [`Window.std`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Window.std.html#pandas.api.typing.Window.std "(pandasref에서)")([ddof, numeric_only]) | 롤링 가중 윈도우 표준 편차를 계산합니다. |

## 확장 윈도우 함수

|  |  |
| --- | --- |
| [`Expanding.count`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Expanding.count.html#pandas.api.typing.Expanding.count "(pandasref에서)")([numeric_only]) | NaN이 아닌 관측값의 확장 개수를 계산합니다. |
| [`Expanding.sum`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Expanding.sum.html#pandas.api.typing.Expanding.sum "(pandasref에서)")([numeric_only, engine, ...]) | 확장 합을 계산합니다. |
| [`Expanding.mean`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Expanding.mean.html#pandas.api.typing.Expanding.mean "(pandasref에서)")([numeric_only, engine, ...]) | 확장 평균을 계산합니다. |
| [`Expanding.median`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Expanding.median.html#pandas.api.typing.Expanding.median "(pandasref에서)")([numeric_only, engine, ...]) | 확장 중앙값을 계산합니다. |
| [`Expanding.var`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Expanding.var.html#pandas.api.typing.Expanding.var "(pandasref에서)")([ddof, numeric_only, engine, ...]) | 확장 분산을 계산합니다. |
| [`Expanding.std`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Expanding.std.html#pandas.api.typing.Expanding.std "(pandasref에서)")([ddof, numeric_only, engine, ...]) | 확장 표준 편차를 계산합니다. |
| [`Expanding.min`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Expanding.min.html#pandas.api.typing.Expanding.min "(pandasref에서)")([numeric_only, engine, ...]) | 확장 최솟값을 계산합니다. |
| [`Expanding.max`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Expanding.max.html#pandas.api.typing.Expanding.max "(pandasref에서)")([numeric_only, engine, ...]) | 확장 최댓값을 계산합니다. |
| [`Expanding.first`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Expanding.first.html#pandas.api.typing.Expanding.first "(pandasref에서)")([numeric_only]) | 확장 윈도우의 첫 번째(가장 왼쪽) 요소를 계산합니다. |
| [`Expanding.last`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Expanding.last.html#pandas.api.typing.Expanding.last "(pandasref에서)")([numeric_only]) | 확장 윈도우의 마지막(가장 오른쪽) 요소를 계산합니다. |
| [`Expanding.corr`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Expanding.corr.html#pandas.api.typing.Expanding.corr "(pandasref에서)")([other, pairwise, ddof, ...]) | 확장 상관관계를 계산합니다. |
| [`Expanding.cov`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Expanding.cov.html#pandas.api.typing.Expanding.cov "(pandasref에서)")([other, pairwise, ddof, ...]) | 확장 표본 공분산을 계산합니다. |
| [`Expanding.skew`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Expanding.skew.html#pandas.api.typing.Expanding.skew "(pandasref에서)")([numeric_only]) | 확장 비편향 왜도를 계산합니다. |
| [`Expanding.kurt`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Expanding.kurt.html#pandas.api.typing.Expanding.kurt "(pandasref에서)")([numeric_only]) | 편향 없이 피셔(Fisher)의 정의에 따른 확장 첨도를 계산합니다. |
| [`Expanding.apply`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Expanding.apply.html#pandas.api.typing.Expanding.apply "(pandasref에서)")(func[, raw, engine, ...]) | 확장 사용자 정의 집계 함수를 계산합니다. |
| [`Expanding.pipe`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Expanding.pipe.html#pandas.api.typing.Expanding.pipe "(pandasref에서)")(func, *args, **kwargs) | 이 Expanding 객체에 `func`를 인수와 함께 적용하고 그 결과를 반환합니다. |
| [`Expanding.aggregate`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Expanding.aggregate.html#pandas.api.typing.Expanding.aggregate "(pandasref에서)")([func]) | 지정한 축을 따라 하나 이상의 연산으로 집계합니다. |
| [`Expanding.quantile`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Expanding.quantile.html#pandas.api.typing.Expanding.quantile "(pandasref에서)")(q[, interpolation, ...]) | 확장 분위수를 계산합니다. |
| [`Expanding.sem`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Expanding.sem.html#pandas.api.typing.Expanding.sem "(pandasref에서)")([ddof, numeric_only]) | 평균의 확장 표준 오차를 계산합니다. |
| [`Expanding.rank`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Expanding.rank.html#pandas.api.typing.Expanding.rank "(pandasref에서)")([method, ascending, pct, ...]) | 확장 순위를 계산합니다. |
| [`Expanding.nunique`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Expanding.nunique.html#pandas.api.typing.Expanding.nunique "(pandasref에서)")([numeric_only]) | 고유한 값의 확장 개수(nunique)를 계산합니다. |

## 지수 가중 윈도우 함수

|  |  |
| --- | --- |
| [`ExponentialMovingWindow.mean`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.ExponentialMovingWindow.mean.html#pandas.api.typing.ExponentialMovingWindow.mean "(pandasref에서)")([numeric_only, ...]) | ewm(지수 가중 모멘트) 평균을 계산합니다. |
| [`ExponentialMovingWindow.sum`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.ExponentialMovingWindow.sum.html#pandas.api.typing.ExponentialMovingWindow.sum "(pandasref에서)")([numeric_only, ...]) | ewm(지수 가중 모멘트) 합을 계산합니다. |
| [`ExponentialMovingWindow.std`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.ExponentialMovingWindow.std.html#pandas.api.typing.ExponentialMovingWindow.std "(pandasref에서)")([bias, numeric_only]) | ewm(지수 가중 모멘트) 표준 편차를 계산합니다. |
| [`ExponentialMovingWindow.var`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.ExponentialMovingWindow.var.html#pandas.api.typing.ExponentialMovingWindow.var "(pandasref에서)")([bias, numeric_only]) | ewm(지수 가중 모멘트) 분산을 계산합니다. |
| [`ExponentialMovingWindow.corr`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.ExponentialMovingWindow.corr.html#pandas.api.typing.ExponentialMovingWindow.corr "(pandasref에서)")([other, ...]) | ewm(지수 가중 모멘트) 표본 상관관계를 계산합니다. |
| [`ExponentialMovingWindow.cov`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.ExponentialMovingWindow.cov.html#pandas.api.typing.ExponentialMovingWindow.cov "(pandasref에서)")([other, ...]) | ewm(지수 가중 모멘트) 표본 공분산을 계산합니다. |

## 윈도우 인덱서

사용자 정의 윈도우 경계를 정의하기 위한 기본 클래스입니다.

|  |  |
| --- | --- |
| [`api.indexers.BaseIndexer`](https://pandas.pydata.org/docs/reference/api/pandas.api.indexers.BaseIndexer.html#pandas.api.indexers.BaseIndexer "(pandasref에서)")([index_array, ...]) | 윈도우 경계 계산을 위한 기본 클래스입니다. |
| [`api.indexers.FixedForwardWindowIndexer`](https://pandas.pydata.org/docs/reference/api/pandas.api.indexers.FixedForwardWindowIndexer.html#pandas.api.indexers.FixedForwardWindowIndexer "(pandasref에서)")([...]) | 현재 행을 포함하는 고정 길이 윈도우의 윈도우 경계를 만듭니다. |
| [`api.indexers.VariableOffsetWindowIndexer`](https://pandas.pydata.org/docs/reference/api/pandas.api.indexers.VariableOffsetWindowIndexer.html#pandas.api.indexers.VariableOffsetWindowIndexer "(pandasref에서)")([...]) | BusinessDay와 같은 고정되지 않은 오프셋을 기준으로 윈도우 경계를 계산합니다. |
