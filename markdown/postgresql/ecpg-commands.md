<!-- 원문: https://www.postgresql.org/docs/19/ecpg-commands.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 34.3. SQL 명령 실행하기 {#ECPG-COMMANDS}

임베디드 SQL 애플리케이션 안에서 어떤 SQL 명령이든 실행할 수 있습니다. 다음은 그 방법을 보여 주는 몇 가지 예제입니다.

## 34.3.1. SQL 문 실행하기 {#ECPG-EXECUTING}

테이블 생성하기:

```text
EXEC SQL CREATE TABLE foo (number integer, ascii char(16));
EXEC SQL CREATE UNIQUE INDEX num1 ON foo(number);
EXEC SQL COMMIT;
```

행 삽입하기:

```text
EXEC SQL INSERT INTO foo (number, ascii) VALUES (9999, 'doodad');
EXEC SQL COMMIT;
```

행 삭제하기:

```text
EXEC SQL DELETE FROM foo WHERE number = 9999;
EXEC SQL COMMIT;
```

갱신하기:

```text
EXEC SQL UPDATE foo
    SET ascii = 'foobar'
    WHERE number = 9999;
EXEC SQL COMMIT;
```

단일 결과 행을 반환하는 `SELECT` 문도 `EXEC SQL`을 직접 사용하여 실행할 수 있습니다. 행이 여러 개인 결과 집합을 다루려면 애플리케이션이 커서를 사용해야 합니다. 아래의 [34.3.2절](#ECPG-CURSORS)을 참고하세요. (특수한 경우로, 애플리케이션은 여러 행을 한꺼번에 배열 호스트 변수로 가져올 수 있습니다. [34.4.4.3.1절](https://www.postgresql.org/docs/19/ecpg-variables.html#ECPG-VARIABLES-ARRAYS)을 참고하세요.)

단일 행 선택하기:

```text
EXEC SQL SELECT foo INTO :FooBar FROM table1 WHERE ascii = 'doodad';
```

또한 `SHOW` 명령으로 구성 매개변수를 가져올 수 있습니다.

```text
EXEC SQL SHOW search_path INTO :var;
```

`:something` 형태의 토큰은 *호스트 변수*입니다. 즉 C 프로그램의 변수를 참조합니다. 호스트 변수는 [34.4절](https://www.postgresql.org/docs/19/ecpg-variables.html)에서 설명합니다.

## 34.3.2. 커서 사용 {#ECPG-CURSORS}

여러 행을 담은 결과 집합을 가져오려면, 애플리케이션이 커서를 선언하고 커서에서 각 행을 가져와야 합니다. 커서를 사용하는 단계는 다음과 같습니다. 커서를 선언하고, 열고, 커서에서 행을 가져오고, 이를 반복한 다음, 마지막으로 닫습니다.

커서를 사용하여 선택하기:

```text
EXEC SQL DECLARE foo_bar CURSOR FOR
    SELECT number, ascii FROM foo
    ORDER BY ascii;
EXEC SQL OPEN foo_bar;
EXEC SQL FETCH foo_bar INTO :FooBar, DooDad;
...
EXEC SQL CLOSE foo_bar;
EXEC SQL COMMIT;
```

커서 선언에 대한 자세한 내용은 [DECLARE](ecpg-sql-declare.md)를, 커서에서 행을 가져오는 것에 대한 자세한 내용은 [FETCH](sql-fetch.md)를 참고하세요.

!!! note "Note"

    ECPG `DECLARE` 명령은 실제로 PostgreSQL 백엔드에 문을 보내지 않습니다. 커서는 `OPEN` 명령이 실행되는 시점에 (백엔드의 `DECLARE` 명령을 사용하여) 백엔드에서 열립니다.

## 34.3.3. 트랜잭션 관리하기 {#ECPG-TRANSACTIONS}

기본 모드에서는 `EXEC SQL COMMIT`을 실행할 때만 문이 커밋됩니다. 임베디드 SQL 인터페이스는 `ecpg`([ecpg](app-ecpg.md) 참고)의 `-t` 명령줄 옵션이나 `EXEC SQL SET AUTOCOMMIT TO ON` 문을 통해 (psql의 기본 동작과 비슷한) 트랜잭션 자동 커밋도 지원합니다. 자동 커밋 모드에서는 명시적 트랜잭션 블록 안에 있지 않은 한 각 명령이 자동으로 커밋됩니다. 이 모드는 `EXEC SQL SET AUTOCOMMIT TO OFF`를 사용하여 명시적으로 끌 수 있습니다.

다음과 같은 트랜잭션 관리 명령을 사용할 수 있습니다.

<a id="ECPG-TRANSACTIONS-EXEC-SQL-COMMIT"></a>`EXEC SQL COMMIT`
:   진행 중인 트랜잭션을 커밋합니다.

<a id="ECPG-TRANSACTIONS-EXEC-SQL-ROLLBACK"></a>`EXEC SQL ROLLBACK`
:   진행 중인 트랜잭션을 롤백합니다.

<a id="ECPG-TRANSACTIONS-EXEC-SQL-PREPARE-TRANSACTION"></a>`EXEC SQL PREPARE TRANSACTION transaction_id`
:   현재 트랜잭션을 2단계 커밋을 위해 준비합니다.

<a id="ECPG-TRANSACTIONS-EXEC-SQL-COMMIT-PREPARED"></a>`EXEC SQL COMMIT PREPARED transaction_id`
:   준비된 상태에 있는 트랜잭션을 커밋합니다.

<a id="ECPG-TRANSACTIONS-EXEC-SQL-ROLLBACK-PREPARED"></a>`EXEC SQL ROLLBACK PREPARED transaction_id`
:   준비된 상태에 있는 트랜잭션을 롤백합니다.

<a id="ECPG-TRANSACTIONS-EXEC-SQL-AUTOCOMMIT-ON"></a>`EXEC SQL SET AUTOCOMMIT TO ON`
:   자동 커밋 모드를 활성화합니다.

<a id="ECPG-TRANSACTIONS-EXEC-SQL-AUTOCOMMIT-OFF"></a>`EXEC SQL SET AUTOCOMMIT TO OFF`
:   자동 커밋 모드를 비활성화합니다. 이것이 기본값입니다.

## 34.3.4. 준비된 문 {#ECPG-PREPARED}

SQL 문에 전달할 값을 컴파일 시점에 알 수 없거나 같은 문을 여러 번 사용할 예정이라면, 준비된 문이 유용할 수 있습니다.

문은 `PREPARE` 명령을 사용하여 준비합니다. 아직 알 수 없는 값에는 자리 표시자 "`?`"를 사용하세요.

```text
EXEC SQL PREPARE stmt1 FROM "SELECT oid, datname FROM pg_database WHERE oid = ?";
```

문이 단일 행을 반환하면, 애플리케이션은 `PREPARE` 후에 `EXECUTE`를 호출하여 문을 실행할 수 있으며, `USING` 절로 자리 표시자의 실제 값을 제공합니다.

```text
EXEC SQL EXECUTE stmt1 INTO :dboid, :dbname USING 1;
```

문이 여러 행을 반환하면, 애플리케이션은 준비된 문을 기반으로 선언한 커서를 사용할 수 있습니다. 입력 매개변수를 바인딩하려면 `USING` 절로 커서를 열어야 합니다.

```text
EXEC SQL PREPARE stmt1 FROM "SELECT oid,datname FROM pg_database WHERE oid > ?";
EXEC SQL DECLARE foo_bar CURSOR FOR stmt1;

/* when end of result set reached, break out of while loop */
EXEC SQL WHENEVER NOT FOUND DO BREAK;

EXEC SQL OPEN foo_bar USING 100;
...
while (1)
{
    EXEC SQL FETCH NEXT FROM foo_bar INTO :dboid, :dbname;
    ...
}
EXEC SQL CLOSE foo_bar;
```

준비된 문이 더 이상 필요하지 않으면 할당을 해제해야 합니다.

```text
EXEC SQL DEALLOCATE PREPARE name;
```

`PREPARE`에 대한 자세한 내용은 [PREPARE](ecpg-sql-prepare.md)를 참고하세요. 자리 표시자와 입력 매개변수 사용에 대한 자세한 내용은 [34.5절](ecpg-dynamic.md)도 참고하세요.
