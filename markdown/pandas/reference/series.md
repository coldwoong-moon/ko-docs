<!-- 원문: https://pandas.pydata.org/docs/reference/series.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Series

참고

Series 사용에 대한 소개는 [핵심 기본 기능](../user_guide/basics.md#basics)를 참고하세요.

## 생성자

|  |  |
| --- | --- |
| [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")([data, index, dtype, name, copy]) | 축 레이블이 있는 1차원 ndarray입니다(시계열 포함). |

## 어트리뷰트

**축**

|  |  |
| --- | --- |
| [`Series.index`](https://pandas.pydata.org/docs/reference/api/pandas.Series.index.html#pandas.Series.index "(pandasref에서)") | Series의 인덱스(축 레이블)입니다. |
| [`Series.array`](https://pandas.pydata.org/docs/reference/api/pandas.Series.array.html#pandas.Series.array "(pandasref에서)") | 이 Series 또는 Index를 뒷받침하는 데이터의 ExtensionArray입니다. |
| [`Series.values`](https://pandas.pydata.org/docs/reference/api/pandas.Series.values.html#pandas.Series.values "(pandasref에서)") | dtype에 따라 Series를 ndarray 또는 ndarray와 유사한 객체로 반환합니다. |
| [`Series.dtype`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dtype.html#pandas.Series.dtype "(pandasref에서)") | 기반 데이터의 dtype 객체를 반환합니다. |
| [`Series.info`](https://pandas.pydata.org/docs/reference/api/pandas.Series.info.html#pandas.Series.info "(pandasref에서)")([verbose, buf, max_cols, ...]) | Series의 간결한 요약을 출력합니다. |
| [`Series.shape`](https://pandas.pydata.org/docs/reference/api/pandas.Series.shape.html#pandas.Series.shape "(pandasref에서)") | 기반 데이터의 형상을 나타내는 튜플을 반환합니다. |
| [`Series.nbytes`](https://pandas.pydata.org/docs/reference/api/pandas.Series.nbytes.html#pandas.Series.nbytes "(pandasref에서)") | 기반 데이터의 바이트 수를 반환합니다. |
| [`Series.ndim`](https://pandas.pydata.org/docs/reference/api/pandas.Series.ndim.html#pandas.Series.ndim "(pandasref에서)") | 기반 데이터의 차원 수이며, 정의상 1입니다. |
| [`Series.size`](https://pandas.pydata.org/docs/reference/api/pandas.Series.size.html#pandas.Series.size "(pandasref에서)") | 기반 데이터의 요소 수를 반환합니다. |
| [`Series.T`](https://pandas.pydata.org/docs/reference/api/pandas.Series.T.html#pandas.Series.T "(pandasref에서)") | 전치를 반환합니다. 정의상 자기 자신입니다. |
| [`Series.memory_usage`](https://pandas.pydata.org/docs/reference/api/pandas.Series.memory_usage.html#pandas.Series.memory_usage "(pandasref에서)")([index, deep]) | Series의 메모리 사용량을 반환합니다. |
| [`Series.hasnans`](https://pandas.pydata.org/docs/reference/api/pandas.Series.hasnans.html#pandas.Series.hasnans "(pandasref에서)") | NaN이 하나라도 있으면 True를 반환합니다. |
| [`Series.empty`](https://pandas.pydata.org/docs/reference/api/pandas.Series.empty.html#pandas.Series.empty "(pandasref에서)") | Index가 비어 있는지를 나타냅니다. |
| [`Series.dtypes`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dtypes.html#pandas.Series.dtypes "(pandasref에서)") | 기반 데이터의 dtype 객체를 반환합니다. |
| [`Series.name`](https://pandas.pydata.org/docs/reference/api/pandas.Series.name.html#pandas.Series.name "(pandasref에서)") | Series의 이름을 반환합니다. |
| [`Series.flags`](https://pandas.pydata.org/docs/reference/api/pandas.Series.flags.html#pandas.Series.flags "(pandasref에서)") | 이 pandas 객체와 연결된 프로퍼티를 가져옵니다. |
| [`Series.set_flags`](https://pandas.pydata.org/docs/reference/api/pandas.Series.set_flags.html#pandas.Series.set_flags "(pandasref에서)")(*[, copy, ...]) | 플래그가 갱신된 새 객체를 반환합니다. |

## 변환

|  |  |
| --- | --- |
| [`Series.astype`](https://pandas.pydata.org/docs/reference/api/pandas.Series.astype.html#pandas.Series.astype "(pandasref에서)")(dtype[, copy, errors]) | pandas 객체를 지정한 dtype `dtype`으로 형 변환합니다. |
| [`Series.convert_dtypes`](https://pandas.pydata.org/docs/reference/api/pandas.Series.convert_dtypes.html#pandas.Series.convert_dtypes "(pandasref에서)")([infer_objects, ...]) | 열을 numpy dtype에서 `pd.NA`를 지원하는 최적의 dtype으로 변환합니다. |
| [`Series.infer_objects`](https://pandas.pydata.org/docs/reference/api/pandas.Series.infer_objects.html#pandas.Series.infer_objects "(pandasref에서)")([copy]) | object 열에 대해 더 나은 dtype의 추론을 시도합니다. |
| [`Series.copy`](https://pandas.pydata.org/docs/reference/api/pandas.Series.copy.html#pandas.Series.copy "(pandasref에서)")([deep]) | 이 객체의 인덱스와 데이터의 사본을 만듭니다. |
| [`Series.to_numpy`](https://pandas.pydata.org/docs/reference/api/pandas.Series.to_numpy.html#pandas.Series.to_numpy "(pandasref에서)")([dtype, copy, na_value]) | 이 Series 또는 Index의 값을 나타내는 NumPy ndarray입니다. |
| [`Series.to_period`](https://pandas.pydata.org/docs/reference/api/pandas.Series.to_period.html#pandas.Series.to_period "(pandasref에서)")([freq, copy]) | Series를 DatetimeIndex에서 PeriodIndex로 변환합니다. |
| [`Series.to_timestamp`](https://pandas.pydata.org/docs/reference/api/pandas.Series.to_timestamp.html#pandas.Series.to_timestamp "(pandasref에서)")([freq, how, copy]) | 기간의 *시작* 시점에 해당하는 Timestamp의 DatetimeIndex로 형 변환합니다. |
| [`Series.to_list`](https://pandas.pydata.org/docs/reference/api/pandas.Series.to_list.html#pandas.Series.to_list "(pandasref에서)")() | 값의 리스트를 반환합니다. |
| [`Series.__array__`](https://pandas.pydata.org/docs/reference/api/pandas.Series.__array__.html#pandas.Series.__array__ "(pandasref에서)")([dtype, copy]) | 값을 NumPy 배열로 반환합니다. |

## 인덱싱, 반복

|  |  |
| --- | --- |
| [`Series.get`](https://pandas.pydata.org/docs/reference/api/pandas.Series.get.html#pandas.Series.get "(pandasref에서)")(key[, default]) | 주어진 키에 해당하는 항목을 객체에서 가져옵니다(예: DataFrame 열). |
| [`Series.at`](https://pandas.pydata.org/docs/reference/api/pandas.Series.at.html#pandas.Series.at "(pandasref에서)") | 행/열 레이블 쌍에 해당하는 단일 값에 접근합니다. |
| [`Series.iat`](https://pandas.pydata.org/docs/reference/api/pandas.Series.iat.html#pandas.Series.iat "(pandasref에서)") | 정수 위치로 행/열 쌍에 해당하는 단일 값에 접근합니다. |
| [`Series.loc`](https://pandas.pydata.org/docs/reference/api/pandas.Series.loc.html#pandas.Series.loc "(pandasref에서)") | 레이블 또는 불리언 배열로 행과 열의 그룹에 접근합니다. |
| [`Series.iloc`](https://pandas.pydata.org/docs/reference/api/pandas.Series.iloc.html#pandas.Series.iloc "(pandasref에서)") | 위치로 선택하기 위한, 순수하게 정수 위치에 기반한 인덱싱입니다. |
| [`Series.__iter__`](https://pandas.pydata.org/docs/reference/api/pandas.Series.__iter__.html#pandas.Series.__iter__ "(pandasref에서)")() | 값의 이터레이터를 반환합니다. |
| [`Series.items`](https://pandas.pydata.org/docs/reference/api/pandas.Series.items.html#pandas.Series.items "(pandasref에서)")() | (인덱스, 값) 튜플을 지연 방식으로 반복합니다. |
| [`Series.keys`](https://pandas.pydata.org/docs/reference/api/pandas.Series.keys.html#pandas.Series.keys "(pandasref에서)")() | 인덱스의 별칭을 반환합니다. |
| [`Series.pop`](https://pandas.pydata.org/docs/reference/api/pandas.Series.pop.html#pandas.Series.pop "(pandasref에서)")(item) | 항목을 반환하고 Series에서 삭제합니다. |
| [`Series.item`](https://pandas.pydata.org/docs/reference/api/pandas.Series.item.html#pandas.Series.item "(pandasref에서)")() | 기반 데이터의 첫 번째 요소를 Python 스칼라로 반환합니다. |
| [`Series.xs`](https://pandas.pydata.org/docs/reference/api/pandas.Series.xs.html#pandas.Series.xs "(pandasref에서)")(key[, axis, level, drop_level]) | Series/DataFrame의 횡단면을 반환합니다. |

`.at`, `.iat`, `.loc`, `.iloc`에 대한 자세한 내용은 [인덱싱 문서](../user_guide/indexing.md#indexing)를 참고하세요.

## 이항 연산자 함수

|  |  |
| --- | --- |
| [`Series.add`](https://pandas.pydata.org/docs/reference/api/pandas.Series.add.html#pandas.Series.add "(pandasref에서)")(other[, level, fill_value, axis]) | Series와 other의 요소별 덧셈을 반환합니다(이항 연산자 add). |
| [`Series.sub`](https://pandas.pydata.org/docs/reference/api/pandas.Series.sub.html#pandas.Series.sub "(pandasref에서)")(other[, level, fill_value, axis]) | Series와 other의 요소별 뺄셈을 반환합니다(이항 연산자 sub). |
| [`Series.mul`](https://pandas.pydata.org/docs/reference/api/pandas.Series.mul.html#pandas.Series.mul "(pandasref에서)")(other[, level, fill_value, axis]) | Series와 other의 요소별 곱셈을 반환합니다(이항 연산자 mul). |
| [`Series.div`](https://pandas.pydata.org/docs/reference/api/pandas.Series.div.html#pandas.Series.div "(pandasref에서)")(other[, level, fill_value, axis]) | Series와 other의 요소별 부동소수점 나눗셈을 반환합니다(이항 연산자 truediv). |
| [`Series.divmod`](https://pandas.pydata.org/docs/reference/api/pandas.Series.divmod.html#pandas.Series.divmod "(pandasref에서)")(other[, level, fill_value, axis]) | Series와 other의 요소별 정수 나눗셈과 나머지를 반환합니다(이항 연산자 divmod). |
| [`Series.truediv`](https://pandas.pydata.org/docs/reference/api/pandas.Series.truediv.html#pandas.Series.truediv "(pandasref에서)")(other[, level, fill_value, axis]) | Series와 other의 요소별 부동소수점 나눗셈을 반환합니다(이항 연산자 truediv). |
| [`Series.floordiv`](https://pandas.pydata.org/docs/reference/api/pandas.Series.floordiv.html#pandas.Series.floordiv "(pandasref에서)")(other[, level, fill_value, axis]) | Series와 other의 요소별 정수 나눗셈을 반환합니다(이항 연산자 floordiv). |
| [`Series.mod`](https://pandas.pydata.org/docs/reference/api/pandas.Series.mod.html#pandas.Series.mod "(pandasref에서)")(other[, level, fill_value, axis]) | Series와 other의 요소별 나머지를 반환합니다(이항 연산자 mod). |
| [`Series.pow`](https://pandas.pydata.org/docs/reference/api/pandas.Series.pow.html#pandas.Series.pow "(pandasref에서)")(other[, level, fill_value, axis]) | Series와 other의 요소별 거듭제곱을 반환합니다(이항 연산자 pow). |
| [`Series.radd`](https://pandas.pydata.org/docs/reference/api/pandas.Series.radd.html#pandas.Series.radd "(pandasref에서)")(other[, level, fill_value, axis]) | Series와 other의 요소별 덧셈을 반환합니다(이항 연산자 radd). |
| [`Series.rsub`](https://pandas.pydata.org/docs/reference/api/pandas.Series.rsub.html#pandas.Series.rsub "(pandasref에서)")(other[, level, fill_value, axis]) | Series와 other의 요소별 뺄셈을 반환합니다(이항 연산자 rsub). |
| [`Series.rmul`](https://pandas.pydata.org/docs/reference/api/pandas.Series.rmul.html#pandas.Series.rmul "(pandasref에서)")(other[, level, fill_value, axis]) | Series와 other의 요소별 곱셈을 반환합니다(이항 연산자 rmul). |
| [`Series.rdiv`](https://pandas.pydata.org/docs/reference/api/pandas.Series.rdiv.html#pandas.Series.rdiv "(pandasref에서)")(other[, level, fill_value, axis]) | Series와 other의 요소별 부동소수점 나눗셈을 반환합니다(이항 연산자 rtruediv). |
| [`Series.rdivmod`](https://pandas.pydata.org/docs/reference/api/pandas.Series.rdivmod.html#pandas.Series.rdivmod "(pandasref에서)")(other[, level, fill_value, axis]) | Series와 other의 요소별 정수 나눗셈과 나머지를 반환합니다(이항 연산자 rdivmod). |
| [`Series.rtruediv`](https://pandas.pydata.org/docs/reference/api/pandas.Series.rtruediv.html#pandas.Series.rtruediv "(pandasref에서)")(other[, level, fill_value, axis]) | Series와 other의 요소별 부동소수점 나눗셈을 반환합니다(이항 연산자 rtruediv). |
| [`Series.rfloordiv`](https://pandas.pydata.org/docs/reference/api/pandas.Series.rfloordiv.html#pandas.Series.rfloordiv "(pandasref에서)")(other[, level, fill_value, ...]) | Series와 other의 요소별 정수 나눗셈을 반환합니다(이항 연산자 rfloordiv). |
| [`Series.rmod`](https://pandas.pydata.org/docs/reference/api/pandas.Series.rmod.html#pandas.Series.rmod "(pandasref에서)")(other[, level, fill_value, axis]) | Series와 other의 요소별 나머지를 반환합니다(이항 연산자 rmod). |
| [`Series.rpow`](https://pandas.pydata.org/docs/reference/api/pandas.Series.rpow.html#pandas.Series.rpow "(pandasref에서)")(other[, level, fill_value, axis]) | Series와 other의 요소별 거듭제곱을 반환합니다(이항 연산자 rpow). |
| [`Series.combine`](https://pandas.pydata.org/docs/reference/api/pandas.Series.combine.html#pandas.Series.combine "(pandasref에서)")(other, func[, fill_value]) | func에 따라 Series를 다른 Series 또는 스칼라와 결합합니다. |
| [`Series.combine_first`](https://pandas.pydata.org/docs/reference/api/pandas.Series.combine_first.html#pandas.Series.combine_first "(pandasref에서)")(other) | null 요소를 'other'의 같은 위치에 있는 값으로 갱신합니다. |
| [`Series.round`](https://pandas.pydata.org/docs/reference/api/pandas.Series.round.html#pandas.Series.round "(pandasref에서)")([decimals]) | Series의 각 값을 주어진 소수 자릿수로 반올림합니다. |
| [`Series.lt`](https://pandas.pydata.org/docs/reference/api/pandas.Series.lt.html#pandas.Series.lt "(pandasref에서)")(other[, level, fill_value, axis]) | Series와 other의 요소별 '보다 작음' 비교 결과를 반환합니다(이항 연산자 lt). |
| [`Series.gt`](https://pandas.pydata.org/docs/reference/api/pandas.Series.gt.html#pandas.Series.gt "(pandasref에서)")(other[, level, fill_value, axis]) | Series와 other의 요소별 '보다 큼' 비교 결과를 반환합니다(이항 연산자 gt). |
| [`Series.le`](https://pandas.pydata.org/docs/reference/api/pandas.Series.le.html#pandas.Series.le "(pandasref에서)")(other[, level, fill_value, axis]) | Series와 other의 요소별 '작거나 같음' 비교 결과를 반환합니다(이항 연산자 le). |
| [`Series.ge`](https://pandas.pydata.org/docs/reference/api/pandas.Series.ge.html#pandas.Series.ge "(pandasref에서)")(other[, level, fill_value, axis]) | Series와 other의 요소별 '크거나 같음' 비교 결과를 반환합니다(이항 연산자 ge). |
| [`Series.ne`](https://pandas.pydata.org/docs/reference/api/pandas.Series.ne.html#pandas.Series.ne "(pandasref에서)")(other[, level, fill_value, axis]) | Series와 other의 요소별 '같지 않음' 비교 결과를 반환합니다(이항 연산자 ne). |
| [`Series.eq`](https://pandas.pydata.org/docs/reference/api/pandas.Series.eq.html#pandas.Series.eq "(pandasref에서)")(other[, level, fill_value, axis]) | Series와 other의 요소별 '같음' 비교 결과를 반환합니다(이항 연산자 eq). |
| [`Series.product`](https://pandas.pydata.org/docs/reference/api/pandas.Series.product.html#pandas.Series.product "(pandasref에서)")(*[, axis, skipna, ...]) | 요청한 축을 따라 값의 곱을 반환합니다. |
| [`Series.dot`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dot.html#pandas.Series.dot "(pandasref에서)")(other) | Series와 other의 열 사이의 내적을 계산합니다. |

## 단항 연산자 함수

|  |  |
| --- | --- |
| [`Series.__invert__`](https://pandas.pydata.org/docs/reference/api/pandas.Series.__invert__.html#pandas.Series.__invert__ "(pandasref에서)")() | Series/DataFrame의 비트 단위 반전을 요소별로 반환합니다. |

## 함수 적용, GroupBy 및 윈도우

|  |  |
| --- | --- |
| [`Series.apply`](https://pandas.pydata.org/docs/reference/api/pandas.Series.apply.html#pandas.Series.apply "(pandasref에서)")(func[, args, by_row]) | Series의 값에 함수를 호출합니다. |
| [`Series.agg`](https://pandas.pydata.org/docs/reference/api/pandas.Series.agg.html#pandas.Series.agg "(pandasref에서)")([func, axis]) | 지정한 축을 따라 하나 이상의 연산으로 집계합니다. |
| [`Series.aggregate`](https://pandas.pydata.org/docs/reference/api/pandas.Series.aggregate.html#pandas.Series.aggregate "(pandasref에서)")([func, axis]) | 지정한 축을 따라 하나 이상의 연산으로 집계합니다. |
| [`Series.transform`](https://pandas.pydata.org/docs/reference/api/pandas.Series.transform.html#pandas.Series.transform "(pandasref에서)")(func[, axis]) | 자기 자신에 `func`를 호출하여 자신과 축 형상이 같은 Series를 만듭니다. |
| [`Series.map`](https://pandas.pydata.org/docs/reference/api/pandas.Series.map.html#pandas.Series.map "(pandasref에서)")([func, na_action, engine]) | 입력 매핑 또는 함수에 따라 Series의 값을 매핑합니다. |
| [`Series.groupby`](https://pandas.pydata.org/docs/reference/api/pandas.Series.groupby.html#pandas.Series.groupby "(pandasref에서)")([by, level, as_index, sort, ...]) | 매퍼 또는 열로 이루어진 Series를 사용해 Series를 그룹화합니다. |
| [`Series.rolling`](https://pandas.pydata.org/docs/reference/api/pandas.Series.rolling.html#pandas.Series.rolling "(pandasref에서)")(window[, min_periods, ...]) | 롤링 윈도우 계산을 제공합니다. |
| [`Series.expanding`](https://pandas.pydata.org/docs/reference/api/pandas.Series.expanding.html#pandas.Series.expanding "(pandasref에서)")([min_periods, method]) | 확장 윈도우 계산을 제공합니다. |
| [`Series.ewm`](https://pandas.pydata.org/docs/reference/api/pandas.Series.ewm.html#pandas.Series.ewm "(pandasref에서)")([com, span, halflife, alpha, ...]) | 지수 가중(EW) 계산을 제공합니다. |
| [`Series.pipe`](https://pandas.pydata.org/docs/reference/api/pandas.Series.pipe.html#pandas.Series.pipe "(pandasref에서)")(func, *args, **kwargs) | Series 또는 DataFrame을 받는 연쇄 가능한 함수를 적용합니다. |

## 계산 / 기술 통계

|  |  |
| --- | --- |
| [`Series.abs`](https://pandas.pydata.org/docs/reference/api/pandas.Series.abs.html#pandas.Series.abs "(pandasref에서)")() | 각 요소의 절댓값을 담은 Series/DataFrame을 반환합니다. |
| [`Series.all`](https://pandas.pydata.org/docs/reference/api/pandas.Series.all.html#pandas.Series.all "(pandasref에서)")(*[, axis, bool_only, skipna]) | 모든 요소가 True인지를 반환하며, 축을 따라 확인할 수도 있습니다. |
| [`Series.any`](https://pandas.pydata.org/docs/reference/api/pandas.Series.any.html#pandas.Series.any "(pandasref에서)")(*[, axis, bool_only, skipna]) | True인 요소가 하나라도 있는지를 반환하며, 축을 따라 확인할 수도 있습니다. |
| [`Series.autocorr`](https://pandas.pydata.org/docs/reference/api/pandas.Series.autocorr.html#pandas.Series.autocorr "(pandasref에서)")([lag]) | 시차 N의 자기상관을 계산합니다. |
| [`Series.between`](https://pandas.pydata.org/docs/reference/api/pandas.Series.between.html#pandas.Series.between "(pandasref에서)")(left, right[, inclusive]) | left <= series <= right에 해당하는 불리언 Series를 반환합니다. |
| [`Series.clip`](https://pandas.pydata.org/docs/reference/api/pandas.Series.clip.html#pandas.Series.clip "(pandasref에서)")([lower, upper, axis, inplace]) | 입력 임계값에서 값을 잘라 냅니다. |
| [`Series.corr`](https://pandas.pydata.org/docs/reference/api/pandas.Series.corr.html#pandas.Series.corr "(pandasref에서)")(other[, method, min_periods]) | 결측값을 제외하고 other Series와의 상관관계를 계산합니다. |
| [`Series.count`](https://pandas.pydata.org/docs/reference/api/pandas.Series.count.html#pandas.Series.count "(pandasref에서)")() | Series에서 NA/null이 아닌 관측값의 수를 반환합니다. |
| [`Series.cov`](https://pandas.pydata.org/docs/reference/api/pandas.Series.cov.html#pandas.Series.cov "(pandasref에서)")(other[, min_periods, ddof]) | 결측값을 제외하고 Series와의 공분산을 계산합니다. |
| [`Series.cummax`](https://pandas.pydata.org/docs/reference/api/pandas.Series.cummax.html#pandas.Series.cummax "(pandasref에서)")([axis, skipna]) | Series의 누적 최댓값을 반환합니다. |
| [`Series.cummin`](https://pandas.pydata.org/docs/reference/api/pandas.Series.cummin.html#pandas.Series.cummin "(pandasref에서)")([axis, skipna]) | Series의 누적 최솟값을 반환합니다. |
| [`Series.cumprod`](https://pandas.pydata.org/docs/reference/api/pandas.Series.cumprod.html#pandas.Series.cumprod "(pandasref에서)")([axis, skipna]) | Series의 누적 곱을 반환합니다. |
| [`Series.cumsum`](https://pandas.pydata.org/docs/reference/api/pandas.Series.cumsum.html#pandas.Series.cumsum "(pandasref에서)")([axis, skipna]) | Series의 누적 합을 반환합니다. |
| [`Series.describe`](https://pandas.pydata.org/docs/reference/api/pandas.Series.describe.html#pandas.Series.describe "(pandasref에서)")([percentiles, include, exclude]) | 기술 통계를 생성합니다. |
| [`Series.diff`](https://pandas.pydata.org/docs/reference/api/pandas.Series.diff.html#pandas.Series.diff "(pandasref에서)")([periods]) | Series 요소의 1차 이산 차분입니다. |
| [`Series.factorize`](https://pandas.pydata.org/docs/reference/api/pandas.Series.factorize.html#pandas.Series.factorize "(pandasref에서)")([sort, use_na_sentinel]) | 객체를 열거형 또는 범주형 변수로 인코딩합니다. |
| [`Series.kurt`](https://pandas.pydata.org/docs/reference/api/pandas.Series.kurt.html#pandas.Series.kurt "(pandasref에서)")(*[, axis, skipna, numeric_only]) | 요청한 축을 따라 비편향 첨도를 반환합니다. |
| [`Series.max`](https://pandas.pydata.org/docs/reference/api/pandas.Series.max.html#pandas.Series.max "(pandasref에서)")(*[, axis, skipna, numeric_only]) | 요청한 축을 따라 값의 최댓값을 반환합니다. |
| [`Series.mean`](https://pandas.pydata.org/docs/reference/api/pandas.Series.mean.html#pandas.Series.mean "(pandasref에서)")(*[, axis, skipna, numeric_only]) | 요청한 축을 따라 값의 평균을 반환합니다. |
| [`Series.median`](https://pandas.pydata.org/docs/reference/api/pandas.Series.median.html#pandas.Series.median "(pandasref에서)")(*[, axis, skipna, numeric_only]) | 요청한 축을 따라 값의 중앙값을 반환합니다. |
| [`Series.min`](https://pandas.pydata.org/docs/reference/api/pandas.Series.min.html#pandas.Series.min "(pandasref에서)")(*[, axis, skipna, numeric_only]) | 요청한 축을 따라 값의 최솟값을 반환합니다. |
| [`Series.mode`](https://pandas.pydata.org/docs/reference/api/pandas.Series.mode.html#pandas.Series.mode "(pandasref에서)")([dropna]) | Series의 최빈값을 반환합니다. |
| [`Series.nlargest`](https://pandas.pydata.org/docs/reference/api/pandas.Series.nlargest.html#pandas.Series.nlargest "(pandasref에서)")([n, keep]) | 가장 큰 n개의 요소를 반환합니다. |
| [`Series.nsmallest`](https://pandas.pydata.org/docs/reference/api/pandas.Series.nsmallest.html#pandas.Series.nsmallest "(pandasref에서)")([n, keep]) | 가장 작은 n개의 요소를 반환합니다. |
| [`Series.pct_change`](https://pandas.pydata.org/docs/reference/api/pandas.Series.pct_change.html#pandas.Series.pct_change "(pandasref에서)")([periods, fill_method, freq]) | 현재 요소와 이전 요소 사이의 변화 비율입니다. |
| [`Series.prod`](https://pandas.pydata.org/docs/reference/api/pandas.Series.prod.html#pandas.Series.prod "(pandasref에서)")(*[, axis, skipna, numeric_only, ...]) | 요청한 축을 따라 값의 곱을 반환합니다. |
| [`Series.quantile`](https://pandas.pydata.org/docs/reference/api/pandas.Series.quantile.html#pandas.Series.quantile "(pandasref에서)")([q, interpolation]) | 주어진 분위수에 해당하는 값을 반환합니다. |
| [`Series.rank`](https://pandas.pydata.org/docs/reference/api/pandas.Series.rank.html#pandas.Series.rank "(pandasref에서)")([axis, method, numeric_only, ...]) | 축을 따라 수치 데이터의 순위(1부터 n까지)를 계산합니다. |
| [`Series.sem`](https://pandas.pydata.org/docs/reference/api/pandas.Series.sem.html#pandas.Series.sem "(pandasref에서)")(*[, axis, skipna, ddof, numeric_only]) | 요청한 축을 따라 평균의 비편향 표준 오차를 반환합니다. |
| [`Series.skew`](https://pandas.pydata.org/docs/reference/api/pandas.Series.skew.html#pandas.Series.skew "(pandasref에서)")(*[, axis, skipna, numeric_only]) | 요청한 축을 따라 비편향 왜도를 반환합니다. |
| [`Series.std`](https://pandas.pydata.org/docs/reference/api/pandas.Series.std.html#pandas.Series.std "(pandasref에서)")(*[, axis, skipna, ddof, numeric_only]) | 표본 표준 편차를 반환합니다. |
| [`Series.sum`](https://pandas.pydata.org/docs/reference/api/pandas.Series.sum.html#pandas.Series.sum "(pandasref에서)")(*[, axis, skipna, numeric_only, ...]) | 요청한 축을 따라 값의 합을 반환합니다. |
| [`Series.var`](https://pandas.pydata.org/docs/reference/api/pandas.Series.var.html#pandas.Series.var "(pandasref에서)")(*[, axis, skipna, ddof, numeric_only]) | 요청한 축을 따라 비편향 분산을 반환합니다. |
| [`Series.kurtosis`](https://pandas.pydata.org/docs/reference/api/pandas.Series.kurtosis.html#pandas.Series.kurtosis "(pandasref에서)")(*[, axis, skipna, numeric_only]) | 요청한 축을 따라 비편향 첨도를 반환합니다. |
| [`Series.unique`](https://pandas.pydata.org/docs/reference/api/pandas.Series.unique.html#pandas.Series.unique "(pandasref에서)")() | Series 객체의 고유한 값을 반환합니다. |
| [`Series.nunique`](https://pandas.pydata.org/docs/reference/api/pandas.Series.nunique.html#pandas.Series.nunique "(pandasref에서)")([dropna]) | 객체에 있는 고유한 요소의 수를 반환합니다. |
| [`Series.is_unique`](https://pandas.pydata.org/docs/reference/api/pandas.Series.is_unique.html#pandas.Series.is_unique "(pandasref에서)") | 객체의 값이 고유하면 True를 반환합니다. |
| [`Series.is_monotonic_increasing`](https://pandas.pydata.org/docs/reference/api/pandas.Series.is_monotonic_increasing.html#pandas.Series.is_monotonic_increasing "(pandasref에서)") | 객체의 값이 단조 증가하면 True를 반환합니다. |
| [`Series.is_monotonic_decreasing`](https://pandas.pydata.org/docs/reference/api/pandas.Series.is_monotonic_decreasing.html#pandas.Series.is_monotonic_decreasing "(pandasref에서)") | 객체의 값이 단조 감소하면 True를 반환합니다. |
| [`Series.value_counts`](https://pandas.pydata.org/docs/reference/api/pandas.Series.value_counts.html#pandas.Series.value_counts "(pandasref에서)")([normalize, sort, ...]) | 고유한 값의 개수를 담은 Series를 반환합니다. |

## 재인덱싱 / 선택 / 레이블 조작

|  |  |
| --- | --- |
| [`Series.align`](https://pandas.pydata.org/docs/reference/api/pandas.Series.align.html#pandas.Series.align "(pandasref에서)")(other[, join, axis, level, ...]) | 지정한 조인 방법으로 두 객체를 축에 맞춰 정렬합니다. |
| [`Series.case_when`](https://pandas.pydata.org/docs/reference/api/pandas.Series.case_when.html#pandas.Series.case_when "(pandasref에서)")(caselist) | 조건이 True인 곳의 값을 바꿉니다. |
| [`Series.drop`](https://pandas.pydata.org/docs/reference/api/pandas.Series.drop.html#pandas.Series.drop "(pandasref에서)")([labels, axis, index, columns, ...]) | 지정한 인덱스 레이블을 제거한 Series를 반환합니다. |
| [`Series.droplevel`](https://pandas.pydata.org/docs/reference/api/pandas.Series.droplevel.html#pandas.Series.droplevel "(pandasref에서)")(level[, axis]) | 요청한 인덱스 / 열 레벨을 제거한 Series/DataFrame을 반환합니다. |
| [`Series.drop_duplicates`](https://pandas.pydata.org/docs/reference/api/pandas.Series.drop_duplicates.html#pandas.Series.drop_duplicates "(pandasref에서)")(*[, keep, inplace, ...]) | 중복 값을 제거한 Series를 반환합니다. |
| [`Series.duplicated`](https://pandas.pydata.org/docs/reference/api/pandas.Series.duplicated.html#pandas.Series.duplicated "(pandasref에서)")([keep]) | 중복된 Series 값을 표시합니다. |
| [`Series.equals`](https://pandas.pydata.org/docs/reference/api/pandas.Series.equals.html#pandas.Series.equals "(pandasref에서)")(other) | 두 객체가 같은 요소를 담고 있는지 검사합니다. |
| [`Series.head`](https://pandas.pydata.org/docs/reference/api/pandas.Series.head.html#pandas.Series.head "(pandasref에서)")([n]) | 처음 n개의 행을 반환합니다. |
| [`Series.idxmax`](https://pandas.pydata.org/docs/reference/api/pandas.Series.idxmax.html#pandas.Series.idxmax "(pandasref에서)")([axis, skipna]) | 최댓값의 행 레이블을 반환합니다. |
| [`Series.idxmin`](https://pandas.pydata.org/docs/reference/api/pandas.Series.idxmin.html#pandas.Series.idxmin "(pandasref에서)")([axis, skipna]) | 최솟값의 행 레이블을 반환합니다. |
| [`Series.isin`](https://pandas.pydata.org/docs/reference/api/pandas.Series.isin.html#pandas.Series.isin "(pandasref에서)")(values) | Series의 요소가 values에 포함되어 있는지를 나타냅니다. |
| [`Series.reindex`](https://pandas.pydata.org/docs/reference/api/pandas.Series.reindex.html#pandas.Series.reindex "(pandasref에서)")([index, axis, method, copy, ...]) | 선택적인 채우기 로직과 함께 Series를 새 인덱스에 맞춥니다. |
| [`Series.reindex_like`](https://pandas.pydata.org/docs/reference/api/pandas.Series.reindex_like.html#pandas.Series.reindex_like "(pandasref에서)")(other[, method, copy, ...]) | other 객체와 인덱스가 일치하는 객체를 반환합니다. |
| [`Series.rename`](https://pandas.pydata.org/docs/reference/api/pandas.Series.rename.html#pandas.Series.rename "(pandasref에서)")([index, axis, copy, inplace, ...]) | Series의 인덱스 레이블 또는 이름을 변경합니다. |
| [`Series.rename_axis`](https://pandas.pydata.org/docs/reference/api/pandas.Series.rename_axis.html#pandas.Series.rename_axis "(pandasref에서)")([mapper, index, axis, ...]) | 인덱스의 축 이름을 설정합니다. |
| [`Series.reset_index`](https://pandas.pydata.org/docs/reference/api/pandas.Series.reset_index.html#pandas.Series.reset_index "(pandasref에서)")([level, drop, name, ...]) | 인덱스를 재설정한 새 DataFrame 또는 Series를 생성합니다. |
| [`Series.sample`](https://pandas.pydata.org/docs/reference/api/pandas.Series.sample.html#pandas.Series.sample "(pandasref에서)")([n, frac, replace, weights, ...]) | 객체의 축에서 항목의 무작위 표본을 반환합니다. |
| [`Series.set_axis`](https://pandas.pydata.org/docs/reference/api/pandas.Series.set_axis.html#pandas.Series.set_axis "(pandasref에서)")(labels, *[, axis, copy]) | 원하는 인덱스를 주어진 축에 할당합니다. |
| [`Series.take`](https://pandas.pydata.org/docs/reference/api/pandas.Series.take.html#pandas.Series.take "(pandasref에서)")(indices[, axis]) | 축을 따라 주어진 *위치* 인덱스에 있는 요소를 반환합니다. |
| [`Series.tail`](https://pandas.pydata.org/docs/reference/api/pandas.Series.tail.html#pandas.Series.tail "(pandasref에서)")([n]) | 마지막 n개의 행을 반환합니다. |
| [`Series.truncate`](https://pandas.pydata.org/docs/reference/api/pandas.Series.truncate.html#pandas.Series.truncate "(pandasref에서)")([before, after, axis, copy]) | 어떤 인덱스 값의 앞과 뒤에서 Series 또는 DataFrame을 잘라 냅니다. |
| [`Series.where`](https://pandas.pydata.org/docs/reference/api/pandas.Series.where.html#pandas.Series.where "(pandasref에서)")(cond[, other, inplace, axis, level]) | 조건이 False인 곳의 값을 바꿉니다. |
| [`Series.mask`](https://pandas.pydata.org/docs/reference/api/pandas.Series.mask.html#pandas.Series.mask "(pandasref에서)")(cond[, other, inplace, axis, level]) | 조건이 True인 곳의 값을 바꿉니다. |
| [`Series.add_prefix`](https://pandas.pydata.org/docs/reference/api/pandas.Series.add_prefix.html#pandas.Series.add_prefix "(pandasref에서)")(prefix[, axis]) | 레이블 앞에 문자열 prefix를 붙입니다. |
| [`Series.add_suffix`](https://pandas.pydata.org/docs/reference/api/pandas.Series.add_suffix.html#pandas.Series.add_suffix "(pandasref에서)")(suffix[, axis]) | 레이블 뒤에 문자열 suffix를 붙입니다. |
| [`Series.filter`](https://pandas.pydata.org/docs/reference/api/pandas.Series.filter.html#pandas.Series.filter "(pandasref에서)")([arg, like, regex, axis, ...]) | 불리언 마스크 또는 레이블에 따라 행이나 열의 부분집합을 구합니다. |

## 결측 데이터 처리

|  |  |
| --- | --- |
| [`Series.bfill`](https://pandas.pydata.org/docs/reference/api/pandas.Series.bfill.html#pandas.Series.bfill "(pandasref에서)")(*[, axis, inplace, limit, ...]) | 다음 유효 관측값으로 빈 곳을 메워 NA/NaN 값을 채웁니다. |
| [`Series.dropna`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dropna.html#pandas.Series.dropna "(pandasref에서)")(*[, axis, inplace, how, ...]) | 결측값을 제거한 새 Series를 반환합니다. |
| [`Series.ffill`](https://pandas.pydata.org/docs/reference/api/pandas.Series.ffill.html#pandas.Series.ffill "(pandasref에서)")(*[, axis, inplace, limit, ...]) | 마지막 유효 관측값을 다음 유효 관측값까지 전파하여 NA/NaN 값을 채웁니다. |
| [`Series.fillna`](https://pandas.pydata.org/docs/reference/api/pandas.Series.fillna.html#pandas.Series.fillna "(pandasref에서)")(value, *[, axis, inplace, limit]) | NA/NaN 값을 value로 채웁니다. |
| [`Series.interpolate`](https://pandas.pydata.org/docs/reference/api/pandas.Series.interpolate.html#pandas.Series.interpolate "(pandasref에서)")([method, axis, limit, ...]) | 보간 방법을 사용해 NaN 값을 채웁니다. |
| [`Series.isna`](https://pandas.pydata.org/docs/reference/api/pandas.Series.isna.html#pandas.Series.isna "(pandasref에서)")() | 결측값을 감지합니다. |
| [`Series.isnull`](https://pandas.pydata.org/docs/reference/api/pandas.Series.isnull.html#pandas.Series.isnull "(pandasref에서)")() | Series.isnull은 Series.isna의 별칭입니다. |
| [`Series.notna`](https://pandas.pydata.org/docs/reference/api/pandas.Series.notna.html#pandas.Series.notna "(pandasref에서)")() | 존재하는(결측이 아닌) 값을 감지합니다. |
| [`Series.notnull`](https://pandas.pydata.org/docs/reference/api/pandas.Series.notnull.html#pandas.Series.notnull "(pandasref에서)")() | Series.notnull은 Series.notna의 별칭입니다. |
| [`Series.replace`](https://pandas.pydata.org/docs/reference/api/pandas.Series.replace.html#pandas.Series.replace "(pandasref에서)")([to_replace, value, inplace, ...]) | to_replace에 주어진 값을 value로 바꿉니다. |

## 재구성, 정렬

|  |  |
| --- | --- |
| [`Series.argsort`](https://pandas.pydata.org/docs/reference/api/pandas.Series.argsort.html#pandas.Series.argsort "(pandasref에서)")([axis, kind, order, stable]) | Series 값을 정렬하게 되는 정수 인덱스를 반환합니다. |
| [`Series.argmin`](https://pandas.pydata.org/docs/reference/api/pandas.Series.argmin.html#pandas.Series.argmin "(pandasref에서)")([axis, skipna]) | Series에서 가장 작은 값의 정수 위치를 반환합니다. |
| [`Series.argmax`](https://pandas.pydata.org/docs/reference/api/pandas.Series.argmax.html#pandas.Series.argmax "(pandasref에서)")([axis, skipna]) | Series에서 가장 큰 값의 정수 위치를 반환합니다. |
| [`Series.reorder_levels`](https://pandas.pydata.org/docs/reference/api/pandas.Series.reorder_levels.html#pandas.Series.reorder_levels "(pandasref에서)")(order) | 입력 순서에 따라 인덱스 레벨을 재배열합니다. |
| [`Series.sort_values`](https://pandas.pydata.org/docs/reference/api/pandas.Series.sort_values.html#pandas.Series.sort_values "(pandasref에서)")(*[, axis, ascending, ...]) | 값을 기준으로 정렬합니다. |
| [`Series.sort_index`](https://pandas.pydata.org/docs/reference/api/pandas.Series.sort_index.html#pandas.Series.sort_index "(pandasref에서)")(*[, axis, level, ...]) | 인덱스 레이블을 기준으로 Series를 정렬합니다. |
| [`Series.swaplevel`](https://pandas.pydata.org/docs/reference/api/pandas.Series.swaplevel.html#pandas.Series.swaplevel "(pandasref에서)")([i, j, copy]) | [`MultiIndex`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.html#pandas.MultiIndex "(pandasref에서)")에서 레벨 i와 j를 맞바꿉니다. |
| [`Series.unstack`](https://pandas.pydata.org/docs/reference/api/pandas.Series.unstack.html#pandas.Series.unstack "(pandasref에서)")([level, fill_value, sort]) | MultiIndex가 있는 Series를 언스택(피벗이라고도 함)하여 DataFrame을 만듭니다. |
| [`Series.explode`](https://pandas.pydata.org/docs/reference/api/pandas.Series.explode.html#pandas.Series.explode "(pandasref에서)")([ignore_index]) | 리스트와 유사한 객체의 각 요소를 행으로 변환합니다. |
| [`Series.searchsorted`](https://pandas.pydata.org/docs/reference/api/pandas.Series.searchsorted.html#pandas.Series.searchsorted "(pandasref에서)")(value[, side, sorter]) | 순서를 유지하려면 요소를 삽입해야 하는 인덱스를 찾습니다. |
| [`Series.repeat`](https://pandas.pydata.org/docs/reference/api/pandas.Series.repeat.html#pandas.Series.repeat "(pandasref에서)")(repeats[, axis]) | Series의 요소를 반복합니다. |
| [`Series.squeeze`](https://pandas.pydata.org/docs/reference/api/pandas.Series.squeeze.html#pandas.Series.squeeze "(pandasref에서)")([axis]) | 1차원 축 객체를 스칼라로 축소합니다. |

## 결합 / 비교 / 조인 / 병합

|  |  |
| --- | --- |
| [`Series.compare`](https://pandas.pydata.org/docs/reference/api/pandas.Series.compare.html#pandas.Series.compare "(pandasref에서)")(other[, align_axis, ...]) | 다른 Series와 비교하여 차이를 보여 줍니다. |
| [`Series.update`](https://pandas.pydata.org/docs/reference/api/pandas.Series.update.html#pandas.Series.update "(pandasref에서)")(other) | 전달된 Series의 값을 사용해 Series를 제자리에서 수정합니다. |

## 시계열 관련

|  |  |
| --- | --- |
| [`Series.asfreq`](https://pandas.pydata.org/docs/reference/api/pandas.Series.asfreq.html#pandas.Series.asfreq "(pandasref에서)")(freq[, method, how, ...]) | 시계열을 지정한 빈도로 변환합니다. |
| [`Series.asof`](https://pandas.pydata.org/docs/reference/api/pandas.Series.asof.html#pandas.Series.asof "(pandasref에서)")(where[, subset]) | where 이전에서 NaN이 없는 마지막 행을 반환합니다. |
| [`Series.shift`](https://pandas.pydata.org/docs/reference/api/pandas.Series.shift.html#pandas.Series.shift "(pandasref에서)")([periods, freq, axis, ...]) | 원하는 기간 수만큼 인덱스를 이동하며, 선택적으로 시간 freq를 지정할 수 있습니다. |
| [`Series.first_valid_index`](https://pandas.pydata.org/docs/reference/api/pandas.Series.first_valid_index.html#pandas.Series.first_valid_index "(pandasref에서)")() | 결측이 아닌 첫 번째 값의 인덱스를 반환하며, 그런 값이 없으면 None을 반환합니다. |
| [`Series.last_valid_index`](https://pandas.pydata.org/docs/reference/api/pandas.Series.last_valid_index.html#pandas.Series.last_valid_index "(pandasref에서)")() | 결측이 아닌 마지막 값의 인덱스를 반환하며, 그런 값이 없으면 None을 반환합니다. |
| [`Series.resample`](https://pandas.pydata.org/docs/reference/api/pandas.Series.resample.html#pandas.Series.resample "(pandasref에서)")(rule[, closed, label, ...]) | 시계열 데이터를 리샘플링합니다. |
| [`Series.tz_convert`](https://pandas.pydata.org/docs/reference/api/pandas.Series.tz_convert.html#pandas.Series.tz_convert "(pandasref에서)")(tz[, axis, level, copy]) | 시간대 정보가 있는(tz-aware) 축을 대상 시간대로 변환합니다. |
| [`Series.tz_localize`](https://pandas.pydata.org/docs/reference/api/pandas.Series.tz_localize.html#pandas.Series.tz_localize "(pandasref에서)")(tz[, axis, level, copy, ...]) | 시간대 정보가 없는(naive) Series 또는 DataFrame의 인덱스를 대상 시간대로 현지화합니다. |
| [`Series.at_time`](https://pandas.pydata.org/docs/reference/api/pandas.Series.at_time.html#pandas.Series.at_time "(pandasref에서)")(time[, asof, axis]) | 하루 중 특정 시각의 값을 선택합니다(예: 9:30AM). |
| [`Series.between_time`](https://pandas.pydata.org/docs/reference/api/pandas.Series.between_time.html#pandas.Series.between_time "(pandasref에서)")(start_time, end_time[, ...]) | 하루 중 특정 시각 사이의 값을 선택합니다(예: 9:00-9:30 AM). |

## 접근자

pandas는 여러 접근자(accessor) 아래에 dtype별 메서드를 제공합니다. 이들은 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)") 안의 별도 네임스페이스로, 특정 데이터 타입에만 적용됩니다.

|  |  |
| --- | --- |
| [`Series.str`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.html#pandas.Series.str "(pandasref에서)") |  |
| [`Series.cat`](https://pandas.pydata.org/docs/reference/api/pandas.Series.cat.html#pandas.Series.cat "(pandasref에서)") |  |
| [`Series.dt`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.html#pandas.Series.dt "(pandasref에서)") |  |
| [`Series.sparse`](https://pandas.pydata.org/docs/reference/api/pandas.Series.sparse.html#pandas.Series.sparse "(pandasref에서)") |  |
| [`DataFrame.sparse`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.sparse.html#pandas.DataFrame.sparse "(pandasref에서)") |  |
| [`Index.str`](https://pandas.pydata.org/docs/reference/api/pandas.Index.str.html#pandas.Index.str "(pandasref에서)") |  |

| 데이터 타입 | 접근자 |
| --- | --- |
| Datetime, Timedelta, Period | [dt](#api-series-dt) |
| 문자열 | [str](#api-series-str) |
| 범주형 | [cat](#api-series-cat) |
| 희소 | [sparse](#api-series-sparse) |
| PyArrow 리스트 | [list](#api-series-list) |
| PyArrow 구조체 | [struct](#api-series-struct) |

### datetime 유사 프로퍼티

`Series.dt`를 사용하면 Series의 값에 datetime 유사 객체로 접근하여 여러 프로퍼티를 얻을 수 있습니다. 이들은 `Series.dt.<property>`처럼 접근할 수 있습니다.

#### Datetime 프로퍼티

|  |  |
| --- | --- |
| [`Series.dt.date`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.date.html#pandas.Series.dt.date "(pandasref에서)") | python [`datetime.date`](../../python/library/datetime.md#datetime.date "(in Python v3.15)") 객체의 numpy 배열을 반환합니다. |
| [`Series.dt.time`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.time.html#pandas.Series.dt.time "(pandasref에서)") | [`datetime.time`](../../python/library/datetime.md#datetime.time "(in Python v3.15)") 객체의 numpy 배열을 반환합니다. |
| [`Series.dt.timetz`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.timetz.html#pandas.Series.dt.timetz "(pandasref에서)") | 시간대가 있는 [`datetime.time`](../../python/library/datetime.md#datetime.time "(in Python v3.15)") 객체의 numpy 배열을 반환합니다. |
| [`Series.dt.year`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.year.html#pandas.Series.dt.year "(pandasref에서)") | datetime의 연도입니다. |
| [`Series.dt.month`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.month.html#pandas.Series.dt.month "(pandasref에서)") | 월이며, 1월=1, 12월=12입니다. |
| [`Series.dt.day`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.day.html#pandas.Series.dt.day "(pandasref에서)") | datetime의 일입니다. |
| [`Series.dt.hour`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.hour.html#pandas.Series.dt.hour "(pandasref에서)") | datetime의 시입니다. |
| [`Series.dt.minute`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.minute.html#pandas.Series.dt.minute "(pandasref에서)") | datetime의 분입니다. |
| [`Series.dt.second`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.second.html#pandas.Series.dt.second "(pandasref에서)") | datetime의 초입니다. |
| [`Series.dt.microsecond`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.microsecond.html#pandas.Series.dt.microsecond "(pandasref에서)") | datetime의 마이크로초입니다. |
| [`Series.dt.nanosecond`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.nanosecond.html#pandas.Series.dt.nanosecond "(pandasref에서)") | datetime의 나노초입니다. |
| [`Series.dt.dayofweek`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.dayofweek.html#pandas.Series.dt.dayofweek "(pandasref에서)") | (사용 중단됨) 요일이며, 월요일=0, 일요일=6입니다. |
| [`Series.dt.day_of_week`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.day_of_week.html#pandas.Series.dt.day_of_week "(pandasref에서)") | 요일이며, 월요일=0, 일요일=6입니다. |
| [`Series.dt.weekday`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.weekday.html#pandas.Series.dt.weekday "(pandasref에서)") | (사용 중단됨) 요일이며, 월요일=0, 일요일=6입니다. |
| [`Series.dt.dayofyear`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.dayofyear.html#pandas.Series.dt.dayofyear "(pandasref에서)") | (사용 중단됨) 연중 몇 번째 날인지를 나타냅니다. |
| [`Series.dt.day_of_year`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.day_of_year.html#pandas.Series.dt.day_of_year "(pandasref에서)") | 연중 몇 번째 날인지를 나타냅니다. |
| [`Series.dt.days_in_month`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.days_in_month.html#pandas.Series.dt.days_in_month "(pandasref에서)") | 해당 월의 일수입니다. |
| [`Series.dt.quarter`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.quarter.html#pandas.Series.dt.quarter "(pandasref에서)") | 날짜의 분기입니다. |
| [`Series.dt.is_month_start`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.is_month_start.html#pandas.Series.dt.is_month_start "(pandasref에서)") | 날짜가 월의 첫째 날인지를 나타냅니다. |
| [`Series.dt.is_month_end`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.is_month_end.html#pandas.Series.dt.is_month_end "(pandasref에서)") | 날짜가 월의 마지막 날인지를 나타냅니다. |
| [`Series.dt.is_quarter_start`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.is_quarter_start.html#pandas.Series.dt.is_quarter_start "(pandasref에서)") | 날짜가 분기의 첫째 날인지를 나타냅니다. |
| [`Series.dt.is_quarter_end`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.is_quarter_end.html#pandas.Series.dt.is_quarter_end "(pandasref에서)") | 날짜가 분기의 마지막 날인지를 나타냅니다. |
| [`Series.dt.is_year_start`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.is_year_start.html#pandas.Series.dt.is_year_start "(pandasref에서)") | 날짜가 연도의 첫째 날인지를 나타냅니다. |
| [`Series.dt.is_year_end`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.is_year_end.html#pandas.Series.dt.is_year_end "(pandasref에서)") | 날짜가 연도의 마지막 날인지를 나타냅니다. |
| [`Series.dt.is_leap_year`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.is_leap_year.html#pandas.Series.dt.is_leap_year "(pandasref에서)") | 날짜가 윤년에 속하는지를 나타내는 불리언입니다. |
| [`Series.dt.daysinmonth`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.daysinmonth.html#pandas.Series.dt.daysinmonth "(pandasref에서)") | (사용 중단됨) 해당 월의 일수입니다. |
| [`Series.dt.days_in_month`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.days_in_month.html#pandas.Series.dt.days_in_month "(pandasref에서)") | 해당 월의 일수입니다. |
| [`Series.dt.tz`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.tz.html#pandas.Series.dt.tz "(pandasref에서)") | 시간대를 반환합니다. |
| [`Series.dt.freq`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.freq.html#pandas.Series.dt.freq "(pandasref에서)") | (사용 중단됨) infer_freq가 생성한 빈도를 나타내는 문자열을 반환합니다. |
| [`Series.dt.unit`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.unit.html#pandas.Series.dt.unit "(pandasref에서)") | datetime 데이터의 정밀도 단위입니다. |

#### Datetime 메서드

|  |  |
| --- | --- |
| [`Series.dt.isocalendar`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.isocalendar.html#pandas.Series.dt.isocalendar "(pandasref에서)")() | ISO 8601 표준에 따라 연도, 주, 일을 계산합니다. |
| [`Series.dt.to_period`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.to_period.html#pandas.Series.dt.to_period "(pandasref에서)")([freq]) | 특정 빈도의 PeriodArray/PeriodIndex로 형 변환합니다. |
| [`Series.dt.to_pydatetime`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.to_pydatetime.html#pandas.Series.dt.to_pydatetime "(pandasref에서)")() | 데이터를 [`datetime.datetime`](../../python/library/datetime.md#datetime.datetime "(in Python v3.15)") 객체의 Series로 반환합니다. |
| [`Series.dt.tz_localize`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.tz_localize.html#pandas.Series.dt.tz_localize "(pandasref에서)")(tz[, ambiguous, ...]) | 시간대 정보가 없는(tz-naive) Datetime Array/Index를 시간대 정보가 있는(tz-aware) Datetime Array/Index로 현지화합니다. |
| [`Series.dt.tz_convert`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.tz_convert.html#pandas.Series.dt.tz_convert "(pandasref에서)")(tz) | 시간대 정보가 있는(tz-aware) Datetime Array/Index를 한 시간대에서 다른 시간대로 변환합니다. |
| [`Series.dt.normalize`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.normalize.html#pandas.Series.dt.normalize "(pandasref에서)")() | 시각을 자정으로 변환합니다. |
| [`Series.dt.strftime`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.strftime.html#pandas.Series.dt.strftime "(pandasref에서)")(date_format) | 지정한 date_format을 사용해 Index로 변환합니다. |
| [`Series.dt.round`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.round.html#pandas.Series.dt.round "(pandasref에서)")(freq[, ambiguous, nonexistent]) | 지정한 freq로 데이터에 반올림 연산을 수행합니다. |
| [`Series.dt.floor`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.floor.html#pandas.Series.dt.floor "(pandasref에서)")(freq[, ambiguous, nonexistent]) | 지정한 freq로 데이터에 내림 연산을 수행합니다. |
| [`Series.dt.ceil`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.ceil.html#pandas.Series.dt.ceil "(pandasref에서)")(freq[, ambiguous, nonexistent]) | 지정한 freq로 데이터에 올림 연산을 수행합니다. |
| [`Series.dt.month_name`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.month_name.html#pandas.Series.dt.month_name "(pandasref에서)")([locale]) | 지정한 로캘로 월 이름을 반환합니다. |
| [`Series.dt.day_name`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.day_name.html#pandas.Series.dt.day_name "(pandasref에서)")([locale]) | 지정한 로캘로 요일 이름을 반환합니다. |
| [`Series.dt.as_unit`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.as_unit.html#pandas.Series.dt.as_unit "(pandasref에서)")(unit[, round_ok]) | 주어진 단위 해상도를 가진 dtype으로 변환합니다. |

#### Period 프로퍼티

|  |  |
| --- | --- |
| [`Series.dt.qyear`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.qyear.html#pandas.Series.dt.qyear "(pandasref에서)") | 시작 분기에 따라 Period가 속하는 회계 연도입니다. |
| [`Series.dt.start_time`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.start_time.html#pandas.Series.dt.start_time "(pandasref에서)") | 기간의 시작에 해당하는 Timestamp를 가져옵니다. |
| [`Series.dt.end_time`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.end_time.html#pandas.Series.dt.end_time "(pandasref에서)") | 기간의 끝에 해당하는 Timestamp를 가져옵니다. |

#### Timedelta 프로퍼티

|  |  |
| --- | --- |
| [`Series.dt.days`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.days.html#pandas.Series.dt.days "(pandasref에서)") | 각 요소의 일수입니다. |
| [`Series.dt.seconds`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.seconds.html#pandas.Series.dt.seconds "(pandasref에서)") | 각 요소의 초 수(0 이상 1일 미만)입니다. |
| [`Series.dt.microseconds`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.microseconds.html#pandas.Series.dt.microseconds "(pandasref에서)") | 각 요소의 마이크로초 수(0 이상 1초 미만)입니다. |
| [`Series.dt.nanoseconds`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.nanoseconds.html#pandas.Series.dt.nanoseconds "(pandasref에서)") | 각 요소의 나노초 수(0 이상 1마이크로초 미만)입니다. |
| [`Series.dt.components`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.components.html#pandas.Series.dt.components "(pandasref에서)") | Timedelta의 구성 요소를 담은 Dataframe을 반환합니다. |
| [`Series.dt.unit`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.unit.html#pandas.Series.dt.unit "(pandasref에서)") | datetime 데이터의 정밀도 단위입니다. |

#### Timedelta 메서드

|  |  |
| --- | --- |
| [`Series.dt.to_pytimedelta`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.to_pytimedelta.html#pandas.Series.dt.to_pytimedelta "(pandasref에서)")() | 네이티브 [`datetime.timedelta`](../../python/library/datetime.md#datetime.timedelta "(in Python v3.15)") 객체의 배열을 반환합니다. |
| [`Series.dt.total_seconds`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.total_seconds.html#pandas.Series.dt.total_seconds "(pandasref에서)")() | 각 요소의 전체 지속 시간을 초로 나타내어 반환합니다. |
| [`Series.dt.as_unit`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.as_unit.html#pandas.Series.dt.as_unit "(pandasref에서)")(unit[, round_ok]) | 주어진 단위 해상도를 가진 dtype으로 변환합니다. |

### 문자열 처리

`Series.str`을 사용하면 Series의 값에 문자열로 접근하여 여러 메서드를 적용할 수 있습니다. 이들은 `Series.str.<function/property>`처럼 접근할 수 있습니다.

|  |  |
| --- | --- |
| [`Series.str.capitalize`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.capitalize.html#pandas.Series.str.capitalize "(pandasref에서)")() | Series/Index의 문자열을 첫 글자만 대문자인 형태로 변환합니다. |
| [`Series.str.casefold`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.casefold.html#pandas.Series.str.casefold "(pandasref에서)")() | Series/Index의 문자열을 케이스폴딩합니다. |
| [`Series.str.cat`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.cat.html#pandas.Series.str.cat "(pandasref에서)")([others, sep, na_rep, join]) | 주어진 구분자로 Series/Index의 문자열을 이어 붙입니다. |
| [`Series.str.center`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.center.html#pandas.Series.str.center "(pandasref에서)")(width[, fillchar]) | Series/Index의 문자열 왼쪽과 오른쪽을 채웁니다. |
| [`Series.str.contains`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.contains.html#pandas.Series.str.contains "(pandasref에서)")(pat[, case, flags, na, ...]) | 패턴 또는 정규식이 Series 또는 Index의 문자열 안에 포함되어 있는지 검사합니다. |
| [`Series.str.count`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.count.html#pandas.Series.str.count "(pandasref에서)")(pat[, flags]) | Series/Index의 각 문자열에서 패턴이 나타나는 횟수를 셉니다. |
| [`Series.str.decode`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.decode.html#pandas.Series.str.decode "(pandasref에서)")(encoding[, errors, dtype]) | 지정한 인코딩을 사용해 Series/Index의 문자열을 디코딩합니다. |
| [`Series.str.encode`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.encode.html#pandas.Series.str.encode "(pandasref에서)")(encoding[, errors]) | 지정한 인코딩을 사용해 Series/Index의 문자열을 인코딩합니다. |
| [`Series.str.endswith`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.endswith.html#pandas.Series.str.endswith "(pandasref에서)")(pat[, na]) | 각 문자열 요소의 끝이 패턴과 일치하는지 검사합니다. |
| [`Series.str.extract`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.extract.html#pandas.Series.str.extract "(pandasref에서)")(pat[, flags, expand]) | 정규식 pat의 캡처 그룹을 DataFrame의 열로 추출합니다. |
| [`Series.str.extractall`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.extractall.html#pandas.Series.str.extractall "(pandasref에서)")(pat[, flags]) | 정규식 pat의 캡처 그룹을 DataFrame의 열로 추출합니다. |
| [`Series.str.find`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.find.html#pandas.Series.str.find "(pandasref에서)")(sub[, start, end]) | Series/Index의 각 문자열에서 가장 낮은 인덱스를 반환합니다. |
| [`Series.str.findall`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.findall.html#pandas.Series.str.findall "(pandasref에서)")(pat[, flags]) | Series/Index에서 패턴 또는 정규 표현식이 나타나는 곳을 모두 찾습니다. |
| [`Series.str.fullmatch`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.fullmatch.html#pandas.Series.str.fullmatch "(pandasref에서)")(pat[, case, flags, na]) | 각 문자열 전체가 정규 표현식과 일치하는지 판별합니다. |
| [`Series.str.get`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.get.html#pandas.Series.str.get "(pandasref에서)")(i) | 각 구성 요소에서 지정한 위치 또는 지정한 키의 요소를 추출합니다. |
| [`Series.str.index`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.index.html#pandas.Series.str.index "(pandasref에서)")(sub[, start, end]) | Series/Index의 각 문자열에서 가장 낮은 인덱스를 반환합니다. |
| [`Series.str.isascii`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.isascii.html#pandas.Series.str.isascii "(pandasref에서)")() | 각 문자열의 모든 문자가 ascii인지 확인합니다. |
| [`Series.str.join`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.join.html#pandas.Series.str.join "(pandasref에서)")(sep) | Series/Index에 요소로 들어 있는 리스트를 전달된 구분자로 이어 붙입니다. |
| [`Series.str.len`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.len.html#pandas.Series.str.len "(pandasref에서)")() | Series/Index에 있는 각 요소의 길이를 계산합니다. |
| [`Series.str.ljust`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.ljust.html#pandas.Series.str.ljust "(pandasref에서)")(width[, fillchar]) | Series/Index의 문자열 오른쪽을 채웁니다. |
| [`Series.str.lower`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.lower.html#pandas.Series.str.lower "(pandasref에서)")() | Series/Index의 문자열을 소문자로 변환합니다. |
| [`Series.str.lstrip`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.lstrip.html#pandas.Series.str.lstrip "(pandasref에서)")([to_strip]) | 앞쪽 문자를 제거합니다. |
| [`Series.str.match`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.match.html#pandas.Series.str.match "(pandasref에서)")(pat[, case, flags, na]) | 각 문자열이 정규 표현식과 일치하는 부분으로 시작하는지 판별합니다. |
| [`Series.str.normalize`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.normalize.html#pandas.Series.str.normalize "(pandasref에서)")(form) | Series/Index의 문자열에 대한 유니코드 정규형을 반환합니다. |
| [`Series.str.pad`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.pad.html#pandas.Series.str.pad "(pandasref에서)")(width[, side, fillchar]) | Series/Index의 문자열을 width까지 채웁니다. |
| [`Series.str.partition`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.partition.html#pandas.Series.str.partition "(pandasref에서)")([sep, expand]) | sep이 처음 나타나는 곳에서 문자열을 분할합니다. |
| [`Series.str.removeprefix`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.removeprefix.html#pandas.Series.str.removeprefix "(pandasref에서)")(prefix) | object Series에서 접두사를 제거합니다. |
| [`Series.str.removesuffix`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.removesuffix.html#pandas.Series.str.removesuffix "(pandasref에서)")(suffix) | object Series에서 접미사를 제거합니다. |
| [`Series.str.repeat`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.repeat.html#pandas.Series.str.repeat "(pandasref에서)")(repeats) | Series 또는 Index의 각 문자열을 반복합니다. |
| [`Series.str.replace`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.replace.html#pandas.Series.str.replace "(pandasref에서)")(pat[, repl, n, case, ...]) | Series/Index에서 패턴/정규식이 나타나는 곳을 각각 바꿉니다. |
| [`Series.str.rfind`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.rfind.html#pandas.Series.str.rfind "(pandasref에서)")(sub[, start, end]) | Series/Index의 각 문자열에서 가장 높은 인덱스를 반환합니다. |
| [`Series.str.rindex`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.rindex.html#pandas.Series.str.rindex "(pandasref에서)")(sub[, start, end]) | Series/Index의 각 문자열에서 가장 높은 인덱스를 반환합니다. |
| [`Series.str.rjust`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.rjust.html#pandas.Series.str.rjust "(pandasref에서)")(width[, fillchar]) | Series/Index의 문자열 왼쪽을 채웁니다. |
| [`Series.str.rpartition`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.rpartition.html#pandas.Series.str.rpartition "(pandasref에서)")([sep, expand]) | sep이 마지막으로 나타나는 곳에서 문자열을 분할합니다. |
| [`Series.str.rstrip`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.rstrip.html#pandas.Series.str.rstrip "(pandasref에서)")([to_strip]) | 뒤쪽 문자를 제거합니다. |
| [`Series.str.slice`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.slice.html#pandas.Series.str.slice "(pandasref에서)")([start, stop, step]) | Series 또는 Index의 각 요소에서 부분 문자열을 슬라이싱합니다. |
| [`Series.str.slice_replace`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.slice_replace.html#pandas.Series.str.slice_replace "(pandasref에서)")([start, stop, repl]) | 문자열의 위치 기반 슬라이스를 다른 값으로 바꿉니다. |
| [`Series.str.split`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.split.html#pandas.Series.str.split "(pandasref에서)")([pat, n, expand, regex]) | 주어진 구분자를 기준으로 문자열을 분할합니다. |
| [`Series.str.rsplit`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.rsplit.html#pandas.Series.str.rsplit "(pandasref에서)")([pat, n, expand]) | 주어진 구분자를 기준으로 문자열을 분할합니다. |
| [`Series.str.startswith`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.startswith.html#pandas.Series.str.startswith "(pandasref에서)")(pat[, na]) | 각 문자열 요소의 시작이 패턴과 일치하는지 검사합니다. |
| [`Series.str.strip`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.strip.html#pandas.Series.str.strip "(pandasref에서)")([to_strip]) | 앞쪽과 뒤쪽의 문자를 제거합니다. |
| [`Series.str.swapcase`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.swapcase.html#pandas.Series.str.swapcase "(pandasref에서)")() | Series/Index의 문자열에서 대문자와 소문자를 서로 바꿉니다. |
| [`Series.str.title`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.title.html#pandas.Series.str.title "(pandasref에서)")() | Series/Index의 문자열을 타이틀케이스로 변환합니다. |
| [`Series.str.translate`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.translate.html#pandas.Series.str.translate "(pandasref에서)")(table) | 주어진 매핑 테이블을 통해 문자열의 모든 문자를 매핑합니다. |
| [`Series.str.upper`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.upper.html#pandas.Series.str.upper "(pandasref에서)")() | Series/Index의 문자열을 대문자로 변환합니다. |
| [`Series.str.wrap`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.wrap.html#pandas.Series.str.wrap "(pandasref에서)")(width[, expand_tabs, ...]) | 지정한 줄 너비에서 Series/Index의 문자열을 줄 바꿈합니다. |
| [`Series.str.zfill`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.zfill.html#pandas.Series.str.zfill "(pandasref에서)")(width) | 앞에 '0' 문자를 붙여 Series/Index의 문자열을 채웁니다. |
| [`Series.str.isalnum`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.isalnum.html#pandas.Series.str.isalnum "(pandasref에서)")() | 각 문자열의 모든 문자가 영숫자인지 확인합니다. |
| [`Series.str.isalpha`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.isalpha.html#pandas.Series.str.isalpha "(pandasref에서)")() | 각 문자열의 모든 문자가 알파벳인지 확인합니다. |
| [`Series.str.isdigit`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.isdigit.html#pandas.Series.str.isdigit "(pandasref에서)")() | 각 문자열의 모든 문자가 숫자(digit)인지 확인합니다. |
| [`Series.str.isspace`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.isspace.html#pandas.Series.str.isspace "(pandasref에서)")() | 각 문자열의 모든 문자가 공백인지 확인합니다. |
| [`Series.str.islower`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.islower.html#pandas.Series.str.islower "(pandasref에서)")() | 각 문자열의 모든 문자가 소문자인지 확인합니다. |
| [`Series.str.isupper`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.isupper.html#pandas.Series.str.isupper "(pandasref에서)")() | 각 문자열의 모든 문자가 대문자인지 확인합니다. |
| [`Series.str.istitle`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.istitle.html#pandas.Series.str.istitle "(pandasref에서)")() | 각 문자열의 모든 문자가 타이틀케이스인지 확인합니다. |
| [`Series.str.isnumeric`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.isnumeric.html#pandas.Series.str.isnumeric "(pandasref에서)")() | 각 문자열의 모든 문자가 수치 문자(numeric)인지 확인합니다. |
| [`Series.str.isdecimal`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.isdecimal.html#pandas.Series.str.isdecimal "(pandasref에서)")() | 각 문자열의 모든 문자가 십진 문자(decimal)인지 확인합니다. |
| [`Series.str.get_dummies`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.get_dummies.html#pandas.Series.str.get_dummies "(pandasref에서)")([sep, dtype]) | Series에 대한 더미/지시 변수의 DataFrame을 반환합니다. |

### 범주형 접근자

범주형 dtype 전용 메서드와 어트리뷰트는 `Series.cat` 접근자 아래에서 사용할 수 있습니다.

|  |  |
| --- | --- |
| [`Series.cat.categories`](https://pandas.pydata.org/docs/reference/api/pandas.Series.cat.categories.html#pandas.Series.cat.categories "(pandasref에서)") | 이 범주형의 범주입니다. |
| [`Series.cat.ordered`](https://pandas.pydata.org/docs/reference/api/pandas.Series.cat.ordered.html#pandas.Series.cat.ordered "(pandasref에서)") | 범주에 순서 관계가 있는지를 나타냅니다. |
| [`Series.cat.codes`](https://pandas.pydata.org/docs/reference/api/pandas.Series.cat.codes.html#pandas.Series.cat.codes "(pandasref에서)") | 코드의 Series와 인덱스를 반환합니다. |

|  |  |
| --- | --- |
| [`Series.cat.rename_categories`](https://pandas.pydata.org/docs/reference/api/pandas.Series.cat.rename_categories.html#pandas.Series.cat.rename_categories "(pandasref에서)")(new_categories) | 범주의 이름을 바꿉니다. |
| [`Series.cat.reorder_categories`](https://pandas.pydata.org/docs/reference/api/pandas.Series.cat.reorder_categories.html#pandas.Series.cat.reorder_categories "(pandasref에서)")(new_categories) | new_categories에 지정된 대로 범주의 순서를 바꿉니다. |
| [`Series.cat.add_categories`](https://pandas.pydata.org/docs/reference/api/pandas.Series.cat.add_categories.html#pandas.Series.cat.add_categories "(pandasref에서)")(new_categories) | 새 범주를 추가합니다. |
| [`Series.cat.remove_categories`](https://pandas.pydata.org/docs/reference/api/pandas.Series.cat.remove_categories.html#pandas.Series.cat.remove_categories "(pandasref에서)")(removals) | 지정한 범주를 제거합니다. |
| [`Series.cat.remove_unused_categories`](https://pandas.pydata.org/docs/reference/api/pandas.Series.cat.remove_unused_categories.html#pandas.Series.cat.remove_unused_categories "(pandasref에서)")() | 사용되지 않는 범주를 제거합니다. |
| [`Series.cat.set_categories`](https://pandas.pydata.org/docs/reference/api/pandas.Series.cat.set_categories.html#pandas.Series.cat.set_categories "(pandasref에서)")(new_categories[, ...]) | 범주를 지정한 새 범주로 설정합니다. |
| [`Series.cat.as_ordered`](https://pandas.pydata.org/docs/reference/api/pandas.Series.cat.as_ordered.html#pandas.Series.cat.as_ordered "(pandasref에서)")() | Categorical을 순서가 있는 것으로 설정합니다. |
| [`Series.cat.as_unordered`](https://pandas.pydata.org/docs/reference/api/pandas.Series.cat.as_unordered.html#pandas.Series.cat.as_unordered "(pandasref에서)")() | Categorical을 순서가 없는 것으로 설정합니다. |

### 희소 접근자

희소 dtype 전용 메서드와 어트리뷰트는 `Series.sparse` 접근자 아래에서 제공됩니다.

|  |  |
| --- | --- |
| [`Series.sparse.npoints`](https://pandas.pydata.org/docs/reference/api/pandas.Series.sparse.npoints.html#pandas.Series.sparse.npoints "(pandasref에서)") | `fill_value`가 아닌 지점의 수입니다. |
| [`Series.sparse.density`](https://pandas.pydata.org/docs/reference/api/pandas.Series.sparse.density.html#pandas.Series.sparse.density "(pandasref에서)") | `fill_value`가 아닌 지점의 비율이며, 소수로 나타냅니다. |
| [`Series.sparse.fill_value`](https://pandas.pydata.org/docs/reference/api/pandas.Series.sparse.fill_value.html#pandas.Series.sparse.fill_value "(pandasref에서)") | data에서 fill_value인 요소는 저장되지 않습니다. |
| [`Series.sparse.sp_values`](https://pandas.pydata.org/docs/reference/api/pandas.Series.sparse.sp_values.html#pandas.Series.sparse.sp_values "(pandasref에서)") | `fill_value`가 아닌 값을 담은 ndarray입니다. |

|  |  |
| --- | --- |
| [`Series.sparse.from_coo`](https://pandas.pydata.org/docs/reference/api/pandas.Series.sparse.from_coo.html#pandas.Series.sparse.from_coo "(pandasref에서)")(A[, dense_index]) | scipy.sparse.coo_matrix로부터 희소 값을 가진 Series를 만듭니다. |
| [`Series.sparse.to_coo`](https://pandas.pydata.org/docs/reference/api/pandas.Series.sparse.to_coo.html#pandas.Series.sparse.to_coo "(pandasref에서)")([row_levels, ...]) | MultiIndex가 있는 Series로부터 scipy.sparse.coo_matrix를 만듭니다. |

### 리스트 접근자

Arrow 리스트 dtype 전용 메서드와 어트리뷰트는 `Series.list` 접근자 아래에서 제공됩니다.

|  |  |
| --- | --- |
| [`Series.list.flatten`](https://pandas.pydata.org/docs/reference/api/pandas.Series.list.flatten.html#pandas.Series.list.flatten "(pandasref에서)")() | 리스트 값을 평탄화합니다. |
| [`Series.list.len`](https://pandas.pydata.org/docs/reference/api/pandas.Series.list.len.html#pandas.Series.list.len "(pandasref에서)")() | Series에 있는 각 리스트의 길이를 반환합니다. |
| [`Series.list.__getitem__`](https://pandas.pydata.org/docs/reference/api/pandas.Series.list.__getitem__.html#pandas.Series.list.__getitem__ "(pandasref에서)")(key) | Series의 리스트를 인덱싱하거나 슬라이싱합니다. |

### 구조체 접근자

Arrow 구조체 dtype 전용 메서드와 어트리뷰트는 `Series.struct` 접근자 아래에서 제공됩니다.

|  |  |
| --- | --- |
| [`Series.struct.dtypes`](https://pandas.pydata.org/docs/reference/api/pandas.Series.struct.dtypes.html#pandas.Series.struct.dtypes "(pandasref에서)") | 구조체의 각 자식 필드의 dtype 객체를 반환합니다. |

|  |  |
| --- | --- |
| [`Series.struct.field`](https://pandas.pydata.org/docs/reference/api/pandas.Series.struct.field.html#pandas.Series.struct.field "(pandasref에서)")(name_or_index) | 구조체의 자식 필드 하나를 Series로 추출합니다. |
| [`Series.struct.explode`](https://pandas.pydata.org/docs/reference/api/pandas.Series.struct.explode.html#pandas.Series.struct.explode "(pandasref에서)")() | 구조체의 모든 자식 필드를 DataFrame으로 추출합니다. |

### 플래그

플래그는 pandas 객체의 어트리뷰트를 가리킵니다. 데이터셋의 프로퍼티(기록된 날짜, 접근한 URL 등)는 [`Series.attrs`](https://pandas.pydata.org/docs/reference/api/pandas.Series.attrs.html#pandas.Series.attrs "(pandasref에서)")에 저장해야 합니다.

|  |  |
| --- | --- |
| [`Flags`](https://pandas.pydata.org/docs/reference/api/pandas.Flags.html#pandas.Flags "(pandasref에서)")(obj, *, allows_duplicate_labels) | pandas 객체에 적용되는 플래그입니다. |

### 메타데이터

[`Series.attrs`](https://pandas.pydata.org/docs/reference/api/pandas.Series.attrs.html#pandas.Series.attrs "(pandasref에서)")는 이 Series의 전역 메타데이터를 저장하기 위한 딕셔너리입니다.

경고

`Series.attrs`는 실험적 기능으로 간주되며 예고 없이 변경될 수 있습니다.

|  |  |
| --- | --- |
| [`Series.attrs`](https://pandas.pydata.org/docs/reference/api/pandas.Series.attrs.html#pandas.Series.attrs "(pandasref에서)") | 이 데이터셋의 전역 어트리뷰트 딕셔너리입니다. |

## 플롯

`Series.plot`은 콜러블 메서드이면서, `Series.plot.<kind>` 형태의 개별 플로팅 메서드를 위한 네임스페이스 어트리뷰트이기도 합니다.

|  |  |
| --- | --- |
| [`Series.plot`](https://pandas.pydata.org/docs/reference/api/pandas.Series.plot.html#pandas.Series.plot "(pandasref에서)")([kind, ax, figsize, ....]) | Series 플로팅 접근자이자 메서드입니다. |

|  |  |
| --- | --- |
| [`Series.plot.area`](https://pandas.pydata.org/docs/reference/api/pandas.Series.plot.area.html#pandas.Series.plot.area "(pandasref에서)")([x, y, stacked]) | 누적 영역 그래프를 그립니다. |
| [`Series.plot.bar`](https://pandas.pydata.org/docs/reference/api/pandas.Series.plot.bar.html#pandas.Series.plot.bar "(pandasref에서)")([x, y, color]) | 수직 막대그래프를 그립니다. |
| [`Series.plot.barh`](https://pandas.pydata.org/docs/reference/api/pandas.Series.plot.barh.html#pandas.Series.plot.barh "(pandasref에서)")([x, y, color]) | 수평 막대그래프를 그립니다. |
| [`Series.plot.box`](https://pandas.pydata.org/docs/reference/api/pandas.Series.plot.box.html#pandas.Series.plot.box "(pandasref에서)")([by]) | DataFrame 열의 상자 그림을 그립니다. |
| [`Series.plot.density`](https://pandas.pydata.org/docs/reference/api/pandas.Series.plot.density.html#pandas.Series.plot.density "(pandasref에서)")([bw_method, ind, weights]) | 가우시안 커널을 사용해 커널 밀도 추정 그래프를 그립니다. |
| [`Series.plot.hist`](https://pandas.pydata.org/docs/reference/api/pandas.Series.plot.hist.html#pandas.Series.plot.hist "(pandasref에서)")([by, bins]) | DataFrame의 열에 대한 하나의 히스토그램을 그립니다. |
| [`Series.plot.kde`](https://pandas.pydata.org/docs/reference/api/pandas.Series.plot.kde.html#pandas.Series.plot.kde "(pandasref에서)")([bw_method, ind, weights]) | 가우시안 커널을 사용해 커널 밀도 추정 그래프를 그립니다. |
| [`Series.plot.line`](https://pandas.pydata.org/docs/reference/api/pandas.Series.plot.line.html#pandas.Series.plot.line "(pandasref에서)")([x, y, color]) | Series 또는 DataFrame의 선 그래프를 그립니다. |
| [`Series.plot.pie`](https://pandas.pydata.org/docs/reference/api/pandas.Series.plot.pie.html#pandas.Series.plot.pie "(pandasref에서)")([y]) | 원그래프를 그립니다. |

|  |  |
| --- | --- |
| [`Series.hist`](https://pandas.pydata.org/docs/reference/api/pandas.Series.hist.html#pandas.Series.hist "(pandasref에서)")([by, ax, grid, xlabelsize, ...]) | matplotlib을 사용해 입력 Series의 히스토그램을 그립니다. |

## 직렬화 / IO / 변환

|  |  |
| --- | --- |
| [`Series.from_arrow`](https://pandas.pydata.org/docs/reference/api/pandas.Series.from_arrow.html#pandas.Series.from_arrow "(pandasref에서)")(data) | 배열과 유사한 Arrow 객체로부터 Series를 생성합니다. |
| [`Series.to_pickle`](https://pandas.pydata.org/docs/reference/api/pandas.Series.to_pickle.html#pandas.Series.to_pickle "(pandasref에서)")(path, *[, compression, ...]) | 객체를 피클링(직렬화)하여 파일에 저장합니다. |
| [`Series.to_csv`](https://pandas.pydata.org/docs/reference/api/pandas.Series.to_csv.html#pandas.Series.to_csv "(pandasref에서)")([path_or_buf, sep, na_rep, ...]) | 객체를 쉼표로 구분된 값(csv) 파일에 씁니다. |
| [`Series.to_dict`](https://pandas.pydata.org/docs/reference/api/pandas.Series.to_dict.html#pandas.Series.to_dict "(pandasref에서)")(*[, into]) | Series를 {레이블 -> 값} 딕셔너리 또는 딕셔너리와 유사한 객체로 변환합니다. |
| [`Series.to_excel`](https://pandas.pydata.org/docs/reference/api/pandas.Series.to_excel.html#pandas.Series.to_excel "(pandasref에서)")(excel_writer, *[, ...]) | 객체를 Excel 시트에 씁니다. |
| [`Series.to_frame`](https://pandas.pydata.org/docs/reference/api/pandas.Series.to_frame.html#pandas.Series.to_frame "(pandasref에서)")([name]) | Series를 DataFrame으로 변환합니다. |
| [`Series.to_xarray`](https://pandas.pydata.org/docs/reference/api/pandas.Series.to_xarray.html#pandas.Series.to_xarray "(pandasref에서)")() | pandas 객체로부터 xarray 객체를 반환합니다. |
| [`Series.to_hdf`](https://pandas.pydata.org/docs/reference/api/pandas.Series.to_hdf.html#pandas.Series.to_hdf "(pandasref에서)")(path_or_buf, *, key[, mode, ...]) | HDFStore를 사용해 담고 있는 데이터를 HDF5 파일에 씁니다. |
| [`Series.to_sql`](https://pandas.pydata.org/docs/reference/api/pandas.Series.to_sql.html#pandas.Series.to_sql "(pandasref에서)")(name, con, *[, schema, ...]) | DataFrame에 저장된 레코드를 SQL 데이터베이스에 씁니다. |
| [`Series.to_json`](https://pandas.pydata.org/docs/reference/api/pandas.Series.to_json.html#pandas.Series.to_json "(pandasref에서)")([path_or_buf, orient, ...]) | 객체를 JSON 문자열로 변환합니다. |
| [`Series.to_string`](https://pandas.pydata.org/docs/reference/api/pandas.Series.to_string.html#pandas.Series.to_string "(pandasref에서)")([buf, na_rep, ...]) | Series의 문자열 표현을 렌더링합니다. |
| [`Series.to_clipboard`](https://pandas.pydata.org/docs/reference/api/pandas.Series.to_clipboard.html#pandas.Series.to_clipboard "(pandasref에서)")(*[, excel, sep]) | 객체를 시스템 클립보드에 복사합니다. |
| [`Series.to_latex`](https://pandas.pydata.org/docs/reference/api/pandas.Series.to_latex.html#pandas.Series.to_latex "(pandasref에서)")([buf, columns, header, ...]) | 객체를 LaTeX tabular, longtable 또는 중첩 테이블로 렌더링합니다. |
| [`Series.to_markdown`](https://pandas.pydata.org/docs/reference/api/pandas.Series.to_markdown.html#pandas.Series.to_markdown "(pandasref에서)")([buf, mode, index, ...]) | Series를 Markdown에 적합한 형식으로 출력합니다. |
