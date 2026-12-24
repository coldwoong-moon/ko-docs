<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/saml/saml-file/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana 설정 파일로 SAML 인증 설정하기

!!! note

    [Grafana Enterprise](../../../../../introduction/grafana-enterprise.md)와 [Grafana Cloud](https://grafana.com/docs/grafana-cloud)에서 사용할 수 있습니다.

    Grafana 설정에 대한 자세한 내용은 [설정](../../../../configure-grafana/index.md)을 참고하세요.

설정 파일을 사용하여 Grafana에서 SAML 인증을 설정하려면 다음 단계를 따릅니다.

1. Grafana 설정 파일의 `[auth.saml]` 섹션에서 [`enabled`](../../../../configure-grafana/enterprise-configuration/index.md#enabled-3)를 `true`로 설정합니다.
2. 요구 사항에 따라 SAML을 설정합니다. **[사용 가능한 모든 설정 옵션](../saml-configuration-options/index.md)을 검토하세요**.
3. IdP별 설정은 다음을 참고하세요.
    - [Okta로 SAML 설정하기](../configure-saml-with-okta/index.md)
    - [Entra ID로 SAML 설정하기](../configure-saml-with-entraid/index.md)
4. 설정 파일을 저장한 다음 Grafana 서버를 다시 시작합니다.

!!! warning

    SSO Settings API, SAML UI, Terraform 또는 [런타임 설정 업데이트](../../../../configure-grafana/settings-updates-at-runtime/index.md)를 통해 SAML을 설정한 적이 있으면 저장된 값이 이 파일을 재정의하며, UI나 이 파일 어디에도 이를 알려 주는 표시가 없습니다. 이 경우 여기에서 `private_key`, `certificate` 또는 IdP 메타데이터를 순환해도 효과가 없습니다.

    자격 증명을 순환하기 전에 [저장된 설정 확인하기](../../../../configure-grafana/settings-updates-at-runtime/index.md#check-for-stored-settings)를 참고하세요.

다음은 SAML을 사용하는 Grafana 설정 파일의 예입니다.

```ini
[server]
root_url = https://grafana.example.com

[auth.saml]
enabled = true
name = My IdP
auto_login = false
private_key_path = "/path/to/private_key.pem"
certificate_path = "/path/to/certificate.cert"
idp_metadata_url = "https://my-org.okta.com/app/my-application/sso/saml/metadata"
assertion_attribute_name = DisplayName
assertion_attribute_login = Login
assertion_attribute_email = Email
assertion_attribute_groups = Group
```

## SAML 이름 ID

`name_id_format` 설정 필드는 SAML 어설션에서 요청하는 NameID 요소의 형식을 지정합니다.

기본적으로 `urn:oasis:names:tc:SAML:2.0:nameid-format:transient`로 설정되며 설정 파일에 지정할 필요가 없습니다.

다음 목록에는 유효한 설정 필드 값이 포함되어 있습니다.

| 설정 파일 또는 Terraform의 `name_id_format` 값 | UI의 `Name identifier format` |
| ------------------------------------------------------------- | ---------------------------------- |
| `urn:oasis:names:tc:SAML:2.0:nameid-format:transient` | Default |
| `urn:oasis:names:tc:SAML:1.1:nameid-format:unspecified` | Unspecified |
| `urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress` | Email address |
| `urn:oasis:names:tc:SAML:2.0:nameid-format:persistent` | Persistent |
| `urn:oasis:names:tc:SAML:2.0:nameid-format:transient` | Transient |

## 최대 발급 지연

SAML 응답 재전송 공격과 SP(Grafana)와 IdP 사이의 내부 시계 오차를 방지합니다. SP가 AuthnRequest를 발급한 시점과 SP(Grafana)가 이를 처리하는 시점 사이의 최대 시간을 설정할 수 있습니다.

이 설정 옵션은 `max_issue_delay = 90s` 또는 `max_issue_delay = 1h`처럼 기간으로 지정합니다.

## 메타데이터 유효 기간

SP 메타데이터는 인증서 순환이나 위치 바인딩 변경 등으로 인해 언젠가 만료될 가능성이 높습니다. Grafana에서는 메타데이터가 얼마 동안 유효해야 하는지 지정할 수 있습니다. `validUntil` 필드를 활용하여 메타데이터가 언제까지 유효한지 소비자에게 알릴 수 있습니다. 이 시점은 현재 시간에 기간을 더하여 계산합니다.

이 설정 옵션은 `metadata_valid_duration = 48h`처럼 기간으로 지정합니다.

## 새 사용자 등록 허용하기

기본적으로 SAML 인증을 사용하는 새 Grafana 사용자에게는 계정이 자동으로 만들어집니다. 인증과 계정 생성을 분리하고 기존 계정이 있는 사용자만 SAML로 로그인할 수 있게 하려면 `allow_sign_up` 옵션을 false로 설정합니다.

## 자동 로그인 설정하기

로그인 화면을 건너뛰고 자동으로 로그인을 시도하려면 `auto_login` 옵션을 true로 설정합니다.
여러 인증 공급자가 자동 로그인을 사용하도록 설정되어 있으면 이 설정은 무시됩니다.

자동 로그인 동작과 문제 해결에 대한 자세한 내용은 [자동 로그인](../../index.md#automatic-oauth-login)을 참고하세요.

```
auto_login = true
```

## 허용된 조직 설정하기

[`allowed_organizations`](../../../../configure-grafana/enterprise-configuration/index.md#allowed_organizations) 옵션을 사용하면 조직 목록을 지정할 수 있으며, 사용자는 그중 하나 이상의 조직의 구성원이어야 Grafana에 로그인할 수 있습니다.

SAML 어트리뷰트에서 사용자의 조직 목록을 가져오려면 `assertion_attribute_org` 옵션을 설정해야 합니다. 이 옵션은 사용자가 속한 조직 목록이 어떤 SAML 어트리뷰트에 들어 있는지 지정합니다.

공백이 포함된 값을 목록에 넣으려면 다음 JSON 구문을 사용합니다.

```ini
allowed_organizations = ["org 1", "second org"]
```

## HTTP-Post 바인딩으로 SAML 설정하기

ID 공급자(IdP)가 SAML 싱글 사인온(SSO)에 여러 바인딩을 지원하는 경우 Grafana는 기본적으로 `HTTP-Redirect` 바인딩을 사용합니다. IdP가 `HTTP-Post binding`만 지원하는 경우 Grafana가 IdP에 POST 요청을 시작할 수 있도록 `content_security_policy_template`(`content_security_policy = true`인 경우)과 `content_security_policy_report_only_template`(`content_security_policy_report_only = true`인 경우)을 업데이트해야 할 수 있습니다. 이러한 설정은 Grafana가 보내는 [콘텐츠 보안 정책(CSP)](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy) 헤더를 정의하는 데 사용됩니다.

Grafana가 IdP에 POST 요청을 시작할 수 있게 하려면 Grafana 설정 파일에서 `content_security_policy_template` 및 `content_security_policy_report_only_template` 설정을 업데이트하고 `form-action` 지시문에 ID 공급자 도메인을 추가합니다. 기본적으로 `form-action` 지시문은 Grafana와 같은 도메인에 대한 POST 요청만 허용하는 `self`로 설정되어 있습니다. ID 공급자 도메인에 대한 POST 요청을 허용하려면 `form-action 'self' https://idp.example.com`처럼 ID 공급자 도메인을 포함하도록 `form-action` 지시문을 업데이트합니다.

!!! note

    Grafana Cloud 인스턴스의 경우 Grafana 인스턴스의 `content_security_policy_template` 및 `content_security_policy_report_only_template` 설정을 업데이트하려면 Grafana 지원팀에 문의하세요. 이때 IdP의 메타데이터 URL/파일을 제공해 주세요.

## IdP 시작 싱글 사인온(SSO)

기본적으로 Grafana는 서비스 공급자(SP)가 시작한 로그인(사용자가 Grafana의 로그인 페이지를 통해 SAML로 로그인하는 경우)만 허용합니다. 사용자가 ID 공급자(IdP)에서 직접 Grafana에 로그인하게 하려면 `allow_idp_initiated` 설정 옵션을 `true`로 설정하고 `relay_state`를 IdP 설정에 지정된 것과 같은 값으로 설정합니다.

IdP 시작 SSO에는 몇 가지 보안 위험이 있으므로 이 기능을 활성화하기 전에 위험을 이해해야 합니다. IdP가 시작하는 로그인을 사용하면 Grafana는 요청하지 않은 SAML 응답을 받으며 로그인 흐름을 사용자가 시작했는지 확인할 수 없습니다. 이로 인해 SAML 메시지가 도난당하거나 교체되었는지 감지하기 어렵습니다. 따라서 IdP가 시작하는 로그인은 로그인 교차 사이트 요청 위조(CSRF) 및 중간자(MITM) 공격에 취약합니다. IdP가 시작하는 로그인의 사용은 권장하지 않으며, 가능하면 항상 비활성화된 상태로 유지하세요.

## 어설션 매핑

`assertion_attribute_name`은 특수한 어설션 매핑으로, SAML 응답의 단일 어설션 어트리뷰트에 대한 매핑을 나타내는 단순한 키이거나 `$__saml{<attribute>}` 구문을 사용하는 변수가 있는 복잡한 템플릿일 수 있습니다. 이 프로퍼티가 잘못 설정되면 Grafana는 시작할 때 오류 메시지를 로깅하고 SAML 로그인을 허용하지 않습니다. 템플릿의 변수가 SAML 응답에 없는 경우에도 Grafana는 로그인 시도 후 오류를 로깅합니다.

자세한 내용은 [어설션 매핑](../index.md#assertion-mapping)을 참고하세요.

예:

```ini
#plain string mapping
assertion_attribute_name = displayName
```

```ini
#template mapping
assertion_attribute_name = $__saml{firstName} $__saml{lastName}
```
