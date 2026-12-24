<!-- 원문: https://docs.aiohttp.org/en/stable/streams.html | aiohttp 3.14.5 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 스트리밍 API

`aiohttp`는 *BODY*를 가져오는 데 스트림을 사용합니다. [`aiohttp.web.BaseRequest.content`](web_reference.md#aiohttp.web.BaseRequest.content "aiohttp.web.BaseRequest.content")와 [`aiohttp.ClientResponse.content`](client_reference.md#aiohttp.ClientResponse.content "aiohttp.ClientResponse.content")가 스트림 API를 가진 프로퍼티입니다.

**class aiohttp.StreamReader[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/streams.html#StreamReader)**
  들어오는 스트림의 리더입니다.

  사용자는 스트림을 직접 인스턴스화해서는 안 되며, 원시 BODY 데이터에 접근하려면 이미 있는 [`aiohttp.web.BaseRequest.content`](web_reference.md#aiohttp.web.BaseRequest.content "aiohttp.web.BaseRequest.content")와 [`aiohttp.ClientResponse.content`](client_reference.md#aiohttp.ClientResponse.content "aiohttp.ClientResponse.content") 프로퍼티를 사용해야 합니다.

## 읽기 어트리뷰트와 메서드

**StreamReader.read(*n=-1*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/streams.html#StreamReader.read)**

**:async:**
  최대 *n*바이트까지 읽습니다. *n*을 제공하지 않거나 `-1`로 설정하면 EOF까지 읽어 읽은 바이트를 모두 반환합니다.

  *n*을 제공하면 데이터가 생기는 즉시 반환합니다. 따라서 버퍼에 *n*바이트보다 적게 들어 있으면 *n*바이트보다 적게 반환합니다.

  EOF를 받았고 내부 버퍼가 비어 있으면 빈 바이트 객체를 반환합니다.

  **매개변수:**
    **n** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 읽을 최대 바이트 수. 스트림 전체를 읽으려면 `-1`.

  **반환 bytes:**
    주어진 데이터

**StreamReader.readany()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/streams.html#StreamReader.readany)**

**:async:**
  스트림의 다음 데이터 조각을 읽습니다.

  내부 버퍼에 데이터가 있으면 즉시 반환합니다.

  **반환 bytes:**
    주어진 데이터

**StreamReader.readexactly(*n*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/streams.html#StreamReader.readexactly)**

**:async:**
  정확히 *n*바이트를 읽습니다.

  *n*바이트를 읽기 전에 스트림의 끝에 도달하면 [`asyncio.IncompleteReadError`](../python/library/asyncio-exceptions.md#asyncio.IncompleteReadError "(in Python v3.15)")를 발생시킵니다. 예외의 [`asyncio.IncompleteReadError.partial`](../python/library/asyncio-exceptions.md#asyncio.IncompleteReadError.partial "(in Python v3.15)") 어트리뷰트에는 부분적으로 읽은 바이트가 들어 있습니다.

  **매개변수:**
    **n** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 읽을 바이트 수.

  **반환 bytes:**
    주어진 데이터

**StreamReader.readline()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/streams.html#StreamReader.readline)**

**:async:**
  한 줄을 읽습니다. 여기서 “줄”은 `\n`으로 끝나는 바이트 시퀀스입니다.

  EOF를 받았는데 `\n`을 찾지 못했으면, 이 메서드는 부분적으로 읽은 바이트를 반환합니다.

  EOF를 받았고 내부 버퍼가 비어 있으면 빈 바이트 객체를 반환합니다.

  **반환 bytes:**
    주어진 줄

**StreamReader.readuntil(*separator=b'\n'*, *, *max_size=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/streams.html#StreamReader.readuntil)**

**:async:**
  구분자까지 읽습니다. 여기서 separator는 바이트 시퀀스입니다.

  EOF를 받았는데 separator를 찾지 못했으면, 이 메서드는 부분적으로 읽은 바이트를 반환합니다.

  EOF를 받았고 내부 버퍼가 비어 있으면 빈 바이트 객체를 반환합니다.

  버전 3.8에 추가.

  **매개변수:**
    **max_size** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – *separator*를 찾는 동안 버퍼에 담을 최대 바이트 수. 이를 초과하면 `LineTooLong`이 발생합니다. 기본값인 `None`은 스트림의 상한(high-water limit)을 사용합니다.

  **반환 bytes:**
    주어진 데이터

**StreamReader.readchunk()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/streams.html#StreamReader.readchunk)**

**:async:**
  서버에서 받은 그대로의 데이터 청크를 읽습니다.

  (data, end_of_HTTP_chunk) 튜플을 반환합니다.

  청크 전송 인코딩을 사용할 때 end_of_HTTP_chunk는 데이터의 끝이 HTTP 청크의 끝에 해당하는지를 나타내는 [`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")이며, 그렇지 않을 때는 항상 `False`입니다.

  **반환 tuple[bytes, bool]:**
    데이터 청크와, 반환된 청크의 끝이 HTTP 청크의 끝에 해당하면 `True`인 [`bool`](../python/builtins/functions.md#bool "(in Python v3.15)").

**StreamReader.total_raw_bytes**
  (압축 해제 전에) 내려받은 원시 데이터의 바이트 수.

  읽기 전용 [`int`](../python/builtins/functions.md#int "(in Python v3.15)") 프로퍼티.

## 비동기 이터레이션 지원

스트림 리더는 BODY에 대한 비동기 이터레이션을 지원합니다.

기본적으로 줄 단위로 순회합니다:

```python
async for line in response.content:
    print(line)
```

최대 크기 제한이 있는 데이터 청크를 순회하거나, 사용할 수 있는 모든 데이터를 순회하는 메서드도 있습니다.

**async StreamReader.iter_chunked(*n*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/streams.html#StreamReader.iter_chunked)**
  최대 크기 제한을 두고 데이터 청크를 순회합니다:

  ```python
  async for data in response.content.iter_chunked(1024):
      print(data)
  ```

  정확히 *n*바이트인 청크를 얻으려면 [asyncstdlib.itertools](https://asyncstdlib.readthedocs.io/en/stable/source/api/itertools.html) 모듈을 사용할 수 있습니다:

  ```python
  chunks = batched(chain.from_iterable(response.content.iter_chunked(n)), n)
  async for data in chunks:
      print(data)
  ```

**async StreamReader.iter_any()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/streams.html#StreamReader.iter_any)**
  스트림에 들어온 순서대로 데이터 청크를 순회합니다:

  ```python
  async for data in response.content.iter_any():
      print(data)
  ```

**async StreamReader.iter_chunks()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/streams.html#StreamReader.iter_chunks)**
  서버에서 받은 그대로 데이터 청크를 순회합니다:

  ```python
  async for data, _ in response.content.iter_chunks():
      print(data)
  ```

  청크 전송 인코딩을 사용하는 경우, 반환된 튜플의 두 번째 요소를 읽어 원래의 http 청크 형식을 알아낼 수 있습니다:

  ```python
  buffer = b""

  async for data, end_of_http_chunk in response.content.iter_chunks():
      buffer += data
      if end_of_http_chunk:
          print(buffer)
          buffer = b""
  ```

## 헬퍼

**StreamReader.exception()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/streams.html#StreamReader.exception)**
  데이터를 읽는 중에 발생한 예외를 가져옵니다.

**aiohttp.is_eof()**
  EOF에 도달했으면 `True`를 반환합니다.

  이 시점에 내부 버퍼는 비어 있지 않을 수 있습니다.

  더 보기

  [`StreamReader.at_eof()`](#aiohttp.StreamReader.at_eof "aiohttp.StreamReader.at_eof")

**StreamReader.at_eof()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/streams.html#StreamReader.at_eof)**
  버퍼가 비어 있고 EOF에 도달했으면 `True`를 반환합니다.

**StreamReader.read_nowait(*n=-1*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/streams.html#StreamReader.read_nowait)**
  내부 버퍼에 데이터가 있으면 그것을, 없으면 빈 바이트 객체를 반환합니다.

  다른 코루틴이 스트림을 기다리고 있으면 [`RuntimeError`](../python/builtins/exceptions.md#RuntimeError "(in Python v3.15)")를 발생시킵니다.

  **매개변수:**
    **n** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 읽을 바이트 수. 내부 버퍼 전체를 읽으려면 `-1`.

  **반환 bytes:**
    주어진 데이터

**StreamReader.unread_data(*data*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/streams.html#StreamReader.unread_data)**
  스트림에서 읽은 데이터 일부를 되돌려 버퍼의 앞쪽에 넣습니다.

  **매개변수:**
    **data** ([*bytes*](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")) – 스트림으로 되돌릴 데이터.

  경고

  이 메서드는 대기자를 깨우지 않습니다.

  예를 들어 [`read()`](#aiohttp.StreamReader.read "aiohttp.StreamReader.read")는 재개되지 않습니다.

**aiohttp.wait_eof()**

**:async:**
  EOF를 기다립니다. 주어진 데이터는 이후의 읽기 호출로 접근할 수 있습니다.
