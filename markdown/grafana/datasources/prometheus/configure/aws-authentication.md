<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/prometheus/configure/aws-authentication/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Prometheus SigV4에서 Amazon Managed Service for Prometheus로 마이그레이션하기

!!! warning

    Amazon Managed Service for Prometheus에 대해 핵심 Prometheus 데이터 소스에서 SigV4 인증을 사용하는 것은 **사용 중단**되었습니다. Grafana 13에서는 전용 [Amazon Managed Service for Prometheus 데이터 소스](https://grafana.com/grafana/plugins/grafana-amazonprometheus-datasource/)로의 마이그레이션이 자동으로 이루어집니다. SigV4를 사용하는 기존 데이터 소스는 시작 시 마이그레이션됩니다.

이 변경의 배경은 [Prometheus data source update: Redefining our big tent philosophy](https://grafana.com/blog/2025/06/16/prometheus-data-source-update-redefining-our-big-tent-philosophy/)를 참고하세요.

## Grafana 13에서 변경된 사항

Grafana 13에서 `prometheusTypeMigration` 기능 토글은 기본적으로 활성화되어 있으며 사용 중단되었습니다. 이는 다음을 의미합니다.

- SigV4 인증으로 설정된 Prometheus 데이터 소스는 Grafana 시작 시 전용 Amazon Managed Service for Prometheus 플러그인으로 **자동 마이그레이션**됩니다.
- 더 이상 기능 토글을 수동으로 활성화할 필요가 없습니다.
- Grafana Cloud 사용자는 별도의 조치 없이 자동으로 마이그레이션됩니다.
- 대시보드, 경보, 쿼리는 마이그레이션 후에도 변경 없이 계속 동작합니다.

## 마이그레이션 상태 확인하기

Prometheus 데이터 소스가 마이그레이션되었는지 확인하려면 다음과 같이 합니다.

1. **Connections** > **Data sources**로 이동합니다.
1. Prometheus 데이터 소스를 선택합니다.
1. 설정 페이지 위쪽에 마이그레이션 배너가 있는지 확인합니다.

배너에는 다음 메시지 중 하나가 표시됩니다.

- **"Migration Notice":** 데이터 소스가 Amazon Managed Service for Prometheus 플러그인으로 마이그레이션되었습니다.
- **"Deprecation Notice":** 데이터 소스가 아직 마이그레이션되지 않았습니다.
- **배너 없음:** 마이그레이션이 필요하지 않습니다(데이터 소스가 SigV4를 사용하지 않음).

## Amazon Managed Service for Prometheus 데이터 소스 설정하기

마이그레이션 후(또는 새로 설정하는 경우) 전용 플러그인을 설정합니다.

1. **Connections** > **Data sources**로 이동합니다.
1. Amazon Managed Service for Prometheus 데이터 소스를 선택합니다.
1. **Auth** 섹션에서 SigV4 인증을 설정합니다.

| 설정 | 설명 | 예                                                         |
| --------------------------- | ---------------------------------------------- | --------------------------------------------------------------- |
| **Authentication Provider** | 인증 방법 선택                        | `AWS SDK Default`, `Access & secret key`또는 `Credentials file` |
| **Default Region**          | 작업 공간의 AWS 리전                  | `us-west-2`                                                     |
| **Access Key ID**           | AWS 접근 키(접근 키 인증을 사용하는 경우) | `AKIA...`                                                       |
| **Secret Access Key**       | AWS 비밀 키(접근 키 인증을 사용하는 경우) | `wJalrXUtn...`                                                  |
| **Assume Role ARN**         | IAM 역할 ARN(선택 사항)                        | `arn:aws:iam::123456789:role/GrafanaRole`                       |

4. **HTTP URL**을 Amazon Managed Service for Prometheus 작업 공간 엔드포인트로 설정합니다.
    `https://aps-workspaces.us-west-2.amazonaws.com/workspaces/ws-12345678-1234-1234-1234-123456789012/`

5. **Save & test**를 클릭하여 연결을 확인합니다.

## 데이터 소스 프로비저닝하기

```yaml
apiVersion: 1
datasources:
  - name: Amazon Managed Prometheus
    type: grafana-amazonprometheus-datasource
    url: https://aps-workspaces.us-west-2.amazonaws.com/workspaces/ws-12345678-1234-1234-1234-123456789012/
    jsonData:
      httpMethod: POST
      sigV4Auth: true
      sigV4AuthType: keys
      sigV4Region: us-east-2
    secureJsonData:
      sigV4AccessKey: <ACCESS_KEY>
      sigV4SecretKey: <SECRET_KEY>
```

`<ACCESS_KEY>`와 `<SECRET_KEY>`를 AWS 자격 증명으로 바꾸세요.

## 마이그레이션 문제 해결하기

다음 절에서는 마이그레이션 중이나 이후에 발생할 수 있는 일반적인 문제와 해결 방법을 다룹니다.

### Amazon Managed Service for Prometheus 플러그인이 설치되지 않음

**증상:** 마이그레이션이 이루어지지 않거나 데이터 소스 유형이 없습니다.

**해결 방법:**

1. **Connections** > **Add new connection**으로 이동하여 "Amazon Managed Service for Prometheus"를 검색합니다.
1. 플러그인이 아직 설치되어 있지 않으면 설치합니다.
1. 에어갭 환경에서는 [Grafana 플러그인 카탈로그](https://grafana.com/grafana/plugins/grafana-amazonprometheus-datasource/)에서 플러그인을 다운로드하여 수동으로 설치합니다.

### 마이그레이션 후 "401 Unauthorized"

**증상:** 마이그레이션된 데이터 소스가 인증 오류를 반환합니다.

**해결 방법:**

1. **자체 관리형 Grafana:** `.ini` 설정 파일의 `[aws]` 제목 아래에 있는 `forward_settings_to_plugins`에 `grafana-amazonprometheus-datasource`가 포함되어 있는지 확인합니다.
1. **Grafana Cloud:** [Grafana 지원팀](https://grafana.com/profile/org#support)에 문의합니다.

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
LOG_FILE="grafana_migration_rollback_$(date +%Y%m%d_%H%M%S).log"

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

log_message "Starting AMP to Prometheus rollback"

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

total=$(echo "$response_body" | jq '[.[] | select(.jsonData["prometheus-type-migration"] == true and .type == "grafana-amazonprometheus-datasource")] | length')
log_message "Found $total data sources to revert"

echo "$response_body" | jq -c '.[] | select(.jsonData["prometheus-type-migration"] == true and .type == "grafana-amazonprometheus-datasource")' | while read -r data; do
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
