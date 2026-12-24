<!-- 원문: https://opentelemetry.io/docs/languages/php/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# PHP

오픈텔레메트리(OpenTelemetry) PHP 문서에 온 것을 환영한다. 이 절에서는
오픈텔레메트리 API와 SDK를 사용하여 PHP에서 메트릭, 로그, 트레이스 등의
텔레메트리 데이터를 생성하고 수집하는 방법을 소개한다.

이 페이지들은 오픈텔레메트리 PHP를 시작하고 현재 기능과 상태를 이해하는
데 도움을 주기 위한 것이다.

## 상태와 릴리스 {#status-and-releases}

오픈텔레메트리 PHP의 주요 기능 컴포넌트의 현재 상태는 다음과 같다.

| 트레이스            | 메트릭               | 로그              |
| ------------------- | -------------------- | ----------------- |
| [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) |

[최신 릴리스][latest release]를 포함한 릴리스 정보는 [릴리스][Releases]를
참고한다. 

[latest release]: https://github.com/open-telemetry/opentelemetry-php/releases/latest
[Releases]: https://github.com/open-telemetry/opentelemetry-php/releases

## 더 읽을거리 {#더-읽을거리}

- [GitHub의 OpenTelemetry for PHP](https://github.com/open-telemetry/opentelemetry-php)
- [예제](https://github.com/open-telemetry/opentelemetry-php/tree/main/examples)

## 요구 사항 {#요구-사항}

OpenTelemetry SDK for PHP는 [www.php.net/supported-versions](https://www.php.net/supported-versions.php)에 따라 공식적으로 지원되는 모든 PHP 버전을 지원하는 것을 목표로 하며, 수명이 종료된 PHP 버전에 대한 지원은 종료 후 12개월 이내에 중단된다.

자동 계측에는 PHP 8.0 이상이 필요하다.

### 의존성 {#의존성}

일부 `SDK`와 `Contrib` 패키지는 [HTTP Factories (PSR-17)](https://www.php-fig.org/psr/psr-17/) 구현과 [php-http/async-client](https://docs.php-http.org/en/latest/clients.html) 구현에 모두 의존한다. 해당 표준을 구현하는 적절한 composer 패키지는 [packagist.org](https://packagist.org/)에서 찾을 수 있다.

`PSR-17 (HTTP factories)` 구현을 찾으려면 [http-factory-implementations](https://packagist.org/providers/psr/http-factory-implementation)를, `php-http/async-client` 구현을 찾으려면 [async-client-implementations](https://packagist.org/providers/php-http/async-client-implementation)를 참고한다.

### 선택적 PHP 확장 {#선택적-php-확장}

| 확장 | 용도 |
| --- | --- |
| [ext-grpc](https://github.com/grpc/grpc/tree/master/src/php) | OTLP 익스포터의 전송 방식으로 gRPC를 사용하는 데 필요 |
| [ext-mbstring](https://www.php.net/manual/en/book.mbstring.php) | 대체 구현인 `symfony/polyfill-mbstring`보다 성능이 좋음 |
| [ext-zlib](https://www.php.net/manual/en/book.zlib.php) | 내보내는 데이터를 압축하려는 경우 |
| [ext-ffi](https://www.php.net/manual/en/book.ffi.php) | Fiber 기반 컨텍스트 저장소 |
| [ext-protobuf](https://github.com/protocolbuffers/protobuf/tree/main/php) | otlp+protobuf 내보내기의 *상당한* 성능 향상 |

#### ext-ffi {#ext-ffi}

환경 변수 `OTEL_PHP_FIBERS_ENABLED`를 `true`로 설정하면 Fiber 지원을 활성화할 수 있다. `CLI`가 아닌 SAPI에서 Fiber를 사용하려면 바인딩을 미리 로드해야 할 수 있다. 이를 위한 한 가지 방법은 [`ffi.preload`](https://www.php.net/manual/en/ffi.configuration.php#ini.ffi.preload)를 `src/Context/fiber/zend_observer_fiber.h`로 설정하고 [`opcache.preload`](https://www.php.net/manual/en/opcache.preloading.php)를 `vendor/autoload.php`로 설정하는 것이다.

#### ext-protobuf {#ext-protobuf}

[네이티브 protobuf 라이브러리](https://packagist.org/packages/google/protobuf)는 확장보다 상당히 느리다. 확장을 사용할 것을 강력히 권장한다.

## 설정 {#설정}

OpenTelemetry for PHP는 [packagist](https://packagist.org/packages/open-telemetry/)를 통해 여러 패키지로 배포된다. 필요한 패키지만 설치하는 것이 좋으며, 최소한으로는 보통 `API`, `Context`, `SDK`와 익스포터 하나가 필요하다.

코드가 `API` 패키지의 클래스와 인터페이스에만 의존하도록 할 것을 강력히 권장한다.
