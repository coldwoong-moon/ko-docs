<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/saml/configure-saml-with-entraid/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Microsoft Entra ID로 SAML 설정하기

Grafana는 [Microsoft Entra ID](https://www.microsoft.com/en-us/security/business/identity-access/microsoft-entra-id)를 통한 사용자 인증을 지원합니다.

!!! note

    Grafana v11.2부터 SAML 통합은 Graph API에서 사용자 그룹을 가져오는 메커니즘을 제공합니다.

    Grafana 11.1 이하 버전은 Graph API 엔드포인트에서 그룹을 가져오는 것을 지원하지 않습니다. 따라서 그룹이 150개를 넘는 사용자는 그룹을 가져올 수 없습니다. 대신 Entra ID 커넥터를 사용하세요.

    관련 링크:

    - [Entra ID SAML 제한 사항](https://learn.microsoft.com/en-us/entra/identity-platform/id-token-claims-reference#groups-overage-claim)
    - [Entra ID에서 Graph API 애플리케이션 설정하기](#configure-a-graph-api-application-in-entra-id)

## 시작하기 전에

SAML 인증을 관리할 권한이 있는지 확인합니다. Grafana의 역할과 권한에 대한 자세한 내용은 [역할 및 권한](../../../../../administration/roles-and-permissions/index.md)을 참고하세요.

150개가 넘는 그룹에 속한 사용자가 있으면 그룹을 가져오기 위한 Entra ID Graph API를 제공하도록 등록된 애플리케이션을 설정합니다. [Entra ID Graph API 애플리케이션 설정하기](#configure-a-graph-api-application-in-entra-id)를 참고하세요.

## 자체 서명 인증서 생성하기

Entra ID는 SAML 요청의 서명을 검증하기 위해 인증서가 필요합니다. 다음 명령으로 개인 키와 자체 서명 인증서를 생성할 수 있습니다(개인 키는 요청에 서명하는 데 사용되고 인증서에는 검증을 위한 공개 키가 들어 있습니다).

```sh
$ openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem -days 365 -nodes
```

그러면 `private_key_path` 및 `certificate_path` 설정 옵션에 사용할 수 있는 `key.pem` 파일과 `cert.pem` 파일이 생성됩니다.

## 갤러리에서 Microsoft Entra SAML Toolkit 추가하기

> 출처: https://learn.microsoft.com/en-us/entra/identity/saas-apps/saml-toolkit-tutorial#add-microsoft-entra-saml-toolkit-from-the-gallery

1. [Azure 포털](https://portal.azure.com/#home)로 이동하여 Entra ID 계정으로 로그인합니다.
1. **Enterprise Applications**를 검색합니다.
1. **Enterprise applications** 창에서 **New application**을 선택합니다.
1. 검색 상자에 **SAML Toolkit**을 입력한 다음 결과 패널에서 **Microsoft Entra SAML Toolkit**을 선택합니다.
1. 설명이 담긴 이름을 추가하고 **Create**를 선택합니다.

## SAML Toolkit 애플리케이션 엔드포인트 설정하기

Grafana에서 Entra ID 사용자를 검증하려면 Entra ID 조직에 새 SAML 통합을 만들어 SAML Toolkit 애플리케이션 엔드포인트를 설정해야 합니다.

> 다음 설정에서는 Grafana URL로 `https://localhost`를 사용합니다. 이를 실제 Grafana URL로 바꾸세요.

1. **SAML Toolkit application**에서 **Set up single sign-on**을 선택합니다.
1. **Single sign-on** 창에서 **SAML**을 선택합니다.
1. Set up **Single Sign-On with SAML** 창에서 **Basic SAML Configuration**의 연필 아이콘을 선택하여 설정을 편집합니다.
1. **Basic SAML Configuration** 창에서 **Edit** 버튼을 클릭하고 다음 필드를 업데이트합니다.
    - **Identifier (Entity ID)** 필드에 `https://localhost/saml/metadata`를 입력합니다.
    - **Reply URL (Assertion Consumer Service URL)** 필드에 `https://localhost/saml/acs`를 입력합니다.
    - **Sign on URL** 필드에 `https://localhost`를 입력합니다.
    - **Relay State** 필드에 `https://localhost`를 입력합니다.
    - **Logout URL** 필드에 `https://localhost/saml/slo`를 입력합니다.
1. **Save**를 선택합니다.
1. **SAML Certificate** 섹션에서 **App Federation Metadata Url**을 복사합니다.
    - `custom.ini` 파일의 `idp_metadata_url` 필드에 이 URL을 사용합니다.

### 클라이언트 시크릿 생성하기

1. **Overview** 창에서 **Certificates & secrets**를 선택합니다.
1. **New client secret**을 선택합니다.
1. **Add a client secret** 창에서 시크릿의 설명을 입력합니다.
1. 시크릿의 만료 날짜를 설정합니다.
1. **Add**를 선택합니다.
1. 시크릿의 값을 복사합니다. 이 값은 [SAML 설정](../saml-configuration-options/index.md)의 `client_secret` 필드에 사용됩니다.

## SCIM 프로비저닝을 사용하도록 SAML 어설션 설정하기

로그인한 사용자가 Entra ID를 통해 프로비저닝된 사용자와 같은 사용자인지 확인하려면 SAML 어설션 `assertion_attribute_external_id`를 매핑하여 SAML 어설션에 같은 `externalId`를 포함해야 합니다.

1. Entra ID 애플리케이션을 엽니다.
1. SAML 싱글 사인온 설정을 선택합니다.
1. `Attributes & Claims` 섹션을 편집합니다.
1. 다음 설정으로 새 클레임을 추가합니다.
    - 이름: `userUID`
    - Namespace: 비워 둡니다.
    - Source: Attribute
    - Source attribute: `user.objectId`
1. 현재 설정을 **저장**합니다.

## Entra ID URI를 사용하도록 사용자 매핑 설정 조정하기

기본 URI 클레임이 작동하지 않으면 사용자 매핑을 다음과 같이 조정합니다.

- 이름 어트리뷰트 = http://schemas.microsoft.com/identity/claims/displayname
- 로그인 어트리뷰트 = http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name
- 이메일 어트리뷰트 = http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress

## Entra ID에서 Graph API 애플리케이션 설정하기

SAML을 통해 Grafana에서 Entra ID 테넌트를 설정할 수 있지만 일부 추가 정보는 Graph API를 통해서만 접근할 수 있습니다. 이 정보를 가져오려면 Entra ID에 새 애플리케이션을 만들고 필요한 권한을 부여합니다. 자세한 내용은 [Entra ID SAML 제한 사항](https://learn.microsoft.com/en-us/entra/identity-platform/id-token-claims-reference#groups-overage-claim)을 참고하세요.

다음 설정 예제에서는 Grafana URL로 `https://localhost`를 사용합니다. 이를 Grafana 인스턴스 URL로 바꾸세요.

### 새 앱 등록 만들기

이 앱 등록은 Entra ID 사용자에 대한 추가 정보를 가져오기 위한 서비스 계정으로 사용됩니다.

1. [Azure 포털](https://portal.azure.com/#home)로 이동하여 Entra ID 계정으로 로그인합니다.
1. 왼쪽 탐색 창에서 Microsoft Entra ID 서비스를 선택한 다음 **App registrations**를 선택합니다.
1. **New registration** 버튼을 클릭합니다.
1. **Register an application** 창에서 애플리케이션의 이름을 입력합니다.
1. **Supported account types** 섹션에서 애플리케이션을 사용할 수 있는 계정 유형을 선택합니다.
1. **Redirect URI** 섹션에서 Web을 선택하고 `https://localhost/login/azuread`를 입력합니다.
1. **Register** 버튼을 클릭합니다.

### 애플리케이션 권한 설정하기

1. 개요 창에서 **API permissions** 섹션을 찾아 **Add a permission**을 선택합니다.
1. **Request API permissions** 창에서 **Microsoft Graph**를 선택하고 **Application permissions**를 클릭합니다.
1. **Select permissions** 창의 **GroupMember** 섹션에서 **GroupMember.Read.All**을 선택합니다.
1. **Select permissions** 창의 **User** 섹션에서 **User.Read.All**을 선택합니다.
1. 페이지 아래쪽의 **Add permissions** 버튼을 클릭합니다.
1. **Request API permissions** 창에서 **Microsoft Graph**를 선택하고 **Delegated permissions**를 클릭합니다.
1. **Select permissions** 창의 **User** 섹션에서 **User.Read**를 선택합니다.
1. 페이지 아래쪽의 **Add permissions** 버튼을 클릭합니다.
1. **API permissions** 섹션에서 **Grant admin consent for `<directory-name>`**을 선택합니다.

다음 표는 Entra ID 포털에서 권한이 어떻게 보이는지 나타냅니다.

| 권한 이름 | 유형 | 관리자 동의 필요 | 상태 |
| ---------------------- | ----------- | ---------------------- | ------- |
| `GroupMember.Read.All` | Application | 예 | Granted |
| `User.Read` | Delegated | 아니요 | Granted |
| `User.Read.All` | Application | 예 | Granted |

[그림: Entra ID에 나열된 앱 등록 권한의 스크린샷](https://grafana.com/media/docs/IAM/image.png)

Graph API에 올바른 권한이 있는지 테스트하려면 [Graph API 호출 문제 해결하기](../troubleshoot-saml/index.md#troubleshoot-graph-api-calls) 섹션을 참고하세요.
