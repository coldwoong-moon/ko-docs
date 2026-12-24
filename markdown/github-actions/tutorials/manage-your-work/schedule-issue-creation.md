<!-- 원문: https://docs.github.com/en/actions/tutorials/manage-your-work/schedule-issue-creation | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 이슈 생성 예약하기

GitHub Actions를 사용해 일일 회의나 분기별 검토 같은 용도로 정기적으로 이슈를 만들 수 있습니다.

## 소개

이 튜토리얼에서는 GitHub CLI를 사용해 정기적으로 이슈를 만드는 방법을 보여 줍니다. 예를 들어 매주 이슈를 만들어 팀 회의의 안건으로 사용할 수 있습니다. GitHub CLI에 대한 자세한 내용은 [워크플로에서 GitHub CLI 사용하기](../../how-tos/write-workflows/choose-what-workflows-do/use-github-cli.md)를 참고하세요.

이 튜토리얼에서는 먼저 GitHub CLI를 사용하는 워크플로 파일을 만듭니다. 그런 다음 필요에 맞게 워크플로를 사용자 지정합니다.

## 워크플로 만들기

1. 이 프로젝트 관리 워크플로를 적용할 리포지토리를 선택합니다. 쓰기 권한이 있는 기존 리포지토리를 사용하거나 새 리포지토리를 만들 수 있습니다. 리포지토리를 만드는 방법에 대한 자세한 내용은 [새 리포지토리 만들기](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository)를 참고하세요.
1. 리포지토리에 `.github/workflows/YOUR_WORKFLOW.yml`이라는 파일을 만들고 `YOUR_WORKFLOW`를 원하는 이름으로 바꿉니다. 이것이 워크플로 파일입니다. GitHub에서 새 파일을 만드는 방법에 대한 자세한 내용은 [새 파일 만들기](https://docs.github.com/en/repositories/working-with-files/managing-files/creating-new-files)를 참고하세요.
1. 다음 YAML 내용을 워크플로 파일에 복사합니다.

    ```yaml
    name: Weekly Team Sync
    on:
      schedule:
        - cron: 20 07 * * 1

    jobs:
      create_issue:
        name: Create team sync issue
        runs-on: ubuntu-latest
        permissions:
          issues: write
        steps:
          - name: Create team sync issue
            run: |
              if [[ $CLOSE_PREVIOUS == true ]]; then
                previous_issue_number=$(gh issue list \
                  --label "$LABELS" \
                  --json number \
                  --jq '.[0].number')
                if [[ -n $previous_issue_number ]]; then
                  gh issue close "$previous_issue_number"
                  gh issue unpin "$previous_issue_number"
                fi
              fi
              new_issue_url=$(gh issue create \
                --title "$TITLE" \
                --assignee "$ASSIGNEES" \
                --label "$LABELS" \
                --body "$BODY")
              if [[ $PINNED == true ]]; then
                gh issue pin "$new_issue_url"
              fi
            env:
              GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}
              GH_REPO: ${{ github.repository }}
              TITLE: Team sync
              ASSIGNEES: monalisa,doctocat,hubot
              LABELS: weekly sync,docs-team
              BODY: |
                ### Agenda

                - [ ] Start the recording
                - [ ] Check-ins
                - [ ] Discussion points
                - [ ] Post the recording

                ### Discussion Points
                Add things to discuss below

                - [Work this week](https://github.com/orgs/github/projects/3)
              PINNED: false
              CLOSE_PREVIOUS: false
    ```

1. 워크플로 파일의 매개변수를 사용자 지정합니다.

    - `on.schedule`의 값을 변경해 이 워크플로를 실행할 시점을 지정합니다. 위의 예에서 워크플로는 매주 월요일 7:20 UTC에 실행됩니다. 예약된 워크플로에 대한 자세한 내용은 [워크플로를 트리거하는 이벤트](../../reference/workflows-and-actions/events-that-trigger-workflows.md#schedule)를 참고하세요.
    - `ASSIGNEES`의 값을 이슈에 할당하려는 GitHub 사용자 이름 목록으로 변경합니다.
    - `LABELS`의 값을 이슈에 적용하려는 레이블 목록으로 변경합니다.
    - `TITLE`의 값을 이슈에 지정하려는 제목으로 변경합니다.
    - `BODY`의 값을 이슈 본문에 넣으려는 텍스트로 변경합니다. `|` 문자를 사용하면 이 매개변수에 여러 줄 값을 사용할 수 있습니다.
    - 이 이슈를 리포지토리에 고정하려면 `PINNED`를 `true`로 설정합니다. 고정된 이슈에 대한 자세한 내용은 [리포지토리에 이슈 고정하기](https://docs.github.com/en/issues/tracking-your-work-with-issues/administering-issues/pinning-an-issue-to-your-repository)를 참고하세요.
    - 새 이슈가 만들어질 때마다 이 워크플로가 생성한 이전 이슈를 닫으려면 `CLOSE_PREVIOUS`를 `true`로 설정합니다. 워크플로는 `labels` 필드에 정의된 레이블이 있는 가장 최근 이슈를 닫습니다. 잘못된 이슈를 닫지 않으려면 고유한 레이블이나 레이블 조합을 사용합니다.

1. 워크플로 파일을 리포지토리의 기본 브랜치에 커밋합니다. 자세한 내용은 [새 파일 만들기](https://docs.github.com/en/repositories/working-with-files/managing-files/creating-new-files)를 참고하세요.

## 예상 결과

`schedule` 매개변수(예: 매주 월요일 7:20 UTC)에 따라 워크플로는 지정한 담당자, 레이블, 제목, 본문으로 새 이슈를 만듭니다. `PINNED`를 `true`로 설정하면 워크플로가 이슈를 리포지토리에 고정합니다. `CLOSE_PREVIOUS`를 true로 설정하면 워크플로가 일치하는 레이블이 있는 가장 최근 이슈를 닫습니다.

!!! note "Note"

    `schedule` 이벤트는 GitHub Actions 워크플로 실행의 부하가 높은 기간에 지연될 수 있습니다. 부하가 높은 시간에는 매시 정각이 포함됩니다. 부하가 충분히 높으면 대기 중인 일부 작업이 삭제될 수 있습니다. 지연 가능성을 줄이려면 워크플로가 매시 다른 시간에 실행되도록 예약하세요.

워크플로 실행 기록을 보면 이 워크플로가 주기적으로 실행되는 것을 확인할 수 있습니다. 자세한 내용은 [워크플로 실행 기록 보기](../../how-tos/monitor-workflows/view-workflow-run-history.md)를 참고하세요.

## 다음 단계

- 이슈 템플릿 사용 등 GitHub CLI로 할 수 있는 추가 작업에 대해 자세히 알아보려면 [`gh issue create` 문서](https://cli.github.com/manual/gh_issue_create)를 참고하세요.
- 예약된 이슈와 관련된 액션은 [GitHub Marketplace에서 검색](https://github.com/marketplace?category=&type=actions&verification=&query=schedule+issue)하세요.
