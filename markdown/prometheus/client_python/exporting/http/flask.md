<!-- 원문: https://prometheus.github.io/client_python/exporting/http/flask/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Flask

Prometheus를 [Flask](http://flask.pocoo.org/)와 함께 사용하려면 Prometheus WSGI 애플리케이션을 통해 메트릭을 제공해야 합니다. 이는 [Flask의 애플리케이션 디스패칭](http://flask.pocoo.org/docs/latest/patterns/appdispatch/)을 사용해 할 수 있습니다. 아래는 작동하는 예제입니다.

아래 코드 조각을 `myapp.py` 파일에 저장합니다.

```python
from flask import Flask
from werkzeug.middleware.dispatcher import DispatcherMiddleware
from prometheus_client import make_wsgi_app

# Create my app
app = Flask(__name__)

# Add prometheus wsgi middleware to route /metrics requests
app.wsgi_app = DispatcherMiddleware(app.wsgi_app, {
    '/metrics': make_wsgi_app()
})
```

다음과 같이 예제 웹 애플리케이션을 실행합니다.

```bash
# Install uwsgi if you do not have it
pip install uwsgi
uwsgi --http 127.0.0.1:8000 --wsgi-file myapp.py --callable app
```

메트릭을 보려면 http://localhost:8000/metrics 를 방문하세요.
