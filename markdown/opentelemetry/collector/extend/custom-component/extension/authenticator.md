<!-- 원문: https://opentelemetry.io/docs/collector/extend/custom-component/extension/authenticator/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 인증자 확장 빌드하기

오픈텔레메트리 컬렉터에서는 리시버와 익스포터를 인증자(authenticator)에 연결할 수 있다. 이를 통해 리시버 측에서는 들어오는 연결을 인증하고, 익스포터 측에서는 나가는 요청에 인증 데이터를 추가할 수 있다.

인증자는 [확장][extensions]을 통해 구현된다. 이 문서는 자체 인증자를 구현하는 방법을 안내한다. 기존 인증자를 사용하는 방법을 알고 싶다면 해당 인증자의 문서를 참고한다. 기존 인증자의 목록은 이 웹사이트의 [레지스트리](https://opentelemetry.io/ecosystem/registry/)에서 찾을 수 있다.

사용자 정의 인증자를 빌드하는 일반적인 방법은 이 안내서를 사용하고, 각 타입과 함수의 의미는 [API 참조 안내서](https://pkg.go.dev/go.opentelemetry.io/collector/config/configauth)를 참고한다.

도움이 필요하면 [CNCF Slack 워크스페이스](https://slack.cncf.io)의 [#opentelemetry-collector-dev](https://cloud-native.slack.com/archives/C07CCCMRXBK) 채널에 참여한다.

## 아키텍처 {#아키텍처}

오픈텔레메트리의 [인증자][Authenticators]는 다른 확장과 똑같지만, 인증을 수행하는 방법(예: HTTP 또는 gRPC 요청 인증)을 정의하는 하나 이상의 특정 인터페이스도 구현해야 한다. HTTP와 gRPC 요청을 가로채려면 리시버와 함께 [서버 인증자][sa]를 사용한다. HTTP와 gRPC 요청에 인증 데이터를 추가하려면 익스포터와 함께 클라이언트 인증자를 사용한다. 인증자는 두 인터페이스를 동시에 구현할 수도 있으며, 이 경우 확장의 단일 인스턴스가 들어오는 요청과 나가는 요청을 모두 처리할 수 있다.

인증자 확장이 컬렉터 배포판에 포함되어 있으면 다른 확장과 마찬가지로 구성 파일에서 참조할 수 있다. 그러나 인증자는 이를 사용하는 컴포넌트가 참조할 때만 효력이 있다. 다음 구성은 `oidc` 인증자 확장을 사용하는 `otlp/auth`라는 이름의 리시버를 보여 준다.

```yaml
extensions:
  oidc:

receivers:
  otlp/auth:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
        auth:
          authenticator: oidc

processors:
exporters:

service:
  extensions:
    - oidc
  pipelines:
    traces:
      receivers:
        - otlp/auth
      processors: []
      exporters: []
```

인증자의 인스턴스가 여러 개 필요하면 서로 다른 이름을 지정한다.

```yaml
extensions:
  oidc/some-provider:
  oidc/another-provider:

receivers:
  otlp/auth:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
        auth:
          authenticator: oidc/some-provider

processors:
exporters:

service:
  extensions:
    - oidc/some-provider
    - oidc/another-provider
  pipelines:
    traces:
      receivers:
        - otlp/auth
      processors: []
      exporters: []
```

### 서버 인증자 {#서버-인증자}

[서버 인증자][sa]는 `Authenticate` 메서드가 있는 확장이다. 이 함수는 요청이 들어올 때마다 호출되며, 요청의 헤더를 확인하여 요청을 인증한다. 인증자는 요청이 유효하다고 판단하면 `nil` 오류를 반환한다. 요청이 유효하지 않으면 이유를 설명하는 오류를 반환한다.

인증자는 확장이므로 필요한 리소스(키, 클라이언트, 캐시 등)를 [`Start`](https://pkg.go.dev/go.opentelemetry.io/collector/component#Component)에서 설정하고 `Shutdown`에서 모두 정리해야 한다.

`Authenticate` 함수는 들어오는 모든 요청에 대해 실행되며, 이 함수가 끝날 때까지 파이프라인은 진행할 수 없다. 따라서 인증자는 느리거나 불필요한 차단 작업을 피해야 한다. `context`가 기한을 설정한 경우 파이프라인이 지연되거나 멈춘 상태로 남지 않도록 코드가 그 기한을 따르게 한다.

또한 인증자에 충분한 관측 가능성, 특히 메트릭과 트레이스를 추가해야 한다. 이렇게 하면 사용자가 오류가 늘어나기 시작할 때 알림을 받도록 설정하는 데 도움이 되고, 인증 문제를 해결하기도 더 쉬워진다.

### 클라이언트 인증자 {#클라이언트-인증자}

[클라이언트 인증자][Client authenticators]는 정의된 인터페이스 중 하나 이상을 구현하는 추가 함수가 있는 확장이다. 각 인증자는 인증 데이터를 주입할 수 있게 해 주는 객체를 받는다. 예를 들어 HTTP 클라이언트 인증자는 [`http.RoundTripper`](https://pkg.go.dev/net/http#RoundTripper)를 제공하고, gRPC 클라이언트 인증자는 [`credentials.PerRPCCredentials`](https://pkg.go.dev/google.golang.org/grpc/credentials#PerRPCCredentials)를 생성할 수 있다.

## 배포판에 사용자 정의 인증자 추가하기 {#배포판에-사용자-정의-인증자-추가하기}

사용자 정의 인증자는 컬렉터 자체와 같은 바이너리의 일부여야 한다. 자체 인증자를 빌드할 때는 두 가지 선택지가 있다.

- [오픈텔레메트리 컬렉터 빌더][builder]를 사용해 사용자 정의 컬렉터 배포판을 빌드할 수 있다.
- Go 모듈을 게시하는 등 사용자가 자신의 배포판에 확장을 추가할 수 있는 방법을 제공할 수 있다.

[authenticators]: https://pkg.go.dev/go.opentelemetry.io/collector/config/configauth
[builder]: https://github.com/open-telemetry/opentelemetry-collector/tree/main/cmd/builder
[client authenticators]: https://pkg.go.dev/go.opentelemetry.io/collector/config/configauth#readme-client-authenticators
[extensions]: ../../../configuration.md#extensions
[sa]: https://pkg.go.dev/go.opentelemetry.io/collector/config/configauth#readme-server-authenticators
