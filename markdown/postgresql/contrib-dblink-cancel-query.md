<!-- 원문: https://www.postgresql.org/docs/19/contrib-dblink-cancel-query.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# dblink_cancel_query {#CONTRIB-DBLINK-CANCEL-QUERY}

dblink_cancel_query: 이름 있는 연결의 활성 쿼리를 취소합니다

## 개요

```text
dblink_cancel_query(text connname) returns text
```

## 설명

`dblink_cancel_query`는 이름이 지정된 연결에서 진행 중인 쿼리의 취소를 시도합니다. 반드시 성공한다는 보장은 없다는 점에 유의하세요(예를 들어 원격 쿼리가 이미 끝났을 수 있습니다). 취소 요청은 쿼리가 곧 실패할 가능성을 높일 뿐입니다. 예를 들어 `dblink_get_result`를 호출하는 등 정상적인 쿼리 프로토콜을 여전히 완료해야 합니다.

## 인수

`connname`
:   사용할 연결의 이름입니다.

## 반환 값

취소 요청을 보냈으면 `OK`를, 실패하면 오류 메시지의 텍스트를 반환합니다.

## 예제

```sql
SELECT dblink_cancel_query('dtest1');
```
