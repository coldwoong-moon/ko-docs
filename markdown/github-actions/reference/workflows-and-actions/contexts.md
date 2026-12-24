<!-- 원문: https://docs.github.com/en/actions/reference/workflows-and-actions/contexts | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 컨텍스트 레퍼런스

사용 가능한 프로퍼티, 액세스 방법, 사용 예를 포함해 GitHub Actions 워크플로에서 사용할 수 있는 컨텍스트에 대한 정보를 찾아보세요.

## 사용 가능한 컨텍스트

| 컨텍스트 이름 | 유형 | 설명 |
|---------------|------|-------------|
| `github` | `object` | 워크플로 실행에 대한 정보입니다. 자세한 내용은 [`github` 컨텍스트](#github-context)를 참고하세요. |
| `env` | `object` | 워크플로, 작업 또는 단계에서 설정된 변수가 포함됩니다. 자세한 내용은 [`env` 컨텍스트](#env-context)를 참고하세요. |
| `vars` | `object` | 리포지토리, 조직 또는 환경 수준에서 설정된 변수가 포함됩니다. 자세한 내용은 [`vars` 컨텍스트](#vars-context)를 참고하세요. |
| `job` | `object` | 현재 실행 중인 작업에 대한 정보입니다. 자세한 내용은 [`job` 컨텍스트](#job-context)를 참고하세요. |
| `jobs` | `object` | 재사용 가능한 워크플로에만 해당하며, 재사용 가능한 워크플로의 작업 출력이 포함됩니다. 자세한 내용은 [`jobs` 컨텍스트](#jobs-context)를 참고하세요. |
| `steps` | `object` | 현재 작업에서 실행된 단계에 대한 정보입니다. 자세한 내용은 [`steps` 컨텍스트](#steps-context)를 참고하세요. |
| `runner` | `object` | 현재 작업을 실행 중인 러너에 대한 정보입니다. 자세한 내용은 [`runner` 컨텍스트](#runner-context)를 참고하세요. |
| `secrets` | `object` | 워크플로 실행에서 사용할 수 있는 시크릿의 이름과 값이 포함됩니다. 자세한 내용은 [`secrets` 컨텍스트](#secrets-context)를 참고하세요. |
| `strategy` | `object` | 현재 작업의 매트릭스 실행 전략에 대한 정보입니다. 자세한 내용은 [`strategy` 컨텍스트](#strategy-context)를 참고하세요. |
| `matrix` | `object` | 워크플로에 정의되어 현재 작업에 적용되는 매트릭스 프로퍼티가 포함됩니다. 자세한 내용은 [`matrix` 컨텍스트](#matrix-context)를 참고하세요. |
| `needs` | `object` | 현재 작업의 종속성으로 정의된 모든 작업의 출력이 포함됩니다. 자세한 내용은 [`needs` 컨텍스트](#needs-context)를 참고하세요. |
| `inputs` | `object` | 재사용 가능한 워크플로 또는 수동으로 트리거된 워크플로의 입력이 포함됩니다. 자세한 내용은 [`inputs` 컨텍스트](#inputs-context)를 참고하세요. |

표현식의 일부로 두 가지 구문 중 하나를 사용해 컨텍스트 정보에 액세스할 수 있습니다.

- 인덱스 구문: `github['sha']`
- 프로퍼티 역참조 구문: `github.sha`

프로퍼티 역참조 구문을 사용하려면 프로퍼티 이름이 문자나 `_`로 시작하고 영숫자 문자, `-` 또는 `_`만 포함해야 합니다.

존재하지 않는 프로퍼티를 역참조하려고 하면 빈 문자열로 평가됩니다.

### 컨텍스트를 사용할 시기 결정하기

GitHub Actions에는 *컨텍스트*라고 하는 변수 모음과, 이와 비슷한 *기본 변수*라는 변수 모음이 있습니다. 이 변수들은 워크플로의 서로 다른 시점에 사용하도록 만들어졌습니다.

- **기본 환경 변수:** 이러한 환경 변수는 작업을 실행하는 러너에만 존재합니다. 자세한 내용은 [변수 레퍼런스](variables.md)를 참고하세요.
- **컨텍스트:** *기본 변수*를 사용할 수 없는 경우를 포함해 워크플로의 모든 지점에서 대부분의 컨텍스트를 사용할 수 있습니다. 예를 들어 표현식과 함께 컨텍스트를 사용해 작업이 실행을 위해 러너로 라우팅되기 전에 초기 처리를 수행할 수 있습니다. 이렇게 하면 조건부 `if` 키워드와 함께 컨텍스트를 사용해 단계를 실행할지 결정할 수 있습니다. 작업이 실행되면 `runner.os`처럼 작업을 실행하는 러너에서 컨텍스트 변수를 검색할 수도 있습니다. 워크플로 내에서 다양한 컨텍스트를 사용할 수 있는 위치에 대한 자세한 내용은 [컨텍스트 가용성](#context-availability)을 참고하세요.

다음 예제는 이러한 여러 종류의 변수를 한 작업에서 함께 사용하는 방법을 보여 줍니다.

```yaml
name: CI
on: push
jobs:
  prod-check:
    if: ${{ github.ref == 'refs/heads/main' }}
    runs-on: ubuntu-latest
    steps:
      - run: echo "Deploying to production server on branch $GITHUB_REF"
```

이 예제에서 `if` 문은 [`github.ref`](#github-context) 컨텍스트를 확인해 현재 브랜치 이름을 알아냅니다. 이름이 `refs/heads/main`이면 이어지는 단계가 실행됩니다. `if` 확인은 GitHub Actions가 처리하며, 결과가 `true`일 때만 작업이 러너로 전송됩니다. 작업이 러너로 전송되면 단계가 실행되고 러너의 [`$GITHUB_REF`](variables.md) 변수를 참조합니다.

### 컨텍스트 가용성

워크플로 실행 전반에서 다양한 컨텍스트를 사용할 수 있습니다. 예를 들어 `secrets` 컨텍스트는 작업 내의 특정 위치에서만 사용할 수 있습니다.

또한 일부 함수는 특정 위치에서만 사용할 수 있습니다. 예를 들어 `hashFiles` 함수는 모든 곳에서 사용할 수 있는 것은 아닙니다.

다음 표에는 워크플로 내에서 각 컨텍스트와 특수 함수를 사용할 수 있는 위치에 대한 제한이 나열되어 있습니다. 나열된 컨텍스트는 해당 워크플로 키에서만 사용할 수 있으며 다른 곳에서는 사용할 수 없습니다. 아래에 나열되지 않은 함수는 어디서나 사용할 수 있습니다.

| 워크플로 키 | 컨텍스트 | 특수 함수 |
| ---- | ------- | ----------------- |
| `run-name` | `github, inputs, vars` | 없음 |
| `concurrency` | `github, inputs, vars` | 없음 |
| `env` | `github, secrets, inputs, vars` | 없음 |
| `jobs.<job_id>.concurrency` | `github, needs, strategy, matrix, inputs, vars` | 없음 |
| `jobs.<job_id>.container` | `github, needs, strategy, matrix, vars, inputs` | 없음 |
| `jobs.<job_id>.container.credentials` | `github, needs, strategy, matrix, env, vars, secrets, inputs` | 없음 |
| `jobs.<job_id>.container.env.<env_id>` | `github, needs, strategy, matrix, job, runner, env, vars, secrets, inputs` | 없음 |
| `jobs.<job_id>.container.image` | `github, needs, strategy, matrix, vars, inputs` | 없음 |
| `jobs.<job_id>.continue-on-error` | `github, needs, strategy, vars, matrix, inputs` | 없음 |
| `jobs.<job_id>.defaults.run` | `github, needs, strategy, matrix, env, vars, inputs` | 없음 |
| `jobs.<job_id>.env` | `github, needs, strategy, matrix, vars, secrets, inputs` | 없음 |
| `jobs.<job_id>.environment` | `github, needs, strategy, matrix, vars, inputs` | 없음 |
| `jobs.<job_id>.environment.url` | `github, needs, strategy, matrix, job, runner, env, vars, steps, inputs` | 없음 |
| `jobs.<job_id>.if` | `github, needs, vars, inputs` | `always, cancelled, success, failure` |
| `jobs.<job_id>.name` | `github, needs, strategy, matrix, vars, inputs` | 없음 |
| `jobs.<job_id>.outputs.<output_id>` | `github, needs, strategy, matrix, job, runner, env, vars, secrets, steps, inputs` | 없음 |
| `jobs.<job_id>.runs-on` | `github, needs, strategy, matrix, vars, inputs` | 없음 |
| `jobs.<job_id>.secrets.<secret_id>` | `github, needs, strategy, matrix, secrets, inputs, vars` | 없음 |
| `jobs.<job_id>.services` | `github, needs, strategy, matrix, vars, inputs` | 없음 |
| `jobs.<job_id>.services.<service_id>.credentials` | `github, needs, strategy, matrix, env, vars, secrets, inputs` | 없음 |
| `jobs.<job_id>.services.<service_id>.env.<env_id>` | `github, needs, strategy, matrix, job, runner, env, vars, secrets, inputs` | 없음 |
| `jobs.<job_id>.steps.continue-on-error` | `github, needs, strategy, matrix, job, runner, env, vars, secrets, steps, inputs` | `hashFiles` |
| `jobs.<job_id>.steps.env` | `github, needs, strategy, matrix, job, runner, env, vars, secrets, steps, inputs` | `hashFiles` |
| `jobs.<job_id>.steps.if` | `github, needs, strategy, matrix, job, runner, env, vars, steps, inputs` | `always, cancelled, success, failure, hashFiles` |
| `jobs.<job_id>.steps.name` | `github, needs, strategy, matrix, job, runner, env, vars, secrets, steps, inputs` | `hashFiles` |
| `jobs.<job_id>.steps.run` | `github, needs, strategy, matrix, job, runner, env, vars, secrets, steps, inputs` | `hashFiles` |
| `jobs.<job_id>.steps.timeout-minutes` | `github, needs, strategy, matrix, job, runner, env, vars, secrets, steps, inputs` | `hashFiles` |
| `jobs.<job_id>.steps.with` | `github, needs, strategy, matrix, job, runner, env, vars, secrets, steps, inputs` | `hashFiles` |
| `jobs.<job_id>.steps.working-directory` | `github, needs, strategy, matrix, job, runner, env, vars, secrets, steps, inputs` | `hashFiles` |
| `jobs.<job_id>.strategy` | `github, needs, vars, inputs` | 없음 |
| `jobs.<job_id>.timeout-minutes` | `github, needs, strategy, matrix, vars, inputs` | 없음 |
| `jobs.<job_id>.with.<input_id>` | `github, needs, strategy, matrix, inputs, vars` | 없음 |
| `on.workflow_call.inputs.<inputs_id>.default` | `github, inputs, vars` | 없음 |
| `on.workflow_call.outputs.<output_id>.value` | `github, jobs, vars, inputs` | 없음 |

### 예: 로그에 컨텍스트 정보 출력하기

디버깅을 위해 컨텍스트의 내용을 로그에 출력할 수 있습니다. JSON 개체를 로그에 보기 좋게 출력하려면 [`toJSON` 함수](expressions.md#tojson)가 필요합니다.

!!! warning "Warning"

    전체 `github` 컨텍스트를 사용할 때는 `github.token` 같은 민감한 정보가 포함되어 있다는 점에 유의하세요. GitHub는 시크릿이 콘솔에 출력될 때 마스킹하지만, 컨텍스트를 내보내거나 출력할 때는 주의해야 합니다.

```yaml
name: Context testing
on: push

jobs:
  dump_contexts_to_log:
    runs-on: ubuntu-latest
    steps:
      - name: Dump GitHub context
        env:
          GITHUB_CONTEXT: ${{ toJson(github) }}
        run: echo "$GITHUB_CONTEXT"
      - name: Dump job context
        env:
          JOB_CONTEXT: ${{ toJson(job) }}
        run: echo "$JOB_CONTEXT"
      - name: Dump steps context
        env:
          STEPS_CONTEXT: ${{ toJson(steps) }}
        run: echo "$STEPS_CONTEXT"
      - name: Dump runner context
        env:
          RUNNER_CONTEXT: ${{ toJson(runner) }}
        run: echo "$RUNNER_CONTEXT"
      - name: Dump strategy context
        env:
          STRATEGY_CONTEXT: ${{ toJson(strategy) }}
        run: echo "$STRATEGY_CONTEXT"
      - name: Dump matrix context
        env:
          MATRIX_CONTEXT: ${{ toJson(matrix) }}
        run: echo "$MATRIX_CONTEXT"
```

## `github` 컨텍스트

`github` 컨텍스트에는 워크플로 실행과 실행을 트리거한 이벤트에 대한 정보가 포함됩니다. 대부분의 `github` 컨텍스트 데이터는 환경 변수에서 읽을 수 있습니다. 환경 변수에 대한 자세한 내용은 [변수에 정보 저장하기](../../how-tos/write-workflows/choose-what-workflows-do/use-variables.md)를 참고하세요.

!!! warning "Warning"

    전체 `github` 컨텍스트를 사용할 때는 `github.token` 같은 민감한 정보가 포함되어 있다는 점에 유의하세요. GitHub는 시크릿이 콘솔에 출력될 때 마스킹하지만, 컨텍스트를 내보내거나 출력할 때는 주의해야 합니다.

!!! warning "Warning"

    워크플로와 액션을 만들 때는 코드가 공격자의 신뢰할 수 없는 입력을 실행할 가능성이 있는지 항상 고려해야 합니다. 공격자가 자신의 악성 콘텐츠를 삽입할 수 있으므로 특정 컨텍스트는 신뢰할 수 없는 입력으로 취급해야 합니다. 자세한 내용은 [안전한 사용 레퍼런스](../security/secure-use.md#good-practices-for-mitigating-script-injection-attacks)를 참고하세요.

| 프로퍼티 이름 | 유형 | 설명 |
|---------------|------|-------------|
| `github` | `object` | 워크플로의 모든 작업이나 단계 중에 사용할 수 있는 최상위 컨텍스트입니다. 이 개체에는 아래에 나열된 모든 프로퍼티가 포함됩니다. |
| `github.action` | `string` | 현재 실행 중인 액션의 이름 또는 단계의 [`id`](workflow-syntax.md#jobsjob_idstepsid)입니다. GitHub는 특수 문자를 제거하고, 현재 단계가 `id` 없이 스크립트를 실행하면 이름 `__run`을 사용합니다. 같은 작업에서 같은 액션을 두 번 이상 사용하면 이름에 밑줄이 앞에 붙은 시퀀스 번호 접미사가 포함됩니다. 예를 들어 처음 실행하는 스크립트의 이름은 `__run`이고 두 번째 스크립트의 이름은 `__run_2`입니다. 마찬가지로 `actions/checkout`의 두 번째 호출은 `actionscheckout2`입니다. |
| `github.action_path` | `string` | 액션이 있는 경로입니다. 이 프로퍼티는 복합 액션에서만 지원됩니다. 이 경로를 사용해 액션과 같은 리포지토리에 있는 파일에 액세스할 수 있습니다. 예를 들어 해당 환경 변수를 사용해 디렉터리를 경로로 변경할 수 있습니다.  `cd "$GITHUB_ACTION_PATH"` . 환경 변수에 대한 자세한 내용은 [안전한 사용 레퍼런스](../security/secure-use.md#use-an-intermediate-environment-variable)를 참고하세요. |
| `github.action_ref` | `string` | 액션을 실행하는 단계의 경우 실행 중인 액션의 참조입니다. 예를 들면 `v2`입니다.<br><br>`run` 키워드에서 사용하지 마세요. 이 컨텍스트가 복합 액션에서 작동하게 하려면 복합 액션의 `env` 컨텍스트 내에서 참조하세요. |
| `github.action_repository` | `string` | 액션을 실행하는 단계의 경우 액션의 소유자와 리포지토리 이름입니다. 예를 들면 `actions/checkout`입니다.<br><br>`run` 키워드에서 사용하지 마세요. 이 컨텍스트가 복합 액션에서 작동하게 하려면 복합 액션의 `env` 컨텍스트 내에서 참조하세요. |
| `github.action_status` | `string` | 복합 액션의 경우 복합 액션의 현재 결과입니다. |
| `github.actor` | `string` | 초기 워크플로 실행을 트리거한 사용자의 사용자 이름입니다. 워크플로 실행이 다시 실행인 경우 이 값은 `github.triggering_actor`와 다를 수 있습니다. 다시 실행을 시작한 actor(`github.triggering_actor`)가 다른 권한을 갖고 있더라도 모든 워크플로 다시 실행은 `github.actor`의 권한을 사용합니다. |
| `github.actor_id` | `string` | 초기 워크플로 실행을 트리거한 사람 또는 앱의 계정 ID입니다. 예를 들면 `1234567`입니다. 이는 actor 사용자 이름과 다릅니다. |
| `github.api_url` | `string` | GitHub REST API의 URL입니다. |
|  |
| `github.artifacts` | `string` | 현재 단계의 워크플로 아티팩트를 식별하는 파일의 러너상 경로입니다. 파일이나 OCI 다이제스트 참조를 워크플로 아티팩트로 식별하려면 한 줄에 하나씩 선언을 쓰세요. 자세한 내용은 [GitHub Actions 워크플로 명령](workflow-commands.md#declaring-workflow-artifacts)을 참고하세요. |
| `github.artifacts_list` | `string` | 현재 작업의 집계된 워크플로 아티팩트 메타데이터를 JSON으로 포함하는 읽기 전용 파일의 러너상 경로입니다. 자세한 내용은 [GitHub Actions 워크플로 명령](workflow-commands.md#reading-workflow-artifacts)을 참고하세요. |
|  |
| `github.base_ref` | `string` | 워크플로 실행에서 풀 리퀘스트의 `base_ref` 또는 대상 브랜치입니다. 이 프로퍼티는 워크플로 실행을 트리거하는 이벤트가 `pull_request` 또는 `pull_request_target`인 경우에만 사용할 수 있습니다. |
| `github.env` | `string` | 워크플로 명령에서 환경 변수를 설정하는 파일의 러너상 경로입니다. 이 파일은 현재 단계에 고유하며 작업의 각 단계마다 다른 파일입니다. 자세한 내용은 [GitHub Actions 워크플로 명령](workflow-commands.md#setting-an-environment-variable)을 참고하세요. |
| `github.event` | `object` | 전체 이벤트 웹훅 페이로드입니다. 이 컨텍스트를 사용해 이벤트의 개별 프로퍼티에 액세스할 수 있습니다. 이 개체는 워크플로 실행을 트리거한 이벤트의 웹훅 페이로드와 동일하며 이벤트마다 다릅니다. 각 GitHub Actions 이벤트의 웹훅은 [워크플로를 트리거하는 이벤트](events-that-trigger-workflows.md#workflow_call)에 링크되어 있습니다. 예를 들어 [`push` 이벤트](events-that-trigger-workflows.md#push)로 트리거된 워크플로 실행의 경우 이 개체에는 [push 웹훅 페이로드](https://docs.github.com/en/webhooks/webhook-events-and-payloads#push)의 내용이 포함됩니다. |
| `github.event_name` | `string` | 워크플로 실행을 트리거한 이벤트의 이름입니다. |
| `github.event_path` | `string` | 전체 이벤트 웹훅 페이로드가 포함된 러너의 파일 경로입니다. |
| `github.graphql_url` | `string` | GitHub GraphQL API의 URL입니다. |
| `github.head_ref` | `string` | 워크플로 실행에서 풀 리퀘스트의 `head_ref` 또는 소스 브랜치입니다. 이 프로퍼티는 워크플로 실행을 트리거하는 이벤트가 `pull_request` 또는 `pull_request_target`인 경우에만 사용할 수 있습니다. |
| `github.job` | `string` | 현재 작업의 [`job_id`](workflow-syntax.md#jobsjob_id)입니다. <br /> 참고: 이 컨텍스트 프로퍼티는 Actions 러너가 설정하며 작업의 실행 `steps` 내에서만 사용할 수 있습니다. 그러지 않으면 이 프로퍼티의 값은 `null`입니다. |
| `github.path` | `string` | 워크플로 명령에서 시스템 `PATH` 변수를 설정하는 파일의 러너상 경로입니다. 이 파일은 현재 단계에 고유하며 작업의 각 단계마다 다른 파일입니다. 자세한 내용은 [GitHub Actions 워크플로 명령](workflow-commands.md#adding-a-system-path)을 참고하세요. |
| `github.ref` | `string` | 워크플로 실행을 트리거한 브랜치 또는 태그의 완전한 형식의 참조입니다. `push`로 트리거된 워크플로의 경우 푸시된 브랜치 또는 태그 참조입니다. `pull_request`로 트리거되었고 병합되지 않은 워크플로의 경우 풀 리퀘스트 병합 브랜치입니다. 풀 리퀘스트가 병합된 경우 병합된 브랜치입니다. `release`로 트리거된 워크플로의 경우 생성된 릴리스 태그입니다. 다른 트리거의 경우 워크플로 실행을 트리거한 브랜치 또는 태그 참조입니다. 이벤트 유형에 브랜치 또는 태그를 사용할 수 있는 경우에만 설정됩니다. 제공되는 참조는 완전한 형식입니다. 즉, 브랜치의 형식은 `refs/heads/<branch_name>`입니다. `pull_request_target`을 제외하고 병합되지 않은 풀 리퀘스트 이벤트의 경우 `refs/pull/<pr_number>/merge`입니다. `pull_request_target` 이벤트는 베이스 브랜치의 `ref`를 갖습니다. 태그의 경우 `refs/tags/<tag_name>`입니다. 예를 들면 `refs/heads/feature-branch-1`입니다. 풀 리퀘스트 병합 브랜치에 대한 자세한 내용은 [풀 리퀘스트](https://docs.github.com/en/pull-requests/reference/pull-requests#pull-request-refs-and-merge-branches)를 참고하세요. |
| `github.ref_name` | `string` | 워크플로 실행을 트리거한 브랜치 또는 태그의 짧은 참조 이름입니다. 이 값은 GitHub에 표시되는 브랜치 또는 태그 이름과 일치합니다. 예를 들면 `feature-branch-1`입니다.<br><br>병합되지 않은 풀 리퀘스트의 경우 형식은 `<pr_number>/merge`입니다. |
| `github.ref_protected` | `boolean` | 워크플로 실행을 트리거한 참조에 브랜치 보호 또는 [규칙 세트](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/managing-rulesets-for-a-repository)가 구성되어 있으면 `true`입니다. |
| `github.ref_type` | `string` | 워크플로 실행을 트리거한 참조의 유형입니다. 유효한 값은 `branch` 또는 `tag`입니다. |
| `github.repository` | `string` | 소유자와 리포지토리 이름입니다. 예를 들면 `octocat/Hello-World`입니다. |
| `github.repository_id` | `string` | 리포지토리의 ID입니다. 예를 들면 `123456789`입니다. 이는 리포지토리 이름과 다릅니다. |
| `github.repository_owner` | `string` | 리포지토리 소유자의 사용자 이름입니다. 예를 들면 `octocat`입니다. |
| `github.repository_owner_id` | `string` | 리포지토리 소유자의 계정 ID입니다. 예를 들면 `1234567`입니다. 이는 소유자의 이름과 다릅니다. |
| `github.repositoryUrl` | `string` | 리포지토리의 Git URL입니다. 예를 들면 `git://github.com/octocat/hello-world.git`입니다. |
| `github.retention_days` | `string` | 워크플로 실행 로그와 아티팩트가 보관되는 일수입니다. |
| `github.run_id` | `string` | 리포지토리 내 각 워크플로 실행의 고유 번호입니다. 워크플로 실행을 다시 실행해도 이 번호는 변경되지 않습니다. |
| `github.run_number` | `string` | 리포지토리에서 특정 워크플로의 각 실행에 대한 고유 번호입니다. 이 번호는 워크플로의 첫 번째 실행에서 1로 시작하고 새로 실행할 때마다 증가합니다. 워크플로 실행을 다시 실행해도 이 번호는 변경되지 않습니다. |
| `github.run_attempt` | `string` | 리포지토리에서 특정 워크플로 실행의 각 시도에 대한 고유 번호입니다. 이 번호는 워크플로 실행의 첫 번째 시도에서 1로 시작하고 다시 실행할 때마다 증가합니다. |
| `github.secret_source` | `string` | 워크플로에서 사용되는 시크릿의 소스입니다. 가능한 값은 `None`, `Actions`, `Codespaces` 또는 `Dependabot`입니다. |
| `github.server_url` | `string` | GitHub 서버의 URL입니다. 예: `https://github.com`. |
| `github.sha` | `string` | 워크플로를 트리거한 커밋 SHA입니다. 이 커밋 SHA의 값은 워크플로를 트리거한 이벤트에 따라 달라집니다. 자세한 내용은 [워크플로를 트리거하는 이벤트](events-that-trigger-workflows.md)를 참고하세요. 예를 들면 `ffac537e6cbbf934b08745a378932722df287a53`입니다. |
| `github.token` | `string` | 리포지토리에 설치된 GitHub App을 대신해 인증하는 토큰입니다. 이는 `GITHUB_TOKEN` 시크릿과 기능적으로 동일합니다. 자세한 내용은 [워크플로에서 GITHUB_TOKEN으로 인증하기](../../tutorials/authenticate-with-github_token.md)를 참고하세요.  <br /> 참고: 이 컨텍스트 프로퍼티는 Actions 러너가 설정하며 작업의 실행 `steps` 내에서만 사용할 수 있습니다. 그러지 않으면 이 프로퍼티의 값은 `null`입니다. |
| `github.triggering_actor` | `string` | 워크플로 실행을 시작한 사용자의 사용자 이름입니다. 워크플로 실행이 다시 실행인 경우 이 값은 `github.actor`와 다를 수 있습니다. 다시 실행을 시작한 actor(`github.triggering_actor`)가 다른 권한을 갖고 있더라도 모든 워크플로 다시 실행은 `github.actor`의 권한을 사용합니다. |
| `github.workflow` | `string` | 워크플로의 이름입니다. 워크플로 파일에 `name`이 지정되지 않으면 이 프로퍼티의 값은 리포지토리에 있는 워크플로 파일의 전체 경로입니다. |
| `github.workflow_ref` | `string` | 워크플로의 참조 경로입니다. 예를 들면 `octocat/hello-world/.github/workflows/my-workflow.yml@refs/heads/my_branch`입니다. |
| `github.workflow_sha` | `string` | 워크플로 파일의 커밋 SHA입니다. |
| `github.workspace` | `string` | 단계에 대한 러너의 기본 작업 디렉터리이자 [`checkout`](https://github.com/actions/checkout) 액션을 사용할 때 리포지토리의 기본 위치입니다. |

### `github` 컨텍스트의 내용 예

다음 예제 컨텍스트는 `push` 이벤트로 트리거된 워크플로 실행의 것입니다. 이 예에서 `event` 개체는 [`push` 웹훅 페이로드](https://docs.github.com/en/webhooks/webhook-events-and-payloads#push)의 내용과 동일하므로 잘렸습니다.

!!! note "Note"

    이 컨텍스트는 예일 뿐입니다. 컨텍스트의 내용은 실행 중인 워크플로에 따라 달라집니다. 컨텍스트, 개체, 프로퍼티는 워크플로 실행 조건에 따라 크게 달라집니다.

```json
{
  "token": "***",
  "job": "dump_contexts_to_log",
  "ref": "refs/heads/my_branch",
  "sha": "c27d339ee6075c1f744c5d4b200f7901aad2c369",
  "repository": "octocat/hello-world",
  "repository_owner": "octocat",
  "repositoryUrl": "git://github.com/octocat/hello-world.git",
  "run_id": "1536140711",
  "run_number": "314",
  "retention_days": "90",
  "run_attempt": "1",
  "actor": "octocat",
  "workflow": "Context testing",
  "head_ref": "",
  "base_ref": "",
  "event_name": "push",
  "event": {
    ...
  },
  "server_url": "https://github.com",
  "api_url": "https://api.github.com",
  "graphql_url": "https://api.github.com/graphql",
  "ref_name": "my_branch",
  "ref_protected": false,
  "ref_type": "branch",
  "secret_source": "Actions",
  "workspace": "/home/runner/work/hello-world/hello-world",
  "action": "github_step",
  "event_path": "/home/runner/work/_temp/_github_workflow/event.json",
  "action_repository": "",
  "action_ref": "",
  "path": "/home/runner/work/_temp/_runner_file_commands/add_path_b037e7b5-1c88-48e2-bf78-eaaab5e02602",
  "env": "/home/runner/work/_temp/_runner_file_commands/set_env_b037e7b5-1c88-48e2-bf78-eaaab5e02602"
}
```

### `github` 컨텍스트의 사용 예

이 예제 워크플로는 `github.event_name` 컨텍스트를 사용해 워크플로 실행이 `pull_request` 이벤트로 트리거된 경우에만 작업을 실행합니다.

```yaml
name: Run CI
on: [push, pull_request]

jobs:
  normal_ci:
    runs-on: ubuntu-latest
    steps:
      - name: Run normal CI
        run: echo "Running normal CI"

  pull_request_ci:
    runs-on: ubuntu-latest
    if: ${{ github.event_name == 'pull_request' }}
    steps:
      - name: Run PR CI
        run: echo "Running PR only CI"
```

## `env` 컨텍스트

`env` 컨텍스트에는 워크플로, 작업 또는 단계에서 설정된 변수가 포함됩니다. 러너 프로세스에서 상속된 변수는 포함되지 않습니다. 워크플로에서 변수를 설정하는 방법에 대한 자세한 내용은 [GitHub Actions 워크플로 구문](workflow-syntax.md#env)을 참고하세요.

`env` 컨텍스트에 저장된 변수의 값을 검색해 워크플로 파일에서 사용할 수 있습니다. 워크플로 단계에서 `id` 및 `uses` 키를 제외한 모든 키에 `env` 컨텍스트를 사용할 수 있습니다. 단계 구문에 대한 자세한 내용은 [GitHub Actions 워크플로 구문](workflow-syntax.md#jobsjob_idsteps)을 참고하세요.

러너 내부에서 변수의 값을 사용하려면 러너 운영 체제에서 환경 변수를 읽는 일반적인 방법을 사용하세요.

| 프로퍼티 이름 | 유형 | 설명 |
|---------------|------|-------------|
| `env` | `object` | 이 컨텍스트는 작업의 각 단계마다 변경됩니다. 작업의 모든 단계에서 이 컨텍스트에 액세스할 수 있습니다. 이 개체에는 아래에 나열된 프로퍼티가 포함됩니다. |
| `env.<env_name>` | `string` | 특정 환경 변수의 값입니다. |

### `env` 컨텍스트의 내용 예

`env` 컨텍스트의 내용은 변수 이름과 값의 매핑입니다. 컨텍스트의 내용은 워크플로 실행에서 사용되는 위치에 따라 변경될 수 있습니다. 이 예에서 `env` 컨텍스트에는 두 개의 변수가 포함되어 있습니다.

```json
{
  "first_name": "Mona",
  "super_duper_var": "totally_awesome"
}
```

### `env` 컨텍스트의 사용 예

이 예제 워크플로는 워크플로, 작업, 단계 수준에서 `env` 컨텍스트에 변수가 설정되는 것을 보여 줍니다. 그런 다음 `${{ env.VARIABLE-NAME }}` 구문을 사용해 워크플로의 개별 단계 내에서 변수 값을 검색합니다.

같은 이름으로 둘 이상의 환경 변수가 정의되어 있으면 GitHub는 가장 구체적인 변수를 사용합니다. 예를 들어 단계에 정의된 환경 변수는 단계가 실행되는 동안 같은 이름의 작업 및 워크플로 환경 변수를 재정의합니다. 작업에 정의된 환경 변수는 작업이 실행되는 동안 같은 이름의 워크플로 변수를 재정의합니다.

```yaml
name: Hi Mascot
on: push
env:
  mascot: Mona
  super_duper_var: totally_awesome

jobs:
  windows_job:
    runs-on: windows-latest
    steps:
      - run: echo 'Hi ${{ env.mascot }}'  # Hi Mona
      - run: echo 'Hi ${{ env.mascot }}'  # Hi Octocat
        env:
          mascot: Octocat
  linux_job:
    runs-on: ubuntu-latest
    env:
      mascot: Tux
    steps:
      - run: echo 'Hi ${{ env.mascot }}'  # Hi Tux
```

## `vars` 컨텍스트

`vars` 컨텍스트에는 조직, 리포지토리, 환경 수준에서 설정된 사용자 지정 구성 변수가 포함됩니다. 여러 워크플로에서 사용할 구성 변수를 정의하는 방법에 대한 자세한 내용은 [변수에 정보 저장하기](../../how-tos/write-workflows/choose-what-workflows-do/use-variables.md#defining-configuration-variables-for-multiple-workflows)를 참고하세요.

### `vars` 컨텍스트의 내용 예

`vars` 컨텍스트의 내용은 구성 변수 이름과 값의 매핑입니다.

```json
{
  "mascot": "Mona"
}
```

### `vars` 컨텍스트의 사용 예

이 예제 워크플로는 리포지토리, 환경 또는 조직 수준에서 설정된 구성 변수를 `vars` 컨텍스트를 사용해 자동으로 사용할 수 있는 방법을 보여 줍니다.

!!! note "Note"

    환경 수준의 구성 변수는 러너가 해당 환경을 선언한 후 자동으로 사용할 수 있습니다.

구성 변수가 설정되지 않았으면 그 변수를 참조하는 컨텍스트의 반환 값은 빈 문자열입니다.

다음 예제는 워크플로 전체에서 `vars` 컨텍스트로 구성 변수를 사용하는 방법을 보여 줍니다. 다음 구성 변수들은 각각 리포지토리, 조직, 환경 수준에서 정의되어 있습니다.

```yaml
on:
  workflow_dispatch:
env:
  # Setting an environment variable with the value of a configuration variable
  env_var: ${{ vars.ENV_CONTEXT_VAR }}

jobs:
  display-variables:
    name: ${{ vars.JOB_NAME }}
    # You can use configuration variables with the `vars` context for dynamic jobs
    if: ${{ vars.USE_VARIABLES == 'true' }}
    runs-on: ${{ vars.RUNNER }}
    environment: ${{ vars.ENVIRONMENT_STAGE }}
    steps:
    - name: Use variables
      run: |
        echo "repository variable : $REPOSITORY_VAR"
        echo "organization variable : $ORGANIZATION_VAR"
        echo "overridden variable : $OVERRIDE_VAR"
        echo "variable from shell environment : $env_var"
      env:
        REPOSITORY_VAR: ${{ vars.REPOSITORY_VAR }}
        ORGANIZATION_VAR: ${{ vars.ORGANIZATION_VAR }}
        OVERRIDE_VAR: ${{ vars.OVERRIDE_VAR }}
        
    - name: ${{ vars.HELLO_WORLD_STEP }}
      if: ${{ vars.HELLO_WORLD_ENABLED == 'true' }}
      uses: actions/hello-world-javascript-action@main
      with:
        who-to-greet: ${{ vars.GREET_NAME }}
```

## `job` 컨텍스트

`job` 컨텍스트에는 현재 실행 중인 작업에 대한 정보가 포함됩니다.

| 프로퍼티 이름 | 유형 | 설명 |
|---------------|------|-------------|
| `job` | `object` | 이 컨텍스트는 워크플로 실행의 각 작업마다 변경됩니다. 작업의 모든 단계에서 이 컨텍스트에 액세스할 수 있습니다. 이 개체에는 아래에 나열된 모든 프로퍼티가 포함됩니다. |
|  |
| `job.check_run_id` | `number` | 현재 작업의 검사 실행 ID입니다. |
|  |
| `job.container` | `object` | 작업의 컨테이너에 대한 정보입니다. 컨테이너에 대한 자세한 내용은 [GitHub Actions 워크플로 구문](workflow-syntax.md#jobsjob_idcontainer)을 참고하세요. |
| `job.container.id` | `string` | 컨테이너의 ID입니다. |
| `job.container.network` | `string` | 컨테이너 네트워크의 ID입니다. 러너는 작업의 모든 컨테이너에서 사용하는 네트워크를 만듭니다. |
| `job.services` | `object` | 작업을 위해 만들어진 서비스 컨테이너입니다. 서비스 컨테이너에 대한 자세한 내용은 [GitHub Actions 워크플로 구문](workflow-syntax.md#jobsjob_idservices)을 참고하세요. |
| `job.services.<service_id>.id` | `string` | 서비스 컨테이너의 ID입니다. |
| `job.services.<service_id>.network` | `string` | 서비스 컨테이너 네트워크의 ID입니다. 러너는 작업의 모든 컨테이너에서 사용하는 네트워크를 만듭니다. |
| `job.services.<service_id>.ports` | `object` | 서비스 컨테이너의 노출된 포트입니다. |
| `job.status` | `string` | 작업의 현재 상태입니다. 가능한 값은 `success`, `failure` 또는 `cancelled`입니다. |
| `job.workflow_ref` | `string` | 현재 작업을 정의하는 워크플로 파일의 전체 참조입니다. 예를 들면 `octo-org/octo-repo/.github/workflows/deploy.yml@refs/heads/main`입니다. 워크플로 파일에 직접 정의된 작업의 경우 `github.workflow_ref`와 같습니다. [워크플로 재사용하기](../../how-tos/reuse-automations/reuse-workflows.md)에 정의된 작업의 경우 재사용 가능한 워크플로 파일을 참조합니다. (GitHub Enterprise Server에서는 사용할 수 없음) |
| `job.workflow_sha` | `string` | 현재 작업을 정의하는 워크플로 파일의 커밋 SHA입니다. (GitHub Enterprise Server에서는 사용할 수 없음) |
| `job.workflow_repository` | `string` | 현재 작업을 정의하는 워크플로 파일이 포함된 리포지토리의 `owner/repo`입니다. 예를 들면 `octo-org/octo-repo`입니다. (GitHub Enterprise Server에서는 사용할 수 없음) |
| `job.workflow_file_path` | `string` | 현재 작업을 정의하는 워크플로 파일의 파일 경로이며, 리포지토리 루트를 기준으로 합니다. 예를 들면 `.github/workflows/deploy.yml`입니다. (GitHub Enterprise Server에서는 사용할 수 없음) |

### `job` 컨텍스트의 내용 예

이 예제 `job` 컨텍스트는 매핑된 포트가 있는 PostgreSQL 서비스 컨테이너를 사용합니다. 작업에서 사용하는 컨테이너나 서비스 컨테이너가 없으면 `job` 컨텍스트에는 `status`만 포함됩니다. `check_run_id`와 워크플로 ID 프로퍼티(`workflow_ref`, `workflow_sha`, `workflow_repository`, `workflow_file_path`)는 GitHub Enterprise Server에서 사용할 수 없습니다.

```json
{
  "status": "success",
  "check_run_id": 51725241954,
  "workflow_ref": "octo-org/octo-repo/.github/workflows/deploy.yml@refs/heads/main",
  "workflow_sha": "abc123def456789abc123def456789abc123def4",
  "workflow_repository": "octo-org/octo-repo",
  "workflow_file_path": ".github/workflows/deploy.yml",
  "container": {
    "network": "github_network_53269bd575974817b43f4733536b200c"
  },
  "services": {
    "postgres": {
      "id": "60972d9aa486605e66b0dad4abb638dc3d9116f566579e418166eedb8abb9105",
      "ports": {
        "5432": "49153"
      },
      "network": "github_network_53269bd575974817b43f4733536b200c"
    }
  }
}
```

### `job` 컨텍스트의 사용 예

이 예제 워크플로는 PostgreSQL 서비스 컨테이너를 구성하고, 서비스 컨테이너의 포트 5432를 호스트에서 무작위로 선택된 사용 가능한 포트에 자동으로 매핑합니다. `job` 컨텍스트는 호스트에 할당된 포트의 번호에 액세스하는 데 사용됩니다.

```yaml
name: PostgreSQL Service Example
on: push
jobs:
  postgres-job:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres
        env:
          POSTGRES_PASSWORD: postgres
        options: --health-cmd pg_isready --health-interval 10s --health-timeout 5s --health-retries 5
        ports:
          # Maps TCP port 5432 in the service container to a randomly chosen available port on the host.
          - 5432

    steps:
      - run: pg_isready -h localhost -p ${{ job.services.postgres.ports[5432] }}
      - run: echo "Run tests against Postgres"
```

### `job` 컨텍스트 워크플로 ID의 사용 예

!!! note "Note"

    `job.workflow_*` 컨텍스트 프로퍼티는 GitHub Enterprise Server에서 사용할 수 없습니다.

이 재사용 가능한 워크플로 예는 `job.workflow_repository`와 `job.workflow_sha`를 사용해 호출자의 리포지토리가 아닌 자체 소스 코드를 체크아웃합니다. 이는 재사용 가능한 워크플로가 워크플로 정의와 같은 위치에 있는 파일에 액세스해야 할 때 유용합니다.

```yaml
# In a reusable workflow (e.g., octo-org/shared-workflows/.github/workflows/deploy.yml)
name: Reusable deploy workflow
on:
  workflow_call:

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
        with:
          repository: ${{ job.workflow_repository }}
          ref: ${{ job.workflow_sha }}

      - run: echo "Deploying from ${{ job.workflow_ref }}"
      - run: echo "Workflow file path is ${{ job.workflow_file_path }}"
```

## `jobs` 컨텍스트

`jobs` 컨텍스트는 재사용 가능한 워크플로에서만 사용할 수 있으며, 재사용 가능한 워크플로의 출력을 설정하는 데만 사용할 수 있습니다. 자세한 내용은 [워크플로 재사용하기](../../how-tos/reuse-automations/reuse-workflows.md#using-outputs-from-a-reusable-workflow)를 참고하세요.

| 프로퍼티 이름 | 유형 | 설명 |
|---------------|------|-------------|
| `jobs` | `object` | 재사용 가능한 워크플로에서만 사용할 수 있으며, 재사용 가능한 워크플로의 출력을 설정하는 데만 사용할 수 있습니다. 이 개체에는 아래에 나열된 모든 프로퍼티가 포함됩니다. |
| `jobs.<job_id>.result` | `string` | 재사용 가능한 워크플로에 있는 작업의 결과입니다. 가능한 값은 `success`, `failure`, `cancelled` 또는 `skipped`입니다. |
| `jobs.<job_id>.outputs` | `object` | 재사용 가능한 워크플로에 있는 작업의 출력 집합입니다. |
| `jobs.<job_id>.outputs.<output_name>` | `string` | 재사용 가능한 워크플로에 있는 작업의 특정 출력값입니다. |

### `jobs` 컨텍스트의 내용 예

이 예제 `jobs` 컨텍스트에는 재사용 가능한 워크플로 실행에서 나온 작업의 결과와 출력이 포함됩니다.

```json
{
  "example_job": {
    "result": "success",
    "outputs": {
      "output1": "hello",
      "output2": "world"
    }
  }
}
```

### `jobs` 컨텍스트의 사용 예

이 재사용 가능한 워크플로 예는 `jobs` 컨텍스트를 사용해 재사용 가능한 워크플로의 출력을 설정합니다. 출력이 단계에서 작업으로, 그다음 `workflow_call` 트리거로 올라가는 방식에 주목하세요. 자세한 내용은 [워크플로 재사용하기](../../how-tos/reuse-automations/reuse-workflows.md#using-outputs-from-a-reusable-workflow)를 참고하세요.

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

## `steps` 컨텍스트

`steps` 컨텍스트에는 현재 작업에서 [`id`](workflow-syntax.md#jobsjob_idstepsid)가 지정되어 있고 이미 실행된 단계에 대한 정보가 포함됩니다.

| 프로퍼티 이름 | 유형 | 설명 |
|---------------|------|-------------|
| `steps` | `object` | 이 컨텍스트는 작업의 각 단계마다 변경됩니다. 작업의 모든 단계에서 이 컨텍스트에 액세스할 수 있습니다. 이 개체에는 아래에 나열된 모든 프로퍼티가 포함됩니다. |
| `steps.<step_id>.outputs` | `object` | 단계에 정의된 출력의 집합입니다. 자세한 내용은 [메타데이터 구문 레퍼런스](metadata-syntax.md#outputs-for-docker-container-and-javascript-actions)를 참고하세요. |
| `steps.<step_id>.conclusion` | `string` | [`continue-on-error`](workflow-syntax.md#jobsjob_idstepscontinue-on-error)가 적용된 후 완료된 단계의 결과입니다. 가능한 값은 `success`, `failure`, `cancelled` 또는 `skipped`입니다. `continue-on-error` 단계가 실패하면 `outcome`은 `failure`이지만 최종 `conclusion`은 `success`입니다. |
| `steps.<step_id>.outcome` | `string` | [`continue-on-error`](workflow-syntax.md#jobsjob_idstepscontinue-on-error)가 적용되기 전 완료된 단계의 결과입니다. 가능한 값은 `success`, `failure`, `cancelled` 또는 `skipped`입니다. `continue-on-error` 단계가 실패하면 `outcome`은 `failure`이지만 최종 `conclusion`은 `success`입니다. |
| `steps.<step_id>.outputs.<output_name>` | `string` | 특정 출력의 값입니다. |

### `steps` 컨텍스트의 내용 예

이 예제 `steps` 컨텍스트는 [`id`](workflow-syntax.md#jobsjob_idstepsid)가 지정된 이전 단계 두 개를 보여 줍니다. 첫 번째 단계의 `id`는 `checkout`이고 두 번째는 `generate_number`입니다. `generate_number` 단계에는 `random_number`라는 출력이 있습니다.

```json
{
  "checkout": {
    "outputs": {},
    "outcome": "success",
    "conclusion": "success"
  },
  "generate_number": {
    "outputs": {
      "random_number": "1"
    },
    "outcome": "success",
    "conclusion": "success"
  }
}
```

### `steps` 컨텍스트의 사용 예

이 예제 워크플로는 한 단계에서 난수를 출력으로 생성하고, 이후 단계에서 `steps` 컨텍스트를 사용해 해당 출력의 값을 읽습니다.

```yaml
name: Generate random failure
on: push
jobs:
  randomly-failing-job:
    runs-on: ubuntu-latest
    steps:
      - name: Generate 0 or 1
        id: generate_number
        run: echo "random_number=$(($RANDOM % 2))" >> $GITHUB_OUTPUT
      - name: Pass or fail
        run: |
          if [[ ${{ steps.generate_number.outputs.random_number }} == 0 ]]; then exit 0; else exit 1; fi
```

## `runner` 컨텍스트

`runner` 컨텍스트에는 현재 작업을 실행 중인 러너에 대한 정보가 포함됩니다.

| 프로퍼티 이름 | 유형 | 설명 |
|---------------|------|-------------|
| `runner` | `object` | 이 컨텍스트는 워크플로 실행의 각 작업마다 변경됩니다. 이 개체에는 아래에 나열된 모든 프로퍼티가 포함됩니다. |
| `runner.name` | `string` | 작업을 실행하는 러너의 이름입니다. 리포지토리 수준과 조직 수준의 러너가 같은 이름을 사용할 수 있으므로 이 이름은 워크플로 실행에서 고유하지 않을 수 있습니다. |
| `runner.os` | `string` | 작업을 실행하는 러너의 운영 체제입니다. 가능한 값은 `Linux`, `Windows` 또는 `macOS`입니다. |
| `runner.arch` | `string` | 작업을 실행하는 러너의 아키텍처입니다. 가능한 값은 `X86`, `X64`, `ARM` 또는 `ARM64`입니다. |
| `runner.temp` | `string` | 러너의 임시 디렉터리 경로입니다. 이 디렉터리는 각 작업의 시작과 끝에 비워집니다. 러너의 사용자 계정에 삭제 권한이 없으면 파일이 제거되지 않습니다. |
| `runner.tool_cache` | `string` | GitHub 호스팅 러너에 미리 설치된 도구가 포함된 디렉터리의 경로입니다. 자세한 내용은 [GitHub 호스팅 러너](../../concepts/runners/github-hosted-runners.md#preinstalled-software-for-github-owned-images)를 참고하세요. |
| `runner.debug` | `string` | [디버그 로깅](../../how-tos/monitor-workflows/enable-debug-logging.md)이 활성화된 경우에만 설정되며 값은 항상 `1`입니다. 자체 작업 단계에서 추가 디버깅이나 상세 로깅을 활성화하는 지표로 유용할 수 있습니다. |
| `runner.environment` | `string` | 작업을 실행하는 러너의 환경입니다. 가능한 값은 GitHub에서 제공하는 GitHub 호스팅 러너의 경우 `github-hosted`, 리포지토리 소유자가 구성한 자체 호스팅 러너의 경우 `self-hosted`입니다. |

### `runner` 컨텍스트의 내용 예

다음 예제 컨텍스트는 Linux GitHub 호스팅 러너의 것입니다.

```json
{
  "os": "Linux",
  "arch": "X64",
  "name": "GitHub Actions 2",
  "tool_cache": "/opt/hostedtoolcache",
  "temp": "/home/runner/work/_temp"
}
```

### `runner` 컨텍스트의 사용 예

이 예제 워크플로는 `runner` 컨텍스트를 사용해 로그를 쓸 임시 디렉터리의 경로를 설정하고, 워크플로가 실패하면 해당 로그를 아티팩트로 업로드합니다.

```yaml
name: Build
on: push

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - name: Build with logs
        run: |
          mkdir ${{ runner.temp }}/build_logs
          echo "Logs from building" > ${{ runner.temp }}/build_logs/build.logs
          exit 1
      - name: Upload logs on fail
        if: ${{ failure() }}
        uses: actions/upload-artifact@v4
        with:
          name: Build failure logs
          path: ${{ runner.temp }}/build_logs
```

## `secrets` 컨텍스트

`secrets` 컨텍스트에는 워크플로 실행에서 사용할 수 있는 시크릿의 이름과 값이 포함됩니다. 보안상의 이유로 복합 액션에서는 `secrets` 컨텍스트를 사용할 수 없습니다. 복합 액션에 시크릿을 전달하려면 명시적으로 입력으로 전달해야 합니다. 시크릿에 대한 자세한 내용은 [GitHub Actions에서 시크릿 사용하기](../../how-tos/write-workflows/choose-what-workflows-do/use-secrets.md)를 참고하세요.

`GITHUB_TOKEN`은 모든 워크플로 실행에 대해 자동으로 만들어지는 시크릿이며 항상 `secrets` 컨텍스트에 포함됩니다. 자세한 내용은 [워크플로에서 GITHUB_TOKEN으로 인증하기](../../tutorials/authenticate-with-github_token.md)를 참고하세요.

!!! warning "Warning"

    워크플로 작업에서 시크릿을 사용하면 GitHub는 로그에 출력된 시크릿을 자동으로 수정합니다. 의도적으로 시크릿을 로그에 출력하지 않아야 합니다.

| 프로퍼티 이름 | 유형 | 설명 |
|---------------|------|-------------|
| `secrets` | `object` | 이 컨텍스트는 워크플로 실행의 각 작업에서 동일합니다. 작업의 모든 단계에서 이 컨텍스트에 액세스할 수 있습니다. 이 개체에는 아래에 나열된 모든 프로퍼티가 포함됩니다. |
| `secrets.GITHUB_TOKEN` | `string` | 각 워크플로 실행에 대해 자동으로 만들어지는 토큰입니다. 자세한 내용은 [워크플로에서 GITHUB_TOKEN으로 인증하기](../../tutorials/authenticate-with-github_token.md)를 참고하세요. |
| `secrets.<secret_name>` | `string` | 특정 시크릿의 값입니다. |

### `secrets` 컨텍스트의 내용 예

다음 `secrets` 컨텍스트의 내용 예는 자동 `GITHUB_TOKEN`과 워크플로 실행에서 사용할 수 있는 다른 시크릿 두 개를 보여 줍니다.

```json
{
  "github_token": "***",
  "NPM_TOKEN": "***",
  "SUPERSECRET": "***"
}
```

### `secrets` 컨텍스트의 사용 예

이 예제 워크플로는 `GH_TOKEN` 입력 매개변수의 값으로 `GITHUB_TOKEN`이 필요한 [GitHub CLI](../../how-tos/write-workflows/choose-what-workflows-do/use-github-cli.md)를 사용합니다.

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

## `strategy` 컨텍스트

매트릭스가 있는 워크플로의 경우 `strategy` 컨텍스트에는 현재 작업의 매트릭스 실행 전략에 대한 정보가 포함됩니다.

| 프로퍼티 이름 | 유형 | 설명 |
|---------------|------|-------------|
| `strategy` | `object` | 이 컨텍스트는 워크플로 실행의 각 작업마다 변경됩니다. 워크플로의 모든 작업이나 단계에서 이 컨텍스트에 액세스할 수 있습니다. 이 개체에는 아래에 나열된 모든 프로퍼티가 포함됩니다. |
| `strategy.fail-fast` | `boolean` | `true`로 평가되면 매트릭스의 작업 중 하나라도 실패할 때 진행 중인 모든 작업이 취소됩니다. 자세한 내용은 [GitHub Actions 워크플로 구문](workflow-syntax.md#jobsjob_idstrategyfail-fast)을 참고하세요. |
| `strategy.job-index` | `number` | 매트릭스에서 현재 작업의 인덱스입니다. **참고:** 이 숫자는 0부터 시작하는 숫자입니다. 매트릭스에서 첫 번째 작업의 인덱스는 `0`입니다. |
| `strategy.job-total` | `number` | 매트릭스의 총 작업 수입니다. **참고:** 이 숫자는 0부터 시작하는 숫자가 **아닙니다**. 예를 들어 작업이 네 개 있는 매트릭스의 경우 `job-total`의 값은 `4`입니다. |
| `strategy.max-parallel` | `number` | `matrix` 작업 전략을 사용할 때 동시에 실행할 수 있는 최대 작업 수입니다. 자세한 내용은 [GitHub Actions 워크플로 구문](workflow-syntax.md#jobsjob_idstrategymax-parallel)을 참고하세요. |

### `strategy` 컨텍스트의 내용 예

다음 `strategy` 컨텍스트의 내용 예는 작업이 네 개 있는 매트릭스의 것이며 마지막 작업에서 가져왔습니다. 0부터 시작하는 `job-index` 숫자와 0부터 시작하지 않는 `job-total`의 차이에 주목하세요.

```json
{
  "fail-fast": true,
  "job-index": 3,
  "job-total": 4,
  "max-parallel": 4
}
```

### `strategy` 컨텍스트의 사용 예

이 예제 워크플로는 `strategy.job-index` 프로퍼티를 사용해 매트릭스의 각 작업에 대한 로그 파일의 고유한 이름을 설정합니다.

```yaml
name: Test strategy
on: push

jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        test-group: [1, 2]
        node: [14, 16]
    steps:
      - run: echo "Mock test logs" > test-job-${{ strategy.job-index }}.txt
      - name: Upload logs
        uses: actions/upload-artifact@v4
        with:
          name: Build log for job ${{ strategy.job-index }}
          path: test-job-${{ strategy.job-index }}.txt
```

## `matrix` 컨텍스트

매트릭스가 있는 워크플로의 경우 `matrix` 컨텍스트에는 워크플로 파일에 정의되어 현재 작업에 적용되는 매트릭스 프로퍼티가 포함됩니다. 예를 들어 `os`와 `node` 키로 매트릭스를 구성하면 `matrix` 컨텍스트 개체에는 현재 작업에 사용되는 값과 함께 `os`와 `node` 프로퍼티가 포함됩니다.

`matrix` 컨텍스트에는 표준 프로퍼티가 없으며 워크플로 파일에 정의된 프로퍼티만 있습니다.

| 프로퍼티 이름 | 유형 | 설명 |
|---------------|------|-------------|
| `matrix` | `object` | 이 컨텍스트는 매트릭스의 작업에서만 사용할 수 있으며 워크플로 실행의 각 작업마다 변경됩니다. 워크플로의 모든 작업이나 단계에서 이 컨텍스트에 액세스할 수 있습니다. 이 개체에는 아래에 나열된 프로퍼티가 포함됩니다. |
| `matrix.<property_name>` | `string` | 매트릭스 프로퍼티의 값입니다. |

!!! note "Note"

    변수 이름은 대소문자를 구분하지 않습니다. 예를 들어 `OS`와 `os`는 같은 변수로 취급됩니다.

### `matrix` 컨텍스트의 내용 예

다음 `matrix` 컨텍스트의 내용 예는 워크플로에 `os`와 `node` 매트릭스 프로퍼티가 정의된 매트릭스의 작업에서 가져온 것입니다. 이 작업은 `ubuntu-latest` OS와 Node.js 버전 `16`의 매트릭스 조합을 실행합니다.

```json
{
  "os": "ubuntu-latest",
  "node": 16
}
```

### `matrix` 컨텍스트의 사용 예

이 예제 워크플로는 `os`와 `node` 키가 있는 매트릭스를 만듭니다. `matrix.os` 프로퍼티를 사용해 각 작업의 러너 유형을 설정하고, `matrix.node` 프로퍼티를 사용해 각 작업의 Node.js 버전을 설정합니다.

```yaml
name: Test matrix
on: push

jobs:
  build:
    runs-on: ${{ matrix.os }}
    strategy:
      matrix:
        os: [ubuntu-latest, windows-latest]
        node: [14, 16]
    steps:
      - uses: actions/setup-node@v7
        with:
          node-version: ${{ matrix.node }}
      - name: Output node version
        run: node --version
```

## `needs` 컨텍스트

`needs` 컨텍스트에는 현재 작업의 직접 종속성으로 정의된 모든 작업의 출력이 포함됩니다. 암시적으로 종속된 작업(예: 종속 작업의 종속 작업)은 포함되지 않습니다. 작업 종속성 정의에 대한 자세한 내용은 [GitHub Actions 워크플로 구문](workflow-syntax.md#jobsjob_idneeds)을 참고하세요.

| 프로퍼티 이름 | 유형 | 설명 |
|---------------|------|-------------|
| `needs` | `object` | 이 컨텍스트는 종속 작업이 있는 워크플로 실행에서만 채워지며 워크플로 실행의 각 작업마다 변경됩니다. 워크플로의 모든 작업이나 단계에서 이 컨텍스트에 액세스할 수 있습니다. 이 개체에는 아래에 나열된 모든 프로퍼티가 포함됩니다. |
| `needs.<job_id>` | `object` | 현재 작업이 종속된 단일 작업입니다. |
| `needs.<job_id>.outputs` | `object` | 현재 작업이 종속된 작업의 출력 집합입니다. |
| `needs.<job_id>.outputs.<output name>` | `string` | 현재 작업이 종속된 작업의 특정 출력값입니다. |
| `needs.<job_id>.result` | `string` | 현재 작업이 종속된 작업의 결과입니다. 가능한 값은 `success`, `failure`, `cancelled` 또는 `skipped`입니다. |

### `needs` 컨텍스트의 내용 예

다음 `needs` 컨텍스트의 내용 예는 현재 작업이 종속된 두 작업에 대한 정보를 보여 줍니다.

```json
{
  "build": {
    "result": "success",
    "outputs": {
      "build_id": "123456"
    }
  },
  "deploy": {
    "result": "failure",
    "outputs": {}
  }
}
```

### `needs` 컨텍스트의 사용 예

이 예제 워크플로에는 세 개의 작업이 있습니다. 빌드를 수행하는 `build` 작업, `build` 작업이 필요한 `deploy` 작업, `build`와 `deploy` 작업이 모두 필요하고 워크플로에 실패가 있는 경우에만 실행되는 `debug` 작업입니다. `deploy` 작업은 `needs` 컨텍스트를 사용해 `build` 작업의 출력에도 액세스합니다.

```yaml
name: Build and deploy
on: push

jobs:
  build:
    runs-on: ubuntu-latest
    outputs:
      build_id: ${{ steps.build_step.outputs.build_id }}
    steps:
      - name: Build
        id: build_step
        run: echo "build_id=$RANDOM" >> $GITHUB_OUTPUT
  deploy:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - run: echo "Deploying build ${{ needs.build.outputs.build_id }}"
  debug:
    needs: [build, deploy]
    runs-on: ubuntu-latest
    if: ${{ failure() }}
    steps:
      - run: echo "Failed to build and deploy"
```

## `inputs` 컨텍스트

`inputs` 컨텍스트에는 액션, 재사용 가능한 워크플로 또는 수동으로 트리거된 워크플로에 전달된 입력 프로퍼티가 포함됩니다. 재사용 가능한 워크플로의 경우 입력 이름과 유형은 재사용 가능한 워크플로의 [`workflow_call` 이벤트 구성](events-that-trigger-workflows.md)에 정의되며, 입력값은 재사용 가능한 워크플로를 호출하는 외부 워크플로의 [`jobs.<job_id>.with`](workflow-syntax.md#jobsjob_idwith)에서 전달됩니다. 수동으로 트리거된 워크플로의 경우 입력은 워크플로의 [`workflow_dispatch` 이벤트 구성](events-that-trigger-workflows.md#workflow_dispatch)에 정의됩니다.

`inputs` 컨텍스트의 프로퍼티는 워크플로 파일에 정의됩니다. 이러한 프로퍼티는 [재사용 가능한 워크플로](../../how-tos/reuse-automations/reuse-workflows.md) 또는 [`workflow_dispatch` 이벤트](events-that-trigger-workflows.md#workflow_dispatch)로 트리거된 워크플로에서만 사용할 수 있습니다.

| 프로퍼티 이름 | 유형 | 설명 |
|---------------|------|-------------|
| `inputs` | `object` | 이 컨텍스트는 [재사용 가능한 워크플로](../../how-tos/reuse-automations/reuse-workflows.md) 또는 [`workflow_dispatch` 이벤트](events-that-trigger-workflows.md#workflow_dispatch)로 트리거된 워크플로에서만 사용할 수 있습니다. 워크플로의 모든 작업이나 단계에서 이 컨텍스트에 액세스할 수 있습니다. 이 개체에는 아래에 나열된 프로퍼티가 포함됩니다. |
| `inputs.<name>` | `string` 또는 `number` 또는 `boolean` | 호출자 워크플로에서 전달되거나 워크플로를 수동으로 트리거할 때 제공된 각 입력값입니다. `workflow_call`의 경우 값은 문자열, 숫자 또는 불리언일 수 있습니다. `workflow_dispatch`의 경우 값은 문자열 또는 불리언입니다. `workflow_dispatch`에 대해 `number`로 선언된 입력은 이 컨텍스트에서 문자열입니다. |

### `inputs` 컨텍스트의 내용 예

다음 `inputs` 컨텍스트의 내용 예는 `build_id`, `deploy_target`, `perform_deploy` 입력을 정의한 재사용 가능한 워크플로의 것입니다.

```json
{
  "build_id": 123456768,
  "deploy_target": "deployment_sys_1a",
  "perform_deploy": true
}
```

### 재사용 가능한 워크플로에서 `inputs` 컨텍스트의 사용 예

이 재사용 가능한 워크플로 예는 `inputs` 컨텍스트를 사용해 호출자 워크플로에서 재사용 가능한 워크플로로 전달된 `build_id`, `deploy_target`, `perform_deploy` 입력의 값을 가져옵니다.

```yaml
name: Reusable deploy workflow
on:
  workflow_call:
    inputs:
      build_id:
        required: true
        type: number
      deploy_target:
        required: true
        type: string
      perform_deploy:
        required: true
        type: boolean

jobs:
  deploy:
    runs-on: ubuntu-latest
    if: ${{ inputs.perform_deploy }}
    steps:
      - name: Deploy build to target
        run: echo "Deploying build:${{ inputs.build_id }} to target:${{ inputs.deploy_target }}"
```

### 수동으로 트리거된 워크플로에서 `inputs` 컨텍스트의 사용 예

`workflow_dispatch` 이벤트로 트리거된 이 예제 워크플로는 `inputs` 컨텍스트를 사용해 워크플로에 전달된 `build_id`, `deploy_target`, `perform_deploy` 입력의 값을 가져옵니다.

```yaml
on:
  workflow_dispatch:
    inputs:
      build_id:
        required: true
        type: string
      deploy_target:
        required: true
        type: string
      perform_deploy:
        required: true
        type: boolean

jobs:
  deploy:
    runs-on: ubuntu-latest
    if: ${{ inputs.perform_deploy }}
    steps:
      - name: Deploy build to target
        run: echo "Deploying build:${{ inputs.build_id }} to target:${{ inputs.deploy_target }}"
```

## 더 읽을거리

- [컨텍스트](../../concepts/workflows-and-actions/contexts.md)
