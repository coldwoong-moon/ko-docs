<!-- 원문: https://docs.github.com/en/actions/how-tos/manage-workflow-runs/remove-workflow-artifacts | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 워크플로 아티팩트 제거하기

GitHub에서 아티팩트가 만료되기 전에 삭제해 사용된 GitHub Actions 스토리지를 회수할 수 있습니다.

## 아티팩트 삭제하기

!!! warning "Warning"

    아티팩트를 삭제하면 복원할 수 없습니다.

이 단계를 수행하려면 리포지토리에 대한 쓰기 액세스 권한이 필요합니다.

기본적으로 GitHub는 빌드 로그와 아티팩트를 90일 동안 저장하며, 이 보존 기간은 사용자 지정할 수 있습니다. 자세한 내용은 [리포지토리의 GitHub Actions 설정 관리하기](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository#configuring-the-retention-period-for-github-actions-artifacts-and-logs-in-your-repository)를 참고하세요.

1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
1. 리포지토리 이름 아래에서 **Actions**를 클릭합니다.

    !["github/docs" 리포지토리의 탭 스크린샷. "Actions" 탭이 주황색 윤곽선으로 강조되어 있습니다.](../../../../github-actions/img/help/repository/actions-tab-global-nav-update.png.webp)

1. 왼쪽 사이드바에서 보려는 워크플로를 클릭합니다.

    !["Actions" 탭의 왼쪽 사이드바 스크린샷. "CodeQL" 워크플로가 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../../github-actions/img/help/actions/superlinter-workflow-sidebar.png.webp)

1. 워크플로 실행 목록에서 실행의 이름을 클릭해 워크플로 실행 요약을 확인합니다.
1. **Artifacts** 아래에서 제거하려는 아티팩트 옆의 ![아티팩트 ARTIFACT-NAME 제거](../../../../github-actions/img/octicon-trash.svg){width="16"}를 클릭합니다.

    ![워크플로 실행 중에 만들어진 아티팩트를 보여 주는 스크린샷. 아티팩트를 제거하는 데 사용하는 휴지통 아이콘이 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../../github-actions/img/help/repository/actions-delete-artifact-updated.png.webp)

## 아티팩트의 보존 기간 설정하기

아티팩트와 로그의 보존 기간은 리포지토리, 조직, 엔터프라이즈 수준에서 구성할 수 있습니다. 자세한 내용은 [리포지토리의 GitHub Actions 설정 관리하기](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository#setting-the-check-workflow-run-status-artifact-and-log-retention-period-for-a-repository)와 [조직의 검사, 워크플로 실행, 커밋 상태, 아티팩트, 로그 보존 기간 구성하기](https://docs.github.com/en/organizations/managing-organization-settings/configuring-the-retention-period-for-github-actions-artifacts-and-logs-in-your-organization)를 참고하세요.

워크플로에서 `actions/upload-artifact` 액션을 사용해 개별 아티팩트에 대한 사용자 지정 보존 기간을 정의할 수도 있습니다. 자세한 내용은 [워크플로 아티팩트로 데이터 저장하고 공유하기](../../tutorials/store-and-share-data.md#configuring-a-custom-artifact-retention-period)를 참고하세요.

## 아티팩트의 만료 날짜 찾기

API를 사용해 아티팩트가 삭제될 예정인 날짜를 확인할 수 있습니다. 자세한 내용은 REST API가 반환하는 `expires_at` 값을 참고하세요. 자세한 내용은 [GitHub Actions 아티팩트용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/artifacts)를 참고하세요.

## 삭제된 워크플로 실행의 아티팩트

워크플로 실행을 삭제하면 그 실행과 연관된 모든 아티팩트도 스토리지에서 삭제됩니다. 워크플로 실행은 GitHub Actions UI, REST API, GitHub CLI로 삭제할 수 있습니다. [워크플로 실행 삭제하기](delete-a-workflow-run.md), [워크플로 실행 삭제](https://docs.github.com/en/rest/actions/workflow-runs?apiVersion=2022-11-28#delete-a-workflow-run), [gh run delete](https://cli.github.com/manual/gh_run_delete)를 참고하세요.
