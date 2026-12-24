<!-- 원문: https://docs.langchain.com/langsmith/self-host-scale | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 규모에 맞게 LangSmith 구성하기

다양한 부하 패턴에 대한 예시 구성과 함께 트레이스 수집, 평가 워크로드, 동시 사용자에 맞게 셀프 호스팅 LangSmith 인스턴스를 확장합니다.

!!! warning

    이 페이지의 확장 안내와 예시 구성은 **LangSmith 버전 v0.13.0 이상**에 적용됩니다.

셀프 호스팅 LangSmith 인스턴스는 많은 수의 트레이스와 사용자를 처리할 수 있습니다. 셀프 호스팅 배포의 기본 구성은 상당한 부하를 처리할 수 있으며, 더 큰 규모를 달성하도록 배포를 구성할 수 있습니다. 이 페이지는 확장 시 고려 사항을 설명하고 셀프 호스팅 인스턴스를 구성하는 데 도움이 되는 예를 제공합니다.

이 페이지는 트레이스를 수집하고 평가를 실행하는 LangSmith 인스턴스를 다룹니다. 배포된 에이전트를 실행하는 Agent Server를 확장하려면 [규모에 맞게 Agent Server 구성하기](agent-server-scale.md)를 참고하세요.

예시 구성은 [규모별 LangSmith 구성 예](#example-langsmith-configurations-for-scale)를 참고하세요.

!!! note

    SmithDB 리소스 크기 조정은 [확장을 위한 SmithDB 구성하기](self-host-smithdb-scale.md)를 참고하세요.

## 요약

아래 표는 다양한 부하 패턴(읽기/쓰기)에 대한 LangSmith 구성을 비교해 보여 줍니다.

|  | **[낮음 / 낮음](#low-reads-low-writes)** | **[낮음 / 높음](#low-reads-high-writes)** | **[높음 / 낮음](#high-reads-low-writes)** | **[중간 / 중간](#medium-reads-medium-writes)** | **[높음 / 높음](#high-reads-high-writes)** | **[높음 / 매우 높음](#high-reads-very-high-writes)** |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| <abbr title="프런트엔드에서 트레이스를 활발히 보고 있는 사용자 수">동시 프런트엔드 사용자</abbr> | 5 | 5 | 50 | 20 | 50 | 50 |
| <abbr title="SDK 또는 API 엔드포인트로 수집되는 실행 수">초당 제출되는 실행 수</abbr> | 10 | 1,000 | 10 | 100 | 1,000 | 10,000 |
| **프런트엔드 복제본**<br />(복제본당 요청 500m CPU, 1 Gi) | 1 (기본값) | 4 | 2 | 2 | 4 | 4 |
| **플랫폼 백엔드 복제본**<br />(복제본당 요청 1 CPU, 2 Gi) | 3 (기본값) | 20 | 3 (기본값) | 3 (기본값) | 20 | 30 |
| **수집 큐 복제본**<br />(복제본당 요청 1 CPU, 2 Gi) | 3 (기본값) | 24 | 3 (기본값) | 6 | 24 | 80<br />(복제본당 요청 2 CPU, 2 Gi) |
| **백엔드 복제본**<br />(복제본당 요청 1 CPU, 2 Gi) | 2 (기본값) | 5 | 40 | 16 | 50 | 50 |
| **Redis 리소스** | 8 Gi (기본값) | 외부 26 Gi | 8 Gi (기본값) | 외부 13 Gi | 외부 26 Gi | 4샤드 [Redis 클러스터](self-host-external-redis.md#redis-cluster), 240GB 이상, 외부 |
| **ClickHouse 리소스** | 4 CPU<br />16 Gi (기본값) | 10 CPU<br />32 Gi 메모리 | 8 CPU<br />복제본당 16 Gi | 16 CPU<br />24 Gi 메모리 | 14 CPU<br />복제본당 24 Gi | 사용하지 않음. [확장을 위한 SmithDB 구성하기](self-host-smithdb-scale.md#baseline-tiers)를 참고하세요. |
| **ClickHouse 설정** | 단일 인스턴스 | 단일 인스턴스 | 3노드 <abbr title="읽기 부하가 높을 때 성능 저하를 막기 위해 권장합니다. 다른 선택지는 [관리형 ClickHouse](self-host-external-clickhouse.md#langsmith-managed-clickhouse)입니다.">복제 클러스터</abbr> | 단일 인스턴스 | 3노드 <abbr title="읽기 부하가 높을 때 성능 저하를 막기 위해 권장합니다. 다른 선택지는 [관리형 ClickHouse](self-host-external-clickhouse.md#langsmith-managed-clickhouse)입니다.">복제 클러스터</abbr> | 사용하지 않음(SmithDB) |
| <abbr title="외부 인스턴스를 사용하고, 늘어나는 데이터 요구를 처리하도록 디스크 자동 확장을 활성화하는 것이 좋습니다.">Postgres 리소스</abbr> | 2 CPU<br />8 GB 메모리<br />10 GB 스토리지(외부) | 2 CPU<br />8 GB 메모리<br />10 GB 스토리지(외부) | 2 CPU<br />8 GB 메모리<br />10 GB 스토리지(외부) | 2 CPU<br />8 GB 메모리<br />10 GB 스토리지(외부) | 2 CPU<br />8 GB 메모리<br />10 GB 스토리지(외부) | 2 CPU<br />8 GB 메모리<br />10 GB 스토리지(외부) |
| **Blob 스토리지** | 클러스터 내 RustFS (기본값) | 외부 | 외부 | 외부 | 외부 | 외부 |

!!! note

    위의 복제본당 수치는 리소스 요청, 즉 Kubernetes 스케줄러가 예약하는 양입니다.
    한도는 모든 경우에 더 높습니다. 차트가 제공하는 기본값은
    [기본 리소스 요청과 한도](#default-resource-requests-and-limits)를 참고하세요.

    메모리 한도를 초과한 컨테이너는 OOM으로 종료되고, CPU 한도를 초과한 컨테이너는
    스로틀링됩니다. 결과를 부하 테스트하지 않고 둘 중 어느 것도 제공된 기본값보다 낮추지 마세요.

아래에서는 읽기 경로와 쓰기 경로를 자세히 설명하고, 셀프 호스팅 LangSmith 인스턴스를 시작할 때 사용할 `values.yaml` 스니펫을 제공합니다.

## 기본 리소스 요청과 한도

Helm 차트는 LangSmith 애플리케이션 서비스에 다음 요청과 한도를 제공합니다. 위의
[요약 표](#summary)는 Postgres, Redis, ClickHouse와 함께 부하 패턴별로 실행할 복제본 수를
다룹니다.

| `values.yaml` 키 | 요청(CPU / 메모리) | 한도(CPU / 메모리) | 기본 복제본 수 |
| :--- | :--- | :--- | :--- |
| `frontend` | 500m / 1Gi | 1000m / 2Gi | 1 |
| `backend` | 1000m / 2Gi | 2000m / 4Gi | 2 |
| `platformBackend` | 1000m / 2Gi | 2000m / 4Gi | 3 |
| `ingestQueue` | 1000m / 2Gi | 2000m / 4Gi | 3 |
| `queue` | 1000m / 2Gi | 2000m / 4Gi | 1 |
| `playground` | 500m / 1Gi | 1000m / 8Gi | 1 |
| `aceBackend` | 1000m / 2000Mi | 2000m / 4000Mi | 1 |
| `hostBackend` | 200m / 1000Mi | 1000m / 2Gi | 1 |
| `listener` | 1000m / 2Gi | 2000m / 4Gi | 1 |
| `operator` | 1000m / 2Gi | 2000m / 4Gi | 1 |

각 키는 리소스를 `deployment` 아래에 중첩하므로 백엔드의 요청은
`backend.deployment.resources.requests`에 있습니다. `playground`는 메모리 한도가
요청보다 훨씬 큰(1Gi 대비 8Gi) 유일한 서비스이므로, 이 서비스가 스케줄링되는 노드의 크기는
한도에 맞추세요. 사용하는 차트 버전의 기본값을 확인하려면
`helm show values langchain/langsmith`를 실행하세요.

## 기본 자동 확장 범위

아래 표의 모든 서비스에서 자동 확장은 기본적으로 비활성화되어 있습니다. 각 서비스는 같은 복제본 범위를 가진
두 블록을 제공합니다. Kubernetes HorizontalPodAutoscaler(HPA)용 `autoscaling.hpa`와
[KEDA](https://keda.sh/)(Kubernetes Event-driven Autoscaling)용 `autoscaling.keda`입니다.
둘 중 하나만 활성화하고 둘 다 활성화하지는 마세요.

| `values.yaml` 키 | 최소 복제본 수 | 최대 복제본 수 |
| :--- | :--- | :--- |
| `frontend` | 1 | 5 |
| `backend` | 2 | 6 |
| `platformBackend` | 3 | 10 |
| `ingestQueue` | 3 | 10 |
| `queue` | 1 | 10 |
| `playground` | 1 | 5 |
| `aceBackend` | 1 | 5 |
| `hostBackend` | 1 | 5 |
| `listener` | 1 | 10 |

HPA 키는 `minReplicas`와 `maxReplicas`이고, 이에 해당하는 KEDA 키는 `minReplicaCount`와
`maxReplicaCount`입니다. `operator`에는 자동 확장 블록이 없으며 항상 구성된 복제본 수로
실행됩니다. 큐 서비스에는 CPU와 메모리만이 아니라 큐 백로그를 기준으로 확장하는 KEDA를
사용하는 것이 좋습니다. 자세한 내용은
[LangSmith 큐를 위한 KEDA 자동 확장](#keda-autoscaling-for-langsmith-queues)을 참고하세요.

!!! warning

    자동 확장을 활성화하면 복제본 수가 재정의됩니다. 서비스에서 어느 한 블록을 활성화하면
    차트가 해당 배포에 더 이상 `replicas`를 설정하지 않고 오토스케일러가 이를 관리하므로,
    구성한 `deployment.replicas` 값은 더 이상 적용되지 않습니다.

    제공된 최댓값은 일반적인 출발점일 뿐, [요약 표](#summary)의 부하 패턴에 맞춘 값이
    아닙니다. [높은 읽기, 높은 쓰기](#high-reads-high-writes)에는 `backend` 복제본 50개,
    `ingestQueue` 24개, `platformBackend` 20개가 필요하지만, 제공된 최댓값은 각각
    6, 10, 10입니다. 그 부하에 맞춰 크기를 정한 배포를 자동 확장으로 전환하면
    구성한 용량의 일부로만 실행됩니다.

`maxReplicas`는 부하 패턴의 복제본 수 이상으로, `minReplicas`는 유지하려는
정상 상태의 수로 설정하세요. [예시 구성](#example-langsmith-configurations-for-scale)은
각 서비스에 대해 고정 복제본 수와 주석 처리된 자동 확장 범위를 모두 제공합니다.

## 트레이스 수집(쓰기 경로)

쓰기 경로에 부하를 주는 일반적인 사용은 다음과 같습니다.

- Python 또는 JavaScript LangSmith SDK를 통한 트레이스 수집
- `@traceable` 래퍼를 통한 트레이스 수집
- `/runs/multipart` 엔드포인트를 통한 트레이스 제출

트레이스 수집에서 큰 역할을 하는 서비스는 다음과 같습니다.

- 플랫폼 백엔드 서비스: 트레이스 수집을 위한 최초 요청을 받아 트레이스를 Redis 큐에 넣습니다.
- Redis 캐시: 영속화해야 하는 트레이스를 큐에 담는 데 사용됩니다.
- 수집 큐 서비스: Redis 큐의 트레이스를 활성화된 각 트레이스 저장소(ClickHouse, SmithDB 또는 둘 다)에 영속화합니다.
- ClickHouse: 트레이스에 사용되는 영속 스토리지입니다.
- SmithDB 수집 서비스: 수집 큐 서비스에서 트레이스를 받아 객체 스토리지에 씁니다. SmithDB 수집이 활성화된 경우에만 실행됩니다. 통합 모드에서는 단일 SmithDB 파드가 수집을 처리합니다.

[SmithDB](https://docs.langchain.com/langsmith/self-host-smithdb) 이중 수집을 활성화하면 수집 큐 서비스가 각 배치를 ClickHouse와 SmithDB에 병렬로 씁니다. 배치는 두 쓰기가 모두 끝나야 완료되므로 느린 저장소가 수집 큐를 느리게 합니다. 한쪽 쓰기가 실패하면 재시도는 실패한 저장소에만 씁니다. [ClickHouse 없이](https://docs.langchain.com/langsmith/self-host-smithdb-install#install-without-clickhouse) 실행하는 설치는 SmithDB에만 씁니다.

쓰기 경로(트레이스 수집)를 확장할 때는 위에 나열한 서비스와 리소스를 모니터링하세요. 트레이스 수집 성능을 높이는 데 도움이 되는 일반적인 변경은 다음과 같습니다.

- ClickHouse가 리소스 한도에 가까워지면 더 많은 리소스(CPU와 메모리)를 할당합니다.
- SmithDB 수집이 활성화되어 있으면 쓰기 부하에 맞게 SmithDB 수집 서비스의 크기를 조정합니다. [확장을 위한 SmithDB 구성하기](self-host-smithdb-scale.md)를 참고하세요.
- 수집 요청의 응답이 오래 걸리면 platform-backend 파드 수를 늘립니다.
- Redis의 트레이스가 충분히 빠르게 처리되지 않으면 수집 큐 서비스 파드 복제본을 늘립니다.
- 현재 Redis 인스턴스가 리소스 한도에 도달하고 있으면 더 큰 Redis 캐시를 사용합니다. 이는 수집 요청이 오래 걸리는 이유가 될 수도 있습니다.

### 수집 큐 파티셔닝하기

기본적으로 모든 트레이스는 `ingestion`이라는 하나의 Redis 큐에서 대기합니다. Redis Cluster에서는 이 큐가 단일 샤드에 있어 수집 처리량이 제한될 수 있습니다. 파티셔닝은 큐를 여러 샤드로 나눕니다.

!!! note

    단일 샤드 Redis 배포에서는 파티셔닝의 이점이 없습니다. 파티셔닝은 Redis Cluster에서만 효과가 있는 부하 분산 수단입니다.

두 환경 변수가 파티셔닝을 제어합니다. 둘 다 기본값은 `1`입니다.

- `GO_INGESTION_QUEUE_PARTITIONS`: 서비스가 새 트레이스를 분산하는 파티션 수.
- `GO_INGESTION_WORKER_PARTITIONS`: 수집 큐 워커가 읽는 파티션 수.

둘 다 `commonEnv` 아래에 설정합니다.

```yaml
commonEnv:
  - name: GO_INGESTION_WORKER_PARTITIONS
    value: "4"
  - name: GO_INGESTION_QUEUE_PARTITIONS
    value: "4"
```

파티션이 하나면 트레이스는 `ingestion` 큐를 사용합니다. 둘 이상이면 LangSmith v0.18.0 이상에서 `ingestion-0`부터 `ingestion-3`까지, 그다음 `ingestion-fur-4`, `ingestion-qg-5` 등을 사용합니다. 워커는 계속 `ingestion`도 읽으므로 파티셔닝하기 전에 큐에 들어간 작업도 처리됩니다.

LangSmith는 최대 250개의 파티션을 지원하지만 그렇게 많이 필요할 가능성은 낮습니다. 출발점으로, 수집량이 초당 10,000개 실행에 가까워지고 Redis Cluster에 샤드가 4개 이상 있을 때 파티션을 4개로 늘리세요.

어떤 워커도 읽지 않는 파티션의 작업은 처리되지 않으므로 변수를 다음 순서로 변경하세요.

- **파티션을 추가하려면:** `GO_INGESTION_WORKER_PARTITIONS`를 올려 배포한 다음, `GO_INGESTION_QUEUE_PARTITIONS`를 같은 값으로 올려 배포합니다.
- **파티션을 제거하려면:** `GO_INGESTION_QUEUE_PARTITIONS`를 낮춰 배포합니다. 제거된 파티션에 대기, 활성, 재시도, 예약 작업이 없어질 때까지 기다린 다음 `GO_INGESTION_WORKER_PARTITIONS`를 낮춥니다.

제거된 파티션이 비어 있는지 확인하려면 각 파티션에 대해 다음을 실행하세요. `redis-cli`에 연결 옵션을 추가하고, Redis Cluster에서는 `-c`를 추가하세요. 이 예제는 6개에서 4개로 줄일 때 제거된 파티션을 확인합니다.

```bash
for q in ingestion-fur-4 ingestion-qg-5; do
  echo "$q pending=$(redis-cli LLEN "asynq:{$q}:pending") active=$(redis-cli LLEN "asynq:{$q}:active") retry=$(redis-cli ZCARD "asynq:{$q}:retry") scheduled=$(redis-cli ZCARD "asynq:{$q}:scheduled")"
done
```

제거된 모든 파티션에서 네 개수가 모두 `0`이면 계속하세요.

파티셔닝을 확인하려면 큐 워커가 시작할 때 기록하는 `asynq worker queue configuration` 로그 줄을 읽으세요. 워커가 읽는 큐가 나열됩니다.

## 트레이스 쿼리(읽기 경로)

읽기 경로에 부하를 주는 일반적인 사용은 다음과 같습니다.

- 프런트엔드에서 에이전트 환경이나 개별 트레이스를 보는 사용자
- 트레이스 정보를 쿼리하는 데 사용되는 스크립트
- 실행 쿼리 또는 조회 API 호출. SmithDB 기반 배포에서는 [Query runs](https://docs.langchain.com/langsmith/smith-api/runs/query-runs)나 [Get a single run](https://docs.langchain.com/langsmith/smith-api/runs/get-a-single-run)을 사용하세요. 아래의 크기 조정 예는 레거시 `/runs/query`와 `/runs/<run-id>` 라우트를 기준으로 합니다.

트레이스 쿼리에서 큰 역할을 하는 서비스는 다음과 같습니다.

- 백엔드 서비스: 요청을 받아 ClickHouse에 쿼리를 제출한 다음 요청에 응답합니다.
- ClickHouse: 트레이스의 영속 스토리지입니다. 트레이스 정보를 요청할 때 쿼리하는 주 데이터베이스입니다.

읽기 경로(트레이스 쿼리)를 확장할 때는 위에 나열한 두 서비스/리소스를 모니터링하면 도움이 됩니다. 트레이스 쿼리 성능을 개선하는 데 도움이 되는 일반적인 변경은 다음과 같습니다.

- 백엔드 서비스 파드 수를 늘립니다. 백엔드 서비스 파드의 CPU 사용량이 1코어에 도달하고 있을 때 가장 효과가 큽니다.
- ClickHouse에 더 많은 리소스(CPU 또는 메모리)를 할당합니다. ClickHouse는 리소스를 매우 많이 사용할 수 있지만 성능 향상으로 이어집니다.
- [복제된 ClickHouse 클러스터](self-host-external-clickhouse.md#ha-replicated-clickhouse-cluster)로 이전합니다. ClickHouse 복제본을 추가하면 읽기 성능에 도움이 되지만, 복제본은 5개 미만으로 유지하는 것이 좋습니다(3개로 시작하세요).

이것이 Helm 차트 값으로 어떻게 이어지는지에 대한 더 정확한 안내는 다음 [섹션](#example-langsmith-configurations-for-scale)의 예를 참고하세요. LangSmith 인스턴스가 특정 부하 패턴을 처리하지 못하는 이유를 잘 모르겠다면 LangChain 팀에 문의하세요.

## LangSmith 큐를 위한 KEDA 자동 확장

!!! note

    LangSmith v0.13.0 이상에서 사용할 수 있습니다.

클러스터에 KEDA를 설치할 것을 적극 권장합니다. KEDA를 사용하면 `queue`와 `ingest-queue` 서비스가 CPU와 메모리뿐 아니라 큐 백로그 크기를 기준으로 자동 확장할 수 있습니다. 그 결과 리소스를 더 효율적으로 활용하고 트래픽 급증을 더 잘 처리합니다.

### KEDA 설치하기

```bash
helm repo add kedacore https://kedacore.github.io/charts
helm install keda kedacore/keda --namespace keda --create-namespace
```

### KEDA 자동 확장 구성하기

KEDA를 설치하고 나면 `values.yaml`에서 `queue`와 `ingest-queue` 서비스에 KEDA 기반 자동 확장을 활성화할 수 있습니다.

```yaml
queue:
  autoscaling:
    keda:
      enabled: true

ingestQueue:
  autoscaling:
    keda:
      enabled: true
```

KEDA를 활성화하면 큐 서비스는 백로그가 늘어날 때 자동으로 스케일 업하고 백로그가 처리되면 스케일 다운합니다. 이는 리소스를 과도하게 프로비저닝하지 않고 변동하는 트레이스 수집 부하를 처리하는 데 특히 유용합니다.

!!! note

    다른 서비스(`backend`, `platformBackend` 등)에도 KEDA를 활성화할 수 있지만, 이 서비스들은 여전히 CPU와 메모리로만 확장됩니다.

## 규모별 LangSmith 구성 예

아래에서는 예상되는 읽기 및 쓰기 부하에 따른 LangSmith 구성 예를 제공합니다.

읽기 부하(트레이스 쿼리)의 기준은 다음과 같습니다.

- 낮음: 한 번에 약 5명의 사용자가 트레이스를 봅니다(초당 약 10개 요청).
- 중간: 한 번에 약 20명의 사용자가 트레이스를 봅니다(초당 약 40개 요청).
- 높음: 한 번에 약 50명의 사용자가 트레이스를 봅니다(초당 약 100개 요청).

쓰기 부하(트레이스 수집)의 기준은 다음과 같습니다.

- 낮음: 초당 최대 10개의 실행이 제출됩니다.
- 중간: 초당 최대 100개의 실행이 제출됩니다.
- 높음: 초당 최대 1,000개의 실행이 제출됩니다.
- 매우 높음: 초당 최대 10,000개의 실행이 제출됩니다.

!!! note

    정확한 최적 구성은 사용량과 트레이스 페이로드에 따라 다릅니다. 위의 정보 및 구체적인 사용 상황과 함께 아래 예를 활용해 LangSmith 구성을 적절히 업데이트하세요. 질문이 있으면 LangChain 팀에 문의하세요.

### 낮은 읽기, 낮은 쓰기 <a name="low-reads-low-writes"></a>

기본 LangSmith 구성으로 이 부하를 처리할 수 있습니다. 사용자 지정 리소스 구성은 필요하지 않습니다.

### 낮은 읽기, 높은 쓰기 <a name="low-reads-high-writes"></a>

트레이스 수집 규모는 매우 크지만 한 번에 프런트엔드에서 트레이스를 쿼리하는 사용자는 한 자릿수입니다.

이 경우 다음과 같은 구성을 권장합니다.

```yaml
config:
  blobStorage:
    # Please also set the other keys to connect to your blob storage. See configuration section.
    enabled: true
  settings:
    redisRunsExpirySeconds: "3600"
# ttl:
#   enabled: true
#   ttl_period_seconds:
#     longlived: "7776000"  # 90 days (default is 400 days)
#     shortlived: "604800"  # 7 days (default is 14 days)

frontend:
  deployment:
    replicas: 4 # OR enable autoscaling below
# autoscaling:
#   hpa:
#     enabled: true
#     minReplicas: 2
#     maxReplicas: 4

platformBackend:
  deployment:
    replicas: 20 # OR enable autoscaling below
# autoscaling:
#   hpa:
#     enabled: true
#     minReplicas: 8
#     maxReplicas: 20

ingestQueue:
  deployment:
    replicas: 24 # OR enable KEDA autoscaling below
# autoscaling:
#   keda:
#     enabled: true
#     minReplicaCount: 8
#     maxReplicaCount: 24

backend:
  deployment:
    replicas: 5 # OR enable autoscaling below
# autoscaling:
#   hpa:
#     enabled: true
#     minReplicas: 3
#     maxReplicas: 5

## Ensure your Redis cache is at least 26 GB for high write scale
redis:
  external:
    enabled: true
    existingSecretName: langsmith-redis-secret # Set the connection url for your external Redis instance (26+ GB)

clickhouse:
  statefulSet:
    persistence:
      # This may depend on your configured TTL (see config section).
      # We recommend 600Gi for every shortlived TTL day if operating at this scale constantly.
      size: 4200Gi # This assumes 7 days TTL and operating a this scale constantly.
    resources:
      requests:
        cpu: "10"
        memory: "32Gi"
      limits:
        cpu: "16"
        memory: "48Gi"

commonEnv:
  - name: "CLICKHOUSE_ASYNC_INSERT_WAIT_PCT_FLOAT"
    value: "0"
```

### 높은 읽기, 낮은 쓰기 <a name="high-reads-low-writes"></a>

트레이스 수집 규모는 비교적 작지만 많은 프런트엔드 사용자가 트레이스를 쿼리하거나, `/runs/query` 또는 `/runs/<run-id>` 엔드포인트를 자주 호출하는 스크립트가 있습니다.

**이 경우 낮은 지연 시간으로 높은 읽기 규모를 지원하려면 복제된 ClickHouse 클러스터를 설정할 것을 강력히 권장합니다.** 복제된 ClickHouse 클러스터를 설정하는 방법은 [외부 ClickHouse 문서](self-host-external-clickhouse.md#ha-replicated-clickhouse-cluster)를 참고하세요. 이 부하 패턴에는 3노드 복제 설정을 권장하며, 클러스터의 각 복제본은 리소스 요청이 8코어 이상 및 16GB 이상 메모리, 리소스 한도가 12코어 및 32GB 메모리여야 합니다.

이 경우 다음과 같은 구성을 권장합니다.

```yaml
config:
  blobStorage:
    # Please also set the other keys to connect to your blob storage. See configuration section.
    enabled: true

frontend:
  deployment:
    replicas: 2

ingestQueue:
  deployment:
    replicas: 3 # OR enable KEDA autoscaling below
# autoscaling:
#   keda:
#     enabled: true
#     minReplicaCount: 2
#     maxReplicaCount: 3

backend:
  deployment:
    replicas: 40 # OR enable autoscaling below
# autoscaling:
#   hpa:
#     enabled: true
#     minReplicas: 16
#     maxReplicas: 40

# We strongly recommend setting up a replicated clickhouse cluster for this load.
# Update these values as needed to connect to your replicated clickhouse cluster.
clickhouse:
  external:
    # If using a 3 node replicated setup, each replica in the cluster should have resource requests of 8+ cores and 16+ GB memory, and resource limit of 12 cores and 32 GB memory.
    enabled: true
    host: langsmith-ch-clickhouse-replicated.default.svc.cluster.local
    port: "8123"
    nativePort: "9000"
    user: "default"
    password: "password"
    database: "default"
    cluster: "replicated"
```

### 중간 읽기, 중간 쓰기 <a name="medium-reads-medium-writes"></a>

LangSmith의 대부분 사용 패턴을 처리할 수 있는 무난한 범용 구성입니다. 내부 테스트에서 이 구성으로 초당 100개의 실행 수집과 초당 40개의 읽기 요청까지 확장할 수 있었습니다.

이 경우 다음과 같은 구성을 권장합니다.

```yaml
config:
  blobStorage:
    # Please also set the other keys to connect to your blob storage. See configuration section.
    enabled: true
  settings:
    redisRunsExpirySeconds: "3600"

frontend:
  deployment:
    replicas: 2

ingestQueue:
  deployment:
    replicas: 6 # OR enable KEDA autoscaling below
# autoscaling:
#   keda:
#     enabled: true
#     minReplicaCount: 3
#     maxReplicaCount: 6

backend:
  deployment:
    replicas: 16 # OR enable autoscaling below
# autoscaling:
#   hpa:
#     enabled: true
#     minReplicas: 8
#     maxReplicas: 16

redis:
  statefulSet:
    resources:
      requests:
        memory: 13Gi
      limits:
        memory: 13Gi

  # -- For external redis instead use something like below --
  # external:
  #   enabled: true
  #   connectionUrl: "<URL>" OR existingSecretName: "<SECRET-NAME>"

clickhouse:
  statefulSet:
    persistence:
      # This may depend on your configured TTL.
      # We recommend 60Gi for every shortlived TTL day if operating at this scale constantly.
      size: 420Gi # This assumes 7 days TTL and operating a this scale constantly.
    resources:
      requests:
        cpu: "16"
        memory: "24Gi"
      limits:
        cpu: "28"
        memory: "40Gi"

commonEnv:
  - name: "CLICKHOUSE_ASYNC_INSERT_WAIT_PCT_FLOAT"
    value: "0"
```

!!! warning

    위 구성으로도 읽기가 느리다면 [복제된 ClickHouse 클러스터 설정](self-host-external-clickhouse.md#ha-replicated-clickhouse-cluster)으로 이전하는 것이 좋습니다.

### 높은 읽기, 높은 쓰기 <a name="high-reads-high-writes"></a>

트레이스 수집 속도가 매우 높고(초당 제출 실행 수가 1,000에 가까움), 프런트엔드에서 트레이스를 쿼리하는 사용자도 많거나(50명 초과) `/runs/query` 또는 `/runs/<run-id>` 엔드포인트에 지속적으로 요청하는 스크립트가 있습니다.

**이 경우 높은 쓰기 규모에서 읽기 성능이 저하되지 않도록 복제된 ClickHouse 클러스터를 설정할 것을 매우 강력히 권장합니다.** 복제된 ClickHouse 클러스터를 설정하는 방법은 [외부 ClickHouse 문서](self-host-external-clickhouse.md#ha-replicated-clickhouse-cluster)를 참고하세요. 이 부하 패턴에는 3노드 복제 설정을 권장하며, 클러스터의 각 복제본은 리소스 요청이 14코어 이상 및 24GB 이상 메모리, 리소스 한도가 20코어 및 48GB 메모리여야 합니다. 또한 ClickHouse의 각 노드/인스턴스에 활성화한 TTL 하루당 600 Gi의 볼륨 스토리지를 두는 것이 좋습니다(아래 구성 기준).

전체적으로 다음과 같은 구성을 권장합니다.

```yaml
config:
  blobStorage:
    # Please also set the other keys to connect to your blob storage. See configuration section.
    enabled: true
  settings:
    redisRunsExpirySeconds: "3600"
# ttl:
#   enabled: true
#   ttl_period_seconds:
#     longlived: "7776000"  # 90 days (default is 400 days)
#     shortlived: "604800"  # 7 days (default is 14 days)

frontend:
  deployment:
    replicas: 4 # OR enable autoscaling below
# autoscaling:
#   hpa:
#     enabled: true
#     minReplicas: 2
#     maxReplicas: 4

platformBackend:
  deployment:
    replicas: 20 # OR enable autoscaling below
# autoscaling:
#   hpa:
#     enabled: true
#     minReplicas: 8
#     maxReplicas: 20

ingestQueue:
  deployment:
    replicas: 24 # OR enable KEDA autoscaling below
# autoscaling:
#   keda:
#     enabled: true
#     minReplicaCount: 8
#     maxReplicaCount: 24

backend:
  deployment:
    replicas: 50 # OR enable autoscaling below
# autoscaling:
#   hpa:
#     enabled: true
#     minReplicas: 20
#     maxReplicas: 50

## Ensure your Redis cache is at least 26 GB for high write scale
redis:
  external:
    enabled: true
    existingSecretName: langsmith-redis-secret # Set the connection url for your external Redis instance (26+ GB)

# We strongly recommend setting up a replicated clickhouse cluster for this load.
# Update these values as needed to connect to your replicated clickhouse cluster.
clickhouse:
  external:
    # If using a 3 node replicated setup, each replica in the cluster should have resource requests of 14+ cores and 24+ GB memory, and resource limit of 20 cores and 48 GB memory.
    enabled: true
    host: langsmith-ch-clickhouse-replicated.default.svc.cluster.local
    port: "8123"
    nativePort: "9000"
    user: "default"
    password: "password"
    database: "default"
    cluster: "replicated"

commonEnv:
  - name: "CLICKHOUSE_ASYNC_INSERT_WAIT_PCT_FLOAT"
    value: "0"
```

### 높은 읽기, 매우 높은 쓰기 <a name="high-reads-very-high-writes"></a>

!!! note

    이 구성에는 Helm 차트 버전 0.18.0 이상이 필요하며, SmithDB를 유일한 트레이스 저장소로 사용해야 합니다.

초당 최대 10,000개의 실행을 수집하고, 프런트엔드에서 트레이스를 쿼리하는 사용자가 많거나(약 50명) `/runs/query` 또는 `/runs/<run-id>` 엔드포인트를 정기적으로 호출하는 스크립트가 있습니다.

이 구성은 [SmithDB](https://docs.langchain.com/langsmith/self-host-smithdb)를 유일한 트레이스 저장소로 사용합니다. 새 설치에서는 [ClickHouse 없이](https://docs.langchain.com/langsmith/self-host-smithdb-install#install-without-clickhouse) 설정하세요(`clickhouse.enabled: false`). 기존 설치에서는 ClickHouse를 비활성화하지 마세요. 비활성화하면 데이터를 잃습니다. SmithDB를 ClickHouse와 함께 실행한 다음 쿼리를 SmithDB로 전환하는 [SmithDB와 함께 LangSmith 설치하기](https://docs.langchain.com/langsmith/self-host-smithdb-install)로 SmithDB로 이전하고, 필요하면 [ClickHouse 기록을 마이그레이션](self-host-smithdb-migrate.md)하세요. 이후 ClickHouse를 폐기하는 것은 별도의 절차이므로 먼저 [지원 포털](https://support.langchain.com/)을 통해 LangChain에 문의하세요. SmithDB의 크기는 [확장을 위한 SmithDB 구성하기](self-host-smithdb-scale.md#baseline-tiers)의 Large 계층으로 정하세요. Redis는 샤드가 4개인 외부 [Redis 클러스터](self-host-external-redis.md#redis-cluster)로 실행하고, [수집 큐를 4개의 파티션으로 나누세요](#partition-the-ingestion-queue).

아래 복제본 수를 최솟값으로 간주하세요. 이 예제는 `redisRunsExpirySeconds`를 `7200`(2시간, 차트 기본값은 6시간)으로 설정합니다. 값이 짧을수록 Redis에 필요한 메모리가 줄지만, 단일 실행이 지속될 수 있는 시간도 제한됩니다. [큐 지연 시간](https://docs.langchain.com/langsmith/self-host-smithdb-metrics#langsmith_asynq_queue_latency_seconds)을 모니터링하고 이 값에 도달하기 훨씬 전에 알림을 보내도록 하세요.

다음과 같은 구성을 사용하세요.

```yaml
config:
  blobStorage:
    # Please also set the other keys to connect to your blob storage. See configuration section.
    enabled: true
  settings:
    redisRunsExpirySeconds: "7200"

commonEnv:
  - name: GO_INGESTION_WORKER_PARTITIONS
    value: "4"
  - name: GO_INGESTION_QUEUE_PARTITIONS
    value: "4"

frontend:
  deployment:
    replicas: 4 # OR enable autoscaling below
# autoscaling:
#   hpa:
#     enabled: true
#     minReplicas: 2
#     maxReplicas: 4

platformBackend:
  deployment:
    replicas: 30 # OR enable autoscaling below
# autoscaling:
#   hpa:
#     enabled: true
#     minReplicas: 10
#     maxReplicas: 60

ingestQueue:
  deployment:
    replicas: 80 # OR enable KEDA autoscaling below
    resources:
      requests:
        cpu: "2"
        memory: 2Gi
# autoscaling:
#   keda:
#     enabled: true
#     minReplicaCount: 40
#     maxReplicaCount: 150

backend:
  deployment:
    replicas: 50 # OR enable autoscaling below
# autoscaling:
#   hpa:
#     enabled: true
#     minReplicas: 20
#     maxReplicas: 50

redis:
  external:
    enabled: true
    existingSecretName: langsmith-redis-secret # Set the connection URL for your external Redis cluster (4 shards, 240+ GB)
    cluster:
      enabled: true

# Also set the SmithDB metastore and object store keys. See the SmithDB installation guide.
smithdb:
  enabled: true
  resourceTier: large
  langsmith:
    ingestion:
      enabled: true
    migration:
      enabled: false
    query:
      enabled: true
```

!!! note

    Kubernetes 클러스터가 권장 크기로 확장할 수 있는 충분한 리소스로 구성되어 있는지 확인하세요. 배포 후 Kubernetes 클러스터의 모든 파드는 `Running` 상태여야 합니다. `Pending`에 멈춰 있는 파드는 노드 풀 한도에 도달했거나 더 큰 노드가 필요하다는 신호일 수 있습니다.

    또한 클러스터에 배포된 인그레스 컨트롤러가 원하는 부하를 처리할 수 있는지 확인해 병목을 방지하세요.
