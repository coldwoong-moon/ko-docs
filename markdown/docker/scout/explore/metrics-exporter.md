<!-- 원문: https://docs.docker.com/scout/explore/metrics-exporter/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Scout 지표 익스포터

Docker Scout는 Prometheus나 Datadog을 사용하여 Docker Scout에서 취약점 및 정책 데이터를 스크레이핑할 수 있는 지표 HTTP 엔드포인트를 노출합니다. 이를 사용하면 공급망 지표를 시각화하는 자체 호스팅 Docker Scout 대시보드를 직접 만들 수 있습니다.

## 지표

지표 엔드포인트는 다음 지표를 노출합니다.

| 지표                          | 설명                                         | 레이블                            | 유형  |
| ------------------------------- | --------------------------------------------------- | --------------------------------- | ----- |
| `scout_stream_vulnerabilities`  | 스트림의 취약점                         | `streamName`, `severity`          | Gauge |
| `scout_policy_compliant_images` | 스트림에서 정책을 준수하는 이미지           | `id`, `displayName`, `streamName` | Gauge |
| `scout_policy_evaluated_images` | 스트림에서 정책을 기준으로 평가된 총 이미지 | `id`, `displayName`, `streamName` | Gauge |

> **스트림**
>
> Docker Scout에서 스트림은 [환경](../integrations/environment/index.md)을 포함하는 더 넓은 개념입니다.
> 스트림에는 정의한 모든 런타임 환경과 특별한 `latest-indexed` 스트림이 포함됩니다.
> `latest-indexed` 스트림에는 각 저장소에서 가장 최근에 푸시되고 분석된 태그가 들어 있습니다.
>
> 스트림은 이 지표 엔드포인트를 통해 노출되는 데이터를 제외하면
> 대부분 Docker Scout의 내부 개념입니다.

## 액세스 토큰 생성하기

조직에서 지표를 내보내려면 먼저 조직이 Docker Scout에 등록되어 있는지 확인하세요. 그런 다음 개인 액세스 토큰(PAT)을 생성하세요. PAT는 익스포터가 Docker Scout API에 인증할 수 있게 해 주는 비밀 토큰입니다.

PAT에 특정 권한은 필요하지 않지만, Docker 조직의 소유자인 사용자가 생성해야 합니다. PAT를 생성하려면 [액세스 토큰 생성하기](../../security/access-tokens/personal-access-tokens.md)의 단계를 따르세요.

PAT를 생성한 후 안전한 위치에 저장하세요. 지표를 스크레이핑할 때 이 토큰을 익스포터에 제공해야 합니다.

## Prometheus

이 섹션에서는 Prometheus를 사용하여 지표 엔드포인트를 스크레이핑하는 방법을 설명합니다.

### 조직의 작업 추가하기

Prometheus 구성 파일에 조직의 새 작업(job)을 추가하세요. 작업에는 다음 구성이 포함되어야 합니다. `ORG`를 조직 이름으로 바꾸세요.

```yaml
scrape_configs:
  - job_name: <ORG>
    metrics_path: /v1/exporter/org/<ORG>/metrics
    scheme: https
    static_configs:
      - targets:
          - api.scout.docker.com
```

`targets` 필드의 주소는 Docker Scout API의 도메인 이름인 `api.scout.docker.com`으로 설정됩니다. 서버가 이 엔드포인트와 통신하지 못하게 하는 방화벽 규칙이 없는지 확인하세요.

### Bearer 토큰 인증 추가하기

Prometheus를 사용하여 Docker Scout Exporter 엔드포인트에서 지표를 스크레이핑하려면 PAT를 Bearer 토큰으로 사용하도록 Prometheus를 구성해야 합니다. 익스포터는 요청의 `Authorization` 헤더로 PAT가 전달될 것을 요구합니다.

Prometheus 구성 파일을 업데이트하여 `authorization` 구성 블록을 포함하세요. 이 블록은 파일에 저장된 PAT를 Bearer 토큰으로 정의합니다.

```yaml
scrape_configs:
  - job_name: $ORG
    authorization:
      type: Bearer
      credentials_file: /etc/prometheus/token
```

파일의 내용은 일반 텍스트로 된 PAT여야 합니다.

```console
dckr_pat_...
```

Docker 컨테이너나 Kubernetes 파드에서 Prometheus를 실행한다면 볼륨이나 시크릿을 사용하여 파일을 컨테이너에 마운트하세요.

마지막으로 Prometheus를 재시작하여 변경 사항을 적용합니다.

### Prometheus 샘플 프로젝트

설정된 Prometheus 서버가 없다면 Docker Compose를 사용하여 [샘플 프로젝트](https://github.com/dockersamples/scout-metrics-exporter)를 실행할 수 있습니다. 이 샘플에는 Docker Scout에 등록된 Docker 조직의 지표를 스크레이핑하는 Prometheus 서버와, 취약점 및 정책 지표를 시각화하도록 미리 구성된 대시보드가 있는 Grafana가 포함되어 있습니다.

1. Docker Scout 지표 엔드포인트를 스크레이핑하고 시각화하는 Compose 서비스 모음을 준비하기 위한 시작 템플릿을 클론합니다.

    ```console
    $ git clone git@github.com:dockersamples/scout-metrics-exporter.git
    $ cd scout-metrics-exporter/prometheus
    ```

2. [Docker 액세스 토큰을 생성](../../security/access-tokens/personal-access-tokens.md)하고 템플릿 디렉터리 아래의 `/prometheus/prometheus/token`에 일반 텍스트 파일로 저장합니다.

    ```plaintext title="token"
    $ echo $DOCKER_PAT > ./prometheus/token
    ```

3. `/prometheus/prometheus/prometheus.yml`에 있는 Prometheus 구성 파일에서 6행 `metrics_path` 속성의 `ORG`를 Docker 조직의 네임스페이스로 바꿉니다.

    ```yaml title="prometheus/prometheus.yml" hl_lines="6"
    global:
      scrape_interval: 60s
      scrape_timeout: 40s
    scrape_configs:
      - job_name: Docker Scout policy
        metrics_path: /v1/exporter/org/<ORG>/metrics
        scheme: https
        static_configs:
          - targets:
              - api.scout.docker.com
        authorization:
          type: Bearer
          credentials_file: /etc/prometheus/token
    ```

4. Compose 서비스를 시작합니다.

    ```console
    docker compose up -d
    ```

    이 명령은 Prometheus 서버와 Grafana라는 두 서비스를 시작합니다. Prometheus는 Docker Scout 엔드포인트에서 지표를 스크레이핑하고, Grafana는 미리 구성된 대시보드를 사용하여 지표를 시각화합니다.

데모를 중지하고 생성된 리소스를 정리하려면 다음을 실행하세요.

```console
docker compose down -v
```

### Prometheus에 접근하기

서비스를 시작한 후 <http://localhost:9090>을 방문하면 Prometheus 표현식 브라우저에 접근할 수 있습니다. Prometheus 서버는 Docker 컨테이너에서 실행되며 포트 9090에서 접근할 수 있습니다.

몇 초 후 <http://localhost:9090/targets>의 Prometheus UI에 지표 엔드포인트가 대상으로 표시됩니다.

### Grafana에서 지표 보기

Grafana 대시보드를 보려면 <http://localhost:3000/dashboards>로 이동하여 Docker Compose 파일에 정의된 자격 증명(사용자 이름: `admin`, 비밀번호: `grafana`)으로 로그인하세요.

대시보드는 Prometheus가 스크레이핑한 취약점 및 정책 지표를 시각화하도록 미리 구성되어 있습니다.

## Datadog

이 섹션에서는 Datadog을 사용하여 지표 엔드포인트를 스크레이핑하는 방법을 설명합니다. Datadog은 사용 가능한 엔드포인트에서 노출된 지표를 스크레이핑하는 사용자 지정 가능한 [에이전트](https://docs.datadoghq.com/agent/?tab=Linux)를 실행하여 모니터링용 데이터를 가져옵니다. OpenMetrics 및 Prometheus 검사는 에이전트에 포함되어 있으므로 컨테이너나 호스트에 다른 것을 설치할 필요가 없습니다.

이 가이드는 Datadog 계정과 Datadog API 키가 있다고 가정합니다. 시작하려면 [Datadog 문서](https://docs.datadoghq.com/agent)를 참고하세요.

### Datadog 에이전트 구성하기

지표 수집을 시작하려면 OpenMetrics 검사용 에이전트 구성 파일을 편집해야 합니다. 에이전트를 컨테이너로 실행한다면 이 파일을 `/etc/datadog-agent/conf.d/openmetrics.d/conf.yaml`에 마운트해야 합니다.

다음 예제는 아래 내용을 포함하는 Datadog 구성을 보여 줍니다.

- `dockerscoutpolicy` Docker 조직을 대상으로 하는 OpenMetrics 엔드포인트 지정
- 수집된 모든 지표에 접두사로 붙을 `namespace`
- 에이전트가 스크레이핑할 [`metrics`](#metrics) (`scout_*`)
- Datadog 에이전트가 Docker PAT를 Bearer 토큰으로 사용하여 지표 엔드포인트에 인증하기 위한 `auth_token` 섹션

```yaml
instances:
  - openmetrics_endpoint: "https://api.scout.docker.com/v1/exporter/org/dockerscoutpolicy/metrics"
    namespace: "scout-metrics-exporter"
    metrics:
      - scout_*
    auth_token:
      reader:
        type: file
        path: /var/run/secrets/scout-metrics-exporter/token
      writer:
        type: header
        name: Authorization
        value: Bearer <TOKEN>
```

!!! important "Important"

    앞의 구성 예제에서 `<TOKEN>` 자리 표시자를 바꾸지 마세요. 그대로 두어야 합니다. Docker PAT가 지정된 파일 시스템 경로로 Datadog 에이전트에 올바르게 마운트되었는지만 확인하세요. 파일을 `conf.yaml`로 저장하고 에이전트를 재시작하세요.

자체 Datadog 에이전트 구성을 만들 때는 `openmetrics_endpoint` 속성을 편집하여 `dockerscoutpolicy`를 Docker 조직의 네임스페이스로 바꿔 자신의 조직을 대상으로 지정해야 합니다.

### Datadog 샘플 프로젝트

설정된 Datadog 서버가 없다면 Docker Compose를 사용하여 [샘플 프로젝트](https://github.com/dockersamples/scout-metrics-exporter)를 실행할 수 있습니다. 이 샘플에는 Docker Scout에 등록된 Docker 조직의 지표를 스크레이핑하는, 컨테이너로 실행되는 Datadog 에이전트가 포함되어 있습니다. 이 샘플 프로젝트는 Datadog 계정, API 키, Datadog 사이트가 있다고 가정합니다.

1. Docker Scout 지표 엔드포인트를 스크레이핑하는 Datadog Compose 서비스를 준비하기 위한 시작 템플릿을 클론합니다.

    ```console
    $ git clone git@github.com:dockersamples/scout-metrics-exporter.git
    $ cd scout-metrics-exporter/datadog
    ```

2. [Docker 액세스 토큰을 생성](../../security/access-tokens/personal-access-tokens.md)하고 템플릿 디렉터리 아래의 `/datadog/token`에 일반 텍스트 파일로 저장합니다.

    ```plaintext title="token"
    $ echo $DOCKER_PAT > ./token
    ```

3. `/datadog/compose.yaml` 파일에서 `DD_API_KEY`와 `DD_SITE` 환경 변수를 Datadog 배포 환경의 값으로 업데이트합니다.

    ```yaml hl_lines="5-6"
      datadog-agent:
        container_name: datadog-agent
        image: gcr.io/datadoghq/agent:7
        environment:
          - DD_API_KEY=${DD_API_KEY} # e.g. 1b6b3a42...
          - DD_SITE=${DD_SITE} # e.g. datadoghq.com
          - DD_DOGSTATSD_NON_LOCAL_TRAFFIC=true
        volumes:
          - /var/run/docker.sock:/var/run/docker.sock:ro
          - ./conf.yaml:/etc/datadog-agent/conf.d/openmetrics.d/conf.yaml:ro
          - ./token:/var/run/secrets/scout-metrics-exporter/token:ro
    ```

    `volumes` 섹션은 호스트의 Docker 소켓을 컨테이너에 마운트합니다. 컨테이너로 실행할 때 정확한 호스트 이름을 얻으려면 이 마운트가 필요합니다([자세한 내용은 여기](https://docs.datadoghq.com/agent/troubleshooting/hostname_containers/)).

    에이전트의 구성 파일과 Docker 액세스 토큰도 마운트합니다.

4. `/datadog/config.yaml` 파일을 편집하여 `openmetrics_endpoint` 속성의 자리 표시자 `<ORG>`를 지표를 수집할 Docker 조직의 네임스페이스로 바꿉니다.

    ```yaml hl_lines="2"
    instances:
      - openmetrics_endpoint: "https://api.scout.docker.com/v1/exporter/org/<<ORG>>/metrics"
        namespace: "scout-metrics-exporter"
    # ...
    ```

5. Compose 서비스를 시작합니다.

    ```console
    docker compose up -d
    ```

올바르게 구성되었다면 에이전트의 status 명령을 실행할 때 Running Checks 아래에 OpenMetrics 검사가 표시됩니다. 출력은 다음과 비슷합니다.

```text
openmetrics (4.2.0)
-------------------
  Instance ID: openmetrics:scout-prometheus-exporter:6393910f4d92f7c2 [OK]
  Configuration Source: file:/etc/datadog-agent/conf.d/openmetrics.d/conf.yaml
  Total Runs: 1
  Metric Samples: Last Run: 236, Total: 236
  Events: Last Run: 0, Total: 0
  Service Checks: Last Run: 1, Total: 1
  Average Execution Time : 2.537s
  Last Execution Date : 2024-05-08 10:41:07 UTC (1715164867000)
  Last Successful Execution Date : 2024-05-08 10:41:07 UTC (1715164867000)
```

전체 옵션 목록은 일반 OpenMetrics 검사용 [구성 파일 예제](https://github.com/DataDog/integrations-core/blob/master/openmetrics/datadog_checks/openmetrics/data/conf.yaml.example)를 참고하세요.

### 데이터 시각화하기

에이전트가 Prometheus 지표를 가져오도록 구성되면, 이를 사용하여 포괄적인 Datadog 그래프, 대시보드, 알림을 만들 수 있습니다.

이 예제에서 수집된 지표를 보려면 [지표 요약 페이지](https://app.datadoghq.com/metric/summary?filter=scout_prometheus_exporter)로 이동하세요. 이 구성은 `scout_`로 시작하는 노출된 모든 지표를 `scout_metrics_exporter` 네임스페이스 아래에 수집합니다.

![datadog_metrics_summary](../../../../docker/scout/images/datadog_metrics_summary.png.webp)

다음 스크린샷은 특정 [스트림](#stream)의 취약점과 정책 준수에 대한 그래프가 있는 Datadog 대시보드의 예를 보여 줍니다.

![datadog_dashboard_1](../../../../docker/scout/images/datadog_dashboard_1.png.webp)
![datadog_dashboard_2](../../../../docker/scout/images/datadog_dashboard_2.png.webp)

> 그래프의 선이 평평해 보이는 이유는 취약점의 특성(자주 바뀌지 않음)과
> 날짜 선택기에서 선택한 시간 간격이 짧기 때문입니다.

## 스크레이핑 간격

기본적으로 Prometheus와 Datadog은 15초 간격으로 지표를 스크레이핑합니다. 취약점 데이터의 특성상 이 API를 통해 노출되는 지표는 자주 바뀔 가능성이 낮습니다. 이러한 이유로 지표 엔드포인트에는 기본적으로 60분 캐시가 있으므로, 스크레이핑 간격은 60분 이상으로 하는 것이 좋습니다. 스크레이핑 간격을 60분 미만으로 설정하면 그 시간 동안 여러 번 스크레이핑해도 지표에 같은 데이터가 표시됩니다.

스크레이핑 간격을 변경하려면 다음과 같이 합니다.

- Prometheus: Prometheus 구성 파일에서 전역 또는 작업 수준으로 `scrape_interval` 필드를 설정합니다.
- Datadog: Datadog 에이전트 구성 파일에서 `min_collection_interval` 속성을 설정합니다. [Datadog 문서](https://docs.datadoghq.com/developers/custom_checks/write_agent_check/#updating-the-collection-interval)를 참고하세요.

## 액세스 토큰 취소하기

PAT가 유출된 것으로 의심되거나 더 이상 필요하지 않으면 언제든지 취소할 수 있습니다. PAT를 취소하려면 [액세스 토큰 생성 및 관리하기](../../security/access-tokens/personal-access-tokens.md)의 단계를 따르세요.

PAT를 취소하면 토큰이 즉시 무효화되어 Prometheus가 해당 토큰으로 지표를 스크레이핑할 수 없게 됩니다. 새 PAT를 생성하고 새 토큰을 사용하도록 Prometheus 구성을 업데이트해야 합니다.
