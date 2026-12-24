<!-- 원문: https://opentelemetry.io/docs/concepts/instrumentation/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 계측

시스템이 [관측 가능][observable]하려면 **계측** 되어야 한다. 즉, 시스템 컴포넌트의 코드가 [트레이스][traces], [메트릭][metrics], [로그][logs] 같은 [시그널][signals]을 내보내야 한다.

오픈텔레메트리를 사용하면 두 가지 주요 방법으로 코드를 계측할 수 있다.

1. 공식 [대부분의 언어용 API와 SDK](../../languages/index.md)를 통한 [코드 기반 솔루션](code-based.md)
2. [제로 코드 솔루션](zero-code/index.md)

**코드 기반** 솔루션을 사용하면 애플리케이션 자체에서 더 깊은 통찰과 풍부한 텔레메트리를 얻을 수 있다. 오픈텔레메트리 API를 사용하여 애플리케이션에서 텔레메트리를 생성할 수 있으며, 이는 제로 코드 솔루션이 생성하는 텔레메트리를 보완하는 필수 요소가 된다.

**제로 코드** 솔루션은 시작할 때, 또는 텔레메트리를 얻어야 하는 애플리케이션을 수정할 수 없을 때 유용하다. 사용하는 라이브러리나 애플리케이션이 실행되는 환경에서 풍부한 텔레메트리를 제공한다. 다르게 생각하면 애플리케이션의 _경계에서_ 일어나는 일에 대한 정보를 제공한다고 볼 수 있다.

두 솔루션을 동시에 사용할 수 있다.

예상한 애플리케이션 작업이 관측되고 있는지 확인하려면 [누락된 텔레메트리를 감지하도록 계측 설계하기](telemetry-completeness.md)를 참고한다.

## 오픈텔레메트리의 추가 이점 {#오픈텔레메트리의-추가-이점}

오픈텔레메트리는 제로 코드와 코드 기반 텔레메트리 솔루션 이상을 제공한다. 다음도 오픈텔레메트리의 일부이다.

- 라이브러리는 오픈텔레메트리 API를 의존성으로 활용할 수 있으며, 오픈텔레메트리 SDK를 가져오지 않는 한 그 라이브러리를 사용하는 애플리케이션에 영향을 주지 않는다.
- 각 [시그널][signals]에 대해 이를 생성, 처리, 내보내는 여러 방법을 사용할 수 있다.
- 구현에 내장된 [컨텍스트 전파](../context-propagation/index.md)를 통해 시그널이 어디에서 생성되든 서로 연관 지을 수 있다.
- [리소스](../resources/index.md)와 [계측 범위](../instrumentation-scope/index.md)를 사용하면 [호스트](https://opentelemetry.io/docs/specs/semconv/resource/host/), [운영 체제](https://opentelemetry.io/docs/specs/semconv/resource/os/), [K8s 클러스터](https://opentelemetry.io/docs/specs/semconv/resource/k8s/#cluster)와 같은 서로 다른 엔터티별로 시그널을 묶을 수 있다.
- API와 SDK의 각 언어별 구현은 [오픈텔레메트리 명세](https://opentelemetry.io/docs/specs/otel/)의 요구 사항과 기대 사항을 따른다.
- [시맨틱 컨벤션](../semantic-conventions.md)은 코드베이스와 플랫폼 전반의 표준화에 사용할 수 있는 공통 명명 스키마를 제공한다.

[logs]: ../signals/logs.md
[metrics]: ../signals/metrics.md
[observable]: ../observability-primer.md#what-is-observability
[signals]: ../signals/index.md
[traces]: ../signals/traces.md
