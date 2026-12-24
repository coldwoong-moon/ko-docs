<!-- 원문: https://www.postgresql.org/docs/19/ecpg-sql-open.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# OPEN {#ECPG-SQL-OPEN}

OPEN: 동적 커서를 엽니다

## 개요

```text
OPEN cursor_name
OPEN cursor_name USING value [, ... ]
OPEN cursor_name USING SQL DESCRIPTOR descriptor_name
```

## 설명

`OPEN`은 커서를 열고, 선택적으로 커서 선언에 있는 자리 표시자에 실제 값을 바인딩합니다. 커서는 앞서 `DECLARE` 명령으로 선언되어 있어야 합니다. `OPEN`을 실행하면 서버에서 쿼리 실행이 시작됩니다.

## 매개변수

<a id="ECPG-SQL-OPEN-CURSOR-NAME"></a>`cursor_name`
:   열 커서의 이름입니다. SQL 식별자 또는 호스트 변수일 수 있습니다.

<a id="ECPG-SQL-OPEN-VALUE"></a>`value`
:   커서의 자리 표시자에 바인딩할 값입니다. SQL 상수, 호스트 변수, 또는 지시자가 있는 호스트 변수일 수 있습니다.

<a id="ECPG-SQL-OPEN-DESCRIPTOR-NAME"></a>`descriptor_name`
:   커서의 자리 표시자에 바인딩할 값을 담은 디스크립터의 이름입니다. SQL 식별자 또는 호스트 변수일 수 있습니다.

## 예제

```text
EXEC SQL OPEN a;
EXEC SQL OPEN d USING 1, 'test';
EXEC SQL OPEN c1 USING SQL DESCRIPTOR mydesc;
EXEC SQL OPEN :curname1;
```

## 호환성

`OPEN`은 SQL 표준에 규정되어 있습니다.

## 함께 보기

-   [DECLARE](ecpg-sql-declare.md)
-   [CLOSE](sql-close.md)
