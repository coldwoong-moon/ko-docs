<!-- 원문: https://prometheus.io/docs/guides/node-exporter/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Node Exporter로 Linux 호스트 메트릭 모니터링하기

Prometheus [**Node Exporter**](https://github.com/prometheus/node_exporter)는 하드웨어 및 커널과 관련된 매우 다양한 메트릭을 노출합니다.

이 가이드에서는 다음을 수행합니다.

* `localhost`에서 Node Exporter 시작하기
* 실행 중인 Node Exporter에서 메트릭을 스크레이프하도록 설정된 Prometheus 인스턴스를 `localhost`에서 시작하기

!!! note

    Prometheus Node Exporter는 *nix 시스템용이며, Windows에는 비슷한 목적으로 사용하는 [Windows exporter](https://github.com/prometheus-community/windows_exporter)가 있습니다.

## Node Exporter 설치와 실행

Prometheus Node Exporter는 tarball로 설치할 수 있는 단일 정적 바이너리입니다. Prometheus [다운로드 페이지](https://prometheus.io/download#node_exporter)에서 다운로드한 뒤 압축을 풀고 실행합니다.

```bash
# NOTE: Replace the URL with one from the above mentioned "downloads" page.
# Node Exporter is available for multiple OS targets and architectures.
# Downloads are available at:
# https://github.com/prometheus/node_exporter/releases/download/v<VERSION>/node_exporter-<VERSION>.<OS>-<ARCH>.tar.gz
#
# <VERSION>, <OS>, and <ARCH> are placeholders:
# - <VERSION>: Release version (e.g., 1.10.2)
# - <OS>: Operating system (e.g., linux, darwin, freebsd)
# - <ARCH>: Architecture (e.g., amd64, arm64, 386)
#
# For this example, we will use Node Exporter version 1.10.2 for a Linux system with amd64 architecture.

wget https://github.com/prometheus/node_exporter/releases/download/v1.10.2/node_exporter-1.10.2.linux-amd64.tar.gz
tar xvfz node_exporter-1.10.2.linux-amd64.tar.gz
cd node_exporter-1.10.2.linux-amd64
./node_exporter
```

Node Exporter가 실행 중이며 포트 9100에서 메트릭을 노출하고 있음을 나타내는 다음과 같은 출력이 표시되어야 합니다.

```
INFO[0000] Starting node_exporter (version=0.16.0, branch=HEAD, revision=d42bd70f4363dced6b77d8fc311ea57b63387e4f)  source="node_exporter.go:82"
INFO[0000] Build context (go=go1.9.6, user=root@a67a9bc13a69, date=20180515-15:53:28)  source="node_exporter.go:83"
INFO[0000] Enabled collectors:                           source="node_exporter.go:90"
INFO[0000]  - boottime                                   source="node_exporter.go:97"
...
INFO[0000] Listening on :9100                            source="node_exporter.go:111"
```

## Node Exporter 메트릭

Node Exporter를 설치하고 실행한 뒤에는 `/metrics` 엔드포인트에 cURL을 실행하여 메트릭이 내보내지고 있는지 확인할 수 있습니다.

```bash
curl http://localhost:9100/metrics
```

다음과 같은 출력이 표시되어야 합니다.

```
# HELP go_gc_duration_seconds A summary of the GC invocation durations.
# TYPE go_gc_duration_seconds summary
go_gc_duration_seconds{quantile="0"} 3.8996e-05
go_gc_duration_seconds{quantile="0.25"} 4.5926e-05
go_gc_duration_seconds{quantile="0.5"} 5.846e-05
# etc.
```

성공입니다! 이제 Node Exporter가 Prometheus가 스크레이프할 수 있는 메트릭을 노출하고 있으며, 출력의 더 아래쪽에는 (`node_` 접두사가 붙은) 매우 다양한 시스템 메트릭도 포함되어 있습니다. 이 메트릭을 (도움말 및 타입 정보와 함께) 보려면 다음과 같이 합니다.

```bash
curl http://localhost:9100/metrics | grep "node_"
```

## Prometheus 인스턴스 설정

로컬에서 실행 중인 Prometheus 인스턴스가 Node Exporter 메트릭에 접근하려면 올바르게 설정해야 합니다. 다음 [`prometheus.yml`](../prometheus/configuration/configuration.md) 예제 설정 파일은 Prometheus 인스턴스가 `localhost:9100`을 통해 Node Exporter에서 스크레이프하도록 하고 그 빈도를 지정합니다.

<a id="config"></a>

```yaml
global:
  scrape_interval: 15s

scrape_configs:
- job_name: node
  static_configs:
  - targets: ['localhost:9100']
```

Prometheus를 설치하려면 플랫폼에 맞는 [최신 릴리스를 다운로드](https://prometheus.io/download)하고 압축을 풉니다.

```bash
wget https://github.com/prometheus/prometheus/releases/download/v*/prometheus-*.*-amd64.tar.gz
tar xvf prometheus-*.*-amd64.tar.gz
cd prometheus-*.*
```

Prometheus를 설치한 뒤에는 [위에서](#configuring-your-prometheus-instances) 만든 Prometheus 설정을 가리키도록 `--config.file` 플래그를 사용해 시작할 수 있습니다.

```bash
./prometheus --config.file=./prometheus.yml
```

## Prometheus 표현식 브라우저로 Node Exporter 메트릭 살펴보기

이제 Prometheus가 실행 중인 Node Exporter 인스턴스에서 메트릭을 스크레이프하고 있으므로, Prometheus UI([표현식 브라우저](../visualization/browser.md)라고도 함)를 사용해 그 메트릭을 살펴볼 수 있습니다. 브라우저에서 `localhost:9090/graph`로 이동하고 페이지 상단의 기본 표현식 입력란을 사용해 표현식을 입력합니다. 표현식 입력란은 다음과 같습니다.

![Prometheus 표현식 브라우저](../../../prometheus/img/prometheus-expression-bar.png.webp)

Node Exporter에 특화된 메트릭에는 `node_` 접두사가 붙으며 `node_cpu_seconds_total`, `node_exporter_build_info` 같은 메트릭이 포함됩니다.

아래 링크를 클릭하면 몇 가지 예제 메트릭을 볼 수 있습니다.

메트릭 | 의미
:------|:-------
[`rate(node_cpu_seconds_total{mode="system"}[1m])`](http://localhost:9090/graph?g0.range_input=1h&g0.expr=rate(node_cpu_seconds_total%7Bmode%3D%22system%22%7D%5B1m%5D)&g0.tab=1) | 최근 1분 동안 시스템 모드에서 소비한 초당 평균 CPU 시간(초)
[`node_filesystem_avail_bytes`](http://localhost:9090/graph?g0.range_input=1h&g0.expr=node_filesystem_avail_bytes&g0.tab=1) | 루트가 아닌 사용자가 사용할 수 있는 파일 시스템 공간(바이트)
[`rate(node_network_receive_bytes_total[1m])`](http://localhost:9090/graph?g0.range_input=1h&g0.expr=rate(node_network_receive_bytes_total%5B1m%5D)&g0.tab=1) | 최근 1분 동안 수신한 초당 평균 네트워크 트래픽(바이트)
