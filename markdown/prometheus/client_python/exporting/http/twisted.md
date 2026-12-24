<!-- 원문: https://prometheus.github.io/client_python/exporting/http/twisted/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Twisted

prometheus를 [twisted](https://twistedmatrix.com/)와 함께 사용하려면 메트릭을 twisted 리소스로 노출하는 `MetricsResource`를 사용합니다.

```python
from prometheus_client.twisted import MetricsResource
from twisted.web.server import Site
from twisted.web.resource import Resource
from twisted.internet import reactor

root = Resource()
root.putChild(b'metrics', MetricsResource())

factory = Site(root)
reactor.listenTCP(8000, factory)
reactor.run()
```
