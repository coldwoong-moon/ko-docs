<!-- 원문: https://docs.docker.com/engine/daemon/prometheus/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Prometheus로 Docker 메트릭 수집하기

[Prometheus](https://prometheus.io/)는 오픈 소스 시스템 모니터링 및 알림 툴킷입니다. Docker를 Prometheus 대상으로 구성할 수 있습니다.

!!! warning "Warning"

    사용할 수 있는 메트릭과 그 이름은 활발히 개발 중이며 언제든 바뀔 수 있습니다.

현재는 Docker 자체만 모니터링할 수 있습니다. 현재 Docker 대상을 사용해 애플리케이션을 모니터링할 수는 없습니다.

## 예

다음 예는 Docker 데몬을 구성하고, 로컬 머신에서 Prometheus를 컨테이너로 실행하도록 설정하고, Prometheus로 Docker 인스턴스를 모니터링하는 방법을 보여 줍니다.

### 데몬 구성하기

Docker 데몬을 Prometheus 대상으로 구성하려면 `daemon.json` 구성 파일에 `metrics-address`를 지정해야 합니다. 데몬은 기본적으로 다음 위치 가운데 하나에 파일이 있을 것으로 기대합니다. 파일이 없으면 만드세요.

- **Linux**: `/etc/docker/daemon.json`
- **Windows Server**: `C:\ProgramData\docker\config\daemon.json`
- **Docker Desktop**: Docker Desktop 설정을 열고 **Docker Engine**을 선택해 파일을 편집합니다.

다음 구성을 추가합니다.

```json
{
  "metrics-addr": "127.0.0.1:9323"
}
```

파일을 저장합니다. Docker Desktop for Mac이나 Docker Desktop for Windows에서는 구성을 저장합니다. Docker를 다시 시작합니다.

이제 Docker가 루프백 인터페이스를 통해 9323 포트에서 Prometheus 호환 메트릭을 노출합니다. 대신 와일드카드 주소 `0.0.0.0`을 사용하도록 구성할 수 있지만, 그러면 Prometheus 포트가 더 넓은 네트워크에 노출됩니다. 환경에 가장 적합한 옵션을 결정할 때 위협 모델을 신중하게 고려하세요.

### Prometheus 구성 만들기

다음 구성 파일을 복사해 `/tmp/prometheus.yml` 같은 원하는 위치에 저장합니다. 파일 하단에 Docker 작업 정의를 추가한 것을 제외하면 기본 Prometheus 구성 파일입니다.

```yml
# my global config
global:
  scrape_interval: 15s # Set the scrape interval to every 15 seconds. Default is every 1 minute.
  evaluation_interval: 15s # Evaluate rules every 15 seconds. The default is every 1 minute.
  # scrape_timeout is set to the global default (10s).

  # Attach these labels to any time series or alerts when communicating with
  # external systems (federation, remote storage, Alertmanager).
  external_labels:
    monitor: "codelab-monitor"

# Load rules once and periodically evaluate them according to the global 'evaluation_interval'.
rule_files:
  # - "first.rules"
  # - "second.rules"

# A scrape configuration containing exactly one endpoint to scrape:
# Here it's Prometheus itself.
scrape_configs:
  # The job name is added as a label `job=<job_name>` to any timeseries scraped from this config.
  - job_name: prometheus

    # metrics_path defaults to '/metrics'
    # scheme defaults to 'http'.

    static_configs:
      - targets: ["localhost:9090"]

  - job_name: docker
      # metrics_path defaults to '/metrics'
      # scheme defaults to 'http'.

    static_configs:
      - targets: ["host.docker.internal:9323"]
```

### 컨테이너에서 Prometheus 실행하기

다음으로 이 구성을 사용해 Prometheus 컨테이너를 시작합니다.

```console
$ docker run --name my-prometheus \
    --mount type=bind,source=/tmp/prometheus.yml,destination=/etc/prometheus/prometheus.yml \
    -p 9090:9090 \
    --add-host host.docker.internal=host-gateway \
    prom/prometheus
```

Docker Desktop을 사용한다면 `--add-host` 플래그는 선택 사항입니다. 이 플래그는 호스트의 내부 IP가 Prometheus 컨테이너에 노출되게 합니다. Docker Desktop은 기본적으로 이렇게 합니다. 호스트 IP는 `host.docker.internal` 호스트 이름으로 노출됩니다. 이는 앞 단계의 `prometheus.yml`에 정의된 구성과 일치합니다.

### Prometheus Dashboard 열기

`http://localhost:9090/targets/`에 Docker 대상이 나열되는지 확인합니다.

![Prometheus 대상 페이지](../../../../docker/engine/daemon/images/prometheus-targets.webp)

!!! note "Note"

    Docker Desktop을 사용한다면 이 페이지의 엔드포인트 URL에 직접 접근할 수 없습니다.

### Prometheus 사용하기

그래프를 만듭니다. Prometheus UI에서 **Graphs** 링크를 선택합니다. **Execute** 버튼 오른쪽의 콤보 상자에서 메트릭을 선택하고 **Execute**를 클릭합니다. 아래 스크린숏은 `engine_daemon_network_actions_seconds_count`의 그래프를 보여 줍니다.

![유휴 상태의 Prometheus 보고서](../../../../docker/engine/daemon/images/prometheus-graph_idle.webp)

시스템에서 이미 활발한 워크로드를 실행하고 있지 않다면 그래프는 거의 유휴 상태인 Docker 인스턴스를 보여 줍니다.

그래프를 더 흥미롭게 만들기 위해, 패키지 관리자로 패키지를 다운로드해 네트워크 작업을 사용하는 컨테이너를 실행합니다.

```console
$ docker run --rm alpine apk add git make musl-dev go
```

몇 초(기본 스크레이프 간격은 15초) 기다린 다음 그래프를 다시 로드합니다. 방금 실행한 컨테이너로 인해 증가한 네트워크 트래픽을 보여 주는 상승이 그래프에 나타납니다.

![트래픽을 보여 주는 Prometheus 보고서](../../../../docker/engine/daemon/images/prometheus-graph_load.webp)

## 다음 단계

여기서 제공한 예는 로컬 시스템에서 Prometheus를 컨테이너로 실행하는 방법을 보여 줍니다. 실제로는 다른 시스템에서 또는 클라우드 서비스로 Prometheus를 실행할 것입니다. 그런 상황에서도 Docker 데몬을 Prometheus 대상으로 설정할 수 있습니다. 데몬의 `metrics-addr`을 구성하고 데몬의 주소를 Prometheus 구성에 스크레이프 엔드포인트로 추가하세요.

```yaml
- job_name: docker
  static_configs:
    - targets: ["docker.daemon.example:<PORT>"]
```

Prometheus에 대한 자세한 내용은 [Prometheus 문서](https://prometheus.io/docs/introduction/overview/)를 참고하세요.
