<!-- 원문: https://docs.github.com/en/actions/concepts/security/github_token | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# GITHUB_TOKEN

`GITHUB_TOKEN`이 무엇이고 어떻게 동작하며, GitHub Actions 워크플로의 안전한 자동화에 왜 중요한지 알아봅니다.

## `GITHUB_TOKEN` 소개

각 워크플로 작업이 시작될 때 GitHub는 워크플로에서 사용할 고유한 `GITHUB_TOKEN` 시크릿을 자동으로 만듭니다. `GITHUB_TOKEN`을 사용해 워크플로 작업에서 인증할 수 있습니다.

GitHub Actions를 활성화하면 GitHub는 리포지토리에 GitHub App을 설치합니다. `GITHUB_TOKEN` 시크릿은 GitHub App 설치 액세스 토큰입니다. 설치 액세스 토큰을 사용해 리포지토리에 설치된 GitHub App을 대신해 인증할 수 있습니다. 토큰의 권한은 워크플로가 있는 리포지토리로 제한됩니다. 자세한 내용은 [GitHub Actions 워크플로 구문](../../reference/workflows-and-actions/workflow-syntax.md#permissions)을 참고하세요.

각 작업이 시작되기 전에 GitHub는 작업용 설치 액세스 토큰을 가져옵니다. `GITHUB_TOKEN`은 작업이 끝나거나 유효 최대 수명이 지나면 만료됩니다.

토큰의 유효 최대 수명은 러너 유형에 따라 다릅니다.

- **GitHub 호스팅 러너** 작업의 최대 실행 시간이 6시간이므로 `GITHUB_TOKEN`은 최대 6시간 동안 유효할 수 있습니다.
- **자체 호스팅 러너** 작업의 최대 실행 시간은 5일입니다. 하지만 `GITHUB_TOKEN`은 설치 액세스 토큰이므로 최대 24시간까지만 갱신할 수 있습니다. 작업이 24시간보다 오래 실행된다면 개인용 액세스 토큰이나 다른 인증 방법을 대신 사용하세요.

토큰은 `github.token` 컨텍스트에서도 사용할 수 있습니다. 자세한 내용은 [컨텍스트 레퍼런스](../../reference/workflows-and-actions/contexts.md#github-context)를 참고하세요.

## `GITHUB_TOKEN`이 워크플로 실행을 트리거하는 경우

리포지토리의 `GITHUB_TOKEN`으로 작업을 수행할 때 `GITHUB_TOKEN`이 트리거한 이벤트는 새 워크플로 실행을 만들지 않습니다. 단, 다음은 예외입니다.

- `workflow_dispatch`와 `repository_dispatch` 이벤트는 항상 워크플로 실행을 만듭니다.
- 활동 유형이 `opened`, `synchronize`, `reopened`인 `pull_request` 이벤트: `GITHUB_TOKEN`을 사용하는 워크플로가 풀 리퀘스트를 만들거나 업데이트하면, 그 결과로 발생한 `pull_request` 이벤트는 **승인 필요(approval-required)** 상태의 워크플로 실행을 만듭니다. 풀 리퀘스트의 병합 상자에 배너가 표시되며, 리포지토리에 쓰기 권한이 있는 사용자가 **Approve workflows to run**을 선택해 실행을 시작할 수 있습니다. 다른 `pull_request` 활동 유형(예: `labeled`, `edited`, `closed`)은 워크플로 실행을 만들지 않습니다. 이렇게 하면 재귀적인 워크플로 실행을 막으면서도, 자동화로 만든 풀 리퀘스트에서 CI 워크플로를 실행할 수 있습니다. 워크플로 실행 승인에 대한 자세한 내용은 [포크에서 온 워크플로 실행 승인하기](../../how-tos/manage-workflow-runs/approve-runs-from-forks.md)를 참고하세요.

다른 모든 이벤트에서는 이 동작 덕분에 재귀적인 워크플로 실행이 실수로 만들어지지 않습니다. 예를 들어 워크플로 실행이 리포지토리의 `GITHUB_TOKEN`으로 코드를 푸시하면, `push` 이벤트가 발생할 때 실행되도록 구성된 워크플로가 리포지토리에 있더라도 새 워크플로는 실행되지 않습니다.

!!! note "Note"

    워크플로가 만든 풀 리퀘스트의 워크플로 실행이 승인 없이 실행되어야 한다면, 풀 리퀘스트를 만들거나 업데이트할 때 `GITHUB_TOKEN` 대신 GitHub App 설치 액세스 토큰이나 개인용 액세스 토큰을 사용하세요.

`GITHUB_TOKEN`을 사용하는 GitHub Actions 워크플로가 푸시한 커밋은 GitHub Pages 빌드를 트리거하지 않습니다.

## 다음 단계

- [워크플로에서 GITHUB_TOKEN으로 인증하기](../../tutorials/authenticate-with-github_token.md)
- [GitHub Actions 워크플로 구문](../../reference/workflows-and-actions/workflow-syntax.md#permissions)
