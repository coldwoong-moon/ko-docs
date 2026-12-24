<!-- 원문: https://docs.docker.com/accounts/organization/setup/rollout/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker 계획 및 배포하기

이 워크플로를 사용하여 조직 전체의 Docker 배포를 계획하고, 파일럿 그룹으로 설정을 테스트하고, IT 팀과 배포를 조율하세요. 초대와 로그인 구성은 [Docker 조직 온보딩](onboard.md)을 따르세요.

## 참여해야 할 사람

배포의 각 부분을 담당할 사람을 파악하세요.

- 멤버십과 조직 설정을 관리할 조직 소유자
- 도메인을 확인하고 싱글 사인온(SSO)을 구성할 DNS 및 ID 제공자 팀
- Docker Desktop과 구성 파일을 배포할 IT 및 모바일 기기 관리(MDM) 팀
- 설정과 보안 요구 사항에 합의할 개발 리더와 보안 담당자
- 더 넓게 배포하기 전에 구성을 테스트할 소규모 개발자 그룹

## 소통 및 정보 수집

### 개발자 및 IT 팀과 소통하기

버전, 설정, 로그인 요구 사항을 변경하기 전에 기존 Docker Desktop 사용자에게 알리세요. 예상되는 변경 사항, 파일럿과 전체 배포 시기, 문제를 보고할 곳을 설명하세요. 사용자에게 Docker 계정에 업무용 이메일을 사용하도록 요청하세요.

MDM 팀을 일찍 참여시켜 배포 요구 사항과 소요 기간을 파악하세요. 선택한 배포 방법에 맞게 구성 파일, 레지스트리 키, `.plist` 파일을 배포하는 방법에 합의하세요.

### Docker 조직 파악하기

팀을 조사하여 기존 Docker 조직을 찾고 어떤 조직을 배포에 포함할지 결정하세요. 여러 조직을 함께 관리해야 한다면 [Docker 회사](../../company/index.md)를 고려하세요. 회사는 Docker 조직을 묶는 단위이며, Docker Desktop을 배포하는 기업과는 별개입니다.

### 요구 사항 수집하기

조직 소유자, 개발 리더, 보안 담당자와 협력하여 개발 워크플로와 회사 정책을 지원하는 기준을 정의하세요. 다음 사항에 합의하세요.

- Docker Desktop 버전과 업데이트 정책
- 개발자가 변경할 수 있는 설정과 관리자가 제어해야 하는 설정
- 로그인 요구 사항, ID 제공자 통합, 사용자 프로비저닝
- 승인된 이미지 소스와 레지스트리
- 팀에 필요한 추가 Docker 제품과 이에 필요한 구독

[Settings Management](../../../desktop/enterprise/hardened-desktop/settings-management/index.md)와 [Hardened Docker Desktop](../../../desktop/enterprise/hardened-desktop/index.md)을 검토하여 구독에서 사용할 수 있는 제어를 선택하세요.

## 계획 확정 및 설정 시작

### 확정된 설정 파일을 MDM 팀에 보내기

합의한 기준을 기록하고, 구독과 배포 방법에 맞게 [Docker Home](../../../desktop/enterprise/hardened-desktop/settings-management/configure-admin-console.md) 또는 [`admin-settings.json` 파일](../../../desktop/enterprise/hardened-desktop/settings-management/configure-json-file.md)로 구성하세요. MDM 팀과 조율하여 구성과 선택한 [로그인 강제](../../../desktop/enterprise/enforce-sign-in/index.md) 방법을 준비하세요. 설정을 더 넓게 적용하기 전에 파일럿 그룹에 배포하세요.

### 설정 시작하기

[조직 온보딩](onboard.md)을 따라 사용자를 파악하고, 소유자와 구성원을 초대하고, 로그인과 프로비저닝을 구성하세요. SSO와 SCIM에는 Docker Business가 필요합니다. 인증과 프로비저닝을 함께 계획하세요. SSO는 사용자를 인증하고, 프로비저닝은 사용자가 추가, 업데이트, 제거되는 방식을 제어합니다.

지원되는 Docker Desktop 버전을 선택하고, 사용자가 MDM, 소프트웨어 포털, 직접 설치 중 어떤 방법으로 받을지 IT 팀과 합의하세요. [Docker Desktop 배포](../../../desktop/enterprise/enterprise-deployment/index.md)를 참고하세요.

배포에 다른 Docker 제품이 포함되면 파일럿 전에 접근 권한을 확인하고 설정을 완료하세요. 예를 들어 [Docker Build Cloud](../../../build-cloud/setup.md), [Docker Scout](../../../scout/quickstart.md), [Docker Hardened Images](../../../dhi/get-started.md)의 설정 문서를 따르세요.

## 테스트

### SSO 및 SCIM 테스트

SSO나 SCIM을 구성한다면 파일럿 계정으로 로그인, 프로비저닝, 역할 할당, 팀 멤버십을 테스트하세요. 조직에 참여하는 사용자와 조직을 떠나는 사용자를 모두 포함하세요. 선택한 방법의 동작은 [프로비저닝 문서](../../../security/provisioning/index.md)를 따르세요. Docker Desktop과 브라우저 로그인뿐 아니라 CLI 인증도 확인하세요.

### Registry Access Management 및 Image Access Management 테스트하기

구독과 배포에 [Registry Access Management](../../../desktop/enterprise/hardened-desktop/registry-access-management.md) 또는 [Image Access Management](../../../desktop/enterprise/hardened-desktop/image-access-management.md)가 포함되면, 파일럿 사용자가 승인된 이미지를 풀할 수 있는지, 구성된 제한이 허용되지 않은 소스를 차단하는지 확인하세요. 테스트하기 전에 파일럿 사용자에게 이러한 제한을 알리세요.

### 테스트 그룹에 설정 배포 및 로그인 강제하기

파일럿 그룹에 기준 설정과 로그인 요구 사항을 적용하세요. 개발자가 Docker Desktop과 Docker Hub에서 평소 프로젝트를 실행하게 하세요. 필수 설정이 적용되는지, 개발자가 필요한 컨테이너를 여전히 빌드, 풀, 실행할 수 있는지 확인하세요.

배포에 포함된 추가 제품마다 파일럿 개발자가 대표적인 작업을 완료하게 하세요. 예를 들어 클라우드 빌더로 빌드하거나, Scout 결과를 검토하거나, Hardened Image를 풀합니다. 더 넓게 배포하기 전에 문제를 기록하고 기준을 조정하세요.

## Docker 설정 배포하기

사용자에게 배포 일정과 예상되는 변경 사항을 알리세요. IT 및 MDM 팀이 테스트된 구성을 배포하고 문제를 겪는 사용자를 지원할 준비가 되었는지 확인하세요.

### SSO 강제하기

계획에 SSO 강제가 포함되면, 강제하기 전에 ID 제공자 구성이 대상 사용자를 모두 포함하는지 확인하세요. 설정과 강제는 [SSO 구성](../../../security/authentication/single-sign-on/connect.md)을 따르세요. SSO 강제와 Docker Desktop 로그인 강제는 별개의 제어입니다.

### 사용자에게 구성 설정 배포 및 로그인 강제하기

MDM 팀이 테스트된 Docker 구성을 나머지 사용자에게 배포하게 하세요. 로그인 안내와 지원 연락처를 제공하세요. 배포를 확대하기 전에 각 배포 그룹의 피드백을 검토하세요.

### 다음 단계

- 구독에서 사용할 수 있다면 [조직 인사이트](../insights.md)를 검토하여 Docker Desktop 도입 현황과 버전을 추적합니다.
- [사용자 접근 워크플로](../manage/user-access.md)를 사용하여 배포 후 멤버십과 권한을 검토합니다.
- Scout를 구성한 저장소의 [Docker Scout 발견 사항](../../../scout/explore/analysis.md)을 모니터링합니다.
