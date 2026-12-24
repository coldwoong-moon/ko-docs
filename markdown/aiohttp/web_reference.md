<!-- 원문: https://docs.aiohttp.org/en/stable/web_reference.html | aiohttp 3.14.5 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 서버 레퍼런스

## Request와 BaseRequest

Request 객체는 들어온 HTTP 요청에 관한 모든 정보를 담고 있습니다.

[`BaseRequest`](#aiohttp.web.BaseRequest "aiohttp.web.BaseRequest")는 (애플리케이션, 라우터, 시그널, 미들웨어가 없는) [저수준 서버](web_lowlevel.md#aiohttp-web-lowlevel)에 사용됩니다. [`Request`](#aiohttp.web.Request "aiohttp.web.Request")에는 [`Request.app`](#aiohttp.web.Request.app "aiohttp.web.Request.app")과 [`Request.match_info`](#aiohttp.web.Request.match_info "aiohttp.web.Request.match_info") 어트리뷰트가 있습니다.

[`BaseRequest`](#aiohttp.web.BaseRequest "aiohttp.web.BaseRequest") / [`Request`](#aiohttp.web.Request "aiohttp.web.Request")는 [`dict`](../python/builtins/stdtypes.md#dict "(in Python v3.15)")와 비슷한 객체이므로 [미들웨어](web_advanced.md#aiohttp-web-middlewares)와 [시그널](web_advanced.md#aiohttp-web-signals) 핸들러 사이에서 [데이터를 공유](web_advanced.md#aiohttp-web-data-sharing)하는 데 사용할 수 있습니다.

**class aiohttp.web.BaseRequest[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_request.html#BaseRequest)**
  **version**
    요청의 *HTTP 버전*. 읽기 전용 프로퍼티.

    `aiohttp.protocol.HttpVersion` 인스턴스를 반환합니다.

  **method**
    *HTTP 메서드*. 읽기 전용 프로퍼티.

    값은 `"GET"`, `"POST"`, `"PUT"` 등과 같은 대문자 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")입니다.

  **url**
    리소스의 절대 URL을 담은 [`URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)") 인스턴스(*스킴*, *호스트*, *포트*가 포함됩니다).

    참고

    형식이 잘못된 요청(예: `"HOST"` HTTP 헤더가 없는 경우)에서는 절대 url을 사용할 수 없을 수 있습니다.

  **rel_url**
    리소스의 상대 URL을 담은 [`URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)") 인스턴스(*경로*, *쿼리*, *프래그먼트* 부분만 포함하며 *스킴*, *호스트*, *포트*는 제외됩니다).

    이 프로퍼티는 `.url.relative()`와 같지만 항상 존재합니다.

    더 보기

    [`url`](#aiohttp.web.BaseRequest.url "aiohttp.web.BaseRequest.url")의 참고 사항을 보세요.

  **scheme**
    요청의 스킴을 나타내는 문자열.

    요청을 처리하는 전송이 *SSL*이면 스킴은 `'https'`, 그렇지 않으면 `'http'`입니다.

    값은 [`clone()`](#aiohttp.web.BaseRequest.clone "aiohttp.web.BaseRequest.clone")으로 재정의할 수 있습니다.

    읽기 전용 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") 프로퍼티.

    버전 2.3에서 변경: *Forwarded*와 *X-Forwarded-Proto*는 더 이상 사용되지 않습니다.

    값을 명시적으로 설정하려면 `.clone(scheme=new_scheme)`을 호출하세요.

    더 보기

    [프록시 뒤에 배포하기](web_advanced.md#aiohttp-web-forwarded-support)

  **secure**
    `request.url.scheme == 'https'`의 축약형

    읽기 전용 [`bool`](../python/builtins/functions.md#bool "(in Python v3.15)") 프로퍼티.

    더 보기

    [`scheme`](#aiohttp.web.BaseRequest.scheme "aiohttp.web.BaseRequest.scheme")

  **forwarded**
    파싱된 모든 Forwarded 헤더를 담은 튜플.

    [**RFC 7239**](https://datatracker.ietf.org/doc/html/rfc7239.html)에 명시된 대로 Forwarded 헤더를 파싱하려고 시도합니다:

    - Forwarded `field-value`마다, 즉 프록시마다 (불변) 딕셔너리를 하나씩 추가합니다. 각 요소는 클라이언트가 처음 만난 프록시가 추가한 Forwarded `field-value`의 데이터에 해당합니다. 이어지는 각 항목은 그 뒤의 프록시가 추가한 것에 해당합니다.
    - 모든 값이 [**RFC 7239 Section 4**](https://datatracker.ietf.org/doc/html/rfc7239.html#section-4)에 명시된 일반적인 문법(`token` 또는 `quoted-string`)에 맞는지 확인합니다.
    - `quoted-pairs`의 이스케이프를 해제합니다.
    - [**RFC 7239 Section 6**](https://datatracker.ietf.org/doc/html/rfc7239.html#section-6)에 명시된 ‘by’와 ‘for’의 내용은 검증하지 않습니다.
    - `host`의 내용(Host ABNF)은 검증하지 않습니다.
    - `proto`의 내용이 유효한 URI 스킴 이름인지는 검증하지 않습니다.

    하나 이상의 `MappingProxy` 객체를 담은 튜플을 반환합니다

    더 보기

    [`scheme`](#aiohttp.web.BaseRequest.scheme "aiohttp.web.BaseRequest.scheme")

    더 보기

    [`host`](#aiohttp.web.BaseRequest.host "aiohttp.web.BaseRequest.host")

  **host**
    요청의 호스트 이름. 다음 순서로 결정합니다:

    - [`clone()`](#aiohttp.web.BaseRequest.clone "aiohttp.web.BaseRequest.clone") 호출로 재정의된 값.
    - *Host* HTTP 헤더
    - 요청이 도착한 로컬 소켓 주소(전송의 `sockname`)
    - 전송 정보가 없으면 빈 문자열

    읽기 전용 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") 프로퍼티.

    버전 2.3에서 변경: *Forwarded*와 *X-Forwarded-Host*는 더 이상 사용되지 않습니다.

    값을 명시적으로 설정하려면 `.clone(host=new_host)`를 호출하세요.

    버전 3.13에서 변경: `Host` 헤더가 없을 때의 폴백이 더 이상 [`socket.getfqdn()`](../python/library/socket.md#socket.getfqdn "(in Python v3.15)")을 호출하지 않습니다. 이 함수는 이벤트 루프에서 블로킹 역방향 DNS 해석을 수행했습니다. 대신 로컬 소켓 주소(전송의 `sockname`)를 사용합니다.

    더 보기

    [프록시 뒤에 배포하기](web_advanced.md#aiohttp-web-forwarded-support)

  **remote**
    HTTP 요청을 시작한 클라이언트의 원래 IP 주소.

    IP는 다음 순서로 결정합니다:

    - [`clone()`](#aiohttp.web.BaseRequest.clone "aiohttp.web.BaseRequest.clone") 호출로 재정의된 값.
    - 열린 소켓의 피어 이름.

    읽기 전용 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") 프로퍼티.

    값을 명시적으로 설정하려면 `.clone(remote=new_remote)`를 호출하세요.

    버전 2.3에 추가.

    더 보기

    [프록시 뒤에 배포하기](web_advanced.md#aiohttp-web-forwarded-support)

  **client_max_size**
    요청 본문의 최대 크기.

    값은 [`clone()`](#aiohttp.web.BaseRequest.clone "aiohttp.web.BaseRequest.clone")으로 재정의할 수 있습니다.

    읽기 전용 [`int`](../python/builtins/functions.md#int "(in Python v3.15)") 프로퍼티.

  **client_max_fields**
    [`post()`](#aiohttp.web.BaseRequest.post "aiohttp.web.BaseRequest.post")가 받아들이는 폼 필드의 최대 개수. `0`은 제한을 비활성화합니다.

    값은 [`clone()`](#aiohttp.web.BaseRequest.clone "aiohttp.web.BaseRequest.clone")으로 재정의할 수 있습니다.

    읽기 전용 [`int`](../python/builtins/functions.md#int "(in Python v3.15)") 프로퍼티.

    버전 3.14.4에 추가.

  **path_qs**
    PATH_INFO와 쿼리 문자열을 포함한 URL. 예: `/app/blog?id=10`

    읽기 전용 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") 프로퍼티.

  **path**
    호스트나 스킴 없이 *PATH INFO*를 포함한 URL. 예: `/app/blog`. 경로는 URL 디코딩되어 있습니다. 원시 경로 정보는 [`raw_path`](#aiohttp.web.BaseRequest.raw_path "aiohttp.web.BaseRequest.raw_path")를 참고하세요.

    읽기 전용 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") 프로퍼티.

  **raw_path**
    호스트나 스킴 없이 원시 *PATH INFO*를 포함한 URL. 경고: 경로가 URL 인코딩되어 있을 수 있고 유효하지 않은 URL 문자를 포함할 수 있습니다. 예: `/my%2Fpath%7Cwith%21some%25strange%24characters`.

    URL 디코딩된 버전은 [`path`](#aiohttp.web.BaseRequest.path "aiohttp.web.BaseRequest.path")를 참고하세요.

    읽기 전용 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") 프로퍼티.

  **query**
    쿼리 문자열의 모든 변수를 담은 multidict.

    읽기 전용 [`MultiDictProxy`](https://multidict.aio-libs.org/en/stable/multidict/#multidict.MultiDictProxy "(multidict에서)") 지연 프로퍼티.

  **query_string**
    URL의 쿼리 문자열. 예: `id=10`

    읽기 전용 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") 프로퍼티.

  **headers**
    모든 헤더를 담은 대소문자 구분 없는 multidict 프록시.

    읽기 전용 [`CIMultiDictProxy`](https://multidict.aio-libs.org/en/stable/multidict/#multidict.CIMultiDictProxy "(multidict에서)") 프로퍼티.

  **raw_headers**
    변환되지 않은 바이트로 된 응답의 HTTP 헤더. `(key, value)` 쌍의 시퀀스.

  **keep_alive**
    HTTP 클라이언트가 keep-alive 연결을 활성화했고 프로토콜 버전이 이를 지원하면 `True`, 그렇지 않으면 `False`.

    읽기 전용 [`bool`](../python/builtins/functions.md#bool "(in Python v3.15)") 프로퍼티.

  **transport**
    요청을 처리하는 데 사용되는 [전송](../python/library/asyncio-protocol.md#asyncio-transport "(in Python v3.15)"). 읽기 전용 프로퍼티.

    이 프로퍼티는 예를 들어 클라이언트 피어의 IP 주소를 얻는 데 사용할 수 있습니다:

    ```python
    peername = request.transport.get_extra_info('peername')
    if peername is not None:
        host, port = peername
    ```

  **loop**
    HTTP 요청 처리에 사용되는 이벤트 루프 인스턴스.

    읽기 전용 [`asyncio.AbstractEventLoop`](../python/library/asyncio-eventloop.md#asyncio.AbstractEventLoop "(in Python v3.15)") 프로퍼티.

    버전 3.5부터 폐지됨.

  **cookies**
    요청의 쿠키를 담은 읽기 전용 딕셔너리형 객체.

    읽기 전용 [`MappingProxyType`](../python/library/types.md#types.MappingProxyType "(in Python v3.15)") 프로퍼티.

  **content**
    요청의 *BODY*를 읽기 위한 입력 스트림, [`StreamReader`](streams.md#aiohttp.StreamReader "aiohttp.StreamReader") 인스턴스.

    읽기 전용 프로퍼티.

  **body_exists**
    요청에 *HTTP BODY*가 있으면 `True`, 그렇지 않으면 `False`를 반환합니다.

    읽기 전용 [`bool`](../python/builtins/functions.md#bool "(in Python v3.15)") 프로퍼티.

    버전 2.3에 추가.

  **can_read_body**
    요청의 *HTTP BODY*를 읽을 수 있으면 `True`, 그렇지 않으면 `False`를 반환합니다.

    읽기 전용 [`bool`](../python/builtins/functions.md#bool "(in Python v3.15)") 프로퍼티.

    버전 2.3에 추가.

  **has_body**
    요청의 *HTTP BODY*를 읽을 수 있으면 `True`, 그렇지 않으면 `False`를 반환합니다.

    읽기 전용 [`bool`](../python/builtins/functions.md#bool "(in Python v3.15)") 프로퍼티.

    버전 2.3부터 폐지됨: 대신 [`can_read_body()`](#aiohttp.web.BaseRequest.can_read_body "aiohttp.web.BaseRequest.can_read_body")를 사용하세요.

  **content_type**
    *Content-Type* 헤더의 *content* 부분을 담은 읽기 전용 프로퍼티.

    `'text/html'` 같은 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")을 반환합니다

    참고

    [**RFC 2616**](https://datatracker.ietf.org/doc/html/rfc2616.html)에 따라 HTTP 헤더에 Content-Type 헤더가 없으면 반환값은 `'application/octet-stream'`입니다

  **charset**
    요청의 BODY에 대한 *인코딩*을 지정하는 읽기 전용 프로퍼티.

    값은 *Content-Type* HTTP 헤더에서 파싱합니다.

    `'utf-8'` 같은 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")을 반환하며, *Content-Type*에 문자 집합 정보가 없으면 `None`을 반환합니다.

  **content_length**
    요청 BODY의 길이를 반환하는 읽기 전용 프로퍼티.

    값은 *Content-Length* HTTP 헤더에서 파싱합니다.

    [`int`](../python/builtins/functions.md#int "(in Python v3.15)")를 반환하며, *Content-Length*가 없으면 `None`을 반환합니다.

  **http_range**
    *Range* HTTP 헤더에 관한 정보를 반환하는 읽기 전용 프로퍼티.

    `.start`가 *왼쪽 포함 경계*, `.stop`이 *오른쪽 제외 경계*, `.step`이 `1`인 [`slice`](../python/builtins/functions.md#slice "(in Python v3.15)")를 반환합니다.

    이 프로퍼티는 두 가지 방식으로 사용할 수 있습니다:

    1. 어트리뷰트 접근 방식(이 예는 왼쪽과 오른쪽 경계가 모두 설정되어 있다고 가정합니다. 경계가 열려 있는 경우의 실제 로직은 더 복잡합니다):

       ```python
       rng = request.http_range
       with open(filename, 'rb') as f:
           f.seek(rng.start)
           return f.read(rng.stop-rng.start)
       ```
    2. 슬라이스 방식:

       ```python
       return buffer[request.http_range]
       ```

  **if_modified_since**
    *If-Modified-Since* 헤더에 지정된 날짜를 반환하는 읽기 전용 프로퍼티.

    [`datetime.datetime`](../python/library/datetime.md#datetime.datetime "(in Python v3.15)")을 반환하며, *If-Modified-Since* 헤더가 없거나 유효한 HTTP 날짜가 아니면 `None`을 반환합니다.

  **if_unmodified_since**
    *If-Unmodified-Since* 헤더에 지정된 날짜를 반환하는 읽기 전용 프로퍼티.

    [`datetime.datetime`](../python/library/datetime.md#datetime.datetime "(in Python v3.15)")을 반환하며, *If-Unmodified-Since* 헤더가 없거나 유효한 HTTP 날짜가 아니면 `None`을 반환합니다.

    버전 3.1에 추가.

  **if_match**
    *If-Match* 헤더에 지정된 [`ETag`](client_reference.md#aiohttp.ETag "aiohttp.ETag") 객체들을 반환하는 읽기 전용 프로퍼티.

    [`ETag`](client_reference.md#aiohttp.ETag "aiohttp.ETag")의 [`tuple`](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")을 반환하며, *If-Match* 헤더가 없으면 `None`을 반환합니다.

    버전 3.8에 추가.

  **if_none_match**
    *If-None-Match* 헤더에 지정된 [`ETag`](client_reference.md#aiohttp.ETag "aiohttp.ETag") 객체들을 반환하는 읽기 전용 프로퍼티.

    [`ETag`](client_reference.md#aiohttp.ETag "aiohttp.ETag")의 [`tuple`](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")을 반환하며, *If-None-Match* 헤더가 없으면 `None`을 반환합니다.

    버전 3.8에 추가.

  **if_range**
    *If-Range* 헤더에 지정된 날짜를 반환하는 읽기 전용 프로퍼티.

    [`datetime.datetime`](../python/library/datetime.md#datetime.datetime "(in Python v3.15)")을 반환하며, *If-Range* 헤더가 없거나 유효한 HTTP 날짜가 아니면 `None`을 반환합니다.

    버전 3.1에 추가.

  **clone(*, *method=...*, *rel_url=...*, *headers=...*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_request.html#BaseRequest.clone)**
    일부 어트리뷰트를 바꾸면서 자신을 복제합니다.

    Request 객체의 새 인스턴스를 만들어 반환합니다. 매개변수를 주지 않으면 정확한 사본을 반환합니다. 전달하지 않은 매개변수는 현재 요청 객체의 것을 재사용합니다.

    **매개변수:**
      - **method** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – http 메서드
      - **rel_url** – 사용할 url, [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") 또는 [`URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)")
      - **headers** – [`CIMultiDict`](https://multidict.aio-libs.org/en/stable/multidict/#multidict.CIMultiDict "(multidict에서)") 또는 호환되는 헤더 컨테이너.

    **반환:**
      복제된 [`Request`](#aiohttp.web.Request "aiohttp.web.Request") 인스턴스.

  **get_extra_info(*name*, *default=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_request.html#BaseRequest.get_extra_info)**
    프로토콜의 전송에서 추가 정보를 읽습니다. `name`에 연결된 값이 없으면 `default`를 반환합니다.

    [`asyncio.BaseTransport.get_extra_info()`](../python/library/asyncio-protocol.md#asyncio.BaseTransport.get_extra_info "(in Python v3.15)")를 참고하세요

    **매개변수:**
      - **name** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 전송의 추가 정보에서 조회할 키.
      - **default** – `name`의 값을 찾지 못했을 때 사용할 기본값(기본값은 `None`).

    버전 3.7에 추가.

  **async read()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_request.html#BaseRequest.read)**
    요청 본문을 읽어 본문 콘텐츠를 담은 [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)") 객체를 반환합니다.

    참고

    이 메서드는 읽은 데이터를 내부에 **저장하므로** 이후의 [`read()`](#aiohttp.web.BaseRequest.read "aiohttp.web.BaseRequest.read") 호출은 같은 값을 반환합니다.

  **async text()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_request.html#BaseRequest.text)**
    요청 본문을 읽어 [`charset`](#aiohttp.web.BaseRequest.charset "aiohttp.web.BaseRequest.charset") 인코딩으로, *MIME-type*에 인코딩이 지정되지 않았으면 `UTF-8`로 디코딩합니다.

    본문 콘텐츠를 담은 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")을 반환합니다.

    참고

    이 메서드는 읽은 데이터를 내부에 **저장하므로** 이후의 [`text()`](#aiohttp.web.BaseRequest.text "aiohttp.web.BaseRequest.text") 호출은 같은 값을 반환합니다.

  **async json(*, *loads=json.loads*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_request.html#BaseRequest.json)**
    *json*으로 디코딩한 요청 본문을 읽습니다.

    이 메서드는 다음과 같이 구현된 상용구 [코루틴](../python/library/asyncio-task.md#coroutine "(in Python v3.15)")일 뿐입니다:

    ```python
    async def json(self, *, loads=json.loads):
        body = await self.text()
        return loads(body)
    ```

    **매개변수:**
      **loads** ([*collections.abc.Callable*](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")) – [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")을 받아 파싱한 JSON을 담은 [`dict`](../python/builtins/stdtypes.md#dict "(in Python v3.15)")를 반환하는 임의의 [callable](glossary.md#term-callable)(기본값은 [`json.loads()`](../python/library/json.md#json.loads "(in Python v3.15)")).

    참고

    이 메서드는 읽은 데이터를 내부에 **저장하므로** 이후의 [`json()`](#aiohttp.web.BaseRequest.json "aiohttp.web.BaseRequest.json") 호출은 같은 값을 반환합니다.

  **async multipart()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_request.html#BaseRequest.multipart)**
    들어오는 *multipart* 요청을 처리하는 [`aiohttp.MultipartReader`](multipart_reference.md#aiohttp.MultipartReader "aiohttp.MultipartReader")를 반환합니다.

    이 메서드는 다음과 같이 구현된 상용구 [코루틴](../python/library/asyncio-task.md#coroutine "(in Python v3.15)")일 뿐입니다:

    ```python
    async def multipart(self, *, reader=aiohttp.multipart.MultipartReader):
        return reader(self.headers, self._payload)
    ```

    이 메서드는 다른 리더 메서드와의 일관성을 위해 코루틴입니다.

    경고

    이 메서드는 읽은 데이터를 내부에 **저장하지 않습니다**. 즉 멀티파트 리더를 한 번 소진하면 요청 페이로드를 다시 얻을 수 없습니다.

    더 보기

    [멀티파트 다루기](multipart.md#aiohttp-multipart)

    버전 3.4에서 변경: *reader* 매개변수를 제거했습니다.

  **async post()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_request.html#BaseRequest.post)**
    요청 본문에서 POST 매개변수를 읽는 [코루틴](../python/library/asyncio-task.md#coroutine "(in Python v3.15)")입니다.

    파싱한 데이터로 채운 [`MultiDictProxy`](https://multidict.aio-libs.org/en/stable/multidict/#multidict.MultiDictProxy "(multidict에서)") 인스턴스를 반환합니다.

    [`method`](#aiohttp.web.BaseRequest.method "aiohttp.web.BaseRequest.method")가 *POST*, *PUT*, *PATCH*, *TRACE*, *DELETE*가 아니거나 [`content_type`](#aiohttp.web.BaseRequest.content_type "aiohttp.web.BaseRequest.content_type")이 비어 있지 않으면서 *application/x-www-form-urlencoded*나 *multipart/form-data*도 아니면 빈 multidict를 반환합니다.

    본문이 [`client_max_size`](#aiohttp.web.BaseRequest.client_max_size "aiohttp.web.BaseRequest.client_max_size")를 초과하거나 폼의 필드가 [`client_max_fields`](#aiohttp.web.BaseRequest.client_max_fields "aiohttp.web.BaseRequest.client_max_fields")개보다 많으면 `HTTPRequestEntityTooLarge`를 발생시킵니다.

    참고

    이 메서드는 읽은 데이터를 내부에 **저장하므로** 이후의 [`post()`](#aiohttp.web.BaseRequest.post "aiohttp.web.BaseRequest.post") 호출은 같은 값을 반환합니다.

  **async release()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_request.html#BaseRequest.release)**
    요청을 해제합니다.

    HTTP BODY에 읽지 않은 부분이 있으면 소비합니다.

    참고

    사용자 코드는 [`release()`](#aiohttp.web.BaseRequest.release "aiohttp.web.BaseRequest.release")를 호출할 필요가 전혀 없습니다. 필요한 모든 작업은 [`aiohttp.web`](web.md#module-aiohttp.web "aiohttp.web")의 내부 장치가 처리합니다.

**class aiohttp.web.Request[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_request.html#Request)**
  *웹 핸들러*가 요청 정보를 받는 데 사용하는 요청입니다.

  모든 [핸들러](web_quickstart.md#aiohttp-web-handler)는 첫 번째 위치 매개변수로 요청 인스턴스를 받습니다.

  이 클래스는 [`BaseRequest`](#aiohttp.web.BaseRequest "aiohttp.web.BaseRequest")에서 파생되어 부모의 모든 어트리뷰트와 메서드를 공유하며, 몇 가지 추가 프로퍼티가 있습니다:

  **match_info**
    라우트 해석의 결과인 [`AbstractMatchInfo`](abc.md#aiohttp.abc.AbstractMatchInfo "aiohttp.abc.AbstractMatchInfo") 인스턴스를 담은 읽기 전용 프로퍼티.

    참고

    프로퍼티의 정확한 타입은 사용하는 라우터에 따라 다릅니다. `app.router`가 [`UrlDispatcher`](#aiohttp.web.UrlDispatcher "aiohttp.web.UrlDispatcher")이면 프로퍼티는 [`UrlMappingMatchInfo`](#aiohttp.web.UrlMappingMatchInfo "aiohttp.web.UrlMappingMatchInfo") 인스턴스를 담습니다.

  **app**
    [요청 핸들러](web_quickstart.md#aiohttp-web-handler)를 호출하는 데 사용된 [`Application`](#aiohttp.web.Application "aiohttp.web.Application") 인스턴스. 읽기 전용 프로퍼티.

  **config_dict**
    [`app`](#aiohttp.web.Request.app "aiohttp.web.Request.app") 프로퍼티가 반환하는 현재 애플리케이션과 그 모든 부모의 프로퍼티를 매핑하는 [`aiohttp.ChainMapProxy`](structures.md#aiohttp.ChainMapProxy "aiohttp.ChainMapProxy") 인스턴스.

    더 보기

    [애플리케이션의 설정](web_advanced.md#aiohttp-web-data-sharing-app-config)

    버전 3.2에 추가.

  참고

  [`Request`](#aiohttp.web.Request "aiohttp.web.Request") 인스턴스를 절대 직접 만들지 마세요. [`aiohttp.web`](web.md#module-aiohttp.web "aiohttp.web")이 대신 만들어 줍니다. 다만 *path*, *method* 등을 바꾼 *수정된* 요청 사본을 복제하는 데 [`clone()`](#aiohttp.web.BaseRequest.clone "aiohttp.web.BaseRequest.clone")을 사용할 수 있습니다.

**class aiohttp.web.RequestKey(*name*, *t*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/helpers.html#RequestKey)**
  [`Request`](#aiohttp.web.Request "aiohttp.web.Request")에서 사용하는 키.

  자세한 내용은 [`AppKey`](#aiohttp.web.AppKey "aiohttp.web.AppKey")를 참고하세요.

## 응답 클래스

현재 [`aiohttp.web`](web.md#module-aiohttp.web "aiohttp.web")에는 *HTTP 응답*을 위한 클래스가 세 개 있습니다: [`StreamResponse`](#aiohttp.web.StreamResponse "aiohttp.web.StreamResponse"), [`Response`](#aiohttp.web.Response "aiohttp.web.Response"), [`FileResponse`](#aiohttp.web.FileResponse "aiohttp.web.FileResponse").

보통은 두 번째 것을 사용해야 합니다. [`StreamResponse`](#aiohttp.web.StreamResponse "aiohttp.web.StreamResponse")는 데이터를 스트리밍하기 위한 것이고, [`Response`](#aiohttp.web.Response "aiohttp.web.Response")는 *HTTP BODY*를 어트리뷰트로 담아 올바른 *Content-Length HTTP 헤더*와 함께 자신의 콘텐츠를 한 덩어리로 보냅니다.

설계상의 결정으로 [`Response`](#aiohttp.web.Response "aiohttp.web.Response")는 부모 클래스 [`StreamResponse`](#aiohttp.web.StreamResponse "aiohttp.web.StreamResponse")에서 파생됩니다.

*request*가 *keep-alive*를 지원하면 응답은 별도 설정 없이 이를 처리합니다.

다만 [`force_close()`](#aiohttp.web.StreamResponse.force_close "aiohttp.web.StreamResponse.force_close")로 *keep-alive*를 비활성화할 수 있습니다.

[웹 핸들러](web_quickstart.md#aiohttp-web-handler)에서 응답을 보내는 일반적인 방법은 [`Response`](#aiohttp.web.Response "aiohttp.web.Response") 인스턴스를 반환하는 것입니다:

```python
async def handler(request):
    return Response(text="All right!")
```

응답 클래스는 [`dict`](../python/builtins/stdtypes.md#dict "(in Python v3.15)")와 비슷한 객체이므로 [미들웨어](web_advanced.md#aiohttp-web-middlewares)와 [시그널](web_advanced.md#aiohttp-web-signals) 핸들러 사이에서 [데이터를 공유](web_advanced.md#aiohttp-web-data-sharing)하는 데 사용할 수 있습니다:

```python
resp['key'] = value
```

버전 3.0에 추가: 딕셔너리형 인터페이스를 지원합니다.

**class aiohttp.web.StreamResponse(*, *status=200*, *reason=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_response.html#StreamResponse)**
  *HTTP 응답* 처리의 기반 클래스입니다.

  *HTTP 응답 헤더*, *쿠키*, *응답 상태 코드*를 설정하고 *HTTP 응답 BODY*를 기록하는 등의 메서드를 담고 있습니다.

  *응답*에 관해 알아야 할 가장 중요한 점은 그것이 *유한 상태 기계*라는 것입니다.

  즉 *헤더*, *쿠키*, *상태 코드*는 [`prepare()`](#aiohttp.web.StreamResponse.prepare "aiohttp.web.StreamResponse.prepare") 코루틴이 호출되기 전에만 조작할 수 있습니다.

  [`prepare()`](#aiohttp.web.StreamResponse.prepare "aiohttp.web.StreamResponse.prepare")를 호출하고 나면 *HTTP 헤더* 부분을 변경할 때 [`RuntimeError`](../python/builtins/exceptions.md#RuntimeError "(in Python v3.15)") 예외가 발생합니다.

  [`write_eof()`](#aiohttp.web.StreamResponse.write_eof "aiohttp.web.StreamResponse.write_eof") 뒤의 [`write()`](#aiohttp.web.StreamResponse.write "aiohttp.web.StreamResponse.write") 호출도 금지됩니다.

  **매개변수:**
    - **status** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – HTTP 상태 코드. 기본값은 `200`.
    - **reason** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – HTTP 사유. `None`이면 *status* 매개변수를 바탕으로 사유를 계산합니다. 아니면 임의의 *상태* 설명을 담은 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")을 전달하세요.

  **prepared**
    읽기 전용 [`bool`](../python/builtins/functions.md#bool "(in Python v3.15)") 프로퍼티. [`prepare()`](#aiohttp.web.StreamResponse.prepare "aiohttp.web.StreamResponse.prepare")가 호출되었으면 `True`, 그렇지 않으면 `False`.

  **task**
    HTTP 요청 처리를 담당하는 태스크.

    오래 실행되는 요청(스트리밍, 롱 폴링, 웹소켓)의 정상 종료에 유용할 수 있습니다.

  **status**
    *HTTP 응답 상태 코드*의 읽기 전용 프로퍼티, [`int`](../python/builtins/functions.md#int "(in Python v3.15)").

    기본값은 `200`(OK).

  **reason**
    *HTTP 응답 사유*의 읽기 전용 프로퍼티, [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)").

  **set_status(*status*, *reason=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_response.html#StreamResponse.set_status)**
    [`status`](#aiohttp.web.StreamResponse.status "aiohttp.web.StreamResponse.status")와 [`reason`](#aiohttp.web.StreamResponse.reason "aiohttp.web.StreamResponse.reason")을 설정합니다.

    *reason* 값을 지정하지 않으면(`None`) 자동으로 계산됩니다.

  **keep_alive**
    읽기 전용 프로퍼티. 기본값은 [`aiohttp.web.BaseRequest.keep_alive`](#aiohttp.web.BaseRequest.keep_alive "aiohttp.web.BaseRequest.keep_alive")의 사본입니다.

    [`force_close()`](#aiohttp.web.StreamResponse.force_close "aiohttp.web.StreamResponse.force_close") 호출로 `False`로 바꿀 수 있습니다.

  **force_close()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_response.html#StreamResponse.force_close)**
    연결의 [`keep_alive`](#aiohttp.web.StreamResponse.keep_alive "aiohttp.web.StreamResponse.keep_alive")를 비활성화합니다. 다시 활성화할 방법은 없습니다.

  **compression**
    읽기 전용 [`bool`](../python/builtins/functions.md#bool "(in Python v3.15)") 프로퍼티. 압축이 활성화되어 있으면 `True`.

    기본값은 `False`.

    더 보기

    [`enable_compression()`](#aiohttp.web.StreamResponse.enable_compression "aiohttp.web.StreamResponse.enable_compression")

  **enable_compression(*force=None*, *strategy=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_response.html#StreamResponse.enable_compression)**
    압축을 활성화합니다.

    *force*를 설정하지 않으면 요청의 *Accept-Encoding* 헤더를 바탕으로 압축 인코딩을 선택합니다.

    *force*를 [`ContentCoding`](#aiohttp.web.ContentCoding "aiohttp.web.ContentCoding")으로 설정하면 *Accept-Encoding*을 확인하지 않습니다.

    *strategy*는 [`zlib`](../python/library/zlib.md#module-zlib "(in Python v3.15)") 압축 전략을 받습니다. 가능한 값은 [`zlib.compressobj()`](../python/library/zlib.md#zlib.compressobj "(in Python v3.15)")를 참고하고, [`aiohttp.set_zlib_backend()`](client_reference.md#aiohttp.set_zlib_backend "aiohttp.set_zlib_backend")로 zlib 백엔드를 바꾸었다면 사용 중인 zlib의 문서를 참고하세요. `None`이면 해당하는 경우 zlib 백엔드가 채택한 기본값을 사용합니다.

    더 보기

    [`compression`](#aiohttp.web.StreamResponse.compression "aiohttp.web.StreamResponse.compression")

  **chunked**
    읽기 전용 프로퍼티. 청크 인코딩이 켜져 있는지 나타냅니다.

    [`enable_chunked_encoding()`](#aiohttp.web.StreamResponse.enable_chunked_encoding "aiohttp.web.StreamResponse.enable_chunked_encoding") 호출로 활성화할 수 있습니다.

    더 보기

    [`enable_chunked_encoding`](#aiohttp.web.StreamResponse.enable_chunked_encoding "aiohttp.web.StreamResponse.enable_chunked_encoding")

  **enable_chunked_encoding()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_response.html#StreamResponse.enable_chunked_encoding)**
    응답의 [`chunked`](#aiohttp.web.StreamResponse.chunked "aiohttp.web.StreamResponse.chunked") 인코딩을 활성화합니다. 다시 비활성화할 방법은 없습니다. [`chunked`](#aiohttp.web.StreamResponse.chunked "aiohttp.web.StreamResponse.chunked") 인코딩을 활성화하면 각 [`write()`](#aiohttp.web.StreamResponse.write "aiohttp.web.StreamResponse.write") 작업이 별도의 청크로 인코딩됩니다.

    경고

    청크 인코딩은 `HTTP/1.1`에서만 활성화할 수 있습니다.

    [`content_length`](#aiohttp.web.StreamResponse.content_length "aiohttp.web.StreamResponse.content_length")와 청크 인코딩은 함께 설정할 수 없습니다.

    더 보기

    [`chunked`](#aiohttp.web.StreamResponse.chunked "aiohttp.web.StreamResponse.chunked")

  **headers**
    *나가는* *HTTP 헤더*를 위한 [`CIMultiDict`](https://multidict.aio-libs.org/en/stable/multidict/#multidict.CIMultiDict "(multidict에서)") 인스턴스.

  **cookies**
    *나가는* 쿠키를 위한 [`http.cookies.SimpleCookie`](../python/library/http.cookies.md#http.cookies.SimpleCookie "(in Python v3.15)") 인스턴스.

    경고

    *Set-Cookie* 헤더를 직접 설정하면 명시적인 쿠키 조작 호출이 덮어쓸 수 있습니다.

    쿠키를 조작할 때는 [`cookies`](#aiohttp.web.StreamResponse.cookies "aiohttp.web.StreamResponse.cookies")와 [`set_cookie()`](#aiohttp.web.StreamResponse.set_cookie "aiohttp.web.StreamResponse.set_cookie"), [`del_cookie()`](#aiohttp.web.StreamResponse.del_cookie "aiohttp.web.StreamResponse.del_cookie")의 사용을 권장합니다.

  **set_cookie(*name*, *value*, *, *path='/'*, *expires=None*, *domain=None*, *max_age=None*, *secure=None*, *httponly=None*, *version=None*, *samesite=None*, *partitioned=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_response.html#StreamResponse.set_cookie)**
    [`cookies`](#aiohttp.web.StreamResponse.cookies "aiohttp.web.StreamResponse.cookies")를 설정하는 편리한 방법으로, *max_age* 같은 추가 속성을 한 번의 호출로 지정할 수 있습니다.

    **매개변수:**
      - **name** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 쿠키 이름
      - **value** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 쿠키 값(다른 타입이면 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")로 변환됩니다).
      - **expires** – 만료 날짜(선택 사항)
      - **domain** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 쿠키 도메인(선택 사항)
      - **max_age** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 쿠키의 수명을 초 단위로 정의합니다. delta-seconds 값은 음이 아닌 10진 정수입니다. delta-seconds초가 지나면 클라이언트는 쿠키를 버려야 합니다. 값이 0이면 쿠키를 즉시 버려야 한다는 뜻입니다. (선택 사항)
      - **path** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 이 쿠키가 적용되는 URL의 부분 집합을 지정합니다. (선택 사항, 기본값은 `'/'`)
      - **secure** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – (값이 없는) 어트리뷰트로, 사용자 에이전트가 이 쿠키를 돌려보낼 때마다 (명시되지 않은) 보안 수단으로만 원본 서버에 접속하도록 지시합니다. 사용자 에이전트는 (사용자의 통제 아래) “보안” 쿠키에 적절하다고 보는 보안 수준을 결정할 수 있습니다. *secure*는 쿠키 내용을 보호하는 것이 세션에 이롭다는 점을 나타내는, 서버가 사용자 에이전트에 주는 보안 조언으로 보아야 합니다. (선택 사항)
      - **httponly** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – 쿠키가 HTTP 전용이면 `True`(선택 사항)
      - **version** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 쿠키가 준수하는 상태 관리 명세의 버전을 식별하는 10진 정수. (선택 사항)
      - **samesite** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) –

        교차 출처 요청에 쿠키를 보내서는 안 된다고 지정하여 사이트 간 요청 위조 공격을 어느 정도 막아 줍니다. 일반적으로 값은 `None`, `Lax`, `Strict` 중 하나여야 합니다. (선택 사항)

        > 버전 3.7에 추가.
      - **partitioned** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) –

        분할된(partitioned) 쿠키를 설정하려면 `True`. Python 3.14 이상에서 사용할 수 있습니다. (선택 사항)

        > 버전 3.12에 추가.

    경고

    HTTP 버전 1.1에서 `expires`는 사용이 중단되고 사용하기 더 쉬운 `max-age`로 대체되었지만, Internet Explorer(IE6, IE7, IE8)는 `max-age`를 **지원하지 않습니다**.

  **del_cookie(*name*, *, *path='/'*, *domain=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_response.html#StreamResponse.del_cookie)**
    쿠키를 삭제합니다.

    **매개변수:**
      - **name** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 쿠키 이름
      - **domain** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 선택적 쿠키 도메인
      - **path** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 선택적 쿠키 경로. 기본값은 `'/'`

  **content_length**
    나가는 응답의 *Content-Length*.

  **content_type**
    나가는 응답의 *Content-Type* 중 *Content* 부분.

  **charset**
    나가는 응답의 *Content-Type* 중 *Charset*(*인코딩*이라고도 함) 부분.

    값은 어트리뷰트에 대입할 때 소문자로 변환됩니다.

  **last_modified**
    나가는 응답의 *Last-Modified* 헤더.

    이 프로퍼티는 원시 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") 값, [`datetime.datetime`](../python/library/datetime.md#datetime.datetime "(in Python v3.15)") 객체, [`int`](../python/builtins/functions.md#int "(in Python v3.15)")나 [`float`](../python/builtins/functions.md#float "(in Python v3.15)") 객체로 지정한 Unix 타임스탬프, 그리고 헤더를 해제하는 `None` 값을 받습니다.

  **etag**
    나가는 응답의 *ETag* 헤더.

    이 프로퍼티는 원시 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") 값, [`ETag`](client_reference.md#aiohttp.ETag "aiohttp.ETag") 객체, 그리고 헤더를 해제하는 `None` 값을 받습니다.

    [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")을 입력하면 기본적으로 강한 etag로 간주합니다.

    etag 값에 큰따옴표 `"`를 **사용하지 마세요**. 자동으로 추가됩니다.

    버전 3.8에 추가.

  **async prepare(*request*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_response.html#StreamResponse.prepare)**
    **매개변수:**
      **request** ([*aiohttp.web.Request*](#aiohttp.web.Request "aiohttp.web.Request")) – 이 응답이 답하는 HTTP 요청 객체.

    *HTTP 헤더*를 보냅니다. 이 메서드를 호출한 뒤에는 헤더 데이터를 변경하지 말아야 합니다.

    이 코루틴은 기본 헤더가 계산된 뒤, 헤더가 전송되기 직전에 [`on_response_prepare`](#aiohttp.web.Application.on_response_prepare "aiohttp.web.Application.on_response_prepare") 시그널 핸들러를 호출합니다.

  **async write(*data*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_response.html#StreamResponse.write)**
    바이트류 데이터를 *응답 BODY*의 일부로 보냅니다:

    ```python
    await resp.write(data)
    ```

    호출하기 전에 [`prepare()`](#aiohttp.web.StreamResponse.prepare "aiohttp.web.StreamResponse.prepare")를 먼저 호출해야 합니다.

    데이터가 [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)"), [`bytearray`](../python/builtins/stdtypes.md#bytearray "(in Python v3.15)"), [`memoryview`](../python/builtins/stdtypes.md#memoryview "(in Python v3.15)") 인스턴스가 아니면 [`TypeError`](../python/builtins/exceptions.md#TypeError "(in Python v3.15)")를 발생시킵니다.

    [`prepare()`](#aiohttp.web.StreamResponse.prepare "aiohttp.web.StreamResponse.prepare")가 호출되지 않았으면 [`RuntimeError`](../python/builtins/exceptions.md#RuntimeError "(in Python v3.15)")를 발생시킵니다.

    [`write_eof()`](#aiohttp.web.StreamResponse.write_eof "aiohttp.web.StreamResponse.write_eof")가 이미 호출되었으면 [`RuntimeError`](../python/builtins/exceptions.md#RuntimeError "(in Python v3.15)")를 발생시킵니다.

  **async write_eof()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_response.html#StreamResponse.write_eof)**
    *HTTP 응답* 처리가 끝났음을 표시하기 위해 호출할 *수 있는* [코루틴](../python/library/asyncio-task.md#coroutine "(in Python v3.15)")입니다.

    필요하면 요청 처리가 끝날 때 *내부 장치*가 이 메서드를 호출합니다.

    [`write_eof()`](#aiohttp.web.StreamResponse.write_eof "aiohttp.web.StreamResponse.write_eof") 호출 뒤에는 *response* 객체에 대한 어떤 조작도 금지됩니다.

**class aiohttp.web.Response(*, *body=None*, *status=200*, *reason=None*, *text=None*, *headers=None*, *content_type=None*, *charset=None*, *zlib_executor_size=sentinel*, *zlib_executor=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_response.html#Response)**
  가장 많이 쓰이는 응답 클래스로, [`StreamResponse`](#aiohttp.web.StreamResponse "aiohttp.web.StreamResponse")를 상속합니다.

  *HTTP 응답 BODY*를 설정하기 위한 *body* 인자를 받습니다.

  실제 [`body`](#aiohttp.web.Response.body "aiohttp.web.Response.body") 전송은 재정의된 [`write_eof()`](#aiohttp.web.StreamResponse.write_eof "aiohttp.web.StreamResponse.write_eof")에서 일어납니다.

  **매개변수:**
    - **body** ([*bytes*](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")) – 응답의 BODY
    - **status** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – HTTP 상태 코드. 기본값은 200 OK.
    - **headers** ([*collections.abc.Mapping*](../python/library/collections.abc.md#collections.abc.Mapping "(in Python v3.15)")) – 응답의 헤더에 추가할 HTTP 헤더.
    - **text** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 응답의 BODY
    - **content_type** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 응답의 콘텐츠 유형. *text*도 전달하면 `'text/plain'`, 그렇지 않으면 `'application/octet-stream'`.
    - **charset** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 응답의 문자 집합. *text*도 전달하면 `'utf-8'`, 그렇지 않으면 `None`.
    - **zlib_executor_size** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) –

      **본문의 zlib 압축을 실행기에서**
        수행하게 하는 바이트 단위 길이

      버전 3.5에 추가.
    - **zlib_executor** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) –

      zlib 압축에 사용할 실행기

      버전 3.5에 추가.

  **body**
    응답의 콘텐츠, 즉 BODY를 저장하는 읽기-쓰기 어트리뷰트, [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)").

    [`body`](#aiohttp.web.Response.body "aiohttp.web.Response.body")에 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")을 대입하면 [`body`](#aiohttp.web.Response.body "aiohttp.web.Response.body")의 타입이 `aiohttp.payload.StringPayload`가 되며, 이것은 *Content-Type* HTTP 헤더를 바탕으로 주어진 데이터를 인코딩하고 기본값으로 `UTF-8`을 사용합니다.

  **text**
    [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")로 표현된 응답의 `body`를 저장하는 읽기-쓰기 어트리뷰트.

**class aiohttp.web.FileResponse(*, *path*, *chunk_size=256 * 1024*, *status=200*, *reason=None*, *headers=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_fileresponse.html#FileResponse)**
  파일을 보내는 데 사용하는 응답 클래스로, [`StreamResponse`](#aiohttp.web.StreamResponse "aiohttp.web.StreamResponse")를 상속합니다.

  요청의 `Content-Range`와 `If-Range` HTTP 헤더를 지원합니다.

  실제 `body` 전송은 재정의된 [`prepare()`](#aiohttp.web.StreamResponse.prepare "aiohttp.web.StreamResponse.prepare")에서 일어납니다.

  **매개변수:**
    - **path** – 파일의 경로. [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")과 [`pathlib.Path`](../python/library/pathlib.md#pathlib.Path "(in Python v3.15)")를 모두 받습니다.
    - **chunk_size** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – `sendfile` 시스템 호출이 지원되지 않을 때 [`io.RawIOBase.read()`](../python/library/io.md#io.RawIOBase.read "(in Python v3.15)")에 전달할 바이트 단위 청크 크기.
    - **status** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – HTTP 상태 코드. 기본값은 `200`.
    - **reason** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – HTTP 사유. `None`이면 *status* 매개변수를 바탕으로 사유를 계산합니다. 아니면 임의의 *상태* 설명을 담은 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")을 전달하세요.
    - **headers** ([*collections.abc.Mapping*](../python/library/collections.abc.md#collections.abc.Mapping "(in Python v3.15)")) – 응답의 헤더에 추가할 HTTP 헤더. `Content-Type` 응답 헤더를 제공하면 그 값으로 재정의됩니다.

**class aiohttp.web.WebSocketResponse(*, *timeout=10.0*, *receive_timeout=None*, *autoclose=True*, *autoping=True*, *heartbeat=None*, *protocols=()*, *compress=True*, *max_msg_size=4194304*, *writer_limit=65536*, *decode_text=True*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_ws.html#WebSocketResponse)**
  서버 쪽 웹소켓을 처리하는 클래스로, [`StreamResponse`](#aiohttp.web.StreamResponse "aiohttp.web.StreamResponse")를 상속합니다.

  ([`prepare()`](#aiohttp.web.WebSocketResponse.prepare "aiohttp.web.WebSocketResponse.prepare") 호출로) 응답을 시작한 뒤에는 [`write()`](#aiohttp.web.StreamResponse.write "aiohttp.web.StreamResponse.write") 메서드를 사용할 수 없고, [`send_str()`](#aiohttp.web.WebSocketResponse.send_str "aiohttp.web.WebSocketResponse.send_str"), [`receive()`](#aiohttp.web.WebSocketResponse.receive "aiohttp.web.WebSocketResponse.receive") 등으로 웹소켓 클라이언트와 통신해야 합니다.

  느린 웹소켓 클라이언트에 대한 배압(back-pressure)을 활성화하려면 [`ping()`](#aiohttp.web.WebSocketResponse.ping "aiohttp.web.WebSocketResponse.ping"), [`pong()`](#aiohttp.web.WebSocketResponse.pong "aiohttp.web.WebSocketResponse.pong"), [`send_str()`](#aiohttp.web.WebSocketResponse.send_str "aiohttp.web.WebSocketResponse.send_str"), [`send_bytes()`](#aiohttp.web.WebSocketResponse.send_bytes "aiohttp.web.WebSocketResponse.send_bytes"), [`send_json()`](#aiohttp.web.WebSocketResponse.send_json "aiohttp.web.WebSocketResponse.send_json"), [`send_frame()`](#aiohttp.web.WebSocketResponse.send_frame "aiohttp.web.WebSocketResponse.send_frame") 메서드를 코루틴으로 취급하세요. 기본 쓰기 버퍼 크기는 64k입니다.

  **매개변수:**
    - **autoping** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – 클라이언트의 [`PING`](websocket_utilities.md#aiohttp.WSMsgType.PING "aiohttp.WSMsgType.PING") 메시지에 [`PONG`](websocket_utilities.md#aiohttp.WSMsgType.PONG "aiohttp.WSMsgType.PONG")을 자동으로 보내고, 클라이언트의 [`PONG`](websocket_utilities.md#aiohttp.WSMsgType.PONG "aiohttp.WSMsgType.PONG") 응답을 처리합니다. 서버는 [`PING`](websocket_utilities.md#aiohttp.WSMsgType.PING "aiohttp.WSMsgType.PING") 요청을 보내지 않으므로 [`ping()`](#aiohttp.web.WebSocketResponse.ping "aiohttp.web.WebSocketResponse.ping") 메서드로 명시적으로 보내야 한다는 점에 유의하세요.
    - **heartbeat** ([*float*](../python/builtins/functions.md#float "(in Python v3.15)")) – heartbeat초마다 ping 메시지를 보내고 pong 응답을 기다리며, pong 응답을 받지 못하면 연결을 닫습니다. 데이터가 들어올 때마다 타이머가 재설정됩니다(이벤트 루프 반복마다 한 번으로 합쳐짐).
    - **timeout** ([*float*](../python/builtins/functions.md#float "(in Python v3.15)")) – `close` 작업의 타임아웃 값. 종료 웹소켓 메시지를 보낸 뒤 `close`는 `timeout`초 동안 응답을 기다립니다. 기본값은 `10.0`입니다(`close` 작업에 10초)
    - **receive_timeout** ([*float*](../python/builtins/functions.md#float "(in Python v3.15)")) – receive 작업의 타임아웃 값. 기본값은 [`None`](../python/builtins/constants.md#None "(in Python v3.15)")입니다(receive 작업에 타임아웃 없음)
    - **compress** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – 메시지별 deflate 확장 지원을 활성화합니다. 비활성화하려면 [`False`](../python/builtins/constants.md#False "(in Python v3.15)"), 기본값은 [`True`](../python/builtins/constants.md#True "(in Python v3.15)")입니다.
    - **max_msg_size** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) –

      **읽을 웹소켓 메시지의 최대 크기. 기본값은**
        4MB입니다. 크기 제한을 비활성화하려면 `0`을 사용하세요.

      버전 3.3에 추가.
    - **autoclose** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – 클라이언트가 [`CLOSE`](websocket_utilities.md#aiohttp.WSMsgType.CLOSE "aiohttp.WSMsgType.CLOSE") 메시지를 보내면 연결을 닫습니다. 기본값은 `True`입니다. `False`로 설정하면 연결이 닫히지 않으며, 리소스 누수를 피하려면 호출자가 `request.transport.close()`를 호출해야 합니다.
    - **writer_limit** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) –

      **쓰기 버퍼의 최대 크기. 기본값은 64KB입니다.**
        버퍼가 가득 차면 웹소켓은 버퍼를 비우기 위해 일시 중지합니다.

      버전 3.11에 추가.
    - **decode_text** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) –

      **`True`(기본값)이면 TEXT 메시지를**
        문자열로 디코딩합니다. `False`이면 TEXT 메시지를 원시 바이트로 반환하며, 바이트를 직접 받는 `orjson` 같은 JSON 파서를 사용할 때 성능을 높일 수 있습니다.

      버전 3.14에 추가.

  이 클래스는 들어오는 메시지를 순회하기 위한 `async for` 문을 지원합니다:

  ```python
  ws = web.WebSocketResponse()
  await ws.prepare(request)

      async for msg in ws:
          print(msg.data)
  ```

  **async prepare(*request*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_ws.html#WebSocketResponse.prepare)**
    웹소켓을 시작합니다. 호출한 뒤에는 웹소켓 메서드를 사용할 수 있습니다.

    **매개변수:**
      **request** ([*aiohttp.web.Request*](#aiohttp.web.Request "aiohttp.web.Request")) – 이 응답이 답하는 HTTP 요청 객체.

    **예외 발생:**
      [**HTTPException**](#aiohttp.web.HTTPException "aiohttp.web.HTTPException") – 웹소켓 핸드셰이크가 실패한 경우.

  **can_prepare(*request*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_ws.html#WebSocketResponse.can_prepare)**
    요청에서 웹소켓을 시작할 수 있는지 알아보기 위해 *request* 데이터를 검사합니다.

    [`can_prepare()`](#aiohttp.web.WebSocketResponse.can_prepare "aiohttp.web.WebSocketResponse.can_prepare") 호출이 성공하면 [`prepare()`](#aiohttp.web.WebSocketResponse.prepare "aiohttp.web.WebSocketResponse.prepare")도 성공합니다.

    **매개변수:**
      **request** ([*aiohttp.web.Request*](#aiohttp.web.Request "aiohttp.web.Request")) – 이 응답이 답하는 HTTP 요청 객체.

    **반환:**
      [`WebSocketReady`](#aiohttp.web.WebSocketReady "aiohttp.web.WebSocketReady") 인스턴스.

      성공하면 [`WebSocketReady.ok`](#aiohttp.web.WebSocketReady.ok "aiohttp.web.WebSocketReady.ok")는 `True`이고, [`WebSocketReady.protocol`](#aiohttp.web.WebSocketReady.protocol "aiohttp.web.WebSocketReady.protocol")은 클라이언트가 전달하고 서버가 받아들인 웹소켓 하위 프로토콜입니다([`WebSocketResponse`](#aiohttp.web.WebSocketResponse "aiohttp.web.WebSocketResponse") 생성자의 *protocols* 시퀀스 중 하나). 클라이언트와 서버의 하위 프로토콜이 겹치지 않으면 [`WebSocketReady.protocol`](#aiohttp.web.WebSocketReady.protocol "aiohttp.web.WebSocketReady.protocol")은 `None`일 수 있습니다.

    참고

    이 메서드는 절대 예외를 발생시키지 않습니다.

  **closed**
    읽기 전용 프로퍼티. 연결이 닫혔거나 닫히는 중이면 `True`. 피어에서 [`CLOSE`](websocket_utilities.md#aiohttp.WSMsgType.CLOSE "aiohttp.WSMsgType.CLOSE") 메시지를 받은 상태입니다.

  **prepared**
    읽기 전용 [`bool`](../python/builtins/functions.md#bool "(in Python v3.15)") 프로퍼티. [`prepare()`](#aiohttp.web.WebSocketResponse.prepare "aiohttp.web.WebSocketResponse.prepare")가 호출되었으면 `True`, 그렇지 않으면 `False`.

  **close_code**
    읽기 전용 프로퍼티. 피어의 종료 코드. 열린 연결에서는 `None`으로 설정됩니다.

  **ws_protocol**
    `start()` 호출 뒤에 선택된 웹소켓 *하위 프로토콜*.

    서버와 클라이언트의 프로토콜이 겹치지 않으면 `None`일 수 있습니다.

  **get_extra_info(*name*, *default=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_ws.html#WebSocketResponse.get_extra_info)**
    라이터의 전송에서 선택적인 추가 정보를 읽습니다. `name`에 연결된 값이 없으면 `default`를 반환합니다.

    [`asyncio.BaseTransport.get_extra_info()`](../python/library/asyncio-protocol.md#asyncio.BaseTransport.get_extra_info "(in Python v3.15)")를 참고하세요

    **매개변수:**
      - **name** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 전송의 추가 정보에서 조회할 키.
      - **default** – `name`의 값을 찾지 못했을 때 사용할 기본값(기본값은 `None`).

  **exception()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_ws.html#WebSocketResponse.exception)**
    마지막으로 발생한 예외 또는 None을 반환합니다.

  **async ping(*message=b''*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_ws.html#WebSocketResponse.ping)**
    피어에 [`PING`](websocket_utilities.md#aiohttp.WSMsgType.PING "aiohttp.WSMsgType.PING")을 보냅니다.

    **매개변수:**
      **message** – *ping* 메시지의 선택적 페이로드. [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")(*UTF-8* 인코딩 바이트로 변환됨) 또는 [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)").

    **예외 발생:**
      - [**RuntimeError**](../python/builtins/exceptions.md#RuntimeError "(in Python v3.15)") – 연결이 시작되지 않은 경우.
      - [**aiohttp.ClientConnectionResetError**](client_reference.md#aiohttp.ClientConnectionResetError "aiohttp.ClientConnectionResetError") – 연결이 닫히는 중인 경우.

    버전 3.0에서 변경: 이 메서드가 [coroutine](../python/glossary.md#term-coroutine "(in Python v3.15)")으로 바뀌었습니다

  **async pong(*message=b''*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_ws.html#WebSocketResponse.pong)**
    피어에 *요청받지 않은* [`PONG`](websocket_utilities.md#aiohttp.WSMsgType.PONG "aiohttp.WSMsgType.PONG")을 보냅니다.

    **매개변수:**
      **message** – *pong* 메시지의 선택적 페이로드. [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")(*UTF-8* 인코딩 바이트로 변환됨) 또는 [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)").

    **예외 발생:**
      - [**RuntimeError**](../python/builtins/exceptions.md#RuntimeError "(in Python v3.15)") – 연결이 시작되지 않은 경우.
      - [**aiohttp.ClientConnectionResetError**](client_reference.md#aiohttp.ClientConnectionResetError "aiohttp.ClientConnectionResetError") – 연결이 닫히는 중인 경우.

    버전 3.0에서 변경: 이 메서드가 [coroutine](../python/glossary.md#term-coroutine "(in Python v3.15)")으로 바뀌었습니다

  **async send_str(*data*, *compress=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_ws.html#WebSocketResponse.send_str)**
    *data*를 [`TEXT`](websocket_utilities.md#aiohttp.WSMsgType.TEXT "aiohttp.WSMsgType.TEXT") 메시지로 피어에 보냅니다.

    **매개변수:**
      - **data** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 보낼 데이터.
      - **compress** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 단일 메시지에 특정 압축 수준을 설정합니다. `None`은 소켓별 설정을 재정의하지 않습니다.

    **예외 발생:**
      - [**RuntimeError**](../python/builtins/exceptions.md#RuntimeError "(in Python v3.15)") – 연결이 시작되지 않은 경우.
      - [**TypeError**](../python/builtins/exceptions.md#TypeError "(in Python v3.15)") – data가 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")이 아닌 경우
      - [**aiohttp.ClientConnectionResetError**](client_reference.md#aiohttp.ClientConnectionResetError "aiohttp.ClientConnectionResetError") – 연결이 닫히는 중인 경우.

    버전 3.0에서 변경: 이 메서드가 [coroutine](../python/glossary.md#term-coroutine "(in Python v3.15)")으로 바뀌었고 *compress* 매개변수가 추가되었습니다.

  **async send_bytes(*data*, *compress=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_ws.html#WebSocketResponse.send_bytes)**
    *data*를 [`BINARY`](websocket_utilities.md#aiohttp.WSMsgType.BINARY "aiohttp.WSMsgType.BINARY") 메시지로 피어에 보냅니다.

    **매개변수:**
      - **data** – 보낼 데이터.
      - **compress** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 단일 메시지에 특정 압축 수준을 설정합니다. `None`은 소켓별 설정을 재정의하지 않습니다.

    **예외 발생:**
      - [**RuntimeError**](../python/builtins/exceptions.md#RuntimeError "(in Python v3.15)") – 연결이 시작되지 않은 경우.
      - [**TypeError**](../python/builtins/exceptions.md#TypeError "(in Python v3.15)") – data가 [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)"), [`bytearray`](../python/builtins/stdtypes.md#bytearray "(in Python v3.15)"), [`memoryview`](../python/builtins/stdtypes.md#memoryview "(in Python v3.15)")가 아닌 경우.
      - [**aiohttp.ClientConnectionResetError**](client_reference.md#aiohttp.ClientConnectionResetError "aiohttp.ClientConnectionResetError") – 연결이 닫히는 중인 경우.

    버전 3.0에서 변경: 이 메서드가 [coroutine](../python/glossary.md#term-coroutine "(in Python v3.15)")으로 바뀌었고 *compress* 매개변수가 추가되었습니다.

  **async send_json(*data*, *compress=None*, *, *dumps=json.dumps*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_ws.html#WebSocketResponse.send_json)**
    *data*를 JSON 문자열로 피어에 보냅니다.

    **매개변수:**
      - **data** – 보낼 데이터.
      - **compress** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 단일 메시지에 특정 압축 수준을 설정합니다. `None`은 소켓별 설정을 재정의하지 않습니다.
      - **dumps** ([*collections.abc.Callable*](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")) – 객체를 받아 JSON 문자열을 반환하는 임의의 [callable](glossary.md#term-callable)(기본값은 [`json.dumps()`](../python/library/json.md#json.dumps "(in Python v3.15)")).

    **예외 발생:**
      - [**RuntimeError**](../python/builtins/exceptions.md#RuntimeError "(in Python v3.15)") – 연결이 시작되지 않은 경우.
      - [**ValueError**](../python/builtins/exceptions.md#ValueError "(in Python v3.15)") – data가 직렬화할 수 있는 객체가 아닌 경우
      - [**TypeError**](../python/builtins/exceptions.md#TypeError "(in Python v3.15)") – `dumps` 매개변수가 반환한 값이 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")이 아닌 경우
      - [**aiohttp.ClientConnectionResetError**](client_reference.md#aiohttp.ClientConnectionResetError "aiohttp.ClientConnectionResetError") – 연결이 닫히는 중인 경우.

    버전 3.0에서 변경: 이 메서드가 [coroutine](../python/glossary.md#term-coroutine "(in Python v3.15)")으로 바뀌었고 *compress* 매개변수가 추가되었습니다.

  **async send_json_bytes(*data*, *compress=None*, *, *dumps*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_ws.html#WebSocketResponse.send_json_bytes)**
    바이트를 반환하는 인코더를 사용해 *data*를 JSON 바이너리 프레임으로 피어에 보냅니다.

    **매개변수:**
      - **data** – 보낼 데이터.
      - **compress** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 단일 메시지에 특정 압축 수준을 설정합니다. `None`은 소켓별 설정을 재정의하지 않습니다.
      - **dumps** ([*collections.abc.Callable*](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")) – 객체를 받아 JSON을 [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")로 반환하는 임의의 [callable](glossary.md#term-callable)(예: `orjson.dumps`).

    **예외 발생:**
      - [**RuntimeError**](../python/builtins/exceptions.md#RuntimeError "(in Python v3.15)") – 연결이 시작되지 않은 경우.
      - [**ValueError**](../python/builtins/exceptions.md#ValueError "(in Python v3.15)") – data가 직렬화할 수 있는 객체가 아닌 경우
      - [**TypeError**](../python/builtins/exceptions.md#TypeError "(in Python v3.15)") – `dumps` 매개변수가 반환한 값이 [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")가 아닌 경우

  **async send_frame(*message*, *opcode*, *compress=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_ws.html#WebSocketResponse.send_frame)**
    [`WSMsgType`](websocket_utilities.md#aiohttp.WSMsgType "aiohttp.WSMsgType") 메시지 *message*를 피어에 보냅니다.

    이 메서드는 저수준이며, *message*의 올바른 메시지 유형을 따르는 바이트만 받으므로 주의해서 사용해야 합니다.

    이 메서드 대신 [`send_str()`](#aiohttp.web.WebSocketResponse.send_str "aiohttp.web.WebSocketResponse.send_str"), [`send_bytes()`](#aiohttp.web.WebSocketResponse.send_bytes "aiohttp.web.WebSocketResponse.send_bytes"), [`send_json()`](#aiohttp.web.WebSocketResponse.send_json "aiohttp.web.WebSocketResponse.send_json") 메서드를 사용할 것을 권장합니다.

    이 메서드의 주된 사용 사례는 이미 인코딩된 바이트를 디코딩했다가 다시 인코딩하지 않고 보내는 것입니다.

    **매개변수:**
      - **message** ([*bytes*](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")) – 보낼 메시지.
      - **opcode** ([*WSMsgType*](websocket_utilities.md#aiohttp.WSMsgType "aiohttp.WSMsgType")) – 메시지의 opcode.
      - **compress** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 단일 메시지에 특정 압축 수준을 설정합니다. `None`은 소켓별 설정을 재정의하지 않습니다.

    **예외 발생:**
      - [**RuntimeError**](../python/builtins/exceptions.md#RuntimeError "(in Python v3.15)") – 연결이 시작되지 않은 경우.
      - [**aiohttp.ClientConnectionResetError**](client_reference.md#aiohttp.ClientConnectionResetError "aiohttp.ClientConnectionResetError") – 연결이 닫히는 중인 경우.

    버전 3.11에 추가.

  **async close(*, *code=WSCloseCode.OK*, *message=b''*, *drain=True*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_ws.html#WebSocketResponse.close)**
    [`CLOSE`](websocket_utilities.md#aiohttp.WSMsgType.CLOSE "aiohttp.WSMsgType.CLOSE") 메시지를 보내 종료 핸드셰이크를 시작하는 [코루틴](../python/library/asyncio-task.md#coroutine "(in Python v3.15)")입니다.

    다른 태스크에서 close()를 호출해도 안전합니다.

    **매개변수:**
      - **code** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 종료 코드. [`WSCloseCode`](websocket_utilities.md#aiohttp.WSCloseCode "aiohttp.WSCloseCode")도 참고하세요.
      - **message** – *close* 메시지의 선택적 페이로드. [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")(*UTF-8* 인코딩 바이트로 변환됨) 또는 [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)").
      - **drain** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – 연결을 닫기 전에 나가는 버퍼를 비웁니다.

    **예외 발생:**
      [**RuntimeError**](../python/builtins/exceptions.md#RuntimeError "(in Python v3.15)") – 연결이 시작되지 않은 경우

  **async receive(*timeout=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_ws.html#WebSocketResponse.receive)**
    피어에서 올 *데이터* 메시지를 기다렸다가 반환하는 [코루틴](../python/library/asyncio-task.md#coroutine "(in Python v3.15)")입니다.

    이 코루틴은 메시지를 반환하지 않고 [`PING`](websocket_utilities.md#aiohttp.WSMsgType.PING "aiohttp.WSMsgType.PING"), [`PONG`](websocket_utilities.md#aiohttp.WSMsgType.PONG "aiohttp.WSMsgType.PONG"), [`CLOSE`](websocket_utilities.md#aiohttp.WSMsgType.CLOSE "aiohttp.WSMsgType.CLOSE")를 암시적으로 처리합니다.

    내부적으로 *핑퐁*을 처리하고 *종료 핸드셰이크*를 수행합니다.

    참고

    요청을 처리하는 태스크만 호출할 수 있습니다.

    **매개변수:**
      **timeout** –

      receive 작업의 타임아웃.

      이 타임아웃 값은 응답의 receive_timeout 어트리뷰트를 재정의합니다.

    **반환:**
      [`WSMessage`](websocket_utilities.md#aiohttp.WSMessage "aiohttp.WSMessage")

    **예외 발생:**
      - [**RuntimeError**](../python/builtins/exceptions.md#RuntimeError "(in Python v3.15)") – 연결이 시작되지 않은 경우
      - [**asyncio.TimeoutError**](../python/library/asyncio-exceptions.md#asyncio.TimeoutError "(in Python v3.15)") – 메시지를 받기 전에 타임아웃이 만료된 경우

  **async receive_str(*, *timeout=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_ws.html#WebSocketResponse.receive_str)**
    [`receive()`](#aiohttp.web.WebSocketResponse.receive "aiohttp.web.WebSocketResponse.receive")를 호출하면서 메시지 유형이 [`TEXT`](websocket_utilities.md#aiohttp.WSMsgType.TEXT "aiohttp.WSMsgType.TEXT")인지도 확인하는 [코루틴](../python/library/asyncio-task.md#coroutine "(in Python v3.15)")입니다.

    참고

    요청을 처리하는 태스크만 호출할 수 있습니다.

    **매개변수:**
      **timeout** –

      receive 작업의 타임아웃.

      이 타임아웃 값은 응답의 receive_timeout 어트리뷰트를 재정의합니다.

    **반환 str:**
      피어의 메시지 내용.

    **예외 발생:**
      - [**aiohttp.WSMessageTypeError**](client_reference.md#aiohttp.WSMessageTypeError "aiohttp.WSMessageTypeError") – 메시지가 [`TEXT`](websocket_utilities.md#aiohttp.WSMsgType.TEXT "aiohttp.WSMsgType.TEXT")가 아닌 경우.
      - [**asyncio.TimeoutError**](../python/library/asyncio-exceptions.md#asyncio.TimeoutError "(in Python v3.15)") – 메시지를 받기 전에 타임아웃이 만료된 경우

  **async receive_bytes(*, *timeout=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_ws.html#WebSocketResponse.receive_bytes)**
    [`receive()`](#aiohttp.web.WebSocketResponse.receive "aiohttp.web.WebSocketResponse.receive")를 호출하면서 메시지 유형이 [`BINARY`](websocket_utilities.md#aiohttp.WSMsgType.BINARY "aiohttp.WSMsgType.BINARY")인지도 확인하는 [코루틴](../python/library/asyncio-task.md#coroutine "(in Python v3.15)")입니다.

    참고

    요청을 처리하는 태스크만 호출할 수 있습니다.

    **매개변수:**
      **timeout** –

      receive 작업의 타임아웃.

      이 타임아웃 값은 응답의 receive_timeout 어트리뷰트를 재정의합니다.

    **반환 bytes:**
      피어의 메시지 내용.

    **예외 발생:**
      - [**aiohttp.WSMessageTypeError**](client_reference.md#aiohttp.WSMessageTypeError "aiohttp.WSMessageTypeError") – 메시지가 [`BINARY`](websocket_utilities.md#aiohttp.WSMsgType.BINARY "aiohttp.WSMsgType.BINARY")가 아닌 경우.
      - [**asyncio.TimeoutError**](../python/library/asyncio-exceptions.md#asyncio.TimeoutError "(in Python v3.15)") – 메시지를 받기 전에 타임아웃이 만료된 경우

  **async receive_json(*, *loads=json.loads*, *timeout=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_ws.html#WebSocketResponse.receive_json)**
    [`receive_str()`](#aiohttp.web.WebSocketResponse.receive_str "aiohttp.web.WebSocketResponse.receive_str")을 호출하고 JSON 문자열을 Python dict로 로드하는 [코루틴](../python/library/asyncio-task.md#coroutine "(in Python v3.15)")입니다.

    참고

    요청을 처리하는 태스크만 호출할 수 있습니다.

    **매개변수:**
      - **loads** ([*collections.abc.Callable*](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")) – [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")을 받아 파싱한 JSON을 담은 [`dict`](../python/builtins/stdtypes.md#dict "(in Python v3.15)")를 반환하는 임의의 [callable](glossary.md#term-callable)(기본값은 [`json.loads()`](../python/library/json.md#json.loads "(in Python v3.15)")).
      - **timeout** –

        receive 작업의 타임아웃.

        이 타임아웃 값은 응답의 receive_timeout 어트리뷰트를 재정의합니다.

    **반환 dict:**
      로드한 JSON 콘텐츠

    **예외 발생:**
      - [**TypeError**](../python/builtins/exceptions.md#TypeError "(in Python v3.15)") – 메시지가 [`BINARY`](websocket_utilities.md#aiohttp.WSMsgType.BINARY "aiohttp.WSMsgType.BINARY")인 경우.
      - [**ValueError**](../python/builtins/exceptions.md#ValueError "(in Python v3.15)") – 메시지가 유효한 JSON이 아닌 경우.
      - [**asyncio.TimeoutError**](../python/library/asyncio-exceptions.md#asyncio.TimeoutError "(in Python v3.15)") – 메시지를 받기 전에 타임아웃이 만료된 경우

더 보기

[웹소켓 처리하기](web_quickstart.md#aiohttp-web-websockets)

**class aiohttp.web.WebSocketReady[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_ws.html#WebSocketReady)**
  [`WebSocketResponse.can_prepare()`](#aiohttp.web.WebSocketResponse.can_prepare "aiohttp.web.WebSocketResponse.can_prepare")의 결과를 반환하기 위한 네임드 튜플입니다.

  [`bool`](../python/builtins/functions.md#bool "(in Python v3.15)") 검사가 구현되어 있습니다. 예:

  ```python
  if not await ws.can_prepare(...):
      cannot_start_websocket()
  ```

  **ok**
    웹소켓 연결을 수립할 수 있으면 `True`, 그렇지 않으면 `False`.

  **protocol**
    선택된 웹소켓 하위 프로토콜을 나타내는 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)").

  더 보기

  [`WebSocketResponse.can_prepare()`](#aiohttp.web.WebSocketResponse.can_prepare "aiohttp.web.WebSocketResponse.can_prepare")

**aiohttp.web.json_response([*data*, ]*, *text=None*, *body=None*, *status=200*, *reason=None*, *headers=None*, *content_type='application/json'*, *dumps=json.dumps*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_response.html#json_response)**

미리 정의된 `'application/json'` 콘텐츠 유형과 `dumps` 매개변수(기본값은 [`json.dumps()`](../python/library/json.md#json.dumps "(in Python v3.15)"))로 인코딩한 *data*를 담은 [`Response`](#aiohttp.web.Response "aiohttp.web.Response")를 반환합니다.

### HTTP 예외

핸들러 안에서 HTTP 예외 인스턴스를 발생시켜 오류를 반환할 수도 있습니다.

**class aiohttp.web.HTTPException(*, *headers=None*, *reason=None*, *text=None*, *content_type=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_exceptions.html#HTTPException)**
  저수준 HTTP 실패입니다.

  **매개변수:**
    - **headers** ([*dict*](../python/builtins/stdtypes.md#dict "(in Python v3.15)") *or* [*multidict.CIMultiDict*](https://multidict.aio-libs.org/en/stable/multidict/#multidict.CIMultiDict "(multidict에서)")) – 응답의 헤더
    - **reason** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 응답에 포함되는 사유
    - **text** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 응답의 본문
    - **content_type** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 응답의 콘텐츠 유형. [`Response`](#aiohttp.web.Response "aiohttp.web.Response") 초기화 메서드에 그대로 전달됩니다.

  [예외](web_quickstart.md#aiohttp-web-exceptions)에 설명된 표준 HTTP 응답 코드에 대한 `HTTPException`의 서브클래스들이 있으며, 특정 HTTP 응답 코드로 응답하려면 해당하는 예외 타입을 발생시키기만 하면 됩니다.

  `HTTPException`은 [`Response`](#aiohttp.web.Response "aiohttp.web.Response")의 서브클래스이므로 응답의 세부 사항을 직접 조작할 수 있는 메서드와 프로퍼티를 담고 있습니다.

  **status_code**
    이 예외 클래스의 HTTP 상태 코드. 이 어트리뷰트는 보통 클래스 수준에서 정의됩니다. `self.status_code`가 [`Response`](#aiohttp.web.Response "aiohttp.web.Response") 초기화 메서드에 전달됩니다.

**aiohttp.web.json_bytes_response([*data*, ]*, *dumps*, *body=None*, *status=200*, *reason=None*, *headers=None*, *content_type='application/json'*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_response.html#json_bytes_response)**

미리 정의된 `'application/json'` 콘텐츠 유형과 `dumps` 매개변수로 인코딩한 *data*를 담은 [`Response`](#aiohttp.web.Response "aiohttp.web.Response")를 반환합니다. `dumps`는 [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")를 직접 반환해야 합니다(예: `orjson.dumps`).

JSON 인코더가 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") 대신 [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")를 반환할 때 사용하면 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")에서 [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")로 인코딩하는 오버헤드를 피할 수 있습니다.

**class aiohttp.web.ResponseKey(*name*, *t*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/helpers.html#ResponseKey)**
  [`Response`](#aiohttp.web.Response "aiohttp.web.Response")에서 사용하는 키.

  자세한 내용은 [`AppKey`](#aiohttp.web.AppKey "aiohttp.web.AppKey")를 참고하세요.

## 애플리케이션과 라우터

**class aiohttp.web.Application(*, *logger=<default>*, *router=None*, *middlewares=()*, *handler_args=None*, *client_max_size=10242*, *client_max_fields=1000*, *loop=None*, *debug=...*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_app.html#Application)**
  애플리케이션은 웹 서버의 동의어입니다.

  완전히 동작하는 예를 얻으려면 *애플리케이션*을 만들고, 지원하는 url을 *라우터*에 등록한 뒤, [`aiohttp.web.run_app()`](#aiohttp.web.run_app "aiohttp.web.run_app")이나 [`aiohttp.web.AppRunner`](#aiohttp.web.AppRunner "aiohttp.web.AppRunner")에 전달해야 합니다.

  *애플리케이션*은 *라우터* 인스턴스와 애플리케이션이 종료되는 동안 호출될 콜백의 리스트를 담고 있습니다.

  이 클래스는 [`dict`](../python/builtins/stdtypes.md#dict "(in Python v3.15)")와 비슷한 객체이므로, 임의의 속성을 저장해 두고 나중에 [핸들러](web_quickstart.md#aiohttp-web-handler)에서 [`Request.app`](#aiohttp.web.Request.app "aiohttp.web.Request.app") 프로퍼티로 접근하는 식으로 전역으로 [데이터를 공유](web_advanced.md#aiohttp-web-data-sharing)하는 데 사용할 수 있습니다:

  ```python
  app = Application()
  database = AppKey("database", AsyncEngine)
  app[database] = await create_async_engine(db_url)

  async def handler(request):
      async with request.app[database].begin() as conn:
          await conn.execute("DELETE * FROM table")
  ```

  [`dict`](../python/builtins/stdtypes.md#dict "(in Python v3.15)")와 비슷한 객체이지만 dict처럼 `copy()`로 복제할 수는 없습니다.

  이 클래스는 [`dict`](../python/builtins/stdtypes.md#dict "(in Python v3.15)")를 상속합니다.

  **매개변수:**
    - **logger** –

      애플리케이션 로그를 저장하기 위한 [`logging.Logger`](../python/library/logging.md#logging.Logger "(in Python v3.15)") 인스턴스.

      기본값은 `logging.getLogger("aiohttp.web")`입니다
    - **router** –

      **[`aiohttp.abc.AbstractRouter`](abc.md#aiohttp.abc.AbstractRouter "aiohttp.abc.AbstractRouter") 인스턴스.**
        *router*가 `None`이면 시스템이 기본으로 [`UrlDispatcher`](#aiohttp.web.UrlDispatcher "aiohttp.web.UrlDispatcher")를 만듭니다.

      버전 3.3부터 폐지됨: 사용자 지정 라우터 지원은 사용이 중단되었으며, 이 매개변수는 4.0에서 제거될 예정입니다.
    - **middlewares** – 미들웨어 팩토리의 [`list`](../python/builtins/stdtypes.md#list "(in Python v3.15)"). 자세한 내용은 [미들웨어](web_advanced.md#aiohttp-web-middlewares)를 참고하세요.
    - **handler_args** – [`Application.make_handler()`](#aiohttp.web.Application.make_handler "aiohttp.web.Application.make_handler")의 키워드 인자를 재정의하는 딕셔너리형 객체
    - **client_max_size** – 요청에서 클라이언트의 최대 크기(바이트). POST 요청이 이 값을 초과하면 HTTPRequestEntityTooLarge 예외를 발생시킵니다.
    - **client_max_fields** –

      urlencoded 쌍과 멀티파트 파트를 모두 세어, [`BaseRequest.post()`](#aiohttp.web.BaseRequest.post "aiohttp.web.BaseRequest.post")가 받아들이는 폼 필드의 최대 개수. urlencoded 본문에서는 빈 것을 포함해 `&`로 구분된 모든 조각을 세므로, 필드를 디코딩하기 전에 검사가 이루어집니다. POST 요청이 이 값을 초과하면 HTTPRequestEntityTooLarge 예외를 발생시킵니다. `0`은 제한을 비활성화합니다. 기본값은 `1000`입니다.

      버전 3.14.4에 추가.
    - **loop** –

      이벤트 루프

      버전 2.0부터 폐지됨: 이 매개변수는 사용이 중단되었습니다. 루프는 동결(freeze) 단계에서 설정됩니다.
    - **debug** –

      디버그 모드를 전환합니다.

      버전 3.5부터 폐지됨: 대신 asyncio의 [디버그 모드](../python/library/asyncio-dev.md#asyncio-debug-mode "(in Python v3.15)")를 사용하세요.

  **router**
    *라우터 인스턴스*를 반환하는 읽기 전용 프로퍼티.

  **logger**
    애플리케이션 로그를 저장하기 위한 [`logging.Logger`](../python/library/logging.md#logging.Logger "(in Python v3.15)") 인스턴스.

  **loop**
    HTTP 요청을 처리하는 데 사용하는 [이벤트 루프](../python/library/asyncio-eventloop.md#asyncio-event-loop "(in Python v3.15)").

    버전 3.5부터 폐지됨.

  **debug**
    디버그 모드가 켜져 있는지 꺼져 있는지를 나타내는 불리언 값.

    버전 3.5부터 폐지됨: 대신 asyncio의 [디버그 모드](../python/library/asyncio-dev.md#asyncio-debug-mode "(in Python v3.15)")를 사용하세요.

  **on_response_prepare**
    [`StreamResponse.prepare()`](#aiohttp.web.StreamResponse.prepare "aiohttp.web.StreamResponse.prepare")가 끝날 무렵 *request*와 *response* 매개변수와 함께 발생하는 [`Signal`](https://aiosignal.readthedocs.io/en/stable/index.html#aiosignal.Signal "(aiosignal에서)"). 예를 들어 각 응답에 사용자 지정 헤더를 추가하거나, 헤더를 클라이언트에 보내기 직전에 애플리케이션이 계산한 기본 헤더를 수정하는 데 사용할 수 있습니다.

    시그널 핸들러는 다음 시그니처를 가져야 합니다:

    ```python
    async def on_prepare(request, response):
        pass
    ```

    참고

    헤더는 이 콜백들이 실행된 직후에 기록됩니다. 따라서 응답의 콘텐츠를 수정했다면 그에 맞게 Content-Length 헤더 등을 조정해야 할 수 있습니다. aiohttp는 이 시점부터 헤더를 갱신하지 않습니다.

  **on_startup**
    애플리케이션 시작 시 발생하는 [`Signal`](https://aiosignal.readthedocs.io/en/stable/index.html#aiosignal.Signal "(aiosignal에서)").

    구독자는 이 시그널을 사용해 애플리케이션이 시작된 직후 애플리케이션의 요청 핸들러와 함께 이벤트 루프에서 백그라운드 태스크를 실행할 수 있습니다.

    시그널 핸들러는 다음 시그니처를 가져야 합니다:

    ```python
    async def on_startup(app):
        pass
    ```

    더 보기

    [시그널](web_advanced.md#aiohttp-web-signals).

  **on_shutdown**
    애플리케이션 종료 시 발생하는 [`Signal`](https://aiosignal.readthedocs.io/en/stable/index.html#aiosignal.Signal "(aiosignal에서)").

    구독자는 이 시그널을 사용해 웹소켓이나 데이터 스트리밍처럼 오래 실행되는 연결을 정상적으로 닫을 수 있습니다.

    시그널 핸들러는 다음 시그니처를 가져야 합니다:

    ```python
    async def on_shutdown(app):
        pass
    ```

    어떤 [web-handler](glossary.md#term-web-handler)가 아직 살아 있는지, 그것들을 어떻게 제대로 끝낼지는 최종 사용자가 알아내야 합니다.

    오래 실행되는 핸들러의 목록을 [`Application`](#aiohttp.web.Application "aiohttp.web.Application") 딕셔너리에 유지할 것을 권장합니다.

    더 보기

    [정상 종료](web_advanced.md#aiohttp-web-graceful-shutdown)과 [`on_cleanup`](#aiohttp.web.Application.on_cleanup "aiohttp.web.Application.on_cleanup").

  **on_cleanup**
    애플리케이션 정리 시 발생하는 [`Signal`](https://aiosignal.readthedocs.io/en/stable/index.html#aiosignal.Signal "(aiosignal에서)").

    구독자는 이 시그널을 사용해 데이터베이스 서버 등에 대한 연결을 정상적으로 닫을 수 있습니다.

    시그널 핸들러는 다음 시그니처를 가져야 합니다:

    ```python
    async def on_cleanup(app):
        pass
    ```

    더 보기

    [시그널](web_advanced.md#aiohttp-web-signals)와 [`on_shutdown`](#aiohttp.web.Application.on_shutdown "aiohttp.web.Application.on_shutdown").

  **cleanup_ctx**
    *시작*/*정리* 처리를 위한 *컨텍스트 제너레이터*의 리스트.

    시그널 핸들러는 다음 시그니처를 가져야 합니다:

    ```python
    @contextlib.asynccontextmanager
    async def context(app: web.Application) -> AsyncIterator[None]:
        # do startup stuff
        yield
        # do cleanup
    ```

    버전 3.1에 추가.

    더 보기

    [정리 컨텍스트](web_advanced.md#aiohttp-web-cleanup-ctx).

  **add_subapp(*prefix*, *subapp*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_app.html#Application.add_subapp)**
    주어진 경로 *prefix* 아래에 중첩된 하위 애플리케이션을 등록합니다.

    해석 과정에서 요청의 경로가 *prefix*로 시작하면 이후의 해석은 *subapp*으로 넘어갑니다.

    **매개변수:**
      - **prefix** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 리소스 경로의 접두사.
      - **subapp** ([*Application*](#aiohttp.web.Application "aiohttp.web.Application")) – *prefix* 아래에 연결되는 중첩 애플리케이션.

    **반환:**
      [`PrefixedSubAppResource`](#aiohttp.web.PrefixedSubAppResource "aiohttp.web.PrefixedSubAppResource") 인스턴스.

  **add_domain(*domain*, *subapp*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_app.html#Application.add_domain)**
    도메인 이름이나 도메인 이름 마스크를 담당하는 중첩된 하위 애플리케이션을 등록합니다.

    해석 과정에서 request.headers[‘host’]가 *domain* 패턴과 일치하면 이후의 해석은 *subapp*으로 넘어갑니다.

    경고

    이 메서드로 많은 도메인을 등록하면 핸들러 라우팅에 성능 문제가 생길 수 있습니다. 서로 다른 도메인을 위한 애플리케이션이 상당히 많다면, 하위 애플리케이션으로 등록하는 대신 (Nginx 같은) 리버스 프록시로 각 앱에 라우팅하는 방안을 고려해 보세요.

    **매개변수:**
      - **domain** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 리소스의 도메인 또는 도메인 마스크.
      - **subapp** ([*Application*](#aiohttp.web.Application "aiohttp.web.Application")) – 중첩 애플리케이션.

    **반환:**
      `MatchedSubAppResource` 인스턴스.

  **add_routes(*routes_table*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_app.html#Application.add_routes)**
    *routes_table*의 라우트 정의를 등록합니다.

    테이블은 [`RouteDef`](#aiohttp.web.RouteDef "aiohttp.web.RouteDef") 항목의 [`list`](../python/builtins/stdtypes.md#list "(in Python v3.15)")이거나 [`RouteTableDef`](#aiohttp.web.RouteTableDef "aiohttp.web.RouteTableDef")입니다.

    **반환:**
      등록된 [`AbstractRoute`](#aiohttp.web.AbstractRoute "aiohttp.web.AbstractRoute") 인스턴스의 [`list`](../python/builtins/stdtypes.md#list "(in Python v3.15)").

    이 메서드는 `app.router.add_routes(routes_table)`의 축약형입니다. [`UrlDispatcher.add_routes()`](#aiohttp.web.UrlDispatcher.add_routes "aiohttp.web.UrlDispatcher.add_routes")도 참고하세요.

    버전 3.1에 추가.

    버전 3.7에서 변경: 반환값이 `None`에서 [`AbstractRoute`](#aiohttp.web.AbstractRoute "aiohttp.web.AbstractRoute") 인스턴스의 [`list`](../python/builtins/stdtypes.md#list "(in Python v3.15)")로 변경되었습니다.

  **make_handler(*loop=None*, *kwargs*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_app.html#Application.make_handler)**
    요청을 처리하기 위한 HTTP 프로토콜 팩토리를 만듭니다.

    **매개변수:**
      - **loop** –

        HTTP 요청을 처리하는 데 사용하는 [이벤트 루프](../python/library/asyncio-eventloop.md#asyncio-event-loop "(in Python v3.15)").

        매개변수가 `None`이면 [`asyncio.get_event_loop()`](../python/library/asyncio-eventloop.md#asyncio.get_event_loop "(in Python v3.15)")로 기본 이벤트 루프를 가져옵니다.

        버전 2.0부터 폐지됨.
      - **tcp_keepalive** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – TCP Keep-Alive를 활성화합니다. 기본값: `True`.
      - **keepalive_timeout** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – Keep-Alive 연결을 닫기까지의 시간(초). 기본값: `75`초(NGINX의 기본값).
      - **logger** – 사용자 지정 로거 객체. 기본값: `aiohttp.log.server_logger`.
      - **access_log** – 사용자 지정 로깅 객체. 기본값: `aiohttp.log.access_logger`.
      - **access_log_class** – access_logger의 클래스. 기본값: `aiohttp.helpers.AccessLogger`. [`aiohttp.abc.AbstractAccessLogger`](abc.md#aiohttp.abc.AbstractAccessLogger "aiohttp.abc.AbstractAccessLogger")의 서브클래스여야 합니다.
      - **access_log_format** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 액세스 로그 형식 문자열. 기본값: `helpers.AccessLogger.LOG_FORMAT`.
      - **max_line_size** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 선택적 최대 헤더 줄 크기. 기본값: `8190`.
      - **max_headers** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 선택적 최대 헤더 크기. 기본값: `32768`.
      - **max_field_size** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 선택적 최대 헤더 필드 크기. 기본값: `8190`.
      - **lingering_time** ([*float*](../python/builtins/functions.md#float "(in Python v3.15)")) – 지연 닫기(lingering close)가 켜져 있을 때 서버가 클라이언트에서 오는 추가 데이터를 읽고 무시하는 최대 시간. 서버 채널을 닫을 때의 지연을 비활성화하려면 `0`을 사용하세요.

    메서드의 결과를 `create_server()`에 *protocol_factory*로 전달해야 합니다. 예:

    ```python
    loop = asyncio.get_event_loop()

    app = Application()

    # setup route table
    # app.router.add_route(...)

    await loop.create_server(app.make_handler(),
                             '0.0.0.0', 8080)
    ```

    버전 3.2부터 폐지됨: 이 메서드는 사용이 중단되었으며 앞으로의 aiohttp 버전에서 제거될 예정입니다. 대신 [애플리케이션 러너](web_advanced.md#aiohttp-web-app-runners)를 사용하세요.

  **async startup()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_app.html#Application.startup)**
    애플리케이션의 요청 핸들러와 함께 호출될 [코루틴](../python/library/asyncio-task.md#coroutine "(in Python v3.15)")입니다.

    이 메서드의 목적은 [`on_startup`](#aiohttp.web.Application.on_startup "aiohttp.web.Application.on_startup") 시그널 핸들러를 호출하는 것입니다.

  **async shutdown()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_app.html#Application.shutdown)**
    서버를 중지할 때, 단 [`cleanup()`](#aiohttp.web.Application.cleanup "aiohttp.web.Application.cleanup") 전에 호출해야 하는 [코루틴](../python/library/asyncio-task.md#coroutine "(in Python v3.15)")입니다.

    이 메서드의 목적은 [`on_shutdown`](#aiohttp.web.Application.on_shutdown "aiohttp.web.Application.on_shutdown") 시그널 핸들러를 호출하는 것입니다.

  **async cleanup()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_app.html#Application.cleanup)**
    서버를 중지할 때, 단 [`shutdown()`](#aiohttp.web.Application.shutdown "aiohttp.web.Application.shutdown") 뒤에 호출해야 하는 [코루틴](../python/library/asyncio-task.md#coroutine "(in Python v3.15)")입니다.

    이 메서드의 목적은 [`on_cleanup`](#aiohttp.web.Application.on_cleanup "aiohttp.web.Application.on_cleanup") 시그널 핸들러를 호출하는 것입니다.

  참고

  애플리케이션 객체에는 [`router`](#aiohttp.web.Application.router "aiohttp.web.Application.router") 어트리뷰트가 있지만 `add_route()` 메서드는 없습니다. 서로 다른 라우터 구현(url 매칭이 아니라 순회 기반인 것까지도)을 지원하고 싶기 때문입니다.

  그래서 [`AbstractRouter`](abc.md#aiohttp.abc.AbstractRouter "aiohttp.abc.AbstractRouter")의 ABC는 아주 단순합니다. [`aiohttp.abc.AbstractRouter.resolve()`](abc.md#aiohttp.abc.AbstractRouter.resolve "aiohttp.abc.AbstractRouter.resolve") 코루틴만 있으면 됩니다.

  라우트를 추가하거나 역으로 해석하는(라우트 이름으로 URL을 얻는) 메서드는 없습니다. 그것들은 모두 라우터 구현의 세부 사항입니다(물론 애플리케이션에 쓸 라우터를 고른 뒤에는 그 메서드들을 다루어야 합니다).

**class aiohttp.web.AppKey(*name*, *t*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/helpers.html#AppKey)**
  이 클래스는 [`Application`](#aiohttp.web.Application "aiohttp.web.Application")의 키에 사용해야 합니다. (mypy 같은) 타입 검사기로 코드를 검사할 때 str 키 대신 쓸 수 있는 타입 안전한 대안을 제공합니다. 또한 다른 라이브러리 등의 키와 이름이 충돌하는 것도 막아 줍니다.

  **매개변수:**
    - **name** – 디버깅에 도움이 되는 이름. 변수 이름과 같아야 합니다([`typing.TypeVar`](../python/library/typing.md#typing.TypeVar "(in Python v3.15)")를 사용하는 방식과 비슷합니다).
    - **t** – dict의 값에 사용해야 하는 타입(예: str, Iterator[int] 등)

**class aiohttp.web.Server[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_server.html#Server)**
  `create_server()`와 호환되는 프로토콜 팩토리입니다.

  이 클래스는 HTTP 연결을 처리할 수 있는 HTTP 프로토콜 객체를 만드는 일을 담당합니다.

  **connections**
    현재 열려 있는 모든 연결의 리스트.

  **requests_count**
    처리한 요청의 수.

  **async shutdown(*timeout*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_server.html#Server.shutdown)**
    열린 연결을 모두 닫기 위해 호출해야 하는 [코루틴](../python/library/asyncio-task.md#coroutine "(in Python v3.15)")입니다.

**class aiohttp.web.UrlDispatcher[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_urldispatcher.html#UrlDispatcher)**
  URL을 [핸들러](web_quickstart.md#aiohttp-web-handler)로 디스패치하기 위해 [`aiohttp.web`](web.md#module-aiohttp.web "aiohttp.web")은 *라우터*를 사용합니다. 라우터는 [`AbstractRouter`](abc.md#aiohttp.abc.AbstractRouter "aiohttp.abc.AbstractRouter") 인터페이스를 구현하는 임의의 객체입니다.

  이 클래스는 단순한 url 매칭 라우터로, *이름 있는 라우트*에 접근하기 위한 [`collections.abc.Mapping`](../python/library/collections.abc.md#collections.abc.Mapping "(in Python v3.15)")을 구현합니다.

  [`Application`](#aiohttp.web.Application "aiohttp.web.Application")은 기본적으로 이 클래스를 [`router()`](#aiohttp.web.Application.router "aiohttp.web.Application.router")로 사용합니다.

  [`Application`](#aiohttp.web.Application "aiohttp.web.Application")을 실행하기 전에 먼저 [`add_route()`](#aiohttp.web.UrlDispatcher.add_route "aiohttp.web.UrlDispatcher.add_route")와 [`add_static()`](#aiohttp.web.UrlDispatcher.add_static "aiohttp.web.UrlDispatcher.add_static")을 호출해 *라우트 테이블*을 채워야 합니다.

  [핸들러](web_quickstart.md#aiohttp-web-handler) 조회는 추가된 *라우트*를 FIFO 순서로 순회하며 수행됩니다. 처음으로 일치하는 *라우트*를 사용해 해당하는 *핸들러*를 호출합니다.

  라우트를 만들 때 *name* 매개변수를 지정하면 결과는 *이름 있는 라우트*가 됩니다.

  *이름 있는 라우트*는 `app.router[name]` 호출로 가져올 수 있고, 존재 여부는 `name in app.router` 등으로 확인할 수 있습니다.

  더 보기

  [라우트 클래스](#aiohttp-web-route)

  **add_resource(*path*, *, *name=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_urldispatcher.html#UrlDispatcher.add_resource)**
    라우트 테이블의 끝에 [resource](glossary.md#term-resource)를 추가합니다.

    *path*는 `'/a/b/c'` 같은 *상수* 문자열이거나 `'/a/{var}'` 같은 *가변 규칙*일 수 있습니다([가변 경로 처리하기](web_quickstart.md#aiohttp-web-variable-handler) 참고)

    **매개변수:**
      - **path** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 리소스 경로 명세.
      - **name** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 선택적 리소스 이름.

    **반환:**
      생성된 리소스 인스턴스([`PlainResource`](#aiohttp.web.PlainResource "aiohttp.web.PlainResource") 또는 [`DynamicResource`](#aiohttp.web.DynamicResource "aiohttp.web.DynamicResource")).

  **add_route(*method*, *path*, *handler*, *, *name=None*, *expect_handler=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_urldispatcher.html#UrlDispatcher.add_route)**
    라우트 테이블의 끝에 [핸들러](web_quickstart.md#aiohttp-web-handler)를 추가합니다.

    ***path*는 `'/a/b/c'` 같은 *상수* 문자열이거나**
      `'/a/{var}'` 같은 *가변 규칙*일 수 있습니다([가변 경로 처리하기](web_quickstart.md#aiohttp-web-variable-handler) 참고)

    주의하세요: *handler*가 일반 함수이면 내부적으로 코루틴으로 변환됩니다.

    **매개변수:**
      - **method** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) –

        라우트의 HTTP 메서드. `'GET'`, `'POST'`, `'PUT'`, `'DELETE'`, `'PATCH'`, `'HEAD'`, `'OPTIONS'` 중 하나이거나 모든 메서드를 뜻하는 `'*'`여야 합니다.

        이 매개변수는 대소문자를 구분하지 않으므로 `'GET'`뿐만 아니라 `'get'`도 넣을 수 있습니다.
      - **path** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 라우트 경로. 슬래시(`'/'`)로 시작해야 합니다.
      - **handler** ([*collections.abc.Callable*](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")) – 라우트 핸들러.
      - **name** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 선택적 라우트 이름.
      - **expect_handler** ([*collections.abc.Coroutine*](../python/library/collections.abc.md#collections.abc.Coroutine "(in Python v3.15)")) – 선택적 *expect* 헤더 핸들러.

    **반환:**
      새 [`AbstractRoute`](#aiohttp.web.AbstractRoute "aiohttp.web.AbstractRoute") 인스턴스.

  **add_routes(*routes_table*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_urldispatcher.html#UrlDispatcher.add_routes)**
    *routes_table*의 라우트 정의를 등록합니다.

    테이블은 [`RouteDef`](#aiohttp.web.RouteDef "aiohttp.web.RouteDef") 항목의 [`list`](../python/builtins/stdtypes.md#list "(in Python v3.15)")이거나 [`RouteTableDef`](#aiohttp.web.RouteTableDef "aiohttp.web.RouteTableDef")입니다.

    **반환:**
      등록된 [`AbstractRoute`](#aiohttp.web.AbstractRoute "aiohttp.web.AbstractRoute") 인스턴스의 [`list`](../python/builtins/stdtypes.md#list "(in Python v3.15)").

    버전 2.3에 추가.

    버전 3.7에서 변경: 반환값이 `None`에서 [`AbstractRoute`](#aiohttp.web.AbstractRoute "aiohttp.web.AbstractRoute") 인스턴스의 [`list`](../python/builtins/stdtypes.md#list "(in Python v3.15)")로 변경되었습니다.

  **add_get(*path*, *handler*, *, *name=None*, *allow_head=True*, *kwargs*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_urldispatcher.html#UrlDispatcher.add_get)**
    GET 핸들러를 추가하는 축약형. `method`를 `'GET'`으로 하여 [`add_route()`](#aiohttp.web.UrlDispatcher.add_route "aiohttp.web.UrlDispatcher.add_route")를 호출합니다.

    *allow_head*가 `True`(기본값)이면 GET과 같은 핸들러로 HEAD 메서드의 라우트를 추가합니다.

    *name*을 제공하면 HEAD 라우트의 이름에는 `'-head'`가 접미사로 붙습니다. 예를 들어 `router.add_get(path, handler, name='route')` 호출은 두 라우트를 추가합니다. 첫 번째는 이름이 `'route'`인 GET 라우트이고, 두 번째는 이름이 `'route-head'`인 HEAD 라우트입니다.

  **add_post(*path*, *handler*, *kwargs*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_urldispatcher.html#UrlDispatcher.add_post)**
    POST 핸들러를 추가하는 축약형. [`add_route()`](#aiohttp.web.UrlDispatcher.add_route "aiohttp.web.UrlDispatcher.add_route")를

    `method`를 `'POST'`로 하여 호출합니다.

  **add_head(*path*, *handler*, *kwargs*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_urldispatcher.html#UrlDispatcher.add_head)**
    HEAD 핸들러를 추가하는 축약형. `method`를 `'HEAD'`로 하여 [`add_route()`](#aiohttp.web.UrlDispatcher.add_route "aiohttp.web.UrlDispatcher.add_route")를 호출합니다.

  **add_put(*path*, *handler*, *kwargs*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_urldispatcher.html#UrlDispatcher.add_put)**
    PUT 핸들러를 추가하는 축약형. `method`를 `'PUT'`으로 하여 [`add_route()`](#aiohttp.web.UrlDispatcher.add_route "aiohttp.web.UrlDispatcher.add_route")를 호출합니다.

  **add_patch(*path*, *handler*, *kwargs*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_urldispatcher.html#UrlDispatcher.add_patch)**
    PATCH 핸들러를 추가하는 축약형. `method`를 `'PATCH'`로 하여 [`add_route()`](#aiohttp.web.UrlDispatcher.add_route "aiohttp.web.UrlDispatcher.add_route")를 호출합니다.

  **add_delete(*path*, *handler*, *kwargs*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_urldispatcher.html#UrlDispatcher.add_delete)**
    DELETE 핸들러를 추가하는 축약형. `method`를 `'DELETE'`로 하여 [`add_route()`](#aiohttp.web.UrlDispatcher.add_route "aiohttp.web.UrlDispatcher.add_route")를 호출합니다.

  **add_view(*path*, *handler*, *kwargs*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_urldispatcher.html#UrlDispatcher.add_view)**
    클래스 기반 뷰 핸들러를 추가하는 축약형. `method`를 `'*'`로 하여 [`add_route()`](#aiohttp.web.UrlDispatcher.add_route "aiohttp.web.UrlDispatcher.add_route")를 호출합니다.

    버전 3.0에 추가.

  **add_static(*prefix*, *path*, *, *name=None*, *expect_handler=None*, *chunk_size=256 * 1024*, *show_index=False*, *follow_symlinks=False*, *append_version=False*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_urldispatcher.html#UrlDispatcher.add_static)**
    정적 파일을 반환하기 위한 라우터와 핸들러를 추가합니다.

    이미지, javascript, css 파일 같은 정적 콘텐츠를 제공할 때 유용합니다.

    이를 지원하는 플랫폼에서 핸들러는 `sendfile` 시스템 호출을 사용해 파일을 더 효율적으로 전송합니다.

    상황에 따라서는 플랫폼이 지원하더라도 `sendfile` 시스템 호출의 사용을 피해야 할 수 있습니다. 환경 변수 `AIOHTTP_NOSENDFILE=1`을 설정하면 됩니다.

    요청된 경로에 `.br`이나 `.gz` 확장자로 된 Brotli 또는 gzip 압축 버전의 정적 콘텐츠가 있으면 그것을 응답에 사용합니다. 두 파일이 모두 있으면 gzip보다 Brotli를 우선합니다.

    경고

    [`add_static()`](#aiohttp.web.UrlDispatcher.add_static "aiohttp.web.UrlDispatcher.add_static")은 개발용으로만 사용하세요. 프로덕션에서 정적 콘텐츠는 *nginx*나 *apache* 같은 웹 서버가 처리해야 합니다. 그런 웹 서버는 정적 자산에 대해 훨씬 나은 성능과 보안을 제공할 수 있습니다. 과거 aiohttp의 보안 취약점 중 여러 건은 [`add_static()`](#aiohttp.web.UrlDispatcher.add_static "aiohttp.web.UrlDispatcher.add_static")을 사용하는 애플리케이션에만 영향을 주었습니다.

    **매개변수:**
      - **prefix** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 처리할 정적 파일의 URL 경로 접두사
      - **path** – 처리할 정적 파일을 담고 있는 파일 시스템의 폴더 경로, [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") 또는 [`pathlib.Path`](../python/library/pathlib.md#pathlib.Path "(in Python v3.15)").
      - **name** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 선택적 라우트 이름.
      - **expect_handler** ([*collections.abc.Coroutine*](../python/library/collections.abc.md#collections.abc.Coroutine "(in Python v3.15)")) – 선택적 *expect* 헤더 핸들러.
      - **chunk_size** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) –

        파일 다운로드의 단일 청크 크기. 기본값은 256Kb입니다.

        *chunk_size* 매개변수를 예를 들어 1Mb로 늘리면 파일 다운로드 속도가 빨라질 수 있지만 메모리를 더 많이 소비합니다.
      - **show_index** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – 디렉터리의 색인을 보여 주도록 허용하는 플래그. 기본적으로 허용되지 않으며 디렉터리에 접근하면 HTTP/403이 반환됩니다.
      - **follow_symlinks** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – 정적 루트 디렉터리 밖으로 이어지는 심볼릭 링크를 따라가도록 허용하는 플래그. 기본적으로 허용되지 않으며 접근하면 HTTP/404가 반환됩니다. `follow_symlinks`를 활성화하면 보안 위험이 될 수 있고 디렉터리 탐색(directory traversal) 공격으로 이어질 수 있습니다. 정적 디렉터리 안의 다른 곳을 가리키는 심볼릭 링크를 따라가는 데는 이 옵션이 필요하지 않으며, 이 옵션은 보안 샌드박스를 벗어나는 데만 사용됩니다. 이 옵션의 활성화는 매우 권장하지 않으며, 원격 사용자가 서버에 접근할 수 없는 로컬 개발 환경의 예외적인 경우에만 사용할 것으로 봅니다.
      - **append_version** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – url 쿼리 문자열에 파일 버전(해시)을 추가하는 플래그. 이 값은 `url()`과 [`url_for()`](#aiohttp.web.AbstractRoute.url_for "aiohttp.web.AbstractRoute.url_for") 메서드를 호출할 때 기본값으로 사용됩니다.

    **반환:**
      새 [`AbstractRoute`](#aiohttp.web.AbstractRoute "aiohttp.web.AbstractRoute") 인스턴스.

  **async resolve(*request*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_urldispatcher.html#UrlDispatcher.resolve)**
    *request*에 대한 [`AbstractMatchInfo`](abc.md#aiohttp.abc.AbstractMatchInfo "aiohttp.abc.AbstractMatchInfo")를 반환하는 [코루틴](../python/library/asyncio-task.md#coroutine "(in Python v3.15)")입니다.

    이 메서드는 절대 예외를 발생시키지 않으며, 대신 다음과 같은 [`AbstractMatchInfo`](abc.md#aiohttp.abc.AbstractMatchInfo "aiohttp.abc.AbstractMatchInfo") 인스턴스를 반환합니다:

    1. [`HTTPException`](#aiohttp.web.HTTPException "aiohttp.web.HTTPException") 인스턴스가 대입된 [`http_exception`](abc.md#aiohttp.abc.AbstractMatchInfo.http_exception "aiohttp.abc.AbstractMatchInfo.http_exception").
    2. *request*에 대해 등록된 라우트가 없으면, 실행될 때 `HTTPNotFound`나 `HTTPMethodNotAllowed`를 발생시키는 [`handler()`](abc.md#aiohttp.abc.AbstractMatchInfo.handler "aiohttp.abc.AbstractMatchInfo.handler").

       예를 들어 *미들웨어*가 그 예외를 처리해 보기 좋은 오류 페이지를 렌더링할 수 있습니다.

    내부 장치가 사용하며, 최종 사용자가 이 메서드를 호출할 일은 거의 없습니다.

    참고

    이 메서드는 등록된 라우트와의 패턴 매칭에 [`aiohttp.web.BaseRequest.raw_path`](#aiohttp.web.BaseRequest.raw_path "aiohttp.web.BaseRequest.raw_path")를 사용합니다.

  **resources()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_urldispatcher.html#UrlDispatcher.resources)**
    이 메서드는 등록된 *모든* 리소스의 *뷰*를 반환합니다.

    뷰는 다음을 할 수 있는 객체입니다:

    1. 라우터 테이블의 크기 얻기:

       ```python
       len(app.router.resources())
       ```
    2. 등록된 리소스 순회하기:

       ```python
       for resource in app.router.resources():
           print(resource)
       ```
    3. 리소스가 라우터 테이블에 등록되어 있는지 확인하기:

       ```python
       route in app.router.resources()
       ```

  **routes()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_urldispatcher.html#UrlDispatcher.routes)**
    이 메서드는 등록된 *모든* 라우트의 *뷰*를 반환합니다.

  **named_resources()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_urldispatcher.html#UrlDispatcher.named_resources)**
    이름 있는 *모든* **리소스**에 대한 [`dict`](../python/builtins/stdtypes.md#dict "(in Python v3.15)")와 비슷한 [`types.MappingProxyType`](../python/library/types.md#types.MappingProxyType "(in Python v3.15)") *뷰*를 반환합니다.

    이 뷰는 이름 있는 모든 리소스의 **이름**을 [`AbstractResource`](#aiohttp.web.AbstractResource "aiohttp.web.AbstractResource") 인스턴스에 매핑합니다. 변경 작업을 제외한(즉 **읽기 전용**인) 일반적인 [`dict`](../python/builtins/stdtypes.md#dict "(in Python v3.15)")형 연산을 지원합니다:

    ```python
    len(app.router.named_resources())

    for name, resource in app.router.named_resources().items():
        print(name, resource)

    "name" in app.router.named_resources()

    app.router.named_resources()["name"]
    ```

### 리소스

기본 라우터 [`UrlDispatcher`](#aiohttp.web.UrlDispatcher "aiohttp.web.UrlDispatcher")는 [resource](glossary.md#term-resource)로 동작합니다.

리소스는 *라우팅 테이블*의 항목으로, *경로*, 선택적인 고유 *이름*, 하나 이상의 [route](glossary.md#term-route)를 가집니다.

[web-handler](glossary.md#term-web-handler) 조회는 다음과 같이 수행됩니다:

1. 라우터는 URL을 나누어 가장 긴 것부터 가장 짧은 것까지 색인을 확인합니다. 예를 들어 ‘/one/two/three’는 먼저 ‘/one/two/three’의 색인을 확인하고, 그다음 ‘/one/two’, 마지막으로 ‘/’를 확인합니다.
2. URL 부분이 색인에 있으면 그 URL 부분의 라우트 리스트를 순회합니다. 라우트가 요청된 HTTP 메서드(또는 `'*'` 와일드카드)와 일치하면 그 라우트의 핸들러를 선택된 [web-handler](glossary.md#term-web-handler)로 사용합니다. 조회가 끝납니다.
3. 라우트가 색인에 없으면 라우터는 `MatchedSubAppResource`(현재는 [`add_domain()`](#aiohttp.web.Application.add_domain "aiohttp.web.Application.add_domain")에서만 생성됨)의 리스트에서 라우트를 찾으려고 하며, 일치하는 것을 찾을 때까지 `MatchedSubAppResource`의 리스트를 선형으로 순회합니다.
4. *리소스* / *라우트* 쌍을 찾지 못하면 *라우터*는 [`aiohttp.abc.AbstractMatchInfo.http_exception`](abc.md#aiohttp.abc.AbstractMatchInfo.http_exception "aiohttp.abc.AbstractMatchInfo.http_exception")이 `None`이 아니라 *HTTP 404 Not Found* 또는 *HTTP 405 Method Not Allowed* 상태 코드를 가진 [`HTTPException`](#aiohttp.web.HTTPException "aiohttp.web.HTTPException")인 특별한 [`AbstractMatchInfo`](abc.md#aiohttp.abc.AbstractMatchInfo "aiohttp.abc.AbstractMatchInfo") 인스턴스를 반환합니다. 등록된 [`handler()`](abc.md#aiohttp.abc.AbstractMatchInfo.handler "aiohttp.abc.AbstractMatchInfo.handler")는 호출되면 이 예외를 발생시킵니다.

고정 경로는 가변 경로보다 우선합니다. 예를 들어 `/a/b`와 `/a/{name}` 두 라우트가 있으면 첫 번째 라우트가 항상 두 번째보다 우선합니다.

같은 고정 접두사를 가진 동적 경로가 여러 개 있으면 등록 순서대로 해석합니다.

예를 들어 `/users/{x}/{y}/z`와 `/users/{x}/y/z`처럼 고정된 `/users` 경로를 접두사로 가진 동적 라우트가 두 개 있으면, 첫 번째가 두 번째보다 우선합니다.

사용자는 리소스 클래스의 인스턴스를 절대 직접 만들지 말고 [`UrlDispatcher.add_resource()`](#aiohttp.web.UrlDispatcher.add_resource "aiohttp.web.UrlDispatcher.add_resource") 호출로 얻어야 합니다.

그런 다음 [`Resource.add_route()`](#aiohttp.web.Resource.add_route "aiohttp.web.Resource.add_route")를 호출해 [route](glossary.md#term-route)를 추가할 수 있습니다.

[`UrlDispatcher.add_route()`](#aiohttp.web.UrlDispatcher.add_route "aiohttp.web.UrlDispatcher.add_route")는 다음의 축약형일 뿐입니다:

```python
router.add_resource(path).add_route(method, handler)
```

*name*이 있는 리소스를 *이름 있는 리소스*라고 합니다. *이름 있는 리소스*의 주된 목적은 라우트 이름으로 URL을 만드는 것으로, 예를 들어 이것을 *템플릿 엔진*에 전달할 수 있습니다:

```python
url = app.router['resource_name'].url_for().with_query({'a': 1, 'b': 2})
```

리소스 클래스 계층:

```python
AbstractResource
  Resource
    PlainResource
    DynamicResource
  PrefixResource
    StaticResource
    PrefixedSubAppResource
       MatchedSubAppResource
```

**class aiohttp.web.AbstractResource[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_urldispatcher.html#AbstractResource)**
  모든 리소스의 기반 클래스입니다.

  [`collections.abc.Sized`](../python/library/collections.abc.md#collections.abc.Sized "(in Python v3.15)")와 [`collections.abc.Iterable`](../python/library/collections.abc.md#collections.abc.Iterable "(in Python v3.15)")을 상속합니다.

  `len(resource)`는 리소스에 속한 [route](glossary.md#term-route)의 수를 반환하고, `for route in resource`로 그 라우트들을 순회할 수 있습니다.

  **name**
    리소스의 읽기 전용 *이름* 또는 `None`.

  **canonical**
    리소스에 연결된 읽기 전용 *정규 경로*. 예: `/path/to` 또는 `/path/{to}`

    버전 3.3에 추가.

  **async resolve(*request*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_urldispatcher.html#AbstractResource.resolve)**
    `(method, path)` 조합에 알맞은 [web-handler](glossary.md#term-web-handler)를 찾아 리소스를 해석합니다.

    **반환:**
      (*match_info*, *allowed_methods*) 쌍.

      *allowed_methods*는 리소스가 받아들이는 HTTP 메서드의 [`set`](../python/builtins/stdtypes.md#set "(in Python v3.15)")입니다.

      *match_info*는 요청이 해석되면 [`UrlMappingMatchInfo`](#aiohttp.web.UrlMappingMatchInfo "aiohttp.web.UrlMappingMatchInfo"), [route](glossary.md#term-route)를 찾지 못하면 `None`입니다.

  **get_info()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_urldispatcher.html#AbstractResource.get_info)**
    리소스 설명. 예: `{'path': '/path/to'}` 또는 `{'formatter': '/path/{to}', 'pattern': re.compile(r'^/path/(?P<to>[a-zA-Z][_a-zA-Z0-9]+)$`

  **url_for(args*, *kwargs*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_urldispatcher.html#AbstractResource.url_for)**
    추가 매개변수로 라우트의 URL을 만듭니다.

    *args*와 **kwargs**는 상속한 리소스 클래스가 받는 매개변수 목록에 따라 다릅니다.

    **반환:**
      [`URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)") – 결과 URL 인스턴스.

**class aiohttp.web.Resource[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_urldispatcher.html#Resource)**
  새로운 스타일의 리소스를 위한 기반 클래스로, [`AbstractResource`](#aiohttp.web.AbstractResource "aiohttp.web.AbstractResource")를 상속합니다.

  **add_route(*method*, *handler*, *, *expect_handler=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_urldispatcher.html#Resource.add_route)**
    리소스에 [web-handler](glossary.md#term-web-handler)를 추가합니다.

    **매개변수:**
      - **method** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) –

        라우트의 HTTP 메서드. `'GET'`, `'POST'`, `'PUT'`, `'DELETE'`, `'PATCH'`, `'HEAD'`, `'OPTIONS'` 중 하나이거나 모든 메서드를 뜻하는 `'*'`여야 합니다.

        이 매개변수는 대소문자를 구분하지 않으므로 `'GET'`뿐만 아니라 `'get'`도 넣을 수 있습니다.

        메서드는 리소스 안에서 고유해야 합니다.
      - **handler** ([*collections.abc.Callable*](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")) – 라우트 핸들러.
      - **expect_handler** ([*collections.abc.Coroutine*](../python/library/collections.abc.md#collections.abc.Coroutine "(in Python v3.15)")) – 선택적 *expect* 헤더 핸들러.

    **반환:**
      새 [`ResourceRoute`](#aiohttp.web.ResourceRoute "aiohttp.web.ResourceRoute") 인스턴스.

**class aiohttp.web.PlainResource[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_urldispatcher.html#PlainResource)**
  [`Resource`](#aiohttp.web.Resource "aiohttp.web.Resource")를 상속하는 리소스입니다.

  이 클래스는 예를 들어 `'/path/to'`처럼 일반 텍스트로 매칭하는 리소스에 해당합니다.

  **canonical**
    리소스에 연결된 읽기 전용 *정규 경로*. PlainResource를 만드는 데 사용한 경로를 반환합니다. 예: `/path/to`

    버전 3.3에 추가.

  **url_for()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_urldispatcher.html#PlainResource.url_for)**
    리소스의 [`URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)")을 반환합니다.

**class aiohttp.web.DynamicResource[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_urldispatcher.html#DynamicResource)**
  [`Resource`](#aiohttp.web.Resource "aiohttp.web.Resource")를 상속하는 리소스입니다.

  이 클래스는 `'/path/{to}/{param}'`처럼 [가변](web_quickstart.md#aiohttp-web-variable-handler) 매칭을 하는 리소스에 해당합니다.

  **canonical**
    리소스에 연결된 읽기 전용 *정규 경로*. DynamicResource를 만드는 데 사용한 경로에서 얻은 포매터를 반환합니다. 예를 들어 경로 `/get/{num:^\d+}`에 대해 `/get/{num}`을 반환합니다

    버전 3.3에 추가.

  **url_for(*params*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_urldispatcher.html#DynamicResource.url_for)**
    리소스의 [`URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)")을 반환합니다.

    **매개변수:**
      **params** –

      – 동적 리소스의 변수 치환.

      예를 들어 `'/path/{to}/{param}'` 패턴이면 메서드를 `resource.url_for(to='val1', param='val2')`처럼 호출해야 합니다

**class aiohttp.web.StaticResource[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_urldispatcher.html#StaticResource)**
  [`Resource`](#aiohttp.web.Resource "aiohttp.web.Resource")를 상속하는 리소스입니다.

  이 클래스는 [정적 파일 제공](web_advanced.md#aiohttp-web-static-file-handling)을 위한 리소스에 해당합니다.

  **canonical**
    리소스에 연결된 읽기 전용 *정규 경로*. StaticResource를 만드는 데 사용한 접두사를 반환합니다. 예: `/prefix`

    버전 3.3에 추가.

  **url_for(*filename*, *append_version=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_urldispatcher.html#StaticResource.url_for)**
    리소스 접두사 아래의 파일 경로에 대한 [`URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)")을 반환합니다.

    **매개변수:**
      - **filename** –

        – 정적 파일 핸들러의 파일 이름 치환.

        [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")과 [`pathlib.Path`](../python/library/pathlib.md#pathlib.Path "(in Python v3.15)")를 모두 받습니다.

        예를 들어 `'/prefix/dir/file.txt'`의 URL은 `resource.url_for(filename='dir/file.txt')`로 생성해야 합니다
      - **append_version** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) –

        **– 캐시 효율을 높이기 위해 url 쿼리 문자열에**
          파일 버전(해시)을 추가하는 플래그

        기본적으로 생성자의 값(기본값은 `False`)을 사용합니다. `True`로 설정하면 `v=FILE_HASH` 쿼리 문자열 매개변수가 추가되고, `False`로 설정하면 영향이 없습니다

        파일을 찾지 못하면 영향이 없습니다

**class aiohttp.web.PrefixedSubAppResource[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_urldispatcher.html#PrefixedSubAppResource)**
  중첩된 애플리케이션을 제공하기 위한 리소스입니다. 클래스 인스턴스는 [`add_subapp`](#aiohttp.web.Application.add_subapp "aiohttp.web.Application.add_subapp") 호출로 반환됩니다.

  **canonical**
    리소스에 연결된 읽기 전용 *정규 경로*. PrefixedSubAppResource를 만드는 데 사용한 접두사를 반환합니다. 예: `/prefix`

    버전 3.3에 추가.

  **url_for(*kwargs*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_urldispatcher.html#PrefixedSubAppResource.url_for)**
    이 호출은 허용되지 않으며 [`RuntimeError`](../python/builtins/exceptions.md#RuntimeError "(in Python v3.15)")를 발생시킵니다.

### 라우트

라우트는 *HTTP 메서드*(와일드카드 `'*'`도 가능), [web-handler](glossary.md#term-web-handler), 그리고 선택적인 *expect 핸들러*를 가집니다.

모든 라우트는 어떤 리소스에 속합니다.

라우트 클래스 계층:

```python
AbstractRoute
  ResourceRoute
  SystemRoute
```

[`ResourceRoute`](#aiohttp.web.ResourceRoute "aiohttp.web.ResourceRoute")는 리소스에 사용되는 라우트이고, [`SystemRoute`](#aiohttp.web.SystemRoute "aiohttp.web.SystemRoute")는 *404 Not Found*와 *405 Method Not Allowed* 같은 URL 해석 오류를 처리합니다.

**class aiohttp.web.AbstractRoute[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_urldispatcher.html#AbstractRoute)**
  [`UrlDispatcher`](#aiohttp.web.UrlDispatcher "aiohttp.web.UrlDispatcher")가 처리하는 라우트의 기반 클래스입니다.

  **method**
    라우트가 처리하는 HTTP 메서드. 예: *GET*, *POST* 등.

  **handler**
    라우트를 처리하는 [핸들러](web_quickstart.md#aiohttp-web-handler).

  **name**
    라우트의 이름. 항상 라우트를 소유한 리소스의 이름과 같습니다.

  **resource**
    라우트를 가지고 있는 리소스 인스턴스. [`SystemRoute`](#aiohttp.web.SystemRoute "aiohttp.web.SystemRoute")이면 `None`.

  **url_for(args*, *kwargs*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_urldispatcher.html#AbstractRoute.url_for)**
    라우트가 처리하는 url을 만드는 추상 메서드.

    사실 `route.resource.url_for(...)`의 축약형입니다.

  **async handle_expect_header(*request*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_urldispatcher.html#AbstractRoute.handle_expect_header)**
    `100-continue` 핸들러.

**class aiohttp.web.ResourceRoute[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_urldispatcher.html#ResourceRoute)**
  [`Resource`](#aiohttp.web.Resource "aiohttp.web.Resource")의 서로 다른 HTTP 메서드를 처리하기 위한 라우트 클래스입니다.

**class aiohttp.web.SystemRoute**
  *404 Not Found*와 *405 Method Not Allowed* 같은 URL 해석 오류를 처리하기 위한 라우트 클래스입니다.

  **status**
    HTTP 상태 코드

  **reason**
    HTTP 상태 사유

### RouteDef와 StaticDef

라우트 정의. 아직 등록되지 않은 라우트에 대한 설명입니다.

라우트 정의의 리스트를 제공해 라우트 테이블을 채우는 데 사용할 수 있습니다(Django 스타일).

정의는 [`get()`](#aiohttp.web.get "aiohttp.web.get")이나 [`post()`](#aiohttp.web.post "aiohttp.web.post") 같은 함수로 만들며, 정의의 리스트는 [`UrlDispatcher.add_routes()`](#aiohttp.web.UrlDispatcher.add_routes "aiohttp.web.UrlDispatcher.add_routes") 호출로 라우터에 추가할 수 있습니다:

```python
from aiohttp import web

async def handle_get(request):
    ...

async def handle_post(request):
    ...

app.router.add_routes([web.get('/get', handle_get),
                       web.post('/post', handle_post),
```

**class aiohttp.web.AbstractRouteDef[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_routedef.html#AbstractRouteDef)**
  라우트 정의의 기반 클래스입니다.

  [`abc.ABC`](../python/library/abc.md#abc.ABC "(in Python v3.15)")를 상속합니다.

  버전 3.1에 추가.

  **register(*router*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_routedef.html#AbstractRouteDef.register)**
    자신을 [`UrlDispatcher`](#aiohttp.web.UrlDispatcher "aiohttp.web.UrlDispatcher")에 등록합니다.

    추상 메서드. 서브클래스에서 재정의해야 합니다.

    **반환:**
      등록된 [`AbstractRoute`](#aiohttp.web.AbstractRoute "aiohttp.web.AbstractRoute") 객체의 [`list`](../python/builtins/stdtypes.md#list "(in Python v3.15)").

    버전 3.7에서 변경: 반환값이 `None`에서 [`AbstractRoute`](#aiohttp.web.AbstractRoute "aiohttp.web.AbstractRoute") 인스턴스의 [`list`](../python/builtins/stdtypes.md#list "(in Python v3.15)")로 변경되었습니다.

**class aiohttp.web.RouteDef[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_routedef.html#RouteDef)**
  아직 등록되지 않은 라우트의 정의입니다.

  [`AbstractRouteDef`](#aiohttp.web.AbstractRouteDef "aiohttp.web.AbstractRouteDef")를 구현합니다.

  버전 2.3에 추가.

  버전 3.1에서 변경: 이 클래스는 [`AbstractRouteDef`](#aiohttp.web.AbstractRouteDef "aiohttp.web.AbstractRouteDef") 인터페이스를 구현합니다.

  **method**
    HTTP 메서드(`GET`, `POST` 등)([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")).

  **path**
    리소스의 경로. 예: `/path/to`. [가변 리소스](web_quickstart.md#aiohttp-web-variable-handler)를 위한 `{}` 중괄호를 포함할 수 있습니다([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")).

  **handler**
    HTTP 요청을 처리하는 비동기 함수.

  **kwargs**
    추가 인자의 [`dict`](../python/builtins/stdtypes.md#dict "(in Python v3.15)").

**class aiohttp.web.StaticDef[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_routedef.html#StaticDef)**
  정적 파일 리소스의 정의입니다.

  [`AbstractRouteDef`](#aiohttp.web.AbstractRouteDef "aiohttp.web.AbstractRouteDef")를 구현합니다.

  버전 3.1에 추가.

  **prefix**
    정적 파일 처리에 사용하는 접두사. 예: `/static`.

  **path**
    제공할 파일 시스템 디렉터리, [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") 또는 [`pathlib.Path`](../python/library/pathlib.md#pathlib.Path "(in Python v3.15)")(예: `'/home/web-service/path/to/static'`).

  **kwargs**
    추가 인자의 [`dict`](../python/builtins/stdtypes.md#dict "(in Python v3.15)"). 지원하는 옵션 목록은 [`UrlDispatcher.add_static()`](#aiohttp.web.UrlDispatcher.add_static "aiohttp.web.UrlDispatcher.add_static")을 참고하세요.

**aiohttp.web.get(*path*, *handler*, *, *name=None*, *allow_head=True*, *expect_handler=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_routedef.html#get)**
  `GET` 요청을 처리하기 위한 [`RouteDef`](#aiohttp.web.RouteDef "aiohttp.web.RouteDef")를 반환합니다. 매개변수에 관한 정보는 [`UrlDispatcher.add_get()`](#aiohttp.web.UrlDispatcher.add_get "aiohttp.web.UrlDispatcher.add_get")을 참고하세요.

  버전 2.3에 추가.

**aiohttp.web.post(*path*, *handler*, *, *name=None*, *expect_handler=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_routedef.html#post)**
  `POST` 요청을 처리하기 위한 [`RouteDef`](#aiohttp.web.RouteDef "aiohttp.web.RouteDef")를 반환합니다. 매개변수에 관한 정보는 [`UrlDispatcher.add_post()`](#aiohttp.web.UrlDispatcher.add_post "aiohttp.web.UrlDispatcher.add_post")를 참고하세요.

  버전 2.3에 추가.

**aiohttp.web.head(*path*, *handler*, *, *name=None*, *expect_handler=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_routedef.html#head)**
  `HEAD` 요청을 처리하기 위한 [`RouteDef`](#aiohttp.web.RouteDef "aiohttp.web.RouteDef")를 반환합니다. 매개변수에 관한 정보는 [`UrlDispatcher.add_head()`](#aiohttp.web.UrlDispatcher.add_head "aiohttp.web.UrlDispatcher.add_head")를 참고하세요.

  버전 2.3에 추가.

**aiohttp.web.put(*path*, *handler*, *, *name=None*, *expect_handler=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_routedef.html#put)**
  `PUT` 요청을 처리하기 위한 [`RouteDef`](#aiohttp.web.RouteDef "aiohttp.web.RouteDef")를 반환합니다. 매개변수에 관한 정보는 [`UrlDispatcher.add_put()`](#aiohttp.web.UrlDispatcher.add_put "aiohttp.web.UrlDispatcher.add_put")을 참고하세요.

  버전 2.3에 추가.

**aiohttp.web.patch(*path*, *handler*, *, *name=None*, *expect_handler=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_routedef.html#patch)**
  `PATCH` 요청을 처리하기 위한 [`RouteDef`](#aiohttp.web.RouteDef "aiohttp.web.RouteDef")를 반환합니다. 매개변수에 관한 정보는 [`UrlDispatcher.add_patch()`](#aiohttp.web.UrlDispatcher.add_patch "aiohttp.web.UrlDispatcher.add_patch")를 참고하세요.

  버전 2.3에 추가.

**aiohttp.web.delete(*path*, *handler*, *, *name=None*, *expect_handler=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_routedef.html#delete)**
  `DELETE` 요청을 처리하기 위한 [`RouteDef`](#aiohttp.web.RouteDef "aiohttp.web.RouteDef")를 반환합니다. 매개변수에 관한 정보는 [`UrlDispatcher.add_delete()`](#aiohttp.web.UrlDispatcher.add_delete "aiohttp.web.UrlDispatcher.add_delete")를 참고하세요.

  버전 2.3에 추가.

**aiohttp.web.view(*path*, *handler*, *, *name=None*, *expect_handler=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_routedef.html#view)**
  `ANY` 요청을 처리하기 위한 [`RouteDef`](#aiohttp.web.RouteDef "aiohttp.web.RouteDef")를 반환합니다. 매개변수에 관한 정보는 [`UrlDispatcher.add_view()`](#aiohttp.web.UrlDispatcher.add_view "aiohttp.web.UrlDispatcher.add_view")를 참고하세요.

  버전 3.0에 추가.

**aiohttp.web.static(*prefix*, *path*, *, *name=None*, *expect_handler=None*, *chunk_size=256 * 1024*, *show_index=False*, *follow_symlinks=False*, *append_version=False*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_routedef.html#static)**
  정적 파일을 처리하기 위한 [`StaticDef`](#aiohttp.web.StaticDef "aiohttp.web.StaticDef")를 반환합니다.

  지원하는 매개변수에 관한 정보는 [`UrlDispatcher.add_static()`](#aiohttp.web.UrlDispatcher.add_static "aiohttp.web.UrlDispatcher.add_static")을 참고하세요.

  버전 3.1에 추가.

**aiohttp.web.route(*method*, *path*, *handler*, *, *name=None*, *expect_handler=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_routedef.html#route)**
  `method`로 결정되는 요청을 처리하기 위한 [`RouteDef`](#aiohttp.web.RouteDef "aiohttp.web.RouteDef")를 반환합니다. 매개변수에 관한 정보는 [`UrlDispatcher.add_route()`](#aiohttp.web.UrlDispatcher.add_route "aiohttp.web.UrlDispatcher.add_route")를 참고하세요.

  버전 2.3에 추가.

### RouteTableDef

데코레이터로 라우트를 기술하는 데 사용하는 라우트 테이블 정의입니다(Flask 스타일):

```python
from aiohttp import web

routes = web.RouteTableDef()

@routes.get('/get')
async def handle_get(request):
    ...

@routes.post('/post')
async def handle_post(request):
    ...

app.router.add_routes(routes)

@routes.view("/view")
class MyView(web.View):
    async def get(self):
        ...

    async def post(self):
        ...
```

**class aiohttp.web.RouteTableDef[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_routedef.html#RouteTableDef)**
  [`RouteDef`](#aiohttp.web.RouteDef "aiohttp.web.RouteDef") 인스턴스의 시퀀스입니다([`collections.abc.Sequence`](../python/library/collections.abc.md#collections.abc.Sequence "(in Python v3.15)") 프로토콜을 구현합니다).

  이 클래스는 표준 [`list`](../python/builtins/stdtypes.md#list "(in Python v3.15)")의 모든 메서드 외에 새 라우트 정의를 추가하기 위한 `get()`과 `post()` 같은 메서드도 제공합니다.

  버전 2.3에 추가.

  **@get(*path*, *, *allow_head=True*, *name=None*, *expect_handler=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_routedef.html#RouteTableDef.get)**
    `GET` 웹 핸들러를 등록하기 위한 새 [`RouteDef`](#aiohttp.web.RouteDef "aiohttp.web.RouteDef") 항목을 추가합니다.

    매개변수에 관한 정보는 [`UrlDispatcher.add_get()`](#aiohttp.web.UrlDispatcher.add_get "aiohttp.web.UrlDispatcher.add_get")을 참고하세요.

  **@post(*path*, *, *name=None*, *expect_handler=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_routedef.html#RouteTableDef.post)**
    `POST` 웹 핸들러를 등록하기 위한 새 [`RouteDef`](#aiohttp.web.RouteDef "aiohttp.web.RouteDef") 항목을 추가합니다.

    매개변수에 관한 정보는 [`UrlDispatcher.add_post()`](#aiohttp.web.UrlDispatcher.add_post "aiohttp.web.UrlDispatcher.add_post")를 참고하세요.

  **@head(*path*, *, *name=None*, *expect_handler=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_routedef.html#RouteTableDef.head)**
    `HEAD` 웹 핸들러를 등록하기 위한 새 [`RouteDef`](#aiohttp.web.RouteDef "aiohttp.web.RouteDef") 항목을 추가합니다.

    매개변수에 관한 정보는 [`UrlDispatcher.add_head()`](#aiohttp.web.UrlDispatcher.add_head "aiohttp.web.UrlDispatcher.add_head")를 참고하세요.

  **@put(*path*, *, *name=None*, *expect_handler=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_routedef.html#RouteTableDef.put)**
    `PUT` 웹 핸들러를 등록하기 위한 새 [`RouteDef`](#aiohttp.web.RouteDef "aiohttp.web.RouteDef") 항목을 추가합니다.

    매개변수에 관한 정보는 [`UrlDispatcher.add_put()`](#aiohttp.web.UrlDispatcher.add_put "aiohttp.web.UrlDispatcher.add_put")을 참고하세요.

  **@patch(*path*, *, *name=None*, *expect_handler=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_routedef.html#RouteTableDef.patch)**
    `PATCH` 웹 핸들러를 등록하기 위한 새 [`RouteDef`](#aiohttp.web.RouteDef "aiohttp.web.RouteDef") 항목을 추가합니다.

    매개변수에 관한 정보는 [`UrlDispatcher.add_patch()`](#aiohttp.web.UrlDispatcher.add_patch "aiohttp.web.UrlDispatcher.add_patch")를 참고하세요.

  **@delete(*path*, *, *name=None*, *expect_handler=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_routedef.html#RouteTableDef.delete)**
    `DELETE` 웹 핸들러를 등록하기 위한 새 [`RouteDef`](#aiohttp.web.RouteDef "aiohttp.web.RouteDef") 항목을 추가합니다.

    매개변수에 관한 정보는 [`UrlDispatcher.add_delete()`](#aiohttp.web.UrlDispatcher.add_delete "aiohttp.web.UrlDispatcher.add_delete")를 참고하세요.

  **@view(*path*, *, *name=None*, *expect_handler=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_routedef.html#RouteTableDef.view)**
    클래스 기반 뷰에 대해 `ANY` 메서드를 등록하기 위한 새 [`RouteDef`](#aiohttp.web.RouteDef "aiohttp.web.RouteDef") 항목을 추가합니다.

    매개변수에 관한 정보는 [`UrlDispatcher.add_view()`](#aiohttp.web.UrlDispatcher.add_view "aiohttp.web.UrlDispatcher.add_view")를 참고하세요.

    버전 3.0에 추가.

  **static(*prefix*, *path*, *, *name=None*, *expect_handler=None*, *chunk_size=256 * 1024*, *show_index=False*, *follow_symlinks=False*, *append_version=False*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_routedef.html#RouteTableDef.static)**
    정적 파일 처리기를 등록하기 위한 새 [`StaticDef`](#aiohttp.web.StaticDef "aiohttp.web.StaticDef") 항목을 추가합니다.

    지원하는 매개변수에 관한 정보는 [`UrlDispatcher.add_static()`](#aiohttp.web.UrlDispatcher.add_static "aiohttp.web.UrlDispatcher.add_static")을 참고하세요.

    버전 3.1에 추가.

  **@route(*method*, *path*, *, *name=None*, *expect_handler=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_routedef.html#RouteTableDef.route)**
    임의의 HTTP 메서드에 대한 웹 핸들러를 등록하기 위한 새 [`RouteDef`](#aiohttp.web.RouteDef "aiohttp.web.RouteDef") 항목을 추가합니다.

    매개변수에 관한 정보는 [`UrlDispatcher.add_route()`](#aiohttp.web.UrlDispatcher.add_route "aiohttp.web.UrlDispatcher.add_route")를 참고하세요.

### MatchInfo

라우트 매칭이 끝나면 웹 애플리케이션은 찾은 핸들러가 있으면 호출합니다.

매칭 결과는 핸들러에서 [`Request.match_info`](#aiohttp.web.Request.match_info "aiohttp.web.Request.match_info") 어트리뷰트로 접근할 수 있습니다.

일반적으로 결과는 [`AbstractMatchInfo`](abc.md#aiohttp.abc.AbstractMatchInfo "aiohttp.abc.AbstractMatchInfo")에서 파생된 임의의 객체일 수 있습니다(기본 [`UrlDispatcher`](#aiohttp.web.UrlDispatcher "aiohttp.web.UrlDispatcher") 라우터에서는 [`UrlMappingMatchInfo`](#aiohttp.web.UrlMappingMatchInfo "aiohttp.web.UrlMappingMatchInfo")).

**class aiohttp.web.UrlMappingMatchInfo[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_urldispatcher.html#UrlMappingMatchInfo)**
  [`dict`](../python/builtins/stdtypes.md#dict "(in Python v3.15)")와 [`AbstractMatchInfo`](abc.md#aiohttp.abc.AbstractMatchInfo "aiohttp.abc.AbstractMatchInfo")를 상속합니다. dict 항목은 매칭 정보로 채워지며 [resource](glossary.md#term-resource)마다 다릅니다.

  **expect_handler**
    `100-continue`를 처리하는 코루틴.

  **handler**
    요청을 처리하는 코루틴.

  **route**
    url 매칭을 위한 [`AbstractRoute`](#aiohttp.web.AbstractRoute "aiohttp.web.AbstractRoute") 인스턴스.

### 뷰

**class aiohttp.web.View(*request*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_urldispatcher.html#View)**
  [`AbstractView`](abc.md#aiohttp.abc.AbstractView "aiohttp.abc.AbstractView")를 상속합니다.

  클래스 기반 뷰의 기반 클래스입니다. 구현은 [`View`](#aiohttp.web.View "aiohttp.web.View")에서 파생하고, `get()`이나 `post()`처럼 HTTP 동사를 처리하는 메서드를 재정의해야 합니다:

  ```python
  class MyView(View):

      async def get(self):
          resp = await get_response(self.request)
          return resp

      async def post(self):
          resp = await post_response(self.request)
          return resp

  app.router.add_view('/view', MyView)
  ```

  요청된 웹 동사를 지원하지 않으면 뷰는 *405 Method Not allowed*(`HTTPMethodNotAllowed`)를 발생시킵니다.

  **매개변수:**
    **request** – 뷰 처리를 시작한 [`Request`](#aiohttp.web.Request "aiohttp.web.Request")의 인스턴스.

  **request**
    뷰의 생성자에 전달된 요청. 읽기 전용 프로퍼티.

  재정의할 수 있는 코루틴 메서드: `connect()`, `delete()`, `get()`, `head()`, `options()`, `patch()`, `post()`, `put()`, `trace()`.

더 보기

[클래스 기반 뷰](web_quickstart.md#aiohttp-web-class-based-views)

## 애플리케이션 실행하기

웹 애플리케이션을 시작하기 위해 `AppRunner`와 사이트 클래스가 있습니다.

러너는 실행 중인 애플리케이션을 담는 저장소이고, 사이트는 특정 TCP나 Unix 소켓에서 애플리케이션을 실행하기 위한 것입니다. 예:

```python
runner = web.AppRunner(app)
await runner.setup()
site = web.TCPSite(runner, 'localhost', 8080)
await site.start()
# wait for finish signal
await runner.cleanup()
```

버전 3.0에 추가: [`AppRunner`](#aiohttp.web.AppRunner "aiohttp.web.AppRunner") / [`ServerRunner`](#aiohttp.web.ServerRunner "aiohttp.web.ServerRunner")와 [`TCPSite`](#aiohttp.web.TCPSite "aiohttp.web.TCPSite") / [`UnixSite`](#aiohttp.web.UnixSite "aiohttp.web.UnixSite") / [`SockSite`](#aiohttp.web.SockSite "aiohttp.web.SockSite")는 aiohttp 3.0에서 추가되었습니다

**class aiohttp.web.BaseRunner[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_runner.html#BaseRunner)**
  러너의 기반 클래스입니다. [`Application`](#aiohttp.web.Application "aiohttp.web.Application")을 제공하려면 [`AppRunner`](#aiohttp.web.AppRunner "aiohttp.web.AppRunner")를, 저수준 [`Server`](#aiohttp.web.Server "aiohttp.web.Server")에는 [`ServerRunner`](#aiohttp.web.ServerRunner "aiohttp.web.ServerRunner")를 사용하세요.

  **server**
    HTTP 요청을 처리하기 위한 저수준 웹 [`Server`](#aiohttp.web.Server "aiohttp.web.Server"). 읽기 전용 어트리뷰트.

  **addresses**
    제공 중인 소켓 주소의 [`list`](../python/builtins/stdtypes.md#list "(in Python v3.15)").

    항목의 타입은 [`socket.getsockname()`](../python/library/socket.md#socket.socket.getsockname "(in Python v3.15)")을 참고하세요.

    버전 3.3에 추가.

  **sites**
    제공 중인 사이트([`TCPSite`](#aiohttp.web.TCPSite "aiohttp.web.TCPSite") / [`UnixSite`](#aiohttp.web.UnixSite "aiohttp.web.UnixSite") / [`NamedPipeSite`](#aiohttp.web.NamedPipeSite "aiohttp.web.NamedPipeSite") / [`SockSite`](#aiohttp.web.SockSite "aiohttp.web.SockSite") 인스턴스)의 읽기 전용 [`set`](../python/builtins/stdtypes.md#set "(in Python v3.15)").

  **async setup()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_runner.html#BaseRunner.setup)**
    서버를 초기화합니다. 사이트를 추가하기 전에 호출해야 합니다.

  **async cleanup()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_runner.html#BaseRunner.cleanup)**
    등록된 모든 사이트의 처리를 중지하고 사용한 리소스를 정리합니다.

**class aiohttp.web.AppRunner(*app*, *, *handle_signals=False*, *kwargs*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_runner.html#AppRunner)**
  [`Application`](#aiohttp.web.Application "aiohttp.web.Application")을 위한 러너입니다. 특정 포트에서 제공하기 위해 사이트와 함께 사용합니다.

  [`BaseRunner`](#aiohttp.web.BaseRunner "aiohttp.web.BaseRunner")를 상속합니다.

  **매개변수:**
    - **app** ([*Application*](#aiohttp.web.Application "aiohttp.web.Application")) – 제공할 웹 애플리케이션 인스턴스.
    - **handle_signals** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – [`signal.SIGINT`](../python/library/signal.md#signal.SIGINT "(in Python v3.15)")와 [`signal.SIGTERM`](../python/library/signal.md#signal.SIGTERM "(in Python v3.15)")의 시그널 핸들러를 추가합니다(기본값은 `False`). 이 핸들러들은 [`GracefulExit`](#aiohttp.web.GracefulExit "aiohttp.web.GracefulExit")를 발생시킵니다.
    - **kwargs** – 웹 프로토콜에 전달할 이름 있는 매개변수.

  지원하는 *kwargs*:

  **매개변수:**
    - **tcp_keepalive** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – TCP Keep-Alive를 활성화합니다. 기본값: `True`.
    - **keepalive_timeout** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – Keep-Alive 연결을 닫기까지의 시간(초). 기본값: `3630`초(리버스 프록시 뒤에 배포할 때는 이 값이 프록시의 타임아웃보다 커야 합니다. 경쟁 상태를 피하기 위해 항상 프록시가 연결을 닫게 해야 합니다).
    - **logger** – 사용자 지정 로거 객체. 기본값: `aiohttp.log.server_logger`.
    - **access_log** – 사용자 지정 로깅 객체. 기본값: `aiohttp.log.access_logger`.
    - **access_log_class** – access_logger의 클래스. 기본값: `aiohttp.helpers.AccessLogger`. [`aiohttp.abc.AbstractAccessLogger`](abc.md#aiohttp.abc.AbstractAccessLogger "aiohttp.abc.AbstractAccessLogger")의 서브클래스여야 합니다.
    - **access_log_format** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 액세스 로그 형식 문자열. 기본값: `helpers.AccessLogger.LOG_FORMAT`.
    - **max_line_size** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 선택적 최대 헤더 줄 크기. 기본값: `8190`.
    - **max_field_size** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 선택적으로 지정하는, 헤더의 이름과 값을 합친 최대 크기. 기본값: `8190`.
    - **max_headers** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 선택적으로 지정하는, 헤더와 트레일러를 합친 최대 개수. 기본값: `128`.
    - **lingering_time** ([*float*](../python/builtins/functions.md#float "(in Python v3.15)")) – 지연 닫기(lingering close)가 켜져 있을 때 서버가 클라이언트에서 오는 추가 데이터를 읽고 무시하는 최대 시간. 서버 채널을 닫을 때의 지연을 비활성화하려면 `0`을 사용하세요.
    - **read_bufsize** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) –

      **읽기 버퍼([`BaseRequest.content`](#aiohttp.web.BaseRequest.content "aiohttp.web.BaseRequest.content"))의 크기.**
        기본값은 `None`이며 세션의 전역 값을 사용한다는 뜻입니다.

      버전 3.7에 추가.
    - **auto_decompress** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) –

      요청 본문의 압축을 자동으로 풉니다. 기본값은 `True`입니다.

      버전 3.8에 추가.

  **app**
    제공 중인 [`Application`](#aiohttp.web.Application "aiohttp.web.Application") 인스턴스에 접근하기 위한 읽기 전용 어트리뷰트.

  **async setup()**
    애플리케이션을 초기화합니다. 사이트를 추가하기 전에 호출해야 합니다.

    이 메서드는 [`Application.on_startup`](#aiohttp.web.Application.on_startup "aiohttp.web.Application.on_startup")에 등록된 시그널을 호출합니다.

  **async cleanup()**
    등록된 모든 사이트의 처리를 중지하고 사용한 리소스를 정리합니다.

    [`Application.on_shutdown`](#aiohttp.web.Application.on_shutdown "aiohttp.web.Application.on_shutdown")과 [`Application.on_cleanup`](#aiohttp.web.Application.on_cleanup "aiohttp.web.Application.on_cleanup") 시그널이 내부적으로 호출됩니다.

**class aiohttp.web.ServerRunner(*web_server*, *, *handle_signals=False*, *kwargs*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_runner.html#ServerRunner)**
  저수준 [`Server`](#aiohttp.web.Server "aiohttp.web.Server")를 위한 러너입니다. 특정 포트에서 제공하기 위해 사이트와 함께 사용합니다.

  [`BaseRunner`](#aiohttp.web.BaseRunner "aiohttp.web.BaseRunner")를 상속합니다.

  **매개변수:**
    - **web_server** ([*Server*](#aiohttp.web.Server "aiohttp.web.Server")) – 제공할 저수준 웹 서버 인스턴스.
    - **handle_signals** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – [`signal.SIGINT`](../python/library/signal.md#signal.SIGINT "(in Python v3.15)")와 [`signal.SIGTERM`](../python/library/signal.md#signal.SIGTERM "(in Python v3.15)")의 시그널 핸들러를 추가합니다(기본값은 `False`). 이 핸들러들은 [`GracefulExit`](#aiohttp.web.GracefulExit "aiohttp.web.GracefulExit")를 발생시킵니다.
    - **kwargs** – 웹 프로토콜에 전달할 이름 있는 매개변수.

  더 보기

  [저수준 서버](web_lowlevel.md#aiohttp-web-lowlevel)이 저수준 서버의 사용법을 보여 줍니다

**class aiohttp.web.BaseSite[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_runner.html#BaseSite)**
  처리되는 사이트의 추상 클래스입니다.

  **name**
    사이트의 식별자, 읽기 전용 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") 프로퍼티. 처리하는 URL이나 UNIX 소켓 경로일 수 있습니다.

  **async start()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_runner.html#BaseSite.start)**
    사이트 처리를 시작합니다.

  **async stop()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_runner.html#BaseSite.stop)**
    사이트 처리를 중지합니다.

**class aiohttp.web.TCPSite(*runner*, *host=None*, *port=None*, *, *shutdown_timeout=60.0*, *ssl_context=None*, *backlog=128*, *reuse_address=None*, *reuse_port=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_runner.html#TCPSite)**
  TCP 소켓에서 러너를 제공합니다.

  **매개변수:**
    - **runner** – 제공할 러너.
    - **host** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 수신 대기할 HOST. `None`(기본값)이면 모든 인터페이스입니다.
    - **port** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 수신 대기할 PORT. `None`(기본값)이면 `8080`입니다. OS가 빈 임시 포트를 할당하게 하려면 `0`을 사용하세요([`port`](#aiohttp.web.TCPSite.port "aiohttp.web.TCPSite.port") 참고).
    - **shutdown_timeout** ([*float*](../python/builtins/functions.md#float "(in Python v3.15)")) – 애플리케이션 종료 전에 대기 중인 태스크를 기다릴 때와 [`BaseSite.stop()`](#aiohttp.web.BaseSite.stop "aiohttp.web.BaseSite.stop") 호출에서 열린 연결을 닫을 때 모두 사용하는 타임아웃.
    - **ssl_context** – SSL/TLS 보안 서버를 제공하기 위한 [`ssl.SSLContext`](../python/library/ssl.md#ssl.SSLContext "(in Python v3.15)") 인스턴스. 일반 HTTP 서버이면 `None`(기본값).
    - **backlog** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) –

      시스템이 새 연결을 거부하기 전까지 허용할, 아직 수락되지 않은 연결의 수. 자세한 내용은 [`socket.socket.listen()`](../python/library/socket.md#socket.socket.listen "(in Python v3.15)")을 참고하세요.

      기본값은 `128`입니다.
    - **reuse_address** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – 자연 타임아웃이 만료되기를 기다리지 않고 TIME_WAIT 상태의 로컬 소켓을 재사용하도록 커널에 알립니다. 지정하지 않으면 UNIX에서 자동으로 True로 설정됩니다.
    - **reuse_port** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – 기존 엔드포인트들이 만들어질 때 모두 이 플래그를 설정했다면, 이 엔드포인트를 그것들과 같은 포트에 바인딩하도록 허용하라고 커널에 알립니다. 이 옵션은 Windows에서 지원되지 않습니다.

  **port**
    읽기 전용. 서버가 바인딩된 실제 포트 번호. 사이트가 시작된 뒤에만 올바르다고 보장됩니다.

**class aiohttp.web.UnixSite(*runner*, *path*, *, *shutdown_timeout=60.0*, *ssl_context=None*, *backlog=128*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_runner.html#UnixSite)**
  UNIX 소켓에서 러너를 제공합니다.

  **매개변수:**
    - **runner** – 제공할 러너.
    - **path** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 수신 대기할 UNIX 소켓의 PATH.
    - **shutdown_timeout** ([*float*](../python/builtins/functions.md#float "(in Python v3.15)")) – 애플리케이션 종료 전에 대기 중인 태스크를 기다릴 때와 [`BaseSite.stop()`](#aiohttp.web.BaseSite.stop "aiohttp.web.BaseSite.stop") 호출에서 열린 연결을 닫을 때 모두 사용하는 타임아웃.
    - **ssl_context** – SSL/TLS 보안 서버를 제공하기 위한 [`ssl.SSLContext`](../python/library/ssl.md#ssl.SSLContext "(in Python v3.15)") 인스턴스. 일반 HTTP 서버이면 `None`(기본값).
    - **backlog** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) –

      시스템이 새 연결을 거부하기 전까지 허용할, 아직 수락되지 않은 연결의 수. 자세한 내용은 [`socket.socket.listen()`](../python/library/socket.md#socket.socket.listen "(in Python v3.15)")을 참고하세요.

      기본값은 `128`입니다.

**class aiohttp.web.NamedPipeSite(*runner*, *path*, *, *shutdown_timeout=60.0*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_runner.html#NamedPipeSite)**
  Windows의 Named Pipe에서 러너를 제공합니다.

  **매개변수:**
    - **runner** – 제공할 러너.
    - **path** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 수신 대기할 named pipe의 PATH.
    - **shutdown_timeout** ([*float*](../python/builtins/functions.md#float "(in Python v3.15)")) – 애플리케이션 종료 전에 대기 중인 태스크를 기다릴 때와 [`BaseSite.stop()`](#aiohttp.web.BaseSite.stop "aiohttp.web.BaseSite.stop") 호출에서 열린 연결을 닫을 때 모두 사용하는 타임아웃.

**class aiohttp.web.SockSite(*runner*, *sock*, *, *shutdown_timeout=60.0*, *ssl_context=None*, *backlog=128*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_runner.html#SockSite)**
  UNIX 소켓에서 러너를 제공합니다.

  **매개변수:**
    - **runner** – 제공할 러너.
    - **sock** – 수신 대기할 [소켓 인스턴스](../python/library/socket.md#socket-objects "(in Python v3.15)").
    - **shutdown_timeout** ([*float*](../python/builtins/functions.md#float "(in Python v3.15)")) – 애플리케이션 종료 전에 대기 중인 태스크를 기다릴 때와 [`BaseSite.stop()`](#aiohttp.web.BaseSite.stop "aiohttp.web.BaseSite.stop") 호출에서 열린 연결을 닫을 때 모두 사용하는 타임아웃.
    - **ssl_context** – SSL/TLS 보안 서버를 제공하기 위한 [`ssl.SSLContext`](../python/library/ssl.md#ssl.SSLContext "(in Python v3.15)") 인스턴스. 일반 HTTP 서버이면 `None`(기본값).
    - **backlog** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) –

      시스템이 새 연결을 거부하기 전까지 허용할, 아직 수락되지 않은 연결의 수. 자세한 내용은 [`socket.socket.listen()`](../python/library/socket.md#socket.socket.listen "(in Python v3.15)")을 참고하세요.

      기본값은 `128`입니다.

**exception aiohttp.web.GracefulExit[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_runner.html#GracefulExit)**
  `handle_signals`가 `True`로 설정되었을 때 [`AppRunner`](#aiohttp.web.AppRunner "aiohttp.web.AppRunner")와 [`ServerRunner`](#aiohttp.web.ServerRunner "aiohttp.web.ServerRunner")에 정의된 [`signal.SIGINT`](../python/library/signal.md#signal.SIGINT "(in Python v3.15)")와 [`signal.SIGTERM`](../python/library/signal.md#signal.SIGTERM "(in Python v3.15)")의 시그널 핸들러가 발생시킵니다.

  [`SystemExit`](../python/builtins/exceptions.md#SystemExit "(in Python v3.15)")를 상속하며, 처리하지 않으면 오류 코드 `1`로 종료합니다.

## 유틸리티

**class aiohttp.web.FileField[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_request.html#FileField)**
  필드가 업로드된 파일이면 [`aiohttp.web.BaseRequest.post()`](#aiohttp.web.BaseRequest.post "aiohttp.web.BaseRequest.post")가 multidict의 값으로 반환하는 [`데이터클래스`](../python/library/dataclasses.md#module-dataclasses "(in Python v3.15)") 인스턴스입니다.

  **name**
    필드 이름

  **filename**
    업로드하는 (클라이언트) 쪽에서 지정한 파일 이름.

  **file**
    업로드된 파일의 콘텐츠를 담은 [`io.IOBase`](../python/library/io.md#io.IOBase "(in Python v3.15)") 인스턴스.

  **content_type**
    업로드된 파일의 *MIME 타입*. 기본값은 `'text/plain'`.

  더 보기

  [파일 업로드](web_quickstart.md#aiohttp-web-file-upload)

**aiohttp.web.run_app(*app*, *, *host=None*, *port=None*, *path=None*, *sock=None*, *shutdown_timeout=60.0*, *keepalive_timeout=75.0*, *ssl_context=None*, *print=print*, *backlog=128*, *access_log_class=aiohttp.helpers.AccessLogger*, *access_log_format=aiohttp.helpers.AccessLogger.LOG_FORMAT*, *access_log=aiohttp.log.access_logger*, *handle_signals=True*, *reuse_address=None*, *reuse_port=None*, *handler_cancellation=False*, *kwargs*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web.html#run_app)**
  애플리케이션을 실행하기 위한 고수준 함수로, 키보드 인터럽트가 있을 때까지 애플리케이션을 제공하고 [정상 종료](web_advanced.md#aiohttp-web-graceful-shutdown)를 수행합니다.

  이것은 [`asyncio.run()`](../python/library/asyncio-runner.md#asyncio.run "(in Python v3.15)")과 아주 비슷한 고수준 함수이며 애플리케이션의 주 진입점으로 사용해야 합니다. [`Application`](#aiohttp.web.Application "aiohttp.web.Application") 객체는 본질적으로 main() 함수가 됩니다. 추가 태스크를 병렬로 실행해야 한다면 [복잡한 애플리케이션](web_advanced.md#aiohttp-web-complex-applications)를 참고하세요.

  서버는 제공한 모든 호스트나 Unix 도메인 소켓 경로에서 수신 대기합니다. 호스트나 경로를 제공하지 않거나 포트만 제공하면 0.0.0.0(모든 호스트)에서 수신 대기하는 TCP 서버를 시작합니다.

  요청은 같은 이벤트 루프에서 처리되므로, 같은 애플리케이션 프로세스에서 HTTP 트래픽을 여러 호스트나 경로로 분산해도 성능상의 이점은 없습니다. 성능을 높이기 위해 작업을 분산하는 방법은 [서버 배포](deployment.md)를 참고하세요.

  **매개변수:**
    - **app** – 실행할 [`Application`](#aiohttp.web.Application "aiohttp.web.Application") 인스턴스 또는 애플리케이션을 반환하는 *코루틴*.
    - **host** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – HTTP 서버의 TCP/IP 호스트 또는 호스트의 시퀀스. *port*를 지정했거나 *path*를 제공하지 않았으면 기본값은 `'0.0.0.0'`입니다.
    - **port** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – HTTP 서버의 TCP/IP 포트. 기본값은 일반 텍스트 HTTP이면 `8080`, SSL을 통한 HTTP이면(*ssl_context* 매개변수를 지정했을 때) `8443`입니다.
    - **path** – HTTP 서버의 Unix 도메인 소켓을 위한 파일 시스템 경로. 여러 도메인 소켓을 바인딩하려면 파일 시스템 경로의 시퀀스를 사용할 수 있습니다. 모든 운영 체제가 Unix 도메인 소켓에서의 수신 대기를 지원하지는 않습니다. [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [`pathlib.Path`](../python/library/pathlib.md#pathlib.Path "(in Python v3.15)") 또는 이들의 이터러블.
    - **sock** ([*socket.socket*](../python/library/socket.md#socket.socket "(in Python v3.15)")) – 연결을 수락할 기존 소켓 객체. 소켓 객체의 시퀀스를 전달할 수 있습니다.
    - **shutdown_timeout** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) –

      열린 클라이언트 소켓을 모두 강제로 끊기 전에 서버의 정상 종료를 기다리는 시간.

      대기 중인 태스크가 완료되기를 기다리는 데 사용하고, 대기 중인 연결을 닫는 데 다시 한번 사용합니다.

      [정상 종료](web_advanced.md#aiohttp-web-graceful-shutdown)를 제대로 구현한 시스템은 두 번째 타임아웃을 절대 기다리지 않고 몇 밀리초 안에 서버를 닫습니다.
    - **keepalive_timeout** ([*float*](../python/builtins/functions.md#float "(in Python v3.15)")) –

      **HTTP 요청 뒤에 TCP 연결을**
        닫기까지의 지연 시간. 이 지연 덕분에 TCP 연결을 재사용할 수 있습니다. 새로 수락된 연결이 첫 번째 완전한 요청을 전달하는 데 걸릴 수 있는 시간도 같은 지연으로 제한되며, 계속 유휴 상태이거나 완전하지 않은 연결은 닫힙니다.

        리버스 프록시 뒤에 배포할 때는 이 값이 프록시의 타임아웃보다 커야 합니다. 경쟁 상태를 피하기 위해 항상 프록시가 연결 닫기를 처리하게 해야 합니다.

      버전 3.8에 추가.

      버전 3.14.4에서 변경: 이제 첫 번째 요청을 기다리는 동안에도 타임아웃이 적용되어, 완전한 요청을 보내지 않는 연결을 닫습니다.
    - **ssl_context** – HTTPS 서버를 위한 [`ssl.SSLContext`](../python/library/ssl.md#ssl.SSLContext "(in Python v3.15)"). HTTP 연결이면 `None`.
    - **print** – [`print()`](../python/builtins/functions.md#print "(in Python v3.15)")와 호환되는 콜러블. STDOUT 출력을 재정의하거나 억제하는 데 사용할 수 있습니다. None을 전달하면 출력을 비활성화합니다.
    - **backlog** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 시스템이 새 연결을 거부하기 전까지 허용할, 아직 수락되지 않은 연결의 수(기본값은 `128`).
    - **access_log_class** – access_logger의 클래스. 기본값: `aiohttp.helpers.AccessLogger`. [`aiohttp.abc.AbstractAccessLogger`](abc.md#aiohttp.abc.AbstractAccessLogger "aiohttp.abc.AbstractAccessLogger")의 서브클래스여야 합니다.
    - **access_log** – 액세스 로그를 저장하는 데 사용하는 [`logging.Logger`](../python/library/logging.md#logging.Logger "(in Python v3.15)") 인스턴스. 속도를 높이기 위해 로그를 비활성화하려면 `None`을 사용하세요.
    - **access_log_format** – 액세스 로그 형식. 자세한 내용은 [형식 명세](logging.md#aiohttp-logging-access-log-format-spec)를 참고하세요.
    - **handle_signals** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – 애플리케이션을 정상적으로 종료하도록 시그널 TERM 처리를 재정의합니다.
    - **reuse_address** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – 자연 타임아웃이 만료되기를 기다리지 않고 TIME_WAIT 상태의 로컬 소켓을 재사용하도록 커널에 알립니다. 지정하지 않으면 UNIX에서 자동으로 True로 설정됩니다.
    - **reuse_port** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – 기존 엔드포인트들이 만들어질 때 모두 이 플래그를 설정했다면, 이 엔드포인트를 그것들과 같은 포트에 바인딩하도록 허용하라고 커널에 알립니다. 이 옵션은 Windows에서 지원되지 않습니다.
    - **handler_cancellation** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – 클라이언트가 연결을 끊으면 웹 핸들러 태스크를 취소합니다. asyncio의 동작에 익숙하거나 확장성이 중요하다면 권장합니다. [피어 연결 끊김](web_advanced.md#aiohttp-web-peer-disconnection)
    - **kwargs** – [`AppRunner`](#aiohttp.web.AppRunner "aiohttp.web.AppRunner") 생성자에 전달할 추가 이름 있는 매개변수.

  버전 3.0에 추가: *access_log_class* 매개변수를 지원합니다.

  *reuse_address*, *reuse_port* 매개변수를 지원합니다.

  버전 3.1에 추가: *app* 매개변수로 코루틴을 받습니다.

  버전 3.9에 추가: handler_cancellation 매개변수를 지원합니다(aiohttp 3.7 미만에서는 이것이 기본 동작이었습니다).

## 상수

**class aiohttp.web.ContentCoding[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_response.html#ContentCoding)**
  사용할 수 있는 콘텐츠 코딩의 [`enum.Enum`](../python/library/enum.md#enum.Enum "(in Python v3.15)") 클래스입니다.

  **deflate**
    *DEFLATE 압축*

  **gzip**
    *GZIP 압축*

  **identity**
    *압축 없음*

## 미들웨어

**aiohttp.web.normalize_path_middleware(*, *append_slash=True*, *remove_slash=False*, *merge_slashes=True*, *redirect_class=HTTPPermanentRedirect*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/web_middlewares.html#normalize_path_middleware)**
  요청의 경로를 정규화하는 미들웨어를 만드는 미들웨어 팩토리입니다. 여기서 정규화란 다음을 뜻합니다:

  > - 경로 끝에 슬래시를 추가하거나 제거합니다.
  > - 이중 슬래시를 하나로 바꿉니다.

  미들웨어는 올바르게 해석되는 경로를 찾는 즉시 반환합니다. 병합과 추가/제거가 모두 활성화되어 있을 때의 순서는 다음과 같습니다:

  > 1. *merge_slashes*
  > 2. *append_slash* 또는 *remove_slash*
  > 3. *merge_slashes*와, *append_slash* 또는 *remove_slash*를 모두 적용

  이 조건 중 하나 이상으로 경로가 해석되면 새 경로로 리디렉션합니다.

  *append_slash*와 *remove_slash* 중 하나만 활성화할 수 있습니다. 둘 다 `True`이면 팩토리가 `AssertionError`를 발생시킵니다

  *append_slash*가 `True`이면 미들웨어는 필요할 때 슬래시를 추가합니다. 리소스가 끝에 슬래시가 있는 형태로 정의되어 있는데 요청이 슬래시 없이 들어오면 자동으로 추가합니다.

  *remove_slash*가 `True`이면 *append_slash*는 `False`여야 합니다. 활성화하면 미들웨어는 끝의 슬래시를 제거하고, 리소스가 정의되어 있으면 리디렉션합니다.

  *merge_slashes*가 `True`이면 경로에서 연속된 여러 슬래시를 하나로 병합합니다.

  버전 3.4에 추가: *remove_slash* 지원
