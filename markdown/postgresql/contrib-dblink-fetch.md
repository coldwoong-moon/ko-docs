<!-- 원문: https://www.postgresql.org/docs/19/contrib-dblink-fetch.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# dblink_fetch {#CONTRIB-DBLINK-FETCH}

dblink_fetch: 원격 데이터베이스의 열린 커서에서 행을 반환합니다

## 개요

```text
dblink_fetch(text cursorname, int howmany [, bool fail_on_error]) returns setof record
dblink_fetch(text connname, text cursorname, int howmany [, bool fail_on_error]) returns setof record
```

## 설명

`dblink_fetch`는 이전에 `dblink_open`으로 만든 커서에서 행을 가져옵니다.

## 인수

`connname`
:   사용할 연결의 이름입니다. 이름 없는 연결을 사용하려면 이 매개변수를 생략하세요.

`cursorname`
:   행을 가져올 커서의 이름입니다.

`howmany`
:   가져올 최대 행 수입니다. 현재 커서 위치에서 시작하여 앞으로 이동하면서 다음 `howmany`개의 행을 가져옵니다. 커서가 끝에 도달하면 더 이상 행이 생성되지 않습니다.

`fail_on_error`
:   참이면(생략했을 때의 기본값) 연결의 원격 쪽에서 발생한 오류가 로컬에서도 오류를 발생시킵니다. 거짓이면 원격 오류가 로컬에서 NOTICE로 보고되고, 함수는 행을 반환하지 않습니다.

## 반환 값

이 함수는 커서에서 가져온 행을 반환합니다. 이 함수를 사용하려면 앞서 `dblink`에서 설명한 것처럼 예상되는 열 집합을 지정해야 합니다.

## 참고

`FROM` 절에 지정한 반환 열의 수와 원격 커서가 실제로 반환한 열의 수가 일치하지 않으면 오류가 발생합니다. 이 경우에도 원격 커서는 오류가 발생하지 않았을 때와 같은 수의 행만큼 진행됩니다. 원격 `FETCH`가 수행된 뒤에 로컬 쿼리에서 발생하는 다른 모든 오류의 경우에도 마찬가지입니다.

## 예제

```text
SELECT dblink_connect('dbname=postgres options=-csearch_path=');
 dblink_connect
----------------
 OK
(1 row)

SELECT dblink_open('foo', 'SELECT proname, prosrc FROM pg_proc WHERE proname LIKE ''bytea%''');
 dblink_open
-------------
 OK
(1 row)

SELECT * FROM dblink_fetch('foo', 5) AS (funcname name, source text);
 funcname |  source
----------+----------
 byteacat | byteacat
 byteacmp | byteacmp
 byteaeq  | byteaeq
 byteage  | byteage
 byteagt  | byteagt
(5 rows)

SELECT * FROM dblink_fetch('foo', 5) AS (funcname name, source text);
 funcname  |  source
-----------+-----------
 byteain   | byteain
 byteale   | byteale
 bytealike | bytealike
 bytealt   | bytealt
 byteane   | byteane
(5 rows)

SELECT * FROM dblink_fetch('foo', 5) AS (funcname name, source text);
  funcname  |   source
------------+------------
 byteanlike | byteanlike
 byteaout   | byteaout
(2 rows)

SELECT * FROM dblink_fetch('foo', 5) AS (funcname name, source text);
 funcname | source
----------+--------
(0 rows)
```
