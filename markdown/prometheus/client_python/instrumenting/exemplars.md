<!-- 원문: https://prometheus.github.io/client_python/instrumenting/exemplars/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 예시(exemplar)

카운터와 히스토그램 메트릭에 예시(exemplar)를 추가할 수 있습니다. 예시로 노출할 레이블 값 쌍의 딕셔너리를 전달하여 지정합니다. 카운터의 예는 다음과 같습니다.

```python
from prometheus_client import Counter
c = Counter('my_requests_total', 'HTTP Failures', ['method', 'endpoint'])
c.labels('get', '/').inc(exemplar={'trace_id': 'abc123'})
c.labels('post', '/submit').inc(1.0, {'trace_id': 'def456'})
```

히스토그램의 예는 다음과 같습니다.

```python
from prometheus_client import Histogram
h = Histogram('request_latency_seconds', 'Description of histogram')
h.observe(4.7, {'trace_id': 'abc123'})
```

예시는 OpenMetrics 노출 형식에서만 렌더링됩니다. 이 라이브러리의 HTTP 서버나 앱을 사용하는 경우 콘텐츠 협상으로 OpenMetrics를 지정할 수 있습니다(Prometheus에서는 기본적으로 이렇게 함). 그렇지 않으면 예시를 보기 위해 `prometheus_client.openmetrics.exposition`의 `generate_latest`를 사용해야 합니다.

Prometheus에서 예시를 보려면 exemplar-storage 기능 플래그도 활성화해야 합니다.

```
--enable-feature=exemplar-storage
```
추가 정보는 [Prometheus 문서](../../prometheus/feature_flags.md#exemplars-storage)에서 볼 수 있습니다.
