<!-- 원문: https://pandas.pydata.org/docs/reference/arrays.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas 배열, 스칼라, 데이터 타입

## 객체

대부분의 데이터 타입에서 pandas는 [`Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html#pandas.Index "(pandasref에서)"), [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)"), [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에 담기는 구체적인 객체로 NumPy 배열을 사용합니다.

일부 데이터 타입에서는 pandas가 NumPy의 타입 시스템을 확장합니다. 이러한 타입의 문자열 별칭은 [dtypes](../user_guide/basics.md#basics-dtypes)에서 찾을 수 있습니다.

| 데이터 종류 | pandas 데이터 타입 | 스칼라 | 배열 |
| --- | --- | --- | --- |
| 시간대 인식 datetime | [`DatetimeTZDtype`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeTZDtype.html#pandas.DatetimeTZDtype "(pandasref에서)") | [`Timestamp`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.html#pandas.Timestamp "(pandasref에서)") | [날짜 시간](#api-arrays-datetime) |
| 시간 차이 | (없음) | [`Timedelta`](https://pandas.pydata.org/docs/reference/api/pandas.Timedelta.html#pandas.Timedelta "(pandasref에서)") | [시간 차이](#api-arrays-timedelta) |
| Period(시간 범위) | [`PeriodDtype`](https://pandas.pydata.org/docs/reference/api/pandas.PeriodDtype.html#pandas.PeriodDtype "(pandasref에서)") | [`Period`](https://pandas.pydata.org/docs/reference/api/pandas.Period.html#pandas.Period "(pandasref에서)") | [기간](#api-arrays-period) |
| 구간 | [`IntervalDtype`](https://pandas.pydata.org/docs/reference/api/pandas.IntervalDtype.html#pandas.IntervalDtype "(pandasref에서)") | [`Interval`](https://pandas.pydata.org/docs/reference/api/pandas.Interval.html#pandas.Interval "(pandasref에서)") | [구간](#api-arrays-interval) |
| 널 허용 정수 | [`Int64Dtype`](https://pandas.pydata.org/docs/reference/api/pandas.Int64Dtype.html#pandas.Int64Dtype "(pandasref에서)"), … | (없음) | [널 허용 정수](#api-arrays-integer-na) |
| 널 허용 부동소수점 | [`Float64Dtype`](https://pandas.pydata.org/docs/reference/api/pandas.Float64Dtype.html#pandas.Float64Dtype "(pandasref에서)"), … | (없음) | [널 허용 부동소수점](#api-arrays-float-na) |
| 범주형 | [`CategoricalDtype`](https://pandas.pydata.org/docs/reference/api/pandas.CategoricalDtype.html#pandas.CategoricalDtype "(pandasref에서)") | (없음) | [범주형](#api-arrays-categorical) |
| 희소 | [`SparseDtype`](https://pandas.pydata.org/docs/reference/api/pandas.SparseDtype.html#pandas.SparseDtype "(pandasref에서)") | (없음) | [희소](#api-arrays-sparse) |
| 문자열 | [`StringDtype`](https://pandas.pydata.org/docs/reference/api/pandas.StringDtype.html#pandas.StringDtype "(pandasref에서)") | [`str`](../../python/builtins/stdtypes.md#str "(in Python v3.15)") | [문자열](#api-arrays-string) |
| 널 허용 불리언 | [`BooleanDtype`](https://pandas.pydata.org/docs/reference/api/pandas.BooleanDtype.html#pandas.BooleanDtype "(pandasref에서)") | [`bool`](../../python/builtins/functions.md#bool "(in Python v3.15)") | [널 허용 불리언](#api-arrays-bool) |
| PyArrow | [`ArrowDtype`](https://pandas.pydata.org/docs/reference/api/pandas.ArrowDtype.html#pandas.ArrowDtype "(pandasref에서)") | Python 스칼라 또는 [`NA`](https://pandas.pydata.org/docs/reference/api/pandas.NA.html#pandas.NA "(pandasref에서)") | [PyArrow](#api-arrays-arrow) |

pandas와 서드파티 라이브러리는 NumPy의 타입 시스템을 확장할 수 있습니다([확장 타입](../development/extending.md#extending-extension-types) 참고). 최상위 [`array()`](https://pandas.pydata.org/docs/reference/api/pandas.array.html#pandas.array "(pandasref에서)") 메서드로 새 배열을 만들 수 있으며, 이 배열은 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)"), [`Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html#pandas.Index "(pandasref에서)")에 저장하거나 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 열로 저장할 수 있습니다.

|  |  |
| --- | --- |
| [`array`](https://pandas.pydata.org/docs/reference/api/pandas.array.html#pandas.array "(pandasref에서)")(data[, dtype, copy]) | 배열을 만듭니다. |

### PyArrow

경고

이 기능은 실험적이며, 향후 릴리스에서 경고 없이 API가 변경될 수 있습니다.

[`arrays.ArrowExtensionArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.ArrowExtensionArray.html#pandas.arrays.ArrowExtensionArray "(pandasref에서)")는 NumPy 배열과 데이터 타입 대신 을 가진 를 기반으로 합니다. [`arrays.ArrowExtensionArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.ArrowExtensionArray.html#pandas.arrays.ArrowExtensionArray "(pandasref에서)")의 `.dtype`은 [`ArrowDtype`](https://pandas.pydata.org/docs/reference/api/pandas.ArrowDtype.html#pandas.ArrowDtype "(pandasref에서)")입니다.

[Pyarrow](https://arrow.apache.org/docs/python/index.html)는 모든 데이터 타입에 대한 일급 널 허용 지원, 불변성 등을 포함하여 NumPy와 비슷한 배열 및 [데이터 타입](https://arrow.apache.org/docs/python/api/datatypes.html) 지원을 제공합니다.

아래 표는 pandas가 인식하는 서로 대응하는 pyarrow 기반(`pa`) 타입, pandas 확장 타입, numpy(`np`) 타입을 보여 줍니다. 아래의 pyarrow 기반 타입은 pandas가 인식할 수 있도록 [`ArrowDtype`](https://pandas.pydata.org/docs/reference/api/pandas.ArrowDtype.html#pandas.ArrowDtype "(pandasref에서)")에 전달해야 합니다. 예: `pd.ArrowDtype(pa.bool_())`.

| PyArrow 타입 | pandas 확장 타입 | NumPy 타입 |
| --- | --- | --- |
|  | [`BooleanDtype`](https://pandas.pydata.org/docs/reference/api/pandas.BooleanDtype.html#pandas.BooleanDtype "(pandasref에서)") | `np.bool_` |
|  | [`Int8Dtype`](https://pandas.pydata.org/docs/reference/api/pandas.Int8Dtype.html#pandas.Int8Dtype "(pandasref에서)") | `np.int8` |
|  | [`Int16Dtype`](https://pandas.pydata.org/docs/reference/api/pandas.Int16Dtype.html#pandas.Int16Dtype "(pandasref에서)") | `np.int16` |
|  | [`Int32Dtype`](https://pandas.pydata.org/docs/reference/api/pandas.Int32Dtype.html#pandas.Int32Dtype "(pandasref에서)") | `np.int32` |
|  | [`Int64Dtype`](https://pandas.pydata.org/docs/reference/api/pandas.Int64Dtype.html#pandas.Int64Dtype "(pandasref에서)") | `np.int64` |
|  | [`UInt8Dtype`](https://pandas.pydata.org/docs/reference/api/pandas.UInt8Dtype.html#pandas.UInt8Dtype "(pandasref에서)") | `np.uint8` |
|  | [`UInt16Dtype`](https://pandas.pydata.org/docs/reference/api/pandas.UInt16Dtype.html#pandas.UInt16Dtype "(pandasref에서)") | `np.uint16` |
|  | [`UInt32Dtype`](https://pandas.pydata.org/docs/reference/api/pandas.UInt32Dtype.html#pandas.UInt32Dtype "(pandasref에서)") | `np.uint32` |
|  | [`UInt64Dtype`](https://pandas.pydata.org/docs/reference/api/pandas.UInt64Dtype.html#pandas.UInt64Dtype "(pandasref에서)") | `np.uint64` |
|  | [`Float32Dtype`](https://pandas.pydata.org/docs/reference/api/pandas.Float32Dtype.html#pandas.Float32Dtype "(pandasref에서)") | `np.float32` |
|  | [`Float64Dtype`](https://pandas.pydata.org/docs/reference/api/pandas.Float64Dtype.html#pandas.Float64Dtype "(pandasref에서)") | `np.float64` |
|  | (없음) | (없음) |
|  | (없음) | (없음) |
|  | [`DatetimeTZDtype`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeTZDtype.html#pandas.DatetimeTZDtype "(pandasref에서)") | `np.datetime64` |
|  | (없음) | (없음) |
|  | (없음) | (없음) |
|  | (없음) | `np.timedelta64` |
|  | (없음) | (없음) |
|  | [`StringDtype`](https://pandas.pydata.org/docs/reference/api/pandas.StringDtype.html#pandas.StringDtype "(pandasref에서)") | `np.str_` |
|  | (없음) | (없음) |
|  | (없음) | (없음) |
|  | (없음) | (없음) |
|  | [`CategoricalDtype`](https://pandas.pydata.org/docs/reference/api/pandas.CategoricalDtype.html#pandas.CategoricalDtype "(pandasref에서)") | (없음) |

참고

pyarrow 기반 문자열 지원은 `pd.StringDtype("pyarrow")`와 `pd.ArrowDtype(pa.string())` 모두에서 제공됩니다. `pd.StringDtype("pyarrow")`는 아래의 [문자열 절](#api-arrays-string)에서 설명하며, 문자열 별칭 `"string[pyarrow]"`를 지정하면 반환됩니다. `pd.ArrowDtype(pa.string())`는 일반적으로 다른 타입의 [`ArrowDtype`](https://pandas.pydata.org/docs/reference/api/pandas.ArrowDtype.html#pandas.ArrowDtype "(pandasref에서)")과 상호 운용성이 더 좋습니다.

[`arrays.ArrowExtensionArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.ArrowExtensionArray.html#pandas.arrays.ArrowExtensionArray "(pandasref에서)")의 개별 값은 PyArrow 객체로 저장되지만, 스칼라는 데이터 타입에 해당하는 Python 스칼라로 **반환** 됩니다. 예를 들어 PyArrow int64는 Python int로 반환되고, 결측값은 [`NA`](https://pandas.pydata.org/docs/reference/api/pandas.NA.html#pandas.NA "(pandasref에서)")로 반환됩니다.

|  |  |
| --- | --- |
| [`arrays.ArrowExtensionArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.ArrowExtensionArray.html#pandas.arrays.ArrowExtensionArray "(pandasref에서)")(values) | PyArrow ChunkedArray를 기반으로 하는 pandas ExtensionArray입니다. |

|  |  |
| --- | --- |
| [`ArrowDtype`](https://pandas.pydata.org/docs/reference/api/pandas.ArrowDtype.html#pandas.ArrowDtype "(pandasref에서)")(pyarrow_dtype) | PyArrow 데이터 타입을 위한 ExtensionDtype입니다. |

자세한 내용은 [PyArrow 사용자 가이드](../user_guide/pyarrow.md#pyarrow)를 참고하세요.

### 날짜 시간

NumPy는 시간대 인식 datetime을 기본적으로 표현할 수 없습니다. pandas는 시간대 비인식 값이나 시간대 인식 값을 담을 수 있는 확장 배열 [`arrays.DatetimeArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.DatetimeArray.html#pandas.arrays.DatetimeArray "(pandasref에서)")로 이를 지원합니다.

[`datetime.datetime`](../../python/library/datetime.md#datetime.datetime "(in Python v3.15)")의 서브클래스인 [`Timestamp`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.html#pandas.Timestamp "(pandasref에서)")는 시간대 비인식 또는 시간대 인식 datetime 데이터를 위한 pandas의 스칼라 타입입니다. [`NaT`](https://pandas.pydata.org/docs/reference/api/pandas.NaT.html#pandas.NaT "(pandasref에서)")는 datetime 데이터의 결측값입니다.

|  |  |
| --- | --- |
| [`Timestamp`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.html#pandas.Timestamp "(pandasref에서)")([ts_input, year, month, day, ...]) | python datetime.datetime 객체를 대체하는 pandas 객체입니다. |

#### 프로퍼티

|  |  |
| --- | --- |
| [`Timestamp.asm8`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.asm8.html#pandas.Timestamp.asm8 "(pandasref에서)") | 같은 정밀도의 numpy datetime64 형식을 반환합니다. |
| [`Timestamp.day`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.day.html#pandas.Timestamp.day "(pandasref에서)") | Timestamp의 일을 반환합니다. |
| [`Timestamp.dayofweek`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.dayofweek.html#pandas.Timestamp.dayofweek "(pandasref에서)") | (사용 중단) 요일을 반환합니다. |
| [`Timestamp.day_of_week`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.day_of_week.html#pandas.Timestamp.day_of_week "(pandasref에서)") | 요일을 반환합니다. |
| [`Timestamp.dayofyear`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.dayofyear.html#pandas.Timestamp.dayofyear "(pandasref에서)") | (사용 중단) 연중 일수(day of the year)를 반환합니다. |
| [`Timestamp.day_of_year`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.day_of_year.html#pandas.Timestamp.day_of_year "(pandasref에서)") | 연중 일수(day of the year)를 반환합니다. |
| [`Timestamp.days_in_month`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.days_in_month.html#pandas.Timestamp.days_in_month "(pandasref에서)") | 해당 월의 일수를 반환합니다. |
| [`Timestamp.daysinmonth`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.daysinmonth.html#pandas.Timestamp.daysinmonth "(pandasref에서)") | (사용 중단) 해당 월의 일수를 반환합니다. |
| [`Timestamp.fold`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.fold.html#pandas.Timestamp.fold "(pandasref에서)") | Timestamp의 fold 값을 반환합니다. |
| [`Timestamp.hour`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.hour.html#pandas.Timestamp.hour "(pandasref에서)") | Timestamp의 시를 반환합니다. |
| [`Timestamp.is_leap_year`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.is_leap_year.html#pandas.Timestamp.is_leap_year "(pandasref에서)") | 연도가 윤년이면 True를 반환합니다. |
| [`Timestamp.is_month_end`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.is_month_end.html#pandas.Timestamp.is_month_end "(pandasref에서)") | 날짜가 해당 월의 마지막 날인지 확인합니다. |
| [`Timestamp.is_month_start`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.is_month_start.html#pandas.Timestamp.is_month_start "(pandasref에서)") | 날짜가 해당 월의 첫날인지 확인합니다. |
| [`Timestamp.is_quarter_end`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.is_quarter_end.html#pandas.Timestamp.is_quarter_end "(pandasref에서)") | 날짜가 해당 분기의 마지막 날인지 확인합니다. |
| [`Timestamp.is_quarter_start`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.is_quarter_start.html#pandas.Timestamp.is_quarter_start "(pandasref에서)") | 날짜가 해당 분기의 첫날인지 확인합니다. |
| [`Timestamp.is_year_end`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.is_year_end.html#pandas.Timestamp.is_year_end "(pandasref에서)") | 날짜가 해당 연도의 마지막 날이면 True를 반환합니다. |
| [`Timestamp.is_year_start`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.is_year_start.html#pandas.Timestamp.is_year_start "(pandasref에서)") | 날짜가 해당 연도의 첫날이면 True를 반환합니다. |
| [`Timestamp.max`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.max.html#pandas.Timestamp.max "(pandasref에서)") |  |
| [`Timestamp.microsecond`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.microsecond.html#pandas.Timestamp.microsecond "(pandasref에서)") | Timestamp의 마이크로초를 반환합니다. |
| [`Timestamp.min`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.min.html#pandas.Timestamp.min "(pandasref에서)") |  |
| [`Timestamp.minute`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.minute.html#pandas.Timestamp.minute "(pandasref에서)") | Timestamp의 분을 반환합니다. |
| [`Timestamp.month`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.month.html#pandas.Timestamp.month "(pandasref에서)") | Timestamp의 월을 반환합니다. |
| [`Timestamp.nanosecond`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.nanosecond.html#pandas.Timestamp.nanosecond "(pandasref에서)") | Timestamp의 나노초를 반환합니다. |
| [`Timestamp.quarter`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.quarter.html#pandas.Timestamp.quarter "(pandasref에서)") | Timestamp의 분기를 반환합니다. |
| [`Timestamp.resolution`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.resolution.html#pandas.Timestamp.resolution "(pandasref에서)") |  |
| [`Timestamp.second`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.second.html#pandas.Timestamp.second "(pandasref에서)") | Timestamp의 초를 반환합니다. |
| [`Timestamp.tz`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.tz.html#pandas.Timestamp.tz "(pandasref에서)") | tzinfo의 별칭입니다. |
| [`Timestamp.tzinfo`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.tzinfo.html#pandas.Timestamp.tzinfo "(pandasref에서)") | Timestamp의 시간대 정보를 반환합니다. |
| [`Timestamp.unit`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.unit.html#pandas.Timestamp.unit "(pandasref에서)") | self._creso에 연결된 약어입니다. |
| [`Timestamp.value`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.value.html#pandas.Timestamp.value "(pandasref에서)") | Timestamp의 값을 반환합니다. |
| [`Timestamp.week`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.week.html#pandas.Timestamp.week "(pandasref에서)") | 연중 주 번호를 반환합니다. |
| [`Timestamp.weekofyear`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.weekofyear.html#pandas.Timestamp.weekofyear "(pandasref에서)") | 연중 주 번호를 반환합니다. |
| [`Timestamp.year`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.year.html#pandas.Timestamp.year "(pandasref에서)") | Timestamp의 연도를 반환합니다. |

#### 메서드

|  |  |
| --- | --- |
| [`Timestamp.as_unit`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.as_unit.html#pandas.Timestamp.as_unit "(pandasref에서)")(unit[, round_ok]) | 내부 int64 표현을 주어진 단위로 변환합니다. |
| [`Timestamp.astimezone`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.astimezone.html#pandas.Timestamp.astimezone "(pandasref에서)")(tz) | 시간대 인식 Timestamp를 다른 시간대로 변환합니다. |
| [`Timestamp.ceil`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.ceil.html#pandas.Timestamp.ceil "(pandasref에서)")(freq[, ambiguous, nonexistent]) | 이 해상도로 올림한 새 Timestamp를 반환합니다. |
| [`Timestamp.combine`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.combine.html#pandas.Timestamp.combine "(pandasref에서)")(date, time) | 날짜와 시간을 하나의 Timestamp 객체로 결합합니다. |
| [`Timestamp.ctime`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.ctime.html#pandas.Timestamp.ctime "(pandasref에서)")() | Timestamp를 나타내는 ctime() 방식의 문자열을 반환합니다. |
| [`Timestamp.date`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.date.html#pandas.Timestamp.date "(pandasref에서)")() | 같은 연, 월, 일을 가진 datetime.date를 반환합니다. |
| [`Timestamp.day_name`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.day_name.html#pandas.Timestamp.day_name "(pandasref에서)")([locale]) | 지정한 로캘로 Timestamp의 요일 이름을 반환합니다. |
| [`Timestamp.dst`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.dst.html#pandas.Timestamp.dst "(pandasref에서)")() | 일광 절약 시간제(DST) 조정값을 반환합니다. |
| [`Timestamp.floor`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.floor.html#pandas.Timestamp.floor "(pandasref에서)")(freq[, ambiguous, nonexistent]) | 이 해상도로 내림한 새 Timestamp를 반환합니다. |
| [`Timestamp.fromisocalendar`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.fromisocalendar.html#pandas.Timestamp.fromisocalendar "(pandasref에서)")(year, week, day) | ISO 연도, 주 번호, 요일로 Timestamp를 생성합니다. |
| [`Timestamp.fromisoformat`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.fromisoformat.html#pandas.Timestamp.fromisoformat "(pandasref에서)")(date_string) | ISO 8601 형식의 문자열로 Timestamp를 생성합니다. |
| [`Timestamp.fromordinal`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.fromordinal.html#pandas.Timestamp.fromordinal "(pandasref에서)")(ordinal[, tz]) | 역산 그레고리력 서수로 타임스탬프를 생성합니다. |
| [`Timestamp.fromtimestamp`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.fromtimestamp.html#pandas.Timestamp.fromtimestamp "(pandasref에서)")(ts[, tz]) | POSIX 타임스탬프로 Timestamp 객체를 만듭니다. |
| [`Timestamp.isocalendar`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.isocalendar.html#pandas.Timestamp.isocalendar "(pandasref에서)")() | ISO 연도, 주 번호, 요일을 담은 네임드 튜플을 반환합니다. |
| [`Timestamp.isoformat`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.isoformat.html#pandas.Timestamp.isoformat "(pandasref에서)")([sep, timespec]) | ISO 8601에 따라 형식화한 시간을 반환합니다. |
| [`Timestamp.isoweekday`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.isoweekday.html#pandas.Timestamp.isoweekday "(pandasref에서)")() | 날짜가 나타내는 요일을 반환합니다. |
| [`Timestamp.month_name`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.month_name.html#pandas.Timestamp.month_name "(pandasref에서)")([locale]) | 지정한 로캘로 Timestamp의 월 이름을 반환합니다. |
| [`Timestamp.normalize`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.normalize.html#pandas.Timestamp.normalize "(pandasref에서)")() | tz 정보를 유지하면서 Timestamp를 자정으로 정규화합니다. |
| [`Timestamp.now`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.now.html#pandas.Timestamp.now "(pandasref에서)")([tz]) | tz 기준 현재 지역 시간을 나타내는 새 Timestamp 객체를 반환합니다. |
| [`Timestamp.replace`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.replace.html#pandas.Timestamp.replace "(pandasref에서)")([year, month, day, hour, ...]) | datetime.replace를 구현하며, 나노초를 처리합니다. |
| [`Timestamp.round`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.round.html#pandas.Timestamp.round "(pandasref에서)")(freq[, ambiguous, nonexistent]) | Timestamp를 지정한 해상도로 반올림합니다. |
| [`Timestamp.strftime`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.strftime.html#pandas.Timestamp.strftime "(pandasref에서)")(format) | Timestamp의 형식화된 문자열을 반환합니다. |
| [`Timestamp.strptime`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.strptime.html#pandas.Timestamp.strptime "(pandasref에서)")(date_string, format) | 문자열 인수를 datetime으로 변환합니다. |
| [`Timestamp.time`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.time.html#pandas.Timestamp.time "(pandasref에서)")() | 같은 시간이지만 tzinfo=None인 time 객체를 반환합니다. |
| [`Timestamp.timestamp`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.timestamp.html#pandas.Timestamp.timestamp "(pandasref에서)")() | POSIX 타임스탬프를 float로 반환합니다. |
| [`Timestamp.timetuple`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.timetuple.html#pandas.Timestamp.timetuple "(pandasref에서)")() | time.localtime()과 호환되는 시간 튜플을 반환합니다. |
| [`Timestamp.timetz`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.timetz.html#pandas.Timestamp.timetz "(pandasref에서)")() | 같은 시간과 tzinfo를 가진 time 객체를 반환합니다. |
| [`Timestamp.to_datetime64`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.to_datetime64.html#pandas.Timestamp.to_datetime64 "(pandasref에서)")() | 같은 정밀도의 NumPy datetime64 객체를 반환합니다. |
| [`Timestamp.to_numpy`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.to_numpy.html#pandas.Timestamp.to_numpy "(pandasref에서)")([dtype, copy]) | Timestamp를 NumPy datetime64로 변환합니다. |
| [`Timestamp.to_julian_date`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.to_julian_date.html#pandas.Timestamp.to_julian_date "(pandasref에서)")() | Timestamp를 율리우스일(Julian Date)로 변환합니다. |
| [`Timestamp.to_period`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.to_period.html#pandas.Timestamp.to_period "(pandasref에서)")([freq]) | 이 타임스탬프가 관측값으로 속하는 기간을 반환합니다. |
| [`Timestamp.to_pydatetime`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.to_pydatetime.html#pandas.Timestamp.to_pydatetime "(pandasref에서)")([warn]) | Timestamp 객체를 네이티브 Python datetime 객체로 변환합니다. |
| [`Timestamp.today`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.today.html#pandas.Timestamp.today "(pandasref에서)")([tz]) | 현지 시간대의 현재 시간을 반환합니다. |
| [`Timestamp.toordinal`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.toordinal.html#pandas.Timestamp.toordinal "(pandasref에서)")() | 역산 그레고리력 서수를 반환합니다. |
| [`Timestamp.tz_convert`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.tz_convert.html#pandas.Timestamp.tz_convert "(pandasref에서)")(tz) | 시간대 인식 Timestamp를 다른 시간대로 변환합니다. |
| [`Timestamp.tz_localize`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.tz_localize.html#pandas.Timestamp.tz_localize "(pandasref에서)")(tz[, ambiguous, ...]) | Timestamp에 시간대를 붙이거나 뗍니다. |
| [`Timestamp.tzname`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.tzname.html#pandas.Timestamp.tzname "(pandasref에서)")() | 시간대 이름을 반환합니다. |
| [`Timestamp.utcfromtimestamp`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.utcfromtimestamp.html#pandas.Timestamp.utcfromtimestamp "(pandasref에서)")(ts) | POSIX 타임스탬프로 시간대 인식 UTC datetime을 생성합니다. |
| [`Timestamp.utcnow`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.utcnow.html#pandas.Timestamp.utcnow "(pandasref에서)")() | (사용 중단) UTC 날짜와 시간을 나타내는 새 Timestamp를 반환합니다. |
| [`Timestamp.utcoffset`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.utcoffset.html#pandas.Timestamp.utcoffset "(pandasref에서)")() | utc 오프셋을 반환합니다. |
| [`Timestamp.utctimetuple`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.utctimetuple.html#pandas.Timestamp.utctimetuple "(pandasref에서)")() | time.localtime()과 호환되는 UTC 시간 튜플을 반환합니다. |
| [`Timestamp.weekday`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.weekday.html#pandas.Timestamp.weekday "(pandasref에서)")() | 날짜가 나타내는 요일을 반환합니다. |

타임스탬프의 모음은 [`arrays.DatetimeArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.DatetimeArray.html#pandas.arrays.DatetimeArray "(pandasref에서)")에 저장할 수 있습니다. 시간대 인식 데이터의 경우 [`arrays.DatetimeArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.DatetimeArray.html#pandas.arrays.DatetimeArray "(pandasref에서)")의 `.dtype`은 [`DatetimeTZDtype`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeTZDtype.html#pandas.DatetimeTZDtype "(pandasref에서)")입니다. 시간대 비인식 데이터의 경우 `np.dtype("datetime64[ns]")`가 사용됩니다.

데이터가 시간대 인식이면 배열의 모든 값이 같은 시간대를 가져야 합니다.

|  |  |
| --- | --- |
| [`arrays.DatetimeArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.DatetimeArray.html#pandas.arrays.DatetimeArray "(pandasref에서)")(data[, dtype, freq, copy]) | 시간대 비인식 또는 시간대 인식 datetime 데이터를 위한 pandas ExtensionArray입니다. |

|  |  |
| --- | --- |
| [`DatetimeTZDtype`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeTZDtype.html#pandas.DatetimeTZDtype "(pandasref에서)")([unit, tz]) | 시간대 인식 datetime 데이터를 위한 ExtensionDtype입니다. |

### 시간 차이

NumPy는 timedelta를 기본적으로 표현할 수 있습니다. pandas는 [`Timestamp`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.html#pandas.Timestamp "(pandasref에서)")와의 대칭을 위해 [`Timedelta`](https://pandas.pydata.org/docs/reference/api/pandas.Timedelta.html#pandas.Timedelta "(pandasref에서)")를 제공합니다. [`NaT`](https://pandas.pydata.org/docs/reference/api/pandas.NaT.html#pandas.NaT "(pandasref에서)")는 timedelta 데이터의 결측값입니다.

|  |  |
| --- | --- |
| [`Timedelta`](https://pandas.pydata.org/docs/reference/api/pandas.Timedelta.html#pandas.Timedelta "(pandasref에서)")([value, unit]) | 두 날짜 또는 시간의 차이인 지속 시간을 나타냅니다. |

#### 프로퍼티

|  |  |
| --- | --- |
| [`Timedelta.asm8`](https://pandas.pydata.org/docs/reference/api/pandas.Timedelta.asm8.html#pandas.Timedelta.asm8 "(pandasref에서)") | numpy timedelta64 배열 스칼라 뷰를 반환합니다. |
| [`Timedelta.components`](https://pandas.pydata.org/docs/reference/api/pandas.Timedelta.components.html#pandas.Timedelta.components "(pandasref에서)") | namedtuple과 비슷한 구성 요소를 반환합니다. |
| [`Timedelta.days`](https://pandas.pydata.org/docs/reference/api/pandas.Timedelta.days.html#pandas.Timedelta.days "(pandasref에서)") | timedelta의 일수를 반환합니다. |
| [`Timedelta.max`](https://pandas.pydata.org/docs/reference/api/pandas.Timedelta.max.html#pandas.Timedelta.max "(pandasref에서)") |  |
| [`Timedelta.microseconds`](https://pandas.pydata.org/docs/reference/api/pandas.Timedelta.microseconds.html#pandas.Timedelta.microseconds "(pandasref에서)") | 마이크로초 수(n)를 반환합니다. 여기서 0 <= n < 1밀리초입니다. |
| [`Timedelta.min`](https://pandas.pydata.org/docs/reference/api/pandas.Timedelta.min.html#pandas.Timedelta.min "(pandasref에서)") |  |
| [`Timedelta.nanoseconds`](https://pandas.pydata.org/docs/reference/api/pandas.Timedelta.nanoseconds.html#pandas.Timedelta.nanoseconds "(pandasref에서)") | 나노초 수(n)를 반환합니다. 여기서 0 <= n < 1마이크로초입니다. |
| [`Timedelta.resolution`](https://pandas.pydata.org/docs/reference/api/pandas.Timedelta.resolution.html#pandas.Timedelta.resolution "(pandasref에서)") |  |
| [`Timedelta.resolution_string`](https://pandas.pydata.org/docs/reference/api/pandas.Timedelta.resolution_string.html#pandas.Timedelta.resolution_string "(pandasref에서)") | timedelta의 가장 낮은 해상도를 나타내는 문자열을 반환합니다. |
| [`Timedelta.seconds`](https://pandas.pydata.org/docs/reference/api/pandas.Timedelta.seconds.html#pandas.Timedelta.seconds "(pandasref에서)") | timedelta의 시, 분, 초를 합쳐 초 단위로 반환합니다. |
| [`Timedelta.unit`](https://pandas.pydata.org/docs/reference/api/pandas.Timedelta.unit.html#pandas.Timedelta.unit "(pandasref에서)") | Timedelta 객체의 단위를 반환합니다. |
| [`Timedelta.value`](https://pandas.pydata.org/docs/reference/api/pandas.Timedelta.value.html#pandas.Timedelta.value "(pandasref에서)") | Timedelta 객체의 값을 나노초 단위로 반환합니다. |
| [`Timedelta.view`](https://pandas.pydata.org/docs/reference/api/pandas.Timedelta.view.html#pandas.Timedelta.view "(pandasref에서)")(dtype) | 배열 뷰 호환성을 위한 메서드입니다. |

#### 메서드

|  |  |
| --- | --- |
| [`Timedelta.as_unit`](https://pandas.pydata.org/docs/reference/api/pandas.Timedelta.as_unit.html#pandas.Timedelta.as_unit "(pandasref에서)")(unit[, round_ok]) | 내부 int64 표현을 주어진 단위로 변환합니다. |
| [`Timedelta.ceil`](https://pandas.pydata.org/docs/reference/api/pandas.Timedelta.ceil.html#pandas.Timedelta.ceil "(pandasref에서)")(freq) | 이 해상도로 올림한 새 Timedelta를 반환합니다. |
| [`Timedelta.floor`](https://pandas.pydata.org/docs/reference/api/pandas.Timedelta.floor.html#pandas.Timedelta.floor "(pandasref에서)")(freq) | 이 해상도로 내림한 새 Timedelta를 반환합니다. |
| [`Timedelta.isoformat`](https://pandas.pydata.org/docs/reference/api/pandas.Timedelta.isoformat.html#pandas.Timedelta.isoformat "(pandasref에서)")() | Timedelta를 ISO 8601 Duration 형식으로 나타냅니다. |
| [`Timedelta.round`](https://pandas.pydata.org/docs/reference/api/pandas.Timedelta.round.html#pandas.Timedelta.round "(pandasref에서)")(freq) | Timedelta를 지정한 해상도로 반올림합니다. |
| [`Timedelta.to_pytimedelta`](https://pandas.pydata.org/docs/reference/api/pandas.Timedelta.to_pytimedelta.html#pandas.Timedelta.to_pytimedelta "(pandasref에서)")() | pandas Timedelta 객체를 python `datetime.timedelta` 객체로 변환합니다. |
| [`Timedelta.to_timedelta64`](https://pandas.pydata.org/docs/reference/api/pandas.Timedelta.to_timedelta64.html#pandas.Timedelta.to_timedelta64 "(pandasref에서)")() | 'ns' 정밀도의 numpy.timedelta64 객체를 반환합니다. |
| [`Timedelta.to_numpy`](https://pandas.pydata.org/docs/reference/api/pandas.Timedelta.to_numpy.html#pandas.Timedelta.to_numpy "(pandasref에서)")([dtype, copy]) | Timedelta를 NumPy timedelta64로 변환합니다. |
| [`Timedelta.total_seconds`](https://pandas.pydata.org/docs/reference/api/pandas.Timedelta.total_seconds.html#pandas.Timedelta.total_seconds "(pandasref에서)")() | 지속 시간의 총 초 수입니다. |

[`Timedelta`](https://pandas.pydata.org/docs/reference/api/pandas.Timedelta.html#pandas.Timedelta "(pandasref에서)")의 모음은 `TimedeltaArray`에 저장할 수 있습니다.

|  |  |
| --- | --- |
| [`arrays.TimedeltaArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.TimedeltaArray.html#pandas.arrays.TimedeltaArray "(pandasref에서)")(data[, dtype, freq, copy]) | timedelta 데이터를 위한 pandas ExtensionArray입니다. |

### 기간

pandas는 시간 범위를 [`Period`](https://pandas.pydata.org/docs/reference/api/pandas.Period.html#pandas.Period "(pandasref에서)") 객체로 나타냅니다.

### Period

|  |  |
| --- | --- |
| [`Period`](https://pandas.pydata.org/docs/reference/api/pandas.Period.html#pandas.Period "(pandasref에서)")([value, freq, ordinal, year, month, ...]) | 시간의 한 기간을 나타냅니다. |

#### 프로퍼티

|  |  |
| --- | --- |
| [`Period.day`](https://pandas.pydata.org/docs/reference/api/pandas.Period.day.html#pandas.Period.day "(pandasref에서)") | Period가 속하는 날이 그 달의 며칠인지 가져옵니다. |
| [`Period.dayofweek`](https://pandas.pydata.org/docs/reference/api/pandas.Period.dayofweek.html#pandas.Period.dayofweek "(pandasref에서)") | (사용 중단) 요일을 반환합니다. |
| [`Period.day_of_week`](https://pandas.pydata.org/docs/reference/api/pandas.Period.day_of_week.html#pandas.Period.day_of_week "(pandasref에서)") | 기간이 속하는 요일입니다. 월요일=0, 일요일=6입니다. |
| [`Period.dayofyear`](https://pandas.pydata.org/docs/reference/api/pandas.Period.dayofyear.html#pandas.Period.dayofyear "(pandasref에서)") | (사용 중단) 연중 일수(day of the year)를 반환합니다. |
| [`Period.day_of_year`](https://pandas.pydata.org/docs/reference/api/pandas.Period.day_of_year.html#pandas.Period.day_of_year "(pandasref에서)") | 연중 일수(day of the year)를 반환합니다. |
| [`Period.days_in_month`](https://pandas.pydata.org/docs/reference/api/pandas.Period.days_in_month.html#pandas.Period.days_in_month "(pandasref에서)") | 이 기간이 속하는 달의 총일수를 가져옵니다. |
| [`Period.daysinmonth`](https://pandas.pydata.org/docs/reference/api/pandas.Period.daysinmonth.html#pandas.Period.daysinmonth "(pandasref에서)") | (사용 중단) 이 기간이 속하는 달의 총일수를 가져옵니다. |
| [`Period.end_time`](https://pandas.pydata.org/docs/reference/api/pandas.Period.end_time.html#pandas.Period.end_time "(pandasref에서)") | 기간의 끝에 해당하는 Timestamp를 가져옵니다. |
| [`Period.freq`](https://pandas.pydata.org/docs/reference/api/pandas.Period.freq.html#pandas.Period.freq "(pandasref에서)") | 이 Period의 빈도 객체를 반환합니다. |
| [`Period.freqstr`](https://pandas.pydata.org/docs/reference/api/pandas.Period.freqstr.html#pandas.Period.freqstr "(pandasref에서)") | 빈도의 문자열 표현을 반환합니다. |
| [`Period.hour`](https://pandas.pydata.org/docs/reference/api/pandas.Period.hour.html#pandas.Period.hour "(pandasref에서)") | Period의 일 구성 요소에서 시를 가져옵니다. |
| [`Period.is_leap_year`](https://pandas.pydata.org/docs/reference/api/pandas.Period.is_leap_year.html#pandas.Period.is_leap_year "(pandasref에서)") | 기간의 연도가 윤년이면 True를 반환합니다. |
| [`Period.minute`](https://pandas.pydata.org/docs/reference/api/pandas.Period.minute.html#pandas.Period.minute "(pandasref에서)") | Period의 시 구성 요소에서 분을 가져옵니다. |
| [`Period.month`](https://pandas.pydata.org/docs/reference/api/pandas.Period.month.html#pandas.Period.month "(pandasref에서)") | 이 Period가 속하는 월을 반환합니다. |
| [`Period.ordinal`](https://pandas.pydata.org/docs/reference/api/pandas.Period.ordinal.html#pandas.Period.ordinal "(pandasref에서)") | 이 Period의 정수 서수를 반환합니다. |
| [`Period.quarter`](https://pandas.pydata.org/docs/reference/api/pandas.Period.quarter.html#pandas.Period.quarter "(pandasref에서)") | 이 Period가 속하는 분기를 반환합니다. |
| [`Period.qyear`](https://pandas.pydata.org/docs/reference/api/pandas.Period.qyear.html#pandas.Period.qyear "(pandasref에서)") | 시작 분기에 따라 Period가 속하는 회계 연도입니다. |
| [`Period.second`](https://pandas.pydata.org/docs/reference/api/pandas.Period.second.html#pandas.Period.second "(pandasref에서)") | Period의 초 구성 요소를 가져옵니다. |
| [`Period.start_time`](https://pandas.pydata.org/docs/reference/api/pandas.Period.start_time.html#pandas.Period.start_time "(pandasref에서)") | 기간의 시작에 해당하는 Timestamp를 가져옵니다. |
| [`Period.week`](https://pandas.pydata.org/docs/reference/api/pandas.Period.week.html#pandas.Period.week "(pandasref에서)") | 주어진 Period의 연중 주 번호를 가져옵니다. |
| [`Period.weekday`](https://pandas.pydata.org/docs/reference/api/pandas.Period.weekday.html#pandas.Period.weekday "(pandasref에서)") | 기간이 속하는 요일입니다. 월요일=0, 일요일=6입니다. |
| [`Period.weekofyear`](https://pandas.pydata.org/docs/reference/api/pandas.Period.weekofyear.html#pandas.Period.weekofyear "(pandasref에서)") | 주어진 Period의 연중 주 번호를 가져옵니다. |
| [`Period.year`](https://pandas.pydata.org/docs/reference/api/pandas.Period.year.html#pandas.Period.year "(pandasref에서)") | 이 Period가 속하는 연도를 반환합니다. |

#### 메서드

|  |  |
| --- | --- |
| [`Period.asfreq`](https://pandas.pydata.org/docs/reference/api/pandas.Period.asfreq.html#pandas.Period.asfreq "(pandasref에서)")(freq[, how]) | Period를 구간의 시작 또는 끝에서 원하는 빈도로 변환합니다. |
| [`Period.now`](https://pandas.pydata.org/docs/reference/api/pandas.Period.now.html#pandas.Period.now "(pandasref에서)")(freq) | 현재 날짜의 기간을 반환합니다. |
| [`Period.strftime`](https://pandas.pydata.org/docs/reference/api/pandas.Period.strftime.html#pandas.Period.strftime "(pandasref에서)")(fmt) | (사용 중단) [`Period`](https://pandas.pydata.org/docs/reference/api/pandas.Period.html#pandas.Period "(pandasref에서)")의 형식화된 문자열 표현을 반환합니다. |
| [`Period.to_timestamp`](https://pandas.pydata.org/docs/reference/api/pandas.Period.to_timestamp.html#pandas.Period.to_timestamp "(pandasref에서)")([freq, how]) | Period의 Timestamp 표현을 반환합니다. |

[`Period`](https://pandas.pydata.org/docs/reference/api/pandas.Period.html#pandas.Period "(pandasref에서)")의 모음은 [`arrays.PeriodArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.PeriodArray.html#pandas.arrays.PeriodArray "(pandasref에서)")에 저장할 수 있습니다. [`arrays.PeriodArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.PeriodArray.html#pandas.arrays.PeriodArray "(pandasref에서)")의 모든 기간은 같은 `freq`를 가져야 합니다.

|  |  |
| --- | --- |
| [`arrays.PeriodArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.PeriodArray.html#pandas.arrays.PeriodArray "(pandasref에서)")(values[, dtype, copy]) | Period 데이터를 저장하기 위한 pandas ExtensionArray입니다. |

|  |  |
| --- | --- |
| [`PeriodDtype`](https://pandas.pydata.org/docs/reference/api/pandas.PeriodDtype.html#pandas.PeriodDtype "(pandasref에서)")(freq) | Period 데이터를 위한 ExtensionDtype입니다. |

### 구간

임의의 구간은 [`Interval`](https://pandas.pydata.org/docs/reference/api/pandas.Interval.html#pandas.Interval "(pandasref에서)") 객체로 나타낼 수 있습니다.

|  |  |
| --- | --- |
| [`Interval`](https://pandas.pydata.org/docs/reference/api/pandas.Interval.html#pandas.Interval "(pandasref에서)") | 경계가 있는 슬라이스와 비슷한 구간인 Interval을 구현하는 불변 객체입니다. |

#### 프로퍼티

|  |  |
| --- | --- |
| [`Interval.closed`](https://pandas.pydata.org/docs/reference/api/pandas.Interval.closed.html#pandas.Interval.closed "(pandasref에서)") | 구간에서 경계를 포함하는 쪽을 설명하는 문자열입니다. |
| [`Interval.closed_left`](https://pandas.pydata.org/docs/reference/api/pandas.Interval.closed_left.html#pandas.Interval.closed_left "(pandasref에서)") | 구간이 왼쪽에서 닫혀 있는지 확인합니다. |
| [`Interval.closed_right`](https://pandas.pydata.org/docs/reference/api/pandas.Interval.closed_right.html#pandas.Interval.closed_right "(pandasref에서)") | 구간이 오른쪽에서 닫혀 있는지 확인합니다. |
| [`Interval.is_empty`](https://pandas.pydata.org/docs/reference/api/pandas.Interval.is_empty.html#pandas.Interval.is_empty "(pandasref에서)") | 구간이 비어 있는지, 즉 아무 점도 포함하지 않는지를 나타냅니다. |
| [`Interval.left`](https://pandas.pydata.org/docs/reference/api/pandas.Interval.left.html#pandas.Interval.left "(pandasref에서)") | 구간의 왼쪽 경계입니다. |
| [`Interval.length`](https://pandas.pydata.org/docs/reference/api/pandas.Interval.length.html#pandas.Interval.length "(pandasref에서)") | Interval의 길이를 반환합니다. |
| [`Interval.mid`](https://pandas.pydata.org/docs/reference/api/pandas.Interval.mid.html#pandas.Interval.mid "(pandasref에서)") | Interval의 중간점을 반환합니다. |
| [`Interval.open_left`](https://pandas.pydata.org/docs/reference/api/pandas.Interval.open_left.html#pandas.Interval.open_left "(pandasref에서)") | 구간이 왼쪽에서 열려 있는지 확인합니다. |
| [`Interval.open_right`](https://pandas.pydata.org/docs/reference/api/pandas.Interval.open_right.html#pandas.Interval.open_right "(pandasref에서)") | 구간이 오른쪽에서 열려 있는지 확인합니다. |
| [`Interval.overlaps`](https://pandas.pydata.org/docs/reference/api/pandas.Interval.overlaps.html#pandas.Interval.overlaps "(pandasref에서)")(other) | 두 Interval 객체가 겹치는지 확인합니다. |
| [`Interval.right`](https://pandas.pydata.org/docs/reference/api/pandas.Interval.right.html#pandas.Interval.right "(pandasref에서)") | 구간의 오른쪽 경계입니다. |

구간의 모음은 [`arrays.IntervalArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.IntervalArray.html#pandas.arrays.IntervalArray "(pandasref에서)")에 저장할 수 있습니다.

|  |  |
| --- | --- |
| [`arrays.IntervalArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.IntervalArray.html#pandas.arrays.IntervalArray "(pandasref에서)")(data[, closed, dtype, ...]) | 같은 쪽에서 닫힌 구간 데이터를 위한 pandas 배열입니다. |

|  |  |
| --- | --- |
| [`IntervalDtype`](https://pandas.pydata.org/docs/reference/api/pandas.IntervalDtype.html#pandas.IntervalDtype "(pandasref에서)")([subtype, closed]) | Interval 데이터를 위한 ExtensionDtype입니다. |

### 널 허용 정수

[`numpy.ndarray`](https://numpy.org/doc/stable/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)")는 결측값이 있는 정수 데이터를 기본적으로 표현할 수 없습니다. pandas는 [`arrays.IntegerArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.IntegerArray.html#pandas.arrays.IntegerArray "(pandasref에서)")를 통해 이를 제공합니다.

|  |  |
| --- | --- |
| [`arrays.IntegerArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.IntegerArray.html#pandas.arrays.IntegerArray "(pandasref에서)")(values, mask[, copy]) | 정수(결측 가능) 값의 배열입니다. |

|  |  |
| --- | --- |
| [`Int8Dtype`](https://pandas.pydata.org/docs/reference/api/pandas.Int8Dtype.html#pandas.Int8Dtype "(pandasref에서)")() | int8 정수 데이터를 위한 ExtensionDtype입니다. |
| [`Int16Dtype`](https://pandas.pydata.org/docs/reference/api/pandas.Int16Dtype.html#pandas.Int16Dtype "(pandasref에서)")() | int16 정수 데이터를 위한 ExtensionDtype입니다. |
| [`Int32Dtype`](https://pandas.pydata.org/docs/reference/api/pandas.Int32Dtype.html#pandas.Int32Dtype "(pandasref에서)")() | int32 정수 데이터를 위한 ExtensionDtype입니다. |
| [`Int64Dtype`](https://pandas.pydata.org/docs/reference/api/pandas.Int64Dtype.html#pandas.Int64Dtype "(pandasref에서)")() | int64 정수 데이터를 위한 ExtensionDtype입니다. |
| [`UInt8Dtype`](https://pandas.pydata.org/docs/reference/api/pandas.UInt8Dtype.html#pandas.UInt8Dtype "(pandasref에서)")() | uint8 정수 데이터를 위한 ExtensionDtype입니다. |
| [`UInt16Dtype`](https://pandas.pydata.org/docs/reference/api/pandas.UInt16Dtype.html#pandas.UInt16Dtype "(pandasref에서)")() | uint16 정수 데이터를 위한 ExtensionDtype입니다. |
| [`UInt32Dtype`](https://pandas.pydata.org/docs/reference/api/pandas.UInt32Dtype.html#pandas.UInt32Dtype "(pandasref에서)")() | uint32 정수 데이터를 위한 ExtensionDtype입니다. |
| [`UInt64Dtype`](https://pandas.pydata.org/docs/reference/api/pandas.UInt64Dtype.html#pandas.UInt64Dtype "(pandasref에서)")() | uint64 정수 데이터를 위한 ExtensionDtype입니다. |

### 널 허용 부동소수점

|  |  |
| --- | --- |
| [`arrays.FloatingArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.FloatingArray.html#pandas.arrays.FloatingArray "(pandasref에서)")(values, mask[, copy]) | 부동소수점(결측 가능) 값의 배열입니다. |

|  |  |
| --- | --- |
| [`Float32Dtype`](https://pandas.pydata.org/docs/reference/api/pandas.Float32Dtype.html#pandas.Float32Dtype "(pandasref에서)")() | float32 데이터를 위한 ExtensionDtype입니다. |
| [`Float64Dtype`](https://pandas.pydata.org/docs/reference/api/pandas.Float64Dtype.html#pandas.Float64Dtype "(pandasref에서)")() | float64 데이터를 위한 ExtensionDtype입니다. |

### 범주형

pandas는 제한되고 고정된 값의 집합만 가질 수 있는 데이터를 표현하기 위한 사용자 정의 데이터 타입을 정의합니다. [`Categorical`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.html#pandas.Categorical "(pandasref에서)")의 dtype은 [`CategoricalDtype`](https://pandas.pydata.org/docs/reference/api/pandas.CategoricalDtype.html#pandas.CategoricalDtype "(pandasref에서)")으로 기술할 수 있습니다.

|  |  |
| --- | --- |
| [`CategoricalDtype`](https://pandas.pydata.org/docs/reference/api/pandas.CategoricalDtype.html#pandas.CategoricalDtype "(pandasref에서)")([categories, ordered]) | 범주와 순서 여부를 가진 범주형 데이터를 위한 타입입니다. |

|  |  |
| --- | --- |
| [`CategoricalDtype.categories`](https://pandas.pydata.org/docs/reference/api/pandas.CategoricalDtype.categories.html#pandas.CategoricalDtype.categories "(pandasref에서)") | 허용되는 고유한 범주를 담은 `Index`입니다. |
| [`CategoricalDtype.ordered`](https://pandas.pydata.org/docs/reference/api/pandas.CategoricalDtype.ordered.html#pandas.CategoricalDtype.ordered "(pandasref에서)") | 범주에 순서 관계가 있는지를 나타냅니다. |

범주형 데이터는 [`pandas.Categorical`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.html#pandas.Categorical "(pandasref에서)")에 저장할 수 있습니다.

|  |  |
| --- | --- |
| [`Categorical`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.html#pandas.Categorical "(pandasref에서)")(values[, categories, ordered, ...]) | 고전적인 R / S-plus 방식으로 범주형 변수를 나타냅니다. |

범주와 정수 코드가 이미 있을 때는 대체 생성자인 [`Categorical.from_codes()`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.from_codes.html#pandas.Categorical.from_codes "(pandasref에서)")를 사용할 수 있습니다.

|  |  |
| --- | --- |
| [`Categorical.from_codes`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.from_codes.html#pandas.Categorical.from_codes "(pandasref에서)")(codes[, categories, ...]) | 코드와 범주 또는 dtype으로 Categorical 타입을 만듭니다. |

dtype 정보는 [`Categorical`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.html#pandas.Categorical "(pandasref에서)")에서 확인할 수 있습니다

|  |  |
| --- | --- |
| [`Categorical.dtype`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.dtype.html#pandas.Categorical.dtype "(pandasref에서)") | 이 인스턴스의 `CategoricalDtype`입니다. |
| [`Categorical.categories`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.categories.html#pandas.Categorical.categories "(pandasref에서)") | 이 범주형의 범주입니다. |
| [`Categorical.ordered`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.ordered.html#pandas.Categorical.ordered "(pandasref에서)") | 범주에 순서 관계가 있는지를 나타냅니다. |
| [`Categorical.codes`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.codes.html#pandas.Categorical.codes "(pandasref에서)") | 이 범주형 인덱스의 범주 코드입니다. |

`np.asarray(categorical)`은 배열 인터페이스를 구현하여 동작합니다. 이는 [`Categorical`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.html#pandas.Categorical "(pandasref에서)")을 다시 NumPy 배열로 변환하므로 범주와 순서 정보가 보존되지 않는다는 점에 유의하세요!

|  |  |
| --- | --- |
| [`Categorical.__array__`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.__array__.html#pandas.Categorical.__array__ "(pandasref에서)")([dtype, copy]) | numpy 배열 인터페이스입니다. |

[`Categorical`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.html#pandas.Categorical "(pandasref에서)")은 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")나 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에 저장할 수 있습니다. dtype이 `category`인 Series를 만들려면 `cat = s.astype(dtype)` 또는 `Series(..., dtype=dtype)`를 사용합니다. 여기서 `dtype`은 다음 중 하나입니다

- 문자열 `'category'`
- [`CategoricalDtype`](https://pandas.pydata.org/docs/reference/api/pandas.CategoricalDtype.html#pandas.CategoricalDtype "(pandasref에서)")의 인스턴스.

[`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")의 dtype이 [`CategoricalDtype`](https://pandas.pydata.org/docs/reference/api/pandas.CategoricalDtype.html#pandas.CategoricalDtype "(pandasref에서)")이면 `Series.cat`을 사용해 범주형 데이터를 변경할 수 있습니다. 자세한 내용은 [범주형 접근자](series.md#api-series-cat)을 참고하세요.

[`Categorical`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.html#pandas.Categorical "(pandasref에서)")에서는 더 많은 메서드를 사용할 수 있습니다.

|  |  |
| --- | --- |
| [`Categorical.as_ordered`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.as_ordered.html#pandas.Categorical.as_ordered "(pandasref에서)")() | Categorical을 순서가 있는 것으로 설정합니다. |
| [`Categorical.as_unordered`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.as_unordered.html#pandas.Categorical.as_unordered "(pandasref에서)")() | Categorical을 순서가 없는 것으로 설정합니다. |
| [`Categorical.set_categories`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.set_categories.html#pandas.Categorical.set_categories "(pandasref에서)")(new_categories[, ...]) | 범주를 지정한 새 범주로 설정합니다. |
| [`Categorical.rename_categories`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.rename_categories.html#pandas.Categorical.rename_categories "(pandasref에서)")(new_categories) | 범주의 이름을 바꿉니다. |
| [`Categorical.reorder_categories`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.reorder_categories.html#pandas.Categorical.reorder_categories "(pandasref에서)")(new_categories) | new_categories에 지정된 대로 범주의 순서를 바꿉니다. |
| [`Categorical.add_categories`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.add_categories.html#pandas.Categorical.add_categories "(pandasref에서)")(new_categories) | 새 범주를 추가합니다. |
| [`Categorical.remove_categories`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.remove_categories.html#pandas.Categorical.remove_categories "(pandasref에서)")(removals) | 지정한 범주를 제거합니다. |
| [`Categorical.remove_unused_categories`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.remove_unused_categories.html#pandas.Categorical.remove_unused_categories "(pandasref에서)")() | 사용되지 않는 범주를 제거합니다. |
| [`Categorical.map`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.map.html#pandas.Categorical.map "(pandasref에서)")(mapper[, na_action]) | 입력 매핑이나 함수를 사용해 범주를 매핑합니다. |

### 희소

하나의 값이 여러 번 반복되는 데이터(예: `0` 또는 `NaN`)는 [`arrays.SparseArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.SparseArray.html#pandas.arrays.SparseArray "(pandasref에서)")로 효율적으로 저장할 수 있습니다.

|  |  |
| --- | --- |
| [`arrays.SparseArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.SparseArray.html#pandas.arrays.SparseArray "(pandasref에서)")(data[, sparse_index, ...]) | 희소 데이터를 저장하기 위한 ExtensionArray입니다. |

|  |  |
| --- | --- |
| [`SparseDtype`](https://pandas.pydata.org/docs/reference/api/pandas.SparseDtype.html#pandas.SparseDtype "(pandasref에서)")([dtype, fill_value]) | `SparseArray`에 저장된 데이터를 위한 dtype입니다. |

[`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")에 희소 값이 있으면 `Series.sparse` 접근자를 사용해 희소 전용 어트리뷰트와 메서드에 접근할 수 있습니다. 자세한 내용은 [희소 접근자](series.md#api-series-sparse)와 [사용자 가이드](../user_guide/sparse.md#sparse)를 참고하세요.

### 문자열

유효한 각 요소가 문자열이거나 결측값인 텍스트 데이터로 작업할 때는 [`StringDtype`](https://pandas.pydata.org/docs/reference/api/pandas.StringDtype.html#pandas.StringDtype "(pandasref에서)")(별칭 `"string"`)을 사용하는 것을 권장합니다.

|  |  |
| --- | --- |
| [`arrays.StringArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.StringArray.html#pandas.arrays.StringArray "(pandasref에서)")(values, *[, dtype, copy]) | 문자열 데이터를 위한 확장 배열입니다. |
| [`arrays.ArrowStringArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.ArrowStringArray.html#pandas.arrays.ArrowStringArray "(pandasref에서)")(values, *[, dtype]) | `pyarrow.ChunkedArray`에 담긴 문자열 데이터를 위한 확장 배열입니다. |

|  |  |
| --- | --- |
| [`StringDtype`](https://pandas.pydata.org/docs/reference/api/pandas.StringDtype.html#pandas.StringDtype "(pandasref에서)")([storage, na_value]) | 문자열 데이터를 위한 확장 dtype입니다. |

`Series.str` 접근자는 [`arrays.StringArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.StringArray.html#pandas.arrays.StringArray "(pandasref에서)")를 기반으로 하는 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")에서 사용할 수 있습니다. 자세한 내용은 [문자열 처리](series.md#api-series-str)을 참고하세요.

### 널 허용 불리언

불리언 dtype(별칭 `"boolean"`)은 결측값이 있는 불리언 데이터(`True`, `False`)를 저장할 수 있게 해 줍니다. 이는 bool [`numpy.ndarray`](https://numpy.org/doc/stable/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)")로는 불가능합니다.

|  |  |
| --- | --- |
| [`arrays.BooleanArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.BooleanArray.html#pandas.arrays.BooleanArray "(pandasref에서)")(values, mask[, copy]) | 결측값이 있는 불리언(True/False) 데이터의 배열입니다. |

|  |  |
| --- | --- |
| [`BooleanDtype`](https://pandas.pydata.org/docs/reference/api/pandas.BooleanDtype.html#pandas.BooleanDtype "(pandasref에서)")() | 불리언 데이터를 위한 확장 dtype입니다. |

## 유틸리티

### 생성자

|  |  |
| --- | --- |
| [`api.types.union_categoricals`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.union_categoricals.html#pandas.api.types.union_categoricals "(pandasref에서)")(to_union[, ...]) | Categorical과 유사한 객체들의 리스트형을 결합하고 범주를 합집합으로 만듭니다. |
| [`api.types.infer_dtype`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.infer_dtype.html#pandas.api.types.infer_dtype "(pandasref에서)")(value[, skipna]) | 리스트형 입력에 있는 요소들의 타입을 나타내는 문자열 레이블을 반환합니다. |
| [`api.types.pandas_dtype`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.pandas_dtype.html#pandas.api.types.pandas_dtype "(pandasref에서)")(dtype) | 입력을 pandas 전용 dtype 객체나 numpy dtype 객체로 변환합니다. |

#### 데이터 타입 검사

|  |  |
| --- | --- |
| [`api.types.is_any_real_numeric_dtype`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.is_any_real_numeric_dtype.html#pandas.api.types.is_any_real_numeric_dtype "(pandasref에서)")(arr_or_dtype) | 제공된 배열이나 dtype이 실수 dtype인지 확인합니다. |
| [`api.types.is_bool_dtype`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.is_bool_dtype.html#pandas.api.types.is_bool_dtype "(pandasref에서)")(arr_or_dtype) | 제공된 배열이나 dtype이 불리언 dtype인지 확인합니다. |
| [`api.types.is_categorical_dtype`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.is_categorical_dtype.html#pandas.api.types.is_categorical_dtype "(pandasref에서)")(arr_or_dtype) | (사용 중단) 배열형 객체나 dtype이 Categorical dtype인지 확인합니다. |
| [`api.types.is_complex_dtype`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.is_complex_dtype.html#pandas.api.types.is_complex_dtype "(pandasref에서)")(arr_or_dtype) | 제공된 배열이나 dtype이 복소수 dtype인지 확인합니다. |
| [`api.types.is_datetime64_any_dtype`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.is_datetime64_any_dtype.html#pandas.api.types.is_datetime64_any_dtype "(pandasref에서)")(arr_or_dtype) | 제공된 배열이나 dtype이 datetime64 dtype인지 확인합니다. |
| [`api.types.is_datetime64_dtype`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.is_datetime64_dtype.html#pandas.api.types.is_datetime64_dtype "(pandasref에서)")(arr_or_dtype) | 배열형 객체나 dtype이 datetime64 dtype인지 확인합니다. |
| [`api.types.is_datetime64_ns_dtype`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.is_datetime64_ns_dtype.html#pandas.api.types.is_datetime64_ns_dtype "(pandasref에서)")(arr_or_dtype) | 제공된 배열이나 dtype이 datetime64[ns] dtype인지 확인합니다. |
| [`api.types.is_datetime64tz_dtype`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.is_datetime64tz_dtype.html#pandas.api.types.is_datetime64tz_dtype "(pandasref에서)")(arr_or_dtype) | (사용 중단) 배열형 객체나 dtype이 DatetimeTZDtype dtype인지 확인합니다. |
| [`api.types.is_dtype_equal`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.is_dtype_equal.html#pandas.api.types.is_dtype_equal "(pandasref에서)")(source, target) | 두 dtype이 같은지 확인합니다. |
| [`api.types.is_extension_array_dtype`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.is_extension_array_dtype.html#pandas.api.types.is_extension_array_dtype "(pandasref에서)")(arr_or_dtype) | 객체가 pandas 확장 배열 타입인지 확인합니다. |
| [`api.types.is_float_dtype`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.is_float_dtype.html#pandas.api.types.is_float_dtype "(pandasref에서)")(arr_or_dtype) | 제공된 배열이나 dtype이 부동소수점 dtype인지 확인합니다. |
| [`api.types.is_int64_dtype`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.is_int64_dtype.html#pandas.api.types.is_int64_dtype "(pandasref에서)")(arr_or_dtype) | (사용 중단) 제공된 배열이나 dtype이 int64 dtype인지 확인합니다. |
| [`api.types.is_integer_dtype`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.is_integer_dtype.html#pandas.api.types.is_integer_dtype "(pandasref에서)")(arr_or_dtype) | 제공된 배열이나 dtype이 정수 dtype인지 확인합니다. |
| [`api.types.is_interval_dtype`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.is_interval_dtype.html#pandas.api.types.is_interval_dtype "(pandasref에서)")(arr_or_dtype) | (사용 중단) 배열형 객체나 dtype이 Interval dtype인지 확인합니다. |
| [`api.types.is_numeric_dtype`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.is_numeric_dtype.html#pandas.api.types.is_numeric_dtype "(pandasref에서)")(arr_or_dtype) | 제공된 배열이나 dtype이 숫자 dtype인지 확인합니다. |
| [`api.types.is_object_dtype`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.is_object_dtype.html#pandas.api.types.is_object_dtype "(pandasref에서)")(arr_or_dtype) | 배열형 객체나 dtype이 object dtype인지 확인합니다. |
| [`api.types.is_period_dtype`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.is_period_dtype.html#pandas.api.types.is_period_dtype "(pandasref에서)")(arr_or_dtype) | (사용 중단) 배열형 객체나 dtype이 Period dtype인지 확인합니다. |
| [`api.types.is_signed_integer_dtype`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.is_signed_integer_dtype.html#pandas.api.types.is_signed_integer_dtype "(pandasref에서)")(arr_or_dtype) | 제공된 배열이나 dtype이 부호 있는 정수 dtype인지 확인합니다. |
| [`api.types.is_string_dtype`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.is_string_dtype.html#pandas.api.types.is_string_dtype "(pandasref에서)")(arr_or_dtype) | 제공된 배열이나 dtype이 문자열 dtype인지 확인합니다. |
| [`api.types.is_timedelta64_dtype`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.is_timedelta64_dtype.html#pandas.api.types.is_timedelta64_dtype "(pandasref에서)")(arr_or_dtype) | 배열형 객체나 dtype이 timedelta64 dtype인지 확인합니다. |
| [`api.types.is_timedelta64_ns_dtype`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.is_timedelta64_ns_dtype.html#pandas.api.types.is_timedelta64_ns_dtype "(pandasref에서)")(arr_or_dtype) | 제공된 배열이나 dtype이 timedelta64[ns] dtype인지 확인합니다. |
| [`api.types.is_unsigned_integer_dtype`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.is_unsigned_integer_dtype.html#pandas.api.types.is_unsigned_integer_dtype "(pandasref에서)")(arr_or_dtype) | 제공된 배열이나 dtype이 부호 없는 정수 dtype인지 확인합니다. |
| [`api.types.is_sparse`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.is_sparse.html#pandas.api.types.is_sparse "(pandasref에서)")(arr) | (사용 중단) 배열형 객체가 1차원 pandas 희소 배열인지 확인합니다. |

#### 이터러블 검사

|  |  |
| --- | --- |
| [`api.types.is_dict_like`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.is_dict_like.html#pandas.api.types.is_dict_like "(pandasref에서)")(obj) | 객체가 딕셔너리형인지 확인합니다. |
| [`api.types.is_file_like`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.is_file_like.html#pandas.api.types.is_file_like "(pandasref에서)")(obj) | 객체가 파일류 객체인지 확인합니다. |
| [`api.types.is_list_like`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.is_list_like.html#pandas.api.types.is_list_like "(pandasref에서)")(obj[, allow_sets]) | 객체가 리스트형인지 확인합니다. |
| [`api.types.is_named_tuple`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.is_named_tuple.html#pandas.api.types.is_named_tuple "(pandasref에서)")(obj) | 객체가 네임드 튜플인지 확인합니다. |
| [`api.types.is_iterator`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.is_iterator.html#pandas.api.types.is_iterator "(pandasref에서)")(obj) | 객체가 이터레이터인지 확인합니다. |

#### 스칼라 검사

|  |  |
| --- | --- |
| [`api.types.is_bool`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.is_bool.html#pandas.api.types.is_bool "(pandasref에서)")(obj) | 주어진 객체가 불리언이면 True를 반환합니다. |
| [`api.types.is_complex`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.is_complex.html#pandas.api.types.is_complex "(pandasref에서)")(obj) | 주어진 객체가 복소수이면 True를 반환합니다. |
| [`api.types.is_float`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.is_float.html#pandas.api.types.is_float "(pandasref에서)")(obj) | 주어진 객체가 float이면 True를 반환합니다. |
| [`api.types.is_hashable`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.is_hashable.html#pandas.api.types.is_hashable "(pandasref에서)")(obj[, allow_slice]) | hash(obj)가 성공하면 True, 그렇지 않으면 False를 반환합니다. |
| [`api.types.is_integer`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.is_integer.html#pandas.api.types.is_integer "(pandasref에서)")(obj) | 주어진 객체가 정수이면 True를 반환합니다. |
| [`api.types.is_number`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.is_number.html#pandas.api.types.is_number "(pandasref에서)")(obj) | 객체가 숫자인지 확인합니다. |
| [`api.types.is_re`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.is_re.html#pandas.api.types.is_re "(pandasref에서)")(obj) | 객체가 정규식 패턴 인스턴스인지 확인합니다. |
| [`api.types.is_re_compilable`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.is_re_compilable.html#pandas.api.types.is_re_compilable "(pandasref에서)")(obj) | 객체를 정규식 패턴 인스턴스로 컴파일할 수 있는지 확인합니다. |
| [`api.types.is_scalar`](https://pandas.pydata.org/docs/reference/api/pandas.api.types.is_scalar.html#pandas.api.types.is_scalar "(pandasref에서)")(val) | 주어진 객체가 스칼라이면 True를 반환합니다. |
