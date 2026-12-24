<!-- 원문: https://docs.github.com/en/actions/how-tos/administer/control-workflow-execution | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# GitHub Actions 워크플로 실행 통제하기

엔터프라이즈, 조직, 리포지토리 전체에서 GitHub Actions 워크플로를 트리거할 수 있는 사람과 워크플로를 실행하도록 허용되는 이벤트를 제어하세요.

!!! info "Info"

    **이 기능을 사용할 수 있는 사람**

    리포지토리 관리자, 조직 소유자, 엔터프라이즈 소유자

워크플로 실행 보호를 사용하면 GitHub Actions 워크플로를 트리거할 수 있는 사람과 워크플로를 실행하도록 허용되는 이벤트를 제어하는 허용 목록을 정의할 수 있습니다. 자세한 내용은 [Actions 정책 소개](../../concepts/about-actions-policies.md)를 참고하세요.

!!! note "Note"

    기본적으로 GitHub는 공개 리포지토리에서 `pull_request_target` 이벤트를 차단합니다. [pull_request_target 안전하게 사용하기](../../reference/security/securely-using-pull_request_target.md#default-policy-for-pull_request_target)를 참고하세요.

## 보호 추가 준비하기

규칙 세트와 마찬가지로 워크플로 실행 보호는 같은 리포지토리, 조직 또는 엔터프라이즈의 다른 보호와 계층을 이룹니다.

계정마다 큰 정책을 하나 만드는 대신, 명확하게 정의된 여러 정책을 만들고 계정 수준 전체에 걸쳐 보호를 계층화하는 것이 좋습니다. 엔터프라이즈 소유자는 광범위하고 타협할 수 없는 정책을 위해 엔터프라이즈 수준에서 보호를 만들 수 있습니다. 그런 다음 조직 소유자와 리포지토리 관리자가 이러한 제한에 추가할 수 있습니다.

정의하는 각 정책에 대해 다음을 생각해 보세요.

1. 보호가 대상으로 할 **조직이나 리포지토리**. 예를 들어 오픈 소스 리포지토리에는 워크플로를 트리거할 수 있는 사람에 대해 더 엄격한 제한이 필요할 수 있습니다. 공개 여부, 배포 상태, 사용자 지정 속성 같은 요소로 리포지토리를 대상으로 지정할 수 있습니다.

    - 배포 상태는 조직의 연결된 아티팩트 페이지에서 가져옵니다. 이것이 중요한 요소라면 아티팩트가 배포될 때 배포 기록을 업로드하고 있는지 확인하세요. [연결된 아티팩트 소개](https://docs.github.com/en/code-security/concepts/supply-chain-security/linked-artifacts)를 참고하세요.

    - 사용자 지정 속성을 만들고 할당하려면 [조직의 리포지토리에 대한 사용자 지정 속성 관리하기](https://docs.github.com/en/organizations/managing-organization-settings/managing-custom-properties-for-repositories-in-your-organization)를 참고하세요.

1. 보호할 **워크플로**. 예를 들어 프로덕션 코드를 배포하는 워크플로에는 일정 수준의 보호가 필요할 수 있지만, 덜 민감한 자동화에는 같은 수준의 보호가 필요하지 않을 수 있습니다. 정책의 범위를 특정 워크플로 경로나 필수 워크플로로 지정할 수 있습니다.
1. 대상으로 하는 리포지토리에서 **이러한 워크플로를 실행할 수 있어야 하는 사람**. 특정 역할이 있는 사용자, 선택한 봇 계정 또는 특정 팀일 수 있습니다. 이러한 사용자를 조직 팀이나 엔터프라이즈 팀으로 그룹화하면 여러 규칙 세트에서 쉽게 연락하고 참조할 수 있습니다. [조직 팀 만들기](https://docs.github.com/en/organizations/organizing-members-into-teams/creating-a-team) 또는 [엔터프라이즈 팀 만들기](https://docs.github.com/en/enterprise-cloud@latest/admin/managing-accounts-and-repositories/managing-users-in-your-enterprise/create-enterprise-teams)를 참고하세요.

## 워크플로 실행 정책 만들기

먼저 작업 중인 계정 수준에 대해 새 Actions 정책을 만듭니다.

리포지토리나 조직에서는 다음과 같이 합니다.

1. **Settings** 탭을 클릭합니다.
1. 왼쪽 사이드바의 **Actions** 아래에서 **Policies**를 클릭합니다.

엔터프라이즈에서는 다음과 같이 합니다.

1. **Policies** 탭을 클릭합니다.
1. 왼쪽 사이드바에서 **Actions**를 클릭한 다음 **Policies**를 클릭합니다.

!!! tip "Tip"

    정책을 프로그래밍 방식으로 관리하려면 [GitHub Actions 정책용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/policies)를 참고하세요.

### 정책 구성하기

다음으로 새 정책을 만듭니다.

1. 정책의 이름을 선택합니다.
1. 적용 상태를 선택합니다. **Evaluate**를 선택하면 사용자가 제한에 걸리게 될 시점을 정책 인사이트에서 모니터링할 수 있습니다.
1. 원하는 워크플로, 조직 또는 리포지토리를 대상으로 지정합니다.
1. 다음 워크플로 실행 보호를 구성합니다.

### 행위자 제한하기

기본적으로 리포지토리에 대한 쓰기 액세스 권한이 있는 모든 사용자는 워크플로를 트리거할 수 있습니다. 행위자 규칙을 사용하면 코드를 기여하는 사람과 CI를 실행하는 사람을 분리할 수 있으므로, 워크플로를 실행하는 기능을 부여하지 않고도 기여자에게 쓰기 액세스 권한을 부여할 수 있습니다.

허용된 행위자만 대상 리포지토리에서 지정된 워크플로를 실행할 수 있습니다. 이벤트도 제한하면 이러한 사용자는 허용된 이벤트로만 워크플로를 트리거할 수 있습니다. 허용되지 않은 행위자는 지정된 워크플로를 전혀 실행할 수 없습니다.

GitHub 기능은 GitHub Actions에서 실행하는 기본 제공 프로세스에 대해 이러한 제한에서 제외됩니다. 하지만 `dependabot[bot]`처럼 GitHub 기능과 연결된 ID로 실행되어야 하는 워크플로를 만든 경우에는 이 ID를 허용된 행위자로 추가해야 합니다.

### 이벤트 제한하기

이벤트 규칙은 `push`, `pull_request`, `pull_request_target`, `workflow_dispatch`처럼 허용되는 이벤트를 제어합니다.

### 잠금 파일 요구하기

**Require lockfile** 보호는 리포지토리의 잠금 파일에 온보딩되지 않은 대상 워크플로의 실행을 차단합니다. 이렇게 하면 대상 워크플로는 런타임에 태그나 브랜치가 가리키는 것이 아니라 검증되고 예측 가능한 코드를 실행합니다. 이 보호와 일반적인 잠금 파일은 단계 수준(`jobs.<job_id>.steps[*].uses`)에서 호출되는 액션에만 적용됩니다. 작업 수준(`jobs.<job_id>.uses`)에서 호출되는 재사용 가능한 워크플로에는 적용되지 않습니다. 호출되는 재사용 가능한 워크플로가 자체 리포지토리의 잠금 파일에 온보딩되어 있지 않으면 이 보호는 호출하는 워크플로의 실행을 차단합니다. [워크플로 종속성 잠금 파일](../../concepts/security/workflow-dependency-lockfiles.md)을 참고하세요.

이 보호를 **Active**로 설정하기 전에 대상 리포지토리에서 잠금 파일을 생성하고 검증하세요. 그렇지 않으면 준비되지 않은 리포지토리의 워크플로 실행이 차단됩니다. 단계적 출시에 대해서는 [액션 종속성의 잠금 파일 강제하기](enforce-workflow-lockfiles.md)를 참고하세요.

잠금 파일을 도입할 때 별도의 **Require actions to be pinned to a full-length commit SHA** 정책을 활성화된 상태로 유지할 수 있습니다. 잠금 파일은 잠금 파일에 온보딩된 워크플로에 대한 SHA 고정 요구 사항을 충족합니다.

두 정책은 독립적인 확인이며, 둘 다 활성화되어 있으면 워크플로 실행이 둘 다 통과해야 합니다.

- 잠금 파일에 있는 워크플로는 워크플로 파일에 SHA가 없어도 두 정책을 모두 통과합니다.
- 잠금 파일에 없고 `uses:` 참조가 전체 길이 커밋 SHA에 고정된 워크플로는 SHA 고정은 통과하지만 **Require lockfile**에 의해 차단됩니다.
- 잠금 파일에 없고 `uses:`가 태그나 브랜치를 참조하는 워크플로는 두 정책 모두에 의해 차단됩니다.

## 정책 평가하기

정책 인사이트를 보면 차단된 워크플로 실행(활성 정책의 경우)이나 차단되었을 워크플로 실행("evaluate" 정책의 경우)을 확인할 수 있습니다. 이는 정책이 의도한 대로 작동하고 불필요한 마찰을 일으키지 않는지 확인하는 좋은 방법입니다.

인사이트를 보려면 **Policy insights** 페이지를 클릭합니다. 리포지토리, 조직 또는 엔터프라이즈 사이드바의 GitHub Actions 정책 페이지 바로 아래에 있습니다.
