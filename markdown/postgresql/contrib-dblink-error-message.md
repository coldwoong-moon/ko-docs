<!-- 원문: https://www.postgresql.org/docs/19/contrib-dblink-error-message.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# dblink_error_message {#CONTRIB-DBLINK-ERROR-MESSAGE}

dblink_error_message: 이름 있는 연결의 마지막 오류 메시지를 가져옵니다

## 개요

```text
dblink_error_message(text connname) returns text
```

## 설명

`dblink_error_message`는 주어진 연결의 가장 최근 원격 오류 메시지를 가져옵니다.

## 인수

`connname`
:   사용할 연결의 이름입니다.

## 반환 값

마지막 오류 메시지를 반환하거나, 이 연결에 오류가 없었으면 `OK`를 반환합니다.

## 참고

`dblink_send_query`로 비동기 쿼리를 시작하면, 연결에 연관된 오류 메시지는 서버의 응답 메시지를 소비할 때까지 업데이트되지 않을 수 있습니다. 이는 일반적으로 비동기 쿼리가 생성한 오류를 볼 수 있도록 `dblink_error_message`보다 먼저 `dblink_is_busy`나 `dblink_get_result`를 호출해야 한다는 뜻입니다.

## 예제

```sql
SELECT dblink_error_message('dtest1');
```
