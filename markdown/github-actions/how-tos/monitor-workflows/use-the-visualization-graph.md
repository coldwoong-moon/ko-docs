<!-- 원문: https://docs.github.com/en/actions/how-tos/monitor-workflows/use-the-visualization-graph | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 시각화 그래프 사용하기

모든 워크플로 실행은 실행 진행 상황을 보여 주는 실시간 그래프를 생성합니다. 이 그래프를 사용해 워크플로를 모니터링하고 디버그할 수 있습니다.

1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
1. 리포지토리 이름 아래에서 **Actions**를 클릭합니다.

    !["github/docs" 리포지토리의 탭 스크린샷. "Actions" 탭이 주황색 윤곽선으로 강조되어 있습니다.](../../../../github-actions/img/help/repository/actions-tab-global-nav-update.png.webp)

1. 왼쪽 사이드바에서 보려는 워크플로를 클릭합니다.

    !["Actions" 탭의 왼쪽 사이드바 스크린샷. "CodeQL" 워크플로가 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../../github-actions/img/help/actions/superlinter-workflow-sidebar.png.webp)

1. 워크플로 실행 목록에서 실행의 이름을 클릭해 워크플로 실행 요약을 확인합니다.

1. 그래프에는 워크플로의 각 작업이 표시됩니다. 작업 이름 왼쪽의 아이콘은 작업의 상태를 나타냅니다. 작업 사이의 선은 종속성을 나타냅니다.

    ![워크플로 실행의 시각화 그래프 스크린샷.](../../../../github-actions/img/help/actions/workflow-graph.png.webp)

1. 작업의 로그를 보려면 작업을 클릭합니다.
