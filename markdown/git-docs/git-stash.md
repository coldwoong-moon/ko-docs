<!-- 원문: https://git-scm.com/docs/git-stash | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-stash(1)

## 이름

git-stash - 변경 사항이 있는 작업 디렉터리의 변경 내용을 스태시에 보관하기

## 개요

```text
git stash list [<log-options>]
git stash show [-u | --include-untracked | --only-untracked] [<diff-options>] [<stash>]
git stash drop [-q | --quiet] [<stash>]
git stash pop [--index] [-q | --quiet] [<stash>]
git stash apply [--index] [-q | --quiet] [--label-ours=<label>] [--label-theirs=<label>] [--label-base=<label>] [<stash>]
git stash branch <branchname> [<stash>]
git stash [push] [-p | --patch] [-S | --staged] [-k | --[no-]keep-index] [-q | --quiet]
	     [-u | --include-untracked] [-a | --all] [(-m | --message) <message>]
	     [--pathspec-from-file=<file> [--pathspec-file-nul]]
	     [--] [<pathspec>…]
git stash clear
git stash create [<message>]
git stash store [(-m | --message) <message>] [-q | --quiet] <commit>
git stash export (--print | --to-ref <ref>) [<stash>…]
git stash import <commit>
```

## 설명

작업 디렉터리와 인덱스의 현재 상태를 기록하되 깨끗한 작업 디렉터리로 돌아가고 싶을 때 `git stash`를 사용합니다. 이 명령은 로컬 수정 사항을 따로 저장하고 작업 디렉터리를 `HEAD` 커밋과 일치하도록 되돌립니다.

이 명령으로 보관한 수정 사항은 `git stash list`로 나열하고, `git stash show`로 살펴보고, `git stash apply`로 (다른 커밋 위에도) 복원할 수 있습니다. 인수 없이 `git stash`를 호출하는 것은 `git stash push`와 같습니다. 스태시는 기본적으로 "WIP on `<branchname>` …"으로 나열되지만, 만들 때 명령줄에서 더 자세한 메시지를 지정할 수 있습니다.

가장 최근에 만든 스태시는 `refs/stash`에 저장됩니다. 더 오래된 스태시는 이 참조의 reflog에서 찾을 수 있으며, 일반적인 reflog 구문으로 이름을 지정할 수 있습니다(예: `stash@{0}`은 가장 최근에 만든 스태시, `stash@{1}`은 그 이전 스태시이며, `stash@{2.hours.ago}`도 가능합니다). 스태시 인덱스만 지정하여 스태시를 참조할 수도 있습니다(예: 정수 `<n>`은 `stash@{<n>}`과 같음).

## 명령

`push [-p | --patch] [-S | --staged] [-k | --[no-]keep-index] [-u | --include-untracked] [ -a | --all] [-q | --quiet] [(-m|--message) <message>] [--pathspec-from-file=<file> [--pathspec-file-nul]] [--] [<pathspec>...]`

:   로컬 수정 사항을 새로운 *스태시 항목*에 저장하고, (작업 트리와 인덱스에서) `HEAD`로 되돌립니다. `<message>` 부분은 선택 사항이며, 보관된 상태에 대한 설명을 제공합니다.

    스냅샷을 빠르게 만들려면 "push"를 생략할 수 있습니다. 이 모드에서는 철자가 잘못된 하위 명령이 원하지 않는 스태시 항목을 만드는 것을 방지하기 위해, pathspec 요소는 이중 하이픈 `--` 뒤에만 허용됩니다.

`save [-p | --patch] [-S | --staged] [-k | --[no-]keep-index] [-u | --include-untracked] [-a | --all] [-q | --quiet] [<message>]`

:   이 옵션은 사용 중단되었으며 *git stash push*를 사용하는 것이 좋습니다. pathspec을 받을 수 없다는 점에서 "stash push"와 다릅니다. 대신 옵션이 아닌 모든 인수를 이어 붙여 스태시 메시지를 만듭니다.

`list [<log-options>]`

:   현재 가지고 있는 스태시 항목을 나열합니다. 각 *스태시 항목*은 이름(예: `stash@{0}`은 가장 최근 항목, `stash@{1}`은 그 이전 항목 등), 항목을 만들 당시의 현재 브랜치 이름, 항목의 기반이 된 커밋에 대한 짧은 설명과 함께 나열됩니다.

    ```text
    stash@{0}: WIP on submit: 6ebd0e2... Update git-stash documentation
    stash@{1}: On master: 9cc0589... Add git-stash
    ```

    이 명령은 무엇을 어떻게 표시할지 제어하기 위해 *git log* 명령에 적용할 수 있는 옵션을 받습니다. [git-log(1)](git-log.md)를 참고하세요.

`show [-u | --include-untracked | --only-untracked] [<diff-options>] [<stash>]`

:   스태시 항목에 기록된 변경 사항을, 보관된 내용과 스태시 항목이 처음 만들어졌을 당시의 커밋 사이의 diff로 표시합니다. 기본적으로 이 명령은 diffstat을 표시하지만, *git diff*가 아는 모든 형식을 받습니다(예: 두 번째로 최근의 항목을 패치 형식으로 보려면 `git stash show -p stash@{1}`). `<diff-option>`을 제공하지 않으면 기본 동작은 `stash.showStat`과 `stash.showPatch` 구성 변수에 따라 결정됩니다. `stash.showIncludeUntracked`를 사용하여 `--include-untracked`를 기본적으로 활성화할지 설정할 수도 있습니다.

`pop [--index] [-q | --quiet] [<stash>]`

:   스태시 목록에서 보관된 상태 하나를 제거하고 현재 작업 트리 상태 위에 적용합니다. 즉, `git stash push`의 반대 작업을 수행합니다. 작업 디렉터리는 인덱스와 일치해야 합니다.

    상태를 적용할 때 충돌로 실패할 수 있으며, 이 경우 스태시 목록에서 제거되지 않습니다. 충돌을 직접 해결한 후 `git stash drop`을 수동으로 호출해야 합니다.

`apply [--index] [-q | --quiet] [<stash>]`

:   `pop`과 비슷하지만 스태시 목록에서 상태를 제거하지 않습니다. `pop`과 달리 `<stash>`는 `stash push` 또는 `stash create`로 만든 커밋처럼 보이는 모든 커밋일 수 있습니다.

`branch <branchname> [<stash>]`

:   `<stash>`가 원래 만들어진 커밋에서 시작하는 `<branchname>`이라는 새 브랜치를 생성하고 체크아웃한 다음, `<stash>`에 기록된 변경 사항을 새 작업 트리와 인덱스에 적용합니다. 이 작업이 성공하고 `<stash>`가 `stash@{<revision>}` 형식의 참조이면 `<stash>`를 삭제합니다.

    `git stash push`를 실행했던 브랜치가 많이 변경되어 `git stash apply`가 충돌로 실패하는 경우에 유용합니다. 스태시 항목은 `git stash`를 실행할 당시 HEAD였던 커밋 위에 적용되므로, 원래 보관된 상태를 충돌 없이 복원합니다.

`clear`

:   모든 스태시 항목을 제거합니다. 이후 해당 항목은 정리(pruning) 대상이 되며 복구가 불가능할 수 있습니다(가능한 전략은 아래의 [*EXAMPLES*](#EXAMPLES) 참고).

`drop [-q | --quiet] [<stash>]`

:   스태시 항목 목록에서 스태시 항목 하나를 제거합니다.

`create`

:   스태시 항목(일반 커밋 객체임)을 생성하고 참조 네임스페이스 어디에도 저장하지 않은 채 객체 이름을 반환합니다. 스크립트에서 유용하게 사용하기 위한 것입니다. 아마 사용하려는 명령은 이것이 아닐 것입니다. 위의 "push"를 참고하세요.

`store`

:   *git stash create*로 만든 주어진 스태시(참조되지 않는 병합 커밋)를 스태시 참조에 저장하고 스태시 reflog를 갱신합니다. 스크립트에서 유용하게 사용하기 위한 것입니다. 아마 사용하려는 명령은 이것이 아닐 것입니다. 위의 "push"를 참고하세요.

`export ( --print | --to-ref <ref> ) [<stash>...]`

:   지정된 스태시(지정하지 않으면 모든 스태시)를 커밋 체인으로 내보냅니다. 이 커밋 체인은 일반적인 페치 및 푸시 메커니즘으로 전송한 다음 `import` 하위 명령으로 가져올 수 있습니다.

`import <commit>`

:   `export`로 만든 것이어야 하는 지정된 커밋에서 지정된 스태시를 가져와 스태시 목록에 추가합니다. 기존 스태시를 대체하려면 먼저 `clear`를 사용합니다.

## 옵션

`-a`
`--all`

:   이 옵션은 `push`와 `save` 명령에만 유효합니다.

    무시된 파일과 추적되지 않는 파일도 모두 보관한 다음 `git clean`으로 정리합니다.

`-u`
`--include-untracked`
`--no-include-untracked`

:   `push`와 `save` 명령과 함께 사용하면 추적되지 않는 파일도 모두 보관한 다음 `git clean`으로 정리합니다.

    `show` 명령과 함께 사용하면 스태시 항목의 추적되지 않는 파일을 diff의 일부로 표시합니다.

`--only-untracked`

:   이 옵션은 `show` 명령에만 유효합니다.

    스태시 항목의 추적되지 않는 파일만 diff의 일부로 표시합니다.

`--index`

:   이 옵션은 `pop`과 `apply` 명령에만 유효합니다.

    작업 트리의 변경 사항뿐 아니라 인덱스의 변경 사항도 복원하려고 시도합니다. 그러나 충돌이 있으면 실패할 수 있습니다(충돌은 인덱스에 저장되므로 그곳에 변경 사항을 원래대로 적용할 수 없습니다).

`--label-ours=<label>`
`--label-theirs=<label>`
`--label-base=<label>`

:   이 옵션들은 `apply` 명령에만 유효합니다.

    충돌 표시에 기본값인 "Updated upstream", "Stashed changes", "Stash base" 대신 주어진 레이블을 사용합니다. `--label-base`는 merge.conflictStyle=diff3인 경우에만 효과가 있습니다.

`-k`
`--keep-index`
`--no-keep-index`

:   이 옵션은 `push`와 `save` 명령에만 유효합니다.

    인덱스에 이미 추가된 모든 변경 사항은 그대로 유지됩니다.

`-p`
`--patch`

:   이 옵션은 `push`와 `save` 명령에만 유효합니다.

    HEAD와 작업 트리 사이의 diff에서 스태시할 헝크를 대화형으로 선택합니다. 스태시 항목은 그 인덱스 상태가 저장소의 인덱스 상태와 같고, 워크트리에는 대화형으로 선택한 변경 사항만 포함되도록 구성됩니다. 그런 다음 선택한 변경 사항은 워크트리에서 되돌려집니다. `--patch` 모드를 조작하는 방법은 [git-add(1)](git-add.md)의 “Interactive Mode” 절을 참고하세요.

    `--patch` 옵션은 `--keep-index`를 함의합니다. 이를 재정의하려면 `--no-keep-index`를 사용합니다.

`-U<n>`
`--unified=<n>`

:   `<n>`줄의 컨텍스트로 diff를 생성합니다. 컨텍스트 줄 수의 기본값은 `diff.context`이며, 이 구성 변수가 설정되어 있지 않으면 3입니다. (`<n>` 없는 `-U`는 역사적인 우연으로 `-p`의 동의어로 조용히 허용됩니다.)

`--inter-hunk-context=<n>`

:   지정한 `<number>`줄까지 diff 헝크 사이의 컨텍스트를 표시하여, 서로 가까운 헝크들을 합칩니다. 기본값은 `diff.interHunkContext`이며, 이 구성 옵션이 설정되어 있지 않으면 0입니다.

`-S`
`--staged`

:   이 옵션은 `push`와 `save` 명령에만 유효합니다.

    현재 스테이징된 변경 사항만 스태시합니다. 기본적인 `git commit`과 비슷하지만, 상태가 현재 브랜치가 아니라 스태시에 커밋된다는 점이 다릅니다.

    `--patch` 옵션은 이 옵션보다 우선합니다.

`--pathspec-from-file=<file>`

:   이 옵션은 `push` 명령에만 유효합니다.

    pathspec을 명령줄 인수 대신 `<file>`로 전달합니다. `<file>`이 정확히 `-`이면 표준 입력을 사용합니다. pathspec 요소는 LF 또는 CR/LF로 구분됩니다. pathspec 요소는 구성 변수 `core.quotePath`에 설명된 대로 따옴표로 묶을 수 있습니다([git-config(1)](git-config.md) 참고). `--pathspec-file-nul`과 전역 `--literal-pathspecs`도 참고하세요.

`--pathspec-file-nul`

:   이 옵션은 `push` 명령에만 유효합니다.

    `--pathspec-from-file`과 함께 사용할 때만 의미가 있습니다. pathspec 요소는 NUL 문자로 구분되며, 다른 모든 문자는 문자 그대로 취급됩니다(줄바꿈과 따옴표 포함).

`-q`
`--quiet`

:   이 옵션은 `apply`, `drop`, `pop`, `push`, `save`, `store` 명령에만 유효합니다.

    조용히 동작하며 피드백 메시지를 표시하지 않습니다.

`--print`

:   이 옵션은 `export` 명령에만 유효합니다.

    내보낸 스태시를 나타내는 커밋 체인을 참조 네임스페이스 어디에도 저장하지 않고 생성하여 객체 ID를 표준 출력에 출력합니다. 스크립트용으로 설계되었습니다.

`--to-ref`

:   이 옵션은 `export` 명령에만 유효합니다.

    내보낸 스태시를 나타내는 커밋 체인을 생성하여 지정된 참조에 저장합니다.

`--`

:   이 옵션은 `push` 명령에만 유효합니다.

    모호함을 없애기 위해 pathspec과 옵션을 구분합니다.

`<pathspec>...`

:   이 옵션은 `push` 명령에만 유효합니다.

    새 스태시 항목은 pathspec과 일치하는 파일에 대해서만 수정된 상태를 기록합니다. 그런 다음 해당 파일에 대해서만 인덱스 항목과 작업 트리 파일을 HEAD의 상태로 되돌리고, pathspec과 일치하지 않는 파일은 그대로 둡니다.

    자세한 내용은 [gitglossary(7)](gitglossary.md)의 *pathspec* 항목을 참고하세요.

`<stash>`

:   이 옵션은 `apply`, `branch`, `drop`, `pop`, `show`, `export` 명령에만 유효합니다.

    `stash@{<revision>}` 형식의 참조입니다. `<stash>`를 지정하지 않으면 가장 최근의 스태시로 간주합니다(즉, `stash@{0}`).

## 논의

스태시 항목은 커밋으로 표현됩니다. 이 커밋의 트리는 작업 디렉터리의 상태를 기록하며, 첫 번째 부모는 항목을 만들 당시 `HEAD`에 있던 커밋입니다. 두 번째 부모의 트리는 항목을 만들 당시 인덱스의 상태를 기록하며, `HEAD` 커밋의 자식으로 만들어집니다. 조상 그래프는 다음과 같습니다.

```text
       .----W
      /    /
-----H----I
```

여기서 `H`는 `HEAD` 커밋, `I`는 인덱스의 상태를 기록하는 커밋, `W`는 작업 트리의 상태를 기록하는 커밋입니다.

## 예제 {#EXAMPLES}

변경 사항이 있는 트리로 풀하기

:   어떤 작업을 하는 도중에, 하고 있는 일과 관련이 있을 수 있는 변경 사항이 업스트림에 있다는 것을 알게 됩니다. 로컬 변경 사항이 업스트림의 변경 사항과 충돌하지 않으면 간단한 `git pull`로 계속 진행할 수 있습니다.

    그러나 로컬 변경 사항이 업스트림 변경 사항과 충돌하여 `git pull`이 변경 사항을 덮어쓰기를 거부하는 경우가 있습니다. 이런 경우에는 다음과 같이 변경 사항을 스태시에 보관하고, 풀을 수행한 다음, 스태시를 해제할 수 있습니다.

    ```text
    $ git pull
     ...
    file foobar not up to date, cannot merge.
    $ git stash
    $ git pull
    $ git stash pop
    ```

중단된 작업 흐름

:   어떤 작업을 하는 도중에 상사가 들어와 무언가를 즉시 고치라고 요구합니다. 전통적으로는 다음과 같이 임시 브랜치에 커밋하여 변경 사항을 저장해 두고, 원래 브랜치로 돌아가 긴급 수정을 합니다.

    ```text
    # ... hack hack hack ...
    $ git switch -c my_wip
    $ git commit -a -m "WIP"
    $ git switch master
    $ edit emergency fix
    $ git commit -a -m "Fix in a hurry"
    $ git switch my_wip
    $ git reset --soft HEAD^
    # ... continue hacking ...
    ```

    *git stash*를 사용하면 위의 과정을 다음과 같이 단순화할 수 있습니다.

    ```text
    # ... hack hack hack ...
    $ git stash
    $ edit emergency fix
    $ git commit -a -m "Fix in a hurry"
    $ git stash pop
    # ... continue hacking ...
    ```

부분 커밋 테스트하기

:   작업 트리의 변경 사항으로 둘 이상의 커밋을 만들고, 커밋하기 전에 각 변경 사항을 테스트하려는 경우 `git stash push --keep-index`를 사용할 수 있습니다.

    ```text
    # ... hack hack hack ...
    $ git add --patch foo            # add just first part to the index
    $ git stash push --keep-index    # save all other changes to the stash
    $ edit/build/test first part
    $ git commit -m 'First part'     # commit fully tested change
    $ git stash pop                  # prepare to work on all other changes
    # ... repeat above five steps until one commit remains ...
    $ edit/build/test remaining parts
    $ git commit foo -m 'Remaining parts'
    ```

관련 없는 변경 사항을 나중에 사용하기 위해 저장하기

:   대규모 변경 작업을 하는 도중에 잊지 않고 고치고 싶은 관련 없는 문제를 발견하면, 변경을 수행하고 스테이징한 다음 `git stash push --staged`를 사용하여 나중에 사용할 수 있도록 스태시에 보관할 수 있습니다. 이는 스테이징된 변경 사항을 커밋하는 것과 비슷하지만, 커밋이 현재 브랜치가 아니라 스태시에 들어간다는 점이 다릅니다.

    ```text
    # ... hack hack hack ...
    $ git add --patch foo           # add unrelated changes to the index
    $ git stash push --staged       # save these changes to the stash
    # ... hack hack hack, finish current changes ...
    $ git commit -m 'Massive'       # commit fully tested changes
    $ git switch fixup-branch       # switch to another branch
    $ git stash pop                 # to finish work on the saved changes
    ```

실수로 비우거나 삭제한 스태시 항목 복구하기

:   실수로 스태시 항목을 삭제(drop)하거나 비우면(clear) 일반적인 안전 메커니즘으로는 복구할 수 없습니다. 그러나 다음 명령을 사용하면 저장소에 아직 남아 있지만 더 이상 도달할 수 없는 스태시 항목의 목록을 얻을 수 있습니다.

    ```text
    git fsck --unreachable |
    grep commit | cut -d\  -f3 |
    xargs git log --merges --no-walk --grep=WIP
    ```

## 구성

이 섹션에서 이 줄 아래의 모든 내용은 [git-config(1)](git-config.md) 문서에서 선별하여 포함한 것입니다. 내용은 그 문서에 있는 것과 같습니다.

`stash.index`

:   true로 설정하면 `git stash apply`와 `git stash pop`은 `--index`가 지정된 것처럼 동작합니다. 기본값은 false입니다.

`stash.showIncludeUntracked`

:   true로 설정하면 `git stash show` 명령이 스태시 항목의 추적되지 않는 파일을 표시합니다. 기본값은 false입니다.

`stash.showPatch`

:   true로 설정하면 옵션 없는 `git stash show` 명령이 스태시 항목을 패치 형식으로 표시합니다. 기본값은 false입니다.

`stash.showStat`

:   true로 설정하면 옵션 없는 `git stash show` 명령이 스태시 항목의 diffstat을 표시합니다. 기본값은 true입니다.

## 종료 상태

`git stash` 하위 명령은 성공하면 상태 0으로 종료합니다. 스태시 항목을 적용하는 하위 명령, 즉 `apply`, `pop`, `branch`는 스태시 항목을 적용할 때 충돌이 발생하면 상태 1로 종료하며, 이 경우 스태시 항목은 그대로 남습니다. 다른 이유로 실패하면 1이 아닌 0 이외의 상태로 종료합니다.

## 함께 보기

[git-checkout(1)](git-checkout.md), [git-commit(1)](git-commit.md), [git-reflog(1)](git-reflog.md), [git-reset(1)](git-reset.md), [git-switch(1)](git-switch.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
