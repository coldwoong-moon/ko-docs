<!-- 원문: https://prometheus.github.io/client_python/parser/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 파서

Python 클라이언트는 Prometheus 텍스트 형식의 파싱을 지원합니다. 이는 Prometheus 메트릭을 노출하는 서버가 있고 그 메트릭을 다른 시스템으로 가져와야 하는 고급 사용 사례를 위한 것입니다.

```python
from prometheus_client.parser import text_string_to_metric_families
for family in text_string_to_metric_families(u"my_gauge 1.0\n"):
  for sample in family.samples:
    print("Name: {0} Labels: {1} Value: {2}".format(*sample))
```
