<!-- 원문: https://prometheus.io/docs/tutorials/instrumenting_http_server_in_go/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Go로 작성한 HTTP 서버 계측하기

이 튜토리얼에서는 간단한 Go HTTP 서버를 만들고, 서버가 처리한 총 요청 수를 세는 카운터 메트릭을 추가하여 계측합니다.

다음은 응답으로 `pong`을 반환하는 `/ping` 엔드포인트가 있는 간단한 HTTP 서버입니다.

```go
package main

import (
   "fmt"
   "net/http"
)

func ping(w http.ResponseWriter, req *http.Request) {
   fmt.Fprintf(w,"pong")
}

func main() {
   http.HandleFunc("/ping", ping)

   http.ListenAndServe(":8090", nil)
}
```

서버를 컴파일하고 실행합니다.

```bash
go build server.go
./server
```

이제 브라우저에서 `http://localhost:8090/ping`을 열면 `pong`이 보여야 합니다.

[![서버](../../../prometheus/img/server.png.webp)](../../../prometheus/img/server.png.webp)

이제 ping 엔드포인트에 대한 요청 수를 계측하는 메트릭을 서버에 추가하겠습니다. 요청 수는 내려가지 않고 증가하기만 한다는 것을 알고 있으므로 카운터 메트릭 타입이 적합합니다.

Prometheus 카운터를 만듭니다.

```go
type metrics struct {
	pingCounter prometheus.Counter
}

func newMetrics(reg prometheus.Registerer) *metrics {
	m := &metrics{
		pingCounter: promauto.With(reg).NewCounter(
			prometheus.CounterOpts{
				Name: "ping_request_count",
				Help: "Number of requests handled by the ping handler.",
			}),
	}
	return m
}
```

다음으로 `m.pingCounter.Inc()`를 사용해 카운터의 값을 증가시키도록 ping 핸들러를 업데이트합니다.

```go
func ping(m *metrics) func(w http.ResponseWriter, req *http.Request) {
	return func(w http.ResponseWriter, req *http.Request) {
		m.pingCounter.Inc()
		fmt.Fprintf(w, "pong")
	}
}
```

그런 다음 Prometheus 레지스트리를 만들고, Go 런타임 및 프로세스 메트릭의 수집기와 카운터를 등록하고, 메트릭을 노출합니다.

```go
func main() {
	reg := prometheus.NewRegistry()
	reg.MustRegister(
		collectors.NewGoCollector(),
		collectors.NewProcessCollector(collectors.ProcessCollectorOpts{}),
	)
	m := newMetrics(reg)

	http.HandleFunc("/ping", ping(m))
	http.Handle("/metrics", promhttp.HandlerFor(reg, promhttp.HandlerOpts{}))
	http.ListenAndServe(":8090", nil)
}
```

사용자 지정 레지스트리는 빈 상태로 시작하므로 `reg.MustRegister`가 Go 런타임 및 프로세스 수집기를 추가합니다.
`promauto.With(reg).NewCounter(...)`는 카운터를 만들고 `reg`에 등록합니다.
메트릭을 노출하기 위해 Go Prometheus 클라이언트 라이브러리는 promhttp 패키지를 제공합니다.
`promhttp.HandlerFor(reg, promhttp.HandlerOpts{})`는 `reg`에 등록된 메트릭을 노출하는 `http.Handler`를 제공합니다.

`server.go`를 계측이 완료된 전체 예제로 바꿉니다.

```go
package main

import (
	"fmt"
	"net/http"

	"github.com/prometheus/client_golang/prometheus"
	"github.com/prometheus/client_golang/prometheus/collectors"
	"github.com/prometheus/client_golang/prometheus/promauto"
	"github.com/prometheus/client_golang/prometheus/promhttp"
)

type metrics struct {
	pingCounter prometheus.Counter
}

func newMetrics(reg prometheus.Registerer) *metrics {
	m := &metrics{
		pingCounter: promauto.With(reg).NewCounter(
			prometheus.CounterOpts{
				Name: "ping_request_count",
				Help: "Number of requests handled by the ping handler.",
			}),
	}
	return m
}

func ping(m *metrics) func(w http.ResponseWriter, req *http.Request) {
	return func(w http.ResponseWriter, req *http.Request) {
		m.pingCounter.Inc()
		fmt.Fprintf(w, "pong")
	}
}

func main() {
	reg := prometheus.NewRegistry()
	reg.MustRegister(
		collectors.NewGoCollector(),
		collectors.NewProcessCollector(collectors.ProcessCollectorOpts{}),
	)
	m := newMetrics(reg)

	http.HandleFunc("/ping", ping(m))
	http.Handle("/metrics", promhttp.HandlerFor(reg, promhttp.HandlerOpts{}))
	http.ListenAndServe(":8090", nil)
}
```

예제를 실행합니다.

```bash
go mod init prom_example
go mod tidy
go run server.go
```

`http://localhost:8090/ping`에 세 번 요청한 뒤 `http://localhost:8090/metrics`에 요청하면 다음을 포함한 메트릭이 반환됩니다.

[![go_threads, 값이 3인 ping_request_count, process_cpu_seconds_total을 보여 주는 메트릭 페이지](../../../prometheus/img/ping_metric.png.webp)](../../../prometheus/img/ping_metric.png.webp)

여기서 `ping_request_count`는 `/ping` 엔드포인트가 3번 호출되었음을 보여 줍니다.

Go 및 프로세스 수집기는 `go_threads`와 `process_cpu_seconds_total` 같은 메트릭도 노출합니다.
사용할 수 있는 프로세스 메트릭은 운영 체제에 따라 다릅니다.

첫 번째 메트릭 익스포터를 만들었습니다. 이제 서버에서 메트릭을 스크레이프하도록 Prometheus 설정을 업데이트하겠습니다.

```yaml
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: prometheus
    static_configs:
      - targets: ["localhost:9090"]
  - job_name: simple_server
    static_configs:
      - targets: ["localhost:8090"]
```

<code>prometheus --config.file=prometheus.yml</code>

<iframe width="560" height="315" src="https://www.youtube.com/embed/yQIWgZoiW0o" frameborder="0" allowfullscreen></iframe>
