<!-- 원문: https://prometheus.github.io/client_python/exporting/http/aiohttp/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# AIOHTTP

Prometheus를 [AIOHTTP 서버](https://docs.aiohttp.org/en/stable/web.html)와 함께 사용하려면 핸들러를 만드는 `make_aiohttp_handler`를 사용합니다.

```python
from aiohttp import web
from prometheus_client.aiohttp import make_aiohttp_handler

app = web.Application()
app.router.add_get("/metrics", make_aiohttp_handler())
```

기본적으로 이 핸들러는 클라이언트가 요청하면 응답을 자동으로 압축하도록 AIOHTTP에 지시합니다. 다음과 같이 앱을 만들 때 `disable_compression=True`를 전달하여 이 동작을 비활성화할 수 있습니다.

```python
app.router.add_get("/metrics", make_aiohttp_handler(disable_compression=True))
```
