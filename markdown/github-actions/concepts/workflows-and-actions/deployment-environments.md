<!-- 원문: https://docs.github.com/en/actions/concepts/workflows-and-actions/deployment-environments | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 배포 환경

여러 환경을 만들고 배포할 수 있습니다.

환경은 `production`, `staging`, `development`와 같은 일반적인 배포 대상을 설명하는 데 사용합니다. GitHub Actions 워크플로가 환경에 배포하면 그 환경이 리포지토리의 기본 페이지에 표시됩니다. 환경을 사용해 작업을 진행하기 전에 승인을 요구하거나, 워크플로를 트리거할 수 있는 브랜치를 제한하거나, 사용자 지정 배포 보호 규칙으로 배포를 통제하거나, 시크릿 접근을 제한할 수 있습니다. 환경을 만드는 방법에 대한 자세한 내용은 [배포용 환경 관리하기](../../how-tos/deploy/configure-and-manage-deployments/manage-environments.md)를 참고하세요.

워크플로의 각 작업은 환경을 하나만 참조할 수 있습니다. 환경을 참조하는 작업이 러너로 전송되려면 그 환경에 구성된 보호 규칙을 모두 통과해야 합니다. 작업은 러너로 전송된 뒤에만 환경의 시크릿에 접근할 수 있습니다.

워크플로가 환경을 참조하면 그 환경이 리포지토리의 배포에 표시됩니다. 현재 배포와 이전 배포를 보는 방법에 대한 자세한 내용은 [배포 기록 보기](../../how-tos/deploy/configure-and-manage-deployments/view-deployment-history.md)를 참고하세요.
