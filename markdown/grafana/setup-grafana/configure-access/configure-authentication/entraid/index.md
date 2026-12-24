<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/entraid/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Microsoft Entra ID OAuth 인증 설정하기

Microsoft Entra ID 인증을 사용하면 Microsoft Entra ID(이전 이름은 Azure Active Directory) 테넌트를 Grafana의 ID 공급자로 사용할 수 있습니다. Entra ID 애플리케이션 역할을 사용하여 Azure Portal에서 사용자와 그룹을 Grafana 역할에 할당할 수 있습니다.

!!! caution

    Microsoft Entra ID와 다른 인증 공급자(Grafana.com 등)에서 같은 이메일 주소를 사용하는 경우 사용자가 올바르게 연결되도록 추가 설정을 해야 합니다.

    자세한 내용은 [같은 이메일 주소로 서로 다른 ID 공급자에 로그인하기](../index.md#using-the-same-email-address-to-login-with-different-identity-providers)를 참고하세요.

## Microsoft Entra ID에 애플리케이션 등록하기

Entra ID OAuth를 활성화하려면 애플리케이션을 Entra ID에 등록합니다.

1. [Azure 포털](https://portal.azure.com)에 로그인한 다음 사이드 메뉴에서 **Microsoft Entra ID**를 클릭합니다.

1. 둘 이상의 테넌트에 접근할 수 있으면 오른쪽 위에서 계정을 선택합니다. 세션을 사용하려는 Entra ID 테넌트로 설정합니다.

1. 사이드 메뉴의 **Manage**에서 **App Registrations** > **New Registration**을 클릭합니다. 설명이 담긴 이름을 입력합니다.

1. **Redirect URI**에서 앱 유형 **Web**을 선택합니다.

1. 리디렉션 URL `https://<grafana domain>/login/azuread`와 `https://<grafana domain>`을 추가한 다음 **Register**를 클릭합니다. 앱의 **Overview** 페이지가 열립니다.

1. **Application ID**를 기록해 둡니다. 이것이 OAuth 클라이언트 ID입니다.

1. 위쪽 메뉴에서 **Endpoints**를 클릭합니다.
    - **OAuth 2.0 authorization endpoint (v2)** URL을 기록해 둡니다. 이것이 권한 부여 URL입니다.
    - **OAuth 2.0 token endpoint (v2)**를 기록해 둡니다. 이것이 토큰 URL입니다.

1. 사이드 메뉴에서 **Certificates & secrets**를 클릭한 다음 사용하려는 지원되는 클라이언트 인증 옵션 아래에 새 항목을 추가합니다. 다음은 지원되는 클라이언트 인증 옵션과 각각의 설정 단계입니다.
    - **클라이언트 시크릿**
        1. **Client secrets**에 다음 설정으로 새 항목을 추가합니다.
            - Description: Grafana OAuth 2.0
            - Expires: 만료 기간을 선택합니다.

        1. **Add**를 클릭한 다음 키의 **Value**를 복사합니다. 이것이 OAuth 2.0 클라이언트 시크릿입니다.

        !!! note

            **Secret ID** 필드가 아니라 **Value** 필드의 문자열을 복사해야 합니다.

        1. 이 방법이 작동하려면 Grafana 서버 설정에서 `[auth.azuread]` 아래의 `client_authentication`을 `client_secret_post`로 설정해야 합니다.

    - **페더레이션 자격 증명**
        - ***관리 ID***
            1. 관리 ID를 페더레이션 자격 증명으로 설정하는 방법에 대한 전체 가이드는 [관리 ID를 신뢰하도록 애플리케이션 설정하기(미리 보기)](https://learn.microsoft.com/en-us/entra/workload-id/workload-identity-federation-config-app-trust-managed-identity?tabs=microsoft-entra-admin-center)를 참고하세요.
                Federated credentials에 다음 설정으로 새 항목을 추가합니다.
                - Federated credential scenario: **Other issuer**를 선택합니다.
                - Issuer: Microsoft Entra ID 기관의 OAuth 2.0 / OIDC 발급자 URL입니다. 예: `https://login.microsoftonline.com/{tenantID}/v2.0`.
                - Subject identifier: 관리 ID의 객체(보안 주체) ID GUID입니다.
                - Name: 자격 증명을 설명하는 고유한 이름입니다.
                - Description: Grafana OAuth.
                - Audience: 외부 토큰에 나타나야 하는 대상 값입니다. 퍼블릭 클라우드의 경우 `api://AzureADTokenExchange`입니다. 사용 가능한 대상의 전체 목록은 언급한 문서를 참고하세요.

            1. **Add**를 클릭한 다음 관리 ID 클라이언트 ID와 페더레이션 자격 증명 Audience 값을 복사합니다. 이것이 OAuth 2.0 페더레이션 자격 증명입니다.

            1. 이 방법이 작동하려면 Grafana 서버 설정에서 `[auth.azuread]` 아래의 `client_authentication`을 `managed_identity`로 설정해야 합니다.

            !!! note

                페더레이션 자격 증명으로서의 관리 ID는 Azure에서 호스팅되는 워크로드에만 적용할 수 있습니다.

                Entra ID 애플리케이션에는 사용자가 할당한 관리 ID만 페더레이션 자격 증명으로 추가할 수 있습니다.

        - ***워크로드 ID(K8s/AKS)***
            1. 워크로드 ID의 페더레이션 자격 증명을 설정하는 방법에 대한 전체 가이드는 [Entra ID 애플리케이션의 페더레이션 ID 자격 증명](https://azure.github.io/azure-workload-identity/docs/topics/federated-identity-credential.html#azure-portal-ui)을 참고하세요.
                Federated credentials에 다음 설정으로 새 항목을 추가합니다.
                - Federated credential scenario: **Kubernetes accessing Azure resources**를 선택합니다.
                - [클러스터 발급자 URL](https://learn.microsoft.com/en-us/azure/aks/use-oidc-issuer#get-the-oidc-issuer-url): 클러스터가 통합된 OIDC 발급자 URL입니다. 예: `https://{region}.oic.prod-aks.azure.com/{tenant_id}/{uuid}`.
                - Namespace: Grafana 배포의 네임스페이스입니다. 예: `grafana`.
                - Service account name: Grafana 배포의 서비스 계정 이름입니다. 예: `grafana`.
                - Subject identifier: OIDC 토큰의 예상 ID(주체 클레임)로, Azure가 요청하는 워크로드에 대한 토큰 발급을 검증하고 승인하는 데 사용합니다. 예: `system:serviceaccount:grafana:grafana`.
                - Name: 자격 증명을 설명하는 고유한 이름입니다.
                - Description: Grafana OAuth.
                - Audience: 외부 토큰에 나타나야 하는 대상 값입니다. 퍼블릭 클라우드의 경우 `api://AzureADTokenExchange`입니다. 사용 가능한 대상의 전체 목록은 언급한 문서를 참고하세요.

            1. 이 방법이 작동하려면 Grafana 서버 설정에서 `[auth.azuread]` 아래의 `client_authentication`(환경 변수 `GF_AUTH_AZUREAD_CLIENT_AUTHENTICATION`)을 `workload_identity`로 설정해야 합니다.

            1. 이 방법이 작동하도록 선택적으로 Grafana 서버 설정에서 `[auth.azuread]` 아래의 `workload_identity_token_file`을 `$__env{AZURE_FEDERATED_TOKEN_FILE}`로 설정할 수 있습니다. 또는 환경 변수 `GF_AUTH_AZUREAD_WORKLOAD_IDENTITY_TOKEN_FILE="${AZURE_FEDERATED_TOKEN_FILE}"`로 설정할 수도 있습니다. 설정하지 않으면 Grafana는 기본적으로 레거시 경로 `/var/run/secrets/azure/tokens/azure-identity-token`을 사용합니다.

            1. 이 방법이 작동하려면 Grafana 서버 설정에서 `[auth.azuread]` 아래의 `client_id`(환경 변수 `GF_AUTH_AZUREAD_CLIENT_ID`)를 설정해야 합니다. 이 값은 Entra ID/Entra ID App Registration의 애플리케이션(클라이언트) ID와 일치해야 합니다.

            1. 이 방법이 작동하려면 Grafana 서버 설정에서 `[auth.azuread]` 아래의 `token_url`(환경 변수 `GF_AUTH_AZUREAD_TOKEN_URL`)을 `https://login.microsoftonline.com/{tenantID}/oauth2/v2.0/token`으로 설정해야 합니다.

            1. 이 방법이 작동하려면 Grafana 서버 설정에서 `[auth.azuread]` 아래의 `auth_url`(환경 변수 `GF_AUTH_AZUREAD_AUTH_URL`)을 `https://login.microsoftonline.com/{tenantID}/oauth2/v2.0/authorize`로 설정해야 합니다.

            1. 이 방법이 작동하려면 Grafana 서버 설정에서 `[auth.azuread]` 아래의 `federated_credential_audience`(환경 변수 `GF_AUTH_AZUREAD_FEDERATED_CREDENTIAL_AUDIENCE`)를 `api://AzureADTokenExchange`로 설정해야 합니다.

        !!! note

            페더레이션 자격 증명으로서의 관리 ID는 Azure에서 호스팅되는 워크로드에만 적용할 수 있습니다.

            Entra ID 애플리케이션에는 사용자가 할당한 관리 ID만 페더레이션 자격 증명으로 추가할 수 있습니다.

1. [Azure Portal을 사용](#configure-application-roles-for-grafana-in-the-azure-portal)하거나 [매니페스트 파일을 사용](#configure-application-roles-for-grafana-in-the-manifest-file)하여 Grafana에 필요한 애플리케이션 역할을 정의합니다.

1. **Microsoft Entra ID**로 이동한 다음 **Manage** 아래의 **Enterprise Applications**로 이동합니다.

1. 애플리케이션을 검색하여 클릭합니다.

1. **Users and Groups**를 클릭합니다.
1. **Add user/group**을 클릭하여 Grafana 역할에 사용자나 그룹을 추가합니다.

!!! note

    그룹을 Grafana 역할에 할당할 때는 사용자가 그룹의 직접 구성원인지 확인하세요. Entra ID 측의 제한으로 인해 중첩된 그룹의 사용자는 Grafana에 접근할 수 없습니다. 자세한 내용은 [Microsoft Entra 서비스 한도 및 제한](https://learn.microsoft.com/en-us/entra/identity/users/directory-service-limits-restrictions)을 참고하세요.

### Microsoft Entra ID 포털에서 Grafana의 애플리케이션 역할 설정하기

이 섹션에서는 Entra ID Portal 안에서 Grafana의 기본 애플리케이션 역할을 설정하는 방법을 설명합니다. 자세한 내용은 [애플리케이션에 앱 역할을 추가하고 토큰으로 받기](https://learn.microsoft.com/en-us/entra/identity-platform/howto-add-app-roles-in-apps)를 참고하세요.

1. **App Registrations**로 이동하여 애플리케이션을 검색하고 클릭합니다.

1. **App roles**를 클릭한 다음 **Create app role**을 클릭합니다.

1. 각 Grafana 역할(Viewer, Editor, Admin)에 해당하는 역할을 정의합니다.
    1. 역할의 **Display name**을 선택합니다. 예를 들어 "Grafana Editor"입니다.

    1. **Allowed member types**를 **Users/Groups**로 설정합니다.

    1. **Value** 필드가 Grafana 역할 이름과 일치하는지 확인합니다. 예를 들어 "Editor"입니다.

    1. 역할의 **Description**을 선택합니다. 예를 들어 "Grafana Editor Users"입니다.

    1. **Apply**를 클릭합니다.

### 매니페스트 파일에서 Grafana의 애플리케이션 역할 설정하기

매니페스트 파일에서 Grafana의 애플리케이션 역할을 설정하려면 다음 단계를 완료합니다.

1. **App Registrations**로 이동하여 애플리케이션을 검색하고 클릭합니다.

1. **Manifest**를 클릭합니다.

1. 각 역할에 범용 고유 식별자(UUID)를 추가합니다.

!!! note

    모든 역할에는 [범용 고유 식별자](https://en.wikipedia.org/wiki/Universally_unique_identifier)가 필요하며, Linux에서는 `uuidgen`으로, Windows에서는 Microsoft PowerShell의 `New-Guid`로 생성할 수 있습니다.

1. 매니페스트 파일에서 각 "SOME_UNIQUE_ID"를 생성한 ID로 바꿉니다.

    ```json
    	"appRoles": [
    			{
    				"allowedMemberTypes": [
    					"User"
    				],
    				"description": "Grafana org admin Users",
    				"displayName": "Grafana Org Admin",
    				"id": "SOME_UNIQUE_ID",
    				"isEnabled": true,
    				"lang": null,
    				"origin": "Application",
    				"value": "Admin"
    			},
    			{
    				"allowedMemberTypes": [
    					"User"
    				],
    				"description": "Grafana read only Users",
    				"displayName": "Grafana Viewer",
    				"id": "SOME_UNIQUE_ID",
    				"isEnabled": true,
    				"lang": null,
    				"origin": "Application",
    				"value": "Viewer"
    			},
    			{
    				"allowedMemberTypes": [
    					"User"
    				],
    				"description": "Grafana Editor Users",
    				"displayName": "Grafana Editor",
    				"id": "SOME_UNIQUE_ID",
    				"isEnabled": true,
    				"lang": null,
    				"origin": "Application",
    				"value": "Editor"
    			}
    		],
    ```

1. **Save**를 클릭합니다.

### 서버 관리자 권한 할당하기

애플리케이션 역할 `GrafanaAdmin`을 사용하여 사용자에게 서버 관리자 권한을 부여합니다. 이는 일부 사용자에게 서버 관리자 권한을 부여하려는 경우에 유용합니다.

Grafana는 또한 사용자에게 기본 조직의 `Admin` 역할을 할당합니다.

이 기능이 작동하려면 `[auth.azuread]` 아래의 `allow_assign_grafana_admin` 설정을 `true`로 설정합니다.
이 설정이 `false`이면 사용자에게 기본 조직의 `Admin` 역할이 할당되지만 서버 관리자 권한은 부여되지 않습니다.

```json
{
  "allowedMemberTypes": ["User"],
  "description": "Grafana server admin Users",
  "displayName": "Grafana Server Admin",
  "id": "SOME_UNIQUE_ID",
  "isEnabled": true,
  "lang": null,
  "origin": "Application",
  "value": "GrafanaAdmin"
}
```

## Grafana UI로 Entra ID 인증 클라이언트 설정하기

애플리케이션을 Entra Id에 등록한 후 Grafana 관리자는 Grafana 안에서 Grafana UI를 사용하여 Entra ID OAuth 클라이언트를 설정할 수 있습니다. 이렇게 하려면 **Administration > Authentication > Entra ID** 페이지로 이동하여 양식을 작성합니다. Grafana 설정 파일에 현재 설정이 있으면 양식이 해당 값으로 미리 채워집니다. 그렇지 않으면 기본값이 표시됩니다.

양식을 작성한 후 **Save**를 클릭하여 설정을 저장합니다. 저장에 성공하면 Grafana가 새 설정을 적용합니다.

UI에서 변경한 내용을 기본값으로 재설정해야 하는 경우 **Reset**을 클릭합니다. 변경 내용을 재설정하면 Grafana는 Grafana 설정 파일의 설정(설정이 있는 경우) 또는 기본값을 적용합니다.

!!! note

    Grafana를 고가용성 모드로 실행하는 경우 설정 변경이 모든 Grafana 인스턴스에 즉시 적용되지 않을 수 있습니다. 설정이 모든 Grafana 인스턴스에 전파될 때까지 몇 분 정도 기다려야 할 수 있습니다.

## Terraform 공급자로 Entra ID 인증 클라이언트 설정하기

```terraform
resource "grafana_sso_settings" "azuread_sso_settings" {
  provider_name = "azuread"
  oauth2_settings {
    name                          = "Entra ID"
    auth_url                      = "https://login.microsoftonline.com/TENANT_ID/oauth2/v2.0/authorize"
    token_url                     = "https://login.microsoftonline.com/TENANT_ID/oauth2/v2.0/token"
    client_authentication         = "CLIENT_AUTHENTICATION_OPTION"
    client_id                     = "APPLICATION_ID"
    client_secret                 = "CLIENT_SECRET"
    managed_identity_client_id    = "MANAGED_IDENTITY_CLIENT_ID"
    federated_credential_audience = "FEDERATED_CREDENTIAL_AUDIENCE"
    allow_sign_up                 = true
    auto_login                    = false
    scopes                        = "openid email profile"
    allowed_organizations         = "TENANT_ID"
    role_attribute_strict         = false
    allow_assign_grafana_admin    = false
    skip_org_role_sync            = false
    use_pkce                      = true
    custom = {
      domain_hint = "contoso.com"
      force_use_graph_api = "true"
    }
  }
}
```

`grafana_sso_settings` 리소스 사용에 대한 전체 레퍼런스는 [Terraform Registry](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/sso_settings)를 참고하세요.

## Grafana 설정 파일로 Entra ID 인증 클라이언트 설정하기

[Grafana 설정 파일](../../../configure-grafana/index.md#configuration-file-location)에 접근할 수 있는지 확인합니다.

### Grafana에서 Entra ID OAuth 활성화하기

[Grafana 설정 파일](../../../configure-grafana/index.md#configuration-file-location)에 다음을 추가합니다.

```
[auth.azuread]
name = Entra ID
enabled = true
allow_sign_up = true
auto_login = false
client_authentication = CLIENT_AUTHENTICATION_OPTION
client_id = APPLICATION_ID
client_secret = CLIENT_SECRET
managed_identity_client_id = MANAGED_IDENTITY_CLIENT_ID
federated_credential_audience = FEDERATED_CREDENTIAL_AUDIENCE
scopes = openid email profile
auth_url = https://login.microsoftonline.com/TENANT_ID/oauth2/v2.0/authorize
token_url = https://login.microsoftonline.com/TENANT_ID/oauth2/v2.0/token
allowed_domains =
allowed_groups =
allowed_organizations = TENANT_ID
role_attribute_strict = false
allow_assign_grafana_admin = false
skip_org_role_sync = false
use_pkce = true
```

다음 환경 변수를 사용하여 `client_authentication`, `client_id`, `client_secret`, `managed_identity_client_id`, `federated_credential_audience`를 설정할 수도 있습니다.

```
GF_AUTH_AZUREAD_CLIENT_AUTHENTICATION
GF_AUTH_AZUREAD_CLIENT_ID
GF_AUTH_AZUREAD_CLIENT_SECRET
GF_AUTH_AZUREAD_MANAGED_IDENTITY_CLIENT_ID
GF_AUTH_AZUREAD_FEDERATED_CREDENTIAL_AUDIENCE
```

!!! note

    Azure 애플리케이션의 Redirect URL에 Grafana [root_url](../../../configure-grafana/index.md#root_url)이 설정되어 있는지 확인합니다.

### 새로 고침 토큰 설정하기

사용자가 OAuth 공급자를 사용하여 로그인하면 Grafana는 접근 토큰이 만료되지 않았는지 확인합니다. 접근 토큰이 만료되면 Grafana는 제공된 새로 고침 토큰(있는 경우)을 사용하여 새 접근 토큰을 얻습니다.

Grafana는 새로 고침 토큰을 사용하여 사용자가 다시 로그인하지 않아도 새 접근 토큰을 얻습니다. 새로 고침 토큰이 없으면 Grafana는 접근 토큰이 만료된 후 사용자를 시스템에서 로그아웃시킵니다.

Grafana v10.1.0부터 Entra ID 공급자에서는 새로 고침 토큰 가져오기와 접근 토큰 만료 확인이 기본적으로 활성화되어 있습니다. 접근 토큰 만료 확인을 비활성화하려면 `use_refresh_token` 설정 값을 `false`로 설정합니다.

!!! note

    `accessTokenExpirationCheck` 기능 토글은 Grafana v10.3.0에서 제거되었으며, 새로 고침 토큰 가져오기와 접근 토큰 만료 확인을 설정하는 데 대신 `use_refresh_token` 설정 값이 사용됩니다.

### 허용된 테넌트 설정하기

하나 이상의 테넌트의 구성원인 인증된 사용자로 접근을 제한하려면 `allowed_organizations`를
*쉼표*나 *공백으로 구분된* 테넌트 ID 목록으로 설정합니다. 테넌트 ID는 Azure 포털의 **Microsoft Entra ID -> Overview**에서 찾을 수 있습니다.

Entra ID에 외부 ID가 포함되어 있으면 모든 페더레이션 사용자의 루트 디렉터리 테넌트 ID를 포함해야 합니다.

예를 들어 ID가 `8bab1c86-8fba-33e5-2089-1d1c80ec267d`인 테넌트 `example`의 구성원에게만 접근 권한을 부여하려면 다음과 같이 설정합니다.

```
allowed_organizations = 8bab1c86-8fba-33e5-2089-1d1c80ec267d
```

### 허용된 그룹 설정하기

Microsoft Entra ID 그룹을 사용하여 Grafana에 대한 사용자 접근을 제한할 수 있습니다. Entra ID의 그룹 관리에 대한 자세한 내용은 [Microsoft Entra 그룹 및 그룹 멤버십 관리하기](https://learn.microsoft.com/en-us/entra/fundamentals/how-to-manage-groups)를 참고하세요.

하나 이상의 Entra ID 그룹의 구성원인 인증된 사용자로 접근을 제한하려면 `allowed_groups`를
*쉼표*나 *공백으로 구분된* 그룹 객체 ID 목록으로 설정합니다.

1. Azure 포털에서 특정 그룹의 객체 ID를 찾으려면 **Microsoft Entra ID > Manage > Groups**로 이동합니다.

    그룹을 클릭한 다음 **Properties**를 클릭하면 그룹의 객체 ID를 찾을 수 있습니다. 객체 ID는 **Object ID** 아래에 표시됩니다. 객체 ID가 `8bab1c86-8fba-33e5-2089-1d1c80ec267d`인 그룹 `example`의 구성원에게만 접근 권한을 부여하려면 다음과 같이 설정합니다.

    ```
      allowed_groups = 8bab1c86-8fba-33e5-2089-1d1c80ec267d
    ```

1. [Azure Portal에서](#configure-group-membership-claims-on-the-azure-portal) 또는 [매니페스트 파일에서](#configure-group-membership-claim-in-the-manifest-file) Entra ID 앱 등록의 토큰에 [그룹 어트리뷰트](https://learn.microsoft.com/en-us/entra/identity-platform/optional-claims#configure-groups-optional-claims)를 추가하도록 활성화해야 합니다.

#### Azure Portal에서 그룹 멤버십 클레임 설정하기

토큰에 `groups` 클레임이 포함되도록 하려면 Azure Portal UI를 통해 또는 매니페스트 파일을 편집하여 토큰 설정에 `groups` 클레임을 추가합니다.

Azure Portal UI에서 그룹 멤버십 클레임을 설정하려면 다음 단계를 완료합니다.

1. **App Registrations** 페이지로 이동하여 애플리케이션을 선택합니다.
1. 사이드 메뉴의 **Manage**에서 **Token configuration**을 선택합니다.
1. **Add groups claim**을 클릭하고 사용 사례에 맞는 옵션을 선택합니다(예: **Security groups** 및 **Groups assigned to the application**).

자세한 내용은 [그룹 선택적 클레임 설정하기](https://learn.microsoft.com/en-us/entra/identity-platform/optional-claims#configure-groups-optional-claims)를 참고하세요.

!!! note

    사용자가 200개가 넘는 그룹의 구성원이면 Entra ID는 토큰에 그룹 클레임을 내보내지 않고 대신 그룹 초과 클레임을 내보냅니다. 그룹 초과 클레임을 설정하려면 [그룹 할당이 200개를 넘는 사용자](#users-with-over-200-group-assignments)를 참고하세요.

#### 매니페스트 파일에서 그룹 멤버십 클레임 설정하기

1. **App Registrations**로 이동하여 애플리케이션을 검색하고 클릭합니다.

1. **Manifest**를 클릭합니다.

1. 매니페스트 파일의 루트에 다음을 추가합니다.

    ```
    "groupMembershipClaims": "ApplicationGroup, SecurityGroup"
    ```

### 허용된 도메인 설정하기

`allowed_domains` 옵션은 특정 도메인에 속한 사용자로 접근을 제한합니다. 도메인은 공백이나 쉼표로 구분합니다. 예를 들면 다음과 같습니다.

```
allowed_domains = mycompany.com mycompany.org
```

### PKCE

IETF의 [RFC 7636](https://datatracker.ietf.org/doc/html/rfc7636)은
"proof key for code exchange"(PKCE)를 도입했으며, 이는 일부 형태의
권한 부여 코드 가로채기 공격에 대한 추가 보호를 제공합니다.
PKCE는 [OAuth 2.1](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-03)에서 필수가 됩니다.

> `[auth.azuread]` 섹션에서 `use_pkce`를 `false`로 설정하여 Grafana에서 PKCE를 비활성화할 수 있습니다.

### 자동 로그인 설정하기

로그인 화면을 건너뛰고 자동으로 로그인하려면 "auto_login" 기능을 활성화합니다.
여러 인증 공급자가 자동 로그인을 사용하도록 설정되어 있으면 이 설정은 무시됩니다.

```
auto_login = true
```

### 팀 동기화

!!! note

    [Grafana Enterprise](../../../../introduction/grafana-enterprise.md)와 일부 Grafana Cloud 요금제 고객이 사용할 수 있습니다. 가격 정보는 [가격](https://grafana.com/pricing/)을 방문하거나 영업 팀에 문의하세요.

팀 동기화를 사용하면 사용자가 올바른 팀에 자동으로 추가되도록 Entra ID 그룹을 Grafana의 팀에
매핑할 수 있습니다.

Entra ID 그룹은 `8bab1c86-8fba-33e5-2089-1d1c80ec267d` 같은 그룹 객체 ID로 참조할 수 있습니다.

더 알아보려면 [팀 동기화](../../configure-team-sync.md) 문서를 참고하세요.

## 조직 역할 동기화 건너뛰기

Entra ID 인증이 사용자 역할과 조직 멤버십을 동기화하지 않게 하고 Entra ID의 조직 역할 동기화를 막으려면 `skip_org_role_sync`를 `true`로 설정합니다. Grafana 안에서 사용자의 조직 역할을 관리하려는 경우나 조직 역할이 다른 공급자에서 동기화되는 경우에 사용합니다.
자세한 내용은 [Grafana 설정하기](../../../configure-grafana/index.md#authazuread)를 참고하세요.

```ini
[auth.azuread]
# ..
# prevents the sync of org roles from Entra ID
skip_org_role_sync = true
```

## 설정 옵션

다음 표는 다양한 Entra ID 설정 옵션을 간략히 설명합니다. Grafana의 다른 설정과 마찬가지로 이러한 옵션을 환경 변수로 적용할 수 있습니다. 자세한 내용은 [환경 변수로 설정 재정의하기](../../../configure-grafana/index.md#override-configuration-with-environment-variables)를 참고하세요.

| 설정 | 필수 | Cloud에서 지원 | 설명 | 기본값 |
| ------------------------------- | -------- | ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| `enabled` | 아니요 | 예 | Entra ID 인증을 활성화합니다. | `false` |
| `name` | 아니요 | 예 | Grafana 사용자 인터페이스에서 Entra ID 인증을 가리키는 이름입니다. | `OAuth` |
| `icon` | 아니요 | 예 | Grafana 사용자 인터페이스에서 Entra ID 인증에 사용되는 아이콘입니다. | `signin` |
| `client_authentication` | 예 | 예 | 토큰 엔드포인트에 인증하는 데 사용되는 클라이언트 인증 방법을 정의합니다. 지원되는 값: `none`, `client_secret_post`, `managed_identity` 또는 `workload_identity`. | |
| `workload_identity_token_file` | 아니요 | 예 | OAuth2 공급자에 인증하는 데 사용되는 토큰 파일의 경로입니다. `client_authentication`이 `workload_identity`로 설정된 경우에만 필요합니다. 토큰 파일에는 Kubernetes가 프로젝션한 서비스 계정 토큰이 들어 있습니다. `AZURE_FEDERATED_TOKEN_FILE` 환경 변수와 같은 값이어야 합니다. | `/var/run/secrets/azure/tokens/azure-identity-token` |
| `federated_credential_audience` | 아니요 | 예 | OAuth2 앱의 페더레이션 ID 자격 증명의 대상입니다. `client_authentication`이 `managed_identity` 또는 `workload_identity`로 설정된 경우 필수입니다. 퍼블릭 클라우드의 경우 일반적으로 `api://AzureADTokenExchange`입니다. | `api://AzureADTokenExchange` |
| `client_id` | 예 | 예 | 앱의 클라이언트 ID입니다(**App registration** 대시보드의 `Application (client) ID`). | |
| `client_secret` | 예 | 예 | 앱의 클라이언트 시크릿입니다. | |
| `auth_url` | 예 | 예 | Entra ID OAuth2 공급자의 권한 부여 엔드포인트입니다. | |
| `token_url` | 예 | 예 | OAuth2 접근 토큰을 얻는 데 사용되는 엔드포인트입니다. | |
| `token_exchange_timeout` | 아니요 | 예 | OAuth 토큰 교환 요청의 타임아웃(초)입니다. `0`으로 설정하거나 설정하지 않으면 기본값은 `15`초입니다. | `15` |
| `auth_style` | 아니요 | 예 | OAuth2 공급자에 ID 토큰을 요청할 때 사용할 [OAuth2 AuthStyle](https://pkg.go.dev/golang.org/x/oauth2#AuthStyle)의 이름입니다. `client_id`와 `client_secret`이 Oauth2 공급자로 전송되는 방식을 결정합니다. 사용 가능한 값은 `AutoDetect`, `InParams`, `InHeader`입니다. | `AutoDetect` |
| `scopes` | 아니요 | 예 | 쉼표나 공백으로 구분된 OAuth2 스코프의 목록입니다. | `openid email profile` |
| `allow_sign_up` | 아니요 | 예 | Entra ID 로그인을 통한 Grafana 사용자 생성을 제어합니다. `false`로 설정하면 기존 Grafana 사용자만 Entra ID로 로그인할 수 있습니다. | `true` |
| `auto_login` | 아니요 | 예 | `true`로 설정하면 사용자가 로그인 화면을 건너뛰고 자동으로 로그인할 수 있습니다. 여러 인증 공급자가 자동 로그인을 사용하도록 설정하면 이 설정은 무시됩니다. | `false` |
| `login_prompt` | 아니요 | 예 | 사용자가 Entra ID로 로그인할 때의 사용자 상호 작용 유형을 나타냅니다. 사용 가능한 값은 `login`, `consent`, `select_account`입니다. | |
| `role_attribute_strict` | 아니요 | 예 | `role_attribute_path` 또는 `org_mapping`을 사용하여 Grafana 조직 역할을 추출할 수 없는 경우 사용자 로그인을 거부하려면 `true`로 설정합니다. 사용자 역할 매핑에 대한 자세한 내용은 [역할 매핑하기](#map-roles)를 참고하세요. | `false` |
| `org_attribute_path` | 아니요 | 아니요 | Grafana 조직에서 역할로의 조회에 사용할 [JMESPath](http://jmespath.org/examples.html) 표현식입니다. Grafana는 먼저 OAuth2 ID 토큰을 사용하여 표현식을 평가합니다. 값이 반환되지 않으면 UserInfo 엔드포인트에서 얻은 사용자 정보를 사용하여 표현식을 평가합니다. 평가 결과는 `org_mapping`에 따라 조직 역할에 매핑됩니다. 조직에서 역할로의 매핑에 대한 자세한 내용은 [조직 역할 매핑 예제](#org-roles-mapping-example)를 참고하세요. | |
| `org_mapping` | 아니요 | 아니요 | 쉼표나 공백으로 구분된 `<ExternalOrgName>:<OrgIdOrName>:<Role>` 매핑의 목록입니다. 값은 "모든 사용자"를 의미하는 `*`일 수 있습니다. Role은 선택 사항이며 `None`, `Viewer`, `Editor`, `Admin` 값을 가질 수 있습니다. 외부 조직에서 역할로의 매핑에 대한 자세한 내용은 [조직 역할 매핑 예제](#org-roles-mapping-example)를 참고하세요. | |
| `allow_assign_grafana_admin` | 아니요 | 아니요 | Grafana 서버 관리자 역할을 자동으로 동기화하려면 `true`로 설정합니다. 활성화된 경우 Entra ID 사용자의 앱 역할이 `GrafanaAdmin`이면 Grafana는 사용자에게 서버 관리자 권한과 조직 관리자 역할을 부여합니다. 비활성화된 경우 사용자는 조직 관리자 역할만 받습니다. 사용자 역할 매핑에 대한 자세한 내용은 [역할 매핑하기](#map-roles)를 참고하세요. | `false` |
| `skip_org_role_sync` | 아니요 | 예 | 사용자 역할의 자동 동기화를 중지하려면 `true`로 설정합니다. 이렇게 하면 Grafana 안에서 사용자의 조직 역할을 직접 설정할 수 있습니다. | `false` |
| `allowed_groups` | 아니요 | 예 | 쉼표나 공백으로 구분된 그룹의 목록입니다. 로그인하려면 사용자가 하나 이상의 그룹의 구성원이어야 합니다. `allowed_groups`를 설정하는 경우 [Azure Portal에서 그룹 멤버십 클레임 설정하기](#configure-group-membership-claims-on-the-azure-portal)에 따라 `groups` 클레임을 포함하도록 Entra ID도 설정해야 합니다. | |
| `allowed_organizations` | 아니요 | 예 | 쉼표나 공백으로 구분된 Azure 테넌트 식별자의 목록입니다. 로그인하려면 사용자가 하나 이상의 테넌트의 구성원이어야 합니다. | |
| `allowed_domains` | 아니요 | 예 | 쉼표나 공백으로 구분된 도메인의 목록입니다. 로그인하려면 사용자가 하나 이상의 도메인에 속해야 합니다. | |
| `domain_hint` | 아니요 | 예 | 페더레이션 디렉터리에 있는 사용자의 영역입니다. 사용자가 Entra ID 로그인 페이지에서 거치는 이메일 기반 검색 과정을 건너뛰어 조금 더 간소화된 사용자 경험을 제공합니다. 자세한 정보는 [여기](https://learn.microsoft.com/en-us/entra/identity-platform/v2-protocols-oidc#send-the-sign-in-request)에서 확인하세요. | |
| `tls_skip_verify_insecure` | 아니요 | 아니요 | `true`로 설정하면 클라이언트는 서버가 제시하는 모든 인증서와 그 인증서의 모든 호스트 이름을 받아들입니다. 이 모드는 SSL/TLS를 중간자 공격에 취약하게 만들므로 *테스트에만 사용해야 합니다*. | `false` |
| `tls_client_cert` | 아니요 | 아니요 | 인증서의 경로입니다. | |
| `tls_client_key` | 아니요 | 아니요 | 키의 경로입니다. | |
| `tls_client_ca` | 아니요 | 아니요 | 신뢰할 수 있는 인증 기관 목록의 경로입니다. | |
| `use_pkce` | 아니요 | 예 | [PKCE(Proof Key for Code Exchange)](https://datatracker.ietf.org/doc/html/rfc7636)를 사용하려면 `true`로 설정합니다. Grafana는 SHA256 기반 `S256` 챌린지 방법과 128바이트(base64url 인코딩) 코드 검증자를 사용합니다. | `true` |
| `use_refresh_token` | 아니요 | 예 | 새로 고침 토큰을 사용하고 접근 토큰 만료를 확인하도록 활성화합니다. 활성화하면 Grafana는 스코프 목록에 `offline_access` 스코프를 자동으로 추가합니다. | `true` |
| `force_use_graph_api` | 아니요 | 예 | 항상 `id_token` 대신 Microsoft Graph API에서 그룹을 가져오려면 `true`로 설정합니다. 사용자가 200개가 넘는 그룹에 속해 있으면 이 설정과 관계없이 Microsoft Graph API를 사용하여 그룹을 가져옵니다. | `false` |
| `signout_redirect_url` | 아니요 | 예 | 사용자가 로그아웃한 후 리디렉션할 URL입니다. |

## 일반적인 문제 해결

다음은 Grafana에서 Entra ID 인증을 설정할 때 발생할 수 있는 몇 가지 일반적인 문제와 특이 사항입니다.

### 그룹 할당이 200개를 넘는 사용자

토큰 크기가 HTTP 헤더 크기 제한을 초과하지 않도록
Entra ID는 그룹 클레임에 포함하는 객체 ID의 수를 제한합니다.
사용자가 허용 한도(200)보다 많은 그룹의 구성원이면 Entra ID는 토큰에 그룹 클레임을 내보내지 않고 대신 그룹 초과 클레임을 내보냅니다.

> 자세한 정보는 [그룹 초과 클레임](https://learn.microsoft.com/en-us/entra/identity-platform/id-token-claims-reference#groups-overage-claim)에서 확인하세요

Grafana가 그룹 클레임 대신 그룹 초과 클레임이 있는 토큰을 받으면
포함된 엔드포인트를 호출하여 사용자의 그룹 멤버십을 가져오려고 시도합니다.

그룹 초과 클레임 호출이 성공하려면 Entra ID `App registration`에 다음 API 권한이 포함되어야 합니다.

| 권한 이름 | 유형 | 관리자 동의 필요 | 상태 |
| ---------------------- | --------- | ---------------------- | ------- |
| `GroupMember.Read.All` | Delegated | 예 | Granted |
| `User.Read` | Delegated | 아니요 | Granted |

`GroupMember.Read.All` 권한에는 관리자 동의가 필요합니다. 관리자 동의를 부여하려면 **App registration**에서 **API permissions**로 이동하여 **Grant admin consent for [your-organization]**을 선택합니다.

!!! note

    설정에서 [`force_use_graph_api`](#force-fetching-groups-from-microsoft-graph-api) 설정을 켜면 Grafana가 항상 Microsoft Graph API에서 그룹 정보를 가져오게 할 수 있습니다.

#### 필요한 Graph API 권한 설정하기

1. **Microsoft Entra ID > Manage > App registrations**로 이동하여 애플리케이션을 선택합니다.
1. **API permissions**를 선택한 다음 **Add a permission**을 클릭합니다.
1. API 목록에서 **Microsoft Graph**를 선택합니다.
1. **Delegated permissions**를 선택합니다.
1. **GroupMember** 섹션에서 **GroupMember.Read.All**을 선택합니다.
1. **Add permissions**를 클릭합니다.
1. API 목록에서 **Microsoft Graph**를 선택합니다.
1. **Delegated permissions**를 선택합니다.
1. **Select permissions** 창의 **User** 섹션에서 **User.Read**를 선택합니다.
1. 페이지 아래쪽의 **Add permissions** 버튼을 클릭합니다.

!!! note

    이 권한에는 관리자 동의가 필요할 수 있습니다.

### Microsoft Graph API에서 그룹을 강제로 가져오기

`id_token` 대신 Microsoft Graph API에서 그룹을 강제로 가져오려면 `force_use_graph_api` 설정 옵션을 사용할 수 있습니다.

```ini
[auth.azuread]
force_use_graph_api = true
```

### 역할 매핑하기

기본적으로 Entra ID 인증은 Entra ID에서 사용자에게 할당된 가장 권한이 높은 애플리케이션 역할에 따라 사용자를 조직 역할에 매핑합니다.

애플리케이션 역할을 찾을 수 없으면 사용자에게 [`auto_assign_org_role` 옵션](../../../configure-grafana/index.md#auto_assign_org_role)으로
지정된 역할이 할당됩니다.
`role_attribute_strict = true`로 설정하여 이 기본 역할 할당을 비활성화할 수 있습니다. 이 설정은 역할이 반환되지 않거나 유효하지 않은 역할이 반환되고 `org_mapping` 표현식이 빈 매핑으로 평가되면 사용자의 접근을 거부합니다.

`org_mapping` 설정 옵션을 사용하여 Entra ID 그룹 멤버십에 따라 사용자를 여러 조직에 할당하고 역할을 지정할 수 있습니다. 자세한 내용은 [조직 역할 매핑 예제](#org-roles-mapping-example)를 참고하세요. 조직 역할 매핑(`org_mapping`)이 지정되어 있고 Entra ID가 유효한 역할을 반환하면 사용자는 두 역할 중 더 높은 역할을 받습니다.

*로그인할 때마다* 사용자의 조직 역할은 Entra ID의 애플리케이션 역할과 일치하도록 재설정되고
조직 멤버십은 기본 조직으로 재설정됩니다.

#### 조직 역할 매핑 예제

Entra ID 통합은 `org_mapping` 설정에서 외부 사용자의 그룹을 사용하여 Entra ID 그룹 멤버십에 따라 조직과 역할을 매핑합니다.

이 예제에서 사용자는 `org_foo` 조직에서 `Viewer` 역할을, `org_bar` 및 `org_baz` 조직에서 `Editor` 역할을 부여받습니다.

외부 사용자는 다음 Entra ID 그룹에 속해 있습니다: `032cb8e0-240f-4347-9120-6f33013e817a` 및 `bce1c492-0679-4989-941b-8de5e6789cb9`.

설정:

```ini
org_mapping = ["032cb8e0-240f-4347-9120-6f33013e817a:org_foo:Viewer", "bce1c492-0679-4989-941b-8de5e6789cb9:org_bar:Editor", "*:org_baz:Editor"]
```
