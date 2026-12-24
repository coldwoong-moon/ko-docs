<!-- 원문: https://docs.python.org/3.15/library/urllib.request.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `urllib.request` — URL을 열기 위한 확장 가능한 라이브러리

**소스 코드:** [Lib/urllib/request.py](https://github.com/python/cpython/tree/3.15/Lib/urllib/request.py)

---

`urllib.request` 모듈은 복잡한 세계에서 URL(대부분 HTTP)을 여는 데 도움이 되는 함수와 클래스를 정의합니다. 기본(basic)과 다이제스트 인증, 리디렉션, 쿠키 등을 다룹니다.

더 보기

더 고수준 HTTP 클라이언트 인터페이스로 [Requests 패키지](https://requests.readthedocs.io/en/master/)를 권장합니다.

경고

macOS에서 [`os.fork()`](os.md#os.fork "os.fork")를 사용하는 프로그램에서 이 모듈을 사용하는 것은 안전하지 않습니다. macOS용 [`getproxies()`](#urllib.request.getproxies "urllib.request.getproxies") 구현이 고수준 시스템 API를 사용하기 때문입니다. 이 문제를 피하려면 환경 변수 `no_proxy`를 `*`로 설정하세요 (예를 들어 `os.environ["no_proxy"] = "*"`).

[가용성](intro.md#availability): not WASI.

이 모듈은 웹어셈블리에서 작동하지 않거나 제공되지 않습니다. 자세한 내용은 [웹어셈블리 플랫폼](intro.md#wasm-availability)을 참조하세요.

`urllib.request` 모듈은 다음 함수를 정의합니다:

**urllib.request.urlopen(*url*, *data=None*, [*timeout*, ]*, *context=None*)**
  유효하고, 올바르게 인코딩된 URL을 포함하는 문자열이나 [`Request`](#urllib.request.Request "urllib.request.Request") 객체일 수 있는, *url*을 엽니다.

  *data*는 서버로 전송할 추가 데이터를 지정하는 객체이거나, 그러한 데이터가 필요하지 않으면 `None`이어야 합니다. 자세한 내용은 [`Request`](#urllib.request.Request "urllib.request.Request")를 참조하십시오.

  urllib.request 모듈은 HTTP/1.1을 사용하고 HTTP 요청에 `Connection:close` 헤더를 포함합니다.

  선택적 *timeout* 매개 변수는 연결 시도와 같은 연산을 블로킹하기 위한 시간제한을 초 단위로 지정합니다 (지정하지 않으면 전역 기본 시간제한 설정이 사용됩니다). 이것은 실제로는 HTTP, HTTPS 및 FTP 연결에서만 작동합니다.

  *context*가 지정되면, 다양한 SSL 옵션을 기술하는 [`ssl.SSLContext`](ssl.md#ssl.SSLContext "ssl.SSLContext") 인스턴스이어야 합니다. 자세한 내용은 [`HTTPSConnection`](http.client.md#http.client.HTTPSConnection "http.client.HTTPSConnection")을 참조하십시오.

  이 함수는 항상 [컨텍스트 관리자](../glossary.md#term-context-manager)로 작동할 수 있고 *url*, *headers* 및 *status* 프로퍼티를 가진 객체를 반환합니다. 이러한 프로퍼티에 대한 자세한 내용은 [`urllib.response.addinfourl`](#urllib.response.addinfourl "urllib.response.addinfourl")을 참조하십시오.

  HTTP 및 HTTPS URL의 경우, 이 함수는 약간 수정된 [`http.client.HTTPResponse`](http.client.md#http.client.HTTPResponse "http.client.HTTPResponse") 객체를 반환합니다. 위의 세 가지 새로운 메서드 외에도, msg 어트리뷰트에는 `HTTPResponse` 설명서에 지정된 대로 응답 헤더 대신 [`reason`](http.client.md#http.client.HTTPResponse.reason "http.client.HTTPResponse.reason") 어트리뷰트와 — 서버가 반환한 이유 문구 — 같은 정보가 포함됩니다.

  FTP, 파일 및 데이터 URL의 경우, 이 함수는 [`urllib.response.addinfourl`](#urllib.response.addinfourl "urllib.response.addinfourl") 객체를 반환합니다.

  프로토콜 에러 시 [`URLError`](urllib.error.md#urllib.error.URLError "urllib.error.URLError")를 발생시킵니다.

  HTTP 응답을 읽거나 구문 분석하는 동안 발생한 예외는 [`URLError`](urllib.error.md#urllib.error.URLError "urllib.error.URLError")로 감싸지 않고 그대로 전파됩니다. 여기에는 잘못된 형식의 상태 줄에 대한 [`BadStatusLine`](http.client.md#http.client.BadStatusLine "http.client.BadStatusLine")과 같은 [`http.client.HTTPException`](http.client.md#http.client.HTTPException "http.client.HTTPException")의 서브 클래스와, 서버가 *timeout* 초 이내에 응답하지 않는 경우의 [`TimeoutError`](../builtins/exceptions.md#TimeoutError "TimeoutError")나 서버가 응답을 보내지 않고 연결을 닫는 경우의 [`RemoteDisconnected`](http.client.md#http.client.RemoteDisconnected "http.client.RemoteDisconnected")와 같은 [`OSError`](../builtins/exceptions.md#OSError "OSError")의 서브 클래스가 포함됩니다. *url*이 유효한 URL이 아니면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다.

  아무런 처리기도 요청을 처리하지 않으면 `None`이 반환될 수 있습니다 (기본 설치된 전역 [`OpenerDirector`](#urllib.request.OpenerDirector "urllib.request.OpenerDirector")는 [`UnknownHandler`](#urllib.request.UnknownHandler "urllib.request.UnknownHandler")를 사용하여 이러한 상황이 발생하지 않도록 합니다).

  또한, 프락시 설정이 감지되면 (예를 들어, `http_proxy`와 같은 `*_proxy` 환경 변수가 설정될 때), [`ProxyHandler`](#urllib.request.ProxyHandler "urllib.request.ProxyHandler")가 기본적으로 설치되어 프락시를 통해 요청이 처리되도록 합니다.

  파이썬 2.6 및 이전 버전의 레거시 `urllib.urlopen` 함수는 중단되었습니다; [`urllib.request.urlopen()`](#urllib.request.urlopen "urllib.request.urlopen")는 이전 `urllib2.urlopen`에 해당합니다. 딕셔너리 매개 변수를 `urllib.urlopen`에 전달하여 수행되었던 프락시 처리는 [`ProxyHandler`](#urllib.request.ProxyHandler "urllib.request.ProxyHandler") 객체를 사용하여 얻을 수 있습니다.

  기본 오프너는 요청 객체에서 취한 인자 `fullurl`, `data`, `headers`, `method`로 [감사 이벤트](sys.md#auditing) `urllib.Request`를 발생시킵니다.

  버전 3.2에서 변경: *cafile*과 *capath*가 추가되었습니다.

  가능하다면 (즉, [`ssl.HAS_SNI`](ssl.md#ssl.HAS_SNI "ssl.HAS_SNI")가 참이라면) HTTPS 가상 호스트가 지원됩니다.

  *data*는 이터러블 객체일 수 있습니다.

  버전 3.3에서 변경: *cadefault*가 추가되었습니다.

  버전 3.4.3에서 변경: *context*가 추가되었습니다.

  버전 3.10에서 변경: 이제 HTTPS 연결은 *context*가 주어지지 않으면 프로토콜 표시기 `http/1.1`을 담은 ALPN 확장을 보냅니다. 사용자 정의 *context*는 [`set_alpn_protocols()`](ssl.md#ssl.SSLContext.set_alpn_protocols "ssl.SSLContext.set_alpn_protocols")로 ALPN 프로토콜을 설정해야 합니다.

  버전 3.13에서 변경: *cafile*, *capath* 및 *cadefault* 매개변수가 제거되었습니다. 대신 *context* 매개변수를 사용하세요.

**urllib.request.install_opener(*opener*)**
  [`OpenerDirector`](#urllib.request.OpenerDirector "urllib.request.OpenerDirector") 인스턴스를 기본 전역 오프너로 설치합니다. 오프너 설치는 urlopen이 해당 오프너를 사용하도록 하려는 경우에만 필요합니다; 그렇지 않으면 단순히 [`urlopen()`](#urllib.request.urlopen "urllib.request.urlopen") 대신 [`OpenerDirector.open()`](#urllib.request.OpenerDirector.open "urllib.request.OpenerDirector.open")을 호출하십시오. 코드는 실제 `OpenerDirector`를 확인하지 않으며, 적절한 인터페이스를 가진 클래스면 모두 작동합니다.

**urllib.request.build_opener([*handler*, *...*])**
  주어진 순서대로 처리기를 연결하는 [`OpenerDirector`](#urllib.request.OpenerDirector "urllib.request.OpenerDirector") 인스턴스를 반환합니다. *handler*는 [`BaseHandler`](#urllib.request.BaseHandler "urllib.request.BaseHandler")의 인스턴스이거나 `BaseHandler`의 서브 클래스(이 경우 매개 변수 없이 생성자를 호출할 수 있어야 합니다)일 수 있습니다. 다음과 같은 클래스들의 인스턴스는 *handler*에 그들, 그들의 인스턴스 또는 그들의 서브 클래스가 포함되지 않는 한 *handler* 앞에 있습니다: [`ProxyHandler`](#urllib.request.ProxyHandler "urllib.request.ProxyHandler") (프락시 설정이 감지되는 경우), [`UnknownHandler`](#urllib.request.UnknownHandler "urllib.request.UnknownHandler"), [`HTTPHandler`](#urllib.request.HTTPHandler "urllib.request.HTTPHandler"), [`HTTPDefaultErrorHandler`](#urllib.request.HTTPDefaultErrorHandler "urllib.request.HTTPDefaultErrorHandler"), [`HTTPRedirectHandler`](#urllib.request.HTTPRedirectHandler "urllib.request.HTTPRedirectHandler"), [`FTPHandler`](#urllib.request.FTPHandler "urllib.request.FTPHandler"), [`FileHandler`](#urllib.request.FileHandler "urllib.request.FileHandler"), [`HTTPErrorProcessor`](#urllib.request.HTTPErrorProcessor "urllib.request.HTTPErrorProcessor").

  파이썬 설치에 SSL 지원이 있으면 (즉, [`ssl`](ssl.md#module-ssl "ssl: TLS/SSL wrapper for socket objects") 모듈을 임포트 할 수 있으면) [`HTTPSHandler`](#urllib.request.HTTPSHandler "urllib.request.HTTPSHandler")도 추가됩니다.

  [`BaseHandler`](#urllib.request.BaseHandler "urllib.request.BaseHandler") 서브 클래스는 또한 `handler_order` 어트리뷰트를 변경하여 처리기 리스트에서 자신의 위치를 수정할 수 있습니다.

**urllib.request.pathname2url(*path*, *, *add_scheme=False*)**
  주어진 로컬 경로를 `file:` URL로 변환합니다. 이 함수는 경로를 인코딩하기 위해 [`quote()`](urllib.parse.md#urllib.parse.quote "urllib.parse.quote") 함수를 사용합니다.

  *add_scheme*이 거짓(기본값)이면, 반환 값에서 `file:` 스킴 접두사가 생략됩니다. 완전한 URL을 반환하려면 *add_scheme*을 참으로 설정하세요.

  이 예는 윈도우에서 함수를 사용하는 것을 보여줍니다:

  ```python
  >>> from urllib.request import pathname2url
  >>> path = 'C:\\Program Files'
  >>> pathname2url(path, add_scheme=True)
  'file:///C:/Program%20Files'
  ```

  버전 3.14에서 변경: 윈도우 드라이브 문자가 더 이상 대문자로 변환되지 않으며, 드라이브 문자 뒤에 오지 않는 `:` 문자가 윈도우에서 더 이상 [`OSError`](../builtins/exceptions.md#OSError "OSError") 예외를 발생시키지 않습니다.

  버전 3.14에서 변경: 슬래시로 시작하는 경로는 권한(authority) 섹션이 있는 URL로 변환됩니다. 예를 들어, 경로 `/etc/hosts`는 URL `///etc/hosts`로 변환됩니다.

  버전 3.14에서 변경: *add_scheme* 매개변수가 추가되었습니다.

**urllib.request.url2pathname(*url*, *, *require_scheme=False*, *resolve_host=False*)**
  주어진 `file:` URL을 로컬 경로로 변환합니다. 이 함수는 URL을 디코딩하기 위해 [`unquote()`](urllib.parse.md#urllib.parse.unquote "urllib.parse.unquote")를 사용합니다.

  *require_scheme*이 거짓(기본값)이면, 주어진 값에서 `file:` 스킴 접두사를 생략해야 합니다. *require_scheme*이 참으로 설정되면, 주어진 값은 접두사를 포함해야 합니다. 그렇지 않으면 [`URLError`](urllib.error.md#urllib.error.URLError "urllib.error.URLError")가 발생합니다.

  URL 권한은 비어 있거나, `localhost`이거나, 로컬 호스트 이름이면 버려집니다. 그렇지 않고 *resolve_host*가 참으로 설정되면, 권한은 [`socket.gethostbyname()`](socket.md#socket.gethostbyname "socket.gethostbyname")을 사용하여 결정되고 로컬 IP 주소와 일치하면 버려집니다 ([**RFC 8089 §3**](https://datatracker.ietf.org/doc/html/rfc8089.html#section-3)에 따라). 권한이 여전히 처리되지 않으면, 윈도우에서는 UNC 경로가 반환되고, 다른 플랫폼에서는 [`URLError`](urllib.error.md#urllib.error.URLError "urllib.error.URLError")가 발생합니다.

  이 예는 윈도우에서 함수를 사용하는 것을 보여줍니다:

  ```python
  >>> from urllib.request import url2pathname
  >>> url = 'file:///C:/Program%20Files'
  >>> url2pathname(url, require_scheme=True)
  'C:\\Program Files'
  ```

  버전 3.14에서 변경: 윈도우 드라이브 문자가 더 이상 대문자로 변환되지 않으며, 드라이브 문자 뒤에 오지 않는 `:` 문자가 윈도우에서 더 이상 [`OSError`](../builtins/exceptions.md#OSError "OSError") 예외를 발생시키지 않습니다.

  버전 3.14에서 변경: URL 권한은 로컬 호스트 이름과 일치하면 버려집니다. 그렇지 않고 권한이 비어 있지도 `localhost`도 아니면, 윈도우에서는 (이전과 같이) UNC 경로가 반환되고, 다른 플랫폼에서는 [`URLError`](urllib.error.md#urllib.error.URLError "urllib.error.URLError")가 발생합니다.

  버전 3.14에서 변경: URL 쿼리와 프래그먼트 구성 요소가 있으면 버려집니다.

  버전 3.14에서 변경: *require_scheme*과 *resolve_host* 매개변수가 추가되었습니다.

**urllib.request.getproxies()**
  이 도우미 함수는 스킴에서 프락시 서버 URL로 매핑하는 딕셔너리를 반환합니다. 먼저 모든 운영 체제에서 대소 문자를 구분하지 않는 방식으로 `<scheme>_proxy`라는 변수를 환경에서 스캔하고, 찾을 수 없으면 macOS의 시스템 구성과 윈도우의 윈도우 시스템 레지스트리에서 프락시 정보를 찾습니다. 소문자와 대문자 환경 변수가 모두 존재하면 (그리고 다른 값을 가지면), 소문자가 선호됩니다.

  참고

  일반적으로 스크립트가 CGI 환경에서 실행 중임을 나타내는 환경 변수 `REQUEST_METHOD`가 설정되면, 환경 변수 `HTTP_PROXY`(대문자 `_PROXY`)는 무시됩니다. 이 변수는 “Proxy:” HTTP 헤더를 사용하여 클라이언트가 주입할 수 있기 때문입니다. CGI 환경에서 HTTP 프락시를 사용해야 하면, `ProxyHandler`를 명시적으로 사용하거나 변수 이름이 소문자(또는 적어도 `_proxy` 접미사)가 되도록 하십시오.

다음과 같은 클래스가 제공됩니다:

**class urllib.request.Request(*url*, *data=None*, *headers={}*, *origin_req_host=None*, *unverifiable=False*, *method=None*)**
  이 클래스는 URL 요청의 추상화입니다.

  *url*은 유효하고 올바르게 인코딩된 URL을 포함하는 문자열이어야 합니다.

  *data*는 서버로 전송할 추가 데이터를 지정하는 객체이거나, 그러한 데이터가 필요하지 않으면 `None`이어야 합니다. 현재 HTTP 요청은 *data*를 사용하는 유일한 요청입니다. 지원되는 객체 형에는 바이트열, 파일류 객체 및 바이트열류 객체의 이터러블이 포함됩니다. `Content-Length`와 `Transfer-Encoding` 헤더 필드가 모두 제공되지 않으면, [`HTTPHandler`](#urllib.request.HTTPHandler "urllib.request.HTTPHandler")는 *data*의 형에 따라 이러한 헤더를 설정합니다. `Content-Length`는 바이트열 객체를 보내는 데 사용되는 반면, [**RFC 7230**](https://datatracker.ietf.org/doc/html/rfc7230.html), 섹션 3.3.1에 지정된 `Transfer-Encoding: chunked`는 파일과 다른 이터러블을 보내는 데 사용됩니다.

  HTTP POST 요청 메서드의 경우, *data*는 표준 *application/x-www-form-urlencoded* 형식의 버퍼여야 합니다. [`urllib.parse.urlencode()`](urllib.parse.md#urllib.parse.urlencode "urllib.parse.urlencode") 함수는 매핑이나 2-튜플의 시퀀스를 취하고 이 형식의 ASCII 문자열을 반환합니다. *data* 매개 변수로 사용되기 전에 바이트열로 인코딩되어야 합니다.

  *headers*는 딕셔너리이어야 하며, 각 키와 값을 인자로 사용하여 [`add_header()`](#urllib.request.Request.add_header "urllib.request.Request.add_header")가 호출된 것처럼 처리됩니다. 이것은 종종 브라우저가 자신을 식별하는 데 사용하는 `User-Agent` 헤더 값을 “스푸핑” 하는 데 사용됩니다 – 일부 HTTP 서버는 스크립트가 아닌 일반 브라우저에서 오는 요청만 허용합니다. 예를 들어, Mozilla Firefox는 자신을 `"Mozilla/5.0 (X11; U; Linux i686) Gecko/20071127 Firefox/2.0.0.11"`로 식별하는 반면, [`urllib`](urllib.md#module-urllib "urllib")의 기본 사용자 에이전트 문자열은 `"Python-urllib/2.6"` (파이썬 2.6에서) 입니다. 모든 헤더 키는 카멜 표기법(camel case)으로 전송됩니다.

  *data* 인자가 있으면 적절한 `Content-Type` 헤더가 포함되어야 합니다. 이 헤더가 제공되지 않고 *data*가 `None`이 아니면, `Content-Type: application/x-www-form-urlencoded`가 기본값으로 추가됩니다.

  다음 두 인자는 제삼자 HTTP 쿠키를 올바르게 처리하는 데에만 관심이 있습니다:

  *origin_req_host*는 [**RFC 2965**](https://datatracker.ietf.org/doc/html/rfc2965.html)에 의해 정의된 대로 오리진 트랜잭션의 요청 호스트여야 합니다. 기본값은 `http.cookiejar.request_host(self)`입니다. 이것은 사용자가 시작한 원래 요청의 호스트 이름이나 IP 주소입니다. 예를 들어, HTML 문서의 이미지에 대한 요청이면, 이미지가 포함된 페이지에 대한 요청의 요청 호스트여야 합니다.

  *unverifiable*은 [**RFC 2965**](https://datatracker.ietf.org/doc/html/rfc2965.html)에서 정의한 대로 요청을 확인할 수 없는지를 표시해야 합니다. 기본값은 `False`입니다. 확인할 수 없는 요청은 사용자에게 URL에 대한 승인 옵션이 없는 요청입니다. 예를 들어, HTML 문서의 이미지에 대한 요청이고, 사용자에게 이미지의 자동 가져오기를 승인할 수 있는 옵션이 없으면, 이것은 참이어야 합니다.

  *method*는 사용될 HTTP 요청 메서드를 나타내는 문자열이어야 합니다 (예를 들어 `'HEAD'`). 제공되면, 해당 값은 [`method`](#urllib.request.Request.method "urllib.request.Request.method") 어트리뷰트에 저장되고 [`get_method()`](#urllib.request.Request.get_method "urllib.request.Request.get_method")에서 사용됩니다. 기본값은 *data*가 `None`이면 `'GET'`이고, 그렇지 않으면 `'POST'`입니다. 서브 클래스는 클래스 자체에서 `method` 어트리뷰트를 설정하여 다른 기본 메서드를 나타낼 수 있습니다.

  참고

  data 객체가 콘텐츠를 두 번 이상 (예를 들어 콘텐츠를 한 번만 생성 할 수 있는 파일이나 이터러블) 전달할 수 없고 요청이 HTTP 리디렉션이나 인증을 위해 재시도되는 경우, 요청이 예상대로 작동하지 않습니다. *data*는 헤더 바로 다음에 HTTP 서버로 전송됩니다. 라이브러리에서 100-continue 예상(expectation)을 지원하지 않습니다.

  버전 3.3에서 변경: [`Request.method`](#urllib.request.Request.method "urllib.request.Request.method") 인자가 Request 클래스에 추가됩니다.

  버전 3.4에서 변경: 클래스 수준에서 기본 [`Request.method`](#urllib.request.Request.method "urllib.request.Request.method")를 지정할 수 있습니다.

  버전 3.6에서 변경: `Content-Length`가 제공되지 않고 *data*가 `None`이나 바이트열 객체가 아닐 때 에러를 발생시키지 앖습니다. 대신 청크 전송 인코딩(chunked transfer encoding)으로 폴백 합니다.

**class urllib.request.OpenerDirector**
  [`OpenerDirector`](#urllib.request.OpenerDirector "urllib.request.OpenerDirector") 클래스는 서로 연결된 [`BaseHandler`](#urllib.request.BaseHandler "urllib.request.BaseHandler")들을 통해 URL을 엽니다. 처리기 연결과 에러 복구를 관리합니다.

**class urllib.request.BaseHandler**
  이것은 등록된 모든 처리기의 베이스 클래스이며 — 간단한 등록 메커니즘만 처리합니다.

**class urllib.request.HTTPDefaultErrorHandler**
  HTTP 에러 응답에 대한 기본 처리기를 정의하는 클래스; 모든 응답은 [`HTTPError`](urllib.error.md#urllib.error.HTTPError "urllib.error.HTTPError") 예외로 바뀝니다.

**class urllib.request.HTTPRedirectHandler**
  리디렉션을 처리하는 클래스.

**class urllib.request.HTTPCookieProcessor(*cookiejar=None*)**
  HTTP 쿠키를 처리하는 클래스.

**class urllib.request.ProxyHandler(*proxies=None*)**
  요청이 프락시를 거치게 합니다. *proxies*가 제공되면, 프로토콜 이름을 프락시 URL로 매핑하는 딕셔너리여야 합니다. 기본값은 환경 변수 `<protocol>_proxy`에서 프락시 목록을 읽는 것입니다. 프락시 환경 변수가 설정되어 있지 않으면, 윈도우 환경에서는 레지스트리의 인터넷 설정 섹션에서 프락시 설정을 가져오고, macOS 환경에서는 프락시 정보를 시스템 구성 프레임워크에서 가져옵니다.

  자동 감지 프락시를 비활성화하려면 빈 딕셔너리를 전달하십시오.

  `no_proxy` 환경 변수를 사용하여 프락시를 통해 도달해서는 안 되는 호스트를 지정할 수 있습니다; 설정되면, 쉼표로 구분된 호스트 이름 접미사의 목록이어야 하며, 선택적으로 `:port`가 추가됩니다, 예를 들어 `cern.ch,ncsa.uiuc.edu,some.host:8080`.

  참고

  변수 `REQUEST_METHOD`가 설정되면 `HTTP_PROXY`는 무시됩니다; [`getproxies()`](#urllib.request.getproxies "urllib.request.getproxies")의 설명서를 참조하십시오.

  *proxies*는 프로토콜마다 최대 하나의 프락시를 담으므로, 각 URL에 대해 프락시를 선택하는 프락시 자동 구성(proxy auto-config, PAC) 파일을 사용할 수 없습니다. PAC 파일을 사용하는 한 가지 방법은 [이 예](#urllib-request-pac)를 참조하세요.

**class urllib.request.HTTPPasswordMgr**
  `(realm, uri) -> (user, password)` 매핑 데이터베이스를 유지합니다.

**class urllib.request.HTTPPasswordMgrWithDefaultRealm**
  `(realm, uri) -> (user, password)` 매핑 데이터베이스를 유지합니다. `None` realm은 포괄(catch-all) 영역으로 간주하며 다른 영역에 맞지 않으면 검색됩니다.

**class urllib.request.HTTPPasswordMgrWithPriorAuth**
  `uri -> is_authenticated` 매핑 데이터베이스도 포함하는 [`HTTPPasswordMgrWithDefaultRealm`](#urllib.request.HTTPPasswordMgrWithDefaultRealm "urllib.request.HTTPPasswordMgrWithDefaultRealm")의 변형. BasicAuth 처리기에서 `401` 응답을 먼저 기다리는 대신 인증 자격 증명을 언제 보낼 것인지 결정하는 데 사용할 수 있습니다.

  버전 3.5에 추가.

**class urllib.request.AbstractBasicAuthHandler(*password_mgr=None*)**
  이것은 원격 호스트와 프락시 모두에 대한 HTTP 인증을 돕는 믹스인 클래스입니다. *password_mgr*이 주어지면 [`HTTPPasswordMgr`](#urllib.request.HTTPPasswordMgr "urllib.request.HTTPPasswordMgr")과 호환되어야 합니다. 지원해야 하는 인터페이스에 대한 정보는 [HTTPPasswordMgr 객체](#http-password-mgr) 절을 참조하세요. *passwd_mgr*이 `is_authenticated`와 `update_authenticated` 메서드도 제공하면 ([HTTPPasswordMgrWithPriorAuth 객체](#http-password-mgr-with-prior-auth)를 참조하세요), 처리기는 주어진 URI에 대한 `is_authenticated` 결과를 사용하여 요청과 함께 인증 자격 증명을 보낼지를 결정합니다. URI에 대해 `is_authenticated`가 `True`를 반환하면, 자격 증명이 전송됩니다. `is_authenticated`가 `False`면, 자격 증명이 전송되지 않으며, 그런 다음 `401` 응답이 수신되면 인증 자격 증명과 함께 요청이 다시 전송됩니다. 인증이 성공하면, `update_authenticated`를 호출하여 URI에 대해 `is_authenticated`를 `True`로 설정합니다. 그래서 URI 자체나 그 아래의 모든 경로에 대한 이후 요청에는 인증 자격 증명이 자동으로 포함됩니다.

  버전 3.5에 추가: `is_authenticated` 지원이 추가되었습니다.

**class urllib.request.HTTPBasicAuthHandler(*password_mgr=None*)**
  원격 호스트와의 인증을 처리합니다. *password_mgr*이 주어지면 [`HTTPPasswordMgr`](#urllib.request.HTTPPasswordMgr "urllib.request.HTTPPasswordMgr") 과 호환되는 것이어야 합니다; 지원해야 하는 인터페이스에 대한 정보는 섹션 [HTTPPasswordMgr 객체](#http-password-mgr)를 참조하십시오. 잘못된 인증 스킴(Authentication scheme)을 제시하면 HTTPBasicAuthHandler 가 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 발생시킵니다.

**class urllib.request.ProxyBasicAuthHandler(*password_mgr=None*)**
  프락시와의 인증을 처리합니다. *password_mgr*이 주어지면 [`HTTPPasswordMgr`](#urllib.request.HTTPPasswordMgr "urllib.request.HTTPPasswordMgr") 과 호환되는 것이어야 합니다; 지원해야 하는 인터페이스에 대한 정보는 섹션 [HTTPPasswordMgr 객체](#http-password-mgr)를 참조하십시오.

**class urllib.request.AbstractDigestAuthHandler(*password_mgr=None*)**
  원격 호스트와 프락시 모두에서 HTTP 인증을 돕는 믹스인 클래스입니다. *password_mgr*이 주어지면 [`HTTPPasswordMgr`](#urllib.request.HTTPPasswordMgr "urllib.request.HTTPPasswordMgr") 과 호환되는 것이어야 합니다; 지원해야 하는 인터페이스에 대한 정보는 섹션 [HTTPPasswordMgr 객체](#http-password-mgr)를 참조하십시오.

  버전 3.14에서 변경: HTTP 다이제스트 인증 알고리즘 `SHA-256`에 대한 지원이 추가되었습니다.

**class urllib.request.HTTPDigestAuthHandler(*password_mgr=None*)**
  원격 호스트와의 인증을 처리합니다. *password_mgr*이 주어지면 [`HTTPPasswordMgr`](#urllib.request.HTTPPasswordMgr "urllib.request.HTTPPasswordMgr") 과 호환되는 것이어야 합니다; 지원해야 하는 인터페이스에 대한 정보는 섹션 [HTTPPasswordMgr 객체](#http-password-mgr)를 참조하십시오. 다이제스트 인증 처리기와 기본 인증 처리기가 모두 추가되면, 다이제스트 인증이 항상 먼저 시도됩니다. 다이제스트 인증이 다시 40x 응답을 반환하면, 기본 인증 처리기로 보내 처리됩니다. 이 처리기 메서드는 Digest나 Basic 이외의 인증 스킴(authentication scheme)이 제공될 때 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 발생시킵니다.

  버전 3.3에서 변경: 지원되지 않는 인증 스킴에 대해 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 발생시킵니다.

**class urllib.request.ProxyDigestAuthHandler(*password_mgr=None*)**
  프락시와의 인증을 처리합니다. *password_mgr*이 주어지면 [`HTTPPasswordMgr`](#urllib.request.HTTPPasswordMgr "urllib.request.HTTPPasswordMgr") 과 호환되는 것이어야 합니다; 지원해야 하는 인터페이스에 대한 정보는 섹션 [HTTPPasswordMgr 객체](#http-password-mgr)를 참조하십시오.

**class urllib.request.HTTPHandler**
  HTTP URL 열기를 처리하는 클래스.

**class urllib.request.HTTPSHandler(*debuglevel=0*, *context=None*, *check_hostname=None*)**
  HTTPS URL 열기를 처리하는 클래스. *context*와 *check_hostname*은 [`http.client.HTTPSConnection`](http.client.md#http.client.HTTPSConnection "http.client.HTTPSConnection")과 같은 의미입니다.

  버전 3.2에서 변경: *context*와 *check_hostname*이 추가되었습니다.

**class urllib.request.FileHandler**
  로컬 파일을 엽니다.

**class urllib.request.DataHandler**
  데이터 URL을 엽니다.

  버전 3.4에 추가.

**class urllib.request.FTPHandler**
  FTP URL을 엽니다.

**class urllib.request.CacheFTPHandler**
  지연 시간을 최소화하기 위해 열린 FTP 연결의 캐시를 유지하면서, FTP URL을 엽니다.

**class urllib.request.UnknownHandler**
  알 수 없는 URL을 처리하기 위한 포괄적인(catch-all) 클래스.

**class urllib.request.HTTPErrorProcessor**
  HTTP 에러 응답을 처리합니다.

## Request 객체

다음 메서드는 [`Request`](#urllib.request.Request "urllib.request.Request")의 공용 인터페이스를 설명하므로, 서브 클래스에서 모두 재정의될 수 있습니다. 또한 클라이언트가 구문 분석된 요청을 검사하는 데 사용할 수 있는 몇 가지 공용 어트리뷰트를 정의합니다.

**Request.full_url**
  생성자에 전달된 원래 URL.

  버전 3.4에서 변경.

  Request.full_url은 setter, getter 및 deleter가 있는 프로퍼티입니다. [`full_url`](#urllib.request.Request.full_url "urllib.request.Request.full_url")을 읽으면 프래그먼트가 있는 원래 요청 URL을 반환합니다 (있다면).

**Request.type**
  URI 스킴.

**Request.host**
  URI 주체(authority), 일반적으로 호스트이지만 콜론으로 구분된 포트를 포함할 수도 있습니다.

**Request.origin_req_host**
  포트가 없는, 요청의 원래 호스트.

**Request.selector**
  URI 경로. [`Request`](#urllib.request.Request "urllib.request.Request")가 프락시를 사용하면, selector는 프락시로 전달되는 전체 URL이 됩니다.

**Request.data**
  요청의 엔티티 바디, 또는 지정되지 않으면 `None`.

  버전 3.4에서 변경: [`Request.data`](#urllib.request.Request.data "urllib.request.Request.data")의 값을 변경하면 이제 “Content-Length” 헤더가 이전에 설정되거나 계산되었다면 삭제됩니다.

**Request.unverifiable**
  불리언, [**RFC 2965**](https://datatracker.ietf.org/doc/html/rfc2965.html)에서 정의한 대로 요청을 확인할 수 없는지를 나타냅니다.

**Request.method**
  사용할 HTTP 요청 메서드. 기본적으로 값은 [`None`](../builtins/constants.md#None "None")입니다. 이는 [`get_method()`](#urllib.request.Request.get_method "urllib.request.Request.get_method")가 사용될 메서드의 일반적인 계산을 수행함을 뜻합니다. [`Request`](#urllib.request.Request "urllib.request.Request") 서브 클래스의 클래스 수준에서 값을 설정해서 기본값을 제공하거나, *method* 인자를 통해 `Request` 생성자에 값을 전달하여 값을 설정할 수 있습니다 (그래서 `get_method()`의 기본 계산을 무시합니다).

  버전 3.3에 추가.

  버전 3.4에서 변경: 서브 클래스에서 이제 기본값을 설정할 수 있습니다; 이전에는 생성자 인자를 통해서만 설정할 수 있었습니다.

**Request.get_method()**
  HTTP 요청 메서드를 나타내는 문자열을 반환합니다. [`Request.method`](#urllib.request.Request.method "urllib.request.Request.method")가 `None`이 아니면, 그 값을 반환하고, 그렇지 않으면 [`Request.data`](#urllib.request.Request.data "urllib.request.Request.data")가 `None`이면 `'GET'`을 반환하거나 그렇지 않으면 `'POST'`를 반환합니다. 이것은 HTTP 요청에만 의미가 있습니다.

  버전 3.3에서 변경: get_method는 이제 [`Request.method`](#urllib.request.Request.method "urllib.request.Request.method")의 값을 조사합니다.

**Request.add_header(*key*, *val*)**
  요청에 다른 헤더를 추가합니다. 헤더는 현재 HTTP 처리기를 제외한 모든 처리기에서 무시되며, HTTP 처리기에서는 서버로 전송되는 헤더 리스트에 추가됩니다. 같은 이름을 가진 헤더를 두 개 이상 가질 수 없으며, *key*가 충돌하는 경우 후속 호출은 이전 호출을 덮어씁니다. 현재, 두 번 이상 사용될 때 의미가 있는 모든 헤더는 하나의 헤더만 사용하여 같은 기능을 얻는 (헤더 별) 방식을 가지므로 HTTP 기능의 손실은 없습니다. 이 메서드로 추가된 헤더는 리디렉션 된 요청에도 추가됨에 유의하십시오.

**Request.add_unredirected_header(*key*, *header*)**
  리디렉션 된 요청에 추가되지 않을 헤더를 추가합니다.

**Request.has_header(*header*)**
  인스턴스에 명명된 헤더가 있는지를 반환합니다 (일반과 리디렉션되지 않는 것을 모두 확인합니다).

**Request.remove_header(*header*)**
  요청 인스턴스에서 명명된 헤더를 제거합니다 (일반과 리디렉션되지 않은 헤더 모두).

  버전 3.4에 추가.

**Request.get_full_url()**
  생성자에 제공된 URL을 반환합니다.

  버전 3.4에서 변경.

  [`Request.full_url`](#urllib.request.Request.full_url "urllib.request.Request.full_url")을 반환합니다

**Request.set_proxy(*host*, *type*)**
  프락시 서버에 연결하여 요청을 준비합니다. *host*와 *type*은 인스턴스의 것을 대체하고, 인스턴스의 selector는 생성자에 제공된 원래 URL이 됩니다.

**Request.get_header(*header_name*, *default=None*)**
  지정된 헤더의 값을 반환합니다. 헤더가 없으면, default 값을 반환합니다.

**Request.header_items()**
  요청 헤더의 튜플 (header_name, header_value) 리스트를 반환합니다.

버전 3.4에서 변경: 3.3부터 폐지된 add_data, has_data, get_data, get_type, get_host, get_selector, get_origin_req_host 및 is_unverifiable 요청 메서드가 제거되었습니다.

## OpenerDirector 객체

[`OpenerDirector`](#urllib.request.OpenerDirector "urllib.request.OpenerDirector") 인스턴스에는 다음과 같은 메서드가 있습니다:

**OpenerDirector.add_handler(*handler*)**
  *handler*는 [`BaseHandler`](#urllib.request.BaseHandler "urllib.request.BaseHandler")의 인스턴스여야 합니다. 다음 메서드가 검색되어, 가능한 체인에 추가됩니다 (HTTP 에러는 특별한 경우임에 유의하십시오). 다음에서 *protocol*은 처리할 실제 프로토콜로 바꿔야 합니다, 예를 들어 `http_response()`는 HTTP 프로토콜 응답 처리기입니다. 또한 *type*은 실제 HTTP 코드로 대체해야 합니다, 예를 들어 `http_error_404()`는 HTTP 404 에러를 처리합니다.

  - `<protocol>_open()` — 처리기가 *protocol* URL을 여는 방법을 알고 있음을 알립니다.

    자세한 정보는 [`BaseHandler.<protocol>_open()`](#protocol-open)을 참조하십시오.
  - `http_error_<type>()` — 처리기가 HTTP 에러 코드 *type*을 갖는 HTTP 에러를 처리하는 방법을 알고 있음을 알립니다.

    자세한 정보는 [`BaseHandler.http_error_<nnn>()`](#http-error-nnn)을 참조하십시오.
  - `<protocol>_error()` — 처리기가 (`http`가 아닌) *protocol*의 에러를 처리하는 방법을 알고 있음을 알립니다.
  - `<protocol>_request()` — 처리기가 *protocol* 요청을 전처리(pre-process)하는 방법을 알고 있음을 알립니다.

    자세한 정보는 [`BaseHandler.<protocol>_request()`](#protocol-request)를 참조하십시오.
  - `<protocol>_response()` — 처리기가 *protocol* 응답을 후처리(post-process)하는 방법을 알고 있음을 알립니다.

    자세한 정보는 [`BaseHandler.<protocol>_response()`](#protocol-response)를 참조하십시오.

**OpenerDirector.open(*url*, *data=None*[, *timeout*])**
  주어진 *url*(요청 객체나 문자열일 수 있습니다)을 열고, 선택적으로 주어진 *data*를 전달합니다. 인자, 반환 값 및 발생하는 예외는 [`urlopen()`](#urllib.request.urlopen "urllib.request.urlopen")과 같습니다 (단순히 현재 설치된 전역 [`OpenerDirector`](#urllib.request.OpenerDirector "urllib.request.OpenerDirector")의 [`open()`](../builtins/functions.md#open "open") 메서드를 호출합니다). 선택적 *timeout* 매개 변수는 연결 시도와 같은 연산을 블로킹하기 위한 시간제한을 초 단위로 지정합니다 (지정하지 않으면 전역 기본 시간제한 설정이 사용됩니다). 시간제한 기능은 실제로는 HTTP, HTTPS 및 FTP 연결에서만 작동합니다.

**OpenerDirector.error(*proto*, args*)**
  주어진 프로토콜의 에러를 처리합니다. 이것은 주어진 프로토콜에 대해 등록된 에러 처리기를 주어진 인자(프로토콜 특정입니다)로 호출합니다. HTTP 프로토콜은 HTTP 응답 코드를 사용하여 특정 에러 처리기를 결정하는 특수한 경우입니다; 처리기 클래스의 `http_error_<type>()` 메서드를 참조하십시오.

  반환 값과 발생하는 예외는 [`urlopen()`](#urllib.request.urlopen "urllib.request.urlopen")과 같습니다.

OpenerDirector 객체는 다음 3단계로 URL을 엽니다:

각 단계에서 이러한 메서드가 호출되는 순서는 처리기 인스턴스를 정렬하여 결정됩니다.

1. `<protocol>_request()`와 같은 이름의 메서드를 가진 모든 처리기가 요청을 전처리하기 위해 해당 메서드가 호출됩니다.
2. `<protocol>_open()`과 같은 이름의 메서드를 가진 처리기가 요청을 처리하기 위해 호출됩니다. 이 단계는 처리기가 [`None`](../builtins/constants.md#None "None")이 아닌 값(즉, 응답)을 반환하거나, 예외(보통 [`URLError`](urllib.error.md#urllib.error.URLError "urllib.error.URLError"))를 발생시킬 때 종료됩니다. 예외 전파가 허용됩니다.

   사실, 위의 알고리즘은 [`default_open()`](#urllib.request.BaseHandler.default_open "urllib.request.BaseHandler.default_open")이라는 메서드를 먼저 시도됩니다. 이러한 모든 메서드가 [`None`](../builtins/constants.md#None "None")을 반환하면, 알고리즘은 `<protocol>_open()`과 같은 이름의 메서드에 대해 반복합니다. 이러한 모든 메서드가 `None`을 반환하면, 알고리즘은 [`unknown_open()`](#urllib.request.BaseHandler.unknown_open "urllib.request.BaseHandler.unknown_open")이라는 메서드에 대해 반복합니다.

   이러한 메서드의 구현은 부모 [`OpenerDirector`](#urllib.request.OpenerDirector "urllib.request.OpenerDirector") 인스턴스의 [`open()`](#urllib.request.OpenerDirector.open "urllib.request.OpenerDirector.open")과 [`error()`](#urllib.request.OpenerDirector.error "urllib.request.OpenerDirector.error") 메서드의 호출을 수반할 수 있음에 유의하십시오.
3. `<protocol>_response()`와 같은 이름의 메서드가 있는 모든 처리기는 응답을 후처리하기 위해 해당 메서드가 호출됩니다.

## BaseHandler 객체

[`BaseHandler`](#urllib.request.BaseHandler "urllib.request.BaseHandler") 객체는 직접적으로 유용한 몇 가지 메서드와 파생 클래스에서 사용하기 위한 다른 메서드를 제공합니다. 다음은 직접 사용하기 위한 것입니다:

**BaseHandler.add_parent(*director*)**
  director를 부모로 추가합니다.

**BaseHandler.close()**
  모든 부모를 제거합니다.

다음 어트리뷰트와 메서드는 [`BaseHandler`](#urllib.request.BaseHandler "urllib.request.BaseHandler")에서 파생된 클래스에서만 사용해야 합니다.

참고

`<protocol>_request()`나 `<protocol>_response()` 메서드를 정의하는 서브 클래스는 `*Processor`라고 이름 붙이는 규칙이 채택되었습니다; 다른 모든 것들의 이름은 `*Handler`입니다.

**BaseHandler.parent**
  다른 프로토콜을 사용하여 열거나 에러를 처리하는 데 사용할 수 있는 유효한 [`OpenerDirector`](#urllib.request.OpenerDirector "urllib.request.OpenerDirector").

**BaseHandler.default_open(*req*)**
  이 메서드는 [`BaseHandler`](#urllib.request.BaseHandler "urllib.request.BaseHandler")에 정의되지 *않았지만*, 서브 클래스가 모든 URL을 포착하려면 이를 정의해야 합니다.

  구현되면 이 메서드는 부모 [`OpenerDirector`](#urllib.request.OpenerDirector "urllib.request.OpenerDirector")에 의해 호출됩니다. `OpenerDirector`의 [`open()`](#urllib.request.OpenerDirector.open "urllib.request.OpenerDirector.open") 메서드의 반환 값에 설명된 대로 파일류 객체를 반환하거나 `None`을 반환해야 합니다. 진짜 예외적인 상황이 발생하지 않는 한 (예를 들어, [`MemoryError`](../builtins/exceptions.md#MemoryError "MemoryError")는 [`URLError`](urllib.error.md#urllib.error.URLError "urllib.error.URLError")로 매핑하지 않아야 합니다), `URLError`를 발생해야 합니다.

  이 메서드는 프로토콜별 open 메서드보다 먼저 호출됩니다.

**BaseHandler.<protocol>_open(req)**
  이 메서드는 [`BaseHandler`](#urllib.request.BaseHandler "urllib.request.BaseHandler") 에 정의되지 *않았지만*, 서브 클래스가 주어진 프로토콜로 URL을 처리하려면 이를 정의해야 합니다.

  정의되면, 이 메서드는 부모 [`OpenerDirector`](#urllib.request.OpenerDirector "urllib.request.OpenerDirector")에 의해 호출됩니다. 반환 값은 [`default_open()`](#urllib.request.BaseHandler.default_open "urllib.request.BaseHandler.default_open")과 같아야 합니다.

**BaseHandler.unknown_open(*req*)**
  이 메서드는 [`BaseHandler`](#urllib.request.BaseHandler "urllib.request.BaseHandler") 에 정의되지 *않았지만*, 서브 클래스는 등록된 특정 처리기가 없는 모든 URL을 잡아서 열려면 이를 정의해야 합니다.

  구현되면, 이 메서드는 [`parent`](#urllib.request.BaseHandler.parent "urllib.request.BaseHandler.parent") [`OpenerDirector`](#urllib.request.OpenerDirector "urllib.request.OpenerDirector")에 의해 호출됩니다. 반환 값은 [`default_open()`](#urllib.request.BaseHandler.default_open "urllib.request.BaseHandler.default_open")과 같아야 합니다.

**BaseHandler.http_error_default(*req*, *fp*, *code*, *msg*, *hdrs*)**
  이 메서드는 [`BaseHandler`](#urllib.request.BaseHandler "urllib.request.BaseHandler") 에 정의되지 *않았지만*, 서브 클래스는 달리 처리되지 않은 HTTP 에러에 대해 포괄적인 처리를 제공하려면 이를 재정의해야 합니다. 에러가 발생하는 [`OpenerDirector`](#urllib.request.OpenerDirector "urllib.request.OpenerDirector")에 의해 자동으로 호출되며, 다른 상황에서는 일반적으로 호출되지 않아야 합니다.

  [`OpenerDirector`](#urllib.request.OpenerDirector "urllib.request.OpenerDirector")는 다섯 개의 위치 인자로 이 메서드를 호출합니다:

  1. [`Request`](#urllib.request.Request "urllib.request.Request") 객체,
  2. HTTP 에러 본문이 있는 파일류 객체,
  3. 정수로 표현한 에러의 세 자리 코드,
  4. 문자열로 표현한 사용자가 볼 수 있는 코드 설명, 그리고
  5. 매핑 객체로 표현한 에러의 헤더.

  반환 값과 발생하는 예외는 [`urlopen()`](#urllib.request.urlopen "urllib.request.urlopen")의 것과 같아야 합니다.

**BaseHandler.http_error_<nnn>(req, fp, code, msg, hdrs)**
  *nnn*은 3자리 HTTP 에러 코드여야 합니다. 이 메서드도 [`BaseHandler`](#urllib.request.BaseHandler "urllib.request.BaseHandler") 에 정의되어 있지 않지만, 존재한다면 코드가 *nnn* 인 HTTP 에러가 발생할 때 서브 클래스의 인스턴스에 대해 호출됩니다.

  특정 HTTP 에러를 처리하려면 서브 클래스가 이 메서드를 재정의해야 합니다.

  인자, 반환 값 및 발생하는 예외는 [`http_error_default()`](#urllib.request.BaseHandler.http_error_default "urllib.request.BaseHandler.http_error_default")와 같아야 합니다.

**BaseHandler.<protocol>_request(req)**
  이 메서드는 [`BaseHandler`](#urllib.request.BaseHandler "urllib.request.BaseHandler") 에 정의되지 *않았지만*, 서브 클래스는 주어진 프로토콜의 요청을 전처리하려면 이를 정의해야 합니다.

  정의되면, 이 메서드는 부모 상위 [`OpenerDirector`](#urllib.request.OpenerDirector "urllib.request.OpenerDirector")에 의해 호출됩니다. *req*는 [`Request`](#urllib.request.Request "urllib.request.Request") 객체가 됩니다. 반환 값은 `Request` 객체여야 합니다.

**BaseHandler.<protocol>_response(req, response)**
  이 메서드는 [`BaseHandler`](#urllib.request.BaseHandler "urllib.request.BaseHandler") 에 정의되지 *않았지만*, 서브 클래스는 주어진 프로토콜의 응답을 후처리하려면 이를 정의해야 합니다.

  정의되면, 이 메서드는 부모 [`OpenerDirector`](#urllib.request.OpenerDirector "urllib.request.OpenerDirector")에 의해 호출됩니다. *req*는 [`Request`](#urllib.request.Request "urllib.request.Request") 객체가 됩니다. *response*는 [`urlopen()`](#urllib.request.urlopen "urllib.request.urlopen")의 반환 값과 같은 인터페이스를 구현하는 객체가 됩니다. 반환 값은 `urlopen()`의 반환 값과 같은 인터페이스를 구현해야 합니다.

## HTTPRedirectHandler 객체

참고

일부 HTTP 리디렉션은 이 모듈의 클라이언트 코드로부터의 액션을 요구합니다. 이 경우, [`HTTPError`](urllib.error.md#urllib.error.HTTPError "urllib.error.HTTPError")가 발생합니다. 다양한 리디렉션 코드의 정확한 의미에 대한 자세한 내용은 [**RFC 2616**](https://datatracker.ietf.org/doc/html/rfc2616.html)을 참조하십시오.

HTTPRedirectHandler 에 HTTP, HTTPS 또는 FTP URL이 아닌 리디렉션 된 URL이 제공되면 보안을 고려하여 [`HTTPError`](urllib.error.md#urllib.error.HTTPError "urllib.error.HTTPError") 예외가 발생했습니다.

**HTTPRedirectHandler.redirect_request(*req*, *fp*, *code*, *msg*, *hdrs*, *newurl*)**
  리디렉션에 대한 응답으로 [`Request`](#urllib.request.Request "urllib.request.Request")나 `None`을 반환합니다. 이것은 서버로부터 리디렉션이 수신될 때 `http_error_30*()` 메서드의 기본 구현에 의해 호출됩니다. 리디렉션이 일어나야 하면, `http_error_30*()`이 *newurl*로 리디렉션을 수행할 수 있도록 새 `Request`를 반환합니다. 그렇지 않으면 다른 처리기가 이 URL을 처리하려고 시도하지 않아야 한다면 [`HTTPError`](urllib.error.md#urllib.error.HTTPError "urllib.error.HTTPError")를 발생시키고, 자신은 할 수 없지만 다른 처리기가 처리할 수 있다면 `None`을 반환합니다.

  참고

  이 메서드의 기본 구현은 [**RFC 2616**](https://datatracker.ietf.org/doc/html/rfc2616.html)을 엄격하게 따르지 않습니다. 즉, `POST` 요청에 대한 301과 302 응답은 사용자의 확인 없이 자동으로 리디렉션 되지 않아야 합니다. 실제로는, 브라우저들이 POST를 `GET`으로 변경하여 이러한 응답의 자동 리디렉션을 허용하며, 기본 구현은 이 동작을 재현합니다.

**HTTPRedirectHandler.http_error_301(*req*, *fp*, *code*, *msg*, *hdrs*)**
  `Location:`이나 `URI:` URL로 리디렉션 합니다. 이 메서드는 HTTP ‘moved permanently(영구적으로 이전했음)’ 응답을 받을 때 부모 [`OpenerDirector`](#urllib.request.OpenerDirector "urllib.request.OpenerDirector")에 의해 호출됩니다.

**HTTPRedirectHandler.http_error_302(*req*, *fp*, *code*, *msg*, *hdrs*)**
  [`http_error_301()`](#urllib.request.HTTPRedirectHandler.http_error_301 "urllib.request.HTTPRedirectHandler.http_error_301")과 같지만, ‘found(발견됨)’ 응답에 대해 호출됩니다.

**HTTPRedirectHandler.http_error_303(*req*, *fp*, *code*, *msg*, *hdrs*)**
  [`http_error_301()`](#urllib.request.HTTPRedirectHandler.http_error_301 "urllib.request.HTTPRedirectHandler.http_error_301")과 같지만, ‘see other(다른 곳을 보세요)’ 응답에 대해 호출됩니다.

**HTTPRedirectHandler.http_error_307(*req*, *fp*, *code*, *msg*, *hdrs*)**
  [`http_error_301()`](#urllib.request.HTTPRedirectHandler.http_error_301 "urllib.request.HTTPRedirectHandler.http_error_301")과 같지만, ‘temporary redirect(임시 리디렉션)’ 응답에 대해 호출됩니다. 요청 메서드를 `POST`에서 `GET`으로 바꾸는 것을 허락하지 않습니다.

**HTTPRedirectHandler.http_error_308(*req*, *fp*, *code*, *msg*, *hdrs*)**
  [`http_error_301()`](#urllib.request.HTTPRedirectHandler.http_error_301 "urllib.request.HTTPRedirectHandler.http_error_301")과 같지만, ‘permanent redirect(영구 리디렉션)’ 응답에 대해 호출됩니다. 요청 메서드를 `POST`에서 `GET`으로 바꾸는 것을 허락하지 않습니다.

  버전 3.11에 추가.

## HTTPCookieProcessor 객체

[`HTTPCookieProcessor`](#urllib.request.HTTPCookieProcessor "urllib.request.HTTPCookieProcessor") 인스턴스에는 하나의 어트리뷰트가 있습니다:

**HTTPCookieProcessor.cookiejar**
  쿠키가 저장되는 [`http.cookiejar.CookieJar`](http.cookiejar.md#http.cookiejar.CookieJar "http.cookiejar.CookieJar").

## ProxyHandler 객체

**ProxyHandler.<protocol>_open(request)**
  [`ProxyHandler`](#urllib.request.ProxyHandler "urllib.request.ProxyHandler")에는 생성자에 지정된 *proxies* 딕셔너리에 프락시가 있는 모든 *protocol*에 대해 `<protocol>_open()` 메서드가 있습니다. 이 메서드는 `request.set_proxy()`를 호출하여 요청이 프락시를 통과하도록 수정하고, 체인에 있는 다음 처리기를 호출하여 실제로 프로토콜을 실행합니다.

## HTTPPasswordMgr 객체

이 메서드는 [`HTTPPasswordMgr`](#urllib.request.HTTPPasswordMgr "urllib.request.HTTPPasswordMgr") 과 [`HTTPPasswordMgrWithDefaultRealm`](#urllib.request.HTTPPasswordMgrWithDefaultRealm "urllib.request.HTTPPasswordMgrWithDefaultRealm") 객체에서 사용 가능합니다.

**HTTPPasswordMgr.add_password(*realm*, *uri*, *user*, *passwd*)**
  *uri*는 단일 URI이거나, URI의 시퀀스일 수 있습니다. *realm*, *user* 및 *passwd*는 문자열이어야 합니다. *realm*에 대한 자격 증명은 등록된 모든 URI와 그 아래의 경로에 적용됩니다. URI에 스킴이 포함되면, 그 자격 증명은 스킴이 같거나 스킴이 없는 인증 URI에만 일치합니다. 스킴이 없는 URI는 모든 스킴의 인증 URI와 일치합니다.

  버전 3.15에서 변경: 이제 스킴이 있는 URI에 대한 인증 자격 증명의 적용 범위가 그 스킴으로 한정됩니다.

**HTTPPasswordMgr.find_user_password(*realm*, *authuri*)**
  주어진 realm과 URI에 대한 사용자/암호를 (있다면) 가져옵니다. 일치하는 사용자/암호가 없으면 이 메서드는 `(None, None)`을 반환합니다.

  [`HTTPPasswordMgrWithDefaultRealm`](#urllib.request.HTTPPasswordMgrWithDefaultRealm "urllib.request.HTTPPasswordMgrWithDefaultRealm") 객체의 경우, 주어진 *realm*에 일치하는 사용자/암호가 없으면 영역 `None`이 검색됩니다.

## HTTPPasswordMgrWithPriorAuth 객체

이 암호 관리자는 [`HTTPPasswordMgrWithDefaultRealm`](#urllib.request.HTTPPasswordMgrWithDefaultRealm "urllib.request.HTTPPasswordMgrWithDefaultRealm")를 확장하여 인증 자격 증명을 항상 보내야 하는 URI를 추적하는 것을 지원합니다.

**HTTPPasswordMgrWithPriorAuth.add_password(*realm*, *uri*, *user*, *passwd*, *is_authenticated=False*)**
  *realm*, *uri*, *user*, *passwd*는 [`HTTPPasswordMgr.add_password()`](#urllib.request.HTTPPasswordMgr.add_password "urllib.request.HTTPPasswordMgr.add_password")와 같습니다. *is_authenticated*는 주어진 URI나 URI 리스트에 대한 `is_authenticated` 플래그의 초깃값을 설정합니다. *is_authenticated*가 `True`로 지정되면, *realm*는 무시됩니다.

**HTTPPasswordMgrWithPriorAuth.find_user_password(*realm*, *authuri*)**
  [`HTTPPasswordMgrWithDefaultRealm`](#urllib.request.HTTPPasswordMgrWithDefaultRealm "urllib.request.HTTPPasswordMgrWithDefaultRealm") 객체와 같습니다

**HTTPPasswordMgrWithPriorAuth.update_authenticated(*self*, *uri*, *is_authenticated=False*)**
  주어진 *uri*나 URI 리스트에 대해 `is_authenticated` 플래그를 갱신합니다.

**HTTPPasswordMgrWithPriorAuth.is_authenticated(*self*, *authuri*)**
  주어진 URI에 대한 `is_authenticated` 플래그의 현재 상태를 반환합니다.

## AbstractBasicAuthHandler 객체

**AbstractBasicAuthHandler.http_error_auth_reqed(*authreq*, *host*, *req*, *headers*)**
  사용자/암호 쌍을 가져오고 요청을 다시 시도하여 인증 요청을 처리합니다. *authreq*는 영역(realm)에 대한 정보가 요청에 포함된 헤더의 이름이어야 하고, *host*는 인증할 URL과 경로를 지정하고, *req*는 (실패한) [`Request`](#urllib.request.Request "urllib.request.Request") 객체여야 하며, *headers*는 에러 헤더여야 합니다.

  *headers*는 [`email.message.Message`](email.compat32-message.md#email.message.Message "email.message.Message")나 [`wsgiref.headers.Headers`](wsgiref.md#wsgiref.headers.Headers "wsgiref.headers.Headers")와 같이, `get_all()` 메서드를 구현하고 대소 문자를 구분하지 않는 조회를 제공하는 매핑류 객체여야 합니다.

  *host*는 권한(예를 들어 `"python.org"`)이거나 권한 구성 요소를 포함하는 URL(예를 들어 `"https://python.org/"`)입니다. 두 경우 모두, 권한은 사용자 정보(userinfo) 구성 요소를 포함해서는 안 됩니다 (그래서, `"python.org"`와 `"python.org:80"`은 괜찮지만, `"joe:password@python.org"`는 그렇지 않습니다).

## HTTPBasicAuthHandler 객체

**HTTPBasicAuthHandler.http_error_401(*req*, *fp*, *code*, *msg*, *hdrs*)**
  가능하다면 인증 정보로 요청을 재시도합니다.

## ProxyBasicAuthHandler 객체

**ProxyBasicAuthHandler.http_error_407(*req*, *fp*, *code*, *msg*, *hdrs*)**
  가능하다면 인증 정보로 요청을 재시도합니다.

## AbstractDigestAuthHandler 객체

**AbstractDigestAuthHandler.http_error_auth_reqed(*authreq*, *host*, *req*, *headers*)**
  *authreq*는 영역(realm)에 대한 정보가 요청에 포함된 헤더의 이름이어야 하고, *host*는 인증할 호스트여야 하고, *req*는 (실패한) [`Request`](#urllib.request.Request "urllib.request.Request") 객체여야 하며, *headers*는 에러 헤더여야 합니다.

  *headers*는 [`email.message.Message`](email.compat32-message.md#email.message.Message "email.message.Message")나 [`wsgiref.headers.Headers`](wsgiref.md#wsgiref.headers.Headers "wsgiref.headers.Headers")와 같이, 대소 문자를 구분하지 않는 조회를 제공하는 매핑류 객체여야 합니다.

## HTTPDigestAuthHandler 객체

**HTTPDigestAuthHandler.http_error_401(*req*, *fp*, *code*, *msg*, *hdrs*)**
  가능하다면 인증 정보로 요청을 재시도합니다.

## ProxyDigestAuthHandler 객체

**ProxyDigestAuthHandler.http_error_407(*req*, *fp*, *code*, *msg*, *hdrs*)**
  가능하다면 인증 정보로 요청을 재시도합니다.

## HTTPHandler 객체

**HTTPHandler.http_open(*req*)**
  HTTP 요청을 보냅니다. `req.data`에 따라 GET이나 POST가 될 수 있습니다.

## HTTPSHandler 객체

**HTTPSHandler.https_open(*req*)**
  HTTPS 요청을 보냅니다. `req.data`에 따라 GET이나 POST가 될 수 있습니다.

## FileHandler 객체

**FileHandler.file_open(*req*)**
  호스트 이름이 없거나, 호스트 이름이 `'localhost'`인 경우 파일을 로컬에서 엽니다.

  버전 3.2에서 변경: 이 메서드는 로컬 호스트 명에만 적용할 수 있습니다. 원격 호스트 이름이 제공되면, [`URLError`](urllib.error.md#urllib.error.URLError "urllib.error.URLError")가 발생합니다.

## DataHandler 객체

**DataHandler.data_open(*req*)**
  데이터 URL을 읽습니다. 이러한 종류의 URL에는 URL 자체에 인코딩된 콘텐츠가 포함됩니다. 데이터 URL 문법은 [**RFC 2397**](https://datatracker.ietf.org/doc/html/rfc2397.html)에 지정되어 있습니다. 이 구현은 base64로 인코딩된 데이터 URL의 공백을 무시하기 때문에 URL은 소스 파일과 관계없이 줄 넘김 될 수 있습니다. 그러나 일부 브라우저가 base64로 인코딩된 데이터 URL 끝에 패딩이 누락된 것에 대해 신경 쓰지 않지만, 이 구현은 이 경우 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 발생시킵니다.

## FTPHandler 객체

**FTPHandler.ftp_open(*req*)**
  *req*가 나타내는 FTP 파일을 엽니다. 사용자 이름과 비밀번호는 URL에서 가져오며, 누락된 값의 기본값은 빈 문자열입니다. 로그인 기본값은 [`ftplib.FTP.login()`](ftplib.md#ftplib.FTP.login "ftplib.FTP.login")을 참조하세요.

## CacheFTPHandler 객체

[`CacheFTPHandler`](#urllib.request.CacheFTPHandler "urllib.request.CacheFTPHandler") 객체는 다음과 같은 추가 메서드가 있는 [`FTPHandler`](#urllib.request.FTPHandler "urllib.request.FTPHandler") 객체입니다:

**CacheFTPHandler.setTimeout(*t*)**
  연결 시간제한을 *t* 초로 설정합니다.

**CacheFTPHandler.setMaxConns(*m*)**
  캐시 된 최대 연결 수를 *m*으로 설정합니다.

## UnknownHandler 객체

**UnknownHandler.unknown_open()**
  [`URLError`](urllib.error.md#urllib.error.URLError "urllib.error.URLError") 예외를 발생시킵니다.

## HTTPErrorProcessor 객체

**HTTPErrorProcessor.http_response(*request*, *response*)**
  HTTP 에러 응답을 처리합니다.

  2xx 상태 코드의 경우, 응답 객체가 즉시 반환됩니다.

  다른 상태 코드의 경우, 이것은 단지 [`OpenerDirector.error()`](#urllib.request.OpenerDirector.error "urllib.request.OpenerDirector.error")를 통해 작업을 `http_error_<type>()` 처리기 메서드로 전달합니다. 다른 처리기가 에러를 처리하지 않으면, 결국 [`HTTPDefaultErrorHandler`](#urllib.request.HTTPDefaultErrorHandler "urllib.request.HTTPDefaultErrorHandler")가 [`HTTPError`](urllib.error.md#urllib.error.HTTPError "urllib.error.HTTPError")를 발생시킵니다.

**HTTPErrorProcessor.https_response(*request*, *response*)**
  HTTPS 에러 응답을 처리합니다.

  동작은 [`http_response()`](#urllib.request.HTTPErrorProcessor.http_response "urllib.request.HTTPErrorProcessor.http_response")와 같습니다.

## 예

아래 예 외에도 [urllib 패키지를 사용하여 인터넷 리소스를 가져오는 방법](../howto/urllib2.md#urllib-howto)에는 더 많은 예가 나와 있습니다.

이 예제는 python.org 메인 페이지를 가져와서 첫 300바이트를 표시합니다:

```python
>>> import urllib.request
>>> with urllib.request.urlopen('https://www.python.org/') as f:
...     # The response may be compressed (for example, 'gzip').
...     print(f.headers.get('Content-Encoding'))
...     data = f.read()
...     if f.headers.get('Content-Encoding') == 'gzip':
...         import gzip
...         data = gzip.decompress(data)
...     print(data[:300].decode('utf-8', errors='replace'))
```

[`urlopen()`](#urllib.request.urlopen "urllib.request.urlopen")이 반환한 응답에 대해 `read()`를 호출하면 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체를 반환한다는 점에 유의하세요. 이것은 `urlopen()`이 HTTP 서버에서 수신한 바이트 스트림의 인코딩을 자동으로 결정할 방법이 없기 때문입니다. 일반적으로, 프로그램은 적절한 인코딩을 결정하거나 추측한 후 반환된 바이트열 객체를 문자열로 디코딩합니다.

다음 HTML 명세 문서 <https://html.spec.whatwg.org/#charset> 은 HTML이나 XML 문서가 인코딩 정보를 지정할 수 있는 다양한 방법을 나열합니다.

추가 정보는 W3C 문서를 참조하세요: <https://www.w3.org/International/questions/qa-html-encoding-declarations>.

python.org 웹 사이트는 메타 태그에 지정된 대로 *utf-8* 인코딩을 사용하므로, 바이트열 객체를 디코딩할 때도 이를 사용합니다:

```python
>>> with urllib.request.urlopen('https://www.python.org/') as f:
...     # Check for compression and decode appropriately.
...     enc = f.headers.get('Content-Encoding')
...     data = f.read()
...     if enc == 'gzip':
...         import gzip
...         data = gzip.decompress(data)
...     print(data[:100].decode('utf-8', errors='replace'))
...
```

[컨텍스트 관리자](../glossary.md#term-context-manager) 방식을 사용하지 않고도 같은 결과를 얻을 수 있습니다:

```python
>>> import urllib.request
>>> f = urllib.request.urlopen('https://www.python.org/')
>>> try:
...     enc = f.headers.get('Content-Encoding')
...     data = f.read()
...     if enc == 'gzip':
...         import gzip
...         data = gzip.decompress(data)
...     print(data[:100].decode('utf-8', errors='replace'))
... finally:
...     f.close()
```

다음 예에서는, CGI의 표준 입력으로 데이터 스트림을 전송하고 반환되는 데이터를 읽습니다. 이 예제는 파이썬 설치가 SSL을 지원할 때만 작동함에 유의하십시오.

```python
>>> import urllib.request
>>> req = urllib.request.Request(url='https://localhost/cgi-bin/test.cgi',
...                       data=b'This data is passed to stdin of the CGI')
>>> with urllib.request.urlopen(req) as f:
...     print(f.read().decode('utf-8'))
...
Got Data: "This data is passed to stdin of the CGI"
```

위 예제에서 사용한 샘플 CGI의 코드는 다음과 같습니다:

```python
#!/usr/bin/env python
import sys
data = sys.stdin.read()
print('Content-type: text/plain\n\nGot Data: "%s"' % data)
```

다음은 [`Request`](#urllib.request.Request "urllib.request.Request")를 사용하여 `PUT` 요청을 수행하는 예입니다:

```python
import urllib.request
DATA = b'some data'
req = urllib.request.Request(url='http://localhost:8080', data=DATA, method='PUT')
with urllib.request.urlopen(req) as f:
    pass
print(f.status)
print(f.reason)
```

기본 HTTP 인증 사용:

```python
import urllib.request
# 기본 HTTP 인증을 지원하는 OpenerDirector를 만듭니다...
auth_handler = urllib.request.HTTPBasicAuthHandler()
auth_handler.add_password(realm='PDQ Application',
                          uri='https://mahler:8092/site-updates.py',
                          user='klem',
                          passwd='kadidd!ehopper')
opener = urllib.request.build_opener(auth_handler)
# ...그리고 urlopen과 함께 사용할 수 있도록 전역으로 설치합니다.
urllib.request.install_opener(opener)
with urllib.request.urlopen('http://www.example.com/login.html') as f:
    print(f.read().decode('utf-8'))
```

[`build_opener()`](#urllib.request.build_opener "urllib.request.build_opener")는 기본적으로 [`ProxyHandler`](#urllib.request.ProxyHandler "urllib.request.ProxyHandler")를 포함하여 많은 처리기를 제공합니다. 기본적으로, `ProxyHandler`는 `<scheme>_proxy`라는 이름의 환경 변수를 사용합니다, 여기서 `<scheme>`은 관련된 URL 스킴입니다. 예를 들어, HTTP 프락시의 URL을 얻기 위해 `http_proxy` 환경 변수를 읽습니다.

이 예는 기본 [`ProxyHandler`](#urllib.request.ProxyHandler "urllib.request.ProxyHandler")를 프로그래밍 방식으로 제공되는 프락시 URL을 사용하는 것으로 대체하고, [`ProxyBasicAuthHandler`](#urllib.request.ProxyBasicAuthHandler "urllib.request.ProxyBasicAuthHandler")로 프락시 인증 지원을 추가합니다.

```python
proxy_handler = urllib.request.ProxyHandler({'http': 'http://www.example.com:3128/'})
proxy_auth_handler = urllib.request.ProxyBasicAuthHandler()
proxy_auth_handler.add_password('realm', 'host', 'username', 'password')

opener = urllib.request.build_opener(proxy_handler, proxy_auth_handler)
# 이번에는, OpenerDirector를 설치하지 않고 직접 사용합니다:
with opener.open('http://www.example.com/login.html') as f:
   print(f.read().decode('utf-8'))
```

프락시 자동 구성(PAC) 파일은 각 URL에 대해 프락시를 선택하므로, [`ProxyHandler`](#urllib.request.ProxyHandler "urllib.request.ProxyHandler")가 기대하는 *proxies* 매핑으로 기술할 수 없습니다. [pypac](https://pypi.org/project/pypac/) 패키지는 PAC 파일을 찾고 평가합니다. 이 패키지의 `ProxyResolver`를 사용하여 요청마다 한 번씩 PAC 파일을 참조하는 처리기를 작성할 수 있습니다:

```python
import urllib.error
import urllib.request
from pypac import get_pac
from pypac.resolver import ProxyResolver

class PACProxyHandler(urllib.request.ProxyHandler):

    def __init__(self, resolver):
        self.resolver = resolver
        # An empty mapping suppresses the <protocol>_open methods that
        # ProxyHandler would make from a static proxies mapping.
        super().__init__({})

    def _pac_open(self, req, protocol):
        proxy = self.resolver.get_proxy(req.full_url)
        if proxy is None:
            raise urllib.error.URLError('no proxy available')
        if proxy == 'DIRECT':
            return None  # continue with the remaining handlers
        if proxy.startswith('socks'):
            raise urllib.error.URLError('SOCKS proxies are not supported')
        return self.proxy_open(req, proxy, protocol)

    def http_open(self, req):
        return self._pac_open(req, 'http')

    def https_open(self, req):
        return self._pac_open(req, 'https')

opener = urllib.request.build_opener(PACProxyHandler(ProxyResolver(get_pac())))
with opener.open('http://www.example.com/') as f:
    print(f.read().decode('utf-8'))
```

PAC 파일은 `urllib.request`가 사용할 수 없는 SOCKS 프락시를 선택할 수도 있으며, PAC 파일이 프락시에 배정한 요청에도 `no_proxy` 환경 변수와 운영 체제의 프락시 우회 목록이 여전히 적용된다는 점에 유의하세요.

HTTP 헤더 추가하기:

[`Request`](#urllib.request.Request "urllib.request.Request") 생성자에 *headers* 인자를 사용하십시오, 또는:

```python
import urllib.request
req = urllib.request.Request('http://www.example.com/')
req.add_header('Referer', 'https://www.python.org/')
# Customize the default User-Agent header value:
req.add_header('User-Agent', 'urllib-example/0.1 (Contact: . . .)')
with urllib.request.urlopen(req) as f:
    print(f.read().decode('utf-8'))
```

[`OpenerDirector`](#urllib.request.OpenerDirector "urllib.request.OpenerDirector")는 모든 [`Request`](#urllib.request.Request "urllib.request.Request")에 *User-Agent* 헤더를 자동으로 추가합니다. 이것을 바꾸려면:

```python
import urllib.request
opener = urllib.request.build_opener()
opener.addheaders = [('User-agent', 'Mozilla/5.0')]
with opener.open('http://www.example.com/') as f:
   print(f.read().decode('utf-8'))
```

또한, [`Request`](#urllib.request.Request "urllib.request.Request")가 [`urlopen()`](#urllib.request.urlopen "urllib.request.urlopen")(또는 [`OpenerDirector.open()`](#urllib.request.OpenerDirector.open "urllib.request.OpenerDirector.open"))으로 전달될 때 몇 가지 표준 헤더(*Content-Length*, *Content-Type* 및 *Host*)가 추가됨을 기억하십시오.

다음은 `GET` 메서드를 사용하여 파라미터가 포함된 URL을 가져오는 예제 세션입니다:

```python
>>> import urllib.request
>>> import urllib.parse
>>> params = urllib.parse.urlencode({'spam': 1, 'eggs': 2, 'bacon': 0})
>>> url = "https://www.python.org/?%s" % params
>>> with urllib.request.urlopen(url) as f:
...     print(f.read().decode('utf-8'))
...
```

다음 예제는 대신 `POST` 메서드를 사용합니다. urlencode의 파라미터 출력이 데이터로 urlopen에 보내기 전에 바이트열로 인코딩됨에 유의하십시오:

```python
>>> import urllib.request
>>> import urllib.parse
>>> data = urllib.parse.urlencode({'spam': 1, 'eggs': 2, 'bacon': 0})
>>> data = data.encode('ascii')
>>> with urllib.request.urlopen("https://httpbin.org/post", data) as f:
...     print(f.read().decode('utf-8'))
...
```

다음 예제는 명시적으로 지정된 HTTP 프락시를 사용하여 환경 설정을 대체합니다:

```python
>>> import urllib.request
>>> proxies = {'https': 'http://proxy.example.com:8080/'}
>>> opener = urllib.request.build_opener(urllib.request.ProxyHandler(proxies))
>>> with opener.open("https://www.python.org") as f:
...     f.read().decode('utf-8')
...
```

다음 예제는 프락시를 전혀 사용하지 않도록 환경 설정을 대체합니다:

```python
>>> import urllib.request
>>> opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
>>> with opener.open("https://www.python.org/") as f:
...     f.read().decode('utf-8')
...
```

## 레거시 인터페이스

다음 함수와 클래스는 파이썬 2 모듈 `urllib`(`urllib2`가 아니라)에서 이식됩니다. 나중에 언젠가 폐지될 수 있습니다.

**urllib.request.urlretrieve(*url*, *filename=None*, *reporthook=None*, *data=None*)**
  URL로 표시된 네트워크 객체를 로컬 파일로 복사합니다. URL이 로컬 파일을 가리키면, 파일 이름을 제공하지 않는 한 객체가 복사되지 않습니다. 튜플 `(filename, headers)`를 반환합니다. 여기서 *filename*은 객체를 찾을 수 있는 로컬 파일 이름이며, *headers*는 (원격 객체에 대해) [`urlopen()`](#urllib.request.urlopen "urllib.request.urlopen")이 반환한 객체의 `info()` 메서드가 반환한 것입니다. 예외는 `urlopen()`과 같습니다.

  있다면, 두 번째 인자는 복사할 파일 위치를 지정합니다 (없으면, 위치는 생성된 이름을 가진 임시 파일이 됩니다). 있다면, 세 번째 인자는 네트워크 연결이 이루어질 때 한 번 호출되고 그 이후에 각 블록을 읽을 때마다 한 번씩 호출되는 콜러블입니다. 콜러블에는 세 개의 인자가 전달됩니다; 지금까지 전송된 블록 수, 바이트 단위의 블록 크기 및 파일의 전체 크기. 세 번째 인자는 가져오기 요청에 대한 응답으로 파일 크기를 반환하지 않는 구형 FTP 서버에서 `-1`일 수 있습니다.

  다음 예는 가장 일반적인 사용 시나리오를 보여줍니다:

  ```python
  >>> import urllib.request
  >>> local_filename, headers = urllib.request.urlretrieve('https://python.org/')
  >>> html = open(local_filename)
  >>> html.close()
  ```

  *url*이 `http:` 스킴 식별자를 사용하면, `POST` 요청을 지정하기 위해 선택적 *data* 인자가 제공될 수 있습니다 (일반적으로 요청형은 `GET`입니다). *data* 인자는 표준 *application/x-www-form-urlencoded* 형식의 바이트열 객체여야 합니다; [`urllib.parse.urlencode()`](urllib.parse.md#urllib.parse.urlencode "urllib.parse.urlencode") 함수를 참조하십시오.

  [`urlretrieve()`](#urllib.request.urlretrieve "urllib.request.urlretrieve")는 사용 가능한 데이터양이 예상 양(*Content-Length* 헤더에 의해 보고된 크기)보다 작은 것을 감지하면 [`ContentTooShortError`](urllib.error.md#urllib.error.ContentTooShortError "urllib.error.ContentTooShortError")를 발생시킵니다. 예를 들어, 다운로드가 중단된 경우에 발생할 수 있습니다.

  *Content-Length*는 하한값으로 취급됩니다: 읽을 데이터가 더 있으면, urlretrieve는 더 많은 데이터를 읽지만, 사용 가능한 데이터가 부족하면 예외가 발생합니다.

  이 경우에도 다운로드된 데이터를 여전히 가져올 수 있으며, 예외 인스턴스의 `content` 어트리뷰트에 저장됩니다.

  *Content-Length* 헤더가 제공되지 않으면, urlretrieve는 다운로드 한 데이터의 크기를 확인할 수 없고, 그냥 반환합니다. 이 경우 다운로드가 성공했다고 가정해야 합니다.

**urllib.request.urlcleanup()**
  이전의 [`urlretrieve()`](#urllib.request.urlretrieve "urllib.request.urlretrieve") 호출로 남겨졌을 수 있는 임시 파일을 정리합니다. 또한 [`install_opener()`](#urllib.request.install_opener "urllib.request.install_opener")가 설치한 기본 전역 오프너를 재설정합니다.

## `urllib.request` 제약 사항

- 현재, 다음과 같은 프로토콜만 지원됩니다: HTTP (버전 0.9와 1.0), FTP, 로컬 파일 및 데이터 URL.

  버전 3.4에서 변경: 데이터 URL에 대한 지원이 추가되었습니다.
- [`urlretrieve()`](#urllib.request.urlretrieve "urllib.request.urlretrieve")의 캐싱 기능은 누군가가 만료 시간 헤더의 적절한 처리를 해킹할 시간을 찾을 때까지 비활성화되었습니다.
- 특정 URL이 캐시에 있는지를 조회하는 함수가 있어야 합니다.
- 이전 버전과의 호환성을 위해, URL이 로컬 파일을 가리키는 것으로 보이지만 파일을 열 수 없으면, FTP 프로토콜을 사용하여 URL을 다시 해석합니다. 이로 인해 때때로 혼란스러운 에러 메시지가 발생할 수 있습니다.
- [`urlopen()`](#urllib.request.urlopen "urllib.request.urlopen")과 [`urlretrieve()`](#urllib.request.urlretrieve "urllib.request.urlretrieve") 함수는 네트워크 연결이 이루어지기를 기다리는 동안 임의의 긴 지연을 유발할 수 있습니다. 이는 스레드를 사용하지 않고 이러한 함수를 사용하여 대화식 웹 클라이언트를 구축하기 어렵다는 것을 뜻합니다.
- [`urlopen()`](#urllib.request.urlopen "urllib.request.urlopen")이나 [`urlretrieve()`](#urllib.request.urlretrieve "urllib.request.urlretrieve")가 반환한 데이터는 서버가 반환한 원시 데이터입니다. 바이너리 데이터 (가령 이미지), 평문 텍스트 또는 (예를 들어) HTML일 수 있습니다. HTTP 프로토콜은 응답 헤더에 유형 정보를 제공하는데, *Content-Type* 헤더를 통해 검사할 수 있습니다. 반환된 데이터가 HTML이면, [`html.parser`](html.parser.md#module-html.parser "html.parser: A simple parser that can handle HTML and XHTML.") 모듈을 사용하여 구문 분석할 수 있습니다.
- FTP 프로토콜을 처리하는 코드는 파일과 디렉터리를 구별할 수 없습니다. 이로 인해 액세스할 수 없는 파일을 가리키는 URL을 읽으려고 할 때 예기치 않은 동작이 발생할 수 있습니다. URL이 `/`로 끝나면, 디렉터리를 가리키는 것으로 가정하고 그에 따라 처리합니다. 그러나 파일을 읽으려는 시도가 550 에러(URL을 찾을 수 없거나 액세스할 수 없음을 의미하며, 종종 권한 때문입니다)로 이어지면, URL로 디렉터리를 지정했지만 후행 `/`가 빠진 경우를 처리하기 위해 경로를 디렉터리로 취급합니다. 이는 읽기 권한 때문에 액세스할 수 없는 파일을 가져오려고 할 때 오해를 일으키는 결과를 초래할 수 있습니다. FTP 코드는 파일을 읽으려고 시도하고, 550 에러로 실패한 다음, 읽을 수 없는 파일에 대해 디렉터리 목록 조회를 수행합니다. 세밀한 제어가 필요하면, [`ftplib`](ftplib.md#module-ftplib "ftplib: FTP protocol client (requires sockets).") 모듈의 사용을 고려하세요.

# `urllib.response` — urllib가 사용하는 응답 클래스

`urllib.response` 모듈은 `read()`와 `readline()`을 포함하는 최소한의 파일류 인터페이스를 정의하는 함수와 클래스를 정의합니다. 이 모듈이 정의하는 함수는 `urllib.request` 모듈에서 내부적으로 사용됩니다. 일반적인 응답 객체는 [`urllib.response.addinfourl`](#urllib.response.addinfourl "urllib.response.addinfourl") 인스턴스입니다:

**class urllib.response.addinfourl**
  **url**
    가져온 자원의 URL, 일반적으로 리디렉션을 따라갔는지 판별하는 데 사용됩니다.

  **headers**
    응답의 헤더를 [`Message`](email.compat32-message.md#email.message.Message "email.message.Message") 인스턴스 형태로 반환합니다.

  **status**
    버전 3.9에 추가.

    서버가 반환한 상태 코드.

  **geturl()**
    버전 3.9부터 폐지됨: 폐지되었고 [`url`](#urllib.response.addinfourl.url "urllib.response.addinfourl.url")로 대체되었습니다.

  **info()**
    버전 3.9부터 폐지됨: 폐지되었고 [`headers`](#urllib.response.addinfourl.headers "urllib.response.addinfourl.headers")로 대체되었습니다.

  **code**
    버전 3.9부터 폐지됨: 폐지되었고 [`status`](#urllib.response.addinfourl.status "urllib.response.addinfourl.status")로 대체되었습니다.

  **getcode()**
    버전 3.9부터 폐지됨: 폐지되었고 [`status`](#urllib.response.addinfourl.status "urllib.response.addinfourl.status")로 대체되었습니다.
