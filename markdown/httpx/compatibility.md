<!-- 원문: https://www.python-httpx.org/compatibility/ | HTTPX 0.29.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Requests 호환성 가이드

HTTPX는 `requests` API와 폭넓게 호환되는 것을 목표로 하지만,
몇 군데 설계상의 차이가 있습니다.

이 문서에서는 API가 다른 부분을 설명합니다...

## 리디렉션

`requests`와 달리 HTTPX는 **기본적으로 리디렉션을 따라가지 않습니다**.

이 동작을 다르게 한 이유는 [자동 리디렉션이 불필요한 네트워크 호출을
쉽게 가릴 수 있기 때문](https://github.com/encode/httpx/discussions/1785)입니다.

리디렉션을 자동으로 따라가는 동작을 활성화할 수도 있지만,
명시적으로 해야 합니다...

```python
response = client.get(url, follow_redirects=True)
```

또는 기본적으로 리디렉션을 따라가도록 클라이언트를 인스턴스화합니다...

```python
client = httpx.Client(follow_redirects=True)
```

## 클라이언트 인스턴스

`requests.Session`에 해당하는 HTTPX의 기능은 `httpx.Client`입니다.

```python
session = requests.Session(**kwargs)
```

위 코드는 일반적으로 다음과 동등합니다

```python
client = httpx.Client(**kwargs)
```

## 요청 URL

`response.url`에 접근하면 문자열이 아니라 `URL` 인스턴스가 반환됩니다.

문자열 인스턴스가 필요하면 `str(response.url)`을 사용하세요.

## 다음 리디렉션 요청 확인하기

`requests` 라이브러리는 다음 리디렉션 요청을 얻는 데 사용할 수 있는 `response.next` 어트리뷰트를 노출합니다.

```python
session = requests.Session()
request = requests.Request("GET", ...).prepare()
while request is not None:
    response = session.send(request, allow_redirects=False)
    request = response.next
```

HTTPX에서는 이 어트리뷰트의 이름이 `response.next_request`입니다. 예를 들면 다음과 같습니다:

```python
client = httpx.Client()
request = client.build_request("GET", ...)
while request is not None:
    response = client.send(request)
    request = response.next_request
```

## 요청 콘텐츠

원시 텍스트나 바이너리 콘텐츠를 업로드할 때는 폼 데이터를 업로드하는 경우와
더 잘 구분할 수 있도록 `content` 매개변수를 사용하는 것을 선호합니다.

예를 들어, `content=...`를 사용하여 원시 콘텐츠를 업로드합니다:

```python
# Uploading text, bytes, or a bytes iterator.
httpx.post(..., content=b"Hello, world")
```

그리고 `data=...`를 사용하여 폼 데이터를 보냅니다:

```python
# Uploading form data.
httpx.post(..., data={"message": "Hello, world"})
```

`data=<text/byte content>`를 사용하면 사용 중단 경고가 발생하며,
HTTPX 1.0 릴리스에서 완전히 제거될 예정입니다.

## 파일 업로드

HTTPX는 업로드 파일을 바이너리 모드로 열도록 엄격하게 강제합니다. 이는
텍스트 모드로 연 파일을 업로드하려고 할 때 발생할 수 있는
문자 인코딩 문제를 피하기 위해서입니다.

## 콘텐츠 인코딩

HTTPX는 `str` 요청 본문을 인코딩할 때 `utf-8`을 사용합니다. 예를 들어, `content=<str>`을 사용하면 요청 본문은 네트워크로 전송되기 전에 `utf-8`로 인코딩됩니다. 이는 `latin1`을 사용하는 Requests와 다릅니다. 명시적인 인코딩이 필요하면 `content=<str>.encode("latin1")`처럼 인코딩된 바이트를 명시적으로 전달하세요.
응답 본문의 경우, 서버가 명시적인 인코딩을 보내지 않았다면 HTTPX는 적절한 인코딩을 알아내기 위해 최선을 다합니다. HTTPX는 `charset_normalizer`를 사용하여 응답을 디코딩할 인코딩을 추측합니다. 이것이 실패한 경우나 32옥텟 미만의 콘텐츠는 `error="replace"` 디코더 전략과 함께 `utf-8`로 디코딩됩니다.

## 쿠키

클라이언트 인스턴스를 사용하는 경우 쿠키는 항상 요청별이 아니라 클라이언트에 설정해야 합니다.

다음 사용법은 지원됩니다:

```python
client = httpx.Client(cookies=...)
client.post(...)
```

다음 사용법은 지원되지 **않습니다**:

```python
client = httpx.Client()
client.post(..., cookies=...)
```

여기서 더 엄격한 API를 강제하는 것을 선호하는 이유는, 특히 리디렉션이 발생할 때 쿠키 유지에 대해 더 명확하게 예상할 수 있기 때문입니다.

## 상태 코드

이 문서에서는 `codes.NOT_FOUND`처럼 대문자 버전을 선호하지만, `requests`와의 API 호환성을 위해 소문자 버전도 제공합니다.

Requests에는 HTTPX가 지원하지 않는 다양한 상태 코드 동의어가 포함되어 있습니다.

## 스트리밍 응답

HTTPX는 `stream=True`를 사용하는 대신 `.stream()` 인터페이스를 제공합니다. 이렇게 하면 스트리밍 응답이 스트림 블록 밖에서 항상 올바르게 닫히도록 보장하고, 응답에 스트리밍 I/O API를 사용할 수 있는 지점이 시각적으로 더 명확해집니다.

예를 들면 다음과 같습니다:

```python
with httpx.stream("GET", "https://www.example.com") as response:
    ...
```

`stream()` 블록 안에서는 다음을 통해 요청 데이터를 사용할 수 있습니다:

* `.iter_bytes()` - `response.iter_content()` 대신 사용
* `.iter_text()` - `response.iter_content(decode_unicode=True)` 대신 사용
* `.iter_lines()` - `response.iter_lines()`에 해당
* `.iter_raw()` - `response.raw` 대신 사용
* `.read()` - 전체 응답 본문을 읽어 `response.text`와 `response.content`를 사용할 수 있게 함.

## 타임아웃

HTTPX는 기본적으로 모든 네트워크 작업에 합리적인 [타임아웃](quickstart.md#timeouts)을 적용하는 반면, Requests에는 기본 타임아웃이 없습니다.

Requests와 같은 동작을 얻으려면 `timeout` 매개변수를 `None`으로 설정하세요:

```python
httpx.get('https://www.example.com', timeout=None)
```

## 프록시 키

HTTPX는 HTTP 프록시와 트랜스포트 라우팅에 mounts 인자를 사용합니다.
이 인자는 프록시보다 훨씬 많은 일을 할 수 있으며, 프록시 경로 외에도 여러 가지를 설정할 수 있습니다.
더 자세한 문서는 [트랜스포트 마운트하기](advanced/transports.md#mounting-transports)를 참조하세요.

`httpx.Client(mounts={...})`를 사용하여 여러 트랜스포트에 매핑할 때는 `mounts={"http://": ..., "https://": ...}`처럼 전체 URL 스킴을 사용합니다.

이는 `requests`에서 `proxies={"http": ..., "https": ...}`를 사용하는 것과 다릅니다.

이 변경은 도메인 이름도 포함할 수 있는 더 복잡한 매핑과의 일관성을 높이기 위한 것입니다. 예를 들어 `mounts={"all://": ..., httpx.HTTPTransport(proxy="all://www.example.com": None})`는 명시적으로 제외된 "www.example.com"에 대한 요청을 제외한 모든 요청을 프록시에 매핑합니다.

또한 `requests.Session.request(...)`는 `proxies=...` 매개변수를 허용하지만, `httpx.Client.request(...)`는 `mounts=...`를 허용하지 않습니다.

## SSL 설정

`Client` 인스턴스를 사용할 때 SSL 설정은 요청 메서드에 전달하는 대신 항상 클라이언트를 인스턴스화할 때 전달해야 합니다.

서로 다른 SSL 설정이 둘 이상 필요하다면 SSL 설정마다 다른 클라이언트 인스턴스를 사용해야 합니다.

## HTTP 메서드의 요청 본문

HTTP `GET`, `DELETE`, `HEAD`, `OPTIONS` 메서드는 요청 본문을 지원하지 않는 것으로 명세되어 있습니다. 이에 맞추어 `.get`, `.delete`, `.head`, `.options` 함수는 `content`, `files`, `data`, `json` 인자를 지원하지 않습니다.

이러한 http 메서드로 요청 데이터를 꼭 보내야 한다면 대신 제네릭 `.request` 함수를 사용해야 합니다.

```python
httpx.request(
  method="DELETE",
  url="https://www.example.com/",
  content=b'A request body on a DELETE request.'
)
```

## 성공 및 실패 응답 확인하기

`response.is_ok`는 이름이 모호하고 `response.status_code == codes.OK`와 동등하다는 잘못된 인상을 줄 수 있으므로 지원하지 않습니다. 대신 2xx 응답인지 확인하는 데 사용할 수 있는 `response.is_success` 프로퍼티를 제공합니다.

## 요청 인스턴스화

HTTPX에는 [준비된 요청(prepared requests)](https://requests.readthedocs.io/en/stable/user/advanced/#prepared-requests)이라는 개념이 없습니다. 요청 인스턴스화를 사용자 정의해야 한다면 [Request 인스턴스](advanced/clients.md#request-instances)를 참조하세요.

또한 `httpx.Request()`는 `auth`, `timeout`, `follow_redirects`, `mounts`, `verify`, `cert` 매개변수를 지원하지 않습니다. 하지만 이들은 `httpx.request`, `httpx.get`, `httpx.post` 등과 [`Client` 인스턴스](advanced/clients.md#client-instances)에서 사용할 수 있습니다.

## 모킹

`responses`와 `requests-mock` 같은 테스트 유틸리티가 `requests`에 대해 하는 것과 같은 방식으로 HTTPX를 모킹해야 한다면 [RESPX](https://github.com/lundberg/respx)를 참조하세요.

## 캐싱

`cachecontrol`이나 `requests-cache`를 사용하여 `requests` 라이브러리에 HTTP 캐싱 지원을 추가하고 있다면, HTTPX에서는 [Hishel](https://hishel.com)을 사용할 수 있습니다.

## 네트워킹 계층

`requests`는 HTTP 네트워킹 코드의 대부분을 훌륭한 [`urllib3` 라이브러리](https://urllib3.readthedocs.io/en/latest/)에 맡깁니다.

반면 HTTPX는 핵심 HTTP 네트워킹 계층으로 `urllib3`와는 다른 프로젝트인 [HTTPCore](https://github.com/encode/httpcore)를 사용합니다.

## 쿼리 매개변수

`requests`는 값이 `None`인 `params`를 생략합니다(예: `requests.get(..., params={"foo": None})`). HTTPX에서는 이를 지원하지 않습니다.

쿼리 매개변수(`params=`)와 폼 데이터(`data=`) 모두에 대해 `requests`는 튜플의 리스트를 보내는 것을 지원합니다(예: `requests.get(..., params=[('key1', 'value1'), ('key1', 'value2')])`). HTTPX에서는 이를 지원하지 않습니다. 대신 리스트를 값으로 갖는 딕셔너리를 사용하세요. 예: `httpx.get(..., params={'key1': ['value1', 'value2']})` 또는 폼 데이터의 경우: `httpx.post(..., data={'key1': ['value1', 'value2']})`.

## 이벤트 훅

`requests`에서는 이벤트 훅이 `Request`와 `Response` 객체를 변경할 수 있습니다. `requests` 문서의 [예제](https://requests.readthedocs.io/en/master/user/advanced/#event-hooks)를 참조하세요.

HTTPX에서 이벤트 훅은 요청과 응답의 프로퍼티에 접근할 수 있지만, 이벤트 훅 콜백이 원래의 요청/응답을 변경할 수는 없습니다.

더 많은 제어가 필요하다면 [사용자 정의 트랜스포트](advanced/transports.md#custom-transports)를 살펴보세요.

## 예외와 에러

`requests`의 예외 계층은 `httpx`의 예외 계층과 약간 다릅니다. `requests`는 최상위 `RequestException`을 노출하는 반면, `httpx`는 최상위 `HTTPError`를 노출합니다. requests에서 노출되는 예외는 [여기](https://requests.readthedocs.io/en/latest/_modules/requests/exceptions/)를 참조하세요. `httpx`의 에러 계층은 [여기](https://www.python-httpx.org/exceptions/)를 참조하세요.
