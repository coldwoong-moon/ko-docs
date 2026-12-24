<!-- 원문: https://docs.python.org/3.15/library/email.errors.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `email.errors`: 예외와 결함 클래스

**소스 코드:** [Lib/email/errors.py](https://github.com/python/cpython/tree/3.15/Lib/email/errors.py)

---

다음 예외 클래스가 `email.errors` 모듈에 정의되어 있습니다:

**exception email.errors.MessageError**
  이것은 [`email`](email.md#module-email "email: Package supporting the parsing, manipulating, and generating email messages.") 패키지가 발생시킬 수 있는 모든 예외의 베이스 클래스입니다. 표준 [`Exception`](../builtins/exceptions.md#Exception "Exception") 클래스에서 파생되며 추가 메서드를 정의하지 않습니다.

**exception email.errors.MessageParseError**
  이것은 [`Parser`](email.parser.md#email.parser.Parser "email.parser.Parser") 클래스에서 발생하는 예외의 베이스 클래스입니다. [`MessageError`](#email.errors.MessageError "email.errors.MessageError")에서 파생됩니다. 이 클래스는 [`headerregistry`](email.headerregistry.md#module-email.headerregistry "email.headerregistry: Automatic Parsing of headers based on the field name")에서 사용하는 구문 분석기에서도 내부적으로 사용됩니다.

**exception email.errors.HeaderParseError**
  메시지의 [**RFC 5322**](https://datatracker.ietf.org/doc/html/rfc5322.html) 헤더를 구문 분석할 때 일부 에러 조건에서 발생합니다. 이 클래스는 [`MessageParseError`](#email.errors.MessageParseError "email.errors.MessageParseError")에서 파생됩니다. 메서드가 호출될 때 콘텐츠 유형을 알 수 없으면, [`set_boundary()`](email.message.md#email.message.EmailMessage.set_boundary "email.message.EmailMessage.set_boundary") 메서드는 이 에러를 발생시킵니다. [`Header`](email.header.md#email.header.Header "email.header.Header")는 특정 base64 디코딩 에러와 내장된 헤더를 포함하는 것으로 보이는 헤더를 만들려고 할 때 (즉, 연장 줄(continuation line)이어야 할 곳에 선행 공백이 없고 헤더처럼 보이는 것이 있을 때) 이 에러를 발생시킬 수 있습니다.

**exception email.errors.BoundaryError**
  폐지되었고 더는 사용되지 않습니다.

**exception email.errors.MultipartConversionError**
  [`MIMENonMultipart`](email.mime.md#email.mime.nonmultipart.MIMENonMultipart "email.mime.nonmultipart.MIMENonMultipart")에서 파생된 클래스(가령 [`MIMEImage`](email.mime.md#email.mime.image.MIMEImage "email.mime.image.MIMEImage"))의 인스턴스에서 [`attach()`](email.compat32-message.md#email.message.Message.attach "email.message.Message.attach") 메서드를 호출할 때 발생합니다. [`MultipartConversionError`](#email.errors.MultipartConversionError "email.errors.MultipartConversionError")는 [`MessageError`](#email.errors.MessageError "email.errors.MessageError")와 내장 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")에서 다중 상속됩니다.

**exception email.errors.HeaderWriteError**
  [`generator`](email.generator.md#module-email.generator "email.generator: Generate flat text email messages from a message structure.")가 헤더를 출력할 때 에러가 발생하면 발생합니다.

**exception email.errors.MessageDefect**
  이메일 메시지를 구문 분석할 때 발견되는 모든 결함에 대한 베이스 클래스입니다. [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")에서 파생됩니다.

**exception email.errors.HeaderDefect**
  이메일 헤더를 구문 분석할 때 발견되는 모든 결함에 대한 베이스 클래스입니다. [`MessageDefect`](#email.errors.MessageDefect "email.errors.MessageDefect")에서 파생됩니다.

다음은 메시지를 구문 분석하는 동안 [`FeedParser`](email.parser.md#email.parser.FeedParser "email.parser.FeedParser")가 찾을 수 있는 결함 목록입니다. 문제가 발견된 메시지에 결함이 추가됨에 유의하십시오. 그래서, 예를 들어, *multipart/alternative* 내에 중첩된 메시지에 잘못된 헤더가 있으면, 해당 중첩 메시지 객체가 결함을 갖게 되지만 포함하는 메시지는 그렇지 않습니다.

모든 결함 클래스는 [`email.errors.MessageDefect`](#email.errors.MessageDefect "email.errors.MessageDefect")의 서브 클래스입니다.

**exception email.errors.NoBoundaryInMultipartDefect**
  메시지가 멀티 파트라고 주장했지만, *boundary* 파라미터가 없습니다.

**exception email.errors.StartBoundaryNotFoundDefect**
  *Content-Type* 헤더에서 주장하는 시작 경계를 찾지 못했습니다.

**exception email.errors.CloseBoundaryNotFoundDefect**
  시작 경계가 발견되었지만, 해당하는 종료 경계가 발견되지 않았습니다.

  버전 3.3에 추가.

**exception email.errors.FirstHeaderLineIsContinuationDefect**
  메시지의 첫 번째 헤더 줄에 연장 줄(continuation line)이 있습니다.

**exception email.errors.MisplacedEnvelopeHeaderDefect**
  헤더 블록 중간에 “Unix From” 헤더가 있습니다.

**exception email.errors.MissingHeaderBodySeparatorDefect**
  헤더를 구문 분석하는 중에 선행 공백이 없지만 ‘:’ 가 포함되지 않은 줄이 발견되었습니다. 그 줄이 본문의 첫 번째 줄을 나타내는 것으로 가정하여 구문 분석이 계속됩니다.

  버전 3.3에 추가.

**exception email.errors.MalformedHeaderDefect**
  콜론이 없거나 다른 식으로 잘못된 헤더가 발견되었습니다.

  버전 3.3부터 폐지됨: 이 결함은 여러 파이썬 버전에서 사용되지 않았습니다.

**exception email.errors.MultipartInvariantViolationDefect**
  메시지가 *multipart*라고 주장했지만, 서브 파트가 없습니다. 메시지에 이 결함이 있으면, 콘텐츠 유형이 *multipart*라고 주장하더라도 [`is_multipart()`](email.compat32-message.md#email.message.Message.is_multipart "email.message.Message.is_multipart") 메서드는 `False`를 반환할 수 있음에 유의하십시오.

**exception email.errors.InvalidBase64PaddingDefect**
  base64로 인코딩된 바이트열 블록을 디코딩할 때, 패딩이 올바르지 않습니다. 디코딩을 수행하기 위해 충분한 패딩이 추가되지만, 바이트열을 디코딩한 결과는 유효하지 않을 수 있습니다.

**exception email.errors.InvalidBase64CharactersDefect**
  base64로 인코딩된 바이트열 블록을 디코딩할 때, base64 알파벳 이외의 문자가 발견되었습니다. 문자는 무시되지만, 바이트열을 디코딩한 결과는 유효하지 않을 수 있습니다.

**exception email.errors.InvalidBase64LengthDefect**
  base64로 인코딩된 바이트열 블록을 디코딩할 때, 비 패딩 base64 문자 수가 유효하지 않습니다 (4의 배수보다 1이 큽니다). 인코딩된 블록은 그대로 유지됩니다.

**exception email.errors.InvalidDateDefect**
  유효하지 않거나 구문 분석할 수 없는 날짜 필드를 디코딩할 때. 원래 값은 그대로 유지됩니다.
