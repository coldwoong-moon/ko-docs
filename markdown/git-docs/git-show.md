<!-- 원문: https://git-scm.com/docs/git-show | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-show(1)

## 이름

git-show - 다양한 유형의 객체 표시하기

## 개요

```text
git show [<options>] [<object>…]
```

## 설명

하나 이상의 객체(블롭, 트리, 태그, 커밋)를 표시합니다.

커밋의 경우 로그 메시지와 텍스트 diff를 표시합니다. 또한 병합 커밋을 `git diff-tree --cc`가 생성하는 특별한 형식으로 보여줍니다.

태그의 경우 태그 메시지와 참조된 객체를 표시합니다.

트리의 경우 이름을 표시합니다(`git ls-tree`를 `--name-only`와 함께 사용하는 것과 같음).

일반 블롭의 경우 내용을 그대로 표시합니다.

`git log` 명령이 이해하는 일부 옵션을 사용하여 커밋이 도입하는 변경 사항을 표시하는 방식을 제어할 수 있습니다.

이 매뉴얼 페이지에서는 가장 자주 사용되는 옵션만 설명합니다.

## 옵션

`<object>...`

:   표시할 객체의 이름입니다(기본값은 `HEAD`). 객체 이름을 표기하는 방법의 더 완전한 목록은 [gitrevisions(7)](gitrevisions.md)의 "SPECIFYING REVISIONS" 절을 참고하세요.

`--pretty[=<format>]`
`--format=<format>`

:   커밋 로그의 내용을 주어진 형식으로 보기 좋게 출력합니다. `<format>`은 `oneline`, `short`, `medium`, `full`, `fuller`, `reference`, `email`, `raw`, `format:<string>`, `tformat:<string>` 중 하나일 수 있습니다. `<format>`이 위의 어느 것도 아니고 그 안에 `%<placeholder>`가 있으면 `--pretty=tformat:<format>`을 지정한 것처럼 동작합니다.

    각 형식에 대한 추가 세부 정보는 "보기 좋은 출력 형식(PRETTY FORMATS)" 절을 참고하세요. `=<format>` 부분을 생략하면 기본값은 `medium`입니다.

    !!! note "Note"

        저장소 구성에서 기본 pretty 형식을 지정할 수 있습니다([git-config(1)](git-config.md) 참고).

`--abbrev-commit`

:   40바이트 16진수 커밋 객체 이름 전체를 표시하는 대신, 객체를 고유하게 나타내는 접두사를 표시합니다. `--abbrev=<n>` 옵션(diff 출력이 표시되는 경우 그것도 수정함)으로 접두사의 최소 길이를 지정할 수 있습니다.

    이렇게 하면 80열 터미널을 사용하는 사람이 `--pretty=oneline`을 훨씬 더 읽기 쉬워질 것입니다.

`--no-abbrev-commit`

:   40바이트 16진수 커밋 객체 이름 전체를 표시합니다. 명시적으로 지정했거나 `--oneline` 같은 다른 옵션으로 함께 적용된 `--abbrev-commit`을 무효로 합니다. `log.abbrevCommit` 변수도 재정의합니다.

`--oneline`

:   `--pretty=oneline --abbrev-commit`을 함께 사용한 것의 줄임입니다.

`--encoding=<encoding>`

:   커밋 객체는 로그 메시지에 사용된 문자 인코딩을 encoding 헤더에 기록합니다. 이 옵션을 사용하면 명령이 커밋 로그 메시지를 사용자가 선호하는 인코딩으로 다시 인코딩하게 할 수 있습니다. 저수준 명령이 아닌 명령에서 기본값은 UTF-8입니다. 객체가 `X`로 인코딩되어 있다고 주장하고 우리도 `X`로 출력하는 경우에는 객체를 그대로 출력한다는 점에 유의하세요. 즉 원래 커밋에 있는 잘못된 시퀀스가 출력에 복사될 수 있습니다. 마찬가지로 iconv(3)이 커밋을 변환하지 못하면 원래 객체를 조용히 그대로 출력합니다.

`--expand-tabs=<n>`
`--expand-tabs`
`--no-expand-tabs`

:   로그 메시지를 출력에 표시하기 전에 메시지에서 탭 확장을 수행합니다(각 탭을 `<n>`의 배수인 다음 표시 열까지 채우기에 충분한 공백으로 바꿉니다). `--expand-tabs`는 `--expand-tabs=8`의 줄임이고, `--no-expand-tabs`는 탭 확장을 비활성화하는 `--expand-tabs=0`의 줄임입니다.

    기본적으로 로그 메시지를 공백 4칸으로 들여쓰는 pretty 형식(즉 기본값인 `medium`, 그리고 `full`과 `fuller`)에서는 탭을 확장합니다.

`--notes[=<ref>]`

:   커밋 로그 메시지를 표시할 때 커밋에 주석을 단 노트([git-notes(1)](git-notes.md) 참고)를 표시합니다. 명령줄에 `--pretty`, `--format`, `--oneline` 옵션을 지정하지 않으면 `git log`, `git show`, `git whatchanged` 명령에서 이것이 기본값입니다.

    기본적으로 표시되는 노트는 `core.notesRef`와 `notes.displayRef` 변수(또는 해당하는 환경 변수 재정의)에 나열된 노트 참조에서 옵니다. 자세한 내용은 [git-config(1)](git-config.md)을 참고하세요.

    선택적 `<ref>` 인수를 사용하면 그 참조에서 표시할 노트를 찾습니다. 참조가 `refs/notes/`로 시작하면 전체 참조 이름을 지정한 것이고, `notes/`로 시작하면 `refs/`를, 그 외에는 `refs/notes/`를 앞에 붙여 전체 참조 이름을 만듭니다.

    `--notes` 옵션을 여러 개 조합하여 어떤 노트를 표시할지 제어할 수 있습니다. 예: "`--notes=foo`"는 `refs/notes/foo`의 노트만 표시하고, "`--notes=foo --notes`"는 "refs/notes/foo"의 노트와 기본 노트 참조의 노트를 모두 표시합니다.

`--no-notes`

:   노트를 표시하지 않습니다. 노트를 표시할 노트 참조 목록을 재설정하여 위의 `--notes` 옵션을 무효로 합니다. 옵션은 명령줄에 지정한 순서대로 구문 분석되므로, 예를 들어 "`--notes --notes=foo --no-notes --notes=bar`"는 `refs/notes/bar`의 노트만 표시합니다.

`--show-notes-by-default`

:   특정 노트를 표시하는 옵션을 지정하지 않는 한 기본 노트를 표시합니다.

`--show-notes[=<ref>]`
`--standard-notes`
`--no-standard-notes`

:   이 옵션들은 사용 중단되었습니다. 대신 위의 `--notes`/`--no-notes` 옵션을 사용하세요.

`--show-signature`

:   서명을 `gpg --verify`에 전달하여 서명된 커밋 객체의 유효성을 확인하고 그 출력을 표시합니다.

## 보기 좋은 출력 형식(PRETTY FORMATS)

커밋이 병합이고 pretty 형식이 `oneline`, `email`, `raw`가 아니면 `Author:` 줄 앞에 줄이 하나 더 삽입됩니다. 이 줄은 "Merge: "로 시작하며, 조상 커밋의 해시가 공백으로 구분되어 출력됩니다. 이력의 표시 범위를 제한했다면 나열된 커밋이 반드시 *직접* 부모 커밋의 목록은 아닐 수 있다는 점에 유의하세요. 예를 들어 특정 디렉터리나 파일과 관련된 변경에만 관심이 있는 경우가 그렇습니다.

여러 내장 형식이 있으며, 아래에서 설명하는 것처럼 pretty.&lt;name&gt; 구성 옵션을 다른 형식 이름이나 `format:` 문자열로 설정하여 추가 형식을 정의할 수 있습니다([git-config(1)](git-config.md) 참고). 내장 형식의 세부 사항은 다음과 같습니다.

`oneline`

:   <span></span>

    ```text
    <hash> <title-line>
    ```

    최대한 간결하게 표시하도록 설계된 형식입니다.

`short`

:   <span></span>

    ```text
    commit <hash>
    Author: <author>

        <title-line>
    ```

`medium`

:   <span></span>

    ```text
    commit <hash>
    Author: <author>
    Date:   <author-date>

        <title-line>

        <full-commit-message>
    ```

`full`

:   <span></span>

    ```text
    commit <hash>
    Author: <author>
    Commit: <committer>

        <title-line>

        <full-commit-message>
    ```

`fuller`

:   <span></span>

    ```text
    commit <hash>
    Author:     <author>
    AuthorDate: <author-date>
    Commit:     <committer>
    CommitDate: <committer-date>

         <title-line>

         <full-commit-message>
    ```

`reference`

:   <span></span>

    ```text
    <abbrev-hash> (<title-line>, <short-author-date>)
    ```

    이 형식은 커밋 메시지에서 다른 커밋을 언급하는 데 사용하며 `--pretty=`'format:%C(`auto`)`%h` (`%s, %ad`)'와 같습니다. 다른 `--date` 옵션을 명시적으로 지정하지 않는 한 기본적으로 날짜는 `--date=short`로 형식화됩니다. 형식 자리 표시자가 있는 모든 `format:`과 마찬가지로, 출력은 `--decorate`와 `--walk-reflogs` 같은 다른 옵션의 영향을 받지 않습니다.

`email`

:   <span></span>

    ```text
    From <hash> <date>
    From: <author>
    Date: <author-date>
    Subject: [PATCH] <title-line>

    <full-commit-message>
    ```

`mboxrd`

:   `email`과 비슷하지만, 커밋 메시지에서 "From "으로 시작하는 줄(앞에 "&gt;"가 0개 이상 있는 경우 포함)에 "&gt;"를 붙여 인용 처리하므로 새 커밋의 시작으로 혼동되지 않습니다.

`raw`

:   `raw` 형식은 커밋 객체에 저장된 그대로 커밋 전체를 보여 줍니다. 특히 `--abbrev`나 `--no-abbrev`의 사용 여부와 관계없이 해시가 전체 길이로 표시되며, *parents* 정보는 그래프트(graft)나 히스토리 단순화를 고려하지 않고 실제 부모 커밋을 보여 줍니다. 이 형식은 커밋이 표시되는 방식에는 영향을 주지만, `git log --raw`처럼 diff가 표시되는 방식에는 영향을 주지 않습니다. raw diff 형식에서 전체 객체 이름을 얻으려면 `--no-abbrev`를 사용하세요.

`format:<format-string>`

:   `format:<format-string>` 형식을 사용하면 표시할 정보를 지정할 수 있습니다. printf 형식과 조금 비슷하게 동작하지만, 줄 바꿈을 `\n` 대신 `%n`으로 나타낸다는 뚜렷한 차이가 있습니다.

    예를 들어 *format:"The author of %h was %an, %ar%nThe title was &gt;&gt;%s&lt;&lt;%n"* 형식은 다음과 같은 내용을 보여 줍니다.

    ```text
    The author of fe6e0ee was Junio C Hamano, 23 hours ago
    The title was >>t4119: test autocomputing -p<n> for traditional diff input.<<
    ```

    자리 표시자는 다음과 같습니다.

    - 단일 리터럴 문자로 확장되는 자리 표시자:

        `%n`

        :   줄바꿈

        `%%`

        :   그대로의 `%`

        `%x00`

        :   `%x` 뒤에 16진수 두 자리가 오면 그 16진수 값을 가진 바이트로 바뀝니다(이 문서의 나머지 부분에서는 이를 "리터럴 형식 코드"라고 부릅니다).

    - 이후 자리 표시자의 형식에 영향을 주는 자리 표시자:

        `%Cred`

        :   색을 빨간색으로 전환

        `%Cgreen`

        :   색을 초록색으로 전환

        `%Cblue`

        :   색을 파란색으로 전환

        `%Creset`

        :   색 재설정

        `%C(<spec>)`

        :   [git-config(1)](git-config.md)의 "CONFIGURATION FILE" 절에 있는 Values에서 설명하는 색상 지정입니다. 기본적으로 색상은 로그 출력에 활성화되어 있을 때만 표시됩니다(`color.diff`, `color.ui`, `--color`에 따르며, 터미널로 출력하는 경우 앞의 두 변수의 `auto` 설정을 따릅니다). `%C`(`auto,<spec>`)는 기본값의 역사적인 동의어로 받아들여집니다(예: `%C`(`auto,red`)). `%C`(`always,<spec>`)를 지정하면 색상이 달리 활성화되어 있지 않더라도 색상을 표시합니다(다만 이 형식과 git이 색을 입힐 수 있는 다른 모든 것을 포함하여 전체 출력에 색상을 활성화하려면 그냥 `--color=always`를 사용하는 것을 고려하세요). `auto`만 사용하면(즉 `%C`(`auto`)) 색이 다시 전환될 때까지 다음 자리 표시자들에 자동 색상 지정을 켭니다.

        `%m`

        :   왼쪽(&lt;), 오른쪽(&gt;) 또는 경계(`-`) 표시

        `%w([<w>[,<i1>[,<i2>]]])`

        :   [git-shortlog(1)](git-shortlog.md)의 `-w` 옵션처럼 줄 바꿈 방식을 전환

        `%<(<n>[,(trunc|ltrunc|mtrunc)])`

        :   다음 자리 표시자가 최소 N열 너비를 차지하게 하고, 필요하면 오른쪽을 공백으로 채웁니다. 출력이 `<n>`열보다 길면 선택적으로 왼쪽(ltrunc) `..ft`, 가운데(mtrunc) `mi..le`, 끝(trunc) `rig..`을 (줄임표 `..`로) 잘라냅니다. 참고 1: 잘라내기는 `<n>` &gt;= 2일 때만 올바르게 동작합니다. 참고 2: `<n>`과 `<m>`(아래 참고) 값 주위의 공백은 선택 사항입니다. 참고 3: 이모지와 그 밖의 넓은 문자는 표시 열을 두 개 차지하므로 열 경계를 넘을 수 있습니다. 참고 4: 분해된 문자의 결합 기호는 채움 경계에서 잘못된 위치에 놓일 수 있습니다.

        `%<|(<m> )`

        :   다음 자리 표시자가 최소한 `<m>`번째 표시 열까지 차지하게 하고, 필요하면 오른쪽을 공백으로 채웁니다. 터미널 창의 오른쪽 가장자리에서 측정한 열 위치에는 음수 `<m>` 값을 사용하세요.

        `%>(<n>)`
        `%>|(<m>)`

        :   각각 `%`&lt;(`<n>`), `%`&lt;|(`<m>`)과 비슷하지만 왼쪽을 공백으로 채웁니다.

        `%>>(<n>)`
        `%>>|(<m>)`

        :   각각 `%`&gt;(`<n>`), `%`&gt;|(`<m>`)과 비슷하지만, 다음 자리 표시자가 주어진 것보다 많은 공간을 차지하고 그 왼쪽에 공백이 있으면 그 공백을 사용합니다.

        `%><(<n>)`
        `%><|(<m>)`

        :   각각 `%`&lt;(`<n>`), `%`&lt;|(`<m>`)과 비슷하지만 양쪽을 채웁니다(즉 텍스트가 가운데 정렬됩니다).

    - 커밋에서 추출한 정보로 확장되는 자리 표시자:

        `%H`

        :   커밋 해시

        `%h`

        :   축약된 커밋 해시

        `%T`

        :   트리 해시

        `%t`

        :   축약된 트리 해시

        `%P`

        :   부모 해시

        `%p`

        :   축약된 부모 해시

        `%an`

        :   작성자 이름

        `%aN`

        :   작성자 이름(.mailmap을 따름. [git-shortlog(1)](git-shortlog.md) 또는 [git-blame(1)](git-blame.md) 참고)

        `%ae`

        :   작성자 이메일

        `%aE`

        :   작성자 이메일(.mailmap을 따름. [git-shortlog(1)](git-shortlog.md) 또는 [git-blame(1)](git-blame.md) 참고)

        `%al`

        :   작성자 이메일의 로컬 부분(`@` 기호 앞부분)

        `%aL`

        :   .mailmap을 따르는 작성자 로컬 부분(`%al` 참고. [git-shortlog(1)](git-shortlog.md) 또는 [git-blame(1)](git-blame.md) 참고)

        `%ad`

        :   작성자 날짜(형식은 --date= 옵션을 따름)

        `%aD`

        :   작성자 날짜, RFC2822 방식

        `%ar`

        :   작성자 날짜, 상대 형식

        `%at`

        :   작성자 날짜, UNIX 타임스탬프

        `%ai`

        :   작성자 날짜, ISO 8601과 비슷한 형식

        `%aI`

        :   작성자 날짜, 엄격한 ISO 8601 형식

        `%as`

        :   작성자 날짜, 짧은 형식(`YYYY-MM-DD`)

        `%ah`

        :   작성자 날짜, 사람에게 친숙한 방식([git-rev-list(1)](git-rev-list.md)의 `--date=human` 옵션과 같음)

        `%cn`

        :   커미터 이름

        `%cN`

        :   커미터 이름(.mailmap을 따름. [git-shortlog(1)](git-shortlog.md) 또는 [git-blame(1)](git-blame.md) 참고)

        `%ce`

        :   커미터 이메일

        `%cE`

        :   커미터 이메일(.mailmap을 따름. [git-shortlog(1)](git-shortlog.md) 또는 [git-blame(1)](git-blame.md) 참고)

        `%cl`

        :   커미터 이메일의 로컬 부분(`@` 기호 앞부분)

        `%cL`

        :   .mailmap을 따르는 커미터 로컬 부분(`%cl` 참고. [git-shortlog(1)](git-shortlog.md) 또는 [git-blame(1)](git-blame.md) 참고)

        `%cd`

        :   커미터 날짜(형식은 --date= 옵션을 따름)

        `%cD`

        :   커미터 날짜, RFC2822 방식

        `%cr`

        :   커미터 날짜, 상대 형식

        `%ct`

        :   커미터 날짜, UNIX 타임스탬프

        `%ci`

        :   커미터 날짜, ISO 8601과 비슷한 형식

        `%cI`

        :   커미터 날짜, 엄격한 ISO 8601 형식

        `%cs`

        :   커미터 날짜, 짧은 형식(`YYYY-MM-DD`)

        `%ch`

        :   커미터 날짜, 사람에게 친숙한 방식([git-rev-list(1)](git-rev-list.md)의 `--date=human` 옵션과 같음)

        `%d`

        :   [git-log(1)](git-log.md)의 --decorate 옵션과 같은 참조 이름

        `%D`

        :   " (", ")"로 감싸지 않은 참조 이름

        `%(count)`

        :   패치 시리즈 안에서의 패치 번호. `format-patch`의 `--commit-list-format`에서만 사용

        `%(total)`

        :   패치 시리즈의 총 패치 수. `format-patch`의 `--commit-list-format`에서만 사용

        `%(decorate[:<option>,...])`

        :   사용자 지정 장식이 있는 참조 이름입니다. `decorate` 문자열 뒤에 콜론과 쉼표로 구분된 0개 이상의 옵션이 올 수 있습니다. 옵션 값에는 리터럴 형식 코드가 들어갈 수 있습니다. 쉼표(`%x2C`)와 닫는 괄호(`%x29`)는 옵션 구문에서 역할이 있으므로 반드시 리터럴 형식 코드를 사용해야 합니다.

            `prefix=<value>`

            :   참조 이름 목록 앞에 표시됩니다. 기본값은 " ("입니다.

            `suffix=<value>`

            :   참조 이름 목록 뒤에 표시됩니다. 기본값은 ")"입니다.

            `separator=<value>`

            :   참조 이름 사이에 표시됩니다. 기본값은 "`,` "입니다.

            `pointer=<value>`

            :   HEAD와 HEAD가 가리키는 브랜치(있는 경우) 사이에 표시됩니다. 기본값은 " → "입니다.

            `tag=<value>`

            :   태그 이름 앞에 표시됩니다. 기본값은 "`tag:` "입니다.

            예를 들어 감싸는 문자나 태그 표시 없이 공백을 구분자로 사용하는 장식을 만들려면 다음과 같이 합니다.

        ```text
            %(decorate:prefix=,suffix=,tag=,separator= )
        ```

        `%(describe[:<option>,...])`

        :   [git-describe(1)](git-describe.md)처럼 사람이 읽기 쉬운 이름이며, 설명할 수 없는 커밋이면 빈 문자열입니다. `describe` 문자열 뒤에 콜론과 쉼표로 구분된 0개 이상의 옵션이 올 수 있습니다. 동시에 태그가 추가되거나 제거되면 설명이 일관되지 않을 수 있습니다.

            `tags[=<bool-value>]`

            :   주석 태그만 고려하는 대신 경량 태그도 고려합니다.

            `abbrev=<number>`

            :   축약된 객체 이름에 기본 16진수 자릿수(기본값은 7이며 저장소의 객체 수에 따라 달라짐)를 사용하는 대신 `<number>`자리, 또는 고유한 객체 이름을 만드는 데 필요한 만큼의 자릿수를 사용합니다.

            `match=<pattern>`

            :   `refs/tags/` 접두사를 제외하고 주어진 `glob`(`7`) `<pattern>`과 일치하는 태그만 고려합니다.

            `exclude=<pattern>`

            :   `refs/tags/` 접두사를 제외하고 주어진 `glob`(`7`) `<pattern>`과 일치하는 태그는 고려하지 않습니다.

        `%S`

        :   커밋에 도달하는 데 사용된, 명령줄에 지정한 참조 이름(`git log --source`와 같음). `git log`에서만 동작

        `%e`

        :   인코딩

        `%s`

        :   제목

        `%f`

        :   파일 이름에 적합하게 정리한 제목 줄

        `%b`

        :   본문

        `%B`

        :   원시 본문(줄을 나누지 않은 제목과 본문)

        `%N`

        :   커밋 노트

        `%GG`

        :   서명된 커밋에 대한 GPG의 원시 검증 메시지

        `%G?`

        :   좋은(유효한) 서명이면 "G", 잘못된 서명이면 "B", 유효성을 알 수 없는 좋은 서명이면 "U", 만료된 좋은 서명이면 "X", 만료된 키로 만든 좋은 서명이면 "Y", 폐기된 키로 만든 좋은 서명이면 "R", 서명을 확인할 수 없으면(예: 키 없음) "E", 서명이 없으면 "N"을 표시

        `%GS`

        :   서명된 커밋의 서명자 이름 표시

        `%GK`

        :   서명된 커밋에 서명하는 데 사용한 키 표시

        `%GF`

        :   서명된 커밋에 서명하는 데 사용한 키의 지문 표시

        `%GP`

        :   서명된 커밋에 서명하는 데 사용한 하위 키가 속한 기본 키의 지문 표시

        `%GT`

        :   서명된 커밋에 서명하는 데 사용한 키의 신뢰 수준 표시

        `%gD`

        :   reflog 선택자. 예: `refs/stash@{1}` 또는 `refs/stash@`{2 `minutes ago`}. 형식은 `-g` 옵션에서 설명하는 규칙을 따릅니다. `@` 앞부분은 명령줄에 지정한 그대로의 참조 이름입니다(따라서 `git log -g refs/heads/master`는 `refs/heads/master@{0}`을 만들어 냅니다).

        `%gd`

        :   축약된 reflog 선택자. `%gD`와 같지만 사람이 읽기 쉽도록 참조 이름 부분을 축약합니다(따라서 `refs/heads/master`는 그냥 `master`가 됩니다).

        `%gn`

        :   reflog 신원 이름

        `%gN`

        :   reflog 신원 이름(.mailmap을 따름. [git-shortlog(1)](git-shortlog.md) 또는 [git-blame(1)](git-blame.md) 참고)

        `%ge`

        :   reflog 신원 이메일

        `%gE`

        :   reflog 신원 이메일(.mailmap을 따름. [git-shortlog(1)](git-shortlog.md) 또는 [git-blame(1)](git-blame.md) 참고)

        `%gs`

        :   reflog 제목

        `%(trailers[:<option>,...])`

        :   [git-interpret-trailers(1)](git-interpret-trailers.md)이 해석하는 대로 본문의 트레일러를 표시합니다. `trailers` 문자열 뒤에 콜론과 쉼표로 구분된 0개 이상의 옵션이 올 수 있습니다. 같은 옵션을 여러 번 제공하면 마지막 것이 적용됩니다.

            `key=<key>`

            :   지정한 &lt;key&gt;를 가진 트레일러만 표시합니다. 일치 여부는 대소문자를 구분하지 않고 판단하며 끝의 콜론은 선택 사항입니다. 옵션을 여러 번 지정하면 키 중 하나라도 일치하는 트레일러 줄을 표시합니다. 이 옵션은 `only` 옵션을 자동으로 활성화하므로 트레일러 블록에서 트레일러가 아닌 줄은 숨겨집니다. 이를 원하지 않으면 `only=false`로 비활성화할 수 있습니다. 예를 들어 `%`(`trailers:key=Reviewed-by`)는 키가 `Reviewed-by`인 트레일러 줄을 표시합니다.

            `only[=<bool>]`

            :   트레일러 블록에서 트레일러가 아닌 줄을 포함할지 선택합니다.

            `separator=<sep>`

            :   트레일러 줄 사이에 삽입할 구분자를 지정합니다. 기본값은 줄 바꿈(line feed) 문자입니다. 문자열 &lt;sep&gt;에는 위에서 설명한 리터럴 형식 코드가 들어갈 수 있습니다. 쉼표를 구분자로 사용하려면 `%x2C`를 사용해야 합니다. 그러지 않으면 다음 옵션으로 구문 분석되기 때문입니다. 예를 들어 `%`(`trailers:key=Ticket,separator=%x2C` )는 키가 `Ticket`인 모든 트레일러 줄을 쉼표와 공백으로 구분하여 표시합니다.

            `unfold[=<bool>]`

            :   interpret-trailers의 `--unfold` 옵션을 지정한 것처럼 동작하게 합니다. 예를 들어 `%`(`trailers:only,unfold=true`)는 모든 트레일러 줄을 펼쳐서 표시합니다.

            `keyonly[=<bool>]`

            :   트레일러의 키 부분만 표시합니다.

            `valueonly[=<bool>]`

            :   트레일러의 값 부분만 표시합니다.

            `key_value_separator=<sep>`

            :   각 트레일러의 키와 값 사이에 삽입할 구분자를 지정합니다. 기본값은 ": "입니다. 그 밖에는 위의 `separator=<sep>`와 의미가 같습니다.

        !!! note "Note"

            일부 자리 표시자는 리비전 탐색 엔진에 지정한 다른 옵션에 따라 달라질 수 있습니다. 예를 들어 `%g*` reflog 옵션은 reflog 항목을 탐색하는 경우(예: `git log -g`)가 아니면 빈 문자열을 넣습니다. `%d`와 `%D` 자리 표시자는 명령줄에서 `--decorate`를 지정하지 않았다면 "short" 장식 형식을 사용합니다.

        불리언 옵션은 선택적 값 [`=<bool-value>`]를 받습니다. `yes`와 `off`처럼 `--type=bool` [git-config(1)](git-config.md)이 받는 값은 모두 허용됩니다. `=<value>` 없이 불리언 옵션을 지정하는 것은 `=true`와 함께 지정하는 것과 같습니다.

        자리 표시자의 `%` 뒤에 `+`(더하기 기호)를 추가하면, 자리 표시자가 비어 있지 않은 문자열로 확장될 때에만 확장 결과 바로 앞에 줄 바꿈을 삽입합니다.

        자리 표시자의 `%` 뒤에 `-`(빼기 기호)를 추가하면, 자리 표시자가 빈 문자열로 확장될 때에만 확장 결과 바로 앞에 있는 연속된 줄 바꿈을 모두 삭제합니다.

        자리 표시자의 `%` 뒤에 ' '(공백)을 추가하면, 자리 표시자가 비어 있지 않은 문자열로 확장될 때에만 확장 결과 바로 앞에 공백을 삽입합니다.

`tformat:`

:   `tformat:` 형식은 "구분자" 의미론 대신 "종결자" 의미론을 제공한다는 점을 제외하면 `format:`과 똑같이 동작합니다. 다시 말해 항목 사이에 구분자를 두는 대신 각 커밋 뒤에 메시지 종결 문자(보통 줄바꿈)를 붙입니다. 즉 한 줄 형식의 마지막 항목도 "oneline" 형식과 마찬가지로 줄바꿈으로 제대로 종료됩니다. 예를 들면 다음과 같습니다.

    ```text
    $ git log -2 --pretty=format:%h 4da45bef \
      | perl -pe '$_ .= " -- NO NEWLINE\n" unless /\n/'
    4da45be
    7134973 -- NO NEWLINE

    $ git log -2 --pretty=tformat:%h 4da45bef \
      | perl -pe '$_ .= " -- NO NEWLINE\n" unless /\n/'
    4da45be
    7134973
    ```

    또한 `%`가 들어 있는 인식되지 않는 문자열은 모두 앞에 `tformat:`이 있는 것처럼 해석됩니다. 예를 들어 다음 둘은 동등합니다.

    ```text
    $ git log -2 --pretty=tformat:%h 4da45bef
    $ git log -2 --pretty=%h 4da45bef
    ```

## DIFF 형식 지정

아래 옵션을 사용하여 `git show`가 diff 출력을 생성하는 방식을 변경할 수 있습니다.

`-p`
`-u`
`--patch`

:   패치를 생성합니다([-p로 패치 텍스트 생성하기](#generate_patch_text_with_p) 참고).

`-s`
`--no-patch`

:   diff 처리부의 모든 출력을 표시하지 않습니다. 기본적으로 패치를 표시하는 `git show` 같은 명령의 출력을 없애거나, 별칭에서 명령줄 앞쪽에 있는 `--patch`, `--stat` 같은 옵션의 효과를 취소하는 데 유용합니다.

`-m`

:   병합 커밋의 diff를 기본 형식으로 표시합니다. `--diff-merges=on`과 비슷하지만, `-m`은 `-p`도 함께 지정하지 않으면 아무것도 출력하지 않습니다.

`-c`

:   병합 커밋에 대해 결합된(combined) diff 출력을 생성합니다. `--diff-merges=combined -p`의 단축 옵션입니다.

`--cc`

:   병합 커밋에 대해 압축된 결합(dense combined) diff 출력을 생성합니다. `--diff-merges=dense-combined -p`의 단축 옵션입니다.

`--dd`

:   병합 커밋과 일반 커밋 모두에 대해 첫 번째 부모를 기준으로 diff를 생성합니다. `--diff-merges=first-parent -p`의 단축 옵션입니다.

`--remerge-diff`

:   병합 커밋에 대해 remerge-diff 출력을 생성합니다. `--diff-merges=remerge -p`의 단축 옵션입니다.

`--no-diff-merges`

:   `--diff-merges=off`의 동의어입니다.

`--diff-merges=<format>`

:   병합 커밋에 사용할 diff 형식을 지정합니다. 기본값은 \`dense-combined\`이며, `--first-parent`를 사용 중이면 `first-parent`가 기본값입니다.

    다음 형식을 지원합니다.

    `off`
    `none`

    :   병합 커밋의 diff 출력을 비활성화합니다. 암묵적으로 적용된 값을 재정의할 때 유용합니다.

    `on`
    `m`

    :   병합 커밋의 diff 출력을 기본 형식으로 표시합니다. 기본 형식은 `log.diffMerges` 구성 변수로 변경할 수 있으며, 이 변수의 기본값은 `separate`입니다.

    `first-parent`
    `1`

    :   첫 번째 부모를 기준으로 전체 diff를 표시합니다. 이는 `--patch`가 병합이 아닌 커밋에 대해 생성하는 것과 같은 형식입니다.

    `separate`

    :   각 부모를 기준으로 전체 diff를 표시합니다. 부모마다 별도의 로그 항목과 diff가 생성됩니다.

    `combined`
    `c`

    :   부모와 결과 사이의 쌍별 diff를 하나씩 표시하는 대신, 각 부모와 병합 결과의 차이를 동시에 표시합니다. 또한 모든 부모에서 수정된 파일만 나열합니다.

    `dense-combined`
    `cc`

    :   부모들에 있는 내용이 두 가지 변형뿐이고 병합 결과가 그중 하나를 수정 없이 선택한, 관심을 둘 필요가 없는 헝크를 생략하여 `--diff-merges=combined`가 생성한 출력을 더 압축합니다.

    `remerge`
    `r`

    :   부모가 둘인 병합 커밋을 다시 병합하여 임시 트리 객체를 만듭니다. 이 트리에는 충돌 표시 등이 있는 파일이 포함될 수 있습니다. 그런 다음 그 임시 트리와 실제 병합 커밋 사이의 diff를 표시합니다.

    이 옵션을 사용할 때의 출력은 변경될 수 있으며, 다른 옵션과의 상호작용도 (명시적으로 문서화되지 않은 한) 변경될 수 있습니다.

`--combined-all-paths`

:   결합된 diff(병합 커밋에 사용)에서 모든 부모의 파일 이름을 나열하도록 합니다. 따라서 `--diff-merges=[dense-]combined`를 사용할 때만 효과가 있으며, 파일 이름 변경이 감지되는 경우(즉, 이름 변경 감지나 복사 감지를 요청한 경우)에만 유용할 가능성이 높습니다.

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

:   각 커밋에 대해 raw diff 형식으로 변경 사항 요약을 표시합니다. [git-diff(1)](git-diff.md)의 "RAW 출력 형식" 절을 참고하세요. 이는 로그 자체를 raw 형식으로 표시하는 것과는 다르며, 그렇게 하려면 `--format=raw`를 사용합니다.

`--patch-with-raw`

:   `-p --raw`와 같습니다.

`-t`

:   diff 출력에 트리 객체를 표시합니다.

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

:   커밋을 줄바꿈 대신 *NUL*로 구분합니다.

    또한 `--raw`나 `--numstat`을 지정한 경우 경로 이름을 변형하지 않고 *NUL*을 출력 필드 종결자로 사용합니다.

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

:   diff를 생성하는 경우 각 커밋의 이름 변경을 감지하고 보고합니다. 이력을 순회하면서 이름 변경을 넘어 파일을 추적하려면 `--follow`를 참고하세요. `<n>`을 지정하면 유사도 지수(즉, 파일 크기 대비 추가/삭제된 양)의 임계값이 됩니다. 예를 들어 `-M90%`는 파일의 90% 이상이 변경되지 않은 경우 Git이 삭제/추가 쌍을 이름 변경으로 간주해야 한다는 뜻입니다. `%` 기호가 없으면 숫자는 앞에 소수점이 있는 소수로 읽습니다. 즉, `-M5`는 0.5가 되므로 `-M50%`와 같습니다. 마찬가지로 `-M05`는 `-M5%`와 같습니다. 정확히 일치하는 이름 변경만 감지하려면 `-M100%`를 사용합니다. 기본 유사도 지수는 50%입니다.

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

[git-diff(1)](git-diff.md), [git-log(1)](git-log.md), [git-show(1)](#), [git-diff-index(1)](git-diff-index.md), [git-diff-tree(1)](git-diff-tree.md), [git-diff-files(1)](git-diff-files.md)를 `-p` 옵션으로 실행하면 패치 텍스트를 생성합니다. 패치 텍스트의 생성은 `GIT_EXTERNAL_DIFF`와 `GIT_DIFF_OPTS` 환경 변수([git(1)](git.md) 참고), 그리고 `diff` 어트리뷰트([gitattributes(5)](gitattributes.md) 참고)로 사용자 지정할 수 있습니다.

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

diff를 생성하는 모든 명령은 병합을 표시할 때 `-c` 또는 `--cc` 옵션을 받아 *결합된 diff*를 생성할 수 있습니다. 이는 [git-diff(1)](git-diff.md)나 [git-show(1)](#)로 병합을 표시할 때의 기본 형식입니다. 이 명령들에 적절한 `--diff-merges` 옵션을 지정하여 특정 형식의 diff를 강제로 생성할 수도 있다는 점에 유의하세요.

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

## 예제

`git show v1.0.0`

:   태그 `v1.0.0`과 함께 태그가 가리키는 객체를 표시합니다.

`git show v1.0.0^{tree}`

:   태그 `v1.0.0`이 가리키는 트리를 표시합니다.

`git show -s --format=%s v1.0.0^{commit}`

:   태그 `v1.0.0`이 가리키는 커밋의 제목을 표시합니다.

`git show next~10:Documentation/README`

:   파일 `Documentation/README`의 내용을 브랜치 `next`의 마지막에서 10번째 커밋 시점 그대로 표시합니다.

`git show master:Makefile master:t/Makefile`

:   브랜치 `master`의 헤드에 있는 해당 Makefile들의 내용을 이어 붙입니다.

## 논의

Git은 어느 정도까지는 문자 인코딩에 구애받지 않습니다.

- 블롭 객체의 내용은 해석되지 않는 바이트 시퀀스입니다. 핵심(core) 수준에서는 인코딩 변환이 없습니다.
- 경로 이름은 UTF-8 정규화 형식 C로 인코딩됩니다. 이는 트리 객체, 인덱스 파일, 참조 이름뿐 아니라 명령줄 인수, 환경 변수, 구성 파일(`.git/config`([git-config(1)](git-config.md) 참고), [gitignore(5)](gitignore.md), [gitattributes(5)](gitattributes.md), [gitmodules(5)](gitmodules.md))에 있는 경로 이름에도 적용됩니다.

    핵심 수준에서 Git은 경로 이름을 단순히 NUL이 아닌 바이트의 시퀀스로 취급하며, (Mac과 Windows를 제외하고) 경로 이름 인코딩 변환이 없다는 점에 유의하세요. 따라서 레거시 확장 ASCII 인코딩을 사용하는 플랫폼과 파일 시스템에서도 비ASCII 경로 이름은 대부분 동작합니다. 그러나 그러한 시스템에서 만든 저장소는 UTF-8 기반 시스템(예: Linux, Mac, Windows)에서 제대로 동작하지 않으며 그 반대도 마찬가지입니다. 또한 많은 Git 기반 도구는 경로 이름이 UTF-8이라고 단순히 가정하므로 다른 인코딩을 올바르게 표시하지 못합니다.

- 커밋 로그 메시지는 보통 UTF-8로 인코딩되지만 다른 확장 ASCII 인코딩도 지원됩니다. 여기에는 ISO-8859-x, CP125x 등 많은 인코딩이 포함되지만, UTF-16/32, EBCDIC, CJK 멀티바이트 인코딩(GBK, Shift-JIS, Big5, EUC-x, CP9xx 등)은 포함되지 *않습니다*.

커밋 로그 메시지를 UTF-8로 인코딩하는 것을 권장하지만, 핵심과 Git 사용자용 명령은 모두 프로젝트에 UTF-8을 강제하지 않도록 설계되었습니다. 특정 프로젝트의 모든 참여자가 레거시 인코딩을 사용하는 것이 더 편리하다고 생각한다면 Git은 이를 금지하지 않습니다. 하지만 염두에 두어야 할 몇 가지 사항이 있습니다.

1. `git commit`과 `git commit-tree`는 주어진 커밋 로그 메시지가 유효한 UTF-8 문자열로 보이지 않으면, 프로젝트에서 레거시 인코딩을 사용한다고 명시적으로 지정하지 않은 한 경고를 표시합니다. 이를 지정하는 방법은 다음과 같이 `.git/config` 파일에 `i18n.commitEncoding`을 두는 것입니다.

    ```text
    [i18n]
            commitEncoding = ISO-8859-1
    ```

    위 설정으로 만든 커밋 객체는 `i18n.commitEncoding`의 값을 `encoding` 헤더에 기록합니다. 이는 나중에 그 커밋을 보는 다른 사람들을 돕기 위한 것입니다. 이 헤더가 없으면 커밋 로그 메시지가 UTF-8로 인코딩되었음을 암시합니다.

2. `git log`, `git show`, `git blame` 등은 커밋 객체의 `encoding` 헤더를 살펴보고, 달리 지정하지 않으면 로그 메시지를 UTF-8로 다시 인코딩하려고 시도합니다. 다음과 같이 `.git/config` 파일의 `i18n.logOutputEncoding`으로 원하는 출력 인코딩을 지정할 수 있습니다.

    ```text
    [i18n]
            logOutputEncoding = ISO-8859-1
    ```

    이 구성 변수가 없으면 `i18n.commitEncoding`의 값을 대신 사용합니다.

커밋을 만들 때 커밋 객체 수준에서 UTF-8을 강제하기 위해 커밋 로그 메시지를 다시 인코딩하지 않기로 의도적으로 선택했다는 점에 유의하세요. UTF-8로 다시 인코딩하는 것이 반드시 되돌릴 수 있는 작업은 아니기 때문입니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
