<!-- 원문: https://docs.python.org/3.15/library/email.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `email` — 전자 메일과 MIME 처리 패키지

**소스 코드:** [Lib/email/__init__.py](https://github.com/python/cpython/tree/3.15/Lib/email/__init__.py)

---

`email` 패키지는 전자 메일 메시지를 관리하기 위한 라이브러리입니다. SMTP([**RFC 2821**](https://datatracker.ietf.org/doc/html/rfc2821.html)), NNTP 또는 다른 서버로 전자 메일 메시지를 보내도록 설계된 것은 특히 *아닙니다*. 그것은 [`smtplib`](smtplib.md#module-smtplib "smtplib: SMTP protocol client (requires sockets).") 같은 모듈의 기능입니다. `email` 패키지는 가능한 한 RFC를 준수하려고 하며, [**RFC 5322**](https://datatracker.ietf.org/doc/html/rfc5322.html)와 [**RFC 6532**](https://datatracker.ietf.org/doc/html/rfc6532.html), 그리고 [**RFC 2045**](https://datatracker.ietf.org/doc/html/rfc2045.html), [**RFC 2046**](https://datatracker.ietf.org/doc/html/rfc2046.html), [**RFC 2047**](https://datatracker.ietf.org/doc/html/rfc2047.html), [**RFC 2183**](https://datatracker.ietf.org/doc/html/rfc2183.html), [**RFC 2231**](https://datatracker.ietf.org/doc/html/rfc2231.html)과 같은 MIME 관련 RFC를 지원합니다.

email 패키지의 전체 구조는 세 가지 주요 구성 요소와 다른 구성 요소의 동작을 제어하는 네 번째 구성 요소로 나눌 수 있습니다.

패키지의 중심 구성 요소는 전자 메일 메시지를 나타내는 “객체 모델”입니다. 응용 프로그램은 주로 [`message`](email.message.md#module-email.message "email.message: The base class representing email messages.") 서브 모듈에 정의된 객체 모델 인터페이스를 통해 패키지와 상호 작용합니다. 응용 프로그램은 이 API를 사용하여 기존 전자 메일에 대해 질문을 하거나, 새 전자 메일을 작성하거나, 같은 객체 모델 인터페이스를 사용하는 전자 메일 하위 구성 요소를 추가하거나 제거할 수 있습니다. 즉, 전자 메일 메시지와 MIME 하위 구성 요소의 특성에 따라, 전자 메일 객체 모델은 모두 [`EmailMessage`](email.message.md#email.message.EmailMessage "email.message.EmailMessage") API를 제공하는 객체의 트리 구조입니다.

패키지의 다른 두 가지 주요 구성 요소는 [`parser`](email.parser.md#module-email.parser "email.parser: Parse flat text email messages to produce a message object structure.")와 [`generator`](email.generator.md#module-email.generator "email.generator: Generate flat text email messages from a message structure.")입니다. 구문 분석기(parser)는 직렬화된 전자 메일 메시지(바이트 스트림)를 가져와 [`EmailMessage`](email.message.md#email.message.EmailMessage "email.message.EmailMessage") 객체의 트리로 변환합니다. 생성기(generator)는 `EmailMessage`를 받아서 직렬화된 바이트 스트림으로 다시 변환합니다. (구문 분석기와 생성기는 텍스트 문자의 스트림도 처리하지만, 이 사용법은 유효하지 않은 메시지로 끝나기 쉬우므로 사용하지 않는 것이 좋습니다.)

제어 구성 요소는 [`policy`](email.policy.md#module-email.policy "email.policy: Controlling the parsing and generating of messages") 모듈입니다. 모든 [`EmailMessage`](email.message.md#email.message.EmailMessage "email.message.EmailMessage"), 모든 [`generator`](email.generator.md#module-email.generator "email.generator: Generate flat text email messages from a message structure.") 및 모든 [`parser`](email.parser.md#module-email.parser "email.parser: Parse flat text email messages to produce a message object structure.")에는 그것의 동작을 제어하는 연관된 `policy` 객체가 있습니다. 일반적으로 응용 프로그램은 `EmailMessage`가 만들어질 때 정책을 지정하기만 하면 되는데, `EmailMessage`를 직접 인스턴스로 만들어서 새 전자 메일을 만들거나, `parser`를 사용하여 입력 스트림을 구문 분석할 때입니다. 그러나 메시지가 `generator`를 사용하여 직렬화될 때 정책을 변경할 수 있습니다. 이것은, 예를 들어, 범용 전자 메일 메시지를 디스크에서 구분 분석하지만, 전자 메일 서버로 보낼 때 표준 SMTP 설정을 사용하여 직렬화할 수 있도록 합니다.

email 패키지는 관련된 다양한 RFC의 세부 사항을 응용 프로그램으로부터 숨기기 위해 최선을 다합니다. 개념적으로 응용 프로그램은 직렬화될 때 어떻게 표현되는지 걱정할 필요 없이, 전자 메일 메시지를 유니코드 텍스트와 바이너리 첨부 파일의 구조화된 트리로 취급할 수 있어야 합니다. 그러나 실제로는, MIME 메시지와 그 구조를 규율하는 규칙 중 적어도 일부, 특히 MIME “콘텐츠 유형”의 이름과 특성, 그리고 이들이 멀티 파트 문서를 식별하는 방법을 알아야 하는 경우가 많습니다. 대부분의 경우 이 지식은 더 복잡한 응용 프로그램에만 필요하며, 그런 경우에도 문제가 되는 것은 고수준 구조일 뿐 이러한 구조가 표현되는 방식의 세부 사항이 아닙니다. MIME 콘텐츠 유형은 (전자 메일뿐만 아니라) 최신 인터넷 소프트웨어에서 널리 사용되므로, 많은 프로그래머에게 익숙한 개념일 것입니다.

다음 절에서는 `email` 패키지의 기능을 설명합니다. 응용 프로그램이 사용할 주 인터페이스인 [`message`](email.message.md#module-email.message "email.message: The base class representing email messages.") 객체 모델부터 시작하여, [`parser`](email.parser.md#module-email.parser "email.parser: Parse flat text email messages to produce a message object structure.")와 [`generator`](email.generator.md#module-email.generator "email.generator: Generate flat text email messages from a message structure.") 구성 요소를 다룹니다. 그런 다음 [`policy`](email.policy.md#module-email.policy "email.policy: Controlling the parsing and generating of messages") 제어를 다루며, 이것으로 라이브러리의 주요 구성 요소에 대한 설명이 완료됩니다.

다음 세 절에서는 패키지에서 발생할 수 있는 예외와 [`parser`](email.parser.md#module-email.parser "email.parser: Parse flat text email messages to produce a message object structure.")가 감지할 수 있는 결함(RFC를 준수하지 않는)에 관해 설명합니다. 그런 다음 [`headerregistry`](email.headerregistry.md#module-email.headerregistry "email.headerregistry: Automatic Parsing of headers based on the field name")와 [`contentmanager`](email.contentmanager.md#module-email.contentmanager "email.contentmanager: Storing and Retrieving Content from MIME Parts") 하위 구성 요소를 다룹니다. 이것들은 각각 헤더와 페이로드를 보다 자세하게 조작할 수 있는 도구를 제공합니다. 이 두 구성 요소는 모두 단순하지 않은 메시지를 소비하고 생성하는 것과 관련된 기능을 포함하지만, 고급 응용 프로그램이 관심을 가질 확장 API를 설명하기도 합니다.

그다음은 이전 절에서 다룬 API의 기본 부분들을 사용하는 일련의 예제입니다.

앞에서 설명한 것은 email 패키지의 현대적인(유니코드 친화적인) API입니다. [`Message`](email.compat32-message.md#email.message.Message "email.message.Message") 클래스로 시작하는 나머지 절은 전자 메일 메시지가 표현되는 방식의 세부 사항을 훨씬 더 직접적으로 다루는 레거시 [`compat32`](email.policy.md#email.policy.compat32 "email.policy.compat32") API를 다룹니다. `compat32` API는 RFC의 세부 사항을 응용 프로그램으로부터 숨기지 *않지만*, 그 수준에서 작동해야 하는 응용 프로그램에는 유용한 도구가 될 수 있습니다. 이 설명서는 하위 호환성을 위해 [`compat32`](email.policy.md#email.policy.compat32 "email.policy.compat32") API를 여전히 사용하는 응용 프로그램에도 관련이 있습니다.

버전 3.6에서 변경: 새로운 [`EmailMessage`](email.message.md#email.message.EmailMessage "email.message.EmailMessage")/[`EmailPolicy`](email.policy.md#email.policy.EmailPolicy "email.policy.EmailPolicy") API를 홍보하기 위해 설명서가 재구성되고 다시 작성되었습니다.

`email` 패키지 설명서의 내용:

- [`email.message`: 전자 메일 메시지 표현](email.message.md)
- [`email.parser`: 전자 메일 메시지 구문 분석](email.parser.md)
  - [FeedParser API](email.parser.md#feedparser-api)
  - [Parser API](email.parser.md#parser-api)
  - [추가 사항](email.parser.md#additional-notes)
- [`email.generator`: MIME 문서 생성](email.generator.md)
- [`email.policy`: 정책 객체](email.policy.md)
- [`email.errors`: 예외와 결함 클래스](email.errors.md)
- [`email.headerregistry`: 사용자 정의 헤더 객체](email.headerregistry.md)
- [`email.contentmanager`: MIME 콘텐츠 관리](email.contentmanager.md)
  - [콘텐츠 관리자 인스턴스](email.contentmanager.md#content-manager-instances)
- [`email`: 예제](email.examples.md)

레거시 API:

- [`email.message.Message`: `compat32` API를 사용하여 이메일 메시지 표현하기](email.compat32-message.md)
- [`email.mime`: 처음부터 이메일과 MIME 객체 만들기](email.mime.md)
- [`email.header`: 국제화된 헤더](email.header.md)
- [`email.charset`: 문자 집합 표현](email.charset.md)
- [`email.encoders`: 인코더](email.encoders.md)
- [`email.utils`: 기타 유틸리티](email.utils.md)
- [`email.iterators`: 이터레이터](email.iterators.md)

더 보기

**모듈 [`smtplib`](smtplib.md#module-smtplib "smtplib: SMTP protocol client (requires sockets).")**
  SMTP (Simple Mail Transport Protocol) 클라이언트

**모듈 [`poplib`](poplib.md#module-poplib "poplib: POP3 protocol client (requires sockets).")**
  POP (Post Office Protocol) 클라이언트

**모듈 [`imaplib`](imaplib.md#module-imaplib "imaplib: IMAP4 protocol client (requires sockets).")**
  IMAP (Internet Message Access Protocol) 클라이언트

**모듈 [`mailbox`](mailbox.md#module-mailbox "mailbox: Manipulate mailboxes in various formats")**
  다양한 표준 형식을 사용하여 디스크에 메시지 모음을 만들고, 읽고, 관리하는 도구.
