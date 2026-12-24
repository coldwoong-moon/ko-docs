<!-- 원문: https://docs.aiohttp.org/en/stable/glossary.html | aiohttp 3.14.5 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 용어집

**aiodns**
  asyncio용 DNS 리졸버입니다.

  <https://pypi.python.org/pypi/aiodns>

**asyncio**
  코루틴을 사용한 단일 스레드 동시성 코드 작성, 소켓과 그 밖의 리소스에 대한 다중화된 I/O 접근, 네트워크 클라이언트와 서버 실행, 그리고 관련된 다른 기본 요소를 위한 라이브러리입니다.

  [**PEP 3156**](https://peps.python.org/pep-3156/)의 참조 구현입니다

  <https://pypi.python.org/pypi/asyncio/>

**Brotli**
  Brotli는 LZ77 알고리즘의 현대적 변형, 허프만 부호화, 2차 문맥 모델링을 조합해 데이터를 압축하는 범용 무손실 압축 알고리즘으로, 압축률이 현재 사용할 수 있는 최고의 범용 압축 방법들과 비슷합니다. 속도는 deflate와 비슷하지만 더 촘촘하게 압축합니다.

  Brotli 압축 데이터 형식의 명세는 [**RFC 7932**](https://datatracker.ietf.org/doc/html/rfc7932.html)에 정의되어 있습니다

  <https://pypi.org/project/Brotli/>

**brotlicffi**
  CFFI 라이브러리로 만든 [Brotli](#term-Brotli)의 대체 구현입니다. 이 구현은 PyPy를 올바르게 지원합니다.

  <https://pypi.org/project/brotlicffi/>

**callable(콜러블)**
  호출할 수 있는 모든 객체입니다. 확인하려면 [`callable()`](../python/builtins/functions.md#callable "(in Python v3.15)")을 사용하세요.

**gunicorn**
  Gunicorn ‘Green Unicorn’은 유닉스용 Python WSGI HTTP 서버입니다.

  <http://gunicorn.org/>

**IDNA**
  애플리케이션의 국제화 도메인 이름(IDNA)은 아랍어, 중국어, 키릴 문자, 타밀어, 히브리어 또는 프랑스어처럼 발음 구별 기호나 합자가 있는 라틴 알파벳 기반 문자 등, 언어별 문자나 알파벳을 전체 또는 일부에 포함하는 인터넷 도메인 이름을 인코딩하기 위한 업계 표준입니다. 이런 문자 체계는 컴퓨터에서 멀티바이트 유니코드로 인코딩됩니다. 국제화 도메인 이름은 퓨니코드(Punycode) 표기를 사용해 ASCII 문자열로 도메인 이름 시스템에 저장됩니다.

**keep-alive**
  응답을 보낸 뒤 연결을 닫지 않고, 같은 소켓으로 다음 요청을 보내기 위해 열어 두는 HTTP 클라이언트와 서버 간의 통신 기법입니다.

  요청마다 연결을 수립하지 않아도 되므로 통신이 빨라집니다.

**nginx**
  Nginx [engine x]는 HTTP 및 리버스 프록시 서버이자 메일 프록시 서버이며, 범용 TCP/UDP 프록시 서버입니다.

  <https://nginx.org/en/>

**percent-encoding(퍼센트 인코딩)**
  URL의 일부가 안전한 문자 범위에 들어맞지 않을 때 URL(Uniform Resource Locator) 안의 정보를 인코딩하는 메커니즘입니다.

**requests**
  현재 Python에서 HTTP 요청을 보내는 데 가장 인기 있는 동기 라이브러리입니다.

  <https://requests.readthedocs.io>

**requoting(리쿼팅)**
  안전하지 않은 기호에 [percent-encoding](#term-percent-encoding)을 적용하고, 퍼센트 인코딩된 안전한 기호는 다시 디코딩하는 것입니다.

  [**RFC 3986**](https://datatracker.ietf.org/doc/html/rfc3986.html)에 따라 허용되는 경로 기호는 다음과 같습니다:

  ```python
  allowed       = unreserved / pct-encoded / sub-delims
                  / ":" / "@" / "/"

  pct-encoded   = "%" HEXDIG HEXDIG

  unreserved    = ALPHA / DIGIT / "-" / "." / "_" / "~"

  sub-delims    = "!" / "$" / "&" / "'" / "(" / ")"
                  / "*" / "+" / "," / ";" / "="
  ```

**resource(리소스)**
  HTTP **경로**를 반영하는 개념으로, 모든 리소스는 *URI*에 대응합니다.

  고유한 이름을 가질 수 있습니다.

  여러 HTTP 메서드에 대한 [route](#term-route)들을 포함합니다.

**route(라우트)**
  [resource](#term-resource)의 일부로, 리소스의 *경로*와 HTTP 메서드를 결합한 것입니다.

**web-handler(웹 핸들러)**
  HTTP 응답을 반환하는 엔드포인트입니다.

**websocket(웹소켓)**
  하나의 TCP 연결에서 전이중 통신 채널을 제공하는 프로토콜입니다. 웹소켓 프로토콜은 IETF가 [**RFC 6455**](https://datatracker.ietf.org/doc/html/rfc6455.html)로 표준화했습니다

**yarl**
  URL 객체를 다루기 위한 라이브러리입니다.

  <https://pypi.python.org/pypi/yarl>

## 환경 변수

**AIOHTTP_NO_EXTENSIONS**
  소스에서 빌드할 때 비어 있지 않은 값으로 설정하면 C 확장으로 작성된 속도 향상 기능 없이 aiohttp를 빌드합니다. 이 옵션은 주로 디버깅에 유용합니다.

**AIOHTTP_USE_SYSTEM_DEPS**
  소스에서 빌드할 때 비어 있지 않은 값으로 설정하면 함께 제공되는 라이브러리 대신 시스템에 설치된 llhttp를 사용해 aiohttp를 빌드합니다. 이 옵션은 주로 하위 재배포자가 사용하도록 만든 것입니다.

**NETRC**
  설정하면 `~/.netrc` 대신 이 환경 변수가 가리키는 파일에서 HTTP 기본 인증 정보를 읽습니다.

  더 보기

  `.netrc` 문서: <https://www.gnu.org/software/inetutils/manual/html_node/The-_002enetrc-file.html>
