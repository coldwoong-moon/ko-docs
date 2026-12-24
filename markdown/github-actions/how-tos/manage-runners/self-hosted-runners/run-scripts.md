<!-- 원문: https://docs.github.com/en/actions/how-tos/manage-runners/self-hosted-runners/run-scripts | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 작업 전후에 스크립트 실행하기

자체 호스팅 러너에서 작업 직전이나 직후에 스크립트를 자동으로 실행할 수 있습니다.

## 작업 전후 스크립트 정보

자체 호스팅 러너에서 작업이 실행되기 전이나 작업 실행이 끝난 후에 스크립트를 자동으로 실행할 수 있습니다. 이러한 스크립트를 사용해 러너 환경을 구축하거나 해체하는 일, 디렉터리를 정리하는 일 등 작업의 요구 사항을 지원할 수 있습니다. 러너가 어떻게 사용되는지에 대한 원격 분석을 추적하는 데 이러한 스크립트를 사용할 수도 있습니다.

사용자 지정 스크립트는 러너에 특정 환경 변수가 설정되어 있으면 자동으로 트리거됩니다. 이 환경 변수에는 스크립트의 절대 경로가 포함되어야 합니다. 자세한 내용은 아래의 [스크립트 트리거하기](#triggering-the-scripts)를 참고하세요.

다음 스크립팅 언어가 지원됩니다.

- **Bash:** `bash`를 사용하며 `sh`로 대체할 수 있습니다. `-e {pathtofile}`을 실행하는 방식으로 실행됩니다.
- **PowerShell:** `pwsh`를 사용하며 `powershell`로 대체할 수 있습니다. `-command \". '{pathtofile}'\"`을 실행하는 방식으로 실행됩니다.

## 스크립트 작성하기

사용자 지정 스크립트에서 다음 기능을 사용할 수 있습니다.

- **변수:** 스크립트는 기본 변수에 액세스할 수 있습니다. 전체 웹훅 이벤트 페이로드는 `GITHUB_EVENT_PATH`에서 찾을 수 있습니다. 자세한 내용은 [변수 레퍼런스](../../../reference/workflows-and-actions/variables.md#default-environment-variables)를 참고하세요.
- **워크플로 명령:** 스크립트는 워크플로 명령을 사용할 수 있습니다. 자세한 내용은 [GitHub Actions 워크플로 명령](../../../reference/workflows-and-actions/workflow-commands.md)을 참고하세요. 스크립트는 환경 파일도 사용할 수 있습니다. 자세한 내용은 [환경 파일](../../../reference/workflows-and-actions/workflow-commands.md#environment-files)을 참고하세요.

스크립트 파일이 정상적으로 실행되려면 `.sh`나 `.ps1`처럼 해당 언어의 파일 확장자를 사용해야 합니다.

!!! note "Note"

    스크립트를 사용해 민감한 정보를 콘솔에 출력하지 마세요. 리포지토리에 대한 읽기 액세스 권한이 있는 사람은 누구나 UI 로그에서 출력을 볼 수 있습니다.

### 종료 코드 처리하기

작업 전 스크립트에서 종료 코드 `0`은 스크립트가 성공적으로 완료되었음을 나타내며, 그런 다음 작업이 실행됩니다. 다른 종료 코드가 있으면 작업은 실행되지 않고 실패로 표시됩니다. 작업 전 스크립트의 결과를 보려면 로그에서 `Set up runner` 항목을 확인하세요. 로그를 확인하는 방법에 대한 자세한 내용은 [워크플로 실행 로그 사용하기](../../monitor-workflows/use-workflow-run-logs.md#viewing-logs-to-diagnose-failures)를 참고하세요.

이러한 스크립트에서는 [`continue-on-error`](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idcontinue-on-error) 설정을 사용할 수 없습니다.

## 스크립트 트리거하기

사용자 지정 스크립트는 러너에 있어야 하지만 `actions-runner` 애플리케이션 디렉터리에 저장해서는 안 됩니다. 스크립트는 러너 서비스를 실행하는 서비스 계정의 보안 컨텍스트에서 실행됩니다.

!!! note "Note"

    트리거된 스크립트는 동기적으로 처리되므로 실행되는 동안 작업 실행을 차단합니다.

스크립트의 절대 경로가 포함된 다음 환경 변수가 러너에 있으면 스크립트가 자동으로 실행됩니다.

- `ACTIONS_RUNNER_HOOK_JOB_STARTED`: 이 환경 변수에 정의된 스크립트는 작업이 러너에 할당되었지만 작업이 실행을 시작하기 전에 트리거됩니다.
- `ACTIONS_RUNNER_HOOK_JOB_COMPLETED`: 이 환경 변수에 정의된 스크립트는 워크플로에 정의된 모든 단계가 실행된 후 작업이 끝날 때 트리거됩니다.

이러한 환경 변수를 설정하려면 운영 체제에 추가하거나 자체 호스팅 러너 애플리케이션 디렉터리(즉, 러너 소프트웨어를 다운로드하고 압축을 푼 디렉터리) 안의 `.env`라는 파일에 추가합니다. `.env` 파일을 변경하면 러너를 다시 시작해야 합니다.
예를 들어 다음 `.env` 항목은 러너가 각 작업이 실행되기 전에 러너 머신에 `/opt/runner/cleanup_script.sh`로 저장된 스크립트를 자동으로 실행하게 합니다.

```bash
ACTIONS_RUNNER_HOOK_JOB_STARTED=/opt/runner/cleanup_script.sh
```

!!! note "Note"

    `ACTIONS_RUNNER_HOOK_JOB_COMPLETED`에 정의된 스크립트는 작업의 끝부분, 즉 작업이 완료되기 전에 실행됩니다. 따라서 자동 크기 조정 구현의 일부로 러너 머신을 삭제하는 것처럼 러너를 중단시킬 수 있는 사용 사례에는 적합하지 않습니다.

## 문제 해결

### 권한 거부됨

스크립트를 실행하려고 할 때 "permission denied" 오류가 발생하면 스크립트가 실행 가능한지 확인하세요. 예를 들어 Linux나 macOS의 터미널에서 다음 명령을 사용해 파일을 실행 가능하게 만들 수 있습니다.

```bash
chmod +x PATH/TO/FILE
```

워크플로를 사용해 스크립트를 실행하는 방법에 대한 자세한 내용은 [워크플로에 스크립트 추가하기](../../write-workflows/choose-what-workflows-do/add-scripts.md)를 참고하세요.

### 시간 제한 설정 없음

현재 `ACTIONS_RUNNER_HOOK_JOB_STARTED`나 `ACTIONS_RUNNER_HOOK_JOB_COMPLETED`로 실행되는 스크립트에 사용할 수 있는 시간 제한 설정은 없습니다. 따라서 스크립트에 시간 제한 처리를 추가하는 것을 고려할 수 있습니다.

### 워크플로 실행 로그 검토하기

스크립트가 실행되고 있는지 확인하려면 해당 작업의 로그를 검토하면 됩니다. 스크립트는 어떤 환경 변수가 스크립트를 트리거하는지에 따라 `Set up runner` 또는 `Complete runner`의 별도 단계에 나열됩니다. 로그를 확인하는 방법에 대한 자세한 내용은 [워크플로 실행 로그 사용하기](../../monitor-workflows/use-workflow-run-logs.md#viewing-logs-to-diagnose-failures)를 참고하세요.
