<!-- 원문: https://www.postgresql.org/docs/19/contrib-dblink-close.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# dblink_close {#CONTRIB-DBLINK-CLOSE}

dblink_close: 원격 데이터베이스의 커서를 닫습니다

## 개요

```text
dblink_close(text cursorname [, bool fail_on_error]) returns text
dblink_close(text connname, text cursorname [, bool fail_on_error]) returns text
```

## 설명

`dblink_close`는 이전에 `dblink_open`으로 연 커서를 닫습니다.

## 인수

`connname`
:   사용할 연결의 이름입니다. 이름 없는 연결을 사용하려면 이 매개변수를 생략하세요.

`cursorname`
:   닫을 커서의 이름입니다.

`fail_on_error`
:   참이면(생략했을 때의 기본값) 연결의 원격 쪽에서 발생한 오류가 로컬에서도 오류를 발생시킵니다. 거짓이면 원격 오류가 로컬에서 NOTICE로 보고되고, 함수의 반환 값이 `ERROR`로 설정됩니다.

## 반환 값

상태를 반환하며, `OK` 또는 `ERROR`입니다.

## 참고

`dblink_open`이 명시적인 트랜잭션 블록을 시작했고 이 커서가 이 연결에 마지막으로 남은 열린 커서이면, `dblink_close`가 그에 대응하는 `COMMIT`을 실행합니다.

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

SELECT dblink_close('foo');
 dblink_close
--------------
 OK
(1 row)
```
