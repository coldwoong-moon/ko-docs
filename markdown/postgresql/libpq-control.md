<!-- 원문: https://www.postgresql.org/docs/19/libpq-control.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 32.11. 제어 함수 {#LIBPQ-CONTROL}

이 함수들은 libpq 동작의 여러 가지 세부 사항을 제어합니다.

<a id="LIBPQ-PQCLIENTENCODING"></a>`PQclientEncoding`
:   클라이언트 인코딩을 반환합니다.

    ```text
    int PQclientEncoding(const PGconn *conn);
    ```

    `EUC_JP`와 같은 기호 문자열이 아니라 인코딩 ID를 반환한다는 점에 유의하세요. 실패하면 -1을 반환합니다. 인코딩 ID를 인코딩 이름으로 변환하려면 다음을 사용할 수 있습니다.

    ```text
    char *pg_encoding_to_char(int encoding_id);
    ```

<a id="LIBPQ-PQSETCLIENTENCODING"></a>`PQsetClientEncoding`
:   클라이언트 인코딩을 설정합니다.

    ```text
    int PQsetClientEncoding(PGconn *conn, const char *encoding);
    ```

    `conn`은 서버에 대한 연결이고, `encoding`은 사용하려는 인코딩입니다. 함수가 인코딩을 성공적으로 설정하면 0을, 그렇지 않으면 -1을 반환합니다. 이 연결의 현재 인코딩은 [`PQclientEncoding`](#LIBPQ-PQCLIENTENCODING)을 사용하여 알아낼 수 있습니다.

<a id="LIBPQ-PQSETERRORVERBOSITY"></a>`PQsetErrorVerbosity`
:   [`PQerrorMessage`](libpq-status.md#LIBPQ-PQERRORMESSAGE)와 [`PQresultErrorMessage`](https://www.postgresql.org/docs/19/libpq-exec.html#LIBPQ-PQRESULTERRORMESSAGE)가 반환하는 메시지의 상세도를 결정합니다.

    ```text
    typedef enum
    {
        PQERRORS_TERSE,
        PQERRORS_DEFAULT,
        PQERRORS_VERBOSE,
        PQERRORS_SQLSTATE
    } PGVerbosity;

    PGVerbosity PQsetErrorVerbosity(PGconn *conn, PGVerbosity verbosity);
    ```

    [`PQsetErrorVerbosity`](#LIBPQ-PQSETERRORVERBOSITY)는 상세도 모드를 설정하고 연결의 이전 설정을 반환합니다. *TERSE* 모드에서는 반환되는 메시지에 심각도, 기본 텍스트, 위치만 포함되며, 이는 보통 한 줄에 들어갑니다. *DEFAULT* 모드는 위의 내용에 더해 세부 정보, 힌트, 컨텍스트 필드가 포함된 메시지를 생성합니다(이들은 여러 줄에 걸칠 수 있습니다). *VERBOSE* 모드에는 사용할 수 있는 모든 필드가 포함됩니다. *SQLSTATE* 모드에는 오류 심각도와, 사용할 수 있는 경우 `SQLSTATE` 오류 코드만 포함됩니다(사용할 수 없으면 출력은 *TERSE* 모드와 같습니다).

    상세도 설정을 변경해도 이미 존재하는 `PGresult` 객체에서 얻을 수 있는 메시지에는 영향을 주지 않으며, 이후에 생성된 객체에만 영향을 줍니다. (하지만 이전 오류를 다른 상세도로 출력하려면 [`PQresultVerboseErrorMessage`](https://www.postgresql.org/docs/19/libpq-exec.html#LIBPQ-PQRESULTVERBOSEERRORMESSAGE)를 참고하세요.)

<a id="LIBPQ-PQSETERRORCONTEXTVISIBILITY"></a>`PQsetErrorContextVisibility`
:   [`PQerrorMessage`](libpq-status.md#LIBPQ-PQERRORMESSAGE)와 [`PQresultErrorMessage`](https://www.postgresql.org/docs/19/libpq-exec.html#LIBPQ-PQRESULTERRORMESSAGE)가 반환하는 메시지에서 `CONTEXT` 필드의 처리를 결정합니다.

    ```text
    typedef enum
    {
        PQSHOW_CONTEXT_NEVER,
        PQSHOW_CONTEXT_ERRORS,
        PQSHOW_CONTEXT_ALWAYS
    } PGContextVisibility;

    PGContextVisibility PQsetErrorContextVisibility(PGconn *conn, PGContextVisibility show_context);
    ```

    [`PQsetErrorContextVisibility`](#LIBPQ-PQSETERRORCONTEXTVISIBILITY)는 컨텍스트 표시 모드를 설정하고 연결의 이전 설정을 반환합니다. 이 모드는 `CONTEXT` 필드가 메시지에 포함되는지를 제어합니다. *NEVER* 모드는 `CONTEXT`를 결코 포함하지 않으며, *ALWAYS*는 사용할 수 있으면 항상 포함합니다. (기본값인) *ERRORS* 모드에서는 `CONTEXT` 필드가 오류 메시지에만 포함되고 알림과 경고에는 포함되지 않습니다. (하지만 상세도 설정이 *TERSE*나 *SQLSTATE*이면 컨텍스트 표시 모드와 관계없이 `CONTEXT` 필드가 생략됩니다.)

    이 모드를 변경해도 이미 존재하는 `PGresult` 객체에서 얻을 수 있는 메시지에는 영향을 주지 않으며, 이후에 생성된 객체에만 영향을 줍니다. (하지만 이전 오류를 다른 표시 모드로 출력하려면 [`PQresultVerboseErrorMessage`](https://www.postgresql.org/docs/19/libpq-exec.html#LIBPQ-PQRESULTVERBOSEERRORMESSAGE)를 참고하세요.)

<a id="LIBPQ-PQTRACE"></a>`PQtrace`
:   클라이언트/서버 통신을 디버깅 파일 스트림으로 추적하는 기능을 활성화합니다.

    ```text
    void PQtrace(PGconn *conn, FILE *stream);
    ```

    각 줄은 선택적인 타임스탬프, 방향 표시(클라이언트에서 서버로 가는 메시지는 `F`, 서버에서 클라이언트로 가는 메시지는 `B`), 메시지 길이, 메시지 유형, 메시지 내용으로 구성됩니다. 메시지 내용이 아닌 필드(타임스탬프, 방향, 길이, 메시지 유형)는 탭으로 구분됩니다. 메시지 내용은 공백으로 구분됩니다. 프로토콜 문자열은 큰따옴표로 둘러싸고, 데이터 값으로 사용되는 문자열은 작은따옴표로 둘러쌉니다. 출력할 수 없는 문자는 16진수 이스케이프로 출력됩니다. 메시지 유형별 추가 세부 정보는 [54.7절](https://www.postgresql.org/docs/19/protocol-message-formats.html)에서 찾을 수 있습니다.

    !!! note "Note"

        Windows에서는 libpq 라이브러리와 애플리케이션을 서로 다른 플래그로 컴파일하면, `FILE` 포인터의 내부 표현이 다르기 때문에 이 함수를 호출할 때 애플리케이션이 충돌합니다. 특히 멀티스레드/단일 스레드, 릴리스/디버그, 정적/동적 플래그는 라이브러리와 그 라이브러리를 사용하는 모든 애플리케이션에서 같아야 합니다.

<a id="LIBPQ-PQSETTRACEFLAGS"></a>`PQsetTraceFlags`
:   클라이언트/서버 통신의 추적 동작을 제어합니다.

    ```text
    void PQsetTraceFlags(PGconn *conn, int flags);
    ```

    `flags`에는 추적의 작동 모드를 설명하는 플래그 비트가 들어 있습니다. `flags`에 `PQTRACE_SUPPRESS_TIMESTAMPS`가 들어 있으면 각 메시지를 출력할 때 타임스탬프가 포함되지 않습니다. `flags`에 `PQTRACE_REGRESS_MODE`가 들어 있으면, 출력을 테스트 프레임워크에서 더 편리하게 사용할 수 있도록 각 메시지를 출력할 때 객체 OID와 같은 일부 필드를 가립니다. 이 함수는 `PQtrace`를 호출한 뒤에 호출해야 합니다.

<a id="LIBPQ-PQUNTRACE"></a>`PQuntrace`
:   [`PQtrace`](#LIBPQ-PQTRACE)로 시작한 추적을 비활성화합니다.

    ```text
    void PQuntrace(PGconn *conn);
    ```
