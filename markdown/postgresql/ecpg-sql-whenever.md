<!-- 원문: https://www.postgresql.org/docs/19/ecpg-sql-whenever.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# WHENEVER {#ECPG-SQL-WHENEVER}

WHENEVER: SQL 문이 특정 클래스 조건을 발생시킬 때 수행할 동작을 지정합니다

## 개요

```text
WHENEVER { NOT FOUND | SQLERROR | SQLWARNING } action
```

## 설명

SQL 실행 결과의 특수한 경우(행을 찾지 못함, SQL 경고 또는 오류)에 호출되는 동작을 정의합니다.

## 매개변수

매개변수에 대한 설명은 [34.8.1절](ecpg-errors.md#ECPG-WHENEVER)을 참고하세요.

## 예제

```text
EXEC SQL WHENEVER NOT FOUND CONTINUE;
EXEC SQL WHENEVER NOT FOUND DO BREAK;
EXEC SQL WHENEVER NOT FOUND DO CONTINUE;
EXEC SQL WHENEVER SQLWARNING SQLPRINT;
EXEC SQL WHENEVER SQLWARNING DO warn();
EXEC SQL WHENEVER SQLERROR sqlprint;
EXEC SQL WHENEVER SQLERROR CALL print2();
EXEC SQL WHENEVER SQLERROR DO handle_error("select");
EXEC SQL WHENEVER SQLERROR DO sqlnotice(NULL, NONO);
EXEC SQL WHENEVER SQLERROR DO sqlprint();
EXEC SQL WHENEVER SQLERROR GOTO error_label;
EXEC SQL WHENEVER SQLERROR STOP;
```

일반적인 용도는 `WHENEVER NOT FOUND BREAK`를 사용하여 결과 집합에 대한 루프를 처리하는 것입니다.

```text
int
main(void)
{
    EXEC SQL CONNECT TO testdb AS con1;
    EXEC SQL SELECT pg_catalog.set_config('search_path', '', false); EXEC SQL COMMIT;
    EXEC SQL ALLOCATE DESCRIPTOR d;
    EXEC SQL DECLARE cur CURSOR FOR SELECT current_database(), 'hoge', 256;
    EXEC SQL OPEN cur;

    /* when end of result set reached, break out of while loop */
    EXEC SQL WHENEVER NOT FOUND DO BREAK;

    while (1)
    {
        EXEC SQL FETCH NEXT FROM cur INTO SQL DESCRIPTOR d;
        ...
    }

    EXEC SQL CLOSE cur;
    EXEC SQL COMMIT;

    EXEC SQL DEALLOCATE DESCRIPTOR d;
    EXEC SQL DISCONNECT ALL;

    return 0;
}
```

## 호환성

`WHENEVER`는 SQL 표준에 규정되어 있지만, 대부분의 동작은 PostgreSQL 확장입니다.
