<!-- 원문: https://git-scm.com/docs/git-difftool | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-difftool(1)

## 이름

git-difftool - 일반적인 diff 도구로 변경 사항 표시하기

## 개요

```text
git difftool [<options>] [<commit> [<commit>]] [--] [<path>…]
```

## 설명

`git difftool`은 일반적인 diff 도구를 사용하여 리비전 사이의 파일을 비교하고 편집할 수 있게 해 주는 Git 명령입니다. `git difftool`은 `git diff`의 프런트엔드이며 같은 옵션과 인수를 받습니다. [git-diff(1)](git-diff.md)를 참고하세요.

## 옵션

`-d`
`--dir-diff`

:   수정된 파일을 임시 위치에 복사하고 그 파일들에 대해 디렉터리 diff를 수행합니다. 이 모드는 diff 도구를 실행하기 전에 절대 묻지 않습니다.

`-y`
`--no-prompt`

:   diff 도구를 실행하기 전에 묻지 않습니다.

`--prompt`

:   diff 도구를 호출할 때마다 먼저 묻습니다. 이것이 기본 동작이며, 이 옵션은 구성 설정을 재정의하기 위해 제공됩니다.

`--rotate-to=<file>`

:   `<file>`의 diff부터 표시하기 시작합니다. 그 앞의 경로는 끝으로 옮겨져 출력됩니다.

`--skip-to=<file>`

:   `<file>`의 diff부터 표시하기 시작하고, 그 앞의 모든 경로는 건너뜁니다.

`-t <tool>`
`--tool=<tool>`

:   `<tool>`로 지정한 diff 도구를 사용합니다. 유효한 값에는 emerge, kompare, meld, vimdiff가 있습니다. 유효한 `<tool>` 설정 목록을 보려면 `git difftool --tool-help`를 실행하세요.

    diff 도구를 지정하지 않으면 `git difftool`은 구성 변수 `diff.tool`을 사용합니다. 구성 변수 `diff.tool`이 설정되지 않았으면 `git difftool`이 적절한 기본값을 선택합니다.

    구성 변수 `difftool.<tool>.path`를 설정하여 도구의 전체 경로를 명시적으로 제공할 수 있습니다. 예를 들어 `difftool.kdiff3.path`를 설정하여 kdiff3의 절대 경로를 구성할 수 있습니다. 설정하지 않으면 `git difftool`은 도구를 PATH에서 사용할 수 있다고 가정합니다.

    알려진 diff 도구 중 하나를 실행하는 대신, 구성 변수 `difftool.<tool>.cmd`에 호출할 명령줄을 지정하여 `git difftool`이 다른 프로그램을 실행하도록 사용자 지정할 수 있습니다.

    (`-t`나 `--tool` 옵션 또는 `diff.tool` 구성 변수를 통해) 이 도구로 `git difftool`을 호출하면 구성된 명령줄이 다음 변수를 사용할 수 있는 상태로 호출됩니다. `$LOCAL`은 diff의 변경 전 이미지 내용이 들어 있는 임시 파일의 이름으로 설정되고, `$REMOTE`는 diff의 변경 후 이미지 내용이 들어 있는 임시 파일의 이름으로 설정됩니다. `$MERGED`는 비교 중인 파일의 이름입니다. `$BASE`는 사용자 지정 병합 도구 명령과의 호환성을 위해 제공되며 `$MERGED`와 값이 같습니다.

`--tool-help`

:   `--tool`과 함께 사용할 수 있는 diff 도구의 목록을 출력합니다.

`--symlinks`
`--no-symlinks`

:   `git difftool`의 기본 동작은 `--dir-diff` 모드로 실행되고 비교의 오른쪽이 작업 트리의 파일과 같은 내용일 때 작업 트리로 향하는 심볼릭 링크를 만드는 것입니다.

    `--no-symlinks`를 지정하면 `git difftool`이 대신 사본을 만듭니다. Windows에서는 `--no-symlinks`가 기본값입니다.

`-x <command>`
`--extcmd=<command>`

:   diff를 볼 사용자 지정 명령을 지정합니다. 이 옵션을 지정하면 `git-difftool`은 구성된 기본값을 무시하고 `<command> $LOCAL $REMOTE`를 실행합니다. 추가로 환경에 `$BASE`가 설정됩니다.

`-g`
`--gui`
`--no-gui`

:   `-g` 또는 `--gui` 옵션으로 `git-difftool`을 호출하면 기본 diff 도구를 `diff.tool` 대신 구성된 `diff.guitool` 변수에서 읽습니다. 구성 변수 `difftool.guiDefault`를 사용하여 자동으로 선택되게 할 수 있습니다. `--no-gui` 옵션으로 이 설정들을 재정의할 수 있습니다. `diff.guitool`이 설정되지 않았으면 도구를 찾을 때까지 `merge.guitool`, `diff.tool`, `merge.tool` 순서로 대체합니다.

`--trust-exit-code`
`--no-trust-exit-code`

:   diff 도구가 보고한 오류는 기본적으로 무시됩니다. 호출된 diff 도구가 0이 아닌 종료 코드를 반환할 때 `git-difftool`이 종료하게 하려면 `--trust-exit-code`를 사용하세요.

    `--trust-exit-code`를 사용하면 `git-difftool`은 호출된 도구의 종료 코드를 그대로 전달합니다.

지원하는 옵션의 전체 목록은 [git-diff(1)](git-diff.md)를 참고하세요.

## 구성

`git difftool`은 difftool용 구성 변수가 정의되어 있지 않으면 그에 해당하는 `git mergetool` 구성 변수를 대신 사용합니다.

이 절에서 이 줄 위의 모든 내용은 [git-config(1)](git-config.md) 문서에서 가져온 것이 아닙니다. 다음 내용은 그 문서에 있는 것과 같습니다.

`diff.tool`

:   [git-difftool(1)](#)이 사용할 diff 도구를 제어합니다. 이 변수는 `merge.tool`에 구성된 값을 재정의합니다. 아래 목록은 유효한 내장 값을 보여 줍니다. 그 밖의 값은 사용자 정의 diff 도구로 취급되며, 해당하는 `difftool.<tool>.cmd` 변수가 정의되어 있어야 합니다.

`diff.guitool`

:   `-g`/`--gui` 플래그가 지정되었을 때 [git-difftool(1)](#)이 사용할 diff 도구를 제어합니다. 이 변수는 `merge.guitool`에 구성된 값을 재정의합니다. 아래 목록은 유효한 내장 값을 보여 줍니다. 그 밖의 값은 사용자 정의 diff 도구로 취급되며, 해당하는 `difftool.<guitool>.cmd` 변수가 정의되어 있어야 합니다.

    `araxis`

    :   Araxis Merge를 사용합니다(그래픽 세션 필요).

    `bc`

    :   Beyond Compare를 사용합니다(그래픽 세션 필요).

    `bc3`

    :   Beyond Compare를 사용합니다(그래픽 세션 필요).

    `bc4`

    :   Beyond Compare를 사용합니다(그래픽 세션 필요).

    `codecompare`

    :   Code Compare를 사용합니다(그래픽 세션 필요).

    `deltawalker`

    :   DeltaWalker를 사용합니다(그래픽 세션 필요).

    `diffmerge`

    :   DiffMerge를 사용합니다(그래픽 세션 필요).

    `diffuse`

    :   Diffuse를 사용합니다(그래픽 세션 필요).

    `ecmerge`

    :   ECMerge를 사용합니다(그래픽 세션 필요).

    `emerge`

    :   Emacs의 Emerge를 사용합니다.

    `examdiff`

    :   ExamDiff Pro를 사용합니다(그래픽 세션 필요).

    `guiffy`

    :   Guiffy의 Diff Tool을 사용합니다(그래픽 세션 필요).

    `gvimdiff`

    :   gVim을 사용합니다(그래픽 세션 필요).

    `kdiff3`

    :   KDiff3을 사용합니다(그래픽 세션 필요).

    `kompare`

    :   Kompare를 사용합니다(그래픽 세션 필요).

    `meld`

    :   Meld를 사용합니다(그래픽 세션 필요).

    `nvimdiff`

    :   Neovim을 사용합니다.

    `opendiff`

    :   FileMerge를 사용합니다(그래픽 세션 필요).

    `p4merge`

    :   HelixCore P4Merge를 사용합니다(그래픽 세션 필요).

    `smerge`

    :   Sublime Merge를 사용합니다(그래픽 세션 필요).

    `tkdiff`

    :   TkDiff를 사용합니다(그래픽 세션 필요).

    `vimdiff`

    :   Vim을 사용합니다.

    `vscode`

    :   Visual Studio Code를 사용합니다(그래픽 세션 필요).

    `winmerge`

    :   WinMerge를 사용합니다(그래픽 세션 필요).

    `xxdiff`

    :   xxdiff를 사용합니다(그래픽 세션 필요).

`difftool.<tool>.cmd`

:   지정한 diff 도구를 호출할 명령을 지정합니다. 지정한 명령은 다음 변수를 사용할 수 있는 상태로 셸에서 평가됩니다. `LOCAL`은 diff 이전 이미지의 내용이 들어 있는 임시 파일의 이름으로, `REMOTE`는 diff 이후 이미지의 내용이 들어 있는 임시 파일의 이름으로 설정됩니다.

    자세한 내용은 [git-difftool(1)](#)의 `--tool=<tool>` 옵션을 참고하세요.

`difftool.<tool>.path`

:   주어진 도구의 경로를 재정의합니다. 도구가 PATH에 없을 때 유용합니다.

`difftool.trustExitCode`

:   호출한 diff 도구가 0이 아닌 종료 상태를 반환하면 difftool을 종료합니다.

    자세한 내용은 [git-difftool(1)](#)의 `--trust-exit-code` 옵션을 참고하세요.

`difftool.prompt`

:   diff 도구를 호출할 때마다 먼저 확인을 요청합니다.

`difftool.guiDefault`

:   기본적으로 `diff.guitool`을 사용하려면(`--gui` 인수를 지정하는 것과 동등함) `true`로, `DISPLAY` 환경 변수 값의 유무에 따라 `diff.guitool` 또는 `diff.tool`을 선택하려면 `auto`로 설정하세요. 기본값은 `false`이며, 이 경우 `diff.guitool`을 사용하려면 `--gui` 인수를 명시적으로 제공해야 합니다.

## 함께 보기

[git-diff(1)](git-diff.md)

:   커밋 사이, 커밋과 작업 트리 사이 등의 변경 사항을 표시합니다.

[git-mergetool(1)](git-mergetool.md)

:   병합 충돌 해결 도구를 실행하여 병합 충돌을 해결합니다.

[git-config(1)](git-config.md)

:   저장소 또는 전역 옵션을 가져오고 설정합니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
