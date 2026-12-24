<!-- 원문: https://docs.docker.com/accounts/individual/deactivate-user-account/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker 계정 비활성화하기

개인 Docker 계정을 비활성화하면 Docker가 모든 공개 및 비공개 저장소를 제거합니다. 비활성화한 후에는 해당 Docker 계정을 사용하는 모든 Docker 제품과 서비스에 접근할 수 없습니다.

!!! note "Note"

    Docker 지원팀은 계정을 일괄 비활성화하는 방법을 제공하지 않습니다. 각 사용자가 자신의 계정을 비활성화합니다.

!!! warning "Warning"

    계속하기 전에 중요한 데이터를 백업하세요. 계정 비활성화는 영구적이며 되돌릴 수 없습니다.

## 비활성화하기 전에

Docker 계정을 비활성화하기 전에 다음 요구 사항을 완료하세요.

- 조직 또는 회사 소유자라면 Docker 계정을 비활성화하기 전에 [조직 또는 회사에서 탈퇴](../organization/setup/convert-account.md#leave-an-existing-organization)해야 합니다.
- 활성 Docker 구독이 있으면 [Docker Personal 구독으로 다운그레이드](../../subscription-billing/plans/docker.md#cancel-a-docker-plan)합니다. 유료 Docker Scout 및 Docker Build Cloud 요금제도 포함됩니다.
- 보관하려는 이미지와 태그를 풀합니다.
- 자동 빌드를 위해 GitHub 또는 Bitbucket 계정을 연결했다면 연결을 해제합니다. [GitHub 사용자 계정 연결 해제](../../docker-hub/repos/manage/builds/link-source.md#unlink-a-github-user-account) 또는 [Bitbucket 사용자 계정 연결 해제](../../docker-hub/repos/manage/builds/link-source.md#unlink-a-bitbucket-user-account)를 참고하세요.

## 비활성화하기

비활성화 요구 사항을 완료할 때까지 **Deactivate account** 버튼을 사용할 수 없습니다.

1. [Docker Home](https://app.docker.com/login)에 로그인합니다.
1. 아바타를 선택하여 드롭다운 메뉴를 엽니다.
1. **Account settings**를 선택합니다.
1. **Deactivate**를 선택합니다.
1. **User account** 필드에 사용자 이름을 입력합니다.
1. **Deactivate account**를 선택합니다.

계정이 비활성화되면 Docker에서 로그아웃됩니다.

## 개인 데이터 삭제하기

계정을 비활성화해도 개인 데이터는 삭제되지 않습니다. 개인 데이터 삭제를 요청하려면 Docker의 [개인정보 요청 양식](https://preferences.docker.com/)을 작성하세요.
