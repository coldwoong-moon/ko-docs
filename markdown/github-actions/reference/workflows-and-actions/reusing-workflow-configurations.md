<!-- 원문: https://docs.github.com/en/actions/reference/workflows-and-actions/reusing-workflow-configurations | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 워크플로 구성 재사용

기존 워크플로를 재사용하고 YAML 앵커와 별칭을 사용해 워크플로를 만들 때 중복을 방지하는 방법에 대한 정보를 찾아보세요.

## 재사용 가능한 워크플로

이 문서에서는 액세스 규칙, 제한 사항, 지원되는 키워드, 러너 동작을 포함해 재사용 가능한 워크플로와 워크플로 템플릿에 대한 레퍼런스 정보를 제공합니다.

결정적이고 반복 가능한 로직은 재사용 가능한 워크플로에 집중시키고, 분석, 요약, 권장 사항처럼 리포지토리의 콘텐츠에 대한 맥락적 판단이 필요한 작업에는 에이전트 워크플로를 사용할 수 있습니다. 자세한 내용은 [GitHub Agentic Workflows 만들기](https://docs.github.com/en/copilot/how-tos/github-agentic-workflows/creating-github-agentic-workflows)를 참고하세요.

### 재사용 가능한 워크플로에 대한 액세스

다음 중 하나라도 해당하면 다른 워크플로에서 재사용 가능한 워크플로를 사용할 수 있습니다.

- 두 워크플로가 같은 리포지토리에 있습니다.
- 호출된 워크플로가 공개 리포지토리에 저장되어 있고, 조직에서 공개 재사용 가능한 워크플로의 사용을 허용합니다.
- 호출된 워크플로가 비공개 리포지토리에 저장되어 있고 해당 리포지토리의 설정에서 액세스를 허용합니다. 자세한 내용은 [조직과 액션 및 워크플로 공유하기](../../how-tos/reuse-automations/share-with-your-organization.md)와 [비공개 리포지토리의 액션과 워크플로 공유하기](../../how-tos/reuse-automations/share-across-private-repositories.md)를 참고하세요.

다음 표는 호스트 리포지토리의 표시 유형에 따라 호출자 워크플로에서 재사용 가능한 워크플로에 액세스할 수 있는지를 보여 줍니다.

| 호출자 리포지토리 | 액세스 가능한 워크플로 리포지토리 |
|----|----|
| `private` | `private` 및 `public` |
|  |
| `public` | `public` |

호출자 리포지토리의 Actions 설정 페이지에 있는 **Actions permissions**는 액션과 재사용 가능한 워크플로의 사용을 허용하도록 구성해야 합니다. [리포지토리의 GitHub Actions 설정 관리하기](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository#allowing-select-actions-and-reusable-workflows-to-run)를 참고하세요.

비공개 리포지토리의 경우 호출된 워크플로 리포지토리의 Actions 설정 페이지에 있는 **Access** 정책을 호출자 워크플로가 포함된 리포지토리의 액세스를 허용하도록 명시적으로 구성해야 합니다. [리포지토리의 GitHub Actions 설정 관리하기](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository#allowing-access-to-components-in-a-private-repository)를 참고하세요.

!!! note "Note"

    보안을 강화하기 위해 GitHub Actions는 액션이나 재사용 가능한 워크플로의 리디렉션을 지원하지 않습니다. 즉, 액션의 소유자, 액션 리포지토리의 이름, 액션의 이름이 변경되면 이전 이름으로 그 액션을 사용하는 워크플로는 모두 실패합니다.

### 재사용 가능한 워크플로의 제한 사항

- 최대 10개 수준의 워크플로를 연결할 수 있습니다. 자세한 내용은 [재사용 가능한 워크플로 중첩하기](../../how-tos/reuse-automations/reuse-workflows.md#nesting-reusable-workflows)를 참고하세요.
- 단일 워크플로 파일에서 최대 50개의 고유한 재사용 가능한 워크플로를 호출할 수 있습니다. 이 제한에는 최상위 호출자 워크플로 파일에서 시작해 호출될 수 있는 중첩된 재사용 가능한 워크플로의 모든 트리가 포함됩니다.

    예를 들어 *top-level-caller-workflow.yml* → *called-workflow-1.yml* → *called-workflow-2.yml*은 재사용 가능한 워크플로 2개로 계산됩니다.

- 호출자 워크플로의 워크플로 수준에서 정의된 `env` 컨텍스트에 설정된 환경 변수는 호출된 워크플로로 전파되지 않습니다. 자세한 내용은 [변수에 정보 저장하기](../../how-tos/write-workflows/choose-what-workflows-do/use-variables.md)와 [컨텍스트 레퍼런스](contexts.md#env-context)를 참고하세요.
- 마찬가지로 호출된 워크플로에 정의된 `env` 컨텍스트에 설정된 환경 변수는 호출자 워크플로의 `env` 컨텍스트에서 액세스할 수 없습니다. 대신 재사용 가능한 워크플로의 출력을 사용해야 합니다. 자세한 내용은 [재사용 가능한 워크플로의 출력 사용하기](../../how-tos/reuse-automations/reuse-workflows.md#using-outputs-from-a-reusable-workflow)를 참고하세요.
- 여러 워크플로에서 변수를 재사용하려면 조직, 리포지토리 또는 환경 수준에서 변수를 설정하고 `vars` 컨텍스트를 사용해 참조하세요. 자세한 내용은 [변수에 정보 저장하기](../../how-tos/write-workflows/choose-what-workflows-do/use-variables.md)와 [컨텍스트 레퍼런스](contexts.md#vars-context)를 참고하세요.
- 재사용 가능한 워크플로는 작업 단계 내에서가 아니라 작업 내에서 직접 호출됩니다. 따라서 `GITHUB_ENV`를 사용해 호출자 워크플로의 작업 단계에 값을 전달할 수 없습니다.

### 재사용 가능한 워크플로를 호출하는 작업에서 지원되는 키워드

재사용 가능한 워크플로를 호출할 때 호출이 포함된 작업에서는 다음 키워드만 사용할 수 있습니다.

- [`jobs.<job_id>.name`](workflow-syntax.md#jobsjob_idname)
- [`jobs.<job_id>.uses`](workflow-syntax.md#jobsjob_iduses)
- [`jobs.<job_id>.with`](workflow-syntax.md#jobsjob_idwith)
- [`jobs.<job_id>.with.<input_id>`](workflow-syntax.md#jobsjob_idwithinput_id)
- [`jobs.<job_id>.secrets`](workflow-syntax.md#jobsjob_idsecrets)
- [`jobs.<job_id>.secrets.<secret_id>`](workflow-syntax.md#jobsjob_idsecretssecret_id)
- [`jobs.<job_id>.secrets.inherit`](workflow-syntax.md#jobsjob_idsecretsinherit)
- [`jobs.<job_id>.strategy`](workflow-syntax.md#jobsjob_idstrategy)
- [`jobs.<job_id>.needs`](workflow-syntax.md#jobsjob_idneeds)
- [`jobs.<job_id>.if`](workflow-syntax.md#jobsjob_idif)
- [`jobs.<job_id>.concurrency`](workflow-syntax.md#jobsjob_idconcurrency)
- [`jobs.<job_id>.permissions`](workflow-syntax.md#jobsjob_idpermissions)
- [`jobs.<job_id>.cache-mode`](workflow-syntax.md#jobsjob_idcache-mode)

    !!! note "Note"

        - 호출하는 작업에 `jobs.<job_id>.permissions`를 지정하지 않으면 호출된 워크플로는 `GITHUB_TOKEN`의 기본 권한을 갖습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](workflow-syntax.md#permissions)을 참고하세요.
        - 호출자 워크플로에서 전달된 `GITHUB_TOKEN` 권한은 호출된 워크플로에서 낮출 수만 있고 높일 수는 없습니다.
        - `jobs.<job_id>.concurrency.cancel-in-progress: true`를 사용하는 경우, 이미 실행 중인 워크플로가 취소되므로 호출된 워크플로와 호출자 워크플로에서 `jobs.<job_id>.concurrency.group`에 같은 값을 사용하지 마세요. 호출된 워크플로는 ${{ github.workflow }}에서 호출자 워크플로의 이름을 사용하므로, 호출자 워크플로와 호출된 워크플로 모두에서 이 컨텍스트를 `jobs.<job_id>.concurrency.group`의 값으로 사용하면 호출된 워크플로가 실행될 때 호출자 워크플로가 취소됩니다.

### 재사용 가능한 워크플로가 러너를 사용하는 방식

#### GitHub 호스팅 러너

GitHub 호스팅 러너의 할당은 항상 호출자의 컨텍스트만 사용해 평가됩니다. GitHub 호스팅 러너에 대한 청구는 항상 호출자와 연결됩니다. 호출자 워크플로는 호출된 리포지토리의 GitHub 호스팅 러너를 사용할 수 없습니다. 자세한 내용은 [GitHub 호스팅 러너](../../concepts/runners/github-hosted-runners.md)를 참고하세요.

#### 자체 호스팅 러너

호출자 워크플로와 같은 사용자 또는 조직이 소유한 호출된 워크플로는 호출자의 컨텍스트에서 자체 호스팅 러너에 액세스할 수 있습니다. 즉, 호출된 워크플로는 다음 위치에 있는 자체 호스팅 러너에 액세스할 수 있습니다.

- 호출자 리포지토리
- 호출자 리포지토리의 조직(호출자 리포지토리에서 러너를 사용할 수 있게 설정된 경우)

### 중첩된 워크플로의 액세스 및 권한

중첩된 재사용 가능한 워크플로가 포함된 워크플로는 중첩된 워크플로 중 하나라도 초기 호출자 워크플로에서 액세스할 수 없으면 실패합니다. 자세한 내용은 [재사용 가능한 워크플로에 대한 액세스](#access-to-reusable-workflows)를 참고하세요.

중첩된 워크플로에서 `GITHUB_TOKEN` 권한은 같거나 더 제한적일 수만 있습니다. 예를 들어 워크플로 체인 A > B > C에서 워크플로 A에 `package: read` 토큰 권한이 있으면 B와 C는 `package: write` 권한을 가질 수 없습니다. 자세한 내용은 [워크플로에서 GITHUB_TOKEN으로 인증하기](../../tutorials/authenticate-with-github_token.md)를 참고하세요.

API를 사용해 특정 워크플로 실행에 관련된 워크플로 파일을 확인하는 방법에 대한 정보는 [워크플로 재사용하기](../../how-tos/reuse-automations/reuse-workflows.md#monitoring-which-workflows-are-being-used)를 참고하세요.

### 작업을 다시 실행할 때 재사용 가능한 워크플로의 동작

공개 리포지토리의 재사용 가능한 워크플로는 SHA, 릴리스 태그 또는 브랜치 이름을 사용해 참조할 수 있습니다. 자세한 내용은 [워크플로 재사용하기](../../how-tos/reuse-automations/reuse-workflows.md#calling-a-reusable-workflow)를 참고하세요.

재사용 가능한 워크플로를 사용하는 워크플로를 다시 실행할 때 참조가 SHA가 아니면 다음과 같은 동작에 유의해야 합니다.

- 워크플로의 모든 작업을 다시 실행하면 지정된 참조의 재사용 가능한 워크플로가 사용됩니다. 워크플로의 모든 작업을 다시 실행하는 방법에 대한 자세한 내용은 [워크플로와 작업 다시 실행하기](../../how-tos/manage-workflow-runs/re-run-workflows-and-jobs.md#re-running-all-the-jobs-in-a-workflow)를 참고하세요.
- 워크플로에서 실패한 작업이나 특정 작업을 다시 실행하면 첫 번째 시도와 같은 커밋 SHA의 재사용 가능한 워크플로가 사용됩니다. 워크플로에서 실패한 작업을 다시 실행하는 방법에 대한 자세한 내용은 [워크플로와 작업 다시 실행하기](../../how-tos/manage-workflow-runs/re-run-workflows-and-jobs.md#re-running-failed-jobs-in-a-workflow)를 참고하세요. 워크플로에서 특정 작업을 다시 실행하는 방법에 대한 자세한 내용은 [워크플로와 작업 다시 실행하기](../../how-tos/manage-workflow-runs/re-run-workflows-and-jobs.md#re-running-a-specific-job-in-a-workflow)를 참고하세요.

### `github` 컨텍스트

호출자 워크플로가 재사용 가능한 워크플로를 트리거하면 `github` 컨텍스트는 항상 호출자 워크플로와 연결됩니다. 호출된 워크플로에는 `github.token`과 `secrets.GITHUB_TOKEN`에 대한 액세스 권한이 자동으로 부여됩니다. `github` 컨텍스트에 대한 자세한 내용은 [컨텍스트 레퍼런스](contexts.md#github-context)를 참고하세요.

## 워크플로 템플릿

조직의 워크플로 템플릿을 만들 때 사용할 레퍼런스 정보입니다.

### 워크플로 템플릿 가용성

템플릿 리포지토리와 표시 유형이 같거나 더 제한적인 리포지토리에서 템플릿을 사용할 수 있습니다.

- 공개 `.github` 리포지토리의 워크플로 템플릿은 모든 리포지토리 유형에서 사용할 수 있습니다.
- 내부 `.github` 리포지토리의 워크플로 템플릿은 내부 및 비공개 리포지토리에서만 사용할 수 있습니다.
- 비공개 `.github` 리포지토리의 워크플로 템플릿은 비공개 리포지토리에서만 사용할 수 있습니다.

### 비공개/내부 리포지토리에 대한 액세스 권한 부여하기

비공개 또는 내부 `.github` 리포지토리를 사용하는 경우 템플릿을 사용할 수 있어야 하는 사용자나 팀에 Read 액세스 권한을 부여해야 합니다.

### `$default-branch` 자리 표시자

리포지토리의 기본 브랜치를 참조해야 하는 경우 워크플로 템플릿에서 `$default-branch` 자리 표시자를 사용할 수 있습니다. 워크플로가 만들어지면 자리 표시자가 리포지토리의 기본 브랜치 이름으로 자동으로 바뀝니다.

### 워크플로 템플릿 파일의 예

`octo-organization-ci.yml`이라는 이 파일은 기본 워크플로를 보여 줍니다.

```yaml
name: Octo Organization CI
on:
  push:
    branches: [ $default-branch ]
  pull_request:
    branches: [ $default-branch ]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - name: Run a one-line script
        run: echo Hello from Octo Organization
```

### 메타데이터 파일 요구 사항

메타데이터 파일의 이름은 워크플로 파일과 같아야 하지만, `.yml` 확장자 대신 `.properties.json`을 붙여야 합니다. 예를 들어 `octo-organization-ci.properties.json`이라는 이 파일에는 `octo-organization-ci.yml`이라는 워크플로 파일의 메타데이터가 포함되어 있습니다.

```json
{
    "name": "Octo Organization Workflow",
    "description": "Octo Organization CI workflow template.",
    "iconName": "example-icon",
    "categories": [
        "Go"
    ],
    "filePatterns": [
        "package.json$",
        "^Dockerfile",
        ".*\\.md$"
    ]
}
```

- `name` - **필수.** 워크플로의 이름입니다. 사용 가능한 워크플로 목록에 표시됩니다.
- `description` - **필수.** 워크플로의 설명입니다. 사용 가능한 워크플로 목록에 표시됩니다.
- `iconName` - **선택 사항.** 워크플로 목록에 표시되는 워크플로의 아이콘을 지정합니다. `iconName`은 다음 유형 중 하나일 수 있습니다.

    - `workflow-templates` 디렉터리에 저장된 SVG 파일. 파일을 참조하려면 값은 파일 확장자를 뺀 파일 이름이어야 합니다. 예를 들어 `example-icon.svg`라는 SVG 파일은 `example-icon`으로 참조합니다.
    - GitHub의 [Octicons](https://primer.style/octicons/) 세트에 있는 아이콘. 옥티콘을 참조하려면 값은 `octicon <icon name>`이어야 합니다. 예를 들면 `octicon smiley`입니다.

- `categories` - **선택 사항.** 워크플로가 표시되는 카테고리를 정의합니다. 다음 목록의 카테고리 이름을 사용할 수 있습니다.

    - [starter-workflows](https://github.com/actions/starter-workflows/blob/main/README.md#categories) 리포지토리의 일반 카테고리 이름.
    - [linguist](https://github.com/github-linguist/linguist/blob/main/lib/linguist/languages.yml) 리포지토리의 목록에 있는 Linguist 언어.
    - [starter-workflows](https://github.com/github-starter-workflows/repo-analysis-partner/blob/main/tech_stacks.yml) 리포지토리의 목록에 있는 지원되는 기술 스택.

- `filePatterns` - **선택 사항.** 사용자 리포지토리의 루트 디렉터리에 정의된 정규 표현식과 일치하는 파일이 있을 때 워크플로를 사용할 수 있게 합니다.

## YAML 앵커와 별칭

YAML 앵커와 별칭을 사용해 워크플로의 반복을 줄일 수 있습니다. 앵커(`&`로 표시)는 재사용하려는 콘텐츠를 식별하고, 별칭(`*`로 표시)은 다른 위치에서 해당 콘텐츠를 반복합니다.

앵커와 별칭에 대한 자세한 정보는 [YAML 사양의 노드 앵커 및 별칭](https://yaml.org/spec/1.2.2/#3222-anchors-and-aliases)을 참고하세요.

다음은 환경 변수와 함께 YAML 앵커와 별칭을 사용하는 예입니다.

```yaml
jobs:
  job1:
    env: &env_vars # Define the anchor on first use
      NODE_ENV: production
      DATABASE_URL: ${{ secrets.DATABASE_URL }}
    steps:
      - run: echo "Using production settings"

  job2:
    env: *env_vars # Reuse the environment variables
    steps:
      - run: echo "Same environment variables here"
```

이는 앵커와 별칭 없이 다음 YAML을 작성하는 것과 같습니다.

```yaml
jobs:
  job1:
    env:
      NODE_ENV: production
      DATABASE_URL: ${{ secrets.DATABASE_URL }}
    steps:
      - run: echo "Using production settings"

  job2:
    env:
      NODE_ENV: production
      DATABASE_URL: ${{ secrets.DATABASE_URL }}
    steps:
      - run: echo "Same environment variables here"
```

전체 작업 구성을 재사용하는 것처럼 더 복잡한 구성에도 앵커를 사용할 수 있습니다.

```yaml
jobs:
  test: &base_job # Define the anchor on first use
    runs-on: ubuntu-latest
    timeout-minutes: 30
    env:
      NODE_VERSION: '18'
    steps:
      - uses: actions/checkout@v6
      - name: Set up Node.js
        uses: actions/setup-node@v7
        with:
          node-version: ${{ env.NODE_VERSION }}
      - run: npm test

  alt-test: *base_job # Reuse the entire job configuration
```
