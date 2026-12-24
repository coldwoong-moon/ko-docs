<!-- 원문: https://docs.aiohttp.org/en/stable/abc.html | aiohttp 3.14.5 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 추상 기반 클래스

## 추상 라우팅

aiohttp에는 웹 인터페이스를 관리하기 위한 추상 클래스가 있습니다.

[`aiohttp.web`](web.md#module-aiohttp.web "aiohttp.web")의 대부분은 상속하도록 만들어지지 않았지만, 몇 가지는 상속할 수 있습니다.

aiohttp.web은 *애플리케이션*, *라우터*, *요청*, *응답*이라는 몇 가지 개념 위에 만들어졌습니다.

*라우터*는 *플러그인처럼 교체할 수 있는* 부분입니다. 라이브러리 사용자는 *라우터*를 처음부터 만들 수 있으며, 다른 모든 부분은 새 라우터와 매끄럽게 동작해야 합니다.

[`aiohttp.abc.AbstractRouter`](#aiohttp.abc.AbstractRouter "aiohttp.abc.AbstractRouter")에는 필수 메서드가 하나뿐입니다. [`aiohttp.abc.AbstractRouter.resolve()`](#aiohttp.abc.AbstractRouter.resolve "aiohttp.abc.AbstractRouter.resolve") 코루틴입니다. 이 코루틴은 [`aiohttp.abc.AbstractMatchInfo`](#aiohttp.abc.AbstractMatchInfo "aiohttp.abc.AbstractMatchInfo") 인스턴스를 반환해야 합니다.

요청된 URL의 핸들러를 찾으면 [`aiohttp.abc.AbstractMatchInfo.handler()`](#aiohttp.abc.AbstractMatchInfo.handler "aiohttp.abc.AbstractMatchInfo.handler")는 요청된 URL의 [web-handler](glossary.md#term-web-handler)이고 [`aiohttp.abc.AbstractMatchInfo.http_exception`](#aiohttp.abc.AbstractMatchInfo.http_exception "aiohttp.abc.AbstractMatchInfo.http_exception")은 `None`입니다.

그렇지 않으면 [`aiohttp.abc.AbstractMatchInfo.http_exception`](#aiohttp.abc.AbstractMatchInfo.http_exception "aiohttp.abc.AbstractMatchInfo.http_exception")은 *404: NotFound*나 *405: Method Not Allowed* 같은 [`HTTPException`](web_reference.md#aiohttp.web.HTTPException "aiohttp.web.HTTPException") 인스턴스입니다. [`aiohttp.abc.AbstractMatchInfo.handler()`](#aiohttp.abc.AbstractMatchInfo.handler "aiohttp.abc.AbstractMatchInfo.handler")는 호출되면 [`http_exception`](#aiohttp.abc.AbstractMatchInfo.http_exception "aiohttp.abc.AbstractMatchInfo.http_exception")을 발생시킵니다.

**class aiohttp.abc.AbstractRouter[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/abc.html#AbstractRouter)**
  추상 라우터입니다. [`aiohttp.web.Application`](web_reference.md#aiohttp.web.Application "aiohttp.web.Application")은 이것을 *router* 매개변수로 받고 [`aiohttp.web.Application.router`](web_reference.md#aiohttp.web.Application.router "aiohttp.web.Application.router")로 반환합니다.

  **async resolve(*request*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/abc.html#AbstractRouter.resolve)**
    URL 해석을 수행합니다. 추상 메서드이므로 *라우터* 구현에서 재정의해야 합니다.

    **매개변수:**
      **request** – 해석할 [`aiohttp.web.Request`](web_reference.md#aiohttp.web.Request "aiohttp.web.Request") 인스턴스. 해석 단계에서 이 요청의 [`aiohttp.web.Request.match_info`](web_reference.md#aiohttp.web.Request.match_info "aiohttp.web.Request.match_info")는 `None`입니다.

    **반환:**
      [`aiohttp.abc.AbstractMatchInfo`](#aiohttp.abc.AbstractMatchInfo "aiohttp.abc.AbstractMatchInfo") 인스턴스.

**class aiohttp.abc.AbstractMatchInfo[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/abc.html#AbstractMatchInfo)**
  [`aiohttp.abc.AbstractRouter.resolve()`](#aiohttp.abc.AbstractRouter.resolve "aiohttp.abc.AbstractRouter.resolve") 호출이 반환하는 추상 *일치 정보*입니다.

  **http_exception**
    일치하는 것이 없으면 [`aiohttp.web.HTTPException`](web_reference.md#aiohttp.web.HTTPException "aiohttp.web.HTTPException"), 그렇지 않으면 `None`입니다.

  **async handler(*request*)**
    [web-handler](glossary.md#term-web-handler) 처리를 수행하는 추상 메서드입니다.

    **매개변수:**
      **request** – 해석할 [`aiohttp.web.Request`](web_reference.md#aiohttp.web.Request "aiohttp.web.Request") 인스턴스. 해석 단계에서 이 요청의 [`aiohttp.web.Request.match_info`](web_reference.md#aiohttp.web.Request.match_info "aiohttp.web.Request.match_info")는 `None`입니다.

    **반환:**
      [`aiohttp.web.StreamResponse`](web_reference.md#aiohttp.web.StreamResponse "aiohttp.web.StreamResponse") 또는 그 자손.

    **예외:**
      오류 시 [`aiohttp.web.HTTPException`](web_reference.md#aiohttp.web.HTTPException "aiohttp.web.HTTPException")

  **async expect_handler(*request*)**
    *100-continue* 처리를 다루는 추상 메서드입니다.

## 추상 클래스 기반 뷰

*클래스 기반 뷰*를 지원하기 위해 aiohttp에는 추상 [`AbstractView`](#aiohttp.abc.AbstractView "aiohttp.abc.AbstractView") 클래스가 있습니다. 이 클래스는 *어웨이터블*이며(`await Cls()`나 `yield from Cls()`처럼 사용할 수 있음) *request*를 어트리뷰트로 가집니다.

**class aiohttp.abc.AbstractView[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/abc.html#AbstractView)**
  모든 *클래스 기반 뷰* 구현의 기반이 되는 추상 클래스입니다.

  `__iter__`와 `__await__` 메서드를 재정의해야 합니다.

  **request**
    요청을 수행하기 위한 [`aiohttp.web.Request`](web_reference.md#aiohttp.web.Request "aiohttp.web.Request") 인스턴스.

## 추상 쿠키 저장소

**class aiohttp.abc.AbstractCookieJar[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/abc.html#AbstractCookieJar)**
  쿠키 저장소 인스턴스는 [`aiohttp.ClientSession.cookie_jar`](client_reference.md#aiohttp.ClientSession.cookie_jar "aiohttp.ClientSession.cookie_jar")로 얻을 수 있습니다.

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

  쿠키 저장을 위한 추상 클래스입니다. [`collections.abc.Iterable`](../python/library/collections.abc.md#collections.abc.Iterable "(in Python v3.15)")과 [`collections.abc.Sized`](../python/library/collections.abc.md#collections.abc.Sized "(in Python v3.15)")를 구현합니다.

  **update_cookies(*cookies*, *response_url=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/abc.html#AbstractCookieJar.update_cookies)**
    서버가 `Set-Cookie` 헤더로 반환한 쿠키를 갱신합니다.

    **매개변수:**
      - **cookies** – 서버의 응답이 반환한 쿠키를 담은 [`collections.abc.Mapping`](../python/library/collections.abc.md#collections.abc.Mapping "(in Python v3.15)")(예: [`dict`](../python/builtins/stdtypes.md#dict "(in Python v3.15)"), [`SimpleCookie`](../python/library/http.cookies.md#http.cookies.SimpleCookie "(in Python v3.15)")) 또는 *쌍*의 *이터러블*.
      - **response_url** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 응답의 URL. *공유 쿠키*이면 `None`. 일반 쿠키는 서버의 URL과 결합되어 그 서버로만 전송되고, 공유 쿠키는 모든 클라이언트 요청에 전송됩니다.

  **filter_cookies(*request_url*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/abc.html#AbstractCookieJar.filter_cookies)**
    주어진 URL로 클라이언트 요청을 보낼 때 `Cookie` 헤더에 쓸 수 있는, 그 URL에 허용되는 저장소의 쿠키를 반환합니다.

    **매개변수:**
      **response_url** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 쿠키를 요구하는 요청의 URL.

    **반환:**
      주어진 URL에 맞게 걸러진 쿠키를 담은 [`http.cookies.SimpleCookie`](../python/library/http.cookies.md#http.cookies.SimpleCookie "(in Python v3.15)").

  **clear(*predicate=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/abc.html#AbstractCookieJar.clear)**
    predicate가 `None`이면 저장소에서 모든 쿠키를 제거합니다. 그렇지 않으면 `predicate(morsel)`이 `True`를 반환하는 [`Morsel`](../python/library/http.cookies.md#http.cookies.Morsel "(in Python v3.15)")만 제거합니다.

    **매개변수:**
      **predicate** –

      [`Morsel`](../python/library/http.cookies.md#http.cookies.Morsel "(in Python v3.15)")을 매개변수로 받아, 이 [`Morsel`](../python/library/http.cookies.md#http.cookies.Morsel "(in Python v3.15)")을 저장소에서 삭제해야 하면 `True`를 반환하는 콜러블.

      버전 3.8에 추가.

  **clear_domain(*domain*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/abc.html#AbstractCookieJar.clear_domain)**
    지정한 도메인이나 그 하위 도메인에 속하는 모든 쿠키를 저장소에서 제거합니다.

    **매개변수:**
      **domain** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 저장소에서 쿠키를 삭제할 도메인.

    버전 3.8에 추가.

## 추상 접근 로거

**class aiohttp.abc.AbstractAccessLogger[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/abc.html#AbstractAccessLogger)**
  `aiohttp.web.RequestHandler`의 모든 `access_logger` 구현의 기반이 되는 추상 클래스입니다

  `log` 메서드를 재정의해야 합니다.

  **log(*request*, *response*, *time*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/abc.html#AbstractAccessLogger.log)**
    **매개변수:**
      - **request** – [`aiohttp.web.Request`](web_reference.md#aiohttp.web.Request "aiohttp.web.Request") 객체.
      - **response** – [`aiohttp.web.Response`](web_reference.md#aiohttp.web.Response "aiohttp.web.Response") 객체.
      - **time** ([*float*](../python/builtins/functions.md#float "(in Python v3.15)")) – 요청을 처리하는 데 걸린 시간.

  **enabled**
    로거가 활성화되어 있으면 True를 반환합니다.

    로깅이 비활성화된 경우 로거에 넣을 세부 정보를 계산하는 오버헤드를 피하려면 이 프로퍼티를 재정의하세요.

    로깅이 항상 활성화되어 있다면 이 프로퍼티를 생략할 수 있습니다.

## 추상 리졸버

**class aiohttp.abc.AbstractResolver[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/abc.html#AbstractResolver)**
  모든 리졸버 구현의 기반이 되는 추상 클래스입니다.

  `resolve` 메서드를 재정의해야 합니다.

  **resolve(*host*, *port*, *family*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/abc.html#AbstractResolver.resolve)**
    호스트 이름을 IP 주소로 해석합니다.

    **매개변수:**
      - **host** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 해석할 호스트 이름.
      - **port** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 포트 번호.
      - **family** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 소켓 패밀리.

    **반환:**
      [`aiohttp.abc.ResolveResult`](#aiohttp.abc.ResolveResult "aiohttp.abc.ResolveResult") 인스턴스의 리스트.

  **close()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/abc.html#AbstractResolver.close)**
    리졸버를 해제합니다.

**class aiohttp.abc.ResolveResult[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/abc.html#ResolveResult)**
  호스트 이름 해석의 결과입니다.

  **hostname**
    제공된 호스트 이름.

  **host**
    해석된 IP 주소.

  **port**
    해석된 포트.

  **family**
    해석된 주소 패밀리.

  **proto**
    해석된 프로토콜.

  **flags**
    해석된 플래그.
