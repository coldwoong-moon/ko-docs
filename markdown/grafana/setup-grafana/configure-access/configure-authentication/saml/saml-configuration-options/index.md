<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/saml/saml-configuration-options/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# SAML 설정 옵션

이 페이지는 Grafana에서 SAML 인증을 설정하기 위한 포괄적인 가이드를 제공합니다. Grafana 인스턴스의 SAML 인증을 설정하고 맞춤화하는 데 도움이 되는 자세한 설정 예제, 사용 가능한 설정 및 그 설명을 확인할 수 있습니다.

아래 표는 모든 SAML 설정 옵션을 설명합니다. 특정 옵션에 대한 자세한 내용은 아래를 계속 읽어 보세요. 다른 Grafana 설정과 마찬가지로 이러한 옵션을 [환경 변수](../../../../configure-grafana/index.md#override-configuration-with-environment-variables)로 적용할 수 있습니다.

| 설정 | 필수 | 설명 | 기본값 |
| ---------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| `enabled` | 아니요 | SAML 인증을 허용할지 여부입니다. | `false` |
| `name` | 아니요 | Grafana 사용자 인터페이스에서 SAML 인증을 가리키는 데 사용되는 이름입니다. | `SAML` |
| `entity_id` | 아니요 | 서비스 공급자의 엔티티 ID입니다. 서비스 공급자의 고유 식별자입니다. | `https://{Grafana URL}/saml/metadata` |
| `single_logout` | 아니요 | SAML 단일 로그아웃이 활성화되어 있는지 여부입니다. | `false` |
| `allow_sign_up` | 아니요 | SAML 로그인을 통한 새 Grafana 사용자 생성을 허용할지 여부입니다. `false`로 설정하면 기존 Grafana 사용자만 SAML로 로그인할 수 있습니다. | `true` |
| `auto_login` | 아니요 | SAML 자동 로그인이 활성화되어 있는지 여부입니다. | `false` |
| `allow_idp_initiated` | 아니요 | SAML IdP가 시작하는 로그인을 허용할지 여부입니다. | `false` |
| `certificate` 또는 `certificate_path` | 예 | SP X.509 인증서의 Base64로 인코딩된 문자열 또는 경로입니다. | |
| `private_key` 또는 `private_key_path` | 예 | SP 개인 키의 Base64로 인코딩된 문자열 또는 경로입니다. | |
| `signature_algorithm` | 아니요 | IdP에 대한 요청에 서명하는 데 사용되는 서명 알고리즘입니다. 지원되는 값은 rsa-sha1, rsa-sha256, rsa-sha512입니다. | |
| `idp_metadata`, `idp_metadata_path` 또는 `idp_metadata_url` | 예 | IdP SAML 메타데이터 XML의 Base64로 인코딩된 문자열, 경로 또는 URL입니다. | |
| `max_issue_delay` | 아니요 | SP가 AuthnRequest를 발급한 시점과 응답을 처리하는 시점 사이에 허용되는 최대 시간입니다. | `90s` |
| `metadata_valid_duration` | 아니요 | SP 메타데이터가 유효한 기간입니다. | `48h` |
| `relay_state` | 아니요 | IdP가 시작하는 로그인의 릴레이 상태입니다. IdP에 설정된 릴레이 상태와 일치해야 합니다. | |
| `assertion_attribute_name` | 아니요 | 사용자의 이름으로 사용할 SAML 어설션 안의 어트리뷰트의 친숙한 이름 또는 이름입니다. 또는 SAML 어설션 안의 어트리뷰트 이름과 일치하는 변수가 있는 템플릿일 수 있습니다. | `displayName` |
| `assertion_attribute_login` | 아니요 | 사용자 로그인 핸들로 사용할 SAML 어설션 안의 어트리뷰트의 친숙한 이름 또는 이름입니다. | `mail` |
| `assertion_attribute_email` | 아니요 | 사용자 이메일로 사용할 SAML 어설션 안의 어트리뷰트의 친숙한 이름 또는 이름입니다. | `mail` |
| `assertion_attribute_groups` | 아니요 | 사용자 그룹으로 사용할 SAML 어설션 안의 어트리뷰트의 친숙한 이름 또는 이름입니다. | |
| `assertion_attribute_role` | 아니요 | 사용자 역할로 사용할 SAML 어설션 안의 어트리뷰트의 친숙한 이름 또는 이름입니다. | |
| `assertion_attribute_org` | 아니요 | 사용자 조직으로 사용할 SAML 어설션 안의 어트리뷰트의 친숙한 이름 또는 이름입니다 | |
| `assertion_attribute_external_uid` | 아니요 | 사용자 외부 UID로 사용할 SAML 어설션 안의 어트리뷰트의 친숙한 이름 또는 이름입니다. | `userUID` |
| `allowed_organizations` | 아니요 | 쉼표나 공백으로 구분된 조직의 목록입니다. 로그인하려면 사용자가 하나 이상의 조직의 구성원이어야 합니다. | |
| `org_mapping` | 아니요 | 쉼표나 공백으로 구분된 Organization:OrgId:Role 매핑의 목록입니다. Organization은 "모든 사용자"를 의미하는 `*`일 수 있습니다. Role은 선택 사항이며 `None`, `Viewer`, `Editor`, `Admin` 값을 가질 수 있습니다. | |
| `role_values_none` | 아니요 | None 역할에 매핑될, 쉼표나 공백으로 구분된 역할의 목록입니다. | |
| `role_values_viewer` | 아니요 | Viewer 역할에 매핑될, 쉼표나 공백으로 구분된 역할의 목록입니다. | |
| `role_values_editor` | 아니요 | Editor 역할에 매핑될, 쉼표나 공백으로 구분된 역할의 목록입니다. | |
| `role_values_admin` | 아니요 | Admin 역할에 매핑될, 쉼표나 공백으로 구분된 역할의 목록입니다. | |
| `role_values_grafana_admin` | 아니요 | Grafana Admin(Super Admin) 역할에 매핑될, 쉼표나 공백으로 구분된 역할의 목록입니다. | |
| `skip_org_role_sync` | 아니요 | 조직 역할 동기화를 건너뛸지 여부입니다. | `false` |
| `name_id_format` | 아니요 | SAML AuthnRequest에서 요청하는 NameID 요소의 형식을 지정합니다. | `urn:oasis:names:tc:SAML:2.0:nameid-format:transient` |
| `client_id` | 아니요 | IdP에서 사용자에 대한 추가 정보를 가져오는 데 사용되는 IdP 서비스 애플리케이션의 클라이언트 ID입니다. (Microsoft Entra ID 전용) | |
| `client_secret` | 아니요 | IdP에서 사용자에 대한 추가 정보를 가져오는 데 사용되는 IdP 서비스 애플리케이션의 클라이언트 시크릿입니다. (Microsoft Entra ID 전용) | |
| `token_url` | 아니요 | IdP에서 접근 토큰을 가져올 URL입니다. (Microsoft Entra ID 전용) | |
| `force_use_graph_api` | 아니요 | IdP 서비스 애플리케이션을 사용하여 IdP에서 사용자에 대한 추가 정보를 가져올지 여부입니다. (Microsoft Entra ID 전용) | `false` |

## 자격 증명 순환하기

Grafana는 이러한 옵션을 데이터베이스에 저장할 수 있으며, 이 경우 설정 파일을 재정의합니다. SSO Settings API, SAML UI, Terraform 또는 [런타임 설정 업데이트](../../../../configure-grafana/settings-updates-at-runtime/index.md)를 통해 SAML을 설정했다면 저장된 값을 제거할 때까지 파일에서 자격 증명을 순환해도 효과가 없습니다. 저장된 설정이 `certificate`, `private_key`, `idp_metadata` 옵션을 지정하지 않더라도 이 옵션에는 이 내용이 적용됩니다.

[저장된 설정 확인하기](../../../../configure-grafana/settings-updates-at-runtime/index.md#check-for-stored-settings)를 참고하세요.

## SAML 설정 예제

```ini
[auth.saml]
enabled = true
auto_login = false
certificate_path = "/path/to/certificate.cert"
private_key_path = "/path/to/private_key.pem"
idp_metadata_path = "/my/metadata.xml"
max_issue_delay = 90s
metadata_valid_duration = 48h
assertion_attribute_name = displayName
assertion_attribute_login = mail
assertion_attribute_email = mail

assertion_attribute_groups = Group
assertion_attribute_role = Role
assertion_attribute_org = Org
role_values_viewer = external
role_values_editor = editor, developer
role_values_admin = admin, operator
role_values_grafana_admin = superadmin
org_mapping = Engineering:2:Editor, Engineering:3:Viewer, Sales:3:Editor, *:1:Editor
allowed_organizations = Engineering, Sales
```

## Terraform의 SAML 설정 예제

```terraform
resource "grafana_sso_settings" "saml_sso_settings" {
  provider_name = "saml"
  saml_settings {
    name                       = "SAML"
    auto_login                 = false
    certificate_path           = "/path/to/certificate.cert"
    private_key_path           = "/path/to/private_key.pem"
    idp_metadata_path          = "/my/metadata.xml"
    max_issue_delay            = "90s"
    metadata_valid_duration    = "48h"
    assertion_attribute_name   = "displayName"
    assertion_attribute_login  = "mail"
    assertion_attribute_email  = "mail"
    assertion_attribute_groups = "Group"
    assertion_attribute_role   = "Role"
    assertion_attribute_org    = "Org"
    role_values_editor         = "editor, developer"
    role_values_admin          = "admin, operator"
    role_values_grafana_admin  = "superadmin"
    org_mapping                = "Engineering:2:Editor, Engineering:3:Viewer, Sales:3:Editor, *:1:Editor"
    allowed_organizations      = "Engineering, Sales"
  }
}
```

`grafana_sso_settings` 리소스 사용에 대한 전체 레퍼런스는 [Terraform Registry](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/sso_settings)에서 확인하세요.
