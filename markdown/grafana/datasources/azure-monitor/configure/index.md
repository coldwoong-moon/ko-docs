<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/azure-monitor/configure/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Azure Monitor 데이터 소스 설정하기

이 문서에서는 Azure Monitor 데이터 소스를 설정하는 방법과 사용 가능한 설정 옵션을 설명합니다.
데이터 소스에 대한 일반 정보는 [Grafana 데이터 소스](../../index.md)와 [데이터 소스 관리](../../../administration/data-source-management/index.md)를 참고하세요.

## 시작하기 전에

Azure Monitor 데이터 소스를 설정하기 전에 다음이 준비되어 있는지 확인합니다.

- **Grafana 권한:** 데이터 소스를 설정하려면 `Organization administrator` 역할이 있어야 합니다.
    조직 관리자는 Grafana 프로비저닝 시스템으로 [YAML을 통해 데이터 소스를 설정](#provision-the-data-source)하거나 [Terraform을 사용하여](#configure-with-terraform) 설정할 수도 있습니다.

- **Azure 사전 요구 사항:** 선택한 인증 방법에 따라 다음이 필요할 수 있습니다.
    - 서비스 주체가 있는 Microsoft Entra ID(이전의 Azure AD) 앱 등록(App Registration 인증의 경우)
    - Azure VM 또는 App Service에 활성화된 관리 ID(Managed Identity 인증의 경우)
    - Kubernetes 클러스터에 설정된 워크로드 ID(Workload Identity 인증의 경우)
    - Grafana 로그인용으로 설정된 Microsoft Entra ID 인증(Current User 인증의 경우)

!!! note

    **Grafana Cloud 사용자:** Managed Identity와 Workload Identity 인증 방법은 Grafana가 사용자의 Azure 인프라에서 실행되어야 하므로 Grafana Cloud에서 사용할 수 없습니다. 대신 **App Registration** 인증을 사용하세요.

- **Azure RBAC 권한:** 인증에 사용되는 ID에는 모니터링하려는 리소스가 포함된 Azure 구독에 대한 `Reader` 역할이 있어야 합니다.
    Log Analytics 쿼리의 경우 ID에 쿼리할 Log Analytics 작업 영역에 대한 적절한 권한도 필요합니다.
    [역할 할당에 대한 Azure 문서](https://docs.microsoft.com/en-us/azure/role-based-access-control/role-assignments-portal?tabs=current)를 참고하세요.

!!! note

    Azure Monitor 데이터 소스 플러그인은 Grafana에 내장되어 있습니다. 추가 설치가 필요하지 않습니다.

## 데이터 소스 추가하기

Azure Monitor 데이터 소스를 추가하려면 다음을 수행합니다.

1. 왼쪽 메뉴에서 **Connections**를 클릭합니다.
1. **Add new connection**을 클릭합니다.
1. 검색창에 `Azure Monitor`를 입력합니다.
1. **Azure Monitor**를 선택합니다.
1. 오른쪽 위에서 **Add new data source**를 클릭합니다.

데이터 소스를 설정할 수 있는 **Settings** 탭으로 이동합니다.

## 인증 방법 선택하기

Azure Monitor 데이터 소스는 다섯 가지 인증 방법을 지원합니다. Grafana가 호스팅되는 위치, 보안 요구 사항, 경보 필요 여부에 따라 선택하세요.

| 인증 방법 | 적합한 경우 | Grafana Cloud | 경보 지원 | 서버 설정 필요 |
| ----------------------------------------- | ------------------------------------------ | ------------- | ----------------- | ----------------------------- |
| **App Registration (client secret)** | 모든 Grafana 배포 | ✓ | ✓ | 아니요 |
| **App Registration (client certificate)** | 모든 Grafana 배포 | ✓ | ✓ | 아니요 |
| **Managed Identity** | Azure에서 호스팅되는 Grafana(VM, App Service) | ✗ | ✓ | 예 |
| **Workload Identity** | Kubernetes의 Grafana(AKS) | ✗ | ✓ | 예 |
| **Current User** | 사용자 수준 접근 제어 | ✓ | 부분적 | 예 |

!!! note

    **Current User** 인증은 경보, 보고서, 기록 규칙 같은 백그라운드 작업을 지원하지 않습니다. Current User와 함께 경보를 사용하려면 **대체 서비스 자격 증명**을 설정해야 합니다. 그러면 경보는 대체 자격 증명의 권한으로 실행됩니다. 자세한 내용은 [제한 사항 및 대체 자격 증명](#limitations-and-fallback-credentials)을 참고하세요.

## 인증 설정하기

다음 인증 방법 중 하나를 선택하고 설정을 완료합니다.

### App Registration(클라이언트 시크릿)

Microsoft Entra ID 앱 등록(서비스 주체)을 사용하여 인증합니다. 이 방법은 모든 Grafana 배포에서 작동합니다.

#### App Registration 사전 요구 사항

1. Microsoft Entra ID에서 앱 등록을 만듭니다.
    [서비스 주체 만들기에 대한 Azure 문서](https://docs.microsoft.com/en-us/azure/active-directory/develop/howto-create-service-principal-portal#get-tenant-and-app-id-values-for-signing-in)를 참고하세요.

1. 앱 등록의 클라이언트 시크릿을 만듭니다.
    [클라이언트 시크릿 만들기에 대한 Azure 문서](https://docs.microsoft.com/en-us/azure/active-directory/develop/howto-create-service-principal-portal#option-2-create-a-new-application-secret)를 참고하세요.

1. 모니터링하려는 구독 또는 리소스에 대한 `Reader` 역할을 앱 등록에 할당합니다.
    [역할 할당에 대한 Azure 문서](https://docs.microsoft.com/en-us/azure/role-based-access-control/role-assignments-portal?tabs=current)를 참고하세요.

#### App Registration UI 설정

| 설정 | 설명 |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| **Authentication** | **App Registration**을 선택합니다. |
| **Azure Cloud** | 연결할 Azure 환경입니다. 퍼블릭 클라우드의 경우 **Azure**를 선택하고, 국가별 클라우드의 경우 Azure Government 또는 Azure China를 선택합니다. |
| **Directory (tenant) ID** | Microsoft Entra ID 테넌트를 식별하는 GUID입니다. |
| **Application (client) ID** | 만든 앱 등록의 GUID입니다. |
| **Client secret** | 앱 등록의 시크릿 키입니다. 안전하게 보관하고 주기적으로 교체하세요. |
| **Default Subscription** | **Load Subscriptions**를 클릭하여 사용 가능한 구독을 채운 다음 기본 구독을 선택합니다. |

#### YAML로 App Registration 프로비저닝하기

```yaml
apiVersion: 1

datasources:
  - name: Azure Monitor
    type: grafana-azure-monitor-datasource
    access: proxy
    jsonData:
      azureAuthType: clientsecret
      cloudName: azuremonitor # See supported cloud names below
      tenantId: <tenant-id>
      clientId: <client-id>
      subscriptionId: <subscription-id> # Optional, default subscription
    secureJsonData:
      clientSecret: <client-secret>
    version: 1
```

### App Registration(클라이언트 인증서)

인증서와 함께 Microsoft Entra ID 앱 등록을 사용합니다.

#### App Registration(클라이언트 인증서) 사전 요구 사항

1. Microsoft Entra ID에서 앱 등록을 만듭니다.
    [서비스 주체 만들기에 대한 Azure 문서](https://docs.microsoft.com/en-us/azure/active-directory/develop/howto-create-service-principal-portal#get-tenant-and-app-id-values-for-signing-in)를 참고하세요.
1. 인증서를 만들거나 기존 인증서를 가져옵니다(자체 서명된 PEM 또는 PFX 인증서를 만드는 방법은 아래 예제 참고).
1. PEM 또는 PFX 형식의 인증서를 앱 등록에 업로드합니다. [여기 Azure 문서](https://learn.microsoft.com/en-us/entra/identity-platform/how-to-add-credentials?source=recommendations&tabs=certificate)를 참고하세요.
1. 모니터링하려는 구독 또는 리소스에 대한 `Reader` 역할을 앱 등록에 할당합니다.
    [역할 할당에 대한 Azure 문서](https://docs.microsoft.com/en-us/azure/role-based-access-control/role-assignments-portal?tabs=current)를 참고하세요.

#### 앱 등록에 인증서 추가하기

Azure 포털에서 앱 등록에 공개 인증서를 추가합니다.

1. Azure에서 앱 등록을 엽니다.
1. **Certificates & secrets**를 선택합니다.
1. **Certificates**를 선택합니다.
1. **Upload certificate**를 클릭합니다.
1. 공개 인증서가 포함된 인증서 파일(`.cer`, `.crt` 또는 `.pem`)을 업로드합니다.
1. 변경 사항을 저장합니다.

업로드된 인증서는 Microsoft Entra ID가 Grafana의 클라이언트 어설션 서명을 검증하는 데 사용됩니다.

#### 인증서 형식

Azure Monitor 데이터 소스는 다음 인증서 형식을 지원합니다.

- **PEM:** 인증서와 개인 키를 모두 PEM 텍스트 형식으로 제공합니다.
- **PFX:** **Client Certificate** 필드에 base64로 인코딩된 PFX 페이로드를 제공하고 인증서 비밀번호를 제공합니다.

#### 자체 서명된 인증서 만들기

다음 예제는 테스트 및 실습 환경용입니다. 프로덕션에서는 내부 또는 공용 인증 기관의 인증서를 사용하세요.

OpenSSL로 자체 서명된 PEM 인증서와 개인 키를 만듭니다.

```sh
openssl genrsa -out key.pem 2048
openssl req -new -sha256 -key key.pem -out csr.csr
openssl req -x509 -sha256 -days 365 -key key.pem -in csr.csr -out certificate.pem
```

이 예제에서는 다음과 같습니다.

- `certificate.pem`은 Azure의 **Certificates & secrets**에 업로드됩니다.
- `certificate.pem`은 Grafana에 추가되는 클라이언트 인증서입니다.
- `key.pem`은 Grafana에 추가되는 개인 키입니다.

암호화되고 base64로 인코딩된 PFX 인증서를 만듭니다.

```sh
openssl genrsa -out key.pem 2048
openssl req -new -sha256 -key key.pem -out csr.csr
openssl req -x509 -sha256 -days 365 -key key.pem -in csr.csr -out certificate.pem
openssl pkcs12 -export -inkey key.pem -in certificate.pem -out certificate.pfx
openssl base64 -in certificate.pfx -out certificate.b64
```

인증서를 암호화하는 데 사용하는 비밀번호를 반드시 기록해 두세요.

이 예제에서는 다음과 같습니다.

- `certificate.pem`은 Azure의 **Certificates & secrets**에 업로드됩니다.
- `certificate.b64`는 Grafana(클라이언트 인증서 필드)에 추가되는, 암호화되고 인코딩된 파일입니다.

#### App Registration(클라이언트 인증서) UI 설정

| 설정 | 설명 |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| **Authentication** | **App Registration (Client Certificate)**를 선택합니다. |
| **Azure Cloud** | 연결할 Azure 환경입니다. 퍼블릭 클라우드의 경우 **Azure**를 선택하고, 국가별 클라우드의 경우 Azure Government 또는 Azure China를 선택합니다. |
| **Directory (tenant) ID** | Microsoft Entra ID 테넌트를 식별하는 GUID입니다. |
| **Application (client) ID** | 만든 앱 등록의 GUID입니다. |
| **Format** | **PEM** 또는 **PFX**를 선택합니다. |
| **Client Certificate** | 인증서 내용(PEM 텍스트 또는 base64로 인코딩된 PFX 페이로드)을 붙여 넣습니다. |
| **Private Key** | PEM에만 필요합니다. 개인 키 PEM을 붙여 넣습니다. |
| **Certificate Password** | 암호화된 PFX 파일에 필요합니다. |
| **Default Subscription** | **Load Subscriptions**를 클릭하여 사용 가능한 구독을 채운 다음 기본 구독을 선택합니다. |

#### YAML로 App Registration(클라이언트 인증서) 프로비저닝하기

클라이언트 인증서 인증으로 Azure Monitor 데이터 소스를 프로비저닝하려면 다음 설정을 사용합니다.

```yaml
apiVersion: 1

datasources:
  - name: Azure Monitor
    type: grafana-azure-monitor-datasource
    access: proxy
    jsonData:
      azureAuthType: clientcertificate
      cloudName: azuremonitor # See supported cloud names below
      tenantId: <tenant-id>
      clientId: <client-id>
      certificateFormat: pem # Use pem or pfx
      subscriptionId: <subscription-id> # Optional, default subscription
    secureJsonData:
      clientCertificate: <certificate-content>
      privateKey: <private-key-content> # pem only
      certificatePassword: <certificate-password> # pfx only, if set
    version: 1
```

### Managed Identity

Grafana가 Azure에서 호스팅되는 경우 자격 증명이 필요 없는 안전한 인증을 위해 Azure Managed Identity를 사용합니다.

!!! note

    Managed Identity는 [Azure Managed Grafana](https://azure.microsoft.com/en-us/products/managed-grafana) 또는 Azure에 배포된 자체 관리형 Grafana에서 사용할 수 있습니다. Grafana Cloud에서는 사용할 수 없습니다.

#### Managed Identity 사전 요구 사항

- Grafana가 Azure(App Service, Azure VM 또는 Azure Managed Grafana)에서 호스팅되어야 합니다.
- Grafana를 호스팅하는 Azure 리소스에 관리 ID가 활성화되어 있어야 합니다.
- 관리 ID에 모니터링하려는 구독 또는 리소스에 대한 `Reader` 역할이 있어야 합니다.

Azure 관리 ID에 대한 자세한 내용은 [Azure 문서](https://docs.microsoft.com/en-us/azure/active-directory/managed-identities-azure-resources/overview)를 참고하세요.

#### Managed Identity Grafana 서버 설정

Grafana 서버 설정에서 관리 ID를 활성화합니다.

```ini
[azure]
managed_identity_enabled = true
```

시스템 할당 ID 대신 사용자 할당 관리 ID를 사용하려면 다음도 설정합니다.

```ini
[azure]
managed_identity_enabled = true
managed_identity_client_id = <USER_ASSIGNED_IDENTITY_CLIENT_ID>
```

!!! caution

    `[azure]` 아래의 `forward_settings_to_plugins` 설정을 사용자 지정한 경우 `grafana-azure-monitor-datasource`가 포함되어 있는지 확인합니다. 이 설정은 Grafana 서버에서 Azure 설정을 전달받는 플러그인을 제어합니다. 기본적으로 모든 Grafana Labs Azure 플러그인이 포함됩니다. 이 설정이 누락되면 Azure 리소스에 Managed Identity가 올바르게 설정되어 있어도 `401 Unauthorized` 오류가 발생합니다.

자세한 내용은 [Grafana Azure 설정](../../../setup-grafana/configure-grafana/index.md#azure)을 참고하세요.

#### Managed Identity UI 설정

| 설정 | 설명 |
| ------------------------ | --------------------------------------------------------------------------------------------------- |
| **Authentication** | **Managed Identity**를 선택합니다. 디렉터리 ID, 애플리케이션 ID, 클라이언트 시크릿 필드는 숨겨집니다. |
| **Default Subscription** | **Load Subscriptions**를 클릭하여 사용 가능한 구독을 채운 다음 기본 구독을 선택합니다. |

[Image: Managed Identity로 설정된 Azure Monitor 데이터 소스](https://grafana.com/media/docs/grafana/data-sources/screenshot-managed-identity-2.png)

#### YAML로 Managed Identity 프로비저닝하기

```yaml
apiVersion: 1

datasources:
  - name: Azure Monitor
    type: grafana-azure-monitor-datasource
    access: proxy
    jsonData:
      azureAuthType: msi
      subscriptionId: <subscription-id> # Optional, default subscription
    version: 1
```

### Workload Identity

AKS 같은 Kubernetes 환경에서 안전하게 인증하려면 Azure Workload Identity를 사용합니다.

#### Workload Identity 사전 요구 사항

- Grafana가 워크로드 ID 페더레이션이 설정된 Kubernetes 환경에서 실행되고 있어야 합니다.
- 워크로드 ID에 모니터링하려는 구독 또는 리소스에 대한 `Reader` 역할이 있어야 합니다.

자세한 내용은 [Azure 워크로드 ID 문서](https://azure.github.io/azure-workload-identity/docs/)를 참고하세요.

#### Workload Identity Grafana 서버 설정

Grafana 서버 설정에서 워크로드 ID를 활성화합니다.

```ini
[azure]
workload_identity_enabled = true
```

선택적 설정 변수는 다음과 같습니다.

```ini
[azure]
workload_identity_enabled = true
workload_identity_tenant_id = <IDENTITY_TENANT_ID>    # Microsoft Entra ID tenant containing the managed identity
workload_identity_client_id = <IDENTITY_CLIENT_ID>    # Client ID if different from default
workload_identity_token_file = <TOKEN_FILE_PATH>      # Path to the token file
```

!!! caution

    `[azure]` 아래의 `forward_settings_to_plugins` 설정을 사용자 지정한 경우 `grafana-azure-monitor-datasource`가 포함되어 있는지 확인합니다. 자세한 내용은 [Managed Identity Grafana 서버 설정](#managed-identity-grafana-server-configuration)을 참고하세요.

자세한 내용은 [Grafana Azure 설정](../../../setup-grafana/configure-grafana/index.md#azure)과 [Azure 워크로드 ID 문서](https://azure.github.io/azure-workload-identity/docs/)를 참고하세요.

#### Workload Identity UI 설정

| 설정 | 설명 |
| ------------------------ | ---------------------------------------------------------------------------------------------------- |
| **Authentication** | **Workload Identity**를 선택합니다. 디렉터리 ID, 애플리케이션 ID, 클라이언트 시크릿 필드는 숨겨집니다. |
| **Default Subscription** | **Load Subscriptions**를 클릭하여 사용 가능한 구독을 채운 다음 기본 구독을 선택합니다. |

[Image: Workload Identity로 설정된 Azure Monitor 데이터 소스](https://grafana.com/media/docs/grafana/data-sources/screenshot-workload-identity.png)

#### YAML로 Workload Identity 프로비저닝하기

```yaml
apiVersion: 1

datasources:
  - name: Azure Monitor
    type: grafana-azure-monitor-datasource
    access: proxy
    jsonData:
      azureAuthType: workloadidentity
      subscriptionId: <subscription-id> # Optional, default subscription
    version: 1
```

### Current User

사용자 수준 접근 제어를 위해 로그인한 Grafana 사용자의 Azure 자격 증명을 데이터 소스로 전달합니다.

!!! note

    Current User 인증은 [정식 출시된 기능](https://grafana.com/docs/release-life-cycle/)입니다. Grafana Cloud에서 이 기능을 활성화하려면 Grafana 지원팀에 문의하세요.

#### Current User 사전 요구 사항

Grafana 인스턴스에 Microsoft Entra ID 인증이 설정되어 있어야 합니다. [Microsoft Entra ID 인증 문서](../../../setup-grafana/configure-access/configure-authentication/entraid/index.md)를 참고하세요.

#### Azure 앱 등록 설정하기

Grafana 로그인에 사용되는 앱 등록에는 추가 설정이 필요합니다.

**토큰 발급 활성화하기:**

1. Azure 포털에서 앱 등록을 엽니다.
1. 사이드 메뉴에서 **Authentication**을 선택합니다.
1. **Implicit grant and hybrid flows** 아래에서 **Access tokens**와 **ID tokens**를 모두 선택합니다.
1. 변경 사항을 저장합니다.

**API 권한 추가하기:**

1. Azure 포털에서 앱 등록을 엽니다.
1. 사이드 메뉴에서 **API Permissions**를 선택합니다.
1. **Microsoft Graph** 아래에 `openid`, `profile`, `email`, `offline_access` 권한이 있는지 확인합니다.
1. 다음 권한을 추가합니다.
    - **Azure Service Management** > **Delegated permissions** > `user_impersonation`
    - **APIs my organization uses** > **Log Analytics API** 검색 > **Delegated permissions** > `Data.Read`

자세한 내용은 [Azure 문서](https://learn.microsoft.com/en-us/entra/identity-platform/quickstart-configure-app-access-web-apis)를 참고하세요.

**Grafana 범위 업데이트하기:**

Grafana Azure 인증 설정의 `scopes` 섹션을 `.default` 범위를 포함하도록 업데이트합니다.

```
.default openid email profile
```

#### Current User Grafana 서버 설정

Grafana 서버 설정에서 현재 사용자 인증을 활성화합니다.

```ini
[azure]
user_identity_enabled = true
```

기본적으로 이렇게 하면 대체 서비스 자격 증명도 활성화됩니다. 인스턴스 수준에서 대체 자격 증명을 비활성화하려면 다음과 같이 합니다.

```ini
[azure]
user_identity_enabled = true
user_identity_fallback_credentials_enabled = false
```

!!! caution

    `[azure]` 아래의 `forward_settings_to_plugins` 설정을 사용자 지정한 경우 `grafana-azure-monitor-datasource`가 포함되어 있는지 확인합니다. 자세한 내용은 [Managed Identity Grafana 서버 설정](#managed-identity-grafana-server-configuration)을 참고하세요.

#### 제한 사항 및 대체 자격 증명

백그라운드 작업에는 사용자 자격 증명을 사용할 수 없으므로 Current User 인증은 경보, 보고서, 기록된 쿼리 같은 백엔드 기능을 지원하지 않습니다.

이러한 기능을 지원하려면 **대체 서비스 자격 증명**(일반적으로 클라이언트 시크릿이 있는 App Registration)을 설정해야 합니다. 활성화하면 Grafana는 백엔드 작업에 대체 자격 증명을 사용합니다. 대체 자격 증명을 사용하는 작업은 사용자의 권한이 아니라 해당 자격 증명의 권한으로 제한됩니다.

!!! caution

    대체 서비스 자격 증명을 설정하지 않고 Current User 인증을 사용하면 경보 규칙, 기록 규칙, 보고서가 인증 오류로 실패합니다. 자세한 내용은 [경보 문서](../alerting/index.md)를 참고하세요.

!!! note

    Current User 인증을 사용하는 데이터 소스에서는 쿼리 및 리소스 캐싱이 기본적으로 비활성화됩니다.

#### Current User UI 설정

| 설정 | 설명 |
| -------------------------------- | ------------------------------------------------------------------------------------------- |
| **Authentication** | **Current User**를 선택합니다. |
| **Default Subscription** | **Load Subscriptions**를 클릭하여 사용 가능한 구독을 채운 다음 기본 구독을 선택합니다. |
| **Fallback Service Credentials** | 경보 같은 백엔드 기능에 사용할 자격 증명을 활성화하고 설정합니다. |

[Image: Current User 인증으로 설정된 Azure Monitor 데이터 소스](https://grafana.com/media/docs/grafana/data-sources/screenshot-current-user.png)

#### YAML로 Current User 프로비저닝하기

!!! note

    `oauthPassThru` 속성은 Current User 인증에 필수입니다. `disableGrafanaCache` 속성은 사용자가 접근할 수 없는 리소스에 대해 캐시된 응답이 반환되는 것을 방지합니다.

```yaml
apiVersion: 1

datasources:
  - name: Azure Monitor
    type: grafana-azure-monitor-datasource
    access: proxy
    jsonData:
      azureAuthType: currentuser
      oauthPassThru: true
      disableGrafanaCache: true
      subscriptionId: <subscription-id> # Optional, default subscription
    version: 1
```

## 추가 설정 옵션

이러한 설정은 모든 인증 방법에 적용됩니다.

### 일반 설정

| 설정 | 설명 |
| ----------- | ------------------------------------------------------------------------------- |
| **Name** | 패널과 쿼리에서 사용되는 데이터 소스 이름입니다. 예: `azure-monitor-prod`. |
| **Default** | 켜면 이 데이터 소스가 새 패널의 기본 데이터 소스가 됩니다. |

### 쿼리 타임아웃

기본 데이터 소스 타임아웃은 30초입니다. Azure Log Analytics 쿼리는 특히 복잡한 KQL 쿼리, 넓은 시간 범위 또는 여러 작업 영역에 걸친 쿼리의 경우 Azure 측에서 최대 3분이 걸릴 수 있습니다. 쿼리가 `DatasourceError`, `context deadline exceeded` 또는 타임아웃 오류로 실패하면 타임아웃을 늘리세요.

타임아웃을 변경하려면 다음을 수행합니다.

1. Azure Monitor 데이터 소스 설정을 엽니다.
1. 설정 페이지 하단의 **Misc** 섹션으로 스크롤합니다.
1. **Timeout** 값을 설정합니다. `300`(300초/5분) 값이면 Azure Log Analytics 서버 측 최대 쿼리 시간을 수용할 수 있습니다.
1. **Save & test**를 클릭합니다.

!!! caution

    이 타임아웃은 경보 평가에도 영향을 줍니다. 경보 규칙에서 30초를 초과하는 Log Analytics 쿼리를 사용하는 경우 이 설정을 늘려야 하며, 그렇지 않으면 경보 평가가 타임아웃 오류로 실패합니다. 경보의 경우 경보 평가 간격도 쿼리 시간을 수용할 만큼 충분히 긴지 확인하세요.

프로비저닝 파일에서 타임아웃을 설정하려면 `jsonData` 섹션에 `timeout`을 추가합니다.

```yaml
datasources:
  - name: Azure Monitor
    type: grafana-azure-monitor-datasource
    access: proxy
    jsonData:
      timeout: 300
```

### Basic Logs 활성화하기

지원되는 Log Analytics 작업 영역의 [Basic Logs 테이블](https://learn.microsoft.com/en-us/azure/azure-monitor/logs/basic-logs-query?tabs=portal-1)에 대한 쿼리를 허용하려면 **Enable Basic Logs**를 켭니다.

!!! note

    Basic Logs 테이블을 쿼리하면 쿼리 단위로 추가 비용이 발생합니다.

### Batch API 활성화하기

[Azure Monitor Metrics Batch API](https://learn.microsoft.com/en-us/azure/azure-monitor/metrics/migrate-to-batch-api)를 사용하여 단일 요청으로 여러 리소스의 메트릭을 쿼리하려면 **Enable Batch API**를 켭니다. Grafana는 리소스마다 요청을 하나씩 보내는 대신 조건에 맞는 메트릭 쿼리를 그룹화하여 함께 보냅니다. 이렇게 하면 Azure에 대한 호출 수가 줄어들어 쿼리 성능이 향상되고 많은 리소스를 쿼리하는 대시보드에서 스로틀링이 발생할 가능성이 낮아집니다.

!!! note

    이 설정은 `datasources.azureMonitorBatchAPI` 기능 토글이 활성화된 경우에만 사용할 수 있습니다.

Batch API에 대한 요청은 `metrics.monitor.azure.com` 데이터 플레인 엔드포인트로 전송되므로, 이를 사용하려면 구독 범위에서 [Monitoring Reader](https://learn.microsoft.com/en-us/azure/azure-monitor/essentials/rest-api-walkthrough#retrieve-metric-values-multi-dimensional-api) 역할이 필요합니다.

!!! note

    Metrics Batch API에는 월별 무료 허용량이 있으며, 이를 초과하는 추가 호출에는 비용이 발생합니다. 현재 요금은 [Azure Monitor 가격](https://azure.microsoft.com/en-us/pricing/details/monitor/)을 참고하세요.

### Private data source connect(Grafana Cloud 전용)

Grafana Cloud를 사용 중이고 프라이빗 네트워크의 Azure 리소스에 연결해야 하는 경우 Private Data Source Connect(PDC)를 사용합니다.

1. **Private data source connect** 드롭다운을 클릭하여 PDC 설정을 선택합니다.
1. **Manage private data source connect**를 클릭하여 PDC 연결 세부 정보를 확인합니다.

자세한 내용은 [Private data source connect](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/)와 [PDC 설정하기](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/configure-pdc/#configure-grafana-private-data-source-connect-pdc)를 참고하세요.

### 이그젬플러 설정하기

이그젬플러를 설정하여 Azure Monitor 메트릭을 트레이싱 데이터 소스의 트레이스에 연결할 수 있습니다. 이를 통해 메트릭 데이터 포인트에서 관련 트레이스로 직접 이동하여 더 깊이 조사할 수 있습니다.

이그젬플러를 설정하려면 다음을 수행합니다.

1. Azure Monitor 데이터 소스 설정을 엽니다.
1. **Exemplar** 설정 섹션으로 스크롤합니다.
1. **Add**를 클릭합니다.
1. 드롭다운에서 **Data source**를 선택합니다. 데이터 소스는 Tempo, Zipkin, Jaeger, X-Ray 같은 트레이싱 백엔드여야 합니다.
1. (선택 사항) **URL** 레이블을 설정하여 링크를 사용자 지정합니다.
1. **Save & test**를 클릭합니다.

설정한 후에는 지원되는 Azure Monitor 메트릭 시각화에 이그젬플러 링크가 나타나며, 이를 통해 트레이싱 데이터 소스의 해당 트레이스로 이동할 수 있습니다.

## 지원되는 클라우드 이름

데이터 소스를 프로비저닝할 때 다음 `cloudName` 값을 사용합니다.

| Azure 클라우드 | `cloudName` 값 |
| -------------------------------- | ------------------------ |
| Microsoft Azure 퍼블릭 클라우드 | `azuremonitor`(기본값) |
| Microsoft 중국 국가 클라우드 | `chinaazuremonitor` |
| 미국 정부 클라우드 | `govazuremonitor` |

!!! note

    Current User 인증의 경우 클라우드 이름이 다릅니다. 퍼블릭 클라우드에는 `AzureCloud`, 중국 국가 클라우드에는 `AzureChinaCloud`, 미국 정부 클라우드에는 `AzureUSGovernment`를 사용하세요.

## 연결 확인하기

데이터 소스를 설정한 후 **Save & test**를 클릭합니다. 연결에 성공하면 자격 증명이 유효하고 설정된 기본 구독에 접근할 수 있음을 확인하는 메시지가 표시됩니다.

테스트가 실패하면 다음을 확인합니다.

- 자격 증명이 올바른지(테넌트 ID, 클라이언트 ID, 클라이언트 시크릿 또는 인증서 필드)
- ID에 필요한 Azure RBAC 권한이 있는지
- Managed Identity 또는 Workload Identity의 경우 Grafana 서버 설정이 올바른지
- Azure 엔드포인트에 네트워크로 연결할 수 있는지

## 데이터 소스 프로비저닝하기

Grafana 프로비저닝 시스템의 일부로 YAML 파일에서 Azure Monitor 데이터 소스를 정의하고 설정할 수 있습니다.
프로비저닝에 대한 자세한 내용은 [Grafana 프로비저닝](../../../administration/provisioning/index.md#data-sources)을 참고하세요.

### 프로비저닝 빠른 참조

| 인증 방법 | `azureAuthType` 값 | 필수 필드 |
| -------------------------------- | --------------------- | ---------------------------------------------------------------- |
| App Registration(클라이언트 시크릿) | `clientsecret` | `tenantId`, `clientId`, `clientSecret` |
| App Registration(인증서) | `clientcertificate` | `tenantId`, `clientId`, `certificateFormat`, `clientCertificate` |
| Managed Identity | `msi` | 없음(VM ID 사용) |
| Workload Identity | `workloadidentity` | 없음(Pod ID 사용) |
| Current User | `currentuser` | `oauthPassThru: true`, `disableGrafanaCache: true` |

모든 방법은 기본 구독을 설정하는 선택적 `subscriptionId` 필드를 지원합니다.

전체 YAML 예제는 위의 [인증 방법 절](#configure-authentication)을 참고하세요.

## Terraform으로 설정하기

[Grafana Terraform 공급자](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 사용하여 Azure Monitor 데이터 소스를 설정할 수 있습니다. 이 접근 방식을 사용하면 Grafana 설정에 코드형 인프라 워크플로와 버전 관리를 적용할 수 있습니다.

### Terraform 사전 요구 사항

- 설치된 [Terraform](https://www.terraform.io/downloads)
- 적절한 자격 증명으로 설정된 Grafana Terraform 제공자
- Grafana Cloud의 경우: 데이터 소스 권한이 있는 [Cloud 액세스 정책 토큰](https://grafana.com/docs/grafana-cloud/account-management/authentication-and-permissions/access-policies/)

### 제공자 설정

Grafana 인스턴스에 연결하도록 Grafana 제공자를 설정합니다.

```hcl
terraform {
  required_providers {
    grafana = {
      source  = "grafana/grafana"
      version = ">= 2.0.0"
    }
  }
}

# For Grafana Cloud
provider "grafana" {
  url  = "<YOUR_GRAFANA_CLOUD_STACK_URL>"
  auth = "<YOUR_SERVICE_ACCOUNT_TOKEN>"
}

# For self-managed Grafana
# provider "grafana" {
#   url  = "http://localhost:3000"
#   auth = "<API_KEY_OR_SERVICE_ACCOUNT_TOKEN>"
# }
```

### Terraform 예제

다음 예제는 각 인증 방법에 대해 Azure Monitor 데이터 소스를 설정하는 방법을 보여 줍니다.

**App Registration(클라이언트 시크릿):**

```hcl
resource "grafana_data_source" "azure_monitor" {
  type = "grafana-azure-monitor-datasource"
  name = "Azure Monitor"

  json_data_encoded = jsonencode({
    azureAuthType  = "clientsecret"
    cloudName      = "azuremonitor"
    tenantId       = "<TENANT_ID>"
    clientId       = "<CLIENT_ID>"
    subscriptionId = "<SUBSCRIPTION_ID>"
  })

  secure_json_data_encoded = jsonencode({
    clientSecret = "<CLIENT_SECRET>"
  })
}
```

**App Registration(PEM 클라이언트 인증서):**

```hcl
resource "grafana_data_source" "azure_monitor" {
  type = "grafana-azure-monitor-datasource"
  name = "Azure Monitor"

  json_data_encoded = jsonencode({
    azureAuthType     = "clientcertificate"
    cloudName         = "azuremonitor"
    tenantId          = "<TENANT_ID>"
    clientId          = "<CLIENT_ID>"
    certificateFormat = "pem"
    subscriptionId    = "<SUBSCRIPTION_ID>"
  })

  secure_json_data_encoded = jsonencode({
    clientCertificate = "<CERTIFICATE_CONTENT>"
    privateKey        = "<PRIVATE_KEY_CONTENT>"
  })
}
```

**App Registration(PFX 클라이언트 인증서):**

```hcl
resource "grafana_data_source" "azure_monitor" {
  type = "grafana-azure-monitor-datasource"
  name = "Azure Monitor"

  json_data_encoded = jsonencode({
    azureAuthType     = "clientcertificate"
    cloudName         = "azuremonitor"
    tenantId          = "<TENANT_ID>"
    clientId          = "<CLIENT_ID>"
    certificateFormat = "pfx"
    subscriptionId    = "<SUBSCRIPTION_ID>"
  })

  secure_json_data_encoded = jsonencode({
    clientCertificate = "<CERTIFICATE_CONTENT_BASE64_ENCODED>"
    certificatePassword = "<CERTIFICATE_PASSWORD>"
  })
}
```

**Managed Identity:**

```hcl
resource "grafana_data_source" "azure_monitor" {
  type = "grafana-azure-monitor-datasource"
  name = "Azure Monitor"

  json_data_encoded = jsonencode({
    azureAuthType  = "msi"
    subscriptionId = "<SUBSCRIPTION_ID>"
  })
}
```

**Workload Identity:**

```hcl
resource "grafana_data_source" "azure_monitor" {
  type = "grafana-azure-monitor-datasource"
  name = "Azure Monitor"

  json_data_encoded = jsonencode({
    azureAuthType  = "workloadidentity"
    subscriptionId = "<SUBSCRIPTION_ID>"
  })
}
```

**Current User:**

```hcl
resource "grafana_data_source" "azure_monitor" {
  type = "grafana-azure-monitor-datasource"
  name = "Azure Monitor"

  json_data_encoded = jsonencode({
    azureAuthType       = "currentuser"
    oauthPassThru       = true
    disableGrafanaCache = true
    subscriptionId      = "<SUBSCRIPTION_ID>"
  })
}
```

**Basic Logs를 활성화한 경우:**

위의 설정 중 하나에 `basicLogsEnabled = true`를 추가합니다.

```hcl
resource "grafana_data_source" "azure_monitor" {
  type = "grafana-azure-monitor-datasource"
  name = "Azure Monitor"

  json_data_encoded = jsonencode({
    azureAuthType   = "clientsecret"
    cloudName       = "azuremonitor"
    tenantId        = "<TENANT_ID>"
    clientId        = "<CLIENT_ID>"
    subscriptionId  = "<SUBSCRIPTION_ID>"
    basicLogsEnabled = true
  })

  secure_json_data_encoded = jsonencode({
    clientSecret = "<CLIENT_SECRET>"
  })
}
```

Grafana Terraform 공급자에 대한 자세한 내용은 [공급자 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs)와 [`grafana_data_source` 리소스](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/data_source)를 참고하세요.
