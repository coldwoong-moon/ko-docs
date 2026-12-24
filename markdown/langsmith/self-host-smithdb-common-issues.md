<!-- 원문: https://docs.langchain.com/langsmith/self-host-smithdb-common-issues | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 일반적인 SmithDB 문제 진단하기

셀프 호스팅 LangSmith의 프로덕션 환경에서 가장 자주 발생하는 SmithDB 문제의 원인을 찾는 방법과 변경할 사항을 설명합니다.

이 페이지를 사용해 문제의 원인과 변경할 사항을 찾으세요. 구성 요소와 용어는 [SmithDB 아키텍처](self-host-smithdb-architecture.md)를 참고하세요.

## 증상에서 시작하기

사용자가 문제를 보고하면 표에서 증상을 찾으세요. 그런 다음 링크된 문제로 이동하세요.

| 증상 | 문제 |
|---|---|
| SDK가 트레이스를 보낸 뒤 트레이스가 늦게 나타납니다. | [LangSmith 수집이 뒤처짐](#langsmith-ingestion-falls-behind) |
| UI나 API의 트레이스 읽기가 느리거나 실패합니다. | [컴팩션이 뒤처지고 쿼리가 느려짐](#compaction-falls-behind-and-queries-get-slow) 또는 [한 종류의 쿼리 부하가 다른 쿼리를 느리게 함](#one-kind-of-query-load-slows-down-other-queries) |
| 프로젝트 페이지와 대시보드가 느리게 로드됩니다. | [한 종류의 쿼리 부하가 다른 쿼리를 느리게 함](#one-kind-of-query-load-slows-down-other-queries) |
| 피드백이 없거나 늦게 나타납니다. | [한 종류의 쿼리 부하가 다른 쿼리를 느리게 함](#one-kind-of-query-load-slows-down-other-queries) |
| 자동화 규칙이나 온라인 평가자가 실행될 때 쿼리가 느려집니다. | [한 종류의 쿼리 부하가 다른 쿼리를 느리게 함](#one-kind-of-query-load-slows-down-other-queries) |
| 새 트레이스가 늦게 나타나고 동시에 페이지가 느리게 로드됩니다. | [메타스토어 용량이 부족해짐](#the-metastore-runs-out-of-capacity) |

## LangSmith 수집이 뒤처짐

LangSmith는 수집 큐 워커가 새 실행을 SmithDB에 쓸 때까지 각 실행을 Redis에 보관합니다. 수집이 따라가지 못하면 Redis의 큐가 늘어나고 사용자는 실행을 늦게 보게 됩니다. LangSmith는 `config.settings.redisRunsExpirySeconds`로 설정한 시간(기본값 6시간)이 지나면 Redis의 실행 데이터를 삭제합니다. 재시도는 이 시간을 연장하지 않습니다. 큐가 너무 오래되거나 Redis가 가득 차면 LangSmith는 실행을 잃습니다.

### 백로그의 원인 찾기

| 나타나는 현상 | 원인 |
|---|---|
| 수집 백로그가 점점 오래되지만 SmithDB 쓰기는 느리지 않고 실패하지도 않습니다. | 수집 큐 워커가 충분하지 않습니다. |
| SmithDB 쓰기가 느리거나 LangSmith가 쓰기를 재시도합니다. | 쓰기가 느리거나 실패합니다. [SmithDB 쓰기가 실패하거나 느림](#writes-to-smithdb-fail-or-are-slow)을 참고하세요. |
| Redis 메모리가 한도에 가깝거나 Redis가 키를 제거합니다. | 백로그에 비해 Redis가 너무 작습니다. |

### 백로그 줄이기

- **큐 길이를 기준으로 수집 큐 워커를 확장하세요.** 워커는 대부분 네트워크를 기다리므로 큐가 늘어나는 동안에도 CPU는 낮게 유지됩니다. CPU를 사용하는 오토스케일러는 워커를 추가하지 않습니다. 큐 길이를 기준으로 확장하는 [수집 큐용 KEDA](self-host-scale.md#keda-autoscaling-for-langsmith-queues)를 활성화하세요. NetworkPolicy가 네임스페이스의 트래픽을 제한한다면 KEDA가 여전히 큐 길이를 읽을 수 있는지 확인하세요. 읽을 수 없으면 KEDA는 워커를 확장하지 않으며 오류도 표시하지 않습니다.
- **최대 부하에서 최대 복제본 수를 정하세요.** 차트의 기본 최댓값은 출발점일 뿐 고객의 부하에 맞는 값이 아닙니다. 각 워커는 Redis에 연결을 열기 때문에 최댓값을 조금씩 늘리면서 가장 바쁜 Redis 샤드의 CPU를 모니터링하세요.
- **백로그에 맞게 Redis 크기를 정하세요.** 쓰기가 느린 동안을 포함해, Redis는 워커가 쓸 때까지 대기 중인 모든 실행을 보관해야 합니다. 메모리가 한도에 가까워지거나 키를 제거하면 메모리를 늘리세요.

## SmithDB 쓰기가 실패하거나 느림

SmithDB 수집은 실행을 세그먼트로 객체 스토리지에 쓰고 각 세그먼트의 메타데이터를 메타스토어에 기록합니다. 쓰기는 두 단계가 모두 성공해야 영속됩니다. 쓰기가 실패하면 LangSmith가 Redis에서 다시 시도하고 수집 백로그가 늘어납니다.

| 나타나는 현상 | 원인 |
|---|---|
| 클라우드 제공자가 버킷에서 오류나 높은 지연 시간을 표시합니다. | 객체 스토리지가 쓰기를 거부하거나 느립니다. 버킷, 접근 권한, 버킷까지의 네트워크를 살펴보세요. SmithDB가 버킷에 접근할 수 없다면 [지원 인프라](self-host-smithdb-troubleshooting.md#supporting-infrastructure)를 참고하세요. |
| 메타스토어가 바쁘거나 연결 한도에 가깝습니다. | 메타스토어가 느립니다. [메타스토어 용량이 부족해짐](#the-metastore-runs-out-of-capacity)을 참고하세요. |
| 수집 파드의 CPU가 스로틀링됩니다. | 부하에 비해 수집 파드가 너무 작습니다. 복제본을 추가하거나 더 큰 [계층](self-host-smithdb-scale.md#baseline-tiers)을 선택하세요. |
| 수집 파드가 다시 시작됩니다. | 파드가 다시 시작되면 파드가 보유한 요청이 실패합니다. [SmithDB 파드가 정상이 아님](#smithdb-pods-are-not-healthy)을 참고하세요. |
| 수집 큐 로그에 `Unavailable` 오류가 표시됩니다. | 수집 큐가 SmithDB에 연결할 수 없습니다. 프록시나 서비스 메시가 연결을 차단합니다. [지원 인프라](self-host-smithdb-troubleshooting.md#supporting-infrastructure)를 참고하세요. |

## 메타스토어 용량이 부족해짐

메타스토어는 SmithDB의 PostgreSQL 데이터베이스입니다. SmithDB는 쓰는 각 세그먼트의 메타데이터를 메타스토어에 기록합니다. 메타스토어는 컴팩션이 새 피드백을 옮길 때까지 이를 보관하기도 합니다. 메타스토어가 느리면 수집, 쿼리, 컴팩션이 동시에 느려집니다. 남은 연결이나 스토리지가 없으면 쓰기가 실패합니다.

| 나타나는 현상 | 원인 |
|---|---|
| 연결 수가 `max_connections`에 가깝습니다. | 각 SmithDB 파드는 자체 연결 풀을 가지므로 복제본이 많을수록 더 많은 연결을 사용합니다. `max_connections`를 늘리거나 연결 풀러를 추가하세요. |
| CPU가 계속 높습니다. | 데이터베이스 모니터링에서 느린 쿼리를 찾으세요. 그런 다음 인스턴스를 확장하세요. |
| 스토리지가 거의 가득 찼습니다. | Aurora나 AlloyDB처럼 스토리지가 자동으로 늘어나는 경우가 아니라면 스토리지를 늘리세요. |

메타스토어의 크기를 정하려면 [메타스토어 용량](self-host-smithdb-scale.md#metastore-capacity)을 참고하세요.

## 컴팩션이 뒤처지고 쿼리가 느려짐

SmithDB 수집은 작은 세그먼트를 많이 씁니다. 컴팩션은 이를 더 적고 큰 세그먼트로 병합합니다. 컴팩션이 뒤처지면 각 쿼리가 더 많은 세그먼트를 열어야 합니다. 그러면 쿼리가 느려지거나, 타임아웃되거나, SmithDB가 쿼리를 거부합니다.

### 컴팩션이 늦어지는 원인 찾기

| 나타나는 현상 | 원인 |
|---|---|
| 컴팩션 백로그가 늘어나고 컴팩션 워커가 최대 복제본 수에 도달했습니다. | 컴팩션 워커가 충분하지 않습니다. |
| 컴팩션 작업이 큐에서 몇 시간씩 대기하지만 컴팩션 워커는 최대 복제본 수에 도달하지 않았습니다. | 큰 작업이 여유 용량이 충분한 워커를 기다립니다. 오토스케일러는 CPU를 기준으로 확장하므로 이러한 작업을 위해 워커를 추가하지 않습니다. 워커에 더 많은 메모리를 할당하거나 [대기 중인 작업을 기준으로 확장](self-host-smithdb-scale.md#scale-with-keda-instead)하세요. |
| 컴팩션 워커가 OOM으로 종료됩니다. | 워커 메모리에 비해 작업이 너무 큽니다. 워커에 더 많은 메모리를 할당하세요. |
| 컴팩션 작업이 대기하지만 실행 중인 컴팩션 워커 파드가 없거나 파드가 다시 시작됩니다. | 워커가 실행되지 않거나 컴팩션 스케줄러에 연결할 수 없습니다. 워커 파드와 스케줄러 파드를 살펴보세요. [SmithDB 파드가 정상이 아님](#smithdb-pods-are-not-healthy)을 참고하세요. |
| 한 종류의 컴팩션 작업이 계속 실패하지만 워커가 OOM으로 종료되지는 않습니다. | 작업이 모든 워커의 용량보다 큰 경우가 많으며, 이때 SmithDB는 작업을 실행하지 않고 실패로 처리합니다. 그러면 컴팩션 서비스가 `Compaction job exceeds polling worker maximum capacity`를 기록합니다. 워커에 더 많은 메모리를 할당하세요. 이 로그 줄을 찾을 수 없다면 컴팩션 워커 로그에서 `Job failed`를 검색하고 해당 로그 줄을 [지원 포털](https://support.langchain.com/)을 통해 LangChain에 보내세요. |

### 쿼리가 느리거나 실패하는 원인 찾기

쿼리는 다른 이유로도 느려지거나 실패할 수 있습니다. 컴팩션을 확장하기 전에 다음 신호를 비교하세요.

| 나타나는 현상 | 원인 |
|---|---|
| 컴팩션 백로그가 높습니다. | 컴팩션이 늦어지고 있습니다. [컴팩션이 따라가도록 돕기](#help-compaction-keep-up)를 참고하세요. |
| 컴팩션이 따라가고 있는데도 쿼리 파드가 OOM으로 종료되거나 쿼리가 타임아웃 또는 거부됩니다. | 쿼리 파드의 메모리가 충분하지 않습니다. [한 종류의 쿼리 부하가 다른 쿼리를 느리게 함](#one-kind-of-query-load-slows-down-other-queries)을 참고하세요. |
| 클라우드 제공자가 버킷에서 높은 지연 시간을 표시합니다. | 객체 스토리지 또는 그까지의 네트워크가 느립니다. |
| 쿼리 파드가 다시 시작됩니다. | 파드가 다시 시작되면 파드가 보유한 요청이 실패합니다. [SmithDB 파드가 정상이 아님](#smithdb-pods-are-not-healthy)을 참고하세요. |
| 위의 어느 것에도 해당하지 않습니다. | [지원 포털](https://support.langchain.com/)을 통해 LangChain에 문의하세요. |

### 컴팩션이 따라가도록 돕기

- **컴팩션 워커를 추가하세요.** 기본적으로 오토스케일러는 대기 중인 작업이 아니라 CPU를 기준으로 컴팩션 워커를 확장합니다. 대기 중인 작업을 기준으로 확장하려면 [대신 KEDA로 확장하기](self-host-smithdb-scale.md#scale-with-keda-instead)를 참고하세요. 워커가 최대 복제본 수에 도달했다면 최댓값을 늘리세요.
- 컴팩션 워커가 OOM으로 종료되거나 큰 작업이 큐에서 몇 시간씩 대기한다면 **컴팩션 워커에 더 많은 메모리를 할당하세요**. 워커 용량은 파드 메모리 한도의 80%이므로 메모리가 많을수록 더 큰 작업을 실행할 수 있습니다. 더 큰 [계층](self-host-smithdb-scale.md#baseline-tiers)을 선택하거나 컴팩션 워커의 리소스를 설정하세요.
- **쿼리의 시간 범위를 제한하세요.** 시작 시간 없이 쿼리하는 스크립트와 API 클라이언트는 SmithDB가 모든 날짜의 데이터를 읽게 합니다.
- **시간 기반 트레이스 ID를 사용하세요.** 애플리케이션이 자체 실행 ID나 트레이스 ID를 설정한다면 UUIDv7 값을 사용하세요. SmithDB는 ID에 담긴 시간을 사용해 트레이스의 데이터를 찾습니다. UUIDv4 같은 무작위 ID를 사용하면 쿼리와 삭제가 훨씬 더 많은 데이터를 읽습니다.

## 한 종류의 쿼리 부하가 다른 쿼리를 느리게 함

클러스터 모드에서는 기본적으로 `query` 풀이 모든 SmithDB 읽기를 처리합니다. 큰 프로젝트의 실행 통계처럼 한 종류의 무거운 부하가 다른 모든 쿼리를 느리게 할 수 있습니다. [전용 쿼리 서비스](self-host-smithdb-scale.md#dedicated-query-services)는 한 종류의 부하를 자체 파드로 옮기므로 크기 조정과 확장을 따로 할 수 있습니다.

large [계층](self-host-smithdb-scale.md#baseline-tiers) 같은 대규모 배포에서는 전용 쿼리 서비스를 활성화하세요. 각 서비스에는 쿼리 계층의 리소스를 갖춘 자체 복제본이 필요합니다.

더 작은 배포에서는 다음 표의 신호가 나타날 때 해당 서비스를 활성화하세요.

| 서비스 | 활성화할 시점 |
|---|---|
| 통계 쿼리 | 프로젝트 페이지와 대시보드가 느리게 로드되고 동시에 다른 쿼리도 느려집니다. 사용자가 실행이 많거나 시간 범위가 긴 프로젝트를 열 때 쿼리 파드가 OOM으로 종료되거나 쿼리가 실패합니다. |
| 변경(mutation) | 쿼리 파드에 부하가 걸린 동안 피드백과 실행 삭제가 실패하거나 늦어집니다. 수집 큐 로그에 코드가 `Unavailable`인 `IngestFeedback` 오류가 표시됩니다. 이 서비스가 없으면 피드백 쓰기와 삭제가 쿼리 파드에서 실행됩니다. 해당 파드가 다시 시작되면 피드백 쓰기도 실패합니다. |
| 실행 규칙 | 자동화 규칙이나 온라인 평가자가 많고, 규칙이 실행될 때 쿼리 지연 시간이 늘어납니다. 타임아웃된 규칙 쿼리는 다시 시도되어 SmithDB와 LangSmith PostgreSQL 데이터베이스에 부하를 더합니다. |

쿼리 파드는 CPU가 낮은 상태에서 메모리를 모두 사용하는 경우가 많습니다. 이 경우 CPU를 사용하는 오토스케일러는 복제본을 추가하지 않습니다. 평상시 부하를 감당하는 최소 복제본 수를 설정하거나 파드에 더 많은 메모리를 할당하세요.

## SmithDB 파드가 정상이 아님

SmithDB 파드가 다시 시작되면 진행 중이던 쓰기, 쿼리, 컴팩션 작업이 중단됩니다. 사용 가능한 파드가 없는 구성 요소는 메트릭을 보내지 않으므로, 그 메트릭으로 드러나는 문제가 숨겨진 상태로 남습니다.

`kubectl describe pod <pod>`를 실행하고 `kubectl logs -p <pod>`로 이전 컨테이너의 로그를 읽으세요. 그런 다음 이 표와 비교하세요.

| 나타나는 현상 | 원인 |
|---|---|
| `Last State`가 `OOMKilled`입니다. | 부하에 비해 메모리 한도가 너무 낮습니다. 해당 구성 요소의 메모리를 늘리거나 더 큰 [계층](self-host-smithdb-scale.md#baseline-tiers)을 선택하세요. [파드의 메모리 사용량](https://docs.langchain.com/langsmith/self-host-smithdb-metrics#pod-resources)을 한도와 비교하세요. |
| 파드가 `Pending` 상태로 남아 있습니다. | Kubernetes가 파드를 스케줄링할 수 없습니다. CPU, 메모리, 스토리지 요청이 노드에 맞지 않습니다. |
| 파드가 실행되지만 준비 상태 프로브가 실패합니다. | SmithDB 프로세스가 제시간에 상태 확인에 응답하지 않습니다. 상태 확인은 프로세스가 응답하는지만 검사합니다. 파드의 로그를 읽고 CPU와 메모리 사용량을 살펴보세요. |
| 파드가 이미지를 가져올 수 없습니다. | 클러스터가 이미지 레지스트리에 연결할 수 없거나 접근 권한이 없습니다. |
| 파드가 시작할 때 크래시되고, 로그에 메타스토어 연결 거부나 객체 스토리지 접근 거부가 표시됩니다. | 지원 인프라에 대한 연결이 실패합니다. [지원 인프라](self-host-smithdb-troubleshooting.md#supporting-infrastructure)를 참고하세요. |
| SmithDB가 `backtrace` 필드가 있는 줄이나 `thread panicked`가 포함된 줄을 기록합니다. | 패닉, 즉 SmithDB 내부 결함입니다. 해당 로그 줄을 [지원 포털](https://support.langchain.com/)을 통해 LangChain에 보내세요. |

## 함께 보기

- [권장 SmithDB 알림](https://docs.langchain.com/langsmith/self-host-smithdb-alerts)
- [필수 SmithDB 메트릭](https://docs.langchain.com/langsmith/self-host-smithdb-metrics)
- [SmithDB가 데이터를 처리하는 방식](self-host-smithdb-data-paths.md)
- [확장을 위한 SmithDB 구성하기](self-host-smithdb-scale.md)
- [SmithDB 문제 해결하기](self-host-smithdb-troubleshooting.md)
