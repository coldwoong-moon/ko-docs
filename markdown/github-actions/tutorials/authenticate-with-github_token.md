<!-- 원문: https://docs.github.com/en/actions/tutorials/authenticate-with-github_token | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 워크플로에서 GITHUB_TOKEN으로 인증하기

`GITHUB_TOKEN`을 사용해 GitHub Actions를 대신하여 인증하는 방법을 알아보세요.

이 튜토리얼에서는 GitHub Actions 워크플로에서 인증에 `GITHUB_TOKEN`을 사용하는 방법을 안내합니다. 액션에 토큰을 전달하고, API 요청을 하고, 안전한 자동화를 위해 권한을 구성하는 예도 포함됩니다.

레퍼런스 정보는 [GitHub Actions 워크플로 구문](../reference/workflows-and-actions/workflow-syntax.md#permissions)을 참고하세요.

## 워크플로에서 `GITHUB_TOKEN` 사용하기

시크릿을 참조하는 표준 구문인 `${{ secrets.GITHUB_TOKEN }}`을 사용해 `GITHUB_TOKEN`을 사용할 수 있습니다. `GITHUB_TOKEN`을 사용하는 예로는 토큰을 액션에 입력으로 전달하거나 토큰을 사용해 인증된 GitHub API 요청을 하는 것이 있습니다.

!!! important "Important"

    워크플로가 `GITHUB_TOKEN`을 액션에 명시적으로 전달하지 않더라도 액션은 `github.token` 컨텍스트를 통해 `GITHUB_TOKEN`에 접근할 수 있습니다. 바람직한 보안 관행으로, `GITHUB_TOKEN`에 부여되는 권한을 제한해 액션이 필요한 최소한의 접근 권한만 갖도록 항상 확인해야 합니다. 자세한 내용은 [GitHub Actions 워크플로 구문](../reference/workflows-and-actions/workflow-syntax.md#permissions)을 참고하세요.

### 예 1: `GITHUB_TOKEN`을 입력으로 전달하기

이 예제 워크플로는 `GH_TOKEN` 입력 매개변수의 값으로 `GITHUB_TOKEN`이 필요한 [GitHub CLI](../how-tos/write-workflows/choose-what-workflows-do/use-github-cli.md)를 사용합니다.

```yaml
name: Open new issue
on: workflow_dispatch

jobs:
  open-issue:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      issues: write
    steps:
      - run: |
          gh issue --repo ${{ github.repository }} \
            create --title "Issue title" --body "Issue body"
        env:
          GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

### 예 2: REST API 호출하기

`GITHUB_TOKEN`을 사용해 인증된 API 호출을 할 수 있습니다. 이 예제 워크플로는 GitHub REST API를 사용해 이슈를 만듭니다.

```yaml
name: Create issue on commit

on: [ push ]

jobs:
  create_issue:
    runs-on: ubuntu-latest
    permissions:
      issues: write
    steps:
      - name: Create issue using REST API
        run: |
          curl --request POST \
          --url https://api.github.com/repos/${{ github.repository }}/issues \
          --header 'authorization: Bearer ${{ secrets.GITHUB_TOKEN }}' \
          --header 'content-type: application/json' \
          --data '{
            "title": "Automated issue for commit: ${{ github.sha }}",
            "body": "This issue was automatically created by the GitHub Action workflow **${{ github.workflow }}**. \n\n The commit hash was: _${{ github.sha }}_."
            }' \
          --fail
```

## `GITHUB_TOKEN`의 권한 수정하기

워크플로 파일에서 `permissions` 키를 사용해 전체 워크플로 또는 개별 작업에 대한 `GITHUB_TOKEN`의 권한을 수정하세요. 이를 통해 워크플로나 작업에 필요한 최소 권한을 구성할 수 있습니다. 바람직한 보안 관행으로, `GITHUB_TOKEN`에는 필요한 최소한의 접근 권한을 부여해야 합니다.

사용할 수 있는 권한 목록과 매개변수화된 이름을 보려면 [GitHub Actions 워크플로 구문](../reference/workflows-and-actions/workflow-syntax.md#permissions)을 참고하세요.

이 문서 앞부분의 두 워크플로 예는 작업 수준에서 사용되는 `permissions` 키를 보여 줍니다.

## 추가 권한 부여하기

`GITHUB_TOKEN`에서 사용할 수 없는 권한이 필요한 경우 GitHub App을 만들고 워크플로 내에서 설치 액세스 토큰을 생성하세요. 자세한 내용은 [GitHub Actions 워크플로에서 GitHub App으로 인증된 API 요청 보내기](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/making-authenticated-api-requests-with-a-github-app-in-a-github-actions-workflow)를 참고하세요. 또는 개인용 액세스 토큰을 만들어 리포지토리에 시크릿으로 저장하고 `${{ secrets.SECRET_NAME }}` 구문으로 워크플로에서 토큰을 사용할 수 있습니다. 자세한 내용은 [개인용 액세스 토큰 관리하기](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens)와 [GitHub Actions에서 시크릿 사용하기](../how-tos/write-workflows/choose-what-workflows-do/use-secrets.md)를 참고하세요.

## 다음 단계

- [GITHUB_TOKEN](../concepts/security/github_token.md)
- [GitHub Actions 워크플로 구문](../reference/workflows-and-actions/workflow-syntax.md#permissions)
