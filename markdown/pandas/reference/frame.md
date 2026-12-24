<!-- 원문: https://pandas.pydata.org/docs/reference/frame.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# DataFrame

참고

DataFrame 사용에 대한 소개는 [핵심 기본 기능](../user_guide/basics.md#basics)를 참고하세요.

## 생성자

|  |  |
| --- | --- |
| [`DataFrame`](api/pandas.DataFrame.md#pandas.DataFrame "pandas.DataFrame")([data, index, columns, dtype, copy]) | 크기를 변경할 수 있고 서로 다른 타입을 담을 수 있는 2차원 표 형식 데이터입니다. |

## 어트리뷰트와 내부 데이터

**축**

|  |  |
| --- | --- |
| [`DataFrame.index`](api/pandas.DataFrame.index.md#pandas.DataFrame.index "pandas.DataFrame.index") | DataFrame의 인덱스(행 레이블)입니다. |
| [`DataFrame.columns`](api/pandas.DataFrame.columns.md#pandas.DataFrame.columns "pandas.DataFrame.columns") | DataFrame의 열 레이블입니다. |

|  |  |
| --- | --- |
| [`DataFrame.dtypes`](api/pandas.DataFrame.dtypes.md#pandas.DataFrame.dtypes "pandas.DataFrame.dtypes") | DataFrame의 dtype들을 반환합니다. |
| [`DataFrame.info`](api/pandas.DataFrame.info.md#pandas.DataFrame.info "pandas.DataFrame.info")([verbose, buf, max_cols, ...]) | DataFrame의 간결한 요약을 출력합니다. |
| [`DataFrame.select_dtypes`](api/pandas.DataFrame.select_dtypes.md#pandas.DataFrame.select_dtypes "pandas.DataFrame.select_dtypes")([include, exclude]) | 열 dtype을 기준으로 DataFrame 열의 부분집합을 반환합니다. |
| [`DataFrame.values`](api/pandas.DataFrame.values.md#pandas.DataFrame.values "pandas.DataFrame.values") | DataFrame의 Numpy 표현을 반환합니다. |
| [`DataFrame.axes`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.axes.html#pandas.DataFrame.axes "(pandasref에서)") | DataFrame의 축을 나타내는 리스트를 반환합니다. |
| [`DataFrame.ndim`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.ndim.html#pandas.DataFrame.ndim "(pandasref에서)") | 축의 수 / 배열 차원의 수를 나타내는 int를 반환합니다. |
| [`DataFrame.size`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.size.html#pandas.DataFrame.size "(pandasref에서)") | 이 객체의 요소 수를 나타내는 int를 반환합니다. |
| [`DataFrame.shape`](api/pandas.DataFrame.shape.md#pandas.DataFrame.shape "pandas.DataFrame.shape") | DataFrame의 차원을 나타내는 튜플을 반환합니다. |
| [`DataFrame.memory_usage`](api/pandas.DataFrame.memory_usage.md#pandas.DataFrame.memory_usage "pandas.DataFrame.memory_usage")([index, deep]) | 각 열의 메모리 사용량을 바이트 단위로 반환합니다. |
| [`DataFrame.empty`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.empty.html#pandas.DataFrame.empty "(pandasref에서)") | Series/DataFrame이 비어 있는지 나타냅니다. |
| [`DataFrame.set_flags`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.set_flags.html#pandas.DataFrame.set_flags "(pandasref에서)")(*[, copy, ...]) | 플래그가 갱신된 새 객체를 반환합니다. |

## 변환

|  |  |
| --- | --- |
| [`DataFrame.astype`](api/pandas.DataFrame.astype.md#pandas.DataFrame.astype "pandas.DataFrame.astype")(dtype[, copy, errors]) | pandas 객체를 지정한 dtype `dtype`으로 형 변환합니다. |
| [`DataFrame.convert_dtypes`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.convert_dtypes.html#pandas.DataFrame.convert_dtypes "(pandasref에서)")([infer_objects, ...]) | 열을 numpy dtype에서 `pd.NA`를 지원하는 최적의 dtype으로 변환합니다. |
| [`DataFrame.infer_objects`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.infer_objects.html#pandas.DataFrame.infer_objects "(pandasref에서)")([copy]) | object 열에 대해 더 나은 dtype의 추론을 시도합니다. |
| [`DataFrame.copy`](api/pandas.DataFrame.copy.md#pandas.DataFrame.copy "pandas.DataFrame.copy")([deep]) | 이 객체의 인덱스와 데이터의 사본을 만듭니다. |
| [`DataFrame.to_numpy`](api/pandas.DataFrame.to_numpy.md#pandas.DataFrame.to_numpy "pandas.DataFrame.to_numpy")([dtype, copy, na_value]) | DataFrame을 NumPy 배열로 변환합니다. |

## 인덱싱, 반복

|  |  |
| --- | --- |
| [`DataFrame.head`](api/pandas.DataFrame.head.md#pandas.DataFrame.head "pandas.DataFrame.head")([n]) | 처음 n개의 행을 반환합니다. |
| [`DataFrame.at`](api/pandas.DataFrame.at.md#pandas.DataFrame.at "pandas.DataFrame.at") | 행/열 레이블 쌍에 해당하는 단일 값에 접근합니다. |
| [`DataFrame.iat`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.iat.html#pandas.DataFrame.iat "(pandasref에서)") | 정수 위치로 행/열 쌍에 해당하는 단일 값에 접근합니다. |
| [`DataFrame.loc`](api/pandas.DataFrame.loc.md#pandas.DataFrame.loc "pandas.DataFrame.loc") | 레이블 또는 불리언 배열로 행과 열의 그룹에 접근합니다. |
| [`DataFrame.iloc`](api/pandas.DataFrame.iloc.md#pandas.DataFrame.iloc "pandas.DataFrame.iloc") | 위치로 선택하기 위한, 순수하게 정수 위치에 기반한 인덱싱입니다. |
| [`DataFrame.insert`](api/pandas.DataFrame.insert.md#pandas.DataFrame.insert "pandas.DataFrame.insert")(loc, column, value[, ...]) | DataFrame의 지정한 위치에 열을 삽입합니다. |
| [`DataFrame.__iter__`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.__iter__.html#pandas.DataFrame.__iter__ "(pandasref에서)")() | 정보 축을 순회합니다. |
| [`DataFrame.items`](api/pandas.DataFrame.items.md#pandas.DataFrame.items "pandas.DataFrame.items")() | (열 이름, Series) 쌍을 순회합니다. |
| [`DataFrame.keys`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.keys.html#pandas.DataFrame.keys "(pandasref에서)")() | '정보 축'을 가져옵니다(자세한 내용은 Indexing 참고). |
| [`DataFrame.iterrows`](api/pandas.DataFrame.iterrows.md#pandas.DataFrame.iterrows "pandas.DataFrame.iterrows")() | DataFrame 행을 (인덱스, Series) 쌍으로 순회합니다. |
| [`DataFrame.itertuples`](api/pandas.DataFrame.itertuples.md#pandas.DataFrame.itertuples "pandas.DataFrame.itertuples")([index, name]) | DataFrame 행을 네임드 튜플로 순회합니다. |
| [`DataFrame.pop`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.pop.html#pandas.DataFrame.pop "(pandasref에서)")(item) | 항목을 반환하고 DataFrame에서 제거합니다. |
| [`DataFrame.tail`](api/pandas.DataFrame.tail.md#pandas.DataFrame.tail "pandas.DataFrame.tail")([n]) | 마지막 n개의 행을 반환합니다. |
| [`DataFrame.xs`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.xs.html#pandas.DataFrame.xs "(pandasref에서)")(key[, axis, level, drop_level]) | Series/DataFrame의 횡단면을 반환합니다. |
| [`DataFrame.get`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.get.html#pandas.DataFrame.get "(pandasref에서)")(key[, default]) | 주어진 키에 해당하는 항목을 객체에서 가져옵니다(예: DataFrame 열). |
| [`DataFrame.isin`](api/pandas.DataFrame.isin.md#pandas.DataFrame.isin "pandas.DataFrame.isin")(values) | DataFrame의 각 요소가 값들에 포함되는지 여부입니다. |
| [`DataFrame.where`](api/pandas.DataFrame.where.md#pandas.DataFrame.where "pandas.DataFrame.where")(cond[, other, inplace, ...]) | 조건이 False인 곳의 값을 바꿉니다. |
| [`DataFrame.mask`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.mask.html#pandas.DataFrame.mask "(pandasref에서)")(cond[, other, inplace, axis, ...]) | 조건이 True인 곳의 값을 바꿉니다. |
| [`DataFrame.query`](api/pandas.DataFrame.query.md#pandas.DataFrame.query "pandas.DataFrame.query")(expr, *[, parser, engine, ...]) | 불리언 표현식으로 DataFrame의 열을 쿼리합니다. |
| [`DataFrame.isetitem`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.isetitem.html#pandas.DataFrame.isetitem "(pandasref에서)")(loc, value) | 위치 loc의 열에 주어진 값을 설정합니다. |

`.at`, `.iat`, `.loc`, `.iloc`에 대한 자세한 내용은 [인덱싱 문서](../user_guide/indexing.md#indexing)를 참고하세요.

## 이항 연산자 함수

|  |  |
| --- | --- |
| [`DataFrame.__add__`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.__add__.html#pandas.DataFrame.__add__ "(pandasref에서)")(other) | DataFrame과 other의 덧셈을 열 단위로 구합니다. |
| [`DataFrame.add`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.add.html#pandas.DataFrame.add "(pandasref에서)")(other[, axis, level, fill_value]) | 데이터프레임과 other의 덧셈을 요소별로 구합니다(이항 연산자 add). |
| [`DataFrame.sub`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.sub.html#pandas.DataFrame.sub "(pandasref에서)")(other[, axis, level, fill_value]) | 데이터프레임과 other의 뺄셈을 요소별로 구합니다(이항 연산자 sub). |
| [`DataFrame.mul`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.mul.html#pandas.DataFrame.mul "(pandasref에서)")(other[, axis, level, fill_value]) | 데이터프레임과 other의 곱셈을 요소별로 구합니다(이항 연산자 mul). |
| [`DataFrame.div`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.div.html#pandas.DataFrame.div "(pandasref에서)")(other[, axis, level, fill_value]) | 데이터프레임과 other의 부동소수점 나눗셈을 요소별로 구합니다(이항 연산자 truediv). |
| [`DataFrame.truediv`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.truediv.html#pandas.DataFrame.truediv "(pandasref에서)")(other[, axis, level, ...]) | 데이터프레임과 other의 부동소수점 나눗셈을 요소별로 구합니다(이항 연산자 truediv). |
| [`DataFrame.floordiv`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.floordiv.html#pandas.DataFrame.floordiv "(pandasref에서)")(other[, axis, level, ...]) | 데이터프레임과 other의 정수 나눗셈을 요소별로 구합니다(이항 연산자 floordiv). |
| [`DataFrame.mod`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.mod.html#pandas.DataFrame.mod "(pandasref에서)")(other[, axis, level, fill_value]) | 데이터프레임과 other의 나머지를 요소별로 구합니다(이항 연산자 mod). |
| [`DataFrame.pow`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.pow.html#pandas.DataFrame.pow "(pandasref에서)")(other[, axis, level, fill_value]) | 데이터프레임과 other의 거듭제곱을 요소별로 구합니다(이항 연산자 pow). |
| [`DataFrame.dot`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.dot.html#pandas.DataFrame.dot "(pandasref에서)")(other) | DataFrame과 other의 행렬 곱을 계산합니다. |
| [`DataFrame.radd`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.radd.html#pandas.DataFrame.radd "(pandasref에서)")(other[, axis, level, fill_value]) | 데이터프레임과 other의 덧셈을 요소별로 구합니다(이항 연산자 radd). |
| [`DataFrame.rsub`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.rsub.html#pandas.DataFrame.rsub "(pandasref에서)")(other[, axis, level, fill_value]) | 데이터프레임과 other의 뺄셈을 요소별로 구합니다(이항 연산자 rsub). |
| [`DataFrame.rmul`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.rmul.html#pandas.DataFrame.rmul "(pandasref에서)")(other[, axis, level, fill_value]) | 데이터프레임과 other의 곱셈을 요소별로 구합니다(이항 연산자 rmul). |
| [`DataFrame.rdiv`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.rdiv.html#pandas.DataFrame.rdiv "(pandasref에서)")(other[, axis, level, fill_value]) | 데이터프레임과 other의 부동소수점 나눗셈을 요소별로 구합니다(이항 연산자 rtruediv). |
| [`DataFrame.rtruediv`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.rtruediv.html#pandas.DataFrame.rtruediv "(pandasref에서)")(other[, axis, level, ...]) | 데이터프레임과 other의 부동소수점 나눗셈을 요소별로 구합니다(이항 연산자 rtruediv). |
| [`DataFrame.rfloordiv`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.rfloordiv.html#pandas.DataFrame.rfloordiv "(pandasref에서)")(other[, axis, level, ...]) | 데이터프레임과 other의 정수 나눗셈을 요소별로 구합니다(이항 연산자 rfloordiv). |
| [`DataFrame.rmod`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.rmod.html#pandas.DataFrame.rmod "(pandasref에서)")(other[, axis, level, fill_value]) | 데이터프레임과 other의 나머지를 요소별로 구합니다(이항 연산자 rmod). |
| [`DataFrame.rpow`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.rpow.html#pandas.DataFrame.rpow "(pandasref에서)")(other[, axis, level, fill_value]) | 데이터프레임과 other의 거듭제곱을 요소별로 구합니다(이항 연산자 rpow). |
| [`DataFrame.lt`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.lt.html#pandas.DataFrame.lt "(pandasref에서)")(other[, axis, level]) | 데이터프레임과 other의 미만 비교를 요소별로 구합니다(이항 연산자 lt). |
| [`DataFrame.gt`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.gt.html#pandas.DataFrame.gt "(pandasref에서)")(other[, axis, level]) | 데이터프레임과 other의 초과 비교를 요소별로 구합니다(이항 연산자 gt). |
| [`DataFrame.le`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.le.html#pandas.DataFrame.le "(pandasref에서)")(other[, axis, level]) | 데이터프레임과 other의 이하 비교를 요소별로 구합니다(이항 연산자 le). |
| [`DataFrame.ge`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.ge.html#pandas.DataFrame.ge "(pandasref에서)")(other[, axis, level]) | 데이터프레임과 other의 이상 비교를 요소별로 구합니다(이항 연산자 ge). |
| [`DataFrame.ne`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.ne.html#pandas.DataFrame.ne "(pandasref에서)")(other[, axis, level]) | 데이터프레임과 other의 같지 않음 비교를 요소별로 구합니다(이항 연산자 ne). |
| [`DataFrame.eq`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.eq.html#pandas.DataFrame.eq "(pandasref에서)")(other[, axis, level]) | 데이터프레임과 other의 같음 비교를 요소별로 구합니다(이항 연산자 eq). |
| [`DataFrame.combine`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.combine.html#pandas.DataFrame.combine "(pandasref에서)")(other, func[, fill_value, ...]) | 다른 DataFrame과 열 단위로 결합합니다. |
| [`DataFrame.combine_first`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.combine_first.html#pandas.DataFrame.combine_first "(pandasref에서)")(other) | 널 요소를 other의 같은 위치에 있는 값으로 갱신합니다. |

## 단항 연산자 함수

|  |  |
| --- | --- |
| [`DataFrame.__invert__`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.__invert__.html#pandas.DataFrame.__invert__ "(pandasref에서)")() | Series/DataFrame의 비트 단위 반전을 요소별로 반환합니다. |

## 함수 적용, GroupBy 및 윈도우

|  |  |
| --- | --- |
| [`DataFrame.apply`](api/pandas.DataFrame.apply.md#pandas.DataFrame.apply "pandas.DataFrame.apply")(func[, axis, raw, ...]) | DataFrame의 축을 따라 함수를 적용합니다. |
| [`DataFrame.map`](api/pandas.DataFrame.map.md#pandas.DataFrame.map "pandas.DataFrame.map")(func[, na_action]) | DataFrame에 함수를 요소별로 적용합니다. |
| [`DataFrame.pipe`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.pipe.html#pandas.DataFrame.pipe "(pandasref에서)")(func, *args, **kwargs) | Series 또는 DataFrame을 받는 연쇄 가능한 함수를 적용합니다. |
| [`DataFrame.agg`](api/pandas.DataFrame.agg.md#pandas.DataFrame.agg "pandas.DataFrame.agg")([func, axis]) | 지정한 축을 따라 하나 이상의 연산으로 집계합니다. |
| [`DataFrame.aggregate`](api/pandas.DataFrame.aggregate.md#pandas.DataFrame.aggregate "pandas.DataFrame.aggregate")([func, axis]) | 지정한 축을 따라 하나 이상의 연산으로 집계합니다. |
| [`DataFrame.transform`](api/pandas.DataFrame.transform.md#pandas.DataFrame.transform "pandas.DataFrame.transform")(func[, axis]) | 자신에게 `func`를 호출하여 자신과 같은 축 형상을 가진 DataFrame을 생성합니다. |
| [`DataFrame.groupby`](api/pandas.DataFrame.groupby.md#pandas.DataFrame.groupby "pandas.DataFrame.groupby")([by, level, as_index, ...]) | 매퍼나 열의 Series로 DataFrame을 그룹화합니다. |
| [`DataFrame.rolling`](api/pandas.DataFrame.rolling.md#pandas.DataFrame.rolling "pandas.DataFrame.rolling")(window[, min_periods, ...]) | 롤링 윈도우 계산을 제공합니다. |
| [`DataFrame.expanding`](api/pandas.DataFrame.expanding.md#pandas.DataFrame.expanding "pandas.DataFrame.expanding")([min_periods, method]) | 확장 윈도우 계산을 제공합니다. |
| [`DataFrame.ewm`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.ewm.html#pandas.DataFrame.ewm "(pandasref에서)")([com, span, halflife, alpha, ...]) | 지수 가중(EW) 계산을 제공합니다. |

## 계산 / 기술 통계

|  |  |
| --- | --- |
| [`DataFrame.abs`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.abs.html#pandas.DataFrame.abs "(pandasref에서)")() | 각 요소의 절댓값을 담은 Series/DataFrame을 반환합니다. |
| [`DataFrame.all`](api/pandas.DataFrame.all.md#pandas.DataFrame.all "pandas.DataFrame.all")(*[, axis, bool_only, skipna]) | 모든 요소가 True인지를 반환하며, 축을 따라 확인할 수도 있습니다. |
| [`DataFrame.any`](api/pandas.DataFrame.any.md#pandas.DataFrame.any "pandas.DataFrame.any")(*[, axis, bool_only, skipna]) | True인 요소가 하나라도 있는지를 반환하며, 축을 따라 확인할 수도 있습니다. |
| [`DataFrame.clip`](api/pandas.DataFrame.clip.md#pandas.DataFrame.clip "pandas.DataFrame.clip")([lower, upper, axis, inplace]) | 입력 임계값에서 값을 잘라 냅니다. |
| [`DataFrame.corr`](api/pandas.DataFrame.corr.md#pandas.DataFrame.corr "pandas.DataFrame.corr")([method, min_periods, ...]) | NA/null 값을 제외하고 열의 쌍별 상관관계를 계산합니다. |
| [`DataFrame.corrwith`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.corrwith.html#pandas.DataFrame.corrwith "(pandasref에서)")(other[, axis, drop, ...]) | 쌍별 상관관계를 계산합니다. |
| [`DataFrame.count`](api/pandas.DataFrame.count.md#pandas.DataFrame.count "pandas.DataFrame.count")([axis, numeric_only]) | 각 열 또는 행의 NA가 아닌 셀 수를 셉니다. |
| [`DataFrame.cov`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.cov.html#pandas.DataFrame.cov "(pandasref에서)")([min_periods, ddof, numeric_only]) | NA/null 값을 제외하고 열의 쌍별 공분산을 계산합니다. |
| [`DataFrame.cummax`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.cummax.html#pandas.DataFrame.cummax "(pandasref에서)")([axis, skipna, numeric_only]) | DataFrame 또는 Series 축에 대한 누적 최댓값을 반환합니다. |
| [`DataFrame.cummin`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.cummin.html#pandas.DataFrame.cummin "(pandasref에서)")([axis, skipna, numeric_only]) | DataFrame 또는 Series 축에 대한 누적 최솟값을 반환합니다. |
| [`DataFrame.cumprod`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.cumprod.html#pandas.DataFrame.cumprod "(pandasref에서)")([axis, skipna, numeric_only]) | DataFrame 또는 Series 축에 대한 누적 곱을 반환합니다. |
| [`DataFrame.cumsum`](api/pandas.DataFrame.cumsum.md#pandas.DataFrame.cumsum "pandas.DataFrame.cumsum")([axis, skipna, numeric_only]) | DataFrame 또는 Series 축에 대한 누적 합을 반환합니다. |
| [`DataFrame.describe`](api/pandas.DataFrame.describe.md#pandas.DataFrame.describe "pandas.DataFrame.describe")([percentiles, include, ...]) | 기술 통계를 생성합니다. |
| [`DataFrame.diff`](api/pandas.DataFrame.diff.md#pandas.DataFrame.diff "pandas.DataFrame.diff")([periods, axis]) | 요소의 1차 이산 차분입니다. |
| [`DataFrame.eval`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.eval.html#pandas.DataFrame.eval "(pandasref에서)")(expr, *[, inplace]) | DataFrame 열에 대한 연산을 기술하는 문자열을 평가합니다. |
| [`DataFrame.kurt`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.kurt.html#pandas.DataFrame.kurt "(pandasref에서)")(*[, axis, skipna, numeric_only]) | 요청한 축을 따라 비편향 첨도를 반환합니다. |
| [`DataFrame.kurtosis`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.kurtosis.html#pandas.DataFrame.kurtosis "(pandasref에서)")(*[, axis, skipna, ...]) | 요청한 축을 따라 비편향 첨도를 반환합니다. |
| [`DataFrame.max`](api/pandas.DataFrame.max.md#pandas.DataFrame.max "pandas.DataFrame.max")(*[, axis, skipna, numeric_only]) | 요청한 축을 따라 값의 최댓값을 반환합니다. |
| [`DataFrame.mean`](api/pandas.DataFrame.mean.md#pandas.DataFrame.mean "pandas.DataFrame.mean")(*[, axis, skipna, numeric_only]) | 요청한 축을 따라 값의 평균을 반환합니다. |
| [`DataFrame.median`](api/pandas.DataFrame.median.md#pandas.DataFrame.median "pandas.DataFrame.median")(*[, axis, skipna, numeric_only]) | 요청한 축을 따라 값의 중앙값을 반환합니다. |
| [`DataFrame.min`](api/pandas.DataFrame.min.md#pandas.DataFrame.min "pandas.DataFrame.min")(*[, axis, skipna, numeric_only]) | 요청한 축을 따라 값의 최솟값을 반환합니다. |
| [`DataFrame.mode`](api/pandas.DataFrame.mode.md#pandas.DataFrame.mode "pandas.DataFrame.mode")([axis, numeric_only, dropna]) | 선택한 축을 따라 각 요소의 최빈값을 가져옵니다. |
| [`DataFrame.pct_change`](api/pandas.DataFrame.pct_change.md#pandas.DataFrame.pct_change "pandas.DataFrame.pct_change")([periods, fill_method, ...]) | 현재 요소와 이전 요소 사이의 변화 비율입니다. |
| [`DataFrame.prod`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.prod.html#pandas.DataFrame.prod "(pandasref에서)")(*[, axis, skipna, ...]) | 요청한 축을 따라 값의 곱을 반환합니다. |
| [`DataFrame.product`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.product.html#pandas.DataFrame.product "(pandasref에서)")(*[, axis, skipna, ...]) | 요청한 축을 따라 값의 곱을 반환합니다. |
| [`DataFrame.quantile`](api/pandas.DataFrame.quantile.md#pandas.DataFrame.quantile "pandas.DataFrame.quantile")([q, axis, numeric_only, ...]) | 요청한 축에 대해 주어진 분위수의 값을 반환합니다. |
| [`DataFrame.rank`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.rank.html#pandas.DataFrame.rank "(pandasref에서)")([axis, method, numeric_only, ...]) | 축을 따라 수치 데이터의 순위(1부터 n까지)를 계산합니다. |
| [`DataFrame.round`](api/pandas.DataFrame.round.md#pandas.DataFrame.round "pandas.DataFrame.round")([decimals]) | DataFrame의 숫자 열을 열마다 다르게 지정할 수 있는 소수 자릿수로 반올림합니다. |
| [`DataFrame.sem`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.sem.html#pandas.DataFrame.sem "(pandasref에서)")(*[, axis, skipna, ddof, ...]) | 요청한 축을 따라 평균의 비편향 표준 오차를 반환합니다. |
| [`DataFrame.skew`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.skew.html#pandas.DataFrame.skew "(pandasref에서)")(*[, axis, skipna, numeric_only]) | 요청한 축을 따라 비편향 왜도를 반환합니다. |
| [`DataFrame.sum`](api/pandas.DataFrame.sum.md#pandas.DataFrame.sum "pandas.DataFrame.sum")(*[, axis, skipna, ...]) | 요청한 축을 따라 값의 합을 반환합니다. |
| [`DataFrame.std`](api/pandas.DataFrame.std.md#pandas.DataFrame.std "pandas.DataFrame.std")(*[, axis, skipna, ddof, ...]) | 요청한 축을 따라 표본 표준 편차를 반환합니다. |
| [`DataFrame.var`](api/pandas.DataFrame.var.md#pandas.DataFrame.var "pandas.DataFrame.var")(*[, axis, skipna, ddof, ...]) | 요청한 축을 따라 비편향 분산을 반환합니다. |
| [`DataFrame.nunique`](api/pandas.DataFrame.nunique.md#pandas.DataFrame.nunique "pandas.DataFrame.nunique")([axis, dropna]) | 지정한 축에서 서로 다른 요소의 수를 셉니다. |
| [`DataFrame.value_counts`](api/pandas.DataFrame.value_counts.md#pandas.DataFrame.value_counts "pandas.DataFrame.value_counts")([subset, normalize, ...]) | DataFrame에서 서로 다른 각 행의 빈도를 담은 Series를 반환합니다. |

## 재인덱싱 / 선택 / 레이블 조작

|  |  |
| --- | --- |
| [`DataFrame.add_prefix`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.add_prefix.html#pandas.DataFrame.add_prefix "(pandasref에서)")(prefix[, axis]) | 레이블 앞에 문자열 prefix를 붙입니다. |
| [`DataFrame.add_suffix`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.add_suffix.html#pandas.DataFrame.add_suffix "(pandasref에서)")(suffix[, axis]) | 레이블 뒤에 문자열 suffix를 붙입니다. |
| [`DataFrame.align`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.align.html#pandas.DataFrame.align "(pandasref에서)")(other[, join, axis, level, ...]) | 지정한 조인 방법으로 두 객체를 축에 맞춰 정렬합니다. |
| [`DataFrame.at_time`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.at_time.html#pandas.DataFrame.at_time "(pandasref에서)")(time[, asof, axis]) | 하루 중 특정 시각의 값을 선택합니다(예: 9:30AM). |
| [`DataFrame.between_time`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.between_time.html#pandas.DataFrame.between_time "(pandasref에서)")(start_time, end_time) | 하루 중 특정 시각 사이의 값을 선택합니다(예: 9:00-9:30 AM). |
| [`DataFrame.drop`](api/pandas.DataFrame.drop.md#pandas.DataFrame.drop "pandas.DataFrame.drop")([labels, axis, index, ...]) | 행이나 열에서 지정한 레이블을 제거합니다. |
| [`DataFrame.drop_duplicates`](api/pandas.DataFrame.drop_duplicates.md#pandas.DataFrame.drop_duplicates "pandas.DataFrame.drop_duplicates")([subset, keep, ...]) | 중복 행을 제거한 DataFrame을 반환합니다. |
| [`DataFrame.duplicated`](api/pandas.DataFrame.duplicated.md#pandas.DataFrame.duplicated "pandas.DataFrame.duplicated")([subset, keep]) | 중복 행을 나타내는 불리언 Series를 반환합니다. |
| [`DataFrame.equals`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.equals.html#pandas.DataFrame.equals "(pandasref에서)")(other) | 두 객체가 같은 요소를 담고 있는지 검사합니다. |
| [`DataFrame.filter`](api/pandas.DataFrame.filter.md#pandas.DataFrame.filter "pandas.DataFrame.filter")([arg, like, regex, axis, ...]) | 불리언 마스크 또는 레이블에 따라 행이나 열의 부분집합을 구합니다. |
| [`DataFrame.idxmax`](api/pandas.DataFrame.idxmax.md#pandas.DataFrame.idxmax "pandas.DataFrame.idxmax")([axis, skipna, numeric_only]) | 요청한 축에서 최댓값이 처음 나타나는 인덱스를 반환합니다. |
| [`DataFrame.idxmin`](api/pandas.DataFrame.idxmin.md#pandas.DataFrame.idxmin "pandas.DataFrame.idxmin")([axis, skipna, numeric_only]) | 요청한 축에서 최솟값이 처음 나타나는 인덱스를 반환합니다. |
| [`DataFrame.reindex`](api/pandas.DataFrame.reindex.md#pandas.DataFrame.reindex "pandas.DataFrame.reindex")([labels, index, columns, ...]) | DataFrame을 새 인덱스에 맞추며, 선택적으로 채우기 로직을 적용합니다. |
| [`DataFrame.reindex_like`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.reindex_like.html#pandas.DataFrame.reindex_like "(pandasref에서)")(other[, method, ...]) | other 객체와 인덱스가 일치하는 객체를 반환합니다. |
| [`DataFrame.rename`](api/pandas.DataFrame.rename.md#pandas.DataFrame.rename "pandas.DataFrame.rename")([mapper, index, columns, ...]) | 열이나 인덱스 레이블의 이름을 바꿉니다. |
| [`DataFrame.rename_axis`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.rename_axis.html#pandas.DataFrame.rename_axis "(pandasref에서)")([mapper, index, ...]) | 인덱스나 열의 축 이름을 설정합니다. |
| [`DataFrame.reset_index`](api/pandas.DataFrame.reset_index.md#pandas.DataFrame.reset_index "pandas.DataFrame.reset_index")([level, drop, ...]) | 인덱스 또는 인덱스의 한 레벨을 재설정합니다. |
| [`DataFrame.sample`](api/pandas.DataFrame.sample.md#pandas.DataFrame.sample "pandas.DataFrame.sample")([n, frac, replace, ...]) | 객체의 축에서 항목의 무작위 표본을 반환합니다. |
| [`DataFrame.select`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.select.html#pandas.DataFrame.select "(pandasref에서)")(*args, **kwargs) | DataFrame에서 열의 부분집합을 선택합니다. |
| [`DataFrame.set_axis`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.set_axis.html#pandas.DataFrame.set_axis "(pandasref에서)")(labels, *[, axis, copy]) | 원하는 인덱스를 주어진 축에 할당합니다. |
| [`DataFrame.set_index`](api/pandas.DataFrame.set_index.md#pandas.DataFrame.set_index "pandas.DataFrame.set_index")(keys, *[, drop, append, ...]) | 기존 열을 사용해 DataFrame 인덱스를 설정합니다. |
| [`DataFrame.take`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.take.html#pandas.DataFrame.take "(pandasref에서)")(indices[, axis]) | 축을 따라 주어진 *위치* 인덱스에 있는 요소를 반환합니다. |
| [`DataFrame.truncate`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.truncate.html#pandas.DataFrame.truncate "(pandasref에서)")([before, after, axis, copy]) | 어떤 인덱스 값의 앞과 뒤에서 Series 또는 DataFrame을 잘라 냅니다. |

## 결측 데이터 처리

|  |  |
| --- | --- |
| [`DataFrame.bfill`](api/pandas.DataFrame.bfill.md#pandas.DataFrame.bfill "pandas.DataFrame.bfill")(*[, axis, inplace, limit, ...]) | 다음 유효 관측값으로 빈 곳을 메워 NA/NaN 값을 채웁니다. |
| [`DataFrame.dropna`](api/pandas.DataFrame.dropna.md#pandas.DataFrame.dropna "pandas.DataFrame.dropna")(*[, axis, how, thresh, ...]) | 결측값을 제거합니다. |
| [`DataFrame.ffill`](api/pandas.DataFrame.ffill.md#pandas.DataFrame.ffill "pandas.DataFrame.ffill")(*[, axis, inplace, limit, ...]) | 마지막 유효 관측값을 다음 유효 관측값까지 전파하여 NA/NaN 값을 채웁니다. |
| [`DataFrame.fillna`](api/pandas.DataFrame.fillna.md#pandas.DataFrame.fillna "pandas.DataFrame.fillna")(value, *[, axis, inplace, ...]) | NA/NaN 값을 value로 채웁니다. |
| [`DataFrame.interpolate`](api/pandas.DataFrame.interpolate.md#pandas.DataFrame.interpolate "pandas.DataFrame.interpolate")([method, axis, limit, ...]) | 보간 방법을 사용해 NaN 값을 채웁니다. |
| [`DataFrame.isna`](api/pandas.DataFrame.isna.md#pandas.DataFrame.isna "pandas.DataFrame.isna")() | 결측값을 감지합니다. |
| [`DataFrame.isnull`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.isnull.html#pandas.DataFrame.isnull "(pandasref에서)")() | DataFrame.isnull은 DataFrame.isna의 별칭입니다. |
| [`DataFrame.notna`](api/pandas.DataFrame.notna.md#pandas.DataFrame.notna "pandas.DataFrame.notna")() | 존재하는(결측이 아닌) 값을 감지합니다. |
| [`DataFrame.notnull`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.notnull.html#pandas.DataFrame.notnull "(pandasref에서)")() | DataFrame.notnull은 DataFrame.notna의 별칭입니다. |
| [`DataFrame.replace`](api/pandas.DataFrame.replace.md#pandas.DataFrame.replace "pandas.DataFrame.replace")([to_replace, value, ...]) | to_replace에 주어진 값을 value로 바꿉니다. |

## 재구성, 정렬, 전치

|  |  |
| --- | --- |
| [`DataFrame.droplevel`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.droplevel.html#pandas.DataFrame.droplevel "(pandasref에서)")(level[, axis]) | 요청한 인덱스 / 열 레벨을 제거한 Series/DataFrame을 반환합니다. |
| [`DataFrame.pivot`](api/pandas.DataFrame.pivot.md#pandas.DataFrame.pivot "pandas.DataFrame.pivot")(*, columns[, index, values]) | 주어진 인덱스 / 열 값으로 구성한, 재구성된 DataFrame을 반환합니다. |
| [`DataFrame.pivot_table`](api/pandas.DataFrame.pivot_table.md#pandas.DataFrame.pivot_table "pandas.DataFrame.pivot_table")([values, index, ...]) | 스프레드시트 스타일의 피벗 테이블을 DataFrame으로 만듭니다. |
| [`DataFrame.reorder_levels`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.reorder_levels.html#pandas.DataFrame.reorder_levels "(pandasref에서)")(order[, axis]) | 입력 `order`를 사용해 인덱스나 열 레벨을 재배열합니다. |
| [`DataFrame.sort_values`](api/pandas.DataFrame.sort_values.md#pandas.DataFrame.sort_values "pandas.DataFrame.sort_values")(by, *[, axis, ...]) | 두 축 중 하나를 따라 값을 기준으로 정렬합니다. |
| [`DataFrame.sort_index`](api/pandas.DataFrame.sort_index.md#pandas.DataFrame.sort_index "pandas.DataFrame.sort_index")(*[, axis, level, ...]) | (축을 따라) 레이블을 기준으로 객체를 정렬합니다. |
| [`DataFrame.nlargest`](api/pandas.DataFrame.nlargest.md#pandas.DataFrame.nlargest "pandas.DataFrame.nlargest")(n, columns[, keep]) | columns를 기준으로 내림차순으로 정렬한 처음 n개 행을 반환합니다. |
| [`DataFrame.nsmallest`](api/pandas.DataFrame.nsmallest.md#pandas.DataFrame.nsmallest "pandas.DataFrame.nsmallest")(n, columns[, keep]) | columns를 기준으로 오름차순으로 정렬한 처음 n개 행을 반환합니다. |
| [`DataFrame.swaplevel`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.swaplevel.html#pandas.DataFrame.swaplevel "(pandasref에서)")([i, j, axis]) | [`MultiIndex`](api/pandas.MultiIndex.md#pandas.MultiIndex "pandas.MultiIndex")에서 레벨 i와 j를 맞바꿉니다. |
| [`DataFrame.stack`](api/pandas.DataFrame.stack.md#pandas.DataFrame.stack "pandas.DataFrame.stack")([level, dropna, sort, ...]) | 지정한 레벨을 열에서 인덱스로 쌓습니다. |
| [`DataFrame.unstack`](api/pandas.DataFrame.unstack.md#pandas.DataFrame.unstack "pandas.DataFrame.unstack")([level, fill_value, sort]) | (반드시 계층적인) 인덱스 레이블의 한 레벨을 피벗합니다. |
| [`DataFrame.melt`](api/pandas.DataFrame.melt.md#pandas.DataFrame.melt "pandas.DataFrame.melt")([id_vars, value_vars, ...]) | DataFrame을 넓은 형식에서 긴 형식으로 언피벗하며, 선택적으로 식별자를 설정된 채로 남깁니다. |
| [`DataFrame.explode`](api/pandas.DataFrame.explode.md#pandas.DataFrame.explode "pandas.DataFrame.explode")(column[, ignore_index]) | 리스트형의 각 요소를 행으로 변환하고 인덱스 값을 복제합니다. |
| [`DataFrame.squeeze`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.squeeze.html#pandas.DataFrame.squeeze "(pandasref에서)")([axis]) | 1차원 축 객체를 스칼라로 축소합니다. |
| [`DataFrame.to_xarray`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_xarray.html#pandas.DataFrame.to_xarray "(pandasref에서)")() | pandas 객체로부터 xarray 객체를 반환합니다. |
| [`DataFrame.T`](api/pandas.DataFrame.T.md#pandas.DataFrame.T "pandas.DataFrame.T") | DataFrame의 전치입니다. |
| [`DataFrame.transpose`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.transpose.html#pandas.DataFrame.transpose "(pandasref에서)")(*args[, copy]) | 인덱스와 열을 전치합니다. |

## 결합 / 비교 / 조인 / 병합

|  |  |
| --- | --- |
| [`DataFrame.assign`](api/pandas.DataFrame.assign.md#pandas.DataFrame.assign "pandas.DataFrame.assign")(**kwargs) | DataFrame에 새 열을 할당합니다. |
| [`DataFrame.compare`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.compare.html#pandas.DataFrame.compare "(pandasref에서)")(other[, align_axis, ...]) | 다른 DataFrame과 비교하여 차이를 보여 줍니다. |
| [`DataFrame.join`](api/pandas.DataFrame.join.md#pandas.DataFrame.join "pandas.DataFrame.join")(other[, on, how, lsuffix, ...]) | 다른 DataFrame의 열을 조인합니다. |
| [`DataFrame.merge`](api/pandas.DataFrame.merge.md#pandas.DataFrame.merge "pandas.DataFrame.merge")(right[, how, on, left_on, ...]) | DataFrame이나 이름 있는 Series 객체를 데이터베이스 스타일 조인으로 병합합니다. |
| [`DataFrame.update`](api/pandas.DataFrame.update.md#pandas.DataFrame.update "pandas.DataFrame.update")(other[, join, overwrite, ...]) | 다른 DataFrame의 NA가 아닌 값을 사용해 제자리에서 수정합니다. |

## 시계열 관련

|  |  |
| --- | --- |
| [`DataFrame.asfreq`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.asfreq.html#pandas.DataFrame.asfreq "(pandasref에서)")(freq[, method, how, ...]) | 시계열을 지정한 빈도로 변환합니다. |
| [`DataFrame.asof`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.asof.html#pandas.DataFrame.asof "(pandasref에서)")(where[, subset]) | where 이전에서 NaN이 없는 마지막 행을 반환합니다. |
| [`DataFrame.shift`](api/pandas.DataFrame.shift.md#pandas.DataFrame.shift "pandas.DataFrame.shift")([periods, freq, axis, ...]) | 원하는 기간 수만큼 인덱스를 이동하며, 선택적으로 시간 freq를 지정할 수 있습니다. |
| [`DataFrame.first_valid_index`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.first_valid_index.html#pandas.DataFrame.first_valid_index "(pandasref에서)")() | 결측이 아닌 첫 번째 값의 인덱스를 반환하며, 그런 값이 없으면 None을 반환합니다. |
| [`DataFrame.last_valid_index`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.last_valid_index.html#pandas.DataFrame.last_valid_index "(pandasref에서)")() | 결측이 아닌 마지막 값의 인덱스를 반환하며, 그런 값이 없으면 None을 반환합니다. |
| [`DataFrame.resample`](api/pandas.DataFrame.resample.md#pandas.DataFrame.resample "pandas.DataFrame.resample")(rule[, closed, label, ...]) | 시계열 데이터를 리샘플링합니다. |
| [`DataFrame.to_period`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_period.html#pandas.DataFrame.to_period "(pandasref에서)")([freq, axis, copy]) | DataFrame을 DatetimeIndex에서 PeriodIndex로 변환합니다. |
| [`DataFrame.to_timestamp`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_timestamp.html#pandas.DataFrame.to_timestamp "(pandasref에서)")([freq, how, axis, copy]) | PeriodIndex를 기간의 *시작* 시점 타임스탬프로 이루어진 DatetimeIndex로 변환합니다. |
| [`DataFrame.tz_convert`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.tz_convert.html#pandas.DataFrame.tz_convert "(pandasref에서)")(tz[, axis, level, copy]) | 시간대 정보가 있는(tz-aware) 축을 대상 시간대로 변환합니다. |
| [`DataFrame.tz_localize`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.tz_localize.html#pandas.DataFrame.tz_localize "(pandasref에서)")(tz[, axis, level, ...]) | 시간대 정보가 없는(naive) Series 또는 DataFrame의 인덱스를 대상 시간대로 현지화합니다. |

## 플래그

플래그는 pandas 객체의 어트리뷰트를 가리킵니다. 데이터세트의 속성(기록된 날짜, 접근한 URL 등)은 [`DataFrame.attrs`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.attrs.html#pandas.DataFrame.attrs "(pandasref에서)")에 저장해야 합니다.

|  |  |
| --- | --- |
| [`Flags`](https://pandas.pydata.org/docs/reference/api/pandas.Flags.html#pandas.Flags "(pandasref에서)")(obj, *, allows_duplicate_labels) | pandas 객체에 적용되는 플래그입니다. |

## 메타데이터

[`DataFrame.attrs`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.attrs.html#pandas.DataFrame.attrs "(pandasref에서)")는 이 DataFrame의 전역 메타데이터를 저장하기 위한 딕셔너리입니다.

경고

`DataFrame.attrs`는 실험적인 것으로 간주되며 경고 없이 변경될 수 있습니다.

|  |  |
| --- | --- |
| [`DataFrame.attrs`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.attrs.html#pandas.DataFrame.attrs "(pandasref에서)") | 이 데이터셋의 전역 어트리뷰트 딕셔너리입니다. |

## 플롯

`DataFrame.plot`은 호출 가능한 메서드이면서, `DataFrame.plot.<kind>` 형태의 특정 플로팅 메서드를 위한 네임스페이스 어트리뷰트이기도 합니다.

|  |  |
| --- | --- |
| [`DataFrame.plot`](api/pandas.DataFrame.plot.md#pandas.DataFrame.plot "pandas.DataFrame.plot")([x, y, kind, ax, ....]) | DataFrame 플로팅 접근자이자 메서드입니다 |

|  |  |
| --- | --- |
| [`DataFrame.plot.area`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.area.html#pandas.DataFrame.plot.area "(pandasref에서)")([x, y, stacked]) | 누적 영역 그래프를 그립니다. |
| [`DataFrame.plot.bar`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.bar.html#pandas.DataFrame.plot.bar "(pandasref에서)")([x, y, color]) | 수직 막대그래프를 그립니다. |
| [`DataFrame.plot.barh`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.barh.html#pandas.DataFrame.plot.barh "(pandasref에서)")([x, y, color]) | 수평 막대그래프를 그립니다. |
| [`DataFrame.plot.box`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.box.html#pandas.DataFrame.plot.box "(pandasref에서)")([by]) | DataFrame 열의 상자 그림을 그립니다. |
| [`DataFrame.plot.density`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.density.html#pandas.DataFrame.plot.density "(pandasref에서)")([bw_method, ind, weights]) | 가우시안 커널을 사용해 커널 밀도 추정 그래프를 그립니다. |
| [`DataFrame.plot.hexbin`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.hexbin.html#pandas.DataFrame.plot.hexbin "(pandasref에서)")(x, y[, C, ...]) | 육각형 구간화 플롯을 그립니다. |
| [`DataFrame.plot.hist`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.hist.html#pandas.DataFrame.plot.hist "(pandasref에서)")([by, bins]) | DataFrame의 열에 대한 하나의 히스토그램을 그립니다. |
| [`DataFrame.plot.kde`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.kde.html#pandas.DataFrame.plot.kde "(pandasref에서)")([bw_method, ind, weights]) | 가우시안 커널을 사용해 커널 밀도 추정 그래프를 그립니다. |
| [`DataFrame.plot.line`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.line.html#pandas.DataFrame.plot.line "(pandasref에서)")([x, y, color]) | Series 또는 DataFrame의 선 그래프를 그립니다. |
| [`DataFrame.plot.pie`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.pie.html#pandas.DataFrame.plot.pie "(pandasref에서)")([y]) | 원그래프를 그립니다. |
| [`DataFrame.plot.scatter`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.scatter.html#pandas.DataFrame.plot.scatter "(pandasref에서)")(x, y[, s, c]) | 마커의 점 크기와 색을 다르게 할 수 있는 산점도를 그립니다. |

|  |  |
| --- | --- |
| [`DataFrame.boxplot`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.boxplot.html#pandas.DataFrame.boxplot "(pandasref에서)")([column, by, ax, ...]) | DataFrame의 열로 상자 그림을 그립니다. |
| [`DataFrame.hist`](api/pandas.DataFrame.hist.md#pandas.DataFrame.hist "pandas.DataFrame.hist")([column, by, grid, ...]) | DataFrame 열의 히스토그램을 그립니다. |

## 희소 접근자

희소 dtype 전용 메서드와 어트리뷰트는 `DataFrame.sparse` 접근자로 제공됩니다.

|  |  |
| --- | --- |
| [`DataFrame.sparse.density`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.sparse.density.html#pandas.DataFrame.sparse.density "(pandasref에서)") | 전체(밀집) 데이터 포인트 대비 희소하지 않은 포인트의 비율입니다. |

|  |  |
| --- | --- |
| [`DataFrame.sparse.from_spmatrix`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.sparse.from_spmatrix.html#pandas.DataFrame.sparse.from_spmatrix "(pandasref에서)")(data[, ...]) | scipy 희소 행렬로 새 DataFrame을 만듭니다. |
| [`DataFrame.sparse.to_coo`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.sparse.to_coo.html#pandas.DataFrame.sparse.to_coo "(pandasref에서)")() | 프레임의 내용을 희소 SciPy COO 행렬로 반환합니다. |
| [`DataFrame.sparse.to_dense`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.sparse.to_dense.html#pandas.DataFrame.sparse.to_dense "(pandasref에서)")() | 희소 값이 있는 DataFrame을 밀집 형식으로 변환합니다. |

## 직렬화 / IO / 변환

|  |  |
| --- | --- |
| [`DataFrame.from_arrow`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.from_arrow.html#pandas.DataFrame.from_arrow "(pandasref에서)")(data) | 표 형식 Arrow 객체로 DataFrame을 생성합니다. |
| [`DataFrame.from_dict`](api/pandas.DataFrame.from_dict.md#pandas.DataFrame.from_dict "pandas.DataFrame.from_dict")(data[, orient, dtype, ...]) | 배열형 또는 딕셔너리의 딕셔너리로 DataFrame을 생성합니다. |
| [`DataFrame.from_records`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.from_records.html#pandas.DataFrame.from_records "(pandasref에서)")(data[, index, ...]) | 구조화 ndarray 또는 레코드 ndarray를 DataFrame으로 변환합니다. |
| [`DataFrame.to_orc`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_orc.html#pandas.DataFrame.to_orc "(pandasref에서)")([path, engine, index, ...]) | DataFrame을 Optimized Row Columnar(ORC) 형식으로 씁니다. |
| [`DataFrame.to_parquet`](api/pandas.DataFrame.to_parquet.md#pandas.DataFrame.to_parquet "pandas.DataFrame.to_parquet")([path, engine, ...]) | DataFrame을 바이너리 parquet 형식으로 씁니다. |
| [`DataFrame.to_pickle`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_pickle.html#pandas.DataFrame.to_pickle "(pandasref에서)")(path, *[, compression, ...]) | 객체를 피클링(직렬화)하여 파일에 저장합니다. |
| [`DataFrame.to_csv`](api/pandas.DataFrame.to_csv.md#pandas.DataFrame.to_csv "pandas.DataFrame.to_csv")([path_or_buf, sep, na_rep, ...]) | 객체를 쉼표로 구분된 값(csv) 파일에 씁니다. |
| [`DataFrame.to_hdf`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_hdf.html#pandas.DataFrame.to_hdf "(pandasref에서)")(path_or_buf, *, key[, ...]) | HDFStore를 사용해 담고 있는 데이터를 HDF5 파일에 씁니다. |
| [`DataFrame.to_sql`](api/pandas.DataFrame.to_sql.md#pandas.DataFrame.to_sql "pandas.DataFrame.to_sql")(name, con, *[, schema, ...]) | DataFrame에 저장된 레코드를 SQL 데이터베이스에 씁니다. |
| [`DataFrame.to_dict`](api/pandas.DataFrame.to_dict.md#pandas.DataFrame.to_dict "pandas.DataFrame.to_dict")([orient, into, index]) | DataFrame을 딕셔너리로 변환합니다. |
| [`DataFrame.to_excel`](api/pandas.DataFrame.to_excel.md#pandas.DataFrame.to_excel "pandas.DataFrame.to_excel")(excel_writer, *[, ...]) | 객체를 Excel 시트에 씁니다. |
| [`DataFrame.to_json`](api/pandas.DataFrame.to_json.md#pandas.DataFrame.to_json "pandas.DataFrame.to_json")([path_or_buf, orient, ...]) | 객체를 JSON 문자열로 변환합니다. |
| [`DataFrame.to_html`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_html.html#pandas.DataFrame.to_html "(pandasref에서)")([buf, columns, col_space, ...]) | DataFrame을 HTML 테이블로 렌더링합니다. |
| [`DataFrame.to_feather`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_feather.html#pandas.DataFrame.to_feather "(pandasref에서)")(path, **kwargs) | DataFrame을 바이너리 Feather 형식으로 씁니다. |
| [`DataFrame.to_latex`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_latex.html#pandas.DataFrame.to_latex "(pandasref에서)")([buf, columns, header, ...]) | 객체를 LaTeX tabular, longtable 또는 중첩 테이블로 렌더링합니다. |
| [`DataFrame.to_stata`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_stata.html#pandas.DataFrame.to_stata "(pandasref에서)")(path, *[, convert_dates, ...]) | DataFrame 객체를 Stata dta 형식으로 내보냅니다. |
| [`DataFrame.to_records`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_records.html#pandas.DataFrame.to_records "(pandasref에서)")([index, column_dtypes, ...]) | DataFrame을 NumPy 레코드 배열로 변환합니다. |
| [`DataFrame.to_string`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_string.html#pandas.DataFrame.to_string "(pandasref에서)")([buf, columns, ...]) | DataFrame을 콘솔에 적합한 표 형식 출력으로 렌더링합니다. |
| [`DataFrame.to_clipboard`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_clipboard.html#pandas.DataFrame.to_clipboard "(pandasref에서)")(*[, excel, sep]) | 객체를 시스템 클립보드에 복사합니다. |
| [`DataFrame.to_markdown`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_markdown.html#pandas.DataFrame.to_markdown "(pandasref에서)")([buf, mode, index, ...]) | DataFrame을 Markdown에 적합한 형식으로 출력합니다. |
| [`DataFrame.style`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.style.html#pandas.DataFrame.style "(pandasref에서)") | Styler 객체를 반환합니다. |
| [`DataFrame.__dataframe__`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.__dataframe__.html#pandas.DataFrame.__dataframe__ "(pandasref에서)")([nan_as_null, ...]) | (사용 중단) 교환 프로토콜을 구현하는 데이터프레임 교환 객체를 반환합니다. |
