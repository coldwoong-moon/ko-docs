<!-- 원문: https://docs.github.com/en/actions/how-tos/secure-your-work/lock-workflow-dependencies | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 리포지토리 워크플로의 액션 종속성 잠그기

워크플로가 사용하는 모든 액션을 검증된 커밋에 고정하는 잠금 파일을 생성하고, 종속성이 바뀔 때마다 최신 상태로 유지합니다.

!!! info "Info"

    **이 기능을 사용할 수 있는 사람**

    리포지토리에 쓰기 권한이 있는 사람

    GitHub Enterprise Cloud

워크플로의 종속성을 잠그면 참조하는 액션에 원래 검토한 것과 같은 코드가 들어 있음을 보장할 수 있습니다. 자세한 내용은 [워크플로 종속성 잠금 파일](../../concepts/security/workflow-dependency-lockfiles.md)을 참고하세요.

## 1. 액션 참조 확인하기

잠금 파일을 만들면 현재 브랜치나 태그 참조를 기준으로 종속성이 커밋에 고정됩니다. 고정하려는 버전이 맞는지 확인하세요.

워크플로의 각 `uses` 참조가 지원되는 최신 버전의 액션을 가리키는지 확인합니다. 모범 사례는 [안전한 사용 레퍼런스](../../reference/security/secure-use.md#using-third-party-actions)를 참고하세요.

워크플로 중에 다른 리포지토리의 재사용 가능한 워크플로를 호출하는 것이 있으면 그 참조도 확인합니다. 재사용 가능한 워크플로의 종속성은 여러분의 잠금 파일이 아니라 그 워크플로가 정의된 리포지토리의 잠금 파일이 다룹니다. 전체를 포괄하려면 그 원본 리포지토리에도 자체 잠금 파일이 필요합니다. 조직에서 공유 워크플로를 유지 관리한다면 해당 리포지토리부터 온보딩하세요. [워크플로 구성 재사용](../../concepts/workflows-and-actions/reusing-workflow-configurations.md)을 참고하세요.

Dependabot이 GitHub Actions 종속성을 관리하게 하는 것을 권장합니다. 아직 활성화하지 않았다면 잠금 파일을 만들기 전에 활성화하세요. [Dependabot으로 액션을 최신 상태로 유지하기](https://docs.github.com/en/code-security/how-tos/secure-your-supply-chain/secure-your-dependencies/auto-update-actions)를 참고하세요.

## 2. `actions-lock` 확장 설치하기

1. [GitHub CLI](https://cli.github.com/)를 설치합니다.

1. 확장을 설치합니다.

    ```bash
    gh extension install github/gh-actions-lock
    ```

!!! tip "Tip"

    나중에 확장을 업데이트하려면 `gh extension upgrade gh-actions-lock`을 실행합니다.

## 3. 잠금 파일 생성하기

리포지토리의 루트에서 인수 없이 확장을 실행합니다. 그러면 `.github/workflows/` 아래의 모든 워크플로를 검사하고, 확인할 수 있는 각 액션을 커밋 SHA에 고정하고, 잠금 파일을 작성합니다.

```bash
gh actions-lock
```

전체 디렉터리가 아니라 워크플로 하나만 온보딩하려면 해당 경로를 전달합니다.

```bash
gh actions-lock .github/workflows/ci.yml
```

이 확장은 로컬 경로 액션(`uses: ./…`)을 따라가거나 잠그지 않습니다. `./` 경로는 러너의 작업 공간에 체크아웃된 것을 그대로 실행하므로, 확장이 이를 고정하거나 무엇을 사용하는지 알 수 없습니다. `$/` 경로는 워크플로의 커밋에 있는 리포지토리 자체의 액션을 실행하므로 고정되며, 그 액션이 사용하는 액션도 잠글 수 있습니다. 둘의 비교는 [GitHub Actions 워크플로 구문](../../reference/workflows-and-actions/workflow-syntax.md#example-using-an-action-in-the-same-repository-as-the-workflow-at-the-running-commit-recommended)을 참고하세요.

체크아웃에 있는 로컬 액션이 다른 액션을 사용하면, 그 액션들은 잠금 파일 항목 없이는 런타임에 실패하므로 확장이 `local-action` 오류를 보고하고 아무것도 작성하지 않습니다. 로컬 액션을 같은 리포지토리 참조로 잠그려면 다음을 실행합니다.

```bash
gh actions-lock --migrate-local-actions
```

대신 `./` 참조를 유지하고 경고로 보고하게 하려면 `--ignore-local-actions`를 전달합니다. [로컬 경로 액션 유지하기](#keeping-a-local-path-action)를 참고하세요.

전체 옵션을 보려면 `gh actions-lock --help`를 실행합니다. 특정 오류나 경고에 대한 도움말은 [gh-actions-lock 문제 해결 가이드](https://github.com/github/gh-actions-lock/blob/main/docs/troubleshooting.md?utm_source=locking-action-dependencies-repo-workflow-doc-linking-gh&utm_medium=docs&utm_campaign=universe-2026)를 참고하세요.

### 로컬 경로 액션 유지하기

`--ignore-local-actions`를 전달하면 런타임에 일어나는 일은 로컬 액션이 사용하는 액션에 따라 달라집니다.

- **다른 액션을 사용하지 않는 경우**(예: `run:` 단계만 있는 경우): 워크플로가 정상적으로 실행됩니다.
- **같은 워크플로에 대한 잠금 파일 항목이 있는 액션을 사용하는 경우**: 워크플로가 정상적으로 실행됩니다.
- **해당 워크플로에 대한 잠금 파일 항목이 없는 액션을 사용하는 경우**: 작업이 로컬 액션의 단계에 도달하면 `lockfile missing pin for octo-org/setup-tool@v2.0.0` 같은 오류와 함께 실패합니다. 그 전의 단계는 이미 실행된 상태입니다.

대신 `--migrate-local-actions`를 사용해 액션이 고정된 `$/` 참조로 실행되게 하는 것을 권장합니다. `./` 참조를 유지해야 한다면 로컬 액션이 사용하는 액션에 대한 잠금 파일 항목을 워크플로에 추가하세요. 같은 액션을 같은 참조로 사용하는 복합 액션을 추가하고, 워크플로에서 절대 실행되지 않는 단계로 그 액션을 호출합니다. 그런 다음 `gh actions-lock --ignore-local-actions`를 실행합니다.

```yaml
# .github/actions/lock-local-deps/action.yml
name: Lock local action dependencies
description: Never runs. Lists the actions that ./.github/actions/build uses.
runs:
  using: composite
  steps:
    - uses: octo-org/setup-tool@v2.0.0
```

```yaml
# In the workflow
steps:
  - uses: actions/checkout@v6
  - if: false
    uses: $/.github/actions/lock-local-deps
  - uses: ./.github/actions/build
```

항목은 같은 워크플로에 대해 기록되어야 합니다. 다른 워크플로에 대해서만 기록된 항목은 인정되지 않습니다. 로컬 액션의 종속성이 바뀌면 복합 액션을 업데이트하고 `gh actions-lock --ignore-local-actions`를 다시 실행합니다.

## 4. 변경 사항을 검토하고 커밋하기

이 확장은 잠금 파일 외의 파일도 변경하므로 커밋하기 전에 전체 diff를 검토하세요. 확장은 워크플로의 `uses` 참조도 확인된 특정 버전으로 다시 작성하므로, `octo-org/deploy-action@v3` 같은 참조가 `octo-org/deploy-action@v3.1.0`이 될 수 있습니다. 이렇게 하면 참조가 가리키는 커밋은 바뀌지 않으면서 참조가 더 구체적이 됩니다.

!!! important "Important"

    리포지토리, 조직, 엔터프라이즈에서 지정된 액션만 허용한다면 커밋하기 전에 허용 목록을 확인하세요. 워크플로를 온보딩한 뒤에는 허용 목록을 태그가 아니라 잠긴 커밋 SHA와 대조합니다. 태그는 다른 코드로 옮겨질 수 있지만 잠긴 SHA는 그럴 수 없기 때문입니다. `actions/checkout@v6`처럼 태그에 고정된 항목은 워크플로를 온보딩하면 더 이상 일치하지 않습니다. 대신 와일드카드나 전체 커밋 SHA를 사용하세요. [리포지토리의 GitHub Actions 설정 관리하기](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository#allowing-select-actions-and-reusable-workflows-to-run)를 참고하세요.

`--migrate-local-actions`를 전달했다면 확장은 워크플로와 리포지토리의 `action.yml` 파일에서 자체 리포지토리의 액션에 대한 참조도 `uses: ./…`에서 `uses: $/…`로 다시 작성합니다. 두 형식은 동작이 다르므로 이 옵션을 전달한 경우에만 이렇게 합니다. `./` 경로는 러너의 작업 공간에 있는 것을 기준으로 확인되지만, `$/…` 참조는 항상 워크플로 자체의 커밋에서 실행되므로 잠금 파일 항목이 필요 없습니다. 다시 작성된 각 줄을 검토하세요.

## 5. 잠금 파일을 최신 상태로 유지하기

리포지토리의 워크플로 파일과 보안 업데이트에 맞춰 잠금 파일을 최신 상태로 유지하세요.

1. **종속성을 변경하면 확장을 다시 실행합니다.** `uses` 종속성이 있는 워크플로를 추가하거나 기존 워크플로에서 `uses` 종속성을 추가하거나 제거할 때마다 `gh actions-lock`을 다시 실행합니다.
1. **버전 업데이트는 Dependabot에 맡깁니다.** 온보딩한 워크플로의 액션에 대해 Dependabot이 버전 업데이트를 열면, 같은 풀 리퀘스트에서 해당하는 잠금 파일 항목도 다시 생성합니다. 따라서 워크플로 파일과 잠금 파일이 어긋날 수 없습니다.

    Dependabot은 이미 온보딩된 워크플로의 잠금 파일 항목만 업데이트합니다. 잠금 파일에 없는 워크플로의 액션을 업데이트하면 평소처럼 워크플로 파일을 업데이트하고 잠금 파일은 변경하지 않습니다.

1. **이동한 참조를 다시 확인합니다.** 확장이 이동한 참조를 처리하는 방식은 참조에 따라 다릅니다.

    - `main`이나 `v3` 같은 **브랜치 또는 부분 버전**은 잠긴 커밋을 유지하며, 확장이 `ref-moved` 경고를 보고합니다. 앞으로 옮기려면 업스트림 기록을 확인한 다음 `gh actions-lock --relock`을 실행합니다.
    - `v3.1.0` 같은 **전체 버전 태그**는 잠긴 커밋을 가리켜야 합니다. 태그가 이동했다면 `gh actions-lock --relock`을 실행하거나 `uses:` 줄을 변경할 때까지 확장이 오류를 보고합니다.
    - **다시 작성된 기록**, 즉 강제 푸시 등으로 잠긴 커밋이 더 이상 참조의 기록에 없는 경우는 `--relock`으로 해결되지 않는 오류입니다. 업스트림 기록을 검토한 뒤 `gh actions-lock --accept-moved`를 실행합니다. 자동화에서는 `--accept-moved`를 사용하지 마세요.

### 잠금 파일 변경 검토하기

잠금 파일의 변경 사항도 다른 종속성 변경과 똑같이 검토하세요.

- **변경된 `commit`은** 워크플로가 실행할 코드입니다. 다른 종속성 버전 업데이트를 다루는 것과 똑같이 다루세요.
- **변경된 `owner_id` 또는 `repo_id`는** 드물어야 합니다. 이는 그 이름 뒤의 리포지토리가 원래 잠근 리포지토리가 **아니라는** 뜻이므로 병합하기 전에 조사하세요.

잠금 파일이 잘못되어 보이면 워크플로 파일을 수정하고 잠금 파일을 다시 생성하세요. 잠금 파일을 직접 편집하지 마세요.

## 다음 단계

리포지토리의 잠금 파일을 생성했다면, 개발자가 명령을 실행하는 것을 기억하지 않아도 잠금 파일이 적용되고 최신 상태로 유지되게 하세요. [액션 종속성의 잠금 파일 강제하기](../administer/enforce-workflow-lockfiles.md)를 참고하세요.
