<!-- 원문: https://numpy.org/doc/stable/reference/routines.datetime.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 날짜/시간 지원 함수

|  |  |
| --- | --- |
| [`datetime_as_string`](https://numpy.org/doc/2.5/reference/generated/numpy.datetime_as_string.html#numpy.datetime_as_string "(numpyref에서)")(arr[, unit, timezone, ...]) | datetime 배열을 문자열 배열로 변환합니다. |
| [`datetime_data`](https://numpy.org/doc/2.5/reference/generated/numpy.datetime_data.html#numpy.datetime_data "(numpyref에서)")(dtype, /) | 날짜 또는 시간 타입의 단계 크기에 대한 정보를 가져옵니다. |

## 영업일 함수

|  |  |
| --- | --- |
| [`busdaycalendar`](https://numpy.org/doc/2.5/reference/generated/numpy.busdaycalendar.html#numpy.busdaycalendar "(numpyref에서)")([weekmask, holidays]) | busday 계열 함수의 유효한 날을 정의하는 정보를 효율적으로 저장하는 영업일 달력 객체입니다. |
| [`is_busday`](https://numpy.org/doc/2.5/reference/generated/numpy.is_busday.html#numpy.is_busday "(numpyref에서)")(dates[, weekmask, holidays, ...]) | 주어진 날짜 중 어느 것이 유효한 날이고 어느 것이 아닌지 계산합니다. |
| [`busday_offset`](https://numpy.org/doc/2.5/reference/generated/numpy.busday_offset.html#numpy.busday_offset "(numpyref에서)")(dates, offsets[, roll, ...]) | 먼저 `roll` 규칙에 따라 날짜를 유효한 날에 오도록 조정한 다음, 유효한 날 단위로 센 오프셋을 주어진 날짜에 적용합니다. |
| [`busday_count`](https://numpy.org/doc/2.5/reference/generated/numpy.busday_count.html#numpy.busday_count "(numpyref에서)")(begindates, enddates[, ...]) | *begindates*와 *enddates* 사이의 유효한 날 수를 셉니다. *enddates* 당일은 포함하지 않습니다. |
