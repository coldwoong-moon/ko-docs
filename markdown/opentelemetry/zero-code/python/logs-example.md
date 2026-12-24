<!-- 원문: https://opentelemetry.io/docs/zero-code/python/logs-example/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 로그 자동 계측 예제

이 페이지는 오픈텔레메트리에서 Python 로그 자동 계측을 사용하는 방법을 보여준다.

트레이스와 메트릭과 달리 이에 상응하는 로그 API는 없다. SDK만 있다. Python에서는 Python `logger` 라이브러리를 사용하고, OTel SDK가 루트 로거에 OTLP 핸들러를 연결하여 Python 로거를 OTLP 로거로 바꾼다. 이를 수행하는 한 가지 방법은 [OpenTelemetry Python 저장소][OpenTelemetry Python repository]의 로그 예제에 문서화되어 있다.

이를 수행하는 또 다른 방법은 Python의 로그 자동 계측 지원을 이용하는 것이다. 아래 예제는 [OpenTelemetry Python 저장소][OpenTelemetry Python repository]의 로그 예제를 기반으로 한다.

> 로그 브리지 API가 있지만, 애플리케이션 개발자가 로그를 생성하는 데 사용하지 않으므로 트레이스 및 메트릭 API와는 다르다. 대신 표준적인 언어별 로깅 라이브러리에 로그 어펜더를 설정하는 데 이 브리지 API를 사용한다. 자세한 내용은 [로그 API](https://opentelemetry.io/docs/specs/otel/logs/api/)를 참고한다.

먼저 예제 디렉터리와 예제 Python 파일을 만든다.

```sh
mkdir python-logs-example
cd python-logs-example
touch example.py
```

`example.py`에 다음 내용을 붙여 넣는다.

```python
import logging

from opentelemetry import trace

tracer = trace.get_tracer_provider().get_tracer(__name__)

# Trace context correlation
with tracer.start_as_current_span("foo"):
    # Do something
    current_span = trace.get_current_span()
    current_span.add_event("This is a span event")
    logging.getLogger().error("This is a log message")
```

[otel-collector-config.yaml](https://github.com/open-telemetry/opentelemetry-python/blob/main/docs/examples/logs/otel-collector-config.yaml) 예제를 열어 복사하고 `python-logs-example/otel-collector-config.yaml`에 저장한다.

## 준비 {#준비}

다음 예제를 실행한다. 이때 가상 환경을 사용하는 것을 권장한다. 다음 명령을 실행하여 로그 자동 계측을 준비한다.

```sh
mkdir python_logs_example
virtualenv python_logs_example
source python_logs_example/bin/activate
```

## 설치 {#설치}

다음 명령은 적절한 패키지를 설치한다. `opentelemetry-distro` 패키지는 자신의 코드를 사용자 정의 계측하기 위한 `opentelemetry-sdk`, 프로그램을 자동으로 계측하는 데 도움이 되는 여러 명령을 제공하는 `opentelemetry-instrumentation` 같은 몇 가지 다른 패키지에 의존한다.

```sh
pip install opentelemetry-distro
pip install opentelemetry-exporter-otlp
pip install opentelemetry-instrumentation-logging
```

이어지는 예제는 계측 결과를 콘솔로 보낸다. 오픈텔레메트리 컬렉터 같은 다른 대상으로 텔레메트리를 보내려면 [오픈텔레메트리 배포판](../../languages/python/distro.md) 설치와 구성에 대해 자세히 알아본다.

> **참고**: `opentelemetry-instrument`를 통해 자동 계측을 사용하려면 환경 변수나 명령줄로 구성해야 한다. 에이전트는 이러한 방법 외에는 수정할 수 없는 텔레메트리 파이프라인을 생성한다. 텔레메트리 파이프라인을 더 많이 사용자 정의해야 한다면, 에이전트를 사용하지 않고 오픈텔레메트리 SDK와 계측 라이브러리를 코드로 가져와 그곳에서 구성해야 한다. 오픈텔레메트리 API를 가져와 자동 계측을 확장할 수도 있다. 자세한 내용은 [API 레퍼런스][API reference]를 참고한다.

## 실행 {#실행}

이 절에서는 자동으로 계측된 로그를 실행하는 과정을 안내한다.

새 터미널 창을 열고 OTel 컬렉터를 시작한다.

```sh
docker run -it --rm -p 4317:4317 -p 4318:4318 \
  -v $(pwd)/otel-collector-config.yaml:/etc/otelcol-config.yml \
  --name otelcol \
  otel/opentelemetry-collector:0.167.0 \
  "--config=/etc/otelcol-config.yml"
```

다른 터미널을 열고 Python 프로그램을 실행한다.

```sh
source python_logs_example/bin/activate

opentelemetry-instrument \
  --traces_exporter console,otlp \
  --metrics_exporter console,otlp \
  --logs_exporter console,otlp \
  --service_name python-logs-example \
  python $(pwd)/example.py
```

> OpenTelemetry Python 1.40.0 이전에는 `export OTEL_PYTHON_LOGGING_AUTO_INSTRUMENTATION_ENABLED=true`로 로그 계측을 활성화해야 했다.

샘플 출력:

```text
...
ScopeSpans #0
ScopeSpans SchemaURL:
InstrumentationScope __main__
Span #0
    Trace ID       : 389d4ac130a390d3d99036f9cd1db75e
    Parent ID      :
    ID             : f318281c4654edc5
    Name           : foo
    Kind           : Internal
    Start time     : 2023-08-18 17:04:05.982564 +0000 UTC
    End time       : 2023-08-18 17:04:05.982667 +0000 UTC
    Status code    : Unset
    Status message :
Events:
SpanEvent #0
     -> Name: This is a span event
     -> Timestamp: 2023-08-18 17:04:05.982586 +0000 UTC

...

ScopeLogs #0
ScopeLogs SchemaURL:
InstrumentationScope opentelemetry.sdk._logs._internal
LogRecord #0
ObservedTimestamp: 1970-01-01 00:00:00 +0000 UTC
Timestamp: 2023-08-18 17:04:05.982605056 +0000 UTC
SeverityText: ERROR
SeverityNumber: Error(17)
Body: Str(This is a log message)
Attributes:
     -> otelSpanID: Str(f318281c4654edc5)
     -> otelTraceID: Str(389d4ac130a390d3d99036f9cd1db75e)
     -> otelTraceSampled: Bool(true)
     -> otelServiceName: Str(python-logs-example)
Trace ID: 389d4ac130a390d3d99036f9cd1db75e
Span ID: f318281c4654edc5
...
```

스팬 이벤트와 로그가 모두 같은 SpanID(`f318281c4654edc5`)를 가진다는 점에 유의한다. 로깅 SDK는 텔레메트리를 연관 짓는 능력을 향상시키기 위해, 기록되는 모든 이벤트에 현재 스팬의 SpanID를 추가한다.

[api reference]: https://opentelemetry-python.readthedocs.io/en/latest/index.html
[OpenTelemetry Python repository]: https://github.com/open-telemetry/opentelemetry-python/tree/main/docs/examples/logs
