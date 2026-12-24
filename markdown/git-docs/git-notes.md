<!-- 원문: https://git-scm.com/docs/git-notes | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-notes(1)

## 이름

git-notes - 객체 노트 추가 또는 살펴보기

## 개요

```text
git notes [list [<object>]]
git notes add [-f] [--allow-empty] [--[no-]separator | --separator=<paragraph-break>] [--[no-]stripspace] [-F <file> | -m <msg> | (-c | -C) <object>] [-e] [<object>]
git notes copy [-f] ( --stdin | <from-object> [<to-object>] )
git notes append [--allow-empty] [--[no-]separator | --separator=<paragraph-break>] [--[no-]stripspace] [-F <file> | -m <msg> | (-c | -C) <object>] [-e] [<object>]
git notes edit [--allow-empty] [<object>] [--[no-]stripspace]
git notes show [<object>]
git notes merge [-v | -q] [-s <strategy> ] <notes-ref>
git notes merge --commit [-v | -q]
git notes merge --abort [-v | -q]
git notes remove [--ignore-missing] [--stdin] [<object>…]
git notes prune [-n] [-v]
git notes get-ref
```

## 설명

객체 자체는 건드리지 않고 객체에 첨부된 노트를 추가, 제거하거나 읽습니다.

기본적으로 노트는 `refs/notes/commits`에 저장되고 거기에서 읽지만, 이 기본값은 재정의할 수 있습니다. 아래의 [옵션](#OPTIONS), [구성](#CONFIGURATION), [환경](#ENVIRONMENT) 절을 참고하세요. 이 참조가 없으면 노트를 저장하기 위해 처음 필요할 때 조용히 만들어집니다.

노트의 일반적인 용도는 커밋 자체를 변경하지 않고 커밋 메시지를 보충하는 것입니다. `git log`로 원래 커밋 메시지와 함께 노트를 표시할 수 있습니다. 노트를 커밋 객체에 저장된 메시지와 구분하기 위해, 들여쓰지 않은 "Notes (`<refname>`):" 줄(`refs/notes/commits`의 경우 "Notes:") 다음에 메시지처럼 들여써서 표시합니다.

`--notes` 옵션을 사용하여 `git format-patch`로 준비한 패치에 노트를 추가할 수도 있습니다. 이러한 노트는 대시 세 개로 된 구분선 다음에 패치 설명으로 추가됩니다.

`git log`가 표시하는 노트를 변경하려면 [구성](#CONFIGURATION)의 `notes.displayRef` 설명을 참고하세요.

커밋을 재작성하는 명령을 거쳐도 노트를 이어서 유지하는 방법은 `notes.rewrite.<command>` 구성을 참고하세요.

## 하위 명령

`list`

:   지정한 객체의 노트 객체를 나열합니다. 객체를 지정하지 않으면 모든 노트 객체와 그 노트가 주석을 다는 객체의 목록을 ("`<note-object> <annotated-object>`" 형식으로) 표시합니다. 하위 명령을 지정하지 않은 경우의 기본 하위 명령입니다.

`add`

:   지정한 객체(기본값은 `HEAD`)에 노트를 추가합니다. 객체에 이미 노트가 있으면 중단합니다(기존 노트를 덮어쓰려면 `-f`를 사용합니다). 그러나 `add`를 대화식으로 사용하는 경우(편집기로 노트 내용을 제공하는 경우)에는 중단하는 대신 (`edit` 하위 명령처럼) 기존 노트가 편집기에 열립니다. `-m`과 `-F`를 여러 번 지정하면 메시지 사이에 빈 줄이 삽입됩니다. 다른 구분자를 삽입하려면 `--separator` 옵션을 사용합니다. `-e`를 사용하면 노트를 추가하기 전에 `-m`과 `-F` 옵션으로 제공한 메시지를 대화식으로(편집기를 사용하여) 편집하고 다듬을 수 있습니다.

`copy`

:   첫 번째 객체의 노트를 두 번째 객체(기본값은 `HEAD`)로 복사합니다. 두 번째 객체에 이미 노트가 있거나 첫 번째 객체에 노트가 없으면 중단합니다(두 번째 객체의 기존 노트를 덮어쓰려면 `-f`를 사용합니다). 이 하위 명령은 다음과 같습니다: `git notes add [-f] -C $`(`git notes list <from-object>`) `<to-object>`

    `--stdin` 모드에서는 표준 입력에서 다음 형식의 줄을 받아

    ```text
    <from-object> SP <to-object> [ SP <rest> ] LF
    ```

    각 `<from-object>`의 노트를 대응하는 `<to-object>`로 복사합니다. (이 명령이 `post-rewrite` 훅에 주어지는 입력을 읽을 수 있도록 선택 사항인 `<rest>`는 무시됩니다.)

    `--stdin`은 명령줄에 지정한 객체 이름과 함께 사용할 수 없습니다.

`append`

:   객체(기본값은 `HEAD`)에 대해 `-m` 또는 `-F` 옵션으로 지정한 새 메시지를 기존 노트에 덧붙이거나, 노트가 없으면 새 노트로 추가합니다. 기존 노트에 덧붙일 때는 새 메시지마다 앞에 단락 구분자로 빈 줄을 추가합니다. 구분자는 `--separator` 옵션으로 사용자 지정할 수 있습니다. `-e`를 사용하면 노트를 덧붙이기 전에 `-m`과 `-F` 옵션으로 지정한 노트를 대화식으로(편집기를 사용하여) 편집합니다.

`edit`

:   지정한 객체(기본값은 `HEAD`)의 노트를 편집합니다.

`show`

:   지정한 객체(기본값은 `HEAD`)의 노트를 표시합니다.

`merge`

:   지정한 노트 참조를 현재 노트 참조에 병합합니다. 병합 기준(있는 경우) 이후 지정한 노트 참조("원격"이라고 함)에서 이루어진 변경 사항을 현재 노트 참조("로컬"이라고 함)에 병합하려고 시도합니다.

    충돌이 발생했는데 충돌하는 노트를 자동으로 해결하는 전략(["노트 병합 전략"](#NOTES_MERGE_STRATEGIES) 절 참고)을 지정하지 않았으면 `manual` 해결기를 사용합니다. 이 해결기는 충돌하는 노트를 특수 워크트리(`.git/NOTES_MERGE_WORKTREE`)에 체크아웃하고, 사용자에게 그곳에서 충돌을 수동으로 해결하라고 안내합니다. 작업을 마치면 `git notes merge --commit`으로 병합을 마무리하거나 `git notes merge --abort`로 병합을 중단할 수 있습니다.

`remove`

:   지정한 객체(기본값은 `HEAD`)의 노트를 제거합니다. 명령줄에서 객체를 지정하지 않거나 하나만 지정하면 `edit` 하위 명령에 빈 노트 메시지를 지정하는 것과 같습니다.

    `--stdin` 모드에서는 표준 입력으로 주어진 객체 이름의 노트도 제거합니다. 다시 말해, `--stdin`은 명령줄의 객체 이름과 함께 사용할 수 있습니다.

`prune`

:   존재하지 않거나 도달할 수 없는 객체의 노트를 모두 제거합니다.

`get-ref`

:   현재 노트 참조를 출력합니다. (예를 들어 스크립트에서) 현재 노트 참조를 쉽게 가져오는 방법을 제공합니다.

## 옵션 {#OPTIONS}

`-f`
`--force`

:   이미 노트가 있는 객체에 노트를 추가할 때 (중단하는 대신) 기존 노트를 덮어씁니다.

`-m <msg>`
`--message=<msg>`

:   (입력을 요청하는 대신) 지정한 노트 메시지를 사용합니다. `-m` 옵션을 여러 번 지정하면 각 값을 별도의 단락으로 이어 붙입니다.

`-F <file>`
`--file=<file>`

:   지정한 파일에서 노트 메시지를 가져옵니다. 표준 입력에서 노트 메시지를 읽으려면 `-`를 사용합니다.

`-C <object>`
`--reuse-message=<object>`

:   지정한 블롭 객체(예: 다른 노트)를 노트 메시지로 사용합니다. (객체 사이에 노트를 복사하려면 대신 `git notes copy <object>`를 사용하세요.) 기본 동작이 메시지를 그대로 복사하는 것이므로 `--no-stripspace`도 적용됩니다.

`-c <object>`
`--reedit-message=<object>`

:   `-C`와 비슷하지만 `-c`를 사용하면 편집기가 호출되어 사용자가 노트 메시지를 추가로 편집할 수 있습니다.

`--allow-empty`

:   빈 노트 객체를 저장할 수 있게 합니다. 기본 동작은 빈 노트를 자동으로 제거하는 것입니다.

`--separator=<paragraph-break>`
`--separator`
`--no-separator`

:   사용자 지정 단락 구분자로 사용할 문자열을 지정합니다(필요하면 끝에 줄바꿈이 추가됩니다). `--no-separator`를 지정하면 단락 사이에 구분자를 추가하지 않습니다. 기본값은 빈 줄입니다.

`--stripspace`
`--no-stripspace`

:   공백을 정리합니다. 구체적으로는 다음과 같습니다([git-stripspace(1)](git-stripspace.md) 참고).

    - 모든 줄에서 끝의 공백 제거
    - 연속된 여러 빈 줄을 하나의 빈 줄로 축소
    - 입력의 시작과 끝에서 빈 줄 제거
    - 필요하면 마지막 줄에 누락된 `\n` 추가

    `-C`/`--reuse-message`를 제외하면 `--stripspace`가 기본값입니다. 그러나 이는 비슷한 옵션의 순서에 따라 달라진다는 점에 유의하세요. 예를 들어 `-C <object> -m<message>`의 경우 `-m`의 기본값이 앞의 `-C`를 재정의하므로 `--stripspace`가 사용됩니다. 이는 알려진 제한 사항이며 향후 수정될 수 있습니다.

`--ref=<ref>`

:   `<ref>`에 있는 노트 트리를 조작합니다. `GIT_NOTES_REF`와 `core.notesRef` 구성을 재정의합니다. 참조가 `refs/notes/`로 시작하면 전체 참조 이름을 지정한 것입니다. `notes/`로 시작하면 `refs/`를, 그 외의 경우에는 `refs/notes/`를 앞에 붙여 참조의 전체 이름을 만듭니다.

`--ignore-missing`

:   노트가 첨부되지 않은 객체에서 노트를 제거하도록 요청하는 것을 오류로 간주하지 않습니다.

`--stdin`

:   `remove`와 `copy`에서만 유효합니다. 각 하위 명령을 참고하세요.

`-n`
`--dry-run`

:   아무것도 제거하지 않고, 노트가 제거될 객체의 이름만 보고합니다.

`-s <strategy>`
`--strategy=<strategy>`

:   노트를 병합할 때 지정한 전략을 사용하여 노트 충돌을 해결합니다. 다음 전략을 인식합니다: `manual`(기본값), `ours`, `theirs`, `union`, `cat_sort_uniq`. 이 옵션은 `notes.mergeStrategy` 구성 설정을 재정의합니다. 각 노트 병합 전략에 대한 자세한 내용은 아래의 ["노트 병합 전략"](#NOTES_MERGE_STRATEGIES) 절을 참고하세요.

`--commit`

:   진행 중인 `git notes merge`를 마무리합니다. `git notes merge`가 `.git/NOTES_MERGE_WORKTREE`에 저장한 충돌을 해결한 뒤 이 옵션을 사용합니다. `git notes merge`가 만든 부분 병합 커밋(`.git/NOTES_MERGE_PARTIAL`에 저장됨)에 `.git/NOTES_MERGE_WORKTREE`의 노트를 추가하여 커밋을 수정합니다. 심볼릭 참조 `.git/NOTES_MERGE_REF`에 저장된 노트 참조는 결과 커밋으로 갱신됩니다.

`--abort`

:   진행 중인 `git notes merge`, 즉 충돌이 있는 노트 병합을 중단/재설정합니다. 노트 병합과 관련된 모든 파일을 제거하기만 합니다.

`-q`
`--quiet`

:   노트를 병합할 때 조용히 동작합니다.

`-v`
`--verbose`

:   노트를 병합할 때 더 자세히 출력합니다. 노트를 정리할 때는 노트가 제거되는 모든 객체의 이름을 보고합니다.

## 논의

커밋 노트는 객체에 대한 추가 정보(보통 커밋 메시지를 보충하는 정보)를 담은 블롭입니다. 이 블롭은 노트 참조에서 가져옵니다. 노트 참조는 보통 "파일"을 담은 브랜치이며, 파일의 경로는 노트가 설명하는 객체의 이름입니다. 성능상의 이유로 일부 디렉터리 구분자가 포함됩니다 <sup>[[1](#_footnotedef_1)]</sup>.

노트를 변경할 때마다 지정한 노트 참조에 새 커밋이 만들어집니다. 따라서 `git log -p notes/commits` 등을 호출하여 노트의 이력을 살펴볼 수 있습니다. 현재 커밋 메시지에는 어떤 작업이 갱신을 일으켰는지만 기록되며, 커밋 작성자는 일반적인 규칙([git-commit(1)](git-commit.md) 참고)에 따라 결정됩니다. 이러한 세부 사항은 향후 변경될 수 있습니다.

노트 참조가 트리 객체를 직접 가리키는 것도 허용됩니다. 이 경우 `git log -p -g <refname>`으로 노트의 이력을 읽을 수 있습니다.

## 노트 병합 전략 {#NOTES_MERGE_STRATEGIES}

기본 노트 병합 전략은 `manual`입니다. 이 전략은 노트 충돌을 해결하기 위한 특수 작업 트리(`.git/NOTES_MERGE_WORKTREE`)에 충돌하는 노트를 체크아웃하고, 사용자에게 그 작업 트리에서 충돌을 해결하라고 안내합니다. 작업을 마치면 `git notes merge --commit`으로 병합을 마무리하거나 `git notes merge --abort`로 병합을 중단할 수 있습니다.

사용자는 `-s`/`--strategy` 옵션을 사용하거나 `notes.mergeStrategy`를 알맞게 구성하여 다음 중 하나의 자동 병합 전략을 선택할 수 있습니다.

`ours`는 로컬 버전(즉, 현재 노트 참조)을 우선하여 충돌하는 노트를 자동으로 해결합니다.

`theirs`는 원격 버전(즉, 현재 노트 참조로 병합되는 지정된 노트 참조)을 우선하여 노트 충돌을 자동으로 해결합니다.

`union`은 로컬 버전과 원격 버전을 이어 붙여 노트 충돌을 자동으로 해결합니다.

`cat_sort_uniq`는 `union`과 비슷하지만, 로컬 버전과 원격 버전을 이어 붙이는 데 더해 결과 줄을 정렬하고 중복된 줄을 결과에서 제거합니다. 이는 로컬 버전과 원격 버전에 "cat | sort | uniq" 셸 파이프라인을 적용하는 것과 같습니다. 이 전략은 노트가 줄 기반 형식을 따르고 병합 결과에 중복된 줄이 없기를 원할 때 유용합니다. 병합 전에 로컬 버전이나 원격 버전에 중복된 줄이 있었다면 그것도 이 노트 병합 전략에 의해 제거됩니다.

## 예제

노트를 사용하면 커밋을 작성할 당시에는 없던 정보를 주석으로 추가할 수 있습니다.

```text
$ git notes add -m 'Tested-by: Johannes Sixt <j6t@kdbg.org>' 72a144e2
$ git show -s 72a144e
[...]
    Signed-off-by: Junio C Hamano <gitster@pobox.com>

Notes:
    Tested-by: Johannes Sixt <j6t@kdbg.org>
```

원칙적으로 노트는 일반적인 Git 블롭이며, 어떤 종류의 형식이든(형식이 없어도) 허용됩니다. `git hash-object`를 사용하면 임의의 파일에서 바이너리 안전 방식으로 노트를 만들 수 있습니다.

```text
$ cc *.c
$ blob=$(git hash-object -w a.out)
$ git notes --ref=built add --allow-empty -C "$blob" HEAD
```

(`git notes --ref=built add -F a.out HEAD`는 바이너리 안전하지 않으므로 단순히 이것을 사용할 수는 없습니다.) 물론 텍스트 형식이 아닌 노트를 `git log`로 표시하는 것은 그다지 의미가 없으므로, 그러한 노트를 사용한다면 이를 유용하게 활용할 특수 목적의 도구를 작성해야 할 것입니다.

## 구성 {#CONFIGURATION}

`core.notesRef`

:   `refs/notes/commits` 대신 읽고 조작할 노트 참조입니다. 축약하지 않은 참조 이름이어야 합니다. 이 설정은 환경 변수와 명령줄로 재정의할 수 있습니다.

이 절에서 이 줄 위의 모든 내용은 [git-config(1)](git-config.md) 문서에서 가져온 것이 아닙니다. 다음 내용은 그 문서에 있는 것과 같습니다.

`notes.mergeStrategy`

:   노트 충돌을 해결할 때 기본으로 선택할 병합 전략입니다. `manual`, `ours`, `theirs`, `union`, `cat_sort_uniq` 중 하나여야 합니다. 기본값은 `manual`입니다. 각 전략에 대한 자세한 내용은 [git-notes(1)](#)의 "NOTES MERGE STRATEGIES" 섹션을 참고하세요.

    이 설정은 [git-notes(1)](#)에 `--strategy` 옵션을 전달하여 재정의할 수 있습니다.

`notes.<name>.mergeStrategy`

:   `refs/notes/<name>`으로 노트 병합을 할 때 선택할 병합 전략입니다. 더 일반적인 `notes.mergeStrategy`를 재정의합니다. 사용 가능한 전략에 대한 자세한 내용은 [git-notes(1)](#)의 "NOTES MERGE STRATEGIES" 섹션을 참고하세요.

`notes.displayRef`

:   `git log` 계열 명령으로 커밋 메시지를 표시할 때, `core.notesRef` 또는 `GIT_NOTES_REF`로 설정된 기본값에 더해 노트를 읽어 올 참조(glob이거나 두 번 이상 지정된 경우 여러 참조)입니다.

    이 설정은 `GIT_NOTES_DISPLAY_REF` 환경 변수로 재정의할 수 있으며, 이 변수는 콜론으로 구분된 참조 또는 glob 목록이어야 합니다.

    존재하지 않는 참조에 대해서는 경고가 표시되지만, 어떤 참조와도 일치하지 않는 glob은 조용히 무시됩니다.

    이 설정은 [git-log(1)](git-log.md) 계열 명령의 `--no-notes` 옵션이나 그 명령들이 받는 `--notes=<ref>` 옵션으로 비활성화할 수 있습니다.

    `core.notesRef`의 유효한 값(`GIT_NOTES_REF`로 재정의되었을 수 있음)도 표시할 참조 목록에 암묵적으로 추가됩니다.

`notes.rewrite.<command>`

:   `<command>`(현재 `amend` 또는 `rebase`)로 커밋을 다시 쓸 때 이 변수가 `false`이면 git은 원래 커밋에서 다시 쓴 커밋으로 노트를 복사하지 않습니다. 기본값은 `true`입니다. 아래의 `notes.rewriteRef`도 참고하세요.

    이 설정은 `GIT_NOTES_REWRITE_REF` 환경 변수로 재정의할 수 있으며, 이 변수는 콜론으로 구분된 참조 또는 glob 목록이어야 합니다.

`notes.rewriteMode`

:   다시 쓰기 중에 노트를 복사할 때(`notes.rewrite.<command>` 옵션 참고) 대상 커밋에 이미 노트가 있으면 어떻게 할지 결정합니다. `overwrite`, `concatenate`, `cat_sort_uniq`, `ignore` 중 하나여야 합니다. 기본값은 `concatenate`입니다.

    이 설정은 `GIT_NOTES_REWRITE_MODE` 환경 변수로 재정의할 수 있습니다.

`notes.rewriteRef`

:   다시 쓰기 중에 노트를 복사할 때, 노트를 복사할 (완전한 형식의) 참조를 지정합니다. glob일 수도 있으며, 이 경우 일치하는 모든 참조의 노트가 복사됩니다. 이 구성을 여러 번 지정할 수도 있습니다.

    기본값이 없으므로 노트 다시 쓰기를 활성화하려면 이 변수를 구성해야 합니다. 기본 커밋 노트에 대한 다시 쓰기를 활성화하려면 `refs/notes/commits`로 설정합니다.

    `GIT_NOTES_REWRITE_REF` 환경 변수로 재정의할 수 있습니다. 형식에 대한 추가 설명은 위의 `notes.rewrite.<command>`를 참고하세요.

## 환경 {#ENVIRONMENT}

`GIT_NOTES_REF`

:   `refs/notes/commits` 대신 노트를 조작할 참조입니다. `core.notesRef` 설정을 재정의합니다.

`GIT_NOTES_DISPLAY_REF`

:   커밋 메시지를 표시할 때 `core.notesRef` 또는 `GIT_NOTES_REF`의 기본값에 더해 노트를 읽어 올 참조를 나타내는, 콜론으로 구분된 참조 또는 글롭의 목록입니다. `notes.displayRef` 설정을 재정의합니다.

    존재하지 않는 참조에 대해서는 경고가 표시되지만, 어떤 참조와도 일치하지 않는 glob은 조용히 무시됩니다.

`GIT_NOTES_REWRITE_MODE`

:   재작성 중에 노트를 복사할 때 대상 커밋에 이미 노트가 있으면 어떻게 할지 지정합니다. `overwrite`, `concatenate`, `cat_sort_uniq`, `ignore` 중 하나여야 합니다. `core.rewriteMode` 설정을 재정의합니다.

`GIT_NOTES_REWRITE_REF`

:   커밋을 재작성할 때 원래 커밋에서 재작성된 커밋으로 복사할 노트를 지정합니다. 콜론으로 구분된 참조 또는 글롭의 목록이어야 합니다.

    환경에 설정되어 있지 않으면 복사할 노트의 목록은 `notes.rewrite.<command>`와 `notes.rewriteRef` 설정에 따라 결정됩니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.

<a id="_footnotedef_1"></a>

[1](#_footnoteref_1). 허용되는 경로 이름은 *bf*`/`*fe*`/`*30*`/`*…*`/`*680d5a…* 형식입니다. 즉, 각각 두 자리 16진수로 된 디렉터리 이름이 이어지고, 그 뒤에 객체 ID의 나머지 부분으로 된 파일 이름이 옵니다.
