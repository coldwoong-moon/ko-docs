<!-- 원문: https://docs.docker.com/accounts/organization/manage/deactivate-account/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 조직 비활성화하기

**대상:** 관리자

필수 사전 단계를 포함하여 Docker 조직을 비활성화하는 방법을 알아봅니다. 사용자 계정 비활성화에 대한 정보는 [Docker 계정 비활성화](../../individual/deactivate-user-account.md)를 참고하세요.

!!! warning "Warning"

    조직을 비활성화하면 이 조직을 사용하는 모든 Docker 제품과 서비스에 접근할 수 없습니다. 개인 Docker 계정은 활성 상태로 유지됩니다.

## 사전 요구 사항

조직을 비활성화하려면 먼저 다음 단계를 모두 완료해야 합니다.

- 보관하려는 이미지와 태그를 다운로드합니다. 모든 태그를 풀하려면 `docker pull -a <image>`를, 특정 태그를 풀하려면 `docker pull <image>:<tag>`를 사용합니다.
- 활성 Docker 구독이 있으면 [기본 조직 계정으로 다운그레이드](../../../subscription-billing/plans/docker.md#cancel-a-docker-plan)합니다.
- 조직의 다른 모든 구성원을 제거합니다.
- [GitHub 및 Bitbucket 계정](../../../docker-hub/repos/manage/builds/link-source.md#unlink-a-github-user-account)의 연결을 해제합니다.
- Business 조직의 경우 [SSO 연결을 제거](../../../security/authentication/single-sign-on/manage.md#delete-a-connection)합니다.

## 비활성화하기

!!! warning "Warning"

    조직 비활성화는 영구적이며 되돌릴 수 없습니다. 비활성화하기 전에 필요한 데이터를 모두 확보했는지 확인하세요.

1. [Docker Home](https://app.docker.com)에 로그인하고 비활성화할 조직을 선택합니다.
1. **Organization settings**를 선택한 다음 **Deactivate**를 선택합니다. **Deactivate** 버튼을 사용할 수 없으면 모든 [사전 요구 사항](#prerequisites)을 완료했는지 확인합니다.
1. 조직 이름을 입력하여 비활성화를 확인합니다.
1. **Deactivate organization**을 선택합니다.
