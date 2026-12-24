<!-- 원문: https://docs.docker.com/accounts/individual/manage-account/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker 계정 관리하기

프로필, 이메일, 비밀번호, Google 또는 GitHub 로그인을 업데이트합니다.

## 계정 정보 업데이트하기

다른 Docker 사용자가 계정 정보를 볼 수 있습니다.

1. [Docker Home](https://app.docker.com/login)에 로그인합니다.
1. 오른쪽 위 모서리에서 아바타를 선택하고 **Account settings**를 선택합니다.
1. **Account information**을 선택합니다.
1. 다음 필드 중 원하는 항목을 업데이트한 다음 **Save**를 선택합니다.

    - **Full name**
    - **Company**
    - **Location**
    - **Website**
    - **Gravatar email**

## 이메일 주소 업데이트하기

Docker 계정에는 인증된 이메일 주소가 하나 있습니다. 계정에서 싱글 사인온(SSO)이나 SCIM(System for Cross-domain Identity Management) 프로비저닝을 사용하는 경우 이메일을 변경하려면 관리자에게 문의하세요.

1. [Docker Home](https://app.docker.com/login)에 로그인합니다.
1. 오른쪽 위 모서리에서 아바타를 선택하고 **Account settings**를 선택합니다.
1. **Email**을 선택합니다.
1. **New email address**에 새 주소를 입력합니다.
1. **Enter your password to confirm**에 비밀번호를 입력합니다.
1. **Verify email**을 선택합니다.
1. **Enter code**에 6자리 코드를 입력합니다. 코드는 15분 후에 만료됩니다.
1. 다시 로그인하여 업데이트를 완료합니다.

## 비밀번호 변경하기

계정에서 싱글 사인온(SSO)을 사용하는 경우 비밀번호를 변경하려면 관리자에게 문의하세요. SSO 비밀번호는 ID 제공자가 관리합니다.

새 비밀번호는 [비밀번호 요구 사항](create-account.md#password-requirements)을 충족해야 합니다.

1. [Docker Home](https://app.docker.com/login)에 로그인합니다.
1. 오른쪽 위 모서리에서 아바타를 선택하고 **Account settings**를 선택합니다.
1. **Password**를 선택합니다.
1. **Reset password**를 선택합니다.

Docker가 비밀번호 재설정 방법을 이메일로 보냅니다.

[개인 액세스 토큰을 업데이트하거나 삭제](../../security/access-tokens/personal-access-tokens.md#update-or-delete)하고 [2단계 인증을 업데이트](../../security/authentication/2fa/manage.md#disable-two-factor-authentication)할 수도 있습니다.

## 연결된 계정 관리하기

Google 또는 GitHub는 해당 제공자를 연결한 후 **Connected accounts** 아래에 나타납니다. 이 페이지에는 연결 버튼이 없으며, 제공자로 로그인하면 연결됩니다.

### 제공자 연결하기

!!! important "Important"

    Google 또는 GitHub 이메일이 Docker 계정 이메일과 일치하지 않으면 Docker는 제공자를 연결하지 않고 새 가입을 시작하여 두 번째 계정을 만듭니다.

Docker 계정과 같은 이메일을 사용하는 Google 또는 GitHub로 로그인하면 해당 제공자가 로그인 방법으로 추가됩니다.

1. 이미 로그인되어 있으면 Docker에서 로그아웃합니다.
1. [Docker 로그인 페이지](https://app.docker.com/login)로 이동합니다.
1. **Continue with Google** 또는 **Continue with GitHub**를 선택합니다.
1. Docker 계정과 같은 이메일 주소를 사용하는 Google 또는 GitHub 계정을 선택한 다음 제공자 로그인을 완료합니다.

Docker가 제공자를 계정에 연결하고 확인 이메일을 보냅니다. 그러면 제공자가 **Account settings**의 **Connected accounts**에 나타납니다.

### 제공자 연결 해제하기

**Connected accounts**에서 로그인 방법인 Google 또는 GitHub를 제거합니다. Docker ID는 그대로 유지됩니다.

1. [Docker Home](https://app.docker.com/login)에 로그인합니다.
1. 오른쪽 위 모서리에서 아바타를 선택하고 **Account settings**를 선택합니다.
1. **Connected accounts**를 선택합니다.
1. 해당 제공자에서 **Disconnect**를 선택합니다.

Google 또는 GitHub 계정에서 Docker를 제거하려면 해당 제공자의 문서를 참고하세요.

- [Google 계정과 서드 파티 간의 연결 관리](https://support.google.com/accounts/answer/13533235?hl=en)
- [GitHub Apps 승인 검토 및 취소](https://docs.github.com/en/apps/using-github-apps/reviewing-and-revoking-authorization-of-github-apps)

## 다음 단계

- [2단계 인증 관리](../../security/authentication/2fa/manage.md)
- [개인 액세스 토큰 만들기 및 관리](../../security/access-tokens/personal-access-tokens.md)
- [Docker 계정을 조직으로 전환](../organization/setup/convert-account.md)
