<!-- 원문: https://docs.github.com/en/actions/how-tos/monitor-workflows/view-job-execution-time | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 작업 실행 시간 보기

작업에서 발생한 청구 가능 시간(분)을 포함한 작업의 실행 시간을 볼 수 있습니다.

청구 가능 작업 실행 시간(분)은 GitHub 호스팅 러너를 사용하는 비공개 리포지토리에서 실행된 작업에만 표시되며 다음 분 단위로 올림됩니다. 공개 리포지토리에서 GitHub Actions를 사용하는 경우나 자체 호스팅 러너에서 실행된 작업에는 청구 가능 시간이 없습니다.

1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
1. 리포지토리 이름 아래에서 **Actions**를 클릭합니다.

    !["github/docs" 리포지토리의 탭 스크린샷. "Actions" 탭이 주황색 윤곽선으로 강조되어 있습니다.](../../../../github-actions/img/help/repository/actions-tab-global-nav-update.png.webp)

1. 왼쪽 사이드바에서 보려는 워크플로를 클릭합니다.

    !["Actions" 탭의 왼쪽 사이드바 스크린샷. "CodeQL" 워크플로가 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../../github-actions/img/help/actions/superlinter-workflow-sidebar.png.webp)

1. 워크플로 실행 목록에서 실행의 이름을 클릭해 워크플로 실행 요약을 확인합니다.
1. 작업 요약 아래에서 작업의 실행 시간을 볼 수 있습니다.
1. 청구 가능 작업 실행 시간에 대한 세부 정보를 보려면 왼쪽 사이드바의 "Run details" 아래에서 **Usage**를 클릭합니다.

    !!! note "Note"

        표시된 청구 가능 시간에는 분 승수가 포함되지 않습니다. 분 승수를 포함한 총 GitHub Actions 사용량을 보려면 [종량제 제품과 라이선스 사용량 보기](https://docs.github.com/en/billing/how-tos/products/view-productlicense-use)를 참고하세요.
