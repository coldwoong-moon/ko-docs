<!-- 원문: https://git-scm.com/docs/git-rev-parse | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-rev-parse(1)

## 이름

git-rev-parse - 매개변수를 골라내고 가공하기

## 개요

```text
git rev-parse [<options>] <arg>…
```

## 설명

많은 Git 사용자용 명령은, 내부적으로 사용하는 하위 *git rev-list* 명령을 위한 플래그(즉 대시 *-*로 시작하는 매개변수)와 매개변수, 그리고 *git rev-list* 이후 단계에서 사용하는 다른 명령을 위한 플래그와 매개변수를 섞어서 받습니다. 이 명령의 주된 목적은 호출하는 프로그램이 이들을 구분할 수 있게 하는 것입니다. 위의 "명령줄 옵션 파싱 돕기"와 아무 관련이 없는 다른 동작 모드도 몇 가지 있습니다.

별도로 명시하지 않는 한, 대부분의 옵션과 동작 모드는 git 저장소 안에서 또는 git 저장소가 제어하는 작업 트리 안에서 이 명령을 실행해야 하며, 그렇지 않으면 치명적 오류가 발생합니다.

## 옵션

### 동작 모드

이 옵션들은 각각 명령줄에서 가장 먼저 나와야 합니다.

`--parseopt`

:   *git rev-parse*를 옵션 파싱 모드로 사용합니다(아래의 [PARSEOPT](#PARSEOPT) 절 참고). 이 모드의 명령은 저장소 밖이나 저장소가 제어하는 작업 트리 밖에서도 사용할 수 있습니다.

`--sq-quote`

:   *git rev-parse*를 셸 인용 모드로 사용합니다(아래의 [SQ-QUOTE](#SQ_QUOTE) 절 참고). 아래의 `--sq` 옵션과 달리 이 모드는 인용만 합니다. 명령 입력에 다른 처리는 하지 않습니다. 이 모드의 명령은 저장소 밖이나 저장소가 제어하는 작업 트리 밖에서도 사용할 수 있습니다.

### --parseopt 옵션

`--keep-dashdash`

:   `--parseopt` 모드에서만 의미가 있습니다. 옵션 파서가 처음 만난 `--`를 건너뛰지 않고 그대로 출력하게 합니다.

`--stop-at-non-option`

:   `--parseopt` 모드에서만 의미가 있습니다. 옵션 파서가 옵션이 아닌 첫 번째 인수에서 멈추게 합니다. 이는 자체적으로 옵션을 받는 하위 명령을 파싱하는 데 사용할 수 있습니다.

`--stuck-long`

:   `--parseopt` 모드에서만 의미가 있습니다. 가능하면 옵션을 긴 형식으로, 인수를 붙여서 출력합니다.

### 필터링 옵션

`--revs-only`

:   *git rev-list* 명령을 위한 것이 아닌 플래그와 매개변수를 출력하지 않습니다.

`--no-revs`

:   *git rev-list* 명령을 위한 플래그와 매개변수를 출력하지 않습니다.

`--flags`

:   플래그가 아닌 매개변수를 출력하지 않습니다.

`--no-flags`

:   플래그 매개변수를 출력하지 않습니다.

### 출력 옵션

--default &lt;arg&gt;

:   사용자가 지정한 매개변수가 없으면 대신 `<arg>`를 사용합니다.

--prefix &lt;arg&gt;

:   *git rev-parse*가 작업 트리의 `<arg>` 하위 디렉터리에서 호출된 것처럼 동작합니다. 모든 상대 파일 이름은 앞에 `<arg>`가 붙은 것처럼 해석되고 그 형식으로 출력됩니다.

    이를 사용하면 하위 디렉터리에서 실행한 명령의 인수를, 저장소의 최상위로 이동한 뒤에도 계속 사용할 수 있도록 변환할 수 있습니다. 예를 들면 다음과 같습니다.

    ```text
    prefix=$(git rev-parse --show-prefix)
    cd "$(git rev-parse --show-toplevel)"
    # rev-parse provides the -- needed for 'set'
    eval "set $(git rev-parse --sq --prefix "$prefix" -- "$@")"
    ```

`--verify`

:   매개변수가 정확히 하나 제공되었는지, 그리고 객체 데이터베이스에 접근하는 데 사용할 수 있는 원시 20바이트 SHA-1로 변환할 수 있는지 확인합니다. 그렇다면 표준 출력으로 내보내고, 그렇지 않으면 오류로 종료합니다.

    출력이 실제로 객체 데이터베이스의 객체를 지칭하는지, 또는 필요한 특정 타입의 객체로 사용할 수 있는지 확인하려면, 매개변수에 `^{type}` 벗기기(peeling) 연산자를 추가할 수 있습니다. 예를 들어 `git rev-parse` "$VAR^{commit}"은 `$VAR`가 commit-ish인 기존 객체(즉 커밋 또는 커밋을 가리키는 주석 태그)를 지칭하는지 확인합니다. `$VAR`가 임의 타입의 기존 객체를 지칭하는지 확인하려면 `git rev-parse` "$VAR^{object}"를 사용할 수 있습니다.

    신뢰할 수 없는 출처의 이름을 검증하는 경우, 이름 인수가 다른 옵션으로 오인되지 않도록 `--end-of-options`를 사용하는 것이 현명하다는 점에 유의하세요.

`-q`
`--quiet`

:   `--verify` 모드에서만 의미가 있습니다. 첫 번째 인수가 유효한 객체 이름이 아니면 오류 메시지를 출력하지 않고, 대신 0이 아닌 상태로 조용히 종료합니다. 성공하면 유효한 객체 이름의 SHA-1이 표준 출력으로 출력됩니다.

`--sq`

:   보통 출력은 플래그와 매개변수마다 한 줄씩 만들어집니다. 이 옵션은 셸에서 사용하기에 알맞게 인용된 한 줄로 출력합니다. 매개변수에 공백과 줄바꿈이 포함될 것으로 예상할 때(예: *git diff-\**에서 pickaxe `-S`를 사용할 때) 유용합니다. `--sq-quote` 옵션과 달리 명령 입력은 여전히 평소처럼 해석됩니다.

`--short[=<length>]`

:   `--verify`와 같지만 객체 이름을 최소 `length` 문자의 고유한 접두사로 줄입니다. 최소 길이는 4이고, 기본값은 `core.abbrev` 구성 변수의 유효 값입니다([git-config(1)](git-config.md) 참고).

`--not`

:   객체 이름을 표시할 때 앞에 *^*를 붙이고, 이미 붙어 있는 객체 이름에서는 *^* 접두사를 제거합니다.

`--abbrev-ref[=(strict|loose)]`

:   객체 이름의 모호하지 않은 짧은 이름입니다. 엄격한 축약 모드를 선택하는 데 core.warnAmbiguousRefs 옵션을 사용합니다.

`--symbolic`

:   보통 객체 이름은 (*^* 접두사가 붙을 수 있는) SHA-1 형식으로 출력됩니다. 이 옵션은 원래 입력에 가능한 한 가까운 형식으로 출력하게 합니다.

`--symbolic-full-name`

:   --symbolic과 비슷하지만, 참조가 아닌 입력(즉 브랜치나 태그 이름이 아닌 것, 또는 안타깝게도 이름이 "master"인 태그가 있을 때 "master" 브랜치를 지칭하려는 경우 더 명시적으로 모호성을 없애는 "heads/master" 형식이 아닌 것)을 생략하고, 전체 참조 이름(예: "refs/heads/master")으로 표시합니다.

`--output-object-format=(sha1|sha256|storage)`

:   현재 저장소가 지원하는 모든 객체 형식의 oid를 입력할 수 있게 합니다.

    "sha1"을 지정하면 필요한 경우 변환하여 sha1 oid를 반환합니다.

    "sha256"을 지정하면 필요한 경우 변환하여 sha256 oid를 반환합니다.

    "storage"를 지정하면 필요한 경우 변환하여 저장 해시 알고리즘으로 인코딩된 oid를 반환합니다.

### 객체 옵션

`--all`

:   `refs/`에 있는 모든 참조를 표시합니다.

`--branches[=<pattern>]`
`--tags[=<pattern>]`
`--remotes[=<pattern>]`

:   각각 모든 브랜치, 태그 또는 원격 추적 브랜치(즉 각각 `refs/heads`, `refs/tags`, `refs/remotes`에 있는 참조)를 표시합니다.

    `pattern`을 지정하면 주어진 셸 글롭과 일치하는 참조만 표시합니다. 패턴에 글로빙 문자(?, `*` 또는 [)가 없으면 `/*`를 덧붙여 접두사 일치로 바꿉니다.

`--glob=<pattern>`

:   셸 글롭 패턴 `pattern`과 일치하는 모든 참조를 표시합니다. 패턴이 `refs/`로 시작하지 않으면 자동으로 앞에 붙입니다. 패턴에 글로빙 문자(?, `*` 또는 [)가 없으면 `/*`를 덧붙여 접두사 일치로 바꿉니다.

`--exclude=<glob-pattern>`

:   다음 `--all`, `--branches`, `--tags`, `--remotes`, `--glob`이 그렇지 않으면 고려할 참조 중 `<glob-pattern>`과 일치하는 것을 포함하지 않습니다. 이 옵션을 반복하면 다음 `--all`, `--branches`, `--tags`, `--remotes`, `--glob` 옵션이 나올 때까지 제외 패턴이 누적됩니다(다른 옵션이나 인수는 누적된 패턴을 지우지 않습니다).

    주어진 패턴은 `--branches`, `--tags`, `--remotes`에 적용할 때 각각 `refs/heads`, `refs/tags`, `refs/remotes`로 시작하지 않아야 하며, `--glob`이나 `--all`에 적용할 때는 `refs/`로 시작해야 합니다. 뒤에 */\**를 의도하는 경우 명시적으로 지정해야 합니다.

`--exclude-hidden=(fetch|receive|uploadpack)`

:   `transfer.hideRefs`와 함께 해당하는 `fetch.hideRefs`, `receive.hideRefs`, `uploadpack.hideRefs` 구성을 참조하여, `git-fetch`, `git-receive-pack`, `git-upload-pack`이 숨길 참조를 포함하지 않습니다([git-config(1)](git-config.md) 참고). 이 옵션은 다음 유사 참조 옵션 `--all` 또는 `--glob`에 영향을 주며, 이들을 처리한 후 지워집니다.

`--disambiguate=<prefix>`

:   이름이 주어진 접두사로 시작하는 모든 객체를 표시합니다. 실수로 저장소의 모든 객체를 나열하지 않도록 &lt;prefix&gt;의 길이는 16진수 4자리 이상이어야 합니다.

### 파일 옵션

`--local-env-vars`

:   저장소에 로컬인 GIT\_\* 환경 변수(예: GIT_DIR 또는 GIT_WORK_TREE, 단 GIT_EDITOR는 아님)를 나열합니다. 변수가 설정되어 있더라도 값이 아니라 이름만 나열합니다.

`--path-format=(absolute|relative)`

:   특정 다른 옵션의 동작을 제어합니다. absolute로 지정하면 그 옵션들이 출력하는 경로는 정규 절대 경로가 됩니다. relative로 지정하면 가능한 경우 경로가 현재 작업 디렉터리에 상대적이 됩니다. 기본값은 옵션마다 다릅니다.

    이 옵션은 여러 번 지정할 수 있으며, 명령줄에서 뒤따르는 인수에만, 즉 명령줄의 끝까지 또는 이 옵션이 다음에 나타날 때까지만 영향을 줍니다.

다음 옵션은 `--path-format`의 영향을 받습니다.

`--git-dir`

:   `$GIT_DIR`이 정의되어 있으면 표시합니다. 그렇지 않으면 .git 디렉터리의 경로를 표시합니다. 표시된 경로가 상대 경로이면 현재 작업 디렉터리를 기준으로 한 것입니다.

    `$GIT_DIR`이 정의되어 있지 않고 현재 디렉터리가 Git 저장소나 작업 트리 안에 있는 것으로 감지되지 않으면, 표준 오류에 메시지를 출력하고 0이 아닌 상태로 종료합니다.

`--git-common-dir`

:   `$GIT_COMMON_DIR`이 정의되어 있으면 표시하고, 그렇지 않으면 `$GIT_DIR`을 표시합니다.

--resolve-git-dir &lt;path&gt;

:   &lt;path&gt;가 유효한 저장소이거나 유효한 저장소를 가리키는 gitfile인지 확인하고, 저장소의 위치를 출력합니다. &lt;path&gt;가 gitfile이면 실제 저장소로 해석된 경로를 출력합니다.

--git-path &lt;path&gt;

:   "$GIT_DIR/&lt;path&gt;"를 해석하며, $GIT_OBJECT_DIRECTORY, $GIT_INDEX_FILE… 같은 다른 경로 재배치 변수를 고려합니다. 예를 들어 $GIT_OBJECT_DIRECTORY가 /foo/bar로 설정되어 있으면 "git rev-parse --git-path objects/abc"는 /foo/bar/abc를 반환합니다.

`--show-toplevel`

:   작업 트리의 최상위 디렉터리의 (기본적으로 절대) 경로를 표시합니다. 작업 트리가 없으면 오류를 보고합니다.

`--show-superproject-working-tree`

:   현재 저장소를 서브모듈로 사용하는 상위 프로젝트의 작업 트리(존재하는 경우) 루트의 절대 경로를 표시합니다. 현재 저장소가 어떤 프로젝트에서도 서브모듈로 사용되지 않으면 아무것도 출력하지 않습니다.

`--shared-index-path`

:   분할 인덱스(split index) 모드에서는 공유 인덱스 파일의 경로를 표시하고, 분할 인덱스 모드가 아니면 빈 값을 표시합니다.

다음 옵션은 `--path-format`의 영향을 받지 않습니다.

`--absolute-git-dir`

:   `--git-dir`과 비슷하지만, 출력이 항상 정규화된 절대 경로입니다.

`--is-inside-git-dir`

:   현재 작업 디렉터리가 저장소 디렉터리 아래에 있으면 "true"를, 그렇지 않으면 "false"를 출력합니다.

`--is-inside-work-tree`

:   현재 작업 디렉터리가 저장소의 작업 트리 안에 있으면 "true"를, 그렇지 않으면 "false"를 출력합니다.

`--is-bare-repository`

:   저장소가 베어이면 "true"를, 그렇지 않으면 "false"를 출력합니다.

`--is-shallow-repository`

:   저장소가 얕은 저장소이면 "true"를, 그렇지 않으면 "false"를 출력합니다.

`--show-cdup`

:   하위 디렉터리에서 명령을 호출하면, 현재 디렉터리를 기준으로 한 최상위 디렉터리의 상대 경로(보통 "../"의 나열 또는 빈 문자열)를 표시합니다.

`--show-prefix`

:   하위 디렉터리에서 명령을 호출하면, 최상위 디렉터리를 기준으로 한 현재 디렉터리의 상대 경로를 표시합니다.

`--show-object-format[=(storage|input|output|compat)]`

:   `.git` 디렉터리 안의 저장, 입력, 출력 또는 호환성을 위해 저장소에서 사용하는 객체 형식(해시 알고리즘)을 표시합니다. 입력의 경우 여러 알고리즘이 공백으로 구분되어 출력될 수 있습니다. `compat`을 요청했는데 활성화된 호환성 알고리즘이 없으면 빈 줄을 출력합니다. 지정하지 않으면 기본값은 "storage"입니다.

`--show-ref-storage-format`

:   저장소에서 사용하는 참조 저장 형식을 표시합니다.

`--show-ref-format`

:   `--show-ref-storage-format`의 사용 중단된 별칭입니다.

`--show-object-storage-format`

:   저장소에서 사용하는 객체 저장 형식을 표시합니다. `extensions.objectStorage`의 값을 출력하거나, 확장이 설정되어 있지 않으면 `files`를 출력합니다.

### 기타 옵션

`--since=<datestring>`
`--after=<datestring>`

:   날짜 문자열을 파싱하여 *git rev-list*에 해당하는 --max-age= 매개변수를 출력합니다.

`--until=<datestring>`
`--before=<datestring>`

:   날짜 문자열을 파싱하여 *git rev-list*에 해당하는 --min-age= 매개변수를 출력합니다.

`<arg>…`

:   파싱할 플래그와 매개변수입니다.

## 리비전 지정하기 {#SPECIFYING_REVISIONS}

리비전 매개변수 `<rev>`는 일반적으로 커밋 객체를 지칭하지만 반드시 그런 것은 아닙니다. 이는 *확장 SHA-1* 문법이라고 하는 것을 사용합니다. 다음은 객체 이름을 표기하는 다양한 방법입니다. 이 목록의 끝 부분에 있는 것들은 커밋에 포함된 트리와 블롭을 지칭합니다.

!!! note "Note"

    이 문서는 git이 보는 그대로의 "원시" 문법을 보여줍니다. 셸이나 다른 UI에서는 특수 문자를 보호하고 단어 분리를 피하기 위해 추가로 따옴표를 써야 할 수 있습니다.

`<sha1>`, 예: *dae86e1950b1277e545cee180551750029cfe735*, *dae86e*

:   전체 SHA-1 객체 이름(40바이트 16진수 문자열) 또는 저장소 안에서 고유한 앞부분 문자열입니다. 예를 들어 객체 이름이 dae86e로 시작하는 다른 객체가 저장소에 없다면, dae86e1950b1277e545cee180551750029cfe735와 dae86e는 모두 같은 커밋 객체를 지칭합니다.

`<describeOutput>`, 예: *v1.7.4.2-679-g3bee7fb*

:   `git describe`의 출력입니다. 즉 가장 가까운 태그에, 선택적으로 대시와 커밋 수가 이어지고, 그 뒤에 대시, *g*, 축약된 객체 이름이 이어집니다.

`<refname>`, 예: *master*, *heads/master*, *refs/heads/master*

:   심볼릭 참조 이름입니다. 예를 들어 *master*는 일반적으로 *refs/heads/master*가 참조하는 커밋 객체를 의미합니다. *heads/master*와 *tags/master*가 모두 있다면, *heads/master*라고 명시하여 어느 것을 의미하는지 Git에 알릴 수 있습니다. 모호한 경우 `<refname>`은 다음 규칙에서 처음 일치하는 것을 취하여 모호성을 없앱니다.

    1. *$GIT_DIR/&lt;refname&gt;*이 존재하면 그것을 의미합니다(이는 보통 `HEAD`, `FETCH_HEAD`, `ORIG_HEAD`, `MERGE_HEAD`, `REBASE_HEAD`, `REVERT_HEAD`, `CHERRY_PICK_HEAD`, `BISECT_HEAD`, `AUTO_MERGE`에만 유용합니다).
    2. 그렇지 않고 *refs/&lt;refname&gt;*이 존재하면 그것을 의미합니다.
    3. 그렇지 않고 *refs/tags/&lt;refname&gt;*이 존재하면 그것을 의미합니다.
    4. 그렇지 않고 *refs/heads/&lt;refname&gt;*이 존재하면 그것을 의미합니다.
    5. 그렇지 않고 *refs/remotes/&lt;refname&gt;*이 존재하면 그것을 의미합니다.
    6. 그렇지 않고 *refs/remotes/&lt;refname&gt;/HEAD*가 존재하면 그것을 의미합니다.

        `HEAD`

        :   작업 트리의 변경 사항이 기반으로 하는 커밋을 지칭합니다.

        `FETCH_HEAD`

        :   마지막 `git fetch` 호출로 원격 저장소에서 페치한 브랜치를 기록합니다.

        `ORIG_HEAD`

        :   `HEAD`를 크게 이동시키는 명령(`git am`, `git merge`, `git rebase`, `git reset`)이 작업 전 `HEAD`의 위치를 기록하기 위해 만듭니다. 이를 통해 브랜치 끝을 그 명령을 실행하기 전 상태로 쉽게 되돌릴 수 있습니다.

        `MERGE_HEAD`

        :   `git merge`를 실행할 때 브랜치로 병합하고 있는 커밋을 기록합니다.

        `REBASE_HEAD`

        :   리베이스 중에, 충돌이나 대화형 리베이스의 `edit` 명령 때문에 작업이 현재 멈춰 있는 커밋을 기록합니다.

        `REVERT_HEAD`

        :   `git revert`를 실행할 때 되돌리고 있는 커밋을 기록합니다.

        `CHERRY_PICK_HEAD`

        :   `git cherry-pick`을 실행할 때 체리픽하고 있는 커밋을 기록합니다.

        `BISECT_HEAD`

        :   `git bisect --no-checkout`을 실행할 때 테스트할 현재 커밋을 기록합니다.

        `AUTO_MERGE`

        :   병합 작업이 충돌로 이어졌을 때 *ort* 병합 전략이 작업 트리에 쓴 상태에 해당하는 트리 객체를 기록합니다.

    위의 *refs/\** 경우는 모두 `$GIT_DIR/refs` 디렉터리에서 올 수도 있고 `$GIT_DIR/packed-refs` 파일에서 올 수도 있다는 점에 유의하세요. 참조 이름의 인코딩은 지정되어 있지 않지만, 일부 출력 처리에서 참조 이름이 UTF-8이라고 가정할 수 있으므로 UTF-8을 권장합니다.

*@*

:   *@* 하나만 쓰면 `HEAD`의 단축 표기입니다.

*[&lt;refname&gt;]@{&lt;date&gt;}*, 예: *master@{yesterday}*, *HEAD@{5 minutes ago}*

:   참조 뒤에, 중괄호 쌍으로 묶은 날짜 지정(예: *{yesterday}*, *{1 month 2 weeks 3 days 1 hour 1 second ago}* 또는 *{1979-02-26 18:30:00}*)이 있는 접미사 *@*를 붙이면 이전 시점의 참조 값을 지정합니다. 이 접미사는 참조 이름 바로 뒤에만 사용할 수 있으며, 참조에 기존 로그(*$GIT_DIR/logs/&lt;ref&gt;*)가 있어야 합니다. 이는 주어진 시점의 **로컬** 참조 상태를 조회한다는 점에 유의하세요. 예를 들어 지난주에 로컬 *master* 브랜치에 무엇이 있었는지를 조회합니다. 특정 기간에 만들어진 커밋을 보려면 `--since`와 `--until`을 참고하세요.

*&lt;refname&gt;@{&lt;n&gt;}*, 예: *master@{1}*

:   참조 뒤에, 중괄호 쌍으로 묶은 순서 지정(예: *{1}*, *{15}*)이 있는 접미사 *@*를 붙이면 그 참조의 n번째 이전 값을 지정합니다. 예를 들어 *master@{1}*은 *master*의 바로 이전 값이고, *master@{5}*는 *master*의 5번째 이전 값입니다. 이 접미사는 참조 이름 바로 뒤에만 사용할 수 있으며, 참조에 기존 로그(*$GIT_DIR/logs/&lt;refname&gt;*)가 있어야 합니다.

*@{&lt;n&gt;}*, e.g. *@{1}*

:   참조 부분을 비운 채 *@* 구문을 사용하면 현재 브랜치의 reflog 항목을 가져올 수 있습니다. 예를 들어 브랜치 *blabla*에 있다면 *@{1}*은 *blabla@{1}*과 같은 의미입니다.

*@{-&lt;n&gt;}*, e.g. *@{-1}*

:   *@{-&lt;n&gt;}* 구문은 현재 브랜치/커밋 이전에 체크아웃한 &lt;n&gt;번째 브랜치/커밋을 의미합니다.

*[&lt;branchname&gt;]@{upstream}*, 예: *master@{upstream}*, *@{u}*

:   브랜치 B는 (`branch.<name>.remote`로 구성된) 원격 저장소 R의 (`branch.<name>.merge`로 구성된) 브랜치 X 위에 작업을 쌓도록 설정할 수 있습니다. B@{u}는 원격 저장소 R에서 가져온 브랜치 X의 원격 추적 브랜치를 가리키며, 일반적으로 `refs/remotes/R/X`에 있습니다.

*[&lt;branchname&gt;]@{push}*, 예: *master@{push}*, *@{p}*

:   접미사 *@{push}*는 `branchname`이 체크아웃된 상태(branchname을 지정하지 않으면 현재 `HEAD`)에서 `git push`를 실행한다면 "푸시하게 될" 브랜치를 알려 줍니다. *@{upstream}*과 마찬가지로, 원격 저장소의 그 브랜치에 해당하는 원격 추적 브랜치를 알려 줍니다. 푸시 대상이 URL이고 구성된 원격 저장소 중 정확히 하나가 푸시에 그 URL을 사용한다면, *@{push}*는 그 원격 저장소의 원격 추적 브랜치를 알려 줍니다.

    더 명확하게 이해할 수 있도록 예시를 들면 다음과 같습니다.

    ```text
    $ git config push.default current
    $ git config remote.pushdefault myfork
    $ git switch -c mybranch origin/master

    $ git rev-parse --symbolic-full-name @{upstream}
    refs/remotes/origin/master

    $ git rev-parse --symbolic-full-name @{push}
    refs/remotes/myfork/mybranch
    ```

    이 예시에서는 한 위치에서 풀하고 다른 위치로 푸시하는 삼각형 작업 흐름을 설정했다는 점에 유의하세요. 삼각형이 아닌 작업 흐름에서는 *@{push}*가 *@{upstream}*과 같으므로 필요하지 않습니다.

    이 접미사는 대문자로 써도 받아들여지며, 대소문자와 관계없이 같은 의미입니다.

*&lt;rev&gt;^[&lt;n&gt;]*, 예: *HEAD^, v1.5.1^0*

:   리비전 매개변수에 붙은 접미사 *^*는 그 커밋 객체의 첫 번째 부모를 의미합니다. *^&lt;n&gt;*은 &lt;n&gt;번째 부모를 의미합니다(즉 *&lt;rev&gt;^*는 *&lt;rev&gt;^1*과 동일합니다). 특별 규칙으로, *&lt;rev&gt;^0*은 커밋 자체를 의미하며, `<rev>`가 커밋 객체를 가리키는 태그 객체의 객체 이름일 때 사용합니다.

*&lt;rev&gt;~[&lt;n&gt;]*, 예: *HEAD~, master~3*

:   리비전 매개변수에 붙은 접미사 *~*는 그 커밋 객체의 첫 번째 부모를 의미합니다. 리비전 매개변수에 붙은 접미사 *~&lt;n&gt;*은 첫 번째 부모만 따라갔을 때, 지정한 커밋 객체의 &lt;n&gt;세대 전 조상인 커밋 객체를 의미합니다. 즉 *&lt;rev&gt;~3*은 *&lt;rev&gt;^^^*와 동일하고, 이는 *&lt;rev&gt;^1^1^1*과 동일합니다. 이 형식의 사용을 보여주는 그림은 아래를 참고하세요.

*&lt;rev&gt;^{&lt;type&gt;}*, 예: *v0.99.8^{commit}*

:   접미사 *^* 뒤에 중괄호 쌍으로 묶은 객체 타입 이름이 오면, 타입이 `<type>`인 객체를 찾거나 객체를 더 이상 역참조할 수 없을 때까지(이 경우 오류를 냄) `<rev>`에 있는 객체를 재귀적으로 역참조한다는 의미입니다. 예를 들어 `<rev>`가 commit-ish이면 *&lt;rev&gt;^{commit}*은 해당하는 커밋 객체를 나타냅니다. 마찬가지로 `<rev>`가 tree-ish이면 *&lt;rev&gt;^{tree}*는 해당하는 트리 객체를 나타냅니다. *&lt;rev&gt;^0*은 *&lt;rev&gt;^{commit}*의 단축 표기입니다.

    *&lt;rev&gt;^{object}*를 사용하면 `<rev>`가 태그일 필요 없이, 그리고 `<rev>`를 역참조하지 않고, `<rev>`가 존재하는 객체를 지칭하는지 확인할 수 있습니다. 태그는 이미 객체이므로 객체에 도달하기 위해 한 번도 역참조할 필요가 없기 때문입니다.

    *&lt;rev&gt;^{tag}*를 사용하면 `<rev>`가 기존 태그 객체를 식별하는지 확인할 수 있습니다.

*&lt;rev&gt;^{}*, 예: *v0.99.8^{}*

:   접미사 *^* 뒤에 빈 중괄호 쌍이 오면 객체가 태그일 수 있음을 의미하며, 태그가 아닌 객체를 찾을 때까지 태그를 재귀적으로 역참조합니다.

*&lt;rev&gt;^{/&lt;text&gt;}*, 예: *HEAD^{/fix nasty bug}*

:   리비전 매개변수에 접미사 *^*가 붙고 그 뒤에 슬래시로 시작하는 텍스트를 담은 중괄호 쌍이 오면, 아래의 *:/fix nasty bug* 문법과 같습니다. 다만 *^* 앞의 `<rev>`에서 도달 가능한 일치하는 커밋 중 가장 최근 커밋을 반환한다는 점이 다릅니다.

*:/&lt;text&gt;*, 예: *:/fix nasty bug*

:   콜론 뒤에 슬래시, 그 뒤에 텍스트가 오면, 커밋 메시지가 지정한 정규식과 일치하는 커밋을 지칭합니다. 이 이름은 HEAD를 포함한 임의의 참조에서 도달 가능한 일치하는 커밋 중 가장 최근 커밋을 반환합니다. 정규식은 커밋 메시지의 어느 부분과도 일치할 수 있습니다. 특정 문자열로 시작하는 메시지와 일치시키려면 예를 들어 *:/^foo*를 사용할 수 있습니다. 특수 시퀀스 *:/!*는 일치 대상에 대한 수정자를 위해 예약되어 있습니다. *:/!-foo*는 부정 일치를 수행하고, *:/!!foo*는 문자 그대로의 *!* 문자 뒤에 *foo*가 오는 것과 일치합니다. *:/!*로 시작하는 다른 모든 시퀀스는 현재 예약되어 있습니다. 주어진 텍스트에 따라 셸의 단어 분리 규칙 때문에 추가로 따옴표를 써야 할 수 있습니다.

*&lt;rev&gt;:&lt;path&gt;*, 예: *HEAD:README*, *master:./README*

:   접미사 *:* 뒤에 경로가 오면, 콜론 앞부분이 지칭하는 tree-ish 객체에서 주어진 경로에 있는 블롭이나 트리를 지칭합니다. *./* 또는 *../*로 시작하는 경로는 현재 작업 디렉터리에 상대적입니다. 주어진 경로는 작업 트리의 루트 디렉터리에 상대적인 경로로 변환됩니다. 이는 작업 트리와 트리 구조가 같은 커밋이나 트리에서 블롭 또는 트리를 지정하는 데 가장 유용합니다.

*:[&lt;n&gt;:]&lt;path&gt;*, 예: *:0:README*, *:README*

:   콜론 뒤에 선택적으로 스테이지 번호(0에서 3)와 콜론이 오고, 그 뒤에 경로가 오면, 인덱스에서 주어진 경로에 있는 블롭 객체를 지칭합니다. 스테이지 번호(와 그 뒤의 콜론)가 없으면 스테이지 0 항목을 지칭합니다. 병합 중에 스테이지 1은 공통 조상, 스테이지 2는 대상 브랜치의 버전(일반적으로 현재 브랜치), 스테이지 3은 병합되는 브랜치의 버전입니다.

다음은 Jon Loeliger가 만든 그림입니다. 커밋 노드 B와 C는 모두 커밋 노드 A의 부모입니다. 부모 커밋은 왼쪽에서 오른쪽으로 순서가 매겨집니다.

```text
G   H   I   J
 \ /     \ /
  D   E   F
   \  |  / \
    \ | /   |
     \|/    |
      B     C
       \   /
        \ /
         A
```

```text
A =      = A^0
B = A^   = A^1     = A~1
C =      = A^2
D = A^^  = A^1^1   = A~2
E = B^2  = A^^2
F = B^3  = A^^3
G = A^^^ = A^1^1^1 = A~3
H = D^2  = B^^2    = A^^^2  = A~2^2
I = F^   = B^3^    = A^^3^
J = F^2  = B^3^2   = A^^3^2
```

## 범위 지정하기

`git log` 같은 이력 순회 명령은 단일 커밋이 아니라 커밋 집합에 대해 동작합니다.

이러한 명령에서 앞 절에서 설명한 표기법으로 단일 리비전을 지정하면, 주어진 커밋에서 `reachable`(도달 가능한) 커밋의 집합을 의미합니다.

리비전을 여러 개 지정하면 주어진 커밋 중 어느 하나에서라도 도달 가능한 커밋의 집합을 의미합니다.

커밋의 도달 가능한 집합은 커밋 자체와 그 조상 체인에 있는 커밋들입니다.

연결된 커밋의 집합("리비전 범위"라고 함)을 지정하는 여러 표기법이 있으며, 아래에서 설명합니다.

### 커밋 제외

*^&lt;rev&gt;*(캐럿) 표기법

:   어떤 커밋에서 도달 가능한 커밋을 제외하려면 접두사 *^* 표기법을 사용합니다. 예를 들어 *^r1 r2*는 *r2*에서 도달 가능한 커밋 중 *r1*에서 도달 가능한 커밋(즉 *r1*과 그 조상)을 제외한 커밋을 의미합니다.

### 점 범위 표기법

*..*(점 두 개) 범위 표기법

:   *^r1 r2* 집합 연산은 매우 자주 나오므로 단축 표기가 있습니다. (위의 [리비전 지정하기](#SPECIFYING_REVISIONS)에서 설명한 문법에 따라 지칭한) 두 커밋 *r1*과 *r2*가 있을 때, *^r1 r2*로 r1에서 도달 가능한 커밋을 제외하고 r2에서 도달 가능한 커밋을 요청할 수 있으며, 이를 *r1..r2*로 쓸 수 있습니다.

*...*(점 세 개) 대칭 차집합 표기법

:   비슷한 표기법 *r1...r2*는 *r1*과 *r2*의 대칭 차집합이라고 하며, *r1 r2 --not $(git merge-base --all r1 r2)*로 정의됩니다. 이는 *r1*(왼쪽)이나 *r2*(오른쪽) 중 어느 한쪽에서는 도달 가능하지만 양쪽 모두에서 도달 가능하지는 않은 커밋의 집합입니다.

이 두 단축 표기법에서는 한쪽 끝을 생략할 수 있으며, 그러면 기본값은 HEAD가 됩니다. 예를 들어 *origin..*은 *origin..HEAD*의 단축 표기로 "origin 브랜치에서 갈라진 이후 내가 무엇을 했는가?"를 묻습니다. 마찬가지로 *..origin*은 *HEAD..origin*의 단축 표기로 "내가 갈라져 나온 이후 origin은 무엇을 했는가?"를 묻습니다. *..*은 *HEAD..HEAD*를 의미하며, 이는 HEAD에서 도달 가능하면서 동시에 도달할 수 없는 빈 범위라는 점에 유의하세요.

서로 다른 두 범위를 받도록 특별히 설계된 명령(예: 두 범위를 비교하는 "git range-diff R1 R2")도 있지만 이는 예외입니다. 별도로 명시하지 않는 한, 커밋 집합에 대해 동작하는 모든 "git" 명령은 단일 리비전 범위에 대해 동작합니다. 다시 말해, 다음과 같이 "점 두 개 범위 표기법" 두 개를 나란히 쓰면

```text
$ git log A..B C..D
```

대부분의 명령에서 두 개의 리비전 범위를 지정하는 것이 **아닙니다**. 대신 하나의 연결된 커밋 집합, 즉 B나 D에서 도달 가능하지만 A와 C 어느 쪽에서도 도달할 수 없는 커밋들을 지칭합니다. 다음과 같은 선형 이력에서

```text
---A---B---o---o---C---D
```

A와 B는 C에서 도달 가능하므로, 이 두 점 범위로 지정한 리비전 범위는 단일 커밋 D입니다.

### 기타 &lt;rev&gt;^ 부모 단축 표기법

특히 병합 커밋에 유용한, 커밋과 그 부모 커밋으로 이루어진 집합을 지칭하는 단축 표기가 세 가지 더 있습니다.

*r1^@* 표기법은 *r1*의 모든 부모를 의미합니다.

*r1^!* 표기법은 커밋 *r1*을 포함하지만 그 모든 부모를 제외합니다. 이 표기법만 단독으로 쓰면 단일 커밋 *r1*을 나타냅니다.

*&lt;rev&gt;^-[&lt;n&gt;]* 표기법은 `<rev>`를 포함하지만 &lt;n&gt;번째 부모를 제외하며(즉 *&lt;rev&gt;^&lt;n&gt;..&lt;rev&gt;*의 단축 표기), 지정하지 않으면 `<n>` = 1입니다. 이는 일반적으로 병합 커밋에 유용합니다. *&lt;commit&gt;^-*를 전달하기만 하면 병합 커밋 `<commit>`에서 병합된 브랜치의 모든 커밋(`<commit>` 자체 포함)을 얻을 수 있습니다.

*&lt;rev&gt;^&lt;n&gt;*은 단일 커밋 부모를 지정하는 것이었지만, 이 세 표기법은 그 부모들도 고려합니다. 예를 들어 *HEAD^2^@*라고 쓸 수는 있지만 *HEAD^@^2*라고 쓸 수는 없습니다.

## 리비전 범위 요약

`<rev>`

:   &lt;rev&gt;에서 도달 가능한 커밋(즉 &lt;rev&gt;와 그 조상)을 포함합니다.

*^&lt;rev&gt;*

:   &lt;rev&gt;에서 도달 가능한 커밋(즉 &lt;rev&gt;와 그 조상)을 제외합니다.

*&lt;rev1&gt;..&lt;rev2&gt;*

:   &lt;rev2&gt;에서 도달 가능한 커밋을 포함하되 &lt;rev1&gt;에서 도달 가능한 커밋을 제외합니다. &lt;rev1&gt;이나 &lt;rev2&gt;를 생략하면 기본값은 `HEAD`입니다.

*&lt;rev1&gt;...&lt;rev2&gt;*

:   &lt;rev1&gt;이나 &lt;rev2&gt; 중 어느 한쪽에서 도달 가능한 커밋을 포함하되 양쪽 모두에서 도달 가능한 커밋을 제외합니다. &lt;rev1&gt;이나 &lt;rev2&gt;를 생략하면 기본값은 `HEAD`입니다.

*&lt;rev&gt;^@*, 예: *HEAD^@*

:   접미사 *^* 뒤에 골뱅이표가 오면 `<rev>`의 모든 부모를 나열하는 것과 같습니다(즉 부모들에서 도달 가능한 모든 것을 포함하지만 커밋 자체는 포함하지 않습니다).

*&lt;rev&gt;^!*, 예: *HEAD^!*

:   접미사 *^* 뒤에 느낌표가 오면, 커밋 `<rev>`를 지정하고 모든 부모 앞에 *^*를 붙여 부모들(과 그 조상)을 제외하는 것과 같습니다.

*&lt;rev&gt;^-&lt;n&gt;*, 예: *HEAD^-, HEAD^-2*

:   *&lt;rev&gt;^&lt;n&gt;..&lt;rev&gt;*와 동일하며, 지정하지 않으면 `<n>` = 1입니다.

다음은 위의 Loeliger 그림을 사용한 몇 가지 예시로, 표기법의 확장과 선택의 각 단계를 자세히 풀어 썼습니다.

```text
   Args   Expanded arguments    Selected commits
   D                            G H D
   D F                          G H I J D F
   ^G D                         H D
   ^D B                         E I J F B
   ^D B C                       E I J F B C
   C                            I J F C
   B..C   = ^B C                C
   B...C  = B ^F C              G H D E B C
   B^-    = B^..B
          = ^B^1 B              E I J F B
   C^@    = C^1
          = F                   I J F
   B^@    = B^1 B^2 B^3
          = D E F               D G H E F I J
   C^!    = C ^C^@
          = C ^C^1
          = C ^F                C
   B^!    = B ^B^@
          = B ^B^1 ^B^2 ^B^3
          = B ^D ^E ^F          B
   F^! D  = F ^I ^J D           G H D F
```

## PARSEOPT {#PARSEOPT}

`--parseopt` 모드에서 *git rev-parse*는 옵션 가공을 도와, C 내장 명령이 갖는 것과 같은 기능을 셸 스크립트에 제공합니다. 이는 `getopt`(`1`)이 하는 일과 비슷하게 옵션 정규화 도구로 동작합니다(예: 묶인 단일 스위치를 나눔).

파싱하고 이해할 옵션의 명세를 표준 입력으로 받고, 인수를 정규화된 인수로 대체하기 위해 `sh`(`1`)의 `eval`에 알맞은 문자열을 표준 출력으로 내보냅니다. 오류가 발생하면 표준 오류 스트림에 사용법을 출력하고 코드 129로 종료합니다.

참고: 결과를 `eval`에 전달할 때 반드시 따옴표로 묶으세요. 예시는 아래를 참고하세요.

### 입력 형식

*git rev-parse --parseopt*의 입력 형식은 완전히 텍스트 기반입니다. 이는 `--`만 있는 줄로 구분되는 두 부분으로 이루어집니다. 구분자 앞의 줄(하나 이상이어야 함)은 사용법에 사용됩니다. 구분자 뒤의 줄은 옵션을 설명합니다.

옵션의 각 줄은 다음 형식입니다.

```text
<opt-spec><flags>*<arg-hint>? SP+ help LF
```

`<opt-spec>`

:   형식은 짧은 옵션 문자, 그다음 쉼표로 구분된 긴 옵션 이름입니다. 두 부분이 모두 필요한 것은 아니지만 최소한 하나는 필요합니다. `<flags>` 문자는 포함할 수 없습니다. `h,help`, `dry-run`, `f`는 올바른 `<opt-spec>`의 예입니다.

`<flags>`

:   `<flags>`는 `*`, `=`, ? 또는 !로 이루어집니다.

    - 옵션이 인수를 받으면 `=`를 사용합니다.
    - 옵션이 선택적 인수를 받는다는 것을 나타내려면 ?를 사용합니다. 선택적 인수를 모호하지 않게 파싱할 수 있도록 `--stuck-long` 모드를 사용하는 것이 좋을 것입니다.
    - `-h` 인수에 대해 생성되는 사용법에 이 옵션을 나열하지 않아야 한다는 것을 나타내려면 `*`를 사용합니다. [gitcli(7)](gitcli.md)에 문서화된 대로 `--help-all`에는 표시됩니다.
    - 해당하는 부정형 긴 옵션을 제공하지 않으려면 !를 사용합니다.

`<arg-hint>`

:   `<arg-hint>`를 지정하면, 인수를 받는 옵션의 도움말 출력에서 인수의 이름으로 사용됩니다. `<arg-hint>`는 첫 번째 공백에서 끝납니다. 여러 단어로 된 인수 힌트에서는 단어를 대시로 구분하는 것이 관례입니다.

줄의 나머지 부분은 공백을 제거한 뒤 옵션과 연결된 도움말로 사용됩니다.

빈 줄은 무시되며, 이 명세와 일치하지 않는 줄은 옵션 그룹 헤더로 사용됩니다(일부러 그런 줄을 만들려면 줄을 공백으로 시작하세요).

### 예제

```text
OPTS_SPEC="\
some-command [<options>] <args>...

some-command does foo and bar!
--
h,help!   show the help

foo       some nifty option --foo
bar=      some cool option --bar with an argument
baz=arg   another cool option --baz with a named argument
qux?path  qux may take a path argument but has meaning by itself

  An option group Header
C?        option C with an optional argument"

eval "$(echo "$OPTS_SPEC" | git rev-parse --parseopt -- "$@" || echo exit $?)"
```

### 사용법 텍스트

위 예시에서 "$@"가 `-h` 또는 `--help`이면 다음과 같은 사용법 텍스트가 표시됩니다.

```text
usage: some-command [<options>] <args>...

    some-command does foo and bar!

    -h, --help            show the help
    --[no-]foo            some nifty option --foo
    --[no-]bar ...        some cool option --bar with an argument
    --[no-]baz <arg>      another cool option --baz with a named argument
    --[no-]qux[=<path>]   qux may take a path argument but has meaning by itself

An option group Header
    -C[...]               option C with an optional argument
```

## SQ-QUOTE {#SQ_QUOTE}

`--sq-quote` 모드에서 *git rev-parse*는 `sh`(`1`)의 `eval`에 알맞은 한 줄을 표준 출력으로 내보냅니다. 이 줄은 `--sq-quote` 뒤에 오는 인수를 정규화하여 만듭니다. 인수를 인용하는 것 외에는 아무것도 하지 않습니다.

출력이 셸 인용되기 전에 *git rev-parse*가 명령 입력을 여전히 평소처럼 해석하게 하려면 `--sq` 옵션을 참고하세요.

### 예제

```text
$ cat >your-git-script.sh <<\EOF
#!/bin/sh
args=$(git rev-parse --sq-quote "$@")   # quote user-supplied arguments
command="git frotz -n24 $args"          # and use it inside a handcrafted
                                        # command line
eval "$command"
EOF

$ sh your-git-script.sh "a b'c"
```

## 예제

- 현재 커밋의 객체 이름을 출력합니다.

    ```text
    $ git rev-parse --verify HEAD
    ```

- $REV 셸 변수에 있는 리비전에서 커밋 객체 이름을 출력합니다.

    ```text
    $ git rev-parse --verify --end-of-options $REV^{commit}
    ```

    $REV가 비어 있거나 유효한 리비전이 아니면 오류로 종료됩니다.

- 위와 비슷합니다.

    ```text
    $ git rev-parse --default master --verify --end-of-options $REV
    ```

    다만 $REV가 비어 있으면 master의 커밋 객체 이름이 출력됩니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
