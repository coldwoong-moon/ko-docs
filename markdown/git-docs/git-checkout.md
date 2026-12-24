<!-- 원문: https://git-scm.com/docs/git-checkout | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-checkout(1)

## 이름

git-checkout - 브랜치 전환 또는 작업 트리 파일 복원하기

## 개요

```text
git checkout [-q] [-f] [-m] [<branch>]
git checkout [-q] [-f] [-m] --detach [<branch>]
git checkout [-q] [-f] [-m] [--detach] <commit>
git checkout [-q] [-f] [-m] [[-b|-B|--orphan] <new-branch>] [<start-point>]
git checkout <tree-ish> [--] <pathspec>…
git checkout <tree-ish> --pathspec-from-file=<file> [--pathspec-file-nul]
git checkout [-f|--ours|--theirs|-m|--conflict=<style>] [--] <pathspec>…
git checkout [-f|--ours|--theirs|-m|--conflict=<style>] --pathspec-from-file=<file> [--pathspec-file-nul]
git checkout (-p|--patch) [<tree-ish>] [--] [<pathspec>…]
```

## 설명

`git checkout`에는 두 가지 주요 모드가 있습니다.

1. **브랜치 전환**: `git checkout <branch>` 사용
2. **파일의 다른 버전 복원**: 예를 들어 `git checkout <commit> <filename>` 또는 `git checkout <filename>` 사용

Git이 어느 쪽을 수행할지 결정하는 방법은 아래의 [인수의 모호성 해소](#ARGUMENT_DISAMBIGUATION)를 참고하세요.

`git checkout [<branch>]`

:   `<branch>`로 전환합니다. 현재 브랜치를 `<branch>`로 설정하고 작업 디렉터리의 파일을 업데이트합니다. `<branch>`와 현재 커밋의 내용이 서로 다른 파일에 커밋되지 않은 변경이 있으면 체크아웃이 실패합니다. 그 외의 경우 커밋되지 않은 변경은 유지됩니다.

    `<branch>`를 찾을 수 없지만 정확히 하나의 원격 저장소(`<remote>`라고 하겠습니다)에 이름이 일치하는 추적 브랜치가 있고 `--no-guess`를 지정하지 않았다면 다음과 동일하게 처리합니다.

    ```text
    $ git checkout -b <branch> --track <remote>/<branch>
    ```

    브랜치를 지정하지 않고 `git checkout`을 실행하면 현재 브랜치의 추적 정보를 출력하는 것 외에는 아무 효과가 없습니다.

`git checkout -b <new-branch> [<start-point>]`

:   `<new-branch>`라는 새 브랜치를 만들고, `<start-point>`(기본값은 현재 커밋)에서 시작하게 한 다음, 새 브랜치를 체크아웃합니다. `--track` 또는 `--no-track` 옵션을 사용하여 브랜치의 업스트림 추적 정보를 설정할 수 있습니다.

    `<new-branch>`를 체크아웃하는 중에 오류가 있으면 실패합니다. 예를 들어 `<start-point>` 커밋을 체크아웃하면 커밋되지 않은 변경을 덮어쓰게 되는 경우입니다.

`git checkout -B <branch> [<start-point>]`

:   `-b`와 같지만, 브랜치가 이미 존재하면 실패하는 대신 `<branch>`를 시작 지점으로 재설정합니다.

`git checkout --detach [<branch>]`
`git checkout [--detach] <commit>`

:   `git checkout <branch>`와 같지만, `HEAD`가 브랜치를 가리키게 하는 대신 `HEAD`가 커밋 ID를 가리키게 합니다. 자세한 내용은 아래의 ["분리된 HEAD"](#DETACHED_HEAD) 절을 참고하세요.

    `<branch>`를 생략하면 현재 브랜치의 끝에서 `HEAD`를 분리합니다.

`git checkout <tree-ish> [--] <pathspec>...`
`git checkout <tree-ish> --pathspec-from-file=<file> [--pathspec-file-nul]`

:   지정된 파일 및/또는 디렉터리를 주어진 커밋 또는 트리의 버전으로 교체하고 인덱스("스테이징 영역"이라고도 함)에 추가합니다.

    예를 들어 `git checkout main file.txt`는 `file.txt`를 `main`의 버전으로 교체합니다.

`git checkout [-f|--ours|--theirs|-m|--conflict=<style>] [--] <pathspec>...`
`git checkout [-f|--ours|--theirs|-m|--conflict=<style>] --pathspec-from-file=<file> [--pathspec-file-nul]`

:   지정된 파일 및/또는 디렉터리를 인덱스의 버전으로 교체합니다.

    예를 들어 커밋을 체크아웃하고 `file.txt`를 편집한 다음 그 변경이 실수였다고 판단했다면, `git checkout file.txt`는 `file.txt`의 스테이징되지 않은 변경을 모두 버립니다.

    파일에 병합 충돌이 있고 아직 해결된 것으로 표시하기 위해 `git add file.txt`(또는 이에 상응하는 것)를 실행하지 않았다면 실패합니다. `-f`를 사용하면 실패하는 대신 병합되지 않은 파일을 무시할 수 있고, `--ours` 또는 `--theirs`를 사용하면 병합의 특정 쪽 버전으로 교체할 수 있으며, `-m`을 사용하면 원래의 충돌된 병합 결과로 교체할 수 있습니다.

`git checkout (-p|--patch) [<tree-ish>] [--] [<pathspec>...]`

:   앞의 두 모드와 비슷하지만, 대화형 인터페이스를 사용하여 "diff" 출력을 표시하고 결과에 사용할 헝크를 선택할 수 있습니다. 아래의 `--patch` 옵션 설명을 참고하세요.

## 옵션

`-q`
`--quiet`

:   조용한 모드로, 피드백 메시지를 숨깁니다.

`--progress`
`--no-progress`

:   `--quiet`를 지정하지 않으면, 표준 오류 스트림이 터미널에 연결되어 있을 때 기본적으로 진행 상태가 표준 오류 스트림에 보고됩니다. 이 플래그는 `--quiet`와 관계없이, 터미널에 연결되어 있지 않더라도 진행 상황 보고를 활성화합니다.

`-f`
`--force`

:   브랜치를 전환할 때 인덱스나 작업 트리가 `HEAD`와 다르더라도, 그리고 추적되지 않는 파일이 방해가 되더라도 진행합니다. 로컬 변경과 방해가 되는 추적되지 않는 파일 또는 디렉터리를 모두 버리는 데 사용합니다.

    인덱스에서 경로를 체크아웃할 때 병합되지 않은 항목이 있어도 실패하지 않습니다. 대신 병합되지 않은 항목은 무시됩니다.

`--ours`
`--theirs`

:   인덱스에서 경로를 체크아웃할 때 병합되지 않은 경로에 대해 스테이지 #2(`ours`) 또는 #3(`theirs`)을 체크아웃합니다.

    `git rebase`와 `git pull --rebase` 중에는 `ours`와 `theirs`가 뒤바뀐 것처럼 보일 수 있다는 점에 유의하세요. `--ours`는 변경이 리베이스되는 대상 브랜치의 버전을 제공하고, `--theirs`는 리베이스되는 자신의 작업이 있는 브랜치의 버전을 제공합니다.

    이는 `rebase`가 원격 저장소의 이력을 공유된 정식 이력으로 취급하고, 리베이스하는 브랜치에서 한 작업을 통합할 제3자의 작업으로 취급하는 작업 흐름에서 사용되며, 리베이스하는 동안 일시적으로 정식 이력의 관리자 역할을 맡기 때문입니다. 정식 이력의 관리자로서 원격 저장소의 이력은 `ours`(즉, "우리가 공유하는 정식 이력")로, 자신의 곁가지 브랜치에서 한 작업은 `theirs`(즉, "그 위에 있는 한 기여자의 작업")로 보아야 합니다.

`-b <new-branch>`

:   `<new-branch>`라는 새 브랜치를 만들고 `<start-point>`에서 시작하게 한 다음 결과 브랜치를 체크아웃합니다. 자세한 내용은 [git-branch(1)](git-branch.md)를 참고하세요.

`-B <new-branch>`

:   `-b`와 같지만, 브랜치가 이미 존재하면 실패하는 대신 `<branch>`를 시작 지점으로 재설정합니다.

`-t`
`--track[=(direct|inherit)]`

:   새 브랜치를 만들 때 "업스트림" 구성을 설정합니다. 자세한 내용은 [git-branch(1)](git-branch.md)의 `--track`을 참고하세요. 편의를 위해 -b 없이 --track을 사용하면 브랜치 생성을 암시합니다.

    `-b` 옵션을 지정하지 않으면 새 브랜치의 이름은 원격 추적 브랜치에서 도출됩니다. 해당 원격 저장소에 구성된 refspec의 로컬 부분을 살펴본 다음 "\*"까지의 앞부분을 제거하는 방식입니다. 그러면 `origin/hack`(또는 `remotes/origin/hack`, 심지어 `refs/remotes/origin/hack`)에서 분기할 때 로컬 브랜치로 `hack`을 사용하게 됩니다. 주어진 이름에 슬래시가 없거나 위의 추측 결과가 빈 이름이면 추측이 중단됩니다. 그런 경우 `-b`로 이름을 명시적으로 지정할 수 있습니다.

`--no-track`

:   `branch.autoSetupMerge` 구성 변수가 true이더라도 "업스트림" 구성을 설정하지 않습니다.

`--guess`
`--no-guess`

:   `<branch>`를 찾을 수 없지만 정확히 하나의 원격 저장소(`<remote>`라고 하겠습니다)에 이름이 일치하는 추적 브랜치가 있으면 다음과 동일하게 처리합니다.

    ```text
    $ git checkout -b <branch> --track <remote>/<branch>
    ```

    브랜치가 여러 원격 저장소에 있고 그중 하나가 `checkout.defaultRemote` 구성 변수로 지정되어 있으면, `<branch>`가 모든 원격 저장소에 걸쳐 고유하지 않더라도 모호성을 해소하기 위해 그 원격 저장소를 사용합니다. `<branch>`가 모호하지만 *origin* 원격 저장소에 존재하는 경우 항상 거기에서 원격 브랜치를 체크아웃하려면 예를 들어 `checkout.defaultRemote=origin`으로 설정하세요. [git-config(1)](git-config.md)의 `checkout.defaultRemote`도 참고하세요.

    `--guess`가 기본 동작입니다. 비활성화하려면 `--no-guess`를 사용합니다.

    기본 동작은 `checkout.guess` 구성 변수로 설정할 수 있습니다.

`-l`

:   새 브랜치의 reflog를 만듭니다. 자세한 내용은 [git-branch(1)](git-branch.md)를 참고하세요.

`-d`
`--detach`

:   작업하기 위해 브랜치를 체크아웃하는 대신, 살펴보거나 버려도 되는 실험을 하기 위해 커밋을 체크아웃합니다. `<commit>`이 브랜치 이름이 아닐 때 `git checkout <commit>`의 기본 동작입니다. 자세한 내용은 아래의 ["분리된 HEAD"](#DETACHED_HEAD) 절을 참고하세요.

`--orphan <new-branch>`

:   `<start-point>`에서 시작하는 `<new-branch>`라는 새로운 미탄생(unborn) 브랜치를 만들고 그 브랜치로 전환합니다. 이 새 브랜치에서 만들어지는 첫 번째 커밋은 부모가 없으며, 다른 모든 브랜치 및 커밋과 완전히 분리된 새 이력의 루트가 됩니다.

    인덱스와 작업 트리는 이전에 `git checkout <start-point>`를 실행한 것처럼 조정됩니다. 그러면 `git commit -a`를 간단히 실행하여 루트 커밋을 만듦으로써 `<start-point>`와 비슷한 경로 집합을 기록하는 새 이력을 시작할 수 있습니다.

    이는 전체 이력을 노출하지 않고 커밋의 트리를 게시하고 싶을 때 유용할 수 있습니다. 현재 트리는 "깨끗"하지만 전체 이력에 독점적이거나 그 밖의 제약이 있는 코드가 포함된 프로젝트의 오픈 소스 브랜치를 게시하기 위해 이렇게 할 수 있습니다.

    `<start-point>`의 경로 집합과 완전히 다른 경로 집합을 기록하는 분리된 이력을 시작하려면, 고아 브랜치를 만든 직후 작업 트리의 최상위에서 `git rm -rf` .를 실행하여 인덱스와 작업 트리를 비워야 합니다. 그 후 다른 곳에서 파일을 복사하거나 tarball을 푸는 등의 방법으로 작업 트리를 다시 채워 새 파일을 준비할 수 있습니다.

`--ignore-skip-worktree-bits`

:   희소 체크아웃 모드에서 `git checkout -- <path>`...는 `<paths>` 및 `$GIT_DIR/info/sparse-checkout`의 희소 패턴과 일치하는 항목만 업데이트합니다. 이 옵션은 희소 패턴을 무시하고 `<path>`...에 있는 모든 파일을 다시 추가합니다.

`-m`
`--merge`

:   브랜치를 전환할 때, 현재 브랜치와 전환하려는 브랜치 사이에 차이가 있는 하나 이상의 파일에 로컬 수정이 있으면, 명령은 수정 사항을 맥락과 함께 보존하기 위해 브랜치 전환을 거부합니다. 이 옵션을 사용하면 충돌하는 로컬 변경이 전환 전에 자동으로 스태시되고 전환 후 다시 적용됩니다. 로컬 변경이 브랜치 간 차이와 겹치지 않으면 스태시 없이 전환이 진행됩니다. 스태시를 다시 적용한 결과 충돌이 발생하면 그 항목은 스태시 목록에 저장됩니다. 충돌을 해결하고 완료되면 `git stash drop`을 실행하거나, 나중에 변경을 다시 적용하기 위해 `git stash pop`을 실행하기 전에 작업 트리를 정리하세요(예: `git reset --hard` 사용).

    인덱스에서 경로를 체크아웃할 때 이 옵션을 사용하면 지정된 경로에서 충돌된 병합을 다시 만들 수 있습니다. 이 옵션은 tree-ish에서 경로를 체크아웃할 때는 사용할 수 없습니다.

`--conflict=<style>`

:   위의 `--merge` 옵션과 같지만, `merge.conflictStyle` 구성 변수를 재정의하여 충돌하는 헝크가 표시되는 방식을 변경합니다. 가능한 값은 `merge`(기본값), `diff3`, `zdiff3`입니다.

`-p`
`--patch`

:   `<tree-ish>`(지정하지 않으면 인덱스)와 작업 트리 사이의 차이에서 헝크를 대화형으로 선택합니다. 그런 다음 선택한 헝크는 작업 트리에(그리고 `<tree-ish>`를 지정한 경우 인덱스에도) 역으로 적용됩니다.

    이는 `git checkout -p`를 사용하여 현재 작업 트리의 편집 내용을 선택적으로 버릴 수 있다는 뜻입니다. `--patch` 모드를 조작하는 방법은 [git-add(1)](git-add.md)의 "대화형 모드" 절을 참고하세요.

    이 옵션은 기본적으로 오버레이 없는 모드를 사용하며(`--overlay`도 참고), 현재 오버레이 모드를 지원하지 않는다는 점에 유의하세요.

`-U<n>`
`--unified=<n>`

:   `<n>`줄의 컨텍스트로 diff를 생성합니다. 컨텍스트 줄 수의 기본값은 `diff.context`이며, 이 구성 변수가 설정되어 있지 않으면 3입니다. (`<n>` 없는 `-U`는 역사적인 우연으로 `-p`의 동의어로 조용히 허용됩니다.)

`--inter-hunk-context=<n>`

:   지정한 `<number>`줄까지 diff 헝크 사이의 컨텍스트를 표시하여, 서로 가까운 헝크들을 합칩니다. 기본값은 `diff.interHunkContext`이며, 이 구성 옵션이 설정되어 있지 않으면 0입니다.

`--ignore-other-worktrees`

:   `git checkout`은 원하는 브랜치가 이미 다른 워크트리에 체크아웃되어 있거나 다른 워크트리에서 사용 중이면 거부합니다. 이 옵션은 그래도 브랜치를 체크아웃하게 합니다. 다시 말해, 브랜치를 둘 이상의 워크트리에서 사용할 수 있습니다.

`--overwrite-ignore`
`--no-overwrite-ignore`

:   브랜치를 전환할 때 무시되는 파일을 알림 없이 덮어씁니다. 이것이 기본 동작입니다. 새 브랜치에 무시되는 파일이 포함된 경우 작업을 중단하려면 `--no-overwrite-ignore`를 사용합니다.

`--recurse-submodules`
`--no-recurse-submodules`

:   `--recurse-submodules`를 사용하면 상위 프로젝트에 기록된 커밋에 따라 모든 활성 서브모듈의 내용을 업데이트합니다. 서브모듈의 로컬 수정을 덮어쓰게 되면 `-f`를 사용하지 않는 한 체크아웃이 실패합니다. 아무것도 사용하지 않거나 `--no-recurse-submodules`를 사용하면 서브모듈의 작업 트리는 업데이트되지 않습니다. [git-submodule(1)](git-submodule.md)과 마찬가지로 서브모듈의 `HEAD`를 분리합니다.

`--overlay`
`--no-overlay`

:   기본 오버레이 모드에서 `git checkout`은 인덱스나 작업 트리에서 파일을 절대 제거하지 않습니다. `--no-overlay`를 지정하면 인덱스와 작업 트리에는 있지만 `<tree-ish>`에는 없는 파일이 제거되어 `<tree-ish>`와 정확히 일치하게 됩니다.

`--pathspec-from-file=<file>`

:   pathspec을 명령줄 인수 대신 `<file>`로 전달합니다. `<file>`이 정확히 `-`이면 표준 입력을 사용합니다. pathspec 요소는 *LF* 또는 *CR*/*LF*로 구분됩니다. pathspec 요소는 구성 변수 `core.quotePath`에 대해 설명된 대로 따옴표로 묶을 수 있습니다([git-config(1)](git-config.md) 참고). `--pathspec-file-nul` 및 전역 `--literal-pathspecs`도 참고하세요.

`--pathspec-file-nul`

:   `--pathspec-from-file`과 함께 사용할 때만 의미가 있습니다. pathspec 요소는 *NUL* 문자로 구분되고 그 밖의 모든 문자는 문자 그대로 취급됩니다(줄 바꿈과 따옴표 포함).

`<branch>`

:   체크아웃할 브랜치입니다. 브랜치를 가리키면(즉, 앞에 "refs/heads/"를 붙였을 때 유효한 참조가 되는 이름이면) 그 브랜치가 체크아웃됩니다. 그렇지 않고 유효한 커밋을 가리키면 `HEAD`가 "분리"되고 더 이상 어떤 브랜치에도 있지 않게 됩니다(자세한 내용은 아래 참고).

    `@{-N}` 구문을 사용하여 "git checkout" 작업으로 N번째 전에 체크아웃했던 브랜치/커밋을 가리킬 수 있습니다. `@{-1}`과 동의어인 `-`를 지정할 수도 있습니다.

    특별한 경우로, `<rev-a>`와 `<rev-b>`의 병합 기준이 정확히 하나이면 그 병합 기준을 나타내는 단축 표기로 `<rev-a>...<rev-b>`를 사용할 수 있습니다. `<rev-a>`와 `<rev-b>` 중 최대 하나를 생략할 수 있으며, 이 경우 생략한 쪽의 기본값은 `HEAD`입니다.

`<new-branch>`

:   새 브랜치의 이름입니다.

`<start-point>`

:   새 브랜치를 시작할 커밋의 이름입니다. 자세한 내용은 [git-branch(1)](git-branch.md)를 참고하세요. 기본값은 `HEAD`입니다.

    특별한 경우로, `<rev-a>`와 `<rev-b>`의 병합 기준이 정확히 하나이면 그 병합 기준을 나타내는 단축 표기로 `<rev-a>...<rev-b>`를 사용할 수 있습니다. `<rev-a>`와 `<rev-b>` 중 최대 하나를 생략할 수 있으며, 이 경우 생략한 쪽의 기본값은 `HEAD`입니다.

`<tree-ish>`

:   (경로가 주어졌을 때) 체크아웃할 원본 트리입니다. 지정하지 않으면 인덱스를 사용합니다.

    특별한 경우로, `<rev-a>`와 `<rev-b>`의 병합 기준이 정확히 하나이면 그 병합 기준을 나타내는 단축 표기로 `<rev-a>...<rev-b>`를 사용할 수 있습니다. `<rev-a>`와 `<rev-b>` 중 최대 하나를 생략할 수 있으며, 이 경우 생략한 쪽의 기본값은 `HEAD`입니다.

`--`

:   이후의 인수를 옵션으로 해석하지 않습니다.

`<pathspec>...`

:   작업의 영향을 받는 경로를 제한합니다.

    자세한 내용은 [gitglossary(7)](gitglossary.md)의 *pathspec* 항목을 참고하세요.

## 분리된 HEAD {#DETACHED_HEAD}

`HEAD`는 보통 이름 있는 브랜치(예: `master`)를 가리킵니다. 한편 각 브랜치는 특정 커밋을 가리킵니다. 커밋이 세 개 있고 그중 하나에 태그가 붙어 있으며 `master` 브랜치가 체크아웃된 저장소를 살펴봅시다.

```text
           HEAD (refers to branch 'master')
            |
            v
a---b---c  branch 'master' (refers to commit 'c')
    ^
    |
  tag 'v2.0' (refers to commit 'b')
```

이 상태에서 커밋을 만들면 브랜치가 새 커밋을 가리키도록 업데이트됩니다. 구체적으로 `git commit`은 커밋 `c`를 부모로 하는 새 커밋 `d`를 만든 다음, `master` 브랜치가 새 커밋 `d`를 가리키도록 업데이트합니다. `HEAD`는 여전히 `master` 브랜치를 가리키므로 이제 간접적으로 커밋 `d`를 가리킵니다.

```text
$ edit; git add; git commit

               HEAD (refers to branch 'master')
                |
                v
a---b---c---d  branch 'master' (refers to commit 'd')
    ^
    |
  tag 'v2.0' (refers to commit 'b')
```

이름 있는 브랜치의 끝에 있지 않은 커밋을 체크아웃하거나, 심지어 이름 있는 브랜치가 참조하지 않는 새 커밋을 만드는 것이 유용할 때가 있습니다. 커밋 `b`를 체크아웃하면 어떻게 되는지 살펴봅시다(여기서는 이를 수행하는 두 가지 방법을 보여 줍니다).

```text
$ git checkout v2.0  # or
$ git checkout master^^

   HEAD (refers to commit 'b')
    |
    v
a---b---c---d  branch 'master' (refers to commit 'd')
    ^
    |
  tag 'v2.0' (refers to commit 'b')
```

어떤 체크아웃 명령을 사용하든 이제 `HEAD`가 커밋 `b`를 직접 가리킨다는 점에 주목하세요. 이를 분리된 `HEAD` 상태라고 합니다. 이는 단순히 `HEAD`가 이름 있는 브랜치가 아니라 특정 커밋을 가리킨다는 뜻입니다. 커밋을 만들면 어떻게 되는지 살펴봅시다.

```text
$ edit; git add; git commit

     HEAD (refers to commit 'e')
      |
      v
      e
     /
a---b---c---d  branch 'master' (refers to commit 'd')
    ^
    |
  tag 'v2.0' (refers to commit 'b')
```

이제 새 커밋 `e`가 있지만, 이 커밋은 `HEAD`만 참조하고 있습니다. 물론 이 상태에서 커밋을 하나 더 추가할 수 있습니다.

```text
$ edit; git add; git commit

         HEAD (refers to commit 'f')
          |
          v
      e---f
     /
a---b---c---d  branch 'master' (refers to commit 'd')
    ^
    |
  tag 'v2.0' (refers to commit 'b')
```

사실 모든 일반적인 Git 작업을 수행할 수 있습니다. 하지만 이때 `master`를 체크아웃하면 어떻게 되는지 살펴봅시다.

```text
$ git checkout master

               HEAD (refers to branch 'master')
      e---f     |
     /          v
a---b---c---d  branch 'master' (refers to commit 'd')
    ^
    |
  tag 'v2.0' (refers to commit 'b')
```

이 시점에서 커밋 `f`를 가리키는 것이 아무것도 없다는 점을 깨닫는 것이 중요합니다. 그 전에 참조를 만들지 않으면 결국 커밋 `f`(그리고 그에 따라 커밋 `e`)는 Git의 일상적인 가비지 컬렉션 과정에서 삭제됩니다. 아직 커밋 `f`에서 떠나지 않았다면 다음 중 어느 것이든 그 커밋에 대한 참조를 만듭니다.

```text
$ git checkout -b foo  # or "git switch -c foo"  (1)
$ git branch foo                                 (2)
$ git tag foo                                    (3)
```

1. 커밋 `f`를 가리키는 새 브랜치 `foo`를 만든 다음, `HEAD`가 브랜치 `foo`를 가리키도록 업데이트합니다. 다시 말해, 이 명령 후에는 더 이상 분리된 `HEAD` 상태가 아닙니다.
2. 마찬가지로 커밋 `f`를 가리키는 새 브랜치 `foo`를 만들지만, `HEAD`는 분리된 상태로 둡니다.
3. 커밋 `f`를 가리키는 새 태그 `foo`를 만들고, `HEAD`는 분리된 상태로 둡니다.

커밋 `f`에서 이미 떠났다면 먼저 그 객체 이름을 복구해야 하며(보통 git reflog를 사용), 그런 다음 참조를 만들 수 있습니다. 예를 들어 `HEAD`가 가리켰던 마지막 두 커밋을 보려면 다음 명령 중 하나를 사용할 수 있습니다.

```text
$ git reflog -2 HEAD # or
$ git log -g -2 HEAD
```

## 인수의 모호성 해소 {#ARGUMENT_DISAMBIGUATION}

`git checkout <something>`을 실행하면 Git은 `<something>`이 브랜치, 커밋, 파일 집합 중 무엇을 의도한 것인지 추측한 다음, 그 브랜치나 커밋으로 전환하거나 지정된 파일을 복원합니다.

모호한 점이 있으면 Git은 `<something>`을 브랜치 또는 커밋으로 취급하지만, 다음과 같이 이중 대시 `--`를 사용하여 매개변수를 파일 및/또는 디렉터리 목록으로 취급하도록 강제할 수 있습니다.

```text
git checkout -- file.txt
```

## 예제

### 1. 경로

다음 일련의 명령은 `master` 브랜치를 체크아웃하고, `Makefile`을 두 리비전 전으로 되돌리고, 실수로 `hello.c`를 삭제한 다음 인덱스에서 되찾습니다.

```text
$ git checkout master             (1)
$ git checkout master~2 Makefile  (2)
$ rm -f hello.c
$ git checkout hello.c            (3)
```

1. 브랜치를 전환합니다
2. 다른 커밋에서 파일을 꺼냅니다
3. 인덱스에서 `hello.c`를 복원합니다

인덱스에서 *모든* C 소스 파일을 체크아웃하려면 다음과 같이 할 수 있습니다.

```text
$ git checkout -- '*.c'
```

`*.c`를 따옴표로 묶은 점에 유의하세요. 파일 `hello.c`는 더 이상 작업 트리에 없지만 함께 체크아웃됩니다. 파일 글로빙이 (셸에 의해 작업 트리의 항목이 아니라) 인덱스의 항목과 일치시키는 데 사용되기 때문입니다.

공교롭게도 `hello.c`라는 이름의 브랜치가 있다면 이 단계는 그 브랜치로 전환하라는 지시로 오인됩니다. 대신 다음과 같이 작성해야 합니다.

```text
$ git checkout -- hello.c
```

### 2. 병합

잘못된 브랜치에서 작업한 후 올바른 브랜치로 전환하려면 다음을 사용합니다.

```text
$ git checkout mytopic
```

하지만 "잘못된" 브랜치와 올바른 `mytopic` 브랜치가 로컬에서 수정한 파일에서 서로 다를 수 있으며, 이 경우 위의 체크아웃은 다음과 같이 실패합니다.

```text
$ git checkout mytopic
error: You have local changes to 'frotz'; not switching branches.
```

명령에 `-m` 플래그를 지정하면 로컬 변경을 새 브랜치로 가져갈 수 있습니다.

```text
$ git checkout -m mytopic
Applied autostash.
Switched to branch 'mytopic'
The following paths have local changes:
M       frotz
```

전환 후 로컬 수정이 다시 적용되며 인덱스 파일에는 등록되지 *않으므로*, `git diff`는 새 브랜치의 끝 이후에 어떤 변경을 했는지 보여 줍니다.

### 3. 병합 충돌

`--merge`(`-m`) 옵션을 지정했고 로컬 변경이 전환하려는 브랜치의 변경과 겹치면, 변경이 스태시되고 전환 후 다시 적용됩니다. 이 과정에서 충돌이 발생하면 스태시 항목이 저장되고 메시지가 출력됩니다.

```text
$ git checkout -m mytopic
Your local changes are stashed, however applying them
resulted in conflicts.  You can either resolve the conflicts
and then discard the stash with "git stash drop", or, if you
do not want to resolve them now, run "git reset --hard" and
apply the local changes later by running "git stash pop".
```

## 구성

이 섹션에서 이 줄 아래의 모든 내용은 [git-config(1)](git-config.md) 문서에서 선별하여 포함한 것입니다. 내용은 그 문서에 있는 것과 같습니다.

`checkout.defaultRemote`

:   `git checkout <something>`이나 `git switch <something>`을 실행할 때 원격 저장소가 하나뿐이면, 예를 들어 `origin/<something>`을 체크아웃하고 추적하는 것으로 암묵적으로 대체될 수 있습니다. `<something>` 참조가 있는 원격 저장소가 둘 이상이 되면 이 기능은 바로 동작하지 않습니다. 이 설정을 사용하면 모호함을 해소할 때 항상 우선할 원격 저장소의 이름을 설정할 수 있습니다. 일반적인 사용 사례는 `origin`으로 설정하는 것입니다.

    현재 이 설정은 `git checkout <something>`이나 `git switch <something>`이 다른 원격 저장소의 `<something>` 브랜치를 체크아웃할 때 [git-switch(1)](git-switch.md)와 [git-checkout(1)](#)이 사용하고, `git worktree add`가 원격 브랜치를 가리킬 때 [git-worktree(1)](git-worktree.md)가 사용합니다. 앞으로 체크아웃과 비슷한 다른 명령이나 기능에도 사용될 수 있습니다.

`checkout.guess`

:   `git checkout`과 `git switch`의 `--guess` 또는 `--no-guess` 옵션의 기본값을 제공합니다. [git-switch(1)](git-switch.md)와 [git-checkout(1)](#)을 참고하세요.

`checkout.workers`

:   작업 트리를 업데이트할 때 사용할 병렬 워커의 수입니다. 기본값은 1, 즉 순차 실행입니다. 1보다 작은 값으로 설정하면 Git은 사용 가능한 논리 코어 수만큼 워커를 사용합니다. 이 설정과 `checkout.thresholdForParallelism`은 체크아웃을 수행하는 모든 명령에 영향을 줍니다. 예: checkout, clone, reset, sparse-checkout 등.

    !!! note "Note"

        병렬 체크아웃은 보통 SSD에 있거나 NFS를 통해 접근하는 저장소에서 더 나은 성능을 냅니다. 회전 디스크에 있는 저장소나 코어 수가 적은 컴퓨터에서는 기본값인 순차 체크아웃이 더 나은 경우가 많습니다. 저장소의 크기와 압축 수준도 병렬 버전의 성능에 영향을 줄 수 있습니다.

`checkout.thresholdForParallelism`

:   적은 수의 파일로 병렬 체크아웃을 실행하면 하위 프로세스 생성과 프로세스 간 통신의 비용이 병렬화로 얻는 이득보다 클 수 있습니다. 이 설정으로 병렬 체크아웃을 시도할 최소 파일 수를 정의할 수 있습니다. 기본값은 100입니다.

## 함께 보기

[git-switch(1)](git-switch.md), [git-restore(1)](git-restore.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
