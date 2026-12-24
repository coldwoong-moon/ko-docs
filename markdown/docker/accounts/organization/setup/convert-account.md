<!-- 원문: https://docs.docker.com/accounts/organization/setup/convert-account/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker 계정을 조직으로 전환하기

**구독:** Team, Business<br>
**대상:** 관리자

전환하면 [Docker ID](../../index.md)가 개인 계정 대신 조직이 됩니다. Docker ID는 그대로 유지되므로 저장소 네임스페이스와 이름도 그대로 유지됩니다. 두 명 이상이 계정과 그 저장소에 접근해야 할 때 기존 개인 계정을 조직으로 전환하세요. 새 네임스페이스를 선택하고 Docker ID를 개인 계정으로 유지하려면 [Docker 조직 만들기](orgs.md)를 참고하세요.

## 전환

계정을 조직으로 전환하면 다음과 같이 됩니다.

- 계정에 [Docker Team](../../../subscription-billing/plans/docker.md) 구독이 적용됩니다. 개인 계정이 유료 요금제였다면 같은 결제 주기가 유지됩니다.
- Docker에서 로그아웃됩니다. 이메일 주소는 더 이상 어떤 Docker 계정에도 속하지 않습니다. 이 주소로 다시 [가입](https://hub.docker.com/signup)하거나 기존 계정이 이 주소를 사용하도록 업데이트할 수 있습니다.
- 저장소 공동 작업자가 제거됩니다. [공동 작업자를 조직에 초대](../manage/members.md)한 다음 저장소에 접근할 수 있는 [팀](../manage/manage-a-team.md)에 추가하세요.
- 기존 자동 빌드는 새 소유자가 설정한 것처럼 표시됩니다.

## 사전 요구 사항

개인 계정을 조직으로 전환하기 전에 다음을 확인하세요.

- 개인 계정에 인증된 이메일 주소가 있어야 합니다.
- [조직 소유자로 할당](#choose-an-organization-owner)할 별도의 Docker ID가 필요합니다.
- 개인 계정이 조직, 팀, 회사에 속해 있지 않아야 합니다. 속해 있으면 전환하기 전에 [조직에서 탈퇴](#leave-an-existing-organization)해야 합니다.

!!! tip "Tip"

    계정을 전환하면 해당 계정의 개인 액세스 토큰은 동작하지 않습니다. 새 소유자로 로그인하여 전환된 조직의 [조직 액세스 토큰(OAT)](../../../security/access-tokens/organization-access-tokens.md)을 만드세요.

### 조직 소유자 선택하기

전환하려면 소유자를 지정해야 합니다. 소유자는 조직을 구성하고 관리할 수 있는 전체 관리 권한을 가집니다. 전환 후에 소유자를 더 추가할 수 있습니다. 각 소유자는 별도의 개인 계정으로 로그인한 다음 Docker Home에서 조직을 선택합니다.

다른 사람을 소유자로 지정하려면 전환 중에 그 사람의 Docker ID를 입력합니다. 전환 후에도 접근이 필요하면 새 소유자가 조직에 초대할 수 있도록 다시 가입해야 합니다.

다른 소유자를 할당하지 않고 유일한 소유자로 남으려면 다른 이메일 주소로 두 번째 개인 계정을 만들어야 합니다. 새 계정의 Docker ID를 사용하세요.

- 예를 들어 전환하는 계정이 `alex@example.com`을 사용하면 `alex.admin@example.com`으로 소유자 계정을 만듭니다.
- 전환 후 `alex@example.com`은 더 이상 어떤 Docker 계정에도 속하지 않습니다.

전환 후 `alex.admin@example.com` 이메일을 다시 `alex@example.com`으로 업데이트할 수 있습니다. [이메일 주소 업데이트](../../individual/manage-account.md#update-email-address)를 참고하세요.

### 기존 조직에서 탈퇴하기

개인 계정이 이미 조직, 팀, 회사의 구성원인 경우 이 절차를 사용하세요. 이 모두에서 탈퇴한 후에 계정을 전환할 수 있습니다. 멤버십이 없으면 이 절을 건너뛰고 [계정을 전환](#convert-to-an-organization)하세요.

계정이 조직이나 회사의 유일한 소유자라면 먼저 다른 구성원에게 소유자 역할을 할당하세요. 그 구성원이 조직이나 회사를 관리할 수 있게 된 후에 탈퇴하세요.

조직과 그 팀에서 탈퇴하려면 다음을 수행하세요.

1. [Docker Home](https://app.docker.com/)에 로그인하고 조직을 선택합니다.
1. **Members**를 선택하고 자신의 사용자 이름을 찾습니다.
1. **Actions** 메뉴를 선택한 다음 **Leave organization**을 선택합니다.

## 조직으로 전환하기

계정을 조직으로 전환하는 것은 영구적입니다. 보관하려는 데이터나 설정을 백업하세요.

1. [Docker Home](https://app.docker.com/)에 로그인합니다.
1. 오른쪽 위 모서리에서 아바타를 선택합니다.
1. **Account settings**를 선택한 다음 **Convert**를 선택합니다.
1. 경고를 검토합니다. 이 작업은 되돌릴 수 없습니다.
1. **Username of new owner**를 입력합니다. 이메일 주소가 아니라 Docker ID를 입력하세요. 4~30자의 문자와 숫자를 사용합니다. Docker ID는 전환하는 계정과 다른 계정의 것이어야 합니다. 그 계정은 활성 상태이고 인증된 이메일 주소가 있어야 합니다.
1. **Confirm**을 선택합니다. Pro 요금제 계정의 경우 버튼은 **Confirm and purchase**입니다. 새 소유자는 알림 이메일을 받습니다. 조직을 관리하려면 해당 계정으로 로그인하세요.

## 다음 단계

- [조직 온보딩](onboard.md)
- [조직 액세스 토큰 만들기](../../../security/access-tokens/organization-access-tokens.md)
