<!-- 원문: https://docs.github.com/en/actions/tutorials/manage-your-work/add-comments-with-labels | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 레이블이 추가될 때 이슈에 댓글 달기

GitHub Actions를 사용해 특정 레이블이 적용될 때 이슈에 자동으로 댓글을 달 수 있습니다.

## 소개

이 튜토리얼에서는 특정 레이블이 적용될 때 GitHub CLI를 사용해 이슈에 댓글을 다는 방법을 보여 줍니다. 예를 들어 이슈에 `help wanted` 레이블이 추가되면 기여자가 이슈를 작업하도록 독려하는 댓글을 추가할 수 있습니다. GitHub CLI에 대한 자세한 내용은 [워크플로에서 GitHub CLI 사용하기](../../how-tos/write-workflows/choose-what-workflows-do/use-github-cli.md)를 참고하세요.

이 튜토리얼에서는 먼저 `gh issue comment` 명령을 사용해 이슈에 댓글을 다는 워크플로 파일을 만듭니다. 그런 다음 필요에 맞게 워크플로를 사용자 지정합니다.

## 워크플로 만들기

1. 이 프로젝트 관리 워크플로를 적용할 리포지토리를 선택합니다. 쓰기 권한이 있는 기존 리포지토리를 사용하거나 새 리포지토리를 만들 수 있습니다. 리포지토리를 만드는 방법에 대한 자세한 내용은 [새 리포지토리 만들기](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository)를 참고하세요.
1. 리포지토리에 `.github/workflows/YOUR_WORKFLOW.yml`이라는 파일을 만들고 `YOUR_WORKFLOW`를 원하는 이름으로 바꿉니다. 이것이 워크플로 파일입니다. GitHub에서 새 파일을 만드는 방법에 대한 자세한 내용은 [새 파일 만들기](https://docs.github.com/en/repositories/working-with-files/managing-files/creating-new-files)를 참고하세요.
1. 다음 YAML 내용을 워크플로 파일에 복사합니다.

    ```yaml
    name: Add comment
    on:
      issues:
        types:
          - labeled
    jobs:
      add-comment:
        if: github.event.label.name == 'help wanted'
        runs-on: ubuntu-latest
        permissions:
          issues: write
        steps:
          - name: Add comment
            run: gh issue comment "$NUMBER" --body "$BODY"
            env:
              GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}
              GH_REPO: ${{ github.repository }}
              NUMBER: ${{ github.event.issue.number }}
              BODY: >
                This issue is available for anyone to work on.
                **Make sure to reference this issue in your pull request.**
                :sparkles: Thank you for your contribution! :sparkles:
    ```

1. 워크플로 파일의 매개변수를 사용자 지정합니다.

    - `if: github.event.label.name == 'help wanted'`에서 `help wanted`를 조치를 취하려는 레이블로 바꿉니다. 둘 이상의 레이블에 대해 조치를 취하려면 조건을 `||`로 구분합니다. 예를 들어 `if: github.event.label.name == 'bug' || github.event.label.name == 'fix me'`는 이슈에 `bug` 또는 `fix me` 레이블이 추가될 때마다 댓글을 답니다.
    - `BODY`의 값을 추가하려는 댓글로 변경합니다. GitHub Flavored Markdown이 지원됩니다. 마크다운에 대한 자세한 내용은 [기본 작성 및 서식 구문](https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax)을 참고하세요.

1. 워크플로 파일을 리포지토리의 기본 브랜치에 커밋합니다. 자세한 내용은 [새 파일 만들기](https://docs.github.com/en/repositories/working-with-files/managing-files/creating-new-files)를 참고하세요.

## 워크플로 테스트하기

리포지토리의 이슈에 레이블이 지정될 때마다 이 워크플로가 실행됩니다. 추가된 레이블이 워크플로 파일에 지정한 레이블 중 하나이면 `gh issue comment` 명령이 지정한 댓글을 이슈에 추가합니다.

지정한 레이블을 이슈에 적용해 워크플로를 테스트하세요.

1. 리포지토리에서 이슈를 엽니다. 자세한 내용은 [이슈 만들기](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/creating-an-issue)를 참고하세요.
1. 워크플로 파일에 지정한 레이블을 이슈에 지정합니다. 자세한 내용은 [레이블 관리하기](https://docs.github.com/en/issues/using-labels-and-milestones-to-track-work/managing-labels#applying-a-label)를 참고하세요.
1. 이슈에 레이블을 지정해 트리거된 워크플로 실행을 보려면 워크플로 실행 기록을 봅니다. 자세한 내용은 [워크플로 실행 기록 보기](../../how-tos/monitor-workflows/view-workflow-run-history.md)를 참고하세요.
1. 워크플로가 완료되면 레이블을 지정한 이슈에 댓글이 추가되어 있어야 합니다.

## 다음 단계

- 기존 댓글 편집 등 GitHub CLI로 할 수 있는 추가 작업에 대해 자세히 알아보려면 [GitHub CLI 매뉴얼](https://cli.github.com/manual/)을 방문하세요.
