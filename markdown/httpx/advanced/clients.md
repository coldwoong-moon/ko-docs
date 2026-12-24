<!-- 원문: https://www.python-httpx.org/advanced/clients/ | HTTPX 0.29.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

!!! hint
    Requests를 사용하다 오셨다면, `requests.Session()` 대신 `httpx.Client()`를 사용하면 됩니다.

## 왜 Client를 사용하나요?

!!! note "요약(TL;DR)"
    실험, 일회성 스크립트, 프로토타입을 넘어서는 작업을 한다면 `Client` 인스턴스를 사용해야 합니다.

**네트워크 리소스의 더 효율적인 사용**

[빠른 시작](../quickstart.md) 가이드에 설명된 최상위 API로 요청을 보내면 HTTPX는 _모든 개별 요청마다_ 새 연결을 수립해야 합니다(연결은 재사용되지 않습니다). 호스트에 대한 요청 수가 늘어나면 이는 금세 비효율적이 됩니다.

반면 `Client` 인스턴스는 [HTTP 커넥션 풀링](https://en.wikipedia.org/wiki/HTTP_persistent_connection)을 사용합니다. 즉, 같은 호스트에 여러 요청을 보낼 때 `Client`는 요청마다 하부 TCP 연결을 다시 만들지 않고 재사용합니다.

이는 최상위 API를 사용할 때에 비해 다음을 포함한 **상당한 성능 향상**을 가져올 수 있습니다:

- 요청 간 지연 시간 감소(핸드셰이크 없음).
- CPU 사용량 및 왕복 횟수 감소.
- 네트워크 혼잡 감소.

**추가 기능**

`Client` 인스턴스는 최상위 API에서는 사용할 수 없는 다음과 같은 기능도 지원합니다:

- 요청 간 쿠키 유지.
- 나가는 모든 요청에 설정 적용.
- HTTP 프록시를 통한 요청 전송.
- [HTTP/2](../http2.md) 사용.

이 페이지의 다른 섹션에서 `Client` 인스턴스로 할 수 있는 일을 더 자세히 다룹니다.

## 사용법

`Client`를 사용하는 권장 방법은 컨텍스트 관리자로 사용하는 것입니다. 이렇게 하면 `with` 블록을 벗어날 때 연결이 올바르게 정리됩니다:

```python
with httpx.Client() as client:
    ...
```

또는 블록을 사용하지 않고 `.close()`로 커넥션 풀을 명시적으로 닫을 수 있습니다:

```python
client = httpx.Client()
try:
    ...
finally:
    client.close()
```

## 요청 보내기

`Client`가 있으면 `.get()`, `.post()` 등을 사용하여 요청을 보낼 수 있습니다. 예를 들면 다음과 같습니다:

```pycon
>>> with httpx.Client() as client:
...     r = client.get('https://example.com')
...
>>> r
<Response [200 OK]>
```

이 메서드들은 `httpx.get()`, `httpx.post()` 등과 같은 인자를 받습니다. 즉, [빠른 시작](../quickstart.md) 가이드에 설명된 모든 기능을 클라이언트 수준에서도 사용할 수 있습니다.

예를 들어, 사용자 정의 헤더와 함께 요청을 보내려면 다음과 같이 합니다:

```pycon
>>> with httpx.Client() as client:
...     headers = {'X-Custom': 'value'}
...     r = client.get('https://example.com', headers=headers)
...
>>> r.request.headers['X-Custom']
'value'
```

## 요청 간 설정 공유하기

클라이언트를 사용하면 `Client` 생성자에 매개변수를 전달하여 나가는 모든 요청에 설정을 적용할 수 있습니다.

예를 들어, _모든 요청에_ 사용자 정의 헤더 집합을 적용하려면 다음과 같이 합니다:

```pycon
>>> url = 'http://httpbin.org/headers'
>>> headers = {'user-agent': 'my-app/0.0.1'}
>>> with httpx.Client(headers=headers) as client:
...     r = client.get(url)
...
>>> r.json()['headers']['User-Agent']
'my-app/0.0.1'
```

## 설정 병합

설정 옵션이 클라이언트 수준과 요청 수준 모두에서 제공되면 다음 두 가지 중 하나가 일어납니다:

- 헤더, 쿼리 매개변수, 쿠키의 경우 값이 함께 결합됩니다. 예를 들면 다음과 같습니다:

```pycon
>>> headers = {'X-Auth': 'from-client'}
>>> params = {'client_id': 'client1'}
>>> with httpx.Client(headers=headers, params=params) as client:
...     headers = {'X-Custom': 'from-request'}
...     params = {'request_id': 'request1'}
...     r = client.get('https://example.com', headers=headers, params=params)
...
>>> r.request.url
URL('https://example.com?client_id=client1&request_id=request1')
>>> r.request.headers['X-Auth']
'from-client'
>>> r.request.headers['X-Custom']
'from-request'
```

- 다른 모든 매개변수의 경우 요청 수준의 값이 우선합니다. 예를 들면 다음과 같습니다:

```pycon
>>> with httpx.Client(auth=('tom', 'mot123')) as client:
...     r = client.get('https://example.com', auth=('alice', 'ecila123'))
...
>>> _, _, auth = r.request.headers['Authorization'].partition(' ')
>>> import base64
>>> base64.b64decode(auth)
b'alice:ecila123'
```

클라이언트 수준과 요청 수준 매개변수의 병합을 더 세밀하게 제어해야 한다면 [Request 인스턴스](#request-instances)를 참조하세요.

## 기타 클라이언트 전용 설정 옵션

또한 `Client`는 요청 수준에서는 사용할 수 없는 몇 가지 설정 옵션을 받습니다.

예를 들어, `base_url`을 사용하면 나가는 모든 요청 앞에 URL을 덧붙일 수 있습니다:

```pycon
>>> with httpx.Client(base_url='http://httpbin.org') as client:
...     r = client.get('/headers')
...
>>> r.request.url
URL('http://httpbin.org/headers')
```

사용 가능한 모든 클라이언트 매개변수의 목록은 [`Client`](../api.md#client) API 레퍼런스를 참조하세요.

---

## Request 인스턴스

네트워크로 전송되는 내용을 최대한 제어할 수 있도록, HTTPX는 명시적인 [`Request`](../api.md#request) 인스턴스 생성을 지원합니다:

```python
request = httpx.Request("GET", "https://example.com")
```

`Request` 인스턴스를 네트워크로 보내려면 [`Client` 인스턴스](#client-instances)를 만들고 `.send()`를 사용합니다:

```python
with httpx.Client() as client:
    response = client.send(request)
    ...
```

기본 [매개변수 병합](#merging-of-parameters)에서 지원하지 않는 방식으로 클라이언트 수준과 요청 수준 옵션을 혼합해야 한다면, `.build_request()`를 사용한 다음 `Request` 인스턴스를 임의로 수정할 수 있습니다. 예를 들면 다음과 같습니다:

```python
headers = {"X-Api-Key": "...", "X-Client-ID": "ABC123"}

with httpx.Client(headers=headers) as client:
    request = client.build_request("GET", "https://api.example.com")

    print(request.headers["X-Client-ID"])  # "ABC123"

    # Don't send the API key for this particular request.
    del request.headers["X-Api-Key"]

    response = client.send(request)
    ...
```

## 다운로드 진행 상황 모니터링

대용량 응답의 다운로드 진행 상황을 모니터링해야 한다면, 응답 스트리밍을 사용하고 `response.num_bytes_downloaded` 프로퍼티를 확인하면 됩니다.

HTTP 응답 압축이 사용되는 경우 `response.content`나 `response.iter_content()`가 반환하는 총 바이트 수가 응답의 원시 콘텐츠 길이와 항상 일치하지는 않으므로, 다운로드 진행 상황을 올바르게 판단하려면 이 인터페이스가 필요합니다.

예를 들어, 응답을 다운로드하는 동안 [`tqdm`](https://github.com/tqdm/tqdm) 라이브러리로 진행률 표시줄을 보여 주려면 다음과 같이 할 수 있습니다…

```python
import tempfile

import httpx
from tqdm import tqdm

with tempfile.NamedTemporaryFile() as download_file:
    url = "https://speed.hetzner.de/100MB.bin"
    with httpx.stream("GET", url) as response:
        total = int(response.headers["Content-Length"])

        with tqdm(total=total, unit_scale=True, unit_divisor=1024, unit="B") as progress:
            num_bytes_downloaded = response.num_bytes_downloaded
            for chunk in response.iter_bytes():
                download_file.write(chunk)
                progress.update(response.num_bytes_downloaded - num_bytes_downloaded)
                num_bytes_downloaded = response.num_bytes_downloaded
```

![tqdm 진행률 표시줄](../../../httpx/img/tqdm-progress.gif)

다음은 [`rich`](https://github.com/willmcgugan/rich) 라이브러리를 사용하는 또 다른 예제입니다…

```python
import tempfile
import httpx
import rich.progress

with tempfile.NamedTemporaryFile() as download_file:
    url = "https://speed.hetzner.de/100MB.bin"
    with httpx.stream("GET", url) as response:
        total = int(response.headers["Content-Length"])

        with rich.progress.Progress(
            "[progress.percentage]{task.percentage:>3.0f}%",
            rich.progress.BarColumn(bar_width=None),
            rich.progress.DownloadColumn(),
            rich.progress.TransferSpeedColumn(),
        ) as progress:
            download_task = progress.add_task("Download", total=total)
            for chunk in response.iter_bytes():
                download_file.write(chunk)
                progress.update(download_task, completed=response.num_bytes_downloaded)
```

![rich 진행률 표시줄](../../../httpx/img/rich-progress.gif.webp)

## 업로드 진행 상황 모니터링

대용량 응답의 업로드 진행 상황을 모니터링해야 한다면, 요청 콘텐츠 제너레이터 스트리밍을 사용할 수 있습니다.

예를 들어, [`tqdm`](https://github.com/tqdm/tqdm) 라이브러리로 진행률 표시줄을 보여 주는 방법은 다음과 같습니다.

```python
import io
import random

import httpx
from tqdm import tqdm


def gen():
    """
    this is a complete example with generated random bytes.
    you can replace `io.BytesIO` with real file object.
    """
    total = 32 * 1024 * 1024  # 32m
    with tqdm(ascii=True, unit_scale=True, unit='B', unit_divisor=1024, total=total) as bar:
        with io.BytesIO(random.randbytes(total)) as f:
            while data := f.read(1024):
                yield data
                bar.update(len(data))


httpx.post("https://httpbin.org/post", content=gen())
```

![tqdm 진행률 표시줄](../../../httpx/img/tqdm-progress.gif)

## 멀티파트 파일 인코딩

[빠른 시작](../quickstart.md#sending-multipart-file-uploads)에서 언급했듯이,
멀티파트 파일 인코딩은 페이로드의 이름을 키로 하고
요소의 튜플, 파일류 객체 또는 문자열을 값으로 하는 딕셔너리를 전달하여 사용할 수 있습니다.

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

더 구체적으로, 값으로 튜플을 사용하는 경우 요소가 2개에서 3개 사이여야 합니다:

- 첫 번째 요소는 선택적인 파일 이름으로, `None`으로 설정할 수 있습니다.
- 두 번째 요소는 파일류 객체이거나, 자동으로 UTF-8로 인코딩되는
문자열일 수 있습니다.
- 선택적인 세 번째 요소는 업로드하는 파일의
[MIME 타입](https://developer.mozilla.org/en-US/docs/Web/HTTP/Basics_of_HTTP/MIME_Types)을
지정하는 데 사용할 수 있습니다. 지정하지 않으면 HTTPX는 파일 이름을 기반으로 MIME 타입을 추측하려고
시도하며, 알 수 없는 파일 확장자의 기본값은 "application/octet-stream"입니다.
파일 이름을 명시적으로 `None`으로 설정하면 HTTPX는 content-type
MIME 헤더 필드를 포함하지 않습니다.

```pycon
>>> files = {'upload-file': (None, 'text content', 'text/plain')}
>>> r = httpx.post("https://httpbin.org/post", files=files)
>>> print(r.text)
{
  ...
  "files": {},
  "form": {
    "upload-file": "text-content"
  },
  ...
}
```

!!! tip
    이 방법으로 대용량 파일을 업로드해도 안전합니다. 파일 업로드는 기본적으로 스트리밍되므로 한 번에 하나의 청크만 메모리에 로드됩니다.

 파일이 아닌 데이터 필드는 `data=...`에 전달하여 멀티파트 폼에 포함할 수 있습니다.

다중 파일 필드 폼으로 여러 파일을 한 번에 보낼 수도 있습니다.
그렇게 하려면 딕셔너리 대신 `(field, <file>)` 항목의 리스트를 전달하세요. 그러면 같은 `field`로 여러 항목을 전달할 수 있습니다.
예를 들어, 다음 요청은 `images` 폼 필드로 `foo.png`와 `bar.png` 2개의 파일을 하나의 요청으로 보냅니다:

```pycon
>>> with open('foo.png', 'rb') as foo_file, open('bar.png', 'rb') as bar_file:
...     files = [
...         ('images', ('foo.png', foo_file, 'image/png')),
...         ('images', ('bar.png', bar_file, 'image/png')),
...     ]
...     r = httpx.post("https://httpbin.org/post", files=files)
```
