<!-- 원문: https://docs.github.com/en/actions/tutorials/manage-your-work/add-labels-to-issues | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 이슈에 레이블 추가하기

GitHub Actions를 사용해 이슈에 레이블을 자동으로 지정할 수 있습니다.

## 소개

이 튜토리얼에서는 워크플로에서 GitHub CLI를 사용해 새로 열리거나 다시 열린 이슈에 레이블을 지정하는 방법을 보여 줍니다. 예를 들어 이슈가 열리거나 다시 열릴 때마다 `triage` 레이블을 추가할 수 있습니다. 그런 다음 `triage` 레이블이 있는 이슈를 필터링해 분류해야 하는 모든 이슈를 볼 수 있습니다.

GitHub CLI를 사용하면 워크플로에서 GitHub API를 쉽게 사용할 수 있습니다.

이 튜토리얼에서는 먼저 GitHub CLI를 사용하는 워크플로 파일을 만듭니다. 그런 다음 필요에 맞게 워크플로를 사용자 지정합니다.

## 워크플로 만들기

1. 이 프로젝트 관리 워크플로를 적용할 리포지토리를 선택합니다. 쓰기 권한이 있는 기존 리포지토리를 사용하거나 새 리포지토리를 만들 수 있습니다. 리포지토리를 만드는 방법에 대한 자세한 내용은 [새 리포지토리 만들기](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository)를 참고하세요.
1. 리포지토리에 `.github/workflows/YOUR_WORKFLOW.yml`이라는 파일을 만들고 `YOUR_WORKFLOW`를 원하는 이름으로 바꿉니다. 이것이 워크플로 파일입니다. GitHub에서 새 파일을 만드는 방법에 대한 자세한 내용은 [새 파일 만들기](https://docs.github.com/en/repositories/working-with-files/managing-files/creating-new-files)를 참고하세요.
1. 다음 YAML 내용을 워크플로 파일에 복사합니다.

    ```yaml
    name: Label issues
    on:
      issues:
        types:
          - reopened
          - opened
    jobs:
      label_issues:
        runs-on: ubuntu-latest
        permissions:
          issues: write
        steps:
          - run: gh issue edit "$NUMBER" --add-label "$LABELS"
            env:
              GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}
              GH_REPO: ${{ github.repository }}
              NUMBER: ${{ github.event.issue.number }}
              LABELS: triage
    ```

1. 워크플로 파일의 `env` 값을 사용자 지정합니다.

    - `GH_TOKEN`, `GH_REPO`, `NUMBER` 값은 `github`와 `secrets` 컨텍스트를 사용해 자동으로 설정됩니다. 이 값은 변경할 필요가 없습니다.
    - `LABELS`의 값을 이슈에 추가하려는 레이블 목록으로 변경합니다. 레이블은 리포지토리에 있어야 합니다. 여러 레이블은 쉼표로 구분합니다. 예를 들면 `help wanted,good first issue`입니다. 레이블에 대한 자세한 내용은 [레이블 관리하기](https://docs.github.com/en/issues/using-labels-and-milestones-to-track-work/managing-labels)를 참고하세요.

1. 워크플로 파일을 리포지토리의 기본 브랜치에 커밋합니다. 자세한 내용은 [새 파일 만들기](https://docs.github.com/en/repositories/working-with-files/managing-files/creating-new-files)를 참고하세요.

## 워크플로 테스트하기

리포지토리의 이슈가 열리거나 다시 열릴 때마다 이 워크플로는 지정한 레이블을 이슈에 추가합니다.

리포지토리에 이슈를 만들어 워크플로를 테스트하세요.

1. 리포지토리에 이슈를 만듭니다. 자세한 내용은 [이슈 만들기](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/creating-an-issue)를 참고하세요.
1. 이슈를 만들어 트리거된 워크플로 실행을 보려면 워크플로 실행 기록을 봅니다. 자세한 내용은 [워크플로 실행 기록 보기](../../how-tos/monitor-workflows/view-workflow-run-history.md)를 참고하세요.
1. 워크플로가 완료되면 만든 이슈에 지정한 레이블이 추가되어 있어야 합니다.

## 다음 단계

- GitHub CLI로 할 수 있는 추가 작업에 대해 자세히 알아보려면 [GitHub CLI 매뉴얼](https://cli.github.com/manual/)을 참고하세요.
- 워크플로를 트리거할 수 있는 다양한 이벤트에 대해 자세히 알아보려면 [워크플로를 트리거하는 이벤트](../../reference/workflows-and-actions/events-that-trigger-workflows.md#issues)를 참고하세요.
- `gh issue edit`를 사용하는 워크플로의 예는 [GitHub에서 검색](https://github.com/search?q=path%3A.github%2Fworkflows+gh+issue+edit&type=code)하세요.
