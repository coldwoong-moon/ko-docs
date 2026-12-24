<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/mssql/troubleshooting/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Microsoft SQL Server 데이터 소스 문제 해결하기

이 문서에서는 Grafana에서 Microsoft SQL Server(MSSQL) 데이터 소스를 설정하거나 사용할 때 발생할 수 있는 일반적인 문제의 해결 방법을 제공합니다.

## 설정 오류

이러한 오류는 Grafana에서 데이터 소스 설정을 구성하거나 접근할 때 발생합니다.

### 설정 양식이 표시되지 않음

**증상:** 데이터 소스 설정 페이지에 설정 필드 없이 **Delete**와 **Back** 버튼만 표시됩니다.

**원인:** 로그인한 사용자에게 데이터 소스를 설정할 권한이 충분하지 않습니다. `Organization administrator` 역할(또는 `datasources:write` 권한이 있는 사용자 지정 RBAC 역할)이 있는 사용자만 데이터 소스 설정 양식에 접근할 수 있습니다.

**해결 방법:**

1. 조직 관리자에게 `Organization administrator` 역할을 부여하거나 데이터 소스 쓰기 권한이 있는 사용자 지정 RBAC 역할을 할당해 달라고 요청합니다.
1. 또는 관리자에게 대신 데이터 소스를 설정해 달라고 요청하거나 [프로비저닝](../../../administration/provisioning/index.md)을 사용하여 YAML에 데이터 소스를 정의합니다.

## 연결 오류

이러한 오류는 Grafana가 Microsoft SQL Server에 대한 연결을 설정하거나 유지할 수 없을 때 발생합니다.

### 서버에 연결할 수 없음

**오류 메시지:** `Unable to open tcp connection` 또는 `dial tcp: connection refused`

**원인:** Grafana가 SQL Server에 네트워크 연결을 설정할 수 없습니다.

**해결 방법:**

1. SQL Server가 실행 중이고 접근할 수 있는지 확인합니다.
1. 데이터 소스 설정에서 호스트와 포트가 올바른지 확인합니다. 기본 SQL Server 포트는 `1433`입니다.
1. Grafana와 SQL Server 간의 연결을 차단하는 방화벽 규칙이 없는지 확인합니다.
1. SQL Server가 원격 연결을 허용하도록 설정되어 있는지 확인합니다.
1. Grafana Cloud의 경우 SQL Server 인스턴스에 공개적으로 접근할 수 없다면 [Private data source connect](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/)를 설정했는지 확인합니다.

### 연결 타임아웃

**오류 메시지:** "Connection timed out" 또는 "I/O timeout"

**원인:** 응답을 받기 전에 SQL Server 연결이 타임아웃되었습니다.

**해결 방법:**

1. Grafana와 SQL Server 간의 네트워크 지연 시간을 확인합니다.
1. SQL Server에 과부하가 걸리거나 성능 문제가 발생하지 않았는지 확인합니다.
1. 데이터 소스 설정의 **Additional settings** 아래에서 **Connection timeout** 설정을 늘립니다.
1. 네트워크 장치(로드 밸런서, 프록시)가 연결을 타임아웃시키는지 확인합니다.

### 암호화 관련 연결 실패

**오류 메시지:** "TLS handshake failed" 또는 "certificate verify failed"

**원인:** Grafana의 암호화 설정이 SQL Server가 지원하거나 요구하는 것과 일치하지 않습니다.

**해결 방법:**

1. 이전 버전의 SQL Server(2008, 2008R2)의 경우 데이터 소스 설정에서 **Encrypt** 옵션을 **Disable** 또는 **False**로 설정합니다.
1. Encrypt가 **True**이면 SQL Server에 유효한 TLS 인증서가 있는지 확인합니다.
1. Grafana 서버가 인증서를 신뢰하는지 확인합니다(시스템 CA 번들에 있거나 **TLS/SSL Root Certificate**에 지정되어 있어야 함).
1. 인증서의 호스트 이름이 설정된 **Host** 값과 일치하지 않으면(예: 로드 밸런서나 PDC를 사용하는 경우) **Hostname in server certificate**를 인증서의 CN 또는 SAN과 일치하도록 설정합니다.
1. 테스트를 위한 임시 우회 방법으로 **Skip TLS Verify**를 활성화합니다(프로덕션에는 권장하지 않음).
1. 최적의 호환성을 위해 SQL Server 버전에 사용 가능한 최신 서비스 팩을 사용하고 있는지 확인합니다.

### FIPS가 활성화된 Grafana의 TLS 핸드셰이크 실패

**오류 메시지:** "TLS handshake failed" 또는 "no cipher suite supported by both client and server"

**원인:** BoringCrypto를 사용하는 Grafana 빌드(FIPS 준수 빌드)는 FIPS 140-3 암호 요구 사항을 강제합니다. 이전 암호 스위트(TLS 1.0, RC4 또는 3DES)만 지원하는 SQL Server 인스턴스는 이러한 빌드와 호환되지 않습니다.

**해결 방법:**

1. FIPS 승인 암호 스위트(AES 기반)와 함께 TLS 1.2를 지원하도록 SQL Server 인스턴스를 업그레이드합니다.
1. SQL Server 호스트의 Windows 레지스트리나 SQL Server 네트워크 구성에서 TLS 1.2가 활성화되어 있는지 확인합니다.
1. SQL Server를 업그레이드할 수 없으면 FIPS가 아닌 Grafana 빌드를 사용합니다.
1. SQL Server 오류 로그에서 "TLS handshake" 항목을 확인하여 SQL Server가 지원하는 TLS 버전을 확인합니다.

### PDC를 통한 TLS 인증서 오류

**오류 메시지:** Private data source connect를 통해 연결할 때 "certificate verify failed" 또는 "x509: certificate signed by unknown authority"

**원인:** SQL Server의 TLS 인증서는 Grafana Cloud가 아니라 PDC 에이전트의 관점에서 검증할 수 있어야 합니다. SQL Server가 비공개 CA 인증서를 사용하면 PDC 에이전트 호스트가 해당 CA를 신뢰해야 합니다.

**해결 방법:**

1. PDC 에이전트 호스트의 시스템 신뢰 저장소에 비공개 CA 인증서를 설치합니다.
1. 또는 데이터 소스의 **TLS/SSL Root Certificate** 필드에 CA 인증서 경로를 지정합니다(이 경로는 Grafana Cloud가 아니라 PDC 에이전트에서 접근할 수 있어야 함).
1. 인증서의 호스트 이름이 PDC 에이전트에 보이는 것과 일치하지 않으면 **Hostname in server certificate**를 올바른 값으로 설정합니다.
1. PDC 에이전트 호스트에서 인증서가 유효한지(만료되지 않았는지) 확인합니다: `openssl s_client -connect <SQL_SERVER_HOST>:1433 -starttls mssql`.

### 명명된 인스턴스 연결 문제

**오류 메시지:** "Cannot connect to named instance" 또는 인스턴스 이름을 사용할 때 연결이 실패함

**원인:** Grafana가 SQL Server 명명된 인스턴스를 확인할 수 없습니다.

**해결 방법:**

1. **Host** 필드에 `hostname\instancename` 또는 `hostname\instancename,port` 형식을 사용합니다.
1. SQL Server 머신에서 SQL Server Browser 서비스가 실행 중인지 확인합니다.
1. Browser 서비스를 사용할 수 없으면 포트 번호를 직접 지정합니다: `hostname,port`.
1. SQL Server Browser 서비스를 사용하는 경우 UDP 포트 1434가 열려 있는지 확인합니다.

## Private data source connect(PDC) 오류

이러한 오류는 온프레미스나 프라이빗 네트워크의 SQL Server에 도달하기 위해 Private data source connect와 함께 Grafana Cloud를 사용할 때 발생합니다.

### PDC를 통해 연결할 때의 "No such host"

**Error message:** `dial tcp: lookup sqlserver.internal.example.com: no such host`

**원인:** PDC 에이전트가 자신의 네트워크에서 SQL Server 호스트 이름을 확인할 수 없습니다. 이는 일반적으로 다음과 같은 경우에 발생합니다.

- 데이터 소스 설정의 호스트 이름이 프라이빗 네트워크 내부에서 확인되지 않는 공용 DNS 이름입니다.
- PDC 에이전트 호스트가 내부 DNS 서버에 접근할 수 없습니다.
- 클러스터나 가용성 그룹 수신기의 DNS 항목이 잘못 설정되어 있습니다.

**해결 방법:**

1. 데이터 소스 **Host** 필드에 PDC 에이전트의 네트워크에서 확인할 수 있는 호스트 이름을 사용합니다(예: 공용 DNS 이름이 아닌 내부 FQDN 또는 IP 주소).
1. PDC 에이전트 호스트가 호스트 이름을 확인할 수 있는지 점검합니다. 에이전트 머신에서 `nslookup <SQL_SERVER_HOST>`를 실행하세요.
1. 클러스터나 가용성 그룹 수신기를 사용하는 경우 수신기 DNS 레코드가 존재하고 에이전트의 네트워크에서 올바른 IP로 확인되는지 점검합니다.
1. PDC 에이전트 호스트에 올바른 DNS 서버가 설정되어 있는지 확인합니다.

### 유지 관리나 IP 변경 후 PDC 연결이 끊어짐

**원인:** 인프라 유지 관리 후 PDC SSH 터널 엔드포인트 IP가 변경되어 설정된 연결이 끊어졌습니다.

**해결 방법:**

1. PDC 에이전트 서비스를 다시 시작하여 업데이트된 엔드포인트로 SSH 터널을 다시 설정합니다.
1. Grafana Cloud 스택의 **Connections** > **Private data source connect**에서 PDC 에이전트 상태가 정상 연결로 표시되는지 확인합니다.
1. 네트워크에서 아웃바운드 트래픽에 IP 기반 방화벽 규칙을 사용하는 경우 허용 목록을 업데이트합니다. PDC 엔드포인트 IP 주소는 유지 관리 기간 동안 변경될 수 있습니다.
1. 향후 중단을 피하려면 가능한 경우 IP 기반 규칙 대신 DNS 기반 허용 목록을 사용하는 것을 고려합니다.

### PDC가 활성화된 상태에서 자격 증명이 유지되지 않음

**원인:** 알려진 문제로 인해 PDC가 활성화되면 데이터 소스 사용자 이름이 유지되지 않을 수 있습니다.

**해결 방법:**

1. PDC를 활성화한 후 먼저 데이터 소스 설정을 저장한 다음, 사용자 이름과 비밀번호를 다시 입력하고 다시 저장합니다.
1. **Save & test**를 클릭하여 자격 증명이 저장되고 연결이 성공하는지 확인합니다.
1. 문제가 계속되면 PDC를 비활성화하고, 자격 증명을 저장한 다음, PDC를 다시 활성화해 봅니다.

### Grafana Cloud에서 프라이빗 SQL Server에 연결할 수 없음

**원인:** PDC를 설정하지 않고 Grafana Cloud에서 온프레미스나 프라이빗 네트워크의 SQL Server에 연결하려고 시도했습니다.

**해결 방법:**

1. 공개적으로 접근할 수 없는 SQL Server의 경우 Grafana Cloud에는 [Private data source connect(PDC)](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/)가 필요합니다.
1. Grafana Cloud 데이터 소스 연결은 고정 IP 주소를 사용하지 않으므로 방화벽 허용 목록만으로는 작동하지 않습니다.
1. 포트 1433에서 SQL Server에 도달할 수 있는 프라이빗 네트워크의 호스트에 PDC 에이전트를 설치하고 설정합니다.
1. PDC 에이전트 호스트가 포트 22에서 Grafana Cloud PDC 엔드포인트로의 아웃바운드 연결을 허용하는지 확인합니다.

설정 지침은 [Grafana Cloud에서 온프레미스 SQL Server에 연결하기](../configure/index.md#connect-to-on-premises-sql-server-from-grafana-cloud)를 참고하세요.

## 인증 오류

이러한 오류는 인증 자격 증명이나 권한에 문제가 있을 때 발생합니다.

### 사용자 로그인 실패

**오류 메시지:** "Login failed for user 'username'" 또는 "Authentication failed"

**원인:** 인증 자격 증명이 유효하지 않거나 사용자에게 데이터베이스에 접근할 권한이 없습니다.

**해결 방법:**

1. 사용자 이름과 비밀번호가 올바른지 확인합니다.
1. 사용자가 SQL Server에 존재하고 활성화되어 있는지 확인합니다.
1. 사용자가 지정한 데이터베이스에 접근할 수 있는지 확인합니다.
1. Windows 인증의 경우 자격 증명이 올바른 형식(`DOMAIN\User`)인지 확인합니다.
1. SQL Server 인증 모드가 사용 중인 로그인 유형(SQL Server 인증, Windows 인증 또는 혼합 모드)을 허용하는지 확인합니다.

### 사용자 '' 로그인 실패(빈 사용자 이름)

**오류 메시지:** "Login failed for user ''". Grafana가 SQL Server에 연결할 때 저장된 사용자 이름이 비어 있는 것으로 나타납니다.

**원인:** 특정 Grafana 릴리스 채널의 알려진 문제로 인해 SQL Server 인증 사용자 이름이 UI에는 저장된 것으로 나타나지만 연결 중에 서버로 빈 문자열이 전송되었습니다. 이 문제는 "fast" 릴리스 채널에서 확인되었습니다.

**해결 방법:**

1. "fast" 릴리스 채널을 사용 중이고 이 문제가 발생하면 "steady" 릴리스 채널로 전환합니다.
1. 업그레이드하거나 채널을 전환한 후 데이터 소스 설정을 열고, 사용자 이름과 비밀번호를 다시 입력하고, **Save & test**를 클릭하여 자격 증명이 올바르게 저장되었는지 확인합니다.
1. 다시 저장한 후에도 문제가 계속되면 브라우저 캐시를 지우고 다시 시도합니다.

### 비밀번호에 특수 문자가 포함되면 연결이 실패함

**오류 메시지:** 자격 증명에 세미콜론(`;`)이나 닫는 중괄호(`}`)가 포함된 경우 "Login failed for user" 또는 "Connection string parse error"

**원인:** v13.0 이전 Grafana 버전에서는 사용자 이름이나 비밀번호의 세미콜론과 닫는 중괄호가 MSSQL 연결 문자열에서 올바르게 이스케이프되지 않아 인증이 실패했습니다.

**해결 방법:**

1. 이러한 특수 문자를 올바르게 처리하는 Grafana v13.0 이상으로 업그레이드합니다.
1. 업그레이드할 수 없으면 `;`와 `}` 문자를 사용하지 않도록 SQL Server 비밀번호를 변경합니다.

### 데이터베이스 접근 거부됨

**오류 메시지:** `Cannot open database 'dbname' requested by the login`

**원인:** 인증된 사용자에게 지정한 데이터베이스에 접근할 권한이 없습니다.

**해결 방법:**

1. 데이터 소스 설정에서 데이터베이스 이름이 올바른지 확인합니다.
1. 사용자가 적절한 권한으로 데이터베이스에 매핑되어 있는지 확인합니다.
1. 필요한 테이블에 최소한 `SELECT` 권한을 부여합니다.

    ```sql
    USE [your_database]
    GRANT SELECT ON dbo.YourTable TO [your_user]
    ```

1. 사용자에게 public 역할에서 비롯된 충돌하는 권한이 없는지 확인합니다.

### Windows 인증(Kerberos) 문제

**오류 메시지:** "Kerberos authentication failed" 또는 "Cannot initialize Kerberos"

**원인:** Kerberos 설정이 올바르지 않거나 완전하지 않습니다.

**해결 방법:**

1. 데이터 소스 설정에서 Kerberos 설정 파일(`krb5.conf`) 경로가 올바른지 확인합니다. 기본 경로는 `/etc/krb5.conf`입니다.
1. keytab 인증의 경우 keytab 파일이 존재하고 Grafana 서비스 계정이 읽을 수 있는지 확인합니다.
1. Kerberos 설정에서 영역(realm)과 KDC 설정이 올바른지 확인합니다.
1. DNS가 KDC 서버를 올바르게 확인하는지 점검합니다.
1. SQL Server 인스턴스에 대해 서비스 주체 이름(SPN)이 등록되어 있는지 확인합니다.

!!! note

    Kerberos 인증은 Grafana Cloud에서 지원되지 않습니다. 대신 SQL Server 인증이나 Azure Entra ID를 사용하세요.

### 가용성 그룹 수신기에서의 `KDC_ERR_C_PRINCIPAL_UNKNOWN`

**오류 메시지:** SQL Server 가용성 그룹 수신기를 통해 연결할 때 "KDC_ERR_C_PRINCIPAL_UNKNOWN"

**원인:** SQL Server 인스턴스에 등록된 SPN이 가용성 그룹 수신기의 DNS 이름과 일치하지 않습니다. Kerberos 인증에는 클라이언트가 연결하는 호스트 이름과 일치하는 SPN이 필요합니다.

**해결 방법:**

1. 가용성 그룹 수신기 DNS 이름에 대한 SPN을 등록합니다.

    ```text
    setspn -S MSSQLSvc/<LISTENER_FQDN>:1433 <DOMAIN>\<SERVICE_ACCOUNT>
    setspn -S MSSQLSvc/<LISTENER_FQDN> <DOMAIN>\<SERVICE_ACCOUNT>
    ```

1. SPN이 올바르게 등록되었는지 확인합니다: `setspn -L <DOMAIN>\<SERVICE_ACCOUNT>`.
1. `krb5.conf`에 수신기 도메인에 대한 올바른 영역 매핑이 포함되어 있는지 확인합니다.
1. 여러 영역을 사용하는 경우 `krb5.conf`에 영역 간 신뢰 항목을 추가합니다.

### Windows 인증의 신뢰할 수 없는 도메인 오류

**오류 메시지:** "The login is from an untrusted domain and cannot be used with Windows authentication"

**원인:** SQL Server의 도메인이 Grafana 서버의 도메인을 신뢰하지 않거나, Kerberos 영역 설정이 도메인 간에 올바르게 매핑되지 않습니다.

**해결 방법:**

1. Grafana 서버의 도메인과 SQL Server의 도메인 사이에 신뢰 관계가 있는지 확인합니다.
1. `krb5.conf`에 두 도메인에 대한 영역 매핑이 모두 포함되어 있는지 확인합니다.

    ```ini
    [realms]
    DOMAIN_A.COM = {
      kdc = kdc1.domain_a.com
    }
    DOMAIN_B.COM = {
      kdc = kdc1.domain_b.com
    }

    [domain_realm]
    .domain_a.com = DOMAIN_A.COM
    .domain_b.com = DOMAIN_B.COM
    ```

1. 도메인 간 접근이 필요한 경우 SQL Server 서비스 계정에 위임 권한이 있는지 확인합니다.
1. 대안으로 도메인 신뢰가 필요하지 않은 SQL Server 인증이나 Azure Entra ID(App Registration)를 사용합니다.

### Azure Entra ID 인증 오류

**오류 메시지:** "AADSTS error codes" 또는 "Azure AD authentication failed"

**원인:** Azure Entra ID(이전의 Azure AD) 인증이 잘못 설정되어 있습니다.

**해결 방법:**

1. **App Registration** 인증의 경우:
    - 테넌트 ID, 클라이언트 ID, 클라이언트 시크릿이 올바른지 확인합니다.
    - 앱 등록이 Azure SQL 데이터베이스에 사용자로 추가되었는지 확인합니다.
    - 클라이언트 시크릿이 만료되지 않았는지 확인합니다.

1. **Managed Identity** 인증의 경우:
    - Grafana 서버 설정에 `managed_identity_enabled = true`가 설정되어 있는지 확인합니다.
    - 관리 ID가 Azure SQL 데이터베이스에 추가되었는지 확인합니다.
    - Grafana를 호스팅하는 Azure 리소스에 관리 ID가 활성화되어 있는지 확인합니다.

1. **Current User** 인증의 경우:
    - Grafana 서버 설정에 `user_identity_enabled = true`가 설정되어 있는지 확인합니다.
    - 앱 등록이 액세스 토큰과 ID 토큰을 모두 발급하도록 설정되어 있는지 확인합니다.
    - 필요한 API 권한이 설정되어 있는지 확인합니다(Azure SQL의 경우 `user_impersonation`).

자세한 Azure 인증 설정은 [Microsoft SQL Server 데이터 소스 설정하기](../configure/index.md)를 참고하세요.

## 쿼리 오류

이러한 오류는 쿼리 구문이나 설정에 문제가 있을 때 발생합니다.

### 시간 열을 찾을 수 없거나 유효하지 않음

**오류 메시지:** "Could not find time column" 또는 시계열 시각화에 데이터가 표시되지 않음

**원인:** 쿼리가 시계열 시각화에 맞는 형식의 `time` 열을 반환하지 않습니다.

**해결 방법:**

1. **Time series** 형식을 사용할 때 쿼리에 `time`이라는 이름의 열이 포함되어 있는지 확인합니다.
1. `$__time()` 매크로를 사용하여 날짜 열의 이름을 바꿉니다: `$__time(your_date_column)`.
1. 시간 열이 유효한 SQL 날짜/시간 유형(`datetime`, `datetime2`, `date`)이거나 Unix epoch 값을 포함하는지 확인합니다.
1. `ORDER BY`를 사용하여 결과 집합이 시간 열로 정렬되어 있는지 확인합니다.

### 매크로 확장 오류

**오류 메시지:** "Error parsing query" 또는 쿼리에 매크로가 확장되지 않은 채로 나타남

**원인:** Grafana 매크로가 잘못 사용되고 있습니다.

**해결 방법:**

1. 매크로 구문을 확인합니다. `$_timeFilter(column)`이 아니라 `$__timeFilter(column)`을 사용합니다.
1. 매크로는 저장 프로시저 안에서 작동하지 않습니다. 대신 명시적인 날짜 매개변수를 사용하세요.
1. 매크로에 전달된 열 이름이 테이블에 존재하는지 확인합니다.
1. 쿼리를 실행한 후 **Generated SQL**을 클릭하여 확장된 쿼리를 보고 매크로 확장을 디버깅합니다.

### 시간대 및 시간 이동 문제

**원인:** 시계열 데이터가 이동되어 보이거나 예상 시간과 맞지 않습니다.

**해결 방법:**

1. 시간대 문제를 피하려면 데이터베이스에 타임스탬프를 UTC로 저장합니다.
1. 시간 매크로(`$__time`, `$__timeFilter` 등)는 항상 UTC 값으로 확장됩니다.
1. 타임스탬프가 현지 시간으로 저장되어 있으면 쿼리에서 UTC로 변환합니다.

    ```sql
    SELECT
      your_datetime_column AT TIME ZONE 'Your Local Timezone' AT TIME ZONE 'UTC' AS time,
      value
    FROM your_table
    ```

1. 시간 매크로에 시간대 매개변수를 전달하지 않습니다. 지원되지 않습니다.

### 쿼리가 너무 많은 행을 반환함

**오류 메시지:** "Result set too large" 또는 브라우저가 응답하지 않음

**원인:** 쿼리가 효율적으로 처리할 수 있는 것보다 많은 데이터를 반환합니다.

**해결 방법:**

1. `$__timeFilter(column)`을 사용하여 시간 필터를 추가해 데이터를 대시보드 시간 범위로 제한합니다.
1. 원시 행을 반환하는 대신 `GROUP BY`와 함께 집계(`AVG`, `SUM`, `COUNT`)를 사용합니다.
1. `TOP` 절을 추가하여 결과를 제한합니다: `SELECT TOP 1000 ...`.
1. `$__timeGroup()` 매크로를 사용하여 데이터를 시간 간격으로 집계합니다.

### 저장 프로시저가 데이터를 반환하지 않음

**원인:** 저장 프로시저 출력이 올바르게 캡처되지 않습니다.

**해결 방법:**

1. 저장 프로시저가 변수 할당만이 아니라 `SELECT` 문을 사용하는지 확인합니다.
1. `SET NOCOUNT ON`이 있으면 제거하거나 그 뒤에 `SELECT` 문이 오는지 확인합니다.
1. 저장 프로시저 매개변수가 올바르게 전달되는지 확인합니다.
1. SQL Server Management Studio에서 같은 매개변수로 저장 프로시저를 직접 테스트합니다.

저장 프로시저 사용에 대한 자세한 내용은 [쿼리 편집기 문서](../query-editor/index.md)를 참고하세요.

## 성능 문제

이러한 문제는 느린 쿼리나 높은 리소스 사용량과 관련이 있습니다.

### 느린 쿼리 실행

**원인:** 쿼리를 실행하는 데 시간이 오래 걸립니다.

**해결 방법:**

1. 대시보드 시간 범위를 줄여 데이터 양을 제한합니다.
1. `WHERE` 절과 시간 필터에 사용되는 열에 인덱스를 추가합니다.
1. 개별 행을 반환하는 대신 집계를 사용합니다.
1. **Min time interval** 설정을 늘려 데이터 포인트의 수를 줄입니다.
1. SQL Server Management Studio에서 쿼리 실행 계획을 검토하여 병목을 식별합니다.

### 연결 풀 고갈

**오류 메시지:** "Too many connections", "Connection pool exhausted" 또는 "failed to connect to server"

**원인:** 데이터베이스에 대한 동시 연결이 너무 많습니다. 경보 평가와 대시보드 쿼리가 같은 풀의 연결을 두고 경쟁하므로, 일반적으로 대시보드는 계속 작동하면서 경보가 간헐적으로 실패하는 형태로 나타납니다.

**해결 방법:**

1. 데이터 소스 설정에서 **Max open** 연결 제한을 늘립니다. `50`에서 `100` 사이의 값이면 대시보드와 경보가 동시에 실행되는 대부분의 배포를 처리할 수 있습니다.
1. **Auto max idle**을 활성화하여 유휴 연결을 자동으로 관리합니다.
1. 오래된 연결이 재활용되도록 **Max lifetime**을 `14400`(4시간)으로 설정합니다.
1. 같은 데이터 소스를 동시에 쿼리하는 패널 수를 줄이거나, 무거운 대시보드를 여러 페이지로 나눕니다.
1. 연결을 열어 둔 채로 유지하고 있을 수 있는 장기 실행 쿼리를 확인합니다(SQL Server의 `sys.dm_exec_sessions` 검토).
1. 경보가 간헐적으로 실패하지만 대시보드는 작동한다면 이는 동시 부하에서 풀이 고갈되었다는 강력한 신호입니다.

### 읽기 전용 복제본에서 대시보드 로드가 느림

**증상:** 대시보드를 처음 로드하는 데 5~6분이 걸리거나 쿼리가 예상보다 훨씬 느립니다.

**원인:** 데이터 소스의 **Host** 필드에 `ApplicationIntent=ReadOnly`가 설정되어 모든 쿼리가 읽기 전용 보조 복제본으로 라우팅됩니다. 복제본의 크기가 부족하거나, 인덱스가 부족하거나, 복제 지연이 발생하면 쿼리가 주 인스턴스에서보다 훨씬 느리게 실행됩니다.

**해결 방법:**

1. Host 필드에서 `ApplicationIntent=ReadOnly`를 제거하여 쿼리를 다시 주 인스턴스로 라우팅합니다.
1. 읽기 전용 복제본을 사용해야 하는 경우 주 인스턴스와 같은 인덱스와 리소스를 갖추었는지 확인합니다.
1. 느린 기간 동안 복제본의 복제 지연과 리소스 사용률(CPU, I/O)을 확인합니다.
1. 복제본 쿼리용으로 별도의 데이터 소스를 만들고 짧은 지연 시간이 필요하지 않은 특정 대시보드에만 사용하는 것을 고려합니다.

## 경보 오류

이러한 오류는 Grafana Alerting에서 Microsoft SQL Server 쿼리를 사용할 때 발생합니다.

### 대시보드는 작동하지만 경보가 간헐적으로 실패함

**원인:** 연결 풀 고갈입니다. 경보 평가와 대시보드 쿼리는 같은 연결 풀을 공유합니다. 동시 부하가 있으면 경보 평가가 사용 가능한 연결을 기다리다가 타임아웃될 수 있습니다.

**해결 방법:**

위의 성능 문제 절에 있는 [연결 풀 고갈](#connection-pool-exhaustion)을 참고하세요.

### 경보 쿼리가 데이터를 반환하지 않음

**원인:** 경보 쿼리에는 대시보드 쿼리와 다른 요구 사항이 있습니다.

**해결 방법:**

1. 쿼리 형식이 **Time series**로 설정되어 있는지 확인합니다(Table 형식은 경보에서 지원되지 않음).
1. 쿼리에서 템플릿 변수를 사용하지 않는지 확인합니다(경보 쿼리는 대시보드 변수를 해석할 수 없음).
1. 쿼리가 경보 평가 시간 범위 내의 데이터를 반환하는지 확인합니다.
1. Explore에서 고정된 시간 범위로 쿼리를 테스트하여 결과를 반환하는지 확인합니다.

자세한 내용은 [Microsoft SQL Server 경보](../alerting/index.md)를 참고하세요.

## 템플릿 변수 오류

이러한 오류는 쿼리에서 템플릿 변수를 사용할 때 발생합니다.

### 템플릿 변수 쿼리가 실패함

**원인:** 변수 쿼리가 예기치 않은 결과나 오류를 반환합니다.

**해결 방법:**

1. 변수 쿼리 구문이 단일 열을 반환하는 유효한 SQL인지 확인합니다.
1. 데이터 소스 연결이 작동하는지 확인합니다.
1. 사용자에게 변수 쿼리에서 참조하는 테이블에 접근할 권한이 있는지 확인합니다.
1. 변수 쿼리로 사용하기 전에 쿼리 편집기에서 쿼리를 테스트합니다.

### 이중 따옴표로 인해 다중 값 변수가 있는 쿼리가 깨짐

**원인:** Grafana v11.3부터 `IN`과 함께 사용되는 다중 값 변수에는 자동으로 따옴표가 붙습니다. 변수를 수동으로 따옴표로 감싼 경우(예: `WHERE col IN ('${var}')`) 이제 값에 따옴표가 이중으로 붙어(예: `''value''`) 쿼리가 실패합니다.

**해결 방법:**

1. 변수 주위의 수동 따옴표를 제거합니다. `WHERE col IN ('${var}')` 대신 `WHERE col IN ($var)`를 사용하세요.
1. 단일 값 비교에는 `sqlstring` 형식을 사용합니다: `WHERE col = ${var:sqlstring}`.
1. 형식 옵션은 [템플릿 변수](../template-variables/index.md)를 참고합니다.

## 기타 일반적인 문제

다음 문제는 특정 오류 메시지를 생성하지 않지만 자주 발생합니다.

### 쿼리에 시스템 데이터베이스가 나타남

**원인:** 쿼리가 의도치 않게 시스템 데이터베이스에 접근합니다.

**해결 방법:**

1. 쿼리 편집기는 데이터베이스 드롭다운에서 `tempdb`, `model`, `msdb`, `master`를 자동으로 제외합니다.
1. 접근을 제한하려면 데이터 소스 설정에서 항상 데이터베이스를 지정합니다.
1. 데이터베이스 사용자에게 의도한 데이터베이스에 대한 권한만 있는지 확인합니다.

### 데이터가 올바르지 않거나 어긋나 보임

**원인:** 데이터 형식이나 유형 변환 문제입니다.

**해결 방법:**

1. 명시적인 열 별칭을 사용하여 일관된 이름을 보장합니다: `SELECT value AS metric`.
1. 숫자 열이 문자열이 아니라 실제로 숫자 유형인지 확인합니다.
1. 집계에 영향을 줄 수 있는 `NULL` 값이 있는지 확인합니다.
1. `$__timeGroup()` 매크로의 `FILL` 옵션을 사용하여 누락된 데이터 포인트를 처리합니다.

## 추가 도움 받기

이 문제 해결 가이드를 따른 후에도 문제가 계속되면 다음과 같이 하세요.

1. [Grafana 커뮤니티 포럼](https://community.grafana.com/)에서 비슷한 문제를 확인합니다.
1. 알려진 버그가 있는지 [Grafana GitHub 이슈](https://github.com/grafana/grafana/issues)를 검토합니다.
1. Grafana에서 디버그 로깅을 활성화하여 자세한 오류 정보를 캡처합니다.
1. 추가 오류 세부 정보는 SQL Server 로그를 확인합니다.
1. Enterprise 또는 Cloud 고객이라면 [Grafana 지원팀](https://grafana.com/contact/)에 문의합니다.

문제를 보고할 때는 다음을 포함하세요.

- Grafana 버전
- **Administration > Plugins** 페이지에서 찾을 수 있는 Microsoft SQL Server 데이터 소스 플러그인 버전. 이 플러그인은 Grafana 릴리스와 독립적으로 업데이트됩니다.
- SQL Server 버전
- 오류 메시지(민감한 정보는 가리기)
- 재현 단계
- 관련 쿼리 예제(민감한 데이터는 가림)
