<!-- 원문: https://docs.docker.com/platform-release-notes/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 계정 및 관리 릴리스 노트

이 페이지에는 Docker Home, 결제, 보안, 구독을 포함한 Docker 계정 및 관리 기능의 새 기능, 개선 사항, 알려진 문제, 버그 수정이 나와 있습니다.

## 2026-11-03

### 새 기능

- 이제 개인 계정의 [Docker Sandboxes](subscription-billing/plans/docker-agentic-platform.md) 구독에 [Docker Offload](offload/index.md)가 포함됩니다. 클라우드 샌드박스가 실행된 시간만큼 요금을 냅니다. 조직은 계속해서 [Docker Offload v1](offload/v1/index.md)을 구독할 수 있습니다.

## 2026-11-02

### 버그 수정과 개선

- [사용자 계정을 조직으로 전환](accounts/organization/setup/convert-account.md)하면 새 소유자에게 이메일을 보냅니다.

## 2026-10-29

### 버그 수정과 개선

- [지원 요청 양식](https://app.docker.com/support/contact)의 심각도 선택지에 각 수준의 영향을 설명하는 더 긴 레이블을 사용합니다.
- 지원 요청 양식의 **Legal** 주제에 **DMCA takedown requests**가 포함됩니다.

## 2026-10-28

### 버그 수정과 개선

- 아직 라이선스가 없는 모든 팀 구성원에게 줄 만큼 남은 라이선스가 충분하면 [팀에 라이선스를 할당](accounts/organization/manage/manage-licenses.md#teams)할 수 있습니다. Docker는 아직 라이선스가 없는 구성원에게만 라이선스를 할당합니다.
- 등록된 도로명 주소 없이 시트를 추가하면 Docker가 일반 오류와 함께 실패하는 대신 주소 양식을 열고 주소를 추가하도록 요청합니다.
- [결제 세부 정보](subscription-billing/manage/details.md)에 도시가 없는 주소도 표시됩니다.

## 2026-10-26

### 버그 수정과 개선

- 지원 사례에 **OPEN**과 **ACTION REQUIRED** 대신 **PENDING SUPPORT**와 **PENDING CUSTOMER**가 표시됩니다.

## 2026-10-22

### 버그 수정과 개선

- 액세스 토큰 취소 이메일에 취소 날짜가 포함됩니다. 조직 액세스 토큰 이메일에는 조직 이름도 포함됩니다.

## 2026-10-16

### 버그 수정과 개선

- **Manage repositories**와 **Manage organization access tokens** 권한이 포함된 사용자 지정 역할이 있는 사용자는 조직의 모든 저장소를 범위로 하는 [조직 액세스 토큰을 생성](security/access-tokens/organization-access-tokens.md#create-an-organization-access-token)할 수 있습니다. **View repositories**만 있는 역할로는 생성할 수 없습니다.

## 2026-10-15

### 새 기능

- 이제 사용자 지정 역할에 [Manage licenses](https://docs.docker.com/security/roles-and-permissions/custom-roles/permissions-reference/#licensing) 권한이 포함되어, 소유자가 구성원 라이선스의 할당과 취소, 자동 할당 관리를 위임할 수 있습니다. 이 권한에는 라이선스를 더 구매하거나 일부를 줄이거나 그 밖의 방법으로 풀 크기를 조정해 조직의 라이선스 수를 변경하는 것은 포함되지 않습니다.
- 이제 **Allow Cloud Sandboxes access**(`sandbox:use`)만 있거나 저장소 권한 하나를 함께 가진 [개인 액세스 토큰](security/access-tokens/personal-access-tokens.md#create)을 생성할 수 있습니다. 토큰이 저장소에 접근하지 않아야 하면 **No repository access**를 선택하세요.

## 2026-09-30

### 버그 수정과 개선

- 이미 클라우드 샌드박스가 있는 계정은 [Docker Sandboxes](subscription-billing/plans/docker-agentic-platform.md) 결제 절차를 건너뜁니다.

## 2026-09-29

### 새 기능

- 이제 조직 소유자가 [팀에 라이선스를 할당](accounts/organization/manage/manage-licenses.md#teams)할 수 있습니다. 나중에 팀에 합류하는 사람을 포함해 팀의 모든 구성원이 라이선스를 받습니다. 각 구성원은 제품당 라이선스 하나를 사용합니다.
- Docker Home의 [Licenses 페이지](accounts/organization/manage/manage-licenses.md#view-licenses)에 사용 가능한 라이선스 수와 라이선스가 팀에 할당되었는지 개별 구성원에게 할당되었는지가 표시됩니다.

## 2026-09-28

### 버그 수정과 개선

- Docker Home에서 [팀을 생성](accounts/organization/manage/manage-a-team.md#create-a-team)하면 해당 팀의 페이지가 열립니다.
- 조직에 활성 라이선스 풀이 하나 이상 있으면 [구성원 목록 CSV](accounts/organization/manage/members.md#export-a-member-list-csv)에 **Licenses** 열이 포함됩니다. 이 열에는 각 구성원에게 할당된 라이선스가 나열됩니다.

## 2026-09-24

### 새 기능

- 이제 개인 계정으로 [Docker Sandboxes](subscription-billing/plans/docker-agentic-platform.md) 종량제 요금제를 구독해 클라우드 샌드박스에서 에이전트를 실행할 수 있습니다. 컴퓨팅은 샌드박스가 실행되는 동안 초 단위로 측정됩니다.

### 버그 수정과 개선

- [지원 요청 양식](https://app.docker.com/support/contact)의 **Legal** 주제에 **PII/Sensitive information**, **Service abuse**, **Trademark takedowns**가 포함됩니다.

## 2026-09-14

### 새 기능

- 이제 조직 소유자가 Docker Home에서 [구성원 목록을 내보내고](accounts/organization/manage/members.md#export-a-member-list-csv) CSV를 이메일로 받을 수 있습니다. Docker는 파일을 비동기로 생성하고 다운로드 링크를 소유자에게 이메일로 보냅니다.

## 2026-08-20

### 새 기능

- 이제 [Docker Verified Publisher](subscription-billing/plans/docker-verified-publisher.md) Starter 및 Growth 요금제를 셀프서비스로 이용할 수 있습니다. 조직은 영업팀에 문의하지 않고 신청하고 구독할 수 있습니다.

## 2026-08-14

### 새 기능

- 이제 관리자가 [구성원을 초대할 때 제품 라이선스를 선택](accounts/organization/manage/manage-licenses.md#licenses-and-invites)할 수 있습니다. 초대받은 사람이 수락하면 Docker가 라이선스를 할당합니다.

## 2026-07-31

### 새 기능

- 이제 관리자가 [OIDC 연결](security/authentication/oidc-connections/index.md)을 생성해 GitHub Actions 워크플가 저장된 개인 또는 조직 액세스 토큰 대신 수명이 짧은 토큰으로 Docker에 인증하도록 할 수 있습니다. Docker Team, Docker Business, Docker Hardened Images, Docker Sponsored Open Source 조직에서 사용할 수 있습니다.

## 2026-06-18

### 새 기능

- 이제 사용자 지정 역할에 [AI Governance 권한](https://docs.docker.com/security/roles-and-permissions/custom-roles/permissions-reference/#ai-governance)이 포함되어, 소유자가 정책 관리를 다른 사용자와 팀에 위임할 수 있습니다.

## 2026-06-02

### 새 기능

- 이제 관리자가 [라이선스](accounts/organization/manage/manage-licenses.md)로 조직 구성원에게 제품을 프로비저닝할 수 있습니다. 라이선스는 AI Governance와 함께 도입되었습니다. 소유자는 Members 페이지에서 라이선스를 할당하거나 취소할 수 있고, 구성원이 지원되는 제품을 처음 사용할 때 자동으로 할당되도록 설정할 수도 있습니다.

## 2026-05-19

### 새 기능

- 이제 Docker Home의 결제 포털에서 개인 계정용 [Gordon Plus, Max, Ultra 요금제](ai/gordon/usage-limits.md)를 구매할 수 있습니다.
- 이제 조직이 Docker Home의 결제 포털에서 셀프서비스로 [DHI Select](subscription-billing/plans/dhi.md) 저장소를 구매할 수 있습니다.

## 2026-05-12

### 새 기능

- 이제 [AI Governance](subscription-billing/plans/ai-governance.md)를 사용할 수 있습니다. 관리자는 영업팀을 통해 라이선스를 구매하고, [구성원에게 할당](accounts/organization/manage/manage-licenses.md)하고, Docker Home에서 Docker AI 제품에 [조직 정책](ai-governance/organization/policies/index.md)을 강제할 수 있습니다.

## 2026-03-03

### 새 기능

- 이제 SLA로 보장되는 패치와 규정 준수에 대비된 이미지가 필요한 조직을 위한 Docker Hardened Images 요금제로 [DHI Select](subscription-billing/plans/dhi.md)를 사용할 수 있습니다.

## 2026-02-18

### 새 기능

- 이제 관리자가 Admin Console에서 사용 도메인과 벤치마크 보고서 할당에 대한 [DVP 분석 설정을 구성](docker-hub/repos/manage/trusted-content/insights-analytics.md#configure-dvp-analytics-settings)할 수 있습니다.

## 2026-02-13

### 새 기능

- 이제 관리자가 [네임스페이스 접근 제어](desktop/enterprise/hardened-desktop/namespace-access.md)로 조직 구성원이 Docker Hub의 개인 네임스페이스에 콘텐츠를 푸시할 수 있는지를 제어할 수 있습니다.
- 이제 관리자가 [Disable public repositories](docker-hub/settings.md#disable-creation-of-public-repos) 설정으로 조직 네임스페이스 안에 공개 저장소를 생성하지 못하게 할 수 있습니다.

## 2026-01-27

### 새 기능

- 이제 관리자가 [Image Access Management](desktop/enterprise/hardened-desktop/image-access-management.md)에서 허용 목록을 사용해 이미지 접근 제어를 우회할 특정 저장소를 승인할 수 있습니다.

## 2025-11-04

### 새 기능

- 이제 소유자가 [사용자 지정 역할](security/roles-and-permissions/custom-roles/index.md)을 생성하고 구성원과 팀에 할당할 수 있습니다.

## 2025-10-28

### 새 기능

- 이제 Docker Business 구독자가 더 빠른 응답 시간과 연중무휴 24시간 지원을 제공하는 [Premium Support](support/index.md#paid-subscription-support)를 추가할 수 있습니다.

## 2025-10-22

### 새 기능

- 이제 조직이 [청구서로 결제](subscription-billing/manage/payment-method.md#pay-by-invoice)할 수 있습니다.

## 2025-10-14

### 버그 수정과 개선

- 이제 Docker Home이 [활동 로그](accounts/organization/activity-logs.md#access-activity-logs)를 30일 동안 보관합니다. 더 오래된 이벤트를 가져오려면 Docker Hub API를 사용하세요.

## 2025-10-07

### 버그 수정과 개선

- 조직 관리가 Docker Hub에서 옮겨졌습니다. Docker Home에서 조직을 관리하세요.

## 2025-06-30

### 새 기능

- 이제 조직 소유자가 Insights에서 [Docker Desktop 사용자 데이터를 CSV 파일로 내보낼](accounts/organization/insights.md#export-docker-desktop-user-data) 수 있습니다.

## 2025-06-23

### 버그 수정과 개선

- 이제 [조직 액세스 토큰](security/access-tokens/organization-access-tokens.md)이 Docker Scout에서 동작합니다.

## 2025-06-18

### 새 기능

- 이제 조직 소유자가 Members 페이지에서 [초대를 일괄로 다시 보낼](accounts/organization/manage/members.md#manage-invitations) 수 있습니다.

## 2025-06-10

### 버그 수정과 개선

- 이제 [활동 로그](accounts/organization/activity-logs.md)에 싱글 사인온 연결 변경과 SCIM 및 just-in-time 프로비저닝 변경이 기록됩니다.

## 2025-05-12

### 새 기능

- 이제 싱글 사인온 도메인에 [둘 이상의 ID 공급자](security/authentication/single-sign-on/connect.md#configure-multiple-idps)를 연결할 수 있습니다. 사용자는 SSO로 로그인할 때 공급자를 선택합니다.

## 2025-04-30

### 새 기능

- 이제 [확인된 미국 은행 계좌](subscription-billing/manage/payment-method.md#verify-a-bank-account)로 구독 요금을 결제할 수 있습니다.

## 2025-04-22

### 버그 수정과 개선

- 이제 [사용자 계정을 조직으로 전환](accounts/organization/setup/convert-account.md)하면 [개인 액세스 토큰](security/access-tokens/personal-access-tokens.md)이 조직 소유자에게 이전됩니다.

## 2025-04-08

### 새 기능

- 이제 조직 소유자가 Docker Home의 [안내형 설정](accounts/organization/setup/onboard.md#onboard-with-guided-setup)으로 조직을 온보딩할 수 있습니다.

## 2025-04-01

### 새 기능

- 이제 [조직 액세스 토큰](security/access-tokens/organization-access-tokens.md)이 정식 출시되었습니다.
- 이제 싱글 사인온이 [`dockerSessionMinutes` 어트리뷰트](security/authentication/single-sign-on/connect.md#sso-attributes)를 지원하므로 세션이 ID 공급자의 타임아웃을 따를 수 있습니다.
- 이제 관리자가 Docker Home에서 [사용자가 Docker Desktop 설정 정책을 준수하는지 추적](desktop/enterprise/hardened-desktop/settings-management/compliance-reporting.md)할 수 있습니다(얼리 액세스). 준수 상태는 Docker Desktop 버전 4.40 이상에서 보고됩니다.

## 2025-03-12

### 새 기능

- 이제 Account settings에서 [연결된 Google 또는 GitHub 계정의 연결을 해제](accounts/individual/manage-account.md#manage-connected-accounts)할 수 있습니다.

## 2025-03-11

### 새 기능

- 이제 [조직 액세스 토큰](security/access-tokens/reference.md#organization-access-token-scopes)에 저장소 범위와 구성원, 초대, 그룹에 대한 조직 관리 범위가 포함됩니다.

## 2025-02-21

### 버그 수정과 개선

- 이제 조직 액세스 토큰이 Docker Build Cloud와 Docker Hub API에서 동작합니다. 회사 소유자가 토큰을 관리할 수 있습니다.

## 2025-02-11

### 새 기능

- 이제 Docker Home과 Docker Admin Console이 정식 출시되었습니다.

## 2025-01-31

### 버그 수정과 개선

- Docker는 2025년 3월 1일부터 모든 유럽 국가에 대해 VAT를 징수하기 시작했습니다. [판매세 면제와 VAT](subscription-billing/manage/tax-certificate.md)를 참고하세요.

## 2025-01-30

### 새 기능

- 이제 PKG 설치 프로그램을 통한 Docker Desktop 설치가 정식 출시되었습니다.
- 이제 구성 프로필을 통한 로그인 강제가 정식 출시되었습니다.

## 2025-01-10

### 버그 수정과 개선

- 이제 설정 정책이 생성, 업데이트, 삭제, 이전될 때 [활동 로그](accounts/organization/activity-logs.md)에 기록됩니다.

## 2024-12-10

### 새 기능

- 이제 새로운 Docker 구독을 이용할 수 있습니다. 자세한 내용은 [Docker 구독과 기능](https://www.docker.com/pricing?ref=Docs&refAction=DocsPlatformReleaseNotes)과 [업그레이드된 Docker 요금제 발표: 더 단순하게, 더 큰 가치로, 더 나은 개발과 생산성](https://www.docker.com/blog/november-2024-updated-plans-announcement/)을 참고하세요.

## 2024-11-18

### 새 기능

- 이제 관리자가 다음을 할 수 있습니다.

    - [구성 프로필](desktop/enterprise/enforce-sign-in/methods.md#configuration-profiles-method-mac-only)로 로그인을 강제합니다(얼리 액세스).
    - 한 번에 둘 이상의 조직에 로그인을 강제합니다(얼리 액세스).
    - [PKG 설치 프로그램](desktop/enterprise/enterprise-deployment/pkg-install-and-configure.md)으로 Mac용 Docker Desktop을 일괄 배포합니다(얼리 액세스).
    - [Docker Admin Console을 통해 Desktop Settings Management를 사용합니다](desktop/enterprise/hardened-desktop/settings-management/configure-admin-console.md)(얼리 액세스).

### 버그 수정과 개선

- Enhanced Container Isolation(ECI)이 다음과 같이 개선되었습니다.

    - 관리자가 [Docker 소켓 마운트 제한을 끌](desktop/enterprise/hardened-desktop/enhanced-container-isolation/config.md#allowing-all-containers-to-mount-the-docker-socket) 수 있습니다.
    - [`allowedDerivedImages` 설정](desktop/enterprise/hardened-desktop/enhanced-container-isolation/config.md#docker-socket-mount-permissions-for-derived-images)을 사용할 때 와일드카드 태그를 지원합니다.

## 2024-11-11

### 새 기능

- 이제 [개인 액세스 토큰](security/access-tokens/personal-access-tokens.md)(PAT)이 만료 날짜를 지원합니다.

## 2024-10-15

### 새 기능

- 베타: 이제 [조직 액세스 토큰](security/access-tokens/organization-access-tokens.md)(OAT)을 생성해 조직의 보안을 강화하고 Docker Admin Console에서 조직의 접근 관리를 간소화할 수 있습니다.

## 2024-08-29

### 새 기능

- 이제 [MSI 설치 프로그램](desktop/enterprise/enterprise-deployment/msi-install-and-configure.md)을 통한 Docker Desktop 배포가 정식 출시되었습니다.
- 이제 [로그인을 강제](desktop/enterprise/enforce-sign-in/index.md)하는 두 가지 새로운 방법(Windows 레지스트리 키와 `.plist` 파일)이 정식 출시되었습니다.

## 2024-08-24

### 새 기능

- 이제 관리자가 [조직 Insights](accounts/organization/insights.md)를 볼 수 있습니다.

## 2024-07-17

### 새 기능

- 이제 [Docker Home](https://app.docker.com)에서 Docker 제품에 중앙에서 접근하고 관리할 수 있습니다.
