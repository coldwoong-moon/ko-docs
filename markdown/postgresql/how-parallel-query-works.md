<!-- 원문: https://www.postgresql.org/docs/19/how-parallel-query-works.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 15.1. 병렬 쿼리의 작동 방식 {#HOW-PARALLEL-QUERY-WORKS}

최적화기가 특정 쿼리에 병렬 쿼리가 가장 빠른 실행 전략이라고 판단하면 *Gather*나 *Gather Merge* 노드가 포함된 쿼리 플랜을 만듭니다. 간단한 예는 다음과 같습니다.

```text
EXPLAIN SELECT * FROM pgbench_accounts WHERE filler LIKE '%x%';
                                     QUERY PLAN
-------------------------------------------------------------------​------------------
 Gather  (cost=1000.00..217018.43 rows=1 width=97)
   Workers Planned: 2
   ->  Parallel Seq Scan on pgbench_accounts  (cost=0.00..216018.33 rows=1 width=97)
         Filter: (filler ~~ '%x%'::text)
(4 rows)
```

모든 경우에 `Gather`나 `Gather Merge` 노드에는 정확히 하나의 자식 플랜이 있으며, 이것이 병렬로 실행될 플랜 부분입니다. `Gather`나 `Gather Merge` 노드가 플랜 트리의 맨 위에 있으면 전체 쿼리가 병렬로 실행됩니다. 플랜 트리의 다른 곳에 있으면 그 아래의 플랜 부분만 병렬로 실행됩니다. 위의 예제에서 쿼리는 테이블 하나에만 접근하므로 `Gather` 노드 자체를 제외하면 플랜 노드가 하나뿐입니다. 그 플랜 노드는 `Gather` 노드의 자식이므로 병렬로 실행됩니다.

[EXPLAIN을 사용](using-explain.md)하면 플래너가 선택한 워커 수를 볼 수 있습니다. 쿼리 실행 중에 `Gather` 노드에 도달하면, 사용자의 세션을 구현하는 프로세스가 플래너가 선택한 워커 수와 같은 수의 [백그라운드 워커 프로세스](bgworker.md)를 요청합니다. 플래너가 사용을 고려하는 백그라운드 워커의 수는 최대 [max_parallel_workers_per_gather](runtime-config-resource.md#GUC-MAX-PARALLEL-WORKERS-PER-GATHER)로 제한됩니다. 한 번에 존재할 수 있는 백그라운드 워커의 총수는 [max_worker_processes](runtime-config-resource.md#GUC-MAX-WORKER-PROCESSES)와 [max_parallel_workers](runtime-config-resource.md#GUC-MAX-PARALLEL-WORKERS) 모두로 제한됩니다. 따라서 병렬 쿼리가 계획보다 적은 워커로 실행되거나 워커 없이 실행될 수도 있습니다. 최적의 플랜은 사용할 수 있는 워커의 수에 따라 달라질 수 있으므로 이로 인해 쿼리 성능이 나빠질 수 있습니다. 이런 일이 자주 발생하면 더 많은 워커가 동시에 실행될 수 있도록 `max_worker_processes`와 `max_parallel_workers`를 늘리거나, 플래너가 더 적은 워커를 요청하도록 `max_parallel_workers_per_gather`를 줄이는 것을 고려하세요.

주어진 병렬 쿼리에 대해 성공적으로 시작된 모든 백그라운드 워커 프로세스는 플랜의 병렬 부분을 실행합니다. 리더도 플랜의 그 부분을 실행하지만 추가 책임이 있습니다. 워커가 생성한 모든 튜플을 읽어야 합니다. 플랜의 병렬 부분이 적은 수의 튜플만 생성하면 리더는 추가 워커와 매우 비슷하게 동작하여 쿼리 실행 속도를 높이는 경우가 많습니다. 반대로 플랜의 병렬 부분이 많은 수의 튜플을 생성하면, 리더는 워커가 생성한 튜플을 읽고 `Gather` 노드나 `Gather Merge` 노드 수준 위의 플랜 노드에 필요한 추가 처리 단계를 수행하는 데 거의 전적으로 매달릴 수 있습니다. 이런 경우 리더는 플랜의 병렬 부분을 실행하는 작업을 거의 하지 않습니다.

플랜의 병렬 부분 맨 위에 있는 노드가 `Gather`가 아니라 `Gather Merge`이면, 플랜의 병렬 부분을 실행하는 각 프로세스가 정렬된 순서로 튜플을 생성하고 있으며 리더가 순서를 보존하는 병합을 수행하고 있음을 나타냅니다. 반면 `Gather`는 편리한 순서대로 워커에서 튜플을 읽으므로, 존재했을 수 있는 정렬 순서가 사라집니다.
