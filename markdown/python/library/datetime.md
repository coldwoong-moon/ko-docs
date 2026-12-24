<!-- 원문: https://docs.python.org/3.15/library/datetime.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `datetime` — 기본 날짜와 시간 형

**소스 코드:** [Lib/datetime.py](https://github.com/python/cpython/tree/3.15/Lib/datetime.py)

---

`datetime` 모듈은 날짜와 시간을 조작하는 클래스를 제공합니다.

날짜와 시간 산술이 지원되지만, 구현의 초점은 출력 포매팅과 조작을 위한 효율적인 어트리뷰트 추출입니다.

팁

[포맷 코드](#format-codes)로 건너뛰기.

더 보기

**모듈 [`calendar`](calendar.md#module-calendar "calendar: Functions for working with calendars, including some emulation of the Unix cal program.")**
  일반 달력 관련 함수들.

**모듈 [`time`](time.md#module-time "time: Time access and conversions.")**
  시간 액세스와 변환.

**모듈 [`zoneinfo`](zoneinfo.md#module-zoneinfo "zoneinfo: IANA time zone support")**
  IANA 시간대 데이터베이스를 나타내는 구상 시간대.

**패키지 [dateutil](https://dateutil.readthedocs.io/en/stable/)**
  시간대와 구문 분석 지원이 확장된 제삼자 라이브러리.

**패키지 [DateType](https://pypi.org/project/DateType/)**
  예를 들어 [정적 형 검사기](../glossary.md#term-static-type-checker)가 나이브와 어웨어 datetime을 구별할 수 있도록 구별되는 정적 형을 도입하는 제삼자 라이브러리.

## 어웨어와 나이브 객체

날짜와 시간 객체는 시간대 정보를 포함하는지에 따라 “어웨어(aware)” 또는 “나이브(naive)”로 분류될 수 있습니다.

시간대와 일광 절약 시간 정보와 같은 적용 가능한 알고리즘과 정치적 시간 조정에 대한 충분한 지식을 통해, **어웨어** 객체는 다른 어웨어 객체와의 상대적인 위치를 파악할 수 있습니다. 어웨어 객체는 자의적으로 해석할 여지 없는 특정 시간을 나타냅니다. [[1]](#id4)

**나이브** 객체는 다른 날짜/시간 객체에 상대적으로 자신의 위치를 모호하지 않게 찾을 수 있는 충분한 정보를 포함하지 않습니다. 나이브 객체가 협정 세계시(UTC), 지역 시간 또는 다른 시간대의 시간을 나타내는지는 순전히 프로그램에 달려 있습니다. 특정 숫자가 미터, 마일 또는 질량을 나타내는지가 프로그램에 달린 것과 마찬가지입니다. 나이브 객체는 이해하기 쉽고 작업하기 쉽지만, 현실의 일부 측면을 무시하는 대가를 치릅니다.

어웨어 객체가 필요한 응용 프로그램을 위해, [`datetime`](#datetime.datetime "datetime.datetime")과 [`time`](#datetime.time "datetime.time") 객체에는 추상 `tzinfo` 클래스의 서브 클래스의 인스턴스로 설정할 수 있는 선택적 시간대 정보 어트리뷰트 `tzinfo`가 있습니다. 이러한 [`tzinfo`](#datetime.tzinfo "datetime.tzinfo") 객체는 UTC 시간으로부터의 오프셋, 시간대 이름 및 일광 절약 시간이 적용되는지에 대한 정보를 포착합니다.

`datetime` 모듈은 하나의 구상 [`tzinfo`](#datetime.tzinfo "datetime.tzinfo") 클래스, 즉 [`timezone`](#datetime.timezone "datetime.timezone") 클래스만 제공합니다. `timezone` 클래스는 UTC 자체나 북미 EST와 EDT 시간대와 같이 UTC로부터 고정 오프셋을 갖는 간단한 시간대를 나타낼 수 있습니다. 더 깊은 수준의 세부 사항으로 시간대를 지원하는 것은 응용 프로그램에 달려 있습니다. 전 세계의 시간 조정 규칙은 합리적이기보다는 정치적이고, 자주 변경되며, UTC를 제외하고 모든 응용 프로그램에 적합한 표준은 없습니다.

## 상수

`datetime` 모듈은 다음 상수를 내보냅니다:

**datetime.MINYEAR**
  [`date`](#datetime.date "datetime.date")나 [`datetime`](#datetime.datetime "datetime.datetime") 객체에서 허용되는 가장 작은 연도 번호. [`MINYEAR`](#datetime.MINYEAR "datetime.MINYEAR")는 1입니다.

**datetime.MAXYEAR**
  [`date`](#datetime.date "datetime.date")나 [`datetime`](#datetime.datetime "datetime.datetime") 객체에서 허용되는 가장 큰 연도 번호. [`MAXYEAR`](#datetime.MAXYEAR "datetime.MAXYEAR")는 9999입니다.

**datetime.UTC**
  UTC 시간대 싱글톤 [`datetime.timezone.utc`](#datetime.timezone.utc "datetime.timezone.utc")의 에일리어스.

  버전 3.11에 추가.

## 사용 가능한 형

**class datetime.date**
  현재의 그레고리력이 언제나 적용되어왔고, 앞으로도 그럴 것이라는 가정하에 이상적인 나이브 날짜. 어트리뷰트: [`year`](#datetime.date.year "datetime.date.year"), [`month`](#datetime.date.month "datetime.date.month") 및 [`day`](#datetime.date.day "datetime.date.day").

**class datetime.time**
  특정 날짜와 관계없이, 하루가 정확히 24*60*60초를 갖는다는 가정하에 이상적인 시간. (여기에는 “윤초”라는 개념이 없습니다.) 어트리뷰트: [`hour`](#datetime.time.hour "datetime.time.hour"), [`minute`](#datetime.time.minute "datetime.time.minute"), [`second`](#datetime.time.second "datetime.time.second"), [`microsecond`](#datetime.time.microsecond "datetime.time.microsecond") 및 [`tzinfo`](#datetime.time.tzinfo "datetime.time.tzinfo").

**class datetime.datetime**
  날짜와 시간의 조합. 어트리뷰트: [`year`](#datetime.datetime.year "datetime.datetime.year"), [`month`](#datetime.datetime.month "datetime.datetime.month"), [`day`](#datetime.datetime.day "datetime.datetime.day"), [`hour`](#datetime.datetime.hour "datetime.datetime.hour"), [`minute`](#datetime.datetime.minute "datetime.datetime.minute"), [`second`](#datetime.datetime.second "datetime.datetime.second"), [`microsecond`](#datetime.datetime.microsecond "datetime.datetime.microsecond") 및 [`tzinfo`](#datetime.datetime.tzinfo "datetime.datetime.tzinfo").

**class datetime.timedelta**
  두 [`datetime`](#datetime.datetime "datetime.datetime")이나 [`date`](#datetime.date "datetime.date") 인스턴스 간의 차이를 마이크로초 해상도로 나타내는 기간.

**class datetime.tzinfo**
  시간대 정보 객체의 추상 베이스 클래스. 이것들은 [`datetime`](#datetime.datetime "datetime.datetime")과 [`time`](#datetime.time "datetime.time") 클래스에서 사용자 정의할 수 있는 시간 조정 개념(예를 들어, 시간대와/나 일광 절약 시간을 다루는 것)을 제공하기 위해 사용됩니다.

**class datetime.timezone**
  [`tzinfo`](#datetime.tzinfo "datetime.tzinfo") 추상 베이스 클래스를 구현하는 클래스로, UTC로부터의 고정 오프셋을 나타냅니다.

  버전 3.2에 추가.

이러한 형의 객체는 불변입니다.

서브 클래스 관계:

![timedelta, tzinfo, time, and date inherit from object; timezone inherits from tzinfo; and datetime inherits from date.](../../../python/_images/datetime-inheritance.svg)

### 공통 속성

[`date`](#datetime.date "datetime.date"), [`datetime`](#datetime.datetime "datetime.datetime"), [`time`](#datetime.time "datetime.time") 및 [`timezone`](#datetime.timezone "datetime.timezone") 형은 다음과 같은 공통 기능을 공유합니다:

- 이러한 형의 객체는 불변입니다.
- 이러한 형의 객체는 [해시 가능](../glossary.md#term-hashable)합니다, 즉 딕셔너리 키로 사용할 수 있습니다.
- 이러한 형의 객체는 [`pickle`](pickle.md#module-pickle "pickle: Convert Python objects to streams of bytes and back.") 모듈을 통한 효율적인 피클링을 지원합니다.

### 객체가 어웨어인지 나이브인지 판단하기

[`date`](#datetime.date "datetime.date") 형의 객체는 항상 나이브합니다.

[`time`](#datetime.time "datetime.time")이나 [`datetime`](#datetime.datetime "datetime.datetime") 형의 객체는 어웨어할 수도 나이브할 수도 있습니다.

[`datetime`](#datetime.datetime "datetime.datetime") 객체 `d`는 [`d.utcoffset()`](#datetime.datetime.utcoffset "datetime.datetime.utcoffset")이 `None`을 반환하지 않으면 어웨어입니다. 그렇지 않으면, `d`는 나이브입니다.

[`time`](#datetime.time "datetime.time") 객체 `t`는 [`t.utcoffset()`](#datetime.time.utcoffset "datetime.time.utcoffset")이 `None`을 반환하지 않으면 어웨어입니다. 그렇지 않으면, `t`는 나이브입니다.

어웨어와 나이브 간의 차이점은 [`timedelta`](#datetime.timedelta "datetime.timedelta") 객체에는 적용되지 않습니다.

## `timedelta` 객체

[`timedelta`](#datetime.timedelta "datetime.timedelta") 객체는 기간, 즉 두 [`datetime`](#datetime.datetime "datetime.datetime")이나 [`date`](#datetime.date "datetime.date") 인스턴스 간의 차이를 나타냅니다.

**class datetime.timedelta(*days=0*, *seconds=0*, *microseconds=0*, *milliseconds=0*, *minutes=0*, *hours=0*, *weeks=0*)**
  모든 인자는 선택 사항이며 기본값은 0입니다. 인자는 정수나 부동 소수점일 수 있으며, 양수나 음수일 수 있습니다.

  *days*, *seconds* 및 *microseconds*만 내부적으로 저장됩니다. 인자는 이 단위로 변환됩니다:

  - 밀리 초는 1000마이크로초로 변환됩니다.
  - 분은 60초로 변환됩니다.
  - 시간은 3600초로 변환됩니다.
  - 주는 7일로 변환됩니다.

  그런 다음 days, seconds 및 microseconds를 다음처럼 정규화하여 표현이 고유하도록 만듭니다

  - `0 <= microseconds < 1000000`
  - `0 <= seconds < 3600*24` (하루 내의 초 수)
  - `-999999999 <= days <= 999999999`

  다음 예는 *days*, *seconds* 및 *microseconds* 이외의 인자가 어떻게 “병합” 되어 세 개의 결과 어트리뷰트로 정규화되는지를 보여줍니다:

  ```python
  >>> import datetime as dt
  >>> delta = dt.timedelta(
  ...     days=50,
  ...     seconds=27,
  ...     microseconds=10,
  ...     milliseconds=29000,
  ...     minutes=5,
  ...     hours=8,
  ...     weeks=2
  ... )
  >>> # Only days, seconds, and microseconds remain
  >>> delta
  datetime.timedelta(days=64, seconds=29156, microseconds=10)
  ```

  팁

  모듈과 클래스 간의 혼동을 피하기 위해 `import datetime`이나 `from datetime import datetime` 대신 `import datetime as dt`. [How I Import Python’s datetime Module](https://adamj.eu/tech/2019/09/12/how-i-import-pythons-datetime-module/)을 참조하세요.

  인자가 float이고 부분 마이크로초가 있으면, 모든 인자의 남은 부분 마이크로초가 합쳐지고, 그 합은 동률일 때 짝수로 반올림하는 방식으로 가장 가까운 마이크로초로 반올림됩니다. float 인자가 없으면, 변환과 정규화 프로세스는 정확합니다 (정보가 손실되지 않습니다).

  정규화된 days 값이 표시된 범위를 벗어나면, [`OverflowError`](../builtins/exceptions.md#OverflowError "OverflowError")가 발생합니다.

  음수 값의 정규화는 처음 보면 놀라울 수 있습니다. 예를 들어:

  ```python
  >>> import datetime as dt
  >>> d = dt.timedelta(microseconds=-1)
  >>> (d.days, d.seconds, d.microseconds)
  (-1, 86399, 999999)
  ```

  `timedelta` 객체의 문자열 표현은 혼란스러울 수 있으므로, 다음 조리법을 사용하여 더 읽기 쉬운 형식을 만드세요:

  ```pycon
  >>> def pretty_timedelta(td):
  ...     if td.days >= 0:
  ...         return str(td)
  ...     return f'-({-td!s})'
  ...
  >>> d = timedelta(hours=-1)
  >>> str(d)  # not human-friendly
  '-1 day, 23:00:00'
  >>> pretty_timedelta(d)
  '-(1:00:00)'
  ```

클래스 어트리뷰트:

**timedelta.min**
  가장 음수인 [`timedelta`](#datetime.timedelta "datetime.timedelta") 객체, `timedelta(-999999999)`.

**timedelta.max**
  가장 양수인 [`timedelta`](#datetime.timedelta "datetime.timedelta") 객체, `timedelta(days=999999999, hours=23, minutes=59, seconds=59, microseconds=999999)`.

**timedelta.resolution**
  같지 않은 [`timedelta`](#datetime.timedelta "datetime.timedelta") 객체 간의 가능한 가장 작은 차이, `timedelta(microseconds=1)`.

정규화로 인해, `timedelta.max`가 `-timedelta.min`보다 큼에 유의하세요. `-timedelta.max`는 [`timedelta`](#datetime.timedelta "datetime.timedelta") 객체로 표현할 수 없습니다.

인스턴스 어트리뷰트 (읽기 전용):

**timedelta.days**
  -999,999,999와 999,999,999 사이, 경계 포함.

**timedelta.seconds**
  0과 86,399 사이, 경계 포함.

  조심

  실제로는 [`total_seconds()`](#datetime.timedelta.total_seconds "datetime.timedelta.total_seconds") 값을 얻으려고 하면서 의도치 않게 이 어트리뷰트를 사용하는 것은 코드에서 다소 흔한 버그입니다:

  ```pycon
  >>> import datetime as dt
  >>> duration = dt.timedelta(seconds=11235813)
  >>> duration.days, duration.seconds
  (130, 3813)
  >>> duration.total_seconds()
  11235813.0
  ```

**timedelta.microseconds**
  0과 999,999 사이, 경계 포함.

지원되는 연산:

| 연산 | 결과 |
| --- | --- |
| `t1 = t2 + t3` | `t2`와 `t3`의 합. 이후에는 `t1 - t2 == t3`과 `t1 - t3 == t2`가 참입니다. (1) |
| `t1 = t2 - t3` | `t2`와 `t3`의 차이. 이후에는 `t1 == t2 - t3`과 `t2 == t1 + t3`이 참입니다. (1)(6) |
| `t1 = t2 * i 또는 t1 = i * t2` | 정수를 곱한 델타. 이후에는 `i != 0`이면 `t1 // i == t2`가 참입니다. |
|  | 일반적으로, `t1  * i == t1 * (i-1) + t1`이 참입니다. (1) |
| `t1 = t2 * f 또는 t1 = f * t2` | 델타에 float를 곱합니다. 결과는 동률일 때 짝수로 반올림하는 방식으로 timedelta.resolution의 가장 가까운 배수로 자리 올림 됩니다. |
| `f = t2 / t3` | 전체 기간 `t2`를 구간 단위 `t3`으로 나눕니다 (3). [`float`](../builtins/functions.md#float "float") 객체를 반환합니다. |
| `t1 = t2 / f 또는 t1 = t2 / i` | 델타를 float나 int로 나눈 값. 결과는 동률일 때 짝수로 반올림하는 방식으로 timedelta.resolution의 가장 가까운 배수로 자리 올림 됩니다. |
| `t1 = t2 // i` 또는 `t1 = t2 // t3` | floor가 계산되고 나머지(있다면)를 버립니다. 두 번째 경우에는, 정수가 반환됩니다. (3) |
| `t1 = t2 % t3` | 나머지가 [`timedelta`](#datetime.timedelta "datetime.timedelta") 객체로 계산됩니다. (3) |
| `q, r = divmod(t1, t2)` | 몫과 나머지를 계산합니다: `q = t1 // t2` (3) 과 `r = t1 % t2`. `q`는 정수이고 `r`은 [`timedelta`](#datetime.timedelta "datetime.timedelta") 객체입니다. |
| `+t1` | 같은 값을 갖는 [`timedelta`](#datetime.timedelta "datetime.timedelta") 객체를 반환합니다. (2) |
| `-t1` | `timedelta(-t1.days, -t1.seconds, -t1.microseconds)`, 그리고 `t1 * -1`과 동등합니다. (1)(4) |
| `abs(t)` | `t.days >= 0`일 때는 `+t`와 동등하고, `t.days < 0`일 때는 `-t`와 동등합니다. (2) |
| `str(t)` | `[D day[s], ][H]H:MM:SS[.UUUUUU]` 형식의 문자열을 반환합니다. 여기서 D는 음의 `t`일 때 음수입니다. (5) |
| `repr(t)` | 규범적 어트리뷰트 값을 가진 생성자 호출로 표현한 [`timedelta`](#datetime.timedelta "datetime.timedelta") 객체의 문자열 표현을 반환합니다. |

노트:

1. 이것은 정확하지만, 오버플로 할 수 있습니다.
2. 이것은 정확하고, 오버플로 할 수 없습니다.
3. 0으로 나누면 [`ZeroDivisionError`](../builtins/exceptions.md#ZeroDivisionError "ZeroDivisionError")를 발생시킵니다.
4. `-timedelta.max`는 [`timedelta`](#datetime.timedelta "datetime.timedelta") 객체로 표현할 수 없습니다.
5. [`timedelta`](#datetime.timedelta "datetime.timedelta") 객체의 문자열 표현은 내부 표현과 유사하게 정규화됩니다. 이것은 음의 timedelta가 다소 이상하게 표현되는 결과로 이어집니다. 예를 들어:

   ```python
   >>> timedelta(hours=-5)
   datetime.timedelta(days=-1, seconds=68400)
   >>> print(_)
   -1 day, 19:00:00
   ```
6. `t2 - t3` 표현식은 항상 `t2 + (-t3)` 표현식과 같아지는데, t3이 `timedelta.max`일 때만 예외입니다; 이때는 앞에 있는 것은 결과를 만들지만, 뒤에 있는 것은 오버플로를 일으킵니다.

위에 나열된 연산 외에도, [`timedelta`](#datetime.timedelta "datetime.timedelta") 객체는 [`date`](#datetime.date "datetime.date")와 [`datetime`](#datetime.datetime "datetime.datetime") 객체와의 어떤 합과 차를 지원합니다 (아래를 참조하세요).

버전 3.2에서 변경: 이제 [`timedelta`](#datetime.timedelta "datetime.timedelta") 객체를 다른 `timedelta` 객체로 정수 나누기와 실수 나누기 하는 것이 지원되며, 나머지 연산과 [`divmod()`](../builtins/functions.md#divmod "divmod") 함수도 지원됩니다. 이제 `timedelta` 객체를 [`float`](../builtins/functions.md#float "float") 객체로 실수 나누기 하고 곱하는 것이 지원됩니다.

[`timedelta`](#datetime.timedelta "datetime.timedelta") 객체는 동등과 순서 비교를 지원합니다.

불리언 문맥에서 [`timedelta`](#datetime.timedelta "datetime.timedelta") 객체는 `timedelta(0)`와 같지 않을 때만 참으로 간주합니다.

인스턴스 메서드:

**timedelta.total_seconds()**
  기간에 포함된 총 초 수를 반환합니다. `td / timedelta(seconds=1)`과 동등합니다. 초 이외의 구간 단위에는, 나눗셈 형식을 직접 사용하세요 (예를 들어, `td / timedelta(microseconds=1)`).

  매우 큰 시간 구간에서는 (대부분 플랫폼에서 270년 이상), 이 메서드는 마이크로초의 정확도를 잃게 됩니다.

  버전 3.2에 추가.

### 사용 예: `timedelta`

정규화의 추가 예:

```python
>>> # Components of another_year add up to exactly 365 days
>>> import datetime as dt
>>> year = dt.timedelta(days=365)
>>> another_year = dt.timedelta(weeks=40, days=84, hours=23,
...                             minutes=50, seconds=600)
>>> year == another_year
True
>>> year.total_seconds()
31536000.0
```

[`timedelta`](#datetime.timedelta "datetime.timedelta") 산술의 예:

```python
>>> import datetime as dt
>>> year = dt.timedelta(days=365)
>>> ten_years = 10 * year
>>> ten_years
datetime.timedelta(days=3650)
>>> ten_years.days // 365
10
>>> nine_years = ten_years - year
>>> nine_years
datetime.timedelta(days=3285)
>>> three_years = nine_years // 3
>>> three_years, three_years.days // 365
(datetime.timedelta(days=1095), 3)
```

## `date` 객체

[`date`](#datetime.date "datetime.date") 객체는 현재의 그레고리력을 무한히 양방향으로 확장한, 이상적인 달력에서의 날짜(년, 월, 일)를 나타냅니다.

1년 1월 1일을 날 번호 1, 1년 1월 2일을 날 번호 2라고 부르고, 이런 식으로 계속됩니다. [[2]](#id5)

**class datetime.date(*year*, *month*, *day*)**
  모든 인자가 필수입니다. 인자는 다음 범위에 있는 정수이어야 합니다:

  - `MINYEAR <= year <= MAXYEAR`
  - `1 <= month <= 12`
  - `1 <= day <= 주어진 month와 year에서의 날 수`

  이 범위를 벗어나는 인자가 주어지면, [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다.

다른 생성자, 모든 클래스 메서드:

**classmethod date.today()**
  현재 지역 날짜를 반환합니다.

  이것은 `date.fromtimestamp(time.time())`과 동등합니다.

**classmethod date.fromtimestamp(*timestamp*)**
  [`time.time()`](time.md#time.time "time.time")이 반환하는 것과 같은 POSIX *timestamp*에 해당하는 지역 날짜를 반환합니다.

  타임스탬프가 플랫폼 C `localtime()` 함수에서 지원하는 값 범위를 벗어나면 [`OverflowError`](../builtins/exceptions.md#OverflowError "OverflowError")가 발생하고, `localtime()` 실패 시 [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생합니다. 이것이 1970년에서 2038년으로 제한되는 것이 일반적입니다. 타임스탬프라는 개념에 윤초를 포함하는 POSIX가 아닌 시스템에서는, 윤초가 [`fromtimestamp()`](#datetime.date.fromtimestamp "datetime.date.fromtimestamp")에서 무시됨에 유의하십시오.

  버전 3.3에서 변경: timestamp가 플랫폼 C `localtime()` 함수에서 지원하는 값 범위를 벗어나면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError") 대신 [`OverflowError`](../builtins/exceptions.md#OverflowError "OverflowError")를 발생시킵니다. `localtime()` 실패 시 `ValueError` 대신 [`OSError`](../builtins/exceptions.md#OSError "OSError")를 발생시킵니다.

  버전 3.15에서 변경: 정수나 부동 소수점뿐만 아니라 모든 실수를 *timestamp*로 받아들입니다.

**classmethod date.fromordinal(*ordinal*)**
  역산 그레고리력 서수 *ordinal*에 해당하는 날짜를 반환합니다. 여기서 1년 1월 1일의 서수는 1입니다.

  `1 <= ordinal <= date.max.toordinal()`이 아니면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다. 모든 날짜 `d`에 대해, `date.fromordinal(d.toordinal()) == d`입니다.

**classmethod date.fromisoformat(*date_string*)**
  다음 예외를 제외한 모든 유효한 ISO 8601 형식으로 주어진 *date_string*에 해당하는 [`date`](#datetime.date "datetime.date")를 반환합니다:

  1. 축소된 정밀도 날짜는 현재 지원되지 않습니다 (`YYYY-MM`, `YYYY`).
  2. 확장된 날짜 표현은 현재 지원되지 않습니다 (`±YYYYYY-MM-DD`).
  3. 서수 날짜는 현재 지원되지 않습니다 (`YYYY-OOO`).

  예제:

  ```python
  >>> import datetime as dt
  >>> dt.date.fromisoformat('2019-12-04')
  datetime.date(2019, 12, 4)
  >>> dt.date.fromisoformat('20191204')
  datetime.date(2019, 12, 4)
  >>> dt.date.fromisoformat('2021-W01-1')
  datetime.date(2021, 1, 4)
  ```

  버전 3.7에 추가.

  버전 3.11에서 변경: 이전에는, 이 메서드가 `YYYY-MM-DD` 형식만 지원했습니다.

**classmethod date.fromisocalendar(*year*, *week*, *day*)**
  *year*, *week*, *day*로 지정된 ISO 달력 날짜에 해당하는 [`date`](#datetime.date "datetime.date")를 반환합니다. 이것은 함수 [`date.isocalendar()`](#datetime.date.isocalendar "datetime.date.isocalendar")의 역입니다.

  버전 3.8에 추가.

**classmethod date.strptime(*date_string*, *format*)**
  *format*에 따라 구문 분석된, *date_string*에 해당하는 [`date`](#datetime.date "datetime.date")를 반환합니다. 이는 다음과 동등합니다:

  ```python
  date(*(time.strptime(date_string, format)[0:3]))
  ```

  [`time.strptime()`](time.md#time.strptime "time.strptime")으로 date_string과 format을 구문 분석할 수 없거나 시간 튜플이 아닌 값을 반환하면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다. [strftime()과 strptime() 동작](#strftime-strptime-behavior)와 [`date.fromisoformat()`](#datetime.date.fromisoformat "datetime.date.fromisoformat")도 참조하세요.

  참고

  *format*이 연도 없이 월의 일(`%d`)을 지정하면, [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다. 이는 포맷에 연도가 없을 때 사용되는 기본 연도가 윤년이 아니기 때문에, 월과 일만 구문 분석하려는 코드에서 4년마다 발생하는 윤년 버그를 피하기 위한 것입니다. 해결 방법은 항상 *format*에 연도를 포함하는 것입니다. 연도가 없는 *date_string* 값을 구문 분석한다면, 구문 분석하기 전에 윤년인 연도를 명시적으로 추가하세요:

  ```pycon
  >>> import datetime as dt
  >>> date_string = "02/29"
  >>> when = dt.date.strptime(f"{date_string};1984", "%m/%d;%Y")  # Avoids leap year bug.
  >>> when.strftime("%B %d")
  'February 29'
  ```

  버전 3.14에 추가.

클래스 어트리뷰트:

**date.min**
  표현 가능한 가장 이른 date, `date(MINYEAR, 1, 1)`.

**date.max**
  표현 가능한 가장 늦은 date, `date(MAXYEAR, 12, 31)`.

**date.resolution**
  같지 않은 date 객체 간의 가능한 가장 작은 차이, `timedelta(days=1)`.

인스턴스 어트리뷰트 (읽기 전용):

**date.year**
  [`MINYEAR`](#datetime.MINYEAR "datetime.MINYEAR")와 [`MAXYEAR`](#datetime.MAXYEAR "datetime.MAXYEAR") 사이, 경계 포함.

**date.month**
  1과 12 사이, 경계 포함.

**date.day**
  1과 주어진 year의 주어진 month의 날 수 사이.

지원되는 연산:

| 연산 | 결과 |
| --- | --- |
| `date2 = date1 + timedelta` | `date2`는 `date1`에서 `timedelta.days`일 뒤가 됩니다. (1) |
| `date2 = date1 - timedelta` | `date2 + timedelta == date1`이 되도록 `date2`를 계산합니다. (2) |
| `timedelta = date1 - date2` | (3) |
| `date1 == date2`  `date1 != date2` | 동등 비교. (4) |
| `date1 < date2`  `date1 > date2`  `date1 <= date2`  `date1 >= date2` | 순서 비교. (5) |

노트:

1. *date2*는 `timedelta.days > 0`이면 미래로, `timedelta.days < 0`이면 과거로 이동합니다. 결국 `date2 - date1 == timedelta.days`이 됩니다. `timedelta.seconds`와 `timedelta.microseconds`는 무시됩니다. `date2.year`가 [`MINYEAR`](#datetime.MINYEAR "datetime.MINYEAR")보다 작거나 [`MAXYEAR`](#datetime.MAXYEAR "datetime.MAXYEAR")보다 크게 되려고 하면 [`OverflowError`](../builtins/exceptions.md#OverflowError "OverflowError")가 발생합니다.
2. `timedelta.seconds`와 `timedelta.microseconds`는 무시됩니다.
3. 이것은 정확하며, 오버플로 할 수 없습니다. `timedelta.seconds`와 `timedelta.microseconds`는 0이며, 이후에는 `date2 + timedelta == date1`입니다.
4. [`date`](#datetime.date "datetime.date") 객체는 같은 날짜를 나타내면 같습니다.

   [`datetime`](#datetime.datetime "datetime.datetime") 인스턴스가 아닌 `date` 객체는 같은 날짜를 나타내더라도 결코 `datetime` 객체와 같지 않습니다.
5. 시간상 *date1*이 *date2*에 앞설 때 *date1*이 *date2*보다 작은 것으로 간주합니다. 다시 말해, `date1.toordinal() < date2.toordinal()`일 때, 그리고 그럴 때만 `date1 < date2`입니다.

   [`datetime`](#datetime.datetime "datetime.datetime") 인스턴스가 아닌 [`date`](#datetime.date "datetime.date") 객체와 `datetime` 객체 간의 순서 비교는 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")를 발생시킵니다.

버전 3.13에서 변경: [`datetime`](#datetime.datetime "datetime.datetime") 객체와 `datetime` 서브 클래스가 아닌 [`date`](#datetime.date "datetime.date") 서브 클래스의 인스턴스 간의 비교는 더는 시간 부분과 시간대를 무시하고 후자를 `date`로 변환하지 않습니다. 기본 동작은 서브 클래스에서 특수 비교 메서드를 재정의하여 변경할 수 있습니다.

불리언 문맥에서, 모든 [`date`](#datetime.date "datetime.date") 객체는 참으로 간주합니다.

인스턴스 메서드:

**date.replace(*year=self.year*, *month=self.month*, *day=self.day*)**
  같은 값을 갖지만 지정된 매개 변수가 갱신된 새 [`date`](#datetime.date "datetime.date") 객체를 반환합니다.

  예제:

  ```python
  >>> import datetime as dt
  >>> d = dt.date(2002, 12, 31)
  >>> d.replace(day=26)
  datetime.date(2002, 12, 26)
  ```

  제네릭 함수 [`copy.replace()`](copy.md#copy.replace "copy.replace")도 [`date`](#datetime.date "datetime.date") 객체를 지원합니다.

**date.timetuple()**
  [`time.localtime()`](time.md#time.localtime "time.localtime")이 반환하는 것과 같은 [`time.struct_time`](time.md#time.struct_time "time.struct_time")을 반환합니다.

  시, 분 및 초는 0이고, DST 플래그는 -1입니다.

  `d.timetuple()`은 다음과 동등합니다:

  ```python
  time.struct_time((d.year, d.month, d.day, 0, 0, 0, d.weekday(), yday, -1))
  ```

  여기서 `yday = d.toordinal() - date(d.year, 1, 1).toordinal() + 1`은 1월 1일을 1로 시작하는 현재 연도의 일 번호입니다.

**date.toordinal()**
  날짜의 역산 그레고리력 서수를 반환합니다. 여기서 1년 1월 1일의 서수는 1입니다. 모든 [`date`](#datetime.date "datetime.date") 객체 `d`에 대해, `date.fromordinal(d.toordinal()) == d`입니다.

**date.weekday()**
  정수로 요일을 반환합니다. 월요일은 0이고 일요일은 6입니다. 예를 들어, `date(2002, 12, 4).weekday() == 2`, 수요일. [`isoweekday()`](#datetime.date.isoweekday "datetime.date.isoweekday")도 참조하십시오.

**date.isoweekday()**
  정수로 요일을 반환합니다. 월요일은 1이고 일요일은 7입니다. 예를 들어, `date(2002, 12, 4).isoweekday() == 3`, 수요일. [`weekday()`](#datetime.date.weekday "datetime.date.weekday"), [`isocalendar()`](#datetime.date.isocalendar "datetime.date.isocalendar")도 참조하십시오.

**date.isocalendar()**
  세 개의 구성 요소가 있는 [네임드 튜플](../glossary.md#term-named-tuple) 객체를 반환합니다: `year`, `week` 및 `weekday`.

  ISO 달력은 널리 사용되는 그레고리력의 변형입니다. [[3]](#id6)

  ISO 연도는 52나 53개의 완전한 주로 구성되고, 주는 월요일에 시작하여 일요일에 끝납니다. ISO 연도의 첫 번째 주는 그 해의 (그레고리) 달력에서 목요일이 들어있는 첫 번째 주입니다. 이것을 주 번호 1이라고 하며, 그 목요일의 ISO 연도는 그레고리 연도와 같습니다.

  예를 들어, 2004년은 목요일에 시작되므로, ISO 연도 2004의 첫 주는 월요일, 2003년 12월 29일에 시작하고, 일요일, 2004년 1월 4일에 끝납니다:

  ```python
  >>> import datetime as dt
  >>> dt.date(2003, 12, 29).isocalendar()
  datetime.IsoCalendarDate(year=2004, week=1, weekday=1)
  >>> dt.date(2004, 1, 4).isocalendar()
  datetime.IsoCalendarDate(year=2004, week=1, weekday=7)
  ```

  버전 3.9에서 변경: 결과가 튜플에서 [네임드 튜플](../glossary.md#term-named-tuple)로 변경되었습니다.

**date.isoformat()**
  ISO 8601 형식으로 날짜를 나타내는 문자열을 반환합니다, `YYYY-MM-DD`:

  ```python
  >>> import datetime as dt
  >>> dt.date(2002, 12, 4).isoformat()
  '2002-12-04'
  ```

**date.__str__()**
  날짜 `d`에 대해, `str(d)`는 `d.isoformat()`과 동등합니다.

**date.ctime()**
  날짜를 나타내는 문자열을 반환합니다:

  ```python
  >>> import datetime as dt
  >>> dt.date(2002, 12, 4).ctime()
  'Wed Dec  4 00:00:00 2002'
  ```

  `d.ctime()`은 다음과:

  ```python
  time.ctime(time.mktime(d.timetuple()))
  ```

  네이티브 C `ctime()` 함수([`time.ctime()`](time.md#time.ctime "time.ctime")은 호출하지만 [`date.ctime()`](#datetime.date.ctime "datetime.date.ctime")은 호출하지 않습니다)가 C 표준을 준수하는 플랫폼에서 동등합니다.

**date.strftime(*format*)**
  명시적인 포맷 문자열로 제어되는, 날짜를 나타내는 문자열을 반환합니다. 시, 분 또는 초를 나타내는 포맷 코드는 값 0을 보게 됩니다. [strftime()과 strptime() 동작](#strftime-strptime-behavior)와 [`date.isoformat()`](#datetime.date.isoformat "datetime.date.isoformat")도 참조하세요.

**date.__format__(*format*)**
  [`date.strftime()`](#datetime.date.strftime "datetime.date.strftime")과 같습니다. 이를 통해 [포맷 문자열 리터럴](../reference/lexical_analysis.md#f-strings)과 [`str.format()`](../builtins/stdtypes.md#str.format "str.format")을 사용할 때 [`date`](#datetime.date "datetime.date") 객체에 대한 포맷 문자열을 지정할 수 있습니다. [strftime()과 strptime() 동작](#strftime-strptime-behavior)와 [`date.isoformat()`](#datetime.date.isoformat "datetime.date.isoformat")도 참조하세요.

### 사용 예: `date`

이벤트까지 남은 날 수 계산 예:

```python
>>> import time
>>> import datetime as dt
>>> today = dt.date.today()
>>> today
datetime.date(2007, 12, 5)
>>> today == dt.date.fromtimestamp(time.time())
True
>>> my_birthday = dt.date(today.year, 6, 24)
>>> if my_birthday < today:
...     my_birthday = my_birthday.replace(year=today.year + 1)
...
>>> my_birthday
datetime.date(2008, 6, 24)
>>> time_to_birthday = abs(my_birthday - today)
>>> time_to_birthday.days
202
```

[`date`](#datetime.date "datetime.date")로 작업하는 추가 예:

```pycon
>>> import datetime as dt
>>> d = dt.date.fromordinal(730920) # 730920th day after 1. 1. 0001
>>> d
datetime.date(2002, 3, 11)

>>> # Methods related to formatting string output
>>> d.isoformat()
'2002-03-11'
>>> d.strftime("%d/%m/%y")
'11/03/02'
>>> d.strftime("%A %d. %B %Y")
'Monday 11. March 2002'
>>> d.ctime()
'Mon Mar 11 00:00:00 2002'
>>> 'The {1} is {0:%d}, the {2} is {0:%B}.'.format(d, "day", "month")
'The day is 11, the month is March.'

>>> # Methods for extracting 'components' under different calendars
>>> t = d.timetuple()
>>> for i in t:
...     print(i)
2002                # year
3                   # month
11                  # day
0
0
0
0                   # weekday (0 = Monday)
70                  # 70th day in the year
-1
>>> ic = d.isocalendar()
>>> for i in ic:
...     print(i)
2002                # ISO year
11                  # ISO week number
1                   # ISO day number ( 1 = Monday )

>>> # A date object is immutable; all operations produce a new object
>>> d.replace(year=2005)
datetime.date(2005, 3, 11)
```

## `datetime` 객체

[`datetime`](#datetime.datetime "datetime.datetime") 객체는 [`date`](#datetime.date "datetime.date") 객체와 [`time`](#datetime.time "datetime.time") 객체의 모든 정보를 포함하는 단일 객체입니다.

[`date`](#datetime.date "datetime.date") 객체와 마찬가지로, [`datetime`](#datetime.datetime "datetime.datetime")은 현재의 그레고리력이 양방향으로 확장된다고 가정합니다; [`time`](#datetime.time "datetime.time") 객체와 마찬가지로, `datetime`은 하루가 정확히 3600*24초라고 가정합니다.

생성자:

**class datetime.datetime(*year*, *month*, *day*, *hour=0*, *minute=0*, *second=0*, *microsecond=0*, *tzinfo=None*, *, *fold=0*)**
  *year*, *month*, *day* 인자는 필수입니다. *tzinfo*는 `None`이거나 [`tzinfo`](#datetime.tzinfo "datetime.tzinfo") 서브 클래스의 인스턴스일 수 있습니다. 나머지 인자는 다음 범위의 정수이어야 합니다:

  - `MINYEAR <= year <= MAXYEAR`,
  - `1 <= month <= 12`,
  - `1 <= day <= 주어진 month와 year에서의 날 수`,
  - `0 <= hour < 24`,
  - `0 <= minute < 60`,
  - `0 <= second < 60`,
  - `0 <= microsecond < 1000000`,
  - `fold in [0, 1]`.

  이 범위를 벗어나는 인자가 주어지면, [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다.

  버전 3.6에서 변경: *fold* 매개 변수가 추가되었습니다.

다른 생성자, 모든 클래스 메서드:

**classmethod datetime.today()**
  [`tzinfo`](#datetime.datetime.tzinfo "datetime.datetime.tzinfo")가 `None`인 현재 지역 날짜와 시간을 반환합니다.

  다음과 동등합니다:

  ```python
  datetime.fromtimestamp(time.time())
  ```

  [`now()`](#datetime.datetime.now "datetime.datetime.now"), [`fromtimestamp()`](#datetime.datetime.fromtimestamp "datetime.datetime.fromtimestamp")를 참조하십시오.

  이 메서드는 기능적으로 [`now()`](#datetime.datetime.now "datetime.datetime.now")와 동등하지만, `tz` 매개 변수는 없습니다.

**classmethod datetime.now(*tz=None*)**
  현재의 지역 날짜와 시간을 반환합니다.

  선택적 인자 *tz*가 `None`이거나 지정되지 않으면, [`today()`](#datetime.datetime.today "datetime.datetime.today")와 유사합니다. 하지만, 가능하면 [`time.time()`](time.md#time.time "time.time") 타임스탬프를 통해 얻을 수 있는 것보다 더 높은 정밀도를 제공합니다 (예를 들어, C `gettimeofday()` 함수를 제공하는 플랫폼에서 가능합니다).

  *tz*가 `None`이 아니면, [`tzinfo`](#datetime.tzinfo "datetime.tzinfo") 서브 클래스의 인스턴스여야 하며, 현재 날짜와 시간이 *tz*의 시간대로 변환됩니다.

  이 함수는 [`today()`](#datetime.datetime.today "datetime.datetime.today")와 [`utcnow()`](#datetime.datetime.utcnow "datetime.datetime.utcnow")보다 선호됩니다.

  참고

  `datetime.now()`에 대한 연속적인 호출은 하부 시계의 정밀도에 따라 같은 순간을 반환할 수 있습니다.

**classmethod datetime.utcnow()**
  [`tzinfo`](#datetime.datetime.tzinfo "datetime.datetime.tzinfo")가 `None`인 현재 UTC 날짜와 시간을 반환합니다.

  이것은 [`now()`](#datetime.datetime.now "datetime.datetime.now")와 비슷하지만, 현재의 UTC 날짜와 시간을 나이브 [`datetime`](#datetime.datetime "datetime.datetime") 객체로 반환합니다. 현재 어웨어 UTC datetime은 `datetime.now(timezone.utc)`를 호출하여 얻을 수 있습니다. `now()`도 참조하십시오.

  경고

  나이브 `datetime` 객체는 많은 `datetime` 메서드에 의해 지역 시간으로 취급되므로, UTC로 시간을 나타내는 어웨어 datetime을 사용하는 것이 좋습니다. 따라서 UTC로 현재 시간을 나타내는 객체를 만드는 권장 방법은 `datetime.now(timezone.utc)`를 호출하는 것입니다.

  버전 3.12부터 폐지됨: 대신 [`UTC`](#datetime.UTC "datetime.UTC")와 함께 [`datetime.now()`](#datetime.datetime.now "datetime.datetime.now")를 사용하세요.

**classmethod datetime.fromtimestamp(*timestamp*, *tz=None*)**
  [`time.time()`](time.md#time.time "time.time")가 반환하는 것과 같은, POSIX timestamp에 해당하는 지역 날짜와 시간을 반환합니다. 선택적 인자 *tz*가 `None`이거나 지정되지 않으면 timestamp는 플랫폼의 지역 날짜와 시간으로 변환되며, 반환된 [`datetime`](#datetime.datetime "datetime.datetime") 객체는 나이브합니다.

  *tz*가 `None`이 아니면, [`tzinfo`](#datetime.tzinfo "datetime.tzinfo") 서브 클래스의 인스턴스여야 하며, timestamp는 *tz*의 시간대로 변환됩니다.

  timestamp가 플랫폼 C `localtime()` 이나 `gmtime()` 함수에서 지원하는 값 범위를 벗어나면 [`fromtimestamp()`](#datetime.datetime.fromtimestamp "datetime.datetime.fromtimestamp")가 [`OverflowError`](../builtins/exceptions.md#OverflowError "OverflowError")를 발생시킬 수 있고, `localtime()` 이나 `gmtime()`이 실패하면 [`OSError`](../builtins/exceptions.md#OSError "OSError")를 발생시킬 수 있습니다. 1970년에서 2038년까지로 제한되는 것이 일반적입니다. 타임스탬프에 윤초 개념을 포함하는 비 POSIX 시스템에서, `fromtimestamp()`는 윤초를 무시하므로, 1초 차이가 나는 두 개의 타임스탬프가 같은 [`datetime`](#datetime.datetime "datetime.datetime") 객체를 산출할 수 있습니다. 이 방법은 [`utcfromtimestamp()`](#datetime.datetime.utcfromtimestamp "datetime.datetime.utcfromtimestamp")보다 선호됩니다.

  버전 3.3에서 변경: timestamp가 플랫폼 C `localtime()` 이나 `gmtime()` 함수에서 지원하는 값 범위를 벗어나면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError") 대신 [`OverflowError`](../builtins/exceptions.md#OverflowError "OverflowError")를 발생시킵니다. `localtime()` 이나 `gmtime()`이 실패하면 `ValueError` 대신 [`OSError`](../builtins/exceptions.md#OSError "OSError")를 발생시킵니다.

  버전 3.6에서 변경: [`fromtimestamp()`](#datetime.datetime.fromtimestamp "datetime.datetime.fromtimestamp")는 [`fold`](#datetime.datetime.fold "datetime.datetime.fold")가 1로 설정된 인스턴스를 반환할 수 있습니다.

  버전 3.15에서 변경: 정수나 부동 소수점뿐만 아니라 모든 실수를 *timestamp*로 받아들입니다.

**classmethod datetime.utcfromtimestamp(*timestamp*)**
  [`tzinfo`](#datetime.datetime.tzinfo "datetime.datetime.tzinfo")가 `None`인 POSIX timestamp에 해당하는 UTC [`datetime`](#datetime.datetime "datetime.datetime")을 반환합니다. (결과 객체는 나이브합니다.)

  timestamp가 플랫폼 C `gmtime()` 함수에서 지원하는 값 범위를 벗어나면 [`OverflowError`](../builtins/exceptions.md#OverflowError "OverflowError")가 발생하고, `gmtime()`이 실패하면 [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생합니다. 1970년에서 2038년까지로 제한되는 것이 일반적입니다.

  어웨어 [`datetime`](#datetime.datetime "datetime.datetime") 객체를 얻으려며, [`fromtimestamp()`](#datetime.datetime.fromtimestamp "datetime.datetime.fromtimestamp")를 호출하십시오:

  ```python
  datetime.fromtimestamp(timestamp, timezone.utc)
  ```

  POSIX 호환 플랫폼에서, 다음 표현식과 동등합니다:

  ```python
  datetime(1970, 1, 1, tzinfo=timezone.utc) + timedelta(seconds=timestamp)
  ```

  단, 후자의 식은 항상 전체 연도 범위를 지원합니다: [`MINYEAR`](#datetime.MINYEAR "datetime.MINYEAR")와 [`MAXYEAR`](#datetime.MAXYEAR "datetime.MAXYEAR") 사이, 경계 포함.

  경고

  나이브 `datetime` 객체는 많은 `datetime` 메서드에 의해 지역 시간으로 취급되므로. UTC로 시간을 나타내는 어웨어 datetime을 사용하는 것이 좋습니다. 따라서 UTC로 특정 timestamp를 나타내는 객체를 만드는 권장 방법은 `datetime.fromtimestamp(timestamp, tz=timezone.utc)`를 호출하는 것입니다.

  버전 3.3에서 변경: timestamp가 플랫폼 C `gmtime()` 함수에서 지원하는 값 범위를 벗어나면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError") 대신 [`OverflowError`](../builtins/exceptions.md#OverflowError "OverflowError")를 발생시킵니다. `gmtime()`이 실패하면 `ValueError` 대신 [`OSError`](../builtins/exceptions.md#OSError "OSError")를 발생시킵니다.

  버전 3.15에서 변경: 정수나 부동 소수점뿐만 아니라 모든 실수를 *timestamp*로 받아들입니다.

  버전 3.12부터 폐지됨: 대신 [`UTC`](#datetime.UTC "datetime.UTC")와 함께 [`datetime.fromtimestamp()`](#datetime.datetime.fromtimestamp "datetime.datetime.fromtimestamp")를 사용하세요.

**classmethod datetime.fromordinal(*ordinal*)**
  역산 그레고리력 서수(ordinal)에 해당하는 [`datetime`](#datetime.datetime "datetime.datetime")을 반환합니다. 1년 1월 1일이 서수 1입니다. `1 <= ordinal <= datetime.max.toordinal()`이 아니면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다. 결과의 hour, minute, second 및 microsecond는 모두 0이고, [`tzinfo`](#datetime.datetime.tzinfo "datetime.datetime.tzinfo")는 `None`입니다.

**classmethod datetime.combine(*date*, *time*, *tzinfo=time.tzinfo*)**
  날짜 구성 요소가 주어진 [`date`](#datetime.date "datetime.date") 객체의 것과 같고, 시간 구성 요소가 주어진 [`time`](#datetime.time "datetime.time") 객체의 것과 같은 새 [`datetime`](#datetime.datetime "datetime.datetime") 객체를 반환합니다. *tzinfo* 인자가 제공되면, 그 값은 결과의 [`tzinfo`](#datetime.datetime.tzinfo "datetime.datetime.tzinfo") 어트리뷰트를 설정하는 데 사용되고, 그렇지 않으면 *time* 인자의 [`tzinfo`](#datetime.time.tzinfo "datetime.time.tzinfo") 어트리뷰트가 사용됩니다. *date* 인자가 `datetime` 객체이면, 그 시간 구성 요소와 `tzinfo` 어트리뷰트는 무시됩니다.

  모든 [`datetime`](#datetime.datetime "datetime.datetime") 객체 `d`에 대해, `d == datetime.combine(d.date(), d.time(), d.tzinfo)`입니다.

  버전 3.6에서 변경: *tzinfo* 인자가 추가되었습니다.

**classmethod datetime.fromisoformat(*date_string*)**
  다음 예외를 제외한 모든 유효한 ISO 8601 형식의 *date_string*에 해당하는 [`datetime`](#datetime.datetime "datetime.datetime")을 반환합니다:

  1. 시간대 오프셋에는 소수 초가 있을 수 있습니다.
  2. `T` 구분자는 임의의 단일 유니코드 문자로 대체될 수 있습니다.
  3. 소수 시와 분은 지원되지 않습니다.
  4. 축소된 정밀도 날짜는 현재 지원되지 않습니다 (`YYYY-MM`, `YYYY`).
  5. 확장된 날짜 표현은 현재 지원되지 않습니다 (`±YYYYYY-MM-DD`).
  6. 서수 날짜는 현재 지원되지 않습니다 (`YYYY-OOO`).

  예제:

  ```python
  >>> import datetime as dt
  >>> dt.datetime.fromisoformat('2011-11-04')
  datetime.datetime(2011, 11, 4, 0, 0)
  >>> dt.datetime.fromisoformat('20111104')
  datetime.datetime(2011, 11, 4, 0, 0)
  >>> dt.datetime.fromisoformat('2011-11-04T00:05:23')
  datetime.datetime(2011, 11, 4, 0, 5, 23)
  >>> dt.datetime.fromisoformat('2011-11-04T00:05:23Z')
  datetime.datetime(2011, 11, 4, 0, 5, 23, tzinfo=datetime.timezone.utc)
  >>> dt.datetime.fromisoformat('20111104T000523')
  datetime.datetime(2011, 11, 4, 0, 5, 23)
  >>> dt.datetime.fromisoformat('2011-W01-2T00:05:23.283')
  datetime.datetime(2011, 1, 4, 0, 5, 23, 283000)
  >>> dt.datetime.fromisoformat('2011-11-04 00:05:23.283')
  datetime.datetime(2011, 11, 4, 0, 5, 23, 283000)
  >>> dt.datetime.fromisoformat('2011-11-04 00:05:23.283+00:00')
  datetime.datetime(2011, 11, 4, 0, 5, 23, 283000, tzinfo=datetime.timezone.utc)
  >>> dt.datetime.fromisoformat('2011-11-04T00:05:23+04:00')
  datetime.datetime(2011, 11, 4, 0, 5, 23,
      tzinfo=datetime.timezone(datetime.timedelta(seconds=14400)))
  ```

  버전 3.7에 추가.

  버전 3.11에서 변경: 이전에는, 이 메서드가 [`date.isoformat()`](#datetime.date.isoformat "datetime.date.isoformat")이나 [`datetime.isoformat()`](#datetime.datetime.isoformat "datetime.datetime.isoformat")이 출력할 수 있는 형식만 지원했습니다.

**classmethod datetime.fromisocalendar(*year*, *week*, *day*)**
  *year*, *week*, *day*로 지정된 ISO 달력 날짜에 해당하는 [`datetime`](#datetime.datetime "datetime.datetime")을 반환합니다. datetime의 날짜가 아닌 구성 요소는 일반적인 기본값으로 채워집니다. 이것은 함수 [`datetime.isocalendar()`](#datetime.datetime.isocalendar "datetime.datetime.isocalendar")의 역입니다.

  버전 3.8에 추가.

**classmethod datetime.strptime(*date_string*, *format*)**
  *format*에 따라 구문 분석된, *date_string*에 해당하는 [`datetime`](#datetime.datetime "datetime.datetime")를 반환합니다.

  *format*에 마이크로초나 시간대 정보가 포함되어 있지 않으면, 다음과 동등합니다:

  ```python
  datetime(*(time.strptime(date_string, format)[0:6]))
  ```

  [`time.strptime()`](time.md#time.strptime "time.strptime")으로 date_string과 format을 구문 분석할 수 없거나 시간 튜플이 아닌 값을 반환하면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다. [strftime()과 strptime() 동작](#strftime-strptime-behavior)와 [`datetime.fromisoformat()`](#datetime.datetime.fromisoformat "datetime.datetime.fromisoformat")도 참조하세요.

  버전 3.15에서 변경: *format*이 연도 없이 월의 일(`%d`)을 지정하면, [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다. 이는 포맷에 연도가 없을 때 사용되는 기본 연도가 윤년이 아니기 때문에, 월과 일만 구문 분석하려는 코드에서 4년마다 발생하는 윤년 버그를 피하기 위한 것입니다. 해결 방법은 항상 *format*에 연도를 포함하는 것입니다. 연도가 없는 *date_string* 값을 구문 분석한다면, 구문 분석하기 전에 윤년인 연도를 명시적으로 추가하세요:

  ```pycon
  >>> import datetime as dt
  >>> date_string = "02/29"
  >>> when = dt.datetime.strptime(f"{date_string};1984", "%m/%d;%Y")  # Avoids leap year bug.
  >>> when.strftime("%B %d")
  'February 29'
  ```

클래스 어트리뷰트:

**datetime.min**
  표현 가능한 가장 이른 [`datetime`](#datetime.datetime "datetime.datetime"), `datetime(MINYEAR, 1, 1, tzinfo=None)`.

**datetime.max**
  표현 가능한 가장 늦은 [`datetime`](#datetime.datetime "datetime.datetime"), `datetime(MAXYEAR, 12, 31, 23, 59, 59, 999999, tzinfo=None)`.

**datetime.resolution**
  같지 않은 [`datetime`](#datetime.datetime "datetime.datetime") 객체 간의 가능한 가장 작은 차이, `timedelta(microseconds=1)`.

인스턴스 어트리뷰트 (읽기 전용):

**datetime.year**
  [`MINYEAR`](#datetime.MINYEAR "datetime.MINYEAR")와 [`MAXYEAR`](#datetime.MAXYEAR "datetime.MAXYEAR") 사이, 경계 포함.

**datetime.month**
  1과 12 사이, 경계 포함.

**datetime.day**
  1과 주어진 year의 주어진 month의 날 수 사이.

**datetime.hour**
  범위 `range(24)`.

**datetime.minute**
  범위 `range(60)`.

**datetime.second**
  범위 `range(60)`.

**datetime.microsecond**
  범위 `range(1000000)`.

**datetime.tzinfo**
  [`datetime`](#datetime.datetime "datetime.datetime") 생성자에 *tzinfo* 인자로 전달된 객체이거나, 전달되지 않았으면 `None`입니다.

**datetime.fold**
  `[0, 1]` 범위. 반복되는 구간 동안 벽시계 시간을 명확히 하는 데 사용됩니다. (반복되는 구간은 일광 절약 시간이 끝날 때 시계를 되돌리거나 현재 시간대의 UTC 오프셋이 정치적 이유로 감소할 때 발생합니다.) 값 0과 1은 각각 같은 벽시계 시간 표현을 가진 두 순간 중 이른 것과 늦은 것을 나타냅니다.

  버전 3.6에 추가.

지원되는 연산:

| 연산 | 결과 |
| --- | --- |
| `datetime2 = datetime1 + timedelta` | (1) |
| `datetime2 = datetime1 - timedelta` | (2) |
| `timedelta = datetime1 - datetime2` | (3) |
| `datetime1 == datetime2`  `datetime1 != datetime2` | 동등 비교. (4) |
| `datetime1 < datetime2`  `datetime1 > datetime2`  `datetime1 <= datetime2`  `datetime1 >= datetime2` | 순서 비교. (5) |

1. `datetime2`는 `datetime1`에서 `timedelta` 기간만큼 떨어져 있으며, `timedelta.days > 0`이면 시간상 앞으로, `timedelta.days < 0`이면 뒤로 이동합니다. 결과는 입력 datetime과 같은 [`tzinfo`](#datetime.datetime.tzinfo "datetime.datetime.tzinfo") 어트리뷰트를 가지며, 이후에는 `datetime2 - datetime1 == timedelta`입니다. `datetime2.year`가 [`MINYEAR`](#datetime.MINYEAR "datetime.MINYEAR")보다 작거나 [`MAXYEAR`](#datetime.MAXYEAR "datetime.MAXYEAR")보다 크게 되면 [`OverflowError`](../builtins/exceptions.md#OverflowError "OverflowError")가 발생합니다. 입력이 어웨어 객체일 때도 시간대 조정이 수행되지 않음에 유의하세요.
2. `datetime2 + timedelta == datetime1`이 되도록 `datetime2`를 계산합니다. 덧셈과 마찬가지로, 결과는 입력 datetime과 같은 [`tzinfo`](#datetime.datetime.tzinfo "datetime.datetime.tzinfo") 어트리뷰트를 가지며, 입력이 어웨어일 때도 시간대 조정이 수행되지 않습니다.
3. `datetime`에서 [`datetime`](#datetime.datetime "datetime.datetime")을 빼는 것은 두 피연산자가 모두 나이브이거나, 모두 어웨어일 때만 정의됩니다. 하나가 어웨어이고 다른 하나가 나이브이면, [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")가 발생합니다.

   둘 다 나이브이거나, 둘 다 어웨어이고 같은 [`tzinfo`](#datetime.datetime.tzinfo "datetime.datetime.tzinfo") 어트리뷰트를 가지면, `tzinfo` 어트리뷰트는 무시되고, 결과는 `datetime2 + t == datetime1`을 만족하는 [`timedelta`](#datetime.timedelta "datetime.timedelta") 객체 `t`입니다. 이 경우 시간대 조정은 수행되지 않습니다.

   둘 다 어웨어이고 다른 [`tzinfo`](#datetime.datetime.tzinfo "datetime.datetime.tzinfo") 어트리뷰트를 가지면, `a-b`는 `a`와 `b`가 먼저 나이브 UTC datetime으로 변환된 것처럼 작동합니다. 구현이 절대 오버플로 하지 않는다는 점을 제외하고 결과는 `\ (a.replace(tzinfo=None) - a.utcoffset()) - (b.replace(tzinfo=None) - b.utcoffset())`입니다.
4. [`datetime`](#datetime.datetime "datetime.datetime") 객체는 시간대를 고려하여 같은 날짜와 시간을 나타내면 같습니다.

   나이브와 어웨어 [`datetime`](#datetime.datetime "datetime.datetime") 객체는 결코 같지 않습니다.

   두 비교 피연산자가 모두 어웨어이고 같은 `tzinfo` 어트리뷰트를 가지면, `tzinfo`와 [`fold`](#datetime.datetime.fold "datetime.datetime.fold") 어트리뷰트는 무시되고 기본 datetime이 비교됩니다. 두 비교 피연산자가 모두 어웨어이고 다른 [`tzinfo`](#datetime.datetime.tzinfo "datetime.datetime.tzinfo") 어트리뷰트를 가지면, 구현이 절대 오버플로 하지 않는다는 점을 제외하고 비교 피연산자가 먼저 UTC datetime으로 변환된 것처럼 비교가 작동합니다. 반복되는 구간의 [`datetime`](#datetime.datetime "datetime.datetime") 인스턴스는 결코 다른 시간대의 `datetime` 인스턴스와 같지 않습니다.
5. 시간대를 고려하여, 시간상 *datetime1*이 *datetime2*에 앞설 때 *datetime1*이 *datetime2*보다 작은 것으로 간주합니다.

   나이브와 어웨어 [`datetime`](#datetime.datetime "datetime.datetime") 객체 간의 순서 비교는 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")를 발생시킵니다.

   두 비교 피연산자가 모두 어웨어이고 같은 `tzinfo` 어트리뷰트를 가지면, `tzinfo`와 [`fold`](#datetime.datetime.fold "datetime.datetime.fold") 어트리뷰트는 무시되고 기본 datetime이 비교됩니다. 두 비교 피연산자가 모두 어웨어이고 다른 [`tzinfo`](#datetime.datetime.tzinfo "datetime.datetime.tzinfo") 어트리뷰트를 가지면, 구현이 절대 오버플로 하지 않는다는 점을 제외하고 비교 피연산자가 먼저 UTC datetime으로 변환된 것처럼 비교가 작동합니다.

버전 3.3에서 변경: 어웨어와 나이브 [`datetime`](#datetime.datetime "datetime.datetime") 인스턴스 간의 동등 비교는 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")를 발생시키지 않습니다.

버전 3.13에서 변경: [`datetime`](#datetime.datetime "datetime.datetime") 객체와 `datetime` 서브 클래스가 아닌 [`date`](#datetime.date "datetime.date") 서브 클래스의 인스턴스 간의 비교는 더는 시간 부분과 시간대를 무시하고 후자를 `date`로 변환하지 않습니다. 기본 동작은 서브 클래스에서 특수 비교 메서드를 재정의하여 변경할 수 있습니다.

인스턴스 메서드:

**datetime.date()**
  같은 year, month, day의 [`date`](#datetime.date "datetime.date") 객체를 반환합니다.

**datetime.time()**
  같은 hour, minute, second, microsecond 및 fold의 [`time`](#datetime.time "datetime.time") 객체를 반환합니다. [`tzinfo`](#datetime.datetime.tzinfo "datetime.datetime.tzinfo")는 `None`입니다. 메서드 [`timetz()`](#datetime.datetime.timetz "datetime.datetime.timetz")도 참조하십시오.

  버전 3.6에서 변경: fold 값은 반환된 [`time`](#datetime.time "datetime.time") 객체에 복사됩니다.

**datetime.timetz()**
  같은 hour, minute, second, microsecond, fold 및 tzinfo 어트리뷰트의 [`time`](#datetime.time "datetime.time") 객체를 반환합니다. 메서드 [`time()`](time.md#module-time "time: Time access and conversions.")도 참조하십시오.

  버전 3.6에서 변경: fold 값은 반환된 [`time`](#datetime.time "datetime.time") 객체에 복사됩니다.

**datetime.replace(*year=self.year*, *month=self.month*, *day=self.day*, *hour=self.hour*, *minute=self.minute*, *second=self.second*, *microsecond=self.microsecond*, *tzinfo=self.tzinfo*, *, *fold=0*)**
  같은 어트리뷰트를 갖지만 지정된 매개 변수가 갱신된 새 [`datetime`](#datetime.datetime "datetime.datetime") 객체를 반환합니다. `tzinfo=None`을 지정하여 날짜와 시간 데이터의 변환 없이 어웨어 datetime에서 나이브 datetime을 만들 수 있음에 유의하세요.

  [`datetime`](#datetime.datetime "datetime.datetime") 객체는 제네릭 함수 [`copy.replace()`](copy.md#copy.replace "copy.replace")에서도 지원됩니다.

  버전 3.6에서 변경: *fold* 매개 변수가 추가되었습니다.

**datetime.astimezone(*tz=None*)**
  새로운 [`tzinfo`](#datetime.datetime.tzinfo "datetime.datetime.tzinfo") 어트리뷰트 *tz*를 갖는 [`datetime`](#datetime.datetime "datetime.datetime") 객체를 반환하는데, 결과가 *self*와 같은 UTC 시간이지만 *tz*의 지역 시간이 되도록 날짜와 시간 데이터를 조정합니다.

  제공되면, *tz*는 [`tzinfo`](#datetime.tzinfo "datetime.tzinfo") 서브 클래스의 인스턴스여야 하며, [`utcoffset()`](#datetime.datetime.utcoffset "datetime.datetime.utcoffset")과 [`dst()`](#datetime.datetime.dst "datetime.datetime.dst") 메서드는 `None`을 반환하지 않아야 합니다. *self*가 나이브이면, 시스템 시간대의 시간을 나타내는 것으로 가정합니다.

  인자 없이 (또는 `tz=None`으로) 호출되면 대상 시간대로 시스템 지역 시간대가 가정됩니다. 변환된 datetime 인스턴스의 `.tzinfo` 어트리뷰트는 OS에서 얻은 시간대 이름과 오프셋을 가진 [`timezone`](#datetime.timezone "datetime.timezone") 인스턴스로 설정됩니다.

  `self.tzinfo`가 *tz*이면, `self.astimezone(tz)`는 *self*와 같습니다: 날짜나 시간 데이터의 조정이 수행되지 않습니다. 그렇지 않으면 결과는 *self*와 같은 UTC 시간을 나타내는, 시간대 *tz*의 지역 시간입니다: `astz = dt.astimezone(tz)` 이후에, `astz - astz.utcoffset()`은 `dt - dt.utcoffset()`과 같은 날짜와 시간 데이터를 갖습니다.

  날짜와 시간 데이터를 조정하지 않고 단지 [`timezone`](#datetime.timezone "datetime.timezone") 객체 *tz*를 datetime *dt*에 연결하고 싶다면, `dt.replace(tzinfo=tz)`를 사용하세요. 날짜와 시간 데이터를 변환하지 않고 단지 어웨어 datetime *dt*에서 `timezone` 객체를 제거하고 싶다면, `dt.replace(tzinfo=None)`을 사용하세요.

  기본 [`tzinfo.fromutc()`](#datetime.tzinfo.fromutc "datetime.tzinfo.fromutc") 메서드는 [`astimezone()`](#datetime.datetime.astimezone "datetime.datetime.astimezone")에 의해 반환된 결과에 영향을 주도록 [`tzinfo`](#datetime.tzinfo "datetime.tzinfo") 서브 클래스에서 재정의할 수 있습니다. 에러가 발생하는 경우를 무시하고, `astimezone()`는 다음과 같이 작동합니다:

  ```python
  def astimezone(self, tz):
      if self.tzinfo is tz:
          return self
      # Convert self to UTC, and attach the new timezone object.
      utc = (self - self.utcoffset()).replace(tzinfo=tz)
      # Convert from UTC to tz's local time.
      return tz.fromutc(utc)
  ```

  버전 3.3에서 변경: 이제 *tz*를 생략할 수 있습니다.

  버전 3.6에서 변경: 이제 [`astimezone()`](#datetime.datetime.astimezone "datetime.datetime.astimezone") 메서드는 이제 나이브 인스턴스에서 호출될 수 있는데, 시스템 지역 시간을 나타내는 것으로 간주합니다.

**datetime.utcoffset()**
  [`tzinfo`](#datetime.datetime.tzinfo "datetime.datetime.tzinfo")가 `None`이면, `None`을 반환하고, 그렇지 않으면 `self.tzinfo.utcoffset(self)`를 반환하고, 후자가 `None`이나 하루 미만의 크기를 가진 [`timedelta`](#datetime.timedelta "datetime.timedelta") 객체를 반환하지 않으면 예외를 발생시킵니다.

  버전 3.7에서 변경: UTC 오프셋은 분 단위로 제한되지 않습니다.

**datetime.dst()**
  [`tzinfo`](#datetime.datetime.tzinfo "datetime.datetime.tzinfo")가 `None`이면, `None`을 반환하고, 그렇지 않으면 `self.tzinfo.dst(self)`를 반환하고, 후자가 `None`이나 하루 미만의 크기를 가진 [`timedelta`](#datetime.timedelta "datetime.timedelta") 객체를 반환하지 않으면 예외를 발생시킵니다.

  버전 3.7에서 변경: DST 오프셋은 분 단위로 제한되지 않습니다.

**datetime.tzname()**
  [`tzinfo`](#datetime.datetime.tzinfo "datetime.datetime.tzinfo")가 `None`이면, `None`을 반환하고, 그렇지 않으면 `self.tzinfo.tzname(self)`를 반환하고, 후자가 `None`이나 문자열 객체를 반환하지 않으면 예외를 발생시킵니다.

**datetime.timetuple()**
  [`time.localtime()`](time.md#time.localtime "time.localtime")이 반환하는 것과 같은 [`time.struct_time`](time.md#time.struct_time "time.struct_time")을 반환합니다.

  `d.timetuple()`은 다음과 동등합니다:

  ```python
  time.struct_time((d.year, d.month, d.day,
                    d.hour, d.minute, d.second,
                    d.weekday(), yday, dst))
  ```

  여기서 `yday = d.toordinal() - date(d.year, 1, 1).toordinal() + 1`은 1월 1일을 1로 시작하는 현재 연도의 일 번호입니다. 결과의 [`tm_isdst`](time.md#time.struct_time.tm_isdst "time.struct_time.tm_isdst") 플래그는 [`dst()`](#datetime.datetime.dst "datetime.datetime.dst") 메서드에 따라 설정됩니다: [`tzinfo`](#datetime.datetime.tzinfo "datetime.datetime.tzinfo")가 `None`이거나 `dst()`가 `None`을 반환하면, `tm_isdst`는 `-1`로 설정됩니다; 그렇지 않고 `dst()`가 0이 아닌 값을 반환하면, `tm_isdst`는 1로 설정됩니다; 그렇지 않으면 `tm_isdst`는 0으로 설정됩니다.

**datetime.utctimetuple()**
  [`datetime`](#datetime.datetime "datetime.datetime") 인스턴스 `d`가 나이브이면, `d.dst()`가 반환하는 것과 관계없이 [`tm_isdst`](time.md#time.struct_time.tm_isdst "time.struct_time.tm_isdst")가 0으로 강제된다는 점을 제외하고 `d.timetuple()`과 같습니다. UTC 시간에는 DST가 적용되지 않습니다.

  `d`가 어웨어이면, `d`는 `d.utcoffset()`을 빼서 UTC 시간으로 정규화되고, 정규화된 시간에 대한 [`time.struct_time`](time.md#time.struct_time "time.struct_time")이 반환됩니다. `tm_isdst`는 0으로 강제됩니다. `d.year`가 `MINYEAR`나 `MAXYEAR`이고 UTC 조정이 연도 경계를 넘으면 [`OverflowError`](../builtins/exceptions.md#OverflowError "OverflowError")가 발생할 수 있음에 유의하세요.

  경고

  나이브 `datetime` 객체는 많은 `datetime` 메서드에서 지역 시간으로 취급되므로, UTC로 시간을 나타내는 데는 어웨어 datetime을 사용하는 것이 좋습니다; 결과적으로, [`datetime.utctimetuple()`](#datetime.datetime.utctimetuple "datetime.datetime.utctimetuple")을 사용하면 오해의 소지가 있는 결과를 얻을 수 있습니다. UTC를 나타내는 나이브 `datetime`이 있다면, `datetime.replace(tzinfo=timezone.utc)`를 사용하여 어웨어로 만들고, 그 시점에서 [`datetime.timetuple()`](#datetime.datetime.timetuple "datetime.datetime.timetuple")을 사용할 수 있습니다.

**datetime.toordinal()**
  날짜의 역산 그레고리력 서수를 반환합니다. `self.date().toordinal()`과 같습니다.

**datetime.timestamp()**
  [`datetime`](#datetime.datetime "datetime.datetime") 인스턴스에 해당하는 POSIX 타임스탬프를 반환합니다. 반환 값은 [`time.time()`](time.md#time.time "time.time")이 반환하는 것과 비슷한 [`float`](../builtins/functions.md#float "float")입니다.

  나이브 [`datetime`](#datetime.datetime "datetime.datetime") 인스턴스는 지역 시간을 나타내는 것으로 가정하며 이 메서드는 플랫폼 C 함수에 의존하여 변환을 수행합니다. `datetime`은 많은 플랫폼에서 플랫폼 C 함수보다 넓은 범위의 값을 지원하므로, 이 메서드는 먼 과거나 먼 미래의 시간에 대해 [`OverflowError`](../builtins/exceptions.md#OverflowError "OverflowError")나 [`OSError`](../builtins/exceptions.md#OSError "OSError")를 발생시킬 수 있습니다.

  어웨어 [`datetime`](#datetime.datetime "datetime.datetime") 인스턴스의 경우, 반환 값은 다음과 같이 계산됩니다:

  ```python
  (dt - datetime(1970, 1, 1, tzinfo=timezone.utc)).total_seconds()
  ```

  참고

  UTC 시간을 나타내는 나이브 [`datetime`](#datetime.datetime "datetime.datetime") 인스턴스에서 직접 POSIX 타임스탬프를 얻는 메서드는 없습니다. 응용 프로그램이 이 규칙을 사용하고 시스템 시간대가 UTC로 설정되어 있지 않으면, `tzinfo=timezone.utc`를 제공하여 POSIX 타임스탬프를 얻을 수 있습니다:

  ```python
  timestamp = dt.replace(tzinfo=timezone.utc).timestamp()
  ```

  또는 직접 타임스탬프를 계산할 수 있습니다:

  ```python
  timestamp = (dt - datetime(1970, 1, 1)) / timedelta(seconds=1)
  ```

  버전 3.3에 추가.

  버전 3.6에서 변경: [`timestamp()`](#datetime.datetime.timestamp "datetime.datetime.timestamp") 메서드는 [`fold`](#datetime.datetime.fold "datetime.datetime.fold") 어트리뷰트를 사용하여 반복되는 구간의 시간을 구분합니다.

  버전 3.6에서 변경: 이 메서드는 더는 변환을 수행하기 위해 플랫폼 C `mktime()` 함수에 의존하지 않습니다.

**datetime.weekday()**
  정수로 요일을 반환합니다. 월요일은 0이고 일요일은 6입니다. `self.date().weekday()`와 같습니다. [`isoweekday()`](#datetime.datetime.isoweekday "datetime.datetime.isoweekday")도 참조하십시오.

**datetime.isoweekday()**
  정수로 요일을 반환합니다. 월요일은 1이고 일요일은 7입니다. `self.date().isoweekday()` 와 같습니다. [`weekday()`](#datetime.datetime.weekday "datetime.datetime.weekday"), [`isocalendar()`](#datetime.datetime.isocalendar "datetime.datetime.isocalendar")도 참조하십시오.

**datetime.isocalendar()**
  세 개의 컴포넌트를 가진 [네임드 튜플](../glossary.md#term-named-tuple)을 반환합니다: `year`, `week` 및 `weekday`. `self.date().isocalendar()`와 같습니다.

**datetime.isoformat(*sep='T'*, *timespec='auto'*)**
  ISO 8601 형식으로 날짜와 시간을 나타내는 문자열을 반환합니다:

  - `YYYY-MM-DDTHH:MM:SS.ffffff`, [`microsecond`](#datetime.datetime.microsecond "datetime.datetime.microsecond")가 0이 아니면
  - `YYYY-MM-DDTHH:MM:SS`, [`microsecond`](#datetime.datetime.microsecond "datetime.datetime.microsecond")가 0이면

  [`utcoffset()`](#datetime.datetime.utcoffset "datetime.datetime.utcoffset")이 `None`을 반환하지 않으면, UTC 오프셋을 제공하는 문자열을 덧붙입니다:

  - `YYYY-MM-DDTHH:MM:SS.ffffff+HH:MM[:SS[.ffffff]]`, [`microsecond`](#datetime.datetime.microsecond "datetime.datetime.microsecond")가 0이 아니면
  - `YYYY-MM-DDTHH:MM:SS+HH:MM[:SS[.ffffff]]`, [`microsecond`](#datetime.datetime.microsecond "datetime.datetime.microsecond")가 0이면

  예제:

  ```python
  >>> import datetime as dt
  >>> dt.datetime(2019, 5, 18, 15, 17, 8, 132263).isoformat()
  '2019-05-18T15:17:08.132263'
  >>> dt.datetime(2019, 5, 18, 15, 17, tzinfo=dt.timezone.utc).isoformat()
  '2019-05-18T15:17:00+00:00'
  ```

  선택적 인자 *sep*(기본값 `'T'`)은 한 문자 구분자로, 결과의 날짜와 시간 부분 사이에 배치됩니다. 예를 들어:

  ```python
  >>> import datetime as dt
  >>> class TZ(dt.tzinfo):
  ...     """A time zone with an arbitrary, constant -06:39 offset."""
  ...     def utcoffset(self, when):
  ...         return dt.timedelta(hours=-6, minutes=-39)
  ...
  >>> dt.datetime(2002, 12, 25, tzinfo=TZ()).isoformat(' ')
  '2002-12-25 00:00:00-06:39'
  >>> dt.datetime(2009, 11, 27, microsecond=100, tzinfo=TZ()).isoformat()
  '2009-11-27T00:00:00.000100-06:39'
  ```

  선택적 인자 *timespec*은 포함할 시간의 추가 구성 요소 수를 지정합니다 (기본값은 `'auto'`입니다). 다음 중 하나일 수 있습니다:

  - `'auto'`: [`microsecond`](#datetime.datetime.microsecond "datetime.datetime.microsecond")가 0이면 `'seconds'`와 같고, 그렇지 않으면 `'microseconds'`와 같습니다.
  - `'hours'`: [`hour`](#datetime.datetime.hour "datetime.datetime.hour")를 두 자리 숫자 `HH` 형식으로 포함합니다.
  - `'minutes'`: [`hour`](#datetime.datetime.hour "datetime.datetime.hour")와 [`minute`](#datetime.datetime.minute "datetime.datetime.minute")를 `HH:MM` 형식으로 포함합니다.
  - `'seconds'`: [`hour`](#datetime.datetime.hour "datetime.datetime.hour"), [`minute`](#datetime.datetime.minute "datetime.datetime.minute") 및 [`second`](#datetime.datetime.second "datetime.datetime.second")를 `HH:MM:SS` 형식으로 포함합니다.
  - `'milliseconds'`: 전체 시간을 포함하지만, 초 미만은 밀리초 단위로 자릅니다. `HH:MM:SS.sss` 형식입니다.
  - `'microseconds'`: 전체 시간을 `HH:MM:SS.ffffff` 형식으로 포함합니다.

  참고

  제외된 시간 구성 요소는 반올림되지 않고 잘립니다.

  잘못된 *timespec* 인자는 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 발생시킵니다:

  ```python
  >>> import datetime as dt
  >>> dt.datetime.now().isoformat(timespec='minutes')
  '2002-12-25T00:00'
  >>> my_datetime = dt.datetime(2015, 1, 1, 12, 30, 59, 0)
  >>> my_datetime.isoformat(timespec='microseconds')
  '2015-01-01T12:30:59.000000'
  ```

  버전 3.6에서 변경: *timespec* 매개 변수가 추가되었습니다.

**datetime.__str__()**
  [`datetime`](#datetime.datetime "datetime.datetime") 인스턴스 `d`에 대해, `str(d)`는 `d.isoformat(' ')`와 동등합니다.

**datetime.ctime()**
  날짜와 시간을 나타내는 문자열을 반환합니다:

  ```python
  >>> import datetime as dt
  >>> dt.datetime(2002, 12, 4, 20, 30, 40).ctime()
  'Wed Dec  4 20:30:40 2002'
  ```

  출력 문자열은 입력이 어웨어인지 나이브인지와 관계없이 시간대 정보를 포함하지 *않습니다*.

  `d.ctime()`은 다음과:

  ```python
  time.ctime(time.mktime(d.timetuple()))
  ```

  네이티브 C `ctime()` 함수([`time.ctime()`](time.md#time.ctime "time.ctime")이 호출하지만, [`datetime.ctime()`](#datetime.datetime.ctime "datetime.datetime.ctime")은 호출하지 않습니다)가 C 표준을 준수하는 플랫폼에서 동등합니다.

**datetime.strftime(*format*)**
  명시적인 포맷 문자열로 제어되는, 날짜와 시간을 나타내는 문자열을 반환합니다. [strftime()과 strptime() 동작](#strftime-strptime-behavior)와 [`datetime.isoformat()`](#datetime.datetime.isoformat "datetime.datetime.isoformat")도 참조하세요.

**datetime.__format__(*format*)**
  [`datetime.strftime()`](#datetime.datetime.strftime "datetime.datetime.strftime")과 같습니다. 이를 통해 [포맷 문자열 리터럴](../reference/lexical_analysis.md#f-strings)과 [`str.format()`](../builtins/stdtypes.md#str.format "str.format")을 사용할 때 [`datetime`](#datetime.datetime "datetime.datetime") 객체에 대한 포맷 문자열을 지정할 수 있습니다. [strftime()과 strptime() 동작](#strftime-strptime-behavior)와 [`datetime.isoformat()`](#datetime.datetime.isoformat "datetime.datetime.isoformat")도 참조하세요.

### 사용 예: `datetime`

[`datetime`](#datetime.datetime "datetime.datetime") 객체로 작업하는 예:

```pycon
>>> import datetime as dt

>>> # Using datetime.combine()
>>> d = dt.date(2005, 7, 14)
>>> t = dt.time(12, 30)
>>> dt.datetime.combine(d, t)
datetime.datetime(2005, 7, 14, 12, 30)

>>> # Using datetime.now()
>>> dt.datetime.now()
datetime.datetime(2007, 12, 6, 16, 29, 43, 79043)   # GMT +1
>>> dt.datetime.now(dt.timezone.utc)
datetime.datetime(2007, 12, 6, 15, 29, 43, 79060, tzinfo=datetime.timezone.utc)

>>> # Using datetime.strptime()
>>> my_datetime = dt.datetime.strptime("21/11/06 16:30", "%d/%m/%y %H:%M")
>>> my_datetime
datetime.datetime(2006, 11, 21, 16, 30)

>>> # Using datetime.timetuple() to get tuple of all attributes
>>> tt = my_datetime.timetuple()
>>> for it in tt:
...     print(it)
...
2006    # year
11      # month
21      # day
16      # hour
30      # minute
0       # second
1       # weekday (0 = Monday)
325     # number of days since 1st January
-1      # dst - method tzinfo.dst() returned None

>>> # Date in ISO format
>>> ic = my_datetime.isocalendar()
>>> for it in ic:
...     print(it)
...
2006    # ISO year
47      # ISO week
2       # ISO weekday

>>> # Formatting a datetime
>>> my_datetime.strftime("%A, %d. %B %Y %I:%M%p")
'Tuesday, 21. November 2006 04:30PM'
>>> 'The {1} is {0:%d}, the {2} is {0:%B}, the {3} is {0:%I:%M%p}.'.format(my_datetime, "day", "month", "time")
'The day is 21, the month is November, the time is 04:30PM.'
```

아래 예제는 1945년까지 +4 UTC를 사용한 후 +4:30 UTC로 변경한 아프가니스탄 카불의 시간대 정보를 캡처하는 [`tzinfo`](#datetime.tzinfo "datetime.tzinfo") 서브 클래스를 정의합니다:

```python
import datetime as dt

class KabulTz(dt.tzinfo):
    # Kabul used +4 until 1945, when they moved to +4:30
    UTC_MOVE_DATE = dt.datetime(1944, 12, 31, 20, tzinfo=dt.timezone.utc)

    def utcoffset(self, when):
        if when.year < 1945:
            return dt.timedelta(hours=4)
        elif (1945, 1, 1, 0, 0) <= when.timetuple()[:5] < (1945, 1, 1, 0, 30):
            # An ambiguous ("imaginary") half-hour range representing
            # a 'fold' in time due to the shift from +4 to +4:30.
            # If when falls in the imaginary range, use fold to decide how
            # to resolve. See PEP 495.
            return dt.timedelta(hours=4, minutes=(30 if when.fold else 0))
        else:
            return dt.timedelta(hours=4, minutes=30)

    def fromutc(self, when):
        # Follow same validations as in datetime.tzinfo
        if not isinstance(when, dt.datetime):
            raise TypeError("fromutc() requires a datetime argument")
        if when.tzinfo is not self:
            raise ValueError("when.tzinfo is not self")

        # A custom implementation is required for fromutc as
        # the input to this function is a datetime with utc values
        # but with a tzinfo set to self.
        # See datetime.astimezone or fromtimestamp.
        if when.replace(tzinfo=dt.timezone.utc) >= self.UTC_MOVE_DATE:
            return when + dt.timedelta(hours=4, minutes=30)
        else:
            return when + dt.timedelta(hours=4)

    def dst(self, when):
        # Kabul does not observe daylight saving time.
        return dt.timedelta(0)

    def tzname(self, when):
        if when >= self.UTC_MOVE_DATE:
            return "+04:30"
        return "+04"
```

위의 `KabulTz` 사용법:

```python
>>> tz1 = KabulTz()

>>> # Datetime before the change
>>> dt1 = dt.datetime(1900, 11, 21, 16, 30, tzinfo=tz1)
>>> print(dt1.utcoffset())
4:00:00

>>> # Datetime after the change
>>> dt2 = dt.datetime(2006, 6, 14, 13, 0, tzinfo=tz1)
>>> print(dt2.utcoffset())
4:30:00

>>> # Convert datetime to another time zone
>>> dt3 = dt2.astimezone(dt.timezone.utc)
>>> dt3
datetime.datetime(2006, 6, 14, 8, 30, tzinfo=datetime.timezone.utc)
>>> dt2
datetime.datetime(2006, 6, 14, 13, 0, tzinfo=KabulTz())
>>> dt2 == dt3
True
```

## `time` 객체

[`time`](#datetime.time "datetime.time") 객체는 특정 날짜와 무관하며 [`tzinfo`](#datetime.tzinfo "datetime.tzinfo") 객체를 통해 조정될 수 있는 (지역) 하루 중 시간을 나타냅니다.

**class datetime.time(*hour=0*, *minute=0*, *second=0*, *microsecond=0*, *tzinfo=None*, *, *fold=0*)**
  모든 인자는 선택적입니다. *tzinfo*는 `None`, 또는 [`tzinfo`](#datetime.tzinfo "datetime.tzinfo") 서브 클래스의 인스턴스일 수 있습니다. 나머지 인자는 다음 범위의 정수이어야 합니다:

  - `0 <= hour < 24`,
  - `0 <= minute < 60`,
  - `0 <= second < 60`,
  - `0 <= microsecond < 1000000`,
  - `fold in [0, 1]`.

  이 범위를 벗어나는 인자가 주어지면, [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다. 기본값이 `None`인 *tzinfo*를 제외하고 모두 기본값은 0입니다.

클래스 어트리뷰트:

**time.min**
  표현 가능한 가장 이른 [`time`](#datetime.time "datetime.time"), `time(0, 0, 0, 0)`.

**time.max**
  표현 가능한 가장 늦은 [`time`](#datetime.time "datetime.time"), `time(23, 59, 59, 999999)`.

**time.resolution**
  같지 않은 [`time`](#datetime.time "datetime.time") 객체 간의 가능한 가장 작은 차이, `timedelta(microseconds=1)`, 하지만 `time` 객체에 대한 산술은 지원되지 않습니다.

인스턴스 어트리뷰트 (읽기 전용):

**time.hour**
  범위 `range(24)`.

**time.minute**
  범위 `range(60)`.

**time.second**
  범위 `range(60)`.

**time.microsecond**
  범위 `range(1000000)`.

**time.tzinfo**
  [`time`](#datetime.time "datetime.time") 생성자에 *tzinfo* 인자로 전달된 객체이거나, 전달되지 않았으면 `None`입니다.

**time.fold**
  `[0, 1]` 범위. 반복되는 구간 동안 벽시계 시간을 명확히 하는 데 사용됩니다. (반복되는 구간은 일광 절약 시간이 끝날 때 시계를 되돌리거나 현재 시간대의 UTC 오프셋이 정치적 이유로 감소할 때 발생합니다.) 값 0과 1은 각각 같은 벽시계 시간 표현을 가진 두 순간 중 이른 것과 늦은 것을 나타냅니다.

  버전 3.6에 추가.

[`time`](#datetime.time "datetime.time") 객체는 동등과 순서 비교를 지원하며, 시간상 `a`가 `b`에 앞설 때 `a`가 `b`보다 작은 것으로 간주합니다.

나이브와 어웨어 `time` 객체는 결코 같지 않습니다. 나이브와 어웨어 `time` 객체 간의 순서 비교는 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")를 발생시킵니다.

두 비교 피연산자가 모두 어웨어이고 같은 [`tzinfo`](#datetime.time.tzinfo "datetime.time.tzinfo") 어트리뷰트를 가지면, `tzinfo`와 `fold` 어트리뷰트는 무시되고 기본 시간이 비교됩니다. 두 비교 피연산자가 모두 어웨어이고 다른 `tzinfo` 어트리뷰트를 가지면, 비교 피연산자는 먼저 (`self.utcoffset()`에서 얻은) UTC 오프셋을 빼서 조정됩니다.

버전 3.3에서 변경: 어웨어와 나이브 [`time`](#datetime.time "datetime.time") 인스턴스 간의 동등 비교는 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")를 발생시키지 않습니다.

불리언 문맥에서, [`time`](#datetime.time "datetime.time") 객체는 항상 참으로 간주합니다.

버전 3.5에서 변경: 파이썬 3.5 이전에는, UTC 자정을 나타내는 [`time`](#datetime.time "datetime.time") 객체는 거짓으로 간주하였습니다. 이 동작은 모호하고 에러가 발생하기 쉬운 것으로 간주하여 파이썬 3.5에서 제거되었습니다. 자세한 내용은 [bpo-13936](https://bugs.python.org/issue?@action=redirect&bpo=13936)을 참조하세요.

다른 생성자:

**classmethod time.fromisoformat(*time_string*)**
  다음 예외를 제외한 모든 유효한 ISO 8601 형식의 *time_string*에 해당하는 [`time`](#datetime.time "datetime.time")을 반환합니다:

  1. 시간대 오프셋에는 소수 초가 있을 수 있습니다.
  2. 날짜와 시간 사이에 모호함이 있을 수 있는 경우 일반적으로 필요한 선행 `T`는 필요하지 않습니다.
  3. 소수 초는 임의의 자릿수를 가질 수 있습니다 (6자리를 넘는 것은 잘립니다).
  4. 소수 시와 분은 지원되지 않습니다.

  예:

  ```pycon
  >>> import datetime as dt
  >>> dt.time.fromisoformat('04:23:01')
  datetime.time(4, 23, 1)
  >>> dt.time.fromisoformat('T04:23:01')
  datetime.time(4, 23, 1)
  >>> dt.time.fromisoformat('T042301')
  datetime.time(4, 23, 1)
  >>> dt.time.fromisoformat('04:23:01.000384')
  datetime.time(4, 23, 1, 384)
  >>> dt.time.fromisoformat('04:23:01,000384')
  datetime.time(4, 23, 1, 384)
  >>> dt.time.fromisoformat('04:23:01+04:00')
  datetime.time(4, 23, 1, tzinfo=datetime.timezone(datetime.timedelta(seconds=14400)))
  >>> dt.time.fromisoformat('04:23:01Z')
  datetime.time(4, 23, 1, tzinfo=datetime.timezone.utc)
  >>> dt.time.fromisoformat('04:23:01+00:00')
  datetime.time(4, 23, 1, tzinfo=datetime.timezone.utc)
  ```

  버전 3.7에 추가.

  버전 3.11에서 변경: 이전에는, 이 메서드가 [`time.isoformat()`](#datetime.time.isoformat "datetime.time.isoformat")이 출력할 수 있는 형식만 지원했습니다.

**classmethod time.strptime(*date_string*, *format*)**
  *format*에 따라 구문 분석된, *date_string*에 해당하는 [`time`](#datetime.time "datetime.time")을 반환합니다.

  *format*에 마이크로초나 시간대 정보가 포함되어 있지 않으면, 다음과 동등합니다:

  ```python
  time(*(time.strptime(date_string, format)[3:6]))
  ```

  [`time.strptime()`](time.md#time.strptime "time.strptime")으로 *date_string*과 *format*을 구문 분석할 수 없거나 시간 튜플이 아닌 값을 반환하면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다. [strftime()과 strptime() 동작](#strftime-strptime-behavior)와 [`time.fromisoformat()`](#datetime.time.fromisoformat "datetime.time.fromisoformat")도 참조하세요.

  버전 3.14에 추가.

인스턴스 메서드:

**time.replace(*hour=self.hour*, *minute=self.minute*, *second=self.second*, *microsecond=self.microsecond*, *tzinfo=self.tzinfo*, *, *fold=0*)**
  같은 값을 갖지만 지정된 매개 변수가 갱신된 새 [`time`](#datetime.time "datetime.time")을 반환합니다. `tzinfo=None`을 지정하여 시간 데이터의 변환 없이 어웨어 `time`에서 나이브 `time`을 만들 수 있음에 유의하세요.

  [`time`](#datetime.time "datetime.time") 객체는 제네릭 함수 [`copy.replace()`](copy.md#copy.replace "copy.replace")에서도 지원됩니다.

  버전 3.6에서 변경: *fold* 매개 변수가 추가되었습니다.

**time.isoformat(*timespec='auto'*)**
  ISO 8601 형식으로 시간을 나타내는 문자열을 반환합니다, 다음 중 한가지입니다:

  - `HH:MM:SS.ffffff`, [`microsecond`](#datetime.time.microsecond "datetime.time.microsecond")가 0이 아니면
  - `HH:MM:SS`, [`microsecond`](#datetime.time.microsecond "datetime.time.microsecond")가 0이면
  - `HH:MM:SS.ffffff+HH:MM[:SS[.ffffff]]`, [`utcoffset()`](#datetime.time.utcoffset "datetime.time.utcoffset")이 `None`을 반환하지 않으면
  - `HH:MM:SS+HH:MM[:SS[.ffffff]]`, [`microsecond`](#datetime.time.microsecond "datetime.time.microsecond")가 0이고 [`utcoffset()`](#datetime.time.utcoffset "datetime.time.utcoffset")이 `None`을 반환하지 않으면

  선택적 인자 *timespec*은 포함할 시간의 추가 구성 요소 수를 지정합니다 (기본값은 `'auto'`입니다). 다음 중 하나일 수 있습니다:

  - `'auto'`: [`microsecond`](#datetime.time.microsecond "datetime.time.microsecond")가 0이면 `'seconds'`와 같고, 그렇지 않으면 `'microseconds'`와 같습니다.
  - `'hours'`: [`hour`](#datetime.time.hour "datetime.time.hour")를 두 자리 숫자 `HH` 형식으로 포함합니다.
  - `'minutes'`: [`hour`](#datetime.time.hour "datetime.time.hour")와 [`minute`](#datetime.time.minute "datetime.time.minute")를 `HH:MM` 형식으로 포함합니다.
  - `'seconds'`: [`hour`](#datetime.time.hour "datetime.time.hour"), [`minute`](#datetime.time.minute "datetime.time.minute") 및 [`second`](#datetime.time.second "datetime.time.second")를 `HH:MM:SS` 형식으로 포함합니다.
  - `'milliseconds'`: 전체 시간을 포함하지만, 초 미만은 밀리초 단위로 자릅니다. `HH:MM:SS.sss` 형식입니다.
  - `'microseconds'`: 전체 시간을 `HH:MM:SS.ffffff` 형식으로 포함합니다.

  참고

  제외된 시간 구성 요소는 반올림되지 않고 잘립니다.

  잘못된 *timespec* 인자는 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 발생시킵니다.

  예제:

  ```python
  >>> import datetime as dt
  >>> dt.time(hour=12, minute=34, second=56, microsecond=123456).isoformat(timespec='minutes')
  '12:34'
  >>> my_time = dt.time(hour=12, minute=34, second=56, microsecond=0)
  >>> my_time.isoformat(timespec='microseconds')
  '12:34:56.000000'
  >>> my_time.isoformat(timespec='auto')
  '12:34:56'
  ```

  버전 3.6에서 변경: *timespec* 매개 변수가 추가되었습니다.

**time.__str__()**
  시간 `t`에 대해, `str(t)`는 `t.isoformat()`과 동등합니다.

**time.strftime(*format*)**
  명시적인 포맷 문자열로 제어되는, 시간을 나타내는 문자열을 반환합니다. [strftime()과 strptime() 동작](#strftime-strptime-behavior)와 [`time.isoformat()`](#datetime.time.isoformat "datetime.time.isoformat")도 참조하세요.

**time.__format__(*format*)**
  [`time.strftime()`](#datetime.time.strftime "datetime.time.strftime")과 같습니다. 이를 통해 [포맷 문자열 리터럴](../reference/lexical_analysis.md#f-strings)과 [`str.format()`](../builtins/stdtypes.md#str.format "str.format")을 사용할 때 [`time`](#datetime.time "datetime.time") 객체에 대한 포맷 문자열을 지정할 수 있습니다. [strftime()과 strptime() 동작](#strftime-strptime-behavior)와 [`time.isoformat()`](#datetime.time.isoformat "datetime.time.isoformat")도 참조하세요.

**time.utcoffset()**
  [`tzinfo`](#datetime.time.tzinfo "datetime.time.tzinfo")가 `None`이면, `None`을 반환하고, 그렇지 않으면 `self.tzinfo.utcoffset(None)`를 반환하고, 후자가 `None`이나 하루 미만의 크기를 가진 [`timedelta`](#datetime.timedelta "datetime.timedelta") 객체를 반환하지 않으면 예외를 발생시킵니다.

  버전 3.7에서 변경: UTC 오프셋은 분 단위로 제한되지 않습니다.

**time.dst()**
  [`tzinfo`](#datetime.time.tzinfo "datetime.time.tzinfo")가 `None`이면, `None`을 반환하고, 그렇지 않으면 `self.tzinfo.dst(None)`를 반환하고, 후자가 `None`이나 하루 미만의 크기를 가진 [`timedelta`](#datetime.timedelta "datetime.timedelta") 객체를 반환하지 않으면 예외를 발생시킵니다.

  버전 3.7에서 변경: DST 오프셋은 분 단위로 제한되지 않습니다.

**time.tzname()**
  [`tzinfo`](#datetime.time.tzinfo "datetime.time.tzinfo")가 `None`이면, `None`을 반환하고, 그렇지 않으면 `self.tzinfo.tzname(None)`를 반환하고, 후자가 `None`이나 문자열 객체를 반환하지 않으면 예외를 발생시킵니다.

### 사용 예: `time`

[`time`](#datetime.time "datetime.time") 객체로 작업하는 예제:

```python
>>> import datetime as dt
>>> class TZ1(dt.tzinfo):
...     def utcoffset(self, when):
...         return dt.timedelta(hours=1)
...     def dst(self, when):
...         return dt.timedelta(0)
...     def tzname(self, when):
...         return "+01:00"
...     def  __repr__(self):
...         return f"{self.__class__.__name__}()"
...
>>> t = dt.time(12, 10, 30, tzinfo=TZ1())
>>> t
datetime.time(12, 10, 30, tzinfo=TZ1())
>>> t.isoformat()
'12:10:30+01:00'
>>> t.dst()
datetime.timedelta(0)
>>> t.tzname()
'+01:00'
>>> t.strftime("%H:%M:%S %Z")
'12:10:30 +01:00'
>>> 'The {} is {:%H:%M}.'.format("time", t)
'The time is 12:10.'
```

## `tzinfo` 객체

**class datetime.tzinfo**
  이것은 [추상 베이스 클래스](../glossary.md#term-abstract-base-class)입니다. 즉 이 클래스를 직접 인스턴스화해서는 안 됩니다. 특정 시간대에 대한 정보를 포착하려면 [`tzinfo`](#datetime.tzinfo "datetime.tzinfo")의 서브 클래스를 정의하세요.

  [`tzinfo`](#datetime.tzinfo "datetime.tzinfo")(의 구상 서브 클래스)의 인스턴스는 [`datetime`](#datetime.datetime "datetime.datetime")과 [`time`](#datetime.time "datetime.time") 객체의 생성자에 전달할 수 있습니다. 이 객체들은 자신의 어트리뷰트를 지역 시간으로 보고, `tzinfo` 객체는 전달된 날짜나 시간 객체에 상대적으로 UTC로부터의 지역 시간 오프셋, 시간대 이름 및 DST 오프셋을 알려주는 메서드를 지원합니다.

  구상 서브 클래스를 파생하고, 사용하는 [`datetime`](#datetime.datetime "datetime.datetime") 메서드에 필요한 표준 [`tzinfo`](#datetime.tzinfo "datetime.tzinfo") 메서드의 구현을 (최소한) 제공해야 합니다. `datetime` 모듈은 UTC 자체나 북미 EST와 EDT와 같이 UTC로부터 고정 오프셋을 갖는 시간대를 나타낼 수 있는 `tzinfo`의 간단한 구상 서브 클래스인 [`timezone`](#datetime.timezone "datetime.timezone")을 제공합니다.

  피클링에 대한 특별 요구 사항: [`tzinfo`](#datetime.tzinfo "datetime.tzinfo") 서브 클래스에는 인자 없이 호출할 수 있는 [`__init__()`](../reference/datamodel.md#object.__init__ "object.__init__") 메서드가 있어야 합니다. 그렇지 않으면 피클 될 수는 있지만 다시 역 피클 되지 않을 수 있습니다. 이것은 앞으로 완화될 수 있는 기술적 요구 사항입니다.

  [`tzinfo`](#datetime.tzinfo "datetime.tzinfo")의 구상 서브 클래스는 다음 메서드를 구현해야 할 수 있습니다. 정확히 어떤 메서드가 필요한지는 어웨어 `datetime` 객체의 용도에 따라 다릅니다. 확실하지 않으면, 모두 구현하세요.

**tzinfo.utcoffset(*dt*)**
  지역 시간의 UTC로부터의 오프셋을 UTC의 동쪽에 있을 때 양의 값을 갖는 [`timedelta`](#datetime.timedelta "datetime.timedelta") 객체로 반환합니다. 지역 시간이 UTC의 서쪽이면 이 값은 음수여야 합니다.

  이것은 UTC로부터의 총 오프셋을 나타냅니다; 예를 들어, [`tzinfo`](#datetime.tzinfo "datetime.tzinfo") 객체가 시간대와 DST 조정을 모두 나타내면, [`utcoffset()`](#datetime.tzinfo.utcoffset "datetime.tzinfo.utcoffset")은 그들의 합계를 반환해야 합니다. UTC 오프셋을 알 수 없으면, `None`을 반환합니다. 그렇지 않으면 반환되는 값은 반드시 `-timedelta(hours=24)`와 `timedelta(hours=24)` 사이의 [`timedelta`](#datetime.timedelta "datetime.timedelta") 객체여야 합니다 (오프셋의 크기는 하루 미만이어야 합니다). `utcoffset()`의 대부분 구현은 아마도 이 두 가지 중 하나일 것입니다:

  ```python
  return CONSTANT                 # fixed-offset class
  return CONSTANT + self.dst(dt)  # daylight-aware class
  ```

  [`utcoffset()`](#datetime.tzinfo.utcoffset "datetime.tzinfo.utcoffset")이 `None`을 반환하지 않으면, [`dst()`](#datetime.tzinfo.dst "datetime.tzinfo.dst")도 `None`을 반환하지 않아야 합니다.

  [`utcoffset()`](#datetime.tzinfo.utcoffset "datetime.tzinfo.utcoffset")의 기본 구현은 [`NotImplementedError`](../builtins/exceptions.md#NotImplementedError "NotImplementedError")를 발생시킵니다.

  버전 3.7에서 변경: UTC 오프셋은 분 단위로 제한되지 않습니다.

**tzinfo.dst(*dt*)**
  일광 절약 시간 (DST) 조정을 [`timedelta`](#datetime.timedelta "datetime.timedelta") 객체로, 또는 DST 정보를 모르면 `None`을 반환합니다.

  DST가 적용되지 않으면 `timedelta(0)`을 반환합니다. DST가 적용되면, 오프셋을 [`timedelta`](#datetime.timedelta "datetime.timedelta") 객체로 반환합니다 (자세한 내용은 [`utcoffset()`](#datetime.tzinfo.utcoffset "datetime.tzinfo.utcoffset")을 참조하세요). 해당하는 경우 DST 오프셋은 `utcoffset()`이 반환한 UTC 오프셋에 이미 추가되었으므로, DST 정보를 별도로 얻는 데 관심이 있지 않은 한 [`dst()`](#datetime.tzinfo.dst "datetime.tzinfo.dst")를 참조할 필요가 없음에 유의하세요. 예를 들어, [`datetime.timetuple()`](#datetime.datetime.timetuple "datetime.datetime.timetuple")은 [`tm_isdst`](time.md#time.struct_time.tm_isdst "time.struct_time.tm_isdst") 플래그를 어떻게 설정해야 하는지 결정하기 위해 [`tzinfo`](#datetime.datetime.tzinfo "datetime.datetime.tzinfo") 어트리뷰트의 `dst()` 메서드를 호출하고, [`tzinfo.fromutc()`](#datetime.tzinfo.fromutc "datetime.tzinfo.fromutc")는 시간대를 넘을 때 DST 변경을 고려하기 위해 `dst()`를 호출합니다.

  표준과 일광 절약 시간을 모두 모형화하는 [`tzinfo`](#datetime.tzinfo "datetime.tzinfo") 서브 클래스의 인스턴스 *tz*는 다음과 같은 의미에서 일관되어야 합니다:

  `tz.utcoffset(dt) - tz.dst(dt)`

  는 `dt.tzinfo == tz`인 모든 [`datetime`](#datetime.datetime "datetime.datetime") *dt*에 대해 같은 결과를 반환해야 합니다. 정상적인 `tzinfo` 서브 클래스의 경우, 이 표현식은 날짜나 시간이 아니라 지리적 위치에만 의존해야 하는 시간대의 “표준 오프셋”을 산출합니다. [`datetime.astimezone()`](#datetime.datetime.astimezone "datetime.datetime.astimezone")의 구현은 이에 의존하지만, 위반을 감지할 수는 없습니다; 이를 보장하는 것은 프로그래머의 책임입니다. `tzinfo` 서브 클래스가 이를 보장할 수 없으면, 그런데도 `astimezone()`과 올바르게 작동하도록 [`tzinfo.fromutc()`](#datetime.tzinfo.fromutc "datetime.tzinfo.fromutc")의 기본 구현을 재정의할 수 있습니다.

  [`dst()`](#datetime.tzinfo.dst "datetime.tzinfo.dst")의 대부분 구현은 아마도 이 두 가지 중 하나일 것입니다:

  ```python
  import datetime as dt

  def dst(self, when):
      # a fixed-offset class:  doesn't account for DST
      return dt.timedelta(0)
  ```

  또는:

  ```python
  import datetime as dt

  def dst(self, when):
      # Code to set dston and dstoff to the time zone's DST
      # transition times based on the input when.year, and expressed
      # in standard local time.

      if dston <= when.replace(tzinfo=None) < dstoff:
          return dt.timedelta(hours=1)
      else:
          return dt.timedelta(0)
  ```

  [`dst()`](#datetime.tzinfo.dst "datetime.tzinfo.dst")의 기본 구현은 [`NotImplementedError`](../builtins/exceptions.md#NotImplementedError "NotImplementedError")를 발생시킵니다.

  버전 3.7에서 변경: DST 오프셋은 분 단위로 제한되지 않습니다.

**tzinfo.tzname(*dt*)**
  [`datetime`](#datetime.datetime "datetime.datetime") 객체 *dt*에 해당하는 시간대 이름을 문자열로 반환합니다. `datetime` 모듈은 문자열 이름에 대해 아무것도 정의하지 않으며, 특별히 어떤 의미를 가져야 한다는 요구 사항도 없습니다. 예를 들어, `"GMT"`, `"UTC"`, `"-500"`, `"-5:00"`, `"EDT"`, `"US/Eastern"`, `"America/New York"`은 모두 유효한 응답입니다. 문자열 이름을 알 수 없으면 `None`을 반환하세요. 이것이 고정 문자열이 아니라 메서드인 주된 이유는, 특히 `tzinfo` 클래스가 일광 절약 시간을 고려하는 경우, 일부 [`tzinfo`](#datetime.tzinfo "datetime.tzinfo") 서브 클래스가 전달된 *dt*의 특정 값에 따라 다른 이름을 반환하기를 원하기 때문임에 유의하세요.

  [`tzname()`](#datetime.tzinfo.tzname "datetime.tzinfo.tzname")의 기본 구현은 [`NotImplementedError`](../builtins/exceptions.md#NotImplementedError "NotImplementedError")를 발생시킵니다.

이러한 메서드는 같은 이름의 메서드에 대한 응답으로 [`datetime`](#datetime.datetime "datetime.datetime")이나 [`time`](#datetime.time "datetime.time") 객체에 의해 호출됩니다. `datetime` 객체는 자신을 인자로 전달하고, `time` 객체는 `None`을 인자로 전달합니다. 따라서 [`tzinfo`](#datetime.tzinfo "datetime.tzinfo") 서브 클래스의 메서드는 `None`이거나 `datetime` 클래스인 *dt* 인자를 받아들일 준비가 되어 있어야 합니다.

`None`이 전달되면, 최선의 응답을 결정하는 것은 클래스 설계자에게 달려있습니다. 예를 들어, 클래스가 [`tzinfo`](#datetime.tzinfo "datetime.tzinfo") 프로토콜에 time 객체가 참여하지 않는다고 말하고 싶다면 `None`을 반환하는 것이 적절합니다. 표준 오프셋을 발견하는 다른 규칙이 없으므로, `utcoffset(None)`이 표준 UTC 오프셋을 반환하는 것이 더 유용할 수 있습니다.

`datetime` 메서드에 대한 응답으로 [`datetime`](#datetime.datetime "datetime.datetime") 객체가 전달되면, `dt.tzinfo`는 *self*와 같은 객체입니다. 사용자 코드가 `tzinfo` 메서드를 직접 호출하지 않는 한, [`tzinfo`](#datetime.tzinfo "datetime.tzinfo") 메서드는 이에 의존할 수 있습니다. 의도는 `tzinfo` 메서드가 *dt*를 지역 시간으로 해석하고, 다른 시간대의 객체에 대해 걱정할 필요가 없도록 하는 것입니다.

서브 클래스가 재정의할 수 있는 [`tzinfo`](#datetime.tzinfo "datetime.tzinfo") 메서드가 하나 더 있습니다:

**tzinfo.fromutc(*dt*)**
  이것은 기본 [`datetime.astimezone()`](#datetime.datetime.astimezone "datetime.datetime.astimezone") 구현에서 호출됩니다. 거기에서 호출되면, `dt.tzinfo`는 *self*이고, *dt*의 날짜와 시간 데이터는 UTC 시간을 표현하는 것으로 간주합니다. [`fromutc()`](#datetime.tzinfo.fromutc "datetime.tzinfo.fromutc")의 목적은 날짜와 시간 데이터를 조정하여, *self*의 지역 시간으로 동등한 datetime을 반환하는 것입니다.

  대부분의 [`tzinfo`](#datetime.tzinfo "datetime.tzinfo") 서브 클래스는 문제없이 기본 [`fromutc()`](#datetime.tzinfo.fromutc "datetime.tzinfo.fromutc") 구현을 상속할 수 있어야 합니다. 고정 오프셋 시간대와 표준시와 일광 절약 시간을 모두 고려하는 시간대를 처리할 수 있을 만큼 강력하며, 후자는 DST 전환 시간이 해마다 다른 경우에도 처리할 수 있습니다. 기본 `fromutc()` 구현이 모든 경우에 올바르게 처리하지 못할 수 있는 시간대의 예는 (UTC로부터의) 표준 오프셋이 전달된 특정 날짜와 시간에 의존하는 경우이며, 이는 정치적 이유로 발생할 수 있습니다. 결과가 표준 오프셋이 변경되는 순간에 걸쳐 있는 시간 중 하나이면 [`astimezone()`](#datetime.datetime.astimezone "datetime.datetime.astimezone")과 `fromutc()`의 기본 구현은 원하는 결과를 생성하지 못할 수 있습니다.

  에러가 발생하는 경우를 위한 코드를 생략하면, 기본 [`fromutc()`](#datetime.tzinfo.fromutc "datetime.tzinfo.fromutc") 구현은 다음과 같이 동작합니다:

  ```python
  import datetime as dt

  def fromutc(self, when):
      # raise ValueError error if when.tzinfo is not self
      dtoff = when.utcoffset()
      dtdst = when.dst()
      # raise ValueError if dtoff is None or dtdst is None
      delta = dtoff - dtdst  # this is self's standard offset
      if delta:
          when += delta   # convert to standard local time
          dtdst = when.dst()
          # raise ValueError if dtdst is None
      if dtdst:
          return when + dtdst
      else:
          return when
  ```

다음 [`tzinfo_examples.py`](../../../python/_downloads/6dc1f3f4f0e6ca13cb42ddf4d6cbc8af/tzinfo_examples.py) 파일에는 [`tzinfo`](#datetime.tzinfo "datetime.tzinfo") 클래스의 몇 가지 예가 나와 있습니다:

```python
import datetime as dt

# A class capturing the platform's idea of local time.
# (May result in wrong values on historical times in
#  timezones where UTC offset and/or the DST rules had
#  changed in the past.)
import time

ZERO = dt.timedelta(0)
HOUR = dt.timedelta(hours=1)
SECOND = dt.timedelta(seconds=1)

STDOFFSET = dt.timedelta(seconds=-time.timezone)
if time.daylight:
    DSTOFFSET = dt.timedelta(seconds=-time.altzone)
else:
    DSTOFFSET = STDOFFSET

DSTDIFF = DSTOFFSET - STDOFFSET

class LocalTimezone(dt.tzinfo):

    def fromutc(self, when):
        assert when.tzinfo is self
        stamp = (when - dt.datetime(1970, 1, 1, tzinfo=self)) // SECOND
        args = time.localtime(stamp)[:6]
        dst_diff = DSTDIFF // SECOND
        # Detect fold
        fold = (args == time.localtime(stamp - dst_diff))
        return dt.datetime(*args, microsecond=when.microsecond,
                           tzinfo=self, fold=fold)

    def utcoffset(self, when):
        if self._isdst(when):
            return DSTOFFSET
        else:
            return STDOFFSET

    def dst(self, when):
        if self._isdst(when):
            return DSTDIFF
        else:
            return ZERO

    def tzname(self, when):
        return time.tzname[self._isdst(when)]

    def _isdst(self, when):
        tt = (when.year, when.month, when.day,
              when.hour, when.minute, when.second,
              when.weekday(), 0, 0)
        stamp = time.mktime(tt)
        tt = time.localtime(stamp)
        return tt.tm_isdst > 0

Local = LocalTimezone()

# A complete implementation of current DST rules for major US time zones.

def first_sunday_on_or_after(when):
    days_to_go = 6 - when.weekday()
    if days_to_go:
        when += dt.timedelta(days_to_go)
    return when

# US DST Rules
#
# This is a simplified (i.e., wrong for a few cases) set of rules for US
# DST start and end times. For a complete and up-to-date set of DST rules
# and timezone definitions, visit the Olson Database (or try pytz):
# http://www.twinsun.com/tz/tz-link.htm
# https://sourceforge.net/projects/pytz/ (might not be up-to-date)
#
# In the US, since 2007, DST starts at 2am (standard time) on the second
# Sunday in March, which is the first Sunday on or after Mar 8.
DSTSTART_2007 = dt.datetime(1, 3, 8, 2)
# and ends at 2am (DST time) on the first Sunday of Nov.
DSTEND_2007 = dt.datetime(1, 11, 1, 2)
# From 1987 to 2006, DST used to start at 2am (standard time) on the first
# Sunday in April and to end at 2am (DST time) on the last
# Sunday of October, which is the first Sunday on or after Oct 25.
DSTSTART_1987_2006 = dt.datetime(1, 4, 1, 2)
DSTEND_1987_2006 = dt.datetime(1, 10, 25, 2)
# From 1967 to 1986, DST used to start at 2am (standard time) on the last
# Sunday in April (the one on or after April 24) and to end at 2am (DST time)
# on the last Sunday of October, which is the first Sunday
# on or after Oct 25.
DSTSTART_1967_1986 = dt.datetime(1, 4, 24, 2)
DSTEND_1967_1986 = DSTEND_1987_2006

def us_dst_range(year):
    # Find start and end times for US DST. For years before 1967, return
    # start = end for no DST.
    if 2006 < year:
        dststart, dstend = DSTSTART_2007, DSTEND_2007
    elif 1986 < year < 2007:
        dststart, dstend = DSTSTART_1987_2006, DSTEND_1987_2006
    elif 1966 < year < 1987:
        dststart, dstend = DSTSTART_1967_1986, DSTEND_1967_1986
    else:
        return (dt.datetime(year, 1, 1), ) * 2

    start = first_sunday_on_or_after(dststart.replace(year=year))
    end = first_sunday_on_or_after(dstend.replace(year=year))
    return start, end

class USTimeZone(dt.tzinfo):

    def __init__(self, hours, reprname, stdname, dstname):
        self.stdoffset = dt.timedelta(hours=hours)
        self.reprname = reprname
        self.stdname = stdname
        self.dstname = dstname

    def __repr__(self):
        return self.reprname

    def tzname(self, when):
        if self.dst(when):
            return self.dstname
        else:
            return self.stdname

    def utcoffset(self, when):
        return self.stdoffset + self.dst(when)

    def dst(self, when):
        if when is None or when.tzinfo is None:
            # An exception may be sensible here, in one or both cases.
            # It depends on how you want to treat them.  The default
            # fromutc() implementation (called by the default astimezone()
            # implementation) passes a datetime with when.tzinfo is self.
            return ZERO
        assert when.tzinfo is self
        start, end = us_dst_range(when.year)
        # Can't compare naive to aware objects, so strip the timezone from
        # when first.
        when = when.replace(tzinfo=None)
        if start + HOUR <= when < end - HOUR:
            # DST is in effect.
            return HOUR
        if end - HOUR <= when < end:
            # Fold (an ambiguous hour): use when.fold to disambiguate.
            return ZERO if when.fold else HOUR
        if start <= when < start + HOUR:
            # Gap (a non-existent hour): reverse the fold rule.
            return HOUR if when.fold else ZERO
        # DST is off.
        return ZERO

    def fromutc(self, when):
        assert when.tzinfo is self
        start, end = us_dst_range(when.year)
        start = start.replace(tzinfo=self)
        end = end.replace(tzinfo=self)
        std_time = when + self.stdoffset
        dst_time = std_time + HOUR
        if end <= dst_time < end + HOUR:
            # Repeated hour
            return std_time.replace(fold=1)
        if std_time < start or dst_time >= end:
            # Standard time
            return std_time
        if start <= std_time < end - HOUR:
            # Daylight saving time
            return dst_time

Eastern  = USTimeZone(-5, "Eastern",  "EST", "EDT")
Central  = USTimeZone(-6, "Central",  "CST", "CDT")
Mountain = USTimeZone(-7, "Mountain", "MST", "MDT")
Pacific  = USTimeZone(-8, "Pacific",  "PST", "PDT")
```

DST 전환점에서 표준 시간과 일광 절약 시간을 모두 고려하는 [`tzinfo`](#datetime.tzinfo "datetime.tzinfo") 서브 클래스에는 일 년에 두 번 불가피한 미묘함이 있음에 유의하십시오. 구체적으로, 3월 두 번째 일요일의 1:59 (EST) 다음 분에 시작하고, 11월 첫 번째 일요일 1:59 (EDT) 다음 분에 끝나는 미국 Eastern(UTC -0500)을 고려하십시오:

```python
UTC   3:MM  4:MM  5:MM  6:MM  7:MM  8:MM
  EST  22:MM 23:MM  0:MM  1:MM  2:MM  3:MM
  EDT  23:MM  0:MM  1:MM  2:MM  3:MM  4:MM

start  22:MM 23:MM  0:MM  1:MM  3:MM  4:MM

  end  23:MM  0:MM  1:MM  1:MM  2:MM  3:MM
```

DST가 시작할 때 (“start” 줄), 지역 벽시계는 1:59에서 3:00로 도약합니다. 그날에는 2:MM 형식의 벽 시간은 실질적인 의미가 없으므로, `astimezone(Eastern)`은 DST가 시작하는 날에 `hour == 2`인 결과를 전달하지 않습니다. 예를 들어, 2016년 봄의 전진 전환(forward transition)에서, 다음과 같은 결과를 얻습니다:

```python
>>> import datetime as dt
>>> from tzinfo_examples import HOUR, Eastern
>>> u0 = dt.datetime(2016, 3, 13, 5, tzinfo=dt.timezone.utc)
>>> for i in range(4):
...     u = u0 + i*HOUR
...     t = u.astimezone(Eastern)
...     print(u.time(), 'UTC =', t.time(), t.tzname())
...
05:00:00 UTC = 00:00:00 EST
06:00:00 UTC = 01:00:00 EST
07:00:00 UTC = 03:00:00 EDT
08:00:00 UTC = 04:00:00 EDT
```

DST가 끝날 때 (“end” 줄), 잠재적으로 더 나쁜 문제가 있습니다: 지역 벽시계 시간으로 모호하지 않게 표기할 수 없는 시간이 있습니다: 일광 절약 시간의 마지막 시간. Eastern에서는, 일광 절약 시간이 끝나는 날의 5:MM UTC 형식의 시간입니다. 지역 벽시계는 1:59(일광 절약 시간)에서 다시 1:00(표준시)으로 뛰어 돌아갑니다. 1:MM 형식의 지역 시간은 모호합니다. [`astimezone()`](#datetime.datetime.astimezone "datetime.datetime.astimezone")은 이때 인접한 두 UTC 시간을 같은 지역 시간으로 매핑하여 지역 시계의 동작을 흉내 냅니다. Eastern 예에서, 5:MM과 6:MM 형식의 UTC 시간은 모두 Eastern으로 변환될 때 1:MM으로 매핑되지만, 이른 시간은 [`fold`](#datetime.datetime.fold "datetime.datetime.fold") 어트리뷰트가 0으로 설정되고 늦은 시간은 1로 설정됩니다. 예를 들어, 2016년 가을 전환에서는 다음과 같습니다:

```python
>>> import datetime as dt
>>> from tzinfo_examples import HOUR, Eastern
>>> u0 = dt.datetime(2016, 11, 6, 4, tzinfo=dt.timezone.utc)
>>> for i in range(4):
...     u = u0 + i*HOUR
...     t = u.astimezone(Eastern)
...     print(u.time(), 'UTC =', t.time(), t.tzname(), t.fold)
...
04:00:00 UTC = 00:00:00 EDT 0
05:00:00 UTC = 01:00:00 EDT 0
06:00:00 UTC = 01:00:00 EST 1
07:00:00 UTC = 02:00:00 EST 0
```

[`fold`](#datetime.datetime.fold "datetime.datetime.fold") 어트리뷰트의 값만 다른 [`datetime`](#datetime.datetime "datetime.datetime") 인스턴스는 비교에서 같은 것으로 간주함에 유의하세요.

벽시계 시간의 모호함을 견딜 수 없는 응용 프로그램은 [`fold`](#datetime.datetime.fold "datetime.datetime.fold") 어트리뷰트의 값을 명시적으로 확인하거나 혼성 [`tzinfo`](#datetime.tzinfo "datetime.tzinfo") 서브 클래스를 사용하지 않아야 합니다; [`timezone`](#datetime.timezone "datetime.timezone")이나 다른 고정 오프셋 `tzinfo` 서브 클래스(가령 EST(고정 오프셋 -5시간)만 나타내거나 EDT(고정 오프셋 -4시간)만 나타내는 클래스)를 사용할 때는 모호함이 없습니다.

더 보기

> **[`zoneinfo`](zoneinfo.md#module-zoneinfo "zoneinfo: IANA time zone support")**
>   `datetime` 모듈에는 (UTC로부터의 임의의 고정 오프셋을 처리하기 위한) 기본 [`timezone`](#datetime.timezone "datetime.timezone") 클래스와 그 [`timezone.utc`](#datetime.timezone.utc "datetime.timezone.utc") 어트리뷰트(UTC `timezone` 인스턴스)가 있습니다.
>
>   `zoneinfo`는 *IANA 시간대 데이터베이스*(Olson 데이터베이스라고도 합니다)를 파이썬으로 가져오며, 사용이 권장됩니다.

**[IANA time zone database](https://www.iana.org/time-zones)**
  시간대 데이터베이스 (종종 tz, tzdata 또는 zoneinfo라고 합니다)에는 전 세계 여러 지역에서 지역 시간의 히스토리를 표현하는 코드와 데이터가 포함되어 있습니다. 정치 단체가 변경 한 시간대 경계, UTC 오프셋 및 일광 절약 시간 규칙을 반영하기 위해 주기적으로 갱신됩니다.

## `timezone` 객체

[`timezone`](#datetime.timezone "datetime.timezone") 클래스는 [`tzinfo`](#datetime.tzinfo "datetime.tzinfo")의 서브 클래스이며, 각 인스턴스는 UTC로부터의 고정 오프셋으로 정의된 시간대를 나타냅니다.

이 클래스의 객체는 연중 다른 날에 다른 오프셋이 사용되거나 상용시에 역사적인 변경이 있었던 위치의 시간대 정보를 나타내는 데 사용할 수 없습니다.

**class datetime.timezone(*offset*[, *name*])**
  *offset* 인자는 지역 시간과 UTC 간의 차이를 나타내는 [`timedelta`](#datetime.timedelta "datetime.timedelta") 객체로 지정해야 합니다. 엄격히(경계를 포함하지 않는) `-timedelta(hours=24)`와 `timedelta(hours=24)` 사이여야 합니다. 그렇지 않으면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다.

  *name* 인자는 선택적입니다. 지정되면 [`datetime.tzname()`](#datetime.datetime.tzname "datetime.datetime.tzname") 메서드가 반환하는 값으로 사용될 문자열이어야 합니다.

  버전 3.2에 추가.

  버전 3.7에서 변경: UTC 오프셋은 분 단위로 제한되지 않습니다.

**timezone.utcoffset(*dt*)**
  [`timezone`](#datetime.timezone "datetime.timezone") 인스턴스가 구축될 때 지정된 고정값을 반환합니다.

  *dt* 인자는 무시됩니다. 반환 값은 지역 시간과 UTC 간의 차이와 같은 [`timedelta`](#datetime.timedelta "datetime.timedelta") 인스턴스입니다.

  버전 3.7에서 변경: UTC 오프셋은 분 단위로 제한되지 않습니다.

**timezone.tzname(*dt*)**
  [`timezone`](#datetime.timezone "datetime.timezone") 인스턴스가 구축될 때 지정된 고정값을 반환합니다.

  *name*을 생성자에 제공하지 않았으면, `tzname(dt)`에 의해 반환되는 이름은 다음과 같이 `offset` 값으로부터 생성됩니다. *offset*이 `timedelta(0)`이면, 이름은 “UTC”이고, 그렇지 않으면 문자열 `UTC±HH:MM`입니다. 여기서 ±는 `offset`의 부호이고, HH와 MM은 각각 `offset.hours`와 `offset.minutes`의 두 자리 숫자입니다.

  버전 3.6에서 변경: `offset=timedelta(0)`에서 생성된 이름은 이제 `'UTC+00:00'`이 아니라 일반 `'UTC'`입니다.

**timezone.dst(*dt*)**
  항상 `None`을 반환합니다.

**timezone.fromutc(*dt*)**
  `dt + offset`을 반환합니다. *dt* 인자는 `tzinfo`가 `self`로 설정된 어웨어 [`datetime`](#datetime.datetime "datetime.datetime") 인스턴스여야 합니다.

클래스 어트리뷰트:

**timezone.utc**
  UTC 시간대, `timezone(timedelta(0))`.

## `strftime()`과 `strptime()` 동작

[`date`](#datetime.date "datetime.date"), [`datetime`](#datetime.datetime "datetime.datetime") 및 [`time`](#datetime.time "datetime.time") 객체는 모두 `strftime(format)` 메서드를 지원하여, 명시적 포맷 문자열로 제어된 시간을 나타내는 문자열을 만듭니다.

반대로, [`date.strptime()`](#datetime.date.strptime "datetime.date.strptime"), [`datetime.strptime()`](#datetime.datetime.strptime "datetime.datetime.strptime"), [`time.strptime()`](time.md#time.strptime "time.strptime") 클래스 메서드는 시간을 나타내는 문자열과 해당하는 포맷 문자열로 객체를 만듭니다.

아래 표는 [`strftime()`](#datetime.datetime.strftime "datetime.datetime.strftime")과 [`strptime()`](#datetime.datetime.strptime "datetime.datetime.strptime")의 고수준 비교를 제공합니다:

|  | `strftime` | `strptime` |
| --- | --- | --- |
| 용도 | 주어진 포맷에 따라 객체를 문자열로 변환합니다 | 해당하는 포맷이 주어지면 문자열을 객체로 구문 분석합니다 |
| 메서드의 형 | 인스턴스 메서드 | 클래스 메서드 |
| 서명 | `strftime(format)` | `strptime(date_string, format)` |

### `strftime()`과 `strptime()` 포맷 코드

이러한 메서드는 날짜를 구문 분석하고 포맷하는 데 사용할 수 있는 포맷 코드를 받아들입니다:

```python
>>> import datetime as dt
>>> dt.datetime.strptime('31/01/22 23:59:59.999999',
...                      '%d/%m/%y %H:%M:%S.%f')
datetime.datetime(2022, 1, 31, 23, 59, 59, 999999)
>>> _.strftime('%a %d %b %Y, %I:%M%p')
'Mon 31 Jan 2022, 11:59PM'
```

다음은 2011 C 표준이 요구하는 모든 포맷 코드의 목록이며, 지원되는 모든 플랫폼에서 작동합니다.

| 지시자 | 의미 | 예 | 노트 |
| --- | --- | --- | --- |
| `%a` | 요일을 로케일의 축약된 이름으로. | Sun, Mon, …, Sat (en_US);  So, Mo, …, Sa (de_DE) | (1) |
| `%A` | 요일을 로케일의 전체 이름으로. | Sunday, Monday, …, Saturday (en_US);  Sonntag, Montag, …, Samstag (de_DE) | (1) |
| `%b` | 월을 로케일의 축약된 이름으로. | Jan, Feb, …, Dec (en_US);  Jan, Feb, …, Dez (de_DE) | (1) |
| `%B` | 월을 로케일의 전체 이름으로. | January, February, …, December (en_US);  Januar, Februar, …, Dezember (de_DE) | (1) |
| `%c` | 로케일의 적절한 날짜와 시간 표현. | Tue Aug 16 21:30:00 1988 (en_US);  Di 16 Aug 21:30:00 1988 (de_DE) | (1) |
| `%C` | 연도를 100으로 나누고 정수로 자른 0으로 채워진 십진수. | 01, 02, …, 99 | (0) |
| `%d` | 월중 일(day of the month)을 0으로 채워진 10진수로. | 01, 02, …, 31 | (9), (10) |
| `%D` | `%m/%d/%y`와 동등합니다. | 11/28/25 | (9) |
| `%e` | 스페이스로 채워진 십진수로 표시한 월중 일(day of the month). | ␣1, ␣2, …, 31 | (10) |
| `%F` | `%Y-%m-%d`, 즉 ISO 8601 형식과 동등합니다. | 2025-10-11, 1001-12-30 |  |
| `%g` | ISO 주(`%V`)의 더 큰 부분을 포함하는 연도를 나타내는 ISO 8601 연도의 마지막 2자리. | 00, 01, …, 99 | (0) |
| `%G` | ISO 주(`%V`)의 더 큰 부분을 포함하는 연도를 나타내는 세기가 있는 ISO 8601 연도. | 0001, 0002, …, 2013, 2014, …, 9998, 9999 | (8) |
| `%h` | `%b`와 동등합니다. | `%b`를 참조하세요. | (0) |
| `%H` | 시(24시간제)를 0으로 채워진 십진수로. | 00, 01, …, 23 | (9) |
| `%I` | 시(12시간제)를 0으로 채워진 십진수로. | 01, 02, …, 12 | (9) |
| `%j` | 연중 일(day of the year)을 0으로 채워진 십진수로. | 001, 002, …, 366 | (9) |
| `%m` | 월을 0으로 채워진 10진수로. | 01, 02, …, 12 | (9) |
| `%M` | 분을 0으로 채워진 십진수로. | 00, 01, …, 59 | (9) |
| `%n` | 줄 넘김 문자(`'\n'`). `strptime()`의 경우, 0개 이상의 공백. | `\n` |  |
| `%p` | 로케일의 오전이나 오후에 해당하는 것. | AM, PM (en_US);  am, pm (de_DE) | (1), (3) |
| `%r` | 로케일의 12시간제 시계 시간. | 12:00:00 AM | (1), (0) |
| `%R` | `%H:%M`과 동등합니다. | 10:01 |  |
| `%S` | 초를 0으로 채워진 10진수로. | 00, 01, …, 59 | (4), (9) |
| `%t` | 탭 문자(`'\t'`). `strptime()`의 경우, 0개 이상의 공백. | `\t` |  |
| `%T` | ISO 8601 시간 형식, `%H:%M:%S`와 동등합니다. | 10:01:59 |  |
| `%u` | ISO 8601 요일을 10진수로, 1은 월요일입니다. | 1, 2, …, 7 |  |
| `%U` | 0으로 채워진 십진수로 표시한 연중 주 번호 (일요일이 주의 첫 번째 날). 첫 번째 일요일 앞에 오는 새해의 모든 날은 0주에 있는 것으로 간주합니다. | 00, 01, …, 53 | (7), (9) |
| `%V` | ISO 8601 주를 월요일을 주의 시작으로 하는 십진수로. 주 01은 1월 4일을 포함하는 주입니다. | 01, 02, …, 53 | (8), (9) |
| `%w` | 요일을 10진수로, 0은 일요일이고 6은 토요일입니다. | 0, 1, …, 6 |  |
| `%W` | 0으로 채워진 십진수로 표시한 연중 주 번호 (월요일이 주의 첫 번째 날). 첫 번째 월요일 앞에 오는 새해의 모든 날은 0주에 있는 것으로 간주합니다. | 00, 01, …, 53 | (7), (9) |
| `%x` | 로케일의 적절한 날짜 표현. | 08/16/88 (None);  08/16/1988 (en_US);  16.08.1988 (de_DE) | (1) |
| `%X` | 로케일의 적절한 시간 표현. | 21:30:00 (en_US);  21:30:00 (de_DE) | (1) |
| `%y` | 세기가 없는 해(year)를 0으로 채워진 10진수로. | 00, 01, …, 99 | (9) |
| `%Y` | 세기가 있는 해(year)를 10진수로. | 0001, 0002, …, 2013, 2014, …, 9998, 9999 | (2) |
| `%z` | `±HHMM[SS[.ffffff]]` 형태의 UTC 오프셋 (객체가 나이브하면 빈 문자열). | (비어 있음), +0000, -0400, +1030, +063415, -030712.345216 | (6) |
| `%Z` | 시간대 이름 (객체가 나이브하면 빈 문자열). | (비어 있음), UTC, GMT | (6) |
| `%%` | 리터럴 `'%'` 문자. | % |  |

ISO 8601 연도와 ISO 8601 주 지시자는 위의 연도와 주 번호 지시자와 바꿔 쓸 수 없습니다. 불완전하거나 모호한 ISO 8601 지시자로 [`strptime()`](#datetime.datetime.strptime "datetime.datetime.strptime")을 호출하면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다.

C11 표준에서 요구하지 않는 몇 가지 추가 지시자가 편의를 위해 포함되어 있습니다.

| 지시자 | 의미 | 예 | 노트 |
| --- | --- | --- | --- |
| `%f` | 6자리가 되도록 0으로 채워진 십진수로 표시한 마이크로초. | 000000, 000001, …, 999999 | (5) |
| `%:z` | `±HH:MM[:SS[.ffffff]]` 형식의 UTC 오프셋 (객체가 나이브이면 빈 문자열). | (비어 있음), +00:00, -04:00, +10:30, +06:34:15, -03:07:12.345216 | (6) |

파이썬은 플랫폼 C 라이브러리의 `strftime()` 함수를 호출하고, 플랫폼 간의 차이가 흔하므로, 지원되는 포맷 코드의 전체 집합은 플랫폼에 따라 다릅니다. 플랫폼에서 지원되는 포맷 코드의 전체 집합을 보려면, *[strftime(3)](https://manpages.debian.org/strftime(3))* 설명서를 참조하세요. 지원되지 않는 포맷 지정자를 처리하는 데도 플랫폼 간에 차이가 있습니다.

버전 3.6에 추가: `%G`, `%u` 및 `%V`가 추가되었습니다.

버전 3.12에 추가: [`strftime()`](#datetime.datetime.strftime "datetime.datetime.strftime")에 `%:z`가 추가되었습니다.

버전 3.15에 추가: [`strptime()`](#datetime.datetime.strptime "datetime.datetime.strptime")에 `%D`, `%F`, `%n`, `%t`, `%:z`가 추가되었습니다.

### 기술적 세부 사항

대체로, 모든 객체가 [`timetuple()`](#datetime.date.timetuple "datetime.date.timetuple") 메서드를 지원하는 것은 아니지만, `d.strftime(fmt)`는 [`time`](time.md#module-time "time: Time access and conversions.") 모듈의 `time.strftime(fmt, d.timetuple())`처럼 작동합니다.

[`datetime.strptime()`](#datetime.datetime.strptime "datetime.datetime.strptime")과 [`date.strptime()`](#datetime.date.strptime "datetime.date.strptime") 클래스 메서드의 경우, 기본값은 `1900-01-01T00:00:00.000`입니다: 포맷 문자열에 지정되지 않은 구성 요소는 기본값에서 가져옵니다.

참고

구분자가 없는 포맷 문자열은 구문 분석할 때 모호할 수 있습니다. 예를 들어, `%Y%m%d`의 경우, 문자열 `2026111`은 `2026-11-01`이나 `2026-01-11`로 구문 분석될 수 있습니다. 입력이 의도한 대로 구문 분석되도록 구분자를 사용하세요.

참고

연도가 없는 부분 날짜를 구문 분석하는 데 사용될 때, 기본 연도 1900이 윤년이 *아니기* 때문에 [`datetime.strptime()`](#datetime.datetime.strptime "datetime.datetime.strptime")과 [`date.strptime()`](#datetime.date.strptime "datetime.date.strptime")은 2월 29일을 만나면 예외를 발생시킵니다. 구문 분석하기 전에 항상 부분 날짜 문자열에 기본 윤년을 추가하세요.

참고

[`strptime()`](#datetime.datetime.strptime "datetime.datetime.strptime") 포맷 문자열에 같은 필드에 대한 지시자가 두 개 이상 포함되어 있으면, 예를 들어 `%Y`와 `%y`가 모두 있으면, 여전히 모든 지시자가 입력과 일치해야 하지만, 마지막 것의 값만 사용됩니다. 예를 들어, `%Y%y`로 `200099`를 구문 분석하면 연도는 1999가 됩니다. `%Y%Y`처럼 같은 지시자를 반복하면 에러가 발생합니다.

```pycon
>>> import datetime as dt
>>> value = "2/29"
>>> dt.datetime.strptime(value, "%m/%d")
Traceback (most recent call last):
...
ValueError: day 29 must be in range 1..28 for month 2 in year 1900
>>> dt.datetime.strptime(f"1904 {value}", "%Y %m/%d")
datetime.datetime(1904, 2, 29, 0, 0)
```

`datetime.strptime(date_string, format)`은 다음과 동등합니다:

```python
datetime(*(time.strptime(date_string, format)[0:6]))
```

단, `datetime.strptime`에서는 지원되지만 `time.strptime`에서는 버려지는 초 미만의 구성 요소나 시간대 오프셋 정보가 포맷에 포함된 경우는 예외입니다.

[`time`](#datetime.time "datetime.time") 객체의 경우, `time` 객체에는 그러한 값이 없으므로 연, 월, 일의 포맷 코드를 사용해서는 안 됩니다. 그래도 사용하면, 연도에는 1900이, 월과 일에는 1이 대신 사용됩니다.

[`date`](#datetime.date "datetime.date") 객체의 경우, `date` 객체에는 그러한 값이 없으므로 시, 분, 초, 마이크로초의 포맷 코드를 사용해서는 안 됩니다. 그래도 사용하면, 0이 대신 사용됩니다.

같은 이유로, 현재 로케일의 문자 집합으로는 표현할 수 없는 유니코드 코드 포인트를 포함하는 포맷 문자열의 처리도 플랫폼에 따라 다릅니다. 일부 플랫폼에서는 이러한 코드 포인트가 그대로 출력에 보존되지만, 다른 곳에서는 `strftime`이 [`UnicodeError`](../builtins/exceptions.md#UnicodeError "UnicodeError")를 발생시키거나 대신 빈 문자열을 반환할 수 있습니다.

노트:

0. 이 포맷 코드는 현재 [`strptime()`](#datetime.datetime.strptime "datetime.datetime.strptime")에서 지원되지 않습니다.
1. 포맷이 현재 로케일에 의존하므로, 출력값에 대해 가정할 때 주의해야 합니다. 필드 순서가 달라지고 (예를 들어, “월/일/연도” 대 “일/월/연도”), 출력에 ASCII가 아닌 문자가 포함될 수 있습니다.
2. [`strptime()`](#datetime.datetime.strptime "datetime.datetime.strptime") 메서드는 [1, 9999] 전체 범위의 연도를 구문 분석할 수 있지만, 1000 미만의 연도는 4자리 폭이 되도록 0으로 채워져야 합니다.

   버전 3.2에서 변경: 이전 버전에서는, [`strftime()`](#datetime.datetime.strftime "datetime.datetime.strftime") 메서드가 1900 이상의 연도로 제한되었습니다.

   버전 3.3에서 변경: 버전 3.2에서는, [`strftime()`](#datetime.datetime.strftime "datetime.datetime.strftime") 메서드가 1000 이상의 연도로 제한되었습니다.
3. [`strptime()`](#datetime.datetime.strptime "datetime.datetime.strptime") 메서드와 함께 사용될 때, `%p` 지시자는 시를 구문 분석하는 데 `%I` 지시자가 사용된 경우에만 출력 시 필드에 영향을 줍니다.
4. [`time`](time.md#module-time "time: Time access and conversions.") 모듈과 달리, `datetime` 모듈은 윤초를 지원하지 않습니다.
5. [`strptime()`](#datetime.datetime.strptime "datetime.datetime.strptime") 메서드와 함께 사용될 때, `%f` 지시자는 1자리에서 6자리 숫자를 받아들이고 오른쪽을 0으로 채웁니다. `%f`는 C 표준의 포맷 문자 집합에 대한 확장입니다 (하지만 datetime 객체에서 별도로 구현되므로 항상 사용할 수 있습니다).
6. 나이브 객체의 경우, `%z`, `%:z`, `%Z` 포맷 코드는 빈 문자열로 대체됩니다.

   어웨어 객체의 경우:

   **`%z`**
     [`utcoffset()`](#datetime.datetime.utcoffset "datetime.datetime.utcoffset")은 `±HHMM[SS[.ffffff]]` 형식의 문자열로 변환됩니다. 여기서 `HH`는 UTC 오프셋 시간 수를 나타내는 2자리 문자열이고, `MM`은 UTC 오프셋 분 수를 나타내는 2자리 문자열이며, `SS`는 UTC 오프셋 초 수를 나타내는 2자리 문자열이고, `ffffff`는 UTC 오프셋 마이크로초 수를 나타내는 6자리 문자열입니다. 오프셋이 정수 초이면 `ffffff` 부분이 생략되고, 오프셋이 정수 분이면 `ffffff`와 `SS` 부분이 모두 생략됩니다. 예를 들어, `utcoffset()`이 `timedelta(hours=-3, minutes=-30)`을 반환하면, `%z`는 문자열 `'-0330'`으로 대체됩니다.

   버전 3.7에서 변경: UTC 오프셋은 분 단위로 제한되지 않습니다.

   버전 3.7에서 변경: `%z` 지시자가 [`strptime()`](#datetime.datetime.strptime "datetime.datetime.strptime") 메서드에 제공되면, UTC 오프셋은 시, 분, 초 사이의 구분자로 콜론을 가질 수 있습니다. 예를 들어, `'+010000'`과 `'+01:00:00'`은 모두 1시간의 오프셋으로 구문 분석됩니다. 또한, `'Z'`를 제공하는 것은 `'+00:00'`과 같습니다.

   **`%:z`**
     [`strftime()`](#datetime.datetime.strftime "datetime.datetime.strftime")과 함께 사용될 때, 시, 분, 초 사이에 콜론 구분자가 추가된다는 점을 제외하고 `%z`와 똑같이 작동합니다.

     [`strptime()`](#datetime.datetime.strptime "datetime.datetime.strptime")과 함께 사용될 때, UTC 오프셋은 시, 분, 초 사이의 구분자로 콜론을 *반드시* 가져야 합니다. 예를 들어, `'+01:00:00'`은 (`'+010000'`은 *아닙니다*) 1시간의 오프셋으로 구문 분석됩니다. 또한, `'Z'`를 제공하는 것은 `'+00:00'`과 같습니다.

   **`%Z`**
     [`strftime()`](#datetime.datetime.strftime "datetime.datetime.strftime")에서, [`tzname()`](#datetime.datetime.tzname "datetime.datetime.tzname")이 `None`을 반환하면 `%Z`는 빈 문자열로 대체됩니다; 그렇지 않으면 `%Z`는 반환된 값으로 대체되며, 이는 문자열이어야 합니다.

     [`strptime()`](#datetime.datetime.strptime "datetime.datetime.strptime")은 `%Z`에 대해 특정 값만 받아들입니다:

     1. 컴퓨터의 로케일에 대한 `time.tzname`의 모든 값
     2. 하드 코딩된 값 `UTC`와 `GMT`

     따라서 일본에 거주하는 사람은 `JST`, `UTC` 및 `GMT`를 유효한 값으로 가질 수 있지만, 아마도 `EST`는 아닙니다. 유효하지 않은 값에 대해서는 `ValueError`가 발생합니다.

   버전 3.2에서 변경: `%z` 지시자가 [`strptime()`](#datetime.datetime.strptime "datetime.datetime.strptime") 메서드에 제공되면, 어웨어 [`datetime`](#datetime.datetime "datetime.datetime") 객체가 생성됩니다. 결과의 `tzinfo`는 [`timezone`](#datetime.timezone "datetime.timezone") 인스턴스로 설정됩니다.
7. [`strptime()`](#datetime.datetime.strptime "datetime.datetime.strptime") 메서드와 함께 사용될 때, `%U`와 `%W`는 요일과 달력 연도(`%Y`)가 지정된 경우에만 계산에 사용됩니다.
8. `%U`와 `%W`와 마찬가지로, `%V`는 [`strptime()`](#datetime.datetime.strptime "datetime.datetime.strptime") 포맷 문자열에 요일과 ISO 연도(`%G`)가 지정된 경우에만 계산에 사용됩니다. 또한 `%G`와 `%Y`는 바꿔 쓸 수 없음에 유의하세요.
9. [`strptime()`](#datetime.datetime.strptime "datetime.datetime.strptime") 메서드와 함께 사용될 때, 포맷 `%d`, `%m`, `%H`, `%I`, `%M`, `%S`, `%j`, `%U`, `%W`, `%V`에서 선행 0은 선택 사항입니다. 포맷 `%y`에는 선행 0이 필요합니다.
10. [`strptime()`](#datetime.datetime.strptime "datetime.datetime.strptime")을 사용하여 월과 일을 구문 분석할 때, 항상 포맷에 연도를 포함하세요. 구문 분석해야 하는 값에 연도가 없으면, 명시적인 더미 윤년을 덧붙이세요. 그렇지 않으면 구문 분석기가 사용하는 기본 연도(1900)가 윤년이 아니므로 코드가 윤일을 만날 때 예외를 발생시킵니다. 사용자는 윤년마다 이 버그를 만납니다.

    ```pycon
    >>> month_day = "02/29"
    >>> dt.datetime.strptime(f"{month_day};1984", "%m/%d;%Y")  # No leap year bug.
    datetime.datetime(1984, 2, 29, 0, 0)
    ```

    버전 3.15에서 변경: 연도 없이 `%d`를 사용하면 이제 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다.

    Deprecated since version 3.15, will be removed in version 3.17: 연도 없이 `%e`를 포함하는 포맷 문자열을 사용하는 [`strptime()`](#datetime.datetime.strptime "datetime.datetime.strptime") 호출은 이제 [`DeprecationWarning`](../builtins/exceptions.md#DeprecationWarning "DeprecationWarning")을 방출합니다.

각주

[[1](#id1)]

즉, 상대성 이론의 효과를 무시한다면 말입니다.

[[2](#id2)]

이것은 Dershowitz와 Reingold의 책 *Calendrical Calculations*에 나오는 “역산 그레고리(proleptic Gregorian)” 달력의 정의와 일치합니다. 이 달력은 모든 계산의 기본 달력입니다. 역산 그레고리력 서수(ordinal)와 다른 많은 달력 시스템 사이의 변환을 위한 알고리즘에 관해서는 이 책을 참조하십시오.

[[3](#id3)]

좋은 설명은 R. H. van Gent의 [guide to the mathematics of the ISO 8601 calendar](https://web.archive.org/web/20220531051136/https://webspace.science.uu.nl/~gent0113/calendar/isocalendar.htm)를 참조하세요.
