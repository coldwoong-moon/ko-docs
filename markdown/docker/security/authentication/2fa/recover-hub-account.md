<!-- 원문: https://docs.docker.com/security/authentication/2fa/recover-hub-account/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker 계정과 이중 인증 복구 코드 복구하기

**구독:** Personal, Pro<br>
**대상:** 개인 사용자

인증 앱이나 복구 코드 또는 둘 다 잃어버렸을 때 Docker 계정에 다시 접근하는 방법을 설명합니다. Docker는 복구 코드를 표시하거나 교체하기 전에 비밀번호를 요구합니다.

!!! important "Important"

    복구 코드는 한 번만 사용할 수 있습니다. **Lost Authentication Device** 페이지에서 코드를 사용하면 로그인되고, 2FA가 꺼지며, 코드가 삭제됩니다. 로그인하는 즉시 새 기기에서 2FA를 다시 켜세요.

## 새 복구 코드 생성하기

복구 코드를 잃어버렸지만 아직 로그인할 수 있다면 새 코드를 생성하세요. 새 코드가 이전 코드를 대체합니다.

1. [Docker 계정](https://app.docker.com/login)에 로그인합니다. 비밀번호를 입력한 다음 인증 앱의 코드를 입력합니다.
1. 오른쪽 위에서 아바타를 선택한 다음 **Account settings**를 선택합니다.
1. **2FA**를 선택합니다.
1. 비밀번호를 입력한 다음 **Confirm**을 선택합니다.
1. **Generate new code**를 선택합니다.

표시 아이콘을 선택하여 새 코드를 확인합니다. 그런 다음 **Copy**, **Download**, **Print** 중 하나를 선택하고 코드를 안전한 곳에 보관하세요.

## 복구 코드로 로그인하기

인증 앱을 잃어버렸지만 복구 코드가 있다면 그 코드로 로그인하세요.

1. 사용자 이름과 비밀번호로 [Docker 계정](https://app.docker.com/login)에 로그인합니다.
1. **Two-Factor Authentication** 페이지에서 **I've lost my authentication device**를 선택합니다.
1. 복구 코드를 입력한 다음 **Verify**를 선택합니다.

이제 로그인되었고 2FA는 꺼져 있습니다. 계정을 다시 보호하려면 [2FA 켜기][enable]를 따르세요.

## Docker 지원팀에 문의하기

인증 앱과 복구 코드를 모두 잃어버렸다면 [지원 문의 양식](https://app.docker.com/support/contact/?category=2fa-lockout)을 여세요. 제목과 설명에는 2FA 잠금에 관한 내용이 이미 입력되어 있습니다. Docker 계정의 이메일 주소를 입력한 다음 Docker 지원팀의 안내를 따르세요.

## 다음 단계

- 계정을 복구한 다음 [2FA를 다시 켜세요][enable].
- Docker CLI와 자동화에 사용할 [개인 액세스 토큰][pat]을 생성하세요.

[enable]: manage.md
[pat]: ../../access-tokens/personal-access-tokens.md
