<!-- 원문: https://pandas.pydata.org/docs/reference/offset_frequency.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 날짜 오프셋

## BaseOffset

|  |  |
| --- | --- |
| [`BaseOffset`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BaseOffset.html#pandas.tseries.offsets.BaseOffset "(pandasref에서)") | 모든 pandas 날짜 오프셋의 기본 클래스입니다. |

### 프로퍼티

|  |  |
| --- | --- |
| [`BaseOffset.freqstr`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BaseOffset.freqstr.html#pandas.tseries.offsets.BaseOffset.freqstr "(pandasref에서)") | 빈도를 나타내는 문자열을 반환합니다. |
| [`BaseOffset.kwds`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BaseOffset.kwds.html#pandas.tseries.offsets.BaseOffset.kwds "(pandasref에서)") | 오프셋의 추가 매개변수를 담은 딕셔너리를 반환합니다. |
| [`BaseOffset.name`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BaseOffset.name.html#pandas.tseries.offsets.BaseOffset.name "(pandasref에서)") | (사용 중단) 기본 빈도를 나타내는 문자열을 반환합니다. |
| [`BaseOffset.nanos`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BaseOffset.nanos.html#pandas.tseries.offsets.BaseOffset.nanos "(pandasref에서)") | 총 나노초 수를 정수로 반환합니다. |
| [`BaseOffset.normalize`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BaseOffset.normalize.html#pandas.tseries.offsets.BaseOffset.normalize "(pandasref에서)") | 빈도가 자정에 맞춰질 수 있는지 여부를 불리언으로 반환합니다. |
| [`BaseOffset.rule_code`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BaseOffset.rule_code.html#pandas.tseries.offsets.BaseOffset.rule_code "(pandasref에서)") | 기본 빈도를 나타내는 문자열을 반환합니다. |
| [`BaseOffset.n`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BaseOffset.n.html#pandas.tseries.offsets.BaseOffset.n "(pandasref에서)") | 기간 수를 반환합니다. |

### 메서드

|  |  |
| --- | --- |
| [`BaseOffset.copy`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BaseOffset.copy.html#pandas.tseries.offsets.BaseOffset.copy "(pandasref에서)")() | 빈도의 사본을 반환합니다. |
| [`BaseOffset.is_on_offset`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BaseOffset.is_on_offset.html#pandas.tseries.offsets.BaseOffset.is_on_offset "(pandasref에서)")(dt) | 타임스탬프가 이 빈도와 겹치는지 여부를 불리언으로 반환합니다. |
| [`BaseOffset.is_month_start`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BaseOffset.is_month_start.html#pandas.tseries.offsets.BaseOffset.is_month_start "(pandasref에서)")(ts) | 타임스탬프가 월의 시작에 해당하는지 여부를 불리언으로 반환합니다. |
| [`BaseOffset.is_month_end`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BaseOffset.is_month_end.html#pandas.tseries.offsets.BaseOffset.is_month_end "(pandasref에서)")(ts) | 타임스탬프가 월의 끝에 해당하는지 여부를 불리언으로 반환합니다. |
| [`BaseOffset.is_quarter_start`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BaseOffset.is_quarter_start.html#pandas.tseries.offsets.BaseOffset.is_quarter_start "(pandasref에서)")(ts) | 타임스탬프가 분기의 시작에 해당하는지 여부를 불리언으로 반환합니다. |
| [`BaseOffset.is_quarter_end`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BaseOffset.is_quarter_end.html#pandas.tseries.offsets.BaseOffset.is_quarter_end "(pandasref에서)")(ts) | 타임스탬프가 분기의 끝에 해당하는지 여부를 불리언으로 반환합니다. |
| [`BaseOffset.is_year_start`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BaseOffset.is_year_start.html#pandas.tseries.offsets.BaseOffset.is_year_start "(pandasref에서)")(ts) | 타임스탬프가 연도의 시작에 해당하는지 여부를 불리언으로 반환합니다. |
| [`BaseOffset.is_year_end`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BaseOffset.is_year_end.html#pandas.tseries.offsets.BaseOffset.is_year_end "(pandasref에서)")(ts) | 타임스탬프가 연도의 끝에 해당하는지 여부를 불리언으로 반환합니다. |
| [`BaseOffset.rollback`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BaseOffset.rollback.html#pandas.tseries.offsets.BaseOffset.rollback "(pandasref에서)")(dt) | 오프셋에 있지 않은 경우에만 제공된 날짜를 다음 오프셋까지 과거 방향으로 이동합니다. |
| [`BaseOffset.rollforward`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BaseOffset.rollforward.html#pandas.tseries.offsets.BaseOffset.rollforward "(pandasref에서)")(dt) | 오프셋에 있지 않은 경우에만 제공된 날짜를 다음 오프셋까지 미래 방향으로 이동합니다. |

## DateOffset

|  |  |
| --- | --- |
| [`DateOffset`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.DateOffset.html#pandas.tseries.offsets.DateOffset "(pandasref에서)") | 날짜 범위에 사용되는 표준 종류의 날짜 증분입니다. |

## BusinessDay

|  |  |
| --- | --- |
| [`BusinessDay`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BusinessDay.html#pandas.tseries.offsets.BusinessDay "(pandasref에서)")([n, normalize, offset]) | n 영업일을 나타낼 수 있는 DateOffset 서브클래스입니다. |
| [`BDay`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BDay.html#pandas.tseries.offsets.BDay "(pandasref에서)") |  |

사용자 정의 프로퍼티:

|  |  |
| --- | --- |
| [`BusinessDay.offset`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BusinessDay.offset.html#pandas.tseries.offsets.BusinessDay.offset "(pandasref에서)") | 영업일에 적용되는 시간 오프셋을 반환합니다. |
| [`BusinessDay.weekmask`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BusinessDay.weekmask.html#pandas.tseries.offsets.BusinessDay.weekmask "(pandasref에서)") | 사용자 정의 영업일 계산에 사용되는 요일 마스크를 반환합니다. |
| [`BusinessDay.holidays`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BusinessDay.holidays.html#pandas.tseries.offsets.BusinessDay.holidays "(pandasref에서)") | 사용자 정의 영업일 계산에 사용되는 공휴일을 반환합니다. |
| [`BusinessDay.calendar`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BusinessDay.calendar.html#pandas.tseries.offsets.BusinessDay.calendar "(pandasref에서)") | 영업일 계산에 사용되는 캘린더를 반환합니다. |

## BusinessHour

|  |  |
| --- | --- |
| [`BusinessHour`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BusinessHour.html#pandas.tseries.offsets.BusinessHour "(pandasref에서)") | n 영업시간을 나타낼 수 있는 DateOffset 서브클래스입니다. |

사용자 정의 프로퍼티:

|  |  |
| --- | --- |
| [`BusinessHour.offset`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BusinessHour.offset.html#pandas.tseries.offsets.BusinessHour.offset "(pandasref에서)") | 영업일에 적용되는 시간 오프셋을 반환합니다. |
| [`BusinessHour.start`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BusinessHour.start.html#pandas.tseries.offsets.BusinessHour.start "(pandasref에서)") | 영업시간의 시작 시각을 반환합니다. |
| [`BusinessHour.end`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BusinessHour.end.html#pandas.tseries.offsets.BusinessHour.end "(pandasref에서)") | 영업시간의 종료 시각을 반환합니다. |
| [`BusinessHour.weekmask`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BusinessHour.weekmask.html#pandas.tseries.offsets.BusinessHour.weekmask "(pandasref에서)") | 사용자 정의 영업일 계산에 사용되는 요일 마스크를 반환합니다. |
| [`BusinessHour.holidays`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BusinessHour.holidays.html#pandas.tseries.offsets.BusinessHour.holidays "(pandasref에서)") | 사용자 정의 영업일 계산에 사용되는 공휴일을 반환합니다. |
| [`BusinessHour.calendar`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BusinessHour.calendar.html#pandas.tseries.offsets.BusinessHour.calendar "(pandasref에서)") | 영업일 계산에 사용되는 캘린더를 반환합니다. |

## CustomBusinessDay

|  |  |
| --- | --- |
| [`CustomBusinessDay`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.CustomBusinessDay.html#pandas.tseries.offsets.CustomBusinessDay "(pandasref에서)")([n, normalize, weekmask, ...]) | n 사용자 정의 영업일을 나타낼 수 있는 DateOffset 서브클래스입니다. |
| [`CDay`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.CDay.html#pandas.tseries.offsets.CDay "(pandasref에서)") |  |

사용자 정의 프로퍼티:

|  |  |
| --- | --- |
| [`CustomBusinessDay.weekmask`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.CustomBusinessDay.weekmask.html#pandas.tseries.offsets.CustomBusinessDay.weekmask "(pandasref에서)") | 사용자 정의 영업일 계산에 사용되는 요일 마스크를 반환합니다. |
| [`CustomBusinessDay.calendar`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.CustomBusinessDay.calendar.html#pandas.tseries.offsets.CustomBusinessDay.calendar "(pandasref에서)") | 영업일 계산에 사용되는 캘린더를 반환합니다. |
| [`CustomBusinessDay.holidays`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.CustomBusinessDay.holidays.html#pandas.tseries.offsets.CustomBusinessDay.holidays "(pandasref에서)") | 사용자 정의 영업일 계산에 사용되는 공휴일을 반환합니다. |
| [`CustomBusinessDay.offset`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.CustomBusinessDay.offset.html#pandas.tseries.offsets.CustomBusinessDay.offset "(pandasref에서)") | 영업일에 적용되는 시간 오프셋을 반환합니다. |

## CustomBusinessHour

|  |  |
| --- | --- |
| [`CustomBusinessHour`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.CustomBusinessHour.html#pandas.tseries.offsets.CustomBusinessHour "(pandasref에서)") | n 사용자 정의 영업일을 나타낼 수 있는 DateOffset 서브클래스입니다. |

사용자 정의 프로퍼티:

|  |  |
| --- | --- |
| [`CustomBusinessHour.weekmask`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.CustomBusinessHour.weekmask.html#pandas.tseries.offsets.CustomBusinessHour.weekmask "(pandasref에서)") | 사용자 정의 영업일 계산에 사용되는 요일 마스크를 반환합니다. |
| [`CustomBusinessHour.calendar`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.CustomBusinessHour.calendar.html#pandas.tseries.offsets.CustomBusinessHour.calendar "(pandasref에서)") | 영업일 계산에 사용되는 캘린더를 반환합니다. |
| [`CustomBusinessHour.holidays`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.CustomBusinessHour.holidays.html#pandas.tseries.offsets.CustomBusinessHour.holidays "(pandasref에서)") | 사용자 정의 영업일 계산에 사용되는 공휴일을 반환합니다. |
| [`CustomBusinessHour.start`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.CustomBusinessHour.start.html#pandas.tseries.offsets.CustomBusinessHour.start "(pandasref에서)") | 영업시간의 시작 시각을 반환합니다. |
| [`CustomBusinessHour.end`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.CustomBusinessHour.end.html#pandas.tseries.offsets.CustomBusinessHour.end "(pandasref에서)") | 영업시간의 종료 시각을 반환합니다. |
| [`CustomBusinessHour.offset`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.CustomBusinessHour.offset.html#pandas.tseries.offsets.CustomBusinessHour.offset "(pandasref에서)") | 영업일에 적용되는 시간 오프셋을 반환합니다. |

## 월 오프셋

|  |  |
| --- | --- |
| [`MonthEnd`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.MonthEnd.html#pandas.tseries.offsets.MonthEnd "(pandasref에서)") | 한 달의 월말 DateOffset입니다. |
| [`MonthBegin`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.MonthBegin.html#pandas.tseries.offsets.MonthBegin "(pandasref에서)") | 한 달의 월초 DateOffset입니다. |

영업일 변형:

|  |  |
| --- | --- |
| [`BusinessMonthEnd`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BusinessMonthEnd.html#pandas.tseries.offsets.BusinessMonthEnd "(pandasref에서)") | 월의 마지막 영업일 사이를 이동하는 DateOffset입니다. |
| [`BMonthEnd`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BMonthEnd.html#pandas.tseries.offsets.BMonthEnd "(pandasref에서)") |  |
| [`BusinessMonthBegin`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BusinessMonthBegin.html#pandas.tseries.offsets.BusinessMonthBegin "(pandasref에서)") | 첫 영업일을 기준으로 하는 한 달의 DateOffset입니다. |
| [`BMonthBegin`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BMonthBegin.html#pandas.tseries.offsets.BMonthBegin "(pandasref에서)") |  |

## CustomBusinessMonthEnd

|  |  |
| --- | --- |
| [`CustomBusinessMonthEnd`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.CustomBusinessMonthEnd.html#pandas.tseries.offsets.CustomBusinessMonthEnd "(pandasref에서)")([n, normalize, ...]) | 사용자 정의 영업 월을 나타내는 DateOffset 서브클래스입니다. |
| [`CBMonthEnd`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.CBMonthEnd.html#pandas.tseries.offsets.CBMonthEnd "(pandasref에서)") |  |

사용자 정의 프로퍼티:

|  |  |
| --- | --- |
| [`CustomBusinessMonthEnd.m_offset`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.CustomBusinessMonthEnd.m_offset.html#pandas.tseries.offsets.CustomBusinessMonthEnd.m_offset "(pandasref에서)") | MonthBegin 또는 MonthEnd 오프셋을 반환합니다. |
| [`CustomBusinessMonthEnd.weekmask`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.CustomBusinessMonthEnd.weekmask.html#pandas.tseries.offsets.CustomBusinessMonthEnd.weekmask "(pandasref에서)") | 사용자 정의 영업일 계산에 사용되는 요일 마스크를 반환합니다. |
| [`CustomBusinessMonthEnd.calendar`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.CustomBusinessMonthEnd.calendar.html#pandas.tseries.offsets.CustomBusinessMonthEnd.calendar "(pandasref에서)") | 영업일 계산에 사용되는 캘린더를 반환합니다. |
| [`CustomBusinessMonthEnd.holidays`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.CustomBusinessMonthEnd.holidays.html#pandas.tseries.offsets.CustomBusinessMonthEnd.holidays "(pandasref에서)") | 사용자 정의 영업일 계산에 사용되는 공휴일을 반환합니다. |
| [`CustomBusinessMonthEnd.offset`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.CustomBusinessMonthEnd.offset.html#pandas.tseries.offsets.CustomBusinessMonthEnd.offset "(pandasref에서)") | 영업일에 적용되는 시간 오프셋을 반환합니다. |

## CustomBusinessMonthBegin

|  |  |
| --- | --- |
| [`CustomBusinessMonthBegin`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.CustomBusinessMonthBegin.html#pandas.tseries.offsets.CustomBusinessMonthBegin "(pandasref에서)")([n, normalize, ...]) | 사용자 정의 영업 월을 나타내는 DateOffset 서브클래스입니다. |
| [`CBMonthBegin`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.CBMonthBegin.html#pandas.tseries.offsets.CBMonthBegin "(pandasref에서)") |  |

사용자 정의 프로퍼티:

|  |  |
| --- | --- |
| [`CustomBusinessMonthBegin.m_offset`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.CustomBusinessMonthBegin.m_offset.html#pandas.tseries.offsets.CustomBusinessMonthBegin.m_offset "(pandasref에서)") | MonthBegin 또는 MonthEnd 오프셋을 반환합니다. |
| [`CustomBusinessMonthBegin.weekmask`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.CustomBusinessMonthBegin.weekmask.html#pandas.tseries.offsets.CustomBusinessMonthBegin.weekmask "(pandasref에서)") | 사용자 정의 영업일 계산에 사용되는 요일 마스크를 반환합니다. |
| [`CustomBusinessMonthBegin.calendar`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.CustomBusinessMonthBegin.calendar.html#pandas.tseries.offsets.CustomBusinessMonthBegin.calendar "(pandasref에서)") | 영업일 계산에 사용되는 캘린더를 반환합니다. |
| [`CustomBusinessMonthBegin.holidays`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.CustomBusinessMonthBegin.holidays.html#pandas.tseries.offsets.CustomBusinessMonthBegin.holidays "(pandasref에서)") | 사용자 정의 영업일 계산에 사용되는 공휴일을 반환합니다. |
| [`CustomBusinessMonthBegin.offset`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.CustomBusinessMonthBegin.offset.html#pandas.tseries.offsets.CustomBusinessMonthBegin.offset "(pandasref에서)") | 영업일에 적용되는 시간 오프셋을 반환합니다. |

## SemiMonthEnd

|  |  |
| --- | --- |
| [`SemiMonthEnd`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.SemiMonthEnd.html#pandas.tseries.offsets.SemiMonthEnd "(pandasref에서)") | 매월 마지막 날과 day_of_month에 반복되는, 한 달에 두 번의 DateOffset입니다. |
| [`SemiMonthBegin`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.SemiMonthBegin.html#pandas.tseries.offsets.SemiMonthBegin "(pandasref에서)") | 매월 첫날과 day_of_month에 반복되는, 한 달에 두 번의 DateOffset입니다. |

사용자 정의 프로퍼티:

|  |  |
| --- | --- |
| [`SemiMonthEnd.day_of_month`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.SemiMonthEnd.day_of_month.html#pandas.tseries.offsets.SemiMonthEnd.day_of_month "(pandasref에서)") | 반월 오프셋의 일(날짜)을 반환합니다. |
| [`SemiMonthBegin.day_of_month`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.SemiMonthBegin.day_of_month.html#pandas.tseries.offsets.SemiMonthBegin.day_of_month "(pandasref에서)") | 반월 오프셋의 일(날짜)을 반환합니다. |

## Week

|  |  |
| --- | --- |
| [`Week`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.Week.html#pandas.tseries.offsets.Week "(pandasref에서)") | 주 단위 오프셋입니다. |

사용자 정의 프로퍼티:

|  |  |
| --- | --- |
| [`Week.weekday`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.Week.weekday.html#pandas.tseries.offsets.Week.weekday "(pandasref에서)") | 오프셋이 적용되는 요일을 반환합니다. |

## WeekOfMonth

|  |  |
| --- | --- |
| [`WeekOfMonth`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.WeekOfMonth.html#pandas.tseries.offsets.WeekOfMonth "(pandasref에서)") | "매월 두 번째 주 화요일" 같은 월별 날짜를 기술합니다. |

사용자 정의 프로퍼티:

|  |  |
| --- | --- |
| [`WeekOfMonth.week`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.WeekOfMonth.week.html#pandas.tseries.offsets.WeekOfMonth.week "(pandasref에서)") | 이 오프셋이 적용되는 월의 주차를 반환합니다. |
| [`WeekOfMonth.weekday`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.WeekOfMonth.weekday.html#pandas.tseries.offsets.WeekOfMonth.weekday "(pandasref에서)") | 이 오프셋이 적용되는 요일을 반환합니다. |

## LastWeekOfMonth

|  |  |
| --- | --- |
| [`LastWeekOfMonth`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.LastWeekOfMonth.html#pandas.tseries.offsets.LastWeekOfMonth "(pandasref에서)") | 월의 마지막 주에 있는 월별 날짜를 기술합니다. |

사용자 정의 프로퍼티:

|  |  |
| --- | --- |
| [`LastWeekOfMonth.week`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.LastWeekOfMonth.week.html#pandas.tseries.offsets.LastWeekOfMonth.week "(pandasref에서)") | 이 오프셋이 적용되는 월의 주차를 반환합니다. |
| [`LastWeekOfMonth.weekday`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.LastWeekOfMonth.weekday.html#pandas.tseries.offsets.LastWeekOfMonth.weekday "(pandasref에서)") | 이 오프셋이 적용되는 요일을 반환합니다. |

## 분기 오프셋

|  |  |
| --- | --- |
| [`QuarterEnd`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.QuarterEnd.html#pandas.tseries.offsets.QuarterEnd "(pandasref에서)") | 분기 종료일 사이를 이동하는 DateOffset입니다. |
| [`QuarterBegin`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.QuarterBegin.html#pandas.tseries.offsets.QuarterBegin "(pandasref에서)") | 분기 시작일 사이를 이동하는 DateOffset입니다. |
| [`BQuarterEnd`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BQuarterEnd.html#pandas.tseries.offsets.BQuarterEnd "(pandasref에서)") | 각 분기의 마지막 영업일 사이를 이동하는 DateOffset입니다. |
| [`BQuarterBegin`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BQuarterBegin.html#pandas.tseries.offsets.BQuarterBegin "(pandasref에서)") | 각 분기의 첫 영업일 사이를 이동하는 DateOffset입니다. |

사용자 정의 프로퍼티:

|  |  |
| --- | --- |
| [`BQuarterEnd.startingMonth`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BQuarterEnd.startingMonth.html#pandas.tseries.offsets.BQuarterEnd.startingMonth "(pandasref에서)") | 분기의 기준점이 되는 월을 반환합니다. |
| [`BQuarterBegin.startingMonth`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BQuarterBegin.startingMonth.html#pandas.tseries.offsets.BQuarterBegin.startingMonth "(pandasref에서)") | 분기의 기준점이 되는 월을 반환합니다. |
| [`QuarterEnd.startingMonth`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.QuarterEnd.startingMonth.html#pandas.tseries.offsets.QuarterEnd.startingMonth "(pandasref에서)") | 분기의 기준점이 되는 월을 반환합니다. |
| [`QuarterBegin.startingMonth`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.QuarterBegin.startingMonth.html#pandas.tseries.offsets.QuarterBegin.startingMonth "(pandasref에서)") | 분기의 기준점이 되는 월을 반환합니다. |

## 반기 오프셋

|  |  |
| --- | --- |
| [`HalfYearEnd`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.HalfYearEnd.html#pandas.tseries.offsets.HalfYearEnd "(pandasref에서)") | 반기 종료일 사이를 이동하는 DateOffset입니다. |
| [`HalfYearBegin`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.HalfYearBegin.html#pandas.tseries.offsets.HalfYearBegin "(pandasref에서)") | 반기 시작일 사이를 이동하는 DateOffset입니다. |
| [`BHalfYearEnd`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BHalfYearEnd.html#pandas.tseries.offsets.BHalfYearEnd "(pandasref에서)") | 각 반기의 마지막 영업일 사이를 이동하는 DateOffset입니다. |
| [`BHalfYearBegin`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BHalfYearBegin.html#pandas.tseries.offsets.BHalfYearBegin "(pandasref에서)") | 각 반기의 첫 영업일 사이를 이동하는 DateOffset입니다. |

사용자 정의 프로퍼티:

|  |  |
| --- | --- |
| [`BHalfYearEnd.startingMonth`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BHalfYearEnd.startingMonth.html#pandas.tseries.offsets.BHalfYearEnd.startingMonth "(pandasref에서)") | 반기의 기준점이 되는 월을 반환합니다. |
| [`BHalfYearBegin.startingMonth`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BHalfYearBegin.startingMonth.html#pandas.tseries.offsets.BHalfYearBegin.startingMonth "(pandasref에서)") | 반기의 기준점이 되는 월을 반환합니다. |
| [`HalfYearEnd.startingMonth`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.HalfYearEnd.startingMonth.html#pandas.tseries.offsets.HalfYearEnd.startingMonth "(pandasref에서)") | 반기의 기준점이 되는 월을 반환합니다. |
| [`HalfYearBegin.startingMonth`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.HalfYearBegin.startingMonth.html#pandas.tseries.offsets.HalfYearBegin.startingMonth "(pandasref에서)") | 반기의 기준점이 되는 월을 반환합니다. |

## 연 오프셋

|  |  |
| --- | --- |
| [`YearEnd`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.YearEnd.html#pandas.tseries.offsets.YearEnd "(pandasref에서)")([n, normalize, month]) | 역년 종료일 사이를 이동하는 DateOffset입니다. |
| [`YearBegin`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.YearBegin.html#pandas.tseries.offsets.YearBegin "(pandasref에서)") | 역년 시작일 사이를 이동하는 DateOffset입니다. |
| [`BYearEnd`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BYearEnd.html#pandas.tseries.offsets.BYearEnd "(pandasref에서)") | 연도의 마지막 영업일 사이를 이동하는 DateOffset입니다. |
| [`BYearBegin`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BYearBegin.html#pandas.tseries.offsets.BYearBegin "(pandasref에서)") | 연도의 첫 영업일 사이를 이동하는 DateOffset입니다. |

사용자 정의 프로퍼티:

|  |  |
| --- | --- |
| [`YearEnd.month`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.YearEnd.month.html#pandas.tseries.offsets.YearEnd.month "(pandasref에서)") | 이 오프셋이 적용되는 월을 반환합니다. |
| [`YearBegin.month`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.YearBegin.month.html#pandas.tseries.offsets.YearBegin.month "(pandasref에서)") | 이 오프셋이 적용되는 월을 반환합니다. |
| [`BYearEnd.month`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BYearEnd.month.html#pandas.tseries.offsets.BYearEnd.month "(pandasref에서)") | 이 오프셋이 적용되는 월을 반환합니다. |
| [`BYearBegin.month`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BYearBegin.month.html#pandas.tseries.offsets.BYearBegin.month "(pandasref에서)") | 이 오프셋이 적용되는 월을 반환합니다. |

## FY5253

|  |  |
| --- | --- |
| [`FY5253`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.FY5253.html#pandas.tseries.offsets.FY5253 "(pandasref에서)") | 52-53주 회계연도를 기술합니다. |

사용자 정의 프로퍼티:

|  |  |
| --- | --- |
| [`FY5253.startingMonth`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.FY5253.startingMonth.html#pandas.tseries.offsets.FY5253.startingMonth "(pandasref에서)") | 회계연도의 시작 월을 반환합니다. |
| [`FY5253.variation`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.FY5253.variation.html#pandas.tseries.offsets.FY5253.variation "(pandasref에서)") | 회계연도의 변형을 반환합니다. |
| [`FY5253.weekday`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.FY5253.weekday.html#pandas.tseries.offsets.FY5253.weekday "(pandasref에서)") | 회계연도에 사용되는 요일을 반환합니다. |

사용자 정의 메서드:

|  |  |
| --- | --- |
| [`FY5253.get_rule_code_suffix`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.FY5253.get_rule_code_suffix.html#pandas.tseries.offsets.FY5253.get_rule_code_suffix "(pandasref에서)")() | 규칙 코드의 접미사 구성 요소를 반환합니다. |
| [`FY5253.get_year_end`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.FY5253.get_year_end.html#pandas.tseries.offsets.FY5253.get_year_end "(pandasref에서)")(dt) | 주어진 datetime의 회계연도 종료일을 가져옵니다. |

## FY5253Quarter

|  |  |
| --- | --- |
| [`FY5253Quarter`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.FY5253Quarter.html#pandas.tseries.offsets.FY5253Quarter "(pandasref에서)") | 52-53주 회계연도의 영업 분기 날짜 사이를 이동하는 DateOffset입니다. |

사용자 정의 프로퍼티:

|  |  |
| --- | --- |
| [`FY5253Quarter.qtr_with_extra_week`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.FY5253Quarter.qtr_with_extra_week.html#pandas.tseries.offsets.FY5253Quarter.qtr_with_extra_week "(pandasref에서)") | 필요할 때 윤주, 즉 14번째 주를 가지는 분기 번호를 반환합니다. |
| [`FY5253Quarter.startingMonth`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.FY5253Quarter.startingMonth.html#pandas.tseries.offsets.FY5253Quarter.startingMonth "(pandasref에서)") | 회계연도의 시작 월을 반환합니다. |
| [`FY5253Quarter.variation`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.FY5253Quarter.variation.html#pandas.tseries.offsets.FY5253Quarter.variation "(pandasref에서)") | 회계연도의 변형을 반환합니다. |
| [`FY5253Quarter.weekday`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.FY5253Quarter.weekday.html#pandas.tseries.offsets.FY5253Quarter.weekday "(pandasref에서)") | 회계연도에 사용되는 요일을 반환합니다. |

사용자 정의 메서드:

|  |  |
| --- | --- |
| [`FY5253Quarter.get_rule_code_suffix`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.FY5253Quarter.get_rule_code_suffix.html#pandas.tseries.offsets.FY5253Quarter.get_rule_code_suffix "(pandasref에서)")() | 규칙 코드의 접미사 구성 요소를 반환합니다. |
| [`FY5253Quarter.get_weeks`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.FY5253Quarter.get_weeks.html#pandas.tseries.offsets.FY5253Quarter.get_weeks "(pandasref에서)")(dt) | dt가 속한 회계연도의 각 분기에 있는 주 수를 가져옵니다. |
| [`FY5253Quarter.year_has_extra_week`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.FY5253Quarter.year_has_extra_week.html#pandas.tseries.offsets.FY5253Quarter.year_has_extra_week "(pandasref에서)")(dt) | 주어진 날짜가 속한 회계연도가 53주인지 여부를 반환합니다. |

## Easter

|  |  |
| --- | --- |
| [`Easter`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.Easter.html#pandas.tseries.offsets.Easter "(pandasref에서)") | dateutil에 정의된 로직을 사용하는 부활절 휴일용 DateOffset입니다. |

## 틱

|  |  |
| --- | --- |
| [`Tick`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.Tick.html#pandas.tseries.offsets.Tick "(pandasref에서)") | 고정 빈도 오프셋(Milli, Micro, Second, Minute, Hour)의 기본 클래스입니다. |
| [`Day`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.Day.html#pandas.tseries.offsets.Day "(pandasref에서)") | `n`일의 오프셋입니다. |
| [`Hour`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.Hour.html#pandas.tseries.offsets.Hour "(pandasref에서)") | `n`시간의 오프셋입니다. |
| [`Minute`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.Minute.html#pandas.tseries.offsets.Minute "(pandasref에서)") | `n`분의 오프셋입니다. |
| [`Second`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.Second.html#pandas.tseries.offsets.Second "(pandasref에서)") | `n`초의 오프셋입니다. |
| [`Milli`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.Milli.html#pandas.tseries.offsets.Milli "(pandasref에서)") | `n`밀리초의 오프셋입니다. |
| [`Micro`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.Micro.html#pandas.tseries.offsets.Micro "(pandasref에서)") | `n`마이크로초의 오프셋입니다. |
| [`Nano`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.Nano.html#pandas.tseries.offsets.Nano "(pandasref에서)") | `n`나노초의 오프셋입니다. |

# 빈도

|  |  |
| --- | --- |
| [`to_offset`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.frequencies.to_offset.html#pandas.tseries.frequencies.to_offset "(pandasref에서)")(freq[, is_period]) | 문자열이나 datetime.timedelta 객체로부터 DateOffset 객체를 반환합니다. |

# 공휴일 캘린더

## Holiday

|  |  |
| --- | --- |
| [`Holiday`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.holiday.Holiday.html#pandas.tseries.holiday.Holiday "(pandasref에서)")(name[, year, month, day, offset, ...]) | 시작/종료 날짜와 대체 휴무 규칙을 가진 공휴일을 정의하는 클래스입니다. |

### 메서드

|  |  |
| --- | --- |
| [`Holiday.dates`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.holiday.Holiday.dates.html#pandas.tseries.holiday.Holiday.dates "(pandasref에서)")(start_date, end_date[, ...]) | 시작 날짜와 종료 날짜 사이에 지켜지는 공휴일을 계산합니다. |

## 캘린더

|  |  |
| --- | --- |
| [`AbstractHolidayCalendar`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.holiday.AbstractHolidayCalendar.html#pandas.tseries.holiday.AbstractHolidayCalendar "(pandasref에서)")([name, rules]) | 특정 규칙을 따르는 공휴일을 만들기 위한 추상 인터페이스입니다. |
| [`USFederalHolidayCalendar`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.holiday.USFederalHolidayCalendar.html#pandas.tseries.holiday.USFederalHolidayCalendar "(pandasref에서)")([name, rules]) | 미국 연방 정부 공휴일 캘린더입니다. |

### 메서드

|  |  |
| --- | --- |
| [`AbstractHolidayCalendar.holidays`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.holiday.AbstractHolidayCalendar.holidays.html#pandas.tseries.holiday.AbstractHolidayCalendar.holidays "(pandasref에서)")([start, ...]) | start_date와 end_date 사이의 공휴일이 담긴 커브를 반환합니다. |
| [`AbstractHolidayCalendar.merge`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.holiday.AbstractHolidayCalendar.merge.html#pandas.tseries.holiday.AbstractHolidayCalendar.merge "(pandasref에서)")(other[, inplace]) | 공휴일 캘린더를 병합합니다. |
| [`AbstractHolidayCalendar.merge_class`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.holiday.AbstractHolidayCalendar.merge_class.html#pandas.tseries.holiday.AbstractHolidayCalendar.merge_class "(pandasref에서)")(base, other) | 공휴일 캘린더를 병합합니다. |
| [`AbstractHolidayCalendar.rule_from_name`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.holiday.AbstractHolidayCalendar.rule_from_name.html#pandas.tseries.holiday.AbstractHolidayCalendar.rule_from_name "(pandasref에서)")(name) | 주어진 이름의 공휴일에 대한 규칙을 반환합니다. |

## 대체 휴무 규칙

|  |  |
| --- | --- |
| [`after_nearest_workday`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.holiday.after_nearest_workday.html#pandas.tseries.holiday.after_nearest_workday "(pandasref에서)")(dt) | 가장 가까운 평일의 다음 평일로 이동합니다. |
| [`before_nearest_workday`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.holiday.before_nearest_workday.html#pandas.tseries.holiday.before_nearest_workday "(pandasref에서)")(dt) | 가장 가까운 평일의 이전 평일로 이동합니다. |
| [`nearest_workday`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.holiday.nearest_workday.html#pandas.tseries.holiday.nearest_workday "(pandasref에서)")(dt) | 토요일은 금요일로, 일요일은 월요일로 이동합니다. |
| [`next_monday`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.holiday.next_monday.html#pandas.tseries.holiday.next_monday "(pandasref에서)")(dt) | 토요일과 일요일을 다음 월요일로 이동합니다. |
| [`next_monday_or_tuesday`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.holiday.next_monday_or_tuesday.html#pandas.tseries.holiday.next_monday_or_tuesday "(pandasref에서)")(dt) | 토요일은 월요일로, 일요일이나 월요일은 화요일로 이동합니다. |
| [`next_workday`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.holiday.next_workday.html#pandas.tseries.holiday.next_workday "(pandasref에서)")(dt) | 다음 평일로 이동합니다. |
| [`previous_friday`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.holiday.previous_friday.html#pandas.tseries.holiday.previous_friday "(pandasref에서)")(dt) | 토요일과 일요일을 이전 금요일로 되돌립니다. |
| [`previous_workday`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.holiday.previous_workday.html#pandas.tseries.holiday.previous_workday "(pandasref에서)")(dt) | 이전 평일로 이동합니다. |
| [`sunday_to_monday`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.holiday.sunday_to_monday.html#pandas.tseries.holiday.sunday_to_monday "(pandasref에서)")(dt) | 일요일을 다음 월요일로 이동합니다. |
| [`weekend_to_monday`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.holiday.weekend_to_monday.html#pandas.tseries.holiday.weekend_to_monday "(pandasref에서)")(dt) | 토요일과 일요일을 다음 월요일로 이동합니다. |

## 캘린더 유틸리티

|  |  |
| --- | --- |
| [`HolidayCalendarFactory`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.holiday.HolidayCalendarFactory.html#pandas.tseries.holiday.HolidayCalendarFactory "(pandasref에서)")(name, base, other[, ...]) | 두 규칙 집합으로 공휴일 캘린더 클래스를 만듭니다. |
| [`get_calendar`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.holiday.get_calendar.html#pandas.tseries.holiday.get_calendar "(pandasref에서)")(name) | 이름을 기준으로 캘린더의 인스턴스를 반환합니다. |
| [`register`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.holiday.register.html#pandas.tseries.holiday.register "(pandasref에서)")(cls) | 이름 있는 캘린더의 레지스트리에 공휴일 캘린더 클래스를 추가합니다. |
