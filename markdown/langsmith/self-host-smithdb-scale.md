<!-- 원문: https://docs.langchain.com/langsmith/self-host-smithdb-scale | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 확장을 위한 SmithDB 구성하기

테스트된 SmithDB 리소스 계층을 고르고 Kubernetes 워크로드와 PostgreSQL 메타스토어의 크기를 정합니다.

!!! note

    SmithDB가 아닌 LangSmith 서비스는 [확장을 위한 LangSmith 구성하기](https://docs.langchain.com/langsmith/self-host-scale)를 참고하세요.

이 테스트된 계층을 SmithDB의 시작 구성으로 사용하세요. 각 변경의 효과를 관찰할 수 있도록 용량을 조정하기 전에 SmithDB를 모니터링 스택에 연결하세요. [SmithDB 관측 가능성 구성하기](self-host-smithdb-observability.md)를 참고하세요.

## 배포 모드 선택하기

!!! note

    `smithdb.topology`에는 Helm 차트 `0.18.0` 이상이 필요합니다.

`smithdb.topology`를 `unified`나 `cluster`로 설정하고, 필요하면 `cluster`에 전용 쿼리 서비스를 추가로 활성화하세요.

| 모드 | 실행되는 것 | 용도 |
| --- | --- | --- |
| `unified` | 수집, 쿼리, 컴팩션을 실행하는 `smithdb all` 파드 하나 | 테스트 환경과 처리량이 적은 설치 |
| `cluster`(기본값) | 클러스터 관리자가 조율하는 별도의 수집, 쿼리, 컴팩션 워크로드 | 프로덕션 설치 |
| [전용 쿼리 서비스](#dedicated-query-services)를 갖춘 `cluster` | 클러스터 모드에 실행 통계, 실행 규칙 또는 뮤테이션을 위한 별도의 서비스 추가 | 한 종류의 쿼리 부하가 다른 쿼리를 느리게 하는 프로덕션 설치 |

```yaml
smithdb:
  topology: unified
```

통합 모드는 [통합 계층](#unified-tiers)으로 크기를 정한 `smithdb all` 레플리카 하나를 실행합니다. 파드가 다시 시작되거나 노드 장애에서 복구되는 동안에는 쿼리가 실패합니다. LangSmith는 들어오는 트레이스를 Redis 큐에 넣었다가 파드가 다시 실행되면 기록하므로, 수집은 누락되지 않고 지연됩니다. PodDisruptionBudget은 노드 드레인이 파드를 퇴거시키지 못하게 합니다.

### 전용 쿼리 서비스 {#dedicated-query-services}

클러스터 모드에서는 쿼리 서비스가 모든 SmithDB 읽기를 처리합니다. 워크로드를 격리하려면 전용 서비스를 활성화하세요.

| 서비스 | 처리하는 것 | 활성화 방법 |
| --- | --- | --- |
| Stats query | 실행 수, 지연 시간, 오류율 같은 실행 통계 | `smithdb.statsQuery.enabled` |
| Run rules | 자동화 규칙과 온라인 평가 | `smithdb.runRules.enabled` |
| Mutations | 피드백 업데이트와 실행 삭제 | `smithdb.mutations.enabled` |

각 서비스에는 자체 레플리카와 오토스케일링이 있으며, 쿼리 계층의 리소스를 사용합니다.

## 계층 선택과 확장

계층은 처리량 한도나 반드시 따라야 하는 구성이 아닙니다. CPU, 메모리, 캐시 크기는 레플리카당 값입니다. 캐시 크기는 각 레플리카가 받는 볼륨으로, 네트워크 연결 디스크에서는 클레임 크기이고 로컬 SSD에서는 `emptyDir` 한도입니다.

테스트된 수집 및 쿼리 속도가 예상되는 정상 상태 부하와 가장 가깝거나 이를 넘는 계층을 고르세요. 현재 트레이스 양을 추정하려면 LangSmith에서 **Settings > Organization > Usage Dashboard**를 여세요. [세분화된 청구 가능 사용량](https://docs.langchain.com/langsmith/granular-usage)을 참고하세요.

부하를 측정할 수 없으면 `small`에서 시작해 확장하세요.

선택한 계층의 레플리카별 리소스와 시작 레플리카 수를 적용하세요. 나중에 워크로드가 그 시작점을 넘어서면 SmithDB 컴퓨팅을 수평으로 확장할 수 있습니다.

!!! note

    SmithDB 쿼리, 수집, 컴팩션 워커 HPA는 기본으로 활성화됩니다. Kubernetes Metrics Server나 다른 `metrics.k8s.io` 제공자가 필요합니다. `kubectl get --raw /apis/metrics.k8s.io/v1beta1`로 사용할 수 있는지 확인하세요.

### 대신 KEDA로 확장하기

!!! note

    SmithDB 컴팩션 워커의 KEDA 확장에는 Helm 차트 `0.17.0` 이상이 필요합니다.

SmithDB 컴팩션 워커는 CPU 기반 HPA 대신 [KEDA](https://keda.sh/)를 통해 큐 깊이에 따라 확장할 수 있습니다. CPU보다 큐 깊이가 먼저 올라가는 급증형 컴팩션 백로그에 적합합니다. LangSmith는 자체 큐에도 같은 KEDA 설치를 사용합니다. 설치와 구성은 [LangSmith 큐를 위한 KEDA 오토스케일링](https://docs.langchain.com/langsmith/self-host-scale#keda-autoscaling-for-langsmith-queues)을 참고하세요.

컴팩션 워커에 KEDA 스케일러를 활성화합니다.

```yaml
smithdb:
  compactionWorker:
    autoscaling:
      hpa:
        enabled: false
      keda:
        enabled: true
```

한 구성 요소에는 HPA와 KEDA 중 하나만 사용하고 둘 다 사용하지 마세요.

## 기준 계층

클러스터 모드에서 각 계층은 구성 요소마다 레플리카별 리소스를 설정합니다.

| 구성 요소 | Small<br />수집 10 / 쿼리 10 QPS | Medium<br />수집 100 / 쿼리 40 QPS | Large<br />수집 1000 / 쿼리 100 QPS |
| --- | --- | --- | --- |
| 수집 | 레플리카 1개<br />4 CPU<br />메모리 8 Gi<br />캐시 100 Gi | 레플리카 1개<br />16 CPU<br />메모리 32 Gi<br />캐시 100 Gi | 레플리카 2개<br />56 CPU<br />메모리 150 Gi<br />캐시 1000 Gi |
| 쿼리 | 레플리카 1개<br />4 CPU<br />메모리 8 Gi<br />캐시 200 Gi | 레플리카 1개<br />28 CPU<br />메모리 48 Gi<br />캐시 200 Gi | 레플리카 4개<br />28 CPU<br />메모리 50 Gi<br />캐시 1000 Gi |
| 컴팩션 | 레플리카 1개<br />2 CPU<br />메모리 4 Gi | 레플리카 1개<br />4 CPU<br />메모리 8 Gi | 레플리카 1개<br />8 CPU<br />메모리 16 Gi |
| 컴팩션 워커 | 레플리카 1개<br />8 CPU<br />메모리 16 Gi<br />캐시 100 Gi | 레플리카 1개<br />16 CPU<br />메모리 32 Gi<br />캐시 100 Gi | 레플리카 4개<br />28 CPU<br />메모리 50 Gi<br />캐시 300 Gi |
| 클러스터 관리자 | 레플리카 1개<br />250m CPU<br />메모리 256 Mi | 레플리카 1개<br />250m CPU<br />메모리 256 Mi | 레플리카 1개<br />2 CPU<br />메모리 2 Gi |

### 통합 계층 {#unified-tiers}

통합 모드에서는 `smithdb.resourceTier`가 SmithDB 파드의 크기를 정합니다.

| 구성 요소 | Small | Medium | Large |
| --- | --- | --- | --- |
| 통합 | 레플리카 1개<br />4 CPU<br />메모리 16 Gi<br />캐시 100 Gi | 레플리카 1개<br />16 CPU<br />메모리 64 Gi<br />캐시 300 Gi | 레플리카 1개<br />32 CPU<br />메모리 128 Gi<br />캐시 1000 Gi |

계층의 CPU와 메모리를 재정의하려면 `smithdb.unified.deployment.resources`를 설정하세요. 워크로드가 large 계층을 넘어서면 클러스터 모드로 전환하세요.

## Helm으로 리소스 구성하기

차트의 기본값은 `small`입니다. `small`, `medium`, `large` 중에서 선택하세요.

```yaml
smithdb:
  resourceTier: medium
```

LangSmith 0.17에서는 계층의 캐시 크기가 생성된 클레임의 용량이 됩니다. 0.16에서는 `ephemeral-storage` 요청과 한도이며, 생성된 `emptyDir`의 크기도 정합니다. 레플리카 수와 오토스케일링은 따로 구성합니다.

구성 요소에 `resources` 블록을 명시하면 계층의 CPU와 메모리를 대체합니다. 0.17에서는 캐시 크기가 바뀌지 않으므로, 이를 바꾸려면 다른 계층을 고르거나 `deployment.volumes`를 재정의하세요. 로컬 SSD 값은 [캐시 스토리지](https://docs.langchain.com/langsmith/self-host-smithdb-infrastructure#cache-storage)를 참고하세요.

현재 값과 차트 세부 정보는 [SmithDB 리소스 계층](https://github.com/langchain-ai/helm/tree/main/charts/langsmith#smithdb-resource-tiers)을 참고하세요.

??? note "명시적 리소스 구성 예시"

    이 예시는 쿼리 구성 요소를 medium 계층 크기로 재정의합니다.

    === "LangSmith 0.17"

        캐시 클레임은 계층 크기로 유지됩니다. 이 값은 노드 스토리지를 요청하지 않습니다.

        ```yaml
        smithdb:
          resourceTier: medium
          query:
            deployment:
              resources:
                requests:
                  cpu: "28"
                  memory: "48Gi"
                limits:
                  cpu: "28"
                  memory: "48Gi"
        ```

    === "LangSmith 0.16"

        스토리지 한도는 기본 `emptyDir`의 크기도 정합니다.

        ```yaml
        smithdb:
          resourceTier: medium
          query:
            deployment:
              resources:
                requests:
                  cpu: "28"
                  memory: "48Gi"
                  ephemeral-storage: "200Gi"
                limits:
                  cpu: "28"
                  memory: "48Gi"
                  ephemeral-storage: "200Gi"
        ```

## 메타스토어 용량

기준 계층은 SmithDB Kubernetes 워크로드만 다루며 PostgreSQL 메타스토어는 포함하지 않습니다. 전용 메타스토어에는 다음 시작점을 사용하세요.

| 계층 | vCPU | 메모리 |
| --- | --- | --- |
| Small | 2 | 16 GiB |
| Medium | 4 | 32 GiB |
| Large | 8 | 64 GiB |

제공자가 지원하는 PostgreSQL 인스턴스 형태 중 가장 가까운 것을 고르고, 롤아웃하는 동안 데이터베이스 리소스 사용량과 트랜잭션 지연 시간을 모니터링하세요.
