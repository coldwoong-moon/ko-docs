<!-- 원문: https://docs.docker.com/security/authentication/single-sign-on/connect/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 싱글 사인온 설정하기

**구독:** Business<br>
**대상:** 관리자

싱글 사인온(SSO)을 설정하려면 Docker와 ID 제공업체(IdP) 사이에 연결을 만들어야 합니다. Docker는 모든 SAML 2.0 ID 제공업체를 지원하며, OpenID Connect(OIDC)의 경우 Microsoft Entra ID(이전 명칭 Azure AD)를 지원합니다. 이 가이드에서는 SAML 2.0에 Okta를, SAML 2.0과 OIDC에 Microsoft Entra ID를 사용합니다. 다른 SAML 2.0 제공업체를 사용한다면 해당 제공업체의 값으로 SAML 단계를 따르세요.

SSO 절차에 익숙하지 않다면 먼저 [SSO 개요](index.md)를 검토하여 SSO의 작동 방식을 알아보세요.

## 사전 요구 사항

시작하기 전에 다음 조건을 충족하는지 확인하세요.

- 곧 도입될 SSO 로그인 절차를 회사에 알립니다.
- 각 Docker 사용자에게 사용자 계정 이름(UPN)과 같은 이메일 주소를 사용하는 유효한 IdP 계정이 있는지 확인합니다.
- CI/CD 파이프라인이 비밀번호 대신 PAT나 OAT를 사용하도록 합니다.

## SSO 연결 설정하기

!!! tip "Tip"

    이 절차에서는 Docker와 IdP 사이에서 값을 복사하여 붙여 넣습니다. Docker와 IdP를 각각 별도의 브라우저 창에 열어 두고 한 번에 이 가이드를 완료하세요.

### 1단계: 도메인 추가하기

도메인을 추가하려면 다음과 같이 합니다.

1. [app.docker.com](https://app.docker.com)에 로그인한 다음 조직을 선택합니다. 조직이 회사에 속해 있다면 회사를 선택하여 회사 수준에서 도메인을 관리합니다.
1. **Identity & auth**를 선택한 다음 **Domain management**를 선택합니다.
1. **Add a domain**을 선택합니다.
1. 텍스트 상자에 도메인을 입력하고 **Add domain**을 선택합니다.
1. 모달에서 도메인 확인용으로 제공된 **TXT Record Value**를 복사합니다.

### 2단계: 도메인 확인하기

도메인 소유권을 확인하려면 Docker Home의 TXT Record Value를 사용하여 도메인 이름 시스템(DNS) 호스트에 TXT 레코드를 추가합니다. DNS 전파에는 최대 72시간이 걸릴 수 있습니다. 이 시간 동안 도메인 확인 기능이 레코드를 자동으로 검사합니다.

!!! tip "Tip"

    레코드 이름을 추가할 때 `example.com` 같은 루트 도메인에는 `@`를 사용하거나 비워 둡니다. `docker`, `docker-verification`, `www` 같은 흔한 값이나 도메인 이름 자체는 사용하지 마세요. 레코드 이름에 관한 구체적인 요구 사항은 항상 DNS 제공업체의 문서에서 확인하세요.

=== "AWS Route 53"

    1. AWS에 TXT 레코드를 추가하려면 [Amazon Route 53 콘솔을 사용하여 레코드 생성하기](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/resource-record-sets-creating.html)를 참고하세요.
    1. TXT 레코드가 확인될 때까지 최대 72시간 기다립니다.
    1. 레코드가 적용되면 **Identity & auth**로 이동한 다음 **Domain management**로 이동하여 **Verify**를 선택합니다.

=== "Google Cloud DNS"

    1. Google Cloud DNS에 TXT 레코드를 추가하려면 [TXT 레코드로 도메인 확인하기](https://cloud.google.com/identity/docs/verify-domain-txt)를 참고하세요.
    1. TXT 레코드가 확인될 때까지 최대 72시간 기다립니다.
    1. 레코드가 적용되면 **Identity & auth**로 이동한 다음 **Domain management**로 이동하여 **Verify**를 선택합니다.

=== "GoDaddy"

    1. GoDaddy에 TXT 레코드를 추가하려면 [TXT 레코드 추가하기](https://www.godaddy.com/help/add-a-txt-record-19232)를 참고하세요.
    1. TXT 레코드가 확인될 때까지 최대 72시간 기다립니다.
    1. 레코드가 적용되면 **Identity & auth**로 이동한 다음 **Domain management**로 이동하여 **Verify**를 선택합니다.

=== "Other providers"

    1. 도메인 호스트에 로그인합니다.
    1. DNS 설정에 TXT 레코드를 추가하고 저장합니다.
    1. TXT 레코드가 확인될 때까지 최대 72시간 기다립니다.
    1. 레코드가 적용되면 **Identity & auth**로 이동한 다음 **Domain management**로 이동하여 **Verify**를 선택합니다.

### 3단계: Docker에서 SSO 연결 생성하기

1. [app.docker.com](https://app.docker.com)에서 조직을 선택합니다.
1. **Identity & auth**를 선택한 다음 **SSO and SCIM**을 선택합니다.
1. **Create Connection**을 선택하고 연결 이름을 지정합니다.

대화 상자에는 두 가지 연결 유형이 있습니다. 다음 단계에서 사용할 ID 제공업체 탭과 일치하는 유형을 선택하세요.

=== "SAML 2.0"

    Okta SAML 및 Entra ID SAML 2.0 탭에는 이 유형을 사용합니다.

    1. **SAML 2.0**을 선택합니다.
    1. **Entity ID**, **ACS URL**, **Connection ID**를 복사합니다. SAML을 구성할 때 이 값을 ID 제공업체에 붙여 넣습니다.

=== "Azure AD (OIDC)"

    Azure OpenID Connect(OIDC) 탭에는 이 유형을 사용합니다.

    1. **Azure AD (OIDC)**를 선택합니다.
    1. **Redirect URI**를 복사합니다. Azure AD를 구성할 때 **Reply URL**이라고도 하는 Redirect URI를 ID 제공업체에 붙여 넣습니다.

이 창을 열어 두세요. IdP에서 SSO 연결을 생성한 뒤 여기로 돌아와 연결을 마무리합니다.

### 4단계: IdP에서 SSO 연결 생성하기

IdP 제공업체에 맞는 다음 탭을 사용하세요.

=== "Okta SAML"

    Okta 조직의 [최고 관리자 권한](https://help.okta.com/en-us/content/topics/security/administrators-super-admin.htm)이 필요합니다.

    1. Okta 관리자 계정에 로그인합니다. 상단 탐색 메뉴에서 **Admin** 버튼을 선택하여 Okta의 Admin Console로 이동합니다.
    1. 왼쪽 탐색 메뉴의 **Applications** 섹션에서 **Applications**를 선택합니다. **Create App Integration**을 선택합니다.
    1. Docker Home에서 선택한 유형과 일치하도록 SAML 2.0을 선택합니다.
    1. **General Settings**에서 앱 이름을 "Docker"로 지정합니다. 로고 업로드는 선택 사항입니다.
    1. **Configure SAML**에서 다음 값을 입력합니다.

        - **Single Sign On URL** 값에는 Docker ACS URL을 붙여 넣습니다.
        - **Audience URI (SP Entity ID)** 값에는 Docker Entity ID를 붙여 넣습니다.
        - **Name ID format**에서 `EmailAddress`를 선택합니다.
        - **Application username**에서 `Email`을 선택합니다.
        - **Update application username on**에서 `Create and update`를 선택합니다.
        - 선택 사항입니다. 조직에서 요구한다면 [SAML 어트리뷰트](#sso-attributes)를 추가합니다.

    1. 완료하기 전에 **Feedback**에서 **This is an internal app that we have created** 체크박스를 선택합니다.

    다음 단계를 위해 Okta 창을 열어 두세요.

=== "Entra ID SAML 2.0"

    Microsoft Entra로 SSO를 활성화하려면 [클라우드 애플리케이션 관리자](https://learn.microsoft.com/en-us/entra/identity/role-based-access-control/permissions-reference#cloud-application-administrator) 권한이 필요합니다.

    1. Microsoft Entra 관리 센터에서 **Entra ID**를 선택한 다음 **Enterprise apps**로 이동합니다. **All applications**를 선택합니다.
    1. **Create your own application**을 선택하고 앱 이름을 "Docker"로 지정합니다. **Non-gallery**를 선택합니다.
    1. 앱을 생성한 다음 **Single Sign-On**으로 이동하여 **SAML**을 선택합니다.
    1. **Basic SAML configuration** 섹션에서 **Edit**를 선택합니다. **Basic SAML configuration**에서 **Edit**를 선택하고 Docker에서 SSO 연결을 생성할 때 복사한 값을 붙여 넣습니다.

        - **Identifier** 값에는 Docker Entity ID를 붙여 넣습니다.
        - **Reply URL** 값에는 Docker ACS URL을 붙여 넣습니다.

    1. 선택 사항입니다. 조직에서 요구한다면 [SAML 어트리뷰트](#sso-attributes)를 추가합니다.
    1. **SAML Signing Certificate** 섹션에서 **Certificate (Base64)**를 내려받습니다.

=== "Azure OpenID Connect (OIDC)"

    #### 앱 등록하기

    1. [Microsoft Entra 관리 센터](https://entra.microsoft.com/)에 로그인합니다.
    1. **App Registration**으로 이동하여 **New Registration**을 선택합니다.
    1. 애플리케이션 이름을 "Docker"로 지정합니다.
    1. 계정 유형을 설정하고 Docker의 **Redirect URI**를 붙여 넣습니다.
    1. **Register**를 선택합니다.
    1. 앱 등록 **Overview** 페이지에서 **Application (client) ID**를 복사합니다. 이 값이 Docker의 **Client ID**입니다.

    #### 클라이언트 시크릿 생성하기

    1. 앱에서 **Certificates & secrets**로 이동합니다.
    1. **New client secret**을 선택하고 설명과 기간을 구성한 다음 **Add**를 선택합니다.
    1. **Secret ID**가 아니라 시크릿 **Value**를 복사합니다. **Value**가 Docker의 **Client Secret**입니다.

        **Value**는 Entra가 생성한 시크릿 문자열입니다. Docker는 누군가가 이 연결로 로그인할 때 이 값을 사용합니다. Entra는 이 화면에서만 **Value**를 표시합니다. 페이지를 벗어나거나 새로 고치면 해당 열이 비어 있게 됩니다. 그런 경우 새 시크릿을 생성하고 페이지를 벗어나기 전에 **Value**를 복사하세요.

        **Secret ID**는 해당 행의 식별자입니다. 두 시크릿을 구분하거나, 곧 만료될 시크릿을 확인하거나, 특정 시크릿을 삭제할 수 있도록 계속 표시됩니다. Entra는 **Secret ID**를 **Client Secret**으로 받아들이지 않습니다.

    #### API 권한 설정하기

    1. 앱에서 **API permissions**로 이동합니다.
    1. **Grant admin consent**를 선택하고 확인합니다.
    1. **Add a permission**을 선택한 다음 **Delegated permissions**를 선택합니다.
    1. `User.Read`를 검색하여 선택합니다.
    1. 관리자 동의가 부여되었는지 확인합니다.

### 5단계: Docker를 IdP에 연결하기

IdP의 값을 Docker에 붙여 넣어 통합을 완료합니다.

!!! important "Important"

    인증서를 복사하라는 메시지가 표시되면 `-----BEGIN CERTIFICATE-----`로 시작하고 `-----END CERTIFICATE-----` 줄까지 포함하는 인증서 전체를 복사하세요.

=== "Okta SAML"

    1. **Applications**로 이동하여 **Applications**를 선택합니다. **ACTIVE** 표에서 앱을 선택합니다.
    1. **Sign on**에서 **View SAML setup instructions**로 이동합니다. 이 페이지에는 **SAML Sign-in URL**과 **x509 Certificate**가 있습니다. 이 페이지를 열어 둡니다.
    1. 열어 둔 Docker 창의 **Create single sign-on connection** 단계로 돌아갑니다. **SAML Sign-in URL**과 **x509 Certificate** 값을 붙여 넣습니다.
    1. 이 연결에 사용할 확인된 도메인을 선택합니다. 회사의 경우 포함할 조직을 선택한 다음 사용자를 프로비저닝할 기본 조직을 선택합니다.
    1. 선택 사항입니다. 조직에서 요구한다면 기본 팀을 선택합니다.
    1. 검토한 다음 **Create connection**을 선택합니다.

=== "Entra ID SAML 2.0"

    1. 내려받은 **Certificate (Base64)**를 텍스트 편집기에서 엽니다.
    1. 다음 값을 복사합니다.

        - Azure AD의 **Login URL**
        - **Certificate (Base64)**의 내용

    1. Docker Home으로 돌아가 **Login URL**과 **Certificate (Base64)** 값을 붙여 넣습니다.
    1. 드롭다운에서 도메인을 선택합니다. 회사의 경우 포함할 조직을 선택한 다음 사용자를 프로비저닝할 기본 조직을 선택합니다.
    1. 선택 사항입니다. 조직에서 요구한다면 기본 팀을 선택합니다.
    1. 검토한 다음 **Create connection**을 선택합니다.

=== "Azure OpenID Connect (OIDC)"

    1. Docker Home으로 돌아갑니다.
    1. 다음 값을 붙여 넣습니다.

        - **Client ID**: 복사한 **Application (client) ID**
        - **Client Secret**: 복사한 시크릿 **Value**
        - **Azure AD Domain**

    1. 이 연결에 사용할 확인된 도메인을 선택합니다. 회사의 경우 포함할 조직을 선택한 다음 사용자를 프로비저닝할 기본 조직을 선택합니다.
    1. 선택 사항입니다. 조직에서 요구한다면 기본 팀을 선택합니다.
    1. 검토한 다음 **Create connection**을 선택합니다.

### 6단계: 연결 테스트하기

Microsoft Entra와 Okta 같은 IdP에서는 SSO를 테스트하기 전에 애플리케이션에 사용자를 할당해야 할 수 있습니다. 자신이나 다른 사용자를 앱에 할당하는 방법은 [Microsoft Entra](https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/add-application-portal-setup-sso#test-single-sign-on) 문서와 [Okta](https://help.okta.com/wf/en-us/content/topics/workflows/connector-reference/okta/actions/assignusertoapplicationforsso.htm) 문서를 참고하세요.

자신을 앱에 할당한 뒤 다음과 같이 합니다.

1. 시크릿 브라우저 창을 열고 도메인 이메일 주소로 Docker Home에 로그인합니다.
1. IdP의 로그인 페이지로 리디렉션되면 Docker ID 대신 도메인 이메일로 인증합니다.

IdP가 여러 개라면 로그인 옵션 **Continue with SSO**를 선택하세요. CLI를 사용한다면 개인 액세스 토큰으로 인증해야 합니다.

## SSO 및 SAML 어트리뷰트

사용자가 SSO로 로그인할 때마다 로그인 흐름은 IdP에서 어트리뷰트를 읽어 사용자의 신원과 권한을 설정합니다. Docker SSO 연결은 SAML 2.0 또는 Azure AD(OIDC)를 사용합니다.

### SSO 어트리뷰트

| 어트리뷰트 | 필수 | 설명 |
| :--- | :--- | :--- |
| Email address | 예 | 사용자의 고유 식별자 |
| Full name | 예 | 사용자의 전체 이름 |
| Groups | 아니요 | 그룹 기반 접근 제어 |
| Docker Org | 아니요 | 사용자가 속한 조직 |
| Docker Team | 아니요 | 조직 안의 팀 |
| Docker Role | 아니요 | Docker에서의 권한 |
| Docker session minutes | 아니요 | 사용자가 IdP로 다시 로그인하기 전까지의 세션 길이(분). 0보다 큰 양의 정수여야 합니다. |

!!! note "Note"

    Docker Desktop 세션은 최대 90일 동안 유지되며, 30일 연속으로 사용하지 않으면 더 일찍 만료됩니다. Docker Hub와 Docker Home 세션은 24시간 후 만료됩니다.

### SAML 어트리뷰트 매핑

조직에서 SSO에 SAML을 사용하면 로그인 흐름은 SAML 어설션에서 다음 어트리뷰트를 읽습니다. ID 제공업체에 따라 같은 어트리뷰트에 다른 이름을 사용할 수 있습니다.

| SSO 어트리뷰트 | SAML 어설션 어트리뷰트 |
| :--- | :--- |
| Email address | `"http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"`<br>`"http://schemas.xmlsoap.org/ws/2005/05/identity/claims/upn"`<br>`"http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress"`<br>`email` |
| Full name | `"http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name"`<br>`name`<br>`"http://schemas.xmlsoap.org/ws/2005/05/identity/claims/givenname"`<br>`"http://schemas.xmlsoap.org/ws/2005/05/identity/claims/surname"` |
| Groups(선택 사항) | `"http://schemas.xmlsoap.org/claims/Group"`<br>`"http://schemas.microsoft.com/ws/2008/06/identity/claims/groups"`<br>`Groups`<br>`groups` |
| Docker Org(선택 사항) | `dockerOrg` |
| Docker Team(선택 사항) | `dockerTeam` |
| Docker Role(선택 사항) | `dockerRole` |
| Docker session minutes(선택 사항) | `dockerSessionMinutes`<br>0보다 큰 양의 정수여야 합니다. |

## 여러 IdP 구성하기

Docker는 도메인 하나를 둘 이상의 IdP와 연결할 수 있게 하여 여러 ID 제공업체(IdP) 구성을 지원합니다. 각 연결은 같은 도메인을 사용해야 하며, 사용자는 로그인할 때 **Continue with SSO**를 선택하여 IdP를 고를 수 있습니다.

여러 IdP를 추가하려면 다음과 같이 합니다.

1. 각 연결에 같은 도메인을 사용합니다.
1. 이 페이지의 [SSO 연결 설정하기](#set-up-an-sso-connection) 절차에서 3~6단계를 반복합니다. 조직에서 사용하려는 IdP마다 이 단계를 반복하세요.

각 IdP에 같은 도메인을 사용해야 하므로 도메인을 추가하고 확인하는 단계는 반복할 필요가 없습니다.

## SSO 강제하기

SSO가 강제되지 않으면 사용자는 여전히 Docker 사용자 이름과 비밀번호로 로그인할 수 있습니다. SSO를 강제하면 사용자가 Docker에 로그인할 때 SSO를 사용해야 하므로 인증이 중앙에서 관리되고 IdP에서 설정한 정책이 강제 적용됩니다.

SSO를 강제하기 전에 CLI로 Docker에 접근하는 사용자는 [개인 액세스 토큰(PAT)을 생성](../../access-tokens/personal-access-tokens.md)해야 합니다. 인증할 때 PAT가 비밀번호를 대신합니다. CI/CD와 그 밖의 자동화에서는 비밀번호를 PAT나 [조직 액세스 토큰(OAT)](../../access-tokens/organization-access-tokens.md)으로 바꾸세요. GitHub Actions의 경우 수명이 긴 토큰을 저장하는 대신 [OIDC 연결](../oidc-connections/index.md)을 사용할 수 있습니다.

1. [Docker Home](https://app.docker.com/)에 로그인하고 조직이나 회사를 선택합니다.
1. **Identity & auth**를 선택한 다음 **SSO and SCIM**을 선택합니다.
1. SSO 연결 표에서 **Action** 메뉴를 선택한 다음 **Enable enforcement**를 선택합니다.
1. 화면의 안내를 따릅니다.
1. **Turn on enforcement**를 선택합니다.

SSO를 강제하면 사용자는 Docker Hub에서 이메일 주소와 비밀번호를 수정하거나, 사용자 계정을 조직으로 전환하거나, 2FA를 설정할 수 없습니다. 2FA를 사용하려면 IdP에서 2FA를 활성화해야 합니다.

## 다음 단계

- [사용자를 프로비저닝](../../provisioning/index.md)합니다.
- [로그인을 강제](../../../desktop/enterprise/enforce-sign-in/index.md)합니다.
- [PAT 또는 OAT를 선택](../../access-tokens/index.md)합니다.
- [GitHub Actions용 OIDC 연결을 설정](../oidc-connections/index.md)합니다.
- [SSO 문제를 해결](troubleshoot-sso.md)합니다.
