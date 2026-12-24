<!-- 원문: https://opentelemetry.io/docs/languages/python/instrumentation/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 계측

[계측](../../concepts/instrumentation/index.md)은 앱에 옵저버빌리티(observability)
코드를 직접 추가하는 행위를 의미한다.

앱을 계측하려면 해당 언어의 오픈텔레메트리(OpenTelemetry) SDK를 사용해야 한다.
그런 다음 SDK로 오픈텔레메트리를 초기화하고, API로 코드를 계측한다. 그러면
앱뿐만 아니라 설치한 라이브러리 중 계측 기능이 포함된 라이브러리에서도
텔레메트리를 내보낸다.

라이브러리를 계측하려면 해당 언어의 오픈텔레메트리 API 패키지만 설치한다.
라이브러리는 자체적으로 텔레메트리를 내보내지 않는다. 오픈텔레메트리 SDK를
사용하는 앱의 일부일 때만 텔레메트리를 내보낸다. 라이브러리를 계측하는 방법에
대한 자세한 내용은 [라이브러리](../../concepts/instrumentation/libraries.md)를
참고한다.

오픈텔레메트리 API와 SDK에 대한 자세한 내용은 [명세](https://opentelemetry.io/docs/specs/otel/)를
참고한다.

## 설정 {#설정}

먼저 API와 SDK 패키지가 있는지 확인한다.

```shell
pip install opentelemetry-api
pip install opentelemetry-sdk
```

## 트레이스 {#트레이스}

### 트레이서 얻기 {#트레이서-얻기}

트레이싱을 시작하려면 [`TracerProvider`](../../concepts/signals/traces.md#tracer-provider)를 초기화하고, 선택적으로 이를 전역 기본값으로 설정해야 한다.

```python
from opentelemetry import trace
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import (
    BatchSpanProcessor,
    ConsoleSpanExporter,
)

provider = TracerProvider()
processor = BatchSpanProcessor(ConsoleSpanExporter())
provider.add_span_processor(processor)

# Sets the global default tracer provider
trace.set_tracer_provider(provider)

# Creates a tracer from the global tracer provider
tracer = trace.get_tracer("my.tracer.name")
```

### 스팬 생성하기 {#스팬-생성하기}

[스팬](../../concepts/signals/traces.md#spans)을 생성할 때는 보통 현재 스팬으로 시작되기를 원한다.

```python
def do_work():
    with tracer.start_as_current_span("span-name") as span:
        # do some work that 'span' will track
        print("doing some work...")
        # When the 'with' block goes out of scope, 'span' is closed for you
```

`start_span`을 사용하여 현재 스팬으로 만들지 않고 스팬을 생성할 수도 있다. 이는 보통 동시 작업이나 비동기 작업을 추적하기 위해 사용한다.

### 중첩된 스팬 생성하기 {#중첩된-스팬-생성하기}

다른 작업의 일부로 추적하고 싶은 별개의 하위 작업이 있다면, 그 관계를 나타내는 [스팬](../../concepts/signals/traces.md#spans)을 생성할 수 있다.

```python
def do_work():
    with tracer.start_as_current_span("parent") as parent:
        # do some work that 'parent' tracks
        print("doing some work...")
        # Create a nested span to track nested work
        with tracer.start_as_current_span("child") as child:
            # do some work that 'child' tracks
            print("doing some nested work...")
            # the nested span is closed when it's out of scope

        # This span is also closed when it goes out of scope
```

트레이스 시각화 도구에서 스팬을 보면 `child`는 `parent` 아래의 중첩된 스팬으로 추적된다.

### 데코레이터로 스팬 생성하기 {#데코레이터로-스팬-생성하기}

단일 [스팬](../../concepts/signals/traces.md#spans)이 전체 함수의 실행을 추적하는 것은 흔한 일이다. 이 경우 코드를 줄이기 위해 사용할 수 있는 데코레이터가 있다.

```python
@tracer.start_as_current_span("do_work")
def do_work():
    print("doing some work...")
```

데코레이터를 사용하는 것은 `do_work()` 안에서 스팬을 생성하고 `do_work()`가 끝날 때 종료하는 것과 같다.

데코레이터를 사용하려면 함수 선언에서 전역으로 사용할 수 있는 `tracer` 인스턴스가 있어야 한다.

### 현재 스팬 가져오기 {#현재-스팬-가져오기}

특정 시점의 현재 [스팬](../../concepts/signals/traces.md#spans)에 접근하여 더 많은 정보로 보강하는 것이 도움이 될 때가 있다.

```python
from opentelemetry import trace

current_span = trace.get_current_span()
# enrich 'current_span' with some information
```

### 스팬에 속성 추가하기 {#스팬에-속성-추가하기}

[속성](../../concepts/signals/traces.md#attributes)을 사용하면 [스팬](../../concepts/signals/traces.md#spans)에 키/값 쌍을 첨부하여, 추적 중인 현재 작업에 대한 더 많은 정보를 담을 수 있다.

```python
from opentelemetry import trace

current_span = trace.get_current_span()

current_span.set_attribute("operation.value", 1)
current_span.set_attribute("operation.name", "Saying hello!")
current_span.set_attribute("operation.other-stuff", [1, 2, 3])
```

### 시맨틱 속성 추가하기 {#시맨틱-속성-추가하기}

[시맨틱 속성](https://opentelemetry.io/docs/specs/semconv/general/trace/)은 일반적인 종류의 데이터에 대한 잘 알려진 명명 규칙으로 미리 정의된 [속성](../../concepts/signals/traces.md#attributes)이다. 시맨틱 속성을 사용하면 시스템 전반에서 이러한 종류의 정보를 정규화할 수 있다.

Python에서 시맨틱 속성을 사용하려면 시맨틱 컨벤션 패키지가 있는지 확인한다.

```shell
pip install opentelemetry-semantic-conventions
```

그런 다음 코드에서 사용할 수 있다.

```python
from opentelemetry import trace
from opentelemetry.semconv.trace import SpanAttributes

// ...

current_span = trace.get_current_span()
current_span.set_attribute(SpanAttributes.HTTP_METHOD, "GET")
current_span.set_attribute(SpanAttributes.HTTP_URL, "https://opentelemetry.io/")
```

### 이벤트 추가하기 {#이벤트-추가하기}

[이벤트](../../concepts/signals/traces.md#span-events)는 [스팬](../../concepts/signals/traces.md#spans)의 수명 동안 "무언가 일어나고 있음"을 나타내는, 사람이 읽을 수 있는 스팬의 메시지이다. 원시적인 로그라고 생각할 수 있다.

```python
from opentelemetry import trace

current_span = trace.get_current_span()

current_span.add_event("Gonna try it!")

# Do the thing

current_span.add_event("Did it!")
```

### 링크 추가하기 {#링크-추가하기}

[스팬](../../concepts/signals/traces.md#spans)은 다른 스팬과 인과적으로 연결하는 스팬 [링크](../../concepts/signals/traces.md#span-links)를 0개 이상 가지고 생성될 수 있다. 링크를 생성하려면 스팬 컨텍스트가 필요하다.

```python
from opentelemetry import trace

tracer = trace.get_tracer(__name__)

with tracer.start_as_current_span("span-1"):
    # Do something that 'span-1' tracks.
    ctx = trace.get_current_span().get_span_context()
    link_from_span_1 = trace.Link(ctx)

with tracer.start_as_current_span("span-2", links=[link_from_span_1]):
    # Do something that 'span-2' tracks.
    # The link in 'span-2' is causally associated it with the 'span-1',
    # but it is not a child span.
    pass
```

### 스팬 상태 설정하기 {#스팬-상태-설정하기}

[스팬](../../concepts/signals/traces.md#spans)에
[상태](../../concepts/signals/traces.md#span-status)를 설정할 수 있으며,
일반적으로 스팬이 성공적으로 완료되지 않았음을 나타내는 `Error`를 지정하는 데
사용한다. 기본적으로 모든 스팬의 상태는 `Unset`이며, 이는 오류 없이 완료되었음을
의미한다. `Ok` 상태는 기본값인 `Unset`(즉, "오류 없음")을 유지하는 대신 스팬이
성공했음을 명시적으로 표시해야 할 때 사용한다.

상태는 스팬이 종료되기 전 언제든지 설정할 수 있다.

```python
from opentelemetry import trace
from opentelemetry.trace import Status, StatusCode

current_span = trace.get_current_span()

try:
    # something that might fail
except:
    current_span.set_status(Status(StatusCode.ERROR))
```

### 스팬에 예외 기록하기 {#스팬에-예외-기록하기}

예외가 발생할 때 기록하는 것이 좋다. 이를 [스팬 상태](#set-span-status) 설정과 함께 하는 것을 권장한다.

```python
from opentelemetry import trace
from opentelemetry.trace import Status, StatusCode

current_span = trace.get_current_span()

try:
    # something that might fail

# Consider catching a more specific exception in your code
except Exception as ex:
    current_span.set_status(Status(StatusCode.ERROR))
    current_span.record_exception(ex)
```

### 기본 전파 형식 변경하기 {#기본-전파-형식-변경하기}

기본적으로 OpenTelemetry Python은 다음 전파 형식을 사용한다.

- W3C 트레이스 컨텍스트
- W3C 배기지

기본값을 변경해야 한다면 환경 변수나 코드에서 변경할 수 있다.

#### 환경 변수 사용하기 {#환경-변수-사용하기}

쉼표로 구분된 목록으로 `OTEL_PROPAGATORS` 환경 변수를 설정할 수 있다. 허용되는 값은 다음과 같다.

- `"tracecontext"`: W3C 트레이스 컨텍스트
- `"baggage"`: W3C 배기지
- `"b3"`: B3 Single
- `"b3multi"`: B3 Multi
- `"jaeger"`: Jaeger
- `"xray"`: AWS X-Ray(서드파티)
- `"ottrace"`: OT Trace(서드파티)
- `"none"`: 자동으로 구성된 전파자 없음

기본 구성은 `OTEL_PROPAGATORS="tracecontext,baggage"`와 동일하다.

#### SDK API 사용하기 {#sdk-api-사용하기}

또는 코드에서 형식을 변경할 수 있다.

예를 들어 Zipkin의 B3 전파 형식을 대신 사용해야 한다면 B3 패키지를 설치할 수 있다.

```shell
pip install opentelemetry-propagator-b3
```

그런 다음 트레이싱 초기화 코드에서 B3 전파자를 설정한다.

```python
from opentelemetry.propagate import set_global_textmap
from opentelemetry.propagators.b3 import B3Format

set_global_textmap(B3Format())
```

환경 변수가 코드에서 구성한 내용을 재정의한다는 점에 유의한다.

### 더 읽을거리 {#더-읽을거리}

- [트레이스 개념](../../concepts/signals/traces.md)
- [트레이스 명세](https://opentelemetry.io/docs/specs/otel/overview/#tracing-signal)
- [Python 트레이스 API 문서](https://opentelemetry-python.readthedocs.io/en/latest/api/trace.html)
- [Python 트레이스 SDK 문서](https://opentelemetry-python.readthedocs.io/en/latest/sdk/trace.html)

## 메트릭 {#메트릭}

메트릭 수집을 시작하려면 [`MeterProvider`](https://opentelemetry.io/docs/specs/otel/metrics/api/#meterprovider)를 초기화하고, 선택적으로 이를 전역 기본값으로 설정해야 한다.

```python
from opentelemetry import metrics
from opentelemetry.sdk.metrics import MeterProvider
from opentelemetry.sdk.metrics.export import (
    ConsoleMetricExporter,
    PeriodicExportingMetricReader,
)

metric_reader = PeriodicExportingMetricReader(ConsoleMetricExporter())
provider = MeterProvider(metric_readers=[metric_reader])

# Sets the global default meter provider
metrics.set_meter_provider(provider)

# Creates a meter from the global meter provider
meter = metrics.get_meter("my.meter.name")
```

### 동기 인스트루먼트 생성 및 사용하기 {#동기-인스트루먼트-생성-및-사용하기}

인스트루먼트는 애플리케이션을 측정하는 데 사용된다. [동기 인스트루먼트](https://opentelemetry.io/docs/specs/otel/metrics/api/#synchronous-and-asynchronous-instruments)는 요청을 처리하거나 다른 서비스를 호출할 때처럼 애플리케이션/비즈니스 처리 로직에 인라인으로 사용된다.

먼저 인스트루먼트를 생성한다. 인스트루먼트는 일반적으로 모듈이나 클래스 수준에서 한 번 생성한 다음 비즈니스 로직에 인라인으로 사용한다. 이 예제는 [카운터](https://opentelemetry.io/docs/specs/otel/metrics/api/#counter) 인스트루먼트를 사용하여 완료된 작업 항목의 수를 센다.

```python
work_counter = meter.create_counter(
    "work.counter", unit="1", description="Counts the amount of work done"
)
```

아래 코드는 카운터의 [더하기 연산](https://opentelemetry.io/docs/specs/otel/metrics/api/#add)을 사용하여, 작업 항목의 유형을 속성으로 사용해 개수를 하나 증가시킨다.

```python
def do_work(work_item):
    # count the work being doing
    work_counter.add(1, {"work.type": work_item.work_type})
    print("doing some work...")
```

### 비동기 인스트루먼트 생성 및 사용하기 {#비동기-인스트루먼트-생성-및-사용하기}

[비동기 인스트루먼트](https://opentelemetry.io/docs/specs/otel/metrics/api/#synchronous-and-asynchronous-instruments)는 필요할 때 호출되어 측정하는 콜백 함수를 등록할 방법을 사용자에게 제공한다. 이는 직접 계측할 수 없는 값을 주기적으로 측정하는 데 유용하다. 비동기 인스트루먼트는 메트릭 수집 중에 호출될 콜백 0개 이상으로 생성된다. 각 콜백은 SDK의 옵션을 받고 관측값을 반환한다.

이 예제는 [비동기 게이지](https://opentelemetry.io/docs/specs/otel/metrics/api/#asynchronous-gauge) 인스트루먼트를 사용하여 HTTP 엔드포인트를 스크레이핑해 구성 서버가 제공하는 현재 구성 버전을 보고한다. 먼저 관측값을 만드는 콜백을 작성한다.

```python
from typing import Iterable
from opentelemetry.metrics import CallbackOptions, Observation


def scrape_config_versions(options: CallbackOptions) -> Iterable[Observation]:
    r = requests.get(
        "http://configserver/version_metadata", timeout=options.timeout_millis / 10**3
    )
    for metadata in r.json():
        yield Observation(
            metadata["version_num"], {"config.name": metadata["version_num"]}
        )
```

오픈텔레메트리는 타임아웃이 담긴 옵션을 콜백에 전달한다는 점에 유의한다. 콜백은 무기한 차단되지 않도록 이 타임아웃을 준수해야 한다. 마지막으로 콜백과 함께 인스트루먼트를 생성하여 등록한다.

```python
meter.create_observable_gauge(
    "config.version",
    callbacks=[scrape_config_versions],
    description="The active config version for each configuration",
)
```

### 더 읽을거리 {#더-읽을거리-1}

- [메트릭 개념](../../concepts/signals/metrics.md)
- [메트릭 명세](https://opentelemetry.io/docs/specs/otel/metrics/)
- [Python 메트릭 API 문서](https://opentelemetry-python.readthedocs.io/en/latest/api/metrics.html)
- [Python 메트릭 SDK 문서](https://opentelemetry-python.readthedocs.io/en/latest/sdk/metrics.html)

## 로그 {#로그}

로그 API와 SDK는 현재 개발 중이다. 로그 수집을 시작하려면 [`LoggerProvider`](https://opentelemetry.io/docs/specs/otel/logs/api/#loggerprovider)를 초기화하고, 선택적으로 이를 전역 기본값으로 설정해야 한다. 그런 다음 Python의 내장 logging 모듈을 사용하여 오픈텔레메트리가 처리할 수 있는 로그 레코드를 생성한다.

```python
import logging
from opentelemetry.sdk._logs import LoggerProvider, LoggingHandler
from opentelemetry.sdk._logs.export import BatchLogRecordProcessor, ConsoleLogRecordExporter # ConsoleLogExporter on versions earlier than 1.39.0
from opentelemetry._logs import set_logger_provider

provider = LoggerProvider()
processor = BatchLogRecordProcessor(ConsoleLogRecordExporter())
provider.add_log_record_processor(processor)
# Sets the global default logger provider
set_logger_provider(provider)

handler = LoggingHandler(level=logging.INFO, logger_provider=provider)
logging.basicConfig(handlers=[handler], level=logging.INFO)

logging.getLogger(__name__).info("This is an OpenTelemetry log record!")
```

### 더 읽을거리 {#더-읽을거리-2}

- [로그 개념](../../concepts/signals/logs.md)
- [로그 명세](https://opentelemetry.io/docs/specs/otel/logs/)
- [Python 로그 API 문서](https://opentelemetry-python.readthedocs.io/en/latest/api/logs.html)
- [Python 로그 SDK 문서](https://opentelemetry-python.readthedocs.io/en/latest/sdk/logs.html)

## 시맨틱 컨벤션 안정성 {#시맨틱-컨벤션-안정성}

Python [계측 라이브러리](libraries.md)는 `OTEL_SEMCONV_STABILITY_OPT_IN` 환경 변수를 지원한다. 이를 사용하여 계측이 안정적인 시맨틱 컨벤션을 내보낼지, 이전의 실험적 컨벤션을 내보낼지, 아니면 마이그레이션하는 동안 둘 다 내보낼지 제어한다.

HTTP와 데이터베이스 지원은 OpenTelemetry Python 1.44.0 / 0.65b0부터 사용할 수 있다. 이 변수는 쉼표로 구분된 값의 목록을 받는다.

- `http`: 새로운 안정적인 HTTP 및 네트워킹 컨벤션을 내보내고, 계측이 이전에 내보내던 오래된 실험적 HTTP 및 네트워킹 컨벤션은 더 이상 내보내지 않는다.
- `http/dup`: 이전 HTTP 및 네트워킹 컨벤션과 안정적인 컨벤션을 모두 내보내 원활하게 전환할 수 있게 한다.
- `database`: 새로운 안정적인 데이터베이스 컨벤션을 내보내고, 계측이 이전에 내보내던 오래된 실험적 데이터베이스 컨벤션은 더 이상 내보내지 않는다.
- `database/dup`: 이전 데이터베이스 컨벤션과 안정적인 컨벤션을 모두 내보내 원활하게 전환할 수 있게 한다.
- `gen_ai_latest_experimental`: 이전 GenAI 컨벤션 대신, 계측이 지원하는 최신 실험적 GenAI 컨벤션을 내보낸다.

변수를 설정하지 않으면 계측은 기본적으로 이전의 실험적 컨벤션을 계속 내보낸다. 값과 그 `/dup` 변형이 모두 있으면 `/dup` 변형이 우선한다.

예:

```shell
export OTEL_SEMCONV_STABILITY_OPT_IN=http/dup,database
```

패키지별 세부 정보는 [opentelemetry-python-contrib Read the Docs](https://opentelemetry-python-contrib.readthedocs.io/)에서 개별 계측의 문서를 참고한다.

## 다음 단계 {#다음-단계}

하나 이상의 텔레메트리 백엔드로 [텔레메트리 데이터를 내보내기](exporters.md) 위해 적절한 익스포터도 구성하는 것이 좋다.
