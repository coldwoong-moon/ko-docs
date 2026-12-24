<!-- 원문: https://docs.aiohttp.org/en/stable/whats_new_1_1.html | aiohttp 3.14.5 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# aiohttp 1.1의 새로운 기능

## YARL과 URL 인코딩

aiohttp 1.1부터 라이브러리는 URL 처리에 [yarl](glossary.md#term-yarl)을 사용합니다.

### 새 API

[`yarl.URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)")은 URL 연산 등을 위한 편리한 메서드를 제공합니다.

클라이언트 API는 *url*을 사용하는 모든 곳에서 여전히 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")을 받습니다. 예를 들어 `session.get('http://example.com')`은 `session.get(yarl.URL('http://example.com'))`과 똑같이 동작합니다.

내부 API는 [`yarl.URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)")로 전환되었습니다. [`aiohttp.CookieJar`](client_reference.md#aiohttp.CookieJar "aiohttp.CookieJar")는 [`URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)") 인스턴스만 받습니다.

서버 쪽에는 요청의 상대 및 절대 URL을 나타내는 [`aiohttp.web.BaseRequest.url`](web_reference.md#aiohttp.web.BaseRequest.url "aiohttp.web.BaseRequest.url")과 [`aiohttp.web.BaseRequest.rel_url`](web_reference.md#aiohttp.web.BaseRequest.rel_url "aiohttp.web.BaseRequest.rel_url") 프로퍼티가 추가되었습니다.

URL을 사용하는 것이 권장되는 방법이며, URL의 부분을 가져오는 기존 프로퍼티는 사용이 중단되어 결국 제거될 예정입니다.

리디렉션 웹 예외는 *location* 매개변수로 [`yarl.URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)")을 받습니다. [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")도 여전히 지원되며 앞으로도 영원히 지원됩니다.

*라우터*의 URL 역처리가 변경되었습니다.

주된 API는 이름 있는 리소스의 [`yarl.URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)") 인스턴스를 반환하는 `aiohttp.web.Request.url_for`입니다. *쿼리 인자*는 지원하지 않지만 *인자*를 추가하는 것은 아주 쉽습니다: `request.url_for('named_resource', param='a').with_query(arg='val')`.

이 메서드는 *상대* URL을 반환하며, 절대 URL은 `request.url.join(request.url_for(...)` 호출로 만들 수 있습니다.

### URL 인코딩

YARL은 [`yarl.URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)")을 만들 때 모든 비 ASCII 기호를 인코딩합니다.

따라서 `URL('https://www.python.org/путь')`는 `'https://www.python.org/%D0%BF%D1%83%D1%82%D1%8C'`가 됩니다.

라우트 테이블을 채울 때는 비 ASCII 경로와 퍼센트 인코딩된 경로를 모두 사용할 수 있습니다:

```python
app.router.add_get('/путь', handler)
```

그리고:

```python
app.router.add_get('/%D0%BF%D1%83%D1%82%D1%8C', handler)
```

두 가지는 같습니다. 내부적으로 `'/путь'`는 퍼센트 인코딩 표현으로 변환됩니다.

라우트 일치도 원시 형식과 인코딩된 형식의 URL을 모두 받습니다. 라우트를 등록할 때 라우트 패턴을 *정규*(인코딩된) 형식으로 변환하기 때문입니다.

## 하위 애플리케이션

하위 애플리케이션은 거대한 단일 코드 베이스의 문제를 해결하기 위해 설계되었습니다. 자체 비즈니스 로직과 관리 패널, 디버그 도구 모음 같은 도구가 있는 프로젝트가 있다고 가정해 봅시다.

관리 패널은 본질적으로 별개의 애플리케이션이지만, 모든 URL은 `/admin` 같은 접두사로 제공됩니다.

따라서 `admin`이라는 완전히 별개의 애플리케이션을 만들고 접두사와 함께 메인 앱에 연결하겠습니다:

```python
admin = web.Application()
# setup admin routes, signals and middlewares

app.add_subapp('/admin/', admin)
```

`app`과 `admin`의 미들웨어와 시그널은 연쇄됩니다.

즉 URL이 `'/admin/something'`이면 `app`의 미들웨어가 먼저 적용되고, 호출 체인에서 그다음이 `admin.middlewares`입니다.

[`on_response_prepare`](web_reference.md#aiohttp.web.Application.on_response_prepare "aiohttp.web.Application.on_response_prepare") 시그널도 마찬가지입니다. 처리 중인 URL이 `admin` 하위 애플리케이션으로 라우팅되면 이 시그널은 최상위 `app`과 `admin` 모두에 전달됩니다.

[`on_startup`](web_reference.md#aiohttp.web.Application.on_startup "aiohttp.web.Application.on_startup"), [`on_shutdown`](web_reference.md#aiohttp.web.Application.on_shutdown "aiohttp.web.Application.on_shutdown"), [`on_cleanup`](web_reference.md#aiohttp.web.Application.on_cleanup "aiohttp.web.Application.on_cleanup") 같은 공통 시그널은 등록된 모든 하위 애플리케이션에 전달됩니다. 전달되는 매개변수는 최상위 애플리케이션이 아니라 하위 애플리케이션 인스턴스입니다.

3단계 하위 애플리케이션을 2단계 하위 애플리케이션에 중첩할 수 있으며, 중첩 단계에는 제한이 없습니다.

### URL 역생성

하위 애플리케이션의 URL 역생성은 올바른 접두사가 붙은 url을 생성해야 합니다.

하지만 URL을 얻으려면 하위 애플리케이션의 라우터를 사용해야 합니다:

```python
admin = web.Application()
admin.add_get('/resource', handler, name='name')

app.add_subapp('/admin/', admin)

url = admin.router['name'].url_for()
```

예제에서 생성된 `url`의 값은 `URL('/admin/resource')`가 됩니다.

## 애플리케이션 동결

애플리케이션은 메인 앱(`app.make_handler()`)이나 하위 애플리케이션 중 하나로 사용할 수 있으며, 동시에 둘 다로 사용할 수는 없습니다.

`.add_subapp()` 호출로 애플리케이션을 연결하거나 최상위 애플리케이션으로 웹 서버 제공을 시작한 뒤에는 애플리케이션이 **동결**됩니다.

즉 새 라우트, 시그널, 미들웨어의 등록이 금지됩니다. 동결된 애플리케이션의 상태를 바꾸는 것(`app['name'] = 'value'`)은 사용이 중단되었으며 결국 제거될 예정입니다.
