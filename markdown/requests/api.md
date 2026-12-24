<!-- 원문: https://requests.readthedocs.io/en/latest/api/ | Requests 2.34.2 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 개발자 인터페이스

문서의 이 부분에서는 Requests의 모든 인터페이스를 다룹니다. Requests가 외부 라이브러리에 의존하는 부분에 대해서는, 가장 중요한 내용을 바로 여기에 문서화하고 정식 문서에 대한 링크를 제공합니다.

## 주요 인터페이스

Requests의 모든 기능은 다음 7개의 메서드로 접근할 수 있습니다. 모두 [`Response`](#requests.Response "requests.Response") 객체의 인스턴스를 반환합니다.

**requests.request(*method: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")*, *url: _t.UriType*, *kwargs: Unpack[_t.RequestKwargs]*) → [Response](#requests.Response "requests.Response")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/api/#request)**
  [`Request`](#requests.Request "requests.Request")를 구성하고 보냅니다.

  **매개변수:**
    - **method** – 새 [`Request`](#requests.Request "requests.Request") 객체의 메서드: `GET`, `OPTIONS`, `HEAD`, `POST`, `PUT`, `PATCH`, `DELETE`.
    - **url** – 새 [`Request`](#requests.Request "requests.Request") 객체의 URL.
    - **params** – (선택) [`Request`](#requests.Request "requests.Request")의 쿼리 문자열로 보낼 딕셔너리, 튜플의 리스트 또는 바이트.
    - **data** – (선택) [`Request`](#requests.Request "requests.Request")의 본문으로 보낼 딕셔너리, 튜플의 리스트, 바이트 또는 파일류 객체.
    - **json** – (선택) [`Request`](#requests.Request "requests.Request")의 본문으로 보낼 JSON 직렬화 가능한 Python 객체.
    - **headers** – (선택) [`Request`](#requests.Request "requests.Request")와 함께 보낼 HTTP 헤더의 딕셔너리.
    - **cookies** – (선택) [`Request`](#requests.Request "requests.Request")와 함께 보낼 Dict 또는 CookieJar 객체.
    - **files** – (선택) 멀티파트 인코딩 업로드를 위한 `'name': file-like-objects`(또는 `{'name': file-tuple}`)의 딕셔너리. `file-tuple`은 2-튜플 `('filename', fileobj)`, 3-튜플 `('filename', fileobj, 'content_type')` 또는 4-튜플 `('filename', fileobj, 'content_type', custom_headers)`일 수 있으며, 여기서 `'content_type'`은 주어진 파일의 콘텐츠 타입을 정의하는 문자열이고 `custom_headers`는 파일에 추가할 추가 헤더를 담고 있는 딕셔너리류 객체입니다.
    - **auth** – (선택) Basic/Digest/사용자 정의 HTTP 인증을 활성화하는 인증 튜플.
    - **timeout** ([*float*](../python/builtins/functions.md#float "(in Python v3.15)") *or* [*tuple*](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")) – (선택) 포기하기 전에 서버가 데이터를 보낼 때까지 기다릴 시간(초). float 또는 [(연결 타임아웃, 읽기 타임아웃)](user/advanced.md#timeouts) 튜플입니다.
    - **allow_redirects** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – (선택) 불리언. GET/OPTIONS/POST/PUT/PATCH/DELETE/HEAD 리디렉션을 활성화/비활성화합니다. 기본값은 `True`입니다.
    - **proxies** – (선택) 프로토콜을 프록시의 URL에 매핑하는 딕셔너리.
    - **verify** – (선택) 불리언이면 서버의 TLS 인증서를 검증할지 여부를 제어하고, 문자열이면 사용할 CA 번들의 경로여야 합니다. 기본값은 `True`입니다.
    - **stream** – (선택) `False`이면 응답 내용이 즉시 다운로드됩니다.
    - **cert** – (선택) String이면 ssl 클라이언트 인증서 파일(.pem)의 경로. Tuple이면 (‘cert’, ‘key’) 쌍.

  **반환:**
    [`Response`](#requests.Response "requests.Response") 객체

  **반환 형식:**
    [requests.Response](#requests.Response "requests.Response")

  사용법:

  ```python
  >>> import requests
  >>> req = requests.request('GET', 'https://httpbin.org/get')
  >>> req
  <Response [200]>
  ```

**requests.head(*url: _t.UriType*, *kwargs: Unpack[_t.RequestKwargs]*) → [Response](#requests.Response "requests.Response")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/api/#head)**
  HEAD 요청을 보냅니다.

  **매개변수:**
    - **url** – 새 [`Request`](#requests.Request "requests.Request") 객체의 URL.
    - ****kwargs** – `request`가 받는 선택적 인자. allow_redirects가 제공되지 않으면 (기본 [`request`](#requests.request "requests.request") 동작과 달리) False로 설정됩니다.

  **반환:**
    [`Response`](#requests.Response "requests.Response") 객체

  **반환 형식:**
    [requests.Response](#requests.Response "requests.Response")

**requests.get(*url: _t.UriType*, *params: _t.ParamsType = None*, *kwargs: Unpack[_t.GetKwargs]*) → [Response](#requests.Response "requests.Response")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/api/#get)**
  GET 요청을 보냅니다.

  **매개변수:**
    - **url** – 새 [`Request`](#requests.Request "requests.Request") 객체의 URL.
    - **params** – (선택) [`Request`](#requests.Request "requests.Request")의 쿼리 문자열로 보낼 딕셔너리, 튜플의 리스트 또는 바이트.
    - ****kwargs** – `request`가 받는 선택적 인자.

  **반환:**
    [`Response`](#requests.Response "requests.Response") 객체

  **반환 형식:**
    [requests.Response](#requests.Response "requests.Response")

**requests.post(*url: _t.UriType*, *data: _t.DataType = None*, *json: _t.JsonType = None*, *kwargs: Unpack[_t.PostKwargs]*) → [Response](#requests.Response "requests.Response")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/api/#post)**
  POST 요청을 보냅니다.

  **매개변수:**
    - **url** – 새 [`Request`](#requests.Request "requests.Request") 객체의 URL.
    - **data** – (선택) [`Request`](#requests.Request "requests.Request")의 본문으로 보낼 딕셔너리, 튜플의 리스트, 바이트 또는 파일류 객체.
    - **json** – (선택) [`Request`](#requests.Request "requests.Request")의 본문으로 보낼 JSON 직렬화 가능한 Python 객체.
    - ****kwargs** – `request`가 받는 선택적 인자.

  **반환:**
    [`Response`](#requests.Response "requests.Response") 객체

  **반환 형식:**
    [requests.Response](#requests.Response "requests.Response")

**requests.put(*url: _t.UriType*, *data: _t.DataType = None*, *kwargs: Unpack[_t.DataKwargs]*) → [Response](#requests.Response "requests.Response")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/api/#put)**
  PUT 요청을 보냅니다.

  **매개변수:**
    - **url** – 새 [`Request`](#requests.Request "requests.Request") 객체의 URL.
    - **data** – (선택) [`Request`](#requests.Request "requests.Request")의 본문으로 보낼 딕셔너리, 튜플의 리스트, 바이트 또는 파일류 객체.
    - **json** – (선택) [`Request`](#requests.Request "requests.Request")의 본문으로 보낼 JSON 직렬화 가능한 Python 객체.
    - ****kwargs** – `request`가 받는 선택적 인자.

  **반환:**
    [`Response`](#requests.Response "requests.Response") 객체

  **반환 형식:**
    [requests.Response](#requests.Response "requests.Response")

**requests.patch(*url: _t.UriType*, *data: _t.DataType = None*, *kwargs: Unpack[_t.DataKwargs]*) → [Response](#requests.Response "requests.Response")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/api/#patch)**
  PATCH 요청을 보냅니다.

  **매개변수:**
    - **url** – 새 [`Request`](#requests.Request "requests.Request") 객체의 URL.
    - **data** – (선택) [`Request`](#requests.Request "requests.Request")의 본문으로 보낼 딕셔너리, 튜플의 리스트, 바이트 또는 파일류 객체.
    - **json** – (선택) [`Request`](#requests.Request "requests.Request")의 본문으로 보낼 JSON 직렬화 가능한 Python 객체.
    - ****kwargs** – `request`가 받는 선택적 인자.

  **반환:**
    [`Response`](#requests.Response "requests.Response") 객체

  **반환 형식:**
    [requests.Response](#requests.Response "requests.Response")

**requests.delete(*url: _t.UriType*, *kwargs: Unpack[_t.RequestKwargs]*) → [Response](#requests.Response "requests.Response")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/api/#delete)**
  DELETE 요청을 보냅니다.

  **매개변수:**
    - **url** – 새 [`Request`](#requests.Request "requests.Request") 객체의 URL.
    - ****kwargs** – `request`가 받는 선택적 인자.

  **반환:**
    [`Response`](#requests.Response "requests.Response") 객체

  **반환 형식:**
    [requests.Response](#requests.Response "requests.Response")

## 예외

**exception requests.RequestException(args: [Any](../python/library/typing.md#typing.Any "(in Python v3.15)")*, *kwargs: [Any](../python/library/typing.md#typing.Any "(in Python v3.15)")*)[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/exceptions/#RequestException)**
  요청을 처리하는 동안 모호한 예외가 발생했습니다.

**exception requests.ConnectionError(args: [Any](../python/library/typing.md#typing.Any "(in Python v3.15)")*, *kwargs: [Any](../python/library/typing.md#typing.Any "(in Python v3.15)")*)[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/exceptions/#ConnectionError)**
  연결 오류가 발생했습니다.

**exception requests.HTTPError(args: [Any](../python/library/typing.md#typing.Any "(in Python v3.15)")*, *kwargs: [Any](../python/library/typing.md#typing.Any "(in Python v3.15)")*)[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/exceptions/#HTTPError)**
  HTTP 오류가 발생했습니다.

**exception requests.TooManyRedirects(args: [Any](../python/library/typing.md#typing.Any "(in Python v3.15)")*, *kwargs: [Any](../python/library/typing.md#typing.Any "(in Python v3.15)")*)[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/exceptions/#TooManyRedirects)**
  리디렉션이 너무 많습니다.

**exception requests.ConnectTimeout(args: [Any](../python/library/typing.md#typing.Any "(in Python v3.15)")*, *kwargs: [Any](../python/library/typing.md#typing.Any "(in Python v3.15)")*)[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/exceptions/#ConnectTimeout)**
  원격 서버에 연결을 시도하는 동안 요청이 타임아웃되었습니다.

  이 오류를 발생시킨 요청은 재시도해도 안전합니다.

**exception requests.ReadTimeout(args: [Any](../python/library/typing.md#typing.Any "(in Python v3.15)")*, *kwargs: [Any](../python/library/typing.md#typing.Any "(in Python v3.15)")*)[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/exceptions/#ReadTimeout)**
  서버가 할당된 시간 안에 데이터를 보내지 않았습니다.

**exception requests.Timeout(args: [Any](../python/library/typing.md#typing.Any "(in Python v3.15)")*, *kwargs: [Any](../python/library/typing.md#typing.Any "(in Python v3.15)")*)[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/exceptions/#Timeout)**
  요청이 타임아웃되었습니다.

  이 오류를 잡으면 [`ConnectTimeout`](#requests.ConnectTimeout "requests.exceptions.ConnectTimeout")과 [`ReadTimeout`](#requests.ReadTimeout "requests.exceptions.ReadTimeout") 오류를 모두 잡습니다.

**exception requests.JSONDecodeError(args: [Any](../python/library/typing.md#typing.Any "(in Python v3.15)")*, *kwargs: [Any](../python/library/typing.md#typing.Any "(in Python v3.15)")*)[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/exceptions/#JSONDecodeError)**
  텍스트를 json으로 디코딩할 수 없습니다

## 요청 세션

**class requests.Session[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/sessions/#Session)**
  Requests 세션.

  쿠키 유지, 연결 풀링, 구성을 제공합니다.

  기본 사용법:

  ```python
  >>> import requests
  >>> s = requests.Session()
  >>> s.get('https://httpbin.org/get')
  <Response [200]>
  ```

  또는 컨텍스트 매니저로 사용합니다:

  ```python
  >>> with requests.Session() as s:
  ...     s.get('https://httpbin.org/get')
  <Response [200]>
  ```

  **auth: _t.AuthType**
    [`Request`](#requests.Request "requests.Request")에 연결할 기본 인증 튜플 또는 객체.

  **cert: _t.CertType**
    SSL 클라이언트 인증서 기본값. String이면 ssl 클라이언트 인증서 파일(.pem)의 경로. Tuple이면 (‘cert’, ‘key’) 쌍.

  **close() → [None](../python/builtins/constants.md#None "(in Python v3.15)")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/sessions/#Session.close)**
    모든 어댑터를 닫고, 그에 따라 세션을 닫습니다

  **cookies: [RequestsCookieJar](#requests.cookies.RequestsCookieJar "requests.cookies.RequestsCookieJar")**
    이 세션에 설정된, 현재 유효한 모든 쿠키를 담고 있는 CookieJar. 기본적으로 [`RequestsCookieJar`](#requests.cookies.RequestsCookieJar "requests.cookies.RequestsCookieJar")이지만, `cookielib.CookieJar`와 호환되는 다른 객체일 수도 있습니다.

  **delete(*url: _t.UriType*, *kwargs: Unpack[_t.RequestKwargs]*) → [Response](#requests.Response "requests.Response")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/sessions/#Session.delete)**
    DELETE 요청을 보냅니다. [`Response`](#requests.Response "requests.Response") 객체를 반환합니다.

    **매개변수:**
      - **url** – 새 [`Request`](#requests.Request "requests.Request") 객체의 URL.
      - ****kwargs** – `request`가 받는 선택적 인자.

    **반환 형식:**
      [requests.Response](#requests.Response "requests.Response")

  **get(*url: _t.UriType*, *params: _t.ParamsType = None*, *kwargs: Unpack[_t.GetKwargs]*) → [Response](#requests.Response "requests.Response")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/sessions/#Session.get)**
    GET 요청을 보냅니다. [`Response`](#requests.Response "requests.Response") 객체를 반환합니다.

    **매개변수:**
      - **url** – 새 [`Request`](#requests.Request "requests.Request") 객체의 URL.
      - **params** – (선택) 보낼 딕셔너리, 튜플의 리스트 또는 바이트

    [`Request`](#requests.Request "requests.Request")의 쿼리 문자열로 보냅니다. :param **kwargs: `request`가 받는 선택적 인자. :rtype: requests.Response

  **get_adapter(*url: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")*) → [BaseAdapter](#requests.adapters.BaseAdapter "requests.adapters.BaseAdapter")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/sessions/#Session.get_adapter)**
    주어진 URL에 적합한 연결 어댑터를 반환합니다.

    **반환 형식:**
      [requests.adapters.BaseAdapter](#requests.adapters.BaseAdapter "requests.adapters.BaseAdapter")

  **get_redirect_target(*resp: [Response](#requests.Response "requests.models.Response")*) → [str](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [None](../python/builtins/constants.md#None "(in Python v3.15)")**
    Response를 받습니다. 리디렉션 URI 또는 `None`을 반환합니다

  **head(*url: _t.UriType*, *kwargs: Unpack[_t.RequestKwargs]*) → [Response](#requests.Response "requests.Response")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/sessions/#Session.head)**
    HEAD 요청을 보냅니다. [`Response`](#requests.Response "requests.Response") 객체를 반환합니다.

    **매개변수:**
      - **url** – 새 [`Request`](#requests.Request "requests.Request") 객체의 URL.
      - ****kwargs** – `request`가 받는 선택적 인자.

    **반환 형식:**
      [requests.Response](#requests.Response "requests.Response")

  **headers: CaseInsensitiveDict[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)")]**
    이 [`Session`](#requests.Session "requests.Session")에서 보내는 각 [`Request`](#requests.Request "requests.Request")와 함께 전송할, 대소문자를 구분하지 않는 헤더 딕셔너리.

  **hooks: [dict](../python/builtins/stdtypes.md#dict "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [list](../python/builtins/stdtypes.md#list "(in Python v3.15)")[_t.HookType]]**
    이벤트 처리 훅.

  **max_redirects: [int](../python/builtins/functions.md#int "(in Python v3.15)")**
    허용되는 최대 리디렉션 횟수. 요청이 이 제한을 초과하면 [`TooManyRedirects`](#requests.TooManyRedirects "requests.TooManyRedirects") 예외가 발생합니다. 기본값은 requests.models.DEFAULT_REDIRECT_LIMIT이며, 이는 30입니다.

  **merge_environment_settings(*url: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")*, *proxies: [dict](../python/builtins/stdtypes.md#dict "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")] | [None](../python/builtins/constants.md#None "(in Python v3.15)")*, *stream: [bool](../python/builtins/functions.md#bool "(in Python v3.15)") | [None](../python/builtins/constants.md#None "(in Python v3.15)")*, *verify: _t.VerifyType | [None](../python/builtins/constants.md#None "(in Python v3.15)")*, *cert: _t.CertType*) → [dict](../python/builtins/stdtypes.md#dict "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), Any][[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/sessions/#Session.merge_environment_settings)**
    환경을 확인하고 일부 설정과 병합합니다.

    **반환 형식:**
      [dict](../python/builtins/stdtypes.md#dict "(in Python v3.15)")

  **mount(*prefix: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")*, *adapter: [BaseAdapter](#requests.adapters.BaseAdapter "requests.adapters.BaseAdapter")*) → [None](../python/builtins/constants.md#None "(in Python v3.15)")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/sessions/#Session.mount)**
    접두사에 연결 어댑터를 등록합니다.

    어댑터는 접두사 길이의 내림차순으로 정렬됩니다.

  **options(*url: _t.UriType*, *kwargs: Unpack[_t.RequestKwargs]*) → [Response](#requests.Response "requests.Response")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/sessions/#Session.options)**
    OPTIONS 요청을 보냅니다. [`Response`](#requests.Response "requests.Response") 객체를 반환합니다.

    **매개변수:**
      - **url** – 새 [`Request`](#requests.Request "requests.Request") 객체의 URL.
      - ****kwargs** – `request`가 받는 선택적 인자.

    **반환 형식:**
      [requests.Response](#requests.Response "requests.Response")

  **params: MutableMapping[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), Any]**
    각 [`Request`](#requests.Request "requests.Request")에 첨부할 쿼리 문자열 데이터의 딕셔너리. 딕셔너리 값은 여러 값을 가진 쿼리 매개변수를 나타내기 위해 리스트일 수 있습니다.

  **patch(*url: _t.UriType*, *data: _t.DataType = None*, *kwargs: Unpack[_t.DataKwargs]*) → [Response](#requests.Response "requests.Response")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/sessions/#Session.patch)**
    PATCH 요청을 보냅니다. [`Response`](#requests.Response "requests.Response") 객체를 반환합니다.

    **매개변수:**
      - **url** – 새 [`Request`](#requests.Request "requests.Request") 객체의 URL.
      - **data** – (선택) [`Request`](#requests.Request "requests.Request")의 본문으로 보낼 딕셔너리, 튜플의 리스트, 바이트 또는 파일류 객체.
      - ****kwargs** – `request`가 받는 선택적 인자.

    **반환 형식:**
      [requests.Response](#requests.Response "requests.Response")

  **post(*url: _t.UriType*, *data: _t.DataType = None*, *json: _t.JsonType = None*, *kwargs: Unpack[_t.PostKwargs]*) → [Response](#requests.Response "requests.Response")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/sessions/#Session.post)**
    POST 요청을 보냅니다. [`Response`](#requests.Response "requests.Response") 객체를 반환합니다.

    **매개변수:**
      - **url** – 새 [`Request`](#requests.Request "requests.Request") 객체의 URL.
      - **data** – (선택) [`Request`](#requests.Request "requests.Request")의 본문으로 보낼 딕셔너리, 튜플의 리스트, 바이트 또는 파일류 객체.
      - **json** – (선택) [`Request`](#requests.Request "requests.Request")의 본문으로 보낼 json.
      - ****kwargs** – `request`가 받는 선택적 인자.

    **반환 형식:**
      [requests.Response](#requests.Response "requests.Response")

  **prepare_request(*request: [Request](#requests.Request "requests.models.Request")*) → [PreparedRequest](#requests.PreparedRequest "requests.models.PreparedRequest")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/sessions/#Session.prepare_request)**
    전송을 위한 [`PreparedRequest`](#requests.PreparedRequest "requests.PreparedRequest")를 구성하여 반환합니다. [`PreparedRequest`](#requests.PreparedRequest "requests.PreparedRequest")에는 [`Request`](#requests.Request "requests.Request") 인스턴스의 설정과 [`Session`](#requests.Session "requests.Session")의 설정이 병합되어 있습니다.

    **매개변수:**
      **request** – 이 세션의 설정으로 준비할 [`Request`](#requests.Request "requests.Request") 인스턴스.

    **반환 형식:**
      [requests.PreparedRequest](#requests.PreparedRequest "requests.PreparedRequest")

  **proxies: [dict](../python/builtins/stdtypes.md#dict "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")]**
    각 [`Request`](#requests.Request "requests.Request")에 사용할, 프로토콜 또는 프로토콜과 호스트를 프록시의 URL에 매핑하는 딕셔너리(예: {‘http’: ‘foo.bar:3128’, ‘http://host.name’: ‘foo.bar:4012’}).

  **put(*url: _t.UriType*, *data: _t.DataType = None*, *kwargs: Unpack[_t.DataKwargs]*) → [Response](#requests.Response "requests.Response")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/sessions/#Session.put)**
    PUT 요청을 보냅니다. [`Response`](#requests.Response "requests.Response") 객체를 반환합니다.

    **매개변수:**
      - **url** – 새 [`Request`](#requests.Request "requests.Request") 객체의 URL.
      - **data** – (선택) [`Request`](#requests.Request "requests.Request")의 본문으로 보낼 딕셔너리, 튜플의 리스트, 바이트 또는 파일류 객체.
      - ****kwargs** – `request`가 받는 선택적 인자.

    **반환 형식:**
      [requests.Response](#requests.Response "requests.Response")

  **rebuild_auth(*prepared_request: [PreparedRequest](#requests.PreparedRequest "requests.models.PreparedRequest")*, *response: [Response](#requests.Response "requests.models.Response")*) → [None](../python/builtins/constants.md#None "(in Python v3.15)")**
    리디렉션될 때 자격 증명이 유출되지 않도록 요청에서 인증을 제거하고 싶을 수 있습니다. 이 메서드는 자격 증명이 손실되지 않도록 가능한 경우 인증을 지능적으로 제거하고 다시 적용합니다.

  **rebuild_method(*prepared_request: [PreparedRequest](#requests.PreparedRequest "requests.models.PreparedRequest")*, *response: [Response](#requests.Response "requests.models.Response")*) → [None](../python/builtins/constants.md#None "(in Python v3.15)")**
    리디렉션될 때 특정 명세나 브라우저 동작에 따라 요청의 메서드를 변경하고 싶을 수 있습니다.

  **rebuild_proxies(*prepared_request: [PreparedRequest](#requests.PreparedRequest "requests.models.PreparedRequest")*, *proxies: [dict](../python/builtins/stdtypes.md#dict "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")] | [None](../python/builtins/constants.md#None "(in Python v3.15)")*) → [dict](../python/builtins/stdtypes.md#dict "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")]**
    이 메서드는 환경 변수를 고려하여 프록시 구성을 다시 평가합니다. NO_PROXY에 해당하는 URL로 리디렉션되면 프록시 구성을 제거합니다. 그렇지 않으면 (이전 리디렉션에서 제거된 경우를 대비해) 이 URL에 대해 누락된 프록시 키를 설정합니다.

    이 메서드는 필요한 경우 Proxy-Authorization 헤더도 교체합니다.

    **반환 형식:**
      [dict](../python/builtins/stdtypes.md#dict "(in Python v3.15)")

  **request(*method: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")*, *url: _t.UriType*, *params: _t.ParamsType = None*, *data: _t.DataType = None*, *headers: _t.HeadersType = None*, *cookies: [RequestsCookieJar](#requests.cookies.RequestsCookieJar "requests.cookies.RequestsCookieJar") | CookieJar | [dict](../python/builtins/stdtypes.md#dict "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")] | [None](../python/builtins/constants.md#None "(in Python v3.15)") = None*, *files: _t.FilesType = None*, *auth: _t.AuthType = None*, *timeout: _t.TimeoutType = None*, *allow_redirects: [bool](../python/builtins/functions.md#bool "(in Python v3.15)") = True*, *proxies: [dict](../python/builtins/stdtypes.md#dict "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")] | [None](../python/builtins/constants.md#None "(in Python v3.15)") = None*, *hooks: _t.HooksInputType | [None](../python/builtins/constants.md#None "(in Python v3.15)") = None*, *stream: [bool](../python/builtins/functions.md#bool "(in Python v3.15)") | [None](../python/builtins/constants.md#None "(in Python v3.15)") = None*, *verify: _t.VerifyType | [None](../python/builtins/constants.md#None "(in Python v3.15)") = None*, *cert: _t.CertType = None*, *json: _t.JsonType = None*) → [Response](#requests.Response "requests.Response")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/sessions/#Session.request)**
    [`Request`](#requests.Request "requests.Request")를 구성하고 준비하여 보냅니다. [`Response`](#requests.Response "requests.Response") 객체를 반환합니다.

    **매개변수:**
      - **method** – 새 [`Request`](#requests.Request "requests.Request") 객체의 메서드.
      - **url** – 새 [`Request`](#requests.Request "requests.Request") 객체의 URL.
      - **params** – (선택) [`Request`](#requests.Request "requests.Request")의 쿼리 문자열로 보낼 딕셔너리 또는 바이트.
      - **data** – (선택) [`Request`](#requests.Request "requests.Request")의 본문으로 보낼 딕셔너리, 튜플의 리스트, 바이트 또는 파일류 객체.
      - **json** – (선택) [`Request`](#requests.Request "requests.Request")의 본문으로 보낼 json.
      - **headers** – (선택) [`Request`](#requests.Request "requests.Request")와 함께 보낼 HTTP 헤더의 딕셔너리.
      - **cookies** – (선택) [`Request`](#requests.Request "requests.Request")와 함께 보낼 Dict 또는 CookieJar 객체.
      - **files** – (선택) 멀티파트 인코딩 업로드를 위한 `'filename': file-like-objects`의 딕셔너리.
      - **auth** – (선택) Basic/Digest/사용자 정의 HTTP 인증을 활성화하는 인증 튜플 또는 콜러블.
      - **timeout** ([*float*](../python/builtins/functions.md#float "(in Python v3.15)") *or* [*tuple*](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")) – (선택) 포기하기 전에 서버가 데이터를 보낼 때까지 기다릴 시간(초). float 또는 [(연결 타임아웃, 읽기 타임아웃)](user/advanced.md#timeouts) 튜플입니다.
      - **allow_redirects** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – (선택) 기본적으로 True로 설정됩니다.
      - **proxies** – (선택) 프로토콜 또는 프로토콜과 호스트 이름을 프록시의 URL에 매핑하는 딕셔너리.
      - **hooks** – (선택) 훅 이름을 하나의 이벤트나 이벤트 리스트에 매핑하는 딕셔너리. 이벤트는 호출 가능해야 합니다.
      - **stream** – (선택) 응답 내용을 즉시 다운로드할지 여부. 기본값은 `False`입니다.
      - **verify** – (선택) 불리언이면 서버의 TLS 인증서를 검증할지 여부를 제어하고, 문자열이면 사용할 CA 번들의 경로여야 합니다. 기본값은 `True`입니다. `False`로 설정하면, requests는 서버가 제시하는 모든 TLS 인증서를 받아들이고 호스트 이름 불일치나 만료된 인증서를 무시하므로, 애플리케이션이 중간자(MitM) 공격에 취약해집니다. verify를 `False`로 설정하는 것은 로컬 개발이나 테스트 중에 유용할 수 있습니다.
      - **cert** – (선택) String이면 ssl 클라이언트 인증서 파일(.pem)의 경로. Tuple이면 (‘cert’, ‘key’) 쌍.

    **반환 형식:**
      [requests.Response](#requests.Response "requests.Response")

  **resolve_redirects(*resp: [Response](#requests.Response "requests.Response")*, *req: [PreparedRequest](#requests.PreparedRequest "requests.PreparedRequest")*, *stream: [bool](../python/builtins/functions.md#bool "(in Python v3.15)") = False*, *timeout: _t.TimeoutType = None*, *verify: _t.VerifyType = True*, *cert: _t.CertType = None*, *proxies: [dict](../python/builtins/stdtypes.md#dict "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")] | [None](../python/builtins/constants.md#None "(in Python v3.15)") = None*, *yield_requests: [bool](../python/builtins/functions.md#bool "(in Python v3.15)") = False*, *adapter_kwargs: Any*) → Generator[[Response](#requests.Response "requests.Response"), [None](../python/builtins/constants.md#None "(in Python v3.15)"), [None](../python/builtins/constants.md#None "(in Python v3.15)")]**
    Response를 받습니다. Response 또는 Request의 제너레이터를 반환합니다.

  **send(*request: [PreparedRequest](#requests.PreparedRequest "requests.models.PreparedRequest")*, *kwargs: [Any](../python/library/typing.md#typing.Any "(in Python v3.15)")*) → [Response](#requests.Response "requests.models.Response")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/sessions/#Session.send)**
    주어진 PreparedRequest를 보냅니다.

    **반환 형식:**
      [requests.Response](#requests.Response "requests.Response")

  **should_strip_auth(*old_url: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")*, *new_url: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")*) → [bool](../python/builtins/functions.md#bool "(in Python v3.15)")**
    리디렉션할 때 Authorization 헤더를 제거해야 하는지 결정합니다

  **stream: [bool](../python/builtins/functions.md#bool "(in Python v3.15)")**
    응답 내용 스트리밍 기본값.

  **trust_env: [bool](../python/builtins/functions.md#bool "(in Python v3.15)")**
    프록시 구성, 기본 인증 등에 대해 환경 설정을 신뢰합니다.

  **verify: _t.VerifyType**
    SSL 검증 기본값. 기본값은 True로, requests가 원격 측의 TLS 인증서를 검증하도록 요구합니다. verify가 False로 설정되면, requests는 서버가 제시하는 모든 TLS 인증서를 받아들이고 호스트 이름 불일치나 만료된 인증서를 무시하므로, 애플리케이션이 중간자(MitM) 공격에 취약해집니다. 테스트할 때만 False로 설정하세요. verify가 문자열로 설정되면, TLS 인증서를 검증하는 데 사용할 CA 번들 파일의 경로여야 합니다.

## 저수준 클래스

**class requests.Request(*method: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [None](../python/builtins/constants.md#None "(in Python v3.15)") = None*, *url: _t.UriType | [None](../python/builtins/constants.md#None "(in Python v3.15)") = None*, *headers: _t.HeadersType = None*, *files: _t.FilesType = None*, *data: _t.DataType = None*, *params: _t.ParamsType = None*, *auth: _t.AuthType = None*, *cookies: [RequestsCookieJar](#requests.cookies.RequestsCookieJar "requests.cookies.RequestsCookieJar") | CookieJar | [dict](../python/builtins/stdtypes.md#dict "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")] | [None](../python/builtins/constants.md#None "(in Python v3.15)") = None*, *hooks: _t.HooksInputType | [None](../python/builtins/constants.md#None "(in Python v3.15)") = None*, *json: _t.JsonType = None*)[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/models/#Request)**
  사용자가 만든 [`Request`](#requests.Request "requests.Request") 객체.

  서버로 전송되는 [`PreparedRequest`](#requests.PreparedRequest "requests.PreparedRequest")를 준비하는 데 사용됩니다.

  **매개변수:**
    - **method** – 사용할 HTTP 메서드.
    - **url** – 보낼 URL.
    - **headers** – 보낼 헤더의 딕셔너리.
    - **files** – 멀티파트로 업로드할 {filename: fileobject} 파일의 딕셔너리.
    - **data** – 요청에 첨부할 본문. 딕셔너리나 튜플의 리스트 `[(key, value)]`가 제공되면 폼 인코딩이 수행됩니다.
    - **json** – 요청에 첨부할 본문의 json(files나 data가 지정되지 않은 경우).
    - **params** – URL에 추가할 URL 매개변수. 딕셔너리나 튜플의 리스트 `[(key, value)]`가 제공되면 폼 인코딩이 수행됩니다.
    - **auth** – 인증 핸들러 또는 (user, pass) 튜플.
    - **cookies** – 이 요청에 첨부할 쿠키의 딕셔너리 또는 CookieJar.
    - **hooks** – 내부에서 사용하는 콜백 훅의 딕셔너리.

  사용법:

  ```python
  >>> import requests
  >>> req = requests.Request('GET', 'https://httpbin.org/get')
  >>> req.prepare()
  <PreparedRequest [GET]>
  ```

  **deregister_hook(*event: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")*, *hook: _t.HookType*) → [bool](../python/builtins/functions.md#bool "(in Python v3.15)")**
    이전에 등록된 훅의 등록을 해제합니다. 훅이 있었으면 True를, 없었으면 False를 반환합니다.

  **prepare() → [PreparedRequest](#requests.PreparedRequest "requests.models.PreparedRequest")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/models/#Request.prepare)**
    전송을 위한 [`PreparedRequest`](#requests.PreparedRequest "requests.PreparedRequest")를 구성하여 반환합니다.

  **register_hook(*event: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")*, *hook: Iterable[_t.HookType] | _t.HookType*) → [None](../python/builtins/constants.md#None "(in Python v3.15)")**
    훅을 제대로 등록합니다.

**class requests.Response[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/models/#Response)**
  HTTP 요청에 대한 서버의 응답을 담고 있는 [`Response`](#requests.Response "requests.Response") 객체.

  **property apparent_encoding: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [None](../python/builtins/constants.md#None "(in Python v3.15)")**
    charset_normalizer 또는 chardet 라이브러리가 제공하는 겉보기 인코딩.

  **close() → [None](../python/builtins/constants.md#None "(in Python v3.15)")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/models/#Response.close)**
    연결을 풀에 반환합니다. 이 메서드가 호출된 후에는 하부 `raw` 객체에 다시 접근해서는 안 됩니다.

    *참고: 일반적으로 명시적으로 호출할 필요가 없습니다.*

  **property content: [bytes](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")**
    바이트로 된 응답 내용.

  **cookies: [RequestsCookieJar](#requests.cookies.RequestsCookieJar "requests.cookies.RequestsCookieJar")**
    서버가 돌려보낸 쿠키의 CookieJar.

  **elapsed: [datetime.timedelta](../python/library/datetime.md#datetime.timedelta "(in Python v3.15)")**
    요청을 보낸 시점과 응답이 도착한 시점 사이에 경과한 시간(timedelta). 이 프로퍼티는 구체적으로 요청의 첫 번째 바이트를 보낸 시점부터 헤더 구문 분석을 마친 시점까지 걸린 시간을 측정합니다. 따라서 응답 내용을 소비하는 것이나 `stream` 키워드 인자의 값에 영향을 받지 않습니다.

  **encoding: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [None](../python/builtins/constants.md#None "(in Python v3.15)")**
    r.text에 접근할 때 디코딩에 사용할 인코딩.

  **headers: CaseInsensitiveDict[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)")]**
    대소문자를 구분하지 않는 응답 헤더 딕셔너리. 예를 들어, `headers['content-encoding']`은 `'Content-Encoding'` 응답 헤더의 값을 반환합니다.

  **history: [list](../python/builtins/stdtypes.md#list "(in Python v3.15)")[[Response](#requests.Response "requests.Response")]**
    Request의 이력에 있는 [`Response`](#requests.Response "requests.Response") 객체의 리스트. 모든 리디렉션 응답은 여기에 담깁니다. 리스트는 가장 오래된 요청부터 가장 최근 요청 순으로 정렬됩니다.

  **property is_redirect: [bool](../python/builtins/functions.md#bool "(in Python v3.15)")**
    이 Response가 ([`Session.resolve_redirects`](#requests.Session.resolve_redirects "requests.Session.resolve_redirects")에 의해) 자동으로 처리될 수 있었던 올바른 형식의 HTTP 리디렉션이면 True.

  **iter_content(*chunk_size: [int](../python/builtins/functions.md#int "(in Python v3.15)") | [None](../python/builtins/constants.md#None "(in Python v3.15)") = 1*, *decode_unicode: [Literal](../python/library/typing.md#typing.Literal "(in Python v3.15)")[False] = False*) → [Iterator](../python/library/collections.abc.md#collections.abc.Iterator "(in Python v3.15)")[[bytes](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")][[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/models/#Response.iter_content)**

  **iter_content(*chunk_size: [int](../python/builtins/functions.md#int "(in Python v3.15)") | [None](../python/builtins/constants.md#None "(in Python v3.15)") = 1*, *, *decode_unicode: [Literal](../python/library/typing.md#typing.Literal "(in Python v3.15)")[True]*) → [Iterator](../python/library/collections.abc.md#collections.abc.Iterator "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [bytes](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")]**
    응답 데이터를 순회합니다. 요청에 stream=True가 설정되어 있으면, 큰 응답의 내용을 한 번에 메모리로 읽지 않습니다. 청크 크기는 메모리로 읽어야 하는 바이트 수입니다. 디코딩이 이루어질 수 있으므로, 이것이 반드시 반환되는 각 항목의 길이인 것은 아닙니다.

    chunk_size는 int 타입이거나 None이어야 합니다. None 값은 stream의 값에 따라 다르게 동작합니다. stream=True이면 수신되는 청크의 크기 그대로 데이터가 도착하는 대로 읽습니다. stream=False이면 데이터가 단일 청크로 반환됩니다.

    decode_unicode가 True이면 응답의 인코딩 정보를 사용하여 내용을 디코딩합니다. 사용할 수 있는 인코딩 정보가 없으면 바이트가 반환됩니다. 응답에 encoding을 직접 설정하여 이를 우회할 수 있습니다.

  **iter_lines(*chunk_size: [int](../python/builtins/functions.md#int "(in Python v3.15)") = ITER_CHUNK_SIZE*, *decode_unicode: [Literal](../python/library/typing.md#typing.Literal "(in Python v3.15)")[False] = False*, *delimiter: [bytes](../python/builtins/stdtypes.md#bytes "(in Python v3.15)") | [None](../python/builtins/constants.md#None "(in Python v3.15)") = None*) → [Iterator](../python/library/collections.abc.md#collections.abc.Iterator "(in Python v3.15)")[[bytes](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")][[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/models/#Response.iter_lines)**

  **iter_lines(*chunk_size: [int](../python/builtins/functions.md#int "(in Python v3.15)") = ITER_CHUNK_SIZE*, *, *decode_unicode: [Literal](../python/library/typing.md#typing.Literal "(in Python v3.15)")[True]*, *delimiter: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [bytes](../python/builtins/stdtypes.md#bytes "(in Python v3.15)") | [None](../python/builtins/constants.md#None "(in Python v3.15)") = None*) → [Iterator](../python/library/collections.abc.md#collections.abc.Iterator "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [bytes](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")]**
    응답 데이터를 한 번에 한 줄씩 순회합니다. 요청에 stream=True가 설정되어 있으면, 큰 응답의 내용을 한 번에 메모리로 읽지 않습니다.

    decode_unicode 매개변수는 iter_content에서와 똑같이 동작하며, 주의 사항도 같습니다.

    참고

    이 메서드는 재진입에 안전하지 않습니다.

  **json(*kwargs: [Any](../python/library/typing.md#typing.Any "(in Python v3.15)")*) → [Any](../python/library/typing.md#typing.Any "(in Python v3.15)")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/models/#Response.json)**
    JSON 응답 본문(있는 경우)을 Python 객체로 디코딩합니다.

    응답의 내용에 따라 딕셔너리, 리스트 등을 반환할 수 있습니다.

    **매개변수:**
      ****kwargs** – `json.loads`가 받는 선택적 인자.

    **예외 발생:**
      [**requests.exceptions.JSONDecodeError**](#requests.JSONDecodeError "requests.exceptions.JSONDecodeError") – 응답 본문에 유효한 json이 포함되어 있지 않은 경우.

  **property links: [dict](../python/builtins/stdtypes.md#dict "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [dict](../python/builtins/stdtypes.md#dict "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")]]**
    있는 경우, 응답의 구문 분석된 헤더 링크를 반환합니다.

  **property next: [PreparedRequest](#requests.PreparedRequest "requests.models.PreparedRequest") | [None](../python/builtins/constants.md#None "(in Python v3.15)")**
    있는 경우, 리디렉션 체인의 다음 요청에 대한 PreparedRequest를 반환합니다.

  **property ok: [bool](../python/builtins/functions.md#bool "(in Python v3.15)")**
    [`status_code`](#requests.Response.status_code "requests.Response.status_code")가 400보다 작으면 True를, 그렇지 않으면 False를 반환합니다.

    이 어트리뷰트는 응답의 상태 코드가 400과 600 사이인지 확인하여 클라이언트 오류나 서버 오류가 있었는지 확인합니다. 상태 코드가 200과 400 사이이면 True를 반환합니다. 이는 응답 코드가 `200 OK`인지 확인하는 것이 **아닙니다**.

  **raise_for_status() → [None](../python/builtins/constants.md#None "(in Python v3.15)")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/models/#Response.raise_for_status)**
    오류가 발생했으면 [`HTTPError`](#requests.HTTPError "requests.HTTPError")를 발생시킵니다.

  **raw: Any**
    응답의 파일류 객체 표현(고급 사용을 위한 것). `raw`를 사용하려면 요청에 `stream=True`를 설정해야 합니다. 이 요구 사항은 Requests 내부에서의 사용에는 적용되지 않습니다.

  **reason: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")**
    응답된 HTTP 상태의 텍스트 사유. 예: “Not Found” 또는 “OK”.

  **request: [PreparedRequest](#requests.PreparedRequest "requests.PreparedRequest")**
    이 응답이 대응하는 [`PreparedRequest`](#requests.PreparedRequest "requests.PreparedRequest") 객체.

  **status_code: [int](../python/builtins/functions.md#int "(in Python v3.15)")**
    응답된 HTTP 상태의 정수 코드. 예: 404 또는 200.

  **property text: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")**
    유니코드로 된 응답 내용.

    Response.encoding이 None이면 `charset_normalizer`나 `chardet`를 사용하여 인코딩을 추측합니다.

    응답 내용의 인코딩은 RFC 2616을 문자 그대로 따라 HTTP 헤더만을 기반으로 결정됩니다. HTTP가 아닌 지식을 활용하여 인코딩을 더 잘 추측할 수 있다면, 이 프로퍼티에 접근하기 전에 `r.encoding`을 적절하게 설정해야 합니다.

  **url: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")**
    Response의 최종 URL 위치.

## 더 저수준의 클래스

**class requests.PreparedRequest[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/models/#PreparedRequest)**
  서버로 전송될 정확한 바이트를 담고 있는, 완전히 변경 가능한 [`PreparedRequest`](#requests.PreparedRequest "requests.PreparedRequest") 객체.

  인스턴스는 [`Request`](#requests.Request "requests.Request") 객체에서 생성되며, 직접 인스턴스화해서는 안 됩니다. 그렇게 하면 바람직하지 않은 결과가 생길 수 있습니다.

  사용법:

  ```python
  >>> import requests
  >>> req = requests.Request('GET', 'https://httpbin.org/get')
  >>> r = req.prepare()
  >>> r
  <PreparedRequest [GET]>

  >>> s = requests.Session()
  >>> s.send(r)
  <Response [200]>
  ```

  **body: _t.BodyType**
    서버로 보낼 요청 본문.

  **deregister_hook(*event: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")*, *hook: _t.HookType*) → [bool](../python/builtins/functions.md#bool "(in Python v3.15)")**
    이전에 등록된 훅의 등록을 해제합니다. 훅이 있었으면 True를, 없었으면 False를 반환합니다.

  **headers: CaseInsensitiveDict[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [bytes](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")]**
    HTTP 헤더의 딕셔너리.

  **hooks: [dict](../python/builtins/stdtypes.md#dict "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [list](../python/builtins/stdtypes.md#list "(in Python v3.15)")[_t.HookType]]**
    내부에서 사용하는 콜백 훅의 딕셔너리.

  **method: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [None](../python/builtins/constants.md#None "(in Python v3.15)")**
    서버로 보낼 HTTP 동사.

  **property path_url: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")**
    사용할 경로 URL을 만듭니다.

  **prepare(*method: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [None](../python/builtins/constants.md#None "(in Python v3.15)") = None*, *url: _t.UriType | [None](../python/builtins/constants.md#None "(in Python v3.15)") = None*, *headers: Mapping[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [str](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [bytes](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")] | [None](../python/builtins/constants.md#None "(in Python v3.15)") = None*, *files: _t.FilesType = None*, *data: _t.DataType = None*, *params: _t.ParamsType = None*, *auth: _t.AuthType = None*, *cookies: [RequestsCookieJar](#requests.cookies.RequestsCookieJar "requests.cookies.RequestsCookieJar") | CookieJar | [dict](../python/builtins/stdtypes.md#dict "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")] | [None](../python/builtins/constants.md#None "(in Python v3.15)") = None*, *hooks: _t.HooksInputType | [None](../python/builtins/constants.md#None "(in Python v3.15)") = None*, *json: _t.JsonType = None*) → [None](../python/builtins/constants.md#None "(in Python v3.15)")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/models/#PreparedRequest.prepare)**
    주어진 매개변수로 전체 요청을 준비합니다.

  **prepare_auth(*auth: _t.AuthType*, *url: _t.UriType = ''*) → [None](../python/builtins/constants.md#None "(in Python v3.15)")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/models/#PreparedRequest.prepare_auth)**
    주어진 HTTP 인증 데이터를 준비합니다.

  **prepare_body(*data: _t.DataType*, *files: _t.FilesType*, *json: _t.JsonType = None*) → [None](../python/builtins/constants.md#None "(in Python v3.15)")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/models/#PreparedRequest.prepare_body)**
    주어진 HTTP 본문 데이터를 준비합니다.

  **prepare_content_length(*body: _t.BodyType*) → [None](../python/builtins/constants.md#None "(in Python v3.15)")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/models/#PreparedRequest.prepare_content_length)**
    요청 메서드와 본문을 기반으로 Content-Length 헤더를 준비합니다

  **prepare_cookies(*cookies: [RequestsCookieJar](#requests.cookies.RequestsCookieJar "requests.cookies.RequestsCookieJar") | CookieJar | [dict](../python/builtins/stdtypes.md#dict "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")] | [None](../python/builtins/constants.md#None "(in Python v3.15)")*) → [None](../python/builtins/constants.md#None "(in Python v3.15)")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/models/#PreparedRequest.prepare_cookies)**
    주어진 HTTP 쿠키 데이터를 준비합니다.

    이 함수는 최종적으로 cookielib를 사용하여 주어진 쿠키에서 `Cookie` 헤더를 생성합니다. cookielib의 설계로 인해, 헤더가 이미 있으면 다시 생성되지 않으므로, 이 함수는 [`PreparedRequest`](#requests.PreparedRequest "requests.PreparedRequest") 객체의 수명 동안 한 번만 호출할 수 있습니다. “Cookie” 헤더를 미리 제거하지 않는 한, 이후의 `prepare_cookies` 호출은 실제로 아무런 효과가 없습니다.

  **prepare_headers(*headers: [Mapping](../python/library/collections.abc.md#collections.abc.Mapping "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [str](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [bytes](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")] | [None](../python/builtins/constants.md#None "(in Python v3.15)")*) → [None](../python/builtins/constants.md#None "(in Python v3.15)")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/models/#PreparedRequest.prepare_headers)**
    주어진 HTTP 헤더를 준비합니다.

  **prepare_hooks(*hooks: _t.HooksInputType | [None](../python/builtins/constants.md#None "(in Python v3.15)")*) → [None](../python/builtins/constants.md#None "(in Python v3.15)")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/models/#PreparedRequest.prepare_hooks)**
    주어진 훅을 준비합니다.

  **prepare_method(*method: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [None](../python/builtins/constants.md#None "(in Python v3.15)")*) → [None](../python/builtins/constants.md#None "(in Python v3.15)")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/models/#PreparedRequest.prepare_method)**
    주어진 HTTP 메서드를 준비합니다.

  **prepare_url(*url: _t.UriType*, *params: _t.ParamsType*) → [None](../python/builtins/constants.md#None "(in Python v3.15)")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/models/#PreparedRequest.prepare_url)**
    주어진 HTTP URL을 준비합니다.

  **register_hook(*event: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")*, *hook: Iterable[_t.HookType] | _t.HookType*) → [None](../python/builtins/constants.md#None "(in Python v3.15)")**
    훅을 제대로 등록합니다.

  **url: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [None](../python/builtins/constants.md#None "(in Python v3.15)")**
    요청을 보낼 HTTP URL.

**class requests.adapters.BaseAdapter[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/adapters/#BaseAdapter)**
  기본 전송 어댑터

  **close() → [None](../python/builtins/constants.md#None "(in Python v3.15)")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/adapters/#BaseAdapter.close)**
    어댑터별 항목을 정리합니다.

  **send(*request: [PreparedRequest](#requests.PreparedRequest "requests.PreparedRequest")*, *stream: [bool](../python/builtins/functions.md#bool "(in Python v3.15)") = False*, *timeout: _t.TimeoutType = None*, *verify: _t.VerifyType = True*, *cert: _t.CertType = None*, *proxies: [dict](../python/builtins/stdtypes.md#dict "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")] | [None](../python/builtins/constants.md#None "(in Python v3.15)") = None*) → [Response](#requests.Response "requests.Response")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/adapters/#BaseAdapter.send)**
    PreparedRequest 객체를 보냅니다. Response 객체를 반환합니다.

    **매개변수:**
      - **request** – 전송되는 `PreparedRequest`.
      - **stream** – (선택) 요청 내용을 스트리밍할지 여부.
      - **timeout** ([*float*](../python/builtins/functions.md#float "(in Python v3.15)") *or* [*tuple*](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")) – (선택) 포기하기 전에 서버가 데이터를 보낼 때까지 기다릴 시간. float 또는 [(연결 타임아웃, 읽기 타임아웃)](user/advanced.md#timeouts) 튜플입니다.
      - **verify** – (선택) 불리언이면 서버의 TLS 인증서를 검증할지 여부를 제어하고, 문자열이면 사용할 CA 번들의 경로여야 합니다
      - **cert** – (선택) 신뢰할, 사용자가 제공한 SSL 인증서.
      - **proxies** – (선택) 요청에 적용할 프록시 딕셔너리.

**class requests.adapters.HTTPAdapter(*pool_connections: [int](../python/builtins/functions.md#int "(in Python v3.15)") = 10*, *pool_maxsize: [int](../python/builtins/functions.md#int "(in Python v3.15)") = 10*, *max_retries: [int](../python/builtins/functions.md#int "(in Python v3.15)") | Retry = 0*, *pool_block: [bool](../python/builtins/functions.md#bool "(in Python v3.15)") = False*)[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/adapters/#HTTPAdapter)**
  urllib3용 내장 HTTP 어댑터.

  Transport Adapter 인터페이스를 구현하여, Requests 세션이 HTTP 및 HTTPS url에 접속하기 위한 일반적인 인터페이스를 제공합니다. 이 클래스는 일반적으로 내부에서 `Session` 클래스가 생성합니다.

  **매개변수:**
    - **pool_connections** – 캐시할 urllib3 연결 풀의 수.
    - **pool_maxsize** – 풀에 저장할 최대 연결 수.
    - **max_retries** – 각 연결이 시도해야 하는 최대 재시도 횟수. 참고로, 이는 실패한 DNS 조회, 소켓 연결, 연결 타임아웃에만 적용되며, 데이터가 서버에 도달한 요청에는 절대 적용되지 않습니다. 기본적으로 Requests는 실패한 연결을 재시도하지 않습니다. 요청을 재시도하는 조건을 세밀하게 제어해야 한다면, urllib3의 `Retry` 클래스를 임포트하여 대신 전달하세요.
    - **pool_block** – 연결 풀이 연결을 기다리며 블록해야 하는지 여부.

  사용법:

  ```python
  >>> import requests
  >>> s = requests.Session()
  >>> a = requests.adapters.HTTPAdapter(max_retries=3)
  >>> s.mount('http://', a)
  ```

  **add_headers(*request: [PreparedRequest](#requests.PreparedRequest "requests.PreparedRequest")*, *kwargs: Any*) → [None](../python/builtins/constants.md#None "(in Python v3.15)")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/adapters/#HTTPAdapter.add_headers)**
    연결에 필요한 헤더를 추가합니다. v2.0부터 기본적으로 아무것도 하지 않지만, [`HTTPAdapter`](#requests.adapters.HTTPAdapter "requests.adapters.HTTPAdapter")를 서브클래싱하는 사용자가 재정의할 수 있도록 남겨 두었습니다.

    이것은 사용자 코드에서 호출해서는 안 되며, [`HTTPAdapter`](#requests.adapters.HTTPAdapter "requests.adapters.HTTPAdapter")를 서브클래싱할 때 사용하기 위해서만 노출됩니다.

    **매개변수:**
      - **request** – 헤더를 추가할 `PreparedRequest`.
      - **kwargs** – send() 호출의 키워드 인자.

  **build_connection_pool_key_attributes(*request: [PreparedRequest](#requests.PreparedRequest "requests.PreparedRequest")*, *verify: _t.VerifyType*, *cert: _t.CertType = None*) → [tuple](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")[[dict](../python/builtins/stdtypes.md#dict "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), Any], [dict](../python/builtins/stdtypes.md#dict "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), Any]][[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/adapters/#HTTPAdapter.build_connection_pool_key_attributes)**
    연결을 반환하기 위해 urllib3이 사용하는 PoolKey 어트리뷰트를 만듭니다.

    이것은 PreparedRequest, 사용자가 지정한 verify 값, cert 매개변수의 값을 살펴보고, 주어진 urllib3 연결 풀에서 연결을 선택하는 데 사용할 PoolKey 값을 결정합니다.

    SSL 관련 풀 키 인자는 일관되게 설정되지 않습니다. 이 글을 쓰는 시점에는, 다음을 사용하여 해당 딕셔너리에 어떤 키가 있을 수 있는지 판단하세요:

    - `verify`가 `True`이면, `"ssl_context"`가 설정되며 기본 Requests SSL Context가 됩니다
    - `verify`가 `False`이면, `"ssl_context"`는 설정되지 않지만 `"cert_reqs"`는 설정됩니다
    - `verify`가 문자열이면(즉, 사용자가 지정한 신뢰 번들이면), 문자열이 [`os.path.isdir`](../python/library/os.path.md#os.path.isdir "(in Python v3.15)")이 인식하는 디렉터리가 아닌 경우 `"ca_certs"`가 설정되고, 그렇지 않으면 `"ca_cert_dir"`이 설정됩니다.
    - `"cert"`가 지정되면 `"cert_file"`이 항상 설정됩니다. `"cert"`가 두 번째 항목이 있는 튜플이면 `"key_file"`도 존재합니다

    이러한 설정을 재정의하려면, 이 클래스를 서브클래싱하고 이 메서드를 호출한 다음 위의 로직을 사용하여 원하는 대로 매개변수를 변경할 수 있습니다. 예를 들어, 사용자 정의 [`ssl.SSLContext`](../python/library/ssl.md#ssl.SSLContext "(in Python v3.15)")를 사용하려면, `"ssl_context"`를 설정하는 동시에 그 밖에 필요한 것에 따라 원하는 동작을 보장하도록 다른 키를 변경해야 합니다.

    **매개변수:**
      - **request** ([`PreparedRequest`](#requests.PreparedRequest "requests.models.PreparedRequest")) – 연결을 통해 전송되는 PreparedRequest.
      - **verify** – 불리언이면 서버의 TLS 인증서를 검증할지 여부를 제어하고, 문자열이면 사용할 CA 번들의 경로여야 합니다.
      - **cert** – (선택) 클라이언트 인증(mTLS라고도 함)을 위해 사용자가 제공한 SSL 인증서. 문자열(즉, 인증서와 키를 모두 담고 있는 파일의 경로)이거나, 인증서 파일 경로와 키 파일 경로로 된 길이 2의 튜플일 수 있습니다.

    **반환:**
      두 딕셔너리의 튜플. 첫 번째는 스킴, 호스트 이름, 포트를 포함하는 Pool Key의 “호스트 매개변수” 부분입니다. 두 번째는 SSLContext 관련 매개변수의 딕셔너리입니다.

  **build_response(*req: [PreparedRequest](#requests.PreparedRequest "requests.PreparedRequest")*, *resp: Any*) → [Response](#requests.Response "requests.Response")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/adapters/#HTTPAdapter.build_response)**
    urllib3 응답에서 [`Response`](#requests.Response "requests.Response") 객체를 만듭니다. 이것은 사용자 코드에서 호출해서는 안 되며, [`HTTPAdapter`](#requests.adapters.HTTPAdapter "requests.adapters.HTTPAdapter")를 서브클래싱할 때 사용하기 위해서만 노출됩니다

    **매개변수:**
      - **req** – 응답을 생성하는 데 사용된 `PreparedRequest`.
      - **resp** – urllib3 응답 객체.

    **반환 형식:**
      [requests.Response](#requests.Response "requests.Response")

  **cert_verify(*conn: Any*, *url: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")*, *verify: _t.VerifyType*, *cert: _t.CertType*) → [None](../python/builtins/constants.md#None "(in Python v3.15)")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/adapters/#HTTPAdapter.cert_verify)**
    SSL 인증서를 검증합니다. 이 메서드는 사용자 코드에서 호출해서는 안 되며, [`HTTPAdapter`](#requests.adapters.HTTPAdapter "requests.adapters.HTTPAdapter")를 서브클래싱할 때 사용하기 위해서만 노출됩니다.

    **매개변수:**
      - **conn** – 인증서와 연결된 urllib3 연결 객체.
      - **url** – 요청된 URL.
      - **verify** – 불리언이면 서버의 TLS 인증서를 검증할지 여부를 제어하고, 문자열이면 사용할 CA 번들의 경로여야 합니다
      - **cert** – 검증할 SSL 인증서.

  **close() → [None](../python/builtins/constants.md#None "(in Python v3.15)")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/adapters/#HTTPAdapter.close)**
    내부 상태를 폐기합니다.

    현재 이것은 PoolManager와 활성 ProxyManager를 닫으며, 이는 풀링된 모든 연결을 닫습니다.

  **get_connection(*url: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")*, *proxies: [dict](../python/builtins/stdtypes.md#dict "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")] | [None](../python/builtins/constants.md#None "(in Python v3.15)") = None*) → HTTPConnectionPool[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/adapters/#HTTPAdapter.get_connection)**
    사용 중단됨: Requests>=2.32.2를 사용하는 HTTPAdapter의 모든 서브클래스는 get_connection_with_tls_context로 이동해야 합니다.

    주어진 URL에 대한 urllib3 연결을 반환합니다. 이것은 사용자 코드에서 호출해서는 안 되며, [`HTTPAdapter`](#requests.adapters.HTTPAdapter "requests.adapters.HTTPAdapter")를 서브클래싱할 때 사용하기 위해서만 노출됩니다.

    **매개변수:**
      - **url** – 연결할 URL.
      - **proxies** – (선택) 이 요청에 사용되는 Requests 스타일의 프록시 딕셔너리.

    **반환 형식:**
      urllib3.HTTPConnectionPool

  **get_connection_with_tls_context(*request: [PreparedRequest](#requests.PreparedRequest "requests.PreparedRequest")*, *verify: _t.VerifyType*, *proxies: [dict](../python/builtins/stdtypes.md#dict "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")] | [None](../python/builtins/constants.md#None "(in Python v3.15)") = None*, *cert: _t.CertType = None*) → HTTPConnectionPool[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/adapters/#HTTPAdapter.get_connection_with_tls_context)**
    주어진 요청과 TLS 설정에 대한 urllib3 연결을 반환합니다. 이것은 사용자 코드에서 호출해서는 안 되며, [`HTTPAdapter`](#requests.adapters.HTTPAdapter "requests.adapters.HTTPAdapter")를 서브클래싱할 때 사용하기 위해서만 노출됩니다.

    **매개변수:**
      - **request** – 연결을 통해 전송될 `PreparedRequest` 객체.
      - **verify** – 불리언이면 서버의 TLS 인증서를 검증할지 여부를 제어하고, 문자열이면 사용할 CA 번들의 경로여야 합니다.
      - **proxies** – (선택) 요청에 적용할 프록시 딕셔너리.
      - **cert** – (선택) 클라이언트 인증(mTLS라고도 함)에 사용할, 사용자가 제공한 SSL 인증서.

    **반환 형식:**
      urllib3.HTTPConnectionPool

  **init_poolmanager(*connections: [int](../python/builtins/functions.md#int "(in Python v3.15)")*, *maxsize: [int](../python/builtins/functions.md#int "(in Python v3.15)")*, *block: [bool](../python/builtins/functions.md#bool "(in Python v3.15)") = False*, *pool_kwargs: [Any](../python/library/typing.md#typing.Any "(in Python v3.15)")*) → [None](../python/builtins/constants.md#None "(in Python v3.15)")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/adapters/#HTTPAdapter.init_poolmanager)**
    urllib3 PoolManager를 초기화합니다.

    이 메서드는 사용자 코드에서 호출해서는 안 되며, [`HTTPAdapter`](#requests.adapters.HTTPAdapter "requests.adapters.HTTPAdapter")를 서브클래싱할 때 사용하기 위해서만 노출됩니다.

    **매개변수:**
      - **connections** – 캐시할 urllib3 연결 풀의 수.
      - **maxsize** – 풀에 저장할 최대 연결 수.
      - **block** – 사용할 수 있는 빈 연결이 없으면 블록합니다.
      - **pool_kwargs** – Pool Manager를 초기화하는 데 사용되는 추가 키워드 인자.

  **proxy_headers(*proxy: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")*) → [dict](../python/builtins/stdtypes.md#dict "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")][[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/adapters/#HTTPAdapter.proxy_headers)**
    프록시를 통해 전송되는 모든 요청에 추가할 헤더의 딕셔너리를 반환합니다. 이는 urllib3의 마법과 함께 동작하여, CONNECT가 사용되는 경우 터널링된 요청이 아니라 프록시로 헤더가 올바르게 전송되도록 합니다.

    이것은 사용자 코드에서 호출해서는 안 되며, [`HTTPAdapter`](#requests.adapters.HTTPAdapter "requests.adapters.HTTPAdapter")를 서브클래싱할 때 사용하기 위해서만 노출됩니다.

    **매개변수:**
      **proxy** – 이 요청에 사용되는 프록시의 url.

    **반환 형식:**
      [dict](../python/builtins/stdtypes.md#dict "(in Python v3.15)")

  **proxy_manager_for(*proxy: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")*, *proxy_kwargs: [Any](../python/library/typing.md#typing.Any "(in Python v3.15)")*) → [Any](../python/library/typing.md#typing.Any "(in Python v3.15)")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/adapters/#HTTPAdapter.proxy_manager_for)**
    주어진 프록시에 대한 urllib3 ProxyManager를 반환합니다.

    이 메서드는 사용자 코드에서 호출해서는 안 되며, [`HTTPAdapter`](#requests.adapters.HTTPAdapter "requests.adapters.HTTPAdapter")를 서브클래싱할 때 사용하기 위해서만 노출됩니다.

    **매개변수:**
      - **proxy** – urllib3 ProxyManager를 반환할 프록시.
      - **proxy_kwargs** – Proxy Manager를 구성하는 데 사용되는 추가 키워드 인자.

    **반환:**
      ProxyManager

    **반환 형식:**
      urllib3.ProxyManager

  **request_url(*request: [PreparedRequest](#requests.PreparedRequest "requests.PreparedRequest")*, *proxies: [dict](../python/builtins/stdtypes.md#dict "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")] | [None](../python/builtins/constants.md#None "(in Python v3.15)")*) → [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/adapters/#HTTPAdapter.request_url)**
    최종 요청을 보낼 때 사용할 url을 얻습니다.

    메시지가 HTTP 프록시를 통해 전송되는 경우, 전체 URL을 사용해야 합니다. 그렇지 않으면 URL의 경로 부분만 사용해야 합니다.

    이것은 사용자 코드에서 호출해서는 안 되며, [`HTTPAdapter`](#requests.adapters.HTTPAdapter "requests.adapters.HTTPAdapter")를 서브클래싱할 때 사용하기 위해서만 노출됩니다.

    **매개변수:**
      - **request** – 전송되는 `PreparedRequest`.
      - **proxies** – 스킴 또는 스킴과 호스트를 프록시 URL에 매핑하는 딕셔너리.

    **반환 형식:**
      [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")

  **send(*request: [PreparedRequest](#requests.PreparedRequest "requests.PreparedRequest")*, *stream: [bool](../python/builtins/functions.md#bool "(in Python v3.15)") = False*, *timeout: _t.TimeoutType = None*, *verify: _t.VerifyType = True*, *cert: _t.CertType = None*, *proxies: [dict](../python/builtins/stdtypes.md#dict "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")] | [None](../python/builtins/constants.md#None "(in Python v3.15)") = None*) → [Response](#requests.Response "requests.Response")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/adapters/#HTTPAdapter.send)**
    PreparedRequest 객체를 보냅니다. Response 객체를 반환합니다.

    **매개변수:**
      - **request** – 전송되는 `PreparedRequest`.
      - **stream** – (선택) 요청 내용을 스트리밍할지 여부.
      - **timeout** ([*float*](../python/builtins/functions.md#float "(in Python v3.15)") *or* [*tuple*](../python/builtins/stdtypes.md#tuple "(in Python v3.15)") *or* *urllib3 Timeout object*) – (선택) 포기하기 전에 서버가 데이터를 보낼 때까지 기다릴 시간. float 또는 [(연결 타임아웃, 읽기 타임아웃)](user/advanced.md#timeouts) 튜플입니다.
      - **verify** – (선택) 불리언이면 서버의 TLS 인증서를 검증할지 여부를 제어하고, 문자열이면 사용할 CA 번들의 경로여야 합니다
      - **cert** – (선택) 신뢰할, 사용자가 제공한 SSL 인증서.
      - **proxies** – (선택) 요청에 적용할 프록시 딕셔너리.

    **반환 형식:**
      [requests.Response](#requests.Response "requests.Response")

## 인증

**class requests.auth.AuthBase[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/auth/#AuthBase)**
  모든 인증 구현이 파생되는 기본 클래스

**class requests.auth.HTTPBasicAuth(*username: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")*, *password: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")*)[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/auth/#HTTPBasicAuth)**

**class requests.auth.HTTPBasicAuth(*username: [bytes](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")*, *password: [bytes](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")*)**
  주어진 Request 객체에 HTTP Basic 인증을 첨부합니다.

**class requests.auth.HTTPProxyAuth(*username: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")*, *password: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")*)[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/auth/#HTTPProxyAuth)**

**class requests.auth.HTTPProxyAuth(*username: [bytes](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")*, *password: [bytes](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")*)**
  주어진 Request 객체에 HTTP Proxy 인증을 첨부합니다.

**class requests.auth.HTTPDigestAuth(*username: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")*, *password: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")*)[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/auth/#HTTPDigestAuth)**

**class requests.auth.HTTPDigestAuth(*username: [bytes](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")*, *password: [bytes](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")*)**
  주어진 Request 객체에 HTTP Digest 인증을 첨부합니다.

## 인코딩

**requests.utils.get_encodings_from_content(*content: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")*) → [list](../python/builtins/stdtypes.md#list "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)")][[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/utils/#get_encodings_from_content)**
  주어진 내용 문자열에서 인코딩을 반환합니다.

  **매개변수:**
    **content** – 인코딩을 추출할 바이트 문자열.

**requests.utils.get_encoding_from_headers(*headers: CaseInsensitiveDict[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)")]*) → [str](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [None](../python/builtins/constants.md#None "(in Python v3.15)")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/utils/#get_encoding_from_headers)**
  주어진 HTTP 헤더 딕셔너리에서 인코딩을 반환합니다.

  **매개변수:**
    **headers** – 인코딩을 추출할 딕셔너리.

  **반환 형식:**
    [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")

**requests.utils.get_unicode_from_response(*r: [Response](#requests.Response "requests.Response")*) → [str](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [bytes](../python/builtins/stdtypes.md#bytes "(in Python v3.15)") | [None](../python/builtins/constants.md#None "(in Python v3.15)")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/utils/#get_unicode_from_response)**
  요청된 내용을 유니코드로 반환합니다.

  **매개변수:**
    **r** – 유니코드 내용을 가져올 Response 객체.

  시도하는 순서:

  1. content-type의 charset
  2. 폴백하여 모든 유니코드 문자를 대체

  **반환 형식:**
    [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")

## 쿠키

**requests.utils.dict_from_cookiejar(*cj: CookieJar*) → [dict](../python/builtins/stdtypes.md#dict "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [str](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [None](../python/builtins/constants.md#None "(in Python v3.15)")][[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/utils/#dict_from_cookiejar)**
  CookieJar에서 키/값 딕셔너리를 반환합니다.

  **매개변수:**
    **cj** – 쿠키를 추출할 CookieJar 객체.

  **반환 형식:**
    [dict](../python/builtins/stdtypes.md#dict "(in Python v3.15)")

**requests.utils.add_dict_to_cookiejar(*cj: CookieJar*, *cookie_dict: [dict](../python/builtins/stdtypes.md#dict "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")]*) → CookieJar[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/utils/#add_dict_to_cookiejar)**
  키/값 딕셔너리에서 CookieJar를 반환합니다.

  **매개변수:**
    - **cj** – 쿠키를 삽입할 CookieJar.
    - **cookie_dict** – CookieJar에 삽입할 키/값의 딕셔너리.

  **반환 형식:**
    CookieJar

**requests.cookies.cookiejar_from_dict(*cookie_dict: [dict](../python/builtins/stdtypes.md#dict "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")] | [None](../python/builtins/constants.md#None "(in Python v3.15)")*, *cookiejar: [None](../python/builtins/constants.md#None "(in Python v3.15)") = None*, *overwrite: [bool](../python/builtins/functions.md#bool "(in Python v3.15)") = True*) → [RequestsCookieJar](#requests.cookies.RequestsCookieJar "requests.cookies.RequestsCookieJar")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/cookies/#cookiejar_from_dict)**

**requests.cookies.cookiejar_from_dict(*cookie_dict: [dict](../python/builtins/stdtypes.md#dict "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")] | [None](../python/builtins/constants.md#None "(in Python v3.15)")*, *cookiejar: _CookieJarT*, *overwrite: [bool](../python/builtins/functions.md#bool "(in Python v3.15)") = True*) → _CookieJarT**
  키/값 딕셔너리에서 CookieJar를 반환합니다.

  **매개변수:**
    - **cookie_dict** – CookieJar에 삽입할 키/값의 딕셔너리.
    - **cookiejar** – (선택) 쿠키를 추가할 cookiejar.
    - **overwrite** – (선택) False이면 이미 저장소에 있는 쿠키를 새 쿠키로 교체하지 않습니다.

  **반환 형식:**
    CookieJar

**class requests.cookies.RequestsCookieJar(*policy=None*)[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/cookies/#RequestsCookieJar)**
  호환성 클래스. http.cookiejar.CookieJar이지만 dict 인터페이스를 노출합니다.

  일부 클라이언트는 response.cookies와 session.cookies가 dict 연산을 지원할 것으로 기대할 수 있으므로, CookieJar를 지정하지 않은 요청과 세션을 위해 기본적으로 만드는 CookieJar입니다.

  Requests는 내부적으로 dict 인터페이스를 사용하지 않습니다. 외부 클라이언트 코드와의 호환성을 위한 것일 뿐입니다. 모든 requests 코드는 `LWPCookieJar`와 `FileCookieJar` 등 외부에서 제공된 `CookieJar` 인스턴스와도 바로 동작해야 합니다.

  일반 CookieJar와 달리 이 클래스는 피클할 수 있습니다.

  경고

  일반적으로 O(1)인 딕셔너리 연산이 O(n)일 수 있습니다.

  **add_cookie_header(*request*)**
    요청(urllib.request.Request 객체)에 올바른 Cookie: 헤더를 추가합니다.

    policy.hide_cookie2가 참이 아니면 Cookie2 헤더도 추가됩니다.

  **clear(*domain=None*, *path=None*, *name=None*)**
    일부 쿠키를 지웁니다.

    인자 없이 이 메서드를 호출하면 모든 쿠키가 지워집니다. 인자가 하나 주어지면 해당 도메인에 속한 쿠키만 제거됩니다. 인자가 두 개 주어지면 해당 도메인 내의 지정된 경로에 속한 쿠키가 제거됩니다. 인자가 세 개 주어지면 지정된 이름, 경로, 도메인을 가진 쿠키가 제거됩니다.

    일치하는 쿠키가 없으면 KeyError를 발생시킵니다.

  **clear_expired_cookies()**
    만료된 모든 쿠키를 버립니다.

    아마도 이 메서드를 호출할 필요는 없을 것입니다. 만료된 쿠키는 (DefaultCookiePolicy를 사용하는 경우) 절대 서버로 다시 전송되지 않고, 이 메서드는 CookieJar 자체가 가끔 호출하며, .save() 메서드는 (참인 ignore_expires 인자를 전달하여 달리 요청하지 않는 한) 어차피 만료된 쿠키를 저장하지 않습니다.

  **clear_session_cookies()**
    모든 세션 쿠키를 버립니다.

    참인 ignore_discard 인자를 전달하여 달리 요청하지 않는 한, .save() 메서드는 어차피 세션 쿠키를 저장하지 않는다는 점에 유의하세요.

  **copy() → [RequestsCookieJar](#requests.cookies.RequestsCookieJar "requests.cookies.RequestsCookieJar")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/cookies/#RequestsCookieJar.copy)**
    이 RequestsCookieJar의 사본을 반환합니다.

  **extract_cookies(*response*, *request*)**
    주어진 요청에 대해 허용되는 경우 응답에서 쿠키를 추출합니다.

  **get(*name: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")*, *default: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [None](../python/builtins/constants.md#None "(in Python v3.15)") = None*, *domain: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [None](../python/builtins/constants.md#None "(in Python v3.15)") = None*, *path: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [None](../python/builtins/constants.md#None "(in Python v3.15)") = None*) → [str](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [None](../python/builtins/constants.md#None "(in Python v3.15)")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/cookies/#RequestsCookieJar.get)**
    여러 도메인에서 하나의 쿠키 저장소를 사용할 때 생기는 이름 충돌을 해결하기 위해, 선택적 domain과 path 인자도 지원하는 dict류 get().

    경고

    연산은 O(1)이 아니라 O(n)입니다.

  **get_dict(*domain: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [None](../python/builtins/constants.md#None "(in Python v3.15)") = None*, *path: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [None](../python/builtins/constants.md#None "(in Python v3.15)") = None*) → [dict](../python/builtins/stdtypes.md#dict "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [str](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [None](../python/builtins/constants.md#None "(in Python v3.15)")][[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/cookies/#RequestsCookieJar.get_dict)**
    선택적 도메인과 경로를 인자로 받아, 요구 사항을 충족하는 쿠키의 이름-값 쌍으로 된 일반 Python 딕셔너리를 반환합니다.

    **반환 형식:**
      [dict](../python/builtins/stdtypes.md#dict "(in Python v3.15)")

  **get_policy() → [CookiePolicy](../python/library/http.cookiejar.md#http.cookiejar.CookiePolicy "(in Python v3.15)")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/cookies/#RequestsCookieJar.get_policy)**
    사용된 CookiePolicy 인스턴스를 반환합니다.

  **items() → [list](../python/builtins/stdtypes.md#list "(in Python v3.15)")[[tuple](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [str](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [None](../python/builtins/constants.md#None "(in Python v3.15)")]][[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/cookies/#RequestsCookieJar.items)**
    저장소에 있는 이름-값 튜플의 리스트를 반환하는 dict류 items(). 클라이언트 코드가 `dict(RequestsCookieJar)`를 호출하여 키 값 쌍의 일반 python 딕셔너리를 얻을 수 있게 합니다.

    더 보기

    keys()와 values().

  **iteritems() → [Iterator](../python/library/collections.abc.md#collections.abc.Iterator "(in Python v3.15)")[[tuple](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [str](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [None](../python/builtins/constants.md#None "(in Python v3.15)")]][[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/cookies/#RequestsCookieJar.iteritems)**
    저장소에 있는 이름-값 튜플의 이터레이터를 반환하는 dict류 iteritems().

    더 보기

    iterkeys()와 itervalues().

  **iterkeys() → [Iterator](../python/library/collections.abc.md#collections.abc.Iterator "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)")][[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/cookies/#RequestsCookieJar.iterkeys)**
    저장소에 있는 쿠키 이름의 이터레이터를 반환하는 dict류 iterkeys().

    더 보기

    itervalues()와 iteritems().

  **itervalues() → [Iterator](../python/library/collections.abc.md#collections.abc.Iterator "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [None](../python/builtins/constants.md#None "(in Python v3.15)")][[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/cookies/#RequestsCookieJar.itervalues)**
    저장소에 있는 쿠키 값의 이터레이터를 반환하는 dict류 itervalues().

    더 보기

    iterkeys()와 iteritems().

  **keys() → [list](../python/builtins/stdtypes.md#list "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)")][[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/cookies/#RequestsCookieJar.keys)**
    저장소에 있는 쿠키 이름의 리스트를 반환하는 dict류 keys().

    더 보기

    values()와 items().

  **list_domains() → [list](../python/builtins/stdtypes.md#list "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)")][[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/cookies/#RequestsCookieJar.list_domains)**
    저장소에 있는 모든 도메인을 나열하는 유틸리티 메서드.

  **list_paths() → [list](../python/builtins/stdtypes.md#list "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)")][[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/cookies/#RequestsCookieJar.list_paths)**
    저장소에 있는 모든 경로를 나열하는 유틸리티 메서드.

  **make_cookies(*response*, *request*)**
    응답 객체에서 추출한 Cookie 객체의 시퀀스를 반환합니다.

  **multiple_domains() → [bool](../python/builtins/functions.md#bool "(in Python v3.15)")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/cookies/#RequestsCookieJar.multiple_domains)**
    저장소에 여러 도메인이 있으면 True를 반환합니다. 그렇지 않으면 False를 반환합니다.

    **반환 형식:**
      [bool](../python/builtins/functions.md#bool "(in Python v3.15)")

  **pop(*k*[, *d*]) → v, remove specified key and return the corresponding**
    값. 키를 찾을 수 없으면 d가 주어진 경우 d를 반환하고, 그렇지 않으면 KeyError가 발생합니다.

  **popitem() → (k, v), remove and return some (key, value) pair**
    2-튜플로 반환합니다. 단, D가 비어 있으면 KeyError를 발생시킵니다.

  **set(*name: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")*, *value: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [Morsel](../python/library/http.cookies.md#http.cookies.Morsel "(in Python v3.15)")[[dict](../python/builtins/stdtypes.md#dict "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")]] | [None](../python/builtins/constants.md#None "(in Python v3.15)")*, *kwargs: [Any](../python/library/typing.md#typing.Any "(in Python v3.15)")*) → [Cookie](../python/library/http.cookiejar.md#http.cookiejar.Cookie "(in Python v3.15)") | [None](../python/builtins/constants.md#None "(in Python v3.15)")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/cookies/#RequestsCookieJar.set)**
    여러 도메인에서 하나의 쿠키 저장소를 사용할 때 생기는 이름 충돌을 해결하기 위해, 선택적 domain과 path 인자도 지원하는 dict류 set().

  **set_cookie(*cookie: [Cookie](../python/library/http.cookiejar.md#http.cookiejar.Cookie "(in Python v3.15)")*, args: [Any](../python/library/typing.md#typing.Any "(in Python v3.15)")*, *kwargs: [Any](../python/library/typing.md#typing.Any "(in Python v3.15)")*) → [None](../python/builtins/constants.md#None "(in Python v3.15)")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/cookies/#RequestsCookieJar.set_cookie)**
    설정해야 하는지 여부를 확인하지 않고 쿠키를 설정합니다.

  **set_cookie_if_ok(*cookie*, *request*)**
    정책이 허용하면 쿠키를 설정합니다.

  **setdefault(*k*[, *d*]) → D.get(k,d), also set D[k]=d if k not in D**

  **update(*other: CookieJar | SupportsKeysAndGetItem[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")]*) → [None](../python/builtins/constants.md#None "(in Python v3.15)")[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/cookies/#RequestsCookieJar.update)**
    다른 CookieJar나 dict류 객체의 쿠키로 이 저장소를 업데이트합니다

  **values() → [list](../python/builtins/stdtypes.md#list "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [None](../python/builtins/constants.md#None "(in Python v3.15)")][[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/cookies/#RequestsCookieJar.values)**
    저장소에 있는 쿠키 값의 리스트를 반환하는 dict류 values().

    더 보기

    keys()와 items().

**class requests.cookies.CookieConflictError[[소스]](https://requests.readthedocs.io/en/latest/_modules/requests/cookies/#CookieConflictError)**
  쿠키 저장소에서 지정된 기준을 충족하는 쿠키가 두 개 있습니다. 더 구체적으로 지정하려면 .get과 .set을 사용하고 domain과 path 인자를 포함하세요.

  **add_note(*object*, */*)**
    Exception.add_note(note) – 예외에 메모를 추가합니다

  **with_traceback(*object*, */*)**
    Exception.with_traceback(tb) – self.__traceback__을 tb로 설정하고 self를 반환합니다.

## 상태 코드 조회

**requests.codes**
  {}의 별칭

`codes` 객체는 HTTP 상태의 일반적인 이름에서 숫자 코드로의 매핑을 정의하며, 어트리뷰트나 딕셔너리 항목으로 접근할 수 있습니다.

예:

```python
>>> import requests
>>> requests.codes['temporary_redirect']
307
>>> requests.codes.teapot
418
>>> requests.codes['\o/']
200
```

일부 코드에는 여러 이름이 있으며, 이름의 대문자 버전과 소문자 버전이 모두 허용됩니다. 예를 들어, `codes.ok`, `codes.OK`, `codes.okay`는 모두 HTTP 상태 코드 200에 해당합니다.

- 100: `continue`
- 101: `switching_protocols`
- 102: `processing`, `early-hints`
- 103: `checkpoint`
- 122: `uri_too_long`, `request_uri_too_long`
- 200: `ok`, `okay`, `all_ok`, `all_okay`, `all_good`, `\o/`, `✓`
- 201: `created`
- 202: `accepted`
- 203: `non_authoritative_info`, `non_authoritative_information`
- 204: `no_content`
- 205: `reset_content`, `reset`
- 206: `partial_content`, `partial`
- 207: `multi_status`, `multiple_status`, `multi_stati`, `multiple_stati`
- 208: `already_reported`
- 226: `im_used`
- 300: `multiple_choices`
- 301: `moved_permanently`, `moved`, `\o-`
- 302: `found`
- 303: `see_other`, `other`
- 304: `not_modified`
- 305: `use_proxy`
- 306: `switch_proxy`
- 307: `temporary_redirect`, `temporary_moved`, `temporary`
- 308: `permanent_redirect`, `resume_incomplete`, `resume`
- 400: `bad_request`, `bad`
- 401: `unauthorized`
- 402: `payment_required`, `payment`
- 403: `forbidden`
- 404: `not_found`, `-o-`
- 405: `method_not_allowed`, `not_allowed`
- 406: `not_acceptable`
- 407: `proxy_authentication_required`, `proxy_auth`, `proxy_authentication`
- 408: `request_timeout`, `timeout`
- 409: `conflict`
- 410: `gone`
- 411: `length_required`
- 412: `precondition_failed`, `precondition`
- 413: `request_entity_too_large`, `content_too_large`
- 414: `request_uri_too_large`, `uri_too_long`
- 415: `unsupported_media_type`, `unsupported_media`, `media_type`
- 416: `requested_range_not_satisfiable`, `requested_range`, `range_not_satisfiable`
- 417: `expectation_failed`
- 418: `im_a_teapot`, `teapot`, `i_am_a_teapot`
- 421: `misdirected_request`
- 422: `unprocessable_entity`, `unprocessable`, `unprocessable_content`
- 423: `locked`
- 424: `failed_dependency`, `dependency`
- 425: `unordered_collection`, `unordered`, `too_early`
- 426: `upgrade_required`, `upgrade`
- 428: `precondition_required`, `precondition`
- 429: `too_many_requests`, `too_many`
- 431: `header_fields_too_large`, `fields_too_large`
- 444: `no_response`, `none`
- 449: `retry_with`, `retry`
- 450: `blocked_by_windows_parental_controls`, `parental_controls`
- 451: `unavailable_for_legal_reasons`, `legal_reasons`
- 499: `client_closed_request`
- 500: `internal_server_error`, `server_error`, `/o\`, `✗`
- 501: `not_implemented`
- 502: `bad_gateway`
- 503: `service_unavailable`, `unavailable`
- 504: `gateway_timeout`
- 505: `http_version_not_supported`, `http_version`
- 506: `variant_also_negotiates`
- 507: `insufficient_storage`
- 509: `bandwidth_limit_exceeded`, `bandwidth`
- 510: `not_extended`
- 511: `network_authentication_required`, `network_auth`, `network_authentication`

## 1.x로 마이그레이션하기

이 섹션에서는 0.x와 1.x의 주요 차이점을 자세히 설명하며, 업그레이드의 고통을 덜어 주기 위한 것입니다.

### API 변경 사항

- `Response.json`은 이제 응답의 프로퍼티가 아니라 콜러블입니다.

  ```python
  import requests
  r = requests.get('https://api.github.com/events')
  r.json()   # This *call* raises an exception if JSON decoding fails
  ```
- `Session` API가 변경되었습니다. Session 객체는 더 이상 매개변수를 받지 않습니다. `Session`은 이제 대문자로 시작하지만, 하위 호환성을 위해 여전히 소문자 `session`으로 인스턴스화할 수 있습니다.

  ```python
  s = requests.Session()    # formerly, session took parameters
  s.auth = auth
  s.headers.update(headers)
  r = s.get('https://httpbin.org/headers')
  ```
- ‘response’를 제외한 모든 요청 훅이 제거되었습니다.
- 인증 도우미가 별도의 모듈로 분리되었습니다. [requests-oauthlib](https://github.com/requests/requests-oauthlib)와 [requests-kerberos](https://github.com/requests/requests-kerberos)를 참조하세요.

- 요청 스트리밍을 위한 매개변수가 `prefetch`에서 `stream`으로 변경되었고 로직이 반전되었습니다. 또한 이제 원시 응답을 읽으려면 `stream`이 필요합니다.

  ```python
  # in 0.x, passing prefetch=False would accomplish the same thing
  r = requests.get('https://api.github.com/events', stream=True)
  for chunk in r.iter_content(8192):
      ...
  ```
- requests 메서드의 `config` 매개변수가 제거되었습니다. keep-alive와 최대 리디렉션 횟수 같은 옵션 일부는 이제 `Session`에서 구성됩니다. 상세 출력 옵션은 로깅을 구성하여 처리해야 합니다.

  ```python
  import requests
  import logging

  # Enabling debugging at http.client level (requests->urllib3->http.client)
  # you will see the REQUEST, including HEADERS and DATA, and RESPONSE with HEADERS but without DATA.
  # the only thing missing will be the response.body which is not logged.
  try: # for Python 3
      from http.client import HTTPConnection
  except ImportError:
      from httplib import HTTPConnection
  HTTPConnection.debuglevel = 1

  logging.basicConfig() # you need to initialize logging, otherwise you will not see anything from requests
  logging.getLogger().setLevel(logging.DEBUG)
  requests_log = logging.getLogger("urllib3")
  requests_log.setLevel(logging.DEBUG)
  requests_log.propagate = True

  requests.get('https://httpbin.org/headers')
  ```

### 라이선스

API와 관련 없는 한 가지 핵심 차이점은 라이선스가 [ISC](https://opensource.org/licenses/ISC) 라이선스에서 [Apache 2.0](https://opensource.org/licenses/Apache-2.0) 라이선스로 변경된 것입니다. Apache 2.0 라이선스는 Requests에 대한 기여에도 Apache 2.0 라이선스가 적용되도록 보장합니다.

## 2.x로 마이그레이션하기

1.0 릴리스와 비교하면 하위 호환되지 않는 변경 사항이 상대적으로 적지만, 이 메이저 릴리스에는 여전히 알아 두어야 할 몇 가지 문제가 있습니다.

새 API, 관련 GitHub 이슈에 대한 링크, 일부 버그 수정을 포함하여 이 릴리스의 변경 사항에 대한 자세한 내용은 이 주제에 대한 Cory의 [blog](https://lukasa.co.uk/2013/09/Requests_20/)를 읽어 보세요.

### API 변경 사항

- Requests가 예외를 처리하는 방식에 몇 가지 변경 사항이 있었습니다. `RequestException`은 오류 유형을 더 정확하게 분류하기 위해 이제 `RuntimeError`가 아니라 `IOError`의 서브클래스입니다. 또한 이제 유효하지 않은 URL 이스케이프 시퀀스는 `ValueError`가 아니라 `RequestException`의 서브클래스를 발생시킵니다.

  ```python
  requests.get('http://%zz/')   # raises requests.exceptions.InvalidURL
  ```

  마지막으로, 잘못된 청크 인코딩으로 인한 `httplib.IncompleteRead` 예외는 이제 대신 Requests `ChunkedEncodingError`를 발생시킵니다.
- 프록시 API가 약간 변경되었습니다. 이제 프록시 URL에 스킴이 필요합니다.

  ```python
  proxies = {
    "http": "10.10.1.10:3128",    # use http://10.10.1.10:3128 instead
  }

  # In requests 1.x, this was legal, in requests 2.x,
  #  this raises requests.exceptions.MissingSchema
  requests.get("http://example.org", proxies=proxies)
  ```

### 동작 변경 사항

- `headers` 딕셔너리의 키는 이제 모든 Python 버전에서 네이티브 문자열입니다. 즉, Python 2에서는 바이트 문자열이고 Python 3에서는 유니코드입니다. 키가 네이티브 문자열이 아니면(Python 2에서 유니코드이거나 Python 3에서 바이트 문자열이면) UTF-8 인코딩으로 가정하여 네이티브 문자열 타입으로 변환됩니다.
- `headers` 딕셔너리의 값은 항상 문자열이어야 합니다. 이는 1.0 이전부터 프로젝트의 입장이었지만, 최근 변경(버전 2.11.0 이후)에서 이를 더 엄격하게 시행합니다. 가능하면 헤더 값을 유니코드로 전달하지 않는 것이 좋습니다.
