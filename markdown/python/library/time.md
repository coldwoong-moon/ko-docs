<!-- 원문: https://docs.python.org/3.15/library/time.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `time` — 시간 액세스와 변환

---

이 모듈은 다양한 시간 관련 함수를 제공합니다. 관련 기능에 대해서는, [`datetime`](datetime.md#module-datetime "datetime: Basic date and time types.")과 [`calendar`](calendar.md#module-calendar "calendar: Functions for working with calendars, including some emulation of the Unix cal program.") 모듈도 참조하십시오.

이 모듈을 항상 사용할 수 있지만, 모든 플랫폼에서 모든 함수를 사용할 수 있는 것은 아닙니다. 이 모듈에 정의된 대부분의 함수는 같은 이름의 플랫폼 C 라이브러리 함수를 호출합니다. 이러한 함수의 의미는 플랫폼마다 달라서, 플랫폼 설명서를 참조하면 도움이 될 수 있습니다.

일부 용어와 관례에 대한 설명을 순서대로 제시합니다.

- *에포크(epoch)*는 시간이 시작되는 시점이며, `time.gmtime(0)`의 반환값입니다. 모든 플랫폼에서 1970년 1월 1일, 00:00:00(UTC) 입니다.

- 용어 *에포크 이후의 초(seconds since the epoch)*는 에포크 이후로 총 지나간 초를 나타내는데, 보통 [윤초](https://en.wikipedia.org/wiki/Leap_second)는 제외합니다. 모든 POSIX 호환 플랫폼에서 윤초는 이 총계에서 제외됩니다.

- 이 모듈의 함수는 [에포크](#epoch) 전이나 먼 미래의 날짜와 시간을 처리하지 못할 수 있습니다. 미래의 컷오프 지점은 C 라이브러리에 의해 결정됩니다; 32비트 시스템의 경우, 일반적으로 2038년입니다.

- 함수 [`strptime()`](#time.strptime "time.strptime")은 `%y` 포맷 코드가 제공될 때 2자리 연도를 구문 분석할 수 있습니다. 2자리 연도를 구문 분석할 때, POSIX와 ISO C 표준에 따라 변환됩니다: 값 69–99는 1969–1999에, 값 0–68은 2000–2068에 매핑됩니다.

- UTC는 협정 세계시([Coordinated Universal Time](https://en.wikipedia.org/wiki/Coordinated_Universal_Time))이며, 국제 시간 관리의 기준으로서 그리니치 평균시([Greenwich Mean Time](https://en.wikipedia.org/wiki/Greenwich_Mean_Time)), 즉 GMT를 대체했습니다. 약어 UTC는 실수가 아니라, UT0, UT1, UT2와 같은 시간 표준에 대한 이전의 언어 중립적 이름 체계를 따른 것입니다.

- DST는 일광 절약 시간(Daylight Saving Time)인데, 일 년 중 일부 기간 시간대를 (일반적으로) 한 시간 조정합니다. DST 규칙은 매직(현지 법에 따라 결정됩니다)이며 해가 바뀜에 따라 변경될 수 있습니다. C 라이브러리에는 현지 규칙이 포함된 테이블이 있으며 (종종 유연성을 위해 시스템 파일에서 읽습니다) 이 점에서 진정한 지혜(True Wisdom)의 유일한 원천입니다.
- 다양한 실시간 함수의 정밀도는 값이나 인자가 표현되는 단위가 제안하는 것보다 못할 수 있습니다. 예를 들어 대부분의 유닉스 시스템에서 시계는 초당 50회나 100회만 “틱(ticks)”합니다.
- 반면에, [`time()`](#time.time "time.time")과 [`sleep()`](#time.sleep "time.sleep")의 정밀도는 그들의 유닉스의 해당하는 것보다 낫습니다: 시간은 부동 소수점 숫자로 표현되고, `time()`은 사용 가능한 가장 정확한 시간을 반환하며 (사용할 수 있으면 유닉스 `gettimeofday()`를 사용합니다), `sleep()`은 0이 아닌 소수부를 갖는 시간을 받아들입니다 (사용할 수 있으면, 이것을 구현하는 데 유닉스 `select()`를 사용합니다).
- [`gmtime()`](#time.gmtime "time.gmtime"), [`localtime()`](#time.localtime "time.localtime") 및 [`strptime()`](#time.strptime "time.strptime")에 의해 반환되고 [`asctime()`](#time.asctime "time.asctime"), [`mktime()`](#time.mktime "time.mktime") 및 [`strftime()`](#time.strftime "time.strftime")이 받아들이는 시간 값은 9개의 정수의 시퀀스입니다. `gmtime()`, `localtime()` 및 `strptime()`의 반환 값은 개별 필드에 대한 어트리뷰트 이름도 제공합니다.

  이러한 객체에 대한 설명은 [`struct_time`](#time.struct_time "time.struct_time")을 참조하십시오.

  버전 3.3에서 변경: 플랫폼이 해당 `struct tm` 멤버를 지원할 때 [`tm_gmtoff`](#time.struct_time.tm_gmtoff "time.struct_time.tm_gmtoff")와 [`tm_zone`](#time.struct_time.tm_zone "time.struct_time.tm_zone") 어트리뷰트를 제공하도록 [`struct_time`](#time.struct_time "time.struct_time") 형이 확장되었습니다.

  버전 3.6에서 변경: [`struct_time`](#time.struct_time "time.struct_time") 어트리뷰트 [`tm_gmtoff`](#time.struct_time.tm_gmtoff "time.struct_time.tm_gmtoff")와 [`tm_zone`](#time.struct_time.tm_zone "time.struct_time.tm_zone")은 이제 모든 플랫폼에서 사용 가능합니다.
- 시간 표현 간에 변환하려면 다음 함수를 사용하십시오:

  | 변환 전 | 변환 후 | 변환 함수 |
  | --- | --- | --- |
  | 에포크 이후 초 | UTC의 [`struct_time`](#time.struct_time "time.struct_time") | [`gmtime()`](#time.gmtime "time.gmtime") |
  | 에포크 이후 초 | 현지 시간의 [`struct_time`](#time.struct_time "time.struct_time") | [`localtime()`](#time.localtime "time.localtime") |
  | UTC의 [`struct_time`](#time.struct_time "time.struct_time") | 에포크 이후 초 | [`calendar.timegm()`](calendar.md#calendar.timegm "calendar.timegm") |
  | 현지 시간의 [`struct_time`](#time.struct_time "time.struct_time") | 에포크 이후 초 | [`mktime()`](#time.mktime "time.mktime") |

## 함수

**time.asctime([*time_tuple*])**
  [`gmtime()`](#time.gmtime "time.gmtime")이나 [`localtime()`](#time.localtime "time.localtime")이 반환한 시간을 나타내는 튜플이나 [`struct_time`](#time.struct_time "time.struct_time")을 다음 형식의 문자열로 변환합니다: `'Sun Jun 20 23:21:05 1993'`. 일(day) 필드는 두 문자 길이이며 일이 한 자리이면 스페이스로 채워집니다, 예를 들어: `'Wed Jun  9 04:26:40 1993'`.

  *time_tuple*이 제공되지 않으면, [`localtime()`](#time.localtime "time.localtime")이 반환하는 현재 시각이 사용됩니다. 로케일 정보는 [`asctime()`](#time.asctime "time.asctime")에서 사용되지 않습니다.

  참고

  같은 이름의 C 함수와 달리, [`asctime()`](#time.asctime "time.asctime")은 끝에 줄 바꿈을 추가하지 않습니다.

**time.pthread_getcpuclockid(*thread_id*, */*)**
  지정된 *thread_id*에 대한 스레드 특정 CPU-시간 시계의 *clk_id*를 반환합니다.

  *thread_id*에 적합한 값을 얻으려면 [`threading.get_ident()`](threading.md#threading.get_ident "threading.get_ident") 나 [`threading.Thread`](threading.md#threading.Thread "threading.Thread") 객체의 [`ident`](threading.md#threading.Thread.ident "threading.Thread.ident") 어트리뷰트를 사용하십시오.

  경고

  유효하지 않거나 만료된 *thread_id*를 전달하면 정의되지 않은 동작이 발생할 수 있습니다, 가령 세그먼트 폴트(segmentation fault).

  [가용성](intro.md#availability): Unix

  자세한 내용은 *[pthread_getcpuclockid(3)](https://manpages.debian.org/pthread_getcpuclockid(3))* 매뉴얼 페이지를 참조하십시오.

  버전 3.7에 추가.

**time.clock_getres(*clk_id*, */*)**
  지정된 시계 *clk_id*의 해상도(정밀도)를 반환합니다. *clk_id*에 허용되는 값 리스트는 [시계 ID 상수](#time-clock-id-constants)를 참조하십시오.

  [가용성](intro.md#availability): Unix.

  버전 3.3에 추가.

**time.clock_gettime(*clk_id*, */*) → [float](../builtins/functions.md#float "float")**
  지정된 시계 *clk_id*의 시간을 반환합니다. *clk_id*에 허용되는 값 리스트는 [시계 ID 상수](#time-clock-id-constants)를 참조하십시오.

  [`float`](../builtins/functions.md#float "float") 형으로 인한 정밀도 손실을 피하려면 [`clock_gettime_ns()`](#time.clock_gettime_ns "time.clock_gettime_ns")를 사용하세요.

  [가용성](intro.md#availability): Unix.

  버전 3.3에 추가.

**time.clock_gettime_ns(*clk_id*, */*) → [int](../builtins/functions.md#int "int")**
  [`clock_gettime()`](#time.clock_gettime "time.clock_gettime")과 비슷하지만, 시간을 나노초로 반환합니다.

  [가용성](intro.md#availability): Unix.

  버전 3.7에 추가.

**time.clock_settime(*clk_id*, *time*, */*)**
  지정된 시계 *clk_id*의 시간을 설정합니다. 현재, [`CLOCK_REALTIME`](#time.CLOCK_REALTIME "time.CLOCK_REALTIME")이 *clk_id*에 대해 유일하게 허용되는 값입니다.

  [`float`](../builtins/functions.md#float "float") 형으로 인한 정밀도 손실을 피하려면 [`clock_settime_ns()`](#time.clock_settime_ns "time.clock_settime_ns")를 사용하세요.

  [가용성](intro.md#availability): Unix, not Android, not iOS.

  버전 3.3에 추가.

  버전 3.15에서 변경: *time*으로 정수나 float뿐만 아니라 모든 실수를 받아들입니다.

**time.clock_settime_ns(*clk_id*, *time: [int](../builtins/functions.md#int "int")*, */*)**
  [`clock_settime()`](#time.clock_settime "time.clock_settime")과 비슷하지만, 나노초로 시간을 설정합니다.

  [가용성](intro.md#availability): Unix, not Android, not iOS.

  버전 3.7에 추가.

**time.ctime(*seconds=None*, */*)**
  [epoch](#epoch)이후 초 단위로 표현된 시간을 지역 시간을 나타내는 `'Sun Jun 20 23:21:05 1993'` 형식의 문자열로 변환합니다. 일(day) 필드는 두 문자 길이이며 일이 한 자리이면 스페이스로 채워집니다, 예를 들어: `'Wed Jun  9 04:26:40 1993'`.

  *seconds*가 제공되지 않거나 [`None`](../builtins/constants.md#None "None")이면, [`time()`](#time.time "time.time")이 반환하는 현재 시각이 사용됩니다. `ctime(seconds)`는 `asctime(localtime(seconds))`와 동등합니다. 로케일 정보는 [`ctime()`](#time.ctime "time.ctime")에서 사용되지 않습니다.

  버전 3.15에서 변경: 정수나 float뿐만 아니라 모든 실수를 받아들입니다.

**time.get_clock_info(*name*, */*)**
  지정된 시계에 대한 정보를 이름 공간 객체로 가져옵니다. 지원되는 시계 이름과 그 값을 읽는 해당 함수는 다음과 같습니다:

  - `'monotonic'`: [`time.monotonic()`](#time.monotonic "time.monotonic")
  - `'perf_counter'`: [`time.perf_counter()`](#time.perf_counter "time.perf_counter")
  - `'process_time'`: [`time.process_time()`](#time.process_time "time.process_time")
  - `'thread_time'`: [`time.thread_time()`](#time.thread_time "time.thread_time")
  - `'time'`: [`time.time()`](#time.time "time.time")

  결과는 다음과 같은 어트리뷰트를 갖습니다:

  - *adjustable*: 시계가 시간상 앞이나 뒤로 건너뛰도록 설정될 수 있으면 `True`, 그렇지 않으면 `False`. 점진적인 NTP 속도 조정을 가리키는 것이 아닙니다.
  - *implementation*: 시계값을 얻는 데 사용되는 하부 C 함수의 이름. 가능한 값은 [시계 ID 상수](#time-clock-id-constants)를 참조하십시오.
  - *monotonic*: 시계가 뒤로 이동할 수 없으면 `True`, 그렇지 않으면 `False`
  - *resolution*: 초 단위의 시계 해상도 ([`float`](../builtins/functions.md#float "float"))

  버전 3.3에 추가.

**time.gmtime(*seconds=None*, */*)**
  [epoch](#epoch)이후 초 단위로 표현된 시간을 dst 플래그가 항상 0인 UTC의 [`struct_time`](#time.struct_time "time.struct_time")으로 변환합니다. *seconds*가 제공되지 않거나 [`None`](../builtins/constants.md#None "None")이면, [`time()`](#time.time "time.time")이 반환하는 현재 시각이 사용됩니다. 초의 소수부는 무시됩니다. `struct_time` 객체에 대한 설명은 위를 참조하세요. 이 함수의 역함수는 [`calendar.timegm()`](calendar.md#calendar.timegm "calendar.timegm")을 참조하세요.

  버전 3.15에서 변경: 정수나 float뿐만 아니라 모든 실수를 받아들입니다.

**time.localtime(*seconds=None*, */*)**
  [`gmtime()`](#time.gmtime "time.gmtime")과 비슷하지만, 지역 시간으로 변환합니다. *seconds*가 제공되지 않거나 [`None`](../builtins/constants.md#None "None")이면, [`time()`](#time.time "time.time")이 반환하는 현재 시각이 사용됩니다. 주어진 시간에 DST가 적용되면 dst 플래그가 `1`로 설정됩니다.

  [`localtime()`](#time.localtime "time.localtime")은 타임스탬프가 플랫폼 C `localtime()`이나 `gmtime()` 함수가 지원하는 값의 범위를 벗어나면 [`OverflowError`](../builtins/exceptions.md#OverflowError "OverflowError")를, `localtime()`이나 `gmtime()`이 실패하면 [`OSError`](../builtins/exceptions.md#OSError "OSError")를 발생시킬 수 있습니다. 1970년에서 2038년 사이로 제한되는 것이 일반적입니다.

  버전 3.15에서 변경: 정수나 float뿐만 아니라 모든 실수를 받아들입니다.

**time.mktime(*time_tuple*, */*)**
  이것은 [`localtime()`](#time.localtime "time.localtime") 의 역함수입니다. 인자는 UTC가 아니라 *현지* 시간으로 시간을 표현하는 [`struct_time`](#time.struct_time "time.struct_time")이나 전체 9-튜플 (dst 플래그가 필요하기 때문에; 알 수 없으면 dst 플래그로 `-1`을 사용하십시오)입니다. [`time()`](#time.time "time.time")과의 호환성을 위해, 부동 소수점 숫자를 반환합니다. 입력값을 유효한 시간으로 표현할 수 없으면, [`OverflowError`](../builtins/exceptions.md#OverflowError "OverflowError")나 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다 (유효하지 않은 값이 파이썬이나 하부 C 라이브러리 중 어디에서 잡히는지에 따라 다릅니다). 시간을 생성 할 수 있는 가장 이른 날짜는 플랫폼에 따라 다릅니다.

**time.monotonic() → [float](../builtins/functions.md#float "float")**
  단조(monotonic) 시계, 즉 뒤로 갈 수 없는 시계의 값을 (소수부가 있는 초로) 반환합니다. 시계는 시스템 시계 갱신의 영향을 받지 않습니다. 반환된 값의 기준점은 정의되어 있지 않아서, 두 호출 결과 간의 차이만 유효합니다.

  시계:

  - 윈도우에서는, `QueryPerformanceCounter()`와 `QueryPerformanceFrequency()`를 호출합니다.
  - macOS에서는, `mach_absolute_time()`과 `mach_timebase_info()`를 호출합니다.
  - HP-UX에서는, `gethrtime()`을 호출합니다.
  - 사용할 수 있으면 `clock_gettime(CLOCK_HIGHRES)`를 호출합니다.
  - 그렇지 않으면, `clock_gettime(CLOCK_MONOTONIC)`을 호출합니다.

  [`float`](../builtins/functions.md#float "float") 형으로 인한 정밀도 손실을 피하려면 [`monotonic_ns()`](#time.monotonic_ns "time.monotonic_ns")를 사용하세요.

  버전 3.3에 추가.

  버전 3.5에서 변경: 이 함수는 이제 항상 사용할 수 있으며, 시계는 이제 모든 프로세스에서 같습니다.

  버전 3.10에서 변경: macOS에서, 시계는 이제 모든 프로세스에서 같습니다.

**time.monotonic_ns() → [int](../builtins/functions.md#int "int")**
  [`monotonic()`](#time.monotonic "time.monotonic")과 비슷하지만, 시간을 나노초로 반환합니다.

  버전 3.7에 추가.

**time.perf_counter() → [float](../builtins/functions.md#float "float")**
  성능 카운터, 즉 짧은 시간을 측정하는 데 사용할 수 있는 가장 높은 해상도의 시계 값을 (소수부가 있는 초로) 반환합니다. 잠자는 동안 경과한 시간을 포함합니다. 시계는 모든 프로세스에서 같습니다. 반환 값의 기준점은 정의되지 않으므로, 두 번 호출한 결과의 차이만 유효합니다.

  CPython에서는, [`time.monotonic()`](#time.monotonic "time.monotonic")과 같은 시계를 사용하며 단조 시계, 즉 뒤로 갈 수 없는 시계입니다.

  [`float`](../builtins/functions.md#float "float") 형으로 인한 정밀도 손실을 피하려면 [`perf_counter_ns()`](#time.perf_counter_ns "time.perf_counter_ns")를 사용하세요.

  버전 3.3에 추가.

  버전 3.10에서 변경: 윈도우에서, 시계는 이제 모든 프로세스에서 같습니다.

  버전 3.13에서 변경: [`time.monotonic()`](#time.monotonic "time.monotonic") 과 같은 시계를 사용합니다.

**time.perf_counter_ns() → [int](../builtins/functions.md#int "int")**
  [`perf_counter()`](#time.perf_counter "time.perf_counter")와 비슷하지만, 시간을 나노초로 반환합니다.

  버전 3.7에 추가.

**time.process_time() → [float](../builtins/functions.md#float "float")**
  현재 프로세스의 시스템과 사용자 CPU 시간 합계의 값을 (소수부가 있는 초로) 반환합니다. 수면 중 경과 시간은 포함되지 않습니다. 정의상 프로세스 수준입니다. 반환된 값의 기준점은 정의되어 있지 않아서, 두 호출 결과 간의 차이만 유효합니다.

  [`float`](../builtins/functions.md#float "float") 형으로 인한 정밀도 손실을 피하려면 [`process_time_ns()`](#time.process_time_ns "time.process_time_ns")를 사용하세요.

  버전 3.3에 추가.

**time.process_time_ns() → [int](../builtins/functions.md#int "int")**
  [`process_time()`](#time.process_time "time.process_time")과 비슷하지만, 시간을 나노초로 반환합니다.

  버전 3.7에 추가.

**time.sleep(*seconds*, */*)**
  주어진 초 동안 호출하는 스레드의 실행을 일시 중단합니다. 더 정밀한 잠자는 시간을 나타내기 위해 인자는 정수가 아닐 수 있습니다.

  잠자기가 시그널에 의해 중단되고 시그널 처리기에서 예외가 발생하지 않으면, 잠자기는 다시 계산된 시간제한으로 다시 시작됩니다.

  시스템의 다른 활동에 대한 스케줄링 때문에, 일시 중단 시간은 요청한 것보다 임의의 양만큼 길어질 수 있습니다.

  윈도우 구현

  윈도우에서, *seconds*가 0이면, 스레드는 남은 타임 슬라이스를 실행할 준비가 된 다른 스레드에 양보합니다. 실행할 준비가 된 다른 스레드가 없으면, 함수는 즉시 반환하고 스레드는 계속 실행됩니다. 윈도우 10 이상에서 구현은 100나노초의 해상도를 제공하는 [고해상도 타이머](https://learn.microsoft.com/windows/win32/api/synchapi/nf-synchapi-createwaitabletimerexw)를 사용합니다. *seconds*가 0이면, `Sleep(0)`이 사용됩니다.

  유닉스 구현

  - 사용할 수 있으면 `clock_nanosleep()`을 사용합니다 (해상도: 1나노초).
  - 또는 사용할 수 있으면 `nanosleep()`을 사용합니다 (해상도: 1나노초).
  - 또는 `select()`를 사용합니다 (해상도: 1마이크로초).

  참고

  “아무 일도 하지 않는(no-op)” 동작을 흉내 내려면, `time.sleep(0)` 대신 [`pass`](../reference/simple_stmts.md#pass)를 사용하세요.

  자발적으로 CPU를 양보하려면, 실시간 [스케줄링 정책](os.md#os-scheduling-policy)을 지정하고 대신 [`os.sched_yield()`](os.md#os.sched_yield "os.sched_yield")를 사용하세요.

  인자 `seconds`로 [감사 이벤트](sys.md#auditing) `time.sleep`을 발생시킵니다.

  버전 3.5에서 변경: 이제 시그널 처리기가 예외를 발생시키는 경우를 제외하고(근거는 [**PEP 475**](https://peps.python.org/pep-0475/)를 참조하세요), 잠자기가 시그널에 의해 중단되더라도 함수가 적어도 *seconds* 동안 잠잡니다.

  버전 3.11에서 변경: 유닉스에서, 이제 사용할 수 있으면 `clock_nanosleep()`과 `nanosleep()` 함수가 사용됩니다. 윈도우에서, 이제 대기 가능 타이머(waitable timer)가 사용됩니다.

  버전 3.13에서 변경: 감사 이벤트를 발생시킵니다.

  버전 3.15에서 변경: 정수나 float뿐만 아니라 모든 실수를 받아들입니다.

**time.strftime(*format*[, *time_tuple*])**
  [`gmtime()`](#time.gmtime "time.gmtime")이나 [`localtime()`](#time.localtime "time.localtime")이 반환한 시간을 나타내는 튜플이나 [`struct_time`](#time.struct_time "time.struct_time")을 *format* 인자로 지정된 문자열로 변환합니다. *time_tuple*이 제공되지 않으면, `localtime()`이 반환하는 현재 시각이 사용됩니다. *format*은 문자열이어야 합니다. *time_tuple*의 필드 중 어느 것이라도 허용 범위를 벗어나면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다.

  0은 시간 튜플의 어느 위치에 대해서도 유효한 인자입니다; 그것이 일반적으로 유효하지 않으면 값이 올바른 값으로 강제 변환됩니다.

  *format* 문자열은 다음 지시자(directives)를 포함할 수 있습니다. 선택적 필드 너비와 정밀도 명세 없이 표시되며, [`strftime()`](#time.strftime "time.strftime") 결과에서 표시된 문자로 대체됩니다:

  | 지시자 | 의미 | 노트 |
  | --- | --- | --- |
  | `%a` | 로케일의 약식 요일 이름. |  |
  | `%A` | 로케일의 전체 요일 이름. |  |
  | `%b` | 로케일의 약식 월 이름. |  |
  | `%B` | 로케일의 전체 월 이름. |  |
  | `%c` | 로케일의 적절한 날짜와 시간 표현. |  |
  | `%d` | 월중 일(day of the month)을 십진수로 [01,31]. |  |
  | `%f` | 십진수로 표현한 마이크로초 [000000,999999]. | (1) |
  | `%H` | 시(24시간제)를 십진수로 [00,23]. |  |
  | `%I` | 시(12시간제)를 십진수로 [01,12]. |  |
  | `%j` | 연중 일(day of the year)을 십진수로 [001,366]. |  |
  | `%m` | 월을 십진수로 [01,12]. |  |
  | `%M` | 분을 십진수로 [00,59]. |  |
  | `%p` | AM이나 PM에 해당하는 로케일의 값. | (2) |
  | `%S` | 초를 십진수로 [00,61]. | (3) |
  | `%U` | 연중 주 번호(일요일이 주의 시작)를 십진수로 [00,53]. 첫 번째 일요일에 선행하는 새해의 모든 날은 주 0으로 간주합니다. | (4) |
  | `%u` | 요일(월요일은 1; 일요일은 7)을 십진수로 [1, 7]. |  |
  | `%w` | 요일을 십진수로 [0(일요일),6]. |  |
  | `%W` | 연중 주 번호(월요일이 주의 시작)를 십진수로 [00,53]. 첫 번째 월요일에 선행하는 새해의 모든 말은 주 0으로 간주합니다. | (4) |
  | `%x` | 로케일의 적절한 날짜 표현. |  |
  | `%X` | 로케일의 적절한 시간 표현. |  |
  | `%y` | 세기가 없는 해(year)를 십진수로 [00,99]. |  |
  | `%Y` | 세기가 있는 해(year)를 십진수로. |  |
  | `%z` | UTC/GMT로부터의 양이나 음의 시차를 +HHMM 또는 -HHMM 형식으로 나타내는 시간대 오프셋. 여기서 H는 십진수 시 숫자를 나타내고 M은 십진수 분 숫자를 나타냅니다 [-23:59, +23:59]. [[1]](#id4) |  |
  | `%Z` | 시간대 이름 (시간대가 없으면 문자가 없습니다). 폐지되었습니다. [[1]](#id4) |  |
  | `%G` | ISO 8601 연도(`%Y`와 비슷하지만 ISO 8601 달력 연도의 규칙을 따릅니다). 연도는 달력 연도의 첫 번째 목요일을 포함하는 주에서 시작합니다. |  |
  | `%V` | ISO 8601 주 번호(십진수 [01,53]). 연도의 첫 번째 주는 그 연도의 첫 번째 목요일을 포함하는 주입니다. 주는 월요일에 시작합니다. |  |
  | `%%` | 리터럴 `'%'` 문자. |  |

  노트:

  1. `%f` 포맷 지시자는 [`strptime()`](#time.strptime "time.strptime")에만 적용되고, [`strftime()`](#time.strftime "time.strftime")에는 적용되지 않습니다. 그러나, `%f` 포맷 지시자가 [마이크로초에 적용되는](datetime.md#format-codes) [`datetime.datetime.strptime()`](datetime.md#datetime.datetime.strptime "datetime.datetime.strptime")과 [`datetime.datetime.strftime()`](datetime.md#datetime.datetime.strftime "datetime.datetime.strftime")도 참조하세요.
  2. [`strptime()`](#time.strptime "time.strptime") 함수와 함께 사용할 때, `%I` 지시자를 사용하여 시(hour)를 구문 분석하면 `%p` 지시자는 출력 시(hour) 필드에만 영향을 줍니다.

  3. 범위는 실제로 `0`에서 `61`입니다; 값 `60`은 [윤초](https://en.wikipedia.org/wiki/Leap_second)를 나타내는 타임 스탬프에서 유효하고 값 `61`은 역사적 이유로 지원됩니다.
  4. [`strptime()`](#time.strptime "time.strptime") 함수와 함께 사용할 때, `%U`와 `%W`는 주중 일(day of the week)과 해(year)가 지정된 경우에만 계산에 사용됩니다.

  다음은 [**RFC 5322**](https://datatracker.ietf.org/doc/html/rfc5322.html) 인터넷 전자 메일 표준에 지정된 것과 호환되는 날짜 형식의 예입니다. [[1]](#id4)

  ```python
  >>> from time import gmtime, strftime
  >>> strftime("%a, %d %b %Y %H:%M:%S +0000", gmtime())
  'Thu, 28 Jun 2001 14:17:15 +0000'
  ```

  특정 플랫폼에서는 추가 지시자가 지원될 수 있지만, 여기에 나열된 지시자에만 ANSI C에서 표준화된 의미가 있습니다. 플랫폼에서 지원되는 전체 포맷 코드 집합을 보려면, *[strftime(3)](https://manpages.debian.org/strftime(3))* 설명서를 참조하십시오.

  일부 플랫폼에서, 선택적 필드 너비와 정밀도 명세는 지시자의 초기 `'%'` 뒤에 그 순서대로 나올 수 있습니다; 이것 또한 이식성이 없습니다. 필드 너비는 일반적으로 2이며, `%j`는 3입니다.

**time.strptime(*string*[, *format*])**
  포맷(format)에 따라 시간을 나타내는 문자열을 구문 분석합니다. 반환 값은 [`gmtime()`](#time.gmtime "time.gmtime")이나 [`localtime()`](#time.localtime "time.localtime") 에 의해 반환되는 것과 같은 [`struct_time`](#time.struct_time "time.struct_time")입니다.

  *format* 매개 변수는 [`strftime()`](#time.strftime "time.strftime")에서 사용된 것과 같은 지시자를 사용합니다; 기본값은 [`ctime()`](#time.ctime "time.ctime")이 반환한 포맷과 일치하는 `"%a %b %d %H:%M:%S %Y"`입니다. *format*에 따라 *string*을 구문 분석할 수 없거나, 구문 분석 후 여분의 데이터가 있으면, [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다. 더 정확한 값을 유추할 수 없을 때 누락된 데이터를 채우는 데 사용되는 기본값은 `(1900, 1, 1, 0, 0, 0, 0, 1, -1)`입니다. *string*과 *format*은 모두 문자열이어야 합니다.

  예를 들면:

  ```python
  >>> import time
  >>> time.strptime("30 Nov 00", "%d %b %y")
  time.struct_time(tm_year=2000, tm_mon=11, tm_mday=30, tm_hour=0, tm_min=0,
                   tm_sec=0, tm_wday=3, tm_yday=335, tm_isdst=-1)
  ```

  `%Z` 지시자에 대한 지원은 `tzname`에 포함된 값과 `daylight`가 참인지를 기반으로 합니다. 이로 인해, 항상 알려진 (그리고 일광 절약 시간제가 아닌 시간대로 간주하는) UTC와 GMT를 인식하는 것을 제외하고는 플랫폼에 따라 다릅니다.

  설명서에 지정된 지시자만 지원됩니다. `strftime()`은 플랫폼별로 구현되기 때문에 때로는 나열된 것보다 많은 지시자를 제공할 수 있습니다. 그러나 `strptime()`은 플랫폼과 독립적이라서 지원된다고 설명하지 않은 사용 가능한 모든 지시자를 반드시 지원하지는 않습니다.

**class time.struct_time**
  [`gmtime()`](#time.gmtime "time.gmtime"), [`localtime()`](#time.localtime "time.localtime") 및 [`strptime()`](#time.strptime "time.strptime")이 반환하는 시간 값 시퀀스의 형. [네임드 튜플](../glossary.md#term-named-tuple) 인터페이스를 갖는 객체입니다: 인덱스와 어트리뷰트 이름으로 값에 액세스 할 수 있습니다. 다음과 같은 값이 있습니다:

  |  |  |  |
  | --- | --- | --- |
  | 인덱스 | 어트리뷰트 | 값 |
  | 0 | **tm_year** | (예를 들어, 1993) |
  | 1 | **tm_mon** | 범위 [1, 12] |
  | 2 | **tm_mday** | 범위 [1, 31] |
  | 3 | **tm_hour** | 범위 [0, 23] |
  | 4 | **tm_min** | 범위 [0, 59] |
  | 5 | **tm_sec** | 범위 [0, 61]. [`strftime()`](#time.strftime "time.strftime")의 [노트 (3)](#leap-second)을 참조하세요 |
  | 6 | **tm_wday** | 범위 [0, 6]; 월요일은 0 |
  | 7 | **tm_yday** | 범위 [1, 366] |
  | 8 | **tm_isdst** | 0, 1 또는 -1; 아래를 참조하십시오 |
  | 해당 없음 | **tm_zone** | 시간대 이름의 약어 |
  | 해당 없음 | **tm_gmtoff** | UTC에서 동쪽으로 초 단위 오프셋 |

  C 구조체와 달리, 월 값의 범위는 [0, 11]이 아니라 [1, 12] 임에 유의하십시오.

  [`mktime()`](#time.mktime "time.mktime") 호출에서, 일광 절약 시간제가 발효 중이면 [`tm_isdst`](#time.struct_time.tm_isdst "time.struct_time.tm_isdst")가 1로 설정되고, 그렇지 않으면 0으로 설정될 수 있습니다. 값이 -1이면 알 수 없다는 뜻이고, 일반적으로 올바른 상태가 채워집니다.

  길이가 잘못된 튜플이 [`struct_time`](#time.struct_time "time.struct_time")을 기대하는 함수에 전달되거나, 잘못된 형의 요소가 있으면, [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")가 발생합니다.

**time.time() → [float](../builtins/functions.md#float "float")**
  [에포크](#epoch) 이후 초를 나타내는 시간을 부동 소수점 숫자로 반환합니다. [윤초](https://en.wikipedia.org/wiki/Leap_second)의 처리는 플랫폼에 따라 다릅니다. 윈도우와 대부분의 유닉스 시스템에서, 윤초는 [에포크](#epoch) 이후의 초를 나타내는 시간에 계산되지 않습니다. 이것을 흔히 [유닉스 시간](https://en.wikipedia.org/wiki/Unix_time)이라고 합니다.

  시간이 항상 부동 소수점 숫자로 반환되더라도, 모든 시스템이 1초보다 정밀한 정밀도를 제공하는 것은 아님에 유의하십시오. 이 함수는 일반적으로 감소하지 않는 값을 반환하지만, 두 호출 사이에 시스템 시계가 뒤로 설정되면 이전 호출보다 작은 값을 반환할 수 있습니다.

  [`time()`](#time.time "time.time")에 의해 반환된 숫자는 더 일반적인 시간 형식(즉 년, 월, 일, 시 등…)으로 변환될 수 있는데, [`gmtime()`](#time.gmtime "time.gmtime") 함수에 전달하여 UTC로, [`localtime()`](#time.localtime "time.localtime") 함수에 전달하여 현지 시간으로 변환할 수 있습니다. 두 경우 모두 달력 날짜의 구성 요소를 어트리뷰트로 액세스 할 수 있는 [`struct_time`](#time.struct_time "time.struct_time") 객체가 반환됩니다.

  시계:

  - 윈도우에서는, `GetSystemTimePreciseAsFileTime()`을 호출합니다.
  - 사용할 수 있으면 `clock_gettime(CLOCK_REALTIME)`을 호출합니다.
  - 그렇지 않으면, `gettimeofday()`를 호출합니다.

  [`float`](../builtins/functions.md#float "float") 형으로 인한 정밀도 손실을 피하려면 [`time_ns()`](#time.time_ns "time.time_ns")를 사용하세요.

버전 3.13에서 변경: 윈도우에서, `GetSystemTimeAsFileTime()` 대신 `GetSystemTimePreciseAsFileTime()`을 호출합니다.

**time.time_ns() → [int](../builtins/functions.md#int "int")**
  [`time()`](#time.time "time.time")과 비슷하지만, 시간을 [에포크](#epoch) 이후의 나노초를 나타내는 정수로 반환합니다.

  버전 3.7에 추가.

**time.thread_time() → [float](../builtins/functions.md#float "float")**
  현재 스레드의 시스템과 사용자 CPU 시간 합계의 값을 (소수부가 있는 초로) 반환합니다. 수면 중에 지난 시간은 포함되지 않습니다. 정의상 스레드 수준입니다. 반환된 값의 기준점은 정의되어 있지 않아서, 같은 스레드에서 이루어지는 두 호출 결과 간의 차이만 유효합니다.

  [`float`](../builtins/functions.md#float "float") 형으로 인한 정밀도 손실을 피하려면 [`thread_time_ns()`](#time.thread_time_ns "time.thread_time_ns")를 사용하세요.

  [가용성](intro.md#availability): Linux, Unix, Windows.

  `CLOCK_THREAD_CPUTIME_ID`를 지원하는 유닉스 시스템.

  버전 3.7에 추가.

**time.thread_time_ns() → [int](../builtins/functions.md#int "int")**
  [`thread_time()`](#time.thread_time "time.thread_time")과 비슷하지만, 시간을 나노초로 반환합니다.

  버전 3.7에 추가.

**time.tzset()**
  라이브러리 루틴이 사용하는 시간 변환 규칙을 재설정합니다. 환경 변수 `TZ`는 이것이 수행되는 방법을 지정합니다. 또한 변수 `tzname` (`TZ` 환경 변수에서), `timezone` (UTC에서 서쪽으로 DST가 아닌 초), `altzone` (UTC에서 서쪽으로 DST 초) 및 `daylight` (이 시간대가 일광 절약 시간 규칙이 없으면 0으로, 일광 절약 시간이 적용될 때 시간, 과거, 현재 또는 미래가 있으면 0이 아닌 값으로)를 설정합니다.

  [가용성](intro.md#availability): Unix.

  참고

  많은 경우에, `TZ` 환경 변수를 변경하면 [`tzset()`](#time.tzset "time.tzset")을 호출하지 않고도 [`localtime()`](#time.localtime "time.localtime") 과 같은 함수의 출력에 영향을 줄 수 있지만, 이 동작에 의존해서는 안 됩니다.

  `TZ` 환경 변수에는 공백이 없어야 합니다.

  `TZ` 환경 변수의 표준 형식은 다음과 같습니다 (명확함을 위해 공백을 추가했습니다):

  ```python
  std offset [dst [offset [,start[/time], end[/time]]]]
  ```

  구성 요소는 다음과 같습니다:

  **`std`와 `dst`**
    시간대 약어를 제공하는 세 개 이상의 영숫자. 이들은 time.tzname으로 전파됩니다

  **`offset`**
    오프셋은 다음과 같은 형식입니다: `± hh[:mm[:ss]]`. UTC에 도달하기 위해 현지 시간에 더하는 값을 나타냅니다. 앞에 ‘-‘가 있으면, 시간대는 본초 자오선(Prime Meridian)의 동쪽입니다; 그렇지 않으면, 서쪽입니다. dst 다음에 오프셋이 없으면, 일광 절약 시간은 표준 시간보다 1시간 빠르다고 가정합니다.

  **`start[/time], end[/time]`**
    언제 DST로 변경하고, 언제 돌아오는지를 나타냅니다. 시작(start) 날짜와 종료(end) 날짜의 형식은 다음 중 하나입니다:

    **`Jn`**
      율리우스 일 *n* (1 <= *n* <= 365). 윤일(leap days)은 계산되지 않아서, 모든 연도에서 2월 28일은 59일이고 3월 1일은 60일입니다.

    **`n`**
      0부터 시작하는 율리우스 일 (0 <= *n* <= 365). 윤일(leap days)이 계산되며, 2월 29일을 가리킬 수 있습니다.

    **`Mm.n.d`**
      연중 월 *m*의 주 *n*의 *d*번째 요일 (0 <= *d* <= 6, 1 <= *n* <= 5, 1 <= *m* <= 12, 여기서 주 5는 “월 *m*의 마지막 *d* 요일”을 뜻하는데, 4번째나 5번째 주에 발생할 수 있습니다). 주 1은 *d*번째 요일이 등장하는 첫 주입니다. 요일 0은 일요일입니다.

    `time`은 선행 부호(‘-‘나 ‘+’)가 허용되지 않는다는 점을 제외하고 `offset`과 형식이 같습니다. time이 제공되지 않으면, 기본값은 02:00:00입니다.

  ```python
  >>> os.environ['TZ'] = 'EST+05EDT,M4.1.0,M10.5.0'
  >>> time.tzset()
  >>> time.strftime('%X %x %Z')
  '02:07:36 05/08/03 EDT'
  >>> os.environ['TZ'] = 'AEST-10AEDT-11,M10.5.0,M3.5.0'
  >>> time.tzset()
  >>> time.strftime('%X %x %Z')
  '16:08:12 05/08/03 AEST'
  ```

  많은 유닉스 시스템(*BSD, 리눅스, Solaris 및 Darwin을 포함합니다)에서, 시스템의 zoneinfo (*[tzfile(5)](https://manpages.debian.org/tzfile(5))*) 데이터베이스를 사용하여 시간대 규칙을 지정하는 것이 더 편리합니다. 이렇게 하려면, `TZ` 환경 변수를 시스템 ‘zoneinfo’ 시간대 데이터베이스의 루트(일반적으로 `/usr/share/zoneinfo`에 있습니다)에 상대적인 필요한 시간대 데이터 파일의 경로로 설정하십시오. 예를 들어, `'US/Eastern'`, `'Australia/Melbourne'`, `'Egypt'` 또는 `'Europe/Amsterdam'`.

  ```python
  >>> os.environ['TZ'] = 'US/Eastern'
  >>> time.tzset()
  >>> time.tzname
  ('EST', 'EDT')
  >>> os.environ['TZ'] = 'Egypt'
  >>> time.tzset()
  >>> time.tzname
  ('EET', 'EEST')
  ```

## 시계 ID 상수

이 상수들은 [`clock_getres()`](#time.clock_getres "time.clock_getres")와 [`clock_gettime()`](#time.clock_gettime "time.clock_gettime")의 매개 변수로 사용됩니다.

**time.CLOCK_BOOTTIME**
  [`CLOCK_MONOTONIC`](#time.CLOCK_MONOTONIC "time.CLOCK_MONOTONIC")과 동일하지만, 시스템이 일시 중단된 시간도 포함합니다.

  이를 통해 응용 프로그램은 `settimeofday()` 등을 사용하여 시간이 변경되면 불연속성이 발생할 수 있는 [`CLOCK_REALTIME`](#time.CLOCK_REALTIME "time.CLOCK_REALTIME")의 복잡함을 다루지 않고도 일시 중단을 인식하는 단조 시계를 얻을 수 있습니다.

  [가용성](intro.md#availability): Linux >= 2.6.39.

  버전 3.7에 추가.

**time.CLOCK_HIGHRES**
  Solaris OS에는 최적의 하드웨어 소스를 사용하려고 하는 `CLOCK_HIGHRES` 타이머가 있으며, 나노초에 가까운 해상도를 제공합니다. `CLOCK_HIGHRES`는 조정 불가능한 고해상도 시계입니다.

  [가용성](intro.md#availability): Solaris.

  버전 3.3에 추가.

**time.CLOCK_MONOTONIC**
  설정할 수 없고 어떤 지정되지 않은 시작점 이후의 단조 시간을 나타내는 시계.

  [가용성](intro.md#availability): Unix.

  버전 3.3에 추가.

**time.CLOCK_MONOTONIC_RAW**
  [`CLOCK_MONOTONIC`](#time.CLOCK_MONOTONIC "time.CLOCK_MONOTONIC")과 비슷하지만, NTP 조정이 적용되지 않는 원시 하드웨어 기반 시간에 대한 액세스를 제공합니다.

  [가용성](intro.md#availability): Linux >= 2.6.28, macOS >= 10.12.

  버전 3.3에 추가.

**time.CLOCK_MONOTONIC_RAW_APPROX**
  [`CLOCK_MONOTONIC_RAW`](#time.CLOCK_MONOTONIC_RAW "time.CLOCK_MONOTONIC_RAW")와 비슷하지만, 컨텍스트 전환 시 시스템이 캐시한 값을 읽으므로 정확도가 떨어집니다.

  [가용성](intro.md#availability): macOS >= 10.12.

  버전 3.13에 추가.

**time.CLOCK_PROCESS_CPUTIME_ID**
  CPU의 고해상도 프로세스별 타이머.

  [가용성](intro.md#availability): Unix.

  버전 3.3에 추가.

**time.CLOCK_PROF**
  CPU의 고해상도 프로세스별 타이머.

  [가용성](intro.md#availability): FreeBSD, NetBSD >= 7, OpenBSD.

  버전 3.7에 추가.

**time.CLOCK_TAI**
  [International Atomic Time](https://www.nist.gov/pml/time-and-frequency-division/how-utcnist-related-coordinated-universal-time-utc-international)

  이것이 정확한 답을 주려면 시스템에 최신 윤초 표가 있어야 합니다. PTP나 NTP 소프트웨어는 윤초 표를 유지할 수 있습니다.

  [가용성](intro.md#availability): Linux.

  버전 3.9에 추가.

**time.CLOCK_THREAD_CPUTIME_ID**
  스레드별 CPU 시간 시계.

  [가용성](intro.md#availability): Unix.

  버전 3.3에 추가.

**time.CLOCK_UPTIME**
  절댓값이 시스템이 실행되고 정지되지 않은 시간인 시간, 절대와 간격 모두로, 정확한 가동 시간 측정을 제공합니다.

  [가용성](intro.md#availability): FreeBSD, OpenBSD >= 5.5.

  버전 3.7에 추가.

**time.CLOCK_UPTIME_RAW**
  주파수나 시간 조정에 영향을 받지 않고 시스템이 휴면하는 중에는 증가하지 않는 임의의 지점 이후의 시간을 추적하면서 단조 증가 하는 시계.

  [가용성](intro.md#availability): macOS >= 10.12.

  버전 3.8에 추가.

**time.CLOCK_UPTIME_RAW_APPROX**
  [`CLOCK_UPTIME_RAW`](#time.CLOCK_UPTIME_RAW "time.CLOCK_UPTIME_RAW")와 비슷하지만, 값이 컨텍스트 전환 시 시스템에 의해 캐시되므로 정확도가 떨어집니다.

  [가용성](intro.md#availability): macOS >= 10.12.

  버전 3.13에 추가.

다음 상수는 [`clock_settime()`](#time.clock_settime "time.clock_settime")에 보낼 수 있는 유일한 매개 변수입니다.

**time.CLOCK_REALTIME**
  실시간 시계. 이 시계를 설정하려면 적절한 권한이 필요합니다. 시계는 모든 프로세스에서 같습니다.

  [가용성](intro.md#availability): Unix.

  버전 3.3에 추가.

## 시간대 상수

**time.altzone**
  정의된 것이 있다면, 현지 DST 시간대의 UTC 서쪽으로 초 단위 오프셋. 현지 DST 시간대가 UTC 동쪽이면 음수입니다 (영국을 포함한 서유럽의 경우). `daylight`가 0이 아닌 경우에만 사용하십시오. 아래 참고 사항을 참조하십시오.

**time.daylight**
  DST 시간대가 정의되면 0이 아닙니다. 아래 참고 사항을 참조하십시오.

**time.timezone**
  UTC 서쪽으로 초 단위의, 현지 (DST가 아닌) 시간대의 오프셋 (대부분 서부 유럽 지역에서는 음수, 미국에서는 양수, 영국에서는 0). 아래 참고 사항을 참조하십시오.

**time.tzname**
  두 문자열의 튜플: 첫 번째는 현지 DST가 아닌 시간대의 이름이고, 두 번째는 현지 DST 시간대의 이름입니다. DST 시간대가 정의되어 있지 않으면, 두 번째 문자열을 사용하지 않아야 합니다. 아래 참고 사항을 참조하십시오.

참고

위의 시간대 상수 ([`altzone`](#time.altzone "time.altzone"), [`daylight`](#time.daylight "time.daylight"), [`timezone`](#time.timezone "time.timezone") 및 [`tzname`](#time.tzname "time.tzname"))의 경우, 값은 모듈 로드 시간이나 [`tzset()`](#time.tzset "time.tzset")이 마지막으로 호출된 시간에 적용되는 시간대 규칙에 의해 결정되며 과거의 시간에는 올바르지 않을 수 있습니다. 시간대 정보를 얻으려면 [`localtime()`](#time.localtime "time.localtime") 결과의 [`tm_gmtoff`](#time.struct_time.tm_gmtoff "time.struct_time.tm_gmtoff")와 [`tm_zone`](#time.struct_time.tm_zone "time.struct_time.tm_zone")을 사용하는 것이 좋습니다.

더 보기

**모듈 [`datetime`](datetime.md#module-datetime "datetime: Basic date and time types.")**
  날짜와 시간에 대한 더 객체 지향적인 인터페이스.

**모듈 [`locale`](locale.md#module-locale "locale: Internationalization services.")**
  국제화 서비스. 로케일 설정은 [`strftime()`](#time.strftime "time.strftime")과 [`strptime()`](#time.strptime "time.strptime")의 많은 포맷 지시자의 해석에 영향을 줍니다.

**모듈 [`calendar`](calendar.md#module-calendar "calendar: Functions for working with calendars, including some emulation of the Unix cal program.")**
  일반적인 캘린더 관련 함수. [`timegm()`](calendar.md#calendar.timegm "calendar.timegm")은 이 모듈에 있는 [`gmtime()`](#time.gmtime "time.gmtime")의 역함수입니다.

각주

[1]
([1](#id1),[2](#id2),[3](#id3))

`%Z`의 사용은 이제 폐지되었지만, 선호하는 시/분 오프셋으로 확장되는 `%z` 이스케이프가 모든 ANSI C 라이브러리에서 지원되는 것은 아닙니다. 또한, 원래의 1982년 [**RFC 822**](https://datatracker.ietf.org/doc/html/rfc822.html) 표준을 엄격하게 해석하면 두 자리 연도(`%Y`가 아니라 `%y`)가 필요하지만, 2000년이 되기 훨씬 전에 관행은 4자리 연도로 옮겨갔습니다. 그 후, [**RFC 822**](https://datatracker.ietf.org/doc/html/rfc822.html)는 구식이 되었고 4자리 연도는 [**RFC 1123**](https://datatracker.ietf.org/doc/html/rfc1123.html)에서 처음 권장된 다음 [**RFC 2822**](https://datatracker.ietf.org/doc/html/rfc2822.html)에서 의무화되었으며, [**RFC 5322**](https://datatracker.ietf.org/doc/html/rfc5322.html)는 이 요구 사항을 이어갑니다.
