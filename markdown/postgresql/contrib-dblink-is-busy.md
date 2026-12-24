<!-- 원문: https://www.postgresql.org/docs/19/contrib-dblink-is-busy.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# dblink_is_busy {#CONTRIB-DBLINK-IS-BUSY}

dblink_is_busy: 연결이 비동기 쿼리로 사용 중인지 확인합니다

## 개요

```text
dblink_is_busy(text connname) returns int
```

## 설명

`dblink_is_busy`는 비동기 쿼리가 진행 중인지 검사합니다.

## 인수

`connname`
:   검사할 연결의 이름입니다.

## 반환 값

연결이 사용 중이면 1을, 사용 중이 아니면 0을 반환합니다. 이 함수가 0을 반환하면 `dblink_get_result`가 차단되지 않는 것이 보장됩니다.

## 예제

```sql
SELECT dblink_is_busy('dtest1');
```
