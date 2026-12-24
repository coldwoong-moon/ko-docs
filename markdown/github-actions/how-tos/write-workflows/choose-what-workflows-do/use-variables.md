<!-- 원문: https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-variables | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 변수에 정보 저장하기

GitHub는 각 GitHub Actions 워크플로 실행에 기본 변수를 설정합니다. 단일 워크플로나 여러 워크플로에서 사용할 사용자 지정 변수를 설정할 수도 있습니다.

## 단일 워크플로의 환경 변수 정의하기

단일 워크플로에 사용자 지정 환경 변수를 설정하려면 워크플로 파일에서 `env` 키를 사용해 정의하면 됩니다. 이 방법으로 설정한 사용자 지정 변수의 범위는 변수가 정의된 요소로 제한됩니다. 다음 범위의 변수를 정의할 수 있습니다.

- 워크플로 파일의 최상위 수준에서 [`env`](../../../reference/workflows-and-actions/workflow-syntax.md#env)를 사용하면 워크플로 전체.
- [`jobs.<job_id>.env`](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idenv)를 사용하면 워크플로 안에 있는 작업의 내용.
- [`jobs.<job_id>.steps[*].env`](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idstepsenv)를 사용하면 작업 안의 특정 단계.

```yaml
name: Greeting on variable day

on:
  workflow_dispatch

env:
  DAY_OF_WEEK: Monday

jobs:
  greeting_job:
    runs-on: ubuntu-latest
    env:
      Greeting: Hello
    steps:
      - name: "Say Hello Mona it's Monday"
        run: echo "$Greeting $First_Name. Today is $DAY_OF_WEEK!"
        env:
          First_Name: Mona
```

`env` 변수 값에는 러너 환경 변수나 컨텍스트를 사용해 접근할 수 있습니다. 위 예제는 `echo` 명령에서 러너 환경 변수로 사용되는 세 가지 사용자 지정 변수 `$DAY_OF_WEEK`, `$Greeting`, `$First_Name`을 보여 줍니다. 이 변수들의 값은 각각 워크플로, 작업, 단계 수준에서 설정되고 그 범위를 가집니다. 이 변수들의 보간은 러너에서 이루어집니다.

워크플로의 `run` 단계나 참조된 액션에 있는 명령은 러너에서 사용하는 셸이 처리합니다. 워크플로의 다른 부분에 있는 지시는 GitHub Actions가 처리하며 러너로 전송되지 않습니다. `run` 단계에서는 러너 환경 변수나 컨텍스트를 모두 사용할 수 있지만, 러너로 전송되지 않는 워크플로 부분에서는 컨텍스트를 사용해 변수 값에 접근해야 합니다. 자세한 내용은 [컨텍스트를 사용해 변수 값에 접근하기](#using-contexts-to-access-variable-values)를 참고하세요.

러너 환경 변수의 보간은 워크플로 작업이 러너 머신으로 전송된 뒤에 이루어지므로, 러너에서 사용하는 셸에 맞는 구문을 사용해야 합니다. 이 예제에서 워크플로는 `ubuntu-latest`를 지정합니다. 기본적으로 Linux 러너는 bash 셸을 사용하므로 `$NAME` 구문을 사용해야 합니다. 기본적으로 Windows 러너는 PowerShell을 사용하므로 `$env:NAME` 구문을 사용합니다. 셸에 대한 자세한 내용은 [GitHub Actions 워크플로 구문](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idstepsshell)을 참고하세요.

## 여러 워크플로의 구성 변수 정의하기

여러 워크플로에서 사용할 구성 변수를 만들 수 있으며, [조직](#creating-configuration-variables-for-an-organization), [리포지토리](#creating-configuration-variables-for-a-repository), [환경](#creating-configuration-variables-for-an-environment) 수준에서 정의할 수 있습니다.

예를 들어 구성 변수를 사용해 조직 수준에서 빌드 도구에 전달되는 매개변수의 기본값을 설정하고, 리포지토리 소유자가 경우에 따라 이 매개변수를 재정의할 수 있게 할 수 있습니다.

구성 변수를 정의하면 `vars` 컨텍스트에서 자동으로 사용할 수 있습니다. 자세한 내용은 [`vars` 컨텍스트를 사용해 구성 변수 값에 접근하기](#using-the-vars-context-to-access-configuration-variable-values)를 참고하세요.

### 리포지토리의 구성 변수 만들기

GitHub에서 조직 리포지토리의 시크릿이나 변수를 만들려면 `write` 권한이 있어야 합니다. 개인 계정 리포지토리의 경우 리포지토리 협업자여야 합니다.

1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
1. 리포지토리 이름 아래에서 **Settings**를 클릭합니다. "Settings" 탭이 보이지 않으면 **![더 보기](../../../../../github-actions/img/octicon-kebab-horizontal.svg){width="16"}** 드롭다운 메뉴를 선택한 다음 **Settings**를 클릭합니다.

    ![탭이 보이는 리포지토리 헤더의 스크린샷. "Settings" 탭이 진한 주황색 윤곽선으로 강조되어 있습니다.](../../../../../github-actions/img/help/repository/repo-actions-settings.png.webp)

1. 사이드바의 "Security and quality" 섹션에서 **Secrets and variables**를 선택한 다음 **Actions**를 클릭합니다.
1. **Variables** 탭을 클릭합니다.
    !["Actions secrets and variables" 페이지의 스크린샷. "Variables" 탭이 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../../../github-actions/img/help/repository/actions-variables-tab.png.webp)
1. **New repository variable**을 클릭합니다.
1. **Name** 필드에 변수의 이름을 입력합니다.
1. **Value** 필드에 변수의 값을 입력합니다.
1. **Add variable**을 클릭합니다.

### 환경의 구성 변수 만들기

개인 계정 리포지토리에서 환경의 시크릿이나 변수를 만들려면 리포지토리 소유자여야 합니다. 조직 리포지토리에서 환경의 시크릿이나 변수를 만들려면 `admin` 권한이 있어야 합니다. 환경에 대한 자세한 내용은 [배포용 환경 관리하기](../../deploy/configure-and-manage-deployments/manage-environments.md)를 참고하세요.

1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
1. 리포지토리 이름 아래에서 **Settings**를 클릭합니다. "Settings" 탭이 보이지 않으면 **![더 보기](../../../../../github-actions/img/octicon-kebab-horizontal.svg){width="16"}** 드롭다운 메뉴를 선택한 다음 **Settings**를 클릭합니다.

    ![탭이 보이는 리포지토리 헤더의 스크린샷. "Settings" 탭이 진한 주황색 윤곽선으로 강조되어 있습니다.](../../../../../github-actions/img/help/repository/repo-actions-settings.png.webp)

1. 왼쪽 사이드바에서 **Environments**를 클릭합니다.
1. 변수를 추가할 환경을 클릭합니다.
1. **Environment variables** 아래에서 **Add variable**을 클릭합니다.
1. **Name** 필드에 변수의 이름을 입력합니다.
1. **Value** 필드에 변수의 값을 입력합니다.
1. **Add variable**을 클릭합니다.

### 조직의 구성 변수 만들기

!!! note "Note"

    GitHub Free에서는 비공개 리포지토리가 조직 수준 시크릿과 변수에 접근할 수 없습니다. GitHub 구독을 업그레이드하는 방법에 대한 자세한 내용은 [계정 요금제 업그레이드하기](https://docs.github.com/en/billing/how-tos/manage-plan-and-licenses/upgrade-plan)를 참고하세요.

조직에서 시크릿이나 변수를 만들 때 정책을 사용해 리포지토리별로 접근을 제한할 수 있습니다. 예를 들어 모든 리포지토리에 접근 권한을 부여하거나, 비공개 리포지토리 또는 지정한 리포지토리 목록으로만 접근을 제한할 수 있습니다.

조직 소유자는 조직 수준에서 시크릿이나 변수를 만들 수 있습니다.

1. GitHub에서 조직의 기본 페이지로 이동합니다.
1. 조직 이름 아래에서 **Settings**를 클릭합니다. "Settings" 탭이 보이지 않으면 **![더 보기](../../../../../github-actions/img/octicon-kebab-horizontal.svg){width="16"}** 드롭다운 메뉴를 선택한 다음 **Settings**를 클릭합니다.

    ![조직 프로필의 탭 스크린샷. "Settings" 탭이 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../../../github-actions/img/help/discussions/org-settings-global-nav-update.png.webp)

1. 사이드바의 "Security and quality" 섹션에서 **Secrets and variables**를 선택한 다음 **Actions**를 클릭합니다.
1. **Variables** 탭을 클릭합니다.

    !["Actions secrets and variables" 페이지의 스크린샷. "Variables" 탭이 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../../../github-actions/img/help/repository/actions-variables-tab.png.webp)

1. **New organization variable**을 클릭합니다.
1. **Name** 필드에 변수의 이름을 입력합니다.
1. **Value** 필드에 변수의 값을 입력합니다.
1. **Repository access** 드롭다운 목록에서 접근 정책을 선택합니다.
1. **Add variable**을 클릭합니다.

## 컨텍스트를 사용해 변수 값에 접근하기

컨텍스트는 워크플로 실행, 변수, 러너 환경, 작업, 단계에 대한 정보에 접근하는 방법입니다. 자세한 내용은 [컨텍스트 레퍼런스](../../../reference/workflows-and-actions/contexts.md)를 참고하세요. 워크플로에서 다양한 목적으로 사용할 수 있는 다른 컨텍스트도 많이 있습니다. 워크플로 안에서 특정 컨텍스트를 사용할 수 있는 위치에 대한 자세한 내용은 [컨텍스트 레퍼런스](../../../reference/workflows-and-actions/contexts.md#context-availability)를 참고하세요.

환경 변수 값에는 `env` 컨텍스트를, 구성 변수 값에는 `vars` 컨텍스트를 사용해 접근할 수 있습니다.

### `env` 컨텍스트를 사용해 환경 변수 값에 접근하기

러너 환경 변수 외에도 GitHub Actions에서는 컨텍스트를 사용해 `env` 키 값을 설정하고 읽을 수 있습니다. 환경 변수와 컨텍스트는 워크플로의 서로 다른 시점에 사용하도록 만들어졌습니다.

워크플로나 참조된 액션의 `run` 단계는 러너가 처리합니다. 따라서 러너에서 사용하는 셸에 맞는 구문으로 러너 환경 변수를 사용할 수 있습니다. 예를 들어 Linux 러너의 bash 셸에서는 `$NAME`을, Windows 러너의 PowerShell에서는 `$env:NAME`을 사용합니다. 대부분의 경우 `${{ CONTEXT.PROPERTY }}` 구문의 컨텍스트를 사용해 같은 값에 접근할 수도 있습니다. 차이점은 컨텍스트는 작업이 러너로 전송되기 전에 보간되어 문자열로 대체된다는 것입니다.

하지만 GitHub Actions가 처리하고 러너로 전송되지 않는 워크플로 부분에서는 러너 환경 변수를 사용할 수 없습니다. 대신 컨텍스트를 사용해야 합니다. 예를 들어 작업이나 단계를 러너로 보낼지 결정하는 `if` 조건은 항상 GitHub Actions가 처리합니다. 따라서 `if` 조건문에서 변수 값에 접근하려면 컨텍스트를 사용해야 합니다.

```yaml
name: Conditional env variable

on: workflow_dispatch

env:
  DAY_OF_WEEK: Monday

jobs:
  greeting_job:
    runs-on: ubuntu-latest
    env:
      Greeting: Hello
    steps:
      - name: "Say Hello Mona it's Monday"
        if: ${{ env.DAY_OF_WEEK == 'Monday' }}
        run: echo "$Greeting $First_Name. Today is $DAY_OF_WEEK!"
        env:
          First_Name: Mona
```

앞의 예제를 수정한 다음 예제에서는 `if` 조건을 추가했습니다. 이제 워크플로 단계는 `DAY_OF_WEEK`가 "Monday"로 설정된 경우에만 실행됩니다. `if` 조건문에서는 [`env` 컨텍스트](../../../reference/workflows-and-actions/contexts.md#env-context)를 사용해 이 값에 접근합니다. `run` 명령 안에서 참조하는 변수에는 `env` 컨텍스트가 필요하지 않습니다. 이 변수들은 러너 환경 변수로 참조되며, 러너가 작업을 받은 뒤에 보간됩니다. 하지만 컨텍스트를 사용해 작업을 러너로 보내기 전에 이 변수들을 보간하도록 할 수도 있습니다. 결과 출력은 같습니다.

```yaml
run: echo "${{ env.Greeting }} ${{ env.First_Name }}. Today is ${{ env.DAY_OF_WEEK }}!"
```

!!! note "Note"

    컨텍스트는 일반적으로 `${{ context.property }}`처럼 달러 기호와 중괄호로 표시합니다. `if` 조건에서는 `${{`와 `}}`가 선택 사항이지만, 사용한다면 위에서 보듯이 비교문 전체를 감싸야 합니다.

!!! warning "Warning"

    워크플로와 액션을 만들 때는 코드가 공격자의 신뢰할 수 없는 입력을 실행할 가능성이 있는지 항상 고려해야 합니다. 공격자가 자신의 악성 콘텐츠를 삽입할 수 있으므로 특정 컨텍스트는 신뢰할 수 없는 입력으로 취급해야 합니다. 자세한 내용은 [안전한 사용 레퍼런스](../../../reference/security/secure-use.md#good-practices-for-mitigating-script-injection-attacks)를 참고하세요.

### `vars` 컨텍스트를 사용해 구성 변수 값에 접근하기

구성 변수는 `vars` 컨텍스트를 사용해 워크플로 전체에서 접근할 수 있습니다. 자세한 내용은 [컨텍스트 레퍼런스](../../../reference/workflows-and-actions/contexts.md#vars-context)를 참고하세요.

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

## 운영 체제 감지하기

`RUNNER_OS` 기본 환경 변수와 해당 컨텍스트 프로퍼티 <span style="white-space: nowrap;">`${{ runner.os }}`</span>를 사용하면 서로 다른 운영 체제에서 사용할 수 있는 단일 워크플로 파일을 작성할 수 있습니다. 예를 들어 다음 워크플로는 운영 체제를 `macos-latest`에서 `windows-latest`로 변경해도, 러너가 사용하는 셸에 따라 다른 환경 변수 구문을 바꾸지 않고 성공적으로 실행할 수 있습니다.

```yaml
on: workflow_dispatch

jobs:
  if-Windows-else:
    runs-on: macos-latest
    steps:
      - name: condition 1
        if: runner.os == 'Windows'
        run: echo "The operating system on the runner is $env:RUNNER_OS."
      - name: condition 2
        if: runner.os != 'Windows'
        run: echo "The operating system on the runner is not Windows, it's $RUNNER_OS."
```

이 예제에서 두 `if` 문은 `runner` 컨텍스트의 `os` 프로퍼티를 확인해 러너의 운영 체제를 알아냅니다. `if` 조건은 GitHub Actions가 처리하며, 확인 결과가 `true`인 단계만 러너로 전송됩니다. 여기서는 두 확인 중 하나는 항상 `true`이고 다른 하나는 항상 `false`이므로, 이 단계들 중 하나만 러너로 전송됩니다. 작업이 러너로 전송되면 단계가 실행되고, `echo` 명령의 환경 변수는 알맞은 구문(Windows의 PowerShell에서는 `$env:NAME`, Linux와 macOS의 bash와 sh에서는 `$NAME`)으로 보간됩니다. 이 예제에서는 `runs-on: macos-latest` 문이 있으므로 두 번째 단계가 실행됩니다.

## 워크플로의 단계와 작업 사이에 값 전달하기

작업의 한 단계에서 값을 생성하면, 그 값을 기존 환경 변수나 새 환경 변수에 할당한 다음 `GITHUB_ENV` 환경 파일에 기록해 같은 작업의 후속 단계에서 사용할 수 있습니다. 환경 파일은 액션이 직접 사용하거나, 워크플로 파일에서 `run` 키워드를 사용해 셸 명령에서 사용할 수 있습니다. 자세한 내용은 [GitHub Actions 워크플로 명령](../../../reference/workflows-and-actions/workflow-commands.md#setting-an-environment-variable)을 참고하세요.

워크플로에서 한 작업의 단계에서 다른 작업의 단계로 값을 전달하려면 값을 작업 출력으로 정의할 수 있습니다. 그런 다음 다른 작업의 단계에서 이 작업 출력을 참조할 수 있습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idoutputs)을 참고하세요.

## 다음 단계

레퍼런스 정보는 [변수 레퍼런스](../../../reference/workflows-and-actions/variables.md)를 참고하세요.
