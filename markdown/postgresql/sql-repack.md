<!-- 원문: https://www.postgresql.org/docs/19/sql-repack.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# REPACK {#SQL-REPACK}

REPACK: 디스크 공간을 회수하기 위해 테이블을 다시 씁니다

## 개요

```text
REPACK [ ( option [, ...] ) ] [ table_and_columns [ USING INDEX [ index_name ] ] ]
REPACK [ ( option [, ...] ) ] USING INDEX

where option can be one of:

    VERBOSE [ boolean ]
    ANALYZE [ boolean ]
    CONCURRENTLY [ boolean ]

and table_and_columns is:

    table_name [ ( column_name [, ...] ) ]
```

## 설명

`REPACK`은 죽은 튜플이 차지하는 저장 공간을 회수합니다. `VACUUM`과 달리 `table_name`으로 지정한 테이블의 전체 내용을 추가 공간이 없는(`fillfactor` 저장 매개변수로 보장되는 공간은 제외) 새 디스크 파일에 다시 써서 이 작업을 수행하므로, 사용되지 않는 공간을 운영 체제에 반환할 수 있습니다.

`table_name`이 없으면 `REPACK`은 현재 데이터베이스에서 현재 사용자가 `MAINTAIN` 권한을 가진 모든 테이블과 구체화된 뷰를 처리합니다. 이 형식의 `REPACK`은 트랜잭션 블록 안에서 실행할 수 없습니다. 또한 `CONCURRENTLY` 옵션을 사용하면 이 형식이 허용되지 않습니다.

`USING INDEX` 절을 지정하면 인덱스의 정보를 바탕으로 행의 물리적 순서가 바뀝니다. 아래의 [클러스터링에 관한 참고](#SQL-REPACK-NOTES-ON-CLUSTERING)를 참고하세요.

테이블을 재패킹하는 동안에는 `CONCURRENTLY` 옵션을 지정하지 않는 한 테이블에 `ACCESS EXCLUSIVE` 잠금을 얻습니다. 이 옵션의 효과에 관한 설명은 [동시 작업에 관한 참고](#SQL-REPACK-NOTES-ON-CONCURRENTLY)를 참고하세요.

## 매개변수

`table_name`
:   테이블의 이름(스키마로 한정할 수 있음)입니다.

`column_name`
:   분석할 특정 열의 이름입니다. 기본값은 모든 열입니다. 열 목록을 지정하면 `ANALYZE`도 지정해야 합니다.

`index_name`
:   인덱스의 이름입니다.

`CONCURRENTLY`
:   테이블을 재패킹하는 동안 다른 트랜잭션이 테이블을 사용할 수 있게 합니다. 자세한 내용은 [동시 작업에 관한 참고](#SQL-REPACK-NOTES-ON-CONCURRENTLY)를 참고하세요.

`VERBOSE`
:   각 테이블이 재패킹될 때마다 `INFO` 수준으로 진행 상황 보고를 출력합니다.

`ANALYZE`
`ANALYSE`
:   재패킹한 후 테이블에 [ANALYZE](sql-analyze.md)를 적용합니다. 현재는 (파티션되지 않은) 단일 테이블을 지정한 경우에만 지원됩니다. 이 옵션은 트랜잭션 블록 안이나 함수, 프로시저, `DO` 블록에서 사용할 수 없습니다.

`boolean`
:   선택한 옵션을 켤지 끌지 지정합니다. 옵션을 활성화하려면 `TRUE`, `ON`, `1`을, 비활성화하려면 `FALSE`, `OFF`, `0`을 쓸 수 있습니다. `boolean` 값을 생략할 수도 있으며, 이 경우 `TRUE`로 가정합니다.

## 참고 {#SQL-REPACK-NOTES}

테이블을 재패킹하려면 테이블에 대한 `MAINTAIN` 권한이 있어야 합니다.

`REPACK`은 주로 성능을 향상시키기 위해 비대해진 공간을 제거하고, `USING INDEX`를 사용하는 경우 테이블을 클러스터링하기 위한 것입니다. 테이블의 `relfrozenxid`와 `relminmxid`도 전진시키지만, 트랜잭션 ID나 멀티트랜잭션 ID 순환을 막는 좋은 방법은 아닙니다. 전체 테이블과 그 모든 인덱스를 다시 쓰므로 `VACUUM`보다 훨씬 오래 걸리며, 특히 사용량이 많은 테이블에 `CONCURRENTLY`를 사용하는 경우 작업이 대부분 끝난 후에 실패할 수도 있기 때문입니다. 그 용도로는 대신 `VACUUM`을 권장합니다([24.1.5절](routine-vacuuming.md#VACUUM-FOR-WRAPAROUND) 참고). 테이블이 순환에 가까워지면 `VACUUM`은 스스로 인덱스 vacuum을 건너뛰며([vacuum_failsafe_age](runtime-config-vacuum.md#GUC-VACUUM-FAILSAFE-AGE) 참고), [`INDEX_CLEANUP OFF`](sql-vacuum.md) 옵션을 사용하면 더 일찍 그렇게 할 수 있습니다.

`REPACK`은 유효하지 않은 인덱스가 존재하는 테이블의 처리를 거부합니다. 사용자가 미리 그러한 인덱스를 삭제하거나 다시 인덱싱해야 합니다.

`REPACK`이 실행되는 동안 [search_path](runtime-config-client.md#GUC-SEARCH-PATH)는 일시적으로 `pg_catalog, pg_temp`로 변경됩니다.

`REPACK`을 실행하는 각 백엔드는 `pg_stat_progress_repack` 뷰에 진행 상황을 보고합니다. 자세한 내용은 [27.4.5절](progress-reporting.md#REPACK-PROGRESS-REPORTING)을 참고하세요.

파티션된 테이블을 재패킹하면 각 파티션이 재패킹됩니다. 인덱스를 지정하면 각 파티션은 그 인덱스의 파티션을 사용하여 재패킹됩니다. 파티션된 테이블에 대한 `REPACK`은 트랜잭션 블록 안에서 실행할 수 없습니다.

### 클러스터링에 관한 참고 {#SQL-REPACK-NOTES-ON-CLUSTERING}

`USING INDEX` 절을 지정하면 지정한 인덱스가 의미하는 순서에 따라 테이블의 행이 물리적으로 재배열됩니다. 이를 *클러스터링*이라고 합니다. 이는 성능에 영향을 줄 수 있습니다. 테이블 안에서 단일 행에 무작위로 접근하는 경우에는 테이블에 있는 데이터의 실제 순서가 중요하지 않습니다. 하지만 일부 데이터에 다른 데이터보다 더 많이 접근하는 경향이 있고 그 데이터를 함께 묶는 인덱스가 있으면 클러스터링을 사용하여 이점을 얻을 수 있습니다. 테이블에서 인덱싱된 값의 범위를 요청하거나, 일치하는 행이 여러 개인 하나의 인덱싱된 값을 요청하는 경우 클러스터링이 도움이 됩니다. 인덱스가 일치하는 첫 번째 행의 테이블 페이지를 식별하고 나면 일치하는 다른 모든 행이 아마도 이미 같은 테이블 페이지에 있으므로, 디스크 접근을 줄이고 쿼리 속도를 높일 수 있기 때문입니다.

B-Tree 인덱스의 경우 클러스터링에 사용되는 순서는 인덱스의 선형 정렬 순서입니다. 클러스터링할 수 있는 다른 인덱스 접근 메서드는 다른 순서 전략을 사용할 수 있으며, 그 전략이 반드시 어떤 SQL 정렬 순서에 대응하는 것은 아닙니다. 명령에 인덱스 이름을 지정하면 그 인덱스가 사용되고 테이블의 클러스터링 인덱스로 기록됩니다. (이는 `CLUSTER` 명령에 지정한 인덱스에도 적용됩니다.) 인덱스 이름을 지정하지 않으면 클러스터링 인덱스로 구성된 인덱스가 사용됩니다. 구성된 인덱스가 없으면 오류가 발생합니다. 인덱스는 `ALTER TABLE ... CLUSTER ON`을 사용하여 수동으로 설정하고 `ALTER TABLE ... SET WITHOUT CLUSTER`로 재설정할 수 있습니다.

클러스터링은 일회성 작업입니다. 이후에 테이블이 갱신될 때 변경 사항은 클러스터링되지 않습니다. 즉 새 행이나 갱신된 행을 클러스터링 순서에 따라 저장하려고 하지 않습니다. (원하면 명령을 다시 실행하여 주기적으로 다시 클러스터링할 수 있습니다. 또한 충분한 공간이 있으면 갱신된 행이 같은 페이지에 유지되므로, 테이블의 `fillfactor` 저장 매개변수를 100%보다 작게 설정하면 갱신 중에 클러스터 순서를 유지하는 데 도움이 될 수 있습니다.)

B-Tree 인덱스로 클러스터링할 때 `REPACK`은 지정한 인덱스에 대한 인덱스 스캔이나, 순차 스캔 후 정렬 가운데 하나를 사용하여 테이블을 다시 쓸 수 있습니다. 플래너 비용 매개변수와 사용할 수 있는 통계 정보를 바탕으로 더 빠른 방법을 선택하려고 합니다. B-Tree가 아닌 접근 메서드의 인덱스로 클러스터링할 때 `REPACK`은 항상 인덱스 스캔을 사용합니다.

플래너는 테이블의 순서에 관한 통계를 기록하므로, `ANALYZE` 옵션을 지정하거나 새로 재패킹한 테이블에 [`ANALYZE`](sql-analyze.md)를 실행하는 것이 좋습니다. 그렇지 않으면 플래너가 쿼리 플랜을 잘못 선택할 수 있습니다.

`REPACK USING INDEX`에 테이블 이름을 지정하지 않으면, 클러스터링 인덱스가 정의되어 있고 호출하는 사용자가 권한을 가진 모든 테이블을 처리합니다.

### 자원에 관한 참고 {#SQL-REPACK-NOTES-ON-RESOURCES}

`REPACK`은 테이블과 그 모든 인덱스의 임시 사본을 만들므로, 적어도 테이블 크기와 인덱스 크기의 합만큼의 디스크 여유 공간이 필요합니다.

`USING INDEX` 절을 지정하고 플래너가 이를 구현하기 위해 순차 스캔과 정렬을 선택하면, 위의 공간 외에 최대 테이블 크기만큼의 임시 정렬 파일이 필요합니다. 이 방법은 보통 인덱스 스캔보다 빠르지만, 디스크 공간 요구 사항을 감당할 수 없으면 일시적으로 [enable_sort](runtime-config-query.md#GUC-ENABLE-SORT)를 `off`로 설정하여 이 선택을 비활성화하거나, 테이블의 순서를 바꿀 필요가 없는 경우 `USING INDEX`를 생략할 수 있습니다.

트랜잭션 ID 순환([24.1.5절](routine-vacuuming.md#VACUUM-FOR-WRAPAROUND) 참고)의 관점에서 `REPACK`은 하나의 오래 실행되는 트랜잭션으로 간주되며, 이는 `VACUUM`이 다른 테이블의 죽은 행을 정리하지 못하게 합니다. 매우 큰 테이블을 재패킹할 때는 다른 테이블이 지나치게 비대해지지 않도록 `REPACK`을 실행하는 프로세스의 `pg_stat_activity.backend_xid`를 모니터링하는 것이 좋습니다.

재패킹하기 전에 [maintenance_work_mem](runtime-config-resource.md#GUC-MAINTENANCE-WORK-MEM)을 충분히 큰 값(하지만 `REPACK` 작업에 할당할 수 있는 RAM의 양보다 크지 않은 값)으로 설정하는 것이 좋습니다.

### 동시 작업에 관한 참고 {#SQL-REPACK-NOTES-ON-CONCURRENTLY}

!!! warning "Warning"

    `CONCURRENTLY` 옵션을 사용한 `REPACK`은 MVCC에 안전하지 않습니다. 재패킹 트랜잭션이 커밋된 후, 동시에 실행되는 트랜잭션이 재패킹이 시작되기 전에 만든 스냅샷을 사용하고 있으면 그 트랜잭션에는 테이블이 비어 있는 것으로 보입니다. 자세한 내용은 [13.6절](mvcc-caveats.md)을 참고하세요.

`REPACK`은 테이블의 내용을 (죽은 튜플은 무시하고) 지정한 인덱스로 정렬하여 새 파일에 복사하고, 각 인덱스에 대한 새 파일도 만듭니다. 그런 다음 테이블과 모든 인덱스의 이전 파일과 새 파일을 맞바꾸고 이전 파일을 삭제합니다. `CONCURRENTLY` 옵션이 없으면 처리하는 동안 이전 파일이 변경되지 않도록 시작할 때 `ACCESS EXCLUSIVE` 잠금을 얻어 작업 내내 유지합니다. 그렇지 않으면 파일을 맞바꾸면서 동시 변경이 유실될 것입니다.

이와 달리 `CONCURRENTLY` 옵션을 지정하면 작업의 대부분이 `SHARE UPDATE EXCLUSIVE` 잠금으로 실행되며, `ACCESS EXCLUSIVE` 잠금은 테이블과 인덱스 파일을 맞바꾸는 마지막 단계에서만 얻습니다. 새 테이블과 인덱스 파일을 만드는 동안 일어난 데이터 변경은 논리적 디코딩([47장](logicaldecoding.md) 참고)을 사용하여 캡처되고, `ACCESS EXCLUSIVE` 잠금을 요청하기 전에 적용됩니다. 그 잠금을 얻고 나면 캡처된 동시 데이터 변경 가운데 남은 것을 마지막으로 처리하고 파일을 맞바꿉니다. 따라서 잠금을 기다리는 동안 쌓인 변경의 양에 따라 다르지만, 잠금은 일반적으로 짧은 시간 동안만 유지됩니다.

이러한 동시 변경을 처리하려면 동시에 갱신되거나 삭제되는 각 튜플마다 적은 고정량의 메모리가 필요하며, 이는 [maintenance_work_mem](runtime-config-resource.md#GUC-MAINTENANCE-WORK-MEM)으로 제한되지 않습니다. `REPACK`이 실행되는 동안 약 1억 400만 개가 넘는 행이 동시에 갱신되거나 삭제되면 명령이 실패합니다. 또한 모든 동시 변경의 전체 튜플 데이터(`UPDATE`로 수정되지 않은 TOAST 열 제외)는 디스크에 따로 저장됩니다.

재패킹하는 동안 다른 트랜잭션이 테이블에 DDL 명령을 실행하면 `REPACK (CONCURRENTLY)`가 완료되지 못할 수 있습니다.

`REPACK (CONCURRENTLY) USING INDEX`는 재패킹이 시작된 후 테이블에 삽입된 행의 순서를 맞추려고 하지 않습니다.

다음 경우에는 `CONCURRENTLY` 옵션을 사용할 수 없습니다.

-   릴레이션이 테이블이 아닌 경우(예: 구체화된 뷰).

-   테이블이 `UNLOGGED`인 경우.

-   테이블이 파티션되어 있는 경우.

-   테이블에 기본 키와 인덱스 기반 복제 식별자가 없는 경우.

-   테이블이 시스템 카탈로그이거나 TOAST 테이블인 경우.

-   테이블의 접근 메서드가 `heap`이 아닌 경우.

-   [`user_catalog_table`](sql-createtable.md#RELOPTION-USER-CATALOG-TABLE) 저장 매개변수를 사용하여 테이블을 카탈로그 테이블로 선언한 경우.

-   `REPACK`을 트랜잭션 블록 안에서 실행하는 경우.

-   [`max_repack_replication_slots`](runtime-config-replication.md#GUC-MAX-REPACK-REPLICATION-SLOTS) 구성 매개변수가 추가 복제 슬롯을 만드는 것을 허용하지 않는 경우.

## 예제

테이블 `employees`를 재패킹합니다.

```text
REPACK employees;
```

인덱스 `employees_ind`를 기준으로 테이블 `employees`를 재패킹합니다(인덱스를 지정했으므로 사실상 클러스터링입니다).

```text
REPACK employees USING INDEX employees_ind;
```

이전에 사용한 것과 같은 인덱스에 따라 `employees` 테이블을 동시 모드로 재패킹합니다.

```text
REPACK (CONCURRENTLY) employees USING INDEX;
```

테이블 `cases`를 물리적 순서대로 재패킹하고, 재패킹이 끝나면 지정한 열에 `ANALYZE`를 실행하며, 정보 메시지를 표시합니다.

```text
REPACK (ANALYZE, VERBOSE) cases (district, case_nr);
```

데이터베이스에서 `MAINTAIN` 권한을 가진 모든 테이블을 재패킹합니다.

```text
REPACK;
```

이전에 클러스터링 인덱스를 구성했고 `MAINTAIN` 권한을 가진 모든 테이블을 재패킹하고, 정보 메시지를 표시합니다.

```text
REPACK (VERBOSE) USING INDEX;
```

## 호환성

SQL 표준에는 `REPACK` 문이 없습니다.

## 함께 보기

-   [27.4.5절](progress-reporting.md#REPACK-PROGRESS-REPORTING)
