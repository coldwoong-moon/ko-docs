<!-- 원문: https://www.postgresql.org/docs/19/ecpg-sql-set-connection.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SET CONNECTION {#ECPG-SQL-SET-CONNECTION}

SET CONNECTION: 데이터베이스 연결을 선택합니다

## 개요

```text
SET CONNECTION [ TO | = ] connection_name
```

## 설명

`SET CONNECTION`은 "현재" 데이터베이스 연결을 설정합니다. 이는 재정의하지 않는 한 모든 명령이 사용하는 연결입니다.

## 매개변수

<a id="ECPG-SQL-SET-CONNECTION-CONNECTION-NAME"></a>`connection_name`
:   `CONNECT` 명령으로 맺은 데이터베이스 연결의 이름입니다.

<a id="ECPG-SQL-SET-CONNECTION-CURRENT"></a>`CURRENT`
:   연결을 현재 연결로 설정합니다(따라서 아무 일도 일어나지 않습니다).

## 예제

```text
EXEC SQL SET CONNECTION TO con2;
EXEC SQL SET CONNECTION = con1;
```

## 호환성

`SET CONNECTION`은 SQL 표준에 규정되어 있습니다.

## 함께 보기

-   [CONNECT](ecpg-sql-connect.md)
-   [DISCONNECT](ecpg-sql-disconnect.md)
