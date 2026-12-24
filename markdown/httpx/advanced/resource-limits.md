<!-- 원문: https://www.python-httpx.org/advanced/resource-limits/ | HTTPX 0.29.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

클라이언트의 `limits` 키워드 인자를 사용하여 커넥션 풀 크기를
제어할 수 있습니다. 이 인자는 다음을 정의하는 `httpx.Limits` 인스턴스를 받습니다:

- `max_keepalive_connections`, 허용되는 keep-alive 연결 수. 항상 허용하려면
`None`. (기본값 20)
- `max_connections`, 허용되는 최대 연결 수. 제한을 두지 않으려면 `None`.
(기본값 100)
- `keepalive_expiry`, 유휴 keep-alive 연결의 시간 제한(초). 제한을 두지 않으려면 `None`. (기본값 5)

```python
limits = httpx.Limits(max_keepalive_connections=5, max_connections=10)
client = httpx.Client(limits=limits)
```