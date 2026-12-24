<!-- 원문: https://starlette.dev/requests/ | Starlette 1.11.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->


Starlette에는 ASGI 스코프와 receive 채널에 직접 접근하는 대신, 들어오는 요청을
더 편리한 인터페이스로 다룰 수 있게 해 주는 `Request` 클래스가 있습니다.

### Request

시그니처: `Request(scope, receive, send)`

```python
from starlette.requests import Request
from starlette.responses import Response


async def app(scope, receive, send):
    assert scope['type'] == 'http'
    request = Request(scope, receive)
    content = '%s %s' % (request.method, request.url.path)
    response = Response(content, media_type='text/plain')
    await response(scope, receive, send)
```

요청은 매핑 인터페이스를 제공하므로 `scope`와 같은 방식으로
사용할 수 있습니다.

예를 들어 `request['path']`는 ASGI 경로를 반환합니다.

요청 본문을 읽거나 클라이언트의 연결 끊김을 확인하려면 `receive`를 전달하세요.
`send`는 [서버 푸시](server-push.md)가 필요한 경우에만 전달하세요.

#### 메서드

요청 메서드는 `request.method`로 접근합니다.

#### URL

요청 URL은 `request.url`로 접근합니다.

이 프로퍼티는 문자열과 유사한 객체로, URL에서 파싱할 수 있는
모든 구성 요소를 제공합니다.

예: `request.url.path`, `request.url.port`, `request.url.scheme`.

##### 쿼리 매개변수 수정

URL의 쿼리 매개변수를 추가, 교체, 제거할 수 있습니다. 각 메서드는 `URL` 인스턴스를 반환합니다.

```python
from starlette.datastructures import URL

url = URL("https://example.com/?page=1")

# Replace matching query parameters while preserving other parameters.
included = url.include_query_params(page=2, search="books")
assert str(included) == "https://example.com/?page=2&search=books"

# Append query parameters while preserving every existing value.
appended = url.append_query_params([("category", "books"), ("category", "games")])
assert str(appended) == "https://example.com/?page=1&category=books&category=games"

# Replace the complete query string.
replaced = url.replace_query_params(order="name")
assert str(replaced) == "https://example.com/?order=name"

# Remove one or more query parameters.
removed = appended.remove_query_params("category")
assert str(removed) == "https://example.com/?page=1"
```

#### 헤더

헤더는 대소문자를 구분하지 않는 불변 멀티 딕셔너리로 제공됩니다.

예: `request.headers['content-type']`

#### 쿼리 매개변수

쿼리 매개변수는 불변 멀티 딕셔너리로 제공됩니다.

예: `request.query_params['search']`

#### 경로 매개변수

라우터의 경로 매개변수는 딕셔너리 인터페이스로 제공됩니다.

예: `request.path_params['username']`

#### 클라이언트 주소

클라이언트의 원격 주소는 이름 있는 2-튜플 `request.client`(또는 `None`)로 제공됩니다.

호스트명 또는 IP 주소: `request.client.host`

클라이언트가 연결하는 포트 번호: `request.client.port`

#### 쿠키

쿠키는 일반 딕셔너리 인터페이스로 제공됩니다.

예: `request.cookies.get('mycookie')`

유효하지 않은 쿠키는 무시됩니다. (RFC2109)

#### 본문

요청 본문을 반환하는 몇 가지 인터페이스가 있습니다.

바이트 형태의 요청 본문: `await request.body()`

폼 데이터 또는 멀티파트로 파싱한 요청 본문: `async with request.form() as form:`

JSON으로 파싱한 요청 본문: `await request.json()`

`async for` 구문을 사용해 요청 본문을 스트림으로 접근할 수도 있습니다.

```python
from starlette.requests import Request
from starlette.responses import Response


async def app(scope, receive, send):
    assert scope['type'] == 'http'
    request = Request(scope, receive)
    body = b''
    async for chunk in request.stream():
        body += chunk
    response = Response(body, media_type='text/plain')
    await response(scope, receive, send)
```

`.stream()`에 접근하면 전체 본문을 메모리에 저장하지 않고 바이트 청크가 제공됩니다.
그 이후에 `.body()`, `.form()`, `.json()`을 호출하면
오류가 발생합니다.

롱 폴링이나 스트리밍 응답과 같은 경우에는 클라이언트가 연결을 끊었는지
확인해야 할 수 있습니다. 이 상태는
`disconnected = await request.is_disconnected()`로 확인할 수 있습니다.

#### 요청 파일

요청 파일은 보통 멀티파트 폼 데이터(`multipart/form-data`)로 전송됩니다.

시그니처: `request.form(max_files=1000, max_fields=1000, max_part_size=1024*1024)`

`max_files`와 `max_fields`로 필드나 파일의 최대 개수를 설정할 수 있습니다.
`max_part_size` 매개변수는 파일이 아닌 각 필드의 크기를 제한합니다.
업로드된 파일은 임시 저장소에 스풀링되며 `max_part_size`의 제한을
받지 않습니다.

```python
async with request.form(max_files=1000, max_fields=1000, max_part_size=1024*1024):
    ...
```

!!! info "정보"
    이 제한은 보안을 위한 것입니다. 필드나 파일의 개수를 무제한으로 허용하면 수많은 빈 필드를 파싱하느라 CPU와 메모리를 대량으로 소비하게 되어 서비스 거부 공격으로 이어질 수 있습니다.

업로드된 파일과 멀티파트 인코딩 오버헤드를 포함한 전체 요청 본문을 제한하려면
애플리케이션, 라우터, 마운트 또는 라우트에 `max_body_size`를 설정하거나
`RequestBodyLimitMiddleware`를 사용하세요.

`async with request.form() as form`을 호출하면 파일 업로드와 텍스트 입력을 모두 담은 불변 멀티 딕셔너리인
`starlette.datastructures.FormData`를 받습니다. 파일 업로드 항목은 `starlette.datastructures.UploadFile`의 인스턴스로 표현됩니다.

`UploadFile`에는 다음 어트리뷰트가 있습니다.

* `filename`: 업로드된 원래 파일 이름을 담은 `str`이며, 없으면 `None`입니다(예: `myimage.jpg`).
* `content_type`: 콘텐츠 타입(MIME 타입 / 미디어 타입)을 담은 `str`이며, 없으면 `None`입니다(예: `image/jpeg`).
* `file`: <a href="https://docs.python.org/3/library/tempfile.html#tempfile.SpooledTemporaryFile" target="_blank">`SpooledTemporaryFile`</a>(<a href="https://docs.python.org/3/glossary.html#term-file-like-object" target="_blank">파일류</a> 객체)입니다. "파일류" 객체를 기대하는 다른 함수나 라이브러리에 직접 전달할 수 있는 실제 Python 파일입니다.
* `headers`: `Headers` 객체입니다. 보통은 `Content-Type` 헤더만 있지만, 멀티파트 필드에 추가 헤더가 포함되어 있으면 여기에 함께 포함됩니다. 이 헤더들은 `Request.headers`의 헤더와는 관계가 없다는 점에 유의하세요.
* `size`: 업로드된 파일의 크기(바이트)를 담은 `int`입니다. 이 값은 요청의 내용으로부터 계산되므로, 업로드된 파일의 크기를 알아낼 때는 `Content-Length` 헤더보다 나은 선택입니다. 설정되지 않은 경우 `None`입니다.

`UploadFile`에는 다음 `async` 메서드가 있습니다. 모두 (내부의 `SpooledTemporaryFile`을 사용해) 대응하는 파일 메서드를 호출합니다.

* `async write(data)`: `data`(`bytes`)를 파일에 씁니다.
* `async read(size)`: 파일에서 `size`(`int`)바이트를 읽습니다.
* `async seek(offset)`: 파일의 `offset`(`int`) 바이트 위치로 이동합니다.
    * 예를 들어 `await myfile.seek(0)`은 파일의 시작 위치로 이동합니다.
* `async close()`: 파일을 닫습니다.

이 메서드들은 모두 `async` 메서드이므로 "await"해야 합니다.

예를 들어 다음과 같이 파일 이름과 내용을 얻을 수 있습니다.

```python
async with request.form() as form:
    filename = form["upload_file"].filename
    contents = await form["upload_file"].read()
```

!!! info "정보"
    [RFC-7578: 4.2](https://www.ietf.org/rfc/rfc7578.txt)에 규정된 대로, 파일을 담은 폼 데이터 콘텐츠 파트는
    `Content-Disposition` 헤더에 `name`과 `filename` 필드가 있는 것으로 간주됩니다. `Content-Disposition: form-data;
    name="user"; filename="somefile"`. RFC-7578에 따르면 `filename` 필드는 선택 사항이지만, 이 필드는
    Starlette이 어떤 데이터를 파일로 취급해야 하는지 구분하는 데 도움이 됩니다. `filename` 필드가 제공되면 기반 파일에
    접근할 수 있도록 `UploadFile` 객체가 생성되고, 그렇지 않으면 폼 데이터 파트가 파싱되어 원시
    문자열로 제공됩니다.

#### 애플리케이션

요청이 비롯된 Starlette 애플리케이션은 `request.app`으로 접근할 수 있습니다.

#### 기타 상태

요청에 추가 정보를 저장하고 싶다면 `request.state`를
사용하면 됩니다.

예를 들면 다음과 같습니다.

`request.state.time_started = time.time()`
