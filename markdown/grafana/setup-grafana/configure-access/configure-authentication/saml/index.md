<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/saml/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana의 SAML 인증

!!! note

    [Grafana Enterprise](../../../../introduction/grafana-enterprise.md)와 [Grafana Cloud](https://grafana.com/docs/grafana-cloud)에서 사용할 수 있습니다.

SAML 인증 통합을 사용하면 Grafana 사용자가 외부 SAML 2.0 ID 공급자(IdP)를 사용하여 로그인할 수 있습니다. 이를 위해 Grafana는 인증 흐름에서 서비스 공급자(SP)가 되어 IdP와 상호 작용하며 사용자 정보를 교환합니다.

## Grafana에서 SAML 인증을 설정하는 방법

Grafana에서는 여러 가지 방법으로 SAML 인증을 설정할 수 있습니다. 설정 옵션은 달라지지 않지만, 모든 Grafana 인증 설정을 한곳에 두려면 Grafana 설정 파일이나 Terraform 공급자를 사용하세요. Grafana Cloud 사용자는 Grafana 설정 파일에 접근할 수 없습니다. 대신 다른 방법으로 SAML을 설정하세요.

!!! caution

    API나 UI의 설정은 Grafana 설정 파일의 설정보다 우선합니다. API의 SAML 설정은 Grafana 설정 파일에 지정된 모든 SAML 설정을 재정의합니다.

    저장된 설정은 제거할 때까지 파일을 계속 재정의하지만 UI에는 이를 알려 주는 표시가 없으며, 이로 인해 자격 증명을 순환할 때 가장 자주 당황하게 됩니다. 설정 파일을 변경해도 효과가 없는 것처럼 보이면 [저장된 설정 확인하기](../../../configure-grafana/settings-updates-at-runtime/index.md#check-for-stored-settings)를 참고하세요.

    Grafana가 설정의 우선순위를 결정하는 방법에 대한 자세한 내용은 [SSO Settings API](../../../../developer-resources/api-reference/http-api/api-legacy/sso-settings.md)를 참고하세요.

사용할 수 있는 방법은 다음과 같습니다.

- [SSO Settings API](../../../../developer-resources/api-reference/http-api/api-legacy/sso-settings.md)로 SAML 설정하기
- [SAML 사용자 인터페이스](saml-ui/index.md)로 SAML 설정하기
- [Grafana 설정 파일](saml-file/index.md)로 SAML 설정하기 - **Grafana Cloud에서는 사용할 수 없음**
- [Grafana Terraform 공급자](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/sso_settings)로 SAML 설정하기

Okta나 Entra ID를 ID 공급자로 사용하는 경우 설정은 다음 문서를 참고하세요.

- [Entra ID로 SAML 설정하기](configure-saml-with-entraid/index.md)
- [Okta로 SAML 설정하기](configure-saml-with-okta/index.md)
- [Okta 카탈로그 애플리케이션으로 SAML 설정하기](configure-saml-with-okta/oin-application.md)

## SAML 바인딩

Grafana는 다음 SAML 2.0 바인딩을 지원합니다.

- 서비스 공급자(SP)에서 ID 공급자(IdP)로:
    - `HTTP-POST` 바인딩
    - `HTTP-Redirect` 바인딩

- ID 공급자(IdP)에서 서비스 공급자(SP)로:
    - `HTTP-POST` 바인딩

## 요청 시작

Grafana는 다음을 지원합니다.

- SP가 시작한 요청
- IdP가 시작한 요청

기본적으로 SP가 시작한 요청이 활성화되어 있습니다. IdP가 시작하는 로그인을 활성화하는 방법은 [IdP 시작 싱글 사인온(SSO)](saml-file/index.md#idp-initiated-single-sign-on-sso)을 참고하세요.

## ID 공급자(IdP) 등록

SAML 통합이 올바르게 작동하려면 Grafana가 SP라는 것을 IdP에 알려야 합니다.

이 통합은 Grafana의 일부로 두 가지 주요 엔드포인트를 제공합니다.

- SP 메타데이터가 들어 있는 `/saml/metadata` 엔드포인트. 직접 내려받아 업로드하거나 IdP가 엔드포인트에서 직접 요청하게 할 수 있습니다. 일부 공급자는 이를 Identifier 또는 Entity ID라고 부릅니다.
- ACS(Assertion Customer Service) 콜백을 받기 위한 `/saml/acs` 엔드포인트. 일부 공급자는 이를 SSO URL 또는 Reply URL이라고 부릅니다.

### IdP 메타데이터

메시지 검증을 위해 IdP의 공개 부분도 정의해야 합니다. SAML IdP 메타데이터 XML은 Grafana가 사용자 정보를 어디에서 어떻게 교환하는지 정의합니다.

Grafana는 IdP 메타데이터를 지정하는 세 가지 방법을 지원합니다.

- 접미사가 없는 `idp_metadata`의 경우 Grafana는 base64로 인코딩된 XML 파일 내용으로 간주합니다.
- `_path` 접미사가 있으면 Grafana는 경로로 간주하고 파일 시스템에서 파일을 읽으려고 시도합니다.
- `_url` 접미사가 있으면 Grafana는 URL로 간주하고 지정된 위치에서 메타데이터를 로드하려고 시도합니다.

## 어설션 매핑

SAML SSO 인증 흐름에서 Grafana는 ACS 콜백을 받습니다. 콜백에는 인증 중인 사용자의 모든 관련 정보가 SAML 응답에 포함되어 있습니다. Grafana는 응답을 파싱하여 내부 데이터베이스에 사용자를 생성(또는 업데이트)합니다.

Grafana는 사용자 정보를 매핑하기 위해 어설션 안의 개별 어트리뷰트를 살펴봅니다. 이러한 어트리뷰트는 키/값 쌍으로 생각할 수 있습니다(다만 그보다 더 많은 정보를 담고 있습니다).

Grafana는 이러한 값을 어떤 키에서 찾을지 수정할 수 있는 설정 옵션을 제공합니다. Grafana에서 사용자를 만드는 데 필요한 데이터는 이름, 로그인 핸들, 이메일입니다.

## SCIM 프로비저닝과 통합하기

Entra ID에서 이 Grafana 애플리케이션에 SCIM 프로비저닝도 사용하는 경우 원활하게 작동하려면 SAML과 SCIM 사이의 사용자 식별자를 맞추는 것이 매우 중요합니다. SAML 사용자를 SCIM으로 프로비저닝된 사용자에 연결하는 고유 식별자는 Grafana SAML 설정의 `assertion_attribute_external_uid` 설정으로 결정됩니다. 이 `assertion_attribute_external_uid`는 SCIM 프로비저닝에 사용되는 `externalId`(보통 Entra ID `user.objectid`로 설정됨)에 대응해야 합니다.

1. **SAML 어설션의 식별자가 일관되도록 합니다.**
    - SCIM 프로비저닝 설정에서 Grafana의 `externalId` 어트리뷰트에 매핑한 Entra ID의 고유 식별자(보통 `user.objectid`)를 **SAML 어설션의 클레임으로도 보내야 합니다.** SCIM에 대한 자세한 내용은 [SCIM 프로비저닝 문서](../../configure-scim-provisioning/index.md)를 참고하세요.
    - Entra ID Enterprise Application의 **Single sign-on** > **Attributes & Claims**에서 이 식별자를 제공하는 클레임을 추가합니다. 예를 들어 `user.objectid`에서 값을 가져오는 `UserID`(또는 `externalId` 같은 비슷한 이름) 클레임을 추가할 수 있습니다.

2. **SCIM을 위한 Grafana SAML 설정을 구성합니다.**
    - Grafana 설정의 `[auth.saml]` 섹션에서 `assertion_attribute_external_uid`를 이전 단계에서 설정한 SAML 클레임의 이름으로 설정합니다(예: `userUID`, 또는 Entra ID가 그렇게 보내는 경우 `http://schemas.microsoft.com/identity/claims/objectidentifier` 같은 전체 URI).
    - `assertion_attribute_login` 설정은 여전히 사용자가 로그인에 사용할 어트리뷰트(예: `userPrincipalName`, `mail`)에 매핑되도록 설정해야 합니다.

    *Grafana 설정 예제:*

    ```ini
    [auth.saml]
    # ... other SAML settings ...
    assertion_attribute_login = http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier # Or other login attribute
    assertion_attribute_external_uid = http://schemas.microsoft.com/identity/claims/objectidentifier # Or your custom claim name for user.objectid
    ```

    `assertion_attribute_external_uid`에 지정한 값이 Entra ID의 SAML 어설션으로 전송되는 클레임의 이름과 정확히 일치하는지 확인합니다.

3. **SCIM 연결 식별자와 Entra ID:**
    - 기본적으로(`assertion_attribute_external_uid`가 설정되지 않은 경우) Grafana는 SCIM 연결에 SAML 어설션의 `userUID` 어트리뷰트를 사용합니다.
    - **Entra ID 권장 사항:** Entra ID와 SCIM을 통합하려면 다음이 필요합니다.
        1. Entra ID가 클레임으로 `user.objectid`를 보내는지 확인합니다.
        2. Entra ID에서 이 클레임 이름을 `userUID`로 설정하거나, 다른 클레임 이름을 사용하려면 Grafana의 `assertion_attribute_external_uid`를 Entra ID에서 선택한 클레임 이름과 일치하도록 설정합니다.

## 고급 설정

고급 설정과 문제 해결은 다음 페이지 중 하나를 참고하세요.

- [SAML 요청 서명 설정하기](configure-saml-signing-encryption/index.md)
- [SAML 단일 로그아웃 설정하기](configure-saml-single-logout/index.md)
- [조직 매핑 설정하기](configure-saml-org-mapping/index.md)
- [역할 및 팀 동기화 설정하기](configure-saml-team-role-mapping/index.md)
- [SAML 설정 옵션](saml-configuration-options/index.md)
- [문제 해결](troubleshoot-saml/index.md)
