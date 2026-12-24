<!-- 원문: https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 워크플로 트리거하기

GitHub Actions 워크플로를 자동으로 트리거하는 방법

## 사전 요구 사항

워크플로와 워크플로 트리거에 대해 더 알아보려면 [워크플로](../../../concepts/workflows-and-actions/workflows.md)를 참고하세요.

## 워크플로에서 워크플로 트리거하기

리포지토리의 `GITHUB_TOKEN`으로 작업을 수행할 때 `GITHUB_TOKEN`이 트리거한 이벤트는 새 워크플로 실행을 만들지 않습니다. 단, 다음은 예외입니다.

- `workflow_dispatch`와 `repository_dispatch` 이벤트는 항상 워크플로 실행을 만듭니다.
- 활동 유형이 `opened`, `synchronize`, `reopened`인 `pull_request` 이벤트: `GITHUB_TOKEN`을 사용하는 워크플로가 풀 리퀘스트를 만들거나 업데이트하면, 그 결과로 발생한 `pull_request` 이벤트는 **승인 필요(approval-required)** 상태의 워크플로 실행을 만듭니다. 풀 리퀘스트의 병합 상자에 배너가 표시되며, 리포지토리에 쓰기 권한이 있는 사용자가 **Approve workflows to run**을 선택해 실행을 시작할 수 있습니다. 다른 `pull_request` 활동 유형(예: `labeled`, `edited`, `closed`)은 워크플로 실행을 만들지 않습니다. 이렇게 하면 재귀적인 워크플로 실행을 막으면서도, 자동화로 만든 풀 리퀘스트에서 CI 워크플로를 실행할 수 있습니다. 워크플로 실행 승인에 대한 자세한 내용은 [포크에서 온 워크플로 실행 승인하기](../../manage-workflow-runs/approve-runs-from-forks.md)를 참고하세요.

다른 모든 이벤트에서는 이 동작 덕분에 재귀적인 워크플로 실행이 실수로 만들어지지 않습니다. 예를 들어 워크플로 실행이 리포지토리의 `GITHUB_TOKEN`으로 코드를 푸시하면, `push` 이벤트가 발생할 때 실행되도록 구성된 워크플로가 리포지토리에 있더라도 새 워크플로는 실행되지 않습니다. 자세한 내용은 [워크플로에서 GITHUB_TOKEN으로 인증하기](../../../tutorials/authenticate-with-github_token.md)를 참고하세요.

워크플로 실행 안에서 워크플로를 트리거하고 싶다면, `GITHUB_TOKEN` 대신 GitHub App 설치 액세스 토큰이나 개인용 액세스 토큰을 사용해 토큰이 필요한 이벤트를 트리거할 수 있습니다. 이러한 대안을 사용하면 자동화로 풀 리퀘스트를 만들거나 업데이트할 때 `pull_request` 워크플로도 (위에서 설명한 승인 요청 없이) 자동으로 실행됩니다.

GitHub App을 사용한다면 GitHub App을 만들고 앱 ID와 개인 키를 시크릿으로 저장해야 합니다. 자세한 내용은 [GitHub Actions 워크플로에서 GitHub App으로 인증된 API 요청 보내기](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/making-authenticated-api-requests-with-a-github-app-in-a-github-actions-workflow)를 참고하세요. 개인용 액세스 토큰을 사용한다면 개인용 액세스 토큰을 만들어 시크릿으로 저장해야 합니다. 개인용 액세스 토큰을 만드는 방법에 대한 자세한 내용은 [개인용 액세스 토큰 관리하기](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens)를 참고하세요. 시크릿을 저장하는 방법에 대한 자세한 내용은 [GitHub Actions에서 시크릿 사용하기](../choose-what-workflows-do/use-secrets.md)를 참고하세요.

GitHub Actions 사용 비용을 최소화하려면 재귀적이거나 의도하지 않은 워크플로 실행을 만들지 않도록 하세요.

예를 들어 다음 워크플로는 개인용 액세스 토큰(`MY_TOKEN`이라는 시크릿으로 저장)을 사용해 GitHub CLI로 이슈에 레이블을 추가합니다. 이 단계가 수행되면 레이블이 추가될 때 실행되는 모든 워크플로가 실행됩니다.

```yaml
on:
  issues:
    types:
      - opened

jobs:
  label_issue:
    runs-on: ubuntu-latest
    steps:
      - env:
          GH_TOKEN: ${{ secrets.MY_TOKEN }}
          ISSUE_URL: ${{ github.event.issue.html_url }}
        run: |
          gh issue edit $ISSUE_URL --add-label "triage"
```

반대로 다음 워크플로는 `GITHUB_TOKEN`을 사용해 이슈에 레이블을 추가합니다. 레이블이 추가될 때 실행되는 워크플로를 트리거하지 않습니다.

```yaml
on:
  issues:
    types:
      - opened

jobs:
  label_issue:
    runs-on: ubuntu-latest
    steps:
      - env:
          GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          ISSUE_URL: ${{ github.event.issue.html_url }}
        run: |
          gh issue edit $ISSUE_URL --add-label "triage"
```

## 이벤트로 워크플로 트리거하기

`on` 키를 사용해 워크플로를 트리거하는 이벤트를 지정합니다. 사용할 수 있는 이벤트에 대한 자세한 내용은 [워크플로를 트리거하는 이벤트](../../../reference/workflows-and-actions/events-that-trigger-workflows.md)를 참고하세요.

### 단일 이벤트 사용하기

예를 들어 `on` 값이 다음과 같은 워크플로는 워크플로의 리포지토리에 있는 어떤 브랜치에든 푸시하면 실행됩니다.

```yaml
on: push
```

### 여러 이벤트 사용하기

단일 이벤트나 여러 이벤트를 지정할 수 있습니다. 예를 들어 `on` 값이 다음과 같은 워크플로는 리포지토리의 어떤 브랜치에든 푸시하거나 누군가 리포지토리를 포크하면 실행됩니다.

```yaml
on: [push, fork]
```

여러 이벤트를 지정하면 그중 하나만 발생해도 워크플로가 트리거됩니다. 워크플로를 트리거하는 이벤트 여러 개가 동시에 발생하면 워크플로 실행도 여러 번 트리거됩니다.

### 여러 이벤트에 활동 유형과 필터 사용하기

활동 유형과 필터를 사용해 워크플로가 실행되는 시점을 더 세밀하게 제어할 수 있습니다. 자세한 내용은 [이벤트 활동 유형 사용하기](#using-event-activity-types)와 [필터 사용하기](#using-filters)를 참고하세요. 이벤트에 활동 유형이나 필터를 지정하고 워크플로가 여러 이벤트로 트리거된다면 각 이벤트를 따로 구성해야 합니다. 구성이 없는 이벤트를 포함해 모든 이벤트에 콜론(`:`)을 붙여야 합니다.

예를 들어 `on` 값이 다음과 같은 워크플로는 다음 경우에 실행됩니다.

- 레이블이 만들어질 때
- 리포지토리의 `main` 브랜치에 푸시할 때
- GitHub Pages가 활성화된 브랜치에 푸시할 때

```yaml
on:
  label:
    types:
      - created
  push:
    branches:
      - main
  page_build:
```

## 이벤트 활동 유형 사용하기

일부 이벤트에는 워크플로를 실행할 시점을 더 세밀하게 제어할 수 있는 활동 유형이 있습니다. `on.<event_name>.types`를 사용해 워크플로 실행을 트리거할 이벤트 활동의 유형을 정의합니다.

예를 들어 `issue_comment` 이벤트에는 `created`, `edited`, `deleted` 활동 유형이 있습니다. 워크플로가 `label` 이벤트로 트리거되면 레이블이 만들어지거나, 편집되거나, 삭제될 때마다 실행됩니다. `label` 이벤트에 `created` 활동 유형을 지정하면 워크플로는 레이블이 만들어질 때 실행되고 편집되거나 삭제될 때는 실행되지 않습니다.

```yaml
on:
  label:
    types:
      - created
```

여러 활동 유형을 지정하면 그중 하나만 발생해도 워크플로가 트리거됩니다. 워크플로를 트리거하는 이벤트 활동 유형 여러 개가 동시에 발생하면 워크플로 실행도 여러 번 트리거됩니다. 예를 들어 다음 워크플로는 이슈가 열리거나 레이블이 지정될 때 트리거됩니다. 레이블이 두 개인 이슈가 열리면 워크플로 실행 세 개가 시작됩니다. 하나는 이슈 열림 이벤트에 대한 것이고, 둘은 두 개의 이슈 레이블 지정 이벤트에 대한 것입니다.

```yaml
on:
  issues:
    types:
      - opened
      - labeled
```

각 이벤트와 활동 유형에 대한 자세한 내용은 [워크플로를 트리거하는 이벤트](../../../reference/workflows-and-actions/events-that-trigger-workflows.md)를 참고하세요.

## 필터 사용하기

일부 이벤트에는 워크플로를 실행할 시점을 더 세밀하게 제어할 수 있는 필터가 있습니다.

예를 들어 `push` 이벤트에는 `branches` 필터가 있습니다. 이 필터를 사용하면 푸시가 발생할 때마다가 아니라, `branches` 필터와 일치하는 브랜치에 푸시할 때만 워크플로가 실행됩니다.

```yaml
on:
  push:
    branches:
      - main
      - 'releases/**'
```

### 필터로 풀 리퀘스트 이벤트의 특정 브랜치 지정하기

`pull_request`와 `pull_request_target` 이벤트를 사용할 때, 특정 브랜치를 대상으로 하는 풀 리퀘스트에 대해서만 워크플로가 실행되도록 구성할 수 있습니다.

브랜치 이름 패턴을 포함하거나, 브랜치 이름 패턴을 포함하면서 제외도 하려면 `branches` 필터를 사용합니다. 브랜치 이름 패턴을 제외하기만 하려면 `branches-ignore` 필터를 사용합니다. 한 워크플로의 같은 이벤트에 `branches`와 `branches-ignore` 필터를 함께 사용할 수는 없습니다.

`branches`/`branches-ignore`와 [`paths`/`paths-ignore`](../../../reference/workflows-and-actions/workflow-syntax.md#onpushpull_requestpull_request_targetpathspaths-ignore)를 모두 정의하면 두 필터를 모두 만족할 때만 워크플로가 실행됩니다.

`branches`와 `branches-ignore` 키워드는 `*`, `**`, `+`, `?`, `!` 같은 문자를 사용해 둘 이상의 브랜치 이름과 일치시키는 글롭 패턴을 받습니다. 이름에 이러한 문자가 들어 있고 문자 그대로 일치시키려면 각 특수 문자를 `\`로 이스케이프해야 합니다. 글롭 패턴에 대한 자세한 내용은 [GitHub Actions 워크플로 구문](../../../reference/workflows-and-actions/workflow-syntax.md#filter-pattern-cheat-sheet)을 참고하세요.

#### 예제: 브랜치 포함하기

`branches`에 정의된 패턴은 Git 참조의 이름과 비교해 평가됩니다. 예를 들어 다음 워크플로는 다음을 대상으로 하는 풀 리퀘스트에 `pull_request` 이벤트가 발생할 때마다 실행됩니다.

- 이름이 `main`인 브랜치(`refs/heads/main`)
- 이름이 `mona/octocat`인 브랜치(`refs/heads/mona/octocat`)
- `releases/10`처럼 이름이 `releases/`로 시작하는 브랜치(`refs/heads/releases/10`)

```yaml
on:
  pull_request:
    # Sequence of patterns matched against refs/heads
    branches:
      - main
      - 'mona/octocat'
      - 'releases/**'
```

브랜치 필터링, [경로 필터링](../../../reference/workflows-and-actions/workflow-syntax.md#onpushpull_requestpull_request_targetpathspaths-ignore), [커밋 메시지](../../manage-workflow-runs/skip-workflow-runs.md) 때문에 워크플로를 건너뛰면, 그 워크플로와 연관된 검사는 "Pending" 상태로 남습니다. 이러한 검사가 성공해야 하는 풀 리퀘스트는 병합이 차단됩니다.

#### 예제: 브랜치 제외하기

패턴이 `branches-ignore` 패턴과 일치하면 워크플로가 실행되지 않습니다. `branches-ignore`에 정의된 패턴은 Git 참조의 이름과 비교해 평가됩니다. 예를 들어 다음 워크플로는 풀 리퀘스트가 다음을 대상으로 하지 않는 한 `pull_request` 이벤트가 발생할 때마다 실행됩니다.

- 이름이 `mona/octocat`인 브랜치(`refs/heads/mona/octocat`)
- `releases/beta/3-alpha`처럼 이름이 `releases/**-alpha`와 일치하는 브랜치(`refs/heads/releases/beta/3-alpha`)

```yaml
on:
  pull_request:
    # Sequence of patterns matched against refs/heads
    branches-ignore:
      - 'mona/octocat'
      - 'releases/**-alpha'
```

#### 예제: 브랜치를 포함하면서 제외하기

한 워크플로에서 같은 이벤트를 필터링하는 데 `branches`와 `branches-ignore`를 함께 사용할 수 없습니다. 한 이벤트에 대해 브랜치 패턴을 포함하면서 제외도 하려면, `branches` 필터와 함께 `!` 문자를 사용해 제외할 브랜치를 나타냅니다.

`!` 문자가 있는 브랜치를 정의하면 `!` 문자가 없는 브랜치도 하나 이상 정의해야 합니다. 브랜치를 제외하기만 하려면 `branches-ignore`를 대신 사용하세요.

패턴을 정의하는 순서가 중요합니다.

- 긍정 패턴과 일치한 뒤에 일치하는 부정 패턴(`!` 접두사 사용)이 나오면 Git 참조가 제외됩니다.
- 부정 패턴과 일치한 뒤에 일치하는 긍정 패턴이 나오면 Git 참조가 다시 포함됩니다.

다음 워크플로는 `releases/10`이나 `releases/beta/mona`를 대상으로 하는 풀 리퀘스트의 `pull_request` 이벤트에서 실행되지만, `releases/10-alpha`나 `releases/beta/3-alpha`를 대상으로 하는 풀 리퀘스트에서는 실행되지 않습니다. 부정 패턴 `!releases/**-alpha`가 긍정 패턴 뒤에 나오기 때문입니다.

```yaml
on:
  pull_request:
    branches:
      - 'releases/**'
      - '!releases/**-alpha'
```

### 필터로 푸시 이벤트의 특정 브랜치나 태그 지정하기

`push` 이벤트를 사용할 때 특정 브랜치나 태그에서 워크플로가 실행되도록 구성할 수 있습니다.

브랜치 이름 패턴을 포함하거나, 브랜치 이름 패턴을 포함하면서 제외도 하려면 `branches` 필터를 사용합니다. 브랜치 이름 패턴을 제외하기만 하려면 `branches-ignore` 필터를 사용합니다. 한 워크플로의 같은 이벤트에 `branches`와 `branches-ignore` 필터를 함께 사용할 수는 없습니다.

태그 이름 패턴을 포함하거나, 태그 이름 패턴을 포함하면서 제외도 하려면 `tags` 필터를 사용합니다. 태그 이름 패턴을 제외하기만 하려면 `tags-ignore` 필터를 사용합니다. 한 워크플로의 같은 이벤트에 `tags`와 `tags-ignore` 필터를 함께 사용할 수는 없습니다.

`tags`/`tags-ignore`만 정의하거나 `branches`/`branches-ignore`만 정의하면, 정의하지 않은 쪽의 Git 참조에 영향을 주는 이벤트에서는 워크플로가 실행되지 않습니다. `tags`/`tags-ignore`와 `branches`/`branches-ignore`를 모두 정의하지 않으면, 브랜치나 태그에 영향을 주는 이벤트에서 워크플로가 실행됩니다. `branches`/`branches-ignore`와 [`paths`/`paths-ignore`](../../../reference/workflows-and-actions/workflow-syntax.md#onpushpull_requestpull_request_targetpathspaths-ignore)를 모두 정의하면 두 필터를 모두 만족할 때만 워크플로가 실행됩니다.

`branches`, `branches-ignore`, `tags`, `tags-ignore` 키워드는 `*`, `**`, `+`, `?`, `!` 같은 문자를 사용해 둘 이상의 브랜치나 태그 이름과 일치시키는 글롭 패턴을 받습니다. 이름에 이러한 문자가 들어 있고 문자 그대로 일치시키려면 각 특수 문자를 `\`로 *이스케이프*해야 합니다. 글롭 패턴에 대한 자세한 내용은 [GitHub Actions 워크플로 구문](../../../reference/workflows-and-actions/workflow-syntax.md#filter-pattern-cheat-sheet)을 참고하세요.

#### 예제: 브랜치와 태그 포함하기

`branches`와 `tags`에 정의된 패턴은 Git 참조의 이름과 비교해 평가됩니다. 예를 들어 다음 워크플로는 다음에 대한 `push` 이벤트가 발생할 때마다 실행됩니다.

- 이름이 `main`인 브랜치(`refs/heads/main`)
- 이름이 `mona/octocat`인 브랜치(`refs/heads/mona/octocat`)
- `releases/10`처럼 이름이 `releases/`로 시작하는 브랜치(`refs/heads/releases/10`)
- 이름이 `v2`인 태그(`refs/tags/v2`)
- `v1.9.1`처럼 이름이 `v1.`로 시작하는 태그(`refs/tags/v1.9.1`)

```yaml
on:
  push:
    # Sequence of patterns matched against refs/heads
    branches:
      - main
      - 'mona/octocat'
      - 'releases/**'
    # Sequence of patterns matched against refs/tags
    tags:
      - v2
      - v1.*
```

#### 예제: 브랜치와 태그 제외하기

패턴이 `branches-ignore` 또는 `tags-ignore` 패턴과 일치하면 워크플로가 실행되지 않습니다. `branches`와 `tags`에 정의된 패턴은 Git 참조의 이름과 비교해 평가됩니다. 예를 들어 다음 워크플로는 `push` 이벤트가 다음에 대한 것이 아닌 한 `push` 이벤트가 발생할 때마다 실행됩니다.

- 이름이 `mona/octocat`인 브랜치(`refs/heads/mona/octocat`)
- `releases/beta/3-alpha`처럼 이름이 `releases/**-alpha`와 일치하는 브랜치(`refs/heads/releases/beta/3-alpha`)
- 이름이 `v2`인 태그(`refs/tags/v2`)
- `v1.9`처럼 이름이 `v1.`로 시작하는 태그(`refs/tags/v1.9`)

```yaml
on:
  push:
    # Sequence of patterns matched against refs/heads
    branches-ignore:
      - 'mona/octocat'
      - 'releases/**-alpha'
    # Sequence of patterns matched against refs/tags
    tags-ignore:
      - v2
      - v1.*
```

#### 예제: 브랜치와 태그를 포함하면서 제외하기

한 워크플로에서 같은 이벤트를 필터링하는 데 `branches`와 `branches-ignore`를 함께 사용할 수 없습니다. 마찬가지로 한 워크플로에서 같은 이벤트를 필터링하는 데 `tags`와 `tags-ignore`를 함께 사용할 수 없습니다. 한 이벤트에 대해 브랜치나 태그 패턴을 포함하면서 제외도 하려면, `branches` 또는 `tags` 필터와 함께 `!` 문자를 사용해 제외할 브랜치나 태그를 나타냅니다.

`!` 문자가 있는 브랜치를 정의하면 `!` 문자가 없는 브랜치도 하나 이상 정의해야 합니다. 브랜치를 제외하기만 하려면 `branches-ignore`를 대신 사용하세요. 마찬가지로 `!` 문자가 있는 태그를 정의하면 `!` 문자가 없는 태그도 하나 이상 정의해야 합니다. 태그를 제외하기만 하려면 `tags-ignore`를 대신 사용하세요.

패턴을 정의하는 순서가 중요합니다.

- 긍정 패턴과 일치한 뒤에 일치하는 부정 패턴(`!` 접두사 사용)이 나오면 Git 참조가 제외됩니다.
- 부정 패턴과 일치한 뒤에 일치하는 긍정 패턴이 나오면 Git 참조가 다시 포함됩니다.

다음 워크플로는 `releases/10`이나 `releases/beta/mona`에 푸시하면 실행되지만, `releases/10-alpha`나 `releases/beta/3-alpha`에서는 실행되지 않습니다. 부정 패턴 `!releases/**-alpha`가 긍정 패턴 뒤에 나오기 때문입니다.

```yaml
on:
  push:
    branches:
      - 'releases/**'
      - '!releases/**-alpha'
```

### 필터로 풀 리퀘스트나 푸시 이벤트의 특정 경로 지정하기

`push`와 `pull_request` 이벤트를 사용할 때, 변경된 파일 경로에 따라 워크플로가 실행되도록 구성할 수 있습니다. 태그를 푸시할 때는 경로 필터가 평가되지 않습니다.

파일 경로 패턴을 포함하거나, 파일 경로 패턴을 포함하면서 제외도 하려면 `paths` 필터를 사용합니다. 파일 경로 패턴을 제외하기만 하려면 `paths-ignore` 필터를 사용합니다. 한 워크플로의 같은 이벤트에 `paths`와 `paths-ignore` 필터를 함께 사용할 수는 없습니다. 한 이벤트에 대해 경로 패턴을 포함하면서 제외도 하려면, `!` 문자를 접두사로 붙인 `paths` 필터를 사용해 제외할 경로를 나타냅니다.

!!! note "Note"

    `paths` 패턴을 정의하는 순서가 중요합니다.

    - 긍정 패턴과 일치한 뒤에 일치하는 부정 패턴(`!` 접두사 사용)이 나오면 경로가 제외됩니다.
    - 부정 패턴과 일치한 뒤에 일치하는 긍정 패턴이 나오면 경로가 다시 포함됩니다.

`branches`/`branches-ignore`와 `paths`/`paths-ignore`를 모두 정의하면 두 필터를 모두 만족할 때만 워크플로가 실행됩니다.

`paths`와 `paths-ignore` 키워드는 `*`와 `**` 와일드카드 문자를 사용해 둘 이상의 경로 이름과 일치시키는 글롭 패턴을 받습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](../../../reference/workflows-and-actions/workflow-syntax.md#filter-pattern-cheat-sheet)을 참고하세요.

#### 예제: 경로 포함하기

하나 이상의 경로가 `paths` 필터의 패턴과 일치하면 워크플로가 실행됩니다. 예를 들어 다음 워크플로는 JavaScript 파일(`.js`)을 푸시할 때마다 실행됩니다.

```yaml
on:
  push:
    paths:
      - '**.js'
```

경로 필터링, [브랜치 필터링](../../../reference/workflows-and-actions/workflow-syntax.md#onpull_requestpull_request_targetbranchesbranches-ignore), [커밋 메시지](../../manage-workflow-runs/skip-workflow-runs.md) 때문에 워크플로를 건너뛰면, 그 워크플로와 연관된 검사는 "Pending" 상태로 남습니다. 이러한 검사가 성공해야 하는 풀 리퀘스트는 병합이 차단됩니다.

#### 예제: 경로 제외하기

모든 경로 이름이 `paths-ignore`의 패턴과 일치하면 워크플로가 실행되지 않습니다. 일부 경로 이름이 패턴과 일치하더라도, `paths-ignore`의 패턴과 일치하지 않는 경로 이름이 하나라도 있으면 워크플로가 실행됩니다.

다음 경로 필터가 있는 워크플로는 리포지토리 루트의 `docs` 디렉터리 밖에 있는 파일이 하나 이상 포함된 `push` 이벤트에서만 실행됩니다.

```yaml
on:
  push:
    paths-ignore:
      - 'docs/**'
```

#### 예제: 경로를 포함하면서 제외하기

한 워크플로에서 같은 이벤트를 필터링하는 데 `paths`와 `paths-ignore`를 함께 사용할 수 없습니다. 한 이벤트에 대해 경로 패턴을 포함하면서 제외도 하려면, `!` 문자를 접두사로 붙인 `paths` 필터를 사용해 제외할 경로를 나타냅니다.

`!` 문자가 있는 경로를 정의하면 `!` 문자가 없는 경로도 하나 이상 정의해야 합니다. 경로를 제외하기만 하려면 `paths-ignore`를 대신 사용하세요.

`paths` 패턴을 정의하는 순서가 중요합니다.

- 긍정 패턴과 일치한 뒤에 일치하는 부정 패턴(`!` 접두사 사용)이 나오면 경로가 제외됩니다.
- 부정 패턴과 일치한 뒤에 일치하는 긍정 패턴이 나오면 경로가 다시 포함됩니다.

이 예제는 `push` 이벤트에 `sub-project` 디렉터리나 그 하위 디렉터리의 파일이 포함될 때마다 실행됩니다. 단, 파일이 `sub-project/docs` 디렉터리에 있는 경우는 제외합니다. 예를 들어 `sub-project/index.js`나 `sub-project/src/index.js`를 변경한 푸시는 워크플로 실행을 트리거하지만, `sub-project/docs/readme.md`만 변경한 푸시는 트리거하지 않습니다.

```yaml
on:
  push:
    paths:
      - 'sub-project/**'
      - '!sub-project/docs/**'
```

#### Git diff 비교

필터는 변경된 파일을 평가하고 `paths-ignore` 또는 `paths` 목록과 대조해 워크플로를 실행할지 결정합니다. 변경된 파일이 없으면 워크플로가 실행되지 않습니다.

GitHub는 푸시에는 점 두 개(two-dot) diff를, 풀 리퀘스트에는 점 세 개(three-dot) diff를 사용해 변경된 파일 목록을 생성합니다.

- **풀 리퀘스트:** 점 세 개 diff는 토픽 브랜치의 최신 버전과, 토픽 브랜치가 기본(base) 브랜치와 마지막으로 동기화된 커밋을 비교합니다.
- **기존 브랜치에 대한 푸시:** 점 두 개 diff는 헤드 SHA와 베이스 SHA를 직접 비교합니다.
- **새 브랜치에 대한 푸시:** 푸시된 가장 깊은 커밋의 조상의 부모와 비교하는 점 두 개 diff입니다.

일부 상황에서 GitHub Actions는 필터링된 워크플로의 실행 방식을 바꾸는 제한을 적용합니다.

- 푸시에 커밋이 1,000개를 초과해 들어 있으면 워크플로가 **항상** 실행됩니다.
- diff 생성이 타임아웃되면 워크플로가 **항상** 실행됩니다.
- 생성된 diff에 파일이 3,000개를 초과해 들어 있고, 워크플로 필터와 일치하는 파일이 필터가 반환한 처음 3,000개에 없으면 워크플로가 실행되지 **않습니다**.

이러한 동작이 관찰되면 필터를 더 구체적으로 만들거나, 푸시와 풀 리퀘스트를 다루는 방식을 바꿔 더 단순한 diff가 생성되게 해야 할 수 있습니다.

자세한 내용은 [브랜치](https://docs.github.com/en/pull-requests/reference/branches)를 참고하세요.

### 필터로 workflow run 이벤트의 특정 브랜치 지정하기

`workflow_run` 이벤트를 사용할 때, 워크플로를 트리거하려면 트리거하는 워크플로가 어떤 브랜치에서 실행되어야 하는지 지정할 수 있습니다.

`branches`와 `branches-ignore` 필터는 `*`, `**`, `+`, `?`, `!` 같은 문자를 사용해 둘 이상의 브랜치 이름과 일치시키는 글롭 패턴을 받습니다. 이름에 이러한 문자가 들어 있고 문자 그대로 일치시키려면 각 특수 문자를 `\`로 *이스케이프*해야 합니다. 글롭 패턴에 대한 자세한 내용은 [GitHub Actions 워크플로 구문](../../../reference/workflows-and-actions/workflow-syntax.md#filter-pattern-cheat-sheet)을 참고하세요.

예를 들어 다음 트리거가 있는 워크플로는 `Build`라는 워크플로가 이름이 `releases/`로 시작하는 브랜치에서 실행될 때만 실행됩니다.

```yaml
on:
  workflow_run:
    workflows: ["Build"]
    types: [requested]
    branches:
      - 'releases/**'
```

다음 트리거가 있는 워크플로는 `Build`라는 워크플로가 이름이 `canary`가 아닌 브랜치에서 실행될 때만 실행됩니다.

```yaml
on:
  workflow_run:
    workflows: ["Build"]
    types: [requested]
    branches-ignore:
      - "canary"
```

한 워크플로의 같은 이벤트에 `branches`와 `branches-ignore` 필터를 함께 사용할 수 없습니다. 한 이벤트에 대해 브랜치 패턴을 포함하면서 제외도 하려면, `branches` 필터와 함께 `!` 문자를 사용해 제외할 브랜치를 나타냅니다.

패턴을 정의하는 순서가 중요합니다.

- 긍정 패턴과 일치한 뒤에 일치하는 부정 패턴(`!` 접두사 사용)이 나오면 브랜치가 제외됩니다.
- 부정 패턴과 일치한 뒤에 일치하는 긍정 패턴이 나오면 브랜치가 다시 포함됩니다.

예를 들어 다음 트리거가 있는 워크플로는 `Build`라는 워크플로가 이름이 `releases/10`이나 `releases/beta/mona`인 브랜치에서 실행될 때 실행되지만, `releases/10-alpha`, `releases/beta/3-alpha`, `main`에서는 실행되지 않습니다.

```yaml
on:
  workflow_run:
    workflows: ["Build"]
    types: [requested]
    branches:
      - 'releases/**'
      - '!releases/**-alpha'
```

## 수동으로 트리거되는 워크플로의 입력 정의하기

`workflow_dispatch` 이벤트를 사용할 때 워크플로에 전달할 입력을 선택적으로 지정할 수 있습니다.

이 트리거는 워크플로 파일이 기본 브랜치에 있을 때만 이벤트를 받습니다.
트리거된 워크플로는 `inputs` 컨텍스트에서 입력을 받습니다. 자세한 내용은 [컨텍스트](../../../reference/workflows-and-actions/contexts.md#inputs-context)를 참고하세요.

!!! note "Note"

    - `workflow_dispatch`의 경우 워크플로는 `github.event.inputs` 컨텍스트에서도 입력을 받으며, 이때 모든 입력 값은 문자열입니다. `inputs` 컨텍스트에서 `boolean` 입력은 불리언이고, `number`를 포함해 선언된 다른 모든 유형은 문자열입니다. `choice` 유형은 문자열로 확인되며 선택할 수 있는 단일 옵션입니다.
    - `inputs`의 최상위 프로퍼티는 최대 25개입니다.
    - `inputs`의 최대 페이로드는 65,535자입니다.

```yaml
on:
  workflow_dispatch:
    inputs:
      logLevel:
        description: 'Log level'
        required: true
        default: 'warning'
        type: choice
        options:
          - info
          - warning
          - debug
      print_tags:
        description: 'True to print to STDOUT'
        required: true
        type: boolean
      tags:
        description: 'Test scenario tags'
        required: true
        type: string
      environment:
        description: 'Environment to run tests against'
        type: environment
        required: true

jobs:
  print-tag:
    runs-on: ubuntu-latest
    if: ${{ inputs.print_tags }} 
    steps:
      - name: Print the input tag to STDOUT
        run: echo  The tags are ${{ inputs.tags }} 
```

## 재사용 가능한 워크플로의 입력, 출력, 시크릿 정의하기

재사용 가능한 워크플로가 호출하는 워크플로에서 받아야 할 입력과 시크릿을 정의할 수 있습니다. 재사용 가능한 워크플로가 호출하는 워크플로에 제공할 출력도 지정할 수 있습니다. 자세한 내용은 [워크플로 재사용하기](../../reuse-automations/reuse-workflows.md)를 참고하세요.

## 이벤트 정보 사용하기

워크플로 실행을 트리거한 이벤트에 대한 정보는 `github.event` 컨텍스트에서 사용할 수 있습니다. `github.event` 컨텍스트의 프로퍼티는 워크플로를 트리거한 이벤트의 유형에 따라 다릅니다. 예를 들어 이슈에 레이블이 지정될 때 트리거된 워크플로에는 이슈와 레이블에 대한 정보가 있습니다.

### 이벤트의 모든 프로퍼티 보기

공통 프로퍼티와 예제 페이로드는 웹훅 이벤트 문서를 참조하세요. 자세한 내용은 [웹훅 이벤트와 페이로드](https://docs.github.com/en/webhooks/webhook-events-and-payloads)를 참고하세요.

`github.event` 컨텍스트 전체를 출력해 워크플로를 트리거한 이벤트에서 사용할 수 있는 프로퍼티를 확인할 수도 있습니다.

```yaml
jobs:
  print_context:
    runs-on: ubuntu-latest
    steps:
      - env:
          EVENT_CONTEXT: ${{ toJSON(github.event) }}
        run: |
          echo $EVENT_CONTEXT
```

### 이벤트 프로퍼티에 접근하고 사용하기

워크플로에서 `github.event` 컨텍스트를 사용할 수 있습니다. 예를 들어 다음 워크플로는 `package*.json`, `.github/CODEOWNERS`, `.github/workflows/**`를 변경하는 풀 리퀘스트가 열릴 때 실행됩니다. 풀 리퀘스트 작성자(`github.event.pull_request.user.login`)가 `octobot`이나 `dependabot[bot]`이 아니면, 워크플로는 GitHub CLI를 사용해 풀 리퀘스트(`github.event.pull_request.number`)에 레이블을 지정하고 댓글을 답니다.

```yaml
on:
  pull_request:
    types:
      - opened
    paths:
      - '.github/workflows/**'
      - '.github/CODEOWNERS'
      - 'package*.json'

jobs:
  triage:
    if: >-
      github.event.pull_request.user.login != 'octobot' &&
      github.event.pull_request.user.login != 'dependabot[bot]'
    runs-on: ubuntu-latest
    steps:
      - name: "Comment about changes we can't accept"
        env:
          GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          PR: ${{ github.event.pull_request.html_url }}
        run: |
          gh pr edit $PR --add-label 'invalid'
          gh pr comment $PR --body 'It looks like you edited `package*.json`, `.github/CODEOWNERS`, or `.github/workflows/**`. We do not allow contributions to these files. Please review our [contributing guidelines](https://github.com/octo-org/octo-repo/blob/main/CONTRIBUTING.md) for what contributions are accepted.'
```

컨텍스트에 대한 자세한 내용은 [컨텍스트 레퍼런스](../../../reference/workflows-and-actions/contexts.md)를 참고하세요. 이벤트 페이로드에 대한 자세한 내용은 [웹훅 이벤트와 페이로드](https://docs.github.com/en/webhooks/webhook-events-and-payloads)를 참고하세요.

## 워크플로 실행 방식을 더 세밀하게 제어하기

이벤트, 이벤트 활동 유형, 이벤트 필터가 제공하는 것보다 더 세밀한 제어가 필요하면, 조건과 환경을 사용해 워크플로의 개별 작업이나 단계를 실행할지 제어할 수 있습니다.

### 조건 사용하기

조건을 사용해 워크플로의 작업이나 단계를 실행할지 더 세밀하게 제어할 수 있습니다.

#### 이벤트 페이로드의 값을 사용하는 예제

예를 들어 이슈에 특정 레이블이 추가될 때 워크플로를 실행하려면, `issues labeled` 이벤트 활동 유형으로 트리거하고 조건을 사용해 어떤 레이블이 워크플로를 트리거했는지 확인할 수 있습니다. 다음 워크플로는 워크플로의 리포지토리에 있는 이슈에 어떤 레이블이든 추가되면 실행되지만, `run_if_label_matches` 작업은 레이블의 이름이 `bug`일 때만 실행됩니다.

```yaml
on:
  issues:
    types:
      - labeled

jobs:
  run_if_label_matches:
    if: github.event.label.name == 'bug'
    runs-on: ubuntu-latest
    steps:
      - run: echo 'The label was bug'
```

#### 이벤트 유형을 사용하는 예제

예를 들어 워크플로를 트리거한 이벤트에 따라 서로 다른 작업이나 단계를 실행하려면, 조건을 사용해 이벤트 컨텍스트에 특정 이벤트 유형이 있는지 확인할 수 있습니다. 다음 워크플로는 이슈나 풀 리퀘스트가 닫힐 때마다 실행됩니다. 이슈가 닫혀서 워크플로가 실행되었다면 `github.event` 컨텍스트에 `issue` 값은 있지만 `pull_request` 값은 없습니다. 따라서 `if_issue` 단계는 실행되고 `if_pr` 단계는 실행되지 않습니다. 반대로 풀 리퀘스트가 닫혀서 워크플로가 실행되었다면 `if_pr` 단계는 실행되고 `if_issue` 단계는 실행되지 않습니다.

```yaml
on:
  issues:
    types:
      - closed
  pull_request:
    types:
      - closed

jobs:
  state_event_type:
    runs-on: ubuntu-latest
    steps:
    - name: if_issue
      if: github.event.issue
      run: |
        echo An issue was closed
    - name: if_pr
      if: github.event.pull_request
      run: |
        echo A pull request was closed
```

이벤트 컨텍스트에서 사용할 수 있는 정보에 대한 자세한 내용은 [이벤트 정보 사용하기](#using-event-information)를 참고하세요. 조건을 사용하는 방법에 대한 자세한 내용은 [워크플로와 액션에서 표현식 평가하기](../../../reference/workflows-and-actions/expressions.md)를 참고하세요.

### 환경을 사용해 워크플로 작업을 수동으로 트리거하기

워크플로의 특정 작업을 수동으로 트리거하려면 특정 팀이나 사용자의 승인이 필요한 환경을 사용할 수 있습니다. 먼저 필수 검토자가 있는 환경을 구성합니다. 자세한 내용은 [배포용 환경 관리하기](../../deploy/configure-and-manage-deployments/manage-environments.md)를 참고하세요. 그런 다음 `environment:` 키를 사용해 워크플로의 작업에서 환경 이름을 참조합니다. 환경을 참조하는 작업은 한 명 이상의 검토자가 작업을 승인할 때까지 실행되지 않습니다.

예를 들어 다음 워크플로는 main에 푸시할 때마다 실행됩니다. `build` 작업은 항상 실행됩니다. `publish` 작업은 `build` 작업이 성공적으로 완료되고(`needs: [build]` 때문), `production`이라는 환경의 모든 규칙(필수 검토자 포함)을 통과한 뒤에만(`environment: production` 때문) 실행됩니다.

```yaml
on:
  push:
    branches:
      - main

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: build
        run: |
          echo 'building'

  publish:
    needs: [build]
    runs-on: ubuntu-latest
    environment: production
    steps:
      - name: publish
        run: |
          echo 'publishing'
```

!!! note "Note"

    환경, 환경 시크릿, 배포 보호 규칙은 현재의 모든 GitHub 요금제에서 공개 리포지토리에 사용할 수 있습니다. Bronze, Silver, Gold 같은 레거시 요금제에서는 사용할 수 없습니다. 비공개 또는 내부 리포지토리에서 환경, 환경 시크릿, 배포 브랜치를 사용하려면 GitHub Pro, GitHub Team, GitHub Enterprise를 사용해야 합니다. GitHub Free, GitHub Pro, GitHub Team 요금제를 사용한다면 대기 타이머나 필수 검토자 같은 다른 배포 보호 규칙은 공개 리포지토리에서만 사용할 수 있습니다.

## 사용할 수 있는 이벤트

사용할 수 있는 이벤트의 전체 목록은 [워크플로를 트리거하는 이벤트](../../../reference/workflows-and-actions/events-that-trigger-workflows.md)를 참고하세요.
