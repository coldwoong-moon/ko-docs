<!-- 원문: https://git-scm.com/docs/git-format-patch | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-format-patch(1)

## 이름

git-format-patch - 이메일 제출용 패치 준비하기

## 개요

```text
git format-patch [-k] [(-o|--output-directory) <dir> | --stdout]
		   [--no-thread | --thread[=<style>]]
		   [(--attach|--inline)[=<boundary>] | --no-attach]
		   [-s | --signoff]
		   [--signature=<signature> | --no-signature]
		   [--signature-file=<file>]
		   [-n | --numbered | -N | --no-numbered]
		   [--start-number <n>] [--numbered-files]
		   [--in-reply-to=<message-id>] [--suffix=.<sfx>]
		   [--ignore-if-in-upstream] [--always]
		   [--cover-from-description=<mode>]
		   [--rfc[=<rfc>]] [--subject-prefix=<subject-prefix>]
		   [(--reroll-count|-v) <n>]
		   [--to=<email>] [--cc=<email>]
		   [--[no-]cover-letter] [--quiet]
		   [--commit-list-format=<format-spec>]
		   [--[no-]encode-email-headers]
		   [--no-notes | --notes[=<ref>]]
		   [--interdiff=<previous>]
		   [--range-diff=<previous> [--creation-factor=<percent>]]
		   [--filename-max-length=<n>]
		   [--progress]
		   [<common-diff-options>]
		   [ <since> | <revision-range> ]
```

## 설명

병합이 아닌 각 커밋을 "패치"와 함께 커밋당 하나의 "메시지"로 준비하며, UNIX 메일박스와 비슷한 형식으로 만듭니다. 이 명령의 출력은 이메일로 제출하거나 `git am`과 함께 사용하기에 편리합니다.

이 명령이 생성하는 "메시지"는 세 부분으로 구성됩니다.

- 간략한 메타데이터 헤더입니다. `file`(1) 같은 프로그램이 이 명령의 출력 파일임을 인식하는 데 도움이 되도록 고정된 `Mon Sep 17 00:00:00 2001` 날짜 스탬프가 있는 `From <commit>`으로 시작하며, 작성자 신원, 작성 날짜, 변경 제목(커밋 로그 메시지의 첫 번째 단락에서 가져옴)을 기록하는 필드가 이어집니다.
- 커밋 로그 메시지의 두 번째 이후 단락입니다.
- "패치"입니다. 커밋과 그 부모 사이의 `diff -p --stat` 출력([git-diff(1)](git-diff.md) 참고)입니다.

로그 메시지와 패치는 대시 세 개로 된 줄로 구분됩니다.

작업할 커밋을 지정하는 방법은 두 가지입니다.

1. 단일 커밋 `<since>`는 현재 브랜치의 끝에 이르는 커밋 중 `<since>`에 이르는 이력에 없는 커밋을 출력하도록 지정합니다.
2. 일반적인 `<revision-range>` 표현식([gitrevisions(7)](gitrevisions.md)의 *리비전 지정하기* 절 참고)은 지정한 범위의 커밋을 의미합니다.

단일 `<commit>`의 경우 첫 번째 규칙이 우선합니다. 두 번째 규칙을 적용하려면, 즉 이력의 시작부터 `<commit>`까지 모든 것을 형식화하려면 `--root` 옵션을 사용합니다: `git format-patch --root <commit>`. `<commit>` 자체만 형식화하려면 `git format-patch -1 <commit>`을 사용하면 됩니다.

기본적으로 각 출력 파일에는 1부터 순차적으로 번호가 매겨지며, 커밋 메시지의 첫 줄(경로 이름으로 안전하도록 다듬은 것)이 파일 이름으로 사용됩니다. `--numbered-files` 옵션을 사용하면 출력 파일 이름은 커밋의 첫 줄이 덧붙지 않고 숫자로만 이루어집니다. `--stdout` 옵션을 지정하지 않는 한 출력 파일의 이름이 표준 출력에 출력됩니다.

`-o`를 지정하면 출력 파일이 `<dir>`에 생성됩니다. 그렇지 않으면 현재 작업 디렉터리에 생성됩니다. 기본 경로는 `format.outputDirectory` 구성 옵션으로 설정할 수 있습니다. `-o` 옵션은 `format.outputDirectory`보다 우선합니다. `format.outputDirectory`가 다른 곳을 가리키더라도 현재 작업 디렉터리에 패치를 저장하려면 `-o` .을 사용합니다. 모든 디렉터리 구성 요소가 생성됩니다.

기본적으로 단일 패치의 제목은 "[PATCH] " 뒤에 커밋 메시지에서 첫 번째 빈 줄까지의 줄을 이어 붙인 것입니다([git-commit(1)](git-commit.md)의 논의 절 참고).

여러 패치가 출력되면 제목 접두사는 대신 "[PATCH n/m] "이 됩니다. 단일 패치에 1/1을 강제로 추가하려면 `-n`을 사용합니다. 제목에서 패치 번호를 생략하려면 `-N`을 사용합니다.

`--thread`가 주어지면 `git-format-patch`는 두 번째 이후의 패치 메일이 첫 번째 메일에 대한 답장으로 보이도록 `In-Reply-To` 헤더와 `References` 헤더를 생성합니다. 또한 참조할 `Message-ID` 헤더도 생성합니다.

## 옵션

`-p`
`--no-stat`

:   diffstat 없이 일반 패치를 생성합니다.

`-U<n>`
`--unified=<n>`

:   `<n>`줄의 컨텍스트로 diff를 생성합니다. 컨텍스트 줄 수의 기본값은 `diff.context`이며, 이 구성 변수가 설정되어 있지 않으면 3입니다. (`<n>` 없는 `-U`는 역사적인 우연으로 `-p`의 동의어로 조용히 허용됩니다.)

`--output=<file>`

:   표준 출력 대신 특정 파일로 출력합니다.

`--output-indicator-new=<char>`
`--output-indicator-old=<char>`
`--output-indicator-context=<char>`

:   생성된 패치에서 새 줄, 이전 줄, 컨텍스트 줄을 나타내는 데 사용할 문자를 지정합니다. 보통은 각각 `+`, `-`, ' '입니다.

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

`--no-renames`

:   구성 파일에서 기본적으로 이름 변경을 감지하도록 되어 있더라도 이름 변경 감지를 끕니다.

`--rename-empty`
`--no-rename-empty`

:   빈 블롭을 이름 변경의 소스로 사용할지 여부입니다.

`--full-index`

:   패치 형식 출력을 생성할 때 "index" 줄에 변경 전후 이미지의 블롭 객체 이름을 처음 몇 글자 대신 전체로 표시합니다.

`--binary`

:   `--full-index`에 더해, `git-apply`로 적용할 수 있는 바이너리 diff를 출력합니다.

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

`--ext-diff`

:   외부 diff 헬퍼의 실행을 허용합니다. [gitattributes(5)](gitattributes.md)로 외부 diff 드라이버를 설정했으면 [git-log(1)](git-log.md)과 관련 명령에서 이 옵션을 사용해야 합니다.

`--no-ext-diff`

:   외부 diff 드라이버를 허용하지 않습니다.

`--textconv`
`--no-textconv`

:   바이너리 파일을 비교할 때 외부 텍스트 변환 필터의 실행을 허용합니다(또는 허용하지 않습니다). 자세한 내용은 [gitattributes(5)](gitattributes.md)를 참고하세요. textconv 필터는 보통 단방향 변환이므로 결과 diff는 사람이 읽기에는 적합하지만 적용할 수는 없습니다. 이러한 이유로 textconv 필터는 [git-diff(1)](git-diff.md)와 [git-log(1)](git-log.md)에서만 기본적으로 활성화되며, [git-format-patch(1)](#)나 저수준 diff 명령에서는 활성화되지 않습니다.

`--ignore-submodules[=(none|untracked|dirty|all)]`

:   diff를 생성할 때 서브모듈의 변경을 무시합니다. 기본값은 `all`입니다. `none`을 사용하면 서브모듈에 추적되지 않거나 수정된 파일이 있거나 서브모듈의 `HEAD`가 상위 프로젝트에 기록된 커밋과 다를 때 서브모듈이 수정된 것으로 간주하며, [git-config(1)](git-config.md)이나 [gitmodules(5)](gitmodules.md)에 있는 `ignore` 옵션의 모든 설정을 재정의하는 데 사용할 수 있습니다. `untracked`를 사용하면 추적되지 않는 내용만 있는 서브모듈은 변경된(dirty) 것으로 간주하지 않습니다(하지만 수정된 내용이 있는지는 여전히 검사합니다). `dirty`를 사용하면 서브모듈 작업 트리의 모든 변경을 무시하고, 상위 프로젝트에 저장된 커밋의 변경만 표시합니다(1.7.0까지의 동작이었습니다). `all`을 사용하면 서브모듈의 모든 변경을 숨깁니다.

`--src-prefix=<prefix>`

:   "a/" 대신 주어진 소스 `<prefix>`를 표시합니다.

`--dst-prefix=<prefix>`

:   "b/" 대신 주어진 대상 `<prefix>`를 표시합니다.

`--no-prefix`

:   소스 접두사나 대상 접두사를 표시하지 않습니다.

`--default-prefix`

:   기본 소스 접두사와 대상 접두사("a/"와 "b/")를 사용합니다. 이는 `format.noprefix`, `diff.srcPrefix`, `diff.dstPrefix`, `diff.mnemonicPrefix` 같은 구성 변수를 재정의합니다([git-config(1)](git-config.md) 참고).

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

`-<n>`

:   가장 위쪽의 커밋 `<n>`개에서 패치를 준비합니다.

`-o <dir>`
`--output-directory=<dir>`

:   결과 파일을 저장하는 데 현재 작업 디렉터리 대신 `<dir>`을 사용합니다.

`-n`
`--numbered`

:   단일 패치라도 *[PATCH n/m]* 형식으로 출력의 이름을 지정합니다.

`-N`
`--no-numbered`

:   *[PATCH]* 형식으로 출력의 이름을 지정합니다.

`--start-number <n>`

:   패치 번호를 1 대신 `<n>`부터 매기기 시작합니다.

`--numbered-files`

:   출력 파일 이름이 기본으로 덧붙는 커밋의 첫 줄 없이 단순한 숫자 순서가 됩니다.

`-k`
`--keep-subject`

:   커밋 로그 메시지의 첫 줄에서 *[PATCH]*를 제거하거나 추가하지 않습니다.

`-s`
`--signoff`

:   자신의 커미터 신원을 사용하여 커밋 메시지에 `Signed-off-by` 트레일러를 추가합니다. 자세한 내용은 [git-commit(1)](git-commit.md)의 signoff 옵션을 참고하세요.

`--stdout`

:   각 커밋마다 파일을 생성하는 대신 모든 커밋을 mbox 형식으로 표준 출력에 출력합니다.

`--attach[=<boundary>]`

:   multipart/mixed 첨부 파일을 생성합니다. 첫 번째 부분은 커밋 메시지이고 두 번째 부분에 패치 자체가 들어가며, `Content-Disposition: attachment`를 사용합니다.

`--no-attach`

:   구성 설정을 재정의하여 첨부 파일 생성을 비활성화합니다.

`--inline[=<boundary>]`

:   multipart/mixed 첨부 파일을 생성합니다. 첫 번째 부분은 커밋 메시지이고 두 번째 부분에 패치 자체가 들어가며, `Content-Disposition: inline`을 사용합니다.

`--thread[=<style>]`
`--no-thread`

:   두 번째 이후의 메일이 첫 번째 메일에 대한 답장으로 보이도록 `In-Reply-To` 헤더와 `References` 헤더를 추가하는 것을 제어합니다. 참조할 `Message-ID` 헤더의 생성도 제어합니다.

    선택적 `<style>` 인수는 `shallow` 또는 `deep`일 수 있습니다. `shallow` 스레딩은 모든 메일을 시리즈의 헤드에 대한 답장으로 만들며, 헤드는 커버 레터, `--in-reply-to`, 첫 번째 패치 메일 순으로 선택됩니다. `deep` 스레딩은 모든 메일을 바로 앞 메일에 대한 답장으로 만듭니다.

    `format.thread` 구성이 설정되어 있지 않으면 기본값은 `--no-thread`입니다. 인수 없는 `--thread`는 `--thread=shallow`와 동등합니다.

    `git send-email`은 기본적으로 이메일 스레딩을 직접 수행한다는 점에 주의하세요. `git format-patch`가 스레딩을 처리하게 하려면 `git send-email`의 스레딩을 비활성화해야 합니다.

`--in-reply-to=<message-id>`

:   첫 번째 메일(`--no-thread`인 경우 모든 메일)이 주어진 `<message-id>`에 대한 답장으로 보이게 하여, 새 패치 시리즈를 제공할 때 스레드가 끊기는 것을 방지합니다.

`--ignore-if-in-upstream`

:   `<until>`..`<since>`의 커밋과 일치하는 패치를 포함하지 않습니다. `<since>`에서는 도달 가능하지만 `<until>`에서는 도달할 수 없는 모든 패치를 검사하여 생성 중인 패치와 비교하고, 일치하는 패치는 무시합니다.

`--always`

:   아무런 변경도 도입하지 않아 기본적으로 생략되는 커밋의 패치를 포함합니다.

`--cover-from-description=<mode>`

:   브랜치의 설명을 사용하여 커버 레터의 어느 부분을 자동으로 채울지 제어합니다.

    `<mode>`는 다음 값을 가질 수 있습니다.

    `message`
    `default`

    :   커버 레터 제목은 자리 표시자 텍스트로 채워집니다. 커버 레터 본문은 브랜치의 설명으로 채워집니다. 구성이나 명령줄 옵션을 지정하지 않은 경우의 기본 모드입니다.

    `subject`

    :   브랜치 설명의 첫 번째 단락이 커버 레터 제목을 채웁니다. 설명의 나머지 부분이 커버 레터 본문을 채웁니다.

    `auto`

    :   브랜치 설명의 첫 번째 단락이 100바이트보다 크면 모드는 `message`가 되고, 그렇지 않으면 `subject`가 사용됩니다.

    `none`

    :   커버 레터의 제목과 본문이 모두 자리 표시자 텍스트로 채워집니다.

`--description-file=<file>`

:   커버 레터를 생성하는 데 브랜치의 설명 대신 `<file>`의 내용을 사용합니다.

`--subject-prefix=<subject-prefix>`

:   제목 줄에 표준 *[PATCH]* 접두사 대신 *[&lt;subject-prefix&gt;]*를 사용합니다. 패치 시리즈의 이름을 지정하는 데 사용할 수 있으며, `--numbered` 옵션과 조합할 수 있습니다.

    구성 변수 `format.subjectPrefix`를 사용하여 주어진 저장소의 모든 패치에 적용할 제목 접두사를 구성할 수도 있습니다. 이는 여러 저장소의 패치를 받는 메일링 리스트에서 유용한 경우가 많으며, (예를 들어 "PATCH my-project" 값으로) 패치를 구분하는 데 사용할 수 있습니다.

`--filename-max-length=<n>`

:   생성되는 출력 파일 이름을 표준 64바이트 대신 대략 `<n>`바이트에서 자릅니다(너무 짧은 값은 경고 없이 적당한 길이로 늘립니다). 기본값은 `format.filenameMaxLength` 구성 변수의 값이며, 구성되지 않은 경우 64입니다.

`--rfc[=<rfc>]`

:   제목 접두사 앞에 `<rfc>` 문자열(기본값은 "RFC")을 붙입니다. 제목 접두사의 기본값이 "PATCH"이므로 기본적으로 "RFC PATCH"가 됩니다.

    RFC는 "Request For Comments"를 의미합니다. 적용이 아니라 논의를 위한 실험적 패치를 보낼 때 사용합니다. "--rfc=WIP"도 패치가 아직 완성되지 않았음을 나타내는 유용한 방법일 수 있습니다("WIP"는 "Work In Progress"를 의미합니다).

    받는 커뮤니티의 관례가 특정 추가 문자열을 제목 접두사 *뒤에* 두는 것이라면, `<rfc>` 문자열 앞에 대시("`-`")를 붙여 `<rfc>` 문자열의 나머지 부분을 대신 제목 접두사 뒤에 덧붙이도록 알릴 수 있습니다. 예를 들어 `--rfc='-(WIP`)'의 결과는 "PATCH (WIP)"입니다.

`-v <n>`
`--reroll-count=<n>`

:   시리즈를 해당 주제의 `<n>`번째 반복으로 표시합니다. 출력 파일 이름 앞에는 `v<n>`이 붙고, 제목 접두사(기본값은 "PATCH"이지만 `--subject-prefix` 옵션으로 구성 가능) 뒤에는 `v<n>`이 덧붙습니다. 예를 들어 `--reroll-count=4`는 "Subject: [PATCH v4 1/20] Add makefile"이 들어 있는 `v4-0001-add-makefile.patch` 파일을 생성할 수 있습니다. `<n>`은 정수가 아니어도 되지만(예: `--reroll-count=4.4`나 `--reroll-count=4rev2`가 허용됩니다), 이러한 reroll-count를 사용하면 이전 버전과의 range-diff/interdiff에 새 반복이 정확히 어느 버전과 비교되는지 명시되지 않는다는 단점이 있습니다.

`--to=<email>`

:   이메일 헤더에 `To:` 헤더를 추가합니다. 구성된 헤더에 더해 추가되며 여러 번 사용할 수 있습니다. 부정 형식인 `--no-to`는 지금까지 (구성이나 명령줄에서) 추가된 모든 `To:` 헤더를 버립니다.

`--cc=<email>`

:   이메일 헤더에 `Cc:` 헤더를 추가합니다. 구성된 헤더에 더해 추가되며 여러 번 사용할 수 있습니다. 부정 형식인 `--no-cc`는 지금까지 (구성이나 명령줄에서) 추가된 모든 `Cc:` 헤더를 버립니다.

`--from`
`--from=<ident>`

:   각 이메일의 `From:` 헤더에 `<ident>`를 사용합니다. 커밋 이메일의 경우 커밋의 작성자 신원이 제공된 `<ident>`와 텍스트로 동일하지 않으면, 원래 작성자가 담긴 `From:` 헤더를 메시지 본문에 넣습니다. `<ident>`가 주어지지 않거나 옵션 자체를 전달하지 않으면 현재 커미터의 신원을 사용합니다.

    이 옵션은 실제로 이메일을 보내면서 자신을 발신자로 표시하되 원래 작성자는 유지하고 싶을 때만 유용합니다(`git am`은 본문 내 헤더를 올바르게 인식합니다). 또한 `git send-email`은 이미 이 변환을 처리해 주므로, 결과를 `git send-email`에 넘기는 경우에는 이 옵션을 사용하지 말아야 합니다.

`--force-in-body-from`
`--no-force-in-body-from`

:   `--from` 옵션으로 이메일 발신자를 지정하면, 기본적으로 발신자가 작성자와 다른 경우 커밋의 실제 작성자를 식별하기 위해 본문 내 "From:"이 커밋 로그 메시지의 맨 위에 추가됩니다. 이 옵션을 사용하면 발신자와 작성자의 이름과 주소가 같더라도 본문 내 "From:"이 추가되며, 이는 메일링 리스트 소프트웨어가 발신자의 신원을 훼손하는 경우 도움이 될 수 있습니다. 기본값은 `format.forceInBodyFrom` 구성 변수의 값입니다.

`--add-header=<header>`

:   이메일 헤더에 임의의 헤더를 추가합니다. 구성된 헤더에 더해 추가되며 여러 번 사용할 수 있습니다. 예: `--add-header=`"Organization: `git-foo`". 부정 형식인 `--no-add-header`는 지금까지 구성이나 명령줄에서 추가된 **모든** 헤더(`To:`, `Cc:`, 사용자 지정)를 버립니다.

`--cover-letter`
`--no-cover-letter`

:   패치에 더해 브랜치 설명, 커밋 목록, 전체 diffstat이 담긴 커버 레터 파일을 생성합니다. 보내기 전에 파일에 설명을 채워 넣을 수 있습니다.

`--commit-list-format=<format-spec>`

:   패치 시리즈의 커밋 목록을 생성할 형식을 지정합니다. format-spec에 허용되는 값은 `shortlog`, `modern`, 또는 `log:`가 앞에 붙은 형식 문자열입니다. 예: `log: %s` (`%an`). `modern`은 `log:%w`(`72)[%`(`count`)`/%`(`total`)] `%s`와 같습니다. 형식 문자열에 `%`가 있으면(`%<placeholder>`의 일부라고 가정하여) `log:` 접두사를 생략할 수 있습니다. 기본값은 `format.commitListFormat` 구성 변수가 설정되어 있으면 그 값이고, 그렇지 않으면 `shortlog`입니다. 명령줄에서 이 옵션이 주어지면 `--no-cover-letter`가 주어지지 않는 한 `--cover-letter`의 사용을 암시합니다.

`--encode-email-headers`
`--no-encode-email-headers`

:   비 ASCII 문자가 있는 이메일 헤더를 그대로 출력하는 대신 (RFC 2047에 설명된) "Q-인코딩"으로 인코딩합니다. 기본값은 `format.encodeEmailHeaders` 구성 변수의 값입니다.

`--interdiff=<previous>`

:   리뷰어를 돕기 위해, 이전 버전의 패치 시리즈와 현재 형식화 중인 시리즈의 차이를 보여 주는 interdiff를 커버 레터에 삽입하거나, 패치가 1개인 시리즈의 경우 그 유일한 패치의 주석으로 삽입합니다. `<previous>`는 형식화 중인 시리즈와 공통 베이스를 공유하는 이전 시리즈의 끝을 가리키는 단일 리비전입니다(예: `git format-patch --cover-letter --interdiff=feature/v1 -3 feature/v2`).

`--range-diff=<previous>`

:   리뷰어를 돕기 위해, 이전 버전의 패치 시리즈와 현재 형식화 중인 시리즈의 차이를 보여 주는 range-diff([git-range-diff(1)](git-range-diff.md) 참고)를 커버 레터에 삽입하거나, 패치가 1개인 시리즈의 경우 그 유일한 패치의 주석으로 삽입합니다. `<previous>`는 이전 시리즈가 형식화 중인 시리즈와 공통 베이스를 공유하면 이전 시리즈의 끝을 가리키는 단일 리비전일 수 있고(예: `git format-patch --cover-letter --range-diff=feature/v1 -3 feature/v2`), 두 버전의 시리즈가 서로 분리되어 있으면 리비전 범위일 수 있습니다(예: `git format-patch --cover-letter --range-diff=feature/v1~3..feature/v1 -3 feature/v2`).

    명령에 전달된 diff 옵션은 `format-patch`의 주요 산출물이 생성되는 방식에 영향을 주며, 커버 레터 자료를 생성하는 데 사용되는 기반 `range-diff` 장치에는 전달되지 않습니다(향후 변경될 수 있습니다).

`--creation-factor=<percent>`

:   `--range-diff`와 함께 사용하여 생성/삭제 비용 보정 계수를 조정함으로써, 이전 패치 시리즈와 현재 패치 시리즈 사이에서 커밋을 짝짓는 휴리스틱을 조정합니다. 자세한 내용은 [git-range-diff(1)](git-range-diff.md)를 참고하세요.

    기본값은 999입니다([git-range-diff(1)](git-range-diff.md)는 60을 사용합니다). 사용 사례가 같은 주제의 이전 반복과의 비교를 보여 주는 것이므로 도구가 두 패치 집합 사이에서 더 많은 대응 관계를 찾아야 하기 때문입니다.

`--range-diff-notes=<ref>`
`--no-range-diff-notes`

:   `--range-diff`와 함께 사용하여 range diff에 표시할 노트를 조정합니다.

    기본 동작은 패치에 표시되는 것과 같은 노트를 range diff에 표시하는 것입니다. `--notes`를 참고하세요. range diff에 대신 `<ref>`를 사용하려면 `--range-diff-notes=<ref>`를 사용합니다. 여러 참조의 노트를 표시하려면 이 옵션을 여러 번 지정할 수 있습니다. range diff에서 노트를 비활성화하려면 `--no-range-diff-notes`를 사용합니다.

`--notes[=<ref>]`
`--no-notes`

:   대시 세 개로 된 줄 뒤에 커밋의 노트([git-notes(1)](git-notes.md) 참고)를 덧붙입니다.

    예상되는 사용 사례는 커밋 로그 메시지 자체에는 속하지 않는 커밋의 보충 설명을 작성하여 패치 제출에 포함하는 것입니다. `format-patch`를 실행한 후 보내기 전에 이러한 설명을 간단히 작성할 수도 있지만, Git 노트로 유지하면 패치 시리즈의 버전 간에 설명을 유지할 수 있습니다(단, 이 워크플로를 사용하려면 [git-notes(1)](git-notes.md)에 있는 `notes.rewrite` 구성 옵션에 관한 설명을 참고하세요).

    `format.notes` 구성이 설정되어 있지 않으면 기본값은 `--no-notes`입니다.

`--signature=<signature>`
`--no-signature`

:   생성되는 각 메시지에 서명을 추가합니다. RFC 3676에 따라 서명은 "-- "가 있는 줄로 본문과 구분됩니다. signature 옵션을 생략하면 서명은 기본적으로 Git 버전 번호입니다.

`--signature-file=<file>`

:   서명을 파일에서 읽는다는 점을 제외하면 `--signature`와 똑같이 동작합니다.

`--suffix=.<sfx>`

:   생성되는 파일 이름의 접미사로 `.patch`를 사용하는 대신 지정한 접미사를 사용합니다. 흔한 대안은 `--suffix=.txt`입니다. 이를 비워 두면 `.patch` 접미사가 제거됩니다.

    첫 글자가 점일 필요는 없습니다. 예를 들어 `--suffix=-patch`를 사용하여 `0001-description-of-my-change-patch`를 얻을 수 있습니다.

`-q`
`--quiet`

:   생성된 파일의 이름을 표준 출력에 출력하지 않습니다.

`--no-binary`

:   바이너리 파일의 변경 내용을 출력하지 않고 대신 해당 파일이 변경되었다는 알림을 표시합니다. 이 옵션을 사용하여 생성한 패치는 올바르게 적용할 수 없지만 코드 리뷰에는 여전히 유용합니다.

`--zero-commit`

:   각 패치의 From 헤더에 커밋의 해시 대신 모두 0인 해시를 출력합니다.

`--no-base`
`--base[=<commit>]`

:   패치 시리즈가 적용되는 상태를 식별하기 위해 베이스 트리 정보를 기록합니다. 자세한 내용은 아래 [베이스 트리 정보](#BASE_TREE_INFORMATION) 절을 참고하세요. `<commit>`이 `auto`이면 베이스 커밋이 자동으로 선택됩니다. `--no-base` 옵션은 `format.useAutoBase` 구성을 재정의합니다.

`--root`

:   리비전 인수가 (보통은 `<since>`로 취급될) 단일 커밋이더라도 `<revision-range>`로 취급합니다. 지정한 범위에 포함된 루트 커밋은 이 플래그와 관계없이 항상 생성 패치로 형식화됩니다.

`--progress`

:   패치가 생성되는 동안 진행 보고를 표준 오류에 표시합니다.

## 구성

구성 변수를 사용하여 각 메시지에 추가할 메일 헤더 줄을 지정하고, 제목 접두사와 파일 접미사의 기본값을 지정하고, 둘 이상의 패치를 출력할 때 패치에 번호를 매기고, "To:" 또는 "Cc:" 헤더를 추가하고, 첨부 파일을 구성하고, 패치 출력 디렉터리를 변경하고, 패치에 sign off할 수 있습니다.

```text
[format]
        headers = "Organization: git-foo\n"
        subjectPrefix = CHANGE
        suffix = .txt
        numbered = auto
        to = <email>
        cc = <email>
        attach [ = mime-boundary-string ]
        signOff = true
        outputDirectory = <directory>
        coverLetter = auto
        commitListFormat = shortlog
        coverFromDescription = auto
```

## 논의

`git format-patch`가 생성하는 패치는 UNIX 메일박스 형식이며, 파일이 실제 메일박스가 아니라 format-patch의 출력임을 나타내기 위해 고정된 "매직" 타임스탬프가 다음과 같이 들어 있습니다.

```text
From 8f72bad1baf19a53459661343e21d6491c3908d3 Mon Sep 17 00:00:00 2001
From: Tony Luck <tony.luck@intel.com>
Date: Tue, 13 Jul 2010 11:42:54 -0700
Subject: [PATCH] =?UTF-8?q?[IA64]=20Put=20ia64=20config=20files=20on=20the=20?=
 =?UTF-8?q?Uwe=20Kleine-K=C3=B6nig=20diet?=
MIME-Version: 1.0
Content-Type: text/plain; charset=UTF-8
Content-Transfer-Encoding: 8bit

arch/arm config files were slimmed down using a python script
(See commit c2330e286f68f1c408b4aa6515ba49d57f05beae comment)

Do the same for ia64 so we can have sleek & trim looking
...
```

일반적으로 이 패치를 MUA의 임시 보관함에 넣고, 변경 로그에 들어가지 말아야 할 시의적절한 주석을 대시 세 개 뒤에 추가하도록 편집한 다음, 메시지로 보냅니다. 이 예에서 메시지 본문은 "arch/arm config files were…"로 시작합니다. 받는 쪽에서는 독자가 관심 있는 패치를 UNIX 메일박스에 저장하고 [git-am(1)](git-am.md)으로 적용할 수 있습니다.

패치가 진행 중인 논의의 일부인 경우, `git format-patch`가 생성한 패치를 조정하여 `git am --scissors` 기능을 활용할 수 있습니다. 논의에 대한 응답 뒤에 오직 "`--` &gt;`8 --`"(가위와 절취선)로만 이루어진 줄이 오고, 그 뒤에 불필요한 헤더 필드를 제거한 패치가 이어집니다.

```text
...
> So we should do such-and-such.

Makes sense to me.  How about this patch?

-- >8 --
Subject: [IA64] Put ia64 config files on the Uwe Kleine-König diet

arch/arm config files were slimmed down using a python script
...
```

이런 방식으로 패치를 보낼 때는 대부분 자신의 패치를 보내는 것이므로, "`From $SHA1 $magic_timestamp`" 표시에 더해 `From:` 줄과 `Date:` 줄도 패치 파일에서 생략해야 합니다. 패치 제목은 패치가 응답하는 논의의 제목과 다를 가능성이 높으므로, 위의 예처럼 Subject: 줄은 유지하는 것이 좋을 것입니다.

### 패치 손상 확인하기

많은 메일러는 제대로 설정되지 않으면 공백을 손상시킵니다. 다음은 흔한 손상 유형 두 가지입니다.

- 공백이 *전혀* 없는 빈 컨텍스트 줄
- 시작 부분에 공백이 하나 더 있는 비어 있지 않은 컨텍스트 줄

MUA가 올바르게 설정되었는지 테스트하는 한 가지 방법은 다음과 같습니다.

- 메일링 리스트와 메인테이너 주소가 포함되지 않은 `To:` 줄과 `Cc:` 줄을 사용한다는 점만 빼고, 평소 보내는 방식 그대로 자신에게 패치를 보냅니다.
- 그 패치를 UNIX 메일박스 형식의 파일로 저장합니다. 예를 들어 a.patch라고 합시다.
- 적용합니다.

    ```text
    $ git fetch <project> master:test-apply
    $ git switch test-apply
    $ git restore --source=HEAD --staged --worktree :/
    $ git am a.patch
    ```

올바르게 적용되지 않으면 여러 가지 이유가 있을 수 있습니다.

- 패치 자체가 깔끔하게 적용되지 않습니다. 이는 *나쁜* 일이지만 MUA와는 별 관련이 없습니다. 이 경우 패치를 다시 생성하기 전에 [git-rebase(1)](git-rebase.md)로 패치를 리베이스하는 것이 좋을 수 있습니다.
- MUA가 패치를 손상시켰습니다. "am"은 패치가 적용되지 않는다고 불평할 것입니다. `.git/rebase-apply/` 하위 디렉터리에서 `patch` 파일에 무엇이 들어 있는지 살펴보고 위에서 언급한 흔한 손상 패턴이 있는지 확인합니다.
- 이왕 확인하는 김에 `info` 파일과 `final-commit` 파일도 확인합니다. `final-commit`에 있는 내용이 커밋 로그 메시지에서 보고 싶은 내용과 정확히 같지 않다면, 받는 사람이 패치를 적용할 때 로그 메시지를 직접 편집하게 될 가능성이 매우 높습니다. 패치 이메일에서 "Hi, this is my first patch.\\n" 같은 내용은 커밋 메시지의 끝을 알리는 대시 세 개로 된 줄 뒤에 와야 합니다.

## MUA별 힌트

다음은 다양한 메일러를 사용하여 패치를 인라인으로 성공적으로 제출하는 방법에 관한 몇 가지 힌트입니다.

### GMail

GMail은 웹 인터페이스에서 줄바꿈을 끌 방법이 없으므로 보내는 모든 이메일을 훼손합니다. 그러나 `git send-email`을 사용하여 GMail SMTP 서버를 통해 패치를 보내거나, IMAP 이메일 클라이언트를 사용하여 google IMAP 서버에 연결하고 이를 통해 이메일을 전달할 수 있습니다.

`git send-email`을 사용하여 GMail SMTP 서버를 통해 패치를 보내는 방법에 관한 힌트는 [git-send-email(1)](git-send-email.md)의 예제 절을 참고하세요.

IMAP 인터페이스를 사용한 제출에 관한 힌트는 [git-imap-send(1)](git-imap-send.md)의 예제 절을 참고하세요.

### Thunderbird

기본적으로 Thunderbird는 이메일을 줄바꿈할 뿐 아니라 `format=flowed`로 표시하는데, 두 가지 모두 결과 이메일을 Git에서 사용할 수 없게 만듭니다.

세 가지 접근 방식이 있습니다. 추가 기능을 사용하여 줄바꿈을 끄거나, Thunderbird가 패치를 훼손하지 않도록 구성하거나, 외부 편집기를 사용하여 Thunderbird가 패치를 훼손하지 못하게 하는 것입니다.

#### 접근 방식 #1(추가 기능)

<https://addons.thunderbird.net/thunderbird/addon/toggle-line-wrap>에서 제공되는 Toggle Line Wrap 추가 기능을 설치합니다. 이 추가 기능은 작성기의 도구 모음에 끌 수 있는 "Line Wrap" 버튼을 추가합니다. 이제 평소처럼(잘라내기 + 붙여넣기, `git format-patch | git imap-send` 등) 메시지를 작성할 수 있지만, 직접 입력하는 텍스트에는 줄바꿈을 수동으로 넣어야 합니다.

보너스 기능으로, 이 추가 기능은 작성기에서 패치 텍스트를 감지하고 줄바꿈이 아직 꺼지지 않았으면 경고할 수 있습니다.

이 추가 기능을 사용하려면 고급 구성(`about:config`)을 몇 가지 조정해야 합니다. 조정할 항목은 다운로드 페이지에 나열되어 있습니다.

#### 접근 방식 #2(구성)

세 단계로 진행합니다.

1. 메일 서버 작성을 일반 텍스트로 구성합니다. Edit…Account Settings…Composition &amp; Addressing에서 "Compose Messages in HTML"의 선택을 해제합니다.
2. 일반 작성 창이 줄바꿈하지 않도록 구성합니다.

    Thunderbird 2: Edit..Preferences..Composition에서 일반 텍스트 메시지를 0에서 줄바꿈하도록 설정합니다.

    Thunderbird 3: Edit..Preferences..Advanced..Config Editor로 이동합니다. "mail.wrap_long_lines"를 검색합니다. 전환하여 `false`로 설정되어 있는지 확인합니다. 또한 "mailnews.wraplength"를 검색하여 값을 0으로 설정합니다.

3. format=flowed의 사용을 비활성화합니다. Edit..Preferences..Advanced..Config Editor로 이동합니다. "mailnews.send_plaintext_flowed"를 검색합니다. 전환하여 `false`로 설정되어 있는지 확인합니다.

이 작업이 끝나면 평소처럼(잘라내기 + 붙여넣기, `git format-patch | git imap-send` 등) 이메일을 작성할 수 있으며 패치가 훼손되지 않습니다.

#### 접근 방식 #3(외부 편집기)

다음 Thunderbird 확장 기능이 필요합니다. <https://mjg.github.io/AboutConfig/>의 AboutConfig와 <https://globs.org/articles.php?lng=en&pg=8>의 External Editor입니다.

1. 원하는 방법으로 패치를 텍스트 파일로 준비합니다.
2. 작성 창을 열기 전에 Edit→Account Settings를 사용하여, 패치를 보내는 데 사용할 계정의 "Composition &amp; Addressing" 패널에서 "Compose messages in HTML format" 설정의 선택을 해제합니다.
3. Thunderbird 기본 창에서, 패치의 작성 창을 열기 *전에* Tools→about:config를 사용하여 다음 항목을 표시된 값으로 설정합니다.

    ```text
            mailnews.send_plaintext_flowed  => false
            mailnews.wraplength             => 0
    ```

4. 작성 창을 열고 외부 편집기 아이콘을 클릭합니다.
5. 외부 편집기 창에서 패치 파일을 읽어 들이고 편집기를 정상적으로 종료합니다.

여담: about:config와 다음 설정으로 2단계를 수행할 수도 있을 것이지만 아직 아무도 시도해 보지 않았습니다.

```text
        mail.html_compose                       => false
        mail.identity.default.compose_html      => false
        mail.identity.id?.compose_html          => false
```

contrib/thunderbird-patch-inline에는 Thunderbird에서 패치를 쉽게 포함하도록 도와주는 스크립트가 있습니다. 이를 사용하려면 위의 단계를 수행한 다음 그 스크립트를 외부 편집기로 사용합니다.

### KMail

다음은 KMail을 사용하여 패치를 인라인으로 제출하는 데 도움이 됩니다.

1. 패치를 텍스트 파일로 준비합니다.
2. New Mail을 클릭합니다.
3. Composer 창에서 "Options" 아래로 이동하여 "Word wrap"이 설정되어 있지 않은지 확인합니다.
4. Message → Insert file…을 사용하여 패치를 삽입합니다.
5. 작성 창으로 돌아가서 메시지에 원하는 다른 텍스트를 추가하고, 주소 필드와 제목 필드를 채운 다음 보내기를 누릅니다.

## 베이스 트리 정보 {#BASE_TREE_INFORMATION}

베이스 트리 정보 블록은 메인테이너나 제3자 테스터가 패치 시리즈가 적용되는 정확한 상태를 알기 위해 사용합니다. 이 블록은 다른 모든 사람이 작업의 기반으로 삼는 프로젝트 이력의 안정적인 부분에 속하는 잘 알려진 커밋인 "베이스 커밋"과, 0개 이상의 "전제 패치"로 구성됩니다. 전제 패치는 아직 "베이스 커밋"의 일부가 아닌 진행 중인 잘 알려진 패치로, 해당 패치들을 적용하기 전에 "베이스 커밋" 위에 위상 순서로 적용해야 합니다.

"베이스 커밋"은 "`base-commit:` " 뒤에 커밋 객체 이름의 40자리 16진수가 이어지는 형태로 표시됩니다. "전제 패치"는 "`prerequisite-patch-id:` " 뒤에 40자리 16진수 "패치 id"가 이어지는 형태로 표시되며, 패치 id는 패치를 `git patch-id --stable` 명령에 통과시켜 얻을 수 있습니다.

공개 커밋 P 위에 다른 사람의 잘 알려진 패치 X, Y, Z를 적용한 다음 세 개의 패치로 이루어진 시리즈 A, B, C를 만들었다고 생각해 봅시다. 이력은 다음과 같습니다.

```text
---P---X---Y---Z---A---B---C
```

`git format-patch --base=P -3 C`(또는 그 변형, 예를 들어 `--cover-letter`를 함께 사용하거나 범위를 지정하는 데 `-3 C` 대신 `Z..C`를 사용하는 것)를 실행하면, 명령이 출력하는 첫 번째 메시지(첫 번째 패치 또는 커버 레터)의 끝에 베이스 트리 정보 블록이 다음과 같이 표시됩니다.

```text
base-commit: P
prerequisite-patch-id: X
prerequisite-patch-id: Y
prerequisite-patch-id: Z
```

다음과 같은 비선형 토폴로지의 경우를 생각해 봅시다.

```text
---P---X---A---M---C
    \         /
     Y---Z---B
```

이 경우에도 `git format-patch --base=P -3 C`를 사용하여 A, B, C의 패치를 생성할 수 있으며, P, X, Y, Z의 식별자는 첫 번째 메시지의 끝에 덧붙습니다.

명령줄에 `--base=auto`를 설정하면 원격 추적 브랜치의 끝 커밋과 명령줄에 지정한 리비전 범위의 병합 베이스로 베이스 커밋을 자동으로 계산합니다. 로컬 브랜치의 경우 이 옵션을 사용하기 전에 `git branch --set-upstream-to`로 원격 브랜치를 추적하게 만들어야 합니다.

## 예제

- 리비전 R1과 R2 사이의 커밋을 추출하고 `git am`을 사용하여 현재 브랜치 위에 적용해 체리픽합니다.

    ```text
    $ git format-patch -k --stdout R1..R2 | git am -3 -k
    ```

- 현재 브랜치에는 있지만 origin 브랜치에는 없는 모든 커밋을 추출합니다.

    ```text
    $ git format-patch origin
    ```

    각 커밋마다 현재 디렉터리에 별도의 파일이 생성됩니다.

- 프로젝트가 시작된 이래 `origin`에 이르는 모든 커밋을 추출합니다.

    ```text
    $ git format-patch --root origin
    ```

- 앞의 예와 같습니다.

    ```text
    $ git format-patch -M -B origin
    ```

    추가로 이름 변경과 완전한 다시 쓰기를 지능적으로 감지하고 처리하여 이름 변경 패치를 생성합니다. 이름 변경 패치는 텍스트 출력의 양을 줄이고 일반적으로 검토를 더 쉽게 만듭니다. Git이 아닌 `patch` 프로그램은 이름 변경 패치를 이해하지 못하므로, 받는 사람이 Git을 사용하여 패치를 적용한다는 것을 알 때만 사용하세요.

- 현재 브랜치에서 가장 위쪽의 커밋 세 개를 추출하여 이메일로 보낼 수 있는 패치로 형식화합니다.

    ```text
    $ git format-patch -3
    ```

## 주의 사항

`format-patch`는 병합 커밋이 요청한 범위에 속하더라도 출력에서 생략합니다. 단순한 "패치"에는 받는 쪽에서 같은 병합 커밋을 재현하기에 충분한 정보가 들어 있지 않습니다.

### 패치 적용

[git-format-patch(1)](#)의 출력은 [git-am(1)](git-am.md)으로 적용할 때 다른 커밋 메시지가 될 수 있습니다. 적용되는 패치도 생성된 패치와 다를 수 있으며, 패치 적용이 완전히 실패할 수도 있습니다.

다음 형식의 모든 줄은

- 대시 세 개와 줄 끝, 또는
- `diff -`로 시작하는 줄, 또는
- \`Index: \`로 시작하는 줄

패치의 시작으로 간주되며, 커밋 로그 메시지는 그러한 줄이 처음 나타나기 전에 끝납니다.

이는 커밋 메시지에 들여쓰지 않은 diff가 있을 때 특히 문제가 됩니다. 커밋 메시지의 diff가 패치 섹션과 함께 적용되거나, 패치 대상이 적용되지 않아 패치 적용 메커니즘이 오작동할 수 있습니다. 예를 들어 Markdown 코드 블록 안의 diff가 원인일 수 있습니다.

이에 대한 해결책은 문제를 일으킬 수 있는 diff나 다른 텍스트를 들여쓰는 것입니다.

메일박스에서 직접 패치를 적용하는 경우에는 이러한 충실도 손실을 쉽게 알아차릴 수 있을지도 모릅니다. 하지만 Git에서 비롯된 변경이 대량으로 적용될 수도 있으며, 이 경우에는 알아차리기가 훨씬 더 어렵습니다. 예를 들어 패치 파일을 사용하여 업스트림 저장소의 커밋 위에 변경을 적용하는 Linux 배포판이 그럴 수 있습니다. 이는 이 동작이 이메일 워크플로에만 영향을 주는 것이 아님을 보여 줍니다.

이러한 제한 때문에 `patch`(1) 같은 범용 유틸리티를 대신 사용하고 싶을 수 있습니다. 하지만 `patch`(1)는 ([git-am(1)](git-am.md)처럼) 들여쓰지 않은 diff를 찾을 뿐 아니라 들여쓴 diff도 적용하려고 시도합니다.

## 함께 보기

[git-am(1)](git-am.md), [git-send-email(1)](git-send-email.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
