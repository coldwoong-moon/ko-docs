<!-- 원문: https://git-scm.com/docs/git-grep | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-grep(1)

## 이름

git-grep - 패턴과 일치하는 줄 출력하기

## 개요

```text
git grep [-a | --text] [-I] [--textconv] [-i | --ignore-case] [-w | --word-regexp]
	   [-v | --invert-match] [-h|-H] [--full-name]
	   [-E | --extended-regexp] [-G | --basic-regexp]
	   [-P | --perl-regexp]
	   [-F | --fixed-strings] [-n | --line-number] [--column]
	   [-l | --files-with-matches] [-L | --files-without-match]
	   [(-O | --open-files-in-pager) [<pager>]]
	   [-z | --null]
	   [ -o | --only-matching ] [-c | --count] [--all-match] [-q | --quiet]
	   [--max-depth <depth>] [--[no-]recursive]
	   [--color[=<when>] | --no-color]
	   [--break] [--heading] [-p | --show-function]
	   [-A <post-context>] [-B <pre-context>] [-C <context>]
	   [-W | --function-context]
	   [(-m | --max-count) <num>]
	   [--threads <num>]
	   [-f <file>] [-e] <pattern>
	   [--and|--or|--not|(|)|-e <pattern>…]
	   [--recurse-submodules] [--parent-basename <basename>]
	   [ [--[no-]exclude-standard] [--cached | --untracked | --no-index] | <tree>…]
	   [--] [<pathspec>…]
```

## 설명

작업 트리의 추적되는 파일, 인덱스 파일에 등록된 블롭, 또는 주어진 트리 객체의 블롭에서 지정한 패턴을 찾습니다. 패턴은 줄바꿈 문자로 구분된 하나 이상의 검색 표현식 목록입니다. 검색 표현식으로 빈 문자열을 사용하면 모든 줄과 일치합니다.

## 옵션

`--cached`

:   작업 트리의 추적되는 파일을 검색하는 대신 인덱스 파일에 등록된 블롭을 검색합니다.

`--untracked`

:   작업 트리의 추적되는 파일을 검색하는 것에 더해 추적되지 않는 파일도 검색합니다.

`--no-index`

:   Git이 관리하지 않는 현재 디렉터리의 파일을 검색하거나, 현재 디렉터리가 Git으로 관리된다는 사실을 무시하고 검색합니다. 이는 `-r` 옵션을 지정하여 일반 `grep`(1) 유틸리티를 실행하는 것과 상당히 비슷하지만, pathspec 패턴을 사용하여 경로를 제한하는 등의 몇 가지 추가 이점이 있습니다. 자세한 내용은 [gitglossary(7)](gitglossary.md)의 `pathspec` 항목을 참고하세요.

    이 옵션은 `--cached`나 `--untracked`와 함께 사용할 수 없습니다. 아래 [*구성*](#CONFIGURATION)의 `grep.fallbackToNoIndex`도 참고하세요.

`--no-exclude-standard`

:   `.gitignore` 메커니즘을 따르지 않고 무시되는 파일도 검색합니다. `--untracked`와 함께 사용할 때만 유용합니다.

`--exclude-standard`

:   `.gitignore` 메커니즘으로 지정된 무시되는 파일을 신경 쓰지 않습니다. `--no-index`로 현재 디렉터리의 파일을 검색할 때만 유용합니다.

`--recurse-submodules`

:   저장소에서 활성 상태이고 체크아웃된 각 서브모듈을 재귀적으로 검색합니다. `<tree>` 옵션과 함께 사용하면 모든 서브모듈 출력의 접두사는 상위 프로젝트의 `<tree>` 객체 이름이 됩니다. 이 옵션은 `--untracked`와 함께 사용할 수 없으며, `--no-index`를 지정하면 아무 효과가 없습니다.

`-a`
`--text`

:   바이너리 파일을 텍스트인 것처럼 처리합니다.

`--textconv`

:   textconv 필터 설정을 따릅니다.

`--no-textconv`

:   textconv 필터 설정을 따르지 않습니다. 이것이 기본값입니다.

`-i`
`--ignore-case`

:   패턴과 파일 사이의 대소문자 차이를 무시합니다.

`-I`

:   바이너리 파일에서는 패턴을 일치시키지 않습니다.

`--max-depth <depth>`

:   명령줄에 주어진 각 `<pathspec>`에 대해 디렉터리를 최대 `<depth>` 수준까지 내려갑니다. 값 -1은 제한 없음을 의미합니다. `<pathspec>`에 활성 와일드카드가 포함되어 있으면 이 옵션은 무시됩니다. 다시 말해, "a\*"가 "a\*"라는 이름의 디렉터리와 일치하면 "\*"는 문자 그대로 일치하므로 `--max-depth`가 여전히 유효합니다.

`-r`
`--recursive`

:   `--max-depth=-1`과 같습니다. 이것이 기본값입니다.

`--no-recursive`

:   `--max-depth=0`과 같습니다.

`-w`
`--word-regexp`

:   단어 경계에서만 패턴을 일치시킵니다(줄의 시작에서 시작하거나 앞에 단어가 아닌 문자가 있어야 하고, 줄의 끝에서 끝나거나 뒤에 단어가 아닌 문자가 있어야 합니다).

`-v`
`--invert-match`

:   일치하지 않는 줄을 선택합니다.

`-h`
`-H`

:   기본적으로 이 명령은 각 일치 항목의 파일 이름을 표시합니다. `-h` 옵션은 이 출력을 표시하지 않는 데 사용됩니다. `-H`는 완전성을 위해 있으며, 명령줄에서 앞서 주어진 `-h`를 재정의하는 것 외에는 아무 일도 하지 않습니다.

`--full-name`

:   하위 디렉터리에서 실행하면 이 명령은 보통 현재 디렉터리에 상대적인 경로를 출력합니다. 이 옵션은 프로젝트 최상위 디렉터리에 상대적인 경로를 출력하도록 강제합니다.

`-E`
`--extended-regexp`
`-G`
`--basic-regexp`

:   패턴에 POSIX 확장/기본 정규식을 사용합니다. 기본값은 기본 정규식을 사용하는 것입니다.

`-P`
`--perl-regexp`

:   패턴에 Perl 호환 정규 표현식을 사용합니다.

    이러한 유형의 정규 표현식 지원은 선택적인 컴파일 시점 의존성입니다. Git이 이 지원 없이 컴파일되었다면 이 옵션을 제공할 때 Git이 오류와 함께 종료합니다.

`-F`
`--fixed-strings`

:   패턴에 고정 문자열을 사용합니다(패턴을 정규식으로 해석하지 않습니다).

`-n`
`--line-number`

:   일치하는 줄 앞에 줄 번호를 붙입니다.

`--column`

:   일치하는 줄의 시작부터 첫 번째 일치 항목까지의 1부터 시작하는 바이트 오프셋을 앞에 붙입니다.

`-l`
`--files-with-matches`
`--name-only`
`-L`
`--files-without-match`

:   일치하는 모든 줄을 표시하는 대신, 일치 항목을 포함하는(또는 포함하지 않는) 파일의 이름만 표시합니다. `git diff`와의 호환성을 높이기 위해 `--name-only`는 `--files-with-matches`의 동의어입니다.

`-O[<pager>]`
`--open-files-in-pager[=<pager>]`

:   (`grep`의 출력이 아니라) 일치하는 파일을 페이저에서 엽니다. 페이저가 "less"나 "vi"이고 사용자가 패턴을 하나만 지정했으면, 첫 번째 파일은 자동으로 첫 번째 일치 항목에 위치합니다. `pager` 인수는 선택 사항이며, 지정하는 경우 공백 없이 옵션에 붙여야 합니다. `pager`를 지정하지 않으면 기본 페이저가 사용됩니다([git-config(1)](git-config.md)의 `core.pager` 참고).

`-z`
`--null`

:   출력에서 경로 이름의 구분자로 \\0을 사용하고 경로 이름을 그대로 출력합니다. 이 옵션이 없으면 "특이한" 문자가 있는 경로 이름은 구성 변수 `core.quotePath`에 설명된 대로 따옴표로 묶입니다([git-config(1)](git-config.md) 참고).

`-o`
`--only-matching`

:   일치하는 줄에서 일치하는(비어 있지 않은) 부분만 출력하며, 각 부분을 별도의 출력 줄에 표시합니다.

`-c`
`--count`

:   일치하는 모든 줄을 표시하는 대신 일치하는 줄의 수를 표시합니다.

`--color[=<when>]`

:   일치 항목을 색상으로 표시합니다. 값은 `always`(기본값), `never`, `auto` 중 하나여야 합니다.

`--no-color`

:   구성 파일이 기본적으로 색상 출력을 사용하도록 되어 있더라도 일치 항목 강조 표시를 끕니다. `--color=never`와 같습니다.

`--break`

:   서로 다른 파일의 일치 항목 사이에 빈 줄을 출력합니다.

`--heading`

:   표시되는 각 줄의 시작 부분 대신 해당 파일의 일치 항목 위에 파일 이름을 표시합니다.

`-p`
`--show-function`

:   일치하는 줄이 그 자체로 함수 이름이 아닌 한, 일치 항목의 함수 이름이 있는 앞줄을 표시합니다. 이름은 `git diff`가 패치 헝크 헤더를 계산하는 것과 같은 방식으로 결정됩니다([gitattributes(5)](gitattributes.md)의 *사용자 지정 헝크 헤더 정의하기* 참고).

`-<num>`
`-C <num>`
`--context <num>`

:   앞뒤로 `<num>`줄을 표시하고, 연속된 일치 항목 그룹 사이에 `--`가 있는 줄을 넣습니다.

`-A <num>`
`--after-context <num>`

:   뒤쪽 `<num>`줄을 표시하고, 연속된 일치 항목 그룹 사이에 `--`가 있는 줄을 넣습니다.

`-B <num>`
`--before-context <num>`

:   앞쪽 `<num>`줄을 표시하고, 연속된 일치 항목 그룹 사이에 `--`가 있는 줄을 넣습니다.

`-W`
`--function-context`

:   함수 이름이 있는 앞줄부터 다음 함수 이름 바로 앞줄까지의 주변 텍스트를 표시하여, 사실상 일치 항목이 발견된 함수 전체를 표시합니다. 함수 이름은 `git diff`가 패치 헝크 헤더를 계산하는 것과 같은 방식으로 결정됩니다([gitattributes(5)](gitattributes.md)의 *사용자 지정 헝크 헤더 정의하기* 참고).

`-m <num>`
`--max-count <num>`

:   파일당 일치 항목의 양을 제한합니다. `-v` 또는 `--invert-match` 옵션을 사용하면 지정한 수의 불일치 항목이 나온 후 검색이 중지됩니다. 값 -1은 무제한 결과를 반환합니다(기본값). 값 0은 0이 아닌 상태로 즉시 종료합니다.

`--threads <num>`

:   사용할 `grep` 워커 스레드의 수입니다. 자세한 내용은 [`NOTES ON THREADS`](#NOTES_ON_THREADS)와 [*구성*](#CONFIGURATION)의 `grep.threads`를 참고하세요.

`-f <file>`

:   `<file>`에서 패턴을 한 줄에 하나씩 읽습니다.

    `<file>`을 통해 패턴을 전달하면 \\0을 포함하는 검색 패턴을 제공할 수 있습니다.

    모든 패턴 유형이 \\0을 포함하는 패턴을 지원하는 것은 아닙니다. 주어진 패턴 유형이 그러한 패턴을 지원할 수 없으면 Git은 오류와 함께 종료합니다. PCRE v2 백엔드로 컴파일된 경우 `--perl-regexp` 패턴 유형이 이러한 유형의 패턴을 가장 폭넓게 지원합니다.

    2.23.0 이전 버전의 Git에서는 \\0을 포함하는 패턴이 경고 없이 고정 문자열로 간주되었습니다. 이는 문서화된 적이 없으며, 예를 들어 \\0을 포함하는 비 ASCII 패턴과 `--ignore-case` 사이에 이상하고 문서화되지 않은 상호작용도 있었습니다.

    향후 버전에서는 더 많은 검색 백엔드에서 \\0을 포함하는 패턴을 지원하게 될 수 있으며, 그때까지는 해당 패턴 유형이 이를 지원하지 않으면 오류와 함께 종료합니다.

`-e`

:   다음 매개변수가 패턴입니다. 이 옵션은 `-`로 시작하는 패턴에 반드시 사용해야 하며, 사용자 입력을 grep에 전달하는 스크립트에서도 사용해야 합니다. 여러 패턴은 `or`로 결합됩니다.

`--and`
`--or`
`--not`
`( ... )`

:   불리언 표현식을 사용하여 여러 패턴을 결합하는 방법을 지정합니다. `--or`가 기본 연산자입니다. `--and`는 `--or`보다 우선순위가 높습니다. 모든 패턴에 `-e`를 사용해야 합니다.

`--all-match`

:   `--or`로 결합된 여러 패턴 표현식을 제공할 때, 그 모두와 일치하는 줄이 있는 파일로 일치를 제한하려면 이 플래그를 지정합니다.

`-q`
`--quiet`

:   일치하는 줄을 출력하지 않습니다. 대신 일치 항목이 있으면 상태 0으로 종료하고 없으면 0이 아닌 상태로 종료합니다.

`<tree>...`

:   작업 트리의 추적되는 파일을 검색하는 대신 주어진 트리의 블롭을 검색합니다.

`--`

:   옵션의 끝을 알립니다. 나머지 매개변수는 `<pathspec>` 제한자입니다.

`<pathspec>...`

:   주어지면 적어도 하나의 패턴과 일치하는 경로로 검색을 제한합니다. 선행 경로 일치와 `glob`(7) 패턴이 모두 지원됩니다.

    `<pathspec>` 구문에 관한 자세한 내용은 [gitglossary(7)](gitglossary.md)의 `pathspec` 항목을 참고하세요.

## 예제

`git grep` 'time_t' `--` '\*.[`ch`]'

:   작업 디렉터리와 그 하위 디렉터리의 추적되는 모든 .c 파일과 .h 파일에서 `time_t`를 찾습니다.

`git grep -e` '#define' `--and \( -e MAX_PATH -e PATH_MAX \`)

:   \#define이 있고 `MAX_PATH` 또는 `PATH_MAX`가 있는 줄을 찾습니다.

`git grep --all-match -e NODE -e Unexpected`

:   둘 모두와 일치하는 줄이 있는 파일에서 `NODE` 또는 `Unexpected`가 있는 줄을 찾습니다.

`git grep solution -- :^Documentation`

:   `Documentation`에 있는 파일을 제외하고 `solution`을 찾습니다.

## 스레드에 관한 참고 사항 {#NOTES_ON_THREADS}

`--open-files-in-pager`를 사용하면 `--threads` 옵션(및 `grep.threads` 구성)은 무시되고 단일 스레드 실행이 강제됩니다.

(`--cached`를 사용하거나 트리 객체를 제공하여) 객체 저장소를 검색할 때, `--textconv`가 주어지고 텍스트 변환이 너무 많으면 여러 스레드로 실행하는 것이 단일 스레드보다 느릴 수 있습니다. 따라서 이 경우 성능이 낮다면 `--threads=1`을 사용하는 것이 바람직할 수 있습니다.

## 구성 {#CONFIGURATION}

이 섹션에서 이 줄 아래의 모든 내용은 [git-config(1)](git-config.md) 문서에서 선별하여 포함한 것입니다. 내용은 그 문서에 있는 것과 같습니다.

`grep.lineNumber`

:   `true`로 설정하면 기본적으로 `-n` 옵션을 활성화합니다.

`grep.column`

:   `true`로 설정하면 기본적으로 `--column` 옵션을 활성화합니다.

`grep.patternType`

:   기본 일치 동작을 설정합니다. 값으로 `basic`, `extended`, `fixed`, `perl`을 사용하면 각각 `--basic-regexp`, `--extended-regexp`, `--fixed-strings`, `--perl-regexp` 옵션을 활성화하며, 값 `default`는 `grep.extendedRegexp` 옵션을 사용하여 `basic`과 `extended` 중에서 선택합니다.

`grep.extendedRegexp`

:   `true`로 설정하면 기본적으로 `--extended-regexp` 옵션을 활성화합니다. `grep.patternType` 옵션이 `default`가 아닌 값으로 설정되어 있으면 이 옵션은 무시됩니다.

`grep.threads`

:   사용할 grep 워커 스레드의 수입니다. 설정하지 않거나 0으로 설정하면 Git은 사용 가능한 논리 코어 수만큼 스레드를 사용합니다.

`grep.fullName`

:   `true`로 설정하면 기본적으로 `--full-name` 옵션을 활성화합니다.

`grep.fallbackToNoIndex`

:   `true`로 설정하면 git 저장소 밖에서 `git grep`을 실행할 때 `git grep --no-index`로 대체합니다. 기본값은 `false`입니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
