<!-- 원문: https://docs.aiohttp.org/en/stable/new_router.html | aiohttp 3.14.5 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 0.21의 라우터 리팩터링

## 근거

1세대(v1) 라우터는 `(method, path)` 쌍을 [web-handler](glossary.md#term-web-handler)에 매핑했습니다. 이 매핑을 **라우트(route)**라고 합니다. 라우트에 이름이 있다면 그 이름은 고유해야 했습니다.

이 설계의 가장 큰 실수는 **라우트**를 `(method, path)` 쌍에 결합한 것입니다. 실제로 URL 생성은 **리소스**(**위치(location)**도 같은 말입니다)를 대상으로 합니다. HTTP 메서드는 URI의 일부가 아니라 HTTP 요청을 보낼 때만 적용됩니다.

같은 경로에 여러 **라우트 이름**이 있는 것은 혼란스럽습니다. 게다가 같은 경로로 만든 **이름 있는 라우트**들은 겹치지 않는 고유한 이름을 가져야 하는데, 이는 상황에 따라 번거롭습니다.

반대로 여러 HTTP 메서드를 같은 웹 핸들러에 바인딩하고 싶을 때도 있습니다. *v1* 라우터에서는 HTTP 메서드로 ‘*’를 전달해 해결할 수 있습니다. 클래스 기반 뷰에도 보통 ‘*’ 메서드가 필요합니다.

## 구현

이 변경은 **리소스**를 일급 요소로 도입합니다:

```python
resource = router.add_resource('/path/{to}', name='name')
```

*리소스*는 **경로**(동적 또는 고정)와 선택적인 **이름**을 가집니다.

이름은 라우터 컨텍스트에서 **고유**합니다.

*리소스*는 **라우트들**을 가집니다.

*라우트*는 *HTTP 메서드*와 그 메서드의 [web-handler](glossary.md#term-web-handler)에 해당합니다:

```python
route = resource.add_route('GET', handler)
```

사용자는 여전히 와일드카드로 모든 HTTP 메서드를 받을 수 있습니다(나중에 `resource.add_wildcard(handler)` 같은 것을 추가할지도 모릅니다).

이제 **이름**은 **리소스**에 속하므로 `app.router['name']`은 [`aiohttp.web.AbstractRoute`](web_reference.md#aiohttp.web.AbstractRoute "aiohttp.web.AbstractRoute") 대신 **리소스** 인스턴스를 반환합니다.

**리소스**에는 `.url()` 메서드가 있으므로 `app.router['name'].url(parts={'a': 'b'}, query={'arg': 'param'})`는 평소처럼 여전히 동작합니다.

이 변경 덕분에 정적 파일 처리를 다시 작성하고 중첩 애플리케이션도 구현할 수 있습니다.

*HTTP 위치*와 *HTTP 메서드*를 분리하면 삶이 편해집니다.

## 하위 호환성

이 리팩터링은 이전 구현과 99% 호환됩니다.

99%란 모든 예제와 현재 코드 대부분이 수정 없이 동작하지만, 하위 호환되지 않는 미묘한 API 차이가 있다는 뜻입니다.

`app.router['name']`은 [`aiohttp.web.AbstractRoute`](web_reference.md#aiohttp.web.AbstractRoute "aiohttp.web.AbstractRoute") 대신 [`aiohttp.web.AbstractResource`](web_reference.md#aiohttp.web.AbstractResource "aiohttp.web.AbstractResource") 인스턴스를 반환하지만, 리소스에도 가장 유용한 메서드인 `resource.url(...)`이 똑같이 있으므로 최종 사용자는 차이를 느끼지 못할 것입니다.

`route.match(...)`는 더 이상 지원되지 **않으므로** 대신 [`aiohttp.web.AbstractResource.resolve()`](web_reference.md#aiohttp.web.AbstractResource.resolve "aiohttp.web.AbstractResource.resolve")를 사용하세요.

`app.router.add_route(method, path, handler, name='name')`은 이제 다음을 줄여 쓴 것일 뿐입니다:

```python
resource = app.router.add_resource(path, name=name)
route = resource.add_route(method, handler)
return route
```

`app.router.register_route(...)`는 여전히 지원되며, 호출할 때마다 `aiohttp.web.ResourceAdapter`를 만듭니다(다만 이제 사용이 중단되었습니다).
