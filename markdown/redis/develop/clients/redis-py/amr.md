<!-- 원문: https://redis.io/docs/latest/develop/clients/redis-py/amr/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Azure Managed Redis에 연결하기

Azure Managed Redis(AMR) 데이터베이스에 인증하는 방법 알아보기

[`redis-entra-id`](https://github.com/redis/redis-py-entraid) 패키지를 사용하면
[Microsoft Entra ID](https://learn.microsoft.com/en-us/entra/identity/)를 사용하여 앱을
[Azure Managed Redis(AMR)](https://azure.microsoft.com/en-us/products/managed-redis)에
인증할 수 있습니다.
시스템 할당 또는 사용자 할당
[관리 ID](https://learn.microsoft.com/en-us/entra/identity/managed-identities-azure-resources/overview)나
[서비스 주체](https://learn.microsoft.com/en-us/entra/identity-platform/app-objects-and-service-principals)를 사용하여 인증할 수 있으며,
`redis-entra-id`가 인증 토큰을 자동으로 가져오고 갱신합니다.

## 설치

아직 설치하지 않았다면 먼저 [`redis-py`를 설치](index.md#install)하세요.
그런 다음 다음 명령으로 `redis-entra-id`를 설치합니다.

```bash
pip install redis-entraid
```

## `CredentialProvider` 인스턴스 만들기

`CredentialProvider` 객체는 Redis에 연결할 때 필요한 인증 자격 증명을
가져옵니다. `redis-entra-id`가 제공하는 팩토리 함수를 사용하여 AMR용
`CredentialProvider` 인스턴스를 만드는 방법은 아래 절을 참고하세요.

### 서비스 주체용 `CredentialProvider`

`create_from_service_principal()` 팩토리 함수를 사용하여 서비스 주체로 AMR에
인증하는 `CredentialProvider`를 만듭니다(서비스 주체에 대한 자세한 내용은
[Microsoft 문서](https://learn.microsoft.com/en-us/entra/identity-platform/app-objects-and-service-principals) 참고).

연결하려면 서비스 주체에 대한 다음 세부 정보가 필요합니다.

- 클라이언트 ID
- 클라이언트 시크릿
- 테넌트 ID

아래 예제는 필요한 모듈을 가져와
`create_from_service_principal()`을 호출하는 방법을 보여 줍니다.

```python
from redis_entraid.cred_provider import *

credential_provider = create_from_service_principal(
    <CLIENT_ID>,
    <CLIENT_SECRET>,
    <TENANT_ID>
)
```

이 예제는 기본 구성을 사용하지만 `token_manager_config` 매개변수를 사용하여
사용자 정의 구성을 제공할 수도 있습니다.

```python
credential_provider = create_from_service_principal(
    <CLIENT_ID>, 
    <CLIENT_SECRET>, 
    <TENANT_ID>,
    token_manager_config=TokenManagerConfig(
        expiration_refresh_ratio=0.9,
        lower_refresh_bound_millis=DEFAULT_LOWER_REFRESH_BOUND_MILLIS,
        token_request_execution_timeout_in_ms=DEFAULT_TOKEN_REQUEST_EXECUTION_TIMEOUT_IN_MS,
        retry_policy=RetryPolicy(
            max_attempts=5,
            delay_in_ms=50
        )
    )
)
```

### 관리 ID용 `CredentialProvider`

`create_from_managed_identity()` 팩토리 함수를 사용하여 관리 ID로 AMR에
인증하는 `CredentialProvider`를 만듭니다(관리 ID에 대한 자세한 내용은
[Microsoft 문서](https://learn.microsoft.com/en-us/entra/identity/managed-identities-azure-resources/overview) 참고).

아래 예제는 필요한 모듈을 가져와
`create_from_managed_identity()`를 호출하는 방법을 보여 줍니다.
`identity_type` 매개변수로 `ManagedIdentityType.USER_ASSIGNED` 또는
`ManagedIdentityType.SYSTEM_ASSIGNED`를 전달합니다.

```python
from redis_entraid.cred_provider import *

credential_provider = create_from_managed_identity(
    identity_type=ManagedIdentityType.SYSTEM_ASSIGNED,
)
```

이 예제는 기본 구성을 사용하지만 `token_manager_config` 매개변수를 사용하여
사용자 정의 구성을 제공할 수도 있습니다.

```python
credential_provider = create_from_managed_identity(
    identity_type=ManagedIdentityType.SYSTEM_ASSIGNED, 
    ...

    token_manager_config=TokenManagerConfig(
        expiration_refresh_ratio=0.9,
        lower_refresh_bound_millis=DEFAULT_LOWER_REFRESH_BOUND_MILLIS,
        token_request_execution_timeout_in_ms=DEFAULT_TOKEN_REQUEST_EXECUTION_TIMEOUT_IN_MS,
        retry_policy=RetryPolicy(
            max_attempts=5,
            delay_in_ms=50
        )
    )
)
```

## 연결

`CredentialProvider` 인스턴스를 만들었으면 AMR에 연결할 준비가 된 것입니다.
아래 예제는 인스턴스를 표준 `RedisCluster()` 연결 메서드에
매개변수로 전달하는 방법을 보여 줍니다.

!!! note "참고"

    Azure에 연결할 때는
    [전송 계층 보안(TLS)](https://en.wikipedia.org/wiki/Transport_Layer_Security)을
    사용해야 합니다(자세한 내용은
    [TLS로 연결하기](connect.md#connect-to-your-production-redis-with-tls) 참고).

```python
from redis import RedisCluster
# ...

# AMR databases have clustering enabled by default.
r = RedisCluster(
    host=<HOST>, port=<PORT>,
    credential_provider=credential_provider,
    ssl=True,
    ssl_certfile="./redis_user.crt",
    ssl_keyfile="./redis_user_private.key",
    ssl_ca_certs="./redis_ca.pem"
)

// Test the connection.
print("The database size is: {}".format(client.dbsize()))
```
