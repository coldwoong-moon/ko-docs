<!-- 원문: https://docs.aiohttp.org/en/stable/client_reference.html | aiohttp 3.14.5 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 클라이언트 레퍼런스

## 클라이언트 세션

클라이언트 세션은 HTTP 요청을 보낼 때 권장되는 인터페이스입니다.

세션은 *커넥션 풀*(*커넥터* 인스턴스)을 캡슐화하며 기본적으로 keepalive를 지원합니다. 애플리케이션의 수명 동안 알 수 없는 많은 수의 서로 다른 서버에 연결하는 것이 아니라면, 커넥션 풀링의 이점을 얻도록 애플리케이션의 수명 동안 세션을 하나만 사용할 것을 권장합니다.

사용 예:

```python
import aiohttp
import asyncio

async def fetch(client):
    async with client.get('http://python.org') as resp:
        assert resp.status == 200
        return await resp.text()

async def main():
    async with aiohttp.ClientSession() as client:
        html = await fetch(client)
        print(html)

asyncio.run(main())
```

클라이언트 세션은 스스로 닫히는 컨텍스트 관리자 프로토콜을 지원합니다.

**class aiohttp.ClientSession(*base_url=None*, *, *connector=None*, *cookies=None*, *headers=None*, *skip_auto_headers=None*, *auth=None*, *json_serialize=json.dumps*, *request_class=ClientRequest*, *response_class=ClientResponse*, *ws_response_class=ClientWebSocketResponse*, *version=aiohttp.HttpVersion11*, *cookie_jar=None*, *connector_owner=True*, *raise_for_status=False*, *timeout=sentinel*, *auto_decompress=True*, *trust_env=False*, *requote_redirect_url=True*, *trace_configs=None*, *middlewares=()*, *read_bufsize=218*, *max_line_size=8190*, *max_field_size=8190*, *max_headers=128*, *fallback_charset_resolver=lambda r, b: ...*, *ssl_shutdown_timeout=0*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client.html#ClientSession)**
  클라이언트 세션을 만들고 요청을 보내기 위한 클래스입니다.

  **매개변수:**
    - **base_url** –

      URL의 기본 부분(선택 사항). 설정하면 요청 호출에서 상대 URL에 기본 부분을 결합할 수 있습니다. URL에 경로가 있으면 (<https://docs.aiohttp.org/en/stable/> 처럼) 반드시 `/`로 끝나야 합니다.

      URL 결합은 [**RFC 3986**](https://datatracker.ietf.org/doc/html/rfc3986.html)을 따른다는 점에 유의하세요. 즉 가장 흔한 경우 요청 URL은 슬래시로 시작하지 않아야 합니다. 예:

      ```python
      session = ClientSession(base_url="http://example.com/foo/")

      await session.request("GET", "bar")
      # request for http://example.com/foo/bar

      await session.request("GET", "/bar")
      # request for http://example.com/bar
      ```

      버전 3.8에 추가.

      버전 3.12에서 변경: 클라이언트 세션에서 기본 URL을 절대 URL로 재정의하는 기능을 추가했습니다.
    - **connector** ([*aiohttp.BaseConnector*](#aiohttp.BaseConnector "aiohttp.BaseConnector")) – 커넥션 풀링을 지원하는 BaseConnector 서브클래스 인스턴스.
    - **cookies** ([*dict*](../python/builtins/stdtypes.md#dict "(in Python v3.15)")) – 요청과 함께 보낼 쿠키(선택 사항)
    - **headers** –

      모든 요청에 보낼 HTTP 헤더(선택 사항).

      *키-값 쌍의 이터러블* 또는 [`Mapping`](../python/library/collections.abc.md#collections.abc.Mapping "(in Python v3.15)")(예: [`dict`](../python/builtins/stdtypes.md#dict "(in Python v3.15)"), [`CIMultiDict`](https://multidict.aio-libs.org/en/stable/multidict/#multidict.CIMultiDict "(multidict에서)"))일 수 있습니다.
    - **skip_auto_headers** –

      자동 생성을 건너뛸 헤더의 집합.

      *aiohttp*는 `User-Agent`나 `Content-Type` 같은 헤더를 명시적으로 전달하지 않으면 자동으로 생성합니다. `skip_auto_headers` 매개변수를 사용하면 이 생성을 건너뛸 수 있습니다. `Content-Length`의 자동 생성은 건너뛸 수 없다는 점에 유의하세요.

      [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")이나 [`istr`](https://multidict.aio-libs.org/en/stable/multidict/#multidict.istr "(multidict에서)")의 이터러블(선택 사항)
    - **auth** ([*aiohttp.BasicAuth*](#aiohttp.BasicAuth "aiohttp.BasicAuth")) – HTTP 기본 인증을 나타내는 객체(선택 사항). 모든 요청에 포함됩니다. 하지만 `_base_url` 매개변수가 설정되어 있으면 요청 URL의 출처가 기본 URL의 출처와 일치해야 하며, 그렇지 않으면 기본 인증이 포함되지 않습니다.
    - **json_serialize** ([*collections.abc.Callable*](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")) –

      Json *직렬화* 콜러블.

      기본값은 [`json.dumps()`](../python/library/json.md#json.dumps "(in Python v3.15)") 함수입니다.
    - **request_class** ([*aiohttp.ClientRequest*](#aiohttp.ClientRequest "aiohttp.ClientRequest")) – 클라이언트 요청에 사용할 사용자 지정 클래스.
    - **response_class** ([*ClientResponse*](#aiohttp.ClientResponse "aiohttp.ClientResponse")) – 클라이언트 응답에 사용할 사용자 지정 클래스.
    - **ws_response_class** ([*ClientWebSocketResponse*](#aiohttp.ClientWebSocketResponse "aiohttp.ClientWebSocketResponse")) – 웹소켓 응답에 사용할 사용자 지정 클래스.
    - **version** – 지원하는 HTTP 버전. 기본값은 `HTTP 1.1`입니다.
    - **cookie_jar** –

      쿠키 저장소, [`AbstractCookieJar`](abc.md#aiohttp.abc.AbstractCookieJar "aiohttp.abc.AbstractCookieJar") 인스턴스.

      기본적으로 모든 세션 인스턴스는 자동 쿠키 처리를 위한 자신만의 비공개 쿠키 저장소를 가지지만, 사용자가 자체 저장소 구현을 제공해 이 동작을 재정의할 수 있습니다.

      프록시 모드로 동작할 때 쿠키를 전혀 처리하지 않는 것이 한 예입니다.

      쿠키 처리가 필요 없다면 [`aiohttp.DummyCookieJar`](#aiohttp.DummyCookieJar "aiohttp.DummyCookieJar") 인스턴스를 제공할 수 있습니다.
    - **connector_owner** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) –

      세션을 닫을 때 커넥터 인스턴스를 닫습니다.

      이 매개변수를 `False`로 설정하면 쿠키 등의 세션 상태를 공유하지 않고 세션 사이에 커넥션 풀을 공유할 수 있습니다.
    - **raise_for_status** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) –

      각 응답에 대해 [`ClientResponse.raise_for_status()`](#aiohttp.ClientResponse.raise_for_status "aiohttp.ClientResponse.raise_for_status")를 자동으로 호출합니다. 기본값은 `False`입니다.

      이 매개변수는 요청을 보낼 때 재정의할 수 있습니다. 예:

      ```python
      client_session = aiohttp.ClientSession(raise_for_status=True)
      resp = await client_session.get(url, raise_for_status=False)
      async with resp:
          assert resp.status == 200
      ```

      대부분의 경우에 `raise_for_status`가 필요하다면 이 매개변수를 `True`로 설정하되, 상태가 400 이상인 응답을 직접 처리해야 하는 요청에서는 `raise_for_status`를 재정의하세요.

      응답을 인자로 받아 사용자 지정 로직에 따라 예외를 발생시킬 수 있는 코루틴을 제공할 수도 있습니다. 예:

      ```python
      async def custom_check(response):
          if response.status not in {201, 202}:
              raise RuntimeError('expected either 201 or 202')
          text = await response.text()
          if 'apple pie' not in text:
              raise RuntimeError('I wanted to see "apple pie" in response')

      client_session = aiohttp.ClientSession(raise_for_status=custom_check)
      ...
      ```

      불리언 값과 마찬가지로 이것을 세션에 설정하거나 요청별로 덮어쓸 수 있습니다.
    - **timeout** –

      **[`ClientTimeout`](#aiohttp.ClientTimeout "aiohttp.ClientTimeout") 설정 구조. 기본값은 전체 타임아웃**
        300초(5분), 소켓 연결 타임아웃 30초입니다.

      버전 3.3에 추가.

      버전 3.10.9에서 변경: `sock_connect` 타임아웃의 기본값이 30초로 변경되었습니다.
    - **auto_decompress** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) –

      응답 본문의 압축을 자동으로 풉니다(기본값 `True`).

      버전 2.3에 추가.
    - **trust_env** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) –

      이 매개변수가 `True`이면 프록시 설정에 환경 설정을 신뢰합니다(기본값 `False`). 자세한 내용은 [프록시 지원](client_advanced.md#aiohttp-client-proxy-support)를 참고하세요.

      `~/.netrc` 파일이 있으면 거기서 프록시 자격 증명을 가져옵니다.

      `~/.netrc` 파일이 있으면 거기서 HTTP 기본 인증 자격 증명을 가져옵니다.

      [`NETRC`](glossary.md#envvar-NETRC) 환경 변수가 설정되어 있으면 `~/.netrc` 대신 거기에 지정된 파일에서 읽습니다.

      더 보기

      `.netrc` 문서: <https://www.gnu.org/software/inetutils/manual/html_node/The-_002enetrc-file.html>

      버전 2.3에 추가.

      버전 3.0에서 변경: `~/.netrc` 파일 지원을 추가했습니다.

      버전 3.9에서 변경: `~/.netrc` 파일에서 HTTP 기본 인증 자격 증명을 읽는 기능을 추가했습니다.
    - **requote_redirect_url** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) –

      **자동 리디렉션이 활성화되어 있으면 리디렉션 URL에**
        *URL 리쿼팅*을 적용합니다(기본값 `True`).

      버전 3.5에 추가.
    - **trace_configs** – 클라이언트 추적에 사용할 [`TraceConfig`](tracing_reference.md#aiohttp.TraceConfig "aiohttp.TraceConfig") 인스턴스의 리스트. `None`(기본값)은 요청 추적을 비활성화합니다. 자세한 내용은 [추적 레퍼런스](tracing_reference.md#aiohttp-client-tracing-reference)를 참고하세요.
    - **middlewares** –

      **세션의 모든 요청에 적용할 미들웨어 인스턴스의 시퀀스.**
        각 미들웨어는 [`ClientMiddlewareType`](#aiohttp.ClientMiddlewareType "aiohttp.ClientMiddlewareType") 시그니처와 일치해야 합니다. 미들웨어가 필요 없으면 `()`(빈 튜플, 기본값)를 사용합니다. 자세한 내용은 [클라이언트 미들웨어](client_advanced.md#aiohttp-client-middleware)를 참고하세요.

      버전 3.12에 추가.
    - **read_bufsize** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) –

      **읽기 버퍼([`ClientResponse.content`](#aiohttp.ClientResponse.content "aiohttp.ClientResponse.content"))의 크기.**
        기본값은 256KiB입니다. 웹소켓 연결에서는 핸드셰이크와 리더 설치 사이에 버퍼에 담기는 양도 제한합니다.

      버전 3.7에 추가.
    - **max_line_size** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 응답에서 허용되는 줄의 최대 크기.
    - **max_field_size** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 응답에서 허용되는 헤더 이름과 값을 합친 최대 크기.
    - **max_headers** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 응답에서 헤더와 트레일러를 합친 최대 개수.
    - **fallback_charset_resolver** (*Callable**[**[*[*ClientResponse*](#aiohttp.ClientResponse "aiohttp.ClientResponse")*,*[*bytes*](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")*]**,*[*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")*]*) –

      [`ClientResponse`](#aiohttp.ClientResponse "aiohttp.ClientResponse")와 [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)") 콘텐츠를 받아 [`bytes.decode()`](../python/builtins/stdtypes.md#bytes.decode "(in Python v3.15)")의 encoding 매개변수로 사용할 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")을 반환하는 [callable](glossary.md#term-callable).

      이 함수는 문자 집합을 알 수 없을 때(예: Content-Type 헤더에 지정되지 않았을 때) 호출됩니다. 기본 함수는 그냥 `utf-8`을 기본값으로 사용합니다.

      버전 3.8.6에 추가.
    - **ssl_shutdown_timeout** ([*float*](../python/builtins/functions.md#float "(in Python v3.15)")) –

      **(사용 중단)** 이 매개변수는 사용이 중단되었으며 aiohttp 4.0에서 제거될 예정입니다. 커넥터를 닫을 때 TLS 연결의 SSL 종료 핸드셰이크에 주는 유예 기간입니다(기본값 `0`초). 기본값(`0`)에서는 커넥터를 닫을 때 종료 핸드셰이크를 수행하지 않고 SSL 연결을 즉시 중단합니다. 정상적인 동작 중에는 SSL 연결이 Python의 기본 SSL 종료 동작을 사용합니다. 양수 값(예: `0.1`)으로 설정하면 커넥터를 닫을 때 정상 종료를 수행하여 원격 피어에 알리므로, 정리 시간이 더 걸리는 대신 “connection reset” 오류를 막는 데 도움이 될 수 있습니다. 이 타임아웃은 커넥터가 자동으로 만들어질 때 하부 [`TCPConnector`](#aiohttp.TCPConnector "aiohttp.TCPConnector")에 전달됩니다. 참고: 3.11 이전의 Python 버전에서는 `0` 값만 지원되며, 다른 값은 경고를 일으킵니다.

      버전 3.12.5에 추가.

      버전 3.12.11에서 변경: 커넥터를 닫을 때 SSL 연결을 즉시 중단하도록 기본값을 `0.1`에서 `0`으로 변경했습니다. 모든 Python 버전에서 `ssl_shutdown_timeout=0`을 지원합니다. Python 3.11 미만에서 0이 아닌 값을 전달하면 [`RuntimeWarning`](../python/builtins/exceptions.md#RuntimeWarning "(in Python v3.15)")이 발생합니다.

      버전 3.12.11부터 폐지됨: 이 매개변수는 사용이 중단되었으며 aiohttp 4.0에서 제거될 예정입니다.

  **closed**
    세션이 닫혔으면 `True`, 그렇지 않으면 `False`.

    읽기 전용 프로퍼티입니다.

  **connector**
    세션에 사용되는, [`aiohttp.BaseConnector`](#aiohttp.BaseConnector "aiohttp.BaseConnector")에서 파생된 인스턴스.

    읽기 전용 프로퍼티입니다.

  **cookie_jar**
    세션 쿠키, [`AbstractCookieJar`](abc.md#aiohttp.abc.AbstractCookieJar "aiohttp.abc.AbstractCookieJar") 인스턴스.

    쿠키 저장소의 내용과 수정 메서드에 접근할 수 있게 해 줍니다.

    읽기 전용 프로퍼티입니다.

  **requote_redirect_url**
    aiohttp는 기본적으로 리디렉션 url을 리쿼팅하지만, 일부 서버는 location 헤더의 url을 정확히 그대로 요구합니다. *리쿼팅* 시스템을 비활성화하려면 [`requote_redirect_url`](#aiohttp.ClientSession.requote_redirect_url "aiohttp.ClientSession.requote_redirect_url") 어트리뷰트를 `False`로 설정하세요.

    버전 2.1에 추가.

    참고

    이 매개변수는 이후의 모든 요청에 영향을 줍니다.

    버전 3.5부터 폐지됨: 이 어트리뷰트를 수정하는 것은 사용이 중단되었습니다.

  **loop**
    세션 생성에 사용된 루프 인스턴스.

    읽기 전용 프로퍼티입니다.

    버전 3.5부터 폐지됨.

  **timeout**
    기본 클라이언트 타임아웃, [`ClientTimeout`](#aiohttp.ClientTimeout "aiohttp.ClientTimeout") 인스턴스. [`ClientSession`](#aiohttp.ClientSession "aiohttp.ClientSession") 생성자에 *timeout* 매개변수를 전달해 값을 조정할 수 있습니다.

    버전 3.7에 추가.

  **headers**
    모든 요청에 보내는 HTTP 헤더

    *키-값 쌍의 이터러블* 또는 [`Mapping`](../python/library/collections.abc.md#collections.abc.Mapping "(in Python v3.15)")(예: [`dict`](../python/builtins/stdtypes.md#dict "(in Python v3.15)"), [`CIMultiDict`](https://multidict.aio-libs.org/en/stable/multidict/#multidict.CIMultiDict "(multidict에서)"))일 수 있습니다.

    버전 3.7에 추가.

  **skip_auto_headers**
    자동 생성을 건너뛴 헤더의 집합.

    [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")이나 [`istr`](https://multidict.aio-libs.org/en/stable/multidict/#multidict.istr "(multidict에서)")의 [`frozenset`](../python/builtins/stdtypes.md#frozenset "(in Python v3.15)")(선택 사항)

    버전 3.7에 추가.

  **auth**
    HTTP 기본 인증을 나타내는 객체.

    [`BasicAuth`](#aiohttp.BasicAuth "aiohttp.BasicAuth")(선택 사항)

    버전 3.7에 추가.

  **json_serialize**
    Json 직렬화 콜러블.

    기본값은 [`json.dumps()`](../python/library/json.md#json.dumps "(in Python v3.15)") 함수입니다.

    버전 3.7에 추가.

  **connector_owner**
    세션을 닫을 때 커넥터도 닫아야 하는지 여부

    [`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")(선택 사항)

    버전 3.7에 추가.

  **raise_for_status**
    각 응답에 대해 [`ClientResponse.raise_for_status()`](#aiohttp.ClientResponse.raise_for_status "aiohttp.ClientResponse.raise_for_status")를 호출해야 하는지 여부

    [`bool`](../python/builtins/functions.md#bool "(in Python v3.15)") 또는 [`collections.abc.Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")

    버전 3.7에 추가.

  **auto_decompress**
    응답 본문의 압축을 자동으로 풀어야 하는지 여부

    [`bool`](../python/builtins/functions.md#bool "(in Python v3.15)"), 기본값은 `True`

    버전 3.7에 추가.

  **trust_env**
    프록시 설정에 환경 설정이나 ~/.netrc 파일(있는 경우)을 신뢰합니다. 자세한 내용은 [프록시 지원](client_advanced.md#aiohttp-client-proxy-support)를 참고하세요.

    [`bool`](../python/builtins/functions.md#bool "(in Python v3.15)"), 기본값은 `False`

    버전 3.7에 추가.

  **trace_configs**
    클라이언트 추적에 사용할 [`TraceConfig`](tracing_reference.md#aiohttp.TraceConfig "aiohttp.TraceConfig") 인스턴스의 리스트. `None`(기본값)은 요청 추적을 비활성화합니다. 자세한 내용은 [추적 레퍼런스](tracing_reference.md#aiohttp-client-tracing-reference)를 참고하세요.

    버전 3.7에 추가.

  **async request(*method*, *url*, *, *params=None*, *data=None*, *json=None*, *cookies=None*, *headers=None*, *skip_auto_headers=None*, *auth=None*, *allow_redirects=True*, *max_redirects=10*, *compress=None*, *chunked=None*, *expect100=False*, *raise_for_status=None*, *read_until_eof=True*, *proxy=None*, *proxy_auth=None*, *timeout=sentinel*, *ssl=True*, *server_hostname=None*, *proxy_headers=None*, *trace_request_ctx=None*, *middlewares=None*, *read_bufsize=None*, *auto_decompress=None*, *max_line_size=None*, *max_field_size=None*, *max_headers=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client.html#ClientSession.request)**
    비동기 HTTP 요청을 수행합니다. 비동기 컨텍스트 관리자로 사용해야 하는 응답 객체를 반환합니다.

    **매개변수:**
      - **method** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – HTTP 메서드
      - **url** – 요청 URL. [`URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)"), 또는 [`URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)")로 인코딩될 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")(인코딩을 건너뛰려면 [`URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)") 참고).
      - **params** –

        새 요청의 쿼리 문자열에 매개변수로 보낼 매핑, *키*/*값* 쌍 튜플의 이터러블 또는 문자열. 이어지는 리디렉션 요청에서는 무시됩니다(선택 사항)

        허용되는 값:

        - [`collections.abc.Mapping`](../python/library/collections.abc.md#collections.abc.Mapping "(in Python v3.15)"). 예: [`dict`](../python/builtins/stdtypes.md#dict "(in Python v3.15)"), [`multidict.MultiDict`](https://multidict.aio-libs.org/en/stable/multidict/#multidict.MultiDict "(multidict에서)") 또는 [`multidict.MultiDictProxy`](https://multidict.aio-libs.org/en/stable/multidict/#multidict.MultiDictProxy "(multidict에서)")
        - [`collections.abc.Iterable`](../python/library/collections.abc.md#collections.abc.Iterable "(in Python v3.15)"). 예: [`tuple`](../python/builtins/stdtypes.md#tuple "(in Python v3.15)") 또는 [`list`](../python/builtins/stdtypes.md#list "(in Python v3.15)")
        - 가급적 url 인코딩된 콘텐츠를 담은 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")(**경고:** *aiohttp*는 이 콘텐츠를 인코딩하지 않습니다)
      - **data** – 요청 본문에 보낼 데이터. [`FormData`](#aiohttp.FormData "aiohttp.FormData") 객체이거나 [`FormData`](#aiohttp.FormData "aiohttp.FormData")에 전달할 수 있는 것, 예를 들어 딕셔너리, 바이트, 파일류 객체일 수 있습니다. (선택 사항)
      - **json** – json과 호환되는 임의의 Python 객체(선택 사항). *json*과 *data* 매개변수는 동시에 사용할 수 없습니다.
      - **cookies** ([*dict*](../python/builtins/stdtypes.md#dict "(in Python v3.15)")) –

        **요청과 함께 보낼 HTTP 쿠키**
          (선택 사항)

        전역 세션 쿠키와 명시적으로 설정한 쿠키는 요청을 보낼 때 병합됩니다.

        버전 3.5에 추가.
      - **headers** ([*dict*](../python/builtins/stdtypes.md#dict "(in Python v3.15)")) – 요청과 함께 보낼 HTTP 헤더(선택 사항)
      - **skip_auto_headers** –

        자동 생성을 건너뛸 헤더의 집합.

        *aiohttp*는 `User-Agent`나 `Content-Type` 같은 헤더를 명시적으로 전달하지 않으면 자동으로 생성합니다. `skip_auto_headers` 매개변수를 사용하면 이 생성을 건너뛸 수 있습니다.

        [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")이나 [`istr`](https://multidict.aio-libs.org/en/stable/multidict/#multidict.istr "(multidict에서)")의 이터러블(선택 사항)
      - **auth** ([*aiohttp.BasicAuth*](#aiohttp.BasicAuth "aiohttp.BasicAuth")) – HTTP 기본 인증을 나타내는 객체(선택 사항)
      - **allow_redirects** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – 리디렉션을 처리할지 여부. `True`이면 리디렉션을 (최대 `max_redirects`번까지) 따라가며 [`ClientResponse.history`](#aiohttp.ClientResponse.history "aiohttp.ClientResponse.history")와 `trace_configs`에 기록합니다. `False`이면 원래 응답을 반환합니다. 기본값은 `True`입니다(선택 사항).
      - **max_redirects** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 따라갈 최대 리디렉션 횟수. 이 횟수를 초과하면 [`TooManyRedirects`](#aiohttp.TooManyRedirects "aiohttp.TooManyRedirects")가 발생합니다. `0`은 제한 없음을 뜻하며, 요청이 타임아웃될 때까지 리디렉션을 따라갑니다. 리디렉션을 아예 따라가지 않으려면 `allow_redirects=False`를 사용하세요. `allow_redirects=False`이면 무시됩니다. 기본값은 `10`입니다.
      - **compress** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – 요청을 deflate 인코딩으로 압축해야 하면 `True`로 설정합니다. compress는 *Content-Encoding* 및 *Content-Length* 헤더와 함께 사용할 수 없습니다. 기본값은 `None`입니다(선택 사항).
      - **chunked** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 청크 전송 인코딩을 활성화합니다. 데이터 스트림을 어떻게 청크로 나눌지는 개발자가 결정합니다. 청크 처리를 활성화하면 aiohttp는 제공된 청크를 “Transfer-encoding: chunked” 형식으로 인코딩합니다. *chunked*를 설정하면 *Transfer-encoding*과 *content-length* 헤더는 허용되지 않습니다. 기본값은 `None`입니다(선택 사항).
      - **expect100** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – 서버의 100-continue 응답을 기대합니다. 기본값은 `False`입니다(선택 사항).
      - **raise_for_status** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) –

        **`True`로 설정하면 응답에 대해 [`ClientResponse.raise_for_status()`](#aiohttp.ClientResponse.raise_for_status "aiohttp.ClientResponse.raise_for_status")를 자동으로 호출합니다.**
          `None`으로 설정하면 `ClientSession`의 값을 사용합니다. 기본값은 `None`입니다(선택 사항).

        버전 3.4에 추가.
      - **read_until_eof** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – 응답에 Content-Length 헤더가 없으면 EOF까지 응답을 읽습니다. 기본값은 `True`입니다(선택 사항).
      - **proxy** – 프록시 URL. [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") 또는 [`URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)")(선택 사항)
      - **proxy_auth** ([*aiohttp.BasicAuth*](#aiohttp.BasicAuth "aiohttp.BasicAuth")) – 프록시 HTTP 기본 인증을 나타내는 객체(선택 사항)
      - **timeout** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) –

        세션의 타임아웃을 재정의합니다.

        버전 3.3에서 변경: 이 매개변수는 [`ClientTimeout`](#aiohttp.ClientTimeout "aiohttp.ClientTimeout") 인스턴스이며, 하위 호환성을 위해 [`float`](../python/builtins/functions.md#float "(in Python v3.15)")도 여전히 지원됩니다.

        [`float`](../python/builtins/functions.md#float "(in Python v3.15)")를 전달하면 *전체* 타임아웃(초)입니다.
      - **ssl** –

        **SSL 검증 모드. `True`는 기본 SSL 검사**
          ([`ssl.create_default_context()`](../python/library/ssl.md#ssl.create_default_context "(in Python v3.15)")를 사용), `False`는 SSL 인증서 검증 건너뛰기, [`aiohttp.Fingerprint`](#aiohttp.Fingerprint "aiohttp.Fingerprint")는 지문 검증, [`ssl.SSLContext`](../python/library/ssl.md#ssl.SSLContext "(in Python v3.15)")는 사용자 지정 SSL 인증서 검증입니다.

          *verify_ssl*, *ssl_context*, *fingerprint* 매개변수를 대체합니다.

        버전 3.0에 추가.
      - **server_hostname** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) –

        대상 서버의 인증서와 대조할 호스트 이름을 설정하거나 재정의합니다.

        자세한 내용은 [`asyncio.loop.create_connection()`](../python/library/asyncio-eventloop.md#asyncio.loop.create_connection "(in Python v3.15)")을 참고하세요.

        버전 3.9에 추가.
      - **proxy_headers** ([*collections.abc.Mapping*](../python/library/collections.abc.md#collections.abc.Mapping "(in Python v3.15)")) –

        proxy 매개변수가 제공된 경우 프록시에 보낼 HTTP 헤더.

        버전 2.3에 추가.
      - **trace_request_ctx** –

        새로 인스턴스화되는 각 [`TraceConfig`](tracing_reference.md#aiohttp.TraceConfig "aiohttp.TraceConfig") 객체에 키워드 매개변수로 주는 객체. 요청 시점에만 얻을 수 있는 정보를 추적기에 제공하는 데 사용합니다.

        > 버전 3.0에 추가.
      - **middlewares** –

        **이 요청에만 적용할 미들웨어 인스턴스의 시퀀스.**
          각 미들웨어는 [`ClientMiddlewareType`](#aiohttp.ClientMiddlewareType "aiohttp.ClientMiddlewareType") 시그니처와 일치해야 합니다. 기본값은 `None`이며 세션 미들웨어를 사용합니다. 자세한 내용은 [클라이언트 미들웨어](client_advanced.md#aiohttp-client-middleware)를 참고하세요.

        버전 3.12에 추가.
      - **upload_tracker** –

        **이 요청의 본문 업로드를 관찰하는**
          [`UploadTracker`](#aiohttp.UploadTracker "aiohttp.UploadTracker") 인스턴스. 기본값은 `None`입니다(추적하지 않음).

        버전 3.14.4에 추가.
      - **read_bufsize** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) –

        **읽기 버퍼([`ClientResponse.content`](#aiohttp.ClientResponse.content "aiohttp.ClientResponse.content"))의 크기.**
          기본값은 `None`이며 세션의 전역 값을 사용한다는 뜻입니다.

        버전 3.7에 추가.
      - **auto_decompress** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – 응답 본문의 압축을 자동으로 풉니다. [`ClientSession.auto_decompress`](#aiohttp.ClientSession.auto_decompress "aiohttp.ClientSession.auto_decompress")를 재정의합니다. 요청별로 자동 압축 해제를 켜거나 끄는 데 사용할 수 있습니다.
      - **max_line_size** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 응답에서 허용되는 줄의 최대 크기.
      - **max_field_size** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 응답에서 허용되는 헤더 이름과 값을 합친 최대 크기.
      - **max_headers** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 응답에서 헤더와 트레일러를 합친 최대 개수.

    **반환 ClientResponse:**
      [`클라이언트 응답`](#aiohttp.ClientResponse "aiohttp.ClientResponse") 객체.

  **async get(*url*, *, *allow_redirects=True*, *kwargs*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client.html#ClientSession.get)**
    `GET` 요청을 수행합니다. 비동기 컨텍스트 관리자를 반환합니다.

    내부 [`request`](#aiohttp.ClientSession.request "aiohttp.ClientSession.request") 매개변수를 수정하려면 kwargs를 제공하세요.

    **매개변수:**
      - **url** – 요청 URL. [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") 또는 [`URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)")
      - **allow_redirects** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – 리디렉션을 처리할지 여부. `True`이면 리디렉션을 따라가며 [`ClientResponse.history`](#aiohttp.ClientResponse.history "aiohttp.ClientResponse.history")에 기록합니다. `False`이면 원래 응답을 반환합니다. 기본값은 `True`입니다(선택 사항).

    **반환 ClientResponse:**
      [`클라이언트 응답`](#aiohttp.ClientResponse "aiohttp.ClientResponse") 객체.

  **async post(*url*, *, *data=None*, *kwargs*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client.html#ClientSession.post)**
    `POST` 요청을 수행합니다. 비동기 컨텍스트 관리자를 반환합니다.

    내부 [`request`](#aiohttp.ClientSession.request "aiohttp.ClientSession.request") 매개변수를 수정하려면 kwargs를 제공하세요.

    **매개변수:**
      - **url** – 요청 URL. [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") 또는 [`URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)")
      - **data** – 요청 본문에 보낼 데이터. 자세한 내용은 [`request`](#aiohttp.ClientSession.request "aiohttp.ClientSession.request")를 참고하세요(선택 사항)

    **반환 ClientResponse:**
      [`클라이언트 응답`](#aiohttp.ClientResponse "aiohttp.ClientResponse") 객체.

  **async put(*url*, *, *data=None*, *kwargs*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client.html#ClientSession.put)**
    `PUT` 요청을 수행합니다. 비동기 컨텍스트 관리자를 반환합니다.

    내부 [`request`](#aiohttp.ClientSession.request "aiohttp.ClientSession.request") 매개변수를 수정하려면 kwargs를 제공하세요.

    **매개변수:**
      - **url** – 요청 URL. [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") 또는 [`URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)")
      - **data** – 요청 본문에 보낼 데이터. 자세한 내용은 [`request`](#aiohttp.ClientSession.request "aiohttp.ClientSession.request")를 참고하세요(선택 사항)

    **반환 ClientResponse:**
      [`클라이언트 응답`](#aiohttp.ClientResponse "aiohttp.ClientResponse") 객체.

  **async delete(*url*, *kwargs*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client.html#ClientSession.delete)**
    `DELETE` 요청을 수행합니다. 비동기 컨텍스트 관리자를 반환합니다.

    내부 [`request`](#aiohttp.ClientSession.request "aiohttp.ClientSession.request") 매개변수를 수정하려면 kwargs를 제공하세요.

    **매개변수:**
      **url** – 요청 URL. [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") 또는 [`URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)")

    **반환 ClientResponse:**
      [`클라이언트 응답`](#aiohttp.ClientResponse "aiohttp.ClientResponse") 객체.

  **async head(*url*, *, *allow_redirects=False*, *kwargs*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client.html#ClientSession.head)**
    `HEAD` 요청을 수행합니다. 비동기 컨텍스트 관리자를 반환합니다.

    내부 [`request`](#aiohttp.ClientSession.request "aiohttp.ClientSession.request") 매개변수를 수정하려면 kwargs를 제공하세요.

    **매개변수:**
      - **url** – 요청 URL. [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") 또는 [`URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)")
      - **allow_redirects** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – 리디렉션을 처리할지 여부. `True`이면 리디렉션을 따라가며 [`ClientResponse.history`](#aiohttp.ClientResponse.history "aiohttp.ClientResponse.history")에 기록합니다. `False`이면 원래 응답을 반환합니다. 기본값은 `False`입니다(선택 사항).

    **반환 ClientResponse:**
      [`클라이언트 응답`](#aiohttp.ClientResponse "aiohttp.ClientResponse") 객체.

  **async options(*url*, *, *allow_redirects=True*, *kwargs*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client.html#ClientSession.options)**
    `OPTIONS` 요청을 수행합니다. 비동기 컨텍스트 관리자를 반환합니다.

    내부 [`request`](#aiohttp.ClientSession.request "aiohttp.ClientSession.request") 매개변수를 수정하려면 kwargs를 제공하세요.

    **매개변수:**
      - **url** – 요청 URL. [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") 또는 [`URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)")
      - **allow_redirects** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – 리디렉션을 처리할지 여부. `True`이면 리디렉션을 따라가며 [`ClientResponse.history`](#aiohttp.ClientResponse.history "aiohttp.ClientResponse.history")에 기록합니다. `False`이면 원래 응답을 반환합니다. 기본값은 `True`입니다(선택 사항).

    **반환 ClientResponse:**
      [`클라이언트 응답`](#aiohttp.ClientResponse "aiohttp.ClientResponse") 객체.

  **async patch(*url*, *, *data=None*, *kwargs*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client.html#ClientSession.patch)**
    `PATCH` 요청을 수행합니다. 비동기 컨텍스트 관리자를 반환합니다.

    내부 [`request`](#aiohttp.ClientSession.request "aiohttp.ClientSession.request") 매개변수를 수정하려면 kwargs를 제공하세요.

    **매개변수:**
      - **url** – 요청 URL. [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") 또는 [`URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)")
      - **data** – 요청 본문에 보낼 데이터. 자세한 내용은 [`request`](#aiohttp.ClientSession.request "aiohttp.ClientSession.request")를 참고하세요(선택 사항)

    **반환 ClientResponse:**
      [`클라이언트 응답`](#aiohttp.ClientResponse "aiohttp.ClientResponse") 객체.

  **async ws_connect(*url*, *, *method='GET'*, *protocols=()*, *timeout=sentinel*, *auth=None*, *autoclose=True*, *autoping=True*, *heartbeat=None*, *origin=None*, *params=None*, *headers=None*, *proxy=None*, *proxy_auth=None*, *ssl=True*, *verify_ssl=None*, *fingerprint=None*, *ssl_context=None*, *proxy_headers=None*, *compress=0*, *max_msg_size=4194304*, *decode_text=True*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client.html#ClientSession.ws_connect)**
    웹소켓 연결을 만듭니다. [`ClientWebSocketResponse`](#aiohttp.ClientWebSocketResponse "aiohttp.ClientWebSocketResponse") 비동기 컨텍스트 관리자 객체를 반환합니다.

    **매개변수:**
      - **url** – 웹소켓 서버 url. [`URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)"), 또는 [`URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)")로 인코딩될 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")(인코딩을 건너뛰려면 [`URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)") 참고).
      - **protocols** ([*tuple*](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")) – 웹소켓 프로토콜
      - **timeout** – 웹소켓의 [`ClientWSTimeout`](#aiohttp.ClientWSTimeout "aiohttp.ClientWSTimeout") 타임아웃. 기본적으로 ClientWSTimeout(ws_receive=None, ws_close=10.0) 값을 사용합니다(웹소켓이 닫히는 데 `10.0`초). `None`은 타임아웃을 사용하지 않는다는 뜻입니다.
      - **auth** ([*aiohttp.BasicAuth*](#aiohttp.BasicAuth "aiohttp.BasicAuth")) – HTTP 기본 인증을 나타내는 객체(선택 사항)
      - **autoclose** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – 서버에서 종료 메시지를 받으면 웹소켓 연결을 자동으로 닫습니다. *autoclose*가 False이면 종료 절차를 직접 처리해야 합니다. 기본값은 `True`입니다
      - **autoping** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – 서버의 *ping* 메시지에 자동으로 *pong*을 보냅니다. 기본값은 `True`입니다
      - **heartbeat** ([*float*](../python/builtins/functions.md#float "(in Python v3.15)")) – *heartbeat*초마다 *ping* 메시지를 보내고 *pong* 응답을 기다리며, *pong* 응답을 받지 못하면 연결을 닫습니다. 데이터가 들어올 때마다 타이머가 재설정됩니다(이벤트 루프 반복마다 한 번으로 합쳐짐). (선택 사항)
      - **origin** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 서버에 보낼 Origin 헤더(선택 사항)
      - **params** –

        새 요청의 쿼리 문자열에 매개변수로 보낼 매핑, *키*/*값* 쌍 튜플의 이터러블 또는 문자열. 이어지는 리디렉션 요청에서는 무시됩니다(선택 사항)

        허용되는 값:

        - [`collections.abc.Mapping`](../python/library/collections.abc.md#collections.abc.Mapping "(in Python v3.15)"). 예: [`dict`](../python/builtins/stdtypes.md#dict "(in Python v3.15)"), [`multidict.MultiDict`](https://multidict.aio-libs.org/en/stable/multidict/#multidict.MultiDict "(multidict에서)") 또는 [`multidict.MultiDictProxy`](https://multidict.aio-libs.org/en/stable/multidict/#multidict.MultiDictProxy "(multidict에서)")
        - [`collections.abc.Iterable`](../python/library/collections.abc.md#collections.abc.Iterable "(in Python v3.15)"). 예: [`tuple`](../python/builtins/stdtypes.md#tuple "(in Python v3.15)") 또는 [`list`](../python/builtins/stdtypes.md#list "(in Python v3.15)")
        - 가급적 url 인코딩된 콘텐츠를 담은 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")(**경고:** *aiohttp*는 이 콘텐츠를 인코딩하지 않습니다)
      - **headers** ([*dict*](../python/builtins/stdtypes.md#dict "(in Python v3.15)")) – 요청과 함께 보낼 HTTP 헤더(선택 사항)
      - **proxy** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 프록시 URL. [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") 또는 [`URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)")(선택 사항)
      - **proxy_auth** ([*aiohttp.BasicAuth*](#aiohttp.BasicAuth "aiohttp.BasicAuth")) – 프록시 HTTP 기본 인증을 나타내는 객체(선택 사항)
      - **ssl** –

        **SSL 검증 모드. `True`는 기본 SSL 검사**
          ([`ssl.create_default_context()`](../python/library/ssl.md#ssl.create_default_context "(in Python v3.15)")를 사용), `False`는 SSL 인증서 검증 건너뛰기, [`aiohttp.Fingerprint`](#aiohttp.Fingerprint "aiohttp.Fingerprint")는 지문 검증, [`ssl.SSLContext`](../python/library/ssl.md#ssl.SSLContext "(in Python v3.15)")는 사용자 지정 SSL 인증서 검증입니다.

          *verify_ssl*, *ssl_context*, *fingerprint* 매개변수를 대체합니다.

        버전 3.0에 추가.
      - **verify_ssl** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) –

        *HTTPS* 요청에 SSL 인증서 검증을 수행합니다(기본적으로 활성화됨). 인증서가 유효하지 않은 사이트에서는 비활성화하여 검증을 건너뛸 수 있습니다.

        버전 2.3에 추가.

        버전 3.0부터 폐지됨: `ssl=False`를 사용하세요
      - **fingerprint** ([*bytes*](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")) –

        서버가 제시하는 인증서가 일치하는지 검증하기 위해, 기대하는 인증서의 DER 형식 SHA256 다이제스트를 전달합니다. [인증서 고정](https://en.wikipedia.org/wiki/HTTP_Public_Key_Pinning) 에 유용합니다.

        참고: MD5나 SHA1 다이제스트의 사용은 안전하지 않으며 사용이 중단되었습니다.

        버전 2.3에 추가.

        버전 3.0부터 폐지됨: `ssl=aiohttp.Fingerprint(digest)`를 사용하세요
      - **ssl_context** ([*ssl.SSLContext*](../python/library/ssl.md#ssl.SSLContext "(in Python v3.15)")) –

        *HTTPS* 요청을 처리하는 데 사용하는 ssl 컨텍스트(선택 사항).

        *ssl_context*는 인증 기관 채널, 지원하는 SSL 옵션 등을 설정하는 데 사용할 수 있습니다.

        버전 2.3에 추가.

        버전 3.0부터 폐지됨: `ssl=ssl_context`를 사용하세요
      - **proxy_headers** ([*dict*](../python/builtins/stdtypes.md#dict "(in Python v3.15)")) –

        proxy 매개변수가 제공된 경우 프록시에 보낼 HTTP 헤더.

        버전 2.3에 추가.
      - **compress** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) –

        **메시지별 압축 확장(Per-Message Compress Extension) 지원을 활성화합니다.**
          0이면 비활성화, 9에서 15는 윈도 비트 지원입니다. 기본값은 0입니다.

        버전 2.3에 추가.
      - **max_msg_size** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) –

        **읽을 웹소켓 메시지의 최대 크기.**
          기본값은 4MB입니다. 크기 제한을 비활성화하려면 `0`을 사용하세요.

        버전 3.3에 추가.
      - **method** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) –

        **웹소켓 연결을 수립하는 HTTP 메서드.**
          기본값은 `'GET'`입니다.

        버전 3.5에 추가.
      - **decode_text** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) –

        **`True`(기본값)이면 TEXT 메시지를**
          문자열로 디코딩합니다. `False`이면 TEXT 메시지를 원시 바이트로 반환하며, 바이트를 직접 받는 `orjson` 같은 JSON 파서를 사용할 때 성능을 높일 수 있습니다.

        버전 3.14에 추가.

  **async close()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client.html#ClientSession.close)**
    하부 커넥터를 닫습니다.

    획득한 모든 리소스를 해제합니다.

  **detach()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client.html#ClientSession.detach)**
    커넥터를 닫지 않고 세션에서 분리합니다.

    그래도 세션은 닫힌 상태로 전환됩니다.

## 기본 API

[`ClientSession`](#aiohttp.ClientSession "aiohttp.ClientSession")의 사용을 권장하지만, HTTP 요청을 보내는 간단한 코루틴도 제공합니다.

기본 API는 keepalive, 쿠키, 제대로 설정된 SSL 인증서 체인 같은 복잡한 연결 기능 없이 단순한 HTTP 요청을 수행하기에 좋습니다.

**async aiohttp.request(*method*, *url*, *, *params=None*, *data=None*, *json=None*, *cookies=None*, *headers=None*, *skip_auto_headers=None*, *auth=None*, *allow_redirects=True*, *max_redirects=10*, *compress=False*, *chunked=None*, *expect100=False*, *raise_for_status=None*, *read_until_eof=True*, *proxy=None*, *proxy_auth=None*, *timeout=sentinel*, *ssl=True*, *server_hostname=None*, *proxy_headers=None*, *trace_request_ctx=None*, *read_bufsize=None*, *auto_decompress=None*, *max_line_size=None*, *max_field_size=None*, *max_headers=None*, *version=aiohttp.HttpVersion11*, *connector=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client.html#request)**
  비동기 HTTP 요청을 수행하는 비동기 컨텍스트 관리자입니다. [`ClientResponse`](#aiohttp.ClientResponse "aiohttp.ClientResponse") 응답 객체를 반환합니다. 비동기 컨텍스트 관리자로 사용하세요.

  **매개변수:**
    - **method** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – HTTP 메서드
    - **url** – 요청 URL. [`URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)"), 또는 [`URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)")로 인코딩될 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")(인코딩을 건너뛰려면 [`URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)") 참고).
    - **params** –

      새 요청의 쿼리 문자열에 매개변수로 보낼 매핑, *키*/*값* 쌍 튜플의 이터러블 또는 문자열. 이어지는 리디렉션 요청에서는 무시됩니다(선택 사항)

      허용되는 값:

      - **[`collections.abc.Mapping`](../python/library/collections.abc.md#collections.abc.Mapping "(in Python v3.15)") e.g. [`dict`](../python/builtins/stdtypes.md#dict "(in Python v3.15)"),**
          [`multidict.MultiDict`](https://multidict.aio-libs.org/en/stable/multidict/#multidict.MultiDict "(multidict에서)") 또는 [`multidict.MultiDictProxy`](https://multidict.aio-libs.org/en/stable/multidict/#multidict.MultiDictProxy "(multidict에서)")
      - **[`collections.abc.Iterable`](../python/library/collections.abc.md#collections.abc.Iterable "(in Python v3.15)"). 예: [`tuple`](../python/builtins/stdtypes.md#tuple "(in Python v3.15)") 또는**
          [`list`](../python/builtins/stdtypes.md#list "(in Python v3.15)")
      - **가급적 url 인코딩된 콘텐츠를 담은 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")**
          (**경고:** *aiohttp*는 이 콘텐츠를 인코딩하지 않습니다)
    - **data** – 요청 본문에 보낼 데이터. [`FormData`](#aiohttp.FormData "aiohttp.FormData") 객체이거나 [`FormData`](#aiohttp.FormData "aiohttp.FormData")에 전달할 수 있는 것, 예를 들어 딕셔너리, 바이트, 파일류 객체일 수 있습니다. (선택 사항)
    - **json** – json과 호환되는 임의의 Python 객체(선택 사항). *json*과 *data* 매개변수는 동시에 사용할 수 없습니다.
    - **cookies** ([*dict*](../python/builtins/stdtypes.md#dict "(in Python v3.15)")) – 요청과 함께 보낼 HTTP 쿠키(선택 사항)
    - **headers** ([*dict*](../python/builtins/stdtypes.md#dict "(in Python v3.15)")) – 요청과 함께 보낼 HTTP 헤더(선택 사항)
    - **skip_auto_headers** –

      자동 생성을 건너뛸 헤더의 집합.

      *aiohttp*는 `User-Agent`나 `Content-Type` 같은 헤더를 명시적으로 전달하지 않으면 자동으로 생성합니다. `skip_auto_headers` 매개변수를 사용하면 이 생성을 건너뛸 수 있습니다.

      [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")이나 [`istr`](https://multidict.aio-libs.org/en/stable/multidict/#multidict.istr "(multidict에서)")의 이터러블(선택 사항)
    - **auth** ([*aiohttp.BasicAuth*](#aiohttp.BasicAuth "aiohttp.BasicAuth")) – HTTP 기본 인증을 나타내는 객체(선택 사항)
    - **allow_redirects** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – 리디렉션을 처리할지 여부. `True`이면 리디렉션을 (최대 `max_redirects`번까지) 따라가며 [`ClientResponse.history`](#aiohttp.ClientResponse.history "aiohttp.ClientResponse.history")와 `trace_configs`에 기록합니다. `False`이면 원래 응답을 반환합니다. 기본값은 `True`입니다(선택 사항).
    - **max_redirects** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 따라갈 최대 리디렉션 횟수. 이 횟수를 초과하면 [`TooManyRedirects`](#aiohttp.TooManyRedirects "aiohttp.TooManyRedirects")가 발생합니다. `0`은 제한 없음을 뜻하며, 요청이 타임아웃될 때까지 리디렉션을 따라갑니다. 리디렉션을 아예 따라가지 않으려면 `allow_redirects=False`를 사용하세요. `allow_redirects=False`이면 무시됩니다. 기본값은 `10`입니다.
    - **compress** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – 요청을 deflate 인코딩으로 압축해야 하면 `True`로 설정합니다. compress는 *Content-Encoding* 및 *Content-Length* 헤더와 함께 사용할 수 없습니다. 기본값은 `None`입니다(선택 사항).
    - **chunked** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 청크 전송 인코딩을 활성화합니다. 데이터 스트림을 어떻게 청크로 나눌지는 개발자가 결정합니다. 청크 처리를 활성화하면 aiohttp는 제공된 청크를 “Transfer-encoding: chunked” 형식으로 인코딩합니다. *chunked*를 설정하면 *Transfer-encoding*과 *content-length* 헤더는 허용되지 않습니다. 기본값은 `None`입니다(선택 사항).
    - **expect100** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – 서버의 100-continue 응답을 기대합니다. 기본값은 `False`입니다(선택 사항).
    - **raise_for_status** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) –

      **자동 호출 여부.**
        `True`로 설정하면 응답에 대해 [`ClientResponse.raise_for_status()`](#aiohttp.ClientResponse.raise_for_status "aiohttp.ClientResponse.raise_for_status")를 호출합니다. `None`으로 설정하면 `ClientSession`의 값을 사용합니다. 기본값은 `None`입니다(선택 사항).

      버전 3.4에 추가.
    - **read_until_eof** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – 응답에 Content-Length 헤더가 없으면 EOF까지 응답을 읽습니다. 기본값은 `True`입니다(선택 사항).
    - **proxy** – 프록시 URL. [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") 또는 [`URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)")(선택 사항)
    - **proxy_auth** ([*aiohttp.BasicAuth*](#aiohttp.BasicAuth "aiohttp.BasicAuth")) – 프록시 HTTP 기본 인증을 나타내는 객체(선택 사항)
    - **timeout** – [`ClientTimeout`](#aiohttp.ClientTimeout "aiohttp.ClientTimeout") 설정 구조. 기본값은 전체 타임아웃 300초(5분), 소켓 연결 타임아웃 30초입니다.
    - **ssl** –

      SSL 검증 모드. `True`는 기본 SSL 검사([`ssl.create_default_context()`](../python/library/ssl.md#ssl.create_default_context "(in Python v3.15)")를 사용), `False`는 SSL 인증서 검증 건너뛰기, [`aiohttp.Fingerprint`](#aiohttp.Fingerprint "aiohttp.Fingerprint")는 지문 검증, [`ssl.SSLContext`](../python/library/ssl.md#ssl.SSLContext "(in Python v3.15)")는 사용자 지정 SSL 인증서 검증입니다.

      *verify_ssl*, *ssl_context*, *fingerprint* 매개변수를 대체합니다.
    - **server_hostname** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) –

      대상 서버의 인증서와 대조할 호스트 이름을 설정하거나 재정의합니다.

      자세한 내용은 [`asyncio.loop.create_connection()`](../python/library/asyncio-eventloop.md#asyncio.loop.create_connection "(in Python v3.15)")을 참고하세요.
    - **proxy_headers** ([*collections.abc.Mapping*](../python/library/collections.abc.md#collections.abc.Mapping "(in Python v3.15)")) – proxy 매개변수가 제공된 경우 프록시에 보낼 HTTP 헤더.
    - **trace_request_ctx** – 새로 인스턴스화되는 각 [`TraceConfig`](tracing_reference.md#aiohttp.TraceConfig "aiohttp.TraceConfig") 객체에 키워드 매개변수로 주는 객체. 요청 시점에만 얻을 수 있는 정보를 추적기에 제공하는 데 사용합니다.
    - **read_bufsize** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) –

      **읽기 버퍼([`ClientResponse.content`](#aiohttp.ClientResponse.content "aiohttp.ClientResponse.content"))의 크기.**
        기본값은 `None`이며 세션의 전역 값을 사용한다는 뜻입니다.

      버전 3.7에 추가.
    - **auto_decompress** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – 응답 본문의 압축을 자동으로 풉니다. 요청별로 자동 압축 해제를 켜거나 끄는 데 사용할 수 있습니다.
    - **max_line_size** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 응답에서 허용되는 줄의 최대 크기.
    - **max_field_size** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 응답에서 허용되는 헤더 이름과 값을 합친 최대 크기.
    - **max_headers** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 응답에서 헤더와 트레일러를 합친 최대 개수.
    - **version** (*aiohttp.protocol.HttpVersion*) – 요청의 HTTP 버전. 기본값은 `HTTP 1.1`입니다. (선택 사항)
    - **connector** ([*aiohttp.BaseConnector*](#aiohttp.BaseConnector "aiohttp.BaseConnector")) – 커넥션 풀링을 지원하는 BaseConnector 서브클래스 인스턴스. (선택 사항)

  **반환 ClientResponse:**
    [`클라이언트 응답`](#aiohttp.ClientResponse "aiohttp.ClientResponse") 객체.

  사용법:

  ```python
  import aiohttp

  async def fetch():
      async with aiohttp.request('GET',
              'http://python.org/') as resp:
          assert resp.status == 200
          print(await resp.text())
  ```

## 커넥터

커넥터는 aiohttp 클라이언트 API의 전송 계층입니다.

표준 커넥터는 다음과 같습니다:

1. 일반 *TCP 소켓*을 위한 [`TCPConnector`](#aiohttp.TCPConnector "aiohttp.TCPConnector")(*HTTP*와 *HTTPS* 스킴을 모두 지원).
2. UNIX 소켓으로 연결하기 위한 [`UnixConnector`](#aiohttp.UnixConnector "aiohttp.UnixConnector")(주로 테스트 용도로 사용).

모든 커넥터 클래스는 [`BaseConnector`](#aiohttp.BaseConnector "aiohttp.BaseConnector")에서 파생되어야 합니다.

기본적으로 모든 *커넥터*는 *keep-alive 연결*을 지원합니다(생성자의 *force_close* 매개변수로 동작을 제어합니다).

**class aiohttp.BaseConnector(*, *keepalive_timeout=15*, *force_close=False*, *limit=100*, *limit_per_host=0*, *enable_cleanup_closed=False*, *loop=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/connector.html#BaseConnector)**
  모든 커넥터의 기반 클래스입니다.

  **매개변수:**
    - **keepalive_timeout** ([*float*](../python/builtins/functions.md#float "(in Python v3.15)") *|* *None*) – 해제한 연결을 재사용할 수 있는 타임아웃(선택 사항). 연결이 얼마나 오래 유휴 상태였는지와 상관없이 무기한 재사용하려면 `None`으로 설정하세요. *keep-alive* 기능을 완전히 비활성화하려면 대신 `force_close=True` 플래그를 사용하세요.
    - **limit** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 동시 연결의 총수. *limit*이 `0`이면 커넥터에 제한이 없습니다(기본값: 100).
    - **limit_per_host** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 같은 엔드포인트로의 동시 연결을 제한합니다. `(host, port, is_ssl)` 3개 묶음이 같으면 같은 엔드포인트입니다. *limit*이 `0`이면 커넥터에 제한이 없습니다(기본값: 0).
    - **force_close** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – 연결을 해제한 뒤 하부 소켓을 닫습니다(선택 사항).
    - **enable_cleanup_closed** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) –

      일부 SSL 서버는 SSL 종료 과정을 제대로 완료하지 않으며, 그 경우 asyncio에서 SSL 연결이 누수됩니다. 이 매개변수를 True로 설정하면 aiohttp는 추가로 2초 뒤에 하부 전송을 중단합니다. 기본적으로 꺼져 있습니다.

      Python 3.12.7 이상 또는 3.13.1 이상에서는 asyncio의 SSL 연결 누수가 수정되었으므로 이 매개변수가 무시됩니다.
    - **loop** –

      연결을 처리하는 데 사용하는 [이벤트 루프](../python/library/asyncio-eventloop.md#asyncio-event-loop "(in Python v3.15)"). 매개변수가 `None`이면 [`asyncio.get_event_loop()`](../python/library/asyncio-eventloop.md#asyncio.get_event_loop "(in Python v3.15)")로 기본 이벤트 루프를 가져옵니다.

      버전 2.0부터 폐지됨.

  **closed**
    읽기 전용 프로퍼티. 커넥터가 닫혔으면 `True`.

  **force_close**
    읽기 전용 프로퍼티. 해제할 때 커넥터가 연결을 완전히 닫아야 하면 `True`.

  **limit**
    동시 연결의 총수. limit이 0이면 커넥터에 제한이 없습니다. 기본 제한은 100입니다.

  **limit_per_host**
    같은 엔드포인트로의 동시 연결 제한.

    `(host, port, is_ssl)` 3개 묶음이 같으면 같은 엔드포인트입니다.

    *limit_per_host*가 `0`이면 커넥터에 호스트별 제한이 없습니다.

    읽기 전용 프로퍼티.

  **async close()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/connector.html#BaseConnector.close)**
    열린 연결을 모두 닫습니다.

  **async connect(*request*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/connector.html#BaseConnector.connect)**
    풀에서 빈 연결을 가져오거나, 풀에 연결이 없으면 새로 만듭니다.

    [`limit`](#aiohttp.BaseConnector.limit "aiohttp.BaseConnector.limit")이 모두 소진되었으면, 사용 중인 연결이 풀로 돌아올 때까지 호출이 일시 중지될 수 있습니다.

    **매개변수:**
      **request** ([*aiohttp.ClientRequest*](#aiohttp.ClientRequest "aiohttp.ClientRequest")) – 연결을 시작한 요청 객체.

    **반환:**
      [`Connection`](#aiohttp.Connection "aiohttp.Connection") 객체.

  **async _create_connection(*req*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/connector.html#BaseConnector._create_connection)**
    실제 연결 수립을 위한 추상 메서드로, 서브클래스에서 재정의해야 합니다.

**class aiohttp.AddrInfoType**
  자세한 내용은 `aiohappyeyeballs.AddrInfoType`을 참고하세요.

경고

임포트가 깨지지 않도록 `aiohappyeyeballs.AddrInfoType` 대신 반드시 `aiohttp.AddrInfoType`을 사용하세요. 앞으로 `aiohappyeyeballs`에서 제거될 가능성이 높기 때문입니다.

**class aiohttp.SocketFactoryType**
  자세한 내용은 `aiohappyeyeballs.SocketFactoryType`을 참고하세요.

경고

임포트가 깨지지 않도록 `aiohappyeyeballs.SocketFactoryType` 대신 반드시 `aiohttp.SocketFactoryType`을 사용하세요. 앞으로 `aiohappyeyeballs`에서 제거될 가능성이 높기 때문입니다.

**class aiohttp.TCPConnector(*, *ssl=True*, *verify_ssl=True*, *fingerprint=None*, *use_dns_cache=True*, *ttl_dns_cache=10*, *family=0*, *ssl_context=None*, *local_addr=None*, *resolver=None*, *keepalive_timeout=sentinel*, *force_close=False*, *limit=100*, *limit_per_host=0*, *enable_cleanup_closed=False*, *timeout_ceil_threshold=5*, *happy_eyeballs_delay=0.25*, *interleave=None*, *loop=None*, *socket_factory=None*, *ssl_shutdown_timeout=0*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/connector.html#TCPConnector)**
  *TCP* 소켓을 통해 *HTTP*와 *HTTPS*를 사용하기 위한 커넥터입니다.

  가장 흔한 전송입니다. 어떤 커넥터 유형을 사용해야 할지 모르겠다면 [`TCPConnector`](#aiohttp.TCPConnector "aiohttp.TCPConnector") 인스턴스를 사용하세요.

  [`TCPConnector`](#aiohttp.TCPConnector "aiohttp.TCPConnector")는 [`BaseConnector`](#aiohttp.BaseConnector "aiohttp.BaseConnector")를 상속합니다.

  생성자는 [`BaseConnector`](#aiohttp.BaseConnector "aiohttp.BaseConnector")에 맞는 모든 매개변수와 함께 다음과 같은 TCP 전용 매개변수를 받습니다:

  > **매개변수 ssl:**
  >   **SSL 검증 모드. `True`는 기본 SSL 검사**
  >     ([`ssl.create_default_context()`](../python/library/ssl.md#ssl.create_default_context "(in Python v3.15)")를 사용), `False`는 SSL 인증서 검증 건너뛰기, [`aiohttp.Fingerprint`](#aiohttp.Fingerprint "aiohttp.Fingerprint")는 지문 검증, [`ssl.SSLContext`](../python/library/ssl.md#ssl.SSLContext "(in Python v3.15)")는 사용자 지정 SSL 인증서 검증입니다.
  >
  >     *verify_ssl*, *ssl_context*, *fingerprint* 매개변수를 대체합니다.
  >
  >   버전 3.0에 추가.

  **매개변수:**
    - **verify_ssl** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) –

      *HTTPS* 요청에 SSL 인증서 검증을 수행합니다(기본적으로 활성화됨). 인증서가 유효하지 않은 사이트에서는 비활성화하여 검증을 건너뛸 수 있습니다.

      버전 2.3부터 폐지됨: *verify_ssl*을 `ClientSession.get()` 등에 전달하세요.
    - **fingerprint** ([*bytes*](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")) –

      서버가 제시하는 인증서가 일치하는지 검증하기 위해, 기대하는 인증서의 DER 형식 SHA256 다이제스트를 전달합니다. [인증서 고정](https://en.wikipedia.org/wiki/HTTP_Public_Key_Pinning) 에 유용합니다.

      참고: MD5나 SHA1 다이제스트의 사용은 안전하지 않으며 사용이 중단되었습니다.

      버전 2.3부터 폐지됨: *verify_ssl*을 `ClientSession.get()` 등에 전달하세요.
    - **use_dns_cache** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) –

      DNS 조회에 내부 캐시를 사용합니다. 기본값은 `True`입니다.

      이 옵션을 활성화하면 연결 수립이 조금 빨라질 *수도* 있지만 *부수 효과*가 생길 수도 있습니다.
    - **ttl_dns_cache** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) –

      일정 시간(초) 뒤에 DNS 항목을 만료시킵니다. `None`은 영원히 캐시한다는 뜻입니다. 기본값은 10초입니다(선택 사항).

      일부 환경에서는 특정 호스트와 관련된 IP 주소가 일정 시간 뒤에 바뀔 수 있습니다. 이 옵션을 사용하면 N초마다 각 항목을 새로 고쳐 DNS 캐시를 최신으로 유지할 수 있습니다.
    - **limit** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 동시 연결의 총수. *limit*이 `0`이면 커넥터에 제한이 없습니다(기본값: 100).
    - **limit_per_host** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 같은 엔드포인트로의 동시 연결을 제한합니다. `(host, port, is_ssl)` 3개 묶음이 같으면 같은 엔드포인트입니다. *limit*이 `0`이면 커넥터에 제한이 없습니다(기본값: 0).
    - **resolver** ([*aiohttp.abc.AbstractResolver*](abc.md#aiohttp.abc.AbstractResolver "aiohttp.abc.AbstractResolver")) –

      사용할 사용자 지정 리졸버 인스턴스. 기본값은 `aiohttp.DefaultResolver`입니다(`aiodns>=1.1`이 설치되어 있으면 비동기).

      사용자 지정 리졸버를 쓰면 호스트에 설정된 방식과 다르게 호스트 이름을 해석할 수 있습니다.

      기본 리졸버는 `aiohttp.ThreadedResolver`입니다. 비동기 버전은 꽤 견고하지만 아주 드물게 실패할 수 있습니다.
    - **family** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) –

      TCP 소켓 패밀리. 기본적으로 IPv4와 IPv6 모두입니다. *IPv4*만 사용하려면 [`socket.AF_INET`](../python/library/socket.md#socket.AF_INET "(in Python v3.15)"), *IPv6*만 사용하려면 [`socket.AF_INET6`](../python/library/socket.md#socket.AF_INET6 "(in Python v3.15)")을 사용하세요.

      *family*의 기본값은 `0`이며 IPv4와 IPv6를 모두 받아들인다는 뜻입니다. 특정 버전만 지정하려면 [`socket.AF_INET`](../python/library/socket.md#socket.AF_INET "(in Python v3.15)")이나 [`socket.AF_INET6`](../python/library/socket.md#socket.AF_INET6 "(in Python v3.15)")을 명시적으로 전달하세요.
    - **ssl_context** ([*ssl.SSLContext*](../python/library/ssl.md#ssl.SSLContext "(in Python v3.15)")) –

      *HTTPS* 요청을 처리하는 데 사용하는 SSL 컨텍스트(선택 사항).

      *ssl_context*는 인증 기관 채널, 지원하는 SSL 옵션 등을 설정하는 데 사용할 수 있습니다.
    - **local_addr** ([*tuple*](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")) – 지정한 경우 소켓을 로컬에 바인딩하는 데 사용하는 `(local_host, local_port)` 튜플.
    - **force_close** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – 연결을 해제한 뒤 하부 소켓을 닫습니다(선택 사항).
    - **enable_cleanup_closed** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – 일부 ssl 서버는 SSL 종료 과정을 제대로 완료하지 않으며, 그 경우 asyncio에서 SSL 연결이 누수됩니다. 이 매개변수를 True로 설정하면 aiohttp는 추가로 2초 뒤에 하부 전송을 중단합니다. 기본적으로 꺼져 있습니다.
    - **happy_eyeballs_delay** ([*float*](../python/builtins/functions.md#float "(in Python v3.15)")) –

      연결 시도가 완료되기를 기다렸다가 다음 시도를 병렬로 시작하기까지의 시간(초). RFC 8305에 정의된 “연결 시도 지연(Connection Attempt Delay)”입니다. Happy Eyeballs를 비활성화하려면 `None`으로 설정하세요. RFC가 권장하는 기본값은 0.25(250밀리초)입니다.

      > 버전 3.10에 추가.
    - **interleave** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) –

      호스트 이름이 여러 IP 주소로 해석될 때 주소의 재정렬을 제어합니다. `0`이거나 지정하지 않으면 재정렬하지 않고 리졸버가 반환한 순서대로 주소를 시도합니다. 양의 정수를 지정하면 주소를 주소 패밀리별로 번갈아 배치하며, 그 정수는 RFC 8305에 정의된 “첫 주소 패밀리 개수(First Address Family Count)”로 해석됩니다. 기본값은 happy_eyeballs_delay를 지정하지 않으면 `0`, 지정하면 `1`입니다.

      > 버전 3.10에 추가.
    - **socket_factory** ([*SocketFactoryType*](#aiohttp.SocketFactoryType "aiohttp.SocketFactoryType")) –

      이 함수는 [`AddrInfoType`](#aiohttp.AddrInfoType "aiohttp.AddrInfoType")을 받으며, TCP 연결을 만들 때 `socket.socket()` 대신 사용됩니다.

      > 버전 3.12에 추가.
    - **ssl_shutdown_timeout** ([*float*](../python/builtins/functions.md#float "(in Python v3.15)")) –

      **(사용 중단)** 이 매개변수는 사용이 중단되었으며 aiohttp 4.0에서 제거될 예정입니다. 커넥터를 닫을 때 TLS 연결의 SSL 종료에 주는 유예 기간입니다(기본값 `0`초). 기본값(`0`)에서는 커넥터를 닫을 때 종료 핸드셰이크를 수행하지 않고 SSL 연결을 즉시 중단합니다. 정상적인 동작 중에는 SSL 연결이 Python의 기본 SSL 종료 동작을 사용합니다. 양수 값(예: `0.1`)으로 설정하면 커넥터를 닫을 때 정상 종료를 수행하여 원격 서버에 알리므로, 정리 시간이 더 걸리는 대신 “connection reset” 오류를 막는 데 도움이 될 수 있습니다. 참고: 3.11 이전의 Python 버전에서는 `0` 값만 지원되며, 다른 값은 경고를 일으킵니다.

      > 버전 3.12.5에 추가.
      >
      > 버전 3.12.11에서 변경: 커넥터를 닫을 때 SSL 연결을 즉시 중단하도록 기본값을 `0.1`에서 `0`으로 변경했습니다. 모든 Python 버전에서 `ssl_shutdown_timeout=0`을 지원합니다. Python 3.11 미만에서 0이 아닌 값을 전달하면 [`RuntimeWarning`](../python/builtins/exceptions.md#RuntimeWarning "(in Python v3.15)")이 발생합니다.
      >
      > 버전 3.12.11부터 폐지됨: 이 매개변수는 사용이 중단되었으며 aiohttp 4.0에서 제거될 예정입니다.

  **family**
    *TCP* 소켓 패밀리. 예: [`socket.AF_INET`](../python/library/socket.md#socket.AF_INET "(in Python v3.15)") 또는 [`socket.AF_INET6`](../python/library/socket.md#socket.AF_INET6 "(in Python v3.15)")

    읽기 전용 프로퍼티.

  **dns_cache**
    `True`이면 호스트 이름을 내부 *DNS* 캐시에서 빠르게 조회합니다.

    읽기 전용 [`bool`](../python/builtins/functions.md#bool "(in Python v3.15)") 프로퍼티.

  **cached_hosts**
    [`dns_cache`](#aiohttp.TCPConnector.dns_cache "aiohttp.TCPConnector.dns_cache")가 활성화된 경우 해석된 호스트의 캐시.

    읽기 전용 [`types.MappingProxyType`](../python/library/types.md#types.MappingProxyType "(in Python v3.15)") 프로퍼티.

  **clear_dns_cache(*self*, *host=None*, *port=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/connector.html#TCPConnector.clear_dns_cache)**
    내부 *DNS* 캐시를 비웁니다.

    *host*와 *port*를 모두 지정하면 특정 항목을 제거하고, 그렇지 않으면 캐시를 모두 비웁니다.

**class aiohttp.UnixConnector(*path*, *, *conn_timeout=None*, *keepalive_timeout=30*, *limit=100*, *force_close=False*, *loop=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/connector.html#UnixConnector)**
  Unix 소켓 커넥터입니다.

  하부 전송으로 *UNIX 소켓*을 사용해 *HTTP/HTTPS* 요청을 보내려면 [`UnixConnector`](#aiohttp.UnixConnector "aiohttp.UnixConnector")를 사용하세요.

  UNIX 소켓은 테스트를 작성하거나 같은 호스트의 프로세스 사이에 아주 빠른 연결을 만들 때 편리합니다.

  [`UnixConnector`](#aiohttp.UnixConnector "aiohttp.UnixConnector")는 [`BaseConnector`](#aiohttp.BaseConnector "aiohttp.BaseConnector")를 상속합니다.

  > 사용법:
  >
  > ```python
  > conn = UnixConnector(path='/path/to/socket')
  > session = ClientSession(connector=conn)
  > async with session.get('http://python.org') as resp:
  >     ...
  > ```

  생성자는 [`BaseConnector`](#aiohttp.BaseConnector "aiohttp.BaseConnector")에 맞는 모든 매개변수와 함께 UNIX 전용 매개변수를 받습니다:

  **매개변수:**
    **path** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – Unix 소켓 경로

  **path**
    *UNIX 소켓*의 경로. 읽기 전용 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") 프로퍼티.

**class aiohttp.Connection**
  커넥터 객체의 단일 연결을 캡슐화합니다.

  최종 사용자는 [`Connection`](#aiohttp.Connection "aiohttp.Connection") 인스턴스를 직접 만들지 말고 [`BaseConnector.connect()`](#aiohttp.BaseConnector.connect "aiohttp.BaseConnector.connect") 코루틴으로 얻어야 합니다.

  **closed**
    읽기 전용 [`bool`](../python/builtins/functions.md#bool "(in Python v3.15)") 프로퍼티. 연결이 닫혔거나 해제되었거나 분리되었으면 `True`.

  **loop**
    연결에 사용된 이벤트 루프

    버전 3.5부터 폐지됨.

  **transport**
    연결의 전송 객체

  **close()**
    하부 소켓을 강제로 닫으면서 연결을 닫습니다.

  **release()**
    연결을 커넥터로 돌려보냅니다.

    하부 소켓은 닫히지 않으며, 연결의 타임아웃(기본값 30초)이 만료되지 않았다면 나중에 연결을 재사용할 수 있습니다.

## 응답 객체

**class aiohttp.ClientResponse[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_reqrep.html#ClientResponse)**
  [`aiohttp.ClientSession.request()`](#aiohttp.ClientSession.request "aiohttp.ClientSession.request")와 그 계열이 반환하는 클라이언트 응답입니다.

  사용자는 ClientResponse 클래스의 인스턴스를 직접 만들지 않고 API 호출에서 얻습니다.

  [`ClientResponse`](#aiohttp.ClientResponse "aiohttp.ClientResponse")는 비동기 컨텍스트 관리자 프로토콜을 지원합니다. 예:

  ```python
  resp = await client_session.get(url)
  async with resp:
      assert resp.status == 200
  ```

  `async with` 블록을 빠져나온 뒤 응답 객체는 *해제*됩니다([`release()`](#aiohttp.ClientResponse.release "aiohttp.ClientResponse.release") 메서드 참고).

  **version**
    응답의 버전, `HttpVersion` 인스턴스.

  **status**
    응답의 HTTP 상태 코드([`int`](../python/builtins/functions.md#int "(in Python v3.15)")). 예: `200`.

  **reason**
    응답의 HTTP 상태 사유([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")). 예: `"OK"`.

  **ok**
    HTTP 상태 코드의 불리언 표현([`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")). `status`가 `400`보다 작으면 `True`, 그렇지 않으면 `False`.

  **method**
    요청의 메서드([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")).

  **url**
    요청의 URL([`URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)")).

  **real_url**
    URL 프래그먼트를 제거하지 않은, 수정되지 않은 요청의 URL([`URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)")).

    버전 3.2에 추가.

  **connection**
    응답을 처리하는 데 사용된 [`Connection`](#aiohttp.Connection "aiohttp.Connection").

  **content**
    응답의 BODY를 담은 페이로드 스트림([`StreamReader`](streams.md#aiohttp.StreamReader "aiohttp.StreamReader")). 기대하는 형식에 따라 다양한 읽기 메서드를 지원합니다. 서버가 청크 전송 인코딩을 사용하면 실제 http 청크를 가져올 수 있습니다.

    응답이 모든 데이터를 받기 전에 응답 객체가 닫히거나, 형식이 잘못된 청크 인코딩이나 깨진 압축 데이터 같은 전송 인코딩 관련 오류가 있으면, 스트림에서 읽을 때 [`aiohttp.ClientPayloadError`](#aiohttp.ClientPayloadError "aiohttp.ClientPayloadError")가 발생할 수 있습니다.

  **cookies**
    응답의 HTTP 쿠키(*Set-Cookie* HTTP 헤더, [`SimpleCookie`](../python/library/http.cookies.md#http.cookies.SimpleCookie "(in Python v3.15)")).

    참고

    [`SimpleCookie`](../python/library/http.cookies.md#http.cookies.SimpleCookie "(in Python v3.15)")는 쿠키 이름을 키로 사용하므로, 이름은 같지만 도메인이나 경로가 다른 쿠키는 덮어써집니다. 이 어트리뷰트로는 주어진 이름의 마지막 쿠키에만 접근할 수 있습니다.

    이름이 같은 중복을 포함해 모든 쿠키에 접근하려면 [`response.headers.getall('Set-Cookie')`](https://multidict.aio-libs.org/en/stable/multidict/#multidict.MultiDictProxy.getall "(multidict에서)")을 사용하세요.

    여기와 세션의 쿠키 저장소에서는 유효한 `Set-Cookie` 필드를 최대 50개까지 파싱합니다.

  **headers**
    응답의 HTTP 헤더를 담은 대소문자 구분 없는 multidict 프록시, [`CIMultiDictProxy`](https://multidict.aio-libs.org/en/stable/multidict/#multidict.CIMultiDictProxy "(multidict에서)").

  **raw_headers**
    변환되지 않은 바이트로 된, 수정되지 않은 응답의 HTTP 헤더. `(key, value)` 쌍의 시퀀스.

  **links**
    [`MultiDictProxy`](https://multidict.aio-libs.org/en/stable/multidict/#multidict.MultiDictProxy "(multidict에서)")로 파싱한 Link HTTP 헤더.

    각 링크에 대해, 키는 링크 매개변수 rel이 있으면 그 값이고 없으면 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")로 된 링크 url이며, 값은 링크 매개변수들과 url 키에 [`URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)") 인스턴스로 된 url을 담은 [`MultiDictProxy`](https://multidict.aio-libs.org/en/stable/multidict/#multidict.MultiDictProxy "(multidict에서)")입니다.

    버전 3.2에 추가.

  **content_type**
    *Content-Type* 헤더의 *content* 부분을 담은 읽기 전용 프로퍼티.

    참고

    Content-Type 헤더가 없거나 [**RFC 9110**](https://datatracker.ietf.org/doc/html/rfc9110.html)에 따라 값의 문법이 유효하지 않으면 `'application/octet-stream'`을 반환합니다. 원래 헤더를 보려면 `resp.headers["Content-Type"]`을 확인하세요.

    서버 응답에 Content-Type 헤더가 없는지 확인하려면 [`headers`](#aiohttp.ClientResponse.headers "aiohttp.ClientResponse.headers")나 [`raw_headers`](#aiohttp.ClientResponse.raw_headers "aiohttp.ClientResponse.raw_headers")를 사용하세요. 예: `'Content-Type' not in resp.headers`.

  **charset**
    요청의 BODY에 대한 *인코딩*을 지정하는 읽기 전용 프로퍼티.

    값은 *Content-Type* HTTP 헤더에서 파싱합니다.

    `'utf-8'` 같은 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")을 반환하며, HTTP 헤더에 *Content-Type* 헤더가 없거나 문자 집합 정보가 없으면 `None`을 반환합니다.

  **content_disposition**
    *Content-Disposition* HTTP 헤더를 지정하는 읽기 전용 프로퍼티.

    [`ContentDisposition`](#aiohttp.ContentDisposition "aiohttp.ContentDisposition") 인스턴스. HTTP 헤더에 *Content-Disposition* 헤더가 없으면 `None`.

  **history**
    리디렉션이 있었으면 앞선 요청들의 [`ClientResponse`](#aiohttp.ClientResponse "aiohttp.ClientResponse") 객체의 [`Sequence`](../python/library/collections.abc.md#collections.abc.Sequence "(in Python v3.15)")(가장 이른 요청이 먼저), 그렇지 않으면 빈 시퀀스.

  **close()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_reqrep.html#ClientResponse.close)**
    응답과 하부 연결을 닫습니다.

    [keep-alive](glossary.md#term-keep-alive) 지원은 [`release()`](#aiohttp.ClientResponse.release "aiohttp.ClientResponse.release")를 참고하세요.

  **async read()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_reqrep.html#ClientResponse.read)**
    응답 본문 전체를 [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")로 읽습니다.

    데이터를 읽다가 오류가 나면 하부 연결을 닫고, 그렇지 않으면 연결을 해제합니다.

    데이터를 읽을 수 없으면 [`aiohttp.ClientResponseError`](#aiohttp.ClientResponseError "aiohttp.ClientResponseError")를 발생시킵니다.

    **반환 bytes:**
      읽은 *BODY*.

    더 보기

    [`close()`](#aiohttp.ClientResponse.close "aiohttp.ClientResponse.close"), [`release()`](#aiohttp.ClientResponse.release "aiohttp.ClientResponse.release").

  **release()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_reqrep.html#ClientResponse.release)**
    응답 객체에 release를 호출할 필요는 없습니다. 클라이언트가 페이로드를 완전히 받으면 하부 연결은 자동으로 풀에 반환됩니다. 페이로드를 다 읽지 않으면 연결이 닫힙니다

  **raise_for_status()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_reqrep.html#ClientResponse.raise_for_status)**
    응답 상태가 400 이상이면 [`aiohttp.ClientResponseError`](#aiohttp.ClientResponseError "aiohttp.ClientResponseError")를 발생시킵니다.

    성공 응답(400 미만)에는 아무 일도 하지 않습니다.

  **async text(*encoding=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_reqrep.html#ClientResponse.text)**
    응답 본문을 읽고, 지정된 *encoding* 매개변수로 디코딩한 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")을 반환합니다.

    *encoding*이 `None`이면 Content-Type 헤더에서 콘텐츠 인코딩을 결정하거나 `fallback_charset_resolver` 함수를 사용합니다.

    데이터를 읽다가 오류가 나면 하부 연결을 닫고, 그렇지 않으면 연결을 해제합니다.

    **매개변수:**
      **encoding** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – *BODY* 디코딩에 사용할 텍스트 인코딩. `None`(기본값)이면 인코딩을 자동 감지합니다.

    **예외:**
      디코딩에 실패하면 [`UnicodeDecodeError`](../python/builtins/exceptions.md#UnicodeDecodeError "(in Python v3.15)"). [`get_encoding()`](#aiohttp.ClientResponse.get_encoding "aiohttp.ClientResponse.get_encoding")도 참고하세요.

    **반환 str:**
      디코딩된 *BODY*

  **async json(*, *encoding=None*, *loads=json.loads*, *content_type='application/json'*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_reqrep.html#ClientResponse.json)**
    응답 본문을 *JSON*으로 읽어, 지정된 *encoding*과 *loader*를 사용해 [`dict`](../python/builtins/stdtypes.md#dict "(in Python v3.15)")를 반환합니다. 데이터가 아직 없으면 `read` 호출이 이루어집니다.

    응답의 content-type이 content_type 매개변수와 일치하지 않으면 [`aiohttp.ContentTypeError`](#aiohttp.ContentTypeError "aiohttp.ContentTypeError")가 발생합니다. 콘텐츠 유형 검사를 비활성화하려면 `None` 값을 전달하세요.

    **매개변수:**
      - **encoding** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) –

        *BODY* 디코딩에 사용할 텍스트 인코딩. `None`(기본값)이면 인코딩을 자동 감지합니다.

        표준에 따르면 JSON 인코딩은 `UTF-8`이어야 하지만 실용성이 순수함을 이깁니다. 일부 서버는 UTF가 아닌 응답을 반환합니다. 어쨌든 자동 감지는 꽤 잘 동작합니다.
      - **loads** ([*collections.abc.Callable*](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")) – *JSON* 데이터를 로드하는 데 사용하는 [callable](glossary.md#term-callable). 기본값은 [`json.loads()`](../python/library/json.md#json.loads "(in Python v3.15)")입니다.
      - **content_type** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 응답의 content-type을 지정합니다. 콘텐츠 유형이 일치하지 않으면 [`aiohttp.ClientResponseError`](#aiohttp.ClientResponseError "aiohttp.ClientResponseError")를 발생시킵니다. content-type 검사를 비활성화하려면 값으로 `None`을 전달하세요. (기본값: application/json).

    **반환:**
      *loads* 매개변수로 파싱한 *JSON* 데이터로 된 *BODY*. *BODY*가 비어 있거나 공백만 있으면 `None`.

  **request_info**
    [`ClientRequest`](#aiohttp.ClientRequest "aiohttp.ClientRequest") 객체의 요청 URL과 헤더를 담은 [`typing.NamedTuple`](../python/library/typing.md#typing.NamedTuple "(in Python v3.15)"), [`aiohttp.RequestInfo`](#aiohttp.RequestInfo "aiohttp.RequestInfo") 인스턴스.

  **get_encoding()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_reqrep.html#ClientResponse.get_encoding)**
    `Content-Type` HTTP 헤더의 `charset` 정보를 사용해 콘텐츠 인코딩을 가져옵니다. 문자 집합이 없거나 Python이 이해하지 못하는 문자 집합이면 `ClientSession`에 연결된 `fallback_charset_resolver` 함수를 호출합니다.

    버전 3.0에 추가.

## ClientWebSocketResponse

웹소켓 서버에 연결하려면 `aiohttp.ws_connect()`나 [`aiohttp.ClientSession.ws_connect()`](#aiohttp.ClientSession.ws_connect "aiohttp.ClientSession.ws_connect") 코루틴을 사용해야 하며, [`ClientWebSocketResponse`](#aiohttp.ClientWebSocketResponse "aiohttp.ClientWebSocketResponse") 클래스의 인스턴스를 직접 만들지 마세요.

**class aiohttp.ClientWebSocketResponse[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_ws.html#ClientWebSocketResponse)**
  클라이언트 쪽 웹소켓을 처리하는 클래스입니다.

  **closed**
    읽기 전용 프로퍼티. [`close()`](#aiohttp.ClientWebSocketResponse.close "aiohttp.ClientWebSocketResponse.close")가 호출되었거나 피어에서 [`CLOSE`](websocket_utilities.md#aiohttp.WSMsgType.CLOSE "aiohttp.WSMsgType.CLOSE") 메시지를 받았으면 `True`.

  **protocol**
    `start()` 호출 뒤에 선택된 웹소켓 *하위 프로토콜*.

    서버와 클라이언트의 프로토콜이 겹치지 않으면 `None`일 수 있습니다.

  **get_extra_info(*name*, *default=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_ws.html#ClientWebSocketResponse.get_extra_info)**
    연결의 전송에서 선택적인 추가 정보를 읽습니다. `name`에 연결된 값이 없으면 `default`를 반환합니다.

    [`asyncio.BaseTransport.get_extra_info()`](../python/library/asyncio-protocol.md#asyncio.BaseTransport.get_extra_info "(in Python v3.15)")를 참고하세요

    **매개변수:**
      - **name** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 전송의 추가 정보에서 조회할 키.
      - **default** – `name`의 값을 찾지 못했을 때 사용할 기본값(기본값은 `None`).

  **exception()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_ws.html#ClientWebSocketResponse.exception)**
    예외가 발생했으면 그것을, 아니면 None을 반환합니다.

  **async ping(*message=b''*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_ws.html#ClientWebSocketResponse.ping)**
    피어에 [`PING`](websocket_utilities.md#aiohttp.WSMsgType.PING "aiohttp.WSMsgType.PING")을 보냅니다.

    **매개변수:**
      **message** – *ping* 메시지의 선택적 페이로드. [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")(*UTF-8* 인코딩 바이트로 변환됨) 또는 [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)").

    버전 3.0에서 변경: 이 메서드가 [coroutine](../python/glossary.md#term-coroutine "(in Python v3.15)")으로 바뀌었습니다

  **async pong(*message=b''*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_ws.html#ClientWebSocketResponse.pong)**
    피어에 [`PONG`](websocket_utilities.md#aiohttp.WSMsgType.PONG "aiohttp.WSMsgType.PONG")을 보냅니다.

    **매개변수:**
      **message** – *pong* 메시지의 선택적 페이로드. [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")(*UTF-8* 인코딩 바이트로 변환됨) 또는 [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)").

    버전 3.0에서 변경: 이 메서드가 [coroutine](../python/glossary.md#term-coroutine "(in Python v3.15)")으로 바뀌었습니다

  **async send_str(*data*, *compress=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_ws.html#ClientWebSocketResponse.send_str)**
    *data*를 [`TEXT`](websocket_utilities.md#aiohttp.WSMsgType.TEXT "aiohttp.WSMsgType.TEXT") 메시지로 피어에 보냅니다.

    **매개변수:**
      - **data** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 보낼 데이터.
      - **compress** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 단일 메시지에 특정 압축 수준을 설정합니다. `None`은 소켓별 설정을 재정의하지 않습니다.

    **예외 발생:**
      [**TypeError**](../python/builtins/exceptions.md#TypeError "(in Python v3.15)") – data가 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")이 아닌 경우

    버전 3.0에서 변경: 이 메서드가 [coroutine](../python/glossary.md#term-coroutine "(in Python v3.15)")으로 바뀌었고 *compress* 매개변수가 추가되었습니다.

  **async send_bytes(*data*, *compress=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_ws.html#ClientWebSocketResponse.send_bytes)**
    *data*를 [`BINARY`](websocket_utilities.md#aiohttp.WSMsgType.BINARY "aiohttp.WSMsgType.BINARY") 메시지로 피어에 보냅니다.

    **매개변수:**
      - **data** – 보낼 데이터.
      - **compress** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 단일 메시지에 특정 압축 수준을 설정합니다. `None`은 소켓별 설정을 재정의하지 않습니다.

    **예외 발생:**
      [**TypeError**](../python/builtins/exceptions.md#TypeError "(in Python v3.15)") – data가 [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)"), [`bytearray`](../python/builtins/stdtypes.md#bytearray "(in Python v3.15)"), [`memoryview`](../python/builtins/stdtypes.md#memoryview "(in Python v3.15)")가 아닌 경우.

    버전 3.0에서 변경: 이 메서드가 [coroutine](../python/glossary.md#term-coroutine "(in Python v3.15)")으로 바뀌었고 *compress* 매개변수가 추가되었습니다.

  **async send_json(*data*, *compress=None*, *, *dumps=json.dumps*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_ws.html#ClientWebSocketResponse.send_json)**
    *data*를 JSON 문자열로 피어에 보냅니다.

    **매개변수:**
      - **data** – 보낼 데이터.
      - **compress** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 단일 메시지에 특정 압축 수준을 설정합니다. `None`은 소켓별 설정을 재정의하지 않습니다.
      - **dumps** ([*collections.abc.Callable*](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")) – 객체를 받아 JSON 문자열을 반환하는 임의의 [callable](glossary.md#term-callable)(기본값은 [`json.dumps()`](../python/library/json.md#json.dumps "(in Python v3.15)")).

    **예외 발생:**
      - [**RuntimeError**](../python/builtins/exceptions.md#RuntimeError "(in Python v3.15)") – 연결이 시작되지 않았거나 닫히는 중인 경우
      - [**ValueError**](../python/builtins/exceptions.md#ValueError "(in Python v3.15)") – data가 직렬화할 수 있는 객체가 아닌 경우
      - [**TypeError**](../python/builtins/exceptions.md#TypeError "(in Python v3.15)") – `dumps(data)`가 반환한 값이 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")이 아닌 경우

    버전 3.0에서 변경: 이 메서드가 [coroutine](../python/glossary.md#term-coroutine "(in Python v3.15)")으로 바뀌었고 *compress* 매개변수가 추가되었습니다.

  **async send_json_bytes(*data*, *compress=None*, *, *dumps*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_ws.html#ClientWebSocketResponse.send_json_bytes)**
    바이트를 반환하는 인코더를 사용해 *data*를 JSON 바이너리 프레임으로 피어에 보냅니다.

    **매개변수:**
      - **data** – 보낼 데이터.
      - **compress** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 단일 메시지에 특정 압축 수준을 설정합니다. `None`은 소켓별 설정을 재정의하지 않습니다.
      - **dumps** ([*collections.abc.Callable*](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")) – 객체를 받아 JSON을 [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")로 반환하는 임의의 [callable](glossary.md#term-callable)(예: `orjson.dumps`).

    **예외 발생:**
      - [**RuntimeError**](../python/builtins/exceptions.md#RuntimeError "(in Python v3.15)") – 연결이 시작되지 않았거나 닫히는 중인 경우
      - [**ValueError**](../python/builtins/exceptions.md#ValueError "(in Python v3.15)") – data가 직렬화할 수 있는 객체가 아닌 경우
      - [**TypeError**](../python/builtins/exceptions.md#TypeError "(in Python v3.15)") – `dumps(data)`가 반환한 값이 [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")가 아닌 경우

  **async send_frame(*message*, *opcode*, *compress=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_ws.html#ClientWebSocketResponse.send_frame)**
    [`WSMsgType`](websocket_utilities.md#aiohttp.WSMsgType "aiohttp.WSMsgType") 메시지 *message*를 피어에 보냅니다.

    이 메서드는 저수준이며, *message*의 올바른 메시지 유형을 따르는 바이트만 받으므로 주의해서 사용해야 합니다.

    이 메서드 대신 [`send_str()`](#aiohttp.ClientWebSocketResponse.send_str "aiohttp.ClientWebSocketResponse.send_str"), [`send_bytes()`](#aiohttp.ClientWebSocketResponse.send_bytes "aiohttp.ClientWebSocketResponse.send_bytes"), [`send_json()`](#aiohttp.ClientWebSocketResponse.send_json "aiohttp.ClientWebSocketResponse.send_json") 메서드를 사용할 것을 권장합니다.

    이 메서드의 주된 사용 사례는 이미 인코딩된 바이트를 디코딩했다가 다시 인코딩하지 않고 보내는 것입니다.

    **매개변수:**
      - **message** ([*bytes*](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")) – 보낼 메시지.
      - **opcode** ([*WSMsgType*](websocket_utilities.md#aiohttp.WSMsgType "aiohttp.WSMsgType")) – 메시지의 opcode.
      - **compress** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 단일 메시지에 특정 압축 수준을 설정합니다. `None`은 소켓별 설정을 재정의하지 않습니다.

    버전 3.11에 추가.

  **async close(*, *code=WSCloseCode.OK*, *message=b''*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_ws.html#ClientWebSocketResponse.close)**
    [`CLOSE`](websocket_utilities.md#aiohttp.WSMsgType.CLOSE "aiohttp.WSMsgType.CLOSE") 메시지를 보내 종료 핸드셰이크를 시작하는 [코루틴](../python/library/asyncio-task.md#coroutine "(in Python v3.15)")입니다. 서버의 종료 응답을 기다립니다. close() 호출에 타임아웃을 추가하려면 호출을 asyncio.wait()나 asyncio.wait_for()로 감싸세요.

    **매개변수:**
      - **code** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 종료 코드. [`WSCloseCode`](websocket_utilities.md#aiohttp.WSCloseCode "aiohttp.WSCloseCode")도 참고하세요.
      - **message** – *close* 메시지의 선택적 페이로드. [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")(*UTF-8* 인코딩 바이트로 변환됨) 또는 [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)").

  **async receive()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_ws.html#ClientWebSocketResponse.receive)**
    피어에서 올 *데이터* 메시지를 기다렸다가 반환하는 [코루틴](../python/library/asyncio-task.md#coroutine "(in Python v3.15)")입니다.

    이 코루틴은 메시지를 반환하지 않고 [`PING`](websocket_utilities.md#aiohttp.WSMsgType.PING "aiohttp.WSMsgType.PING"), [`PONG`](websocket_utilities.md#aiohttp.WSMsgType.PONG "aiohttp.WSMsgType.PONG"), [`CLOSE`](websocket_utilities.md#aiohttp.WSMsgType.CLOSE "aiohttp.WSMsgType.CLOSE")를 암시적으로 처리합니다.

    내부적으로 *핑퐁*을 처리하고 *종료 핸드셰이크*를 수행합니다.

    **반환:**
      [`WSMessage`](websocket_utilities.md#aiohttp.WSMessage "aiohttp.WSMessage")

  **async receive_str()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_ws.html#ClientWebSocketResponse.receive_str)**
    [`receive()`](#aiohttp.ClientWebSocketResponse.receive "aiohttp.ClientWebSocketResponse.receive")를 호출하면서 메시지 유형이 [`TEXT`](websocket_utilities.md#aiohttp.WSMsgType.TEXT "aiohttp.WSMsgType.TEXT")인지도 확인하는 [코루틴](../python/library/asyncio-task.md#coroutine "(in Python v3.15)")입니다.

    **반환 str:**
      피어의 메시지 내용.

    **예외 발생:**
      [**aiohttp.WSMessageTypeError**](#aiohttp.WSMessageTypeError "aiohttp.WSMessageTypeError") – 메시지가 [`TEXT`](websocket_utilities.md#aiohttp.WSMsgType.TEXT "aiohttp.WSMsgType.TEXT")가 아닌 경우.

  **async receive_bytes()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_ws.html#ClientWebSocketResponse.receive_bytes)**
    [`receive()`](#aiohttp.ClientWebSocketResponse.receive "aiohttp.ClientWebSocketResponse.receive")를 호출하면서 메시지 유형이 [`BINARY`](websocket_utilities.md#aiohttp.WSMsgType.BINARY "aiohttp.WSMsgType.BINARY")인지도 확인하는 [코루틴](../python/library/asyncio-task.md#coroutine "(in Python v3.15)")입니다.

    **반환 bytes:**
      피어의 메시지 내용.

    **예외 발생:**
      [**aiohttp.WSMessageTypeError**](#aiohttp.WSMessageTypeError "aiohttp.WSMessageTypeError") – 메시지가 [`BINARY`](websocket_utilities.md#aiohttp.WSMsgType.BINARY "aiohttp.WSMsgType.BINARY")가 아닌 경우.

  **async receive_json(*, *loads=json.loads*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_ws.html#ClientWebSocketResponse.receive_json)**
    [`receive_str()`](#aiohttp.ClientWebSocketResponse.receive_str "aiohttp.ClientWebSocketResponse.receive_str")을 호출하고 JSON 문자열을 Python dict로 로드하는 [코루틴](../python/library/asyncio-task.md#coroutine "(in Python v3.15)")입니다.

    **매개변수:**
      **loads** ([*collections.abc.Callable*](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")) – [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")을 받아 파싱한 JSON을 담은 [`dict`](../python/builtins/stdtypes.md#dict "(in Python v3.15)")를 반환하는 임의의 [callable](glossary.md#term-callable)(기본값은 [`json.loads()`](../python/library/json.md#json.loads "(in Python v3.15)")).

    **반환 dict:**
      로드한 JSON 콘텐츠

    **예외 발생:**
      - [**TypeError**](../python/builtins/exceptions.md#TypeError "(in Python v3.15)") – 메시지가 [`BINARY`](websocket_utilities.md#aiohttp.WSMsgType.BINARY "aiohttp.WSMsgType.BINARY")인 경우.
      - [**ValueError**](../python/builtins/exceptions.md#ValueError "(in Python v3.15)") – 메시지가 유효한 JSON이 아닌 경우.

## ClientRequest

**class aiohttp.ClientRequest[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_reqrep.html#ClientRequest)**
  클라이언트가 보낼 HTTP 요청을 나타냅니다.

  이 객체는 HTTP 요청이 전송되기 전의 모든 세부 정보를 캡슐화합니다. 주로 클라이언트 미들웨어 안에서 요청을 검사하거나 수정하는 데 사용됩니다.

  참고

  보통 `ClientRequest` 인스턴스를 직접 만들지 않습니다. [`ClientSession`](#aiohttp.ClientSession "aiohttp.ClientSession") 메서드가 내부적으로 만들어 미들웨어에 전달합니다.

  미들웨어 사용에 관한 자세한 내용은 [클라이언트 미들웨어](client_advanced.md#aiohttp-client-middleware)를 참고하세요.

  **body: Payload | Literal[b'']**
    요청 본문 페이로드(본문을 전달하지 않으면 기본값은 `b""`).

    위험

    **이 어트리뷰트를 직접 설정하지 마세요!** 직접 대입하면 리소스가 누수됩니다. 대신 항상 [`update_body()`](#aiohttp.ClientRequest.update_body "aiohttp.ClientRequest.update_body")를 사용하세요:

    ```python
    # WRONG - This will leak resources!
    request.body = b"new data"

    # CORRECT - Use update_body
    await request.update_body(b"new data")
    ```

    본문을 직접 설정하면 이전 페이로드의 정리를 건너뛰어 파일 핸들이 열려 있거나, 스트림이 닫히지 않거나, 버퍼가 해제되지 않을 수 있습니다.

    또한 본문을 직접 설정하는 일은 이벤트 루프 안에서 해야 하며 스레드 안전하지 않습니다. 이벤트 루프 밖에서 본문을 설정하면 파일 기반 페이로드를 닫을 때 RuntimeError가 발생할 수 있습니다.

  **chunked: [bool](../python/builtins/functions.md#bool "(in Python v3.15)") | [None](../python/builtins/constants.md#None "(in Python v3.15)")**
    청크 전송 인코딩을 사용할지 여부:

    - `True`: 청크 인코딩 사용
    - `False`: 청크 인코딩 사용하지 않음
    - `None`: 본문에 따라 자동으로 결정

  **compress: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [None](../python/builtins/constants.md#None "(in Python v3.15)")**
    요청 본문의 압축 인코딩. 흔한 값으로 `'gzip'`과 `'deflate'`가 있지만, 기술적으로는 어떤 문자열 값이든 허용됩니다. `None`은 압축하지 않는다는 뜻입니다.

  **headers: [multidict.CIMultiDict](https://multidict.aio-libs.org/en/stable/multidict/#multidict.CIMultiDict "(multidict에서)")**
    요청과 함께 전송될 HTTP 헤더. 미들웨어가 수정할 수 있는 대소문자 구분 없는 multidict입니다.

    ```python
    # Add or modify headers
    request.headers['X-Custom-Header'] = 'value'
    request.headers['User-Agent'] = 'MyApp/1.0'
    ```

  **is_ssl: [bool](../python/builtins/functions.md#bool "(in Python v3.15)")[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_reqrep.html#ClientRequest.is_ssl)**
    요청이 보안 스킴(예: HTTPS, WSS)을 사용하면 `True`, 그렇지 않으면 `False`.

  **method: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")**
    요청의 HTTP 메서드(예: `'GET'`, `'POST'`, `'PUT'` 등).

  **original_url: [yarl.URL](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)")**
    프래그먼트를 포함하여 요청 메서드에 전달된 원래 URL. 사용자가 제공한 URL을 정확히 보존합니다.

  **proxy: [yarl.URL](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)") | [None](../python/builtins/constants.md#None "(in Python v3.15)")**
    요청이 프록시를 통해 전송된다면 프록시 URL, 그렇지 않으면 `None`.

  **proxy_headers: [multidict.CIMultiDict](https://multidict.aio-libs.org/en/stable/multidict/#multidict.CIMultiDict "(multidict에서)") | [None](../python/builtins/constants.md#None "(in Python v3.15)")**
    프록시 서버에 보낼 헤더(예: `Proxy-Authorization`). [`proxy`](#aiohttp.ClientRequest.proxy "aiohttp.ClientRequest.proxy")가 `None`이 아닐 때만 설정됩니다.

  **response_class: [type](#aiohttp.ContentDisposition.type "aiohttp.ContentDisposition.type")[[ClientResponse](#aiohttp.ClientResponse "aiohttp.ClientResponse")]**
    응답 객체를 만드는 데 사용할 클래스. 기본값은 [`ClientResponse`](#aiohttp.ClientResponse "aiohttp.ClientResponse")이지만 특별한 처리를 위해 사용자 지정할 수 있습니다.

  **server_hostname: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [None](../python/builtins/constants.md#None "(in Python v3.15)")**
    SSL 인증서 검증에 사용할 호스트 이름을 재정의합니다. 프록시를 통하거나 IP 주소로 연결할 때 유용합니다.

  **session: [ClientSession](#aiohttp.ClientSession "aiohttp.ClientSession")**
    이 요청을 만든 클라이언트 세션. 미들웨어 안에서 세션 수준 설정에 접근하거나 추가 요청을 보낼 때 유용합니다.

    경고

    미들웨어 안에서 같은 세션으로 요청을 보낼 때는 무한 재귀가 일어나지 않도록 주의하세요. 필요하면 `middlewares=()` 매개변수를 사용하세요.

  **ssl: [ssl.SSLContext](../python/library/ssl.md#ssl.SSLContext "(in Python v3.15)") | [bool](../python/builtins/functions.md#bool "(in Python v3.15)") | [Fingerprint](#aiohttp.Fingerprint "aiohttp.Fingerprint")**
    이 요청의 SSL 검증 설정:

    - `True`: 기본 SSL 검증 사용
    - `False`: SSL 검증 건너뛰기
    - [`ssl.SSLContext`](../python/library/ssl.md#ssl.SSLContext "(in Python v3.15)"): 사용자 지정 SSL 컨텍스트
    - [`Fingerprint`](#aiohttp.Fingerprint "aiohttp.Fingerprint"): 특정 인증서 지문 검증

  **url: [yarl.URL](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)")**
    프래그먼트(`#...`) 부분을 제거한 요청의 대상 URL. 실제로 연결에 사용되는 URL입니다.

    참고

    프래그먼트가 있는 원래 URL에 접근하려면 [`original_url`](#aiohttp.ClientRequest.original_url "aiohttp.ClientRequest.original_url")을 사용하세요.

  **version: HttpVersion**
    요청에 사용할 HTTP 버전(예: HTTP/1.1이면 `HttpVersion(1, 1)`).

  **update_body(*body*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_reqrep.html#ClientRequest.update_body)**
    요청 본문을 갱신하고, 리소스 누수를 막기 위해 기존 페이로드를 닫습니다.

    **이것이 요청 본문을 수정하는 유일하게 올바른 방법입니다.** 절대 [`body`](#aiohttp.ClientRequest.body "aiohttp.ClientRequest.body") 어트리뷰트를 직접 설정하지 마세요.

    이 메서드는 요청이 만들어진 뒤 전송되기 전에 요청 본문을 수정해야 하는 미들웨어에서 특히 유용합니다.

    **매개변수:**
      **body** –

      새 본문 콘텐츠. 다음 중 하나일 수 있습니다:

      - `bytes`/`bytearray`: 원시 바이너리 데이터
      - `str`: 텍스트 데이터(Content-Type의 문자 집합으로 인코딩됨)
      - [`FormData`](#aiohttp.FormData "aiohttp.FormData"): multipart/form-data로 인코딩되는 폼 데이터
      - `Payload`: 미리 설정된 페이로드 객체
      - `AsyncIterable[bytes]`: 바이트 청크의 비동기 이터러블
      - 파일류 객체: 읽어서 바이너리 데이터로 보냄
      - `None`: 본문을 비움

    ```python
    async def middleware(request, handler):
        # Modify request body in middleware
        if request.method == 'POST':
            # CORRECT: Always use update_body
            await request.update_body(b'{"modified": true}')

            # WRONG: Never set body directly!
            # request.body = b'{"modified": true}'  # This leaks resources!

        # Or add authentication data to form
        if isinstance(request.body, FormData):
            form = FormData()
            # Copy existing fields and add auth token
            form.add_field('auth_token', 'secret123')
            await request.update_body(form)

        return await handler(request)
    ```

    참고

    이 메서드는 이전 페이로드와 관련된 파일 핸들이나 다른 리소스를 닫아야 할 수 있으므로 비동기입니다. 올바르게 정리되도록 항상 이 메서드를 await하세요.

    위험

    **절대 :attr:`ClientRequest.body`를 직접 설정하지 마세요!** 직접 대입하면 리소스가 누수됩니다. 대신 항상 이 메서드를 사용하세요. body 어트리뷰트를 직접 설정하면:

    - 이전 페이로드의 정리를 건너뜁니다
    - 파일 핸들과 스트림을 열린 채로 둡니다
    - 메모리 누수를 일으킬 수 있습니다
    - 비동기 이터러블에서 예상치 못한 동작이 일어날 수 있습니다

    경고

    본문을 갱신할 때는 Content-Type 헤더가 새 본문 콘텐츠에 적합한지 확인하세요. Content-Length 헤더는 자동으로 갱신됩니다. [`FormData`](#aiohttp.FormData "aiohttp.FormData")나 `Payload` 객체를 사용하면 헤더가 자동으로 갱신되지만, 원시 바이트나 텍스트의 경우 Content-Type을 직접 설정해야 할 수 있습니다.

    미들웨어에서 페이로드 타입을 바꾸는 것은 권장하지 않습니다. 본문이 이미 (예를 들어 바이트로) 설정되어 있다면, 예상치 못한 동작이 일어날 수 있으므로 (예를 들어 str로) 변환하지 말고 같은 타입을 유지하는 것이 가장 좋습니다.

    버전 3.12에 추가.

## 유틸리티

**class aiohttp.ClientTimeout(*, *total=None*, *connect=None*, *sock_connect=None*, *sock_read=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client.html#ClientTimeout)**
  클라이언트 타임아웃 설정을 위한 데이터 클래스입니다.

  사용 예는 [타임아웃](client_quickstart.md#aiohttp-client-timeouts)를 참고하세요.

  **total**
    전체 요청의 총 시간(초).

    [`float`](../python/builtins/functions.md#float "(in Python v3.15)"), 기본값은 `None`.

  **connect**
    풀에서 연결을 획득하는 최대 시간(초). 이 시간은 새 연결을 수립하거나, 풀의 연결 한도를 초과했을 때 풀에서 빈 연결을 기다리는 시간으로 이루어집니다.

    순수한 소켓 연결 수립 시간에는 [`sock_connect`](#aiohttp.ClientTimeout.sock_connect "aiohttp.ClientTimeout.sock_connect")를 사용하세요.

    [`float`](../python/builtins/functions.md#float "(in Python v3.15)"), 기본값은 `None`.

  **sock_connect**
    풀에서 받은 것이 아닌 새 연결을 위해 피어에 접속하는 최대 시간(초). [`connect`](#aiohttp.ClientTimeout.connect "aiohttp.ClientTimeout.connect")도 참고하세요.

    [`float`](../python/builtins/functions.md#float "(in Python v3.15)"), 기본값은 `None`.

  **sock_read**
    피어에서 데이터 조각을 읽는 최대 시간(초).

    [`float`](../python/builtins/functions.md#float "(in Python v3.15)"), 기본값은 `None`.

**class aiohttp.ClientWSTimeout(*, *ws_receive=None*, *ws_close=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_ws.html#ClientWSTimeout)**
  웹소켓 클라이언트 타임아웃 설정을 위한 데이터 클래스입니다.

  **ws_receive**
    웹소켓이 완전한 메시지를 받기까지의 타임아웃.

    [`float`](../python/builtins/functions.md#float "(in Python v3.15)"), 기본값은 `None`.

  **ws_close**
    웹소켓이 닫히기까지의 타임아웃.

    [`float`](../python/builtins/functions.md#float "(in Python v3.15)"), 기본값은 `10.0`.

  버전 4.0에 추가.

  참고

  성능을 위해 5초 이상의 타임아웃은 다음 초 경계(마이크로초 부분이 0인 절대 시각)에 예약되도록 올림됩니다.

  예를 들어 타임아웃이 `10`이라고 하면, 타임아웃이 만료되어야 하는 절대 시각은 `loop.time() + 5`이고, 이는 `12345.67 + 10`, 즉 `12355.67`을 가리킵니다.

  타임아웃 취소의 절대 시각은 `12356`입니다.

  이렇게 하면 가까운 시각에 예약된 타임아웃 만료들이 정확히 같은 시각으로 묶여 루프가 깨어나는 횟수가 줄어듭니다.

  버전 3.7에서 변경: 디버깅을 쉽게 하기 위해 5초보다 작은 타임아웃에는 다음 초 경계로의 올림이 비활성화되어 있습니다.

  반대로 아주 작은 타임아웃은 프로덕션 환경에서 심각한 성능 저하로 이어질 수 있습니다.

**class aiohttp.ETag(*name*, *is_weak=False*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/helpers.html#ETag)**
  ETag 식별자를 나타냅니다.

  **value**
    해당하는 etag의 값(따옴표 제외).

  **is_weak**
    etag가 약한지(W/ 접두사가 있는지) 나타내는 플래그.

  버전 3.8에 추가.

**class aiohttp.ContentDisposition**
  Content-Disposition 헤더를 나타내는 데이터 클래스로, [`ClientResponse.content_disposition`](#aiohttp.ClientResponse.content_disposition "aiohttp.ClientResponse.content_disposition") 어트리뷰트로 얻을 수 있습니다.

  **type**

  [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") 인스턴스. Content-Disposition 헤더 자체의 값. 예: `attachment`.

  **filename**

  [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") 인스턴스. 매개변수에서 추출한 콘텐츠 파일 이름. `None`일 수 있습니다.

  **parameters**

  모든 매개변수를 담은 읽기 전용 매핑.

**class aiohttp.RequestInfo[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_reqrep.html#RequestInfo)**
  [`ClientRequest`](#aiohttp.ClientRequest "aiohttp.ClientRequest") 객체의 요청 URL과 헤더를 담은 [`typing.NamedTuple`](../python/library/typing.md#typing.NamedTuple "(in Python v3.15)")로, [`ClientResponse.request_info`](#aiohttp.ClientResponse.request_info "aiohttp.ClientResponse.request_info") 어트리뷰트로 얻을 수 있습니다.

  **url**
    요청된 *url*, [`yarl.URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)") 인스턴스.

  **method**
    `'GET'`이나 `'POST'` 같은 요청의 HTTP 메서드, [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)").

  **headers**
    요청의 HTTP 헤더, [`multidict.CIMultiDict`](https://multidict.aio-libs.org/en/stable/multidict/#multidict.CIMultiDict "(multidict에서)") 인스턴스.

  **real_url**
    URL 프래그먼트를 제거하지 않은 요청된 *url*, [`yarl.URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)") 인스턴스.

    버전 3.2에 추가.

**aiohttp.encode_basic_auth(*login*, *password=''*, *encoding='utf-8'*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/helpers.html#encode_basic_auth)**
  HTTP 기본 인증 자격 증명을 `Authorization`(또는 `Proxy-Authorization`) 헤더에 알맞은 값으로 인코딩합니다:

  ```python
  headers = {"Authorization": encode_basic_auth("user", "pass")}
  ```

  **매개변수:**
    - **login** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 로그인 이름
    - **password** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 비밀번호(기본값 `''`)
    - **encoding** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 인코딩(기본값 `'utf-8'`)

  **반환:**
    `"Basic <base64-encoded credentials>"` 형식의 문자열

  **반환 형식:**
    [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")

  버전 3.14에 추가.

**class aiohttp.BasicAuth(*login*, *password=''*, *encoding='latin1'*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/helpers.html#BasicAuth)**
  HTTP 기본 인증 헬퍼입니다.

  **매개변수:**
    - **login** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 로그인 이름
    - **password** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 비밀번호
    - **encoding** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 인코딩(기본값 `'latin1'`)

  이전에는 [`ClientSession.request()`](#aiohttp.ClientSession.request "aiohttp.ClientSession.request")의 *auth* 매개변수처럼 클라이언트 API에서 인증 데이터를 지정하는 데 사용되었습니다.

  버전 3.14부터 폐지됨: [`BasicAuth`](#aiohttp.BasicAuth "aiohttp.BasicAuth")를 생성하는 것은 사용이 중단되었으며 4.0에서 제거될 예정입니다. 대신 [`encode_basic_auth()`](#aiohttp.encode_basic_auth "aiohttp.encode_basic_auth")를 `headers` 매개변수(프록시의 경우 `proxy_headers`)와 함께 사용하세요. 클래스 메서드 [`decode()`](#aiohttp.BasicAuth.decode "aiohttp.BasicAuth.decode")와 [`from_url()`](#aiohttp.BasicAuth.from_url "aiohttp.BasicAuth.from_url")은 파싱 용도로 계속 사용할 수 있습니다.

  **classmethod decode(*auth_header*, *encoding='latin1'*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/helpers.html#BasicAuth.decode)**
    HTTP 기본 인증 자격 증명을 디코딩합니다.

    **매개변수:**
      - **auth_header** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 디코딩할 `Authorization` 헤더.
      - **encoding** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – (선택 사항) 인코딩(기본값 ‘latin1’)

    **반환:**
      디코딩된 인증 데이터, [`BasicAuth`](#aiohttp.BasicAuth "aiohttp.BasicAuth").

  **classmethod from_url(*url*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/helpers.html#BasicAuth.from_url)**
    url의 *user*와 *password* 부분에서 만든 자격 증명 정보.

    **반환:**
      자격 증명 데이터, [`BasicAuth`](#aiohttp.BasicAuth "aiohttp.BasicAuth"). 자격 증명이 제공되지 않았으면 `None`.

    버전 2.3에 추가.

  **encode()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/helpers.html#BasicAuth.encode)**
    자격 증명을 `Authorization` 헤더 등에 알맞은 문자열로 인코딩합니다.

    **반환:**
      인코딩된 인증 데이터, [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)").

**class aiohttp.UploadTracker[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_reqrep.html#UploadTracker)**
  단일 클라이언트 요청의 업로드 진행 상황을 추적합니다.

  실행 중인 이벤트 루프 안에서 추적기를 만들어 `upload_tracker` 인자로 요청에 전달하고, 요청이 실행되는 동안 (예를 들어 진행 상황을 보고하는 태스크에서) 어트리뷰트를 읽으세요:

  ```python
  tracker = aiohttp.UploadTracker()

  async def report_progress() -> None:
      while not tracker.upload_complete.done():
          print(f"uploaded {tracker.bytes_written} bytes")
          await asyncio.sleep(0.5)

  progress = asyncio.create_task(report_progress())
  async with session.post(url, data=data, upload_tracker=tracker) as resp:
      ...
  await progress
  # Raises if the upload failed, even when the request itself
  # succeeded because the server answered early.
  await tracker.upload_complete
  ```

  추적기는 정확히 하나의 요청만 관찰합니다. 두 번째 요청에 전달하면 [`RuntimeError`](../python/builtins/exceptions.md#RuntimeError "(in Python v3.15)")가 발생합니다. 같은 페이로드를 업로드하는 두 요청에는 각각 자신만의 추적기가 필요합니다.

  **bytes_written**
    현재 업로드 시도에서 커널로 전송된 본문 바이트 수. 압축이나 청크 프레이밍 같은 전송 수준 변환 이전의 값이며, 일부만 전송된 청크 안에서는 선형 추정값입니다. 요청이 새로운 시도로 넘어가면 `0`으로 재설정되고, 시도가 모두 기록하면 전체 본문 크기와 같아집니다.

    참고

    이것은 커널로 보낸 데이터만 추적하고 커널은 스스로 데이터를 버퍼링하므로, 작은 페이로드에서는 이 기능이 사실상 쓸모없습니다. 보통 10MiB 미만의 페이로드에서는 단 한 바이트도 아직 기기를 떠나지 않았더라도 진행률이 즉시 100%로 나타납니다. 20MiB 정도의 페이로드에서는 진행률이 즉시 40~50%로 뛸 수 있습니다. 페이로드가 클수록 이런 왜곡은 눈에 덜 띕니다.

  **attempts**
    수행된 업로드 시도 횟수. 일반 요청은 `1`이며, 리디렉션이나 미들웨어 재시도처럼 요청이 다시 전송될 때마다 증가합니다. *303 See Other*처럼 본문을 버리는 리디렉션도 0바이트 시도로 셉니다.

  **upload_complete**
    본문이 더 이상 전송되지 않게 되면 확정되는 [`asyncio.Future`](../python/library/asyncio-future.md#asyncio.Future "(in Python v3.15)"). 마지막 시도가 본문을 모두 기록했으면 `None`으로(서버가 먼저 응답했더라도 기록이 끝날 때 확정됨), 마지막 시도가 실패했으면 업로드 오류로(서버가 이미 성공적으로 응답하지 않은 한 요청도 같은 오류를 발생시킴), 본문이 끝까지 전송되지 않았으면 [`UploadAbortedError`](#aiohttp.UploadAbortedError "aiohttp.UploadAbortedError")로 확정됩니다. 마지막 경우의 예로는 기록을 시작하기 전에 요청이 실패했거나, 취소되었거나, 미들웨어가 요청을 보내지 않고 응답한 경우가 있습니다.

    서버가 본문 전체를 읽기 전에 응답하면 요청은 예외 없이 성공합니다. 이런 업로드 실패를 확인하려면 이 future를 await하세요(또는 [`exception()`](../python/library/asyncio-future.md#asyncio.Future.exception "(in Python v3.15)")을 확인하세요).

  버전 3.14.4에 추가.

**class aiohttp.DigestAuthMiddleware(*login*, *password*, *, *preemptive=True*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_middleware_digest_auth.html#DigestAuthMiddleware)**
  HTTP 다이제스트 인증 클라이언트 미들웨어입니다.

  **매개변수:**
    - **login** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 로그인 이름
    - **password** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 비밀번호
    - **preemptive** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – 선제적 인증을 활성화합니다(기본값: `True`)

  이 미들웨어는 auth와 auth-int 보호 품질(qop) 모드와 다양한 해시 알고리즘으로 HTTP 다이제스트 인증을 지원합니다.

  다음과 같이 다이제스트 인증 핸드셰이크를 자동으로 처리합니다:

  - WWW-Authenticate: Digest 헤더가 있는 401 Unauthorized 응답을 파싱합니다
  - 재시도할 때 적절한 Authorization: Digest 헤더를 생성합니다
  - 요청별로 nonce 횟수와 챌린지 데이터를 관리합니다
  - `preemptive=True`이면 같은 보호 공간에 대한 이후 요청에 인증 자격 증명을 재사용합니다(RFC 7616 3.6절에 따름)

  **선제적 인증**

  기본적으로(`preemptive=True`) 미들웨어는 성공한 인증 챌린지를 기억하고, 같은 보호 공간에 대한 이후 요청에 Authorization 헤더를 자동으로 포함합니다. 이 동작은:

  - 추가 왕복을 피하여 서버 효율을 높입니다
  - 최신 웹 브라우저가 다이제스트 인증을 처리하는 방식과 일치합니다
  - RFC 7616 3.6절의 권장 사항을 따릅니다

  nonce가 만료되었다면 서버는 여전히 401 상태와 `stale=true`로 응답할 수 있으며, 이 경우 미들웨어는 새 nonce로 자동으로 재시도합니다.

  **출처 범위 한정**

  자격 증명의 범위는 미들웨어가 처리하는 첫 번째 요청의 출처로 한정됩니다. 다른 출처로 가는 요청은 손대지 않고 통과시키므로, 그 출처가 기준 출처가 RFC 7616 `domain` 지시어로 알린 보호 공간에 속하지 않는 한 그 자격 증명으로 계산한 다이제스트 응답을 절대 받지 않습니다. 기준은 첫 요청에 고정되고 인스턴스의 수명 동안 재설정되지 않으므로, 미들웨어를 통한 첫 요청은 의도한 출처로 보내세요.

  선제적 인증을 비활성화하고 모든 요청에 401 챌린지를 요구하려면 `preemptive=False`로 설정하세요:

  ```python
  # Default behavior - preemptive auth enabled
  digest_auth_middleware = DigestAuthMiddleware(login="user", password="pass")

  # Disable preemptive auth - always wait for 401 challenge
  digest_auth_middleware = DigestAuthMiddleware(login="user", password="pass",
                                                 preemptive=False)
  ```

  사용법:

  ```python
  digest_auth_middleware = DigestAuthMiddleware(login="user", password="pass")
  async with ClientSession(middlewares=(digest_auth_middleware,)) as session:
      async with session.get("http://protected.example.com") as resp:
          # The middleware automatically handles the digest auth handshake
          assert resp.status == 200

      # Subsequent requests include auth header preemptively
      async with session.get("http://protected.example.com/other") as resp:
          assert resp.status == 200  # No 401 round trip needed
  ```

  버전 3.12에 추가.

  버전 3.12.8에서 변경: 선제적 인증을 켜고 끄는 `preemptive` 매개변수를 추가했습니다.

  버전 3.14.1에서 변경: 자격 증명의 범위가 미들웨어가 처리하는 첫 번째 요청의 출처로 한정됩니다. 기준 출처의 RFC 7616 `domain` 지시어에 포함되지 않는 한 다른 출처는 손대지 않고 통과시킵니다.

**class aiohttp.CookieJar(*, *unsafe=False*, *quote_cookie=True*, *treat_as_secure_origin=[]*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/cookiejar.html#CookieJar)**
  쿠키 저장소 인스턴스는 [`ClientSession.cookie_jar`](#aiohttp.ClientSession.cookie_jar "aiohttp.ClientSession.cookie_jar")로 얻을 수 있습니다.

  저장소에는 내부 쿠키 데이터를 저장하는 [`Morsel`](../python/library/http.cookies.md#http.cookies.Morsel "(in Python v3.15)") 항목들이 들어 있습니다.

  API로 저장된 쿠키의 개수를 알 수 있습니다:

  ```python
  len(session.cookie_jar)
  ```

  이 쿠키들은 순회할 수 있습니다:

  ```python
  for cookie in session.cookie_jar:
      print(cookie.key)
      print(cookie["domain"])
  ```

  이 클래스는 [`collections.abc.Iterable`](../python/library/collections.abc.md#collections.abc.Iterable "(in Python v3.15)"), [`collections.abc.Sized`](../python/library/collections.abc.md#collections.abc.Sized "(in Python v3.15)"), [`aiohttp.abc.AbstractCookieJar`](abc.md#aiohttp.abc.AbstractCookieJar "aiohttp.abc.AbstractCookieJar") 인터페이스를 구현합니다.

  RFC 6265를 준수하는 쿠키 저장소를 구현합니다.

  응답에서 파싱하는 쿠키는 응답마다 유효한 `Set-Cookie` 필드 50개, 쿠키의 이름과 값 4,096옥텟, 필드마다 어트리뷰트 32개, 어트리뷰트 값마다 1,024옥텟으로 제한되며, 이를 넘는 것은 무시됩니다. `Secure` 같은 플래그는 값을 무시하므로, 값이 제한을 넘더라도 플래그는 설정됩니다.

  저장소는 도메인마다 최대 180개, 전체 3,300개의 쿠키를 저장하며, 요청 헤더마다 최대 150개의 쿠키와 `Cookie:`를 포함해 8,190옥텟을 보냅니다. 제거 방식은 Firefox를 따릅니다. 가득 찬 도메인에 쿠키를 추가하면 만료된 쿠키, 그다음 보안이 아닌 쿠키를 가장 오래 사용되지 않은 것부터 150개로 줄거나 남은 것이 없을 때까지 제거합니다. 도메인이 유효한 `Secure` 쿠키로 가득 차 있으면, 새 `Secure` 쿠키를 위해서는 기존 쿠키를 제거하고 보안이 아닌 새 쿠키는 버립니다. 저장소 전체가 가득 차면 모든 도메인에서 만료된 쿠키, 그다음 가장 오래 사용되지 않은 쿠키를 3,000개로 줄 때까지 제거합니다.

  이 제한은 명시적인 `Cookie` 헤더나 요청별 `cookies` 인자에는 적용되지 않습니다.

  **매개변수:**
    - **unsafe** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – (선택 사항) IP에서 온 쿠키를 받아들일지 여부.
    - **quote_cookie** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) –

      **(선택 사항) [RFC 2109](https://datatracker.ietf.org/doc/html/rfc2109.html)에 따라 쿠키를 인용 처리할지 여부.**
        ([**RFC 2109**](https://datatracker.ietf.org/doc/html/rfc2109.html)) 위에서 언급한 RFC와 호환되지 않는 일부 백엔드 시스템은 인용된 쿠키를 지원하지 않습니다.

      버전 3.7에 추가.
    - **treat_as_secure_origin** –

      **(선택 사항) Secured로 표시된 쿠키에 대해**
        안전한 것으로 취급할 출처를 지정합니다.

        가능한 타입:

        - [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")이나 [`yarl.URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)")의 [`tuple`](../python/builtins/stdtypes.md#tuple "(in Python v3.15)") 또는 [`list`](../python/builtins/stdtypes.md#list "(in Python v3.15)")
        - [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")
        - [`yarl.URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)")

      버전 3.8에 추가.

  **update_cookies(*cookies*, *response_url=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/cookiejar.html#CookieJar.update_cookies)**
    서버가 `Set-Cookie` 헤더로 반환한 쿠키를 갱신합니다.

    **매개변수:**
      - **cookies** – 서버의 응답이 반환한 쿠키를 담은 [`collections.abc.Mapping`](../python/library/collections.abc.md#collections.abc.Mapping "(in Python v3.15)")(예: [`dict`](../python/builtins/stdtypes.md#dict "(in Python v3.15)"), [`SimpleCookie`](../python/library/http.cookies.md#http.cookies.SimpleCookie "(in Python v3.15)")) 또는 *쌍*의 *이터러블*.
      - **response_url** ([*URL*](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)")) – 응답의 URL. *공유 쿠키*이면 `None`. 일반 쿠키는 서버의 URL과 결합되어 그 서버로만 전송되고, 공유 쿠키는 모든 클라이언트 요청에 전송됩니다(단, `Secure`로 표시된 공유 쿠키는 암호화된 연결이나 *treat_as_secure_origin*에 나열된 출처로만 전송됩니다).

  **filter_cookies(*request_url*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/cookiejar.html#CookieJar.filter_cookies)**
    주어진 URL로 클라이언트 요청을 보낼 때 `Cookie` 헤더에 쓸 수 있는, 그 URL에 허용되는 저장소의 쿠키를 반환합니다.

    **매개변수:**
      **response_url** ([*URL*](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)")) – 쿠키를 요구하는 요청의 URL.

    **반환:**
      주어진 URL에 맞게 걸러진 쿠키를 담은 [`http.cookies.SimpleCookie`](../python/library/http.cookies.md#http.cookies.SimpleCookie "(in Python v3.15)").

  **save(*file_path*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/cookiejar.html#CookieJar.save)**
    제공된 경로의 파일에 쿠키의 JSON 표현을 기록합니다.

    버전 3.14에서 변경: 이전에는 pickle 형식을 사용했습니다. 이제 안전한 직렬화를 위해 JSON을 사용합니다.

    **매개변수:**
      **file_path** – 쿠키를 직렬화할 파일의 경로. [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") 또는 [`pathlib.Path`](../python/library/pathlib.md#pathlib.Path "(in Python v3.15)") 인스턴스.

  **load(*file_path*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/cookiejar.html#CookieJar.load)**
    제공된 경로의 파일에서 쿠키를 로드합니다. 먼저 JSON 형식을 시도하고, 기존 쿠키 파일과의 하위 호환성을 위해 (쿠키 관련 타입만 허용하는 제한된 언피클러로) 이전 pickle 형식으로 폴백합니다.

    버전 3.14에서 변경: 이제 기본적으로 JSON 형식을 로드합니다. 이전 버전에서 저장한 파일은 제한된 pickle로 폴백합니다.

    저장소의 저장 제한은 로드한 쿠키에도 적용됩니다. 파일의 형식이 잘못되었으면 예외가 발생하고 저장소는 바뀌지 않습니다.

    **매개변수:**
      **file_path** – 쿠키를 가져올 파일의 경로. [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") 또는 [`pathlib.Path`](../python/library/pathlib.md#pathlib.Path "(in Python v3.15)") 인스턴스.

  **clear(*predicate=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/cookiejar.html#CookieJar.clear)**
    predicate가 `None`이면 저장소에서 모든 쿠키를 제거합니다. 그렇지 않으면 `predicate(morsel)`이 `True`를 반환하는 [`Morsel`](../python/library/http.cookies.md#http.cookies.Morsel "(in Python v3.15)")만 제거합니다.

    **매개변수:**
      **predicate** –

      [`Morsel`](../python/library/http.cookies.md#http.cookies.Morsel "(in Python v3.15)")을 매개변수로 받아, 이 [`Morsel`](../python/library/http.cookies.md#http.cookies.Morsel "(in Python v3.15)")을 저장소에서 삭제해야 하면 `True`를 반환하는 콜러블.

      버전 4.0에 추가.

  **clear_domain(*domain*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/cookiejar.html#CookieJar.clear_domain)**
    지정한 도메인이나 그 하위 도메인에 속하는 모든 쿠키를 저장소에서 제거합니다.

    **매개변수:**
      **domain** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 저장소에서 쿠키를 삭제할 도메인.

    버전 4.0에 추가.

  **cookies**
    `(domain, path)` 튜플을 [`SimpleCookie`](../python/library/http.cookies.md#http.cookies.SimpleCookie "(in Python v3.15)") 인스턴스에 매핑하는 [`MappingProxyType`](../python/library/types.md#types.MappingProxyType "(in Python v3.15)")로 된, 저장소 쿠키의 읽기 전용 뷰.

    버전 3.14에 추가.

  **host_only_cookies**
    어떤 쿠키가 호스트 전용인지(하위 도메인으로 전송되지 않는지) 나타내는 `(domain, path, name)` 튜플의 [`frozenset`](../python/builtins/stdtypes.md#frozenset "(in Python v3.15)").

    버전 3.14에 추가.

    버전 3.14.4에서 변경: 튜플에 *path* 요소가 추가되었습니다. 다른 경로의 같은 이름 쿠키가 영향을 주지 않도록, 호스트 전용 상태는 `(domain, path, name)` 쿠키 식별자별로 추적합니다.

  **treat_as_secure_origin**
    *treat_as_secure_origin* 매개변수로 설정한 대로, 연결이 암호화되지 않았더라도 안전한 것으로 취급하는 [`URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)") 출처의 [`frozenset`](../python/builtins/stdtypes.md#frozenset "(in Python v3.15)").

    버전 3.14.4에 추가.

**class aiohttp.DummyCookieJar(*, *loop=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/cookiejar.html#DummyCookieJar)**
  쿠키를 저장하지 않고 무시하는 더미 쿠키 저장소입니다.

  예를 들어 저장된 쿠키 정보가 폭증하지 않게 하면서 인터넷을 순회하는 웹 크롤러에 유용할 수 있습니다.

  더미 쿠키 저장소를 설치하려면 세션 인스턴스에 전달하세요:

  ```python
  jar = aiohttp.DummyCookieJar()
  session = aiohttp.ClientSession(cookie_jar=DummyCookieJar())
  ```

**class aiohttp.Fingerprint(*digest*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_reqrep.html#Fingerprint)**
  *SHA256* 다이제스트로 SSL 인증서를 검사하기 위한 지문 헬퍼입니다.

  **매개변수:**
    **digest** ([*bytes*](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")) – DER로 인코딩된 바이너리 형식의 인증서에 대한 *SHA256* 다이제스트([`ssl.SSLSocket.getpeercert()`](../python/library/ssl.md#ssl.SSLSocket.getpeercert "(in Python v3.15)") 참고).

  지문을 확인하려면 [`ClientSession.get()`](#aiohttp.ClientSession.get "aiohttp.ClientSession.get") 호출에 이 객체를 전달하세요. 예:

  ```python
  import hashlib

  with open(path_to_cert, 'rb') as f:
      digest = hashlib.sha256(f.read()).digest()

  await session.get(url, ssl=aiohttp.Fingerprint(digest))
  ```

  버전 3.0에 추가.

**aiohttp.set_zlib_backend(*lib*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/compression_utils.html#set_zlib_backend)**
  zlib 기반 작업의 압축 백엔드를 설정합니다.

  이 함수에 표준 압축 인터페이스를 구현하는 모듈을 전달하면 내부에서 사용하는 기본 zlib 백엔드를 재정의할 수 있습니다.

  모듈은 최소한 최신 버전 zlib이 제공하는 인터페이스를 그대로 구현해야 합니다.

  **매개변수:**
    **lib** ([*types.ModuleType*](../python/library/types.md#types.ModuleType "(in Python v3.15)")) – zlib과 호환되는 압축 API를 구현하는 모듈.

  사용 예:

  ```python
  import zlib_ng.zlib_ng as zng
  import aiohttp

  aiohttp.set_zlib_backend(zng)
  ```

  참고

  aiohttp는 내부적으로 [`zlib`](../python/library/zlib.md#module-zlib "(in Python v3.15)"), `zlib_ng.zlib_ng`, `isal.isal_zlib`으로 테스트되었습니다.

  버전 3.12에 추가.

### FormData

[`FormData`](#aiohttp.FormData "aiohttp.FormData") 객체는 폼 데이터를 담고, 이를 `multipart/form-data`나 `application/x-www-form-urlencoded` 본문으로 인코딩하는 일도 처리합니다. 하나 이상의 필드가 [`io.IOBase`](../python/library/io.md#io.IOBase "(in Python v3.15)") 객체이거나 [`add_field`](#aiohttp.FormData.add_field "aiohttp.FormData.add_field")에 선택적 인자(`content_type`, `filename`, `content_transfer_encoding`)를 하나 이상 주어 추가되었으면 `multipart/form-data`를 사용합니다. 그렇지 않으면 `application/x-www-form-urlencoded`를 사용합니다.

[`FormData`](#aiohttp.FormData "aiohttp.FormData") 인스턴스는 호출할 수 있으며, 호출하면 `aiohttp.payload.Payload`를 반환합니다.

**class aiohttp.FormData(*fields*, *quote_fields=True*, *charset=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/formdata.html#FormData)**
  multipart/form-data와 application/x-www-form-urlencoded 본문 생성을 위한 헬퍼 클래스입니다.

  **매개변수:**
    **fields** –

    이 폼의 키/값 쌍을 담는 컨테이너.

    가능한 타입:

    - [`dict`](../python/builtins/stdtypes.md#dict "(in Python v3.15)")
    - [`tuple`](../python/builtins/stdtypes.md#tuple "(in Python v3.15)") 또는 [`list`](../python/builtins/stdtypes.md#list "(in Python v3.15)")
    - [`io.IOBase`](../python/library/io.md#io.IOBase "(in Python v3.15)"). 예: 파일류 객체
    - [`multidict.MultiDict`](https://multidict.aio-libs.org/en/stable/multidict/#multidict.MultiDict "(multidict에서)") 또는 [`multidict.MultiDictProxy`](https://multidict.aio-libs.org/en/stable/multidict/#multidict.MultiDictProxy "(multidict에서)")

    [`tuple`](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")이나 [`list`](../python/builtins/stdtypes.md#list "(in Python v3.15)")라면 [`add_fields`](#aiohttp.FormData.add_fields "aiohttp.FormData.add_fields")의 유효한 인자여야 합니다.

    [`dict`](../python/builtins/stdtypes.md#dict "(in Python v3.15)"), [`multidict.MultiDict`](https://multidict.aio-libs.org/en/stable/multidict/#multidict.MultiDict "(multidict에서)"), [`multidict.MultiDictProxy`](https://multidict.aio-libs.org/en/stable/multidict/#multidict.MultiDictProxy "(multidict에서)")의 경우, 키와 값은 각각 [`add_field`](#aiohttp.FormData.add_field "aiohttp.FormData.add_field")의 유효한 name과 value 인자여야 합니다.

  **add_field(*name*, *value*, *content_type=None*, *filename=None*, *content_transfer_encoding=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/formdata.html#FormData.add_field)**
    폼에 필드를 추가합니다.

    **매개변수:**
      - **name** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 필드의 이름
      - **value** –

        필드의 값

        가능한 타입:

        - [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")
        - [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)"), [`bytearray`](../python/builtins/stdtypes.md#bytearray "(in Python v3.15)") 또는 [`memoryview`](../python/builtins/stdtypes.md#memoryview "(in Python v3.15)")
        - [`io.IOBase`](../python/library/io.md#io.IOBase "(in Python v3.15)"). 예: 파일류 객체
      - **content_type** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 필드의 content-type 헤더(선택 사항)
      - **filename** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) –

        필드의 파일 이름(선택 사항)

        이것을 설정하지 않았고 `value`가 [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)"), [`bytearray`](../python/builtins/stdtypes.md#bytearray "(in Python v3.15)"), [`memoryview`](../python/builtins/stdtypes.md#memoryview "(in Python v3.15)") 객체이면, `content_transfer_encoding`을 지정하지 않은 한 name 인자가 파일 이름으로 사용됩니다.

        `filename`을 설정하지 않았고 `value`가 [`io.IOBase`](../python/library/io.md#io.IOBase "(in Python v3.15)") 객체이면, 가능한 경우 객체에서 파일 이름을 추출합니다.
      - **content_transfer_encoding** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 필드의 content-transfer-encoding 헤더(선택 사항)

  **add_fields(*fields*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/formdata.html#FormData.add_fields)**
    폼에 하나 이상의 필드를 추가합니다.

    **매개변수:**
      **fields** –

      다음을 담은 이터러블:

      - [`io.IOBase`](../python/library/io.md#io.IOBase "(in Python v3.15)"). 예: 파일류 객체
      - [`multidict.MultiDict`](https://multidict.aio-libs.org/en/stable/multidict/#multidict.MultiDict "(multidict에서)") 또는 [`multidict.MultiDictProxy`](https://multidict.aio-libs.org/en/stable/multidict/#multidict.MultiDictProxy "(multidict에서)")
      - 이름-값 쌍을 담은 길이 2의 [`tuple`](../python/builtins/stdtypes.md#tuple "(in Python v3.15)") 또는 [`list`](../python/builtins/stdtypes.md#list "(in Python v3.15)")

## 클라이언트 예외

예외 계층은 버전 2.0에서 크게 바뀌었습니다. aiohttp는 연결 처리와 서버 응답의 잘못된 동작을 다루는 예외만 정의합니다. 개발자의 실수에 대해서는 [`ValueError`](../python/builtins/exceptions.md#ValueError "(in Python v3.15)")나 [`TypeError`](../python/builtins/exceptions.md#TypeError "(in Python v3.15)") 같은 Python 표준 예외를 사용합니다.

응답 콘텐츠를 읽을 때 [`ClientPayloadError`](#aiohttp.ClientPayloadError "aiohttp.ClientPayloadError") 예외가 발생할 수 있습니다. 이 예외는 페이로드 인코딩에 특정한 오류를 나타냅니다. 예를 들어 잘못된 압축 데이터, 형식이 잘못된 청크 인코딩, content-length 헤더를 충족하지 못하는 데이터가 여기에 해당합니다.

모든 예외는 *aiohttp* 모듈의 멤버로 사용할 수 있습니다.

**exception aiohttp.ClientError[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_exceptions.html#ClientError)**
  모든 클라이언트 예외의 기반 클래스입니다.

  [`Exception`](../python/builtins/exceptions.md#Exception "(in Python v3.15)")에서 파생되었습니다

**class aiohttp.ClientPayloadError[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_exceptions.html#ClientPayloadError)**
  이 예외는 응답 페이로드를 읽는 동안 다음 오류 중 하나가 일어났을 때만 발생할 수 있습니다:

  1. 잘못된 압축
  2. 형식이 잘못된 청크 인코딩
  3. `Content-Length` HTTP 헤더를 충족하지 못하는 데이터.

  [`ClientError`](#aiohttp.ClientError "aiohttp.ClientError")에서 파생되었습니다

**class aiohttp.UploadAbortedError[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_exceptions.html#UploadAbortedError)**
  요청 본문이 끝까지 전송되지 않았을 때 [`UploadTracker.upload_complete`](#aiohttp.UploadTracker.upload_complete "aiohttp.UploadTracker.upload_complete")에 설정됩니다.

  [`ClientError`](#aiohttp.ClientError "aiohttp.ClientError")에서 파생되었습니다

  버전 3.14.4에 추가.

**exception aiohttp.InvalidURL[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_exceptions.html#InvalidURL)**
  가져오는 데 사용한 URL의 형식이 잘못되었습니다. 예를 들어 호스트 부분이 없는 경우입니다.

  [`ClientError`](#aiohttp.ClientError "aiohttp.ClientError"), [`ValueError`](../python/builtins/exceptions.md#ValueError "(in Python v3.15)")에서 파생되었습니다

  **url**
    > 유효하지 않은 URL, [`yarl.URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)") 인스턴스.

    **description**
      유효하지 않은 URL에 대한 설명, [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") 인스턴스 또는 [`None`](../python/builtins/constants.md#None "(in Python v3.15)").

**exception aiohttp.InvalidUrlClientError[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_exceptions.html#InvalidUrlClientError)**
  클라이언트 url과 관련된 모든 오류의 기반 클래스입니다.

  [`InvalidURL`](#aiohttp.InvalidURL "aiohttp.InvalidURL")에서 파생되었습니다

**exception aiohttp.RedirectClientError[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_exceptions.html#RedirectClientError)**
  클라이언트 리디렉션과 관련된 모든 오류의 기반 클래스입니다.

  [`ClientError`](#aiohttp.ClientError "aiohttp.ClientError")에서 파생되었습니다

**exception aiohttp.NonHttpUrlClientError[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_exceptions.html#NonHttpUrlClientError)**
  http가 아닌 클라이언트 url과 관련된 모든 오류의 기반 클래스입니다.

  [`ClientError`](#aiohttp.ClientError "aiohttp.ClientError")에서 파생되었습니다

**exception aiohttp.InvalidUrlRedirectClientError[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_exceptions.html#InvalidUrlRedirectClientError)**
  리디렉션 URL의 형식이 잘못되었습니다. 예를 들어 호스트 부분이 없는 경우입니다.

  [`InvalidUrlClientError`](#aiohttp.InvalidUrlClientError "aiohttp.InvalidUrlClientError"), [`RedirectClientError`](#aiohttp.RedirectClientError "aiohttp.RedirectClientError")에서 파생되었습니다

**exception aiohttp.NonHttpUrlRedirectClientError[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_exceptions.html#NonHttpUrlRedirectClientError)**
  리디렉션 URL에 http 스킴이 없습니다.

  [`RedirectClientError`](#aiohttp.RedirectClientError "aiohttp.RedirectClientError"), [`NonHttpUrlClientError`](#aiohttp.NonHttpUrlClientError "aiohttp.NonHttpUrlClientError")에서 파생되었습니다

### 응답 오류

**exception aiohttp.ClientResponseError[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_exceptions.html#ClientResponseError)**
  이 예외들은 서버에서 응답을 받은 뒤 일어날 수 있습니다.

  [`ClientError`](#aiohttp.ClientError "aiohttp.ClientError")에서 파생되었습니다

  **request_info**
    요청에 관한 정보를 담은 [`RequestInfo`](#aiohttp.RequestInfo "aiohttp.RequestInfo") 객체의 인스턴스.

  **status**
    응답의 HTTP 상태 코드([`int`](../python/builtins/functions.md#int "(in Python v3.15)")). 예: `400`.

  **message**
    응답의 메시지([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")). 예: `"OK"`.

  **headers**
    응답의 헤더, 쌍의 리스트.

  **history**
    실패한 응답의 기록이 있으면 그 기록, 없으면 빈 튜플.

    리디렉션 응답을 처리하는 데 사용된 [`ClientResponse`](#aiohttp.ClientResponse "aiohttp.ClientResponse") 객체의 [`tuple`](../python/builtins/stdtypes.md#tuple "(in Python v3.15)").

  **code**
    응답의 HTTP 상태 코드([`int`](../python/builtins/functions.md#int "(in Python v3.15)")). 예: `400`.

    버전 3.1부터 폐지됨.

**class aiohttp.ContentTypeError[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_exceptions.html#ContentTypeError)**
  유효하지 않은 콘텐츠 유형입니다.

  [`ClientResponseError`](#aiohttp.ClientResponseError "aiohttp.ClientResponseError")에서 파생되었습니다

  버전 2.3에 추가.

**class aiohttp.TooManyRedirects[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_exceptions.html#TooManyRedirects)**
  클라이언트가 너무 많이 리디렉션되었습니다.

  최대 리디렉션 횟수는 [`request`](#aiohttp.ClientSession.request "aiohttp.ClientSession.request")의 `max_redirects` 매개변수로 설정할 수 있습니다.

  [`ClientResponseError`](#aiohttp.ClientResponseError "aiohttp.ClientResponseError")에서 파생되었습니다

  버전 3.2에 추가.

**class aiohttp.WSServerHandshakeError[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_exceptions.html#WSServerHandshakeError)**
  웹소켓 서버 응답 오류입니다.

  [`ClientResponseError`](#aiohttp.ClientResponseError "aiohttp.ClientResponseError")에서 파생되었습니다

**exception aiohttp.WSMessageTypeError[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_exceptions.html#WSMessageTypeError)**
  예상치 못한 유형의 웹소켓 메시지를 받았습니다

  [`TypeError`](../python/builtins/exceptions.md#TypeError "(in Python v3.15)")에서 파생되었습니다

### 연결 오류

**class aiohttp.ClientConnectionError[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_exceptions.html#ClientConnectionError)**
  저수준 연결 문제와 관련된 예외입니다.

  [`ClientError`](#aiohttp.ClientError "aiohttp.ClientError")에서 파생되었습니다

**class aiohttp.ClientConnectionResetError[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_exceptions.html#ClientConnectionResetError)**
  [`ClientConnectionError`](#aiohttp.ClientConnectionError "aiohttp.ClientConnectionError"), [`ConnectionResetError`](../python/builtins/exceptions.md#ConnectionResetError "(in Python v3.15)")에서 파생되었습니다

**class aiohttp.ClientOSError[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_exceptions.html#ClientOSError)**
  [`OSError`](../python/builtins/exceptions.md#OSError "(in Python v3.15)") 예외에서 비롯된 연결 오류의 부분 집합입니다.

  [`ClientConnectionError`](#aiohttp.ClientConnectionError "aiohttp.ClientConnectionError"), [`OSError`](../python/builtins/exceptions.md#OSError "(in Python v3.15)")에서 파생되었습니다

**class aiohttp.ClientConnectorError[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_exceptions.html#ClientConnectorError)**
  커넥터 관련 예외입니다.

  [`ClientOSError`](#aiohttp.ClientOSError "aiohttp.ClientOSError")에서 파생되었습니다

**class aiohttp.ClientConnectorDNSError[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_exceptions.html#ClientConnectorDNSError)**
  DNS 해석 오류입니다.

  [`ClientConnectorError`](#aiohttp.ClientConnectorError "aiohttp.ClientConnectorError")에서 파생되었습니다

**class aiohttp.ClientProxyConnectionError[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_exceptions.html#ClientProxyConnectionError)**
  [`ClientConnectorError`](#aiohttp.ClientConnectorError "aiohttp.ClientConnectorError")에서 파생되었습니다

**class aiohttp.ClientSSLError[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_exceptions.html#ClientSSLError)**
  [`ClientConnectorError`](#aiohttp.ClientConnectorError "aiohttp.ClientConnectorError")에서 파생되었습니다

**class aiohttp.ClientConnectorSSLError[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_exceptions.html#ClientConnectorSSLError)**
  응답 ssl 오류입니다.

  [`ClientSSLError`](#aiohttp.ClientSSLError "aiohttp.ClientSSLError"), [`ssl.SSLError`](../python/library/ssl.md#ssl.SSLError "(in Python v3.15)")에서 파생되었습니다

**class aiohttp.ClientConnectorCertificateError[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_exceptions.html#ClientConnectorCertificateError)**
  응답 인증서 오류입니다.

  [`ClientSSLError`](#aiohttp.ClientSSLError "aiohttp.ClientSSLError"), [`ssl.CertificateError`](../python/library/ssl.md#ssl.CertificateError "(in Python v3.15)")에서 파생되었습니다

**class aiohttp.UnixClientConnectorError**
  [`ClientConnectorError`](#aiohttp.ClientConnectorError "aiohttp.ClientConnectorError")에서 파생되었습니다

**class aiohttp.ServerConnectionError[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_exceptions.html#ServerConnectionError)**
  [`ClientConnectionError`](#aiohttp.ClientConnectionError "aiohttp.ClientConnectionError")에서 파생되었습니다

**class aiohttp.ServerDisconnectedError[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_exceptions.html#ServerDisconnectedError)**
  서버 연결이 끊겼습니다.

  [`ServerConnectionError`](#aiohttp.ServerConnectionError "aiohttp.ServerConnectionError")에서 파생되었습니다

  **message**
    부분적으로 파싱된 HTTP 메시지(선택 사항).

**class aiohttp.ServerFingerprintMismatch[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_exceptions.html#ServerFingerprintMismatch)**
  서버 지문이 일치하지 않습니다.

  [`ServerConnectionError`](#aiohttp.ServerConnectionError "aiohttp.ServerConnectionError")에서 파생되었습니다

**class aiohttp.ServerTimeoutError[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_exceptions.html#ServerTimeoutError)**
  서버 작업 타임아웃입니다. 읽기 타임아웃 등이 있습니다.

  `total` 타임아웃을 포함한 모든 타임아웃을 잡으려면 [`asyncio.TimeoutError`](../python/library/asyncio-exceptions.md#asyncio.TimeoutError "(in Python v3.15)")를 사용하세요.

  [`ServerConnectionError`](#aiohttp.ServerConnectionError "aiohttp.ServerConnectionError"), [`asyncio.TimeoutError`](../python/library/asyncio-exceptions.md#asyncio.TimeoutError "(in Python v3.15)")에서 파생되었습니다

**class aiohttp.ConnectionTimeoutError[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_exceptions.html#ConnectionTimeoutError)**
  `connect`와 `sock_connect` 타임아웃에 따른 연결 타임아웃입니다.

  [`ServerTimeoutError`](#aiohttp.ServerTimeoutError "aiohttp.ServerTimeoutError")에서 파생되었습니다

**class aiohttp.SocketTimeoutError[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/client_exceptions.html#SocketTimeoutError)**
  `sock_read` 타임아웃에 따른 소켓 읽기 타임아웃입니다.

  [`ServerTimeoutError`](#aiohttp.ServerTimeoutError "aiohttp.ServerTimeoutError")에서 파생되었습니다

### 예외의 계층

- [`ClientError`](#aiohttp.ClientError "aiohttp.ClientError")

  - [`ClientConnectionError`](#aiohttp.ClientConnectionError "aiohttp.ClientConnectionError")

    - [`ClientConnectionResetError`](#aiohttp.ClientConnectionResetError "aiohttp.ClientConnectionResetError")
    - [`ClientOSError`](#aiohttp.ClientOSError "aiohttp.ClientOSError")

      - [`ClientConnectorError`](#aiohttp.ClientConnectorError "aiohttp.ClientConnectorError")

        - [`ClientProxyConnectionError`](#aiohttp.ClientProxyConnectionError "aiohttp.ClientProxyConnectionError")
        - [`ClientConnectorDNSError`](#aiohttp.ClientConnectorDNSError "aiohttp.ClientConnectorDNSError")
        - [`ClientSSLError`](#aiohttp.ClientSSLError "aiohttp.ClientSSLError")

          - [`ClientConnectorCertificateError`](#aiohttp.ClientConnectorCertificateError "aiohttp.ClientConnectorCertificateError")
          - [`ClientConnectorSSLError`](#aiohttp.ClientConnectorSSLError "aiohttp.ClientConnectorSSLError")
        - [`UnixClientConnectorError`](#aiohttp.UnixClientConnectorError "aiohttp.UnixClientConnectorError")
    - [`ServerConnectionError`](#aiohttp.ServerConnectionError "aiohttp.ServerConnectionError")

      - [`ServerDisconnectedError`](#aiohttp.ServerDisconnectedError "aiohttp.ServerDisconnectedError")
      - [`ServerFingerprintMismatch`](#aiohttp.ServerFingerprintMismatch "aiohttp.ServerFingerprintMismatch")
      - [`ServerTimeoutError`](#aiohttp.ServerTimeoutError "aiohttp.ServerTimeoutError")

        - [`ConnectionTimeoutError`](#aiohttp.ConnectionTimeoutError "aiohttp.ConnectionTimeoutError")
        - [`SocketTimeoutError`](#aiohttp.SocketTimeoutError "aiohttp.SocketTimeoutError")
  - [`ClientPayloadError`](#aiohttp.ClientPayloadError "aiohttp.ClientPayloadError")
  - [`UploadAbortedError`](#aiohttp.UploadAbortedError "aiohttp.UploadAbortedError")
  - [`ClientResponseError`](#aiohttp.ClientResponseError "aiohttp.ClientResponseError")

    - `ClientHttpProxyError`
    - [`ContentTypeError`](#aiohttp.ContentTypeError "aiohttp.ContentTypeError")
    - [`TooManyRedirects`](#aiohttp.TooManyRedirects "aiohttp.TooManyRedirects")
    - [`WSServerHandshakeError`](#aiohttp.WSServerHandshakeError "aiohttp.WSServerHandshakeError")
  - [`InvalidURL`](#aiohttp.InvalidURL "aiohttp.InvalidURL")

    - [`InvalidUrlClientError`](#aiohttp.InvalidUrlClientError "aiohttp.InvalidUrlClientError")

      - [`InvalidUrlRedirectClientError`](#aiohttp.InvalidUrlRedirectClientError "aiohttp.InvalidUrlRedirectClientError")
  - [`NonHttpUrlClientError`](#aiohttp.NonHttpUrlClientError "aiohttp.NonHttpUrlClientError")

    - [`NonHttpUrlRedirectClientError`](#aiohttp.NonHttpUrlRedirectClientError "aiohttp.NonHttpUrlRedirectClientError")
  - [`RedirectClientError`](#aiohttp.RedirectClientError "aiohttp.RedirectClientError")

    - [`InvalidUrlRedirectClientError`](#aiohttp.InvalidUrlRedirectClientError "aiohttp.InvalidUrlRedirectClientError")
    - [`NonHttpUrlRedirectClientError`](#aiohttp.NonHttpUrlRedirectClientError "aiohttp.NonHttpUrlRedirectClientError")

## 클라이언트 타입

**type aiohttp.ClientMiddlewareType**
  클라이언트 미들웨어 함수의 타입 별칭입니다. 미들웨어 함수는 다음 시그니처를 가져야 합니다:

  ```python
  Callable[
      [ClientRequest, ClientHandlerType],
      Awaitable[ClientResponse]
  ]
  ```

**type aiohttp.ClientHandlerType**
  클라이언트 요청 핸들러 함수의 타입 별칭입니다:

  ```python
  Callable[[ClientRequest], Awaitable[ClientResponse]]
  ```
