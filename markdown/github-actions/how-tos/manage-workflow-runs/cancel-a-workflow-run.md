<!-- 원문: https://docs.github.com/en/actions/how-tos/manage-workflow-runs/cancel-a-workflow-run | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 워크플로 실행 취소하기

진행 중인 워크플로 실행을 모든 작업 및 단계와 함께 취소할 수 있습니다.

!!! info "Info"

    **이 기능을 사용할 수 있는 사람**

    이 단계를 수행하려면 리포지토리에 대한 쓰기 액세스 권한이 필요합니다.

## 워크플로 실행 취소하기

1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
1. 리포지토리 이름 아래에서 **Actions**를 클릭합니다.

    !["github/docs" 리포지토리의 탭 스크린샷. "Actions" 탭이 주황색 윤곽선으로 강조되어 있습니다.](../../../../github-actions/img/help/repository/actions-tab-global-nav-update.png.webp)

1. 왼쪽 사이드바에서 보려는 워크플로를 클릭합니다.

    !["Actions" 탭의 왼쪽 사이드바 스크린샷. "CodeQL" 워크플로가 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../../github-actions/img/help/actions/superlinter-workflow-sidebar.png.webp)

1. 워크플로 실행 목록에서 취소하려는 `queued` 또는 `in progress` 상태인 실행의 이름을 클릭합니다.
1. 워크플로의 오른쪽 위 모서리에서 **Cancel workflow**를 클릭합니다.
    ![현재 실행 중인 워크플로의 요약을 보여 주는 스크린샷. "Cancel workflow" 버튼이 진한 주황색 윤곽선으로 강조 표시되어 있습니다.](../../../../github-actions/img/help/repository/cancel-check-suite-updated.png.webp)

## 다음 단계

GitHub가 워크플로 실행을 취소하는 데 사용하는 프로세스와 관련 리소스를 확보하는 방법을 알아보려면 [워크플로 취소 레퍼런스](../../reference/workflows-and-actions/workflow-cancellation.md)를 참고하세요.
