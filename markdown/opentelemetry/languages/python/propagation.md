<!-- 원문: https://opentelemetry.io/docs/languages/python/propagation/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 전파

전파는 서비스와 프로세스 사이에서 데이터를 이동시키는 메커니즘이다. 트레이싱에만 국한되지는 않지만, 프로세스와 네트워크 경계를 넘어 임의로 분산된 서비스 전반에서 트레이스가 시스템에 대한 인과 정보를 구축할 수 있게 해 준다.

오픈텔레메트리는 [W3C 트레이스 컨텍스트](https://www.w3.org/TR/trace-context/) HTTP 헤더를 사용하여 원격 서비스로 컨텍스트를 전파하는 텍스트 기반 접근 방식을 제공한다.

## 자동 컨텍스트 전파 {#자동-컨텍스트-전파}

Jinja2, Flask, Django, Celery 같은 널리 쓰이는 Python 프레임워크와 라이브러리용 계측 라이브러리는 서비스 간에 컨텍스트를 대신 전파한다.

!!! note

    컨텍스트를 전파할 때는 계측 라이브러리를 사용한다. 컨텍스트를 수동으로 전파할 수도 있지만, Python 자동 계측과 계측 라이브러리는 잘 테스트되었고 사용하기 더 쉽다.


## 수동 컨텍스트 전파 {#수동-컨텍스트-전파}

다음의 일반적인 예제는 트레이스 컨텍스트를 수동으로 전파하는 방법을 보여준다.

먼저 보내는 서비스에서 현재 `context`를 주입한다.

```python
from flask import Flask
import requests
from opentelemetry import trace, baggage
from opentelemetry.trace.propagation.tracecontext import TraceContextTextMapPropagator
from opentelemetry.baggage.propagation import W3CBaggagePropagator
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import ConsoleSpanExporter, BatchSpanProcessor

app = Flask(__name__)

trace.set_tracer_provider(TracerProvider())
trace.get_tracer_provider().add_span_processor(BatchSpanProcessor(ConsoleSpanExporter()))

tracer = trace.get_tracer(__name__)

@app.route('/')
def hello():
    with tracer.start_as_current_span("api1_span") as span:
        ctx = baggage.set_baggage("hello", "world")

        headers = {}
        W3CBaggagePropagator().inject(headers, ctx)
        TraceContextTextMapPropagator().inject(headers, ctx)
        print(headers)

        response = requests.get('http://127.0.0.1:5001/', headers=headers)
        return f"Hello from API 1! Response from API 2: {response.text}"

if __name__ == '__main__':
    app.run(port=5002)
```

받는 서비스에서는 예를 들어 파싱된 HTTP 헤더에서 `context`를 추출한 다음, 현재 트레이스 컨텍스트로 설정한다.

```python
from flask import Flask, request
from opentelemetry import trace, baggage
from opentelemetry.trace.propagation.tracecontext import TraceContextTextMapPropagator
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import ConsoleSpanExporter, BatchSpanProcessor
from opentelemetry.baggage.propagation import W3CBaggagePropagator

app = Flask(__name__)

trace.set_tracer_provider(TracerProvider())
trace.get_tracer_provider().add_span_processor(BatchSpanProcessor(ConsoleSpanExporter()))

tracer = trace.get_tracer(__name__)

@app.route('/')
def hello():
    # Example: Log headers received in the request in API 2
    headers = dict(request.headers)
    print(f"Received headers: {headers}")
    # Propagators look up lowercase header names, so normalize the keys and
    # hand over the whole carrier. Picking out single headers would silently
    # drop the incoming tracestate.
    carrier = {key.lower(): value for key, value in headers.items()}
    ctx = TraceContextTextMapPropagator().extract(carrier=carrier)
    print(f"Received context: {ctx}")

    ctx2 = W3CBaggagePropagator().extract(carrier, context=ctx)
    print(f"Received context2: {ctx2}")

    # Start a new span
    with tracer.start_span("api2_span", context=ctx2):
       # Use propagated context
        print(baggage.get_baggage('hello', ctx2))
        return "Hello from API 2!"

if __name__ == '__main__':
    app.run(port=5001)
```

이제 역직렬화된 활성 컨텍스트가 있으므로, 다른 서비스와 같은 트레이스의 일부인 스팬을 생성할 수 있다.

### sqlcommenter {#sqlcommenter}

일부 Python 계측은 데이터베이스 쿼리 문을 컨텍스트 정보로 보강하는 sqlcommenter를 지원한다. sqlcommenter를 활성화하고 만든 쿼리에는 구성 가능한 키-값 쌍이 덧붙는다. 예:

```sql
"select * from auth_users; /*traceparent=00-01234567-abcd-01*/"
```

이는 데이터베이스 로그 레코드가 활성화되어 있을 때 데이터베이스 클라이언트와 서버 사이의 컨텍스트 전파를 지원한다. 자세한 내용은 다음을 참고한다.

- [OpenTelemetry Python sqlcommenter 예제](https://github.com/open-telemetry/opentelemetry-python/tree/main/docs/examples/sqlcommenter/)
- [시맨틱 컨벤션 - 데이터베이스 스팬](https://opentelemetry.io/docs/specs/semconv/db/database-spans/#sql-commenter)
- [sqlcommenter](https://google.github.io/sqlcommenter/)

## 다음 단계 {#다음-단계}

전파에 대해 자세히 알아보려면 [전파자 API](https://opentelemetry.io/docs/specs/otel/context/api-propagators/)를 참고한다.
