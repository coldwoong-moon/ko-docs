<!-- 원문: https://github.com/docker/docs/blob/f8d4abc333036d7d71928bab49a417876d348966/content/get-started/tutorials/admin-set-up.md | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 시범 그룹에 Docker 배포하기

조직 전체에 Docker를 배포하면 개발자가 로그인하는 방법과 Docker Desktop의 동작 방식이 바뀝니다. 작은 그룹으로 관리되는 환경을 먼저 시험하면 모든 사람에게 영향을 주기 전에 접근 권한이나 워크플로 문제를 찾아낼 수 있습니다.

이 15분짜리 튜토리얼에서는 시범 사용자 한 명을 초대하고, 그 사용자에게 관리 설정 하나를 적용하고, Docker Desktop이 정책을 받는지 확인합니다.

## 시작하기 전에

다음이 필요합니다.

- Docker Business 구독
- Docker 조직에 대한 소유자 권한
- [검증된 회사 도메인](https://docs.docker.com/security/authentication/single-sign-on/connect/#step-1-add-a-domain)
- [강제 적용된 Docker Desktop 로그인](https://docs.docker.com/desktop/enterprise/enforce-sign-in/)
- Docker Desktop을 설치한 시범 사용자 한 명

## 시범 사용자 초대하기

1. [Docker Home](https://app.docker.com)에 로그인하고 조직을 선택합니다.
1. **Members**를 선택한 다음 **Invite**를 선택합니다.
1. **Emails or usernames**를 선택하고 시범 사용자의 이메일 주소를 입력합니다.
1. **Member** 역할과 Docker Desktop 라이선스를 할당한 다음 초대를 보냅니다.
1. 시범 사용자가 이메일이나 **Notifications Center**에서 초대를 수락하게 합니다.

이제 시범 사용자는 조직의 구성원이며 조직의 Docker Desktop 정책을 받을 수 있습니다.

## 시범 정책 만들기

1. Docker Home에서 **Docker Desktop**을 선택한 다음 **Settings Management**를 선택합니다.
1. **Create a settings policy**를 선택합니다.
1. 정책 이름을 `Docker pilot`으로 지정합니다.
1. 정책을 **Specific users**에 적용한 다음 시범 사용자를 선택합니다.
1. **Automatically update components**를 **Always enabled**로 설정합니다. 다른 설정은 **User-defined**로 둡니다.
1. **Create**를 선택합니다.

이 정책은 영향이 적은 설정 하나를 잠그므로, 시범 사용자의 개발 워크플로를 바꾸지 않으면서 결과를 눈으로 확인할 수 있습니다.

## 정책 적용하고 확인하기

시범 사용자에게 다음을 요청합니다.

1. Docker Desktop을 완전히 종료합니다.
1. Docker Desktop을 시작하고 조직에 참여한 계정으로 로그인합니다.
1. Docker Desktop 설정을 열어 **Automatically update components**가 활성화되어 있고 변경할 수 없는지 확인합니다.
1. 익숙한 개발 프로젝트를 실행해 평소 워크플로가 계속 동작하는지 확인합니다.

Docker Desktop은 시작할 때, 그리고 실행 중에는 60분마다 정책 업데이트를 확인합니다. 완전히 종료했다가 다시 열면 다음 확인을 기다리지 않고 정책이 적용됩니다.

## 배운 내용

사용자를 추가하고, 정책 대상을 지정하고, 조직 전체에 제어를 적용하기 전에 관리되는 Docker Desktop 환경을 확인했습니다. 시범 사용자의 의견을 활용해 정책과 배포 안내를 다듬으세요.

## 다음 단계

배포를 확대할 준비가 되면 다음 가이드를 이어서 살펴보세요.

- 전체 배포 안내서는 [Docker 배포 계획하고 진행하기](https://docs.docker.com/accounts/organization/setup/rollout/)
- 역할, 팀, 대량 초대는 [조직 구성원 관리하기](https://docs.docker.com/accounts/organization/manage/members/)
- 추가 정책과 배포 제어는 [Settings Management 구성하기](https://docs.docker.com/desktop/enterprise/hardened-desktop/settings-management/configure-admin-console/)
- 중앙 집중식 ID 관리는 [SSO와 프로비저닝 설정하기](https://docs.docker.com/security/authentication/single-sign-on/)
- 조직 전체의 에이전트 정책은 [Docker Sandboxes 거버넌스 적용하기](https://docs.docker.com/ai-governance/organization/)
