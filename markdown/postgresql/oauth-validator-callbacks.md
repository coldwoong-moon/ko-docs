<!-- 원문: https://www.postgresql.org/docs/19/oauth-validator-callbacks.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 50.3. OAuth 검증기 콜백 {#OAUTH-VALIDATOR-CALLBACKS}

OAuth 검증기 모듈은 콜백 집합을 정의하여 기능을 구현합니다. 서버는 사용자의 인증 요청을 처리하기 위해 필요에 따라 이 콜백들을 호출합니다.

## 50.3.1. 시작 콜백 {#OAUTH-VALIDATOR-CALLBACK-STARTUP}

`startup_cb` 콜백은 모듈을 로드한 직후에 실행됩니다. 이 콜백은 로컬 상태를 설정하고, [사용자 정의 HBA 옵션](oauth-validator-hba.md)을 정의하고, 필요한 경우 추가 초기화를 수행하는 데 사용할 수 있습니다. 검증기 모듈에 상태가 있으면 `state->private_data`를 사용하여 저장할 수 있습니다.

```text
typedef void (*ValidatorStartupCB) (ValidatorModuleState *state);
```

## 50.3.2. 검증 콜백 {#OAUTH-VALIDATOR-CALLBACK-VALIDATE}

`validate_cb` 콜백은 사용자가 OAuth를 사용하여 인증을 시도할 때 OAuth 교환 중에 실행됩니다. 이전 호출에서 설정한 상태는 `state->private_data`에서 사용할 수 있습니다.

```text
typedef bool (*ValidatorValidateCB) (const ValidatorModuleState *state,
                                     const char *token, const char *role,
                                     ValidatorModuleResult *result);
```

`token`에는 검증할 베어러 토큰이 들어 있습니다. PostgreSQL은 토큰이 문법적으로 올바른 형식임을 보장했지만, 다른 검증은 수행하지 않았습니다. `role`에는 사용자가 로그인하려고 요청한 역할이 들어 있습니다. 콜백은 다음과 같이 정의된 `result` 구조체에 출력 매개변수를 설정해야 합니다.

```text
typedef struct ValidatorModuleResult
{
    bool        authorized;
    char       *authn_id;
    char       *error_detail;
} ValidatorModuleResult;
```

모듈이 `result->authorized`를 `true`로 설정한 경우에만 연결이 진행됩니다. 사용자를 인증하려면, (토큰을 사용하여 판별한) 인증된 사용자 이름을 palloc으로 할당하여 `result->authn_id` 필드에 반환해야 합니다. 또는 토큰은 유효하지만 연결된 사용자 신원을 판별할 수 없으면 `result->authn_id`를 NULL로 설정할 수 있습니다. 검증기가 `true`를 반환하고 `result->authn_id`를 설정하면, [log_connections](runtime-config-logging.md#GUC-LOG-CONNECTIONS)에 `authentication`이 포함되어 있을 때 그 신원이 서버 로그에 나타납니다. 이는 인가 전에 일어나며, 나중에 인가 때문에 연결이 거부되더라도 인증을 로그에 남깁니다.

검증기는 내부 오류를 알리기 위해 `false`를 반환할 수 있으며, 이 경우 연결이 실패합니다. 그렇지 않으면 검증기는 `true`를 반환하여 토큰을 처리하고 인가 결정을 내렸음을 나타내야 합니다.

두 실패 경우(검증 오류 또는 내부 오류) 모두에서 모듈은 사용자가 읽을 수 있는 실패 이유를 `result->error_detail`에 저장할 수 있습니다. 이 내용은 인증 실패에 대한 `DETAIL` 항목으로 서버 로그에 출력됩니다(클라이언트에는 보내지 않습니다). `error_detail`이 가리키는 메모리는 palloc으로 할당한 것이거나 정적 수명을 가진 것일 수 있습니다. 성공하면 `error_detail`은 무시됩니다.

`validate_cb`가 반환한 뒤의 동작은 구체적인 HBA 설정에 따라 다릅니다. 일반적으로 `result->authn_id` 사용자 이름은 사용자가 로그인하려는 역할과 정확히 일치해야 합니다. (이 동작은 사용자 맵으로 수정할 수 있습니다.) 하지만 `delegate_ident_mapping`이 켜진 HBA 규칙에 대해 인증할 때는 PostgreSQL이 `result->authn_id`의 값을 전혀 검사하지 않습니다. 이 경우 사용자가 표시된 `role`로 로그인하기에 충분한 권한이 토큰에 있는지 확인하는 것은 검증기의 책임입니다.

## 50.3.3. 종료 콜백 {#OAUTH-VALIDATOR-CALLBACK-SHUTDOWN}

`shutdown_cb` 콜백은 서버 백엔드가 연결에 대한 토큰 검증을 마쳤을 때 실행됩니다. 검증기 모듈에 할당된 상태가 있으면, 리소스 누수를 피하기 위해 이 콜백에서 해제해야 합니다.

```text
typedef void (*ValidatorShutdownCB) (ValidatorModuleState *state);
```
