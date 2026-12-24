<!-- 원문: https://git-scm.com/docs/git-reset | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-reset(1)

## 이름

git-reset - \`HEAD\` 또는 인덱스를 알려진 상태로 설정하기

## 개요

```text
git reset [--soft | --mixed [-N] | --hard | --merge | --keep] [-q] [<commit>]
git reset [-q] [<tree-ish>] [--] <pathspec>…
git reset [-q] [--pathspec-from-file=<file> [--pathspec-file-nul]] [<tree-ish>]
git reset (--patch | -p) [<tree-ish>] [--] [<pathspec>…]
```

## 설명

`git reset`은 다음 중 하나를 수행합니다.

1. `git reset [<mode>] <commit>`은 `HEAD`가 가리키는 커밋을 변경합니다. 이를 통해 커밋, 병합, 리베이스, 풀 등 다양한 Git 작업을 취소할 수 있습니다.
2. 파일이나 디렉터리를 지정하거나 `--patch`를 전달하면, `git reset`은 지정한 파일의 스테이징된 버전을 업데이트합니다.

    `git reset [<mode>] [<commit>]`

    :   현재 브랜치 head(`HEAD`)가 `<commit>`을 가리키도록 설정합니다. `<mode>`에 따라 작업 디렉터리와 인덱스 중 하나 또는 둘 다를 `<commit>`의 내용과 일치하도록 업데이트합니다. `<commit>`의 기본값은 `HEAD`입니다. 작업 전에 `ORIG_HEAD`를 현재 브랜치의 끝으로 설정합니다.

        `<mode>`는 다음 중 하나여야 합니다(기본값 `--mixed`).

        `--mixed`

        :   작업 디렉터리를 변경하지 않습니다. 인덱스를 새 `HEAD`와 일치하도록 업데이트하므로 스테이징된 것이 없게 됩니다.

            `-N`을 지정하면 제거된 경로를 추가 예정(intent-to-add)으로 표시합니다([git-add(1)](git-add.md) 참고).

        `--soft`

        :   작업 트리 파일과 인덱스를 변경하지 않습니다. 예를 들어 스테이징된 변경 사항이 없다면 `git reset --soft HEAD~5`; `git commit`을 사용하여 마지막 5개 커밋을 1개 커밋으로 합칠 수 있습니다. 작업 트리에 변경 사항이 있어도 동작하며 그 변경 사항은 건드리지 않지만, 이렇게 사용하면 혼란을 일으킬 수 있습니다.

        `--hard`

        :   모든 파일과 디렉터리를 `<commit>`의 버전으로 덮어쓰며, 추적되지 않는 파일도 덮어쓸 수 있습니다. 작업 트리가 `<commit>`과 일치하도록, `<commit>`에 없는 추적 파일은 제거합니다. 인덱스를 새 `HEAD`와 일치하도록 업데이트하므로 스테이징된 것이 없게 됩니다.

        `--merge`

        :   인덱스를 재설정하고 작업 트리에서 `<commit>`과 `HEAD` 사이에 다른 파일을 업데이트하지만, 인덱스와 작업 트리 사이에 다른 파일(즉 추가하지 않은 변경 사항이 있는 파일)은 유지합니다. 주로 특정 상황에서 `git am -3`이나 `git switch -m`이 남긴 것과 같은 병합되지 않은 인덱스 항목을 재설정하기 위해 존재합니다. `<commit>`과 인덱스 사이에 다른 파일에 스테이징되지 않은 변경 사항이 있으면 재설정이 중단됩니다.

        `--keep`

        :   인덱스 항목을 재설정하고 작업 트리에서 `<commit>`과 `HEAD` 사이에 다른 파일을 업데이트합니다. `<commit>`과 `HEAD` 사이에 다른 파일에 로컬 변경 사항이 있으면 재설정이 중단됩니다.

        `--recurse-submodules`
        `--no-recurse-submodules`

        :   작업 트리를 업데이트할 때 `--recurse-submodules`를 사용하면, 상위 프로젝트에 기록된 커밋에 따라 모든 활성 서브모듈의 작업 트리도 재귀적으로 재설정하며, 서브모듈의 `HEAD`도 그 커밋에서 분리된 상태로 설정합니다.

    `git reset [-q] [<tree-ish>] [--] <pathspec>...`
    `git reset [-q] [--pathspec-from-file=<file> [--pathspec-file-nul]] [<tree-ish>]`

    :   지정한 모든 파일이나 디렉터리에 대해, 스테이징된 버전을 주어진 커밋 또는 트리(기본값은 `HEAD`)의 버전으로 설정합니다.

        즉 `git reset <pathspec>`은 `git add <pathspec>`의 반대로, 지정한 파일이나 디렉터리의 모든 변경 사항을 스테이징에서 내립니다. 이는 `git restore --staged <pathspec>`...과 동일합니다.

        이 모드에서 `git reset`은 (`HEAD`나 작업 트리 파일을 업데이트하지 않고) 인덱스만 업데이트합니다. 인덱스 항목뿐 아니라 파일도 업데이트하려면 [git-restore(1)](git-restore.md)를 사용하세요.

    `git reset (--patch | -p) [<tree-ish>] [--] [<pathspec>...]`

    :   인덱스와 지정한 커밋 또는 트리(기본값은 `HEAD`) 사이의 차이에서 변경 사항을 대화형으로 선택합니다. 선택한 변경 사항을 사용하여 인덱스를 수정합니다.

        즉 `git reset -p`는 `git add -p`의 반대로, 변경 사항을 선택적으로 스테이징에서 내리는 데 사용할 수 있습니다. `--patch` 옵션을 사용하는 방법은 [git-add(1)](git-add.md)의 "대화형 모드" 절을 참고하세요.

세 명령의 차이는 [git(1)](git.md)의 "Reset, restore and revert"를 참고하세요.

## 옵션

`-q`
`--quiet`

:   조용히 동작하며 오류만 보고합니다.

`--refresh`
`--no-refresh`

:   mixed 재설정 후 인덱스를 새로 고칩니다. 기본적으로 활성화되어 있습니다.

`--pathspec-from-file=<file>`

:   pathspec을 명령줄 인수 대신 `<file>`로 전달합니다. `<file>`이 정확히 `-`이면 표준 입력을 사용합니다. pathspec 요소는 *LF* 또는 *CR*/*LF*로 구분됩니다. pathspec 요소는 구성 변수 `core.quotePath`에 대해 설명된 대로 따옴표로 묶을 수 있습니다([git-config(1)](git-config.md) 참고). `--pathspec-file-nul` 및 전역 `--literal-pathspecs`도 참고하세요.

`--pathspec-file-nul`

:   `--pathspec-from-file`과 함께 사용할 때만 의미가 있습니다. pathspec 요소는 *NUL* 문자로 구분되고 그 밖의 모든 문자는 문자 그대로 취급됩니다(줄 바꿈과 따옴표 포함).

`-U<n>`
`--unified=<n>`

:   `<n>`줄의 컨텍스트로 diff를 생성합니다. 컨텍스트 줄 수의 기본값은 `diff.context`이며, 이 구성 변수가 설정되어 있지 않으면 3입니다. (`<n>` 없는 `-U`는 역사적인 우연으로 `-p`의 동의어로 조용히 허용됩니다.)

`--inter-hunk-context=<n>`

:   지정한 `<number>`줄까지 diff 헝크 사이의 컨텍스트를 표시하여, 서로 가까운 헝크들을 합칩니다. 기본값은 `diff.interHunkContext`이며, 이 구성 옵션이 설정되어 있지 않으면 0입니다.

`--`

:   이후의 인수를 옵션으로 해석하지 않습니다.

`<pathspec>...`

:   작업의 영향을 받는 경로를 제한합니다.

    자세한 내용은 [gitglossary(7)](gitglossary.md)의 *pathspec* 항목을 참고하세요.

## 예제

추가 취소하기

:   <span></span>

    ```text
    $ edit                                     (1)
    $ git add frotz.c filfre.c
    $ mailx                                    (2)
    $ git reset                                (3)
    $ git pull git://info.example.com/ nitfol  (4)
    ```

    1. 즐겁게 작업하던 중에 이 파일들의 변경 사항이 잘 정리되었음을 확인합니다. 다른 파일을 작업할 계획이고 이 파일들의 변경 사항은 주의를 흐트러뜨리므로, `git diff`를 실행할 때 보이지 않기를 바랍니다.
    2. 누군가 풀을 요청하고, 그 변경 사항은 병합할 만해 보입니다.
    3. 하지만 이미 인덱스를 변경해 두었습니다(즉, 인덱스가 `HEAD` 커밋과 일치하지 않습니다). 그런데 하려는 풀이 `frotz.c`나 `filfre.c`에 영향을 주지 않는다는 것을 알고 있으므로, 이 두 파일의 인덱스 변경 사항을 되돌립니다. 작업 트리의 변경 사항은 그대로 남아 있습니다.
    4. 그러면 `frotz.c`와 `filfre.c`의 변경 사항을 작업 트리에 남겨 둔 채로 풀하고 병합할 수 있습니다.

커밋을 취소하고 다시 하기

:   <span></span>

    ```text
    $ git commit ...
    $ git reset --soft HEAD^      (1)
    $ edit                        (2)
    $ git commit -a -c ORIG_HEAD  (3)
    ```

    1. 방금 커밋한 내용이 불완전하다는 것을 떠올렸거나, 커밋 메시지의 철자를 틀렸거나, 둘 다일 때 가장 자주 합니다. 작업 트리를 "reset" 전의 상태 그대로 둡니다.
    2. 작업 트리 파일을 수정합니다.
    3. "reset"은 이전 head를 `.git/ORIG_HEAD`에 복사합니다. 그 로그 메시지로 시작하여 커밋을 다시 합니다. 메시지를 더 편집할 필요가 없다면 대신 `-C` 옵션을 지정할 수 있습니다.

        [git-commit(1)](git-commit.md)의 `--amend` 옵션도 참고하세요.

커밋을 취소하여 토픽 브랜치로 만들기

:   <span></span>

    ```text
    $ git branch topic/wip          (1)
    $ git reset --hard HEAD~3       (2)
    $ git switch topic/wip          (3)
    ```

    1. 커밋을 몇 개 만들었지만, `master` 브랜치에 넣기에는 이르다는 것을 깨달았습니다. 토픽 브랜치에서 계속 다듬고 싶으므로, 현재 `HEAD`에서 `topic/wip` 브랜치를 만듭니다.
    2. master 브랜치를 되감아 그 커밋 세 개를 없앱니다.
    3. `topic/wip` 브랜치로 전환해 작업을 계속합니다.

커밋을 영구적으로 취소하기

:   <span></span>

    ```text
    $ git commit ...
    $ git reset --hard HEAD~3   (1)
    ```

    1. 마지막 세 커밋(`HEAD`, `HEAD^`, `HEAD~2`)이 잘못되어 다시는 보고 싶지 않은 경우입니다. 이 커밋들을 이미 다른 사람에게 주었다면 이렇게 하지 **마세요**. (그렇게 할 때의 영향은 [git-rebase(1)](git-rebase.md)의 "업스트림 리베이스에서 복구하기" 절을 참고하세요.)

병합 또는 풀 취소하기

:   <span></span>

    ```text
    $ git pull                         (1)
    Auto-merging nitfol
    CONFLICT (content): Merge conflict in nitfol
    Automatic merge failed; fix conflicts and then commit the result.
    $ git reset --hard                 (2)
    $ git pull . topic/branch          (3)
    Updating from 41223... to 13134...
    Fast-forward
    $ git reset --hard ORIG_HEAD       (4)
    ```

    1. 업스트림에서 업데이트하려고 했더니 충돌이 많이 발생했습니다. 지금 당장 병합에 많은 시간을 들일 준비가 되어 있지 않아 나중에 하기로 합니다.
    2. "pull"이 병합 커밋을 만들지 않았으므로, `git reset --hard HEAD`와 같은 뜻인 `git reset --hard`로 인덱스 파일과 작업 트리에서 어질러진 것을 치웁니다.
    3. 토픽 브랜치를 현재 브랜치에 병합했고, 그 결과 빨리 감기가 되었습니다.
    4. 하지만 토픽 브랜치가 아직 공개할 준비가 되지 않았다고 판단했습니다. "pull"이나 "merge"는 항상 현재 브랜치의 원래 끝을 `ORIG_HEAD`에 남겨 두므로, 그 커밋으로 hard 리셋하면 인덱스 파일과 작업 트리가 그 상태로 돌아가고 브랜치의 끝도 그 커밋으로 재설정됩니다.

변경 사항이 있는 작업 트리에서 병합이나 풀 취소하기

:   <span></span>

    ```text
    $ git pull                         (1)
    Auto-merging nitfol
    Merge made by recursive.
     nitfol                |   20 +++++----
     ...
    $ git reset --merge ORIG_HEAD      (2)
    ```

    1. 작업 트리에 로컬 수정 사항이 있더라도, 다른 브랜치의 변경 사항이 그것과 겹치지 않는다는 것을 알고 있으면 안전하게 `git pull`을 실행할 수 있습니다.
    2. 병합 결과를 살펴본 뒤 다른 브랜치의 변경 사항이 만족스럽지 않다는 것을 알게 될 수 있습니다. `git reset --hard ORIG_HEAD`를 실행하면 원래 있던 곳으로 돌아갈 수 있지만, 원하지 않게도 로컬 변경 사항을 버립니다. `git reset --merge`는 로컬 변경 사항을 유지합니다.

중단된 작업 흐름

:   큰 변경을 하는 도중에 긴급한 수정 요청으로 중단되었다고 가정해 보겠습니다. 작업 트리의 파일은 아직 커밋할 만한 상태가 아니지만, 빠른 버그 수정을 위해 다른 브랜치로 가야 합니다.

    ```text
    $ git switch feature  ;# you were working in "feature" branch and
    $ work work work      ;# got interrupted
    $ git commit -a -m "snapshot WIP"                 (1)
    $ git switch master
    $ fix fix fix
    $ git commit ;# commit with real log
    $ git switch feature
    $ git reset --soft HEAD^ ;# go back to WIP state  (2)
    $ git reset                                       (3)
    ```

    1. 이 커밋은 날려 버릴 것이므로 대충 쓴 로그 메시지여도 괜찮습니다.
    2. 커밋 이력에서 *WIP* 커밋을 제거하고, 작업 트리를 그 스냅샷을 만들기 직전의 상태로 설정합니다.
    3. 이 시점에 인덱스 파일에는 *snapshot WIP*로 커밋한 모든 WIP 변경 사항이 여전히 있습니다. 이 명령은 WIP 파일을 커밋되지 않은 것으로 표시하도록 인덱스를 업데이트합니다.

        [git-stash(1)](git-stash.md)도 참고하세요.

인덱스에서 단일 파일 재설정하기

:   인덱스에 파일을 추가했지만 나중에 커밋에 추가하지 않기로 결정했다고 가정해 보겠습니다. git reset을 사용하면 변경 사항을 유지하면서 인덱스에서 파일을 제거할 수 있습니다.

    ```text
    $ git reset -- frotz.c                      (1)
    $ git commit -m "Commit files in index"     (2)
    $ git add frotz.c                           (3)
    ```

    1. 작업 디렉터리에는 파일을 유지하면서 인덱스에서 파일을 제거합니다.
    2. 인덱스의 다른 모든 변경 사항을 커밋합니다.
    3. 파일을 인덱스에 다시 추가합니다.

이전 커밋 일부를 버리면서 작업 트리의 변경 사항 유지하기

:   무언가를 작업하여 커밋한 다음 조금 더 작업을 계속했는데, 이제 작업 트리에 있는 것이 이전에 커밋한 것과 아무 관련이 없는 다른 브랜치에 있어야 한다고 생각하게 되었다고 가정해 보겠습니다. 새 브랜치를 시작하고, 작업 트리의 변경 사항을 유지하면서 재설정할 수 있습니다.

    ```text
    $ git tag start
    $ git switch -c branch1
    $ edit
    $ git commit ...                            (1)
    $ edit
    $ git switch -c branch2                     (2)
    $ git reset --keep start                    (3)
    ```

    1. `branch1`에 첫 번째 편집 내용을 커밋합니다.
    2. 이상적으로는 `branch2`를 만들고 전환할 때 이전 커밋이 새 토픽에 속하지 않는다는 것을 깨달을 수 있었겠지만(즉 `git switch -c branch2 start`), 완벽한 사람은 없습니다.
    3. 그러나 `branch2`로 전환한 뒤 `reset --keep`을 사용하여 원하지 않는 커밋을 제거할 수 있습니다.

커밋을 일련의 커밋으로 나누기

:   논리적으로 분리된 변경 사항을 많이 만들고 함께 커밋했다고 가정해 보겠습니다. 그런 다음 나중에 각 논리적 덩어리를 자체 커밋과 연결하는 것이 더 나을 수 있다고 결정했습니다. git reset을 사용하여 로컬 파일의 내용을 바꾸지 않고 이력을 되감은 다음, `git add -p`를 차례로 사용하여 각 커밋에 포함할 헝크를 대화형으로 선택하고, `git commit -c`를 사용하여 커밋 메시지를 미리 채울 수 있습니다.

    ```text
    $ git reset -N HEAD^                        (1)
    $ git add -p                                (2)
    $ git diff --cached                         (3)
    $ git commit -c HEAD@{1}                    (4)
    ...                                         (5)
    $ git add ...                               (6)
    $ git diff --cached                         (7)
    $ git commit ...                            (8)
    ```

    1. 먼저, 원래 커밋을 제거하되 작업 트리에는 모든 변경 사항을 남겨 두도록 이력을 한 커밋 뒤로 재설정합니다. `-N`은 `HEAD`와 함께 추가된 새 파일이 여전히 표시되어 `git add -p`가 찾을 수 있도록 보장합니다.
    2. 다음으로, `git add -p` 기능을 사용하여 추가할 diff 헝크를 대화형으로 선택합니다. 각 diff 헝크에 대해 차례로 묻는데, "예, 이것을 포함합니다", "아니요, 이것을 포함하지 않습니다" 같은 간단한 명령이나 매우 강력한 "편집" 기능까지 사용할 수 있습니다.
    3. 포함하려는 헝크에 만족하면, `git diff --cached`를 사용하여 첫 번째 커밋으로 무엇이 준비되었는지 확인해야 합니다. 이는 인덱스로 옮겨져 커밋되려고 하는 모든 변경 사항을 보여줍니다.
    4. 다음으로, 인덱스에 저장된 변경 사항을 커밋합니다. `-c` 옵션은 첫 커밋에서 처음 작성한 원래 메시지로 커밋 메시지를 미리 채우도록 지정합니다. 이는 메시지를 다시 입력하지 않게 하는 데 유용합니다. `HEAD@{1}`은 원래의 재설정 커밋 이전(변경 1번 전)에 `HEAD`가 있던 커밋을 가리키는 특수 표기법입니다. 자세한 내용은 [git-reflog(1)](git-reflog.md)를 참고하세요. 다른 유효한 커밋 참조를 사용해도 됩니다.
    5. 2-4단계를 여러 번 반복하여 원래 코드를 원하는 만큼의 커밋으로 나눌 수 있습니다.
    6. 이제 많은 변경 사항을 자체 커밋으로 나누었으므로, 남은 커밋되지 않은 변경 사항을 모두 선택하기 위해 `git add`의 패치 모드를 더 이상 사용하지 않아도 됩니다.
    7. 다시 한번, 원하는 것을 포함했는지 확인합니다. git diff가 나중에 커밋할 남은 변경 사항을 표시하지 않는지도 확인할 수 있습니다.
    8. 마지막으로 최종 커밋을 만듭니다.

## 논의

아래 표는 다음을 실행할 때 일어나는 일을 보여줍니다.

```text
git reset --option target
```

이 명령은 파일의 상태에 따라 서로 다른 재설정 옵션으로 `HEAD`를 다른 커밋(`target`)으로 재설정합니다.

이 표에서 `A`, `B`, `C`, `D`는 파일의 서로 다른 상태입니다. 예를 들어 첫 번째 표의 첫 줄은, 파일이 작업 트리에서 상태 `A`, 인덱스에서 상태 `B`, `HEAD`에서 상태 `C`, 대상(target)에서 상태 `D`이면, `git reset --soft target`은 작업 트리의 파일을 상태 `A`로, 인덱스의 파일을 상태 `B`로 남겨 둔다는 뜻입니다. 이 명령은 `HEAD`(즉 현재 브랜치에 있다면 그 브랜치의 끝)를 (파일이 상태 `D`로 있는) `target`으로 재설정(즉 이동)합니다.

```text
working index HEAD target         working index HEAD
----------------------------------------------------
 A       B     C    D     --soft   A       B     D
                          --mixed  A       D     D
                          --hard   D       D     D
                          --merge (disallowed)
                          --keep  (disallowed)
```

```text
working index HEAD target         working index HEAD
----------------------------------------------------
 A       B     C    C     --soft   A       B     C
                          --mixed  A       C     C
                          --hard   C       C     C
                          --merge (disallowed)
                          --keep   A       C     C
```

```text
working index HEAD target         working index HEAD
----------------------------------------------------
 B       B     C    D     --soft   B       B     D
                          --mixed  B       D     D
                          --hard   D       D     D
                          --merge  D       D     D
                          --keep  (disallowed)
```

```text
working index HEAD target         working index HEAD
----------------------------------------------------
 B       B     C    C     --soft   B       B     C
                          --mixed  B       C     C
                          --hard   C       C     C
                          --merge  C       C     C
                          --keep   B       C     C
```

```text
working index HEAD target         working index HEAD
----------------------------------------------------
 B       C     C    D     --soft   B       C     D
                          --mixed  B       D     D
                          --hard   D       D     D
                          --merge (disallowed)
                          --keep  (disallowed)
```

```text
working index HEAD target         working index HEAD
----------------------------------------------------
 B       C     C    C     --soft   B       C     C
                          --mixed  B       C     C
                          --hard   C       C     C
                          --merge  B       C     C
                          --keep   B       C     C
```

`git reset --merge`는 충돌한 병합에서 재설정하여 빠져나올 때 사용하기 위한 것입니다. 병합과 관련된 모든 작업은, 병합에 관련된 작업 트리 파일에 시작 전에 인덱스에 대한 로컬 변경 사항이 없도록 보장하며, 결과를 작업 트리에 쓰도록 보장합니다. 따라서 인덱스와 대상 사이에, 그리고 인덱스와 작업 트리 사이에도 차이가 보인다면, 이는 병합 관련 작업이 충돌로 실패한 뒤 남긴 상태에서 재설정하는 것이 아니라는 뜻입니다. 그래서 이 경우 `--merge` 옵션을 허용하지 않습니다.

`git reset --keep`은 작업 트리의 변경 사항을 유지하면서 현재 브랜치의 마지막 커밋 일부를 제거할 때 사용하기 위한 것입니다. 제거하려는 커밋의 변경 사항과 유지하려는 작업 트리의 변경 사항 사이에 충돌이 있을 수 있으면 재설정을 허용하지 않습니다. 그래서 작업 트리와 `HEAD` 사이, `HEAD`와 대상 사이에 모두 변경 사항이 있으면 허용하지 않습니다. 안전을 위해 병합되지 않은 항목이 있을 때도 허용하지 않습니다.

다음 표는 병합되지 않은 항목이 있을 때 일어나는 일을 보여줍니다.

```text
working index HEAD target         working index HEAD
----------------------------------------------------
 X       U     A    B     --soft  (disallowed)
                          --mixed  X       B     B
                          --hard   B       B     B
                          --merge  B       B     B
                          --keep  (disallowed)
```

```text
working index HEAD target         working index HEAD
----------------------------------------------------
 X       U     A    A     --soft  (disallowed)
                          --mixed  X       A     A
                          --hard   A       A     A
                          --merge  A       A     A
                          --keep  (disallowed)
```

`X`는 임의의 상태를, `U`는 병합되지 않은 인덱스를 의미합니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
