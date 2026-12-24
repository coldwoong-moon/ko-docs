<!-- 원문: https://www.python-httpx.org/advanced/timeouts/ | HTTPX 0.29.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

HTTPX는 기본적으로 모든 곳에 타임아웃을 적용하도록 주의를 기울입니다.

기본 동작은 네트워크 비활성 상태가 5초간 지속되면 `TimeoutException`을
발생시키는 것입니다.

## 타임아웃 설정 및 비활성화

개별 요청에 타임아웃을 설정할 수 있습니다:

```python
# Using the top-level API:
httpx.get('http://example.com/api/v1/example', timeout=10.0)

# Using a client instance:
with httpx.Client() as client:
    client.get("http://example.com/api/v1/example", timeout=10.0)
```

또는 개별 요청의 타임아웃을 비활성화할 수 있습니다:

```python
# Using the top-level API:
httpx.get('http://example.com/api/v1/example', timeout=None)

# Using a client instance:
with httpx.Client() as client:
    client.get("http://example.com/api/v1/example", timeout=None)
```

## 클라이언트에 기본 타임아웃 설정하기

클라이언트 인스턴스에 타임아웃을 설정할 수 있습니다. 그러면 주어진
`timeout`이 이 클라이언트로 보내는 요청의 기본값으로 사용됩니다:

```python
client = httpx.Client()              # Use a default 5s timeout everywhere.
client = httpx.Client(timeout=10.0)  # Use a default 10s timeout everywhere.
client = httpx.Client(timeout=None)  # Disable all timeouts by default.
```

## 설정 미세 조정

HTTPX에서는 타임아웃 동작을 더 세밀하게 지정할 수도 있습니다.

발생할 수 있는 타임아웃에는 네 가지 유형이 있습니다. **connect**,
**read**, **write**, **pool** 타임아웃입니다.

* **connect** 타임아웃은 요청한 호스트에 대한 소켓 연결이 수립될 때까지
기다리는 최대 시간을 지정합니다. HTTPX가 이 시간 내에 연결하지 못하면
`ConnectTimeout` 예외가 발생합니다.
* **read** 타임아웃은 데이터 청크(예를 들어, 응답 본문의 청크)를
수신하기 위해 기다리는 최대 시간을 지정합니다. HTTPX가 이 시간 내에
데이터를 수신하지 못하면 `ReadTimeout` 예외가 발생합니다.
* **write** 타임아웃은 데이터 청크(예를 들어, 요청 본문의 청크)를
전송하기 위해 기다리는 최대 시간을 지정합니다. HTTPX가 이 시간 내에
데이터를 전송하지 못하면 `WriteTimeout` 예외가 발생합니다.
* **pool** 타임아웃은 커넥션 풀에서 연결을 획득하기 위해 기다리는
최대 시간을 지정합니다. HTTPX가 이 시간 내에 연결을 획득하지 못하면
`PoolTimeout` 예외가 발생합니다. 이와 관련된 설정으로
커넥션 풀에서 허용되는 최대 연결 수가 있으며,
이는 `limits` 인자로 설정합니다.

이러한 값 각각에 대해 타임아웃 동작을 설정할 수 있습니다...

```python
# A client with a 60s timeout for connecting, and a 10s timeout elsewhere.
timeout = httpx.Timeout(10.0, connect=60.0)
client = httpx.Client(timeout=timeout)

response = client.get('http://example.com/')
```