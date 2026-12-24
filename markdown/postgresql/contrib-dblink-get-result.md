<!-- 원문: https://www.postgresql.org/docs/19/contrib-dblink-get-result.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# dblink_get_result {#CONTRIB-DBLINK-GET-RESULT}

dblink_get_result: 비동기 쿼리 결과를 가져옵니다

## 개요

```text
dblink_get_result(text connname [, bool fail_on_error]) returns setof record
```

## 설명

`dblink_get_result`는 이전에 `dblink_send_query`로 보낸 비동기 쿼리의 결과를 수집합니다. 쿼리가 아직 완료되지 않았으면 `dblink_get_result`는 완료될 때까지 기다립니다.

## 인수

`connname`
:   사용할 연결의 이름입니다.

`fail_on_error`
:   참이면(생략했을 때의 기본값) 연결의 원격 쪽에서 발생한 오류가 로컬에서도 오류를 발생시킵니다. 거짓이면 원격 오류가 로컬에서 NOTICE로 보고되고, 함수는 행을 반환하지 않습니다.

## 반환 값

비동기 쿼리(즉, 행을 반환하는 SQL 문)의 경우 이 함수는 쿼리가 생성한 행을 반환합니다. 이 함수를 사용하려면 앞서 `dblink`에서 설명한 것처럼 예상되는 열 집합을 지정해야 합니다.

비동기 명령(즉, 행을 반환하지 않는 SQL 문)의 경우 이 함수는 명령의 상태 문자열이 들어 있는 텍스트 열 하나로 된 행 하나를 반환합니다. 이 경우에도 호출하는 `FROM` 절에서 결과에 텍스트 열이 하나 있을 것이라고 지정해야 합니다.

## 참고

`dblink_send_query`가 1을 반환했으면 이 함수를 *반드시* 호출해야 합니다. 연결을 다시 사용하기 전에, 보낸 쿼리마다 한 번씩 호출하고 빈 집합 결과를 얻기 위해 한 번 더 호출해야 합니다.

`dblink_send_query`와 `dblink_get_result`를 사용하면 dblink는 원격 쿼리 결과 전체를 가져온 다음에야 로컬 쿼리 처리기에 결과를 반환하기 시작합니다. 쿼리가 많은 수의 행을 반환하면 로컬 세션에서 일시적으로 메모리가 크게 늘어날 수 있습니다. 그런 쿼리는 `dblink_open`으로 커서로 연 다음 한 번에 다룰 만한 수의 행을 가져오는 편이 나을 수 있습니다. 또는 큰 결과 집합을 디스크에 스풀링하여 메모리가 늘어나는 것을 피하는 일반 `dblink()`를 사용하세요.

## 예제

```text
contrib_regression=# SELECT dblink_connect('dtest1', 'dbname=contrib_regression');
 dblink_connect
----------------
 OK
(1 row)

contrib_regression=# SELECT * FROM
contrib_regression-# dblink_send_query('dtest1', 'SELECT * FROM foo WHERE f1 < 3') AS t1;
 t1
----
  1
(1 row)

contrib_regression=# SELECT * FROM dblink_get_result('dtest1') AS t1(f1 int, f2 text, f3 text[]);
 f1 | f2 |     f3
----+----+------------
  0 | a  | {a0,b0,c0}
  1 | b  | {a1,b1,c1}
  2 | c  | {a2,b2,c2}
(3 rows)

contrib_regression=# SELECT * FROM dblink_get_result('dtest1') AS t1(f1 int, f2 text, f3 text[]);
 f1 | f2 | f3
----+----+----
(0 rows)

contrib_regression=# SELECT * FROM
contrib_regression-# dblink_send_query('dtest1', 'SELECT * FROM foo WHERE f1 < 3; SELECT * FROM foo WHERE f1 > 6') AS t1;
 t1
----
  1
(1 row)

contrib_regression=# SELECT * FROM dblink_get_result('dtest1') AS t1(f1 int, f2 text, f3 text[]);
 f1 | f2 |     f3
----+----+------------
  0 | a  | {a0,b0,c0}
  1 | b  | {a1,b1,c1}
  2 | c  | {a2,b2,c2}
(3 rows)

contrib_regression=# SELECT * FROM dblink_get_result('dtest1') AS t1(f1 int, f2 text, f3 text[]);
 f1 | f2 |      f3
----+----+---------------
  7 | h  | {a7,b7,c7}
  8 | i  | {a8,b8,c8}
  9 | j  | {a9,b9,c9}
 10 | k  | {a10,b10,c10}
(4 rows)

contrib_regression=# SELECT * FROM dblink_get_result('dtest1') AS t1(f1 int, f2 text, f3 text[]);
 f1 | f2 | f3
----+----+----
(0 rows)
```
