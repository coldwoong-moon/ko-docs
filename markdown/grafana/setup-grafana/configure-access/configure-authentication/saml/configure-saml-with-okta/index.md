<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/saml/configure-saml-with-okta/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Okta SAML 설정하기

Grafana는 Okta를 통한 사용자 인증을 지원하며, 이는 사용자가 싱글 사인온으로 Grafana에 접근하게 하려는 경우에 유용합니다. 이 가이드에서는 [Okta](https://okta.com/)를 사용하여 Grafana에서 SAML 인증을 설정하는 단계를 안내합니다. Admin Console에 접근하고 SAML 통합을 만들려면 Okta 조직의 관리자여야 합니다. 또한 Grafana 설정 파일을 편집하고 Grafana 서버를 다시 시작할 권한이 필요합니다.

## 시작하기 전에

- Okta와의 SAML 통합을 설정하려면 먼저 Okta 조직 안에 앱 통합을 만듭니다. [Okta에서 앱 통합 추가하기](https://help.okta.com/en/prod/Content/Topics/Apps/apps-overview-add-apps.htm)
- SAML 인증을 관리할 권한이 있는지 확인합니다. Grafana의 역할과 권한에 대한 자세한 내용은 [역할 및 권한](../../../../../administration/roles-and-permissions/index.md)을 참고하세요.

## Okta로 SAML 설정하기

!!! caution

    이 단계는 참고용일 뿐이며, 최신 안내는 [공식 Okta 문서](https://help.okta.com/)를 참고하세요.

1. [Okta 포털](https://login.okta.com/)에 로그인합니다.
1. 오른쪽 위에서 **Admin**을 클릭하여 Okta 조직의 Admin Console로 이동합니다. Developer Console에 있는 경우 왼쪽 위에서 **Developer Console**을 클릭한 다음 **Classic UI**를 클릭하여 Admin Console로 전환합니다.
1. Admin Console에서 **Applications** > **Applications**로 이동합니다.
1. **Create App Integration**을 클릭하여 Application Integration Wizard를 시작합니다.
1. **Sign-in method**로 **SAML 2.0**을 선택합니다.
1. **Create**를 클릭합니다.
1. **General Settings** 탭에서 Grafana 통합의 이름을 입력합니다. 로고를 업로드할 수도 있습니다.
1. **Configure SAML** 탭에서 Grafana 인스턴스와 관련된 SAML 정보를 입력합니다.
    - **Single sign on URL** 필드에는 Grafana 인스턴스의 `/saml/acs` 엔드포인트 URL을 사용합니다. 예를 들어 `https://grafana.example.com/saml/acs`입니다.
    - **Audience URI (SP Entity ID)** 필드에는 `/saml/metadata` 엔드포인트 URL을 사용합니다. 기본적으로 Grafana 인스턴스의 `/saml/metadata` 엔드포인트입니다(예: `https://example.grafana.com/saml/metadata`). 다르게 설정할 수도 있지만 여기의 값은 Grafana SAML 설정의 `entity_id` 설정과 일치해야 합니다.
    - **Name ID format**과 **Application username**은 기본값으로 둡니다.

        !!! note

            SAML 단일 로그아웃을 활성화할 계획이라면 **Name ID format**을 `EmailAddress` 또는 `Persistent`로 설정하는 것을 고려하세요. 이 값은 Grafana 인스턴스의 `name_id_format` 설정과 일치해야 합니다.

    - **ATTRIBUTE STATEMENTS (REQUIRED)** 섹션에는 Grafana와 공유할 SAML 어트리뷰트를 입력합니다. Okta의 어트리뷰트 이름은 Grafana 안에 정의된 이름과 정확히 일치해야 합니다. 예를 들면 다음과 같습니다.

        | 어트리뷰트 이름(Grafana) | 이름과 값(Okta 프로필) | Grafana 설정(`auth.saml` 아래) |
        | --------------------------- | ---------------------------------------------------- | ----------------------------------------- |
        | Login | Login - `user.login` | `assertion_attribute_login = Login` |
        | Email | Email - `user.email` | `assertion_attribute_email = Email` |
        | DisplayName | DisplayName - `user.firstName + " " + user.lastName` | `assertion_attribute_name = DisplayName` |

    - **GROUP ATTRIBUTE STATEMENTS (OPTIONAL)** 섹션에는 그룹 어트리뷰트 이름을 입력하고(예: `Group`이며, Grafana의 `assertion_attribute_groups` 설정과 일치하는지 확인합니다), 모든 사용자 그룹을 반환하도록 필터를 `Matches regex .*`로 설정합니다. 이 그룹을 역할 할당에 사용하려면 [Okta로 역할 동기화 설정하기](../configure-saml-team-role-mapping/index.md#configure-role-sync-with-okta)를 참고하세요.

1. **Next**를 클릭합니다.
1. 마지막 Feedback 탭에서 양식을 작성한 다음 **Finish**를 클릭합니다.

## SCIM 프로비저닝을 사용할 때 SAML 어설션 설정하기

로그인한 사용자가 Okta를 통해 프로비저닝된 사용자와 같은 사용자인지 확인하려면 SAML 어설션 `assertion_attribute_external_id`를 매핑하여 SAML 어설션에 같은 `externalId`를 포함해야 합니다.

1. Okta 애플리케이션을 엽니다.
1. SAML 싱글 사인온 설정을 선택합니다.
1. `Attributes & Claims` 섹션을 편집합니다.
1. 다음 설정으로 새 클레임을 추가합니다.
    - 이름: `userUID`

### 설정 예제

| 어트리뷰트 이름(Grafana) | 이름과 값(Okta 프로필) | Grafana 기본 설정(`auth.saml` 아래) |
| --------------------------- | ------------------------------------------ | ------------------------------------------------- |
| userUID | userUID - `user.getInternalProperty("id")` | `assertion_attribute_login = userUID` |
