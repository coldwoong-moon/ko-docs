<!-- 원문: https://www.postgresql.org/docs/19/sql-vacuum.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# VACUUM {#SQL-VACUUM}

VACUUM: 데이터베이스의 불필요한 데이터를 회수하고 선택적으로 분석합니다

## 개요

```text
VACUUM [ ( option [, ...] ) ] [ table_and_columns [, ...] ]

where option can be one of:

    FREEZE [ boolean ]
    VERBOSE [ boolean ]
    ANALYZE [ boolean ]
    DISABLE_PAGE_SKIPPING [ boolean ]
    SKIP_LOCKED [ boolean ]
    INDEX_CLEANUP { AUTO | ON | OFF }
    PROCESS_MAIN [ boolean ]
    PROCESS_TOAST [ boolean ]
    TRUNCATE [ boolean ]
    PARALLEL integer
    SKIP_DATABASE_STATS [ boolean ]
    ONLY_DATABASE_STATS [ boolean ]
    BUFFER_USAGE_LIMIT size
    FULL [ boolean ]

and table_and_columns is:

    [ ONLY ] table_name [ * ] [ ( column_name [, ...] ) ]
```

## 설명

`VACUUM`은 죽은 튜플이 차지하는 저장소를 회수합니다. 일반적인 PostgreSQL 작동에서 삭제되거나 갱신으로 쓸모없게 된 튜플은 테이블에서 물리적으로 제거되지 않으며, `VACUUM`을 수행할 때까지 계속 존재합니다. 따라서 특히 자주 갱신되는 테이블에서는 주기적으로 `VACUUM`을 수행해야 합니다.

`table_and_columns` 목록이 없으면 `VACUUM`은 현재 데이터베이스에서 현재 사용자가 vacuum할 권한이 있는 모든 테이블과 구체화된 뷰를 처리합니다. 목록이 있으면 `VACUUM`은 그 테이블만 처리합니다.

`VACUUM ANALYZE`는 선택된 각 테이블에 `VACUUM`을 수행한 다음 `ANALYZE`를 수행합니다. 이는 일상적인 유지 관리 스크립트에 편리한 조합 형식입니다. 처리에 관한 자세한 내용은 [ANALYZE](sql-analyze.md)를 참고하세요.

일반 `VACUUM`(`FULL` 없이)은 단순히 공간을 회수하여 재사용할 수 있게 합니다. 이 형식의 명령은 배타적 잠금을 얻지 않으므로 테이블의 일반적인 읽기 및 쓰기와 병렬로 작동할 수 있습니다. 하지만 추가 공간은 (대부분의 경우) 운영 체제에 반환되지 않으며, 같은 테이블 안에서 재사용할 수 있도록 유지될 뿐입니다. 또한 인덱스를 처리하기 위해 여러 CPU를 활용할 수 있습니다. 이 기능을 [병렬 vacuum](routine-vacuuming.md#PARALLEL-VACUUM)이라고 합니다. 이 기능을 비활성화하려면 `PARALLEL` 옵션을 사용하고 병렬 워커를 0으로 지정하면 됩니다. `VACUUM FULL`은 테이블의 전체 내용을 추가 공간 없이 새 디스크 파일에 다시 써서 사용하지 않는 공간을 운영 체제에 반환할 수 있게 합니다. 이 형식은 훨씬 느리며, 처리되는 동안 각 테이블에 `ACCESS EXCLUSIVE` 잠금이 필요합니다.

## 매개변수

`FREEZE`
:   튜플의 공격적인 "동결"을 선택합니다. `FREEZE`를 지정하는 것은 [vacuum_freeze_min_age](runtime-config-vacuum.md#GUC-VACUUM-FREEZE-MIN-AGE)와 [vacuum_freeze_table_age](runtime-config-vacuum.md#GUC-VACUUM-FREEZE-TABLE-AGE) 매개변수를 0으로 설정하고 `VACUUM`을 수행하는 것과 동등합니다. 테이블을 다시 쓸 때는 항상 공격적인 동결이 수행되므로, `FULL`을 지정하면 이 옵션은 불필요합니다.

`VERBOSE`
:   각 테이블에 대한 자세한 vacuum 활동 보고서를 `INFO` 수준으로 출력합니다.

`ANALYZE`
:   플래너가 쿼리를 실행하는 가장 효율적인 방법을 결정하는 데 사용하는 통계를 갱신합니다.

`DISABLE_PAGE_SKIPPING`
:   보통 `VACUUM`은 [가시성 맵](routine-vacuuming.md#VACUUM-FOR-VISIBILITY-MAP)을 기준으로 페이지를 건너뜁니다. 모든 튜플이 동결된 것으로 알려진 페이지는 항상 건너뛸 수 있으며, 모든 튜플이 모든 트랜잭션에 보이는 것으로 알려진 페이지는 공격적인 vacuum을 수행할 때를 제외하고 건너뛸 수 있습니다. 또한 공격적인 vacuum을 수행할 때를 제외하면, 다른 세션이 페이지 사용을 마치기를 기다리지 않기 위해 일부 페이지를 건너뛸 수 있습니다. 이 옵션은 모든 페이지 건너뛰기 동작을 비활성화하며, 가시성 맵의 내용이 의심스러울 때만 사용하기 위한 것입니다. 이는 데이터베이스 손상을 일으키는 하드웨어나 소프트웨어 문제가 있을 때만 발생해야 합니다.

`SKIP_LOCKED`
:   릴레이션에 대한 작업을 시작할 때 `VACUUM`이 충돌하는 잠금이 해제되기를 기다리지 않도록 지정합니다. 기다리지 않고 릴레이션을 즉시 잠글 수 없으면 그 릴레이션을 건너뜁니다. 이 옵션을 사용하더라도 릴레이션의 인덱스를 열 때 `VACUUM`이 여전히 차단될 수 있다는 점에 유의하세요. 또한 `VACUUM ANALYZE`는 파티션, 테이블 상속 자식, 일부 유형의 외부 테이블에서 샘플 행을 얻을 때 여전히 차단될 수 있습니다. 또한 `VACUUM`은 보통 지정한 파티션된 테이블의 모든 파티션을 처리하지만, 이 옵션을 사용하면 파티션된 테이블에 충돌하는 잠금이 있을 때 모든 파티션을 건너뜁니다.

`INDEX_CLEANUP`
:   보통 `VACUUM`은 테이블에 죽은 튜플이 매우 적으면 인덱스 vacuum을 건너뜁니다. 이런 경우 테이블의 모든 인덱스를 처리하는 비용이 죽은 인덱스 튜플을 제거하는 이점을 크게 초과할 것으로 예상되기 때문입니다. 이 옵션을 사용하면 죽은 튜플이 하나라도 있을 때 `VACUUM`이 인덱스를 처리하도록 강제할 수 있습니다. 기본값은 `AUTO`이며, `VACUUM`이 적절할 때 인덱스 vacuum을 건너뛸 수 있게 합니다. `INDEX_CLEANUP`을 `ON`으로 설정하면 `VACUUM`은 인덱스에서 모든 죽은 튜플을 보수적으로 제거합니다. 이는 이것이 표준 동작이었던 이전 PostgreSQL 릴리스와의 하위 호환성에 유용할 수 있습니다.

    테이블에 죽은 튜플이 많더라도 `VACUUM`이 *항상* 인덱스 vacuum을 건너뛰도록 강제하기 위해 `INDEX_CLEANUP`을 `OFF`로 설정할 수도 있습니다. 이는 임박한 트랜잭션 ID 순환([24.1.5절](routine-vacuuming.md#VACUUM-FOR-WRAPAROUND) 참고)을 피하기 위해 `VACUUM`을 가능한 한 빨리 실행해야 할 때 유용할 수 있습니다. 하지만 [vacuum_failsafe_age](runtime-config-vacuum.md#GUC-VACUUM-FAILSAFE-AGE)로 제어하는 순환 안전장치 메커니즘이 일반적으로 트랜잭션 ID 순환 실패를 피하기 위해 자동으로 작동하므로 이를 우선해야 합니다. 인덱스 정리를 정기적으로 수행하지 않으면 성능이 저하될 수 있습니다. 테이블이 수정됨에 따라 인덱스에 죽은 튜플이 쌓이고, 테이블 자체에도 인덱스 정리가 완료될 때까지 제거할 수 없는 죽은 줄 포인터가 쌓이기 때문입니다.

    이 옵션은 인덱스가 없는 테이블에는 효과가 없으며, `FULL` 옵션을 사용하면 무시됩니다. 트랜잭션 ID 순환 안전장치 메커니즘에도 영향을 주지 않습니다. 안전장치가 작동하면 `INDEX_CLEANUP`이 `ON`으로 설정되어 있더라도 인덱스 vacuum을 건너뜁니다.

`PROCESS_MAIN`
:   `VACUUM`이 주 릴레이션을 처리하려고 시도하도록 지정합니다. 이는 보통 원하는 동작이며 기본값입니다. 릴레이션에 대응하는 `TOAST` 테이블만 vacuum하면 될 때는 이 옵션을 false로 설정하는 것이 유용할 수 있습니다.

`PROCESS_TOAST`
:   각 릴레이션에 대응하는 `TOAST` 테이블이 존재하면 `VACUUM`이 이를 처리하려고 시도하도록 지정합니다. 이는 보통 원하는 동작이며 기본값입니다. 주 릴레이션만 vacuum하면 될 때는 이 옵션을 false로 설정하는 것이 유용할 수 있습니다. `FULL` 옵션을 사용할 때는 이 옵션이 필요합니다.

`TRUNCATE`
:   `VACUUM`이 테이블 끝에 있는 빈 페이지를 잘라내고, 잘라낸 페이지의 디스크 공간을 운영 체제에 반환할 수 있게 하려고 시도하도록 지정합니다. 이는 보통 원하는 동작이며, [vacuum_truncate](runtime-config-vacuum.md#GUC-VACUUM-TRUNCATE)가 false로 설정되어 있거나 vacuum할 테이블에 대해 `vacuum_truncate` 옵션이 false로 설정되어 있지 않은 한 기본값입니다. 이 옵션을 false로 설정하면 잘라내기에 필요한 테이블에 대한 `ACCESS EXCLUSIVE` 잠금을 피하는 데 유용할 수 있습니다. `FULL` 옵션을 사용하면 이 옵션은 무시됩니다.

`PARALLEL`
:   [병렬 vacuum](routine-vacuuming.md#PARALLEL-VACUUM)에 사용할 수 있는 병렬 워커의 최대 수를 지정합니다. 이는 [max_parallel_maintenance_workers](runtime-config-resource.md#GUC-MAX-PARALLEL-MAINTENANCE-WORKERS)로 추가로 제한됩니다. 이 옵션은 `FULL` 옵션과 함께 사용할 수 없습니다.

`SKIP_DATABASE_STATS`
:   `VACUUM`이 가장 오래된 동결되지 않은 XID에 관한 데이터베이스 전체 통계의 갱신을 건너뛰도록 지정합니다. 보통 `VACUUM`은 명령이 끝날 때 이 통계를 한 번 갱신합니다. 하지만 테이블이 매우 많은 데이터베이스에서는 시간이 걸릴 수 있으며, 가장 오래된 동결되지 않은 XID가 들어 있던 테이블이 vacuum한 테이블 가운데 있지 않으면 아무 성과가 없습니다. 또한 여러 `VACUUM` 명령을 병렬로 실행하면 한 번에 하나만 데이터베이스 전체 통계를 갱신할 수 있습니다. 따라서 애플리케이션이 일련의 많은 `VACUUM` 명령을 실행하려고 하면, 마지막 명령을 제외한 모든 명령에 이 옵션을 설정하거나, 모든 명령에 설정하고 나중에 `VACUUM (ONLY_DATABASE_STATS)`를 별도로 실행하는 것이 도움이 될 수 있습니다.

`ONLY_DATABASE_STATS`
:   `VACUUM`이 가장 오래된 동결되지 않은 XID에 관한 데이터베이스 전체 통계를 갱신하는 것 외에는 아무 일도 하지 않도록 지정합니다. 이 옵션을 지정하면 `table_and_columns` 목록은 비어 있어야 하며, `VERBOSE`를 제외한 다른 옵션을 활성화할 수 없습니다.

`BUFFER_USAGE_LIMIT`
:   `VACUUM`의 *버퍼 접근 전략* 링 버퍼 크기를 지정합니다. 이 크기는 이 전략의 일부로 재사용할 공유 버퍼의 수를 계산하는 데 사용됩니다. `0`은 `Buffer Access Strategy`의 사용을 비활성화합니다. `ANALYZE`도 지정하면 `BUFFER_USAGE_LIMIT` 값이 vacuum 단계와 분석 단계 모두에 사용됩니다. `ANALYZE`도 지정하는 경우를 제외하면 이 옵션은 `FULL` 옵션과 함께 사용할 수 없습니다. 이 옵션을 지정하지 않으면 `VACUUM`은 [vacuum_buffer_usage_limit](runtime-config-resource.md#GUC-VACUUM-BUFFER-USAGE-LIMIT)의 값을 사용합니다. 설정이 높을수록 `VACUUM`이 더 빠르게 실행될 수 있지만, 설정이 너무 크면 다른 유용한 페이지가 공유 버퍼에서 너무 많이 내보내질 수 있습니다. 최솟값은 `128 kB`이고 최댓값은 `16 GB`입니다.

`FULL`
:   더 이상 권장되지 않는 이 옵션은 `VACUUM`이 `USING INDEX` 절이 없는 `REPACK`처럼 동작하게 합니다. 테이블을 압축하는 이 방법은 `VACUUM`보다 훨씬 오래 걸리고 테이블을 배타적으로 잠급니다. 또한 이 방법은 테이블의 새 복사본을 쓰고 작업이 완료될 때까지 이전 복사본을 해제하지 않으므로 추가 디스크 공간이 필요합니다. 보통 테이블 안에서 상당한 양의 공간을 회수해야 할 때만 사용해야 합니다.

`boolean`
:   선택한 옵션을 켤지 끌지 지정합니다. 옵션을 활성화하려면 `TRUE`, `ON`, `1`을, 비활성화하려면 `FALSE`, `OFF`, `0`을 쓸 수 있습니다. `boolean` 값을 생략할 수도 있으며, 이 경우 `TRUE`로 가정합니다.

`integer`
:   선택한 옵션에 전달되는 음수가 아닌 정수 값을 지정합니다.

`size`
:   메모리 양을 킬로바이트 단위로 지정합니다. 크기는 숫자 크기 뒤에 `B`(바이트), `kB`(킬로바이트), `MB`(메가바이트), `GB`(기가바이트), `TB`(테라바이트) 가운데 하나의 메모리 단위가 붙은 문자열로 지정할 수도 있습니다.

`table_name`
:   vacuum할 특정 테이블이나 구체화된 뷰의 이름(선택적으로 스키마로 한정)입니다. 테이블 이름 앞에 `ONLY`를 지정하면 그 테이블만 vacuum합니다. `ONLY`를 지정하지 않으면 그 테이블과 (있으면) 모든 상속 자식 테이블이나 파티션도 vacuum합니다. 선택적으로 테이블 이름 뒤에 `*`를 지정하여 상속 자식 테이블(또는 파티션)을 vacuum함을 명시적으로 나타낼 수 있습니다.

`column_name`
:   분석할 특정 열의 이름입니다. 기본값은 모든 열입니다. 열 목록을 지정하면 `ANALYZE`도 지정해야 합니다.

## 출력

`VERBOSE`를 지정하면 `VACUUM`은 현재 어떤 테이블을 처리하고 있는지 나타내는 진행 메시지를 내보냅니다. 테이블에 관한 여러 통계도 출력됩니다.

## 참고

테이블을 vacuum하려면 보통 그 테이블에 대한 `MAINTAIN` 권한이 있어야 합니다. 하지만 데이터베이스 소유자는 공유 카탈로그를 제외하고 자신의 데이터베이스에 있는 모든 테이블을 vacuum할 수 있습니다. `VACUUM`은 호출한 사용자가 vacuum할 권한이 없는 테이블을 건너뜁니다.

`VACUUM`이 실행되는 동안 [search_path](runtime-config-client.md#GUC-SEARCH-PATH)는 일시적으로 `pg_catalog, pg_temp`로 변경됩니다.

`VACUUM`은 트랜잭션 블록 안에서 실행할 수 없습니다.

GIN 인덱스가 있는 테이블의 경우 `VACUUM`(모든 형식)은 보류 중인 인덱스 항목을 주 GIN 인덱스 구조의 적절한 위치로 이동하여 보류 중인 인덱스 삽입도 완료합니다. 자세한 내용은 [65.4.4.1절](https://www.postgresql.org/docs/19/gin.html#GIN-FAST-UPDATE)을 참고하세요.

죽은 행을 제거하기 위해 모든 데이터베이스를 정기적으로 vacuum하는 것이 좋습니다. PostgreSQL에는 일상적인 vacuum 유지 관리를 자동화할 수 있는 "autovacuum" 기능이 포함되어 있습니다. 자동 vacuum과 수동 vacuum에 관한 자세한 정보는 [24.1절](routine-vacuuming.md)을 참고하세요.

`FULL` 옵션은 일상적으로 사용하는 것을 권장하지 않지만 특수한 경우에 유용할 수 있습니다. 예를 들어 테이블에 있는 대부분의 행을 삭제하거나 갱신했고, 테이블이 물리적으로 줄어들어 디스크 공간을 덜 차지하고 더 빠르게 스캔할 수 있게 하려는 경우입니다. `VACUUM FULL`은 보통 일반 `VACUUM`보다 테이블을 더 많이 줄입니다.

`PARALLEL` 옵션은 vacuum 목적으로만 사용됩니다. 이 옵션을 `ANALYZE` 옵션과 함께 지정하면 `ANALYZE`에는 영향을 주지 않습니다.

`VACUUM`은 I/O 트래픽을 상당히 증가시키며, 이 때문에 다른 활성 세션의 성능이 나빠질 수 있습니다. 따라서 비용 기반 vacuum 지연 기능을 사용하는 것이 좋을 때가 있습니다. 병렬 vacuum의 경우 리더와 병렬 워커는 같은 비용 지연을 사용하지만 비용 한도를 공유합니다. 각각은 자신이 수행한 작업에 비례하여 대기하며, 더 많은 워커가 동시에 작업하고 있으면 더 오래 대기합니다. 자세한 내용은 [19.10.2절](runtime-config-vacuum.md#RUNTIME-CONFIG-RESOURCE-VACUUM-COST)을 참고하세요.

`FULL` 옵션 없이 `VACUUM`을 실행하는 각 백엔드는 `pg_stat_progress_vacuum` 뷰에 진행 상황을 보고합니다. `VACUUM FULL`을 실행하는 백엔드는 대신 `pg_stat_progress_cluster` 뷰에 진행 상황을 보고합니다. 자세한 내용은 [27.4.6절](progress-reporting.md#VACUUM-PROGRESS-REPORTING)과 [27.4.2절](progress-reporting.md#CLUSTER-PROGRESS-REPORTING)을 참고하세요.

## 예제

단일 테이블 `onek`를 정리하고, 최적화기를 위해 분석하고, 자세한 vacuum 활동 보고서를 출력하려면 다음과 같이 합니다.

```sql
VACUUM (VERBOSE, ANALYZE) onek;
```

## 호환성

SQL 표준에는 `VACUUM` 문이 없습니다.

다음 구문은 PostgreSQL 버전 9.0 이전에 사용되었으며 여전히 지원됩니다.

```text
VACUUM [ FULL ] [ FREEZE ] [ VERBOSE ] [ ANALYZE ] [ table_and_columns [, ...] ]
```

이 구문에서는 옵션을 정확히 표시된 순서대로 지정해야 한다는 점에 유의하세요.

## 함께 보기

-   [vacuumdb](app-vacuumdb.md)
-   [19.10.2절](runtime-config-vacuum.md#RUNTIME-CONFIG-RESOURCE-VACUUM-COST)
-   [24.1.6절](routine-vacuuming.md#AUTOVACUUM)
-   [27.4.6절](progress-reporting.md#VACUUM-PROGRESS-REPORTING)
-   [27.4.2절](progress-reporting.md#CLUSTER-PROGRESS-REPORTING)
