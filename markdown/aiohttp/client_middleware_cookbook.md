<!-- 원문: https://docs.aiohttp.org/en/stable/client_middleware_cookbook.html | aiohttp 3.14.5 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 클라이언트 미들웨어 쿡북

이 쿡북은 흔한 사용 사례에 클라이언트 미들웨어를 어떻게 쓸 수 있는지 예제로 보여 줍니다.

## 간단한 재시도 미들웨어

주어진 조건에서 연결을 재시도하는 미들웨어는 아주 쉽게 만들 수 있습니다:

```python
async def retry_middleware(
    req: ClientRequest, handler: ClientHandlerType
) -> ClientResponse:
    for _ in range(3):  # Try up to 3 times
        resp = await handler(req)
        if resp.ok:
            return resp
    return resp
```

경고

무한 루프가 생기지 않도록 루프에 반드시 한계를 두는 것이 좋습니다(예: `for` 루프 사용).

## 외부 서비스에 로깅하기

외부 서버 등에 API를 호출해 요청을 기록해야 한다면 다음과 같은 간단한 미들웨어를 만들 수 있습니다:

```python
async def api_logging_middleware(
    req: ClientRequest, handler: ClientHandlerType
) -> ClientResponse:
    # We use middlewares=() to avoid infinite recursion.
    async with req.session.post("/log", data=req.url.host, middlewares=()) as resp:
        if not resp.ok:
            logging.warning("Log endpoint failed")

    return await handler(req)
```

경고

미들웨어 안에서 같은 세션을 사용하면, 그 요청이 다시 미들웨어로 처리되는 경우 무한 재귀가 일어날 수 있습니다.

이런 재귀를 피하려면 미들웨어는 보통 `middlewares=()`로 요청을 보내야 합니다. 그렇지 않으면 요청이 미들웨어에서 다시 처리될 때 같은 로직이 실행되지 않도록 하는 조건을 넣어야 합니다(예: 요청의 API 도메인을 허용 목록에 넣기).

## 토큰 갱신 미들웨어

API에 계속 접근하기 위해 액세스 토큰을 갱신해야 하는 경우에도 미들웨어가 좋은 방법입니다. 예를 들어 401 응답인지 확인한 다음 토큰을 갱신하고 재시도할 수 있습니다:

```python
class TokenRefresh401Middleware:
    def __init__(self, refresh_token: str, access_token: str):
        self.access_token = access_token
        self.refresh_token = refresh_token
        self.lock = asyncio.Lock()

    async def __call__(
        self, req: ClientRequest, handler: ClientHandlerType
    ) -> ClientResponse:
        for _ in range(2):  # Retry at most one time
            token = self.access_token
            req.headers["Authorization"] = f"Bearer {token}"
            resp = await handler(req)
            if resp.status != 401:
                return resp
            async with self.lock:
                if token != self.access_token:  # Already refreshed
                    continue
                url = "https://api.example/refresh"
                async with req.session.post(url, data=self.refresh_token) as resp:
                    # Add error handling as needed
                    data = await resp.json()
                    self.access_token = data["access_token"]
        return resp
```

토큰의 만료 시각을 안다면, 만료 시각에 갱신하여 실패하는 요청을 피할 수 있습니다:

```python
class TokenRefreshExpiryMiddleware:
    def __init__(self, refresh_token: str):
        self.access_token = ""
        self.expires_at = 0
        self.refresh_token = refresh_token
        self.lock = asyncio.Lock()

    async def __call__(
        self, req: ClientRequest, handler: ClientHandlerType
    ) -> ClientResponse:
        if self.expires_at <= time.time():
            token = self.access_token
            async with self.lock:
                if token == self.access_token:  # Still not refreshed
                    url = "https://api.example/refresh"
                    async with req.session.post(url, data=self.refresh_token) as resp:
                        # Add error handling as needed
                        data = await resp.json()
                        self.access_token = data["access_token"]
                        self.expires_at = data["expires_at"]

        req.headers["Authorization"] = f"Bearer {self.access_token}"
        return await handler(req)
```

또는 API 지연을 아예 피하도록 백그라운드 태스크에서 미리 갱신할 수도 있습니다. 이 방식은 미들웨어 없이 구현하는 편이 아마 더 효율적일 것입니다:

```python
async def set_token(session: ClientSession, event: asyncio.Event) -> None:
    while True:
        async with session.post("/refresh") as resp:
            token = await resp.json()
            session.headers["Authorization"] = f"Bearer {token['auth']}"
            event.set()
            await asyncio.sleep(token["valid_duration"])

@asynccontextmanager
async def auto_refresh_client() -> AsyncIterator[ClientSession]:
    async with ClientSession() as session:
        ready = asyncio.Event()
        t = asyncio.create_task(set_token(session, ready))
        await ready.wait()
        yield session
        t.cancel()
        with suppress(asyncio.CancelledError):
            await t

async with auto_refresh_client() as sess:
    ...
```

또는 위의 방법들을 결합해 더 견고한 해결책을 만들 수도 있습니다.

참고

[`ClientRequest.proxy_headers`](client_reference.md#aiohttp.ClientRequest.proxy_headers "aiohttp.ClientRequest.proxy_headers")를 수정하면 프록시 인증을 처리하도록 바꿀 수도 있습니다.

## 서버 측 요청 위조 방지

서버 측 요청 위조(SSRF)를 막기 위해 내부 IP나 도메인을 차단 목록에 넣을 수 있습니다. 차단 목록으로 향하는 요청을 거부하는 미들웨어를 만들 수 있습니다:

```python
async def ssrf_middleware(
    req: ClientRequest, handler: ClientHandlerType
) -> ClientResponse:
    # WARNING: This is a simplified example for demonstration purposes only.
    # A complete implementation should also check:
    # - IPv6 loopback (::1)
    # - Private IP ranges (10.x.x.x, 192.168.x.x, 172.16-31.x.x)
    # - Link-local addresses (169.254.x.x, fe80::/10)
    # - Other internal hostnames and aliases
    if req.url.host in {"127.0.0.1", "localhost"}:
        raise SSRFError(req.url.host)
    return await handler(req)
```

경고

위 예제는 설명을 위해 단순화한 것입니다. 프로덕션에서 쓸 구현은 IPv6 주소(`::1`), 사설 IP 대역, 링크 로컬 주소, 그 밖의 내부 호스트 이름도 확인해야 합니다. 프로덕션 환경에서는 충분히 검증된 SSRF 방지 라이브러리를 사용하는 것을 고려하세요.

서비스가 잘못된 Host 헤더를 가진 요청을 올바르게 거부한다는 것을 알고 있다면 이것으로 충분할 수 있습니다. 그렇지 않다면 공격자 소유의 도메인이 차단 목록에 있는 IP로 해석될 우려가 여전히 남습니다. 완전히 방지하려면 사용자 지정 리졸버도 만들 수 있습니다:

```python
class SSRFConnector(TCPConnector):
    async def _resolve_host(
        self, host: str, port: int, traces: Sequence[Trace] | None = None
    ) -> list[ResolveResult]:
        res = await super()._resolve_host(host, port, traces)
        # WARNING: This is a simplified example - should also check ::1, private ranges, etc.
        if any(r["host"] in {"127.0.0.1"} for r in res):
            raise SSRFError()
        return res
```

세션에서 이 두 가지를 함께 사용하면 SSRF를 완전히 방지할 수 있습니다.

## 모범 사례

중요

**요청 수준 미들웨어는 세션 미들웨어를 대체합니다**: `request()`나 그 편의 메서드(`get()`, `post()` 등)에 `middlewares`를 전달하면 세션 수준 미들웨어를 확장하는 것이 아니라 완전히 대체합니다. 병합되는 `headers` 같은 다른 매개변수와는 다릅니다.

```python
session = ClientSession(middlewares=[middleware_session])

# Session middleware is used
await session.get("http://example.com")

# Session middleware is NOT used, only request middleware
await session.get("http://example.com", middlewares=[middleware_request])

# To use both, explicitly pass both
await session.get(
    "http://example.com",
    middlewares=[middleware_session, middleware_request]
)
```

1. **미들웨어를 한 가지에 집중시키세요**: 각 미들웨어는 하나의 책임만 가져야 합니다.
2. **순서가 중요합니다**: 미들웨어는 나열된 순서대로 실행됩니다. 로깅을 맨 앞에, 인증을 재시도보다 앞에 두는 식으로 배치하세요.
3. **무한 재귀를 피하세요**: 미들웨어 안에서 HTTP 요청을 보낼 때는 다음 중 하나를 따르세요:

   - 내부 요청에는 `middlewares=()`를 사용해 미들웨어를 비활성화합니다
   - 요청 URL/호스트를 확인해 특정 엔드포인트에서는 미들웨어를 건너뜁니다
   - 내부 요청에는 별도의 세션을 사용합니다
4. **오류를 부드럽게 처리하세요**: 꼭 필요한 경우가 아니라면 미들웨어 오류 때문에 요청 흐름이 끊기지 않게 하세요.
5. **한계가 있는 루프를 사용하세요**: 재시도가 끝없이 반복되지 않도록, 한계가 없는 `while` 루프 대신 항상 최대 반복 횟수가 있는 `for` 루프를 사용하세요.
6. **성능을 고려하세요**: 미들웨어마다 오버헤드가 더해집니다. 정적 헤더 추가 같은 단순한 경우에는 세션이나 요청 매개변수를 대신 사용하는 것을 고려하세요.
7. **철저히 테스트하세요**: 미들웨어는 모든 요청에 미묘한 영향을 줄 수 있습니다. 네트워크 오류, 타임아웃, 동시 요청 같은 예외적인 경우를 테스트하세요.

## 참고

- [클라이언트 미들웨어](client_advanced.md#aiohttp-client-middleware) - 미들웨어 핵심 문서
- [클라이언트 고급 사용법](client_advanced.md#aiohttp-client-advanced) - 클라이언트 고급 사용법
- [`DigestAuthMiddleware`](client_reference.md#aiohttp.DigestAuthMiddleware "aiohttp.DigestAuthMiddleware") - 내장 다이제스트 인증 미들웨어
