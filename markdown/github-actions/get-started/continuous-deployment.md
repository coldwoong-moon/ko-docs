<!-- 원문: https://docs.github.com/en/actions/get-started/continuous-deployment | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 지속적 배포

GitHub Actions를 사용해 GitHub 리포지토리에서 바로 사용자 지정 지속적 배포(CD) 워크플로를 만들 수 있습니다.

## 지속적 배포 소개

*지속적 배포*(CD)는 자동화를 사용해 소프트웨어 업데이트를 게시하고 배포하는 관행입니다. 일반적인 CD 과정에서는 배포 전에 코드를 자동으로 빌드하고 테스트합니다.

지속적 배포는 흔히 지속적 통합과 함께 사용합니다. 지속적 통합에 대한 자세한 내용은 [지속적 통합](continuous-integration.md)을 참고하세요.

## GitHub Actions를 사용한 지속적 배포 소개

소프트웨어 제품을 배포하도록 GitHub Actions 워크플로를 설정할 수 있습니다. 제품이 예상대로 동작하는지 확인하기 위해 워크플로가 배포 전에 리포지토리의 코드를 빌드하고 테스트를 실행하게 할 수 있습니다.

CD 워크플로는 이벤트가 발생할 때(예: 리포지토리의 기본 브랜치에 새 코드가 푸시될 때), 정해진 일정에 따라, 수동으로, 또는 리포지토리 디스패치 웹훅을 통해 외부 이벤트가 발생할 때 실행되도록 구성할 수 있습니다. 워크플로가 실행될 수 있는 시점에 대한 자세한 내용은 [워크플로를 트리거하는 이벤트](../reference/workflows-and-actions/events-that-trigger-workflows.md)를 참고하세요.

GitHub Actions는 배포를 더 세밀하게 제어할 수 있는 기능을 제공합니다. 예를 들어 환경을 사용해 작업을 진행하기 전에 승인을 요구하거나, 워크플로를 트리거할 수 있는 브랜치를 제한하거나, 시크릿 접근을 제한할 수 있습니다. 동시성을 사용해 CD 파이프라인에서 진행 중인 배포를 최대 하나로 제한할 수 있습니다. 이러한 기능에 대한 자세한 내용은 [GitHub Actions로 배포하기](../how-tos/deploy/configure-and-manage-deployments/control-deployments.md)와 [배포용 환경 관리하기](../how-tos/deploy/configure-and-manage-deployments/manage-environments.md)를 참고하세요.

!!! tip "Tip"

    프로덕션 배포는 결정론적인 GitHub Actions 워크플로에 두면서, 릴리스 노트, 변경 분석, 롤아웃 요약과 같은 배포 준비에는 에이전트 워크플로를 사용할 수 있습니다. 자세한 내용은 [GitHub Agentic Workflows 만들기](https://docs.github.com/en/copilot/how-tos/github-agentic-workflows/creating-github-agentic-workflows)를 참고하세요.

## 워크플로 템플릿과 서드파티 액션

GitHub는 Azure Web App 같은 여러 인기 서비스용 배포 워크플로 템플릿을 제공합니다. 워크플로 템플릿으로 시작하는 방법을 알아보려면 [워크플로 템플릿 사용하기](../how-tos/write-workflows/use-workflow-templates.md)를 참고하거나 [배포 워크플로 템플릿의 전체 목록을 살펴보세요](https://github.com/actions/starter-workflows/tree/main/deployments). [Azure App Service에 Node.js 배포하기](../how-tos/deploy/deploy-to-third-party-platforms/nodejs-to-azure-app-service.md)처럼 특정 배포 워크플로를 더 자세히 다룬 안내도 확인할 수 있습니다.

많은 서비스 공급자가 자신의 서비스에 배포하기 위한 액션을 GitHub Marketplace에서 제공합니다. 전체 목록은 [GitHub Marketplace](https://github.com/marketplace?category=deployment&type=actions)를 참고하세요.

## 다음 단계

GitHub Actions 워크플로가 OpenID Connect(OIDC)를 지원하는 클라우드 공급자의 리소스에 접근해야 한다면, 워크플로가 클라우드 공급자에 직접 인증하도록 구성할 수 있습니다. 그러면 이러한 자격 증명을 수명이 긴 시크릿으로 저장하지 않아도 되고 다른 보안 이점도 얻을 수 있습니다. 자세한 내용은 [OpenID Connect](../concepts/security/openid-connect.md)를 참고하세요.
