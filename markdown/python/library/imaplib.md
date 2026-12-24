<!-- 원문: https://docs.python.org/3.15/library/imaplib.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `imaplib` — IMAP4 프로토콜 클라이언트

**소스 코드:** [Lib/imaplib.py](https://github.com/python/cpython/tree/3.15/Lib/imaplib.py)

---

이 모듈은 세 개의 클래스 [`IMAP4`](#imaplib.IMAP4 "imaplib.IMAP4"), [`IMAP4_SSL`](#imaplib.IMAP4_SSL "imaplib.IMAP4_SSL") 및 [`IMAP4_stream`](#imaplib.IMAP4_stream "imaplib.IMAP4_stream")을 정의하는데, IMAP4 서버로의 연결을 캡슐화하고 [**RFC 3501**](https://datatracker.ietf.org/doc/html/rfc3501.html)에 정의된 IMAP4rev1 클라이언트 프로토콜의 큰 부분 집합을 구현합니다. IMAP4([**RFC 1730**](https://datatracker.ietf.org/doc/html/rfc1730.html)) 서버와 하위 호환되지만, `STATUS` 명령은 IMAP4에서 지원되지 않는다는 점에 유의하세요.

[가용성](intro.md#availability): not WASI.

이 모듈은 웹어셈블리에서 작동하지 않거나 제공되지 않습니다. 자세한 내용은 [웹어셈블리 플랫폼](intro.md#wasm-availability)을 참조하세요.

`imaplib` 모듈은 세 개의 클래스를 제공하는데, [`IMAP4`](#imaplib.IMAP4 "imaplib.IMAP4")가 베이스 클래스입니다:

**class imaplib.IMAP4(*host=''*, *port=IMAP4_PORT*, *timeout=None*)**
  이 클래스는 실제 IMAP4 프로토콜을 구현합니다. 연결이 만들어지고 인스턴스가 초기화될 때 프로토콜 버전(IMAP4 또는 IMAP4rev1)이 결정됩니다. *host*를 지정하지 않으면, `''`(로컬 호스트)가 사용됩니다. *port*를 생략하면, 표준 IMAP4 포트(143)가 사용됩니다. 선택적 *timeout* 매개 변수는 연결 시도에 대한 시간제한을 초로 지정합니다. timeout이 제공되지 않거나 `None`이면, 전역 기본 소켓 시간제한이 사용됩니다.

  [`IMAP4`](#imaplib.IMAP4 "imaplib.IMAP4") 클래스는 [`with`](../reference/compound_stmts.md#with) 문을 지원합니다. 이처럼 사용될 때, `with` 문을 빠져나갈 때 IMAP4 `LOGOUT` 명령이 자동으로 발행됩니다. 예를 들어:

  ```python
  >>> from imaplib import IMAP4
  >>> with IMAP4("domain.org") as M:
  ...     M.noop()
  ...
  ('OK', [b'Nothing Accomplished. d25if65hy903weo.87'])
  ```

  버전 3.5에서 변경: [`with`](../reference/compound_stmts.md#with) 문에 대한 지원이 추가되었습니다.

  버전 3.9에서 변경: 선택적 *timeout* 매개 변수가 추가되었습니다.

세 가지 예외가 [`IMAP4`](#imaplib.IMAP4 "imaplib.IMAP4") 클래스의 어트리뷰트로 정의됩니다:

**exception IMAP4.error**
  모든 에러에 대해 발생하는 예외. 예외의 이유는 문자열로 생성자에 전달됩니다.

**exception IMAP4.abort**
  IMAP4 서버 에러는 이 예외를 발생시킵니다. 이것은 [`IMAP4.error`](#imaplib.IMAP4.error "imaplib.IMAP4.error")의 서브 클래스입니다. 인스턴스를 닫고 새 인스턴스를 만들면 일반적으로 이 예외에서 복구할 수 있습니다.

**exception IMAP4.readonly**
  쓰기 가능한 사서함(mailbox)의 상태가 서버에 의해 변경되면 이 예외가 발생합니다. 이것은 [`IMAP4.error`](#imaplib.IMAP4.error "imaplib.IMAP4.error")의 서브 클래스입니다. 이제 일부 다른 클라이언트에는 쓰기 권한이 있으며, 쓰기 권한을 다시 얻으려면 사서함을 다시 열어야 합니다.

보안 연결을 위한 서브 클래스도 있습니다:

**class imaplib.IMAP4_SSL(*host=''*, *port=IMAP4_SSL_PORT*, *, *ssl_context=None*, *timeout=None*)**
  SSL 암호화 소켓을 통해 연결되는 [`IMAP4`](#imaplib.IMAP4 "imaplib.IMAP4")에서 파생된 서브 클래스입니다 (이 클래스를 사용하려면 SSL 지원과 함께 컴파일된 소켓 모듈이 필요합니다). *host*를 지정하지 않으면, `''`(로컬 호스트)가 사용됩니다. *port*를 생략하면, 표준 IMAP4-over-SSL 포트(993)가 사용됩니다. *ssl_context*는 SSL 구성 옵션, 인증서 및 개인 키를 단일 (잠재적으로 오래가는) 구조로 번들링 할 수 있는 [`ssl.SSLContext`](ssl.md#ssl.SSLContext "ssl.SSLContext") 객체입니다. 모범 사례는 [보안 고려 사항](ssl.md#ssl-security)을 읽으십시오.

  참고

  기본 *ssl_context*에서는, 연결이 암호화되지만 서버 인증서와 호스트 이름은 검증되지 않습니다. 이들을 검증하려면, [`ssl.create_default_context()`](ssl.md#ssl.create_default_context "ssl.create_default_context")로 만든 컨텍스트를 전달하세요.

  선택적 *timeout* 매개 변수는 연결 시도에 대한 시간제한을 초로 지정합니다. timeout이 제공되지 않거나 `None`이면, 전역 기본 소켓 시간제한이 사용됩니다.

  버전 3.3에서 변경: *ssl_context* 매개 변수가 추가되었습니다.

  버전 3.4에서 변경: 이 클래스는 이제 [`ssl.SSLContext.check_hostname`](ssl.md#ssl.SSLContext.check_hostname "ssl.SSLContext.check_hostname")과 *서버 이름 표시(Server Name Indication)*로 호스트명 확인을 지원합니다 ([`ssl.HAS_SNI`](ssl.md#ssl.HAS_SNI "ssl.HAS_SNI")를 참조하십시오).

  버전 3.9에서 변경: 선택적 *timeout* 매개 변수가 추가되었습니다.

  버전 3.12에서 변경: 폐지된 *keyfile* 과 *certfile* 매개 변수를 제거했습니다.

두 번째 서브 클래스는 자식 프로세스가 만든 연결을 허용합니다:

**class imaplib.IMAP4_stream(*command*)**
  이것은 *command*를 `subprocess.Popen()`에 전달하여 만들어진 `stdin/stdout` 파일 기술자에 연결하는 [`IMAP4`](#imaplib.IMAP4 "imaplib.IMAP4")에서 파생된 서브 클래스입니다.

다음과 같은 유틸리티 함수가 정의됩니다:

**imaplib.Internaldate2tuple(*resp*)**
  IMAP4 `INTERNALDATE` 응답을 포함하는 [바이트열류 객체](../glossary.md#term-bytes-like-object)를 구문 분석하고 해당하는 현지 시간을 반환합니다. 반환 값은 [`time.struct_time`](time.md#time.struct_time "time.struct_time") 튜플이거나, 입력의 형식이 잘못되었으면 `None`입니다.

**imaplib.Int2AP(*num*)**
  집합 [`A` .. `P`]의 문자를 사용하여 정수를 바이트열 표현으로 변환합니다.

**imaplib.ParseFlags(*resp*)**
  IMAP4 `FLAGS` 응답을 포함하는 [바이트열류 객체](../glossary.md#term-bytes-like-object)를 [`bytes`](../builtins/stdtypes.md#bytes "bytes")인 개별 플래그들의 튜플로 변환합니다. 입력의 형식이 잘못되었으면 반환 값은 빈 튜플입니다.

**imaplib.Time2Internaldate(*date_time*)**
  *date_time*을 IMAP4 `INTERNALDATE` 표현으로 변환합니다. 반환 값은 다음과 같은 형식의 문자열입니다: `"DD-Mmm-YYYY HH:MM:SS +HHMM"` (큰따옴표를 포함합니다). *date_time* 인자는 에포크 이후의 초([`time.time()`](time.md#time.time "time.time")이 반환하는 것과 같습니다)를 나타내는 숫자 (int 또는 float), 지역 시간을 나타내는 9-튜플인 [`time.struct_time`](time.md#time.struct_time "time.struct_time")의 인스턴스 ([`time.localtime()`](time.md#time.localtime "time.localtime")이 반환하는 것과 같습니다), [`datetime.datetime`](datetime.md#datetime.datetime "datetime.datetime")의 어웨어(aware) 인스턴스 또는 큰따옴표로 인용된(double-quoted) 문자열일 수 있습니다. 마지막 경우에는, 이미 올바른 형식으로 되어 있다고 가정합니다.

사서함이 변경됨에 따라 IMAP4 메시지 번호가 변경됨에 유의하십시오. 특히, `EXPUNGE` 명령이 삭제를 수행한 후 나머지 메시지의 번호가 다시 매겨집니다. 따라서 UID 명령으로 UID를 대신 사용하는 것이 좋습니다.

모듈의 끝에는, 더 광범위한 사용 예제가 포함된 테스트 섹션이 있습니다.

더 보기

워싱턴 대학의 IMAP Information Center의 프로토콜을 설명하는 문서와 이를 구현하는 서버의 소스는 모두 (**소스 코드**) <https://github.com/uw-imap/imap> 에서 찾을 수 있습니다 (**유지 보수되지 않습니다**).

## IMAP4 객체

모든 IMAP4rev1 명령은 대문자나 소문자의 같은 이름의 메서드로 표현됩니다.

`AUTHENTICATE`의 인자와 IMAP4 리터럴로 전달되는 `APPEND`의 마지막 인자를 제외하고, 명령에 대한 모든 인자는 문자열로 변환됩니다. 필요하면 (문자열에 IMAP4 프로토콜에 민감한 문자가 포함되어 있고 괄호나 큰따옴표로 묶여 있지 않으면) 각 문자열은 따옴표로 묶입니다. 그러나, `LOGIN` 명령에 대한 *password* 인자는 항상 따옴표로 묶입니다. 인자 문자열이 따옴표로 묶이지 않도록 하려면 (예를 들어: `STORE`에 대한 *flags* 인자) 문자열을 괄호로 묶으세요 (예를 들어: `r'(\Deleted)'`). 일반적으로, 인자를 따옴표 없이 전달하고 필요에 따라 모듈이 따옴표로 묶게 하세요. 이미 큰따옴표로 묶인 인자는 그대로 두므로, 스스로 인자를 따옴표로 묶는 코드는 계속 동작합니다.

대부분의 명령은 튜플을 반환합니다: `(type, [data, ...])`에서 *type*은 일반적으로 `'OK'`나 `'NO'`이고, *data*는 명령 응답의 텍스트이거나, 명령의 필수 결과입니다. 각 *data*는 `bytes`이거나 튜플입니다. 튜플이면, 첫 번째 부분은 응답의 헤더이고, 두 번째 부분은 데이터(즉, ‘리터럴’ 값)를 포함합니다.

아래 명령에 대한 *message_set* 옵션은 수행할 하나 이상의 대상 메시지를 지정하는 문자열입니다. 단순 메시지 번호 (`'1'`), 메시지 번호 범위 (`'2:4'`) 또는 쉼표로 구분된 불연속 범위 그룹(`'1:3,6:9'`)일 수 있습니다. 범위에는 별표가 포함되어 무한 상한을 나타낼 수 있습니다 (`'3:*'`).

[`IMAP4`](#imaplib.IMAP4 "imaplib.IMAP4") 인스턴스에는 다음과 같은 메서드가 있습니다:

**IMAP4.append(*mailbox*, *flags*, *date_time*, *message*)**
  명명된 사서함(mailbox)에 *message*를 추가합니다.

  *flags*는 `None`이거나 IMAP 플래그 토큰의 문자열일 수 있습니다. 여러 플래그는 스페이스로 구분됩니다. 예를 들어 `r'\Seen \Answered'`와 같습니다. *flags*가 이미 괄호로 묶여 있지 않으면, 괄호가 자동으로 추가됩니다.

**IMAP4.authenticate(*mechanism*, *authobject*)**
  인증 명령 — 응답 처리가 필요합니다.

  *mechanism*은 사용할 인증 메커니즘을 지정합니다 - 인스턴스 변수 `capabilities`에 `AUTH=mechanism` 형식으로 나타나야 합니다.

  *authobject*는 콜러블 객체여야 합니다:

  ```python
  data = authobject(response)
  ```

  서버 계속(continuation) 응답을 처리하기 위해 호출됩니다; 전달된 *response* 인자는 `bytes`입니다. base64로 인코딩되어 서버로 전송되는 `bytes` *data*를 반환해야 합니다. 클라이언트 중단 응답 `*`를 대신 보내야 하면 `None`을 반환해야 합니다.

  버전 3.5에서 변경: 문자열 사용자 이름과 비밀번호는 이제 ASCII로 제한되지 않고 `utf-8`로 인코딩됩니다.

**IMAP4.check()**
  서버의 사서함을 검사합니다.

**IMAP4.close()**
  현재 선택된 사서함을 닫습니다. 삭제된 메시지는 쓰기 가능한 사서함에서 제거됩니다. `LOGOUT` 이전의 권장 명령입니다.

**IMAP4.copy(*message_set*, *new_mailbox*)**
  *message_set* 메시지를 *new_mailbox* 끝에 복사합니다.

**IMAP4.create(*mailbox*)**
  *mailbox*라는 이름의 새 사서함을 만듭니다.

**IMAP4.delete(*mailbox*)**
  *mailbox*라는 이름의 기존 사서함을 삭제합니다.

**IMAP4.deleteacl(*mailbox*, *who*)**
  사서함(mailbox)의 사용자(who)에 대해 설정된 ACL을 삭제합니다 (모든 권한을 제거합니다).

**IMAP4.enable(*capability*)**
  *capability*를 활성화합니다 ([**RFC 5161**](https://datatracker.ietf.org/doc/html/rfc5161.html)을 참조하십시오). 대부분의 기능은 활성화할 필요 없습니다. 현재 `UTF8=ACCEPT` 기능만 지원됩니다 ([**RFC 6855**](https://datatracker.ietf.org/doc/html/rfc6855.html)를 참조하십시오).

  버전 3.5에 추가: [`enable()`](#imaplib.IMAP4.enable "imaplib.IMAP4.enable") 메서드 자체와 [**RFC 6855**](https://datatracker.ietf.org/doc/html/rfc6855.html) 지원.

**IMAP4.expunge()**
  선택한 사서함에서 삭제된 항목을 영구적으로 제거합니다. 삭제된 각 메시지에 대해 `EXPUNGE` 응답을 생성합니다. 반환된 데이터에는 수신된 순서의 `EXPUNGE` 메시지 번호 리스트가 포함됩니다.

**IMAP4.fetch(*message_set*, *message_parts*)**
  메시지(일부)를 가져옵니다. *message_parts*는 괄호로 묶인 메시지 부분 이름의 문자열이어야 합니다, 예를 들어: `"(UID BODY[TEXT])"`). 반환된 데이터는 메시지 부분 봉투와 데이터의 튜플입니다.

**IMAP4.getacl(*mailbox*)**
  *mailbox*에 대한 `ACL`을 가져옵니다. 이 메서드는 비표준이지만, `Cyrus` 서버에서 지원됩니다.

**IMAP4.getannotation(*mailbox*, *entry*, *attribute*)**
  *mailbox*에 대해 지정된 `ANNOTATION`을 가져옵니다. 이 메서드는 비표준이지만, `Cyrus` 서버에서 지원됩니다.

**IMAP4.getquota(*root*)**
  `quota` *root*의 자원 사용량과 제한을 가져옵니다. 이 메서드는 rfc2087에 정의된 IMAP4 QUOTA 확장의 일부입니다.

**IMAP4.getquotaroot(*mailbox*)**
  명명된 *mailbox*에 대한 `quota` `roots` 리스트를 가져옵니다. 이 메서드는 rfc2087에 정의된 IMAP4 QUOTA 확장의 일부입니다.

**IMAP4.idle(*duration=None*)**
  `Idler`를 반환합니다: [**RFC 2177**](https://datatracker.ietf.org/doc/html/rfc2177.html)에 정의된 IMAP4 `IDLE` 명령을 구현하는 이터러블 컨텍스트 관리자.

  반환된 객체는 [`with`](../reference/compound_stmts.md#with) 문으로 활성화될 때 `IDLE` 명령을 보내고, [이터레이터](../glossary.md#term-iterator) 프로토콜을 통해 IMAP 태그 없는(untagged) 응답을 생성하며, 컨텍스트를 빠져나갈 때 `DONE`을 보냅니다.

  `IDLE` 명령을 보낸 후 도착하는 모든 태그 없는 응답(서버가 명령을 확인하기 전에 도착하는 것 포함)은 이터레이션을 통해 사용할 수 있습니다. 남은 응답([`with`](../reference/compound_stmts.md#with) 컨텍스트에서 이터레이트 되지 않은 것)은 `IDLE`이 끝난 후 [`IMAP4.response()`](#imaplib.IMAP4.response "imaplib.IMAP4.response")를 사용하여 일반적인 방법으로 가져올 수 있습니다.

  응답은 [IMAP4 객체](#imap4-objects)에 설명된 대로 `(type, [data, ...])` 튜플로 표현됩니다.

  *duration* 인자는 유휴(idle) 상태를 유지할 최대 기간(초)을 설정하며, 그 후에는 진행 중인 모든 이터레이션이 중지됩니다. [`int`](../builtins/functions.md#int "int")나 [`float`](../builtins/functions.md#float "float"), 또는 시간제한이 없음을 뜻하는 `None`일 수 있습니다. 비활성 시간제한을 부과하는 서버에서 이를 피하려는 호출자는 이 값을 최대 29분(1740초)으로 유지해야 합니다. 소켓 연결이 필요합니다. [`IMAP4_stream`](#imaplib.IMAP4_stream "imaplib.IMAP4_stream") 연결에서 *duration*은 `None`이어야 합니다.

  ```pycon
  >>> with M.idle(duration=29 * 60) as idler:
  ...     for typ, data in idler:
  ...         print(typ, data)
  ...
  EXISTS [b'1']
  RECENT [b'1']
  ```

  **Idler.burst(*interval=0.1*)**
    *interval* 초([`int`](../builtins/functions.md#int "int")나 [`float`](../builtins/functions.md#float "float")로 표현) 이내의 간격으로 이어지는 응답 묶음을 산출합니다.

    이 [제너레이터](../glossary.md#term-generator)는 한 번에 한 응답씩 이터레이트 하는 것의 대안으로, 효율적인 일괄 처리를 돕기 위한 것입니다. 다음 응답을, 즉시 사용할 수 있는 모든 후속 응답과 함께 가져옵니다. (예를 들어, 대량 삭제 후의 빠르게 이어지는 `EXPUNGE` 응답들.)

    소켓 연결이 필요합니다. [`IMAP4_stream`](#imaplib.IMAP4_stream "imaplib.IMAP4_stream") 연결에서는 동작하지 않습니다.

    ```pycon
    >>> with M.idle() as idler:
    ...     # get a response and any others following by < 0.1 seconds
    ...     batch = list(idler.burst())
    ...     print(f'processing {len(batch)} responses...')
    ...     print(batch)
    ...
    processing 3 responses...
    [('EXPUNGE', [b'2']), ('EXPUNGE', [b'1']), ('RECENT', [b'0'])]
    ```

    팁

    묶음의 첫 번째 응답을 기다릴 때는 [`IMAP4.idle()`](#imaplib.IMAP4.idle "imaplib.IMAP4.idle")에 전달된 `IDLE` 컨텍스트의 최대 기간이 존중됩니다. 따라서, 만료된 `Idler`는 이 제너레이터가 아무것도 생성하지 않고 즉시 반환하게 합니다. 루프에서 사용하는 호출자는 이를 고려해야 합니다.

  참고

  [`IMAP4.idle()`](#imaplib.IMAP4.idle "imaplib.IMAP4.idle")이 반환하는 이터레이터는 [`with`](../reference/compound_stmts.md#with) 문 안에서만 사용할 수 있습니다. 그 컨텍스트 전이나 후에는, 요청하지 않은(unsolicited) 응답이 명령이 완료될 때마다 내부적으로 수집되며, [`IMAP4.response()`](#imaplib.IMAP4.response "imaplib.IMAP4.response")로 가져올 수 있습니다.

  참고

  `Idler` 클래스 이름과 구조는 내부 인터페이스이며, 변경될 수 있습니다. 호출하는 코드는 컨텍스트 관리, 이터레이션 및 공개 메서드가 안정적으로 유지된다고 의존할 수 있지만, 이 클래스를 서브 클래싱, 인스턴스화, 비교하거나 그 밖의 방법으로 직접 참조해서는 안 됩니다.

  버전 3.14에 추가.

**IMAP4.list(*directory=''*, *pattern='*'*)**
  *directory*에 있는 *pattern*과 일치하는 사서함 이름을 나열합니다. *directory*는 기본적으로 최상위 메일 폴더이며, *pattern*은 기본적으로 모든 것과 일치합니다. 반환된 데이터는 `LIST`의 리스트를 포함합니다.

**IMAP4.login(*user*, *password*)**
  평문 비밀번호를 사용하여 클라이언트를 식별합니다. *password*는 인용됩니다.

**IMAP4.login_cram_md5(*user*, *password*)**
  암호를 보호하기 위해 클라이언트를 식별할 때 `CRAM-MD5` 인증의 사용을 강제합니다. 서버 `CAPABILITY` 응답에 문구 `AUTH=CRAM-MD5`가 포함된 경우에만 작동합니다.

  버전 3.15에서 변경: MD5 지원을 사용할 수 없으면 [`IMAP4.error`](#imaplib.IMAP4.error "imaplib.IMAP4.error")가 발생합니다.

**IMAP4.logout()**
  서버에 대한 연결을 종료합니다. 서버 `BYE` 응답을 반환합니다.

  버전 3.8에서 변경: 이 메서드는 더는 임의의 예외를 조용히 무시하지 않습니다.

**IMAP4.lsub(*directory=''*, *pattern='*'*)**
  directory에 있는 pattern과 일치하는 구독한(subscribed) 사서함 이름을 나열합니다. *directory*는 기본적으로 최상위 디렉터리이고 *pattern*은 기본적으로 모든 사서함과 일치합니다. 반환된 데이터는 메시지 부분 봉투와 데이터의 튜플입니다.

**IMAP4.myrights(*mailbox*)**
  mailbox에 대한 현재 사용자의 ACL(즉, 사서함에 대해 가진 권한)을 표시합니다.

**IMAP4.namespace()**
  [**RFC 2342**](https://datatracker.ietf.org/doc/html/rfc2342.html)에 정의된 대로 IMAP 이름 공간을 반환합니다.

**IMAP4.noop()**
  서버에 `NOOP`을 보냅니다.

**IMAP4.open(*host*, *port*, *timeout=None*)**
  *host*의 *port*로 소켓을 엽니다. 선택적 *timeout* 매개 변수는 연결 시도에 대한 시간제한을 초로 지정합니다. timeout이 제공되지 않거나 `None`이면, 전역 기본 소켓 시간제한이 사용됩니다. 또한 *timeout* 매개 변수가 0으로 설정되면, 비 블로킹 소켓을 만들지 못하도록 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 발생시킴에 유의하십시오. 이 메서드는 [`IMAP4`](#imaplib.IMAP4 "imaplib.IMAP4") 생성자에 의해 묵시적으로 호출됩니다. 이 메서드로 맺어진 연결 객체는 [`IMAP4.read()`](#imaplib.IMAP4.read "imaplib.IMAP4.read"), [`IMAP4.readline()`](#imaplib.IMAP4.readline "imaplib.IMAP4.readline"), [`IMAP4.send()`](#imaplib.IMAP4.send "imaplib.IMAP4.send") 및 [`IMAP4.shutdown()`](#imaplib.IMAP4.shutdown "imaplib.IMAP4.shutdown") 메서드에서 사용됩니다. 이 메서드를 재정의할 수 있습니다.

  인자 `self`, `host`, `port`로 [감사 이벤트](sys.md#auditing) `imaplib.open`을 발생시킵니다.

  버전 3.9에서 변경: *timeout* 매개 변수가 추가되었습니다.

**IMAP4.partial(*message_num*, *message_part*, *start*, *length*)**
  메시지의 잘린 부분을 가져옵니다. 반환된 데이터는 메시지 부분 봉투와 데이터의 튜플입니다.

**IMAP4.proxyauth(*user*)**
  인증을 *user*로 가정합니다. 권한 있는 관리자가 모든 사용자의 사서함으로 프락시 하도록 합니다.

**IMAP4.read(*size*)**
  원격 서버에서 *size* 바이트를 읽습니다. 이 메서드를 재정의할 수 있습니다.

**IMAP4.readline()**
  원격 서버에서 한 줄을 읽습니다. 이 메서드를 재정의할 수 있습니다.

**IMAP4.recent()**
  업데이트를 서버에 요청합니다. 새 메시지가 없으면 반환된 데이터는 `None`이고, 그렇지 않으면 `RECENT` 응답의 값입니다.

**IMAP4.rename(*oldmailbox*, *newmailbox*)**
  이름이 *oldmailbox*인 사서함의 이름을 *newmailbox*로 바꿉니다.

**IMAP4.response(*code*)**
  수신되었다면 응답 *code*에 대한 데이터를 반환합니다, 또는 `None`을 반환합니다. 일반적인 유형 대신, 지정된 코드를 반환합니다.

**IMAP4.search(*charset*, *criterion*[, *...*])**
  일치하는 메시지가 있는지 사서함을 검색합니다. *charset*은 `None`일 수 있으며, 이 경우 서버에 대한 요청에 `CHARSET`이 지정되지 않습니다. IMAP 프로토콜은 적어도 하나의 기준을 지정하도록 요구합니다; 서버가 에러를 반환하면 예외가 발생합니다. [`enable()`](#imaplib.IMAP4.enable "imaplib.IMAP4.enable") 명령을 사용하여 `UTF8=ACCEPT` 기능이 활성화되면 *charset*은 `None`이어야 합니다.

  예:

  ```python
  # M은 연결된 IMAP4 인스턴스입니다...
  typ, msgnums = M.search(None, 'FROM', '"LDJ"')

  # 또는:
  typ, msgnums = M.search(None, '(FROM "LDJ")')
  ```

**IMAP4.select(*mailbox='INBOX'*, *readonly=False*)**
  사서함을 선택합니다. 반환된 데이터는 *mailbox*에 있는 메시지 수입니다 (`EXISTS` 응답). 기본 *mailbox*는 `'INBOX'`입니다. *readonly* 플래그가 설정되면, 사서함을 수정할 수 없습니다.

**IMAP4.send(*data*)**
  `data`를 원격 서버로 보냅니다. 이 메서드를 재정의할 수 있습니다.

  인자 `self`, `data`로 [감사 이벤트](sys.md#auditing) `imaplib.send`를 발생시킵니다.

**IMAP4.setacl(*mailbox*, *who*, *what*)**
  *mailbox*에 대한 `ACL`을 설정합니다. 이 메서드는 비표준이지만, `Cyrus` 서버에서 지원됩니다.

**IMAP4.setannotation(*mailbox*, *entry*, *attribute*[, *...*])**
  *mailbox*에 대한 `ANNOTATION`을 설정합니다. 이 메서드는 비표준이지만, `Cyrus` 서버에서 지원됩니다.

**IMAP4.setquota(*root*, *limits*)**
  `quota` *root*의 자원 *한도(limits)*를 설정합니다. 이 메서드는 rfc2087에 정의된 IMAP4 QUOTA 확장의 일부입니다.

**IMAP4.shutdown()**
  `open`에서 맺은 연결을 닫습니다. 이 메서드는 [`IMAP4.logout()`](#imaplib.IMAP4.logout "imaplib.IMAP4.logout")에 의해 묵시적으로 호출됩니다. 이 메서드를 재정의할 수 있습니다.

**IMAP4.socket()**
  서버에 연결하는 데 사용된 소켓 인스턴스를 반환합니다.

**IMAP4.sort(*sort_criteria*, *charset*, *search_criterion*[, *...*])**
  `sort` 명령은 결과에 대한 정렬이 추가된 `search`의 변형입니다. 반환된 데이터는 일치하는 메시지 번호의 공백으로 구분된 목록을 포함합니다.

  sort에는 *search_criterion* 인자 앞에 두 개의 인자가 있습니다; *sort_criteria*의 괄호로 묶은 목록과 검색 *charset*. `search`와 달리, 검색 *charset* 인자는 필수임에 유의하십시오. `uid search`가 `search`에 해당하는 방식으로 `sort`에 해당하는 `uid sort` 명령도 있습니다. `sort` 명령은 먼저 검색 기준의 문자열 해석을 위해 charset 인자를 사용하여 주어진 검색 기준과 일치하는 메시지를 사서함에서 검색합니다. 그런 다음 일치하는 메시지 수를 반환합니다.

  이것은 `IMAP4rev1` 확장 명령입니다.

**IMAP4.starttls(*ssl_context=None*)**
  `STARTTLS` 명령을 보냅니다. *ssl_context* 인자는 선택적이며 [`ssl.SSLContext`](ssl.md#ssl.SSLContext "ssl.SSLContext") 객체여야 합니다. IMAP 연결의 암호화를 활성화합니다. 모범 사례는 [보안 고려 사항](ssl.md#ssl-security)을 읽으십시오.

  참고

  기본 *ssl_context*에서는, 연결이 암호화되지만 서버 인증서와 호스트 이름은 검증되지 않습니다. 이들을 검증하려면, [`ssl.create_default_context()`](ssl.md#ssl.create_default_context "ssl.create_default_context")로 만든 컨텍스트를 전달하세요.

  버전 3.2에 추가.

  버전 3.4에서 변경: 이 메서드는 이제 [`ssl.SSLContext.check_hostname`](ssl.md#ssl.SSLContext.check_hostname "ssl.SSLContext.check_hostname")과 *서버 이름 표시(Server Name Indication)*로 호스트명 확인을 지원합니다 ([`ssl.HAS_SNI`](ssl.md#ssl.HAS_SNI "ssl.HAS_SNI")를 참조하십시오).

**IMAP4.status(*mailbox*, *names*)**
  *mailbox*에 대한 명명된 상태 조건(status conditions)을 요청합니다.

**IMAP4.store(*message_set*, *command*, *flag_list*)**
  사서함에 있는 메시지의 플래그 처리를 변경합니다. *command*는 [**RFC 3501**](https://datatracker.ietf.org/doc/html/rfc3501.html)의 섹션 6.4.6에서 “FLAGS”, “+FLAGS” 또는 “-FLAGS” 중 하나로 지정되며, 선택적으로 “.SILENT” 접미사가 붙습니다.

  예를 들어, 모든 메시지에 삭제 플래그를 설정하려면 다음을 수행합니다:

  ```python
  typ, data = M.search(None, 'ALL')
  for num in data[0].split():
     M.store(num, '+FLAGS', '\\Deleted')
  M.expunge()
  ```

  참고

  ‘]’를 포함하는 플래그(예를 들어: “[test]”)를 만드는 것은 [**RFC 3501**](https://datatracker.ietf.org/doc/html/rfc3501.html) (IMAP 프로토콜)을 위반합니다. 하지만, imaplib는 역사적으로 이러한 플래그의 생성을 허용했으며, Gmail과 같은 인기 있는 IMAP 서버는 이러한 플래그를 받아들이고 생성합니다. 이러한 플래그를 만드는 비 파이썬 프로그램도 있습니다. RFC 위반이고 IMAP 클라이언트와 서버는 엄격해야 하지만, imaplib는 이전 버전과의 호환성을 위해 여전히 이러한 플래그를 만들 수 있도록 허용하며, 파이썬 3.6부터는 서버에서 이러한 플래그를 보내면 처리합니다. 이것이 실제 호환성을 개선하기 때문입니다.

**IMAP4.subscribe(*mailbox*)**
  새 사서함을 구독합니다.

**IMAP4.thread(*threading_algorithm*, *charset*, *search_criterion*[, *...*])**
  `thread` 명령은 결과에 대한 스레딩이 추가된 `search`의 변형입니다. 반환된 데이터는 스레드 구성원의 스페이스로 구분된 목록을 포함합니다.

  스레드 구성원은 연속된 부모와 자식을 나타내는 스페이스로 구분된 0개 이상의 메시지 번호로 구성됩니다.

  thread에는 *search_criterion* 인자 앞에 두 개의 인자가 있습니다; *threading_algorithm*과 검색 *charset*. `search`와 달리, 검색 *charset* 인자는 필수임에 유의하십시오. `uid search`가 `search`에 해당하는 방식으로 `thread`에 해당하는 `uid thread` 명령도 있습니다. `thread` 명령은 먼저 검색 기준의 문자열 해석을 위해 *charset* 인자를 사용하여 주어진 검색 기준과 일치하는 메시지를 사서함에서 검색합니다. 그런 다음 지정된 스레딩 알고리즘에 따라 스레드 된 일치 메시지들을 반환합니다.

  이것은 `IMAP4rev1` 확장 명령입니다.

**IMAP4.uid(*command*, *arg*[, *...*])**
  메시지 번호가 아닌 UID로 식별된 메시지들로 명령 인자를 실행합니다. 명령에 적합한 응답을 반환합니다. 최소한 하나의 인자가 제공되어야 합니다; 아무것도 제공하지 않으면, 서버는 에러를 반환하고 예외가 발생합니다.

**IMAP4.unsubscribe(*mailbox*)**
  기존 사서함에서 구독 취소합니다.

**IMAP4.unselect()**
  [`imaplib.IMAP4.unselect()`](#imaplib.IMAP4.unselect "imaplib.IMAP4.unselect")는 선택한 사서함과 관련된 서버 자원을 해제하고 서버를 인증된 상태로 되돌립니다. 이 명령은 현재 선택된 사서함에서 메시지가 영구적으로 제거되지 않는다는 점을 제외하고, [`imaplib.IMAP4.close()`](#imaplib.IMAP4.close "imaplib.IMAP4.close")와 같은 작업을 수행합니다.

  버전 3.9에 추가.

**IMAP4.xatom(*name*[, *...*])**
  `CAPABILITY` 응답에서 서버가 통지한 간단한 확장 명령을 허용합니다.

[`IMAP4`](#imaplib.IMAP4 "imaplib.IMAP4") 인스턴스에는 다음과 같은 어트리뷰트가 정의되어 있습니다:

**IMAP4.capabilities**
  서버가 알린 기능(capability)들의 튜플, 대문자로 표기됩니다.

  연결이 이루어질 때 설정되고, [`login()`](#imaplib.IMAP4.login "imaplib.IMAP4.login"), [`authenticate()`](#imaplib.IMAP4.authenticate "imaplib.IMAP4.authenticate") 또는 [`starttls()`](#imaplib.IMAP4.starttls "imaplib.IMAP4.starttls")가 성공한 후 새로 고쳐집니다. 서버가 연결 상태에 따라 다른 기능을 알릴 수 있기 때문입니다.

  버전 3.14.7에서 변경: [`login()`](#imaplib.IMAP4.login "imaplib.IMAP4.login")과 [`authenticate()`](#imaplib.IMAP4.authenticate "imaplib.IMAP4.authenticate") 후에 새로 고쳐집니다.

**IMAP4.PROTOCOL_VERSION**
  서버의 `CAPABILITY` 응답에서 가장 최근에 지원되는 프로토콜.

**IMAP4.debug**
  디버깅 출력을 제어하기 위한 정숫값. 초기화 값은 모듈 변수 `Debug`에서 취합니다. 3보다 큰 값은 각 명령을 추적합니다.

**IMAP4.utf8_enabled**
  일반적으로 `False`이지만, `UTF8=ACCEPT` 기능에 대해 [`enable()`](#imaplib.IMAP4.enable "imaplib.IMAP4.enable") 명령이 성공적으로 발행되면 `True`로 설정되는 불리언 값.

  버전 3.5에 추가.

**property IMAP4.file**
  하부 소켓과 연결된 내부 [`BufferedReader`](io.md#io.BufferedReader "io.BufferedReader"). 이 프로퍼티는 레거시 목적으로 문서화되었지만 공개 인터페이스의 일부는 아닙니다. 호출자는 변경하기 전에 현재 파일이 닫히도록 할 책임이 있습니다.

  Deprecated since version 3.15, will be removed in version 3.19.

## IMAP4 예

다음은 사서함을 열고 모든 메시지를 가져오고 인쇄하는 최소한의 예(에러 검사는 없습니다)입니다:

```python
import getpass, imaplib

M = imaplib.IMAP4(host='example.org')
M.login(getpass.getuser(), getpass.getpass())
M.select()
typ, data = M.search(None, 'ALL')
for num in data[0].split():
    typ, data = M.fetch(num, '(RFC822)')
    print('Message %s\n%s\n' % (num, data[0][1]))
M.close()
M.logout()
```

참고

`FETCH` 응답은 추가 데이터나 요청하지 않은 데이터를 포함할 수 있으므로 ([**RFC 3501**](https://datatracker.ietf.org/doc/html/rfc3501.html), 섹션 7.4.2를 참조하세요), 프로덕션 코드는 `data[0][1]`에 의존하지 말고 전체 응답을 검사해야 합니다.
