<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/azure-monitor/troubleshooting/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Azure Monitor 데이터 소스 문제 해결

이 문서에서는 Azure Monitor 데이터 소스를 설정하거나 사용할 때 발생할 수 있는 일반적인 문제의 해결 방법을 문제가 발생하는 단계별로 정리하여 제공합니다.

## 연결 및 네트워크 오류

이러한 오류는 Grafana가 Azure 엔드포인트에 연결할 수 없음을 나타냅니다. 인증이나 쿼리 문제를 조사하기 전에 연결을 확인하세요.

### "Connection refused" 또는 타임아웃 오류

**증상:**

- 네트워크 오류로 데이터 소스 테스트가 실패함
- 쿼리가 결과를 반환하지 않고 타임아웃됨

**해결 방법:**

1. Grafana에서 Azure 엔드포인트로의 네트워크 연결을 확인합니다.
1. 방화벽 규칙이 Azure 서비스로의 아웃바운드 HTTPS(포트 443)를 허용하는지 확인합니다.
1. 비공개 네트워크의 경우 Private Link나 VPN이 올바르게 설정되어 있는지 확인합니다.
1. Grafana Cloud의 경우 비공개 리소스에 접근한다면 [Private Data Source Connect](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/)를 설정합니다.

### SSL/TLS 인증서 오류

**증상:**

- 인증서 유효성 검사 실패
- SSL 핸드셰이크 오류

**해결 방법:**

1. 시스템 시간이 정확한지 확인합니다(시간이 잘못되면 인증서 유효성 검사가 실패합니다).
1. 회사 프록시가 HTTPS 트래픽을 가로채고 있지 않은지 확인합니다.
1. 필요한 CA 인증서가 Grafana 서버에 설치되어 있는지 확인합니다.

## 인증 오류

이러한 오류는 데이터 소스나 Azure에 설정된 자격 증명이 유효하지 않거나, 만료되었거나, 권한이 누락되었을 때 발생합니다.

### "Authorization failed" 또는 "Access denied"

**증상:**

- "Authorization failed"로 Save & test가 실패함
- 쿼리가 "Access denied" 오류를 반환함
- **Load Subscriptions**를 클릭해도 구독이 로드되지 않음

**가능한 원인과 해결 방법:**

| 원인 | 해결 방법 |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 앱 등록에 필요한 권한이 없음 | 모니터링할 구독이나 리소스 그룹에 대해 앱 등록에 `Reader` 역할을 할당합니다. [역할 할당에 대한 Azure 문서](https://docs.microsoft.com/en-us/azure/role-based-access-control/role-assignments-portal?tabs=current)를 참고하세요. |
| 잘못된 테넌트 ID, 클라이언트 ID, 클라이언트 암호 | Azure Portal의 **App registrations** > 앱 > **Overview**(ID의 경우)와 **Certificates & secrets**(암호의 경우)에서 자격 증명을 확인합니다. |
| 클라이언트 암호가 만료됨 | Azure에서 새 클라이언트 암호를 만들고 데이터 소스 설정을 업데이트합니다. |
| Azure 리소스에서 관리 ID가 활성화되지 않음 | VM의 경우 Azure Portal의 **Identity**에서 관리 ID를 활성화합니다. App Service의 경우 앱 설정의 **Identity**에서 활성화합니다. |
| 관리 ID에 Reader 역할이 할당되지 않음 | 대상 구독이나 리소스에 대해 관리 ID에 `Reader` 역할을 할당합니다. |

### "Invalid client secret" 또는 "Client secret not found"

**증상:**

- 설정 직후 인증이 실패함
- 오류 메시지가 유효하지 않은 자격 증명을 언급함

**해결 방법:**

1. 암호 ID가 아니라 클라이언트 암호 **값**을 복사했는지 확인합니다. Azure Portal의 **Certificates & secrets**에서 암호 값은 만들 때 한 번만 표시됩니다. 암호 ID는 다른 식별자이며 인증에 사용할 수 없습니다.
1. 클라이언트 암호가 올바르게 복사되었는지 확인합니다(추가 공백이나 잘림 없음).
1. Azure Portal의 **App registrations** > 앱 > **Certificates & secrets**에서 암호가 만료되었는지 확인합니다.
1. 새 암호를 만들고 데이터 소스 설정을 업데이트합니다.

### "Tenant not found" 또는 "Invalid tenant ID"

**증상:**

- 테넌트 관련 오류로 데이터 소스 테스트가 실패함
- 인증할 수 없음

**해결 방법:**

1. Azure Portal의 **Microsoft Entra ID** > **Overview**에서 디렉터리(테넌트) ID를 확인합니다.
1. 올바른 Azure 클라우드 설정(Azure, Azure Government, Azure China)을 사용하고 있는지 확인합니다.
1. 테넌트 ID가 유효한 GUID 형식으로 작성되어 있는지 확인합니다.

### 클라이언트 인증서 인증이 작동하지 않음

**증상:**

- 클라이언트 인증서로 앱 등록을 사용할 때 인증이 실패함
- 오류가 유효하지 않은 인증서나 서명 유효성 검사 실패를 언급함

**가능한 원인과 해결 방법:**

| 원인 | 해결 방법 |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 인증서가 만료됨 | Azure Portal의 **App registrations** > 앱 > **Certificates & secrets**에서 인증서 만료 날짜를 확인합니다. 만료되었으면 새 인증서를 업로드합니다. |
| 잘못된 인증서 형식 | 올바른 형식(PEM 또는 PFX)을 사용하고 있고 내용이 선택한 형식과 일치하는지 확인합니다. PEM에는 인증서와 비공개 키 필드가 별도로 필요합니다. |
| PFX 비밀번호가 잘못됨 | 암호화된 PFX 인증서의 경우 비밀번호가 올바른지 확인합니다. |
| 비공개 키가 인증서와 일치하지 않음 | 비공개 키가 Azure에 업로드된 인증서에 해당하는지 확인합니다. 필요하면 인증서와 키 쌍을 다시 생성합니다. |
| 인증서가 Azure에 업로드되지 않음 | Azure Portal의 **Certificates & secrets** > **Certificates**에서 공개 인증서가 앱 등록에 업로드되어 있는지 확인합니다. |

## Grafana 서버 설정 오류

이러한 오류는 Grafana 서버 `.ini` 설정에 관리 ID, 워크로드 ID, Current User 인증에 필요한 설정이 누락되었을 때 발생합니다. Azure 자격 증명이 올바른데도 인증이 계속 실패하면 이 섹션을 확인하세요.

### 관리 ID가 작동하지 않음

**증상:**

- 관리 ID 옵션을 사용할 수 있지만 인증이 실패함
- 오류: "Managed identity authentication is not available"

**해결 방법:**

1. Grafana 서버 설정의 `[azure]`에 `managed_identity_enabled = true`가 설정되어 있는지 확인합니다.
1. Grafana를 호스팅하는 Azure 리소스에 관리 ID가 활성화되어 있는지 확인합니다.
1. 사용자 할당 관리 ID의 경우 `managed_identity_client_id`가 올바르게 설정되어 있는지 확인합니다.
1. 관리 ID에 대상 리소스에 대한 `Reader` 역할이 있는지 확인합니다.
1. 서버 설정을 변경한 후 Grafana를 재시작합니다.

### 워크로드 ID가 작동하지 않음

**증상:**

- Kubernetes/AKS 환경에서 워크로드 ID 인증이 실패함
- 토큰 파일 오류

**해결 방법:**

1. Grafana 서버 설정에 `workload_identity_enabled = true`가 설정되어 있는지 확인합니다.
1. 서비스 계정에 워크로드 ID용 어노테이션이 올바르게 지정되어 있는지 확인합니다.
1. Azure에 페더레이션 자격 증명이 설정되어 있는지 확인합니다.
1. Grafana Pod에서 토큰 경로에 접근할 수 있는지 확인합니다.
1. 클러스터에서 워크로드 ID 웹훅이 실행 중인지 확인합니다.

### Azure 설정이 올바른데도 "401 Unauthorized"가 발생함

**증상:**

- Azure에 관리 ID나 워크로드 ID가 올바르게 설정되어 있는데도 `401 Unauthorized`로 인증이 실패함
- 관리 ID에 올바른 RBAC 역할이 있음
- Grafana `.ini` 파일에 `managed_identity_enabled` 또는 `workload_identity_enabled`가 `true`로 설정되어 있음

**원인:** `[azure]`의 `forward_settings_to_plugins` 설정에 Azure Monitor 플러그인이 포함되어 있지 않아 플러그인이 Grafana 서버로부터 Azure 인증 설정을 받지 못합니다.

**해결 방법:**

1. Grafana `.ini` 파일의 `[azure]`에서 `forward_settings_to_plugins` 설정을 사용자 지정했는지 확인합니다.
1. 사용자 지정했다면 `grafana-azure-monitor-datasource`가 나열되어 있는지 확인합니다. 예를 들면 다음과 같습니다.

    ```ini
    [azure]
    managed_identity_enabled = true
    forward_settings_to_plugins = grafana-azure-monitor-datasource
    ```

1. 기본적으로 Grafana는 모든 Grafana Labs Azure 플러그인을 포함합니다. 이 설정을 사용자 지정하지 않았다면 기본값에 Azure Monitor 플러그인이 포함됩니다.
1. 변경한 후 Grafana를 재시작합니다.

## 쿼리 오류

이러한 오류는 Azure Monitor 서비스에 대해 쿼리를 실행할 때 발생합니다.

### "No data" 또는 빈 결과

**증상:**

- 쿼리가 오류 없이 실행되지만 데이터를 반환하지 않습니다
- 차트에 "No data" 메시지가 표시됨

**가능한 원인과 해결 방법:**

| 원인 | 해결 방법 |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| 시간 범위에 데이터가 없음 | 대시보드 시간 범위를 넓히거나 Azure Portal에 데이터가 존재하는지 확인합니다. |
| 잘못된 리소스가 선택됨 | 올바른 구독, 리소스 그룹, 리소스를 선택했는지 확인합니다. |
| 리소스에서 메트릭을 사용할 수 없음 | 모든 리소스에서 모든 메트릭을 사용할 수 있는 것은 아닙니다. Azure Portal의 리소스 **Metrics** 블레이드에서 사용 가능한 메트릭을 확인합니다. |
| 메트릭에 값이 없음 | 일부 메트릭은 특정 조건에서만 채워집니다(예: 오류가 발생할 때의 오류 수). |
| 권한 문제 | ID에 특정 리소스에 대한 읽기 권한이 있는지 확인합니다. |

### "Bad request" 또는 "Invalid query"

**증상:**

- 400 오류로 쿼리가 실패함
- 오류 메시지가 쿼리 구문 문제를 나타냄

**Logs 쿼리의 해결 방법:**

1. Azure Portal의 Log Analytics 쿼리 편집기에서 KQL 구문의 유효성을 검사합니다.
1. 테이블 이름이나 열 이름에 오타가 있는지 확인합니다.
1. 참조된 테이블이 선택한 작업 영역에 존재하는지 확인합니다.
1. 시간 범위가 유효한지 확인합니다(미래가 아니고, 데이터 보존 기간에 비해 너무 먼 과거가 아니어야 함).

**Metrics 쿼리의 해결 방법:**

1. 메트릭 이름이 선택한 리소스 유형에 유효한지 확인합니다.
1. 차원 필터가 유효한 차원 이름과 값을 사용하는지 확인합니다.
1. 선택한 메트릭에 집계 유형이 지원되는지 확인합니다.

### "Resource not found"

**증상:**

- 404 오류로 쿼리가 실패함
- 리소스 선택기에 쿼리할 수 없는 리소스가 표시됨

**해결 방법:**

1. 리소스가 Azure에 여전히 존재하는지 확인합니다(삭제되었거나 이동되었을 수 있음).
1. 구독이 올바른지 확인합니다.
1. 구독을 다시 선택하여 리소스 선택기를 새로 고칩니다.
1. ID에 리소스의 리소스 그룹에 대한 접근 권한이 있는지 확인합니다.

### Logs 쿼리 타임아웃

**증상:**

- 쿼리가 오랫동안 실행된 후 `DatasourceError` 또는 `context deadline exceeded`로 실패함
- 타임아웃 오류로 경보 평가가 실패함
- 오류에 타임아웃이나 쿼리 제한이 언급됨

**원인:** Grafana의 기본 데이터 소스 타임아웃은 30초이지만, Azure Log Analytics 쿼리는 특히 복잡한 KQL 쿼리나 넓은 시간 범위의 경우 Azure 측에서 최대 3분이 걸릴 수 있습니다.

**해결 방법:**

1. **데이터 소스 타임아웃을 늘립니다.** Azure Monitor 데이터 소스 설정을 열고 **Misc** 섹션으로 스크롤하여 **Timeout**을 `300`(초)으로 늘립니다. 자세한 내용은 [쿼리 타임아웃](../configure/index.md#query-timeout)을 참고하세요.
1. 데이터양을 줄이도록 시간 범위를 좁힙니다.
1. 결과 집합을 줄이도록 필터를 추가합니다.
1. 원시 행을 반환하는 대신 `summarize`를 사용하여 데이터를 집계합니다.
1. 대규모 데이터셋에는 Basic Logs 사용을 고려합니다(활성화된 경우).
1. 복잡한 쿼리를 더 작은 부분으로 나눕니다.
1. 경보의 경우 경보 평가 간격이 쿼리 지속 시간과 설정된 타임아웃을 합한 시간을 수용할 만큼 충분히 긴지 확인합니다.

### Logs 쿼리 결과가 잘림

**증상:**

- 더 많은 데이터가 존재하는데도 Logs 쿼리가 정확히 30,000개 행을 반환함
- Grafana에 행 제한에 도달했다는 알림이 표시됨

**원인:** Logs 쿼리가 **Logs** 결과 형식을 사용하면 로그 시각화가 모든 행을 한 번에 렌더링하므로, Grafana는 브라우저 탭이 비정상 종료되는 것을 방지하기 위해 결과를 30,000개 행으로 자릅니다.

**해결 방법:**

1. 원시 행을 반환하는 대신 쿼리에서 `summarize`로 데이터를 집계합니다.
1. 반환되는 행 수를 줄이도록 대시보드 시간 범위를 좁힙니다.
1. KQL 쿼리에 필터를 추가하여 필요한 행만 반환합니다.
1. 제한을 제거하려면 `azureMonitorDisableLogLimit` [기능 토글](../../../setup-grafana/configure-grafana/feature-toggles/index.md)을 활성화합니다. 제한을 비활성화하면 결과 집합이 매우 클 때 브라우저 성능이 저하될 수 있습니다.

### 리소스에 대해 "Metrics not available"이 표시됨

**증상:**

- 리소스가 선택기에 나타나지만 나열되는 메트릭이 없음
- 메트릭 드롭다운이 비어 있음

**해결 방법:**

1. 리소스 유형이 Azure Monitor 메트릭을 지원하는지 확인합니다.
1. 리소스가 메트릭을 지원하는 리전에 있는지 확인합니다.
1. 일부 리소스는 메트릭을 내보내려면 진단 설정이 필요합니다. Azure Portal에서 설정하세요.
1. 리소스에 대해 다른 네임스페이스를 선택해 봅니다.

## Azure Resource Graph 오류

이러한 오류는 Azure Resource Graph(ARG) 쿼리에만 해당합니다.

### "Query execution failed"

**증상:**

- 실행 오류로 ARG 쿼리가 실패함
- 결과가 예상한 리소스와 일치하지 않음

**해결 방법:**

1. Azure Portal Resource Graph Explorer에서 쿼리 구문의 유효성을 검사합니다.
1. 쿼리 중인 구독에 대한 접근 권한이 있는지 확인합니다.
1. 테이블 이름이 올바른지 확인합니다(예: `Resources`, `ResourceContainers`).
1. 일부 ARG 기능에는 특정 권한이 필요합니다. [ARG 문서](https://docs.microsoft.com/en-us/azure/governance/resource-graph/)를 확인하세요.

### 쿼리가 불완전한 결과를 반환함

**증상:**

- 예상한 리소스 중 일부가 결과에 나타나지 않음
- 결과가 잘린 것처럼 보임

**해결 방법:**

1. ARG 쿼리에는 페이지 매김이 적용됩니다. 데이터 소스가 페이지 매김을 자동으로 처리하지만 매우 큰 결과 집합은 제한될 수 있습니다.
1. 결과 집합 크기를 줄이도록 필터를 추가합니다.
1. 리소스가 포함된 모든 구독에 대한 접근 권한이 있는지 확인합니다.

## Application Insights Traces 오류

이러한 오류는 Traces 쿼리 유형에만 해당합니다.

### "No traces found"

**증상:**

- 트레이스 쿼리가 빈 결과를 반환함
- Operation ID 검색에서 아무것도 찾지 못함

**해결 방법:**

1. Application Insights 리소스가 트레이스 데이터를 수집하고 있는지 확인합니다.
1. 트레이스가 생성된 시점이 시간 범위에 포함되는지 확인합니다.
1. Operation ID가 올바른지 확인합니다(다른 트레이스나 로그에서 직접 복사).
1. ID에 Application Insights 리소스에 대한 접근 권한이 있는지 확인합니다.

## Basic Logs 오류

이러한 오류는 Basic Logs 쿼리에만 해당합니다.

### Basic Logs 토글을 사용할 수 없음

**증상:**

- Logs 쿼리 편집기에 **Analytics / Basic** 토글이 나타나지 않음
- Basic Logs 모드로 전환할 수 없음

**해결 방법:**

1. 데이터 소스 설정에서 **Enable Basic Logs**가 켜져 있는지 확인합니다. [Basic Logs 활성화하기](../configure/index.md#enable-basic-logs)를 참고하세요.
1. 경보 규칙을 만들 때는 Basic Logs를 사용할 수 없습니다. 경보 UI를 사용 중이면 대신 Analytics 모드를 사용합니다.

### Basic Logs 쿼리가 오류를 반환함

**증상:**

- "BadArgumentError" 또는 비슷한 오류로 쿼리가 실패함
- 쿼리가 예상치 못한 결과를 반환함

**해결 방법:**

1. 단일 작업 영역 리소스만 선택했는지 확인합니다. Basic Logs는 다중 리소스 쿼리를 지원하지 않습니다.
1. 쿼리 자체에서 시간 범위 필터를 모두 제거합니다. Basic Logs는 항상 대시보드 시간 범위를 사용합니다.
1. 쿼리하는 테이블이 Azure에서 Basic 또는 Auxiliary 로그 플랜으로 설정되어 있는지 확인합니다. 모든 테이블이 Basic Logs를 지원하는 것은 아닙니다.
1. KQL 쿼리가 [지원되는 연산자](https://learn.microsoft.com/en-us/azure/azure-monitor/logs/basic-logs-query?tabs=portal-1#limitations)만 사용하는지 확인합니다.

### Basic Logs로 인한 예상치 못한 비용

**해결 방법:**

1. Basic Logs 쿼리는 Grafana 비용과 별도로 Azure에서 쿼리당 요금이 청구됩니다. [Azure 가격 문서](https://learn.microsoft.com/en-us/azure/azure-monitor/logs/basic-logs-query?tabs=portal-1)를 검토하세요.
1. 쿼리 빈도를 확인합니다. 대시보드 자동 새로 고침과 변수 변경이 반복적인 쿼리를 트리거할 수 있습니다.
1. 쿼리당 요금을 피하도록 자주 쿼리하지 않는 테이블을 Analytics 모드로 되돌리는 것을 고려합니다.

## 경보 오류

이러한 오류는 Grafana 경보 규칙이나 기록 규칙에서 Azure Monitor 데이터를 사용할 때 발생합니다. 일반적인 경보 설정은 [Azure Monitor 경보 문서](../alerting/index.md)를 참고하세요.

### Current User 인증 사용 시 경보 실패

**증상:**

- 인증 오류로 경보 규칙과 기록 규칙이 실패함
- 대시보드 쿼리는 작동하지만 경보 평가는 작동하지 않음
- 백그라운드 평가 중에 오류 메시지가 누락되거나 유효하지 않은 자격 증명을 언급함

**원인:** Current User 인증은 로그인한 사용자의 자격 증명에 의존하는데, 경보 같은 백그라운드 작업에서는 이를 사용할 수 없습니다.

**해결 방법:**

1. 데이터 소스 설정에서 **대체 서비스 자격 증명**을 설정합니다. 일반적으로 앱 등록(클라이언트 암호)을 대체 수단으로 추가하는 것을 의미합니다.
1. 대체 자격 증명에 경보 규칙에서 사용하는 리소스에 대한 필요한 Azure RBAC 권한이 있는지 확인합니다.
1. 자세한 설정은 [제한 사항과 대체 자격 증명](../configure/index.md#limitations-and-fallback-credentials)을 참고하세요.

### 경보 평가 타임아웃

**증상:**

- `DatasourceError` 또는 `context deadline exceeded`로 경보 규칙이 실패함
- 경보가 간헐적으로 작동하며 쿼리가 평소보다 오래 걸릴 때 실패함

**해결 방법:**

1. **데이터 소스 타임아웃을 늘립니다.** 기본값은 30초이지만 Azure Log Analytics 쿼리는 최대 3분이 걸릴 수 있습니다. Azure Monitor 데이터 소스 설정을 열고 **Misc**로 스크롤하여 **Timeout**을 `300`으로 설정합니다. [쿼리 타임아웃](../configure/index.md#query-timeout)을 참고하세요.
1. 경보 평가 간격이 쿼리 지속 시간을 수용할 만큼 충분히 긴지 확인합니다.
1. 경보 규칙에 사용되는 복잡한 KQL 쿼리를 단순화합니다.
1. Log Analytics 쿼리의 시간 범위를 줄입니다.

## 템플릿 변수 오류

일반적인 템플릿 변수 설정은 [템플릿 변수 문서](../template-variables/index.md)를 참고하세요.

### "Properties found in series but missing `valueProp` and `textProp`"

**증상:**

- **Resource Groups**, **Resource Names**, **Subscriptions** 같은 쿼리 유형을 사용하는 템플릿 변수가 이 오류로 실패함
- 이전에 작동하던 변수가 Grafana 업그레이드 후 값을 반환하지 않음
- 계단식 변수에 의존하는 대시보드가 작동하지 않음

**원인:** 이 오류는 Azure Monitor 플러그인의 변수 쿼리 응답 형식이 Grafana가 기대하는 것과 일치하지 않을 때 발생합니다. 이는 특정 Grafana 버전에 영향을 준 알려진 버그였습니다.

**해결 방법:**

1. **Grafana 버전을 확인합니다.** 이 문제는 이후 릴리스에서 수정된 소프트웨어 버그였습니다. 사용 중인 버전의 최신 Grafana 패치 릴리스로 업데이트합니다.
1. **Grafana Cloud 사용자:** 아직 수정 사항이 포함되지 않은 릴리스 채널을 사용 중이면 Cloud 스택 설정(**Stack Management** > **General** > **Release channel**)에서 **stable** 채널로 전환하여 최신 안정 패치를 받습니다.
1. **자체 호스팅 사용자:** [Grafana 다운로드 페이지](https://grafana.com/grafana/download)에서 최신 패치 릴리스를 다운로드합니다.
1. 업그레이드한 후 대시보드를 다시 로드하고 변수 쿼리를 다시 실행합니다.

### 변수가 값을 반환하지 않음

**해결 방법:**

1. 데이터 소스 연결이 작동하는지 확인합니다(데이터 소스 설정에서 테스트).
1. (계단식 변수의) 상위 변수에 유효한 선택이 있는지 확인합니다.
1. ID에 요청한 리소스를 나열할 수 있는 권한이 있는지 확인합니다.
1. Logs 변수의 경우 KQL 쿼리가 단일 열을 반환하는지 확인합니다.

### Grafana 업그레이드 후 변수가 작동을 멈춤

**증상:**

- 업그레이드 전에 작동하던 템플릿 변수가 오류나 빈 결과를 반환함
- 대시보드 변수 드롭다운에 옵션이 표시되지 않거나 오류 표시가 나타남

**해결 방법:**

1. [Grafana 릴리스 노트](https://grafana.com/docs/grafana/latest/whatsnew/)에서 템플릿 변수나 Azure Monitor 데이터 소스와 관련된 호환성을 깨는 변경 사항을 확인합니다.
1. Azure Monitor 플러그인 버전이 Grafana 버전과 호환되는지 확인합니다. **Administration** > **Plugins and data** > **Plugins**로 이동하여 "Azure Monitor"를 검색하고 버전을 확인합니다.
1. 브라우저 캐시를 지우고 대시보드를 다시 로드합니다.
1. 변수 설정을 다시 열고 **Run query**를 클릭하여 예상한 결과를 반환하는지 확인합니다.
1. 문제가 계속되면 [Grafana GitHub 이슈](https://github.com/grafana/grafana/issues?q=is%3Aissue+label%3A%22datasource%2Fazure-monitor%22+template+variable)에서 알려진 버그를 확인하고 이전 Grafana 버전으로 롤백하는 것을 고려합니다.

### 변수 로드가 느림

**해결 방법:**

1. 변수 새로 고침을 **On time range change** 대신 **On dashboard load**로 설정합니다.
1. 변수 쿼리의 범위를 줄입니다(예: 전체 구독 대신 리소스 그룹으로 필터링).
1. Logs 변수의 경우 결과를 더 빨리 반환하도록 KQL 쿼리를 최적화합니다.

## 디버그 로깅 활성화하기

Azure Monitor 문제를 해결하기 위한 자세한 오류 정보를 캡처하려면 다음을 수행합니다.

1. 설정 파일에서 Grafana 로그 수준을 `debug`로 설정합니다.

    ```ini
    [log]
    level = debug
    ```

1. 변경 사항을 적용하려면 Grafana를 재시작합니다.
1. 문제를 재현하고 `/var/log/grafana/grafana.log`(또는 설정된 로그 위치)의 로그를 검토합니다.
1. Azure Monitor 관련 요청 및 응답 세부 정보를 확인하려면 `azuremonitor` 또는 `azure`가 포함된 항목을 찾습니다.
1. 문제를 해결한 후 과도한 로그양을 피하도록 로그 수준을 `info`로 되돌립니다.

## 추가 도움 받기

이 문서의 해결 방법을 시도한 후에도 문제가 계속되면 다음을 수행하세요.

1. [Grafana 커뮤니티 포럼](https://community.grafana.com/)에서 비슷한 문제를 확인합니다.
1. [Azure Monitor 데이터 소스 GitHub 이슈](https://github.com/grafana/grafana/issues)에서 알려진 버그를 검토합니다.
1. Enterprise, Cloud Pro, Cloud Contracted 사용자이면 Grafana 지원팀에 문의합니다.
1. 문제를 보고할 때는 다음을 포함합니다.
    - Grafana 버전
    - 오류 메시지(민감한 정보는 가리기)
    - 재현 단계
    - 관련 설정(자격 증명은 가리기)
