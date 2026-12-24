<!-- 원문: https://www.postgresql.org/docs/19/pgrowlocks.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.32. pgrowlocks: 테이블의 행 잠금 정보 표시 {#PGROWLOCKS}

`pgrowlocks` 모듈은 지정한 테이블의 행 잠금 정보를 보여 주는 함수를 제공합니다.

기본적으로 사용은 슈퍼유저, `pg_stat_scan_tables` 역할의 권한을 가진 역할, 그리고 테이블에 대한 `SELECT` 권한이 있는 사용자로 제한됩니다.

## F.32.1. 개요 {#PGROWLOCKS-OVERVIEW}

```text
pgrowlocks(text) returns setof record
```

매개변수는 테이블의 이름입니다. 결과는 레코드 집합이며, 테이블 안의 잠긴 행마다 한 행이 있습니다. 출력 열은 [표 F.22](#PGROWLOCKS-COLUMNS)에 나와 있습니다.

<a id="PGROWLOCKS-COLUMNS"></a>**표 F.22. `pgrowlocks` 출력 열**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `locked_row` | `tid` | 잠긴 행의 튜플 ID(TID)입니다 |
| `locker` | `xid` | 잠금 보유자의 트랜잭션 ID, 또는 다중 트랜잭션인 경우 multixact ID입니다. [67.1절](https://www.postgresql.org/docs/19/transaction-id.html)을 참고하세요 |
| `multi` | `boolean` | 잠금 보유자가 다중 트랜잭션이면 true입니다 |
| `xids` | `xid[]` | 잠금 보유자들의 트랜잭션 ID입니다(다중 트랜잭션이면 둘 이상) |
| `modes` | `text[]` | 잠금 보유자들의 잠금 모드(다중 트랜잭션이면 둘 이상)로, `For Key Share`, `For Share`, `For No Key Update`, `No Key Update`, `For Update`, `Update`의 배열입니다. |
| `pids` | `integer[]` | 잠금을 보유한 백엔드들의 프로세스 ID입니다(다중 트랜잭션이면 둘 이상) |

`pgrowlocks`는 대상 테이블에 대해 `AccessShareLock`을 획득하고 각 행을 하나씩 읽어 행 잠금 정보를 수집합니다. 이는 큰 테이블에서는 그다지 빠르지 않습니다. 다음에 유의하세요.

1.  테이블에 `ACCESS EXCLUSIVE` 잠금이 걸려 있으면 `pgrowlocks`는 차단됩니다.

2.  `pgrowlocks`는 그 자체로 일관된 스냅숏을 생성한다고 보장되지 않습니다. 실행 중에 새 행 잠금이 걸리거나 기존 잠금이 해제될 수 있습니다.

`pgrowlocks`는 잠긴 행의 내용을 보여 주지 않습니다. 행의 내용도 동시에 살펴보고 싶다면 다음과 같이 할 수 있습니다.

```sql
SELECT * FROM accounts AS a, pgrowlocks('accounts') AS p
  WHERE p.locked_row = a.ctid;
```

하지만 이런 쿼리는 매우 비효율적이라는 점에 주의하세요.

## F.32.2. 출력 예 {#PGROWLOCKS-SAMPLE-OUTPUT}

```text
=# SELECT * FROM pgrowlocks('t1');
 locked_row | locker | multi | xids  |     modes      |  pids
------------+--------+-------+-------+----------------+--------
 (0,1)      |    609 | f     | {609} | {"For Share"}  | {3161}
 (0,2)      |    609 | f     | {609} | {"For Share"}  | {3161}
 (0,3)      |    607 | f     | {607} | {"For Update"} | {3107}
 (0,4)      |    607 | f     | {607} | {"For Update"} | {3107}
(4 rows)
```

## F.32.3. 저자 {#PGROWLOCKS-AUTHOR}

Tatsuo Ishii
