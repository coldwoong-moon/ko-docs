<!-- 원문: https://opentelemetry.io/docs/concepts/signals/metrics/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 메트릭

**메트릭** 은 런타임에 수집된 서비스의 **측정값** 이다. 측정값을 수집하는 순간을 **메트릭 이벤트** 라고 하며, 측정값 자체뿐 아니라 수집된 시각과 관련 메타데이터로 구성된다.

애플리케이션 메트릭과 요청 메트릭은 가용성과 성능의 중요한 지표이다. 사용자 정의 메트릭은 가용성 지표가 사용자 경험이나 비즈니스에 미치는 영향에 대한 통찰을 제공할 수 있다. 수집된 데이터는 장애를 알리거나, 수요가 많을 때 배포를 자동으로 확장하는 스케줄링 결정을 내리는 데 사용할 수 있다.

오픈텔레메트리의 메트릭이 어떻게 작동하는지 이해하기 위해, 코드를 계측하는 데 관여하는 컴포넌트 목록을 살펴보자.

## 미터 프로바이더 {#미터-프로바이더}

미터 프로바이더(`MeterProvider`라고도 한다)는 `Meter`의 팩토리이다. 대부분의 애플리케이션에서 미터 프로바이더는 한 번 초기화되며, 그 수명 주기는 애플리케이션의 수명 주기와 일치한다. 미터 프로바이더 초기화에는 리소스와 익스포터 초기화도 포함된다. 이는 보통 오픈텔레메트리로 측정하는 첫 단계이다. 일부 언어 SDK에서는 전역 미터 프로바이더가 이미 초기화되어 있다.

## 미터 {#미터}

미터는 런타임에 서비스에 대한 측정값을 수집하는 [메트릭 인스트루먼트](#metric-instruments)를 생성한다. 미터는 미터 프로바이더에서 생성된다.

## 메트릭 익스포터 {#메트릭-익스포터}

메트릭 익스포터는 메트릭 데이터를 소비자에게 보낸다. 이 소비자는 개발 중 디버깅을 위한 표준 출력, 오픈텔레메트리 컬렉터, 또는 원하는 오픈소스나 벤더 백엔드일 수 있다.

## 메트릭 인스트루먼트 {#메트릭-인스트루먼트}

오픈텔레메트리에서 측정값은 **메트릭 인스트루먼트** 로 수집된다. 메트릭 인스트루먼트는 다음으로 정의된다.

- 이름
- 종류
- 단위(선택 사항)
- 설명(선택 사항)

이름, 단위, 설명은 개발자가 선택하거나, 요청 메트릭과 프로세스 메트릭처럼 일반적인 것은 [시맨틱 컨벤션](https://opentelemetry.io/docs/specs/semconv/general/metrics/)을 통해 정의된다.

인스트루먼트 종류는 다음 중 하나이다.

- **카운터(Counter)**: 시간이 지남에 따라 누적되는 값이다. 자동차의 주행 거리계처럼 증가하기만 한다고 생각할 수 있다.
- **비동기 카운터(Asynchronous Counter)**: **카운터** 와 같지만 내보낼 때마다 한 번씩 수집된다. 연속적인 증가분에는 접근할 수 없고 집계된 값에만 접근할 수 있을 때 사용할 수 있다.
- **업다운 카운터(UpDownCounter)**: 시간이 지남에 따라 누적되지만 다시 감소할 수도 있는 값이다. 예를 들어 대기열 길이는 대기열의 작업 항목 수에 따라 증가하거나 감소한다.
- **비동기 업다운 카운터(Asynchronous UpDownCounter)**: **업다운 카운터** 와 같지만 내보낼 때마다 한 번씩 수집된다. 연속적인 변화에는 접근할 수 없고 집계된 값(예: 현재 대기열 크기)에만 접근할 수 있을 때 사용할 수 있다.
- **게이지(Gauge)**: 읽는 시점의 현재 값을 측정한다. 예를 들면 차량의 연료계가 있다. 게이지는 동기식이다.
- **비동기 게이지(Asynchronous Gauge)**: **게이지** 와 같지만 내보낼 때마다 한 번씩 수집된다. 연속적인 변화에는 접근할 수 없고 집계된 값에만 접근할 수 있을 때 사용할 수 있다.
- **히스토그램(Histogram)**: 요청 지연 시간과 같은 값을 클라이언트 측에서 집계한 것이다. 값의 통계에 관심이 있다면 히스토그램이 좋은 선택이다. 예: 1초 미만이 걸리는 요청은 몇 개인가?

동기 및 비동기 인스트루먼트와 사용 사례에 가장 적합한 종류에 대한 자세한 내용은 [보충 지침](https://opentelemetry.io/docs/specs/otel/metrics/supplementary-guidelines/)을 참고한다.

## 집계 {#집계}

메트릭 인스트루먼트 외에도 **집계** 의 개념을 이해하는 것이 중요하다. 집계는 많은 수의 측정값을 결합하여 일정 시간 동안 발생한 메트릭 이벤트에 대한 정확한 통계 또는 추정 통계를 만드는 기법이다. OTLP 프로토콜은 이렇게 집계된 메트릭을 전송한다. 오픈텔레메트리 API는 각 인스트루먼트에 기본 집계를 제공하며, 이는 뷰를 사용하여 재정의할 수 있다. 오픈텔레메트리 프로젝트는 시각화 도구와 텔레메트리 백엔드가 지원하는 기본 집계를 제공하는 것을 목표로 한다.

요청 수명 주기를 담고 요청의 개별 부분에 컨텍스트를 제공하기 위한 [요청 트레이싱](traces.md)과 달리, 메트릭은 집계된 통계 정보를 제공하기 위한 것이다. 메트릭 사용 사례의 예는 다음과 같다.

- 프로토콜 유형별로 서비스가 읽은 총 바이트 수 보고
- 읽은 총 바이트 수와 요청당 바이트 수 보고
- 시스템 호출의 소요 시간 보고
- 추세를 파악하기 위한 요청 크기 보고
- 프로세스의 CPU 또는 메모리 사용량 보고
- 계정의 평균 잔액 값 보고
- 현재 처리 중인 활성 요청 수 보고

## 뷰 {#뷰}

뷰는 SDK가 출력하는 메트릭을 사용자 정의할 수 있는 유연성을 SDK 사용자에게 제공한다. 어떤 메트릭 인스트루먼트를 처리하거나 무시할지 사용자 정의할 수 있다. 집계와 메트릭에 보고할 속성도 사용자 정의할 수 있다.

## 카디널리티 제한 {#카디널리티-제한}

메트릭의 **카디널리티** 는 해당 메트릭에 보고된 고유한 속성 조합의 수이다. SDK는 고유한 조합마다 별도의 집계 상태(데이터 포인트)를 메모리에 유지하므로, 카디널리티가 메트릭의 메모리 비용을 결정한다. 로그와 달리 이 비용은 요청량이 아니라 서로 다른 속성 조합의 수에 따라 커지므로, 사용자 ID나 원시 URL 경로처럼 카디널리티가 높은 속성은 메모리가 무한정 증가하게 할 수 있다.

이로부터 애플리케이션을 보호하기 위해 오픈텔레메트리 메트릭 SDK는 **카디널리티 제한**, 즉 메트릭 스트림마다 추적되는 고유한 속성 조합의 최대 수를 적용한다. 기본값은 2000이며 [뷰](#views)로 재정의할 수 있다.

제한에 도달해도 추가 속성 조합이 완전히 버려지지는 않는다. 대신 그 측정값은 `otel.metric.overflow=true` 속성으로 식별되는 단일 **오버플로 데이터 포인트** 로 집계된다. 이 설계에는 세 가지 중요한 특성이 있다.

- **측정값이 손실되지 않는다.** 속성만 버려진다. 기록된 값은 오버플로 데이터 포인트에 합쳐지므로 메트릭의 전체 합계는 정확하게 유지된다.
- **메모리가 제한된다.** SDK는 구성된 조합 수보다 많이 추적하지 않는다.
- **오버플로를 관측할 수 있다.** 모든 SDK가 같은 `otel.metric.overflow=true` 표시를 사용하므로, 하나의 쿼리로 서비스, 언어, 백엔드 전반의 오버플로를 감지할 수 있다.

그 대가로, 오버플로된 메트릭을 **속성으로 필터링하거나 그룹화** 하는 쿼리는 값을 적게 집계한다. 오버플로에 합쳐진 측정값에는 더 이상 그 속성이 없기 때문이다.

오버플로는 카디널리티가 높은 부분만이 아니라 속성 조합 **전체** 를 대체하므로 이를 과소평가하기 쉽다. 요청 카운터가 `url.path`(높은 카디널리티)를 `success`(불리언)와 함께 기록한다고 하자. 스트림이 오버플로되면 `{url.path=/checkout, success=false}`에 대한 측정값은 단일 오버플로 데이터 포인트 `{otel.metric.overflow=true}`에 합쳐지고, `url.path`와 함께 `success`도 버려진다. 그러면 `success` 자체는 속성 중 카디널리티가 가장 낮은 편인데도 `success=false`에 대한 쿼리가 그 측정값을 놓친다. 따라서 `success=false`를 기반으로 만든 오류율 알림은 메트릭의 전체 합계가 정확하게 유지되는 동안에도 울리지 않게 될 수 있다.

### 제한이 적용되지 않는 대상 {#제한이-적용되지-않는-대상}

카디널리티 제한은 메트릭 API를 통해 측정값을 기록할 때 제공한 속성에만 적용된다. 다음에는 적용되지 **않는다**.

- `service.name`이나 `service.instance.id` 같은 [리소스](../resources/index.md) 속성
- [미터](#meter)를 생성할 때 설정한 계측 범위 속성

리소스와 계측 범위 속성의 값은 오버플로 데이터 포인트를 포함한 모든 데이터 포인트에 기록되므로, 오버플로 중에도 안정적으로 쿼리할 수 있다. 이것이 제한을 우회하기 위해 측정 속성을 옮길 이유가 되지는 않는다. 속성은 무엇을 설명하는지에 따라 배치해야 한다. 리소스는 텔레메트리를 생성하는 엔터티를, 계측 범위는 계측하는 라이브러리를, 측정 속성은 개별 측정값을 설명한다. 속성을 이렇게 모델링하면 서비스 이름, 환경, 리전처럼 프로세스의 수명 동안 일정한 컨텍스트는 자연스럽게 리소스에 속하며, 그곳에서는 오버플로 중에도 쿼리할 수 있다.

### 시간성과 카디널리티 제한 {#시간성과-카디널리티-제한}

동기 인스트루먼트의 경우 [집계 시간성](https://opentelemetry.io/docs/specs/otel/metrics/data-model/#temporality)은 SDK가 집계 상태를 얼마나 빨리 회수할 수 있는지, 따라서 제한에 얼마나 빨리 도달하는지를 결정한다.

- **델타** 시간성에서는 SDK가 각 주기 후에 상태를 재설정하므로, 제한은 단일 주기 안에서 활성인 조합에만 적용된다.
- **누적** 시간성에서는 SDK가 주기에 걸쳐 상태를 유지하므로, 제한에 도달하면 프로세스가 재시작될 때까지 새 조합이 계속 오버플로된다.

비동기 인스트루먼트는 이 개요의 범위를 벗어나는 다른 규칙을 따른다.

## 언어 지원 {#언어-지원}

메트릭은 오픈텔레메트리 명세에서 [안정적인](https://opentelemetry.io/docs/specs/otel/versioning-and-stability/#stable) 시그널이다. 메트릭 API 및 SDK의 각 언어별 구현 상태는 다음과 같다.

| 언어 | 메트릭 |
| --- | --- |
| [C++](../../languages/cpp/index.md) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) |
| [.NET](https://opentelemetry.io/docs/languages/dotnet/) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) |
| [Erlang/Elixir](https://opentelemetry.io/docs/languages/erlang/) | [개발 중](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#development) |
| [Go](../../languages/go/index.md) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) |
| [Java](https://opentelemetry.io/docs/languages/java/) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) |
| [PHP](https://opentelemetry.io/docs/languages/php/) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) |
| [Python](../../languages/python/index.md) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) |
| [Ruby](https://opentelemetry.io/docs/languages/ruby/) | [개발 중](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#development) |
| [JavaScript](https://opentelemetry.io/docs/languages/js/) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) |
| [Rust](https://opentelemetry.io/docs/languages/rust/) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) |
| [Swift](https://opentelemetry.io/docs/languages/swift/) | [개발 중](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#development) |
| [Kotlin](https://opentelemetry.io/docs/languages/kotlin/) | [개발 중](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#development) |

## 명세 {#명세}

오픈텔레메트리의 메트릭에 대한 자세한 내용은 [메트릭 명세](https://opentelemetry.io/docs/specs/otel/overview/#metric-signal)를 참고한다.
