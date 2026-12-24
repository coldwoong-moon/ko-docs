<!-- 원문: https://prometheus.github.io/client_python/exporting/http/asgi/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# ASGI

Prometheus를 [ASGI](http://asgi.readthedocs.org/en/latest/)와 함께 사용하려면 ASGI 애플리케이션을 만드는 `make_asgi_app`을 사용합니다.

```python
from prometheus_client import make_asgi_app

app = make_asgi_app()
```
이런 애플리케이션은 Prometheus 메트릭을 ASGI 앱과 통합할 때 유용합니다.

기본적으로 ASGI 애플리케이션은 Prometheus가 사용하는 `Accept-Encoding:gzip` 헤더를 존중하며, 그런 헤더가 있으면 응답을 압축합니다. 다음과 같이 앱을 만들 때 `disable_compression=True`를 전달하여 이 동작을 비활성화할 수 있습니다.

```python
app = make_asgi_app(disable_compression=True)
```
