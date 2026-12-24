<!-- 원문: https://www.postgresql.org/docs/19/view-pg-locks.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 53.14. `pg_locks` {#VIEW-PG-LOCKS}

`pg_locks` 뷰는 데이터베이스 서버 안의 활성 프로세스가 유지하는 잠금에 관한 정보에 접근할 수 있게 해 줍니다. 잠금에 관한 추가 설명은 [13장](mvcc.md)을 참고하세요.

`pg_locks`에는 활성 상태인 잠글 수 있는 객체, 요청된 잠금 모드, 관련 프로세스마다 행이 하나씩 들어 있습니다. 따라서 여러 프로세스가 같은 잠글 수 있는 객체에 대한 잠금을 유지하거나 기다리고 있으면 그 객체가 여러 번 나타날 수 있습니다. 하지만 현재 잠금이 없는 객체는 전혀 나타나지 않습니다.

잠글 수 있는 객체에는 여러 가지 유형이 있습니다. 릴레이션 전체(예: 테이블), 릴레이션의 개별 페이지, 릴레이션의 개별 튜플, 트랜잭션 ID(가상 ID와 영구 ID 모두), 그리고 일반 데이터베이스 객체([`pg_description`](https://www.postgresql.org/docs/19/catalog-pg-description.html)이나 [`pg_depend`](https://www.postgresql.org/docs/19/catalog-pg-depend.html)에서와 같은 방식으로 클래스 OID와 객체 OID로 식별됨)입니다. 또한 릴레이션을 확장할 권리가 별도의 잠글 수 있는 객체로 표현되며, `pg_database.datfrozenxid`를 업데이트할 권리도 마찬가지입니다. 사용자 정의 의미가 있는 숫자에 대해 "권고" 잠금을 획득할 수도 있습니다.

**표 53.14. `pg_locks` 열**

| 열 타입<br>설명 |
| --- |
| `locktype text`<br>잠글 수 있는 객체의 유형입니다. `relation`, `extend`, `frozenid`, `page`, `tuple`, `transactionid`, `virtualxid`, `spectoken`, `object`, `userlock`, `advisory`, `applytransaction` 가운데 하나입니다. ([표 27.11](monitoring-stats.md#WAIT-EVENT-LOCK-TABLE)도 참고하세요.) |
| `database oid` ([`pg_database`](https://www.postgresql.org/docs/19/catalog-pg-database.html).`oid` 참조)<br>잠금 대상이 존재하는 데이터베이스의 OID입니다. 대상이 공유 객체이면 0이고, 대상이 트랜잭션 ID이면 null입니다 |
| `relation oid` ([`pg_class`](https://www.postgresql.org/docs/19/catalog-pg-class.html).`oid` 참조)<br>잠금의 대상인 릴레이션의 OID입니다. 대상이 릴레이션이나 릴레이션의 일부가 아니면 null입니다 |
| `page int4`<br>잠금의 대상인 릴레이션 안의 페이지 번호입니다. 대상이 릴레이션 페이지나 튜플이 아니면 null입니다 |
| `tuple int2`<br>잠금의 대상인 페이지 안의 튜플 번호입니다. 대상이 튜플이 아니면 null입니다 |
| `virtualxid text`<br>잠금의 대상인 트랜잭션의 가상 ID입니다. 대상이 가상 트랜잭션 ID가 아니면 null입니다. [67장](https://www.postgresql.org/docs/19/transactions.html)을 참고하세요 |
| `transactionid xid`<br>잠금의 대상인 트랜잭션의 ID입니다. 대상이 트랜잭션 ID가 아니면 null입니다. [67장](https://www.postgresql.org/docs/19/transactions.html) |
| `classid oid` ([`pg_class`](https://www.postgresql.org/docs/19/catalog-pg-class.html).`oid` 참조)<br>잠금 대상이 들어 있는 시스템 카탈로그의 OID입니다. 대상이 일반 데이터베이스 객체가 아니면 null입니다 |
| `objid oid` (임의의 OID 열 참조)<br>시스템 카탈로그 안에서 잠금 대상의 OID입니다. 대상이 일반 데이터베이스 객체가 아니면 null입니다 |
| `objsubid int2`<br>잠금의 대상인 열 번호입니다(`classid`와 `objid`는 테이블 자체를 가리킴). 대상이 다른 일반 데이터베이스 객체이면 0이고, 대상이 일반 데이터베이스 객체가 아니면 null입니다 |
| `virtualtransaction text`<br>이 잠금을 유지하거나 기다리고 있는 트랜잭션의 가상 ID입니다 |
| `pid int4`<br>이 잠금을 유지하거나 기다리고 있는 서버 프로세스의 프로세스 ID입니다. 준비된 트랜잭션이 잠금을 유지하고 있으면 null입니다 |
| `mode text`<br>이 프로세스가 유지하거나 원하는 잠금 모드의 이름입니다([13.3.1절](explicit-locking.md#LOCKING-TABLES)과 [13.2.3절](transaction-iso.md#XACT-SERIALIZABLE) 참고) |
| `granted bool`<br>잠금이 유지되고 있으면 true, 잠금을 기다리고 있으면 false입니다 |
| `fastpath bool`<br>잠금을 빠른 경로를 통해 획득했으면 true, 주 잠금 테이블을 통해 획득했으면 false입니다 |
| `waitstart timestamptz`<br>서버 프로세스가 이 잠금을 기다리기 시작한 시각입니다. 잠금이 유지되고 있으면 null입니다. `granted`가 `false`이더라도 대기가 시작된 후 아주 짧은 시간 동안 이 값이 null일 수 있다는 점에 유의하세요. |

`granted`는 표시된 프로세스가 유지하는 잠금을 나타내는 행에서 true입니다. false는 이 프로세스가 현재 이 잠금을 획득하려고 기다리고 있음을 나타내며, 이는 적어도 하나의 다른 프로세스가 같은 잠글 수 있는 객체에 대해 충돌하는 잠금 모드를 유지하거나 기다리고 있음을 의미합니다. 대기 중인 프로세스는 다른 잠금이 해제될 때까지(또는 교착 상태 상황이 감지될 때까지) 잠듭니다. 단일 프로세스는 한 번에 최대 하나의 잠금만 획득하려고 기다릴 수 있습니다.

트랜잭션을 실행하는 내내 서버 프로세스는 그 트랜잭션의 가상 트랜잭션 ID에 대한 배타적 잠금을 유지합니다. 트랜잭션에 영구 ID가 할당되면(이는 보통 트랜잭션이 데이터베이스의 상태를 변경하는 경우에만 일어납니다), 트랜잭션이 끝날 때까지 그 영구 트랜잭션 ID에 대한 배타적 잠금도 유지합니다. 프로세스가 다른 트랜잭션이 끝나기를 특별히 기다려야 할 때는, 그 다른 트랜잭션의 ID(상황에 따라 가상 ID 또는 영구 ID)에 대한 공유 잠금을 획득하려고 시도하는 방식으로 기다립니다. 이는 다른 트랜잭션이 종료되어 잠금을 해제할 때만 성공합니다.

튜플은 잠글 수 있는 객체 유형이지만 행 수준 잠금에 관한 정보는 메모리가 아니라 디스크에 저장되므로, 행 수준 잠금은 보통 이 뷰에 나타나지 않습니다. 프로세스가 행 수준 잠금을 기다리고 있으면, 보통 그 행 잠금의 현재 보유자의 영구 트랜잭션 ID를 기다리는 것으로 뷰에 나타납니다.

투기적 삽입 잠금은 트랜잭션 ID와 투기적 삽입 토큰으로 구성됩니다. 투기적 삽입 토큰은 `objid` 열에 표시됩니다.

권고 잠금은 하나의 `bigint` 값이나 두 개의 정수 값으로 구성된 키에 대해 획득할 수 있습니다. `bigint` 키는 상위 절반이 `classid` 열에, 하위 절반이 `objid` 열에 표시되고 `objsubid`가 1과 같습니다. 원래의 `bigint` 값은 표현식 `(classid::bigint << 32) | objid::bigint`로 다시 조립할 수 있습니다. 정수 키는 첫 번째 키가 `classid` 열에, 두 번째 키가 `objid` 열에 표시되고 `objsubid`가 2와 같습니다. 키의 실제 의미는 사용자에게 달려 있습니다. 권고 잠금은 각 데이터베이스에 한정되므로 `database` 열은 권고 잠금에서 의미가 있습니다.

적용 트랜잭션 잠금은 논리적 복제에서 병렬 모드로 트랜잭션을 적용하는 데 사용됩니다. 원격 트랜잭션 ID는 `transactionid` 열에 표시됩니다. `objsubid`는 잠금 하위 유형을 표시하며, 변경 사항의 집합을 동기화하는 데 사용하는 잠금이면 0이고, 커밋 순서를 보장하기 위해 트랜잭션이 끝나기를 기다리는 데 사용하는 잠금이면 1입니다.

`pg_locks`는 현재 데이터베이스와 관련된 잠금만이 아니라 데이터베이스 클러스터의 모든 잠금에 대한 전역 뷰를 제공합니다. `relation` 열을 [`pg_class`](https://www.postgresql.org/docs/19/catalog-pg-class.html).`oid`와 조인하여 잠긴 릴레이션을 식별할 수 있지만, 이는 현재 데이터베이스의 릴레이션(`database` 열이 현재 데이터베이스의 OID이거나 0인 릴레이션)에 대해서만 올바르게 작동합니다.

`pid` 열을 [`pg_stat_activity`](monitoring-stats.md#MONITORING-PG-STAT-ACTIVITY-VIEW) 뷰의 `pid` 열과 조인하여 각 잠금을 유지하거나 기다리는 세션에 관한 추가 정보를 얻을 수 있습니다. 예를 들면 다음과 같습니다

```sql
SELECT * FROM pg_locks pl LEFT JOIN pg_stat_activity psa
    ON pl.pid = psa.pid;
```

또한 준비된 트랜잭션을 사용하고 있으면, `virtualtransaction` 열을 [`pg_prepared_xacts`](view-pg-prepared-xacts.md) 뷰의 `transaction` 열과 조인하여 잠금을 유지하는 준비된 트랜잭션에 관한 추가 정보를 얻을 수 있습니다. (준비된 트랜잭션은 절대 잠금을 기다릴 수 없지만, 실행하는 동안 획득한 잠금을 계속 유지합니다.) 예를 들면 다음과 같습니다.

```sql
SELECT * FROM pg_locks pl LEFT JOIN pg_prepared_xacts ppx
    ON pl.virtualtransaction = '-1/' || ppx.transaction;
```

`pg_locks`를 자기 자신과 조인하여 어떤 프로세스가 어떤 다른 프로세스를 막고 있는지에 관한 정보를 얻을 수 있지만, 세부 사항까지 올바르게 하기는 매우 어렵습니다. 그런 쿼리에는 어떤 잠금 모드가 어떤 다른 잠금 모드와 충돌하는지에 관한 지식을 담아야 합니다. 더 나쁜 점은 `pg_locks` 뷰가 잠금 대기 큐에서 어떤 프로세스가 어떤 다른 프로세스보다 앞에 있는지에 관한 정보나, 어떤 프로세스가 어떤 다른 클라이언트 세션을 대신하여 실행되는 병렬 워커인지에 관한 정보를 노출하지 않는다는 것입니다. 대기 중인 프로세스가 어떤 프로세스 뒤에서 막혀 있는지 식별하려면 `pg_blocking_pids()` 함수([표 9.72](functions-info.md#FUNCTIONS-INFO-SESSION-TABLE) 참고)를 사용하는 것이 더 좋습니다.

`pg_locks` 뷰는 서로 별개의 시스템인 일반 잠금 관리자와 술어 잠금 관리자 양쪽의 데이터를 표시합니다. 또한 일반 잠금 관리자는 자신의 잠금을 일반 잠금과 *빠른 경로* 잠금으로 세분합니다. 이 데이터가 완전히 일관된다고는 보장되지 않습니다. 뷰를 쿼리하면, 빠른 경로 잠금(`fastpath` = `true`)에 관한 데이터는 전체 잠금 관리자의 상태를 동결하지 않고 한 번에 한 백엔드씩 수집되므로, 정보를 수집하는 동안 잠금이 획득되거나 해제될 수 있습니다. 하지만 이런 잠금은 현재 걸려 있는 다른 어떤 잠금과도 충돌하지 않는 것으로 알려져 있다는 점에 유의하세요. 모든 백엔드에 빠른 경로 잠금을 쿼리한 뒤에, 일반 잠금 관리자의 나머지 부분을 하나의 단위로 잠그고 남은 모든 잠금의 일관된 스냅숏을 원자적 동작으로 수집합니다. 일반 잠금 관리자의 잠금을 해제한 뒤에는 술어 잠금 관리자를 비슷하게 잠그고 모든 술어 잠금을 원자적 동작으로 수집합니다. 따라서 빠른 경로 잠금을 제외하면 각 잠금 관리자는 일관된 결과 집합을 제공하지만, 두 잠금 관리자를 동시에 잠그지는 않으므로 일반 잠금 관리자를 조회한 뒤부터 술어 잠금 관리자를 조회하기 전까지 잠금이 획득되거나 해제될 수 있습니다.

이 뷰에 매우 자주 접근하면 일반 잠금 관리자나 술어 잠금 관리자를 잠그는 것이 데이터베이스 성능에 어느 정도 영향을 줄 수 있습니다. 잠금은 잠금 관리자에서 데이터를 얻는 데 필요한 최소한의 시간 동안만 유지되지만, 이것으로 성능에 영향을 줄 가능성이 완전히 사라지는 것은 아닙니다.
