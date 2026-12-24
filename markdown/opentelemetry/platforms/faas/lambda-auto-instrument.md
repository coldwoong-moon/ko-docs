<!-- 원문: https://opentelemetry.io/docs/platforms/faas/lambda-auto-instrument/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Lambda 자동 계측

오픈텔레메트리 커뮤니티는 다음 언어를 위한 독립형 계측 Lambda 레이어를 제공한다.

- Java
- JavaScript
- Python
- Ruby

AWS 포털을 사용해 이러한 레이어를 Lambda에 추가하면 애플리케이션을 자동으로 계측할 수 있다. 이러한 레이어에는 컬렉터가 포함되어 있지 않으며, 데이터를 보낼 외부 컬렉터 인스턴스를 구성하지 않는 한 컬렉터를 반드시 추가해야 한다.

## OTel 컬렉터 Lambda 레이어의 ARN 추가하기 {#otel-컬렉터-lambda-레이어의-arn-추가하기}

애플리케이션에 레이어를 추가하고 컬렉터를 구성하려면 [컬렉터 Lambda 레이어 안내](lambda-collector.md)를 참고한다. 이 레이어를 먼저 추가하는 것이 좋다.

## 언어 요구 사항 {#언어-요구-사항}

=== "Java"

    이 Lambda 레이어는 Java 8, 11, 17(Corretto) Lambda 런타임을 지원한다. 지원되는 Java 버전에 대한 자세한 내용은 [오픈텔레메트리 Java 문서](../../languages/java/index.md)를 참고한다.

    **참고:** Java 자동 계측 에이전트는 Lambda 레이어에 있다. 자동 계측은 AWS Lambda의 시작 시간에 눈에 띄는 영향을 미치므로, 에이전트가 초기화되는 동안 초기 요청에서 타임아웃이 발생하지 않고 프로덕션 요청을 처리하려면 일반적으로 프로비저닝된 동시성 및 워밍업 요청과 함께 사용해야 한다.

    기본적으로 레이어의 OTel Java 에이전트는 애플리케이션의 모든 코드를 자동 계측하려고 시도한다. 이는 Lambda의 콜드 스타트 시간에 부정적인 영향을 줄 수 있다.

    애플리케이션에서 사용하는 라이브러리/프레임워크에 대해서만 자동 계측을 활성화하는 것이 좋다.

    특정 계측만 활성화하려면 다음 환경 변수를 사용할 수 있다.

    - `OTEL_INSTRUMENTATION_COMMON_DEFAULT_ENABLED`: false로 설정하면 레이어의 자동 계측을 비활성화하므로 각 계측을 개별적으로 활성화해야 한다.
    - `OTEL_INSTRUMENTATION_<NAME>_ENABLED`: true로 설정하면 특정 라이브러리나 프레임워크의 자동 계측을 활성화한다. `<NAME>`을 활성화하려는 계측으로 바꾼다. 사용할 수 있는 계측의 목록은 [특정 에이전트 계측 억제하기](https://opentelemetry.io/docs/zero-code/java/agent/disable/#suppressing-specific-agent-instrumentation)를 참고한다.

        [1]: https://opentelemetry.io/docs/zero-code/java/agent/disable/#suppressing-specific-agent-instrumentation

    예를 들어 Lambda와 AWS SDK에 대해서만 자동 계측을 활성화하려면 다음 환경 변수를 설정한다.

    ```sh
    OTEL_INSTRUMENTATION_COMMON_DEFAULT_ENABLED=false
    OTEL_INSTRUMENTATION_AWS_LAMBDA_ENABLED=true
    OTEL_INSTRUMENTATION_AWS_SDK_ENABLED=true
    ```

=== "JavaScript"

    이 Lambda 레이어는 Node.js v18+ Lambda 런타임을 지원한다. 지원되는 JavaScript와 Node.js 버전에 대한 자세한 내용은 [오픈텔레메트리 JavaScript 문서](https://github.com/open-telemetry/opentelemetry-js)를 참고한다.

=== "Python"

    이 Lambda 레이어는 Python 3.9+ Lambda 런타임을 지원한다. 지원되는 Python 버전에 대한 자세한 내용은 [오픈텔레메트리 Python 문서](https://github.com/open-telemetry/opentelemetry-python/blob/main/README.md#python-version-support)와 [PyPi](https://pypi.org/project/opentelemetry-api/)의 패키지를 참고한다.

=== "Ruby"

    이 Lambda 레이어는 Ruby 3.2와 3.3 Lambda 런타임을 지원한다. 지원되는 오픈텔레메트리 Ruby SDK와 API 버전에 대한 자세한 내용은 [오픈텔레메트리 Ruby 문서](https://github.com/open-telemetry/opentelemetry-ruby/blob/main/README.md#compatibility)와 [RubyGem](https://rubygems.org/search?query=opentelemetry)의 패키지를 참고한다.


## `AWS_LAMBDA_EXEC_WRAPPER` 구성하기 {#aws_lambda_exec_wrapper-구성하기}

Node.js, Java, Ruby 또는 Python의 경우 `AWS_LAMBDA_EXEC_WRAPPER=/opt/otel-handler`를 설정하여 애플리케이션의 진입점을 변경한다. 이 래퍼 스크립트는 자동 계측이 적용된 상태로 Lambda 애플리케이션을 호출한다.

## 계측 Lambda 레이어의 ARN 추가하기 {#계측-lambda-레이어의-arn-추가하기}

Lambda 함수에서 OTel 자동 계측을 활성화하려면 계측 레이어와 컬렉터 레이어를 추가하고 구성한 다음 트레이싱을 활성화해야 한다.

1. AWS 콘솔에서 계측하려는 Lambda 함수를 연다.
2. Designer 섹션의 Layers에서 Add a layer를 선택한다.
3. specify an ARN 아래에 레이어 ARN을 붙여 넣은 다음 Add를 선택한다.

해당 언어의 [최신 계측 레이어 릴리스](https://github.com/open-telemetry/opentelemetry-lambda/releases)를 찾고, `<region>` 태그를 Lambda가 있는 리전으로 바꾼 다음 그 ARN을 사용한다.

참고: Lambda 레이어는 리전별 리소스이므로 게시된 리전에서만 사용할 수 있다. 반드시 Lambda 함수와 같은 리전의 레이어를 사용한다. 커뮤니티는 사용 가능한 모든 리전에 레이어를 게시한다.

## SDK 익스포터 구성하기 {#sdk-익스포터-구성하기}

gRPC / HTTP 리시버가 있는 내장 컬렉터가 있다면 Lambda 레이어에서 사용하는 기본 익스포터는 아무런 변경 없이 작동한다. 환경 변수를 업데이트할 필요가 없다. 하지만 프로토콜 지원 수준과 기본값은 언어마다 다르며, 이는 아래에 설명되어 있다.

=== "Java"

    `OTEL_EXPORTER_OTLP_PROTOCOL=grpc`는 `grpc`, `http/protobuf`, `http/json`을 지원한다. `OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4317`

=== "JavaScript"

    `OTEL_EXPORTER_OTLP_PROTOCOL` 환경 변수는 지원되지 않는다. 하드 코딩된 익스포터는 `http/protobuf` 프로토콜을 사용한다. `OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318`

=== "Python"

    `OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf`는 `http/protobuf`와 `http/json`을 지원한다. `OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318`

=== "Ruby"

    `OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf`는 `http/protobuf`를 지원한다. `OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318`


## Lambda 게시하기 {#lambda-게시하기}

새로운 변경 사항과 계측을 배포하려면 Lambda의 새 버전을 게시한다.
