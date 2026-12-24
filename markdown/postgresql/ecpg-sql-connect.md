<!-- 원문: https://www.postgresql.org/docs/19/ecpg-sql-connect.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CONNECT {#ECPG-SQL-CONNECT}

CONNECT: 데이터베이스 연결을 맺습니다

## 개요

```text
CONNECT TO connection_target [ AS connection_name ] [ USER connection_user ]
CONNECT TO DEFAULT
CONNECT connection_user
DATABASE connection_target
```

## 설명

`CONNECT` 명령은 클라이언트와 PostgreSQL 서버 사이의 연결을 맺습니다.

## 매개변수

<a id="ECPG-SQL-CONNECT-CONNECTION-TARGET"></a>`connection_target`
:   `connection_target`은 여러 형태 중 하나로 연결의 대상 서버를 지정합니다.

    <a id="ECPG-SQL-CONNECT-CONNECTION-TARGET-DATABASE-NAME"></a>[ `database_name` ] [ `@host` ] [ `:port` ]
    :   TCP/IP로 연결합니다

    <a id="ECPG-SQL-CONNECT-CONNECTION-TARGET-UNIX-DOMAIN-SOCKETS"></a>`unix:postgresql://host` [ `:port` ] `/` [ `database_name` ] [ `?connection_option` ]
    :   Unix 도메인 소켓으로 연결합니다

    <a id="ECPG-SQL-CONNECT-CONNECTION-TARGET-TCP-IP"></a>`tcp:postgresql://host` [ `:port` ] `/` [ `database_name` ] [ `?connection_option` ]
    :   TCP/IP로 연결합니다

    <a id="ECPG-SQL-CONNECT-CONNECTION-TARGET-CONSTANT"></a>SQL 문자열 상수
    :   위 형태 중 하나의 값을 담고 있습니다

    <a id="ECPG-SQL-CONNECT-CONNECTION-TARGET-HOST-VARIABLE"></a>호스트 변수
    :   위 형태 중 하나의 값을 담은 `char[]` 또는 `VARCHAR[]` 타입의 호스트 변수입니다

<a id="ECPG-SQL-CONNECT-CONNECTION-NAME"></a>`connection_name`
:   다른 명령에서 참조할 수 있도록 하는 연결의 선택적 식별자입니다. SQL 식별자 또는 호스트 변수일 수 있습니다.

<a id="ECPG-SQL-CONNECT-CONNECTION-USER"></a>`connection_user`
:   데이터베이스 연결의 사용자 이름입니다.

    이 매개변수는 `user_name/password`, `user_name IDENTIFIED BY password`, `user_name USING password` 형태 중 하나를 사용하여 사용자 이름과 비밀번호를 지정할 수도 있습니다.

    사용자 이름과 비밀번호는 SQL 식별자, 문자열 상수, 호스트 변수일 수 있습니다.

<a id="ECPG-SQL-CONNECT-DEFAULT"></a>`DEFAULT`
:   libpq가 정의한 모든 기본 연결 매개변수를 사용합니다.

## 예제

다음은 연결 매개변수를 지정하는 여러 가지 변형입니다.

```text
EXEC SQL CONNECT TO "connectdb" AS main;
EXEC SQL CONNECT TO "connectdb" AS second;
EXEC SQL CONNECT TO "unix:postgresql://200.46.204.71/connectdb" AS main USER connectuser;
EXEC SQL CONNECT TO "unix:postgresql://localhost/connectdb" AS main USER connectuser;
EXEC SQL CONNECT TO 'connectdb' AS main;
EXEC SQL CONNECT TO 'unix:postgresql://localhost/connectdb' AS main USER :user;
EXEC SQL CONNECT TO :db AS :id;
EXEC SQL CONNECT TO :db USER connectuser USING :pw;
EXEC SQL CONNECT TO @localhost AS main USER connectdb;
EXEC SQL CONNECT TO REGRESSDB1 AS main;
EXEC SQL CONNECT TO AS main USER connectdb;
EXEC SQL CONNECT TO connectdb AS :id;
EXEC SQL CONNECT TO connectdb AS main USER connectuser/connectdb;
EXEC SQL CONNECT TO connectdb AS main;
EXEC SQL CONNECT TO connectdb@localhost AS main;
EXEC SQL CONNECT TO tcp:postgresql://localhost/ USER connectdb;
EXEC SQL CONNECT TO tcp:postgresql://localhost/connectdb USER connectuser IDENTIFIED BY connectpw;
EXEC SQL CONNECT TO tcp:postgresql://localhost:20/connectdb USER connectuser IDENTIFIED BY connectpw;
EXEC SQL CONNECT TO unix:postgresql://localhost/ AS main USER connectdb;
EXEC SQL CONNECT TO unix:postgresql://localhost/connectdb AS main USER connectuser;
EXEC SQL CONNECT TO unix:postgresql://localhost/connectdb USER connectuser IDENTIFIED BY "connectpw";
EXEC SQL CONNECT TO unix:postgresql://localhost/connectdb USER connectuser USING "connectpw";
EXEC SQL CONNECT TO unix:postgresql://localhost/connectdb?connect_timeout=14 USER connectuser;
```

다음은 호스트 변수를 사용하여 연결 매개변수를 지정하는 방법을 보여 주는 예제 프로그램입니다.

```text
int
main(void)
{
EXEC SQL BEGIN DECLARE SECTION;
    char *dbname     = "testdb";    /* database name */
    char *user       = "testuser";  /* connection user name */
    char *connection = "tcp:postgresql://localhost:5432/testdb";
                                    /* connection string */
    char ver[256];                  /* buffer to store the version string */
EXEC SQL END DECLARE SECTION;

    ECPGdebug(1, stderr);

    EXEC SQL CONNECT TO :dbname USER :user;
    EXEC SQL SELECT pg_catalog.set_config('search_path', '', false); EXEC SQL COMMIT;
    EXEC SQL SELECT version() INTO :ver;
    EXEC SQL DISCONNECT;

    printf("version: %s\n", ver);

    EXEC SQL CONNECT TO :connection USER :user;
    EXEC SQL SELECT pg_catalog.set_config('search_path', '', false); EXEC SQL COMMIT;
    EXEC SQL SELECT version() INTO :ver;
    EXEC SQL DISCONNECT;

    printf("version: %s\n", ver);

    return 0;
}
```

## 호환성

`CONNECT`는 SQL 표준에 규정되어 있지만, 연결 매개변수의 형식은 구현에 따라 다릅니다.

## 함께 보기

-   [DISCONNECT](ecpg-sql-disconnect.md)
-   [SET CONNECTION](ecpg-sql-set-connection.md)
