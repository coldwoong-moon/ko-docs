<!-- 원문: https://www.postgresql.org/docs/19/contrib-dblink-connect.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# dblink_connect {#CONTRIB-DBLINK-CONNECT}

dblink_connect: 원격 데이터베이스에 대한 지속 연결을 엽니다

## 개요

```text
dblink_connect(text connstr) returns text
dblink_connect(text connname, text connstr) returns text
```

## 설명

`dblink_connect()`는 원격 PostgreSQL 데이터베이스에 대한 연결을 맺습니다. 접속할 서버와 데이터베이스는 표준 libpq 연결 문자열로 식별합니다. 선택적으로 연결에 이름을 지정할 수 있습니다. 이름 있는 연결은 여러 개를 동시에 열 수 있지만, 이름 없는 연결은 한 번에 하나만 허용됩니다. 연결은 닫을 때까지 또는 데이터베이스 세션이 끝날 때까지 유지됩니다.

연결 문자열은 기존 외부 서버의 이름일 수도 있습니다. 외부 서버를 정의할 때는 외부 데이터 래퍼 `dblink_fdw`를 사용하는 것이 좋습니다. 아래의 예제와 [CREATE SERVER](sql-createserver.md), [CREATE USER MAPPING](sql-createusermapping.md)을 참고하세요.

## 인수

`connname`
:   이 연결에 사용할 이름입니다. 생략하면 이름 없는 연결이 열리며, 기존의 이름 없는 연결이 있으면 대체합니다.

`connstr`
:   libpq 형식의 연결 정보 문자열입니다. 예를 들면 `hostaddr=127.0.0.1 port=5432 dbname=mydb user=postgres password=mypasswd options=-csearch_path=`입니다. 자세한 내용은 [32.1.1절](libpq-connect.md#LIBPQ-CONNSTRING)을 참고하세요. 또는 외부 서버의 이름을 지정합니다.

## 반환 값

상태를 반환하며, 항상 `OK`입니다(오류가 있으면 함수가 반환하는 대신 오류를 발생시키기 때문입니다).

## 참고

신뢰할 수 없는 사용자가 [안전한 스키마 사용 패턴](ddl-schemas.md#DDL-SCHEMAS-PATTERNS)을 채택하지 않은 데이터베이스에 접근할 수 있으면, 누구나 쓸 수 있는 스키마를 `search_path`에서 제거하는 것으로 각 세션을 시작하세요. 예를 들어 `connstr`에 `options=-csearch_path=`를 추가할 수 있습니다. 이 고려 사항은 `dblink`에만 해당하는 것이 아니라 임의의 SQL 명령을 실행하는 모든 인터페이스에 적용됩니다.

외부 데이터 래퍼 `dblink_fdw`에는 `dblink`가 SCRAM 패스스루 인증을 사용하여 원격 데이터베이스에 연결할지를 제어하는 불리언 옵션 `use_scram_passthrough`가 추가로 있습니다. 이 옵션은 외부 서버나 사용자 매핑에 지정할 수 있습니다. 사용자 매핑의 설정은 외부 서버의 설정을 재정의합니다. SCRAM 패스스루 인증을 사용하면 `dblink`는 원격 서버에 연결할 때 평문 사용자 비밀번호 대신 SCRAM으로 해시한 비밀을 사용합니다. 이렇게 하면 PostgreSQL 시스템 카탈로그에 평문 사용자 비밀번호를 저장하지 않아도 됩니다. 자세한 내용과 제한 사항은 postgres_fdw의 동등한 옵션인 [`use_scram_passthrough`](postgres-fdw.md#POSTGRES-FDW-OPTION-USE-SCRAM-PASSTHROUGH)의 문서를 참고하세요.

비밀번호 인증, SCRAM 패스스루, GSSAPI 인증 중 어느 것도 사용하지 않는 연결은 슈퍼유저만 `dblink_connect`로 만들 수 있습니다. 슈퍼유저가 아닌 사용자에게 이 기능이 필요하면 대신 `dblink_connect_u`를 사용하세요.

등호가 들어 있는 연결 이름을 선택하는 것은 현명하지 않습니다. 다른 `dblink` 함수에서 연결 정보 문자열과 혼동될 위험이 생기기 때문입니다.

## 예제

```text
SELECT dblink_connect('dbname=postgres options=-csearch_path=');
 dblink_connect
----------------
 OK
(1 row)

SELECT dblink_connect('myconn', 'dbname=postgres options=-csearch_path=');
 dblink_connect
----------------
 OK
(1 row)

-- FOREIGN DATA WRAPPER functionality
-- Note: local connections that don't use SCRAM pass-through require password
--       authentication for this to work properly. Otherwise, you will receive
--       the following error from dblink_connect():
--       ERROR:  password is required
--       DETAIL:  Non-superuser cannot connect if the server does not request a password.
--       HINT:  Target server's authentication method must be changed.

CREATE SERVER fdtest FOREIGN DATA WRAPPER dblink_fdw OPTIONS (hostaddr '127.0.0.1', dbname 'contrib_regression');

CREATE USER regress_dblink_user WITH PASSWORD 'secret';
CREATE USER MAPPING FOR regress_dblink_user SERVER fdtest OPTIONS (user 'regress_dblink_user', password 'secret');
GRANT USAGE ON FOREIGN SERVER fdtest TO regress_dblink_user;
GRANT SELECT ON TABLE foo TO regress_dblink_user;

\set ORIGINAL_USER :USER
\c - regress_dblink_user
SELECT dblink_connect('myconn', 'fdtest');
 dblink_connect
----------------
 OK
(1 row)

SELECT * FROM dblink('myconn', 'SELECT * FROM foo') AS t(a int, b text, c text[]);
 a  | b |       c
----+---+---------------
  0 | a | {a0,b0,c0}
  1 | b | {a1,b1,c1}
  2 | c | {a2,b2,c2}
  3 | d | {a3,b3,c3}
  4 | e | {a4,b4,c4}
  5 | f | {a5,b5,c5}
  6 | g | {a6,b6,c6}
  7 | h | {a7,b7,c7}
  8 | i | {a8,b8,c8}
  9 | j | {a9,b9,c9}
 10 | k | {a10,b10,c10}
(11 rows)

\c - :ORIGINAL_USER
REVOKE USAGE ON FOREIGN SERVER fdtest FROM regress_dblink_user;
REVOKE SELECT ON TABLE foo FROM regress_dblink_user;
DROP USER MAPPING FOR regress_dblink_user SERVER fdtest;
DROP USER regress_dblink_user;
DROP SERVER fdtest;
```
