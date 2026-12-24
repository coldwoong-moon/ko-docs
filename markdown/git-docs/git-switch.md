<!-- 원문: https://git-scm.com/docs/git-switch | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-switch(1)

## 이름

git-switch - 브랜치 전환하기

## 개요

```text
git switch [<options>] [--no-guess] <branch>
git switch [<options>] --detach [<start-point>]
git switch [<options>] (-c|-C) <new-branch> [<start-point>]
git switch [<options>] --orphan <new-branch>
```

## 설명

지정된 브랜치로 전환합니다. 작업 트리와 인덱스가 브랜치와 일치하도록 갱신됩니다. 모든 새 커밋은 이 브랜치의 끝에 추가됩니다.

선택적으로 전환과 함께 `-c`, `-C`로 새 브랜치를 생성하거나, 같은 이름의 원격 브랜치에서 자동으로 새 브랜치를 생성하거나(`--guess` 참고), `--detach`로 작업 트리를 모든 브랜치에서 분리할 수 있습니다.

브랜치를 전환하는 데 깨끗한 인덱스와 작업 트리(즉, `HEAD`와 비교하여 차이가 없는 상태)가 필요하지는 않습니다. 그러나 `--discard-changes`나 `--merge`로 달리 지시하지 않는 한, 작업으로 인해 로컬 변경 사항이 손실되면 작업이 중단됩니다.

## 옵션

`<branch>`

:   전환할 브랜치입니다.

`<new-branch>`

:   새 브랜치의 이름입니다.

`<start-point>`

:   새 브랜치의 시작 지점입니다. `<start-point>`를 지정하면 현재 `HEAD`가 가리키는 곳이 아닌 이력의 다른 지점을 기반으로 브랜치를 생성할 수 있습니다. (`--detach`의 경우에는 다른 지점을 살펴보고 그 지점에서 분리할 수 있습니다.)

    `@{-<N>}` 구문을 사용하여 `git switch` 또는 `git checkout` 작업으로 전환한 `<N>`번째 이전 브랜치/커밋을 참조할 수 있습니다. `@{-1}`과 동의어인 `-`를 지정할 수도 있습니다. 이는 두 브랜치 사이를 빠르게 전환하거나 실수로 전환한 브랜치를 되돌리는 데 자주 사용됩니다.

    특별한 경우로, `<rev-a>`와 `<rev-b>`의 병합 기준이 정확히 하나이면 그 병합 기준을 나타내는 단축 표기로 `<rev-a>...<rev-b>`를 사용할 수 있습니다. `<rev-a>`와 `<rev-b>` 중 최대 하나를 생략할 수 있으며, 이 경우 생략한 쪽의 기본값은 `HEAD`입니다.

`-c <new-branch>`
`--create <new-branch>`

:   브랜치로 전환하기 전에 `<start-point>`에서 시작하는 `<new-branch>`라는 새 브랜치를 생성합니다. 이는 다음과 트랜잭션적으로 동등합니다.

    ```text
    $ git branch <new-branch>
    $ git switch <new-branch>
    ```

    즉, `git switch`가 성공하지 않으면 브랜치가 재설정/생성되지 않습니다(예를 들어 브랜치가 다른 워크트리에서 사용 중이면 현재 브랜치가 그대로 유지될 뿐 아니라, 해당 브랜치도 시작 지점으로 재설정되지 않습니다).

`-C <new-branch>`
`--force-create <new-branch>`

:   `--create`와 비슷하지만, `<new-branch>`가 이미 존재하면 `<start-point>`로 재설정합니다. 이는 다음의 편리한 단축 방법입니다.

    ```text
    $ git branch -f _<new-branch>_
    $ git switch _<new-branch>_
    ```

`-d`
`--detach`

:   살펴보거나 버려도 되는 실험을 하기 위해 커밋으로 전환합니다. 자세한 내용은 [git-checkout(1)](git-checkout.md)의 "DETACHED HEAD" 절을 참고하세요.

`--guess`
`--no-guess`

:   `<branch>`를 찾을 수 없지만 정확히 하나의 원격 저장소(`<remote>`라고 하겠습니다)에 이름이 일치하는 추적 브랜치가 있으면 다음과 동일하게 처리합니다.

    ```text
    $ git switch -c <branch> --track <remote>/<branch>
    ```

    브랜치가 여러 원격 저장소에 있고 그중 하나가 `checkout.defaultRemote` 구성 변수로 지정되어 있으면, `<branch>`가 모든 원격 저장소에 걸쳐 고유하지 않더라도 모호성을 해소하기 위해 그 원격 저장소를 사용합니다. `<branch>`가 모호하지만 *origin* 원격 저장소에 존재하는 경우 항상 거기에서 원격 브랜치를 체크아웃하려면 예를 들어 `checkout.defaultRemote=origin`으로 설정하세요. [git-config(1)](git-config.md)의 `checkout.defaultRemote`도 참고하세요.

    `--guess`가 기본 동작입니다. 비활성화하려면 `--no-guess`를 사용합니다.

    기본 동작은 `checkout.guess` 구성 변수로 설정할 수 있습니다.

`-f`
`--force`

:   `--discard-changes`의 별칭입니다.

`--discard-changes`

:   인덱스나 작업 트리가 `HEAD`와 다르더라도 진행합니다. 인덱스와 작업 트리 모두 전환 대상과 일치하도록 복원됩니다. `--recurse-submodules`를 지정하면 서브모듈 내용도 전환 대상과 일치하도록 복원됩니다. 이 옵션은 로컬 변경 사항을 버리는 데 사용됩니다.

`-m`
`--merge`

:   현재 브랜치와 전환하려는 브랜치 사이에 차이가 있는 하나 이상의 파일에 로컬 수정 사항이 있으면, 이 명령은 보통 수정 사항을 맥락 안에서 보존하기 위해 브랜치 전환을 거부합니다. 그러나 이 옵션을 사용하면 충돌하는 로컬 변경 사항이 전환 전에 자동으로 스태시되고 이후에 다시 적용됩니다. 로컬 변경 사항이 브랜치 간의 차이와 겹치지 않으면 스태시하지 않고 전환을 진행합니다. 스태시를 다시 적용할 때 충돌이 발생하면 해당 항목이 스태시 목록에 저장됩니다. 충돌을 해결하고 완료되면 `git stash drop`을 실행하거나, 작업 트리를 정리한 후(예: `git reset --hard`) 나중에 `git stash pop`을 실행하여 변경 사항을 다시 적용하세요.

`--conflict=<style>`

:   위의 `--merge` 옵션과 같지만, `merge.conflictStyle` 구성 변수를 재정의하여 충돌하는 헝크가 표시되는 방식을 변경합니다. 가능한 값은 `merge`(기본값), `diff3`, `zdiff3`입니다.

`-q`
`--quiet`

:   조용한 모드로, 피드백 메시지를 숨깁니다.

`--progress`
`--no-progress`

:   `--quiet`를 지정하지 않으면, 표준 오류 스트림이 터미널에 연결되어 있을 때 기본적으로 진행 상태가 표준 오류 스트림에 보고됩니다. 이 플래그는 `--quiet`와 관계없이, 터미널에 연결되어 있지 않더라도 진행 상황 보고를 활성화합니다.

`-t`
`--track[ (direct|inherit)]`

:   새 브랜치를 생성할 때 "업스트림" 구성을 설정합니다. `-c`를 함의합니다. 자세한 내용은 [git-branch(1)](git-branch.md)의 `--track`을 참고하세요.

    `-c` 옵션을 지정하지 않으면, 해당 원격 저장소에 구성된 refspec의 로컬 부분을 살펴본 다음 "\*"까지의 앞부분을 제거하여 원격 추적 브랜치에서 새 브랜치의 이름을 유도합니다. 이렇게 하면 `origin/hack`(또는 `remotes/origin/hack`, 심지어 `refs/remotes/origin/hack`)에서 브랜치를 만들 때 로컬 브랜치로 `hack`을 사용하게 됩니다. 주어진 이름에 슬래시가 없거나 위의 추측 결과가 빈 이름이면 추측은 중단됩니다. 이런 경우 `-c`로 이름을 명시적으로 지정할 수 있습니다.

`--no-track`

:   `branch.autoSetupMerge` 구성 변수가 true이더라도 "업스트림" 구성을 설정하지 않습니다.

`--orphan <new-branch>`

:   `<new-branch>`라는 이름의 아직 태어나지 않은(unborn) 새 브랜치를 생성합니다. 추적 중인 모든 파일이 제거됩니다.

`--ignore-other-worktrees`

:   원하는 참조가 다른 워크트리에서 이미 체크아웃되어 있으면 `git switch`는 거부합니다. 이 옵션은 그럼에도 참조를 체크아웃하게 합니다. 즉, 둘 이상의 워크트리가 참조를 보유할 수 있습니다.

`--recurse-submodules`
`--no-recurse-submodules`

:   `--recurse-submodules`를 사용하면 상위 프로젝트에 기록된 커밋에 따라 모든 활성 서브모듈의 내용을 갱신합니다. 아무것도 사용하지 않거나 `--no-recurse-submodules`를 사용하면 서브모듈 작업 트리가 갱신되지 않습니다. [git-submodule(1)](git-submodule.md)과 마찬가지로 서브모듈의 `HEAD`를 분리합니다.

## 예제

다음 명령은 "master" 브랜치로 전환합니다.

```text
$ git switch master
```

잘못된 브랜치에서 작업한 후 올바른 브랜치로 전환하려면 다음을 사용합니다.

```text
$ git switch mytopic
```

그러나 "잘못된" 브랜치와 올바른 "mytopic" 브랜치는 로컬에서 수정한 파일이 서로 다를 수 있으며, 이 경우 위의 전환은 다음과 같이 실패합니다.

```text
$ git switch mytopic
error: You have local changes to 'frotz'; not switching branches.
```

명령에 `-m` 플래그를 지정하면 로컬 변경을 새 브랜치로 가져갈 수 있습니다.

```text
$ git switch -m mytopic
Applied autostash.
Switched to branch 'mytopic'
The following paths have local changes:
M       frotz
```

전환 후 로컬 수정이 다시 적용되며 인덱스 파일에는 등록되지 *않으므로*, `git diff`는 새 브랜치의 끝 이후에 어떤 변경을 했는지 보여 줍니다.

mytopic으로 전환하기 전의 이전 브랜치(즉, "master" 브랜치)로 다시 전환하려면 다음과 같이 합니다.

```text
$ git switch -
```

어떤 커밋에서든 새 브랜치를 만들어 나갈 수 있습니다. 예를 들어 "`HEAD~3`"으로 전환하고 "`fixup`" 브랜치를 생성합니다.

```text
$ git switch -c fixup HEAD~3
Switched to a new branch 'fixup'
```

같은 이름의 원격 브랜치에서 새 브랜치를 시작하려면 다음과 같이 합니다.

```text
$ git switch new-topic
Branch `new-topic` set up to track remote branch `new-topic` from `origin`
Switched to a new branch `new-topic`
```

새 브랜치를 생성하지 않고 임시로 살펴보거나 실험하기 위해 커밋 `HEAD~3`을 체크아웃하려면 다음과 같이 합니다.

```text
$ git switch --detach HEAD~3
HEAD is now at 9fc9555312 Merge branch 'cc/shared-index-permbits'
```

작업한 내용이 보관할 가치가 있다고 판명되면, 언제든지 (다른 곳으로 전환하지 않고) 새 이름을 만들 수 있습니다.

```text
$ git switch -c good-surprises
```

## 구성

이 섹션에서 이 줄 아래의 모든 내용은 [git-config(1)](git-config.md) 문서에서 선별하여 포함한 것입니다. 내용은 그 문서에 있는 것과 같습니다.

`checkout.defaultRemote`

:   `git checkout <something>`이나 `git switch <something>`을 실행할 때 원격 저장소가 하나뿐이면, 예를 들어 `origin/<something>`을 체크아웃하고 추적하는 것으로 암묵적으로 대체될 수 있습니다. `<something>` 참조가 있는 원격 저장소가 둘 이상이 되면 이 기능은 바로 동작하지 않습니다. 이 설정을 사용하면 모호함을 해소할 때 항상 우선할 원격 저장소의 이름을 설정할 수 있습니다. 일반적인 사용 사례는 `origin`으로 설정하는 것입니다.

    현재 이 설정은 `git checkout <something>`이나 `git switch <something>`이 다른 원격 저장소의 `<something>` 브랜치를 체크아웃할 때 [git-switch(1)](#)와 [git-checkout(1)](git-checkout.md)이 사용하고, `git worktree add`가 원격 브랜치를 가리킬 때 [git-worktree(1)](git-worktree.md)가 사용합니다. 앞으로 체크아웃과 비슷한 다른 명령이나 기능에도 사용될 수 있습니다.

`checkout.guess`

:   `git checkout`과 `git switch`의 `--guess` 또는 `--no-guess` 옵션의 기본값을 제공합니다. [git-switch(1)](#)와 [git-checkout(1)](git-checkout.md)을 참고하세요.

`checkout.workers`

:   작업 트리를 업데이트할 때 사용할 병렬 워커의 수입니다. 기본값은 1, 즉 순차 실행입니다. 1보다 작은 값으로 설정하면 Git은 사용 가능한 논리 코어 수만큼 워커를 사용합니다. 이 설정과 `checkout.thresholdForParallelism`은 체크아웃을 수행하는 모든 명령에 영향을 줍니다. 예: checkout, clone, reset, sparse-checkout 등.

    !!! note "Note"

        병렬 체크아웃은 보통 SSD에 있거나 NFS를 통해 접근하는 저장소에서 더 나은 성능을 냅니다. 회전 디스크에 있는 저장소나 코어 수가 적은 컴퓨터에서는 기본값인 순차 체크아웃이 더 나은 경우가 많습니다. 저장소의 크기와 압축 수준도 병렬 버전의 성능에 영향을 줄 수 있습니다.

`checkout.thresholdForParallelism`

:   적은 수의 파일로 병렬 체크아웃을 실행하면 하위 프로세스 생성과 프로세스 간 통신의 비용이 병렬화로 얻는 이득보다 클 수 있습니다. 이 설정으로 병렬 체크아웃을 시도할 최소 파일 수를 정의할 수 있습니다. 기본값은 100입니다.

## 함께 보기

[git-checkout(1)](git-checkout.md), [git-branch(1)](git-branch.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
