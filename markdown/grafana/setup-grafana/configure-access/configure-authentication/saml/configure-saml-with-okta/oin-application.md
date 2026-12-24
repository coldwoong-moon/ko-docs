<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/saml/configure-saml-with-okta/oin-application/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Okta 카탈로그 애플리케이션으로 SAML 설정하기

Grafana는 SAML 인증 흐름을 설정하는 여러 가지 방법을 제공합니다. 이 가이드에서는 Okta Integration Network(OIN) 애플리케이션을 사용하여 인증 흐름을 설정하는 방법에 초점을 맞춥니다.

Grafana Labs 애플리케이션은 [Okta Integration Network 카탈로그](https://www.okta.com/integrations/)에서 찾을 수 있습니다.

## 사전 요구 사항

- Grafana Enterprise 또는 유료 Grafana Cloud 계정.
- Grafana와 Okta 양쪽의 관리자 권한.

## 지원되는 기능

- SAML 싱글 사인온(SSO)
- SAML 어트리뷰트 매핑
- SAML 그룹 매핑
- SCIM 프로비저닝을 위한 SAML 외부 ID 매핑

## OIN 애플리케이션으로 SAML 설정하기

### Okta Integration Network 카탈로그에서

1. [Okta Integration Network 카탈로그](https://www.okta.com/integrations/)를 방문하여 **Grafana Labs**를 검색합니다.
1. **Grafana Labs** 애플리케이션 페이지에서 **+Add Integration**을 클릭합니다.
1. 통합을 추가할 테넌트를 선택합니다.

### Grafana Labs 애플리케이션 페이지에서

1. 필요한 경우 **Application label**을 업데이트합니다.
1. 도메인 이름을 설정합니다. 예를 들어 `your-grafana-domain.grafana.net`입니다.
1. **Done**을 클릭합니다.

| 필드 | 설명 |
| --------------------- | ---------------------------------------- |
| **Application label** | 애플리케이션의 이름입니다. |
| **Domain name** | Grafana 인스턴스의 도메인 이름입니다. |

### Grafana Labs Integration 페이지에서

1. **Assignments** 탭에서 애플리케이션에 접근할 수 있어야 하는 그룹이나 사용자를 추가합니다.
1. **Sign On** 탭에서 *Metadata URL*을 복사합니다.

## Grafana에서 SAML 설정 업데이트하기

### Grafana Labs SAML 설정 페이지에서

1. 왼쪽 메뉴에서 **Authentication** 섹션 안의 **SAML settings** 페이지로 이동합니다.
1. 필요한 유일한 단계는 **3. Connect Grafana with Identity Provider** 탭에 있는 **IdP Metadata URL** 필드에 *Metadata URL*을 붙여 넣는 것입니다.
1. 변경 사항을 저장하고 적용합니다.

이렇게 설정하면 사용자는 Okta 자격 증명으로 Grafana에 접근할 수 있습니다.
