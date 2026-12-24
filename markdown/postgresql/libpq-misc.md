<!-- 원문: https://www.postgresql.org/docs/19/libpq-misc.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 32.12. 기타 함수 {#LIBPQ-MISC}

언제나 그렇듯이, 어디에도 맞지 않는 함수가 몇 가지 있습니다.

<a id="LIBPQ-PQFREEMEM"></a>`PQfreemem`
:   libpq가 할당한 메모리를 해제합니다.

    ```text
    void PQfreemem(void *ptr);
    ```

    libpq가 할당한 메모리, 특히 [`PQescapeByteaConn`](https://www.postgresql.org/docs/19/libpq-exec.html#LIBPQ-PQESCAPEBYTEACONN), [`PQescapeBytea`](https://www.postgresql.org/docs/19/libpq-exec.html#LIBPQ-PQESCAPEBYTEA), [`PQunescapeBytea`](https://www.postgresql.org/docs/19/libpq-exec.html#LIBPQ-PQUNESCAPEBYTEA), `PQnotifies`가 할당한 메모리를 해제합니다. Microsoft Windows에서는 `free()`가 아니라 이 함수를 사용하는 것이 특히 중요합니다. DLL에서 메모리를 할당하고 애플리케이션에서 해제하는 것은 멀티스레드/단일 스레드, 릴리스/디버그, 정적/동적 플래그가 DLL과 애플리케이션에서 같을 때만 동작하기 때문입니다. Microsoft Windows가 아닌 플랫폼에서 이 함수는 표준 라이브러리 함수 `free()`와 같습니다.

<a id="LIBPQ-PQCONNINFOFREE"></a>`PQconninfoFree`
:   [`PQconndefaults`](libpq-connect.md#LIBPQ-PQCONNDEFAULTS)나 [`PQconninfoParse`](libpq-connect.md#LIBPQ-PQCONNINFOPARSE)가 할당한 데이터 구조를 해제합니다.

    ```text
    void PQconninfoFree(PQconninfoOption *connOptions);
    ```

    인수가 `NULL` 포인터이면 아무 작업도 수행하지 않습니다.

    배열에는 부수적인 문자열에 대한 참조가 들어 있으므로, 여기에는 단순한 [`PQfreemem`](#LIBPQ-PQFREEMEM)으로 충분하지 않습니다.

<a id="LIBPQ-PQENCRYPTPASSWORDCONN"></a>`PQencryptPasswordConn`
:   PostgreSQL 비밀번호의 암호화된 형태를 준비합니다.

    ```text
    char *PQencryptPasswordConn(PGconn *conn, const char *passwd, const char *user, const char *algorithm);
    ```

    이 함수는 `ALTER USER joe PASSWORD 'pwd'`와 같은 명령을 보내려는 클라이언트 애플리케이션에서 사용하도록 만들어졌습니다. 그러한 명령에 원래의 평문 비밀번호를 보내지 않는 것이 좋은 관행입니다. 명령 로그, 활동 표시 등에 노출될 수 있기 때문입니다. 대신 이 함수를 사용하여 비밀번호를 보내기 전에 암호화된 형태로 변환하세요.

    `passwd`와 `user` 인수는 평문 비밀번호와 그 비밀번호를 사용할 사용자의 SQL 이름입니다. `algorithm`은 비밀번호를 암호화하는 데 사용할 암호화 알고리즘을 지정합니다. 현재 지원되는 알고리즘은 `md5`와 `scram-sha-256`입니다(이전 서버 버전과의 호환성을 위해 `on`과 `off`도 `md5`의 별칭으로 받습니다). `scram-sha-256` 지원은 PostgreSQL 버전 10에서 도입되었으며 이전 서버 버전에서는 올바르게 동작하지 않는다는 점에 유의하세요. `algorithm`이 `NULL`이면 이 함수는 서버에 [password_encryption](runtime-config-connection.md#GUC-PASSWORD-ENCRYPTION) 설정의 현재 값을 쿼리합니다. 이는 차단될 수 있으며, 현재 트랜잭션이 중단되었거나 연결이 다른 쿼리를 실행하느라 사용 중이면 실패합니다. 서버의 기본 알고리즘을 사용하되 차단을 피하려면, [`PQencryptPasswordConn`](#LIBPQ-PQENCRYPTPASSWORDCONN)을 호출하기 전에 직접 `password_encryption`을 쿼리하고 그 값을 `algorithm`으로 전달하세요.

    반환 값은 `malloc`으로 할당된 문자열입니다. 호출자는 이 문자열에 이스케이프가 필요한 특수 문자가 들어 있지 않다고 가정할 수 있습니다. 사용을 마치면 [`PQfreemem`](#LIBPQ-PQFREEMEM)을 사용하여 결과를 해제하세요. 오류가 발생하면 `NULL`을 반환하고, 적절한 메시지가 연결 객체에 저장됩니다.

<a id="LIBPQ-PQCHANGEPASSWORD"></a>`PQchangePassword`
:   PostgreSQL 비밀번호를 변경합니다.

    ```text
    PGresult *PQchangePassword(PGconn *conn, const char *user, const char *passwd);
    ```

    이 함수는 `PQencryptPasswordConn`을 사용하여 `ALTER USER ... PASSWORD '...'` 명령을 만들고 실행하여 사용자의 비밀번호를 변경합니다. `PQencryptPasswordConn`과 같은 이유로 존재하지만, 명령을 만들고 실행까지 해 주므로 더 편리합니다. [`PQencryptPasswordConn`](#LIBPQ-PQENCRYPTPASSWORDCONN)에는 algorithm 인수로 `NULL`이 전달되므로, 암호화는 서버의 [password_encryption](runtime-config-connection.md#GUC-PASSWORD-ENCRYPTION) 설정에 따라 수행됩니다.

    `user`와 `passwd` 인수는 대상 사용자의 SQL 이름과 새 평문 비밀번호입니다.

    `ALTER USER` 명령의 결과를 나타내는 `PGresult` 포인터를 반환하거나, 명령을 실행하기 전에 루틴이 실패했으면 널 포인터를 반환합니다. [`PQresultStatus`](https://www.postgresql.org/docs/19/libpq-exec.html#LIBPQ-PQRESULTSTATUS) 함수를 호출하여 반환 값에 오류가 있는지 확인해야 합니다(널 포인터 값인 경우도 포함되며, 이 경우 `PGRES_FATAL_ERROR`를 반환합니다). 그러한 오류에 관한 자세한 정보를 얻으려면 [`PQerrorMessage`](libpq-status.md#LIBPQ-PQERRORMESSAGE)를 사용하세요.

<a id="LIBPQ-PQENCRYPTPASSWORD"></a>`PQencryptPassword`
:   PostgreSQL 비밀번호의 md5로 암호화된 형태를 준비합니다.

    ```text
    char *PQencryptPassword(const char *passwd, const char *user);
    ```

    [`PQencryptPassword`](#LIBPQ-PQENCRYPTPASSWORD)는 [`PQencryptPasswordConn`](#LIBPQ-PQENCRYPTPASSWORDCONN)의 더 오래된, 사용 중단된 버전입니다. 차이점은 [`PQencryptPassword`](#LIBPQ-PQENCRYPTPASSWORD)에는 연결 객체가 필요하지 않으며 암호화 알고리즘으로 항상 `md5`가 사용된다는 것입니다.

<a id="LIBPQ-PQMAKEEMPTYPGRESULT"></a>`PQmakeEmptyPGresult`
:   주어진 상태를 가진 빈 `PGresult` 객체를 만듭니다.

    ```text
    PGresult *PQmakeEmptyPGresult(PGconn *conn, ExecStatusType status);
    ```

    이는 빈 `PGresult` 객체를 할당하고 초기화하는 libpq의 내부 함수입니다. 메모리를 할당할 수 없으면 이 함수는 `NULL`을 반환합니다. 일부 애플리케이션에서는 결과 객체(특히 오류 상태를 가진 객체)를 직접 생성하는 것이 유용하므로 이 함수가 내보내져 있습니다. `conn`이 널이 아니고 `status`가 오류를 나타내면, 지정한 연결의 현재 오류 메시지가 `PGresult`에 복사됩니다. 또한 `conn`이 널이 아니면 연결에 등록된 모든 이벤트 프로시저가 `PGresult`에 복사됩니다. (이 프로시저들은 `PGEVT_RESULTCREATE` 호출을 받지 않습니다. 하지만 [`PQfireResultCreateEvents`](#LIBPQ-PQFIRERESULTCREATEEVENTS)를 참고하세요.) libpq 자체가 반환한 `PGresult`와 마찬가지로, 최종적으로 이 객체에 대해 [`PQclear`](https://www.postgresql.org/docs/19/libpq-exec.html#LIBPQ-PQCLEAR)를 호출해야 한다는 점에 유의하세요.

<a id="LIBPQ-PQFIRERESULTCREATEEVENTS"></a>`PQfireResultCreateEvents`
:   `PGresult` 객체에 등록된 각 이벤트 프로시저에 대해 `PGEVT_RESULTCREATE` 이벤트를 발생시킵니다([32.14절](https://www.postgresql.org/docs/19/libpq-events.html) 참고). 성공하면 0이 아닌 값을, 이벤트 프로시저가 하나라도 실패하면 0을 반환합니다.

    ```text
    int PQfireResultCreateEvents(PGconn *conn, PGresult *res);
    ```

    `conn` 인수는 이벤트 프로시저로 그대로 전달되지만 직접 사용되지는 않습니다. 이벤트 프로시저가 사용하지 않으면 `NULL`일 수 있습니다.

    이 객체에 대해 이미 `PGEVT_RESULTCREATE`나 `PGEVT_RESULTCOPY` 이벤트를 받은 이벤트 프로시저는 다시 호출되지 않습니다.

    이 함수가 [`PQmakeEmptyPGresult`](#LIBPQ-PQMAKEEMPTYPGRESULT)와 분리되어 있는 주된 이유는, 이벤트 프로시저를 호출하기 전에 `PGresult`를 생성하고 데이터를 채우는 것이 적절한 경우가 많기 때문입니다.

<a id="LIBPQ-PQCOPYRESULT"></a>`PQcopyResult`
:   `PGresult` 객체의 사본을 만듭니다. 사본은 원본 결과와 어떤 식으로도 연결되어 있지 않으며, 사본이 더 이상 필요하지 않으면 [`PQclear`](https://www.postgresql.org/docs/19/libpq-exec.html#LIBPQ-PQCLEAR)를 호출해야 합니다. 함수가 실패하면 `NULL`이 반환됩니다.

    ```text
    PGresult *PQcopyResult(const PGresult *src, int flags);
    ```

    이는 정확한 사본을 만들기 위한 것이 아닙니다. 반환되는 결과는 항상 `PGRES_TUPLES_OK` 상태가 되며, 원본의 오류 메시지는 복사하지 않습니다. (하지만 명령 상태 문자열은 복사합니다.) `flags` 인수는 그 밖에 무엇을 복사할지 결정합니다. 이는 여러 플래그의 비트 단위 OR입니다. `PG_COPYRES_ATTRS`는 원본 결과의 어트리뷰트(열 정의)를 복사하도록 지정합니다. `PG_COPYRES_TUPLES`는 원본 결과의 튜플을 복사하도록 지정합니다. (이는 어트리뷰트도 복사한다는 것을 함축합니다.) `PG_COPYRES_NOTICEHOOKS`는 원본 결과의 알림 훅을 복사하도록 지정합니다. `PG_COPYRES_EVENTS`는 원본 결과의 이벤트를 복사하도록 지정합니다. (하지만 원본과 연관된 인스턴스 데이터는 복사하지 않습니다.) 이벤트 프로시저는 `PGEVT_RESULTCOPY` 이벤트를 받습니다.

<a id="LIBPQ-PQSETRESULTATTRS"></a>`PQsetResultAttrs`
:   `PGresult` 객체의 어트리뷰트를 설정합니다.

    ```text
    int PQsetResultAttrs(PGresult *res, int numAttributes, PGresAttDesc *attDescs);
    ```

    제공된 `attDescs`가 결과에 복사됩니다. `attDescs` 포인터가 `NULL`이거나 `numAttributes`가 1보다 작으면 요청은 무시되고 함수는 성공합니다. `res`에 이미 어트리뷰트가 들어 있으면 함수는 실패합니다. 함수가 실패하면 반환 값은 0입니다. 함수가 성공하면 반환 값은 0이 아닙니다.

<a id="LIBPQ-PQSETVALUE"></a>`PQsetvalue`
:   `PGresult` 객체의 튜플 필드 값을 설정합니다.

    ```text
    int PQsetvalue(PGresult *res, int tup_num, int field_num, char *value, int len);
    ```

    이 함수는 필요에 따라 결과의 내부 튜플 배열을 자동으로 늘립니다. 하지만 `tup_num` 인수는 [`PQntuples`](https://www.postgresql.org/docs/19/libpq-exec.html#LIBPQ-PQNTUPLES)보다 작거나 같아야 하며, 이는 이 함수가 튜플 배열을 한 번에 튜플 하나씩만 늘릴 수 있다는 뜻입니다. 하지만 기존 튜플의 필드는 어떤 순서로든 수정할 수 있습니다. `field_num`에 이미 값이 존재하면 덮어씁니다. `len`이 -1이거나 `value`가 `NULL`이면 필드 값은 SQL null 값으로 설정됩니다. `value`는 결과의 전용 저장 공간에 복사되므로, 함수가 반환한 뒤에는 더 이상 필요하지 않습니다. 함수가 실패하면 반환 값은 0입니다. 함수가 성공하면 반환 값은 0이 아닙니다.

<a id="LIBPQ-PQRESULTALLOC"></a>`PQresultAlloc`
:   `PGresult` 객체를 위한 부수적인 저장 공간을 할당합니다.

    ```text
    void *PQresultAlloc(PGresult *res, size_t nBytes);
    ```

    이 함수로 할당한 모든 메모리는 `res`가 지워질 때 해제됩니다. 함수가 실패하면 반환 값은 `NULL`입니다. 결과는 `malloc`과 마찬가지로 모든 유형의 데이터에 대해 적절히 정렬되는 것이 보장됩니다.

<a id="LIBPQ-PQRESULTMEMORYSIZE"></a>`PQresultMemorySize`
:   `PGresult` 객체에 할당된 바이트 수를 가져옵니다.

    ```text
    size_t PQresultMemorySize(const PGresult *res);
    ```

    이 값은 `PGresult` 객체와 연관된 모든 `malloc` 요청의 합, 즉 [`PQclear`](https://www.postgresql.org/docs/19/libpq-exec.html#LIBPQ-PQCLEAR)가 해제할 모든 메모리입니다. 이 정보는 메모리 사용량을 관리하는 데 유용할 수 있습니다.

<a id="LIBPQ-PQLIBVERSION"></a>`PQlibVersion`
:   사용 중인 libpq의 버전을 반환합니다.

    ```text
    int PQlibVersion(void);
    ```

    이 함수의 결과를 사용하여 현재 로드된 libpq 버전에서 특정 기능을 사용할 수 있는지 런타임에 판단할 수 있습니다. 예를 들어 이 함수를 사용하여 [`PQconnectdb`](libpq-connect.md#LIBPQ-PQCONNECTDB)에서 어떤 연결 옵션을 사용할 수 있는지 알아낼 수 있습니다.

    결과는 라이브러리의 메이저 버전 번호에 10000을 곱하고 마이너 버전 번호를 더하여 만듭니다. 예를 들어 버전 10.1은 100001로, 버전 11.0은 110000으로 반환됩니다.

    메이저 버전 10 이전에는 PostgreSQL이 세 부분으로 된 버전 번호를 사용했으며, 처음 두 부분이 함께 메이저 버전을 나타냈습니다. 그러한 버전의 경우 [`PQlibVersion`](#LIBPQ-PQLIBVERSION)은 각 부분에 두 자리를 사용합니다. 예를 들어 버전 9.1.5는 90105로, 버전 9.2.0은 90200으로 반환됩니다.

    따라서 기능 호환성을 판단할 목적으로 논리적 메이저 버전 번호를 구하려면, 애플리케이션은 [`PQlibVersion`](#LIBPQ-PQLIBVERSION)의 결과를 10000이 아니라 100으로 나누어야 합니다. 모든 릴리스 계열에서 마이너 릴리스(버그 수정 릴리스) 사이에는 마지막 두 자리만 다릅니다.

    !!! note "Note"

        이 함수는 PostgreSQL 버전 9.1에서 나타났으므로 이전 버전에서 필요한 기능을 감지하는 데 사용할 수 없습니다. 이 함수를 호출하면 버전 9.1 이상에 대한 링크 의존성이 생기기 때문입니다.

<a id="LIBPQ-PQGETCURRENTTIMEUSEC"></a>`PQgetCurrentTimeUSec`
:   현재 시각을 Unix 에포크 이후의 마이크로초 수(즉, `time_t` 곱하기 100만)로 표현하여 가져옵니다.

    ```text
    pg_usec_time_t PQgetCurrentTimeUSec(void);
    ```

    이는 주로 [`PQsocketPoll`](libpq-connect.md#LIBPQ-PQSOCKETPOLL)과 함께 사용할 타임아웃 값을 계산하는 데 유용합니다.
