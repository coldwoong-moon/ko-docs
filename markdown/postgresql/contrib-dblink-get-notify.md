<!-- 원문: https://www.postgresql.org/docs/19/contrib-dblink-get-notify.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# dblink_get_notify {#CONTRIB-DBLINK-GET-NOTIFY}

dblink_get_notify: 연결의 비동기 알림을 가져옵니다

## 개요

```text
dblink_get_notify() returns setof (notify_name text, be_pid int, extra text)
dblink_get_notify(text connname) returns setof (notify_name text, be_pid int, extra text)
```

## 설명

`dblink_get_notify`는 이름 없는 연결의 알림을 가져오거나, 이름을 지정하면 이름 있는 연결의 알림을 가져옵니다. dblink를 통해 알림을 받으려면 먼저 `dblink_exec`를 사용하여 `LISTEN`을 실행해야 합니다. 자세한 내용은 [LISTEN](sql-listen.md)과 [NOTIFY](sql-notify.md)를 참고하세요.

## 인수

`connname`
:   알림을 가져올 이름 있는 연결의 이름입니다.

## 반환 값

`setof (notify_name text, be_pid int, extra text)`를 반환하며, 없으면 빈 집합을 반환합니다.

## 예제

```text
SELECT dblink_exec('LISTEN virtual');
 dblink_exec
-------------
 LISTEN
(1 row)

SELECT * FROM dblink_get_notify();
 notify_name | be_pid | extra
-------------+--------+-------
(0 rows)

NOTIFY virtual;
NOTIFY

SELECT * FROM dblink_get_notify();
 notify_name | be_pid | extra
-------------+--------+-------
 virtual     |   1229 |
(1 row)
```
