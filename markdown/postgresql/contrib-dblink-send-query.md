<!-- 원문: https://www.postgresql.org/docs/19/contrib-dblink-send-query.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# dblink_send_query {#CONTRIB-DBLINK-SEND-QUERY}

dblink_send_query: 원격 데이터베이스에 비동기 쿼리를 보냅니다

## 개요

```text
dblink_send_query(text connname, text sql) returns int
```

## 설명

`dblink_send_query`는 비동기적으로, 즉 결과를 곧바로 기다리지 않고 실행할 쿼리를 보냅니다. 연결에 이미 진행 중인 비동기 쿼리가 있으면 안 됩니다.

비동기 쿼리를 성공적으로 보낸 뒤에는 `dblink_is_busy`로 완료 상태를 확인할 수 있으며, 최종적으로 `dblink_get_result`로 결과를 수집합니다. `dblink_cancel_query`를 사용하여 활성 상태인 비동기 쿼리의 취소를 시도할 수도 있습니다.

## 인수

`connname`
:   사용할 연결의 이름입니다.

`sql`
:   원격 데이터베이스에서 실행하려는 SQL 문입니다. 예를 들면 `SELECT * FROM pg_class`입니다.

## 반환 값

쿼리를 성공적으로 보냈으면 1을, 그렇지 않으면 0을 반환합니다.

## 예제

```sql
SELECT dblink_send_query('dtest1', 'SELECT * FROM foo WHERE f1 < 3');
```
