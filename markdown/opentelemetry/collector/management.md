<!-- 원문: https://opentelemetry.io/docs/collector/management/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 관리

이 문서는 대규모 오픈텔레메트리 컬렉터 배포를 관리하는 방법을 설명한다.

이 페이지를 최대한 활용하려면 컬렉터를 설치하고 구성하는 방법을 알고 있어야 한다. 이 주제는 다른 곳에서 다룬다.

- 오픈텔레메트리 컬렉터를 설치하는 방법을 이해하려면 [빠른 시작](quick-start.md)을 참고한다.
- 텔레메트리 파이프라인을 설정하여 오픈텔레메트리 컬렉터를 구성하는 방법은 [구성][Configuration]을 참고한다.

## 기본 사항 {#기본-사항}

대규모 텔레메트리 수집에는 에이전트를 관리하기 위한 체계적인 접근 방식이 필요하다. 일반적인 에이전트 관리 작업은 다음과 같다.

1. 에이전트 정보와 구성의 조회. 에이전트 정보에는 버전, 운영 체제 관련 정보, 기능이 포함될 수 있다. 에이전트의 구성은 텔레메트리 수집 설정을 가리키며, 예를 들어 오픈텔레메트리 컬렉터 [구성][configuration]이 이에 해당한다.
1. 에이전트의 업그레이드/다운그레이드와, 기본 에이전트 기능 및 플러그인을 포함한 에이전트별 패키지 관리.
1. 에이전트에 새 구성 적용. 환경의 변화나 정책 변경 때문에 필요할 수 있다.
1. 에이전트의 상태 및 성능 모니터링. 일반적으로 CPU와 메모리 사용량, 그리고 처리 속도나 백프레셔 관련 정보 같은 에이전트별 메트릭을 모니터링한다.
1. TLS 인증서 처리(폐기와 교체) 같은 컨트롤 플레인과 에이전트 간의 연결 관리.

모든 사용 사례에서 위의 모든 에이전트 관리 작업에 대한 지원이 필요한 것은 아니다. 오픈텔레메트리의 맥락에서 *4. 상태 및 성능 모니터링* 작업은 오픈텔레메트리를 사용해 수행하는 것이 이상적이다.

## OpAMP {#opamp}

관측 가능성 벤더와 클라우드 제공업체는 에이전트 관리를 위한 독점 솔루션을 제공한다. 오픈소스 관측 가능성 분야에는 에이전트 관리에 사용할 수 있는 새롭게 떠오르는 표준인 [Open Agent Management Protocol][] (OpAMP)이 있다.

[OpAMP 명세][OpAMP specification]는 텔레메트리 데이터 에이전트 집합을 관리하는 방법을 정의한다. 이러한 에이전트는 [오픈텔레메트리 컬렉터](index.md), Fluent Bit 또는 기타 에이전트의 임의 조합일 수 있다.

!!! note

    여기서 "에이전트"라는 용어는 OpAMP에 응답하는 오픈텔레메트리 컴포넌트를 통칭하는 말로 사용되며, 컬렉터일 수도 있고 SDK 컴포넌트일 수도 있다.


OpAMP는 HTTP와 웹소켓을 통한 통신을 지원하는 클라이언트/서버 프로토콜이다.

- **OpAMP 서버**는 컨트롤 플레인의 일부이며, 텔레메트리 에이전트 집합을 관리하는 오케스트레이터 역할을 한다.
- **OpAMP 클라이언트**는 데이터 플레인의 일부이다. OpAMP의 클라이언트 측은 [오픈텔레메트리 컬렉터의 OpAMP 지원][opamp-in-otel-collector]에서처럼 프로세스 내부에 구현할 수 있다. 또는 OpAMP의 클라이언트 측을 프로세스 외부에 구현할 수도 있다. 후자의 경우, OpAMP 서버와의 OpAMP 전용 통신을 담당하는 동시에 구성을 적용하거나 업그레이드하는 등 텔레메트리 에이전트를 제어하는 슈퍼바이저를 사용할 수 있다. 슈퍼바이저와 텔레메트리 간의 통신은 OpAMP의 일부가 아니라는 점에 유의한다.

구체적인 구성을 살펴본다.

![OpAMP 구성 예시](../../../opentelemetry/collector/img/opamp.svg)

1. 다음을 수행하는 파이프라인으로 구성된 오픈텔레메트리 컬렉터:
    - (A) 다운스트림 소스에서 시그널을 수신한다
    - (B) 업스트림 목적지로 시그널을 내보낸다. 여기에는 컬렉터 자체에 대한 텔레메트리가 포함될 수 있다(OpAMP `own_xxx` 연결 설정으로 나타낸다).
1. 서버 측 OpAMP 부분을 구현하는 컨트롤 플레인과 OpAMP 클라이언트 측을 구현하는 컬렉터(또는 컬렉터를 제어하는 슈퍼바이저) 간의 양방향 OpAMP 제어 흐름.

### 직접 해 보기 {#직접-해-보기}

[Go로 작성된 OpAMP 프로토콜 구현체][opamp-go]를 사용해 간단한 OpAMP 구성을 직접 시험해 볼 수 있다. 다음 실습에는 Go 1.22 이상이 필요하다.

예시 OpAMP 서버로 이루어진 간단한 OpAMP 컨트롤 플레인을 설정하고, [OpAMP 슈퍼바이저][opamp-supervisor]를 사용해 오픈텔레메트리 컬렉터를 연결한다.

#### 1단계 - OpAMP 서버 시작하기 {#1단계---opamp-서버-시작하기}

`open-telemetry/opamp-go` 리포지터리를 클론한다.

```sh
git clone https://github.com/open-telemetry/opamp-go.git
```

`./opamp-go/internal/examples/server` 디렉터리에서 OpAMP 서버를 실행한다.

```console
$ go run .
2025/04/20 15:10:35.307207 [MAIN] OpAMP Server starting...
2025/04/20 15:10:35.308201 [MAIN] OpAMP Server running...
```

#### 2단계 - 오픈텔레메트리 컬렉터 설치하기 {#2단계---오픈텔레메트리-컬렉터-설치하기}

OpAMP 슈퍼바이저가 관리할 수 있는 오픈텔레메트리 컬렉터 바이너리가 필요하다. 이를 위해 [오픈텔레메트리 컬렉터 Contrib][otelcolcontrib] 배포판을 설치한다. 컬렉터 바이너리를 설치한 경로는 다음 구성에서 `$OTEL_COLLECTOR_BINARY`로 표시한다.

#### 3단계 - OpAMP 슈퍼바이저 설치하기 {#3단계---opamp-슈퍼바이저-설치하기}

`opampsupervisor` 바이너리는 [`cmd/opampsupervisor` 태그가 붙은 오픈텔레메트리 컬렉터 릴리스][tags]에서 다운로드할 수 있는 에셋으로 제공된다. OS와 칩셋에 따라 이름이 붙은 에셋 목록이 있으므로 자신의 구성에 맞는 것을 다운로드한다.

=== "Linux (AMD 64)"

    ```sh
    curl --proto '=https' --tlsv1.2 -fL -o opampsupervisor \
    "https://github.com/open-telemetry/opentelemetry-collector-releases/releases/download/cmd%2Fopampsupervisor%2Fv0.159.0/opampsupervisor_0.159.0_linux_amd64"
    chmod +x opampsupervisor
    ```

=== "Linux (ARM 64)"

    ```sh
    curl --proto '=https' --tlsv1.2 -fL -o opampsupervisor \
    "https://github.com/open-telemetry/opentelemetry-collector-releases/releases/download/cmd%2Fopampsupervisor%2Fv0.159.0/opampsupervisor_0.159.0_linux_arm64"
    chmod +x opampsupervisor
    ```

=== "Linux (ppc64le) "

    ```sh
    curl --proto '=https' --tlsv1.2 -fL -o opampsupervisor \
    "https://github.com/open-telemetry/opentelemetry-collector-releases/releases/download/cmd%2Fopampsupervisor%2Fv0.159.0/opampsupervisor_0.159.0_linux_ppc64le"
    chmod +x opampsupervisor
    ```

=== "macOS (AMD 64)"

    ```sh
    curl --proto '=https' --tlsv1.2 -fL -o opampsupervisor \
    "https://github.com/open-telemetry/opentelemetry-collector-releases/releases/download/cmd%2Fopampsupervisor%2Fv0.159.0/opampsupervisor_0.159.0_darwin_amd64"
    chmod +x opampsupervisor
    ```

=== "macOS (ARM 64)"

    ```sh
    curl --proto '=https' --tlsv1.2 -fL -o opampsupervisor \
    "https://github.com/open-telemetry/opentelemetry-collector-releases/releases/download/cmd%2Fopampsupervisor%2Fv0.159.0/opampsupervisor_0.159.0_darwin_arm64"
    chmod +x opampsupervisor
    ```

=== "Windows (AMD 64)"

    ```sh
    Invoke-WebRequest -Uri "https://github.com/open-telemetry/opentelemetry-collector-releases/releases/download/cmd%2Fopampsupervisor%2Fv0.159.0/opampsupervisor_0.159.0_windows_amd64.exe" -OutFile "opampsupervisor.exe"
    Unblock-File -Path "opampsupervisor.exe"
    ```


#### 4단계 - OpAMP 슈퍼바이저 구성 파일 만들기 {#4단계---opamp-슈퍼바이저-구성-파일-만들기}

다음 내용으로 `supervisor.yaml`이라는 파일을 만든다.

```yaml
server:
  endpoint: wss://127.0.0.1:4320/v1/opamp
  tls:
    insecure_skip_verify: true

capabilities:
  accepts_remote_config: true
  reports_effective_config: true
  reports_own_metrics: false
  reports_own_logs: true
  reports_own_traces: false
  reports_health: true

agent:
  executable: $OTEL_COLLECTOR_BINARY

storage:
  directory: ./storage
```

!!! note

    `$OTEL_COLLECTOR_BINARY`를 실제 파일 경로로 바꾸어야 한다. 예를 들어 Linux나 macOS에서 컬렉터를 `/usr/local/bin/`에 설치했다면 `$OTEL_COLLECTOR_BINARY`를 `/usr/local/bin/otelcol`로 바꾼다.


#### 5단계 - OpAMP 슈퍼바이저 실행하기 {#5단계---opamp-슈퍼바이저-실행하기}

이제 슈퍼바이저를 실행할 차례이며, 슈퍼바이저는 다시 오픈텔레메트리 컬렉터를 실행한다.

```console
$ ./opampsupervisor --config=./supervisor.yaml
{"level":"info","ts":1745154644.746028,"logger":"supervisor","caller":"supervisor/supervisor.go:340","msg":"Supervisor starting","id":"01965352-9958-72da-905c-e40329c32c64"}
{"level":"info","ts":1745154644.74608,"logger":"supervisor","caller":"supervisor/supervisor.go:1086","msg":"No last received remote config found"}
```

모든 것이 잘 되었다면 이제 [http://localhost:4321/](http://localhost:4321/)로 이동하여 OpAMP 서버 UI에 접근할 수 있다. 슈퍼바이저가 관리하는 에이전트 목록에 컬렉터가 표시되어야 한다.

![OpAMP 구성 예시](../../../opentelemetry/collector/img/opamp-server-ui.png.webp)

#### 6단계 - 원격으로 오픈텔레메트리 컬렉터 구성하기 {#6단계---원격으로-오픈텔레메트리-컬렉터-구성하기}

서버 UI에서 컬렉터를 클릭하고 다음 내용을 `Additional Configuration` 상자에 붙여 넣는다.

```yaml
receivers:
  host_metrics:
    collection_interval: 10s
    scrapers:
      cpu:

exporters:
  # NOTE: Prior to v0.86.0 use `logging` instead of `debug`.
  debug:
    verbosity: detailed

service:
  pipelines:
    metrics:
      receivers: [host_metrics]
      exporters: [debug]
```

`Save and Send to Agent`를 클릭한다.

![OpAMP 추가 구성](../../../opentelemetry/collector/img/opamp-server-additional-config.png.webp)

페이지를 새로 고치고 에이전트 상태가 `Up: true`로 표시되는지 확인한다.

![OpAMP 에이전트](../../../opentelemetry/collector/img/opamp-server-agent.png.webp)

내보낸 메트릭을 컬렉터에 쿼리할 수 있다(레이블 값에 유의한다).

```console
$ curl localhost:8888/metrics
# HELP otelcol_exporter_send_failed_metric_points Number of metric points in failed attempts to send to destination. [alpha]
# TYPE otelcol_exporter_send_failed_metric_points counter
otelcol_exporter_send_failed_metric_points{exporter="debug",service_instance_id="01965352-9958-72da-905c-e40329c32c64",service_name="otelcol-contrib",service_version="0.124.1"} 0
# HELP otelcol_exporter_sent_metric_points Number of metric points successfully sent to destination. [alpha]
# TYPE otelcol_exporter_sent_metric_points counter
otelcol_exporter_sent_metric_points{exporter="debug",service_instance_id="01965352-9958-72da-905c-e40329c32c64",service_name="otelcol-contrib",service_version="0.124.1"} 132
# HELP otelcol_process_cpu_seconds Total CPU user and system time in seconds [alpha]
# TYPE otelcol_process_cpu_seconds counter
otelcol_process_cpu_seconds{service_instance_id="01965352-9958-72da-905c-e40329c32c64",service_name="otelcol-contrib",service_version="0.124.1"} 0.127965
...
```

컬렉터의 로그를 살펴볼 수도 있다.

```console
$ cat ./storage/agent.log
{"level":"info","ts":"2025-04-20T15:11:12.996+0200","caller":"service@v0.124.0/service.go:199","msg":"Setting up own telemetry..."}
{"level":"info","ts":"2025-04-20T15:11:12.996+0200","caller":"builders/builders.go:26","msg":"Development component. May change in the future."}
{"level":"info","ts":"2025-04-20T15:11:12.997+0200","caller":"service@v0.124.0/service.go:266","msg":"Starting otelcol-contrib...","Version":"0.124.1","NumCPU":11}
{"level":"info","ts":"2025-04-20T15:11:12.997+0200","caller":"extensions/extensions.go:41","msg":"Starting extensions..."}
{"level":"info","ts":"2025-04-20T15:11:12.997+0200","caller":"extensions/extensions.go:45","msg":"Extension is starting..."}
{"level":"info","ts":"2025-04-20T15:11:13.022+0200","caller":"extensions/extensions.go:62","msg":"Extension started."}
{"level":"info","ts":"2025-04-20T15:11:13.022+0200","caller":"extensions/extensions.go:45","msg":"Extension is starting..."}
{"level":"info","ts":"2025-04-20T15:11:13.022+0200","caller":"healthcheckextension@v0.124.1/healthcheckextension.go:32","msg":"Starting health_check extension","config":{"Endpoint":"localhost:58760","TLSSetting":null,"CORS":null,"Auth":null,"MaxRequestBodySize":0,"IncludeMetadata":false,"ResponseHeaders":null,"CompressionAlgorithms":null,"ReadTimeout":0,"ReadHeaderTimeout":0,"WriteTimeout":0,"IdleTimeout":0,"Path":"/","ResponseBody":null,"CheckCollectorPipeline":{"Enabled":false,"Interval":"5m","ExporterFailureThreshold":5}}}
{"level":"info","ts":"2025-04-20T15:11:13.022+0200","caller":"extensions/extensions.go:62","msg":"Extension started."}
{"level":"info","ts":"2025-04-20T15:11:13.024+0200","caller":"healthcheck/handler.go:132","msg":"Health Check state change","status":"ready"}
{"level":"info","ts":"2025-04-20T15:11:13.024+0200","caller":"service@v0.124.0/service.go:289","msg":"Everything is ready. Begin running and processing data."}
{"level":"info","ts":"2025-04-20T15:11:14.025+0200","msg":"Metrics","resource metrics":1,"metrics":1,"data points":44}
```

## 기타 정보 {#기타-정보}

- 블로그 게시물:
    - [Open Agent Management Protocol (OpAMP) State of the Nation 2023][blog-opamp-status]
    - [Using OpenTelemetry OpAMP to modify service telemetry on the go][blog-opamp-service-telemetry]
- YouTube 동영상:
    - [Smooth Scaling With the OpAMP Supervisor: Managing Thousands of OpenTelemetry Collectors][video-opamp-smooth-scaling]
    - [Remote Control for Observability Using the Open Agent Management Protocol][video-opamp-remote-control]
    - [What is OpAMP & What is BindPlane][video-opamp-bindplane]
    - [Lightning Talk: Managing OpenTelemetry Through the OpAMP Protocol][video-opamp-lt]

[configuration]: configuration.md
[Open Agent Management Protocol]: https://github.com/open-telemetry/opamp-spec
[OpAMP specification]: https://opentelemetry.io/docs/specs/opamp/
[opamp-in-otel-collector]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/cmd/opampsupervisor/specification/README.md
[opamp-go]: https://github.com/open-telemetry/opamp-go
[opamp-supervisor]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/cmd/opampsupervisor
[otelcolcontrib]: https://github.com/open-telemetry/opentelemetry-collector-releases/releases
[tags]: https://github.com/open-telemetry/opentelemetry-collector-releases/tags
[blog-opamp-status]: https://opentelemetry.io/blog/2023/opamp-status/
[blog-opamp-service-telemetry]: https://opentelemetry.io/blog/2022/opamp/
[video-opamp-smooth-scaling]: https://www.youtube.com/watch?v=g8rtqqNTL9Q
[video-opamp-remote-control]: https://www.youtube.com/watch?v=t550FzDi054
[video-opamp-bindplane]: https://www.youtube.com/watch?v=N18z2dOJSd8
[video-opamp-lt]: https://www.youtube.com/watch?v=LUsfZFRM4yo
