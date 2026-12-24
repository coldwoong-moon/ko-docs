<!-- 원문: https://www.postgresql.org/docs/19/ecpg-dynamic.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 34.5. 동적 SQL {#ECPG-DYNAMIC}

많은 경우 애플리케이션이 실행해야 하는 특정 SQL 문은 애플리케이션을 작성하는 시점에 알려져 있습니다. 하지만 어떤 경우에는 SQL 문이 실행 시 구성되거나 외부 소스에서 제공됩니다. 이러한 경우 SQL 문을 C 소스 코드에 직접 포함할 수 없지만, 문자열 변수로 제공하는 임의의 SQL 문을 호출할 수 있게 해 주는 기능이 있습니다.

## 34.5.1. 결과 집합이 없는 문 실행하기 {#ECPG-DYNAMIC-WITHOUT-RESULT}

임의의 SQL 문을 실행하는 가장 간단한 방법은 `EXECUTE IMMEDIATE` 명령을 사용하는 것입니다. 예를 들면 다음과 같습니다.

```text
EXEC SQL BEGIN DECLARE SECTION;
const char *stmt = "CREATE TABLE test1 (...);";
EXEC SQL END DECLARE SECTION;

EXEC SQL EXECUTE IMMEDIATE :stmt;
```

`EXECUTE IMMEDIATE`는 결과 집합을 반환하지 않는 SQL 문(예: DDL, `INSERT`, `UPDATE`, `DELETE`)에 사용할 수 있습니다. 데이터를 가져오는 문(예: `SELECT`)은 이 방법으로 실행할 수 없습니다. 다음 절에서 그 방법을 설명합니다.

## 34.5.2. 입력 매개변수가 있는 문 실행하기 {#ECPG-DYNAMIC-INPUT}

임의의 SQL 문을 실행하는 더 강력한 방법은 문을 한 번 준비하고 준비된 문을 원하는 만큼 자주 실행하는 것입니다. 문의 일반화된 버전을 준비한 다음 매개변수를 대입하여 특정 버전을 실행할 수도 있습니다. 문을 준비할 때 나중에 매개변수를 대입할 위치에 물음표를 쓰세요. 예를 들면 다음과 같습니다.

```text
EXEC SQL BEGIN DECLARE SECTION;
const char *stmt = "INSERT INTO test1 VALUES(?, ?);";
EXEC SQL END DECLARE SECTION;

EXEC SQL PREPARE mystmt FROM :stmt;
 ...
EXEC SQL EXECUTE mystmt USING 42, 'foobar';
```

준비된 문이 더 이상 필요하지 않으면 할당을 해제해야 합니다.

```text
EXEC SQL DEALLOCATE PREPARE name;
```

## 34.5.3. 결과 집합이 있는 문 실행하기 {#ECPG-DYNAMIC-WITH-RESULT}

결과 행이 하나인 SQL 문을 실행하려면 `EXECUTE`를 사용할 수 있습니다. 결과를 저장하려면 `INTO` 절을 추가하세요.

```text
EXEC SQL BEGIN DECLARE SECTION;
const char *stmt = "SELECT a, b, c FROM test1 WHERE a > ?";
int v1, v2;
VARCHAR v3[50];
EXEC SQL END DECLARE SECTION;

EXEC SQL PREPARE mystmt FROM :stmt;
 ...
EXEC SQL EXECUTE mystmt INTO :v1, :v2, :v3 USING 37;
```

`EXECUTE` 명령에는 `INTO` 절, `USING` 절, 둘 다가 있을 수 있고 둘 다 없을 수도 있습니다.

쿼리가 결과 행을 둘 이상 반환할 것으로 예상되면, 다음 예제처럼 커서를 사용해야 합니다. (커서에 대한 자세한 내용은 [34.3.2절](ecpg-commands.md#ECPG-CURSORS)을 참고하세요.)

```text
EXEC SQL BEGIN DECLARE SECTION;
char dbaname[128];
char datname[128];
char *stmt = "SELECT u.usename AS dbaname, d.datname "
             "  FROM pg_database d, pg_user u "
             "  WHERE d.datdba = u.usesysid";
EXEC SQL END DECLARE SECTION;

EXEC SQL CONNECT TO testdb AS con1 USER testuser;
EXEC SQL SELECT pg_catalog.set_config('search_path', '', false); EXEC SQL COMMIT;

EXEC SQL PREPARE stmt1 FROM :stmt;

EXEC SQL DECLARE cursor1 CURSOR FOR stmt1;
EXEC SQL OPEN cursor1;

EXEC SQL WHENEVER NOT FOUND DO BREAK;

while (1)
{
    EXEC SQL FETCH cursor1 INTO :dbaname,:datname;
    printf("dbaname=%s, datname=%s\n", dbaname, datname);
}

EXEC SQL CLOSE cursor1;

EXEC SQL COMMIT;
EXEC SQL DISCONNECT ALL;
```
