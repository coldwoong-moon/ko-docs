<!-- 원문: https://docs.aiohttp.org/en/stable/client_quickstart.html | aiohttp 3.14.5 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 클라이언트 빠른 시작

빨리 시작하고 싶으신가요? 이 페이지는 aiohttp 클라이언트 API를 시작하는 방법을 잘 소개합니다.

먼저 aiohttp가 [설치되어](index.md#aiohttp-installation) 있고 *최신 버전*인지 확인하세요

간단한 예제 몇 가지로 시작해 봅시다.

## 요청 보내기

먼저 aiohttp 모듈과 asyncio를 임포트합니다:

```python
import aiohttp
import asyncio
```

이제 웹 페이지를 하나 가져와 봅시다. 예를 들어 `http://httpbin.org/get`을 조회해 봅시다:

```python
async def main():
    async with aiohttp.ClientSession() as session:
        async with session.get('http://httpbin.org/get') as resp:
            print(resp.status)
            print(await resp.text())

asyncio.run(main())
```

이제 `session`이라는 [`ClientSession`](client_reference.md#aiohttp.ClientSession "aiohttp.ClientSession")과 `resp`라는 [`ClientResponse`](client_reference.md#aiohttp.ClientResponse "aiohttp.ClientResponse") 객체가 있습니다. 필요한 정보는 모두 응답에서 얻을 수 있습니다. [`ClientSession.get()`](client_reference.md#aiohttp.ClientSession.get "aiohttp.ClientSession.get") 코루틴의 필수 매개변수는 HTTP *url*입니다([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") 또는 [`yarl.URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)") 인스턴스).

HTTP POST 요청을 보내려면 [`ClientSession.post()`](client_reference.md#aiohttp.ClientSession.post "aiohttp.ClientSession.post") 코루틴을 사용합니다:

```python
session.post('http://httpbin.org/post', data=b'data')
```

다른 HTTP 메서드도 사용할 수 있습니다:

```python
session.put('http://httpbin.org/put', data=b'data')
session.delete('http://httpbin.org/delete')
session.head('http://httpbin.org/get')
session.options('http://httpbin.org/get')
session.patch('http://httpbin.org/patch', data=b'data')
```

같은 사이트에 여러 요청을 보내는 일을 더 간단하게 하려면 [`ClientSession`](client_reference.md#aiohttp.ClientSession "aiohttp.ClientSession") 생성자의 `base_url` 매개변수를 사용할 수 있습니다. 예를 들어 `http://httpbin.org`의 여러 엔드포인트에 요청하려면 다음 코드를 사용할 수 있습니다:

```python
async with aiohttp.ClientSession('http://httpbin.org') as session:
    async with session.get('/get'):
        pass
    async with session.post('/post', data=b'data'):
        pass
    async with session.put('/put', data=b'data'):
        pass
```

참고

요청마다 세션을 만들지 마세요. 대부분의 경우 모든 요청을 함께 수행하는 세션이 애플리케이션마다 하나 필요합니다.

더 복잡한 경우에는 사이트마다 세션이 필요할 수도 있습니다. 예를 들어 Github API용 세션 하나와 Facebook API용 세션 하나를 두는 식입니다. 어쨌든 요청마다 세션을 만드는 것은 **아주 나쁜** 생각입니다.

세션은 내부에 커넥션 풀을 가지고 있습니다. 커넥션 재사용과 keep-alive(둘 다 기본적으로 켜져 있음)는 전체 성능을 높여 줄 수 있습니다.

세션을 꼭 컨텍스트 관리자로 써야 하는 것은 아니지만, 그렇게 하지 않는다면 `await session.close()` 메서드를 호출해야 합니다. 예:

```python
session = aiohttp.ClientSession()
async with session.get('...'):
    # ...
await session.close()
```

## URL에 매개변수 전달하기

URL의 쿼리 문자열에 어떤 데이터를 담아 보내고 싶을 때가 많습니다. URL을 직접 만든다면 이 데이터는 URL의 물음표 뒤에 키/값 쌍으로 들어갑니다(예: `httpbin.org/get?key=val`). aiohttp에서는 `params` 키워드 인자를 사용해 이 인자들을 [`dict`](../python/builtins/stdtypes.md#dict "(in Python v3.15)")로 제공할 수 있습니다. 예를 들어 `httpbin.org/get`에 `key1=value1`과 `key2=value2`를 전달하려면 다음 코드를 사용합니다:

```python
params = {'key1': 'value1', 'key2': 'value2'}
async with session.get('http://httpbin.org/get',
                       params=params) as resp:
    expect = 'http://httpbin.org/get?key1=value1&key2=value2'
    assert str(resp.url) == expect
```

URL을 출력해 보면 올바르게 인코딩된 것을 알 수 있습니다.

같은 키에 여러 값을 담아 보내려면 [`MultiDict`](https://multidict.aio-libs.org/en/stable/multidict/#multidict.MultiDict "(multidict에서)")를 사용할 수 있습니다. 라이브러리는 중첩 리스트(`{'key': ['value1', 'value2']}`) 방식도 지원합니다.

2개 항목 튜플의 리스트를 매개변수로 전달할 수도 있으며, 이 경우 키마다 여러 값을 지정할 수 있습니다:

```python
params = [('key', 'value1'), ('key', 'value2')]
async with session.get('http://httpbin.org/get',
                       params=params) as r:
    expect = 'http://httpbin.org/get?key=value2&key=value1'
    assert str(r.url) == expect
```

[`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") 콘텐츠를 매개변수로 전달할 수도 있습니다. 이 값은 쿼리 문자열로 사용되지만, `params`를 전달한다고 해서 URL 정규화가 비활성화되지는 않습니다. `+`는 인코딩되지 않는다는 점에 유의하세요:

```python
async with session.get('http://httpbin.org/get',
                       params='key=value+1') as r:
        assert str(r.url) == 'http://httpbin.org/get?key=value+1'
```

참고

*aiohttp*는 요청을 보내기 전에 내부적으로 URL 정규화를 수행합니다.

정규화는 *호스트* 부분을 [IDNA](glossary.md#term-IDNA) 코덱으로 인코딩하고, *경로*와 *쿼리* 부분에 [리쿼팅](glossary.md#term-requoting)을 적용합니다.

예를 들어 `URL('http://example.com/путь/%30?a=%31')`는 `URL('http://example.com/%D0%BF%D1%83%D1%82%D1%8C/0?a=1')`로 변환됩니다.

서버가 정확한 표현만 받아들이고 스스로 URL을 리쿼팅하지 않는다면 정규화가 바람직하지 않을 때도 있습니다.

정규화를 비활성화하려면 URL을 만들 때 `encoded=True` 매개변수를 사용하세요:

```python
await session.get(
    URL('http://example.com/%30', encoded=True))
```

경고

*params*를 전달하면 `encoded=True`보다 우선합니다. 쿼리 문자열의 바이트를 정확히 보존해야 한다면 두 옵션을 절대 함께 사용하지 마세요. 대신 (쿼리를 포함한) 전체 URL을 만드세요.

## 응답 콘텐츠와 상태 코드

서버 응답의 콘텐츠와 상태 코드를 읽을 수 있습니다. GitHub 타임라인을 다시 살펴봅시다:

```python
async with session.get('https://api.github.com/events') as resp:
    print(resp.status)
    print(await resp.text())
```

다음과 같은 내용을 출력합니다:

```python
200
'[{"created_at":"2015-06-12T14:06:22Z","public":true,"actor":{...
```

`aiohttp`는 서버에서 온 콘텐츠를 자동으로 디코딩합니다. [`text()`](client_reference.md#aiohttp.ClientResponse.text "aiohttp.ClientResponse.text") 메서드에 사용자 지정 인코딩을 지정할 수 있습니다:

```python
await resp.text(encoding='windows-1251')
```

## 바이너리 응답 콘텐츠

텍스트가 아닌 요청의 경우 응답 본문을 바이트로 접근할 수도 있습니다:

```python
print(await resp.read())
```

```python
b'[{"created_at":"2015-06-12T14:06:22Z","public":true,"actor":{...
```

`gzip`과 `deflate` 전송 인코딩은 자동으로 디코딩됩니다.

`brotli` 전송 인코딩 지원을 켤 수 있습니다. [Brotli](https://pypi.org/project/Brotli/) 나 [brotlicffi](https://pypi.org/project/brotlicffi/) 를 설치하기만 하면 됩니다.

`zstd` 전송 인코딩 지원을 켤 수 있습니다. [backports.zstd](https://pypi.org/project/backports.zstd/) 를 설치하세요. Python >= 3.14를 사용한다면 의존성이 필요하지 않습니다.

## JSON 요청

[`request()`](client_reference.md#aiohttp.request "aiohttp.request"), [`ClientSession.get()`](client_reference.md#aiohttp.ClientSession.get "aiohttp.ClientSession.get"), [`ClientSession.post()`](client_reference.md#aiohttp.ClientSession.post "aiohttp.ClientSession.post") 같은 세션의 모든 요청 메서드는 json 매개변수를 받습니다:

```python
async with aiohttp.ClientSession() as session:
    async with session.post(url, json={'test': 'object'})
```

기본적으로 세션은 직렬화에 Python 표준 [`json`](../python/library/json.md#module-json "(in Python v3.15)") 모듈을 사용합니다. 하지만 다른 `serializer`를 사용할 수도 있습니다. [`ClientSession`](client_reference.md#aiohttp.ClientSession "aiohttp.ClientSession")은 `json_serialize`와 `json_serialize_bytes` 매개변수를 받습니다:

```python
import orjson

async with aiohttp.ClientSession(
        json_serialize_bytes=orjson.dumps) as session:
    await session.post(url, json={'test': 'object'})
```

참고

`orjson` 라이브러리는 표준 [`json`](../python/library/json.md#module-json "(in Python v3.15)")보다 빠르고 활발히 유지보수됩니다. `orjson.dumps`는 [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")를 반환하므로, 불필요한 인코딩/디코딩 오버헤드를 피하려면 `json_serialize_bytes` 매개변수로 전달하세요.

## JSON 응답 콘텐츠

JSON 데이터를 다루는 경우를 위한 내장 JSON 디코더도 있습니다:

```python
async with session.get('https://api.github.com/events') as resp:
    print(await resp.json())
```

JSON 디코딩에 실패하면 [`json()`](client_reference.md#aiohttp.ClientResponse.json "aiohttp.ClientResponse.json")은 예외를 발생시킵니다. [`json()`](client_reference.md#aiohttp.ClientResponse.json "aiohttp.ClientResponse.json") 호출에 사용자 지정 인코딩과 디코더 함수를 지정할 수 있습니다.

참고

위의 메서드들은 응답 본문 전체를 메모리로 읽어 들입니다. 많은 데이터를 읽을 계획이라면 아래에 설명된 스트리밍 응답 방식을 사용하는 것을 고려하세요.

## 스트리밍 응답 콘텐츠

[`read()`](client_reference.md#aiohttp.ClientResponse.read "aiohttp.ClientResponse.read"), [`json()`](client_reference.md#aiohttp.ClientResponse.json "aiohttp.ClientResponse.json"), [`text()`](client_reference.md#aiohttp.ClientResponse.text "aiohttp.ClientResponse.text") 메서드는 아주 편리하지만 주의해서 사용해야 합니다. 이 메서드들은 모두 응답 전체를 메모리에 적재합니다. 예를 들어 수 기가바이트 크기의 파일을 내려받으려고 하면 이 메서드들은 모든 데이터를 메모리에 적재합니다. 그 대신 [`content`](client_reference.md#aiohttp.ClientResponse.content "aiohttp.ClientResponse.content") 어트리뷰트를 사용할 수 있습니다. 이것은 [`aiohttp.StreamReader`](streams.md#aiohttp.StreamReader "aiohttp.StreamReader") 클래스의 인스턴스입니다. `gzip`과 `deflate` 전송 인코딩은 자동으로 디코딩됩니다:

```python
async with session.get('https://api.github.com/events') as resp:
    await resp.content.read(10)
```

하지만 일반적으로는 다음과 같은 패턴으로 스트리밍되는 내용을 파일에 저장해야 합니다:

```python
with open(filename, 'wb') as fd:
    async for chunk in resp.content.iter_chunked(chunk_size):
        fd.write(chunk)
```

[`content`](client_reference.md#aiohttp.ClientResponse.content "aiohttp.ClientResponse.content")에서 명시적으로 읽은 뒤에는 [`read()`](client_reference.md#aiohttp.ClientResponse.read "aiohttp.ClientResponse.read"), [`json()`](client_reference.md#aiohttp.ClientResponse.json "aiohttp.ClientResponse.json"), [`text()`](client_reference.md#aiohttp.ClientResponse.text "aiohttp.ClientResponse.text")를 사용할 수 없습니다.

## 더 복잡한 POST 요청

일반적으로는 HTML 폼처럼 폼 인코딩된 데이터를 보내고 싶을 것입니다. 이렇게 하려면 *data* 인자에 딕셔너리를 전달하기만 하면 됩니다. 요청을 보낼 때 데이터 딕셔너리가 자동으로 폼 인코딩됩니다:

```python
payload = {'key1': 'value1', 'key2': 'value2'}
async with session.post('http://httpbin.org/post',
                        data=payload) as resp:
    print(await resp.text())
```

```python
{
  ...
  "form": {
    "key2": "value2",
    "key1": "value1"
  },
  ...
}
```

폼 인코딩되지 않은 데이터를 보내고 싶다면 [`dict`](../python/builtins/stdtypes.md#dict "(in Python v3.15)") 대신 [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")를 전달하면 됩니다. 이 데이터는 그대로 전송되며 content-type은 기본적으로 ‘application/octet-stream’으로 설정됩니다:

```python
async with session.post(url, data=b'\x00Binary-data\x00') as resp:
    ...
```

JSON 데이터를 보내려면:

```python
async with session.post(url, json={'example': 'test'}) as resp:
    ...
```

적절한 content-type으로 텍스트를 보내려면 `data` 인자를 사용하면 됩니다:

```python
async with session.post(url, data='Тест') as resp:
    ...
```

## 멀티파트 인코딩된 파일 POST하기

멀티파트 인코딩된 파일을 업로드하려면:

```python
url = 'http://httpbin.org/post'
files = {'file': open('report.xls', 'rb')}

await session.post(url, data=files)
```

`filename`과 `content_type`을 명시적으로 설정할 수 있습니다:

```python
url = 'http://httpbin.org/post'
data = aiohttp.FormData()
data.add_field('file',
               open('report.xls', 'rb'),
               filename='report.xls',
               content_type='application/vnd.ms-excel')

await session.post(url, data=data)
```

파일 객체를 data 매개변수로 전달하면 aiohttp가 자동으로 서버에 스트리밍합니다. 지원되는 형식에 관한 정보는 [`StreamReader`](streams.md#aiohttp.StreamReader "aiohttp.StreamReader")를 확인하세요.

더 보기

[멀티파트 다루기](multipart.md#aiohttp-multipart)

## 스트리밍 업로드

[`aiohttp`](structures.md#module-aiohttp "aiohttp")는 여러 유형의 스트리밍 업로드를 지원하므로, 큰 파일을 메모리로 읽어 들이지 않고 보낼 수 있습니다.

간단한 경우라면 본문으로 파일류 객체를 제공하면 됩니다:

```python
with open("massive-body", "rb") as f:
   await session.post("https://httpbin.org/post", data=f)
```

또는 *비동기 제너레이터*를 제공해 데이터를 즉석에서 생성할 수도 있습니다:

```python
async def data_generator():
    for i in range(10):
        yield f"line {i}\n".encode()

async with session.post("https://httpbin.org/post",
                        data=data_generator()) as resp:
    print(await resp.text())
```

경고

비동기 제너레이터와 되감을 수 없는 그 밖의 데이터 소스(예: [`StreamReader`](streams.md#aiohttp.StreamReader "aiohttp.StreamReader"))는 리디렉션이 발생하면(예: HTTP 307이나 308) 다시 재생할 수 없습니다. 요청 본문이 이미 스트리밍되었다면 [`aiohttp`](structures.md#module-aiohttp "aiohttp")는 [`ClientPayloadError`](client_reference.md#aiohttp.ClientPayloadError "aiohttp.ClientPayloadError")를 발생시킵니다.

엔드포인트가 리디렉션할 수 있다면 다음 중 하나를 따르세요:

- 탐색 가능한 파일류 객체나 [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")를 전달합니다.
- `allow_redirects=False`로 리디렉션을 비활성화하고 직접 처리합니다.

[`content`](client_reference.md#aiohttp.ClientResponse.content "aiohttp.ClientResponse.content") 어트리뷰트는 [`StreamReader`](streams.md#aiohttp.StreamReader "aiohttp.StreamReader")이므로(비동기 이터레이터 프로토콜을 제공함) get 요청과 post 요청을 이어 붙일 수 있습니다:

```python
resp = await session.get('http://python.org')
await session.post('http://httpbin.org/post',
                   data=resp.content)
```

참고

Python 3.5에는 비동기 제너레이터에 대한 네이티브 지원이 없으므로, 우회 방법으로 `async_generator` 라이브러리를 사용하세요.

버전 3.1부터 폐지됨: `aiohttp`는 여전히 `aiohttp.streamer` 데코레이터를 지원하지만, 이 방식은 위에서 보인 *비동기 제너레이터*로 대체되어 사용이 중단되었습니다.

## 웹소켓(WebSocket)

[`aiohttp`](structures.md#module-aiohttp "aiohttp")는 별도 준비 없이 바로 클라이언트 웹소켓을 사용할 수 있습니다.

클라이언트 웹소켓 연결에는 [`aiohttp.ClientSession.ws_connect()`](client_reference.md#aiohttp.ClientSession.ws_connect "aiohttp.ClientSession.ws_connect") 코루틴을 사용해야 합니다. 이 코루틴은 첫 번째 매개변수로 *url*을 받고 [`ClientWebSocketResponse`](client_reference.md#aiohttp.ClientWebSocketResponse "aiohttp.ClientWebSocketResponse")를 반환하며, 이 객체로 응답의 메서드를 사용해 웹소켓 서버와 통신할 수 있습니다:

```python
async with session.ws_connect('http://example.org/ws') as ws:
    async for msg in ws:
        if msg.type == aiohttp.WSMsgType.TEXT:
            if msg.data == 'close cmd':
                await ws.close()
                break
            else:
                await ws.send_str(msg.data + '/answer')
        elif msg.type == aiohttp.WSMsgType.ERROR:
            break
```

읽기(예: `await ws.receive()`나 `async for msg in ws:`)와 쓰기에는 **반드시** 하나의 웹소켓 태스크만 사용해야 하지만, 데이터를 비동기로 보내기만 하는(예: `await ws.send_str('data')`) 쓰기 태스크는 여러 개를 둘 수 있습니다.

## 타임아웃

타임아웃 설정은 [`ClientTimeout`](client_reference.md#aiohttp.ClientTimeout "aiohttp.ClientTimeout") 데이터 구조에 저장됩니다.

기본적으로 *aiohttp*는 *total* 300초(5분) 타임아웃을 사용하며, 이는 전체 작업이 5분 안에 끝나야 한다는 뜻입니다. DNS 폴백에 시간을 줄 수 있도록 기본 `sock_connect` 타임아웃은 30초입니다.

이 값은 세션의 *timeout* 매개변수로 재정의할 수 있습니다(초 단위로 지정):

```python
timeout = aiohttp.ClientTimeout(total=60)
async with aiohttp.ClientSession(timeout=timeout) as session:
    ...
```

[`ClientSession.get()`](client_reference.md#aiohttp.ClientSession.get "aiohttp.ClientSession.get") 같은 요청에서도 타임아웃을 재정의할 수 있습니다:

```python
async with session.get(url, timeout=timeout) as resp:
    ...
```

지원되는 [`ClientTimeout`](client_reference.md#aiohttp.ClientTimeout "aiohttp.ClientTimeout") 필드는 다음과 같습니다:

> `total`
>
> > 연결 수립, 요청 전송, 응답 읽기를 포함한 전체 작업의 최대 시간(초)입니다.
>
> `connect`
>
> > 새 연결을 수립하거나, 풀의 연결 한도를 초과했을 때 풀에서 빈 연결을 기다리는 최대 시간(초)입니다.
>
> `sock_connect`
>
> > 풀에서 받은 것이 아닌 새 연결을 위해 피어에 접속하는 최대 시간(초)입니다.
>
> `sock_read`
>
> > > 피어에서 새 데이터 조각을 읽는 사이에 허용되는 최대 시간(초)입니다.
> >
> > `ceil_threshold`
> >
> > > 절대 타임아웃 값의 올림을 시작하는 임곗값입니다.

모든 필드는 float이며, `None`이나 `0`은 해당 타임아웃 검사를 비활성화합니다. 기본값과 자세한 내용은 [`ClientTimeout`](client_reference.md#aiohttp.ClientTimeout "aiohttp.ClientTimeout") 레퍼런스를 참고하세요.

따라서 기본 타임아웃은 다음과 같습니다:

```python
aiohttp.ClientTimeout(total=5*60, connect=None,
                      sock_connect=None, sock_read=None, ceil_threshold=5)
```

참고

*aiohttp*는 값이 5초 이상이면 타임아웃을 **올림**합니다. 타임아웃은 `current_time + timeout`보다 큰 다음 정수 초에 만료됩니다.

올림은 많은 동시 태스크가 거의 같지만 서로 다른 절대 시각에 깨어나도록 예약된 경우를 최적화하기 위한 것입니다. 그런 상황은 이벤트 루프를 아주 많이 깨워 성능을 떨어뜨립니다.

이 최적화는 절대 깨어남 시각을 옮겨 이웃한 다른 것들과 정확히 같은 시각으로 예약하므로, 루프는 타임아웃 만료를 위해 1초에 한 번만 깨어납니다.

테스트에 도움이 되도록 더 작은 타임아웃은 올림하지 않습니다. 실제 환경에서 네트워크 타임아웃은 보통 수십 초보다 큽니다. 다만 기본 임곗값인 5초는 `ceil_threshold` 매개변수로 설정할 수 있습니다.
