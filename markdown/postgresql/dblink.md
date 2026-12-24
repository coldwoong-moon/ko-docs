<!-- 원문: https://www.postgresql.org/docs/19/dblink.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.11. dblink: 다른 PostgreSQL 데이터베이스에 연결 {#DBLINK}

`dblink`는 데이터베이스 세션 안에서 다른 PostgreSQL 데이터베이스에 대한 연결을 지원하는 모듈입니다.

`dblink`는 대기 이벤트 유형 `Extension` 아래에 다음 대기 이벤트를 보고할 수 있습니다.

`DblinkConnect`
:   원격 서버에 대한 연결을 맺기를 기다리는 중입니다.

`DblinkGetConnect`
:   이미 열려 있는 연결 목록에서 찾을 수 없어 원격 서버에 대한 연결을 맺기를 기다립니다.

`DblinkGetResult`
:   원격 서버에서 쿼리 결과를 받기를 기다리는 중입니다.

더 현대적이고 표준을 준수하는 인프라를 사용하여 거의 같은 기능을 제공하는 [postgres_fdw](postgres-fdw.md)도 참고하세요.

**목차**

-   [dblink_connect](contrib-dblink-connect.md): 원격 데이터베이스에 대한 지속 연결을 엽니다
-   [dblink_connect_u](contrib-dblink-connect-u.md): 원격 데이터베이스에 대한 지속 연결을 안전하지 않은 방식으로 엽니다
-   [dblink_disconnect](contrib-dblink-disconnect.md): 원격 데이터베이스에 대한 지속 연결을 닫습니다
-   [dblink](contrib-dblink-function.md): 원격 데이터베이스에서 쿼리를 실행합니다
-   [dblink_exec](contrib-dblink-exec.md): 원격 데이터베이스에서 명령을 실행합니다
-   [dblink_open](contrib-dblink-open.md): 원격 데이터베이스에서 커서를 엽니다
-   [dblink_fetch](contrib-dblink-fetch.md): 원격 데이터베이스의 열린 커서에서 행을 반환합니다
-   [dblink_close](contrib-dblink-close.md): 원격 데이터베이스의 커서를 닫습니다
-   [dblink_get_connections](contrib-dblink-get-connections.md): 열려 있는 모든 이름 있는 dblink 연결의 이름을 반환합니다
-   [dblink_error_message](contrib-dblink-error-message.md): 이름 있는 연결의 마지막 오류 메시지를 가져옵니다
-   [dblink_send_query](contrib-dblink-send-query.md): 원격 데이터베이스에 비동기 쿼리를 보냅니다
-   [dblink_is_busy](contrib-dblink-is-busy.md): 연결이 비동기 쿼리로 사용 중인지 확인합니다
-   [dblink_get_notify](contrib-dblink-get-notify.md): 연결의 비동기 알림을 가져옵니다
-   [dblink_get_result](contrib-dblink-get-result.md): 비동기 쿼리 결과를 가져옵니다
-   [dblink_cancel_query](contrib-dblink-cancel-query.md): 이름 있는 연결의 활성 쿼리를 취소합니다
-   [dblink_get_pkey](contrib-dblink-get-pkey.md): 릴레이션의 기본 키 필드의 위치와 필드 이름을 반환합니다
-   [dblink_build_sql_insert](contrib-dblink-build-sql-insert.md): 로컬 튜플을 사용하고 기본 키 필드 값을 제공된 다른 값으로 바꾸어 INSERT 문을 만듭니다
-   [dblink_build_sql_delete](contrib-dblink-build-sql-delete.md): 기본 키 필드 값에 제공된 값을 사용하여 DELETE 문을 만듭니다
-   [dblink_build_sql_update](contrib-dblink-build-sql-update.md): 로컬 튜플을 사용하고 기본 키 필드 값을 제공된 다른 값으로 바꾸어 UPDATE 문을 만듭니다
