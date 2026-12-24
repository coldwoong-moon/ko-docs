<!-- 원문: https://www.postgresql.org/docs/19/explicit-locking.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 13.3. 명시적 잠금 {#EXPLICIT-LOCKING}

PostgreSQL은 테이블의 데이터에 대한 동시 접근을 제어하는 여러 잠금 모드를 제공합니다. 이 모드들은 MVCC가 원하는 동작을 제공하지 않는 상황에서 애플리케이션이 제어하는 잠금에 사용할 수 있습니다. 또한 대부분의 PostgreSQL 명령은 명령이 실행되는 동안 참조하는 테이블이 삭제되거나 호환되지 않는 방식으로 수정되지 않도록 적절한 모드의 잠금을 자동으로 획득합니다. (예를 들어 `TRUNCATE`는 같은 테이블에 대한 다른 작업과 동시에 안전하게 실행할 수 없으므로, 이를 강제하기 위해 테이블에 `ACCESS EXCLUSIVE` 잠금을 획득합니다.)

데이터베이스 서버에서 현재 유지되고 있는 잠금 목록을 살펴보려면 [`pg_locks`](https://www.postgresql.org/docs/19/view-pg-locks.html) 시스템 뷰를 사용하세요. 잠금 관리자 하위 시스템의 상태를 모니터링하는 방법에 관한 자세한 정보는 [27장](monitoring.md)을 참고하세요.

## 13.3.1. 테이블 수준 잠금 {#LOCKING-TABLES}

아래 목록은 사용할 수 있는 잠금 모드와 PostgreSQL이 이를 자동으로 사용하는 상황을 보여 줍니다. [LOCK](sql-lock.md) 명령을 사용하여 이 잠금 가운데 어느 것이든 명시적으로 획득할 수도 있습니다. 이름에 "row"라는 단어가 들어 있더라도 이 잠금 모드들은 모두 테이블 수준 잠금이라는 점을 기억하세요. 잠금 모드의 이름은 역사적인 것입니다. 이름은 어느 정도 각 잠금 모드의 일반적인 사용법을 반영하지만 의미는 모두 같습니다. 한 잠금 모드와 다른 잠금 모드의 유일한 실제 차이는 각 모드가 충돌하는 잠금 모드의 집합입니다([표 13.2](#TABLE-LOCK-COMPATIBILITY) 참고). 두 트랜잭션은 같은 테이블에 충돌하는 모드의 잠금을 동시에 보유할 수 없습니다. (하지만 트랜잭션은 자기 자신과 절대 충돌하지 않습니다. 예를 들어 같은 테이블에 `ACCESS EXCLUSIVE` 잠금을 획득하고 나중에 `ACCESS SHARE` 잠금을 획득할 수 있습니다.) 충돌하지 않는 잠금 모드는 많은 트랜잭션이 동시에 보유할 수 있습니다. 특히 일부 잠금 모드는 자기 자신과 충돌하고(예를 들어 `ACCESS EXCLUSIVE` 잠금은 한 번에 둘 이상의 트랜잭션이 보유할 수 없음) 다른 잠금 모드는 자기 자신과 충돌하지 않는다는(예를 들어 `ACCESS SHARE` 잠금은 여러 트랜잭션이 보유할 수 있음) 점에 주목하세요.

**테이블 수준 잠금 모드**

`ACCESS SHARE` (`AccessShareLock`)
:   `ACCESS EXCLUSIVE` 잠금 모드와만 충돌합니다.

    `SELECT` 명령은 참조하는 테이블에 이 모드의 잠금을 획득합니다. 일반적으로 테이블을 *읽기만* 하고 수정하지 않는 모든 쿼리는 이 잠금 모드를 획득합니다.

`ROW SHARE` (`RowShareLock`)
:   `EXCLUSIVE`와 `ACCESS EXCLUSIVE` 잠금 모드와 충돌합니다.

    `SELECT` 명령은 `FOR UPDATE`, `FOR NO KEY UPDATE`, `FOR SHARE`, `FOR KEY SHARE` 옵션 가운데 하나가 지정된 모든 테이블에 이 모드의 잠금을 획득합니다(명시적 `FOR ...` 잠금 옵션 없이 참조된 다른 테이블에 대한 `ACCESS SHARE` 잠금에 더하여).

`ROW EXCLUSIVE` (`RowExclusiveLock`)
:   `SHARE`, `SHARE ROW EXCLUSIVE`, `EXCLUSIVE`, `ACCESS EXCLUSIVE` 잠금 모드와 충돌합니다.

    `UPDATE`, `DELETE`, `INSERT`, `MERGE` 명령은 대상 테이블에 이 잠금 모드를 획득합니다(참조된 다른 테이블에 대한 `ACCESS SHARE` 잠금에 더하여). 일반적으로 테이블의 *데이터를 수정하는* 모든 명령이 이 잠금 모드를 획득합니다.

`SHARE UPDATE EXCLUSIVE` (`ShareUpdateExclusiveLock`)
:   `SHARE UPDATE EXCLUSIVE`, `SHARE`, `SHARE ROW EXCLUSIVE`, `EXCLUSIVE`, `ACCESS EXCLUSIVE` 잠금 모드와 충돌합니다. 이 모드는 동시 스키마 변경과 `VACUUM` 실행으로부터 테이블을 보호합니다.

    `VACUUM`(`FULL` 없이), `ANALYZE`, `CREATE INDEX CONCURRENTLY`, `CREATE STATISTICS`, `COMMENT ON`, `REINDEX CONCURRENTLY`와 특정 [`ALTER INDEX`](sql-alterindex.md) 및 [`ALTER TABLE`](sql-altertable.md) 변형이 획득합니다(전체 내용은 이 명령들의 문서를 참고하세요).

`SHARE` (`ShareLock`)
:   `ROW EXCLUSIVE`, `SHARE UPDATE EXCLUSIVE`, `SHARE ROW EXCLUSIVE`, `EXCLUSIVE`, `ACCESS EXCLUSIVE` 잠금 모드와 충돌합니다. 이 모드는 동시 데이터 변경으로부터 테이블을 보호합니다.

    `CREATE INDEX`(`CONCURRENTLY` 없이)가 획득합니다.

`SHARE ROW EXCLUSIVE` (`ShareRowExclusiveLock`)
:   `ROW EXCLUSIVE`, `SHARE UPDATE EXCLUSIVE`, `SHARE`, `SHARE ROW EXCLUSIVE`, `EXCLUSIVE`, `ACCESS EXCLUSIVE` 잠금 모드와 충돌합니다. 이 모드는 동시 데이터 변경으로부터 테이블을 보호하며, 자기 배타적이므로 한 번에 한 세션만 보유할 수 있습니다.

    `CREATE TRIGGER`와 [`ALTER TABLE`](sql-altertable.md)의 일부 형식이 획득합니다.

`EXCLUSIVE` (`ExclusiveLock`)
:   `ROW SHARE`, `ROW EXCLUSIVE`, `SHARE UPDATE EXCLUSIVE`, `SHARE`, `SHARE ROW EXCLUSIVE`, `EXCLUSIVE`, `ACCESS EXCLUSIVE` 잠금 모드와 충돌합니다. 이 모드는 동시 `ACCESS SHARE` 잠금만 허용합니다. 즉, 이 잠금 모드를 보유한 트랜잭션과 병렬로 테이블 읽기만 진행할 수 있습니다.

    `REFRESH MATERIALIZED VIEW CONCURRENTLY`가 획득합니다.

`ACCESS EXCLUSIVE` (`AccessExclusiveLock`)
:   모든 모드의 잠금(`ACCESS SHARE`, `ROW SHARE`, `ROW EXCLUSIVE`, `SHARE UPDATE EXCLUSIVE`, `SHARE`, `SHARE ROW EXCLUSIVE`, `EXCLUSIVE`, `ACCESS EXCLUSIVE`)과 충돌합니다. 이 모드는 보유자가 어떤 방식으로든 테이블에 접근하는 유일한 트랜잭션임을 보장합니다.

    `DROP TABLE`, `TRUNCATE`, `REINDEX`, `CLUSTER`, `VACUUM FULL`, `REFRESH MATERIALIZED VIEW`(`CONCURRENTLY` 없이) 명령이 획득합니다. `REPACK`도 이 잠금 모드를 획득합니다. `CONCURRENTLY`와 함께 실행하면 `REPACK`은 테이블과 인덱스 파일을 교체하는 동안에만 이 잠금을 획득합니다. `ALTER INDEX`와 `ALTER TABLE`의 많은 형식도 이 수준의 잠금을 획득합니다. 이는 모드를 명시적으로 지정하지 않은 `LOCK TABLE` 문의 기본 잠금 모드이기도 합니다.

!!! tip "Tip"

    `ACCESS EXCLUSIVE` 잠금만 `SELECT`(`FOR UPDATE/SHARE` 없이) 문을 차단합니다.

잠금은 한번 획득하면 보통 트랜잭션이 끝날 때까지 유지됩니다. 하지만 세이브포인트를 설정한 후에 잠금을 획득했으면, 그 세이브포인트로 롤백할 때 잠금이 즉시 해제됩니다. 이는 `ROLLBACK`이 세이브포인트 이후 명령의 모든 효과를 취소한다는 원칙과 일치합니다. PL/pgSQL 예외 블록 안에서 획득한 잠금도 마찬가지입니다. 오류로 블록을 벗어나면 그 안에서 획득한 잠금이 해제됩니다.

<a id="TABLE-LOCK-COMPATIBILITY"></a>**표 13.2. 충돌하는 잠금 모드**

| 요청한 잠금 모드 | 기존 잠금 모드<br>`ACCESS SHARE` | `ROW SHARE` | `ROW EXCL.` | `SHARE UPDATE EXCL.` | `SHARE` | `SHARE ROW EXCL.` | `EXCL.` | `ACCESS EXCL.` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `ACCESS SHARE` |  |  |  |  |  |  |  | X |
| `ROW SHARE` |  |  |  |  |  |  | X | X |
| `ROW EXCL.` |  |  |  |  | X | X | X | X |
| `SHARE UPDATE EXCL.` |  |  |  | X | X | X | X | X |
| `SHARE` |  |  | X | X |  | X | X | X |
| `SHARE ROW EXCL.` |  |  | X | X | X | X | X | X |
| `EXCL.` |  | X | X | X | X | X | X | X |
| `ACCESS EXCL.` | X | X | X | X | X | X | X | X |

## 13.3.2. 행 수준 잠금 {#LOCKING-ROWS}

테이블 수준 잠금 외에 행 수준 잠금이 있으며, 아래에 PostgreSQL이 이를 자동으로 사용하는 상황과 함께 나열되어 있습니다. 행 수준 잠금 충돌의 전체 표는 [표 13.3](#ROW-LOCK-COMPATIBILITY)을 참고하세요. 트랜잭션은 서로 다른 서브트랜잭션에서도 같은 행에 충돌하는 잠금을 보유할 수 있지만, 그 외에는 두 트랜잭션이 같은 행에 충돌하는 잠금을 절대 보유할 수 없다는 점에 유의하세요. 행 수준 잠금은 데이터 쿼리에 영향을 주지 않으며, 같은 행에 대한 *쓰기와 잠금만* 차단합니다. 행 수준 잠금은 테이블 수준 잠금처럼 트랜잭션이 끝날 때나 세이브포인트로 롤백하는 동안 해제됩니다.

**행 수준 잠금 모드**

`FOR UPDATE`
:   `FOR UPDATE`는 `SELECT` 문이 가져온 행을 갱신하려는 것처럼 잠그게 합니다. 이렇게 하면 현재 트랜잭션이 끝날 때까지 다른 트랜잭션이 그 행을 잠그거나 수정하거나 삭제하지 못합니다. 즉, 이 행들에 `UPDATE`, `DELETE`, `SELECT FOR UPDATE`, `SELECT FOR NO KEY UPDATE`, `SELECT FOR SHARE`, `SELECT FOR KEY SHARE`를 시도하는 다른 트랜잭션은 현재 트랜잭션이 끝날 때까지 차단됩니다. 반대로 `SELECT FOR UPDATE`는 같은 행에 이 명령 가운데 하나를 실행한 동시 트랜잭션을 기다린 다음, 갱신된 행을 잠그고 반환합니다(행이 삭제되었으면 행을 반환하지 않음). 하지만 `REPEATABLE READ`나 `SERIALIZABLE` 트랜잭션 안에서는 잠글 행이 트랜잭션이 시작된 이후 변경되었으면 오류가 발생합니다. 추가 설명은 [13.4절](applevel-consistency.md)을 참고하세요.

    `FOR UPDATE` 잠금 모드는 행에 대한 모든 `DELETE`와 특정 열의 값을 수정하는 `UPDATE`도 획득합니다. 현재 `UPDATE`의 경우에 고려되는 열 집합은 외래 키에 사용할 수 있는 고유 인덱스가 있는 열입니다(따라서 부분 인덱스와 표현식 인덱스는 고려되지 않습니다). 하지만 이는 향후 바뀔 수 있습니다.

`FOR NO KEY UPDATE`
:   `FOR UPDATE`와 비슷하게 동작하지만 획득하는 잠금이 더 약합니다. 이 잠금은 같은 행에 잠금을 획득하려는 `SELECT FOR KEY SHARE` 명령을 차단하지 않습니다. 이 잠금 모드는 `FOR UPDATE` 잠금을 획득하지 않는 모든 `UPDATE`도 획득합니다.

`FOR SHARE`
:   `FOR NO KEY UPDATE`와 비슷하게 동작하지만, 가져온 각 행에 배타적 잠금이 아니라 공유 잠금을 획득합니다. 공유 잠금은 다른 트랜잭션이 이 행들에 `UPDATE`, `DELETE`, `SELECT FOR UPDATE`, `SELECT FOR NO KEY UPDATE`를 수행하지 못하게 차단하지만, `SELECT FOR SHARE`나 `SELECT FOR KEY SHARE`를 수행하는 것은 막지 않습니다.

`FOR KEY SHARE`
:   `FOR SHARE`와 비슷하게 동작하지만 잠금이 더 약합니다. `SELECT FOR UPDATE`는 차단되지만 `SELECT FOR NO KEY UPDATE`는 차단되지 않습니다. 키 공유 잠금은 다른 트랜잭션이 `DELETE`나 키 값을 변경하는 `UPDATE`를 수행하지 못하게 차단하지만, 다른 `UPDATE`는 차단하지 않으며, `SELECT FOR NO KEY UPDATE`, `SELECT FOR SHARE`, `SELECT FOR KEY SHARE`도 막지 않습니다.

PostgreSQL은 수정된 행에 관한 정보를 메모리에 기억하지 않으므로 한 번에 잠글 수 있는 행의 수에는 제한이 없습니다. 하지만 행을 잠그면 디스크 쓰기가 발생할 수 있습니다. 예를 들어 `SELECT FOR UPDATE`는 선택한 행을 잠긴 것으로 표시하기 위해 수정하므로 디스크 쓰기가 발생합니다.

<a id="ROW-LOCK-COMPATIBILITY"></a>**표 13.3. 충돌하는 행 수준 잠금**

| 요청한 잠금 모드 | 현재 잠금 모드<br>FOR KEY SHARE | FOR SHARE | FOR NO KEY UPDATE | FOR UPDATE |
| --- | --- | --- | --- | --- |
| FOR KEY SHARE |  |  |  | X |
| FOR SHARE |  |  | X | X |
| FOR NO KEY UPDATE |  | X | X | X |
| FOR UPDATE | X | X | X | X |

## 13.3.3. 페이지 수준 잠금 {#LOCKING-PAGES}

테이블 잠금과 행 잠금 외에, 페이지 수준 공유/배타적 잠금이 공유 버퍼 풀에 있는 테이블 페이지에 대한 읽기/쓰기 접근을 제어하는 데 사용됩니다. 이 잠금은 행을 가져오거나 갱신한 직후 즉시 해제됩니다. 애플리케이션 개발자는 보통 페이지 수준 잠금에 신경 쓸 필요가 없지만, 완전성을 위해 여기에서 언급합니다.

## 13.3.4. 교착 상태 {#LOCKING-DEADLOCKS}

명시적 잠금을 사용하면 둘 이상의 트랜잭션이 각각 상대방이 원하는 잠금을 보유하는 *교착 상태*의 가능성이 높아질 수 있습니다. 예를 들어 트랜잭션 1이 테이블 A에 배타적 잠금을 획득한 다음 테이블 B에 배타적 잠금을 획득하려고 하는데, 트랜잭션 2가 이미 테이블 B를 배타적으로 잠갔고 이제 테이블 A에 배타적 잠금을 원하면, 어느 쪽도 진행할 수 없습니다. PostgreSQL은 교착 상태를 자동으로 감지하고, 관련된 트랜잭션 가운데 하나를 중단하여 다른 트랜잭션이 완료될 수 있게 함으로써 해결합니다. (정확히 어느 트랜잭션이 중단될지는 예측하기 어려우며 이에 의존해서는 안 됩니다.)

교착 상태는 행 수준 잠금의 결과로도 발생할 수 있다는 점에 유의하세요(따라서 명시적 잠금을 사용하지 않더라도 발생할 수 있습니다). 두 동시 트랜잭션이 테이블을 수정하는 경우를 생각해 보세요. 첫 번째 트랜잭션이 다음을 실행합니다.

```text
UPDATE accounts SET balance = balance + 100.00 WHERE acctnum = 11111;
```

이는 지정한 계좌 번호의 행에 행 수준 잠금을 획득합니다. 그런 다음 두 번째 트랜잭션이 다음을 실행합니다.

```text
UPDATE accounts SET balance = balance + 100.00 WHERE acctnum = 22222;
UPDATE accounts SET balance = balance - 100.00 WHERE acctnum = 11111;
```

첫 번째 `UPDATE` 문은 지정한 행에 행 수준 잠금을 성공적으로 획득하므로 그 행을 갱신하는 데 성공합니다. 하지만 두 번째 `UPDATE` 문은 갱신하려는 행이 이미 잠겨 있음을 발견하므로, 잠금을 획득한 트랜잭션이 완료되기를 기다립니다. 트랜잭션 2는 이제 실행을 계속하기 전에 트랜잭션 1이 완료되기를 기다리고 있습니다. 이제 트랜잭션 1이 다음을 실행합니다.

```text
UPDATE accounts SET balance = balance - 100.00 WHERE acctnum = 22222;
```

트랜잭션 1은 지정한 행에 행 수준 잠금을 획득하려고 하지만, 트랜잭션 2가 이미 그런 잠금을 보유하고 있으므로 그럴 수 없습니다. 따라서 트랜잭션 2가 완료되기를 기다립니다. 이렇게 트랜잭션 1은 트랜잭션 2에 의해 차단되고, 트랜잭션 2는 트랜잭션 1에 의해 차단되는 교착 상태가 됩니다. PostgreSQL은 이 상황을 감지하고 트랜잭션 가운데 하나를 중단합니다.

교착 상태에 대한 최선의 방어는 일반적으로 데이터베이스를 사용하는 모든 애플리케이션이 여러 객체에 대한 잠금을 일관된 순서로 획득하도록 하여 교착 상태를 피하는 것입니다. 위의 예제에서 두 트랜잭션이 같은 순서로 행을 갱신했다면 교착 상태가 발생하지 않았을 것입니다. 또한 트랜잭션에서 객체에 처음 획득하는 잠금이 그 객체에 필요하게 될 가장 제한적인 모드가 되도록 해야 합니다. 이를 미리 확인하는 것이 현실적이지 않으면, 교착 상태로 중단된 트랜잭션을 재시도하여 교착 상태를 그때그때 처리할 수 있습니다.

교착 상태가 감지되지 않는 한, 테이블 수준 잠금이나 행 수준 잠금을 얻으려는 트랜잭션은 충돌하는 잠금이 해제되기를 무기한 기다립니다. 이는 애플리케이션이 트랜잭션을 오랫동안(예: 사용자 입력을 기다리는 동안) 열어 두는 것이 나쁜 생각이라는 의미입니다.

## 13.3.5. 권고 잠금 {#ADVISORY-LOCKS}

PostgreSQL은 애플리케이션이 정의한 의미를 가진 잠금을 만드는 수단을 제공합니다. 시스템이 이 잠금의 사용을 강제하지 않으므로 *권고 잠금*이라고 합니다. 올바르게 사용하는 것은 애플리케이션의 몫입니다. 권고 잠금은 MVCC 모델에 잘 맞지 않는 잠금 전략에 유용할 수 있습니다. 예를 들어 권고 잠금의 일반적인 용도는 이른바 "플랫 파일" 데이터 관리 시스템에 전형적인 비관적 잠금 전략을 에뮬레이션하는 것입니다. 같은 목적으로 테이블에 저장된 플래그를 사용할 수도 있지만, 권고 잠금은 더 빠르고, 테이블 부풀음을 피하며, 세션이 끝날 때 서버가 자동으로 정리합니다.

PostgreSQL에서 권고 잠금을 획득하는 방법은 세션 수준과 트랜잭션 수준의 두 가지입니다. 세션 수준에서 획득한 권고 잠금은 명시적으로 해제하거나 세션이 끝날 때까지 유지됩니다. 표준 잠금 요청과 달리 세션 수준 권고 잠금 요청은 트랜잭션 의미를 따르지 않습니다. 나중에 롤백되는 트랜잭션 중에 획득한 잠금은 롤백 후에도 여전히 유지되며, 마찬가지로 호출한 트랜잭션이 나중에 실패하더라도 잠금 해제는 유효합니다. 소유 프로세스는 잠금을 여러 번 획득할 수 있습니다. 완료된 각 잠금 요청마다 대응하는 잠금 해제 요청이 있어야 잠금이 실제로 해제됩니다. 반면 트랜잭션 수준 잠금 요청은 일반적인 잠금 요청과 더 비슷하게 동작합니다. 트랜잭션이 끝날 때 자동으로 해제되며 명시적 잠금 해제 연산이 없습니다. 권고 잠금을 단기간 사용할 때는 이 동작이 세션 수준 동작보다 편리한 경우가 많습니다. 같은 권고 잠금 식별자에 대한 세션 수준과 트랜잭션 수준 잠금 요청은 예상대로 서로를 차단합니다. 세션이 이미 주어진 권고 잠금을 보유하고 있으면, 다른 세션이 그 잠금을 기다리고 있더라도 그 세션의 추가 요청은 항상 성공합니다. 이는 기존에 보유한 잠금과 새 요청이 세션 수준인지 트랜잭션 수준인지에 관계없이 그렇습니다.

PostgreSQL의 모든 잠금처럼, 어떤 세션이든 현재 보유하고 있는 권고 잠금의 전체 목록은 [`pg_locks`](https://www.postgresql.org/docs/19/view-pg-locks.html) 시스템 뷰에서 찾을 수 있습니다.

권고 잠금과 일반 잠금은 모두 공유 메모리 풀에 저장되며, 그 크기는 구성 변수 [max_locks_per_transaction](runtime-config-locks.md#GUC-MAX-LOCKS-PER-TRANSACTION)과 [max_connections](runtime-config-connection.md#GUC-MAX-CONNECTIONS)로 정의됩니다. 이 메모리를 고갈시키지 않도록 주의해야 합니다. 그러지 않으면 서버가 어떤 잠금도 부여할 수 없게 됩니다. 이 때문에 서버가 부여할 수 있는 권고 잠금의 수에 상한이 생기며, 서버 구성에 따라 일반적으로 수만에서 수십만 개입니다.

권고 잠금 방법을 사용하는 특정한 경우, 특히 명시적 정렬과 `LIMIT` 절이 관련된 쿼리에서는, SQL 표현식이 평가되는 순서 때문에 획득하는 잠금을 제어하는 데 주의해야 합니다. 예를 들면 다음과 같습니다.

```text
SELECT pg_advisory_lock(id) FROM foo WHERE id = 12345; -- ok
SELECT pg_advisory_lock(id) FROM foo WHERE id > 12345 LIMIT 100; -- danger!
SELECT pg_advisory_lock(q.id) FROM
(
  SELECT id FROM foo WHERE id > 12345 LIMIT 100
) q; -- ok
```

위의 쿼리에서 두 번째 형식은 위험합니다. 잠금 함수가 실행되기 전에 `LIMIT`가 적용된다고 보장되지 않기 때문입니다. 이 때문에 애플리케이션이 예상하지 않은 일부 잠금이 획득될 수 있고, 따라서 (세션을 끝낼 때까지) 해제하지 못하게 됩니다. 애플리케이션의 관점에서 그런 잠금은 방치된 상태가 되지만, `pg_locks`에서는 여전히 볼 수 있습니다.

권고 잠금을 조작하기 위해 제공되는 함수는 [9.29.10절](functions-admin.md#FUNCTIONS-ADVISORY-LOCKS)에 설명되어 있습니다.
