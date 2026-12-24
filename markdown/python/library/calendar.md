<!-- 원문: https://docs.python.org/3.15/library/calendar.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `calendar` — 일반 달력 관련 함수

**소스 코드:** [Lib/calendar.py](https://github.com/python/cpython/tree/3.15/Lib/calendar.py)

---

이 모듈을 사용하면 유닉스 **cal** 프로그램과 같은 달력을 출력할 수 있으며, 달력과 관련된 유용한 추가 함수를 제공합니다. 기본적으로, 이 달력은 월요일을 주의 첫째 날로 하고, 일요일을 마지막 날로 합니다 (유럽 관례). 주의 첫째 날을 일요일(6)이나 다른 요일로 설정하려면 [`setfirstweekday()`](#calendar.setfirstweekday "calendar.setfirstweekday")를 사용하십시오. 날짜를 지정하는 매개 변수는 정수로 제공됩니다. 관련 기능에 대해서는, [`datetime`](datetime.md#module-datetime "datetime: Basic date and time types.")과 [`time`](time.md#module-time "time: Time access and conversions.") 모듈도 참조하십시오.

이 모듈에 정의된 함수와 클래스는 이상적인 달력을 사용합니다, 양방향으로 무한정 확장된 현재 그레고리력. 이것은 Dershowitz와 Reingold의 저서 “Calendrical Calculations”에 나오는 “역산 그레고리(proleptic Gregorian)” 달력의 정의와 일치하며, 모든 계산의 기본 달력입니다. 0과 음의 연도는 ISO 8601 표준에 규정된 대로 해석됩니다. 0년은 BC 1년, -1년은 BC 2년 등입니다.

**class calendar.Calendar(*firstweekday=0*)**
  [`Calendar`](#calendar.Calendar "calendar.Calendar") 객체를 만듭니다. *firstweekday*는 주의 첫 번째 날을 지정하는 정수입니다. [`MONDAY`](#calendar.MONDAY "calendar.MONDAY")는 `0`(기본값)이고, [`SUNDAY`](#calendar.SUNDAY "calendar.SUNDAY")는 `6`입니다.

  [`Calendar`](#calendar.Calendar "calendar.Calendar") 객체는 포매팅을 위해 달력 데이터를 준비하는 데 사용할 수 있는 몇 가지 메서드를 제공합니다. 이 클래스는 스스로 포매팅을 수행하지 않습니다. 이는 서브 클래스의 역할입니다.

  [`Calendar`](#calendar.Calendar "calendar.Calendar") 인스턴스에는 다음과 같은 메서드와 어트리뷰트가 있습니다:

  **firstweekday**
    첫 번째 요일을 나타내는 정수 (0부터 6까지).

    이 프로퍼티는 각각 [`setfirstweekday()`](#calendar.Calendar.setfirstweekday "calendar.Calendar.setfirstweekday")와 [`getfirstweekday()`](#calendar.Calendar.getfirstweekday "calendar.Calendar.getfirstweekday")를 사용하여 설정하고 읽을 수도 있습니다.

  **getfirstweekday()**
    현재 첫 번째 요일을 나타내는 [`int`](../builtins/functions.md#int "int")(0부터 6까지)를 반환합니다.

    [`firstweekday`](#calendar.Calendar.firstweekday "calendar.Calendar.firstweekday") 프로퍼티를 읽는 것과 같습니다.

  **setfirstweekday(*firstweekday*)**
    첫 번째 요일을 [`int`](../builtins/functions.md#int "int")(0부터 6까지)로 전달된 *firstweekday*로 설정합니다.

    [`firstweekday`](#calendar.Calendar.firstweekday "calendar.Calendar.firstweekday") 프로퍼티를 설정하는 것과 같습니다.

  **iterweekdays()**
    한 주 동안 사용될 요일 번호의 이터레이터를 반환합니다. 이터레이터의 첫 번째 값은 [`firstweekday`](#calendar.Calendar.firstweekday "calendar.Calendar.firstweekday") 프로퍼티의 값과 같습니다.

  **itermonthdates(*year*, *month*)**
    *year* 연도의 *month* 월 (1–12) 동안의 이터레이터를 반환합니다. 이 이터레이터는 해당 월의 모든 날([`datetime.date`](datetime.md#datetime.date "datetime.date") 객체로)과 완전한 주를 얻기 위해 필요한 해당 월의 시작일 전이나 해당 월의 종료일 이후의 모든 날을 반환합니다.

  **itermonthdays(*year*, *month*)**
    [`itermonthdates()`](#calendar.Calendar.itermonthdates "calendar.Calendar.itermonthdates")와 유사하게 *year* 연도의 *month* 월 동안의 이터레이터를 반환하지만, [`datetime.date`](datetime.md#datetime.date "datetime.date") 범위로 제한되지 않습니다. 반환된 날은 단순히 월 중 날 번호입니다. 지정된 월 바깥에 있는 날의 경우, 날 번호는 `0`입니다.

  **itermonthdays2(*year*, *month*)**
    [`itermonthdates()`](#calendar.Calendar.itermonthdates "calendar.Calendar.itermonthdates")와 비슷하게 *year* 연도의 *month* 월에 대한 이터레이터를 반환하지만, [`datetime.date`](datetime.md#datetime.date "datetime.date") 범위로 제한되지 않습니다. 반환되는 날은 월 중 날 번호와 요일 번호로 구성된 튜플입니다.

  **itermonthdays3(*year*, *month*)**
    [`itermonthdates()`](#calendar.Calendar.itermonthdates "calendar.Calendar.itermonthdates")와 유사하게 *year* 연도의 *month* 월 동안의 이터레이터를 반환하지만, [`datetime.date`](datetime.md#datetime.date "datetime.date") 범위로 제한되지 않습니다. 반환된 날은 연도, 월 및 월 중 날 번호로 구성된 튜플입니다.

    버전 3.7에 추가.

  **itermonthdays4(*year*, *month*)**
    [`itermonthdates()`](#calendar.Calendar.itermonthdates "calendar.Calendar.itermonthdates")와 유사하게 *year* 연도의 *month* 월 동안의 이터레이터를 반환하지만, [`datetime.date`](datetime.md#datetime.date "datetime.date") 범위로 제한되지 않습니다. 반환된 날은 연도, 월, 월 중 날 및 요일 번호로 구성된 튜플입니다.

    버전 3.7에 추가.

  **monthdatescalendar(*year*, *month*)**
    *year*의 *month* 월에 있는 주의 리스트를 전체 주로 반환합니다. 주는 7개의 [`datetime.date`](datetime.md#datetime.date "datetime.date") 객체 리스트입니다.

  **monthdays2calendar(*year*, *month*)**
    *year*의 *month* 월에 있는 주의 리스트를 전체 주로 반환합니다. 주는 날 번호와 요일 번호 튜플 7개의 리스트입니다.

  **monthdayscalendar(*year*, *month*)**
    *year*의 *month* 월에 있는 주의 리스트를 전체 주로 반환합니다. 주는 날 번호 7개의 리스트입니다.

  **yeardatescalendar(*year*, *width=3*)**
    포매팅 준비된 지정된 연도의 데이터를 반환합니다. 반환 값은 월 행의 리스트입니다. 각 월 행에는 최대 *width* 월(기본값은 3)이 포함됩니다. 각 월은 4–6주를 포함하고, 각 주는 1–7일을 포함합니다. 날은 [`datetime.date`](datetime.md#datetime.date "datetime.date") 객체입니다.

  **yeardays2calendar(*year*, *width=3*)**
    포매팅 준비된 지정된 연도의 데이터를 반환합니다 ([`yeardatescalendar()`](#calendar.Calendar.yeardatescalendar "calendar.Calendar.yeardatescalendar")와 유사합니다). 주 리스트의 항목은 날 번호와 요일 번호의 튜플입니다. 이달 밖의 날 번호는 0입니다.

  **yeardayscalendar(*year*, *width=3*)**
    포매팅 준비된 지정된 연도의 데이터를 반환합니다 ([`yeardatescalendar()`](#calendar.Calendar.yeardatescalendar "calendar.Calendar.yeardatescalendar")와 유사합니다). 주 리스트의 항목은 날 번호입니다. 이달 밖의 날 번호는 0입니다.

**class calendar.TextCalendar(*firstweekday=0*)**
  이 클래스는 평문 텍스트 달력을 생성하는 데 사용할 수 있습니다.

  [`TextCalendar`](#calendar.TextCalendar "calendar.TextCalendar") 인스턴스에는 다음과 같은 메서드가 있습니다:

  **prweek(*theweek*, *width*)**
    [`formatweek()`](#calendar.TextCalendar.formatweek "calendar.TextCalendar.formatweek")가 반환하는 한 주의 달력을 마지막 줄 넘김 없이 인쇄합니다.

  **formatday(*day*, *weekday*, *width*)**
    주어진 *width*로 포맷된 하루를 나타내는 문자열을 반환합니다. *day*가 `0`이면, 빈 날을 나타내는, 지정된 너비의 공백 문자열을 반환합니다. *weekday* 매개변수는 사용되지 않습니다.

  **formatweek(*theweek*, *width*)**
    한 주를 줄 넘김이 없는 문자열로 반환합니다. *width*는 가운데 정렬되는 날짜 열의 너비를 지정합니다. 생성자에 지정되거나 [`setfirstweekday()`](#calendar.setfirstweekday "calendar.setfirstweekday") 메서드로 설정된 첫 번째 요일에 따라 다릅니다.

  **formatweekday(*day*, *width*)**
    지정된 *width*로 포맷된 한 요일의 이름을 나타내는 문자열을 반환합니다. *day* 매개변수는 요일을 나타내는 정수이며, `0`은 월요일이고 `6`은 일요일입니다.

  **formatweekheader(*width*)**
    각 열을 주어진 *width*로 포맷한, 요일 이름의 헤더 행을 포함하는 문자열을 반환합니다. 이름은 로케일 설정에 따라 달라지며 지정된 너비로 채워집니다.

  **formatmonth(*theyear*, *themonth*, *w=0*, *l=0*)**
    월의 달력을 여러 줄 문자열로 반환합니다. *w*가 제공되면, 가운데 정렬되는 날짜 열의 너비를 지정합니다. *l*이 제공되면, 각 주가 사용할 줄 수를 지정합니다. 생성자에 지정되거나 [`setfirstweekday()`](#calendar.setfirstweekday "calendar.setfirstweekday") 메서드로 설정된 첫 번째 요일에 따라 다릅니다.

  **formatmonthname(*theyear*, *themonth*, *width*, *withyear=True*)**
    지정된 *width* 내에서 가운데 정렬된 월 이름을 나타내는 문자열을 반환합니다. *withyear*가 `True`이면, 출력에 연도를 포함합니다. *theyear*와 *themonth* 매개변수는 각각 포맷할 이름의 연도와 월을 지정합니다.

  **prmonth(*theyear*, *themonth*, *w=0*, *l=0*)**
    [`formatmonth()`](#calendar.TextCalendar.formatmonth "calendar.TextCalendar.formatmonth")에서 반환한 월의 달력을 인쇄합니다.

  **formatyear(*theyear*, *w=2*, *l=1*, *c=6*, *m=3*)**
    전체 연도의 *m*-열 달력을 여러 줄 문자열로 반환합니다. 선택적 매개 변수 *w*, *l* 및 *c*는 각각 날짜 열 너비, 주당 줄 수 및 월 열 사이의 스페이스 수입니다. 생성자에 지정되거나 [`setfirstweekday()`](#calendar.setfirstweekday "calendar.setfirstweekday") 메서드로 설정된 첫 번째 요일에 따라 다릅니다. 달력을 생성할 수 있는 가장 빠른 연도는 플랫폼에 따라 다릅니다.

  **pryear(*theyear*, *w=2*, *l=1*, *c=6*, *m=3*)**
    [`formatyear()`](#calendar.TextCalendar.formatyear "calendar.TextCalendar.formatyear")에서 반환 연도의 달력을 인쇄합니다.

**class calendar.HTMLCalendar(*firstweekday=0*)**
  이 클래스는 HTML 달력을 생성하는 데 사용할 수 있습니다.

  `HTMLCalendar` 인스턴스에는 다음과 같은 메서드가 있습니다:

  **formatmonth(*theyear*, *themonth*, *withyear=True*)**
    월의 달력을 HTML 테이블로 반환합니다. *withyear*가 참이면 연도가 헤더에 포함되고, 그렇지 않으면 월 이름 만 사용됩니다.

  **formatyear(*theyear*, *width=3*)**
    연도의 달력을 HTML 테이블로 반환합니다. *width*(기본값은 3)는 행 당 개월 수를 지정합니다.

  **formatyearpage(*theyear*, *width=3*, *css='calendar.css'*, *encoding=None*)**
    연도의 달력을 완전한 HTML 페이지로 반환합니다. *width*(기본값은 3)는 행당 개월 수를 지정합니다. *css*는 사용할 캐스케이딩 스타일 시트의 이름입니다. 스타일 시트를 사용하지 않으면 [`None`](../builtins/constants.md#None "None")을 전달할 수 있습니다. *encoding*은 출력에 사용될 인코딩을 지정합니다 (기본값은 `'utf-8'`입니다).

  **formatmonthname(*theyear*, *themonth*, *withyear=True*)**
    월 이름을 HTML 테이블 행으로 반환합니다. *withyear*가 참이면 연도가 행에 포함되고, 그렇지 않으면 월 이름 만 사용됩니다.

  `HTMLCalendar`에는 달력에서 사용하는 CSS 클래스를 사용자 정의하기 위해 재정의할 수 있는 다음과 같은 어트리뷰트가 있습니다:

  **cssclasses**
    각 요일에 사용되는 CSS 클래스 리스트. 기본 클래스 리스트는 다음과 같습니다:

    ```python
    cssclasses = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]
    ```

    각 날에 더 많은 스타일을 추가할 수 있습니다:

    ```python
    cssclasses = ["mon text-bold", "tue", "wed", "thu", "fri", "sat", "sun red"]
    ```

    이 리스트의 길이는 7개의 항목임에 유의하십시오.

  **cssclass_noday**
    지난달이나 다음 달에 등장하는 요일의 CSS 클래스.

    버전 3.7에 추가.

  **cssclasses_weekday_head**
    헤더 행에 있는 요일 이름에 사용되는 CSS 클래스 리스트. 기본값은 [`cssclasses`](#calendar.HTMLCalendar.cssclasses "calendar.HTMLCalendar.cssclasses")와 같습니다.

    버전 3.7에 추가.

  **cssclass_month_head**
    월 헤드 CSS 클래스 ([`formatmonthname()`](#calendar.HTMLCalendar.formatmonthname "calendar.HTMLCalendar.formatmonthname") 에서 사용됩니다). 기본값은 `"month"`입니다.

    버전 3.7에 추가.

  **cssclass_month**
    월 전체 테이블의 CSS 클래스 ([`formatmonth()`](#calendar.HTMLCalendar.formatmonth "calendar.HTMLCalendar.formatmonth")에서 사용됩니다). 기본값은 `"month"`입니다.

    버전 3.7에 추가.

  **cssclass_year**
    연도 전체 표의 CSS 클래스 ([`formatyear()`](#calendar.HTMLCalendar.formatyear "calendar.HTMLCalendar.formatyear")에서 사용됩니다). 기본값은 `"year"`입니다.

    버전 3.7에 추가.

  **cssclass_year_head**
    연도 전체의 테이블 헤드의 CSS 클래스 ([`formatyear()`](#calendar.HTMLCalendar.formatyear "calendar.HTMLCalendar.formatyear")에서 사용됩니다). 기본값은 `"year"`입니다.

    버전 3.7에 추가.

  위에서 설명한 클래스 어트리뷰트의 이름은 단수이지만 (예를 들어 `cssclass_month` `cssclass_noday`), 단일 CSS 클래스를 스페이스로 구분된 CSS 클래스 목록으로 바꿀 수 있습니다. 예를 들면 다음과 같습니다:

  ```python
  "text-bold text-red"
  ```

  다음은 `HTMLCalendar`를 사용자 정의하는 방법에 대한 예입니다:

  ```python
  class CustomHTMLCal(calendar.HTMLCalendar):
      cssclasses = [style + " text-nowrap" for style in
                    calendar.HTMLCalendar.cssclasses]
      cssclass_month_head = "text-center month-head"
      cssclass_month = "text-center month"
      cssclass_year = "text-italic lead"
  ```

**class calendar.LocaleTextCalendar(*firstweekday=0*, *locale=None*)**
  [`TextCalendar`](#calendar.TextCalendar "calendar.TextCalendar")의 이 서브 클래스는 생성자에 로케일 이름을 전달할 수 있으며 지정된 로케일에서 월과 요일 이름을 반환합니다.

**class calendar.LocaleHTMLCalendar(*firstweekday=0*, *locale=None*)**
  [`HTMLCalendar`](#calendar.HTMLCalendar "calendar.HTMLCalendar")의 이 서브 클래스는 생성자에 로케일 이름을 전달할 수 있으며 지정된 로케일에서 월과 요일 이름을 반환합니다.

참고

이 두 클래스의 생성자, `formatweekday()`와 `formatmonthname()` 메서드는 `LC_TIME` 로케일을 주어진 *locale*로 임시 변경합니다. 현재 로케일은 프로세스 전체 설정이므로, 스레드 안전하지 않습니다.

간단한 텍스트 달력을 위해 이 모듈은 다음 함수를 제공합니다.

**calendar.setfirstweekday(*firstweekday*)**
  매주 시작일을 weekday(`0`은 월요일, `6`은 일요일)로 설정합니다. 편의를 위해 [`MONDAY`](#calendar.MONDAY "calendar.MONDAY"), [`TUESDAY`](#calendar.TUESDAY "calendar.TUESDAY"), [`WEDNESDAY`](#calendar.WEDNESDAY "calendar.WEDNESDAY"), [`THURSDAY`](#calendar.THURSDAY "calendar.THURSDAY"), [`FRIDAY`](#calendar.FRIDAY "calendar.FRIDAY"), [`SATURDAY`](#calendar.SATURDAY "calendar.SATURDAY") 및 [`SUNDAY`](#calendar.SUNDAY "calendar.SUNDAY") 값이 제공됩니다. 예를 들어, 주의 첫 번째 날을 일요일로 설정하려면:

  ```python
  import calendar
  calendar.setfirstweekday(calendar.SUNDAY)
  ```

**calendar.firstweekday()**
  각 주를 시작하는 요일의 현재 설정을 반환합니다.

**calendar.isleap(*year*)**
  *year*가 윤년이면 [`True`](../builtins/constants.md#True "True")를, 그렇지 않으면 [`False`](../builtins/constants.md#False "False")를 반환합니다.

**calendar.leapdays(*y1*, *y2*)**
  *y1*에서 *y2*(우측 경계 제외) 범위에서 윤년의 수를 반환합니다, 여기서 *y1*과 *y2*는 연도입니다.

  이 함수는 세기(century)의 변경을 포함하는 범위에서 작동합니다.

**calendar.weekday(*year*, *month*, *day*)**
  *year* (`1970`–…), *month* (`1`–`12`), *day* (`1`–`31`)의 요일(`0`은 월요일)을 반환합니다.

**calendar.weekheader(*width*)**
  약식 요일 이름이 포함된 헤더를 반환합니다. *width*는 한 요일의 너비를 문자 수로 지정합니다.

**calendar.monthrange(*year*, *month*)**
  지정된 *year*와 *month*에 대해 월의 첫 번째 날의 요일과 월의 날 수를 반환합니다.

**calendar.monthcalendar(*year*, *month*)**
  한 달의 달력을 나타내는 행렬을 반환합니다. 각 행은 한 주를 나타냅니다; 월 바깥의 날은 0으로 표시됩니다. [`setfirstweekday()`](#calendar.setfirstweekday "calendar.setfirstweekday")로 설정하지 않는 한 각 주는 월요일에 시작합니다.

**calendar.prmonth(*theyear*, *themonth*, *w=0*, *l=0*)**
  [`month()`](#calendar.month "calendar.month")가 반환하는 월의 달력을 인쇄합니다.

**calendar.month(*theyear*, *themonth*, *w=0*, *l=0*)**
  [`TextCalendar`](#calendar.TextCalendar "calendar.TextCalendar") 클래스의 [`formatmonth()`](#calendar.TextCalendar.formatmonth "calendar.TextCalendar.formatmonth")를 사용하여, 한 달의 달력을 여러 줄 문자열로 반환합니다.

**calendar.prcal(*theyear*, *w=0*, *l=0*, *c=6*, *m=3*)**
  [`calendar()`](#calendar.calendar "calendar.calendar")가 반환하는 한 해 전체의 달력을 인쇄합니다.

**calendar.calendar(*theyear*, *w=2*, *l=1*, *c=6*, *m=3*)**
  [`TextCalendar`](#calendar.TextCalendar "calendar.TextCalendar") 클래스의 [`formatyear()`](#calendar.TextCalendar.formatyear "calendar.TextCalendar.formatyear")를 사용하여 전체 연도의 3-열 달력을 여러 줄 문자열로 반환합니다.

**calendar.timegm(*tuple*)**
  [`time`](time.md#module-time "time: Time access and conversions.") 모듈의 [`gmtime()`](time.md#time.gmtime "time.gmtime") 함수가 반환하는 것과 같은 시간 튜플을 받아서, 1970년의 에포크와 POSIX 인코딩을 가정하여 해당 유닉스 타임스탬프 값을 반환하는, 관련이 없지만 편리한 함수. 실제로, `time.gmtime()`과 [`timegm()`](#calendar.timegm "calendar.timegm")은 서로의 역함수입니다.

`calendar` 모듈은 다음 데이터 어트리뷰트를 내보냅니다:

**calendar.day_name**
  현재 로케일의 요일을 나타내는 시퀀스, 여기서 Monday 는 요일 번호 0입니다.

  ```python
  >>> import calendar
  >>> list(calendar.day_name)
  ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
  ```

**calendar.day_abbr**
  현재 로케일의 약식 요일을 나타내는 시퀀스, 여기서 Mon 은 요일 번호 0입니다.

  ```python
  >>> import calendar
  >>> list(calendar.day_abbr)
  ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  ```

**calendar.MONDAY**

**calendar.TUESDAY**

**calendar.WEDNESDAY**

**calendar.THURSDAY**

**calendar.FRIDAY**

**calendar.SATURDAY**

**calendar.SUNDAY**
  요일의 별칭이며, `MONDAY`는 `0`이고 `SUNDAY`는 `6`입니다.

  버전 3.12에 추가.

**class calendar.Day**
  요일을 정수 상수로 정의하는 열거형. 이 열거형의 멤버는 [`MONDAY`](#calendar.MONDAY "calendar.MONDAY")에서 [`SUNDAY`](#calendar.SUNDAY "calendar.SUNDAY")까지로 모듈 스코프에 내보내집니다.

  버전 3.12에 추가.

**calendar.month_name**
  현재 로케일에서 연중 월을 나타내는 시퀀스. 이는 1월이 월 번호 1인 일반적인 규칙을 따르므로, 길이는 13이고 `month_name[0]`은 빈 문자열입니다.

  ```python
  >>> import calendar
  >>> list(calendar.month_name)
  ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
  ```

  조심

  월 이름에 대안 형태가 있는 로케일에서는, 월 이름이 날짜의 일부가 아니라 단독으로 쓰일 때 `month_name` 시퀀스가 적합하지 않을 수 있습니다. 예를 들어, 그리스어와 많은 슬라브어 및 발트어에서, `month_name`은 속격의 월을 생성합니다. 단독 사용에 적합한 형태는 [`standalone_month_name`](#calendar.standalone_month_name "calendar.standalone_month_name")을 사용하세요.

**calendar.month_abbr**
  현재 로케일에서 연중 약식 월을 나타내는 시퀀스. 이는 1월이 월 번호 1인 일반적인 규칙을 따르므로, 길이는 13이고 `month_abbr[0]`은 빈 문자열입니다.

  ```python
  >>> import calendar
  >>> list(calendar.month_abbr)
  ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  ```

  조심

  월 이름에 대안 형태가 있는 로케일에서는, 월 이름이 날짜의 일부가 아니라 단독으로 쓰일 때 `month_abbr` 시퀀스가 적합하지 않을 수 있습니다. 단독 사용에 적합한 형태는 [`standalone_month_abbr`](#calendar.standalone_month_abbr "calendar.standalone_month_abbr")을 사용하세요.

**calendar.standalone_month_name**
  현재 로케일이 단독 형태를 제공하면 현재 로케일의 월을 단독 형태로 나타내는 시퀀스. 그렇지 않으면 [`month_name`](#calendar.month_name "calendar.month_name")과 동등합니다.

  버전 3.15에 추가.

**calendar.standalone_month_abbr**
  현재 로케일이 단독 형태를 제공하면 현재 로케일의 약식 월을 단독 형태로 나타내는 시퀀스. 그렇지 않으면 [`month_abbr`](#calendar.month_abbr "calendar.month_abbr")과 동등합니다.

  버전 3.15에 추가.

**calendar.JANUARY**

**calendar.FEBRUARY**

**calendar.MARCH**

**calendar.APRIL**

**calendar.MAY**

**calendar.JUNE**

**calendar.JULY**

**calendar.AUGUST**

**calendar.SEPTEMBER**

**calendar.OCTOBER**

**calendar.NOVEMBER**

**calendar.DECEMBER**
  월의 별칭이며, `JANUARY`는 `1`이고 `DECEMBER`는 `12`입니다.

  버전 3.12에 추가.

**class calendar.Month**
  월을 정수 상수로 정의하는 열거형. 이 열거형의 멤버는 [`JANUARY`](#calendar.JANUARY "calendar.JANUARY")에서 [`DECEMBER`](#calendar.DECEMBER "calendar.DECEMBER")까지로 모듈 스코프에 내보내집니다.

  버전 3.12에 추가.

`calendar` 모듈은 다음 예외를 정의합니다:

**exception calendar.IllegalMonthError(*month*)**
  주어진 월 번호가 1-12 범위(경계 포함)를 벗어날 때 발생하는, [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")와 [`IndexError`](../builtins/exceptions.md#IndexError "IndexError")의 서브 클래스.

  버전 3.12에서 변경: 이제 [`IllegalMonthError`](#calendar.IllegalMonthError "calendar.IllegalMonthError")는 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")의 서브 클래스이기도 합니다. 새 코드는 [`IndexError`](../builtins/exceptions.md#IndexError "IndexError")를 잡는 것을 피해야 합니다.

  **month**
    유효하지 않은 월 번호.

**exception calendar.IllegalWeekdayError(*weekday*)**
  주어진 요일 번호가 0-6 범위(경계 포함)를 벗어날 때 발생하는 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")의 서브 클래스.

  **weekday**
    유효하지 않은 요일 번호.

더 보기

**모듈 [`datetime`](datetime.md#module-datetime "datetime: Basic date and time types.")**
  [`time`](time.md#module-time "time: Time access and conversions.") 모듈과 유사한 기능을 가진 날짜와 시간에 대한 객체 지향 인터페이스.

**모듈 [`time`](time.md#module-time "time: Time access and conversions.")**
  저수준 시간 관련 함수.

## 명령줄 사용법

버전 2.5에 추가.

`calendar` 모듈을 명령 줄에서 스크립트로 실행하여 대화식으로 달력을 인쇄할 수 있습니다.

```shell
python -m calendar [-h] [-L LOCALE] [-e ENCODING] [-t {text,html}]
                   [-w WIDTH] [-l LINES] [-s SPACING] [-m MONTHS] [-c CSS]
                   [-f FIRST_WEEKDAY] [year] [month]
```

예를 들어, 2000년의 달력을 인쇄하려면:

```console
$ python -m calendar 2000
                                  2000

      January                   February                   March
Mo Tu We Th Fr Sa Su      Mo Tu We Th Fr Sa Su      Mo Tu We Th Fr Sa Su
                1  2          1  2  3  4  5  6             1  2  3  4  5
 3  4  5  6  7  8  9       7  8  9 10 11 12 13       6  7  8  9 10 11 12
10 11 12 13 14 15 16      14 15 16 17 18 19 20      13 14 15 16 17 18 19
17 18 19 20 21 22 23      21 22 23 24 25 26 27      20 21 22 23 24 25 26
24 25 26 27 28 29 30      28 29                     27 28 29 30 31
31

       April                      May                       June
Mo Tu We Th Fr Sa Su      Mo Tu We Th Fr Sa Su      Mo Tu We Th Fr Sa Su
                1  2       1  2  3  4  5  6  7                1  2  3  4
 3  4  5  6  7  8  9       8  9 10 11 12 13 14       5  6  7  8  9 10 11
10 11 12 13 14 15 16      15 16 17 18 19 20 21      12 13 14 15 16 17 18
17 18 19 20 21 22 23      22 23 24 25 26 27 28      19 20 21 22 23 24 25
24 25 26 27 28 29 30      29 30 31                  26 27 28 29 30

        July                     August                  September
Mo Tu We Th Fr Sa Su      Mo Tu We Th Fr Sa Su      Mo Tu We Th Fr Sa Su
                1  2          1  2  3  4  5  6                   1  2  3
 3  4  5  6  7  8  9       7  8  9 10 11 12 13       4  5  6  7  8  9 10
10 11 12 13 14 15 16      14 15 16 17 18 19 20      11 12 13 14 15 16 17
17 18 19 20 21 22 23      21 22 23 24 25 26 27      18 19 20 21 22 23 24
24 25 26 27 28 29 30      28 29 30 31               25 26 27 28 29 30
31

      October                   November                  December
Mo Tu We Th Fr Sa Su      Mo Tu We Th Fr Sa Su      Mo Tu We Th Fr Sa Su
                   1             1  2  3  4  5                   1  2  3
 2  3  4  5  6  7  8       6  7  8  9 10 11 12       4  5  6  7  8  9 10
 9 10 11 12 13 14 15      13 14 15 16 17 18 19      11 12 13 14 15 16 17
16 17 18 19 20 21 22      20 21 22 23 24 25 26      18 19 20 21 22 23 24
23 24 25 26 27 28 29      27 28 29 30               25 26 27 28 29 30 31
30 31
```

다음과 같은 옵션이 허용됩니다:

**--help, -h**
  도움말 메시지를 표시하고 종료합니다.

**--locale LOCALE, -L LOCALE**
  월과 요일 이름에 사용할 로케일. 기본값은 영어입니다.

**--encoding ENCODING, -e ENCODING**
  출력에 사용할 인코딩. [`--locale`](#cmdoption-calendar-locale)이 설정되면 [`--encoding`](#cmdoption-calendar-encoding)이 필요합니다.

**--type {text,html}, -t {text,html}**
  달력을 텍스트로 터미널에 인쇄하거나, HTML 문서로 인쇄합니다.

**--first-weekday FIRST_WEEKDAY, -f FIRST_WEEKDAY**
  각 주를 시작할 요일. 0(월요일)과 6(일요일) 사이의 숫자여야 합니다. 기본값은 0입니다.

  버전 3.13에 추가.

**year**
  달력을 인쇄할 연도. 기본값은 현재 연도입니다.

**month**
  달력을 인쇄할, 지정된 [`year`](#cmdoption-calendar-arg-year)의 월. 1과 12 사이의 숫자여야 합니다. 기본적으로 한 해 전체의 달력을 인쇄합니다.

*텍스트 모드 옵션:*

**--width WIDTH, -w WIDTH**
  터미널 열 단위의 날짜 열 너비. 날짜는 열의 가운데에 인쇄됩니다. 2보다 작은 값은 무시됩니다. 기본값은 2입니다.

**--lines LINES, -l LINES**
  터미널 행 단위의 각 주의 줄 수. 날짜는 위쪽에 맞추어 인쇄됩니다. 1보다 작은 값은 무시됩니다. 기본값은 1입니다.

**--spacing SPACING, -s SPACING**
  열 단위의 월 사이 공간. 2보다 작은 값은 무시됩니다. 기본값은 6입니다.

**--months MONTHS, -m MONTHS**
  행당 인쇄되는 개월 수. 기본값은 3입니다.

버전 3.14에서 변경: 기본적으로, 오늘 날짜는 색으로 강조되며 [환경 변수를 사용하여 제어](../using/cmdline.md#using-on-controlling-color)할 수 있습니다.

버전 3.15에서 변경: 기본적으로, 이제 월도 색으로 강조되고 요일도 색으로 표시됩니다. 이 동작은 [환경 변수를 사용하여 제어](../using/cmdline.md#using-on-controlling-color)할 수 있습니다.

*HTML 모드 옵션:*

**--css CSS, -c CSS**
  달력에 사용할 CSS 스타일 시트의 경로. 이것은 생성된 HTML에 상대적이거나, 절대 HTTP 또는 `file:///` URL이어야 합니다.
