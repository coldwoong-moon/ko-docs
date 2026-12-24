<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/configure-tracing/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana 문제 해결을 위한 프로파일링 및 추적 설정하기

`grafana-server` 프로세스가 시작할 때 특정 진단 기능을 활성화하도록 설정할 수 있습니다. 이는 특정 성능 문제를 조사할 때 유용할 수 있습니다. 기본적으로 활성화해 두는 것은 권장하지 *않습니다*.

## 프로파일링 켜기 및 프로파일 수집하기

`grafana-server`는 명령줄 옵션 `-profile`로 프로파일링을 활성화하고, `-profile-addr`로 기본 HTTP 주소(`localhost`)를 재정의하고, `-profile-port`로 `pprof` 디버깅 엔드포인트를 사용할 수 있는 기본 HTTP 포트(`6060`)를 재정의하여 시작할 수 있습니다. 또한 [`-profile-block-rate`](https://pkg.go.dev/runtime#SetBlockProfileRate)는 블로킹 프로파일에 보고되는 고루틴 블로킹 이벤트의 비율을 제어하며, 하위 호환성을 위해 기본값은 `1`(즉, 모든 이벤트 추적)입니다. [`-profile-mutex-rate`](https://pkg.go.dev/runtime#SetMutexProfileFraction)는 뮤텍스 프로파일에 보고되는 뮤텍스 경합 이벤트의 비율을 제어하며, 기본값은 `0`(즉, 이벤트를 추적하지 않음)입니다. 비율이 높을수록(즉, 이 값이 작을수록) 정상 작업에 더 많은 오버헤드가 추가됩니다.

프로파일링을 활성화하고 블록 및 뮤텍스 프로파일링은 활성화하지 않은 상태로 Grafana를 실행하면 약간의 오버헤드만 추가되므로 [지속적 프로파일링](https://grafana.com/oss/pyroscope/)에 적합합니다. 10-5(10%-20%)와 같이 작은 비율의 블록 및 뮤텍스 프로파일링을 추가하는 것은 일반적으로 괜찮습니다.

프로파일링을 활성화합니다.

```bash
./grafana server -profile -profile-addr=0.0.0.0 -profile-port=8080
```

블록 및 뮤텍스 프로파일링을 20% 비율로 활성화하여 프로파일링을 활성화합니다.

```bash
./grafana server -profile -profile-addr=0.0.0.0 -profile-port=8080 -profile-block-rate=5 -profile-mutex-rate=5
```

`pprof` 디버깅 엔드포인트는 Grafana HTTP 서버와 다른 포트에서 제공됩니다. `http://<profile-addr><profile-port>/debug/pprof`로 이동하여 사용할 수 있는 디버깅 엔드포인트를 확인하세요.

지속적 프로파일링 시나리오에 더 적합한 추가 [godeltaprof](https://github.com/grafana/pyroscope-go/tree/main/godeltaprof) 엔드포인트도 있습니다. 이러한 엔드포인트는 `/debug/pprof/delta_heap`, `/debug/pprof/delta_block`, `/debug/pprof/delta_mutex`입니다.

환경 변수를 사용하여 프로파일링 설정을 지정하거나 재정의할 수 있습니다.

```bash
export GF_DIAGNOSTICS_PROFILING_ENABLED=true
export GF_DIAGNOSTICS_PROFILING_ADDR=0.0.0.0
export GF_DIAGNOSTICS_PROFILING_PORT=8080
export GF_DIAGNOSTICS_PROFILING_BLOCK_RATE=5
export GF_DIAGNOSTICS_PROFILING_MUTEX_RATE=5
```

일반적으로 프로파일링 데이터를 수집하고 분석할 때 모두 [Go 명령 pprof](https://golang.org/cmd/pprof/)를 사용합니다. [curl](https://curl.se/)이나 이와 비슷한 도구로 프로파일을 수집할 수도 있으며, 이는 Go/pprof 명령을 사용할 수 없는 환경에서 편리할 수 있습니다. 다음은 curl과 pprof를 사용하여 메모리 및 CPU 프로파일을 수집하고 분석하는 몇 가지 사용 예시입니다.

**높은 메모리 사용량/메모리 누수 분석:**

메모리 사용량이 높거나 메모리 누수가 의심될 때는 여러 개의 힙 프로파일을 수집하고 나중에 분석할 때 비교하는 것이 유용합니다. 메모리 사용량이 증가할 수 있도록 각 프로파일을 수집하는 사이에 30초 정도 시간을 두는 것이 좋습니다.

```bash
curl http://<profile-addr>:<profile-port>/debug/pprof/heap > heap1.pprof
sleep 30
curl http://<profile-addr>:<profile-port>/debug/pprof/heap > heap2.pprof
```

그런 다음 pprof 도구를 사용하여 두 힙 프로파일을 비교할 수 있습니다.

```bash
go tool pprof -http=localhost:8081 --base heap1.pprof heap2.pprof
```

**높은 CPU 사용량 분석:**

CPU 사용량이 높을 때는 30초와 같이 일정 기간 동안 CPU 프로파일을 수집하는 것이 좋습니다.

```bash
curl 'http://<profile-addr>:<profile-port>/debug/pprof/profile?seconds=30' > profile.pprof
```

그런 다음 pprof 도구를 사용하여 수집한 CPU 프로파일을 분석할 수 있습니다.

```bash
go tool pprof -http=localhost:8081 profile.pprof
```

## 추적 사용하기

`grafana-server`는 `-tracing` 인수로 추적을 활성화하고, `-tracing-file`로 추적 결과가 기록되는 기본 추적 파일(`trace.out`)을 재정의하여 시작할 수 있습니다. 예를 들면 다음과 같습니다.

```bash
./grafana server -tracing -tracing-file=/tmp/trace.out
```

환경 변수를 사용하여 프로파일링 설정을 지정하거나 재정의할 수 있습니다.

```bash
export GF_DIAGNOSTICS_TRACING_ENABLED=true
export GF_DIAGNOSTICS_TRACING_FILE=/tmp/trace.out
```

웹 브라우저에서 추적을 확인합니다(Go가 설치되어 있어야 합니다).

```bash
go tool trace <trace file>
2019/11/24 22:20:42 Parsing trace...
2019/11/24 22:20:42 Splitting trace...
2019/11/24 22:20:42 Opening browser. Trace viewer is listening on http://127.0.0.1:39735
```

추적 파일을 분석하는 방법에 대한 자세한 내용은 [Go 명령 trace](https://golang.org/cmd/trace/)를 참고하세요.

## 트레이스를 파일로 내보내기

Grafana는 수집기나 추적 백엔드 없이도 자체 분산 트레이스를 OpenTelemetry Protocol(OTLP) JSON 형식으로 로컬 파일에 기록할 수 있습니다. 이렇게 하면 백엔드를 설정하지 않고도 디버깅용 트레이스를 얻을 수 있습니다. 익스포터를 켜고, 문제를 재현한 다음, 파일을 수집하여 공유하면 됩니다.

!!! note

    이 익스포터를 영구 설정으로 사용하지 마세요. Grafana의 문제를 해결하는 데 사용한 다음 끄세요.

이 기능은 이전 섹션의 `-tracing` 옵션과 다릅니다. 해당 옵션은 `go tool trace`를 위한 저수준 Go 런타임 실행 추적을 기록하는 반면, 파일 익스포터는 Grafana가 Jaeger 또는 OTLP 엔드포인트로 전송하는 것과 같은 OpenTelemetry 스팬을 내보내며, 이 스팬은 요청이 Grafana를 통과하는 과정을 설명합니다.

이 기능을 켜려면 `[tracing.opentelemetry.file]` 섹션에서 `path`를 설정합니다. Grafana는 `tracing.opentelemetry.jaeger` 또는 `tracing.opentelemetry.otlp` 엔드포인트를 설정하지 않은 경우에만 이 익스포터를 사용합니다. Grafana는 디스크 공간을 보호하기 위해 각 캡처를 파일 크기와 기간으로 제한합니다.

```ini
[tracing.opentelemetry.file]
path = /var/lib/grafana/traces/capture.json
```

사용할 수 있는 옵션은 설정 레퍼런스의 [`[tracing.opentelemetry.file]`](../index.md#tracingopentelemetryfile)을 참고하세요.

캡처한 파일을 보려면 Grafana를 열고 **Explore**로 이동하여 Tempo 데이터 소스를 선택한 다음 **Import trace**를 선택합니다.
