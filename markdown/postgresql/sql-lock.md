<!-- 원문: https://www.postgresql.org/docs/19/sql-lock.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# LOCK {#SQL-LOCK}

LOCK: 테이블을 잠급니다

## 개요

```text
LOCK [ TABLE ] [ ONLY ] name [ * ] [, ...] [ IN lockmode MODE ] [ NOWAIT ]

where lockmode is one of:

    ACCESS SHARE | ROW SHARE | ROW EXCLUSIVE | SHARE UPDATE EXCLUSIVE
    | SHARE | SHARE ROW EXCLUSIVE | EXCLUSIVE | ACCESS EXCLUSIVE
```

## 설명

`LOCK TABLE`은 테이블 수준 잠금을 얻으며, 필요하면 충돌하는 잠금이 해제될 때까지 기다립니다. `NOWAIT`를 지정하면 `LOCK TABLE`은 원하는 잠금을 얻기 위해 기다리지 않습니다. 잠금을 즉시 얻을 수 없으면 명령이 중단되고 오류가 발생합니다. 한번 얻은 잠금은 현재 트랜잭션의 나머지 기간 동안 유지됩니다. (`UNLOCK TABLE` 명령은 없습니다. 잠금은 항상 트랜잭션이 끝날 때 해제됩니다.)

뷰를 잠그면 뷰 정의 쿼리에 나타나는 모든 릴레이션도 같은 잠금 모드로 재귀적으로 잠깁니다.

테이블을 참조하는 명령을 위해 자동으로 잠금을 얻을 때 PostgreSQL은 항상 가능한 가장 덜 제한적인 잠금 모드를 사용합니다. `LOCK TABLE`은 더 제한적인 잠금이 필요한 경우를 위해 제공됩니다. 예를 들어 애플리케이션이 `READ COMMITTED` 격리 수준에서 트랜잭션을 실행하며 트랜잭션이 진행되는 동안 테이블의 데이터가 안정적으로 유지되어야 한다고 가정해 보겠습니다. 이를 위해 쿼리하기 전에 테이블에 `SHARE` 잠금 모드를 얻을 수 있습니다. 이렇게 하면 동시에 데이터가 변경되는 것을 막고, 이후에 테이블을 읽을 때 커밋된 데이터의 안정된 뷰를 볼 수 있도록 보장합니다. `SHARE` 잠금 모드는 쓰기 작업이 얻는 `ROW EXCLUSIVE` 잠금과 충돌하며, `LOCK TABLE name IN SHARE MODE` 문은 `ROW EXCLUSIVE` 모드 잠금을 동시에 보유한 모든 트랜잭션이 커밋하거나 롤백할 때까지 기다리기 때문입니다. 따라서 잠금을 얻고 나면 커밋되지 않은 채 남아 있는 쓰기가 없으며, 잠금을 해제할 때까지 새로운 쓰기도 시작될 수 없습니다.

`REPEATABLE READ`나 `SERIALIZABLE` 격리 수준에서 트랜잭션을 실행할 때 비슷한 효과를 얻으려면 `SELECT`나 데이터 수정 문을 실행하기 전에 `LOCK TABLE` 문을 실행해야 합니다. `REPEATABLE READ`나 `SERIALIZABLE` 트랜잭션이 보는 데이터의 뷰는 첫 번째 `SELECT`나 데이터 수정 문이 시작될 때 고정됩니다. 트랜잭션에서 나중에 실행한 `LOCK TABLE`도 여전히 동시 쓰기를 막지만, 트랜잭션이 읽는 내용이 최근에 커밋된 값과 일치한다고 보장하지는 않습니다.

이러한 종류의 트랜잭션이 테이블의 데이터를 변경하려면 `SHARE` 모드 대신 `SHARE ROW EXCLUSIVE` 잠금 모드를 사용해야 합니다. 그러면 이 유형의 트랜잭션이 한 번에 하나만 실행되도록 보장됩니다. 그렇게 하지 않으면 교착 상태가 발생할 수 있습니다. 두 트랜잭션이 모두 `SHARE` 모드를 얻은 다음, 실제로 갱신을 수행하기 위한 `ROW EXCLUSIVE` 모드를 얻지 못할 수 있기 때문입니다. (트랜잭션 자신의 잠금끼리는 결코 충돌하지 않으므로, 트랜잭션은 `SHARE` 모드를 보유하고 있을 때 `ROW EXCLUSIVE` 모드를 얻을 수 있습니다. 하지만 다른 누군가가 `SHARE` 모드를 보유하고 있으면 그럴 수 없습니다.) 교착 상태를 피하려면 모든 트랜잭션이 같은 객체에 대한 잠금을 같은 순서로 얻게 하고, 단일 객체에 여러 잠금 모드가 관련되어 있으면 트랜잭션이 항상 가장 제한적인 모드를 먼저 얻게 하세요.

잠금 모드와 잠금 전략에 관한 자세한 정보는 [13.3절](explicit-locking.md)에서 찾을 수 있습니다.

## 매개변수

`name`
:   잠글 기존 테이블의 이름(선택적으로 스키마로 한정)입니다. 테이블 이름 앞에 `ONLY`를 지정하면 그 테이블만 잠급니다. `ONLY`를 지정하지 않으면 그 테이블과 모든 하위 테이블(있는 경우)을 잠급니다. 선택적으로 테이블 이름 뒤에 `*`를 지정하여 하위 테이블이 포함된다는 것을 명시적으로 나타낼 수 있습니다.

    `LOCK TABLE a, b;` 명령은 `LOCK TABLE a; LOCK TABLE b;`와 동등합니다. 테이블은 `LOCK TABLE` 명령에 지정한 순서대로 하나씩 잠깁니다.

`lockmode`
:   잠금 모드는 이 잠금이 어떤 잠금과 충돌하는지를 지정합니다. 잠금 모드는 [13.3절](explicit-locking.md)에서 설명합니다.

    잠금 모드를 지정하지 않으면 가장 제한적인 모드인 `ACCESS EXCLUSIVE`가 사용됩니다.

`NOWAIT`
:   `LOCK TABLE`이 충돌하는 잠금이 해제되기를 기다리지 않도록 지정합니다. 지정한 잠금을 기다리지 않고 즉시 얻을 수 없으면 트랜잭션이 중단됩니다.

## 참고

테이블을 잠그려면 지정한 `lockmode`에 맞는 권한이 있어야 합니다. 사용자가 테이블에 대한 `MAINTAIN`, `UPDATE`, `DELETE`, `TRUNCATE` 권한 가운데 하나를 가지고 있으면 모든 `lockmode`가 허용됩니다. 사용자가 테이블에 대한 `INSERT` 권한을 가지고 있으면 `ROW EXCLUSIVE MODE`(또는 [13.3절](explicit-locking.md)에 설명된, 충돌이 더 적은 모드)가 허용됩니다. 사용자가 테이블에 대한 `SELECT` 권한을 가지고 있으면 `ACCESS SHARE MODE`가 허용됩니다.

뷰에 대해 잠금을 수행하는 사용자는 뷰에 대한 해당 권한을 가지고 있어야 합니다. 또한 기본적으로 뷰의 소유자는 기반이 되는 기본 릴레이션에 대한 관련 권한을 가지고 있어야 하지만, 잠금을 수행하는 사용자는 기반이 되는 기본 릴레이션에 대한 권한이 필요하지 않습니다. 하지만 뷰의 `security_invoker`가 `true`로 설정되어 있으면([`CREATE VIEW`](sql-createview.md) 참고), 뷰 소유자가 아니라 잠금을 수행하는 사용자가 기반이 되는 기본 릴레이션에 대한 관련 권한을 가지고 있어야 합니다.

`LOCK TABLE`은 트랜잭션 블록 밖에서는 쓸모가 없습니다. 잠금이 그 문이 완료될 때까지만 유지되기 때문입니다. 따라서 PostgreSQL은 `LOCK`을 트랜잭션 블록 밖에서 사용하면 오류를 보고합니다. 트랜잭션 블록을 정의하려면 [`BEGIN`](sql-begin.md)과 [`COMMIT`](sql-commit.md)(또는 [`ROLLBACK`](sql-rollback.md))을 사용하세요.

`LOCK TABLE`은 테이블 수준 잠금만 다루므로 `ROW`가 들어간 모드 이름은 모두 잘못 붙여진 이름입니다. 이 모드 이름은 일반적으로 사용자가 잠긴 테이블 안에서 행 수준 잠금을 얻으려는 의도를 나타내는 것으로 읽어야 합니다. 또한 `ROW EXCLUSIVE` 모드는 공유할 수 있는 테이블 잠금입니다. `LOCK TABLE`에 관한 한 모든 잠금 모드는 의미가 똑같으며 어떤 모드가 어떤 모드와 충돌하는지에 관한 규칙만 다르다는 점을 기억하세요. 실제 행 수준 잠금을 얻는 방법에 관한 정보는 [13.3.2절](explicit-locking.md#LOCKING-ROWS)과 [SELECT](sql-select.md) 문서의 [잠금 절](sql-select.md#SQL-FOR-UPDATE-SHARE)을 참고하세요.

## 예제

외래 키 테이블에 삽입을 수행하려고 할 때 기본 키 테이블에 `SHARE` 잠금을 얻습니다.

```sql
BEGIN WORK;
LOCK TABLE films IN SHARE MODE;
SELECT id FROM films
    WHERE name = 'Star Wars: Episode I - The Phantom Menace';
-- Do ROLLBACK if record was not returned
INSERT INTO films_user_comments VALUES
    (_id_, 'GREAT! I was waiting for it for so long!');
COMMIT WORK;
```

삭제 작업을 수행하려고 할 때 기본 키 테이블에 `SHARE ROW EXCLUSIVE` 잠금을 얻습니다.

```sql
BEGIN WORK;
LOCK TABLE films IN SHARE ROW EXCLUSIVE MODE;
DELETE FROM films_user_comments WHERE id IN
    (SELECT id FROM films WHERE rating < 5);
DELETE FROM films WHERE rating < 5;
COMMIT WORK;
```

## 호환성

SQL 표준에는 `LOCK TABLE`이 없으며, 대신 `SET TRANSACTION`을 사용하여 트랜잭션의 동시성 수준을 지정합니다. PostgreSQL은 그것도 지원합니다. 자세한 내용은 [SET TRANSACTION](sql-set-transaction.md)을 참고하세요.

`ACCESS SHARE`, `ACCESS EXCLUSIVE`, `SHARE UPDATE EXCLUSIVE` 잠금 모드를 제외하면 PostgreSQL 잠금 모드와 `LOCK TABLE` 구문은 Oracle에 있는 것과 호환됩니다.
