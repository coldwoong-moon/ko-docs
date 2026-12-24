<!-- 원문: https://www.postgresql.org/docs/19/contrib-dblink-get-connections.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# dblink_get_connections {#CONTRIB-DBLINK-GET-CONNECTIONS}

dblink_get_connections: 열려 있는 모든 이름 있는 dblink 연결의 이름을 반환합니다

## 개요

```text
dblink_get_connections() returns text[]
```

## 설명

`dblink_get_connections`는 열려 있는 모든 이름 있는 `dblink` 연결의 이름을 담은 배열을 반환합니다.

## 반환 값

연결 이름의 텍스트 배열을 반환하며, 없으면 NULL을 반환합니다.

## 예제

```sql
SELECT dblink_get_connections();
```
