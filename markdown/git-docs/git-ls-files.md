<!-- 원문: https://git-scm.com/docs/git-ls-files | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-ls-files(1)

## 이름

git-ls-files - 인덱스와 작업 트리에 있는 파일의 정보 표시

## 개요

```text
git ls-files [-z] [-t] [-v] [-f]
                [-c|--cached] [-d|--deleted] [-o|--others] [-i|--ignored]
                [-s|--stage] [-u|--unmerged] [-k|--killed] [-m|--modified]
                [--resolve-undo]
                [--directory [--no-empty-directory]] [--eol]
                [--deduplicate]
                [-x <pattern>|--exclude=<pattern>]
                [-X <file>|--exclude-from=<file>]
                [--exclude-per-directory=<file>]
                [--exclude-standard]
                [--error-unmatch] [--with-tree=<tree-ish>]
                [--full-name] [--recurse-submodules]
                [--abbrev[=<n>]] [--format=<format>] [--] [<file>…]
```

## 설명

이 명령은 인덱스의 파일 목록을 실제 작업 디렉터리 목록과 병합하고 두 목록의 다양한 조합을 표시합니다.

여러 플래그를 사용하여 표시할 파일을 결정할 수 있습니다. 인덱스에 항목이 여러 개 있거나 해당 파일 선택 옵션에 여러 상태가 적용되는 경우 각 파일이 여러 번 출력될 수 있습니다.

## 옵션

`-c`
`--cached`

:   Git의 인덱스에 캐시된 모든 파일, 즉 추적되는 모든 파일을 표시합니다. (-c/-s/-d/-o/-u/-k/-m/--resolve-undo 옵션을 지정하지 않은 경우의 기본값입니다.)

`-d`
`--deleted`

:   스테이징되지 않은 삭제가 있는 파일을 표시합니다.

`-m`
`--modified`

:   스테이징되지 않은 수정이 있는 파일을 표시합니다(스테이징되지 않은 삭제도 스테이징되지 않은 수정으로 간주합니다).

`-o`
`--others`

:   그 밖의 파일(즉, 추적되지 않는 파일)을 출력에 표시합니다.

`-i`
`--ignored`

:   무시된 파일만 출력에 표시합니다. 명시적인 *-c* 또는 *-o*와 함께 사용해야 합니다. 인덱스의 파일을 표시할 때(즉, *-c*와 함께 사용할 때)는 제외 패턴과 일치하는 파일만 출력합니다. "그 밖의" 파일을 표시할 때(즉, *-o*와 함께 사용할 때)는 제외 패턴과 일치하는 파일만 표시합니다. 표준 무시 규칙은 자동으로 활성화되지 않으므로 `--exclude*` 옵션이 하나 이상 필요합니다.

`-s`
`--stage`

:   스테이징된 내용의 모드 비트, 객체 이름, 스테이지 번호를 출력에 표시합니다.

`--directory`

:   디렉터리 전체가 "그 밖의" 파일로 분류되면 전체 내용이 아니라 디렉터리 이름만(끝에 슬래시를 붙여) 표시합니다. -o/--others가 없으면 효과가 없습니다.

`--no-empty-directory`

:   빈 디렉터리를 나열하지 않습니다. --directory가 없으면 효과가 없습니다.

`-u`
`--unmerged`

:   병합되지 않은 파일의 정보를 출력에 표시하되, 추적되는 다른 파일은 표시하지 않습니다(--stage를 강제하고 --cached를 재정의합니다).

`-k`
`--killed`

:   추적되는 파일을 파일 시스템에 쓸 수 있도록 파일/디렉터리 충돌 때문에 제거해야 하는, 파일 시스템의 추적되지 않는 파일을 표시합니다.

`--resolve-undo`

:   인덱스에 resolve-undo 정보가 있는 파일을 그 resolve-undo 정보와 함께 표시합니다. (resolve-undo 정보는 "git checkout -m $PATH"를 구현하는 데, 즉 실수로 해결한 병합 충돌을 다시 만드는 데 사용됩니다.)

`-z`

:   출력에서 줄을 \\0으로 종결하고 파일 이름을 따옴표로 묶지 않습니다. 자세한 내용은 아래의 [출력](#OUTPUT)을 참고하세요.

`--deduplicate`

:   파일 이름만 표시하는 경우, 병합 중에 스테이지가 여러 개 있거나 `--deleted`와 `--modified` 옵션을 동시에 지정하여 생길 수 있는 중복을 억제합니다. `-t`, `--unmerged`, `--stage` 옵션 중 하나라도 사용 중이면 이 옵션은 효과가 없습니다.

-x &lt;pattern&gt;
`--exclude=<pattern>`

:   패턴과 일치하는 추적되지 않는 파일을 건너뜁니다. 패턴은 셸 와일드카드 패턴입니다. 자세한 내용은 아래의 [제외 패턴](#EXCLUDE_PATTERNS)을 참고하세요.

-X &lt;file&gt;
`--exclude-from=<file>`

:   &lt;file&gt;에서 제외 패턴을 한 줄에 하나씩 읽습니다.

`--exclude-per-directory=<file>`

:   &lt;file&gt;에서 해당 디렉터리와 그 하위 디렉터리에만 적용되는 추가 제외 패턴을 읽습니다. 사용자용 명령(Porcelain)의 동작 방식을 흉내 내려면 `--exclude-standard` 옵션을 사용하는 편이 더 쉽고 철저합니다.

`--exclude-standard`

:   표준 Git 제외 규칙인 .git/info/exclude, 각 디렉터리의 .gitignore, 사용자의 전역 제외 파일을 추가합니다.

`--error-unmatch`

:   &lt;file&gt; 인수 중 하나라도 다른 옵션이 선택한 경로와 전혀 일치하지 않으면 오류를 보고하고 상태 1로 종료합니다. 예를 들어 `--others`는 추적되지 않는 파일 중에 일치하는 것이 있는지 확인합니다.

`--with-tree=<tree-ish>`

:   --error-unmatch를 사용하여 사용자가 제공한 &lt;file&gt;(즉, 경로 패턴) 인수를 경로로 확장할 때, 지정한 &lt;tree-ish&gt; 이후 인덱스에서 제거된 경로가 아직 존재하는 것처럼 취급합니다. 이 옵션을 `-s`나 `-u` 옵션과 함께 사용하는 것은 의미가 없습니다.

`-t`

:   파일 이름과 함께 상태 태그를 표시합니다. 스크립트 용도로는 거의 항상 [git-status(1)](git-status.md) `--porcelain`과 [git-diff-files(1)](git-diff-files.md) `--name-status`가 더 나은 대안입니다. 사용자는 더 사용하기 쉬운 대안으로 [git-status(1)](git-status.md) `--short`나 [git-diff(1)](git-diff.md) `--name-status`를 살펴보는 것이 좋습니다.

    이 옵션은 각 파일 이름을 표시하는 이유를 상태 태그 형태로 제공합니다(태그 뒤에 공백과 파일 이름이 이어집니다). 상태 태그는 모두 다음 목록에 있는 한 글자입니다.

    H

    :   병합되지 않은 상태도 skip-worktree도 아닌 추적되는 파일

    S

    :   skip-worktree인 추적되는 파일

    M

    :   병합되지 않은 추적되는 파일

    R

    :   스테이징되지 않은 제거/삭제가 있는 추적되는 파일

    C

    :   스테이징되지 않은 수정/변경이 있는 추적되는 파일

    K

    :   추적되는 파일의 체크아웃을 막는 파일/디렉터리 충돌에 속하는 추적되지 않는 경로

    ?

    :   추적되지 않는 파일

    U

    :   resolve-undo 정보가 있는 파일

`-v`

:   `-t`와 비슷하지만 *assume unchanged*로 표시된 파일에는 소문자를 사용합니다([git-update-index(1)](git-update-index.md) 참고).

`-f`

:   `-t`와 비슷하지만 *fsmonitor valid*로 표시된 파일에는 소문자를 사용합니다([git-update-index(1)](git-update-index.md) 참고).

`--full-name`

:   하위 디렉터리에서 실행하면 이 명령은 보통 현재 디렉터리에 상대적인 경로를 출력합니다. 이 옵션은 프로젝트 최상위 디렉터리에 상대적인 경로를 출력하도록 강제합니다.

`--recurse-submodules`

:   저장소의 활성 서브모듈마다 ls-files를 재귀적으로 호출합니다. 현재는 --cached와 --stage 모드만 지원합니다.

`--abbrev[=<n>]`

:   40바이트 전체 16진수 객체 줄을 표시하는 대신, 객체를 고유하게 가리키면서 길이가 16진수 `<n>`자리 이상인 가장 짧은 접두사를 표시합니다. 기본값이 아닌 자릿수는 --abbrev=&lt;n&gt;으로 지정할 수 있습니다.

`--debug`

:   파일을 설명하는 각 줄 뒤에 해당 캐시 항목에 대한 데이터를 추가합니다. 수동으로 검사할 수 있도록 가능한 한 많은 정보를 표시하기 위한 것이며, 정확한 형식은 언제든지 바뀔 수 있습니다.

`--eol`

:   파일의 &lt;eolinfo&gt;와 &lt;eolattr&gt;를 표시합니다. &lt;eolinfo&gt;는 "text" 어트리뷰트가 "auto"일 때(또는 설정되지 않았고 core.autocrlf가 false가 아닐 때) Git이 사용하는 파일 내용 식별 결과입니다. &lt;eolinfo&gt;는 "-text", "none", "lf", "crlf", "mixed", "" 중 하나입니다.

    ""는 파일이 일반 파일이 아니거나, 인덱스에 없거나, 작업 트리에서 접근할 수 없음을 의미합니다.

    &lt;eolattr&gt;는 체크아웃하거나 커밋할 때 사용되는 어트리뷰트로, "", "-text", "text", "text=auto", "text eol=lf", "text eol=crlf" 중 하나입니다. Git 2.10부터 "text=auto eol=lf"와 "text=auto eol=crlf"를 지원합니다.

    일반 파일은 인덱스의 &lt;eolinfo&gt;("i/&lt;eolinfo&gt;")와 작업 트리의 &lt;eolinfo&gt;("w/&lt;eolinfo&gt;")를 모두 표시하고, 그 뒤에 ("attr/&lt;eolattr&gt;")를 표시합니다.

`--sparse`

:   인덱스가 희소(sparse) 인덱스이면 포함된 파일로 확장하지 않고 희소 디렉터리를 표시합니다. 희소 디렉터리는 끝에 슬래시를 붙여 표시합니다. 예를 들어 희소 디렉터리 "x"는 "x/"로 표시합니다.

`--format=<format>`

:   표시할 결과에서 `%`(`fieldname`)을 보간하는 문자열입니다. 또한 `%%`는 `%`로 보간하고, `XX`가 16진수 숫자인 `%xXX`는 16진 코드가 `XX`인 문자로 보간합니다. 예를 들어 `%x00`은 `\0`(NUL), `%x09`는 `\t`(TAB), %x0a는 `\n`(LF)으로 보간합니다. --format은 `-s`, `-o`, `-k`, `-t`, `--resolve-undo`, `--eol`과 함께 사용할 수 없습니다.

`--`

:   이후의 인수를 옵션으로 해석하지 않습니다.

`<file>`

:   표시할 파일입니다. 파일을 지정하지 않으면 지정된 다른 조건과 일치하는 모든 파일을 표시합니다.

## 출력 {#OUTPUT}

*git ls-files*는 파일 이름만 출력합니다. 단, `--stage`를 지정한 경우에는 다음을 출력합니다.

```text
[<tag> ]<mode> <object> <stage> <file>
```

*git ls-files --eol*은 i/&lt;eolinfo&gt;&lt;SPACES&gt;w/&lt;eolinfo&gt;&lt;SPACES&gt;attr/&lt;eolattr&gt;&lt;SPACE\*&gt;&lt;TAB&gt;&lt;file&gt;을 표시합니다.

*git ls-files --unmerged*와 *git ls-files --stage*를 사용하면 병합되지 않은 경로의 자세한 정보를 살펴볼 수 있습니다.

병합되지 않은 경로의 경우 인덱스는 하나의 모드/SHA-1 쌍을 기록하는 대신 최대 세 쌍을 기록합니다. 스테이지 1에는 트리 O의 것, 스테이지 2에는 A의 것, 스테이지 3에는 B의 것을 기록합니다. 사용자(또는 사용자용 명령)는 이 정보를 사용하여 해당 경로에 최종적으로 무엇을 기록해야 하는지 확인할 수 있습니다. (상태에 대한 자세한 내용은 [git-read-tree(1)](git-read-tree.md) 참고)

`-z` 옵션이 없으면 "특이한" 문자가 들어 있는 경로 이름은 구성 변수 `core.quotePath`에서 설명한 대로 따옴표로 감쌉니다([git-config(1)](git-config.md) 참고). `-z`를 사용하면 파일 이름을 그대로 출력하고 줄을 NUL 바이트로 종료합니다.

`--format` 옵션을 사용하면 사용자 지정 형식으로 출력할 수 있습니다. 이 옵션은 `%`(`fieldname`) 표기를 사용하여 여러 필드를 보간할 수 있습니다. 예를 들어 "objectname"과 "path" 필드만 필요하다면 다음과 같이 특정 "--format"을 지정하여 실행할 수 있습니다.

```text
git ls-files --format='%(objectname) %(path)'
```

## 필드 이름

각 경로의 표시 방식은 `--format=<format>` 옵션으로 사용자 지정할 수 있습니다. 이때 &lt;format&gt; 문자열의 %(fieldname)이 인덱스 항목의 여러 측면에 맞게 보간됩니다. 다음 "fieldname"을 인식합니다.

objectmode

:   인덱스에 기록된 파일의 모드입니다.

objecttype

:   인덱스에 기록된 파일의 객체 유형입니다.

objectname

:   인덱스에 기록된 파일의 이름입니다.

objectsize[:padded]

:   인덱스에 기록된 파일의 객체 크기입니다(객체가 `commit` 또는 `tree`이면 "-"). "%(objectsize:padded)"로 크기를 채움 형식으로도 표시할 수 있습니다.

stage

:   인덱스에 기록된 파일의 스테이지입니다.

eolinfo:index
eolinfo:worktree

:   해당 경로의 인덱스 또는 워크트리에 있는 내용의 &lt;eolinfo&gt;(`--eol` 옵션 설명 참고)입니다.

eolattr

:   해당 경로에 적용되는 &lt;eolattr&gt;(`--eol` 옵션 설명 참고)입니다.

path

:   인덱스에 기록된 파일의 경로 이름입니다.

## 제외 패턴 {#EXCLUDE_PATTERNS}

*git ls-files*는 --others 또는 --ignored 플래그가 지정된 경우, 디렉터리 트리를 순회하면서 표시할 파일을 찾을 때 "제외 패턴" 목록을 사용할 수 있습니다. 제외 패턴의 형식은 [gitignore(5)](gitignore.md)에 명시되어 있습니다.

이러한 제외 패턴은 다음 위치에서 순서대로 지정할 수 있습니다.

1. 명령줄 플래그 --exclude=&lt;pattern&gt;은 패턴 하나를 지정합니다. 패턴의 순서는 명령줄에 나타나는 순서와 같습니다.
2. 명령줄 플래그 --exclude-from=&lt;file&gt;은 패턴 목록이 담긴 파일을 지정합니다. 패턴의 순서는 파일에 나타나는 순서와 같습니다.
3. 명령줄 플래그 --exclude-per-directory=&lt;name&gt;은 *git ls-files*가 살펴보는 각 디렉터리에 있는 파일의 이름을 지정하며, 보통 `.gitignore`입니다. 더 깊은 디렉터리의 파일이 우선합니다. 패턴의 순서는 파일에 나타나는 순서와 같습니다.

명령줄에서 --exclude로 지정한 패턴이나 --exclude-from으로 지정한 파일에서 읽은 패턴은 디렉터리 트리의 최상위를 기준으로 합니다. --exclude-per-directory로 지정한 파일에서 읽은 패턴은 해당 패턴 파일이 있는 디렉터리를 기준으로 합니다.

일반적으로 사용자용 명령과 같은 방식으로 제외 규칙을 적용하려면 `--exclude-standard`를 사용하면 됩니다. `--exclude-standard`가 지정하는 내용을 흉내 내려면 `--exclude-per-directory=.gitignore`를 지정한 다음

1. `core.excludesfile` 구성 변수로 지정한 파일이 있으면 그 파일, 없으면 `$XDG_CONFIG_HOME/git/ignore` 파일
2. `$GIT_COMMON_DIR/info/exclude` 파일

을 `--exclude-from=` 옵션으로 지정합니다.

## 함께 보기

[git-read-tree(1)](git-read-tree.md), [gitignore(5)](gitignore.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
