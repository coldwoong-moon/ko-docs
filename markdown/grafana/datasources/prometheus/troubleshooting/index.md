<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/prometheus/troubleshooting/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Prometheus 데이터 소스 문제 해결하기

이 문서에서는 Grafana에서 Prometheus 데이터 소스를 사용할 때 발생할 수 있는 일반적인 오류의 문제 해결 정보를 제공합니다.

## 연결 오류

다음 오류는 Grafana가 Prometheus에 연결을 설정하거나 유지할 수 없을 때 발생합니다.

### Prometheus 연결 실패

**오류 메시지:** "There was an error returned querying the Prometheus API"

**원인:** Grafana가 Prometheus 서버에 네트워크 연결을 설정할 수 없습니다.

**해결 방법:**

1. 데이터 소스 설정에서 Prometheus 서버 URL이 올바른지 확인합니다.
1. Prometheus가 실행 중이고 Grafana 서버에서 접근할 수 있는지 확인합니다.
1. URL에 프로토콜(`http://` 또는 `https://`)이 포함되어 있는지 확인합니다.
1. 포트가 올바른지 확인합니다(Prometheus 기본 포트는 `9090`).
1. 연결을 차단하는 방화벽 규칙이 없는지 확인합니다.
1. Grafana와 Prometheus가 별도의 컨테이너에서 실행 중이면 `localhost` 대신 컨테이너 IP 주소나 호스트 이름을 사용합니다.
1. Grafana Cloud에서 Prometheus 인스턴스에 공개적으로 접근할 수 없는 경우 [Private data source connect](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/)를 설정했는지 확인합니다.

### 요청 타임아웃

**오류 메시지:** "context deadline exceeded" 또는 "request timeout"

**원인:** 응답을 받기 전에 Prometheus에 대한 연결이 타임아웃되었습니다.

**해결 방법:**

1. Grafana와 Prometheus 사이의 네트워크 지연 시간을 확인합니다.
1. Prometheus에 과부하가 걸리거나 성능 문제가 없는지 확인합니다.
1. 데이터 소스 설정의 **Interval behavior** 아래에서 **Query timeout** 설정을 늘립니다.
1. 서버 수준 타임아웃 설정은 [Grafana 서버 타임아웃 설정](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#timeout)을 확인합니다.
1. 쿼리의 시간 범위나 복잡성을 줄입니다.
1. 네트워크 장치(로드 밸런서, 프록시)가 연결을 타임아웃시키는지 확인합니다.

### 데이터 소스 URL 파싱 실패

**오류 메시지:** "Failed to parse data source URL"

**원인:** 데이터 소스 설정에 입력한 URL이 유효하지 않습니다.

**해결 방법:**

1. URL 형식이 올바른지 확인합니다(예: `http://localhost:9090` 또는 `https://prometheus.example.com:9090`).
1. URL에 프로토콜(`http://` 또는 `https://`)이 포함되어 있는지 확인합니다.
1. URL에서 후행 슬래시나 유효하지 않은 문자를 제거합니다.

### Metrics Drilldown이나 Explore에 데이터가 나타나지 않음

**증상:** 데이터 소스 연결 테스트에 성공했지만 Explore나 Metrics Drilldown에 메트릭 데이터가 나타나지 않습니다.

**원인:** 잘못된 데이터 소스가 선택되었거나 데이터 소스 이름이 예상과 일치하지 않습니다.

**해결 방법:**

1. 데이터 소스 드롭다운 메뉴에서 올바른 데이터 소스를 선택했는지 확인합니다.
1. `remote_write`로 Grafana Cloud에 메트릭을 보내는 경우 데이터 소스 이름은 `grafanacloud-<stackname>-prom` 규칙을 따릅니다.
1. Explore 뷰에서 `up`을 쿼리하여 메트릭이 활발하게 스크레이프되고 있는지 확인합니다.
1. Grafana Cloud를 사용하는 경우 `remote_write` 엔드포인트 URL과 자격 증명이 올바른지 확인합니다.

### PDC 연결 오류

**오류 메시지:** `host unreachable`, `EOF`, `network unreachable`, `connection reset by peer`, `dial tcp: lookup ... no such host`

**증상:** PDC(Private data source connect)를 사용하여 사설 네트워크 뒤의 Prometheus 인스턴스에 접근할 때 Prometheus 쿼리가 간헐적으로 또는 지속적으로 실패합니다. 데이터 소스 테스트는 때때로 통과하지만 부하가 걸리면 쿼리가 실패할 수 있습니다.

**원인:** PDC는 Grafana Cloud와 PDC 에이전트 간의 SSH 연결을 통해 트래픽을 터널링합니다. 연결 실패는 대부분 DNS 확인 문제, 고객 측 네트워크 설정 또는 쿼리양에 비해 너무 낮은 PDC 에이전트의 기본 연결 제한 때문에 발생합니다.

**해결 방법:**

1. **PDC 에이전트 호스트에서 DNS 확인을 검증합니다.** PDC 에이전트는 실행 중인 머신에서 Prometheus 호스트 이름을 확인할 수 있어야 합니다. 에이전트 호스트에서 Prometheus URL에 대해 `nslookup`이나 `dig`를 실행하여 확인합니다.
1. **에이전트의 네트워크 연결을 확인합니다.** PDC 에이전트가 Prometheus 엔드포인트에 직접 도달할 수 있는지 확인합니다(예: 에이전트 머신에서 `curl http://prometheus-host:9090/-/healthy`).
1. **병렬 SSH 연결을 늘립니다.** PDC 에이전트는 기본적으로 병렬 SSH 연결 1개를 사용하므로 여러 경보 평가나 대시보드 쿼리로 부하가 걸리면 병목이 될 수 있습니다. `--ssh-connections` 플래그(또는 `PDC_SSH_CONNECTIONS` 환경 변수)를 더 높은 값(예: 4 또는 8)으로 설정하여 늘립니다.

    ```sh
    pdc-agent --ssh-connections=4
    ```

1. **방화벽 규칙을 확인합니다.** PDC 에이전트에서 Grafana Cloud로 나가는 SSH 연결이 방화벽 규칙, NAT 게이트웨이 또는 유휴 연결 타임아웃으로 중단되지 않는지 확인합니다.
1. **PDC 에이전트가 정상적으로 실행 중인지 확인합니다.** 에이전트 로그에서 연결 오류나 재시작을 확인합니다. 에이전트는 Grafana Cloud에 대한 지속적인 연결을 유지해야 합니다.
1. **유휴 타임아웃 문제를 확인합니다.** 비활성 기간 후 연결이 끊어지면 호스트에 TCP keepalive를 설정하거나 PDC 에이전트 설정에 `keepalive` 설정을 추가합니다.

!!! note

    PDC 연결 문제는 거의 항상 Grafana Cloud가 아니라 고객 측의 네트워킹(DNS, 방화벽 규칙, 라우팅) 때문에 발생합니다. 데이터 소스 테스트가 통과해도 부하 상태에서 지속적인 연결이 보장되지는 않습니다. 이 테스트는 단일 쿼리의 성공만 검증합니다.

일반적인 PDC 설정과 구성은 [Private data source connect(PDC)](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/)와 [PDC 설정하기](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/configure-pdc/)를 참고하세요.

### 인증서 검증 실패

**오류 메시지:** "x509: certificate signed by unknown authority" 또는 "certificate verify failed"

**원인:** Grafana가 Prometheus가 제시한 TLS 인증서를 검증할 수 없습니다.

**해결 방법:**

1. 자체 서명 인증서를 사용하는 경우 TLS 설정에서 **Add self-signed certificate**를 활성화하고 CA 인증서를 추가합니다.
1. 인증서 체인이 완전하고 유효한지 확인합니다.
1. 인증서가 만료되지 않았는지 확인합니다.
1. 테스트를 위한 임시 해결 방법으로 **Skip TLS verify**를 활성화합니다(프로덕션에는 권장되지 않음).

### TLS 핸드셰이크 오류

**오류 메시지:** "TLS: handshake failure" 또는 "connection reset"

**원인:** Grafana와 Prometheus 간의 TLS 핸드셰이크가 실패했습니다.

**해결 방법:**

1. Prometheus가 TLS를 사용하도록 설정되어 있는지 확인합니다.
1. TLS 버전과 암호 스위트가 호환되는지 확인합니다.
1. 클라이언트 인증서를 사용하는 경우 **TLS client authentication** 섹션에서 올바르게 설정되어 있는지 확인합니다.
1. 서버 이름이 인증서의 일반 이름이나 주체 대체 이름과 일치하는지 확인합니다.

## 인증 오류

다음 오류는 인증 자격 증명이나 권한에 문제가 있을 때 발생합니다.

### Unauthorized(401)

**오류 메시지:** "401 Unauthorized" 또는 "Authorization failed"

**원인:** 인증 자격 증명이 유효하지 않거나 없습니다.

**해결 방법:**

1. 기본 인증을 사용하는 경우 사용자 이름과 비밀번호가 올바른지 확인합니다.
1. 선택한 인증 방법이 Prometheus 설정과 일치하는지 확인합니다.
1. 인증이 있는 리버스 프록시를 사용하는 경우 자격 증명이 올바른지 확인합니다.
1. AWS SigV4 인증의 경우 IAM 자격 증명과 권한을 확인합니다. 또는 간소화된 AWS 인증을 위해 [Amazon Managed Service for Prometheus 데이터 소스](https://grafana.com/grafana/plugins/grafana-amazonprometheus-datasource/) 사용을 고려하세요.

### OAuth 토큰 만료 오류(GCP 및 Azure)

**오류 메시지:** 경보에서는 "ACCESS_TOKEN_EXPIRED", "401 Unauthorized"가 발생하지만 Explore에서는 발생하지 않음

**증상:** Explore와 대시보드의 쿼리는 올바르게 동작하지만 경보 규칙 평가가 401 오류로 간헐적으로 실패합니다. 이는 OAuth/OIDC 인증을 사용하는 Google Managed Prometheus(GMP)와 Azure 관리형 Prometheus 엔드포인트에서 가장 흔합니다.

**원인:** Grafana 경보 백엔드와 대화형 쿼리 경로(Explore, 대시보드)는 자격 증명 갱신을 다르게 처리합니다. Prometheus 데이터 소스의 토큰 유효성 확인 문제 때문에 경보 평가기가 캐시된 OAuth 토큰을 만료 시점 이후에도 사용할 수 있습니다. 이로 인해 경보는 만료된 자격 증명으로 실패하지만, 대화형 쿼리는 새로운 토큰 교환을 트리거하므로 성공합니다.

**해결 방법:**

Google Managed Prometheus(GMP)의 경우:

1. **GCP datasource-syncer** 패턴을 사용합니다. OAuth 토큰을 갱신하고 토큰 수명보다 짧은 일정(일반적으로 60분 토큰의 경우 45분마다)으로 Grafana 데이터 소스 자격 증명을 업데이트하는 사이드카 프로세스를 실행합니다. 이렇게 하면 경보 백엔드가 저장된 토큰을 사용할 때 항상 유효합니다.
1. 또는 Prometheus 데이터 소스가 GMP 엔드포인트를 가리키게 하는 대신 내장 GCP 자격 증명 관리 기능이 있는 [Google Cloud Monitor 데이터 소스](https://grafana.com/grafana/plugins/stackdriver/)를 사용합니다.
1. Workload Identity로 GKE에서 실행하는 경우 Kubernetes 서비스 계정 토큰 갱신이 동작하고 프로젝션된 토큰 볼륨이 올바르게 마운트되었는지 확인합니다.

Azure Managed Prometheus의 경우:

1. Azure AD 앱 등록의 클라이언트 시크릿이 만료되지 않았는지 확인합니다.
1. Managed Identity를 사용하는 경우 Grafana 인스턴스의 ID에 Azure Monitor 작업 영역에 대한 **Monitoring Data Reader** 역할이 있는지 확인합니다.
1. Azure AD 인증과 함께 **Forward OAuth identity**가 활성화되어 있지 않은지 확인합니다. 둘 다 같은 HTTP 인증 헤더를 사용하므로 서로 충돌합니다.

일반 단계:

1. 경보가 실패한 시점 전후에 토큰 갱신 오류가 있는지 Grafana 서버 로그를 확인합니다.
1. 데이터 소스 테스트(**Save & test**)가 통과하는지 확인합니다. 현재 자격 증명이 유효함을 확인할 수 있지만 경보 백엔드에 새 토큰이 있음을 보장하지는 않습니다.
1. 문제가 지속되면 조사하는 동안 오경보를 방지하도록 **Alert state if execution error or timeout**을 **Keep Last State**로 설정합니다. [실행 오류에 대한 경보 상태 설정하기](../alerting/index.md#configure-alert-state-for-execution-errors)를 참고하세요.

!!! note

    이 토큰 캐싱 동작은 최근 Grafana 릴리스에서 코드가 수정된 알려진 문제입니다. 이전 Grafana 버전에서 이 문제가 발생하면 업그레이드로 해결될 수 있습니다. 관련 수정 사항은 [Grafana 변경 로그](https://grafana.com/docs/grafana/latest/whatsnew/)를 확인하세요.

### Mimir가 아닌 백엔드에서 LBAC가 데이터를 제한하지 않음

**증상:** 팀 LBAC 규칙을 설정했지만 사용자가 팀 할당과 관계없이 여전히 모든 메트릭을 볼 수 있습니다.

**원인:** Prometheus 데이터 소스의 레이블 기반 접근 제어(LBAC)는 백엔드가 **Grafana Cloud Metrics(Mimir)** 또는 **Grafana Enterprise Metrics(GEM)**인 경우에만 동작합니다. Google Managed Prometheus, 자체 관리형 Prometheus, Thanos 또는 다른 Prometheus 호환 엔드포인트에서는 동작하지 않습니다. LBAC 적용은 다른 백엔드가 무시하는 Mimir 전용 HTTP 헤더(`X-Scope-OrgID`와 팀 범위 레이블 매처)에 의존합니다.

**해결 방법:**

1. 백엔드가 Grafana Cloud Metrics 또는 GEM인지 확인합니다. 다른 Prometheus 호환 백엔드를 사용하는 경우 LBAC가 지원되지 않습니다.
1. Google Managed Prometheus나 다른 외부 엔드포인트의 경우 레이블별 접근 제어 대신 [데이터 소스 권한](../../../administration/data-source-management/index.md#data-source-permissions)을 사용하여 어떤 팀이 데이터 소스 전체에 접근할 수 있는지 제어합니다.
1. Mimir가 아닌 백엔드에 레이블별 제한이 필요하면 Mimir 인스턴스를 통해 프록시하거나, 적절한 데이터로 범위가 지정된 서로 다른 자격 증명을 가진 팀별 데이터 소스를 사용하는 것을 고려하세요.

### Azure AD 또는 SigV4 인증 옵션을 사용할 수 없음

**증상:** Prometheus 데이터 소스를 설정할 때 인증 드롭다운에 Azure AD 또는 SigV4 인증 옵션이 나타나지 않습니다.

**원인:** 이러한 인증 방법에는 특히 Grafana Cloud에서 기본적으로 활성화되어 있지 않은 서버 측 기능 플래그가 필요합니다.

**해결 방법:**

1. **Grafana Cloud:** [Grafana 지원팀](https://grafana.com/profile/org#support)에 문의하여 스택에 기능 플래그를 활성화하도록 요청합니다. 직접 변경할 수 있는 설정이 아닙니다.
1. **자체 관리형 Grafana:** Grafana 설정 파일에 필요한 설정을 추가합니다.
    - Azure AD의 경우: `[auth]` 아래에 `azure_auth_enabled = true` 설정
    - SigV4의 경우: `[auth]` 아래에 `sigv4_auth_enabled = true` 설정
1. **Amazon Managed Prometheus의 경우:** SigV4 플래그 없이 AWS 인증을 기본적으로 처리하는 전용 [Amazon Managed Service for Prometheus 데이터 소스](https://grafana.com/grafana/plugins/grafana-amazonprometheus-datasource/)를 대신 사용하는 것을 고려하세요.

### Forbidden(403)

**오류 메시지:** "403 Forbidden" 또는 "Access denied"

**원인:** 인증된 사용자에게 요청한 리소스에 접근할 권한이 없습니다.

**해결 방법:**

1. 사용자에게 Prometheus API에 대한 읽기 권한이 있는지 확인합니다.
1. Prometheus 보안 설정과 접근 제어 설정을 확인합니다.
1. 리버스 프록시를 사용하는 경우 프록시가 요청을 차단하지 않는지 확인합니다.
1. AWS Managed Prometheus의 경우 IAM 정책이 필요한 권한을 부여하는지 확인합니다. 또는 간소화된 AWS 인증을 위해 [Amazon Managed Service for Prometheus 데이터 소스](https://grafana.com/grafana/plugins/grafana-amazonprometheus-datasource/) 사용을 고려하세요.

## 쿼리 오류

다음 오류는 PromQL 구문이나 쿼리 실행에 문제가 있을 때 발생합니다.

### 쿼리 구문 오류

**오류 메시지:** `parse error: unexpected character` 또는 `bad_data: 1:X: parse error`

**원인:** PromQL 쿼리에 유효하지 않은 구문이 있습니다.

**다른 원인:** Grafana와 Prometheus 사이의 프록시가 인증을 요구합니다. 프록시 인증이 실패하면 프록시가 요청을 HTML 인증 페이지로 리디렉션합니다. Grafana는 HTML 응답을 파싱할 수 없으므로 파싱 오류가 발생합니다. 쿼리 문제처럼 보이지만 실제로는 프록시 인증 문제입니다.

**해결 방법:**

1. 쿼리 구문에 오타나 유효하지 않은 문자가 있는지 확인합니다.
1. 메트릭 이름과 레이블 이름이 유효한 식별자인지 확인합니다.
1. 레이블 매처의 문자열 값이 따옴표로 묶여 있는지 확인합니다.
1. Prometheus 표현식 브라우저를 사용하여 쿼리를 직접 테스트합니다.
1. 구문 안내는 [Prometheus 쿼리 문서](https://prometheus.io/docs/prometheus/latest/querying/basics/)를 참고하세요.
1. Grafana와 Prometheus 사이에 프록시가 있으면 프록시 인증이 올바르게 설정되어 있는지 확인합니다. 프록시 로그에서 인증 실패나 리디렉션을 확인합니다.

### 쿼리가 메트릭의 데이터를 반환하지 않음

**증상:** 쿼리가 데이터를 반환하지 않고 시각화가 비어 있습니다.

**원인:** 지정한 메트릭이 Prometheus에 없거나 선택한 시간 범위에 데이터가 없습니다.

**해결 방법:**

1. 메트릭 이름의 철자가 올바른지 확인합니다.
1. Prometheus가 메트릭을 스크레이프하고 있는지 확인합니다.
1. Prometheus API의 `/api/v1/label/__name__/values`에서 사용 가능한 메트릭을 둘러봅니다.
1. [타깃 메타데이터 API](https://prometheus.io/docs/prometheus/latest/querying/api#querying-target-metadata)를 사용하여 타깃이 어떤 메트릭을 노출하는지 확인합니다.
1. 시간 범위에 메트릭의 데이터가 포함되어 있는지 확인합니다.

### 쿼리 타임아웃 제한 초과

**오류 메시지:** "query timed out in expression evaluation" 또는 "query processing would load too many samples"

**원인:** 쿼리가 설정된 타임아웃 제한보다 오래 걸리거나 너무 많은 샘플을 반환하려 했습니다.

**해결 방법:**

1. 쿼리의 시간 범위를 줄입니다.
1. 더 구체적인 레이블 필터를 추가하여 스캔하는 데이터를 제한합니다.
1. 데이터 소스 설정에서 **Query timeout** 설정을 늘립니다.
1. `sum()`, `avg()`, `rate()` 같은 집계 함수를 사용하여 시계열 수를 줄입니다.
1. 관리자 권한이 있으면 Prometheus의 `query.timeout` 또는 `query.max-samples` 설정을 늘립니다.

### 너무 많은 시계열

**오류 메시지:** `exceeded maximum resolution of 11,000 points per timeseries` 또는 `maximum number of series limit exceeded`

**원인:** 쿼리가 설정된 제한이 허용하는 것보다 더 많은 시계열이나 데이터 포인트를 반환하고 있습니다.

**해결 방법:**

1. 쿼리의 시간 범위를 줄입니다.
1. 레이블 필터를 추가하여 반환되는 시계열 수를 제한합니다.
1. 쿼리 옵션에서 **Min interval** 또는 **Resolution**을 늘려 데이터 포인트 수를 줄입니다.
1. 집계 함수를 사용하여 시계열을 결합합니다.
1. 데이터 소스 설정의 **Other settings** 아래에서 **Series limit** 설정을 조정합니다.

### 카디널리티가 높은 쿼리의 메모리 제한 초과

**오류 메시지:** "max-estimated-memory-consumption-per-query limit exceeded", "query requires too much memory", "max samples limit reached"

**증상:** 카디널리티가 높은 메트릭(수천 개의 고유한 레이블 조합)을 긴 시간 범위(며칠 또는 몇 주)에 걸쳐 쿼리하면 메모리 또는 샘플 제한 오류로 실패합니다. 짧은 시간 범위는 동작할 수 있지만 범위를 넓히면 실패합니다.

**원인:** Prometheus와 Mimir는 리소스 고갈로부터 시스템을 보호하기 위해 쿼리별 메모리 및 샘플 제한을 적용합니다. 카디널리티가 높은 메트릭(예: `pod`, `request_id` 또는 `user_id` 레이블이 있는 메트릭)에 긴 시간 범위를 곱하면 이러한 제한을 초과하는 결과 집합이 생성됩니다.

**해결 방법:**

1. **쿼리 범위 줄이기:**
    - 시간 범위를 줄입니다.
    - 레이블 매처를 추가하여 더 적은 시리즈를 선택합니다(예: 특정 `namespace`나 `job`으로 필터링).
    - **Min step**을 늘리거나 더 큰 단계 간격을 사용하여 시리즈당 데이터 포인트 수를 줄입니다.

1. **기록 규칙을 사용하여 미리 집계하기:**
    필요한 집계를 미리 계산하는 [기록 규칙](https://prometheus.io/docs/prometheus/latest/configuration/recording_rules/)을 만듭니다. 예를 들어 `sum(rate(http_requests_total[5m])) by (service)`를 자주 쿼리한다면 이에 대한 기록 규칙을 만들고 미리 집계된 메트릭을 대신 쿼리합니다.

    ```yaml
    groups:
      - name: aggregations
        rules:
          - record: service:http_requests_total:rate5m
            expr: sum(rate(http_requests_total[5m])) by (service)
    ```

1. **Adaptive Metrics 사용하기(Grafana Cloud):**
    Grafana Cloud를 사용하는 경우 [Adaptive Metrics](https://grafana.com/docs/grafana-cloud/cost-management-and-billing/reduce-costs/metrics-costs/control-metrics-usage-via-adaptive-metrics/)가 전체 해상도로 쿼리되지 않는 카디널리티가 높은 메트릭을 자동으로 식별하고 집계하여 저장 및 쿼리 비용을 줄입니다.

1. **카디널리티가 높은 데이터에 맞게 대시보드 재구성하기:**
    - 모든 시리즈를 한 번에 쿼리하는 대신 템플릿 변수를 사용하여 쿼리 범위를 레이블의 부분 집합으로 지정합니다.
    - 장기간 개요(주간/월간)를 미리 집계된 기록 규칙을 사용하는 별도의 패널로 나눕니다.
    - 쿼리 옵션의 **Max data points** 설정을 사용하여 개요 패널의 해상도를 제한합니다.

1. **제한 늘리기(자체 관리형만 해당):**
    Prometheus 또는 Mimir에 대한 관리자 권한이 있으면 서버 설정에서 제한을 늘릴 수 있습니다.
    - Prometheus: `--query.max-samples` 플래그
    - Mimir: `-querier.max-samples`, `-querier.max-estimated-memory-consumption-per-query`

    !!! note

        제한을 늘리면 더 큰 쿼리가 성공할 수 있지만 리소스 고갈 위험도 커집니다. 제한을 높이기보다 쿼리 범위를 줄이거나 기록 규칙을 사용하는 것이 좋습니다.

### 유효하지 않은 함수 또는 집계

**오류 메시지:** "unknown function" 또는 "parse error: unexpected aggregation"

**원인:** 쿼리가 유효하지 않거나 지원되지 않는 PromQL 함수를 사용합니다.

**해결 방법:**

1. 함수 이름의 철자가 올바르고 유효한 PromQL 함수인지 확인합니다.
1. 함수에 올바른 구문을 사용하고 있는지 확인합니다.
1. Prometheus 버전이 사용 중인 함수를 지원하는지 확인합니다.
1. 사용 가능한 함수는 [PromQL 함수 문서](https://prometheus.io/docs/prometheus/latest/querying/functions/)를 참고하세요.

### `rate()` 또는 `increase()`가 예상치 못한 값을 반환함

**증상:** `increase()`가 정수 카운터에서 소수 값을 반환하거나, `rate()`가 일정한 초당 비율 대신 계속 증가하는 값을 보여 주거나, 카운터 초기화가 시각화에서 큰 급증을 일으킵니다.

**가능한 원인과 해결 방법:**

| 원인 | 해결 방법 |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `increase()`의 소수 값 | 예상된 동작입니다. Prometheus는 선형 보간을 사용합니다. 정수가 필요하면 `ceil()` 또는 `floor()`를 사용하세요. |
| `rate()`가 시간이 지날수록 커짐 | 여러 인스턴스가 고유한 레이블 없이 같은 시리즈에 씁니다. 각 타깃에 고유한 `instance`/`pod` 레이블이 있는지 확인하고 `sum by`로 집계하세요. |
| 파드 재시작 후 카운터 초기화로 인한 급증 | `$__rate_interval`이나 더 긴 범위 벡터를 사용하여 급증을 평활화합니다. 근본 원인인 잦은 재시작을 조사하세요. |
| 편집 모드와 대시보드의 값이 다름 | 패널 너비는 `$__interval`에 영향을 주고, 이는 `rate()` 윈도 계산에 영향을 줍니다. 쿼리에 **Min step**을 설정하세요. |

이러한 동작에 대한 자세한 설명은 [예상되는 PromQL 동작](../query-editor/index.md#expected-promql-behaviors)을 참고하세요.

### 점이 있는 레이블별 집계

**증상:** 점이 포함된 레이블 이름(예: `container.name`)으로 집계하는 쿼리가 잘못되거나 불완전한 결과를 반환합니다.

**원인:** Grafana 13 이전에는 `sum by`나 `avg by` 같은 집계 연산에서 이름에 점이 있는 레이블이 올바르게 처리되지 않는 버그가 있었습니다.

**해결 방법:**

1. 집계 쿼리에서 점이 있는 레이블을 올바르게 처리하는 Grafana 13 이상으로 업그레이드합니다.
1. 쿼리가 점이 있는 올바른 레이블 이름을 사용하는지 확인합니다(예: `sum by (container.name) (metric_name)`).

## 설정 오류

다음 오류는 데이터 소스가 올바르게 설정되지 않았을 때 발생합니다.

### 잘못된 Prometheus 유형

**오류 메시지:** 메트릭이나 레이블을 쿼리할 때 예기치 않은 동작

**원인:** **Prometheus type** 설정이 실제 Prometheus 호환 데이터베이스와 일치하지 않습니다.

**해결 방법:**

1. Grafana에서 데이터 소스 설정을 엽니다.
1. **Performance** 아래에서 올바른 **Prometheus type**(Prometheus, Cortex, Mimir 또는 Thanos)을 선택합니다.
1. 데이터베이스 유형마다 지원하는 API가 다르므로 잘못 설정하면 예기치 않은 동작이 발생할 수 있습니다.

### 스크레이프 간격 불일치

**증상:** 데이터가 드문드문 나타나거나 `rate()` 쿼리가 데이터를 반환하지 않거나 불완전한 결과를 반환합니다.

**원인:** Grafana의 **Scrape interval** 설정이 Prometheus의 실제 스크레이프 간격과 일치하지 않습니다. 이는 특히 지정된 시간 윈도 안에 최소 두 개의 데이터 포인트가 필요한 `rate()` 쿼리에 영향을 줍니다. 예를 들어 실제 스크레이프 간격이 5분이지만 Grafana가 기본값(OSS는 15초, Grafana Cloud는 1분)을 사용하면 `rate(http_requests_total[1m])` 같은 쿼리는 그 1분 윈도 안에 데이터 포인트가 없으므로 데이터를 반환하지 않습니다.

**해결 방법:**

1. Prometheus 설정 파일에서 `scrape_interval` 설정을 확인합니다.
1. Grafana 데이터 소스 설정의 **Interval behavior** 아래에서 **Scrape interval**을 일치하도록 업데이트합니다.
1. `rate()` 쿼리에서 하드코딩된 시간 윈도 대신 `$__rate_interval`을 사용합니다. 이 변수는 스크레이프 간격에 따라 자동으로 조정됩니다.
1. 자세한 내용은 [$\_\_rate_interval for Prometheus rate queries that just work](https://grafana.com/blog/2020/09/28/new-in-grafana-7.2-__rate_interval-for-prometheus-rate-queries-that-just-work/)를 참고하세요.

### `$__rate_interval`이 데이터를 반환하지 않거나 잘못된 값을 반환함

**증상:** `$__rate_interval`을 사용하는 쿼리가 데이터를 반환하지 않거나, 편집 모드와 대시보드에서 다른 값을 반환하거나, 예상치 못한 빈틈을 생성합니다.

**원인:** `$__rate_interval`은 `max($__interval + scrape_interval, 4 * scrape_interval)`로 계산됩니다. 이 공식의 입력 중 하나라도 잘못되면 결과 윈도가 너무 작거나(데이터 없음) 컨텍스트 간에 일관되지 않게 됩니다.

**일반적인 원인과 해결 방법:**

| 원인 | 해결 방법 |
| ------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| 실제 Prometheus 스크레이프 간격이 더 긴데(예: `60s`) 데이터 소스 스크레이프 간격이 기본값 `15s`로 남아 있음 | 데이터 소스 설정의 **Interval behavior** 아래에서 **Scrape interval**을 Prometheus `scrape_interval`과 일치하도록 설정합니다. |
| 쿼리가 편집 모드에서는 동작하지만 대시보드에서는 빈틈이 보임 | 패널 크기는 `$__interval`에 영향을 줍니다. 패널이 작을수록 간격이 커집니다. 일관된 하한을 적용하려면 쿼리에 **Min step**을 설정합니다. |
| LBAC가 활성화된 데이터 소스가 스크레이프 간격을 상속하지 않음 | 데이터 소스 상속에 의존하지 말고 각 쿼리 패널에 **Min step**을 명시적으로 설정합니다. |
| 기록 규칙이나 경보에서 `$__rate_interval` 사용 | 패널/대시보드가 없는 컨텍스트에서는 `$__rate_interval` 대신 고정된 간격(예: `[5m]`)을 사용합니다. |

**현재 값을 디버깅하려면 다음과 같이 합니다.**

1. 패널에서 쿼리 인스펙터를 엽니다(패널 제목을 클릭한 다음 **Inspect** > **Query**).
1. Prometheus로 전송된 확장된 쿼리를 확인합니다. 요청에서 `$__rate_interval`을 대체한 실제 간격 값을 볼 수 있습니다.
1. 이 값을 실제 스크레이프 간격과 비교합니다. 스크레이프 간격보다 작으면 데이터 소스 스크레이프 간격을 설정하거나 Min step을 설정해야 합니다.

`$__rate_interval`의 동작 방식과 설정 방법에 대한 자세한 문서는 [`$__rate_interval` 사용하기](../template-variables/index.md#use-__rate_interval)를 참고하세요.

## 성능 문제

다음 문제는 쿼리 속도와 데이터 최신성에 영향을 줍니다.

### 느린 쿼리 성능

**증상:** 쿼리 실행에 오랜 시간이 걸리거나, 대시보드 로드가 느리거나, 로딩 스피너가 계속 표시됩니다.

**원인:** 쿼리가 너무 많은 데이터를 스캔하거나, Prometheus 서버에 과부하가 걸렸거나, 네트워크 연결이 느립니다.

**해결 방법:**

1. 쿼리의 시간 범위를 줄입니다.
1. 더 구체적인 레이블 필터를 추가하여 스캔하는 데이터를 제한합니다.
1. 쿼리 옵션에서 **Min step**을 늘려 데이터 포인트 수를 줄입니다.
1. Prometheus 서버의 성능과 리소스 사용률을 확인합니다.
1. 대규모 Prometheus 인스턴스의 경우 데이터 소스 설정에서 **Disable metrics lookup**을 활성화합니다.
1. **Incremental querying (beta)**을 활성화하여 쿼리 결과를 캐시합니다.
1. 기록 규칙을 사용하여 자주 쿼리하는 데이터를 미리 집계합니다.
1. 카디널리티가 높은 메트릭은 [카디널리티가 높은 쿼리의 메모리 제한 초과](#memory-limit-exceeded-for-high-cardinality-queries)를 참고하세요.

### 데이터가 지연되거나 최근 포인트가 누락됨

**증상:** 새로 고친 후에도 시각화에 가장 최근 데이터가 표시되지 않습니다.

**원인:** 스크레이프 타이밍, 시계 오차 또는 대시보드 새로 고침 설정.

**해결 방법:**

1. 대시보드 시간 범위와 새로 고침 설정을 확인합니다.
1. 데이터 소스 설정에서 **Scrape interval**이 올바르게 설정되어 있는지 확인합니다.
1. Prometheus가 타깃의 스크레이프를 마쳤는지 확인합니다(스크레이프 간격과 데이터 사용 가능 시점 사이에는 지연이 있습니다).
1. Grafana와 Prometheus 사이의 시계 동기화 문제를 확인합니다(NTP 사용).
1. `rate()` 및 유사한 함수의 경우 가장 최근의 부분 스크레이프 간격에는 데이터 포인트가 충분하지 않습니다. 이는 예상된 동작입니다.

### Exemplar가 표시되지 않음

**증상:** 예상과 달리 그래프에 exemplar 데이터가 나타나지 않습니다.

**원인:** Exemplar에는 데이터 소스와 쿼리 편집기 모두에서 특정 설정이 필요합니다.

**해결 방법:**

1. 데이터 소스 설정의 **Exemplars** 아래에 exemplar가 설정되어 있는지 확인합니다(최소 하나의 exemplar 링크를 정의해야 합니다).
1. Prometheus 버전이 exemplar를 지원하는지 확인합니다(2.26+).
1. 계측된 애플리케이션이 실제로 메트릭과 함께 exemplar 데이터를 보내고 있는지 확인합니다.
1. Exemplar 링크에 대해 트레이싱 데이터 소스가 올바르게 설정되어 있는지 확인합니다.
1. 쿼리 편집기에서 해당 쿼리의 **Exemplars** 토글을 활성화합니다.
1. Exemplar는 **Instant**가 아닌 **Range** 쿼리 유형에서만 나타납니다.

## 어노테이션 오류

다음 문제는 Prometheus를 어노테이션의 데이터 소스로 사용할 때 발생합니다.

### 어노테이션이 나타나지 않음

**증상:** Prometheus 어노테이션 쿼리를 설정했지만 대시보드에 어노테이션이 나타나지 않습니다.

**가능한 원인과 해결 방법:**

| 원인 | 해결 방법 |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 쿼리가 현재 시간 범위에서 데이터를 반환하지 않음 | Explore에서 쿼리가 대시보드의 시간 범위에 대한 결과를 반환하는지 확인합니다. |
| 쿼리가 연속 데이터를 반환함(어노테이션이 너무 많음) | 반환된 모든 데이터 포인트가 어노테이션을 만듭니다. 쿼리가 수백 개의 포인트를 반환하면 어노테이션이 렌더링되더라도 너무 조밀하여 보이지 않을 수 있습니다. **Min step**을 늘리거나 이벤트 순간에만 데이터를 반환하도록 쿼리를 다듬으세요. |
| 잘못된 데이터 소스 선택 | 어노테이션 설정에서 올바른 Prometheus 데이터 소스가 선택되어 있는지 확인합니다. |
| 어노테이션이 비활성화됨 | 대시보드의 어노테이션 설정에서 어노테이션 토글(눈 아이콘)이 활성화되어 있는지 확인합니다. |
| 시간 범위 불일치 | 볼 것으로 예상되는 이벤트가 포함되도록 대시보드 시간 범위를 넓힙니다. |

!!! note

    Prometheus 어노테이션은 쿼리가 반환한 **모든 데이터 포인트**에 마커를 만듭니다. 0 값을 자동으로 필터링하지 않습니다. 특정 순간에만 어노테이션을 원하면 PromQL 표현식이 그 시점에만 데이터를 반환해야 합니다(예: `> 0`, `changes() > 0` 또는 `ALERTS` 메트릭 사용).

어노테이션 설정에 대한 자세한 내용은 [Prometheus 어노테이션](../annotations/index.md)을 참고하세요.

## 경보 오류

다음 문제는 Grafana Alerting과 함께 Prometheus를 사용할 때 발생합니다.

### 오경보를 일으키는 일시적인 경보 오류

**오류 메시지:** `sse.dependencyError`, `sse.dataQueryError`, "context deadline exceeded", "i/o timeout"

**증상:** 경보 규칙이 실제 임계값 위반이 아니라 실행 오류 때문에 간헐적으로 발생합니다. 온콜 팀이 오탐 알림을 받습니다. 경보 상태 이력에 실제 메트릭 조건 충족이 아니라 일시적인 백엔드 문제(네트워크 순간 장애, HTTP 502/500 응답, 타임아웃)로 인한 오류 상태가 표시됩니다.

**원인:** 기본적으로 경보 규칙이 실행 오류나 타임아웃을 만나면 Grafana는 경보 상태를 **Alerting**으로 설정하고 경보를 발생시킵니다. 기본 메트릭이 임계값을 넘지 않았더라도 Grafana와 Prometheus 간의 일시적인 연결 문제(i/o 타임아웃, 기한 초과, 짧은 중단)가 이 동작을 트리거합니다.

**해결 방법:**

1. 편집할 영향받는 각 경보 규칙을 엽니다.
1. 경보 조건 섹션에서 **Alert state if execution error or timeout**을 **Alerting**에서 **Keep Last State**로 변경합니다.
1. 규칙을 저장합니다.

이렇게 하면 일시적인 오류 동안 경보가 이전 상태를 유지하고, 성공적인 평가로 임계값 위반이 확인될 때만 발생합니다.

**오류가 자주 발생하면** 다음도 조사하세요.

1. Grafana와 Prometheus 간의 네트워크 안정성.
1. Prometheus 리소스 사용률(CPU, 메모리, 디스크 I/O).
1. 데이터 소스 설정의 **Query timeout** 설정. 복잡한 쿼리가 정기적으로 제한을 초과하면 늘립니다.
1. 쿼리 복잡성. 쿼리를 단순화하거나 기록 규칙을 사용하여 비용이 큰 표현식을 미리 계산합니다.

설정에 대한 자세한 내용은 [실행 오류에 대한 경보 상태 설정하기](../alerting/index.md#configure-alert-state-for-execution-errors)를 참고하세요.

### 경보 규칙 평가 실패

**증상:** Prometheus 쿼리를 사용하는 경보 규칙에 평가 오류가 표시되거나 "No Data" 상태로 남아 있습니다.

**가능한 원인과 해결 방법:**

| 원인 | 해결 방법 |
| --------------------------- | --------------------------------------------------------------------------------------------------- |
| 쿼리의 템플릿 변수 | 경보 쿼리는 템플릿 변수를 지원하지 않습니다. 변수를 하드코딩된 값으로 바꾸세요. |
| 쿼리 타임아웃 | 쿼리를 단순화하거나 평가 타임아웃을 늘립니다. 복잡한 표현식에는 기록 규칙을 사용합니다. |
| 데이터 소스에 도달할 수 없음 | Prometheus 데이터 소스 연결이 동작하는지 확인합니다(데이터 소스 설정에서 테스트). |
| 범위에 데이터가 없음 | 메트릭에 최근 데이터가 있는지 확인합니다. Prometheus가 타깃을 활발하게 스크레이프하고 있는지 확인합니다. |

### 데이터 소스 관리형 규칙이 표시되지 않음

**증상:** Prometheus 경보 규칙이 Grafana Alerting UI에 나타나지 않습니다.

**해결 방법:**

1. 데이터 소스 설정에서 **Manage alerts via Alerting UI**가 활성화되어 있는지 확인합니다.
1. Prometheus의 규칙 파일에 경보 규칙이 설정되어 있는지 확인합니다.
1. Grafana가 Prometheus 규칙 API 엔드포인트(`/api/v1/rules`)에 접근할 수 있는지 확인합니다.
1. Prometheus의 경우 (Mimir와 달리) Alerting UI는 기존 규칙 보기만 지원하고 새 규칙 만들기는 지원하지 않습니다.

Prometheus를 사용한 경보에 대한 자세한 내용은 [Prometheus 경보](../alerting/index.md)를 참고하세요.

## 추가 도움 받기

이 문제 해결 가이드를 따른 후에도 문제가 계속되면 다음과 같이 하세요.

1. API와 PromQL 안내는 [Prometheus 문서](https://prometheus.io/docs/)를 확인합니다.
1. [Grafana 커뮤니티 포럼](https://community.grafana.com/)에서 비슷한 문제를 검토합니다.
1. Cloud Pro, Cloud Contracted 또는 Enterprise 사용자라면 Grafana 지원팀에 문의합니다.
1. 문제를 보고할 때는 다음을 포함합니다.
    - Grafana 버전
    - Prometheus 버전과 유형(Prometheus, Mimir, Cortex, Thanos)
    - 오류 메시지(민감한 정보는 가리기)
    - 재현 단계
    - 데이터 소스 설정, 쿼리 타임아웃, TLS 설정 등 관련 설정(토큰, 비밀번호, 그 밖의 자격 증명은 가리기)
