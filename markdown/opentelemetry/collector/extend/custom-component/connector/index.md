<!-- 원문: https://opentelemetry.io/docs/collector/extend/custom-component/connector/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 커넥터 빌드하기

## 오픈텔레메트리의 커넥터 {#오픈텔레메트리의-커넥터}

이 페이지의 내용은 어떤 형태로든 트레이싱 텔레메트리 데이터를 생성하는 계측된 애플리케이션이 이미 있고 [오픈텔레메트리 컬렉터](../../../index.md)를 이미 이해하고 있는 경우에 가장 적합하다.

## 커넥터란 무엇인가? {#커넥터란-무엇인가}

커넥터는 서로 다른 컬렉터 파이프라인을 연결하여 그 사이에서 텔레메트리 데이터를 보내는 수단으로 동작한다. 커넥터는 한 파이프라인에는 익스포터로, 다른 파이프라인에는 리시버로 동작한다. 오픈텔레메트리 컬렉터의 각 파이프라인은 한 가지 타입의 텔레메트리 데이터에 대해 동작한다. 한 형태의 텔레메트리 데이터를 다른 형태로 처리해야 할 수 있는데, 이때 해당 데이터를 알맞은 컬렉터 파이프라인으로 라우팅해야 한다.

## 커넥터를 사용하는 이유 {#커넥터를-사용하는-이유}

커넥터는 데이터 스트림을 병합, 라우팅, 복제하는 데 유용하다. 파이프라인을 서로 연결하는 순차적 파이프라이닝과 함께, 커넥터 컴포넌트는 조건부 데이터 흐름과 생성된 데이터 스트림도 다룰 수 있다. 조건부 데이터 흐름은 우선순위가 가장 높은 파이프라인으로 데이터를 보내고, 필요한 경우 오류를 감지하여 대체 파이프라인으로 라우팅하는 것을 뜻한다. 생성된 데이터 스트림은 컴포넌트가 수신한 데이터를 기반으로 자체 데이터를 생성하여 방출하는 것을 뜻한다. 이 튜토리얼은 파이프라인을 연결하는 커넥터의 기능에 중점을 둔다.

오픈텔레메트리에는 한 타입의 텔레메트리 데이터를 다른 타입으로 변환하는 프로세서가 있다. 몇 가지 예로 spanmetrics 프로세서와 servicegraph 프로세서가 있다. spanmetrics 프로세서는 스팬 데이터에서 집계된 요청, 오류, 지속 시간 메트릭을 생성한다. servicegraph 프로세서는 트레이스 데이터를 분석하여 서비스 간의 관계를 설명하는 메트릭을 생성한다. 두 프로세서 모두 트레이스 데이터를 인제스트하여 메트릭 데이터로 변환한다. 오픈텔레메트리 컬렉터의 파이프라인은 한 가지 타입의 데이터만을 위한 것이므로, 트레이스 파이프라인에 있는 프로세서의 트레이스 데이터를 변환하여 메트릭 파이프라인으로 보내야 한다. 과거에 일부 프로세서는 처리 후 데이터를 직접 내보내는 나쁜 관행을 따르는 우회 방법을 사용해 데이터를 전송했다. 커넥터 컴포넌트는 이러한 우회 방법의 필요성을 해소하며, 우회 방법을 사용하던 프로세서는 사용 중단되었다. 같은 맥락에서 위에서 언급한 프로세서들도 최근 릴리스에서 사용 중단되었고 커넥터로 대체되었다.

커넥터의 전체 기능에 대한 추가 정보는 다음 링크에서 찾을 수 있다. [What are Connectors in OpenTelemetry?](https://bindplane.com/blog/what-are-connectors-in-opentelemetry), [오픈텔레메트리 커넥터 구성](../../../configuration.md#connectors)

### 이전 아키텍처: {#이전-아키텍처}

![프로세서가 다른 파이프라인의 익스포터로 데이터를 직접 방출하던 이전 모습](../../../../../../opentelemetry/collector/extend/custom-component/connector/otel-collector-before-connector.svg)

### 커넥터를 사용하는 새 아키텍처: {#커넥터를-사용하는-새-아키텍처}

![커넥터 컴포넌트를 사용할 때 파이프라인이 동작해야 하는 방식](../../../../../../opentelemetry/collector/extend/custom-component/connector/otel-collector-after-connector.svg)

## 예시 커넥터 빌드하기 {#예시-커넥터-빌드하기}

이 튜토리얼에서는 오픈텔레메트리의 커넥터 컴포넌트가 어떻게 기능하는지 보여 주는 기본 예시로, 트레이스를 받아 메트릭으로 변환하는 예시 커넥터를 작성한다. 이 기본 커넥터의 기능은 단순히 특정 속성 이름을 포함하는 트레이스 내 스팬의 수를 세는 것이다. 이러한 발생 횟수는 커넥터에 저장된다.

## 구성 {#구성}

### 컬렉터 구성 설정하기: {#컬렉터-구성-설정하기}

오픈텔레메트리 컬렉터에 사용할 구성을 `config.yaml` 파일에 설정한다. 이 파일은 데이터를 어떻게 라우팅하고 처리하고 내보낼지 정의한다. 파일에 정의된 구성은 데이터 파이프라인이 어떻게 동작하기를 원하는지 자세히 나타낸다. 컴포넌트를 정의하고, 정의된 파이프라인을 따라 데이터가 처음부터 끝까지 어떻게 이동하는지 정의할 수 있다. 컬렉터를 구성하는 방법에 대한 자세한 내용은 [컬렉터 구성](../../../configuration.md)에 있다.

앞으로 빌드할 예시 커넥터에 다음 코드를 사용한다. 이 코드는 기본적이고 유효한 오픈텔레메트리 컬렉터 구성 파일의 예시이다.

```yaml
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
      http:
        endpoint: 0.0.0.0:4318

exporters:
  debug:

connectors:
  example:

service:
  pipelines:
    traces:
      receivers: [otlp]
      exporters: [example]
    metrics:
      receivers: [example]
      exporters: [debug]
```

위 코드의 connectors 부분에서 파이프라인에 사용할 수 있는 커넥터의 이름을 선언해야 한다. 여기서 `example`은 이 튜토리얼에서 만들 커넥터의 이름이다.

## 구현 {#구현}

1. 예시 커넥터를 위한 폴더를 만든다. 이 튜토리얼에서는 `exampleconnector`라는 폴더를 만든다.
2. 해당 폴더로 이동하여 다음을 실행한다.

    ```sh
    go mod init github.com/gord02/exampleconnector
    ```

3. `go mod tidy`를 실행한다.

    이렇게 하면 `go.mod`와 `go.sum` 파일이 만들어진다.

4. 폴더에 다음 파일을 만든다.
    - `config.go` - 커넥터의 설정을 정의하는 파일
    - `factory.go` - 커넥터의 인스턴스를 만드는 파일

### config.go에 커넥터 설정 만들기 {#configgo에-커넥터-설정-만들기}

커넥터가 인스턴스화되어 파이프라인에 참여하려면 컬렉터가 커넥터를 식별하고 구성 파일에서 커넥터의 설정을 올바르게 로드해야 한다.

커넥터가 자체 설정에 접근할 수 있게 하려면 `Config` 구조체를 만든다. 이 구조체에는 커넥터의 각 설정마다 내보낸(exported) 필드가 있어야 한다. 추가한 매개변수 필드는 config.yaml 파일에서 접근할 수 있다. 구성 파일에서의 이름은 구조체 태그로 설정한다. 구조체를 만들고 매개변수를 추가한다. 선택적으로, 주어진 기본값이 커넥터 인스턴스에 유효한지 확인하는 검증 함수를 추가할 수 있다.

`config.go` 파일은 다음과 같아야 한다.

> exampleconnector/config.go

```go
package exampleconnector

import "fmt"

// Config represents the connector config settings within the collector's config.yaml
type Config struct {
    AttributeName string `mapstructure:"attribute_name"`
}

func (c *Config) Validate() error {
    if c.AttributeName == "" {
        return fmt.Errorf("attribute_name must not be empty")
    }
    return nil
}
```

mapstructure에 대한 자세한 내용은 [Go mapstructure](https://pkg.go.dev/github.com/mitchellh/mapstructure)에서 찾을 수 있다.

## 팩토리 구현하기 {#팩토리-구현하기}

객체를 인스턴스화하려면 각 컴포넌트와 연관된 `NewFactory` 함수를 사용해야 한다. 여기서는 `connector.NewFactory` 함수를 사용한다. `connector.NewFactory` 함수는 `connector.Factory`를 인스턴스화하여 반환하며 다음 매개변수가 필요하다.

- `component.Type`: 같은 타입의 모든 컬렉터 컴포넌트에서 커넥터를 식별하는 고유한 문자열 식별자. 이 문자열은 커넥터를 참조하는 이름으로도 쓰인다.
- `component.CreateDefaultConfigFunc`: 커넥터의 기본 `component.Config` 인스턴스를 반환하는 함수에 대한 참조.
- `...FactoryOption`: `connector.FactoryOptions`의 슬라이스로, 커넥터가 처리할 수 있는 시그널의 타입을 결정한다.

1. factory.go 파일을 만들고 커넥터를 식별하는 고유한 문자열을 전역 상수로 정의한다.

    ```go
    const defaultVal string = "request.n"

    // Type is the component type name for this connector
    var Type = component.MustNewType("example")
    ```

2. 기본 구성 함수를 만든다. 이는 기본값으로 커넥터 객체를 초기화하는 방법을 정하는 것이다.

    ```go
    func createDefaultConfig() component.Config {
        return &Config{
            AttributeName: defaultVal,
        }
    }
    ```

3. 작업할 커넥터의 타입을 정의한다. 이는 팩토리 옵션으로 전달된다. 커넥터는 서로 다른 타입의 파이프라인이나 비슷한 타입의 파이프라인을 연결할 수 있다. 커넥터의 내보내는 쪽 타입과 수신하는 쪽 타입을 정의해야 한다. 트레이스를 내보내고 메트릭을 수신하는 커넥터는 커넥터 컴포넌트의 여러 구성 중 하나일 뿐이며, 정의하는 순서가 중요하다. 트레이스를 내보내고 메트릭을 수신하는 커넥터는 메트릭을 내보내고 트레이스를 수신할 수 있는 커넥터와 같지 않다.

    ```go
    // createTracesToMetricsConnector defines the consumer type of the connector
    // We want to consume traces and export metrics, therefore, define nextConsumer as metrics, since consumer is the next component in the pipeline
    func createTracesToMetricsConnector(ctx context.Context, params connector.Settings, cfg component.Config, nextConsumer consumer.Metrics) (connector.Traces, error) {
        return newConnector(params.Logger, cfg, nextConsumer)
    }
    ```

    `createTracesToMetricsConnector`는 컨슈머 컴포넌트, 즉 커넥터가 데이터를 전송한 뒤 그 데이터를 인제스트할 다음 컴포넌트를 정의하여 커넥터 컴포넌트를 추가로 초기화하는 함수이다. 커넥터가 여기에서처럼 하나의 순서 있는 타입 조합으로 제한되지 않는다는 점에 유의해야 한다. 예를 들어 count 커넥터는 트레이스에서 메트릭으로, 로그에서 메트릭으로, 메트릭에서 메트릭으로 변환하는 이러한 함수를 여러 개 정의한다.

    `createTracesToMetricsConnector`의 매개변수:

    - `context.Context`: 트레이스 리시버가 자신의 실행 컨텍스트를 올바르게 관리할 수 있도록 하는, 컬렉터의 `context.Context`에 대한 참조.
    - `connector.CreateSettings`: 리시버가 생성될 때 적용되는 컬렉터의 일부 설정에 대한 참조.
    - `component.Config`: 컬렉터가 팩토리에 전달하는 리시버 구성 설정에 대한 참조로, 이를 통해 컬렉터 구성에서 자신의 설정을 올바르게 읽을 수 있다.
    - `consumer.Metrics`: 파이프라인의 다음 컨슈머 타입에 대한 참조로, 수신한 트레이스가 이곳으로 간다. 프로세서, 익스포터 또는 다른 커넥터일 수 있다.

4. 커넥터(컴포넌트)를 위한 사용자 정의 팩토리를 인스턴스화하는 `NewFactory` 함수를 작성한다.

    ```go
    // NewFactory creates a factory for example connector.
    func NewFactory() connector.Factory {
        // OpenTelemetry connector factory to make a factory for connectors
        return connector.NewFactory(
            Type,
            createDefaultConfig,
            connector.WithTracesToMetrics(createTracesToMetricsConnector, component.StabilityLevelAlpha))
    }
    ```

    커넥터는 순서 있는 데이터 타입 조합을 여러 개 지원할 수 있다는 점에 유의해야 한다.

완성된 `factory.go`는 다음과 같다.

```go
package exampleconnector

import (
	"context"

	"go.opentelemetry.io/collector/component"
	"go.opentelemetry.io/collector/connector"
	"go.opentelemetry.io/collector/consumer"
)

const defaultVal string = "request.n"

// Type is the component type name for this connector
var Type = component.MustNewType("example")

// NewFactory creates a factory for example connector.
func NewFactory() connector.Factory {
	// OpenTelemetry connector factory to make a factory for connectors
	return connector.NewFactory(
		Type,
		createDefaultConfig,
		connector.WithTracesToMetrics(createTracesToMetricsConnector, component.StabilityLevelAlpha))
}

func createDefaultConfig() component.Config {
	return &Config{
		AttributeName: defaultVal,
	}
}

// createTracesToMetricsConnector defines the consumer type of the connector
// We want to consume traces and export metrics, therefore, define nextConsumer as metrics, since consumer is the next component in the pipeline
func createTracesToMetricsConnector(ctx context.Context, params connector.Settings, cfg component.Config, nextConsumer consumer.Metrics) (connector.Traces, error) {
	return newConnector(params.Logger, cfg, nextConsumer)
}
```

## 트레이스 커넥터 구현하기 {#트레이스-커넥터-구현하기}

`connector.go` 파일에 해당 컴포넌트 타입에 특화된 인터페이스 컴포넌트의 메서드를 구현한다. 이 튜토리얼에서는 Traces 커넥터를 구현하므로 `baseConsumer`, `Traces`, `component.Component` 인터페이스를 구현해야 한다.

1. 커넥터에 필요한 매개변수로 커넥터 구조체를 정의한다.

    ```go
    // schema for connector
    type connectorImp struct {
        config          Config
        metricsConsumer consumer.Metrics
        logger          *zap.Logger
        // Include these parameters if a specific implementation for the Start and Shutdown function are not needed
        component.StartFunc
        component.ShutdownFunc
    }
    ```

2. 커넥터를 만드는 `newConnector` 함수를 정의한다.

    ```go
    // newConnector is a function to create a new connector
    func newConnector(logger *zap.Logger, config component.Config, nextConsumer consumer.Metrics) (*connectorImp, error) {
        logger.Info("Building exampleconnector connector")
        cfg := config.(*Config)

        return &connectorImp{
            config:          *cfg,
            logger:          logger,
            metricsConsumer: nextConsumer,
        }, nil
    }
    ```

    `newConnector` 함수는 커넥터의 인스턴스를 만드는 팩토리 함수이다.

3. 인터페이스를 올바르게 구현하기 위해 `Capabilities` 메서드를 구현한다.

    ```go
    // Capabilities implements the consumer interface.
    func (c *connectorImp) Capabilities() consumer.Capabilities {
        return consumer.Capabilities{MutatesData: false}
    }
    ```

    커넥터가 컨슈머 타입이 되도록 `Capabilities` 메서드를 구현한다. 이 메서드는 컴포넌트가 데이터를 변경할 수 있는지 여부 등 컴포넌트의 기능을 정의한다. `MutatesData`가 true로 설정되어 있으면 커넥터가 전달받은 데이터 구조를 변경함을 나타낸다.

4. 텔레메트리 데이터를 소비하는 `Consumer` 메서드를 구현한다.

    ```go
    // ConsumeTraces method is called for each instance of a trace sent to the connector
    func (c *connectorImp) ConsumeTraces(ctx context.Context, td ptrace.Traces) error {
        // loop through the levels of spans of the one trace consumed
        for i := 0; i < td.ResourceSpans().Len(); i++ {
            resourceSpan := td.ResourceSpans().At(i)

            for j := 0; j < resourceSpan.ScopeSpans().Len(); j++ {
                scopeSpan := resourceSpan.ScopeSpans().At(j)

                for k := 0; k < scopeSpan.Spans().Len(); k++ {
                    span := scopeSpan.Spans().At(k)
                    attrs := span.Attributes()
                    if _, ok := attrs.Get(c.config.AttributeName); ok {
                        // create metric only if span of trace had the specific attribute
                        metrics := pmetric.NewMetrics()
                        return c.metricsConsumer.ConsumeMetrics(ctx, metrics)
                    }
                }
            }
        }
        return nil
    }
    ```

5. 선택 사항: 특정한 구현이 필요한 경우에만 인터페이스를 올바르게 구현하기 위해 `Start`와 `Shutdown` 메서드를 구현한다. 그렇지 않으면 정의한 커넥터 구조체의 일부로 `component.StartFunc`와 `component.ShutdownFunc`를 포함하는 것으로 충분하다.

전체 커넥터 파일은 다음과 같아야 한다.

> exampleconnector/connector.go

```go
package exampleconnector

import (
	"context"

	"go.uber.org/zap"

	"go.opentelemetry.io/collector/component"
	"go.opentelemetry.io/collector/consumer"
	"go.opentelemetry.io/collector/pdata/pmetric"
	"go.opentelemetry.io/collector/pdata/ptrace"
)

// schema for connector
type connectorImp struct {
	config          Config
	metricsConsumer consumer.Metrics
	logger          *zap.Logger
	// Include these parameters if a specific implementation for the Start and Shutdown function are not needed
	component.StartFunc
	component.ShutdownFunc
}

// newConnector is a function to create a new connector
func newConnector(logger *zap.Logger, config component.Config, nextConsumer consumer.Metrics) (*connectorImp, error) {
	logger.Info("Building exampleconnector connector")
	cfg := config.(*Config)

	return &connectorImp{
		config:          *cfg,
		logger:          logger,
		metricsConsumer: nextConsumer,
	}, nil
}

// Capabilities implements the consumer interface.
func (c *connectorImp) Capabilities() consumer.Capabilities {
	return consumer.Capabilities{MutatesData: false}
}

// ConsumeTraces method is called for each instance of a trace sent to the connector
func (c *connectorImp) ConsumeTraces(ctx context.Context, td ptrace.Traces) error {
	// loop through the levels of spans of the one trace consumed
	for i := 0; i < td.ResourceSpans().Len(); i++ {
		resourceSpan := td.ResourceSpans().At(i)

		for j := 0; j < resourceSpan.ScopeSpans().Len(); j++ {
			scopeSpan := resourceSpan.ScopeSpans().At(j)

			for k := 0; k < scopeSpan.Spans().Len(); k++ {
				span := scopeSpan.Spans().At(k)
				attrs := span.Attributes()
				if _, ok := attrs.Get(c.config.AttributeName); ok {
					// create metric only if span of trace had the specific attribute
					metrics := pmetric.NewMetrics()
					return c.metricsConsumer.ConsumeMetrics(ctx, metrics)
				}
			}
		}
	}
	return nil
}
```

## 컴포넌트 사용하기 {#컴포넌트-사용하기}

### 오픈텔레메트리 컬렉터 빌더 사용 요약: {#오픈텔레메트리-컬렉터-빌더-사용-요약}

[오픈텔레메트리 컬렉터 빌더](../../ocb.md)를 사용해 코드를 빌드하고 실행할 수 있다. 컬렉터 빌더는 자체 오픈텔레메트리 컬렉터 바이너리를 빌드할 수 있게 해 주는 도구이다. 필요에 맞게 컴포넌트(리시버, 프로세서, 커넥터, 익스포터)를 추가하거나 제거할 수 있다.

1. 오픈텔레메트리 컬렉터 빌더 [설치 안내](../../ocb.md)를 따른다.

2. 구성 파일을 작성한다.

    설치한 후 다음 단계는 구성 파일 `builder-config.yaml`을 만드는 것이다. 이 파일은 사용자 정의 바이너리에 포함할 컬렉터 컴포넌트를 정의한다.

    다음은 새 커넥터 컴포넌트가 포함된, 사용할 수 있는 구성 파일의 예시이다.

    ```yaml
    dist:
      name: otelcol-dev-bin
      description: Basic OpenTelemetry collector distribution for Developers
      output_path: ./otelcol-dev

    exporters:
      - gomod: go.opentelemetry.io/collector/exporter/debugexporter v0.129.0

    receivers:
      - gomod: go.opentelemetry.io/collector/receiver/otlpreceiver v0.129.0

    # Not used in this tutorial, but can be added if needed for your use case
    # processors:

    connectors:
      - gomod: github.com/gord02/exampleconnector v0.129.0

    replaces:
      # a list of "replaces" directives that will be part of the resulting go.mod

      # This replace statement is necessary since the newly added component is not found/published to GitHub yet. Replace references to GitHub path with the local path
      - github.com/gord02/exampleconnector =>
        [PATH-TO-COMPONENT-CODE]/exampleconnector
    ```

    replace 문을 포함해야 한다. replace 부분이 필요한 이유는 새로 만든 컴포넌트가 아직 GitHub에 게시되지 않았기 때문이다. 컴포넌트의 GitHub 경로에 대한 참조를 코드의 로컬 경로로 바꾸어야 한다.

    Go의 replace에 대한 자세한 내용은 [Go mod 파일 Replace](https://go.dev/ref/mod#go-mod-file-replace)에 있다.

3. 컬렉터 바이너리를 빌드한다.

    포함된 커넥터 컴포넌트를 기술한 빌더 구성 파일을 전달하여 빌더를 실행하면 사용자 정의 컬렉터 바이너리가 빌드된다.

    ```sh
    ./ocb --config [PATH-TO-CONFIG]/builder-config.yaml
    ```

    이렇게 하면 구성 파일에 지정한 출력 경로 디렉터리에 컬렉터 바이너리가 생성된다.

    빌드가 성공하면 다음과 비슷한 출력이 표시된다.

    ```sh
    ./ocb --config builder-config.yaml
    2025-07-15T22:10:10.351+0900    INFO    internal/command.go:99  OpenTelemetry Collector Builder {"version": "0.129.0"}
    2025-07-15T22:10:10.352+0900    INFO    internal/command.go:104 Using config file       {"path": "builder-config.yaml"}
    2025-07-15T22:10:10.353+0900    INFO    builder/config.go:160   Using go        {"go-executable": "/opt/homebrew/Cellar/go@1.23/1.23.6/bin/go"}
    2025-07-15T22:10:10.354+0900    INFO    builder/main.go:99      Sources created {"path": "./otelcol-dev"}
    2025-07-15T22:10:10.516+0900    INFO    builder/main.go:201     Getting go modules
    2025-07-15T22:10:10.554+0900    INFO    builder/main.go:110     Compiling
    2025-07-15T22:10:13.369+0900    INFO    builder/main.go:140     Compiled        {"binary": "./otelcol-dev/otelcol-dev-bin"}
    ```

4. 컬렉터 바이너리를 실행한다.

    이제 3단계 출력에 나온 바이너리 경로(예: `{"binary": "./otelcol-dev/otelcol-dev-bin"}`)를 사용해 사용자 정의 컬렉터 바이너리를 실행할 수 있다.

    ```sh
    ./otelcol-dev/otelcol-dev-bin --config [PATH-TO-CONFIG]/config.yaml
    ```

    출력 경로 이름과 배포판 이름은 `build-config.yaml`에 자세히 나와 있다.

## 커넥터 테스트하기 {#커넥터-테스트하기}

예시 커넥터를 빌드했으니 이제 단위 테스트로 기능을 검증한다. Go 단위 테스트는 더 나은 커버리지를 제공하고 유지 관리하기도 더 쉽다.

### 단위 테스트 작성하기 {#단위-테스트-작성하기}

커넥터 디렉터리에 테스트 파일 `connector_test.go`를 만든다.

> exampleconnector/connector_test.go

```go
package exampleconnector

import (
	"context"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
	"github.com/vibeus/opentelemetry-collector/confmap/xconfmap"
	"go.opentelemetry.io/collector/consumer/consumertest"
	"go.opentelemetry.io/collector/pdata/ptrace"
	"go.uber.org/zap"
)

func TestConsumeTraces(t *testing.T) {
	// Create a test consumer that captures metrics
	metricsConsumer := &consumertest.MetricsSink{}

	// Create connector with test configuration
	cfg := &Config{
		AttributeName: "request.n",
	}

	connector, err := newConnector(zap.NewNop(), cfg, metricsConsumer)
	require.NoError(t, err)

	ctx := context.Background()

	t.Run("span with target attribute generates metric", func(t *testing.T) {
		// Reset the consumer
		metricsConsumer.Reset()

		// Create trace data with target attribute
		traces := ptrace.NewTraces()
		resourceSpan := traces.ResourceSpans().AppendEmpty()
		scopeSpan := resourceSpan.ScopeSpans().AppendEmpty()
		span := scopeSpan.Spans().AppendEmpty()

		// Add the target attribute
		span.Attributes().PutStr("request.n", "test-value")
		span.Attributes().PutStr("http.method", "GET")

		// Consume the traces
		err := connector.ConsumeTraces(ctx, traces)
		require.NoError(t, err)

		// Verify metric was generated
		assert.Equal(t, 1, len(metricsConsumer.AllMetrics()))
	})

	t.Run("span without target attribute does not generate metric", func(t *testing.T) {
		// Reset the consumer
		metricsConsumer.Reset()

		// Create trace data without target attribute
		traces := ptrace.NewTraces()
		resourceSpan := traces.ResourceSpans().AppendEmpty()
		scopeSpan := resourceSpan.ScopeSpans().AppendEmpty()
		span := scopeSpan.Spans().AppendEmpty()

		// Add other attributes but not the target one
		span.Attributes().PutStr("http.method", "POST")
		span.Attributes().PutStr("user.id", "12345")

		// Consume the traces
		err := connector.ConsumeTraces(ctx, traces)
		require.NoError(t, err)

		// Verify no metric was generated
		assert.Equal(t, 0, len(metricsConsumer.AllMetrics()))
	})

	t.Run("multiple spans with mixed attributes", func(t *testing.T) {
		// Reset the consumer
		metricsConsumer.Reset()

		// Create trace data with multiple spans
		traces := ptrace.NewTraces()
		resourceSpan := traces.ResourceSpans().AppendEmpty()
		scopeSpan := resourceSpan.ScopeSpans().AppendEmpty()

		// First span with target attribute
		span1 := scopeSpan.Spans().AppendEmpty()
		span1.Attributes().PutStr("request.n", "value1")

		// Second span without target attribute
		span2 := scopeSpan.Spans().AppendEmpty()
		span2.Attributes().PutStr("other.attr", "value2")

		// Consume the traces
		err := connector.ConsumeTraces(ctx, traces)
		require.NoError(t, err)

		// Should generate exactly one metric (from first span only)
		assert.Equal(t, 1, len(metricsConsumer.AllMetrics()))
	})
}

func TestConnectorCapabilities(t *testing.T) {
	connector := &connectorImp{}
	capabilities := connector.Capabilities()
	assert.False(t, capabilities.MutatesData)
}

func TestCreateDefaultConfig(t *testing.T) {
	cfg := createDefaultConfig()
	assert.NotNil(t, cfg)

	exampleConfig := cfg.(*Config)
	assert.Equal(t, "request.n", exampleConfig.AttributeName)
}

func TestConfigValidation(t *testing.T) {
	t.Run("valid config", func(t *testing.T) {
		cfg := &Config{
			AttributeName: "test.attribute",
		}
		err := xconfmap.Validate(cfg)
		assert.NoError(t, err)
	})

	t.Run("invalid config - empty attribute name", func(t *testing.T) {
		cfg := &Config{
			AttributeName: "",
		}
		err := xconfmap.Validate(cfg)
		assert.Error(t, err)
		assert.Contains(t, err.Error(), "attribute_name must not be empty")
	})
}
```

### 테스트 실행하기 {#테스트-실행하기}

1. **`go.mod`에 테스트 의존성을 추가한다.**

    ```sh
    go mod tidy
    ```

2. **테스트를 실행한다.**

    ```sh
    go test -cover -v ./...
    ```

### 예상 테스트 출력 {#예상-테스트-출력}

테스트가 성공적으로 실행되면 다음과 비슷한 출력이 표시된다.

```sh
go test -cover -v ./...
=== RUN   TestConsumeTraces
=== RUN   TestConsumeTraces/span_with_target_attribute_generates_metric
=== RUN   TestConsumeTraces/span_without_target_attribute_does_not_generate_metric
=== RUN   TestConsumeTraces/multiple_spans_with_mixed_attributes
--- PASS: TestConsumeTraces (0.00s)
    --- PASS: TestConsumeTraces/span_with_target_attribute_generates_metric (0.00s)
    --- PASS: TestConsumeTraces/span_without_target_attribute_does_not_generate_metric (0.00s)
    --- PASS: TestConsumeTraces/multiple_spans_with_mixed_attributes (0.00s)
=== RUN   TestConnectorCapabilities
--- PASS: TestConnectorCapabilities (0.00s)
=== RUN   TestCreateDefaultConfig
--- PASS: TestCreateDefaultConfig (0.00s)
=== RUN   TestConfigValidation
=== RUN   TestConfigValidation/valid_config
=== RUN   TestConfigValidation/invalid_config_-_empty_attribute_name
--- PASS: TestConfigValidation (0.00s)
    --- PASS: TestConfigValidation/valid_config (0.00s)
    --- PASS: TestConfigValidation/invalid_config_-_empty_attribute_name (0.00s)
PASS
coverage: 90.5% of statements
ok      github.com/gord02/exampleconnector      0.501s  coverage: 90.5% of statements
```

이 단위 테스트는 커넥터 기능을 포괄적으로 다루며, 오픈텔레메트리 컬렉터 생태계에서 컴포넌트 동작을 검증하는 데 권장되는 접근 방식이다.

오픈텔레메트리 컬렉터 빌더에 대한 추가 자료:

- [사용자 정의 컬렉터 빌드하기](../../ocb.md)
- [오픈텔레메트리 컬렉터 빌더 README](https://github.com/open-telemetry/opentelemetry-collector/tree/main/cmd/builder)
- [Connected Observability Pipelines in the OpenTelemetry Collector by Dan Jaglowski](https://www.youtube.com/watch?v=uPpZ23iu6kI)
- [커넥터 README](https://github.com/open-telemetry/opentelemetry-collector/blob/main/connector/README.md)
