<!-- 원문: https://www.python-httpx.org/quickstart/ | HTTPX 0.29.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 빠른 시작

먼저 HTTPX를 임포트합니다:

```pycon
>>> import httpx
```

이제 웹 페이지를 가져와 봅시다.

```pycon
>>> r = httpx.get('https://httpbin.org/get')
>>> r
<Response [200 OK]>
```

마찬가지로 HTTP POST 요청을 보내려면 다음과 같이 합니다:

```pycon
>>> r = httpx.post('https://httpbin.org/post', data={'key': 'value'})
```

PUT, DELETE, HEAD, OPTIONS 요청도 모두 같은 방식을 따릅니다:

```pycon
>>> r = httpx.put('https://httpbin.org/put', data={'key': 'value'})
>>> r = httpx.delete('https://httpbin.org/delete')
>>> r = httpx.head('https://httpbin.org/get')
>>> r = httpx.options('https://httpbin.org/get')
```

## URL에 매개변수 전달하기

요청에 URL 쿼리 매개변수를 포함하려면 `params` 키워드를 사용합니다:

```pycon
>>> params = {'key1': 'value1', 'key2': 'value2'}
>>> r = httpx.get('https://httpbin.org/get', params=params)
```

값이 URL 문자열로 어떻게 인코딩되는지 확인하려면, 요청에 사용된
최종 URL을 살펴보면 됩니다:

```pycon
>>> r.url
URL('https://httpbin.org/get?key2=value2&key1=value1')
```

항목의 리스트를 값으로 전달할 수도 있습니다:

```pycon
>>> params = {'key1': 'value1', 'key2': ['value2', 'value3']}
>>> r = httpx.get('https://httpbin.org/get', params=params)
>>> r.url
URL('https://httpbin.org/get?key1=value1&key2=value2&key2=value3')
```

## 응답 콘텐츠

HTTPX는 응답 콘텐츠를 유니코드 텍스트로 디코딩하는 작업을 자동으로 처리합니다.

```pycon
>>> r = httpx.get('https://www.example.org/')
>>> r.text
'<!doctype html>\n<html>\n<head>\n<title>Example Domain</title>...'
```

응답을 디코딩하는 데 어떤 인코딩이 사용될지 확인할 수 있습니다.

```pycon
>>> r.encoding
'UTF-8'
```

경우에 따라 응답에 명시적인 인코딩이 포함되어 있지 않을 수 있으며, 이때 HTTPX는
사용할 인코딩을 자동으로 판별하려고 시도합니다.

```pycon
>>> r.encoding
None
>>> r.text
'<!doctype html>\n<html>\n<head>\n<title>Example Domain</title>...'
```

표준 동작을 재정의하여 사용할 인코딩을 명시적으로 설정해야 한다면
그렇게 할 수도 있습니다.

```pycon
>>> r.encoding = 'ISO-8859-1'
```

## 바이너리 응답 콘텐츠

텍스트가 아닌 응답의 경우, 응답 콘텐츠를 바이트열로 접근할 수도 있습니다:

```pycon
>>> r.content
b'<!doctype html>\n<html>\n<head>\n<title>Example Domain</title>...'
```

`gzip` 및 `deflate` HTTP 응답 인코딩은 자동으로
디코딩됩니다. `brotlipy`가 설치되어 있으면 `brotli` 응답
인코딩이 지원됩니다. `zstandard`가 설치되어 있으면 `zstd`
응답 인코딩도 지원됩니다.

예를 들어, 요청이 반환한 바이너리 데이터로 이미지를 만들려면 다음 코드를 사용할 수 있습니다:

```pycon
>>> from PIL import Image
>>> from io import BytesIO
>>> i = Image.open(BytesIO(r.content))
```

## JSON 응답 콘텐츠

웹 API 응답은 JSON으로 인코딩되어 있는 경우가 많습니다.

```pycon
>>> r = httpx.get('https://api.github.com/events')
>>> r.json()
[{u'repository': {u'open_issues': 0, u'url': 'https://github.com/...' ...  }}]
```

## 사용자 정의 헤더

나가는 요청에 추가 헤더를 포함하려면 `headers` 키워드 인자를 사용합니다:

```pycon
>>> url = 'https://httpbin.org/headers'
>>> headers = {'user-agent': 'my-app/0.0.1'}
>>> r = httpx.get(url, headers=headers)
```

## 폼 인코딩된 데이터 보내기

`POST`와 `PUT` 요청 같은 일부 HTTP 요청 유형은 요청 본문에 데이터를
포함할 수 있습니다. 데이터를 포함하는 일반적인 방법 중 하나는 HTML 폼에 사용되는
폼 인코딩된 데이터입니다.

```pycon
>>> data = {'key1': 'value1', 'key2': 'value2'}
>>> r = httpx.post("https://httpbin.org/post", data=data)
>>> print(r.text)
{
  ...
  "form": {
    "key2": "value2",
    "key1": "value1"
  },
  ...
}
```

폼 인코딩된 데이터는 하나의 키에 여러 값을 포함할 수도 있습니다.

```pycon
>>> data = {'key1': ['value1', 'value2']}
>>> r = httpx.post("https://httpbin.org/post", data=data)
>>> print(r.text)
{
  ...
  "form": {
    "key1": [
      "value1",
      "value2"
    ]
  },
  ...
}
```

## 멀티파트 파일 업로드 보내기

HTTP 멀티파트 인코딩을 사용하여 파일을 업로드할 수도 있습니다:

```pycon
>>> with open('report.xls', 'rb') as report_file:
...     files = {'upload-file': report_file}
...     r = httpx.post("https://httpbin.org/post", files=files)
>>> print(r.text)
{
  ...
  "files": {
    "upload-file": "<... binary content ...>"
  },
  ...
}
```

파일 값에 항목의 튜플을 사용하여 파일 이름과 콘텐츠 타입을
명시적으로 설정할 수도 있습니다:

```pycon
>>> with open('report.xls', 'rb') as report_file:
...     files = {'upload-file': ('report.xls', report_file, 'application/vnd.ms-excel')}
...     r = httpx.post("https://httpbin.org/post", files=files)
>>> print(r.text)
{
  ...
  "files": {
    "upload-file": "<... binary content ...>"
  },
  ...
}
```

멀티파트 폼에 파일이 아닌 데이터 필드를 포함해야 하는 경우 `data=...` 매개변수를 사용합니다:

```pycon
>>> data = {'message': 'Hello, world!'}
>>> with open('report.xls', 'rb') as report_file:
...     files = {'file': report_file}
...     r = httpx.post("https://httpbin.org/post", data=data, files=files)
>>> print(r.text)
{
  ...
  "files": {
    "file": "<... binary content ...>"
  },
  "form": {
    "message": "Hello, world!",
  },
  ...
}
```

## JSON 인코딩된 데이터 보내기

단순한 키-값 데이터 구조만 필요하다면 폼 인코딩된 데이터로도 충분합니다.
더 복잡한 데이터 구조에는 대신 JSON 인코딩을 사용하는 경우가 많습니다.

```pycon
>>> data = {'integer': 123, 'boolean': True, 'list': ['a', 'b', 'c']}
>>> r = httpx.post("https://httpbin.org/post", json=data)
>>> print(r.text)
{
  ...
  "json": {
    "boolean": true,
    "integer": 123,
    "list": [
      "a",
      "b",
      "c"
    ]
  },
  ...
}
```

## 바이너리 요청 데이터 보내기

다른 인코딩의 경우 `content=...` 매개변수를 사용하여
`bytes` 타입이나 `bytes`를 산출하는 제너레이터를 전달해야 합니다.

```pycon
>>> content = b'Hello, world'
>>> r = httpx.post("https://httpbin.org/post", content=content)
```

바이너리 데이터를 업로드할 때 사용자 정의 `Content-Type` 헤더를
설정하고 싶을 수도 있습니다.

## 응답 상태 코드

응답의 HTTP 상태 코드를 확인할 수 있습니다:

```pycon
>>> r = httpx.get('https://httpbin.org/get')
>>> r.status_code
200
```

HTTPX에는 텍스트 구문으로 상태 코드에 접근하는 간편한 단축 방법도 포함되어 있습니다.

```pycon
>>> r.status_code == httpx.codes.OK
True
```

2xx 성공 코드가 아닌 모든 응답에 대해 예외를 발생시킬 수 있습니다:

```pycon
>>> not_found = httpx.get('https://httpbin.org/status/404')
>>> not_found.status_code
404
>>> not_found.raise_for_status()
Traceback (most recent call last):
  File "/Users/tomchristie/GitHub/encode/httpcore/httpx/models.py", line 837, in raise_for_status
    raise HTTPStatusError(message, response=self)
httpx._exceptions.HTTPStatusError: 404 Client Error: Not Found for url: https://httpbin.org/status/404
For more information check: https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/404
```

성공 응답 코드의 경우에는 예외를 발생시키지 않고 `Response` 인스턴스를 반환합니다.

```pycon
>>> r.raise_for_status()
```

이 메서드는 응답 인스턴스를 반환하므로 인라인으로 사용할 수 있습니다. 예를 들면 다음과 같습니다:

```pycon
>>> r = httpx.get('...').raise_for_status()
>>> data = httpx.get('...').raise_for_status().json()
```

## 응답 헤더

응답 헤더는 딕셔너리와 유사한 인터페이스로 사용할 수 있습니다.

```pycon
>>> r.headers
Headers({
    'content-encoding': 'gzip',
    'transfer-encoding': 'chunked',
    'connection': 'close',
    'server': 'nginx/1.0.4',
    'x-runtime': '148ms',
    'etag': '"e1ca502697e5c9317743dc078f67693f"',
    'content-type': 'application/json'
})
```

`Headers` 데이터 타입은 대소문자를 구분하지 않으므로 어떤 대소문자 표기든 사용할 수 있습니다.

```pycon
>>> r.headers['Content-Type']
'application/json'

>>> r.headers.get('content-type')
'application/json'
```

[RFC 7230](https://tools.ietf.org/html/rfc7230#section-3.2)에 따라, 하나의 응답 헤더에 대한 여러 값은 쉼표로 구분된 단일 값으로 표현됩니다:

> 수신자는 필드 이름이 같은 여러 헤더 필드를 메시지의 의미를 변경하지 않고 하나의 “field-name: field-value” 쌍으로 결합할 수 있으며(MAY), 이때 뒤따르는 각 필드 값을 쉼표로 구분하여 결합된 필드 값에 순서대로 덧붙입니다.

## 스트리밍 응답

대용량 다운로드의 경우 전체 응답 본문을 한 번에 메모리에 로드하지 않는 스트리밍 응답을 사용할 수 있습니다.

응답의 바이너리 콘텐츠를 스트리밍할 수 있습니다...

```pycon
>>> with httpx.stream("GET", "https://www.example.com") as r:
...     for data in r.iter_bytes():
...         print(data)
```

또는 응답의 텍스트를...

```pycon
>>> with httpx.stream("GET", "https://www.example.com") as r:
...     for text in r.iter_text():
...         print(text)
```

또는 텍스트를 줄 단위로 스트리밍할 수 있습니다...

```pycon
>>> with httpx.stream("GET", "https://www.example.com") as r:
...     for line in r.iter_lines():
...         print(line)
```

HTTPX는 유니버설 줄 끝을 사용하여 모든 경우를 `\n`으로 정규화합니다.

경우에 따라 HTTP 콘텐츠 디코딩을 적용하지 않은 응답의 원시 바이트에 접근하고 싶을 수 있습니다. 이 경우 `gzip`, `deflate`, `brotli`, `zstd`처럼 웹 서버가 적용한 콘텐츠 인코딩은
자동으로 디코딩되지 않습니다.

```pycon
>>> with httpx.stream("GET", "https://www.example.com") as r:
...     for chunk in r.iter_raw():
...         print(chunk)
```

이러한 방법 중 하나로 스트리밍 응답을 사용하면 `response.content`와 `response.text` 어트리뷰트를 사용할 수 없으며, 접근하면 에러가 발생합니다. 하지만 응답 스트리밍 기능을 사용하여 응답 본문을 조건부로 로드할 수도 있습니다:

```pycon
>>> with httpx.stream("GET", "https://www.example.com") as r:
...     if int(r.headers['Content-Length']) < TOO_LONG:
...         r.read()
...         print(r.text)
```

## 쿠키

응답에 설정된 쿠키에 쉽게 접근할 수 있습니다:

```pycon
>>> r = httpx.get('https://httpbin.org/cookies/set?chocolate=chip')
>>> r.cookies['chocolate']
'chip'
```

나가는 요청에 쿠키를 포함하려면 `cookies` 매개변수를 사용합니다:

```pycon
>>> cookies = {"peanut": "butter"}
>>> r = httpx.get('https://httpbin.org/cookies', cookies=cookies)
>>> r.json()
{'cookies': {'peanut': 'butter'}}
```

쿠키는 `Cookies` 인스턴스로 반환됩니다. 이는 도메인이나 경로로 쿠키에
접근하는 추가 API를 갖춘, 딕셔너리와 유사한 데이터 구조입니다.

```pycon
>>> cookies = httpx.Cookies()
>>> cookies.set('cookie_on_domain', 'hello, there!', domain='httpbin.org')
>>> cookies.set('cookie_off_domain', 'nope.', domain='example.org')
>>> r = httpx.get('http://httpbin.org/cookies', cookies=cookies)
>>> r.json()
{'cookies': {'cookie_on_domain': 'hello, there!'}}
```

## 리디렉션과 히스토리

기본적으로 HTTPX는 모든 HTTP 메서드에 대해 리디렉션을 따라가지 **않습니다**. 다만
명시적으로 활성화할 수 있습니다.

예를 들어, GitHub은 모든 HTTP 요청을 HTTPS로 리디렉션합니다.

```pycon
>>> r = httpx.get('http://github.com/')
>>> r.status_code
301
>>> r.history
[]
>>> r.next_request
<Request('GET', 'https://github.com/')>
```

`follow_redirects` 매개변수로 기본 리디렉션 처리를 수정할 수 있습니다:

```pycon
>>> r = httpx.get('http://github.com/', follow_redirects=True)
>>> r.url
URL('https://github.com/')
>>> r.status_code
200
>>> r.history
[<Response [301 Moved Permanently]>]
```

응답의 `history` 프로퍼티를 사용하면 따라간 리디렉션을 확인할 수 있습니다.
여기에는 따라간 모든 리디렉션 응답의 리스트가 이루어진 순서대로
들어 있습니다.

## 타임아웃

HTTPX는 기본적으로 모든 네트워크 작업에 합리적인 타임아웃을 적용합니다.
즉, 연결이 제대로 수립되지 않으면 무한정 멈춰 있지 않고
항상 에러를 발생시킵니다.

네트워크 비활성에 대한 기본 타임아웃은 5초입니다. 값을 수정하여
더 엄격하거나 덜 엄격하게 만들 수 있습니다:

```pycon
>>> httpx.get('https://github.com/', timeout=0.001)
```

타임아웃 동작을 완전히 비활성화할 수도 있습니다...

```pycon
>>> httpx.get('https://github.com/', timeout=None)
```

고급 타임아웃 관리는 [타임아웃 미세 조정](advanced/timeouts.md#fine-tuning-the-configuration)을 참조하세요.

## 인증

HTTPX는 Basic 및 Digest HTTP 인증을 지원합니다.

Basic 인증 자격 증명을 제공하려면 평문 `str` 또는 `bytes` 객체의
2-튜플을 요청 함수의 `auth` 인자로
전달합니다:

```pycon
>>> httpx.get("https://example.com", auth=("my_user", "password123"))
```

Digest 인증의 자격 증명을 제공하려면 평문 사용자 이름과 비밀번호를 인자로 하여
`DigestAuth` 객체를 인스턴스화해야 합니다.
그런 다음 이 객체를 위와 같이 요청 메서드의 `auth` 인자로
전달할 수 있습니다:

```pycon
>>> auth = httpx.DigestAuth("my_user", "password123")
>>> httpx.get("https://example.com", auth=auth)
<Response [200 OK]>
```

## 예외

에러가 발생하면 HTTPX는 예외를 발생시킵니다.

HTTPX에서 가장 중요한 예외 클래스는 `RequestError`와 `HTTPStatusError`입니다.

`RequestError` 클래스는 HTTP 요청을 보내는 동안 발생하는 모든 예외를
포괄하는 슈퍼클래스입니다. 이러한 예외에는 `.request` 어트리뷰트가 포함됩니다.

```python
try:
    response = httpx.get("https://www.example.com/")
except httpx.RequestError as exc:
    print(f"An error occurred while requesting {exc.request.url!r}.")
```

`HTTPStatusError` 클래스는 2xx 성공 코드가 아닌 응답에 대해 `response.raise_for_status()`가 발생시킵니다.
이러한 예외에는 `.request`와 `.response` 어트리뷰트가 모두 포함됩니다.

```python
response = httpx.get("https://www.example.com/")
try:
    response.raise_for_status()
except httpx.HTTPStatusError as exc:
    print(f"Error response {exc.response.status_code} while requesting {exc.request.url!r}.")
```

이 두 범주를 모두 포함하는 베이스 클래스 `HTTPError`도 있으며, 실패한 요청이나
4xx 및 5xx 응답을 모두 잡는 데 사용할 수 있습니다.

이 베이스 클래스를 사용하여 두 범주를 모두 잡거나...

```python
try:
    response = httpx.get("https://www.example.com/")
    response.raise_for_status()
except httpx.HTTPError as exc:
    print(f"Error while requesting {exc.request.url!r}.")
```

각 경우를 명시적으로 처리할 수 있습니다...

```python
try:
    response = httpx.get("https://www.example.com/")
    response.raise_for_status()
except httpx.RequestError as exc:
    print(f"An error occurred while requesting {exc.request.url!r}.")
except httpx.HTTPStatusError as exc:
    print(f"Error response {exc.response.status_code} while requesting {exc.request.url!r}.")
```

사용 가능한 예외의 전체 목록은 [예외 (API 레퍼런스)](exceptions.md)를 참조하세요.
