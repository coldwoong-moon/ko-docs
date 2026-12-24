<!-- 원문: https://prometheus.github.io/client_python/exporting/http/fastapi-gunicorn/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# FastAPI + Gunicorn

Prometheus를 [FastAPI](https://fastapi.tiangolo.com/) 및 [Gunicorn](https://gunicorn.org/)과 함께 사용하려면 Prometheus ASGI 애플리케이션을 통해 메트릭을 제공해야 합니다.

아래 코드 조각을 `myapp.py` 파일에 저장합니다.

```python
from fastapi import FastAPI
from prometheus_client import make_asgi_app

# Create app
app = FastAPI(debug=False)

# Add prometheus asgi middleware to route /metrics requests
metrics_app = make_asgi_app()
app.add_route("/metrics", metrics_app)
```

`add_route`는 정확히 `/metrics`에서 메트릭을 제공합니다. 또는 `app.mount("/metrics", metrics_app)`으로 앱을 마운트할 수 있습니다. 마운트는 경로 접두사이므로, FastAPI는 `/metrics/`에서 메트릭을 제공하고 `/metrics`에 대한 요청을 `307 Temporary Redirect`로 그곳에 리디렉션합니다.

`add_route`와 함께 `make_asgi_app()`을 사용하려면 0.26.0보다 새로운 `prometheus_client` 릴리스가 필요합니다. 0.26.0 이하에서는 `add_route`가 `TypeError`로 실패하므로 대신 `app.mount("/metrics", metrics_app)`을 사용하세요.

다중 프로세스 지원을 위해서는 이 수정된 코드 조각을 사용하세요. 다중 프로세스에 대한 전체 지침은 [여기](../../multiprocess/index.md)에서 제공합니다.

```python
from fastapi import FastAPI
from prometheus_client import make_asgi_app, CollectorRegistry, multiprocess

app = FastAPI(debug=False)

# Using multiprocess collector for registry
def make_metrics_app():
    registry = CollectorRegistry()
    multiprocess.MultiProcessCollector(registry)
    return make_asgi_app(registry=registry)


metrics_app = make_metrics_app()
app.add_route("/metrics", metrics_app)
```

다음과 같이 예제 웹 애플리케이션을 실행합니다.

```bash
# Install gunicorn if you do not have it
pip install gunicorn
# If using multiple workers, add `--workers n` parameter to the line below
gunicorn -b 127.0.0.1:8000 myapp:app -k uvicorn.workers.UvicornWorker
```

메트릭을 보려면 http://localhost:8000/metrics 를 방문하세요.
