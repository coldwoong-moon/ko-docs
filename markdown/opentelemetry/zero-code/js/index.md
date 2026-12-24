<!-- 원문: https://opentelemetry.io/docs/zero-code/js/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# JavaScript 제로 코드 계측

JavaScript용 제로 코드 계측은 코드를 변경하지 않고도 모든 Node.js 애플리케이션을 계측하고 널리 쓰이는 많은 라이브러리와 프레임워크에서 텔레메트리 데이터를 수집하는 방법을 제공한다.

## 설정 {#설정}

다음 명령을 실행하여 적절한 패키지를 설치한다.

```shell
npm install --save @opentelemetry/api
npm install --save @opentelemetry/auto-instrumentations-node
```

`@opentelemetry/api`와 `@opentelemetry/auto-instrumentations-node` 패키지는 API, SDK, 계측 도구를 설치한다.

## 모듈 구성하기 {#모듈-구성하기}

이 모듈은 다양하게 구성할 수 있다.

한 가지 방법은 `env`를 사용하여 CLI에서 환경 변수를 설정해 모듈을 구성하는 것이다.

```shell
env OTEL_TRACES_EXPORTER=otlp OTEL_EXPORTER_OTLP_TRACES_ENDPOINT=your-endpoint \
node --require @opentelemetry/auto-instrumentations-node/register app.js
```

또는 `export`를 사용하여 환경 변수를 설정할 수 있다.

```shell
export OTEL_TRACES_EXPORTER="otlp"
export OTEL_EXPORTER_OTLP_ENDPOINT="your-endpoint"
export OTEL_NODE_RESOURCE_DETECTORS="env,host,os"
export OTEL_SERVICE_NAME="your-service-name"
export NODE_OPTIONS="--require @opentelemetry/auto-instrumentations-node/register"
node app.js
```

기본적으로 모든 SDK [리소스 탐지기](https://opentelemetry.io/docs/languages/js/resources/)가 사용된다. 환경 변수 `OTEL_NODE_RESOURCE_DETECTORS`를 사용하여 특정 탐지기만 활성화하거나 완전히 비활성화할 수 있다.

전체 구성 옵션은 [모듈 구성](https://opentelemetry.io/docs/zero-code/js/configuration)을 참고한다.

## 지원되는 라이브러리와 프레임워크 {#지원되는-라이브러리와-프레임워크}

널리 쓰이는 여러 Node.js 라이브러리가 자동 계측된다. 전체 목록은 [지원되는 계측](https://github.com/open-telemetry/opentelemetry-js-contrib/tree/main/packages/auto-instrumentations-node#supported-instrumentations)을 참고한다.

## 문제 해결 {#문제-해결}

`OTEL_LOG_LEVEL` 환경 변수를 다음 중 하나로 설정하여 로그 수준을 설정할 수 있다.

- `none`
- `error`
- `warn`
- `info`
- `debug`
- `verbose`
- `all`

기본 수준은 `info`이다.

!!! note

    - 프로덕션 환경에서는 `OTEL_LOG_LEVEL`을 `info`로 설정하는 것이 좋다.
    - 환경이나 디버그 수준에 관계없이 로그는 항상 `console`로 전송된다.
    - 디버그 로그는 매우 상세하여 애플리케이션 성능에 부정적인 영향을 줄 수 있다. 필요할 때만 디버그 로깅을 활성화한다.
