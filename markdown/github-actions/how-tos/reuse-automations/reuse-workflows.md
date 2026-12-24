<!-- 원문: https://docs.github.com/en/actions/how-tos/reuse-automations/reuse-workflows | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 워크플로 재사용하기

기존 워크플로를 재사용해 워크플로를 만들 때 중복을 피하는 방법을 알아봅니다.

## 재사용 가능한 워크플로 만들기

재사용 가능한 워크플로는 YAML 형식의 파일로, 다른 워크플로 파일과 매우 비슷합니다. 다른 워크플로 파일과 마찬가지로 재사용 가능한 워크플로도 리포지토리의 `.github/workflows` 디렉터리에 둡니다. `workflows` 디렉터리의 하위 디렉터리는 지원되지 않습니다.

워크플로를 재사용할 수 있으려면 `on`의 값에 `workflow_call`이 포함되어야 합니다.

```yaml
on:
  workflow_call:
```

## 재사용 가능한 워크플로에서 입력과 시크릿 사용하기

입력과 시크릿을 정의해 호출하는 워크플로에서 전달한 다음 호출되는 워크플로 안에서 사용할 수 있습니다. 재사용 가능한 워크플로에서 입력이나 시크릿을 사용하는 과정은 세 단계로 이루어집니다.

1. 재사용 가능한 워크플로에서 `inputs`와 `secrets` 키워드를 사용해, 호출하는 워크플로에서 전달될 입력이나 시크릿을 정의합니다.

    ```yaml
    on:
      workflow_call:
        inputs:
          config-path:
            required: true
            type: string
        secrets:
          personal_access_token:
            required: true
    ```

    입력과 시크릿을 정의하는 구문에 대한 자세한 내용은 [`on.workflow_call.inputs`](../../reference/workflows-and-actions/workflow-syntax.md#onworkflow_callinputs)와 [`on.workflow_call.secrets`](../../reference/workflows-and-actions/workflow-syntax.md#onworkflow_callsecrets)를 참고하세요.

1. 재사용 가능한 워크플로에서, 앞 단계에서 `on` 키에 정의한 입력이나 시크릿을 참조합니다.

    !!! note "Note"

        호출하는 워크플로에서 `secrets: inherit`를 사용해 시크릿을 상속하는 경우에는 `on` 키에 명시적으로 정의되어 있지 않아도 시크릿을 참조할 수 있습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idsecretsinherit)을 참고하세요.

    ```yaml
    jobs:
      reusable_workflow_job:
        runs-on: ubuntu-latest
        steps:
        - uses: actions/labeler@v6
          with:
            repo-token: ${{ secrets.personal_access_token }}
            configuration-path: ${{ inputs.config-path }}
    ```

    위 예제에서 `personal_access_token`은 리포지토리 또는 조직 수준에서 정의된 시크릿입니다.

    재사용 가능한 워크플로에서 환경 시크릿을 사용하려면 재사용 가능한 워크플로의 작업에 `environment`를 설정합니다. 재사용 가능한 워크플로를 호출하는 작업에서는 `environment` 키워드를 사용할 수 없습니다. 자세한 내용은 [배포용 환경 관리하기](../deploy/configure-and-manage-deployments/manage-environments.md)를 참고하세요.

    호출하는 워크플로는 여전히 시크릿을 전달해야 합니다. `secrets: inherit`를 사용하거나, 예를 들어 `MY_SECRET: ${{ secrets.MY_SECRET }}`처럼 이름으로 시크릿을 전달합니다. 시크릿이 환경에만 있더라도 이름으로 전달할 수 있습니다.

    환경 시크릿의 이름이 리포지토리 또는 조직 시크릿과 같으면 환경 시크릿이 우선합니다. 이는 호출하는 쪽에서 `secrets: inherit`를 사용하든 `${{ secrets.MY_SECRET }}`을 사용하든 적용됩니다. `environment`를 설정한 작업은 환경 시크릿의 값을 받습니다.

    !!! warning "Warning"

        호출하는 워크플로가 환경 시크릿을 전달하지 않으면 재사용 가능한 워크플로에서 그 시크릿은 빈 문자열로 평가됩니다. 워크플로 실행에는 오류가 표시되지 않습니다. 대신 워크플로 실행이 실패하게 하려면 [`on.workflow_call.secrets`](../../reference/workflows-and-actions/workflow-syntax.md#onworkflow_callsecrets)에서 시크릿에 `required: true`를 설정합니다. 이 설정은 호출하는 워크플로가 시크릿을 전달하는지만 확인합니다. 시크릿에 값이 있는지는 확인하지 않습니다.

1. 호출하는 워크플로에서 입력이나 시크릿을 전달합니다.

    호출되는 워크플로에 이름이 지정된 입력을 전달하려면 작업에서 `with` 키워드를 사용합니다. 이름이 지정된 시크릿을 전달하려면 `secrets` 키워드를 사용합니다. 입력의 경우 입력 값의 데이터 타입은 호출되는 워크플로에 지정된 타입(불리언, 숫자, 문자열 중 하나)과 일치해야 합니다.

    ```yaml
    jobs:
      call-workflow-passing-data:
        uses: octo-org/example-repo/.github/workflows/reusable-workflow.yml@main
        with:
          config-path: .github/labeler.yml
        secrets:
          personal_access_token: ${{ secrets.token }}
    ```

    같은 조직이나 엔터프라이즈 안의 재사용 가능한 워크플로를 호출하는 워크플로는 `inherit` 키워드를 사용해 시크릿을 암시적으로 전달할 수 있습니다.

    ```yaml
    jobs:
      call-workflow-passing-data:
        uses: octo-org/example-repo/.github/workflows/reusable-workflow.yml@main
        with:
          config-path: .github/labeler.yml
        secrets: inherit
    ```

### 재사용 가능한 워크플로 예제

`workflow-B.yml`이라는 이 재사용 가능한 워크플로 파일(뒤의 [호출하는 워크플로 예제](#example-caller-workflow)에서 참조합니다)은 호출하는 워크플로에서 입력 문자열과 시크릿을 받아 액션에서 사용합니다.

```yaml
name: Reusable workflow example

on:
  workflow_call:
    inputs:
      config-path:
        required: true
        type: string
    secrets:
      token:
        required: true

jobs:
  triage:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/labeler@v6
      with:
        repo-token: ${{ secrets.token }}
        configuration-path: ${{ inputs.config-path }}
```

## 재사용 가능한 워크플로 호출하기

재사용 가능한 워크플로는 `uses` 키워드를 사용해 호출합니다. 워크플로 안에서 액션을 사용할 때와 달리, 재사용 가능한 워크플로는 작업 단계 안이 아니라 작업 안에서 직접 호출합니다.

[`jobs.<job_id>.uses`](../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_iduses)

다음 구문 중 하나를 사용해 재사용 가능한 워크플로 파일을 참조합니다.

- 같은 리포지토리의 재사용 가능한 워크플로에는 `$/.github/workflows/{filename}`. 같은 리포지토리의 재사용 가능한 워크플로를 참조할 때 권장하는 구문입니다. 이 구문은 GitHub Enterprise Server에서 사용할 수 없습니다.
- 공개 및 비공개 리포지토리의 재사용 가능한 워크플로에는 `{owner}/{repo}/.github/workflows/{filename}@{ref}`.
- 같은 리포지토리의 재사용 가능한 워크플로에는 `./.github/workflows/{filename}`.

`{owner}/{repo}`와 `@{ref}`로 재사용 가능한 워크플로를 참조할 때 `{ref}`는 SHA, 릴리스 태그, 브랜치 이름이 될 수 있습니다. 릴리스 태그와 브랜치의 이름이 같으면 릴리스 태그가 브랜치 이름보다 우선합니다. 안정성과 보안을 위해서는 커밋 SHA를 사용하는 것이 가장 안전합니다. 자세한 내용은 [안전한 사용 레퍼런스](../../reference/security/secure-use.md#reusing-third-party-workflows)를 참고하세요.

`$/` 또는 `./`를 사용해(`{owner}/{repo}`와 `@{ref}` 없이) 같은 리포지토리의 재사용 가능한 워크플로를 참조하면, 호출되는 워크플로는 호출하는 워크플로와 같은 커밋의 것입니다. `$/` 참조에는 `@{ref}` 접미사가 포함되면 안 되며, `$/`는 GitHub Enterprise Server에서 사용할 수 없습니다. `refs/heads`나 `refs/tags` 같은 ref 접두사는 허용되지 않습니다. 이 키워드에서는 컨텍스트나 표현식을 사용할 수 없습니다.

여러 워크플로를 호출할 수 있으며, 각각 별도의 작업에서 참조합니다.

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

### 호출하는 워크플로 예제

이 워크플로 파일은 두 개의 워크플로 파일을 호출합니다. 그중 두 번째인 `workflow-B.yml`([재사용 가능한 워크플로 예제](#example-reusable-workflow)에 나와 있음)에는 입력(`config-path`)과 시크릿(`token`)이 전달됩니다.

```yaml
name: Call a reusable workflow

on:
  pull_request:
    branches:
      - main

jobs:
  call-workflow:
    uses: octo-org/example-repo/.github/workflows/workflow-A.yml@v1

  call-workflow-passing-data:
    permissions:
      contents: read
      pull-requests: write
    uses: octo-org/example-repo/.github/workflows/workflow-B.yml@main
    with:
      config-path: .github/labeler.yml
    secrets:
      token: ${{ secrets.GITHUB_TOKEN }}
```

## 재사용 가능한 워크플로에 입력과 시크릿 전달하기

호출되는 워크플로에 이름이 지정된 입력을 전달하려면 작업에서 `with` 키워드를 사용합니다. 이름이 지정된 시크릿을 전달하려면 `secrets` 키워드를 사용합니다. 입력의 경우 입력 값의 데이터 타입은 호출되는 워크플로에 지정된 타입(불리언, 숫자, 문자열 중 하나)과 일치해야 합니다.

```yaml
jobs:
  call-workflow-passing-data:
    uses: octo-org/example-repo/.github/workflows/reusable-workflow.yml@main
    with:
      config-path: .github/labeler.yml
    secrets:
      personal_access_token: ${{ secrets.token }}
```

같은 조직이나 엔터프라이즈 안의 재사용 가능한 워크플로를 호출하는 워크플로는 `inherit` 키워드를 사용해 시크릿을 암시적으로 전달할 수 있습니다.

```yaml
jobs:
  call-workflow-passing-data:
    uses: octo-org/example-repo/.github/workflows/reusable-workflow.yml@main
    with:
      config-path: .github/labeler.yml
    secrets: inherit
```

## 재사용 가능한 워크플로에 매트릭스 전략 사용하기

매트릭스 전략을 사용하는 작업은 재사용 가능한 워크플로를 호출할 수 있습니다.

매트릭스 전략을 사용하면 단일 작업 정의에서 변수를 사용해, 변수 조합을 기반으로 하는 여러 작업 실행을 자동으로 만들 수 있습니다. 예를 들어 매트릭스 전략을 사용해 재사용 가능한 워크플로에 서로 다른 입력을 전달할 수 있습니다. 매트릭스에 대한 자세한 내용은 [워크플로에서 작업의 변형 실행하기](../write-workflows/choose-what-workflows-do/run-job-variations.md)를 참고하세요.

아래 예제 작업은 재사용 가능한 워크플로를 호출하고, 값이 `[dev, stage, prod]`인 변수 `target`을 정의해 매트릭스 컨텍스트를 참조합니다. 변수의 값마다 하나씩, 모두 세 개의 작업이 실행됩니다.

```yaml
jobs:
  ReusableMatrixJobForDeployment:
    strategy:
      matrix:
        target: [dev, stage, prod]
    uses: octocat/octo-repo/.github/workflows/deployment.yml@main
    with:
      target: ${{ matrix.target }}
```

## 재사용 가능한 워크플로 중첩하기

최대 열 단계의 워크플로를 연결할 수 있습니다. 즉, 최상위 호출하는 워크플로와 최대 아홉 단계의 재사용 가능한 워크플로입니다. 예를 들면 *caller-workflow.yml* → *called-workflow-1.yml* → *called-workflow-2.yml* → *called-workflow-3.yml* → ... → *called-workflow-9.yml*과 같습니다.

워크플로 트리에서 순환은 허용되지 않습니다.

!!! note "Note"

    중첩된 재사용 가능한 워크플로에서는 체인의 모든 워크플로에 호출하는 쪽이 접근할 수 있어야 하며, 권한은 체인 전체에서 유지되거나 줄어들 수만 있고 높아질 수는 없습니다. 자세한 내용은 [워크플로 구성 재사용](../../reference/workflows-and-actions/reusing-workflow-configurations.md)을 참고하세요.

재사용 가능한 워크플로 안에서 다른 재사용 가능한 워크플로를 호출할 수 있습니다.

```yaml
name: Reusable workflow

on:
  workflow_call:

jobs:
  call-another-reusable:
    uses: octo-org/example-repo/.github/workflows/another-reusable.yml@v1
```

## 중첩된 워크플로에 시크릿 전달하기

호출하는 워크플로에서 `jobs.<job_id>.secrets`를 사용해 직접 호출되는 워크플로에 이름이 지정된 시크릿을 전달할 수 있습니다. 또는 `jobs.<job_id>.secrets.inherit`를 사용해 호출하는 워크플로의 모든 시크릿을 직접 호출되는 워크플로에 전달할 수 있습니다. 자세한 내용은 위의 [워크플로 재사용하기](#passing-inputs-and-secrets-to-a-reusable-workflow) 절과 레퍼런스 문서 [GitHub Actions 워크플로 구문](../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idsecretsinherit)을 참고하세요. 시크릿은 직접 호출되는 워크플로에만 전달되므로, 워크플로 체인 A > B > C에서 워크플로 C는 시크릿이 A에서 B로, 다시 B에서 C로 전달된 경우에만 A의 시크릿을 받습니다.

다음 예제에서 워크플로 A는 `inherit` 키워드를 사용해 모든 시크릿을 워크플로 B에 전달하지만, 워크플로 B는 시크릿 하나만 워크플로 C에 전달합니다. 워크플로 B에 전달된 다른 시크릿은 워크플로 C에서 사용할 수 없습니다.

```yaml
jobs:
  workflowA-calls-workflowB:
    uses: octo-org/example-repo/.github/workflows/B.yml@main
    secrets: inherit # pass all secrets
```

```yaml
jobs:
  workflowB-calls-workflowC:
    uses: different-org/example-repo/.github/workflows/C.yml@main
    secrets:
      repo-token: ${{ secrets.personal_access_token }} # pass just this secret
```

## 재사용 가능한 워크플로의 출력 사용하기

재사용 가능한 워크플로는 호출하는 워크플로에서 사용하려는 데이터를 생성할 수 있습니다. 이러한 출력을 사용하려면 재사용 가능한 워크플로의 출력으로 지정해야 합니다.

출력을 설정하는 재사용 가능한 워크플로가 매트릭스 전략으로 실행되면, 출력은 매트릭스에서 실제로 값을 설정한 재사용 가능한 워크플로 중 마지막으로 성공적으로 완료된 것이 설정한 출력이 됩니다.
즉, 마지막으로 성공적으로 완료된 재사용 가능한 워크플로가 출력을 빈 문자열로 설정하고 끝에서 두 번째로 성공적으로 완료된 재사용 가능한 워크플로가 출력을 실제 값으로 설정하면, 출력에는 끝에서 두 번째로 완료된 재사용 가능한 워크플로의 값이 들어갑니다.

다음 재사용 가능한 워크플로에는 두 단계가 들어 있는 작업이 하나 있습니다. 각 단계에서 "hello"와 "world"라는 단어 하나를 출력으로 설정합니다. 작업의 `outputs` 섹션에서는 이 단계 출력을 `output1`과 `output2`라는 작업 출력에 매핑합니다. 그런 다음 `on.workflow_call.outputs` 섹션에서 워크플로 자체의 출력 두 개를 정의합니다. 하나는 `output1`에 매핑하는 `firstword`이고, 다른 하나는 `output2`에 매핑하는 `secondword`입니다.

`value`는 호출되는 워크플로 안의 작업 수준 출력 값으로 설정해야 합니다. 단계 수준 출력은 아래와 같이 먼저 작업 수준 출력에 매핑해야 합니다.

자세한 내용은 [작업 사이에 정보 전달하기](../write-workflows/choose-what-workflows-do/pass-job-outputs.md)와 [GitHub Actions 워크플로 구문](../../reference/workflows-and-actions/workflow-syntax.md#onworkflow_calloutputs)을 참고하세요.

```yaml
name: Reusable workflow

on:
  workflow_call:
    # Map the workflow outputs to job outputs
    outputs:
      firstword:
        description: "The first output string"
        value: ${{ jobs.example_job.outputs.output1 }}
      secondword:
        description: "The second output string"
        value: ${{ jobs.example_job.outputs.output2 }}

jobs:
  example_job:
    name: Generate output
    runs-on: ubuntu-latest
    # Map the job outputs to step outputs
    outputs:
      output1: ${{ steps.step1.outputs.firstword }}
      output2: ${{ steps.step2.outputs.secondword }}
    steps:
      - id: step1
        run: echo "firstword=hello" >> $GITHUB_OUTPUT
      - id: step2
        run: echo "secondword=world" >> $GITHUB_OUTPUT
```

이제 같은 워크플로 안에 있는 작업의 출력을 사용하는 것과 같은 방식으로, 호출하는 워크플로에서 이 출력을 사용할 수 있습니다. 재사용 가능한 워크플로의 워크플로 수준에서 정의한 이름 `firstword`와 `secondword`를 사용해 출력을 참조합니다. 이 워크플로에서 `job1`은 재사용 가능한 워크플로를 호출하고, `job2`는 재사용 가능한 워크플로의 출력("hello world")을 워크플로 로그의 표준 출력에 출력합니다.

```yaml
name: Call a reusable workflow and use its outputs

on:
  workflow_dispatch:

jobs:
  job1:
    uses: octo-org/example-repo/.github/workflows/called-workflow.yml@v1

  job2:
    runs-on: ubuntu-latest
    needs: job1
    steps:
      - run: echo ${{ needs.job1.outputs.firstword }} ${{ needs.job1.outputs.secondword }}
```

작업 출력 사용에 대한 자세한 내용은 [GitHub Actions 워크플로 구문](../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idoutputs)을 참고하세요. 변수가 아닌 것(예: 빌드 아티팩트)을 워크플로 사이에 공유하려면 [워크플로 아티팩트로 데이터 저장하고 공유하기](../../tutorials/store-and-share-data.md)를 참고하세요.

## 재사용 가능한 워크플로에서 캐시 접근 제어하기

`cache-mode` 키를 사용하면 재사용 가능한 워크플로에 필요한 최소한의 GitHub Actions 캐시 접근 권한만 부여할 수 있습니다. 값은 `read`, `write`, `write-only`, `none` 중 하나입니다. `cache-mode`를 생략하면 트리거 유형에 따라 `read` 또는 `write` 기본값이 사용됩니다. 전체 구문과 각 값의 의미는 [GitHub Actions 워크플로 구문](../../reference/workflows-and-actions/workflow-syntax.md#cache-mode)을 참고하세요. 트리거에 따른 기본값은 [종속성 캐싱 레퍼런스](../../reference/workflows-and-actions/dependency-caching.md#defaults)를 참고하세요.

호출하는 워크플로가 재사용 가능한 워크플로를 호출하면 `cache-mode`가 호출되는 워크플로로 전파됩니다. 호출하는 작업에 명시되었거나 호출하는 워크플로에서 상속된 `cache-mode`는 호출되는 워크플로가 요청할 수 있는 캐시 접근을 제한합니다.

호출하는 작업이 명시적인 `cache-mode`를 설정하지도 상속하지도 않으면, 호출하는 쪽의 신뢰도가 낮은 트리거의 기본값이 `read`이더라도 호출되는 워크플로가 명시적으로 `write`를 요청할 수 있습니다. 호출되는 워크플로를 읽기 전용 접근으로 제한하려면 그 워크플로를 호출하는 작업에 `cache-mode: read`를 설정합니다.

호출되는 워크플로가 이 명시적 한도를 넘는 접근을 요청하는 `cache-mode`를 선언하면, 실행이 시작되지 않고 GitHub가 유효성 검사 오류를 보고합니다. 예를 들어 최대 `read`까지 허용하는 호출하는 쪽은 `write`를 선언한 워크플로를 호출할 수 없습니다. `read`는 복원 접근을 부여하고 `write-only`는 저장 접근을 부여하므로 둘은 서로 겹치지 않는 기능이며, 따라서 둘 사이의 불일치도 초과 요청에 해당합니다. 예를 들어 `write-only`인 호출하는 쪽은 `read`를 선언한 워크플로를 호출할 수 없습니다.

캐시 접근과 네 가지 모드에 대한 자세한 내용은 [종속성 캐싱 레퍼런스](../../reference/workflows-and-actions/dependency-caching.md#controlling-cache-access-with-cache-mode)를 참고하세요.

## 사용 중인 워크플로 모니터링하기

GitHub Enterprise Cloud를 사용하는 조직은 GitHub REST API로 감사 로그와 상호 작용해 어떤 워크플로가 사용되고 있는지 모니터링할 수 있습니다. 자세한 내용은 [GitHub Enterprise Cloud 문서](https://docs.github.com/en/enterprise-cloud@latest/organizations/keeping-your-organization-secure/managing-security-settings-for-your-organization/reviewing-the-audit-log-for-your-organization#using-the-audit-log-api)를 참고하세요.

## 다음 단계

워크플로 재사용의 세부 사항에 대한 정보는 [워크플로 구성 재사용](../../reference/workflows-and-actions/reusing-workflow-configurations.md)을 참고하세요.
