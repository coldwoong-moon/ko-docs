<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/influxdb/troubleshooting/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# InfluxDB 데이터 소스 문제 해결

이 문서에서는 InfluxDB 데이터 소스를 설정하거나 사용할 때 발생할 수 있는 일반적인 문제의 해결 방법을 제공합니다. 문제는 일반적인 설정 및 사용 워크플로 순서로 정리되어 있습니다. 설정 방법은 [InfluxDB 데이터 소스 설정하기](../configure/index.md)를 참고하세요.

## 연결 오류

다음 오류는 Grafana가 InfluxDB에 연결하거나 연결을 유지할 수 없을 때 발생합니다.

### "Plugin health check failed" 또는 "An error occurred within the plugin"

**증상:**

- InfluxDB를 사용하는 모든 패널이 "An error occurred within the plugin"을 반환함
- 새 InfluxDB 데이터 소스를 추가하면 "Plugin health check failed"로 실패함
- UI에서 연결 설정이 비어 있는 것으로 나타남

**가능한 원인과 해결 방법:**

| 원인 | 해결 방법 |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 플랫폼 장애 | 모든 InfluxDB 패널이 동시에 실패하면 자체 설정을 조사하기 전에 [Grafana Cloud 상태 페이지](https://status.grafana.com/)에서 진행 중인 인시던트를 확인합니다. 고객 측 조치 없이 해결되는 일시적인 플랫폼 문제일 수 있습니다. |
| 인증 실패 | Grafana 서버 로그에서 인증 관련 오류를 확인합니다. 자격 증명이 만료되거나 교체되지 않았는지 확인합니다. |
| 일시적인 네트워크 문제 | 오류가 저절로 해결될 수 있습니다. 몇 분 기다린 후 **Save & test**를 다시 시도합니다. 문제가 계속되면 Grafana와 InfluxDB 사이의 네트워크 연결을 확인합니다. |

### InfluxDB에 연결하지 못함

**오류 메시지:** `error performing influxQL query` 또는 `error performing flux query` 또는 `error performing sql query`

**원인:** Grafana가 InfluxDB 서버에 네트워크 연결을 설정할 수 없습니다.

**해결 방법:**

1. 데이터 소스 설정에서 InfluxDB URL이 올바른지 확인합니다.
1. InfluxDB가 실행 중이며 Grafana 서버에서 접근할 수 있는지 확인합니다.
1. URL에 프로토콜(`http://` 또는 `https://`)이 포함되어 있는지 확인합니다.
1. 포트가 올바른지 확인합니다(InfluxDB 기본 API 포트는 `8086`).
1. 연결을 차단하는 방화벽 규칙이 없는지 확인합니다.
1. Grafana Cloud의 경우 InfluxDB 인스턴스에 공개적으로 접근할 수 없다면 [Private data source connect](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/)를 설정했는지 확인합니다.

### "no such host"로 PDC 연결이 실패함

**오류 메시지:** `socks connect tcp ... -> influxdb.host:8086: dial tcp: lookup ... no such host`

**원인:** [Private data source connect(PDC)](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/)를 사용할 때 SOCKS 프록시 터널을 통해 InfluxDB URL을 해석할 수 없습니다.

**해결 방법:**

1. InfluxDB URL로 `127.0.0.1`이나 `localhost`를 사용하지 않습니다. PDC는 SOCKS 프록시를 통해 트래픽을 터널링하며, SOCKS 프록시는 루프백 주소를 해석할 수 없습니다.
1. 대신 머신의 LAN IP 주소나 해석 가능한 호스트 이름을 사용합니다.
1. PDC 에이전트가 실행 중인 네트워크에서 호스트 이름을 해석할 수 있는지 확인합니다.
1. 설정을 변경하지 않았는데 오류가 갑자기 나타났다면 [Grafana Cloud 상태 페이지](https://status.grafana.com/)에서 진행 중인 인시던트를 확인합니다.

### 인증서 갱신 실패 후 PDC 연결이 작동을 멈춤

**증상:**

- 이전에 작동하던 PDC 연결 데이터 소스가 작동을 멈춤
- PDC 에이전트 로그에 SSH 인증서 갱신이나 서명 오류가 표시됨
- SOCKS 프록시 연결 오류로 쿼리가 실패함

**원인:** PDC 에이전트는 Grafana Cloud API 토큰을 사용하여 SSH 인증서를 주기적으로 갱신합니다. 토큰이 잘못되었거나, 만료되었거나, 삭제되었으면 인증서 갱신이 실패하고 현재 인증서가 만료될 때 연결이 작동을 멈춥니다.

**해결 방법:**

1. PDC 에이전트 로그에서 인증 오류나 인증서 서명 오류를 확인합니다.
1. PDC 에이전트 설정의 API 토큰이 유효한지 확인합니다. 토큰이 만료되었거나 삭제되었으면 Grafana Cloud의 PDC 연결 페이지에서 새 토큰을 생성하고 에이전트 설정을 업데이트합니다.
1. 토큰을 업데이트한 후 PDC 에이전트를 재시작합니다.
1. 에이전트 오류 코드, 로그 해석, 토큰 관리 안내는 [PDC 문제 해결](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/troubleshooting/)을 참고하세요.

### TLS 인증서 오류

**오류 메시지:** `x509: certificate signed by unknown authority` 또는 비슷한 TLS 검증 오류

**원인:** InfluxDB가 Grafana 서버가 신뢰하는 인증 기관(CA)이 서명하지 않은 TLS 인증서를 제시합니다. 이는 자체 서명된 인증서와 사내 인증 기관에서 흔히 발생합니다. TLS 검증은 종단 간에 적용되므로 PDC를 통해 연결할 때도 이 오류가 발생합니다.

**해결 방법:**

1. InfluxDB 데이터 소스는 데이터 소스 인스턴스별 TLS 설정을 지원합니다. 데이터 소스 설정에서 **Auth and TLS/SSL Settings**를 펼치고 **CA cert**를 활성화한 다음 CA 인증서를 붙여넣습니다. 자세한 내용은 [Auth 및 TLS/SSL 설정](../configure/index.md#auth-and-tlsssl-settings)을 참고하세요.
1. InfluxDB 서버에 클라이언트 인증서가 필요하면 **TLS client auth**를 활성화하고 서버 이름, 클라이언트 인증서, 클라이언트 키를 제공합니다.
1. 최후의 수단으로 **Skip TLS verify**를 활성화하여 인증서 유효성 검사를 우회할 수 있습니다. 이 설정은 중간자 공격에 대한 보호를 비활성화하므로 Grafana는 프로덕션 사용을 권장하지 않습니다.

### 요청 타임아웃

**오류 메시지:** `context deadline exceeded` 또는 `request timeout` 또는 `dial tcp <IP>:<port>: i/o timeout`

**원인:** 응답을 받기 전에 InfluxDB 연결이 타임아웃되었습니다. 이는 Grafana 업그레이드와 동시에 인프라 변경(예: 데이터베이스 호스트 마이그레이션)이 이루어질 때 업그레이드 후 흔히 발생합니다.

**해결 방법:**

1. Grafana 서버에서 InfluxDB 엔드포인트로의 네트워크 연결을 확인합니다. DNS 해석, 방화벽 규칙, 포트 접근을 확인합니다.
1. InfluxDB 호스트의 IP 주소나 호스트 이름이 변경되지 않았는지 확인합니다. 이는 인프라 마이그레이션이나 Grafana 업그레이드 후에 특히 중요합니다.
1. Grafana와 InfluxDB 사이의 네트워크 지연 시간을 확인합니다.
1. InfluxDB가 과부하 상태이거나 성능 문제를 겪고 있지 않은지 확인합니다.
1. 데이터 소스 설정의 **Advanced HTTP Settings**에서 타임아웃 설정을 늘립니다.
1. 쿼리의 시간 범위나 복잡성을 줄입니다.

## 인증 오류

다음 오류는 인증 자격 증명이나 권한에 문제가 있을 때 발생합니다.

### Unauthorized(401)

**오류 메시지:** "401 Unauthorized" 또는 "authorization failed"

**원인:** 인증 자격 증명이 유효하지 않거나 누락되었습니다. 자격 증명이 유효하더라도 일시적인 네트워크 문제가 인증 오류로 나타날 수 있습니다.

**해결 방법:**

1. 오류가 간헐적이거나 설정 변경 없이 나타났다면, 자격 증명을 교체하기 전에 몇 분 기다린 후 **Save & test**를 다시 시도하여 일시적인 네트워크 문제인지 배제합니다.
1. 데이터 소스 설정에서 토큰이나 비밀번호가 올바른지 확인합니다.
1. Flux와 SQL의 경우 토큰이 만료되지 않았는지 확인합니다.
1. InfluxDB 2.x에서 InfluxQL을 사용하는 경우 토큰이 `Authorization` 헤더로 설정되어 있고 값이 `Token <your-token>`인지 확인합니다.
1. InfluxDB 1.x의 경우 사용자 이름과 비밀번호가 올바른지 확인합니다.
1. 토큰에 지정된 버킷이나 데이터베이스에 접근하는 데 필요한 권한이 있는지 확인합니다.

### Forbidden(403)

**오류 메시지:** "403 Forbidden" 또는 "access denied"

**원인:** 인증된 사용자나 토큰에 요청한 리소스에 접근할 권한이 없습니다.

**해결 방법:**

1. 토큰에 지정된 버킷이나 데이터베이스에 대한 읽기 권한이 있는지 확인합니다.
1. InfluxDB UI의 **API Tokens**에서 토큰의 권한을 확인합니다.
1. Flux 쿼리의 경우 조직 ID가 올바른지 확인합니다.
1. InfluxDB 2.x에서 InfluxQL을 사용하는 경우 DBRP 매핑이 올바르게 설정되어 있는지 확인합니다.

## 설정 오류

다음 오류는 데이터 소스가 올바르게 설정되지 않았을 때 발생합니다.

### URL이 설정되지 않음

**오류 메시지:** `missing URL from datasource configuration`

**원인:** 데이터 소스 URL 필드가 비어 있습니다.

**해결 방법:**

1. Grafana에서 데이터 소스 설정을 엽니다.
1. **URL** 필드에 프로토콜과 포트를 포함한 InfluxDB 인스턴스의 전체 URL을 입력합니다(예: `http://localhost:8086`).
1. **Save & test**를 클릭하여 연결을 확인합니다.

### 알 수 없는 influx 버전

**오류 메시지:** "unknown influx version"

**원인:** 데이터 소스 설정에서 쿼리 언어가 올바르게 설정되지 않았습니다.

**해결 방법:**

1. Grafana에서 데이터 소스 설정을 엽니다.
1. 유효한 쿼리 언어인 **Flux**, **InfluxQL**, **SQL** 중 하나가 선택되어 있는지 확인합니다.
1. 쿼리 언어를 InfluxDB 버전에 맞춥니다.

| InfluxDB 버전 | 권장 쿼리 언어 | 참고 |
| ---------------------------------------- | -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1.x | InfluxQL | Flux는 1.8+부터 사용할 수 있지만 InfluxQL이 기본 언어입니다. |
| 2.x(OSS/Cloud) | Flux | InfluxQL도 v1 호환성 API를 통해 사용할 수 있지만 [DBRP 매핑](https://docs.influxdata.com/influxdb/cloud/query-data/influxql/dbrp/)이 필요합니다. |
| 3.x / Cloud Dedicated / Cloud Serverless | SQL 또는 InfluxQL | Flux는 InfluxDB 3.x에서 지원되지 않습니다. |

각 쿼리 언어는 서로 다른 API 엔드포인트를 사용합니다. InfluxDB 버전에 맞지 않는 언어를 선택하면 상태 확인과 쿼리가 실패합니다.

### 유효하지 않은 데이터 소스 정보를 받음

**오류 메시지:** `invalid data source info received`

**원인:** 데이터 소스 설정이 불완전하거나 손상되었습니다.

**해결 방법:**

1. 데이터 소스를 삭제하고 다시 만듭니다.
1. 쿼리 언어에 따라 모든 필수 필드가 채워져 있는지 확인합니다.
    - **Flux:** URL, Organization, Token, Default Bucket
    - **InfluxQL:** URL, Database, User, Password
    - **SQL:** URL, Database, Token

### DBRP 매핑이 필요함

**오류 메시지:** "database not found" 또는 InfluxDB 2.x에서 InfluxQL을 사용할 때 쿼리가 데이터를 반환하지 않음

**원인:** InfluxDB 2.x의 InfluxQL 쿼리에는 데이터베이스 및 보존 정책(DBRP) 매핑이 필요합니다.

**해결 방법:**

1. CLI나 API를 사용하여 InfluxDB에서 DBRP 매핑을 만듭니다.
1. 안내는 [DBRP 매핑 관리하기](https://docs.influxdata.com/influxdb/cloud/query-data/influxql/dbrp/)를 참고하세요.
1. Grafana의 데이터베이스 이름이 DBRP 매핑과 일치하는지 확인합니다.

### 브라우저 접근 모드 비활성화됨

**오류 메시지:** `Direct browser access in the InfluxDB datasource is no longer available. Switch to server access mode.`

**원인:** 데이터 소스가 더 이상 지원되지 않는 직접 브라우저 접근으로 설정되어 있습니다.

**해결 방법:**

1. Grafana에서 데이터 소스 설정을 엽니다.
1. 접근 모드를 **Server (default)**로 변경합니다.
1. **Save & test**를 클릭하여 연결을 확인합니다.

### 콘텐츠 보안 정책(CSP) 위반

**증상:**

- 브라우저 콘솔에 InfluxDB 플러그인을 참조하는 CSP 위반 오류가 표시됨
- 프록시 요청에서 `net::ERR_ABORTED`가 발생함
- InfluxDB 플러그인이 브라우저에서 InfluxDB로 직접 연결을 시도함

**원인:** 오래된 버전의 Grafana를 실행하고 있습니다. 브라우저 접근 모드는 Grafana 9.2.0에서 제거되었으며, 이전 버전은 CSP 정책을 위반하는 직접 브라우저 연결을 시도할 수 있습니다. 현재 버전의 데이터 소스는 서버(프록시) 접근만 지원하며, Grafana 서버가 모든 쿼리를 InfluxDB로 보내고 브라우저는 InfluxDB에 직접 연결하지 않습니다.

**해결 방법:**

1. 최신 안정 Grafana 릴리스로 업그레이드합니다. InfluxDB 데이터 소스에는 Grafana 12.3.0 이상이 필요합니다.
1. 업그레이드한 후 데이터 소스 접근 모드가 **Server (default)**로 설정되어 있는지 확인합니다.

## 상태 확인 오류

다음 오류는 데이터 소스 연결을 검증하기 위해 **Save & test**를 클릭할 때 발생합니다. 각 쿼리 언어는 서로 다른 상태 확인 쿼리를 사용합니다.

### Flux 상태 확인 오류

**"error performing flux query"**

**원인:** 상태 확인 쿼리 `buckets()`를 실행하지 못했습니다.

**해결 방법:**

1. InfluxDB URL이 올바르고 연결할 수 있는지 확인합니다.
1. 토큰이 유효하고 만료되지 않았는지 확인합니다.
1. 조직 ID가 올바른지 확인합니다.

**"error reading buckets"**

**원인:** `buckets()` 쿼리가 실행되었지만 오류를 반환했습니다.

**해결 방법:**

1. 토큰에 버킷을 나열할 권한이 있는지 확인합니다.
1. 조직 ID가 토큰의 조직과 일치하는지 확인합니다.

**"error getting flux query buckets"**

**원인:** `buckets()` 쿼리가 오류 없이 실행되었지만 데이터를 반환하지 않았습니다.

**해결 방법:**

1. 토큰에 버킷을 나열할 권한이 있는지 확인합니다.
1. 조직 ID가 올바른지 확인합니다.
1. InfluxDB가 실행 중이며 접근할 수 있는지 확인합니다.

### InfluxQL 상태 확인 오류

**"error performing influxQL query"**

**원인:** 상태 확인 쿼리 `SHOW MEASUREMENTS`를 실행하지 못했습니다.

**해결 방법:**

1. InfluxDB URL이 올바르고 연결할 수 있는지 확인합니다.
1. 사용자 이름과 비밀번호(InfluxDB 2.x의 경우 토큰)를 확인합니다.
1. 데이터베이스 이름이 존재하는지 확인합니다.

**"error reading influxDB"**

**원인:** `SHOW MEASUREMENTS` 쿼리가 실행되었지만 오류를 반환했습니다.

**해결 방법:**

1. 데이터베이스 이름이 올바른지 확인합니다.
1. 사용자에게 `SHOW MEASUREMENTS`를 실행할 권한이 있는지 확인합니다.
1. InfluxDB 2.x의 경우 DBRP 매핑이 설정되어 있는지 확인합니다.

**"error connecting InfluxDB influxQL"**

**원인:** 상태 확인이 완료되었지만 응답을 처리할 수 없었습니다.

**해결 방법:**

1. 데이터베이스 이름이 올바른지 확인합니다.
1. 사용자에게 `SHOW MEASUREMENTS`를 실행할 권한이 있는지 확인합니다.
1. 데이터베이스가 존재하고 측정값(measurement)이 포함되어 있는지 확인합니다.
1. InfluxDB 2.x의 경우 DBRP 매핑이 설정되어 있는지 확인합니다.

### SQL 상태 확인 오류

**"error performing sql query"**

**원인:** FlightSQL 엔드포인트에 대해 상태 확인 쿼리 `select 1`을 실행하지 못했습니다.

**해결 방법:**

1. InfluxDB URL이 올바른지 확인합니다. SQL 상태 확인은 gRPC(FlightSQL)를 통해 연결합니다.
1. 토큰이 유효하고 필요한 권한이 있는지 확인합니다.
1. TLS를 사용하는 경우 인증서 설정을 확인합니다. TLS 없이 연결하는 경우 **Insecure Connection**을 켭니다.
1. InfluxDB 3.x 인스턴스가 실행 중이며 FlightSQL 엔드포인트에 접근할 수 있는지 확인합니다.

### 측정값이 0개 발견됨

**오류 메시지:** `datasource is working. 0 measurements found`

**원인:** 연결은 성공했지만 데이터베이스에 측정값(measurement)이 없습니다.

**해결 방법:**

1. 올바른 데이터베이스에 연결하고 있는지 확인합니다.
1. 데이터베이스에 데이터가 기록되었는지 확인합니다.
1. 데이터베이스가 새것이면 테스트 데이터를 추가하여 연결을 확인합니다.

## 쿼리 오류

다음 오류는 쿼리 구문이나 실행에 문제가 있을 때 발생합니다.

### 쿼리 구문 오류

**오류 메시지:** "error parsing query: found THING" 또는 "failed to parse query: found WERE, expected ; at line 1, char 38"

**원인:** 쿼리에 유효하지 않은 구문이 포함되어 있습니다.

**해결 방법:**

1. 쿼리 구문에 오타나 유효하지 않은 키워드가 있는지 확인합니다.
1. InfluxQL의 경우 쿼리가 올바른 구문을 따르는지 확인합니다.

    ```sql
    SELECT <field> FROM <measurement> WHERE <condition>
    ```

1. SQL의 경우 쿼리가 InfluxDB 3.x에서 지원하는 표준 SQL 구문을 사용하는지 확인합니다. SQL 모드에서 InfluxQL 전용 구문(예: `GROUP BY time()`)을 사용하는 것이 흔한 문제입니다. 지원되는 함수는 [InfluxDB SQL 레퍼런스](https://docs.influxdata.com/influxdb/cloud-serverless/reference/sql/)를 참고하세요.
1. Flux의 경우 파이프 포워드 구문과 함수 호출이 올바른지 확인합니다.
1. InfluxDB UI나 CLI를 사용하여 쿼리를 직접 테스트합니다.

### 쿼리 타임아웃 제한 초과

**오류 메시지:** "query-timeout limit exceeded"

**원인:** 쿼리가 InfluxDB에 설정된 타임아웃 제한보다 오래 걸렸습니다.

**해결 방법:**

1. 쿼리의 시간 범위를 줄입니다.
1. 더 구체적인 필터를 추가하여 스캔하는 데이터를 제한합니다.
1. 관리자 권한이 있으면 InfluxDB에서 쿼리 타임아웃 설정을 늘립니다.
1. 쿼리를 최적화하여 복잡도를 줄입니다.

### 시리즈 또는 데이터 포인트가 너무 많음

**오류 메시지:** "max-series-per-database limit exceeded" 또는 "A query returned too many data points and the results have been truncated"

**원인:** 쿼리가 설정된 제한이 허용하는 것보다 많은 데이터를 반환합니다.

**해결 방법:**

1. 쿼리의 시간 범위를 줄입니다.
1. 반환되는 시리즈 수를 제한하도록 필터를 추가합니다.
1. 데이터 소스 설정의 **Advanced Database Settings**에서 **Max series** 설정을 늘립니다.
1. 집계 함수를 사용하여 데이터 포인트 수를 줄입니다.
1. SQL의 경우 `$__dateBin(time)`을 사용하여 데이터를 시간 버킷으로 집계하고 카디널리티를 줄입니다.
1. Flux의 경우 `aggregateWindow()`를 사용하여 데이터를 다운샘플링합니다.

### FlightSQL 오류(SQL 쿼리 언어)

**오류 메시지:** `"flightsql: "` 접두사 뒤에 gRPC 오류 설명이 이어지는 메시지입니다.

**원인:** SQL(FlightSQL) 백엔드가 InfluxDB 3.x와 통신하는 중에 오류가 발생했습니다.

**가능한 원인과 해결 방법:**

| 오류 코드 | 원인 | 해결 방법 |
| ------------------ | -------------------------------------------------------- | ----------------------------------------------------- |
| `InvalidArgument` | SQL 쿼리 구문이 유효하지 않습니다. | SQL 쿼리에 구문 오류가 있는지 확인합니다. |
| `PermissionDenied` | 토큰에 요청한 리소스에 대한 접근 권한이 없습니다. | 토큰에 데이터베이스에 대한 읽기 권한이 있는지 확인합니다. |
| `NotFound` | 요청한 테이블이나 데이터베이스가 존재하지 않습니다. | 쿼리의 데이터베이스 이름과 테이블 이름을 확인합니다. |
| `Unavailable` | InfluxDB 서버에 연결할 수 없습니다. | InfluxDB가 실행 중이고 URL이 올바른지 확인합니다. |
| `Unauthenticated` | 토큰이 누락되었거나, 유효하지 않거나, 만료되었습니다. | 데이터 소스 설정에서 토큰을 업데이트합니다. |

### 시간 열을 찾을 수 없음

**오류 메시지:** "no time column found"

**원인:** 시계열 시각화에 필요한 시간 열이 쿼리 결과에 포함되어 있지 않습니다.

**해결 방법:**

1. 쿼리에 시간 필드가 포함되어 있는지 확인합니다.
1. Flux의 경우 쿼리 출력에 `_time`이 포함되어 있는지 확인합니다.
1. SQL의 경우 쿼리가 타임스탬프 열을 반환하는지 확인합니다.
1. 시간 필드가 필터링되거나 제외되고 있지 않은지 확인합니다.

## 어노테이션 오류

다음 오류는 대시보드에서 InfluxDB 어노테이션을 사용할 때 발생합니다.

### "Query missing in annotation definition"

**원인:** 어노테이션 쿼리 필드가 비어 있습니다.

**해결 방법:**

1. 업데이트하려는 대시보드로 이동합니다.
1. 대시보드 모드 드롭다운 목록에서 **Editing**을 선택합니다.
1. **Dashboard options** 아이콘을 클릭하여 사이드바를 엽니다.
1. **Annotations** 섹션을 펼칩니다.
1. InfluxDB 어노테이션을 선택합니다.
1. **Open query editor**를 클릭하여 **Annotation Query** 대화 상자를 엽니다.
1. **InfluxQL Query** 필드에 유효한 쿼리를 입력합니다. 쿼리에는 `WHERE $timeFilter`가 포함되어야 합니다. 예를 들면 다음과 같습니다.

    ```sql
    SELECT title, description FROM events WHERE $timeFilter ORDER BY time ASC
    ```

### "Flux requires the standard annotation query"

**원인:** Flux 데이터 소스가 표준 Flux 쿼리 편집기 대신 레거시 InfluxQL 어노테이션 편집기를 사용하고 있습니다.

**해결 방법:**

1. 기존 어노테이션 쿼리를 삭제합니다.
1. 새 어노테이션 쿼리를 만들고 Flux로 설정된 InfluxDB 데이터 소스를 선택합니다.
1. 시간 및 텍스트 필드가 있는 데이터 프레임을 반환하는 Flux 쿼리를 작성합니다. 예를 들면 다음과 같습니다.

    ```flux
    from(bucket: "events")
      |> range(start: v.timeRangeStart, stop: v.timeRangeStop)
      |> filter(fn: (r) => r["_measurement"] == "deployments")
    ```

### 어노테이션이 그래프에 나타나지 않음

**원인:** 어노테이션이 설정되어 있지만 대시보드에 표시되지 않습니다.

**해결 방법:**

1. Explore에서 테스트하여 어노테이션 쿼리가 데이터를 반환하는지 확인합니다.
1. 어노테이션 이벤트가 발생한 기간이 대시보드 시간 범위에 포함되는지 확인합니다.
1. 대시보드에서 어노테이션 토글이 활성화되어 있는지 확인합니다(상단 메뉴 모음의 어노테이션 아이콘 확인).
1. InfluxQL의 경우 쿼리에 `WHERE $timeFilter`가 포함되어 있는지 확인합니다.
1. 쿼리가 여러 열을 반환하면 필드 매핑(**Text**, **Tags**, **TimeEnd**)이 올바르게 설정되어 있는지 확인합니다.

## 경보 오류

다음 오류는 Grafana 경보에서 InfluxDB 쿼리를 사용할 때 발생합니다.

### 템플릿 변수 오류로 경보 규칙이 실패함

**원인:** 경보 쿼리에 `$hostname`이나 `$region` 같은 템플릿 변수가 포함되어 있습니다.

**해결 방법:**

Grafana는 대시보드 컨텍스트 없이 백엔드에서 경보 규칙을 평가하므로 경보 쿼리에는 템플릿 변수를 사용할 수 없습니다. 템플릿 변수를 하드코딩된 값으로 바꾸세요.

1. 경보 규칙을 엽니다.
1. 모든 `$variable` 참조를 리터럴 값으로 바꿉니다.
1. 경보 규칙을 저장합니다.

대시보드 패널과 경보 규칙 모두에 같은 쿼리가 필요하면 대시보드용으로 변수를 사용하는 쿼리와 경보용으로 하드코딩된 값을 사용하는 쿼리, 두 개를 별도로 유지하세요.

### 경보 평가가 "no data"를 반환함

**원인:** 경보 쿼리가 Grafana가 평가할 수 있는 시계열 데이터를 반환하지 않습니다.

**해결 방법:**

1. 먼저 Explore에서 쿼리를 테스트하여 데이터를 반환하는지 확인합니다.
1. InfluxQL의 경우 쿼리가 `GROUP BY time($__interval)`과 함께 집계 함수(예: `mean`, `sum`, `count`)를 사용하는지 확인합니다.
1. Flux의 경우 `aggregateWindow()`를 사용하여 시간 버킷으로 나뉜 결과를 생성합니다.
1. SQL의 경우 `$__dateBin(time)`이나 `$__timeGroup(time)`을 사용하여 시간별로 집계합니다.
1. 경보 평가 시간 범위에 데이터가 포함되어 있는지 확인합니다. 경보는 대시보드의 시간 선택기가 아니라 고정된 시간 범위를 사용합니다.
1. 데이터 소스 설정에서 **Save & test**를 클릭하여 데이터 소스 연결이 작동하는지 확인합니다.

## 템플릿 변수 오류

다음 문제는 InfluxDB 쿼리에서 템플릿 변수를 사용할 때 발생합니다.

### 변수 드롭다운에 오래되거나 과거의 값이 표시됨

**원인:** `SHOW TAG VALUES` 같은 메타데이터 쿼리는 대시보드 시간 범위만이 아니라 전체 보존 기간의 값을 반환합니다. 오래전에 보고를 중단한 호스트나 센서도 드롭다운에 계속 나타납니다.

**해결 방법:**

1. 변수 쿼리에 InfluxQL의 경우 `WHERE $timeFilter`, SQL의 경우 `WHERE $__timeFilter(time)` 같은 시간 조건을 추가합니다.
1. 변수의 **Refresh** 옵션을 **On time range change**로 설정합니다.
1. 예제는 [변수 범위를 대시보드 시간 범위로 한정하기](../template-variables/index.md#scope-variables-to-the-dashboard-time-range)를 참고하세요.

### 다중 선택 변수로 인해 쿼리가 작동하지 않음

**원인:** 변수에 **Multi-value**나 **Include all value** 옵션이 활성화되어 있으면 Grafana는 선택한 값을 `(server1|server2)` 같은 정규 표현식 그룹으로 보간합니다. `=`로 비교하거나 변수를 정규 표현식으로 감싸지 않은 쿼리는 실패하거나 데이터를 반환하지 않습니다.

**해결 방법:**

1. InfluxQL의 경우 `=~` 연산자를 사용하고 변수를 정규 표현식으로 감쌉니다: `"hostname" =~ /^$host$/`.
1. SQL의 경우 `IN` 연산자를 사용합니다: `host IN ($host)`.
1. 작동하는 예제는 [변수 구문 선택하기](../template-variables/index.md#choose-a-variable-syntax)를 참고하세요.

### 변수 값이 예상치 않게 이스케이프됨

**원인:** Grafana는 변수가 다중 값이거나 정규 표현식 안에서 사용될 때 변수 값의 특수 문자를 이스케이프합니다. 경로나 표현식처럼 의도적으로 특수 문자를 포함하는 사용자 지정 변수 값이 수정된 상태로 InfluxDB에 도달합니다.

**해결 방법:**

이스케이프 없이 리터럴 값을 보간하려면 `${path:raw}`처럼 `raw` 형식 옵션을 사용하세요. 자세한 내용은 [원치 않는 값 이스케이프 방지하기](../template-variables/index.md#prevent-unwanted-value-escaping)를 참고하세요.

### 변수 드롭다운에 빈 항목이나 중복 항목이 포함됨

**원인:** 변수 쿼리가 중복 값을 반환합니다. Grafana는 결과에서 중복을 제거하지만, 플러그인 버전에 따라 중복 값이 드롭다운에 빈 항목으로 나타날 수 있습니다.

**해결 방법:**

1. 고유한 값을 반환하도록 변수 쿼리를 업데이트합니다. SQL의 경우 `SELECT DISTINCT`를 사용합니다. InfluxQL의 경우 `SHOW` 메타데이터 쿼리가 이미 고유한 값을 반환하므로 보존 정책 간의 중복을 확인합니다.
1. 또는 변수의 **Regex** 옵션을 사용하여 결과를 필터링합니다.

## 기타 일반적인 문제

다음 문제는 특정 오류 메시지를 생성하지 않지만 일상적으로 사용할 때 흔히 발생합니다.

### "Data source was not found"

**증상:**

- 대시보드 패널에 "data source \<UID\> was not found"가 표시됨
- 데이터 소스를 다시 선택한 후 패널 편집기에서 쿼리를 수동으로 다시 실행하면 작동함

**원인:** 대시보드 패널이 이전 데이터 소스나 삭제된 데이터 소스의 UID를 참조합니다. 데이터 소스를 삭제하고 다시 만들면 새 데이터 소스가 다른 UID를 받으므로 이 문제가 발생합니다. 대시보드 스키마 마이그레이션으로 인해 패널에 유효하지 않은 데이터 소스 참조가 남을 수도 있으므로, 대시보드가 새 스키마 버전으로 마이그레이션된 후 패널을 확인하세요.

**해결 방법:**

1. InfluxDB 데이터 소스의 현재 UID를 찾습니다. **Connections** > **Data sources**로 이동하여 데이터 소스를 열고 페이지 URL에서 UID를 복사합니다.
1. 오래된 참조를 한 번에 모두 찾으려면 대시보드 설정에서 대시보드의 JSON 모델을 열고 패널 오류 메시지에 표시된 UID를 검색합니다.
1. 영향을 받는 각 패널을 편집하여 드롭다운에서 올바른 InfluxDB 데이터 소스를 다시 선택하거나, JSON 모델에서 오래된 UID를 바꾸고 대시보드를 저장하여 참조를 수정합니다.
1. 이 문제를 방지하려면 데이터 소스를 삭제하고 다시 만드는 대신 기존 데이터 소스를 업데이트합니다.

### Grafana Cloud로 Telegraf 메트릭을 보낼 때 404 Not Found가 발생함

**오류 메시지:** Telegraf가 Grafana Cloud의 InfluxDB 호환 엔드포인트에 쓸 때 "404 Not Found"가 발생합니다.

**원인:** Telegraf `influxdb_v2` 출력 플러그인은 Grafana Cloud 메트릭 엔드포인트와 호환되지 않습니다. 이는 PrivateLink나 표준 InfluxDB 호환 쓰기 엔드포인트를 사용할 때 흔히 발생합니다.

**해결 방법:**

1. Telegraf 설정에서 Telegraf 출력 플러그인을 `influxdb_v2`에서 `influxdb`(v1)로 전환합니다.
1. 엔드포인트 URL과 자격 증명이 Grafana Cloud InfluxDB 설정 페이지에 표시된 것과 일치하는지 확인합니다.
1. 변경한 후 Telegraf를 재시작합니다.

### 빈 쿼리 결과

**원인:** 쿼리가 데이터를 반환하지 않습니다.

**해결 방법:**

1. 시간 범위에 데이터베이스의 데이터가 포함되어 있는지 확인합니다.
1. 측정값(measurement)과 필드 이름이 올바른지 확인합니다. SQL의 경우 InfluxDB 3.x의 테이블 이름은 대소문자를 구분합니다.
1. InfluxDB UI나 CLI에서 쿼리를 직접 테스트합니다.
1. 필터가 모든 데이터를 제외하고 있지 않은지 확인합니다.
1. SQL의 경우 쿼리가 대시보드 시간 범위를 사용하도록 `$__timeFilter(time)` 매크로가 포함되어 있는지 확인합니다.
1. InfluxQL의 경우 보존 정책에 선택한 시간 범위의 데이터가 포함되어 있는지 확인합니다.

### 문자열로 저장된 숫자 값으로 인해 빈 패널이 표시됨

**증상:**

- 쿼리가 결과를 반환하는데도 시계열 패널에 데이터가 표시되지 않음
- 값이 테이블 뷰에는 나타나지만 그래프로 표시할 수 없음

**원인:** InfluxDB는 필드가 처음 기록될 때 필드의 데이터 유형을 설정합니다. 숫자 값이 문자열로 기록되면(예: 라인 프로토콜에서 따옴표로 묶인 경우) InfluxDB는 이를 문자열로 반환하고 Grafana는 그래프로 표시할 수 없습니다. 이는 Grafana가 아니라 InfluxDB의 데이터 문제입니다.

**해결 방법:**

1. 임시 해결 방법으로 패널에 [Convert field type](../../../visualizations/panels-visualizations/query-transform-data/transform-data/index.md#convert-field-type) 변환을 추가하고 필드를 **Number**로 변환합니다.
1. 근본 원인을 해결하려면 쓰기 시점에 데이터 유형을 바로잡습니다. InfluxDB는 기존 필드의 유형을 변경할 수 없으므로 새 필드나 측정값(measurement)에 데이터를 써야 할 수 있습니다.
1. 이전 Grafana 버전에서는 **Convert field type** 변환이 null 값을 0으로 변환했습니다. 현재 버전은 null 값을 유지합니다. 변환 후 null이 0으로 표시되면 Grafana를 업그레이드합니다.

### 보기 모드와 편집 모드에서 패널 값이 다름

**원인:** Grafana는 시간 범위와 패널 너비를 기반으로 하는 최대 데이터 포인트 수에서 쿼리 간격(`$__interval`)을 계산합니다. 편집 모드에서 렌더링된 패널은 대시보드 뷰와 너비가 다르므로, `time($__interval)`로 그룹화하는 쿼리는 서로 다른 버킷 크기로 집계되어 다른 값을 표시할 수 있습니다. 두 결과 모두 올바릅니다. 서로 다른 해상도로 집계되었을 뿐입니다.

**해결 방법:**

1. 값을 일관되게 하려면 패널의 쿼리 옵션에서 고정된 **Min interval** 또는 **Max data points** 값을 설정합니다.
1. 또는 쿼리에서 `GROUP BY time($__interval)` 대신 `GROUP BY time(1m)`처럼 명시적인 간격을 사용합니다.

### 범례나 툴팁 색상이 시리즈와 일치하지 않음

**원인:** 쿼리가 같은 이름의 시리즈를 여러 개 반환합니다. 이는 쿼리가 시리즈를 구분하는 태그로 그룹화하지 않거나 별칭이 구분 정보를 숨길 때 흔히 발생합니다. Grafana는 시리즈 이름을 기준으로 색상과 툴팁 값을 할당하므로, 이름이 중복되면 범례와 호버 툴팁에 일치하지 않는 색상이나 값이 표시됩니다.

**해결 방법:**

1. `GROUP BY "hostname"`처럼 각 시리즈를 고유하게 만드는 태그로 그룹화합니다.
1. 각 시리즈가 고유한 표시 이름을 갖도록 **ALIAS** 필드에 `$tag_hostname` 같은 별칭 패턴을 사용합니다. 자세한 내용은 [별칭 패턴](../query-editor/index.md#alias-patterns)을 참고하세요.
1. 패널 검사기를 사용하여 반환된 각 시리즈의 이름이 서로 다른지 확인합니다.

### 느린 쿼리 성능

**원인:** 쿼리를 실행하는 데 시간이 오래 걸립니다.

**해결 방법:**

1. 쿼리의 시간 범위를 줄입니다.
1. 더 구체적인 필터를 추가하여 스캔하는 데이터를 제한합니다.
1. **Min time interval** 설정을 늘려 데이터 포인트의 수를 줄입니다.
1. InfluxDB 서버 성능과 리소스 사용률을 확인합니다.
1. SQL의 경우 `$__dateBin(time)`을 집계 함수와 함께 사용하여 데이터를 다운샘플링합니다. `WHERE` 절을 추가하여 쿼리 범위를 좁힙니다.
1. Flux의 경우 시각화하기 전에 `aggregateWindow()`를 사용하여 데이터를 다운샘플링합니다.
1. 연속 쿼리나 태스크를 사용하여 데이터를 미리 집계하는 것을 고려합니다.

### InfluxDB가 Grafana로부터 대량의 쿼리를 받음

**증상:**

- InfluxDB 서버에 예상치 못한 쿼리 부하가 발생함
- 트래픽이 Grafana에서 발생하는지 확실하지 않음

**원인:** 대시보드가 새로 고쳐질 때마다 대시보드의 모든 패널이 InfluxDB로 쿼리를 보냅니다. 쿼리양은 패널 수, 패널당 쿼리 수, 새로 고침 간격, 동시에 대시보드를 보는 사람 수에 따라 증가합니다. 예를 들어 패널이 20개이고 10초마다 새로 고쳐지는 대시보드는 보는 사람 한 명당 분당 최소 120개의 쿼리를 생성합니다.

**해결 방법:**

1. 대시보드 새로 고침 간격을 늘리거나 필요하지 않은 곳에서는 자동 새로 고침을 끕니다.
1. 대시보드당 패널과 쿼리 수를 줄입니다.
1. 각 쿼리의 해상도를 낮추도록 **Min time interval** 설정을 늘립니다.
1. Grafana Enterprise와 Grafana Cloud에서는 [쿼리 캐싱](../../../administration/data-source-management/index.md#query-and-resource-caching)을 활성화하여 캐시 구간 내의 동일한 쿼리가 InfluxDB에 도달하지 않고 캐시에서 제공되도록 합니다.
1. 트래픽이 Grafana Cloud 인스턴스에서 발생하는지 확인하려면 소스 IP 주소를 [Grafana Cloud 허용 목록](https://grafana.com/docs/grafana-cloud/platform/security-and-account-management/security-and-access/allow-list/)과 비교합니다.

### 데이터가 지연되거나 최근 포인트가 누락됨

**원인:** 시각화에 가장 최근 데이터가 표시되지 않습니다.

**해결 방법:**

1. 대시보드 시간 범위와 새로 고침 설정을 확인합니다.
1. **Min time interval**이 너무 높게 설정되어 있지 않은지 확인합니다.
1. InfluxDB가 데이터 쓰기를 완료했는지 확인합니다.
1. Grafana와 InfluxDB 사이에 시계 동기화 문제가 있는지 확인합니다.

## 디버그 로깅 활성화하기

!!! caution

    13.1.0 이전 버전의 InfluxDB 플러그인은 기본 로그 수준에서 API 토큰을 Grafana 서버 로그에 일반 텍스트로 기록할 수 있었습니다. 로그로 문제를 해결하기 전에 플러그인 버전 13.1.0 이상으로 업그레이드하세요. 로그 파일을 민감한 정보로 취급하고 노출되었을 수 있는 토큰은 모두 교체하세요.

문제 해결을 위한 자세한 오류 정보를 캡처하려면 다음과 같이 합니다.

1. 설정 파일에서 Grafana 로그 수준을 `debug`로 설정합니다.

    ```ini
    [log]
    level = debug
    ```

1. `/var/log/grafana/grafana.log`(또는 설정된 로그 위치)에서 로그를 검토하세요.
1. 요청과 응답 세부 정보가 포함된 InfluxDB 관련 항목을 찾습니다.
1. 문제를 해결한 후 과도한 로그양을 피하도록 로그 수준을 `info`로 되돌립니다.

## 추가 도움 받기

이 가이드의 해결 방법을 시도했는데도 여전히 문제가 발생하면 다음을 수행합니다.

1. API 관련 안내는 [InfluxDB 문서](https://docs.influxdata.com/)를 확인합니다.
1. [Grafana 커뮤니티 포럼](https://community.grafana.com/)에서 비슷한 문제를 검토합니다.
1. [GitHub의 InfluxDB 데이터 소스 이슈](https://github.com/grafana/grafana-influxdb-datasource/issues)에서 알려진 버그를 검토합니다.
1. Enterprise, Cloud Pro, Cloud Contracted 사용자이면 Grafana 지원팀에 문의합니다.
1. 문제를 보고할 때는 다음을 포함합니다.
    - Grafana 버전
    - **Administration > Plugins** 페이지에서 확인할 수 있는 InfluxDB 데이터 소스 플러그인 버전
    - InfluxDB 버전 및 제품(OSS, Cloud, Enterprise)
    - 쿼리 언어(Flux, InfluxQL, SQL)
    - 오류 메시지(민감한 정보는 가리기)
    - 재현 단계
    - 데이터 소스 설정, HTTP 메서드, TLS 설정 같은 관련 설정(토큰, 비밀번호, 기타 자격 증명은 가림)
