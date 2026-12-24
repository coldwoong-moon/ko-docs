<!-- 원문: https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-github-cli | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 워크플로에서 GitHub CLI 사용하기

GitHub Actions 워크플로에서 GitHub CLI로 스크립트를 작성할 수 있습니다.

!!! note "Note"

    GitHub CLI에 대해 더 알아보려면 [GitHub CLI 소개](https://docs.github.com/en/github-cli/github-cli/about-github-cli)를 참고하세요.

GitHub CLI는 모든 GitHub 호스팅 러너에 미리 설치되어 있습니다. GitHub CLI를 사용하는 각 단계에서는 `GH_TOKEN`이라는 환경 변수를 필요한 범위(scope)가 있는 토큰으로 설정해야 합니다.

모든 GitHub CLI 명령을 실행할 수 있습니다. 예를 들어 이 워크플로는 `gh issue comment` 하위 명령을 사용해 이슈가 열릴 때 댓글을 추가합니다.

```yaml
name: Comment when opened
on:
  issues:
    types:
      - opened
jobs:
  comment:
    runs-on: ubuntu-latest
    steps:
      - run: gh issue comment $ISSUE --body "Thank you for opening this issue!"
        env:
          GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          ISSUE: ${{ github.event.issue.html_url }}
```

GitHub CLI로 API 호출을 실행할 수도 있습니다. 예를 들어 이 워크플로는 먼저 `gh api` 하위 명령을 사용해 GraphQL API를 쿼리하고 결과를 파싱합니다. 그런 다음 이후 단계에서 접근할 수 있는 환경 변수에 결과를 저장합니다. 두 번째 단계에서는 `gh issue create` 하위 명령을 사용해 첫 번째 단계의 정보가 담긴 이슈를 만듭니다.

```yaml
name: Report remaining open issues
on:
  schedule:
    # Daily at 8:20 UTC
    - cron: '20 8 * * *'
jobs:
  track_pr:
    runs-on: ubuntu-latest
    steps:
      - run: |
          numOpenIssues="$(gh api graphql -F owner=$OWNER -F name=$REPO -f query='
            query($name: String!, $owner: String!) {
              repository(owner: $owner, name: $name) {
                issues(states:OPEN){
                  totalCount
                }
              }
            }
          ' --jq '.data.repository.issues.totalCount')"

          echo 'NUM_OPEN_ISSUES='$numOpenIssues >> $GITHUB_ENV
        env:
          GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          OWNER: ${{ github.repository_owner }}
          REPO: ${{ github.event.repository.name }}
      - run: |
          gh issue create --title "Issue report" --body "$NUM_OPEN_ISSUES issues remaining" --repo $GITHUB_REPOSITORY
        env:
          GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```
