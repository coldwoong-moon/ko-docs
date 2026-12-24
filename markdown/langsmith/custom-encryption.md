<!-- 원문: https://docs.langchain.com/langsmith/custom-encryption | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 저장 데이터 사용자 지정 암호화 구성하기

사용자 지정 암호화를 사용하면 Agent Server가 테넌트별 키와 외부 키 관리 시스템을 위한 자체 암호화 핸들러를 사용할 수 있습니다. 이러한 기능이 필요하지 않다면 [내장 AES 암호화](aes-encryption.md)를 사용하세요.

!!! warning

    Agent Server 버전 0.5.34~0.6.21에는 사용자 지정 암호화의 시험판이 포함되어 있었습니다. 이 버전으로 암호화한 데이터는 0.6.22+로 업그레이드할 때 손상됩니다. 이 버전에서는 사용자 지정 암호화를 사용하지 마세요.

!!! warning

    내장 AES 암호화가 요구 사항을 충족하지 못하는 경우에만 사용자 지정 암호화를 사용하세요. 사용자 지정 암호화는 암호화 핸들러를 직접 구현하고 유지 관리해야 하며 운영 복잡성을 더합니다. 정적 키, 키 순환, 선택적인 특정 필드 암호화만 필요하다면 대신 [내장 AES 암호화](aes-encryption.md)를 사용하세요.

다음이 필요할 때 사용자 지정 암호화를 사용하세요.

- **테넌트별 키 격리**: 고객마다 다른 암호화 키
- **KMS 통합**: 키 관리, 순환, 감사 로깅을 위한 AWS KMS, Google Cloud KMS 또는 HashiCorp Vault

## 사용자 지정 암호화 구성하기

### 동작 방식

1. `langgraph.json`에서 암호화 모듈 경로를 [구성합니다](#configuration)
2. 인증된 사용자에게서 테넌트 ID 같은 값을 도출하는 [암호화 컨텍스트 핸들러를 정의합니다](#define-encryption-context)
3. blob 암호화와 JSON 암호화용 핸들러가 있는 [암호화 모듈을 정의합니다](#defining-your-encryption-module)
4. Agent Server가 데이터를 저장하기 전과 가져온 뒤에 핸들러를 호출합니다

키 순환과 감사 로깅이 있는 프로덕션 배포는 [AWS Encryption SDK를 사용한 봉투 암호화](#envelope-encryption-with-aws-encryption-sdk)를 참고하세요.

### 구성

`langgraph.json`에 암호화 모듈을 추가합니다.

```json
{
  "dependencies": ["."],
  "graphs": {
    "agent": "./agent.py:graph"
  },
  "encryption": {
    "path": "./encryption.py:encryption"
  }
}
```

!!! note

    기본 암호화에서 마이그레이션하는 경우 `LANGGRAPH_AES_KEY`를 구성된 상태로 유지하세요. 새 쓰기는 사용자 지정 암호화가 처리하고, AES로 암호화된 기존 데이터는 계속 읽을 수 있습니다.

### 암호화 컨텍스트 정의하기

`@encryption.context`를 사용해 인증된 사용자에게서 암호화 컨텍스트를 도출합니다.

```python
from langgraph_sdk import Encryption, EncryptionContext
from starlette.authentication import BaseUser

encryption = Encryption()

@encryption.context
async def get_encryption_context(user: BaseUser, ctx: EncryptionContext) -> dict:
    return {
        **ctx.metadata,
        "tenant_id": user.identity,
    }
```

이 핸들러는 인증 후 요청마다 한 번 실행됩니다. 반환된 딕셔너리는 요청의 모든 암호화 작업에서 `ctx.metadata`가 되며, Agent Server가 복호화할 때 복원할 수 있도록 평문으로 저장됩니다. 비밀이 아닌 식별자와 라우팅 메타데이터만 포함하고, 키, 토큰, 자격 증명은 절대 포함하지 마세요.

### 암호화 모듈 정의하기

#### blob 암호화(체크포인트)

blob 핸들러는 그래프 실행의 직렬화된 상태인 체크포인트 데이터를 암호화합니다. 다음은 [Fernet](https://cryptography.io/en/latest/fernet/)(`cryptography` 라이브러리의 대칭 암호화 방식)으로 테넌트별 키를 사용하는 단순화된 예제입니다.

```python
import os
from cryptography.fernet import Fernet
from langgraph_sdk import EncryptionContext

# In production, fetch from a secrets manager
TENANT_KEYS = {
    "tenant-a": Fernet(os.environ["TENANT_A_KEY"]),
    "tenant-b": Fernet(os.environ["TENANT_B_KEY"]),
}

def _get_fernet(ctx: EncryptionContext) -> Fernet:
    tenant_id = ctx.metadata.get("tenant_id")
    if not tenant_id or tenant_id not in TENANT_KEYS:
        raise ValueError(f"Unknown tenant: {tenant_id}")
    return TENANT_KEYS[tenant_id]

@encryption.encrypt.blob
async def encrypt_blob(ctx: EncryptionContext, data: bytes) -> bytes:
    return _get_fernet(ctx).encrypt(data)

@encryption.decrypt.blob
async def decrypt_blob(ctx: EncryptionContext, data: bytes) -> bytes:
    return _get_fernet(ctx).decrypt(data)
```

`ctx.metadata` 딕셔너리는 컨텍스트 핸들러에서 오므로 각 암호화 핸들러가 올바른 키를 선택할 수 있습니다.

#### JSON 암호화(메타데이터)

JSON 핸들러는 스레드 메타데이터, 어시스턴트 컨텍스트, 실행 kwargs 같은 구조화된 데이터를 암호화합니다. blob 암호화와 달리 암호화할 필드를 선택하며, 일부 필드는 검색과 필터링을 위해 암호화하지 않은 상태로 둡니다.

```python
import json
import os
from cryptography.fernet import Fernet
from langgraph_sdk import EncryptionContext

TENANT_KEYS = {
    "tenant-a": Fernet(os.environ["TENANT_A_KEY"]),
    "tenant-b": Fernet(os.environ["TENANT_B_KEY"]),
}

SKIP_FIELDS = {
    "tenant_id", "owner",
    "run_id", "thread_id", "graph_id", "assistant_id", "user_id", "checkpoint_id",
    "source", "step", "parents", "run_attempt",
    "langgraph_version", "langgraph_api_version", "langgraph_plan", "langgraph_host",
    "langgraph_api_url", "langgraph_request_id", "langgraph_auth_user",
    "langgraph_auth_user_id", "langgraph_auth_permissions",
}
ENCRYPTED_PREFIX = "encrypted:"

def _get_fernet(ctx: EncryptionContext) -> Fernet:
    tenant_id = ctx.metadata.get("tenant_id")
    if not tenant_id or tenant_id not in TENANT_KEYS:
        raise ValueError(f"Unknown tenant: {tenant_id}")
    return TENANT_KEYS[tenant_id]

@encryption.encrypt.json
async def encrypt_json(ctx: EncryptionContext, data: dict) -> dict:
    fernet = _get_fernet(ctx)
    result = {}
    for k, v in data.items():
        if k in SKIP_FIELDS or v is None:
            result[k] = v
        else:
            value_json = json.dumps(v)
            encrypted = fernet.encrypt(value_json.encode()).decode()
            result[k] = ENCRYPTED_PREFIX + encrypted
    return result

@encryption.decrypt.json
async def decrypt_json(ctx: EncryptionContext, data: dict) -> dict:
    fernet = _get_fernet(ctx)
    result = {}
    for k, v in data.items():
        if isinstance(v, str) and v.startswith(ENCRYPTED_PREFIX):
            encrypted_value = v[len(ENCRYPTED_PREFIX):]
            decrypted = fernet.decrypt(encrypted_value.encode()).decode()
            result[k] = json.loads(decrypted)
        else:
            result[k] = v
    return result
```

#### JSON 암호화 고려 사항

!!! warning

    **암호화된 필드는 검색하거나 필터링할 수 없습니다.** 쿼리해야 하는 필드가 암호화되지 않은 상태로 남도록 메타데이터 스키마를 설계하세요.

!!! warning

    **JSON 암호화 핸들러는 키 구조를 보존해야 합니다.** SQL JSONB 병합 작업은 키 수준에서 동작합니다. 필드를 통합하거나(예: 민감한 데이터를 `__encrypted__`로 이동) 키 이름 자체를 암호화하는 방식으로 키를 변경하는 암호화 핸들러는 병합 중 데이터 손실을 일으킵니다. 키별 암호화를 사용해 키를 보존하면서 값을 제자리에서 변환하세요.

!!! note

    **마이그레이션 고려 사항:** 복호화 핸들러가 암호화되지 않은 데이터를 감지해 건너뛸 수 있도록 암호화된 값에 알아볼 수 있는 접두사나 형식을 사용하세요. 그러면 기존 레코드를 다시 암호화하지 않고도 나중에 추가 필드를 암호화할 수 있습니다. 위 예제가 이 패턴을 사용합니다.

!!! note

    **성능 고려 사항:** 키별 암호화는 필드마다 암호화 호출이 한 번 발생한다는 뜻입니다. 암호화에 외부 서비스(예: KMS)와의 왕복이 포함되면 지연 시간에 상당한 영향을 줄 수 있습니다. 데이터 키를 로컬에 캐시하거나, KMS로 로컬 데이터 키를 암호화해 여러 필드에 사용하는 봉투 암호화를 고려하세요.

인가 필터가 사용하는 필드(예: `tenant_id`, `owner`)는 변경되지 않고 **암호화되지 않은** 상태로 유지되어야 하며, 검색과 필터링에 사용하는 필드도 마찬가지입니다. 사용자 지정 암호화 핸들러가 인가 필터 필드를 변경하면 Agent Server는 쓰기를 거부합니다. 또한 **일부 시스템 관리 필드는 절대 암호화되지 않습니다**.

- 리소스 식별자(`thread_id`, `run_id`, `assistant_id`, `graph_id`, `checkpoint_id`, `task_id`)
- 이름이 지정된 LangGraph 시스템 필드(`langgraph_version`, `langgraph_api_version`, `langgraph_plan`, `langgraph_host`, `langgraph_api_url`, `langgraph_request_id`, `langgraph_auth_user`, `langgraph_auth_user_id`, `langgraph_auth_permissions`)
- 필수 체크포인트 메타데이터(`source`, `step`, `parents`, `run_attempt`)
- `__after_seconds__`와 `__request_start_time_ms__`를 포함해 스케줄링과 오케스트레이션에 사용하는 이름이 지정된 내부 필드
- 실행의 `config`에 지정된 실행 수준 제한(`max_concurrency`, `recursion_limit`)
- 실행의 `config.configurable`에 지정된 스레드 TTL 업데이트(`ttl`)

#### 암호화되는 항목

**JSON 핸들러**(`@encryption.encrypt.json` / `@encryption.decrypt.json`)는 다음을 포함한 필드에 재귀적으로 적용됩니다.

- `thread.metadata`, `thread.values`
- `assistant.metadata`, `assistant.context`
- `run.metadata`, `run.kwargs`
- `cron.metadata`, `cron.payload`
- `store.value`

[일부 필드는 암호화에서 제외됩니다.](#json-encryption-considerations) 별도로 명시하지 않는 한 이 제외는 루트 수준뿐 아니라 중첩된 JSON 객체의 모든 수준에 적용됩니다.

**Blob 핸들러**(`@encryption.encrypt.blob` / `@encryption.decrypt.blob`)는 체크포인트 blob(그래프 실행 상태)에 적용됩니다.

### 사용자 지정 암호화 키 지연 순환하기

!!! note

    지연 재암호화에는 Agent Server 버전 `0.14.0` 이상, Python SDK 버전 `langgraph-sdk>=0.4.3`, PostgreSQL 체크포인터, `PREFER_GRPC_CHECKPOINTER=true`, `LANGGRAPH_STORE_BACKEND=grpc`가 필요합니다.

blob 또는 JSON 복호화 핸들러가 이전 키로 데이터를 복호화하면 핸들러에서 `DecryptResult`를 반환하세요. `plaintext` 값은 호출자에게 반환되고, `replacement` 값은 Agent Server가 저장할 새 암호문입니다.

예를 들어 위의 blob 복호화 핸들러를, 현재 테넌트 키를 먼저 시도하고 레거시 키가 성공하면 대체 암호문을 반환하는 핸들러로 교체합니다.

```python
import os

from cryptography.fernet import Fernet, InvalidToken
from langgraph_sdk import DecryptResult, EncryptionContext

LEGACY_TENANT_KEYS = {
    "tenant-a": [Fernet(os.environ["TENANT_A_LEGACY_KEY"])],
    "tenant-b": [Fernet(os.environ["TENANT_B_LEGACY_KEY"])],
}

@encryption.decrypt.blob
async def decrypt_blob(
    ctx: EncryptionContext, data: bytes
) -> bytes | DecryptResult[bytes]:
    current_key = _get_fernet(ctx)
    try:
        return current_key.decrypt(data)
    except InvalidToken:
        tenant_id = ctx.metadata["tenant_id"]
        for legacy_key in LEGACY_TENANT_KEYS.get(tenant_id, []):
            try:
                plaintext = legacy_key.decrypt(data)
                return DecryptResult(
                    plaintext=plaintext,
                    replacement=current_key.encrypt(plaintext),
                )
            except InvalidToken:
                continue
        raise
```

JSON 복호화 핸들러도 같은 방식으로 `DecryptResult[dict]`를 반환할 수 있습니다. 대체 값은 해당 암호화 핸들러의 일반 결과와 형태가 같아야 합니다.

Agent Server는 compare-and-swap 작업으로 대체 값을 쓰므로 동시 업데이트를 덮어쓰지 않습니다. 재암호화는 최선형(best effort)입니다. 다시 쓰기 전에 저장된 값이 변경되거나 다시 쓰기에 실패해도 읽기는 성공합니다.

!!! warning

    지연 재암호화는 데이터를 읽을 때만 업데이트합니다. 읽지 않은 데이터에 이전 키가 여전히 필요할 수 있는 동안에는 이전 키를 계속 사용할 수 있게 유지하세요.

### 지연 재암호화 모니터링하기

Agent Server는 대체 값 다시 쓰기에 대해 다음 INFO 등급 [내부 지표](https://docs.langchain.com/langsmith/self-hosted-agent-server-metrics#internal-metrics)를 내보냅니다.

| 지표 | 의미 |
|--------|---------|
| `lg_api_reencrypt_writeback_succeeded_counter` | 대체 암호문이 저장되었습니다. |
| `lg_api_reencrypt_writeback_cas_skipped_counter` | 다시 쓰기 전에 동시 업데이트가 저장된 값을 변경했습니다. Agent Server는 더 새로운 값을 그대로 두었습니다. |
| `lg_api_reencrypt_writeback_failed_counter` | Agent Server가 대체 값을 쓰지 못했습니다. 읽기는 성공했습니다. |

각 지표에는 `reencryption_table`과 `reencryption_column` 어트리뷰트가 있습니다. 이를 사용해 여전히 이전 암호문을 읽는 곳을 찾고 다시 쓰기 실패를 격리하세요.

CAS 건너뜀은 `Re-encryption writeback skipped due to concurrent update`가 포함된 경고 로그를 남깁니다. 실패는 `Re-encryption writeback failed`가 포함된 오류 로그를 남깁니다. 둘 다 테이블과 열을 포함합니다. 성공한 다시 쓰기는 로그를 남기지 않습니다.

Prometheus의 경우 `EXPOSE_INTERNAL_METRICS_PROMETHEUS=true`를 설정하고 Agent Server의 `/metrics` 엔드포인트를 스크레이핑하세요. 내부 지표는 문서화된 Datadog 내보내기로도 사용할 수 있습니다.

이 카운터는 다시 쓰기 결과를 측정하는 것이지 남아 있는 이전 암호문의 양을 측정하는 것이 아닙니다. 일정 기간 새로운 다시 쓰기가 없다고 해서 모든 레코드를 읽고 순환했다는 증거가 되지는 않습니다. 보존 정책이나 별도의 전체 마이그레이션으로 읽지 않은 데이터에 이전 키가 필요하지 않다는 것이 확인될 때까지 이전 키를 계속 사용할 수 있게 유지하세요.

### AWS Encryption SDK를 사용한 봉투 암호화

AWS의 프로덕션 배포에서는 [AWS Encryption SDK](https://docs.aws.amazon.com/encryption-sdk/latest/developer-guide/python.html)를 AWS KMS와 함께 사용하거나 사용하는 클라우드 제공자의 동등한 서비스를 사용하세요. 이 방식의 특징은 다음과 같습니다.

- 봉투 암호화를 자동으로 처리합니다(수동 키 패킹 불필요)
- 키 순환과 감사 로깅을 제공합니다
- 암호문을 암호화 컨텍스트에 바인딩합니다(테넌트 격리)
- 데이터 키를 로컬에 캐시해 반복적인 KMS 호출, 지연 시간, 속도 제한을 피합니다

#### 전체 예제

```python
import base64
import json
import os

import aws_encryption_sdk
from aws_encryption_sdk import (
    CachingCryptoMaterialsManager,
    CommitmentPolicy,
    LocalCryptoMaterialsCache,
    StrictAwsKmsMasterKeyProvider,
)
from langgraph_sdk import Encryption, EncryptionContext

encryption = Encryption()

# The SDK uses envelope encryption: one KMS API call generates a data key,
# then encrypts/decrypts locally. The cache reuses data keys across operations.
client = aws_encryption_sdk.EncryptionSDKClient(
    commitment_policy=CommitmentPolicy.REQUIRE_ENCRYPT_REQUIRE_DECRYPT
)
key_provider = StrictAwsKmsMasterKeyProvider(key_ids=[os.environ["KMS_KEY_ARN"]])
cache = LocalCryptoMaterialsCache(capacity=100)
cmm = CachingCryptoMaterialsManager(
    master_key_provider=key_provider,
    cache=cache,
    max_age=300.0,
    max_messages_encrypted=100,
)

SKIP_FIELDS = {
    "tenant_id", "owner",
    "run_id", "thread_id", "graph_id", "assistant_id", "user_id", "checkpoint_id",
    "source", "step", "parents", "run_attempt",
    "langgraph_version", "langgraph_api_version", "langgraph_plan", "langgraph_host",
    "langgraph_api_url", "langgraph_request_id", "langgraph_auth_user",
    "langgraph_auth_user_id", "langgraph_auth_permissions",
}
ENCRYPTED_PREFIX = "encrypted:"

@encryption.encrypt.blob
async def encrypt_blob(ctx: EncryptionContext, data: bytes) -> bytes:
    ciphertext, _ = client.encrypt(
        source=data,
        materials_manager=cmm,
        encryption_context={"tenant_id": ctx.metadata["tenant_id"]},
    )
    return ciphertext

@encryption.decrypt.blob
async def decrypt_blob(ctx: EncryptionContext, data: bytes) -> bytes:
    plaintext, _ = client.decrypt(source=data, key_provider=key_provider)
    return plaintext

@encryption.encrypt.json
async def encrypt_json(ctx: EncryptionContext, data: dict) -> dict:
    tenant_id = ctx.metadata["tenant_id"]
    result = {}
    for k, v in data.items():
        if k in SKIP_FIELDS or v is None:
            result[k] = v
        else:
            ciphertext, _ = client.encrypt(
                source=json.dumps(v).encode(),
                materials_manager=cmm,
                encryption_context={"tenant_id": tenant_id},
            )
            result[k] = ENCRYPTED_PREFIX + base64.b64encode(ciphertext).decode()
    return result

@encryption.decrypt.json
async def decrypt_json(ctx: EncryptionContext, data: dict) -> dict:
    result = {}
    for k, v in data.items():
        if isinstance(v, str) and v.startswith(ENCRYPTED_PREFIX):
            ciphertext = base64.b64decode(v[len(ENCRYPTED_PREFIX):])
            plaintext, _ = client.decrypt(source=ciphertext, key_provider=key_provider)
            result[k] = json.loads(plaintext.decode())
        else:
            result[k] = v
    return result
```

`encryption_context`는 KMS를 통해 암호문에 암호학적으로 바인딩되며, 컨텍스트가 일치하지 않으면 복호화가 실패합니다. 컨텍스트가 암호문에 포함되어 있으므로 복호화 핸들러는 `ctx.metadata`를 참조할 필요가 없습니다.

#### 키 순환

KMS는 같은 키 ID의 기반 키 자료를 자동으로 순환합니다. 이전에 암호화된 데이터 키도 계속 복호화할 수 있으므로 기존 데이터를 다시 암호화할 필요가 없습니다.

## 관련 문서

- [사용자 지정 인증](custom-auth.md)
