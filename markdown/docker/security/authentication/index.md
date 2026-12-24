<!-- 원문: https://docs.docker.com/security/authentication/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 인증

Docker Home의 인증은 사용자와 워크로드가 Docker 제품에 접근하기 전에 자신의 신원을 증명하는 방법입니다.

이중 인증(2FA)은 개인 계정을 보호합니다. 싱글 사인온(SSO)은 조직이나 회사의 로그인을 연합합니다. OpenID Connect(OIDC) 연결은 GitHub Actions 같은 CI 워크로드를 인증합니다.

## 인증 방법 선택하기

| 방법 | 적용 대상 | 구성하는 사람 | 인증 방식 |
| --- | --- | --- | --- |
| 이중 인증(2FA) | 개인 Docker 계정 | 계정 보유자 | 비밀번호와 인증 앱의 시간 기반 일회용 비밀번호(TOTP) |
| 싱글 사인온(SSO) | 조직 또는 회사 | 조직 또는 회사 소유자 | 사용자가 조직의 ID 제공업체(IdP)를 통해 로그인 |
| OIDC 연결 | GitHub Actions 및 유사한 워크로드 | 조직 소유자 또는 편집자 | Docker가 워크플로 실행마다 발급되는 수명이 짧은 토큰을 교환 |

SSO에는 Docker Business 구독 또는 [AI Governance](../../accounts/organization/manage/manage-licenses.md) 라이선스가 필요합니다. OIDC 연결에는 Docker Team 또는 Business 구독이 필요합니다.

Docker Desktop 사용자가 조직 구성원으로 로그인하도록 요구하려면 이 섹션이 아니라 [Enterprise](../../desktop/enterprise/enforce-sign-in/index.md)에서 로그인을 강제하세요.

## 다음 단계

- [싱글 사인온](single-sign-on/index.md): ID 제공업체를 통해 사용자를 인증합니다.
- [이중 인증](2fa/index.md): 개인 Docker 계정에 TOTP 보안 코드를 추가합니다.
- [OIDC 연결](oidc-connections/index.md): 수명이 짧은 토큰으로 GitHub Actions를 인증합니다.
