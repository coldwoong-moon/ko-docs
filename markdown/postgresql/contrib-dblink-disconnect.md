<!-- 원문: https://www.postgresql.org/docs/19/contrib-dblink-disconnect.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# dblink_disconnect {#CONTRIB-DBLINK-DISCONNECT}

dblink_disconnect: 원격 데이터베이스에 대한 지속 연결을 닫습니다

## 개요

```text
dblink_disconnect() returns text
dblink_disconnect(text connname) returns text
```

## 설명

`dblink_disconnect()`는 이전에 `dblink_connect()`로 연 연결을 닫습니다. 인수가 없는 형식은 이름 없는 연결을 닫습니다.

## 인수

`connname`
:   닫을 이름 있는 연결의 이름입니다.

## 반환 값

상태를 반환하며, 항상 `OK`입니다(오류가 있으면 함수가 반환하는 대신 오류를 발생시키기 때문입니다).

## 예제

```text
SELECT dblink_disconnect();
 dblink_disconnect
-------------------
 OK
(1 row)

SELECT dblink_disconnect('myconn');
 dblink_disconnect
-------------------
 OK
(1 row)
```
