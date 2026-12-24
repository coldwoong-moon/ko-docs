<!-- 원문: https://docs.langchain.com/langsmith/self-host-observability-dashboards | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Datadog 또는 Grafana로 셀프 호스팅 LangSmith 모니터링하기

API 상태, 수집, 자동화 규칙, SmithDB, Sandboxes용 대시보드를 Datadog 또는 Prometheus를 사용하는 Grafana로 가져옵니다.

LangChain은 자체 Datadog 조직이나 Grafana 인스턴스에서 셀프 호스팅 LangSmith 설치의 상태를 차트로 보여 주는 미리 만들어진 대시보드 정의를 제공합니다. 이를 가져와 나머지 인프라와 함께 API 오류, 수집 백로그, 스토리지와 샌드박스 호스트를 지켜보세요.

먼저 **Instance vitals**로 API가 정상적으로 응답하고 워커가 들어오는 작업을 따라잡고 있는지 확인하세요. 스토리지나 샌드박스 호스트 문제를 조사하려면 **SmithDB and Sandboxes** 대시보드를 사용하세요. 외부 모니터링 시스템을 운영하지 않는다면 [내장 관측 가능성](self-host-instance-health.md)을 사용하세요.

| 대시보드 | Datadog | Prometheus를 사용하는 Grafana |
| --- | --- | --- |
| [Instance vitals](#instance-vitals) | <a href="/langsmith/instance-vitals-datadog.json" target="_blank" rel="noopener noreferrer">Datadog JSON</a> | <a href="/langsmith/instance-vitals-grafana.json" target="_blank" rel="noopener noreferrer">Grafana JSON</a> |
| [SmithDB와 Sandboxes](#smithdb-and-sandboxes) | [Datadog JSON](https://github.com/langchain-ai/helm/blob/main/charts/langsmith/examples/langsmith-observability/datadog-dashboard.json) | [Grafana JSON](https://github.com/langchain-ai/helm/blob/main/charts/langsmith/examples/langsmith-observability/grafana-dashboard.json) |

이 파일에는 텔레메트리가 아니라 쿼리가 들어 있습니다. 수집을 구성하고 대시보드를 가져올 권한이 필요합니다. 지표 엔드포인트는 비공개로 유지하세요. 기존 Datadog 대시보드로 JSON을 가져오면 내용을 덮어쓰므로, 교체하려는 대시보드는 백업해 두세요.

## Instance vitals {#instance-vitals}

Datadog과 Grafana는 API 상태, 수집, 자동화를 위한 아홉 개의 차트를 공유합니다. Grafana에는 문제 해결을 위한 펼칠 수 있는 행 11개도 있습니다.

아홉 개의 개요 차트를 사용하려면 두 서비스에서 파드마다 한 번씩 `/metrics`를 스크레이프하세요.

- 포트 `1984`의 **백엔드**: API와 자동화 지표.
- 포트 `1986`의 **플랫폼 백엔드**: 수집 큐 지표.

이미 이러한 지표를 수집하고 있다면 그 대상을 재사용하세요.

=== "Datadog"

    1. Datadog Agent의 [OpenMetrics 통합](https://docs.datadoghq.com/integrations/openmetrics/)을 `openmetrics_endpoint`와 함께 사용하고 지표 네임스페이스 접두사는 지정하지 마세요. 백엔드에서는 `langsmith_http_responses`, `langsmith_http_requests_latency_seconds`, `langsmith_saq_queue_.*`를, 플랫폼 백엔드에서는 `langsmith_asynq_.*`를 수집합니다.
    2. 백엔드 확인에 `histogram_buckets_as_distributions: true`를 설정합니다. p95를 쿼리하려면 Datadog에서 지연 시간 분포에 대한 백분위수 집계를 활성화하세요. Datadog Agent v7.32.0 이상은 `_total` 접미사 없이 카운터를 매칭하고 `.count`를 붙입니다. 응답 카운터가 `langsmith_http_responses.count`로 나타나는지 확인하세요.
    3. 대시보드를 만들고 Instance vitals Datadog JSON을 가져옵니다. **cluster**(`kube_cluster_name`)와 **namespace**(`kube_namespace`)를 하나씩 선택합니다. 태그가 다르면 그에 맞게 대시보드 변수를 편집하세요.

=== "Grafana"

    1. [Prometheus 스크레이프 구성](https://docs.langchain.com/langsmith/export-backend#metrics)을 사용합니다. `namespace`, `service`, `pod` 레이블과 지연 시간 히스토그램 버킷을 유지하세요.
    2. Grafana에서 **Dashboards** > **New** > **Import**를 선택하고 Instance vitals Grafana JSON을 업로드한 다음 **Import**를 선택합니다.
    3. 한 설치에 대한 **Prometheus** 데이터 소스와 **Namespace**를 선택합니다. 그 데이터 소스에서 여러 클러스터가 같은 네임스페이스를 공유한다면 값을 비교하기 전에 각 쿼리에 클러스터 필터를 추가하세요.
    4. **Backend service**를 포트 `1984`의 백엔드에 대한 정확한 Kubernetes Service 이름으로 설정합니다. 기본값은 `langsmith-backend`입니다.

개요 차트를 같은 기간으로 비교하세요. 예를 들어 트레이스가 늦게 도착하지만 API 지연 시간은 낮게 유지된다면, 수집 작업이 더 오래 대기하거나 재시도하고 있는지 확인하세요.

| 영역 | 확인할 내용 |
| --- | --- |
| API | 초당 응답 수, 초당 HTTP 5xx 응답 수, p95 요청 지연 시간을 같은 기간으로 비교합니다. |
| 수집 | 대기 중인 작업 수를 가장 오래된 대기 작업의 경과 시간과 비교합니다. 경과 시간은 재시도할 때 초기화되므로 [재시도를 기다리는 작업](https://docs.langchain.com/langsmith/self-host-smithdb-metrics#langsmith_asynq_ingestion_queue_retry)도 확인하세요. |
| 자동화 | 대기 중인 작업과 실행 중인 작업을 비교합니다. 예약된 작업은 나중에 실행됩니다. 백로그가 계속 늘어나면 [자동화 규칙 지표](https://docs.langchain.com/langsmith/self-host-run-rules-metrics)를 확인하세요. |

각 복제본은 같은 큐 깊이를 보고합니다. 대시보드는 값을 더하지 않고 복제본 전체의 최댓값을 사용합니다.

### Grafana에서 문제 조사하기

**Overview**를 접어 다른 행을 표시한 다음, 조사하려는 구성 요소의 행을 펼치세요. 예를 들어 API 지연 시간이 늘어나면 **Application**을 펼쳐 라우트별 트래픽을 확인하고 **Kubernetes**를 펼쳐 파드별 CPU와 메모리를 확인하세요.

각 쿼리는 `namespace`로 필터링합니다. 외부 서비스의 경우 서비스를 제공하는 설치의 네임스페이스로 지표에 레이블을 지정하거나, 자신의 레이블에 맞게 쿼리를 조정하세요. Prometheus에 일치하는 시계열이 없으면 패널에 **No data**가 표시됩니다.

| 행 | 지표 출처 |
| --- | --- |
| Application 및 Workers | 개요에서 사용한 백엔드와 플랫폼 백엔드 대상 |
| Prometheus | `service` 레이블이 있는 대상의 스크레이프 상태 지표 |
| Kubernetes | `kube-state-metrics`와 kubelet의 cAdvisor 지표 |
| PostgreSQL 및 Redis | 각각 `postgres_exporter`와 `redis_exporter` |
| ClickHouse | 네이티브 ClickHouse 지표, 프로필 이벤트, 비동기 지표 |
| SmithDB 및 마이그레이션 | [SmithDB 서비스](#smithdb)와 실행 중인 마이그레이션 프로세스 |
| Ingress | `ingress-nginx` 컨트롤러 지표 |
| Sandboxes | [샌드박스 호스트 지표](#sandboxes) |

## SmithDB와 Sandboxes {#smithdb-and-sandboxes}

차트 아카이브가 아니라 Helm 저장소에서 [수집 예시](https://github.com/langchain-ai/helm/tree/main/charts/langsmith/examples/langsmith-observability)를 다운로드하세요. 실행하는 구성 요소만 구성한 다음, 위 표에서 해당하는 대시보드를 가져오세요. 구성 요소마다 자체 탭이 있습니다.

탭이 있는 대시보드에는 Grafana 버전 13 이상이 필요합니다. 이전 버전에서는 [Classic 형식의 독립형 SmithDB 대시보드](https://github.com/langchain-ai/helm/blob/main/charts/langsmith/examples/langsmith-observability/components/smithdb/grafana.json)를 사용하세요.

### SmithDB {#smithdb}

[SmithDB 관측 가능성 구성하기](self-host-smithdb-observability.md)를 따르세요. `components/smithdb/` 아래의 `datadog-values.yaml` 또는 `prometheus-values.yaml`을 Helm 값에 병합하세요. 이 예시는 수집 큐와 플랫폼 백엔드의 수집 지표도 수집합니다. 같은 대상을 두 번 스크레이프하지 마세요.

Grafana는 원래의 Prometheus 이름을 사용합니다. Datadog은 SmithDB 지표에 `smithdb.` 접두사를, 오류 로그에 `service:smithdb*`를 기대합니다. 차트를 해석하는 방법은 [필수 SmithDB 지표](https://docs.langchain.com/langsmith/self-host-smithdb-metrics)를 참고하세요.

??? note "Datadog에서 다른 SmithDB 접두사 사용하기"

    Helm 저장소 로컬 사본의 루트에서 OpenMetrics 네임스페이스에 맞게 대시보드를 다시 생성하세요. 예를 들어 `namespace: custom_smithdb`이면 끝의 점을 포함하세요.

    ```bash
    python3 charts/langsmith/examples/langsmith-observability/generate_dashboards.py \
      --smithdb-metrics-prefix custom_smithdb.
    ```

    네임스페이스가 비어 있으면 `--smithdb-metrics-prefix ''`를 전달하세요. 생성기는 수집 설정, 로그 필터, `langsmith_*` 쿼리를 변경하지 않습니다.

### Sandboxes {#sandboxes}

`sandbox-host` Firecracker 런타임을 사용하세요. 수집기가 비공개 노드 네트워크의 포트 `19190`에 접근할 수 있게 하세요. 노드 방화벽 규칙으로 접근을 제한하고, 전용 샌드박스 노드에 대한 수집기 톨러레이션을 유지하세요.

!!! warning

    호스트 파드 어노테이션이나 마운트 옵션을 변경하면 샌드박스 호스트가 롤링되고 실행 중인 샌드박스가 일시 중단됩니다. 이러한 변경은 유지보수 시간에 예약하세요.

=== "Datadog"

    1. Kubernetes Autodiscovery와 함께 Agent 7.36 이상을 사용합니다. 차트가 `sandboxes.sandboxHost.deployment.podAnnotations`를 지원하는지 확인하세요.
    2. `components/sandboxes/datadog-values.yaml`을 Helm 값에 병합합니다. Helm은 문자열 전체를 교체하므로 기존 확인을 같은 어노테이션에 합치세요. 평균 지속 시간을 위해 히스토그램의 합계와 개수를 유지하세요.
    3. 현재 차트 버전으로 값을 적용합니다. Agent의 스크레이프 상태를 확인하고 Datadog에서 `langsmith_sandbox_host_live_sandboxes`를 찾으세요.
    4. **env**, **cluster**, **namespace**를 선택합니다. 클러스터 선택기는 SmithDB에 `cluster_name`을 사용하고 호스트 쿼리는 `kube_cluster_name`을 사용합니다. 태그 간에 값을 일치시키세요. `kube_cluster_name`만 있다면 선택기에 그 태그를 사용하세요.

=== "Grafana"

    1. `components/sandboxes/prometheus/host-scrape.yaml`을 Helm 값이 아니라 Prometheus `scrape_configs`에 병합합니다. 네임스페이스와 클러스터 자리 표시자를 바꾸세요. Prometheus 버전이 `scrape_protocols`를 지원하는지 확인하세요.
    2. 각 호스트에 정상 대상이 하나 있고 `langsmith_sandbox_host_live_sandboxes`를 내보내는지 확인합니다.
    3. 두 탭 모두에 대해 **Data source**와 **Namespace(s)**를 선택합니다. SmithDB와 Sandboxes를 따로 실행한다면 두 네임스페이스를 모두 포함하세요. **Sandbox cluster**는 Sandboxes 탭만 필터링합니다.

준비된 호스트와 원하는 복제본 수를 비교하기 전에 샌드박스 풀 하나를 선택하세요. 원하는 수는 오토스케일링이 실행되는 동안에만 업데이트됩니다. 호스트 지속 시간 패널은 백분위수가 아니라 평균을 보여 줍니다.

??? note "JuiceFS, API 또는 버킷 지표 추가하기"

    - **JuiceFS**: 마운트 리스너는 기본적으로 루프백을 사용합니다. 스크레이프하기 전에 포트 `9567`에 대한 비공개 접근을 확인하세요. Datadog에서는 호스트 전용 파일 대신 `datadog-juicefs-values.yaml`을 사용하세요. Prometheus에서는 호스트 작업과 함께 `juicefs-scrape.yaml`을 추가하세요.
    - **API(Datadog 전용)**: [서비스 트레이스를 내보내고](https://docs.langchain.com/langsmith/export-backend#traces), `api_service`와 `env`를 하나씩 선택하고, `trace.http.request` 지표 이름을 확인하세요. APM 오류와 HTTP 5xx 응답은 서로 다른 이벤트를 측정합니다.
    - **버킷 스토리지(Datadog 전용)**: AWS 또는 GCP 통합을 활성화하고 `s3_bucket` 또는 `gcs_bucket`으로 JuiceFS 버킷을 선택하세요. 논리적 파일시스템 크기는 물리적 버킷 사용량과 다를 수 있습니다.

??? note "Datadog Sandboxes 탭 미리 보기"

    ![Datadog 배포 필터와 샌드박스 부팅 차트](../../langsmith/img/sandbox-dashboard-datadog-overview.png.webp)

    ![상태별 샌드박스 API 요청, 지연 시간 백분위수, 엔드포인트 순위](../../langsmith/img/sandbox-dashboard-api.png.webp)

    ![샌드박스 작업 오류, 비율, 결과와 단계별 생성 시간](../../langsmith/img/sandbox-dashboard-lifecycle.png.webp)

??? note "Grafana Sandboxes 탭 미리 보기"

    ![샘플 샌드박스 호스트 지표가 있는 Grafana 데이터 소스와 네임스페이스 선택기](../../langsmith/img/sandbox-dashboard-grafana-overview.png.webp)

## 누락된 데이터 문제 해결하기

빈 차트가 0을 뜻하는 것은 아닙니다. 대상 상태를 확인한 다음 대시보드 필터 없이 게이지를 쿼리하세요. 데이터가 나타나면 레이블이나 태그를 선택한 필터와 비교하세요. 지연 시간 차트만 비어 있으면 Prometheus의 히스토그램 버킷이나 Datadog의 백분위수 집계를 확인하세요.

오류 카운터는 첫 번째 실패가 발생할 때까지 존재하지 않을 수 있습니다. 다음 스크레이프 전에 프로세스가 종료되면 수집기가 놓친 오류가 있는지 로그를 확인하세요.
