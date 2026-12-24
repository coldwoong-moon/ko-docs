<!-- 원문: https://opentelemetry.io/docs/concepts/instrumentation/libraries/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 라이브러리

오픈텔레메트리는 많은 라이브러리에 대한 [계측 라이브러리][instrumentation libraries]를 제공하며, 이는 보통 라이브러리 훅이나 라이브러리 코드 몽키 패치를 통해 이루어진다.

오픈텔레메트리를 사용한 네이티브 라이브러리 계측은 사용자에게 더 나은 옵저버빌리티와 개발자 경험을 제공하며, 라이브러리가 훅을 노출하고 문서화할 필요를 없앤다. 네이티브 계측이 제공하는 다른 장점은 다음과 같다.

- 사용자 정의 로깅 훅을 일반적이고 사용하기 쉬운 오픈텔레메트리 API로 대체할 수 있으며, 사용자는 오픈텔레메트리만 다루게 된다.
- 라이브러리와 애플리케이션 코드의 트레이스, 로그, 메트릭이 연관되고 일관성을 가진다.
- 공통 컨벤션 덕분에 사용자는 같은 기술 안에서, 그리고 라이브러리와 언어 전반에서 유사하고 일관된 텔레메트리를 얻을 수 있다.
- 잘 문서화된 다양한 오픈텔레메트리 확장 지점을 사용하여 여러 소비 시나리오에 맞게 텔레메트리 시그널을 세밀하게 조정(필터링, 처리, 집계)할 수 있다.

![네이티브 계측과 계측 라이브러리 비교](../../../../opentelemetry/concepts/instrumentation/native-vs-libraries.svg)

## 시맨틱 컨벤션 {#시맨틱-컨벤션}

[시맨틱 컨벤션](https://opentelemetry.io/docs/specs/semconv/general/trace/)은 웹 프레임워크, RPC 클라이언트, 데이터베이스, 메시징 클라이언트, 인프라 등이 생성하는 스팬에 어떤 정보가 포함되는지에 대한 주된 기준이다. 컨벤션은 계측을 일관되게 만든다. 텔레메트리를 다루는 사용자는 라이브러리별 세부 사항을 배울 필요가 없고, 옵저버빌리티 벤더는 데이터베이스나 메시징 시스템 같은 다양한 기술에 대한 경험을 구축할 수 있다. 라이브러리가 컨벤션을 따르면 사용자의 입력이나 구성 없이도 많은 시나리오를 활성화할 수 있다.

시맨틱 컨벤션은 항상 발전하고 있으며 새로운 컨벤션이 계속 추가된다. 라이브러리에 맞는 컨벤션이 없다면 [추가하는 것](https://github.com/open-telemetry/semantic-conventions/issues)을 고려한다. 스팬 이름에 특히 주의한다. 의미 있는 이름을 사용하도록 노력하고, 정의할 때 카디널리티를 고려한다. 또한 사용 중인 시맨틱 컨벤션의 버전을 기록하는 데 사용할 수 있는 [`schema_url`](https://opentelemetry.io/docs/specs/otel/schemas/#schema-url) 속성을 설정한다.

피드백이 있거나 새 컨벤션을 추가하고 싶다면 [Instrumentation Slack](https://cloud-native.slack.com/archives/C01QZFGMLQ7)에 참여하거나 [명세 저장소](https://github.com/open-telemetry/opentelemetry-specification)에 이슈나 풀 리퀘스트를 열어 기여한다.

### 스팬 정의하기 {#스팬-정의하기}

라이브러리 사용자의 관점에서 라이브러리를 생각하고, 사용자가 라이브러리의 동작과 활동에 대해 무엇을 알고 싶어 할지 생각한다. 라이브러리 유지 관리자는 내부 구조를 알지만, 사용자는 라이브러리의 내부 작동보다 자신의 애플리케이션 기능에 더 관심이 있을 가능성이 크다. 라이브러리 사용을 분석하는 데 어떤 정보가 도움이 될지 생각한 다음, 그 데이터를 모델링하는 적절한 방법을 생각한다. 고려할 몇 가지 측면은 다음과 같다.

- 스팬과 스팬 계층 구조
- 집계된 메트릭의 대안으로서 스팬의 숫자 속성
- 스팬 이벤트
- 집계된 메트릭

예를 들어 라이브러리가 데이터베이스에 요청을 보낸다면, 데이터베이스에 대한 논리적 요청에 대해서만 스팬을 생성한다. 네트워크를 통한 물리적 요청은 그 기능을 구현하는 라이브러리 안에서 계측해야 한다. 객체/데이터 직렬화 같은 다른 활동은 추가 스팬보다는 스팬 이벤트로 담는 것이 좋다.

스팬 속성을 설정할 때는 시맨틱 컨벤션을 따른다.

## 계측하지 말아야 할 때 {#계측하지-말아야-할-때}

일부 라이브러리는 네트워크 호출을 감싸는 얇은 클라이언트이다. 기반이 되는 RPC 클라이언트에 대한 계측 라이브러리가 오픈텔레메트리에 있을 가능성이 크다. 기존 라이브러리를 찾으려면 [레지스트리](https://opentelemetry.io/ecosystem/registry/)를 확인한다. 라이브러리가 있다면 래퍼 라이브러리를 계측할 필요가 없을 수 있다.

일반적인 지침으로, 라이브러리는 자체 수준에서만 계측한다. 다음 경우에 모두 해당하면 계측하지 않는다.

- 라이브러리가 문서화되었거나 자명한 API 위의 얇은 프록시이다.
- 오픈텔레메트리에 기반 네트워크 호출에 대한 계측이 있다.
- 텔레메트리를 보강하기 위해 라이브러리가 따라야 할 컨벤션이 없다.

확신이 없으면 계측하지 않는다. 계측하지 않기로 선택하더라도, 내부 RPC 클라이언트 인스턴스에 대한 오픈텔레메트리 핸들러를 구성할 방법을 제공하는 것은 여전히 유용할 수 있다. 완전 자동 계측을 지원하지 않는 언어에서는 필수적이며, 다른 언어에서도 유용하다.

이 문서의 나머지 부분은 애플리케이션에서 무엇을 어떻게 계측할지에 대한 지침을 제공한다.

## 오픈텔레메트리 API {#오픈텔레메트리-api}

애플리케이션을 계측할 때 첫 번째 단계는 오픈텔레메트리 API 패키지를 의존성으로 포함하는 것이다.

오픈텔레메트리에는 API와 SDK라는 [두 가지 주요 모듈](https://opentelemetry.io/docs/specs/otel/overview/)이 있다. 오픈텔레메트리 API는 추상화와 동작하지 않는 구현의 모음이다. 애플리케이션이 오픈텔레메트리 SDK를 가져오지 않는 한, 계측은 아무 일도 하지 않으며 애플리케이션 성능에 영향을 주지 않는다.

### 라이브러리는 오픈텔레메트리 API만 사용해야 한다 {#라이브러리는-오픈텔레메트리-api만-사용해야-한다}

새로운 의존성을 추가하는 것이 걱정된다면, 의존성 충돌을 최소화하는 방법을 결정하는 데 도움이 되는 몇 가지 고려 사항이 있다.

- 오픈텔레메트리 트레이스 API는 2021년 초에 안정화되었다. [유의적 버전 2.0](https://opentelemetry.io/docs/specs/otel/versioning-and-stability/)을 따른다.
- 가장 이른 안정 버전의 오픈텔레메트리 API(1.0.\*)를 사용하고, 새 기능을 사용해야 하는 경우가 아니면 업데이트하지 않는다.
- 계측이 안정화되는 동안에는 별도의 패키지로 배포하는 것을 고려하여, 사용하지 않는 사용자에게 문제가 생기지 않게 한다. 자신의 저장소에 보관하거나 [오픈텔레메트리에 추가](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0155-external-modules.md#contrib-components)하여 다른 계측 라이브러리와 함께 배포되게 할 수 있다.
- 시맨틱 컨벤션은 [안정적이지만 발전할 수 있다](https://opentelemetry.io/docs/specs/otel/versioning-and-stability/#semantic-conventions-stability). 이로 인해 기능상의 문제가 생기지는 않지만, 가끔 계측을 업데이트해야 할 수 있다. 미리 보기 플러그인이나 오픈텔레메트리 contrib 저장소에 두면 사용자에게 호환성이 깨지는 변경 없이 컨벤션을 최신 상태로 유지하는 데 도움이 될 수 있다.

    [stable, but subject to evolution]: https://opentelemetry.io/docs/specs/otel/versioning-and-stability/#semantic-conventions-stability

### 트레이서 가져오기 {#트레이서-가져오기}

모든 애플리케이션 구성은 트레이서 API를 통해 라이브러리로부터 숨겨진다. 라이브러리는 의존성 주입과 쉬운 테스트를 위해 애플리케이션이 `TracerProvider` 인스턴스를 전달하도록 허용하거나, [전역 `TracerProvider`](https://opentelemetry.io/docs/specs/otel/trace/api/#get-a-tracer)에서 가져올 수 있다. 오픈텔레메트리 언어 구현은 각 프로그래밍 언어에서 관용적인 방식에 따라, 인스턴스를 전달하는 것과 전역에 접근하는 것에 대한 선호가 다를 수 있다.

트레이서를 얻을 때 라이브러리(또는 트레이싱 플러그인)의 이름과 버전을 제공한다. 이 정보는 텔레메트리에 표시되며, 사용자가 텔레메트리를 처리하고 필터링하고, 어디에서 왔는지 이해하고, 계측 문제를 디버깅하거나 보고하는 데 도움이 된다.

## 무엇을 계측할까 {#무엇을-계측할까}

### 공개 API {#공개-api}

공개 API는 트레이싱하기 좋은 대상이다. 공개 API 호출에 대해 생성된 스팬을 통해 사용자는 텔레메트리를 애플리케이션 코드에 대응시키고, 라이브러리 호출의 소요 시간과 결과를 이해할 수 있다. 추적할 호출은 다음과 같다.

- 내부적으로 네트워크 호출을 하는 공개 메서드, 또는 상당한 시간이 걸리고 실패할 수 있는 로컬 작업(예: I/O)
- 요청이나 메시지를 처리하는 핸들러

#### 계측 예시 {#계측-예시}

다음 예시는 Java 애플리케이션을 계측하는 방법을 보여준다.

```java
private static Tracer tracer =  getTracer(TracerProvider.noop());

public static void setTracerProvider(TracerProvider tracerProvider) {
    tracer = getTracer(tracerProvider);
}

private static Tracer getTracer(TracerProvider tracerProvider) {
    return tracerProvider.getTracer("demo-db-client", "0.1.0-beta1");
}

private Response selectWithTracing(Query query) {
    // check out conventions for guidance on span names and attributes
    Span span = tracer.spanBuilder(String.format("SELECT %s.%s", dbName, collectionName))
            .setSpanKind(SpanKind.CLIENT)
            .setAttribute("db.name", dbName)
            ...
            .startSpan();

    // makes span active and allows correlating logs and nest spans
    try (Scope unused = span.makeCurrent()) {
        Response response = query.runWithRetries();
        if (response.isSuccessful()) {
            span.setStatus(StatusCode.OK);
        }

        if (span.isRecording()) {
           // populate response attributes for response codes and other information
        }
    } catch (Exception e) {
        span.recordException(e);
        span.setStatus(StatusCode.ERROR, e.getClass().getSimpleName());
        throw e;
    } finally {
        span.end();
    }
}
```

컨벤션에 따라 속성을 채운다. 적용할 수 있는 컨벤션이 없다면 [일반 컨벤션](https://opentelemetry.io/docs/specs/semconv/general/attributes/)을 참고한다.

### 중첩된 네트워크 스팬과 기타 스팬 {#중첩된-네트워크-스팬과-기타-스팬}

네트워크 호출은 보통 해당 클라이언트 구현을 통해 오픈텔레메트리 자동 계측으로 추적된다.

![Jaeger UI의 중첩된 데이터베이스 및 HTTP 스팬](../../../../opentelemetry/concepts/instrumentation/nested-spans.svg)

오픈텔레메트리가 사용 중인 네트워크 클라이언트의 트레이싱을 지원하지 않는다면, 최선의 조치를 결정하는 데 도움이 되는 몇 가지 고려 사항이 있다.

- 네트워크 호출을 추적하면 사용자의 옵저버빌리티나 사용자를 지원하는 능력이 향상되는가?
- 라이브러리가 공개되고 문서화된 RPC API 위의 래퍼인가? 문제가 생기면 사용자가 기반 서비스의 지원을 받아야 하는가?
    - 라이브러리를 계측하고 개별 네트워크 시도를 반드시 추적한다.
- 그 호출을 스팬으로 추적하면 매우 장황해지는가? 또는 성능에 눈에 띄는 영향을 주는가?
    - 상세 수준을 지정한 로그나 스팬 이벤트를 사용한다. 로그는 부모(공개 API 호출)와 연관 지을 수 있고, 스팬 이벤트는 공개 API 스팬에 설정해야 한다.
    - (고유한 트레이스 컨텍스트를 전달하고 전파하기 위해) 반드시 스팬이어야 한다면, 구성 옵션 뒤에 두고 기본적으로 비활성화한다.

오픈텔레메트리가 이미 네트워크 호출의 트레이싱을 지원한다면, 아마 이를 중복하고 싶지 않을 것이다. 몇 가지 예외가 있을 수 있다.

- 자동 계측을 사용하지 않는 사용자를 지원하기 위한 경우. 자동 계측은 특정 환경에서 작동하지 않거나 사용자가 몽키 패치를 우려할 수 있다.
- 기반 서비스와의 사용자 정의 또는 레거시 연관 및 컨텍스트 전파 프로토콜을 활성화하기 위한 경우
- 자동 계측이 다루지 않는 필수적인 라이브러리별 또는 서비스별 정보로 RPC 스팬을 보강하는 경우

중복을 피하기 위한 일반적인 해결책을 만드는 중이다.

### 이벤트 {#이벤트}

트레이스는 앱이 내보낼 수 있는 시그널의 한 종류이다. 이벤트(또는 로그)와 트레이스는 서로 중복되는 것이 아니라 보완한다. 일정 수준의 상세함이 필요한 것이 있을 때는 트레이스보다 로그가 더 나은 선택이다.

앱이 로깅이나 비슷한 모듈을 사용한다면, 로깅 모듈에 이미 오픈텔레메트리 통합이 있을 수 있다. 확인하려면 [레지스트리](https://opentelemetry.io/ecosystem/registry/)를 참고한다. 통합은 보통 모든 로그에 활성 트레이스 컨텍스트를 기록하므로 사용자가 로그를 연관 지을 수 있다.

언어와 생태계에 공통 로깅 지원이 없다면 [스팬 이벤트][span events]를 사용하여 추가적인 앱 세부 정보를 공유한다. 속성도 추가하고 싶다면 이벤트가 더 편리할 수 있다.

경험상 장황한 데이터에는 스팬 대신 이벤트나 로그를 사용한다. 이벤트는 항상 계측이 생성한 스팬 인스턴스에 첨부한다. 활성 스팬이 무엇을 가리키는지 제어할 수 없으므로, 가능하면 활성 스팬은 사용하지 않는다.

## 컨텍스트 전파 {#컨텍스트-전파}

### 컨텍스트 추출하기 {#컨텍스트-추출하기}

웹 프레임워크나 메시징 컨슈머처럼 업스트림 호출을 받는 라이브러리나 서비스를 개발한다면, 들어오는 요청이나 메시지에서 컨텍스트를 추출한다. 오픈텔레메트리는 특정 전파 표준을 숨기고 네트워크에서 트레이스 `Context`를 읽는 `Propagator` API를 제공한다. 단일 응답의 경우 네트워크에는 컨텍스트가 하나뿐이며, 이것이 라이브러리가 생성하는 새 스팬의 부모가 된다.

스팬을 생성한 후에는 스팬을 활성화하여 새 트레이스 컨텍스트를 애플리케이션 코드(콜백이나 핸들러)에 전달한다. 가능하면 명시적으로 한다. 다음 Java 예시는 트레이스 컨텍스트를 추가하고 스팬을 활성화하는 방법을 보여준다. 더 많은 예시는 [Java에서의 컨텍스트 추출](https://opentelemetry.io/docs/languages/java/api/#contextpropagators)을 참고한다.

```java
// extract the context
Context extractedContext = propagator.extract(Context.current(), httpExchange, getter);
Span span = tracer.spanBuilder("receive")
            .setSpanKind(SpanKind.SERVER)
            .setParent(extractedContext)
            .startSpan();

// make span active so any nested telemetry is correlated
try (Scope unused = span.makeCurrent()) {
  userCode();
} catch (Exception e) {
  span.recordException(e);
  span.setStatus(StatusCode.ERROR);
  throw e;
} finally {
  span.end();
}
```

메시징 시스템의 경우 한 번에 둘 이상의 메시지를 받을 수 있다. 받은 메시지는 생성하는 스팬의 링크가 된다. 자세한 내용은 [메시징 컨벤션](https://opentelemetry.io/docs/specs/semconv/messaging/messaging-spans/)을 참고한다.

### 컨텍스트 주입하기 {#컨텍스트-주입하기}

아웃바운드 호출을 할 때는 보통 다운스트림 서비스로 컨텍스트를 전파하려고 한다. 이 경우 나가는 호출을 추적하는 새 스팬을 생성하고 `Propagator` API를 사용하여 메시지에 컨텍스트를 주입한다. 비동기 처리를 위한 메시지를 생성할 때처럼 컨텍스트를 주입하고 싶은 다른 경우도 있을 수 있다. 다음 Java 예시는 컨텍스트를 전파하는 방법을 보여준다. 더 많은 예시는 [Java에서의 컨텍스트 주입](https://opentelemetry.io/docs/languages/java/instrumentation/#context-propagation)을 참고한다.

```java
Span span = tracer.spanBuilder("send")
            .setSpanKind(SpanKind.CLIENT)
            .startSpan();

// make span active so any nested telemetry is correlated
// even network calls might have nested layers of spans, logs or events
try (Scope unused = span.makeCurrent()) {
  // inject the context
  propagator.inject(Context.current(), transportLayer, setter);
  send();
} catch (Exception e) {
  span.recordException(e);
  span.setStatus(StatusCode.ERROR);
  throw e;
} finally {
  span.end();
}
```

컨텍스트를 전파할 필요가 없는 몇 가지 예외가 있을 수 있다.

- 다운스트림 서비스가 메타데이터를 지원하지 않거나 알 수 없는 필드를 금지한다.
- 다운스트림 서비스가 연관 프로토콜을 정의하지 않는다. 향후 버전에서 컨텍스트 전파 지원을 추가하는 것을 고려한다.
- 다운스트림 서비스가 사용자 정의 연관 프로토콜을 지원한다.
    - 사용자 정의 전파자로 최선을 다한다. 호환된다면 오픈텔레메트리 트레이스 컨텍스트를 사용하고, 그렇지 않으면 사용자 정의 연관 ID를 생성하여 스팬에 기록한다.

### 프로세스 내 {#프로세스-내}

- 스팬을 활성 또는 현재 스팬으로 만든다. 그러면 스팬을 로그 및 중첩된 자동 계측과 연관 지을 수 있다.
- 라이브러리에 컨텍스트라는 개념이 있다면, 활성 스팬 외에 선택적인 명시적 트레이스 컨텍스트 전파를 지원한다.
    - 라이브러리가 생성한 스팬(트레이스 컨텍스트)을 컨텍스트에 명시적으로 넣고, 접근 방법을 문서화한다.
    - 사용자가 자신의 컨텍스트에 트레이스 컨텍스트를 전달할 수 있게 한다.
- 라이브러리 안에서는 트레이스 컨텍스트를 명시적으로 전파한다. 활성 스팬은 콜백 중에 바뀔 수 있다.
    - 공개 API 표면에서 가능한 한 빨리 사용자의 활성 컨텍스트를 수집하고, 이를 스팬의 부모 컨텍스트로 사용한다.
    - 컨텍스트를 전달하고, 명시적으로 전파된 인스턴스에 속성, 예외, 이벤트를 기록한다.
    - 스레드를 명시적으로 시작하거나, 백그라운드 처리를 하거나, 언어의 비동기 컨텍스트 흐름 제한으로 인해 깨질 수 있는 다른 작업을 한다면 이는 필수적이다.

## 추가 고려 사항 {#추가-고려-사항}

### 계측 레지스트리 {#계측-레지스트리}

사용자가 찾을 수 있도록 계측 라이브러리를 [오픈텔레메트리 레지스트리](https://opentelemetry.io/ecosystem/registry/)에 추가한다.

### 성능 {#성능}

애플리케이션에 SDK가 없을 때 오픈텔레메트리 API는 아무 동작도 하지 않으며 성능이 매우 좋다. 오픈텔레메트리 SDK가 구성되면 [제한된 리소스를 소비한다](https://opentelemetry.io/docs/specs/otel/performance/).

실제 애플리케이션, 특히 대규모 애플리케이션에는 헤드 기반 샘플링이 구성된 경우가 많다. 샘플링에서 제외된 스팬은 비용이 적으며, 스팬이 기록 중인지 확인하여 속성을 채우는 동안 추가 할당과 잠재적으로 비용이 큰 계산을 피할 수 있다. 다음 Java 예시는 샘플링을 위한 속성을 제공하고 스팬 기록 여부를 확인하는 방법을 보여준다.

```java
// some attributes are important for sampling, they should be provided at creation time
Span span = tracer.spanBuilder(String.format("SELECT %s.%s", dbName, collectionName))
        .setSpanKind(SpanKind.CLIENT)
        .setAttribute("db.name", dbName)
        ...
        .startSpan();

// other attributes, especially those that are expensive to calculate
// should be added if span is recording
if (span.isRecording()) {
    span.setAttribute("db.statement", sanitize(query.statement()))
}
```

### 오류 처리 {#오류-처리}

오픈텔레메트리 API는 잘못된 인자에 실패하지 않고, 절대 예외를 던지지 않으며, 예외를 삼킨다. 즉 [런타임에 관대하다](https://opentelemetry.io/docs/specs/otel/error-handling/#basic-error-handling-principles). 이렇게 하면 계측 문제가 애플리케이션 로직에 영향을 주지 않는다. 오픈텔레메트리가 런타임에 숨기는 문제를 알아차리려면 계측을 테스트한다.

### 테스트 {#테스트}

오픈텔레메트리에는 다양한 자동 계측이 있으므로, 들어오는 요청, 나가는 요청, 로그 등 다른 텔레메트리와 계측이 어떻게 상호작용하는지 시험해 본다. 계측을 시험할 때는 널리 쓰이는 프레임워크와 라이브러리를 사용하고 모든 트레이싱이 활성화된 일반적인 애플리케이션을 사용한다. 자신의 라이브러리와 비슷한 라이브러리가 어떻게 표시되는지 확인한다.

단위 테스트에는 해당 언어의 오픈텔레메트리 SDK가 제공하는 인메모리 익스포터나 그에 상응하는 테스트 유틸리티를 우선 사용한다. 인메모리 익스포터는 프로세스 안에서 텔레메트리를 수집하므로, 외부 백엔드를 실행하지 않고도 테스트가 내보낸 스팬, 메트릭, 로그를 검사할 수 있다. SDK가 이를 제공하지 않으면 모의 또는 가짜 익스포터나 프로세서를 사용한다.

다음 Java 예시는 `opentelemetry-sdk-testing` 아티팩트의 [`InMemorySpanExporter`][java-in-memory-span-exporter]를 사용한다.

```java
@Test
public void checkInstrumentation() {
  InMemorySpanExporter exporter = InMemorySpanExporter.create();

  Tracer tracer = OpenTelemetrySdk.builder()
           .setTracerProvider(SdkTracerProvider.builder()
              .addSpanProcessor(SimpleSpanProcessor.create(exporter)).build()).build()
           .getTracer("test");
  // run test ...

  validateSpans(exporter.getFinishedSpanItems());
}
```

[instrumentation libraries]: https://opentelemetry.io/docs/specs/otel/overview/#instrumentation-libraries
[java-in-memory-span-exporter]: https://www.javadoc.io/doc/io.opentelemetry/opentelemetry-sdk-testing/latest/io/opentelemetry/sdk/testing/exporter/InMemorySpanExporter.html
[span events]: https://opentelemetry.io/docs/specs/otel/trace/api/#add-events
