<!-- 원문: https://docs.github.com/en/actions/tutorials/migrate-to-github-actions/manual-migrations/migrate-from-azure-pipelines | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Azure Pipelines에서 GitHub Actions로 마이그레이션하기

GitHub Actions와 Azure Pipelines는 구성에 여러 유사점이 있으므로 GitHub Actions로의 마이그레이션이 비교적 간단합니다.

## 소개

Azure Pipelines와 GitHub Actions를 사용하면 모두 코드를 자동으로 빌드, 테스트, 게시, 릴리스, 배포하는 워크플로를 만들 수 있습니다. Azure Pipelines와 GitHub Actions는 워크플로 구성에 몇 가지 유사점이 있습니다.

- 워크플로 구성 파일은 YAML로 작성되며 코드의 리포지토리에 저장됩니다.
- 워크플로에는 하나 이상의 작업이 포함됩니다.
- 작업에는 하나 이상의 단계나 개별 명령이 포함됩니다.
- 단계나 태스크는 재사용하고 커뮤니티와 공유할 수 있습니다.

자세한 내용은 [GitHub Actions 이해하기](../../../get-started/understand-github-actions.md)를 참고하세요.

## 주요 차이점

Azure Pipelines에서 마이그레이션할 때는 다음 차이점을 고려하세요.

- Azure Pipelines는 레거시 *클래식 편집기*를 지원합니다. 이를 사용하면 YAML 파일에 파이프라인 정의를 만드는 대신 GUI 편집기에서 CI 구성을 정의할 수 있습니다. GitHub Actions는 YAML 파일을 사용해 워크플로를 정의하며 그래픽 편집기를 지원하지 않습니다.
- Azure Pipelines를 사용하면 작업 정의에서 일부 구조를 생략할 수 있습니다. 예를 들어 작업이 하나뿐이면 작업을 정의할 필요 없이 단계만 정의하면 됩니다. GitHub Actions에는 명시적인 구성이 필요하며 YAML 구조를 생략할 수 없습니다.
- Azure Pipelines는 YAML 파일에 정의된 *스테이지*를 지원하며, 이를 사용해 배포 워크플로를 만들 수 있습니다. GitHub Actions에서는 스테이지를 별도의 YAML 워크플로 파일로 분리해야 합니다.
- 온프레미스 Azure Pipelines 빌드 에이전트는 기능(capabilities)으로 선택할 수 있습니다. GitHub Actions 자체 호스팅 러너는 레이블로 선택할 수 있습니다.

## 작업 및 단계 마이그레이션하기

Azure Pipelines의 작업과 단계는 GitHub Actions의 작업과 단계와 매우 비슷합니다. 두 시스템 모두에서 작업에는 다음과 같은 특징이 있습니다.

- 작업에는 순차적으로 실행되는 일련의 단계가 포함됩니다.
- 작업은 별도의 가상 머신이나 별도의 컨테이너에서 실행됩니다.
- 작업은 기본적으로 병렬로 실행되지만 순차적으로 실행되도록 구성할 수 있습니다.

## 스크립트 단계 마이그레이션하기

스크립트나 셸 명령을 워크플로의 단계로 실행할 수 있습니다. Azure Pipelines에서는 `script` 키나 `bash`, `powershell`, `pwsh` 키를 사용해 스크립트 단계를 지정할 수 있습니다. 스크립트를 [Bash 태스크](https://docs.microsoft.com/azure/devops/pipelines/tasks/utility/bash?view=azure-devops)나 [PowerShell 태스크](https://docs.microsoft.com/azure/devops/pipelines/tasks/utility/powershell?view=azure-devops)의 입력으로 지정할 수도 있습니다.

GitHub Actions에서는 모든 스크립트를 `run` 키를 사용해 지정합니다. 특정 셸을 선택하려면 스크립트를 제공할 때 `shell` 키를 지정할 수 있습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idstepsrun)을 참고하세요.

다음은 각 시스템의 구문 예입니다.

### 스크립트 단계에 대한 Azure Pipelines 구문

```yaml
jobs:
  - job: scripts
    pool:
      vmImage: 'windows-latest'
    steps:
      - script: echo "This step runs in the default shell"
      - bash: echo "This step runs in bash"
      - pwsh: Write-Host "This step runs in PowerShell Core"
      - task: PowerShell@2
        inputs:
          script: Write-Host "This step runs in PowerShell"
```

### 스크립트 단계에 대한 GitHub Actions 구문

```yaml
jobs:
  scripts:
    runs-on: windows-latest
    steps:
      - run: echo "This step runs in the default shell"
      - run: echo "This step runs in bash"
        shell: bash
      - run: Write-Host "This step runs in PowerShell Core"
        shell: pwsh
      - run: Write-Host "This step runs in PowerShell"
        shell: powershell
```

## 스크립트 오류 처리의 차이점

Azure Pipelines에서는 `stderr`로 출력이 전송되면 스크립트가 오류를 발생시키도록 구성할 수 있습니다. GitHub Actions는 이 구성을 지원하지 않습니다.

GitHub Actions는 가능한 한 "빠르게 실패"하도록 셸을 구성합니다. 즉, 스크립트의 명령 중 하나가 오류 코드와 함께 종료되면 스크립트가 즉시 중지됩니다. 반면 Azure Pipelines에서 오류 발생 시 즉시 종료하려면 명시적인 구성이 필요합니다. 자세한 내용은 [GitHub Actions 워크플로 구문](../../../reference/workflows-and-actions/workflow-syntax.md#exit-codes-and-error-action-preference)을 참고하세요.

## Windows에서 기본 셸의 차이점

Azure Pipelines에서 Windows 플랫폼의 스크립트에 대한 기본 셸은 명령 셸(*cmd.exe*)입니다. GitHub Actions에서 Windows 플랫폼의 스크립트에 대한 기본 셸은 PowerShell입니다. PowerShell은 기본 제공 명령, 변수 확장, 흐름 제어에 여러 차이점이 있습니다.

간단한 명령을 실행하는 경우 변경 없이 PowerShell에서 명령 셸 스크립트를 실행할 수 있을 수도 있습니다. 하지만 대부분의 경우 PowerShell 구문으로 스크립트를 업데이트하거나 PowerShell 대신 명령 셸로 스크립트를 실행하도록 GitHub Actions에 지시해야 합니다. 이렇게 하려면 `shell`을 `cmd`로 지정하면 됩니다.

다음은 각 시스템의 구문 예입니다.

### 기본적으로 CMD를 사용하는 Azure Pipelines 구문

```yaml
jobs:
  - job: run_command
    pool:
      vmImage: 'windows-latest'
    steps:
      - script: echo "This step runs in CMD on Windows by default"
```

### CMD를 지정하는 GitHub Actions 구문

```yaml
jobs:
  run_command:
    runs-on: windows-latest
    steps:
      - run: echo "This step runs in PowerShell on Windows by default"
      - run: echo "This step runs in CMD on Windows explicitly"
        shell: cmd
```

자세한 내용은 [GitHub Actions 워크플로 구문](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idstepsshell)을 참고하세요.

## 조건문 및 표현식 구문 마이그레이션하기

Azure Pipelines와 GitHub Actions는 모두 단계를 조건부로 실행할 수 있습니다. Azure Pipelines에서는 `condition` 키를 사용해 조건식을 지정합니다. GitHub Actions에서는 `if` 키를 사용해 조건식을 지정합니다.

Azure Pipelines는 표현식 내의 함수를 사용해 단계를 조건부로 실행합니다. 반면 GitHub Actions는 중위 표기법을 사용합니다. 예를 들어 Azure Pipelines의 `eq` 함수를 GitHub Actions의 `==` 연산자로 바꿔야 합니다.

다음은 각 시스템의 구문 예입니다.

### 조건식에 대한 Azure Pipelines 구문

```yaml
jobs:
  - job: conditional
    pool:
      vmImage: 'ubuntu-latest'
    steps:
      - script: echo "This step runs with str equals 'ABC' and num equals 123"
        condition: and(eq(variables.str, 'ABC'), eq(variables.num, 123))
```

### 조건식에 대한 GitHub Actions 구문

```yaml
jobs:
  conditional:
    runs-on: ubuntu-latest
    steps:
      - run: echo "This step runs with str equals 'ABC' and num equals 123"
        if: ${{ env.str == 'ABC' && env.num == 123 }}
```

자세한 내용은 [워크플로와 액션에서 표현식 평가하기](../../../reference/workflows-and-actions/expressions.md)를 참고하세요.

## 작업 간의 종속성

Azure Pipelines와 GitHub Actions를 사용하면 모두 작업의 종속성을 설정할 수 있습니다. 두 시스템 모두에서 작업은 기본적으로 병렬로 실행되지만 작업 종속성을 명시적으로 지정할 수 있습니다. Azure Pipelines에서는 `dependsOn` 키로, GitHub Actions에서는 `needs` 키로 지정합니다.

다음은 각 시스템의 구문 예입니다. 워크플로는 `initial`이라는 첫 번째 작업을 시작하고, 이 작업이 완료되면 `fanout1`과 `fanout2`라는 두 작업이 실행됩니다. 마지막으로 이 작업들이 완료되면 `fanin` 작업이 실행됩니다.

### 작업 간의 종속성에 대한 Azure Pipelines 구문

```yaml
jobs:
  - job: initial
    pool:
      vmImage: 'ubuntu-latest'
    steps:
      - script: echo "This job will be run first."
  - job: fanout1
    pool:
      vmImage: 'ubuntu-latest'
    dependsOn: initial
    steps:
      - script: echo "This job will run after the initial job, in parallel with fanout2."
  - job: fanout2
    pool:
      vmImage: 'ubuntu-latest'
    dependsOn: initial
    steps:
      - script: echo "This job will run after the initial job, in parallel with fanout1."
  - job: fanin
    pool:
      vmImage: 'ubuntu-latest'
    dependsOn: [fanout1, fanout2]
    steps:
      - script: echo "This job will run after fanout1 and fanout2 have finished."
```

### 작업 간의 종속성에 대한 GitHub Actions 구문

```yaml
jobs:
  initial:
    runs-on: ubuntu-latest
    steps:
      - run: echo "This job will be run first."
  fanout1:
    runs-on: ubuntu-latest
    needs: initial
    steps:
      - run: echo "This job will run after the initial job, in parallel with fanout2."
  fanout2:
    runs-on: ubuntu-latest
    needs: initial
    steps:
      - run: echo "This job will run after the initial job, in parallel with fanout1."
  fanin:
    runs-on: ubuntu-latest
    needs: [fanout1, fanout2]
    steps:
      - run: echo "This job will run after fanout1 and fanout2 have finished."
```

자세한 내용은 [GitHub Actions 워크플로 구문](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idneeds)을 참고하세요.

## 태스크를 액션으로 마이그레이션하기

Azure Pipelines는 여러 워크플로에서 재사용할 수 있는 애플리케이션 구성 요소인 *태스크*를 사용합니다. GitHub Actions는 태스크를 수행하고 워크플로를 사용자 지정하는 데 사용할 수 있는 *액션*을 사용합니다. 두 시스템 모두에서 실행할 태스크나 액션의 이름을 필요한 입력과 함께 키/값 쌍으로 지정할 수 있습니다.

다음은 각 시스템의 구문 예입니다.

### 태스크에 대한 Azure Pipelines 구문

```yaml
jobs:
  - job: run_python
    pool:
      vmImage: 'ubuntu-latest'
    steps:
      - task: UsePythonVersion@0
        inputs:
          versionSpec: '3.7'
          architecture: 'x64'
      - script: python script.py
```

### 액션에 대한 GitHub Actions 구문

```yaml
jobs:
  run_python:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/setup-python@v5
        with:
          python-version: '3.12'
          architecture: 'x64'
      - run: python script.py
```

[GitHub Marketplace](https://github.com/marketplace?type=actions)에서 워크플로에 사용할 수 있는 액션을 찾거나 자신만의 액션을 만들 수 있습니다. 자세한 내용은 [자동화 재사용하기](../../../how-tos/reuse-automations/index.md)를 참고하세요.
