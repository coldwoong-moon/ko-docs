<!-- 원문: https://prometheus.io/docs/guides/file-sd/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 파일 기반 서비스 디스커버리로 스크레이프 타깃 발견하기

Prometheus는 [Kubernetes](../prometheus/configuration/configuration.md#kubernetes_sd_config), [Consul](../prometheus/configuration/configuration.md#consul_sd_config) 등을 포함해 스크레이프 타깃을 발견하기 위한 다양한 [서비스 디스커버리 옵션](https://github.com/prometheus/prometheus/tree/main/discovery)을 제공합니다. 현재 지원되지 않는 서비스 디스커버리 시스템을 사용해야 한다면, JSON 파일에 스크레이프 타깃을 (그 타깃에 대한 메타데이터와 함께) 나열할 수 있는 Prometheus의 [파일 기반 서비스 디스커버리](../prometheus/configuration/configuration.md#file_sd_config) 메커니즘이 사용 사례에 가장 적합할 수 있습니다.

이 가이드에서는 다음을 수행합니다.

* 로컬에 Prometheus [Node Exporter](node-exporter.md) 설치하고 실행하기
* Node Exporter의 호스트와 포트 정보를 지정하는 `targets.json` 파일 만들기
* `targets.json` 파일을 사용해 Node Exporter를 발견하도록 설정된 Prometheus 인스턴스를 설치하고 실행하기

## Node Exporter 설치와 실행

[Node Exporter로 Linux 호스트 메트릭 모니터링하기](node-exporter.md) 가이드의 [이 절](node-exporter.md#installing-and-running-the-node-exporter)을 참고하세요. Node Exporter는 포트 9100에서 실행됩니다. Node Exporter가 메트릭을 노출하고 있는지 확인하려면 다음과 같이 합니다.

```bash
curl http://localhost:9100/metrics
```

메트릭 출력은 다음과 비슷해야 합니다.

```
# HELP go_gc_duration_seconds A summary of the GC invocation durations.
# TYPE go_gc_duration_seconds summary
go_gc_duration_seconds{quantile="0"} 0
go_gc_duration_seconds{quantile="0.25"} 0
go_gc_duration_seconds{quantile="0.5"} 0
...
```

## Prometheus 설치, 설정, 실행

Node Exporter와 마찬가지로 Prometheus도 tarball로 설치할 수 있는 단일 정적 바이너리입니다. 플랫폼에 맞는 [최신 릴리스를 다운로드](https://prometheus.io/download#prometheus)하고 압축을 풉니다.

```bash
wget https://github.com/prometheus/prometheus/releases/download/v*/prometheus-*.*-amd64.tar.gz
tar xvf prometheus-*.*-amd64.tar.gz
cd prometheus-*.*
```

압축을 푼 디렉터리에는 `prometheus.yml` 설정 파일이 있습니다. 그 파일의 현재 내용을 다음으로 바꿉니다.

```yaml
scrape_configs:
- job_name: 'node'
  file_sd_configs:
  - files:
    - 'targets.json'
```

이 설정은 `targets.json` 파일에서 Node Exporter 인스턴스의 호스트와 포트 정보를 가져오는 (Node Exporter를 위한) `node`라는 작업이 있음을 지정합니다.

이제 `targets.json` 파일을 만들고 다음 내용을 추가합니다.

```json
[
  {
    "labels": {
      "job": "node"
    },
    "targets": [
      "localhost:9100"
    ]
  }
]
```

!!! note

    이 가이드에서는 간결함을 위해 JSON 서비스 디스커버리 설정을 수동으로 다룹니다. 그러나 일반적으로는 JSON을 생성하는 프로세스나 도구를 대신 사용하는 것을 권장합니다.

이 설정은 타깃이 `localhost:9100` 하나인 `node` 작업이 있음을 지정합니다.

이제 Prometheus를 시작할 수 있습니다.

```bash
./prometheus
```

Prometheus가 성공적으로 시작되면 로그에 다음과 같은 줄이 표시됩니다.

```
level=info ts=2018-08-13T20:39:24.905651509Z caller=main.go:500 msg="Server is ready to receive web requests."
```

## 발견된 서비스의 메트릭 살펴보기

Prometheus가 실행 중이면 Prometheus [표현식 브라우저](../visualization/browser.md)를 사용해 `node` 서비스가 노출하는 메트릭을 살펴볼 수 있습니다. 예를 들어 [`up{job="node"}`](http://localhost:9090/graph?g0.range_input=1h&g0.expr=up%7Bjob%3D%22node%22%7D&g0.tab=1) 메트릭을 살펴보면 Node Exporter가 올바르게 발견되고 있음을 볼 수 있습니다.

## 타깃 목록을 동적으로 변경하기

Prometheus의 파일 기반 서비스 디스커버리 메커니즘을 사용하면 Prometheus 인스턴스가 파일의 변경을 감지하고 인스턴스를 재시작할 필요 없이 스크레이프 타깃 목록을 자동으로 업데이트합니다. 이를 보여 주기 위해 포트 9200에서 두 번째 Node Exporter 인스턴스를 시작합니다. 먼저 Node Exporter 바이너리가 있는 디렉터리로 이동하고 새 터미널 창에서 다음 명령을 실행합니다.

```bash
./node_exporter --web.listen-address=":9200"
```

이제 새 Node Exporter에 대한 항목을 추가하여 `targets.json`의 설정을 수정합니다.

```json
[
  {
    "targets": [
      "localhost:9100"
    ],
    "labels": {
      "job": "node"
    }
  },
  {
    "targets": [
      "localhost:9200"
    ],
    "labels": {
      "job": "node"
    }
  }
]
```

변경 사항을 저장하면 Prometheus가 새 타깃 목록에 대한 알림을 자동으로 받습니다. [`up{job="node"}`](http://localhost:9090/graph?g0.range_input=1h&g0.expr=up%7Bjob%3D%22node%22%7D&g0.tab=1) 메트릭에는 `instance` 레이블이 `localhost:9100`과 `localhost:9200`인 두 인스턴스가 표시되어야 합니다.

## 요약

이 가이드에서는 Prometheus Node Exporter를 설치하고 실행했으며, 파일 기반 서비스 디스커버리를 사용해 Node Exporter를 발견하고 메트릭을 스크레이프하도록 Prometheus를 설정했습니다.
