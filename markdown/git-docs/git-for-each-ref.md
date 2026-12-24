<!-- 원문: https://git-scm.com/docs/git-for-each-ref | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-for-each-ref(1)

## 이름

git-for-each-ref - 각 참조에 대한 정보 출력하기

## 개요

```text
git for-each-ref [--count=<count>] [--shell|--perl|--python|--tcl]
		   [(--sort=<key>)…] [--format=<format>]
		   [--include-root-refs] [--points-at=<object>]
		   [--merged[=<object>]] [--no-merged[=<object>]]
		   [--contains[=<object>]] [--no-contains[=<object>]]
		   [(--exclude=<pattern>)…] [--start-after=<marker>]
		   [ --stdin | (<pattern>...)]
```

## 설명

`<pattern>`과 일치하는 모든 참조를 순회하며, 주어진 `<key>` 집합에 따라 정렬한 다음 주어진 `<format>`에 따라 표시합니다. `<count>`가 주어지면 그만큼의 참조를 표시한 후 멈춥니다. `<format>`에서 보간된 값은 지정한 호스트 언어의 문자열 리터럴로 선택적으로 따옴표 처리할 수 있어, 해당 언어에서 직접 평가할 수 있습니다.

## 옵션

`<pattern>...`

:   하나 이상의 `<pattern>` 매개변수가 주어지면 적어도 하나의 패턴과 일치하는 참조만 표시합니다. 일치는 `fnmatch`(3)를 사용하거나 문자 그대로 이루어지며, 후자의 경우 완전히 일치하거나 처음부터 슬래시까지 일치해야 합니다.

`--stdin`

:   패턴 목록을 인수 목록 대신 표준 입력에서 읽습니다.

`--count=<count>`

:   `<count>`개의 참조를 표시한 후 멈춥니다.

`--sort=<key>`

:   필드 이름 `<key>`를 기준으로 정렬합니다. 값의 내림차순으로 정렬하려면 앞에 `-`를 붙입니다. 지정하지 않으면 `refname`이 사용됩니다. `--sort=<key>` 옵션은 여러 번 사용할 수 있으며, 이 경우 마지막 키가 기본 키가 됩니다.

`--format[=<format>]`

:   표시되는 참조와 그것이 가리키는 객체에서 `%`(`fieldname`)을 보간하는 문자열입니다. 또한 문자열 리터럴 `%%`는 `%`로 렌더링되고, `xx`가 16진수 숫자인 `%xx`는 16진수 코드가 `xx`인 문자로 렌더링됩니다. 예를 들어 `%00`은 `\0`(*NUL*)으로, `%09`는 `\t`(*TAB*)로, `%0a`는 `\n`(*LF*)으로 보간됩니다.

지정하지 않으면 `<format>`의 기본값은 `%`(`objectname`) `SPC %`(`objecttype`) `TAB %`(`refname`)입니다.

`--color[=<when>]`

:   `--format` 옵션에 지정된 색상을 따릅니다. `<when>` 필드는 `always`, `never`, `auto` 중 하나여야 합니다(`<when>`이 없으면 `always`가 주어진 것처럼 동작합니다).

`--shell`
`--perl`
`--python`
`--tcl`

:   주어지면 `%`(`fieldname`) 자리 표시자를 대체하는 문자열이 지정한 호스트 언어에 적합한 문자열 리터럴로 따옴표 처리됩니다. 이는 직접 "eval"할 수 있는 작은 스크립트를 생성하기 위한 것입니다.

`--points-at=<object>`

:   주어진 객체를 가리키는 참조만 나열합니다.

`--merged[=<object>]`

:   브랜치 끝이 지정한 커밋(지정하지 않으면 `HEAD`)에서 도달 가능한 참조만 나열합니다.

`--no-merged[=<object>]`

:   브랜치 끝이 `<object>`(지정하지 않으면 `HEAD`)에서 도달 가능하지 않은 참조만 나열합니다.

`--contains[=<object>]`

:   `<object>`(지정하지 않으면 `HEAD`)를 포함하는 참조만 나열합니다.

`--no-contains[=<object>]`

:   `<object>`(지정하지 않으면 `HEAD`)를 포함하지 않는 참조만 나열합니다.

`--ignore-case`

:   참조의 정렬과 필터링에서 대소문자를 구분하지 않습니다.

`--omit-empty`

:   형식이 빈 문자열로 확장되는 경우, 형식이 적용된 참조 뒤에 줄바꿈을 출력하지 않습니다.

`--exclude=<excluded-pattern>`

:   하나 이상의 `--exclude` 옵션이 주어지면 어떤 `<excluded-pattern>` 매개변수와도 일치하지 않는 참조만 표시합니다. 일치 여부는 위의 `<pattern>`과 같은 규칙으로 판단합니다.

`--include-root-refs`

:   `HEAD`나 `ORIG_HEAD` 같은 루트 참조도 나열합니다.

`--start-after=<marker>`

:   지정한 마커까지(마커 포함)의 참조를 건너뛰어 출력을 페이지로 나눌 수 있게 합니다. 페이지를 나눌 때는 호출 사이에 참조가 삭제, 수정 또는 추가될 수 있다는 점에 유의해야 합니다. 출력에는 사전순으로 마커 뒤에 오는 참조만 나타납니다. 출력은 알파벳순으로 마커 뒤에 올 첫 번째 참조부터 시작됩니다. `--sort=<key>` 또는 `--stdin` 옵션이나 참조를 제한하는 `<pattern>` 인수와 함께 사용할 수 없습니다.

## 필드 이름

참조된 객체의 구조화된 필드에 있는 다양한 값을 사용하여 결과 출력에 보간하거나 정렬 키로 사용할 수 있습니다.

모든 객체에 다음 이름을 사용할 수 있습니다.

`refname`

:   참조의 이름(`$GIT_DIR/` 뒤의 부분)입니다. 모호하지 않은 짧은 참조 이름을 얻으려면 `:short`를 덧붙입니다. `core.warnAmbiguousRefs` 옵션은 엄격한 축약 모드를 선택하는 데 사용됩니다. `lstrip=<n>`(`rstrip=<n>`)을 덧붙이면 참조 이름의 앞(뒤)에서 슬래시로 구분된 경로 구성 요소 `<n>`개를 제거합니다(예: `%`(`refname:lstrip=2`)는 `refs/tags/foo`를 `foo`로 바꾸고, `%`(`refname:rstrip=2`)는 `refs/tags/foo`를 `refs`로 바꿉니다). `<n>`이 음수이면 경로 구성 요소가 `-<n>`개 남도록 지정한 쪽 끝에서 필요한 만큼 제거합니다(예: `%`(`refname:lstrip=-2`)는 `refs/tags/foo`를 `tags/foo`로 바꾸고, `%`(`refname:rstrip=-1`)은 `refs/tags/foo`를 `refs`로 바꿉니다). 참조에 구성 요소가 충분하지 않으면, 양수 `<n>`으로 제거하는 경우 결과가 빈 문자열이 되고 음수 `<N>`으로 제거하는 경우 전체 참조 이름이 됩니다. 어느 쪽도 오류가 아닙니다.

    `strip`은 `lstrip`의 동의어로 사용할 수 있습니다.

`objecttype`

:   객체의 유형(`blob`, `tree`, `commit`, `tag`)입니다.

`objectsize`

:   객체의 크기입니다(*git cat-file -s*가 보고하는 것과 같습니다). 객체가 디스크에서 차지하는 크기를 바이트 단위로 얻으려면 `:disk`를 덧붙입니다. 아래 [*주의 사항*](#CAVEATS) 절에 있는 디스크상 크기에 관한 참고 사항을 확인하세요.

`objectname`

:   객체 이름(SHA-1이라고도 함)입니다. 모호하지 않은 축약 객체 이름을 얻으려면 `:short`를 덧붙입니다. 원하는 길이의 축약 객체 이름을 얻으려면 `:short=<length>`를 덧붙이며, 최소 길이는 `MINIMUM_ABBREV`입니다. 고유한 객체 이름을 보장하기 위해 이 길이를 초과할 수 있습니다.

`deltabase`

:   객체가 델타로 저장된 경우, 주어진 객체의 델타 베이스의 객체 이름으로 확장됩니다. 그렇지 않으면 null 객체 이름(모두 0)으로 확장됩니다.

`upstream`

:   표시되는 참조의 “업스트림”으로 간주될 수 있는 로컬 참조의 이름입니다. 위의 `refname`과 같은 방식으로 `:short`, `:lstrip`, `:rstrip`을 따릅니다. 추가로 "[ahead N, behind M]"을 표시하는 `:track`과, 간결한 버전인 "&gt;"(앞섬), "&lt;"(뒤처짐), "&lt;&gt;"(앞서면서 뒤처짐), "="(동기화됨)를 표시하는 `:trackshort`도 따릅니다. `:track`은 알 수 없는 업스트림 참조를 만나면 "[gone]"도 출력합니다. 대괄호 없이 추적 정보를 표시하려면 `:track,nobracket`을 덧붙입니다(즉, "ahead N, behind M").

    모든 원격 추적 브랜치 `%`(`upstream`)에 대해 `%`(`upstream:remotename`)과 `%`(`upstream:remoteref`)는 각각 원격 저장소의 이름과 추적되는 원격 참조의 이름을 가리킵니다. 다시 말해, refspec `%`(`upstream:remoteref`)`:%`(`upstream`)을 사용하여 `%`(`upstream:remotename`)에서 페치하면 원격 추적 브랜치를 명시적이고 개별적으로 업데이트할 수 있습니다.

    참조에 연결된 추적 정보가 없으면 아무 효과가 없습니다. `nobracket`을 제외한 모든 옵션은 상호 배타적이지만, 함께 사용하면 마지막 옵션이 선택됩니다.

`push`

:   표시되는 참조의 `@{push}` 위치를 나타내는 로컬 참조의 이름입니다. `upstream`과 마찬가지로 `:short`, `:lstrip`, `:rstrip`, `:track`, `:trackshort`, `:remotename`, `:remoteref` 옵션을 따릅니다. 구성된 `@{push}` 참조가 없으면 빈 문자열을 생성합니다.

`HEAD`

:   `HEAD`가 현재 참조(체크아웃된 브랜치)와 일치하면 `*`, 그렇지 않으면 ' '입니다.

`color`

:   출력 색상을 변경합니다. 뒤에 `:<colorname>`이 오며, 색상 이름은 [git-config(1)](git-config.md)의 "구성 파일" 절에 있는 값 항목에 설명되어 있습니다. 예: `%`(`color:bold red`)

`align`

:   `%`(`align:...`)과 `%`(`end`) 사이의 내용을 왼쪽, 가운데 또는 오른쪽으로 정렬합니다. "`align:`" 뒤에는 `width=<width>`와 `position=<position>`이 쉼표로 구분되어 순서에 관계없이 옵니다. `<position>`은 `left`, `right`, `middle` 중 하나이고 기본값은 `left`이며, `<width>`는 정렬된 내용의 전체 길이입니다. 간결하게 "width="와 "position=" 접두사를 생략하고 `<width>`와 `<position>`만 사용할 수도 있습니다. 예를 들어 `%`(`align:<width>,<position>`)과 같습니다. 내용의 길이가 너비보다 길면 정렬이 수행되지 않습니다. `--quote`와 함께 사용하면 `%`(`align:...`)과 `%`(`end`) 사이의 모든 것이 따옴표 처리되지만, 중첩된 경우에는 최상위 수준에서만 따옴표 처리를 수행합니다.

`if`

:   `%`(`if`)`...%`(`then`)`...%`(`end`) 또는 `%`(`if`)`...%`(`then`)`...%`(`else`)`...%`(`end`) 형태로 사용됩니다. `%`(`if`) 뒤에 값이 있는 원자(atom)나 문자열 리터럴이 있으면 `%`(`then`) 뒤의 모든 것이 출력되고, 그렇지 않고 `%`(`else`) 원자가 사용되었으면 %(else) 뒤의 모든 것이 출력됩니다. `%`(`then`) 앞의 문자열을 평가할 때 공백은 무시합니다. 이는 "`*`" 또는 " "를 출력하는 `%`(`HEAD`) 원자를 사용하면서 *if* 조건을 `HEAD` 참조에만 적용하고자 할 때 유용합니다. `%`(`if:...`) 원자와 `%`(`then`) 원자 사이의 값을 주어진 문자열과 비교하려면 "`:equals=<string>`"이나 "`:notequals=<string>`"을 덧붙입니다.

`symref`

:   주어진 심볼릭 참조가 가리키는 참조입니다. 심볼릭 참조가 아니면 아무것도 출력되지 않습니다. 위의 `refname`과 같은 방식으로 `:short`, `:lstrip`, `:rstrip` 옵션을 따릅니다.

`signature`

:   커밋의 GPG 서명입니다.

`signature:grade`

:   다음을 표시합니다.

    `G`

    :   올바른(유효한) 서명

    `B`

    :   잘못된 서명

    `U`

    :   유효성을 알 수 없는 올바른 서명

    `X`

    :   만료된 올바른 서명

    `Y`

    :   만료된 키로 만든 올바른 서명

    `R`

    :   폐기된 키로 만든 올바른 서명

    `E`

    :   서명을 확인할 수 없는 경우(예: 키 누락)

    `N`

    :   서명 없음

`signature:signer`

:   커밋의 GPG 서명의 서명자입니다.

`signature:key`

:   커밋의 GPG 서명의 키입니다.

`signature:fingerprint`

:   커밋의 GPG 서명의 지문입니다.

`signature:primarykeyfingerprint`

:   커밋의 GPG 서명의 기본 키 지문입니다.

`signature:trustlevel`

:   커밋의 GPG 서명의 신뢰 수준입니다. 가능한 출력은 `ultimate`, `fully`, `marginal`, `never`, `undefined`입니다.

`worktreepath`

:   참조가 연결된 워크트리에 체크아웃되어 있는 경우, 그 참조가 체크아웃된 워크트리의 절대 경로입니다. 그렇지 않으면 빈 문자열입니다.

`ahead-behind:<commit-ish>`

:   공백으로 구분된 두 정수로, 출력 참조를 형식에 지정된 `<committish>`와 비교할 때 각각 앞선 커밋 수와 뒤처진 커밋 수를 나타냅니다.

`is-base:<commit-ish>`

:   최대 한 행에 (`<commit-ish>`)가 나타나, `<commit-ish>`를 만들어 낸 브랜치의 시작점으로 사용되었을 가능성이 가장 높은 참조를 나타냅니다. 이 선택은 휴리스틱을 사용합니다. 즉, `<commit-ish>`의 첫 번째 부모 이력에는 있고 참조의 첫 번째 부모 이력에는 없는 커밋의 수를 최소화하는 참조를 선택합니다.

    예를 들어 여러 참조의 첫 번째 부모 이력을 나타낸 다음 그림을 생각해 봅시다.

    ```text
    *--*--*--*--*--* refs/heads/A
    \
     \
      *--*--*--* refs/heads/B
       \     \
        \     \
         *     * refs/heads/C
          \
           \
            *--* refs/heads/D
    ```

    여기에서 `A`, `B`, `C`가 필터링된 참조이고 형식 문자열이 `%`(`refname`)`:%`(`is-base:D`)이면 출력은 다음과 같습니다.

    ```text
    refs/heads/A:
    refs/heads/B:(D)
    refs/heads/C:
    ```

    이는 `D`의 첫 번째 부모 이력이 필터링된 참조의 첫 번째 부모 이력과 가장 먼저 만나는 지점이 `B`와 `C`의 공통 첫 번째 부모 조상이고, 동점인 경우 정렬된 순서에서 가장 앞선 참조로 결정되기 때문입니다.

    `<commit-ish>`의 첫 번째 부모 이력이 필터링된 참조의 첫 번째 부모 이력과 교차하지 않으면 이 토큰은 나타나지 않습니다.

`describe[:<option>,...]`

:   [git-describe(1)](git-describe.md)와 같은 사람이 읽을 수 있는 이름입니다. 설명할 수 없는 커밋의 경우 빈 문자열입니다. `describe` 문자열 뒤에는 콜론과 쉼표로 구분된 하나 이상의 옵션이 올 수 있습니다.

    `tags=<bool-value>`

    :   주석 태그만 고려하는 대신 경량 태그도 고려합니다. 자세한 내용은 [git-describe(1)](git-describe.md)의 해당 옵션을 참고하세요.

    `abbrev=<number>`

    :   최소 `<number>`자리의 16진수 숫자를 사용합니다. 자세한 내용은 [git-describe(1)](git-describe.md)의 해당 옵션을 참고하세요.

    `match=<pattern>`

    :   `refs/tags/` 접두사를 제외하고 `glob`(7) `<pattern>`과 일치하는 태그만 고려합니다. 자세한 내용은 [git-describe(1)](git-describe.md)의 해당 옵션을 참고하세요.

    `exclude=<pattern>`

    :   `refs/tags/` 접두사를 제외하고 `glob`(7) `<pattern>`과 일치하는 태그를 고려하지 않습니다. 자세한 내용은 [git-describe(1)](git-describe.md)의 해당 옵션을 참고하세요.

위의 항목에 더해, 커밋 객체와 태그 객체의 경우 헤더 필드 이름(`tree`, `parent`, `object`, `type`, `tag`)을 사용하여 헤더 필드의 값을 지정할 수 있습니다. `tree` 필드와 `parent` 필드는 `objectname`과 마찬가지로 수정자 `:short` 및 `:short=<length>`와 함께 사용할 수도 있습니다.

커밋 객체와 태그 객체의 경우 특수 필드 `creatordate`와 `creator`는 객체 유형에 따라 `committer` 또는 `tagger` 필드의 적절한 날짜 또는 이름-이메일-날짜 튜플에 해당합니다. 이들은 주석 태그와 경량 태그가 섞여 있는 경우에 작업하기 위한 것입니다.

태그 객체의 경우 별표(`*`)가 앞에 붙은 `fieldname`은 태그 객체 자체의 값이 아니라 태그를 벗겨 낸(peeled) 객체의 `fieldname` 값으로 확장됩니다.

이름-이메일-날짜 튜플을 값으로 갖는 필드(`author`, `committer`, `tagger`)에는 접미사 `name`, `email`, `date`를 붙여 해당 구성 요소를 추출할 수 있습니다. 이메일 필드(`authoremail`, `committeremail`, `taggeremail`)에는 `:trim`을 덧붙여 꺾쇠괄호 없는 이메일을 얻고, `:localpart`를 덧붙여 꺾쇠괄호를 제거한 이메일에서 `@` 기호 앞부분을 얻을 수 있습니다. 이에 더해 `:mailmap` 옵션과 해당하는 `:mailmap,trim` 및 `:mailmap,localpart`를 (순서에 관계없이) 사용하여 .mailmap 파일 또는 mailmap.file이나 mailmap.blob 구성 변수에 설정된 파일에 따른 이름과 이메일 값을 얻을 수 있습니다([gitmailmap(5)](gitmailmap.md) 참고).

객체의 원시 데이터는 `raw`입니다.

`raw:size`

:   객체의 원시 데이터 크기입니다.

`--format=%`(`raw`)는 `--python`, `--shell`, `--tcl`과 함께 사용할 수 없습니다. 이러한 언어는 문자열 변수 타입에서 임의의 바이너리 데이터를 지원하지 않을 수 있기 때문입니다.

커밋 객체나 태그 객체의 메시지는 `contents`이며, `contents:<part>`를 사용하여 다음과 같은 다양한 부분을 추출할 수 있습니다.

`contents:size`

:   커밋 메시지 또는 태그 메시지의 바이트 단위 크기입니다.

`contents:subject`

:   메시지의 첫 번째 단락(일반적으로 한 줄)이 커밋 메시지 또는 태그 메시지의 "제목"으로 간주됩니다. `contents:subject` 대신 `subject` 필드를 사용해도 같은 결과를 얻을 수 있습니다. 파일 이름에 적합한 제목 줄을 얻으려면 `subject`에 `:sanitize`를 덧붙일 수 있습니다.

`contents:body`

:   커밋 메시지 또는 태그 메시지에서 "제목" 뒤에 이어지는 나머지 부분입니다.

`contents:signature`

:   태그의 선택적 GPG 서명입니다.

`contents:lines=<n>`

:   메시지의 처음 `<n>`줄입니다.

또한 [git-interpret-trailers(1)](git-interpret-trailers.md)가 해석하는 트레일러는 `trailers[:<option>,..`.]로(또는 과거의 별칭인 `contents:trailers[:<option>,..`.]를 사용하여) 얻을 수 있습니다. 유효한 `<option>` 값은 [git-log(1)](git-log.md)의 `trailers` 절을 참고하세요.

정렬할 때 숫자 값을 갖는 필드는 숫자 순서로 정렬됩니다(`objectsize`, `authordate`, `committerdate`, `creatordate`, `taggerdate`). 다른 모든 필드는 바이트 값 순서로 정렬하는 데 사용됩니다.

버전별로 정렬하는 옵션도 있으며, 필드 이름 `version:refname`이나 그 별칭 `v:refname`을 사용하면 됩니다.

어떤 경우든 참조가 가리키는 객체에 적용할 수 없는 필드를 가리키는 필드 이름은 오류를 일으키지 않습니다. 대신 빈 문자열을 반환합니다.

날짜 유형 필드의 특수한 경우로, `:` 뒤에 날짜 형식 이름을 추가하여 날짜의 형식을 지정할 수 있습니다([git-rev-list(1)](git-rev-list.md)의 `--date` 옵션이 받는 값 참고). 이 형식 지정이 `--sort` 키에 제공되면 참조는 기반 타임스탬프의 숫자 값이 아니라 형식이 지정된 문자열의 바이트 값에 따라 정렬됩니다.

`%`(`align`)과 `%`(`if`) 같은 일부 원자는 항상 짝이 되는 `%`(`end`)가 필요합니다. 이를 "여는 원자(opening atom)"라고 부르며 때때로 `%`(`$open`)으로 표시합니다.

스크립트 언어별 따옴표 처리가 적용 중일 때, 최상위 여는 원자와 짝이 되는 %(end) 사이의 모든 것은 여는 원자의 의미에 따라 평가되고 최상위 수준의 결과만 따옴표 처리됩니다.

## 예제

형식이 지정된 텍스트를 직접 생성하는 예입니다. 가장 최근에 태그된 커밋 3개를 표시합니다.

```text
#!/bin/sh

git for-each-ref --count=3 --sort='-*authordate' \
`--format='From: %(*authorname) %(*authoremail)
Subject: %(*subject)
Date: %(*authordate)
Ref: %(*refname)

%(*body)
' 'refs/tags'
```

출력에 셸 eval을 사용하는 방법을 보여 주는 간단한 예로, `--shell`의 사용을 보여 줍니다. 모든 헤드의 접두사를 나열합니다.

```text
#!/bin/sh

git for-each-ref --shell --format="ref=%(refname)" refs/heads | \
while read entry
do
        eval "$entry"
        echo `dirname $ref`
done
```

태그에 대한 조금 더 정교한 보고서로, 형식이 전체 스크립트일 수도 있음을 보여 줍니다.

```text
#!/bin/sh

fmt='
        r=%(refname)
        t=%(*objecttype)
        T=${r#refs/tags/}

        o=%(*objectname)
        n=%(*authorname)
        e=%(*authoremail)
        s=%(*subject)
        d=%(*authordate)
        b=%(*body)

        kind=Tag
        if test "z$t" = z
        then
                # could be a lightweight tag
                t=%(objecttype)
                kind="Lightweight tag"
                o=%(objectname)
                n=%(authorname)
                e=%(authoremail)
                s=%(subject)
                d=%(authordate)
                b=%(body)
        fi
        echo "$kind $T points at a $t object $o"
        if test "z$t" = zcommit
        then
                echo "The commit was authored by $n $e
at $d, and titled

    $s

Its message reads as:
"
                echo "$b" | sed -e "s/^/    /"
                echo
        fi
'

eval=`git for-each-ref --shell --format="$fmt" \
        --sort='*objecttype' \
        --sort=-taggerdate \
        refs/tags`
eval "$eval"
```

`%`(`if`)`...%`(`then`)`...%`(`else`)`...%`(`end`)의 사용법을 보여 주는 예입니다. 현재 브랜치 앞에 별표를 붙입니다.

```text
git for-each-ref --format="%(if)%(HEAD)%(then)* %(else)  %(end)%(refname:short)" refs/heads/
```

`%`(`if`)`...%`(`then`)`...%`(`end`)의 사용법을 보여 주는 예입니다. 작성자 이름이 있으면 출력합니다.

```text
git for-each-ref --format="%(refname)%(if)%(authorname)%(then) Authored by: %(authorname)%(end)"
```

## 주의 사항 {#CAVEATS}

디스크에 있는 객체의 크기는 정확하게 보고되지만, 어떤 참조나 객체가 디스크 사용량의 원인인지 결론을 내릴 때는 주의해야 합니다. 팩에 저장된 비델타 객체의 크기는 그 객체를 기준으로 델타를 만든 객체의 크기보다 훨씬 클 수 있지만, 어떤 객체가 기준이 되고 어떤 객체가 델타가 되는지는 임의로 선택되며 리팩 중에 바뀔 수 있습니다.

또한 객체 데이터베이스에 한 객체의 사본이 여러 개 있을 수 있다는 점에 유의하세요. 이 경우 어느 사본의 크기나 델타 기준이 보고될지는 정의되어 있지 않습니다.

## 참고

여러 `--contains` 필터와 `--no-contains` 필터를 조합하면, `--contains` 커밋을 하나 이상 포함하고 `--no-contains` 커밋은 하나도 포함하지 않는 참조만 표시됩니다.

여러 `--merged` 필터와 `--no-merged` 필터를 조합하면, `--merged` 커밋 중 하나 이상에서 도달 가능하고 `--no-merged` 커밋 중 어느 것에서도 도달할 수 없는 참조만 표시됩니다.

## 함께 보기

[git-show-ref(1)](git-show-ref.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
