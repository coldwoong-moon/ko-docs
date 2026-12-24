<!-- 원문: https://git-scm.com/docs/git-diff-pairs | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-diff-pairs(1)

## 이름

git-diff-pairs - 제공된 블롭 쌍의 내용과 모드 비교하기

## 개요

```text
git diff-pairs -z [<diff-options>]
```

## 설명

표준 입력으로 제공된 파일 쌍의 변경 사항을 표시합니다. 이 명령의 입력은 `git diff-tree -z -r --raw` 같은 명령이 생성하는, NUL로 종료되는 raw 출력 형식이어야 합니다. 기본적으로 출력되는 diff는 표준 입력이 닫힐 때 계산되어 패치 형식으로 표시됩니다.

raw 입력 줄 사이에 단일 NUL 바이트를 표준 입력으로 쓰면, 표준 입력이 닫힐 때까지 기다리지 않고 그 시점까지의 파일 쌍 diff를 계산할 수 있습니다. 이 diff 묶음들을 구분하기 위해 출력에도 NUL 바이트를 씁니다.

이 명령을 사용하면 전통적인 diff 파이프라인을 별도의 단계로 나누고 `diff-pairs`가 출력 단계 역할을 하게 할 수 있습니다. `diff-tree` 같은 다른 명령은 입력으로 사용할 raw diff 형식을 계산하는 프런트엔드 역할을 할 수 있습니다.

`git diff-tree -p -M`으로 diff를 한 번에 계산하는 대신, `diff-tree`가 블롭 diff 없이 파일 쌍과 이름 변경 정보를 계산할 수 있습니다. 다음 예에서처럼 이 출력을 `diff-pairs`에 전달하여 실제 블롭 diff를 생성할 수 있습니다.

```text
git diff-tree -z -r -M $a $b |
git diff-pairs -z
```

이름 변경 정보가 포함된 트리 diff를 미리 계산하면, `diff-pairs`의 패치 출력을 여러 번의 호출에 걸쳐 점진적으로 계산할 수 있습니다.

`diff-pairs`는 현재 pathspec을 지원하지 않습니다. pathspec을 통한 제한은 입력으로 사용할 raw diff를 생성하는 앞 단계 명령에서 수행해야 합니다.

트리 객체는 현재 입력으로 지원되지 않으며 거부됩니다.

`diff-pairs` 입력에서는 축약된 객체 ID를 지원하지 않습니다. 출력되는 객체 ID는 `--abbrev` 옵션으로 축약할 수 있습니다.

## 옵션

`-p`
`-u`
`--patch`

:   패치를 생성합니다([-p로 패치 텍스트 생성하기](#generate_patch_text_with_p) 참고).

`-s`
`--no-patch`

:   diff 처리부의 모든 출력을 표시하지 않습니다. 기본적으로 패치를 표시하는 `git show` 같은 명령의 출력을 없애거나, 별칭에서 명령줄 앞쪽에 있는 `--patch`, `--stat` 같은 옵션의 효과를 취소하는 데 유용합니다.

`-U<n>`
`--unified=<n>`

:   컨텍스트를 `<n>`줄 포함하여 diff를 생성합니다. 컨텍스트 줄 수의 기본값은 `diff.context`이며, 이 구성 변수가 설정되지 않았으면 3입니다. (`<n>` 없는 `-U`는 역사적인 우연 때문에 `-p`의 동의어로 조용히 받아들여집니다.) `--patch`를 함께 적용합니다.

`--output=<file>`

:   표준 출력 대신 특정 파일로 출력합니다.

`--output-indicator-new=<char>`
`--output-indicator-old=<char>`
`--output-indicator-context=<char>`

:   생성된 패치에서 새 줄, 이전 줄, 컨텍스트 줄을 나타내는 데 사용할 문자를 지정합니다. 보통은 각각 `+`, `-`, ' '입니다.

`--raw`

:   raw 형식으로 diff를 생성합니다. 이것이 기본값입니다.

`--patch-with-raw`

:   `-p --raw`와 같습니다.

`--indent-heuristic`

:   패치를 더 읽기 쉽게 만들기 위해 diff 헝크 경계를 옮기는 휴리스틱을 활성화합니다. 이것이 기본값입니다.

`--no-indent-heuristic`

:   들여쓰기 휴리스틱을 비활성화합니다.

`--minimal`

:   가능한 한 가장 작은 diff가 생성되도록 시간을 더 씁니다.

`--patience`

:   "patience diff" 알고리즘을 사용하여 diff를 생성합니다.

`--histogram`

:   "histogram diff" 알고리즘을 사용하여 diff를 생성합니다.

`--anchored=<text>`

:   "anchored diff" 알고리즘을 사용하여 diff를 생성합니다.

    이 옵션은 여러 번 지정할 수 있습니다.

    어떤 줄이 소스와 대상 모두에 있고, 한 번만 나오며, `<text>`로 시작하면, 이 알고리즘은 그 줄이 출력에서 삭제나 추가로 나타나지 않게 하려고 시도합니다. 내부적으로 "patience diff" 알고리즘을 사용합니다.

`--diff-algorithm=(patience|minimal|histogram|myers)`

:   diff 알고리즘을 선택합니다. 변형은 다음과 같습니다.

    `default`
    `myers`

    :   기본적인 탐욕(greedy) diff 알고리즘입니다. 현재 기본값입니다.

    `minimal`

    :   가능한 한 가장 작은 diff가 생성되도록 시간을 더 씁니다.

    `patience`

    :   패치를 생성할 때 "patience diff" 알고리즘을 사용합니다.

    `histogram`

    :   이 알고리즘은 patience 알고리즘을 확장하여 "출현 빈도가 낮은 공통 요소를 지원"합니다.

    예를 들어 `diff.algorithm` 변수를 기본값이 아닌 값으로 구성했는데 기본 알고리즘을 사용하고 싶다면 `--diff-algorithm=default` 옵션을 사용해야 합니다.

`--stat[=<width>[,<name-width>[,<count>]]]`

:   diffstat을 생성합니다. 기본적으로 파일 이름 부분에 필요한 만큼 공간을 사용하고 나머지는 그래프 부분에 사용합니다. 최대 너비의 기본값은 터미널 너비이며, 터미널에 연결되어 있지 않으면 80열입니다. `<width>`로 재정의할 수 있습니다. 파일 이름 부분의 너비는 쉼표 뒤에 또 다른 너비 `<name-width>`를 지정하거나 `diff.statNameWidth=<name-width>`를 설정하여 제한할 수 있습니다. 그래프 부분의 너비는 `--stat-graph-width=<graph-width>`를 사용하거나 `diff.statGraphWidth=<graph-width>`를 설정하여 제한할 수 있습니다. `--stat`이나 `--stat-graph-width`를 사용하면 stat 그래프를 생성하는 모든 명령에 영향을 주지만, `diff.statNameWidth`나 `diff.statGraphWidth`를 설정하는 것은 `git format-patch`에 영향을 주지 않습니다. 세 번째 매개변수 `<count>`를 지정하면 출력을 처음 `<count>`줄로 제한할 수 있으며, 더 있으면 그 뒤에 `...`이 표시됩니다.

    이 매개변수들은 `--stat-width=<width>`, `--stat-name-width=<name-width>`, `--stat-count=<count>`로 개별적으로 설정할 수도 있습니다.

`--compact-summary`

:   파일 생성이나 삭제("new" 또는 "gone", 심볼릭 링크이면 선택적으로 `+l`), 모드 변경(실행 비트를 추가하거나 제거하면 각각 `+x` 또는 `-x`) 같은 확장 헤더 정보의 간결한 요약을 diffstat에 출력합니다. 이 정보는 파일 이름 부분과 그래프 부분 사이에 들어갑니다. `--stat`을 함께 적용합니다.

`--numstat`

:   `--stat`과 비슷하지만, 컴퓨터가 더 처리하기 쉽도록 추가된 줄 수와 삭제된 줄 수를 십진수로, 경로 이름을 축약 없이 표시합니다. 바이너리 파일의 경우 `0 0`이라고 하는 대신 `-` 두 개를 출력합니다.

`--shortstat`

:   `--stat` 형식에서 수정된 파일의 총수와 추가 및 삭제된 줄 수가 들어 있는 마지막 줄만 출력합니다.

`-X [<param>,...]`
`--dirstat[=<param>,...]`

:   하위 디렉터리별 상대적인 변경량의 분포를 출력합니다. `--dirstat`의 동작은 쉼표로 구분된 매개변수 목록을 전달하여 사용자 지정할 수 있습니다. 기본값은 `diff.dirstat` 구성 변수로 제어합니다([git-config(1)](git-config.md) 참고). 다음 매개변수를 사용할 수 있습니다.

    `changes`

    :   원본에서 제거되었거나 대상에 추가된 줄을 세어 dirstat 수치를 계산합니다. 파일 안에서 코드가 단순히 이동한 양은 무시합니다. 즉, 파일의 줄을 재배치한 것은 다른 변경만큼 많이 세지 않습니다. 매개변수가 주어지지 않았을 때의 기본 동작입니다.

    `lines`

    :   일반적인 줄 단위 diff 분석을 수행하고 제거된/추가된 줄 수를 합하여 dirstat 수치를 계산합니다. (바이너리 파일에는 자연스러운 줄 개념이 없으므로 대신 64바이트 청크를 셉니다.) `changes` 동작보다 비용이 큰 `--dirstat` 동작이지만, 파일 안에서 재배치된 줄도 다른 변경만큼 셉니다. 결과 출력은 다른 `--*stat` 옵션에서 얻는 것과 일관됩니다.

    `files`

    :   변경된 파일의 수를 세어 dirstat 수치를 계산합니다. 변경된 각 파일은 dirstat 분석에서 동일하게 셉니다. 파일 내용을 전혀 볼 필요가 없으므로 계산 비용이 가장 적은 `--dirstat` 동작입니다.

    `cumulative`

    :   하위 디렉터리의 변경 사항을 부모 디렉터리에도 셉니다. `cumulative`를 사용하면 보고된 백분율의 합이 100%를 넘을 수 있습니다. 기본(누적하지 않는) 동작은 `noncumulative` 매개변수로 지정할 수 있습니다.

    `<limit>`

    :   정수 매개변수는 최소 백분율(기본값 3%)을 지정합니다. 변경 사항에서 차지하는 비율이 이보다 적은 디렉터리는 출력에 표시되지 않습니다.

    예: 다음은 변경된 파일 수를 세되, 변경된 파일 총량의 10% 미만인 디렉터리는 무시하고, 하위 디렉터리의 수를 부모 디렉터리에 누적합니다. `--dirstat=files,10,cumulative`

`--cumulative`

:   `--dirstat=cumulative`와 같습니다.

`--dirstat-by-file[=<param>,...]`

:   `--dirstat=files,<param>,..`과 같습니다.

`--summary`

:   생성, 이름 변경, 모드 변경 같은 확장 헤더 정보의 간결한 요약을 출력합니다.

`--patch-with-stat`

:   `-p --stat`과 같습니다.

`-z`

:   `--raw`, `--numstat`, `--name-only`, `--name-status`가 지정되었을 때 경로 이름을 변형하지 않고 NUL을 출력 필드 종결자로 사용합니다.

    이 옵션이 없으면 "특이한" 문자가 있는 경로 이름은 구성 변수 `core.quotePath`에 대해 설명된 대로 따옴표로 묶입니다([git-config(1)](git-config.md) 참고).

`--name-only`

:   변경 후 이미지(post-image) 트리에서 변경된 각 파일의 이름만 표시합니다. 파일 이름은 흔히 UTF-8로 인코딩됩니다. 자세한 내용은 [git-log(1)](git-log.md) 매뉴얼 페이지의 인코딩에 관한 설명을 참고하세요.

`--name-status`

:   변경된 각 파일의 이름과 상태만 표시합니다. 상태 문자의 의미는 `--diff-filter` 옵션의 설명을 참고하세요. `--name-only`와 마찬가지로 파일 이름은 흔히 UTF-8로 인코딩됩니다.

`--submodule[=<format>]`

:   서브모듈의 차이를 표시하는 방법을 지정합니다. `--submodule=short`를 지정하면 `short` 형식을 사용합니다. 이 형식은 범위의 시작과 끝에 있는 커밋의 이름만 표시합니다. `--submodule` 또는 `--submodule=log`를 지정하면 `log` 형식을 사용합니다. 이 형식은 [git-submodule(1)](git-submodule.md) `summary`처럼 범위 안의 커밋을 나열합니다. `--submodule=diff`를 지정하면 `diff` 형식을 사용합니다. 이 형식은 커밋 범위 사이에서 서브모듈 내용의 변경 사항을 인라인 diff로 표시합니다. 기본값은 `diff.submodule`이며, 이 구성 옵션이 설정되지 않았으면 `short` 형식입니다.

`--color[=<when>]`

:   색상이 있는 diff를 표시합니다. `--color`(즉 `=<when>`이 없는 경우)는 `--color=always`와 같습니다. `<when>`은 `always`, `never`, `auto` 중 하나일 수 있습니다.

`--no-color`

:   색상이 있는 diff를 끕니다. `--color=never`와 같습니다.

`--color-moved[=<mode>]`

:   이동한 코드 줄을 다른 색으로 표시합니다. `<mode>`의 기본값은 옵션을 지정하지 않으면 `no`이고, 모드 없이 옵션을 지정하면 `zebra`입니다. 모드는 다음 중 하나여야 합니다.

    `no`

    :   이동한 줄을 강조하지 않습니다.

    `default`

    :   `zebra`와 같습니다. 앞으로 더 합리적인 모드로 바뀔 수 있습니다.

    `plain`

    :   한 위치에서 추가되고 다른 위치에서 제거된 모든 줄은 `color.diff.newMoved`로 색이 입혀집니다. 마찬가지로 diff의 다른 곳에서 추가된, 제거된 줄에는 `color.diff.oldMoved`를 사용합니다. 이 모드는 이동한 모든 줄을 찾아내지만, 리뷰에서 코드 블록이 순서 변경 없이 이동했는지 판단하는 데는 그다지 유용하지 않습니다.

    `blocks`

    :   영숫자가 20자 이상인 이동된 텍스트 블록을 탐욕적으로 감지합니다. 감지된 블록은 `color.diff.`(`old|new`)`Moved` 색으로 칠합니다. 인접한 블록은 서로 구분할 수 없습니다.

    `zebra`

    :   이동된 텍스트 블록을 `blocks` 모드와 같은 방식으로 감지합니다. 블록은 `color.diff.`(`old|new`)`Moved` 색 또는 `color.diff.`(`old|new`)`MovedAlternative` 색으로 칠합니다. 두 색 사이의 변화는 새 블록이 감지되었음을 나타냅니다.

    `dimmed-zebra`

    :   `zebra`와 비슷하지만, 이동한 코드에서 중요하지 않은 부분을 추가로 흐리게 합니다. 인접한 두 블록의 경계 줄은 중요한 것으로, 나머지는 중요하지 않은 것으로 간주합니다. `dimmed_zebra`는 사용 중단된 동의어입니다.

`--no-color-moved`

:   이동 감지를 끕니다. 구성 설정을 재정의하는 데 사용할 수 있습니다. `--color-moved=no`와 같습니다.

`--color-moved-ws=<mode>,...`

:   `--color-moved`의 이동 감지를 수행할 때 공백을 무시하는 방법을 구성합니다. 다음 모드를 쉼표로 구분된 목록으로 지정할 수 있습니다.

    `no`

    :   이동 감지를 수행할 때 공백을 무시하지 않습니다.

    `ignore-space-at-eol`

    :   줄 끝의 공백 변경을 무시합니다.

    `ignore-space-change`

    :   공백 양의 변경을 무시합니다. 줄 끝의 공백을 무시하고, 하나 이상의 공백 문자로 이루어진 그 밖의 모든 시퀀스를 동등한 것으로 간주합니다.

    `ignore-all-space`

    :   줄을 비교할 때 공백을 무시합니다. 한 줄에는 공백이 있고 다른 줄에는 없더라도 그 차이를 무시합니다.

    `allow-indentation-change`

    :   처음에는 이동 감지에서 모든 공백을 무시한 다음, 공백 변경이 줄마다 같은 경우에만 이동한 코드 블록을 하나의 블록으로 묶습니다. 다른 모드와 함께 사용할 수 없습니다.

`--no-color-moved-ws`

:   이동 감지를 수행할 때 공백을 무시하지 않습니다. 구성 설정을 재정의하는 데 사용할 수 있습니다. `--color-moved-ws=no`와 같습니다.

`--word-diff[=<mode>]`

:   기본적으로 단어는 공백으로 구분됩니다. 아래의 `--word-diff-regex`를 참고하세요. `<mode>`의 기본값은 `plain`이며, 다음 중 하나여야 합니다.

    `color`

    :   색상만 사용하여 변경된 단어를 강조합니다. `--color`를 함께 적용합니다.

    `plain`

    :   단어를 [`-removed-`]와 {`added`}로 표시합니다. 입력에 구분자가 나타나더라도 이스케이프하려고 시도하지 않으므로 출력이 모호할 수 있습니다.

    `porcelain`

    :   스크립트에서 사용하기 위한 특별한 줄 기반 형식을 사용합니다. 추가/제거/변경되지 않은 부분은 일반적인 통합 diff 형식으로 출력되며, 줄 맨 앞의 `+`/`-`/\` \` 문자로 시작하여 줄 끝까지 이어집니다. 입력의 줄바꿈은 한 줄을 차지하는 물결표 `~`로 표현합니다.

    `none`

    :   단어 diff를 다시 비활성화합니다.

    첫 번째 모드의 이름과 달리, 활성화되어 있으면 모든 모드에서 색상을 사용하여 변경된 부분을 강조한다는 점에 유의하세요.

    `--word-diff` 옵션은 이 옵션 없이 생성되는 것과 같은 줄 단위 diff를 가져와 각 헝크 안에서 단어 단위 변경을 계산하는 방식으로 동작합니다. 따라서 전용 단어 diff 도구보다 더 큰 diff를 생성할 수 있습니다. 앞으로 Git에 다른 구현이 도입되면 출력이 바뀔 수 있습니다. 이는 마찬가지로 출력을 바꿀 수 있는 `--diff-algorithm` 옵션과 비슷하다는 점에 유의하세요.

`--word-diff-regex=<regex>`

:   공백이 아닌 문자의 연속을 단어로 간주하는 대신 `<regex>`를 사용하여 무엇이 단어인지 결정합니다. 이미 활성화되어 있지 않으면 `--word-diff`도 함께 적용합니다.

    `<regex>`와 일치하는 겹치지 않는 모든 부분을 단어로 간주합니다. 이 일치 부분 사이에 있는 모든 것은 공백으로 간주되어 차이를 찾을 때 무시됩니다(!). 정규식이 공백이 아닌 모든 문자와 일치하도록 하려면 정규식 끝에 |[`^[:space:]`]를 덧붙이는 것이 좋습니다. 줄바꿈이 포함된 일치 부분은 줄바꿈에서 조용히 잘립니다(!).

    예를 들어 `--word-diff-regex=.`은 각 문자를 단어로 취급하며, 그에 따라 차이를 문자 단위로 표시합니다.

    정규식은 diff 드라이버나 구성 옵션으로도 설정할 수 있습니다. [gitattributes(5)](gitattributes.md) 또는 [git-config(1)](git-config.md)을 참고하세요. 명시적으로 지정하면 모든 diff 드라이버나 구성 설정을 재정의합니다. diff 드라이버는 구성 설정을 재정의합니다.

`--color-words[=<regex>]`

:   `--word-diff=color`에 (정규식을 지정한 경우) `--word-diff-regex=<regex>`를 더한 것과 같습니다.

`--no-renames`

:   구성 파일에서 기본적으로 이름 변경을 감지하도록 되어 있더라도 이름 변경 감지를 끕니다.

`--rename-empty`
`--no-rename-empty`

:   빈 블롭을 이름 변경의 소스로 사용할지 여부입니다.

`--check`

:   변경 사항이 충돌 표시나 공백 오류를 도입하면 경고합니다. 무엇을 공백 오류로 간주할지는 `core.whitespace` 구성으로 제어합니다. 기본적으로 줄 끝 공백(공백으로만 이루어진 줄 포함)과, 줄의 첫 들여쓰기 안에서 바로 뒤에 탭 문자가 오는 공백 문자를 공백 오류로 간주합니다. 문제가 발견되면 0이 아닌 상태로 종료합니다. `--exit-code`와 함께 사용할 수 없습니다.

`--ws-error-highlight=<kind>`

:   diff의 `context`, `old`, `new` 줄에 있는 공백 오류를 강조합니다. 여러 값은 쉼표로 구분하며, `none`은 이전 값을 재설정하고, `default`는 목록을 `new`로 재설정하며, `all`은 `old,new,context`의 줄임입니다. 이 옵션을 지정하지 않고 구성 변수 `diff.wsErrorHighlight`도 설정하지 않으면 `new` 줄의 공백 오류만 강조합니다. 공백 오류는 `color.diff.whitespace`로 색을 입힙니다.

`--full-index`

:   패치 형식 출력을 생성할 때 "index" 줄에 변경 전후 이미지의 블롭 객체 이름을 처음 몇 글자 대신 전체로 표시합니다.

`--binary`

:   `--full-index`에 더하여, `git-apply`로 적용할 수 있는 바이너리 diff를 출력합니다. `--patch`를 함께 적용합니다.

`--abbrev[=<n>]`

:   diff-raw 형식 출력과 diff-tree 헤더 줄에 40바이트 16진수 객체 이름 전체를 표시하는 대신, 객체를 고유하게 가리키는 `<n>`자리 이상의 가장 짧은 접두사를 표시합니다. diff-patch 출력 형식에서는 `--full-index`가 더 높은 우선순위를 가집니다. 즉 `--full-index`를 지정하면 `--abbrev`와 관계없이 전체 블롭 이름을 표시합니다. 기본값이 아닌 자릿수는 `--abbrev=<n>`으로 지정할 수 있습니다.

`-B[<n>][/<m>]`
`--break-rewrites[=[<n>][/<m>]]`

:   전체를 다시 쓴 변경을 삭제와 생성의 쌍으로 나눕니다. 여기에는 두 가지 목적이 있습니다.

    파일 전체를 다시 쓴 것에 해당하는 변경을, 우연히 텍스트가 일치하는 극소수의 줄을 컨텍스트로 하여 삭제와 삽입이 뒤섞인 형태로 나타내지 않고, 이전 내용 전체의 삭제 하나와 그 뒤에 오는 새 내용 전체의 삽입 하나로 나타냅니다. 숫자 `<m>`은 `-B` 옵션의 이 측면을 제어합니다(기본값 60%). `-B/70%`는 Git이 전체 다시 쓰기로 간주하려면 결과에 원본이 30% 미만으로 남아 있어야 함을 지정합니다(즉 그렇지 않으면 결과 패치는 컨텍스트 줄과 뒤섞인 일련의 삭제와 삽입이 됩니다).

    `-M`과 함께 사용하면 전체를 다시 쓴 파일도 이름 변경의 소스로 간주합니다(보통 `-M`은 사라진 파일만 이름 변경의 소스로 간주합니다). 숫자 `<n>`은 `-B` 옵션의 이 측면을 제어합니다(기본값 50%). `-B20%`는 추가와 삭제가 파일 크기의 20% 이상인 변경을 다른 파일로의 이름 변경 소스 후보로 선택할 수 있음을 지정합니다.

`-M[<n>]`
`--find-renames[=<n>]`

:   이름 변경을 감지합니다. `<n>`을 지정하면 유사도 지수(즉 파일 크기 대비 추가/삭제의 양)에 대한 임곗값이 됩니다. 예를 들어 `-M90%`는 파일의 90% 넘게 변경되지 않았으면 Git이 삭제/추가 쌍을 이름 변경으로 간주해야 한다는 뜻입니다. `%` 기호가 없으면 숫자는 앞에 소수점이 있는 소수로 읽습니다. 즉 `-M5`는 0.5가 되므로 `-M50%`와 같습니다. 마찬가지로 `-M05`는 `-M5%`와 같습니다. 정확한 이름 변경만 감지하도록 제한하려면 `-M100%`를 사용하세요. 유사도 지수의 기본값은 50%입니다.

`-C[<n>]`
`--find-copies[=<n>]`

:   이름 변경뿐만 아니라 복사도 감지합니다. `--find-copies-harder`도 참고하세요. `<n>`을 지정하면 `-M<n>`에서와 같은 의미입니다.

`--find-copies-harder`

:   성능상의 이유로 기본적으로 `-C` 옵션은 복사의 원본 파일이 같은 변경 집합에서 수정된 경우에만 복사를 찾습니다. 이 플래그를 사용하면 명령이 수정되지 않은 파일도 복사 소스의 후보로 검사합니다. 큰 프로젝트에서는 비용이 매우 큰 작업이므로 주의해서 사용하세요. `-C` 옵션을 두 번 이상 지정해도 같은 효과가 있습니다.

`-D`
`--irreversible-delete`

:   삭제의 경우 변경 전 이미지(preimage)를 생략합니다. 즉 헤더만 출력하고 변경 전 이미지와 `/dev/null` 사이의 diff는 출력하지 않습니다. 결과 패치는 `patch`나 `git apply`로 적용하기 위한 것이 아닙니다. 변경 후의 텍스트를 검토하는 데만 집중하려는 사람을 위한 것입니다. 또한 이 출력에는 그런 패치를 수동으로라도 역방향으로 적용하기에 충분한 정보가 당연히 없으며, 옵션의 이름도 여기에서 왔습니다.

    `-B`와 함께 사용하면 삭제/생성 쌍의 삭제 부분에서도 변경 전 이미지를 생략합니다.

`-l<num>`

:   `-M`과 `-C` 옵션은 이름 변경/복사의 일부를 적은 비용으로 감지할 수 있는 몇 가지 예비 단계를 거친 다음, 짝을 찾지 못하고 남은 모든 대상을 관련된 모든 소스와 비교하는 완전 탐색 단계로 넘어갑니다. (이름 변경의 경우 짝을 찾지 못하고 남은 소스만 관련이 있고, 복사의 경우 원래의 모든 소스가 관련이 있습니다.) 소스와 대상이 N개일 때 이 완전 검사는 O(N^2)입니다. 이 옵션은 관련된 소스/대상 파일의 수가 지정한 수를 넘으면 이름 변경/복사 감지의 완전 탐색 부분이 실행되지 않게 합니다. 기본값은 `diff.renameLimit`입니다. 값 0은 무제한으로 취급된다는 점에 유의하세요.

`--diff-filter=[(A|C|D|M|R|T|U|X|B)...[*]]`

:   추가됨(`A`), 복사됨(`C`), 삭제됨(`D`), 수정됨(`M`), 이름 변경됨(`R`), 유형(즉 일반 파일, 심볼릭 링크, 서브모듈, …)이 변경됨(`T`), 병합되지 않음(`U`), 알 수 없음(`X`), 짝이 깨짐(`B`)에 해당하는 파일만 선택합니다. 필터 문자는 어떤 조합으로도(하나도 없는 경우 포함) 사용할 수 있습니다. 조합에 `*`(전부 아니면 전무)를 추가하면, 비교에서 다른 기준과 일치하는 파일이 하나라도 있으면 모든 경로를 선택하고, 다른 기준과 일치하는 파일이 없으면 아무것도 선택하지 않습니다.

    또한 이 대문자들을 소문자로 바꾸면 제외할 수 있습니다. 예를 들어 `--diff-filter=ad`는 추가되거나 삭제된 경로를 제외합니다.

    모든 diff에 모든 유형이 나타날 수 있는 것은 아니라는 점에 유의하세요. 예를 들어 복사와 이름 변경 감지가 비활성화되어 있으면 해당 유형의 항목은 나타날 수 없습니다.

`-S<string>`

:   파일에서 지정한 `<string>`이 나오는 횟수를 바꾸는 차이(즉 추가/삭제)를 찾습니다. 스크립트 작성자가 사용하도록 만들어졌습니다.

    정확한 코드 블록(예: 구조체)을 찾고 있으며 그 블록이 처음 생긴 이후의 이력을 알고 싶을 때 유용합니다. 이 기능을 반복해서 사용하여 변경 전 이미지에서 관심 있는 블록을 다시 `-S`에 전달하고, 그 블록의 맨 처음 버전을 얻을 때까지 계속하면 됩니다.

    바이너리 파일도 검색합니다.

`-G<regex>`

:   패치 텍스트에 `<regex>`와 일치하는 추가/제거된 줄이 들어 있는 차이를 찾습니다.

    `-S<regex> --pickaxe-regex`와 `-G<regex>`의 차이를 설명하기 위해, 같은 파일에 다음과 같은 diff가 있는 커밋을 생각해 보겠습니다.

    ```text
    +    return frotz(nitfol, two->ptr, 1, 0);
    ...
    -    hit = frotz(nitfol, mf2.ptr, 1, 0);
    ```

    `git log -G`"frotz\\(`nitfol`"은 이 커밋을 표시하지만, `git log -S`"frotz\\(`nitfol`" `--pickaxe-regex`는 표시하지 않습니다(그 문자열이 나오는 횟수가 바뀌지 않았기 때문입니다).

    `--text`를 제공하지 않으면 textconv 필터가 없는 바이너리 파일의 패치는 무시됩니다.

    자세한 내용은 [gitdiffcore(7)](gitdiffcore.md)의 *pickaxe* 항목을 참고하세요.

`--find-object=<object-id>`

:   지정한 객체가 나오는 횟수를 바꾸는 차이를 찾습니다. `-S`와 비슷하지만, 특정 문자열이 아니라 특정 객체 ID를 검색한다는 점에서 인수만 다릅니다.

    객체는 블롭이나 서브모듈 커밋일 수 있습니다. 트리도 찾기 위해 `git-log`의 `-t` 옵션을 함께 적용합니다.

`--pickaxe-all`

:   `-S`나 `-G`가 변경을 찾으면 `<string>`의 변경이 들어 있는 파일뿐만 아니라 그 변경 집합의 모든 변경을 표시합니다.

`--pickaxe-regex`

:   `-S`에 지정한 `<string>`을 일치시킬 확장 POSIX 정규식으로 취급합니다.

`-O<orderfile>`

:   출력에 파일이 나타나는 순서를 제어합니다. `diff.orderFile` 구성 변수를 재정의합니다([git-config(1)](git-config.md) 참고). `diff.orderFile`을 취소하려면 `-O/dev/null`을 사용하세요.

    출력 순서는 `<orderfile>`에 있는 glob 패턴의 순서로 결정됩니다. 경로 이름이 첫 번째 패턴과 일치하는 모든 파일이 먼저 출력되고, 경로 이름이 두 번째 패턴과 일치하는(그러나 첫 번째와는 일치하지 않는) 모든 파일이 그다음에 출력되는 식입니다. 경로 이름이 어떤 패턴과도 일치하지 않는 모든 파일은 파일 끝에 모두 일치하는 패턴이 암시적으로 있는 것처럼 마지막에 출력됩니다. 여러 경로 이름의 순위가 같으면(같은 패턴과 일치하고 그 앞의 패턴과는 일치하지 않으면) 이들 사이의 출력 순서는 일반적인 순서를 따릅니다.

    `<orderfile>`은 다음과 같이 구문 분석됩니다.

    - 빈 줄은 무시되므로 가독성을 위한 구분선으로 사용할 수 있습니다.
    - 해시("#")로 시작하는 줄은 무시되므로 주석으로 사용할 수 있습니다. 패턴이 해시로 시작하면 패턴 맨 앞에 백슬래시("`\`")를 추가하세요.
    - 그 밖의 각 줄에는 패턴이 하나씩 들어 있습니다.

    패턴의 구문과 의미는 `FNM_PATHNAME` 플래그 없이 `fnmatch`(3)에 사용하는 패턴과 같습니다. 단, 경로 이름의 끝 구성 요소를 몇 개든 제거했을 때 패턴과 일치하면 그 경로 이름도 패턴과 일치하는 것으로 봅니다. 예를 들어 패턴 "`foo*bar`"는 "`fooasdfbar`"와 "`foo/bar/baz/asdf`"에는 일치하지만 "`foobarx`"에는 일치하지 않습니다.

`--skip-to=<file>`
`--rotate-to=<file>`

:   출력에서 지정한 `<file>` 앞의 파일을 버리거나(즉 *건너뛰기*), 출력의 끝으로 옮깁니다(즉 *회전하기*). 이 옵션들은 주로 `git difftool` 명령에서 사용하기 위해 만들어졌으며, 다른 경우에는 그다지 유용하지 않을 수 있습니다.

`-R`

:   두 입력을 맞바꿉니다. 즉 인덱스나 디스크의 파일에서 트리 내용으로의 차이를 표시합니다.

`--relative[=<path>]`
`--no-relative`

:   프로젝트의 하위 디렉터리에서 실행할 때 이 옵션을 사용하면 그 디렉터리 밖의 변경을 제외하고 경로 이름을 그 디렉터리에 대한 상대 경로로 표시하게 할 수 있습니다. 하위 디렉터리에 있지 않을 때(예: 베어 저장소)는 `<path>`를 인수로 지정하여 출력의 기준이 될 하위 디렉터리를 정할 수 있습니다. `--no-relative`를 사용하여 `diff.relative` 구성 옵션과 앞에 지정한 `--relative`를 모두 취소할 수 있습니다.

`-a`
`--text`

:   모든 파일을 텍스트로 취급합니다.

`--ignore-cr-at-eol`

:   비교할 때 줄 끝의 캐리지 리턴을 무시합니다.

`--ignore-space-at-eol`

:   줄 끝의 공백 변경을 무시합니다.

`-b`
`--ignore-space-change`

:   공백 양의 변경을 무시합니다. 줄 끝의 공백을 무시하고, 하나 이상의 공백 문자로 이루어진 그 밖의 모든 시퀀스를 동등한 것으로 간주합니다.

`-w`
`--ignore-all-space`

:   줄을 비교할 때 공백을 무시합니다. 한 줄에는 공백이 있고 다른 줄에는 없더라도 그 차이를 무시합니다.

`--ignore-blank-lines`

:   줄이 모두 빈 줄인 변경을 무시합니다.

`-I<regex>`
`--ignore-matching-lines=<regex>`

:   모든 줄이 `<regex>`와 일치하는 변경을 무시합니다. 이 옵션은 여러 번 지정할 수 있습니다.

`--inter-hunk-context=<number>`

:   지정한 `<number>`줄까지 diff 헝크 사이의 컨텍스트를 표시하여, 서로 가까운 헝크들을 합칩니다. 기본값은 `diff.interHunkContext`이며, 이 구성 옵션이 설정되어 있지 않으면 0입니다.

`-W`
`--function-context`

:   각 변경의 컨텍스트 줄로 함수 전체를 표시합니다. 함수 이름은 `git diff`가 패치 헝크 헤더를 알아내는 것과 같은 방식으로 결정합니다([gitattributes(5)](gitattributes.md)의 "Defining a custom hunk-header" 참고).

`--exit-code`

:   프로그램이 `diff`(1)과 비슷한 코드로 종료하게 합니다. 즉 차이가 있으면 1로 종료하고, 0은 차이가 없음을 뜻합니다.

`--quiet`

:   프로그램의 모든 출력을 비활성화합니다. `--exit-code`를 함께 적용합니다. 종료 코드를 신뢰하지 않는 외부 diff 헬퍼, 즉 해당 구성 옵션 `diff.trustExitCode`나 `diff.<driver>``.trustExitCode` 또는 환경 변수 `GIT_EXTERNAL_DIFF_TRUST_EXIT_CODE`가 false인 헬퍼의 실행을 비활성화합니다.

`--ext-diff`

:   외부 diff 헬퍼의 실행을 허용합니다. [gitattributes(5)](gitattributes.md)로 외부 diff 드라이버를 설정했으면 [git-log(1)](git-log.md)과 관련 명령에서 이 옵션을 사용해야 합니다.

`--no-ext-diff`

:   외부 diff 드라이버를 허용하지 않습니다.

`--textconv`
`--no-textconv`

:   바이너리 파일을 비교할 때 외부 텍스트 변환 필터의 실행을 허용합니다(또는 허용하지 않습니다). 자세한 내용은 [gitattributes(5)](gitattributes.md)를 참고하세요. textconv 필터는 보통 단방향 변환이므로 결과 diff는 사람이 읽기에는 적합하지만 적용할 수는 없습니다. 이러한 이유로 textconv 필터는 [git-diff(1)](git-diff.md)와 [git-log(1)](git-log.md)에서만 기본적으로 활성화되며, [git-format-patch(1)](git-format-patch.md)나 저수준 diff 명령에서는 활성화되지 않습니다.

`--ignore-submodules[=(none|untracked|dirty|all)]`

:   diff를 생성할 때 서브모듈의 변경을 무시합니다. 기본값은 `all`입니다. `none`을 사용하면 서브모듈에 추적되지 않거나 수정된 파일이 있거나 서브모듈의 `HEAD`가 상위 프로젝트에 기록된 커밋과 다를 때 서브모듈이 수정된 것으로 간주하며, [git-config(1)](git-config.md)이나 [gitmodules(5)](gitmodules.md)에 있는 `ignore` 옵션의 모든 설정을 재정의하는 데 사용할 수 있습니다. `untracked`를 사용하면 추적되지 않는 내용만 있는 서브모듈은 변경된(dirty) 것으로 간주하지 않습니다(하지만 수정된 내용이 있는지는 여전히 검사합니다). `dirty`를 사용하면 서브모듈 작업 트리의 모든 변경을 무시하고, 상위 프로젝트에 저장된 커밋의 변경만 표시합니다(1.7.0까지의 동작이었습니다). `all`을 사용하면 서브모듈의 모든 변경을 숨깁니다.

`--src-prefix=<prefix>`

:   "a/" 대신 주어진 소스 `<prefix>`를 표시합니다.

`--dst-prefix=<prefix>`

:   "b/" 대신 주어진 대상 `<prefix>`를 표시합니다.

`--no-prefix`

:   소스 접두사나 대상 접두사를 표시하지 않습니다.

`--default-prefix`

:   기본 소스 접두사와 대상 접두사("a/"와 "b/")를 사용합니다. `diff.noprefix`, `diff.srcPrefix`, `diff.dstPrefix`, `diff.mnemonicPrefix` 같은 구성 변수를 재정의합니다([git-config(1)](git-config.md) 참고).

`--line-prefix=<prefix>`

:   출력의 모든 줄 앞에 추가 `<prefix>`를 붙입니다.

`--ita-invisible-in-index`

:   기본적으로 `git add -N`으로 추가한 항목은 `git diff`에서는 기존의 빈 파일로, `git diff --cached`에서는 새 파일로 나타납니다. 이 옵션을 사용하면 항목이 `git diff`에서는 새 파일로 나타나고 `git diff --cached`에서는 존재하지 않는 것으로 나타납니다. 이 옵션은 `--ita-visible-in-index`로 되돌릴 수 있습니다. 두 옵션 모두 실험적이며 앞으로 제거될 수 있습니다.

`--max-depth=<depth>`

:   명령줄에 지정한 각 pathspec에 대해 디렉터리를 최대 `<depth>` 수준까지 내려갑니다. 값 `-1`은 제한이 없음을 뜻합니다. pathspec의 와일드카드와 함께 사용할 수 없습니다. `foo/bar/baz`가 들어 있는 트리가 있을 때 각 옵션 집합이 생성하는 일치 결과는 다음 목록과 같습니다.

    - `--max-depth=0 -- foo`: `foo`
    - `--max-depth=1 -- foo`: `foo/bar`
    - `--max-depth=1 -- foo/bar`: `foo/bar/baz`
    - `--max-depth=1 -- foo foo/bar`: `foo/bar/baz`
    - `--max-depth=2 -- foo`: `foo/bar/baz`

    pathspec을 지정하지 않으면 깊이는 모든 최상위 항목을 지정한 것처럼 측정합니다. 이는 루트에서부터 측정하는 것과 다르며, `--max-depth=0`이 여전히 `foo`를 반환한다는 점에 유의하세요. 이 덕분에 최상위 항목의 일부를 요청하면서도 깊이를 제한할 수 있습니다.

    이 옵션은 트리 객체 사이의 diff에서만 지원되며, 인덱스나 작업 트리에 대한 diff에서는 지원되지 않는다는 점에 유의하세요.

이 공통 옵션에 대한 더 자세한 설명은 [gitdiffcore(7)](gitdiffcore.md)도 참고하세요.

## -p로 패치 텍스트 생성하기 {#generate_patch_text_with_p}

[git-diff(1)](git-diff.md), [git-log(1)](git-log.md), [git-show(1)](git-show.md), [git-diff-index(1)](git-diff-index.md), [git-diff-tree(1)](git-diff-tree.md), [git-diff-files(1)](git-diff-files.md)를 `-p` 옵션으로 실행하면 패치 텍스트를 생성합니다. 패치 텍스트의 생성은 `GIT_EXTERNAL_DIFF`와 `GIT_DIFF_OPTS` 환경 변수([git(1)](git.md) 참고), 그리고 `diff` 어트리뷰트([gitattributes(5)](gitattributes.md) 참고)로 사용자 지정할 수 있습니다.

`-p` 옵션이 생성하는 결과는 전통적인 diff 형식과 약간 다릅니다.

1. 앞에 다음과 같은 "git diff" 헤더가 옵니다.

    ```text
    diff --git a/file1 b/file2
    ```

    이름 변경/복사와 관련되지 않는 한 `a/`와 `b/` 파일 이름은 같습니다. 특히 생성이나 삭제의 경우에도 `a/`나 `b/` 파일 이름 자리에 `/dev/null`을 사용하지 *않습니다*.

    이름 변경/복사와 관련되면 `file1`과 `file2`는 각각 이름 변경/복사의 소스 파일 이름과 이름 변경/복사가 만들어 낸 파일 이름을 표시합니다.

2. 그 뒤에 하나 이상의 확장 헤더 줄이 옵니다.

    ```text
    old mode <mode>
    new mode <mode>
    deleted file mode <mode>
    new file mode <mode>
    copy from <path>
    copy to <path>
    rename from <path>
    rename to <path>
    similarity index <number>
    dissimilarity index <number>
    index <hash>..<hash> <mode>
    ```

    파일 모드 `<mode>`는 파일 유형과 파일 권한 비트를 포함하는 6자리 8진수로 출력됩니다.

    확장 헤더의 경로 이름에는 `a/`와 `b/` 접두사가 포함되지 않습니다.

    유사도 지수는 변경되지 않은 줄의 백분율이고, 비유사도 지수는 변경된 줄의 백분율입니다. 내림한 정수 뒤에 퍼센트 기호가 붙습니다. 따라서 유사도 지수 값 100%는 두 파일이 같은 경우에만 사용되며, 비유사도 100%는 이전 파일의 어떤 줄도 새 파일에 남지 않았음을 뜻합니다.

    index 줄에는 변경 전후의 블롭 객체 이름이 포함됩니다. 파일 모드가 변경되지 않으면 `<mode>`가 포함되고, 그렇지 않으면 별도의 줄이 이전 모드와 새 모드를 나타냅니다.

3. "특이한" 문자가 들어 있는 경로 이름은 구성 변수 `core.quotePath`에서 설명한 대로 따옴표로 감쌉니다([git-config(1)](git-config.md) 참고).
4. 출력의 모든 `file1` 파일은 커밋 전의 파일을 가리키고, 모든 `file2` 파일은 커밋 후의 파일을 가리킵니다. 각 변경을 각 파일에 순차적으로 적용하는 것은 잘못입니다. 예를 들어 다음 패치는 a와 b를 맞바꿉니다.

    ```text
    diff --git a/a b/b
    rename from a
    rename to b
    diff --git a/b b/a
    rename from b
    rename to a
    ```

5. 헝크 헤더는 헝크가 적용되는 함수의 이름을 언급합니다. 이를 특정 언어에 맞게 조정하는 방법에 대한 자세한 내용은 [gitattributes(5)](gitattributes.md)의 "Defining a custom hunk-header"를 참고하세요.

## 결합된 diff 형식

diff를 생성하는 모든 명령은 병합을 표시할 때 `-c` 또는 `--cc` 옵션을 받아 *결합된 diff*를 생성할 수 있습니다. 이는 [git-diff(1)](git-diff.md)나 [git-show(1)](git-show.md)로 병합을 표시할 때의 기본 형식입니다. 이 명령들에 적절한 `--diff-merges` 옵션을 지정하여 특정 형식의 diff를 강제로 생성할 수도 있다는 점에 유의하세요.

"결합된 diff" 형식은 다음과 같습니다.

```text
diff --combined describe.c
index fabadb8,cc95eb0..4866510
--- a/describe.c
+++ b/describe.c
@@@ -98,20 -98,12 +98,20 @@@
        return (a_date > b_date) ? -1 : (a_date == b_date) ? 0 : 1;
  }

- static void describe(char *arg)
 -static void describe(struct commit *cmit, int last_one)
++static void describe(char *arg, int last_one)
  {
 +      unsigned char sha1[20];
 +      struct commit *cmit;
        struct commit_list *list;
        static int initialized = 0;
        struct commit_name *n;

 +      if (get_sha1(arg, sha1) < 0)
 +              usage(describe_usage);
 +      cmit = lookup_commit_reference(sha1);
 +      if (!cmit)
 +              usage(describe_usage);
 +
        if (!initialized) {
                initialized = 1;
                for_each_ref(get_name);
```

1. 앞에 다음과 같은 "git diff" 헤더가 옵니다(`-c` 옵션을 사용한 경우).

    ```text
    diff --combined file
    ```

    또는 다음과 같습니다(`--cc` 옵션을 사용한 경우).

    ```text
    diff --cc file
    ```

2. 그 뒤에 하나 이상의 확장 헤더 줄이 옵니다(이 예는 부모가 둘인 병합을 보여 줍니다).

    ```text
    index <hash>,<hash>..<hash>
    mode <mode>,<mode>..<mode>
    new file mode <mode>
    deleted file mode <mode>,<mode>
    ```

    `mode <mode>,<mode>..<mode>` 줄은 &lt;mode&gt; 중 하나라도 나머지와 다른 경우에만 나타납니다. 감지된 내용 이동(이름 변경과 복사 감지)에 관한 정보가 담긴 확장 헤더는 두 `<tree-ish>`의 diff에서 동작하도록 설계되었으며, 결합된 diff 형식에서는 사용하지 않습니다.

3. 그 뒤에 두 줄짜리 from-file/to-file 헤더가 옵니다.

    ```text
    --- a/file
    +++ b/file
    ```

    전통적인 *통합(unified)* diff 형식의 두 줄짜리 헤더와 마찬가지로, `/dev/null`은 생성되거나 삭제된 파일을 나타내는 데 사용됩니다.

    그러나 --combined-all-paths 옵션을 제공하면 두 줄짜리 from-file/to-file 대신 N+1줄짜리 from-file/to-file 헤더가 나옵니다. 여기서 N은 병합 커밋의 부모 수입니다.

    ```text
    --- a/file
    --- a/file
    --- a/file
    +++ b/file
    ```

    이 확장 형식은 이름 변경 감지나 복사 감지가 활성화되어 있을 때 서로 다른 부모에서의 원래 파일 이름을 볼 수 있게 해 주므로 유용할 수 있습니다.

4. 청크 헤더 형식은 사람들이 실수로 `patch -p1`에 전달하지 못하도록 수정되어 있습니다. 결합된 diff 형식은 병합 커밋의 변경 사항을 검토하기 위해 만들어졌으며, 적용하기 위한 것이 아닙니다. 이 변경은 확장 *index* 헤더의 변경과 비슷합니다.

    ```text
    @@@ <from-file-range> <from-file-range> <to-file-range> @@@
    ```

    결합된 diff 형식의 청크 헤더에는 `@` 문자가 (부모 수 + 1)개 있습니다.

전통적인 *통합* diff 형식은 두 파일 A와 B를 `-`(빼기: A에 있지만 B에서 제거됨), `+`(더하기: A에는 없지만 B에 추가됨), " "(공백: 변경되지 않음) 접두사가 있는 하나의 열로 표시합니다. 이와 달리 이 형식은 둘 이상의 파일 file1, file2,…를 하나의 파일 X와 비교하여 X가 각 fileN과 어떻게 다른지 표시합니다. X의 줄이 fileN과 어떻게 다른지 나타내기 위해 출력 줄 앞에 각 fileN마다 열이 하나씩 붙습니다.

N번째 열의 `-` 문자는 그 줄이 fileN에는 있지만 결과에는 없다는 뜻입니다. N번째 열의 `+` 문자는 그 줄이 결과에는 있지만 fileN에는 없다는 뜻입니다(다시 말해 그 부모의 관점에서 보면 줄이 추가되었습니다).

위 출력 예에서 함수 시그니처는 두 파일 모두로부터 변경되었습니다(따라서 file1과 file2 모두에서 제거되었다는 `-` 두 개와, 추가된 한 줄이 file1에도 file2에도 없다는 뜻의 `++`가 있습니다). 또한 다른 여덟 줄은 file1과 같지만 file2에는 없습니다(따라서 앞에 `+`가 붙습니다).

`git diff-tree -c`로 표시하면 병합 커밋의 부모들을 병합 결과와 비교합니다(즉 file1..fileN은 부모들입니다). `git diff-files -c`로 표시하면 해결되지 않은 두 병합 부모를 작업 트리 파일과 비교합니다(즉 file1은 스테이지 2, 곧 "우리 버전"이고, file2는 스테이지 3, 곧 "그들의 버전"입니다).

## GIT

[git(1)](git.md) 모음의 일부입니다.
