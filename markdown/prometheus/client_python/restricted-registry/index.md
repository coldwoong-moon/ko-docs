<!-- 원문: https://prometheus.github.io/client_python/restricted-registry/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 제한된 레지스트리

레지스트리는 특정 메트릭만 반환하도록 제한하는 기능을 지원합니다.
내장 HTTP 서버를 사용한다면 GET 매개변수 "name[]"을 사용할 수 있으며, 배열이므로 여러 번 사용할 수 있습니다.
`generate_latest`를 직접 사용한다면 `restricted_registry()` 함수를 사용할 수 있습니다.

```python
curl --get --data-urlencode "name[]=python_gc_objects_collected_total" --data-urlencode "name[]=python_info" http://127.0.0.1:9200/metrics
```

```python
from prometheus_client import generate_latest

generate_latest(REGISTRY.restricted_registry(['python_gc_objects_collected_total', 'python_info']))
```

```python
# HELP python_info Python platform information
# TYPE python_info gauge
python_info{implementation="CPython",major="3",minor="9",patchlevel="3",version="3.9.3"} 1.0
# HELP python_gc_objects_collected_total Objects collected during gc
# TYPE python_gc_objects_collected_total counter
python_gc_objects_collected_total{generation="0"} 73129.0
python_gc_objects_collected_total{generation="1"} 8594.0
python_gc_objects_collected_total{generation="2"} 296.0
```
