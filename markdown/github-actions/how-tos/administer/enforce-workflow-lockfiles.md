<!-- 원문: https://docs.github.com/en/actions/how-tos/administer/enforce-workflow-lockfiles | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 액션 종속성의 잠금 파일 강제하기

리포지토리 전체에서 워크플로 종속성 잠금 파일을 요구하고 파일을 자동으로 최신 상태로 유지하세요.

!!! info "Info"

    **이 기능을 사용할 수 있는 사람**

    리포지토리 관리자, 조직 소유자, 엔터프라이즈 소유자

    GitHub Enterprise Cloud

잠금 파일을 요구하면 각 팀에 자체적으로 이 관행을 도입하도록 요청하지 않고도 모든 워크플로가 검증된 코드를 실행한다는 일관되고 감사 가능한 보증을 얻을 수 있습니다. 소개는 [워크플로 종속성 잠금 파일](../../concepts/security/workflow-dependency-lockfiles.md)을 참고하세요.

이 가이드는 선택한 리포지토리에서 파일럿을 실행하고 잠금 파일을 최신 상태로 유지하는 자동화를 설정하는 데 도움이 됩니다. 잠금 파일이 의도한 대로 작동하고 개발자에게 마찰을 일으키지 않는다고 확신하면 **Require lockfile** 정책을 적용할 수 있습니다.

## 사전 요구 사항

워크플로 잠금 파일을 적용하고 이를 최신 상태로 유지하는 프로세스를 만들기 전에 리포지토리에 잠금 파일이 있어야 합니다. 안내는 [리포지토리 워크플로의 액션 종속성 잠그기](../secure-your-work/lock-workflow-dependencies.md)를 참고하세요. 잠금 파일을 만들기 위해 관리자일 필요는 없습니다. 리포지토리에 대한 쓰기 액세스 권한이 있는 사람은 누구나 할 수 있으므로, 정책을 중앙에서 적용하기 전에 개별 팀에 온보딩을 위임할 수 있습니다.

워크플로가 다른 리포지토리의 재사용 가능한 워크플로를 호출하는 경우 해당 원본 리포지토리도 온보딩되어 있는지 확인하세요. 호출하는 리포지토리의 잠금 파일은 이를 포함하지 않습니다. 호출되는 재사용 가능한 워크플로가 자체 리포지토리에 온보딩되어 있지 않으면 **Require lockfile** 정책은 호출하는 워크플로의 실행을 차단합니다.

## 1. "Require lockfile" 정책 파일럿 실행하기

!!! important "Important"

    정책의 **Evaluate** 모드는 GitHub Enterprise Cloud에서만 사용할 수 있습니다. 대상 워크플로 모두에 대해 잠금 파일을 최신 상태로 유지하는 시스템이 마련되어 있다고 확신할 때까지 이 정책을 **Active** 모드로 활성화하지 마세요.

**Require lockfile** 정책은 `uses:` 종속성이 없는 워크플로를 포함해 리포지토리의 잠금 파일에 온보딩되지 않은 대상 워크플로의 실행을 차단합니다.

모든 리포지토리에 이 정책을 적용하기 전에 파일럿을 실행하세요. 다음과 같이 해야 합니다.

- 정책의 범위를 잠금 파일에 온보딩된 특정 리포지토리로 지정합니다.
- 모든 워크플로가 온보딩되고 새 워크플로를 온보딩하는 자동화된 프로세스가 마련될 때까지, 잠금 파일에 온보딩된 특정 워크플로를 대상으로 지정합니다.
- 정책을 **Evaluate** 모드로 시작하고 **Policy insights** 아래에서 결과를 분석합니다.

**Require lockfile**은 **Require actions to be pinned to a full-length commit SHA**와는 별개의 정책입니다. 출시하는 동안 둘 다 활성화된 상태로 유지할 수 있습니다. 정책을 구성하고 둘이 상호 작용하는 방식을 확인하려면 [GitHub Actions 워크플로 실행 통제하기](control-workflow-execution.md#require-lockfile)를 참고하세요.

## 2. 잠금 파일을 최신 상태로 유지하기

적용은 잠금 파일이 최신 상태로 유지되어야만 작동합니다. 개발자가 워크플로를 만들거나 편집할 때마다 잠금 명령을 실행하는 것을 기억할 필요가 없도록 자동화를 추가하세요.

다음 섹션에서는 개발 수명 주기의 여러 지점에서 오래된 잠금 파일을 방지하는 방법의 예를 제공합니다.

- Dependabot을 활성화해 파일을 최신 상태로 유지합니다.
- 풀 리퀘스트 요구 사항의 일부로 잠금 명령을 실행하고 이를 검증하는 워크플로를 만듭니다.

### Dependabot 버전 업데이트

Dependabot이 액션 버전을 올리면 같은 풀 리퀘스트에서 일치하는 잠금 파일 항목을 다시 생성합니다.

Dependabot이 GitHub Actions 종속성을 관리하게 하는 것 외에 다른 구성은 필요하지 않습니다. [Dependabot으로 액션을 최신 상태로 유지하기](https://docs.github.com/en/code-security/how-tos/secure-your-supply-chain/secure-your-dependencies/auto-update-actions)를 참고하세요.

Dependabot은 아직 잠금 파일 항목이 없는 워크플로를 온보딩하지 **않으므로** 이 옵션은 적용 범위를 확장하는 것이 아니라 유지합니다.

### 전용 워크플로 또는 Copilot

누군가 워크플로를 추가하거나 편집하면 잠금 명령을 실행하는 다른 워크플로를 실행하세요. `.github/workflows/**`와 모든 `action.yml` 또는 `action.yaml` 파일이 변경될 때 워크플로를 트리거한 다음, 두 개의 작업을 제공합니다.

- 푸시할 때 잠금 파일을 다시 생성하고 결과를 커밋하는 **update** 작업. 이 작업에는 `contents: write` 권한이 필요하며, 브랜치 보호 규칙이나 규칙 세트에서 워크플로가 실행되는 브랜치에 GitHub Actions가 푸시하도록 허용해야 합니다. 잠금 파일에 쓰려면 `workflow` OAuth 범위가 필요하므로 도구에 해당 범위가 있는지 확인하세요.
- 풀 리퀘스트에서 `gh actions-lock --verify`를 실행하는 **verify** 작업. 잠금 파일이 오래되었으면 오류와 함께 종료되어야 하므로 필수 검사에 유용합니다.

바로 사용할 수 있는 예제 워크플로는 `gh-actions-lock` 리포지토리의 [verify-lockfile.yml](https://github.com/github/gh-actions-lock/blob/main/.github/workflows/verify-lockfile.yml?utm_source=enforcing-lockfiles-docs-linking-verify-lockfile-workflow&utm_medium=docs&utm_campaign=universe-2026)을 참고하세요. Copilot을 사용해 워크플로를 편집하는 경우 같은 변경 집합에서 잠금 파일을 다시 생성하도록 설정할 수도 있습니다. [gh-actions-lock 스킬](https://github.com/github/gh-actions-lock/blob/main/skills/gh-actions-lock/SKILL.md?utm_source=another-docs-about-lockfiles&utm_medium=docs&utm_campaign=universe-2026)과 [에이전트 스킬](https://docs.github.com/en/copilot/concepts/customizations/agent-skills)을 참고하세요.

## 3. 잠금 파일 변경 사항에 대한 검토 프로세스 설정하기

잠금 파일은 누군가 diff를 읽어야만 보안 제어가 됩니다. 특히 변경된 커밋 SHA는 워크플로가 실행하는 코드가 변경되었음을 알려 줍니다.

1. 빌드 보안을 담당하는 팀에 자동으로 검토가 요청되도록 `.github/workflows/actions.lock`을 `CODEOWNERS` 파일에 추가합니다. [코드 소유자 소개](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners)를 참고하세요.
1. 코드 소유자의 승인을 요구하도록 브랜치 보호 규칙이나 리포지토리 규칙 세트를 구성합니다.
1. 검토자에게 무엇을 확인해야 하는지 알려 줍니다. 안내는 [리포지토리 워크플로의 액션 종속성 잠그기](../secure-your-work/lock-workflow-dependencies.md#reviewing-lockfile-changes)를 참고하세요.

## 4. 정책 적용하기

잠금 파일이 마련되어 있고 최신 상태로 유지될 것이라고 확신하면 **Require lockfile** 정책의 적용 상태를 **Active**로 변경하세요. 온보딩된 모든 리포지토리와 워크플로가 대상으로 지정되어 있는지 확인하세요.

!!! important "Important"

    **Require lockfile**이 **Active**이면 같은 리포지토리의 다른 워크플로가 온보딩되어 있더라도 리포지토리의 잠금 파일에 온보딩되지 않은 모든 대상 워크플로가 차단됩니다. 정책을 활성화하기 전에 각 대상 리포지토리에서 `gh actions-lock --verify`를 실행하거나 **Evaluate** 모드에서 **Policy insights**를 검토해 모든 대상 워크플로가 포함되는지 확인하세요.

2단계의 검증은 그대로 두세요. 정책은 유효한 잠금 파일이 없는 워크플로 실행을 차단합니다. 반면 검증 검사는 작성자가 아직 풀 리퀘스트를 작업하는 동안 잠금 파일이 오래되었음을 알려 줍니다.

검증 검사가 실패하면 `gh-actions-lock` 리포지토리의 [gh-actions-lock 문제 해결 가이드](https://github.com/github/gh-actions-lock/blob/main/docs/troubleshooting.md?utm_source=lockfiles-doc-linking-gh-actions-lock-troubleshooting&utm_medium=docs&utm_campaign=universe-2026)를 참고하세요.
