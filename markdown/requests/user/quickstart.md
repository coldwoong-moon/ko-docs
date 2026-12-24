<!-- 원문: https://requests.readthedocs.io/en/latest/user/quickstart/ | Requests 2.34.2 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 빠른 시작

빨리 시작하고 싶으신가요? 이 페이지에서는 Requests를 시작하는 방법을 소개합니다.

먼저 다음을 확인하세요:

- Requests가 [설치](install.md#install)되어 있습니다
- Requests가 [최신 상태](https://requests.readthedocs.io/en/latest/community/updates/#updates)입니다

간단한 예제로 시작해 봅시다.

## 요청 보내기

Requests로 요청을 보내는 것은 매우 간단합니다.

먼저 Requests 모듈을 임포트합니다:

```python
>>> import requests
```

이제 웹 페이지를 가져와 봅시다. 이 예제에서는 GitHub의 공개 타임라인을 가져옵니다:

```python
>>> r = requests.get('https://api.github.com/events')
```

이제 `r`이라는 [`Response`](../api.md#requests.Response "requests.Response") 객체가 있습니다. 이 객체에서 필요한 모든 정보를 얻을 수 있습니다.

Requests의 간단한 API 덕분에 모든 형태의 HTTP 요청이 똑같이 명확합니다. 예를 들어, HTTP POST 요청은 다음과 같이 보냅니다:

```python
>>> r = requests.post('https://httpbin.org/post', data={'key': 'value'})
```

좋지 않나요? 다른 HTTP 요청 유형인 PUT, DELETE, HEAD, OPTIONS는 어떨까요? 모두 똑같이 간단합니다:

```python
>>> r = requests.put('https://httpbin.org/put', data={'key': 'value'})
>>> r = requests.delete('https://httpbin.org/delete')
>>> r = requests.head('https://httpbin.org/get')
>>> r = requests.options('https://httpbin.org/get')
```

모두 좋지만, 이는 Requests가 할 수 있는 일의 시작에 불과합니다.

## URL에 매개변수 전달하기

URL의 쿼리 문자열로 어떤 데이터를 보내고 싶은 경우가 많습니다. URL을 직접 구성한다면, 이 데이터는 `httpbin.org/get?key=val`처럼 URL의 물음표 뒤에 키/값 쌍으로 주어집니다. Requests에서는 `params` 키워드 인자를 사용하여 이러한 인자를 문자열 딕셔너리로 제공할 수 있습니다. 예를 들어, `key1=value1`과 `key2=value2`를 `httpbin.org/get`에 전달하려면 다음 코드를 사용합니다:

```python
>>> payload = {'key1': 'value1', 'key2': 'value2'}
>>> r = requests.get('https://httpbin.org/get', params=payload)
```

URL을 출력하면 올바르게 인코딩된 것을 볼 수 있습니다:

```python
>>> print(r.url)
https://httpbin.org/get?key2=value2&key1=value1
```

값이 `None`인 딕셔너리 키는 URL의 쿼리 문자열에 추가되지 않는다는 점에 유의하세요.

항목의 리스트를 값으로 전달할 수도 있습니다:

```python
>>> payload = {'key1': 'value1', 'key2': ['value2', 'value3']}

>>> r = requests.get('https://httpbin.org/get', params=payload)
>>> print(r.url)
https://httpbin.org/get?key1=value1&key2=value2&key2=value3
```

## 응답 내용

서버 응답의 내용을 읽을 수 있습니다. GitHub 타임라인을 다시 살펴봅시다:

```python
>>> import requests

>>> r = requests.get('https://api.github.com/events')
>>> r.text
'[{"repository":{"open_issues":0,"url":"https://github.com/...
```

Requests는 서버에서 온 내용을 자동으로 디코딩합니다. 대부분의 유니코드 문자 집합은 매끄럽게 디코딩됩니다.

요청을 보내면, Requests는 HTTP 헤더를 기반으로 응답의 인코딩을 추측합니다. Requests가 추측한 텍스트 인코딩은 `r.text`에 접근할 때 사용됩니다. `r.encoding` 프로퍼티를 사용하여 Requests가 어떤 인코딩을 사용하고 있는지 알아내고 변경할 수 있습니다:

```python
>>> r.encoding
'utf-8'
>>> r.encoding = 'ISO-8859-1'
```

인코딩을 변경하면, Requests는 `r.text`를 호출할 때마다 `r.encoding`의 새 값을 사용합니다. 내용의 인코딩이 무엇인지 알아내기 위해 특별한 로직을 적용할 수 있는 상황에서 이렇게 하고 싶을 수 있습니다. 예를 들어, HTML과 XML은 본문에 인코딩을 지정할 수 있습니다. 이러한 상황에서는 `r.content`를 사용하여 인코딩을 찾은 다음 `r.encoding`을 설정해야 합니다. 이렇게 하면 올바른 인코딩으로 `r.text`를 사용할 수 있습니다.

Requests는 필요한 경우 사용자 정의 인코딩도 사용합니다. 자신만의 인코딩을 만들어 `codecs` 모듈에 등록했다면, 코덱 이름을 `r.encoding`의 값으로 사용하기만 하면 Requests가 디코딩을 처리합니다.

## 바이너리 응답 내용

텍스트가 아닌 요청의 경우, 응답 본문에 바이트로 접근할 수도 있습니다:

```python
>>> r.content
b'[{"repository":{"open_issues":0,"url":"https://github.com/...
```

`gzip`과 `deflate` 전송 인코딩은 자동으로 디코딩됩니다.

[brotli](https://pypi.org/project/brotli)나 [brotlicffi](https://pypi.org/project/brotlicffi) 같은 Brotli 라이브러리가 설치되어 있으면 `br` 전송 인코딩은 자동으로 디코딩됩니다.

예를 들어, 요청으로 반환된 바이너리 데이터로 이미지를 만들려면 다음 코드를 사용할 수 있습니다:

```python
>>> from PIL import Image
>>> from io import BytesIO

>>> i = Image.open(BytesIO(r.content))
```

## JSON 응답 내용

JSON 데이터를 다루는 경우를 위한 내장 JSON 디코더도 있습니다:

```python
>>> import requests

>>> r = requests.get('https://api.github.com/events')
>>> r.json()
[{'repository': {'open_issues': 0, 'url': 'https://github.com/...
```

JSON 디코딩에 실패하면 `r.json()`은 예외를 발생시킵니다. 예를 들어, 응답이 204(No Content)이거나 응답에 유효하지 않은 JSON이 포함된 경우, `r.json()`을 시도하면 `requests.exceptions.JSONDecodeError`가 발생합니다. 이 래퍼 예외는 다양한 Python 버전과 JSON 직렬화 라이브러리에서 발생할 수 있는 여러 예외에 대한 상호 운용성을 제공합니다.

`r.json()` 호출의 성공이 응답의 성공을 나타내지는 **않는다**는 점에 유의해야 합니다. 일부 서버는 실패한 응답에 JSON 객체를 반환할 수 있습니다(예: HTTP 500의 오류 세부 정보). 이러한 JSON도 디코딩되어 반환됩니다. 요청이 성공했는지 확인하려면 `r.raise_for_status()`를 사용하거나 `r.status_code`가 기대한 값인지 확인하세요.

## 원시 응답 내용

드물지만 서버의 원시 소켓 응답을 얻고 싶다면 `r.raw`에 접근할 수 있습니다. 이렇게 하려면 첫 요청에서 `stream=True`를 설정해야 합니다. 그러면 다음과 같이 할 수 있습니다:

```python
>>> r = requests.get('https://api.github.com/events', stream=True)

>>> r.raw
<urllib3.response.HTTPResponse object at 0x101194810>

>>> r.raw.read(10)
b'\x1f\x8b\x08\x00\x00\x00\x00\x00\x00\x03'
```

그러나 일반적으로는, 스트리밍되는 내용을 파일에 저장하려면 다음과 같은 패턴을 사용해야 합니다:

```python
with open(filename, 'wb') as fd:
    for chunk in r.iter_content(chunk_size=128):
        fd.write(chunk)
```

`Response.iter_content`를 사용하면 `Response.raw`를 직접 사용할 때 처리해야 하는 많은 것을 처리해 줍니다. 다운로드를 스트리밍할 때는 위의 방법이 내용을 가져오는 데 선호되고 권장되는 방법입니다. `chunk_size`는 사용 사례에 더 잘 맞는 숫자로 자유롭게 조정할 수 있습니다.

참고

`Response.iter_content`와 `Response.raw`의 사용에 대한 중요한 참고 사항입니다. `Response.iter_content`는 `gzip`과 `deflate` 전송 인코딩을 자동으로 디코딩합니다. `Response.raw`는 원시 바이트 스트림이며 응답 내용을 변환하지 않습니다. 반환된 그대로의 바이트에 접근해야 한다면 `Response.raw`를 사용하세요.

## 사용자 정의 헤더

요청에 HTTP 헤더를 추가하려면 `headers` 매개변수에 `dict`를 전달하기만 하면 됩니다.

예를 들어, 앞의 예제에서는 user-agent를 지정하지 않았습니다:

```python
>>> url = 'https://api.github.com/some/endpoint'
>>> headers = {'user-agent': 'my-app/0.0.1'}

>>> r = requests.get(url, headers=headers)
```

참고: 사용자 정의 헤더는 더 구체적인 정보 출처보다 우선순위가 낮습니다. 예를 들면 다음과 같습니다:

- `.netrc`에 자격 증명이 지정되어 있으면 headers=로 설정한 Authorization 헤더가 재정의되고, 이는 다시 `auth=` 매개변수로 재정의됩니다. Requests는 ~/.netrc, ~/_netrc 또는 NETRC 환경 변수로 지정된 경로에서 netrc 파일을 검색합니다. 자세한 내용은 [netrc 인증](authentication.md#authentication)에서 확인하세요.
- 호스트 밖으로 리디렉션되면 Authorization 헤더가 제거됩니다.
- Proxy-Authorization 헤더는 URL에 제공된 프록시 자격 증명으로 재정의됩니다.
- 내용의 길이를 결정할 수 있으면 Content-Length 헤더가 재정의됩니다.

또한 Requests는 어떤 사용자 정의 헤더가 지정되었는지에 따라 동작을 전혀 변경하지 않습니다. 헤더는 단순히 최종 요청에 전달됩니다.

참고: 모든 헤더 값은 `string`, 바이트 문자열 또는 유니코드여야 합니다. 허용되기는 하지만, 유니코드 헤더 값은 전달하지 않는 것이 좋습니다.

## 더 복잡한 POST 요청

일반적으로 HTML 폼과 매우 비슷하게 폼으로 인코딩된 데이터를 보내고 싶을 것입니다. 이렇게 하려면 `data` 인자에 딕셔너리를 전달하기만 하면 됩니다. 요청을 보낼 때 데이터 딕셔너리가 자동으로 폼 인코딩됩니다:

```python
>>> payload = {'key1': 'value1', 'key2': 'value2'}

>>> r = requests.post('https://httpbin.org/post', data=payload)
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

`data` 인자는 각 키에 여러 값을 가질 수도 있습니다. `data`를 튜플의 리스트로 만들거나 리스트를 값으로 가진 딕셔너리로 만들면 됩니다. 이는 폼에 같은 키를 사용하는 여러 요소가 있을 때 특히 유용합니다:

```python
>>> payload_tuples = [('key1', 'value1'), ('key1', 'value2')]
>>> r1 = requests.post('https://httpbin.org/post', data=payload_tuples)
>>> payload_dict = {'key1': ['value1', 'value2']}
>>> r2 = requests.post('https://httpbin.org/post', data=payload_dict)
>>> print(r1.text)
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
>>> # httpbin may embed non-deterministic metadata,
>>> # so we only compare our submitted data here.
>>> r1.json()['form'] == r2.json()['form']
True
```

폼으로 인코딩되지 않은 데이터를 보내고 싶을 때가 있습니다. `dict` 대신 `string`을 전달하면 해당 데이터가 직접 게시됩니다.

예를 들어, GitHub API v3는 JSON으로 인코딩된 POST/PATCH 데이터를 받습니다:

```python
>>> import json

>>> url = 'https://api.github.com/some/endpoint'
>>> payload = {'some': 'data'}

>>> r = requests.post(url, data=json.dumps(payload))
```

위의 코드는 `Content-Type` 헤더를 추가하지 않는다는 점에 유의하세요(따라서 특히 `application/json`으로 설정하지 않습니다).

해당 헤더를 설정해야 하고 `dict`를 직접 인코딩하고 싶지 않다면, (버전 2.4.2에 추가된) `json` 매개변수를 사용하여 직접 전달할 수도 있으며, 그러면 자동으로 인코딩됩니다:

```python
>>> url = 'https://api.github.com/some/endpoint'
>>> payload = {'some': 'data'}
```

```python
>>> r = requests.post(url, json=payload)
```

참고로, `data`나 `files`가 전달되면 `json` 매개변수는 무시됩니다.

## 멀티파트로 인코딩된 파일 POST하기

Requests를 사용하면 멀티파트로 인코딩된 파일을 간단하게 업로드할 수 있습니다:

```python
>>> url = 'https://httpbin.org/post'
>>> files = {'file': open('report.xls', 'rb')}

>>> r = requests.post(url, files=files)
>>> r.text
{
  ...
  "files": {
    "file": "<censored...binary...data>"
  },
  ...
}
```

파일명, content_type, 헤더를 명시적으로 설정할 수 있습니다:

```python
>>> url = 'https://httpbin.org/post'
>>> files = {'file': ('report.xls', open('report.xls', 'rb'), 'application/vnd.ms-excel', {'Expires': '0'})}

>>> r = requests.post(url, files=files)
>>> r.text
{
  ...
  "files": {
    "file": "<censored...binary...data>"
  },
  ...
}
```

원한다면 파일로 수신될 문자열을 보낼 수 있습니다:

```python
>>> url = 'https://httpbin.org/post'
>>> files = {'file': ('report.csv', 'some,data,to,send\nanother,row,to,send\n')}

>>> r = requests.post(url, files=files)
>>> r.text
{
  ...
  "files": {
    "file": "some,data,to,send\\nanother,row,to,send\\n"
  },
  ...
}
```

매우 큰 파일을 `multipart/form-data` 요청으로 게시하는 경우, 요청을 스트리밍하고 싶을 수 있습니다. 기본적으로 `requests`는 이를 지원하지 않지만, 이를 지원하는 별도의 패키지인 `requests-toolbelt`가 있습니다. 사용 방법에 대한 자세한 내용은 [toolbelt의 문서](https://toolbelt.readthedocs.io)를 읽어 보세요.

하나의 요청으로 여러 파일을 보내는 방법은 [고급](advanced.md#advanced) 섹션을 참조하세요.

경고

파일을 [바이너리 모드](../../python/tutorial/inputoutput.md#tut-files "(in Python v3.15)")로 여는 것이 강력히 권장됩니다. Requests가 `Content-Length` 헤더를 대신 제공하려고 시도할 수 있고, 그럴 경우 이 값은 파일의 *바이트* 수로 설정되기 때문입니다. 파일을 *텍스트 모드*로 열면 오류가 발생할 수 있습니다.

## 응답 상태 코드

응답 상태 코드를 확인할 수 있습니다:

```python
>>> r = requests.get('https://httpbin.org/get')
>>> r.status_code
200
```

Requests에는 쉽게 참조할 수 있는 내장 상태 코드 조회 객체도 있습니다:

```python
>>> r.status_code == requests.codes.ok
True
```

잘못된 요청(4XX 클라이언트 오류나 5XX 서버 오류 응답)을 보낸 경우, [`Response.raise_for_status()`](../api.md#requests.Response.raise_for_status "requests.Response.raise_for_status")로 예외를 발생시킬 수 있습니다:

```python
>>> bad_r = requests.get('https://httpbin.org/status/404')
>>> bad_r.status_code
404

>>> bad_r.raise_for_status()
Traceback (most recent call last):
  File "requests/models.py", line 832, in raise_for_status
    raise http_error
requests.exceptions.HTTPError: 404 Client Error
```

그러나 `r`의 `status_code`가 `200`이었으므로, `raise_for_status()`를 호출하면 다음을 얻습니다:

```python
>>> r.raise_for_status()
None
```

모두 정상입니다.

## 응답 헤더

Python 딕셔너리를 사용하여 서버의 응답 헤더를 볼 수 있습니다:

```python
>>> r.headers
{
    'content-encoding': 'gzip',
    'transfer-encoding': 'chunked',
    'connection': 'close',
    'server': 'nginx/1.0.4',
    'x-runtime': '148ms',
    'etag': '"e1ca502697e5c9317743dc078f67693f"',
    'content-type': 'application/json'
}
```

그러나 이 딕셔너리는 특별합니다. HTTP 헤더만을 위해 만들어졌습니다. [RFC 7230](https://tools.ietf.org/html/rfc7230#section-3.2)에 따르면, HTTP 헤더 이름은 대소문자를 구분하지 않습니다.

따라서 원하는 대소문자를 사용하여 헤더에 접근할 수 있습니다:

```python
>>> r.headers['Content-Type']
'application/json'

>>> r.headers.get('content-type')
'application/json'
```

또한 서버가 같은 헤더를 서로 다른 값으로 여러 번 보냈을 수 있다는 점에서도 특별합니다. requests는 [RFC 7230](https://tools.ietf.org/html/rfc7230#section-3.2)에 따라 이들을 결합하여 딕셔너리에서 단일 매핑으로 표현할 수 있도록 합니다:

> 수신자는 각 후속 필드 값을 결합된 필드 값에 쉼표로 구분하여 순서대로 추가함으로써, 메시지의 의미를 변경하지 않고 같은 필드 이름을 가진 여러 헤더 필드를 하나의 “field-name: field-value” 쌍으로 결합할 수 있다(MAY).

## 쿠키

응답에 쿠키가 포함되어 있으면 빠르게 접근할 수 있습니다:

```python
>>> url = 'http://example.com/some/cookie/setting/url'
>>> r = requests.get(url)

>>> r.cookies['example_cookie_name']
'example_cookie_value'
```

자신의 쿠키를 서버에 보내려면 `cookies` 매개변수를 사용할 수 있습니다:

```python
>>> url = 'https://httpbin.org/cookies'
>>> cookies = dict(cookies_are='working')

>>> r = requests.get(url, cookies=cookies)
>>> r.text
'{"cookies": {"cookies_are": "working"}}'
```

쿠키는 [`RequestsCookieJar`](../api.md#requests.cookies.RequestsCookieJar "requests.cookies.RequestsCookieJar")로 반환되며, 이는 `dict`처럼 동작하지만 여러 도메인이나 경로에서 사용하기에 적합한 더 완전한 인터페이스도 제공합니다. 쿠키 저장소(cookie jar)를 요청에 전달할 수도 있습니다:

```python
>>> jar = requests.cookies.RequestsCookieJar()
>>> jar.set('tasty_cookie', 'yum', domain='httpbin.org', path='/cookies')
>>> jar.set('gross_cookie', 'blech', domain='httpbin.org', path='/elsewhere')
>>> url = 'https://httpbin.org/cookies'
>>> r = requests.get(url, cookies=jar)
>>> r.text
'{"cookies": {"tasty_cookie": "yum"}}'
```

## 리디렉션과 이력

기본적으로 Requests는 HEAD를 제외한 모든 동사에 대해 위치 리디렉션을 수행합니다.

Response 객체의 `history` 프로퍼티를 사용하여 리디렉션을 추적할 수 있습니다.

[`Response.history`](../api.md#requests.Response.history "requests.Response.history") 리스트에는 요청을 완료하기 위해 생성된 [`Response`](../api.md#requests.Response "requests.Response") 객체가 들어 있습니다. 리스트는 가장 오래된 응답부터 가장 최근 응답 순으로 정렬됩니다.

예를 들어, GitHub는 모든 HTTP 요청을 HTTPS로 리디렉션합니다:

```python
>>> r = requests.get('http://github.com/')

>>> r.url
'https://github.com/'

>>> r.status_code
200

>>> r.history
[<Response [301]>]
```

GET, OPTIONS, POST, PUT, PATCH, DELETE를 사용하는 경우, `allow_redirects` 매개변수로 리디렉션 처리를 비활성화할 수 있습니다:

```python
>>> r = requests.get('http://github.com/', allow_redirects=False)

>>> r.status_code
301

>>> r.history
[]
```

HEAD를 사용하는 경우, 리디렉션을 활성화할 수도 있습니다:

```python
>>> r = requests.head('http://github.com/', allow_redirects=True)

>>> r.url
'https://github.com/'

>>> r.history
[<Response [301]>]
```

## 타임아웃

`timeout` 매개변수로 주어진 시간(초) 후에 응답을 기다리는 것을 중지하도록 Requests에 지시할 수 있습니다. 거의 모든 프로덕션 코드는 거의 모든 요청에서 이 매개변수를 사용해야 합니다. 그렇게 하지 않으면 프로그램이 무기한 멈출 수 있습니다:

```python
>>> requests.get('https://github.com/', timeout=0.001)
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
requests.exceptions.Timeout: HTTPConnectionPool(host='github.com', port=80): Request timed out. (timeout=0.001)
```

참고

`timeout`은 전체 응답 다운로드에 대한 시간제한이 아닙니다. 서버가 `timeout`초 동안 응답을 보내지 않으면(더 정확하게는, 하부 소켓에서 `timeout`초 동안 바이트가 수신되지 않으면) 예외가 발생합니다. 타임아웃을 명시적으로 지정하지 않으면 요청은 타임아웃되지 않습니다.

## 오류와 예외

네트워크 문제(예: DNS 실패, 연결 거부 등)가 발생하면, Requests는 [`ConnectionError`](../api.md#requests.ConnectionError "requests.exceptions.ConnectionError") 예외를 발생시킵니다.

HTTP 요청이 성공하지 못한 상태 코드를 반환하면, [`Response.raise_for_status()`](../api.md#requests.Response.raise_for_status "requests.Response.raise_for_status")는 [`HTTPError`](../api.md#requests.HTTPError "requests.exceptions.HTTPError")를 발생시킵니다.

요청이 타임아웃되면 [`Timeout`](../api.md#requests.Timeout "requests.exceptions.Timeout") 예외가 발생합니다.

요청이 구성된 최대 리디렉션 횟수를 초과하면 [`TooManyRedirects`](../api.md#requests.TooManyRedirects "requests.exceptions.TooManyRedirects") 예외가 발생합니다.

Requests가 명시적으로 발생시키는 모든 예외는 [`requests.exceptions.RequestException`](../api.md#requests.RequestException "requests.exceptions.RequestException")을 상속합니다.

---

더 알아볼 준비가 되셨나요? [고급](advanced.md#advanced) 섹션을 확인하세요.
