<!-- 원문: https://www.postgresql.org/docs/19/when-can-parallel-query-be-used.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 15.2. 병렬 쿼리는 언제 사용할 수 있을까? {#WHEN-CAN-PARALLEL-QUERY-BE-USED}

쿼리 플래너가 어떤 상황에서도 병렬 쿼리 플랜을 생성하지 않게 만들 수 있는 여러 설정이 있습니다. 병렬 쿼리 플랜이 하나라도 생성되려면 다음 설정을 표시된 대로 구성해야 합니다.

-   [max_parallel_workers_per_gather](runtime-config-resource.md#GUC-MAX-PARALLEL-WORKERS-PER-GATHER)를 0보다 큰 값으로 설정해야 합니다. 이는 `max_parallel_workers_per_gather`로 구성한 수보다 많은 워커를 사용하지 않아야 한다는 더 일반적인 원칙의 특수한 경우입니다.

또한 시스템이 단일 사용자 모드로 실행되고 있지 않아야 합니다. 이 상황에서는 전체 데이터베이스 시스템이 단일 프로세스로 실행되므로 백그라운드 워커를 사용할 수 없습니다.

일반적으로 병렬 쿼리 플랜을 생성할 수 있는 경우에도, 다음 가운데 하나라도 해당하면 플래너는 주어진 쿼리에 대해 병렬 쿼리 플랜을 생성하지 않습니다.

-   쿼리가 데이터를 쓰거나 데이터베이스 행을 잠급니다. 쿼리의 최상위 수준이나 CTE 안에 데이터를 수정하는 연산이 있으면 그 쿼리에 대한 병렬 플랜은 생성되지 않습니다. 예외로, 새 테이블을 만들고 채우는 다음 명령은 쿼리의 기반 `SELECT` 부분에 병렬 플랜을 사용할 수 있습니다.

    -   `CREATE TABLE ... AS`

    -   `SELECT INTO`

    -   `CREATE MATERIALIZED VIEW`

    -   `REFRESH MATERIALIZED VIEW`

-   쿼리가 실행 중에 일시 중단될 수 있습니다. 시스템이 부분 실행이나 증분 실행이 일어날 수 있다고 생각하는 모든 상황에서는 병렬 플랜이 생성되지 않습니다. 예를 들어 [DECLARE CURSOR](sql-declare.md)를 사용하여 만든 커서는 병렬 플랜을 절대 사용하지 않습니다. 마찬가지로 `FOR x IN query LOOP .. END LOOP` 형식의 PL/pgSQL 루프도 병렬 플랜을 절대 사용하지 않습니다. 병렬 쿼리 시스템은 병렬 쿼리가 활성화되어 있는 동안 루프의 코드를 실행하는 것이 안전한지 확인할 수 없기 때문입니다.

-   쿼리가 `PARALLEL UNSAFE`로 표시된 함수를 사용합니다. 대부분의 시스템 정의 함수는 `PARALLEL SAFE`이지만, 사용자 정의 함수는 기본적으로 `PARALLEL UNSAFE`로 표시됩니다. [15.4절](parallel-safety.md)의 설명을 참고하세요.

-   쿼리가 이미 병렬인 다른 쿼리 안에서 실행되고 있습니다. 예를 들어 병렬 쿼리가 호출한 함수가 스스로 SQL 쿼리를 실행하면, 그 쿼리는 병렬 플랜을 절대 사용하지 않습니다. 이는 현재 구현의 한계이지만, 단일 쿼리가 매우 많은 수의 프로세스를 사용하게 될 수 있으므로 이 한계를 제거하는 것이 바람직하지 않을 수도 있습니다.

특정 쿼리에 대해 병렬 쿼리 플랜이 생성되더라도, 실행 시점에 그 플랜을 병렬로 실행할 수 없는 상황이 여러 가지 있습니다. 이런 일이 발생하면 리더는 거의 `Gather` 노드가 없는 것처럼 `Gather` 노드 아래의 플랜 부분을 전적으로 혼자 실행합니다. 다음 조건 가운데 하나라도 충족되면 이런 일이 발생합니다.

-   백그라운드 워커의 총수가 [max_worker_processes](runtime-config-resource.md#GUC-MAX-WORKER-PROCESSES)를 초과할 수 없다는 제한 때문에 백그라운드 워커를 얻을 수 없습니다.

-   병렬 쿼리를 위해 시작된 백그라운드 워커의 총수가 [max_parallel_workers](runtime-config-resource.md#GUC-MAX-PARALLEL-WORKERS)를 초과할 수 없다는 제한 때문에 백그라운드 워커를 얻을 수 없습니다.

-   클라이언트가 0이 아닌 가져오기 개수로 Execute 메시지를 보냅니다. [확장 쿼리 프로토콜](https://www.postgresql.org/docs/19/protocol-flow.html#PROTOCOL-FLOW-EXT-QUERY)의 설명을 참고하세요. [libpq](https://www.postgresql.org/docs/19/libpq.html)는 현재 그런 메시지를 보내는 방법을 제공하지 않으므로, 이는 libpq에 의존하지 않는 클라이언트를 사용할 때만 발생할 수 있습니다. 이런 일이 자주 발생하면, 직렬로 실행될 때 최적이 아닐 수 있는 쿼리 플랜이 생성되지 않도록, 발생할 가능성이 높은 세션에서 [max_parallel_workers_per_gather](runtime-config-resource.md#GUC-MAX-PARALLEL-WORKERS-PER-GATHER)를 0으로 설정하는 것이 좋을 수 있습니다.
