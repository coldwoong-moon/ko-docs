<!-- 원문: https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 워크플로를 트리거하는 이벤트

GitHub에서 특정 활동이 발생할 때, 예약된 시간에 또는 GitHub 외부의 이벤트가 발생할 때 워크플로가 실행되도록 구성할 수 있습니다.

## 워크플로를 트리거하는 이벤트 정보

워크플로 트리거는 워크플로를 실행시키는 이벤트입니다. 워크플로 트리거를 사용하는 방법에 대한 자세한 내용은 [워크플로 트리거하기](../../how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow.md)를 참고하세요.

일부 이벤트에는 여러 활동 유형이 있습니다. 이러한 이벤트의 경우 워크플로 실행을 트리거할 활동 유형을 지정할 수 있습니다. 각 활동 유형의 의미에 대한 자세한 내용은 [웹훅 이벤트와 페이로드](https://docs.github.com/en/webhooks/webhook-events-and-payloads)를 참고하세요.

!!! note "Note"

    모든 웹훅 이벤트가 워크플로를 트리거하는 것은 아닙니다.

GitHub Actions 워크플로와 마찬가지로 에이전트 워크플로도 리포지토리 이벤트와 일정으로 트리거할 수 있습니다. 예는 [GitHub Agentic Workflows 만들기](https://docs.github.com/en/copilot/how-tos/github-agentic-workflows/creating-github-agentic-workflows)를 참고하세요.

## `branch_protection_rule`

| 웹훅 이벤트 페이로드 | 활동 유형 | `GITHUB_SHA` | `GITHUB_REF` |
| --- | --- | --- | ---|
| [`branch_protection_rule`](https://docs.github.com/en/webhooks/webhook-events-and-payloads#branch_protection_rule) | - `created`<br/>- `edited`<br/>- `deleted` | 기본 브랜치의 마지막 커밋 | 기본 브랜치 |

!!! note "Note"

    - 둘 이상의 활동 유형이 이 이벤트를 트리거합니다. 각 활동 유형에 대한 정보는 [웹훅 이벤트와 페이로드](https://docs.github.com/en/webhooks/webhook-events-and-payloads#branch_protection_rule)를 참고하세요. 기본적으로 모든 활동 유형이 이 이벤트에서 실행되는 워크플로를 트리거합니다. `types` 키워드를 사용해 워크플로 실행을 특정 활동 유형으로 제한할 수 있습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](workflow-syntax.md#onevent_nametypes)을 참고하세요.
    - 이 이벤트는 워크플로 파일이 기본 브랜치에 있는 경우에만 워크플로 실행을 트리거합니다.

워크플로 리포지토리의 브랜치 보호 규칙이 변경되면 워크플로를 실행합니다. 브랜치 보호 규칙에 대한 자세한 내용은 [보호된 브랜치 소개](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)를 참고하세요. 브랜치 보호 규칙 API에 대한 정보는 GraphQL API 문서의 [브랜치](https://docs.github.com/en/graphql/reference/branches#object-branchprotectionrule) 또는 [브랜치와 브랜치 설정용 REST API 엔드포인트](https://docs.github.com/en/rest/branches)를 참고하세요.

예를 들어 브랜치 보호 규칙이 `created`되거나 `deleted`되었을 때 워크플로를 실행할 수 있습니다.

```yaml
on:
  branch_protection_rule:
    types: [created, deleted]
```

## `check_run`

| 웹훅 이벤트 페이로드 | 활동 유형 | `GITHUB_SHA` | `GITHUB_REF` |
| --- | --- | --- | ---|
| [`check_run`](https://docs.github.com/en/webhooks/webhook-events-and-payloads#check_run) | - `created`<br/>- `rerequested`<br/>- `completed`<br/>- `requested_action` | 기본 브랜치의 마지막 커밋 | 기본 브랜치 |

!!! note "Note"

    - 둘 이상의 활동 유형이 이 이벤트를 트리거합니다. 각 활동 유형에 대한 정보는 [웹훅 이벤트와 페이로드](https://docs.github.com/en/webhooks/webhook-events-and-payloads#check_run)를 참고하세요. 기본적으로 모든 활동 유형이 이 이벤트에서 실행되는 워크플로를 트리거합니다. `types` 키워드를 사용해 워크플로 실행을 특정 활동 유형으로 제한할 수 있습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](workflow-syntax.md#onevent_nametypes)을 참고하세요.
    - 이 이벤트는 워크플로 파일이 기본 브랜치에 있는 경우에만 워크플로 실행을 트리거합니다.
    - 재귀 워크플로를 방지하기 위해, 검사 실행의 검사 도구 모음이 GitHub Actions에 의해 만들어졌거나 검사 도구 모음의 헤드 SHA가 GitHub Actions와 연결되어 있으면 이 이벤트는 워크플로를 트리거하지 않습니다.

검사 실행과 관련된 활동이 발생하면 워크플로를 실행합니다. 검사 실행은 검사 도구 모음에 속하는 개별 테스트입니다. 자세한 내용은 [REST API로 검사와 상호 작용하기](https://docs.github.com/en/rest/guides/using-the-rest-api-to-interact-with-checks)를 참고하세요. 검사 실행 API에 대한 정보는 GraphQL API 문서의 [검사](https://docs.github.com/en/graphql/reference/checks#object-checkrun) 또는 [검사 실행용 REST API 엔드포인트](https://docs.github.com/en/rest/checks/runs)를 참고하세요.

예를 들어 검사 실행이 `rerequested`되거나 `completed`되었을 때 워크플로를 실행할 수 있습니다.

```yaml
on:
  check_run:
    types: [rerequested, completed]
```

## `check_suite`

| 웹훅 이벤트 페이로드 | 활동 유형 | `GITHUB_SHA` | `GITHUB_REF` |
| --- | --- | --- | ---|
| [`check_suite`](https://docs.github.com/en/webhooks/webhook-events-and-payloads#check_suite) | - `completed` | 기본 브랜치의 마지막 커밋 | 기본 브랜치 |

!!! note "Note"

    - 둘 이상의 활동 유형이 이 이벤트를 트리거합니다. 각 활동 유형에 대한 정보는 [웹훅 이벤트와 페이로드](https://docs.github.com/en/webhooks/webhook-events-and-payloads#check_suite)를 참고하세요. `completed` 활동 유형만 지원되지만, 활동 유형을 지정해 두면 나중에 활동 유형이 더 추가되더라도 워크플로를 특정 유형으로 유지할 수 있습니다. 기본적으로 모든 활동 유형이 이 이벤트에서 실행되는 워크플로를 트리거합니다. `types` 키워드를 사용해 워크플로 실행을 특정 활동 유형으로 제한할 수 있습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](workflow-syntax.md#onevent_nametypes)을 참고하세요.
    - 이 이벤트는 워크플로 파일이 기본 브랜치에 있는 경우에만 워크플로 실행을 트리거합니다.
    - 재귀 워크플로를 방지하기 위해, 검사 도구 모음이 GitHub Actions에 의해 만들어졌거나 검사 도구 모음의 헤드 SHA가 GitHub Actions와 연결되어 있으면 이 이벤트는 워크플로를 트리거하지 않습니다.

검사 도구 모음 활동이 발생하면 워크플로를 실행합니다. 검사 도구 모음은 특정 커밋에 대해 만들어진 검사 실행의 모음입니다. 검사 도구 모음은 모음에 있는 검사 실행의 상태와 결론을 요약합니다. 자세한 내용은 [REST API로 검사와 상호 작용하기](https://docs.github.com/en/rest/guides/using-the-rest-api-to-interact-with-checks)를 참고하세요. 검사 도구 모음 API에 대한 정보는 GraphQL API 문서의 [검사](https://docs.github.com/en/graphql/reference/checks#object-checksuite) 또는 [검사 스위트용 REST API 엔드포인트](https://docs.github.com/en/rest/checks/suites)를 참고하세요.

예를 들어 검사 도구 모음이 `completed`되었을 때 워크플로를 실행할 수 있습니다.

```yaml
on:
  check_suite:
    types: [completed]
```

## `create`

| 웹훅 이벤트 페이로드 | 활동 유형 | `GITHUB_SHA` | `GITHUB_REF` |
| --------------------- | -------------- | ------------ | -------------|
| [`create`](https://docs.github.com/en/webhooks/webhook-events-and-payloads#create) | 해당 없음 | 생성된 브랜치 또는 태그의 마지막 커밋 | 생성된 브랜치 또는 태그 |

!!! note "Note"

    한 번에 세 개를 초과하는 태그를 만들면 이벤트가 생성되지 않습니다.

누군가 워크플로의 리포지토리에 Git 참조(Git 브랜치 또는 태그)를 만들면 워크플로를 실행합니다. Git 참조를 만드는 API에 대한 정보는 GraphQL API 문서의 [Git](https://docs.github.com/en/graphql/reference/git#mutation-createref) 또는 [Git 참조용 REST API 엔드포인트](https://docs.github.com/en/rest/git/refs#create-a-reference)를 참고하세요.

예를 들어 `create` 이벤트가 발생할 때 워크플로를 실행할 수 있습니다.

```yaml
on:
  create
```

## `delete`

| 웹훅 이벤트 페이로드 | 활동 유형 | `GITHUB_SHA` | `GITHUB_REF` |
| --------------------- | -------------- | ------------ | -------------|
| [`delete`](https://docs.github.com/en/webhooks/webhook-events-and-payloads#delete) | 해당 없음 | 기본 브랜치의 마지막 커밋 | 기본 브랜치 |

!!! note "Note"

    - 이 이벤트는 워크플로 파일이 기본 브랜치에 있는 경우에만 워크플로 실행을 트리거합니다.
    - 한 번에 세 개를 초과하는 태그를 삭제하면 이벤트가 생성되지 않습니다.

누군가 워크플로의 리포지토리에서 Git 참조(Git 브랜치 또는 태그)를 삭제하면 워크플로를 실행합니다. Git 참조를 삭제하는 API에 대한 정보는 GraphQL API 문서의 [Git](https://docs.github.com/en/graphql/reference/git#mutation-deleteref) 또는 [Git 참조용 REST API 엔드포인트](https://docs.github.com/en/rest/git/refs#delete-a-reference)를 참고하세요.

예를 들어 `delete` 이벤트가 발생할 때 워크플로를 실행할 수 있습니다.

```yaml
on:
  delete
```

## `deployment`

| 웹훅 이벤트 페이로드 | 활동 유형 | `GITHUB_SHA` | `GITHUB_REF` |
| --------------------- | -------------- | ------------ | -------------|
| [`deployment`](https://docs.github.com/en/webhooks/webhook-events-and-payloads#deployment) | 해당 없음 | 배포할 커밋 | 배포할 브랜치 또는 태그(커밋 SHA로 생성된 경우 비어 있음)|

누군가 워크플로의 리포지토리에 배포를 만들면 워크플로를 실행합니다. 커밋 SHA로 만든 배포에는 Git 참조가 없을 수 있습니다. 배포를 만드는 API에 대한 정보는 GraphQL API 문서의 [배포](https://docs.github.com/en/graphql/reference/deployments#mutation-createdeployment) 또는 [리포지토리용 REST API 엔드포인트](https://docs.github.com/en/rest/repos#deployments)를 참고하세요.

예를 들어 `deployment` 이벤트가 발생할 때 워크플로를 실행할 수 있습니다.

```yaml
on:
  deployment
```

## `deployment_status`

| 웹훅 이벤트 페이로드 | 활동 유형 | `GITHUB_SHA` | `GITHUB_REF` |
| --------------------- | -------------- | ------------ | -------------|
| [`deployment_status`](https://docs.github.com/en/webhooks/webhook-events-and-payloads#deployment_status) | 해당 없음 | 배포할 커밋 | 배포할 브랜치 또는 태그(커밋인 경우 비어 있음)|

!!! note "Note"

    배포 상태의 state가 `inactive`로 설정되면 워크플로 실행이 트리거되지 않습니다.

타사가 배포 상태를 제공하면 워크플로를 실행합니다. 커밋 SHA로 만든 배포에는 Git 참조가 없을 수 있습니다. 배포 상태를 만드는 API에 대한 정보는 GraphQL API 문서의 [배포](https://docs.github.com/en/graphql/reference/deployments#mutation-createdeploymentstatus) 또는 [배포용 REST API 엔드포인트](https://docs.github.com/en/rest/deployments#create-a-deployment-status)를 참고하세요.

예를 들어 `deployment_status` 이벤트가 발생할 때 워크플로를 실행할 수 있습니다.

```yaml
on:
  deployment_status
```

## `discussion`

| 웹훅 이벤트 페이로드 | 활동 유형 | `GITHUB_SHA` | `GITHUB_REF` |
| --------------------- | -------------- | ------------ | -------------|
| [`discussion`](https://docs.github.com/en/webhooks/webhook-events-and-payloads#discussion) | - `created`<br/>- `edited`<br/>- `deleted`<br/>- `transferred`<br/>- `pinned`<br/>- `unpinned`<br/>- `labeled`<br/>- `unlabeled`<br/>- `locked`<br/>- `unlocked`<br/>- `category_changed`<br/> - `answered`<br/> - `unanswered` | 기본 브랜치의 마지막 커밋 | 기본 브랜치 |

!!! note "Note"

    - 둘 이상의 활동 유형이 이 이벤트를 트리거합니다. 각 활동 유형에 대한 정보는 [웹훅 이벤트와 페이로드](https://docs.github.com/en/webhooks/webhook-events-and-payloads#discussion)를 참고하세요. 기본적으로 모든 활동 유형이 이 이벤트에서 실행되는 워크플로를 트리거합니다. `types` 키워드를 사용해 워크플로 실행을 특정 활동 유형으로 제한할 수 있습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](workflow-syntax.md#onevent_nametypes)을 참고하세요.
    - 이 이벤트는 워크플로 파일이 기본 브랜치에 있는 경우에만 워크플로 실행을 트리거합니다.
    - GitHub Discussions의 웹훅 이벤트는 현재 공개 미리 보기이며 변경될 수 있습니다.

워크플로의 리포지토리에서 토론이 만들어지거나 수정되면 워크플로를 실행합니다. 토론의 댓글과 관련된 활동에는 [`discussion_comment`](#discussion_comment) 이벤트를 사용하세요. 토론에 대한 자세한 내용은 [토론 소개](https://docs.github.com/en/discussions/collaborating-with-your-community-using-discussions/about-discussions)를 참고하세요. GraphQL API에 대한 정보는 [토론](https://docs.github.com/en/graphql/reference/discussions#object-discussion)을 참고하세요.

예를 들어 토론이 `created`, `edited` 또는 `answered`되었을 때 워크플로를 실행할 수 있습니다.

```yaml
on:
  discussion:
    types: [created, edited, answered]
```

## `discussion_comment`

| 웹훅 이벤트 페이로드 | 활동 유형 | `GITHUB_SHA` | `GITHUB_REF` |
| --------------------- | -------------- | ------------ | -------------|
| [`discussion_comment`](https://docs.github.com/en/webhooks/webhook-events-and-payloads#discussion_comment) | - `created`<br/>- `edited`<br/>- `deleted`<br/> | 기본 브랜치의 마지막 커밋 | 기본 브랜치 |

!!! note "Note"

    - 둘 이상의 활동 유형이 이 이벤트를 트리거합니다. 각 활동 유형에 대한 정보는 [웹훅 이벤트와 페이로드](https://docs.github.com/en/webhooks/webhook-events-and-payloads#discussion_comment)를 참고하세요. 기본적으로 모든 활동 유형이 이 이벤트에서 실행되는 워크플로를 트리거합니다. `types` 키워드를 사용해 워크플로 실행을 특정 활동 유형으로 제한할 수 있습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](workflow-syntax.md#onevent_nametypes)을 참고하세요.
    - 이 이벤트는 워크플로 파일이 기본 브랜치에 있는 경우에만 워크플로 실행을 트리거합니다.
    - GitHub Discussions의 웹훅 이벤트는 현재 공개 미리 보기이며 변경될 수 있습니다.

워크플로의 리포지토리에서 토론의 댓글이 만들어지거나 수정되면 워크플로를 실행합니다. 토론의 댓글이 아닌 토론 자체와 관련된 활동에는 [`discussion`](#discussion) 이벤트를 사용하세요. 토론에 대한 자세한 내용은 [토론 소개](https://docs.github.com/en/discussions/collaborating-with-your-community-using-discussions/about-discussions)를 참고하세요. GraphQL API에 대한 정보는 [토론](https://docs.github.com/en/graphql/reference/discussions#object-discussion)을 참고하세요.

예를 들어 토론 댓글이 `created`되거나 `deleted`되었을 때 워크플로를 실행할 수 있습니다.

```yaml
on:
  discussion_comment:
    types: [created, deleted]
```

## `fork`

| 웹훅 이벤트 페이로드 | 활동 유형 | `GITHUB_SHA` | `GITHUB_REF` |
| --------------------- | -------------- | ------------ | -------------|
| [`fork`](https://docs.github.com/en/webhooks/webhook-events-and-payloads#fork) | 해당 없음 | 기본 브랜치의 마지막 커밋 |  기본 브랜치 |

!!! note "Note"

    이 이벤트는 워크플로 파일이 기본 브랜치에 있는 경우에만 워크플로 실행을 트리거합니다.

누군가 리포지토리를 포크하면 워크플로를 실행합니다. REST API에 대한 정보는 [포크용 REST API 엔드포인트](https://docs.github.com/en/rest/repos/forks#create-a-fork)를 참고하세요.

예를 들어 `fork` 이벤트가 발생할 때 워크플로를 실행할 수 있습니다.

```yaml
on:
  fork
```

## `gollum`

| 웹훅 이벤트 페이로드 | 활동 유형 | `GITHUB_SHA` | `GITHUB_REF` |
| --------------------- | -------------- | ------------ | -------------|
| [`gollum`](https://docs.github.com/en/webhooks/webhook-events-and-payloads#gollum) | 해당 없음 | 기본 브랜치의 마지막 커밋 |  기본 브랜치 |

!!! note "Note"

    이 이벤트는 워크플로 파일이 기본 브랜치에 있는 경우에만 워크플로 실행을 트리거합니다.

누군가 위키 페이지를 만들거나 업데이트하면 워크플로를 실행합니다. 자세한 내용은 [위키 소개](https://docs.github.com/en/communities/documenting-your-project-with-wikis/about-wikis)를 참고하세요.

예를 들어 `gollum` 이벤트가 발생할 때 워크플로를 실행할 수 있습니다.

```yaml
on:
  gollum
```

## `image_version`

| 웹훅 이벤트 페이로드 | 활동 유형 | `GITHUB_SHA` | `GITHUB_REF` |
|----------------------| -------------- | ------------ | -------------|
| 해당 없음       | 해당 없음 | 기본 브랜치의 마지막 커밋 |  기본 브랜치 |

지정한 이미지의 새 버전을 사용할 수 있게 되면 워크플로를 실행합니다. 이 이벤트는 일반적으로 이미지 버전 생성에 성공한 후 트리거되므로, 새 이미지 버전에 대응해 배포나 알림 같은 작업을 자동화할 수 있습니다.

이 이벤트는 이미지 이름과 버전 모두에 글롭 패턴을 지원합니다. 아래 예는 새 이미지 버전이 지정된 이름과 버전 조합 중 하나와 일치할 때 트리거됩니다. 예를 들면 `["MyNewImage", 1.0.0]`, `["MyNewImage", 2.53.0]`, `["MyOtherImage", 1.0.0]`, `["MyOtherImage", 2.0.0]`입니다.

```yaml
on:
  image_version:
    names:
    - "MyNewImage"
    - "MyOtherImage"
    versions:
    - 1.*
    - 2.*
```

## `issue_comment`

| 웹훅 이벤트 페이로드 | 활동 유형 | `GITHUB_SHA` | `GITHUB_REF` |
| --------------------- | -------------- | ------------ | -------------|
| [`issue_comment`](https://docs.github.com/en/webhooks/webhook-events-and-payloads#issue_comment) | - `created`<br/>- `edited`<br/>- `deleted`<br/> | 기본 브랜치의 마지막 커밋 | 기본 브랜치 |

!!! note "Note"

    - 둘 이상의 활동 유형이 이 이벤트를 트리거합니다. 각 활동 유형에 대한 정보는 [웹훅 이벤트와 페이로드](https://docs.github.com/en/webhooks/webhook-events-and-payloads#issue_comment)를 참고하세요. 기본적으로 모든 활동 유형이 이 이벤트에서 실행되는 워크플로를 트리거합니다. `types` 키워드를 사용해 워크플로 실행을 특정 활동 유형으로 제한할 수 있습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](workflow-syntax.md#onevent_nametypes)을 참고하세요.
    - 이 이벤트는 워크플로 파일이 기본 브랜치에 있는 경우에만 워크플로 실행을 트리거합니다.

이슈 또는 풀 리퀘스트 댓글이 만들어지거나 편집되거나 삭제되면 워크플로를 실행합니다. 이슈 댓글 API에 대한 정보는 GraphQL API 문서의 [이슈](https://docs.github.com/en/graphql/reference/issues#object-issuecomment) 또는 REST API 문서의 [웹훅 이벤트와 페이로드](https://docs.github.com/en/webhooks/webhook-events-and-payloads#issue_comment)를 참고하세요.

예를 들어 이슈 또는 풀 리퀘스트 댓글이 `created`되거나 `deleted`되었을 때 워크플로를 실행할 수 있습니다.

```yaml
on:
  issue_comment:
    types: [created, deleted]
```

### 이슈에만 또는 풀 리퀘스트에만 적용되는 `issue_comment`

`issue_comment` 이벤트는 이슈와 풀 리퀘스트 모두의 댓글에 대해 발생합니다. 조건문에서 `github.event.issue.pull_request` 프로퍼티를 사용하면 트리거한 개체가 이슈인지 풀 리퀘스트인지에 따라 다른 작업을 수행할 수 있습니다.

예를 들어 이 워크플로는 `issue_comment` 이벤트가 풀 리퀘스트에서 발생한 경우에만 `pr_commented` 작업을 실행합니다. `issue_comment` 이벤트가 이슈에서 발생한 경우에만 `issue_commented` 작업을 실행합니다.

```yaml
on: issue_comment

jobs:
  pr_commented:
    # This job only runs for pull request comments
    name: PR comment
    if: ${{ github.event.issue.pull_request }}
    runs-on: ubuntu-latest
    steps:
      - run: |
          echo A comment on PR $NUMBER
        env:
          NUMBER: ${{ github.event.issue.number }}

  issue_commented:
    # This job only runs for issue comments
    name: Issue comment
    if: ${{ !github.event.issue.pull_request }}
    runs-on: ubuntu-latest
    steps:
      - run: |
          echo A comment on issue $NUMBER
        env:
          NUMBER: ${{ github.event.issue.number }}
```

## `issues`

| 웹훅 이벤트 페이로드 | 활동 유형 | `GITHUB_SHA` | `GITHUB_REF` |
| --------------------- | -------------- | ------------ | -------------|
| [`issues`](https://docs.github.com/en/webhooks/webhook-events-and-payloads#issues) | - `opened`<br/>- `edited`<br/>- `deleted`<br/>- `transferred`<br/>- `pinned`<br/>- `unpinned`<br/>- `closed`<br/>- `reopened`<br/>- `assigned`<br/>- `unassigned`<br/>- `labeled`<br/>- `unlabeled`<br/>- `locked`<br/>- `unlocked`<br/>- `milestoned`<br/> - `demilestoned`<br/> - `typed`<br/> - `untyped`<br/> - `field_added`<br/> - `field_removed`<br/> - `status_changed` | 기본 브랜치의 마지막 커밋 | 기본 브랜치 |

!!! note "Note"

    - 둘 이상의 활동 유형이 이 이벤트를 트리거합니다. 각 활동 유형에 대한 정보는 [웹훅 이벤트와 페이로드](https://docs.github.com/en/webhooks/webhook-events-and-payloads#issues)를 참고하세요. 기본적으로 모든 활동 유형이 이 이벤트에서 실행되는 워크플로를 트리거합니다. `types` 키워드를 사용해 워크플로 실행을 특정 활동 유형으로 제한할 수 있습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](workflow-syntax.md#onevent_nametypes)을 참고하세요.
    - 이 이벤트는 워크플로 파일이 기본 브랜치에 있는 경우에만 워크플로 실행을 트리거합니다.

워크플로의 리포지토리에서 이슈가 만들어지거나 수정되면 워크플로를 실행합니다. 이슈의 댓글과 관련된 활동에는 [`issue_comment`](#issue_comment) 이벤트를 사용하세요. 이슈에 대한 자세한 내용은 [이슈 소개](https://docs.github.com/en/issues/tracking-your-work-with-issues/learning-about-issues/about-issues)를 참고하세요. 이슈 API에 대한 정보는 GraphQL API 문서의 [이슈](https://docs.github.com/en/graphql/reference/issues#object-issue) 또는 [이슈용 REST API 엔드포인트](https://docs.github.com/en/rest/issues)를 참고하세요.

예를 들어 이슈가 `opened`, `edited` 또는 `milestoned`되었을 때 워크플로를 실행할 수 있습니다.

```yaml
on:
  issues:
    types: [opened, edited, milestoned]
```

이슈 필드 값이 설정, 변경 또는 지워질 때도 워크플로를 실행할 수 있습니다. `field_added` 활동 유형은 필드 값이 처음 설정될 때와 기존 값이 업데이트될 때 모두 발생합니다. `field_removed` 활동 유형은 필드 값이 지워질 때 발생합니다.

```yaml
on:
  issues:
    types: [field_added, field_removed]
```

!!! note "Note"

    이슈 상태는 공개 미리 보기이며 변경될 수 있습니다. 웹훅 페이로드와 `status_changed` 활동 유형도 변경될 수 있습니다.

이슈의 상태가 변경될 때도 워크플로를 실행할 수 있습니다. `status_changed` 활동 유형을 사용하는 워크플로는 이슈의 상태가 변경될 때마다 실행됩니다. 여기에는 이슈를 만들거나 닫거나 다시 열거나 할당해서, 또는 연결된 풀 리퀘스트가 변경되어 발생한 상태 변경이 포함됩니다. 워크플로에서 `github.event` 컨텍스트의 다음 프로퍼티가 변경 내용을 설명합니다.

- `github.event.status`에는 이슈가 변경된 후의 상태가 포함됩니다.
- `github.event.changes.status.from`에는 이전 상태가 포함되며, 이슈에 상태가 없었으면 `null`이 포함됩니다.
- `github.event.issue.status`에는 페이로드가 생성된 시점의 이슈 상태가 포함됩니다. 모든 `issues` 활동 유형의 페이로드에 이 프로퍼티가 포함됩니다.

자세한 내용은 [이슈 상태 웹훅과 워크플로](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/issue-status-webhooks-and-workflows)를 참고하세요.

!!! important "Important"

    `types` 없이 `issues` 이벤트를 사용하는 워크플로는 `status_changed`에 대해서도 실행됩니다. 이러한 워크플로는 자동 변경을 포함해 이슈의 상태가 변경될 때마다 실행됩니다. 또한 이슈가 만들어지거나 닫히거나 다시 열릴 때, 그리고 이슈를 할당해 상태가 변경될 때는 GitHub가 `opened`, `closed`, `reopened` 또는 `assigned`와 함께 `status_changed`도 보내므로 한 번 더 실행됩니다. 예기치 않은 실행을 방지하려면 워크플로에 필요한 활동 유형을 나열하세요.

하나의 상태와 일치시키려면 상태의 ID를 사용하세요. 상태의 ID는 `status_changed` 페이로드의 `status` 개체에서 찾을 수 있습니다. 예를 들어 In review 상태의 ID가 `8`이면 다음 워크플로는 이슈가 In review로 이동할 때 실행됩니다.

```yaml
on:
  issues:
    types: [status_changed]

jobs:
  in-review:
    if: ${{ github.event.status.id == 8 }}
    runs-on: ubuntu-latest
    steps:
      - run: |
          echo "Issue #$NUMBER moved to $STATUS"
        env:
          NUMBER: ${{ github.event.issue.number }}
          STATUS: ${{ github.event.status.name }}
```

한 범주의 모든 상태와 일치시키려면 상태의 `category`를 사용하세요. 예를 들어 다음 워크플로는 이슈가 다른 범주의 상태에서, 또는 상태가 없는 상태에서 `started` 범주로 이동할 때 실행됩니다. In progress에서 In review로 이동하는 경우처럼 이슈가 `started` 범주의 두 상태 사이에서 이동할 때는 다시 실행되지 않습니다.

```yaml
on:
  issues:
    types: [status_changed]

jobs:
  work-started:
    if: >-
      ${{ github.event.status.category == 'started' &&
      (github.event.changes.status.from == null ||
      github.event.changes.status.from.category != 'started') }}
    runs-on: ubuntu-latest
    steps:
      - run: |
          echo "Work started on issue #$NUMBER"
        env:
          NUMBER: ${{ github.event.issue.number }}
```

## `label`

| 웹훅 이벤트 페이로드 | 활동 유형 | `GITHUB_SHA` | `GITHUB_REF` |
| --------------------- | -------------- | ------------ | -------------|
| [`label`](https://docs.github.com/en/webhooks/webhook-events-and-payloads#label) | - `created`<br/>- `edited`<br/>- `deleted`<br/> | 기본 브랜치의 마지막 커밋 | 기본 브랜치 |

!!! note "Note"

    - 둘 이상의 활동 유형이 이 이벤트를 트리거합니다. 각 활동 유형에 대한 정보는 [웹훅 이벤트와 페이로드](https://docs.github.com/en/webhooks/webhook-events-and-payloads#label)를 참고하세요. 기본적으로 모든 활동 유형이 이 이벤트에서 실행되는 워크플로를 트리거합니다. `types` 키워드를 사용해 워크플로 실행을 특정 활동 유형으로 제한할 수 있습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](workflow-syntax.md#onevent_nametypes)을 참고하세요.
    - 이 이벤트는 워크플로 파일이 기본 브랜치에 있는 경우에만 워크플로 실행을 트리거합니다.

워크플로의 리포지토리에서 레이블이 만들어지거나 수정되면 워크플로를 실행합니다. 레이블에 대한 자세한 내용은 [레이블 관리하기](https://docs.github.com/en/issues/using-labels-and-milestones-to-track-work/managing-labels)를 참고하세요. 레이블 API에 대한 정보는 GraphQL API 문서의 [이슈](https://docs.github.com/en/graphql/reference/issues#object-label) 또는 [레이블용 REST API 엔드포인트](https://docs.github.com/en/rest/issues/labels)를 참고하세요.

이슈, 풀 리퀘스트 또는 토론에 레이블이 추가되거나 제거될 때 워크플로를 실행하려면 대신 [`issues`](#issues), [`pull_request`](#pull_request), [`pull_request_target`](#pull_request_target) 또는 [`discussion`](#discussion) 이벤트의 `labeled`나 `unlabeled` 활동 유형을 사용하세요.

예를 들어 레이블이 `created`되거나 `deleted`되었을 때 워크플로를 실행할 수 있습니다.

```yaml
on:
  label:
    types: [created, deleted]
```

## `merge_group`

| 웹훅 이벤트 페이로드 | 활동 유형 | `GITHUB_SHA` | `GITHUB_REF` |
| --------------------- | -------------- | ------------ | -------------|
| [`merge_group`](https://docs.github.com/en/webhooks/webhook-events-and-payloads#merge_group) | `checks_requested` | 병합 그룹의 SHA | 병합 그룹의 참조 |

!!! note "Note"

    - 둘 이상의 활동 유형이 이 이벤트를 트리거합니다. `checks_requested` 활동 유형만 지원되지만, 활동 유형을 지정해 두면 나중에 활동 유형이 더 추가되더라도 워크플로를 특정 유형으로 유지할 수 있습니다. 각 활동 유형에 대한 정보는 [웹훅 이벤트와 페이로드](https://docs.github.com/en/webhooks/webhook-events-and-payloads#merge_group)를 참고하세요. 기본적으로 모든 활동 유형이 이 이벤트에서 실행되는 워크플로를 트리거합니다. `types` 키워드를 사용해 워크플로 실행을 특정 활동 유형으로 제한할 수 있습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](workflow-syntax.md#onevent_nametypes)을 참고하세요.
    - 리포지토리에서 GitHub Actions를 사용해 리포지토리의 풀 리퀘스트에 대한 필수 검사를 수행하는 경우 `merge_group` 이벤트를 추가 트리거로 포함하도록 워크플로를 업데이트해야 합니다. 그러지 않으면 풀 리퀘스트를 병합 큐에 추가할 때 상태 검사가 트리거되지 않습니다. 필수 상태 검사가 보고되지 않으므로 병합이 실패합니다. `merge_group` 이벤트는 `pull_request` 및 `push` 이벤트와 별개입니다.

풀 리퀘스트가 병합 큐에 추가되면 워크플로를 실행합니다. 병합 큐에 추가하면 풀 리퀘스트가 병합 그룹에 추가됩니다. 자세한 내용은 [병합 큐로 풀 리퀘스트 병합하기](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/merging-a-pull-request-with-a-merge-queue)를 참고하세요.

`branches` 또는 `branches-ignore` 필터를 사용해 특정 브랜치를 대상으로 하는 병합 그룹에 대해서만 실행되도록 워크플로를 구성할 수 있습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](workflow-syntax.md#onmerge_groupbranchesbranches-ignore)을 참고하세요.

예를 들어 다음 워크플로는 `main`을 대상으로 하는 병합 그룹에 대해 `checks_requested` 활동이 발생할 때 실행됩니다.

```yaml
on:
  pull_request:
    branches: [main]
  merge_group:
    types: [checks_requested]
    branches: [main]
```

## `milestone`

| 웹훅 이벤트 페이로드 | 활동 유형 | `GITHUB_SHA` | `GITHUB_REF` |
| --------------------- | -------------- | ------------ | -------------|
| [`milestone`](https://docs.github.com/en/webhooks/webhook-events-and-payloads#milestone) | - `created`<br/>- `closed`<br/>- `opened`<br/>- `edited`<br/>- `deleted`<br/> | 기본 브랜치의 마지막 커밋 | 기본 브랜치 |

!!! note "Note"

    - 둘 이상의 활동 유형이 이 이벤트를 트리거합니다. 각 활동 유형에 대한 정보는 [웹훅 이벤트와 페이로드](https://docs.github.com/en/webhooks/webhook-events-and-payloads#milestone)를 참고하세요. 기본적으로 모든 활동 유형이 이 이벤트에서 실행되는 워크플로를 트리거합니다. `types` 키워드를 사용해 워크플로 실행을 특정 활동 유형으로 제한할 수 있습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](workflow-syntax.md#onevent_nametypes)을 참고하세요.
    - 이 이벤트는 워크플로 파일이 기본 브랜치에 있는 경우에만 워크플로 실행을 트리거합니다.

워크플로의 리포지토리에서 마일스톤이 만들어지거나 수정되면 워크플로를 실행합니다. 마일스톤에 대한 자세한 내용은 [마일스톤 소개](https://docs.github.com/en/issues/using-labels-and-milestones-to-track-work/about-milestones)를 참고하세요. 마일스톤 API에 대한 정보는 GraphQL API 문서의 [이슈](https://docs.github.com/en/graphql/reference/issues#object-milestone) 또는 [마일스톤용 REST API 엔드포인트](https://docs.github.com/en/rest/issues/milestones)를 참고하세요.

이슈가 마일스톤에 추가되거나 마일스톤에서 제거될 때 워크플로를 실행하려면 대신 [`issues`](#issues) 이벤트의 `milestoned`나 `demilestoned` 활동 유형을 사용하세요.

예를 들어 마일스톤이 `opened`되거나 `deleted`되었을 때 워크플로를 실행할 수 있습니다.

```yaml
on:
  milestone:
    types: [opened, deleted]
```

## `page_build`

| 웹훅 이벤트 페이로드 | 활동 유형 | `GITHUB_SHA` | `GITHUB_REF` |
| --------------------- | -------------- | ------------ | -------------|
| [`page_build`](https://docs.github.com/en/webhooks/webhook-events-and-payloads#page_build) | 해당 없음 | 기본 브랜치의 마지막 커밋 | 기본 브랜치 |

!!! note "Note"

    이 이벤트는 워크플로 파일이 기본 브랜치에 있는 경우에만 워크플로 실행을 트리거합니다.

리포지토리에 GitHub Pages가 활성화되어 있는 경우, 누군가 GitHub Pages의 게시 소스인 브랜치에 푸시하면 워크플로를 실행합니다. GitHub Pages 게시 소스에 대한 자세한 내용은 [GitHub Pages 사이트의 게시 소스 구성하기](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)를 참고하세요. REST API에 대한 정보는 [리포지토리용 REST API 엔드포인트](https://docs.github.com/en/rest/repos#pages)를 참고하세요.

예를 들어 `page_build` 이벤트가 발생할 때 워크플로를 실행할 수 있습니다.

```yaml
on:
  page_build
```

## `public`

| 웹훅 이벤트 페이로드 | 활동 유형 | `GITHUB_SHA` | `GITHUB_REF` |
| --------------------- | -------------- | ------------ | -------------|
| [`public`](https://docs.github.com/en/webhooks/webhook-events-and-payloads#public) | 해당 없음 | 기본 브랜치의 마지막 커밋 |  기본 브랜치 |

!!! note "Note"

    이 이벤트는 워크플로 파일이 기본 브랜치에 있는 경우에만 워크플로 실행을 트리거합니다.

워크플로의 리포지토리가 비공개에서 공개로 변경되면 워크플로를 실행합니다. REST API에 대한 정보는 [리포지토리용 REST API 엔드포인트](https://docs.github.com/en/rest/repos#edit)를 참고하세요.

예를 들어 `public` 이벤트가 발생할 때 워크플로를 실행할 수 있습니다.

```yaml
on:
  public
```

## `pull_request`

| 웹훅 이벤트 페이로드 | 활동 유형 | `GITHUB_SHA` | `GITHUB_REF` |
| --------------------- | -------------- | ------------ | -------------|
| [`pull_request`](https://docs.github.com/en/webhooks/webhook-events-and-payloads#pull_request) | - `assigned`<br/>- `unassigned`<br/>- `labeled`<br/>- `unlabeled`<br/>- `opened`<br/>- `edited`<br/>- `closed`<br/>- `reopened`<br/>- `synchronize`<br/>- `converted_to_draft`<br/>- `locked`<br/>- `unlocked`<br/>- `enqueued`<br/>- `dequeued`<br/>- `milestoned`<br/>- `demilestoned`<br/>- `ready_for_review`<br/>- `review_requested`<br/>- `review_request_removed`<br/>- `auto_merge_enabled`<br/>- `auto_merge_disabled`  | `GITHUB_REF` 브랜치의 마지막 병합 커밋 | PR 병합 브랜치 `refs/pull/PULL_REQUEST_NUMBER/merge` |

!!! note "Note"

    - 둘 이상의 활동 유형이 이 이벤트를 트리거합니다. 각 활동 유형에 대한 정보는 [웹훅 이벤트와 페이로드](https://docs.github.com/en/webhooks/webhook-events-and-payloads#pull_request)를 참고하세요. 기본적으로 워크플로는 `pull_request` 이벤트의 활동 유형이 `opened`, `synchronize` 또는 `reopened`인 경우에만 실행됩니다. 다른 활동 유형으로 워크플로를 트리거하려면 `types` 키워드를 사용하세요. 자세한 내용은 [GitHub Actions 워크플로 구문](workflow-syntax.md#onevent_nametypes)을 참고하세요.
    - 풀 리퀘스트에 병합 충돌이 있으면 `pull_request` 활동에서 워크플로가 실행되지 않습니다. 병합 충돌을 먼저 해결해야 합니다. 반대로 `pull_request_target` 이벤트를 사용하는 워크플로는 풀 리퀘스트에 병합 충돌이 있어도 실행됩니다. `pull_request_target` 트리거를 사용하기 전에 보안 위험을 알고 있어야 합니다. 자세한 내용은 [`pull_request_target`](#pull_request_target)을 참고하세요.
    - 병합된 풀 리퀘스트와 포크된 리포지토리에서 온 풀 리퀘스트의 경우 `pull_request` 웹훅 이벤트 페이로드가 비어 있습니다.
    - `GITHUB_TOKEN`을 사용하는 워크플로가 풀 리퀘스트를 만들거나 업데이트하면 활동 유형이 `opened`, `synchronize` 또는 `reopened`인 `pull_request` 이벤트가 승인이 필요한 워크플로 실행을 만듭니다. 리포지토리에 쓰기 권한이 있는 사용자가 풀 리퀘스트 페이지에서 이러한 실행을 승인할 수 있습니다. `workflow_dispatch`와 `repository_dispatch`를 제외하고, `GITHUB_TOKEN`으로 트리거된 다른 이벤트는 워크플로 실행을 전혀 만들지 않습니다.
    - 닫힌 풀 리퀘스트의 `GITHUB_REF` 값은 풀 리퀘스트가 병합되었는지에 따라 달라집니다. 풀 리퀘스트가 닫혔지만 병합되지 않았으면 `refs/pull/PULL_REQUEST_NUMBER/merge`입니다. 병합되어 풀 리퀘스트가 닫혔으면 병합된 브랜치의 정규화된 `ref`입니다. 예를 들면 `/refs/heads/main`입니다.

워크플로의 리포지토리에서 풀 리퀘스트에 대한 활동이 발생하면 워크플로를 실행합니다. 예를 들어 활동 유형을 지정하지 않으면 풀 리퀘스트가 열리거나 다시 열릴 때 또는 풀 리퀘스트의 헤드 브랜치가 업데이트될 때 워크플로가 실행됩니다. 풀 리퀘스트 검토, 풀 리퀘스트 검토 댓글 또는 풀 리퀘스트 댓글과 관련된 활동에는 대신 [`pull_request_review`](#pull_request_review), [`pull_request_review_comment`](#pull_request_review_comment) 또는 [`issue_comment`](#issue_comment) 이벤트를 사용하세요. 풀 리퀘스트 API에 대한 정보는 GraphQL API 문서의 [풀 리퀘스트](https://docs.github.com/en/graphql/reference/pulls#object-pullrequest) 또는 [풀 리퀘스트용 REST API 엔드포인트](https://docs.github.com/en/rest/pulls)를 참고하세요.

이 이벤트의 `GITHUB_SHA`는 풀 리퀘스트 병합 브랜치의 마지막 병합 커밋입니다. 풀 리퀘스트 헤드 브랜치에 대한 마지막 커밋의 커밋 ID를 가져오려면 대신 `github.event.pull_request.head.sha`를 사용하세요. 병합 브랜치에 대한 자세한 내용은 [풀 리퀘스트](https://docs.github.com/en/pull-requests/reference/pull-requests#pull-request-refs-and-merge-branches)를 참고하세요.

### 병합 브랜치가 워크플로에 미치는 영향

열려 있고 병합할 수 있는 풀 리퀘스트의 경우 `pull_request` 이벤트로 트리거된 워크플로는 `GITHUB_REF`를 병합 브랜치로 설정합니다. `actions/checkout`은 기본적으로 `GITHUB_REF`를 사용하므로 병합 브랜치를 체크아웃합니다. CI 테스트는 헤드 브랜치만이 아니라 병합된 결과에 대해 실행됩니다.

- `GITHUB_REF`는 `refs/pull/PULL_REQUEST_NUMBER/merge`로 설정됩니다.
- `GITHUB_SHA`는 병합 브랜치에 있는 병합 커밋의 SHA입니다.

병합을 시뮬레이션하지 않고 헤드 브랜치 커밋만 테스트하려면 워크플로에서 `github.event.pull_request.head.sha`를 사용해 헤드 브랜치를 체크아웃하세요.

예를 들어 풀 리퀘스트가 열리거나 다시 열렸을 때 워크플로를 실행할 수 있습니다.

```yaml
on:
  pull_request:
    types: [opened, reopened]
```

이벤트 컨텍스트를 사용하면 워크플로의 작업이 실행되는 시점을 더 세밀하게 제어할 수 있습니다. 예를 들어 이 워크플로는 풀 리퀘스트에 검토가 요청될 때 실행되지만, `specific_review_requested` 작업은 `octo-team`의 검토가 요청될 때만 실행됩니다.

```yaml
on:
  pull_request:
    types: [review_requested]
jobs:
  specific_review_requested:
    runs-on: ubuntu-latest
    if: ${{ github.event.requested_team.name == 'octo-team'}}
    steps:
      - run: echo 'A review from octo-team was requested'
```

### 풀 리퀘스트의 헤드 브랜치 또는 베이스 브랜치에 따라 `pull_request` 워크플로 실행하기

`branches` 또는 `branches-ignore` 필터를 사용해 특정 브랜치를 대상으로 하는 풀 리퀘스트에서만 실행되도록 워크플로를 구성할 수 있습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](workflow-syntax.md#onpull_requestpull_request_targetbranchesbranches-ignore)을 참고하세요.

예를 들어 이 워크플로는 누군가 이름이 `releases/`로 시작하는 브랜치를 대상으로 하는 풀 리퀘스트를 열 때 실행됩니다.

```yaml
on:
  pull_request:
    types:
      - opened
    branches:
      - 'releases/**'
```

!!! note "Note"

    `branches` 필터와 `paths` 필터를 모두 사용하면 두 필터가 모두 충족될 때만 워크플로가 실행됩니다. 예를 들어 다음 워크플로는 JavaScript(`.js`) 파일에 대한 변경이 포함된 풀 리퀘스트가 이름이 `releases/`로 시작하는 브랜치에서 열릴 때만 실행됩니다.

    ```yaml
    on:
      pull_request:
        types:
          - opened
        branches:
          - 'releases/**'
        paths:
          - '**.js'
    ```

풀 리퀘스트의 베이스 브랜치 이름이 아니라 헤드 브랜치 이름에 따라 작업을 실행하려면 조건문에서 `github.head_ref` 컨텍스트를 사용하세요. 예를 들어 이 워크플로는 풀 리퀘스트가 열릴 때마다 실행되지만, `run_if` 작업은 풀 리퀘스트의 헤드가 이름이 `releases/`로 시작하는 브랜치인 경우에만 실행됩니다.

```yaml
on:
  pull_request:
    types:
      - opened
jobs:
  run_if:
    if: startsWith(github.head_ref, 'releases/')
    runs-on: ubuntu-latest
    steps:
      - run: echo "The head of this PR starts with 'releases/'"
```

### 풀 리퀘스트에서 변경된 파일에 따라 `pull_request` 워크플로 실행하기

풀 리퀘스트가 특정 파일을 변경할 때 실행되도록 워크플로를 구성할 수도 있습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](workflow-syntax.md#onpushpull_requestpull_request_targetpathspaths-ignore)을 참고하세요.

예를 들어 이 워크플로는 풀 리퀘스트에 JavaScript 파일(`.js`)에 대한 변경이 포함될 때 실행됩니다.

```yaml
on:
  pull_request:
    paths:
      - '**.js'
```

!!! note "Note"

    `branches` 필터와 `paths` 필터를 모두 사용하면 두 필터가 모두 충족될 때만 워크플로가 실행됩니다. 예를 들어 다음 워크플로는 JavaScript(`.js`) 파일에 대한 변경이 포함된 풀 리퀘스트가 이름이 `releases/`로 시작하는 브랜치에서 열릴 때만 실행됩니다.

    ```yaml
    on:
      pull_request:
        types:
          - opened
        branches:
          - 'releases/**'
        paths:
          - '**.js'
    ```

### 풀 리퀘스트가 병합될 때 `pull_request` 워크플로 실행하기

풀 리퀘스트가 병합되면 풀 리퀘스트는 자동으로 닫힙니다. 풀 리퀘스트가 병합될 때 워크플로를 실행하려면 `pull_request` `closed` 이벤트 유형을 이벤트의 `merged` 값을 확인하는 조건문과 함께 사용하세요. 예를 들어 다음 워크플로는 풀 리퀘스트가 닫힐 때마다 실행됩니다. `if_merged` 작업은 풀 리퀘스트가 병합되기도 한 경우에만 실행됩니다.

```yaml
on:
  pull_request:
    types:
      - closed

jobs:
  if_merged:
    if: github.event.pull_request.merged == true
    runs-on: ubuntu-latest
    steps:
    - run: |
        echo The PR was merged
```

#### 포크된 리포지토리의 워크플로

기본적으로 워크플로는 포크된 리포지토리에서 실행되지 않습니다. 포크된 리포지토리의 **Actions** 탭에서 GitHub Actions를 활성화해야 합니다.

`GITHUB_TOKEN`을 제외하고, 포크된 리포지토리에서 워크플로가 트리거되면 시크릿이 러너에 전달되지 않습니다. 포크된 리포지토리에서 온 풀 리퀘스트에서 `GITHUB_TOKEN`은 읽기 전용 권한을 갖습니다. 자세한 내용은 [워크플로에서 GITHUB_TOKEN으로 인증하기](../../tutorials/authenticate-with-github_token.md)를 참고하세요.

#### 포크된 리포지토리의 풀 리퀘스트 이벤트

포크된 리포지토리에서 베이스 리포지토리로 보내는 풀 리퀘스트의 경우 GitHub는 `pull_request`, `issue_comment`, `pull_request_review_comment`, `pull_request_review`, `pull_request_target` 이벤트를 베이스 리포지토리로 보냅니다. 포크된 리포지토리에서는 풀 리퀘스트 이벤트가 발생하지 않습니다.

처음 기여하는 사람이 공개 리포지토리에 풀 리퀘스트를 제출하면 쓰기 권한이 있는 유지 관리자가 풀 리퀘스트에서 워크플로를 실행하는 것을 승인해야 할 수 있습니다. 자세한 내용은 [포크에서 온 워크플로 실행 승인하기](../../how-tos/manage-workflow-runs/approve-runs-from-forks.md)를 참고하세요.

포크된 리포지토리에서 비공개 리포지토리로 보내는 풀 리퀘스트의 경우 워크플로는 활성화된 경우에만 실행됩니다. [리포지토리의 GitHub Actions 설정 관리하기](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository#enabling-workflows-for-forks-of-private-repositories)를 참고하세요.

!!! note "Note"

    Dependabot 풀 리퀘스트로 트리거된 워크플로는 포크된 리포지토리에서 온 것처럼 취급되며 이러한 제한도 적용됩니다.

## `pull_request_comment`(`issue_comment` 사용)

풀 리퀘스트의 댓글(풀 리퀘스트 diff의 댓글이 아님)이 만들어지거나 편집되거나 삭제될 때 워크플로를 실행하려면 [`issue_comment`](#issue_comment) 이벤트를 사용하세요. 풀 리퀘스트 검토나 풀 리퀘스트 검토 댓글과 관련된 활동에는 [`pull_request_review`](#pull_request_review) 또는 [`pull_request_review_comment`](#pull_request_review_comment) 이벤트를 사용하세요.

## `pull_request_review`

| 웹훅 이벤트 페이로드 | 활동 유형 | `GITHUB_SHA` | `GITHUB_REF` |
| --------------------- | -------------- | ------------ | -------------|
| [`pull_request_review`](https://docs.github.com/en/webhooks/webhook-events-and-payloads#pull_request_review) | - `submitted`<br/>- `edited`<br/>- `dismissed` | `GITHUB_REF` 브랜치의 마지막 병합 커밋 | PR 병합 브랜치 `refs/pull/PULL_REQUEST_NUMBER/merge` |

!!! note "Note"

    둘 이상의 활동 유형이 이 이벤트를 트리거합니다. 각 활동 유형에 대한 정보는 [웹훅 이벤트와 페이로드](https://docs.github.com/en/webhooks/webhook-events-and-payloads#pull_request_review)를 참고하세요. 기본적으로 모든 활동 유형이 이 이벤트에서 실행되는 워크플로를 트리거합니다. `types` 키워드를 사용해 워크플로 실행을 특정 활동 유형으로 제한할 수 있습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](workflow-syntax.md#onevent_nametypes)을 참고하세요.

풀 리퀘스트 검토가 제출되거나 편집되거나 해제되면 워크플로를 실행합니다. 풀 리퀘스트 검토는 본문 댓글과 상태에 더해 풀 리퀘스트 검토 댓글의 그룹입니다. 풀 리퀘스트 검토 댓글이나 풀 리퀘스트 댓글과 관련된 활동에는 대신 [`pull_request_review_comment`](#pull_request_review_comment) 또는 [`issue_comment`](#issue_comment) 이벤트를 사용하세요. 풀 리퀘스트 검토 API에 대한 정보는 GraphQL API 문서의 [풀 리퀘스트](https://docs.github.com/en/graphql/reference/pulls#object-pullrequest) 또는 [풀 리퀘스트용 REST API 엔드포인트](https://docs.github.com/en/rest/pulls#reviews)를 참고하세요.

예를 들어 풀 리퀘스트 검토가 `edited`되거나 `dismissed`되었을 때 워크플로를 실행할 수 있습니다.

```yaml
on:
  pull_request_review:
    types: [edited, dismissed]
```

### 풀 리퀘스트가 승인될 때 워크플로 실행하기

풀 리퀘스트가 승인되었을 때 워크플로를 실행하려면 `pull_request_review` 이벤트의 `submitted` 유형으로 워크플로를 트리거한 다음 `github.event.review.state` 프로퍼티로 검토 상태를 확인하면 됩니다. 예를 들어 이 워크플로는 풀 리퀘스트 검토가 제출될 때마다 실행되지만, `approved` 작업은 제출된 검토가 승인 검토인 경우에만 실행됩니다.

```yaml
on:
  pull_request_review:
    types: [submitted]

jobs:
  approved:
    if: github.event.review.state == 'approved'
    runs-on: ubuntu-latest
    steps:
      - run: echo "This PR was approved"
```

#### 포크된 리포지토리의 워크플로

기본적으로 워크플로는 포크된 리포지토리에서 실행되지 않습니다. 포크된 리포지토리의 **Actions** 탭에서 GitHub Actions를 활성화해야 합니다.

`GITHUB_TOKEN`을 제외하고, 포크된 리포지토리에서 워크플로가 트리거되면 시크릿이 러너에 전달되지 않습니다. 포크된 리포지토리에서 온 풀 리퀘스트에서 `GITHUB_TOKEN`은 읽기 전용 권한을 갖습니다. 자세한 내용은 [워크플로에서 GITHUB_TOKEN으로 인증하기](../../tutorials/authenticate-with-github_token.md)를 참고하세요.

#### 포크된 리포지토리의 풀 리퀘스트 이벤트

포크된 리포지토리에서 베이스 리포지토리로 보내는 풀 리퀘스트의 경우 GitHub는 `pull_request`, `issue_comment`, `pull_request_review_comment`, `pull_request_review`, `pull_request_target` 이벤트를 베이스 리포지토리로 보냅니다. 포크된 리포지토리에서는 풀 리퀘스트 이벤트가 발생하지 않습니다.

처음 기여하는 사람이 공개 리포지토리에 풀 리퀘스트를 제출하면 쓰기 권한이 있는 유지 관리자가 풀 리퀘스트에서 워크플로를 실행하는 것을 승인해야 할 수 있습니다. 자세한 내용은 [포크에서 온 워크플로 실행 승인하기](../../how-tos/manage-workflow-runs/approve-runs-from-forks.md)를 참고하세요.

포크된 리포지토리에서 비공개 리포지토리로 보내는 풀 리퀘스트의 경우 워크플로는 활성화된 경우에만 실행됩니다. [리포지토리의 GitHub Actions 설정 관리하기](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository#enabling-workflows-for-forks-of-private-repositories)를 참고하세요.

!!! note "Note"

    Dependabot 풀 리퀘스트로 트리거된 워크플로는 포크된 리포지토리에서 온 것처럼 취급되며 이러한 제한도 적용됩니다.

## `pull_request_review_comment`

| 웹훅 이벤트 페이로드 | 활동 유형 | `GITHUB_SHA` | `GITHUB_REF` |
| --------------------- | -------------- | ------------ | -------------|
| [`pull_request_review_comment`](https://docs.github.com/en/webhooks/webhook-events-and-payloads#pull_request_review_comment) | - `created`<br/>- `edited`<br/>- `deleted`| `GITHUB_REF` 브랜치의 마지막 병합 커밋 | PR 병합 브랜치 `refs/pull/PULL_REQUEST_NUMBER/merge` |

!!! note "Note"

    둘 이상의 활동 유형이 이 이벤트를 트리거합니다. 각 활동 유형에 대한 정보는 [웹훅 이벤트와 페이로드](https://docs.github.com/en/webhooks/webhook-events-and-payloads#pull_request_review_comment)를 참고하세요. 기본적으로 모든 활동 유형이 이 이벤트에서 실행되는 워크플로를 트리거합니다. `types` 키워드를 사용해 워크플로 실행을 특정 활동 유형으로 제한할 수 있습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](workflow-syntax.md#onevent_nametypes)을 참고하세요.

풀 리퀘스트 검토 댓글이 수정되면 워크플로를 실행합니다. 풀 리퀘스트 검토 댓글은 풀 리퀘스트의 diff에 대한 댓글입니다. 풀 리퀘스트 검토나 풀 리퀘스트 댓글과 관련된 활동에는 대신 [`pull_request_review`](#pull_request_review) 또는 [`issue_comment`](#issue_comment) 이벤트를 사용하세요. 풀 리퀘스트 검토 댓글 API에 대한 정보는 GraphQL API 문서의 [풀 리퀘스트](https://docs.github.com/en/graphql/reference/pulls#object-pullrequestreviewcomment) 또는 [풀 리퀘스트용 REST API 엔드포인트](https://docs.github.com/en/rest/pulls#comments)를 참고하세요.

예를 들어 풀 리퀘스트 검토 댓글이 `created`되거나 `deleted`되었을 때 워크플로를 실행할 수 있습니다.

```yaml
on:
  pull_request_review_comment:
    types: [created, deleted]
```

#### 포크된 리포지토리의 워크플로

기본적으로 워크플로는 포크된 리포지토리에서 실행되지 않습니다. 포크된 리포지토리의 **Actions** 탭에서 GitHub Actions를 활성화해야 합니다.

`GITHUB_TOKEN`을 제외하고, 포크된 리포지토리에서 워크플로가 트리거되면 시크릿이 러너에 전달되지 않습니다. 포크된 리포지토리에서 온 풀 리퀘스트에서 `GITHUB_TOKEN`은 읽기 전용 권한을 갖습니다. 자세한 내용은 [워크플로에서 GITHUB_TOKEN으로 인증하기](../../tutorials/authenticate-with-github_token.md)를 참고하세요.

#### 포크된 리포지토리의 풀 리퀘스트 이벤트

포크된 리포지토리에서 베이스 리포지토리로 보내는 풀 리퀘스트의 경우 GitHub는 `pull_request`, `issue_comment`, `pull_request_review_comment`, `pull_request_review`, `pull_request_target` 이벤트를 베이스 리포지토리로 보냅니다. 포크된 리포지토리에서는 풀 리퀘스트 이벤트가 발생하지 않습니다.

처음 기여하는 사람이 공개 리포지토리에 풀 리퀘스트를 제출하면 쓰기 권한이 있는 유지 관리자가 풀 리퀘스트에서 워크플로를 실행하는 것을 승인해야 할 수 있습니다. 자세한 내용은 [포크에서 온 워크플로 실행 승인하기](../../how-tos/manage-workflow-runs/approve-runs-from-forks.md)를 참고하세요.

포크된 리포지토리에서 비공개 리포지토리로 보내는 풀 리퀘스트의 경우 워크플로는 활성화된 경우에만 실행됩니다. [리포지토리의 GitHub Actions 설정 관리하기](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository#enabling-workflows-for-forks-of-private-repositories)를 참고하세요.

!!! note "Note"

    Dependabot 풀 리퀘스트로 트리거된 워크플로는 포크된 리포지토리에서 온 것처럼 취급되며 이러한 제한도 적용됩니다.

## `pull_request_target`

| 웹훅 이벤트 페이로드 | 활동 유형 | `GITHUB_SHA` | `GITHUB_REF` |
| --------------------- | -------------- | ------------ | -------------|
|  |
| [`pull_request`](https://docs.github.com/en/webhooks/webhook-events-and-payloads#pull_request) | - `assigned`<br/>- `unassigned`<br/>- `labeled`<br/>- `unlabeled`<br/>- `opened`<br/>- `edited`<br/>- `closed`<br/>- `reopened`<br/>- `synchronize`<br/>- `converted_to_draft`<br/>- `locked`<br/>- `unlocked`<br/>- `enqueued`<br/>- `dequeued`<br/>- `milestoned`<br/>- `demilestoned`<br/>- `ready_for_review`<br/>- `review_requested`<br/>- `review_request_removed`<br/>- `auto_merge_enabled`<br/>- `auto_merge_disabled`  | 기본 브랜치의 마지막 커밋 | 기본 브랜치 |
|  |

!!! note "Note"

    둘 이상의 활동 유형이 이 이벤트를 트리거합니다. 각 활동 유형에 대한 정보는 [웹훅 이벤트와 페이로드](https://docs.github.com/en/webhooks/webhook-events-and-payloads#pull_request)를 참고하세요. 기본적으로 워크플로는 `pull_request_target` 이벤트의 활동 유형이 `opened`, `synchronize` 또는 `reopened`인 경우에만 실행됩니다. 다른 활동 유형으로 워크플로를 트리거하려면 `types` 키워드를 사용하세요. 자세한 내용은 [GitHub Actions 워크플로 구문](workflow-syntax.md#onevent_nametypes)을 참고하세요.

워크플로의 리포지토리에서 풀 리퀘스트에 대한 활동이 발생하면 워크플로를 실행합니다. 예를 들어 활동 유형을 지정하지 않으면 풀 리퀘스트가 열리거나 다시 열릴 때 또는 풀 리퀘스트의 헤드 브랜치가 업데이트될 때 워크플로가 실행됩니다.

이 이벤트는 `pull_request` 이벤트처럼 병합 커밋의 컨텍스트가 아니라 베이스 리포지토리의 기본 브랜치 컨텍스트에서 실행됩니다. 이렇게 하면 리포지토리를 변경하거나 워크플로에서 사용하는 시크릿을 훔칠 수 있는, 풀 리퀘스트 헤드의 안전하지 않은 코드가 실행되는 것을 방지합니다. 이 이벤트를 사용하면 워크플로가 포크에서 온 풀 리퀘스트에 레이블을 지정하거나 댓글을 다는 등의 작업을 수행할 수 있습니다. 풀 리퀘스트의 코드를 빌드하거나 실행해야 하는 경우에는 이 이벤트를 사용하지 마세요.

리포지토리 보안을 보장하기 위해, 이름이 특정 패턴(예: SHA와 비슷해 보이는 패턴)과 일치하는 브랜치는 `pull_request_target` 이벤트로 워크플로를 트리거하지 않을 수 있습니다.

!!! warning "Warning"

    `pull_request_target` 트리거에서 신뢰할 수 없는 코드를 실행하면 보안 취약점이 발생할 수 있습니다. 이러한 취약점에는 캐시 포이즈닝, 의도하지 않은 쓰기 권한이나 시크릿 액세스 부여가 포함됩니다. 이 트리거를 안전하게 사용하는 방법을 알아보려면 [pull_request_target 안전하게 사용하기](../security/securely-using-pull_request_target.md)를 참고하세요. 근본적인 위험에 대한 자세한 내용은 [안전한 사용 레퍼런스](../security/secure-use.md#mitigating-the-risks-of-untrusted-code-checkout)와 GitHub Security Lab의 [Preventing pwn requests](https://securitylab.github.com/research/github-actions-preventing-pwn-requests)를 참고하세요.

예를 들어 풀 리퀘스트가 `assigned`, `opened`, `synchronize` 또는 `reopened`되었을 때 워크플로를 실행할 수 있습니다.

```yaml
on:
  pull_request_target:
    types: [assigned, opened, synchronize, reopened]
```

### 풀 리퀘스트의 헤드 브랜치 또는 베이스 브랜치에 따라 `pull_request_target` 워크플로 실행하기

`branches` 또는 `branches-ignore` 필터를 사용해 특정 브랜치를 대상으로 하는 풀 리퀘스트에서만 실행되도록 워크플로를 구성할 수 있습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](workflow-syntax.md#onpull_requestpull_request_targetbranchesbranches-ignore)을 참고하세요.

예를 들어 이 워크플로는 누군가 이름이 `releases/`로 시작하는 브랜치를 대상으로 하는 풀 리퀘스트를 열 때 실행됩니다.

```yaml
on:
  pull_request_target:
    types:
      - opened
    branches:
      - 'releases/**'
```

!!! note "Note"

    `branches` 필터와 `paths` 필터를 모두 사용하면 두 필터가 모두 충족될 때만 워크플로가 실행됩니다. 예를 들어 다음 워크플로는 JavaScript(`.js`) 파일에 대한 변경이 포함된 풀 리퀘스트가 이름이 `releases/`로 시작하는 브랜치에서 열릴 때만 실행됩니다.

    ```yaml
    on:
      pull_request_target:
        types:
          - opened
        branches:
          - 'releases/**'
        paths:
          - '**.js'
    ```

풀 리퀘스트의 베이스 브랜치 이름이 아니라 헤드 브랜치 이름에 따라 작업을 실행하려면 조건문에서 `github.head_ref` 컨텍스트를 사용하세요. 예를 들어 이 워크플로는 풀 리퀘스트가 열릴 때마다 실행되지만, `run_if` 작업은 풀 리퀘스트의 헤드가 이름이 `releases/`로 시작하는 브랜치인 경우에만 실행됩니다.

```yaml
on:
  pull_request_target:
    types:
      - opened
jobs:
  run_if:
    if: startsWith(github.head_ref, 'releases/')
    runs-on: ubuntu-latest
    steps:
      - run: echo "The head of this PR starts with 'releases/'"
```

### 풀 리퀘스트에서 변경된 파일에 따라 `pull_request_target` 워크플로 실행하기

`paths` 또는 `paths-ignore` 필터를 사용해 풀 리퀘스트가 특정 파일을 변경할 때 실행되도록 워크플로를 구성할 수 있습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](workflow-syntax.md#onpushpull_requestpull_request_targetpathspaths-ignore)을 참고하세요.

예를 들어 이 워크플로는 풀 리퀘스트에 JavaScript 파일(`.js`)에 대한 변경이 포함될 때 실행됩니다.

```yaml
on:
  pull_request_target:
    paths:
      - '**.js'
```

!!! note "Note"

    `branches` 필터와 `paths` 필터를 모두 사용하면 두 필터가 모두 충족될 때만 워크플로가 실행됩니다. 예를 들어 다음 워크플로는 JavaScript(`.js`) 파일에 대한 변경이 포함된 풀 리퀘스트가 이름이 `releases/`로 시작하는 브랜치에서 열릴 때만 실행됩니다.

    ```yaml
    on:
      pull_request_target:
        types:
          - opened
        branches:
          - 'releases/**'
        paths:
          - '**.js'
    ```

### 풀 리퀘스트가 병합될 때 `pull_request_target` 워크플로 실행하기

풀 리퀘스트가 병합되면 풀 리퀘스트는 자동으로 닫힙니다. 풀 리퀘스트가 병합될 때 워크플로를 실행하려면 `pull_request_target` `closed` 이벤트 유형을 이벤트의 `merged` 값을 확인하는 조건문과 함께 사용하세요. 예를 들어 다음 워크플로는 풀 리퀘스트가 닫힐 때마다 실행됩니다. `if_merged` 작업은 풀 리퀘스트가 병합되기도 한 경우에만 실행됩니다.

```yaml
on:
  pull_request_target:
    types:
      - closed

jobs:
  if_merged:
    if: github.event.pull_request.merged == true
    runs-on: ubuntu-latest
    steps:
    - run: |
        echo The PR was merged
```

## `push`

| 웹훅 이벤트 페이로드 | 활동 유형 | `GITHUB_SHA` | `GITHUB_REF` |
| --------------------- | -------------- | ------------ | -------------|
| [`push`](https://docs.github.com/en/webhooks/webhook-events-and-payloads#push) | 해당 없음 | 참조에 푸시된 최신 커밋. 브랜치를 삭제하면 워크플로 실행의 SHA(및 연결된 참조)는 리포지토리의 기본 브랜치로 되돌아갑니다. | 업데이트된 참조 |

!!! note "Note"

    - GitHub Actions에서 사용할 수 있는 웹훅 페이로드에는 `commit` 개체의 `added`, `removed`, `modified` 어트리뷰트가 포함되지 않습니다. API를 사용해 전체 커밋 개체를 가져올 수 있습니다. 자세한 내용은 GraphQL API 문서의 [커밋](https://docs.github.com/en/graphql/reference/commits#object-commit) 또는 [커밋용 REST API 엔드포인트](https://docs.github.com/en/rest/commits#get-a-commit)를 참고하세요.
    - 한 번에 5,000개를 초과하는 브랜치를 푸시하면 이벤트가 생성되지 않습니다. 한 번에 세 개를 초과하는 태그를 푸시하면 태그에 대한 이벤트가 생성되지 않습니다.

커밋이나 태그를 푸시하거나 템플릿에서 리포지토리를 만들면 워크플로를 실행합니다. 여기에는 기본 브랜치에 병합되지 않은 워크플로가 포함됩니다. 자세한 내용은 [워크플로를 트리거하는 이벤트](#running-your-workflow-only-when-a-push-to-specific-branches-occurs)를 참고하세요.

예를 들어 `push` 이벤트가 발생할 때 워크플로를 실행할 수 있습니다.

```yaml
on:
  push
```

!!! note "Note"

    `push` 웹훅 이벤트가 워크플로 실행을 트리거하면 Actions UI의 "pushed by" 필드에는 작성자나 커미터가 아니라 푸시한 사람의 계정이 표시됩니다. 그러나 배포 키를 사용한 SSH 인증으로 변경 사항을 리포지토리에 푸시한 경우 "pushed by" 필드에는 리포지토리에 배포 키를 추가할 때 이를 확인한 리포지토리 관리자가 표시됩니다.

### 특정 브랜치에 푸시할 때만 워크플로 실행하기

`branches` 또는 `branches-ignore` 필터를 사용해 특정 브랜치가 푸시될 때만 실행되도록 워크플로를 구성할 수 있습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](workflow-syntax.md#onpushbranchestagsbranches-ignoretags-ignore)을 참고하세요.

예를 들어 이 워크플로는 누군가 `main`이나 `releases/`로 시작하는 브랜치에 푸시할 때 실행됩니다.

```yaml
on:
  push:
    branches:
      - 'main'
      - 'releases/**'
```

!!! note "Note"

    `branches` 필터와 `paths` 필터를 모두 사용하면 두 필터가 모두 충족될 때만 워크플로가 실행됩니다. 예를 들어 다음 워크플로는 이름이 `releases/`로 시작하는 브랜치에 JavaScript(`.js`) 파일에 대한 변경이 포함된 푸시를 할 때만 실행됩니다.

    ```yaml
    on:
      push:
        branches:
          - 'releases/**'
        paths:
          - '**.js'
    ```

### 특정 태그를 푸시할 때만 워크플로 실행하기

`tags` 또는 `tags-ignore` 필터를 사용해 특정 태그가 푸시될 때만 실행되도록 워크플로를 구성할 수 있습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](workflow-syntax.md#onpushbranchestagsbranches-ignoretags-ignore)을 참고하세요.

예를 들어 이 워크플로는 누군가 `v1.`로 시작하는 태그를 푸시할 때 실행됩니다.

```yaml
on:
  push:
    tags:
      - v1.**
```

### 푸시가 특정 파일에 영향을 줄 때만 워크플로 실행하기

`paths` 또는 `paths-ignore` 필터를 사용해 특정 파일에 대한 푸시가 발생할 때 실행되도록 워크플로를 구성할 수 있습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](workflow-syntax.md#onpushpull_requestpull_request_targetpathspaths-ignore)을 참고하세요.

예를 들어 이 워크플로는 누군가 JavaScript 파일(`.js`)에 대한 변경을 푸시할 때 실행됩니다.

```yaml
on:
  push:
    paths:
      - '**.js'
```

## `registry_package`

| 웹훅 이벤트 페이로드 | 활동 유형 | `GITHUB_SHA` | `GITHUB_REF` |
| --------------------- | -------------- | ------------ | -------------|
| [`registry_package`](https://docs.github.com/en/webhooks/webhook-events-and-payloads#package) | - `published`<br/>- `updated` | 게시된 패키지의 커밋 | 게시된 패키지의 브랜치 또는 태그 |

!!! note "Note"

    - 둘 이상의 활동 유형이 이 이벤트를 트리거합니다. 각 활동 유형에 대한 정보는 [웹훅 이벤트와 페이로드](https://docs.github.com/en/webhooks/webhook-events-and-payloads#registry_package)를 참고하세요. 기본적으로 모든 활동 유형이 이 이벤트에서 실행되는 워크플로를 트리거합니다. `types` 키워드를 사용해 워크플로 실행을 특정 활동 유형으로 제한할 수 있습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](workflow-syntax.md#onevent_nametypes)을 참고하세요.
    - 이 이벤트는 워크플로 파일이 기본 브랜치에 있는 경우에만 워크플로 실행을 트리거합니다.
    - 다중 아키텍처 컨테이너 이미지를 푸시하면 이 이벤트가 매니페스트마다 한 번씩 발생하므로 워크플로가 여러 번 트리거될 수 있습니다. 이를 완화하고 실제 이미지 태그 정보가 포함된 이벤트에 대해서만 워크플로 작업을 실행하려면 조건문을 사용하세요.

    ```yaml
    jobs:
        job_name:
            if: ${{ github.event.registry_package.package_version.container_metadata.tag.name != '' }}
    ```

리포지토리에서 GitHub Packages와 관련된 활동이 발생하면 워크플로를 실행합니다. 자세한 내용은 [GitHub Packages 문서](https://docs.github.com/en/packages)를 참고하세요.

예를 들어 새 패키지 버전이 `published`되었을 때 워크플로를 실행할 수 있습니다.

```yaml
on:
  registry_package:
    types: [published]
```

## `release`

| 웹훅 이벤트 페이로드 | 활동 유형 | `GITHUB_SHA` | `GITHUB_REF` |
| --------------------- | -------------- | ------------ | -------------|
| [`release`](https://docs.github.com/en/webhooks/webhook-events-and-payloads#release) | - `published` <br/>- `unpublished` <br/>- `created` <br/>- `edited` <br/>- `deleted` <br/>- `prereleased`<br/> - `released` | 태그가 지정된 릴리스의 마지막 커밋 | 릴리스의 태그 참조 `refs/tags/<tag_name>` |

!!! note "Note"

    - 둘 이상의 활동 유형이 이 이벤트를 트리거합니다. 각 활동 유형에 대한 정보는 [웹훅 이벤트와 페이로드](https://docs.github.com/en/webhooks/webhook-events-and-payloads#release)를 참고하세요. 기본적으로 모든 활동 유형이 이 이벤트에서 실행되는 워크플로를 트리거합니다. `types` 키워드를 사용해 워크플로 실행을 특정 활동 유형으로 제한할 수 있습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](workflow-syntax.md#onevent_nametypes)을 참고하세요.
    - 초안 릴리스의 `created`, `edited`, `deleted` 활동 유형에 대해서는 워크플로가 트리거되지 않습니다. GitHub UI를 통해 릴리스를 만들면 릴리스가 자동으로 초안으로 저장될 수 있습니다.
    - 초안 릴리스에서 게시된 시험판에 대해서는 `prereleased` 유형이 트리거되지 않지만 `published` 유형은 트리거됩니다. 안정 버전 *및* 시험판이 게시될 때 워크플로를 실행하려면 `released`와 `prereleased` 대신 `published`를 구독하세요.

리포지토리에서 릴리스 활동이 발생하면 워크플로를 실행합니다. 릴리스 API에 대한 정보는 GraphQL API 문서의 [릴리스](https://docs.github.com/en/graphql/reference/releases#object-release) 또는 REST API 문서의 [릴리스와 릴리스 자산용 REST API 엔드포인트](https://docs.github.com/en/rest/releases)를 참고하세요.

예를 들어 릴리스가 `published`되었을 때 워크플로를 실행할 수 있습니다.

```yaml
on:
  release:
    types: [published]
```

## `repository_dispatch`

| 웹훅 이벤트 페이로드 | 활동 유형 | `GITHUB_SHA` | `GITHUB_REF` |
| ------------------ | ------------ | ------------ | ------------------|
| [repository_dispatch](https://docs.github.com/en/webhooks/webhook-events-and-payloads#repository_dispatch) | 사용자 지정 | 기본 브랜치의 마지막 커밋 | 기본 브랜치 |

!!! note "Note"

    이 이벤트는 워크플로 파일이 기본 브랜치에 있는 경우에만 워크플로 실행을 트리거합니다.

GitHub 외부에서 발생하는 활동에 대해 워크플로를 트리거하려는 경우 GitHub API를 사용해 [`repository_dispatch`](https://docs.github.com/en/webhooks/webhook-events-and-payloads#repository_dispatch)라는 웹훅 이벤트를 트리거할 수 있습니다. 자세한 내용은 [리포지토리용 REST API 엔드포인트](https://docs.github.com/en/rest/repos/repos#create-a-repository-dispatch-event)를 참고하세요.

`repository_dispatch` 이벤트를 만들도록 요청할 때는 활동 유형을 설명하는 `event_type`을 지정해야 합니다. 기본적으로 모든 `repository_dispatch` 활동 유형이 워크플로 실행을 트리거합니다. `types` 키워드를 사용하면 `repository_dispatch` 웹훅 페이로드에 특정 `event_type` 값이 전송될 때만 실행되도록 워크플로를 제한할 수 있습니다.

```yaml
on:
  repository_dispatch:
    types: [test_result]
```

!!! note "Note"

    `event_type` 값은 100자로 제한됩니다.

`client_payload` 매개변수를 통해 보내는 모든 데이터는 워크플로의 `github.event` 컨텍스트에서 사용할 수 있습니다. 예를 들어 리포지토리 디스패치 이벤트를 만들 때 다음 요청 본문을 보낸다고 가정합니다.

```json
{
  "event_type": "test_result",
  "client_payload": {
    "passed": false,
    "message": "Error: timeout"
  }
}
```

그러면 워크플로에서 다음과 같이 페이로드에 액세스할 수 있습니다.

```yaml
on:
  repository_dispatch:
    types: [test_result]

jobs:
  run_if_failure:
    if: ${{ !github.event.client_payload.passed }}
    runs-on: ubuntu-latest
    steps:
      - env:
          MESSAGE: ${{ github.event.client_payload.message }}
        run: echo $MESSAGE
```

!!! note "Note"

    - `client_payload`의 최상위 프로퍼티 수는 최대 10개입니다.
    - 페이로드에는 최대 65,535자가 포함될 수 있습니다.

## `schedule`

| 웹훅 이벤트 페이로드 | 활동 유형 | `GITHUB_SHA` | `GITHUB_REF` |
| --------------------- | -------------- | ------------ | -------------|
| 해당 없음 | 해당 없음 | 기본 브랜치의 마지막 커밋 | 기본 브랜치 |

!!! note "Note"

    - `schedule` 이벤트는 GitHub Actions 워크플로 실행의 부하가 높은 기간에 지연될 수 있습니다. 부하가 높은 시간에는 매시 정각이 포함됩니다. 부하가 충분히 높으면 대기 중인 일부 작업이 삭제될 수 있습니다. 지연 가능성을 줄이려면 한 시간 중 다른 시각에 실행되도록 워크플로를 예약하세요.
    - 이 이벤트는 워크플로 파일이 기본 브랜치에 있는 경우에만 워크플로 실행을 트리거합니다.
    - 예약된 워크플로는 기본 브랜치에서만 실행됩니다.
    - 공개 리포지토리에서는 60일 동안 리포지토리 활동이 없으면 예약된 워크플로가 자동으로 비활성화됩니다. 비활성화된 워크플로를 다시 활성화하는 방법에 대한 정보는 [워크플로 비활성화 및 활성화하기](../../how-tos/manage-workflow-runs/disable-and-enable-workflows.md#enabling-a-workflow)를 참고하세요.

`schedule` 이벤트를 사용하면 예약된 시간에 워크플로를 트리거할 수 있습니다.

**예:**

```yaml
 on:
   schedule:
     - cron: "15 4,5 * * *"
```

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

!!! note "Note"

    GitHub Actions는 비표준 구문인 `@yearly`, `@monthly`, `@weekly`, `@daily`, `@hourly`, `@reboot`를 지원하지 않습니다.

[crontab guru](https://crontab.guru/)를 사용하면 cron 구문을 생성하고 실행될 시간을 확인하는 데 도움이 됩니다. 시작하는 데 도움이 되도록 [crontab guru 예](https://crontab.guru/examples.html) 목록도 있습니다.

### 예약된 워크플로의 `actor`

특정 리포지토리 이벤트는 워크플로와 연결된 `actor`를 변경합니다. 예를 들어 리포지토리의 기본 브랜치를 변경하면 예약된 워크플로가 실행되는 브랜치가 변경되며, 이를 변경한 사용자가 해당 예약된 워크플로의 `actor`가 됩니다.

비활성화된 예약된 워크플로의 경우, 리포지토리에 `write` 권한이 있는 사용자가 워크플로의 `cron` 일정을 변경하는 커밋을 하면 워크플로가 다시 활성화되고 해당 사용자가 모든 워크플로 실행과 연결된 `actor`가 됩니다.

예약된 워크플로에 대한 알림은 워크플로 파일에서 cron 구문을 마지막으로 수정한 사용자에게 전송됩니다. 자세한 내용은 [워크플로 실행 알림](../../concepts/workflows-and-actions/notifications-for-workflow-runs.md)을 참고하세요.

!!! note "Note"

    Enterprise Managed Users를 사용하는 엔터프라이즈의 경우, 예약된 워크플로를 트리거하려면 워크플로와 연결된 `actor` 사용자 계정의 상태가 현재 활성이어야 합니다(즉, 일시 중단되거나 삭제되지 않아야 합니다).

    - 예약된 워크플로와 연결된 마지막 `actor`가 Enterprise Managed User ID 공급자(IdP)에 의해 프로비저닝 해제된 경우 예약된 워크플로가 실행되지 않습니다. 그러나 마지막 `actor`인 Enterprise Managed User가 IdP에 의해 프로비저닝 해제되지 않았고 엔터프라이즈의 특정 조직에서 구성원으로만 제거된 경우에는 해당 사용자가 `actor`로 설정된 상태로 예약된 워크플로가 계속 실행됩니다.
    - 마찬가지로 Enterprise Managed Users를 사용하지 않는 엔터프라이즈의 경우, 조직에서 사용자를 제거해도 해당 사용자가 `actor`였던 예약된 워크플로의 실행이 중단되지 않습니다.
    - 따라서 Enterprise Managed User 시나리오와 그렇지 않은 시나리오 모두에서 중요한 것은 *사용자 계정의* 상태이며, 예약된 워크플로가 있는 조직에서의 사용자의 *구성원 상태*가 *아닙니다*.

## `status`

| 웹훅 이벤트 페이로드 | 활동 유형 | `GITHUB_SHA` | `GITHUB_REF` |
| --------------------- | -------------- | ------------ | -------------|
| [`status`](https://docs.github.com/en/webhooks/webhook-events-and-payloads#status) | 해당 없음 | 기본 브랜치의 마지막 커밋 | 기본 브랜치 |

!!! note "Note"

    이 이벤트는 워크플로 파일이 기본 브랜치에 있는 경우에만 워크플로 실행을 트리거합니다.

Git 커밋의 상태가 변경되면 워크플로를 실행합니다. 예를 들어 커밋은 `error`, `failure`, `pending` 또는 `success`로 표시될 수 있습니다. 상태 변경에 대해 더 자세한 정보를 제공하려면 [`check_run`](#check_run) 이벤트를 사용하는 것이 좋습니다. 커밋 상태 API에 대한 정보는 GraphQL API 문서의 [커밋](https://docs.github.com/en/graphql/reference/commits#object-status) 또는 [커밋용 REST API 엔드포인트](https://docs.github.com/en/rest/commits#commit-statuses)를 참고하세요.

예를 들어 `status` 이벤트가 발생할 때 워크플로를 실행할 수 있습니다.

```yaml
on:
  status
```

새 커밋 상태에 따라 워크플로의 작업을 실행하려면 `github.event.state` 컨텍스트를 사용하면 됩니다. 예를 들어 다음 워크플로는 커밋 상태가 변경될 때 트리거되지만, `if_error_or_failure` 작업은 새 커밋 상태가 `error` 또는 `failure`인 경우에만 실행됩니다.

```yaml
on:
  status
jobs:
  if_error_or_failure:
    runs-on: ubuntu-latest
    if: >-
      github.event.state == 'error' ||
      github.event.state == 'failure'
    steps:
      - env:
          DESCRIPTION: ${{ github.event.description }}
        run: |
          echo The status is error or failed: $DESCRIPTION
```

## `watch`

| 웹훅 이벤트 페이로드 | 활동 유형 | `GITHUB_SHA` | `GITHUB_REF` |
| --------------------- | -------------- | ------------ | -------------|
| [`watch`](https://docs.github.com/en/webhooks/webhook-events-and-payloads#watch) | - `started` | 기본 브랜치의 마지막 커밋 | 기본 브랜치 |

!!! note "Note"

    - 둘 이상의 활동 유형이 이 이벤트를 트리거합니다. `started` 활동 유형만 지원되지만, 활동 유형을 지정해 두면 나중에 활동 유형이 더 추가되더라도 워크플로를 특정 유형으로 유지할 수 있습니다. 각 활동 유형에 대한 정보는 [웹훅 이벤트와 페이로드](https://docs.github.com/en/webhooks/webhook-events-and-payloads#watch)를 참고하세요. 기본적으로 모든 활동 유형이 이 이벤트에서 실행되는 워크플로를 트리거합니다. `types` 키워드를 사용해 워크플로 실행을 특정 활동 유형으로 제한할 수 있습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](workflow-syntax.md#onevent_nametypes)을 참고하세요.
    - 이 이벤트는 워크플로 파일이 기본 브랜치에 있는 경우에만 워크플로 실행을 트리거합니다.

워크플로의 리포지토리에 별표가 표시되면 워크플로를 실행합니다. 풀 리퀘스트 API에 대한 정보는 GraphQL API 문서의 [활동](https://docs.github.com/en/graphql/reference/activity#mutation-addstar) 또는 [별표 표시용 REST API 엔드포인트](https://docs.github.com/en/rest/activity/starring)를 참고하세요.

예를 들어 누군가 리포지토리에 별표를 표시할 때 워크플로를 실행할 수 있습니다. 이는 watch 이벤트의 `started` 활동 유형입니다.

```yaml
on:
  watch:
    types: [started]
```

## `workflow_call`

| 웹훅 이벤트 페이로드 | 활동 유형 | `GITHUB_SHA` | `GITHUB_REF` |
| ------------------ | ------------ | ------------ | ------------------|
| 호출자 워크플로와 동일 | 해당 없음 | 호출자 워크플로와 동일 | 호출자 워크플로와 동일 |

`workflow_call`은 다른 워크플로가 워크플로를 호출할 수 있음을 나타내는 데 사용됩니다. `workflow_call` 이벤트로 워크플로가 트리거되면 호출된 워크플로의 이벤트 페이로드는 호출하는 워크플로의 이벤트 페이로드와 같습니다. 자세한 내용은 [워크플로 재사용하기](../../how-tos/reuse-automations/reuse-workflows.md)를 참고하세요.

아래 예는 다른 워크플로에서 호출된 경우에만 워크플로를 실행합니다.

```yaml
on: workflow_call
```

## `workflow_dispatch`

| 웹훅 이벤트 페이로드 | 활동 유형 | `GITHUB_SHA` | `GITHUB_REF` |
| ------------------ | ------------ | ------------ | ------------------|
| [workflow_dispatch](https://docs.github.com/en/webhooks/webhook-events-and-payloads#workflow_dispatch) | 해당 없음 | `GITHUB_REF` 브랜치 또는 태그의 마지막 커밋 | 디스패치를 받은 브랜치 또는 태그 |

!!! note "Note"

    이 이벤트는 워크플로 파일이 기본 브랜치에 있는 경우에만 워크플로 실행을 트리거합니다.

워크플로를 수동으로 트리거할 수 있게 하려면 `workflow_dispatch` 이벤트를 구성해야 합니다. 워크플로 파일이 기본 브랜치에 있으면 GitHub UI에 "Run workflow" 버튼이 표시됩니다. 워크플로가 한 번 이상 실행된 후에는 GitHub API나 GitHub CLI를 통해 모든 브랜치 또는 태그에 대해 워크플로를 디스패치할 수 있습니다. 자세한 내용은 [워크플로 수동 실행하기](../../how-tos/manage-workflow-runs/manually-run-a-workflow.md)를 참고하세요.

```yaml
on: workflow_dispatch
```

### 입력 제공하기

이벤트에 대한 사용자 정의 입력 프로퍼티, 기본 입력값, 필수 입력을 워크플로에서 직접 구성할 수 있습니다. 이벤트를 트리거할 때 `ref`와 `inputs`를 제공할 수 있습니다. 워크플로가 실행되면 `inputs` 컨텍스트에서 입력값에 액세스할 수 있습니다. 자세한 내용은 [컨텍스트 레퍼런스](contexts.md)를 참고하세요.

지원되는 입력 유형은 [`on.workflow_dispatch.inputs.<input_id>.type`](workflow-syntax.md#onworkflow_dispatchinputsinput_idtype)을 참고하세요.

!!! note "Note"

    - `workflow_dispatch`의 경우 워크플로는 `github.event.inputs` 컨텍스트에서도 입력을 받으며, 이때 모든 입력 값은 문자열입니다. `inputs` 컨텍스트에서 `boolean` 입력은 불리언이고, `number`를 포함해 선언된 다른 모든 유형은 문자열입니다. `choice` 유형은 문자열로 확인되며 선택할 수 있는 단일 옵션입니다.
    - `inputs`의 최상위 프로퍼티는 최대 25개입니다.
    - `inputs`의 최대 페이로드는 65,535자입니다.

이 예에서는 `logLevel`, `tags`, `environment`라는 입력을 정의합니다. 워크플로를 실행할 때 이러한 입력에 대한 값을 워크플로에 전달합니다. 그러면 이 워크플로는 `inputs.logLevel`, `inputs.tags`, `inputs.environment` 컨텍스트 프로퍼티를 사용해 값을 로그에 출력합니다.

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
      tags:
        description: 'Test scenario tags'
        required: false
        type: boolean
      environment:
        description: 'Environment to run tests against'
        type: environment
        required: true

jobs:
  log-the-inputs:
    runs-on: ubuntu-latest
    steps:
      - run: |
          echo "Log level: $LEVEL"
          echo "Tags: $TAGS"
          echo "Environment: $ENVIRONMENT"
        env:
          LEVEL: ${{ inputs.logLevel }}
          TAGS: ${{ inputs.tags }}
          ENVIRONMENT: ${{ inputs.environment }}
```

브라우저에서 이 워크플로를 실행하는 경우 워크플로가 실행되기 전에 필수 입력의 값을 수동으로 입력해야 합니다.

![워크플로 실행 목록의 스크린샷. 입력 필드를 표시하도록 확장된 "Run workflow" 드롭다운 메뉴가 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../../github-actions/img/help/actions/workflow-dispatch-inputs.png.webp)

스크립트에서 워크플로를 실행하거나 GitHub CLI를 사용할 때도 입력을 전달할 수 있습니다. 예를 들면 다음과 같습니다.

```shell
gh workflow run run-tests.yml -f logLevel=warning -f tags=false -f environment=staging
```

자세한 내용은 [워크플로 수동 실행하기](../../how-tos/manage-workflow-runs/manually-run-a-workflow.md)의 GitHub CLI 정보를 참고하세요.

## `workflow_run`

| 웹훅 이벤트 페이로드 | 활동 유형 | `GITHUB_SHA` | `GITHUB_REF` |
| --------------------- | -------------- | ------------ | -------------|
| [`workflow_run`](https://docs.github.com/en/webhooks/webhook-events-and-payloads#workflow_run) | - `completed`<br/>- `requested`<br/>- `in_progress` | 기본 브랜치의 마지막 커밋 | 기본 브랜치 |

!!! note "Note"

    - 둘 이상의 활동 유형이 이 이벤트를 트리거합니다. 워크플로를 다시 실행할 때는 `requested` 활동 유형이 발생하지 않습니다. 각 활동 유형에 대한 정보는 [웹훅 이벤트와 페이로드](https://docs.github.com/en/webhooks/webhook-events-and-payloads#workflow_run)를 참고하세요. 기본적으로 모든 활동 유형이 이 이벤트에서 실행되는 워크플로를 트리거합니다. `types` 키워드를 사용해 워크플로 실행을 특정 활동 유형으로 제한할 수 있습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](workflow-syntax.md#onevent_nametypes)을 참고하세요.
    - 이 이벤트는 워크플로 파일이 기본 브랜치에 있는 경우에만 워크플로 실행을 트리거합니다.
    - `workflow_run`을 사용해 세 수준을 초과하는 워크플로를 연결할 수 없습니다. 예를 들어 초기 워크플로 `A`가 실행된 후 다섯 개의 워크플로(이름은 `B`부터 `F`까지)를 순차적으로 실행하도록 트리거하려고 하면(즉, `A` → `B` → `C` → `D` → `E` → `F`) 워크플로 `E`와 `F`는 실행되지 않습니다.

이 이벤트는 워크플로 실행이 요청되거나 완료될 때 발생합니다. 이 이벤트를 사용하면 다른 워크플로의 실행이나 완료에 따라 워크플로를 실행할 수 있습니다. `workflow_run` 이벤트로 시작된 워크플로는 이전 워크플로가 그렇지 않았더라도 시크릿과 쓰기 토큰에 액세스할 수 있습니다. 이는 이전 워크플로에 의도적으로 권한이 부여되지 않았지만 이후 워크플로에서 권한이 필요한 작업을 수행해야 하는 경우에 유용합니다.

!!! warning "Warning"

    `workflow_run` 트리거에서 신뢰할 수 없는 코드를 실행하면 보안 취약점이 발생할 수 있습니다. 이러한 취약점에는 캐시 포이즈닝, 의도하지 않은 쓰기 권한이나 시크릿 액세스 부여가 포함됩니다. 자세한 내용은 GitHub Enterprise Cloud 문서의 [안전한 사용 레퍼런스](../security/secure-use.md#mitigating-the-risks-of-untrusted-code-checkout)와 GitHub Security Lab 웹사이트의 [Preventing pwn requests](https://securitylab.github.com/research/github-actions-preventing-pwn-requests)를 참고하세요.

이 예에서는 별도의 "Run Tests" 워크플로가 완료된 후 실행되도록 워크플로를 구성합니다.

```yaml
on:
  workflow_run:
    workflows: [Run Tests]
    types:
      - completed
```

`workflow_run` 이벤트에 `workflows`를 여러 개 지정하면 그중 하나만 실행되어도 됩니다. 예를 들어 다음 트리거가 있는 워크플로는 "Staging" 워크플로나 "Lab" 워크플로가 완료될 때마다 실행됩니다.

```yaml
on:
  workflow_run:
    workflows: [Staging, Lab]
    types:
      - completed
```

### 다른 워크플로의 결론에 따라 워크플로 실행하기

이전 워크플로의 결론과 관계없이 워크플로 실행이 트리거됩니다. 트리거하는 워크플로의 결과에 따라 작업이나 단계를 실행하려면 `github.event.workflow_run.conclusion` 프로퍼티와 함께 조건문을 사용하면 됩니다. 예를 들어 이 워크플로는 "Build"라는 워크플로가 완료될 때마다 실행되지만, `on-success` 작업은 "Build" 워크플로가 성공한 경우에만 실행되고 `on-failure` 작업은 "Build" 워크플로가 실패한 경우에만 실행됩니다.

```yaml
on:
  workflow_run:
    workflows: [Build]
    types: [completed]

jobs:
  on-success:
    runs-on: ubuntu-latest
    if: ${{ github.event.workflow_run.conclusion == 'success' }}
    steps:
      - run: echo 'The triggering workflow passed'
  on-failure:
    runs-on: ubuntu-latest
    if: ${{ github.event.workflow_run.conclusion == 'failure' }}
    steps:
      - run: echo 'The triggering workflow failed'
```

### 브랜치에 따라 워크플로가 실행되도록 제한하기

`branches` 또는 `branches-ignore` 필터를 사용해 워크플로를 트리거하기 위해 트리거하는 워크플로가 실행되어야 하는 브랜치를 지정할 수 있습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](workflow-syntax.md#onworkflow_runbranchesbranches-ignore)을 참고하세요. 예를 들어 다음 트리거가 있는 워크플로는 `Build`라는 워크플로가 `canary`라는 브랜치에서 실행될 때만 실행됩니다.

```yaml
on:
  workflow_run:
    workflows: [Build]
    types: [requested]
    branches: [canary]
```

### 트리거하는 워크플로의 데이터 사용하기

워크플로를 트리거한 워크플로에 해당하는 [`workflow_run` 이벤트 페이로드](https://docs.github.com/en/webhooks/webhook-events-and-payloads#workflow_run)에 액세스할 수 있습니다. 예를 들어 트리거하는 워크플로가 아티팩트를 생성하면 `workflow_run` 이벤트로 트리거된 워크플로가 이러한 아티팩트에 액세스할 수 있습니다.

다음 워크플로는 데이터를 아티팩트로 업로드합니다. (이 간단한 예에서 데이터는 풀 리퀘스트 번호입니다.)

```yaml
name: Upload data

on:
  pull_request:

jobs:
  upload:
    runs-on: ubuntu-latest

    steps:
      - name: Save PR number
        env:
          PR_NUMBER: ${{ github.event.number }}
        run: |
          mkdir -p ./pr
          echo $PR_NUMBER > ./pr/pr_number
      - uses: actions/upload-artifact@v4
        with:
          name: pr_number
          path: pr/
```

위 워크플로의 실행이 완료되면 다음 워크플로의 실행을 트리거합니다. 다음 워크플로는 `github.event.workflow_run` 컨텍스트와 actions/download-artifact@v5 액션을 사용해 위 워크플로가 업로드한 아티팩트를 다운로드한 다음, 번호가 아티팩트로 업로드된 풀 리퀘스트에 댓글을 답니다.

```yaml
name: Use the data

on:
  workflow_run:
    workflows: [Upload data]
    types:
      - completed

jobs:
  download:
    runs-on: ubuntu-latest
    permissions:
      actions: read
      issues: write
    steps:
      - name: 'Download artifact'
        uses: actions/download-artifact@v5
        with:
          name: pr_number
          # do not extract in the workspace dir that may contain executable scripts
          path: ${{ runner.temp }}/artifacts
          run-id: ${{ github.event.workflow_run.id }}
          github-token: ${{ secrets.GITHUB_TOKEN }}

      - name: 'Comment on PR'
        uses: actions/github-script@v8
        with:
          github-token: ${{ secrets.GITHUB_TOKEN }}
          script: |
            const fs = require('fs');
            const path = require('path');
            const temp = '${{ runner.temp }}/artifacts';
            const issue_number_raw = fs.readFileSync(path.join(temp, 'pr_number'), 'utf8').trim();
            const issue_number = Number(issue_number_raw);
            if (!Number.isInteger(issue_number)) {
              throw new Error(`Invalid PR number in pr_number artifact: "${issue_number_raw}"`);
            }
            await github.rest.issues.createComment({
              owner: context.repo.owner,
              repo: context.repo.repo,
              issue_number: issue_number,
              body: 'Thank you for the PR!'
            });
```
