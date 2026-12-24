<!-- 원문: https://prometheus.io/docs/guides/go-application/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Prometheus용으로 Go 애플리케이션 계측하기

Prometheus에는 Go 애플리케이션을 계측하는 데 사용할 수 있는 공식 [Go 클라이언트 라이브러리](https://github.com/prometheus/client_golang)가 있습니다. 이 가이드에서는 HTTP를 통해 Prometheus 메트릭을 노출하는 간단한 Go 애플리케이션을 만듭니다.

!!! note

    포괄적인 API 문서는 Prometheus의 다양한 Go 라이브러리에 대한 [GoDoc](https://godoc.org/github.com/prometheus/client_golang)을 참고하세요.

## 설치

가이드에 필요한 `prometheus`, `promauto`, `promhttp` 라이브러리는 [`go get`](https://golang.org/doc/articles/go_command.html)을 사용해 설치할 수 있습니다.

```bash
go get github.com/prometheus/client_golang/prometheus
go get github.com/prometheus/client_golang/prometheus/promauto
go get github.com/prometheus/client_golang/prometheus/promhttp
```

## Go 노출의 작동 방식

Go 애플리케이션에서 Prometheus 메트릭을 노출하려면 `/metrics` HTTP 엔드포인트를 제공해야 합니다. [`prometheus/promhttp`](https://godoc.org/github.com/prometheus/client_golang/prometheus/promhttp) 라이브러리의 HTTP [`Handler`](https://godoc.org/github.com/prometheus/client_golang/prometheus/promhttp#Handler)를 핸들러 함수로 사용할 수 있습니다.

예를 들어 다음의 최소 애플리케이션은 `http://localhost:2112/metrics`를 통해 Go 애플리케이션의 기본 메트릭을 노출합니다.

```go
package main

import (
	"net/http"

	"github.com/prometheus/client_golang/prometheus"
	"github.com/prometheus/client_golang/prometheus/collectors"
	"github.com/prometheus/client_golang/prometheus/promhttp"
)

func main() {
	reg := prometheus.NewRegistry()
	reg.MustRegister(
		collectors.NewGoCollector(),
		collectors.NewProcessCollector(collectors.ProcessCollectorOpts{}),
	)
	http.Handle("/metrics", promhttp.HandlerFor(reg, promhttp.HandlerOpts{}))
	http.ListenAndServe(":2112", nil)
}
```

애플리케이션을 시작하려면 다음과 같이 합니다.

```bash
go run main.go
```

메트릭에 접근하려면 다음과 같이 합니다.

```bash
curl http://localhost:2112/metrics
```

## 자체 메트릭 추가하기

[위의](#how-go-exposition-works) 애플리케이션은 기본 Go 메트릭만 노출합니다. 애플리케이션에 특화된 사용자 지정 메트릭도 등록할 수 있습니다. 다음 예제 애플리케이션은 지금까지 처리한 작업 수를 세는 `myapp_processed_ops_total` [카운터](../concepts/metric_types.md#counter)를 노출합니다. 2초마다 카운터가 1씩 증가합니다.

```go
package main

import (
	"net/http"
	"time"

	"github.com/prometheus/client_golang/prometheus"
	"github.com/prometheus/client_golang/prometheus/promauto"
	"github.com/prometheus/client_golang/prometheus/promhttp"
)

type metrics struct {
	opsProcessed prometheus.Counter
}

func newMetrics(reg prometheus.Registerer) *metrics {
	m := &metrics{
		opsProcessed: promauto.With(reg).NewCounter(prometheus.CounterOpts{
			Name: "myapp_processed_ops_total",
			Help: "The total number of processed events",
		}),
	}
	return m
}

func recordMetrics(m *metrics) {
	go func() {
		for {
			m.opsProcessed.Inc()
			time.Sleep(2 * time.Second)
		}
	}()
}

func main() {
	reg := prometheus.NewRegistry()
	m := newMetrics(reg)
	recordMetrics(m)

	http.Handle("/metrics", promhttp.HandlerFor(reg, promhttp.HandlerOpts{}))
	http.ListenAndServe(":2112", nil)
}
```

애플리케이션을 실행하려면 다음과 같이 합니다.

```bash
go run main.go
```

메트릭에 접근하려면 다음과 같이 합니다.

```bash
curl http://localhost:2112/metrics
```

메트릭 출력에서 `myapp_processed_ops_total` 카운터의 도움말 텍스트, 타입 정보, 현재 값을 볼 수 있습니다.

```
# HELP myapp_processed_ops_total The total number of processed events
# TYPE myapp_processed_ops_total counter
myapp_processed_ops_total 5
```

로컬에서 실행 중인 Prometheus 인스턴스가 애플리케이션에서 메트릭을 스크레이프하도록 [설정](../prometheus/configuration/configuration.md#scrape_config)할 수 있습니다. 다음은 `prometheus.yml` 설정 예제입니다.

```yaml
scrape_configs:
- job_name: myapp
  scrape_interval: 10s
  static_configs:
  - targets:
    - localhost:2112
```

## Go 클라이언트의 다른 기능

이 가이드에서는 Prometheus Go 클라이언트 라이브러리에서 사용할 수 있는 기능 중 극히 일부만 다루었습니다. [게이지](https://godoc.org/github.com/prometheus/client_golang/prometheus#Gauge)와 [히스토그램](https://godoc.org/github.com/prometheus/client_golang/prometheus#Histogram) 같은 다른 메트릭 타입, [비전역 레지스트리](https://godoc.org/github.com/prometheus/client_golang/prometheus#Registry), Prometheus [PushGateway](../instrumenting/pushing.md)로 [메트릭을 푸시](https://godoc.org/github.com/prometheus/client_golang/prometheus/push)하는 함수, Prometheus와 [Graphite](https://godoc.org/github.com/prometheus/client_golang/prometheus/graphite)의 연결 등도 사용할 수 있습니다.

## 요약

이 가이드에서는 Prometheus에 메트릭을 노출하는 예제 Go 애플리케이션 두 개(하나는 기본 Go 메트릭만 노출하고, 다른 하나는 사용자 지정 Prometheus 카운터도 노출함)를 만들고, 그 애플리케이션에서 메트릭을 스크레이프하도록 Prometheus 인스턴스를 설정했습니다.
