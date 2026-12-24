<!-- 원문: https://www.postgresql.org/docs/19/contrib-dblink-exec.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# dblink_exec {#CONTRIB-DBLINK-EXEC}

dblink_exec: 원격 데이터베이스에서 명령을 실행합니다

## 개요

```text
dblink_exec(text connname, text sql [, bool fail_on_error]) returns text
dblink_exec(text connstr, text sql [, bool fail_on_error]) returns text
dblink_exec(text sql [, bool fail_on_error]) returns text
```

## 설명

`dblink_exec`는 원격 데이터베이스에서 명령(즉, 행을 반환하지 않는 모든 SQL 문)을 실행합니다.

두 개의 `text` 인수가 주어지면, 먼저 첫 번째 인수를 지속 연결의 이름으로 찾아봅니다. 찾으면 그 연결에서 명령을 실행합니다. 찾지 못하면 첫 번째 인수를 `dblink_connect`에서와 같이 연결 정보 문자열로 취급하고, 이 명령이 실행되는 동안에만 지정된 연결을 맺습니다.

## 인수

`connname`
:   사용할 연결의 이름입니다. 이름 없는 연결을 사용하려면 이 매개변수를 생략하세요.

`connstr`
:   앞서 `dblink_connect`에서 설명한 연결 정보 문자열입니다.

`sql`
:   원격 데이터베이스에서 실행하려는 SQL 명령입니다. 예를 들면 `INSERT INTO foo VALUES (0, 'a', '{"a0","b0","c0"}')`입니다.

`fail_on_error`
:   참이면(생략했을 때의 기본값) 연결의 원격 쪽에서 발생한 오류가 로컬에서도 오류를 발생시킵니다. 거짓이면 원격 오류가 로컬에서 NOTICE로 보고되고, 함수의 반환 값이 `ERROR`로 설정됩니다.

## 반환 값

상태를 반환하며, 명령의 상태 문자열 또는 `ERROR`입니다.

## 예제

```text
SELECT dblink_connect('dbname=dblink_test_standby');
 dblink_connect
----------------
 OK
(1 row)

SELECT dblink_exec('insert into foo values(21, ''z'', ''{"a0","b0","c0"}'');');
   dblink_exec
-----------------
 INSERT 943366 1
(1 row)

SELECT dblink_connect('myconn', 'dbname=regression');
 dblink_connect
----------------
 OK
(1 row)

SELECT dblink_exec('myconn', 'insert into foo values(21, ''z'', ''{"a0","b0","c0"}'');');
   dblink_exec
------------------
 INSERT 6432584 1
(1 row)

SELECT dblink_exec('myconn', 'insert into pg_class values (''foo'')',false);
NOTICE:  sql error
DETAIL:  ERROR:  null value in column "relnamespace" violates not-null constraint

 dblink_exec
-------------
 ERROR
(1 row)
```
