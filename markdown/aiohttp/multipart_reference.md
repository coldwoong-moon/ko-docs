<!-- 원문: https://docs.aiohttp.org/en/stable/multipart_reference.html | aiohttp 3.14.5 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 멀티파트 레퍼런스

**class aiohttp.MultipartResponseWrapper(*resp*, *stream*)**
  하부 연결을 관리하고 필요할 때 닫아 주는 [`MultipartReader`](#aiohttp.MultipartReader "aiohttp.MultipartReader") 래퍼입니다.

  **at_eof()**
    모든 응답 데이터를 읽었으면 `True`를 반환합니다.

    **반환 형식:**
      [bool](../python/builtins/functions.md#bool "(in Python v3.15)")

  **async next()**
    다음 멀티파트 리더 객체를 내보냅니다.

  **async release()**
    모든 콘텐츠를 읽어 버리면서 연결을 정상적으로 해제합니다.

**class aiohttp.BodyPartReader(*boundary*, *headers*, *content*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/multipart.html#BodyPartReader)**
  단일 본문 파트를 위한 멀티파트 리더입니다.

  **async read(*, *decode=False*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/multipart.html#BodyPartReader.read)**
    본문 파트 데이터를 읽습니다.

    **매개변수:**
      **decode** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – `Content-Encoding` 헤더의 인코딩 방식에 따라 데이터를 디코딩합니다. 헤더가 없으면 데이터는 그대로 유지됩니다

    **반환 형식:**
      [bytearray](../python/builtins/stdtypes.md#bytearray "(in Python v3.15)")

  **async read_chunk(*size=chunk_size*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/multipart.html#BodyPartReader.read_chunk)**
    지정한 크기의 본문 파트 콘텐츠 청크를 읽습니다.

    **매개변수:**
      **size** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 청크 크기

    **반환 형식:**
      [bytearray](../python/builtins/stdtypes.md#bytearray "(in Python v3.15)")

  **async readline()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/multipart.html#BodyPartReader.readline)**
    본문 파트를 한 줄씩 읽습니다.

    **반환 형식:**
      [bytearray](../python/builtins/stdtypes.md#bytearray "(in Python v3.15)")

  **async release()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/multipart.html#BodyPartReader.release)**
    [`read()`](#aiohttp.BodyPartReader.read "aiohttp.BodyPartReader.read")와 같지만 모든 데이터를 읽어서 버립니다.

    **반환 형식:**
      None

  **async text(*, *encoding=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/multipart.html#BodyPartReader.text)**
    [`read()`](#aiohttp.BodyPartReader.read "aiohttp.BodyPartReader.read")와 같지만 본문 파트에 텍스트 데이터가 들어 있다고 가정합니다.

    **매개변수:**
      **encoding** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 사용자 지정 텍스트 인코딩. `Content-Type` 헤더의 charset 매개변수에 지정된 값을 재정의합니다

    **반환 형식:**
      [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")

  **async json(*, *encoding=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/multipart.html#BodyPartReader.json)**
    [`read()`](#aiohttp.BodyPartReader.read "aiohttp.BodyPartReader.read")와 같지만 본문 파트에 JSON 데이터가 들어 있다고 가정합니다.

    **매개변수:**
      **encoding** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 사용자 지정 JSON 인코딩. `Content-Type` 헤더의 charset 매개변수에 지정된 값을 재정의합니다

  **async form(*, *encoding=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/multipart.html#BodyPartReader.form)**
    [`read()`](#aiohttp.BodyPartReader.read "aiohttp.BodyPartReader.read")와 같지만 본문 파트에 폼 urlencoded 데이터가 들어 있다고 가정합니다.

    **매개변수:**
      **encoding** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 사용자 지정 폼 인코딩. `Content-Type` 헤더의 charset 매개변수에 지정된 값을 재정의합니다

  **at_eof()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/multipart.html#BodyPartReader.at_eof)**
    경계에 도달했으면 `True`, 그렇지 않으면 `False`를 반환합니다.

    **반환 형식:**
      [bool](../python/builtins/functions.md#bool "(in Python v3.15)")

  **decode(*data*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/multipart.html#BodyPartReader.decode)**
    지정된 `Content-Encoding`이나 `Content-Transfer-Encoding` 헤더 값에 따라 데이터를 동기로 디코딩합니다.

    `Content-Encoding` 헤더로 `gzip`, `deflate`, `identity` 인코딩을 지원합니다.

    `Content-Transfer-Encoding` 헤더로 `base64`, `quoted-printable`, `binary` 인코딩을 지원합니다.

    **매개변수:**
      **data** ([*bytearray*](../python/builtins/stdtypes.md#bytearray "(in Python v3.15)")) – 디코딩할 데이터.

    **예외:**
      [`RuntimeError`](../python/builtins/exceptions.md#RuntimeError "(in Python v3.15)") - 인코딩을 알 수 없는 경우.

    **반환 형식:**
      [bytes](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")

    참고

    페이로드가 크다면, 압축을 푸는 동안 이벤트 루프가 블로킹되지 않도록 대신 [`decode_iter()`](#aiohttp.BodyPartReader.decode_iter "aiohttp.BodyPartReader.decode_iter")를 사용하는 것을 고려하세요.

  **async decode_iter(*data*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/multipart.html#BodyPartReader.decode_iter)**
    지정된 `Content-Encoding`이나 `Content-Transfer-Encoding` 헤더 값에 따라 데이터를 비동기로 디코딩합니다.

    이것은 비동기 이터레이터이며 디코딩된 데이터를 청크 단위로 반환합니다. 큰 페이로드를 메모리에 적재하지 않으려 할 때 사용할 수 있습니다.

    이 메서드는 페이로드가 크면 이벤트 루프가 블로킹되지 않도록 압축 해제를 실행기에 맡깁니다.

    `Content-Encoding` 헤더로 `gzip`, `deflate`, `identity` 인코딩을 지원합니다.

    `Content-Transfer-Encoding` 헤더로 `base64`, `quoted-printable`, `binary` 인코딩을 지원합니다.

    **매개변수:**
      **data** ([*bytearray*](../python/builtins/stdtypes.md#bytearray "(in Python v3.15)")) – 디코딩할 데이터.

    **예외:**
      [`RuntimeError`](../python/builtins/exceptions.md#RuntimeError "(in Python v3.15)") - 인코딩을 알 수 없는 경우.

    **반환 형식:**
      [bytes](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")

    버전 3.13.4에 추가.

  **get_charset(*default=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/multipart.html#BodyPartReader.get_charset)**
    `Content-Type` 헤더의 charset 매개변수나 기본값을 반환합니다.

  **name**
    `Content-Disposition` 헤더에 지정된 필드 *name*. 헤더가 없거나 형식이 잘못되었으면 `None`입니다.

    읽기 전용 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") 프로퍼티.

  **filename**
    `Content-Disposition` 헤더에 지정된 필드 *filename*. 헤더가 없거나 형식이 잘못되었으면 `None`입니다.

    읽기 전용 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") 프로퍼티.

**class aiohttp.MultipartReader(*headers*, *content*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/multipart.html#MultipartReader)**
  멀티파트 본문 리더입니다.

  **classmethod from_response(*cls*, *response*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/multipart.html#MultipartReader.from_response)**
    HTTP 응답에서 리더 인스턴스를 만듭니다.

    **매개변수:**
      **response** – [`ClientResponse`](client_reference.md#aiohttp.ClientResponse "aiohttp.ClientResponse") 인스턴스

  **at_eof()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/multipart.html#MultipartReader.at_eof)**
    마지막 경계에 도달했으면 `True`, 그렇지 않으면 `False`를 반환합니다.

    **반환 형식:**
      [bool](../python/builtins/functions.md#bool "(in Python v3.15)")

  **async next()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/multipart.html#MultipartReader.next)**
    다음 멀티파트 본문 파트를 내보냅니다.

  **async release()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/multipart.html#MultipartReader.release)**
    마지막 경계까지 모든 본문 파트를 읽어서 버립니다.

  **async fetch_next_part()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/multipart.html#MultipartReader.fetch_next_part)**
    다음 본문 파트 리더를 반환합니다.

**class aiohttp.MultipartWriter(*subtype='mixed'*, *boundary=None*, *close_boundary=True*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/multipart.html#MultipartWriter)**
  멀티파트 본문 라이터입니다.

  `boundary`는 ASCII로만 된 문자열이어야 합니다.

  **boundary**
    경계의 문자열([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")) 표현입니다.

    버전 3.0에서 변경: 프로퍼티의 타입이 [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")에서 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")로 변경되었습니다.

  **append(*obj*, *headers=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/multipart.html#MultipartWriter.append)**
    라이터에 객체를 추가합니다.

  **append_payload(*payload*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/multipart.html#MultipartWriter.append_payload)**
    멀티파트 라이터에 새 본문 파트를 추가합니다.

  **append_json(*obj*, *headers=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/multipart.html#MultipartWriter.append_json)**
    JSON 파트를 추가하는 헬퍼입니다.

  **append_form(*obj*, *headers=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/multipart.html#MultipartWriter.append_form)**
    폼 urlencoded 파트를 추가하는 헬퍼입니다.

  **size**
    페이로드의 크기.

  **async write(*writer*, *close_boundary=True*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/multipart.html#MultipartWriter.write)**
    본문을 기록합니다.

    **매개변수:**
      **close_boundary** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – 경계 닫기를 내보낼지 정하는 [`bool`](../python/builtins/functions.md#bool "(in Python v3.15)"). 스트리밍할 때(`multipart/x-mixed-replace`)는 비활성화하고 싶을 수 있습니다

    버전 3.4에 추가: `close_boundary` 인자 지원.
