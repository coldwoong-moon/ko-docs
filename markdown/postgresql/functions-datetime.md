<!-- 원문: https://www.postgresql.org/docs/19/functions-datetime.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 9.9. 날짜/시간 함수와 연산자 {#FUNCTIONS-DATETIME}

[표 9.33](#FUNCTIONS-DATETIME-TABLE)에 날짜/시간 값 처리에 사용할 수 있는 함수가 나와 있으며, 자세한 내용은 다음 하위 절들에 있습니다. [표 9.32](#OPERATORS-DATETIME-TABLE)는 기본 산술 연산자(`+`, `*` 등)의 동작을 보여 줍니다. 형식 지정 함수는 [9.8절](functions-formatting.md)을 참고하세요. [8.5절](datatype-datetime.md)에 나온 날짜/시간 데이터 타입에 관한 배경 정보를 잘 알고 있어야 합니다.

또한 날짜/시간 타입에 [표 9.1](functions-comparison.md#FUNCTIONS-COMPARISON-OP-TABLE)에 나온 일반적인 비교 연산자를 사용할 수 있습니다. 날짜와 타임스탬프(시간대가 있거나 없는)는 모두 서로 비교할 수 있지만, 시간(시간대가 있거나 없는)과 간격은 같은 데이터 타입의 다른 값과만 비교할 수 있습니다. 시간대 없는 타임스탬프를 시간대 있는 타임스탬프와 비교할 때, 전자의 값은 [TimeZone](runtime-config-client.md#GUC-TIMEZONE) 구성 매개변수가 지정하는 시간대로 주어진 것으로 간주하며, (이미 내부적으로 UTC인) 후자의 값과 비교하기 위해 UTC로 변환됩니다. 마찬가지로 날짜 값을 타임스탬프와 비교할 때는 `TimeZone` 시간대의 자정을 나타내는 것으로 간주합니다.

아래에서 설명하는 함수와 연산자 가운데 `time`이나 `timestamp` 입력을 받는 것은 실제로 모두 두 가지 변형이 있습니다. 하나는 `time with time zone`이나 `timestamp with time zone`을 받고, 다른 하나는 `time without time zone`이나 `timestamp without time zone`을 받습니다. 간결함을 위해 이러한 변형을 따로 표시하지 않습니다. 또한 `+`와 `*` 연산자는 교환 가능한 쌍으로 제공됩니다(예: `date + integer`와 `integer + date` 모두). 각 쌍에서 하나만 표시합니다.

<a id="OPERATORS-DATETIME-TABLE"></a>**표 9.32. 날짜/시간 연산자**

| 연산자<br>설명<br>예 |
| --- |
| `date + integer` → `date`<br>날짜에 일수를 더합니다<br>`date '2001-09-28' + 7` → `2001-10-05` |
| `date + interval` → `timestamp`<br>날짜에 간격을 더합니다<br>`date '2001-09-28' + interval '1 hour'` → `2001-09-28 01:00:00` |
| `date + time` → `timestamp`<br>날짜에 시각을 더합니다<br>`date '2001-09-28' + time '03:00'` → `2001-09-28 03:00:00` |
| `interval + interval` → `interval`<br>간격을 더합니다<br>`interval '1 day' + interval '1 hour'` → `1 day 01:00:00` |
| `timestamp + interval` → `timestamp`<br>타임스탬프에 간격을 더합니다<br>`timestamp '2001-09-28 01:00' + interval '23 hours'` → `2001-09-29 00:00:00` |
| `time + interval` → `time`<br>시간에 간격을 더합니다<br>`time '01:00' + interval '3 hours'` → `04:00:00` |
| `- interval` → `interval`<br>간격의 부호를 반전합니다<br>`- interval '23 hours'` → `-23:00:00` |
| `date - date` → `integer`<br>날짜를 빼서 경과한 일수를 생성합니다<br>`date '2001-10-01' - date '2001-09-28'` → `3` |
| `date - integer` → `date`<br>날짜에서 일수를 뺍니다<br>`date '2001-10-01' - 7` → `2001-09-24` |
| `date - interval` → `timestamp`<br>날짜에서 간격을 뺍니다<br>`date '2001-09-28' - interval '1 hour'` → `2001-09-27 23:00:00` |
| `time - time` → `interval`<br>시간을 뺍니다<br>`time '05:00' - time '03:00'` → `02:00:00` |
| `time - interval` → `time`<br>시간에서 간격을 뺍니다<br>`time '05:00' - interval '2 hours'` → `03:00:00` |
| `timestamp - interval` → `timestamp`<br>타임스탬프에서 간격을 뺍니다<br>`timestamp '2001-09-28 23:00' - interval '23 hours'` → `2001-09-28 00:00:00` |
| `interval - interval` → `interval`<br>간격을 뺍니다<br>`interval '1 day' - interval '1 hour'` → `1 day -01:00:00` |
| `timestamp - timestamp` → `interval`<br>타임스탬프를 뺍니다([`justify_hours()`](#FUNCTION-JUSTIFY-HOURS)와 비슷하게 24시간 간격을 일로 변환)<br>`timestamp '2001-09-29 03:00' - timestamp '2001-07-27 12:00'` → `63 days 15:00:00` |
| `interval * double precision` → `interval`<br>간격에 스칼라를 곱합니다<br>`interval '1 second' * 900` → `00:15:00`<br>`interval '1 day' * 21` → `21 days`<br>`interval '1 hour' * 3.5` → `03:30:00` |
| `interval / double precision` → `interval`<br>간격을 스칼라로 나눕니다<br>`interval '1 hour' / 1.5` → `00:40:00` |

<a id="FUNCTIONS-DATETIME-TABLE"></a>**표 9.33. 날짜/시간 함수**

| 함수<br>설명<br>예 |
| --- |
| `age ( timestamp, timestamp )` → `interval`<br>인수를 빼서, 단순히 일수가 아니라 연과 월을 사용하는 "기호적인" 결과를 생성합니다<br>`age(timestamp '2001-04-10', timestamp '1957-06-13')` → `43 years 9 mons 27 days` |
| `age ( timestamp )` → `interval`<br>`current_date`(자정)에서 인수를 뺍니다<br>`age(timestamp '1957-06-13')` → `62 years 6 mons 10 days` |
| `clock_timestamp ( )` → `timestamp with time zone`<br>현재 날짜와 시간(문 실행 중에 바뀜). [9.9.5절](#FUNCTIONS-DATETIME-CURRENT)을 참고하세요<br>`clock_timestamp()` → `2019-12-23 14:39:53.662522-05` |
| `current_date` → `date`<br>현재 날짜. [9.9.5절](#FUNCTIONS-DATETIME-CURRENT)을 참고하세요<br>`current_date` → `2019-12-23` |
| `current_time` → `time with time zone`<br>현재 시각. [9.9.5절](#FUNCTIONS-DATETIME-CURRENT)을 참고하세요<br>`current_time` → `14:39:53.662522-05` |
| `current_time ( integer )` → `time with time zone`<br>제한된 정밀도의 현재 시각. [9.9.5절](#FUNCTIONS-DATETIME-CURRENT)을 참고하세요<br>`current_time(2)` → `14:39:53.66-05` |
| `current_timestamp` → `timestamp with time zone`<br>현재 날짜와 시간(현재 트랜잭션의 시작). [9.9.5절](#FUNCTIONS-DATETIME-CURRENT)을 참고하세요<br>`current_timestamp` → `2019-12-23 14:39:53.662522-05` |
| `current_timestamp ( integer )` → `timestamp with time zone`<br>제한된 정밀도의 현재 날짜와 시간(현재 트랜잭션의 시작). [9.9.5절](#FUNCTIONS-DATETIME-CURRENT)을 참고하세요<br>`current_timestamp(0)` → `2019-12-23 14:39:53-05` |
| `date_add ( timestamp with time zone, interval [, text ] )` → `timestamp with time zone`<br>`timestamp with time zone`에 `interval`을 더하며, 세 번째 인수로 지정한 시간대나 생략한 경우 현재 [TimeZone](runtime-config-client.md#GUC-TIMEZONE) 설정에 따라 시각과 일광 절약 시간 조정을 계산합니다. 인수가 두 개인 형식은 `timestamp with time zone + interval` 연산자와 동등합니다.<br>`date_add('2021-10-31 00:00:00+02'::timestamptz, '1 day'::interval, 'Europe/Warsaw')` → `2021-10-31 23:00:00+00` |
| `date_bin ( interval, timestamp, timestamp )` → `timestamp`<br>지정한 원점에 맞춘 지정한 간격에 입력을 배치합니다. [9.9.3절](#FUNCTIONS-DATETIME-BIN)을 참고하세요<br>`date_bin('15 minutes', timestamp '2001-02-16 20:38:40', timestamp '2001-02-16 20:05:00')` → `2001-02-16 20:35:00` |
| `date_part ( text, timestamp )` → `double precision`<br>타임스탬프의 하위 필드를 가져옵니다(`extract`와 동등). [9.9.1절](#FUNCTIONS-DATETIME-EXTRACT)을 참고하세요<br>`date_part('hour', timestamp '2001-02-16 20:38:40')` → `20` |
| `date_part ( text, interval )` → `double precision`<br>간격의 하위 필드를 가져옵니다(`extract`와 동등). [9.9.1절](#FUNCTIONS-DATETIME-EXTRACT)을 참고하세요<br>`date_part('month', interval '2 years 3 months')` → `3` |
| `date_subtract ( timestamp with time zone, interval [, text ] )` → `timestamp with time zone`<br>`timestamp with time zone`에서 `interval`을 빼며, 세 번째 인수로 지정한 시간대나 생략한 경우 현재 [TimeZone](runtime-config-client.md#GUC-TIMEZONE) 설정에 따라 시각과 일광 절약 시간 조정을 계산합니다. 인수가 두 개인 형식은 `timestamp with time zone - interval` 연산자와 동등합니다.<br>`date_subtract('2021-11-01 00:00:00+01'::timestamptz, '1 day'::interval, 'Europe/Warsaw')` → `2021-10-30 22:00:00+00` |
| `date_trunc ( text, timestamp )` → `timestamp`<br>지정한 정밀도로 자릅니다. [9.9.2절](#FUNCTIONS-DATETIME-TRUNC)을 참고하세요<br>`date_trunc('hour', timestamp '2001-02-16 20:38:40')` → `2001-02-16 20:00:00` |
| `date_trunc ( text, timestamp with time zone, text )` → `timestamp with time zone`<br>지정한 시간대에서 지정한 정밀도로 자릅니다. [9.9.2절](#FUNCTIONS-DATETIME-TRUNC)을 참고하세요<br>`date_trunc('day', timestamptz '2001-02-16 20:38:40+00', 'Australia/Sydney')` → `2001-02-16 13:00:00+00` |
| `date_trunc ( text, interval )` → `interval`<br>지정한 정밀도로 자릅니다. [9.9.2절](#FUNCTIONS-DATETIME-TRUNC)을 참고하세요<br>`date_trunc('hour', interval '2 days 3 hours 40 minutes')` → `2 days 03:00:00` |
| `extract ( field FROM timestamp )` → `numeric`<br>타임스탬프의 하위 필드를 가져옵니다. [9.9.1절](#FUNCTIONS-DATETIME-EXTRACT)을 참고하세요<br>`extract(hour FROM timestamp '2001-02-16 20:38:40')` → `20` |
| `extract ( field FROM interval )` → `numeric`<br>간격의 하위 필드를 가져옵니다. [9.9.1절](#FUNCTIONS-DATETIME-EXTRACT)을 참고하세요<br>`extract(month FROM interval '2 years 3 months')` → `3` |
| `isfinite ( date )` → `boolean`<br>유한한 날짜인지 검사합니다(+/-infinity가 아님)<br>`isfinite(date '2001-02-16')` → `true` |
| `isfinite ( timestamp )` → `boolean`<br>유한한 타임스탬프인지 검사합니다(+/-infinity가 아님)<br>`isfinite(timestamp 'infinity')` → `false` |
| `isfinite ( interval )` → `boolean`<br>유한한 간격인지 검사합니다(+/-infinity가 아님)<br>`isfinite(interval '4 hours')` → `true` |
| <a id="FUNCTION-JUSTIFY-DAYS"></a>`justify_days ( interval )` → `interval`<br>30일 기간을 월로 변환하여 간격을 조정합니다<br>`justify_days(interval '1 year 65 days')` → `1 year 2 mons 5 days` |
| <a id="FUNCTION-JUSTIFY-HOURS"></a>`justify_hours ( interval )` → `interval`<br>24시간 기간을 일로 변환하여 간격을 조정합니다<br>`justify_hours(interval '50 hours 10 minutes')` → `2 days 02:10:00` |
| `justify_interval ( interval )` → `interval`<br>추가적인 부호 조정과 함께 `justify_days`와 `justify_hours`를 사용하여 간격을 조정합니다<br>`justify_interval(interval '1 mon -1 hour')` → `29 days 23:00:00` |
| `localtime` → `time`<br>현재 시각. [9.9.5절](#FUNCTIONS-DATETIME-CURRENT)을 참고하세요<br>`localtime` → `14:39:53.662522` |
| `localtime ( integer )` → `time`<br>제한된 정밀도의 현재 시각. [9.9.5절](#FUNCTIONS-DATETIME-CURRENT)을 참고하세요<br>`localtime(0)` → `14:39:53` |
| `localtimestamp` → `timestamp`<br>현재 날짜와 시간(현재 트랜잭션의 시작). [9.9.5절](#FUNCTIONS-DATETIME-CURRENT)을 참고하세요<br>`localtimestamp` → `2019-12-23 14:39:53.662522` |
| `localtimestamp ( integer )` → `timestamp`<br>제한된 정밀도의 현재 날짜와 시간(현재 트랜잭션의 시작). [9.9.5절](#FUNCTIONS-DATETIME-CURRENT)을 참고하세요<br>`localtimestamp(2)` → `2019-12-23 14:39:53.66` |
| `make_date ( year int, month int, day int )` → `date`<br>연, 월, 일 필드로 날짜를 만듭니다(음수 연도는 기원전을 의미)<br>`make_date(2013, 7, 15)` → `2013-07-15` |
| `make_interval ( [ years int [, months int [, weeks int [, days int [, hours int [, mins int [, secs double precision ]]]]]]] )` → `interval`<br>연, 월, 주, 일, 시, 분, 초 필드로 간격을 만듭니다. 각 필드의 기본값은 0일 수 있습니다<br>`make_interval(days => 10)` → `10 days` |
| `make_time ( hour int, min int, sec double precision )` → `time`<br>시, 분, 초 필드로 시간을 만듭니다<br>`make_time(8, 15, 23.5)` → `08:15:23.5` |
| `make_timestamp ( year int, month int, mday int, hour int, min int, sec double precision )` → `timestamp`<br>연, 월, 일, 시, 분, 초 필드로 타임스탬프를 만듭니다(음수 연도는 기원전을 의미)<br>`make_timestamp(2013, 7, 15, 8, 15, 23.5)` → `2013-07-15 08:15:23.5` |
| `make_timestamptz ( year int, month int, mday int, hour int, min int, sec double precision [, timezone text ] )` → `timestamp with time zone`<br>연, 월, 일, 시, 분, 초 필드로 시간대 있는 타임스탬프를 만듭니다(음수 연도는 기원전을 의미). `timezone`을 지정하지 않으면 현재 시간대를 사용합니다. 예제에서는 세션 시간대가 `Europe/London`이라고 가정합니다<br>`make_timestamptz(2013, 7, 15, 8, 15, 23.5)` → `2013-07-15 08:15:23.5+01`<br>`make_timestamptz(2013, 7, 15, 8, 15, 23.5, 'America/New_York')` → `2013-07-15 13:15:23.5+01` |
| `now ( )` → `timestamp with time zone`<br>현재 날짜와 시간(현재 트랜잭션의 시작). [9.9.5절](#FUNCTIONS-DATETIME-CURRENT)을 참고하세요<br>`now()` → `2019-12-23 14:39:53.662522-05` |
| `random ( min date, max date )` → `date`<br>`random ( min timestamp, max timestamp )` → `timestamp`<br>`random ( min timestamptz, max timestamptz )` → `timestamptz`<br>`min` &lt;= x &lt;= `max` 범위의 난수 값을 반환합니다.<br>이 함수들은 [표 9.6](functions-math.md#FUNCTIONS-MATH-RANDOM-TABLE)에 나열된 함수와 같은 의사 난수 생성기를 사용하며, [`setseed()`](functions-math.md#FUNCTION-SETSEED) 호출에도 같은 방식으로 반응한다는 점에 유의하세요.<br>`random('1979-02-08'::date,'2025-07-03'::date)` → `1983-04-21`<br>`random('2000-01-01'::timestamptz, now())` → `2015-09-27 09:11:33.732707+00` |
| `statement_timestamp ( )` → `timestamp with time zone`<br>현재 날짜와 시간(현재 문의 시작). [9.9.5절](#FUNCTIONS-DATETIME-CURRENT)을 참고하세요<br>`statement_timestamp()` → `2019-12-23 14:39:53.662522-05` |
| `timeofday ( )` → `text`<br>현재 날짜와 시간(`clock_timestamp`와 비슷하지만 `text` 문자열). [9.9.5절](#FUNCTIONS-DATETIME-CURRENT)을 참고하세요<br>`timeofday()` → `Mon Dec 23 14:39:53.662522 2019 EST` |
| `transaction_timestamp ( )` → `timestamp with time zone`<br>현재 날짜와 시간(현재 트랜잭션의 시작). [9.9.5절](#FUNCTIONS-DATETIME-CURRENT)을 참고하세요<br>`transaction_timestamp()` → `2019-12-23 14:39:53.662522-05` |
| `to_timestamp ( double precision )` → `timestamp with time zone`<br>Unix epoch(1970-01-01 00:00:00+00 이후의 초)를 시간대 있는 타임스탬프로 변환합니다<br>`to_timestamp(1284352323)` → `2010-09-13 04:32:03+00` |

이 함수들 외에 SQL `OVERLAPS` 연산자도 지원합니다.

```text
(start1, end1) OVERLAPS (start2, end2)
(start1, length1) OVERLAPS (start2, length2)
```

이 표현식은 (끝점으로 정의된) 두 기간이 겹치면 참을, 겹치지 않으면 거짓을 냅니다. 끝점은 날짜, 시간 또는 타임스탬프의 쌍으로 지정하거나, 날짜, 시간 또는 타임스탬프 뒤에 간격이 오는 형태로 지정할 수 있습니다. 값의 쌍을 제공하면 시작과 끝 가운데 어느 것이든 먼저 쓸 수 있으며, `OVERLAPS`는 쌍에서 더 이른 값을 자동으로 시작으로 삼습니다. 각 기간은 반열린 구간 `start <= time < end`를 나타내는 것으로 간주되며, `start`와 `end`가 같으면 그 단일 순간을 나타냅니다. 이는 예를 들어 끝점만 공통인 두 기간은 겹치지 않는다는 의미입니다.

```text
SELECT (DATE '2001-02-16', DATE '2001-12-21') OVERLAPS
       (DATE '2001-10-30', DATE '2002-10-30');
Result: true
SELECT (DATE '2001-02-16', INTERVAL '100 days') OVERLAPS
       (DATE '2001-10-30', DATE '2002-10-30');
Result: false
SELECT (DATE '2001-10-29', DATE '2001-10-30') OVERLAPS
       (DATE '2001-10-30', DATE '2001-10-31');
Result: false
SELECT (DATE '2001-10-30', DATE '2001-10-30') OVERLAPS
       (DATE '2001-10-30', DATE '2001-10-31');
Result: true
```

`timestamp`나 `timestamp with time zone` 값에 `interval` 값을 더할 때(또는 `interval` 값을 뺄 때), `interval` 값의 월, 일, 마이크로초 필드는 차례로 처리됩니다. 먼저 0이 아닌 월 필드는 타임스탬프의 날짜를 표시된 월 수만큼 앞으로 또는 뒤로 옮깁니다. 이때 월중 일은 같게 유지하되, 새 달의 끝을 넘으면 그 달의 마지막 날을 사용합니다. (예를 들어 3월 31일에 1개월을 더하면 4월 30일이 되지만, 3월 31일에 2개월을 더하면 5월 31일이 됩니다.) 그런 다음 일 필드가 타임스탬프의 날짜를 표시된 일수만큼 앞으로 또는 뒤로 옮깁니다. 이 두 단계에서 현지 시각은 같게 유지됩니다. 마지막으로 0이 아닌 마이크로초 필드가 있으면 말 그대로 더하거나 뺍니다. DST를 인식하는 시간대에서 `timestamp with time zone` 값에 대한 산술을 수행할 때, 이는 (예를 들어) `interval '1 day'`를 더하거나 빼는 것이 `interval '24 hours'`를 더하거나 빼는 것과 반드시 결과가 같지는 않다는 의미입니다. 예를 들어 세션 시간대를 `America/Denver`로 설정하면 다음과 같습니다.

```text
SELECT timestamp with time zone '2005-04-02 12:00:00-07' + interval '1 day';
Result: 2005-04-03 12:00:00-06
SELECT timestamp with time zone '2005-04-02 12:00:00-07' + interval '24 hours';
Result: 2005-04-03 13:00:00-06
```

이는 시간대 `America/Denver`에서 `2005-04-03 02:00:00`에 일광 절약 시간이 바뀌면서 한 시간을 건너뛰었기 때문에 발생합니다.

달마다 일수가 다르므로 `age`가 반환하는 `months` 필드에 모호함이 있을 수 있다는 점에 유의하세요. PostgreSQL의 방식은 부분적인 달을 계산할 때 두 날짜 가운데 더 이른 날짜의 달을 사용합니다. 예를 들어 `age('2004-06-01', '2004-04-30')`은 4월을 사용하여 `1 mon 1 day`를 내지만, 5월을 사용하면 `1 mon 2 days`가 됩니다. 5월은 31일이고 4월은 30일뿐이기 때문입니다.

날짜와 타임스탬프의 뺄셈도 복잡할 수 있습니다. 뺄셈을 수행하는 개념적으로 단순한 방법 하나는 `EXTRACT(EPOCH FROM ...)`을 사용하여 각 값을 초 수로 변환한 다음 결과를 빼는 것입니다. 이렇게 하면 두 값 사이의 *초* 수가 생성됩니다. 이 방법은 각 달의 일수, 시간대 변경, 일광 절약 시간 조정을 반영합니다. "`-`" 연산자로 날짜나 타임스탬프 값을 빼면 같은 조정을 하면서 값 사이의 (24시간 단위) 일수와 시/분/초를 반환합니다. `age` 함수는 필드별로 뺄셈을 수행한 다음 음수 필드 값을 조정하여 연, 월, 일, 시/분/초를 반환합니다. 다음 쿼리는 이 방법들의 차이를 보여 줍니다. 예시 결과는 `timezone = 'US/Eastern'`으로 생성했으며, 사용한 두 날짜 사이에 일광 절약 시간 변경이 있습니다.

```text
SELECT EXTRACT(EPOCH FROM timestamptz '2013-07-01 12:00:00') -
       EXTRACT(EPOCH FROM timestamptz '2013-03-01 12:00:00');
Result: 10537200.000000
SELECT (EXTRACT(EPOCH FROM timestamptz '2013-07-01 12:00:00') -
        EXTRACT(EPOCH FROM timestamptz '2013-03-01 12:00:00'))
        / 60 / 60 / 24;
Result: 121.9583333333333333
SELECT timestamptz '2013-07-01 12:00:00' - timestamptz '2013-03-01 12:00:00';
Result: 121 days 23:00:00
SELECT age(timestamptz '2013-07-01 12:00:00', timestamptz '2013-03-01 12:00:00');
Result: 4 mons
```

## 9.9.1. `EXTRACT`, `date_part` {#FUNCTIONS-DATETIME-EXTRACT}

```text
EXTRACT(field FROM source)
```

`extract` 함수는 날짜/시간 값에서 연이나 시 같은 하위 필드를 가져옵니다. `source`는 `timestamp`, `date`, `time` 또는 `interval` 타입의 값 표현식이어야 합니다. (타임스탬프와 시간은 시간대가 있거나 없을 수 있습니다.) `field`는 원본 값에서 추출할 필드를 선택하는 식별자나 문자열입니다. 모든 필드가 모든 입력 데이터 타입에 유효한 것은 아닙니다. 예를 들어 하루보다 작은 필드는 `date`에서 추출할 수 없고, 하루 이상인 필드는 `time`에서 추출할 수 없습니다. `extract` 함수는 `numeric` 타입의 값을 반환합니다.

유효한 필드 이름은 다음과 같습니다.

`century`
:   세기. `interval` 값의 경우 연 필드를 100으로 나눈 값

    ```text
    SELECT EXTRACT(CENTURY FROM TIMESTAMP '2000-12-16 12:21:13');
    Result: 20
    SELECT EXTRACT(CENTURY FROM TIMESTAMP '2001-02-16 20:38:40');
    Result: 21
    SELECT EXTRACT(CENTURY FROM DATE '0001-01-01 AD');
    Result: 1
    SELECT EXTRACT(CENTURY FROM DATE '0001-12-31 BC');
    Result: -1
    SELECT EXTRACT(CENTURY FROM INTERVAL '2001 years');
    Result: 20
    ```

`day`
:   월중 일(1–31). `interval` 값의 경우 일수

    ```text
    SELECT EXTRACT(DAY FROM TIMESTAMP '2001-02-16 20:38:40');
    Result: 16
    SELECT EXTRACT(DAY FROM INTERVAL '40 days 1 minute');
    Result: 40
    ```

`decade`
:   연 필드를 10으로 나눈 값

    ```text
    SELECT EXTRACT(DECADE FROM TIMESTAMP '2001-02-16 20:38:40');
    Result: 200
    ```

`dow`
:   일요일(`0`)부터 토요일(`6`)까지의 요일

    ```text
    SELECT EXTRACT(DOW FROM TIMESTAMP '2001-02-16 20:38:40');
    Result: 5
    ```

    `extract`의 요일 번호 매기기는 `to_char(..., 'D')` 함수와 다르다는 점에 유의하세요.

`doy`
:   연중 일(1–365/366)

    ```text
    SELECT EXTRACT(DOY FROM TIMESTAMP '2001-02-16 20:38:40');
    Result: 47
    ```

`epoch`
:   `timestamp with time zone` 값의 경우 1970-01-01 00:00:00 UTC 이후의 초 수(그 이전의 타임스탬프는 음수). `date`와 `timestamp` 값의 경우 시간대나 일광 절약 규칙을 고려하지 않은, 1970-01-01 00:00:00 이후의 명목상 초 수. `interval` 값의 경우 간격의 총 초 수

    ```text
    SELECT EXTRACT(EPOCH FROM TIMESTAMP WITH TIME ZONE '2001-02-16 20:38:40.12-08');
    Result: 982384720.120000
    SELECT EXTRACT(EPOCH FROM TIMESTAMP '2001-02-16 20:38:40.12');
    Result: 982355920.120000
    SELECT EXTRACT(EPOCH FROM INTERVAL '5 days 3 hours');
    Result: 442800.000000
    ```

    `to_timestamp`를 사용하여 epoch 값을 다시 `timestamp with time zone`으로 변환할 수 있습니다.

    ```text
    SELECT to_timestamp(982384720.12);
    Result: 2001-02-17 04:38:40.12+00
    ```

    `date`나 `timestamp` 값에서 추출한 epoch에 `to_timestamp`를 적용하면 오해를 일으키는 결과가 나올 수 있다는 점에 주의하세요. 결과는 사실상 원래 값이 UTC로 주어졌다고 가정하지만, 실제로는 그렇지 않을 수 있습니다.

`hour`
:   시 필드(타임스탬프에서는 0–23, 간격에서는 제한 없음)

    ```text
    SELECT EXTRACT(HOUR FROM TIMESTAMP '2001-02-16 20:38:40');
    Result: 20
    ```

`isodow`
:   월요일(`1`)부터 일요일(`7`)까지의 요일

    ```text
    SELECT EXTRACT(ISODOW FROM TIMESTAMP '2001-02-18 20:38:40');
    Result: 7
    ```

    일요일을 제외하면 `dow`와 동일합니다. 이는 ISO 8601 요일 번호 매기기와 일치합니다.

`isoyear`
:   날짜가 속하는 ISO 8601 주 번호 연도

    ```text
    SELECT EXTRACT(ISOYEAR FROM DATE '2006-01-01');
    Result: 2005
    SELECT EXTRACT(ISOYEAR FROM DATE '2006-01-02');
    Result: 2006
    ```

    각 ISO 8601 주 번호 연도는 1월 4일이 들어 있는 주의 월요일에 시작하므로, 1월 초나 12월 말에는 ISO 연도가 그레고리력 연도와 다를 수 있습니다. 자세한 정보는 `week` 필드를 참고하세요.

`julian`
:   날짜나 타임스탬프에 해당하는 *율리우스일*. 현지 자정이 아닌 타임스탬프는 소수 값이 됩니다. 자세한 정보는 [B.7절](https://www.postgresql.org/docs/19/datetime-julian-dates.html)을 참고하세요.

    ```text
    SELECT EXTRACT(JULIAN FROM DATE '2006-01-01');
    Result: 2453737
    SELECT EXTRACT(JULIAN FROM TIMESTAMP '2006-01-01 12:00');
    Result: 2453737.50000000000000000000
    ```

`microseconds`
:   소수 부분을 포함한 초 필드에 1 000 000을 곱한 값. 전체 초를 포함한다는 점에 유의하세요

    ```text
    SELECT EXTRACT(MICROSECONDS FROM TIME '17:12:28.5');
    Result: 28500000
    ```

`millennium`
:   천년기. `interval` 값의 경우 연 필드를 1000으로 나눈 값

    ```text
    SELECT EXTRACT(MILLENNIUM FROM TIMESTAMP '2001-02-16 20:38:40');
    Result: 3
    SELECT EXTRACT(MILLENNIUM FROM INTERVAL '2001 years');
    Result: 2
    ```

    1900년대의 연도는 두 번째 천년기에 속합니다. 세 번째 천년기는 2001년 1월 1일에 시작했습니다.

`milliseconds`
:   소수 부분을 포함한 초 필드에 1000을 곱한 값. 전체 초를 포함한다는 점에 유의하세요.

    ```text
    SELECT EXTRACT(MILLISECONDS FROM TIME '17:12:28.5');
    Result: 28500.000
    ```

`minute`
:   분 필드(0–59)

    ```text
    SELECT EXTRACT(MINUTE FROM TIMESTAMP '2001-02-16 20:38:40');
    Result: 38
    ```

`month`
:   연중 월 번호(1–12). `interval` 값의 경우 월 수를 12로 나눈 나머지(0–11)

    ```text
    SELECT EXTRACT(MONTH FROM TIMESTAMP '2001-02-16 20:38:40');
    Result: 2
    SELECT EXTRACT(MONTH FROM INTERVAL '2 years 3 months');
    Result: 3
    SELECT EXTRACT(MONTH FROM INTERVAL '2 years 13 months');
    Result: 1
    ```

`quarter`
:   날짜가 속하는 분기(1–4). `interval` 값의 경우 월 필드를 3으로 나눈 값에 1을 더한 값

    ```text
    SELECT EXTRACT(QUARTER FROM TIMESTAMP '2001-02-16 20:38:40');
    Result: 1
    SELECT EXTRACT(QUARTER FROM INTERVAL '1 year 6 months');
    Result: 3
    ```

`second`
:   소수 초를 포함한 초 필드

    ```text
    SELECT EXTRACT(SECOND FROM TIMESTAMP '2001-02-16 20:38:40');
    Result: 40.000000
    SELECT EXTRACT(SECOND FROM TIME '17:12:28.5');
    Result: 28.500000
    ```

`timezone`
:   UTC로부터의 시간대 오프셋(초 단위). 양수 값은 UTC 동쪽의 시간대, 음수 값은 UTC 서쪽의 시간대에 해당합니다. (엄밀히 말하면 PostgreSQL은 윤초를 처리하지 않으므로 UTC를 사용하지 않습니다.)

`timezone_hour`
:   시간대 오프셋의 시 구성 요소

`timezone_minute`
:   시간대 오프셋의 분 구성 요소

`week`
:   연중 ISO 8601 주 번호. 정의에 따라 ISO 주는 월요일에 시작하고 한 해의 첫 번째 주에는 그해의 1월 4일이 들어 있습니다. 즉, 한 해의 첫 번째 목요일은 그해의 1주에 있습니다.

    ISO 주 번호 체계에서는 1월 초의 날짜가 전년도의 52번째나 53번째 주에 속하고, 12월 말의 날짜가 다음 해의 첫 번째 주에 속할 수 있습니다. 예를 들어 `2005-01-01`은 2004년의 53번째 주에, `2006-01-01`은 2005년의 52번째 주에, `2012-12-31`은 2013년의 첫 번째 주에 속합니다. 일관된 결과를 얻으려면 `isoyear` 필드를 `week`와 함께 사용하는 것이 좋습니다.

    `interval` 값의 경우 주 필드는 단순히 정수 일수를 7로 나눈 값입니다.

    ```text
    SELECT EXTRACT(WEEK FROM TIMESTAMP '2001-02-16 20:38:40');
    Result: 7
    SELECT EXTRACT(WEEK FROM INTERVAL '13 days 24 hours');
    Result: 1
    ```

`year`
:   연 필드. `0 AD`는 없으므로 `AD` 연도에서 `BC` 연도를 뺄 때는 주의해야 합니다.

    ```text
    SELECT EXTRACT(YEAR FROM TIMESTAMP '2001-02-16 20:38:40');
    Result: 2001
    ```

`interval` 값을 처리할 때 `extract` 함수는 간격 출력 함수가 사용하는 해석과 일치하는 필드 값을 생성합니다. 정규화되지 않은 간격 표현으로 시작하면 예상하지 못한 결과가 나올 수 있습니다. 예를 들면 다음과 같습니다.

```text
SELECT INTERVAL '80 minutes';
Result: 01:20:00
SELECT EXTRACT(MINUTES FROM INTERVAL '80 minutes');
Result: 20
```

!!! note "Note"

    입력 값이 +/-Infinity이면 `extract`는 단조 증가하는 필드(`timestamp` 입력의 경우 `epoch`, `julian`, `year`, `isoyear`, `decade`, `century`, `millennium`, `interval` 입력의 경우 `epoch`, `hour`, `day`, `year`, `decade`, `century`, `millennium`)에 대해 +/-Infinity를 반환합니다. 다른 필드에 대해서는 NULL이 반환됩니다. 9.6 이전의 PostgreSQL 버전은 무한 입력의 모든 경우에 0을 반환했습니다.

`extract` 함수는 주로 계산 처리를 위한 것입니다. 표시를 위해 날짜/시간 값의 형식을 지정하는 방법은 [9.8절](functions-formatting.md)을 참고하세요.

`date_part` 함수는 SQL 표준 함수 `extract`에 해당하는 전통적인 Ingres 함수를 본뜬 것입니다.

```text
date_part('field', source)
```

여기에서 `field` 매개변수는 이름이 아니라 문자열 값이어야 한다는 점에 유의하세요. `date_part`에 유효한 필드 이름은 `extract`와 같습니다. 역사적인 이유로 `date_part` 함수는 `double precision` 타입의 값을 반환합니다. 이 때문에 특정 용도에서 정밀도를 잃을 수 있습니다. 대신 `extract`를 사용하는 것을 권장합니다.

```text
SELECT date_part('day', TIMESTAMP '2001-02-16 20:38:40');
Result: 16
SELECT date_part('hour', INTERVAL '4 hours 3 minutes');
Result: 4
```

## 9.9.2. `date_trunc` {#FUNCTIONS-DATETIME-TRUNC}

함수 `date_trunc`는 개념적으로 숫자에 대한 `trunc` 함수와 비슷합니다.

```text
date_trunc(field, source [, time_zone ])
```

`source`는 `timestamp`, `timestamp with time zone` 또는 `interval` 타입의 값 표현식입니다. (`date`와 `time` 타입의 값은 각각 `timestamp`와 `interval`로 자동 캐스트됩니다.) `field`는 입력 값을 어느 정밀도로 자를지 선택합니다. 반환 값도 마찬가지로 `timestamp`, `timestamp with time zone` 또는 `interval` 타입이며, 선택한 필드보다 덜 중요한 모든 필드가 0(일과 월의 경우 1)으로 설정됩니다.

`field`에 유효한 값은 다음과 같습니다.

-   `microseconds`
-   `milliseconds`
-   `second`
-   `minute`
-   `hour`
-   `day`
-   `week`
-   `month`
-   `quarter`
-   `year`
-   `decade`
-   `century`
-   `millennium`

입력 값이 `timestamp with time zone` 타입이면 특정 시간대를 기준으로 자릅니다. 예를 들어 `day`로 자르면 그 시간대의 자정인 값이 생성됩니다. 기본적으로 현재 [TimeZone](runtime-config-client.md#GUC-TIMEZONE) 설정을 기준으로 자르지만, 선택적인 `time_zone` 인수를 제공하여 다른 시간대를 지정할 수 있습니다. 시간대 이름은 [8.5.3절](datatype-datetime.md#DATATYPE-TIMEZONES)에서 설명하는 어떤 방법으로든 지정할 수 있습니다.

`timestamp without time zone`이나 `interval` 입력을 처리할 때는 시간대를 지정할 수 없습니다. 이들은 항상 액면 그대로 받아들입니다.

예제는 다음과 같습니다(현지 시간대가 `America/New_York`이라고 가정).

```text
SELECT date_trunc('hour', TIMESTAMP '2001-02-16 20:38:40');
Result: 2001-02-16 20:00:00
SELECT date_trunc('year', TIMESTAMP '2001-02-16 20:38:40');
Result: 2001-01-01 00:00:00
SELECT date_trunc('day', TIMESTAMP WITH TIME ZONE '2001-02-16 20:38:40+00');
Result: 2001-02-16 00:00:00-05
SELECT date_trunc('day', TIMESTAMP WITH TIME ZONE '2001-02-16 20:38:40+00', 'Australia/Sydney');
Result: 2001-02-16 08:00:00-05
SELECT date_trunc('hour', INTERVAL '3 days 02:47:33');
Result: 3 days 02:00:00
```

## 9.9.3. `date_bin` {#FUNCTIONS-DATETIME-BIN}

함수 `date_bin`은 입력 타임스탬프를 지정한 원점에 맞춘 지정한 간격(*보폭(stride)*)에 "배치"합니다.

```text
date_bin(stride, source, origin)
```

`source`는 `timestamp`나 `timestamp with time zone` 타입의 값 표현식입니다. (`date` 타입의 값은 `timestamp`로 자동 캐스트됩니다.) `stride`는 `interval` 타입의 값 표현식입니다. 반환 값도 마찬가지로 `timestamp`나 `timestamp with time zone` 타입이며, `source`가 배치된 구간의 시작을 나타냅니다.

예를 들면 다음과 같습니다.

```text
SELECT date_bin('15 minutes', TIMESTAMP '2020-02-11 15:44:17', TIMESTAMP '2001-01-01');
Result: 2020-02-11 15:30:00
SELECT date_bin('15 minutes', TIMESTAMP '2020-02-11 15:44:17', TIMESTAMP '2001-01-01 00:02:30');
Result: 2020-02-11 15:32:30
```

온전한 단위(1분, 1시간 등)의 경우 유사한 `date_trunc` 호출과 같은 결과를 내지만, `date_bin`은 임의의 간격으로 자를 수 있다는 점이 다릅니다.

`stride` 간격은 0보다 커야 하며 월 이상의 단위를 포함할 수 없습니다.

## 9.9.4. `AT TIME ZONE`과 `AT LOCAL` {#FUNCTIONS-DATETIME-ZONECONVERT}

`AT TIME ZONE` 연산자는 시간대 *없는* 타임스탬프와 시간대 *있는* 타임스탬프 사이를 변환하고, `time with time zone` 값을 다른 시간대로 변환합니다. [표 9.34](#FUNCTIONS-DATETIME-ZONECONVERT-TABLE)에 그 변형이 나와 있습니다.

<a id="FUNCTIONS-DATETIME-ZONECONVERT-TABLE"></a>**표 9.34. `AT TIME ZONE`과 `AT LOCAL`의 변형**

| 연산자<br>설명<br>예 |
| --- |
| `timestamp without time zone AT TIME ZONE zone` → `timestamp with time zone`<br>주어진 값이 지정한 시간대에 있다고 가정하고, 주어진 시간대 *없는* 타임스탬프를 시간대 *있는* 타임스탬프로 변환합니다.<br>`timestamp '2001-02-16 20:38:40' AT TIME ZONE 'America/Denver'` → `2001-02-17 03:38:40+00` |
| `timestamp without time zone AT LOCAL` → `timestamp with time zone`<br>주어진 시간대 *없는* 타임스탬프를 세션의 `TimeZone` 값을 시간대로 하는, 시간대 *있는* 타임스탬프로 변환합니다.<br>`timestamp '2001-02-16 20:38:40' at local` → `2001-02-17 03:38:40+00` |
| `timestamp with time zone AT TIME ZONE zone` → `timestamp without time zone`<br>주어진 시간대 *있는* 타임스탬프를 그 시간대에서 나타나는 시간으로 된, 시간대 *없는* 타임스탬프로 변환합니다.<br>`timestamp with time zone '2001-02-16 20:38:40-05' AT TIME ZONE 'America/Denver'` → `2001-02-16 18:38:40` |
| `timestamp with time zone AT LOCAL` → `timestamp without time zone`<br>주어진 시간대 *있는* 타임스탬프를 세션의 `TimeZone` 값을 시간대로 하여 나타나는 시간으로 된, 시간대 *없는* 타임스탬프로 변환합니다.<br>`timestamp with time zone '2001-02-16 20:38:40-05' at local` → `2001-02-16 18:38:40` |
| `time with time zone AT TIME ZONE zone` → `time with time zone`<br>주어진 시간대 *있는* 시간을 새 시간대로 변환합니다. 날짜가 제공되지 않으므로 지정한 대상 시간대의 현재 활성 UTC 오프셋을 사용합니다.<br>`time with time zone '05:34:17-05' AT TIME ZONE 'UTC'` → `10:34:17+00` |
| `time with time zone AT LOCAL` → `time with time zone`<br>주어진 시간대 *있는* 시간을 새 시간대로 변환합니다. 날짜가 제공되지 않으므로 세션의 `TimeZone` 값의 현재 활성 UTC 오프셋을 사용합니다.<br>세션의 `TimeZone`이 `UTC`로 설정되어 있다고 가정하면 다음과 같습니다.<br>`time with time zone '05:34:17-05' at local` → `10:34:17+00` |

이 표현식들에서 원하는 시간대 `zone`은 텍스트 값(예: `'America/Los_Angeles'`)이나 간격(예: `INTERVAL '-08:00'`)으로 지정할 수 있습니다. 텍스트의 경우 시간대 이름은 [8.5.3절](datatype-datetime.md#DATATYPE-TIMEZONES)에서 설명하는 어떤 방법으로든 지정할 수 있습니다. 간격의 경우는 UTC로부터의 오프셋이 고정된 시간대에만 유용하므로 실제로는 그다지 흔하지 않습니다.

구문 `AT LOCAL`은 `AT TIME ZONE local`의 줄임 표기로 사용할 수 있으며, 여기에서 `local`은 세션의 `TimeZone` 값입니다.

예제는 다음과 같습니다(현재 [TimeZone](runtime-config-client.md#GUC-TIMEZONE) 설정이 `America/Los_Angeles`라고 가정).

```text
SELECT TIMESTAMP '2001-02-16 20:38:40' AT TIME ZONE 'America/Denver';
Result: 2001-02-16 19:38:40-08
SELECT TIMESTAMP WITH TIME ZONE '2001-02-16 20:38:40-05' AT TIME ZONE 'America/Denver';
Result: 2001-02-16 18:38:40
SELECT TIMESTAMP '2001-02-16 20:38:40' AT TIME ZONE 'Asia/Tokyo' AT TIME ZONE 'America/Chicago';
Result: 2001-02-16 05:38:40
SELECT TIMESTAMP WITH TIME ZONE '2001-02-16 20:38:40-05' AT LOCAL;
Result: 2001-02-16 17:38:40
SELECT TIMESTAMP WITH TIME ZONE '2001-02-16 20:38:40-05' AT TIME ZONE '+05';
Result: 2001-02-16 20:38:40
SELECT TIME WITH TIME ZONE '20:38:40-05' AT LOCAL;
Result: 17:38:40
```

첫 번째 예제는 시간대가 없는 값에 시간대를 추가하고 현재 `TimeZone` 설정을 사용하여 값을 표시합니다. 두 번째 예제는 시간대 있는 타임스탬프 값을 지정한 시간대로 이동하고 시간대 없는 값을 반환합니다. 이렇게 하면 현재 `TimeZone` 설정과 다른 값을 저장하고 표시할 수 있습니다. 세 번째 예제는 도쿄 시간을 시카고 시간으로 변환합니다. 네 번째 예제는 시간대 있는 타임스탬프 값을 현재 `TimeZone` 설정이 지정하는 시간대로 이동하고 시간대 없는 값을 반환합니다. 다섯 번째 예제는 [8.5.3절](datatype-datetime.md#DATATYPE-TIMEZONES)과 [부록 B](https://www.postgresql.org/docs/19/datetime-appendix.html)에서 설명하는 것처럼 POSIX 스타일 시간대 지정의 부호가 ISO-8601 날짜/시간 리터럴의 부호와 반대 의미를 갖는다는 것을 보여 줍니다.

여섯 번째 예제는 주의를 주기 위한 것입니다. 입력 값에 연결된 날짜가 없으므로 세션의 현재 날짜를 사용하여 변환합니다. 따라서 `'America/Los_Angeles'`는 일광 절약 시간을 시행하므로, 이 정적인 예제는 보는 시기에 따라 잘못된 결과를 보여 줄 수 있습니다.

함수 `timezone(zone, timestamp)`는 SQL을 준수하는 구성 `timestamp AT TIME ZONE zone`과 동등합니다.

함수 `timezone(zone, time)`은 SQL을 준수하는 구성 `time AT TIME ZONE zone`과 동등합니다.

함수 `timezone(timestamp)`는 SQL을 준수하는 구성 `timestamp AT LOCAL`과 동등합니다.

함수 `timezone(time)`은 SQL을 준수하는 구성 `time AT LOCAL`과 동등합니다.

## 9.9.5. 현재 날짜/시간 {#FUNCTIONS-DATETIME-CURRENT}

PostgreSQL은 현재 날짜 및 시간과 관련된 값을 반환하는 여러 함수를 제공합니다. 다음 SQL 표준 함수는 모두 현재 트랜잭션의 시작 시간을 기준으로 값을 반환합니다.

```text
CURRENT_DATE
CURRENT_TIME
CURRENT_TIMESTAMP
CURRENT_TIME(precision)
CURRENT_TIMESTAMP(precision)
LOCALTIME
LOCALTIMESTAMP
LOCALTIME(precision)
LOCALTIMESTAMP(precision)
```

`CURRENT_TIME`과 `CURRENT_TIMESTAMP`는 시간대 있는 값을 제공하고, `LOCALTIME`과 `LOCALTIMESTAMP`는 시간대 없는 값을 제공합니다.

`CURRENT_TIME`, `CURRENT_TIMESTAMP`, `LOCALTIME`, `LOCALTIMESTAMP`는 선택적으로 정밀도 매개변수를 받을 수 있으며, 이 경우 결과의 초 필드가 그만큼의 소수 자릿수로 반올림됩니다. 정밀도 매개변수가 없으면 결과는 사용 가능한 전체 정밀도로 제공됩니다.

몇 가지 예는 다음과 같습니다.

```text
SELECT CURRENT_TIME;
Result: 14:39:53.662522-05
SELECT CURRENT_DATE;
Result: 2019-12-23
SELECT CURRENT_TIMESTAMP;
Result: 2019-12-23 14:39:53.662522-05
SELECT CURRENT_TIMESTAMP(2);
Result: 2019-12-23 14:39:53.66-05
SELECT LOCALTIMESTAMP;
Result: 2019-12-23 14:39:53.662522
```

이 함수들은 현재 트랜잭션의 시작 시간을 반환하므로 트랜잭션 중에는 값이 바뀌지 않습니다. 이는 의도된 기능으로 간주됩니다. 단일 트랜잭션이 일관된 "현재" 시간 개념을 가질 수 있게 하여, 같은 트랜잭션 안의 여러 수정에 같은 타임스탬프가 찍히도록 하려는 것입니다.

!!! note "Note"

    다른 데이터베이스 시스템은 이 값들을 더 자주 갱신할 수 있습니다.

PostgreSQL은 현재 문의 시작 시간과, 함수를 호출한 순간의 실제 현재 시간을 반환하는 함수도 제공합니다. SQL 표준이 아닌 시간 함수의 전체 목록은 다음과 같습니다.

```text
transaction_timestamp()
statement_timestamp()
clock_timestamp()
timeofday()
now()
```

`transaction_timestamp()`는 `CURRENT_TIMESTAMP`와 동등하지만 무엇을 반환하는지 분명히 나타내도록 이름이 지어졌습니다. `statement_timestamp()`는 현재 문의 시작 시간(더 구체적으로는 클라이언트로부터 가장 최근의 명령 메시지를 받은 시간)을 반환합니다. `statement_timestamp()`와 `transaction_timestamp()`는 트랜잭션의 첫 번째 문에서는 같은 값을 반환하지만 이후 문에서는 다를 수 있습니다. `clock_timestamp()`는 실제 현재 시간을 반환하므로 단일 SQL 문 안에서도 값이 바뀝니다. `timeofday()`는 역사적인 PostgreSQL 함수입니다. `clock_timestamp()`처럼 실제 현재 시간을 반환하지만, `timestamp with time zone` 값이 아니라 형식이 지정된 `text` 문자열로 반환합니다. `now()`는 `transaction_timestamp()`와 동등한 전통적인 PostgreSQL 함수입니다.

모든 날짜/시간 데이터 타입은 현재 날짜와 시간(역시 트랜잭션 시작 시간으로 해석됨)을 지정하는 특수 리터럴 값 `now`도 받아들입니다. 따라서 다음 세 가지는 모두 같은 결과를 반환합니다.

```sql
SELECT CURRENT_TIMESTAMP;
SELECT now();
SELECT TIMESTAMP 'now';  -- but see tip below
```

!!! tip "Tip"

    테이블 열의 `DEFAULT` 절처럼 나중에 평가할 값을 지정할 때는 세 번째 형식을 사용하지 마세요. 시스템은 상수를 구문 분석하자마자 `now`를 `timestamp`로 변환하므로, 기본값이 필요할 때 테이블을 만든 시간이 사용됩니다! 처음 두 형식은 함수 호출이므로 기본값을 사용할 때까지 평가되지 않습니다. 따라서 기본적으로 행 삽입 시간을 사용하는 원하는 동작을 제공합니다. ([8.5.1.4절](datatype-datetime.md#DATATYPE-DATETIME-SPECIAL-VALUES)도 참고하세요.)

## 9.9.6. 실행 지연 {#FUNCTIONS-DATETIME-DELAY}

서버 프로세스의 실행을 지연하는 데 사용할 수 있는 함수는 다음과 같습니다.

```text
pg_sleep ( double precision )
pg_sleep_for ( interval )
pg_sleep_until ( timestamp with time zone )
```

`pg_sleep`은 주어진 초 수가 지날 때까지 현재 세션의 프로세스를 대기시킵니다. 소수 초 지연을 지정할 수 있습니다. `pg_sleep_for`는 대기 시간을 `interval`로 지정할 수 있게 하는 편의 함수입니다. `pg_sleep_until`은 특정한 깨어날 시간을 원할 때 사용하는 편의 함수입니다. 예를 들면 다음과 같습니다.

```sql
SELECT pg_sleep(1.5);
SELECT pg_sleep_for('5 minutes');
SELECT pg_sleep_until('tomorrow 03:00');
```

!!! note "Note"

    대기 간격의 실질적인 해상도는 플랫폼마다 다르며, 0.01초가 일반적인 값입니다. 대기 지연은 최소한 지정한 만큼 됩니다. 서버 부하 같은 요인에 따라 더 길어질 수 있습니다. 특히 `pg_sleep_until`은 정확히 지정한 시간에 깨어난다는 보장이 없지만, 더 일찍 깨어나지는 않습니다.

!!! warning "Warning"

    `pg_sleep`이나 그 변형을 호출할 때 세션이 필요 이상으로 많은 잠금을 보유하지 않도록 하세요. 그러지 않으면 다른 세션들이 대기 중인 프로세스를 기다려야 하여 전체 시스템이 느려질 수 있습니다.
