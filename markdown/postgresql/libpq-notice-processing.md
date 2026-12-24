<!-- 원문: https://www.postgresql.org/docs/19/libpq-notice-processing.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 32.13. 알림(notice) 처리 {#LIBPQ-NOTICE-PROCESSING}

서버가 생성한 알림 메시지와 경고 메시지는 쿼리의 실패를 의미하지 않으므로 쿼리 실행 함수가 반환하지 않습니다. 대신 알림 처리 함수에 전달되며, 핸들러가 반환한 뒤 실행이 정상적으로 계속됩니다. 기본 알림 처리 함수는 메시지를 `stderr`에 출력하지만, 애플리케이션은 자체 처리 함수를 제공하여 이 동작을 재정의할 수 있습니다.

역사적인 이유로 알림 처리에는 알림 수신기(notice receiver)와 알림 처리기(notice processor)라는 두 단계가 있습니다. 기본 동작은 알림 수신기가 알림의 형식을 지정하고 출력할 문자열을 알림 처리기에 전달하는 것입니다. 하지만 자체 알림 수신기를 제공하기로 한 애플리케이션은 일반적으로 알림 처리기 계층을 무시하고 모든 작업을 알림 수신기에서 수행합니다.

`PQsetNoticeReceiver` 함수는 연결 객체의 현재 알림 수신기를 설정하거나 조회합니다. 마찬가지로 `PQsetNoticeProcessor`는 현재 알림 처리기를 설정하거나 조회합니다.

```text
typedef void (*PQnoticeReceiver) (void *arg, const PGresult *res);

PQnoticeReceiver
PQsetNoticeReceiver(PGconn *conn,
                    PQnoticeReceiver proc,
                    void *arg);

typedef void (*PQnoticeProcessor) (void *arg, const char *message);

PQnoticeProcessor
PQsetNoticeProcessor(PGconn *conn,
                     PQnoticeProcessor proc,
                     void *arg);
```

이 함수들은 각각 이전의 알림 수신기 또는 처리기 함수 포인터를 반환하고 새 값을 설정합니다. 널 함수 포인터를 제공하면 아무 동작도 하지 않지만 현재 포인터가 반환됩니다.

서버에서 알림이나 경고 메시지를 받거나 libpq 내부에서 생성되면 알림 수신기 함수가 호출됩니다. 메시지는 `PGRES_NONFATAL_ERROR PGresult` 형태로 전달됩니다. (이를 통해 수신기는 [`PQresultErrorField`](https://www.postgresql.org/docs/19/libpq-exec.html#LIBPQ-PQRESULTERRORFIELD)를 사용하여 개별 필드를 추출하거나, [`PQresultErrorMessage`](https://www.postgresql.org/docs/19/libpq-exec.html#LIBPQ-PQRESULTERRORMESSAGE)나 [`PQresultVerboseErrorMessage`](https://www.postgresql.org/docs/19/libpq-exec.html#LIBPQ-PQRESULTVERBOSEERRORMESSAGE)를 사용하여 미리 형식이 지정된 완전한 메시지를 얻을 수 있습니다.) `PQsetNoticeReceiver`에 전달한 것과 같은 void 포인터도 전달됩니다. (필요하면 이 포인터를 사용하여 애플리케이션별 상태에 접근할 수 있습니다.)

기본 알림 수신기는 단순히 ([`PQresultErrorMessage`](https://www.postgresql.org/docs/19/libpq-exec.html#LIBPQ-PQRESULTERRORMESSAGE)를 사용하여) 메시지를 추출하고 알림 처리기에 전달합니다.

알림 처리기는 텍스트 형식으로 주어진 알림이나 경고 메시지를 처리하는 역할을 합니다. 메시지의 문자열 텍스트(끝의 줄바꿈 포함)와, `PQsetNoticeProcessor`에 전달한 것과 같은 void 포인터가 전달됩니다. (필요하면 이 포인터를 사용하여 애플리케이션별 상태에 접근할 수 있습니다.)

기본 알림 처리기는 단순히 다음과 같습니다.

```text
static void
defaultNoticeProcessor(void *arg, const char *message)
{
    fprintf(stderr, "%s", message);
}
```

알림 수신기나 처리기를 설정하고 나면, `PGconn` 객체나 그로부터 만들어진 `PGresult` 객체가 존재하는 한 그 함수가 호출될 수 있다고 예상해야 합니다. `PGresult`를 생성할 때 `PGconn`의 현재 알림 처리 포인터가 `PGresult`에 복사되어 [`PQgetvalue`](https://www.postgresql.org/docs/19/libpq-exec.html#LIBPQ-PQGETVALUE)와 같은 함수가 사용할 수 있게 됩니다.
