<!-- 원문: https://www.postgresql.org/docs/19/libpq-notify.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 32.9. 비동기 알림 {#LIBPQ-NOTIFY}

PostgreSQL은 `LISTEN`과 `NOTIFY` 명령을 통해 비동기 알림을 제공합니다. 클라이언트 세션은 `LISTEN` 명령으로 특정 알림 채널에 대한 관심을 등록합니다(그리고 `UNLISTEN` 명령으로 수신 대기를 중지할 수 있습니다). 어떤 세션이든 특정 채널 이름으로 `NOTIFY` 명령을 실행하면, 그 채널을 수신 대기하는 모든 세션이 비동기적으로 알림을 받습니다. "페이로드" 문자열을 전달하여 수신자에게 추가 데이터를 전할 수 있습니다.

libpq 애플리케이션은 `LISTEN`, `UNLISTEN`, `NOTIFY` 명령을 일반 SQL 명령으로 제출합니다. 그 후 `PQnotifies`를 호출하여 `NOTIFY` 메시지의 도착을 감지할 수 있습니다.

`PQnotifies` 함수는 서버에서 받은 처리되지 않은 알림 메시지의 목록에서 다음 알림을 반환합니다. 대기 중인 알림이 없으면 널 포인터를 반환합니다. `PQnotifies`에서 알림이 반환되고 나면 그 알림은 처리된 것으로 간주되어 알림 목록에서 제거됩니다.

```text
PGnotify *PQnotifies(PGconn *conn);

typedef struct pgNotify
{
    char *relname;              /* notification channel name */
    int  be_pid;                /* process ID of notifying server process */
    char *extra;                /* notification payload string */
} PGnotify;
```

`PQnotifies`가 반환한 `PGnotify` 객체를 처리한 뒤에는 반드시 [`PQfreemem`](libpq-misc.md#LIBPQ-PQFREEMEM)으로 해제하세요. `PGnotify` 포인터를 해제하는 것으로 충분합니다. `relname`과 `extra` 필드는 별도로 할당된 것이 아닙니다. (이 필드들의 이름은 역사적인 것입니다. 특히 채널 이름은 릴레이션 이름과 아무런 관련이 없어도 됩니다.)

[예제 32.2](https://www.postgresql.org/docs/19/libpq-example.html#LIBPQ-EXAMPLE-2)는 비동기 알림의 사용법을 보여 주는 예제 프로그램입니다.

`PQnotifies`는 실제로 서버에서 데이터를 읽지 않습니다. 다른 libpq 함수가 이전에 흡수한 메시지를 반환할 뿐입니다. 아주 오래된 libpq 릴리스에서는 `NOTIFY` 메시지를 제때 받는 유일한 방법이, 빈 명령이라도 계속해서 명령을 제출한 다음 [`PQexec`](https://www.postgresql.org/docs/19/libpq-exec.html#LIBPQ-PQEXEC)를 호출할 때마다 `PQnotifies`를 확인하는 것이었습니다. 이 방법은 여전히 동작하지만, 처리 능력을 낭비하므로 사용 중단되었습니다.

실행할 유용한 명령이 없을 때 `NOTIFY` 메시지를 확인하는 더 좋은 방법은 [`PQconsumeInput`](https://www.postgresql.org/docs/19/libpq-async.html#LIBPQ-PQCONSUMEINPUT)을 호출한 다음 `PQnotifies`를 확인하는 것입니다. `select()`를 사용하여 서버에서 데이터가 도착하기를 기다릴 수 있으며, 그러면 할 일이 없는 한 CPU를 사용하지 않습니다. (`select()`에 사용할 파일 디스크립터 번호를 얻으려면 [`PQsocket`](libpq-status.md#LIBPQ-PQSOCKET)을 참고하세요.) 이 방법은 [`PQsendQuery`](https://www.postgresql.org/docs/19/libpq-async.html#LIBPQ-PQSENDQUERY)/[`PQgetResult`](https://www.postgresql.org/docs/19/libpq-async.html#LIBPQ-PQGETRESULT)로 명령을 제출하든 단순히 [`PQexec`](https://www.postgresql.org/docs/19/libpq-exec.html#LIBPQ-PQEXEC)를 사용하든 잘 동작한다는 점에 유의하세요. 하지만 명령을 처리하는 동안 알림이 도착했는지 보기 위해, [`PQgetResult`](https://www.postgresql.org/docs/19/libpq-async.html#LIBPQ-PQGETRESULT)나 [`PQexec`](https://www.postgresql.org/docs/19/libpq-exec.html#LIBPQ-PQEXEC)를 호출할 때마다 `PQnotifies`를 확인하는 것을 잊지 말아야 합니다.
