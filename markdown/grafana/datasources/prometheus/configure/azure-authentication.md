<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/prometheus/configure/azure-authentication/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Prometheus Azure AD에서 Azure Monitor Managed Service for Prometheus로 마이그레이션하기

!!! warning

    Azure Monitor Managed Service for Prometheus에 대해 핵심 Prometheus 데이터 소스에서 Azure AD 인증을 사용하는 것은 **사용 중단**되었습니다. Grafana 13에서는 전용 [Azure Monitor Managed Service for Prometheus 데이터 소스](https://grafana.com/grafana/plugins/grafana-azureprometheus-datasource/)로의 마이그레이션이 자동으로 이루어집니다. Azure AD 인증을 사용하는 기존 데이터 소스는 시작 시 마이그레이션됩니다.

이 변경의 배경은 [Prometheus data source update: Redefining our big tent philosophy](https://grafana.com/blog/2025/06/16/prometheus-data-source-update-redefining-our-big-tent-philosophy/)를 참고하세요.

## Grafana 13에서 변경된 사항

Grafana 13에서 `prometheusTypeMigration` 기능 토글은 기본적으로 활성화되어 있으며 사용 중단되었습니다. 이는 다음을 의미합니다.

- Azure AD 인증으로 설정된 Prometheus 데이터 소스는 Grafana 시작 시 전용 Azure Monitor Managed Service for Prometheus 플러그인으로 **자동 마이그레이션**됩니다.
- 더 이상 기능 토글을 수동으로 활성화할 필요가 없습니다.
- Grafana Cloud 사용자는 별도의 조치 없이 자동으로 마이그레이션됩니다.
- 대시보드, 경보, 쿼리는 마이그레이션 후에도 변경 없이 계속 동작합니다.

## 마이그레이션 상태 확인하기

Prometheus 데이터 소스가 마이그레이션되었는지 확인하려면 다음과 같이 합니다.

1. **Connections** > **Data sources**로 이동합니다.
1. Prometheus 데이터 소스를 선택합니다.
1. 설정 페이지 위쪽에 마이그레이션 배너가 있는지 확인합니다.

배너에는 다음 메시지 중 하나가 표시됩니다.

- **"Migration Notice":** 데이터 소스가 Azure Monitor Managed Service for Prometheus 플러그인으로 마이그레이션되었습니다.
- **"Deprecation Notice":** 데이터 소스가 아직 마이그레이션되지 않았습니다.
- **배너 없음:** 마이그레이션이 필요하지 않습니다(데이터 소스가 Azure AD 인증을 사용하지 않음).

## Azure Monitor Managed Service for Prometheus 데이터 소스 설정하기

마이그레이션 후(또는 새로 설정하는 경우) 전용 플러그인을 설정합니다.

1. **Connections** > **Data sources**로 이동합니다.
1. Azure Monitor Managed Service for Prometheus 데이터 소스를 선택합니다.
1. **Authentication** 섹션에서 인증 방법을 선택합니다.

| 방법 | 용도 | 필요한 추가 설정 |
| -------------------- | ----------------------------------- | --------------------------------------------------- |
| **Managed Identity** | Azure에서 호스팅되는 Grafana 인스턴스 | 없음(시스템 할당) 또는 Client ID(사용자 할당) |
| **App Registration** | 서비스 주체 인증 | Directory ID, Application ID, Client secret |
| **Current User** | 현재 사용자의 Entra ID 자격 증명 | 없음 |

Managed Identity 인증의 경우:

- 시스템 할당 ID를 사용하는 경우 추가 설정이 필요하지 않습니다.
- 사용자 할당 ID의 경우 **Client ID**를 제공합니다.

App Registration 인증의 경우:

| 설정 | 설명 | 예                                |
| --------------------------- | ------------------------------- | -------------------------------------- |
| **Directory (tenant) ID**   | Entra ID 테넌트 ID         | `12345678-1234-1234-1234-123456789012` |
| **Application (client) ID** | 앱 등록 클라이언트 ID | `87654321-4321-4321-4321-210987654321` |
| **Client secret**           | 앱 등록 시크릿    | `your-client-secret`                   |

Grafana의 Entra ID 인증에 대해 더 알아보려면 [Entra ID OAuth 인증 설정하기](https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/entraid/#configure-azure-adentra-id-oauth-authentication)를 참고하세요.

4. **Prometheus server URL**을 Azure Monitor 작업 영역 엔드포인트로 설정합니다.

    ```
    https://your-workspace.eastus2.prometheus.monitor.azure.com
    ```

5. **Save & test**를 클릭하여 연결을 확인합니다.

## 데이터 소스 프로비저닝하기

```yaml
apiVersion: 1
datasources:
  - name: Azure Monitor Prometheus
    type: grafana-azureprometheus-datasource
    url: https://your-workspace.eastus2.prometheus.monitor.azure.com
    jsonData:
      azureCredentials:
        authType: clientsecret
        azureCloud: AzureCloud
        clientId: <CLIENT_ID>
        tenantId: <TENANT_ID>
      httpMethod: POST
    secureJsonData:
      azureClientSecret: <CLIENT_SECRET>
```

`<CLIENT_ID>`, `<TENANT_ID>`, `<CLIENT_SECRET>`을 Azure 자격 증명으로 바꾸세요.

## 마이그레이션 문제 해결하기

다음 절에서는 마이그레이션 중이나 이후에 발생할 수 있는 일반적인 문제와 해결 방법을 다룹니다.

### Azure Monitor Managed Service for Prometheus 플러그인이 설치되지 않음

**증상:** 마이그레이션이 이루어지지 않거나 데이터 소스 유형이 없습니다.

**해결 방법:**

1. **Connections** > **Add new connection**으로 이동하여 "Azure Monitor Managed Service for Prometheus"를 검색합니다.
1. 플러그인이 아직 설치되어 있지 않으면 설치합니다.
1. 에어갭 환경에서는 [Grafana 플러그인 카탈로그](https://grafana.com/grafana/plugins/grafana-azureprometheus-datasource/)에서 플러그인을 다운로드하여 수동으로 설치합니다.

### 마이그레이션 후 "401 Unauthorized"

**증상:**

- 마이그레이션된 데이터 소스가 **Save & test**나 쿼리 실행 시 `401 Unauthorized` 오류를 반환합니다.
- 데이터 소스가 **Managed Identity**, **Workload Identity** 또는 **Current User**로 인증합니다.

**원인:** Azure Monitor Managed Service for Prometheus 플러그인이 Grafana 서버에서 Azure 인증 설정을 받지 못합니다. `.ini` 설정 파일의 `[azure]` 섹션에 인증 방법에 필요한 옵션이 없거나, `forward_settings_to_plugins`에 `grafana-azureprometheus-datasource` 플러그인이 포함되어 있지 않습니다.

**자체 관리형 Grafana의 해결 방법:**

1. `.ini` 설정 파일의 `[azure]` 섹션에서 인증 방법에 필요한 옵션을 설정합니다. 각 옵션에 대한 전체 설명은 [`[azure]` 설정 레퍼런스](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#azure)를 참고하세요.
    - **Managed Identity:** `managed_identity_enabled = true`를 설정합니다. 사용자 할당 ID의 경우 `managed_identity_client_id`도 해당 ID의 클라이언트 ID로 설정합니다. 시스템 할당 ID의 경우 비워 둡니다.
    - **Workload Identity:** `workload_identity_enabled = true`를 설정합니다.
    - **Current User:** `user_identity_enabled = true`를 설정합니다.

1. `forward_settings_to_plugins`를 사용자 지정했다면 `grafana-azureprometheus-datasource`가 나열되어 있는지 확인합니다. 기본적으로 `forward_settings_to_plugins`에는 모든 Grafana Labs Azure 플러그인이 포함되어 있으므로 Prometheus 플러그인은 이미 이러한 설정을 받습니다. 예:

    ```ini
    [azure]
    managed_identity_enabled = true
    forward_settings_to_plugins = grafana-azureprometheus-datasource
    ```

1. ID가 대상 Azure Monitor 작업 영역에 대해 **Monitoring Data Reader** 같은 필요한 Azure 역할을 가지고 있는지 확인합니다.

1. 서버 설정을 변경한 후 Grafana를 재시작합니다.

**Grafana Cloud의 해결 방법:** [Grafana 지원팀](https://grafana.com/profile/org#support)에 문의하세요.

### 마이그레이션 롤백하기

마이그레이션된 데이터 소스를 핵심 Prometheus 유형으로 되돌려야 하는 경우 다음과 같이 합니다.

1. Grafana 설정의 기능 토글에서 `prometheusTypeMigration`을 `false`로 설정합니다. 자세한 내용은 [기능 토글 관리하기](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/feature-toggles/#manage-feature-toggles)를 참고하세요.
1. Grafana를 재시작합니다.
1. 데이터 소스 API에 대한 `read` 및 `write` 권한이 있는 베어러 토큰을 얻습니다. 자세한 내용은 [데이터 소스 API](https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/api-legacy/data_source/)를 참고하세요.
1. Grafana URL과 베어러 토큰을 제공하여 다음 롤백 스크립트를 실행합니다.

```sh
#!/bin/bash

GRAFANA_URL=""
BEARER_TOKEN=""
LOG_FILE="grafana_azure_migration_rollback_$(date +%Y%m%d_%H%M%S).log"

log_message() {
    local message="$1"
    local timestamp=$(date '+%Y-%m-%d %H:%M:%S')
    echo "[$timestamp] $message" | tee -a "$LOG_FILE"
}

update_data_source() {
    local uid="$1"
    local data="$2"

    response=$(curl -s -w "\n%{http_code}" -X PUT \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer $BEARER_TOKEN" \
        -d "$data" \
        "$GRAFANA_URL/api/datasources/uid/$uid")

    http_code=$(echo "$response" | tail -n1)
    response_body=$(echo "$response" | sed '$d')

    if [[ "$http_code" -ge 200 && "$http_code" -lt 300 ]]; then
        log_message "$uid reverted successfully"
    else
        log_message "$uid error: HTTP $http_code - $response_body"
    fi
}

if ! command -v jq &> /dev/null; then
    echo "Error: jq is required but not installed."
    exit 1
fi

if [[ -z "$GRAFANA_URL" || -z "$BEARER_TOKEN" ]]; then
    echo "Error: Set GRAFANA_URL and BEARER_TOKEN variables at the top of the script."
    exit 1
fi

log_message "Starting Azure Prometheus to core Prometheus rollback"

response=$(curl -s -w "\n%{http_code}" -X GET \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $BEARER_TOKEN" \
    "$GRAFANA_URL/api/datasources/")

http_code=$(echo "$response" | tail -n1)
response_body=$(echo "$response" | sed '$d')

if [[ "$http_code" -lt 200 || "$http_code" -ge 300 ]]; then
    log_message "Error fetching data sources: HTTP $http_code"
    exit 1
fi

total=$(echo "$response_body" | jq '[.[] | select(.jsonData["prometheus-type-migration"] == true and .type == "grafana-azureprometheus-datasource")] | length')
log_message "Found $total data sources to revert"

echo "$response_body" | jq -c '.[] | select(.jsonData["prometheus-type-migration"] == true and .type == "grafana-azureprometheus-datasource")' | while read -r data; do
    uid=$(echo "$data" | jq -r '.uid')
    read_only=$(echo "$data" | jq -r '.readOnly // false')

    if [[ "$read_only" == "true" ]]; then
        log_message "$uid is readOnly; edit the type to 'prometheus' in the provisioning file instead."
        continue
    fi

    updated_data=$(echo "$data" | jq '.type = "prometheus" | .jsonData["prometheus-type-migration"] = false')
    update_data_source "$uid" "$updated_data"
done

log_message "Rollback complete. Log: $LOG_FILE"
```

!!! note

    프로비저닝된 데이터 소스(`readOnly`)는 API로 되돌릴 수 없습니다. 대신 프로비저닝 YAML 파일에서 `type` 필드를 `prometheus`로 업데이트하세요.

문제가 계속되면 Grafana 서버 로그에서 자세한 오류 메시지를 확인하고 [Grafana 지원팀](https://grafana.com/help/)에 문의하세요.
