<!-- 원문: https://docs.github.com/en/actions/get-started/understand-github-actions | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# GitHub Actions 이해하기

GitHub Actions의 핵심 개념과 필수 용어의 기본을 알아봅니다.

## 개요

GitHub Actions는 빌드, 테스트, 배포 파이프라인을 자동화할 수 있는 지속적 통합 및 지속적 배포(CI/CD) 플랫폼입니다. 리포지토리의 모든 풀 리퀘스트를 빌드하고 테스트하거나, 병합된 풀 리퀘스트를 프로덕션에 배포하는 워크플로를 만들 수 있습니다.

GitHub Actions는 단순한 DevOps를 넘어, 리포지토리에서 다른 이벤트가 발생할 때도 워크플로를 실행할 수 있게 해 줍니다. 예를 들어 누군가 리포지토리에 새 이슈를 만들 때마다 적절한 레이블을 자동으로 추가하는 워크플로를 실행할 수 있습니다.

GitHub는 워크플로를 실행할 Linux, Windows, macOS 가상 머신을 제공하며, 자신의 데이터 센터나 클라우드 인프라에서 자체 호스팅 러너를 직접 호스팅할 수도 있습니다.

## GitHub Actions의 구성 요소

풀 리퀘스트가 열리거나 이슈가 만들어지는 것처럼 리포지토리에서 **이벤트(event)**가 발생할 때 트리거되도록 GitHub Actions **워크플로(workflow)**를 구성할 수 있습니다. 워크플로에는 순차적으로 또는 병렬로 실행할 수 있는 **작업(job)**이 하나 이상 들어 있습니다. 각 작업은 자체 가상 머신 **러너(runner)** 안이나 컨테이너 안에서 실행되며, 직접 정의한 스크립트를 실행하거나 **액션(action)**을 실행하는 **단계(step)**가 하나 이상 있습니다. 액션은 워크플로를 단순하게 만들어 주는 재사용 가능한 확장입니다.

![이벤트가 Runner 1을 트리거해 Job 1을 실행하고, 이어서 Runner 2를 트리거해 Job 2를 실행하는 다이어그램. 각 작업은 여러 단계로 나뉘어 있습니다.](../../../github-actions/img/help/actions/overview-actions-simple.png.webp)

### 워크플로

**워크플로**는 하나 이상의 작업을 실행하는, 구성 가능한 자동화된 프로세스입니다. 워크플로는 리포지토리에 체크인된 YAML 파일로 정의하며, 리포지토리의 이벤트로 트리거되면 실행됩니다. 수동으로 또는 정해진 일정에 따라 트리거할 수도 있습니다.

워크플로는 리포지토리의 `.github/workflows` 디렉터리에 정의합니다. 리포지토리에는 워크플로를 여러 개 둘 수 있으며, 각 워크플로는 다음과 같이 서로 다른 작업을 수행할 수 있습니다.

- 풀 리퀘스트 빌드와 테스트
- 릴리스가 만들어질 때마다 애플리케이션 배포
- 새 이슈가 열릴 때마다 레이블 추가

워크플로 안에서 다른 워크플로를 참조할 수 있습니다. 자세한 내용은 [워크플로 재사용하기](../how-tos/reuse-automations/reuse-workflows.md)를 참고하세요.

자세한 내용은 [워크플로 작성하기](../how-tos/write-workflows/index.md)를 참고하세요.

### 이벤트

**이벤트**는 **워크플로** 실행을 트리거하는, 리포지토리의 특정 활동입니다. 예를 들어 누군가 풀 리퀘스트를 만들거나, 이슈를 열거나, 리포지토리에 커밋을 푸시하면 GitHub에서 활동이 발생할 수 있습니다. [일정](../reference/workflows-and-actions/events-that-trigger-workflows.md#schedule)에 따라, [REST API에 게시](https://docs.github.com/en/rest/repos/repos#create-a-repository-dispatch-event)해서, 또는 수동으로 워크플로 실행을 트리거할 수도 있습니다.

워크플로를 트리거하는 데 사용할 수 있는 이벤트의 전체 목록은 [워크플로를 트리거하는 이벤트](../reference/workflows-and-actions/events-that-trigger-workflows.md)를 참고하세요.

### 작업

**작업**은 같은 **러너**에서 실행되는, 워크플로 안의 **단계** 모음입니다. 각 단계는 실행될 셸 스크립트이거나 실행될 **액션**입니다. 단계는 순서대로 실행되며 서로 의존합니다. 각 단계가 같은 러너에서 실행되므로 한 단계에서 다른 단계로 데이터를 공유할 수 있습니다. 예를 들어 애플리케이션을 빌드하는 단계 다음에, 빌드된 애플리케이션을 테스트하는 단계를 둘 수 있습니다.

단계는 기본적으로 순서대로 실행되지만, 오래 실행되는 서비스를 시작해 두고 이후 단계를 계속 진행하는 경우처럼 병렬 실행이 워크플로에 도움이 될 때는 선택한 단계를 동시에 실행할 수도 있습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idstepsbackground)을 참고하세요.

작업에 다른 작업에 대한 종속성을 구성할 수 있습니다. 기본적으로 작업에는 종속성이 없으며 병렬로 실행됩니다. 작업이 다른 작업에 종속되면, 종속 대상 작업이 완료될 때까지 기다린 뒤에 실행됩니다.

**매트릭스(matrix)**를 사용해 같은 작업을 운영 체제나 언어 버전 같은 변수의 서로 다른 조합으로 여러 번 실행할 수도 있습니다.

예를 들어 작업 종속성이 없는, 아키텍처별 빌드 작업 여러 개와 이 빌드들에 종속되는 패키징 작업 하나를 구성할 수 있습니다. 빌드 작업은 병렬로 실행되고, 모두 성공적으로 완료되면 패키징 작업이 실행됩니다.

자세한 내용은 [워크플로가 할 일 선택하기](../how-tos/write-workflows/choose-what-workflows-do/index.md)를 참고하세요.

### 액션

**액션**은 **워크플로** 안에서 특정 작업을 수행하는, 미리 정의된 재사용 가능한 작업 또는 코드의 모음으로, 워크플로 파일에 작성하는 반복 코드의 양을 줄여 줍니다. 액션은 다음과 같은 작업을 수행할 수 있습니다.

- GitHub에서 Git 리포지토리 가져오기
- 빌드 환경에 맞는 도구 체인 설정하기
- 클라우드 공급자 인증 설정하기

직접 액션을 작성하거나, 워크플로에서 사용할 액션을 GitHub Marketplace에서 찾을 수 있습니다.

액션에 대한 자세한 내용은 [자동화 재사용하기](../how-tos/reuse-automations/index.md)를 참고하세요.

### 러너

**러너**는 워크플로가 트리거될 때 워크플로를 실행하는 서버입니다. 각 러너는 한 번에 하나의 **작업**을 실행할 수 있습니다.
GitHub는 **워크플로**를 실행할 Ubuntu Linux, Microsoft Windows, macOS 러너를 제공합니다. 각 워크플로 실행은 새로 프로비저닝된 깨끗한 가상 머신에서 이루어집니다.

GitHub는 더 큰 구성으로 제공되는 대형 러너도 제공합니다. 자세한 내용은 [대형 러너 사용하기](../how-tos/manage-runners/larger-runners/index.md)를 참고하세요.

다른 운영 체제가 필요하거나 특정 하드웨어 구성이 필요하면 러너를 직접 호스팅할 수 있습니다.

자체 호스팅 러너에 대한 자세한 내용은 [자체 호스팅 러너 관리하기](../how-tos/manage-runners/self-hosted-runners/index.md)를 참고하세요.

## 다음 단계

GitHub Actions는 애플리케이션 개발 과정의 거의 모든 측면을 자동화하는 데 도움이 됩니다. 시작할 준비가 되었나요? GitHub Actions로 다음 단계를 밟는 데 유용한 자료는 다음과 같습니다.

- GitHub Actions 워크플로를 만들려면 [워크플로 템플릿 사용하기](../how-tos/write-workflows/use-workflow-templates.md)를 참고하세요.
- 지속적 통합(CI) 워크플로는 [코드 빌드와 테스트](../tutorials/build-and-test-code/index.md)를 참고하세요.
- 패키지 빌드와 게시는 [패키지 게시하기](../tutorials/publish-packages/index.md)를 참고하세요.
- 프로젝트 배포는 [서드파티 플랫폼에 배포하기](../how-tos/deploy/deploy-to-third-party-platforms/index.md)를 참고하세요.
- GitHub에서 작업과 프로세스를 자동화하려면 [GitHub Actions로 업무 관리하기](../tutorials/manage-your-work/index.md)를 참고하세요.
- GitHub Actions의 더 복잡한 기능을 보여 주는 예제는 [워크플로가 할 일 선택하기](../how-tos/write-workflows/choose-what-workflows-do/index.md)를 참고하세요. 이 상세 예제에서는 러너에서 코드를 테스트하고, GitHub CLI에 접근하고, 동시성과 테스트 매트릭스 같은 고급 기능을 사용하는 방법을 설명합니다.
- GitHub Actions로 워크플로를 자동화하고 개발을 가속하는 능력을 인증받으려면 GitHub Certifications에서 GitHub Actions 자격증을 취득하세요. 자세한 내용은 [GitHub 자격증 소개](https://docs.github.com/en/get-started/showcase-your-expertise-with-github-certifications/about-github-certifications)를 참고하세요.

!!! note "Note"

    리포지토리의 내용에 대해 맥락에 따른 판단이 필요한 자동화라면, 기존의 GitHub Actions 워크플로 대신 자연어로 에이전트 워크플로를 작성할 수도 있습니다. 자세한 내용은 [첫 번째 에이전트 워크플로](https://docs.github.com/en/copilot/how-tos/github-agentic-workflows/quickstart)와 [GitHub Agentic Workflows 만들기](https://docs.github.com/en/copilot/how-tos/github-agentic-workflows/creating-github-agentic-workflows)를 참고하세요.
