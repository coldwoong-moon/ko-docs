<!-- 원문: https://www.postgresql.org/docs/19/logical-replication-conflicts.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 29.8. 충돌 {#LOGICAL-REPLICATION-CONFLICTS}

논리적 복제는 구독자 노드에서 데이터가 로컬로 변경되었더라도 데이터를 업데이트한다는 점에서 일반 DML 작업과 비슷하게 동작합니다. 들어오는 데이터가 제약 조건을 위반하면 복제가 중지됩니다. 이를 *충돌*이라고 합니다. `UPDATE`나 `DELETE` 작업을 복제할 때 데이터가 없는 것도 *충돌*로 간주하지만, 오류를 일으키지 않으며 이런 작업은 그냥 건너뜁니다.

다음 *충돌*의 경우 추가 로그가 기록되고 충돌 통계가 수집됩니다([`pg_stat_subscription_stats`](monitoring-stats.md#MONITORING-PG-STAT-SUBSCRIPTION-STATS) 뷰에 표시됨).

<a id="CONFLICT-INSERT-EXISTS"></a>`insert_exists`
:   `NOT DEFERRABLE` 고유 제약 조건을 위반하는 행을 삽입하는 경우입니다. 충돌하는 키의 출처와 커밋 타임스탬프 세부 정보를 로그에 남기려면 구독자에서 [`track_commit_timestamp`](runtime-config-replication.md#GUC-TRACK-COMMIT-TIMESTAMP)를 활성화해야 한다는 점에 유의하세요. 이 경우 충돌을 수동으로 해결할 때까지 오류가 발생합니다.

<a id="CONFLICT-UPDATE-ORIGIN-DIFFERS"></a>`update_origin_differs`
:   이전에 다른 출처가 수정한 행을 업데이트하는 경우입니다. 이 충돌은 구독자에서 [`track_commit_timestamp`](runtime-config-replication.md#GUC-TRACK-COMMIT-TIMESTAMP)가 활성화되어 있을 때만 감지할 수 있다는 점에 유의하세요. 현재 업데이트는 로컬 행의 출처와 관계없이 항상 적용됩니다.

<a id="CONFLICT-UPDATE-EXISTS"></a>`update_exists`
:   행의 업데이트된 값이 `NOT DEFERRABLE` 고유 제약 조건을 위반하는 경우입니다. 충돌하는 키의 출처와 커밋 타임스탬프 세부 정보를 로그에 남기려면 구독자에서 [`track_commit_timestamp`](runtime-config-replication.md#GUC-TRACK-COMMIT-TIMESTAMP)를 활성화해야 한다는 점에 유의하세요. 이 경우 충돌을 수동으로 해결할 때까지 오류가 발생합니다. 파티션된 테이블을 업데이트할 때 업데이트된 행 값이 다른 파티션 제약 조건을 충족하여 행이 새 파티션에 삽입되면, 새 행이 `NOT DEFERRABLE` 고유 제약 조건을 위반하는 경우 `insert_exists` 충돌이 발생할 수 있다는 점에 유의하세요.

<a id="CONFLICT-UPDATE-DELETED"></a>`update_deleted`
:   업데이트할 튜플을 다른 출처가 동시에 삭제한 경우입니다. 이 경우 업데이트를 그냥 건너뜁니다. 이 충돌은 [`track_commit_timestamp`](runtime-config-replication.md#GUC-TRACK-COMMIT-TIMESTAMP)와 [`retain_dead_tuples`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-RETAIN-DEAD-TUPLES)가 활성화되어 있을 때만 감지할 수 있다는 점에 유의하세요. 테이블이 비워져서(truncate) 튜플을 찾을 수 없는 경우에는 `update_missing` 충돌만 발생한다는 점에 유의하세요. 또한 같은 출처가 튜플을 삭제한 경우에도 `update_missing` 충돌이 발생합니다.

<a id="CONFLICT-UPDATE-MISSING"></a>`update_missing`
:   업데이트할 행을 찾을 수 없는 경우입니다. 이 경우 업데이트를 그냥 건너뜁니다.

<a id="CONFLICT-DELETE-ORIGIN-DIFFERS"></a>`delete_origin_differs`
:   이전에 다른 출처가 수정한 행을 삭제하는 경우입니다. 이 충돌은 구독자에서 [`track_commit_timestamp`](runtime-config-replication.md#GUC-TRACK-COMMIT-TIMESTAMP)가 활성화되어 있을 때만 감지할 수 있다는 점에 유의하세요. 현재 삭제는 로컬 행의 출처와 관계없이 항상 적용됩니다.

<a id="CONFLICT-DELETE-MISSING"></a>`delete_missing`
:   삭제할 행을 찾을 수 없는 경우입니다. 이 경우 삭제를 그냥 건너뜁니다.

<a id="CONFLICT-MULTIPLE-UNIQUE-CONFLICTS"></a>`multiple_unique_conflicts`
:   행을 삽입하거나 업데이트하는 것이 여러 `NOT DEFERRABLE` 고유 제약 조건을 위반하는 경우입니다. 충돌하는 키의 출처와 커밋 타임스탬프 세부 정보를 로그에 남기려면 구독자에서 [`track_commit_timestamp`](runtime-config-replication.md#GUC-TRACK-COMMIT-TIMESTAMP)가 활성화되어 있는지 확인해야 한다는 점에 유의하세요. 이 경우 충돌을 수동으로 해결할 때까지 오류가 발생합니다.

배제 제약 조건 위반 같은 다른 충돌 상황도 있다는 점에 유의하세요. 현재는 로그에 이에 대한 추가 세부 정보를 제공하지 않습니다.

논리적 복제 충돌의 로그 형식은 다음과 같습니다.

```text
LOG:  conflict detected on relation "schemaname.tablename": conflict=conflict_type
DETAIL:  detailed_explanation[: detail_values [, ... ]].

where detail_values is one of:

    key (column_name [, ...])=(column_value [, ...])
    local row [(column_name [, ...])=](column_value [, ...])
    remote row [(column_name [, ...])=](column_value [, ...])
    replica identity {(column_name [, ...])=(column_value [, ...]) | full [(column_name [, ...])=](column_value [, ...])}
```

로그는 다음 정보를 제공합니다.

`LOG`
:   &nbsp;

    -   `schemaname.tablename`은 충돌과 관련된 로컬 릴레이션을 식별합니다.

    -   `conflict_type`은 발생한 충돌의 유형입니다(예: `insert_exists`, `update_exists`).

`DETAIL`
:   &nbsp;

    -   `detailed_explanation`에는 사용할 수 있는 경우 로컬 행을 수정한 트랜잭션의 출처, 트랜잭션 ID, 커밋 타임스탬프가 포함됩니다.

    -   `key` 섹션에는 `insert_exists`, `update_exists`, `multiple_unique_conflicts` 충돌에서 고유 제약 조건을 위반한 로컬 행의 키 값이 포함됩니다.

    -   `local row` 섹션에는 `update_origin_differs`나 `delete_origin_differs` 충돌에서 로컬 행의 출처가 원격 행과 다르거나, `insert_exists`, `update_exists`, `multiple_unique_conflicts` 충돌에서 키 값이 원격 행과 충돌하면 로컬 행이 포함됩니다.

    -   `remote row` 섹션에는 충돌을 일으킨 원격 삽입 또는 업데이트 작업의 새 행이 포함됩니다. 업데이트 작업의 경우 값이 변경되지 않았고 TOAST된 값이면 새 행의 열 값이 null이 된다는 점에 유의하세요.

    -   `replica identity` 섹션에는 업데이트하거나 삭제할 기존 로컬 행을 검색하는 데 사용된 복제 ID 키 값이 포함됩니다. 로컬 릴레이션이 [`REPLICA IDENTITY FULL`](sql-altertable.md#SQL-ALTERTABLE-REPLICA-IDENTITY-FULL)로 표시되어 있으면 전체 행 값이 포함될 수 있습니다.

    -   `column_name`은 열 이름입니다. `local row`, `remote row`, `replica identity full`의 경우, 사용자에게 테이블의 모든 열에 접근할 권한이 없을 때만 열 이름이 로그에 기록됩니다. 열 이름이 있으면 해당 열 값과 같은 순서로 나타납니다.

    -   `column_value`는 열 값입니다. 큰 열 값은 64바이트로 잘립니다.

    -   `multiple_unique_conflicts` 충돌의 경우 여러 개의 `detailed_explanation`과 `detail_values` 줄이 생성되며, 각각 서로 다른 고유 제약 조건과 관련된 충돌 정보를 자세히 설명한다는 점에 유의하세요.

논리적 복제 작업은 구독을 소유한 역할의 권한으로 수행됩니다. 대상 테이블의 권한 오류는 복제 충돌을 일으킵니다. 구독 소유자가 적용받는 대상 테이블에 [행 수준 보안](ddl-rowsecurity.md)이 활성화되어 있는 경우에도, 복제되는 `INSERT`, `UPDATE`, `DELETE`, `TRUNCATE`를 정책이 일반적으로 거부하는지와 관계없이 충돌을 일으킵니다. 행 수준 보안에 대한 이 제한은 향후 PostgreSQL 버전에서 해제될 수 있습니다.

오류를 만드는 충돌은 복제를 중지하며, 사용자가 수동으로 해결해야 합니다. 충돌에 대한 자세한 내용은 구독자의 서버 로그에서 찾을 수 있습니다.

들어오는 변경과 충돌하지 않도록 구독자의 데이터나 권한을 변경하거나, 기존 데이터와 충돌하는 트랜잭션을 건너뛰어 해결할 수 있습니다. 충돌이 오류를 만들면 복제가 진행되지 않으며, 논리적 복제 워커는 구독자의 서버 로그에 다음과 같은 종류의 메시지를 내보냅니다.

```text
ERROR:  conflict detected on relation "public.test": conflict=insert_exists
DETAIL:  Could not apply remote change: remote row (1, 'remote').
Key already exists in unique index "test_pkey", modified locally in transaction 800 at 2026-01-16 18:15:25.652759+09: key (c)=(1), local row (1, 'local').
CONTEXT:  processing remote data for replication origin "pg_16395" during "INSERT" for replication target relation "public.test" in transaction 725 finished at 0/014C0378
```

제약 조건을 위반하는 변경이 들어 있는 트랜잭션의 LSN과 복제 출처 이름은 서버 로그에서 찾을 수 있습니다(위의 경우 LSN 0/014C0378과 복제 출처 `pg_16395`). 종료 LSN(즉, LSN 0/014C0378)과 함께 [`ALTER SUBSCRIPTION ... SKIP`](sql-altersubscription.md#SQL-ALTERSUBSCRIPTION-PARAMS-SKIP)를 사용하여 충돌을 만든 트랜잭션을 건너뛸 수 있습니다. 종료 LSN은 발행자에서 트랜잭션이 커밋되거나 준비된 LSN일 수 있습니다. 또는 [`pg_replication_origin_advance()`](functions-admin.md#PG-REPLICATION-ORIGIN-ADVANCE) 함수를 호출하여 트랜잭션을 건너뛸 수도 있습니다. 이 함수를 사용하기 전에 [`ALTER SUBSCRIPTION ... DISABLE`](sql-altersubscription.md#SQL-ALTERSUBSCRIPTION-PARAMS-DISABLE)로 구독을 일시적으로 비활성화하거나, [`disable_on_error`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-DISABLE-ON-ERROR) 옵션과 함께 구독을 사용해야 합니다. 그런 다음 `node_name`(즉, `pg_16395`)과 종료 LSN의 다음 LSN(즉, 0/014C0379)으로 `pg_replication_origin_advance()` 함수를 사용할 수 있습니다. 출처의 현재 위치는 [`pg_replication_origin_status`](https://www.postgresql.org/docs/19/view-pg-replication-origin-status.html) 시스템 뷰에서 볼 수 있습니다. 전체 트랜잭션을 건너뛰면 어떤 제약 조건도 위반하지 않을 수 있는 변경까지 건너뛴다는 점에 유의하세요. 이로 인해 구독자가 쉽게 불일치 상태가 될 수 있습니다. 출처와 커밋 타임스탬프 같은 충돌하는 행에 대한 추가 세부 정보는 로그의 `DETAIL` 줄에서 볼 수 있습니다. 단, 이 정보는 구독자에서 [`track_commit_timestamp`](runtime-config-replication.md#GUC-TRACK-COMMIT-TIMESTAMP)가 활성화되어 있을 때만 사용할 수 있습니다. 사용자는 이 정보를 사용하여 로컬 변경을 유지할지 원격 변경을 채택할지 결정할 수 있습니다. 예를 들어 위 로그의 `DETAIL` 줄은 기존 행이 로컬에서 수정되었음을 나타냅니다. 사용자는 원격 변경이 우선하도록 수동으로 처리할 수 있습니다.

[`streaming`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-STREAMING) 모드가 `parallel`이면 실패한 트랜잭션의 종료 LSN이 로그에 기록되지 않을 수 있습니다. 이 경우 실패한 트랜잭션의 종료 LSN이 서버 로그에 기록되도록, 스트리밍 모드를 `on`이나 `off`로 변경하고 같은 충돌을 다시 일으켜야 할 수 있습니다. 종료 LSN의 사용법은 [`ALTER SUBSCRIPTION ... SKIP`](sql-altersubscription.md)를 참고하세요.
