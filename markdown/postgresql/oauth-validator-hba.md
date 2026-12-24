<!-- 원문: https://www.postgresql.org/docs/19/oauth-validator-hba.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 50.4. 사용자 정의 HBA 옵션 {#OAUTH-VALIDATOR-HBA}

미리 로드되는 다른 라이브러리와 마찬가지로, 검증기 모듈은 `postgresql.conf`에서 사용자가 구성할 수 있도록 [사용자 정의 GUC 매개변수](runtime-config-custom.md)를 정의할 수 있습니다. 하지만 전역이 아니라 더 세분화된 수준(예를 들어 특정 발급자나 사용자 그룹)에서 동작을 구성하는 것이 바람직할 수 있습니다.

PostgreSQL 19부터 검증기 구현은 `pg_hba.conf` 안에서 사용할 사용자 정의 옵션을 정의할 수 있습니다. 그러면 이 옵션들은 사용자에게 `validator.option`으로 [제공됩니다](auth-oauth.md#AUTH-OAUTH-VALIDATOR-OPTION). 사용자 정의 옵션을 등록하고 가져오는 API는 아래에서 설명합니다.

## 50.4.1. 옵션 API {#OAUTH-VALIDATOR-HBA-API}

모듈은 `startup_cb` 콜백 중에 `RegisterOAuthHBAOptions()`를 사용하여 사용자 정의 HBA 옵션 이름을 등록합니다.

```text
/*
 * Register a list of custom option names for use in pg_hba.conf. For each name
 * "foo" registered here, that option will be provided as "validator.foo" in
 * the HBA.
 *
 * Valid option names consist of alphanumeric ASCII, underscore (_), and hyphen
 * (-). Invalid option names will be ignored with a WARNING logged at
 * connection time.
 *
 * This function may only be called during the startup_cb callback. Multiple
 * calls are permitted, which will append to the existing list of registered
 * options; options cannot be unregistered.
 *
 * Parameters:
 *
 * - state: the state pointer passed to the startup_cb callback
 * - num:   the number of options in the opts array
 * - opts:  an array of null-terminated option names to register
 *
 * The list of option names is copied internally, and the opts array is not
 * required to remain valid after the call.
 */
void RegisterOAuthHBAOptions(ValidatorModuleState *state, int num,
                             const char *opts[]);
```

각 옵션의 값이 설정되어 있으면 나중에 `GetOAuthHBAOption()`을 사용하여 가져올 수 있습니다.

```text
/*
 * Retrieve the string value of an HBA option which was registered via
 * RegisterOAuthHBAOptions(). Usable only during validate_cb or shutdown_cb.
 *
 * If the user has set the corresponding option in pg_hba.conf, this function
 * returns that value as a null-terminated string, which must not be modified
 * or freed. NULL is returned instead if the user has not set this option, if
 * the option name was not registered, or if this function is incorrectly called
 * during the startup_cb.
 *
 * Parameters:
 *
 * - state:   the state pointer passed to the validate_cb/shutdown_cb callback
 * - optname: the name of the option to retrieve
 */
const char *GetOAuthHBAOption(const ValidatorModuleState *state,
                              const char *optname);
```

사용 예는 [50.4.3절](#OAUTH-VALIDATOR-HBA-EXAMPLE-USAGE)을 참고하세요.

## 50.4.2. 한계 {#OAUTH-VALIDATOR-HBA-LIMITATIONS}

-   옵션 이름에는 ASCII 영숫자, 밑줄(`_`), 하이픈(`-`)만 사용할 수 있습니다.

-   옵션 값은 항상 자유 형식 문자열입니다(숫자, 불리언, 열거형을 지원하는 사용자 정의 GUC와는 다릅니다).

-   구성을 다시 로드하는 동안 서버는 옵션 이름과 값을 확인할 수 없습니다. 대신 `pg_hba.conf`에 등록되지 않은 옵션이 있으면 연결이 실패합니다. 필요에 따라 옵션 값의 문법을 문서화하고 검증하는 것은 각 모듈의 책임입니다. [^1]

## 50.4.3. 사용 예 {#OAUTH-VALIDATOR-HBA-EXAMPLE-USAGE}

가상의 모듈에서 옵션 `foo`와 `bar`는 다음과 같이 등록할 수 있습니다.

```text
static void
validator_startup(ValidatorModuleState *state)
{
    static const char *opts[] = {
        "foo",      /* description of access privileges */
        "bar",      /* magic URL for additional administrator powers */
    };

    RegisterOAuthHBAOptions(state, lengthof(opts), opts);

    /* ...other setup... */
}
```

그러면 `pg_hba.conf`의 다음 샘플 항목에서 이 옵션들을 사용할 수 있습니다.

```bash
# TYPE   DATABASE   USER   ADDRESS    METHOD
hostssl  postgres   admin  0.0.0.0/0  oauth issuer=https://admin.example.com \
                                            scope="pg-admin openid email" \
                                            map=oauth-email \
                                            validator.foo="admin access" \
                                            validator.bar=https://magic.example.com

hostssl  postgres   all    0.0.0.0/0  oauth issuer=https://www.example.com \
                                            scope="pg-user openid email" \
                                            map=oauth-email \
                                            validator.foo="user access"
```

모듈은 검증 중에 HBA에서 옵션 설정을 가져올 수 있습니다.

```text
static bool
validate_token(const ValidatorModuleState *state,
               const char *token, const char *role,
               ValidatorModuleResult *res)
{
    const char *foo = GetOAuthHBAOption(state, "foo"); /* "admin access" or "user access" */
    const char *bar = GetOAuthHBAOption(state, "bar"); /* "https://magic.example.com" or NULL */

    if (bar && !is_valid_url(bar))
    {
        res->error_detail = psprintf("validator.bar (\"%s\") is not a valid URL.", bar);
        return false;
    }

    /* proceed to validate token */
}
```

여러 검증기를 사용하는 경우 각각의 등록된 옵션 목록은 서로 독립적으로 유지됩니다.

```text
in postgresql.conf:
oauth_validator_libraries = 'example_org, my_validator'

in pg_hba.conf:
# TYPE   DATABASE   USER   ADDRESS    METHOD
hostssl  postgres   admin  0.0.0.0/0  oauth issuer=https://admin.example.com \
                                            scope="pg-admin openid email" \
                                            map=oauth-email \
                                            validator=my_validator \
                                            validator.foo="admin access" \
                                            validator.bar=https://magic.example.com

hostssl  postgres   all    0.0.0.0/0  oauth issuer=https://www.example.org \
                                            scope="pg-user openid profile" \
                                            validator=example_org \
                                            delegate_ident_mapping=1 \
                                            validator.magic=on \
                                            validator.more_magic=off
```

[^1]: 모듈이 `validate_cb` 중에 유효하지 않은 옵션 값을 발견하면, `result->error_detail`을 문제에 대한 설명으로 설정하고 `false`를 반환하여 [내부 오류를 알리는](oauth-validator-callbacks.md#OAUTH-VALIDATOR-CALLBACK-VALIDATE) 것이 좋습니다.
