<!-- 원문: https://www.postgresql.org/docs/19/sql-set-transaction.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SET TRANSACTION {#SQL-SET-TRANSACTION}

SET TRANSACTION: 현재 트랜잭션의 특성을 설정합니다

## 개요

```text
SET TRANSACTION transaction_mode [, ...]
SET TRANSACTION SNAPSHOT snapshot_id
SET SESSION CHARACTERISTICS AS TRANSACTION transaction_mode [, ...]

where transaction_mode is one of:

    ISOLATION LEVEL { SERIALIZABLE | REPEATABLE READ | READ COMMITTED | READ UNCOMMITTED }
    READ WRITE | READ ONLY
    [ NOT ] DEFERRABLE
```

## 설명

`SET TRANSACTION` 명령은 현재 트랜잭션의 특성을 설정합니다. 이후의 트랜잭션에는 영향을 주지 않습니다. `SET SESSION CHARACTERISTICS`는 세션의 이후 트랜잭션에 대한 기본 트랜잭션 특성을 설정합니다. 이 기본값은 개별 트랜잭션에서 `SET TRANSACTION`으로 재정의할 수 있습니다.

사용할 수 있는 트랜잭션 특성은 트랜잭션 격리 수준, 트랜잭션 접근 모드(읽기/쓰기 또는 읽기 전용), 지연 가능 모드입니다. 또한 스냅샷을 선택할 수도 있는데, 세션 기본값이 아니라 현재 트랜잭션에 대해서만 가능합니다.

트랜잭션의 격리 수준은 다른 트랜잭션이 동시에 실행되고 있을 때 트랜잭션이 어떤 데이터를 볼 수 있는지를 결정합니다.

`READ COMMITTED`
:   문은 자신이 시작되기 전에 커밋된 행만 볼 수 있습니다. 이것이 기본값입니다.

`REPEATABLE READ`
:   현재 트랜잭션의 모든 문은 이 트랜잭션에서 첫 번째 쿼리나 데이터 수정 문이 실행되기 전에 커밋된 행만 볼 수 있습니다.

`SERIALIZABLE`
:   현재 트랜잭션의 모든 문은 이 트랜잭션에서 첫 번째 쿼리나 데이터 수정 문이 실행되기 전에 커밋된 행만 볼 수 있습니다. 동시에 실행되는 직렬화 가능 트랜잭션들의 읽기와 쓰기 패턴이, 그 트랜잭션들을 직렬로(한 번에 하나씩) 실행했다면 어떤 경우에도 일어날 수 없는 상황을 만들면, 그 가운데 하나가 `serialization_failure` 오류와 함께 롤백됩니다.

SQL 표준은 추가 수준 하나인 `READ UNCOMMITTED`를 정의합니다. PostgreSQL에서 `READ UNCOMMITTED`는 `READ COMMITTED`로 취급됩니다.

트랜잭션의 첫 번째 쿼리나 데이터 수정 문(`SELECT`, `INSERT`, `DELETE`, `UPDATE`, `MERGE`, `FETCH`, `COPY`)이 실행된 후에는 트랜잭션 격리 수준을 변경할 수 없습니다. 트랜잭션 격리와 동시성 제어에 관한 자세한 정보는 [13장](mvcc.md)을 참고하세요.

트랜잭션 접근 모드는 트랜잭션이 읽기/쓰기인지 읽기 전용인지를 결정합니다. 읽기/쓰기가 기본값입니다. 트랜잭션이 읽기 전용이면 다음 SQL 명령이 허용되지 않습니다. 쓰려는 테이블이 임시 테이블이 아닌 경우의 `INSERT`, `UPDATE`, `DELETE`, `MERGE`, `COPY FROM`, 모든 `CREATE`, `ALTER`, `DROP` 명령, `COMMENT`, `GRANT`, `REVOKE`, `TRUNCATE`, 그리고 실행하려는 명령이 여기에 나열된 것 가운데 하나인 경우의 `EXPLAIN ANALYZE`와 `EXECUTE`입니다. 이는 높은 수준에서의 읽기 전용 개념이며 디스크에 대한 모든 쓰기를 막는 것은 아닙니다.

`DEFERRABLE` 트랜잭션 속성은 트랜잭션이 `SERIALIZABLE`이면서 `READ ONLY`이기도 하지 않으면 아무 효과가 없습니다. 트랜잭션에 이 세 가지 속성을 모두 선택하면, 트랜잭션은 처음 스냅샷을 얻을 때 차단될 수 있지만, 그 후에는 `SERIALIZABLE` 트랜잭션의 일반적인 오버헤드 없이, 그리고 직렬화 실패의 원인이 되거나 직렬화 실패로 취소될 위험 없이 실행할 수 있습니다. 이 모드는 오래 실행되는 보고서나 백업에 적합합니다.

`SET TRANSACTION SNAPSHOT` 명령을 사용하면 새 트랜잭션이 기존 트랜잭션과 같은 *스냅샷*으로 실행될 수 있습니다. 기존 트랜잭션은 `pg_export_snapshot` 함수([9.29.5절](functions-admin.md#FUNCTIONS-SNAPSHOT-SYNCHRONIZATION) 참고)로 스냅샷을 내보낸 상태여야 합니다. 그 함수는 스냅샷 식별자를 반환하며, 어떤 스냅샷을 가져올지 지정하려면 그 식별자를 `SET TRANSACTION SNAPSHOT`에 주어야 합니다. 식별자는 이 명령에서 `'00000003-0000001B-1'`과 같이 문자열 리터럴로 써야 합니다. `SET TRANSACTION SNAPSHOT`은 트랜잭션의 첫 번째 쿼리나 데이터 수정 문(`SELECT`, `INSERT`, `DELETE`, `UPDATE`, `MERGE`, `FETCH`, `COPY`) 전, 즉 트랜잭션이 시작될 때만 실행할 수 있습니다. 또한 트랜잭션은 이미 `SERIALIZABLE`이나 `REPEATABLE READ` 격리 수준으로 설정되어 있어야 합니다(그렇지 않으면 `READ COMMITTED` 모드는 명령마다 새 스냅샷을 만들기 때문에 스냅샷이 즉시 버려집니다). 스냅샷을 가져오는 트랜잭션이 `SERIALIZABLE` 격리 수준을 사용하면, 스냅샷을 내보낸 트랜잭션도 그 격리 수준을 사용해야 합니다. 또한 읽기 전용이 아닌 직렬화 가능 트랜잭션은 읽기 전용 트랜잭션에서 스냅샷을 가져올 수 없습니다.

## 참고

`START TRANSACTION`이나 `BEGIN`을 먼저 실행하지 않고 `SET TRANSACTION`을 실행하면 경고가 발생하고 그 외에는 아무 효과가 없습니다.

원하는 `transaction_modes`를 `BEGIN`이나 `START TRANSACTION`에 대신 지정하여 `SET TRANSACTION`을 생략할 수 있습니다. 하지만 `SET TRANSACTION SNAPSHOT`에는 그 방법을 사용할 수 없습니다.

세션의 기본 트랜잭션 모드는 구성 매개변수 [default_transaction_isolation](runtime-config-client.md#GUC-DEFAULT-TRANSACTION-ISOLATION), [default_transaction_read_only](runtime-config-client.md#GUC-DEFAULT-TRANSACTION-READ-ONLY), [default_transaction_deferrable](runtime-config-client.md#GUC-DEFAULT-TRANSACTION-DEFERRABLE)을 통해서도 설정하거나 확인할 수 있습니다. (사실 `SET SESSION CHARACTERISTICS`는 `SET`으로 이 변수들을 설정하는 것을 더 장황하게 쓴 것일 뿐입니다.) 이는 구성 파일이나 `ALTER DATABASE` 등을 통해 기본값을 설정할 수 있다는 뜻입니다. 자세한 정보는 [19장](runtime-config.md)을 참고하세요.

현재 트랜잭션의 모드도 마찬가지로 구성 매개변수 [transaction_isolation](runtime-config-client.md#GUC-TRANSACTION-ISOLATION), [transaction_read_only](runtime-config-client.md#GUC-TRANSACTION-READ-ONLY), [transaction_deferrable](runtime-config-client.md#GUC-TRANSACTION-DEFERRABLE)을 통해 설정하거나 확인할 수 있습니다. 이 매개변수 가운데 하나를 설정하면 해당하는 `SET TRANSACTION` 옵션과 똑같이 동작하며, 언제 할 수 있는지에 관한 제한도 같습니다. 하지만 이 매개변수들은 구성 파일에서 설정하거나, 실행 중인 SQL이 아닌 다른 소스에서 설정할 수 없습니다.

## 예제

이미 존재하는 트랜잭션과 같은 스냅샷으로 새 트랜잭션을 시작하려면 먼저 기존 트랜잭션에서 스냅샷을 내보냅니다. 그러면 스냅샷 식별자가 반환됩니다. 예를 들면 다음과 같습니다.

```text
BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ;
SELECT pg_export_snapshot();
 pg_export_snapshot
---------------------
 00000003-0000001B-1
(1 row)
```

그런 다음 새로 연 트랜잭션을 시작할 때 `SET TRANSACTION SNAPSHOT` 명령에 스냅샷 식별자를 지정합니다.

```sql
BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ;
SET TRANSACTION SNAPSHOT '00000003-0000001B-1';
```

## 호환성 {#R1-SQL-SET-TRANSACTION-3}

PostgreSQL 확장인 `DEFERRABLE` 트랜잭션 모드와 `SET TRANSACTION SNAPSHOT` 형식을 제외하면 이 명령들은 SQL 표준에 정의되어 있습니다.

표준에서는 `SERIALIZABLE`이 기본 트랜잭션 격리 수준입니다. PostgreSQL에서는 보통 `READ COMMITTED`가 기본값이지만 위에서 언급한 대로 변경할 수 있습니다.

SQL 표준에는 이 명령들로 설정할 수 있는 다른 트랜잭션 특성이 하나 더 있는데, 진단 영역의 크기입니다. 이 개념은 임베디드 SQL에만 해당하므로 PostgreSQL 서버에는 구현되어 있지 않습니다.

SQL 표준은 연속된 `transaction_modes` 사이에 쉼표가 있어야 한다고 요구하지만, 역사적인 이유로 PostgreSQL은 쉼표를 생략할 수 있게 합니다.
