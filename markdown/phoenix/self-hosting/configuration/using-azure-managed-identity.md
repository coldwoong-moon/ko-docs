<!-- 원문: https://arize.com/docs/phoenix/self-hosting/configuration/using-azure-managed-identity | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Azure Database for PostgreSQL 사용하기

Phoenix는 Azure Database for PostgreSQL에 대해 Microsoft Entra 관리 ID 인증을 지원합니다.

!!! info

    PostgreSQL용 Azure 관리 ID 인증은 Phoenix **14.8.0**부터 사용할 수 있습니다. 이 버전 이상을 사용하세요.

먼저 관리 ID를 사용할 수 있는 환경(예: AKS, App Service, Azure VM)에서 Phoenix를 실행하세요. Azure PostgreSQL에는 Microsoft Entra 인증이 활성화되어 있어야 하며, 관리 ID가 PostgreSQL 주체로 만들어져 있어야 합니다.

Phoenix의 Azure 관리 ID 인증에는 `azure-identity`가 필요합니다(사용자 지정 Python 설치에서는 `pip install 'arize-phoenix[azure]'`로 설치하세요).

그런 다음 PostgreSQL에 Azure 관리 ID를 사용하도록 Phoenix를 설정하세요.

```bash
# Enable Azure managed-identity auth
export PHOENIX_POSTGRES_USE_AZURE_MANAGED_IDENTITY=true

# Database connection
export PHOENIX_POSTGRES_HOST=mydb.postgres.database.azure.com
export PHOENIX_POSTGRES_USER=my-managed-identity-name
export PHOENIX_POSTGRES_DB=phoenix

# Optional: set this only for non-public Azure clouds.
# Public Azure default (used when unset):
#   https://ossrdbms-aad.database.windows.net/.default
# Example for Azure US Government:
# export PHOENIX_POSTGRES_AZURE_SCOPE=https://ossrdbms-aad.database.usgovcloudapi.net/.default
```

참고 사항:

- `PHOENIX_POSTGRES_USE_AZURE_MANAGED_IDENTITY=true`일 때는 `PHOENIX_POSTGRES_PASSWORD`를 설정하지 마세요.
- 토큰 수명 조정 변수는 필요하지 않습니다. Phoenix는 `DefaultAzureCredential`을 재사용하며, `azure-identity`가 토큰 캐시와 갱신 동작을 처리합니다.
