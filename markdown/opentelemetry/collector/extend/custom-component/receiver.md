<!-- 원문: https://opentelemetry.io/docs/collector/extend/custom-component/receiver/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 리시버 만들기

오픈텔레메트리는 [분산 트레이싱](../../../concepts/glossary.md#distributed-tracing)을 다음과 같이 정의한다.

> 애플리케이션을 구성하는 서비스들이 단일 요청을 처리하는 동안 그 요청의 진행 과정을 추적하는 트레이스이다. 요청은 사용자나 애플리케이션이 시작할 수 있다. 분산 트레이싱은 프로세스, 네트워크, 보안 경계를 넘나드는 트레이싱의 한 형태이다.

분산 트레이스는 애플리케이션 중심으로 정의되어 있지만, 시스템을 통과하는 *모든* 요청의 타임라인이라고 생각할 수 있다. 각 분산 트레이스는 요청이 시작부터 끝까지 얼마나 걸렸는지 보여 주고, 요청을 완료하기 위해 거친 단계를 나누어 보여 준다.

시스템이 트레이싱 텔레메트리를 생성한다면, 그 텔레메트리를 수신하고 변환하도록 설계된 트레이스 리시버로 [오픈텔레메트리 컬렉터](../../index.md)를 구성할 수 있다. 리시버는 데이터를 원래 형식에서 오픈텔레메트리 트레이스 모델로 변환하여 컬렉터가 처리할 수 있게 한다.

트레이스 리시버를 구현하려면 다음이 필요하다.

- 트레이스 리시버가 컬렉터 config.yaml에 있는 자신의 구성을 수집하고 유효성을 검사할 수 있게 하는 `Config` 구현.

- 컬렉터가 트레이스 리시버 컴포넌트를 올바르게 인스턴스화할 수 있게 하는 `receiver.Factory` 구현.

- 텔레메트리를 수집하고, 내부 트레이스 표현으로 변환하고, 파이프라인의 다음 소비자에게 텔레메트리를 전달하는 `receiver.Traces` 구현.

이 튜토리얼에서는 풀(pull) 작업을 시뮬레이션하고 그 작업의 결과로 트레이스를 생성하는 `tailtracer`라는 트레이스 리시버를 만드는 방법을 보여 준다.

## 리시버 개발 및 테스트 환경 설정하기 {#리시버-개발-및-테스트-환경-설정하기}

먼저 [사용자 정의 컬렉터 빌드하기](../ocb.md) 튜토리얼을 사용하여 `otelcol-dev`라는 컬렉터 인스턴스를 만든다. [OpenTelemetry Collector Builder 구성하기](../ocb.md#configure-the-opentelemetry-collector-builder)에 설명된 `builder-config.yaml`을 복사하고 빌더를 실행하기만 하면 된다. 그 결과 다음과 같은 폴더 구조가 만들어져 있어야 한다.

```text
.
├── builder-config.yaml
├── ocb
└── otelcol-dev
    ├── components.go
    ├── components_test.go
    ├── go.mod
    ├── go.sum
    ├── main.go
    ├── main_others.go
    ├── main_windows.go
    └── otelcol-dev
```

트레이스 리시버를 제대로 테스트하려면 컬렉터가 텔레메트리를 보낼 수 있는 분산 트레이싱 백엔드가 필요할 수 있다. 여기서는 [Jaeger](https://www.jaegertracing.io/docs/latest/getting-started/)를 사용한다. 실행 중인 `Jaeger` 인스턴스가 없다면 다음 명령으로 Docker를 사용하여 쉽게 시작할 수 있다.

```sh
docker run -d --name jaeger \
  -p 16686:16686 \
  -p 14317:4317 \
  -p 14318:4318 \
  jaegertracing/jaeger:latest
```

컨테이너가 실행되면 다음 URL로 Jaeger UI에 접근할 수 있다. <http://localhost:16686/>

이제 컬렉터 컴포넌트와 파이프라인을 설정하기 위해 `config.yaml`이라는 컬렉터 구성 파일을 만든다.

```sh
touch config.yaml
```

지금은 `otlp` 리시버와 `otlp` 및 `debug` 익스포터가 있는 기본적인 트레이스 파이프라인만 있으면 된다. `config.yaml` 파일은 다음과 같아야 한다.

> config.yaml

```yaml
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317

exporters:
  debug:
    verbosity: detailed
  otlp/jaeger:
    endpoint: localhost:14317
    tls:
      insecure: true
    sending_queue:
      batch:

service:
  pipelines:
    traces:
      receivers: [otlp]
      exporters: [otlp/jaeger, debug]
  telemetry:
    logs:
      level: debug
```

!!! note

    여기서는 단순하게 하기 위해 `otlp` 익스포터 구성에 `insecure` 플래그를 사용한다. 프로덕션에서 컬렉터를 실행할 때는 이 [가이드](../../configuration.md#setting-up-certificates)를 따라 안전한 통신을 위한 TLS 인증서나 상호 인증을 위한 mTLS를 사용해야 한다.


컬렉터가 올바르게 설정되었는지 확인하려면 다음 명령을 실행한다.

```sh
./otelcol-dev/otelcol-dev --config config.yaml
```

출력은 다음과 비슷할 수 있다.

```log
2023-11-08T18:38:37.183+0800	info	service@v0.88.0/telemetry.go:84	Setting up own telemetry...
2023-11-08T18:38:37.185+0800	info	service@v0.88.0/telemetry.go:201	Serving Prometheus metrics	{"address": ":8888", "level": "Basic"}
2023-11-08T18:38:37.185+0800	debug	exporter@v0.88.0/exporter.go:273	Stable component.	{"kind": "exporter", "data_type": "traces", "name": "otlp/jaeger"}
2023-11-08T18:38:37.186+0800	info	exporter@v0.88.0/exporter.go:275	Development component. May change in the future.	{"kind": "exporter", "data_type": "traces", "name": "debug"}
2023-11-08T18:38:37.186+0800	debug	receiver@v0.88.0/receiver.go:294	Stable component.	{"kind": "receiver", "name": "otlp", "data_type": "traces"}
2023-11-08T18:38:37.186+0800	info	service@v0.88.0/service.go:143	Starting otelcol-dev...	{"Version": "1.0.0", "NumCPU": 10}

<OMITTED>

2023-11-08T18:38:37.189+0800	info	service@v0.88.0/service.go:169	Everything is ready. Begin running and processing data.
2023-11-08T18:38:37.189+0800	info	zapgrpc/zapgrpc.go:178	[core] [Server #3 ListenSocket #4] ListenSocket created	{"grpc_log": true}
2023-11-08T18:38:37.195+0800	info	zapgrpc/zapgrpc.go:178	[core] [Channel #1 SubChannel #2] Subchannel Connectivity change to READY	{"grpc_log": true}
2023-11-08T18:38:37.195+0800	info	zapgrpc/zapgrpc.go:178	[core] [pick-first-lb 0x140005efdd0] Received SubConn state update: 0x140005eff80, {ConnectivityState:READY ConnectionError:<nil>}	{"grpc_log": true}
2023-11-08T18:38:37.195+0800	info	zapgrpc/zapgrpc.go:178	[core] [Channel #1] Channel Connectivity change to READY	{"grpc_log": true}
```

모든 것이 잘 되었다면 컬렉터 인스턴스가 실행 중이어야 한다.

[telemetrygen](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/cmd/telemetrygen)을 사용하여 설정을 추가로 확인할 수 있다. 예를 들어 다른 콘솔을 열고 다음 명령을 실행한다.

```sh
go install github.com/open-telemetry/opentelemetry-collector-contrib/cmd/telemetrygen@latest

telemetrygen traces --otlp-insecure --traces 1
```

콘솔에서 상세한 로그를 볼 수 있고, 다음 URL의 Jaeger UI에서 트레이스를 볼 수 있어야 한다. <http://localhost:16686/>

컬렉터 콘솔에서 <kbd>Ctrl + C</kbd>를 눌러 컬렉터 인스턴스를 중지한다.

## Go 모듈 설정하기 {#go-모듈-설정하기}

모든 컬렉터 컴포넌트는 Go 모듈로 만들어야 한다. 리시버 프로젝트를 담을 `tailtracer` 폴더를 만들고 Go 모듈로 초기화해 보자.

```sh
mkdir tailtracer
cd tailtracer
go mod init github.com/open-telemetry/opentelemetry-tutorials/trace-receiver/tailtracer
```

!!! note

    위의 모듈 경로는 모의 경로이며, 원하는 비공개 또는 공개 경로로 바꿀 수 있다. [초기 trace-receiver 코드](https://github.com/rquedas/otel4devs/tree/main/collector/receiver/trace-receiver)를 참고한다.


`otelcol-dev`와 `tailtracer`, 그리고 시간이 지나면서 더 많은 컴포넌트까지 여러 Go 모듈을 관리하게 되므로 Go [Workspaces](https://go.dev/doc/tutorial/workspaces)를 활성화하는 것이 좋다.

```sh
cd ..
go work init
go work use otelcol-dev
go work use tailtracer
```

## 리시버 설정 설계 및 유효성 검사하기 {#리시버-설정-설계-및-유효성-검사하기}

리시버에는 구성 가능한 설정이 있을 수 있으며, 이는 컬렉터 구성 파일을 통해 설정할 수 있다.

`tailtracer` 리시버에는 다음 설정이 있다.

- `interval`: 텔레메트리 풀 작업 사이의 시간 간격(분)을 나타내는 문자열.
- `number_of_traces`: 각 간격마다 생성되는 모의 트레이스의 수.

`tailtracer` 리시버 설정은 다음과 같은 모습이 된다.

```yaml
receivers:
  tailtracer: # this line represents the ID of your receiver
    interval: 1m
    number_of_traces: 1
```

`tailtracer` 폴더 아래에 `config.go`라는 파일을 만든다. 여기에 리시버 설정을 지원하는 모든 코드를 작성한다.

```sh
touch tailtracer/config.go
```

리시버의 구성 측면을 구현하려면 `Config` 구조체를 만들어야 한다. `config.go` 파일에 다음 코드를 추가한다.

```go
package tailtracer

type Config struct{

}
```

리시버가 자신의 설정에 접근할 수 있게 하려면 `Config` 구조체에 리시버의 각 설정에 대한 필드가 있어야 한다.

위의 요구 사항을 구현한 뒤 `config.go` 파일은 다음과 같아야 한다.

> tailtracer/config.go

```go
package tailtracer

// Config represents the receiver config settings in the Collector config.yaml
type Config struct {
   Interval    string `mapstructure:"interval"`
   NumberOfTraces int `mapstructure:"number_of_traces"`
}
```

!!! note "작업 확인"

    - config.yaml에 있는 값에 올바르게 접근할 수 있도록 `Interval`과 `NumberOfTraces` 필드를 추가했다.


이제 설정에 접근할 수 있으므로, 선택적인 [ConfigValidator](https://github.com/open-telemetry/opentelemetry-collector/blob/677b87e3ab5c615bc3f93b8f99bb1fa5be951751/component/config.go#L28) 인터페이스에 따라 `Validate` 메서드를 구현하여 그 값에 필요한 모든 종류의 유효성 검사를 제공할 수 있다.

이 경우 `interval` 값은 선택 사항이다(기본값을 생성하는 방법은 나중에 살펴본다). 그러나 정의한다면 최소 1분(1m)이어야 하며, `number_of_traces`는 필수 값이다. `Validate` 메서드를 구현한 뒤의 config.go는 다음과 같다.

> tailtracer/config.go

```go
package tailtracer

import (
	"fmt"
	"time"
)

// Config represents the receiver config settings in the Collector config.yaml
type Config struct {
	Interval       string `mapstructure:"interval"`
	NumberOfTraces int    `mapstructure:"number_of_traces"`
}

// Validate checks if the receiver configuration is valid
func (cfg *Config) Validate() error {
	interval, _ := time.ParseDuration(cfg.Interval)
	if interval.Minutes() < 1 {
		return fmt.Errorf("when defined, the interval has to be set to at least 1 minute (1m)")
	}

	if cfg.NumberOfTraces < 1 {
		return fmt.Errorf("number_of_traces must be greater or equal to 1")
	}
	return nil
}
```

!!! note "작업 확인"

    - 출력할 오류 메시지의 형식을 올바르게 지정하기 위해 `fmt` 패키지를 임포트했다.
    - `interval` 설정 값이 최소 1분(1m)인지, `number_of_traces` 설정 값이 1 이상인지 확인하는 `Validate` 메서드를 Config 구조체에 추가했다. 그렇지 않으면 컬렉터는 시작 과정에서 오류를 생성하고 그에 맞는 메시지를 표시한다.


컴포넌트의 구성 측면에 관련된 구조체와 인터페이스를 더 자세히 살펴보려면 컬렉터 GitHub 프로젝트의 [component/config.go](https://github.com/open-telemetry/opentelemetry-collector/blob/v0.167.0/component/config.go) 파일을 참고한다.

## receiver.Factory 인터페이스 구현하기 {#receiverfactory-인터페이스-구현하기}

`tailtracer` 리시버는 `receiver.Factory` 구현을 제공해야 한다. `receiver.Factory` 인터페이스는 컬렉터 프로젝트의 [receiver/receiver.go](https://github.com/open-telemetry/opentelemetry-collector/blob/v0.167.0/receiver/receiver.go#L58) 파일에 정의되어 있지만, 올바른 구현 방법은 `go.opentelemetry.io/collector/receiver` 패키지에 있는 함수를 사용하는 것이다.

`factory.go`라는 파일을 만든다.

```sh
touch tailtracer/factory.go
```

이제 관례에 따라 `tailtracer` 팩토리의 인스턴스화를 담당하는 `NewFactory()`라는 함수를 추가해 보자. `factory.go` 파일에 다음 코드를 추가한다.

```go
package tailtracer

import (
	"go.opentelemetry.io/collector/receiver"
)

// NewFactory creates a factory for tailtracer receiver.
func NewFactory() receiver.Factory {
	return nil
}
```

`tailtracer` 리시버 팩토리를 인스턴스화하려면 `receiver` 패키지의 다음 함수를 사용한다.

```go
func NewFactory(cfgType component.Type, createDefaultConfig component.CreateDefaultConfigFunc, options ...FactoryOption) Factory
```

`receiver.NewFactory()`는 `receiver.Factory`를 인스턴스화하여 반환하며, 다음 매개변수가 필요하다.

- `component.Type`: 모든 컬렉터 컴포넌트에서 리시버를 구별하는 고유한 문자열 식별자.

- `component.CreateDefaultConfigFunc`: 리시버의 `component.Config` 인스턴스를 반환하는 함수에 대한 참조.

- `...FactoryOption`: 리시버가 처리할 수 있는 시그널 타입을 결정하는 `receiver.FactoryOption`의 슬라이스.

이제 `receiver.NewFactory()`에 필요한 모든 매개변수를 지원하는 코드를 구현해 보자.

## 기본 설정 파악하고 제공하기 {#기본-설정-파악하고-제공하기}

앞에서 `tailtracer` 리시버의 `interval` 설정은 선택 사항이라고 언급했다. 기본 설정의 일부로 사용할 수 있도록 이 설정의 기본값을 제공해야 한다.

`factory.go` 파일에 다음 코드를 추가한다.

```go
var (
	typeStr         = component.MustNewType("tailtracer")
)

const (
	defaultInterval = 1 * time.Minute
)
```

기본 설정의 경우, `tailtracer` 리시버의 기본 구성을 담은 `component.Config`를 반환하는 함수를 추가하기만 하면 된다.

이를 위해 `factory.go` 파일에 다음 코드를 추가한다.

```go
func createDefaultConfig() component.Config {
	return &Config{
		Interval: string(defaultInterval),
	}
}
```

이 두 가지를 변경한 뒤에는 몇 가지 임포트가 빠져 있음을 알 수 있다. 올바른 임포트가 포함된 `factory.go` 파일은 다음과 같아야 한다.

> tailtracer/factory.go

```go
package tailtracer

import (
	"time"

	"go.opentelemetry.io/collector/component"
	"go.opentelemetry.io/collector/receiver"
)

var (
	typeStr         = component.MustNewType("tailtracer")
)

const (
	defaultInterval = 1 * time.Minute
)

func createDefaultConfig() component.Config {
	return &Config{
		Interval: string(defaultInterval),
	}
}

// NewFactory creates a factory for tailtracer receiver.
func NewFactory() receiver.Factory {
	return nil
}
```

!!! note "작업 확인"

    - defaultInterval의 time.Duration 타입을 지원하기 위해 `time` 패키지를 임포트했다.
    - `component.Config`가 선언된 `go.opentelemetry.io/collector/component` 패키지를 임포트했다.
    - `receiver.Factory`가 선언된 `go.opentelemetry.io/collector/receiver` 패키지를 임포트했다.
    - 리시버의 `Interval` 설정 기본값을 나타내는 `defaultInterval`이라는 `time.Duration` 상수를 추가했다. 기본값을 1분으로 설정할 것이므로 값으로 `1 * time.Minute`을 할당했다.
    - `component.Config` 구현을 반환하는 `createDefaultConfig`라는 함수를 추가했다. 이 경우 그 구현은 `tailtracer.Config` 구조체의 인스턴스이다.
    - `tailtracer.Config.Interval` 필드를 `defaultInterval` 상수로 초기화했다.


## 리시버의 기능 지정하기 {#리시버의-기능-지정하기}

리시버 컴포넌트는 트레이스, 메트릭, 로그를 처리할 수 있다. 리시버의 팩토리는 리시버가 제공할 기능을 지정하는 역할을 한다.

이 튜토리얼의 주제는 트레이싱이므로 `tailtracer` 리시버가 트레이스만 다루도록 한다. `receiver` 패키지는 팩토리가 트레이스 처리 기능을 기술하는 데 도움이 되는 다음 함수와 타입을 제공한다.

```go
func WithTraces(createTracesReceiver CreateTracesFunc, sl component.StabilityLevel) FactoryOption
```

`receiver.WithTraces()`는 `receiver.FactoryOption`을 인스턴스화하여 반환하며, 다음 매개변수가 필요하다.

- `createTracesReceiver`: `receiver.CreateTracesFunc` 타입과 일치하는 함수에 대한 참조. `receiver.CreateTracesFunc` 타입은 `receiver.Traces` 인스턴스를 인스턴스화하고 반환하는 함수에 대한 포인터이며, 다음 매개변수가 필요하다.
    - `context.Context`: 트레이스 리시버가 자신의 실행 컨텍스트를 올바르게 관리할 수 있게 하는, 컬렉터의 `context.Context`에 대한 참조.
    - `receiver.Settings`: 리시버가 생성되는 환경인 컬렉터 설정 중 일부에 대한 참조.
    - `component.Config`: 팩토리가 컬렉터 구성에서 설정을 올바르게 읽을 수 있도록 컬렉터가 팩토리에 전달하는 리시버 구성 설정에 대한 참조.
    - `consumer.Traces`: 파이프라인의 다음 `consumer.Traces`에 대한 참조이며, 수신한 트레이스가 이곳으로 간다. 프로세서이거나 익스포터이다.

먼저 `receiver.CreateTracesFunc` 함수 포인터를 올바르게 구현하기 위한 부트스트랩 코드를 추가한다. `factory.go` 파일에 다음 코드를 추가한다.

```go
func createTracesReceiver(_ context.Context, params receiver.Settings, baseCfg component.Config, consumer consumer.Traces) (receiver.Traces, error) {
	return nil, nil
}
```

이제 `receiver.NewFactory` 함수를 사용하여 리시버 팩토리를 인스턴스화하는 데 필요한 모든 컴포넌트가 갖추어졌다. `factory.go` 파일의 `NewFactory()` 함수를 다음과 같이 업데이트한다.

```go
// NewFactory creates a factory for tailtracer receiver.
func NewFactory() receiver.Factory {
	return receiver.NewFactory(
		typeStr,
		createDefaultConfig,
		receiver.WithTraces(createTracesReceiver, component.StabilityLevelAlpha))
}
```

이렇게 변경한 뒤에는 몇 가지 임포트가 빠져 있음을 알 수 있다. 올바른 임포트가 포함된 `factory.go` 파일은 다음과 같아야 한다.

> tailtracer/factory.go

```go
package tailtracer

import (
	"context"
	"time"

	"go.opentelemetry.io/collector/component"
	"go.opentelemetry.io/collector/consumer"
	"go.opentelemetry.io/collector/receiver"
)

var (
	typeStr         = component.MustNewType("tailtracer")
)

const (
	defaultInterval = 1 * time.Minute
)

func createDefaultConfig() component.Config {
	return &Config{
		Interval: string(defaultInterval),
	}
}

func createTracesReceiver(_ context.Context, params receiver.Settings, baseCfg component.Config, consumer consumer.Traces) (receiver.Traces, error) {
	return nil, nil
}

// NewFactory creates a factory for tailtracer receiver.
func NewFactory() receiver.Factory {
	return receiver.NewFactory(
		typeStr,
		createDefaultConfig,
		receiver.WithTraces(createTracesReceiver, component.StabilityLevelAlpha))
}
```

!!! note "작업 확인"

    - `createTracesReceiver` 함수에서 참조하는 `context.Context` 타입을 지원하기 위해 `context` 패키지를 임포트했다.
    - `createTracesReceiver` 함수에서 참조하는 `consumer.Traces` 타입을 지원하기 위해 `go.opentelemetry.io/collector/consumer` 패키지를 임포트했다.
    - 필요한 매개변수와 함께 `receiver.NewFactory()`를 호출하여 생성한 `receiver.Factory`를 반환하도록 `NewFactory()` 함수를 업데이트했다. 생성된 리시버 팩토리는 `receiver.WithTraces(createTracesReceiver, component.StabilityLevelAlpha)` 호출을 통해 트레이스를 처리할 수 있게 된다.


## 리시버 컴포넌트 구현하기 {#리시버-컴포넌트-구현하기}

모든 리시버 API는 현재 컬렉터 프로젝트의 [receiver/receiver.go](https://github.com/open-telemetry/opentelemetry-collector/blob/v0.167.0/receiver/receiver.go) 파일에 선언되어 있다. 파일을 열어 잠시 모든 인터페이스를 훑어본다.

현재 `receiver.Traces`(그리고 형제인 `receiver.Metrics`와 `receiver.Logs`)는 `component.Component`에서 "상속"한 메서드 외에는 어떤 구체적인 메서드도 기술하지 않는다는 점에 주목한다.

이상하게 느껴질 수 있지만, 컬렉터 API는 확장할 수 있도록 만들어졌다는 점을 기억한다. 컴포넌트와 그 시그널은 서로 다른 방식으로 발전할 수 있으며, 이러한 인터페이스는 이를 지원하기 위해 존재한다.

`receiver.Traces`를 만들려면 `component.Component` 인터페이스에 기술된 다음 메서드를 구현해야 한다.

```go
Start(ctx context.Context, host Host) error
Shutdown(ctx context.Context) error
```

두 메서드는 모두 컬렉터가 컴포넌트의 수명 주기의 일부로서 컴포넌트와 통신하는 데 사용하는 이벤트 핸들러로 동작한다.

`Start()` 메서드는 컬렉터가 컴포넌트에 처리를 시작하라고 알리는 신호를 나타낸다. 이 이벤트의 일부로 컬렉터는 다음 정보를 전달한다.

- `context.Context`: 대부분의 경우 리시버는 오래 실행되는 작업을 처리하므로, 이 컨텍스트를 무시하고 context.Background()에서 새 컨텍스트를 만드는 것이 권장된다.
- `Host`: 호스트는 리시버가 실행된 뒤 컬렉터 호스트와 통신할 수 있게 하기 위한 것이다.

`Shutdown()` 메서드는 서비스가 종료되고 있으므로 컴포넌트가 처리를 중지하고 필요한 모든 정리 작업을 수행해야 한다고 컬렉터가 컴포넌트에 알리는 신호를 나타낸다.

- `context.Context`: 종료 작업의 일부로 컬렉터가 전달하는 컨텍스트.

`tailtracer` 폴더에 `trace-receiver.go`라는 새 파일을 만드는 것으로 구현을 시작한다.

```sh
touch tailtracer/trace-receiver.go
```

그런 다음 `tailtracerReceiver`라는 타입의 선언을 다음과 같이 추가한다.

```go
type tailtracerReceiver struct{

}
```

이제 `tailtracerReceiver` 타입이 있으므로, 이 리시버 타입이 `receiver.Traces` 인터페이스를 준수하도록 `Start()`와 `Shutdown()` 메서드를 구현할 수 있다.

> tailtracer/trace-receiver.go

```go
package tailtracer

import (
	"context"
	"go.opentelemetry.io/collector/component"
)

type tailtracerReceiver struct {
}

func (tailtracerRcvr *tailtracerReceiver) Start(ctx context.Context, host component.Host) error {
	return nil
}

func (tailtracerRcvr *tailtracerReceiver) Shutdown(ctx context.Context) error {
	return nil
}
```

!!! note "작업 확인"

    - `Context` 타입과 함수가 선언된 `context` 패키지를 임포트했다.
    - `Host` 타입이 선언된 `go.opentelemetry.io/collector/component` 패키지를 임포트했다.
    - `receiver.Traces` 인터페이스를 준수하기 위해 `Start(ctx context.Context, host component.Host)` 메서드의 부트스트랩 구현을 추가했다.
    - `receiver.Traces` 인터페이스를 준수하기 위해 `Shutdown(ctx context.Context)` 메서드의 부트스트랩 구현을 추가했다.


`Start()` 메서드는 두 개의 참조(`context.Context`와 `component.Host`)를 전달하며, 리시버는 처리 작업의 일부로 사용할 수 있도록 이 참조를 보관해야 할 수 있다.

`context.Context` 참조는 리시버의 처리 작업을 지원하는 새 컨텍스트를 만드는 데 사용해야 한다. `Shutdown()` 메서드에서 컴포넌트를 종료할 때 컨텍스트를 올바르게 마무리할 수 있도록 컨텍스트 취소를 처리하는 가장 좋은 방법을 결정해야 한다.

`component.Host`는 리시버의 전체 수명 주기 동안 유용할 수 있으므로 `tailtracerReceiver` 타입에 이 참조를 보관한다.

위에서 제안한 참조를 보관하기 위한 필드를 포함하면 `tailtracerReceiver` 타입 선언은 다음과 같다.

```go
type tailtracerReceiver struct {
	host   component.Host
	cancel context.CancelFunc
}
```

이제 리시버가 자체 처리 컨텍스트를 올바르게 초기화하고, 취소 함수를 `cancel` 필드에 보관하고, `host` 필드 값을 초기화할 수 있도록 `Start()` 메서드를 업데이트해야 한다. 또한 `cancel` 함수를 호출하여 컨텍스트를 마무리하도록 `Stop()` 메서드도 업데이트한다.

변경한 뒤의 `trace-receiver.go` 파일은 다음과 같다.

> tailtracer/trace-receiver.go

```go
package tailtracer

import (
	"context"
	"go.opentelemetry.io/collector/component"
)

type tailtracerReceiver struct {
	host   component.Host
	cancel context.CancelFunc
}

func (tailtracerRcvr *tailtracerReceiver) Start(ctx context.Context, host component.Host) error {
	tailtracerRcvr.host = host
	ctx = context.Background()
	ctx, tailtracerRcvr.cancel = context.WithCancel(ctx)

	return nil
}

func (tailtracerRcvr *tailtracerReceiver) Shutdown(ctx context.Context) error {
	if tailtracerRcvr.cancel != nil {
		tailtracerRcvr.cancel()
	}
	return nil
}
```

!!! note "작업 확인"

    컬렉터가 전달한 `component.Host` 참조로 `host` 필드를 초기화하는 코드를 추가하여 `Start()` 메서드를 업데이트했다.

    - (컬렉터 API 문서의 제안에 따라) `context.Background()`로 만든 새 컨텍스트를 기반으로 하는 취소 함수를 `cancel` 함수 필드에 설정했다.
    - `cancel()` 컨텍스트 취소 함수 호출을 추가하여 `Shutdown()` 메서드를 업데이트했다.


## 리시버의 팩토리가 전달한 정보 보관하기 {#리시버의-팩토리가-전달한-정보-보관하기}

이제 `receiver.Traces` 인터페이스 메서드를 구현했으므로, `tailtracer` 리시버 컴포넌트는 팩토리가 인스턴스화하고 반환할 준비가 되었다.

`tailtracer/factory.go` 파일을 열고 `createTracesReceiver()` 함수로 이동한다. 팩토리가 리시버가 올바르게 동작하는 데 필요한 참조를 `createTracesReceiver()` 함수 매개변수의 일부로 전달한다는 점에 주목한다. 여기에는 리시버의 구성 설정(`component.Config`), 생성된 트레이스를 소비할 파이프라인의 다음 `Consumer`(`consumer.Traces`), 그리고 컬렉터 로거가 포함된다. 로거는 `tailtracer` 리시버가 의미 있는 이벤트를 추가할 수 있게 하기 위한 것이다(`receiver.Settings`).

이 모든 정보는 팩토리가 리시버를 인스턴스화하는 순간에만 리시버에 제공되므로, `tailtracerReceiver` 타입에는 그 정보를 보관하고 수명 주기의 다른 단계에서 사용하기 위한 필드가 필요하다.

업데이트된 `tailtracerReceiver` 타입 선언이 있는 `trace-receiver.go` 파일은 다음과 같다.

> tailtracer/trace-receiver.go

```go
package tailtracer

import (
	"context"
	"time"
	"go.opentelemetry.io/collector/component"
	"go.opentelemetry.io/collector/consumer"
	"go.uber.org/zap"
)

type tailtracerReceiver struct {
	host         component.Host
	cancel       context.CancelFunc
	logger       *zap.Logger
	nextConsumer consumer.Traces
	config       *Config
}

func (tailtracerRcvr *tailtracerReceiver) Start(ctx context.Context, host component.Host) error {
	tailtracerRcvr.host = host
	ctx = context.Background()
	ctx, tailtracerRcvr.cancel = context.WithCancel(ctx)

	interval, _ := time.ParseDuration(tailtracerRcvr.config.Interval)
	go func() {
		ticker := time.NewTicker(interval)
		defer ticker.Stop()

		for {
			select {
				case <-ticker.C:
					tailtracerRcvr.logger.Info("I should start processing traces now!")
				case <-ctx.Done():
					return
			}
		}
	}()

	return nil
}

func (tailtracerRcvr *tailtracerReceiver) Shutdown(ctx context.Context) error {
	if tailtracerRcvr.cancel != nil {
		tailtracerRcvr.cancel()
	}
	return nil
}
```

!!! note "작업 확인"

    - 파이프라인의 소비자 타입과 인터페이스가 선언된 `go.opentelemetry.io/collector/consumer`를 임포트했다.
    - 컬렉터가 디버깅 기능에 사용하는 `go.uber.org/zap` 패키지를 임포트했다.
    - 리시버 안에서 컬렉터 로거 참조에 접근할 수 있도록 `logger`라는 `zap.Logger` 필드를 추가했다.
    - `tailtracer` 리시버가 생성한 트레이스를 컬렉터 파이프라인에 선언된 다음 소비자로 푸시할 수 있도록 `nextConsumer`라는 `consumer.Traces` 필드를 추가했다.
    - 컬렉터 구성에 정의된 리시버의 구성 설정에 접근할 수 있도록 `config`라는 `Config` 필드를 추가했다.
    - 컬렉터 구성에 정의된 `tailtracer` 리시버의 `interval` 설정 값을 기반으로 `time.Duration`으로 초기화되는 `interval`이라는 변수를 추가했다.
    - `ticker`가 `interval` 변수에 지정된 시간에 도달할 때마다 리시버가 트레이스를 생성할 수 있도록 `ticker` 메커니즘을 구현하는 `go func()`를 추가했다.
    - 리시버가 트레이스를 생성해야 할 때마다 정보 메시지를 생성하도록 `tailtracerRcvr.logger` 필드를 사용했다.


`tailtracerReceiver` 타입은 인스턴스화할 준비가 되었으며, 팩토리가 전달한 모든 의미 있는 정보를 보관한다.

`tailtracer/factory.go` 파일을 열고 `createTracesReceiver()` 함수로 이동한다.

리시버는 파이프라인에 컴포넌트로 선언된 경우에만 인스턴스화되며, 팩토리는 파이프라인의 다음 소비자(프로세서 또는 익스포터)가 유효한지 확인할 책임이 있다. 유효하지 않으면 오류를 생성해야 한다.

`createTracesReceiver()` 함수에는 이 유효성 검사를 수행하는 가드 절이 필요하다.

`tailtracerReceiver` 인스턴스의 `config`와 `logger` 필드를 올바르게 초기화하기 위한 변수도 필요하다.

업데이트된 `createTracesReceiver()` 함수가 있는 `factory.go` 파일은 다음과 같다.

> tailtracer/factory.go

```go
package tailtracer

import (
	"context"
	"time"

	"go.opentelemetry.io/collector/component"
	"go.opentelemetry.io/collector/consumer"
	"go.opentelemetry.io/collector/receiver"
)

var (
	typeStr         = component.MustNewType("tailtracer")
)

const (
	defaultInterval = 1 * time.Minute
)

func createDefaultConfig() component.Config {
	return &Config{
		Interval: string(defaultInterval),
	}
}

func createTracesReceiver(_ context.Context, params receiver.Settings, baseCfg component.Config, consumer consumer.Traces) (receiver.Traces, error) {

	logger := params.Logger
	tailtracerCfg := baseCfg.(*Config)

	traceRcvr := &tailtracerReceiver{
		logger:       logger,
		nextConsumer: consumer,
		config:       tailtracerCfg,
	}

	return traceRcvr, nil
}

// NewFactory creates a factory for tailtracer receiver.
func NewFactory() receiver.Factory {
	return receiver.NewFactory(
		typeStr,
		createDefaultConfig,
		receiver.WithTraces(createTracesReceiver, component.StabilityLevelAlpha))
}
```

!!! note "작업 확인"

    - `logger`라는 변수를 추가하고, `receiver.Settings` 참조에서 `Logger`라는 필드로 사용할 수 있는 컬렉터 로거로 초기화했다.
    - `tailtracerCfg`라는 변수를 추가하고, `component.Config` 참조를 `tailtracer` 리시버의 `Config`로 캐스팅하여 초기화했다.
    - `traceRcvr`라는 변수를 추가하고, 변수에 저장된 팩토리 정보를 사용하는 `tailtracerReceiver` 인스턴스로 초기화했다.
    - `traceRcvr` 인스턴스를 포함하도록 return 문을 업데이트했다.


지금까지 리시버의 뼈대를 모두 구현했다.

## 컬렉터 초기화 과정에 리시버 반영하기 {#컬렉터-초기화-과정에-리시버-반영하기}

리시버가 컬렉터 파이프라인에 참여하려면 모든 컬렉터 컴포넌트가 등록되고 인스턴스화되는, 생성된 `otelcol-dev/components.go` 파일을 일부 업데이트해야 한다.

컬렉터가 초기화 과정의 일부로 `tailtracer` 리시버 팩토리 인스턴스를 올바르게 로드할 수 있도록 이 인스턴스를 `factories` 맵에 추가해야 한다.

이를 지원하도록 변경한 뒤의 `components.go` 파일은 다음과 같다.

> otelcol-dev/components.go

```go
// Code generated by "go.opentelemetry.io/collector/cmd/builder". DO NOT EDIT.

package main

import (
	"go.opentelemetry.io/collector/exporter"
	"go.opentelemetry.io/collector/extension"
	"go.opentelemetry.io/collector/otelcol"
	"go.opentelemetry.io/collector/processor"
	"go.opentelemetry.io/collector/receiver"
	debugexporter "go.opentelemetry.io/collector/exporter/debugexporter"
	otlpexporter "go.opentelemetry.io/collector/exporter/otlpexporter"
	otlpreceiver "go.opentelemetry.io/collector/receiver/otlpreceiver"
	tailtracer "github.com/open-telemetry/opentelemetry-tutorials/trace-receiver/tailtracer" // newly added line
)

func components() (otelcol.Factories, error) {
	var err error
	factories := otelcol.Factories{}

	factories.Extensions, err = otelcol.MakeFactoryMap[extension.Factory](
	)
	if err != nil {
		return otelcol.Factories{}, err
	}

	factories.Receivers, err = otelcol.MakeFactoryMap[receiver.Factory](
		otlpreceiver.NewFactory(),
		tailtracer.NewFactory(), // newly added line
	)
	if err != nil {
		return otelcol.Factories{}, err
	}

	factories.Exporters, err = otelcol.MakeFactoryMap[exporter.Factory](
		debugexporter.NewFactory(),
		otlpexporter.NewFactory(),
	)
	if err != nil {
		return otelcol.Factories{}, err
	}

	factories.Processors, err = otelcol.MakeFactoryMap[processor.Factory](
	)
	if err != nil {
		return otelcol.Factories{}, err
	}

	return factories, nil
}
```

!!! note "작업 확인"

    - 리시버 타입과 함수가 있는 리시버 모듈 `github.com/open-telemetry/opentelemetry-tutorials/trace-receiver/tailtracer`를 임포트했다.
    - `tailtracer` 리시버 팩토리가 `factories` 맵에 올바르게 추가되도록 `tailtracer.NewFactory()` 호출을 `otelcol.MakeFactoryMap()` 호출의 매개변수로 추가했다.


## 리시버 실행 및 디버깅하기 {#리시버-실행-및-디버깅하기}

파이프라인에서 사용하는 리시버 중 하나로 `tailtracer` 리시버가 구성되도록 컬렉터 `config.yaml`이 올바르게 업데이트되었는지 확인한다.

> config.yaml

```yaml
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
  tailtracer: # this line represents the ID of your receiver
    interval: 1m
    number_of_traces: 1

exporters:
  debug:
    verbosity: detailed
  otlp/jaeger:
    endpoint: localhost:14317
    tls:
      insecure: true
    sending_queue:
      batch:

service:
  pipelines:
    traces:
      receivers: [otlp, tailtracer]
      exporters: [otlp/jaeger, debug]
  telemetry:
    logs:
      level: debug
```

`otelcol-dev/components.go` 파일의 코드를 변경했으므로, 업데이트된 컬렉터를 시작할 때는 이전에 생성한 `./otelcol-dev/otelcol-dev` 바이너리 파일 대신 `go run` 명령을 사용해 보자.

```sh
go run ./otelcol-dev --config config.yaml
```

출력은 다음과 같아야 한다.

```log
2023-11-08T21:38:36.621+0800	info	service@v0.88.0/telemetry.go:84	Setting up own telemetry...
2023-11-08T21:38:36.621+0800	info	service@v0.88.0/telemetry.go:201	Serving Prometheus metrics	{"address": ":8888", "level": "Basic"}
2023-11-08T21:38:36.621+0800	info	exporter@v0.88.0/exporter.go:275	Development component. May change in the future.	{"kind": "exporter", "data_type": "traces", "name": "debug"}
2023-11-08T21:38:36.621+0800	debug	exporter@v0.88.0/exporter.go:273	Stable component.	{"kind": "exporter", "data_type": "traces", "name": "otlp/jaeger"}
2023-11-08T21:38:36.621+0800	debug	receiver@v0.88.0/receiver.go:294	Stable component.	{"kind": "receiver", "name": "otlp", "data_type": "traces"}
2023-11-08T21:38:36.621+0800	debug	receiver@v0.88.0/receiver.go:294	Alpha component. May change in the future.	{"kind": "receiver", "name": "tailtracer", "data_type": "traces"}
2023-11-08T21:38:36.622+0800	info	service@v0.88.0/service.go:143	Starting otelcol-dev...	{"Version": "1.0.0", "NumCPU": 10}
2023-11-08T21:38:36.622+0800	info	extensions/extensions.go:33	Starting extensions...

<OMITTED>

2023-11-08T21:38:36.636+0800	info	zapgrpc/zapgrpc.go:178	[core] [Channel #1] Channel Connectivity change to READY	{"grpc_log": true}
2023-11-08T21:39:36.626+0800	info	tailtracer/trace-receiver.go:33	I should start processing traces now!	{"kind": "receiver", "name": "tailtracer", "data_type": "traces"}
2023-11-08T21:40:36.626+0800	info	tailtracer/trace-receiver.go:33	I should start processing traces now!	{"kind": "receiver", "name": "tailtracer", "data_type": "traces"}
...
```

로그에서 볼 수 있듯이 `tailtracer`가 성공적으로 초기화되었다. `tailtracer/trace-receiver.go`에 있는 더미 ticker에 의해 1분마다 `I should start processing traces now!`라는 메시지가 표시된다.

!!! tip

    프로세스를 중지하려면 컬렉터 터미널에서 <kbd>Ctrl + C</kbd>를 누른다.


또한 일반적인 Go 프로젝트를 디버깅하듯이 원하는 IDE를 사용하여 리시버를 디버깅할 수 있다. 다음은 참고용으로 제공하는 [Visual Studio Code](https://code.visualstudio.com/)용 간단한 `launch.json` 파일이다.

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Launch otelcol-dev",
      "type": "go",
      "request": "launch",
      "mode": "auto",
      "program": "${workspaceFolder}/otelcol-dev",
      "args": ["--config", "${workspaceFolder}/config.yaml"]
    }
  ]
}
```

큰 이정표에 도달했으니 이제 폴더 구조가 어떤 모습인지 살펴보자.

```console
.
├── builder-config.yaml
├── config.yaml
├── go.work
├── go.work.sum
├── ocb
├── otelcol-dev
│   ├── components.go
│   ├── components_test.go
│   ├── go.mod
│   ├── go.sum
│   ├── main.go
│   ├── main_others.go
│   ├── main_windows.go
│   └── otelcol-dev
└── tailtracer
    ├── config.go
    ├── factory.go
    ├── go.mod
    └── trace-receiver.go
```

다음 섹션에서는 `tailtracer` 리시버가 마침내 의미 있는 트레이스를 생성할 수 있도록 오픈텔레메트리 트레이스 데이터 모델을 자세히 배운다!

## 컬렉터 트레이스 데이터 모델 {#컬렉터-트레이스-데이터-모델}

SDK를 사용하여 애플리케이션을 계측하고 Jaeger 같은 분산 트레이싱 백엔드에서 트레이스를 관측하고 평가해 보았다면 오픈텔레메트리 트레이스에 익숙할 수 있다.

Jaeger에서 트레이스는 다음과 같이 보인다.

![Jaeger 트레이스](../../../../../opentelemetry/img/docs/tutorials/Jaeger.jpeg.webp)

이것은 Jaeger 트레이스이지만 컬렉터의 트레이스 파이프라인에서 생성되었다. 이를 통해 OTel 트레이스 데이터 모델에 대해 몇 가지를 이해할 수 있다.

- 트레이스는 의존성을 나타내기 위해 계층 구조로 구성된 하나 이상의 스팬으로 이루어진다.
- 스팬은 서비스 내부의 작업이나 서비스 간의 작업, 또는 둘 다를 나타낼 수 있다.

트레이스 리시버에서 트레이스를 만드는 방법은 SDK로 만드는 방법과 약간 다르므로, 먼저 상위 수준의 개념을 검토해 보자.

### 리소스 다루기 {#리소스-다루기}

OTel 세계에서 모든 텔레메트리는 `Resource`에 의해 생성된다. [OTel 명세](https://opentelemetry.io/docs/specs/otel/resource/sdk)에 따른 정의는 다음과 같다.

> `Resource`는 텔레메트리를 생성하는 엔터티를 속성(Attributes)으로 나타낸 불변의 표현이다. 예를 들어 Kubernetes의 컨테이너에서 실행되면서 텔레메트리를 생성하는 프로세스는 파드 이름을 가지며, 네임스페이스에 속하고, 자체 이름이 있는 디플로이먼트의 일부일 수 있다. 이 세 가지 속성을 모두 `Resource`에 포함할 수 있다.

트레이스는 서비스 요청(Jaeger 모델에서 설명하는 Services 엔터티)을 나타내는 데 가장 흔히 사용되며, 서비스는 보통 컴퓨팅 유닛에서 실행되는 프로세스로 구현된다. 그러나 속성을 통해 `Resource`를 기술하는 OTel API의 접근 방식은 ATM, IoT 센서 등 필요한 모든 엔터티를 나타낼 수 있을 만큼 유연하다.

따라서 트레이스가 존재하려면 `Resource`가 그 트레이스를 시작해야 한다고 말해도 무방하다.

이 튜토리얼에서는 서로 다른 두 주(예: 일리노이와 캘리포니아)에 있는 ATM이 계좌의 백엔드 시스템에 접근하여 잔액 조회, 입금, 출금 작업을 실행하는 것을 보여 주는 텔레메트리가 있는 시스템을 시뮬레이션한다. 이를 위해 ATM과 백엔드 시스템을 나타내는 `Resource` 타입을 만드는 코드를 구현한다.

`tailtracer` 폴더 안에 `model.go`라는 파일을 만든다.

```sh
touch tailtracer/model.go
```

이제 `model.go` 파일에 `Atm`과 `BackendSystem` 타입의 정의를 다음과 같이 추가한다.

> tailtracer/model.go

```go
package tailtracer

type Atm struct{
	ID           int64
	Version      string
	Name         string
	StateID      string
	SerialNumber string
	ISPNetwork   string
}

type BackendSystem struct{
	Version       string
	ProcessName   string
	OSType        string
	OSVersion     string
	CloudProvider string
	CloudRegion   string
	Endpoint      string
}
```

이 타입은 관측 대상 시스템에 나타나는 그대로의 엔터티를 나타내기 위한 것이다. 여기에는 `Resource` 정의의 일부로 트레이스에 추가하면 매우 의미 있는 정보가 들어 있다. 이 타입의 인스턴스를 생성하는 몇 가지 헬퍼 함수를 추가한다.

헬퍼 함수를 추가한 `model.go` 파일은 다음과 같다.

> tailtracer/model.go

```go
package tailtracer

import (
	"math/rand"
)

type Atm struct{
	ID           int64
	Version      string
	Name         string
	StateID      string
	SerialNumber string
	ISPNetwork   string
}

type BackendSystem struct{
	Version       string
	ProcessName   string
	OSType        string
	OSVersion     string
	CloudProvider string
	CloudRegion   string
	Endpoint      string
}

func generateAtm() Atm{
	i := getRandomNumber(1, 2)
	var newAtm Atm

	switch i {
		case 1:
			newAtm = Atm{
				ID: 111,
				Name: "ATM-111-IL",
				SerialNumber: "atmxph-2022-111",
				Version: "v1.0",
				ISPNetwork: "comcast-chicago",
				StateID: "IL",

			}

		case 2:
			newAtm = Atm{
				ID: 222,
				Name: "ATM-222-CA",
				SerialNumber: "atmxph-2022-222",
				Version: "v1.0",
				ISPNetwork: "comcast-sanfrancisco",
				StateID: "CA",
			}
	}

	return newAtm
}

func generateBackendSystem() BackendSystem{
	i := getRandomNumber(1, 3)

	newBackend := BackendSystem{
		ProcessName: "accounts",
		Version: "v2.5",
		OSType: "lnx",
		OSVersion: "4.16.10-300.fc28.x86_64",
		CloudProvider: "amzn",
		CloudRegion: "us-east-2",
	}

	switch i {
		case 1:
		 	newBackend.Endpoint = "api/v2.5/balance"
		case 2:
		  	newBackend.Endpoint = "api/v2.5/deposit"
		case 3:
			newBackend.Endpoint = "api/v2.5/withdrawn"

	}

	return newBackend
}

func getRandomNumber(min int, max int) int {
	i := (rand.Intn(max - min + 1) + min)
	return i
}
```

!!! note "작업 확인"

    - `generateRandomNumber` 함수의 구현을 지원하기 위해 `math/rand` 패키지를 임포트했다.
    - `Atm` 타입을 인스턴스화하고 `StateID`의 값으로 일리노이나 캘리포니아를 무작위로 할당하며, 그에 해당하는 `ISPNetwork` 값도 함께 할당하는 `generateAtm` 함수를 추가했다.
    - `BackendSystem` 타입의 인스턴스를 만들고 `Endpoint` 필드에 서비스 엔드포인트 값을 무작위로 할당하는 `generateBackendSystem` 함수를 추가했다.
    - 지정된 범위 안에서 난수를 생성하는 `generateRandomNumber` 함수를 추가했다.


이제 텔레메트리를 생성하는 엔터티를 나타내는 객체 인스턴스를 생성하는 함수가 있으므로, 그 엔터티를 OTel 컬렉터 세계에서 표현할 준비가 되었다.

컬렉터 API는 `pdata` 패키지 아래에 중첩된 `ptrace`라는 패키지를 제공한다. 여기에는 컬렉터 파이프라인 컴포넌트에서 트레이스를 다루는 데 필요한 모든 타입, 인터페이스, 헬퍼 함수가 포함되어 있다.

`tailtracer/model.go` 파일을 열고 `ptrace` 패키지의 기능에 접근할 수 있도록 `import` 절에 `go.opentelemetry.io/collector/pdata/ptrace`를 추가한다.

`Resource`를 정의하기 전에, 컬렉터 파이프라인을 통해 트레이스를 전파하는 역할을 하는 `ptrace.Traces`를 만들어야 한다. 헬퍼 함수 `ptrace.NewTraces()`를 사용하여 인스턴스화할 수 있다. 또한 트레이스에 관련된 텔레메트리 소스를 나타내는 데이터를 갖기 위해 `Atm`과 `BackendSystem` 타입의 인스턴스를 만들어야 한다.

`tailtracer/model.go` 파일을 열고 다음 함수를 추가한다.

```go
func generateTraces(numberOfTraces int) ptrace.Traces{
	traces := ptrace.NewTraces()

	for i := 0; i < numberOfTraces; i++{
		newAtm := generateAtm()
		newBackendSystem := generateBackendSystem()
	}

	return traces
}
```

지금쯤이면 트레이스가 스팬으로 이루어진다는 이야기를 충분히 듣고 읽었을 것이다. SDK에서 제공하는 함수와 타입으로 스팬을 만드는 계측 코드를 작성해 보았을 수도 있다. 그러나 컬렉터 API에서 트레이스를 만드는 데 다른 타입의 "스팬"도 관련된다는 사실은 모를 수 있다.

먼저 리소스와, 그 리소스가 트레이스에 참여하는 동안 시작했거나 수신한 모든 작업을 나타내는 `ptrace.ResourceSpans`라는 타입부터 시작한다. 정의는 [/pdata/ptrace/generated_resourcespans.go](https://github.com/open-telemetry/opentelemetry-collector/blob/v0.167.0/pdata/ptrace/generated_resourcespans.go) 파일에서 찾을 수 있다.

`ptrace.Traces`에는 `ptrace.ResourceSpansSlice`라는 헬퍼 타입의 인스턴스를 반환하는 `ResourceSpans()`라는 메서드가 있다. `ptrace.ResourceSpansSlice` 타입에는 `ptrace.ResourceSpans`의 배열을 다루는 데 도움이 되는 메서드가 있다. 이 배열에는 트레이스가 나타내는 요청에 참여하는 `Resource` 엔터티의 수만큼 항목이 들어 있다.

`ptrace.ResourceSpansSlice`에는 새 `ptrace.ResourceSpan`을 배열에 추가하고 그 참조를 반환하는 `AppendEmpty()`라는 메서드가 있다.

`ptrace.ResourceSpan`의 인스턴스를 얻은 뒤에는 `Resource()`라는 메서드를 사용한다. 이 메서드는 `ResourceSpan`과 연결된 `pcommon.Resource`의 인스턴스를 반환한다.

`generateTrace()` 함수를 다음과 같이 변경한다.

- `ResourceSpan`을 나타내는 `resourceSpan`이라는 변수를 추가한다.
- `ResourceSpan`과 연결된 `pcommon.Resource`를 나타내는 `atmResource`라는 변수를 추가한다.
- 위에서 언급한 메서드를 사용하여 두 변수를 각각 초기화한다.

변경 사항을 구현한 뒤 함수는 다음과 같아야 한다.

```go
func generateTraces(numberOfTraces int) ptrace.Traces{
	traces := ptrace.NewTraces()

	for i := 0; i < numberOfTraces; i++{
		newAtm := generateAtm()
		newBackendSystem := generateBackendSystem()

		resourceSpan := traces.ResourceSpans().AppendEmpty()
		atmResource := resourceSpan.Resource()
	}

	return traces
}
```

!!! note "작업 확인"

    - `resourceSpan` 변수를 추가하고 `traces.ResourceSpans().AppendEmpty()` 호출이 반환한 `ResourceSpan` 참조로 초기화했다.
    - `atmResource` 변수를 추가하고 `resourceSpan.Resource()` 호출이 반환한 `pcommon.Resource` 참조로 초기화했다.


### 속성으로 리소스 기술하기 {#속성으로-리소스-기술하기}

컬렉터 API는 `pdata` 패키지 아래에 중첩된 `pcommon`이라는 패키지를 제공한다. 여기에는 `Resource`를 기술하는 데 필요한 모든 타입과 헬퍼 함수가 들어 있다.

컬렉터의 맥락에서 `Resource`는 `pcommon.Map` 타입으로 표현되는 키/값 쌍 형식의 속성으로 기술된다.

`pcommon.Map` 타입의 정의와, 지원되는 형식을 사용하여 속성 값을 만드는 관련 헬퍼 함수는 컬렉터 GitHub 프로젝트의 [/pdata/pcommon/map.go](https://github.com/open-telemetry/opentelemetry-collector/blob/v0.167.0/pdata/pcommon/map.go) 파일에서 확인할 수 있다.

키/값 쌍은 `Resource` 데이터를 모델링하는 데 많은 유연성을 제공한다. OTel 명세에는 표현해야 할 수 있는 다양한 타입의 텔레메트리 생성 엔터티를 정리하고 이들 사이의 충돌을 최소화하는 데 도움이 되는 지침이 마련되어 있다.

이 지침은 [리소스 시맨틱 컨벤션](https://opentelemetry.io/docs/specs/semconv/resource/)이라고 하며 OTel 명세에 문서화되어 있다.

자체 텔레메트리 생성 엔터티를 나타내기 위해 자체 속성을 만들 때는 명세에서 제공하는 다음 지침을 따라야 한다.

> 속성은 기술하는 개념의 타입에 따라 논리적으로 묶인다. 같은 그룹의 속성에는 점으로 끝나는 공통 접두사가 있다. 예를 들어 Kubernetes 프로퍼티를 기술하는 모든 속성은 `k8s.`으로 시작한다.

먼저 `tailtracer/model.go` 파일을 열고 `pcommon` 패키지의 기능에 접근할 수 있도록 `import` 절에 `go.opentelemetry.io/collector/pdata/pcommon`을 추가해 보자.

이제 `Atm` 인스턴스에서 필드 값을 읽어 `pcommon.Resource` 인스턴스에 ("atm." 접두사로 묶은) 속성으로 쓰는 함수를 추가한다. 함수는 다음과 같다.

```go
func fillResourceWithAtm(resource *pcommon.Resource, atm Atm){
   atmAttrs := resource.Attributes()
   atmAttrs.PutInt("atm.id", atm.ID)
   atmAttrs.PutStr("atm.stateid", atm.StateID)
   atmAttrs.PutStr("atm.ispnetwork", atm.ISPNetwork)
   atmAttrs.PutStr("atm.serialnumber", atm.SerialNumber)
}
```

!!! note "작업 확인"

    - `atmAttrs`라는 변수를 선언하고 `resource.Attributes()` 호출이 반환한 `pcommon.Map` 참조로 초기화했다.
    - `pcommon.Map`의 `PutInt()`와 `PutStr()` 메서드를 사용하여 그에 해당하는 `Atm` 필드 타입을 기반으로 int 및 string 속성을 추가했다. 이 속성들은 `Atm` 엔터티에 고유하고 이 엔터티만 나타내므로 모두 `atm.` 접두사로 묶여 있다는 점에 주목한다.


리소스 시맨틱 컨벤션에는 [컴퓨팅 유닛](https://opentelemetry.io/docs/specs/semconv/resource/#compute-unit), [환경](https://opentelemetry.io/docs/specs/semconv/resource/#compute-unit) 등 여러 도메인에 공통으로 적용할 수 있는 텔레메트리 생성 엔터티를 나타내기 위한 규정된 속성 이름과 잘 알려진 값도 있다.

`BackendSystem` 엔터티에는 [운영 체제](https://opentelemetry.io/docs/specs/semconv/resource/os/) 및 [클라우드](https://opentelemetry.io/docs/specs/semconv/resource/cloud/)와 관련된 정보를 나타내는 필드가 있다. 이 정보를 `Resource`에 나타내기 위해 리소스 시맨틱 컨벤션에서 지정한 속성 이름과 값을 사용한다.

리소스 시맨틱 컨벤션의 키와 잘 알려진 값은 오픈텔레메트리 시맨틱 컨벤션 패키지에 정의되어 있다. [`go.opentelemetry.io/otel/semconv/v1.43.0`](https://pkg.go.dev/go.opentelemetry.io/otel/semconv/v1.43.0)

`BackendSystem` 인스턴스에서 필드 값을 읽어 `pcommon.Resource` 인스턴스에 속성으로 쓰는 함수를 만들어 보자. `tailtracer/model.go` 파일을 열고 다음 함수를 추가한다.

```go
func fillResourceWithBackendSystem(resource *pcommon.Resource, backend BackendSystem){
	backendAttrs := resource.Attributes()
	var osType, cloudProvider string

	switch {
		case backend.CloudProvider == "amzn":
			cloudProvider = semconv.CloudProviderAWS.Value.AsString()
		case backend.CloudProvider == "mcrsft":
			cloudProvider = semconv.CloudProviderAzure.Value.AsString()
		case backend.CloudProvider == "gogl":
			cloudProvider = semconv.CloudProviderGCP.Value.AsString()
	}

	backendAttrs.PutStr(string(semconv.CloudProviderKey), cloudProvider)
	backendAttrs.PutStr(string(semconv.CloudRegionKey), backend.CloudRegion)

	switch {
		case backend.OSType == "lnx":
			osType = semconv.OSTypeLinux.Value.AsString()
		case backend.OSType == "wndws":
			osType = semconv.OSTypeWindows.Value.AsString()
		case backend.OSType == "slrs":
			osType = semconv.OSTypeSolaris.Value.AsString()
	}

	backendAttrs.PutStr(string(semconv.OSTypeKey), osType)
	backendAttrs.PutStr(string(semconv.OSVersionKey), backend.OSVersion)
 }
```

`Atm`과 `BackendSystem` 엔터티 이름을 나타내는 `pcommon.Resource`에 "atm.name"이나 "backendsystem.name"이라는 속성을 추가하지 않았다는 점에 주목한다. 이는 OTel 트레이스 명세와 호환되는 (전부라고까지는 할 수 없더라도) 대부분의 분산 트레이싱 백엔드 시스템이 트레이스에 기술된 `pcommon.Resource`를 `Service`로 해석하기 때문이다. 따라서 이들은 리소스 시맨틱 컨벤션의 규정대로 `pcommon.Resource`에 `service.name`이라는 필수 속성이 있을 것으로 기대한다.

`Atm`과 `BackendSystem` 엔터티 모두의 버전 정보를 나타내기 위해 필수가 아닌 `service.version`이라는 속성도 사용한다.

"service." 그룹 속성을 올바르게 할당하는 코드를 추가한 뒤의 `tailtracer/model.go` 파일은 다음과 같다.

> tailtracer/model.go

```go
package tailtracer

import (
	"math/rand"
	"time"

	"go.opentelemetry.io/collector/pdata/pcommon"
	"go.opentelemetry.io/collector/pdata/ptrace"
	"go.opentelemetry.io/otel/semconv/v1.43.0"
)

type Atm struct {
	ID           int64
	Version      string
	Name         string
	StateID      string
	SerialNumber string
	ISPNetwork   string
}

type BackendSystem struct {
	Version       string
	ProcessName   string
	OSType        string
	OSVersion     string
	CloudProvider string
	CloudRegion   string
	Endpoint      string
}

func generateAtm() Atm {
	i := getRandomNumber(1, 2)
	var newAtm Atm

	switch i {
	case 1:
		newAtm = Atm{
			ID:           111,
			Name:         "ATM-111-IL",
			SerialNumber: "atmxph-2022-111",
			Version:      "v1.0",
			ISPNetwork:   "comcast-chicago",
			StateID:      "IL",
		}

	case 2:
		newAtm = Atm{
			ID:           222,
			Name:         "ATM-222-CA",
			SerialNumber: "atmxph-2022-222",
			Version:      "v1.0",
			ISPNetwork:   "comcast-sanfrancisco",
			StateID:      "CA",
		}
	}

	return newAtm
}

func generateBackendSystem() BackendSystem {
	i := getRandomNumber(1, 3)

	newBackend := BackendSystem{
		ProcessName:   "accounts",
		Version:       "v2.5",
		OSType:        "lnx",
		OSVersion:     "4.16.10-300.fc28.x86_64",
		CloudProvider: "amzn",
		CloudRegion:   "us-east-2",
	}

	switch i {
	case 1:
		newBackend.Endpoint = "api/v2.5/balance"
	case 2:
		newBackend.Endpoint = "api/v2.5/deposit"
	case 3:
		newBackend.Endpoint = "api/v2.5/withdrawn"
	}

	return newBackend
}

func getRandomNumber(min int, max int) int {
	i := (rand.Intn(max-min+1) + min)
	return i
}

func generateTraces(numberOfTraces int) ptrace.Traces {
	traces := ptrace.NewTraces()

	for i := 0; i < numberOfTraces; i++ {
		newAtm := generateAtm()
		newBackendSystem := generateBackendSystem()

		resourceSpan := traces.ResourceSpans().AppendEmpty()
		atmResource := resourceSpan.Resource()
		fillResourceWithAtm(&atmResource, newAtm)

		resourceSpan = traces.ResourceSpans().AppendEmpty()
		backendResource := resourceSpan.Resource()
		fillResourceWithBackendSystem(&backendResource, newBackendSystem)
	}

	return traces
}

func fillResourceWithAtm(resource *pcommon.Resource, atm Atm) {
	atmAttrs := resource.Attributes()
	atmAttrs.PutInt("atm.id", atm.ID)
	atmAttrs.PutStr("atm.stateid", atm.StateID)
	atmAttrs.PutStr("atm.ispnetwork", atm.ISPNetwork)
	atmAttrs.PutStr("atm.serialnumber", atm.SerialNumber)
	atmAttrs.PutStr(string(semconv.ServiceNameKey), atm.Name)
	atmAttrs.PutStr(string(semconv.ServiceVersionKey), atm.Version)

}

func fillResourceWithBackendSystem(resource *pcommon.Resource, backend BackendSystem) {
	backendAttrs := resource.Attributes()
	var osType, cloudProvider string

	switch {
	case backend.CloudProvider == "amzn":
		cloudProvider = semconv.CloudProviderAWS.Value.AsString()
	case backend.CloudProvider == "mcrsft":
		cloudProvider = semconv.CloudProviderAzure.Value.AsString()
	case backend.CloudProvider == "gogl":
		cloudProvider = semconv.CloudProviderGCP.Value.AsString()
	}

	backendAttrs.PutStr(string(semconv.CloudProviderKey), cloudProvider)
	backendAttrs.PutStr(string(semconv.CloudRegionKey), backend.CloudRegion)

	switch {
	case backend.OSType == "lnx":
		osType = semconv.OSTypeLinux.Value.AsString()
	case backend.OSType == "wndws":
		osType = semconv.OSTypeWindows.Value.AsString()
	case backend.OSType == "slrs":
		osType = semconv.OSTypeSolaris.Value.AsString()
	}

	backendAttrs.PutStr(string(semconv.OSTypeKey), osType)
	backendAttrs.PutStr(string(semconv.OSVersionKey), backend.OSVersion)

	backendAttrs.PutStr(string(semconv.ServiceNameKey), backend.ProcessName)
	backendAttrs.PutStr(string(semconv.ServiceVersionKey), backend.Version)
}
```

!!! note "작업 확인"

    - `Atm` 엔터티를 나타내는 `pcommon.Resource`에 "service.name"과 "service.version" 속성을 올바르게 할당하는 줄을 추가하여 `fillResourceWithAtm()` 함수를 업데이트했다.
    - `BackendSystem` 엔터티를 나타내는 `pcommon.Resource`에 "service.name"과 "service.version" 속성을 올바르게 할당하는 줄을 추가하여 `fillResourceWithBackendSystem()` 함수를 업데이트했다.
    - `pcommon.Resource`를 올바르게 인스턴스화하고 `fillResourceWithAtm()`과 `fillResourceWithBackendSystem()` 함수를 사용하여 `Atm`과 `BackendSystem` 엔터티 모두의 속성 정보를 채우는 줄을 추가하여 `generateTraces` 함수를 업데이트했다.


### 스팬으로 작업 표현하기 {#스팬으로-작업-표현하기}

이제 `Atm`과 `BackendSystem` 엔터티를 나타내는 속성으로 각각의 `Resource`가 올바르게 채워진 `ResourceSpan` 인스턴스가 있다. 이제 각 `Resource`가 트레이스의 일부로 실행하는 작업을 `ResourceSpan`에 표현할 준비가 되었다.

OTel 세계에서 시스템이 텔레메트리를 생성하려면 수동으로, 또는 계측 라이브러리를 통해 자동으로 계측되어야 한다.

계측 라이브러리는 트레이스에 참여하는 작업이 발생하는 범위(계측 범위라고도 함)를 설정하고, 그 작업을 트레이스의 컨텍스트에서 스팬으로 기술하는 역할을 한다.

`pdata.ResourceSpans`에는 `ptrace.ScopeSpansSlice`라는 헬퍼 타입의 인스턴스를 반환하는 `ScopeSpans()`라는 메서드가 있다. `ptrace.ScopeSpansSlice` 타입에는 `ptrace.ScopeSpans`의 배열을 다루는 데 도움이 되는 메서드가 있다. 이 배열에는 서로 다른 계측 범위와 그 범위가 트레이스의 컨텍스트 안에서 생성한 스팬을 나타내는 `ptrace.ScopeSpan`의 수만큼 항목이 들어 있다.

`ptrace.ScopeSpansSlice`에는 새 `ptrace.ScopeSpans`를 배열에 추가하고 그 참조를 반환하는 `AppendEmpty()`라는 메서드가 있다.

ATM 시스템의 계측 범위와 그 스팬을 나타내는 `ptrace.ScopeSpans`를 인스턴스화하는 함수를 만들어 보자. `tailtracer/model.go` 파일을 열고 다음 함수를 추가한다.

```go
func appendAtmSystemInstrScopeSpans(resourceSpans *ptrace.ResourceSpans) ptrace.ScopeSpans {
	scopeSpans := resourceSpans.ScopeSpans().AppendEmpty()

	return scopeSpans
}
```

`ptrace.ScopeSpans`에는 스팬을 생성한 계측 범위를 나타내는 `pcommon.InstrumentationScope` 인스턴스에 대한 참조를 반환하는 `Scope()`라는 메서드가 있다.

`pcommon.InstrumentationScope`에는 계측 범위를 기술하는 다음 메서드가 있다.

- `SetName(v string)`은 계측 라이브러리의 이름을 설정한다.

- `SetVersion(v string)`은 계측 라이브러리의 버전을 설정한다.

- `Name() string`은 계측 라이브러리와 연결된 이름을 반환한다.

- `Version() string`은 계측 라이브러리와 연결된 버전을 반환한다.

새 `ptrace.ScopeSpans`에 대한 계측 범위의 이름과 버전을 설정할 수 있도록 `appendAtmSystemInstrScopeSpans` 함수를 업데이트해 보자. 업데이트한 뒤의 `appendAtmSystemInstrScopeSpans`는 다음과 같다.

```go
func appendAtmSystemInstrScopeSpans(resourceSpans *ptrace.ResourceSpans) ptrace.ScopeSpans {
	scopeSpans := resourceSpans.ScopeSpans().AppendEmpty()
	scopeSpans.Scope().SetName("atm-system")
	scopeSpans.Scope().SetVersion("v1.0")
	return scopeSpans
}
```

이제 `generateTraces` 함수를 업데이트하여 `Atm`과 `BackendSystem` 엔터티가 모두 사용하는 계측 범위를 나타내는 변수를 추가하고 `appendAtmSystemInstrScopeSpans()`로 초기화할 수 있다. 업데이트한 뒤의 `generateTraces()`는 다음과 같다.

```go
func generateTraces(numberOfTraces int) ptrace.Traces{
	traces := ptrace.NewTraces()

	for i := 0; i < numberOfTraces; i++{
		newAtm := generateAtm()
		newBackendSystem := generateBackendSystem()

		resourceSpan := traces.ResourceSpans().AppendEmpty()
		atmResource := resourceSpan.Resource()
		fillResourceWithAtm(&atmResource, newAtm)

		atmInstScope := appendAtmSystemInstrScopeSpans(&resourceSpan)

		resourceSpan = traces.ResourceSpans().AppendEmpty()
		backendResource := resourceSpan.Resource()
		fillResourceWithBackendSystem(&backendResource, newBackendSystem)

		backendInstScope := appendAtmSystemInstrScopeSpans(&resourceSpan)
	}

	return traces
}
```

이제 시스템의 텔레메트리 생성 엔터티와, 작업을 식별하고 시스템의 트레이스를 생성하는 역할을 하는 계측 범위를 나타내는 데 필요한 모든 것이 갖추어졌다. 다음 단계는 주어진 계측 범위가 트레이스의 일부로 생성한 작업을 나타내는 스팬을 만드는 것이다.

`ptrace.ScopeSpans`에는 `ptrace.SpanSlice`라는 헬퍼 타입의 인스턴스를 반환하는 `Spans()`라는 메서드가 있다. `ptrace.SpanSlice` 타입에는 `ptrace.Span`의 배열을 다루는 데 도움이 되는 메서드가 있다. 이 배열에는 계측 범위가 트레이스의 일부로 식별하고 기술할 수 있었던 작업의 수만큼 항목이 들어 있다.

`ptrace.SpanSlice`에는 새 `ptrace.Span`을 배열에 추가하고 그 참조를 반환하는 `AppendEmpty()`라는 메서드가 있다.

`ptrace.Span`에는 작업을 기술하는 다음 메서드가 있다.

- `SetTraceID(v pcommon.TraceID)`는 이 스팬이 연결된 트레이스를 고유하게 식별하는 `pcommon.TraceID`를 설정한다.

- `SetSpanID(v pcommon.SpanID)`는 연결된 트레이스의 컨텍스트에서 이 스팬을 고유하게 식별하는 `pcommon.SpanID`를 설정한다.

- `SetParentSpanID(v pcommon.SpanID)`는 이 스팬이 나타내는 작업이 부모의 일부로(중첩되어) 실행되는 경우 부모 스팬/작업의 `pcommon.SpanID`를 설정한다.

- `SetName(v string)`은 스팬의 작업 이름을 설정한다.

- `SetKind(v ptrace.SpanKind)`는 스팬이 나타내는 작업의 종류를 정의하는 `ptrace.SpanKind`를 설정한다.

- `SetStartTimestamp(v pcommon.Timestamp)`는 스팬과 연결된 작업이 시작된 날짜와 시간을 나타내는 `pcommon.Timestamp`를 설정한다.

- `SetEndTimestamp(v pcommon.Timestamp)`는 스팬과 연결된 작업이 종료된 날짜와 시간을 나타내는 `pcommon.Timestamp`를 설정한다.

위의 메서드에서 볼 수 있듯이 `ptrace.Span`은 두 개의 필수 ID로 고유하게 식별된다. 하나는 `pcommon.SpanID` 타입으로 표현되는 스팬 자체의 고유 ID이고, 다른 하나는 `pcommon.TraceID` 타입으로 표현되는, 스팬이 연결된 트레이스의 ID이다.

`pcommon.TraceID`는 16바이트 배열로 표현되는 전역적으로 고유한 ID를 담아야 하며 [W3C Trace Context 명세](https://www.w3.org/TR/trace-context/#trace-id)를 따라야 한다. `pcommon.SpanID`는 연결된 트레이스의 컨텍스트에서 고유한 ID이며 8바이트 배열로 표현된다.

`pcommon` 패키지는 스팬 ID를 생성하기 위한 다음 타입을 제공한다.

- `type TraceID [16]byte`

- `type SpanID [8]byte`

이 튜토리얼에서는 `pcommon.TraceID`에는 `github.com/google/uuid` 패키지의 함수를 사용하고, `pcommon.SpanID`를 무작위로 생성하는 데는 `crypto/rand` 패키지의 함수를 사용하여 ID를 만든다. 먼저 `tailtracer/model.go` 파일을 열고 `import` 문에 두 패키지를 추가한다. 그런 다음 두 ID를 생성하는 데 도움이 되는 다음 함수를 추가한다.

```go
import (
	crand "crypto/rand"
	"math/rand"
  	...
)

func NewTraceID() pcommon.TraceID {
	return pcommon.TraceID(uuid.New())
}

func NewSpanID() pcommon.SpanID {
	var rngSeed int64
	_ = binary.Read(crand.Reader, binary.LittleEndian, &rngSeed)
	randSource := rand.New(rand.NewSource(rngSeed))

	var sid [8]byte
	randSource.Read(sid[:])
	spanID := pcommon.SpanID(sid)

	return spanID
}
```

!!! note "작업 확인"

    - `math/rand`와의 충돌을 피하기 위해 `crypto/rand`를 `crand`로 임포트했다.
    - 트레이스 ID와 스팬 ID를 각각 생성하는 새 함수 `NewTraceID()`와 `NewSpanID()`를 추가했다.


이제 스팬을 올바르게 식별할 방법이 있으므로, 시스템의 엔터티 내부와 엔터티 간의 작업을 나타내는 스팬을 만들기 시작할 수 있다.

`generateBackendSystem()` 함수의 일부로, `BackEndSystem` 엔터티가 시스템에 서비스로 제공할 수 있는 작업을 무작위로 할당했다. 다음으로 `tailtracer/model.go` 파일을 열고, 트레이스를 만들고 `BackendSystem` 작업을 나타내는 스팬을 추가하는 역할을 하는 `appendTraceSpans()`라는 함수를 살펴본다. `appendTraceSpans()` 함수의 초기 구현은 다음과 같다.

```go
func appendTraceSpans(backend *BackendSystem, backendScopeSpans *ptrace.ScopeSpans, atmScopeSpans *ptrace.ScopeSpans) {
	traceId := NewTraceID()
	backendSpanId := NewSpanID()

	backendDuration, _ := time.ParseDuration("1s")
	backendSpanStartTime := time.Now()
	backendSpanFinishTime := backendSpanStartTime.Add(backendDuration)

	backendSpan := backendScopeSpans.Spans().AppendEmpty()
	backendSpan.SetTraceID(traceId)
	backendSpan.SetSpanID(backendSpanId)
	backendSpan.SetName(backend.Endpoint)
	backendSpan.SetKind(ptrace.SpanKindServer)
	backendSpan.SetStartTimestamp(pcommon.NewTimestampFromTime(backendSpanStartTime))
	backendSpan.SetEndTimestamp(pcommon.NewTimestampFromTime(backendSpanFinishTime))
}
```

!!! note "작업 확인"

    - 트레이스 ID와 스팬 ID를 각각 나타내는 `traceId`와 `backendSpanId` 변수를 추가하고 앞에서 만든 헬퍼 함수로 초기화했다.
    - 작업의 시작 시간과 종료 시간을 나타내는 `backendSpanStartTime`과 `backendSpanFinishTime`을 추가했다. 이 튜토리얼에서 모든 `BackendSystem` 작업은 1초가 걸린다.
    - 이 작업을 나타내는 `ptrace.Span`의 인스턴스를 담는 `backendSpan`이라는 변수를 추가했다.
    - `BackendSystem` 인스턴스의 `Endpoint` 필드 값으로 스팬의 `Name`을 설정했다.
    - 스팬의 `Kind`를 `ptrace.SpanKindServer`로 설정했다. SpanKind를 올바르게 정의하는 방법을 이해하려면 트레이스 명세의 [SpanKind 섹션](https://opentelemetry.io/docs/specs/otel/trace/api/#spankind)을 참고한다.
    - 위에서 언급한 모든 메서드를 사용하여 `BackendSystem` 작업을 나타내는 적절한 값으로 `ptrace.Span`을 채웠다.


`appendTraceSpans()` 함수의 매개변수로 `ptrace.ScopeSpans`에 대한 참조가 두 개 있지만 그중 하나만 사용했다는 것을 알아챘을 수 있다. 지금은 신경 쓰지 않아도 된다. 나중에 다시 다룬다.

다음으로 `appendTraceSpans()` 함수를 호출하여 트레이스를 생성할 수 있도록 `generateTraces()` 함수를 업데이트한다. 업데이트된 `generateTraces()` 함수는 다음과 같다.

```go
func generateTraces(numberOfTraces int) ptrace.Traces {
	traces := ptrace.NewTraces()

	for i := 0; i < numberOfTraces; i++ {
		newAtm := generateAtm()
		newBackendSystem := generateBackendSystem()

		resourceSpan := traces.ResourceSpans().AppendEmpty()
		atmResource := resourceSpan.Resource()
		fillResourceWithAtm(&atmResource, newAtm)

		atmInstScope := appendAtmSystemInstrScopeSpans(&resourceSpan)

		resourceSpan = traces.ResourceSpans().AppendEmpty()
		backendResource := resourceSpan.Resource()
		fillResourceWithBackendSystem(&backendResource, newBackendSystem)

		backendInstScope := appendAtmSystemInstrScopeSpans(&resourceSpan)

		appendTraceSpans(&newBackendSystem, &backendInstScope, &atmInstScope)
	}

	return traces
}
```

이제 `BackendSystem` 엔터티와 그 작업이 올바른 트레이스 컨텍스트 안에서 스팬으로 표현되었다! 다음으로 프로세서나 익스포터인 다음 소비자가 트레이스를 받아 처리할 수 있도록, 생성된 트레이스를 파이프라인을 통해 푸시해야 한다.

`tailtracer/model.go` 파일은 다음과 같다.

> tailtracer/model.go

```go
package tailtracer

import (
	crand "crypto/rand"
	"encoding/binary"
	"math/rand"
	"time"

	"github.com/google/uuid"
	"go.opentelemetry.io/collector/pdata/pcommon"
	"go.opentelemetry.io/collector/pdata/ptrace"
	"go.opentelemetry.io/otel/semconv/v1.43.0"
)

type Atm struct {
	ID           int64
	Version      string
	Name         string
	StateID      string
	SerialNumber string
	ISPNetwork   string
}

type BackendSystem struct {
	Version       string
	ProcessName   string
	OSType        string
	OSVersion     string
	CloudProvider string
	CloudRegion   string
	Endpoint      string
}

func generateAtm() Atm {
	i := getRandomNumber(1, 2)
	var newAtm Atm

	switch i {
	case 1:
		newAtm = Atm{
			ID:           111,
			Name:         "ATM-111-IL",
			SerialNumber: "atmxph-2022-111",
			Version:      "v1.0",
			ISPNetwork:   "comcast-chicago",
			StateID:      "IL",
		}

	case 2:
		newAtm = Atm{
			ID:           222,
			Name:         "ATM-222-CA",
			SerialNumber: "atmxph-2022-222",
			Version:      "v1.0",
			ISPNetwork:   "comcast-sanfrancisco",
			StateID:      "CA",
		}
	}

	return newAtm
}

func generateBackendSystem() BackendSystem {
	i := getRandomNumber(1, 3)

	newBackend := BackendSystem{
		ProcessName:   "accounts",
		Version:       "v2.5",
		OSType:        "lnx",
		OSVersion:     "4.16.10-300.fc28.x86_64",
		CloudProvider: "amzn",
		CloudRegion:   "us-east-2",
	}

	switch i {
	case 1:
		newBackend.Endpoint = "api/v2.5/balance"
	case 2:
		newBackend.Endpoint = "api/v2.5/deposit"
	case 3:
		newBackend.Endpoint = "api/v2.5/withdrawn"
	}

	return newBackend
}

func getRandomNumber(min int, max int) int {
	i := (rand.Intn(max-min+1) + min)
	return i
}

func generateTraces(numberOfTraces int) ptrace.Traces {
	traces := ptrace.NewTraces()

	for i := 0; i < numberOfTraces; i++ {
		newAtm := generateAtm()
		newBackendSystem := generateBackendSystem()

		resourceSpan := traces.ResourceSpans().AppendEmpty()
		atmResource := resourceSpan.Resource()
		fillResourceWithAtm(&atmResource, newAtm)

		atmInstScope := appendAtmSystemInstrScopeSpans(&resourceSpan)

		resourceSpan = traces.ResourceSpans().AppendEmpty()
		backendResource := resourceSpan.Resource()
		fillResourceWithBackendSystem(&backendResource, newBackendSystem)

		backendInstScope := appendAtmSystemInstrScopeSpans(&resourceSpan)

		appendTraceSpans(&newBackendSystem, &backendInstScope, &atmInstScope)
	}

	return traces
}

func fillResourceWithAtm(resource *pcommon.Resource, atm Atm) {
	atmAttrs := resource.Attributes()
	atmAttrs.PutInt("atm.id", atm.ID)
	atmAttrs.PutStr("atm.stateid", atm.StateID)
	atmAttrs.PutStr("atm.ispnetwork", atm.ISPNetwork)
	atmAttrs.PutStr("atm.serialnumber", atm.SerialNumber)
	atmAttrs.PutStr(string(semconv.ServiceNameKey), atm.Name)
	atmAttrs.PutStr(string(semconv.ServiceVersionKey), atm.Version)

}

func fillResourceWithBackendSystem(resource *pcommon.Resource, backend BackendSystem) {
	backendAttrs := resource.Attributes()
	var osType, cloudProvider string

	switch {
	case backend.CloudProvider == "amzn":
		cloudProvider = semconv.CloudProviderAWS.Value.AsString()
	case backend.CloudProvider == "mcrsft":
		cloudProvider = semconv.CloudProviderAzure.Value.AsString()
	case backend.CloudProvider == "gogl":
		cloudProvider = semconv.CloudProviderGCP.Value.AsString()
	}

	backendAttrs.PutStr(string(semconv.CloudProviderKey), cloudProvider)
	backendAttrs.PutStr(string(semconv.CloudRegionKey), backend.CloudRegion)

	switch {
	case backend.OSType == "lnx":
		osType = semconv.OSTypeLinux.Value.AsString()
	case backend.OSType == "wndws":
		osType = semconv.OSTypeWindows.Value.AsString()
	case backend.OSType == "slrs":
		osType = semconv.OSTypeSolaris.Value.AsString()
	}

	backendAttrs.PutStr(string(semconv.OSTypeKey), osType)
	backendAttrs.PutStr(string(semconv.OSVersionKey), backend.OSVersion)

	backendAttrs.PutStr(string(semconv.ServiceNameKey), backend.ProcessName)
	backendAttrs.PutStr(string(semconv.ServiceVersionKey), backend.Version)
}

func appendAtmSystemInstrScopeSpans(resourceSpans *ptrace.ResourceSpans) ptrace.ScopeSpans {
	scopeSpans := resourceSpans.ScopeSpans().AppendEmpty()
	scopeSpans.Scope().SetName("atm-system")
	scopeSpans.Scope().SetVersion("v1.0")
	return scopeSpans
}

func NewTraceID() pcommon.TraceID {
	return pcommon.TraceID(uuid.New())
}

func NewSpanID() pcommon.SpanID {
	var rngSeed int64
	_ = binary.Read(crand.Reader, binary.LittleEndian, &rngSeed)
	randSource := rand.New(rand.NewSource(rngSeed))

	var sid [8]byte
	randSource.Read(sid[:])
	spanID := pcommon.SpanID(sid)

	return spanID
}

func appendTraceSpans(backend *BackendSystem, backendScopeSpans *ptrace.ScopeSpans, atmScopeSpans *ptrace.ScopeSpans) {
	traceId := NewTraceID()
	backendSpanId := NewSpanID()

	backendDuration, _ := time.ParseDuration("1s")
	backendSpanStartTime := time.Now()
	backendSpanFinishTime := backendSpanStartTime.Add(backendDuration)

	backendSpan := backendScopeSpans.Spans().AppendEmpty()
	backendSpan.SetTraceID(traceId)
	backendSpan.SetSpanID(backendSpanId)
	backendSpan.SetName(backend.Endpoint)
	backendSpan.SetKind(ptrace.SpanKindServer)
	backendSpan.SetStartTimestamp(pcommon.NewTimestampFromTime(backendSpanStartTime))
	backendSpan.SetEndTimestamp(pcommon.NewTimestampFromTime(backendSpanFinishTime))
}
```

`consumer.Traces`에는 생성된 트레이스를 파이프라인의 다음 소비자로 푸시하는 역할을 하는 `ConsumeTraces()`라는 메서드가 있다. `tailtracerReceiver` 타입의 `Start()` 메서드를 업데이트하여 이를 사용하는 코드를 추가해야 한다.

`tailtracer/trace-receiver.go` 파일을 열고 `Start()` 메서드를 다음과 같이 업데이트한다.

```go
func (tailtracerRcvr *tailtracerReceiver) Start(ctx context.Context, host component.Host) error {
	tailtracerRcvr.host = host
	ctx = context.Background()
	ctx, tailtracerRcvr.cancel = context.WithCancel(ctx)

	interval, _ := time.ParseDuration(tailtracerRcvr.config.Interval)
	go func() {
		ticker := time.NewTicker(interval)
		defer ticker.Stop()
		for {
			select {
				case <-ticker.C:
					tailtracerRcvr.logger.Info("I should start processing traces now!")
					tailtracerRcvr.nextConsumer.ConsumeTraces(ctx, generateTraces(tailtracerRcvr.config.NumberOfTraces)) // new line added
				case <-ctx.Done():
					return
			}
		}
	}()

	return nil
}
```

!!! note "작업 확인"

    - `case <=ticker.C` 조건 아래에 `tailtracerRcvr.nextConsumer.ConsumeTraces()` 메서드를 호출하는 줄을 추가했다. 생성된 트레이스를 파이프라인의 다음 소비자로 푸시할 수 있도록 `Start()` 메서드에서 만든 새 컨텍스트(`ctx`)와 `generateTraces()` 함수 호출을 전달한다.


이제 `otelcol-dev`를 다시 실행해 보자.

```sh
go run ./otelcol-dev --config config.yaml
```

몇 분 뒤 다음과 같은 출력이 표시되어야 한다.

```log
2023-11-09T11:38:19.890+0800	info	service@v0.88.0/telemetry.go:84	Setting up own telemetry...
2023-11-09T11:38:19.890+0800	info	service@v0.88.0/telemetry.go:201	Serving Prometheus metrics	{"address": ":8888", "level": "Basic"}
2023-11-09T11:38:19.890+0800	debug	exporter@v0.88.0/exporter.go:273	Stable component.	{"kind": "exporter", "data_type": "traces", "name": "otlp/jaeger"}
2023-11-09T11:38:19.890+0800	info	exporter@v0.88.0/exporter.go:275	Development component. May change in the future.	{"kind": "exporter", "data_type": "traces", "name": "debug"}
2023-11-09T11:38:19.891+0800	debug	receiver@v0.88.0/receiver.go:294	Stable component.	{"kind": "receiver", "name": "otlp", "data_type": "traces"}
2023-11-09T11:38:19.891+0800	debug	receiver@v0.88.0/receiver.go:294	Alpha component. May change in the future.	{"kind": "receiver", "name": "tailtracer", "data_type": "traces"}
2023-11-09T11:38:19.891+0800	info	service@v0.88.0/service.go:143	Starting otelcol-dev...	{"Version": "1.0.0", "NumCPU": 10}
2023-11-09T11:38:19.891+0800	info	extensions/extensions.go:33	Starting extensions...

<OMITTED>

2023-11-09T11:38:19.903+0800	info	zapgrpc/zapgrpc.go:178	[core] [Channel #1] Channel Connectivity change to READY	{"grpc_log": true}
2023-11-09T11:39:19.894+0800	info	tailtracer/trace-receiver.go:33	I should start processing traces now!	{"kind": "receiver", "name": "tailtracer", "data_type": "traces"}
2023-11-09T11:39:19.913+0800	info	TracesExporter	{"kind": "exporter", "data_type": "traces", "name": "debug", "resource spans": 4, "spans": 2}
2023-11-09T11:39:19.913+0800	info	ResourceSpans #0
Resource SchemaURL:
Resource attributes:
     -> atm.id: Int(222)
     -> atm.stateid: Str(CA)
     -> atm.ispnetwork: Str(comcast-sanfrancisco)
     -> atm.serialnumber: Str(atmxph-2022-222)
     -> service.name: Str(ATM-222-CA)
     -> service.version: Str(v1.0)
ScopeSpans #0
ScopeSpans SchemaURL:
InstrumentationScope
ResourceSpans #1
Resource SchemaURL:
Resource attributes:
     -> cloud.provider: Str(aws)
     -> cloud.region: Str(us-east-2)
     -> os.type: Str(linux)
     -> os.version: Str(4.16.10-300.fc28.x86_64)
     -> service.name: Str(accounts)
     -> service.version: Str(v2.5)
ScopeSpans #0
ScopeSpans SchemaURL:
InstrumentationScope
Span #0
    Trace ID       : bbcb00aead044a138cf96c0bf4a4ba83
    Parent ID      :
    ID             : 5056fe4e9adf621c
    Name           : api/v2.5/withdrawn
    Kind           : Server
    Start time     : 2023-11-09 03:39:19.894881 +0000 UTC
    End time       : 2023-11-09 03:39:20.894881 +0000 UTC
    Status code    : Unset
    Status message :
ResourceSpans #2
Resource SchemaURL:
Resource attributes:
     -> atm.id: Int(111)
     -> atm.stateid: Str(IL)
     -> atm.ispnetwork: Str(comcast-chicago)
     -> atm.serialnumber: Str(atmxph-2022-111)
     -> service.name: Str(ATM-111-IL)
     -> service.version: Str(v1.0)
ScopeSpans #0
ScopeSpans SchemaURL:
InstrumentationScope
ResourceSpans #3
Resource SchemaURL:
Resource attributes:
     -> cloud.provider: Str(aws)
     -> cloud.region: Str(us-east-2)
     -> os.type: Str(linux)
     -> os.version: Str(4.16.10-300.fc28.x86_64)
     -> service.name: Str(accounts)
     -> service.version: Str(v2.5)
ScopeSpans #0
ScopeSpans SchemaURL:
InstrumentationScope
Span #0
    Trace ID       : ba013b8223ec4d29806ae493ecd1a5e4
    Parent ID      :
    ID             : 4feb47b55c9c4129
    Name           : api/v2.5/withdrawn
    Kind           : Server
    Start time     : 2023-11-09 03:39:19.894953 +0000 UTC
    End time       : 2023-11-09 03:39:20.894953 +0000 UTC
    Status code    : Unset
    Status message :
	{"kind": "exporter", "data_type": "traces", "name": "debug"}
...
```

생성된 트레이스는 Jaeger에서 다음과 같이 보인다.
![Jaeger 트레이스](../../../../../opentelemetry/img/docs/tutorials/Jaeger-BackendSystem-Trace.png.webp)

현재 Jaeger에 보이는 것은 OTel SDK로 계측되지 않은 외부 엔터티로부터 요청을 받는 서비스를 나타낸다. 그 결과 이 외부 엔터티는 트레이스의 출발점/시작으로 식별될 수 없다. `ptrace.Span`이, 같은 트레이스 컨텍스트에서 `Resource` 내부 또는 외부에서 시작된 다른 작업의 결과로 실행된(중첩된/자식) 작업을 나타낸다는 것을 이해하게 하려면 다음을 수행해야 한다.

- `SetTraceID()` 메서드를 호출하고 부모/호출자 `ptrace.Span`의 `pcommon.TraceID`를 매개변수로 전달하여 호출자 작업과 같은 트레이스 컨텍스트를 설정한다.
- `SetParentId()` 메서드를 호출하고 부모/호출자 `ptrace.Span`의 `pcommon.SpanID`를 매개변수로 전달하여 트레이스의 컨텍스트에서 호출자 작업을 정의한다.

이제 `Atm` 엔터티 작업을 나타내는 `ptrace.Span`을 만들고 이를 `BackendSystem` 스팬의 부모로 설정한다. `tailtracer/model.go` 파일을 열고 `appendTraceSpans()` 함수를 다음과 같이 업데이트한다.

```go
func appendTraceSpans(backend *BackendSystem, backendScopeSpans *ptrace.ScopeSpans, atmScopeSpans *ptrace.ScopeSpans) {
	traceId := NewTraceID()

	var atmOperationName string

	switch {
		case strings.Contains(backend.Endpoint, "balance"):
			atmOperationName = "Check Balance"
		case strings.Contains(backend.Endpoint, "deposit"):
			atmOperationName = "Make Deposit"
		case strings.Contains(backend.Endpoint, "withdraw"):
			atmOperationName = "Fast Cash"
		}

	atmSpanId := NewSpanID()
	atmSpanStartTime := time.Now()
	atmDuration, _ := time.ParseDuration("4s")
	atmSpanFinishTime := atmSpanStartTime.Add(atmDuration)

	atmSpan := atmScopeSpans.Spans().AppendEmpty()
	atmSpan.SetTraceID(traceId)
	atmSpan.SetSpanID(atmSpanId)
	atmSpan.SetName(atmOperationName)
	atmSpan.SetKind(ptrace.SpanKindClient)
	atmSpan.Status().SetCode(ptrace.StatusCodeOk)
	atmSpan.SetStartTimestamp(pcommon.NewTimestampFromTime(atmSpanStartTime))
	atmSpan.SetEndTimestamp(pcommon.NewTimestampFromTime(atmSpanFinishTime))

	backendSpanId := NewSpanID()

	backendDuration, _ := time.ParseDuration("2s")
	backendSpanStartTime := atmSpanStartTime.Add(backendDuration)

	backendSpan := backendScopeSpans.Spans().AppendEmpty()
	backendSpan.SetTraceID(atmSpan.TraceID())
	backendSpan.SetSpanID(backendSpanId)
	backendSpan.SetParentSpanID(atmSpan.SpanID())
	backendSpan.SetName(backend.Endpoint)
	backendSpan.SetKind(ptrace.SpanKindServer)
	backendSpan.Status().SetCode(ptrace.StatusCodeOk)
	backendSpan.SetStartTimestamp(pcommon.NewTimestampFromTime(backendSpanStartTime))
	backendSpan.SetEndTimestamp(atmSpan.EndTimestamp())
}
```

최종 `tailtracer/model.go` 파일은 다음과 같다.

> tailtracer/model.go

```go
package tailtracer

import (
	crand "crypto/rand"
	"encoding/binary"
	"math/rand"
	"strings"
	"time"

	"github.com/google/uuid"
	"go.opentelemetry.io/collector/pdata/pcommon"
	"go.opentelemetry.io/collector/pdata/ptrace"
	 "go.opentelemetry.io/otel/semconv/v1.43.0"
)

type Atm struct {
	ID           int64
	Version      string
	Name         string
	StateID      string
	SerialNumber string
	ISPNetwork   string
}

type BackendSystem struct {
	Version       string
	ProcessName   string
	OSType        string
	OSVersion     string
	CloudProvider string
	CloudRegion   string
	Endpoint      string
}

func generateAtm() Atm {
	i := getRandomNumber(1, 2)
	var newAtm Atm

	switch i {
	case 1:
		newAtm = Atm{
			ID:           111,
			Name:         "ATM-111-IL",
			SerialNumber: "atmxph-2022-111",
			Version:      "v1.0",
			ISPNetwork:   "comcast-chicago",
			StateID:      "IL",
		}

	case 2:
		newAtm = Atm{
			ID:           222,
			Name:         "ATM-222-CA",
			SerialNumber: "atmxph-2022-222",
			Version:      "v1.0",
			ISPNetwork:   "comcast-sanfrancisco",
			StateID:      "CA",
		}
	}

	return newAtm
}

func generateBackendSystem() BackendSystem {
	i := getRandomNumber(1, 3)

	newBackend := BackendSystem{
		ProcessName:   "accounts",
		Version:       "v2.5",
		OSType:        "lnx",
		OSVersion:     "4.16.10-300.fc28.x86_64",
		CloudProvider: "amzn",
		CloudRegion:   "us-east-2",
	}

	switch i {
	case 1:
		newBackend.Endpoint = "api/v2.5/balance"
	case 2:
		newBackend.Endpoint = "api/v2.5/deposit"
	case 3:
		newBackend.Endpoint = "api/v2.5/withdrawn"
	}

	return newBackend
}

func getRandomNumber(min int, max int) int {
	i := (rand.Intn(max-min+1) + min)
	return i
}

func generateTraces(numberOfTraces int) ptrace.Traces {
	traces := ptrace.NewTraces()

	for i := 0; i < numberOfTraces; i++ {
		newAtm := generateAtm()
		newBackendSystem := generateBackendSystem()

		resourceSpan := traces.ResourceSpans().AppendEmpty()
		atmResource := resourceSpan.Resource()
		fillResourceWithAtm(&atmResource, newAtm)

		atmInstScope := appendAtmSystemInstrScopeSpans(&resourceSpan)

		resourceSpan = traces.ResourceSpans().AppendEmpty()
		backendResource := resourceSpan.Resource()
		fillResourceWithBackendSystem(&backendResource, newBackendSystem)

		backendInstScope := appendAtmSystemInstrScopeSpans(&resourceSpan)

		appendTraceSpans(&newBackendSystem, &backendInstScope, &atmInstScope)
	}

	return traces
}

func fillResourceWithAtm(resource *pcommon.Resource, atm Atm) {
	atmAttrs := resource.Attributes()
	atmAttrs.PutInt("atm.id", atm.ID)
	atmAttrs.PutStr("atm.stateid", atm.StateID)
	atmAttrs.PutStr("atm.ispnetwork", atm.ISPNetwork)
	atmAttrs.PutStr("atm.serialnumber", atm.SerialNumber)
	atmAttrs.PutStr(string(semconv.ServiceNameKey), atm.Name)
	atmAttrs.PutStr(string(semconv.ServiceVersionKey), atm.Version)

}

func fillResourceWithBackendSystem(resource *pcommon.Resource, backend BackendSystem) {
	backendAttrs := resource.Attributes()
	var osType, cloudProvider string

	switch {
	case backend.CloudProvider == "amzn":
		cloudProvider = semconv.CloudProviderAWS.Value.AsString()
	case backend.CloudProvider == "mcrsft":
		cloudProvider = semconv.CloudProviderAzure.Value.AsString()
	case backend.CloudProvider == "gogl":
		cloudProvider = semconv.CloudProviderGCP.Value.AsString()
	}

	backendAttrs.PutStr(string(semconv.CloudProviderKey), cloudProvider)
	backendAttrs.PutStr(string(semconv.CloudRegionKey), backend.CloudRegion)

	switch {
	case backend.OSType == "lnx":
		osType = semconv.OSTypeLinux.Value.AsString()
	case backend.OSType == "wndws":
		osType = semconv.OSTypeWindows.Value.AsString()
	case backend.OSType == "slrs":
		osType = semconv.OSTypeSolaris.Value.AsString()
	}

	backendAttrs.PutStr(string(semconv.OSTypeKey), osType)
	backendAttrs.PutStr(string(semconv.OSVersionKey), backend.OSVersion)

	backendAttrs.PutStr(string(semconv.ServiceNameKey), backend.ProcessName)
	backendAttrs.PutStr(string(semconv.ServiceVersionKey), backend.Version)
}

func appendAtmSystemInstrScopeSpans(resourceSpans *ptrace.ResourceSpans) ptrace.ScopeSpans {
	scopeSpans := resourceSpans.ScopeSpans().AppendEmpty()
	scopeSpans.Scope().SetName("atm-system")
	scopeSpans.Scope().SetVersion("v1.0")
	return scopeSpans
}

func NewTraceID() pcommon.TraceID {
	return pcommon.TraceID(uuid.New())
}

func NewSpanID() pcommon.SpanID {
	var rngSeed int64
	_ = binary.Read(crand.Reader, binary.LittleEndian, &rngSeed)
	randSource := rand.New(rand.NewSource(rngSeed))

	var sid [8]byte
	randSource.Read(sid[:])
	spanID := pcommon.SpanID(sid)

	return spanID
}

func appendTraceSpans(backend *BackendSystem, backendScopeSpans *ptrace.ScopeSpans, atmScopeSpans *ptrace.ScopeSpans) {
	traceId := NewTraceID()

	var atmOperationName string

	switch {
	case strings.Contains(backend.Endpoint, "balance"):
		atmOperationName = "Check Balance"
	case strings.Contains(backend.Endpoint, "deposit"):
		atmOperationName = "Make Deposit"
	case strings.Contains(backend.Endpoint, "withdraw"):
		atmOperationName = "Fast Cash"
	}

	atmSpanId := NewSpanID()
	atmSpanStartTime := time.Now()
	atmDuration, _ := time.ParseDuration("4s")
	atmSpanFinishTime := atmSpanStartTime.Add(atmDuration)

	atmSpan := atmScopeSpans.Spans().AppendEmpty()
	atmSpan.SetTraceID(traceId)
	atmSpan.SetSpanID(atmSpanId)
	atmSpan.SetName(atmOperationName)
	atmSpan.SetKind(ptrace.SpanKindClient)
	atmSpan.Status().SetCode(ptrace.StatusCodeOk)
	atmSpan.SetStartTimestamp(pcommon.NewTimestampFromTime(atmSpanStartTime))
	atmSpan.SetEndTimestamp(pcommon.NewTimestampFromTime(atmSpanFinishTime))

	backendSpanId := NewSpanID()

	backendDuration, _ := time.ParseDuration("2s")
	backendSpanStartTime := atmSpanStartTime.Add(backendDuration)

	backendSpan := backendScopeSpans.Spans().AppendEmpty()
	backendSpan.SetTraceID(atmSpan.TraceID())
	backendSpan.SetSpanID(backendSpanId)
	backendSpan.SetParentSpanID(atmSpan.SpanID())
	backendSpan.SetName(backend.Endpoint)
	backendSpan.SetKind(ptrace.SpanKindServer)
	backendSpan.Status().SetCode(ptrace.StatusCodeOk)
	backendSpan.SetStartTimestamp(pcommon.NewTimestampFromTime(backendSpanStartTime))
	backendSpan.SetEndTimestamp(atmSpan.EndTimestamp())
}
```

`otelcol-dev`를 다시 실행한다.

```sh
go run ./otelcol-dev --config config.yaml
```

약 2분 뒤 Jaeger에서 다음과 같은 트레이스가 보이기 시작해야 한다.
![Jaeger 트레이스](../../../../../opentelemetry/img/docs/tutorials/Jaeger-FullSystem-Traces-List.png.webp)

이제 시스템에 `Atm`과 `BackendSystem` 텔레메트리 생성 엔터티를 모두 나타내는 서비스가 있다. 두 엔터티가 어떻게 사용되고 있는지, 그리고 사용자가 실행한 작업의 성능에 어떻게 기여하는지 완전히 이해할 수 있다.

다음은 Jaeger에서 본 이러한 트레이스 중 하나의 상세 보기이다.
![Jaeger 트레이스](../../../../../opentelemetry/img/docs/tutorials/Jaeger-FullSystem-Trace-Details.png.webp)

이것으로 끝이다! 이 튜토리얼을 끝까지 마치고 트레이스 리시버를 성공적으로 구현했다. 축하한다!
