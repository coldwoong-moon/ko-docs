<!-- 원문: https://www.postgresql.org/docs/19/libpq-oauth.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 32.20. OAuth 지원 {#LIBPQ-OAUTH}

libpq는 [RFC 8628](https://datatracker.ietf.org/doc/html/rfc8628)에 문서화된 OAuth v2 Device Authorization 클라이언트 플로에 대한 지원을 선택적 모듈로 구현합니다. Device Authorization을 내장 플로로 지원하도록 활성화하는 방법에 관한 정보는 [설치 문서](install-make.md#CONFIGURE-OPTION-WITH-LIBCURL)를 참고하세요.

지원이 활성화되어 있고 선택적 모듈이 설치되어 있으면, 서버가 인증 중에 [베어러 토큰을 요청할](auth-oauth.md) 때 libpq는 기본적으로 내장 플로를 사용합니다. 이 플로는 SSH를 통해 클라이언트를 실행하는 경우와 같이 클라이언트 애플리케이션을 실행하는 시스템에 사용할 수 있는 웹 브라우저가 없어도 이용할 수 있습니다.

내장 플로는 기본적으로 방문할 URL과 그곳에 입력할 사용자 코드를 출력합니다.

```bash
$ psql 'dbname=postgres oauth_issuer=https://example.com oauth_client_id=...'
Visit https://example.com/device and enter the code: ABCD-EFGH
```

(이 프롬프트는 [사용자 지정할 수 있습니다](#LIBPQ-OAUTH-AUTHDATA-PROMPT-OAUTH-DEVICE).) 그러면 사용자는 OAuth 제공자에 로그인하며, 제공자는 libpq와 서버가 사용자를 대신하여 작업을 수행하도록 허용할지 묻습니다. 계속하기 전에 표시된 URL과 권한을 주의 깊게 검토하여 예상과 일치하는지 확인하는 것이 항상 좋습니다. 신뢰할 수 없는 제3자에게는 권한을 부여하면 안 됩니다.

클라이언트 애플리케이션은 애플리케이션과의 상호 작용과 통합을 사용자 지정하기 위해 자체 플로를 구현할 수 있습니다. libpq에 사용자 정의 플로를 추가하는 방법에 관한 자세한 내용은 [32.20.1절](#LIBPQ-OAUTH-AUTHDATA-HOOKS)을 참고하세요.

OAuth 클라이언트 플로를 사용하려면 연결 문자열에 최소한 [oauth_issuer](libpq-connect.md#LIBPQ-CONNECT-OAUTH-ISSUER)와 [oauth_client_id](libpq-connect.md#LIBPQ-CONNECT-OAUTH-CLIENT-ID)가 들어 있어야 합니다. (이 설정은 조직의 OAuth 제공자가 결정합니다.) 내장 플로는 추가로 OAuth 인증 서버가 장치 인증 엔드포인트를 게시할 것을 요구합니다.

!!! note "Note"

    내장 Device Authorization 플로는 현재 Windows에서 지원되지 않습니다. 사용자 정의 클라이언트 플로는 구현할 수 있습니다.

## 32.20.1. Authdata 훅 {#LIBPQ-OAUTH-AUTHDATA-HOOKS}

클라이언트는 다음 훅 API를 사용하여 OAuth 플로의 동작을 수정하거나 교체할 수 있습니다.

<a id="LIBPQ-PQSETAUTHDATAHOOK"></a>`PQsetAuthDataHook`
:   `PGauthDataHook`을 설정하여, OAuth 클라이언트 플로의 하나 이상의 측면에 대한 libpq의 처리를 재정의합니다.

    ```text
    void PQsetAuthDataHook(PQauthDataHook_type hook);
    ```

    `hook`이 `NULL`이면 기본 핸들러가 다시 설치됩니다. 그렇지 않으면 애플리케이션은 다음 시그니처를 가진 콜백 함수에 대한 포인터를 전달합니다.

    ```text
    int hook_fn(PGauthData type, PGconn *conn, void *data);
    ```

    libpq는 애플리케이션의 동작이 필요할 때 이 함수를 호출합니다. `type`은 이루어지는 요청을 설명하고, `conn`은 인증 중인 연결 핸들이며, `data`는 요청별 메타데이터를 가리킵니다. 이 포인터의 내용은 `type`이 결정합니다. 지원되는 목록은 [32.20.1.1절](#LIBPQ-OAUTH-AUTHDATA-HOOKS-TYPES)을 참고하세요.

    훅은 서로 연결하여 협력 동작이나 대체 동작을 구현할 수 있습니다. 일반적으로 훅 구현은 들어온 `type`을 (그리고 경우에 따라 요청 메타데이터나 사용 중인 특정 `conn`의 설정도) 검사하여 특정 authdata를 처리할지 여부를 결정해야 합니다. 처리하지 않으면 체인의 이전 훅(`PQgetAuthDataHook`으로 가져올 수 있음)에 위임해야 합니다.

    0보다 큰 정수를 반환하여 성공을 나타냅니다. 음의 정수를 반환하면 오류 상황을 알리고 연결 시도를 포기합니다. (0 값은 기본 구현을 위해 예약되어 있습니다.)

<a id="LIBPQ-PQGETAUTHDATAHOOK"></a>`PQgetAuthDataHook`
:   `PGauthDataHook`의 현재 값을 가져옵니다.

    ```text
    PQauthDataHook_type PQgetAuthDataHook(void);
    ```

    초기화 시점(`PQsetAuthDataHook`을 처음 호출하기 전)에 이 함수는 `PQdefaultAuthDataHook`을 반환합니다.

### 32.20.1.1. 훅 유형 {#LIBPQ-OAUTH-AUTHDATA-HOOKS-TYPES}

다음의 `PGauthData` 유형과 해당 `data` 구조체가 정의되어 있습니다.

<a id="LIBPQ-OAUTH-AUTHDATA-PROMPT-OAUTH-DEVICE"></a>`PQAUTHDATA_PROMPT_OAUTH_DEVICE`
:   *PostgreSQL 18 이상에서 사용할 수 있습니다.*

    내장 장치 인증 클라이언트 플로 중의 기본 사용자 프롬프트를 교체합니다. `data`는 `PGpromptOAuthDevice`의 인스턴스를 가리킵니다.

    ```text
    typedef struct _PGpromptOAuthDevice
    {
        const char *verification_uri;   /* verification URI to visit */
        const char *user_code;          /* user code to enter */
        const char *verification_uri_complete;  /* optional combination of URI and
                                                 * code, or NULL */
        int         expires_in;         /* seconds until user code expires */
    } PGpromptOAuthDevice;
    ```

    libpq에 [포함할 수 있는](install-make.md#CONFIGURE-OPTION-WITH-LIBCURL) OAuth Device Authorization 플로에서는 최종 사용자가 브라우저로 URL을 방문한 다음, libpq가 사용자를 대신하여 서버에 연결하도록 허용하는 코드를 입력해야 합니다. 기본 프롬프트는 단순히 `verification_uri`와 `user_code`를 표준 오류에 출력합니다. 교체 구현은 GUI를 사용하는 등 원하는 방법으로 이 정보를 표시할 수 있습니다.

    이 콜백은 내장 장치 인증 플로 중에만 호출됩니다. 애플리케이션이 [사용자 정의 OAuth 플로](#LIBPQ-OAUTH-AUTHDATA-OAUTH-BEARER-TOKEN)를 설치하거나 libpq가 내장 플로에 대한 지원 없이 빌드되었으면 이 authdata 유형은 사용되지 않습니다.

    NULL이 아닌 `verification_uri_complete`가 제공되면 이를 선택적으로 텍스트가 아닌 확인에 사용할 수 있습니다(예를 들어 QR 코드를 표시하여). 이 경우에도 URL과 사용자 코드는 최종 사용자에게 표시해야 합니다. 제공자가 코드를 수동으로 확인하게 하고, 사용자가 텍스트가 아닌 방법을 사용할 수 없더라도 URL을 통해 계속할 수 있기 때문입니다. 자세한 내용은 [RFC 8628](https://datatracker.ietf.org/doc/html/rfc8628#section-3.3.1)의 3.3.1절을 참고하세요.

<a id="LIBPQ-OAUTH-AUTHDATA-OAUTH-BEARER-TOKEN"></a>`PQAUTHDATA_OAUTH_BEARER_TOKEN`
:   *PostgreSQL 18 이상에서 사용할 수 있습니다.*

    플로의 사용자 정의 구현을 추가하며, 내장 플로가 [설치되어](install-make.md#CONFIGURE-OPTION-WITH-LIBCURL) 있으면 이를 교체합니다. 훅은 현재 사용자/발급자/스코프 조합에 대한 베어러 토큰을 차단 없이 사용할 수 있으면 직접 반환하고, 그렇지 않으면 토큰을 가져올 비동기 콜백을 설정해야 합니다.

    !!! note "Note"

        PostgreSQL 릴리스 19 이상에서 애플리케이션은 [`PQAUTHDATA_OAUTH_BEARER_TOKEN_V2`](#LIBPQ-OAUTH-AUTHDATA-OAUTH-BEARER-TOKEN-V2)를 사용하는 것이 좋습니다.

    `data`는 `PGoauthBearerRequest`의 인스턴스를 가리키며, 구현이 이를 채워야 합니다.

    ```text
    typedef struct PGoauthBearerRequest
    {
        /* Hook inputs (constant across all calls) */
        const char *openid_configuration; /* OIDC discovery URL */
        const char *scope;                /* required scope(s), or NULL */

        /* Hook outputs */

        /*
         * Callback implementing a custom asynchronous OAuth flow. The signature is
         * platform-dependent: PQ_SOCKTYPE is SOCKET on Windows, and int everywhere
         * else.
         */
        PostgresPollingStatusType (*async) (PGconn *conn,
                                            struct PGoauthBearerRequest *request,
                                            PQ_SOCKTYPE *altsock);

        /* Callback to clean up custom allocations. */
        void        (*cleanup) (PGconn *conn, struct PGoauthBearerRequest *request);

        char       *token;   /* acquired Bearer token */
        void       *user;    /* hook-defined allocated data */
    } PGoauthBearerRequest;
    ```

    libpq는 훅에 두 가지 정보를 제공합니다. `openid_configuration`에는 인증 서버가 지원하는 플로를 설명하는 OAuth 디스커버리 문서의 URL이 들어 있고, `scope`에는 서버에 접근하는 데 필요한 OAuth 스코프를 공백으로 구분한 (비어 있을 수 있는) 목록이 들어 있습니다. 정보를 찾을 수 없었음을 나타내기 위해 둘 중 하나 또는 둘 다 `NULL`일 수 있습니다. (이 경우 구현은 미리 구성된 다른 지식을 사용하여 요구 사항을 알아낼 수도 있고, 실패하기로 선택할 수도 있습니다.)

    훅의 최종 출력은 `token`이며, 이는 연결에 사용할 유효한 베어러 토큰을 가리켜야 합니다. (이 토큰은 [oauth_issuer](libpq-connect.md#LIBPQ-CONNECT-OAUTH-ISSUER)가 발급하고 요청한 스코프를 가지고 있어야 하며, 그렇지 않으면 서버의 검증기 모듈이 연결을 거부합니다.) 할당된 토큰 문자열은 libpq가 연결을 마칠 때까지 유효해야 합니다. 훅은 libpq에 더 이상 토큰이 필요하지 않을 때 호출될 `cleanup` 콜백을 설정해야 합니다.

    훅을 처음 호출하는 동안 구현이 `token`을 즉시 생성할 수 없으면, 인증 서버와의 비차단 통신을 처리하도록 `async` 콜백을 설정해야 합니다. [^1] 이 콜백은 훅에서 반환되는 즉시 플로를 시작하기 위해 호출됩니다. 콜백이 차단 없이 더 진행할 수 없으면, 다시 진행할 수 있을 때 읽기/쓰기 준비로 표시될 파일 디스크립터를 `*altsock`에 설정한 뒤 `PGRES_POLLING_READING`이나 `PGRES_POLLING_WRITING`을 반환해야 합니다. (그러면 이 디스크립터는 `PQsocket()`을 통해 최상위 폴링 루프에 제공됩니다.) 플로가 완료되면 `token`을 설정한 뒤 `PGRES_POLLING_OK`를 반환하고, 실패를 나타내려면 `PGRES_POLLING_FAILED`를 반환합니다.

    구현은 `async`와 `cleanup` 콜백 호출에 걸쳐 관리용 추가 데이터를 저장하고 싶을 수 있습니다. 이를 위해 `user` 포인터가 제공됩니다. libpq는 그 내용을 건드리지 않으며 애플리케이션이 편한 대로 사용할 수 있습니다. (토큰을 정리할 때 할당한 것을 모두 해제하는 것을 잊지 마세요.)

<a id="LIBPQ-OAUTH-AUTHDATA-OAUTH-BEARER-TOKEN-V2"></a>`PQAUTHDATA_OAUTH_BEARER_TOKEN_V2`
:   *PostgreSQL 19 이상에서 사용할 수 있습니다.*

    [`PQAUTHDATA_OAUTH_BEARER_TOKEN`](#LIBPQ-OAUTH-AUTHDATA-OAUTH-BEARER-TOKEN)의 모든 기능과 함께, 사용자 정의 오류 메시지를 설정하고 클라이언트가 신뢰한 OAuth 발급자 ID를 가져오는 기능을 제공합니다.

    `data`는 `PGoauthBearerRequestV2`의 인스턴스를 가리킵니다.

    ```text
    typedef struct
    {
        PGoauthBearerRequest v1;    /* see the PGoauthBearerRequest struct, above */

        /* Hook inputs (constant across all calls) */
        const char *issuer;            /* the issuer identifier (RFC 9207) in use */

        /* Hook outputs */
        const char *error;             /* hook-defined error message */
    } PGoauthBearerRequestV2;
    ```

    애플리케이션은 먼저 `v1` 구조체 멤버를 사용하여 [위에서](#LIBPQ-OAUTH-AUTHDATA-OAUTH-BEARER-TOKEN) 설명한 대로 기본 API를 구현해야 합니다. 추가로 libpq는 `v1.async`와 `v1.cleanup` 콜백에 전달되는 `request` 포인터를 `(PGoauthBearerRequestV2 *)`로 안전하게 캐스트하여 아래에서 설명하는 추가 멤버를 사용할 수 있음을 보장합니다.

    !!! warning "Warning"

        `(PGoauthBearerRequestV2 *)`로 캐스트하는 것은 훅 유형이 `PQAUTHDATA_OAUTH_BEARER_TOKEN_V2`일 때*만* 안전합니다. 훅 구현이 v1(`PQAUTHDATA_OAUTH_BEARER_TOKEN`) 훅 요청을 처리할 때 v2 멤버에 접근하려고 하면 애플리케이션이 충돌하거나 잘못 동작할 수 있습니다.

    버전 1 API의 기능에 더해, v2 구조체는 훅을 위한 추가 입력과 출력을 제공합니다.

    `issuer`에는 현재 연결에 사용 중인, [RFC 9207](https://datatracker.ietf.org/doc/html/rfc9207)에 정의된 발급자 식별자가 들어 있습니다. 이 식별자는 [oauth_issuer](libpq-connect.md#LIBPQ-CONNECT-OAUTH-ISSUER)에서 파생됩니다. 혼동(mix-up) 공격을 피하려면 사용자 정의 플로는 인증 서버가 제공하는 모든 디스커버리 메타데이터가 이 발급자 ID와 일치하는지 확인해야 합니다.

    플로가 실패할 때 `error`가 사용자 정의 오류 메시지를 가리키도록 설정할 수 있습니다. 이 메시지는 [`PQerrorMessage`](libpq-status.md#LIBPQ-PQERRORMESSAGE)의 일부로 포함됩니다. 훅은 `v1.cleanup` 콜백 중에 오류 메시지를 위해 할당한 것을 모두 해제해야 합니다.

## 32.20.2. 디버깅과 개발자 설정 {#LIBPQ-OAUTH-DEBUGGING}

로컬 인증 서버를 대상으로 개발할 때는 클라이언트 애플리케이션에서 [oauth_ca_file](libpq-connect.md#LIBPQ-CONNECT-OAUTH-CA-FILE) 연결 매개변수(또는 동등한 `PGOAUTHCAFILE` 환경 변수)를 사용하는 것이 도움이 될 수 있습니다.

`PGOAUTHDEBUG` 환경 변수를 설정하여 디버그 기능을 활성화할 수 있습니다. 이 기능은 로컬 개발과 테스트의 편의를 위해 제공됩니다. 이 변수는 쉼표로 구분된 디버그 옵션 목록을 받습니다.

```text
PGOAUTHDEBUG=option1,option2,...         for safe options only
PGOAUTHDEBUG=UNSAFE:option1,option2,...  when using unsafe options
PGOAUTHDEBUG=UNSAFE                      legacy format; enables all options
```

사용할 수 있는 디버그 옵션은 다음과 같습니다.

`http`(안전하지 않음)
:   OAuth 제공자와의 교환 중에 암호화되지 않은 HTTP의 사용을 허용합니다. 이렇게 하면 OAuth 자격 증명이 암호화되지 않은 연결을 통해 전송될 수 있으며, 이는 극도로 위험하므로 로컬 테스트에만 사용해야 합니다.

`trace`(안전하지 않음)
:   OAuth 플로 중에 HTTP 트래픽을 표준 오류에 출력합니다. 이 출력에는 베어러 토큰, 클라이언트 시크릿, 액세스 토큰, 인증 코드를 비롯한 중요한 비밀이 들어 있습니다. 이 출력을 제3자와 절대 공유하지 마세요.

`dos-endpoint`(안전하지 않음)
:   일반적인 최소값인 1초 대신 0초의 재시도 간격을 사용하도록 허용합니다. 이는 테스트 속도를 높이지만, 정상 작업에서는 클라이언트가 바쁜 루프를 돌며 CPU와 네트워크 리소스를 소비하게 합니다.

`call-count`(안전함)
:   OAuth 플로가 완료되면 플로 플러그인에 대한 총 호출 횟수를 표준 오류에 출력합니다. 이는 개발자가 async 콜백 동작을 디버깅하는 데 도움이 됩니다.

`plugin-errors`(안전함)
:   플러그인 로딩 오류를 표준 오류에 출력합니다. 이는 OAuth 플러그인이 로드되지 않을 때 개발자와 패키지 관리자가 문제를 디버깅하는 데 도움이 됩니다.

안전하지 않은 옵션(`http`, `trace`, `dos-endpoint`)에는 `UNSAFE:` 접두사가 필요합니다. 이 접두사 없이 안전하지 않은 옵션을 지정하거나 옵션 이름이 인식되지 않으면, 경고가 표준 오류에 출력되고 그 옵션은 무시됩니다. 목록에 있는 다른 유효한 옵션은 계속 동작합니다. 안전한 옵션(`call-count`, `plugin-errors`)은 접두사 없이 사용할 수 있습니다.

예를 들면 다음과 같습니다.

```text
PGOAUTHDEBUG=call-count              safe options only
PGOAUTHDEBUG=UNSAFE:http,trace       enable HTTP and traffic logging
PGOAUTHDEBUG=UNSAFE:http,call-count  mix of unsafe and safe
```

!!! warning "Warning"

    프로덕션 환경에서는 안전하지 않은 디버그 옵션을 절대 사용하지 마세요. 이 옵션은 클라이언트와 서버를 공격하는 데 사용될 수 있는 비밀과 동작을 노출합니다. `trace` 출력을 제3자와 공유하지 마세요.

[^1]: `PQAUTHDATA_OAUTH_BEARER_TOKEN` 훅 콜백 중에 차단 작업을 수행하면 `PQconnectPoll`과 같은 비차단 연결 API를 방해하고 동시 연결이 진행되지 못하게 합니다. `PQconnectdb`와 같은 동기 연결 기본 함수만 사용하는 애플리케이션은 `async` 콜백을 구현하는 대신 훅 중에 동기적으로 토큰을 가져올 수 있지만, 필연적으로 한 번에 하나의 연결로 제한됩니다.
