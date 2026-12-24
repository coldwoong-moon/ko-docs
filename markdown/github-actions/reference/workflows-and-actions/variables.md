<!-- 원문: https://docs.github.com/en/actions/reference/workflows-and-actions/variables | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 변수 레퍼런스

GitHub Actions 워크플로에서 지원되는 변수, 명명 규칙, 제한, 컨텍스트에 대한 정보를 찾아보세요.

이 문서에는 환경 변수, 구성 변수, GitHub에서 제공하는 기본 변수를 포함해 GitHub Actions 워크플로에서 사용할 수 있는 지원되는 변수가 나열되어 있습니다. 워크플로를 구성할 때 이 레퍼런스를 사용해 변수 이름, 명명 규칙, 제한, 지원되는 컨텍스트를 찾아보세요.

변수에 대한 자세한 내용은 [변수](../../concepts/workflows-and-actions/variables.md)를 참고하세요.

## 기본 환경 변수

GitHub가 설정하는 기본 환경 변수는 워크플로의 모든 단계에서 사용할 수 있습니다.

기본 환경 변수는 워크플로에서 정의되지 않고 GitHub가 설정하므로 `env` 컨텍스트를 통해 액세스할 수 없습니다. 그러나 대부분의 기본 변수에는 이름이 비슷한 해당 컨텍스트 프로퍼티가 있습니다. 예를 들어 `GITHUB_REF` 변수의 값은 워크플로 처리 중에 `${{ github.ref }}` 컨텍스트 프로퍼티를 사용해 읽을 수 있습니다.

`GITHUB_*` 및 `RUNNER_*`라는 기본 환경 변수의 값은 덮어쓸 수 없습니다. 현재는 `CI` 변수의 값을 덮어쓸 수 있습니다. 그러나 이것이 항상 가능하다고 보장되지는 않습니다. 환경 변수 설정에 대한 자세한 내용은 [변수에 정보 저장하기](../../how-tos/write-workflows/choose-what-workflows-do/use-variables.md#defining-environment-variables-for-a-single-workflow)와 [GitHub Actions 워크플로 명령](workflow-commands.md#setting-an-environment-variable)을 참고하세요.

액션은 하드코딩된 파일 경로 대신 변수를 사용해 파일 시스템에 액세스할 것을 강력히 권장합니다. GitHub는 모든 러너 환경에서 액션이 사용할 변수를 설정합니다.

| 변수 | 설명 |
| ---------|------------ |
| `CI` | 항상 `true`로 설정됩니다. 이 변수를 사용해 테스트가 로컬에서 실행되는지 GitHub Actions에서 실행되는지 구분할 수 있습니다. |
| `GITHUB_ACTION` | 현재 실행 중인 액션의 이름 또는 단계의 [`id`](workflow-syntax.md#jobsjob_idstepsid)입니다. 예를 들어 액션의 경우 `__repo-owner_name-of-action-repo`입니다.<br><br>GitHub는 특수 문자를 제거하고, 현재 단계가 `id` 없이 스크립트를 실행하면 이름 `__run`을 사용합니다. 같은 작업에서 같은 스크립트나 액션을 두 번 이상 사용하면 이름에 밑줄 뒤에 시퀀스 번호가 붙은 접미사가 포함됩니다. 예를 들어 처음 실행하는 스크립트의 이름은 `__run`이고 두 번째 스크립트의 이름은 `__run_2`입니다. 마찬가지로 `actions/checkout`의 두 번째 호출은 `actionscheckout2`입니다. |
| `GITHUB_ACTION_PATH` | 액션이 있는 경로입니다. 이 프로퍼티는 복합 액션에서만 지원됩니다. 이 경로를 사용해 액션이 있는 디렉터리로 변경하고 같은 리포지토리의 다른 파일에 액세스할 수 있습니다. 예를 들면 `/home/runner/work/_actions/repo-owner/name-of-action-repo/v1`입니다. |
| `GITHUB_ACTION_REPOSITORY` | 액션을 실행하는 단계의 경우 액션의 소유자와 리포지토리 이름입니다. 예를 들면 `actions/checkout`입니다. |
| `GITHUB_ACTIONS` | GitHub Actions가 워크플로를 실행할 때 항상 `true`로 설정됩니다. 이 변수를 사용해 테스트가 로컬에서 실행되는지 GitHub Actions에서 실행되는지 구분할 수 있습니다. |
| `GITHUB_ACTOR` | 워크플로를 시작한 사람 또는 앱의 이름입니다. 예를 들면 `octocat`입니다. |
| `GITHUB_ACTOR_ID` | 초기 워크플로 실행을 트리거한 사람 또는 앱의 계정 ID입니다. 예를 들면 `1234567`입니다. 이는 actor 사용자 이름과 다릅니다. |
| `GITHUB_API_URL` | API URL을 반환합니다. 예: `https://api.github.com`. |
|  |
| `GITHUB_ARTIFACTS` | 현재 단계의 워크플로 아티팩트를 선언하는 파일의 러너상 경로입니다. 파일이나 OCI 다이제스트 참조를 워크플로 아티팩트로 식별하려면 한 줄에 하나씩 선언을 쓰세요. 자세한 내용은 [GitHub Actions 워크플로 명령](workflow-commands.md#declaring-workflow-artifacts)을 참고하세요. |
| `GITHUB_ARTIFACTS_LIST` | 현재 작업의 집계된 워크플로 아티팩트 메타데이터를 JSON 개체로 포함하는 읽기 전용 파일의 러너상 경로입니다. 자세한 내용은 [GitHub Actions 워크플로 명령](workflow-commands.md#reading-workflow-artifacts)을 참고하세요. |
|  |
| `GITHUB_BASE_REF` | 워크플로 실행에서 풀 리퀘스트의 베이스 참조 또는 대상 브랜치의 이름입니다. 워크플로 실행을 트리거하는 이벤트가 `pull_request` 또는 `pull_request_target`인 경우에만 설정됩니다. 예를 들면 `main`입니다. |
| `GITHUB_ENV` | 워크플로 명령에서 변수를 설정하는 파일의 러너상 경로입니다. 이 파일의 경로는 현재 단계에 고유하며 작업의 각 단계마다 변경됩니다. 예를 들면 `/home/runner/work/_temp/_runner_file_commands/set_env_87406d6e-4979-4d42-98e1-3dab1f48b13a`입니다. 자세한 내용은 [GitHub Actions 워크플로 명령](workflow-commands.md#setting-an-environment-variable)을 참고하세요. |
| `GITHUB_EVENT_NAME` | 워크플로를 트리거한 이벤트의 이름입니다. 예를 들면 `workflow_dispatch`입니다. |
| `GITHUB_EVENT_PATH` | 전체 이벤트 웹훅 페이로드가 포함된 러너의 파일 경로입니다. 예를 들면 `/github/workflow/event.json`입니다. |
| `GITHUB_GRAPHQL_URL` | GraphQL API URL을 반환합니다. 예: `https://api.github.com/graphql`. |
| `GITHUB_HEAD_REF` | 워크플로 실행에서 풀 리퀘스트의 헤드 참조 또는 소스 브랜치입니다. 이 프로퍼티는 워크플로 실행을 트리거하는 이벤트가 `pull_request` 또는 `pull_request_target`인 경우에만 설정됩니다. 예를 들면 `feature-branch-1`입니다. |
| `GITHUB_JOB` | 현재 작업의 [job_id](workflow-syntax.md#jobsjob_id)입니다. 예를 들면 `greeting_job`입니다. |
| `GITHUB_OUTPUT` | 워크플로 명령에서 현재 단계의 출력을 설정하는 파일의 러너상 경로입니다. 이 파일의 경로는 현재 단계에 고유하며 작업의 각 단계마다 변경됩니다. 예를 들면 `/home/runner/work/_temp/_runner_file_commands/set_output_a50ef383-b063-46d9-9157-57953fc9f3f0`입니다. 자세한 내용은 [GitHub Actions 워크플로 명령](workflow-commands.md#setting-an-output-parameter)을 참고하세요. |
| `GITHUB_PATH` | 워크플로 명령에서 시스템 `PATH` 변수를 설정하는 파일의 러너상 경로입니다. 이 파일의 경로는 현재 단계에 고유하며 작업의 각 단계마다 변경됩니다. 예를 들면 `/home/runner/work/_temp/_runner_file_commands/add_path_899b9445-ad4a-400c-aa89-249f18632cf5`입니다. 자세한 내용은 [GitHub Actions 워크플로 명령](workflow-commands.md#adding-a-system-path)을 참고하세요. |
| `GITHUB_REF` | 워크플로 실행을 트리거한 브랜치 또는 태그의 완전한 형식의 참조입니다. `push`로 트리거된 워크플로의 경우 푸시된 브랜치 또는 태그 참조입니다. `pull_request`로 트리거되었고 병합되지 않은 워크플로의 경우 풀 리퀘스트 병합 브랜치입니다. 풀 리퀘스트가 병합된 경우 병합된 브랜치입니다. `release`로 트리거된 워크플로의 경우 생성된 릴리스 태그입니다. 다른 트리거의 경우 워크플로 실행을 트리거한 브랜치 또는 태그 참조입니다. 이벤트 유형에 브랜치 또는 태그를 사용할 수 있는 경우에만 설정됩니다. 제공되는 참조는 완전한 형식입니다. 즉, 브랜치의 형식은 `refs/heads/<branch_name>`입니다. `pull_request_target`을 제외하고 병합되지 않은 풀 리퀘스트 이벤트의 경우 `refs/pull/<pr_number>/merge`입니다. `pull_request_target` 이벤트는 베이스 브랜치의 `ref`를 갖습니다. 태그의 경우 `refs/tags/<tag_name>`입니다. 예를 들면 `refs/heads/feature-branch-1`입니다. 풀 리퀘스트 병합 브랜치에 대한 자세한 내용은 [풀 리퀘스트](https://docs.github.com/en/pull-requests/reference/pull-requests#pull-request-refs-and-merge-branches)를 참고하세요. |
| `GITHUB_REF_NAME` | 워크플로 실행을 트리거한 브랜치 또는 태그의 짧은 참조 이름입니다. 이 값은 GitHub에 표시되는 브랜치 또는 태그 이름과 일치합니다. 예를 들면 `feature-branch-1`입니다.<br><br>병합되지 않은 풀 리퀘스트의 경우 형식은 `<pr_number>/merge`입니다. |
| `GITHUB_REF_PROTECTED` | 워크플로 실행을 트리거한 참조에 브랜치 보호 또는 [규칙 세트](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/managing-rulesets-for-a-repository)가 구성되어 있으면 `true`입니다. |
| `GITHUB_REF_TYPE` | 워크플로 실행을 트리거한 참조의 유형입니다. 유효한 값은 `branch` 또는 `tag`입니다. |
| `GITHUB_REPOSITORY` | 소유자와 리포지토리 이름입니다. 예를 들면 `octocat/Hello-World`입니다. |
| `GITHUB_REPOSITORY_ID` | 리포지토리의 ID입니다. 예를 들면 `123456789`입니다. 이는 리포지토리 이름과 다릅니다. |
| `GITHUB_REPOSITORY_OWNER` | 리포지토리 소유자의 이름입니다. 예를 들면 `octocat`입니다. |
| `GITHUB_REPOSITORY_OWNER_ID` | 리포지토리 소유자의 계정 ID입니다. 예를 들면 `1234567`입니다. 이는 소유자의 이름과 다릅니다. |
| `GITHUB_RETENTION_DAYS` | 워크플로 실행 로그와 아티팩트가 보관되는 일수입니다. 예를 들면 `90`입니다. |
| `GITHUB_RUN_ATTEMPT` | 리포지토리에서 특정 워크플로 실행의 각 시도에 대한 고유 번호입니다. 이 번호는 워크플로 실행의 첫 번째 시도에서 1로 시작하고 다시 실행할 때마다 증가합니다. 예를 들면 `3`입니다. |
| `GITHUB_RUN_ID` | 리포지토리 내 각 워크플로 실행의 고유 번호입니다. 워크플로 실행을 다시 실행해도 이 번호는 변경되지 않습니다. 예를 들면 `1658821493`입니다. |
| `GITHUB_RUN_NUMBER` | 리포지토리에서 특정 워크플로의 각 실행에 대한 고유 번호입니다. 이 번호는 워크플로의 첫 번째 실행에서 1로 시작하고 새로 실행할 때마다 증가합니다. 워크플로 실행을 다시 실행해도 이 번호는 변경되지 않습니다. 예를 들면 `3`입니다. |
| `GITHUB_SERVER_URL`| GitHub 서버의 URL입니다. 예: `https://github.com`. |
| `GITHUB_SHA` | 워크플로를 트리거한 커밋 SHA입니다. 이 커밋 SHA의 값은 워크플로를 트리거한 이벤트에 따라 달라집니다. 자세한 내용은 [워크플로를 트리거하는 이벤트](events-that-trigger-workflows.md)를 참고하세요. 예를 들면 `ffac537e6cbbf934b08745a378932722df287a53`입니다. |
| `GITHUB_STEP_SUMMARY` | 워크플로 명령의 작업 요약이 포함된 파일의 러너상 경로입니다. 이 파일의 경로는 현재 단계에 고유하며 작업의 각 단계마다 변경됩니다. 예를 들면 `/home/runner/_layout/_work/_temp/_runner_file_commands/step_summary_1cb22d7f-5663-41a8-9ffc-13472605c76c`입니다. 자세한 내용은 [GitHub Actions 워크플로 명령](workflow-commands.md#adding-a-job-summary)을 참고하세요. |
| `GITHUB_TRIGGERING_ACTOR` | 워크플로 실행을 시작한 사용자의 사용자 이름입니다. 워크플로 실행이 다시 실행인 경우 이 값은 `github.actor`와 다를 수 있습니다. 다시 실행을 시작한 actor(`github.triggering_actor`)가 다른 권한을 갖고 있더라도 모든 워크플로 다시 실행은 `github.actor`의 권한을 사용합니다. |
| `GITHUB_WORKFLOW` | 워크플로의 이름입니다. 예를 들면 `My test workflow`입니다. 워크플로 파일에 `name`이 지정되지 않으면 이 변수의 값은 리포지토리에 있는 워크플로 파일의 전체 경로입니다. |
| `GITHUB_WORKFLOW_REF` | 워크플로의 참조 경로입니다. 예를 들면 `octocat/hello-world/.github/workflows/my-workflow.yml@refs/heads/my_branch`입니다. |
| `GITHUB_WORKFLOW_SHA` | 워크플로 파일의 커밋 SHA입니다. |
| `GITHUB_WORKSPACE` | 단계에 대한 러너의 기본 작업 디렉터리이자 [`checkout`](https://github.com/actions/checkout) 액션을 사용할 때 리포지토리의 기본 위치입니다. 예를 들면 `/home/runner/work/my-repo-name/my-repo-name`입니다. |
| `RUNNER_ARCH` | 작업을 실행하는 러너의 아키텍처입니다. 가능한 값은 `X86`, `X64`, `ARM` 또는 `ARM64`입니다. |
| `RUNNER_DEBUG` | [디버그 로깅](../../how-tos/monitor-workflows/enable-debug-logging.md)이 활성화된 경우에만 설정되며 값은 항상 `1`입니다. 자체 작업 단계에서 추가 디버깅이나 상세 로깅을 활성화하는 지표로 유용할 수 있습니다. |
| `RUNNER_ENVIRONMENT` | 작업을 실행하는 러너의 환경입니다. 가능한 값은 GitHub에서 제공하는 GitHub 호스팅 러너의 경우 `github-hosted`, 리포지토리 소유자가 구성한 자체 호스팅 러너의 경우 `self-hosted`입니다. |
| `RUNNER_NAME` | 작업을 실행하는 러너의 이름입니다. 리포지토리 수준과 조직 수준의 러너가 같은 이름을 사용할 수 있으므로 이 이름은 워크플로 실행에서 고유하지 않을 수 있습니다. 예를 들면 `Hosted Agent`입니다. |
| `RUNNER_OS` | 작업을 실행하는 러너의 운영 체제입니다. 가능한 값은 `Linux`, `Windows` 또는 `macOS`입니다. 예를 들면 `Windows`입니다. |
| `RUNNER_TEMP` | 러너의 임시 디렉터리 경로입니다. 이 디렉터리는 각 작업의 시작과 끝에 비워집니다. 러너의 사용자 계정에 삭제 권한이 없으면 파일이 제거되지 않습니다. 예를 들면 `D:\a\_temp`입니다. |
| `RUNNER_TOOL_CACHE` | GitHub 호스팅 러너에 미리 설치된 도구가 포함된 디렉터리의 경로입니다. 자세한 내용은 [GitHub 호스팅 러너](../../concepts/runners/github-hosted-runners.md#preinstalled-software-for-github-owned-images)를 참고하세요. 예를 들면 `C:\hostedtoolcache\windows`입니다. |

!!! note "Note"

    작업 내에서 워크플로 실행의 URL을 사용해야 하는 경우 다음 변수를 결합할 수 있습니다. `$GITHUB_SERVER_URL/$GITHUB_REPOSITORY/actions/runs/$GITHUB_RUN_ID`

## 구성 변수의 명명 규칙

구성 변수 이름에는 다음 규칙이 적용됩니다.

- 영숫자 문자(`[a-z]`, `[A-Z]`, `[0-9]`) 또는 밑줄(`_`)만 포함할 수 있습니다. 공백은 허용되지 않습니다.
- `GITHUB_` 접두사로 시작하지 않아야 합니다.
- 숫자로 시작하지 않아야 합니다.
- 참조할 때 대소문자를 구분하지 않습니다. GitHub는 입력 방식과 관계없이 시크릿 이름을 대문자로 저장합니다.
- 생성된 리포지토리, 조직 또는 엔터프라이즈에서 고유해야 합니다.

## 환경 변수의 명명 규칙

환경 변수를 설정할 때는 기본 환경 변수 이름을 사용할 수 없습니다. 기본 환경 변수의 전체 목록은 아래의 [변수 레퍼런스](#default-environment-variables)를 참고하세요. 이러한 기본 변수 중 하나의 값을 재정의하려고 하면 할당이 무시됩니다.

!!! note "Note"

    단계에서 <span style="white-space: nowrap;">`run: env`</span>를 사용한 다음 단계의 출력을 살펴보면 워크플로 단계에서 사용할 수 있는 환경 변수의 전체 집합을 나열할 수 있습니다.

## 구성 변수 우선순위

이름이 같은 변수가 여러 수준에 있으면 가장 낮은 수준의 변수가 우선합니다. 예를 들어 조직 수준 변수의 이름이 리포지토리 수준 변수와 같으면 리포지토리 수준 변수가 우선합니다. 마찬가지로 조직, 리포지토리, 환경에 모두 이름이 같은 변수가 있으면 환경 수준 변수가 우선합니다.

!!! note "Note"

    환경 수준 변수는 작업 실행이 시작된 후에만 러너에서 사용할 수 있습니다. 즉, 환경 수준 변수는 `env` 및 `vars` 컨텍스트의 변수를 덮어쓰지 않습니다.

재사용 가능한 워크플로의 경우 호출자 워크플로 리포지토리의 변수가 사용됩니다. 호출된 워크플로가 포함된 리포지토리의 변수는 호출자 워크플로에서 사용할 수 없습니다.

## 구성 변수의 제한

개별 변수의 크기는 48KB로 제한됩니다.

조직 변수는 최대 1,000개, 리포지토리당 변수는 500개, 환경당 변수는 100개까지 저장할 수 있습니다. 조직 및 리포지토리 변수의 총 결합 크기 제한은 워크플로 실행당 256KB입니다.

리포지토리에 만든 워크플로는 다음 수의 변수에 액세스할 수 있습니다.

- 리포지토리 변수의 총 크기가 256KB 미만이면 최대 500개의 리포지토리 변수. 리포지토리 변수의 총 크기가 256KB를 초과하면 제한에 해당하는 리포지토리 변수만 사용할 수 있습니다(변수 이름의 알파벳순으로 정렬).
- 리포지토리 및 조직 변수의 총 결합 크기가 256KB 미만이면 최대 1,000개의 조직 변수. 조직 및 리포지토리 변수의 총 결합 크기가 256KB를 초과하면 해당 제한에 해당하는 조직 변수만 사용할 수 있습니다(리포지토리 변수를 고려한 후 변수 이름의 알파벳순으로 정렬).
- 최대 100개의 환경 수준 변수.

!!! note "Note"

    환경 수준 변수는 총 크기 제한 256KB에 포함되지 않습니다. 리포지토리 및 조직 변수의 결합 크기 제한을 초과했는데 변수가 더 필요하면 환경을 사용해 환경에 추가 변수를 정의할 수 있습니다.

## 지원되는 컨텍스트

일반적으로 작업이 러너로 전송되기 전에 처리되는 워크플로 부분의 변수 값에 액세스하려면 `env` 또는 `github` 컨텍스트를 사용합니다.

!!! warning "Warning"

    `github` 컨텍스트를 로그에 출력하지 마세요. 민감한 정보가 포함되어 있습니다.

| 컨텍스트 | 사용 사례 | 예 |
| --- | --- | --- |
| `env` | 워크플로에 정의된 사용자 지정 변수를 참조합니다. | <span style="white-space: nowrap;">`${{ env.MY_VARIABLE }}`</span> |
| `github` | 워크플로 실행과 실행을 트리거한 이벤트에 대한 정보를 참조합니다. | <span style="white-space: nowrap;">`${{ github.repository }}`</span> |
