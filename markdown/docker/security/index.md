<!-- 원문: https://docs.docker.com/security/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker 계정과 조직 보호하기

이 설정을 사용하여 자신의 로그인을 보호하고, 조직에 참여할 수 있는 사람과 그 사람이 할 수 있는 일을 제어합니다. 설정은 [Docker Home](https://app.docker.com/)에서 구성합니다.

## 문서 둘러보기

- [인증](authentication/index.md): 이중 인증, SSO, OIDC 연결로 로그인을 보호합니다.
- [액세스 토큰](access-tokens/index.md): CLI와 자동화 접근에 사용할 개인 또는 조직 액세스 토큰을 선택합니다.
- [프로비저닝](provisioning/index.md): 조직에 사용자를 추가하는 방법을 선택합니다.
- [역할과 권한](roles-and-permissions/index.md): 구성원이 참여한 뒤 할 수 있는 일을 제어합니다.

## 계정 보호하기

Docker는 계정을 보호하는 여러 방법을 제공합니다. 로그인 방법과 CLI에서 비밀번호 대신 사용할 수단을 선택할 수 있습니다.

- [이중 인증](authentication/2fa/index.md)(2FA)을 사용하면 비밀번호를 입력한 뒤 인증 앱의 시간 기반 일회용 비밀번호(TOTP)를 입력해야 합니다.
- [개인 액세스 토큰](access-tokens/personal-access-tokens.md)(PAT)은 비밀번호 대신 Docker CLI와 그 밖의 도구에 로그인하는 데 사용합니다. 이중 인증(2FA)이 켜져 있거나 싱글 사인온(SSO)이 강제되면 CLI에 PAT가 필요합니다.
- [연결된 계정](../accounts/individual/manage-account.md#manage-connected-accounts)을 사용하면 제공업체 계정의 이메일 주소가 Docker 계정과 같을 때 Google이나 GitHub로 로그인할 수 있습니다.

## 조직 보호하기

소유자는 구성원의 로그인 방법, 조직에 추가하는 방법, 구성원이 할 수 있는 일을 선택합니다.

- [싱글 사인온](authentication/single-sign-on/index.md)(SSO)을 사용하면 구성원이 ID 제공업체를 통해 로그인할 수 있습니다.
- [프로비저닝](provisioning/index.md)은 SCIM, JIT(Just-in-Time) 프로비저닝 또는 자동 프로비저닝으로 사용자를 추가합니다. SSO 연결이 있으면 JIT가 기본으로 켜지며, SCIM을 구성할 수도 있습니다.
- [조직 액세스 토큰](access-tokens/organization-access-tokens.md)(OAT)은 선택한 저장소, 조직 설정, Docker Build Cloud, Docker Governance에 대한 Docker Hub 접근 권한을 자동화에 부여합니다. 토큰은 조직에 속하므로 사람들이 참여하거나 떠나도 접근 권한이 계속 유지됩니다.
- [OIDC 연결](authentication/oidc-connections/index.md)을 사용하면 GitHub Actions가 수명이 긴 OAT 대신 수명이 짧은 토큰으로 로그인할 수 있습니다. 조직 소유자와 편집자는 이 연결을 생성, 업데이트, 삭제할 수 있습니다.
- [역할과 권한](roles-and-permissions/index.md)은 구성원이 참여한 뒤 할 수 있는 일을 제어합니다.

## 다음 단계

- [개인 또는 조직 액세스 토큰을 선택](access-tokens/index.md)합니다.
- [사용자를 추가하는 방법을 선택](provisioning/index.md)합니다.
- [역할과 권한](roles-and-permissions/core-roles.md)에서 구성원이 할 수 있는 일을 비교합니다.
