<!-- 원문: https://docs.python.org/3.15/library/email.utils.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `email.utils`: 기타 유틸리티

**소스 코드:** [Lib/email/utils.py](https://github.com/python/cpython/tree/3.15/Lib/email/utils.py)

---

`email.utils` 모듈에는 몇 가지 유용한 유틸리티가 제공됩니다:

**email.utils.localtime(*dt=None*)**
  현지 시간을 어웨어 datetime 객체로 반환합니다. 인자 없이 호출하면, 현재 시각을 반환합니다. 그렇지 않으면 *dt* 인자는 [`datetime`](datetime.md#datetime.datetime "datetime.datetime") 인스턴스여야 하며, 시스템 시간대 데이터베이스에 따라 현지 시간대로 변환됩니다. *dt*가 나이브하면 (즉, `dt.tzinfo`가 `None`이면), 현지 시간으로 가정합니다.

  버전 3.3에 추가.

  Deprecated since version 3.12, removed in version 3.14: *isdst* 매개 변수.

**email.utils.make_msgid(*idstring=None*, *domain=None*)**
  [**RFC 2822**](https://datatracker.ietf.org/doc/html/rfc2822.html) 호환 *Message-ID* 헤더에 적합한 문자열을 반환합니다. 선택적 *idstring*이 주어지면, 메시지 id의 고유성을 강화하는 데 사용되는 문자열입니다. 선택적 *domain*이 주어지면, msgid에서 ‘@’ 뒤의 부분을 제공합니다. 기본값은 로컬 호스트 이름입니다. 일반적으로 이 기본값을 재정의할 필요는 없지만, 여러 호스트에서 일관된 도메인 이름을 사용하는 분산 시스템을 구축하는 것과 같은 특정 경우에는 유용할 수 있습니다.

  버전 3.2에서 변경: *domain* 키워드가 추가되었습니다.

나머지 함수는 레거시 (`Compat32`) email API의 일부입니다. 이것들이 제공하는 구문 분석과 포매팅은 새 API의 헤더 구문 분석 장치가 자동으로 수행하므로, 새 API에서 이것들을 직접 사용할 필요는 없습니다.

**email.utils.quote(*str*)**
  *str*에 있는 역 슬래시를 두 개의 역 슬래시로 대체하고, 큰따옴표는 역 슬래시-큰따옴표로 대체한 새 문자열을 반환합니다.

**email.utils.unquote(*str*)**
  *str*의 *unquote 된* 버전인 새 문자열을 반환합니다. *str*가 큰따옴표로 끝나고 시작하면, 큰따옴표가 제거됩니다. 마찬가지로 *str*이 화살괄호(angle brackets)로 끝나고 시작하면, 제거됩니다.

**email.utils.parseaddr(*address*, *, *strict=True*)**
  address(*To*나 *Cc*와 같은 주소를 포함하는 필드의 값이어야 합니다)를 *realname*과 *email 주소* 구성 요소로 구문 분석합니다. 구문 분석에 실패하지 않는 한 해당 정보의 튜플을 반환합니다. 실패하면 `('', '')`의 2-튜플이 반환됩니다.

  *strict*가 참이면, 잘못된 형식의 입력을 거부하는 엄격한 구문 분석기를 사용합니다.

  버전 3.13에서 변경: *strict* 선택적 매개변수가 추가되었으며 기본적으로 잘못된 형식의 입력을 거부합니다.

**email.utils.formataddr(*pair*, *charset='utf-8'*)**
  [`parseaddr()`](#email.utils.parseaddr "email.utils.parseaddr")의 역으로, `(realname, email_address)` 형식의 2-튜플을 취하고 *To*나 *Cc* 헤더에 적합한 문자열 값을 반환합니다. *pair*의 첫 번째 요소가 거짓이면, 두 번째 요소가 수정되지 않은 채로 반환됩니다.

  선택적 *charset*은 `realname`에 비 ASCII 문자가 포함되어있을 때 `realname`의 [**RFC 2047**](https://datatracker.ietf.org/doc/html/rfc2047.html) 인코딩에 사용될 문자 집합입니다. [`str`](../builtins/stdtypes.md#str "str")이나 [`Charset`](email.charset.md#email.charset.Charset "email.charset.Charset")의 인스턴스가 될 수 있습니다. 기본값은 `utf-8`입니다.

  버전 3.3에서 변경: *charset* 옵션이 추가되었습니다.

**email.utils.getaddresses(*fieldvalues*, *, *strict=True*)**
  이 함수는 [`parseaddr()`](#email.utils.parseaddr "email.utils.parseaddr")이 반환하는 형식의 2-튜플의 리스트를 반환합니다. *fieldvalues*는 [`Message.get_all()`](email.compat32-message.md#email.message.Message.get_all "email.message.Message.get_all")이 반환할 수 있는 것과 같은 헤더 필드 값의 시퀀스입니다.

  *strict*가 참이면, 잘못된 형식의 입력을 거부하는 엄격한 구문 분석기를 사용합니다.

  다음은 메시지의 모든 수신자를 가져오는 간단한 예입니다:

  ```python
  from email.utils import getaddresses

  tos = msg.get_all('to', [])
  ccs = msg.get_all('cc', [])
  resent_tos = msg.get_all('resent-to', [])
  resent_ccs = msg.get_all('resent-cc', [])
  all_recipients = getaddresses(tos + ccs + resent_tos + resent_ccs)
  ```

  버전 3.13에서 변경: *strict* 선택적 매개변수가 추가되었으며 기본적으로 잘못된 형식의 입력을 거부합니다.

**email.utils.parsedate(*date*)**
  [**RFC 2822 Section 3.3**](https://datatracker.ietf.org/doc/html/rfc2822.html#section-3.3)의 규칙에 따라 날짜를 구문 분석하려고 시도합니다. 그러나 일부 메일러는 지정된 형식을 따르지 않으므로, [`parsedate()`](#email.utils.parsedate "email.utils.parsedate")는 이러한 경우에 올바르게 추측하려고 합니다. *date*는 `"Mon, 20 Nov 1995 19:12:08 -0500"`과 같은 [**RFC 2822**](https://datatracker.ietf.org/doc/html/rfc2822.html) 날짜를 포함하는 문자열입니다. 날짜를 구문 분석하는 데 성공하면, `parsedate()`는 [`time.mktime()`](time.md#time.mktime "time.mktime")에 직접 전달할 수 있는 9-튜플을 반환합니다. 그렇지 않으면 `None`이 반환됩니다. 결과 튜플의 인덱스 6, 7 및 8은 사용할 수 없다는 점에 유의하세요.

**email.utils.parsedate_tz(*date*)**
  [`parsedate()`](#email.utils.parsedate "email.utils.parsedate")와 같은 기능을 수행하지만, `None`이나 10-튜플을 반환합니다; 앞의 9개 요소는 [`time.mktime()`](time.md#time.mktime "time.mktime")에 직접 전달할 수 있는 튜플을 구성하고, 열 번째 요소는 UTC(그리니치 표준 시의 공식 용어)로부터의 날짜의 시간대 오프셋입니다 [[1]](#id2). 입력 문자열에 시간대가 없으면, 반환되는 튜플의 마지막 요소는 `0`입니다, UTC를 나타냅니다. 결과 튜플의 인덱스 6, 7 및 8은 사용할 수 없음에 유의하십시오.

**email.utils.parsedate_to_datetime(*date*)**
  [`format_datetime()`](#email.utils.format_datetime "email.utils.format_datetime")의 역. [`parsedate()`](#email.utils.parsedate "email.utils.parsedate")와 같은 기능을 수행하지만, 성공하면 [`datetime`](datetime.md#datetime.datetime "datetime.datetime")을 반환합니다. 그렇지 않고 *date*가 23보다 큰 시나 -24시간에서 24시간 사이가 아닌 시간대 오프셋과 같은 유효하지 않은 값을 포함하면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다. 입력 날짜의 시간대가 `-0000`이면, `datetime`은 나이브 `datetime`이 되며, 날짜가 RFC를 준수하면 UTC로 된 시간을 나타내지만 날짜가 온 메시지의 실제 원본 시간대에 대한 표시는 없습니다. 입력 날짜에 다른 유효한 시간대 오프셋이 있으면, `datetime`은 해당 [`tzinfo`](datetime.md#datetime.datetime.tzinfo "datetime.datetime.tzinfo") 어트리뷰트가 [`timezone`](datetime.md#datetime.timezone "datetime.timezone") 객체인 어웨어 `datetime`이 됩니다.

  버전 3.3에 추가.

**email.utils.mktime_tz(*tuple*)**
  [`parsedate_tz()`](#email.utils.parsedate_tz "email.utils.parsedate_tz")에 의해 반환된 10-튜플을 UTC 타임스탬프(Epoch 이후 초)로 바꿉니다. 튜플의 시간대 항목이 `None`이면, 지역 시간으로 간주합니다.

**email.utils.formatdate(*timeval=None*, *localtime=False*, *usegmt=False*)**
  [**RFC 2822**](https://datatracker.ietf.org/doc/html/rfc2822.html)에 따라 날짜 문자열을 반환합니다. 예를 들어:

  ```python
  Fri, 09 Nov 2001 01:08:47 -0000
  ```

  선택적 *timeval*이 주어지면, [`time.gmtime()`](time.md#time.gmtime "time.gmtime")과 [`time.localtime()`](time.md#time.localtime "time.localtime")이 받아들이는 부동 소수점 시간 값입니다. 그렇지 않으면 현재 시각이 사용됩니다.

  선택적 *localtime*은 `True`일 때 *timeval*을 해석하여, 일광 절약 시간을 적절히 고려하면서, UTC 대신 현지 시간대를 기준으로 한 날짜를 반환하게 하는 플래그입니다. 기본값은 `False`이며 UTC를 사용함을 의미합니다.

  선택적 *usegmt*는 `True`일 때 시간대가 숫자 `-0000`이 아니라 ASCII 문자열 `GMT`인 날짜 문자열을 출력하는 플래그입니다. 이것은 일부 프로토콜(가령 HTTP)에 필요합니다. *localtime*이 `False`일 때만 적용됩니다. 기본값은 `False`입니다.

**email.utils.format_datetime(*dt*, *usegmt=False*)**
  [`formatdate()`](#email.utils.formatdate "email.utils.formatdate")와 비슷하지만, 입력은 [`datetime`](datetime.md#datetime.datetime "datetime.datetime") 인스턴스입니다. 나이브 datetime이면, “원본 시간대에 대한 정보가 없는 UTC”로 가정하고, 시간대에 관례적인 `-0000`을 사용합니다. 어웨어 `datetime`이면, 숫자 시간대 오프셋을 사용합니다. 오프셋이 0인 어웨어 시간대면, *usegmt*를 `True`로 설정할 수 있으며, 이 경우 숫자 시간대 오프셋 대신 문자열 `GMT`가 사용됩니다. 이것은 표준을 준수하는 HTTP 날짜 헤더를 생성하는 방법을 제공합니다.

  버전 3.3에 추가.

**email.utils.decode_rfc2231(*s*)**
  [**RFC 2231**](https://datatracker.ietf.org/doc/html/rfc2231.html)에 따라 *s* 문자열을 디코드합니다.

**email.utils.encode_rfc2231(*s*, *charset=None*, *language=None*)**
  [**RFC 2231**](https://datatracker.ietf.org/doc/html/rfc2231.html)에 따라 문자열 *s*를 인코딩합니다. 선택적 *charset*과 *language*가 주어지면, 사용할 문자 집합 이름과 언어 이름입니다. 둘 다 주어지지 않으면, *s*가 그대로 반환됩니다. *charset*이 주어졌지만 *language*가 주어지지 않으면, *language*에 빈 문자열을 사용하여 문자열을 인코딩합니다.

**email.utils.collapse_rfc2231_value(*value*, *errors='replace'*, *fallback_charset='us-ascii'*)**
  헤더 매개변수가 [**RFC 2231**](https://datatracker.ietf.org/doc/html/rfc2231.html) 형식으로 인코딩되면, [`Message.get_param()`](email.compat32-message.md#email.message.Message.get_param "email.message.Message.get_param")은 문자 집합, 언어 및 값을 포함하는 3-튜플을 반환할 수 있습니다. [`collapse_rfc2231_value()`](#email.utils.collapse_rfc2231_value "email.utils.collapse_rfc2231_value")는 이것을 문자열로 바꿉니다. 선택적 *errors*는 [`str`](../builtins/stdtypes.md#str "str")의 [`encode()`](../builtins/stdtypes.md#str.encode "str.encode") 메서드의 *errors* 인자로 전달됩니다. 기본값은 `'replace'`입니다. 선택적 *fallback_charset*은 [**RFC 2231**](https://datatracker.ietf.org/doc/html/rfc2231.html) 헤더에 있는 문자 집합을 파이썬이 알지 못하는 경우 사용할 문자 집합을 지정합니다. 기본값은 `'us-ascii'`입니다.

  편의상, [`collapse_rfc2231_value()`](#email.utils.collapse_rfc2231_value "email.utils.collapse_rfc2231_value")에 전달된 *value*가 튜플이 아니면, 문자열이어야 하고 unquote 되어 반환됩니다.

**email.utils.decode_params(*params*)**
  [**RFC 2231**](https://datatracker.ietf.org/doc/html/rfc2231.html)에 따라 매개 변수 리스트를 디코드합니다. *params*는 `(content-type, string-value)` 형식의 요소를 포함하는 2-튜플의 시퀀스입니다.

각주

[[1](#id1)]

시간대 오프셋의 부호는 같은 시간대에 대한 [`time.timezone`](time.md#time.timezone "time.timezone") 변수의 부호와 반대임에 유의하세요. 이 모듈은 [**RFC 2822**](https://datatracker.ietf.org/doc/html/rfc2822.html)를 따르지만 후자의 변수는 POSIX 표준을 따릅니다.
