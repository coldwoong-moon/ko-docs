<!-- 원문: https://docs.langchain.com/langsmith/outbound-identities | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 아웃바운드 ID

저장된 키 대신 워크스페이스로서 서명한 단기 토큰으로 LangSmith가 클라우드에 인증하게 합니다.

아웃바운드 ID(outbound identity)는 LangSmith가 단기 OpenID Connect(OIDC) 토큰에 서명할 때 주체로 사용하는 워크스페이스 레코드입니다. 해당 ID의 주체(subject)에 대해 LangSmith의 발급자(issuer)를 신뢰하는 시스템은 저장된 키 대신 이 토큰을 수락하거나, 토큰을 자체 단기 자격 증명으로 교환합니다. 예를 들어 Google Cloud [Workload Identity Federation](https://cloud.google.com/iam/docs/workload-identity-federation)은 토큰을 Google 액세스 토큰으로 교환합니다.

## 토큰 클레임

각 토큰에는 다음이 포함됩니다.

| 클레임 | 값 |
| ----- | ----- |
| `iss` | 리전의 LangSmith API 호스트: `https://api.smith.langchain.com`(US), `https://eu.api.smith.langchain.com`(GCP EU), `https://apac.api.smith.langchain.com`(GCP APAC) 또는 `https://aws.api.smith.langchain.com`(AWS US). |
| `sub` | `ws:<workspace_id>:identity:<identity_id>` |
| `aud` | ID에 대해 선택한 대상(audience). |

!!! warning

    한 리전의 모든 워크스페이스는 LangSmith 발급자를 공유합니다. ID를 신뢰할 때는 항상 정확한 주체를 고정하고, 발급자가 서명하는 모든 주체가 아니라 그 정확한 주체에만 접근 권한을 부여하세요. 그렇지 않으면 클라우드가 모든 워크스페이스의 토큰을 수락합니다.

## 아웃바운드 ID 만들기

ID를 만들려면 `workspaces:integrations:manage` 권한이 필요합니다. 내보내기 대상마다 하나씩 두는 것처럼 용도마다 하나의 ID를 사용하여 각각 고유한 주체를 갖게 하세요.

```bash
curl --request POST \
  --url 'https://api.smith.langchain.com/v1/agent-auth/outbound-identities' \
  --header 'Content-Type: application/json' \
  --header 'X-API-Key: YOUR_API_KEY' \
  --header 'X-Tenant-Id: YOUR_WORKSPACE_ID' \
  --data '{
    "name": "gcs-export-prod",
    "audience": "langsmith-bulk-export",
    "allowed_urls": ["https://sts.googleapis.com"]
  }'
```

응답에는 ID의 `id`와 신뢰할 `subject`가 포함됩니다.

- `allowed_urls`는 선택 사항입니다. LangSmith가 ID의 토큰을 보내는 위치를 제한합니다. Google Cloud와 토큰을 교환하려면 `https://sts.googleapis.com`을 포함하세요.
- `allowed_agent_uuids`는 선택 사항입니다. ID를 나열된 에이전트로 제한합니다. 대량 내보내기처럼 에이전트로 실행되지 않는 기능에는 설정하지 마세요.

## Google Cloud에서 ID 신뢰하기

1. 워크로드 ID 풀과, ID의 주체에 대해 LangSmith의 발급자를 신뢰하고 해당 대상을 허용하는 OIDC 제공자를 만듭니다. 주체 매핑과 속성 조건이 모두 필요합니다.

    ```bash
    gcloud iam workload-identity-pools create langsmith --location global
    gcloud iam workload-identity-pools providers create-oidc langsmith \
      --location global --workload-identity-pool langsmith \
      --issuer-uri https://api.smith.langchain.com \
      --allowed-audiences langsmith-bulk-export \
      --attribute-mapping 'google.subject=assertion.sub' \
      --attribute-condition "assertion.sub == 'ws:<workspace_id>:identity:<identity_id>'"
    ```

    제공자의 리소스 이름은 `//iam.googleapis.com/projects/<project_number>/locations/global/workloadIdentityPools/langsmith/providers/langsmith`입니다.

1. ID의 주체에 접근 권한을 부여합니다. 기능에 필요한 역할을 주체에 직접 부여할 수 있습니다.

    ```text
    principal://iam.googleapis.com/projects/<project_number>/locations/global/workloadIdentityPools/langsmith/subject/ws:<workspace_id>:identity:<identity_id>
    ```

    또는 해당 역할을 서비스 계정에 부여하고 주체가 이를 가장(impersonate)하게 할 수 있습니다.

    ```bash
    gcloud iam service-accounts add-iam-policy-binding <service_account_email> \
      --role roles/iam.workloadIdentityUser \
      --member "principal://iam.googleapis.com/projects/<project_number>/locations/global/workloadIdentityPools/langsmith/subject/ws:<workspace_id>:identity:<identity_id>"
    ```

IAM 바인딩 변경 사항이 적용되는 데 몇 분이 걸릴 수 있습니다.

## 셀프 호스팅 배포

셀프 호스팅 LangSmith는 서명 키 세트에 Ed25519 키 다음으로 2048비트 이상의 RS256 RSA 키가 있을 때 아웃바운드 ID 토큰에 서명합니다. Helm 차트의 `config.signingJwks`로, 또는 `config.existingSecretName`의 `langsmith_signing_jwks` 키로 키 세트를 구성하세요. [Kubernetes 설정](kubernetes.md)을 참고하세요. 이 키가 없으면 아웃바운드 ID API를 사용할 수 없으며, 워크로드 ID를 사용하는 기능은 `Workload identity is not configured on this deployment.`를 반환합니다.

Google이 토큰을 검증할 수 있어야 합니다. 발급자의 `/.well-known/openid-configuration`과 `/.well-known/jwks.json`을 인터넷에 노출하거나, `--jwk-json-path`로 공개 키 세트를 제공자에 업로드하고 `--issuer-uri`를 발급자로 설정하세요. 키 세트를 업로드한 경우 키를 교체할 때마다 새 공개 키를 업로드하세요.

배포는 `https://sts.googleapis.com`에 도달할 수 있어야 하며, 서비스 계정을 가장할 때는 `https://iamcredentials.googleapis.com`에도 도달할 수 있어야 합니다.
