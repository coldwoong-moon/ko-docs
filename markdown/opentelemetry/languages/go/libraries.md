<!-- 원문: https://opentelemetry.io/docs/languages/go/libraries/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 계측 라이브러리 사용

앱을 개발할 때 작업 속도를 높이기 위해 서드파티 라이브러리와 프레임워크를 사용할
수 있다. 이후 오픈텔레메트리(OpenTelemetry)로 앱을 계측할 때, 사용하는 서드파티
라이브러리와 프레임워크에 트레이스, 로그, 메트릭을 수동으로 추가하는 데 시간을
더 들이고 싶지 않을 수 있다.

많은 라이브러리와 프레임워크는 이미 오픈텔레메트리를 지원하거나 오픈텔레메트리
[계측](../../concepts/instrumentation/libraries.md)을 통해 지원되므로,
옵저버빌리티(observability) 백엔드로 내보낼 수 있는 텔레메트리를 생성할 수 있다.

서드파티 라이브러리나 프레임워크를 사용하는 앱 또는 서비스를 계측한다면, 다음
지침을 통해 의존성에 대해 자체 계측된 라이브러리와 계측 라이브러리를 사용하는
방법을 알아본다.

## 자체 계측된 라이브러리 사용 {#use-natively-instrumented-libraries}

라이브러리가 기본적으로 오픈텔레메트리를 지원한다면, 앱에 오픈텔레메트리 SDK를
추가하고 설정하여 해당 라이브러리에서 내보내는 트레이스, 메트릭, 로그를 수집할
수 있다.

라이브러리에서 계측을 위한 추가 구성이 필요할 수 있다. 자세한 내용은 해당
라이브러리의 문서를 참고한다.

## 계측 라이브러리 사용 {#use-instrumentation-libraries}

라이브러리가 기본적으로 오픈텔레메트리(OpenTelemetry)를 지원하지 않는다면,
[계측 라이브러리](https://opentelemetry.io/docs/specs/otel/glossary/#instrumentation-library)를 사용하여
라이브러리나 프레임워크의 텔레메트리 데이터를 생성할 수 있다.

예를 들어,
[`net/http`용 계측 라이브러리](https://pkg.go.dev/go.opentelemetry.io/contrib/instrumentation/net/http/otelhttp)는
HTTP 요청을 기반으로 [스팬](../../concepts/signals/traces.md#spans)과
[메트릭](../../concepts/signals/metrics.md)을 자동으로 생성한다.

## 설정 {#setup}

각 계측 라이브러리는 하나의 패키지다. 일반적으로 적절한 패키지를 `go get`으로
설치해야 한다는 뜻이다. 예를 들어,
[Contrib 저장소](https://github.com/open-telemetry/opentelemetry-go-contrib)에서
유지 관리하는 계측 라이브러리를 설치하려면 다음을 실행한다.

```sh
go get go.opentelemetry.io/contrib/instrumentation/{import-path}/otel{package-name}
```

그런 다음 라이브러리를 활성화하는 데 필요한 사항에 맞춰 코드에서 구성한다.

[시작하기](getting-started.md)에서는 `net/http` 서버의 계측을 설정하는 방법을
보여 주는 예제를 제공한다.

## 사용 가능한 패키지 {#available-packages}

사용 가능한 계측 라이브러리의 전체 목록은
[오픈텔레메트리 레지스트리](https://opentelemetry.io/ecosystem/registry/?language=go&component=instrumentation)에서
확인할 수 있다.

## 다음 단계 {#next-steps}

계측 라이브러리는 들어오고 나가는 HTTP 요청의 텔레메트리 데이터를 생성하는 등의
작업을 수행할 수 있지만, 실제 애플리케이션을 계측하지는 않는다.

코드에 [커스텀 계측](instrumentation.md)을 통합하여 텔레메트리 데이터를 더
풍부하게 만든다. 이는 표준 라이브러리 텔레메트리를 보완하며, 실행 중인
애플리케이션을 더 깊이 이해하는 데 도움이 될 수 있다.
