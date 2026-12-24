<!-- 원문: https://git-scm.com/docs/git-restore | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-restore(1)

## 이름

git-restore - 작업 트리 파일 복원하기

## 개요

```text
git restore [<options>] [--source=<tree>] [--staged] [--worktree] [--] <pathspec>…
git restore [<options>] [--source=<tree>] [--staged] [--worktree] --pathspec-from-file=<file> [--pathspec-file-nul]
git restore (-p|--patch) [<options>] [--source=<tree>] [--staged] [--worktree] [--] [<pathspec>…]
```

## 설명

작업 트리의 지정한 경로를 복원 원본의 내용으로 복원합니다. 경로가 추적되고 있지만 복원 원본에 존재하지 않으면, 원본과 일치하도록 제거합니다.

이 명령은 `--staged`로 인덱스의 내용을 복원하거나, `--staged --worktree`로 작업 트리와 인덱스를 모두 복원하는 데에도 사용할 수 있습니다.

기본적으로 `--staged`를 지정하면 `HEAD`에서, 그렇지 않으면 인덱스에서 내용을 복원합니다. 다른 커밋에서 복원하려면 `--source`를 사용하세요.

세 명령의 차이는 [git(1)](git.md)의 "Reset, restore and revert"를 참고하세요.

## 옵션

`-s <tree>`
`--source=<tree>`

:   주어진 트리의 내용으로 작업 트리 파일을 복원합니다. 원본 트리는 그와 연결된 커밋, 브랜치 또는 태그의 이름으로 지정하는 것이 일반적입니다.

    지정하지 않으면, `--staged`를 지정한 경우 `HEAD`에서, 그렇지 않으면 인덱스에서 내용을 복원합니다.

    특별한 경우로, 병합 기준이 정확히 하나 있으면 `<rev-A>`와 `<rev-B>`의 병합 기준을 줄여서 "`<rev-A>...<rev-B>`"로 쓸 수 있습니다. `<rev-A>`와 `<rev-B>` 중 최대 하나를 생략할 수 있으며, 생략하면 기본값은 `HEAD`입니다.

`-p`
`--patch`

:   복원 원본과 복원 위치 사이의 차이에서 헝크를 대화형으로 선택합니다. `--patch` 모드를 사용하는 방법은 [git-add(1)](git-add.md)의 "대화형 모드" 절을 참고하세요.

`-U<n>`
`--unified=<n>`

:   `<n>`줄의 컨텍스트로 diff를 생성합니다. 컨텍스트 줄 수의 기본값은 `diff.context`이며, 이 구성 변수가 설정되어 있지 않으면 3입니다. (`<n>` 없는 `-U`는 역사적인 우연으로 `-p`의 동의어로 조용히 허용됩니다.)

`--inter-hunk-context=<n>`

:   지정한 `<number>`줄까지 diff 헝크 사이의 컨텍스트를 표시하여, 서로 가까운 헝크들을 합칩니다. 기본값은 `diff.interHunkContext`이며, 이 구성 옵션이 설정되어 있지 않으면 0입니다.

`-W`
`--worktree`
`-S`
`--staged`

:   복원 위치를 지정합니다. 두 옵션 모두 지정하지 않으면 기본적으로 작업 트리를 복원합니다. `--staged`를 지정하면 인덱스만 복원합니다. 둘 다 지정하면 둘 다 복원합니다.

`-q`
`--quiet`

:   조용히 동작하며 피드백 메시지를 표시하지 않습니다. `--no-progress`를 암시합니다.

`--progress`
`--no-progress`

:   `--quiet`를 지정하지 않으면, 표준 오류 스트림이 터미널에 연결되어 있을 때 기본적으로 진행 상태가 표준 오류 스트림에 보고됩니다. 이 플래그는 `--quiet`와 관계없이, 터미널에 연결되어 있지 않더라도 진행 상황 보고를 활성화합니다.

`--ours`
`--theirs`

:   인덱스에서 작업 트리의 파일을 복원할 때, 병합되지 않은 경로에 스테이지 #2(`ours`) 또는 #3(`theirs`)을 사용합니다. 이 옵션은 tree-ish에서 경로를 체크아웃할 때(즉 `--source` 옵션과 함께) 사용할 수 없습니다.

    `git rebase`와 `git pull --rebase` 중에는 `ours`와 `theirs`가 뒤바뀐 것처럼 보일 수 있다는 점에 유의하세요. 자세한 내용은 [git-checkout(1)](git-checkout.md)에 있는 같은 옵션의 설명을 참고하세요.

`-m`
`--merge`

:   인덱스에서 작업 트리의 파일을 복원할 때, 병합되지 않은 경로에 충돌한 병합을 다시 만듭니다. 이 옵션은 tree-ish에서 경로를 체크아웃할 때(즉 `--source` 옵션과 함께) 사용할 수 없습니다.

`--conflict=<style>`

:   위의 `--merge` 옵션과 같지만, `merge.conflictStyle` 구성 변수를 재정의하여 충돌하는 헝크가 표시되는 방식을 변경합니다. 가능한 값은 `merge`(기본값), `diff3`, `zdiff3`입니다.

`--ignore-unmerged`

:   인덱스에서 작업 트리의 파일을 복원할 때, 병합되지 않은 항목이 있고 `--ours`, `--theirs`, `--merge`, `--conflict` 중 어느 것도 지정하지 않았더라도 작업을 중단하지 않습니다. 작업 트리의 병합되지 않은 경로는 그대로 둡니다.

`--ignore-skip-worktree-bits`

:   희소 체크아웃 모드에서는 기본적으로 `<pathspec>` 및 `$GIT_DIR/info/sparse-checkout`의 희소 패턴과 일치하는 항목만 업데이트합니다. 이 옵션은 희소 패턴을 무시하고 `<pathspec>`의 모든 파일을 무조건 복원합니다.

`--recurse-submodules`
`--no-recurse-submodules`

:   `<pathspec>`이 활성 서브모듈을 지정하고 복원 위치에 작업 트리가 포함되어 있으면, 이 옵션을 지정했을 때에만 서브모듈이 업데이트됩니다. 이 경우 서브모듈의 작업 트리는 상위 프로젝트에 기록된 커밋으로 복원되고, 로컬 수정 사항은 덮어쓰입니다. 아무것도 사용하지 않으면(또는 `--no-recurse-submodules`를 사용하면) 서브모듈의 작업 트리는 업데이트되지 않습니다. [git-checkout(1)](git-checkout.md)과 마찬가지로 서브모듈의 `HEAD`를 분리합니다.

`--overlay`
`--no-overlay`

:   오버레이(overlay) 모드에서는 복원할 때 파일을 절대 제거하지 않습니다. 비오버레이(no-overlay) 모드에서는 `--source=<tree>`의 `<tree>`에 나타나지 않는 추적 파일을 제거하여 `<tree>`와 정확히 일치하게 합니다. 기본값은 비오버레이 모드입니다.

`--pathspec-from-file=<file>`

:   pathspec을 명령줄 인수 대신 `<file>`로 전달합니다. `<file>`이 정확히 `-`이면 표준 입력을 사용합니다. pathspec 요소는 *LF* 또는 *CR*/*LF*로 구분됩니다. pathspec 요소는 구성 변수 `core.quotePath`에 대해 설명된 대로 따옴표로 묶을 수 있습니다([git-config(1)](git-config.md) 참고). `--pathspec-file-nul` 및 전역 `--literal-pathspecs`도 참고하세요.

`--pathspec-file-nul`

:   `--pathspec-from-file`과 함께 사용할 때만 의미가 있습니다. pathspec 요소는 *NUL* 문자로 구분되고 그 밖의 모든 문자는 문자 그대로 취급됩니다(줄 바꿈과 따옴표 포함).

`--`

:   이후의 인수를 옵션으로 해석하지 않습니다.

`<pathspec>...`

:   작업의 영향을 받는 경로를 제한합니다.

    자세한 내용은 [gitglossary(7)](gitglossary.md)의 *pathspec* 항목을 참고하세요.

## 예제

다음 순서는 `master` 브랜치로 전환하고, `Makefile`을 두 리비전 전으로 되돌리고, 실수로 `hello.c`를 삭제한 다음, 인덱스에서 다시 가져옵니다.

```text
$ git switch master
$ git restore --source master~2 Makefile  (1)
$ rm -f hello.c
$ git restore hello.c                     (2)
```

1. 다른 커밋에서 파일을 꺼냅니다.
2. 인덱스에서 `hello.c`를 복원합니다.

인덱스의 버전과 일치하도록 *모든* C 소스 파일을 복원하려면 다음과 같이 할 수 있습니다.

```text
$ git restore '*.c'
```

`*.c`를 감싼 따옴표에 유의하세요. 파일 글로빙은 (셸이 작업 트리에서가 아니라) 인덱스의 항목과 일치시키는 데 사용되므로, 더 이상 작업 트리에 없더라도 `hello.c` 파일도 복원됩니다.

현재 디렉터리의 모든 파일을 복원하려면 다음과 같이 합니다.

```text
$ git restore .
```

또는 *top* pathspec 매직([gitglossary(7)](gitglossary.md) 참고)으로 모든 작업 트리 파일을 복원하려면 다음과 같이 합니다.

```text
$ git restore :/
```

`HEAD`의 버전과 일치하도록 인덱스의 파일을 복원하려면 다음과 같이 합니다(이는 [git-reset(1)](git-reset.md)을 사용하는 것과 같습니다).

```text
$ git restore --staged hello.c
```

또는 인덱스와 작업 트리를 모두 복원할 수 있습니다(이는 [git-checkout(1)](git-checkout.md)을 사용하는 것과 같습니다).

```text
$ git restore --source=HEAD --staged --worktree hello.c
```

또는 더 실용적이지만 읽기는 더 어려운 짧은 형식을 사용할 수도 있습니다.

```text
$ git restore -s@ -SW hello.c
```

## 함께 보기

[git-checkout(1)](git-checkout.md), [git-reset(1)](git-reset.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
