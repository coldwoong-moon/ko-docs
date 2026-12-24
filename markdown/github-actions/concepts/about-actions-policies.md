<!-- 원문: https://docs.github.com/en/actions/concepts/about-actions-policies | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Actions 정책 소개

리포지토리, 조직, 엔터프라이즈에서 GitHub Actions 워크플로가 실행되는 방식을 통제합니다.

## Actions 정책 소개

Actions 정책을 사용하면 GitHub Actions 워크플로가 실행되는 방식을 통제할 수 있습니다. GitHub Actions 설정의 **Policies** 섹션에서 구성할 수 있습니다(**General** 설정과는 별개입니다).

Actions 정책은 엔터프라이즈, 조직, 리포지토리 수준에서 사용할 수 있습니다. 현재는 워크플로 실행 보호라는 한 가지 유형의 정책만 있습니다. GitHub는 앞으로 더 많은 정책을 추가할 계획입니다.

## 워크플로 실행 보호 소개

워크플로 실행 보호를 사용하면 GitHub Actions 워크플로를 트리거할 수 있는 사람과 워크플로를 실행하도록 허용되는 이벤트를 제어하는 허용 목록을 정의할 수 있습니다. 이러한 보호는 실제로 쓰이는 여러 공격 패턴을 차단할 수 있습니다.

- **풀 리퀘스트를 통한 오염된 파이프라인 실행.** 가장 자주 악용되는 공개 리포지토리를 포함해 `pull_request_target`을 제한하거나 금지합니다.
- **수동 트리거 남용.** 신뢰할 수 없는 주체가 워크플로를 시작하지 못하도록 `workflow_dispatch`를 제한합니다.
- **신뢰할 수 없는 행위자의 실행.** 신뢰도가 낮은 주체가 워크플로를 트리거하지 못하게 완전히 차단합니다.
- **잘못된 구성의 악용.** 잘못 구성된 개별 워크플로 파일보다 우선하는 중앙 정책을 적용합니다.

정책이 적용되면 허용되지 않은 워크플로 실행은 오류와 함께 실패합니다. 예를 들면 다음과 같습니다.

```text
Event 'workflow_dispatch' is not allowed to trigger Actions workflows. Workflow file: '.github/workflows/0-welcome.yml'.
```

!!! note "Note"

    기본적으로 GitHub는 공개 리포지토리에서 `pull_request_target` 이벤트를 차단합니다. [pull_request_target 안전하게 사용하기](../reference/security/securely-using-pull_request_target.md#default-policy-for-pull_request_target)를 참고하세요.

### 사용할 수 있는 규칙

- **행위자 규칙**은 개별 사용자, 리포지토리 역할, GitHub Apps, Copilot, Dependabot을 포함해 워크플로를 트리거할 수 있는 주체를 제어합니다. 기본적으로 리포지토리에 쓰기 권한이 있는 모든 사용자가 워크플로를 트리거할 수 있습니다. 행위자 규칙을 사용하면 코드를 기여하는 사람과 CI를 실행하는 사람을 분리할 수 있으므로, 워크플로를 실행할 수 있는 권한은 주지 않으면서 기여자에게 쓰기 권한을 줄 수 있습니다.
- **이벤트 규칙**은 `push`, `pull_request`, `pull_request_target`, `workflow_dispatch` 등 허용되는 이벤트를 제어합니다.

GitHub는 앞으로 더 많은 규칙을 추가할 계획입니다.

## 다음 단계

워크플로 실행 보호를 구성하려면 [GitHub Actions 워크플로 실행 통제하기](../how-tos/administer/control-workflow-execution.md)를 참고하세요.

정책을 프로그래밍 방식으로 관리하려면 [GitHub Actions 정책용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/policies)를 참고하세요.
