<!-- 원문: https://docs.docker.com/accounts/individual/create-account/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker 계정 만들기

이메일, Google 또는 GitHub로 Docker 계정을 만들 수 있습니다. 계정을 만들면 Docker Hub, Docker Desktop, Docker Scout, [Docker 포럼](https://forums.docker.com/)에서 사용할 사용자 이름인 Docker ID가 생깁니다.

!!! tip "Tip"

    Docker Personal에서 Docker Pro로 옮길 준비가 되었나요? [구독을 업그레이드하세요](https://www.docker.com/pricing?ref=Docs&refAction=DocsCreateAccount).

## 계정 만들기 및 인증하기

모든 가입 방법은 로그인하기 전에 인증이 필요합니다. 계정을 인증할 때까지 Docker가 로그인을 차단합니다.

### 이메일

이메일 주소와 비밀번호로 계정을 만든 다음, Docker가 이메일로 보내는 6자리 코드로 인증합니다.

1. [Docker 가입 페이지](https://app.docker.com/signup/)로 이동합니다.
1. **Work** 또는 **Personal**을 선택한 다음 고유하고 유효한 이메일 주소를 입력합니다.
1. Docker ID로 사용할 사용자 이름을 입력합니다. Docker ID는 영구적입니다. 사용자 이름은 다음 조건을 충족해야 합니다.

    - 4자 이상 30자 이하여야 합니다.
    - 문자와 숫자만 포함할 수 있습니다. Docker는 소문자로 저장합니다.
    - 이메일 주소가 아니어야 합니다.

1. [비밀번호 요구 사항](#password-requirements)을 충족하는 비밀번호를 정한 다음 **Sign up**을 선택합니다.
1. Docker 인증 이메일에 있는 6자리 코드를 입력합니다. 그러면 등록 절차가 완료됩니다.

### Google 또는 GitHub

Google 또는 GitHub로 계정을 만듭니다. Docker는 해당 제공자 계정의 이메일을 사용하며, 가입할 때 Docker 비밀번호를 설정하지 않습니다. 계속하기 전에 제공자에서 해당 이메일을 인증하세요.

1. [Docker 가입 페이지](https://app.docker.com/signup/)로 이동합니다.
1. **Continue with Google** 또는 **Continue with GitHub**를 선택합니다.
1. Docker 계정에 연결할 소셜 계정을 선택합니다.
1. Docker가 소셜 계정 정보에 접근하도록 승인합니다. Docker가 가입 페이지로 리디렉션합니다.
1. Docker ID로 사용할 사용자 이름을 입력합니다. Docker ID는 영구적입니다. 사용자 이름은 다음 조건을 충족해야 합니다.

    - 4자 이상 30자 이하여야 합니다.
    - 문자와 숫자만 포함할 수 있습니다. Docker는 소문자로 저장합니다.
    - 이메일 주소가 아니어야 합니다.

1. **Sign up**을 선택합니다.

## 비밀번호 요구 사항

이메일 주소와 비밀번호로 로그인하는 경우 비밀번호는 다음 조건을 충족해야 합니다.

- 9자 이상 128자 이하여야 합니다.
- 사용자 이름과 같지 않아야 합니다.
- 이름이나 이메일 주소 같은 개인 정보를 포함하지 않아야 합니다.

Docker는 특정 문자 유형을 요구하지 않고 이전 비밀번호의 재사용도 제한하지 않지만, 보안 모범 사례로서 비밀번호를 재사용하지 마세요.

Google, GitHub 또는 싱글 사인온(SSO)으로 로그인하면 ID 제공자가 자격 증명을 관리합니다.

## 문제 해결

모든 Docker 사용자는 [Docker 커뮤니티 포럼](https://forums.docker.com/)과 [Docker 커뮤니티 Slack](https://dockr.ly/comm-slack)에서 문제 해결 도움을 받을 수 있습니다. Docker 또는 커뮤니티가 가능한 범위에서 답변합니다.

유료 Docker 구독이 있으면 [지원팀에 문의](https://app.docker.com/support/contact/)하여 도움을 받으세요.

## 다음 단계

- [Docker 계정 관리](manage-account.md)
- [2단계 인증 활성화](../../security/authentication/2fa/manage.md)
