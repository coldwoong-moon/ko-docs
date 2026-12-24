<!-- 원문: https://docs.github.com/en/actions/how-tos/monitor-workflows/enable-debug-logging | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 디버그 로깅 활성화하기

워크플로, 작업 또는 단계가 예상대로 작동하지 않는 이유를 진단하기에 워크플로 로그의 세부 정보가 충분하지 않으면 추가 디버그 로깅을 활성화할 수 있습니다.

이러한 추가 로그는 워크플로가 포함된 리포지토리에 시크릿이나 변수를 설정해 활성화하므로 다음과 같은 동일한 권한 요구 사항이 적용됩니다.

- GitHub에서 조직 리포지토리의 시크릿이나 변수를 만들려면 `write` 액세스 권한이 있어야 합니다. 개인 계정 리포지토리의 경우 리포지토리 공동 작업자여야 합니다.
- 개인 계정 리포지토리에서 환경의 시크릿이나 변수를 만들려면 리포지토리 소유자여야 합니다. 조직 리포지토리에서 환경의 시크릿이나 변수를 만들려면 `admin` 액세스 권한이 있어야 합니다. 환경에 대한 자세한 내용은 [배포용 환경 관리하기](../deploy/configure-and-manage-deployments/manage-environments.md)를 참고하세요.
- 조직 소유자는 조직 수준에서 시크릿이나 변수를 만들 수 있습니다.

시크릿과 변수를 설정하는 방법에 대한 자세한 내용은 [GitHub Actions에서 시크릿 사용하기](../write-workflows/choose-what-workflows-do/use-secrets.md)와 [변수에 정보 저장하기](../write-workflows/choose-what-workflows-do/use-variables.md)를 참고하세요.

또한 워크플로를 실행할 수 있는 액세스 권한이 있는 사람은 누구나 워크플로 다시 실행에 대해 러너 진단 로깅과 단계 디버그 로깅을 활성화할 수 있습니다. 자세한 내용은 [워크플로와 작업 다시 실행하기](../manage-workflow-runs/re-run-workflows-and-jobs.md)를 참고하세요.

## 러너 진단 로깅 활성화하기

러너 진단 로깅은 러너가 작업을 실행하는 방식에 대한 정보가 포함된 추가 로그 파일을 제공합니다. 로그 아카이브에 다음 두 개의 추가 로그 파일이 추가됩니다.

- 작업을 실행할 러너를 조정하고 설정하는 것에 대한 정보가 포함된 러너 프로세스 로그
- 작업의 실행을 기록하는 워커 프로세스 로그

1. 러너 진단 로깅을 활성화하려면 워크플로가 포함된 리포지토리에서 시크릿이나 변수 `ACTIONS_RUNNER_DEBUG`를 `true`로 설정합니다. 시크릿과 변수가 모두 설정되어 있으면 시크릿의 값이 변수보다 우선합니다.
1. 러너 진단 로그를 다운로드하려면 워크플로 실행의 로그 아카이브를 다운로드합니다. 러너 진단 로그는 `runner-diagnostic-logs` 폴더에 들어 있습니다. 로그 다운로드에 대한 자세한 내용은 [워크플로 실행 로그 사용하기](use-workflow-run-logs.md#downloading-logs)를 참고하세요.

## 단계 디버그 로깅 활성화하기

단계 디버그 로깅은 작업 실행 중과 실행 후에 작업 로그의 상세 수준을 높입니다.

1. 단계 디버그 로깅을 활성화하려면 워크플로가 포함된 리포지토리에서 시크릿이나 변수 `ACTIONS_STEP_DEBUG`를 `true`로 설정합니다. 시크릿과 변수가 모두 설정되어 있으면 시크릿의 값이 변수보다 우선합니다.
1. 시크릿이나 변수를 설정한 후 단계 로그에 더 많은 디버그 이벤트가 표시됩니다. 자세한 내용은 [워크플로 실행 로그 사용하기](use-workflow-run-logs.md#viewing-logs-to-diagnose-failures)를 참고하세요.

`runner.debug` 컨텍스트를 사용해 디버그 로깅이 활성화된 경우에만 조건부로 단계를 실행할 수도 있습니다. 자세한 내용은 [컨텍스트 레퍼런스](../../reference/workflows-and-actions/contexts.md#runner-context)를 참고하세요.
