<!-- 원문: https://numpy.org/doc/stable/reference/arrays.datetime.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 날짜/시간과 시간 간격

NumPy 1.7부터 날짜/시간 기능을 네이티브로 지원하는 핵심 배열 데이터 타입이 있습니다. 이 데이터 타입의 이름은 [`datetime64`](arrays.scalars.md#numpy.datetime64 "numpy.datetime64")인데, [`datetime`](../../python/library/datetime.md#datetime.datetime "(in Python v3.15)")은 이미 Python 표준 라이브러리에서 사용하고 있기 때문입니다.

## Datetime64의 관례와 가정

Python의 [`date`](../../python/library/datetime.md#datetime.date "(in Python v3.15)") 클래스와 비슷하게, 날짜는 미래와 과거 양방향으로 무한히 확장된 현행 그레고리력으로 표현합니다. [[1]](#id3) 서기 1년부터 9999년까지 범위의 연도만 지원하는 Python [`date`](../../python/library/datetime.md#datetime.date "(in Python v3.15)")와 달리 [`datetime64`](arrays.scalars.md#numpy.datetime64 "numpy.datetime64")는 기원전 날짜도 허용합니다. 기원전 연도는 [천문학적 연도 표기](https://en.wikipedia.org/wiki/Astronomical_year_numbering) 관례를 따릅니다. 즉, 기원전 2년은 −1, 기원전 1년은 0, 서기 1년은 1로 표기합니다.

시각, 예를 들어 16:23:32.234는 자정부터 시, 분, 초, 소수 초를 세어 표현합니다. 즉, 00:00:00.000은 자정, 12:00:00.000은 정오입니다. 각 역일(calendar day)은 정확히 86400초입니다. 이는 시간대나 특정 시간 척도(UT1, UTC, TAI 등)에 대한 명시적인 개념이 없는 “naive” 시각입니다. [[2]](#id4)

[[1](#id1)]

1582년 10월 15일 공식 채택 이전으로 그레고리력을 확장하여 얻은 달력을 [역산 그레고리력(Proleptic Gregorian Calendar)](https://en.wikipedia.org/wiki/Proleptic_Gregorian_calendar)이라고 합니다.

[[2](#id2)]

역일당 86400초라는 가정은 오늘날의 상용시 척도인 UTC에는 유효하지 않습니다. 실제로 [윤초](https://en.wikipedia.org/wiki/Leap_second)가 있기 때문에 드물게 하루의 길이가 86401초 또는 86399초일 수 있습니다. 반면 하루가 86400초라는 가정은 TAI 시간 척도에서는 성립합니다. 윤초를 고려한 TAI와 TAI에서 UTC로의 변환에 대한 명시적인 지원은 제안되었지만 아직 구현되지 않았습니다. 아래의 [shortcomings](#shortcomings) 절도 참고하세요.

## 기본적인 날짜/시간

날짜/시간을 만드는 가장 기본적인 방법은 ISO 8601 날짜 또는 날짜/시간 형식의 문자열로 만드는 것입니다. 유닉스 에포크(1970년 1월 1일 00:00:00 UTC)를 기준으로 한 오프셋으로 정수에서 날짜/시간을 만들 수도 있습니다. 내부 저장 단위는 문자열의 형태에 따라 자동으로 선택되며, [날짜 단위](#arrays-dtypes-dateunits) 또는 [시간 단위](#arrays-dtypes-timeunits)일 수 있습니다. 날짜 단위는 년(‘Y’), 월(‘M’), 주(‘W’), 일(‘D’)이고, 시간 단위는 시(‘h’), 분(‘m’), 초(‘s’), 밀리초(‘ms’)와 SI 접두어가 붙은 몇 가지 추가적인 초 기반 단위입니다. [`datetime64`](arrays.scalars.md#numpy.datetime64 "numpy.datetime64") 데이터 타입은 “Not A Time” 값을 나타내는 문자열 “NAT”도 대소문자 조합에 관계없이 받습니다. 문자열 “now”도 지원되며 현재 UTC 시각을 반환합니다. 기본적으로 초(‘s’) 정밀도를 사용하지만, 다른 단위(예: ‘M’, ‘D’, ‘h’)를 지정하여 결과를 그 정밀도로 잘라낼 수 있습니다. 초보다 세밀한 단위(‘ms’나 ‘ns’ 등)도 지원되지만 소수 부분이 0으로 표시되어, 사실상 정수 초로 잘립니다. 문자열 “today”도 지원되며 현재 UTC 날짜를 일 정밀도로 반환합니다. `now`와 같은 정밀도 지정자도 지원합니다.

예

간단한 ISO 날짜:

```python
>>> import numpy as np
```

```python
>>> np.datetime64('2005-02-25')
np.datetime64('2005-02-25')
```

정수와 날짜 단위로 생성한, UNIX 에포크로부터 1년 뒤:

```python
>>> np.datetime64(1, 'Y')
np.datetime64('1971')
```

단위로 월 사용:

```python
>>> np.datetime64('2005-02')
np.datetime64('2005-02')
```

월만 지정하되 ‘일’ 단위를 강제:

```python
>>> np.datetime64('2005-02', 'D')
np.datetime64('2005-02-01')
```

날짜와 시각으로 생성:

```python
>>> np.datetime64('2005-02-25T03:30')
np.datetime64('2005-02-25T03:30')
```

NAT(시각이 아님):

```python
>>> np.datetime64('nat', 'D')
np.datetime64('NaT', 'D')
```

현재 시각(UTC, 기본 초 단위 정밀도):

```python
>>> np.datetime64('now')
np.datetime64('2025-08-05T02:22:14')  # result will depend on the current time
```

```python
>>> np.datetime64('now', 'D')
np.datetime64('2025-08-05')
```

```python
>>> np.datetime64('now', 'ms')
np.datetime64('2025-08-05T02:22:14.000')
```

현재 날짜:

```python
>>> np.datetime64('today')
np.datetime64('2025-08-05')  # result will depend on the current date
```

문자열로 날짜/시간 배열을 만들 때도 일반 단위의 datetime 타입을 사용하여 입력으로부터 단위를 자동으로 선택할 수 있습니다.

버전 2.5부터 폐지됨: [`timedelta64`](arrays.scalars.md#numpy.timedelta64 "numpy.timedelta64")의 일반 단위는 NumPy 2.5에서 사용 중단되었으며 향후 오류를 발생시킬 것입니다. 이 변경에 따라 이제 [`datetime64`](arrays.scalars.md#numpy.datetime64 "numpy.datetime64")의 `NaT`에는 명시적인 시간 단위가 있어야 합니다.

예

```python
>>> import numpy as np
```

```python
>>> np.array(['2007-07-13', '2006-01-13', '2010-08-13'], dtype=np.datetime64)
array(['2007-07-13', '2006-01-13', '2010-08-13'], dtype='datetime64[D]')
```

```python
>>> np.array(['2001-01-01T12:00', '2002-02-03T13:56:03.172'], dtype=np.datetime64)
array(['2001-01-01T12:00:00.000', '2002-02-03T13:56:03.172'],
      dtype='datetime64[ms]')
```

주어진 단위의 POSIX 타임스탬프를 나타내는 정수로 날짜/시간 배열을 구성할 수 있습니다.

예

```python
>>> import numpy as np
```

```python
>>> np.array([0, 1577836800], dtype='datetime64[s]')
array(['1970-01-01T00:00:00', '2020-01-01T00:00:00'],
      dtype='datetime64[s]')
```

```python
>>> np.array([0, 1577836800000]).astype('datetime64[ms]')
array(['1970-01-01T00:00:00.000', '2020-01-01T00:00:00.000'],
      dtype='datetime64[ms]')
```

datetime 타입은 많은 일반적인 NumPy 함수와 함께 동작합니다. 예를 들어 [`arange`](https://numpy.org/doc/2.5/reference/generated/numpy.arange.html#numpy.arange "(numpyref에서)")를 사용하여 날짜의 범위를 생성할 수 있습니다.

예

한 달의 모든 날짜:

```python
>>> import numpy as np
```

```python
>>> np.arange('2005-02', '2005-03', dtype='datetime64[D]')
array(['2005-02-01', '2005-02-02', '2005-02-03', '2005-02-04',
       '2005-02-05', '2005-02-06', '2005-02-07', '2005-02-08',
       '2005-02-09', '2005-02-10', '2005-02-11', '2005-02-12',
       '2005-02-13', '2005-02-14', '2005-02-15', '2005-02-16',
       '2005-02-17', '2005-02-18', '2005-02-19', '2005-02-20',
       '2005-02-21', '2005-02-22', '2005-02-23', '2005-02-24',
       '2005-02-25', '2005-02-26', '2005-02-27', '2005-02-28'],
      dtype='datetime64[D]')
```

datetime 객체는 하나의 시점을 나타냅니다. 두 날짜/시간의 단위가 다르더라도 같은 시점을 나타낼 수 있으며, 월과 같은 큰 단위에서 일과 같은 작은 단위로 변환하는 것은 시점이 여전히 정확하게 표현되므로 ‘안전한(safe)’ 캐스팅으로 간주됩니다.

예

```python
>>> import numpy as np
```

```python
>>> np.datetime64('2005') == np.datetime64('2005-01-01')
True
```

```python
>>> np.datetime64('2010-03-14T15') == np.datetime64('2010-03-14T15:00:00.00')
True
```

버전 1.11.0부터 폐지됨: NumPy는 시간대 정보를 저장하지 않습니다. 하위 호환성을 위해 datetime64는 여전히 시간대 오프셋을 파싱하며, UTC±00:00(Zulu 시각)으로 변환하여 처리합니다. 이 동작은 사용 중단되었으며 향후 오류를 발생시킬 것입니다.

## 날짜/시간과 시간 간격의 산술 연산

NumPy에서는 두 날짜/시간 값을 뺄 수 있으며, 이 연산은 시간 단위가 있는 숫자를 만듭니다. NumPy의 핵심에는 물리량 체계가 없으므로 [`datetime64`](arrays.scalars.md#numpy.datetime64 "numpy.datetime64")를 보완하기 위해 [`timedelta64`](arrays.scalars.md#numpy.timedelta64 "numpy.timedelta64") 데이터 타입이 만들어졌습니다. [`timedelta64`](arrays.scalars.md#numpy.timedelta64 "numpy.timedelta64")의 인수는 단위의 개수를 나타내는 숫자와 (D)ay(일), (M)onth(월), (Y)ear(년), (h)ours(시), (m)inutes(분), (s)econds(초) 같은 날짜/시간 단위입니다. [`timedelta64`](arrays.scalars.md#numpy.timedelta64 "numpy.timedelta64") 데이터 타입은 숫자 대신 “Not A Time” 값을 나타내는 문자열 “NAT”도 받습니다.

예

```python
>>> import numpy as np
```

```python
>>> np.timedelta64(1, 'D')
np.timedelta64(1,'D')
```

```python
>>> np.timedelta64(4, 'h')
np.timedelta64(4,'h')
```

```python
>>> np.timedelta64('nAt', 'D')
np.timedelta64('NaT', 'D')
```

날짜/시간과 시간 간격을 함께 사용하면 간단한 날짜/시간 계산을 할 수 있습니다.

예

```python
>>> import numpy as np
```

```python
>>> np.datetime64('2009-01-01') - np.datetime64('2008-01-01')
np.timedelta64(366,'D')
```

```python
>>> np.datetime64('2009') + np.timedelta64(20, 'D')
np.datetime64('2009-01-21')
```

```python
>>> np.datetime64('2011-06-15T00:00') + np.timedelta64(12, 'h')
np.datetime64('2011-06-15T12:00')
```

```python
>>> np.timedelta64(1,'W') / np.timedelta64(1,'D')
7.0
```

```python
>>> np.timedelta64(1,'W') % np.timedelta64(10,'D')
np.timedelta64(7,'D')
```

```python
>>> np.datetime64('nat', 'D') - np.datetime64('2009-01-01')
np.timedelta64('NaT','D')
```

```python
>>> np.datetime64('2009-01-01') + np.timedelta64('nat', 'D')
np.datetime64('NaT', 'D')
```

특별하게 취급되는 시간 간격 단위가 두 개(‘Y’ 년과 ‘M’ 월) 있는데, 이들이 나타내는 시간의 양은 사용되는 시점에 따라 달라지기 때문입니다. 시간 간격의 일 단위는 24시간과 같지만, 월과 년 단위는 ‘unsafe’ 캐스팅을 사용하지 않고는 일로 직접 변환할 수 없습니다.

[`numpy.ndarray.astype`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.astype.html#numpy.ndarray.astype "(numpyref에서)") 메서드를 사용하여 월/년을 일로 안전하지 않게(unsafe) 변환할 수 있습니다. 이 변환은 400년 윤년 주기에서 평균값을 계산하는 방식을 따릅니다.

예

```python
>>> import numpy as np
```

```python
>>> a = np.timedelta64(1, 'Y')
```

```python
>>> np.timedelta64(a, 'M')
numpy.timedelta64(12,'M')
```

```python
>>> np.timedelta64(a, 'D')
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
TypeError: Cannot cast NumPy timedelta64 scalar from metadata [Y] to [D] according to the rule 'same_kind'
```

## 날짜/시간 단위

Datetime과 Timedelta 데이터 타입은 많은 시간 단위와, 입력 데이터에 따라 다른 어떤 단위로든 강제 변환될 수 있는 일반 단위를 지원합니다. 일반 단위는 NumPy 2.5부터 사용 중단되었으며 향후 오류를 발생시킬 것입니다. 마이그레이션 지침은 아래의 [migration guide for deprecation of generic units](#migration-guide-for-deprecation-of-generic-units) 절에 있습니다.

날짜/시간은 항상 1970-01-01T00:00 에포크를 기준으로 저장됩니다. 따라서 지원되는 날짜는 항상 에포크를 중심으로 대칭인 구간이며, 아래 표에서는 이를 “시간 범위”라고 합니다.

범위의 길이는 64비트 정수의 범위에 날짜 또는 단위의 길이를 곱한 것입니다. 예를 들어 ‘W’(주)의 시간 범위는 ‘D’(일)의 시간 범위보다 정확히 7배 길고, ‘D’(일)의 시간 범위는 ‘h’(시)의 시간 범위보다 정확히 24배 깁니다.

날짜 단위는 다음과 같습니다.

| 코드 | 의미 | 시간 범위(상대) | 시간 범위(절대) |
| --- | --- | --- | --- |
| Y | 년 | +/- 9.2e18년 | [9.2e18 BC, 9.2e18 AD] |
| M | 월 | +/- 7.6e17년 | [7.6e17 BC, 7.6e17 AD] |
| W | 주 | +/- 1.7e17년 | [1.7e17 BC, 1.7e17 AD] |
| D | 일 | +/- 2.5e16년 | [2.5e16 BC, 2.5e16 AD] |

시간 단위는 다음과 같습니다.

| 코드 | 의미 | 시간 범위(상대) | 시간 범위(절대) |
| --- | --- | --- | --- |
| h | 시 | +/- 1.0e15년 | [1.0e15 BC, 1.0e15 AD] |
| m | 분 | +/- 1.7e13년 | [1.7e13 BC, 1.7e13 AD] |
| s | 초 | +/- 2.9e11년 | [2.9e11 BC, 2.9e11 AD] |
| ms | 밀리초 | +/- 2.9e8년 | [ 2.9e8 BC, 2.9e8 AD] |
| us / μs | 마이크로초 | +/- 2.9e5년 | [290301 BC, 294241 AD] |
| ns | 나노초 | +/- 292년 | [ 1678 AD, 2262 AD] |
| ps | 피코초 | +/- 106일 | [ 1969 AD, 1970 AD] |
| fs | 펨토초 | +/- 2.6시간 | [ 1969 AD, 1970 AD] |
| as | 아토초 | +/- 9.2초 | [ 1969 AD, 1970 AD] |

## 날짜/시간과 시간 간격을 Python 객체로 변환하기

NumPy는 [`datetime64`](arrays.scalars.md#numpy.datetime64 "numpy.datetime64")와 [`timedelta64`](arrays.scalars.md#numpy.timedelta64 "numpy.timedelta64")를 Python 객체(예: `tuple`, `list`, [`datetime.datetime`](../../python/library/datetime.md#datetime.datetime "(in Python v3.15)"))로 변환할 때 엄격한 규약을 따릅니다.

규약은 다음 표에 설명되어 있습니다.

| 입력 타입 | [`datetime64`](arrays.scalars.md#numpy.datetime64 "numpy.datetime64")의 경우 | [`timedelta64`](arrays.scalars.md#numpy.timedelta64 "numpy.timedelta64")의 경우 |
| --- | --- | --- |
| `NaT` | `None` | `None` |
| ns/ps/fs/as | `int` | `int` |
| μs/ms/s/m/h | [`datetime.datetime`](../../python/library/datetime.md#datetime.datetime "(in Python v3.15)") | [`datetime.timedelta`](../../python/library/datetime.md#datetime.timedelta "(in Python v3.15)") |
| D/W(선형 단위) | [`datetime.date`](../../python/library/datetime.md#datetime.date "(in Python v3.15)") | [`datetime.timedelta`](../../python/library/datetime.md#datetime.timedelta "(in Python v3.15)") |
| Y/M(비선형 단위) | [`datetime.date`](../../python/library/datetime.md#datetime.date "(in Python v3.15)") | `int` |
| 일반 단위 | [`datetime.date`](../../python/library/datetime.md#datetime.date "(in Python v3.15)") | `int` |

버전 2.5부터 폐지됨: [`timedelta64`](arrays.scalars.md#numpy.timedelta64 "numpy.timedelta64")의 일반 단위는 NumPy 2.5에서 사용 중단되었으며 향후 오류를 발생시킬 것입니다.

예

```python
>>> import numpy as np
```

```python
>>> type(np.datetime64('NaT', 'D').item())
<class 'NoneType'>
```

```python
>>> type(np.timedelta64('NaT', 'D').item())
<class 'NoneType'>
```

```python
>>> type(np.timedelta64(123, 'ns').item())
<class 'int'>
```

```python
>>> type(np.datetime64('2025-01-01T12:00:00.123456').item())
<class 'datetime.datetime'>
```

```python
>>> type(np.timedelta64(10, 'D').item())
<class 'datetime.timedelta'>
```

[`datetime64`](arrays.scalars.md#numpy.datetime64 "numpy.datetime64")와 [`timedelta64`](arrays.scalars.md#numpy.timedelta64 "numpy.timedelta64")를 `int`, `float`, `str` 같은 Python 타입에 대해 변환하는 경우, 대응하는 반환 타입은 `np.str_`, `np.int64`, `np.float64`가 됩니다.

예

```python
>>> import numpy as np
```

```python
>>> type(np.timedelta64(1, 'D').astype(int))
<class 'numpy.int64'>
```

```python
>>> type(np.datetime64('2025-01-01T12:00:00.123456').astype(float))
<class 'numpy.float64'>
```

```python
>>> type(np.timedelta64(123, 'ns').astype(str))
<class 'numpy.str_'>
```

## 영업일 기능

특정 요일만 유효한 맥락에서 날짜/시간을 사용할 수 있도록 NumPy에는 “busday”(영업일) 함수 모음이 있습니다.

busday 함수의 기본값은 월요일부터 금요일까지(통상적인 영업일)만 유효한 날로 보는 것입니다. 구현은 유효한 날을 나타내는 7개의 불리언 플래그가 들어 있는 “weekmask”를 기반으로 하며, 다른 유효일 집합을 지정하는 사용자 정의 weekmask도 사용할 수 있습니다.

“busday” 함수는 추가로 “휴일” 날짜 목록, 즉 유효한 날이 아닌 특정 날짜들을 확인할 수 있습니다.

[`busday_offset`](https://numpy.org/doc/2.5/reference/generated/numpy.busday_offset.html#numpy.busday_offset "(numpyref에서)") 함수를 사용하면 단위가 ‘D’(일)인 날짜/시간에 영업일로 지정한 오프셋을 적용할 수 있습니다.

예

```python
>>> import numpy as np
```

```python
>>> np.busday_offset('2011-06-23', 1)
np.datetime64('2011-06-24')
```

```python
>>> np.busday_offset('2011-06-23', 2)
np.datetime64('2011-06-27')
```

입력 날짜가 주말이나 휴일이면 [`busday_offset`](https://numpy.org/doc/2.5/reference/generated/numpy.busday_offset.html#numpy.busday_offset "(numpyref에서)")은 먼저 규칙을 적용하여 날짜를 유효한 영업일로 이동(roll)한 다음 오프셋을 적용합니다. 기본 규칙은 ‘raise’로, 단순히 예외를 발생시킵니다. 가장 흔히 사용하는 규칙은 ‘forward’와 ‘backward’입니다.

예

```python
>>> import numpy as np
```

```python
>>> np.busday_offset('2011-06-25', 2)
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
ValueError: Non-business day date in busday_offset
```

```python
>>> np.busday_offset('2011-06-25', 0, roll='forward')
np.datetime64('2011-06-27')
```

```python
>>> np.busday_offset('2011-06-25', 2, roll='forward')
np.datetime64('2011-06-29')
```

```python
>>> np.busday_offset('2011-06-25', 0, roll='backward')
np.datetime64('2011-06-24')
```

```python
>>> np.busday_offset('2011-06-25', 2, roll='backward')
np.datetime64('2011-06-28')
```

경우에 따라 원하는 답을 얻으려면 roll과 offset을 적절히 사용해야 합니다.

예

어떤 날짜 당일 또는 그 이후의 첫 영업일:

```python
>>> import numpy as np
```

```python
>>> np.busday_offset('2011-03-20', 0, roll='forward')
np.datetime64('2011-03-21')
>>> np.busday_offset('2011-03-22', 0, roll='forward')
np.datetime64('2011-03-22')
```

어떤 날짜보다 확실히 뒤인 첫 영업일:

```python
>>> np.busday_offset('2011-03-20', 1, roll='backward')
np.datetime64('2011-03-21')
>>> np.busday_offset('2011-03-22', 1, roll='backward')
np.datetime64('2011-03-23')
```

이 함수는 휴일 같은 특정한 날을 계산하는 데도 유용합니다. 캐나다와 미국에서 어머니의 날은 5월 둘째 일요일이며, 사용자 정의 weekmask로 계산할 수 있습니다.

예

```python
>>> import numpy as np
```

```python
>>> np.busday_offset('2012-05', 1, roll='forward', weekmask='Sun')
np.datetime64('2012-05-13')
```

한 가지 weekmask와 휴일 조합으로 많은 영업일 날짜를 조작할 때 성능이 중요하다면, 필요한 데이터를 최적화된 형태로 저장하는 [`busdaycalendar`](https://numpy.org/doc/2.5/reference/generated/numpy.busdaycalendar.html#numpy.busdaycalendar "(numpyref에서)") 객체가 있습니다.

### np.is_busday():

[`datetime64`](arrays.scalars.md#numpy.datetime64 "numpy.datetime64") 값이 유효한 날인지 검사하려면 [`is_busday`](https://numpy.org/doc/2.5/reference/generated/numpy.is_busday.html#numpy.is_busday "(numpyref에서)")를 사용합니다.

예

```python
>>> import numpy as np
```

```python
>>> np.is_busday(np.datetime64('2011-07-15'))  # a Friday
True
>>> np.is_busday(np.datetime64('2011-07-16')) # a Saturday
False
>>> np.is_busday(np.datetime64('2011-07-16'), weekmask="Sat Sun")
True
>>> a = np.arange(np.datetime64('2011-07-11'), np.datetime64('2011-07-18'))
>>> np.is_busday(a)
array([ True,  True,  True,  True,  True, False, False])
```

### np.busday_count():

지정한 datetime64 날짜 범위에 유효한 날이 며칠 있는지 알아내려면 [`busday_count`](https://numpy.org/doc/2.5/reference/generated/numpy.busday_count.html#numpy.busday_count "(numpyref에서)")를 사용합니다.

예

```python
>>> import numpy as np
```

```python
>>> np.busday_count(np.datetime64('2011-07-11'), np.datetime64('2011-07-18'))
5
>>> np.busday_count(np.datetime64('2011-07-18'), np.datetime64('2011-07-11'))
-5
```

datetime64 일 값의 배열이 있고 그중 유효한 날짜가 몇 개인지 세려면 다음과 같이 할 수 있습니다.

예

```python
>>> import numpy as np
```

```python
>>> a = np.arange(np.datetime64('2011-07-11'), np.datetime64('2011-07-18'))
>>> np.count_nonzero(np.is_busday(a))
5
```

### 사용자 정의 weekmask

다음은 사용자 정의 weekmask 값의 여러 예입니다. 이 예들은 월요일부터 금요일까지가 유효한 날이라는 “busday” 기본값을 지정합니다.

몇 가지 예는 다음과 같습니다:

```python
# Positional sequences; positions are Monday through Sunday.
# Length of the sequence must be exactly 7.
weekmask = [1, 1, 1, 1, 1, 0, 0]
# list or other sequence; 0 == invalid day, 1 == valid day
weekmask = "1111100"
# string '0' == invalid day, '1' == valid day

# string abbreviations from this list: Mon Tue Wed Thu Fri Sat Sun
weekmask = "Mon Tue Wed Thu Fri"
# any amount of whitespace is allowed; abbreviations are case-sensitive.
weekmask = "MonTue Wed  Thu\tFri"
```

## Datetime64의 단점

모든 날의 길이가 정확히 86400초라는 가정 덕분에 [`datetime64`](arrays.scalars.md#numpy.datetime64 "numpy.datetime64")는 Python [`datetime`](../../python/library/datetime.md#module-datetime "(in Python v3.15)") 및 “POSIX 시간” 의미론과 대체로 호환됩니다. 따라서 이들은 모두 UTC 시간 척도와 과거 시각 결정에 관해 잘 알려진 같은 단점을 공유합니다. 완전하지는 않은 간략한 요약은 다음과 같습니다.

- 양의 윤초 동안에 발생하는 유효한 UTC 타임스탬프를 파싱할 수 없습니다.

  예

  “2016-12-31 23:59:60 UTC”는 윤초였으므로 “2016-12-31 23:59:60.450 UTC”는 유효한 타임스탬프이지만 [`datetime64`](arrays.scalars.md#numpy.datetime64 "numpy.datetime64")로 파싱할 수 없습니다.

  ```python
  >>> import numpy as np
  ```

  ```python
  >>> np.datetime64("2016-12-31 23:59:60.450")
  Traceback (most recent call last):
    File "<stdin>", line 1, in <module>
  ValueError: Seconds out of range in datetime string "2016-12-31 23:59:60.450"
  ```
- 두 UTC 날짜 사이의 Timedelta64 계산은 정수 개의 SI 초만큼 틀릴 수 있습니다.

  예

  “2021-01-01 12:56:23.423 UTC”와 “2001-01-01 00:00:00.000 UTC” 사이의 SI 초 수를 계산합니다.

  ```python
  >>> import numpy as np
  ```

  ```python
  >>> (
  ...   np.datetime64("2021-01-01 12:56:23.423")
  ...   - np.datetime64("2001-01-01")
  ... ) / np.timedelta64(1, "s")
  631198583.423
  ```

  그러나 2001년과 2021년 사이에 윤초가 5번 있었으므로 올바른 답은 *631198588.423* SI 초입니다.
- 과거 날짜에 대한 Timedelta64 계산은 기대와 달리 SI 초를 반환하지 않습니다.

  예

  > “000-01-01 UT”와 “1600-01-01 UT” 사이의 초 수를 계산합니다. 여기서 UT는 [세계시](https://en.wikipedia.org/wiki/Universal_Time)입니다.

  ```python
  >>> import numpy as np
  ```

  ```python
  >>> a = np.datetime64("0000-01-01", "us")
  >>> b = np.datetime64("1600-01-01", "us")
  >>> b - a
  numpy.timedelta64(50491123200000000,'us')
  ```

  계산 결과인 *50491123200* 초는 경과한 일수(*584388*)에 *86400* 초를 곱해 얻은 값으로, 지구의 자전과 동기화된 시계의 초 수입니다. SI 초 단위의 정확한 값은 추정만 할 수 있으며, 예를 들어 [Measurement of the Earth’s rotation: 720 BC to AD 2015, 2016, Royal Society’s Proceedings A 472, by Stephenson et.al.](https://doi.org/10.1098/rspa.2016.0404)에 발표된 데이터를 사용할 수 있습니다. 합리적인 추정값은 *50491112870 ± 90* 초이며, 10330초의 차이가 있습니다.

## 일반 단위 사용 중단에 대한 마이그레이션 안내

[`timedelta64`](arrays.scalars.md#numpy.timedelta64 "numpy.timedelta64")의 일반 단위는 NumPy 2.5부터 사용 중단되었으며 향후 오류를 발생시킬 것입니다. 이 절에서는 향후의 오류를 피하기 위해 [`timedelta64`](arrays.scalars.md#numpy.timedelta64 "numpy.timedelta64")와 [`datetime64`](arrays.scalars.md#numpy.datetime64 "numpy.datetime64")의 일반 단위를 사용하는 코드를 갱신하는 방법을 안내합니다.

간단한 방법은 일반 단위를 ‘D’(일), ‘h’(시), ‘m’(분), ‘s’(초) 등의 특정 시간 단위로 바꾸는 것입니다. 어떤 시간 단위를 선택할지는 코드의 맥락과 필요한 정밀도 수준에 따라 달라집니다.

예

```python
>>> import numpy as np
```

```python
>>> # Old code using generic units of timedelta64
>>> np.timedelta64(5, "s") + 1
DeprecationWarning: The 'generic' unit for NumPy timedelta is deprecated, and will raise an error in the future. This includes implicit conversion of bare integers (e.g. `+ 1`).Please use a specific unit instead.
```

```python
>>> # Updated code using a specific time unit
>>> np.timedelta64(5, "s") + np.timedelta64(1, "s")
np.timedelta64(6,'s')
```

[`timedelta64`](arrays.scalars.md#numpy.timedelta64 "numpy.timedelta64") 객체를 비교할 때는 두 피연산자가 `0`을 나타내더라도 반드시 같은 특정 시간 단위를 사용하십시오.

```python
>>> np.timedelta64(0, "s") == 0
DeprecationWarning: The 'generic' unit for NumPy timedelta is deprecated, and will raise an error in the future. This includes implicit conversion of bare integers (e.g. `== 0`).Please use a specific unit instead.
np.True_
```

```python
>>> np.timedelta64(0, "s") == np.timedelta64(0, "s")
np.True_
```

`numpy.testing.assert_allclose`로 [`timedelta64`](arrays.scalars.md#numpy.timedelta64 "numpy.timedelta64") 객체를 비교할 때는 `atol` 매개변수에도 반드시 특정 시간 단위를 설정하십시오.

```python
>>> arr = np.ones(5, dtype='m8[s]')
>>> np.testing.assert_allclose(arr, np.timedelta64(1, "s"), atol=np.timedelta64(0, "s"))
```

이전에는 [`datetime64`](arrays.scalars.md#numpy.datetime64 "numpy.datetime64")가 시간 단위를 지정하지 않은 *NaT*를 허용했습니다. 일반 단위(generic unit)가 사용 중단됨에 따라, 다른 datetime 및 timedelta 연산과의 일관성을 위해 이제 *NaT*에는 명시적인 시간 단위가 필요합니다.

```python
>>> np.datetime64("NAT")
DeprecationWarning: The 'generic' unit for NumPy timedelta is deprecated, and will raise an error in the future. This includes implicit conversion of bare integers (e.g. `+ 1`).Please use a specific unit instead.
```

```python
>>> np.datetime64("NAT", "D")
np.datetime64('NaT', 'D')
```
