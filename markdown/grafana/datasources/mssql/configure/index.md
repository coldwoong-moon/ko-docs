<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/mssql/configure/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Microsoft SQL Server 데이터 소스 설정하기

이 문서에서는 Microsoft SQL Server 데이터 소스를 설정하는 방법을 안내하고 사용 가능한 설정 옵션을 설명합니다. 데이터 소스 추가 및 관리에 대한 일반적인 내용은 [Grafana 데이터 소스](../../index.md)와 [데이터 소스 관리](../../../administration/data-source-management/index.md)를 참고하세요.

!!! note

    이 페이지에서는 기존 SQL Server 데이터베이스를 쿼리하고 결과를 Grafana에서 시각화할 수 있는 **Microsoft SQL Server 데이터 소스**를 설명합니다. 이는 Grafana Alloy를 사용하여 SQL Server 인스턴스*에 대한* 성능 메트릭(CPU, 메모리, 연결 등)을 수집하는 [Microsoft SQL Server 통합](https://grafana.com/docs/grafana-cloud/monitor-infrastructure/integrations/integration-reference/integration-mssql/)(Grafana Cloud에서 사용 가능)과 다릅니다. SQL Server 자체의 상태를 모니터링하려면 대신 통합 문서를 참고하세요.

## 시작하기 전에

Microsoft SQL Server 데이터 소스를 설정하기 전에 다음 사항을 갖추었는지 확인하세요.

- **Grafana 권한:** 데이터 소스를 추가하고 설정하려면 `Organization administrator` 역할이 있어야 합니다. `Editor` 또는 `Viewer` 역할의 사용자는 [RBAC](../../../administration/roles-and-permissions/access-control/index.md)를 통해 추가 권한을 부여받지 않는 한 데이터 소스 설정 양식에 접근할 수 없습니다. 조직 관리자는 Grafana 프로비저닝 시스템으로 [YAML을 통해 데이터 소스를 설정](#provision-the-data-source)할 수도 있습니다.

- **실행 중인 SQL Server 인스턴스:** Microsoft SQL Server 2012 이상, Azure SQL Database, Azure SQL Managed Instance.

- **네트워크 접근:** Grafana가 SQL Server에 연결할 수 있어야 합니다. 기본 포트는 `1433`입니다.

- **인증 자격 증명:** 인증 방법에 따라 다음 중 하나가 필요합니다.
    - SQL Server 로그인 자격 증명(사용자 이름과 비밀번호).
    - Windows/Kerberos 자격 증명과 설정(Grafana Cloud에서는 지원되지 않음).
    - Azure Entra ID 앱 등록 또는 관리 ID.

- **보안 인증서:** 암호화된 연결을 사용하는 경우 필요한 TLS/SSL 인증서를 준비합니다.

!!! note

    Microsoft SQL Server 데이터 소스 플러그인은 Grafana에 사전 설치되어 있으므로 추가 설치가 필요하지 않습니다. Grafana 13.2부터는 Grafana 릴리스와 독립적으로 업데이트되는 독립형 플러그인으로 패키징됩니다. 자세한 내용은 [플러그인 업데이트](../index.md#plugin-updates)를 참고하세요.

!!! tip

    **Grafana Cloud 사용자:** SQL Server가 비공개 네트워크에 있으면 [Private data source connect](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/)를 설정하여 연결할 수 있습니다.

## MSSQL 데이터 소스 추가하기

MSSQL 데이터 소스를 추가하려면 다음 단계를 완료하세요.

1. 왼쪽 메뉴에서 **Connections**를 클릭합니다.
1. **Add new connection**을 클릭합니다.
1. 검색 창에 `Microsoft SQL Server`를 입력합니다.
1. 데이터 소스에서 **Microsoft SQL Server**를 선택합니다.
1. 오른쪽 위에서 **Add new data source**를 클릭합니다.

Grafana가 Microsoft SQL Server 설정을 구성하는 **Settings** 탭으로 이동합니다.

## UI에서 데이터 소스 설정하기

다음은 Microsoft SQL Server 데이터 소스의 설정 옵션입니다.

!!! warning

    Kerberos는 Grafana Cloud에서 지원되지 않습니다.

| **설정** | **설명** |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| **Name** | 데이터 소스 이름입니다. 패널과 쿼리에서 데이터 소스를 참조할 때 사용하는 이름을 설정합니다. 예: `MSSQL-1`, `MSSQL_Sales1`. |
| **Default** | 대시보드 패널에서 기본 이름으로 선택하려면 켭니다. 대시보드 패널로 이동하면 이 데이터 소스가 기본으로 선택됩니다. |

**Connection:**

| 설정 | 설명 |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Host** | MSSQL 인스턴스의 IP 주소나 호스트 이름(및 선택적 포트)을 설정합니다. 기본 포트는 `0`이며, 이는 드라이버의 기본값을 사용합니다. 추가 연결 속성(예: `ApplicationIntent`)을 세미콜론(`;`)으로 구분하여 포함할 수 있습니다. |
| **Database** | 연결할 MSSQL 데이터베이스의 이름을 설정합니다. |

!!! caution

    쿼리를 읽기 전용 복제본으로 라우팅하기 위해 Host 필드에 `ApplicationIntent=ReadOnly`를 추가하는 경우, 읽기 전용 복제본이 기본 복제본보다 훨씬 느릴 수 있다는 점에 유의하세요. 이로 인해 대시보드 로드 시간이 몇 분에 이를 수 있습니다. 복제본의 크기가 쿼리 워크로드에 맞고 성능을 테스트한 경우에만 `ApplicationIntent=ReadOnly`를 사용하세요.

**TLS/SSL 암호화:**

**Encrypt** 설정은 서버와 보안 TLS/SSL 연결을 협상할지 여부와 그 범위를 결정합니다.

| Encrypt 설정 | 설명 | 사용 시기 |
| --------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| **Disable** | 클라이언트와 서버 사이에 전송되는 데이터가 **암호화되지 않습니다**. | 암호화가 지원되지 않거나 필요하지 않은 레거시 환경. 프로덕션에는 권장하지 않습니다. |
| **False** | 기본 설정입니다. 로그인 패킷만 암호화되며 **다른 모든 데이터는 암호화되지 않은 상태로 전송됩니다**. | 개발 환경이거나 SQL Server에 유효한 인증서가 없는 경우. |
| **True** | 클라이언트와 서버 사이에 전송되는 **모든 데이터**가 **암호화됩니다**. | 프로덕션 환경. Azure SQL Database에 필요합니다. |

**Encrypt**를 **True**로 설정하면 다음과 같은 추가 TLS 옵션을 사용할 수 있습니다.

| 설정 | 설명 | 기본값 |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------- |
| **Skip TLS Verify** | 활성화하면 서버의 인증서 체인과 호스트 이름의 유효성을 검사하지 않습니다. 연결 문자열의 `trustServerCertificate=true`와 같습니다. | 비활성화됨 |
| **TLS/SSL Root Certificate** | 서버 인증서를 검증하는 데 사용되는 PEM 인코딩 CA 인증서 파일의 경로입니다. SQL Server가 비공개 CA가 서명한 인증서를 사용할 때 필요합니다. | 시스템 CA 번들 |
| **Hostname in server certificate** | 서버의 TLS 인증서에서 예상되는 호스트 이름입니다. 인증서의 일반 이름(CN)이나 주체 대체 이름(SAN)이 설정된 호스트 이름과 일치하지 않을 때 사용합니다(예: 로드 밸런서나 PDC를 통해 연결하는 경우). | **Host** 필드의 값 |

**올바른 암호화 설정 선택하기:**

| 시나리오 | Encrypt | Skip TLS Verify | Root Certificate | 참고 |
| ----------------------------------------------------- | ---------------- | --------------- | -------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Azure SQL Database | True | No | 필요 없음 | Azure SQL은 항상 암호화가 필요하며 공개적으로 신뢰할 수 있는 인증서를 사용합니다. |
| 공개 CA 인증서를 사용하는 SQL Server | True | No | 필요 없음 | 인증서가 이미 시스템 신뢰 저장소에 있습니다. |
| 비공개/자체 서명된 인증서를 사용하는 SQL Server | True | No | CA 인증서 경로 | SQL Server 인증서에 서명한 CA 인증서를 업로드하거나 참조합니다. |
| 검증되지 않은 인증서를 사용하는 SQL Server(테스트 전용) | True | Yes | 필요 없음 | 인증서 유효성 검사를 완전히 건너뜁니다. 프로덕션에서 사용하지 마세요. |
| 유효한 인증서가 없는 SQL Server 2008/2008R2 | Disable 또는 False | 해당 없음 | 해당 없음 | 이전 버전은 TLS 협상을 지원하지 않을 수 있습니다. |
| PDC를 사용하는 Grafana Cloud | True | No | 필요 없음(일반적으로) | PDC 터널은 SSH 계층에서 암호화됩니다. TLS 인증서는 여전히 PDC 에이전트의 관점에서 유효해야 합니다. |

!!! note

    2008이나 2008R2 같은 이전 버전의 Microsoft SQL Server를 사용하는 경우 연결하려면 Encrypt를 **Disable**이나 **False**로 설정해야 할 수 있습니다.

!!! caution

    BoringCrypto를 사용하는 Grafana 빌드(FIPS 준수 빌드)는 FIPS 140-3 암호화 요구 사항을 적용합니다. SQL Server가 이전 암호 스위트(예: TLS 1.0 또는 RC4 기반 암호)만 지원하면 FIPS가 활성화된 Grafana 인스턴스의 연결이 TLS 핸드셰이크 오류로 실패합니다. FIPS 승인 암호 스위트와 함께 TLS 1.2를 지원하도록 SQL Server TLS 설정을 업그레이드하세요.

**Authentication:**

| 인증 유형 | 설명 | 자격 증명 / 필드 |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **SQL Server Authentication** | MSSQL에 연결하는 기본 방법입니다. SQL Server 로그인 또는 `DOMAIN\User` 형식의 Windows 로그인을 사용합니다. | **Username**: SQL Server 사용자 이름. **Password**: SQL Server 비밀번호. |
| **Windows Authentication**(통합 보안) | 싱글 사인온을 통해 로그인한 Windows 사용자의 자격 증명을 사용합니다. SQL Server가 Windows 인증을 허용할 때만 사용할 수 있습니다. | 입력이 필요하지 않으며 로그인한 Windows 사용자의 자격 증명을 사용합니다. |
| **Windows AD**(Username/Password) | Active Directory 사용자 이름과 비밀번호로 도메인 사용자를 인증합니다. | **Username**: `user@example.com`. **Password**: Active Directory 비밀번호. |
| **Windows AD**(Keytab) | keytab 파일을 사용하여 도메인 사용자를 인증합니다. | **Username**: `user@example.com`. **Keytab file path**: keytab 파일의 경로. |
| **Windows AD**(Credential Cache) | 메모리에 이미 로드된 Kerberos 자격 증명 캐시를 사용합니다(예: 이전 `kinit` 명령에서 생성됨). 파일이 필요하지 않습니다. | **Credential cache path**: 메모리 내 자격 증명의 경로(예: `/tmp/krb5cc_1000`). |
| **Windows AD**(Credential Cache File) | 자격 증명 캐시 파일(`.ccache`)을 사용하여 도메인 사용자를 인증합니다. | **Username**: `user@example.com`. **Credential cache file path**: 예를 들어 `/home/grot/cache.json`. |
| **Azure Entra ID(이전 Azure AD) 인증** | Azure 인증 방법을 사용하여 데이터 소스를 인증합니다. UI 레이블은 **Azure AD Authentication**입니다. | 지원되는 방법과 설정 단계는 [Azure Entra ID 인증](#azure-entra-id-formerly-azure-ad-authentication)을 참고하세요. |

!!! note

    Grafana v13.0부터 세미콜론(`;`)이나 닫는 중괄호(`}`)가 포함된 비밀번호와 사용자 이름이 올바르게 처리됩니다. 이전에 자격 증명의 특수 문자로 인해 연결 실패가 발생했다면 Grafana v13.0 이상으로 업그레이드하세요.

**추가 설정:**

추가 설정은 데이터 소스를 더 세밀하게 제어하기 위해 구성하는 선택적 설정입니다. 여기에는 연결 제한, 연결 타임아웃, group-by 시간 간격, Secure Socks Proxy가 포함됩니다.

**Connection limits:**

Grafana는 설정된 각 MSSQL 데이터 소스에 대해 연결 풀을 유지합니다. 이러한 설정은 풀 동작을 제어하며, 특히 대시보드와 경보의 동시 부하가 있을 때 성능에 직접적인 영향을 미칩니다.

| 설정 | 설명 |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Max open** | 데이터베이스에 대한 열린 연결의 최대 수입니다. `0`으로 설정하면 제한이 없습니다. `max open`이 `0`보다 크고 `max idle`보다 작으면 `max idle`이 이에 맞게 조정됩니다. |
| **Auto max idle** | 활성화하면 `max idle`을 `max open`에 맞게 자동으로 설정합니다. `max open`이 설정되지 않으면 기본값은 `100`입니다. |
| **Max idle** | 풀에 있는 유휴 연결의 최대 수입니다. `max open`이 설정되어 있고 `max idle`보다 작으면 `max idle`이 이에 맞게 줄어듭니다. `0`으로 설정하면 유휴 연결이 유지되지 않습니다. |
| **Max lifetime** | 연결이 닫히고 교체되기 전까지 재사용될 수 있는 최대 시간(초)입니다. `0`으로 설정하면 연결이 무기한 재사용됩니다. |

!!! caution

    **Max open**이 너무 낮게 설정되면 동시에 실행되는 대시보드 패널과 경보 규칙 평가가 연결을 두고 경쟁합니다. 경보 평가는 사용 가능한 연결을 무한정 기다릴 수 없는 별도의 실행 경로를 사용하므로, 대시보드는 계속 작동하는데 경보 쿼리는 "failed to connect to server"로 실패할 수 있습니다. 간헐적인 경보 실패가 발생하면 **Max open**을 늘리세요.

**연결 세부 정보:**

| **설정** | **설명** |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Min time interval** | 자동 생성되는 `GROUP BY` 시간 간격의 하한을 지정합니다. Grafana는 이 값을 데이터 쓰기 빈도에 맞출 것을 권장합니다. 예를 들어 데이터가 1분마다 기록되면 `1m`을 사용합니다. 자세한 내용은 [Min time interval](#min-time-interval)을 참고하세요. |
| **Connection timeout** | 데이터베이스에 연결을 시도할 때 타임아웃되기 전까지 대기할 최대 시간(초)을 지정합니다. `0`(기본값)이면 타임아웃이 비활성화됩니다. |

**Windows AD 고급 설정:**

| 설정 | 설명 | 기본값 |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| **UDP Preference Limit** | Kerberos 라이브러리가 TCP로 재시도하기 전에 UDP로 전송을 시도하는 최대 패킷 크기(바이트)를 정의합니다. 값이 `1`이면 모든 통신이 TCP를 사용하도록 강제합니다. | `1`(항상 TCP 사용) |
| **DNS Lookup KDC** | 영역(realm)의 [키 배포 센터(KDC)](https://web.mit.edu/kerberos/krb5-latest/doc/admin/realm_config.html#key-distribution-centers)와 기타 서버를 찾는 데 DNS `SRV` 레코드를 사용할지 여부를 제어합니다. | `true` |
| **krb5 config file path** | [MIT krb5 패키지](https://web.mit.edu/kerberos/krb5-1.12/doc/admin/conf_files/krb5_conf.html)에서 사용하는 Kerberos 설정 파일의 경로를 지정합니다. | `/etc/krb5.conf` |

!!! note

    Windows AD(Kerberos) 인증은 자체 관리형 Grafana 설치에서만 사용할 수 있습니다. Grafana Cloud에서는 지원되지 않습니다. SQL Server에 연결하는 Grafana Cloud 배포에서는 SQL Server Authentication이나 Azure Entra ID를 사용하세요.

**Kerberos SPN 요구 사항:**

Kerberos 인증이 성공하려면 Grafana가 연결에 사용하는 호스트 이름과 일치하는 서비스 사용자 이름(SPN)이 SQL Server 인스턴스에 대해 등록되어 있어야 합니다. 이는 가용성 그룹 수신기나 DNS 별칭을 통해 연결할 때 특히 중요합니다.

SQL Server 호스트에서 `setspn` 명령을 사용하여 SPN을 등록합니다.

```text
setspn -S MSSQLSvc/<SQL_SERVER_FQDN>:1433 <DOMAIN>\<SERVICE_ACCOUNT>
setspn -S MSSQLSvc/<SQL_SERVER_FQDN> <DOMAIN>\<SERVICE_ACCOUNT>
```

Grafana가 수신기나 별칭을 통해 연결하면 해당 이름에 대한 추가 SPN을 등록하세요. `setspn -L <DOMAIN>\<SERVICE_ACCOUNT>`로 등록된 SPN을 확인합니다.

### Grafana Cloud에서 온프레미스 SQL Server에 연결하기

SQL Server 인스턴스가 비공개 네트워크(온프레미스, VPN, VPC)에 있으면 Grafana Cloud가 인터넷을 통해 직접 연결할 수 없습니다. **Private data source connect(PDC)**를 사용하여 Grafana Cloud 스택과 비공개 네트워크 사이에 보안 터널을 설정해야 합니다.

!!! note

    인터넷에서 공개적으로 접근할 수 없는 모든 SQL Server에는 PDC가 필요합니다. Grafana Cloud는 데이터 소스 연결에 고정 IP 주소를 사용하지 않으므로 방화벽 허용 목록만으로는 충분하지 않습니다.

**네트워크 사전 요구 사항:**

- **포트 22(SSH):** 네트워크의 PDC 에이전트가 SSH 터널을 위해 포트 22를 통해 Grafana Cloud PDC 엔드포인트에 연결할 수 있어야 합니다.
- **포트 1433(SQL Server):** PDC 에이전트가 포트 1433(또는 사용자 지정 SQL Server 포트)에서 SQL Server 인스턴스에 연결할 수 있어야 합니다.
- **DNS 해석:** PDC 에이전트가 비공개 네트워크 내에서 SQL Server 호스트 이름을 해석할 수 있어야 합니다.

**Microsoft SQL Server용 PDC 설정하기:**

1. Grafana Cloud 스택에서 **Connections** > **Private data source connect**로 이동합니다.
1. 새 PDC 연결을 만들거나 기존 연결을 사용합니다.
1. SQL Server 인스턴스에 접근할 수 있는 비공개 네트워크 내의 호스트에 PDC 에이전트를 설치하고 설정합니다. 자세한 안내는 [Grafana Private data source connect(PDC) 설정하기](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/configure-pdc/#configure-grafana-private-data-source-connect-pdc)를 참고하세요.
1. Microsoft SQL Server 데이터 소스 설정으로 돌아갑니다.
1. **Private data source connect**의 드롭다운에서 PDC 연결을 선택합니다.
1. 비공개 네트워크 내에서 해석 가능한 SQL Server 호스트 이름을 입력합니다(공개 DNS 이름이 아님).
1. **Save & test**를 클릭하여 연결을 확인합니다.

**Manage private data source connect**를 클릭하여 PDC 연결 페이지를 열고 설정 세부 정보를 확인합니다.

PDC에 대한 자세한 내용은 [Private data source connect(PDC)](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/)를 참고하세요.

!!! caution

    이전에 자체 관리형 Grafana 인스턴스를 사용하여 연결했고 Grafana Cloud로 마이그레이션하는 경우, 비공개 SQL Server에 접근하려면 먼저 PDC를 설정해야 합니다. 자체 관리형 Grafana에서 작동하던 직접 네트워크 접근 방법(VPN 피어링, 비공개 엔드포인트)은 Grafana Cloud에 적용되지 않습니다.

MSSQL 데이터 소스 옵션을 설정한 후 하단의 **Save & test**를 클릭하여 연결을 테스트합니다. 다음과 같은 확인 대화 상자가 표시됩니다.

**Database Connection OK**

### Azure Entra ID(이전 Azure AD) 인증

다음 Azure 인증 방법이 지원됩니다.

- App Registration(서비스 주체)
- Managed Identity
- Current User 인증
- Azure Entra Password

연결하려는 Azure SQL Server가 Azure Entra 인증을 지원해야 합니다. 설정에 대한 자세한 내용은 [Azure SQL 문서](https://learn.microsoft.com/en-us/azure/azure-sql/database/authentication-aad-configure?view=azuresql&tabs=azure-portal)를 참고하세요.

#### 필요한 서버 설정

Azure Entra ID 인증 방법을 사용하려면 먼저 Grafana 서버 설정에서 Azure 인증을 활성화해야 합니다. `grafana.ini` 또는 `custom.ini` 파일에 다음을 추가하세요.

```ini
[azure]
azure_auth_enabled = true
```

선택한 방법에 따라 추가 플래그가 필요합니다(아래 각 섹션에서 설명). `.ini` 파일을 변경한 후 변경 사항을 적용하려면 Grafana 서버를 재시작하세요.

#### Current User 인증

Azure에서 호스팅되는 SQL Server 인스턴스로 작업할 때 권장되는 인증 메커니즘입니다. 사용자가 장기 자격 증명이 아니라 자신의 자격 증명을 사용하여 데이터베이스에 인증하고 쿼리할 수 있습니다.

이 인증 방법을 사용하려면 Grafana 인스턴스의 로그인에 Azure Entra ID(이전 Active Directory) 인증이 설정되어 있어야 합니다. Azure Entra ID 로그인을 사용하면 이 방법으로 현재 로그인한 사용자의 자격 증명을 데이터 소스에 전달할 수 있습니다. 그러면 데이터 소스에서 데이터를 요청할 때 사용자의 자격 증명이 사용됩니다. Azure Entra를 사용하여 Grafana 인스턴스를 설정하는 방법에 대한 자세한 내용은 [문서](../../../setup-grafana/configure-access/configure-authentication/entraid/index.md)를 참고하세요.

!!! note

    Azure를 통해 사용자를 로그인시키는 데 사용되는 앱 등록이 데이터 소스에 필요한 권한이 있는 액세스 토큰을 제공하도록 하려면 추가 설정이 필요합니다.

    앱 등록은 **액세스 토큰**과 **ID 토큰**을 모두 발급하도록 설정되어야 합니다.

    1. Azure Portal에서 설정이 필요한 앱 등록을 엽니다.
    2. 사이드 메뉴에서 **Authentication**을 선택합니다.
    3. **Implicit grant and hybrid flows**에서 **Access tokens**와 **ID tokens** 상자를 모두 선택합니다.
    4. 변경 사항을 저장하여 앱 등록이 업데이트되도록 합니다.

    또한 인증된 사용자에게 데이터 소스에서 사용하는 API에 대한 접근 권한을 제공하도록 앱 등록에 추가 **API 권한**을 설정해야 합니다.

    1. Azure Portal에서 설정이 필요한 앱 등록을 엽니다.
    1. 사이드 메뉴에서 **API Permissions**를 선택합니다.
    1. **Microsoft Graph** 섹션에 `openid`, `profile`, `email`, `offline_access` 권한이 있는지 확인합니다. 없으면 추가해야 합니다.
    1. **Add a permission**을 선택하고 다음 권한을 선택합니다. 권한은 개별적으로 추가해야 합니다. 자세한 내용은 [Azure 문서](https://learn.microsoft.com/en-us/entra/identity-platform/quickstart-configure-app-access-web-apis)를 참고하세요.
        - **APIs my organization uses** 선택 > **Azure SQL**을 검색하여 선택 > **Delegated permissions** > `user_impersonation` > **Add permissions**

    모든 권한을 추가한 후 Grafana의 Azure 인증 섹션을 업데이트해야 합니다. 앱 등록에 선언된 모든 API에 접근할 수 있는 토큰을 Grafana가 요청하도록 `scopes` 섹션에 `.default` 범위를 포함해야 합니다. 업데이트한 후 scopes 값은 다음과 같아야 합니다: `.default openid email profile`.

이 인증 방법은 사용자의 자격 증명이 범위 내에 있지 않으므로 모든 백엔드 기능을 본질적으로 지원하지는 않습니다. 영향을 받는 기능에는 경보, 보고, 기록된 쿼리가 포함됩니다. 또한 Current User 인증을 사용하는 데이터 소스에서는 쿼리 및 리소스 캐싱이 기본적으로 비활성화됩니다.

**Grafana에서 Current User 인증을 활성화하려면 다음과 같이 합니다.**

1. [Grafana 서버 설정](../../../setup-grafana/configure-grafana/index.md#azure)의 `[azure]` 섹션에서 `user_identity_enabled` 플래그를 설정합니다.

    ```ini
    [azure]
    user_identity_enabled = true
    ```

2. SQL Server 데이터 소스 설정에서 **Authentication**을 **Azure AD Authentication**으로, Azure Authentication 유형을 **Current User**로 설정합니다.

#### App Registration

앱 등록(서비스 주체)을 사용하여 클라이언트 ID와 암호로 데이터 소스를 인증합니다. 이는 Azure SQL에 대한 자동화된 비대화형 접근에 권장되는 방법입니다.

**사전 요구 사항:**

- Azure Entra에서 만든 앱 등록. 안내는 [서비스 주체에 대한 Azure 문서](https://docs.microsoft.com/en-us/azure/active-directory/develop/howto-create-service-principal-portal#get-tenant-and-app-id-values-for-signing-in)를 참고하세요.
- 앱 등록의 테넌트 ID, 클라이언트(애플리케이션) ID, 클라이언트 암호.

**1단계: 앱 등록을 데이터베이스 사용자로 추가하기**

1. 관리 권한이 있는 사용자로 Azure SQL 데이터베이스에 연결합니다(사용자는 예를 들어 `Directory Readers` 역할을 보유하여 Azure Entra 디렉터리를 읽을 수 있어야 합니다).
1. 다음 SQL을 실행하여 앱 등록에 대한 사용자를 만듭니다.

    ```sql
    CREATE USER [<APP_REGISTRATION_NAME>] FROM EXTERNAL PROVIDER;
    ```

1. 만든 사용자에게 적절한 권한을 부여합니다. Grafana는 읽기 전용 접근을 권장합니다.

    ```sql
    ALTER ROLE db_datareader ADD MEMBER [<APP_REGISTRATION_NAME>];
    ```

**2단계: Grafana 서버 설정하기**

`grafana.ini`에 `azure_auth_enabled`가 설정되어 있는지 확인합니다.

```ini
[azure]
azure_auth_enabled = true
```

**3단계: 데이터 소스 설정하기**

1. SQL Server 데이터 소스 설정에서 **Authentication**을 **Azure AD Authentication**으로, Azure Authentication 유형을 **App Registration**으로 설정합니다.
1. **Azure Cloud**를 **Azure**(Azure 퍼블릭 클라우드용)로 설정합니다.
1. 앱 등록의 **Directory (tenant) ID**, **Application (client) ID**, **Client Secret**을 입력합니다.

#### Managed Identity

!!! note

    Managed Identity는 [Azure Managed Grafana](https://azure.microsoft.com/en-us/products/managed-grafana) 또는 Azure에 배포된 자체 관리형 Grafana에서만 사용할 수 있습니다. Grafana Cloud에서는 사용할 수 없습니다.

Azure에서 Grafana를 호스팅하고(예: App Service 또는 Azure Virtual Machines 사용) VM에 관리 ID가 활성화되어 있으면 관리 ID를 사용하여 Grafana에서 SQL Server를 설정할 수 있습니다.
이를 통해 자격 증명을 수동으로 설정하지 않고도 데이터 소스를 안전하게 인증할 수 있습니다.
Azure 관리 ID에 대한 자세한 내용은 [Azure 문서](https://docs.microsoft.com/en-us/azure/active-directory/managed-identities-azure-resources/overview)를 참고하세요.

**Grafana에서 관리 ID를 활성화하려면 다음과 같이 합니다.**

1. [Grafana 서버 설정](../../../setup-grafana/configure-grafana/index.md#azure)의 `[azure]` 섹션에서 `azure_auth_enabled`와 `managed_identity_enabled`를 모두 설정합니다.

    ```ini
    [azure]
    azure_auth_enabled = true
    managed_identity_enabled = true
    ```

1. SQL Server 데이터 소스 설정에서 **Authentication**을 **Azure AD Authentication**으로, Azure Authentication 유형을 **Managed Identity**로 설정합니다.

    그러면 디렉터리 ID, 애플리케이션 ID, 클라이언트 암호 필드가 숨겨지고 데이터 소스가 관리 ID를 사용하여 SQL Server에 인증합니다.

1. 선택적으로 기본 시스템 할당 ID 대신 사용자 할당 관리 ID를 사용하려면 `[azure]` 섹션에서 `managed_identity_client_id`를 설정합니다.

관리 ID가 Azure SQL 인스턴스에 사용자로 추가되어 있는지 확인하세요.

### Azure Entra Password

!!! warning

    Azure Entra Password는 단일 사용자의 비밀번호를 사용하여 설정해야 하므로 권장되는 인증 메커니즘이 아닙니다. Current User 인증이나 앱 등록 같은 대체 인증 방법을 고려하세요.

원하는 데이터베이스에 대한 권한이 있는 사용자의 사용자 이름과 비밀번호를 사용하여 Azure SQL 데이터베이스에 연결할 수 있습니다. 이를 위해서는 데이터베이스에 접근할 수 있는 앱 등록도 설정되어 있어야 합니다.

**Grafana에서 Azure Entra 비밀번호를 활성화하려면 다음과 같이 합니다.**

1. [Grafana 서버 설정](../../../setup-grafana/configure-grafana/index.md#azure)의 `[azure]` 섹션에서 `azure_entra_password_credentials_enabled` 플래그를 설정합니다.

    ```ini
    [azure]
    azure_entra_password_credentials_enabled = true
    ```

2. SQL Server 데이터 소스 설정에서 **Authentication**을 **Azure AD Authentication**으로, Azure Authentication 유형을 **Azure Entra Password**로 설정합니다.
3. **User ID** 값을 Azure SQL 데이터베이스에 있는 사용자의 사용자 이름으로 설정합니다.
4. **Application Client ID**를 Azure SQL 데이터베이스에 추가된 앱 등록의 클라이언트 ID로 설정합니다.
5. **Password** 값을 Azure SQL 데이터베이스에 있는 사용자의 비밀번호로 설정합니다.

### Min time interval

**Min time interval** 설정은 [`$__interval`](../../../visualizations/dashboards/variables/add-template-variables.md#__interval)과 [`$__interval_ms`](../../../visualizations/dashboards/variables/add-template-variables.md#__interval_ms) 변수의 하한을 정의합니다.

이 값은 *반드시* 숫자 뒤에 유효한 시간 식별자가 오는 형식이어야 합니다.

| 식별자 | 설명 |
| ---------- | ----------- |
| `y` | 년 |
| `M` | 월 |
| `w` | 주 |
| `d` | 일 |
| `h` | 시간 |
| `m` | 분 |
| `s` | 초 |
| `ms` | 밀리초 |

Grafana는 이 값을 Microsoft SQL Server 쓰기 빈도에 맞게 설정할 것을 권장합니다.
예를 들어 Microsoft SQL Server가 1분마다 데이터를 쓰면 `1m`을 사용합니다.

대시보드 패널의 데이터 소스 옵션에서 이 설정을 재정의할 수도 있습니다.

### 데이터베이스 사용자 권한

데이터 소스를 추가할 때 지정하는 데이터베이스 사용자에게 관련 데이터베이스와 테이블에 대한 SELECT 권한만 있는지 확인하세요. Grafana는 쿼리의 안전성을 검증하지 않으므로 `USE otherdb`; 또는 `DROP TABLE user;` 같은 잠재적으로 유해한 SQL 문이 쿼리에 포함되어 실행될 수 있습니다. 이 위험을 최소화하기 위해 Grafana는 제한된 권한이 있는 전용 MSSQL 사용자를 만들 것을 강력히 권장합니다.

```sql
CREATE USER grafanareader WITH PASSWORD 'password'
GRANT SELECT ON dbo.YourTable3 TO grafanareader
```

또한 사용자가 public 역할로부터 원치 않는 권한을 받지 않는지 확인하세요.

### 연결 문제 진단하기

2008과 2008R2 같은 이전 버전의 Microsoft SQL Server를 사용하는 경우 데이터 소스를 연결하려면 먼저 암호화를 비활성화해야 할 수 있습니다.

Grafana는 최적의 호환성을 위해 사용 가능한 최신 서비스 팩을 사용할 것을 권장합니다.

### 데이터 소스 프로비저닝하기

Grafana 프로비저닝 시스템의 일부로 YAML 파일에 데이터 소스를 정의하고 설정할 수 있습니다.
프로비저닝에 대한 자세한 내용과 사용 가능한 설정 옵션은 [Grafana 프로비저닝](../../../administration/provisioning/index.md)을 참고하세요.

#### 예제

```yaml
apiVersion: 1

datasources:
  - name: MSSQL
    type: mssql
    url: localhost:1433
    user: grafana
    jsonData:
      database: grafana
      maxOpenConns: 100
      maxIdleConns: 100
      maxIdleConnsAuto: true
      connMaxLifetime: 14400
      connectionTimeout: 0
      encrypt: 'false'
    secureJsonData:
      password: 'Password!'
```

### Terraform으로 설정하기

[Grafana Terraform 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)와 함께 [Terraform](https://www.terraform.io/)을 사용하여 Microsoft SQL Server 데이터 소스를 설정할 수 있습니다.

Terraform으로 리소스를 프로비저닝하는 방법에 대한 자세한 내용은 [Terraform을 사용한 코드형 Grafana](https://grafana.com/docs/grafana-cloud/developer-resources/infrastructure-as-code/terraform/) 문서를 참고하세요.

#### Terraform 예제

다음 예제는 기본적인 Microsoft SQL Server 데이터 소스를 만듭니다.

```hcl
resource "grafana_data_source" "mssql" {
  name = "MSSQL"
  type = "mssql"
  url  = "localhost:1433"
  user = "grafana"

  json_data_encoded = jsonencode({
    database           = "grafana"
    maxOpenConns       = 100
    maxIdleConns       = 100
    maxIdleConnsAuto   = true
    connMaxLifetime    = 14400
    connectionTimeout  = 0
    encrypt            = "false"
  })

  secure_json_data_encoded = jsonencode({
    password = "Password!"
  })
}
```

사용 가능한 모든 설정 옵션은 [Grafana 프로바이더 데이터 소스 리소스 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/data_source)를 참고하세요.

## 다음 단계

Microsoft SQL Server 데이터 소스를 설정한 후 다음 작업을 할 수 있습니다.

- 쿼리 편집기로 [쿼리를 작성](../query-editor/index.md)하여 데이터를 탐색하고 시각화하기
- [템플릿 변수를 만들어](../template-variables/index.md) 동적이고 재사용 가능한 대시보드 구축하기
- [어노테이션을 추가하여](../annotations/index.md) SQL Server 이벤트를 그래프에 겹쳐 표시합니다
- [경보를 설정](../alerting/index.md)하여 SQL Server 데이터를 기반으로 경보 규칙 만들기
- 데이터 소스에 문제가 발생하면 [문제 해결](../troubleshooting/index.md)하기
