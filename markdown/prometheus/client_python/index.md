<!-- 원문: https://prometheus.github.io/client_python/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# client_python

이 튜토리얼은 Prometheus Python 라이브러리를 시작하는 가장 빠른 방법을 보여 줍니다.

**하나**: 클라이언트를 설치합니다.

```shell
pip install prometheus-client
```

**둘**: 다음을 Python 인터프리터에 붙여 넣습니다.

```python
from prometheus_client import start_http_server, Summary
import random
import time

# Create a metric to track time spent and requests made.
REQUEST_TIME = Summary('request_processing_seconds', 'Time spent processing request')

# Decorate function with metric.
@REQUEST_TIME.time()
def process_request(t):
    """A dummy function that takes some time."""
    time.sleep(t)

if __name__ == '__main__':
    # Start up the server to expose the metrics.
    start_http_server(8000)
    # Generate some requests.
    while True:
        process_request(random.random())
```

**셋**: 메트릭을 보려면 [http://localhost:8000/](http://localhost:8000/)을 방문합니다.

사용하기 쉬운 데코레이터 하나로 다음을 얻을 수 있습니다.

* `request_processing_seconds_count`: 이 함수가 호출된 횟수.
* `request_processing_seconds_sum`: 이 함수에서 소비한 총 시간.

Prometheus의 `rate` 함수를 사용하면 이 데이터에서 초당 요청 수와 시간에 따른 지연 시간을 모두 계산할 수 있습니다.

또한 Linux를 사용한다면 `process` 메트릭이 프로세스의 CPU, 메모리, 그 밖의 정보를 추가 작업 없이 노출합니다!
