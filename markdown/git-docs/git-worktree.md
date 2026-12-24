<!-- 원문: https://git-scm.com/docs/git-worktree | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-worktree(1)

## 이름

git-worktree - 여러 작업 트리 관리하기

## 개요

```text
git worktree add [-f] [--detach] [--checkout] [--lock [--reason <string>]]
		 [--orphan] [(-b | -B) <new-branch>] <path> [<commit-ish>]
git worktree list [-v | --porcelain [-z]]
git worktree lock [--reason <string>] <worktree>
git worktree move <worktree> <new-path>
git worktree prune [-n] [-v] [--expire <expire>]
git worktree remove [-f] <worktree>
git worktree repair [<path>…]
git worktree unlock <worktree>
```

## 설명

같은 저장소에 연결된 여러 작업 트리를 관리합니다.

git 저장소는 여러 작업 트리를 지원할 수 있으므로 한 번에 둘 이상의 브랜치를 체크아웃할 수 있습니다. `git worktree add`를 사용하면, 새 작업 트리가 같은 저장소의 다른 작업 트리와 구분하는 추가 메타데이터와 함께 저장소에 연결됩니다. 이 메타데이터를 포함한 작업 트리를 "워크트리(worktree)"라고 합니다.

이 새로운 워크트리는 [git-init(1)](git-init.md) 또는 [git-clone(1)](git-clone.md)으로 준비되는 "주 워크트리(main worktree)"와 대비하여 "연결된 워크트리(linked worktree)"라고 합니다. 저장소에는 (베어 저장소가 아니라면) 하나의 주 워크트리와 0개 이상의 연결된 워크트리가 있습니다. 연결된 워크트리를 다 사용했으면 `git worktree remove`로 제거합니다.

가장 간단한 형태인 `git worktree add <path>`는 이름이 `<path>`의 마지막 구성 요소인 새 브랜치를 자동으로 생성하므로, 새 토픽을 작업하려는 경우 편리합니다. 예를 들어 `git worktree add ../hotfix`는 새 브랜치 `hotfix`를 생성하고 경로 `../hotfix`에 체크아웃합니다. 대신 새 워크트리에서 기존 브랜치로 작업하려면 `git worktree add <path> <branch>`를 사용합니다. 반면 기존 개발을 방해하지 않고 실험적인 변경이나 테스트만 하려는 경우, 어떤 브랜치와도 연결되지 않은 *일회용* 워크트리를 만드는 것이 편리할 때가 많습니다. 예를 들어 `git worktree add -d <path>`는 현재 브랜치와 같은 커밋에서 분리된 `HEAD`를 가진 새 워크트리를 생성합니다.

`git worktree remove`를 사용하지 않고 작업 트리를 삭제하면, 저장소에 있는 관련 관리 파일(아래의 ["DETAILS"](#DETAILS) 참고)은 결국 자동으로 제거됩니다([git-config(1)](git-config.md)의 `gc.worktreePruneExpire` 참고). 또는 주 워크트리나 연결된 워크트리에서 `git worktree prune`을 실행하여 오래된 관리 파일을 정리할 수 있습니다.

연결된 워크트리의 작업 트리가 항상 마운트되어 있지는 않은 휴대용 장치나 네트워크 공유에 저장되어 있다면, `git worktree lock` 명령을 실행하여 관리 파일이 정리되지 않게 할 수 있습니다. 선택적으로 `--reason`을 지정하여 워크트리를 잠근 이유를 설명할 수 있습니다.

## 명령

`add <path> [<commit-ish>]`

:   `<path>`에 워크트리를 생성하고 `<commit-ish>`를 체크아웃합니다. 새 워크트리는 현재 저장소에 연결되며, `HEAD`, `index` 등 워크트리별 파일을 제외한 모든 것을 공유합니다. 편의를 위해 `<commit-ish>`는 `@{-1}`과 동의어인 단독 "`-`"일 수 있습니다.

    `<commit-ish>`가 브랜치 이름(`<branch>`라고 함)이고 이를 찾을 수 없으며, `-b`, `-B`, `--detach` 중 어느 것도 사용하지 않았지만, 정확히 하나의 원격 저장소(`<remote>`라고 함)에 이름이 일치하는 추적 브랜치가 존재하면 다음과 동등하게 취급합니다.

    ```text
    $ git worktree add --track -b <branch> <path> <remote>/<branch>
    ```

    브랜치가 여러 원격 저장소에 존재하고 그중 하나가 `checkout.defaultRemote` 구성 변수로 지정되어 있으면, `<branch>`가 모든 원격 저장소에서 고유하지 않더라도 모호함을 없애기 위해 그것을 사용합니다. 예를 들어 `checkout.defaultRemote=origin`으로 설정하면 `<branch>`가 모호하지만 `origin` 원격 저장소에 존재하는 경우 항상 그곳에서 원격 브랜치를 체크아웃합니다. [git-config(1)](git-config.md)의 `checkout.defaultRemote`도 참고하세요.

    `<commit-ish>`를 생략하고 `-b`, `-B`, `--detach` 중 어느 것도 사용하지 않으면, 편의를 위해 새 워크트리는 `$`(`basename <path>`)의 이름을 딴 브랜치(`<branch>`라고 함)와 연결됩니다. `<branch>`가 존재하지 않으면 `-b <branch>`가 지정된 것처럼 `HEAD`를 기반으로 하는 새 브랜치가 자동으로 생성됩니다. `<branch>`가 존재하면, 다른 곳에서 체크아웃되어 있지 않은 경우 새 워크트리에 체크아웃되고, 그렇지 않으면 명령이 워크트리 생성을 거부합니다(`--force`를 사용하지 않는 한).

    `<commit-ish>`를 생략하고 `--detach`나 `--orphan`을 사용하지 않았으며 유효한 로컬 브랜치(또는 `--guess-remote`를 지정한 경우 원격 브랜치)가 없으면, 편의를 위해 `--orphan`이 명령에 전달된 것처럼 새 워크트리는 `<branch>`라는 이름의 아직 태어나지 않은(unborn) 새 브랜치와 연결됩니다(`-b`나 `-B`를 사용하지 않은 경우 `$`(`basename <path>`)의 이름을 땀). 저장소에 원격 저장소가 있고 `--guess-remote`를 사용했지만 원격 브랜치나 로컬 브랜치가 존재하지 않으면, 먼저 원격 저장소에서 페치하라고(또는 `-f`/`--force`를 사용하여 재정의하라고) 알리는 경고와 함께 명령이 실패합니다.

`list`

:   각 워크트리의 세부 정보를 나열합니다. 주 워크트리가 먼저 나열되고, 그다음 연결된 각 워크트리가 나열됩니다. 출력되는 세부 정보에는 워크트리가 베어인지 여부, 현재 체크아웃된 리비전, 현재 체크아웃된 브랜치(없으면 "detached HEAD"), 워크트리가 잠겨 있으면 "locked", `prune` 명령으로 워크트리를 정리할 수 있으면 "prunable"이 포함됩니다.

`lock`

:   워크트리가 항상 마운트되어 있지는 않은 휴대용 장치나 네트워크 공유에 있으면, 잠가서 관리 파일이 자동으로 정리되지 않게 합니다. 이는 워크트리가 이동되거나 삭제되는 것도 방지합니다. 선택적으로 `--reason`을 사용하여 잠금 이유를 지정합니다.

`move`

:   워크트리를 새 위치로 이동합니다. 주 워크트리나 서브모듈이 포함된 연결된 워크트리는 이 명령으로 이동할 수 없습니다. (다만 주 워크트리를 수동으로 이동한 경우 `git worktree repair` 명령으로 연결된 워크트리와의 연결을 다시 설정할 수 있습니다.)

`prune`

:   작업 트리가 없어진 워크트리에 대해 `$GIT_DIR/worktrees`에 있는 워크트리 정보를 제거합니다. 더 이상 필요하지 않은 작업 트리를 수동으로 제거한 후에 유용합니다(다만 다음에 그렇게 하려면 "git worktree remove"를 사용하세요). 또한 작업 트리를 다른 곳으로 *이동하여* 워크트리 정보가 가리키는 대상이 없어졌다면, "git worktree repair"를 참고하여 워크트리를 새 작업 트리 위치에 다시 연결하세요.

`remove`

:   워크트리를 제거합니다. 깨끗한 워크트리(추적되지 않는 파일이 없고 추적 중인 파일에 수정 사항이 없는 것)만 제거할 수 있습니다. 깨끗하지 않은 워크트리나 서브모듈이 있는 워크트리는 `--force`로 제거할 수 있습니다. 주 워크트리는 제거할 수 없습니다.

`repair [<path>...]`

:   외부 요인으로 인해 워크트리 관리 파일이 손상되거나 오래된 경우, 가능하면 이를 복구합니다.

    예를 들어 주 워크트리(또는 베어 저장소)를 이동하면 연결된 워크트리가 이를 찾을 수 없게 됩니다. 주 워크트리에서 `repair`를 실행하면 연결된 워크트리에서 주 워크트리로 돌아가는 연결이 다시 설정됩니다.

    마찬가지로 `git worktree move`를 사용하지 않고 연결된 워크트리의 작업 트리를 이동하면, 주 워크트리(또는 베어 저장소)가 이를 찾을 수 없게 됩니다. 최근에 이동한 워크트리 내에서 `repair`를 실행하면 연결이 다시 설정됩니다. 연결된 워크트리를 여러 개 이동한 경우, 어느 워크트리에서든 각 트리의 새 `<path>`를 인수로 하여 `repair`를 실행하면 지정된 모든 경로에 대한 연결이 다시 설정됩니다.

    주 워크트리와 연결된 워크트리를 모두 수동으로 이동하거나 복사한 경우, 주 워크트리에서 각 연결된 워크트리의 새 `<path>`를 지정하여 `repair`를 실행하면 양방향의 모든 연결이 다시 설정됩니다.

`unlock`

:   워크트리의 잠금을 해제하여 정리, 이동 또는 삭제할 수 있게 합니다.

## 옵션

`-f`
`--force`

:   기본적으로 `add`는 `<commit-ish>`가 브랜치 이름이고 다른 워크트리에서 이미 체크아웃되어 있거나, `<path>`가 이미 어떤 워크트리에 할당되어 있지만 없는 경우(예: `<path>`를 수동으로 삭제한 경우) 새 워크트리 생성을 거부합니다. 이 옵션은 이러한 안전장치를 재정의합니다. 없지만 잠겨 있는 워크트리 경로를 추가하려면 `--force`를 두 번 지정합니다.

    `move`는 `--force`를 두 번 지정하지 않으면 잠긴 워크트리의 이동을 거부합니다. 대상이 이미 다른 워크트리에 할당되어 있지만 없는 경우(예: `<new-path>`를 수동으로 삭제한 경우) `--force`를 사용하면 이동을 진행할 수 있습니다. 대상이 잠겨 있으면 `--force`를 두 번 사용합니다.

    `remove`는 `--force`를 사용하지 않으면 깨끗하지 않은 워크트리의 제거를 거부합니다. 잠긴 워크트리를 제거하려면 `--force`를 두 번 지정합니다.

`-b <new-branch>`
`-B <new-branch>`

:   `add`와 함께 사용하면, `<commit-ish>`에서 시작하는 `<new-branch>`라는 새 브랜치를 생성하고 `<new-branch>`를 새 워크트리에 체크아웃합니다. `<commit-ish>`를 생략하면 기본값은 `HEAD`입니다. 기본적으로 `-b`는 브랜치가 이미 존재하면 새 브랜치 생성을 거부합니다. `-B`는 이 안전장치를 재정의하여 `<new-branch>`를 `<commit-ish>`로 재설정합니다.

`-d`
`--detach`

:   `add`와 함께 사용하면, 새 워크트리에서 `HEAD`를 분리합니다. [git-checkout(1)](git-checkout.md)의 "DETACHED HEAD"를 참고하세요.

`--checkout`
`--no-checkout`

:   기본적으로 `add`는 `<commit-ish>`를 체크아웃하지만, `--no-checkout`을 사용하면 희소 체크아웃 구성과 같은 사용자 지정을 위해 체크아웃을 하지 않게 할 수 있습니다. [git-read-tree(1)](git-read-tree.md)의 "Sparse checkout"을 참고하세요.

`--guess-remote`
`--no-guess-remote`

:   `<commit-ish>` 없이 `worktree add <path>`를 사용할 때, `HEAD`에서 새 브랜치를 생성하는 대신, 정확히 하나의 원격 저장소에 `<path>`의 기본 이름과 일치하는 추적 브랜치가 존재하면 그 원격 추적 브랜치를 새 브랜치의 기반으로 삼고, 원격 추적 브랜치를 새 브랜치의 "업스트림"으로 표시합니다. 일치하는 것이 여러 개이면 명령이 실패합니다. 일치하는 것이 없으면 `HEAD`에서 새 브랜치를 생성하는 방식으로 돌아갑니다.

    이는 `worktree.guessRemote` 구성 옵션을 사용하여 기본 동작으로 설정할 수도 있습니다.

`--relative-paths`
`--no-relative-paths`

:   상대 경로 또는 절대 경로(기본값)를 사용하여 워크트리를 연결합니다. `worktree.useRelativePaths` 구성 옵션을 재정의합니다. [git-config(1)](git-config.md)를 참고하세요.

    `repair`와 함께 사용하면, 링크가 올바르더라도 절대/상대 경로가 일치하지 않는 경우 연결 파일이 갱신됩니다.

`--track`
`--no-track`

:   새 브랜치를 생성할 때 `<commit-ish>`가 브랜치이면 이를 새 브랜치의 "업스트림"으로 표시합니다. `<commit-ish>`가 원격 추적 브랜치이면 이것이 기본값입니다. 자세한 내용은 [git-branch(1)](git-branch.md)의 `--track`을 참고하세요.

`--lock`

:   생성한 후 워크트리를 잠긴 상태로 유지합니다. 이는 `git worktree add` 다음에 `git worktree lock`을 실행하는 것과 같지만 경쟁 조건이 없습니다.

`-n`
`--dry-run`

:   `prune`과 함께 사용하면, 아무것도 제거하지 않고 무엇이 제거될지만 보고합니다.

`--orphan`

:   `add`와 함께 사용하면, 새 워크트리와 인덱스를 비우고, 워크트리를 `<new-branch>`라는 이름의 아직 태어나지 않은(unborn) 새 브랜치와 연결합니다.

`--porcelain`

:   `list`와 함께 사용하면, 스크립트에서 파싱하기 쉬운 형식으로 출력합니다. 이 형식은 Git 버전이 바뀌거나 사용자 구성이 달라도 안정적으로 유지됩니다. `-z`와 함께 사용하는 것이 좋습니다. 자세한 내용은 아래를 참고하세요.

`-z`

:   `list`에 `--porcelain`을 지정했을 때 각 줄을 줄바꿈 대신 *NUL*로 종료합니다. 이를 통해 워크트리 경로에 줄바꿈 문자가 포함되어 있어도 출력을 파싱할 수 있습니다.

`-q`
`--quiet`

:   `add`와 함께 사용하면, 피드백 메시지를 표시하지 않습니다.

`-v`
`--verbose`

:   `prune`과 함께 사용하면, 모든 제거를 보고합니다.

    `list`와 함께 사용하면, 워크트리에 대한 추가 정보를 출력합니다(아래 참고).

`--expire <time>`

:   `prune`과 함께 사용하면, `<time>`보다 오래된 경우에만 없어진 워크트리를 정리합니다.

    `list`와 함께 사용하면, 없어진 워크트리가 `<time>`보다 오래된 경우 정리 가능한 것으로 표시합니다.

`--reason <string>`

:   `lock` 또는 `add --lock`과 함께 사용하는, 워크트리를 잠근 이유에 대한 설명입니다.

`<worktree>`

:   워크트리는 상대 경로 또는 절대 경로로 식별할 수 있습니다.

    워크트리 경로의 마지막 경로 구성 요소가 워크트리 사이에서 고유하면, 이를 워크트리를 식별하는 데 사용할 수 있습니다. 예를 들어 `/abc/def/ghi`와 `/abc/def/ggg`에 워크트리가 두 개만 있다면, `ghi` 또는 `def/ghi`만으로도 앞의 워크트리를 가리키기에 충분합니다.

## 참조

여러 워크트리를 사용할 때 일부 참조는 모든 워크트리 사이에서 공유되지만, 다른 참조는 개별 워크트리에 고유합니다. 한 예가 `HEAD`로, 워크트리마다 다릅니다. 이 절에서는 공유 규칙과 한 워크트리의 참조에 다른 워크트리에서 접근하는 방법을 설명합니다.

일반적으로 모든 루트 참조와 의사 참조(pseudoref)는 워크트리별이고, `refs/`로 시작하는 모든 참조는 공유됩니다. 단, 다음 접두사를 가진 참조는 예외입니다.

- `refs/bisect/`
- `refs/rewritten/`
- `refs/worktree/`

이 목록은 앞으로 확장되지 않습니다. 새로운 워크트리별 참조는 `refs/worktree/` 아래에 생성됩니다.

워크트리별 참조도 두 가지 특수 경로인 `main-worktree`와 `worktrees`를 통해 다른 워크트리에서 접근할 수 있습니다. 전자는 주 워크트리의 워크트리별 참조에 접근할 수 있게 하고, 후자는 모든 연결된 워크트리에 접근할 수 있게 합니다.

예를 들어 `main-worktree/HEAD`와 `main-worktree/refs/bisect/good`은 각각 주 워크트리의 `HEAD`와 `refs/bisect/good`과 같은 값으로 해석됩니다. 마찬가지로 `worktrees/foo/HEAD`와 `worktrees/bar/refs/bisect/bad`는 `$GIT_COMMON_DIR/worktrees/foo/HEAD` 및 `$GIT_COMMON_DIR/worktrees/bar/refs/bisect/bad`와 같습니다.

참조에 접근할 때는 `$GIT_DIR` 내부를 직접 들여다보지 않는 것이 가장 좋습니다. 대신 참조를 올바르게 처리하는 [git-rev-parse(1)](git-rev-parse.md)나 [git-update-ref(1)](git-update-ref.md)와 같은 명령을 사용하세요.

## 구성 파일

기본적으로 저장소의 `config` 파일은 모든 워크트리에서 공유됩니다. 공통 구성 파일에 구성 변수 `core.bare` 또는 `core.worktree`가 있고 `extensions.worktreeConfig`가 비활성화되어 있으면, 이 변수들은 주 워크트리에만 적용됩니다.

워크트리별 구성을 사용하려면 `worktreeConfig` 확장을 켜면 됩니다. 예:

```text
$ git config extensions.worktreeConfig true
```

이 모드에서 워크트리별 구성은 `git rev-parse --git-path config.worktree`가 가리키는 경로에 저장됩니다. `git config --worktree`로 이 파일에 구성을 추가하거나 갱신할 수 있습니다. 이전 Git 버전은 이 확장이 있는 저장소에 대한 접근을 거부합니다.

이 파일에서는 `core.bare`와 `core.worktree`에 대한 예외가 없습니다. 이 변수들이 `$GIT_DIR/config`에 존재하면 주 워크트리의 `config.worktree`로 옮겨야 합니다. 이 기회에 모든 워크트리와 공유하고 싶지 않은 다른 구성도 검토하여 옮길 수 있습니다.

- `core.worktree`는 절대 공유해서는 안 됩니다.
- `core.bare`는 값이 `core.bare=true`이면 공유해서는 안 됩니다.
- `core.sparseCheckout`은 모든 워크트리에서 항상 희소 체크아웃을 사용한다고 확신하지 않는 한 공유해서는 안 됩니다.

자세한 내용은 [git-config(1)](git-config.md)의 `extensions.worktreeConfig` 문서를 참고하세요.

## 세부 정보 {#DETAILS}

각 연결된 워크트리는 저장소의 `$GIT_DIR/worktrees` 디렉터리에 전용 하위 디렉터리를 가집니다. 전용 하위 디렉터리의 이름은 보통 연결된 워크트리 경로의 기본 이름이며, 고유하게 만들기 위해 숫자가 덧붙을 수 있습니다. 예를 들어 `$GIT_DIR=/path/main/.git`일 때 `git worktree add /path/other/test-next next` 명령은 `/path/other/test-next`에 연결된 워크트리를 생성하고, `$GIT_DIR/worktrees/test-next` 디렉터리(`test-next`가 이미 사용 중이면 `$GIT_DIR/worktrees/test-next1`)도 생성합니다.

연결된 워크트리 내에서 `$GIT_DIR`은 이 전용 디렉터리(예제에서는 `/path/main/.git/worktrees/test-next`)를 가리키도록 설정되고, `$GIT_COMMON_DIR`은 주 워크트리의 `$GIT_DIR`(예: `/path/main/.git`)을 다시 가리키도록 설정됩니다. 이러한 설정은 연결된 워크트리의 최상위 디렉터리에 있는 `.git` 파일에서 이루어집니다.

`git rev-parse --git-path`를 통한 경로 해석은 경로에 따라 `$GIT_DIR` 또는 `$GIT_COMMON_DIR`을 사용합니다. 예를 들어 연결된 워크트리에서 `git rev-parse --git-path HEAD`는 `/path/main/.git/worktrees/test-next/HEAD`를 반환하고(`/path/other/test-next/.git/HEAD`나 `/path/main/.git/HEAD`가 아님), `git rev-parse --git-path refs/heads/master`는 `$GIT_COMMON_DIR`을 사용하여 `/path/main/.git/refs/heads/master`를 반환합니다. 이는 `refs/bisect`, `refs/worktree`, `refs/rewritten`을 제외한 참조가 모든 워크트리에서 공유되기 때문입니다.

자세한 내용은 [gitrepository-layout(5)](gitrepository-layout.md)를 참고하세요. 경험칙은 `$GIT_DIR` 내부의 무언가에 직접 접근해야 할 때 경로가 `$GIT_DIR`에 속하는지 `$GIT_COMMON_DIR`에 속하는지 어떤 가정도 하지 않는 것입니다. 최종 경로를 얻으려면 `git rev-parse --git-path`를 사용하세요.

연결된 워크트리를 수동으로 이동하면 해당 항목의 디렉터리에 있는 `gitdir` 파일을 갱신해야 합니다. 예를 들어 연결된 워크트리를 `/newpath/test-next`로 이동했고 그 `.git` 파일이 `/path/main/.git/worktrees/test-next`를 가리킨다면, `/path/main/.git/worktrees/test-next/gitdir`이 대신 `/newpath/test-next`를 참조하도록 갱신합니다. 더 좋은 방법은 `git worktree repair`를 실행하여 연결을 자동으로 다시 설정하는 것입니다.

`$GIT_DIR/worktrees` 항목이 정리되지 않게 하려면(항목의 워크트리가 휴대용 장치에 저장된 경우와 같은 일부 상황에서 유용할 수 있음) `git worktree lock` 명령을 사용합니다. 이 명령은 항목의 디렉터리에 `locked`라는 파일을 추가합니다. 이 파일에는 이유가 일반 텍스트로 포함됩니다. 예를 들어 연결된 워크트리의 `.git` 파일이 `/path/main/.git/worktrees/test-next`를 가리킨다면, `/path/main/.git/worktrees/test-next/locked`라는 파일이 `test-next` 항목이 정리되는 것을 막습니다. 자세한 내용은 [gitrepository-layout(5)](gitrepository-layout.md)를 참고하세요.

`extensions.worktreeConfig`가 활성화되어 있으면, 구성 파일 `.git/worktrees/<id>/config.worktree`는 `.git/config`를 읽은 다음에 읽습니다.

## 목록 출력 형식

`worktree list` 명령에는 두 가지 출력 형식이 있습니다. 기본 형식은 세부 정보를 여러 열로 한 줄에 표시합니다. 예:

```text
$ git worktree list
/path/to/bare-source            (bare)
/path/to/linked-worktree        abcd1234 [master]
/path/to/other-linked-worktree  1234abc  (detached HEAD)
```

이 명령은 각 워크트리의 상태에 따라 주석도 표시합니다. 이러한 주석은 다음과 같습니다.

- `locked`, 워크트리가 잠겨 있는 경우.
- `prunable`, `git worktree prune`으로 워크트리를 정리할 수 있는 경우.

```text
$ git worktree list
/path/to/linked-worktree    abcd1234 [master]
/path/to/locked-worktree    acbd5678 (brancha) locked
/path/to/prunable-worktree  5678abc  (detached HEAD) prunable
```

이러한 주석에는 이유가 있을 수도 있으며, 상세(verbose) 모드를 사용하여 볼 수 있습니다. 이 경우 주석은 들여쓰기된 다음 줄로 옮겨지고 그 뒤에 추가 정보가 표시됩니다.

```text
$ git worktree list --verbose
/path/to/linked-worktree              abcd1234 [master]
/path/to/locked-worktree-no-reason    abcd5678 (detached HEAD) locked
/path/to/locked-worktree-with-reason  1234abcd (brancha)
        locked: worktree path is mounted on a portable device
/path/to/prunable-worktree            5678abc1 (detached HEAD)
        prunable: gitdir file points to non-existent location
```

추가 정보가 있으면 주석이 다음 줄로 옮겨지고, 그렇지 않으면 워크트리 자체와 같은 줄에 그대로 있습니다.

### porcelain 형식

porcelain 형식은 어트리뷰트당 한 줄을 사용합니다. `-z`를 지정하면 줄이 줄바꿈 대신 NUL로 종료됩니다. 어트리뷰트는 공백 하나로 구분된 레이블과 값으로 나열됩니다. 불리언 어트리뷰트(`bare`와 `detached` 등)는 레이블로만 나열되며, 값이 true인 경우에만 존재합니다. 일부 어트리뷰트(`locked` 등)는 이유가 있는지에 따라 레이블로만 나열되거나 값과 함께 나열될 수 있습니다. 워크트리의 첫 번째 어트리뷰트는 항상 `worktree`이며, 빈 줄은 레코드의 끝을 나타냅니다. 예:

```text
$ git worktree list --porcelain
worktree /path/to/bare-source
bare

worktree /path/to/linked-worktree
HEAD abcd1234abcd1234abcd1234abcd1234abcd1234
branch refs/heads/master

worktree /path/to/other-linked-worktree
HEAD 1234abc1234abc1234abc1234abc1234abc1234a
detached

worktree /path/to/linked-worktree-locked-no-reason
HEAD 5678abc5678abc5678abc5678abc5678abc5678c
branch refs/heads/locked-no-reason
locked

worktree /path/to/linked-worktree-locked-with-reason
HEAD 3456def3456def3456def3456def3456def3456b
branch refs/heads/locked-with-reason
locked reason why is locked

worktree /path/to/linked-worktree-prunable
HEAD 1233def1234def1234def1234def1234def1234b
detached
prunable gitdir file points to non-existent location
```

`-z`를 사용하지 않으면 잠금 이유에 있는 줄바꿈과 같은 "특이한" 문자는 이스케이프되고, 이유 전체가 구성 변수 `core.quotePath`에 설명된 대로 따옴표 처리됩니다([git-config(1)](git-config.md) 참고). 예:

```text
$ git worktree list --porcelain
...
locked "reason\nwhy is locked"
...
```

## 예제

리팩터링 작업을 하는 도중에 상사가 들어와 무언가를 즉시 고치라고 요구합니다. 보통은 [git-stash(1)](git-stash.md)를 사용하여 변경 사항을 임시로 저장해 두겠지만, 작업 트리가 (새 파일, 이동한 파일, 제거한 파일, 여기저기 흩어진 자잘한 것들로) 너무 어수선한 상태라 그중 어느 것도 건드릴 위험을 감수하고 싶지 않습니다. 대신 임시로 연결된 워크트리를 생성하여 긴급 수정을 하고, 완료되면 제거한 다음, 이전의 리팩터링 작업을 재개합니다.

```text
$ git worktree add -b emergency-fix ../temp master
$ pushd ../temp
# ... hack hack hack ...
$ git commit -a -m 'emergency fix for boss'
$ popd
$ git worktree remove ../temp
```

## 구성

이 섹션에서 이 줄 아래의 모든 내용은 [git-config(1)](git-config.md) 문서에서 선별하여 포함한 것입니다. 내용은 그 문서에 있는 것과 같습니다.

`worktree.guessRemote`

:   브랜치가 지정되지 않고 `-b`, `-B`, `--detach` 중 어느 것도 사용되지 않으면, `git worktree add`는 기본적으로 HEAD에서 새 브랜치를 만듭니다. `worktree.guessRemote`가 true로 설정되어 있으면 `worktree add`는 이름이 새 브랜치 이름과 유일하게 일치하는 원격 추적 브랜치를 찾으려고 시도합니다. 그런 브랜치가 있으면 체크아웃하고 새 브랜치의 "업스트림"으로 설정합니다. 일치 항목이 여러 개 발견되면 명령이 실패합니다. 일치 항목을 찾을 수 없으면 현재 `HEAD`에서 새 브랜치를 만드는 동작으로 대체됩니다.

`worktree.useRelativePaths`

:   상대 경로("`true`"일 때) 또는 절대 경로("`false`"일 때)를 사용하여 워크트리를 연결합니다. 저장소와 워크트리가 서로 다른 위치나 환경 사이에서 이동될 수 있는 구성에서 특히 유용합니다. 기본값은 "`false`"입니다.

    `worktree.useRelativePaths`를 "`true`"로 설정하면 `extensions.relativeWorktrees` 구성([git-config(1)](git-config.md) 참고)도 활성화되므로, 이전 버전의 Git과 호환되지 않게 됩니다.

## 버그

일반적으로 다중 체크아웃은 아직 실험적이며, 서브모듈 지원은 불완전합니다. 상위 프로젝트를 여러 번 체크아웃하는 것은 권장하지 않습니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
