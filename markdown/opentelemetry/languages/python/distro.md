<!-- 원문: https://opentelemetry.io/docs/languages/python/distro/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 오픈텔레메트리 배포판

유연성을 희생하지 않으면서 오픈텔레메트리와 자동 계측을 최대한 빠르게 사용할 수 있도록, 오픈텔레메트리 배포판(distro)은 사용자를 위해 일반적인 옵션 일부를 자동으로 구성하는 메커니즘을 제공한다. 그 기능을 활용하여 오픈텔레메트리 사용자는 필요에 따라 컴포넌트를 구성할 수 있다. `opentelemetry-distro` 패키지는 시작하려는 사용자에게 몇 가지 기본값을 제공하며 다음을 구성한다.

- SDK TracerProvider
- BatchSpanProcessor
- 오픈텔레메트리 컬렉터로 데이터를 보내는 OTLP `SpanExporter`

이 패키지는 대체 배포판을 만드는 데 관심이 있는 사람에게 출발점도 제공한다. 패키지가 구현하는 인터페이스는 다른 코드가 실행되기 전에 애플리케이션을 구성하기 위해 `opentelemetry_distro` 및 `opentelemetry_configurator` 엔트리 포인트를 통해 자동 계측이 불러온다.

오픈텔레메트리에서 오픈텔레메트리 컬렉터로 데이터를 자동으로 내보내기 위해, 패키지를 설치하면 필요한 모든 엔트리 포인트가 설정된다.

```sh
pip install opentelemetry-distro[otlp] opentelemetry-instrumentation
```

내보내지는 데이터를 확인하기 위해 로컬에서 컬렉터를 시작한다. 다음 파일을 작성한다.

```yaml
# /tmp/otel-collector-config.yaml
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
      http:
        endpoint: 0.0.0.0:4318
exporters:
  # NOTE: Prior to v0.86.0 use `logging` instead of `debug`.
  debug:
    verbosity: detailed
service:
  pipelines:
    traces:
      receivers: [otlp]
      exporters: [debug]
```

그런 다음 도커 컨테이너를 시작한다.

```sh
docker run -p 4317:4317 \
    -v /tmp/otel-collector-config.yaml:/etc/otel-collector-config.yaml \
    otel/opentelemetry-collector:latest \
    --config=/etc/otel-collector-config.yaml
```

다음 코드는 구성 없이 스팬을 생성한다.

```python
# no_configuration.py
from opentelemetry import trace

with trace.get_tracer("my.tracer").start_as_current_span("foo"):
    with trace.get_tracer("my.tracer").start_as_current_span("bar"):
        print("baz")
```

마지막으로 자동 계측과 함께 `no_configuration.py`를 실행한다.

```sh
opentelemetry-instrument python no_configuration.py
```

결과 스팬은 컬렉터의 출력에 나타나며 다음과 비슷한 모습이다.

```nocode
Resource labels:
     -> telemetry.sdk.language: STRING(python)
     -> telemetry.sdk.name: STRING(opentelemetry)
     -> telemetry.sdk.version: STRING(1.1.0)
     -> service.name: STRING(unknown_service)
InstrumentationLibrarySpans #0
InstrumentationLibrary __main__
Span #0
    Trace ID       : db3c99e5bfc50ef8be1773c3765e8845
    Parent ID      : 0677126a4d110cb8
    ID             : 3163b3022808ed1b
    Name           : bar
    Kind           : SPAN_KIND_INTERNAL
    Start time     : 2021-05-06 22:54:51.23063 +0000 UTC
    End time       : 2021-05-06 22:54:51.230684 +0000 UTC
    Status code    : STATUS_CODE_UNSET
    Status message :
Span #1
    Trace ID       : db3c99e5bfc50ef8be1773c3765e8845
    Parent ID      :
    ID             : 0677126a4d110cb8
    Name           : foo
    Kind           : SPAN_KIND_INTERNAL
    Start time     : 2021-05-06 22:54:51.230549 +0000 UTC
    End time       : 2021-05-06 22:54:51.230706 +0000 UTC
    Status code    : STATUS_CODE_UNSET
    Status message :
```
