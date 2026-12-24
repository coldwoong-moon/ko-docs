<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/saml/saml-ui/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana 사용자 인터페이스로 SAML 인증 설정하기

!!! note

    [Grafana Enterprise](../../../../../introduction/grafana-enterprise.md) 10.0 이상 버전과 일부 Grafana Cloud 요금제 고객이 사용할 수 있습니다. 가격 정보는 [가격](https://grafana.com/pricing/)을 방문하거나 영업 팀에 문의하세요.

Grafana에서는 설정 파일, Terraform, API 또는 UI를 사용하여 SAML 인증을 설정할 수 있습니다. 자세한 내용은 [Grafana에서 SAML 인증을 설정하는 방법](../index.md#set-up-options-for-saml-authentication-in-grafana)을 참고하세요. API나 UI의 설정은 Grafana 설정 파일의 설정보다 우선합니다. Grafana가 설정의 우선순위를 결정하는 방법에 대한 자세한 내용은 [SSO Settings API](../../../../../developer-resources/api-reference/http-api/api-legacy/sso-settings.md)를 참고하세요.

Grafana SAML UI는 Grafana 설정 파일에서 SAML을 설정하는 것에 비해 다음과 같은 장점이 있습니다.

- Grafana Cloud 사용자가 접근할 수 있습니다.
- SAML UI에 접근하려면 인증 설정에 대한 접근 권한만 있으면 되므로 Grafana 설정에 대한 접근이 제한된 사용자도 사용할 수 있습니다.
- SAML UI는 입력 유효성을 검사하고 설정이 작동하는지에 대한 피드백을 제공하여 SAML 설정을 더 쉽게 해 줍니다.
- 설정을 업데이트한 후 Grafana를 다시 시작할 필요가 없습니다.

UI에서 SAML 인증을 설정하려면 Grafana에 로그인하고 **Administration > Authentication > Configure SAML**로 이동하여 이 문서를 따릅니다.

## 시작하기 전에

이 가이드를 따라 하려면 다음이 필요합니다.

- SAML 인증에 대한 지식. Grafana의 SAML 통합에 대한 개요는 [Grafana의 SAML 인증](../index.md)을 참고하세요.
- SAML 인증 설정을 읽고 업데이트할 수 있게 해 주는 `settings:auth.saml:*` 범위의 `settings:read` 및 `settings:write` 권한. 이 권한은 `fixed:authentication.config:writer` 역할로 부여됩니다. 기본적으로 이 역할은 자체 호스팅 인스턴스에서는 Grafana 서버 관리자에게, Grafana Cloud 인스턴스에서는 조직 관리자에게 부여됩니다.
- [Grafana Enterprise](../../../../../introduction/grafana-enterprise.md)로 Grafana 10.0 이상 버전을 실행하는 Grafana 인스턴스 또는 일부 Grafana Cloud 계정.

## 일반 설정

**General settings** 필드를 작성합니다.

- **Allow signup:** 활성화하면 SAML 로그인을 통해 사용자를 만들 수 있습니다. 비활성화하면 기존 Grafana 사용자만 SAML로 로그인할 수 있습니다.
- **Auto login:** 활성화하면 Grafana가 로그인 화면을 건너뛰고 SAML로 자동 로그인합니다.
- **Single logout:** SAML 단일 로그아웃 기능을 사용하면 사용자가 SAML SSO로 설정된 현재 IdP 세션과 연결된 모든 애플리케이션에서 로그아웃할 수 있습니다. 자세한 내용은 [SAML 단일 로그아웃 문서](../configure-saml-single-logout/index.md)를 참고하세요.
- **Identity provider initiated login:** 사용자가 SAML IdP에서 직접 Grafana에 로그인할 수 있게 합니다. 자세한 내용은 [IdP 시작 로그인 문서](../index.md#idp-initiated-single-sign-on-sso)를 참고하세요.

## 요청 서명

**Sign requests**를 전환하여 발신 요청에 서명할지 지정합니다. 선택 사항이지만 요청에 서명하면 SAML을 더 안전하게 사용할 수 있습니다.

요청에 서명하도록 선택하면 다음을 수행합니다.

- 서비스 공급자(Grafana)와 SAML IdP가 사용할 인증서와 개인 키를 제공합니다.

    개인 키는 [PKCS #8](https://en.wikipedia.org/wiki/PKCS_8) 형식으로 발급합니다.

    자세한 내용은 [SAML 자격 증명 생성 방법 예제](../configure-saml-signing-encryption/index.md#example-of-private-key-generation-for-saml-authentication)를 참고하세요.

    또는 UI에서 직접 새 개인 키와 인증서 쌍을 생성할 수 있습니다. `Generate key and certificate` 버튼을 클릭하면 새 인증서에 포함할 정보를 입력하는 양식이 열립니다.

- 사용할 서명 알고리즘을 선택합니다. SAML 표준은 [중간자 공격](https://en.wikipedia.org/wiki/Man-in-the-middle_attack)을 피하기 위해 인증 요청이나 로그아웃 요청 같은 일부 유형의 메시지에 디지털 서명을 사용할 것을 권장합니다.

## Grafana를 ID 공급자와 연결하기

!!! note

    이 화면은 건너뛸 수 있습니다.

Grafana 메타데이터를 사용하여 IdP를 설정합니다.

- **Metadata URL**을 복사하여 SAML IdP에 제공하면 Grafana와 IdP 사이의 연결을 설정할 수 있습니다. 메타데이터 URL에는 IdP가 Grafana와의 연결을 설정하는 데 필요한 정보가 들어 있습니다.
- **Assertion Consumer Service URL**을 복사하여 SAML IdP에 제공합니다. Assertion Consumer Service URL은 사용자가 인증된 후 IdP가 SAML 어설션을 보내는 엔드포인트입니다.
- **Single Logout** 기능을 사용하려면 **Single Logout Service URL**을 복사하여 SAML IdP에 제공합니다.

IdP 데이터를 사용하여 Grafana 설정을 마칩니다.

- 메타데이터에는 Grafana가 IdP와의 연결을 설정하는 데 필요한 정보가 들어 있습니다.
- Base64로 인코딩된 값, 파일 경로 또는 URL로 제공할 수 있습니다.

## 사용자 매핑

### 어설션 매핑

[SAML 어설션에서 사용자 정보를 매핑](../index.md#assertion-mapping)하려면 **Assertion attributes mappings** 섹션을 작성합니다.

- 팀 동기화를 사용하려면 **Groups attribute** 필드를 설정해야 합니다. 팀 동기화는 SAML 그룹 멤버십에 따라 사용자를 Grafana 팀에 자동으로 매핑합니다. [팀 동기화](../../../configure-team-sync.md)와 [SAML의 팀 동기화 설정하기](../configure-saml-team-role-mapping/index.md#configure-team-sync)에 대해 더 알아보세요.

### 역할 매핑

SAML 역할에 따라 사용자의 역할을 자동으로 할당하려면 **Role mapping** 섹션을 작성합니다.

먼저 SAML 역할 정보를 가져오는 데 사용할 SAML 어트리뷰트를 지정하도록 **Role attribute** 필드를 설정해야 합니다. 그런 다음 **Role mapping** 섹션에 Grafana 역할에 매핑할 SAML 역할을 입력합니다. 여러 SAML 역할을 하나의 Grafana 역할에 매핑하려면 쉼표와 공백으로 구분합니다. 예를 들면 `Editor: editor, developer`입니다.

역할 매핑은 사용자가 Grafana에 로그인할 때마다 SAML 역할에 따라 사용자의 [기본 역할](../../../../../administration/roles-and-permissions/access-control/index.md#basic-roles)을 자동으로 업데이트합니다. [SAML 역할 동기화](../configure-saml-team-role-mapping/index.md#configure-role-sync)에 대해 더 알아보세요.

### Entra ID를 사용한 매핑

SAML을 통해 Entra ID를 ID 공급자로 사용하는 경우 Azure가 이러한 어트리뷰트를 해석하는 방식에 유의하세요. UI의 해당 필드에 전체 URL을 입력하며, 이는 메타데이터 XML의 URL과 일치해야 합니다. Role 또는 Group 클레임인지 다른 어설션인지에 따라 차이가 있으며, Microsoft가 이를 [문서화](https://learn.microsoft.com/en-us/entra/identity-platform/reference-claims-customization#table-2-saml-restricted-claim-set)해 두었습니다.

그룹 및 역할:

```
http://schemas.microsoft.com/ws/2008/06/identity/claims/role
http://schemas.microsoft.com/ws/2008/06/identity/claims/groups
http://schemas.microsoft.com/identity/claims/displayname
```

기타 어설션:

```
http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress
```

[그림: 이미지](https://github.com/user-attachments/assets/23910ab8-20ec-4dfd-8ef6-7dbaec51ac90)

SAML 프로토콜을 사용하여 Entra ID로 Grafana를 설정하면서 Graph API에서 사용자 그룹을 가져오려면 **Entra ID Service Account Configuration** 하위 섹션을 작성합니다.

1. Entra ID에서 서비스 계정을 설정하고 **Entra ID Service Account Configuration** 섹션에 필요한 세부 정보를 제공합니다.
1. Entra ID 애플리케이션의 **Client ID**를 제공합니다.
1. Entra ID 애플리케이션의 **Client Secret**을 제공합니다. **Client Secret**은 Entra ID에 접근 토큰을 요청하는 데 사용됩니다.
1. Entra ID 요청 **Access Token URL**을 제공합니다.
1. 그룹이 150개를 넘는 사용자가 없더라도 **Force use Graph API** 토글을 활성화하여 Graph API를 강제로 사용할 수 있습니다.

### 조직 매핑하기

조직이 여러 개 있고 사용자를 조직에 자동으로 추가하려면 **Org mapping section**을 작성합니다.

먼저 SAML 조직 정보를 가져오는 데 사용할 SAML 어트리뷰트를 지정하도록 **Org attribute** 필드를 설정해야 합니다.
이제 **Org mapping** 필드에 SAML 조직에서 Grafana 조직으로의 매핑을 입력합니다. 예를 들어 `Org mapping: Engineering:2, Sales:2`는 SAML에서 `Engineering` 또는 `Sales` 조직에 속한 사용자를 ID가 2인 Grafana 조직에 매핑합니다.
사용자가 조직마다 서로 다른 역할을 갖게 하려면 역할을 추가로 지정할 수 있습니다. 예를 들어 `Org mapping: Engineering:2:Editor`는 SAML에서 `Engineering` 조직에 속한 사용자를 ID가 2인 Grafana 조직에 매핑하고 Editor 역할을 할당합니다.

조직 매핑은 사용자가 Grafana에 로그인할 때마다 SAML 조직에 따라 사용자의 조직 멤버십(및 설정된 경우 역할)을 자동으로 업데이트합니다. [SAML 조직 매핑](../configure-saml-org-mapping/index.md)에 대해 더 알아보세요.

사용자의 SAML 조직 멤버십에 따라 Grafana 접근을 제한하려면 **Allowed organizations** 필드를 작성합니다.

## 테스트 및 활성화

1. **Save and enable**을 클릭합니다. 설정에 문제가 있으면 오류 메시지가 나타납니다. 이전 단계로 돌아가 문제를 수정하고 완료되면 오른쪽 위의 `Save and apply`를 클릭합니다.
1. 설정에 문제가 없으면 SAML 통합 상태가 `Enabled`로 변경됩니다. 이제 SAML 설정이 활성화되었습니다.
1. SAML 통합을 비활성화하려면 오른쪽 위에서 `Disable`을 클릭합니다.
