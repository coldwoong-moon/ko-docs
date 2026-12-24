<!-- 원문: https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# GitHub Actions 워크플로 구문

워크플로는 하나 이상의 작업으로 구성된, 구성 가능한 자동화된 프로세스입니다. 워크플로 구성을 정의하려면 YAML 파일을 만들어야 합니다.

## 워크플로의 YAML 구문 정보

워크플로 파일은 YAML 구문을 사용하며 파일 확장자가 `.yml` 또는 `.yaml`이어야 합니다. YAML을 처음 사용하고 더 자세히 알아보려면 [Learn YAML in Y minutes](https://learnxinyminutes.com/docs/yaml/)를 참고하세요.

워크플로 파일은 리포지토리의 `.github/workflows` 디렉터리에 저장해야 합니다.

!!! tip "Tip"

    모든 결정을 YAML 작업 단계로 스크립팅해야 하는 기존 GitHub Actions 워크플로와 달리, GitHub Agentic Workflows는 트리거와 구성에 YAML 프런트매터를 사용하지만 원하는 것을 자연어 Markdown으로 설명할 수 있게 합니다. 따라서 모든 시나리오를 미리 예상하고 인코딩할 필요가 없습니다. 자세한 내용은 [GitHub Agentic Workflows 만들기](https://docs.github.com/en/copilot/how-tos/github-agentic-workflows/creating-github-agentic-workflows)를 참고하세요.

## `name`

워크플로의 이름입니다. GitHub는 리포지토리의 "Actions" 탭 아래에 워크플로의 이름을 표시합니다. `name`을 생략하면 GitHub는 리포지토리 루트를 기준으로 한 워크플로 파일 경로를 표시합니다.

## `run-name`

워크플로에서 생성된 워크플로 실행의 이름입니다. GitHub는 리포지토리의 "Actions" 탭에 있는 워크플로 실행 목록에 워크플로 실행 이름을 표시합니다. `run-name`이 생략되거나 공백만 있으면 실행 이름은 워크플로 실행에 대한 이벤트별 정보로 설정됩니다. 예를 들어 `push`나 `pull_request` 이벤트로 트리거된 워크플로의 경우 커밋 메시지나 풀 리퀘스트의 제목으로 설정됩니다.

이 값에는 표현식을 포함할 수 있으며 [`github`](contexts.md#github-context)와 [`inputs`](contexts.md#inputs-context) 컨텍스트를 참조할 수 있습니다.

### `run-name`의 예

```yaml
run-name: Deploy to ${{ inputs.deploy_target }} by @${{ github.actor }}
```

## `on`

워크플로를 자동으로 트리거하려면 `on`을 사용해 워크플로를 실행시킬 수 있는 이벤트를 정의합니다. 사용 가능한 이벤트의 목록은 [워크플로를 트리거하는 이벤트](events-that-trigger-workflows.md)를 참고하세요.

워크플로를 트리거할 수 있는 이벤트를 하나 또는 여러 개 정의하거나 시간 일정을 설정할 수 있습니다. 특정 파일, 태그 또는 브랜치 변경에 대해서만 워크플로가 실행되도록 제한할 수도 있습니다. 이러한 옵션은 다음 섹션에서 설명합니다.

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

### 활동 유형 사용하기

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

각 이벤트와 활동 유형에 대한 자세한 내용은 [워크플로를 트리거하는 이벤트](events-that-trigger-workflows.md)를 참고하세요.

### 필터 사용하기

일부 이벤트에는 워크플로를 실행할 시점을 더 세밀하게 제어할 수 있는 필터가 있습니다.

예를 들어 `push` 이벤트에는 `branches` 필터가 있습니다. 이 필터를 사용하면 푸시가 발생할 때마다가 아니라, `branches` 필터와 일치하는 브랜치에 푸시할 때만 워크플로가 실행됩니다.

```yaml
on:
  push:
    branches:
      - main
      - 'releases/**'
```

### 여러 이벤트에 활동 유형과 필터 사용하기

이벤트에 활동 유형이나 필터를 지정하고 워크플로가 여러 이벤트에서 트리거되는 경우 각 이벤트를 별도로 구성해야 합니다. 구성이 없는 이벤트를 포함해 모든 이벤트 뒤에 콜론(`:`)을 붙여야 합니다.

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

## `on.<event_name>.types`

`on.<event_name>.types`를 사용해 워크플로 실행을 트리거할 활동의 유형을 정의합니다. 대부분의 GitHub 이벤트는 둘 이상의 활동 유형으로 트리거됩니다. 예를 들어 `label`은 레이블이 `created`, `edited` 또는 `deleted`될 때 트리거됩니다. `types` 키워드를 사용하면 워크플로를 실행시키는 활동의 범위를 좁힐 수 있습니다. 웹훅 이벤트를 트리거하는 활동 유형이 하나뿐이면 `types` 키워드는 필요하지 않습니다.

이벤트 `types`의 배열을 사용할 수 있습니다. 각 이벤트와 활동 유형에 대한 자세한 내용은 [워크플로를 트리거하는 이벤트](events-that-trigger-workflows.md)를 참고하세요.

```yaml
on:
  label:
    types: [created, edited]
```

## `on.<pull_request|pull_request_target>.<branches|branches-ignore>`

`pull_request`와 `pull_request_target` 이벤트를 사용할 때, 특정 브랜치를 대상으로 하는 풀 리퀘스트에 대해서만 워크플로가 실행되도록 구성할 수 있습니다.

브랜치 이름 패턴을 포함하거나, 브랜치 이름 패턴을 포함하면서 제외도 하려면 `branches` 필터를 사용합니다. 브랜치 이름 패턴을 제외하기만 하려면 `branches-ignore` 필터를 사용합니다. 한 워크플로의 같은 이벤트에 `branches`와 `branches-ignore` 필터를 함께 사용할 수는 없습니다.

`branches`/`branches-ignore`와 [`paths`/`paths-ignore`](#onpushpull_requestpull_request_targetpathspaths-ignore)를 모두 정의하면 두 필터를 모두 만족할 때만 워크플로가 실행됩니다.

`branches`와 `branches-ignore` 키워드는 `*`, `**`, `+`, `?`, `!` 같은 문자를 사용해 둘 이상의 브랜치 이름과 일치시키는 글롭 패턴을 받습니다. 이름에 이러한 문자가 들어 있고 문자 그대로 일치시키려면 각 특수 문자를 `\`로 이스케이프해야 합니다. 글롭 패턴에 대한 자세한 내용은 [GitHub Actions 워크플로 구문](#filter-pattern-cheat-sheet)을 참고하세요.

### 예: 브랜치 포함하기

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

브랜치 필터링, [경로 필터링](#onpushpull_requestpull_request_targetpathspaths-ignore), [커밋 메시지](../../how-tos/manage-workflow-runs/skip-workflow-runs.md) 때문에 워크플로를 건너뛰면, 그 워크플로와 연관된 검사는 "Pending" 상태로 남습니다. 이러한 검사가 성공해야 하는 풀 리퀘스트는 병합이 차단됩니다.

### 예: 브랜치 제외하기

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

### 예: 브랜치 포함 및 제외하기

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

## `on.merge_group.<branches|branches-ignore>`

`merge_group` 이벤트를 사용할 때 특정 브랜치를 대상으로 하는 병합 그룹에 대해서만 실행되도록 워크플로를 구성할 수 있습니다.

브랜치 이름 패턴을 포함하려는 경우나 브랜치 이름 패턴을 포함하면서 제외도 하려는 경우 `branches` 필터를 사용하세요. 브랜치 이름 패턴을 제외하기만 하려는 경우 `branches-ignore`를 사용하세요. 워크플로의 같은 이벤트에 `branches`와 `branches-ignore`를 모두 사용할 수는 없습니다.

`branches`와 `branches-ignore` 필터는 `*`, `**`, `+`, `?`, `!` 등의 문자를 사용해 둘 이상의 브랜치 이름과 일치시키는 글롭 패턴을 허용합니다. 이름에 이러한 문자가 포함되어 있고 리터럴로 일치시키려면 이러한 특수 문자를 각각 `\`로 이스케이프해야 합니다. 글롭 패턴에 대한 자세한 내용은 [GitHub Actions 워크플로 구문](#filter-pattern-cheat-sheet)을 참고하세요.

### 예: 브랜치 포함하기

`branches`에 정의된 패턴은 대상 브랜치의 이름에 대해 평가됩니다. 예를 들어 다음 워크플로는 다음을 대상으로 하는 병합 그룹에 대한 `merge_group` 이벤트가 있을 때마다 실행됩니다.

- `main`이라는 브랜치
- 이름이 `releases/`로 시작하는 브랜치

```yaml
on:
  merge_group:
    types: [checks_requested]
    branches:
      - main
      - 'releases/**'
```

### 예: 브랜치 제외하기

패턴이 `branches-ignore` 패턴과 일치하면 워크플로가 실행되지 않습니다. `branches-ignore`에 정의된 패턴은 대상 브랜치의 이름에 대해 평가됩니다. 예를 들어 다음 워크플로는 병합 그룹이 다음을 대상으로 하지 않는 한 `merge_group` 이벤트가 있을 때마다 실행됩니다.

- `canary`라는 브랜치
- `releases/beta/3-alpha`처럼 이름이 `releases/**-alpha`와 일치하는 브랜치

```yaml
on:
  merge_group:
    types: [checks_requested]
    branches-ignore:
      - canary
      - 'releases/**-alpha'
```

### 예: 브랜치 포함 및 제외하기

한 워크플로에서 같은 이벤트를 필터링하는 데 `branches`와 `branches-ignore`를 함께 사용할 수 없습니다. 한 이벤트에 대해 브랜치 패턴을 포함하면서 제외도 하려면, `branches` 필터와 함께 `!` 문자를 사용해 제외할 브랜치를 나타냅니다.

`!` 문자가 있는 브랜치를 정의하면 `!` 문자가 없는 브랜치도 하나 이상 정의해야 합니다. 브랜치를 제외하기만 하려면 `branches-ignore`를 대신 사용하세요.

패턴을 정의하는 순서가 중요합니다.

- 긍정 패턴과 일치한 뒤에 일치하는 부정 패턴(`!` 접두사 사용)이 나오면 브랜치가 제외됩니다.
- 부정 패턴과 일치한 뒤에 일치하는 긍정 패턴이 나오면 브랜치가 다시 포함됩니다.

다음 워크플로는 `releases/10`이나 `releases/beta/mona`를 대상으로 하는 병합 그룹의 `merge_group` 이벤트에서는 실행되지만, 부정 패턴 `!releases/**-alpha`가 긍정 패턴 뒤에 오므로 `releases/10-alpha`나 `releases/beta/3-alpha`를 대상으로 하는 병합 그룹에서는 실행되지 않습니다.

```yaml
on:
  merge_group:
    types: [checks_requested]
    branches:
      - 'releases/**'
      - '!releases/**-alpha'
```

## `on.push.<branches|tags|branches-ignore|tags-ignore>`

`push` 이벤트를 사용할 때 특정 브랜치나 태그에서 워크플로가 실행되도록 구성할 수 있습니다.

브랜치 이름 패턴을 포함하거나, 브랜치 이름 패턴을 포함하면서 제외도 하려면 `branches` 필터를 사용합니다. 브랜치 이름 패턴을 제외하기만 하려면 `branches-ignore` 필터를 사용합니다. 한 워크플로의 같은 이벤트에 `branches`와 `branches-ignore` 필터를 함께 사용할 수는 없습니다.

태그 이름 패턴을 포함하거나, 태그 이름 패턴을 포함하면서 제외도 하려면 `tags` 필터를 사용합니다. 태그 이름 패턴을 제외하기만 하려면 `tags-ignore` 필터를 사용합니다. 한 워크플로의 같은 이벤트에 `tags`와 `tags-ignore` 필터를 함께 사용할 수는 없습니다.

`tags`/`tags-ignore`만 정의하거나 `branches`/`branches-ignore`만 정의하면, 정의하지 않은 쪽의 Git 참조에 영향을 주는 이벤트에서는 워크플로가 실행되지 않습니다. `tags`/`tags-ignore`와 `branches`/`branches-ignore`를 모두 정의하지 않으면, 브랜치나 태그에 영향을 주는 이벤트에서 워크플로가 실행됩니다. `branches`/`branches-ignore`와 [`paths`/`paths-ignore`](#onpushpull_requestpull_request_targetpathspaths-ignore)를 모두 정의하면 두 필터를 모두 만족할 때만 워크플로가 실행됩니다.

`branches`, `branches-ignore`, `tags`, `tags-ignore` 키워드는 `*`, `**`, `+`, `?`, `!` 같은 문자를 사용해 둘 이상의 브랜치나 태그 이름과 일치시키는 글롭 패턴을 받습니다. 이름에 이러한 문자가 들어 있고 문자 그대로 일치시키려면 각 특수 문자를 `\`로 *이스케이프*해야 합니다. 글롭 패턴에 대한 자세한 내용은 [GitHub Actions 워크플로 구문](#filter-pattern-cheat-sheet)을 참고하세요.

### 예: 브랜치 및 태그 포함하기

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

### 예: 브랜치 및 태그 제외하기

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

### 예: 브랜치 및 태그 포함 및 제외하기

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

## `on.<push|pull_request|pull_request_target>.<paths|paths-ignore>`

`push`와 `pull_request` 이벤트를 사용할 때, 변경된 파일 경로에 따라 워크플로가 실행되도록 구성할 수 있습니다. 태그를 푸시할 때는 경로 필터가 평가되지 않습니다.

파일 경로 패턴을 포함하거나, 파일 경로 패턴을 포함하면서 제외도 하려면 `paths` 필터를 사용합니다. 파일 경로 패턴을 제외하기만 하려면 `paths-ignore` 필터를 사용합니다. 한 워크플로의 같은 이벤트에 `paths`와 `paths-ignore` 필터를 함께 사용할 수는 없습니다. 한 이벤트에 대해 경로 패턴을 포함하면서 제외도 하려면, `!` 문자를 접두사로 붙인 `paths` 필터를 사용해 제외할 경로를 나타냅니다.

!!! note "Note"

    `paths` 패턴을 정의하는 순서가 중요합니다.

    - 긍정 패턴과 일치한 뒤에 일치하는 부정 패턴(`!` 접두사 사용)이 나오면 경로가 제외됩니다.
    - 부정 패턴과 일치한 뒤에 일치하는 긍정 패턴이 나오면 경로가 다시 포함됩니다.

`branches`/`branches-ignore`와 `paths`/`paths-ignore`를 모두 정의하면 두 필터를 모두 만족할 때만 워크플로가 실행됩니다.

`paths`와 `paths-ignore` 키워드는 `*`와 `**` 와일드카드 문자를 사용해 둘 이상의 경로 이름과 일치시키는 글롭 패턴을 받습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](#filter-pattern-cheat-sheet)을 참고하세요.

### 예: 경로 포함하기

하나 이상의 경로가 `paths` 필터의 패턴과 일치하면 워크플로가 실행됩니다. 예를 들어 다음 워크플로는 JavaScript 파일(`.js`)을 푸시할 때마다 실행됩니다.

```yaml
on:
  push:
    paths:
      - '**.js'
```

경로 필터링, [브랜치 필터링](#onpull_requestpull_request_targetbranchesbranches-ignore), [커밋 메시지](../../how-tos/manage-workflow-runs/skip-workflow-runs.md) 때문에 워크플로를 건너뛰면, 그 워크플로와 연관된 검사는 "Pending" 상태로 남습니다. 이러한 검사가 성공해야 하는 풀 리퀘스트는 병합이 차단됩니다.

### 예: 경로 제외하기

모든 경로 이름이 `paths-ignore`의 패턴과 일치하면 워크플로가 실행되지 않습니다. 일부 경로 이름이 패턴과 일치하더라도, `paths-ignore`의 패턴과 일치하지 않는 경로 이름이 하나라도 있으면 워크플로가 실행됩니다.

다음 경로 필터가 있는 워크플로는 리포지토리 루트의 `docs` 디렉터리 밖에 있는 파일이 하나 이상 포함된 `push` 이벤트에서만 실행됩니다.

```yaml
on:
  push:
    paths-ignore:
      - 'docs/**'
```

### 예: 경로 포함 및 제외하기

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

### Git diff 비교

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

## `on.schedule`

`on.schedule`을 사용해 워크플로의 시간 일정을 정의할 수 있습니다.

[POSIX cron 구문](https://pubs.opengroup.org/onlinepubs/9699919799/utilities/crontab.html#tag_20_25_07)을 사용해 워크플로가 특정 시간에 실행되도록 예약합니다. 기본적으로 예약된 워크플로는 UTC로 실행됩니다. 선택적으로 [IANA 시간대 문자열](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones)을 사용해 시간대를 지정하면 시간대를 인식하는 예약을 할 수 있습니다. 예약된 워크플로는 기본 브랜치의 최신 커밋에서 실행됩니다. 예약된 워크플로를 실행할 수 있는 최단 간격은 5분에 한 번입니다.

!!! note "Note"

    `timezone`을 일광 절약 시간(DST)을 적용하는 시간대로 설정한 일정의 경우, DST 시작으로 시계가 앞으로 이동할 때 건너뛴 시간에 예약된 워크플로는 다음 유효한 시간으로 앞당겨집니다. 예를 들어 오전 2시 30분 일정은 오전 3시로 이동합니다.

cron 구문에는 공백으로 구분된 다섯 개의 필드가 있으며 각 필드는 시간 단위를 나타냅니다.

```text
┌───────────── minute (0 - 59)
│ ┌───────────── hour (0 - 23)
│ │ ┌───────────── day of the month (1 - 31)
│ │ │ ┌───────────── month (1 - 12 or JAN-DEC)
│ │ │ │ ┌───────────── day of the week (0 - 6 or SUN-SAT)
│ │ │ │ │
* * * * *
```

다섯 필드 모두에서 다음 연산자를 사용할 수 있습니다.

| 연산자 | 설명 | 예 |
| -------- | ----------- | ------- |
| * | 모든 값 | `15 * * * *`는 매일 매시 15분에 실행됩니다. |
| , | 값 목록 구분 기호 | `2,10 4,5 * * *`는 매일 4시와 5시의 2분과 10분에 실행됩니다. |
| - | 값의 범위 | `30 4-6 * * *`는 4시, 5시, 6시의 30분에 실행됩니다. |
| / | 단계 값 | `20/15 * * * *`는 20분부터 59분까지 15분마다(20분, 35분, 50분) 실행됩니다. |

이 예는 매주 월요일부터 금요일까지 America/New_York 시간대로 오전 5시 30분에 워크플로가 실행되도록 트리거합니다.

```yaml
on:
  schedule:
    - cron: '30 5 * * 1-5'
      timezone: "America/New_York"
```

단일 워크플로를 여러 `schedule` 이벤트로 트리거할 수 있습니다. 워크플로를 트리거한 `schedule` 이벤트에는 `github.event.schedule` 컨텍스트를 통해 액세스합니다. 이 예는 매주 월요일부터 목요일까지 5:30 UTC에, 화요일과 목요일에는 17:30 UTC에 워크플로가 실행되도록 트리거하지만, 월요일과 수요일에는 `Not on Monday or Wednesday` 단계를 건너뜁니다.

```yaml
on:
  schedule:
    - cron: '30 5 * * 1,3'
    - cron: '30 5,17 * * 2,4'

jobs:
  test_schedule:
    runs-on: ubuntu-latest
    steps:
      - name: Not on Monday or Wednesday
        if: github.event.schedule != '30 5 * * 1,3'
        run: echo "This step will be skipped on Monday and Wednesday"
      - name: Every time
        run: echo "This step will always run"
```

`schedule` 이벤트에 대한 자세한 내용은 [워크플로를 트리거하는 이벤트](events-that-trigger-workflows.md#schedule)를 참고하세요.

## `on.workflow_call`

`on.workflow_call`을 사용해 재사용 가능한 워크플로의 입력과 출력을 정의합니다. 호출되는 워크플로에서 사용할 수 있는 시크릿을 매핑할 수도 있습니다. 재사용 가능한 워크플로에 대한 자세한 내용은 [워크플로 재사용하기](../../how-tos/reuse-automations/reuse-workflows.md)를 참고하세요.

## `on.workflow_call.inputs`

`workflow_call` 키워드를 사용할 때 호출하는 워크플로에서 호출되는 워크플로로 전달되는 입력을 선택적으로 지정할 수 있습니다. `workflow_call` 키워드에 대한 자세한 내용은 [워크플로를 트리거하는 이벤트](events-that-trigger-workflows.md#workflow_call)를 참고하세요.

사용 가능한 표준 입력 매개변수 외에 `on.workflow_call.inputs`에는 `type` 매개변수가 필요합니다. 자세한 내용은 [`on.workflow_call.inputs.<input_id>.type`](#onworkflow_callinputsinput_idtype)을 참고하세요.

`default` 매개변수가 설정되지 않은 경우 입력의 기본값은 부울의 경우 `false`, 숫자의 경우 `0`, 문자열의 경우 `""`입니다.

호출되는 워크플로 안에서 `inputs` 컨텍스트를 사용해 입력을 참조할 수 있습니다. 자세한 내용은 [컨텍스트 레퍼런스](contexts.md#inputs-context)를 참고하세요.

호출하는 워크플로가 호출되는 워크플로에 지정되지 않은 입력을 전달하면 오류가 발생합니다.

### `on.workflow_call.inputs`의 예

```yaml
on:
  workflow_call:
    inputs:
      username:
        description: 'A username passed from the caller workflow'
        default: 'john-doe'
        required: false
        type: string

jobs:
  print-username:
    runs-on: ubuntu-latest

    steps:
      - name: Print the input name to STDOUT
        run: echo The username is ${{ inputs.username }}
```

자세한 내용은 [워크플로 재사용하기](../../how-tos/reuse-automations/reuse-workflows.md)를 참고하세요.

## `on.workflow_call.inputs.<input_id>.type`

`on.workflow_call` 키워드에 입력이 정의된 경우 필수입니다. 이 매개변수의 값은 입력의 데이터 유형을 지정하는 문자열입니다. `boolean`, `number`, `string` 중 하나여야 합니다.

## `on.workflow_call.outputs`

호출되는 워크플로의 출력 맵입니다. 호출되는 워크플로의 출력은 호출하는 워크플로의 모든 다운스트림 작업에서 사용할 수 있습니다. 각 출력에는 식별자, 선택적 `description,` 그리고 `value.`가 있습니다. `value`는 호출되는 워크플로 안의 작업에서 나온 출력의 값으로 설정해야 합니다.

아래 예에서는 이 재사용 가능한 워크플로에 대해 `workflow_output1`과 `workflow_output2`라는 두 개의 출력이 정의되어 있습니다. 이 출력은 모두 `my_job`이라는 작업에서 나온 `job_output1`과 `job_output2`라는 출력에 매핑됩니다.

### `on.workflow_call.outputs`의 예

```yaml
on:
  workflow_call:
    # Map the workflow outputs to job outputs
    outputs:
      workflow_output1:
        description: "The first job output"
        value: ${{ jobs.my_job.outputs.job_output1 }}
      workflow_output2:
        description: "The second job output"
        value: ${{ jobs.my_job.outputs.job_output2 }}
```

작업 출력을 참조하는 방법에 대한 정보는 [`jobs.<job_id>.outputs`](#jobsjob_idoutputs)를 참고하세요. 자세한 내용은 [워크플로 재사용하기](../../how-tos/reuse-automations/reuse-workflows.md)를 참고하세요.

## `on.workflow_call.secrets`

호출되는 워크플로에서 사용할 수 있는 시크릿의 맵입니다.

호출되는 워크플로 안에서 `secrets` 컨텍스트를 사용해 시크릿을 참조할 수 있습니다.

!!! note "Note"

    중첩된 재사용 가능한 워크플로에 시크릿을 전달하는 경우 [`jobs.<job_id>.secrets`](#jobsjob_idsecrets)를 다시 사용해 시크릿을 전달해야 합니다. 자세한 내용은 [워크플로 재사용하기](../../how-tos/reuse-automations/reuse-workflows.md#passing-secrets-to-nested-workflows)를 참고하세요.

호출하는 워크플로가 호출되는 워크플로에 지정되지 않은 시크릿을 전달하면 오류가 발생합니다.

### `on.workflow_call.secrets`의 예

```yaml
on:
  workflow_call:
    secrets:
      access-token:
        description: 'A token passed from the caller workflow'
        required: false

jobs:

  pass-secret-to-action:
    runs-on: ubuntu-latest
    steps:
    # passing the secret to an action
      - name: Pass the received secret to an action
        uses: ./.github/actions/my-action
        with:
          token: ${{ secrets.access-token }}

  # passing the secret to a nested reusable workflow
  pass-secret-to-workflow:
    uses: ./.github/workflows/my-workflow
    secrets:
       token: ${{ secrets.access-token }}
```

## `on.workflow_call.secrets.<secret_id>`

시크릿과 연결할 문자열 식별자입니다.

## `on.workflow_call.secrets.<secret_id>.required`

시크릿을 제공해야 하는지 여부를 지정하는 부울입니다.

## `on.workflow_run.<branches|branches-ignore>`

`workflow_run` 이벤트를 사용할 때, 워크플로를 트리거하려면 트리거하는 워크플로가 어떤 브랜치에서 실행되어야 하는지 지정할 수 있습니다.

`branches`와 `branches-ignore` 필터는 `*`, `**`, `+`, `?`, `!` 같은 문자를 사용해 둘 이상의 브랜치 이름과 일치시키는 글롭 패턴을 받습니다. 이름에 이러한 문자가 들어 있고 문자 그대로 일치시키려면 각 특수 문자를 `\`로 *이스케이프*해야 합니다. 글롭 패턴에 대한 자세한 내용은 [GitHub Actions 워크플로 구문](#filter-pattern-cheat-sheet)을 참고하세요.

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

## `on.workflow_run.workflows`

`workflow_run` 이벤트를 사용할 때 워크플로를 트리거할 수 있는 워크플로를 지정할 수 있습니다.

`workflows` 필터는 `*`, `**`, `+`, `?`, `!` 등의 문자를 사용해 둘 이상의 워크플로 이름과 일치시키는 글롭 패턴을 허용합니다. 이름에 이러한 문자가 포함되어 있고 리터럴로 일치시키려면 이러한 특수 문자를 각각 `\`로 *이스케이프*해야 합니다. 글롭 패턴에 대한 자세한 내용은 [GitHub Actions 워크플로 구문](#filter-pattern-cheat-sheet)을 참고하세요.

예를 들어 다음 트리거가 있는 워크플로는 `Build`라는 워크플로가 실행될 때만 실행됩니다.

```yaml
on:
  workflow_run:
    workflows: ["Build"]
    types: [requested]
```

다음 트리거가 있는 워크플로는 이름이 `Build`로 시작하는 워크플로가 완료될 때만 실행됩니다.

```yaml
on:
  workflow_run:
    workflows: ["Build*"]
    types: [completed]
```

다음 트리거가 있는 워크플로는 `Build C++`라는 워크플로가 완료될 때만 실행됩니다.

```yaml
on:
  workflow_run:
    workflows: ["Build C\\+\\+"]
    types: [completed]
```

## `on.workflow_dispatch`

`workflow_dispatch` 이벤트를 사용할 때 워크플로에 전달할 입력을 선택적으로 지정할 수 있습니다.

이 트리거는 워크플로 파일이 기본 브랜치에 있을 때만 이벤트를 받습니다.

## `on.workflow_dispatch.inputs`

트리거된 워크플로는 `inputs` 컨텍스트에서 입력을 받습니다. 자세한 내용은 [컨텍스트](contexts.md#inputs-context)를 참고하세요.

!!! note "Note"

    - `workflow_dispatch`의 경우 워크플로는 `github.event.inputs` 컨텍스트에서도 입력을 받으며, 이때 모든 입력 값은 문자열입니다. `inputs` 컨텍스트에서 `boolean` 입력은 불리언이고, `number`를 포함해 선언된 다른 모든 유형은 문자열입니다. `choice` 유형은 문자열로 확인되며 선택할 수 있는 단일 옵션입니다.
    - `inputs`의 최상위 프로퍼티는 최대 25개입니다.
    - `inputs`의 최대 페이로드는 65,535자입니다.

### `on.workflow_dispatch.inputs`의 예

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

## `on.workflow_dispatch.inputs.<input_id>.required`

입력을 제공해야 하는지 여부를 지정하는 부울입니다.

## `on.workflow_dispatch.inputs.<input_id>.type`

이 매개변수의 값은 입력의 데이터 유형을 지정하는 문자열입니다. `boolean`, `choice`, `number`, `environment`, `string` 중 하나여야 합니다.

`environment` 유형은 **Run workflow** 대화 상자의 드롭다운을 기존 리포지토리 환경으로 채우고 선택한 환경 이름을 문자열로 제공합니다. `choice`와 달리 `options`를 허용하지 않습니다.

환경 입력을 선택해도 작업이 해당 환경과 연결되지는 않습니다. 의도한 사전 구성된 환경의 배포 보호 규칙을 적용하고 시크릿에 대한 액세스를 제어하려면 작업의 환경을 해당 이름으로 설정하세요. 자세한 내용은 [`jobs.<job_id>.environment`](#jobsjob_idenvironment)를 참고하세요.

## `on.workflow_dispatch.inputs.<input_id>.description`

입력 매개변수에 대한 문자열 설명입니다.

## `on.workflow_dispatch.inputs.<input_id>.default`

워크플로가 수동으로 트리거될 때 입력이 지정되지 않으면 사용되는 기본값입니다. `type: choice`인 입력의 경우 기본값은 `options`에 나열된 값 중 하나여야 합니다.

## `on.workflow_dispatch.inputs.<input_id>.options`

`type: choice`인 입력의 드롭다운 목록 옵션을 설정하는 문자열 시퀀스입니다. `options`는 `choice` 입력에만 유효합니다. 다른 유형의 입력에 `options`를 정의하는 워크플로는 유효하지 않으며 실행되지 않습니다.

## `permissions`

`permissions`를 사용해 `GITHUB_TOKEN`에 부여된 기본 권한을 수정할 수 있습니다. 필요에 따라 액세스를 추가하거나 제거해 필요한 최소한의 액세스만 허용하세요. 자세한 내용은 [워크플로에서 GITHUB_TOKEN으로 인증하기](../../tutorials/authenticate-with-github_token.md#modifying-the-permissions-for-the-github_token)를 참고하세요.

`permissions`는 워크플로의 모든 작업에 적용되도록 최상위 키로 사용하거나 특정 작업 안에서 사용할 수 있습니다. 특정 작업 안에 `permissions` 키를 추가하면 해당 작업에서 `GITHUB_TOKEN`을 사용하는 모든 액션과 실행 명령이 지정한 액세스 권한을 얻습니다. 자세한 내용은 [`jobs.<job_id>.permissions`](#jobsjob_idpermissions)를 참고하세요.

조직 소유자는 리포지토리 수준에서 `GITHUB_TOKEN`의 쓰기 액세스를 제한할 수 있습니다. 자세한 내용은 [조직의 GitHub Actions 비활성화 또는 제한하기](https://docs.github.com/en/organizations/managing-organization-settings/disabling-or-limiting-github-actions-for-your-organization#setting-the-permissions-of-the-github_token-for-your-organization)를 참고하세요.

워크플로가 [`pull_request_target`](events-that-trigger-workflows.md#pull_request_target) 이벤트로 트리거되면 공개 포크에서 트리거된 경우에도 `GITHUB_TOKEN`에 리포지토리 읽기/쓰기 권한이 부여됩니다. 자세한 내용은 [워크플로를 트리거하는 이벤트](events-that-trigger-workflows.md#pull_request_target)를 참고하세요.

아래 표에 표시된 사용 가능한 각 권한에 대해 `read`(해당하는 경우), `write`, `none` 중 하나의 액세스 수준을 할당할 수 있습니다. `write`에는 `read`가 포함됩니다. 이러한 권한 중 하나라도 액세스를 지정하면 지정하지 않은 모든 권한은 `none`으로 설정됩니다.

사용 가능한 권한과 각 권한이 액션에 허용하는 작업의 세부 정보는 다음과 같습니다.

| 권한 | `GITHUB_TOKEN`을 사용하는 액션에 허용되는 작업 |
| --- | --- |
|  `actions` | GitHub Actions를 다룹니다. 예를 들어 `actions: write`는 액션이 워크플로 실행을 취소하도록 허용합니다. 자세한 내용은 [GitHub Apps에 필요한 권한](https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps?apiVersion=2022-11-28#repository-permissions-for-actions)을 참고하세요. |
|  |
|  `artifact-metadata` | 아티팩트 메타데이터를 다룹니다. 예를 들어 `artifact-metadata: write`는 액션이 빌드 아티팩트를 대신해 스토리지 기록을 만들도록 허용합니다. 자세한 내용은 [아티팩트 메타데이터용 REST API 엔드포인트](https://docs.github.com/en/rest/orgs/artifact-metadata?apiVersion=2022-11-28)를 참고하세요. |
|  |
|  |
|  `attestations` | 아티팩트 증명을 다룹니다. 예를 들어 `attestations: write`는 액션이 빌드의 아티팩트 증명을 생성하도록 허용합니다. 자세한 내용은 [아티팩트 증명으로 빌드 출처 확립하기](../../how-tos/secure-your-work/use-artifact-attestations/use-artifact-attestations.md)를 참고하세요. |
|  |
|  `checks` | 검사 실행과 검사 도구 모음을 다룹니다. 예를 들어 `checks: write`는 액션이 검사 실행을 만들도록 허용합니다. 자세한 내용은 [GitHub Apps에 필요한 권한](https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps?apiVersion=2022-11-28#repository-permissions-for-checks)을 참고하세요. |
|  |
|  `code-quality` | 코드 품질을 다룹니다. 예를 들어 `code-quality: write`는 액션이 코드 커버리지 보고서를 업로드하도록 허용합니다. 자세한 내용은 [GitHub Code Quality](https://docs.github.com/en/code-security/concepts/code-quality/code-quality)를 참고하세요. |
|  |
|  `contents` | 리포지토리의 콘텐츠를 다룹니다. 예를 들어 `contents: read`는 액션이 커밋을 나열하도록 허용하고 `contents: write`는 액션이 릴리스를 만들도록 허용합니다. 자세한 내용은 [GitHub Apps에 필요한 권한](https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps?apiVersion=2022-11-28#repository-permissions-for-contents)을 참고하세요. |
|  |
|  `copilot-requests` | Copilot 요청을 보냅니다. 예를 들어 `copilot-requests: write`는 조직의 청구 정책이 허용하는 경우 조직 소유 리포지토리의 워크플로가 `GITHUB_TOKEN`으로 Copilot CLI를 사용하도록 허용합니다. `write`와 `none`만 지원됩니다. [GITHUB_TOKEN으로 GitHub Actions에서 Copilot CLI 사용하기](https://docs.github.com/en/copilot/how-tos/copilot-cli/use-copilot-cli-in-actions)를 참고하세요. |
|  |
|  `deployments` | 배포를 다룹니다. 예를 들어 `deployments: write`는 액션이 새 배포를 만들도록 허용합니다. 자세한 내용은 [GitHub Apps에 필요한 권한](https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps?apiVersion=2022-11-28#repository-permissions-for-deployments)을 참고하세요. |
|  `discussions` | GitHub Discussions를 다룹니다. 예를 들어 `discussions: write`는 액션이 토론을 닫거나 삭제하도록 허용합니다. 자세한 내용은 [Discussions용 GraphQL API 사용하기](https://docs.github.com/en/graphql/guides/using-the-graphql-api-for-discussions)를 참고하세요. |
|  |
|  `id-token` | OpenID Connect(OIDC) 토큰을 가져옵니다. 이를 위해서는 `id-token: write`가 필요합니다. 자세한 내용은 [OpenID Connect](../../concepts/security/openid-connect.md#updating-your-workflows-for-oidc)를 참고하세요. |
|  |
|  `issues` | 이슈를 다룹니다. 예를 들어 `issues: write`는 액션이 이슈에 댓글을 추가하도록 허용합니다. 자세한 내용은 [GitHub Apps에 필요한 권한](https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps?apiVersion=2022-11-28#repository-permissions-for-issues)을 참고하세요. |
|  `packages` | GitHub Packages를 다룹니다. 예를 들어 `packages: write`는 액션이 GitHub Packages에 패키지를 업로드하고 게시하도록 허용합니다. 자세한 내용은 [GitHub Packages 권한 소개](https://docs.github.com/en/packages/learn-github-packages/about-permissions-for-github-packages#about-scopes-and-permissions-for-package-registries)를 참고하세요. |
|  `pages` | GitHub Pages를 다룹니다. 예를 들어 `pages: write`는 액션이 GitHub Pages 빌드를 요청하도록 허용합니다. 자세한 내용은 [GitHub Apps에 필요한 권한](https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps?apiVersion=2022-11-28#repository-permissions-for-pages)을 참고하세요. |
|  `pull-requests` | 풀 리퀘스트를 다룹니다. 예를 들어 `pull-requests: write`는 액션이 풀 리퀘스트에 레이블을 추가하도록 허용합니다. 자세한 내용은 [GitHub Apps에 필요한 권한](https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps?apiVersion=2022-11-28#repository-permissions-for-pull-requests)을 참고하세요. |
|  `security-events` | GitHub 코드 스캐닝 경고를 다룹니다. 예를 들어 `security-events: read`는 액션이 리포지토리의 코드 스캐닝 경고를 나열하도록 허용하고 `security-events: write`는 액션이 코드 스캐닝 경고의 상태를 업데이트하도록 허용합니다. 자세한 내용은 ["Code scanning alerts"에 대한 리포지토리 권한](https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps?apiVersion=2022-11-28#repository-permissions-for-code-scanning-alerts)을 참고하세요. <br><br> Dependabot 경고에는 `vulnerability-alerts` 권한을 사용하세요. 시크릿 스캐닝 경고는 이 권한으로 읽을 수 없으며 GitHub App이나 개인용 액세스 토큰이 필요합니다. 자세한 내용은 "Permissions required for GitHub Apps"의 ["Secret scanning alerts"에 대한 리포지토리 권한](https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps?apiVersion=2022-11-28#repository-permissions-for-secret-scanning-alerts)을 참고하세요. |
| `statuses` | 커밋 상태를 다룹니다. 예를 들어 `statuses:read`는 액션이 지정된 참조에 대한 커밋 상태를 나열하도록 허용합니다. 자세한 내용은 [GitHub Apps에 필요한 권한](https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps?apiVersion=2022-11-28#repository-permissions-for-commit-statuses)을 참고하세요. |
|  |
|  `vulnerability-alerts` | Dependabot 경고를 읽습니다. 예를 들어 `vulnerability-alerts: read`는 액션이 리포지토리의 Dependabot 경고를 나열하도록 허용합니다. `read`와 `none`만 지원되며 `write`는 유효하지 않습니다. `write-all`이나 `read-all`을 사용하면 `vulnerability-alerts`가 자동으로 `read`로 포함됩니다. 자세한 내용은 ["Dependabot alerts"에 대한 리포지토리 권한](https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps?apiVersion=2022-11-28#repository-permissions-for-dependabot-alerts)을 참고하세요. |
|  |

### `GITHUB_TOKEN` 범위에 대한 액세스 정의하기

`permissions` 키 안에서 사용 가능한 권한의 값으로 `read`, `write` 또는 `none`을 지정해 `GITHUB_TOKEN`이 허용할 액세스를 정의할 수 있습니다.

```yaml
permissions:
  actions: read|write|none
  artifact-metadata: read|write|none
  attestations: read|write|none
  checks: read|write|none
  code-quality: read|write|none
  contents: read|write|none
  copilot-requests: write|none
  deployments: read|write|none
  id-token: write|none
  issues: read|write|none
  discussions: read|write|none
  packages: read|write|none
  pages: read|write|none
  pull-requests: read|write|none

  security-events: read|write|none
  statuses: read|write|none
  vulnerability-alerts: read|none
```

이러한 권한 중 하나라도 액세스를 지정하면 지정하지 않은 모든 권한은 `none`으로 설정됩니다.

다음 구문을 사용해 사용 가능한 모든 권한에 대해 `read-all` 또는 `write-all` 액세스 중 하나를 정의할 수 있습니다.

```yaml
permissions: read-all
```

```yaml
permissions: write-all
```

다음 구문을 사용해 사용 가능한 모든 권한을 비활성화할 수 있습니다.

```yaml
permissions: {}
```

#### 포크된 리포지토리에서 권한 변경하기

`permissions` 키를 사용해 포크된 리포지토리의 읽기 권한을 추가하고 제거할 수 있지만 일반적으로 쓰기 액세스 권한은 부여할 수 없습니다. 이 동작의 예외는 관리자 사용자가 GitHub Actions 설정에서 **Send write tokens to workflows from pull requests** 옵션을 선택한 경우입니다. 자세한 내용은 [리포지토리의 GitHub Actions 설정 관리하기](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository#enabling-workflows-for-forks-of-private-repositories)를 참고하세요.

### 워크플로 작업의 권한이 계산되는 방식

`GITHUB_TOKEN`의 권한은 처음에 엔터프라이즈, 조직 또는 리포지토리의 기본 설정으로 설정됩니다. 이러한 수준 중 어느 하나에서 기본값이 제한된 권한으로 설정되어 있으면 관련 리포지토리에 적용됩니다. 예를 들어 조직 수준에서 제한된 기본값을 선택하면 해당 조직의 모든 리포지토리가 제한된 권한을 기본값으로 사용합니다. 그런 다음 권한은 워크플로 파일 안의 구성에 따라 먼저 워크플로 수준에서, 그다음 작업 수준에서 조정됩니다. 마지막으로, 워크플로가 포크된 리포지토리에서 `pull_request_target`이 아닌 풀 리퀘스트 이벤트로 트리거되었고 **Send write tokens to workflows from pull requests** 설정이 선택되어 있지 않으면 모든 쓰기 권한이 읽기 전용으로 변경되도록 권한이 조정됩니다.

### 워크플로의 모든 작업에 대한 `GITHUB_TOKEN` 권한 설정하기

설정이 워크플로의 모든 작업에 적용되도록 워크플로의 최상위 수준에 `permissions`를 지정할 수 있습니다.

#### 예: 전체 워크플로에 대한 `GITHUB_TOKEN` 권한 설정하기

이 예는 워크플로의 모든 작업에 적용될 `GITHUB_TOKEN`의 권한을 설정하는 것을 보여 줍니다. 모든 권한에 읽기 액세스가 부여됩니다.

```yaml
name: "My workflow"

on: [ push ]

permissions: read-all

jobs:
  ...
```

### 포크된 리포지토리에 `permissions` 키 사용하기

`permissions` 키를 사용해 포크된 리포지토리의 `read` 권한을 추가하고 제거할 수 있지만 일반적으로 `write` 액세스 권한은 부여할 수 없습니다. 이 동작의 예외는 관리자 사용자가 GitHub Actions 설정에서 **Send write tokens to workflows from pull requests** 옵션을 선택한 경우입니다. 자세한 내용은 [리포지토리의 GitHub Actions 설정 관리하기](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository#enabling-workflows-for-forks-of-private-repositories)를 참고하세요.

### Dependabot으로 트리거된 워크플로 실행의 권한

기본적으로 Dependabot 풀 리퀘스트로 트리거된 워크플로 실행은 읽기 전용 `GITHUB_TOKEN`을 사용하며 Dependabot 시크릿 이외의 시크릿에 액세스할 수 없습니다. 워크플로에서 `permissions` 키를 사용해 토큰의 액세스를 늘릴 수 있습니다. 자세한 내용은 [GitHub Actions에서 Dependabot 문제 해결하기](https://docs.github.com/en/code-security/reference/supply-chain-security/troubleshoot-dependabot/dependabot-on-actions)를 참고하세요. 이러한 워크플로를 안전하게 유지하는 전략에 대한 정보는 [안전한 사용 레퍼런스](../security/secure-use.md)를 참고하세요.

## `env`

워크플로에 있는 모든 작업의 단계에서 사용할 수 있는 변수의 `map`입니다. 단일 작업의 단계나 단일 단계에서만 사용할 수 있는 변수를 설정할 수도 있습니다. 자세한 내용은 [`jobs.<job_id>.env`](#jobsjob_idenv)와 [`jobs.<job_id>.steps[*].env`](#jobsjob_idstepsenv)를 참고하세요.

`env` 맵의 변수는 맵의 다른 변수를 사용해 정의할 수 없습니다.

같은 이름으로 둘 이상의 환경 변수가 정의되어 있으면 GitHub는 가장 구체적인 변수를 사용합니다. 예를 들어 단계에 정의된 환경 변수는 단계가 실행되는 동안 같은 이름의 작업 및 워크플로 환경 변수를 재정의합니다. 작업에 정의된 환경 변수는 작업이 실행되는 동안 같은 이름의 워크플로 변수를 재정의합니다.

### `env`의 예

```yaml
env:
  SERVER: production
```

## `defaults`

`defaults`를 사용해 워크플로의 모든 작업에 적용되는 기본 설정의 `map`을 만듭니다. 한 작업에서만 사용할 수 있는 기본 설정도 설정할 수 있습니다. 자세한 내용은 [`jobs.<job_id>.defaults`](#jobsjob_iddefaults)를 참고하세요.

같은 이름의 기본 설정이 둘 이상 정의되어 있으면 GitHub는 가장 구체적인 기본 설정을 사용합니다. 예를 들어 작업에 정의된 기본 설정은 워크플로에 정의된 같은 이름의 기본 설정을 재정의합니다.

## `defaults.run`

`defaults.run`을 사용해 워크플로의 모든 [`run`](#jobsjob_idstepsrun) 단계에 기본 `shell`과 `working-directory` 옵션을 제공할 수 있습니다. 한 작업에서만 사용할 수 있는 `run`의 기본 설정도 설정할 수 있습니다. 자세한 내용은 [`jobs.<job_id>.defaults.run`](#jobsjob_iddefaultsrun)을 참고하세요. 이 키워드에서는 컨텍스트나 표현식을 사용할 수 없습니다.

같은 이름의 기본 설정이 둘 이상 정의되어 있으면 GitHub는 가장 구체적인 기본 설정을 사용합니다. 예를 들어 작업에 정의된 기본 설정은 워크플로에 정의된 같은 이름의 기본 설정을 재정의합니다.

### 예제: 기본 셸과 작업 디렉터리 설정하기

```yaml
defaults:
  run:
    shell: bash
    working-directory: ./scripts
```

## `defaults.run.shell`

`shell`을 사용해 단계의 `shell`을 정의합니다. 이 키워드는 여러 컨텍스트를 참조할 수 있습니다. 자세한 내용은 [컨텍스트](contexts.md#context-availability)를 참고하세요.

| 지원되는 플랫폼 | `shell` 매개변수 | 설명 | 내부적으로 실행되는 명령 |
| ------------------ | ----------------- | ---------- | ----------------------------------------------- |
| Linux / macOS | 지정되지 않음 | Windows가 아닌 플랫폼의 기본 셸입니다. `bash`가 명시적으로 지정된 경우와 다른 명령을 실행한다는 점에 유의하세요. 경로에서 `bash`를 찾을 수 없으면 `sh`로 처리됩니다. | `bash -e {0}` |
| 모두 | `bash` | Windows가 아닌 플랫폼의 기본 셸이며 `sh`로 대체됩니다. Windows에서 bash 셸을 지정하면 Git for Windows에 포함된 bash 셸이 사용됩니다. | `bash --noprofile --norc -eo pipefail {0}` |
| 모두 | `pwsh` | PowerShell Core입니다. GitHub는 스크립트 이름에 `.ps1` 확장자를 추가합니다. | `pwsh -command ". '{0}'"` |
| 모두 | `python` | python 명령을 실행합니다. | `python {0}` |
| Linux / macOS | `sh` | 셸이 제공되지 않고 경로에서 `bash`를 찾을 수 없는 경우 Windows가 아닌 플랫폼의 대체 동작입니다. | `sh -e {0}` |
| Windows | `cmd` | GitHub는 스크립트 이름에 `.cmd` 확장자를 추가하고 `{0}`을 대체합니다. | `%ComSpec% /D /E:ON /V:OFF /S /C "CALL "{0}""`. |
| Windows | `pwsh` | Windows에서 사용되는 기본 셸입니다. PowerShell Core입니다. GitHub는 스크립트 이름에 `.ps1` 확장자를 추가합니다. 자체 호스팅 Windows 러너에 *PowerShell Core*가 설치되어 있지 않으면 대신 *PowerShell Desktop*이 사용됩니다. | `pwsh -command ". '{0}'"`. |
| Windows | `powershell` | PowerShell Desktop입니다. GitHub는 스크립트 이름에 `.ps1` 확장자를 추가합니다. | `powershell -command ". '{0}'"`. |

같은 이름의 기본 설정이 둘 이상 정의되어 있으면 GitHub는 가장 구체적인 기본 설정을 사용합니다. 예를 들어 작업에 정의된 기본 설정은 워크플로에 정의된 같은 이름의 기본 설정을 재정의합니다.

## `defaults.run.working-directory`

`working-directory`를 사용해 단계의 `shell`에 대한 작업 디렉터리를 정의합니다. 이 키워드는 여러 컨텍스트를 참조할 수 있습니다. 자세한 내용은 [컨텍스트](contexts.md#context-availability)를 참고하세요.

!!! tip "Tip"

    할당한 `working-directory`가 셸을 실행하기 전에 러너에 존재하는지 확인하세요.
    같은 이름으로 둘 이상의 기본 설정이 정의되어 있으면 GitHub는 가장 구체적인 기본 설정을 사용합니다. 예를 들어 작업에 정의된 기본 설정은 워크플로에 정의된 같은 이름의 기본 설정을 재정의합니다.

## `concurrency`

`concurrency`를 사용해 같은 동시성 그룹을 사용하는 작업이나 워크플로가 한 번에 하나만 실행되도록 합니다. 동시성 그룹은 임의의 문자열이나 표현식일 수 있습니다. 표현식은 [`github`](contexts.md#github-context), [`inputs`](contexts.md#inputs-context), [`vars`](contexts.md#vars-context) 컨텍스트만 사용할 수 있습니다. 표현식에 대한 자세한 내용은 [워크플로와 액션에서 표현식 평가하기](expressions.md)를 참고하세요.

작업 수준에서도 `concurrency`를 지정할 수 있습니다. 자세한 내용은 [`jobs.<job_id>.concurrency`](#jobsjob_idconcurrency)를 참고하세요.

즉, 동시성 그룹에서 실행 중인 작업이나 워크플로는 언제나 최대 하나입니다. 동시 작업이나 워크플로가 대기열에 들어갈 때 리포지토리에서 같은 동시성 그룹을 사용하는 다른 작업이나 워크플로가 진행 중이면, 대기열에 들어간 작업이나 워크플로는 `pending` 상태가 됩니다. 기본적으로 같은 동시성 그룹에 이미 있는 `pending` 작업이나 워크플로는 취소되고, 새로 대기열에 들어간 작업이나 워크플로가 그 자리를 차지합니다.

같은 동시성 그룹에서 현재 실행 중인 작업이나 워크플로도 취소하려면 `cancel-in-progress: true`를 지정합니다. 같은 동시성 그룹에서 현재 실행 중인 작업이나 워크플로를 조건에 따라 취소하려면, 허용되는 표현식 컨텍스트를 사용해 `cancel-in-progress`를 표현식으로 지정할 수 있습니다.

같은 동시성 그룹에서 둘 이상의 `pending` 작업이나 워크플로 실행이 대기할 수 있게 하려면 선택적인 `queue` 프로퍼티를 사용합니다. `queue` 프로퍼티는 다음 값을 받습니다.

- `single`(기본값): 동시성 그룹에서 최대 하나의 작업이나 워크플로 실행만 `pending` 상태일 수 있습니다. 새 작업이나 워크플로 실행이 대기열에 들어가면, 같은 그룹에 있던 `pending` 작업이나 워크플로 실행은 취소되고 새것으로 대체됩니다.
- `max`: 동시성 그룹에서 최대 100개의 작업이나 워크플로 실행이 `pending` 상태일 수 있습니다. 대기열이 가득 차면 추가되는 작업이나 워크플로 실행은 취소됩니다.

`queue: max`와 `cancel-in-progress: true`의 조합은 허용되지 않으며 워크플로 유효성 검사 오류가 발생합니다.

!!! note "Note"

    - 동시성 그룹 이름은 대소문자를 구분하지 않습니다. 예를 들어 `prod`와 `Prod`는 같은 동시성 그룹으로 취급됩니다.
    - 같은 동시성 그룹에 있는 작업이나 워크플로 실행은 각 워크플로가 디스패치된 시각이 아니라 동시성 그룹에서 대기를 시작한 시각에 따라 선입선출(FIFO) 순서로 처리됩니다. 작업이나 실행이 실제로 시작되는 시각은 달라질 수 있으므로 순서는 보장되지 않습니다.

### 예제: 동시성과 기본 동작 사용하기

GitHub Actions의 기본 동작은 여러 작업이나 워크플로 실행이 동시에 실행되도록 허용하는 것입니다. `concurrency` 키워드를 사용하면 워크플로 실행의 동시성을 제어할 수 있습니다.

예를 들어 트리거 조건을 정의한 바로 뒤에 `concurrency` 키워드를 사용해 특정 브랜치에 대한 전체 워크플로 실행의 동시성을 제한할 수 있습니다.

```yaml
on:
  push:
    branches:
      - main

concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true
```

작업 수준에서 `concurrency` 키워드를 사용해 워크플로 안의 작업 동시성을 제한할 수도 있습니다.

```yaml
on:
  push:
    branches:
      - main

jobs:
  job-1:
    runs-on: ubuntu-latest
    concurrency:
      group: example-group
      cancel-in-progress: true
```

### 예제: 동시성 그룹

동시성 그룹은 같은 동시성 키를 공유하는 워크플로 실행이나 작업의 실행을 관리하고 제한하는 방법을 제공합니다.

`concurrency` 키는 워크플로나 작업을 동시성 그룹으로 묶는 데 사용합니다. `concurrency` 키를 정의하면 GitHub Actions는 그 키를 사용하는 워크플로나 작업이 언제나 하나만 실행되게 합니다. 같은 `concurrency` 키로 새 워크플로 실행이나 작업이 시작되면, GitHub Actions는 그 키로 이미 실행 중인 워크플로나 작업을 취소합니다. `concurrency` 키는 하드코딩된 문자열이거나, 컨텍스트 변수가 포함된 동적 표현식일 수 있습니다.

워크플로나 작업이 동시성 그룹의 일부가 되도록 워크플로에 동시성 조건을 정의할 수 있습니다.

즉, 워크플로 실행이나 작업이 시작되면 GitHub는 같은 동시성 그룹에서 이미 진행 중인 워크플로 실행이나 작업을 취소합니다. 스테이징 환경에 배포하는 데 사용하는 것과 같은 특정 워크플로나 작업 모음이 병렬로 실행되지 않게 해, 충돌을 일으키거나 필요 이상으로 많은 리소스를 소비할 수 있는 동작을 막고 싶을 때 유용합니다.

이 예제에서 `job-1`은 `staging_environment`라는 동시성 그룹의 일부입니다. 따라서 `job-1`의 새 실행이 트리거되면 `staging_environment` 동시성 그룹에서 이미 진행 중인 같은 작업의 실행은 모두 취소됩니다.

```yaml
jobs:
  job-1:
    runs-on: ubuntu-latest
    concurrency:
      group: staging_environment
      cancel-in-progress: true
```

또는 워크플로에서 `concurrency: ci-${{ github.ref }}`와 같은 동적 표현식을 사용하면, 워크플로나 작업은 `ci-` 뒤에 워크플로를 트리거한 브랜치나 태그의 참조가 붙은 이름의 동시성 그룹에 속하게 됩니다. 이 예제에서 이전 실행이 아직 진행 중일 때 main 브랜치에 새 커밋을 푸시하면, 이전 실행은 취소되고 새 실행이 시작됩니다.

```yaml
on:
  push:
    branches:
      - main

concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true
```

### 예제: 대기 중인 실행 여러 개를 대기열에 넣기

기본적으로 동시성 그룹에서는 한 번에 하나의 작업이나 워크플로 실행만 `pending` 상태일 수 있습니다. 여러 실행을 취소하지 않고 대기열에 넣으려면 `queue: max`를 설정합니다. `queue: max`를 사용하면 최대 100개의 작업이나 워크플로 실행이 동시성 그룹에서 대기할 수 있으며, 대기열이 가득 차면 추가되는 실행은 취소됩니다.

예를 들어 다음 워크플로는 `production` 환경에 대한 배포를 대기열에 넣고, 각 실행이 동시성 그룹에서 대기를 시작한 시각에 따라 순서대로 한 번에 하나씩 처리합니다.

```yaml
on:
  push:
    branches:
      - main

concurrency:
  group: production-deploy
  queue: max
```

`queue: max`는 `cancel-in-progress: true`와 결합할 수 없습니다. 두 옵션이 진행 중인 실행을 처리하는 방식에 대해 서로 충돌하는 동작을 나타내기 때문입니다.

### 예제: 동시성을 사용해 진행 중인 작업이나 실행 취소하기

GitHub Actions에서 동시성을 사용해 진행 중인 작업이나 실행을 취소하려면, `cancel-in-progress` 옵션을 `true`로 설정한 `concurrency` 키를 사용할 수 있습니다.

```yaml
concurrency:
  group: ${{ github.ref }}
  cancel-in-progress: true
```

이 예제에서 특정 동시성 그룹을 정의하지 않으면 GitHub Actions는 진행 중인 작업이나 워크플로의 *모든* 실행을 취소합니다.

### 예제: 대체 값 사용하기

특정 이벤트에만 정의되는 프로퍼티로 그룹 이름을 만든다면 대체 값을 사용할 수 있습니다. 예를 들어 `github.head_ref`는 `pull_request` 이벤트에만 정의됩니다. 워크플로가 `pull_request` 이벤트 외에 다른 이벤트에도 반응한다면, 구문 오류를 피하기 위해 대체 값을 제공해야 합니다. 다음 동시성 그룹은 `pull_request` 이벤트에서만 진행 중인 작업이나 실행을 취소합니다. `github.head_ref`가 정의되지 않으면 동시성 그룹은 실행 ID를 대체 값으로 사용하며, 실행 ID는 고유하고 해당 실행에 항상 정의되어 있습니다.

```yaml
concurrency:
  group: ${{ github.head_ref || github.run_id }}
  cancel-in-progress: true
```

### 예제: 현재 워크플로의 진행 중인 작업이나 실행만 취소하기

같은 리포지토리에 워크플로가 여러 개 있다면, 다른 워크플로의 진행 중인 작업이나 실행이 취소되지 않도록 동시성 그룹 이름이 워크플로마다 고유해야 합니다. 그렇지 않으면 워크플로와 관계없이 이전에 진행 중이거나 대기 중이던 작업이 모두 취소됩니다.

같은 워크플로의 진행 중인 실행만 취소하려면 `github.workflow` 프로퍼티를 사용해 동시성 그룹을 만들 수 있습니다.

```yaml
concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true
```

### 예제: 특정 브랜치에서 진행 중인 작업만 취소하기

특정 브랜치에서는 진행 중인 작업을 취소하고 다른 브랜치에서는 취소하지 않으려면, `cancel-in-progress`에 조건 표현식을 사용할 수 있습니다. 예를 들어 개발 브랜치에서는 진행 중인 작업을 취소하고 릴리스 브랜치에서는 취소하지 않으려는 경우에 사용할 수 있습니다.

릴리스 브랜치에서 실행 중이 아닐 때 같은 워크플로의 진행 중인 실행만 취소하려면, `cancel-in-progress`를 다음과 비슷한 표현식으로 설정할 수 있습니다.

```yaml
concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: ${{ !contains(github.ref, 'release/')}}
```

이 예제에서 `release/1.2.3` 브랜치에 여러 번 푸시해도 진행 중인 실행은 취소되지 않습니다. `main` 같은 다른 브랜치에 푸시하면 진행 중인 실행이 취소됩니다.

## `cache-mode`

`cache-mode`를 사용해 워크플로의 작업에 부여되는 GitHub Actions 캐시 액세스 수준을 제어합니다. 최상위 수준에서 `cache-mode`를 설정하면 작업이 [`jobs.<job_id>.cache-mode`](#jobsjob_idcache-mode)로 재정의하지 않는 한 워크플로의 모든 작업에 적용됩니다.

액세스는 범위가 지정된 캐시 토큰으로 적용되므로 작업은 부여된 모드를 넘어 캐시를 복원하거나 저장할 수 없습니다. `cache-mode`는 다음 값을 허용합니다.

| 값 | 캐시 복원 | 캐시 저장 |
| ----- | --- | --- |
| `read` | 예 | 아니요 |
| `write` | 예 | 예 |
| `write-only` | 아니요 | 예 |
| `none` | 아니요 | 아니요 |

`cache-mode`를 생략하면 트리거 유형에 따라 `read` 또는 `write` 기본값이 사용됩니다. 트리거에 따라 달라지는 유효 기본값은 [종속성 캐싱 레퍼런스](dependency-caching.md#defaults)를 참고하세요.

!!! warning "Warning"

    신뢰도가 낮은 트리거에 `cache-mode: write`나 `cache-mode: write-only`를 명시적으로 선언하면 안전한 기본값인 읽기 전용 캐시 제한을 우회해 캐시 포이즈닝 위험이 다시 발생할 수 있습니다. 안내와 완화 방법은 [종속성 캐싱 레퍼런스](dependency-caching.md#bypassing-the-default-untrusted-trigger-cache-restriction)를 참고하세요.

유효 모드에서 허용되지 않는 캐시 작업이면 캐시 단계는 정보 메시지를 로그에 기록하고 계속 진행합니다. 작업과 워크플로는 실패하지 않습니다. 건너뛴 복원은 캐시 미스로 처리되고 건너뛴 저장은 단순히 수행되지 않습니다. 자세한 내용은 [종속성 캐싱 레퍼런스](dependency-caching.md#controlling-cache-access-with-cache-mode)를 참고하세요.

### `cache-mode`의 예

```yaml
cache-mode: read

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: actions/cache@v4
        with:
          path: ~/.npm
          key: npm-${{ hashFiles('**/package-lock.json') }}
```

## `jobs`

워크플로 실행은 하나 이상의 `jobs`로 구성되며 기본적으로 병렬로 실행됩니다. 작업을 순차적으로 실행하려면 `jobs.<job_id>.needs` 키워드를 사용해 다른 작업에 대한 종속성을 정의하면 됩니다.

각 작업은 `runs-on`으로 지정된 러너 환경에서 실행됩니다.

워크플로 사용 제한 범위 안에 있는 한 작업을 무제한으로 실행할 수 있습니다. 자세한 내용은 GitHub 호스팅 러너의 경우 [청구와 사용량](../../concepts/billing-and-usage.md)을, 자체 호스팅 러너 사용 제한의 경우 [Actions 제한](../limits.md)을 참고하세요.

워크플로 실행에서 실행 중인 작업의 고유 식별자를 찾아야 하는 경우 GitHub API를 사용할 수 있습니다. 자세한 내용은 [GitHub Actions용 REST API 엔드포인트](https://docs.github.com/en/rest/actions#workflow-jobs)를 참고하세요.

## `jobs.<job_id>`

`jobs.<job_id>`를 사용해 작업에 고유한 식별자를 부여합니다. 키 `job_id`는 문자열이고 그 값은 작업 구성 데이터의 맵입니다. `<job_id>`는 `jobs` 객체에서 고유한 문자열로 바꿔야 합니다. `<job_id>`는 문자나 `_`로 시작해야 하며, 영숫자, `-`, `_`만 포함할 수 있습니다.

### 예제: 작업 만들기

이 예제에서는 두 개의 작업을 만들었으며, `job_id` 값은 `my_first_job`과 `my_second_job`입니다.

```yaml
jobs:
  my_first_job:
    name: My first job
  my_second_job:
    name: My second job
```

## `jobs.<job_id>.name`

`jobs.<job_id>.name`을 사용해 GitHub UI에 표시되는 작업의 이름을 설정합니다.

## `jobs.<job_id>.permissions`

특정 작업의 경우 `jobs.<job_id>.permissions`를 사용해 `GITHUB_TOKEN`에 부여된 기본 권한을 수정할 수 있습니다. 필요에 따라 액세스를 추가하거나 제거해 필요한 최소한의 액세스만 허용하세요. 자세한 내용은 [워크플로에서 GITHUB_TOKEN으로 인증하기](../../tutorials/authenticate-with-github_token.md#modifying-the-permissions-for-the-github_token)를 참고하세요.

작업 정의 안에 권한을 지정하면 필요한 경우 각 작업에 대해 `GITHUB_TOKEN`의 권한 집합을 다르게 구성할 수 있습니다. 또는 워크플로의 모든 작업에 대한 권한을 지정할 수 있습니다. 워크플로 수준에서 권한을 정의하는 방법에 대한 정보는 [`permissions`](#permissions)를 참고하세요.

아래 표에 표시된 사용 가능한 각 권한에 대해 `read`(해당하는 경우), `write`, `none` 중 하나의 액세스 수준을 할당할 수 있습니다. `write`에는 `read`가 포함됩니다. 이러한 권한 중 하나라도 액세스를 지정하면 지정하지 않은 모든 권한은 `none`으로 설정됩니다.

사용 가능한 권한과 각 권한이 액션에 허용하는 작업의 세부 정보는 다음과 같습니다.

| 권한 | `GITHUB_TOKEN`을 사용하는 액션에 허용되는 작업 |
| --- | --- |
|  `actions` | GitHub Actions를 다룹니다. 예를 들어 `actions: write`는 액션이 워크플로 실행을 취소하도록 허용합니다. 자세한 내용은 [GitHub Apps에 필요한 권한](https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps?apiVersion=2022-11-28#repository-permissions-for-actions)을 참고하세요. |
|  |
|  `artifact-metadata` | 아티팩트 메타데이터를 다룹니다. 예를 들어 `artifact-metadata: write`는 액션이 빌드 아티팩트를 대신해 스토리지 기록을 만들도록 허용합니다. 자세한 내용은 [아티팩트 메타데이터용 REST API 엔드포인트](https://docs.github.com/en/rest/orgs/artifact-metadata?apiVersion=2022-11-28)를 참고하세요. |
|  |
|  |
|  `attestations` | 아티팩트 증명을 다룹니다. 예를 들어 `attestations: write`는 액션이 빌드의 아티팩트 증명을 생성하도록 허용합니다. 자세한 내용은 [아티팩트 증명으로 빌드 출처 확립하기](../../how-tos/secure-your-work/use-artifact-attestations/use-artifact-attestations.md)를 참고하세요. |
|  |
|  `checks` | 검사 실행과 검사 도구 모음을 다룹니다. 예를 들어 `checks: write`는 액션이 검사 실행을 만들도록 허용합니다. 자세한 내용은 [GitHub Apps에 필요한 권한](https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps?apiVersion=2022-11-28#repository-permissions-for-checks)을 참고하세요. |
|  |
|  `code-quality` | 코드 품질을 다룹니다. 예를 들어 `code-quality: write`는 액션이 코드 커버리지 보고서를 업로드하도록 허용합니다. 자세한 내용은 [GitHub Code Quality](https://docs.github.com/en/code-security/concepts/code-quality/code-quality)를 참고하세요. |
|  |
|  `contents` | 리포지토리의 콘텐츠를 다룹니다. 예를 들어 `contents: read`는 액션이 커밋을 나열하도록 허용하고 `contents: write`는 액션이 릴리스를 만들도록 허용합니다. 자세한 내용은 [GitHub Apps에 필요한 권한](https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps?apiVersion=2022-11-28#repository-permissions-for-contents)을 참고하세요. |
|  |
|  `copilot-requests` | Copilot 요청을 보냅니다. 예를 들어 `copilot-requests: write`는 조직의 청구 정책이 허용하는 경우 조직 소유 리포지토리의 워크플로가 `GITHUB_TOKEN`으로 Copilot CLI를 사용하도록 허용합니다. `write`와 `none`만 지원됩니다. [GITHUB_TOKEN으로 GitHub Actions에서 Copilot CLI 사용하기](https://docs.github.com/en/copilot/how-tos/copilot-cli/use-copilot-cli-in-actions)를 참고하세요. |
|  |
|  `deployments` | 배포를 다룹니다. 예를 들어 `deployments: write`는 액션이 새 배포를 만들도록 허용합니다. 자세한 내용은 [GitHub Apps에 필요한 권한](https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps?apiVersion=2022-11-28#repository-permissions-for-deployments)을 참고하세요. |
|  `discussions` | GitHub Discussions를 다룹니다. 예를 들어 `discussions: write`는 액션이 토론을 닫거나 삭제하도록 허용합니다. 자세한 내용은 [Discussions용 GraphQL API 사용하기](https://docs.github.com/en/graphql/guides/using-the-graphql-api-for-discussions)를 참고하세요. |
|  |
|  `id-token` | OpenID Connect(OIDC) 토큰을 가져옵니다. 이를 위해서는 `id-token: write`가 필요합니다. 자세한 내용은 [OpenID Connect](../../concepts/security/openid-connect.md#updating-your-workflows-for-oidc)를 참고하세요. |
|  |
|  `issues` | 이슈를 다룹니다. 예를 들어 `issues: write`는 액션이 이슈에 댓글을 추가하도록 허용합니다. 자세한 내용은 [GitHub Apps에 필요한 권한](https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps?apiVersion=2022-11-28#repository-permissions-for-issues)을 참고하세요. |
|  `packages` | GitHub Packages를 다룹니다. 예를 들어 `packages: write`는 액션이 GitHub Packages에 패키지를 업로드하고 게시하도록 허용합니다. 자세한 내용은 [GitHub Packages 권한 소개](https://docs.github.com/en/packages/learn-github-packages/about-permissions-for-github-packages#about-scopes-and-permissions-for-package-registries)를 참고하세요. |
|  `pages` | GitHub Pages를 다룹니다. 예를 들어 `pages: write`는 액션이 GitHub Pages 빌드를 요청하도록 허용합니다. 자세한 내용은 [GitHub Apps에 필요한 권한](https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps?apiVersion=2022-11-28#repository-permissions-for-pages)을 참고하세요. |
|  `pull-requests` | 풀 리퀘스트를 다룹니다. 예를 들어 `pull-requests: write`는 액션이 풀 리퀘스트에 레이블을 추가하도록 허용합니다. 자세한 내용은 [GitHub Apps에 필요한 권한](https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps?apiVersion=2022-11-28#repository-permissions-for-pull-requests)을 참고하세요. |
|  `security-events` | GitHub 코드 스캐닝 경고를 다룹니다. 예를 들어 `security-events: read`는 액션이 리포지토리의 코드 스캐닝 경고를 나열하도록 허용하고 `security-events: write`는 액션이 코드 스캐닝 경고의 상태를 업데이트하도록 허용합니다. 자세한 내용은 ["Code scanning alerts"에 대한 리포지토리 권한](https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps?apiVersion=2022-11-28#repository-permissions-for-code-scanning-alerts)을 참고하세요. <br><br> Dependabot 경고에는 `vulnerability-alerts` 권한을 사용하세요. 시크릿 스캐닝 경고는 이 권한으로 읽을 수 없으며 GitHub App이나 개인용 액세스 토큰이 필요합니다. 자세한 내용은 "Permissions required for GitHub Apps"의 ["Secret scanning alerts"에 대한 리포지토리 권한](https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps?apiVersion=2022-11-28#repository-permissions-for-secret-scanning-alerts)을 참고하세요. |
| `statuses` | 커밋 상태를 다룹니다. 예를 들어 `statuses:read`는 액션이 지정된 참조에 대한 커밋 상태를 나열하도록 허용합니다. 자세한 내용은 [GitHub Apps에 필요한 권한](https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps?apiVersion=2022-11-28#repository-permissions-for-commit-statuses)을 참고하세요. |
|  |
|  `vulnerability-alerts` | Dependabot 경고를 읽습니다. 예를 들어 `vulnerability-alerts: read`는 액션이 리포지토리의 Dependabot 경고를 나열하도록 허용합니다. `read`와 `none`만 지원되며 `write`는 유효하지 않습니다. `write-all`이나 `read-all`을 사용하면 `vulnerability-alerts`가 자동으로 `read`로 포함됩니다. 자세한 내용은 ["Dependabot alerts"에 대한 리포지토리 권한](https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps?apiVersion=2022-11-28#repository-permissions-for-dependabot-alerts)을 참고하세요. |
|  |

### `GITHUB_TOKEN` 범위에 대한 액세스 정의하기

`permissions` 키 안에서 사용 가능한 권한의 값으로 `read`, `write` 또는 `none`을 지정해 `GITHUB_TOKEN`이 허용할 액세스를 정의할 수 있습니다.

```yaml
permissions:
  actions: read|write|none
  artifact-metadata: read|write|none
  attestations: read|write|none
  checks: read|write|none
  code-quality: read|write|none
  contents: read|write|none
  copilot-requests: write|none
  deployments: read|write|none
  id-token: write|none
  issues: read|write|none
  discussions: read|write|none
  packages: read|write|none
  pages: read|write|none
  pull-requests: read|write|none

  security-events: read|write|none
  statuses: read|write|none
  vulnerability-alerts: read|none
```

이러한 권한 중 하나라도 액세스를 지정하면 지정하지 않은 모든 권한은 `none`으로 설정됩니다.

다음 구문을 사용해 사용 가능한 모든 권한에 대해 `read-all` 또는 `write-all` 액세스 중 하나를 정의할 수 있습니다.

```yaml
permissions: read-all
```

```yaml
permissions: write-all
```

다음 구문을 사용해 사용 가능한 모든 권한을 비활성화할 수 있습니다.

```yaml
permissions: {}
```

#### 포크된 리포지토리에서 권한 변경하기

`permissions` 키를 사용해 포크된 리포지토리의 읽기 권한을 추가하고 제거할 수 있지만 일반적으로 쓰기 액세스 권한은 부여할 수 없습니다. 이 동작의 예외는 관리자 사용자가 GitHub Actions 설정에서 **Send write tokens to workflows from pull requests** 옵션을 선택한 경우입니다. 자세한 내용은 [리포지토리의 GitHub Actions 설정 관리하기](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository#enabling-workflows-for-forks-of-private-repositories)를 참고하세요.

#### 예: 워크플로의 한 작업에 대한 `GITHUB_TOKEN` 권한 설정하기

이 예는 `stale`이라는 작업에만 적용될 `GITHUB_TOKEN`의 권한을 설정하는 것을 보여 줍니다. `issues`와 `pull-requests` 권한에는 쓰기 액세스가 부여됩니다. 다른 모든 권한에는 액세스가 없습니다.

```yaml
jobs:
  stale:
    runs-on: ubuntu-latest

    permissions:
      issues: write
      pull-requests: write

    steps:
      - uses: actions/stale@v10
```

## `jobs.<job_id>.needs`

`jobs.<job_id>.needs`를 사용해 이 작업이 실행되기 전에 성공적으로 완료되어야 하는 작업을 지정합니다. 값은 문자열이나 문자열 배열일 수 있습니다. 작업이 실패하거나 건너뛰어지면, 작업을 계속하게 하는 조건 표현식을 사용하지 않는 한 그 작업을 필요로 하는 모든 작업도 건너뜁니다. 실행에 서로를 필요로 하는 일련의 작업이 있으면, 실패나 건너뜀은 그 지점부터 종속성 체인에 있는 모든 작업에 적용됩니다. 종속된 작업이 성공하지 않았더라도 작업을 실행하려면 `jobs.<job_id>.if`에서 `always()` 조건 표현식을 사용하세요.

### 예제: 종속된 작업이 성공해야 하는 경우

```yaml
jobs:
  job1:
  job2:
    needs: job1
  job3:
    needs: [job1, job2]
```

이 예제에서 `job1`이 성공적으로 완료되어야 `job2`가 시작되고, `job3`은 `job1`과 `job2`가 모두 완료될 때까지 기다립니다.

이 예제의 작업은 다음 순서로 실행됩니다.

1. `job1`
1. `job2`
1. `job3`

### 예제: 종속된 작업이 성공하지 않아도 되는 경우

```yaml
jobs:
  job1:
  job2:
    needs: job1
  job3:
    if: ${{ always() }}
    needs: [job1, job2]
```

이 예제에서 `job3`은 `always()` 조건 표현식을 사용하므로, `job1`과 `job2`의 성공 여부와 관계없이 두 작업이 완료된 뒤에 항상 실행됩니다. 자세한 내용은 [워크플로와 액션에서 표현식 평가하기](expressions.md#status-check-functions)를 참고하세요.

## `jobs.<job_id>.if`

`jobs.<job_id>.if` 조건을 사용해 조건이 충족되지 않으면 작업이 실행되지 않게 할 수 있습니다. 지원되는 모든 컨텍스트와 표현식을 사용해 조건을 만들 수 있습니다. 이 키에서 지원되는 컨텍스트에 대한 자세한 내용은 [컨텍스트 레퍼런스](contexts.md#context-availability)를 참고하세요.

!!! note "Note"

    `jobs.<job_id>.if` 조건은 [`jobs.<job_id>.strategy.matrix`](#jobsjob_idstrategymatrix)가 적용되기 전에 평가됩니다.

`if` 조건문에서 표현식을 사용할 때는 GitHub Actions가 `if` 조건문을 자동으로 표현식으로 평가하므로 선택적으로 `${{ }}` 표현식 구문을 생략할 수 있습니다. 하지만 이 예외가 모든 곳에 적용되는 것은 아닙니다.

`!`는 YAML 형식에서 예약된 표기이므로 표현식이 `!`로 시작하면 항상 `${{ }}` 표현식 구문을 사용하거나 `''`, `""` 또는 `()`로 이스케이프해야 합니다. 예를 들면 다음과 같습니다.

```yaml
if: ${{ ! startsWith(github.ref, 'refs/tags/') }}
```

자세한 내용은 [워크플로와 액션에서 표현식 평가하기](expressions.md)를 참고하세요.

### 예: 특정 리포지토리에 대해서만 작업 실행하기

이 예제는 `if`를 사용해 `production-deploy` 작업을 실행할 수 있는 시점을 제어합니다. 리포지토리 이름이 `octo-repo-prod`이고 `octo-org` 조직 안에 있을 때만 실행됩니다. 그렇지 않으면 작업은 *건너뜀*(skipped)으로 표시됩니다.

```yaml
name: example-workflow
on: [push]
jobs:
  production-deploy:
    if: github.repository == 'octo-org/octo-repo-prod'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v7
        with:
          node-version: '14'
      - run: npm install -g bats
```

## `jobs.<job_id>.runs-on`

`jobs.<job_id>.runs-on`을 사용해 작업을 실행할 머신의 유형을 정의합니다.

- 대상 머신은 [GitHub 호스팅 러너](#choosing-github-hosted-runners), [대형 러너](#choosing-runners-in-a-group), [자체 호스팅 러너](#choosing-self-hosted-runners) 중 하나일 수 있습니다.
- 러너에 할당된 레이블, 그룹 멤버십, 또는 이 둘의 조합을 기준으로 러너를 지정할 수 있습니다.
- `runs-on`은 다음 형태로 제공할 수 있습니다.

    - 단일 문자열
    - 문자열이 들어 있는 단일 변수
    - 문자열, 문자열이 들어 있는 변수, 또는 이 둘의 조합으로 된 배열
    - `group` 또는 `labels` 키를 사용하는 `key: value` 쌍

- 문자열이나 변수의 배열을 지정하면, 워크플로는 지정한 `runs-on` 값과 모두 일치하는 러너에서 실행됩니다. 예를 들어 다음 작업은 `linux`, `x64`, `gpu` 레이블이 있는 자체 호스팅 러너에서만 실행됩니다.

    ```yaml
    runs-on: [self-hosted, linux, x64, gpu]
    ```

    자세한 내용은 [자체 호스팅 러너 선택하기](#choosing-self-hosted-runners)를 참고하세요.

- 배열에서 문자열과 변수를 섞어 사용할 수 있습니다. 예를 들면 다음과 같습니다.

    ```yaml
    on:
      workflow_dispatch:
        inputs:
          chosen-os:
            required: true
            type: choice
            options:
            - Ubuntu
            - macOS

    jobs:
      test:
        runs-on: [self-hosted, "${{ inputs.chosen-os }}"]
        steps:
        - run: echo Hello world!
    ```

- 워크플로를 여러 머신에서 실행하려면 [`jobs.<job_id>.strategy`](#jobsjob_idstrategy)를 사용하세요.

!!! note "Note"

    `self-hosted` 같은 단순한 문자열에는 따옴표가 필요하지 않지만, `"${{ inputs.chosen-os }}"` 같은 표현식에는 따옴표가 필요합니다.

### GitHub 호스팅 러너 선택하기

GitHub 호스팅 러너를 사용하면 각 작업은 `runs-on`에 지정된 러너 이미지의 새 인스턴스에서 실행됩니다.

GitHub 호스팅 러너를 사용할 때 runs-on의 값은 워크플로 레이블이나 러너 그룹의 이름입니다. 표준 GitHub 호스팅 러너의 레이블은 다음 표에 나와 있습니다.

자세한 내용은 [GitHub 호스팅 러너](../../concepts/runners/github-hosted-runners.md)를 참고하세요.

### 공개 리포지토리용 표준 GitHub 호스팅 러너

공개 리포지토리의 경우, 아래 표에 있는 워크플로 레이블을 사용하는 작업은 해당 사양으로 실행됩니다. 단일 CPU 러너를 제외하면 각 GitHub 호스팅 러너는 GitHub가 호스팅하는 새 가상 머신(VM)입니다. 단일 CPU 러너는 공유 VM의 컨테이너에서 호스팅됩니다. [GitHub 호스팅 러너 레퍼런스](../runners/github-hosted-runners.md#single-cpu-runners)를 참고하세요. 공개 리포지토리에서는 표준 GitHub 호스팅 러너를 무료로 무제한 사용할 수 있습니다.

| **가상 머신 / 컨테이너** | **프로세서(CPU)** | **메모리(RAM)** | **스토리지(SSD)** | **아키텍처** | **워크플로 레이블** |
| --- | --- | --- | --- | --- | --- |
| Linux | 1 | 5 GB | 14 GB | x64 | <code>[ubuntu-slim](https://github.com/actions/runner-images/blob/main/images/ubuntu-slim/ubuntu-slim-Readme.md)</code> |
| Linux | 4 | 16 GB | 14 GB | x64 | <code>[ubuntu-latest](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2404-Readme.md)</code>, <code>[ubuntu-24.04](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2404-Readme.md)</code>, <code>[ubuntu-22.04](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2204-Readme.md)</code>, <code>[ubuntu-26.04](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2604-Readme.md)</code> |
| Windows | 4 | 16 GB | 14 GB | x64 | <code>[windows-latest](https://github.com/actions/runner-images/blob/main/images/windows/Windows2025-VS2026-Readme.md)</code>, <code>[windows-2025](https://github.com/actions/runner-images/blob/main/images/windows/Windows2025-VS2026-Readme.md)</code>, <code>[windows-2025-vs2026](https://github.com/actions/runner-images/blob/main/images/windows/Windows2025-VS2026-Readme.md)</code>, <code>[windows-2022](https://github.com/actions/runner-images/blob/main/images/windows/Windows2022-Readme.md)</code> |
| Linux | 4 | 16 GB | 14 GB | arm64 | <code>[ubuntu-24.04-arm](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2404-Arm64-Readme.md)</code>, <code>[ubuntu-22.04-arm](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2204-Arm64-Readme.md)</code>, <code>[ubuntu-26.04-arm](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2604-Arm64-Readme.md)</code> |
| Windows | 4 | 16 GB | 14 GB | arm64 | <code>[windows-11-arm](https://github.com/actions/runner-images/blob/main/images/windows/Windows11-VS2026-Arm64-Readme.md)</code>, <code>[windows-11-vs2026-arm](https://github.com/actions/runner-images/blob/main/images/windows/Windows11-VS2026-Arm64-Readme.md)</code> |
| macOS | 4 | 14 GB | 14 GB | Intel | <code>[macos-15-intel](https://github.com/actions/runner-images/blob/main/images/macos/macos-15-Readme.md)</code>, <code>[macos-26-intel](https://github.com/actions/runner-images/blob/main/images/macos/macos-26-Readme.md)</code> |
| macOS | 3 (M1) | 7 GB | 14 GB | arm64 | <code>[macos-latest](https://github.com/actions/runner-images/blob/main/images/macos/macos-26-arm64-Readme.md)</code>, <code>[macos-15](https://github.com/actions/runner-images/blob/main/images/macos/macos-15-arm64-Readme.md)</code>, <code>[macos-26](https://github.com/actions/runner-images/blob/main/images/macos/macos-26-arm64-Readme.md)</code>, <code>[xcode-27](https://github.com/actions/runner-images/blob/main/images/macos/xcode-27-arm64-Readme.md)</code> |

### 비공개 리포지토리용 표준 GitHub 호스팅 러너

비공개 리포지토리의 경우, 아래 표에 있는 워크플로 레이블을 사용하는 작업은 해당 사양의 가상 머신에서 실행됩니다. 이러한 러너는 GitHub 계정에 포함된 컴퓨팅 사용량에서 차감되며, 그 이후에는 분당 요금으로 청구됩니다. [Actions 러너 요금](https://docs.github.com/en/billing/reference/actions-runner-pricing)을 참고하세요.

| **가상 머신** | **프로세서(CPU)** | **메모리(RAM)** | **스토리지(SSD)** | **아키텍처** | **워크플로 레이블** |
| --- | --- | --- | --- | --- | --- |
| Linux | 1 | 5 GB | 14 GB | x64 | <code>[ubuntu-slim](https://github.com/actions/runner-images/blob/main/images/ubuntu-slim/ubuntu-slim-Readme.md)</code> |
| Linux | 2 | 8 GB | 14 GB | x64 | <code>[ubuntu-latest](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2404-Readme.md)</code>, <code>[ubuntu-24.04](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2404-Readme.md)</code>, <code>[ubuntu-22.04](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2204-Readme.md)</code>, <code>[ubuntu-26.04](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2604-Readme.md)</code> |
| Windows | 2 | 8 GB | 14 GB | x64 | <code>[windows-latest](https://github.com/actions/runner-images/blob/main/images/windows/Windows2025-VS2026-Readme.md)</code>, <code>[windows-2025](https://github.com/actions/runner-images/blob/main/images/windows/Windows2025-VS2026-Readme.md)</code>, <code>[windows-2025-vs2026](https://github.com/actions/runner-images/blob/main/images/windows/Windows2025-VS2026-Readme.md)</code>, <code>[windows-2022](https://github.com/actions/runner-images/blob/main/images/windows/Windows2022-Readme.md)</code> |
| Linux | 2 | 8 GB | 14 GB | arm64 | <code>[ubuntu-24.04-arm](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2404-Arm64-Readme.md)</code>, <code>[ubuntu-22.04-arm](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2204-Arm64-Readme.md)</code>, <code>[ubuntu-26.04-arm](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2604-Arm64-Readme.md)</code> |
| Windows | 2 | 8 GB | 14 GB | arm64 | <code>[windows-11-arm](https://github.com/actions/runner-images/blob/main/images/windows/Windows11-VS2026-Arm64-Readme.md)</code>, <code>[windows-11-vs2026-arm](https://github.com/actions/runner-images/blob/main/images/windows/Windows11-VS2026-Arm64-Readme.md)</code> |
| macOS | 4 | 14 GB | 14 GB | Intel | <code>[macos-15-intel](https://github.com/actions/runner-images/blob/main/images/macos/macos-15-Readme.md)</code>, <code>[macos-26-intel](https://github.com/actions/runner-images/blob/main/images/macos/macos-26-Readme.md)</code> |
| macOS | 3 (M1) | 7 GB | 14 GB | arm64 | <code>[macos-latest](https://github.com/actions/runner-images/blob/main/images/macos/macos-26-arm64-Readme.md)</code>, <code>[macos-15](https://github.com/actions/runner-images/blob/main/images/macos/macos-15-arm64-Readme.md)</code>, <code>[macos-26](https://github.com/actions/runner-images/blob/main/images/macos/macos-26-arm64-Readme.md)</code>, <code>[xcode-27](https://github.com/actions/runner-images/blob/main/images/macos/xcode-27-arm64-Readme.md)</code> |

GitHub는 표준 GitHub 호스팅 러너 외에도 GitHub Team과 GitHub Enterprise Cloud 요금제 고객에게 더 많은 코어와 디스크 공간, GPU 기반 머신, ARM 기반 머신 등 고급 기능을 갖춘 다양한 관리형 가상 머신을 제공합니다. 자세한 내용은 [대형 러너](../../concepts/runners/larger-runners.md)를 참고하세요.

!!! note "Note"

    `-latest` 러너 이미지는 GitHub가 제공하는 최신 안정 이미지이며, 운영 체제 공급업체가 제공하는 운영 체제의 가장 최신 버전이 아닐 수 있습니다.

!!! warning "Warning"

    베타 이미지와 사용 중단된 이미지는 "있는 그대로(as-is)", "모든 결함을 포함한 상태로(with all faults)", "사용 가능한 대로(as available)" 제공되며, 서비스 수준 계약과 보증에서 제외됩니다. 베타 이미지는 고객 지원 대상이 아닐 수 있습니다.

#### 예제: 운영 체제 지정하기

```yaml
runs-on: ubuntu-latest
```

자세한 내용은 [GitHub 호스팅 러너](../../concepts/runners/github-hosted-runners.md)를 참고하세요.

### 자체 호스팅 러너 선택하기

작업에 자체 호스팅 러너를 지정하려면 워크플로 파일에서 자체 호스팅 러너 레이블로 `runs-on`을 구성합니다.

자체 호스팅 러너에는 `self-hosted` 레이블이 있을 수 있습니다. 자체 호스팅 러너를 설정하면 기본적으로 `self-hosted` 레이블이 포함됩니다. `--no-default-labels` 플래그를 전달하면 self-hosted 레이블이 적용되지 않게 할 수 있습니다. 레이블을 사용해 운영 체제나 아키텍처 같은 러너 지정 옵션을 만들 수 있으며, `self-hosted`로 시작하고(반드시 맨 앞에 나열해야 함) 그 뒤에 필요한 레이블을 추가하는 레이블 배열을 제공하는 것이 좋습니다. 레이블 배열을 지정하면 작업은 지정한 레이블을 모두 가진 러너의 대기열에 들어갑니다.

!!! note "Note"

    Actions Runner Controller는 `self-hosted` 레이블을 지원하지 않습니다.

#### 예제: 레이블로 러너 선택하기

```yaml
runs-on: [self-hosted, linux]
```

자세한 내용은 [자체 호스팅 러너](../../concepts/runners/self-hosted-runners.md)와 [워크플로에서 자체 호스팅 러너 사용하기](../../how-tos/manage-runners/self-hosted-runners/use-in-a-workflow.md)를 참고하세요.

### 그룹의 러너 선택하기

`runs-on`으로 러너 그룹을 지정해, 그룹에 속한 어떤 러너에서든 작업이 실행되게 할 수 있습니다. 더 세밀하게 제어하려면 러너 그룹과 레이블을 함께 사용할 수도 있습니다.

러너 그룹에는 [대형 러너](../../concepts/runners/larger-runners.md)나 [자체 호스팅 러너](../../how-tos/manage-runners/self-hosted-runners/index.md)만 구성원으로 넣을 수 있습니다.

#### 예제: 그룹으로 작업 실행 위치 제어하기

이 예제에서는 러너가 `build-runners`라는 그룹에 추가되었습니다. `runs-on` 키는 `build-runners` 그룹에서 사용할 수 있는 러너로 작업을 보냅니다.

```yaml
name: learn-github-actions
on: [push]
jobs:
  check-bats-version:
    runs-on: 
      group: build-runners
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v7
        with:
          node-version: '14'
      - run: npm install -g bats
      - run: bats -v
```

#### 예제: 그룹과 레이블 결합하기

그룹과 레이블을 결합하면 러너는 두 요구 사항을 모두 충족해야 작업을 실행할 수 있습니다.

이 예제에서 `runs-on` 키는 `group`과 `labels`를 결합해, 그룹 안에서 일치하는 레이블도 있는 사용 가능한 러너로 작업을 라우팅합니다.

```yaml
name: learn-github-actions
on: [push]
jobs:
  check-bats-version:
    runs-on:
      group: ubuntu-runners
      labels: ubuntu-24.04-16core
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v7
        with:
          node-version: '14'
      - run: npm install -g bats
      - run: bats -v
```

## `jobs.<job_id>.snapshot`

`jobs.<job_id>.snapshot`을 사용해 사용자 지정 이미지를 생성할 수 있습니다.

[사용자 지정 이미지 생성하기](../../how-tos/manage-runners/larger-runners/use-custom-images.md#generating-a-custom-image)에 표시된 대로 문자열 구문이나 매핑 구문을 사용해 작업에 snapshot 키워드를 추가합니다.

snapshot 키워드가 포함된 각 작업은 별도의 이미지를 만듭니다. 이미지나 이미지 버전을 하나만 생성하려면 모든 워크플로 단계를 단일 작업에 포함하세요. snapshot 키워드가 포함된 작업이 성공적으로 실행될 때마다 해당 이미지의 새 버전이 만들어집니다.

자세한 내용은 [사용자 지정 이미지 사용하기](../../how-tos/manage-runners/larger-runners/use-custom-images.md)를 참고하세요.

## `jobs.<job_id>.environment`

`jobs.<job_id>.environment`를 사용해 작업이 참조하는 환경을 정의합니다.

환경은 환경 `name`만 제공하거나 `name`과 `url`이 있는 환경 객체로 제공할 수 있습니다. URL은 배포 API의 `environment_url`에 매핑됩니다. 배포 API에 대한 자세한 내용은 [리포지토리용 REST API 엔드포인트](https://docs.github.com/en/rest/repos#deployments)를 참고하세요.

!!! note "Note"

    환경을 참조하는 작업이 러너로 전송되기 전에 모든 배포 보호 규칙을 통과해야 합니다. 자세한 내용은 [배포용 환경 관리하기](../../how-tos/deploy/configure-and-manage-deployments/manage-environments.md)를 참고하세요.

### 예: 단일 환경 이름 사용하기

```yaml
environment: staging_environment
```

### 예: 환경 이름과 URL 사용하기

```yaml
environment:
  name: production_environment
  url: https://github.com
```

`url`의 값은 표현식일 수 있습니다. 허용되는 표현식 컨텍스트는 [`github`](contexts.md#github-context), [`inputs`](contexts.md#inputs-context), [`vars`](contexts.md#vars-context), [`needs`](contexts.md#needs-context), [`strategy`](contexts.md#strategy-context), [`matrix`](contexts.md#matrix-context), [`job`](contexts.md#job-context), [`runner`](contexts.md#runner-context), [`env`](contexts.md#env-context), [`steps`](contexts.md#steps-context)입니다. 표현식에 대한 자세한 내용은 [워크플로와 액션에서 표현식 평가하기](expressions.md)를 참고하세요.

### 예: 출력을 URL로 사용하기

```yaml
environment:
  name: production_environment
  url: ${{ steps.step_id.outputs.url_output }}
```

`name`의 값은 표현식일 수 있습니다. 허용되는 표현식 컨텍스트는 [`github`](contexts.md#github-context), [`inputs`](contexts.md#inputs-context), [`vars`](contexts.md#vars-context), [`needs`](contexts.md#needs-context), [`strategy`](contexts.md#strategy-context), [`matrix`](contexts.md#matrix-context)입니다. 표현식에 대한 자세한 내용은 [워크플로와 액션에서 표현식 평가하기](expressions.md)를 참고하세요.

### 예: 표현식을 환경 이름으로 사용하기

```yaml
environment:
  name: ${{ github.ref_name }}
```

### 예: 배포를 만들지 않고 환경 사용하기

배포 객체를 만들지 않고 환경의 시크릿과 변수를 사용하려면 `deployment`를 `false`로 설정합니다.

```yaml
environment:
  name: testing
  deployment: false
```

`deployment: false` 설정은 사용자 지정 배포 보호 규칙과 호환되지 않습니다.
자세한 내용은 [GitHub Actions로 배포하기](../../how-tos/deploy/configure-and-manage-deployments/control-deployments.md#using-environments-without-deployments)를 참고하세요.

## `jobs.<job_id>.concurrency`

`jobs.<job_id>.concurrency`를 사용해 같은 동시성 그룹을 사용하는 작업이나 워크플로가 한 번에 하나만 실행되게 할 수 있습니다. 동시성 그룹은 어떤 문자열이나 표현식이든 될 수 있습니다. 허용되는 표현식 컨텍스트는 [`github`](contexts.md#github-context), [`inputs`](contexts.md#inputs-context), [`vars`](contexts.md#vars-context), [`needs`](contexts.md#needs-context), [`strategy`](contexts.md#strategy-context), [`matrix`](contexts.md#matrix-context)입니다. 표현식에 대한 자세한 내용은 [워크플로와 액션에서 표현식 평가하기](expressions.md)를 참고하세요.

워크플로 수준에서 `concurrency`를 지정할 수도 있습니다. 자세한 내용은 [`concurrency`](#concurrency)를 참고하세요.

즉, 동시성 그룹에서 실행 중인 작업이나 워크플로는 언제나 최대 하나입니다. 동시 작업이나 워크플로가 대기열에 들어갈 때 리포지토리에서 같은 동시성 그룹을 사용하는 다른 작업이나 워크플로가 진행 중이면, 대기열에 들어간 작업이나 워크플로는 `pending` 상태가 됩니다. 기본적으로 같은 동시성 그룹에 이미 있는 `pending` 작업이나 워크플로는 취소되고, 새로 대기열에 들어간 작업이나 워크플로가 그 자리를 차지합니다.

같은 동시성 그룹에서 현재 실행 중인 작업이나 워크플로도 취소하려면 `cancel-in-progress: true`를 지정합니다. 같은 동시성 그룹에서 현재 실행 중인 작업이나 워크플로를 조건에 따라 취소하려면, 허용되는 표현식 컨텍스트를 사용해 `cancel-in-progress`를 표현식으로 지정할 수 있습니다.

같은 동시성 그룹에서 둘 이상의 `pending` 작업이나 워크플로 실행이 대기할 수 있게 하려면 선택적인 `queue` 프로퍼티를 사용합니다. `queue` 프로퍼티는 다음 값을 받습니다.

- `single`(기본값): 동시성 그룹에서 최대 하나의 작업이나 워크플로 실행만 `pending` 상태일 수 있습니다. 새 작업이나 워크플로 실행이 대기열에 들어가면, 같은 그룹에 있던 `pending` 작업이나 워크플로 실행은 취소되고 새것으로 대체됩니다.
- `max`: 동시성 그룹에서 최대 100개의 작업이나 워크플로 실행이 `pending` 상태일 수 있습니다. 대기열이 가득 차면 추가되는 작업이나 워크플로 실행은 취소됩니다.

`queue: max`와 `cancel-in-progress: true`의 조합은 허용되지 않으며 워크플로 유효성 검사 오류가 발생합니다.

!!! note "Note"

    - 동시성 그룹 이름은 대소문자를 구분하지 않습니다. 예를 들어 `prod`와 `Prod`는 같은 동시성 그룹으로 취급됩니다.
    - 같은 동시성 그룹에 있는 작업이나 워크플로 실행은 각 워크플로가 디스패치된 시각이 아니라 동시성 그룹에서 대기를 시작한 시각에 따라 선입선출(FIFO) 순서로 처리됩니다. 작업이나 실행이 실제로 시작되는 시각은 달라질 수 있으므로 순서는 보장되지 않습니다.

### 예제: 동시성과 기본 동작 사용하기

GitHub Actions의 기본 동작은 여러 작업이나 워크플로 실행이 동시에 실행되도록 허용하는 것입니다. `concurrency` 키워드를 사용하면 워크플로 실행의 동시성을 제어할 수 있습니다.

예를 들어 트리거 조건을 정의한 바로 뒤에 `concurrency` 키워드를 사용해 특정 브랜치에 대한 전체 워크플로 실행의 동시성을 제한할 수 있습니다.

```yaml
on:
  push:
    branches:
      - main

concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true
```

작업 수준에서 `concurrency` 키워드를 사용해 워크플로 안의 작업 동시성을 제한할 수도 있습니다.

```yaml
on:
  push:
    branches:
      - main

jobs:
  job-1:
    runs-on: ubuntu-latest
    concurrency:
      group: example-group
      cancel-in-progress: true
```

### 예제: 동시성 그룹

동시성 그룹은 같은 동시성 키를 공유하는 워크플로 실행이나 작업의 실행을 관리하고 제한하는 방법을 제공합니다.

`concurrency` 키는 워크플로나 작업을 동시성 그룹으로 묶는 데 사용합니다. `concurrency` 키를 정의하면 GitHub Actions는 그 키를 사용하는 워크플로나 작업이 언제나 하나만 실행되게 합니다. 같은 `concurrency` 키로 새 워크플로 실행이나 작업이 시작되면, GitHub Actions는 그 키로 이미 실행 중인 워크플로나 작업을 취소합니다. `concurrency` 키는 하드코딩된 문자열이거나, 컨텍스트 변수가 포함된 동적 표현식일 수 있습니다.

워크플로나 작업이 동시성 그룹의 일부가 되도록 워크플로에 동시성 조건을 정의할 수 있습니다.

즉, 워크플로 실행이나 작업이 시작되면 GitHub는 같은 동시성 그룹에서 이미 진행 중인 워크플로 실행이나 작업을 취소합니다. 스테이징 환경에 배포하는 데 사용하는 것과 같은 특정 워크플로나 작업 모음이 병렬로 실행되지 않게 해, 충돌을 일으키거나 필요 이상으로 많은 리소스를 소비할 수 있는 동작을 막고 싶을 때 유용합니다.

이 예제에서 `job-1`은 `staging_environment`라는 동시성 그룹의 일부입니다. 따라서 `job-1`의 새 실행이 트리거되면 `staging_environment` 동시성 그룹에서 이미 진행 중인 같은 작업의 실행은 모두 취소됩니다.

```yaml
jobs:
  job-1:
    runs-on: ubuntu-latest
    concurrency:
      group: staging_environment
      cancel-in-progress: true
```

또는 워크플로에서 `concurrency: ci-${{ github.ref }}`와 같은 동적 표현식을 사용하면, 워크플로나 작업은 `ci-` 뒤에 워크플로를 트리거한 브랜치나 태그의 참조가 붙은 이름의 동시성 그룹에 속하게 됩니다. 이 예제에서 이전 실행이 아직 진행 중일 때 main 브랜치에 새 커밋을 푸시하면, 이전 실행은 취소되고 새 실행이 시작됩니다.

```yaml
on:
  push:
    branches:
      - main

concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true
```

### 예제: 대기 중인 실행 여러 개를 대기열에 넣기

기본적으로 동시성 그룹에서는 한 번에 하나의 작업이나 워크플로 실행만 `pending` 상태일 수 있습니다. 여러 실행을 취소하지 않고 대기열에 넣으려면 `queue: max`를 설정합니다. `queue: max`를 사용하면 최대 100개의 작업이나 워크플로 실행이 동시성 그룹에서 대기할 수 있으며, 대기열이 가득 차면 추가되는 실행은 취소됩니다.

예를 들어 다음 워크플로는 `production` 환경에 대한 배포를 대기열에 넣고, 각 실행이 동시성 그룹에서 대기를 시작한 시각에 따라 순서대로 한 번에 하나씩 처리합니다.

```yaml
on:
  push:
    branches:
      - main

concurrency:
  group: production-deploy
  queue: max
```

`queue: max`는 `cancel-in-progress: true`와 결합할 수 없습니다. 두 옵션이 진행 중인 실행을 처리하는 방식에 대해 서로 충돌하는 동작을 나타내기 때문입니다.

### 예제: 동시성을 사용해 진행 중인 작업이나 실행 취소하기

GitHub Actions에서 동시성을 사용해 진행 중인 작업이나 실행을 취소하려면, `cancel-in-progress` 옵션을 `true`로 설정한 `concurrency` 키를 사용할 수 있습니다.

```yaml
concurrency:
  group: ${{ github.ref }}
  cancel-in-progress: true
```

이 예제에서 특정 동시성 그룹을 정의하지 않으면 GitHub Actions는 진행 중인 작업이나 워크플로의 *모든* 실행을 취소합니다.

### 예제: 대체 값 사용하기

특정 이벤트에만 정의되는 프로퍼티로 그룹 이름을 만든다면 대체 값을 사용할 수 있습니다. 예를 들어 `github.head_ref`는 `pull_request` 이벤트에만 정의됩니다. 워크플로가 `pull_request` 이벤트 외에 다른 이벤트에도 반응한다면, 구문 오류를 피하기 위해 대체 값을 제공해야 합니다. 다음 동시성 그룹은 `pull_request` 이벤트에서만 진행 중인 작업이나 실행을 취소합니다. `github.head_ref`가 정의되지 않으면 동시성 그룹은 실행 ID를 대체 값으로 사용하며, 실행 ID는 고유하고 해당 실행에 항상 정의되어 있습니다.

```yaml
concurrency:
  group: ${{ github.head_ref || github.run_id }}
  cancel-in-progress: true
```

### 예제: 현재 워크플로의 진행 중인 작업이나 실행만 취소하기

같은 리포지토리에 워크플로가 여러 개 있다면, 다른 워크플로의 진행 중인 작업이나 실행이 취소되지 않도록 동시성 그룹 이름이 워크플로마다 고유해야 합니다. 그렇지 않으면 워크플로와 관계없이 이전에 진행 중이거나 대기 중이던 작업이 모두 취소됩니다.

같은 워크플로의 진행 중인 실행만 취소하려면 `github.workflow` 프로퍼티를 사용해 동시성 그룹을 만들 수 있습니다.

```yaml
concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true
```

### 예제: 특정 브랜치에서 진행 중인 작업만 취소하기

특정 브랜치에서는 진행 중인 작업을 취소하고 다른 브랜치에서는 취소하지 않으려면, `cancel-in-progress`에 조건 표현식을 사용할 수 있습니다. 예를 들어 개발 브랜치에서는 진행 중인 작업을 취소하고 릴리스 브랜치에서는 취소하지 않으려는 경우에 사용할 수 있습니다.

릴리스 브랜치에서 실행 중이 아닐 때 같은 워크플로의 진행 중인 실행만 취소하려면, `cancel-in-progress`를 다음과 비슷한 표현식으로 설정할 수 있습니다.

```yaml
concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: ${{ !contains(github.ref, 'release/')}}
```

이 예제에서 `release/1.2.3` 브랜치에 여러 번 푸시해도 진행 중인 실행은 취소되지 않습니다. `main` 같은 다른 브랜치에 푸시하면 진행 중인 실행이 취소됩니다.

## `jobs.<job_id>.cache-mode`

`jobs.<job_id>.cache-mode`를 사용해 단일 작업의 GitHub Actions 캐시 액세스 수준을 설정합니다. 여기서 설정한 값은 이 작업에 대해서만 워크플로 수준 [`cache-mode`](#cache-mode)를 재정의합니다.

허용되는 값은 `read`, `write`, `write-only`, `none`이며 의미는 최상위 키와 같습니다. 작업과 워크플로 모두 `cache-mode`를 설정하지 않으면 트리거 기반 기본값이 적용됩니다. 각 값에 대한 자세한 내용은 [`cache-mode`](#cache-mode)와 [종속성 캐싱 레퍼런스](dependency-caching.md#defaults)를 참고하세요.

!!! warning "Warning"

    신뢰도가 낮은 트리거에 `cache-mode: write`나 `cache-mode: write-only`를 명시적으로 선언하면 안전한 기본값인 읽기 전용 캐시 제한을 우회해 캐시 포이즈닝 위험이 다시 발생할 수 있습니다. 안내와 완화 방법은 [종속성 캐싱 레퍼런스](dependency-caching.md#bypassing-the-default-untrusted-trigger-cache-restriction)를 참고하세요.

재사용 가능한 워크플로를 호출하는 작업에 `cache-mode`를 설정해 호출되는 워크플로에 부여되는 캐시 액세스를 제한할 수도 있습니다. 자세한 내용은 [워크플로 구성 재사용](reusing-workflow-configurations.md#supported-keywords-for-jobs-that-call-a-reusable-workflow)과 [워크플로 재사용하기](../../how-tos/reuse-automations/reuse-workflows.md#controlling-cache-access-in-reusable-workflows)를 참고하세요.

### `jobs.<job_id>.cache-mode`의 예

```yaml
jobs:
  build:
    runs-on: ubuntu-latest
    cache-mode: write
  test:
    runs-on: ubuntu-latest
    cache-mode: read
```

## `jobs.<job_id>.outputs`

`jobs.<job_id>.outputs`를 사용해 작업의 출력 `map`을 만들 수 있습니다. 작업 출력은 이 작업에 의존하는 모든 다운스트림 작업에서 사용할 수 있습니다. 작업 종속성을 정의하는 방법에 대한 자세한 내용은 [`jobs.<job_id>.needs`](#jobsjob_idneeds)를 참고하세요.

출력은 작업당 최대 1MB일 수 있습니다. 워크플로 실행의 모든 출력의 합계는 최대 50MB일 수 있습니다. 크기는 UTF-16 인코딩을 기준으로 근사됩니다.

표현식이 포함된 작업 출력은 각 작업이 끝날 때 러너에서 평가됩니다. 시크릿이 포함된 출력은 러너에서 삭제되며 GitHub Actions로 전송되지 않습니다.

시크릿이 포함되었을 수 있어 출력을 건너뛰면 `Skip output 'OUTPUT-NAME' since it may contain secret`이라는 경고 메시지가 표시됩니다. 여기서 OUTPUT-NAME은 출력의 이름입니다. 시크릿을 처리하는 방법에 대한 자세한 내용은 [GitHub Actions 워크플로 명령](workflow-commands.md#example-masking-and-passing-a-secret-between-jobs-or-workflows)을 참고하세요.

출력이 빈 문자열로 평가되면 출력이 설정되지 않습니다. 단계 디버그 로깅이 활성화되어 있으면 작업 로그에 `Skip output 'OUTPUT-NAME' since it's empty`라는 디버그 메시지가 표시됩니다. 여기서 OUTPUT-NAME은 출력의 이름입니다. 자세한 내용은 [디버그 로깅 활성화하기](../../how-tos/monitor-workflows/enable-debug-logging.md#enabling-step-debug-logging)를 참고하세요.

종속 작업에서 작업 출력을 사용하려면 `needs` 컨텍스트를 사용하면 됩니다. 자세한 내용은 [컨텍스트 레퍼런스](contexts.md#needs-context)를 참고하세요.

### 예: 작업의 출력 정의하기

```yaml
jobs:
  job1:
    runs-on: ubuntu-latest
    # Map a step output to a job output
    outputs:
      output1: ${{ steps.step1.outputs.test }}
      output2: ${{ steps.step2.outputs.test }}
    steps:
      - id: step1
        run: echo "test=hello" >> "$GITHUB_OUTPUT"
      - id: step2
        run: echo "test=world" >> "$GITHUB_OUTPUT"
  job2:
    runs-on: ubuntu-latest
    needs: job1
    steps:
      - env:
          OUTPUT1: ${{needs.job1.outputs.output1}}
          OUTPUT2: ${{needs.job1.outputs.output2}}
        run: echo "$OUTPUT1 $OUTPUT2"
```

### 매트릭스 작업에서 작업 출력 사용하기

매트릭스를 사용해 이름이 서로 다른 여러 출력을 생성할 수 있습니다. 매트릭스를 사용하면 매트릭스 안의 모든 작업에서 나온 작업 출력이 결합됩니다.

```yaml
jobs:
  job1:
    runs-on: ubuntu-latest
    outputs:
      output_1: ${{ steps.gen_output.outputs.output_1 }}
      output_2: ${{ steps.gen_output.outputs.output_2 }}
      output_3: ${{ steps.gen_output.outputs.output_3 }}
    strategy:
      matrix:
        version: [1, 2, 3]
    steps:
      - name: Generate output
        id: gen_output
        run: |
          version="${{ matrix.version }}"
          echo "output_${version}=${version}" >> "$GITHUB_OUTPUT"
  job2:
    runs-on: ubuntu-latest
    needs: [job1]
    steps:
      # Will show
      # {
      #   "output_1": "1",
      #   "output_2": "2",
      #   "output_3": "3"
      # }
      - run: echo '${{ toJSON(needs.job1.outputs) }}'
```

!!! warning "Warning"

    GitHub Actions는 매트릭스 작업이 실행되는 순서를 보장하지 않습니다. 출력 이름이 고유한지 확인하세요. 그렇지 않으면 마지막으로 실행되어 출력을 설정하는 매트릭스 작업이 출력 값을 덮어씁니다. 값이 비어 있는 출력은 설정되지 않으므로 다른 매트릭스 작업이 설정한 값을 덮어쓰지 않습니다.

## `jobs.<job_id>.env`

작업의 모든 단계에서 사용할 수 있는 변수의 `map`입니다. 전체 워크플로나 개별 단계에 대해 변수를 설정할 수 있습니다. 자세한 내용은 [`env`](#env)와 [`jobs.<job_id>.steps[*].env`](#jobsjob_idstepsenv)를 참고하세요.

같은 이름으로 둘 이상의 환경 변수가 정의되어 있으면 GitHub는 가장 구체적인 변수를 사용합니다. 예를 들어 단계에 정의된 환경 변수는 단계가 실행되는 동안 같은 이름의 작업 및 워크플로 환경 변수를 재정의합니다. 작업에 정의된 환경 변수는 작업이 실행되는 동안 같은 이름의 워크플로 변수를 재정의합니다.

### `jobs.<job_id>.env`의 예

```yaml
jobs:
  job1:
    env:
      FIRST_NAME: Mona
```

## `jobs.<job_id>.defaults`

`jobs.<job_id>.defaults`를 사용해 작업의 모든 단계에 적용되는 기본 설정의 `map`을 만듭니다. 워크플로 전체의 기본 설정도 설정할 수 있습니다. 자세한 내용은 [`defaults`](#defaults)를 참고하세요.

같은 이름의 기본 설정이 둘 이상 정의되어 있으면 GitHub는 가장 구체적인 기본 설정을 사용합니다. 예를 들어 작업에 정의된 기본 설정은 워크플로에 정의된 같은 이름의 기본 설정을 재정의합니다.

## `jobs.<job_id>.defaults.run`

`jobs.<job_id>.defaults.run`을 사용해 작업의 모든 `run` 단계에 기본 `shell`과 `working-directory`를 제공합니다.

작업의 모든 [`run`](#jobsjob_idstepsrun) 단계에 기본 `shell`과 `working-directory` 옵션을 제공할 수 있습니다. 워크플로 전체에 대한 `run`의 기본 설정도 설정할 수 있습니다. 자세한 내용은 [`defaults.run`](#defaultsrun)을 참고하세요.

이 값은 `jobs.<job_id>.defaults.run`과 `jobs.<job_id>.steps[*].run` 수준에서 재정의할 수 있습니다.

같은 이름의 기본 설정이 둘 이상 정의되어 있으면 GitHub는 가장 구체적인 기본 설정을 사용합니다. 예를 들어 작업에 정의된 기본 설정은 워크플로에 정의된 같은 이름의 기본 설정을 재정의합니다.

## `jobs.<job_id>.defaults.run.shell`

`shell`을 사용해 단계의 `shell`을 정의합니다. 이 키워드는 여러 컨텍스트를 참조할 수 있습니다. 자세한 내용은 [컨텍스트](contexts.md#context-availability)를 참고하세요.

| 지원되는 플랫폼 | `shell` 매개변수 | 설명 | 내부적으로 실행되는 명령 |
| ------------------ | ----------------- | ---------- | ----------------------------------------------- |
| Linux / macOS | 지정되지 않음 | Windows가 아닌 플랫폼의 기본 셸입니다. `bash`가 명시적으로 지정된 경우와 다른 명령을 실행한다는 점에 유의하세요. 경로에서 `bash`를 찾을 수 없으면 `sh`로 처리됩니다. | `bash -e {0}` |
| 모두 | `bash` | Windows가 아닌 플랫폼의 기본 셸이며 `sh`로 대체됩니다. Windows에서 bash 셸을 지정하면 Git for Windows에 포함된 bash 셸이 사용됩니다. | `bash --noprofile --norc -eo pipefail {0}` |
| 모두 | `pwsh` | PowerShell Core입니다. GitHub는 스크립트 이름에 `.ps1` 확장자를 추가합니다. | `pwsh -command ". '{0}'"` |
| 모두 | `python` | python 명령을 실행합니다. | `python {0}` |
| Linux / macOS | `sh` | 셸이 제공되지 않고 경로에서 `bash`를 찾을 수 없는 경우 Windows가 아닌 플랫폼의 대체 동작입니다. | `sh -e {0}` |
| Windows | `cmd` | GitHub는 스크립트 이름에 `.cmd` 확장자를 추가하고 `{0}`을 대체합니다. | `%ComSpec% /D /E:ON /V:OFF /S /C "CALL "{0}""`. |
| Windows | `pwsh` | Windows에서 사용되는 기본 셸입니다. PowerShell Core입니다. GitHub는 스크립트 이름에 `.ps1` 확장자를 추가합니다. 자체 호스팅 Windows 러너에 *PowerShell Core*가 설치되어 있지 않으면 대신 *PowerShell Desktop*이 사용됩니다. | `pwsh -command ". '{0}'"`. |
| Windows | `powershell` | PowerShell Desktop입니다. GitHub는 스크립트 이름에 `.ps1` 확장자를 추가합니다. | `powershell -command ". '{0}'"`. |

같은 이름의 기본 설정이 둘 이상 정의되어 있으면 GitHub는 가장 구체적인 기본 설정을 사용합니다. 예를 들어 작업에 정의된 기본 설정은 워크플로에 정의된 같은 이름의 기본 설정을 재정의합니다.

## `jobs.<job_id>.defaults.run.working-directory`

`working-directory`를 사용해 단계의 `shell`에 대한 작업 디렉터리를 정의합니다. 이 키워드는 여러 컨텍스트를 참조할 수 있습니다. 자세한 내용은 [컨텍스트](contexts.md#context-availability)를 참고하세요.

!!! tip "Tip"

    할당한 `working-directory`가 셸을 실행하기 전에 러너에 존재하는지 확인하세요.
    같은 이름으로 둘 이상의 기본 설정이 정의되어 있으면 GitHub는 가장 구체적인 기본 설정을 사용합니다. 예를 들어 작업에 정의된 기본 설정은 워크플로에 정의된 같은 이름의 기본 설정을 재정의합니다.

### 예제: 작업의 기본 `run` 단계 옵션 설정하기

```yaml
jobs:
  job1:
    runs-on: ubuntu-latest
    defaults:
      run:
        shell: bash
        working-directory: ./scripts
```

## `jobs.<job_id>.steps`

작업에는 `steps`라고 하는 일련의 태스크가 포함됩니다. 단계에서는 명령을 실행하거나, 설정 태스크를 실행하거나, 자신의 리포지토리나 공개 리포지토리에 있는 액션 또는 Docker 레지스트리에 게시된 액션을 실행할 수 있습니다. 모든 단계가 액션을 실행하는 것은 아니지만 모든 액션은 단계로 실행됩니다. 각 단계는 러너 환경의 자체 프로세스에서 실행되며 작업 공간과 파일 시스템에 액세스할 수 있습니다. 단계는 자체 프로세스에서 실행되므로 환경 변수에 대한 변경 사항은 단계 간에 유지되지 않습니다. GitHub는 작업을 설정하고 완료하는 기본 제공 단계를 제공합니다.

GitHub는 처음 1,000개의 검사만 표시하지만, 워크플로 사용 제한 범위 안에 있는 한 단계를 무제한으로 실행할 수 있습니다. 자세한 내용은 GitHub 호스팅 러너의 경우 [청구와 사용량](../../concepts/billing-and-usage.md)을, 자체 호스팅 러너 사용 제한의 경우 [Actions 제한](../limits.md)을 참고하세요.

### `jobs.<job_id>.steps`의 예

```yaml
name: Greeting from Mona

on: push

jobs:
  my-job:
    name: My Job
    runs-on: ubuntu-latest
    steps:
      - name: Print a greeting
        env:
          MY_VAR: Hi there! My name is
          FIRST_NAME: Mona
          MIDDLE_NAME: The
          LAST_NAME: Octocat
        run: |
          echo $MY_VAR $FIRST_NAME $MIDDLE_NAME $LAST_NAME.
```

## `jobs.<job_id>.steps[*].id`

단계의 고유 식별자입니다. `id`를 사용해 컨텍스트에서 단계를 참조할 수 있습니다. 자세한 내용은 [컨텍스트 레퍼런스](contexts.md)를 참고하세요.

## `jobs.<job_id>.steps[*].if`

`if` 조건문을 사용해 조건이 충족되지 않으면 단계가 실행되지 않게 할 수 있습니다. 지원되는 모든 컨텍스트와 표현식을 사용해 조건문을 만들 수 있습니다. 이 키에서 지원되는 컨텍스트에 대한 자세한 내용은 [컨텍스트 레퍼런스](contexts.md#context-availability)를 참고하세요.

`if` 조건문에서 표현식을 사용할 때는 GitHub Actions가 `if` 조건문을 자동으로 표현식으로 평가하므로 선택적으로 `${{ }}` 표현식 구문을 생략할 수 있습니다. 하지만 이 예외가 모든 곳에 적용되는 것은 아닙니다.

`!`는 YAML 형식에서 예약된 표기이므로 표현식이 `!`로 시작하면 항상 `${{ }}` 표현식 구문을 사용하거나 `''`, `""` 또는 `()`로 이스케이프해야 합니다. 예를 들면 다음과 같습니다.

```yaml
if: ${{ ! startsWith(github.ref, 'refs/tags/') }}
```

자세한 내용은 [워크플로와 액션에서 표현식 평가하기](expressions.md)를 참고하세요.

### 예: 컨텍스트 사용하기

이 단계는 이벤트 유형이 `pull_request`이고 이벤트 동작이 `unassigned`일 때만 실행됩니다.

```yaml
steps:
  - name: My first step
    if: ${{ github.event_name == 'pull_request' && github.event.action == 'unassigned' }}
    run: echo This event is a pull request that had an assignee removed.
```

### 예: 상태 확인 함수 사용하기

`my backup step`은 작업의 이전 단계가 실패할 때만 실행됩니다. 자세한 내용은 [워크플로와 액션에서 표현식 평가하기](expressions.md#status-check-functions)를 참고하세요.

```yaml
steps:
  - name: My first step
    uses: octo-org/action-name@main
  - name: My backup step
    if: ${{ failure() }}
    uses: actions/heroku@1.0.0
```

### 예: 시크릿 사용하기

시크릿은 `if:` 조건문에서 직접 참조할 수 없습니다. 대신 시크릿을 작업 수준 환경 변수로 설정한 다음, 환경 변수를 참조해 작업의 단계를 조건부로 실행하는 것을 고려하세요.

시크릿이 설정되지 않았으면 시크릿을 참조하는 표현식(예제의 `${{ secrets.SuperSecret }}` 등)의 반환 값은 빈 문자열입니다.

```yaml
name: Run a step if a secret has been set
on: push
jobs:
  my-jobname:
    runs-on: ubuntu-latest
    env:
      super_secret: ${{ secrets.SuperSecret }}
    steps:
      - if: ${{ env.super_secret != '' }}
        run: echo 'This step will only run if the secret has a value set.'
      - if: ${{ env.super_secret == '' }}
        run: echo 'This step will only run if the secret does not have a value set.'
```

자세한 내용은 [컨텍스트 레퍼런스](contexts.md#context-availability)와 [GitHub Actions에서 시크릿 사용하기](../../how-tos/write-workflows/choose-what-workflows-do/use-secrets.md)를 참고하세요.

## `jobs.<job_id>.steps[*].name`

GitHub에 표시할 단계의 이름입니다.

## `jobs.<job_id>.steps[*].uses`

작업에서 단계의 일부로 실행할 액션을 선택합니다. 액션은 재사용 가능한 코드 단위입니다. 워크플로와 같은 리포지토리, 공개 리포지토리 또는 [게시된 Docker 컨테이너 이미지](https://hub.docker.com/)에 정의된 액션을 사용할 수 있습니다.

Git ref, SHA 또는 Docker 태그를 지정해 사용 중인 액션의 버전을 포함할 것을 강력히 권장합니다. 버전을 지정하지 않으면 액션 소유자가 업데이트를 게시할 때 워크플로가 중단되거나 예기치 않은 동작이 발생할 수 있습니다.

- 릴리스된 액션 버전의 커밋 SHA를 사용하는 것이 안정성과 보안 면에서 가장 안전합니다.
- 액션이 주 버전 태그를 게시하는 경우 호환성을 유지하면서도 중요 수정 사항과 보안 패치를 받을 것으로 기대할 수 있습니다. 이 동작은 액션 작성자의 재량에 달려 있다는 점에 유의하세요.
- 액션의 기본 브랜치를 사용하면 편리할 수 있지만, 누군가 호환성을 깨는 변경 사항이 있는 새 주 버전을 릴리스하면 워크플로가 중단될 수 있습니다.

일부 액션에는 [`with`](#jobsjob_idstepswith) 키워드를 사용해 설정해야 하는 입력이 필요합니다. 액션의 README 파일을 검토해 필요한 입력을 확인하세요.

액션은 JavaScript, 복합 또는 Docker 컨테이너 액션일 수 있습니다. 사용 중인 액션이 Docker 컨테이너인 경우 Linux 환경에서 작업을 실행해야 합니다. 자세한 내용은 [`runs-on`](#jobsjob_idruns-on)을 참고하세요.

### 예: 버전이 지정된 액션 사용하기

```yaml
steps:
  # Reference a specific commit
  - uses: actions/checkout@8f4b7f84864484a7bf31766abe9204da3cbe65b3
  # Reference the major version of a release
  - uses: actions/checkout@v6
  # Reference a specific version
  - uses: actions/checkout@v6.2.0
  # Reference a branch
  - uses: actions/checkout@main
```

### 예: 공개 액션 사용하기

`{owner}/{repo}@{ref}`

공개 GitHub 리포지토리의 브랜치, ref 또는 SHA를 지정할 수 있습니다.

```yaml
jobs:
  my_first_job:
    steps:
      - name: My first step
        # Uses the default branch of a public repository
        uses: actions/heroku@main
      - name: My second step
        # Uses a specific version tag of a public repository
        uses: actions/aws@v2.0.1
```

### 예: 하위 디렉터리에 있는 공개 액션 사용하기

`{owner}/{repo}/{path}@{ref}`

특정 브랜치, ref 또는 SHA의 공개 GitHub 리포지토리 하위 디렉터리입니다.

```yaml
jobs:
  my_first_job:
    steps:
      - name: My first step
        uses: actions/aws/ec2@main
```

### 예: 실행 중인 커밋에서 워크플로와 같은 리포지토리의 액션 사용하기(권장)

`$/path/to/action`

`$/` 접두사는 자체 리포지토리 참조입니다. 현재 실행 중인 워크플로나 액션과 같은 리포지토리에 저장된 액션을 참조하며, 실행 중인 커밋(실행 중인 워크플로나 액션과 같은 SHA)의 해당 리포지토리로 확인됩니다. 먼저 리포지토리를 체크아웃할 필요가 없으므로 자체 리포지토리 안의 액션을 참조하는 권장 방법입니다.

`$/` 구문은 GitHub Enterprise Server에서 사용할 수 없습니다.

`$/` 참조에는 `@{ref}` 접미사가 포함되어서는 안 됩니다. ref는 항상 실행 중인 워크플로나 액션이 사용하는 커밋이므로 `$/actions/my-action@v1` 같은 참조는 유효하지 않습니다.

`$/`는 항상 이를 호출한 리포지토리가 아니라 이것이 나타나는 파일의 리포지토리를 기준으로 확인됩니다. 예를 들어 한 리포지토리의 재사용 가능한 워크플로가 다른 리포지토리의 워크플로에서 호출되면, 호출되는 워크플로의 `$/` 참조는 호출하는 워크플로의 리포지토리가 아니라 호출되는 워크플로의 리포지토리로 확인됩니다. 이 때문에 액션을 구성할 때 `$/`를 신뢰할 수 있습니다. 반면 상대 `./` 경로는 호출자의 작업 공간에 체크아웃된 것을 기준으로 확인됩니다. 복합 액션의 단계에서 `$/`를 사용하는 방법은 [메타데이터 구문 레퍼런스](metadata-syntax.md#runsstepsuses)를 참고하세요.

다음 표는 액션을 참조하는 방법을 비교합니다.

| 구문 | 확인되는 대상 | 권장 용도 |
| --- | --- | --- |
| `$/path/to/action` | 실행 중인 커밋에서 실행 중인 워크플로나 액션과 같은 리포지토리 | 같은 리포지토리의 액션 |
| `{owner}/{repo}@{ref}` | 지정된 ref의 지정된 리포지토리 | 다른 리포지토리의 액션 |
| `./path/to/action` | 기본 작업 디렉터리(`${{ github.workspace }}`)를 기준으로 한, 러너의 체크아웃된 작업 공간의 경로 | 특수한 경우에만 |

```yaml
on: [push]

jobs:
  my_first_job:
    runs-on: ubuntu-latest
    steps:
      # References an action in the same repository at the running commit
      - uses: $/.github/actions/hello-world-action
```

### 예: 워크플로와 같은 리포지토리의 액션 사용하기

`./path/to/dir`

워크플로의 리포지토리에서 액션이 포함된 디렉터리의 경로입니다. 액션을 사용하기 전에 리포지토리를 체크아웃해야 하며, `./` 경로는 실행 중인 워크플로의 리포지토리가 아니라 러너의 작업 공간을 기준으로 확인됩니다. 대부분의 경우 대신 위에 표시된 `$/` 구문을 사용하세요.

리포지토리 파일 구조의 예는 다음과 같습니다.

```shell
|-- hello-world (repository)
|   |__ .github
|       └── workflows
|           └── my-first-workflow.yml
|       └── actions
|           |__ hello-world-action
|               └── action.yml
```

경로는 기본 작업 디렉터리(`github.workspace`, `$GITHUB_WORKSPACE`)를 기준으로 한 상대 경로(`./`)입니다. 액션이 워크플로와 다른 위치에 리포지토리를 체크아웃하는 경우 로컬 액션에 사용되는 상대 경로를 업데이트해야 합니다.

예제 워크플로 파일은 다음과 같습니다.

```yaml
jobs:
  my_first_job:
    runs-on: ubuntu-latest
    steps:
      # This step checks out a copy of your repository.
      - name: My first step - check out repository
        uses: actions/checkout@v6
      # This step references the directory that contains the action.
      - name: Use local hello-world-action
        uses: ./.github/actions/hello-world-action
```

### 예: Docker Hub 액션 사용하기

`docker://{image}:{tag}`

[Docker Hub](https://hub.docker.com/)에 게시된 Docker 이미지입니다.

```yaml
jobs:
  my_first_job:
    steps:
      - name: My first step
        uses: docker://alpine:3.8
```

### 예: GitHub Packages Container registry 사용하기

`docker://{host}/{image}:{tag}`

GitHub Packages Container registry의 공개 Docker 이미지입니다.

```yaml
jobs:
  my_first_job:
    steps:
      - name: My first step
        uses: docker://ghcr.io/OWNER/IMAGE_NAME
```

### 예: Docker 공개 레지스트리 액션 사용하기

`docker://{host}/{image}:{tag}`

공개 레지스트리의 Docker 이미지입니다. 이 예에서는 `gcr.io`의 Google Container Registry를 사용합니다.

```yaml
jobs:
  my_first_job:
    steps:
      - name: My first step
        uses: docker://gcr.io/cloud-builders/gradle
```

### 예: 워크플로와 다른 비공개 리포지토리의 액션 사용하기

액션이 내부 리포지토리에 있거나 워크플로의 리포지토리에서 액세스할 수 있도록 구성된 비공개 리포지토리에 있으면 액션을 직접 참조할 수 있습니다. 자세한 내용은 [리포지토리의 GitHub Actions 설정 관리하기](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository)와 [리포지토리의 GitHub Actions 설정 관리하기](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository#allowing-access-to-components-in-a-private-repository)를 참고하세요.

액션이 액세스를 허용하도록 구성된 리포지토리에 없으면 리포지토리를 체크아웃하고 액션을 로컬로 참조해야 합니다. 개인용 액세스 토큰을 생성하고 토큰을 시크릿으로 추가하세요. 다음 예는 액션을 참조하는 이 방법을 보여 줍니다. 자세한 내용은 [개인용 액세스 토큰 관리하기](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens)와 [GitHub Actions에서 시크릿 사용하기](../../how-tos/write-workflows/choose-what-workflows-do/use-secrets.md)를 참고하세요.

예의 `PERSONAL_ACCESS_TOKEN`을 시크릿의 이름으로 바꾸세요.

```yaml
jobs:
  my_first_job:
    steps:
      - name: Check out repository
        uses: actions/checkout@v6
        with:
          repository: octocat/my-private-repo
          ref: v1.0
          token: ${{ secrets.PERSONAL_ACCESS_TOKEN }}
          path: ./.github/actions/my-private-repo
      - name: Run my action
        uses: ./.github/actions/my-private-repo/my-action
```

또는 개인용 액세스 토큰 소유자가 떠나더라도 워크플로가 계속 실행되도록 개인용 액세스 토큰 대신 GitHub App을 사용하세요. 자세한 내용은 [GitHub Actions 워크플로에서 GitHub App으로 인증된 API 요청 보내기](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/making-authenticated-api-requests-with-a-github-app-in-a-github-actions-workflow)를 참고하세요.

## `jobs.<job_id>.steps[*].run`

운영 체제의 셸을 사용해 21,000자를 초과하지 않는 명령줄 프로그램을 실행합니다. `name`을 제공하지 않으면 단계 이름은 기본적으로 `run` 명령에 지정된 텍스트가 됩니다.

명령은 기본적으로 비로그인 셸을 사용해 실행됩니다. 다른 셸을 선택하고 명령을 실행하는 데 사용되는 셸을 사용자 지정할 수 있습니다. 자세한 내용은 [`jobs.<job_id>.steps[*].shell`](#jobsjob_idstepsshell)을 참고하세요.

각 `run` 키워드는 러너 환경의 새 프로세스와 셸을 나타냅니다. 여러 줄 명령을 제공하면 각 줄은 같은 셸에서 실행됩니다. 예를 들면 다음과 같습니다.

- 한 줄 명령:

    ```yaml
    - name: Install Dependencies
      run: npm install
    ```

- 여러 줄 명령:

    ```yaml
    - name: Clean install dependencies and build
      run: |
        npm ci
        npm run build
    ```

## `jobs.<job_id>.steps[*].working-directory`

`working-directory` 키워드를 사용해 명령을 실행할 작업 디렉터리를 지정할 수 있습니다.

```yaml
- name: Clean temp directory
  run: rm -rf *
  working-directory: ./temp
```

또는 작업의 모든 `run` 단계나 전체 워크플로의 모든 `run` 단계에 대한 기본 작업 디렉터리를 지정할 수 있습니다. 자세한 내용은 [`defaults.run.working-directory`](#defaultsrunworking-directory)와 [`jobs.<job_id>.defaults.run.working-directory`](#jobsjob_iddefaultsrunworking-directory)를 참고하세요.

`run` 단계를 사용해 스크립트를 실행할 수도 있습니다. 자세한 내용은 [워크플로에 스크립트 추가하기](../../how-tos/write-workflows/choose-what-workflows-do/add-scripts.md)를 참고하세요.

## `jobs.<job_id>.steps[*].shell`

`shell` 키워드를 사용해 러너 운영 체제의 기본 셸 설정과 작업의 기본값을 재정의할 수 있습니다. 기본 제공 `shell` 키워드를 사용하거나 사용자 지정 셸 옵션 집합을 정의할 수 있습니다. 내부적으로 실행되는 셸 명령은 `run` 키워드에 지정된 명령이 포함된 임시 파일을 실행합니다.

| 지원되는 플랫폼 | `shell` 매개변수 | 설명 | 내부적으로 실행되는 명령 |
| ------------------ | ----------------- | ---------- | ----------------------------------------------- |
| Linux / macOS | 지정되지 않음 | Windows가 아닌 플랫폼의 기본 셸입니다. `bash`가 명시적으로 지정된 경우와 다른 명령을 실행한다는 점에 유의하세요. 경로에서 `bash`를 찾을 수 없으면 `sh`로 처리됩니다. | `bash -e {0}` |
| 모두 | `bash` | Windows가 아닌 플랫폼의 기본 셸이며 `sh`로 대체됩니다. Windows에서 bash 셸을 지정하면 Git for Windows에 포함된 bash 셸이 사용됩니다. | `bash --noprofile --norc -eo pipefail {0}` |
| 모두 | `pwsh` | PowerShell Core입니다. GitHub는 스크립트 이름에 `.ps1` 확장자를 추가합니다. | `pwsh -command ". '{0}'"` |
| 모두 | `python` | python 명령을 실행합니다. | `python {0}` |
| Linux / macOS | `sh` | 셸이 제공되지 않고 경로에서 `bash`를 찾을 수 없는 경우 Windows가 아닌 플랫폼의 대체 동작입니다. | `sh -e {0}` |
| Windows | `cmd` | GitHub는 스크립트 이름에 `.cmd` 확장자를 추가하고 `{0}`을 대체합니다. | `%ComSpec% /D /E:ON /V:OFF /S /C "CALL "{0}""`. |
| Windows | `pwsh` | Windows에서 사용되는 기본 셸입니다. PowerShell Core입니다. GitHub는 스크립트 이름에 `.ps1` 확장자를 추가합니다. 자체 호스팅 Windows 러너에 *PowerShell Core*가 설치되어 있지 않으면 대신 *PowerShell Desktop*이 사용됩니다. | `pwsh -command ". '{0}'"`. |
| Windows | `powershell` | PowerShell Desktop입니다. GitHub는 스크립트 이름에 `.ps1` 확장자를 추가합니다. | `powershell -command ". '{0}'"`. |

또는 작업의 모든 `run` 단계나 전체 워크플로의 모든 `run` 단계에 대한 기본 셸을 지정할 수 있습니다. 자세한 내용은 [`defaults.run.shell`](#defaultsrunshell)과 [`jobs.<job_id>.defaults.run.shell`](#jobsjob_iddefaultsrunshell)을 참고하세요.

### 예: Bash를 사용해 명령 실행하기

```yaml
steps:
  - name: Display the path
    shell: bash
    run: echo $PATH
```

### 예: Windows `cmd`를 사용해 명령 실행하기

```yaml
steps:
  - name: Display the path
    shell: cmd
    run: echo %PATH%
```

### 예: PowerShell Core를 사용해 명령 실행하기

```yaml
steps:
  - name: Display the path
    shell: pwsh
    run: echo ${env:PATH}
```

### 예: PowerShell Desktop을 사용해 명령 실행하기

```yaml
steps:
  - name: Display the path
    shell: powershell
    run: echo ${env:PATH}
```

### 예: 인라인 Python 스크립트 실행하기

```yaml
steps:
  - name: Display the path
    shell: python
    run: |
      import os
      print(os.environ['PATH'])
```

### 사용자 지정 셸

`command [options] {0} [more_options]`를 사용해 `shell` 값을 템플릿 문자열로 설정할 수 있습니다. GitHub는 문자열에서 공백으로 구분된 첫 번째 단어를 명령으로 해석하고 `{0}`에 임시 스크립트의 파일 이름을 삽입합니다.

예를 들면 다음과 같습니다.

```yaml
steps:
  - name: Display the environment variables and their values
    shell: perl {0}
    run: |
      print %ENV
```

사용하는 명령(이 예에서는 `perl`)이 러너에 설치되어 있어야 합니다.

GitHub 호스팅 러너에 포함된 소프트웨어에 대한 정보는 [GitHub 호스팅 러너](../../concepts/runners/github-hosted-runners.md#preinstalled-software-for-github-owned-images)를 참고하세요.

### 종료 코드와 오류 동작 기본 설정

기본 제공 셸 키워드의 경우 GitHub 호스팅 러너가 실행하는 다음 기본값을 제공합니다. 셸 스크립트를 실행할 때 이 지침을 사용해야 합니다.

- `bash`/`sh`:

    - 기본적으로 `sh`와 `bash` 모두에 `set -e`를 사용해 빠른 실패 동작이 적용됩니다. `shell: bash`가 지정되면 0이 아닌 종료 상태를 생성하는 파이프라인에서 조기에 종료되도록 `-o pipefail`도 적용됩니다.
    - 셸 옵션에 템플릿 문자열을 제공해 셸 매개변수를 완전히 제어할 수 있습니다. 예: `bash {0}`.
    - `sh`와 유사한 셸은 스크립트에서 마지막으로 실행된 명령의 종료 코드로 종료되며, 이는 액션의 기본 동작이기도 합니다. 러너는 이 종료 코드에 따라 단계의 상태를 실패/성공으로 보고합니다.

- `powershell`/`pwsh`

    - 가능한 경우 빠른 실패 동작을 적용합니다. `pwsh`와 `powershell` 기본 제공 셸의 경우 스크립트 내용 앞에 `$ErrorActionPreference = 'stop'`을 추가합니다.
    - 액션 상태가 스크립트의 마지막 종료 코드를 반영하도록 powershell 스크립트 끝에 `if ((Test-Path -LiteralPath variable:\LASTEXITCODE)) { exit $LASTEXITCODE }`를 추가합니다.
    - 사용자는 필요에 따라 기본 제공 셸을 사용하지 않고 `pwsh -File {0}`이나 `powershell -Command "& '{0}'"` 같은 사용자 지정 셸 옵션을 제공해 언제든지 이 동작을 사용하지 않을 수 있습니다.

- `cmd`

    - 각 오류 코드를 확인하고 그에 따라 대응하도록 스크립트를 작성하는 것 외에는 빠른 실패 동작을 완전히 선택할 방법이 없는 것으로 보입니다. 이 동작을 기본적으로 제공할 수 없으므로 스크립트에 이 동작을 직접 작성해야 합니다.
    - `cmd.exe`는 마지막으로 실행한 프로그램의 오류 수준으로 종료되며 오류 코드를 러너에 반환합니다. 이 동작은 앞의 `sh`와 `pwsh` 기본 동작과 내부적으로 일관되고 `cmd.exe`의 기본값이므로 그대로 유지됩니다.

## `jobs.<job_id>.steps[*].with`

액션에 정의된 입력 매개변수의 `map`입니다. 각 입력 매개변수는 키/값 쌍입니다. 입력 매개변수는 환경 변수로 설정됩니다. 변수에는 `INPUT_` 접두사가 붙고 대문자로 변환됩니다.

Docker 컨테이너에 정의된 입력 매개변수는 `args`를 사용해야 합니다. 자세한 내용은 [`jobs.<job_id>.steps[*].with.args`](#jobsjob_idstepswithargs)를 참고하세요.

### `jobs.<job_id>.steps[*].with`의 예

`hello_world` 액션에 정의된 세 개의 입력 매개변수(`first_name`, `middle_name`, `last_name`)를 정의합니다. 이러한 입력 변수는 `hello-world` 액션에서 `INPUT_FIRST_NAME`, `INPUT_MIDDLE_NAME`, `INPUT_LAST_NAME` 환경 변수로 액세스할 수 있습니다.

```yaml
jobs:
  my_first_job:
    steps:
      - name: My first step
        uses: actions/hello_world@main
        with:
          first_name: Mona
          middle_name: The
          last_name: Octocat
```

## `jobs.<job_id>.steps[*].with.args`

Docker 컨테이너의 입력을 정의하는 `string`입니다. GitHub는 컨테이너가 시작될 때 `args`를 컨테이너의 `ENTRYPOINT`에 전달합니다. 이 매개변수에서는 `array of strings`가 지원되지 않습니다. 공백이 포함된 단일 인수는 큰따옴표 `""`로 묶어야 합니다.

### `jobs.<job_id>.steps[*].with.args`의 예

```yaml
steps:
  - name: Explain why this job ran
    uses: octo-org/action-name@main
    with:
      entrypoint: /bin/echo
      args: The ${{ github.event_name }} event triggered this step.
```

`args`는 `Dockerfile`의 `CMD` 명령 대신 사용됩니다. `Dockerfile`에서 `CMD`를 사용하는 경우 다음 지침을 선호하는 순서대로 사용하세요.

1. 필수 인수를 액션의 README에 문서화하고 `CMD` 명령에서 생략합니다.
1. `args`를 지정하지 않고도 액션을 사용할 수 있는 기본값을 사용합니다.
1. 액션이 `--help` 플래그나 비슷한 것을 제공하는 경우, 액션이 스스로를 문서화하도록 이를 기본값으로 사용합니다.

## `jobs.<job_id>.steps[*].with.entrypoint`

`Dockerfile`의 Docker `ENTRYPOINT`를 재정의하거나, 아직 지정되지 않은 경우 설정합니다. 셸 형식과 exec 형식이 있는 Docker `ENTRYPOINT` 명령과 달리 `entrypoint` 키워드는 실행할 실행 파일을 정의하는 단일 문자열만 허용합니다.

### `jobs.<job_id>.steps[*].with.entrypoint`의 예

```yaml
steps:
  - name: Run a custom command
    uses: octo-org/action-name@main
    with:
      entrypoint: /a/different/executable
```

`entrypoint` 키워드는 Docker 컨테이너 액션과 함께 사용하기 위한 것입니다. JavaScript 액션에서는 다른 [`jobs.<job_id>.steps[*].with`](#jobsjob_idstepswith) 입력과 똑같이 작동합니다.

## `jobs.<job_id>.steps[*].env`

러너 환경에서 단계가 사용할 변수를 설정합니다. 전체 워크플로나 작업에 대해 변수를 설정할 수도 있습니다. 자세한 내용은 [`env`](#env)와 [`jobs.<job_id>.env`](#jobsjob_idenv)를 참고하세요.

같은 이름으로 둘 이상의 환경 변수가 정의되어 있으면 GitHub는 가장 구체적인 변수를 사용합니다. 예를 들어 단계에 정의된 환경 변수는 단계가 실행되는 동안 같은 이름의 작업 및 워크플로 환경 변수를 재정의합니다. 작업에 정의된 환경 변수는 작업이 실행되는 동안 같은 이름의 워크플로 변수를 재정의합니다.

공개 액션은 README 파일에 예상되는 변수를 지정할 수 있습니다. 비밀번호나 토큰 같은 비밀 값이나 민감한 값을 설정하는 경우 `secrets` 컨텍스트를 사용해 시크릿을 설정해야 합니다. 자세한 내용은 [컨텍스트 레퍼런스](contexts.md)를 참고하세요.

### `jobs.<job_id>.steps[*].env`의 예

```yaml
steps:
  - name: My first action
    env:
      GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
      FIRST_NAME: Mona
      LAST_NAME: Octocat
```

## `jobs.<job_id>.steps[*].continue-on-error`

단계가 실패할 때 작업이 실패하지 않게 합니다. 이 단계가 실패해도 작업이 통과하도록 허용하려면 `true`로 설정하세요.

## `jobs.<job_id>.steps[*].timeout-minutes`

프로세스를 종료하기 전에 단계를 실행할 최대 시간(분)입니다. 최댓값은 GitHub 호스팅 러너와 자체 호스팅 러너 모두 360입니다.

소수 값은 지원되지 않습니다. `timeout-minutes`는 양의 정수여야 합니다.

## `jobs.<job_id>.steps[*].background`

작업이 단계가 끝나기를 기다리지 않고 다음 단계로 계속 진행하도록 단계를 비동기적으로 실행합니다. 데이터베이스, 서버, 모니터링 태스크처럼 다른 단계와 함께 실행되어야 하는 장기 실행 프로세스에 `background: true`를 사용하세요. 나중에 [`wait`](#jobsjob_idstepswait)나 [`wait-all`](#jobsjob_idstepswait-all)을 사용해 백그라운드 단계와 동기화하거나 [`cancel`](#jobsjob_idstepscancel)로 중지합니다.

`run`이나 `uses`를 사용하는 단계에 `background`를 사용할 수 있습니다. [`wait`](#jobsjob_idstepswait)나 [`cancel`](#jobsjob_idstepscancel)에서 백그라운드 단계를 참조하려면 단계에 [`id`](#jobsjob_idstepsid)를 지정하세요. 단일 작업에서 최대 10개의 백그라운드 단계를 동시에 실행할 수 있으며, 추가 백그라운드 단계는 슬롯이 빌 때까지 대기합니다.

백그라운드 단계의 출력과 환경 변경 사항은 해당 단계를 포함하는 `wait` 또는 `wait-all` 단계를 실행한 후에만 사용할 수 있습니다. 백그라운드 단계가 실패하면 이를 포함하는 다음 `wait` 또는 `wait-all`에서 작업이 실패합니다(해당 단계에 [`continue-on-error`](#jobsjob_idstepscontinue-on-error)가 설정되어 있지 않은 경우). 작업 후 정리 전에 암시적 `wait-all`이 실행됩니다.

세밀한 제어가 필요할 때 `background`를 사용하세요. 예를 들어 이후 단계가 실행되는 동안 계속 유지되는 장기 실행 프로세스(서버나 데이터베이스 등)를 시작하거나, [`wait`](#jobsjob_idstepswait)나 [`cancel`](#jobsjob_idstepscancel)로 특정 단계를 참조하거나, 백그라운드 작업을 다른 단계와 번갈아 실행하는 경우입니다. 반대로 작업이 계속되기 전에 모두 완료되어야 하는 독립적인 단계 그룹이 있다면 [`parallel`](#jobsjob_idstepsparallel)이 더 편리한 축약 표현입니다.

!!! note "Note"

    복합 액션 안의 단계에는 `background`를 사용할 수 없습니다. 복합 액션 자체는 백그라운드 단계로 실행될 수 있지만 내부적으로 백그라운드 단계를 선언할 수는 없습니다.

### 예: 백그라운드에서 단계 실행하기

```yaml
steps:
  - name: Start server
    id: server
    run: npm start
    background: true

  - name: Run tests against the server
    run: npm test

  - name: Wait for the server step to finish
    wait: server
```

## `jobs.<job_id>.steps[*].wait`

하나 이상의 백그라운드 단계가 완료될 때까지 작업을 일시 중지합니다. `wait` 단계는 자체적으로 작업을 수행하지 않으며 참조된 백그라운드 단계가 끝날 때까지 차단하기만 합니다. 단일 단계 `id`를 문자열로 제공하거나 여러 단계 `id`를 배열로 제공하세요.

`wait` 단계가 완료되면 이후 단계에서 참조된 백그라운드 단계의 출력을 사용할 수 있게 됩니다. 참조된 백그라운드 단계가 실패했으면 `wait` 단계도 실패합니다.

!!! note "Note"

    `wait` 단계는 항상 실행되며 [`if`](#jobsjob_idstepsif) 조건문을 지원하지 않습니다.

### 예: 특정 백그라운드 단계 기다리기

```yaml
steps:
  - name: Build frontend
    id: build-frontend
    run: npm run build:frontend
    background: true

  - name: Build backend
    id: build-backend
    run: npm run build:backend
    background: true

  - name: Run linter while builds run
    run: npm run lint

  - name: Wait for both builds to finish
    wait: [build-frontend, build-backend]

  - name: Run tests
    run: npm test
```

## `jobs.<job_id>.steps[*].wait-all`

모든 활성 백그라운드 단계가 완료될 때까지 작업을 일시 중지합니다. 여러 백그라운드 단계가 실행 중이고 계속하기 전에 모두 끝나기를 원할 때 유용합니다. `wait`와 마찬가지로 `wait-all` 단계는 기다린 백그라운드 단계 중 하나라도 실패하면 실패합니다. 단, [`continue-on-error`](#jobsjob_idstepscontinue-on-error)를 `true`로 설정한 경우는 예외입니다.

`wait-all` 키워드는 인수를 받지 않습니다.

!!! note "Note"

    `wait-all` 단계는 항상 실행되며 [`if`](#jobsjob_idstepsif) 조건문을 지원하지 않습니다.

### 예: 모든 백그라운드 단계 기다리기

```yaml
steps:
  - name: Start database
    id: db
    run: docker run -d postgres:15
    background: true

  - name: Start cache
    id: cache
    run: docker run -d redis:7
    background: true

  - name: Run integration tests
    run: npm run test:integration

  - name: Wait for all services to stop
    wait-all:
```

## `jobs.<job_id>.steps[*].cancel`

실행 중인 백그라운드 단계를 정상적으로 종료합니다. 러너는 단계의 프로세스가 정리할 수 있도록 종료 시그널(`SIGTERM`)을 보내고, 짧은 유예 기간 안에 종료되지 않으면 강제로 중지합니다(`SIGKILL`). `cancel` 키워드는 `id`로 단일 백그라운드 단계를 대상으로 지정합니다.

!!! note "Note"

    `cancel` 단계는 항상 실행되며 [`if`](#jobsjob_idstepsif) 조건문을 지원하지 않습니다.

### 예: 백그라운드 단계 취소하기

```yaml
steps:
  - name: Start long-running monitor
    id: monitor
    run: ./scripts/monitor.sh
    background: true

  - name: Run the main task
    run: npm test

  - name: Stop the monitor
    cancel: monitor
```

## `jobs.<job_id>.steps[*].parallel`

단계 그룹을 동시에 실행한 다음, 계속하기 전에 모든 단계가 끝날 때까지 기다립니다. `parallel` 키워드는 축약 표현입니다. 그룹의 모든 단계는 백그라운드 단계로 실행되며 그룹의 끝에 암시적 `wait`가 있습니다. 동시에 실행할 수 있고 개별적으로 참조할 필요가 없는 독립적인 단계 그룹이 있을 때 사용하세요.

여러 구성 요소를 한 번에 빌드하는 경우처럼 작업이 다음으로 넘어가기 전에 모두 끝나야 하는 독립적인 단계 그룹이 있으면 `parallel`을 사용하세요. 이후 단계가 실행되는 동안 계속 유지되는 장기 실행 프로세스(서버나 데이터베이스 등)를 시작하거나, [`wait`](#jobsjob_idstepswait)나 [`cancel`](#jobsjob_idstepscancel)로 특정 단계를 참조하거나, 백그라운드 작업을 다른 단계와 번갈아 실행하는 등 더 세밀한 제어가 필요하면 [`background`](#jobsjob_idstepsbackground)를 사용하세요. 요컨대 `parallel`은 더 제한적이지만 "이 그룹을 한 번에 실행"하는 경우에 더 편리하고, `background`는 범용 기본 요소입니다.

그룹의 각 단계에는 다른 백그라운드 단계와 같은 10단계 동시성 제한이 적용됩니다.

!!! note "Note"

    복합 액션 안에서는 `parallel`을 사용할 수 없습니다.

### 예: 단계를 병렬로 실행하기

```yaml
steps:
  - uses: actions/checkout@v6

  - parallel:
      - name: Build frontend
        run: npm run build:frontend

      - name: Build backend
        run: npm run build:backend

      - name: Build docs
        run: npm run build:docs

  - name: Run tests after all builds complete
    run: npm test
```

위의 그룹은 각 단계를 `background: true`로 선언하고 그 뒤에 `wait` 단계를 두는 것과 같습니다.

## `jobs.<job_id>.timeout-minutes`

GitHub가 작업을 자동으로 취소하기 전에 작업이 실행되도록 허용할 최대 시간(분)입니다. 기본값: 360

시간 제한이 러너의 작업 실행 시간 제한을 초과하면 작업은 대신 실행 시간 제한에 도달할 때 취소됩니다. 작업 실행 시간 제한에 대한 자세한 내용은 GitHub 호스팅 러너의 경우 [청구와 사용량](../../concepts/billing-and-usage.md#usage-limits-and-policy)을, 자체 호스팅 러너 사용 제한의 경우 [Actions 제한](../limits.md)을 참고하세요.

!!! note "Note"

    `GITHUB_TOKEN`은 작업이 끝나거나 최대 24시간이 지나면 만료됩니다. 자체 호스팅 러너의 경우 작업 시간 제한이 24시간보다 크면 토큰이 제한 요인이 될 수 있습니다. `GITHUB_TOKEN`에 대한 자세한 내용은 [워크플로에서 GITHUB_TOKEN으로 인증하기](../../tutorials/authenticate-with-github_token.md)를 참고하세요.

## `jobs.<job_id>.strategy`

`jobs.<job_id>.strategy`를 사용해 작업에 매트릭스 전략을 사용합니다. 매트릭스 전략을 사용하면 단일 작업 정의에서 변수를 사용해 변수의 조합을 기반으로 하는 여러 작업 실행을 자동으로 만들 수 있습니다. 예를 들어 매트릭스 전략을 사용해 언어의 여러 버전이나 여러 운영 체제에서 코드를 테스트할 수 있습니다. 자세한 내용은 [워크플로에서 작업의 변형 실행하기](../../how-tos/write-workflows/choose-what-workflows-do/run-job-variations.md)를 참고하세요.

## `jobs.<job_id>.strategy.matrix`

`jobs.<job_id>.strategy.matrix`를 사용해 서로 다른 작업 구성의 매트릭스를 정의합니다. 자세한 내용은 [워크플로에서 작업의 변형 실행하기](../../how-tos/write-workflows/choose-what-workflows-do/run-job-variations.md)를 참고하세요.

매트릭스는 워크플로 실행당 최대 256개의 작업을 생성합니다. 이 제한은 GitHub 호스팅 러너와 자체 호스팅 러너 모두에 적용됩니다.

정의한 변수는 `matrix` 컨텍스트의 속성이 되며 워크플로 파일의 다른 영역에서 속성을 참조할 수 있습니다. 이 예에서는 `matrix.version`과 `matrix.os`를 사용해 작업이 사용 중인 `version`과 `os`의 현재 값에 액세스할 수 있습니다. 자세한 내용은 [컨텍스트 레퍼런스](contexts.md)를 참고하세요.

!!! note "Note"

    변수 이름은 대소문자를 구분하지 않습니다. 예를 들어 `OS`와 `os`는 같은 변수로 취급됩니다.

기본적으로 GitHub는 러너의 가용성에 따라 병렬로 실행되는 작업 수를 최대화합니다. 매트릭스의 변수 순서에 따라 작업이 만들어지는 순서가 결정됩니다. 처음 정의한 변수가 워크플로 실행에서 만들어지는 첫 번째 작업이 됩니다.

### 단일 차원 매트릭스 사용하기

다음 워크플로는 `[10, 12, 14]` 값으로 `version` 변수를 정의합니다. 이 워크플로는 변수의 각 값에 대해 하나씩 세 개의 작업을 실행합니다. 각 작업은 `matrix.version` 컨텍스트를 통해 `version` 값에 액세스하고 그 값을 `actions/setup-node` 액션에 `node-version`으로 전달합니다.

```yaml
jobs:
  example_matrix:
    strategy:
      matrix:
        version: [10, 12, 14]
    steps:
      - uses: actions/setup-node@v7
        with:
          node-version: ${{ matrix.version }}
```

### 다차원 매트릭스 사용하기

다차원 매트릭스를 만들려면 여러 변수를 지정합니다. 변수의 가능한 각 조합에 대해 작업이 실행됩니다.

예를 들어 다음 워크플로는 두 개의 변수를 지정합니다.

- `os` 변수에 지정된 두 개의 운영 체제
- `version` 변수에 지정된 세 개의 Node.js 버전

이 워크플로는 `os`와 `version` 변수의 각 조합에 대해 하나씩 여섯 개의 작업을 실행합니다. 각 작업은 `runs-on` 값을 현재 `os` 값으로 설정하고 현재 `version` 값을 `actions/setup-node` 액션에 전달합니다.

```yaml
jobs:
  example_matrix:
    strategy:
      matrix:
        os: [ubuntu-22.04, ubuntu-24.04]
        version: [10, 12, 14]
    runs-on: ${{ matrix.os }}
    steps:
      - uses: actions/setup-node@v7
        with:
          node-version: ${{ matrix.version }}
```

매트릭스의 변수 구성은 `object`의 `array`일 수 있습니다. 예를 들어 다음 매트릭스는 해당하는 컨텍스트가 있는 4개의 작업을 생성합니다.

```yaml
matrix:
  os:
    - ubuntu-latest
    - macos-latest
  node:
    - version: 14
    - version: 20
      env: NODE_OPTIONS=--openssl-legacy-provider
```

매트릭스의 각 작업에는 아래와 같이 `os`와 `node` 값의 고유한 조합이 있습니다.

```yaml
- matrix.os: ubuntu-latest
  matrix.node.version: 14
- matrix.os: ubuntu-latest
  matrix.node.version: 20
  matrix.node.env: NODE_OPTIONS=--openssl-legacy-provider
- matrix.os: macos-latest
  matrix.node.version: 14
- matrix.os: macos-latest
  matrix.node.version: 20
  matrix.node.env: NODE_OPTIONS=--openssl-legacy-provider
```

## `jobs.<job_id>.strategy.matrix.include`

`include` 목록의 각 객체에 대해, 객체의 키:값 쌍 중 어느 것도 원래 매트릭스 값을 덮어쓰지 않으면 키:값 쌍이 각 매트릭스 조합에 추가됩니다. 객체를 어떤 매트릭스 조합에도 추가할 수 없으면 대신 새 매트릭스 조합이 만들어집니다. 원래 매트릭스 값은 덮어쓰이지 않지만 추가된 매트릭스 값은 덮어쓰일 수 있다는 점에 유의하세요.

### 예: 구성 확장하기

예를 들어 다음 워크플로는 `os`와 `node`의 각 조합에 대해 하나씩 네 개의 작업을 실행합니다. `os` 값이 `windows-latest`이고 `node` 값이 `16`인 작업이 실행되면 값이 `6`인 `npm`이라는 추가 변수가 작업에 포함됩니다.

```yaml
jobs:
  example_matrix:
    strategy:
      matrix:
        os: [windows-latest, ubuntu-latest]
        node: [14, 16]
        include:
          - os: windows-latest
            node: 16
            npm: 6
    runs-on: ${{ matrix.os }}
    steps:
      - uses: actions/setup-node@v7
        with:
          node-version: ${{ matrix.node }}
      - if: ${{ matrix.npm }}
        run: npm install -g npm@${{ matrix.npm }}
      - run: npm --version
```

### 예: 구성 추가하기

예를 들어 이 매트릭스는 매트릭스에 있는 `os`와 `version`의 각 조합에 대해 하나씩, 그리고 `os` 값이 `windows-latest`이고 `version` 값이 `17`인 작업을 더해 10개의 작업을 실행합니다.

```yaml
jobs:
  example_matrix:
    strategy:
      matrix:
        os: [macos-latest, windows-latest, ubuntu-latest]
        version: [12, 14, 16]
        include:
          - os: windows-latest
            version: 17
```

매트릭스 변수를 지정하지 않으면 `include` 아래의 모든 구성이 실행됩니다. 예를 들어 다음 워크플로는 각 `include` 항목에 대해 하나씩 두 개의 작업을 실행합니다. 이를 통해 매트릭스를 완전히 채우지 않고도 매트릭스 전략을 활용할 수 있습니다.

```yaml
jobs:
  includes_only:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        include:
          - site: "production"
            datacenter: "site-a"
          - site: "staging"
            datacenter: "site-b"
```

## `jobs.<job_id>.strategy.matrix.exclude`

제외된 구성은 부분적으로만 일치해도 제외됩니다.

모든 `include` 조합은 `exclude` 후에 처리됩니다. 따라서 `include`를 사용해 이전에 제외된 조합을 다시 추가할 수 있습니다.

## `jobs.<job_id>.strategy.fail-fast`

`jobs.<job_id>.strategy.fail-fast`와 `jobs.<job_id>.continue-on-error`로 작업 실패를 처리하는 방식을 제어할 수 있습니다.

`jobs.<job_id>.strategy.fail-fast`는 전체 매트릭스에 적용됩니다. `jobs.<job_id>.strategy.fail-fast`가 `true`로 설정되어 있거나 해당 표현식이 `true`로 평가되면, 매트릭스의 작업이 하나라도 실패할 때 GitHub는 매트릭스에서 진행 중이거나 대기 중인 모든 작업을 취소합니다. 이 속성의 기본값은 `true`입니다.

`jobs.<job_id>.continue-on-error`는 단일 작업에 적용됩니다. `jobs.<job_id>.continue-on-error`가 `true`이면 `jobs.<job_id>.continue-on-error: true`가 있는 작업이 실패하더라도 매트릭스의 다른 작업은 계속 실행됩니다.

`jobs.<job_id>.strategy.fail-fast`와 `jobs.<job_id>.continue-on-error`를 함께 사용할 수 있습니다. 예를 들어 다음 워크플로는 네 개의 작업을 시작합니다. 각 작업의 `continue-on-error`는 `matrix.experimental`의 값으로 결정됩니다. `continue-on-error: false`인 작업 중 하나라도 실패하면 진행 중이거나 대기 중인 모든 작업이 취소됩니다. `continue-on-error: true`인 작업이 실패하면 다른 작업은 영향을 받지 않습니다.

```yaml
jobs:
  test:
    runs-on: ubuntu-latest
    continue-on-error: ${{ matrix.experimental }}
    strategy:
      fail-fast: true
      matrix:
        version: [6, 7, 8]
        experimental: [false]
        include:
          - version: 9
            experimental: true
```

## `jobs.<job_id>.strategy.max-parallel`

기본적으로 GitHub는 러너의 가용성에 따라 병렬로 실행되는 작업 수를 최대화합니다.

## `jobs.<job_id>.continue-on-error`

`jobs.<job_id>.continue-on-error`는 단일 작업에 적용됩니다. `jobs.<job_id>.continue-on-error`가 `true`이면 `jobs.<job_id>.continue-on-error: true`가 있는 작업이 실패하더라도 매트릭스의 다른 작업은 계속 실행됩니다.

작업이 실패할 때 워크플로 실행이 실패하지 않게 합니다. 이 작업이 실패해도 워크플로 실행이 통과하도록 허용하려면 `true`로 설정하세요.

### 예: 특정 매트릭스 작업의 실패로 워크플로 실행이 실패하지 않게 하기

워크플로 실행을 실패로 만들지 않고 작업 매트릭스의 특정 작업이 실패하도록 허용할 수 있습니다. 예를 들어 `node`가 `15`로 설정된 실험적 작업만 워크플로 실행을 실패로 만들지 않고 실패하도록 허용하려는 경우입니다.

```yaml
runs-on: ${{ matrix.os }}
continue-on-error: ${{ matrix.experimental }}
strategy:
  fail-fast: false
  matrix:
    node: [13, 14]
    os: [macos-latest, ubuntu-latest]
    experimental: [false]
    include:
      - node: 15
        os: ubuntu-latest
        experimental: true
```

## `jobs.<job_id>.container`

!!! note "Note"

    워크플로에서 Docker 컨테이너 액션, 작업 컨테이너 또는 서비스 컨테이너를 사용하는 경우 다음과 같이 Linux 러너를 사용해야 합니다.

    - GitHub 호스팅 러너를 사용하는 경우 Ubuntu 러너를 사용해야 합니다.
    - 자체 호스팅 러너를 사용하는 경우 Linux 머신을 러너로 사용해야 하며 Docker가 설치되어 있어야 합니다.

`jobs.<job_id>.container`를 사용하면, 컨테이너를 지정하지 않은 작업의 단계를 실행할 컨테이너를 만들 수 있습니다. 스크립트와 컨테이너 액션을 모두 사용하는 단계가 있으면, 컨테이너 액션은 같은 볼륨 마운트를 사용해 같은 네트워크에서 형제 컨테이너로 실행됩니다.

`container`를 설정하지 않으면, 단계가 컨테이너에서 실행되도록 구성된 액션을 참조하지 않는 한 모든 단계가 `runs-on`에 지정된 호스트에서 직접 실행됩니다.

!!! note "Note"

    컨테이너 안에서 `run` 단계의 기본 셸은 `bash`가 아니라 `sh`입니다. [`jobs.<job_id>.defaults.run`](#jobsjob_iddefaultsrun)이나 [`jobs.<job_id>.steps[*].shell`](#jobsjob_idstepsshell)로 재정의할 수 있습니다.

### 예제: 컨테이너 안에서 작업 실행하기

```yaml
name: CI
on:
  push:
    branches: [ main ]
jobs:
  container-test-job:
    runs-on: ubuntu-latest
    container:
      image: node:18
      env:
        NODE_ENV: development
      ports:
        - 80
      volumes:
        - my_docker_volume:/volume_mount
      options: --cpus 1
    steps:
      - name: Check for dockerenv file
        run: (ls /.dockerenv && echo Found dockerenv) || (echo No dockerenv)
```

컨테이너 이미지만 지정할 때는 `image` 키워드를 생략할 수 있습니다.

```yaml
jobs:
  container-test-job:
    runs-on: ubuntu-latest
    container: node:18
```

## `jobs.<job_id>.container.image`

`jobs.<job_id>.container.image`를 사용해 액션을 실행할 컨테이너로 사용할 Docker 이미지를 정의합니다. 값은 Docker Hub 이미지 이름이나 레지스트리 이름일 수 있습니다.

!!! note "Note"

    Docker Hub는 일반적으로 푸시와 풀 작업 모두에 속도 제한을 적용하며, 이는 자체 호스팅 러너의 작업에 영향을 줍니다. 하지만 GitHub와 Docker 사이의 계약에 따라 GitHub 호스팅 러너에는 이러한 제한이 적용되지 않습니다.

## `jobs.<job_id>.container.credentials`

이미지의 컨테이너 레지스트리에서 이미지를 풀할 때 인증이 필요하면, `jobs.<job_id>.container.credentials`를 사용해 `username`과 `password`의 `map`을 설정할 수 있습니다. 자격 증명은 [`docker login`](https://docs.docker.com/engine/reference/commandline/login/) 명령에 제공하는 값과 같습니다.

### 예제: 컨테이너 레지스트리의 자격 증명 정의하기

```yaml
container:
  image: ghcr.io/owner/image
  credentials:
     username: ${{ github.actor }}
     password: ${{ secrets.github_token }}
```

## `jobs.<job_id>.container.env`

`jobs.<job_id>.container.env`를 사용해 컨테이너에 환경 변수의 `map`을 설정합니다.

## `jobs.<job_id>.container.ports`

`jobs.<job_id>.container.ports`를 사용해 컨테이너에서 노출할 포트의 `array`를 설정합니다.

## `jobs.<job_id>.container.volumes`

`jobs.<job_id>.container.volumes`를 사용해 컨테이너가 사용할 볼륨의 `array`를 설정합니다. 볼륨을 사용하면 서비스 사이에서, 또는 작업의 다른 단계와 데이터를 공유할 수 있습니다. 이름 있는 Docker 볼륨, 익명 Docker 볼륨, 호스트의 바인드 마운트를 지정할 수 있습니다.

볼륨을 지정하려면 소스 경로와 대상 경로를 지정합니다.

`<source>:<destinationPath>`.

`<source>`는 볼륨 이름이나 호스트 머신의 절대 경로이고, `<destinationPath>`는 컨테이너 안의 절대 경로입니다.

### 예제: 컨테이너에 볼륨 마운트하기

```yaml
volumes:
  - my_docker_volume:/volume_mount
  - /data/my_data
  - /source/directory:/destination/directory
```

## `jobs.<job_id>.container.options`

`jobs.<job_id>.container.options`를 사용해 추가 Docker 컨테이너 리소스 옵션을 구성합니다. 옵션 목록은 [`docker create` options](https://docs.docker.com/engine/reference/commandline/create/#options)를 참고하세요.

!!! warning "Warning"

    `--network`와 `--entrypoint` 옵션은 지원되지 않습니다.

## `jobs.<job_id>.services`

!!! note "Note"

    워크플로에서 Docker 컨테이너 액션, 작업 컨테이너 또는 서비스 컨테이너를 사용하는 경우 다음과 같이 Linux 러너를 사용해야 합니다.

    - GitHub 호스팅 러너를 사용하는 경우 Ubuntu 러너를 사용해야 합니다.
    - 자체 호스팅 러너를 사용하는 경우 Linux 머신을 러너로 사용해야 하며 Docker가 설치되어 있어야 합니다.

워크플로에서 작업의 서비스 컨테이너를 호스팅하는 데 사용됩니다. 서비스 컨테이너는 데이터베이스나 Redis 같은 캐시 서비스를 만드는 데 유용합니다. 러너는 Docker 네트워크를 자동으로 만들고 서비스 컨테이너의 수명 주기를 관리합니다.

작업이 컨테이너에서 실행되도록 구성하거나 단계에서 컨테이너 액션을 사용하는 경우 서비스나 액션에 액세스하기 위해 포트를 매핑할 필요가 없습니다. Docker는 같은 Docker 사용자 정의 브리지 네트워크에 있는 컨테이너 간의 모든 포트를 자동으로 노출합니다. 호스트 이름으로 서비스 컨테이너를 직접 참조할 수 있습니다. 호스트 이름은 워크플로에서 서비스에 대해 구성한 레이블 이름에 자동으로 매핑됩니다.

작업이 러너 머신에서 직접 실행되도록 구성하고 단계에서 컨테이너 액션을 사용하지 않는 경우, 필요한 Docker 서비스 컨테이너 포트를 Docker 호스트(러너 머신)에 매핑해야 합니다. localhost와 매핑된 포트를 사용해 서비스 컨테이너에 액세스할 수 있습니다.

네트워킹 서비스 컨테이너 간의 차이점에 대한 자세한 내용은 [Docker 서비스 컨테이너와 통신하기](../../tutorials/use-containerized-services/use-docker-service-containers.md)를 참고하세요.

### 예: localhost 사용하기

이 예는 nginx와 redis라는 두 개의 서비스를 만듭니다. 컨테이너 포트를 지정하고 호스트 포트를 지정하지 않으면 컨테이너 포트는 호스트의 사용 가능한 포트에 무작위로 할당됩니다. GitHub는 할당된 호스트 포트를 `${{job.services.<service_name>.ports}}` 컨텍스트에 설정합니다. 이 예에서는 `${{ job.services.nginx.ports['80'] }}`와 `${{ job.services.redis.ports['6379'] }}` 컨텍스트를 사용해 서비스 호스트 포트에 액세스할 수 있습니다.

```yaml
services:
  nginx:
    image: nginx
    # Map port 8080 on the Docker host to port 80 on the nginx container
    ports:
      - 8080:80
  redis:
    image: redis
    # Map random free TCP port on Docker host to port 6379 on redis container
    ports:
      - 6379/tcp
steps:
  - run: |
      echo "Redis available on 127.0.0.1:${{ job.services.redis.ports['6379'] }}"
      echo "Nginx available on 127.0.0.1:${{ job.services.nginx.ports['80'] }}"
```

## `jobs.<job_id>.services.<service_id>.image`

액션을 실행할 서비스 컨테이너로 사용할 Docker 이미지입니다. 값은 Docker Hub 이미지 이름이나 레지스트리 이름일 수 있습니다.

`jobs.<job_id>.services.<service_id>.image`에 빈 문자열이 할당되면 서비스가 시작되지 않습니다. 이를 사용해 다음 예와 비슷하게 조건부 서비스를 설정할 수 있습니다.

```yaml
services:
  nginx:
    image: ${{ options.nginx == true && 'nginx' || '' }}
```

## `jobs.<job_id>.services.<service_id>.credentials`

이미지의 컨테이너 레지스트리에서 이미지를 풀할 때 인증이 필요하면, `jobs.<job_id>.container.credentials`를 사용해 `username`과 `password`의 `map`을 설정할 수 있습니다. 자격 증명은 [`docker login`](https://docs.docker.com/engine/reference/commandline/login/) 명령에 제공하는 값과 같습니다.

### `jobs.<job_id>.services.<service_id>.credentials`의 예

```yaml
services:
  myservice1:
    image: ghcr.io/owner/myservice1
    credentials:
      username: ${{ github.actor }}
      password: ${{ secrets.github_token }}
  myservice2:
    image: dockerhub_org/myservice2
    credentials:
      username: ${{ secrets.DOCKER_USER }}
      password: ${{ secrets.DOCKER_PASSWORD }}
```

## `jobs.<job_id>.services.<service_id>.env`

서비스 컨테이너의 환경 변수 `map`을 설정합니다.

## `jobs.<job_id>.services.<service_id>.ports`

서비스 컨테이너에서 노출할 포트의 `array`를 설정합니다.

## `jobs.<job_id>.services.<service_id>.volumes`

서비스 컨테이너가 사용할 볼륨의 `array`를 설정합니다. 볼륨을 사용해 서비스나 작업의 다른 단계 간에 데이터를 공유할 수 있습니다. 이름이 지정된 Docker 볼륨, 익명 Docker 볼륨 또는 호스트의 바인드 마운트를 지정할 수 있습니다.

볼륨을 지정하려면 소스 경로와 대상 경로를 지정합니다.

`<source>:<destinationPath>`.

`<source>`는 볼륨 이름이나 호스트 머신의 절대 경로이고, `<destinationPath>`는 컨테이너 안의 절대 경로입니다.

### `jobs.<job_id>.services.<service_id>.volumes`의 예

```yaml
volumes:
  - my_docker_volume:/volume_mount
  - /data/my_data
  - /source/directory:/destination/directory
```

## `jobs.<job_id>.services.<service_id>.options`

추가 Docker 컨테이너 리소스 옵션입니다. 옵션 목록은 [`docker create` 옵션](https://docs.docker.com/engine/reference/commandline/create/#options)을 참고하세요.

!!! warning "Warning"

    `--network` 옵션은 지원되지 않습니다.

## `jobs.<job_id>.services.<service_id>.command`

Docker 이미지의 기본 명령(`CMD`)을 재정의합니다. 값은 `docker create` 명령에서 이미지 이름 뒤에 인수로 전달됩니다. `entrypoint`도 지정하면 `command`는 해당 진입점에 인수를 제공합니다.

### `jobs.<job_id>.services.<service_id>.command`의 예

```yaml
services:
  mysql:
    image: mysql:8
    command: --sql_mode=STRICT_TRANS_TABLES --max_allowed_packet=512M
    env:
      MYSQL_ROOT_PASSWORD: test
    ports:
      - 3306:3306
```

## `jobs.<job_id>.services.<service_id>.entrypoint`

Docker 이미지의 기본 `ENTRYPOINT`를 재정의합니다. 값은 실행할 실행 파일을 정의하는 단일 문자열입니다. 이미지의 진입점을 완전히 바꿔야 할 때 사용하세요. `entrypoint`를 `command`와 결합해 사용자 지정 진입점에 인수를 전달할 수 있습니다.

### `jobs.<job_id>.services.<service_id>.entrypoint`의 예

```yaml
services:
  etcd:
    image: quay.io/coreos/etcd:v3.5.17
    entrypoint: etcd
    command: >-
      --listen-client-urls http://0.0.0.0:2379
      --advertise-client-urls http://0.0.0.0:2379
    ports:
      - 2379:2379
```

## `jobs.<job_id>.uses`

작업으로 실행할 재사용 가능한 워크플로 파일의 위치와 버전입니다. 다음 구문 중 하나를 사용하세요.

- 같은 리포지토리의 재사용 가능한 워크플로에는 `$/.github/workflows/{filename}`. 같은 리포지토리의 재사용 가능한 워크플로를 참조할 때 권장하는 구문입니다. 이 구문은 GitHub Enterprise Server에서 사용할 수 없습니다.
- 공개 및 비공개 리포지토리의 재사용 가능한 워크플로에는 `{owner}/{repo}/.github/workflows/{filename}@{ref}`.
- 같은 리포지토리의 재사용 가능한 워크플로에는 `./.github/workflows/{filename}`.

`{owner}/{repo}`와 `@{ref}`로 재사용 가능한 워크플로를 참조할 때 `{ref}`는 SHA, 릴리스 태그, 브랜치 이름이 될 수 있습니다. 릴리스 태그와 브랜치의 이름이 같으면 릴리스 태그가 브랜치 이름보다 우선합니다. 안정성과 보안을 위해서는 커밋 SHA를 사용하는 것이 가장 안전합니다. 자세한 내용은 [안전한 사용 레퍼런스](../security/secure-use.md#reusing-third-party-workflows)를 참고하세요.

`$/` 또는 `./`를 사용해(`{owner}/{repo}`와 `@{ref}` 없이) 같은 리포지토리의 재사용 가능한 워크플로를 참조하면, 호출되는 워크플로는 호출하는 워크플로와 같은 커밋의 것입니다. `$/` 참조에는 `@{ref}` 접미사가 포함되면 안 되며, `$/`는 GitHub Enterprise Server에서 사용할 수 없습니다. `refs/heads`나 `refs/tags` 같은 ref 접두사는 허용되지 않습니다. 이 키워드에서는 컨텍스트나 표현식을 사용할 수 없습니다.

### `jobs.<job_id>.uses`의 예

```yaml
jobs:
  call-workflow-1-in-local-repo:
    uses: octo-org/this-repo/.github/workflows/workflow-1.yml@172239021f7ba04fe7327647b213799853a9eb89
  call-workflow-2-in-local-repo:
    uses: ./.github/workflows/workflow-2.yml
  # The `$/` syntax is not available in GitHub Enterprise Server.
  call-workflow-in-same-repo-at-running-commit:
    uses: $/.github/workflows/workflow-2.yml
  call-workflow-in-another-repo:
    uses: octo-org/another-repo/.github/workflows/workflow.yml@v1
```

자세한 내용은 [워크플로 재사용하기](../../how-tos/reuse-automations/reuse-workflows.md)를 참고하세요.

## `jobs.<job_id>.with`

작업을 사용해 재사용 가능한 워크플로를 호출할 때 `with`를 사용해 호출되는 워크플로에 전달되는 입력의 맵을 제공할 수 있습니다.

전달하는 모든 입력은 호출되는 워크플로에 정의된 입력 사양과 일치해야 합니다.

[`jobs.<job_id>.steps[*].with`](#jobsjob_idstepswith)와 달리 `jobs.<job_id>.with`로 전달하는 입력은 호출되는 워크플로에서 환경 변수로 사용할 수 없습니다. 대신 `inputs` 컨텍스트를 사용해 입력을 참조할 수 있습니다.

### `jobs.<job_id>.with`의 예

```yaml
jobs:
  call-workflow:
    uses: octo-org/example-repo/.github/workflows/called-workflow.yml@main
    with:
      username: mona
```

## `jobs.<job_id>.with.<input_id>`

입력의 문자열 식별자와 입력의 값으로 구성된 쌍입니다. 식별자는 호출되는 워크플로에서 [`on.workflow_call.inputs.<inputs_id>`](metadata-syntax.md#inputsinput_id)로 정의한 입력의 이름과 일치해야 합니다. 값의 데이터 유형은 호출되는 워크플로에서 [`on.workflow_call.inputs.<input_id>.type`](#onworkflow_callinputsinput_idtype)으로 정의한 유형과 일치해야 합니다.

허용되는 표현식 컨텍스트는 `github`, `needs`, `strategy`, `matrix`, `inputs`, `vars`입니다.

## `jobs.<job_id>.secrets`

작업을 사용해 재사용 가능한 워크플로를 호출할 때 `secrets`를 사용해 호출되는 워크플로에 전달되는 시크릿의 맵을 제공할 수 있습니다.

전달하는 모든 시크릿은 호출되는 워크플로에 정의된 이름과 일치해야 합니다.

### `jobs.<job_id>.secrets`의 예

```yaml
jobs:
  call-workflow:
    uses: octo-org/example-repo/.github/workflows/called-workflow.yml@main
    secrets:
      access-token: ${{ secrets.PERSONAL_ACCESS_TOKEN }}
```

## `jobs.<job_id>.secrets.inherit`

`inherit` 키워드를 사용해 호출하는 워크플로의 모든 시크릿을 호출되는 워크플로에 전달합니다. 여기에는 호출하는 워크플로가 액세스할 수 있는 모든 시크릿, 즉 조직, 리포지토리, 환경 시크릿이 포함됩니다. `inherit` 키워드를 사용해 같은 조직 안의 리포지토리 간에 또는 같은 엔터프라이즈 안의 조직 간에 시크릿을 전달할 수 있습니다.

### `jobs.<job_id>.secrets.inherit`의 예

```yaml
on:
  workflow_dispatch:

jobs:
  pass-secrets-to-workflow:
    uses: ./.github/workflows/called-workflow.yml
    secrets: inherit
```

```yaml
on:
  workflow_call:

jobs:
  pass-secret-to-action:
    runs-on: ubuntu-latest
    steps:
      - name: Use a repo or org secret from the calling workflow.
        run: echo ${{ secrets.CALLING_WORKFLOW_SECRET }}
```

## `jobs.<job_id>.secrets.<secret_id>`

시크릿의 문자열 식별자와 시크릿의 값으로 구성된 쌍입니다. 식별자는 호출되는 워크플로에서 [`on.workflow_call.secrets.<secret_id>`](#onworkflow_callsecretssecret_id)로 정의한 시크릿의 이름과 일치해야 합니다.

허용되는 표현식 컨텍스트는 `github`, `needs`, `strategy`, `matrix`, `secrets`, `inputs`, `vars`입니다.

## 필터 패턴 요약표

경로, 브랜치, 태그, 워크플로 이름 필터에 특수 문자를 사용할 수 있습니다.

- `*`: 0개 이상의 문자와 일치하지만 `/` 문자와는 일치하지 않습니다. 예를 들어 `Octo*`는 `Octocat`과 일치합니다.
- `**`: 0개 이상의 모든 문자와 일치합니다.
- `?`: 바로 앞 문자 0개 또는 1개와 일치합니다.
- `+`: 바로 앞 문자 1개 이상과 일치합니다.
- `[]` 대괄호 안에 나열되거나 범위에 포함된 영숫자 문자 하나와 일치합니다. 범위에는 `a-z`, `A-Z`, `0-9`만 포함할 수 있습니다. 예를 들어 범위 `[0-9a-z]`는 모든 숫자나 소문자와 일치합니다. 예를 들어 `[CB]at`은 `Cat` 또는 `Bat`과 일치하고 `[1-2]00`은 `100` 및 `200`과 일치합니다.
- `!`: 패턴의 시작 부분에 있으면 이전의 긍정 패턴을 부정합니다. 첫 번째 문자가 아니면 특별한 의미가 없습니다.

`*`, `[`, `!` 문자는 YAML에서 특수 문자입니다. 패턴을 `*`, `[` 또는 `!`로 시작하면 패턴을 따옴표로 묶어야 합니다. 또한 `[` 및/또는 `]`가 포함된 패턴과 함께 [플로 시퀀스](https://yaml.org/spec/1.2.2/#flow-sequences)를 사용하는 경우 패턴을 따옴표로 묶어야 합니다.

```yaml
# Valid
paths:
  - '**/README.md'

# Invalid - creates a parse error that
# prevents your workflow from running.
paths:
  - **/README.md

# Valid
branches: [ main, 'release/v[0-9].[0-9]' ]

# Invalid - creates a parse error
branches: [ main, release/v[0-9].[0-9] ]
```

브랜치, 태그, 경로 필터 구문에 대한 자세한 내용은 [`on.<push>.<branches|tags>`](#onpushbranchestagsbranches-ignoretags-ignore), [`on.<pull_request>.<branches|tags>`](#onpull_requestpull_request_targetbranchesbranches-ignore), [`on.<push|pull_request>.paths`](#onpushpull_requestpull_request_targetpathspaths-ignore)를 참고하세요.

### 브랜치 및 태그와 일치하는 패턴

| 패턴 | 설명 | 일치 예 |
| --- | --- | --- |
| `feature/*` | `*` 와일드카드는 모든 문자와 일치하지만 슬래시(`/`)와는 일치하지 않습니다. | `feature/my-branch`<br/><br/>`feature/your-branch` |
| `feature/**` | `**` 와일드카드는 브랜치 및 태그 이름에서 슬래시(`/`)를 포함한 모든 문자와 일치합니다. | `feature/beta-a/my-branch`<br/><br/>`feature/your-branch`<br/><br/>`feature/mona/the/octocat` |
| `main`<br/><br/>`releases/mona-the-octocat` | 브랜치 이름이나 태그 이름과 정확히 일치합니다. | `main`<br/><br/>`releases/mona-the-octocat` |
| `'*'` | 슬래시(`/`)가 포함되지 않은 모든 브랜치 및 태그 이름과 일치합니다. `*` 문자는 YAML에서 특수 문자입니다. 패턴을 `*`로 시작하면 따옴표를 사용해야 합니다. | `main`<br/><br/>`releases` |
| `'**'` | 모든 브랜치 및 태그 이름과 일치합니다. 이는 `branches`나 `tags` 필터를 사용하지 않을 때의 기본 동작입니다. | `all/the/branches`<br/><br/>`every/tag` |
| `'*feature'` | `*` 문자는 YAML에서 특수 문자입니다. 패턴을 `*`로 시작하면 따옴표를 사용해야 합니다. | `mona-feature`<br/><br/>`feature`<br/><br/>`ver-10-feature` |
| `v2*` | `v2`로 시작하는 브랜치 및 태그 이름과 일치합니다. | `v2`<br/><br/>`v2.0`<br/><br/>`v2.9` |
| `v[12].[0-9]+.[0-9]+` | 주 버전이 1 또는 2인 모든 유의적 버전 브랜치 및 태그와 일치합니다. | `v1.10.1`<br/><br/>`v2.0.0` |

### 파일 경로와 일치하는 패턴

경로 패턴은 전체 경로와 일치해야 하며 리포지토리의 루트에서 시작해야 합니다.

| 패턴 | 일치 항목 설명 | 일치 예 |
| --- | --- | --- |
| `'*'` | `*` 와일드카드는 모든 문자와 일치하지만 슬래시(`/`)와는 일치하지 않습니다. `*` 문자는 YAML에서 특수 문자입니다. 패턴을 `*`로 시작하면 따옴표를 사용해야 합니다. | `README.md`<br/><br/>`server.rb` |
| `'*.jsx?'` | `?` 문자는 바로 앞 문자 0개 또는 1개와 일치합니다. | `page.js`<br/><br/>`page.jsx` |
| `'**'` | `**` 와일드카드는 슬래시(`/`)를 포함한 모든 문자와 일치합니다. 이는 `path` 필터를 사용하지 않을 때의 기본 동작입니다. | `all/the/files.md` |
| `'*.js'` | `*` 와일드카드는 모든 문자와 일치하지만 슬래시(`/`)와는 일치하지 않습니다. 리포지토리 루트에 있는 모든 `.js` 파일과 일치합니다. | `app.js`<br/><br/>`index.js` |
| `'**.js'` | 리포지토리의 모든 `.js` 파일과 일치합니다. | `index.js`<br/><br/>`js/index.js`<br/><br/>`src/js/app.js` |
| `docs/*` | 리포지토리 루트에 있는 `docs` 디렉터리의 루트에 있는 모든 파일만 해당합니다. | `docs/README.md`<br/><br/>`docs/file.txt` |
| `docs/**` | 리포지토리 루트에 있는 `docs` 디렉터리와 그 하위 디렉터리의 모든 파일입니다. | `docs/README.md`<br/><br/>`docs/mona/octocat.txt` |
| `docs/**/*.md` | `docs` 디렉터리의 어느 위치에든 있는 `.md` 접미사가 붙은 파일입니다. | `docs/README.md`<br/><br/>`docs/mona/hello-world.md`<br/><br/>`docs/a/markdown/file.md` |
| `'**/docs/**'` | 리포지토리의 어느 위치에든 있는 `docs` 디렉터리의 모든 파일입니다. | `docs/hello.md`<br/><br/>`dir/docs/my-file.txt`<br/><br/>`space/docs/plan/space.doc` |
| `'**/README.md'` | 리포지토리의 어느 위치에든 있는 README.md 파일입니다. | `README.md`<br/><br/>`js/README.md` |
| `'**/*src/**'` | 리포지토리의 어느 위치에든 있는 `src` 접미사가 붙은 폴더의 모든 파일입니다. | `a/src/app.js`<br/><br/>`my-src/code/js/app.js` |
| `'**/*-post.md'` | 리포지토리의 어느 위치에든 있는 `-post.md` 접미사가 붙은 파일입니다. | `my-post.md`<br/><br/>`path/their-post.md` |
| `'**/migrate-*.sql'` | 리포지토리의 어느 위치에든 있는 `migrate-` 접두사와 `.sql` 접미사가 붙은 파일입니다. | `migrate-10909.sql`<br/><br/>`db/migrate-v1.0.sql`<br/><br/>`db/sept/migrate-v1.sql` |
| `'*.md'`<br/><br/>`'!README.md'` | 패턴 앞에 느낌표(`!`)를 사용하면 패턴이 부정됩니다. 파일이 패턴과 일치하고 파일에서 나중에 정의된 부정 패턴과도 일치하면 해당 파일은 포함되지 않습니다. | `hello.md`<br/><br/>*일치하지 않음*<br/><br/>`README.md`<br/><br/>`docs/hello.md` |
| `'*.md'`<br/><br/>`'!README.md'`<br/><br/>`README*` | 패턴은 순차적으로 확인됩니다. 이전 패턴을 부정하는 패턴은 파일 경로를 다시 포함합니다. | `hello.md`<br/><br/>`README.md`<br/><br/>`README.doc` |
