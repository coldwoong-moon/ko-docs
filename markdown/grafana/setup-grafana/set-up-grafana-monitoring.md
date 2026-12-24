<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/set-up-grafana-monitoring/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana 모니터링 설정하기

Grafana는 트레이싱을 지원합니다.

Grafana는 HTTP API 엔드포인트에 대한 Jaeger 또는 OpenTelemetry Protocol(OTLP) 트레이스를 내보내고, Jaeger와 [w3c Trace Context](https://www.w3.org/TR/trace-context/) 트레이스 정보를 호환되는 데이터 소스에 전파할 수 있습니다.
모든 HTTP 엔드포인트(어노테이션, 대시보드, 태그 등)는 균일하게 로깅됩니다.
트레이스 ID가 전파되면 'HTTP /datasources/proxy/:id/\*' 작업으로 보고됩니다.

Grafana에서 사용할 수 있는 트레이싱 옵션에 대한 참조는 [설정의 OpenTelemetry 섹션](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#tracingopentelemetry)을 참고하세요.

## Grafana 내부 메트릭 보기

Grafana는 자신에 대한 일부 메트릭을 내부적으로 수집합니다. Grafana는 메트릭을 Graphite로 푸시하거나 Prometheus가 스크레이프할 수 있도록 노출하는 것을 지원합니다.

Grafana 메트릭과 관련된 설정 옵션에 대한 자세한 내용은 [설정](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/)의 [metrics](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#metrics)와 [metrics.graphite](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#metricsgraphite)를 참고하세요.

### 사용할 수 있는 메트릭

활성화하면 Grafana는 다음을 포함한 여러 메트릭을 노출합니다.

- 활성 Grafana 인스턴스
- 대시보드, 사용자, 재생 목록의 수
- HTTP 상태 코드
- 라우팅 그룹별 요청
- Grafana 활성 경보
- Grafana 성능

#### 네이티브 히스토그램 형식

Grafana는 메트릭 분포를 더 정확하게 표현하기 위해 네이티브 히스토그램을 사용하여 HTTP 요청 메트릭을 노출합니다. 기본적으로 호환성을 위해 네이티브 히스토그램과 클래식 히스토그램 버킷이 모두 노출됩니다.

메트릭 카디널리티를 줄이려면 설정 파일에서 다음 옵션을 설정하여 클래식 히스토그램 버킷을 비활성화하고 네이티브 히스토그램만 노출할 수 있습니다.

```
[metrics]
# Enable classic HTTP histogram buckets alongside native histograms
# Set to false to only expose native histogram format (reduces cardinality)
classic_http_histogram_enabled = false
```

### Grafana의 메트릭을 Prometheus로 가져오기

이 지침에서는 Grafana에 Prometheus를 데이터 소스로 이미 추가했다고 가정합니다.

1. Prometheus가 Grafana에서 메트릭을 스크레이프할 수 있게 합니다. 설정 파일(운영 체제에 따라 `grafana.ini` 또는 `custom.ini`)에서 세미콜론을 제거하여 다음 설정 옵션을 활성화합니다.

    ```
    # Metrics available at HTTP URL /metrics and /metrics/plugins/:pluginId
    [metrics]
    # Disable / Enable internal metrics
    enabled           = true

    # Disable total stats (stat_totals_*) metrics to be generated
    disable_total_stats = false
    ```

1. (선택 사항) 메트릭 엔드포인트를 보는 데 인증을 요구하려면 다음 옵션의 주석을 해제하고 설정합니다.

    ```
    basic_auth_username =
    basic_auth_password =
    ```

1. Grafana를 다시 시작합니다. 이제 Grafana가 http://localhost:3000/metrics 에서 메트릭을 노출합니다.
1. prometheus.yml 파일에 작업을 추가합니다.
    예제는 다음과 같습니다.

    ```
    - job_name: 'grafana_metrics'

      scrape_interval: 15s
      scrape_timeout: 5s

      static_configs:
        - targets: ['localhost:3000']
    ```

1. Prometheus를 다시 시작합니다. 새 작업이 Targets 탭에 나타나야 합니다.
1. Grafana에서 왼쪽 메뉴의 **Connections**를 클릭합니다.
1. 연결 아래에서 **Data Sources**를 클릭합니다.
1. **Prometheus** 데이터 소스를 선택합니다.
1. 데이터 소스 이름 아래에서 **Dashboards**를 클릭합니다.
1. Dashboards 탭에서 *Grafana metrics* 행의 **Import**를 클릭하여 Grafana 메트릭 대시보드를 가져옵니다. 스크레이프된 모든 Grafana 메트릭을 대시보드에서 사용할 수 있습니다.

### Graphite에서 Grafana 메트릭 보기

이 지침에서는 Grafana에 Graphite를 데이터 소스로 이미 추가했다고 가정합니다.

1. Graphite로 메트릭을 보내도록 활성화합니다. 설정 파일(운영 체제에 따라 `grafana.ini` 또는 `custom.ini`)에서 세미콜론을 제거하여 다음 설정 옵션을 활성화합니다.

    ```
    # Metrics available at HTTP API Url /metrics
    [metrics]
    # Disable / Enable internal metrics
    enabled           = true

    # Disable total stats (stat_totals_*) metrics to be generated
    disable_total_stats = false
    ```

1. [metrics.graphite] 옵션을 활성화합니다.

    ```
    # Send internal metrics to Graphite
    [metrics.graphite]
    # Enable by setting the address setting (ex localhost:2003)
    address = <hostname or ip>:<port#>
    prefix = prod.grafana.%(instance_name)s.
    ```

1. Grafana를 다시 시작합니다. 이제 Grafana가 http://localhost:3000/metrics 에서 메트릭을 노출하고 지정한 Graphite 위치로 메트릭을 보냅니다.

### Grafana 백엔드 플러그인의 메트릭을 Prometheus로 가져오기

설치된 모든 [백엔드 플러그인](https://grafana.com/developers/plugin-tools/key-concepts/backend-plugins/)은 Grafana를 통해 메트릭 엔드포인트를 노출하며, Prometheus가 이를 스크레이프하도록 설정할 수 있습니다.

이 지침에서는 Grafana에 Prometheus를 데이터 소스로 이미 추가했다고 가정합니다.

1. Prometheus가 Grafana에서 백엔드 플러그인 메트릭을 스크레이프할 수 있게 합니다. 설정 파일(운영 체제에 따라 `grafana.ini` 또는 `custom.ini`)에서 세미콜론을 제거하여 다음 설정 옵션을 활성화합니다.

    ```
    # Metrics available at HTTP URL /metrics and /metrics/plugins/:pluginId
    [metrics]
    # Disable / Enable internal metrics
    enabled           = true

    # Disable total stats (stat_totals_*) metrics to be generated
    disable_total_stats = false
    ```

1. (선택 사항) 메트릭 엔드포인트를 보는 데 인증을 요구하려면 다음 옵션의 주석을 해제하고 설정합니다.

    ```
    basic_auth_username =
    basic_auth_password =
    ```

1. Grafana를 다시 시작합니다. 이제 Grafana가 `http://localhost:3000/metrics/plugins/<plugin id>`에서 메트릭을 노출합니다. 예를 들어 [Grafana GitHub 데이터 소스](https://grafana.com/grafana/plugins/grafana-github-datasource/)가 설치되어 있으면 http://localhost:3000/metrics/plugins/grafana-github-datasource 입니다.
1. prometheus.yml 파일에 작업을 추가합니다.
    예제는 다음과 같습니다.

    ```
    - job_name: 'grafana_github_datasource'

      scrape_interval: 15s
      scrape_timeout: 5s
      metrics_path: /metrics/plugins/grafana-test-datasource

      static_configs:
        - targets: ['localhost:3000']
    ```

1. Prometheus를 다시 시작합니다. 새 작업이 Targets 탭에 나타나야 합니다.
1. Grafana에서 왼쪽 사이드바의 **Configuration**(톱니바퀴) 아이콘 위로 마우스를 가져간 다음 **Data Sources**를 클릭합니다.
1. **Prometheus** 데이터 소스를 선택합니다.
1. Golang 애플리케이션 메트릭 대시보드를 가져옵니다(예: [Go Processes](https://grafana.com/grafana/dashboards/6671)).
