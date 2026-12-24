<!-- 원문: https://docs.docker.com/faqs/security/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 보안 FAQ

## SSO

### Docker는 어떤 SSO 흐름을 지원하나요?

Docker는 서비스 공급자 시작(SP-initiated) SSO 흐름을 지원합니다. 사용자가 Docker Hub 또는 Docker Desktop에 로그인해 SSO 인증 과정을 시작해야 합니다.

### Docker SSO는 다단계 인증을 지원하나요?

조직이 SSO를 사용하면 다단계 인증은 Docker 플랫폼이 아니라 ID 공급자 수준에서 제어됩니다.

### SSO를 사용할 때 Docker ID를 유지할 수 있나요?

개인 Docker ID가 있는 사용자는 저장소, 이미지, 자산에 대한 소유권을 유지합니다. SSO가 강제되면 회사 도메인 이메일을 사용하는 기존 계정이 조직에 연결됩니다. 기존 계정 없이 로그인하는 사용자에게는 새 계정과 Docker ID가 자동으로 만들어집니다.

### SSO 구성에 필요한 방화벽 규칙이 있나요?

`login.docker.com`에 접근할 수 있으면 특정 방화벽 규칙은 필요하지 않습니다. 이 도메인은 일반적으로 기본적으로 접근할 수 있지만, SSO 설정에 문제가 발생하면 일부 조직에서는 방화벽 설정에서 허용해야 할 수 있습니다.

### Docker는 IdP의 기본 세션 타임아웃을 사용하나요?

예, Docker는 표준 `SessionNotOnOrAfter` 요소 대신 사용자 지정 `dockerSessionMinutes` SAML 속성을 사용해 IdP의 세션 타임아웃을 지원합니다. 자세한 내용은 [SSO 속성](../security/authentication/single-sign-on/connect.md#sso-attributes)을 참고하세요.

### Docker SSO에서 여러 ID 공급자를 사용할 수 있나요?

예. Docker는 여러 IdP 구성을 지원하며, 하나의 도메인을 여러 IdP와 연결할 수 있습니다.

### Docker SSO는 어떤 ID 공급자를 지원하나요?

Docker는 모든 SAML 2.0 ID 공급자를 지원하며, OpenID Connect(OIDC)의 경우 Microsoft Entra ID(이전 Azure AD)를 지원합니다. Docker Home에서 **SAML 2.0** 또는 **Azure AD (OIDC)** 연결 유형을 선택하세요. OAuth 2.0은 별도의 SSO 연결 유형이 아닙니다.

SCIM은 사용자를 프로비저닝하며 로그인과는 별개입니다. [사용자 프로비저닝](../security/provisioning/index.md)을 참고하세요.

### SSO를 구성한 뒤 ID 공급자를 변경할 수 있나요?

예. Docker SSO 연결에서 기존 IdP 구성을 삭제한 다음 [새 IdP를 사용해 SSO를 구성](../security/authentication/single-sign-on/connect.md)하세요. 이미 강제 적용을 켰다면 공급자 연결을 업데이트하기 전에 강제 적용을 끄세요.

### SSO를 구성하려면 ID 공급자의 어떤 정보가 필요한가요?

IdP의 다음 값을 Docker에 붙여 넣으세요.

- SAML 2.0(Microsoft Entra ID SAML 포함): SAML 로그인 URL과 공개 X.509 인증서. Entra ID에서는 로그인 URL을 **Login URL**이라고 합니다.
- OpenID Connect(OIDC)용 Microsoft Entra ID: **Client ID**, **Client Secret**, **Azure AD Domain**.

Docker에서 SAML **Entity ID**와 **ACS URL** 또는 OIDC **Redirect URI**를 복사해 IdP에 붙여 넣으세요. [싱글 사인온 설정](../security/authentication/single-sign-on/connect.md)을 참고하세요.

### 기존 인증서가 만료되면 어떻게 되나요?

ID 공급자에 문의해 새 X.509 인증서를 받으세요. Docker Home의 [SSO 구성 설정](../security/authentication/single-sign-on/manage.md#manage-sso-connections)에서 새 인증서로 업데이트하세요.

- 조직이 SSO를 강제하면 사용자 이름과 비밀번호 자격 증명은 동작하지 않습니다.
- 조직이 SSO를 강제하지 않으면 사용자는 사용자 이름과 비밀번호 자격 증명으로 로그인할 수 있습니다.

추가 도움이 필요하면 [Docker 지원팀](https://app.docker.com/support/contact)에 문의하세요.

### SSO가 켜져 있을 때 IdP가 중단되면 어떻게 되나요?

SSO가 강제되어 있으면 IdP가 중단된 동안 사용자가 Docker Hub에 접근할 수 없습니다. 하지만 개인 액세스 토큰을 사용해 CLI에서 Docker Hub 이미지에 접근할 수는 있습니다.

SSO가 켜져 있지만 강제되지 않았다면 사용자는 사용자 이름/비밀번호 인증으로 대체할 수 있습니다.

### 봇 계정이 SSO를 사용하는 조직에 접근하려면 시트가 필요한가요?

예, 봇 계정도 일반 사용자처럼 시트가 필요합니다. IdP에 별칭이 아닌 도메인 이메일이 있어야 하며 Docker Hub에서 시트를 하나 사용합니다. 봇 계정을 IdP에 추가하고 액세스 토큰을 만들어 다른 자격 증명을 대체할 수 있습니다.

### Entra ID SSO 연결 오류는 어떻게 해결하나요?

Entra ID에서 SSO 연결에 필요한 API 권한을 구성했는지 확인하세요. Entra ID 테넌트에서 관리자 동의를 부여해야 합니다. [Entra ID(이전 Azure AD) 문서](https://learn.microsoft.com/en-us/azure/active-directory/manage-apps/grant-admin-consent?pivots=portal#grant-admin-consent-in-app-registrations)를 참고하세요.

## 프로비저닝

### SAML SSO는 Just-in-Time 프로비저닝을 사용하나요?

예. SSO 연결을 구성하면 Docker가 Just-in-Time(JIT) 프로비저닝을 켭니다. SCIM을 구성하고 테스트한 뒤에는 JIT를 끌 수 있습니다. [Just-in-Time 프로비저닝](../security/provisioning/just-in-time.md)을 참고하세요.

### JIT와 SCIM을 함께 사용할 수 있나요?

예, 하지만 Docker는 프로비저닝 소스를 하나만 사용할 것을 권장합니다. 둘 다 활성화하면 로그인과 SCIM 동기화가 각각 사용자의 전체 이름과 팀 멤버십을 변경할 수 있으므로 값이 왔다 갔다 바뀔 수 있습니다. 둘 다 활성화하기 전에 [SCIM이 JIT와 함께 동작하는 방식](../security/provisioning/scim/index.md#choose-how-scim-works-with-jit)을 검토하세요.

### SCIM으로 사용자에게 즉시 접근 권한을 부여하려면 어떻게 하나요?

IdP가 Provision on Demand를 지원하면 이를 사용해 다음 예약된 SCIM 동기화 전에 사용자를 동기화하세요. 이렇게 하면 JIT를 활성화하지 않고도 즉시 프로비저닝할 수 있습니다.

### 조직에 사용자를 수동으로 추가해야 하나요?

JIT, SCIM 또는 자동 프로비저닝의 대상이 되는 사용자라면 그럴 필요가 없습니다. JIT가 꺼져 있고 사용자가 IdP의 Docker 애플리케이션에 할당되어 있지 않은 경우처럼 이 중 어떤 방법도 적용되지 않으면 조직 소유자가 사용자를 초대해야 합니다.

### 사용자가 SSO로 인증할 때 다른 이메일 주소를 사용할 수 있나요?

모든 사용자는 SSO 설정 시 지정한 이메일 도메인으로 인증해야 합니다. SSO가 강제되지 않은 경우 이메일 주소가 확인된 도메인과 일치하지 않는 사용자는 사용자 이름과 비밀번호를 사용해 게스트로 로그인할 수 있지만, 초대를 받은 경우에만 가능합니다.

### 사용자는 자신이 Docker 조직에 추가된다는 것을 어떻게 알 수 있나요?

SSO를 켜면 사용자가 다음에 Docker Hub 또는 Docker Desktop에 로그인할 때 SSO로 인증하라는 메시지가 표시됩니다. 시스템이 사용자의 도메인 이메일을 감지하고 대신 SSO 자격 증명으로 로그인하라는 메시지를 표시합니다.

CLI에 접근하려면 사용자가 개인 액세스 토큰으로 인증해야 합니다.

### 기존 사용자를 비SSO 계정에서 SSO 계정으로 전환할 수 있나요?

예, 기존 사용자를 SSO 계정으로 전환할 수 있습니다. 사용자에게 다음이 준비되어 있는지 확인하세요.

- 회사 도메인 이메일 주소와 IdP의 계정
- Docker Desktop 버전 4.4.2 이상
- CLI 접근용 비밀번호를 대체하기 위해 만든 개인 액세스 토큰
- 비밀번호 대신 [PAT 또는 OAT](../security/access-tokens/index.md)를 사용하거나, GitHub Actions의 경우 [OIDC 연결](../security/authentication/oidc-connections/index.md)을 사용하도록 업데이트된 CI/CD 파이프라인

자세한 지침은 [싱글 사인온 구성](../security/authentication/single-sign-on/connect.md)을 참고하세요.

### Docker SSO는 IdP와 완전히 동기화되나요?

JIT만으로는 그렇지 않습니다. JIT는 사용자가 인증할 때 프로비저닝하지만, IdP에서 나간 사용자를 프로비저닝 해제하지는 않습니다. [해당 사용자를 수동으로 제거](../accounts/organization/manage/members.md#remove-member-from-organization)해야 합니다.

[SCIM](../security/provisioning/scim/index.md)은 자동 프로비저닝 해제를 포함해 사용자와 그룹을 지속적으로 동기화합니다.

### Just-in-Time 프로비저닝을 끄면 사용자 로그인에 어떤 영향이 있나요?

SCIM이 활성화되어 있는 동안에만 JIT를 끌 수 있습니다. JIT가 꺼져 있으면 사용자는 이미 구성원이거나, 대기 중인 초대가 있거나, SCIM을 통해 프로비저닝되어야 합니다. 이 기준을 충족하지 않는 사용자에게는 "Access denied" 오류가 표시되며 관리자의 초대가 필요합니다.

[JIT 프로비저닝 비활성화](../security/provisioning/just-in-time.md#disable)를 참고하세요.

### 초대 없이 조직에 참여할 수 있나요?

예. JIT는 사용자가 SSO로 로그인할 때 사용자를 추가할 수 있고, SCIM은 IdP에서 할당된 사용자를 프로비저닝할 수 있으며, 자동 프로비저닝은 이메일 주소가 확인된 도메인과 일치하는 기존 Docker 사용자를 추가할 수 있습니다. 자동 프로비저닝 방법이 없으면 조직 소유자가 사용자를 초대해야 합니다.

### SCIM을 켜면 라이선스가 있는 기존 사용자는 어떻게 되나요?

SCIM은 JIT로 생성되었거나 수동으로 추가된 사용자를 포함해, 이메일 도메인이 SSO 연결에서 확인된 조직 구성원을 관리하고 프로비저닝 해제할 수 있습니다. IdP가 일치하는 이메일 주소를 가진 사용자를 푸시하면 SCIM이 기존 Docker 계정을 연결합니다. 이메일 도메인이 해당 연결에서 확인되지 않은 구성원은 SCIM의 관리 대상에서 제외됩니다. SCIM을 유일한 프로비저닝 소스로 사용하려면 [JIT에서 SCIM으로 마이그레이션](../security/provisioning/scim/migrate-scim.md)을 참고하세요.

### Docker Hub에서 사용자 정보가 표시되나요?

모든 Docker 계정에는 네임스페이스와 연결된 공개 프로필이 있습니다. 전체 이름 같은 사용자 정보가 표시되지 않게 하려면 SSO 및 SCIM 매핑에서 해당 속성을 제거하거나, 사용자의 전체 이름을 대체할 다른 식별자를 사용하세요.

## 강제 적용

### Docker SSO는 명령줄을 통한 인증을 지원하나요?

SSO가 강제되면 [비밀번호로 Docker CLI에 접근할 수 없습니다](../security/security-announcements.md#deprecation-of-password-logins-on-cli-when-sso-enforced). 각 사용자는 [개인 액세스 토큰(PAT)](../security/access-tokens/personal-access-tokens.md)으로 로그인해야 합니다. SSO가 강제되기 전에 이미 PAT를 사용하던 사용자는 해당 PAT를 계속 사용할 수 있습니다.

CI/CD와 기타 자동화에는 [조직 액세스 토큰(OAT)](../security/access-tokens/organization-access-tokens.md) 또는 PAT를 사용하세요. GitHub Actions의 경우 장기 토큰을 저장하는 대신 [OIDC 연결](../security/authentication/oidc-connections/index.md)을 사용할 수 있습니다. [액세스 토큰](../security/access-tokens/index.md)을 참고하세요.

### SSO는 자동화 시스템과 CI/CD 파이프라인에 어떤 영향을 주나요?

SSO를 강제하기 전에 자동화와 CI/CD의 비밀번호를 액세스 토큰으로 교체하세요. 조직이 소유한 파이프라인에는 [조직 액세스 토큰(OAT)](../security/access-tokens/organization-access-tokens.md)을 우선 사용하세요. 작업을 개인으로 실행해야 할 때는 [개인 액세스 토큰(PAT)](../security/access-tokens/personal-access-tokens.md)을 사용하세요. GitHub Actions의 경우 장기 토큰을 저장하는 대신 [OIDC 연결](../security/authentication/oidc-connections/index.md)을 사용할 수 있습니다.

### SSO를 즉시 강제하지 않고 켤 수 있나요?

예, 강제하지 않고 SSO를 켤 수 있습니다. 사용자는 로그인 화면에서 Docker ID(표준 이메일과 비밀번호) 또는 도메인이 확인된 이메일 주소(SSO) 중에서 선택할 수 있습니다.

### SSO가 강제되었는데도 사용자가 사용자 이름과 비밀번호로 로그인할 수 있는 이유는 무엇인가요?

등록된 도메인에 속하지 않지만 조직에 초대된 게스트 사용자는 SSO ID 공급자를 통해 로그인하지 않습니다. SSO 강제 적용은 확인된 도메인에 속한 사용자에게만 적용됩니다.

### 프로덕션에 적용하기 전에 SSO 기능을 테스트할 수 있나요?

예, 5시트 Business 구독으로 테스트 조직을 만들 수 있습니다. 테스트할 때는 SSO를 켜되 강제하지는 마세요. 강제하면 모든 도메인 이메일 사용자가 테스트 환경에 로그인해야 합니다.

### SSO 강제와 로그인 강제의 차이는 무엇인가요?

이 둘은 독립적으로 또는 함께 사용할 수 있는 별개의 기능입니다.

- SSO를 강제하면 사용자가 Docker ID 대신 SSO 자격 증명으로 로그인하므로 자격 증명을 더 잘 관리할 수 있습니다.
- Docker Desktop 로그인을 강제하면 사용자가 항상 조직의 구성원인 계정으로 로그인하므로 보안 설정과 구독 혜택이 항상 적용됩니다.

자세한 내용은 [Desktop 로그인 강제](../desktop/enterprise/enforce-sign-in/index.md#enforcing-sign-in-versus-enforcing-single-sign-on-sso)를 참고하세요.

## 도메인

### 하위 도메인을 추가할 수 있나요?

예, SSO 연결에 하위 도메인을 추가할 수 있습니다. 모든 이메일 주소는 연결에 추가한 도메인을 사용해야 합니다. DNS 공급자가 같은 도메인에 여러 TXT 레코드를 지원하는지 확인하세요.

### DNS TXT 레코드를 영구적으로 유지해야 하나요?

도메인을 추가하기 위한 일회성 확인이 끝나면 TXT 레코드를 제거할 수 있습니다. 다만 조직이 ID 공급자를 변경해 SSO를 다시 설정해야 하면 도메인을 다시 확인해야 합니다.

### 여러 조직에서 같은 도메인을 확인할 수 있나요?

조직 수준에서는 여러 조직에서 같은 도메인을 확인할 수 없습니다. 여러 조직에 대해 하나의 도메인을 확인하려면 Docker Business 구독이 있어야 하며 회사를 만들어야 합니다. 회사를 사용하면 조직을 중앙에서 관리하고 회사 수준에서 도메인을 확인할 수 있습니다.
