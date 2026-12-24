<!-- 원문: https://www.postgresql.org/docs/19/oauth-validator-init.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 50.2. 초기화 함수 {#OAUTH-VALIDATOR-INIT}

OAuth 검증기 모듈은 [oauth_validator_libraries](runtime-config-connection.md#GUC-OAUTH-VALIDATOR-LIBRARIES)에 나열된 공유 라이브러리에서 동적으로 로드됩니다. 모듈은 진행 중인 로그인에서 요청할 때 필요에 따라 로드됩니다. 라이브러리를 찾는 데는 일반적인 라이브러리 검색 경로가 사용됩니다. 검증기 콜백을 제공하고 그 라이브러리가 OAuth 검증기 모듈임을 나타내려면 `_PG_oauth_validator_module_init`라는 이름의 함수를 제공해야 합니다. 이 함수의 반환 값은 `OAuthValidatorCallbacks` 타입 구조체에 대한 포인터여야 하며, 이 구조체에는 매직 넘버와 모듈의 토큰 검증 함수에 대한 포인터들이 들어 있습니다. 반환된 포인터의 수명은 서버 수명과 같아야 하며, 이는 일반적으로 전역 범위에서 `static const` 변수로 정의하여 달성합니다.

```text
typedef struct OAuthValidatorCallbacks
{
    uint32        magic;            /* must be set to PG_OAUTH_VALIDATOR_MAGIC */

    ValidatorStartupCB startup_cb;
    ValidatorShutdownCB shutdown_cb;
    ValidatorValidateCB validate_cb;
} OAuthValidatorCallbacks;

typedef const OAuthValidatorCallbacks *(*OAuthValidatorModuleInit) (void);
```

`validate_cb` 콜백만 필수이고 나머지는 선택 사항입니다.
