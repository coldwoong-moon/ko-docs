<!-- 원문: https://docs.github.com/en/actions/how-tos/manage-workflow-runs/approve-runs-from-forks | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 포크에서 온 워크플로 실행 승인하기

기여자의 풀 리퀘스트로 트리거된 워크플로 실행을 수동으로 승인할 수 있습니다.

포크에서 온 기여자의 풀 리퀘스트로 트리거된 워크플로 실행에는 쓰기 액세스 권한이 있는 유지 관리자의 수동 승인이 필요할 수 있습니다. [리포지토리](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository#controlling-changes-from-forks-to-workflows-in-public-repositories), [조직](https://docs.github.com/en/organizations/managing-organization-settings/disabling-or-limiting-github-actions-for-your-organization#configuring-required-approval-for-workflows-from-public-forks) 또는 [엔터프라이즈](https://docs.github.com/en/enterprise-cloud@latest/admin/enforcing-policies/enforcing-policies-for-your-enterprise/enforcing-policies-for-github-actions-in-your-enterprise#fork-pull-request-workflows-from-outside-collaborators)에 대한 워크플로 승인 요구 사항을 구성할 수 있습니다.

30일 넘게 승인을 기다린 워크플로 실행은 만료되고 실패로 표시됩니다. 승인이 만료되었음을 설명하는 주석이 표시됩니다.

## 공개 포크의 풀 리퀘스트에서 워크플로 실행 승인하기

리포지토리에 대한 쓰기 액세스 권한이 있는 유지 관리자는 다음 절차에 따라 승인이 필요한 기여자의 풀 리퀘스트를 검토하고 워크플로를 실행할 수 있습니다.

1. 리포지토리 이름 아래에서 **Pull requests**를 클릭합니다.
1. 풀 리퀘스트 목록에서 검토하려는 풀 리퀘스트를 클릭합니다.
1. 풀 리퀘스트에서 **Files changed**를 클릭합니다.

    ![풀 리퀘스트의 탭 스크린샷. "Files changed" 탭이 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../../github-actions/img/help/pull_requests/pull-request-tabs-changed-files.png.webp)

1. 풀 리퀘스트에서 제안된 변경 사항을 검사하고 풀 리퀘스트 브랜치에서 워크플로를 실행해도 문제가 없는지 확인합니다. 워크플로 파일에 영향을 주는 `.github/workflows/` 디렉터리의 제안된 변경 사항에 특히 주의해야 합니다.
1. 풀 리퀘스트 브랜치에서 워크플로를 실행해도 괜찮다면 오른쪽 위 모서리에 있는 **Awaiting approval** 레이블이 있는 버튼을 클릭합니다. 그러면 **Merge status** 패널이 열립니다.
1. **Approve workflows to run**을 찾아 클릭합니다.
