<!-- 원문: https://www.python-httpx.org/advanced/event-hooks/ | HTTPX 0.29.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

HTTPX에서는 특정 유형의 이벤트가 발생할 때마다 호출되는
"이벤트 훅"을 클라이언트에 등록할 수 있습니다.

현재 두 가지 이벤트 훅이 있습니다:

* `request` - 요청이 완전히 준비된 후, 네트워크로 보내기 전에 호출됩니다. `request` 인스턴스가 전달됩니다.
* `response` - 네트워크에서 응답을 가져온 후, 호출자에게 반환하기 전에 호출됩니다. `response` 인스턴스가 전달됩니다.

이를 통해 로깅, 모니터링, 추적과 같은 클라이언트 전체 기능을 설치할 수 있습니다.

```python
def log_request(request):
    print(f"Request event hook: {request.method} {request.url} - Waiting for response")

def log_response(response):
    request = response.request
    print(f"Response event hook: {request.method} {request.url} - Status {response.status_code}")

client = httpx.Client(event_hooks={'request': [log_request], 'response': [log_response]})
```

이러한 훅을 사용하여 응답 처리 코드를 설치할 수도 있습니다. 다음 예제는
4xx 및 5xx 응답에 대해 항상 `httpx.HTTPStatusError`를 발생시키는
클라이언트 인스턴스를 만듭니다.

```python
def raise_on_4xx_5xx(response):
    response.raise_for_status()

client = httpx.Client(event_hooks={'response': [raise_on_4xx_5xx]})
```

!!! note
    응답 이벤트 훅은 응답 본문을 읽어야 하는지 여부를
    결정하기 전에 호출됩니다.

    이벤트 훅 안에서 응답 본문에 접근해야 한다면
    `response.read()`를, AsyncClient의 경우 `response.aread()`를 호출해야 합니다.

훅에서 `request`와 `response` 객체를 수정하는 것도 허용됩니다.

```python
def add_timestamp(request):
    request.headers['x-request-timestamp'] = datetime.now(tz=datetime.utc).isoformat()

client = httpx.Client(event_hooks={'request': [add_timestamp]})
```

이벤트 훅은 항상 **콜러블의 리스트**로 설정해야 하며, 각 이벤트 유형에
여러 이벤트 훅을 등록할 수 있습니다.

클라이언트를 인스턴스화할 때 이벤트 훅을 설정할 수 있을 뿐 아니라,
설치된 훅을 확인하고 수정할 수 있는 `.event_hooks` 프로퍼티도
있습니다.

```python
client = httpx.Client()
client.event_hooks['request'] = [log_request]
client.event_hooks['response'] = [log_response, raise_on_4xx_5xx]
```

!!! note
    HTTPX의 비동기 지원을 사용하는 경우, `httpx.AsyncClient`에 등록하는
    훅은 일반 함수가 아니라 반드시 비동기 함수여야 한다는 점에
    유의해야 합니다.
