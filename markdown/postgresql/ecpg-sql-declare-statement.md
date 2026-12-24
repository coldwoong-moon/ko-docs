<!-- 원문: https://www.postgresql.org/docs/19/ecpg-sql-declare-statement.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DECLARE STATEMENT {#ECPG-SQL-DECLARE-STATEMENT}

DECLARE STATEMENT: SQL 문 식별자를 선언합니다

## 개요

```text
EXEC SQL [ AT connection_name ] DECLARE statement_name STATEMENT
```

## 설명

`DECLARE STATEMENT`는 SQL 문 식별자를 선언합니다. SQL 문 식별자는 연결과 결합할 수 있습니다. 동적 SQL 문이 식별자를 사용하면, 그 문은 결합된 연결을 사용하여 실행됩니다. 선언의 네임스페이스는 프리컴파일 단위이며, 같은 SQL 문 식별자를 여러 번 선언하는 것은 허용되지 않습니다. 프리컴파일러가 Informix 호환 모드로 실행되고 어떤 SQL 문이 선언되어 있으면, "database"를 커서 이름으로 사용할 수 없다는 점에 유의하세요.

## 매개변수

<a id="ECPG-SQL-DECLARE-STATEMENT-CONNECTION-NAME"></a>`connection_name`
:   `CONNECT` 명령으로 맺은 데이터베이스 연결의 이름입니다.

    AT 절은 생략할 수 있지만, 그러한 문은 의미가 없습니다.

<a id="ECPG-SQL-DECLARE-STATEMENT-STATEMENT-NAME"></a>`statement_name`
:   SQL 식별자 또는 호스트 변수로 된, SQL 문 식별자의 이름입니다.

## 참고

이 결합은 선언이 물리적으로 동적 문보다 위에 놓인 경우에만 유효합니다.

## 예제

```text
EXEC SQL CONNECT TO postgres AS con1;
EXEC SQL AT con1 DECLARE sql_stmt STATEMENT;
EXEC SQL DECLARE cursor_name CURSOR FOR sql_stmt;
EXEC SQL PREPARE sql_stmt FROM :dyn_string;
EXEC SQL OPEN cursor_name;
EXEC SQL FETCH cursor_name INTO :column1;
EXEC SQL CLOSE cursor_name;
```

## 호환성

`DECLARE STATEMENT`는 SQL 표준의 확장이지만, 유명한 DBMS에서 사용할 수 있습니다.

## 함께 보기

-   [CONNECT](ecpg-sql-connect.md)
-   [DECLARE](ecpg-sql-declare.md)
-   [OPEN](ecpg-sql-open.md)
