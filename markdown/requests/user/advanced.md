<!-- 원문: https://requests.readthedocs.io/en/latest/user/advanced/ | Requests 2.34.2 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 고급 사용법

이 문서에서는 Requests의 고급 기능 일부를 다룹니다.

## 세션 객체

Session 객체를 사용하면 여러 요청에 걸쳐 특정 매개변수를 유지할 수 있습니다. 또한 Session 인스턴스에서 보낸 모든 요청에 걸쳐 쿠키를 유지하며, `urllib3`의 [connection pooling](https://urllib3.readthedocs.io/en/latest/reference/urllib3.connectionpool.html)을 사용합니다. 따라서 같은 호스트에 여러 요청을 보내는 경우 하부 TCP 연결이 재사용되어 성능이 크게 향상될 수 있습니다([HTTP persistent connection](https://en.wikipedia.org/wiki/HTTP_persistent_connection) 참조).

Session 객체에는 주요 Requests API의 모든 메서드가 있습니다.

여러 요청에 걸쳐 쿠키를 유지해 봅시다:

```python
s = requests.Session()

s.get('https://httpbin.org/cookies/set/sessioncookie/123456789')
r = s.get('https://httpbin.org/cookies')

print(r.text)
# '{"cookies": {"sessioncookie": "123456789"}}'
```

세션은 요청 메서드에 기본 데이터를 제공하는 데도 사용할 수 있습니다. Session 객체의 프로퍼티에 데이터를 제공하면 됩니다:

```python
s = requests.Session()
s.auth = ('user', 'pass')
s.headers.update({'x-test': 'true'})

# both 'x-test' and 'x-test2' are sent
s.get('https://httpbin.org/headers', headers={'x-test2': 'true'})
```

요청 메서드에 전달하는 모든 딕셔너리는 설정된 세션 수준 값과 병합됩니다. 메서드 수준 매개변수는 세션 매개변수를 재정의합니다.

그러나 세션을 사용하더라도 메서드 수준 매개변수는 여러 요청에 걸쳐 유지되지 *않는다*는 점에 유의하세요. 이 예제는 첫 번째 요청에서만 쿠키를 보내고 두 번째 요청에서는 보내지 않습니다:

```python
s = requests.Session()

r = s.get('https://httpbin.org/cookies', cookies={'from-my': 'browser'})
print(r.text)
# '{"cookies": {"from-my": "browser"}}'

r = s.get('https://httpbin.org/cookies')
print(r.text)
# '{"cookies": {}}'
```

세션에 쿠키를 직접 추가하려면 [쿠키 유틸리티 함수](../api.md#api-cookies)를 사용하여 [`Session.cookies`](../api.md#requests.Session.cookies "requests.Session.cookies")를 조작하세요.

세션은 컨텍스트 매니저로도 사용할 수 있습니다:

```python
with requests.Session() as s:
    s.get('https://httpbin.org/cookies/set/sessioncookie/123456789')
```

이렇게 하면 처리되지 않은 예외가 발생하더라도 `with` 블록을 빠져나가는 즉시 세션이 닫힙니다.

딕셔너리 매개변수에서 값 제거하기

때로는 딕셔너리 매개변수에서 세션 수준 키를 생략하고 싶을 것입니다. 이렇게 하려면 메서드 수준 매개변수에서 해당 키의 값을 `None`으로 설정하기만 하면 됩니다. 그러면 자동으로 생략됩니다.

세션에 들어 있는 모든 값은 직접 사용할 수 있습니다. 자세한 내용은 [세션 API 문서](../api.md#sessionapi)를 참조하세요.

## 요청과 응답 객체

`requests.get()` 등을 호출할 때마다 두 가지 주요 작업을 수행하게 됩니다. 첫째, 어떤 리소스를 요청하거나 질의하기 위해 서버로 전송될 `Request` 객체를 구성합니다. 둘째, Requests가 서버에서 응답을 받으면 `Response` 객체가 생성됩니다. `Response` 객체에는 서버가 반환한 모든 정보와 함께 원래 만든 `Request` 객체도 들어 있습니다. 다음은 Wikipedia 서버에서 매우 중요한 정보를 얻기 위한 간단한 요청입니다:

```python
>>> r = requests.get('https://en.wikipedia.org/wiki/Monty_Python')
```

서버가 돌려보낸 헤더에 접근하려면 다음과 같이 합니다:

```python
>>> r.headers
{'content-length': '56170', 'x-content-type-options': 'nosniff', 'x-cache':
'HIT from cp1006.eqiad.wmnet, MISS from cp1010.eqiad.wmnet', 'content-encoding':
'gzip', 'age': '3080', 'content-language': 'en', 'vary': 'Accept-Encoding,Cookie',
'server': 'Apache', 'last-modified': 'Wed, 13 Jun 2012 01:33:50 GMT',
'connection': 'close', 'cache-control': 'private, s-maxage=0, max-age=0,
must-revalidate', 'date': 'Thu, 14 Jun 2012 12:59:39 GMT', 'content-type':
'text/html; charset=UTF-8', 'x-cache-lookup': 'HIT from cp1006.eqiad.wmnet:3128,
MISS from cp1010.eqiad.wmnet:80'}
```

그러나 우리가 서버에 보낸 헤더를 얻으려면, 요청에 접근한 다음 요청의 헤더에 접근하기만 하면 됩니다:

```python
>>> r.request.headers
{'Accept-Encoding': 'identity, deflate, compress, gzip',
'Accept': '*/*', 'User-Agent': 'python-requests/1.2.0'}
```

## 준비된 요청

API 호출이나 Session 호출에서 [`Response`](../api.md#requests.Response "requests.Response") 객체를 받을 때마다, `request` 어트리뷰트는 실제로 사용된 `PreparedRequest`입니다. 경우에 따라 요청을 보내기 전에 본문이나 헤더(또는 다른 무엇이든)에 추가 작업을 하고 싶을 수 있습니다. 이를 위한 간단한 방법은 다음과 같습니다:

```python
from requests import Request, Session

s = Session()

req = Request('POST', url, data=data, headers=headers)
prepped = req.prepare()

# do something with prepped.body
prepped.body = 'No, I want exactly this as the body.'

# do something with prepped.headers
del prepped.headers['Content-Type']

resp = s.send(prepped,
    stream=stream,
    verify=verify,
    proxies=proxies,
    cert=cert,
    timeout=timeout
)

print(resp.status_code)
```

`Request` 객체로 특별한 작업을 하지 않으므로, 즉시 준비하고 `PreparedRequest` 객체를 수정합니다. 그런 다음 `requests.*`나 `Session.*`에 보냈을 다른 매개변수와 함께 이를 보냅니다.

그러나 위의 코드는 Requests [`Session`](../api.md#requests.Session "requests.Session") 객체를 사용할 때의 장점 일부를 잃게 됩니다. 특히 쿠키 같은 [`Session`](../api.md#requests.Session "requests.Session") 수준의 상태가 요청에 적용되지 않습니다. 해당 상태가 적용된 [`PreparedRequest`](../api.md#requests.PreparedRequest "requests.PreparedRequest")를 얻으려면, 다음과 같이 [`Request.prepare()`](../api.md#requests.Request.prepare "requests.Request.prepare") 호출을 [`Session.prepare_request()`](../api.md#requests.Session.prepare_request "requests.Session.prepare_request") 호출로 바꾸세요:

```python
from requests import Request, Session

s = Session()
req = Request('GET',  url, data=data, headers=headers)

prepped = s.prepare_request(req)

# do something with prepped.body
prepped.body = 'Seriously, send exactly these bytes.'

# do something with prepped.headers
prepped.headers['Keep-Dead'] = 'parrot'

resp = s.send(prepped,
    stream=stream,
    verify=verify,
    proxies=proxies,
    cert=cert,
    timeout=timeout
)

print(resp.status_code)
```

준비된 요청 흐름을 사용할 때는 환경을 고려하지 않는다는 점을 명심하세요. 환경 변수를 사용하여 requests의 동작을 변경하는 경우 문제가 발생할 수 있습니다. 예를 들어, `REQUESTS_CA_BUNDLE`에 지정된 자체 서명 SSL 인증서가 고려되지 않습니다. 그 결과 `SSL: CERTIFICATE_VERIFY_FAILED`가 발생합니다. 환경 설정을 세션에 명시적으로 병합하여 이 동작을 피할 수 있습니다:

```python
from requests import Request, Session

s = Session()
req = Request('GET', url)

prepped = s.prepare_request(req)

# Merge environment settings into session
settings = s.merge_environment_settings(prepped.url, {}, None, None, None)
resp = s.send(prepped, **settings)

print(resp.status_code)
```

## SSL 인증서 검증

Requests는 웹 브라우저와 마찬가지로 HTTPS 요청의 SSL 인증서를 검증합니다. 기본적으로 SSL 검증이 활성화되어 있으며, Requests는 인증서를 검증할 수 없으면 SSLError를 발생시킵니다:

```python
>>> requests.get('https://requestb.in')
requests.exceptions.SSLError: hostname 'requestb.in' doesn't match either of '*.herokuapp.com', 'herokuapp.com'
```

이 도메인에는 SSL을 설정하지 않았으므로 예외가 발생합니다. 훌륭합니다. 그러나 GitHub에는 설정되어 있습니다:

```python
>>> requests.get('https://github.com')
<Response [200]>
```

신뢰할 수 있는 CA의 인증서가 있는 CA_BUNDLE 파일이나 디렉터리의 경로를 `verify`에 전달할 수 있습니다:

```python
>>> requests.get('https://github.com', verify='/path/to/certfile')
```

또는 지속적으로 설정할 수 있습니다:

```python
s = requests.Session()
s.verify = '/path/to/certfile'
```

참고

`verify`가 디렉터리 경로로 설정된 경우, 해당 디렉터리는 OpenSSL과 함께 제공되는 `c_rehash` 유틸리티로 처리되어 있어야 합니다.

이 신뢰할 수 있는 CA 목록은 `REQUESTS_CA_BUNDLE` 환경 변수로도 지정할 수 있습니다. `REQUESTS_CA_BUNDLE`이 설정되지 않은 경우 `CURL_CA_BUNDLE`이 폴백으로 사용됩니다.

`verify`를 False로 설정하면 Requests가 SSL 인증서 검증을 무시하게 할 수도 있습니다:

```python
>>> requests.get('https://kennethreitz.org', verify=False)
<Response [200]>
```

`verify`를 `False`로 설정하면, requests는 서버가 제시하는 모든 TLS 인증서를 받아들이고 호스트 이름 불일치나 만료된 인증서를 무시하므로, 애플리케이션이 중간자(MitM) 공격에 취약해진다는 점에 유의하세요. verify를 `False`로 설정하는 것은 로컬 개발이나 테스트 중에 유용할 수 있습니다.

기본적으로 `verify`는 True로 설정됩니다. `verify` 옵션은 호스트 인증서에만 적용됩니다.

## 클라이언트 측 인증서

클라이언트 측 인증서로 사용할 로컬 인증서를, (개인 키와 인증서를 담고 있는) 단일 파일이나 두 파일 경로의 튜플로 지정할 수도 있습니다:

```python
>>> requests.get('https://kennethreitz.org', cert=('/path/client.cert', '/path/client.key'))
<Response [200]>
```

또는 지속적으로 설정할 수 있습니다:

```python
s = requests.Session()
s.cert = '/path/client.cert'
```

잘못된 경로나 유효하지 않은 인증서를 지정하면 SSLError가 발생합니다:

```python
>>> requests.get('https://kennethreitz.org', cert='/wrong_path/client.pem')
SSLError: [Errno 336265225] _ssl.c:347: error:140B0009:SSL routines:SSL_CTX_use_PrivateKey_file:PEM lib
```

경고

로컬 인증서의 개인 키는 *반드시* 암호화되어 있지 않아야 합니다. 현재 Requests는 암호화된 키의 사용을 지원하지 않습니다.

## CA 인증서

Requests는 [certifi](https://certifiio.readthedocs.io/) 패키지의 인증서를 사용합니다. 이를 통해 사용자는 Requests 버전을 변경하지 않고도 신뢰할 수 있는 인증서를 업데이트할 수 있습니다.

버전 2.16 이전에는, Requests가 [Mozilla trust store](https://hg.mozilla.org/mozilla-central/raw-file/tip/security/nss/lib/ckfw/builtins/certdata.txt)에서 가져온, 신뢰하는 루트 CA 모음을 번들로 포함했습니다. 인증서는 각 Requests 버전마다 한 번만 업데이트되었습니다. `certifi`가 설치되지 않은 경우, 상당히 오래된 버전의 Requests를 사용하면 인증서 번들이 극도로 오래된 상태가 되었습니다.

보안을 위해 certifi를 자주 업그레이드하는 것을 권장합니다!

## 본문 내용 워크플로

기본적으로 요청을 보내면 응답 본문이 즉시 다운로드됩니다. `stream` 매개변수를 사용하여 이 동작을 재정의하고, [`Response.content`](../api.md#requests.Response.content "requests.Response.content") 어트리뷰트에 접근할 때까지 응답 본문의 다운로드를 미룰 수 있습니다:

```python
tarball_url = 'https://github.com/psf/requests/tarball/main'
r = requests.get(tarball_url, stream=True)
```

이 시점에는 응답 헤더만 다운로드되었고 연결은 열린 채로 유지되므로, 내용을 조건부로 가져올 수 있습니다:

```python
if int(r.headers['content-length']) < TOO_LONG:
  content = r.content
  ...
```

[`Response.iter_content()`](../api.md#requests.Response.iter_content "requests.Response.iter_content")와 [`Response.iter_lines()`](../api.md#requests.Response.iter_lines "requests.Response.iter_lines") 메서드를 사용하여 워크플로를 더 세밀하게 제어할 수 있습니다. 또는 [`Response.raw`](../api.md#requests.Response.raw "requests.Response.raw")에 있는 하부 urllib3 `urllib3.HTTPResponse`에서 디코딩되지 않은 본문을 읽을 수 있습니다.

요청을 보낼 때 `stream`을 `True`로 설정하면, 모든 데이터를 소비하거나 [`Response.close`](../api.md#requests.Response.close "requests.Response.close")를 호출하지 않는 한 Requests는 연결을 풀로 반환할 수 없습니다. 이로 인해 연결이 비효율적으로 사용될 수 있습니다. `stream=True`를 사용하면서 요청 본문을 부분적으로 읽는(또는 전혀 읽지 않는) 경우, 항상 닫히도록 `with` 문 안에서 요청을 보내야 합니다:

```python
with requests.get('https://httpbin.org/get', stream=True) as r:
    # Do things with the response here.
```

## Keep-Alive

아주 좋은 소식입니다. urllib3 덕분에 세션 내에서 keep-alive가 100% 자동으로 이루어집니다! 세션 내에서 보내는 모든 요청은 적절한 연결을 자동으로 재사용합니다!

연결은 모든 본문 데이터를 읽은 후에만 재사용을 위해 풀로 반환된다는 점에 유의하세요. 반드시 `stream`을 `False`로 설정하거나 `Response` 객체의 `content` 프로퍼티를 읽으세요.

## 스트리밍 업로드

Requests는 스트리밍 업로드를 지원하므로, 큰 스트림이나 파일을 메모리로 읽지 않고 보낼 수 있습니다. 스트리밍하여 업로드하려면 본문에 파일류 객체를 제공하기만 하면 됩니다:

```python
with open('massive-body', 'rb') as f:
    requests.post('http://some.url/streamed', data=f)
```

경고

파일을 [바이너리 모드](../../python/tutorial/inputoutput.md#tut-files "(in Python v3.15)")로 여는 것이 강력히 권장됩니다. Requests가 `Content-Length` 헤더를 대신 제공하려고 시도할 수 있고, 그럴 경우 이 값은 파일의 *바이트* 수로 설정되기 때문입니다. 파일을 *텍스트 모드*로 열면 오류가 발생할 수 있습니다.

## 청크 인코딩된 요청

Requests는 나가고 들어오는 요청에 대한 청크 전송 인코딩도 지원합니다. 청크 인코딩된 요청을 보내려면 본문에 제너레이터(또는 길이가 없는 이터레이터)를 제공하기만 하면 됩니다:

```python
def gen():
    yield 'hi'
    yield 'there'

requests.post('http://some.url/chunked', data=gen())
```

청크 인코딩된 응답의 경우, [`Response.iter_content()`](../api.md#requests.Response.iter_content "requests.Response.iter_content")를 사용하여 데이터를 순회하는 것이 가장 좋습니다. 이상적인 상황에서는 요청에 `stream=True`를 설정했을 것이며, 이 경우 `chunk_size` 매개변수를 `None`으로 하여 `iter_content`를 호출하면 청크 단위로 순회할 수 있습니다. 청크의 최대 크기를 설정하려면 `chunk_size` 매개변수를 임의의 정수로 설정하면 됩니다.

## 멀티파트로 인코딩된 여러 파일 POST하기

하나의 요청으로 여러 파일을 보낼 수 있습니다. 예를 들어, 여러 파일 필드 ‘images’가 있는 HTML 폼에 이미지 파일을 업로드한다고 가정합니다:

```python
<input type="file" name="images" multiple="true" required="true"/>
```

이렇게 하려면 files를 `(form_field_name, file_info)` 튜플의 리스트로 설정하기만 하면 됩니다:

```python
>>> url = 'https://httpbin.org/post'
>>> multiple_files = [
...     ('images', ('foo.png', open('foo.png', 'rb'), 'image/png')),
...     ('images', ('bar.png', open('bar.png', 'rb'), 'image/png'))]
>>> r = requests.post(url, files=multiple_files)
>>> r.text
{
  ...
  'files': {'images': 'data:image/png;base64,iVBORw ....'}
  'Content-Type': 'multipart/form-data; boundary=3131623adb2043caaeb5538cc7aa0b3a',
  ...
}
```

경고

파일을 [바이너리 모드](../../python/tutorial/inputoutput.md#tut-files "(in Python v3.15)")로 여는 것이 강력히 권장됩니다. Requests가 `Content-Length` 헤더를 대신 제공하려고 시도할 수 있고, 그럴 경우 이 값은 파일의 *바이트* 수로 설정되기 때문입니다. 파일을 *텍스트 모드*로 열면 오류가 발생할 수 있습니다.

## 이벤트 훅

Requests에는 요청 과정의 일부를 조작하거나 이벤트 처리를 신호하는 데 사용할 수 있는 훅 시스템이 있습니다.

사용 가능한 훅:

**`response`:**
  Request에서 생성된 응답.

`hooks` 요청 매개변수에 `{hook_name: callback_function}` 딕셔너리를 전달하여 요청별로 훅 함수를 할당할 수 있습니다:

```python
hooks={'response': print_url}
```

이 `callback_function`은 첫 번째 인자로 데이터 청크를 받습니다.

```python
def print_url(r, *args, **kwargs):
    print(r.url)
```

콜백 함수는 자신의 예외를 처리해야 합니다. 처리되지 않은 예외는 조용히 전달되지 않으므로 Requests를 호출하는 코드에서 처리해야 합니다.

콜백 함수가 값을 반환하면, 전달된 데이터를 대체하는 것으로 간주합니다. 함수가 아무것도 반환하지 않으면 다른 것에는 영향을 주지 않습니다.

```python
def record_hook(r, *args, **kwargs):
    r.hook_called = True
    return r
```

런타임에 요청 메서드의 인자 일부를 출력해 봅시다:

```python
>>> requests.get('https://httpbin.org/', hooks={'response': print_url})
https://httpbin.org/
<Response [200]>
```

하나의 요청에 여러 훅을 추가할 수 있습니다. 두 개의 훅을 한 번에 호출해 봅시다:

```python
>>> r = requests.get('https://httpbin.org/', hooks={'response': [print_url, record_hook]})
https://httpbin.org/
>>> r.hook_called
True
```

`Session` 인스턴스에 훅을 추가할 수도 있습니다. 추가한 훅은 세션에 보내는 모든 요청에서 호출됩니다. 예를 들면 다음과 같습니다:

```python
>>> s = requests.Session()
>>> s.hooks['response'].append(print_url)
>>> s.get('https://httpbin.org/')
 https://httpbin.org/
 <Response [200]>
```

`Session`은 여러 훅을 가질 수 있으며, 추가된 순서대로 호출됩니다.

## 사용자 정의 인증

Requests를 사용하면 자신만의 인증 메커니즘을 지정할 수 있습니다.

요청 메서드에 `auth` 인자로 전달된 모든 콜러블은 요청이 전송되기 전에 요청을 수정할 기회를 갖습니다.

인증 구현은 [`AuthBase`](../api.md#requests.auth.AuthBase "requests.auth.AuthBase")의 서브클래스이며 쉽게 정의할 수 있습니다. Requests는 `requests.auth`에서 두 가지 일반적인 인증 방식 구현인 [`HTTPBasicAuth`](../api.md#requests.auth.HTTPBasicAuth "requests.auth.HTTPBasicAuth")와 [`HTTPDigestAuth`](../api.md#requests.auth.HTTPDigestAuth "requests.auth.HTTPDigestAuth")를 제공합니다.

`X-Pizza` 헤더가 비밀번호 값으로 설정된 경우에만 응답하는 웹 서비스가 있다고 해 봅시다. 있을 법하지 않지만, 그냥 그렇다고 칩시다.

```python
from requests.auth import AuthBase

class PizzaAuth(AuthBase):
    """Attaches HTTP Pizza Authentication to the given Request object."""
    def __init__(self, username):
        # setup any auth-related data here
        self.username = username

    def __call__(self, r):
        # modify and return the request
        r.headers['X-Pizza'] = self.username
        return r
```

그런 다음 Pizza Auth를 사용하여 요청을 보낼 수 있습니다:

```python
>>> requests.get('http://pizzabin.org/admin', auth=PizzaAuth('kenneth'))
<Response [200]>
```

## 스트리밍 요청

[`Response.iter_lines()`](../api.md#requests.Response.iter_lines "requests.Response.iter_lines")를 사용하면 [Twitter Streaming API](https://dev.twitter.com/streaming/overview) 같은 스트리밍 API를 쉽게 순회할 수 있습니다. `stream`을 `True`로 설정하고 [`iter_lines`](../api.md#requests.Response.iter_lines "requests.Response.iter_lines")로 응답을 순회하기만 하면 됩니다:

```python
import json
import requests

r = requests.get('https://httpbin.org/stream/20', stream=True)

for line in r.iter_lines():

    # filter out keep-alive new lines
    if line:
        decoded_line = line.decode('utf-8')
        print(json.loads(decoded_line))
```

[`Response.iter_lines()`](../api.md#requests.Response.iter_lines "requests.Response.iter_lines")나 [`Response.iter_content()`](../api.md#requests.Response.iter_content "requests.Response.iter_content")와 함께 decode_unicode=True를 사용할 때는, 서버가 인코딩을 제공하지 않는 경우를 대비해 폴백 인코딩을 제공하는 것이 좋습니다:

```python
r = requests.get('https://httpbin.org/stream/20', stream=True)

if r.encoding is None:
    r.encoding = 'utf-8'

for line in r.iter_lines(decode_unicode=True):
    if line:
        print(json.loads(line))
```

경고

[`iter_lines`](../api.md#requests.Response.iter_lines "requests.Response.iter_lines")는 재진입에 안전하지 않습니다. 이 메서드를 여러 번 호출하면 수신된 데이터 일부가 손실됩니다. 여러 곳에서 호출해야 한다면, 대신 결과 이터레이터 객체를 사용하세요:

```python
lines = r.iter_lines()
# Save the first line for later or just skip it

first_line = next(lines)

for line in lines:
    print(line)
```

## 프록시

프록시를 사용해야 한다면, 모든 요청 메서드의 `proxies` 인자로 개별 요청을 구성할 수 있습니다:

```python
import requests

proxies = {
  'http': 'http://10.10.1.10:3128',
  'https': 'http://10.10.1.10:1080',
}

requests.get('http://example.org', proxies=proxies)
```

또는 전체 [`Session`](../api.md#requests.Session "requests.Session")에 대해 한 번만 구성할 수 있습니다:

```python
import requests

proxies = {
  'http': 'http://10.10.1.10:3128',
  'https': 'http://10.10.1.10:1080',
}
session = requests.Session()
session.proxies.update(proxies)

session.get('http://example.org')
```

경고

`session.proxies`를 설정하면 예상과 다르게 동작할 수 있습니다. 제공된 값은 환경 프록시([urllib.request.getproxies](https://docs.python.org/3/library/urllib.request.html#urllib.request.getproxies)가 반환하는 것)로 덮어써집니다. 환경 프록시가 있는 상황에서 프록시가 확실히 사용되도록 하려면, 위에서 처음 설명한 대로 모든 개별 요청에 `proxies` 인자를 명시적으로 지정하세요.

자세한 내용은 [#2018](https://github.com/psf/requests/issues/2018)을 참조하세요.

위와 같이 요청별로 프록시 구성을 재정의하지 않으면, Requests는 표준 환경 변수 `http_proxy`, `https_proxy`, `no_proxy`, `all_proxy`로 정의된 프록시 구성에 의존합니다. 이러한 변수의 대문자 변형도 지원됩니다. 따라서 이들을 설정하여 Requests를 구성할 수 있습니다(필요에 맞는 것만 설정하세요):

```python
$ export HTTP_PROXY="http://10.10.1.10:3128"
$ export HTTPS_PROXY="http://10.10.1.10:1080"
$ export ALL_PROXY="socks5://10.10.1.10:3434"

$ python
>>> import requests
>>> requests.get('http://example.org')
```

프록시에 HTTP Basic Auth를 사용하려면, 위의 구성 항목 중 어디에서나 http://user:password@host/ 문법을 사용하세요:

```python
$ export HTTPS_PROXY="http://user:pass@10.10.1.10:1080"

$ python
>>> proxies = {'http': 'http://user:pass@10.10.1.10:3128/'}
```

경고

민감한 사용자 이름과 비밀번호 정보를 환경 변수나 버전 관리되는 파일에 저장하는 것은 보안 위험이며 절대 권장하지 않습니다.

특정 스킴과 호스트에 대한 프록시를 지정하려면, 키에 scheme://hostname 형식을 사용하세요. 이는 주어진 스킴과 정확한 호스트 이름에 대한 모든 요청과 일치합니다.

```python
proxies = {'http://10.20.1.128': 'http://10.10.1.10:5323'}
```

프록시 URL에는 반드시 스킴이 포함되어야 한다는 점에 유의하세요.

마지막으로, https 연결에 프록시를 사용하려면 일반적으로 로컬 머신이 프록시의 루트 인증서를 신뢰해야 한다는 점에 유의하세요. 기본적으로 Requests가 신뢰하는 인증서 목록은 다음과 같이 찾을 수 있습니다:

```python
from requests.utils import DEFAULT_CA_BUNDLE_PATH
print(DEFAULT_CA_BUNDLE_PATH)
```

`REQUESTS_CA_BUNDLE`(또는 `CURL_CA_BUNDLE`) 환경 변수를 다른 파일 경로로 설정하여 이 기본 인증서 번들을 재정의합니다:

```python
$ export REQUESTS_CA_BUNDLE="/usr/local/myproxy_info/cacert.pem"
$ export https_proxy="http://10.10.1.10:1080"

$ python
>>> import requests
>>> requests.get('https://example.org')
```

### SOCKS

버전 2.10.0에 추가.

기본 HTTP 프록시 외에도, Requests는 SOCKS 프로토콜을 사용하는 프록시도 지원합니다. 이는 선택적 기능이며, 사용하기 전에 추가 타사 라이브러리를 설치해야 합니다.

이 기능의 의존성은 `pip`로 얻을 수 있습니다:

```python
$ python -m pip install 'requests[socks]'
```

이러한 의존성을 설치하고 나면, SOCKS 프록시를 사용하는 것은 HTTP 프록시를 사용하는 것만큼 쉽습니다:

```python
proxies = {
    'http': 'socks5://user:pass@host:port',
    'https': 'socks5://user:pass@host:port'
}
```

`socks5` 스킴을 사용하면 DNS 확인이 프록시 서버가 아니라 클라이언트에서 이루어집니다. 이는 스킴을 사용하여 DNS 확인을 클라이언트와 프록시 중 어디에서 수행할지 결정하는 curl과 일치합니다. 프록시 서버에서 도메인을 확인하려면 스킴으로 `socks5h`를 사용하세요.

## 규격 준수

Requests는 사용자에게 어려움을 주지 않는 범위에서 모든 관련 명세와 RFC를 준수하도록 의도되었습니다. 명세에 대한 이러한 주의로 인해, 관련 명세에 익숙하지 않은 사람에게는 이상해 보일 수 있는 동작이 있을 수 있습니다.

### 인코딩

응답을 받으면, Requests는 [`Response.text`](../api.md#requests.Response.text "requests.Response.text") 어트리뷰트에 접근할 때 응답을 디코딩하는 데 사용할 인코딩을 추측합니다. Requests는 먼저 HTTP 헤더에서 인코딩을 확인하고, 없으면 [charset_normalizer](https://pypi.org/project/charset_normalizer/)나 [chardet](https://github.com/chardet/chardet)를 사용하여 인코딩을 추측하려고 시도합니다.

`chardet`가 설치되어 있으면 `requests`는 이를 사용하지만, python3에서는 `chardet`가 더 이상 필수 의존성이 아닙니다. `chardet` 라이브러리는 LGPL 라이선스 의존성이며, 일부 requests 사용자는 필수적인 LGPL 라이선스 의존성에 의존할 수 없습니다.

`[use_chardet_on_py3]` 추가 항목을 지정하지 않고 `requests`를 설치하고 `chardet`가 아직 설치되어 있지 않으면, `requests`는 (MIT 라이선스의) `charset-normalizer`를 사용하여 인코딩을 추측합니다.

Requests가 인코딩을 추측하지 않는 유일한 경우는 HTTP 헤더에 명시적인 charset이 없고, **또한** `Content-Type` 헤더에 `text`가 포함된 경우입니다. 이 상황에서 [RFC 2616](https://www.w3.org/Protocols/rfc2616/rfc2616-sec3.html#sec3.7.1)은 기본 charset이 `ISO-8859-1`이어야 한다고 규정합니다. 이 경우 Requests는 명세를 따릅니다. 다른 인코딩이 필요하면 [`Response.encoding`](../api.md#requests.Response.encoding "requests.Response.encoding") 프로퍼티를 직접 설정하거나 원시 [`Response.content`](../api.md#requests.Response.content "requests.Response.content")를 사용할 수 있습니다.

## HTTP 동사

Requests는 거의 모든 HTTP 동사, 즉 GET, OPTIONS, HEAD, POST, PUT, PATCH, DELETE에 대한 접근을 제공합니다. 다음은 GitHub API를 사용하여 Requests에서 이러한 다양한 동사를 사용하는 자세한 예제입니다.

가장 일반적으로 사용되는 동사인 GET부터 시작하겠습니다. HTTP GET은 주어진 URL에서 리소스를 반환하는 멱등 메서드입니다. 따라서 웹 위치에서 데이터를 가져오려고 할 때 사용해야 하는 동사입니다. 사용 예로 GitHub에서 특정 커밋에 대한 정보를 얻으려는 경우가 있습니다. Requests의 커밋 `a050faf`를 원한다고 가정해 봅시다. 다음과 같이 가져옵니다:

```python
>>> import requests
>>> r = requests.get('https://api.github.com/repos/psf/requests/git/commits/a050faf084662f3a352dd1a941f2c7c9f886d4ad')
```

GitHub가 올바르게 응답했는지 확인해야 합니다. 그렇다면 어떤 유형의 내용인지 알아내고 싶을 것입니다. 다음과 같이 합니다:

```python
>>> if r.status_code == requests.codes.ok:
...     print(r.headers['content-type'])
...
application/json; charset=utf-8
```

GitHub는 JSON을 반환합니다. 아주 좋습니다. [`r.json`](../api.md#requests.Response.json "requests.Response.json") 메서드를 사용하여 이를 Python 객체로 구문 분석할 수 있습니다.

```python
>>> commit_data = r.json()

>>> print(commit_data.keys())
['committer', 'author', 'url', 'tree', 'sha', 'parents', 'message']

>>> print(commit_data['committer'])
{'date': '2012-05-10T11:10:50-07:00', 'email': 'me@kennethreitz.com', 'name': 'Kenneth Reitz'}

>>> print(commit_data['message'])
makin' history
```

지금까지는 매우 간단합니다. 그럼 GitHub API를 조금 살펴봅시다. 문서를 볼 수도 있지만, 대신 Requests를 사용하면 조금 더 재미있을지도 모릅니다. Requests OPTIONS 동사를 활용하여 방금 사용한 url에서 어떤 종류의 HTTP 메서드가 지원되는지 확인할 수 있습니다.

```python
>>> verbs = requests.options(r.url)
>>> verbs.status_code
500
```

어, 뭐라고요? 도움이 되지 않네요! 알고 보니 GitHub는 많은 API 제공자처럼 실제로 OPTIONS 메서드를 구현하지 않습니다. 이는 짜증 나는 누락이지만 괜찮습니다. 지루한 문서를 사용하면 됩니다. 하지만 GitHub가 OPTIONS를 올바르게 구현했다면, 헤더에 허용된 메서드를 반환해야 합니다. 예를 들면 다음과 같습니다.

```python
>>> verbs = requests.options('http://a-good-website.com/api/cats')
>>> print(verbs.headers['allow'])
GET,HEAD,POST,OPTIONS
```

문서를 보면, 커밋에 허용된 유일한 다른 메서드는 새 커밋을 생성하는 POST임을 알 수 있습니다. Requests 저장소를 사용하고 있으므로 서투른 POST를 보내는 것은 피해야 할 것입니다. 대신 GitHub의 Issues 기능을 가지고 놀아 봅시다.

이 문서는 [Issue #482](https://github.com/psf/requests/issues/482)에 대한 응답으로 추가되었습니다. 이 이슈가 이미 존재하므로 이를 예로 사용하겠습니다. 먼저 이슈를 가져와 봅시다.

```python
>>> r = requests.get('https://api.github.com/repos/psf/requests/issues/482')
>>> r.status_code
200

>>> issue = json.loads(r.text)

>>> print(issue['title'])
Feature any http verb in docs

>>> print(issue['comments'])
3
```

좋습니다, 댓글이 세 개 있습니다. 그중 마지막 댓글을 살펴봅시다.

```python
>>> r = requests.get(r.url + '/comments')
>>> r.status_code
200

>>> comments = r.json()

>>> print(comments[0].keys())
['body', 'url', 'created_at', 'updated_at', 'user', 'id']

>>> print(comments[2]['body'])
Probably in the "advanced" section
```

음, 바보 같은 위치인 것 같네요. 게시자에게 바보 같다고 알려 주는 댓글을 게시해 봅시다. 그런데 게시자가 누구죠?

```python
>>> print(comments[2]['user']['login'])
kennethreitz
```

좋습니다, 이 Kenneth라는 사람에게 이 예제는 대신 빠른 시작 가이드에 들어가야 한다고 생각한다고 알려 줍시다. GitHub API 문서에 따르면, 이렇게 하는 방법은 스레드에 POST하는 것입니다. 해 봅시다.

```python
>>> body = json.dumps({u"body": u"Sounds great! I'll get right on it!"})
>>> url = u"https://api.github.com/repos/psf/requests/issues/482/comments"

>>> r = requests.post(url=url, data=body)
>>> r.status_code
404
```

어, 이상하네요. 아마 인증이 필요한 것 같습니다. 골치 아프겠죠? 아닙니다. Requests를 사용하면 매우 일반적인 Basic Auth를 포함하여 다양한 형태의 인증을 쉽게 사용할 수 있습니다.

```python
>>> from requests.auth import HTTPBasicAuth
>>> auth = HTTPBasicAuth('fake@example.com', 'not_a_real_password')

>>> r = requests.post(url=url, data=body, auth=auth)
>>> r.status_code
201

>>> content = r.json()
>>> print(content['body'])
Sounds great! I'll get right on it.
```

훌륭합니다. 아, 잠깐, 아니에요! 고양이에게 밥을 주러 가야 해서 시간이 좀 걸릴 거라고 덧붙이려고 했습니다. 이 댓글을 편집할 수만 있다면! 다행히 GitHub에서는 또 다른 HTTP 동사인 PATCH를 사용하여 이 댓글을 편집할 수 있습니다. 해 봅시다.

```python
>>> print(content[u"id"])
5804413

>>> body = json.dumps({u"body": u"Sounds great! I'll get right on it once I feed my cat."})
>>> url = u"https://api.github.com/repos/psf/requests/issues/comments/5804413"

>>> r = requests.patch(url=url, data=body, auth=auth)
>>> r.status_code
200
```

훌륭합니다. 이제 이 Kenneth라는 사람을 괴롭히기 위해, 애태우게 두고 제가 이 작업을 하고 있다는 사실을 알려 주지 않기로 했습니다. 즉, 이 댓글을 삭제하고 싶습니다. GitHub에서는 매우 적절한 이름의 DELETE 메서드를 사용하여 댓글을 삭제할 수 있습니다. 없애 봅시다.

```python
>>> r = requests.delete(url=url, auth=auth)
>>> r.status_code
204
>>> r.headers['status']
'204 No Content'
```

훌륭합니다. 모두 사라졌습니다. 마지막으로 알고 싶은 것은 요청 한도를 얼마나 사용했는지입니다. 알아봅시다. GitHub는 해당 정보를 헤더로 보내므로, 전체 페이지를 다운로드하는 대신 HEAD 요청을 보내 헤더를 가져오겠습니다.

```python
>>> r = requests.head(url=url, auth=auth)
>>> print(r.headers)
...
'x-ratelimit-remaining': '4995'
'x-ratelimit-limit': '5000'
...
```

훌륭합니다. 이제 온갖 흥미로운 방법으로 GitHub API를 4995번 더 남용하는 Python 프로그램을 작성할 시간입니다.

## 사용자 정의 동사

어떤 이유로든 위에서 다루지 않은 HTTP 동사의 사용을 허용하거나 심지어 요구하는 서버로 작업하는 경우가 있을 수 있습니다. 일부 WEBDAV 서버가 사용하는 MKCOL 메서드가 그 예입니다. 걱정하지 마세요. 이러한 동사도 Requests에서 사용할 수 있습니다. 내장 `.request` 메서드를 사용하면 됩니다. 예를 들면 다음과 같습니다:

```python
>>> r = requests.request('MKCOL', url, data=data)
>>> r.status_code
200 # Assuming your call was correct
```

이를 활용하면 서버가 허용하는 모든 메서드 동사를 사용할 수 있습니다.

## Link 헤더

많은 HTTP API에는 Link 헤더가 있습니다. 이는 API를 더 자기 기술적이고 발견하기 쉽게 만듭니다.

예를 들어, GitHub는 API의 [페이지네이션](https://docs.github.com/en/rest/guides/using-pagination-in-the-rest-api)에 이를 사용합니다:

```python
>>> url = 'https://api.github.com/users/kennethreitz/repos?page=1&per_page=10'
>>> r = requests.head(url=url)
>>> r.headers['link']
'<https://api.github.com/users/kennethreitz/repos?page=2&per_page=10>; rel="next", <https://api.github.com/users/kennethreitz/repos?page=6&per_page=10>; rel="last"'
```

Requests는 이러한 링크 헤더를 자동으로 구문 분석하여 쉽게 사용할 수 있게 합니다:

```python
>>> r.links["next"]
{'url': 'https://api.github.com/users/kennethreitz/repos?page=2&per_page=10', 'rel': 'next'}

>>> r.links["last"]
{'url': 'https://api.github.com/users/kennethreitz/repos?page=7&per_page=10', 'rel': 'last'}
```

## 전송 어댑터

v1.0.0부터 Requests는 전송 어댑터(Transport Adapter)를 사용하는 모듈식 내부 설계로 전환했습니다. 이러한 객체는 HTTP 서비스에 대한 상호 작용 방법을 정의하는 메커니즘을 제공합니다. 특히 서비스별 구성을 적용할 수 있게 합니다.

Requests는 단일 전송 어댑터인 [`HTTPAdapter`](../api.md#requests.adapters.HTTPAdapter "requests.adapters.HTTPAdapter")를 제공합니다. 이 어댑터는 강력한 [urllib3](https://github.com/urllib3/urllib3) 라이브러리를 사용하여 HTTP 및 HTTPS와의 기본 Requests 상호 작용을 제공합니다. Requests [`Session`](../api.md#requests.Session "requests.Session")이 초기화될 때마다, HTTP용으로 하나, HTTPS용으로 하나가 [`Session`](../api.md#requests.Session "requests.Session") 객체에 연결됩니다.

Requests를 사용하면 특정 기능을 제공하는 자신만의 전송 어댑터를 만들어 사용할 수 있습니다. 전송 어댑터를 만들고 나면, 어떤 웹 서비스에 적용해야 하는지에 대한 표시와 함께 Session 객체에 마운트할 수 있습니다.

```python
>>> s = requests.Session()
>>> s.mount('https://github.com/', MyAdapter())
```

mount 호출은 전송 어댑터의 특정 인스턴스를 접두사에 등록합니다. 마운트되고 나면, 해당 세션을 사용하여 보내는 HTTP 요청 중 URL이 주어진 접두사로 시작하는 모든 요청은 주어진 전송 어댑터를 사용합니다.

참고

어댑터는 가장 긴 접두사 일치를 기준으로 선택됩니다. `http://localhost` 같은 접두사는 `http://localhost.other.com`이나 `http://localhost@other.com`과도 일치한다는 점에 주의하세요. 전체 호스트 이름은 `/`로 끝내는 것이 좋습니다.

전송 어댑터 구현의 많은 세부 사항은 이 문서의 범위를 벗어나지만, 간단한 SSL 사용 사례는 다음 예제를 살펴보세요. 그 이상이 필요하면 [`BaseAdapter`](../api.md#requests.adapters.BaseAdapter "requests.adapters.BaseAdapter")를 서브클래싱하는 것을 살펴볼 수 있습니다.

### 예제: 특정 SSL 버전

Requests 팀은 하부 라이브러리([urllib3](https://github.com/urllib3/urllib3))의 기본 SSL 버전을 그대로 사용하기로 선택했습니다. 일반적으로는 괜찮지만, 때때로 기본값과 호환되지 않는 버전을 사용하는 서비스 엔드포인트에 연결해야 할 수도 있습니다.

기존 HTTPAdapter 구현의 대부분을 가져와서 urllib3로 전달되는 *ssl_version* 매개변수를 추가하면, 이를 위해 전송 어댑터를 사용할 수 있습니다. 라이브러리가 SSLv3를 사용하도록 지시하는 전송 어댑터를 만들어 봅시다:

```python
import ssl
from urllib3.poolmanager import PoolManager

from requests.adapters import HTTPAdapter

class Ssl3HttpAdapter(HTTPAdapter):
    """"Transport adapter" that allows us to use SSLv3."""

    def init_poolmanager(self, connections, maxsize, block=False):
        self.poolmanager = PoolManager(
            num_pools=connections, maxsize=maxsize,
            block=block, ssl_version=ssl.PROTOCOL_SSLv3)
```

### 예제: 자동 재시도

기본적으로 Requests는 실패한 연결을 재시도하지 않습니다. 그러나 [urllib3.util.Retry](https://urllib3.readthedocs.io/en/stable/reference/urllib3.util.html#urllib3.util.Retry) 클래스를 사용하면 Requests [`Session`](../api.md#requests.Session "requests.Session") 내에서 백오프를 포함한 강력한 기능을 갖춘 자동 재시도를 구현할 수 있습니다:

```python
from urllib3.util import Retry
from requests import Session
from requests.adapters import HTTPAdapter

s = Session()
retries = Retry(
    total=3,
    backoff_factor=0.1,
    status_forcelist=[502, 503, 504],
    allowed_methods={'POST'},
)
s.mount('https://', HTTPAdapter(max_retries=retries))
```

## 블로킹인가 논블로킹인가?

기본 전송 어댑터를 사용하는 경우, Requests는 어떤 종류의 논블로킹 IO도 제공하지 않습니다. [`Response.content`](../api.md#requests.Response.content "requests.Response.content") 프로퍼티는 전체 응답이 다운로드될 때까지 블록합니다. 더 세밀한 제어가 필요하다면, 라이브러리의 스트리밍 기능([스트리밍 요청](#streaming-requests) 참조)을 사용하여 한 번에 더 적은 양의 응답을 가져올 수 있습니다. 그러나 이러한 호출도 여전히 블록합니다.

블로킹 IO의 사용이 걱정된다면, Requests를 Python의 비동기 프레임워크 중 하나와 결합하는 프로젝트가 많이 있습니다. 훌륭한 예로 [requests-threads](https://github.com/requests/requests-threads), [grequests](https://github.com/spyoungtech/grequests), [requests-futures](https://github.com/ross/requests-futures), [httpx](https://github.com/encode/httpx)가 있습니다.

## 헤더 순서

드문 경우이지만 정렬된 방식으로 헤더를 제공하고 싶을 수 있습니다. `headers` 키워드 인자에 `OrderedDict`를 전달하면 헤더에 순서가 제공됩니다. *그러나* Requests가 사용하는 기본 헤더의 순서가 우선하므로, `headers` 키워드 인자에서 기본 헤더를 재정의하면 해당 키워드 인자의 다른 헤더와 비교하여 순서가 어긋나 보일 수 있습니다.

이것이 문제가 된다면, [`Session.headers`](../api.md#requests.Session.headers "requests.Session.headers")를 사용자 정의 `OrderedDict`로 설정하여 [`Session`](../api.md#requests.Session "requests.Session") 객체에 기본 헤더를 설정하는 것을 고려해야 합니다. 그 순서는 항상 우선합니다.

## 타임아웃

외부 서버에 대한 대부분의 요청에는 서버가 제때 응답하지 않는 경우를 대비해 타임아웃을 설정해야 합니다. 기본적으로 타임아웃 값을 명시적으로 설정하지 않으면 요청은 타임아웃되지 않습니다. 타임아웃이 없으면 코드가 몇 분 이상 멈출 수 있습니다.

**연결(connect)** 타임아웃은 클라이언트가 원격 머신에 대한 연결을 설정할 때까지(소켓의 [connect()](https://linux.die.net/man/2/connect) 호출에 해당) Requests가 기다리는 시간(초)입니다. 연결 타임아웃은 기본 [TCP 패킷 재전송 창](https://datatracker.ietf.org/doc/html/rfc2988)인 3의 배수보다 약간 크게 설정하는 것이 좋습니다.

클라이언트가 서버에 연결하고 HTTP 요청을 보내고 나면, **읽기(read)** 타임아웃은 클라이언트가 서버가 응답을 보낼 때까지 기다리는 시간(초)입니다. (구체적으로는, 서버에서 전송되는 바이트 *사이에* 클라이언트가 기다리는 시간(초)입니다. 99.9%의 경우, 이는 서버가 첫 번째 바이트를 보내기 전까지의 시간입니다).

다음과 같이 타임아웃에 단일 값을 지정하면:

```python
r = requests.get('https://github.com', timeout=5)
```

타임아웃 값이 `connect`와 `read` 타임아웃 모두에 적용됩니다. 값을 따로 설정하려면 튜플을 지정하세요:

```python
r = requests.get('https://github.com', timeout=(3.05, 27))
```

원격 서버가 매우 느리다면, 타임아웃 값으로 None을 전달하고 커피를 한 잔 가지러 가서 Requests가 응답을 영원히 기다리도록 할 수 있습니다.

```python
r = requests.get('https://github.com', timeout=None)
```

참고

연결 타임아웃은 IP 주소에 대한 각 연결 시도에 적용됩니다. 도메인 이름에 여러 주소가 있으면, 하부 `urllib3`은 하나가 성공적으로 연결될 때까지 각 주소를 순차적으로 시도합니다. 이로 인해 실제 총 연결 타임아웃이 지정된 시간보다 *몇 배* 더 길어질 수 있습니다. 예를 들어 IPv4와 IPv6 주소가 모두 있는 응답 없는 서버는 체감 타임아웃이 *두 배*가 되므로, 연결 타임아웃을 설정할 때 이를 고려하세요.

참고

연결 타임아웃과 읽기 타임아웃 모두 [wall clock](https://wiki.php.net/rfc/max_execution_wall_time)이 아닙니다. 즉, 요청을 시작하면서 시간을 확인한 다음 요청이 완료되거나 타임아웃될 때 시간을 확인하면, 실제 시간이 지정한 시간보다 더 길 수 있습니다.
