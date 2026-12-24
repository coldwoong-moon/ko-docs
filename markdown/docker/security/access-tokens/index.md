<!-- 원문: https://docs.docker.com/security/access-tokens/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 액세스 토큰

액세스 토큰은 비밀번호 대신 Docker Hub에 인증하는 데 사용합니다. Docker Hub는 계정에 연결된 개인 액세스 토큰(PAT)과 조직이 소유하는 조직 액세스 토큰(OAT)의 두 가지 유형을 제공합니다. 둘 다 `docker login`과 자동화에서 작동하며, 비밀번호를 변경하지 않고도 언제든지 토큰을 비활성화하거나 삭제할 수 있습니다.

## 토큰 유형 선택하기

자신의 계정으로 실행하는 작업에는 PAT를, 조직이 소유한 자동화에는 OAT를 선택하세요.

## 개인 액세스 토큰(PAT) {#pats}

PAT에는 계정이 접근할 수 있는 모든 저장소에 적용되는 [저장소 권한 하나](reference.md#personal-access-token-permissions)가 있습니다. PAT에 토큰의 별도 설정인 [Cloud Sandboxes 접근 권한](reference.md#cloud-sandboxes-access)을 부여할 수도 있습니다.

Docker Desktop, [Image Access Management](../../desktop/enterprise/hardened-desktop/image-access-management.md)가 적용되는 환경, 자신의 계정으로 실행되는 그 밖의 도구에는 PAT를 사용하세요. 이중 인증(2FA)이 켜져 있거나 싱글 사인온(SSO)이 강제되면 CLI가 비밀번호를 받지 않으므로 CLI에 로그인할 때도 PAT가 필요합니다.

## 조직 액세스 토큰(OAT) {#oats}

배포 중에 이미지를 풀하는 프로덕션 시스템, 저장소 상태를 확인하거나 이미지를 풀하는 모니터링 또는 백업 도구, 저장소와 통합되는 서드파티 서비스, [Docker Hub API](reference.md#docker-hub-api)를 호출하는 스크립트에는 OAT를 사용하세요. OAT는 Docker Desktop이나 Image Access Management에서 작동하지 않습니다.

OAT는 특정 저장소와 작업으로 제한할 수 있으며, 개인 계정과 별개로 자체 Docker Hub 사용 한도가 있습니다. 범위를 보려면 [액세스 토큰 레퍼런스](reference.md)를 참고하세요.

## OIDC 연결

자동화가 GitHub Actions에서 실행된다면 토큰을 저장할 필요가 없습니다. [OIDC 연결](../authentication/oidc-connections/index.md)을 사용하면 워크플로가 실행될 때마다 GitHub의 수명이 짧은 ID 토큰을 Docker 접근 권한으로 교환하므로, 교체하거나 범위를 지정하거나 유출될 수 있는 수명이 긴 자격 증명이 없습니다. OIDC 연결은 조직 소유자가 설정하며 Docker Team 또는 Docker Business 구독이 필요합니다.

자동화가 GitHub Actions 밖에서 실행되거나, 어느 시스템에서든 `docker login`과 함께 사용할 수 있는 자격 증명이 필요하다면 대신 OAT를 사용하세요.

## 다음 단계

- [개인 액세스 토큰](personal-access-tokens.md): 계정에 연결된 토큰으로 Docker CLI와 도구를 인증합니다.
- [조직 액세스 토큰](organization-access-tokens.md): CI/CD와 그 밖의 자동화에 조직이 소유한 Hub 접근 권한을 부여합니다.
- [레퍼런스](reference.md): PAT 권한, OAT 범위, Hub API 지원을 찾아봅니다.
