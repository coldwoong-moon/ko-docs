<!-- 원문: https://www.postgresql.org/docs/19/contrib-dblink-function.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# dblink {#CONTRIB-DBLINK-FUNCTION}

dblink: 원격 데이터베이스에서 쿼리를 실행합니다

## 개요

```text
dblink(text connname, text sql [, bool fail_on_error]) returns setof record
dblink(text connstr, text sql [, bool fail_on_error]) returns setof record
dblink(text sql [, bool fail_on_error]) returns setof record
```

## 설명

`dblink`는 원격 데이터베이스에서 쿼리(보통 `SELECT`이지만, 행을 반환하는 SQL 문이면 무엇이든 가능)를 실행합니다.

두 개의 `text` 인수가 주어지면, 먼저 첫 번째 인수를 지속 연결의 이름으로 찾아봅니다. 찾으면 그 연결에서 명령을 실행합니다. 찾지 못하면 첫 번째 인수를 `dblink_connect`에서와 같이 연결 정보 문자열로 취급하고, 이 명령이 실행되는 동안에만 지정된 연결을 맺습니다.

## 인수

`connname`
:   사용할 연결의 이름입니다. 이름 없는 연결을 사용하려면 이 매개변수를 생략하세요.

`connstr`
:   앞서 `dblink_connect`에서 설명한 연결 정보 문자열입니다.

`sql`
:   원격 데이터베이스에서 실행하려는 SQL 쿼리입니다. 예를 들면 `SELECT * FROM foo`입니다.

`fail_on_error`
:   참이면(생략했을 때의 기본값) 연결의 원격 쪽에서 발생한 오류가 로컬에서도 오류를 발생시킵니다. 거짓이면 원격 오류가 로컬에서 NOTICE로 보고되고, 함수는 행을 반환하지 않습니다.

## 반환 값

이 함수는 쿼리가 생성한 행을 반환합니다. `dblink`는 어떤 쿼리에도 사용할 수 있으므로, 특정한 열 집합을 지정하는 대신 `record`를 반환하도록 선언되어 있습니다. 따라서 호출하는 쿼리에서 예상되는 열 집합을 지정해야 합니다. 그렇지 않으면 PostgreSQL은 무엇을 예상해야 할지 알 수 없습니다. 다음은 예제입니다.

```sql
SELECT *
    FROM dblink('dbname=mydb options=-csearch_path=',
                'SELECT proname, prosrc FROM pg_proc')
      AS t1(proname name, prosrc text)
    WHERE proname LIKE 'bytea%';
```

`FROM` 절의 "별칭" 부분에는 함수가 반환할 열의 이름과 타입을 지정해야 합니다. (별칭에 열 이름을 지정하는 것은 실제로 표준 SQL 구문이지만, 열 타입을 지정하는 것은 PostgreSQL 확장입니다.) 이렇게 하면 시스템이 함수를 실행해 보기 전에 `*`가 무엇으로 확장되어야 하는지, `WHERE` 절의 `proname`이 무엇을 가리키는지 알 수 있습니다. 원격 데이터베이스의 실제 쿼리 결과가 `FROM` 절에 표시된 것과 열의 수가 다르면 런타임에 오류가 발생합니다. 하지만 열 이름은 일치하지 않아도 되며, `dblink`는 타입이 정확히 일치할 것도 요구하지 않습니다. 반환된 데이터 문자열이 `FROM` 절에 선언된 열 타입의 유효한 입력이기만 하면 성공합니다.

## 참고

미리 정해진 쿼리로 `dblink`를 사용하는 편리한 방법은 뷰를 생성하는 것입니다. 이렇게 하면 모든 쿼리에 열 타입 정보를 일일이 적는 대신 뷰 안에 숨겨 둘 수 있습니다. 예를 들면 다음과 같습니다.

```sql
CREATE VIEW myremote_pg_proc AS
  SELECT *
    FROM dblink('dbname=postgres options=-csearch_path=',
                'SELECT proname, prosrc FROM pg_proc')
    AS t1(proname name, prosrc text);

SELECT * FROM myremote_pg_proc WHERE proname LIKE 'bytea%';
```

## 예제

```text
SELECT * FROM dblink('dbname=postgres options=-csearch_path=',
                     'SELECT proname, prosrc FROM pg_proc')
  AS t1(proname name, prosrc text) WHERE proname LIKE 'bytea%';
  proname   |   prosrc
------------+------------
 byteacat   | byteacat
 byteaeq    | byteaeq
 bytealt    | bytealt
 byteale    | byteale
 byteagt    | byteagt
 byteage    | byteage
 byteane    | byteane
 byteacmp   | byteacmp
 bytealike  | bytealike
 byteanlike | byteanlike
 byteain    | byteain
 byteaout   | byteaout
(12 rows)

SELECT dblink_connect('dbname=postgres options=-csearch_path=');
 dblink_connect
----------------
 OK
(1 row)

SELECT * FROM dblink('SELECT proname, prosrc FROM pg_proc')
  AS t1(proname name, prosrc text) WHERE proname LIKE 'bytea%';
  proname   |   prosrc
------------+------------
 byteacat   | byteacat
 byteaeq    | byteaeq
 bytealt    | bytealt
 byteale    | byteale
 byteagt    | byteagt
 byteage    | byteage
 byteane    | byteane
 byteacmp   | byteacmp
 bytealike  | bytealike
 byteanlike | byteanlike
 byteain    | byteain
 byteaout   | byteaout
(12 rows)

SELECT dblink_connect('myconn', 'dbname=regression options=-csearch_path=');
 dblink_connect
----------------
 OK
(1 row)

SELECT * FROM dblink('myconn', 'SELECT proname, prosrc FROM pg_proc')
  AS t1(proname name, prosrc text) WHERE proname LIKE 'bytea%';
  proname   |   prosrc
------------+------------
 bytearecv  | bytearecv
 byteasend  | byteasend
 byteale    | byteale
 byteagt    | byteagt
 byteage    | byteage
 byteane    | byteane
 byteacmp   | byteacmp
 bytealike  | bytealike
 byteanlike | byteanlike
 byteacat   | byteacat
 byteaeq    | byteaeq
 bytealt    | bytealt
 byteain    | byteain
 byteaout   | byteaout
(14 rows)
```
