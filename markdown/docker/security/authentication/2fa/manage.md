<!-- 원문: https://docs.docker.com/security/authentication/2fa/manage/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker 계정의 이중 인증 관리하기

**구독:** Personal, Pro<br>
**대상:** 개인 사용자

**Account settings**에서 Docker 계정의 이중 인증(2FA)을 켜거나 끕니다. 2FA의 작동 방식, Docker가 코드를 요구하는 경우, 복구 코드의 역할은 [이중 인증][overview]을 참고하세요.

## 사전 요구 사항

2FA를 켜기 전에 다음이 필요합니다.

- 휴대전화나 다른 기기에 설치한 시간 기반 일회용 비밀번호(TOTP) 인증 앱
- Docker 계정 비밀번호
- 계정의 확인된 이메일 주소

## 이중 인증 활성화하기

Docker 계정의 2FA를 켜려면 다음과 같이 합니다.

1. [Docker 계정](https://app.docker.com/login)에 로그인합니다.
1. 오른쪽 위에서 아바타를 선택한 다음 **Account settings**를 선택합니다.
1. **2FA**를 선택합니다.
1. 계정 비밀번호를 입력한 다음 **Confirm**을 선택합니다.
1. 복구 코드를 저장합니다. **Copy**를 선택하거나, **Copy** 옆의 메뉴를 열고 **Download** 또는 **Print**를 선택합니다.
1. 인증 앱을 엽니다. **QR Code** 탭의 코드를 스캔하거나 **Text Code** 탭의 코드를 입력합니다.
1. **Authentication code**에 인증 앱의 여섯 자리 코드를 입력합니다.
1. **Enable 2FA**를 선택합니다.

이제 이중 인증이 켜졌습니다. 비밀번호로 로그인하면 Docker가 인증 앱의 코드를 요구합니다. Docker는 복구 코드를 저장하라는 알림 이메일도 보냅니다.

## 이중 인증 비활성화하기

!!! warning "Warning"

    2FA를 끄면 계정이 비밀번호로만 보호됩니다.

1. [Docker 계정](https://app.docker.com/login)에 로그인합니다.
1. 오른쪽 위에서 아바타를 선택한 다음 **Account settings**를 선택합니다.
1. **2FA**를 선택합니다.
1. 비밀번호를 입력한 다음 **Confirm**을 선택합니다.
1. **Disable 2FA**를 선택합니다.

이제 이중 인증이 꺼졌습니다. Docker가 변경을 확인하는 이메일을 보냅니다.

## 2FA를 새 기기로 옮기기

2FA를 새 휴대전화나 기기로 옮기려면 [2FA를 끈](#disable-two-factor-authentication) 다음 새 기기에서 [다시 켜세요](#enable-two-factor-authentication).

## 다음 단계

- 인증 앱이나 복구 코드를 잃어버렸다면 [계정을 복구][recover]하세요.
- Docker CLI, 스크립트, CI에서 로그인하려면 [개인 액세스 토큰][pat]을 생성하세요.

[overview]: index.md
[pat]: ../../access-tokens/personal-access-tokens.md
[recover]: recover-hub-account.md
