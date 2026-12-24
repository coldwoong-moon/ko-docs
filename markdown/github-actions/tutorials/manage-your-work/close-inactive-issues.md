<!-- 원문: https://docs.github.com/en/actions/tutorials/manage-your-work/close-inactive-issues | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 비활성 이슈 닫기

GitHub Actions를 사용해 일정 기간 동안 비활성 상태인 이슈에 댓글을 달거나 이슈를 닫을 수 있습니다.

## 소개

이 튜토리얼에서는 [`actions/stale` 액션](https://github.com/marketplace/actions/close-stale-issues)을 사용해 일정 기간 동안 비활성 상태인 이슈에 댓글을 달고 이슈를 닫는 방법을 보여 줍니다. 예를 들어 이슈가 30일 동안 비활성 상태이면 댓글을 달아 참여자가 조치를 취하도록 유도할 수 있습니다. 그런 다음 14일이 지나도 추가 활동이 없으면 이슈를 닫을 수 있습니다.

이 튜토리얼에서는 먼저 [`actions/stale` 액션](https://github.com/marketplace/actions/close-stale-issues)을 사용하는 워크플로 파일을 만듭니다. 그런 다음 필요에 맞게 워크플로를 사용자 지정합니다.

## 워크플로 만들기

1. 이 프로젝트 관리 워크플로를 적용할 리포지토리를 선택합니다. 쓰기 권한이 있는 기존 리포지토리를 사용하거나 새 리포지토리를 만들 수 있습니다. 리포지토리를 만드는 방법에 대한 자세한 내용은 [새 리포지토리 만들기](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository)를 참고하세요.
1. 리포지토리에 `.github/workflows/YOUR_WORKFLOW.yml`이라는 파일을 만들고 `YOUR_WORKFLOW`를 원하는 이름으로 바꿉니다. 이것이 워크플로 파일입니다. GitHub에서 새 파일을 만드는 방법에 대한 자세한 내용은 [새 파일 만들기](https://docs.github.com/en/repositories/working-with-files/managing-files/creating-new-files)를 참고하세요.
1. 다음 YAML 내용을 워크플로 파일에 복사합니다.

    ```yaml
    name: Close inactive issues
    on:
      schedule:
        - cron: "30 1 * * *"

    jobs:
      close-issues:
        runs-on: ubuntu-latest
        permissions:
          issues: write
          pull-requests: write
        steps:
          - uses: actions/stale@v10
            with:
              days-before-issue-stale: 30
              days-before-issue-close: 14
              stale-issue-label: "stale"
              stale-issue-message: "This issue is stale because it has been open for 30 days with no activity."
              close-issue-message: "This issue was closed because it has been inactive for 14 days since being marked as stale."
              days-before-pr-stale: -1
              days-before-pr-close: -1
              repo-token: ${{ secrets.GITHUB_TOKEN }}
    ```

1. 워크플로 파일의 매개변수를 사용자 지정합니다.

    - `on.schedule`의 값을 변경해 이 워크플로를 실행할 시점을 지정합니다. 위의 예에서 워크플로는 매일 1:30 UTC에 실행됩니다. 예약된 워크플로에 대한 자세한 내용은 [워크플로를 트리거하는 이벤트](../../reference/workflows-and-actions/events-that-trigger-workflows.md#schedule)를 참고하세요.
    - `days-before-issue-stale`의 값을 `actions/stale` 액션이 이슈에 레이블을 지정하기 전까지 활동이 없는 일수로 변경합니다. 이 액션이 이슈에 레이블을 지정하지 않게 하려면 이 값을 `-1`로 설정합니다.
    - `days-before-issue-close`의 값을 `actions/stale` 액션이 이슈를 닫기 전까지 활동이 없는 일수로 변경합니다. 이 액션이 이슈를 닫지 않게 하려면 이 값을 `-1`로 설정합니다.
    - `stale-issue-label`의 값을 `days-before-issue-stale`에 지정된 기간 동안 비활성 상태인 이슈에 적용할 레이블로 변경합니다.
    - `stale-issue-message`의 값을 `actions/stale` 액션이 레이블을 지정한 이슈에 추가할 댓글로 변경합니다.
    - `close-issue-message`의 값을 `actions/stale` 액션이 닫은 이슈에 추가할 댓글로 변경합니다.

1. 워크플로 파일을 리포지토리의 기본 브랜치에 커밋합니다. 자세한 내용은 [새 파일 만들기](https://docs.github.com/en/repositories/working-with-files/managing-files/creating-new-files)를 참고하세요.

## 예상 결과

`schedule` 매개변수(예: 매일 1:30 UTC)에 따라 워크플로는 지정된 기간 동안 비활성 상태인 이슈를 찾아 지정된 댓글과 레이블을 추가합니다. 또한 지정된 기간 동안 추가 활동이 없으면 이전에 레이블이 지정된 이슈를 닫습니다.

!!! note "Note"

    `schedule` 이벤트는 GitHub Actions 워크플로 실행의 부하가 높은 기간에 지연될 수 있습니다. 부하가 높은 시간에는 매시 정각이 포함됩니다. 부하가 충분히 높으면 대기 중인 일부 작업이 삭제될 수 있습니다. 지연 가능성을 줄이려면 워크플로가 매시 다른 시간에 실행되도록 예약하세요.

워크플로 실행 기록을 보면 이 워크플로가 주기적으로 실행되는 것을 확인할 수 있습니다. 자세한 내용은 [워크플로 실행 기록 보기](../../how-tos/monitor-workflows/view-workflow-run-history.md)를 참고하세요.

이 워크플로는 속도 제한을 초과하지 않도록 한 번에 30개의 이슈에만 레이블을 지정하거나 이슈를 닫습니다. `operations-per-run` 설정으로 이를 구성할 수 있습니다. 자세한 내용은 [`actions/stale` 액션 문서](https://github.com/marketplace/actions/close-stale-issues)를 참고하세요.

## 다음 단계

- 비활성 풀 리퀘스트 닫기, 특정 레이블이나 마일스톤이 있는 이슈 무시하기, 특정 레이블이 있는 이슈만 확인하기 등 `actions/stale` 액션으로 할 수 있는 추가 작업에 대해 자세히 알아보려면 [`actions/stale` 액션 문서](https://github.com/marketplace/actions/close-stale-issues)를 참고하세요.
- 이 액션을 사용하는 워크플로의 예는 [GitHub에서 검색](https://github.com/search?q=%22uses%3A+actions%2Fstale%22&type=code)하세요.
