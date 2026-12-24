<!-- 원문: https://docs.github.com/en/actions/get-started/quickstart | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# GitHub Actions 빠른 시작

몇 분 만에 GitHub Actions의 핵심 기능을 사용해 봅니다.

## 소개

GitHub Actions는 빌드, 테스트, 배포 파이프라인을 자동화할 수 있는 지속적 통합 및 지속적 배포(CI/CD) 플랫폼입니다. 리포지토리에 변경 사항을 푸시할 때마다 테스트를 실행하거나, 병합된 풀 리퀘스트를 프로덕션에 배포하는 워크플로를 만들 수 있습니다.

이 빠른 시작 안내에서는 GitHub의 사용자 인터페이스를 사용해 GitHub Actions의 필수 기능 몇 가지를 보여 주는 워크플로를 추가하는 방법을 설명합니다.

미리 구성된 워크플로로 시작하려면 [actions/starter-workflows](https://github.com/actions/starter-workflows) 리포지토리의 템플릿 목록을 살펴보세요. 자세한 내용은 [워크플로 템플릿 사용하기](../how-tos/write-workflows/use-workflow-templates.md)를 참고하세요.

GitHub Actions 워크플로의 개요는 [워크플로](../concepts/workflows-and-actions/workflows.md)를 참고하세요. GitHub Actions를 이루는 여러 구성 요소를 알아보려면 [GitHub Actions 이해하기](understand-github-actions.md)를 참고하세요.

## 워크플로 템플릿 사용하기

GitHub는 그대로 사용하거나 사용자 지정해 자신만의 워크플로를 만들 수 있는, 미리 구성된 워크플로 템플릿을 제공합니다. GitHub는 코드를 분석해 리포지토리에 유용할 만한 워크플로 템플릿을 보여 줍니다. 예를 들어 리포지토리에 Node.js 코드가 있으면 Node.js 프로젝트용 추천 항목이 표시됩니다.

이 워크플로 템플릿은 빠르게 시작할 수 있도록 설계되었으며, 다음과 같은 다양한 구성을 제공합니다.

- CI: [지속적 통합 워크플로](https://github.com/actions/starter-workflows/tree/main/ci)
- 배포: [배포 워크플로](https://github.com/actions/starter-workflows/tree/main/deployments)
- 자동화: [자동화 워크플로](https://github.com/actions/starter-workflows/tree/main/automation)
- 코드 스캐닝: [코드 스캐닝 워크플로](https://github.com/actions/starter-workflows/tree/main/code-scanning)
- Pages: [Pages 워크플로](https://github.com/actions/starter-workflows/tree/main/pages)

이 워크플로를 출발점으로 삼아 사용자 지정 워크플로를 만들거나 그대로 사용하세요. 워크플로 템플릿의 전체 목록은 [actions/starter-workflows](https://github.com/actions/starter-workflows) 리포지토리에서 살펴볼 수 있습니다.

## 사전 요구 사항

이 안내에서는 다음을 가정합니다.

- GitHub 사용법에 대한 기본 지식이 있습니다. 그렇지 않다면 먼저 리포지토리와 풀 리퀘스트 문서의 글을 몇 편 읽어 보는 것이 도움이 됩니다. 예를 들어 [리포지토리 빠른 시작](https://docs.github.com/en/repositories/creating-and-managing-repositories/quickstart-for-repositories), [브랜치](https://docs.github.com/en/pull-requests/reference/branches), [풀 리퀘스트](https://docs.github.com/en/pull-requests/reference/pull-requests)를 참고하세요.
- 파일을 추가할 수 있는 GitHub 리포지토리가 있습니다.
- GitHub Actions에 접근할 수 있습니다.

    !!! note "Note"

        GitHub에서 리포지토리 이름 아래에 **Actions** 탭이 표시되지 않으면 해당 리포지토리에서 Actions가 비활성화되어 있기 때문일 수 있습니다. 자세한 내용은 [리포지토리의 GitHub Actions 설정 관리하기](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository)를 참고하세요.

## 첫 번째 워크플로 만들기

1. GitHub의 리포지토리에서 `.github/workflows` 디렉터리에 `github-actions-demo.yml`이라는 워크플로 파일을 만듭니다. 방법은 다음과 같습니다.

    - `.github/workflows` 디렉터리가 이미 있으면 GitHub에서 그 디렉터리로 이동해 **Add file**을 클릭한 다음 **Create new file**을 클릭하고, 파일 이름을 `github-actions-demo.yml`로 지정합니다.
    - 리포지토리에 `.github/workflows` 디렉터리가 없으면 GitHub에서 리포지토리의 기본 페이지로 이동해 **Add file**을 클릭한 다음 **Create new file**을 클릭하고, 파일 이름을 `.github/workflows/github-actions-demo.yml`로 지정합니다. 이렇게 하면 `.github`와 `workflows` 디렉터리, `github-actions-demo.yml` 파일이 한 번에 만들어집니다.

    !!! note "Note"

        GitHub가 리포지토리에서 GitHub Actions 워크플로를 찾을 수 있게 하려면 워크플로 파일을 `.github/workflows`라는 디렉터리에 저장해야 합니다.

        워크플로 파일에는 원하는 이름을 붙일 수 있지만, 파일 이름 확장자로 `.yml` 또는 `.yaml`을 사용해야 합니다. YAML은 구성 파일에 흔히 쓰이는 마크업 언어입니다.

1. 다음 YAML 내용을 `github-actions-demo.yml` 파일에 복사합니다.

    ```yaml
    name: GitHub Actions Demo
    run-name: ${{ github.actor }} is testing out GitHub Actions 🚀
    on: [push]
    jobs:
      Explore-GitHub-Actions:
        runs-on: ubuntu-latest
        steps:
          - run: echo "🎉 The job was automatically triggered by a ${{ github.event_name }} event."
          - run: echo "🐧 This job is now running on a ${{ runner.os }} server hosted by GitHub!"
          - run: echo "🔎 The name of your branch is ${{ github.ref }} and your repository is ${{ github.repository }}."
          - name: Check out repository code
            uses: actions/checkout@v6
          - run: echo "💡 The ${{ github.repository }} repository has been cloned to the runner."
          - run: echo "🖥️ The workflow is now ready to test your code on the runner."
          - name: List files in the repository
            run: |
              ls ${{ github.workspace }}
          - run: echo "🍏 This job's status is ${{ job.status }}."
    ```

    지금 단계에서는 이 워크플로의 세부 사항을 이해할 필요가 없습니다. 우선은 내용을 복사해 파일에 붙여 넣기만 하면 됩니다. 이 빠른 시작 안내를 마친 뒤에 워크플로 파일의 구문은 [워크플로](../concepts/workflows-and-actions/workflows.md)에서 알아볼 수 있고, `${{ github.actor }}`와 `${{ github.event_name }}` 같은 GitHub Actions 컨텍스트에 대한 설명은 [컨텍스트 레퍼런스](../reference/workflows-and-actions/contexts.md)를 참고하면 됩니다.

1. **Commit changes**를 클릭합니다.
1. "Propose changes" 대화 상자에서 기본 브랜치에 커밋하는 옵션이나 새 브랜치를 만들고 풀 리퀘스트를 시작하는 옵션 중 하나를 선택합니다. 그런 다음 **Commit changes** 또는 **Propose changes**를 클릭합니다.

    ![언급한 영역이 주황색 윤곽선으로 강조된 "Propose changes" 대화 상자의 스크린샷.](../../../github-actions/img/help/repository/actions-quickstart-commit-new-file.png.webp)

워크플로 파일을 리포지토리의 브랜치에 커밋하면 `push` 이벤트가 트리거되어 워크플로가 실행됩니다.

풀 리퀘스트를 시작하기로 선택했다면 계속 진행해 풀 리퀘스트를 만들 수 있지만, 이 빠른 시작의 목적을 위해서는 필요하지 않습니다. 커밋은 이미 브랜치에 만들어졌고 새 워크플로를 트리거하기 때문입니다.

## 워크플로 결과 보기

1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
1. 리포지토리 이름 아래에서 **Actions**를 클릭합니다.

    !["github/docs" 리포지토리의 탭 스크린샷. "Actions" 탭이 주황색 윤곽선으로 강조되어 있습니다.](../../../github-actions/img/help/repository/actions-tab-global-nav-update.png.webp)

1. 왼쪽 사이드바에서 표시할 워크플로를 클릭합니다. 이 예제에서는 "GitHub Actions Demo"입니다.

    !["Actions" 페이지의 스크린샷. 예제 워크플로의 이름인 "GitHub Actions Demo"가 진한 주황색 윤곽선으로 강조되어 있습니다.](../../../github-actions/img/help/repository/actions-quickstart-workflow-sidebar.png.webp)

1. 워크플로 실행 목록에서 보려는 실행의 이름을 클릭합니다. 이 예제에서는 "USERNAME is testing out GitHub Actions"입니다.
1. 워크플로 실행 페이지의 왼쪽 사이드바에서 **All jobs** 아래의 **Explore-GitHub-Actions** 작업을 클릭합니다.

1. 로그에는 각 단계가 처리된 과정이 표시됩니다. 원하는 단계를 펼쳐 세부 정보를 확인하세요.

    ![워크플로가 실행한 단계의 스크린샷.](../../../github-actions/img/help/repository/actions-quickstart-logs.png.webp)

    예를 들어 리포지토리에 있는 파일 목록을 볼 수 있습니다.

    ![로그 출력이 보이도록 펼친 "List files in the repository" 단계의 스크린샷. 단계의 출력이 주황색 윤곽선으로 강조되어 있습니다.](../../../github-actions/img/help/repository/actions-quickstart-log-detail.png.webp)

방금 추가한 예제 워크플로는 브랜치에 코드가 푸시될 때마다 트리거되며, GitHub Actions가 리포지토리의 내용으로 어떻게 작업할 수 있는지 보여 줍니다. 자세한 튜토리얼은 [GitHub Actions 이해하기](understand-github-actions.md)를 참고하세요.

## 다음 단계

GitHub Actions는 애플리케이션 개발 과정의 거의 모든 측면을 자동화하는 데 도움이 됩니다. 시작할 준비가 되었나요? GitHub Actions로 다음 단계를 밟는 데 유용한 자료는 다음과 같습니다.

- GitHub Actions 워크플로를 만들려면 [워크플로 템플릿 사용하기](../how-tos/write-workflows/use-workflow-templates.md)를 참고하세요.
- 지속적 통합(CI) 워크플로는 [코드 빌드와 테스트](../tutorials/build-and-test-code/index.md)를 참고하세요.
- 패키지 빌드와 게시는 [패키지 게시하기](../tutorials/publish-packages/index.md)를 참고하세요.
- 프로젝트 배포는 [서드파티 플랫폼에 배포하기](../how-tos/deploy/deploy-to-third-party-platforms/index.md)를 참고하세요.
- GitHub에서 작업과 프로세스를 자동화하려면 [GitHub Actions로 업무 관리하기](../tutorials/manage-your-work/index.md)를 참고하세요.
- GitHub Actions의 더 복잡한 기능을 보여 주는 예제는 [워크플로가 할 일 선택하기](../how-tos/write-workflows/choose-what-workflows-do/index.md)를 참고하세요. 이 상세 예제에서는 러너에서 코드를 테스트하고, GitHub CLI에 접근하고, 동시성과 테스트 매트릭스 같은 고급 기능을 사용하는 방법을 설명합니다.
- GitHub Actions로 워크플로를 자동화하고 개발을 가속하는 능력을 인증받으려면 GitHub Certifications에서 GitHub Actions 자격증을 취득하세요. 자세한 내용은 [GitHub 자격증 소개](https://docs.github.com/en/get-started/showcase-your-expertise-with-github-certifications/about-github-certifications)를 참고하세요.
