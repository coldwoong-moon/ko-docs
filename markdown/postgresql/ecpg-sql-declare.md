<!-- 원문: https://www.postgresql.org/docs/19/ecpg-sql-declare.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DECLARE {#ECPG-SQL-DECLARE}

DECLARE: 커서를 정의합니다

## 개요

```text
DECLARE cursor_name [ BINARY ] [ ASENSITIVE | INSENSITIVE ] [ [ NO ] SCROLL ] CURSOR [ { WITH | WITHOUT } HOLD ] FOR prepared_name
DECLARE cursor_name [ BINARY ] [ ASENSITIVE | INSENSITIVE ] [ [ NO ] SCROLL ] CURSOR [ { WITH | WITHOUT } HOLD ] FOR query
```

## 설명

`DECLARE`는 준비된 문의 결과 집합을 순회하기 위한 커서를 선언합니다. 이 명령은 직접 SQL 명령 `DECLARE`와 의미론이 약간 다릅니다. 후자는 쿼리를 실행하고 가져올 결과 집합을 준비하는 반면, 이 임베디드 SQL 명령은 쿼리의 결과 집합을 순회하는 "루프 변수"로 이름을 선언하기만 합니다. 실제 실행은 `OPEN` 명령으로 커서를 열 때 이루어집니다.

## 매개변수

<a id="ECPG-SQL-DECLARE-CURSOR-NAME"></a>`cursor_name`
:   커서 이름이며, 대소문자를 구분합니다. SQL 식별자 또는 호스트 변수일 수 있습니다.

<a id="ECPG-SQL-DECLARE-PREPARED-NAME"></a>`prepared_name`
:   SQL 식별자 또는 호스트 변수로 된, 준비된 쿼리의 이름입니다.

<a id="ECPG-SQL-DECLARE-QUERY"></a>`query`
:   커서가 반환할 행을 제공하는 [SELECT](sql-select.md) 또는 [VALUES](sql-values.md) 명령입니다.

커서 옵션의 의미는 [DECLARE](sql-declare.md)를 참고하세요.

## 예제

쿼리에 대한 커서를 선언하는 예제는 다음과 같습니다.

```text
EXEC SQL DECLARE C CURSOR FOR SELECT * FROM My_Table;
EXEC SQL DECLARE C CURSOR FOR SELECT Item1 FROM T;
EXEC SQL DECLARE cur1 CURSOR FOR SELECT version();
```

준비된 문에 대한 커서를 선언하는 예제는 다음과 같습니다.

```text
EXEC SQL PREPARE stmt1 AS SELECT version();
EXEC SQL DECLARE cur1 CURSOR FOR stmt1;
```

## 호환성

`DECLARE`는 SQL 표준에 규정되어 있습니다.

## 함께 보기

-   [OPEN](ecpg-sql-open.md)
-   [CLOSE](sql-close.md)
-   [DECLARE](sql-declare.md)
