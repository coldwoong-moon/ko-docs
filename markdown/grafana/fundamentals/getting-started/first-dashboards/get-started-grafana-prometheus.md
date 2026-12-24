<!-- 원문: https://grafana.com/docs/grafana/latest/fundamentals/getting-started/first-dashboards/get-started-grafana-prometheus/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana와 Prometheus 시작하기

Prometheus는 Grafana가 기본적으로 지원하는 오픈 소스 모니터링 시스템입니다. 이 주제에서는 Prometheus가 모니터링하는 서버의 시스템 메트릭을 표시하는 일련의 대시보드를 Grafana에서 만드는 단계를 안내합니다.

!!! tip

    Prometheus **학습 여정(Learning Journeys)**을 확인해 보세요.

    - [Grafana Cloud에서 Prometheus 데이터 소스에 연결하기](https://grafana.com/docs/learning-journeys/prometheus/): 메트릭이 저장된 위치에서 직접 메트릭을 시각화합니다.
    - [Prometheus 원격 쓰기로 Grafana Cloud에 메트릭 보내기](https://grafana.com/docs/learning-journeys/prom-remote-write/): 기존 설정을 크게 변경하지 않고 Grafana Cloud를 살펴봅니다.

*Grafana와 Prometheus*:

1. Prometheus와 Node Exporter 다운로드하기
1. Prometheus Node Exporter 설치하기
1. Prometheus 설치 및 설정하기
1. Grafana에 맞게 Prometheus 설정하기
1. Grafana Explore 뷰에서 Prometheus 메트릭 확인하기
1. 대시보드 만들기 시작하기

## Prometheus와 Node Exporter 다운로드하기

다음 구성 요소를 다운로드합니다.

- [Prometheus](https://prometheus.io/download/#prometheus)
- [Node Exporter](https://prometheus.io/download/#node_exporter)

Grafana와 마찬가지로 Prometheus도 여러 운영 체제에 설치할 수 있습니다. Prometheus 구성 요소의 안정 버전 목록은 [Prometheus 다운로드 페이지](https://prometheus.io/download/)를 참고하세요.

## Prometheus Node Exporter 설치하기

모니터링하려는 모든 호스트에 Node Exporter를 설치합니다. 이 가이드에서는 로컬에 설치하는 방법을 보여 줍니다.

Prometheus Node Exporter는 시스템 메트릭을 노출하는 널리 사용되는 도구입니다. Node Exporter 설치 방법은 Prometheus 문서의 [Node Exporter 설치 및 실행하기](https://prometheus.io/docs/guides/node-exporter/#installing-and-running-the-node-exporter) 절을 참고하세요.

Node Exporter를 로컬에서 실행하는 경우 `http://localhost:9100/metrics`로 이동하여 메트릭을 내보내고 있는지 확인합니다.

!!! note

    참고한 주제의 설명은 Linux 사용자를 위한 것입니다. 운영 체제에 따라 설명을 약간 바꿔야 할 수도 있습니다. 예를 들어 Windows를 사용한다면 대신 [windows_exporter](https://github.com/prometheus-community/windows_exporter)를 사용하세요.

## Prometheus 설치 및 설정하기

1. [Prometheus를 다운로드](https://prometheus.io/download/#prometheus)한 후 압축을 풀고 해당 디렉터리로 이동합니다.

    ```
    tar xvfz prometheus-*.tar.gz
    cd prometheus-*
    ```

1. 디렉터리에서 `prometheus.yml` 파일을 찾습니다.

1. Node Exporter를 설치한 호스트를 모니터링하도록 Prometheus 설정 파일을 수정합니다.

기본적으로 Prometheus는 현재 작업 디렉터리에서 `prometheus.yml` 파일을 찾습니다. 이 동작은 `--config.file` 명령줄 플래그로 변경할 수 있습니다. 예를 들어 일부 Prometheus 설치 프로그램은 이 플래그를 사용하여 설정 파일을 `/etc/prometheus/prometheus.yml`로 설정합니다.

다음 예제는 추가해야 할 코드를 보여 줍니다. 로컬에서 실행할 때 node-explorer를 타깃으로 지정하기 위해 정적 설정 타깃이 `['localhost:9100']`으로 설정되어 있습니다.

```
 # A scrape configuration containing exactly one endpoint to scrape from Node exporter running on a host:
 scrape_configs:
     # The job name is added as a label `job=<job_name>` to any timeseries scraped from this config.
     - job_name: 'node'

     # metrics_path defaults to '/metrics'
     # scheme defaults to 'http'.

       static_configs:
       - targets: ['localhost:9100']
```

1. Prometheus 서비스를 시작합니다.

    ```
     ./prometheus --config.file=./prometheus.yml
    ```

1. `http://localhost:9090`으로 이동하여 Prometheus가 실행 중인지 확인합니다.

Node Exporter 메트릭이 Prometheus로 전달된 것을 볼 수 있습니다. 다음으로 메트릭을 Grafana로 보냅니다.

## Grafana에 맞게 Prometheus 설정하기

Prometheus를 로컬에서 실행하는 경우 Grafana에 맞게 Prometheus를 설정하는 방법은 두 가지입니다. [Grafana Cloud](https://grafana.com/)의 호스팅된 Grafana 인스턴스를 사용하거나 Grafana를 로컬에서 실행할 수 있습니다.

이 가이드에서는 Grafana Cloud의 호스팅된 Grafana 인스턴스에서 Prometheus를 설정하는 방법을 설명합니다.

1. [https://grafana.com/](https://grafana.com/auth/sign-up/create-user)에 가입합니다. Grafana는 바로 사용할 수 있는 Prometheus 인스턴스를 제공합니다.

[그림: Grafana.com의 Prometheus 세부 정보](https://grafana.com/static/img/docs/getting-started/screenshot-grafana-prometheus-details.png)

1. 자체 Prometheus 인스턴스를 로컬에서 실행하고 있으므로 메트릭을 Grafana.com Prometheus 인스턴스로 `remote_write`해야 합니다. Grafana는 `prometheus.yml` 설정 파일에 추가할 코드를 제공합니다. 여기에는 원격 쓰기 엔드포인트, 사용자 이름, 비밀번호가 포함됩니다.

호스팅된 Grafana 인스턴스로 메트릭을 보내기 시작하려면 prometheus.yml 파일에 다음 코드를 추가합니다.

```
remote_write:
- url: <https://your-remote-write-endpoint>
  basic_auth:
    username: <your user name>
    password: <Your Grafana.com API Key>
```

!!! note

    Grafana Cloud 대신 로컬 Grafana와 함께 동작하도록 Prometheus 인스턴스를 설정하려면 [여기](https://grafana.com/grafana/download)에서 Grafana를 설치하고 [여기](../../../datasources/prometheus/index.md#configure-the-data-source)에 나열된 설정 단계를 따르세요.

## 문제 해결

다음은 Prometheus가 실행되지 않거나 예상대로 동작하지 않을 때 시도해 볼 수 있는 문제 해결 단계입니다. 제공된 단계는 Prometheus용으로 제공하는 학습 여정을 바탕으로 선정했습니다. 더 살펴보려면, 로컬 보존이 필요한 경우처럼 Grafana Cloud에 데이터를 보내거나 저장하지 않고 Grafana Cloud에서 데이터를 시각화하려는 경우 [Prometheus 학습 여정](https://grafana.com/docs/learning-journeys/prometheus/)을 확인하세요. 또는 이미 Prometheus를 설정했고 큰 변경 없이 Grafana Cloud를 살펴보려면 [Prometheus 원격 쓰기 학습 여정](https://grafana.com/docs/learning-journeys/prom-remote-write/)을 방문하세요.

### 1. Prometheus가 실행 중인지 확인하기

Prometheus 웹 UI에 접근할 수 없거나(예: 브라우저의 "Connection refused" 오류) Prometheus 쿼리가 실패하면(예: Grafana의 "Data source unavailable" 또는 "No data points" 같은 오류), 먼저 Prometheus 프로세스와 서비스가 실행 중인지 확인하는 것이 좋습니다.

시스템 프로세스를 확인하거나 서비스 상태를 검증하여 확인할 수 있습니다.

**Linux**

```bash
sudo systemctl status prometheus
```

- 프로세스가 실행 중인지, 서비스가 활성 상태인지 보여 줍니다.

**MacOS**

```bash
pgrep prometheus
```

- Prometheus가 실행 중이면 프로세스 ID(PID)를 반환합니다.

**Windows** (`PowerShell`)

```powershell
Get-Process -Name prometheus -ErrorAction SilentlyContinue
```

- 이름으로 Prometheus 프로세스가 실행 중인지 확인합니다.

### 2. Prometheus가 실행 중이 아닌 경우

먼저 일반적인 원인을 확인합니다.

**포트 충돌을 확인합니다**.

Prometheus는 기본적으로 포트 9090에서 실행됩니다. 다른 프로세스가 이 포트를 사용하고 있으면 Prometheus가 시작되지 않을 수 있습니다. 다음 명령으로 포트 충돌을 확인할 수 있습니다.

**Linux 및 MacOS**

```bash
lsof -i :9090
```

**Windows** (`PowerShell`)

```powershell
netstat -ano | findstr :9090
```

- 다른 프로세스가 포트 **9090**을 사용하고 있는지 보여 줍니다.

**Prometheus 바이너리 위치를 확인합니다**: Prometheus 바이너리(`prometheus`와 `promtool`)가 올바르게 설치되었는지 확인합니다.

**Linux 및 MacOS**

```bash
ls /usr/local/bin/prometheus /usr/local/bin/promtool
```

- 없으면 `/usr/local/bin`이나 시스템의 **PATH**에 있는 디렉터리로 옮깁니다.

**Prometheus가 경로에 있는지 확인합니다**.

```bash
which prometheus
which promtool
```

- **출력이 없으면** 바이너리가 시스템 **PATH**에 없는 것입니다.

**설정 및 데이터 파일이 제자리에 있는지 확인합니다**.

**Linux 및 MacOs**

```bash
ls /etc/prometheus /var/lib/prometheus
ls /etc/prometheus/prometheus.yml
```

- Prometheus에 필요한 설정 및 데이터 저장 디렉터리가 있는지 확인합니다.

**권한을 확인합니다**: Prometheus를 전용 사용자로 실행하는 경우 소유권이 올바른지 확인합니다.

```bash
sudo chown -R prometheus:prometheus /etc/prometheus /var/lib/prometheus
```

(선택 사항) **전용 사용자를 만들어 Prometheus를 보호합니다**

```bash
sudo useradd --no-create-home --shell /bin/false prometheus
```

- 보안을 위해 권장됩니다. Prometheus를 로그인할 수 없는 사용자로 실행합니다.

### 3. Prometheus가 서비스로 실행 중인지 확인하기

Prometheus가 프로세스로 실행 중이면, 재부팅이나 장애 후 자동으로 재시작되도록 서비스로 올바르게 설정되고 관리되는지 확인합니다.

**Prometheus 서비스 상태를 확인합니다**

**Linux**

```bash
systemctl status prometheus.service
```

**Windows**

```powershell
sc query prometheus
```

**MacOs**

```bash
pgrep prometheus
```

- 서비스가 **비활성(dead) 또는 중지 상태**이면 다음 단계로 진행합니다.

### 4. Prometheus가 서비스로 실행 중이 아닌 경우

Prometheus가 관리형 서비스로 실행 중이 아니면, 올바르게 설정되었고 자동으로 재시작할 수 있는지 확인합니다.

**서비스 설정을 검증합니다** **(Linux 및 MacOs)**

서비스 유닛 파일에서 경로가 올바른지 확인합니다.

```bash
sudo nano /etc/systemd/system/prometheus.service
```

- `ExecStart` 줄을 찾습니다.

```bash
ExecStart=/usr/local/bin/prometheus --config.file=/etc/prometheus/prometheus.yml --storage.tsdb.path=/var/lib/prometheus/
```

- 다음을 확인합니다.
    - **바이너리 경로**(`/usr/local/bin/prometheus`)가 올바릅니다.
    - **설정 파일**(`/etc/prometheus/prometheus.yml`)이 제자리에 있습니다.
    - **저장 경로**(`/var/lib/prometheus/`)가 존재합니다.

**Prometheus 서비스를 재시작하고 활성화합니다(Linux 및 MacOs)**

```bash
sudo systemctl daemon-reload
sudo systemctl enable prometheus
sudo systemctl start prometheus
sudo systemctl status prometheus
```

**Prometheus 상태를 확인합니다**

재시작한 후 Prometheus가 응답하는지 확인합니다.

```bash
curl -s http://localhost:9090/-/ready
```

- 성공하면 Prometheus가 **요청을 처리할 준비가 되었음**을 확인한 것입니다.

**Prometheus 서비스를 재시작합니다(Windows)**

Windows 서비스로 실행 중이면 재시작합니다.

```powershell
net stop prometheus
net start prometheus
```

### 5. Prometheus가 메트릭을 수집하고 있는지 확인하기

시스템 메트릭을 노출하기 위해 [Node Exporter](#install-prometheus-node-exporter)를 설치했다면 `/metrics` 엔드포인트에 요청을 보내 Prometheus가 메트릭을 수집하고 있는지 확인할 수 있습니다.

```bash
curl http://localhost:9090/metrics
```

- 여러 메트릭과 노출되는 메트릭에 대한 메타데이터가 반환되어야 합니다.

## Grafana Metrics Drilldown에서 Prometheus 메트릭 확인하기

Grafana 인스턴스에서 [Drilldown](https://grafana.com/docs/grafana/latest/explore/simplified-exploration/metrics/) 뷰로 이동하여 쿼리 없이 Prometheus 호환 메트릭을 둘러봅니다.

## 대시보드 만들기 시작하기

이제 선별된 쿼리 목록이 있으므로 Prometheus가 모니터링하는 시스템 메트릭을 렌더링하는 [대시보드](../../../visualizations/dashboards/index.md)를 만드세요. Prometheus와 Node Exporter 또는 windows_exporter를 설치하면 사용할 수 있는 권장 대시보드를 찾을 수 있습니다.

다음 이미지는 몇 가지 시스템 메트릭을 보여 주는 세 개의 패널이 있는 대시보드입니다.

[그림: Prometheus 대시보드](https://grafana.com/static/img/docs/getting-started/simple_grafana_prom_dashboard.png)

더 알아보려면 다음을 참고하세요.

- Grafana 문서: [Prometheus 데이터 소스](../../../datasources/prometheus/index.md)
- Prometheus 문서: [Prometheus란?](https://prometheus.io/docs/introduction/overview/)
