<!-- 원문: https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/review-deployments | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 배포 검토하기

검토를 기다리는 작업을 승인하거나 거부할 수 있습니다.

!!! info "Info"

    **이 기능을 사용할 수 있는 사람**

    환경, 환경 시크릿, 배포 보호 규칙은 현재의 모든 GitHub 요금제에서 공개 리포지토리에 사용할 수 있습니다. Bronze, Silver, Gold 같은 레거시 요금제에서는 사용할 수 없습니다. 비공개 또는 내부 리포지토리에서 환경, 환경 시크릿, 배포 브랜치를 사용하려면 GitHub Pro, GitHub Team, GitHub Enterprise를 사용해야 합니다. GitHub Free, GitHub Pro, GitHub Team 요금제를 사용한다면 대기 타이머나 필수 검토자 같은 다른 배포 보호 규칙은 공개 리포지토리에서만 사용할 수 있습니다.

## 작업 승인 또는 거부하기

1. 검토가 필요한 워크플로 실행으로 이동합니다. 워크플로 실행으로 이동하는 방법에 대한 자세한 내용은 [워크플로 실행 기록 보기](../../monitor-workflows/view-workflow-run-history.md)를 참고하세요.
1. 실행에 검토가 필요하면 검토 요청에 대한 알림이 표시됩니다. 알림에서 **Review deployments**를 클릭합니다.
1. 승인하거나 거부할 작업 환경을 선택합니다. 선택적으로 댓글을 남깁니다.
1. 승인하거나 거부합니다.

    - 작업을 승인하려면 **Approve and deploy**를 클릭합니다. 작업이 승인되면(그리고 다른 배포 보호 규칙을 통과하면) 작업이 진행됩니다. 이 시점에서 작업은 환경에 저장된 모든 시크릿에 액세스할 수 있습니다.
    - 작업을 거부하려면 **Reject**를 클릭합니다. 작업이 거부되면 워크플로가 실패합니다.

!!! note "Note"

    대상 환경이 배포에 대한 자체 승인을 방지하도록 구성되어 있으면, 자신이 시작한 워크플로 실행의 배포를 승인할 수 없습니다. 자세한 내용은 [배포용 환경 관리하기](manage-environments.md)를 참고하세요.

## 배포 보호 규칙 우회하기

소프트웨어를 환경에 배포할 수 있는지를 제어하는 배포 보호 규칙을 구성한 경우, 이 규칙을 우회하고 환경을 참조하는 모든 보류 중인 작업을 강제로 진행할 수 있습니다.

!!! note "Note"

    - 관리자가 구성된 보호 규칙을 우회하지 못하도록 환경이 구성되어 있으면 배포 보호 규칙을 우회할 수 없습니다. 자세한 내용은 [배포용 환경 관리하기](manage-environments.md#creating-an-environment)를 참고하세요.
    - 배포 보호 규칙은 환경을 참조하는 작업이 "Pending" 상태일 때 워크플로 실행 중에만 우회할 수 있습니다.

1. 워크플로 실행으로 이동합니다. 워크플로 실행으로 이동하는 방법에 대한 자세한 내용은 [워크플로 실행 기록 보기](../../monitor-workflows/view-workflow-run-history.md)를 참고하세요.
1. **Deployment protection rules** 오른쪽에서 **Start all waiting jobs**를 클릭합니다.
    !["Deployment protection rules" 섹션의 스크린샷. "Start all waiting jobs" 버튼이 주황색 윤곽선으로 표시되어 있습니다.](../../../../../github-actions/img/actions-bypass-env-protection-rules.png.webp)
1. 팝업 창에서 배포 보호 규칙을 우회할 환경을 선택합니다.
1. **Leave a comment**에서 배포 보호 규칙 우회에 대한 설명을 입력합니다.
1. **I understand the consequences, start deploying**을 클릭합니다.
