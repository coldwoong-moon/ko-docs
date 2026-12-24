<!-- 원문: https://docs.docker.com/faqs/accounts/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 계정 FAQ

## 개인 계정

### Docker ID란 무엇인가요?

Docker ID는 Docker 제품에 접근할 수 있게 해 주는 Docker 계정의 사용자 이름입니다. Docker ID를 만들려면 다음 중 하나가 필요합니다.

- 이메일 주소
- Google 계정
- GitHub 계정

Docker ID는 4자에서 30자 사이여야 하며 숫자와 소문자만 포함할 수 있습니다. 특수 문자나 공백은 사용할 수 없습니다.

자세한 내용은 [Docker 계정 만들기](../accounts/individual/create-account.md)를 참고하세요.

### Docker ID를 변경할 수 있나요?

아니요. Docker ID는 생성된 뒤에는 변경할 수 없습니다. 다른 Docker ID가 필요하면 새 Docker ID로 새 Docker 계정을 만들어야 합니다.

Docker ID는 비활성화한 뒤 재사용할 수 없습니다.

### 원하는 Docker ID를 이미 다른 사람이 사용 중이면 어떻게 하나요?

사용자 이름에 대한 미국 상표권을 보유한 회사의 경우를 제외하고 모든 Docker ID는 선착순입니다.

Docker ID에 대한 상표권이 있으면 [Docker Support](https://app.docker.com/support/contact/)가 해당 Docker ID를 되찾아 드릴 수 있습니다.

### 개인 액세스 토큰 중 하나가 사라진 이유는 무엇인가요?

Docker Desktop에 로그인하면 CLI 인증을 위한 개인 액세스 토큰이 자동으로 생성됩니다. 계정 하나에 이러한 토큰을 5개까지 둘 수 있습니다. Docker Desktop이 토큰을 하나 더 만들면 자동 생성된 토큰 중 가장 오래전에 사용된 토큰이 삭제됩니다. 한 번도 사용하지 않은 토큰은 생성된 시점을 기준으로 순위가 매겨집니다. 삭제된 토큰은 토큰 목록에서 제거됩니다.

직접 만든 토큰은 이런 방식으로 삭제되지 않습니다. 직접 삭제할 때까지 목록에 남아 있습니다. 취소된 토큰은 **Revoked** 상태로 목록에 남습니다.

이러한 토큰이 생성되는 방식과 구분하는 방법은 [자동 생성된 PAT](../security/access-tokens/personal-access-tokens.md#auto-generated-tokens)를 참고하세요.

### \"Incorrect authentication credentials\"로 로그인이 실패하는 이유는 무엇인가요?

사용자 이름과 시크릿이 로그인할 수 있는 자격 증명과 일치하지 않으면 `docker login`이 `Incorrect authentication credentials`를 반환합니다. 개인 액세스 토큰이 잘못되었거나, 만료되었거나, 비활성 상태이거나, 취소된 경우와 사용자 이름이 토큰을 소유한 계정이 아닌 경우 모두 같은 메시지가 표시됩니다.

다음을 확인하세요.

1. 사용자 이름이 토큰을 소유한 계정의 Docker ID인지 확인합니다. 조직 이름은 [조직 액세스 토큰](../security/access-tokens/organization-access-tokens.md)에만 사용합니다.
1. 공백이나 줄바꿈 없이 전체 토큰을 붙여 넣었는지 확인합니다. Docker는 토큰을 한 번만 표시합니다. 토큰이 더 이상 없으면 [새 개인 액세스 토큰을 만드세요](../security/access-tokens/personal-access-tokens.md#create).
1. **Personal access tokens** 페이지에서 토큰을 찾아 상태에 따라 조치합니다.

    - **Expired:** 새 토큰을 만드세요. 만료 날짜는 변경할 수 없습니다.
    - **Inactive:** **Activate**를 선택하세요.
    - **Revoked:** 토큰을 다시 사용할 수 없습니다. 삭제하고 새 토큰을 만드세요.

## 조직

### 조직 이름 또는 네임스페이스란 무엇인가요?

조직 네임스페이스와 조직 이름은 서로 다릅니다.

네임스페이스는 조직의 영구적인 식별자입니다. 이미지 이름은 `namespace/image:tag`에서처럼 네임스페이스를 첫 부분으로 사용합니다. 네임스페이스는 변경할 수 없으며 기존 Docker ID와 같을 수 없습니다.

조직 이름은 조직의 공개 이름입니다. 조직 이름은 변경할 수 있습니다.

조직을 만들 때 설정하는 필드는 [Docker 조직 만들기](../accounts/organization/setup/orgs.md)를 참고하세요.

### 조직에 활성 사용자가 몇 명인지 어떻게 확인하나요?

조직에서 소프트웨어 자산 관리 도구를 사용하는 경우 이 도구로 Docker Desktop을 설치한 사용자 수를 확인할 수 있습니다. 이러한 소프트웨어를 사용하지 않는 경우 내부 설문 조사를 통해 누가 Docker Desktop을 사용하는지 파악할 수 있습니다.

자세한 내용은 [Docker 사용자와 Docker 계정 파악하기](../accounts/organization/setup/onboard.md#step-one-identify-your-docker-users)를 참고하세요.

### 소유자가 사용자를 조직에 추가하려면 먼저 사용자가 Docker에 인증해야 하나요?

아니요. 조직 소유자는 이메일 주소로 사용자를 초대할 수 있으며, 초대 과정에서 팀에 할당할 수도 있습니다.

### 조직 구성원이 Docker Desktop을 사용하기 전에 인증하도록 강제할 수 있나요? 그렇게 하면 어떤 이점이 있나요?

예. [로그인을 강제](../desktop/enterprise/enforce-sign-in/index.md)할 수 있습니다. 강제 적용을 구성할 때는 조직 표시 이름이 아니라 [조직 네임스페이스](../accounts/organization/setup/index.md#names-versus-namespaces)를 사용하세요. [로그인 강제 구성](../desktop/enterprise/enforce-sign-in/methods.md)을 참고하세요.

로그인을 강제하면 다음과 같은 이점이 있습니다.

- 사용자가 구독 혜택을 받을 수 있습니다.
- [Image Access Management](../desktop/enterprise/hardened-desktop/image-access-management.md)와 [Registry Access Management](../desktop/enterprise/hardened-desktop/registry-access-management.md) 같은 보안 기능이 적용됩니다.
- 사용자 활동에 대한 인사이트를 얻을 수 있습니다.

### 개인 Docker ID를 조직 계정으로 전환할 수 있나요?

예. 사용자 계정을 조직 계정으로 전환할 수 있습니다. 사용자 계정을 조직으로 전환한 뒤에는 개인 사용자 계정으로 되돌릴 수 없습니다.

사전 요구 사항과 지침은 [계정을 조직으로 전환하기](../accounts/organization/setup/convert-account.md)를 참고하세요.

### 싱글 사인온을 사용하는 개인 계정을 전환할 수 있나요?

아니요. **Convert**에 "Your account uses single sign-on. Contact your administrator to manage these settings."가 표시됩니다.

### 계정을 조직으로 전환한 뒤 로그인할 수 없는 이유는 무엇인가요?

전환하면 로그아웃되고 모든 Docker 계정에서 이메일 주소가 제거되므로 더 이상 그 이메일 주소로 로그인할 수 없습니다. 소유자로 지정한 Docker ID로 로그인하고 Docker Home에서 조직을 선택하세요. 다른 사람을 소유자로 지정했다면 다시 가입하고 해당 소유자에게 초대를 요청하세요. 전체 설명은 [Docker 계정을 조직으로 전환하기](../accounts/organization/setup/convert-account.md#conversion)를 참고하세요.

### 조직에 초대된 사람도 시트를 차지하나요?

예. 조직에 초대된 사용자는 아직 초대를 수락하지 않았더라도 프로비저닝된 시트 하나를 차지합니다.

초대를 관리하려면 [조직 구성원 관리](../accounts/organization/manage/members.md)를 참고하세요.

### 조직 소유자도 시트를 차지하나요?

예. 조직 소유자는 시트를 하나 차지합니다.

### 사용자, 초대받은 사람, 시트, 구성원의 차이는 무엇인가요?

- 사용자(User): Docker ID가 있는 Docker 사용자입니다.
- 초대받은 사람(Invitee): 관리자가 조직에 참여하도록 초대했지만 아직 초대를 수락하지 않은 사용자입니다.
- 시트(Seats): 조직에서 구매한 시트의 수입니다.
- 구성원(Member): 조직에 참여하라는 초대를 받고 수락한 사용자입니다. 조직 내 팀의 구성원을 가리킬 수도 있습니다.

### 조직이 두 개이고 한 사용자가 두 조직에 모두 속해 있으면 시트를 두 개 차지하나요?

예. 사용자가 두 조직에 속해 있으면 각 조직에서 시트를 하나씩 차지합니다.

### 일부 사용자의 Insights 데이터가 누락되는 이유는 무엇인가요?

이전 버전의 Docker Desktop에서는 일부 메트릭이 누락될 수 있습니다. 해당 사용자의 Docker Desktop을 최신 릴리스로 업데이트하세요.

사전 요구 사항과 Insights를 여는 방법은 [Insights](../accounts/organization/insights.md)를 참고하세요.

### 수집을 거부한 사용자가 Insights에 없는 이유는 무엇인가요?

Insights에는 **Send usage statistics**(`analyticsEnabled`)가 켜져 있는 사용자만 포함됩니다. 수집을 거부한 사용자의 설정을 켜세요. 대규모로 적용하려면 [Settings Management](../desktop/enterprise/hardened-desktop/settings-management/index.md)를 사용해 `analyticsEnabled`를 `true`로 설정하세요.

### Docker Engine 사용량이 Insights에 없는 이유는 무엇인가요?

Docker Desktop만 Insights 데이터를 보냅니다. 독립 실행형으로 설치한 Docker Engine은 데이터를 보내지 않습니다.

### 일부 사용자가 Insights에서 제외되는 이유는 무엇인가요?

Insights에는 조직과 연결된 계정으로 로그인하는 사용자가 포함됩니다. 나머지 사용자도 포함하려면 [로그인을 강제](../desktop/enterprise/enforce-sign-in/index.md)하세요.

### Insights에 데이터가 표시되지 않는 이유는 무엇인가요?

조직의 도메인을 확인할 때까지 Insights에 데이터가 표시되지 않을 수 있습니다. [도메인을 확인](../security/provisioning/domain-management.md)하세요.

### 회사

#### 일부 조직에 Docker Business 구독이 없어도 상위 회사를 사용할 수 있나요?

예, 하지만 회사에는 Docker Business 구독이 있는 조직만 추가할 수 있습니다. 자세한 내용은 [조직 더 추가하기](../accounts/company/new-company.md#add-more-organizations)를 참고하세요.

#### 조직 중 하나가 Docker Business에서 다운그레이드했지만 회사 소유자로서 여전히 접근해야 한다면 어떻게 되나요?

하위 조직에 접근하고 관리하려면 해당 조직에 Docker Business 구독이 있어야 합니다. 조직이 Docker Business에서 다운그레이드하면 해당 조직의 소유자가 회사 외부에서 조직을 관리해야 합니다. 자세한 내용은 [조직 더 추가하기](../accounts/company/new-company.md#add-more-organizations)를 참고하세요.

#### 회사 소유자도 구독 시트를 차지하나요?

다음 중 하나에 해당하지 않는 한 회사 소유자는 시트를 차지하지 않습니다.

- 회사에 속한 조직의 구성원으로 추가된 경우
- SSO가 활성화되어 있고 회사 소유자가 SSO로 로그인하는 경우. 이때 자동으로 조직 구성원으로 추가됩니다.

회사를 처음 만들면 해당 계정은 회사 소유자이자 조직 소유자가 되므로, 조직 소유자로 남아 있는 동안 시트를 하나 차지합니다. 이 시트를 비우려면 [다른 사용자를 조직 소유자로 할당](../accounts/organization/manage/members.md#update-member-role)하고 조직에서 자신을 제거하세요. 구독 시트를 사용하지 않고도 회사 소유자로서 전체 관리 접근 권한을 유지합니다.

#### 회사 소유자는 연결된 하위 조직에서 어떤 권한을 갖나요?

회사 소유자는 **Organizations** 페이지로 이동해 모든 하위 조직을 한곳에서 볼 수 있습니다. 또한 조직 구성원을 보거나 편집하고, 싱글 사인온(SSO) 및 System for Cross-domain Identity Management(SCIM) 설정을 변경할 수 있습니다. 회사 설정을 변경하면 회사에 속한 각 조직의 모든 사용자에게 영향을 줍니다.

자세한 내용은 [역할과 권한](../security/roles-and-permissions/index.md)을 참고하세요.
