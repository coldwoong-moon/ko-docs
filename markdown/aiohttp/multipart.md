<!-- 원문: https://docs.aiohttp.org/en/stable/multipart.html | aiohttp 3.14.5 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 멀티파트 다루기

`aiohttp`는 모든 기능을 갖춘 멀티파트 리더와 라이터를 지원합니다. 둘 다 불필요한 메모리 사용을 피하도록 스트리밍 처리를 염두에 두고 설계되었습니다. 큰 페이로드를 다룰 때는 메모리 사용이 상당할 수 있기 때문입니다. 하지만 이는 대부분의 I/O 작업을 한 번만 실행할 수 있다는 뜻이기도 합니다.

## 멀티파트 응답 읽기

평소처럼 요청을 보냈고 응답의 멀티파트 데이터를 처리하고 싶다고 합시다:

```python
async with aiohttp.request(...) as resp:
    pass
```

먼저 응답을 [`MultipartReader.from_response()`](multipart_reference.md#aiohttp.MultipartReader.from_response "aiohttp.MultipartReader.from_response")로 감싸야 합니다. 이는 [`MultipartReader`](multipart_reference.md#aiohttp.MultipartReader "aiohttp.MultipartReader")의 구현을 응답 및 연결 루틴과 분리하여 이식성을 높이기 위한 것입니다:

```python
reader = aiohttp.MultipartReader.from_response(resp)
```

이 응답으로 JSON 문서 하나와 그에 딸린 여러 파일을 받았는데, 전부가 아니라 특정 파일 하나만 필요하다고 합시다.

그러면 먼저 멀티파트 본문을 처리하는 루프에 들어가야 합니다:

```python
metadata = None
filedata = None
while True:
    part = await reader.next()
```

반환되는 타입은 다음 파트가 무엇인지에 따라 달라집니다. 단순한 본문 파트라면 여기서 [`BodyPartReader`](multipart_reference.md#aiohttp.BodyPartReader "aiohttp.BodyPartReader") 인스턴스를 얻고, 그렇지 않으면 중첩된 멀티파트를 위한 또 다른 [`MultipartReader`](multipart_reference.md#aiohttp.MultipartReader "aiohttp.MultipartReader") 인스턴스를 얻습니다. 멀티파트 형식은 재귀적이며 여러 수준으로 중첩된 본문 파트를 지원한다는 점을 기억하세요. 더 가져올 파트가 없으면 `None` 값이 반환되며, 이것이 루프를 끝내라는 신호입니다:

```python
if part is None:
    break
```

[`BodyPartReader`](multipart_reference.md#aiohttp.BodyPartReader "aiohttp.BodyPartReader")와 [`MultipartReader`](multipart_reference.md#aiohttp.MultipartReader "aiohttp.MultipartReader")는 모두 본문 파트 헤더에 접근할 수 있게 해 주므로, 어트리뷰트로 파트를 걸러낼 수 있습니다:

```python
if part.headers[aiohttp.hdrs.CONTENT_TYPE] == 'application/json':
    metadata = await part.json()
    continue
```

[`BodyPartReader`](multipart_reference.md#aiohttp.BodyPartReader "aiohttp.BodyPartReader")와 [`MultipartReader`](multipart_reference.md#aiohttp.MultipartReader "aiohttp.MultipartReader") 인스턴스는 명시적으로 요청하지 않으면 본문 파트 데이터 전체를 읽지 않습니다. [`BodyPartReader`](multipart_reference.md#aiohttp.BodyPartReader "aiohttp.BodyPartReader")는 자주 쓰이는 콘텐츠 유형을 편리하게 가져오는 헬퍼 메서드들을 제공합니다:

- 일반 텍스트 데이터에는 [`BodyPartReader.text()`](multipart_reference.md#aiohttp.BodyPartReader.text "aiohttp.BodyPartReader.text");
- JSON에는 [`BodyPartReader.json()`](multipart_reference.md#aiohttp.BodyPartReader.json "aiohttp.BodyPartReader.json");
- application/www-urlform-encode에는 [`BodyPartReader.form()`](multipart_reference.md#aiohttp.BodyPartReader.form "aiohttp.BodyPartReader.form")

각 메서드는 콘텐츠가 gzip이나 deflate 인코딩으로 압축되어 있는지(identity 인코딩도 존중합니다), 전송 인코딩이 base64나 quoted-printable인지를 자동으로 인식하며, 어느 경우든 결과는 자동으로 디코딩됩니다. 하지만 원시 바이너리 데이터 그대로 접근해야 한다면, 원시 바이너리 데이터를 한 번에 모두 읽는 [`BodyPartReader.read()`](multipart_reference.md#aiohttp.BodyPartReader.read "aiohttp.BodyPartReader.read")와 조각 단위로 읽는 [`BodyPartReader.read_chunk()`](multipart_reference.md#aiohttp.BodyPartReader.read_chunk "aiohttp.BodyPartReader.read_chunk") 코루틴 메서드도 있습니다.

멀티파트 파일을 다뤄야 할 때는 [`BodyPartReader.filename`](multipart_reference.md#aiohttp.BodyPartReader.filename "aiohttp.BodyPartReader.filename") 프로퍼티가 도움이 됩니다. 이것은 Content-Disposition 처리를 올바르게 수행하고 거기서 알맞은 파일 이름 어트리뷰트를 추출하는 아주 똑똑한 헬퍼입니다:

```python
if part.filename != 'secret.txt':
    continue
```

현재 본문 파트가 기대한 것과 달라 건너뛰고 싶다면, 그냥 루프를 계속해 다음 반복을 시작하면 됩니다. 여기서 마법이 일어납니다. 다음 본문 파트를 가져오는 `await reader.next()`는 먼저 이전 파트를 끝까지 읽었는지 확인합니다. 그렇지 않았다면 다음 파트를 가져오기 위해 남은 콘텐츠를 모두 버립니다. 따라서 루프 안에 있는 동안에는 정리 루틴을 신경 쓰지 않아도 됩니다.

찾던 파일의 파트를 발견했다면 읽기만 하면 됩니다. 디코딩 마법을 적용하지 않고 있는 그대로 다뤄 봅시다:

```python
filedata = await part.read(decode=False)
```

나중에 데이터를 디코딩하기로 할 수도 있습니다. 여전히 간단하게 할 수 있습니다:

```python
filedata = part.decode(filedata)
```

멀티파트 처리를 마쳤으면 루프를 끝내면 됩니다:

```python
break
```

## 멀티파트 요청 보내기

[`MultipartWriter`](multipart_reference.md#aiohttp.MultipartWriter "aiohttp.MultipartWriter")는 Python 데이터로 멀티파트 페이로드를 만들고 이를 청크 단위의 바이너리 스트림으로 직렬화하는 인터페이스를 제공합니다. 멀티파트 형식은 재귀적이고 깊은 중첩을 지원하므로, `with` 문을 사용해 멀티파트 데이터를 실제 모습에 가깝게 설계할 수 있습니다:

```python
with aiohttp.MultipartWriter('mixed') as mpwriter:
    ...
    with aiohttp.MultipartWriter('related') as subwriter:
        ...
    mpwriter.append(subwriter)

    with aiohttp.MultipartWriter('related') as subwriter:
        ...
        with aiohttp.MultipartWriter('related') as subsubwriter:
            ...
        subwriter.append(subsubwriter)
    mpwriter.append(subwriter)

    with aiohttp.MultipartWriter('related') as subwriter:
        ...
    mpwriter.append(subwriter)
```

[`MultipartWriter.append()`](multipart_reference.md#aiohttp.MultipartWriter.append "aiohttp.MultipartWriter.append")는 새 본문 파트를 하나의 스트림에 이어 붙이는 데 사용합니다. 다양한 입력을 받으며 어떤 기본 헤더를 사용할지 결정합니다.

텍스트 데이터의 기본 Content-Type은 *text/plain; charset=utf-8*입니다:

```python
mpwriter.append('hello')
```

바이너리 데이터에는 *application/octet-stream*이 사용됩니다:

```python
mpwriter.append(b'aiohttp')
```

두 번째 인자로 자신의 헤더를 전달하면 언제든지 이 기본값을 재정의할 수 있습니다:

```python
mpwriter.append(io.BytesIO(b'GIF89a...'),
                {'CONTENT-TYPE': 'image/gif'})
```

파일 객체의 경우 Python의 [`mimetypes`](../python/library/mimetypes.md#module-mimetypes "(in Python v3.15)") 모듈로 Content-Type을 결정하고, 추가로 Content-Disposition 헤더에 파일의 기본 이름을 포함합니다:

```python
part = root.append(open(__file__, 'rb'))
```

다른 이름으로 파일을 보내고 싶다면, [`MultipartWriter.append()`](multipart_reference.md#aiohttp.MultipartWriter.append "aiohttp.MultipartWriter.append")가 항상 반환하는 `Payload` 인스턴스를 받아 `Payload.set_content_disposition()` 헬퍼로 Content-Disposition을 명시적으로 설정하면 됩니다:

```python
part.set_content_disposition('attachment', filename='secret.txt')
```

또한 여기서 다른 헤더를 설정할 수도 있습니다:

```python
part.headers[aiohttp.hdrs.CONTENT_ID] = '<part1@example.com>'
```

Content-Encoding을 설정하면 직렬화할 때 데이터에 자동으로 적용됩니다(아래 참고):

```python
part.headers[aiohttp.hdrs.CONTENT_ENCODING] = 'gzip'
```

JSON과 폼 urlencoded 데이터를 다루는 데 유용한 [`MultipartWriter.append_json()`](multipart_reference.md#aiohttp.MultipartWriter.append_json "aiohttp.MultipartWriter.append_json")과 [`MultipartWriter.append_form()`](multipart_reference.md#aiohttp.MultipartWriter.append_form "aiohttp.MultipartWriter.append_form") 헬퍼도 있으므로, 매번 직접 인코딩하지 않아도 됩니다:

```python
mpwriter.append_json({'test': 'passed'})
mpwriter.append_form([('key', 'value')])
```

다 되었으면 최상위 [`MultipartWriter`](multipart_reference.md#aiohttp.MultipartWriter "aiohttp.MultipartWriter") 인스턴스를 [`aiohttp.ClientSession.request()`](client_reference.md#aiohttp.ClientSession.request "aiohttp.ClientSession.request")의 `data` 인자로 전달하기만 하면 요청을 보낼 수 있습니다:

```python
await session.post('http://example.com', data=mpwriter)
```

내부에서는 [`MultipartWriter.write()`](multipart_reference.md#aiohttp.MultipartWriter.write "aiohttp.MultipartWriter.write")가 모든 파트의 청크를 산출하며, 본문 파트에 Content-Encoding이나 Content-Transfer-Encoding이 있으면 스트리밍되는 콘텐츠에 적용됩니다.

[`MultipartWriter.write()`](multipart_reference.md#aiohttp.MultipartWriter.write "aiohttp.MultipartWriter.write")를 실행하면 모든 파일 객체를 끝까지 읽으므로, 포인터를 처음으로 되감지 않고는 요청을 반복할 수 없다는 점에 유의하세요.

`multipart/x-mixed-replace` MJPEG 스트리밍 예제입니다. 기본적으로 [`MultipartWriter.write()`](multipart_reference.md#aiohttp.MultipartWriter.write "aiohttp.MultipartWriter.write")는 닫는 `--boundary--`를 덧붙여 콘텐츠를 깨뜨립니다. close_boundary = False를 주면 이를 막을 수 있습니다.:

```python
my_boundary = 'some-boundary'
response = web.StreamResponse(
    status=200,
    reason='OK',
    headers={
        'Content-Type': 'multipart/x-mixed-replace;boundary={}'.format(my_boundary)
    }
)
while True:
    frame = get_jpeg_frame()
    with MultipartWriter('image/jpeg', boundary=my_boundary) as mpwriter:
        mpwriter.append(frame, {
            'Content-Type': 'image/jpeg'
        })
        await mpwriter.write(response, close_boundary=False)
    await response.drain()
```

## 멀티파트 해킹하기

인터넷은 무서운 곳이어서, 멀티파트 지원을 이상한 방식으로 구현해 뻔한 해결책이 통하지 않는 서버를 만날 때도 있습니다.

예를 들어 서버가 `cgi.FieldStorage`를 사용한다면, 어떤 본문 파트에도 Content-Length 헤더가 없도록 해야 합니다:

```python
for part in mpwriter:
    part.headers.pop(aiohttp.hdrs.CONTENT_LENGTH, None)
```

반대로 어떤 서버는 멀티파트 요청 전체의 Content-Length를 지정하도록 요구할 수 있습니다. aiohttp는 기본적으로 청크 전송 인코딩으로 멀티파트를 보내므로 그렇게 하지 않습니다. 이 문제를 극복하려면 크기를 계산할 수 있도록 [`MultipartWriter`](multipart_reference.md#aiohttp.MultipartWriter "aiohttp.MultipartWriter")를 직접 직렬화해야 합니다:

```python
class Writer:
    def __init__(self):
        self.buffer = bytearray()

    async def write(self, data):
        self.buffer.extend(data)

writer = Writer()
await mpwriter.write(writer)
await aiohttp.post('http://example.com',
                   data=writer.buffer, headers=mpwriter.headers)
```

서버의 응답이 올바른 형식이 아닐 때도 있습니다. 중첩된 파트가 있을 수도 없을 수도 있습니다. 예를 들어 파일이 첨부된 JSON 문서들을 반환하는 리소스를 요청한다고 합시다. 문서에 첨부 파일이 있으면 중첩된 멀티파트로 반환되고, 없으면 일반 본문 파트로 응답합니다:

```text
CONTENT-TYPE: multipart/mixed; boundary=--:

--:
CONTENT-TYPE: application/json

{"_id": "foo"}
--:
CONTENT-TYPE: multipart/related; boundary=----:

----:
CONTENT-TYPE: application/json

{"_id": "bar"}
----:
CONTENT-TYPE: text/plain
CONTENT-DISPOSITION: attachment; filename=bar.txt

bar! bar! bar!
----:--
--:
CONTENT-TYPE: application/json

{"_id": "boo"}
--:
CONTENT-TYPE: multipart/related; boundary=----:

----:
CONTENT-TYPE: application/json

{"_id": "baz"}
----:
CONTENT-TYPE: text/plain
CONTENT-DISPOSITION: attachment; filename=baz.txt

baz! baz! baz!
----:--
--:--
```

이런 데이터를 하나의 스트림으로 읽을 수는 있지만 전혀 깔끔하지 않습니다:

```python
result = []
while True:
    part = await reader.next()

    if part is None:
        break

    if isinstance(part, aiohttp.MultipartReader):
        # Fetching files
        while True:
            filepart = await part.next()
            if filepart is None:
                break
            result[-1].append((await filepart.read()))

    else:
        # Fetching document
        result.append([(await part.json())])
```

반복할 때마다 문서와 관련 파일의 리더를 쌍으로 반환하도록 리더를 고쳐 봅시다:

```python
class PairsMultipartReader(aiohttp.MultipartReader):

    # keep reference on the original reader
    multipart_reader_cls = aiohttp.MultipartReader

    async def next(self):
        """Emits a tuple of document object (:class:`dict`) and multipart
        reader of the followed attachments (if any).

        :rtype: tuple
        """
        reader = await super().next()

        if self._at_eof:
            return None, None

        if isinstance(reader, self.multipart_reader_cls):
            part = await reader.next()
            doc = await part.json()
        else:
            doc = await reader.json()

        return doc, reader
```

그러면 더 깔끔한 해결책이 됩니다:

```python
reader = PairsMultipartReader.from_response(resp)
result = []
while True:
    doc, files_reader = await reader.next()

    if doc is None:
        break

    files = []
    while True:
        filepart = await files_reader.next()
        if file.part is None:
            break
        files.append((await filepart.read()))

    result.append((doc, files))
```

더 보기

[멀티파트 레퍼런스](multipart_reference.md#aiohttp-multipart-reference)
