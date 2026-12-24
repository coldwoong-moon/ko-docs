<!-- 원문: https://pandas.pydata.org/docs/reference/general_functions.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 일반 함수

참고

개요는 [재구성과 피벗 테이블](../user_guide/reshaping.md#reshaping)을 참고하세요.

## 데이터 조작

|  |  |
| --- | --- |
| [`melt`](https://pandas.pydata.org/docs/reference/api/pandas.melt.html#pandas.melt "(pandasref에서)")(frame[, id_vars, value_vars, var_name, ...]) | DataFrame을 넓은 형식에서 긴 형식으로 언피벗하며, 선택적으로 식별자를 설정된 채로 남깁니다. |
| [`pivot`](https://pandas.pydata.org/docs/reference/api/pandas.pivot.html#pandas.pivot "(pandasref에서)")(data, *, columns[, index, values]) | 주어진 인덱스 / 열 값으로 구성한, 재구성된 DataFrame을 반환합니다. |
| [`pivot_table`](https://pandas.pydata.org/docs/reference/api/pandas.pivot_table.html#pandas.pivot_table "(pandasref에서)")(data[, values, index, columns, ...]) | 스프레드시트 스타일의 피벗 테이블을 DataFrame으로 만듭니다. |
| [`crosstab`](https://pandas.pydata.org/docs/reference/api/pandas.crosstab.html#pandas.crosstab "(pandasref에서)")(index, columns[, values, rownames, ...]) | 두 개 이상의 요인에 대한 단순 교차표를 계산합니다. |
| [`cut`](https://pandas.pydata.org/docs/reference/api/pandas.cut.html#pandas.cut "(pandasref에서)")(x, bins[, right, labels, retbins, ...]) | 값을 이산 구간으로 나눕니다. |
| [`qcut`](https://pandas.pydata.org/docs/reference/api/pandas.qcut.html#pandas.qcut "(pandasref에서)")(x, q[, labels, retbins, precision, ...]) | 분위수 기반 이산화 함수입니다. |
| [`merge`](https://pandas.pydata.org/docs/reference/api/pandas.merge.html#pandas.merge "(pandasref에서)")(left, right[, how, on, left_on, ...]) | DataFrame이나 이름 있는 Series 객체를 데이터베이스 스타일 조인으로 병합합니다. |
| [`merge_ordered`](https://pandas.pydata.org/docs/reference/api/pandas.merge_ordered.html#pandas.merge_ordered "(pandasref에서)")(left, right[, on, left_on, ...]) | 순서 있는 데이터를 병합하며, 선택적으로 채우기/보간을 적용합니다. |
| [`merge_asof`](https://pandas.pydata.org/docs/reference/api/pandas.merge_asof.html#pandas.merge_asof "(pandasref에서)")(left, right[, on, left_on, ...]) | 키 거리를 기준으로 병합을 수행합니다. |
| [`concat`](https://pandas.pydata.org/docs/reference/api/pandas.concat.html#pandas.concat "(pandasref에서)")(objs, *[, axis, join, ignore_index, ...]) | 특정 축을 따라 pandas 객체를 연결합니다. |
| [`get_dummies`](https://pandas.pydata.org/docs/reference/api/pandas.get_dummies.html#pandas.get_dummies "(pandasref에서)")(data[, prefix, prefix_sep, ...]) | 범주형 변수를 더미/지시 변수로 변환합니다. |
| [`from_dummies`](https://pandas.pydata.org/docs/reference/api/pandas.from_dummies.html#pandas.from_dummies "(pandasref에서)")(data[, sep, default_category]) | 더미 변수로 이루어진 `DataFrame`에서 범주형 `DataFrame`을 만듭니다. |
| [`factorize`](https://pandas.pydata.org/docs/reference/api/pandas.factorize.html#pandas.factorize "(pandasref에서)")(values[, sort, use_na_sentinel, ...]) | 객체를 열거형 또는 범주형 변수로 인코딩합니다. |
| [`unique`](https://pandas.pydata.org/docs/reference/api/pandas.unique.html#pandas.unique "(pandasref에서)")(values) | 해시 테이블을 기반으로 고유한 값을 반환합니다. |
| [`lreshape`](https://pandas.pydata.org/docs/reference/api/pandas.lreshape.html#pandas.lreshape "(pandasref에서)")(data, groups[, dropna]) | 넓은 형식의 데이터를 긴 형식으로 재구성합니다. |
| [`wide_to_long`](https://pandas.pydata.org/docs/reference/api/pandas.wide_to_long.html#pandas.wide_to_long "(pandasref에서)")(df, stubnames, i, j[, sep, suffix]) | DataFrame을 넓은 형식에서 긴 형식으로 언피벗합니다. |

## 최상위 결측 데이터 함수

|  |  |
| --- | --- |
| [`isna`](https://pandas.pydata.org/docs/reference/api/pandas.isna.html#pandas.isna "(pandasref에서)")(obj) | 배열형 객체의 결측값을 탐지합니다. |
| [`isnull`](https://pandas.pydata.org/docs/reference/api/pandas.isnull.html#pandas.isnull "(pandasref에서)")(obj) | 배열형 객체의 결측값을 탐지합니다. |
| [`notna`](https://pandas.pydata.org/docs/reference/api/pandas.notna.html#pandas.notna "(pandasref에서)")(obj) | 배열형 객체의 결측이 아닌 값을 탐지합니다. |
| [`notnull`](https://pandas.pydata.org/docs/reference/api/pandas.notnull.html#pandas.notnull "(pandasref에서)")(obj) | 배열형 객체의 결측이 아닌 값을 탐지합니다. |

## 최상위 숫자 데이터 처리 함수

|  |  |
| --- | --- |
| [`to_numeric`](https://pandas.pydata.org/docs/reference/api/pandas.to_numeric.html#pandas.to_numeric "(pandasref에서)")(arg[, errors, downcast, ...]) | 인수를 숫자 타입으로 변환합니다. |

## 최상위 날짜 시간형 데이터 처리 함수

|  |  |
| --- | --- |
| [`to_datetime`](https://pandas.pydata.org/docs/reference/api/pandas.to_datetime.html#pandas.to_datetime "(pandasref에서)")(arg[, errors, dayfirst, ...]) | 인수를 datetime으로 변환합니다. |
| [`to_timedelta`](https://pandas.pydata.org/docs/reference/api/pandas.to_timedelta.html#pandas.to_timedelta "(pandasref에서)")(arg[, unit, errors]) | 인수를 timedelta로 변환합니다. |
| [`date_range`](https://pandas.pydata.org/docs/reference/api/pandas.date_range.html#pandas.date_range "(pandasref에서)")([start, end, periods, freq, tz, ...]) | 고정 빈도의 DatetimeIndex를 반환합니다. |
| [`bdate_range`](https://pandas.pydata.org/docs/reference/api/pandas.bdate_range.html#pandas.bdate_range "(pandasref에서)")([start, end, periods, freq, tz, ...]) | 영업일을 기본값으로 하는 고정 빈도의 DatetimeIndex를 반환합니다. |
| [`period_range`](https://pandas.pydata.org/docs/reference/api/pandas.period_range.html#pandas.period_range "(pandasref에서)")([start, end, periods, freq, name]) | 고정 빈도의 PeriodIndex를 반환합니다. |
| [`timedelta_range`](https://pandas.pydata.org/docs/reference/api/pandas.timedelta_range.html#pandas.timedelta_range "(pandasref에서)")([start, end, periods, freq, ...]) | 일을 기본값으로 하는 고정 빈도의 TimedeltaIndex를 반환합니다. |
| [`infer_freq`](https://pandas.pydata.org/docs/reference/api/pandas.infer_freq.html#pandas.infer_freq "(pandasref에서)")(index) | (사용 중단) 주어진 입력 인덱스에서 가장 가능성이 높은 빈도를 추론합니다. |

## 최상위 Interval 데이터 처리 함수

|  |  |
| --- | --- |
| [`interval_range`](https://pandas.pydata.org/docs/reference/api/pandas.interval_range.html#pandas.interval_range "(pandasref에서)")([start, end, periods, freq, ...]) | 고정 빈도의 IntervalIndex를 반환합니다. |

## 최상위 평가 함수

|  |  |
| --- | --- |
| [`col`](https://pandas.pydata.org/docs/reference/api/pandas.col.html#pandas.col "(pandasref에서)")(col_name) | DataFrame의 열을 나타내는 지연 객체를 생성합니다. |
| [`eval`](https://pandas.pydata.org/docs/reference/api/pandas.eval.html#pandas.eval "(pandasref에서)")(expr[, parser, engine, local_dict, ...]) | 여러 백엔드를 사용해 문자열로 된 Python 표현식을 평가합니다. |

|  |  |
| --- | --- |
| [`api.typing.Expression`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Expression.html#pandas.api.typing.Expression "(pandasref에서)")(func, repr_str[, ...]) | DataFrame에 대해 평가되는 지연 표현식을 나타내는 클래스입니다. |

## 날짜 시간 형식

|  |  |
| --- | --- |
| [`tseries.api.guess_datetime_format`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.api.guess_datetime_format.html#pandas.tseries.api.guess_datetime_format "(pandasref에서)")(dt_str[, ...]) | 주어진 날짜 시간 문자열의 날짜 시간 형식을 추측합니다. |

## 해싱

|  |  |
| --- | --- |
| [`util.hash_array`](https://pandas.pydata.org/docs/reference/api/pandas.util.hash_array.html#pandas.util.hash_array "(pandasref에서)")(vals[, encoding, hash_key, ...]) | 1차원 배열이 주어지면 결정적인 정수의 배열을 반환합니다. |
| [`util.hash_pandas_object`](https://pandas.pydata.org/docs/reference/api/pandas.util.hash_pandas_object.html#pandas.util.hash_pandas_object "(pandasref에서)")(obj[, index, ...]) | Index/Series/DataFrame의 데이터 해시를 반환합니다. |

## 다른 DataFrame 라이브러리에서 가져오기

|  |  |
| --- | --- |
| [`api.interchange.from_dataframe`](https://pandas.pydata.org/docs/reference/api/pandas.api.interchange.from_dataframe.html#pandas.api.interchange.from_dataframe "(pandasref에서)")(df[, allow_copy]) | 교환 프로토콜을 지원하는 모든 DataFrame으로부터 `pd.DataFrame`을 만듭니다. |
