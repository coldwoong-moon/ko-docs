<!-- 원문: https://docs.langchain.com/langsmith/self-host-using-an-existing-secret | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 설치에 기존 시크릿 사용하기(Kubernetes)

기본적으로 LangSmith는 라이선스 키, 솔트, 기타 구성 매개변수 같은 민감한 정보를 저장하기 위해 여러 Kubernetes 시크릿을 프로비저닝합니다. 하지만 Kubernetes 클러스터에 이미 만들어 둔(또는 시크릿 오퍼레이터 등으로 프로비저닝한) 기존 시크릿을 사용하고 싶을 수 있습니다. 민감한 정보를 중앙에서 관리하고 싶거나 특정한 보안 요구 사항이 있을 때 유용합니다.

기본적으로 LangSmith의 여러 구성 요소에 대응하는 다음 시크릿을 프로비저닝합니다.

* `langsmith-secrets`: 라이선스 키와 몇 가지 기본 구성 매개변수가 들어 있습니다. 시작하려면 [시크릿 템플릿](https://github.com/langchain-ai/helm/blob/main/charts/langsmith/templates/secrets.yaml)을 사용하세요.
* `langsmith-redis`: Redis 연결 문자열(Redis 클러스터를 사용하면 노드 URI)과 비밀번호가 들어 있습니다. 시작하려면 [Redis 시크릿 템플릿](https://github.com/langchain-ai/helm/blob/main/charts/langsmith/templates/redis/secrets.yaml)을 사용하세요.
* `langsmith-postgres`: Postgres 연결 문자열과 비밀번호가 들어 있습니다. 시작하려면 [Postgres 시크릿 템플릿](https://github.com/langchain-ai/helm/blob/main/charts/langsmith/templates/postgres/secrets.yaml)을 사용하세요.
* `langsmith-clickhouse`: ClickHouse 연결 문자열과 비밀번호가 들어 있습니다. 시작하려면 [ClickHouse 시크릿 템플릿](https://github.com/langchain-ai/helm/blob/main/charts/langsmith/templates/clickhouse/secrets.yaml)을 사용하세요.

## 요구 사항

* 기존 Kubernetes 클러스터
* 클러스터에 Kubernetes 시크릿을 만드는 방법. `kubectl`, Helm 차트, 또는 [Sealed Secrets](https://github.com/bitnami-labs/sealed-secrets) 같은 시크릿 오퍼레이터를 사용할 수 있습니다

## 매개변수

LangSmith Helm 차트가 프로비저닝하는 시크릿의 구조를 따르는 자체 Kubernetes 시크릿을 만들어야 합니다.

!!! warning

    시크릿은 LangSmith Helm 차트가 프로비저닝하는 것과 구조가 같아야 합니다(구체적인 시크릿은 위의 링크 참고). 필수 키가 하나라도 빠지면 LangSmith 인스턴스가 올바르게 동작하지 않을 수 있습니다.

시크릿의 예는 다음과 같습니다.

!!! warning

    `api_key_salt`는 한 번만 설정하고 변경하지 마세요. LangSmith는 이 값으로 모든 API 키를 해시하고, 워크스페이스 시크릿을 암호화하는 키도 이 값에서 파생합니다. 변경하면 기존 API 키가 모두 무효화되므로 모든 사용자가 키를 다시 생성해야 합니다. 저장된 워크스페이스 시크릿도 읽을 수 없게 됩니다. 예를 들어 플레이그라운드가 이를 로드할 때 `InvalidToken`과 함께 `500` 오류를 반환합니다. 실수로 솔트가 변경되었다면 이전 값으로 복원하세요.

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: langsmith-secrets
  namespace: langsmith
stringData:
  oauth_client_id: foo
  oauth_client_secret: foo
  oauth_issuer_url: foo
  langsmith_license_key: foo
  langgraph_cloud_license_key: foo
  api_key_salt: foo
  jwt_secret: foo
  initial_org_admin_password: foo
  # Required only when enabling recovery admin login. A PBKDF2-SHA256 hash
  # generated with `langsmith auth hash-password`, never a plaintext password.
  # See /langsmith/self-host-sso-recovery.
  recovery_admin_password_hash: foo
  blob_storage_access_key: foo
  blob_storage_access_key_secret: foo
  azure_storage_account_key: foo
  azure_storage_connection_string: foo
  agent_builder_encryption_key: foo
  insights_encryption_key: foo
  # Engine chat (formerly LangSmith Chat and Polly)
  polly_encryption_key: foo
  # Required only when enabling Engine.
  engine_encryption_key: foo
  # Optional; include only while rotating engine_encryption_key. Accepted for
  # decryption only, so runs encrypted just before the swap still complete.
  engine_encryption_key_previous: foo
  # Required only when enabling Engine. Signs Engine's usage reports; at least
  # 32 random characters.
  engine_usage_signing_secret: foo
  # Optional. Ed25519/OKP JWKS (JSON) that signs OAuth Authorization Server and
  # LLM auth proxy tokens. Required for self-hosted OAuth login, Remote MCP, and
  # the LLM auth proxy (see /langsmith/kubernetes#configure-a-signing-jwks).
  langsmith_signing_jwks: foo
  # Required only when enabling LangSmith Sandboxes. Ed25519 private JWK.
  sandbox_callback_signing_jwk: '<ed25519-private-jwk>'
  # A dedicated sandbox service-auth secret; name this key in
  # sandboxes.serviceAuth.secretKey (chart 0.18.0-rc.51 or later; earlier charts
  # sign sandbox calls with api_key_salt). Required when
  # sandboxes.external.enabled is true. Without it, the embedded sandbox runtime
  # uses api_key_salt.
  sandbox_service_auth_secret: foo
  # Optional; include only while rotating the sandbox service-auth secret, and
  # name this key in sandboxes.serviceAuth.previousSecretKey.
  sandbox_service_auth_secret_previous: foo
```

## 구성

이러한 시크릿을 프로비저닝했으면, 시크릿 값을 평문으로 전달하지 않도록 LangSmith 인스턴스가 시크릿을 직접 사용하게 구성할 수 있습니다. LangSmith Helm 차트 설치의 `langsmith_config.yaml` 파일을 수정하면 됩니다.

```yaml
config:
  existingSecretName: "langsmith-secrets" # The name of the secret that contains the license key and other basic configuration parameters
redis:
  external:
    enabled: true # Set to true to use an external Redis instance. This secret is only needed if you are using an external Redis instance
    existingSecretName: "langsmith-redis" # The name of the secret that contains the Redis connection string and password
postgres:
  external:
    enabled: true # Set to true to use an external Postgres instance. This secret is only needed if you are using an external Postgres instance
    existingSecretName: "langsmith-postgres" # The name of the secret that contains the Postgres connection string and password
clickhouse:
  external:
    enabled: true # Set to true to use an external ClickHouse instance. This secret is only needed if you are using an external ClickHouse instance
    existingSecretName: "langsmith-clickhouse" # The name of the secret that contains the ClickHouse connection string and password
```

구성한 뒤에는 LangSmith 설치를 업데이트해야 합니다. [업그레이드 가이드](self-host-upgrades.md)를 따르세요. 모두 올바르게 구성되었다면 이제 Ingress를 통해 LangSmith 인스턴스에 접근할 수 있습니다. 다음을 실행해 시크릿이 올바르게 사용되는지 확인할 수 있습니다.

```bash
kubectl describe deployment langsmith-backend | grep -i <secret-name>
```

출력에 다음과 같은 내용이 보여야 합니다.

```bash
POSTGRES_DATABASE_URI:                    <set to the key 'connection_url' in secret <your-secret-name>  Optional: false
CLICKHOUSE_DB:                            <set to the key 'clickhouse_db' in secret <your-secret-name>   Optional: false
```

## Secret의 값 업데이트하기

`config.existingSecretName`이 설정되어 있으면 차트는 자체 Secret을 만들지 않습니다. `config.signingJwks`처럼 그 Secret에 속하는 `langsmith_config.yaml`의 값은 무시합니다. 대신 Secret의 키로 설정하세요.

또한 Secret이 변경되어도 Helm은 파드를 다시 시작하지 않습니다. 차트는 자체 Secret이 변경되면 파드를 롤링하지만 기존 Secret이 변경될 때는 그렇게 하지 않습니다. Secret의 값을 변경한 뒤에는 새 환경 변수를 로드하도록 그 Secret을 읽는 LangSmith 디플로이먼트를 다시 시작하세요. 예를 들어 `langsmith_signing_jwks`를 추가한 뒤에는 `platform-backend` 파드를 다시 시작하세요. `redis.external.existingSecretName`, `postgres.external.existingSecretName`, `clickhouse.external.existingSecretName`이 가리키는 Secret도 마찬가지입니다.

## 라이선스 키 교체하기

오프라인 갱신이나 새로 발급된 키처럼 기존 Secret의 `langsmith_license_key`를 새 키 값으로 교체할 때는 다음과 같이 하세요.

1. `config.existingSecretName`이 가리키는 Secret의 `langsmith_license_key`를 업데이트합니다. External Secrets, Sealed Secrets, Vault 같은 컨트롤러가 그 Secret을 관리한다면 대신 원본에서 값을 업데이트하세요. `api_key_salt`는 변경하지 마세요.
1. 업데이트된 환경 변수를 로드하도록 Secret을 읽는 LangSmith 워크로드를 다시 시작하고 롤아웃이 끝날 때까지 기다립니다.
1. 설치에 [Agent Server 호스팅](enable-self-hosted-agent-server.md)이 활성화되어 있으면, 컨트롤 플레인이 다시 시작된 뒤 기존 Agent Server마다 새 리비전을 만듭니다. 파드를 다시 시작하는 것만으로는 기존 Agent Server의 라이선스 키가 업데이트되지 않습니다. [교체한 라이선스 키 전파하기](deploy-with-control-plane.md)를 참고하세요.

갱신해도 라이선스 키 값이 그대로라면 Secret을 업데이트하거나 새 리비전을 만들 필요가 없습니다.
