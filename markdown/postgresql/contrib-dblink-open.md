<!-- 원문: https://www.postgresql.org/docs/19/contrib-dblink-open.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# dblink_open {#CONTRIB-DBLINK-OPEN}

dblink_open: 원격 데이터베이스에서 커서를 엽니다

## 개요

```text
dblink_open(text cursorname, text sql [, bool fail_on_error]) returns text
dblink_open(text connname, text cursorname, text sql [, bool fail_on_error]) returns text
```

## 설명

`dblink_open()`은 원격 데이터베이스에서 커서를 엽니다. 이후에 `dblink_fetch()`와 `dblink_close()`로 커서를 조작할 수 있습니다.

## 인수

`connname`
:   사용할 연결의 이름입니다. 이름 없는 연결을 사용하려면 이 매개변수를 생략하세요.

`cursorname`
:   이 커서에 지정할 이름입니다.

`sql`
:   원격 데이터베이스에서 실행하려는 `SELECT` 문입니다. 예를 들면 `SELECT * FROM pg_class`입니다.

`fail_on_error`
:   참이면(생략했을 때의 기본값) 연결의 원격 쪽에서 발생한 오류가 로컬에서도 오류를 발생시킵니다. 거짓이면 원격 오류가 로컬에서 NOTICE로 보고되고, 함수의 반환 값이 `ERROR`로 설정됩니다.

## 반환 값

상태를 반환하며, `OK` 또는 `ERROR`입니다.

## 참고

커서는 트랜잭션 안에서만 유지될 수 있으므로, 원격 쪽이 이미 트랜잭션 안에 있지 않으면 `dblink_open`은 원격 쪽에서 명시적인 트랜잭션 블록(`BEGIN`)을 시작합니다. 이 트랜잭션은 대응하는 `dblink_close`가 실행될 때 다시 닫힙니다. `dblink_open`과 `dblink_close` 사이에 `dblink_exec`를 사용하여 데이터를 변경한 다음 오류가 발생하거나 `dblink_close` 전에 `dblink_disconnect`를 사용하면, 트랜잭션이 중단되므로 변경 내용을 *잃게 된다는* 점에 유의하세요.

## 예제

```text
SELECT dblink_connect('dbname=postgres options=-csearch_path=');
 dblink_connect
----------------
 OK
(1 row)

SELECT dblink_open('foo', 'SELECT proname, prosrc FROM pg_proc');
 dblink_open
-------------
 OK
(1 row)
```
