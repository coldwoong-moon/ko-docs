<!-- 원문: https://www.postgresql.org/docs/19/ecpg-sql-disconnect.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DISCONNECT {#ECPG-SQL-DISCONNECT}

DISCONNECT: 데이터베이스 연결을 종료합니다

## 개요

```text
DISCONNECT connection_name
DISCONNECT [ CURRENT ]
DISCONNECT ALL
```

## 설명

`DISCONNECT`는 데이터베이스에 대한 연결(또는 모든 연결)을 닫습니다.

## 매개변수

<a id="ECPG-SQL-DISCONNECT-CONNECTION-NAME"></a>`connection_name`
:   `CONNECT` 명령으로 맺은 데이터베이스 연결의 이름입니다.

<a id="ECPG-SQL-DISCONNECT-CURRENT"></a>`CURRENT`
:   "현재" 연결을 닫습니다. 현재 연결은 가장 최근에 연 연결이거나 `SET CONNECTION` 명령으로 설정한 연결입니다. `DISCONNECT` 명령에 인수를 지정하지 않은 경우의 기본값이기도 합니다.

<a id="ECPG-SQL-DISCONNECT-ALL"></a>`ALL`
:   열려 있는 모든 연결을 닫습니다.

## 예제

```text
int
main(void)
{
    EXEC SQL CONNECT TO testdb AS con1 USER testuser;
    EXEC SQL CONNECT TO testdb AS con2 USER testuser;
    EXEC SQL CONNECT TO testdb AS con3 USER testuser;

    EXEC SQL DISCONNECT CURRENT;  /* close con3          */
    EXEC SQL DISCONNECT ALL;      /* close con2 and con1 */

    return 0;
}
```

## 호환성

`DISCONNECT`는 SQL 표준에 규정되어 있습니다.

## 함께 보기

-   [CONNECT](ecpg-sql-connect.md)
-   [SET CONNECTION](ecpg-sql-set-connection.md)
