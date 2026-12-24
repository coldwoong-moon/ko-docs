<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/keycloak-multitenant/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana에서 Keycloak으로 여러 공급자 사용하기

Grafana는 다양한 인증 공급자를 제공하지만 한 번에 한 유형의 공급자를 하나만 설정할 수 있습니다. 하지만 Keycloak의 도움을 받으면 같은 유형의 공급자를 여러 개 설정할 수 있습니다.

이 가이드에서는 Keycloak을 Grafana의 인증 공급자로 사용하여 같은 유형의 공급자를 여러 개 설정하는 방법을 설명합니다.

Keycloak에서 서로 다른 테넌트로 여러 OIDC 공급자를 설정하고, Grafana가 같은 Keycloak 인스턴스를 인증 공급자로 사용하도록 설정하는 것이 핵심입니다.

## Entra ID 설정

Entra ID의 경우 Keycloak에 설정하려는 테넌트마다 다음 단계를 반복합니다.

### 개요

1. Entra ID에 애플리케이션을 등록합니다.
1. 테넌트의 사용자에게 애플리케이션에 대한 접근 권한을 부여합니다.
1. 애플리케이션의 자격 증명을 만듭니다.
1. Keycloak에서 애플리케이션을 설정합니다.
1. Keycloak을 사용하도록 Grafana를 설정합니다.

#### Entra ID에 애플리케이션 등록하기

Entra ID에 애플리케이션을 등록하는 것은 한 번만 하면 되는 과정입니다. [Entra ID 문서](https://docs.microsoft.com/en-us/azure/active-directory/develop/quickstart-register-app)의 단계를 따라 애플리케이션을 등록할 수 있습니다.

1. Azure 포털로 이동하여 올바른 테넌트(디렉터리라고도 함)를 사용하고 있는지 확인합니다.
1. **App Registrations**를 검색하고 **New registration**을 클릭합니다.
1. 애플리케이션의 세부 정보를 입력하고 **Register**를 클릭합니다. 애플리케이션의 개요 페이지로 리디렉션됩니다.

#### 테넌트의 사용자에게 애플리케이션 접근 권한 부여하기

사용자에게 올바른 접근 권한을 할당하면 의도한 사용자나 그룹만 애플리케이션에 접근할 수 있습니다.

1. **Enterprise Applications**를 검색하고 이전 단계에서 방금 만든 애플리케이션을 찾습니다.
1. **Manage** 섹션에서 **Users and groups**를 클릭합니다.
1. **Add user/group**을 클릭하고 애플리케이션에 접근할 수 있어야 하는 사용자나 그룹을 추가합니다.

#### 애플리케이션의 자격 증명 만들기

Entra ID로 인증하려면 Keycloak 애플리케이션에 클라이언트 ID와 클라이언트 시크릿이 필요합니다.

1. **App Registrations**를 검색하고 방금 만든 애플리케이션을 찾습니다.
1. **Certificates & Secrets**를 클릭합니다.
1. **New client secret**을 클릭하고 세부 정보를 입력합니다. 시크릿 값은 다시 표시되지 않으므로 반드시 복사해 둡니다.

#### Keycloak에서 애플리케이션 설정하기

1. Keycloak 관리 콘솔로 이동합니다.
1. Entra ID 테넌트를 설정하려는 Realm으로 이동합니다.
1. Identity Providers 섹션으로 이동하여 **Add provider**를 클릭합니다.
1. **OpenID Connect v1.0**을 선택합니다.
    1. 고유한 **Alias**와 **Display name**을 선택합니다.
    1. **Redirect URI**를 복사합니다.
    1. Azure Portal로 돌아가 애플리케이션의 **Authentication** 섹션으로 이동합니다.
    1. **new platform**을 추가하고 **Web**을 선택합니다.
    1. Keycloak의 **Redirect URI**를 붙여 넣습니다.
    1. 변경 사항을 저장합니다.
    1. Azure Application 개요로 이동하여 **Endpoints** 탭을 찾습니다.
    1. **OpenID Connect metadata document** URL을 복사합니다.
    1. Keycloak으로 돌아가 **Discovery endpoint** 필드에 URL을 붙여 넣습니다.
    1. Azure 애플리케이션 개요로 이동하여 **Application (client) ID**를 찾습니다.
    1. **Application ID**를 복사하여 Keycloak의 **Client ID** 필드에 붙여 넣습니다.
    1. 이전 단계에서 만든 클라이언트 시크릿을 **Client secret** 필드에 붙여 넣습니다.
    1. Add를 클릭합니다.

!!! note

    여기까지 Entra ID에서 App Registration을 만들고, 애플리케이션에 사용자를 할당하고, 애플리케이션의 자격 증명을 만들고, Keycloak에서 애플리케이션을 설정했습니다. Keycloak의 Clients 섹션에서 ID가 `account`인 클라이언트의 Home URL을 사용하여 설정을 테스트할 수 있습니다. 그러면 방금 설정한 Entra ID 테넌트로 올바른 Keycloak realm에 로그인할 수 있는 새 탭이 열립니다.

Keycloak에 설정하려는 모든 Entra ID 테넌트에 대해 이 단계를 반복합니다.

#### Keycloak을 사용하도록 Grafana 설정하기

이제 Entra ID 테넌트가 Keycloak에 설정되었으므로 Keycloak을 인증 공급자로 사용하도록 Grafana를 설정할 수 있습니다.

Keycloak을 인증 공급자로 사용하도록 Grafana를 설정하려면 [Keycloak 문서](../keycloak/index.md)를 참고하세요.
