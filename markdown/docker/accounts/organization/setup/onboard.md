<!-- 원문: https://docs.docker.com/accounts/organization/setup/onboard/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker 조직 온보딩하기

**구독:** Team, Business<br>
**대상:** 관리자

조직 온보딩에는 다음이 포함됩니다.

- 구독 시트를 할당할 수 있도록 사용자 파악하기
- 구성원과 소유자 초대하기
- 인증과 권한 부여 보호하기
- Docker Desktop 로그인 강제하기

이러한 작업을 통해 관리자는 사용자 활동을 파악하고 보안 설정을 강제할 수 있습니다. 조직 구성원도 로그인하면 더 높은 풀 한도와 기타 혜택을 받습니다.

## 사전 요구 사항

조직을 온보딩하려면 먼저 Docker Team 또는 Business 구독이 필요합니다. 자세한 내용은 [Docker 구독 및 기능](https://www.docker.com/pricing?ref=Docs&refAction=DocsAdminOnboard)을 참고하세요. 셀프서비스 구독을 구매하면 화면의 안내에 따라 조직을 만들 수 있습니다.

Docker 영업팀을 통해 구독을 구매했고 아직 조직을 만들지 않았다면 [조직 만들기](orgs.md)를 참고하세요.

## 안내형 온보딩

첫 온보딩 작업에는 안내형 설정을 사용할 수 있습니다.

1. [Docker Home](https://app.docker.com)에 로그인합니다.
1. 왼쪽 사이드바 아래쪽에서 **Guided setup**을 선택합니다.

안내형 설정은 다음 단계를 안내합니다.

- **Invite your team**: 소유자와 구성원을 초대합니다.
- **Manage user access**: 회사 도메인을 등록하고, SSO로 구성원을 관리하고, Docker Desktop 로그인을 강제합니다.
- **Docker Desktop security**: Image Access Management, Registry Access Management, Settings Management를 구성합니다.

## 수동 온보딩

### 1단계: Docker 사용자 파악하기

사용자를 파악하면 시트를 할당하고 사용자가 Docker 구독 혜택을 받도록 하는 데 도움이 됩니다.

1. 조직의 Docker 사용자를 파악합니다.

    - 조직에서 MDM이나 Jamf 같은 기기 관리 소프트웨어를 사용한다면 이를 사용하여 Docker Desktop이 설치된 머신을 찾습니다.

        - Mac: `/Applications/Docker.app`
        - Windows: `C:\Program Files\Docker\Docker`(모든 사용자 설치) 또는 `%LOCALAPPDATA%\Programs\DockerDesktop`(사용자별 설치)
        - Linux: `/opt/docker-desktop`

    - 조직에서 기기 관리 소프트웨어를 사용하지 않거나 사용자가 아직 Docker Desktop을 설치하지 않았다면 누가 Docker Desktop을 사용하는지 물어봅니다.

1. 사용자에게 Docker 계정 이메일 주소를 조직 도메인의 주소로 업데이트하거나 해당 이메일로 계정을 만들도록 요청합니다.

    - 이메일 주소를 업데이트하려면 [이메일 주소 업데이트](../../individual/manage-account.md#update-email-address)를 참고하세요.
    - 계정을 만들려면 사용자가 조직 도메인의 이메일 주소로 [가입](https://hub.docker.com/signup)하고 그 주소를 인증합니다.

1. 이미 조직 도메인을 사용하는 Docker 계정을 파악합니다.

    - Docker 영업 담당자에게 요청하거나 <a href="https://www.docker.com/pricing/contact-sales/" id="dkr_docs_cs_org_onboarding" class="link" rel="noopener">영업팀에 문의</a>하여 도메인의 이메일 주소를 사용하는 Docker 계정 목록을 받습니다.

### 2단계: 소유자 초대하기

조직을 만들면 만든 사람이 유일한 소유자가 됩니다. 소유자를 더 추가하는 것은 선택 사항이지만, 추가 소유자는 조직을 온보딩하고 관리하는 데 도움을 줄 수 있습니다.

소유자를 추가하려면 사용자를 초대하고 소유자 역할을 할당합니다. 자세한 내용은 [구성원 초대](../manage/members.md)와 [역할 및 권한](../../../security/roles-and-permissions/index.md)을 참고하세요.

### 3단계: 구성원 초대하기

조직에 사용자를 추가하면 활동을 확인하고 보안 설정을 강제할 수 있습니다. 구성원도 로그인하면 더 높은 풀 한도와 기타 조직 전체 혜택을 받습니다.

구성원을 추가하려면 사용자를 초대하고 구성원 역할을 할당합니다. 자세한 내용은 [구성원 초대](../manage/members.md)와 [역할 및 권한](../../../security/roles-and-permissions/index.md)을 참고하세요.

### 4단계: SSO와 SCIM으로 사용자 접근 관리하기

SSO와 SCIM은 선택 사항이며 Docker Business 구독자가 사용할 수 있습니다. Docker Team 구독을 Docker Business로 업그레이드하려면 [요금제 업그레이드](../../../subscription-billing/manage/plans.md#upgrade-plans)를 참고하세요.

ID 제공자(IdP)를 사용하여 구성원을 관리하고 SSO와 SCIM을 통해 Docker에 프로비저닝합니다.

- [SSO를 구성](../../../security/authentication/single-sign-on/connect.md)하여 구성원을 인증하고, 구성원이 ID 제공자를 통해 로그인할 때 추가합니다.
- 선택 사항입니다. [SSO를 강제](../../../security/authentication/single-sign-on/connect.md)하여 사용자가 Docker에 로그인할 때 반드시 SSO를 사용하게 합니다.

    !!! note "Note"

        싱글 사인온(SSO) 강제와 Docker Desktop 로그인 강제는 서로 다른 기능입니다. 자세한 내용은 [로그인 강제와 싱글 사인온(SSO) 강제의 차이](../../../desktop/enterprise/enforce-sign-in/index.md#enforcing-sign-in-versus-enforcing-single-sign-on-sso)를 참고하세요.

- [SCIM을 구성](../../../security/provisioning/scim/index.md)하여 ID 제공자를 통해 구성원을 프로비저닝, 추가, 프로비저닝 해제합니다.

### 5단계: Docker Desktop 로그인 강제하기

기본적으로 조직 구성원은 로그인하지 않고도 Docker Desktop을 사용할 수 있습니다. 사용자가 조직의 구성원으로 로그인하지 않으면 [조직 구독의 혜택](https://www.docker.com/pricing?ref=Docs&refAction=DocsAdminOnboard)을 받지 못하고 [Docker의 보안 기능](../../../desktop/enterprise/hardened-desktop/index.md)을 우회할 수 있습니다.

로그인을 강제하는 방법은 여러 가지입니다.

- [레지스트리 키 방법(Windows 전용)](../../../desktop/enterprise/enforce-sign-in/methods.md#registry-key-method-windows-only)
- [`.plist` 방법(Mac 전용)](../../../desktop/enterprise/enforce-sign-in/methods.md#plist-method-mac-only)
- [`registry.json` 방법(모든 플랫폼)](../../../desktop/enterprise/enforce-sign-in/methods.md#registryjson-method-all)

### 6단계: Docker Desktop 보안 관리하기

다음 기능을 사용하여 조직의 보안 태세를 관리하세요.

- [Image Access Management](../../../desktop/enterprise/hardened-desktop/image-access-management.md): 개발자가 Docker Hub에서 풀할 수 있는 이미지 유형을 제어합니다.
- [Registry Access Management](../../../desktop/enterprise/hardened-desktop/registry-access-management.md): 개발자가 접근할 수 있는 레지스트리를 정의합니다.
- [Settings Management](../../../desktop/enterprise/hardened-desktop/settings-management/index.md): 사용자의 Docker Desktop 설정을 지정하고 제어합니다.

## 다음 단계

- [배포를 계획](rollout.md)하여 IT 팀과 파일럿 테스트 및 배포를 조율합니다.

- [Docker 제품을 관리](../manage/manage-products.md)하여 접근을 구성하고 사용량을 확인합니다.
- [Hardened Docker Desktop](../../../desktop/enterprise/hardened-desktop/index.md)을 구성하여 컨테이너 기반 개발의 보안을 강화합니다.
- [도메인을 관리](../../../security/provisioning/domain-management.md)하여 도메인의 Docker 사용자가 조직에 속하도록 합니다.
