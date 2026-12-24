<!-- 원문: https://git-scm.com/docs/git-config | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-config(1)

## 이름

git-config - 저장소 또는 전역 옵션을 가져오고 설정하기

## 개요

```text
git config list [<file-option>] [<display-option>] [--includes]
git config get [<file-option>] [<display-option>] [--includes] [--all] [--regexp] [--value=<pattern>] [--fixed-value] [--default=<default>] [--url=<url>] <name>
git config set [<file-option>] [--type=<type>] [--all] [--value=<pattern>] [--fixed-value] <name> <value>
git config unset [<file-option>] [--all] [--value=<pattern>] [--fixed-value] <name>
git config rename-section [<file-option>] <old-name> <new-name>
git config remove-section [<file-option>] <name>
git config edit [<file-option>]
git config [<file-option>] --get-colorbool <name> [<stdout-is-tty>]
```

## 설명

이 명령으로 옵션을 조회/설정/교체/설정 해제할 수 있습니다. 이름은 실제로는 섹션과 키를 점으로 구분한 것이며, 값은 이스케이프됩니다.

`--append` 옵션을 사용하면 한 옵션에 여러 줄을 추가할 수 있습니다. 여러 줄에 나타날 수 있는 옵션을 업데이트하거나 설정 해제하려면 `--value=<pattern>`(`--fixed-value` 옵션이 주어지지 않는 한 확장 정규식)을 지정해야 합니다. 패턴과 일치하는 기존 값만 업데이트되거나 설정 해제됩니다. 패턴과 일치하지 **않는** 줄을 처리하려면 앞에 느낌표 하나를 붙이면 됩니다([예제](#EXAMPLES)도 참고). 단, 이는 `--fixed-value` 옵션을 사용하지 않을 때만 동작합니다.

`--type=<type>` 옵션은 들어오고 나가는 값이 주어진 &lt;type&gt; 에 따라 정규화될 수 있는지 확인하도록 *git config* 에 지시합니다. `--type=<type>`이 주어지지 않으면 정규화를 수행하지 않습니다. 호출자는 `--no-type`으로 기존 `--type` 지정자를 해제할 수 있습니다.

읽을 때는 기본적으로 시스템, 전역, 저장소 로컬 구성 파일에서 값을 읽으며, `--system`, `--global`, `--local`, `--worktree`, `--file <filename>` 옵션을 사용하여 해당 위치에서만 읽도록 명령에 지시할 수 있습니다([파일](#FILES) 참고).

쓸 때는 기본적으로 새 값을 저장소 로컬 구성 파일에 쓰며, `--system`, `--global`, `--worktree`, `--file <filename>` 옵션을 사용하여 해당 위치에 쓰도록 명령에 지시할 수 있습니다(`--local`이라고 지정할 수도 있지만 그것이 기본값입니다).

이 명령은 오류가 발생하면 0이 아닌 상태로 실패합니다. 종료 코드의 일부는 다음과 같습니다.

- 섹션이나 키가 잘못됨(ret=1)
- 섹션이나 이름이 제공되지 않음(ret=2)
- 구성 파일이 잘못됨(ret=3)
- 구성 파일에 쓸 수 없음(ret=4)
- 존재하지 않는 옵션을 설정 해제하려고 함(ret=5)
- 여러 줄이 일치하는 옵션을 설정 해제/설정하려고 함(ret=5)
- 잘못된 정규식을 사용하려고 함(ret=6)

성공하면 명령은 종료 코드 0을 반환합니다.

사용 가능한 모든 구성 변수의 목록은 `git help --config` 명령으로 얻을 수 있습니다.

## 명령

list

:   구성 파일에 설정된 모든 변수를 값과 함께 나열합니다.

get

:   지정한 키의 값을 내보냅니다. 구성에 키가 여러 번 있으면 마지막 값을 내보냅니다. `--all`을 지정하면 키와 연관된 모든 값을 내보냅니다. 키가 없으면 오류 코드 1을 반환합니다.

set

:   하나 이상의 구성 옵션에 값을 설정합니다. 기본적으로 이 명령은 다중 값 구성 옵션에 쓰는 것을 거부합니다. `--all`을 전달하면 모든 다중 값 구성 옵션을 새 값으로 교체하고, `--value=`는 값이 주어진 패턴과 일치하는 모든 구성 옵션을 교체합니다.

unset

:   하나 이상의 구성 옵션의 값을 설정 해제합니다. 기본적으로 이 명령은 다중 값 키를 설정 해제하는 것을 거부합니다. `--all`을 전달하면 모든 다중 값 구성 옵션을 설정 해제하고, `--value`는 값이 주어진 패턴과 일치하는 모든 구성 옵션을 설정 해제합니다.

rename-section

:   주어진 섹션의 이름을 새 이름으로 바꿉니다.

remove-section

:   주어진 섹션을 구성 파일에서 제거합니다.

edit

:   지정한 구성 파일을 수정할 편집기를 엽니다. `--system`, `--global`, `--local`(기본값), `--worktree`, `--file <config-file>` 중 하나입니다.

## 옵션 {#OPTIONS}

`--replace-all`

:   기본 동작은 최대 한 줄을 교체하는 것입니다. 이 옵션은 키(및 선택적으로 `--value=<pattern>`)와 일치하는 모든 줄을 교체합니다.

`--append`

:   기존 값을 바꾸지 않고 옵션에 새 줄을 추가합니다. `set`에서 *--value=^$* 를 제공하는 것과 같습니다.

--comment &lt;message&gt;

:   새로 추가되거나 수정된 줄의 끝에 주석을 덧붙입니다.

    `<message>`가 하나 이상의 공백과 그 뒤의 #으로 시작하면 그대로 사용합니다. #으로 시작하면 앞에 공백을 붙여서 사용합니다. 그 외의 경우에는 문자열 " # "(공백, 해시, 공백)을 앞에 붙입니다. 결과 문자열은 변수에 정의된 값 바로 뒤에 놓입니다. `<message>`에는 줄바꿈 문자가 들어갈 수 없습니다(여러 줄 주석은 허용되지 않습니다).

`--all`

:   `get`과 함께 사용하면 다중 값 키의 모든 값을 반환합니다.

`--regexp`

:   `get`과 함께 사용하면 이름을 정규식으로 해석합니다. 정규식 일치는 현재 대소문자를 구분하며, 섹션과 변수 이름은 소문자로 바뀌지만 하위 섹션 이름은 바뀌지 않는 정규화된 키를 대상으로 수행됩니다.

`--url=<URL>`

:   두 부분으로 된 &lt;name&gt; 을 &lt;section&gt;.&lt;key&gt; 로 지정하면, &lt;URL&gt; 부분이 주어진 URL과 가장 잘 일치하는 &lt;section&gt;.&lt;URL&gt;.&lt;key&gt; 의 값을 반환합니다(그런 키가 없으면 &lt;section&gt;.&lt;key&gt; 의 값을 대신 사용합니다). 이름으로 &lt;section&gt; 만 지정하면 섹션의 모든 키에 대해 이 작업을 수행하여 나열합니다. 값을 찾지 못하면 오류 코드 1을 반환합니다.

`--global`

:   옵션을 쓸 때: 저장소의 `.git/config` 대신 전역 `~/.gitconfig` 파일에 씁니다. `$XDG_CONFIG_HOME/git/config` 파일이 있고 `~/.gitconfig` 파일이 없으면 전자에 씁니다.

    옵션을 읽을 때: 사용 가능한 모든 파일이 아니라 전역 `~/.gitconfig`와 `$XDG_CONFIG_HOME/git/config`에서만 읽습니다.

    [파일](#FILES)도 참고하세요.

`--system`

:   옵션을 쓸 때: 저장소의 `.git/config` 대신 시스템 전체의 `$`(`prefix`)`/etc/gitconfig`에 씁니다.

    옵션을 읽을 때: 사용 가능한 모든 파일이 아니라 시스템 전체의 `$`(`prefix`)`/etc/gitconfig`에서만 읽습니다.

    [파일](#FILES)도 참고하세요.

`--local`

:   옵션을 쓸 때: 저장소의 `.git/config` 파일에 씁니다. 이것이 기본 동작입니다.

    옵션을 읽을 때: 사용 가능한 모든 파일이 아니라 저장소의 `.git/config`에서만 읽습니다.

    [파일](#FILES)도 참고하세요.

`--worktree`

:   `--local`과 비슷하지만 `extensions.worktreeConfig`가 활성화되어 있으면 `$GIT_DIR/config.worktree`에서 읽거나 그곳에 씁니다. 활성화되어 있지 않으면 `--local`과 같습니다. 주 작업 트리에서는 `$GIT_DIR`이 `$GIT_COMMON_DIR`과 같지만, 다른 작업 트리에서는 `$GIT_DIR/worktrees/<id>/` 형태입니다. `extensions.worktreeConfig`를 활성화하는 방법은 [git-worktree(1)](git-worktree.md)를 참고하세요.

-f &lt;config-file&gt;
--file &lt;config-file&gt;

:   옵션을 쓸 때: 저장소의 `.git/config` 대신 지정한 파일에 씁니다.

    옵션을 읽을 때: 사용 가능한 모든 파일이 아니라 지정한 파일에서만 읽습니다.

    [파일](#FILES)도 참고하세요.

--blob &lt;blob&gt;

:   `--file`과 비슷하지만 파일 대신 주어진 블롭을 사용합니다. 예를 들어 *master:.gitmodules* 를 사용하면 master 브랜치의 *.gitmodules* 파일에서 값을 읽을 수 있습니다. 블롭 이름을 표기하는 방법의 더 완전한 목록은 [gitrevisions(7)](gitrevisions.md)의 "리비전 지정하기" 절을 참고하세요.

`--value=<pattern>`
`--no-value`

:   `get`, `set`, `unset`과 함께 사용하면 `<pattern>`과 일치하는 것만 대상으로 합니다. `--fixed-value`가 주어지지 않는 한 패턴은 확장 정규식입니다.

    `<pattern>`을 해제하려면 `--no-value`를 사용하세요.

`--fixed-value`

:   `--value=<pattern>`과 함께 사용하면 `<pattern>`을 정규식이 아니라 정확한 문자열로 취급합니다. 이렇게 하면 일치하는 이름/값 쌍이 값이 `<pattern>`과 정확히 같은 것으로만 제한됩니다.

--type &lt;type&gt;

:   *git config* 는 모든 입력이나 출력이 주어진 유형 제약 조건에서 유효한지 확인하고, 나가는 값을 `<type>`의 정규 형식으로 정규화합니다.

    유효한 `<type>`은 다음과 같습니다.

    - *bool*: `true`, `yes`, `on`과 양수 값을 "true"로, `false`, `no`, `off`, `0` 값을 "false"로 정규화합니다.
    - *int*: 값을 단순한 10진수로 정규화합니다. 선택적 접미사 *k*, *m*, *g* 를 붙이면 입력 시 값에 1024, 1048576, 1073741824를 곱합니다.
    - *bool-or-int*: 위에서 설명한 *bool* 또는 *int* 에 따라 정규화합니다.
    - *path*: 앞의 `~`를 `$HOME`의 값으로, `~user`를 지정한 사용자의 홈 디렉터리로 확장하여 정규화합니다. 이 지정자는 값을 설정할 때는 효과가 없습니다(다만 명령줄에서 `git config section.variable ~/`를 사용하면 셸이 확장하게 할 수 있습니다).
    - *expiry-date*: 고정 또는 상대 날짜 문자열을 타임스탬프로 변환하여 정규화합니다. 이 지정자는 값을 설정할 때는 효과가 없습니다.
    - *color*: 값을 가져올 때는 ANSI 색상 이스케이프 시퀀스로 변환하여 정규화합니다. 값을 설정할 때는 주어진 값을 ANSI 색상으로 정규화할 수 있는지 확인하는 온전성 검사를 수행하지만, 값은 그대로 기록됩니다.

    명령이 `list` 모드이면 `--type <type>` 인수가 나열되는 각 구성 값에 적용됩니다. 값이 그 형식으로 파싱되지 않으면 목록에서 생략됩니다.

`--bool`
`--int`
`--bool-or-int`
`--path`
`--expiry-date`

:   유형 지정자를 선택하는 과거의 옵션입니다. 대신 `--type`(위 참고)을 사용하는 것이 좋습니다.

`--no-type`

:   이전에 설정한 유형 지정자가 있으면 해제합니다. 이 옵션은 가져온 변수를 정규화하지 않도록 *git config* 에 요청합니다. `--no-type`은 `--type=<type>` 또는 `--<type>`이 없으면 효과가 없습니다.

`-z`
`--null`

:   값이나 키를 출력하는 모든 옵션에서 값을 항상 (줄바꿈 대신) 널 문자로 끝냅니다. 키와 값 사이의 구분자로는 줄바꿈을 대신 사용합니다. 이렇게 하면 줄바꿈이 들어 있는 값 등에 혼동하지 않고 출력을 안전하게 파싱할 수 있습니다.

`--name-only`

:   `list` 또는 `get`에서 구성 변수의 이름만 출력합니다.

`--show-names`
`--no-show-names`

:   `get`과 함께 사용하면 값에 더해 구성 키를 표시합니다. `--url`이 주어지고 `<name>`에 하위 섹션이 없는 경우가 아니라면 기본값은 `--no-show-names`입니다.

`--show-origin`

:   조회한 모든 구성 옵션의 출력에 출처 유형(파일, 표준 입력, 블롭, 명령줄)과 실제 출처(구성 파일 경로, 참조, 해당하는 경우 블롭 ID)를 덧붙입니다.

`--show-scope`

:   조회한 모든 구성 옵션의 출력에 그 값의 범위(worktree, local, global, system, command)를 덧붙인다는 점에서 `--show-origin`과 비슷합니다.

--get-colorbool &lt;name&gt; [&lt;stdout-is-tty&gt;]

:   `<name>`(예: `color.diff`)의 색상 설정을 찾아 "true" 또는 "false"를 출력합니다. `<stdout-is-tty>`는 "true" 또는 "false"여야 하며, 구성이 "auto"일 때 고려됩니다. `<stdout-is-tty>`가 없으면 명령 자체의 표준 출력을 확인하여, 색상을 사용해야 하면 상태 0으로, 그렇지 않으면 상태 1로 종료합니다. `name`의 색상 설정이 정의되어 있지 않으면 명령은 `color.ui`를 대신 사용합니다.

`--includes`
`--no-includes`

:   값을 조회할 때 구성 파일의 `include.*` 지시문을 따릅니다. 특정 파일이 주어지면(예: `--file`, `--global` 등 사용) 기본값은 `off`이고, 모든 구성 파일을 검색할 때는 `on`입니다.

--default &lt;value&gt;

:   `get`을 사용할 때 요청한 변수를 찾지 못하면 &lt;value&gt; 가 그 변수에 할당된 값인 것처럼 동작합니다.

## 사용 중단된 모드

다음 모드는 하위 명령으로 대체되어 사용 중단되었습니다. 새 구문으로 옮겨 가는 것을 권장합니다.

*git config &lt;name&gt;*

:   `git config get <name>`으로 대체되었습니다.

*git config &lt;name&gt; &lt;value&gt; [&lt;value-pattern&gt;]*

:   `git config set [--value=<pattern>] <name> <value>`로 대체되었습니다.

`-l`
`--list`

:   `git config list`로 대체되었습니다.

--get &lt;name&gt; [&lt;value-pattern&gt;]

:   `git config get [--value=<pattern>] <name>`으로 대체되었습니다.

--get-all &lt;name&gt; [&lt;value-pattern&gt;]

:   `git config get [--value=<pattern>] --all <name>`으로 대체되었습니다.

--get-regexp &lt;name-regexp&gt;

:   `git config get --all --show-names --regexp <name-regexp>`로 대체되었습니다.

--get-urlmatch &lt;name&gt; &lt;URL&gt;

:   `git config get --url=<URL> <name>`으로 대체되었습니다.

--get-color &lt;name&gt; [&lt;default&gt;]

:   `git config get --type=color [--default=<default>] <name>`으로 대체되었습니다.

--add &lt;name&gt; &lt;value&gt;

:   `git config set --append <name> <value>`로 대체되었습니다.

--unset &lt;name&gt; [&lt;value-pattern&gt;]

:   `git config unset [--value=<pattern>] <name>`으로 대체되었습니다.

--unset-all &lt;name&gt; [&lt;value-pattern&gt;]

:   `git config unset [--value=<pattern>] --all <name>`으로 대체되었습니다.

--rename-section &lt;old-name&gt; &lt;new-name&gt;

:   `git config rename-section <old-name> <new-name>`으로 대체되었습니다.

--remove-section &lt;name&gt;

:   `git config remove-section <name>`으로 대체되었습니다.

`-e`
`--edit`

:   `git config edit`로 대체되었습니다.

## 구성

`pager.config`는 구성을 나열할 때, 즉 여러 결과를 반환할 수 있는 `list`나 `get`을 사용할 때만 적용됩니다. 기본값은 페이저를 사용하는 것입니다.

## 파일 {#FILES}

기본적으로 *git config* 는 여러 파일에서 구성 옵션을 읽습니다.

`$(prefix)/etc/gitconfig`

:   시스템 전체 구성 파일입니다.

`$XDG_CONFIG_HOME/git/config`
~/.gitconfig

:   사용자별 구성 파일입니다. XDG_CONFIG_HOME 환경 변수가 설정되어 있지 않거나 비어 있으면 $HOME/.config/ 를 $XDG_CONFIG_HOME으로 사용합니다.

    이를 "전역" 구성 파일이라고도 합니다. 두 파일이 모두 있으면 위에 나온 순서대로 두 파일을 모두 읽습니다.

`$GIT_DIR/config`

:   저장소별 구성 파일입니다.

`$GIT_DIR/config.worktree`

:   선택 사항이며 $GIT_DIR/config에 `extensions.worktreeConfig`가 있을 때만 검색됩니다.

`-c` 옵션을 사용하여 git 명령을 실행할 때 추가 구성 매개변수를 제공할 수도 있습니다. 자세한 내용은 [git(1)](git.md)을 참고하세요.

사용 가능한 이 모든 파일에서 옵션을 읽습니다. 전역 또는 시스템 전체 구성 파일이 없거나 읽을 수 없으면 무시됩니다. 저장소 구성 파일이 없거나 읽을 수 없으면 *git config* 는 0이 아닌 오류 코드로 종료합니다. 파일을 읽을 수 없으면 오류 메시지가 표시되지만, 파일이 없으면 표시되지 않습니다.

파일은 위에 나온 순서대로 읽으며, 마지막으로 찾은 값이 앞서 읽은 값보다 우선합니다. 여러 값을 받는 경우에는 모든 파일에 있는 키의 모든 값이 사용됩니다.

기본적으로 옵션은 저장소별 구성 파일에만 기록됩니다. 이는 `set`과 `unset` 같은 옵션에도 영향을 줍니다. ***git config* 는 한 번에 하나의 파일만 변경합니다**.

`--file` 옵션으로 파일 경로를 지정하거나 `--system`, `--global`, `--local`, `--worktree`로 구성 범위를 지정하여 읽거나 쓸 구성 출처를 제한할 수 있습니다. 자세한 내용은 위의 [옵션](#OPTIONS)을 참고하세요.

## 범위 {#SCOPES}

각 구성 출처는 구성 범위에 속합니다. 범위는 다음과 같습니다.

system

:   $(prefix)/etc/gitconfig

global

:   $XDG_CONFIG_HOME/git/config

    ~/.gitconfig

local

:   $GIT_DIR/config

worktree

:   $GIT_DIR/config.worktree

command

:   GIT_CONFIG\_{COUNT,KEY,VALUE} 환경 변수(아래 [환경](#ENVIRONMENT) 참고)

    `-c` 옵션

*command* 를 제외한 각 범위는 명령줄 옵션 `--system`, `--global`, `--local`, `--worktree`에 대응합니다.

옵션을 읽을 때 범위를 지정하면 그 범위의 파일에서만 옵션을 읽습니다. 옵션을 쓸 때 범위를 지정하면 (저장소별 구성 파일 대신) 그 범위의 파일에 씁니다. 전체 설명은 위의 [옵션](#OPTIONS)을 참고하세요.

대부분의 구성 옵션은 어느 범위에 정의되었는지와 관계없이 적용되지만, 일부 옵션은 특정 범위에서만 적용됩니다. 전체 내용은 해당 옵션의 문서를 참고하세요.

### 보호된 구성(protected configuration)

보호된 구성은 *system*, *global*, *command* 범위를 가리킵니다. 보안상의 이유로 특정 옵션은 보호된 구성에 지정했을 때만 적용되고 그렇지 않으면 무시됩니다.

Git은 이 범위를 사용자나 신뢰할 수 있는 관리자가 제어하는 것으로 취급합니다. 이 범위를 제어하는 공격자는 Git을 사용하지 않고도 상당한 피해를 줄 수 있으므로, 사용자의 환경이 공격자로부터 이 범위를 보호한다고 가정하기 때문입니다.

## 환경 {#ENVIRONMENT}

GIT_CONFIG_GLOBAL
GIT_CONFIG_SYSTEM

:   전역 또는 시스템 수준 구성 대신 주어진 파일에서 구성을 가져옵니다. 자세한 내용은 [git(1)](git.md)을 참고하세요.

GIT_CONFIG_NOSYSTEM

:   시스템 전체의 $(prefix)/etc/gitconfig 파일에서 설정을 읽는 것을 건너뛸지 여부입니다. 자세한 내용은 [git(1)](git.md)을 참고하세요.

[파일](#FILES)도 참고하세요.

GIT_CONFIG_COUNT
GIT_CONFIG_KEY\_&lt;n&gt;
GIT_CONFIG_VALUE\_&lt;n&gt;

:   GIT_CONFIG_COUNT를 양수로 설정하면 그 수까지의 모든 환경 변수 쌍 GIT_CONFIG_KEY\_&lt;n&gt; 과 GIT_CONFIG_VALUE\_&lt;n&gt; 이 프로세스의 런타임 구성에 추가됩니다. 구성 쌍의 인덱스는 0부터 시작합니다. 누락된 키나 값은 오류로 처리됩니다. 빈 GIT_CONFIG_COUNT는 GIT_CONFIG_COUNT=0과 같게 취급되어 어떤 쌍도 처리하지 않습니다. 이 환경 변수는 구성 파일의 값을 재정의하지만, `git -c`로 전달된 명시적 옵션에 의해 재정의됩니다.

    이는 스크립트를 작성할 때처럼 공통 구성으로 여러 git 명령을 실행하고 싶지만 구성 파일에 의존할 수 없는 경우에 유용합니다.

GIT_CONFIG

:   `git config`에 `--file` 옵션이 제공되지 않으면 `GIT_CONFIG`가 지정한 파일을 `--file`로 제공된 것처럼 사용합니다. 이 변수는 다른 Git 명령에는 효과가 없으며, 대부분 과거와의 호환성을 위한 것입니다. 일반적으로 `--file` 옵션 대신 사용할 이유가 없습니다.

## 예제 {#EXAMPLES}

.git/config가 다음과 같다고 합시다.

```text
#
# This is the config file, and
# a '#' or ';' character indicates
# a comment
#

; core variables
[core]
        ; Don't trust file modes
        filemode = false

; Our diff algorithm
[diff]
        external = /usr/local/bin/diff-wrapper
        renames = true

; Proxy settings
[core]
        gitproxy=proxy-command for kernel.org
        gitproxy=default-proxy ; for all the rest

; HTTP
[http]
        sslVerify
[http "https://weak.example.com"]
        sslVerify = false
        cookieFile = /tmp/cookie.txt
```

다음과 같이 filemode를 true로 설정할 수 있습니다.

```text
% git config set core.filemode true
```

가상의 프록시 명령 항목에는 어떤 URL에 적용되는지 구별하기 위한 접미사가 실제로 붙어 있습니다. kernel.org의 항목을 "ssh"로 바꾸는 방법은 다음과 같습니다.

```text
% git config set --value='for kernel.org$' core.gitproxy '"ssh" for kernel.org'
```

이렇게 하면 kernel.org의 키/값 쌍만 교체됩니다.

renames 항목을 삭제하려면 다음과 같이 합니다.

```text
% git config unset diff.renames
```

(위의 core.gitproxy 같은) 다중 값 변수의 항목을 삭제하려면 정확히 한 줄의 값과 일치하는 정규식을 제공해야 합니다.

주어진 키의 값을 조회하려면 다음과 같이 합니다.

```text
% git config get core.filemode
```

다중 값 변수를 조회하려면 다음과 같이 합니다.

```text
% git config get --value="for kernel.org$" core.gitproxy
```

다중 값 변수의 모든 값을 알고 싶다면 다음과 같이 합니다.

```text
% git config get --all --show-names core.gitproxy
```

위험을 감수하고 싶다면 다음과 같이 **모든** core.gitproxy를 새 값으로 교체할 수 있습니다.

```text
% git config set --all core.gitproxy ssh
```

그러나 정말로 기본 프록시의 줄, 즉 "for …" 접미사가 없는 줄만 교체하고 싶다면 다음과 같이 하세요.

```text
% git config set --value='! for ' core.gitproxy ssh
```

실제로 느낌표가 있는 값만 일치시키려면 다음과 같이 해야 합니다.

```text
% git config set --value='[!]' section.key value
```

기존 프록시를 바꾸지 않고 새 프록시를 추가하려면 다음을 사용합니다.

```text
% git config set --append core.gitproxy '"proxy-command" for example.com'
```

스크립트에서 구성의 사용자 지정 색상을 사용하는 예제입니다.

```text
#!/bin/sh
WS=$(git config get --type=color --default="blue reverse" color.diff.whitespace)
RESET=$(git config get --type=color --default="reset" "")
echo "${WS}your whitespace color or blue reverse${RESET}"
```

`https://weak.example.com`의 URL에서는 `http.sslVerify`가 false로 설정되고, 그 밖의 모든 URL에서는 `true`로 설정됩니다.

```text
% git config get --type=bool --url=https://good.example.com http.sslverify
true
% git config get --type=bool --url=https://weak.example.com http.sslverify
false
% git config get --url=https://weak.example.com http
http.cookieFile /tmp/cookie.txt
http.sslverify false
```

## 구성 파일

Git 구성 파일에는 Git 명령의 동작에 영향을 주는 여러 변수가 들어 있습니다. 각 저장소의 `.git/config` 파일과 선택적으로 `config.worktree` 파일([git-worktree(1)](git-worktree.md)의 "구성 파일" 절 참고)은 그 저장소의 구성을 저장하는 데 사용되며, `$HOME/.gitconfig`는 `.git/config` 파일의 대체 값으로 쓰이는 사용자별 구성을 저장하는 데 사용됩니다. `/etc/gitconfig` 파일은 시스템 전체의 기본 구성을 저장하는 데 사용할 수 있습니다.

구성 변수는 Git의 저수준 명령과 사용자용 명령이 모두 사용합니다. 변수는 섹션으로 나뉘며, 완전한 변수 이름에서 점으로 구분된 마지막 부분이 변수 자체의 이름이고 마지막 점 앞의 모든 부분이 섹션 이름입니다. 변수 이름은 대소문자를 구분하지 않고, 영숫자 문자와 `-`만 허용하며, 알파벳 문자로 시작해야 합니다. 일부 변수는 여러 번 나타날 수 있는데, 이런 변수를 다중 값 변수라고 합니다.

### 구문

구문은 꽤 유연하고 관대합니다. 여기서 스페이스 문자(SP)와 가로 탭(HT)을 뜻하는 공백 문자는 대부분 무시됩니다. *#* 과 *;* 문자는 줄 끝까지 이어지는 주석을 시작합니다. 빈 줄은 무시됩니다.

파일은 섹션과 변수로 이루어집니다. 섹션은 대괄호로 묶인 섹션 이름으로 시작하여 다음 섹션이 시작될 때까지 이어집니다. 섹션 이름은 대소문자를 구분하지 않습니다. 섹션 이름에는 영숫자 문자, `-`, . 만 사용할 수 있습니다. 각 변수는 어떤 섹션에 속해야 하므로, 변수를 처음 설정하기 전에 섹션 헤더가 있어야 합니다.

섹션은 하위 섹션으로 더 나눌 수 있습니다. 하위 섹션을 시작하려면 아래 예와 같이 섹션 헤더에서 섹션 이름과 공백으로 구분하여 하위 섹션 이름을 큰따옴표로 묶어 넣습니다.

```text
        [section "subsection"]
```

하위 섹션 이름은 대소문자를 구분하며 줄바꿈과 널 바이트를 제외한 모든 문자를 포함할 수 있습니다. 큰따옴표 " 와 백슬래시는 각각 `\`" 와 `\\`로 이스케이프하여 포함할 수 있습니다. 다른 문자 앞의 백슬래시는 읽을 때 제거됩니다. 예를 들어 `\t`는 `t`로, `\0`은 `0`으로 읽힙니다. 섹션 헤더는 여러 줄에 걸칠 수 없습니다. 변수는 섹션에 직접 속하거나 주어진 하위 섹션에 속할 수 있습니다. [`section` "subsection"] 이 있을 때 [`section`]도 둘 수 있지만, 반드시 그래야 하는 것은 아닙니다.

사용 중단된 [`section.subsection`] 구문도 있습니다. 이 구문에서는 하위 섹션 이름이 소문자로 변환되며 비교할 때도 대소문자를 구분합니다. 이 하위 섹션 이름에는 섹션 이름과 같은 제한이 적용됩니다.

그 밖의 모든 줄(그리고 섹션 헤더 뒤의 나머지 부분)은 *name = value* 형식(또는 변수가 불리언 "true"임을 나타내는 축약형인 *name*)으로 변수를 설정하는 것으로 인식됩니다. 변수 이름은 대소문자를 구분하지 않고, 영숫자 문자와 `-`만 허용하며, 알파벳 문자로 시작해야 합니다.

`name`, `=`, `value`를 둘러싼 공백 문자는 버려집니다. *value* 안쪽의 공백 문자는 그대로 유지됩니다. # 또는 ; 로 시작하여 줄 끝까지 이어지는 주석은 버려집니다. 값을 정의하는 줄은 백슬래시(`\`)로 끝내어 다음 줄로 이어 쓸 수 있으며, 백슬래시와 줄 끝 문자는 버려집니다.

`value`의 앞뒤에 공백 문자가 있어야 한다면 큰따옴표(")로 묶어야 합니다. 큰따옴표 안에서는 큰따옴표(")와 백슬래시(`\`) 문자를 이스케이프해야 합니다. " 에는 `\`" 를, `\`에는 `\\`를 사용하세요.

(`\`" 와 `\\` 외에) 다음 이스케이프 시퀀스가 인식됩니다. `\n`은 줄바꿈 문자(NL), `\t`는 가로 탭(HT, TAB), `\b`는 백스페이스(BS)입니다. 다른 문자 이스케이프 시퀀스(8진수 이스케이프 시퀀스 포함)는 유효하지 않습니다.

### 포함(include)

`include`와 `includeIf` 섹션을 사용하면 다른 출처의 구성 지시문을 포함할 수 있습니다. 두 섹션의 동작은 서로 같지만, `includeIf` 섹션은 조건이 참으로 평가되지 않으면 무시될 수 있다는 점이 다릅니다. 아래의 "조건부 포함"을 참고하세요.

특수 변수 `include.path`(또는 `includeIf.*.path`)를 포함할 파일의 이름으로 설정하면 한 구성 파일에서 다른 구성 파일을 포함할 수 있습니다. 이 변수는 경로 이름을 값으로 받으며 물결표 확장이 적용됩니다. 이 변수는 여러 번 지정할 수 있습니다.

포함된 파일의 내용은 include 지시문의 위치에 있었던 것처럼 즉시 삽입됩니다. 변수의 값이 상대 경로이면 include 지시문이 있는 구성 파일을 기준으로 한 경로로 간주합니다. 아래의 예제를 참고하세요.

### 조건부 포함

`includeIf.<condition>.path` 변수를 포함할 파일의 이름으로 설정하면 한 구성 파일에서 다른 구성 파일을 조건부로 포함할 수 있습니다.

조건은 키워드로 시작하고 그 뒤에 콜론과, 형식과 의미가 키워드에 따라 달라지는 데이터가 옵니다. 지원되는 키워드는 다음과 같습니다.

`gitdir`

:   키워드 `gitdir`과 콜론 뒤에 오는 데이터를 글로브 패턴으로 사용합니다. .git 디렉터리의 위치가 패턴과 일치하면 포함 조건이 충족됩니다.

    .git 위치는 자동으로 탐색되거나 `$GIT_DIR` 환경 변수에서 올 수 있습니다. 저장소가 .git 파일을 통해 자동으로 탐색되면(예: 서브모듈이나 연결된 워크트리) .git 위치는 .git 파일이 있는 곳이 아니라 .git 디렉터리가 있는 최종 위치입니다.

    패턴에는 표준 글로브 와일드카드와, 여러 경로 구성 요소와 일치할 수 있는 추가 와일드카드 `**/`와 `/**`를 사용할 수 있습니다. 자세한 내용은 [gitignore(5)](gitignore.md)를 참고하세요. 편의를 위해 다음이 적용됩니다.

    - 패턴이 `~/`로 시작하면 `~`는 환경 변수 `HOME`의 내용으로 대체됩니다.
    - 패턴이 .`/`로 시작하면 현재 구성 파일이 들어 있는 디렉터리로 대체됩니다.
    - 패턴이 `~/`, .`/`, `/` 중 어느 것으로도 시작하지 않으면 `**/`가 자동으로 앞에 붙습니다. 예를 들어 패턴 `foo/bar`는 `**/foo/bar`가 되어 `/any/path/to/foo/bar`와 일치합니다.
    - 패턴이 `/`로 끝나면 `**`가 자동으로 추가됩니다. 예를 들어 패턴 `foo/`는 `foo/**`가 됩니다. 즉, "foo"와 그 안의 모든 것과 재귀적으로 일치합니다.

`gitdir/i`

:   대소문자를 구분하지 않고 일치시킨다는 점(예: 대소문자를 구분하지 않는 파일 시스템)을 제외하면 `gitdir`과 같습니다.

`worktree`

:   키워드 `worktree`와 콜론 뒤에 오는 데이터를 글로브 패턴으로 사용합니다. 현재 워크트리의 작업 디렉터리가 패턴과 일치하면 포함 조건이 충족됩니다.

    워크트리 위치는 (`git rev-parse --show-toplevel`이 반환하는) 파일이 체크아웃된 경로입니다. 이는 `.git` 디렉터리 경로와 일치시키는 `gitdir`과 다릅니다. 연결된 워크트리에서 워크트리 경로는 주 저장소의 `.git` 디렉터리가 아니라 그 워크트리의 파일이 있는 디렉터리입니다.

    패턴은 `gitdir`과 같은 글로브 구문(`~/`, .`/`, `**/`, 끝의 `/`를 이용한 접두사 일치 포함)을 사용합니다. 이 조건은 (워크트리가 없는) 베어 저장소에서는 결코 일치하지 않습니다.

    `gitdir`과 달리 `worktree` 조건은 현재 realpath로 해석된 워크트리 위치와만 일치합니다. 심볼릭 링크를 통해 작업 트리에 들어간 경우 심볼릭 링크 표기를 사용한 패턴은 일치하지 않을 수 있으므로 대신 실제 경로를 사용하세요.

    이는 작업 트리가 파일 시스템의 어디에 있는지에 따라 구성을 적용하고 싶을 때 유용합니다. 예를 들어 같은 프로젝트에 개인 자격과 직원 자격으로 모두 참여하는 기여자는 워크트리가 어느 디렉터리 아래에 체크아웃되었는지에 따라 서로 다른 `user.name`과 `user.email` 값을 사용할 수 있습니다.

    ```text
    [includeIf "worktree:/home/user/work/"]
        path = ~/.config/git/work.inc
    [includeIf "worktree:/home/user/personal/"]
        path = ~/.config/git/personal.inc
    ```

    `extensions.worktreeConfig`([git-worktree(1)](git-worktree.md) 참고)도 워크트리별 구성을 지원하지만, 이는 각 저장소의 `.git/config.worktree` 파일에 구성을 저장하며 각 워크트리 안에서 개별적으로 `git config --worktree`를 실행해야 합니다. 반면 `includeIf` "worktree:`...`" 는 전역 또는 시스템 수준 구성 파일(예: `~/.config/git/config`)에 한 번만 설정하면 워크트리 위치에 따라 모든 저장소에 한꺼번에 적용됩니다.

`worktree/i`

:   대소문자를 구분하지 않고 일치시킨다는 점(예: 대소문자를 구분하지 않는 파일 시스템)을 제외하면 `worktree`와 같습니다.

`onbranch`

:   키워드 `onbranch`와 콜론 뒤에 오는 데이터는 표준 글로브 와일드카드와, 여러 경로 구성 요소와 일치할 수 있는 추가 와일드카드 `**/`와 `/**`가 있는 패턴으로 간주합니다. 현재 체크아웃된 브랜치의 이름이 패턴과 일치하는 워크트리에 있으면 포함 조건이 충족됩니다.

    패턴이 `/`로 끝나면 `**`가 자동으로 추가됩니다. 예를 들어 패턴 `foo/`는 `foo/**`가 됩니다. 즉, `foo/`로 시작하는 모든 브랜치와 일치합니다. 브랜치가 계층적으로 구성되어 있고 그 계층의 모든 브랜치에 구성을 적용하고 싶을 때 유용합니다.

`hasconfig:remote.*.url`

:   이 키워드와 콜론 뒤에 오는 데이터는 표준 글로브 와일드카드와, 여러 구성 요소와 일치할 수 있는 추가 와일드카드 `**/`와 `/**`가 있는 패턴으로 간주합니다. 이 키워드가 처음 나타나면 (값을 적용하지 않은 채) 나머지 구성 파일에서 원격 URL을 검색합니다. 이 패턴과 일치하는 원격 URL이 하나라도 있으면 포함 조건이 충족됩니다.

    이 옵션으로 (직접 또는 간접적으로) 포함된 파일에는 원격 URL이 들어 있을 수 없습니다.

    다른 includeIf 조건과 달리 이 조건을 해석하려면 조건을 읽는 시점에는 아직 알 수 없는 정보가 필요합니다. 일반적인 사용 사례는 이 옵션이 시스템 수준이나 전역 수준 구성에 있고 원격 URL은 로컬 수준 구성에 있는 경우입니다. 그래서 이 조건을 해석할 때 앞서 검색해야 합니다. 포함될 가능성이 있는 파일이 그 파일의 포함 여부에 영향을 줄 수 있는 닭과 달걀의 문제를 피하기 위해, Git은 이러한 파일이 조건의 해석에 영향을 주지 못하게 하여(즉, 원격 URL을 선언하지 못하게 하여) 순환을 끊습니다.

    이 키워드의 이름은 더 많은 변수 기반 포함 조건을 지원하는 명명 체계와의 향후 호환성을 위한 것이지만, 현재 Git은 위에서 설명한 정확한 키워드만 지원합니다.

`hostname`

:   키워드 `hostname:` 뒤에 오는 데이터는 표준 글로브 와일드카드가 있는 패턴으로 간주합니다. 컴퓨터의 호스트 이름이 패턴과 일치하면 포함 조건이 충족됩니다.

    시스템 구성에 따라 일치에 사용되는 호스트 이름은 짧은 이름(예: "myhost")이거나 정규화된 도메인 이름("myhost.example.com")일 수 있습니다. Git이 사용하는 호스트 이름을 보려면 `git var GIT_HOSTNAME`을 실행하세요([git-var(1)](git-var.md) 참고).

`gitdir`과 `gitdir/i`를 통한 일치에 대해 몇 가지 더 알아 둘 점은 다음과 같습니다.

- `$GIT_DIR`의 심볼릭 링크는 일치시키기 전에 해석되지 않습니다.
- `$GIT_DIR` 밖에서는 경로의 심볼릭 링크 버전과 realpath 버전이 모두 일치합니다. 예를 들어 ~/git이 /mnt/storage/git을 가리키는 심볼릭 링크이면 `gitdir:~/git`과 `gitdir:/mnt/storage/git`이 모두 일치합니다.

    이 기능이 v2.13.0에서 처음 출시되었을 때는 그렇지 않았으며 realpath 버전만 일치했습니다. 이 기능의 최초 릴리스와 호환되어야 하는 구성은 realpath 버전만 지정하거나 두 버전을 모두 지정해야 합니다.

- "../"는 특별하지 않으며 문자 그대로 일치하는데, 이는 원하는 동작이 아닐 가능성이 큽니다.

### 예제

```text
# Core variables
[core]
        ; Don't trust file modes
        filemode = false

# Our diff algorithm
[diff]
        external = /usr/local/bin/diff-wrapper
        renames = true

[branch "devel"]
        remote = origin
        merge = refs/heads/devel

# Proxy settings
[core]
        gitProxy="ssh" for "kernel.org"
        gitProxy=default-proxy ; for the rest

[include]
        path = /path/to/foo.inc ; include by absolute path
        path = foo.inc ; find "foo.inc" relative to the current file
        path = ~/foo.inc ; find "foo.inc" in your `$HOME` directory

; include if $GIT_DIR is /path/to/foo/.git
[includeIf "gitdir:/path/to/foo/.git"]
        path = /path/to/foo.inc

; include for all repositories inside /path/to/group
[includeIf "gitdir:/path/to/group/"]
        path = /path/to/foo.inc

; include for all repositories inside $HOME/to/group
[includeIf "gitdir:~/to/group/"]
        path = /path/to/foo.inc

; include if the worktree is at /path/to/project-build
[includeIf "worktree:/path/to/project-build"]
        path = build-config.inc

; include for all worktrees inside /path/to/group
[includeIf "worktree:/path/to/group/"]
        path = group-config.inc

; relative paths are always relative to the including
; file (if the condition is true); their location is not
; affected by the condition
[includeIf "gitdir:/path/to/group/"]
        path = foo.inc

; include only if we are in a worktree where foo-branch is
; currently checked out
[includeIf "onbranch:foo-branch"]
        path = foo.inc

; include only if a remote with the given URL exists (note
; that such a URL may be provided later in a file or in a
; file read after this file is read, as seen in this example)
[includeIf "hasconfig:remote.*.url:https://example.com/**"]
        path = foo.inc
[remote "origin"]
        url = https://example.com/git

; include only if the hostname of the machine matches some-hostname
[includeIf "hostname:some-hostname"]
        path = foo.inc
```

### 값

많은 변수의 값은 단순한 문자열로 취급되지만, 특정 유형의 값을 받는 변수도 있으며 그 값을 표기하는 규칙이 있습니다.

boolean

:   변수가 불리언 값을 받는다고 할 때 *true* 와 *false* 에 대해 많은 동의어를 받아들이며, 이들은 모두 대소문자를 구분하지 않습니다.

    true

    :   불리언 참 리터럴은 `yes`, `on`, `true`, `1`입니다. 또한 `= <value>` 없이 정의된 변수도 참으로 간주합니다.

    false

    :   불리언 거짓 리터럴은 `no`, `off`, `false`, `0`과 빈 문자열입니다.

    `--type=bool` 유형 지정자를 사용하여 값을 정규 형식으로 변환할 때 *git config* 는 출력이 (소문자로 표기된) "true" 또는 "false"가 되도록 합니다.

integer

:   여러 크기를 지정하는 많은 변수의 값에는 `k`, `M`,… 접미사를 붙여 "숫자에 1024를 곱함", "1024x1024를 곱함" 등을 나타낼 수 있습니다.

color

:   색상을 받는 변수의 값은 색상(최대 두 개, 하나는 전경, 하나는 배경)과 어트리뷰트(원하는 만큼)를 공백으로 구분한 목록입니다.

    허용되는 기본 색상은 `normal`, `black`, `red`, `green`, `yellow`, `blue`, `magenta`, `cyan`, `white`, `default`입니다. 첫 번째로 지정한 색상이 전경이고 두 번째가 배경입니다. `normal`과 `default`를 제외한 모든 기본 색상에는 `brightred`처럼 색상 앞에 `bright`를 붙여 지정할 수 있는 밝은 변형이 있습니다.

    색상 `normal`은 색상을 바꾸지 않습니다. 빈 문자열과 같지만, 배경색만 지정할 때 전경색으로 사용할 수 있습니다(예: "normal red").

    색상 `default`는 색상을 터미널 기본값으로 명시적으로 재설정합니다. 예를 들어 지워진 배경을 지정할 때 사용합니다. 터미널마다 다르지만 이는 보통 "white black"으로 설정하는 것과 같지 않습니다.

    색상은 0에서 255 사이의 숫자로도 지정할 수 있으며, 이 경우 ANSI 256색 모드를 사용합니다(단, 모든 터미널이 이를 지원하는 것은 아닙니다). 터미널이 지원한다면 #ff0ab3처럼 24비트 RGB 값을 16진수로 지정하거나, 24비트 색상 #ff11bb와 같은 #f1b처럼 12비트 RGB 값을 지정할 수도 있습니다.

    허용되는 어트리뷰트는 `bold`, `dim`, `ul`, `blink`, `reverse`, `italic`, `strike`(줄을 그어 지운, 즉 "취소선" 글자)입니다. 색상에 대한 어트리뷰트의 위치(앞, 뒤, 사이)는 상관없습니다. 특정 어트리뷰트는 앞에 `no` 또는 `no-`를 붙여 끌 수 있습니다(예: `noreverse`, `no-ul` 등).

    의사 어트리뷰트 `reset`은 지정한 색상을 적용하기 전에 모든 색상과 어트리뷰트를 재설정합니다. 예를 들어 `reset green`은 활성 어트리뷰트 없이 녹색 전경과 기본 배경이 됩니다.

    빈 색상 문자열은 아무런 색상 효과도 내지 않습니다. 색상을 완전히 비활성화하지 않고 특정 요소에만 색을 입히지 않을 때 사용할 수 있습니다.

    git에 미리 정의된 색상 슬롯에서는 색상이 적용된 출력의 각 항목이 시작될 때 어트리뷰트가 재설정되도록 되어 있습니다. 따라서 `color.decorate.branch`를 `black`으로 설정하면, 같은 출력 줄의 바로 앞 항목(예: `log --decorate` 출력에서 브랜치 이름 목록 앞의 여는 괄호)이 `bold`나 다른 어트리뷰트로 칠해지도록 설정되어 있더라도 그 브랜치 이름은 일반 `black`으로 칠해집니다. 그러나 사용자 정의 로그 형식에서는 더 복잡하고 계층적인 색상 적용을 할 수 있으며, 이때 부정 형태가 유용할 수 있습니다.

pathname

:   경로 이름 값을 받는 변수에는 "`~/`" 또는 "`~user/`"로 시작하는 문자열을 지정할 수 있으며, 그런 문자열에는 일반적인 물결표 확장이 적용됩니다. `~/`는 `$HOME`의 값으로, `~user/`는 지정한 사용자의 홈 디렉터리로 확장됩니다.

    경로가 `%`(`prefix`)`/`로 시작하면 나머지 부분은 Git의 "런타임 접두사"를 기준으로 한, 즉 Git 자체가 설치된 위치를 기준으로 한 경로로 해석됩니다. 예를 들어 `%`(`prefix`)`/bin/`은 Git 실행 파일 자체가 있는 디렉터리를 가리킵니다. Git이 런타임 접두사 지원 없이 컴파일되었다면 컴파일 시 지정된 접두사로 대체됩니다. 드물지만 확장되지 *않아야* 하는 리터럴 경로를 지정해야 한다면 .`/%`(`prefix`)`/bin`처럼 앞에 .`/`를 붙여야 합니다.

    앞에 `:`(`optional`)이 붙어 있으면, 지정한 경로가 존재하지 않을 때 구성 변수가 존재하지 않는 것으로 취급됩니다.

### 변수

이 목록은 포괄적이지 않으며 반드시 완전한 것도 아닙니다. 명령별 변수에 대한 더 자세한 설명은 해당 매뉴얼 페이지에서 찾을 수 있습니다.

다른 git 관련 도구도 자체 변수를 사용할 수 있으며 실제로 사용합니다. 직접 만든 도구에서 사용할 새 변수를 만들 때는 이름이 Git 자체나 다른 인기 있는 도구가 사용하는 이름과 충돌하지 않는지 확인하고 문서에 설명하세요.

`add.ignoreErrors`
`add.ignore-errors` (사용 중단)

:   색인 오류로 일부 파일을 추가할 수 없을 때에도 계속 파일을 추가하도록 `git add`에 지시합니다. [git-add(1)](git-add.md)의 `--ignore-errors` 옵션과 동등합니다. `add.ignore-errors`는 구성 변수의 일반적인 명명 관례를 따르지 않으므로 사용 중단되었습니다.

advice.\*

:   이 변수들은 새 사용자를 돕기 위한 여러 선택적 도움말 메시지를 제어합니다. 구성하지 않으면 Git은 메시지와 함께 그 메시지를 표시하지 않게 하는 방법을 알려 줍니다. 해당 변수를 `false`로 설정하면 문제를 이해했으며 특정 도움말 메시지가 더 이상 필요하지 않다고 Git에 알릴 수 있습니다.

    이 메시지는 사용자를 돕기 위한 것이므로 표준 오류로 출력됩니다. Git을 하위 프로세스로 실행하는 도구에 이 메시지가 방해가 된다면 환경에 `GIT_ADVICE=0`을 설정하여 모든 조언 메시지를 표시하지 않게 할 수 있습니다.

    addEmbeddedRepo

    :   사용자가 실수로 git 저장소 안에 다른 git 저장소를 추가하면 표시됩니다.

    addEmptyPathspec

    :   사용자가 pathspec 매개변수를 제공하지 않고 `git add`를 실행하면 표시됩니다.

    addIgnoredFile

    :   사용자가 무시된 파일을 인덱스에 추가하려고 하면 표시됩니다.

    amWorkDir

    :   [git-am(1)](git-am.md)이 패치 파일을 적용하지 못할 때 파일의 위치를 알려 주기 위해 표시됩니다.

    ambiguousFetchRefspec

    :   여러 원격 저장소의 페치 refspec이 같은 원격 추적 브랜치 네임스페이스에 매핑되어 브랜치 추적 설정이 실패하면 표시됩니다.

    checkoutAmbiguousRemoteBranchName

    :   인수가 모호하지 않았다면 원격 추적 브랜치가 체크아웃되었을 상황에서, [git-checkout(1)](git-checkout.md)과 [git-switch(1)](git-switch.md)의 인수가 둘 이상의 원격 저장소에 있는 원격 추적 브랜치로 모호하게 해석되면 표시됩니다. 이 조언이 출력될 일부 상황에서 특정 원격 저장소를 기본으로 사용하도록 설정하는 방법은 `checkout.defaultRemote` 구성 변수를 참고하세요.

    commitBeforeMerge

    :   [git-merge(1)](git-merge.md)가 로컬 변경 사항을 덮어쓰지 않기 위해 병합을 거부하면 표시됩니다.

    detachedHead

    :   사용자가 [git-switch(1)](git-switch.md)나 [git-checkout(1)](git-checkout.md)으로 분리된 HEAD 상태로 이동할 때, 그 뒤에 로컬 브랜치를 만드는 방법을 알려 주기 위해 표시됩니다.

    diverging

    :   fast-forward가 불가능하면 표시됩니다.

    fetchRemoteHEADWarn

    :   [git-fetch(1)](git-fetch.md)에서 원격 `HEAD`가 로컬에 설정된 것과 다르다는 것이 드러나고, 사용자가 이 상황에서 경고를 받기로 선택한 경우 표시됩니다.

    fetchShowForcedUpdates

    :   [git-fetch(1)](git-fetch.md)가 참조를 업데이트한 뒤 강제 업데이트를 계산하는 데 오래 걸리거나, 그 검사가 비활성화되어 있음을 경고할 때 표시됩니다.

    forceDeleteBranch

    :   사용자가 강제 옵션을 설정하지 않고 완전히 병합되지 않은 브랜치를 삭제하려고 하면 표시됩니다.

    historyUpdateRefs

    :   로컬 브랜치를 스쿼시된 커밋의 후손으로 다시 쓸 수 없어 `git history squash`가 거부될 때, `--update-refs=head`에 대해 알려 주기 위해 표시됩니다.

    ignoredHook

    :   훅이 실행 가능으로 설정되어 있지 않아 무시되면 표시됩니다.

    implicitIdentity

    :   시스템 사용자 이름과 도메인 이름으로 사용자 정보를 추측했을 때, 신원 구성을 설정하는 방법을 알려 주기 위해 표시됩니다.

    mergeConflict

    :   여러 명령이 충돌 때문에 중지되면 표시됩니다.

    nestedTag

    :   사용자가 태그 객체에 재귀적으로 태그를 붙이려고 하면 표시됩니다.

    pushAlreadyExists

    :   [git-push(1)](git-push.md)가 fast-forward 대상이 아닌 업데이트(예: 태그)를 거부하면 표시됩니다.

    pushFetchFirst

    :   [git-push(1)](git-push.md)가 로컬에 없는 객체를 가리키는 원격 참조를 덮어쓰려는 업데이트를 거부하면 표시됩니다.

    pushNeedsForce

    :   [git-push(1)](git-push.md)가 commit-ish가 아닌 객체를 가리키는 원격 참조를 덮어쓰려는 업데이트나, 원격 참조가 commit-ish가 아닌 객체를 가리키게 하려는 업데이트를 거부하면 표시됩니다.

    pushNonFFCurrent

    :   현재 브랜치에 대한 fast-forward가 아닌 업데이트 때문에 [git-push(1)](git-push.md)가 실패하면 표시됩니다.

    pushNonFFMatching

    :   사용자가 [git-push(1)](git-push.md)를 실행하여 "일치하는 참조"를 명시적으로 푸시했고(즉, `:`를 사용했거나 현재 브랜치가 아닌 refspec을 지정했고) fast-forward가 아니라는 오류가 발생하면 표시됩니다.

    pushRefNeedsUpdate

    :   브랜치의 원격 추적 참조에 로컬에 없는 업데이트가 있을 때 [git-push(1)](git-push.md)가 그 브랜치의 강제 업데이트를 거부하면 표시됩니다.

    pushRepoLooksLikeRef

    :   [git-push(1)](git-push.md)에 주어진 저장소가 구성된 원격 저장소가 아니지만 `<remote>/<branch>` 참조처럼 보일 때 표시되며, 원격 저장소와 브랜치를 별도의 인수로 지정하도록 제안합니다.

    pushUnqualifiedRefname

    :   [git-push(1)](git-push.md)가 원본 참조와 대상 참조를 바탕으로 원본이 어느 원격 참조 네임스페이스에 속하는지 추측하기를 포기했지만, 원본 객체의 유형을 바탕으로 `refs/heads/*`나 `refs/tags/*` 중 하나로 푸시하도록 여전히 제안할 수 있을 때 표시됩니다.

    pushUpdateRejected

    :   `pushNonFFCurrent`, `pushNonFFMatching`, `pushAlreadyExists`, `pushFetchFirst`, `pushNeedsForce`, `pushRefNeedsUpdate`를 한꺼번에 비활성화하려면 이 변수를 `false`로 설정하세요.

    rebaseTodoError

    :   리베이스 할 일 목록을 편집한 뒤 오류가 있으면 표시됩니다.

    refSyntax

    :   사용자가 허용되지 않는 참조 이름을 제공했을 때, 참조 구문 문서에 대해 알려 주기 위해 표시됩니다.

    resetNoRefresh

    :   [git-reset(1)](git-reset.md)이 재설정한 뒤 인덱스를 새로 고치는 데 2초 넘게 걸리면, `--no-refresh` 옵션을 사용할 수 있다고 알려 주기 위해 표시됩니다.

    resolveConflict

    :   충돌 때문에 작업을 수행할 수 없을 때 여러 명령이 표시합니다.

    rmHints

    :   [git-rm(1)](git-rm.md)이 실패했을 때 현재 상태에서 어떻게 진행할지 안내하기 위해 출력에 표시됩니다.

    sequencerInUse

    :   시퀀서 명령이 이미 진행 중이면 표시됩니다.

    skippedCherryPicks

    :   [git-rebase(1)](git-rebase.md)가 업스트림 브랜치에 이미 체리픽된 커밋을 건너뛰면 표시됩니다.

    sparseIndexExpanded

    :   희소 인덱스가 전체 인덱스로 확장되면 표시됩니다. 이는 희소 체크아웃 밖에 예상하지 못한 파일 집합이 존재하기 때문일 가능성이 큽니다.

    statusAheadBehind

    :   [git-status(1)](git-status.md)가 로컬 참조를 원격 추적 참조와 비교하여 앞섬/뒤처짐 수를 계산할 때, 그 계산이 예상보다 오래 걸리면 표시됩니다. `status.aheadBehind`가 거짓이거나 `--no-ahead-behind` 옵션이 주어지면 나타나지 않습니다.

    statusHints

    :   현재 상태에서 어떻게 진행할지에 대한 안내를 [git-status(1)](git-status.md)의 출력, [git-commit(1)](git-commit.md)에서 커밋 메시지를 작성할 때 표시되는 템플릿, 그리고 [git-switch(1)](git-switch.md)나 [git-checkout(1)](git-checkout.md)으로 브랜치를 전환할 때 표시되는 도움말 메시지에 표시합니다.

    statusUoption

    :   [git-status(1)](git-status.md)가 추적되지 않는 파일을 열거하는 데 2초 넘게 걸리면, `-u` 옵션을 사용할 수 있다고 알려 주기 위해 표시됩니다.

    submoduleAlternateErrorStrategyDie

    :   "die"로 구성된 submodule.alternateErrorStrategy 옵션이 치명적 오류를 일으키면 표시됩니다.

    submoduleMergeConflict

    :   간단하지 않은 서브모듈 병합 충돌이 발생하면 표시되는 조언입니다.

    submodulesNotUpdated

    :   `git submodule update --init`을 실행하지 않아 실패하는 서브모듈 명령을 사용자가 실행하면 표시됩니다.

    suggestDetachingHead

    :   명시적인 `--detach` 옵션이 없어 [git-switch(1)](git-switch.md)가 HEAD 분리를 거부하면 표시됩니다.

    updateSparsePath

    :   현재 희소 체크아웃 밖의 인덱스 항목을 업데이트하도록 [git-add(1)](git-add.md)나 [git-rm(1)](git-rm.md)에 요청하면 표시됩니다.

    waitingForEditor

    :   Git이 편집기 입력을 기다리고 있을 때 표시됩니다. 예를 들어 편집기가 터미널 안에서 실행되지 않는 경우에 의미가 있습니다.

    worktreeAddOrphan

    :   사용자가 잘못된 참조에서 워크트리를 만들려고 할 때, 대신 아직 태어나지 않은(unborn) 새 브랜치를 만드는 방법을 알려 주기 위해 표시됩니다.

alias.\*
alias.\*.command

:   [git(1)](git.md) 명령 래퍼의 명령 별칭입니다. 별칭은 두 가지 구문으로 정의할 수 있습니다.

    1. 하위 섹션 없이 정의합니다. 예: `[alias] co = checkout`. 별칭 이름(이 예에서는 "co")은 ASCII 영숫자 문자와 `-`로 제한되며 대소문자를 구분하지 않고 일치시킵니다.
    2. 하위 섹션으로 정의합니다. 예: [`alias` "co"] `command = checkout`. 별칭 이름에는 UTF-8을 포함하여 (줄바꿈과 NUL 바이트를 제외한) 모든 문자를 사용할 수 있으며, 원시 바이트로 대소문자를 구분하여 일치시킵니다. 별칭의 동작은 `command`에 정의합니다.

    예:

    ```text
    # Without subsection (ASCII alphanumeric and dash only)
    [alias]
        co = checkout
        st = status

    # With subsection (allows any characters, including UTF-8)
    [alias "hämta"]
        command = fetch
    [alias "rätta till"]
        command = commit --amend
    ```

    예를 들어 다음과 같이 Git 별칭을 정의하면,

    ```text
    $ git config --global alias.last "cat-file commit HEAD"
    # Which is equivalent to
    $ git config --global alias.last.command "cat-file commit HEAD"
    ```

    `git last`는 `git cat-file commit HEAD`와 동등합니다.

    스크립트 사용에서 혼란과 문제를 피하기 위해, 사용 중단된 명령을 제외하고 기존 Git 명령을 가리는 별칭은 무시됩니다. 인수는 공백으로 나뉘며 일반적인 셸 인용과 이스케이프가 지원됩니다. 인용하려면 따옴표 쌍이나 백슬래시를 사용할 수 있습니다.

    별칭의 첫 단어가 반드시 명령일 필요는 없습니다. `git` 호출에 전달될 명령줄 옵션일 수도 있습니다. 특히 `-c`와 함께 사용하여 일회성 구성을 전달하거나 `-p`와 함께 사용하여 페이지 나누기를 강제할 때 유용합니다. 예를 들어 `loud-rebase = -c commit.verbose=true rebase`를 정의하면 `git loud-rebase`를 실행하는 것이 `git -c commit.verbose=true rebase`와 동등해집니다. 또한 `ps = -p status`도 유용한 별칭인데, 원래 명령인 `git status`는 출력을 페이지로 나누지 않지만 `git ps`는 나누기 때문입니다.

    별칭 확장 앞에 느낌표가 붙어 있으면 셸 명령으로 취급됩니다. 예를 들어 `alias.new =` !gitk `--all --not ORIG_HEAD`를 정의하면 `git new` 호출은 셸 명령 `gitk --all --not ORIG_HEAD`를 실행하는 것과 동등합니다. 다음 사항에 유의하세요.

    - 셸 명령은 저장소의 최상위 디렉터리에서 실행되며, 이는 현재 디렉터리가 아닐 수 있습니다.
    - `GIT_PREFIX`는 원래의 현재 디렉터리에서 `git rev-parse --show-prefix`를 실행하여 반환된 값으로 설정됩니다. [git-rev-parse(1)](git-rev-parse.md)를 참고하세요.
    - 셸 명령 별칭은 Git 명령줄에 제공된 추가 인수를 항상 위치 인수로 받습니다.

        - 셸 별칭이 (파이프라인처럼) 여러 명령이 있는 "한 줄짜리" 스크립트이거나, 여러 인수를 참조하거나, 그 밖의 이유로 끝에 추가되는 위치 인수를 처리할 수 없다면 주의해야 합니다. 예를 들어 `alias.cmd =` "!echo `$1 | grep $2`"를 `git cmd 1 2`로 호출하면 *echo $1 | grep $2 1 2* 로 실행되며, 이는 원하는 결과가 아닙니다.
        - 이를 처리하는 편리한 방법은 스크립트 작업을 인라인 함수로 작성한 다음 명령줄의 인수로 그 함수를 호출하는 것입니다. 예를 들어 `alias.cmd =` "!c() { `echo $1 | grep $2` ; }; `c`"는 앞의 예를 올바르게 실행합니다.
        - `GIT_TRACE=1`을 설정하면 별칭으로 실행되는 명령을 디버그하는 데 도움이 될 수 있습니다.

`am.keepcr`

:   참이면 [git-am(1)](git-am.md)은 mbox 형식의 패치에 대해 `--keep-cr` 매개변수로 [git-mailsplit(1)](git-mailsplit.md)을 호출합니다. 이 경우 [git-mailsplit(1)](git-mailsplit.md)은 `\r\n`으로 끝나는 줄에서 `\r`을 제거하지 않습니다. 명령줄에서 `--no-keep-cr`을 지정하여 재정의할 수 있습니다.

`am.threeWay`

:   기본적으로 [git-am(1)](git-am.md)은 패치가 깔끔하게 적용되지 않으면 실패합니다. 이 설정을 참으로 하면, 패치에 적용 대상 블롭의 신원이 기록되어 있고 그 블롭이 로컬에 있을 때 3-way 병합으로 대체하도록 [git-am(1)](git-am.md)에 지시합니다(명령줄에서 `--3way` 옵션을 지정하는 것과 동등합니다). 기본값은 `false`입니다.

`am.messageId`

:   [git-am(1)](git-am.md)을 사용할 때 이메일 헤더를 바탕으로 커밋에 `Message-ID` 트레일러를 추가합니다([git-interpret-trailers(1)](git-interpret-trailers.md) 참고). `--message-id`와 `--no-message-id` 옵션도 참고하세요.

`apply.ignoreWhitespace`

:   `change`로 설정하면 `--ignore-space-change` 옵션과 같은 방식으로 공백의 변경을 무시하도록 `git apply`에 지시합니다. `no`, `none`, `never`, `false` 중 하나로 설정하면 모든 공백 차이를 존중하도록 `git apply`에 지시합니다. [git-apply(1)](git-apply.md)를 참고하세요.

`apply.whitespace`

:   `--whitespace` 옵션과 같은 방식으로 공백을 처리하는 방법을 `git apply`에 지시합니다. [git-apply(1)](git-apply.md)를 참고하세요.

attr.tree

:   작업 트리의 `.gitattributes` 파일 대신 어트리뷰트를 읽을 저장소 내 트리에 대한 참조입니다. 값이 유효한 트리 객체로 해석되지 않으면 빈 트리를 대신 사용합니다. `GIT_ATTR_SOURCE` 환경 변수나 `--attr-source` 명령줄 옵션을 사용하면 이 구성 변수는 효과가 없습니다.

!!! note "Note"

    `bitmapPseudoMerge.*`의 구성 옵션은 실험적(EXPERIMENTAL)인 것으로 간주되며, 앞으로 바뀌거나 완전히 제거될 수 있습니다. 의사 병합(pseudo-merge) 비트맵 기능에 대한 자세한 내용은 [gitpacking(7)](gitpacking.md)의 "의사 병합 비트맵" 절을 참고하세요.

bitmapPseudoMerge.&lt;name&gt;.pattern

:   참조 이름과 일치시키는 데 사용하는 정규식입니다. 이 패턴과 일치하는(그리고 `bitmapPseudoMerge.<name>.sampleRate`와 `bitmapPseudoMerge.<name>.threshold` 같은 아래 기준을 충족하는) 참조가 가리키는 커밋은 의사 병합(pseudo-merge) 비트맵에 포함할 대상으로 고려됩니다.

    커밋은 그 커밋을 가리키는 참조 중 확장 정규식인 이 패턴과 일치하는 것이 있는지에 따라 의사 병합 그룹으로 묶입니다.

    의사 병합 그룹 안에서 커밋은 패턴의 캡처 그룹에 따라 하위 그룹으로 더 묶일 수 있습니다. 이 하위 그룹은 정규식의 캡처 그룹을 사이에 대시 *-* 를 넣어 이어 붙여 만듭니다.

    예를 들어 패턴이 `refs/tags/`이면 모든 태그(아래 기준을 충족하는 경우)가 같은 의사 병합 그룹의 후보로 고려됩니다. 그러나 패턴이 `refs/remotes/([0-9])+/tags/`이면 서로 다른 원격 저장소의 태그가 원격 저장소 번호에 따라 별도의 의사 병합 그룹으로 묶입니다.

bitmapPseudoMerge.&lt;name&gt;.decay

:   연속된 의사 병합 비트맵 그룹의 크기가 줄어드는 비율을 결정합니다. 음수가 아니어야 합니다. 이 매개변수는 함수 `f`(`n`) `= C * n^-k`의 `k`로 생각할 수 있으며, 여기서 `f`(`n`)은 \`n\`번째 그룹의 크기입니다.

    감소율을 `0`으로 설정하면 모든 그룹의 크기가 같아집니다. 감소율을 `1`로 설정하면 `n`\`th `group to be` \`1/n, 즉 n번째 그룹의 크기가 첫 그룹의 1/n이 됩니다. 감소율 값이 클수록 연속된 그룹이 더 빠르게 줄어듭니다. 기본값은 `1`입니다.

    모든 그룹의 크기가 같으면 새로운 커밋이 들어 있는 그룹은 이전 그룹보다 덜 자주 사용될 수 있습니다. 오래된 커밋을 가리키는 참조보다 새로운 커밋을 가리키는 참조가 더 자주 업데이트될 가능성이 크기 때문입니다.

bitmapPseudoMerge.&lt;name&gt;.sampleRate

:   (참조 끝 중에서) 비트맵이 없는 커밋 가운데 불안정한 의사 병합 비트맵에 포함하도록 선택되는 비율을 결정합니다. `0`보다 크고 `1`보다 작거나 같아야 합니다. 기본값은 `1`입니다.

bitmapPseudoMerge.&lt;name&gt;.threshold

:   (위와 같이 참조 끝 중에서) 비트맵이 없는 커밋 가운데 불안정한 의사 병합 비트맵에 포함할 후보가 되는 커밋의 최소 경과 시간을 결정합니다. 기본값은 `1.week.ago`입니다.

bitmapPseudoMerge.&lt;name&gt;.maxMerges

:   커밋을 분배할 수 있는 의사 병합 커밋의 최대 개수를 결정합니다.

    패턴에 캡처 그룹이 없는 의사 병합 그룹에서는 이 설정이 정규식과 일치하는 모든 커밋에 적용됩니다. 캡처 그룹이 하나 이상 있는 패턴에서는 이 설정이 서로 다른 각 캡처 그룹에 적용됩니다.

    예를 들어 캡처 그룹이 `refs/tags/`이면 이 설정은 모든 태그를 최대 `maxMerges`개의 의사 병합 커밋으로 분배합니다. 그러나 캡처 그룹이 예를 들어 `refs/remotes/([0-9]+`)`/tags/`이면 이 설정은 각 원격 저장소의 태그 집합에 개별적으로 적용됩니다.

    음수가 아니어야 합니다. 기본값은 64입니다.

bitmapPseudoMerge.&lt;name&gt;.stableThreshold

:   (위와 같이 참조 끝 중에서, 단 안정적인 커밋은 이미 비트맵에 포함되었더라도 여전히 후보로 간주됨) 안정적인 의사 병합 비트맵의 후보가 되는 커밋의 최소 경과 시간을 결정합니다. 기본값은 `1.month.ago`입니다.

    이 임계값을 더 작은 값(예: 1.week.ago)으로 설정하면 안정적인 그룹이 더 많이 생성되지만(생성 비용이 한 번 발생함), 그 그룹은 시간이 지나면서 오래된 상태가 될 가능성이 큽니다. 더 큰 값을 사용하면 반대의 불이익(안정적인 그룹의 수는 적지만 더 유용함)이 있습니다.

bitmapPseudoMerge.&lt;name&gt;.stableSize

:   안정적인 의사 병합 비트맵의 크기(커밋 수)를 결정합니다. 기본값은 `512`입니다.

blame.blankBoundary

:   [git-blame(1)](git-blame.md)에서 경계 커밋의 커밋 객체 이름을 비워서 표시합니다. 이 옵션의 기본값은 거짓입니다.

blame.coloring

:   blame 출력에 적용할 색상 체계를 결정합니다. *repeatedLines*, *highlightRecent* 또는 기본값인 *none* 일 수 있습니다.

blame.date

:   [git-blame(1)](git-blame.md)에서 날짜를 출력하는 데 사용하는 형식을 지정합니다. 설정하지 않으면 iso 형식을 사용합니다. 지원되는 값은 [git-log(1)](git-log.md)의 `--date` 옵션 설명을 참고하세요.

blame.showEmail

:   [git-blame(1)](git-blame.md)에서 작성자 이름 대신 작성자 이메일을 표시합니다. 이 옵션의 기본값은 거짓입니다.

blame.showRoot

:   [git-blame(1)](git-blame.md)에서 루트 커밋을 경계로 취급하지 않습니다. 이 옵션의 기본값은 거짓입니다.

blame.ignoreRevsFile

:   [git-blame(1)](git-blame.md)에서, 파일에 한 줄에 하나씩 축약되지 않은 객체 이름으로 나열된 리비전을 무시합니다. 공백과 #으로 시작하는 주석은 무시됩니다. 작업 트리의 루트에 `.git-blame-ignore-revs`가 있으면(또는 베어 저장소에서 `HEAD:.git-blame-ignore-revs`가 있으면) ignore-revs 파일 목록의 첫 요소로 추가됩니다. 구성에 나열된 다른 파일도 사용되지만, 빈 요소가 있으면 목록에서 그 앞에 나온 모든 요소가 무효가 됩니다. 이 옵션은 명령줄 옵션 `--ignore-revs-file`보다 먼저 처리됩니다.

blame.markUnblamableLines

:   [git-blame(1)](git-blame.md)의 출력에서, 무시된 리비전이 변경했으며 다른 커밋으로 귀속시킬 수 없었던 줄을 *\** 로 표시합니다.

blame.markIgnoredLines

:   [git-blame(1)](git-blame.md)의 출력에서, 무시된 리비전이 변경했으며 다른 커밋으로 귀속시킨 줄을 *?* 로 표시합니다.

`branch.autoSetupMerge`

:   [git-pull(1)](git-pull.md)이 시작 지점 브랜치에서 적절히 병합하도록 새 브랜치를 설정하라고 `git branch`, `git switch`, `git checkout`에 지시합니다. 이 옵션을 설정하지 않더라도 `--track`과 `--no-track` 옵션으로 브랜치별로 이 동작을 선택할 수 있습니다. 이 옵션의 기본값은 `true`입니다. 유효한 설정은 다음과 같습니다.

    `false`

    :   자동 설정을 하지 않습니다.

    `true`

    :   시작 지점이 원격 추적 브랜치이면 자동 설정을 합니다.

    `always`

    :   시작 지점이 로컬 브랜치이거나 원격 추적 브랜치이면 자동 설정을 합니다.

    `inherit`

    :   시작 지점에 추적 구성이 있으면 새 브랜치에 복사합니다.

    `simple`

    :   시작 지점이 원격 추적 브랜치이고 새 브랜치의 이름이 원격 브랜치와 같을 때만 자동 설정을 합니다.

`branch.autoSetupRebase`

:   `git branch`, `git switch`, `git checkout`으로 다른 브랜치를 추적하는 새 브랜치를 만들 때, 풀이 병합 대신 리베이스하도록 설정하라고 Git에 지시합니다(`branch.<name>.rebase` 참고). 유효한 설정은 다음과 같습니다.

    `never`

    :   rebase가 자동으로 true로 설정되지 않습니다.

    `local`

    :   다른 로컬 브랜치를 추적하는 브랜치에서 rebase가 true로 설정됩니다.

    `remote`

    :   원격 추적 브랜치를 추적하는 브랜치에서 rebase가 true로 설정됩니다.

    `always`

    :   모든 추적 브랜치에서 rebase가 true로 설정됩니다.

    다른 브랜치를 추적하도록 브랜치를 설정하는 방법은 `branch.autoSetupMerge`를 참고하세요. 이 옵션의 기본값은 `never`입니다.

`branch.sort`

:   이 변수는 [git-branch(1)](git-branch.md)가 브랜치를 표시할 때의 정렬 순서를 제어합니다. `--sort=<value>` 옵션을 제공하지 않으면 이 변수의 값을 기본값으로 사용합니다. 유효한 값은 [git-for-each-ref(1)](git-for-each-ref.md)의 필드 이름을 참고하세요.

`branch.<name>.remote`

:   브랜치 `<name>`에 있을 때 `git fetch`와 `git push`에 어느 원격 저장소에서 페치하거나 어느 원격 저장소로 푸시할지 알려 줍니다. 푸시할 원격 저장소는 (모든 브랜치에 대해) `remote.pushDefault`로 재정의할 수 있습니다. 현재 브랜치에 대해 푸시할 원격 저장소는 `branch.<name>.pushRemote`로 더 재정의할 수 있습니다. 구성된 원격 저장소가 없거나, 어떤 브랜치에도 있지 않으면서 저장소에 원격 저장소가 둘 이상 정의되어 있으면 페치에는 `origin`이, 푸시에는 `remote.pushDefault`가 기본값입니다. 또한 . (마침표)는 현재 로컬 저장소(점 저장소)를 뜻합니다. 아래 `branch.<name>.merge`의 마지막 설명을 참고하세요.

`branch.<name>.pushRemote`

:   브랜치 `<name>`에 있을 때 푸시에 대해 `branch.<name>.remote`를 재정의합니다. 브랜치 `<name>`에서 푸시할 때 `remote.pushDefault`도 재정의합니다. 한 곳(예: 업스트림)에서 풀하고 다른 곳(예: 자신의 게시용 저장소)으로 푸시한다면, `remote.pushDefault`를 설정하여 모든 브랜치에 대해 푸시할 원격 저장소를 지정하고, 특정 브랜치에 대해서는 이 옵션으로 재정의하면 됩니다. 값은 구성된 원격 저장소의 이름이나 저장소 URL일 수 있습니다.

`branch.<name>.merge`

:   `branch.<name>.remote`와 함께 주어진 브랜치의 업스트림 브랜치를 정의합니다. 어느 브랜치를 병합할지 `git fetch`/`git pull`/`git rebase`에 알려 주며, `git push`에도 영향을 줄 수 있습니다(`push.default` 참고). 브랜치 `<name>`에 있을 때 `FETCH_HEAD`에서 병합 대상으로 표시할 기본 refspec을 `git fetch`에 알려 줍니다. 값은 refspec의 원격 부분처럼 처리되며, `branch.<name>.remote`로 주어진 원격 저장소에서 페치되는 참조와 일치해야 합니다. 병합 정보는 (먼저 `git fetch`를 호출하는) `git pull`이 병합할 기본 브랜치를 찾는 데 사용합니다. 이 옵션이 없으면 `git pull`은 기본적으로 처음 페치된 refspec을 병합합니다. 여러 값을 지정하면 옥토퍼스 병합이 됩니다. `git pull`이 로컬 저장소의 다른 브랜치에서 `<name>`으로 병합하도록 설정하려면, `branch.<name>.merge`가 원하는 브랜치를 가리키게 하고 `branch.<name>.remote`에 상대 경로 설정 . (마침표)를 사용하면 됩니다.

`branch.<name>.mergeOptions`

:   브랜치 `<name>`으로 병합할 때의 기본 옵션을 설정합니다. 구문과 지원되는 옵션은 [git-merge(1)](git-merge.md)와 같지만, 공백 문자가 들어 있는 옵션 값은 현재 지원되지 않습니다.

`branch.<name>.rebase`

:   참이면 `git pull`을 실행할 때 기본 원격 저장소의 기본 브랜치를 병합하는 대신 페치한 브랜치 위에 브랜치 `<name>`을 리베이스합니다. 브랜치에 한정하지 않고 이를 설정하려면 `pull.rebase`를 참고하세요.

    `merges`(또는 그냥 `m`)이면 로컬 병합 커밋이 리베이스에 포함되도록 `git rebase`에 `--rebase-merges` 옵션을 전달합니다(자세한 내용은 [git-rebase(1)](git-rebase.md) 참고).

    값이 `interactive`(또는 그냥 `i`)이면 리베이스를 대화형 모드로 실행합니다.

    **참고**: 이는 위험할 수 있는 작업입니다. 그 영향을 이해하지 못한다면 사용하지 **마세요**(자세한 내용은 [git-rebase(1)](git-rebase.md) 참고).

`branch.<name>.description`

:   브랜치 설명이며 `git branch --edit-description`으로 편집할 수 있습니다. 브랜치 설명은 `format-patch`의 커버 레터나 `request-pull` 요약에 자동으로 추가됩니다.

`branch.<name>.deleteMerged`

:   `false`로 설정하면 브랜치 `<name>`은 `git branch --delete-merged`의 대상에서 제외됩니다. 첫 번째 작업분이 업스트림에 병합된 뒤에도 계속 개발하려는 토픽 브랜치에 유용합니다. 기본값은 참입니다. `git branch -d`를 통한 명시적 삭제는 영향을 받지 않습니다.

browser.&lt;tool&gt;.cmd

:   지정한 브라우저를 호출할 명령을 지정합니다. 지정한 명령은 URL을 인수로 전달받아 셸에서 평가됩니다. ([git-web--browse(1)](git-web--browse.md)를 참고하세요.)

browser.&lt;tool&gt;.path

:   HTML 도움말([git-help(1)](git-help.md)의 `-w` 옵션 참고)이나 gitweb의 작업 저장소([git-instaweb(1)](git-instaweb.md) 참고)를 보는 데 사용할 수 있는 주어진 도구의 경로를 재정의합니다.

bundle.\*

:   `bundle.*` 키는 `git clone --bundle-uri` 옵션으로 찾은 번들 목록 파일에 나타날 수 있습니다. 현재 이 키는 저장소 구성 파일에 넣어도 효과가 없지만, 앞으로 바뀔 예정입니다. 자세한 내용은 [번들 URI 설계 문서](https://github.com/git/git/blob/v2.98.0/Documentation/technical/bundle-uri.adoc)를 참고하세요.

bundle.version

:   이 정수 값은 번들 목록이 사용하는 번들 목록 형식의 버전을 알립니다. 현재 허용되는 값은 `1`뿐입니다.

bundle.mode

:   이 문자열 값은 `all` 또는 `any`여야 합니다. 번들에 담긴 정보를 완전히 풀기 위해 알려진 모든 번들이 필요한지(`all`), 아니면 나열된 번들 URI 중 하나만 있어도 충분한지(`any`)를 나타냅니다.

bundle.heuristic

:   이 문자열 값 키가 있으면 번들 목록이 증분 `git fetch` 명령과 잘 동작하도록 설계된 것입니다. 이 휴리스틱은 클라이언트가 내려받아야 할 번들의 부분 집합을 결정하는 데 도움이 되는 추가 키가 각 번들에 있음을 알립니다. 현재 인식되는 값은 `creationToken`뿐입니다.

bundle.&lt;id&gt;.\*

:   `bundle.<id>.*` 키는 식별을 위해 `<id>` 아래에 묶어 번들 목록의 단일 항목을 기술하는 데 사용합니다.

bundle.&lt;id&gt;.uri

:   이 문자열 값은 Git이 이 `<id>`의 내용에 접근할 수 있는 URI를 정의합니다. 이 URI는 번들 파일이거나 다른 번들 목록일 수 있습니다.

`checkout.defaultRemote`

:   `git checkout <something>`이나 `git switch <something>`을 실행할 때 원격 저장소가 하나뿐이면, 예를 들어 `origin/<something>`을 체크아웃하고 추적하는 것으로 암묵적으로 대체될 수 있습니다. `<something>` 참조가 있는 원격 저장소가 둘 이상이 되면 이 기능은 바로 동작하지 않습니다. 이 설정을 사용하면 모호함을 해소할 때 항상 우선할 원격 저장소의 이름을 설정할 수 있습니다. 일반적인 사용 사례는 `origin`으로 설정하는 것입니다.

    현재 이 설정은 `git checkout <something>`이나 `git switch <something>`이 다른 원격 저장소의 `<something>` 브랜치를 체크아웃할 때 [git-switch(1)](git-switch.md)와 [git-checkout(1)](git-checkout.md)이 사용하고, `git worktree add`가 원격 브랜치를 가리킬 때 [git-worktree(1)](git-worktree.md)가 사용합니다. 앞으로 체크아웃과 비슷한 다른 명령이나 기능에도 사용될 수 있습니다.

`checkout.guess`

:   `git checkout`과 `git switch`의 `--guess` 또는 `--no-guess` 옵션의 기본값을 제공합니다. [git-switch(1)](git-switch.md)와 [git-checkout(1)](git-checkout.md)을 참고하세요.

`checkout.workers`

:   작업 트리를 업데이트할 때 사용할 병렬 워커의 수입니다. 기본값은 1, 즉 순차 실행입니다. 1보다 작은 값으로 설정하면 Git은 사용 가능한 논리 코어 수만큼 워커를 사용합니다. 이 설정과 `checkout.thresholdForParallelism`은 체크아웃을 수행하는 모든 명령에 영향을 줍니다. 예: checkout, clone, reset, sparse-checkout 등.

    !!! note "Note"

        병렬 체크아웃은 보통 SSD에 있거나 NFS를 통해 접근하는 저장소에서 더 나은 성능을 냅니다. 회전 디스크에 있는 저장소나 코어 수가 적은 컴퓨터에서는 기본값인 순차 체크아웃이 더 나은 경우가 많습니다. 저장소의 크기와 압축 수준도 병렬 버전의 성능에 영향을 줄 수 있습니다.

`checkout.thresholdForParallelism`

:   적은 수의 파일로 병렬 체크아웃을 실행하면 하위 프로세스 생성과 프로세스 간 통신의 비용이 병렬화로 얻는 이득보다 클 수 있습니다. 이 설정으로 병렬 체크아웃을 시도할 최소 파일 수를 정의할 수 있습니다. 기본값은 100입니다.

clean.requireForce

:   -f가 주어지지 않으면 git-clean이 파일 삭제를 거부하게 하는 불리언입니다. 기본값은 참입니다.

`clone.defaultRemoteName`

:   저장소를 클론할 때 만들 원격 저장소의 이름입니다. 기본값은 `origin`입니다. [git-clone(1)](git-clone.md)에 `--origin` 명령줄 옵션을 전달하여 재정의할 수 있습니다.

`clone.rejectShallow`

:   얕은 저장소이면 클론을 거부합니다. 명령줄에서 `--reject-shallow` 옵션을 전달하여 재정의할 수 있습니다. [git-clone(1)](git-clone.md)을 참고하세요.

`clone.filterSubmodules`

:   부분 클론 필터가 제공되고([git-rev-list(1)](git-rev-list.md)의 `--filter` 참고) `--recurse-submodules`를 사용하면 서브모듈에도 필터를 적용합니다.

color.advice

:   힌트의 색상을 활성화/비활성화하는 불리언입니다(예: 푸시가 실패했을 때의 힌트. 목록은 `advice.*` 참고). `always`, `false`(또는 `never`), `auto`(또는 `true`)로 설정할 수 있으며, 마지막 경우에는 오류 출력이 터미널로 나갈 때만 색상을 사용합니다. 설정하지 않으면 `color.ui`의 값을 사용합니다(기본값은 `auto`).

color.advice.hint

:   힌트에 사용자 지정 색상을 사용합니다.

color.blame.highlightRecent

:   줄의 경과 시간에 따라 `git blame --color-by-age`의 줄 주석 색상을 지정합니다.

    이 설정은 색상과 날짜 설정을 쉼표로 구분한 목록이어야 하며, 색상으로 시작하고 끝나야 하고, 날짜는 가장 오래된 것부터 최신 순으로 설정해야 합니다. 줄이 주어진 타임스탬프 이전에 도입되었으면 메타데이터에 지정한 색상이 적용되며, 더 오래된 타임스탬프의 색상을 덮어씁니다.

    절대 타임스탬프 대신 상대 타임스탬프도 사용할 수 있습니다. 예를 들어 `2.weeks.ago`는 2주보다 오래된 모든 것을 가리키는 데 유효합니다.

    기본값은 `blue,12 month ago,white,1 month ago,red`이며, 1년보다 오래된 모든 것은 파란색, 한 달에서 1년 사이의 최근 변경 사항은 흰색, 지난 한 달 안에 도입된 줄은 빨간색으로 표시합니다.

color.blame.repeatedLines

:   앞줄과 같은 커밋에서 온 줄이면 `git blame --color-lines`의 줄 주석에 지정한 색상을 사용합니다. 기본값은 청록색(cyan)입니다.

color.branch

:   [git-branch(1)](git-branch.md) 출력의 색상을 활성화/비활성화하는 불리언입니다. `always`, `false`(또는 `never`), `auto`(또는 `true`)로 설정할 수 있으며, 마지막 경우에는 출력이 터미널로 나갈 때만 색상을 사용합니다. 설정하지 않으면 `color.ui`의 값을 사용합니다(기본값은 `auto`).

color.branch.&lt;slot&gt;

:   브랜치 색상에 사용자 지정 색상을 사용합니다. `<slot>`은 `current`(현재 브랜치), `local`(로컬 브랜치), `remote`(refs/remotes/의 원격 추적 브랜치), `upstream`(업스트림 추적 브랜치), `plain`(다른 참조) 중 하나입니다.

color.diff

:   패치에 색상을 추가하기 위해 ANSI 이스케이프 시퀀스를 사용할지 여부입니다. `always`로 설정하면 [git-diff(1)](git-diff.md), [git-log(1)](git-log.md), [git-show(1)](git-show.md)가 모든 패치에 색상을 사용합니다. `true` 또는 `auto`로 설정하면 이 명령들은 출력이 터미널로 나갈 때만 색상을 사용합니다. 설정하지 않으면 `color.ui`의 값을 사용합니다(기본값은 `auto`).

    이 설정은 [git-format-patch(1)](git-format-patch.md)나 *git-diff-\** 저수준 명령에는 영향을 주지 않습니다. 명령줄에서 `--color[=<when>]` 옵션으로 재정의할 수 있습니다.

color.diff.&lt;slot&gt;

:   diff 색상에 사용자 지정 색상을 사용합니다. `<slot>`은 지정한 색상을 사용할 패치의 부분을 지정하며, `context`(문맥 텍스트, `plain`은 과거의 동의어), `meta`(메타 정보), `frag`(헝크 헤더), *func*(헝크 헤더의 함수), `old`(제거된 줄), `new`(추가된 줄), `commit`(커밋 헤더), `whitespace`(공백 오류 강조), `oldMoved`(삭제된 줄), `newMoved`(추가된 줄), `oldMovedDimmed`, `oldMovedAlternative`, `oldMovedAlternativeDimmed`, `newMovedDimmed`, `newMovedAlternative newMovedAlternativeDimmed`(자세한 내용은 [git-diff(1)](git-diff.md)에서 *--color-moved* 의 `<mode>` 설정 참고), `contextDimmed`, `oldDimmed`, `newDimmed`, `contextBold`, `oldBold`, `newBold`(자세한 내용은 [git-range-diff(1)](git-range-diff.md) 참고) 중 하나입니다.

color.decorate.&lt;slot&gt;

:   *git log --decorate* 출력에 사용자 지정 색상을 사용합니다. `<slot>`은 각각 로컬 브랜치, 원격 추적 브랜치, 태그, 스태시, HEAD에 해당하는 `branch`, `remoteBranch`, `tag`, `stash`, `HEAD`와, 접목된(grafted) 커밋에 해당하는 `grafted` 중 하나입니다.

color.grep

:   `always`로 설정하면 일치 항목을 항상 강조합니다. `false`(또는 `never`)이면 강조하지 않습니다. `true` 또는 `auto`로 설정하면 출력이 터미널에 기록될 때만 색상을 사용합니다. 설정하지 않으면 `color.ui`의 값을 사용합니다(기본값은 `auto`).

color.grep.&lt;slot&gt;

:   grep 색상에 사용자 지정 색상을 사용합니다. `<slot>`은 지정한 색상을 사용할 줄의 부분을 지정하며, 다음 중 하나입니다.

    `context`

    :   문맥 줄에서 일치하지 않는 텍스트(`-A`, `-B`, `-C`를 사용할 때)

    `filename`

    :   파일 이름 접두사(`-h`를 사용하지 않을 때)

    `function`

    :   함수 이름 줄(`-p`를 사용할 때)

    `lineNumber`

    :   줄 번호 접두사(`-n`을 사용할 때)

    `column`

    :   열 번호 접두사(`--column`을 사용할 때)

    `match`

    :   일치하는 텍스트(`matchContext`와 `matchSelected`를 설정하는 것과 같음)

    `matchContext`

    :   문맥 줄에서 일치하는 텍스트

    `matchSelected`

    :   선택된 줄에서 일치하는 텍스트. [git-log(1)](git-log.md)의 `--grep`, `--author`, `--committer` 하위 명령을 사용자 지정하는 데에도 사용됩니다.

    `selected`

    :   선택된 줄에서 일치하지 않는 텍스트. [git-log(1)](git-log.md)의 `--grep`, `--author`, `--committer` 하위 명령을 사용자 지정하는 데에도 사용됩니다.

    `separator`

    :   한 줄의 필드 사이 구분자(`:`, `-`, `=`)와 헝크 사이 구분자(`--`)

color.interactive

:   `always`로 설정하면 대화형 프롬프트와 표시(예: "git-add --interactive"와 "git-clean --interactive"가 사용하는 것)에 항상 색상을 사용합니다. false(또는 `never`)이면 사용하지 않습니다. `true` 또는 `auto`로 설정하면 출력이 터미널로 나갈 때만 색상을 사용합니다. 설정하지 않으면 `color.ui`의 값을 사용합니다(기본값은 `auto`).

color.interactive.&lt;slot&gt;

:   *git add --interactive* 와 *git clean --interactive* 출력에 사용자 지정 색상을 사용합니다. `<slot>`은 대화형 명령의 일반 출력 네 가지 유형인 `prompt`, `header`, `help`, `error` 중 하나일 수 있습니다.

color.pager

:   `auto` 색상 모드가 페이저로 가는 출력에 색을 입힐지 지정하는 불리언입니다. 기본값은 참입니다. 페이저가 ANSI 색상 코드를 이해하지 못하면 거짓으로 설정하세요.

color.push

:   푸시 오류의 색상을 활성화/비활성화하는 불리언입니다. `always`, `false`(또는 `never`), `auto`(또는 `true`)로 설정할 수 있으며, 마지막 경우에는 오류 출력이 터미널로 나갈 때만 색상을 사용합니다. 설정하지 않으면 `color.ui`의 값을 사용합니다(기본값은 `auto`).

color.push.error

:   푸시 오류에 사용자 지정 색상을 사용합니다.

color.remote

:   설정하면 줄 시작 부분의 키워드를 강조합니다. 키워드는 "error", "warning", "hint", "success"이며 대소문자를 구분하지 않고 일치시킵니다. `always`, `false`(또는 `never`), `auto`(또는 `true`)로 설정할 수 있습니다. 설정하지 않으면 `color.ui`의 값을 사용합니다(기본값은 `auto`).

color.remote.&lt;slot&gt;

:   각 원격 키워드에 사용자 지정 색상을 사용합니다. `<slot>`은 해당 키워드에 대응하는 `hint`, `warning`, `success`, `error`일 수 있습니다.

color.showBranch

:   [git-show-branch(1)](git-show-branch.md) 출력의 색상을 활성화/비활성화하는 불리언입니다. `always`, `false`(또는 `never`), `auto`(또는 `true`)로 설정할 수 있으며, 마지막 경우에는 출력이 터미널로 나갈 때만 색상을 사용합니다. 설정하지 않으면 `color.ui`의 값을 사용합니다(기본값은 `auto`).

color.status

:   [git-status(1)](git-status.md) 출력의 색상을 활성화/비활성화하는 불리언입니다. `always`, `false`(또는 `never`), `auto`(또는 `true`)로 설정할 수 있으며, 마지막 경우에는 출력이 터미널로 나갈 때만 색상을 사용합니다. 설정하지 않으면 `color.ui`의 값을 사용합니다(기본값은 `auto`).

color.status.&lt;slot&gt;

:   상태 색상에 사용자 지정 색상을 사용합니다. `<slot>`은 `header`(상태 메시지의 헤더 텍스트), `added` 또는 `updated`(추가되었지만 커밋되지 않은 파일), `changed`(변경되었지만 인덱스에 추가되지 않은 파일), `untracked`(Git이 추적하지 않는 파일), `branch`(현재 브랜치), `nobranch`(*브랜치 없음* 경고를 표시하는 색상으로 기본값은 빨간색), `localBranch` 또는 `remoteBranch`(상태 짧은 형식에서 브랜치와 추적 정보를 표시할 때 각각 로컬과 원격 브랜치 이름), `unmerged`(병합되지 않은 변경 사항이 있는 파일) 중 하나입니다.

color.transport

:   푸시가 거부되었을 때의 색상을 활성화/비활성화하는 불리언입니다. `always`, `false`(또는 `never`), `auto`(또는 `true`)로 설정할 수 있으며, 마지막 경우에는 오류 출력이 터미널로 나갈 때만 색상을 사용합니다. 설정하지 않으면 `color.ui`의 값을 사용합니다(기본값은 `auto`).

color.transport.rejected

:   푸시가 거부되었을 때 사용자 지정 색상을 사용합니다.

color.ui

:   이 변수는 명령군별로 색상 사용을 제어하는 `color.diff`와 `color.grep` 같은 변수의 기본값을 결정합니다. 더 많은 명령이 구성으로 `--color` 옵션의 기본값을 설정할 수 있게 되면 적용 범위가 넓어집니다. 다른 구성이나 `--color` 옵션으로 명시적으로 활성화하지 않는 한 Git 명령이 색상을 사용하지 않기를 원하면 `false` 또는 `never`로 설정하세요. 기계가 사용하기 위한 것이 아닌 모든 출력에 색상을 사용하려면 `always`로, 그런 출력이 터미널에 기록될 때 색상을 사용하려면 `true` 또는 `auto`(Git 1.8.4부터의 기본값)로 설정하세요.

column.ui

:   지원되는 명령이 열로 출력할지 지정합니다. 이 변수는 공백이나 쉼표로 구분된 토큰의 목록으로 이루어집니다.

    다음 옵션은 이 기능을 활성화할 시점을 제어합니다(기본값은 *never*).

    `always`

    :   항상 열로 표시합니다.

    `never`

    :   열로 표시하지 않습니다.

    `auto`

    :   출력이 터미널로 나가면 열로 표시합니다.

    다음 옵션은 레이아웃을 제어합니다(기본값은 *column*). 이 중 하나를 설정하면 *always*, *never*, *auto* 가 지정되지 않은 경우 *always* 를 뜻합니다.

    `column`

    :   행보다 열을 먼저 채웁니다.

    `row`

    :   열보다 행을 먼저 채웁니다.

    `plain`

    :   한 열로 표시합니다.

    마지막으로, 다음 옵션은 레이아웃 옵션과 함께 사용할 수 있습니다(기본값은 *nodense*).

    `dense`

    :   공간을 더 활용하도록 크기가 다른 열을 만듭니다.

    `nodense`

    :   크기가 같은 열을 만듭니다.

column.branch

:   `git branch`에서 브랜치 목록을 열로 출력할지 지정합니다. 자세한 내용은 `column.ui`를 참고하세요.

column.clean

:   항상 파일과 디렉터리를 열로 표시하는 `git clean -i`에서 항목을 나열할 때의 레이아웃을 지정합니다. 자세한 내용은 `column.ui`를 참고하세요.

column.status

:   `git status`에서 추적되지 않는 파일을 열로 출력할지 지정합니다. 자세한 내용은 `column.ui`를 참고하세요.

column.tag

:   `git tag`에서 태그 목록을 열로 출력할지 지정합니다. 자세한 내용은 `column.ui`를 참고하세요.

`commit.cleanup`

:   이 설정은 `git commit`의 `--cleanup` 옵션의 기본값을 재정의합니다. 자세한 내용은 [git-commit(1)](git-commit.md)을 참고하세요. 로그 메시지에 주석 문자(`core.commentChar`, 기본값 #)로 시작하는 줄을 항상 유지하고 싶을 때 기본값을 바꾸면 유용합니다. 그런 경우 `git config commit.cleanup whitespace`를 실행하면 됩니다(이렇게 하면 커밋 로그 템플릿에서 주석 문자로 시작하는 도움말 줄을 직접 제거해야 한다는 점에 유의하세요).

`commit.gpgSign`

:   모든 커밋에 GPG 서명을 해야 하는지 지정하는 불리언입니다. 리베이스 같은 작업을 할 때 이 옵션을 사용하면 많은 수의 커밋에 서명하게 될 수 있습니다. GPG 암호 구문을 여러 번 입력하지 않도록 에이전트를 사용하면 편리할 수 있습니다.

`commit.status`

:   편집기로 커밋 메시지를 준비할 때 커밋 메시지 템플릿에 상태 정보를 포함할지 활성화/비활성화하는 불리언입니다. 기본값은 `true`입니다.

`commit.template`

:   새 커밋 메시지의 템플릿으로 사용할 파일의 경로 이름을 지정합니다.

`commit.verbose`

:   `git commit`의 상세 수준을 지정하는 불리언 또는 정수입니다. 자세한 내용은 [git-commit(1)](git-commit.md)을 참고하세요.

commitGraph.generationVersion

:   commit-graph 파일을 쓰거나 읽을 때 사용할 세대 번호 버전의 유형을 지정합니다. 버전 1을 지정하면 수정된 커밋 날짜를 쓰거나 읽지 않습니다. 기본값은 2입니다.

commitGraph.maxNewFilters

:   `git commit-graph write`의 `--max-new-filters` 옵션의 기본값을 지정합니다([git-commit-graph(1)](git-commit-graph.md) 참고).

commitGraph.changedPaths

:   참이면 `git commit-graph write`는 `--changed-paths`를 전달한 것과 동등하게 기본적으로 변경된 경로 블룸 필터를 계산하고 씁니다. 거짓이거나 설정하지 않으면 현재 commit-graph 파일에 필터가 이미 있을 때만 `git commit-graph write` 중에 변경된 경로 블룸 필터를 씁니다. 이는 `--[no-]changed-paths` 옵션이 없는 `git commit-graph write`의 기본 동작과 일치합니다. 필터 없이 commit-graph 파일을 다시 쓰려면 `--no-changed-paths` 옵션을 사용하세요. 명령줄 옵션 `--[no-]changed-paths`는 항상 이 구성보다 우선합니다. 기본적으로 설정되어 있지 않습니다.

commitGraph.readChangedPaths

:   사용 중단되었습니다. 참이면 commitGraph.changedPathsVersion=-1과, 거짓이면 commitGraph.changedPathsVersion=0과 동등합니다. (commitGraph.changedPathVersion도 설정되어 있으면 commitGraph.changedPathsVersion이 우선합니다.)

commitGraph.changedPathsVersion

:   Git이 읽고 쓸 변경된 경로 블룸 필터의 버전을 지정합니다. -1, 0, 1, 2 중 하나일 수 있습니다. 1보다 큰 값은 해당 버전을 아직 이해하지 못하는 이전 버전의 Git과 호환되지 않을 수 있습니다. 여러 버전이 섞인 환경에서 작업할 때는 주의하세요.

    기본값은 -1입니다.

    -1이면 Git은 저장소에 있는 변경된 경로 블룸 필터의 버전을 사용하며, 필터가 없으면 기본값은 1입니다.

    0이면 Git은 블룸 필터를 읽지 않으며, 쓰라는 지시를 받으면 버전 1 블룸 필터를 씁니다.

    1이면 Git은 버전 1 블룸 필터만 읽고 버전 1 블룸 필터를 씁니다.

    2이면 Git은 버전 2 블룸 필터만 읽고 버전 2 블룸 필터를 씁니다.

    자세한 내용은 [git-commit-graph(1)](git-commit-graph.md)를 참고하세요.

completion.commands

:   git-completion.bash가 자동 완성되는 명령 목록에 명령을 추가하거나 제거하는 데만 사용합니다. 일반적으로 사용자용 명령과 몇 가지 선택된 명령만 자동 완성됩니다. 이 변수에 공백으로 구분하여 명령을 더 추가할 수 있습니다. 명령 앞에 *-* 를 붙이면 기존 목록에서 제거합니다.

core.fileMode

:   작업 트리 파일의 실행 가능 비트를 존중할지 Git에 알려 줍니다.

    일부 파일 시스템은 실행 가능으로 표시된 파일을 체크아웃할 때 실행 가능 비트를 잃어버리거나, 실행 가능하지 않은 파일을 실행 가능 비트가 켜진 상태로 체크아웃합니다. [git-clone(1)](git-clone.md)이나 [git-init(1)](git-init.md)은 파일 시스템을 조사하여 실행 가능 비트를 올바르게 처리하는지 확인하며, 이 변수는 필요에 따라 자동으로 설정됩니다.

    그러나 저장소가 파일 모드를 올바르게 처리하는 파일 시스템에 있어 만들 때 이 변수가 *true* 로 설정되었더라도, 나중에 파일 모드를 잃어버리는 다른 환경에서 접근하게 될 수 있습니다(예: CIFS 마운트를 통해 ext4를 내보내거나, Cygwin으로 만든 저장소를 Git for Windows나 Eclipse로 여는 경우). 그런 경우 이 변수를 *false* 로 설정해야 할 수 있습니다. [git-update-index(1)](git-update-index.md)를 참고하세요.

    기본값은 참입니다(구성 파일에 core.filemode가 지정되지 않은 경우).

core.hideDotFiles

:   (Windows 전용) 참이면 새로 만든 디렉터리와 이름이 점으로 시작하는 파일을 숨김으로 표시합니다. *dotGitOnly* 이면 `.git/` 디렉터리만 숨기고 점으로 시작하는 다른 파일은 숨기지 않습니다. 기본 모드는 *dotGitOnly* 입니다.

core.ignoreCase

:   APFS, HFS+, FAT, NTFS 등 대소문자를 구분하지 않는 파일 시스템에서 Git이 더 잘 동작하도록 여러 우회 방법을 활성화하는 내부 변수입니다. 예를 들어 Git이 "Makefile"을 예상하는데 디렉터리 목록에서 "makefile"을 찾으면, Git은 실제로 같은 파일이라고 가정하고 계속 "Makefile"로 기억합니다.

    기본값은 거짓이지만, [git-clone(1)](git-clone.md)이나 [git-init(1)](git-init.md)은 저장소를 만들 때 조사하여 적절하면 core.ignoreCase를 참으로 설정합니다.

    Git은 사용 중인 운영 체제와 파일 시스템에 맞게 이 변수가 올바르게 구성되어 있는 것에 의존합니다. 이 값을 수정하면 예상하지 못한 동작이 발생할 수 있습니다.

core.precomposeUnicode

:   이 옵션은 Mac OS용 Git 구현에서만 사용됩니다. core.precomposeUnicode=true이면 Git은 Mac OS가 수행한 파일 이름의 유니코드 분해를 되돌립니다. Mac OS와 Linux 또는 Windows 사이에 저장소를 공유할 때 유용합니다. (Git for Windows 1.7.10 이상이나 cygwin 1.7의 Git이 필요합니다.) 거짓이면 Git은 파일 이름을 완전히 투명하게 처리하며, 이는 이전 버전의 Git과 하위 호환됩니다.

core.protectHFS

:   참으로 설정하면 HFS+ 파일 시스템에서 `.git`과 동등하다고 간주될 경로의 체크아웃을 허용하지 않습니다. 기본값은 Mac OS에서는 `true`, 다른 곳에서는 `false`입니다.

core.protectNTFS

:   참으로 설정하면 8.3 "짧은" 이름과 충돌하는 등 NTFS 파일 시스템에서 문제를 일으킬 경로의 체크아웃을 허용하지 않습니다. 기본값은 Windows에서는 `true`, 다른 곳에서는 `false`입니다.

core.fsmonitor

:   참으로 설정하면 이 작업 디렉터리에 대해 내장 파일 시스템 모니터 데몬([git-fsmonitor--daemon(1)](git-fsmonitor--daemon.md))을 활성화합니다.

    훅 기반 파일 시스템 모니터와 마찬가지로 내장 파일 시스템 모니터는 파일이 많은 작업 디렉터리에서 Git 인덱스를 새로 고쳐야 하는 Git 명령(예: `git status`)의 속도를 높일 수 있습니다. 내장 모니터를 사용하면 외부 서드파티 도구를 설치하고 관리할 필요가 없습니다.

    내장 파일 시스템 모니터는 현재 제한된 플랫폼에서만 사용할 수 있습니다. 현재는 Windows와 MacOS가 포함됩니다.

    그 외의 경우 이 변수에는 "fsmonitor" 훅 명령의 경로 이름이 들어 있습니다.

    이 훅 명령은 요청한 날짜/시각 이후에 변경되었을 수 있는 모든 파일을 식별하는 데 사용됩니다. 이 정보로 변경되지 않은 파일을 불필요하게 검사하지 않게 하여 git의 속도를 높입니다.

    [githooks(5)](githooks.md)의 "fsmonitor-watchman" 절을 참고하세요.

    명령줄에서 쓰는 버전과 IDE 도구에 있는 다른 버전처럼 여러 버전의 Git을 동시에 사용한다면, `core.fsmonitor`의 정의가 훅 경로 이름 외에 불리언 값도 허용하도록 확장되었다는 점에 유의하세요. Git 버전 2.35.1 이하는 불리언 값을 이해하지 못하며 "true"나 "false" 값을 호출할 훅 경로 이름으로 간주합니다. Git 버전 2.26부터 2.35.1까지는 훅 프로토콜 V2를 기본으로 사용하며 fsmonitor를 사용하지 않는 방식(전체 검사)으로 대체합니다. 2.26 이전의 Git 버전은 훅 프로토콜 V1을 기본으로 사용하며 보고할 변경 사항이 없다고 조용히 가정하므로(검사 없음) 상태 명령이 불완전한 결과를 보고할 수 있습니다. 따라서 내장 파일 시스템 모니터를 사용하기 전에 모든 Git 버전을 업그레이드하는 것이 가장 좋습니다.

core.fsmonitorHookVersion

:   "fsmonitor" 훅을 호출할 때 사용할 프로토콜 버전을 설정합니다.

    현재 버전 1과 2가 있습니다. 이를 설정하지 않으면 먼저 버전 2를 시도하고 실패하면 버전 1을 시도합니다. 버전 1은 타임스탬프를 입력으로 사용하여 그 시각 이후 어떤 파일이 변경되었는지 판단하지만, Watchman 같은 일부 모니터는 타임스탬프를 사용할 때 경쟁 조건이 있습니다. 버전 2는 불투명한 문자열을 사용하므로, 경쟁 조건 없이 어떤 파일이 변경되었는지 판단하는 데 사용할 수 있는 것을 모니터가 반환할 수 있습니다.

core.trustctime

:   거짓이면 인덱스와 작업 트리 사이의 ctime 차이를 무시합니다. inode 변경 시각이 Git 밖의 무언가(파일 시스템 크롤러와 일부 백업 시스템)에 의해 정기적으로 수정될 때 유용합니다. [git-update-index(1)](git-update-index.md)를 참고하세요. 기본값은 참입니다.

core.useNanosec

:   참이면 (Git이 이 옵션을 따르도록 컴파일된 경우) 인덱스와 작업 트리 사이의 ctime과 mtime을 비교할 때 나노초 정밀도를 사용합니다. 일부 플랫폼에서는 안전하지 않습니다. [Racy Git](https://github.com/git/git/blob/v2.98.0/Documentation/technical/racy-git.adoc)을 참고하세요. 기본값은 거짓입니다.

core.splitIndex

:   참이면 인덱스의 분할 인덱스(split-index) 기능을 사용합니다. [git-update-index(1)](git-update-index.md)를 참고하세요. 기본값은 거짓입니다.

core.untrackedCache

:   인덱스의 추적되지 않는 파일 캐시(untracked cache) 기능을 어떻게 할지 결정합니다. 이 변수를 설정하지 않거나 `keep`으로 설정하면 유지됩니다. `true`로 설정하면 자동으로 추가됩니다. `false`로 설정하면 자동으로 제거됩니다. `true`로 설정하기 전에 시스템에서 mtime이 제대로 동작하는지 확인해야 합니다. [git-update-index(1)](git-update-index.md)를 참고하세요. 기본값은 `keep`이지만, `feature.manyFiles`가 활성화되어 있으면 이 설정의 기본값이 `true`가 됩니다.

core.checkStat

:   없거나 `default`로 설정하면 Git이 파일을 살펴본 뒤 파일이 수정되었는지 감지하기 위해 stat 구조체의 여러 필드를 검사합니다. 이 구성 변수를 `minimal`로 설정하면 이 필드 중 mtime과 ctime의 초 미만 부분, 파일 소유자의 uid와 gid, inode 번호(및 Git이 이를 사용하도록 컴파일된 경우 장치 번호)가 검사에서 제외되고, mtime(및 `core.trustCtime`이 설정된 경우 ctime)의 초 단위 부분과 파일 크기만 검사합니다.

    일부 필드에 사용 가능한 값을 남기지 않는 Git 구현(예: JGit)이 있습니다. 이 필드를 비교에서 제외하면 같은 저장소를 이러한 다른 시스템이 동시에 사용할 때 `minimal` 모드가 상호 운용성에 도움이 될 수 있습니다.

core.quotePath

:   경로를 출력하는 명령(예: *ls-files*, *diff*)은 경로 이름의 "특이한" 문자를 인용 처리합니다. 경로 이름을 큰따옴표로 묶고, C가 제어 문자(예: TAB은 `\t`, LF는 `\n`, 백슬래시는 `\\`)나 0x80보다 큰 값을 갖는 바이트(예: UTF-8에서 "micro"는 8진수 `\302\265`)를 이스케이프하는 것과 같은 방식으로 그 문자를 백슬래시로 이스케이프합니다. 이 변수를 거짓으로 설정하면 0x80보다 큰 바이트를 더 이상 "특이한" 것으로 간주하지 않습니다. 큰따옴표, 백슬래시, 제어 문자는 이 변수의 설정과 관계없이 항상 이스케이프됩니다. 단순한 스페이스 문자는 "특이한" 것으로 간주하지 않습니다. 많은 명령에서 `-z` 옵션을 사용하면 경로 이름을 완전히 있는 그대로 출력할 수 있습니다. 기본값은 참입니다.

core.eol

:   텍스트로 표시된 파일(`text` 어트리뷰트가 설정되어 있거나, `text=auto`이고 Git이 내용을 텍스트로 자동 감지한 파일)에 대해 작업 디렉터리에서 사용할 줄 끝 유형을 설정합니다. 선택할 수 있는 값은 *lf*, *crlf*, 그리고 플랫폼의 기본 줄 끝을 사용하는 *native* 입니다. 기본값은 `native`입니다. 줄 끝 변환에 대한 자세한 내용은 [gitattributes(5)](gitattributes.md)를 참고하세요. `core.autocrlf`가 `true` 또는 `input`으로 설정되어 있으면 이 값은 무시됩니다.

core.safecrlf

:   참이면 줄 끝 변환이 활성화되어 있을 때 `CRLF` 변환을 되돌릴 수 있는지 Git이 확인합니다. Git은 명령이 작업 트리의 파일을 직접 또는 간접적으로 수정하는지 검증합니다. 예를 들어 파일을 커밋한 다음 같은 파일을 체크아웃하면 작업 트리에 원래 파일이 나와야 합니다. 현재 `core.autocrlf` 설정에서 그렇지 않다면 Git은 그 파일을 거부합니다. 이 변수를 "warn"으로 설정할 수도 있으며, 그 경우 Git은 되돌릴 수 없는 변환에 대해 경고만 하고 작업을 계속합니다.

    CRLF 변환에는 데이터가 손상될 약간의 가능성이 있습니다. 활성화하면 Git은 커밋할 때 CRLF를 LF로, 체크아웃할 때 LF를 CRLF로 변환합니다. 커밋 전에 LF와 CRLF가 섞여 있던 파일은 Git이 다시 만들어 낼 수 없습니다. 텍스트 파일에서는 이것이 올바른 동작입니다. 저장소에 LF 줄 끝만 있도록 줄 끝을 바로잡기 때문입니다. 그러나 실수로 텍스트로 분류된 바이너리 파일에서는 변환이 데이터를 손상시킬 수 있습니다.

    그런 손상을 일찍 알아차리면 .gitattributes에 변환 유형을 명시적으로 설정하여 쉽게 고칠 수 있습니다. 커밋한 직후에는 작업 트리에 원래 파일이 여전히 있으며 이 파일은 아직 손상되지 않았습니다. 이 파일이 바이너리라고 Git에 명시적으로 알리면 Git은 파일을 적절히 처리합니다.

    안타깝게도 줄 끝이 섞인 텍스트 파일을 정리하는 바람직한 효과와 바이너리 파일을 손상시키는 바람직하지 않은 효과를 구별할 수는 없습니다. 두 경우 모두 CRLF가 되돌릴 수 없는 방식으로 제거됩니다. 텍스트 파일에서는 CRLF가 줄 끝이므로 이것이 올바른 동작이지만, 바이너리 파일에서는 CRLF 변환이 데이터를 손상시킵니다.

    이 안전 검사가 `core.eol`과 `core.autocrlf`의 다른 설정에서도 체크아웃이 원래 파일과 동일한 파일을 생성한다는 뜻은 아니며, 현재 설정에서만 그렇다는 뜻입니다. 예를 들어 `LF`가 있는 텍스트 파일은 `core.eol=lf`에서 받아들여지고 나중에 `core.eol=crlf`로 체크아웃될 수 있으며, 그 경우 원래 파일에는 `LF`가 있었지만 결과 파일에는 `CRLF`가 들어 있게 됩니다. 그러나 두 작업 트리 모두에서 줄 끝은 일관됩니다. 즉, 모두 `LF`이거나 모두 `CRLF`이며 결코 섞이지 않습니다. 줄 끝이 섞인 파일은 `core.safecrlf` 메커니즘이 보고합니다.

core.autocrlf

:   이 변수를 "true"로 설정하는 것은 모든 파일에 `text` 어트리뷰트를 "auto"로 설정하고 core.eol을 "crlf"로 설정하는 것과 같습니다. 작업 디렉터리에는 `CRLF` 줄 끝을 두고 저장소에는 LF 줄 끝을 두고 싶다면 참으로 설정하세요. 이 변수를 *input* 으로 설정할 수도 있으며, 그 경우 출력 변환을 수행하지 않습니다.

core.checkRoundtripEncoding

:   `working-tree-encoding` 어트리뷰트([gitattributes(5)](gitattributes.md) 참고)에 사용된 경우 Git이 UTF-8 왕복 검사를 수행할 인코딩의 목록이며, 쉼표나 공백으로 구분합니다. 기본값은 `SHIFT-JIS`입니다.

core.symlinks

:   거짓이면 심볼릭 링크를 링크 텍스트가 들어 있는 작은 일반 파일로 체크아웃합니다. [git-update-index(1)](git-update-index.md)와 [git-add(1)](git-add.md)는 기록된 유형을 일반 파일로 바꾸지 않습니다. 심볼릭 링크를 지원하지 않는 FAT 같은 파일 시스템에서 유용합니다.

    기본값은 참이지만, [git-clone(1)](git-clone.md)이나 [git-init(1)](git-init.md)은 저장소를 만들 때 조사하여 적절하면 core.symlinks를 거짓으로 설정합니다.

core.gitProxy

:   페치에 Git 프로토콜을 사용할 때 원격 서버에 직접 연결하는 대신 (*command host port* 형태로) 실행할 "프록시 명령"입니다. 변수 값이 "COMMAND for DOMAIN" 형식이면 지정한 도메인 문자열로 끝나는 호스트 이름에만 명령을 적용합니다. 이 변수는 여러 번 설정할 수 있으며 주어진 순서대로 일치시켜 처음 일치하는 것을 사용합니다.

    `GIT_PROXY_COMMAND` 환경 변수(특별한 "for" 처리 없이 항상 보편적으로 적용됨)로 재정의할 수 있습니다.

    특수 문자열 `none`을 프록시 명령으로 사용하면 주어진 도메인 패턴에 프록시를 사용하지 않도록 지정할 수 있습니다. 외부 도메인에는 공통 프록시를 기본으로 사용하면서 방화벽 안의 서버는 프록시 사용에서 제외할 때 유용합니다.

core.sshCommand

:   이 변수를 설정하면 `git fetch`와 `git push`는 원격 시스템에 연결해야 할 때 `ssh` 대신 지정한 명령을 사용합니다. 명령은 `GIT_SSH_COMMAND` 환경 변수와 같은 형식이며, 환경 변수가 설정되어 있으면 그것이 이 설정을 재정의합니다.

core.ignoreStat

:   참이면 Git은 인덱스와 작업 트리 모두에서 동일하게 업데이트한 추적 파일에 "assume-unchanged" 비트를 설정하여, 파일이 변경되었는지 감지하기 위한 lstat() 호출을 피합니다.

    파일이 Git 밖에서 수정되면 사용자가 수정된 파일을 명시적으로 스테이징해야 합니다(예: [git-update-index(1)](git-update-index.md)의 *예제* 절 참고). Git은 일반적으로 그런 파일의 변경 사항을 감지하지 않습니다.

    CIFS/Microsoft Windows처럼 lstat() 호출이 매우 느린 시스템에서 유용합니다.

    기본값은 거짓입니다.

core.preferSymlinkRefs

:   HEAD와 다른 심볼릭 참조 파일에 기본 "symref" 형식 대신 심볼릭 링크를 사용합니다. HEAD가 심볼릭 링크일 것으로 예상하는 오래된 스크립트를 사용할 때 필요한 경우가 있습니다.

    이 구성은 사용 중단되었으며 Git 3.0에서 제거될 예정입니다. 심볼릭 참조는 항상 텍스트 symref로 기록될 것입니다.

core.alternateRefsCommand

:   대체 저장소(alternate)에서 사용 가능한 이력의 끝을 알릴 때 [git-for-each-ref(1)](git-for-each-ref.md) 대신 셸로 지정한 명령을 실행합니다. 첫 번째 인수는 대체 저장소의 절대 경로입니다. 출력에는 한 줄에 하나의 16진수 객체 ID가 들어 있어야 합니다(즉, `git for-each-ref --format=`'%(`objectname`)' 의 출력과 같음).

    일반적으로 `git for-each-ref`를 구성 값에 직접 넣을 수는 없습니다. 저장소 경로를 인수로 받지 않기 때문입니다(다만 위의 명령을 셸 스크립트로 감쌀 수는 있습니다).

core.alternateRefsPrefixes

:   대체 저장소의 참조를 나열할 때 주어진 접두사로 시작하는 참조만 나열합니다. 접두사는 [git-for-each-ref(1)](git-for-each-ref.md)의 인수로 주어진 것처럼 일치시킵니다. 여러 접두사를 나열하려면 공백으로 구분하세요. `core.alternateRefsCommand`가 설정되어 있으면 `core.alternateRefsPrefixes`를 설정해도 효과가 없습니다.

core.bare

:   참이면 이 저장소를 *베어* 저장소로 간주하며 연결된 작업 디렉터리가 없는 것으로 봅니다. 이 경우 [git-add(1)](git-add.md)나 [git-merge(1)](git-merge.md)처럼 작업 디렉터리가 필요한 여러 명령이 비활성화됩니다.

    이 설정은 저장소를 만들 때 [git-clone(1)](git-clone.md)이나 [git-init(1)](git-init.md)이 자동으로 추측합니다. 기본적으로 "/.git"으로 끝나는 저장소는 베어가 아닌 것으로(bare = false), 다른 모든 저장소는 베어인 것으로(bare = true) 간주합니다.

core.worktree

:   작업 트리의 루트 경로를 설정합니다. `GIT_COMMON_DIR` 환경 변수가 설정되어 있으면 core.worktree는 무시되며 작업 트리의 루트를 결정하는 데 사용되지 않습니다. `GIT_WORK_TREE` 환경 변수와 `--work-tree` 명령줄 옵션으로 재정의할 수 있습니다. 값은 절대 경로이거나, --git-dir 또는 GIT_DIR로 지정되거나 자동으로 탐색된 .git 디렉터리의 경로를 기준으로 한 상대 경로일 수 있습니다. --git-dir이나 GIT_DIR은 지정했지만 --work-tree, GIT_WORK_TREE, core.worktree를 모두 지정하지 않으면 현재 작업 디렉터리를 작업 트리의 최상위로 간주합니다.

    이 변수는 어떤 디렉터리의 ".git" 하위 디렉터리에 있는 구성 파일에 설정되어 있고 그 값이 그 디렉터리와 다르더라도 존중됩니다(예: "/path/to/.git/config"에 core.worktree가 "/different/path"로 설정된 경우). 이는 대부분 잘못된 구성입니다. "/path/to" 디렉터리에서 Git 명령을 실행해도 여전히 "/different/path"를 작업 트리의 루트로 사용하므로, 무엇을 하는지 알고 있는 경우(예: 저장소의 일반적인 작업 트리와 다른 위치에 같은 인덱스의 읽기 전용 스냅샷을 만드는 경우)가 아니라면 혼란을 일으킬 수 있습니다.

core.lockfilePid

:   참이면 Git은 잠금 파일과 함께 PID 파일을 만듭니다. 잠금 획득에 실패하고 PID 파일이 있으면 Git은 잠금을 보유한 프로세스가 아직 실행 중인지를 포함하여 그 프로세스에 대한 추가 진단 정보를 제공할 수 있습니다. 기본값은 `false`입니다.

    PID 파일의 이름은 `.lock` 접미사 앞에 `~pid`를 넣어 정합니다. 예를 들어 잠금 파일이 `index.lock`이면 PID 파일은 `index~pid.lock`입니다. 파일에는 `pid <value>` 형식의 한 줄과 그 뒤의 줄바꿈이 들어 있습니다.

core.logAllRefUpdates

:   reflog를 활성화합니다. 참조 &lt;ref&gt; 의 업데이트는 "`$GIT_DIR/logs/<ref>`" 파일에 새 SHA-1과 이전 SHA-1, 날짜/시각, 업데이트 이유를 덧붙여 기록하지만, 파일이 있을 때만 그렇게 합니다. 이 구성 변수를 `true`로 설정하면 브랜치 헤드(즉, `refs/heads/` 아래), 원격 참조(즉, `refs/remotes/` 아래), 노트 참조(즉, `refs/notes/` 아래), 심볼릭 참조 `HEAD`에 대해 누락된 "`$GIT_DIR/logs/<ref>`" 파일이 자동으로 만들어집니다. `always`로 설정하면 `ORIG_HEAD` 같은 루트 참조를 포함하여 모든 참조에 대해 누락된 reflog가 자동으로 만들어집니다.

    이 정보로 "2일 전"에 어느 커밋이 브랜치의 끝이었는지 알아낼 수 있습니다.

    이 값은 연결된 작업 디렉터리가 있는 저장소에서는 기본적으로 참이고, 베어 저장소에서는 기본적으로 거짓입니다.

core.repositoryFormatVersion

:   저장소 형식과 레이아웃 버전을 식별하는 내부 변수입니다. [gitrepository-layout(5)](gitrepository-layout.md)을 참고하세요.

core.sharedRepository

:   *group*(또는 *true*)이면 그룹의 여러 사용자가 저장소를 공유할 수 있게 합니다(모든 파일과 객체를 그룹이 쓸 수 있도록 함). *all*(또는 *world* 나 *everybody*)이면 그룹이 공유할 수 있을 뿐 아니라 모든 사용자가 저장소를 읽을 수 있습니다. *umask*(또는 *false*)이면 Git은 umask(2)가 보고하는 권한을 사용합니다. *0xxx* 가 8진수일 때 *0xxx* 이면 저장소의 파일이 이 모드 값을 갖습니다. *0xxx* 는 사용자의 umask 값을 재정의합니다(반면 다른 옵션은 사용자의 umask 값에서 요청된 부분만 재정의합니다). 예: *0660* 은 소유자와 그룹이 저장소를 읽고 쓸 수 있지만 다른 사람은 접근할 수 없게 합니다(umask가 예를 들어 *0022* 가 아닌 한 *group* 과 동등함). *0640* 은 그룹이 읽을 수 있지만 쓸 수 없는 저장소입니다. [git-init(1)](git-init.md)을 참고하세요. 기본값은 거짓입니다.

core.warnAmbiguousRefs

:   참이면 전달한 참조 이름이 모호하여 저장소의 여러 참조와 일치할 수 있을 때 Git이 경고합니다. 기본값은 참입니다.

core.compression

:   기본 압축 수준을 나타내는 -1..9의 정수입니다. -1은 zlib 기본값입니다. 0은 압축하지 않음을 뜻하고, 1..9는 다양한 속도/크기 절충이며 9가 가장 느립니다. 설정하면 `core.looseCompression`, `pack.compression` 같은 다른 압축 변수의 기본값이 됩니다.

core.looseCompression

:   팩 파일에 없는 객체의 압축 수준을 나타내는 -1..9의 정수입니다. -1은 zlib 기본값입니다. 0은 압축하지 않음을 뜻하고, 1..9는 다양한 속도/크기 절충이며 9가 가장 느립니다. 설정하지 않으면 기본값은 core.compression입니다. 그것도 설정되어 있지 않으면 기본값은 1(가장 빠른 속도)입니다.

core.packedGitWindowSize

:   한 번의 매핑 작업에서 메모리에 매핑할 팩 파일의 바이트 수입니다. 윈도우 크기가 크면 시스템이 적은 수의 큰 팩 파일을 더 빨리 처리할 수 있습니다. 윈도우 크기가 작으면 운영 체제의 메모리 관리자 호출이 늘어나 성능에 부정적인 영향을 주지만, 많은 수의 큰 팩 파일에 접근할 때는 성능이 좋아질 수 있습니다.

    기본값은 컴파일 시 NO_MMAP이 설정되었으면 1 MiB, 그렇지 않으면 32비트 플랫폼에서 32 MiB, 64비트 플랫폼에서 1 GiB입니다. 이는 모든 사용자/운영 체제에 적절할 것입니다. 아마 이 값을 조정할 필요는 없을 것입니다.

    일반적인 단위 접미사 *k*, *m*, *g* 가 지원됩니다.

core.packedGitLimit

:   팩 파일에서 메모리에 동시에 매핑할 최대 바이트 수입니다. 작업을 완료하기 위해 한 번에 이보다 많은 바이트에 접근해야 하면 Git은 기존 영역의 매핑을 해제하여 프로세스의 가상 주소 공간을 회수합니다.

    기본값은 32비트 플랫폼에서 256 MiB, 64비트 플랫폼에서 32 TiB(사실상 무제한)입니다. 이는 가장 큰 프로젝트를 제외하고 모든 사용자/운영 체제에 적절할 것입니다. 아마 이 값을 조정할 필요는 없을 것입니다.

    일반적인 단위 접미사 *k*, *m*, *g* 가 지원됩니다.

core.deltaBaseCacheLimit

:   여러 델타 객체가 참조할 수 있는 기준 객체를 캐시하기 위해 스레드당 예약할 최대 바이트 수입니다. 압축을 푼 기준 객체 전체를 캐시에 저장하면 Git은 자주 사용하는 기준 객체를 여러 번 풀고 압축 해제하는 일을 피할 수 있습니다.

    기본값은 모든 플랫폼에서 96 MiB입니다. 이는 가장 큰 프로젝트를 제외하고 모든 사용자/운영 체제에 적절할 것입니다. 아마 이 값을 조정할 필요는 없을 것입니다.

    일반적인 단위 접미사 *k*, *m*, *g* 가 지원됩니다.

core.bigFileThreshold

:   "큰" 파일로 간주할 파일의 크기입니다. 아래에서 설명하는 것처럼 이 값은 여러 git 명령의 동작과 그런 파일이 저장소에 저장되는 방식을 바꿉니다. 기본값은 512 MiB입니다. 일반적인 단위 접미사 *k*, *m*, *g* 가 지원됩니다.

    구성된 한도를 넘는 파일은 다음과 같이 처리됩니다.

    - 델타 압축을 시도하지 않고 deflate로 압축하여 팩 파일에 저장합니다.

        기본 한도는 주로 이 사용 사례를 염두에 두고 설정되었습니다. 이 한도에서는 대부분의 프로젝트에서 소스 코드와 다른 텍스트 파일은 델타 압축되지만, 더 큰 바이너리 미디어 파일은 그렇지 않습니다.

        큰 파일을 델타 압축 없이 저장하면 디스크 사용량이 약간 늘어나는 대신 과도한 메모리 사용을 피할 수 있습니다.

    - "binary"로 표시된 것처럼 취급됩니다([gitattributes(5)](gitattributes.md) 참고). 예를 들어 [git-log(1)](git-log.md)와 [git-diff(1)](git-diff.md)는 이 한도를 넘는 파일의 diff를 계산하지 않습니다.
    - 일반적으로 쓸 때 스트리밍되므로, 약간의 고정 오버헤드가 드는 대신 과도한 메모리 사용을 피할 수 있습니다. 이를 활용하는 명령에는 [git-archive(1)](git-archive.md), [git-fast-import(1)](git-fast-import.md), [git-index-pack(1)](git-index-pack.md), [git-unpack-objects(1)](git-unpack-objects.md), [git-fsck(1)](git-fsck.md)가 있습니다.

core.excludesFile

:   `.gitignore`(디렉터리별)와 `.git/info/exclude`에 더해, 추적하지 않을 경로를 기술하는 패턴이 들어 있는 파일의 경로 이름을 지정합니다. 기본값은 `$XDG_CONFIG_HOME/git/ignore`입니다. `$XDG_CONFIG_HOME`이 설정되어 있지 않거나 비어 있으면 `$HOME/.config/git/ignore`를 대신 사용합니다. [gitignore(5)](gitignore.md)를 참고하세요.

core.askPass

:   대화형으로 비밀번호를 요청하는 일부 명령(예: svn과 http 인터페이스)에 이 변수의 값으로 주어진 외부 프로그램을 사용하도록 지시할 수 있습니다. `GIT_ASKPASS` 환경 변수로 재정의할 수 있습니다. 설정하지 않으면 `SSH_ASKPASS` 환경 변수의 값을 사용하고, 그것도 없으면 단순한 비밀번호 프롬프트를 사용합니다. 외부 프로그램에는 적절한 프롬프트가 명령줄 인수로 주어지며, 외부 프로그램은 비밀번호를 표준 출력에 써야 합니다.

core.attributesFile

:   `.gitattributes`(디렉터리별)와 `.git/info/attributes`에 더해, 어트리뷰트([gitattributes(5)](gitattributes.md) 참고)가 들어 있는 파일의 경로 이름을 지정합니다. 기본값은 `$XDG_CONFIG_HOME/git/attributes`입니다. `$XDG_CONFIG_HOME`이 설정되어 있지 않거나 비어 있으면 `$HOME/.config/git/attributes`를 대신 사용합니다.

core.hooksPath

:   기본적으로 Git은 `$GIT_DIR/hooks` 디렉터리에서 훅을 찾습니다. 이를 `/etc/git/hooks` 같은 다른 경로로 설정하면 Git은 그 디렉터리에서 훅을 찾으려고 합니다. 예를 들어 `$GIT_DIR/hooks/pre-receive` 대신 `/etc/git/hooks/pre-receive`를 찾습니다.

    경로는 절대 경로이거나 상대 경로일 수 있습니다. 상대 경로는 훅이 실행되는 디렉터리를 기준으로 합니다([githooks(5)](githooks.md)의 "설명" 절 참고).

    이 구성 변수는 저장소별로 구성하는 대신 Git 훅을 중앙에서 구성하고 싶을 때, 또는 기본 훅을 변경한 `init.templateDir`을 두는 것보다 더 유연하고 중앙 집중적인 대안으로 유용합니다.

    `core.hooksPath`를 `/dev/null`로 설정하여 모든 훅을 완전히 비활성화할 수도 있습니다. 이는 보통 숙련된 사용자가 `git -c core.hooksPath=/dev/null` ... 형태의 구성 매개변수를 사용하여 명령별로 적용할 때만 권장됩니다.

core.editor

:   편집기를 실행하여 메시지를 편집할 수 있게 하는 `commit`과 `tag` 같은 명령은, 이 변수가 설정되어 있고 환경 변수 `GIT_EDITOR`가 설정되어 있지 않을 때 이 변수의 값을 사용합니다. [git-var(1)](git-var.md)를 참고하세요.

core.commentChar
core.commentString

:   메시지를 편집할 수 있게 하는 `commit`과 `tag` 같은 명령은 이 문자로 시작하는 줄을 주석으로 간주하고 편집기가 돌아온 뒤 제거합니다(기본값 *#*). 스크립트는 `git var GIT_COMMENT_STRING`으로 주석 문자열을 조회할 수 있습니다.

    "auto"로 설정하면 `git-commit`은 기존 커밋 메시지의 어느 줄에서도 첫 문자가 아닌 문자를 선택합니다. 이 값에 대한 지원은 다음과 같은 제한 때문에 사용 중단되었으며 Git 3.0에서 제거될 예정입니다.

    - 커밋 메시지 템플릿에 주석을 추가하는 것과 호환되지 않습니다. 여기에는 `cherry-pick`, `merge`, `rebase`, `revert`가 커밋 메시지에 추가하는 충돌 주석도 포함됩니다.
    - `prepare-commit-msg` 훅에서 커밋 메시지에 주석을 추가하는 것과 호환되지 않습니다.
    - 리베이스할 때 `fixup`, `squash` 명령과 호환되지 않습니다.
    - `git notes`가 이를 존중하지 않습니다.

    이 두 변수는 서로의 별칭이며, 최신 버전의 Git에서는 `commentChar`에 문자열(예: `//` 또는 ⁑⁕⁑)을 자유롭게 사용할 수 있습니다. v2.45.0 이전 버전의 Git은 `commentString`은 무시하지만, 단일 ASCII 바이트보다 긴 `commentChar` 값은 거부합니다. 구성을 이전 버전과 최신 버전의 Git에서 함께 사용할 계획이라면 둘 다 지정하는 것이 좋습니다.

    ```text
    [core]
    # single character for older versions
    commentChar = "#"
    # string for newer versions (which will override commentChar
    # because it comes later in the file)
    commentString = "//"
    ```

core.filesRefLockTimeout

:   개별 참조를 잠그려고 할 때 재시도하는 시간(밀리초)입니다. 값 0은 재시도하지 않음을, -1은 무기한 시도함을 뜻합니다. 기본값은 100입니다(즉, 100ms 동안 재시도).

core.packedRefsTimeout

:   `packed-refs` 파일을 잠그려고 할 때 재시도하는 시간(밀리초)입니다. 값 0은 재시도하지 않음을, -1은 무기한 시도함을 뜻합니다. 기본값은 1000입니다(즉, 1초 동안 재시도).

core.configLockTimeout

:   쓰기 위해 구성 파일을 잠그려고 할 때 재시도하는 시간(밀리초)입니다. 값 0은 재시도하지 않음을, -1은 무기한 시도함을 뜻합니다. 기본값은 1000입니다(즉, 1초 동안 재시도). 이 값은 잠금을 얻기 전에 이미 디스크에 있는 구성에서 읽으므로 다른 옵션처럼 영구적으로 설정할 수 있습니다.

core.pager

:   Git 명령이 사용할 텍스트 뷰어(예: *less*)입니다. 값은 셸이 해석합니다. 우선순위는 `$GIT_PAGER` 환경 변수, `core.pager` 구성, `$PAGER`, 컴파일 시 선택된 기본값(보통 *less*) 순입니다.

    `LESS` 환경 변수가 설정되어 있지 않으면 Git은 이를 `FRX`로 설정합니다(`LESS` 환경 변수가 설정되어 있으면 Git은 전혀 바꾸지 않습니다). `LESS`에 대한 Git의 기본 설정을 선택적으로 재정의하려면 `core.pager`를 예를 들어 `less -S`로 설정할 수 있습니다. Git이 이를 셸에 전달하면 최종 명령은 `LESS=FRX less -S`가 됩니다. 환경은 `S` 옵션을 설정하지 않지만 명령줄이 설정하여 긴 줄을 자르도록 less에 지시합니다. 마찬가지로 `core.pager`를 `less -+F`로 설정하면 환경에서 지정된 `F` 옵션이 명령줄에서 비활성화되어, `less`의 "한 화면이면 종료" 동작이 비활성화됩니다.

    옵션을 비활성화하는 또 다른 방법은 `core.pager` 앞에 `LESS=`"RX" 를 붙여 `-F`를 제거하거나, `LESS=`"" 를 붙여 모든 옵션을 재정의하는 것입니다. 이는 `core.pager` 명령이 결국 `less`를 실행하거나, `LESS` 환경 변수는 존중하지만 `LESS` 옵션을 재정의할 명령줄 옵션이 없는 명령을 실행할 때 유용합니다.

    특정 명령에 대해서만 일부 플래그를 활성화할 수도 있습니다. 예를 들어 `pager.blame`을 `less -S`로 설정하면 `git blame`에서만 줄 자르기가 활성화됩니다.

    마찬가지로 `LV` 환경 변수가 설정되어 있지 않으면 Git은 이를 `-c`로 설정합니다. `LV`를 다른 값으로 내보내거나 `core.pager`를 `lv +c`로 설정하여 이 설정을 재정의할 수 있습니다.

core.whitespace

:   알아차려야 할 일반적인 공백 문제를 쉼표로 구분한 목록입니다. *git diff* 는 `color.diff.whitespace`를 사용하여 이를 강조하고, *git apply --whitespace=error* 는 이를 오류로 간주합니다. 앞에 `-`를 붙여 비활성화할 수 있습니다(예: `-trailing-space`).

    - `blank-at-eol`은 줄 끝의 후행 공백을 오류로 취급합니다(기본적으로 활성화됨).
    - `space-before-tab`은 줄의 앞쪽 들여쓰기 부분에서 탭 문자 바로 앞에 나타나는 스페이스 문자를 오류로 취급합니다(기본적으로 활성화됨).
    - `indent-with-non-tab`은 동등한 탭 대신 스페이스 문자로 들여쓴 줄을 오류로 취급합니다(기본적으로 활성화되지 않음).
    - `tab-in-indent`는 줄의 앞쪽 들여쓰기 부분에 있는 탭 문자를 오류로 취급합니다(기본적으로 활성화되지 않음).
    - `blank-at-eof`는 파일 끝에 추가된 빈 줄을 오류로 취급합니다(기본적으로 활성화됨).
    - `trailing-space`는 `blank-at-eol`과 `blank-at-eof`를 모두 포함하는 축약형입니다.
    - `cr-at-eol`은 줄 끝의 캐리지 리턴을 줄 종결자의 일부로 취급합니다. 즉, 이를 사용하면 캐리지 리턴 앞의 문자가 공백이 아닐 때 `trailing-space`가 발생하지 않습니다(기본적으로 활성화되지 않음).
    - `incomplete-line`은 끝에 줄바꿈이 없는 파일의 마지막 줄을 오류로 취급합니다(기본적으로 활성화되지 않음).
    - `tabwidth=<n>`은 탭이 차지하는 문자 위치의 수를 알려 줍니다. 이는 `indent-with-non-tab`과, Git이 `tab-in-indent` 오류를 수정할 때 의미가 있습니다. 기본 탭 너비는 8입니다. 허용되는 값은 1에서 63까지입니다.

core.fsync

:   만들거나 수정할 때 core.fsyncMethod로 강화해야 하는 저장소 구성 요소를 쉼표로 구분한 목록입니다. 앞에 *-* 를 붙여 어떤 구성 요소의 강화를 비활성화할 수 있습니다. 강화되지 않은 항목은 시스템이 비정상적으로 종료되면 손실될 수 있습니다. 특별한 요구 사항이 없다면 이 옵션을 비워 두거나 `committed`, `added`, `all` 중 하나를 선택하는 것이 좋습니다.

    이 구성을 만나면 구성 요소 집합은 플랫폼 기본값에서 시작하고, 비활성화된 구성 요소를 제거한 다음 추가 구성 요소를 더합니다. `none`은 플랫폼 기본값이 무시되도록 상태를 재설정합니다.

    빈 문자열은 fsync 구성을 플랫폼 기본값으로 재설정합니다. 대부분의 플랫폼에서 기본값은 `core.fsync=committed,-loose-object`와 동등하며, 성능은 좋지만 시스템이 비정상적으로 종료되면 최근 작업을 잃을 위험이 있습니다.

    - `none`은 fsync할 구성 요소의 집합을 비웁니다.
    - `loose-object`는 느슨한 객체(loose object) 형태로 저장소에 추가된 객체를 강화합니다.
    - `pack`은 팩 파일 형태로 저장소에 추가된 객체를 강화합니다.
    - `pack-metadata`는 팩 파일 비트맵과 인덱스를 강화합니다.
    - `commit-graph`는 commit-graph 파일을 강화합니다.
    - `index`는 인덱스가 수정될 때 인덱스를 강화합니다.
    - `objects`는 `loose-object,pack`과 동등한 집합 옵션입니다.
    - `reference`는 저장소에서 수정된 참조를 강화합니다.
    - `derived-metadata`는 `pack-metadata,commit-graph`와 동등한 집합 옵션입니다.
    - `committed`는 현재 `objects`와 동등한 집합 옵션입니다. 이 모드는 성능을 어느 정도 희생하여 `git commit`이나 비슷한 명령으로 저장소에 커밋된 작업이 강화되도록 합니다.
    - `added`는 현재 `committed,index`와 동등한 집합 옵션입니다. 이 모드는 성능을 추가로 희생하여 `git add` 같은 명령과 비슷한 작업의 결과가 강화되도록 합니다.
    - `all`은 위의 모든 개별 구성 요소를 동기화하는 집합 옵션입니다.

core.fsyncMethod

:   Git이 fsync와 관련 기본 연산을 사용하여 저장소 데이터를 강화하는 데 사용할 전략을 나타내는 값입니다.

    - `fsync`는 fsync() 시스템 호출이나 플랫폼의 동등한 기능을 사용합니다.
    - `writeout-only`는 페이지 캐시 쓰기 저장(writeback) 요청을 보내지만, 파일 시스템과 저장 하드웨어에 따라 저장소에 추가된 데이터가 시스템 충돌 시 보존되지 않을 수 있습니다. macOS의 기본 모드입니다.
    - `batch`는 writeout-only 플러시를 사용하여 여러 업데이트를 디스크 쓰기 저장 캐시에 모은 다음, 작업이 끝날 때 더미 파일에 단 한 번 전체 fsync를 수행하여 디스크 캐시 플러시를 일으키는 모드를 활성화합니다.

        현재 `batch` 모드는 느슨한 객체 파일에만 적용됩니다. 다른 저장소 데이터는 `fsync`가 지정된 것처럼 영속화됩니다. 이 모드는 macOS에서 HFS+ 또는 APFS 파일 시스템에 저장된 저장소와, Windows에서 NTFS 또는 ReFS 파일 시스템에 저장된 저장소에 대해 `fsync`만큼 안전할 것으로 예상됩니다.

core.fsyncObjectFiles

:   이 불리언은 객체 파일을 쓸 때 *fsync()* 를 활성화합니다. 이 설정은 사용 중단되었습니다. 대신 core.fsync를 사용하세요.

    이 설정은 느슨한 객체 형태로 Git 저장소에 추가되는 데이터에 영향을 줍니다. 참으로 설정하면 시스템이 비정상적으로 종료되더라도 느슨한 객체가 일관되게 유지되도록 Git이 fsync나 비슷한 시스템 호출을 하여 캐시를 플러시합니다.

core.preloadIndex

:   *git diff* 같은 작업에서 병렬 인덱스 사전 로드를 활성화합니다.

    특히 캐싱 의미 체계가 약해 I/O 지연 시간이 비교적 긴 NFS 같은 파일 시스템에서 *git diff* 와 *git status* 같은 작업의 속도를 높일 수 있습니다. 활성화하면 Git은 인덱스와 파일 시스템 데이터의 비교를 병렬로 수행하여 I/O가 겹쳐서 이루어지게 합니다. 기본값은 참입니다.

core.unsetenvvars

:   Windows 전용: 다른 프로세스를 생성하기 전에 설정 해제해야 하는 환경 변수 이름을 쉼표로 구분한 목록입니다. Git for Windows가 자체 Perl 인터프리터를 고집한다는 점을 고려하여 기본값은 `PERL5LIB`입니다.

core.createObject

:   이 값을 *link* 로 설정할 수 있으며, 그 경우 하드 링크를 만든 다음 원본을 삭제하는 방식을 사용하여 객체 생성이 기존 객체를 덮어쓰지 않도록 합니다.

    일부 파일 시스템/운영 체제 조합에서는 이 방식을 신뢰할 수 없습니다. 그런 곳에서는 이 구성 설정을 *rename* 으로 설정하세요. 다만 그러면 기존 객체 파일을 덮어쓰지 않는지 확인하는 검사가 없어집니다.

core.notesRef

:   커밋 메시지를 표시할 때 주어진 참조에 저장된 노트도 표시합니다. 참조는 정규화된 전체 이름이어야 합니다. 주어진 참조가 존재하지 않아도 오류가 아니며, 노트를 출력하지 않는다는 뜻입니다.

    이 설정의 기본값은 "refs/notes/commits"이며 `GIT_NOTES_REF` 환경 변수로 재정의할 수 있습니다. [git-notes(1)](git-notes.md)를 참고하세요.

core.commitGraph

:   참이면 git은 (존재하는 경우) commit-graph 파일을 읽어 커밋의 그래프 구조를 파싱합니다. 기본값은 참입니다. 자세한 내용은 [git-commit-graph(1)](git-commit-graph.md)를 참고하세요.

core.useReplaceRefs

:   `false`로 설정하면 명령줄에서 `--no-replace-objects` 옵션이 주어진 것처럼 동작합니다. 자세한 내용은 [git(1)](git.md)과 [git-replace(1)](git-replace.md)을 참고하세요.

core.multiPackIndex

:   multi-pack-index 파일을 사용하여 단일 인덱스로 여러 팩 파일을 추적합니다. 자세한 내용은 [git-multi-pack-index(1)](git-multi-pack-index.md)를 참고하세요. 기본값은 참입니다.

core.sparseCheckout

:   "희소 체크아웃" 기능을 활성화합니다. 자세한 내용은 [git-sparse-checkout(1)](git-sparse-checkout.md)을 참고하세요.

core.sparseCheckoutCone

:   희소 체크아웃 기능의 "콘(cone) 모드"를 활성화합니다. 희소 체크아웃 파일에 제한된 패턴 집합이 들어 있을 때 이 모드는 상당한 성능 이점을 제공합니다. 이 변수를 *false* 로 설정하면 더 유연한 패턴을 지정할 수 있는 "비콘(non-cone) 모드"를 요청할 수 있습니다. 자세한 내용은 [git-sparse-checkout(1)](git-sparse-checkout.md)을 참고하세요.

core.abbrev

:   객체 이름을 축약할 길이를 설정합니다. 지정하지 않거나 "auto"로 설정하면 저장소의 대략적인 팩 객체 수를 바탕으로 적절한 값을 계산하며, 이 값은 축약된 객체 이름이 한동안 고유하게 유지되기에 충분할 것으로 기대됩니다. "no"로 설정하면 축약하지 않고 객체 이름을 전체 길이로 표시합니다. 최소 길이는 4입니다.

core.maxTreeDepth

:   Git이 트리를 순회하면서 재귀할 최대 깊이입니다(예: "a/b/cde/f"의 깊이는 4). 이는 Git이 깔끔하게 중단할 수 있게 하는 안전장치이며 일반적으로 조정할 필요가 없습니다. Git을 MSVC로 컴파일하면 기본값은 512입니다. 그 외의 경우 기본값은 2048입니다.

credential.helper

:   사용자 이름이나 비밀번호 자격 증명이 필요할 때 호출할 외부 헬퍼를 지정합니다. 헬퍼는 사용자에게 자격 증명을 요청하지 않도록 외부 저장소를 조회할 수 있습니다. 보통은 인수를 붙일 수 있는 자격 증명 헬퍼의 이름이지만, 인수가 있는 절대 경로이거나 앞에 !가 붙은 셸 명령일 수도 있습니다.

    여러 헬퍼를 정의할 수 있습니다. 자세한 내용과 예제는 [gitcredentials(7)](gitcredentials.md)를 참고하세요.

credential.interactive

:   기본적으로 새 자격 증명이 필요하면 Git과 구성된 자격 증명 헬퍼는 사용자 입력을 요청합니다. 저장된 자격 증명이 여전히 유효하면 많은 헬퍼가 그것을 바탕으로 성공합니다. Git에서 사용자와 상호 작용할 가능성을 피하려면 `credential.interactive=false`로 설정하세요. 일부 자격 증명 헬퍼도 이 옵션을 존중합니다.

credential.useHttpPath

:   자격 증명을 얻을 때 http 또는 https URL의 "path" 구성 요소를 중요한 것으로 간주합니다. 기본값은 거짓입니다. 자세한 내용은 [gitcredentials(7)](gitcredentials.md)를 참고하세요.

credential.sanitizePrompt

:   기본적으로 비밀번호 프롬프트의 일부로 표시되는 사용자 이름과 호스트에는 제어 문자가 들어 있을 수 없습니다(기본적으로 URL 인코딩됩니다). 이 동작을 재정의하려면 이 설정을 `false`로 구성하세요.

credential.protectProtocol

:   기본적으로 Git이 자격 증명 헬퍼와 통신할 때 사용하는 프로토콜에서는 캐리지 리턴 문자가 허용되지 않습니다. 이 설정으로 사용자가 이 기본값을 재정의할 수 있습니다.

credential.username

:   네트워크 인증에 사용자 이름이 설정되어 있지 않으면 기본적으로 이 사용자 이름을 사용합니다. 아래의 credential.&lt;context&gt;.\* 와 [gitcredentials(7)](gitcredentials.md)를 참고하세요.

credential.&lt;url&gt;.\*

:   위의 credential.\* 옵션은 모두 일부 자격 증명에 선택적으로 적용할 수 있습니다. 예를 들어 "credential.https://example.com.username"은 example.com에 대한 https 연결에만 기본 사용자 이름을 설정합니다. URL이 일치하는 방식에 대한 자세한 내용은 [gitcredentials(7)](gitcredentials.md)를 참고하세요.

credentialCache.ignoreSIGHUP

:   git-credential-cache--daemon이 종료하는 대신 SIGHUP을 무시하도록 지시합니다.

credentialStore.lockTimeout

:   git-credential-store가 자격 증명 파일을 잠그려고 할 때 재시도하는 시간(밀리초)입니다. 값 0은 재시도하지 않음을, -1은 무기한 시도함을 뜻합니다. 기본값은 1000입니다(즉, 1초 동안 재시도).

credentialStore.lockTimeoutMS (사용 중단)

:   `credentialStore.lockTimeout`의 사용 중단된 동의어입니다.

`diff.autoRefreshIndex`

:   `git diff`로 작업 트리 파일과 비교할 때 stat만 바뀐 것을 변경된 것으로 간주하지 않습니다. 대신 작업 트리의 내용이 인덱스의 내용과 일치하는 경로에 대해 조용히 `git update-index --refresh`를 실행하여 캐시된 stat 정보를 업데이트합니다. 이 옵션의 기본값은 `true`입니다. 이는 사용자용 명령 `git diff`에만 영향을 주며, `git diff-files` 같은 하위 수준의 `diff` 명령에는 영향을 주지 않습니다.

`diff.dirstat`

:   [git-diff(1)](git-diff.md)와 관련 명령의 `--dirstat` 옵션의 기본 동작을 지정하는 `--dirstat` 매개변수를 쉼표로 구분한 목록입니다. 기본값은 명령줄에서 (`--dirstat=<param>,..`.을 사용하여) 재정의할 수 있습니다. (`diff.dirstat`로 바꾸지 않았을 때의) 대체 기본값은 `changes,noncumulative,3`입니다. 다음 매개변수를 사용할 수 있습니다.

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

    예: 다음은 변경된 파일을 세되, 변경된 파일 총량의 10% 미만인 디렉터리는 무시하고 하위 디렉터리의 수를 부모 디렉터리에 누적합니다. `files,10,cumulative`.

`diff.statNameWidth`

:   `--stat` 출력에서 파일 이름 부분의 너비를 제한합니다. 설정하면 `format-patch`를 제외하고 `--stat` 출력을 생성하는 모든 명령에 적용됩니다.

`diff.statGraphWidth`

:   `--stat` 출력에서 그래프 부분의 너비를 제한합니다. 설정하면 `format-patch`를 제외하고 `--stat` 출력을 생성하는 모든 명령에 적용됩니다.

`diff.context`

:   기본값인 3 대신 `<n>`줄의 문맥으로 diff를 생성합니다. 이 값은 `-U` 옵션으로 재정의됩니다.

`diff.interHunkContext`

:   diff 헝크 사이의 문맥을 지정한 줄 수까지 표시하여 서로 가까운 헝크를 합칩니다. 이 값은 `--inter-hunk-context` 명령줄 옵션의 기본값이 됩니다.

`diff.external`

:   이 구성 변수를 설정하면 내부 diff 기능 대신 주어진 명령으로 diff를 생성합니다. `GIT_EXTERNAL_DIFF` 환경 변수로 재정의할 수 있습니다. 명령은 [git(1)](git.md)의 "git Diff"에 설명된 매개변수로 호출됩니다. 참고: 파일 일부에만 외부 diff 프로그램을 사용하고 싶다면 대신 [gitattributes(5)](gitattributes.md)를 사용하는 것이 좋습니다.

`diff.trustExitCode`

:   이 불리언 값을 `true`로 설정하면 `diff.external` 명령은 `diff`(1)처럼 입력 파일이 같다고 판단하면 종료 코드 0을, 다르다고 판단하면 1을 반환해야 합니다. 기본값인 `false`로 설정하면 명령은 같은지 여부와 관계없이 종료 코드 `0`을 반환해야 합니다. 그 밖의 종료 코드는 Git이 치명적 오류를 보고하게 합니다.

`diff.ignoreSubmodules`

:   `--ignore-submodules`의 기본값을 설정합니다. 이는 사용자용 명령 `git diff`에만 영향을 주며, `git diff-files` 같은 하위 수준의 `diff` 명령에는 영향을 주지 않습니다. `git checkout`과 `git switch`도 커밋되지 않은 변경 사항을 보고할 때 이 설정을 존중합니다. `all`로 설정하면, `--ignore-submodules` 명령줄 옵션으로 재정의하지 않는 한, `status.submoduleSummary`가 설정되어 있을 때 보통 `git commit`과 `git status`가 표시하는 서브모듈 요약이 비활성화됩니다. `git submodule` 명령은 이 설정의 영향을 받지 않습니다. 기본적으로 untracked로 설정되어 있어 추적되지 않는 서브모듈은 무시됩니다.

`diff.mnemonicPrefix`

:   설정하면 `git diff`는 무엇을 비교하는지에 따라 표준 `a/`와 `b/`가 아닌 접두사 쌍을 사용합니다. 이 구성이 적용 중이면 역방향 diff 출력에서는 접두사의 순서도 바뀝니다.

    `git diff`

    :   인덱스(i)와 작업 트리(w)를 비교합니다.

    `git diff HEAD`

    :   커밋(c)과 작업 트리(w)를 비교합니다.

    `git diff --cached`

    :   커밋(c)과 인덱스(i)를 비교합니다.

    `git diff HEAD:<file1> <file2>`

    :   객체(o)와 작업 트리(w)의 항목을 비교합니다.

    `git diff --no-index <a> <b>`

    :   git과 무관한 두 대상 `<a>`와 `<b>`를 비교합니다.

`diff.noPrefix`

:   설정하면 `git diff`는 원본이나 대상 접두사를 표시하지 않습니다.

`diff.srcPrefix`

:   설정하면 `git diff`는 이 원본 접두사를 사용합니다. 기본값은 `a/`입니다.

`diff.dstPrefix`

:   설정하면 `git diff`는 이 대상 접두사를 사용합니다. 기본값은 `b/`입니다.

`diff.relative`

:   `true`로 설정하면 `git diff`는 디렉터리 밖의 변경 사항을 표시하지 않고 경로 이름을 현재 디렉터리를 기준으로 표시합니다.

`diff.orderFile`

:   diff에서 파일의 순서를 정하는 방법을 나타내는 파일입니다. 자세한 내용은 [git-diff(1)](git-diff.md)의 `-O` 옵션을 참고하세요. `diff.orderFile`이 상대 경로 이름이면 작업 트리의 최상위를 기준으로 취급합니다.

`diff.renameLimit`

:   복사/이름 변경 감지의 전수 비교 부분에서 고려할 파일 수입니다. `git diff` 옵션 `-l`과 동등합니다. 설정하지 않으면 현재 기본값은 1000입니다. 이름 변경 감지가 꺼져 있으면 이 설정은 효과가 없습니다.

`diff.renames`

:   Git이 이름 변경을 감지할지와 감지하는 방법입니다. `false`로 설정하면 이름 변경 감지가 비활성화됩니다. `true`로 설정하면 기본적인 이름 변경 감지가 활성화됩니다. `copies` 또는 `copy`로 설정하면 Git은 복사도 감지합니다. 기본값은 `true`입니다. 이는 [git-diff(1)](git-diff.md)와 [git-log(1)](git-log.md) 같은 사용자용 명령 `git diff`에만 영향을 주며, [git-diff-files(1)](git-diff-files.md) 같은 하위 수준 명령에는 영향을 주지 않습니다.

`diff.suppressBlankEmpty`

:   빈 출력 줄마다 앞에 스페이스를 출력하는 표준 동작을 억제하는 불리언입니다. 기본값은 `false`입니다.

`diff.submodule`

:   서브모듈의 차이를 표시하는 형식을 지정합니다. `short` 형식은 범위의 시작과 끝에 있는 커밋의 이름만 표시합니다. `log` 형식은 [git-submodule(1)](git-submodule.md)의 `summary`처럼 범위의 커밋을 나열합니다. `diff` 형식은 서브모듈에서 변경된 내용의 인라인 diff를 표시합니다. 기본값은 `short`입니다.

`diff.wordRegex`

:   단어 단위 차이를 계산할 때 무엇이 "단어"인지 결정하는 데 사용하는 POSIX 확장 정규식입니다. 정규식과 일치하는 문자 시퀀스는 "단어"이고, 그 밖의 모든 문자는 **무시할 수 있는** 공백입니다.

`diff.<driver>.command`

:   사용자 정의 diff 드라이버 명령입니다. 자세한 내용은 [gitattributes(5)](gitattributes.md)를 참고하세요.

`diff.<driver>.trustExitCode`

:   이 불리언 값을 `true`로 설정하면 `diff.<driver>.command` 명령은 `diff`(1)처럼 입력 파일이 같다고 판단하면 종료 코드 0을, 다르다고 판단하면 1을 반환해야 합니다. 기본값인 `false`로 설정하면 명령은 같은지 여부와 관계없이 종료 코드 0을 반환해야 합니다. 그 밖의 종료 코드는 Git이 치명적 오류를 보고하게 합니다.

`diff.<driver>.xfuncname`

:   diff 드라이버가 헝크 헤더를 인식하는 데 사용해야 하는 정규식입니다. 내장 패턴을 사용할 수도 있습니다. 자세한 내용은 [gitattributes(5)](gitattributes.md)를 참고하세요.

`diff.<driver>.binary`

:   diff 드라이버가 파일을 바이너리로 취급하게 하려면 이 옵션을 `true`로 설정하세요. 자세한 내용은 [gitattributes(5)](gitattributes.md)를 참고하세요.

`diff.<driver>.textconv`

:   diff 드라이버가 파일의 텍스트 변환 버전을 생성하기 위해 호출해야 하는 명령입니다. 변환 결과는 사람이 읽을 수 있는 diff를 생성하는 데 사용됩니다. 자세한 내용은 [gitattributes(5)](gitattributes.md)를 참고하세요.

`diff.<driver>.wordRegex`

:   diff 드라이버가 한 줄의 단어를 나누는 데 사용해야 하는 정규식입니다. 자세한 내용은 [gitattributes(5)](gitattributes.md)를 참고하세요.

`diff.<driver>.cachetextconv`

:   diff 드라이버가 텍스트 변환 출력을 캐시하게 하려면 이 옵션을 `true`로 설정하세요. 자세한 내용은 [gitattributes(5)](gitattributes.md)를 참고하세요.

`diff.indentHeuristic`

:   패치를 읽기 쉽게 하려고 diff 헝크 경계를 옮기는 기본 휴리스틱을 비활성화하려면 이 옵션을 `false`로 설정하세요.

`diff.algorithm`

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

`diff.wsErrorHighlight`

:   diff의 `context`, `old`, `new` 줄에 있는 공백 오류를 강조합니다. 여러 값은 쉼표로 구분하며, `none`은 이전 값을 재설정하고, `default`는 목록을 `new`로 재설정하며, `all`은 `old,new,context`의 축약형입니다. 공백 오류에는 `color.diff.whitespace`의 색상을 입힙니다. 명령줄 옵션 `--ws-error-highlight=<kind>`가 이 설정을 재정의합니다.

`diff.colorMoved`

:   유효한 `<mode>`나 `true` 값으로 설정하면 diff에서 옮겨진 줄에 다른 색상을 입힙니다. 유효한 모드에 대한 자세한 내용은 [git-diff(1)](git-diff.md)의 `--color-moved`를 참고하세요. 단순히 `true`로 설정하면 기본 색상 모드를 사용합니다. `false`로 설정하면 옮겨진 줄에 색을 입히지 않습니다.

`diff.colorMovedWS`

:   `diff.colorMoved` 설정 등으로 옮겨진 줄에 색을 입힐 때 이 옵션은 공백을 처리하는 모드를 제어합니다. 유효한 모드에 대한 자세한 내용은 [git-diff(1)](git-diff.md)의 `--color-moved-ws`를 참고하세요.

`diff.tool`

:   [git-difftool(1)](git-difftool.md)이 사용할 diff 도구를 제어합니다. 이 변수는 `merge.tool`에 구성된 값을 재정의합니다. 아래 목록은 유효한 내장 값을 보여 줍니다. 그 밖의 값은 사용자 정의 diff 도구로 취급되며, 해당하는 `difftool.<tool>.cmd` 변수가 정의되어 있어야 합니다.

`diff.guitool`

:   `-g`/`--gui` 플래그가 지정되었을 때 [git-difftool(1)](git-difftool.md)이 사용할 diff 도구를 제어합니다. 이 변수는 `merge.guitool`에 구성된 값을 재정의합니다. 아래 목록은 유효한 내장 값을 보여 줍니다. 그 밖의 값은 사용자 정의 diff 도구로 취급되며, 해당하는 `difftool.<guitool>.cmd` 변수가 정의되어 있어야 합니다.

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

    자세한 내용은 [git-difftool(1)](git-difftool.md)의 `--tool=<tool>` 옵션을 참고하세요.

`difftool.<tool>.path`

:   주어진 도구의 경로를 재정의합니다. 도구가 PATH에 없을 때 유용합니다.

`difftool.trustExitCode`

:   호출한 diff 도구가 0이 아닌 종료 상태를 반환하면 difftool을 종료합니다.

    자세한 내용은 [git-difftool(1)](git-difftool.md)의 `--trust-exit-code` 옵션을 참고하세요.

`difftool.prompt`

:   diff 도구를 호출할 때마다 먼저 확인을 요청합니다.

`difftool.guiDefault`

:   기본적으로 `diff.guitool`을 사용하려면(`--gui` 인수를 지정하는 것과 동등함) `true`로, `DISPLAY` 환경 변수 값의 유무에 따라 `diff.guitool` 또는 `diff.tool`을 선택하려면 `auto`로 설정하세요. 기본값은 `false`이며, 이 경우 `diff.guitool`을 사용하려면 `--gui` 인수를 명시적으로 제공해야 합니다.

extensions.\*

:   달리 명시되지 않는 한 `core.repositoryFormatVersion`이 `1`이 아닌데 확장을 지정하면 오류입니다. [gitrepository-layout(5)](gitrepository-layout.md)을 참고하세요.

    compatObjectFormat

    :   사용할 호환성 해시 알고리즘을 지정합니다. 허용되는 값은 `sha1`과 `sha256`입니다. 지정한 값은 `extensions.objectFormat`의 값과 달라야 합니다. 이를 통해 objectFormat이 이 compatObjectFormat과 일치하는 git 저장소 사이에서 클라이언트 수준의 상호 운용이 가능해집니다. 특히 완전히 구현되면 objectFormat이 compatObjectFormat과 일치하는 저장소와의 푸시와 풀이 가능해집니다. 또한 로컬에서 객체를 지정할 때 objectFormat으로 인코딩된 oid에 더해 compatObjectFormat으로 인코딩된 oid도 사용할 수 있습니다.

        이 확장으로 활성화되는 기능은 불완전하며 바뀔 수 있습니다. 현재는 기반 기능의 개발과 테스트를 가능하게 하기 위해서만 존재하며, 최종 사용자가 활성화하도록 설계되지 않았습니다.

    noop

    :   이 확장은 git의 동작을 전혀 바꾸지 않습니다. format-1 호환성을 테스트하는 데만 유용합니다.

        역사적인 이유로 이 확장은 `core.repositoryFormatVersion` 설정과 관계없이 존중됩니다.

    noop-v1

    :   이 확장은 git의 동작을 전혀 바꾸지 않습니다. format-1 호환성을 테스트하는 데만 유용합니다.

    objectFormat

    :   사용할 해시 알고리즘을 지정합니다. 허용되는 값은 `sha1`과 `sha256`입니다. 지정하지 않으면 `sha1`로 간주합니다.

        이 설정은 [git-init(1)](git-init.md)이나 [git-clone(1)](git-clone.md)으로만 설정해야 합니다. 초기화한 뒤에 바꾸려고 하면 동작하지 않으며 진단하기 어려운 문제가 발생합니다.

    partialClone

    :   활성화되어 있으면 저장소가 부분 클론으로 만들어졌으며(또는 나중에 부분 페치를 수행했으며) 원격 저장소가 원하지 않는 특정 객체의 전송을 생략했을 수 있음을 나타냅니다. 그런 원격 저장소를 "프로미서 원격 저장소"라고 하며, 생략된 모든 객체를 앞으로 그 저장소에서 페치할 수 있다고 약속합니다.

        이 키의 값은 프로미서 원격 저장소의 이름입니다.

        역사적인 이유로 이 확장은 `core.repositoryFormatVersion` 설정과 관계없이 존중됩니다.

    preciousObjects

    :   활성화되어 있으면 저장소의 객체를 (예: `git-prune`이나 `git repack -d`로) 절대 삭제해서는 안 된다는 것을 나타냅니다.

        역사적인 이유로 이 확장은 `core.repositoryFormatVersion` 설정과 관계없이 존중됩니다.

    objectStorage

    :   객체 저장 형식과 해당 페이로드를 지정합니다. 값은 형식 이름이거나 URI일 수 있습니다.

        - 형식 이름만 지정합니다(예: `files`).
        - URI 형식 `<format>://<payload>`는 형식과 페이로드를 모두 명시적으로 지정합니다(예: `files:///foo/bar`).

        지원되는 형식은 다음과 같습니다.

        `files[://<path>]`

        :   느슨한 객체와 팩 파일을 위한 형식입니다. 기본값입니다.

            선택적 페이로드를 전달하여 객체를 저장할 다른 파일 시스템 경로를 지정할 수 있습니다. 상대 경로는 `$GIT_COMMON_DIR`을 기준으로 해석됩니다. 페이로드를 제공하지 않으면 기본값은 `$GIT_COMMON_DIR/objects`입니다. `GIT_OBJECT_DIRECTORY`가 설정되어 있으면 페이로드는 무시됩니다.

        이 설정은 [git-init(1)](git-init.md)이나 [git-clone(1)](git-clone.md)으로만 설정해야 합니다. 초기화한 뒤에 바꾸려고 하면 기존 객체에 접근할 수 없게 됩니다.

        !!! note "Note"

            이 확장은 아직 실험적인 것으로 간주되며 바뀔 수 있습니다.

    refStorage

    :   참조 저장 형식과 해당 페이로드를 지정합니다. 값은 형식 이름이거나 URI일 수 있습니다.

        - 형식 이름만 지정합니다(예: `reftable` 또는 `files`).
        - URI 형식 `<format>://<payload>`는 형식과 페이로드를 모두 명시적으로 지정합니다(예: `reftable:///foo/bar`).

        지원되는 형식 이름은 다음과 같습니다.

        `files`

        :   packed-refs가 있는 느슨한 파일을 위한 형식입니다. 기본값입니다.

        `reftable`

        :   reftable 형식입니다.

        페이로드는 참조 백엔드에 직접 전달됩니다. files와 reftable 백엔드에서는 참조를 저장할 파일 시스템 경로여야 합니다. 페이로드를 제공하지 않으면 기본값은 commondir입니다. 상대 경로는 `$GIT_DIR`을 기준으로 해석됩니다. 앞으로의 백엔드는 postgres://127.0.0.1:5432?database=myrepo 같은 다른 페이로드 스킴을 지원할 수 있습니다.

        이 설정은 [git-init(1)](git-init.md)이나 [git-clone(1)](git-clone.md)으로만 설정해야 합니다. 초기화한 뒤에 바꾸려고 하면 동작하지 않으며 진단하기 어려운 문제가 발생합니다.

    relativeWorktrees

    :   활성화되어 있으면 적어도 하나의 워크트리가 상대 경로로 연결되었음을 나타냅니다. `--relative-paths` 옵션을 사용하거나 `worktree.useRelativePaths` 구성을 `true`로 설정하여 워크트리를 만들거나 복구하면 자동으로 설정됩니다.

    submodulePathConfig

    :   이 확장은 다음에 해당하는 소수의 사용자를 위한 것입니다.

        - `foo`와 `Foo`라는 모듈을 만들 때 대소문자를 구분하지 않는 파일 시스템의 충돌 등 여러 이유로 `refusing to create ... in another submodule`'s `git dir` 같은 오류를 만나는 사용자
        - `.git/modules/<plain-name>` 위치를 사용하는 기본 gitdir 메커니즘이 지원하지 않는 `foo`, `foo/bar`, `foo/baz` 같은 중첩된 이름이 추가 충돌을 일으키는 등의 이유로 더 유연한 서브모듈 레이아웃이 필요한 사용자

        `extensions.submodulePathConfig`를 활성화하면 `submodule.<name>.gitdir` 구성이 모든 서브모듈 gitdir 경로의 유일한 기준이 되며, 클론과 초기화 작업 중에 모든 새 서브모듈에 대해 자동으로 설정됩니다.

        모듈에 해당하는 `submodule.<name>.gitdir`이 설정되어 있지 않으면 Git은 오류를 내며 종료합니다.

        (확장 이전의) 기존 서브모듈은 누락된 구성 항목을 추가하여 마이그레이션해야 합니다. 예를 들어 각 서브모듈에 대해 `git config submodule.<name>.gitdir .git/modules/<name>`을 실행하여 수동으로 하거나, 모든 서브모듈을 순회하며 마이그레이션을 시도하는 `git submodule--helper migrate-gitdir-configs` 명령으로 할 수 있습니다.

        `init.defaultSubmodulePathConfig`를 `true`로 설정하면 새 저장소에서 이 확장을 자동으로 활성화할 수 있습니다. 예를 들어 `git config --global init.defaultSubmodulePathConfig true`를 실행합니다.

    worktreeConfig

    :   활성화되어 있으면 워크트리는 `$GIT_COMMON_DIR/config` 파일에 더해 `$GIT_DIR/config.worktree` 파일에서도 구성 설정을 로드합니다. 주 작업 트리에서는 `$GIT_COMMON_DIR`과 `$GIT_DIR`이 같지만, 다른 작업 트리에서는 `$GIT_DIR`이 `$GIT_COMMON_DIR/worktrees/<id>/`와 같습니다. `config.worktree` 파일의 설정은 다른 모든 구성 파일의 설정을 재정의합니다.

        이 확장을 활성화할 때는 특정 값이 있으면 공통 구성 파일에서 주 작업 트리의 `config.worktree` 파일로 옮기도록 주의해야 합니다.

        - `core.worktree`는 `$GIT_COMMON_DIR/config`에서 `$GIT_COMMON_DIR/config.worktree`로 옮겨야 합니다.
        - `core.bare`가 참이면 `$GIT_COMMON_DIR/config`에서 `$GIT_COMMON_DIR/config.worktree`로 옮겨야 합니다.

        워크트리마다 희소 체크아웃 설정을 사용자 지정하고 싶은지에 따라 `core.sparseCheckout`과 `core.sparseCheckoutCone`의 위치도 조정하면 도움이 될 수 있습니다. 기본적으로 내장 명령 `git sparse-checkout`은 이 확장을 활성화하고, 이 구성 값을 워크트리별로 할당하며, `$GIT_DIR/info/sparse-checkout` 파일을 사용하여 각 워크트리의 희소성을 독립적으로 지정합니다. 자세한 내용은 [git-sparse-checkout(1)](git-sparse-checkout.md)을 참고하세요.

        역사적인 이유로 이 확장은 `core.repositoryFormatVersion` 설정과 관계없이 존중됩니다.

fastimport.unpackLimit

:   [git-fast-import(1)](git-fast-import.md)가 가져온 객체의 수가 이 한도보다 적으면 객체를 느슨한 객체 파일로 풉니다. 그러나 가져온 객체의 수가 이 한도와 같거나 초과하면 팩을 팩으로 저장합니다. fast-import의 팩을 저장하면 특히 느린 파일 시스템에서 가져오기 작업이 더 빨리 완료될 수 있습니다. 설정하지 않으면 `transfer.unpackLimit`의 값을 대신 사용합니다.

feature.\*

:   `feature.`로 시작하는 구성 설정은 다른 구성 설정 그룹의 기본값을 수정합니다. 이 그룹은 Git 개발자 커뮤니티가 권장 기본값으로 만든 것이며 바뀔 수 있습니다. 특히 다른 기본값을 가진 새 구성 옵션이 추가될 수 있습니다.

feature.experimental

:   Git에 새로 추가되어 앞으로의 기본값으로 고려되고 있는 구성 옵션을 활성화합니다. 여기에 포함된 구성 설정은 마이너 버전 업데이트를 포함하여 릴리스마다 추가되거나 제거될 수 있습니다. 이 설정은 매우 새로운 것이므로 의도하지 않은 상호 작용이 있을 수 있습니다. 실험적 기능에 대한 피드백을 제공하고 싶다면 이 설정을 활성화하세요. 새 기본값은 다음과 같습니다.

    - `fetch.negotiationAlgorithm=skipping`은 한 번에 더 많은 커밋을 건너뛰어 왕복 횟수를 줄임으로써 페치 협상 시간을 개선할 수 있습니다.
    - `pack.useBitmapBoundaryTraversal=true`는 더 적은 객체를 순회하여 비트맵 순회 시간을 개선할 수 있습니다.
    - `pack.allowPackReuse=multi`는 하나의 팩이 아니라 여러 팩의 객체를 재사용하여 팩을 만드는 시간을 개선할 수 있습니다.
    - `pack.usePathWalk`는 팩 파일 생성 속도를 높이고, Git의 기본 이름 해시에서 특정 파일 이름 충돌이 있을 때 팩 파일을 훨씬 작게 만들 수 있습니다.
    - `init.defaultRefStorageFormat=reftable`은 새로 초기화하는 저장소가 참조를 저장하는 데 reftable 형식을 사용하게 합니다. 이 새로운 형식은 대소문자를 구분하지 않는 파일 시스템의 문제를 해결하고, 압축률이 더 좋으며, 많은 사용 사례에서 성능이 훨씬 뛰어납니다. 이 새로운 저장 형식에 대한 자세한 내용은 Documentation/technical/reftable.adoc을 참고하세요.

feature.manyFiles

:   작업 디렉터리에 파일이 많은 저장소에 최적화된 구성 옵션을 활성화합니다. 파일이 많으면 `git status`와 `git checkout` 같은 명령이 느려질 수 있으며, 다음의 새 기본값은 성능을 개선합니다.

    - `index.skipHash=true`는 끝에 붙는 체크섬을 계산하지 않아 인덱스 쓰기 속도를 높입니다. 이렇게 하면 2.13.0 이전의 Git 버전은 인덱스 파싱을 거부하고, 2.40.0 이전의 Git 버전은 `git fsck` 중에 인덱스가 손상되었다고 보고합니다.
    - `index.version=4`는 인덱스에서 경로 접두사 압축을 활성화합니다.
    - `core.untrackedCache=true`는 추적되지 않는 파일 캐시를 활성화합니다. 이 설정은 사용 중인 컴퓨터에서 mtime이 동작한다고 가정합니다.

`fetch.recurseSubmodules`

:   이 옵션은 `git fetch`(와 `git pull`의 기반이 되는 페치)가 채워진 서브모듈로 재귀적으로 페치할지 제어합니다. 이 옵션은 불리언 값이나 `on-demand`로 설정할 수 있습니다. 불리언으로 설정하면 페치와 풀의 동작이 바뀌어, 참이면 무조건 서브모듈로 재귀하고 거짓이면 전혀 재귀하지 않습니다. `on-demand`로 설정하면 상위 프로젝트가 서브모듈의 참조를 업데이트하는 커밋을 가져올 때만 페치와 풀이 채워진 서브모듈로 재귀합니다. 기본값은 `on-demand`이며, `submodule.recurse`가 설정되어 있으면 그 값입니다.

`fetch.fsckObjects`

:   참으로 설정하면 git-fetch-pack이 페치한 모든 객체를 검사합니다. 무엇을 검사하는지는 `transfer.fsckObjects`를 참고하세요. 기본값은 `false`입니다. 설정하지 않으면 `transfer.fsckObjects`의 값을 대신 사용합니다.

`fetch.fsck.<msg-id>`

:   `fsck.<msg-id>`처럼 동작하지만 [git-fsck(1)](git-fsck.md) 대신 [git-fetch-pack(1)](git-fetch-pack.md)이 사용합니다. 자세한 내용은 `fsck.<msg-id>` 문서를 참고하세요.

`fetch.fsck.skipList`

:   `fsck.skipList`처럼 동작하지만 [git-fsck(1)](git-fsck.md) 대신 [git-fetch-pack(1)](git-fetch-pack.md)이 사용합니다. 자세한 내용은 `fsck.skipList` 문서를 참고하세요.

`fetch.unpackLimit`

:   Git 네이티브 전송으로 페치한 객체의 수가 이 한도보다 적으면 객체를 느슨한 객체 파일로 풉니다. 그러나 받은 객체의 수가 이 한도와 같거나 초과하면 누락된 델타 기준을 추가한 뒤 받은 팩을 팩으로 저장합니다. 푸시에서 받은 팩을 저장하면 특히 느린 파일 시스템에서 푸시 작업이 더 빨리 완료될 수 있습니다. 설정하지 않으면 `transfer.unpackLimit`의 값을 대신 사용합니다.

`fetch.prune`

:   참이면 페치는 명령줄에서 `--prune` 옵션이 주어진 것처럼 자동으로 동작합니다. `remote.<name>.prune`과 [git-fetch(1)](git-fetch.md)의 정리(PRUNING) 절도 참고하세요.

`fetch.pruneTags`

:   참이면 페치는 정리할 때 `refs/tags/*:refs/tags/*` refspec이 아직 설정되어 있지 않더라도 제공된 것처럼 자동으로 동작합니다. 이를 통해 이 옵션과 `fetch.prune`을 모두 설정하여 업스트림 참조와 1=1 매핑을 유지할 수 있습니다. `remote.<name>.pruneTags`와 [git-fetch(1)](git-fetch.md)의 정리(PRUNING) 절도 참고하세요.

`fetch.all`

:   참이면 페치는 사용 가능한 모든 원격 저장소를 업데이트하려고 합니다. `--no-all`을 전달하거나 페치할 원격 저장소를 하나 이상 명시적으로 지정하여 이 동작을 재정의할 수 있습니다. 기본값은 `false`입니다.

`fetch.output`

:   참조 업데이트 상태를 출력하는 방식을 제어합니다. 유효한 값은 `full`과 `compact`입니다. 기본값은 `full`입니다. 자세한 내용은 [git-fetch(1)](git-fetch.md)의 출력 절을 참고하세요.

`fetch.negotiationAlgorithm`

:   서버가 보낼 팩 파일의 내용을 협상할 때 로컬 저장소에 있는 커밋의 정보를 보내는 방식을 제어합니다. `consecutive`로 설정하면 연속된 커밋을 순회하며 하나씩 확인하는 알고리즘을 사용합니다. `skipping`으로 설정하면 더 빨리 수렴하기 위해 커밋을 건너뛰는 알고리즘을 사용하지만, 팩 파일이 필요 이상으로 커질 수 있습니다. `noop`으로 설정하면 아무 정보도 보내지 않으므로 팩 파일이 필요 이상으로 커질 것이 거의 확실하지만 협상 단계를 건너뜁니다. `default`로 설정하면 이전에 지정한 설정을 재정의하고 기본 동작을 사용합니다. 기본값은 보통 `consecutive`이지만, `feature.experimental`이 `true`이면 기본값은 `skipping`입니다. 알 수 없는 값이면 `git fetch`는 오류를 내며 종료합니다.

    [git-fetch(1)](git-fetch.md)의 `--negotiate-only`와 `--negotiation-restrict` 옵션도 참고하세요.

`fetch.showForcedUpdates`

:   [git-fetch(1)](git-fetch.md)와 [git-pull(1)](git-pull.md) 명령에서 `--no-show-forced-updates`를 활성화하려면 `false`로 설정하세요. 기본값은 `true`입니다.

`fetch.parallel`

:   한 번에 병렬로 실행할 페치 작업의 최대 개수를 지정합니다(서브모듈, 또는 [git-fetch(1)](git-fetch.md)의 `--multiple` 옵션이 적용 중일 때의 원격 저장소).

    값 0은 적절한 기본값을 사용합니다. 설정하지 않으면 기본값은 1입니다.

    서브모듈의 경우 이 설정은 `submodule.fetchJobs` 구성 설정으로 재정의할 수 있습니다.

`fetch.writeCommitGraph`

:   참으로 설정하면 원격 저장소에서 팩 파일을 내려받는 `git fetch` 명령을 실행할 때마다 commit-graph를 씁니다. `--split` 옵션을 사용하므로 대부분의 실행에서는 기존 commit-graph 파일 위에 아주 작은 commit-graph 파일을 만듭니다. 가끔 이 파일들이 병합되어 쓰기가 더 오래 걸릴 수 있습니다. commit-graph 파일을 최신 상태로 유지하면 `git merge-base`, `git push -f`, `git log --graph`를 포함한 많은 Git 명령의 성능에 도움이 됩니다. 기본값은 `false`입니다.

`fetch.bundleURI`

:   이 값은 원본 Git 서버에서 증분 페치를 수행하기 전에 번들 URI에서 Git 객체 데이터를 내려받기 위한 URI를 저장합니다. 이는 [git-clone(1)](git-clone.md)에서 `--bundle-uri` 옵션이 동작하는 방식과 비슷합니다. 제공된 번들 URI에 증분 페치용으로 구성된 번들 목록이 들어 있으면 `git clone --bundle-uri`가 `fetch.bundleURI` 값을 설정합니다.

    이 값을 수정하는데 저장소에 `fetch.bundleCreationToken` 값이 있다면, 새 번들 URI에서 페치하기 전에 그 `fetch.bundleCreationToken` 값을 제거하세요.

`fetch.bundleCreationToken`

:   `fetch.bundleURI`를 사용하여 "`creationToken`" 휴리스틱을 사용하는 번들 목록에서 증분으로 페치할 때, 이 구성 값은 내려받은 번들의 최대 `creationToken` 값을 저장합니다. 이 값은 알려진 `creationToken`이 이 값보다 엄격하게 크지 않으면 앞으로 번들을 내려받지 않도록 하는 데 사용됩니다.

    생성 토큰 값은 특정 번들 URI를 제공하는 공급자가 선택합니다. `fetch.bundleURI`의 URI를 수정한다면 페치하기 전에 반드시 `fetch.bundleCreationToken` 값을 제거하세요.

`fetch.followRemoteHEAD`

:   기본 refspec을 사용하여 페치할 때, 이 설정은 페치한 원격 저장소의 `HEAD`와 로컬 `remotes/<name>/HEAD` 심볼릭 참조의 차이를 처리하는 방법을 결정합니다. 값은 다음 중 하나입니다.

    `create`

    :   원격 저장소에는 참조가 있지만 로컬에는 없으면 `remotes/<name>/HEAD`를 만듭니다. 기존 심볼릭 참조는 건드리지 않습니다. 기본값입니다.

    `warn`

    :   원격 저장소가 로컬에 설정된 것과 다른 `HEAD`를 알리면 경고를 표시합니다. 로컬 심볼릭 참조가 없으면 "create"처럼 동작합니다.

    `always`

    :   원격 저장소가 새 값을 알릴 때마다 조용히 `remotes/<name>/HEAD`를 업데이트합니다.

    `never`

    :   `remotes/<name>/HEAD` 심볼릭 참조를 만들거나 수정하지 않습니다.

filter.&lt;driver&gt;.clean

:   체크인할 때 워크트리 파일의 내용을 블롭으로 변환하는 데 사용하는 명령입니다. 자세한 내용은 [gitattributes(5)](gitattributes.md)를 참고하세요.

filter.&lt;driver&gt;.smudge

:   체크아웃할 때 블롭 객체의 내용을 워크트리 파일로 변환하는 데 사용하는 명령입니다. 자세한 내용은 [gitattributes(5)](gitattributes.md)를 참고하세요.

format.attach

:   *format-patch* 의 기본값으로 multipart/mixed 첨부를 활성화합니다. 값은 큰따옴표로 묶은 문자열일 수도 있으며, 그 경우 첨부가 기본값으로 활성화되고 그 값이 경계(boundary)로 설정됩니다. [git-format-patch(1)](git-format-patch.md)의 --attach 옵션을 참고하세요. 이전 값을 취소하려면 빈 문자열로 설정하세요.

format.from

:   format-patch의 `--from` 옵션의 기본값을 제공합니다. 불리언 값이나 이름과 이메일 주소를 받습니다. 거짓이면 format-patch의 기본값은 `--no-from`이 되어 패치 메일의 "From:" 필드에 커밋 작성자를 직접 사용합니다. 참이면 format-patch의 기본값은 `--from`이 되어 패치 메일의 "From:" 필드에 커미터 신원을 사용하고, 작성자가 다르면 패치 메일 본문에 "From:" 필드를 포함합니다. 불리언이 아닌 값으로 설정하면 format-patch는 커미터 신원 대신 그 값을 사용합니다. 기본값은 거짓입니다.

format.forceInBodyFrom

:   format-patch의 `--[no-]force-in-body-from` 옵션의 기본값을 제공합니다. 기본값은 거짓입니다.

format.numbered

:   패치 제목의 일련번호를 활성화하거나 비활성화할 수 있는 불리언입니다. 기본값은 "auto"로, 패치가 둘 이상일 때만 활성화합니다. "true" 또는 "false"로 설정하여 모든 메시지에 대해 활성화하거나 비활성화할 수 있습니다. [git-format-patch(1)](git-format-patch.md)의 --numbered 옵션을 참고하세요.

format.headers

:   메일로 제출할 패치에 포함할 추가 이메일 헤더입니다. [git-format-patch(1)](git-format-patch.md)를 참고하세요.

format.to
format.cc

:   메일로 제출할 패치에 포함할 추가 수신자입니다. [git-format-patch(1)](git-format-patch.md)의 --to와 --cc 옵션을 참고하세요.

format.subjectPrefix

:   format-patch는 기본적으로 *[PATCH]* 제목 접두사를 붙여 파일을 출력합니다. 이 변수를 사용하여 접두사를 바꿀 수 있습니다.

format.coverFromDescription

:   브랜치 설명을 사용하여 커버 레터의 어느 부분을 채울지 결정하는 format-patch의 기본 모드입니다. [git-format-patch(1)](git-format-patch.md)의 `--cover-from-description` 옵션을 참고하세요.

format.signature

:   format-patch는 기본적으로 Git 버전 번호가 들어 있는 서명을 출력합니다. 이 변수를 사용하여 기본값을 바꿀 수 있습니다. 서명을 생성하지 않으려면 이 변수를 빈 문자열("")로 설정하세요.

format.signatureFile

:   이 변수가 지정한 파일의 내용을 서명으로 사용한다는 점을 제외하면 format.signature와 똑같이 동작합니다.

format.suffix

:   format-patch는 기본적으로 `.patch` 접미사를 붙여 파일을 출력합니다. 이 변수를 사용하여 접미사를 바꿀 수 있습니다(점이 필요하면 반드시 포함하세요).

format.encodeEmailHeaders

:   이메일 전송을 위해 ASCII가 아닌 문자가 있는 이메일 헤더를 (RFC 2047에 설명된) "Q 인코딩"으로 인코딩합니다. 기본값은 참입니다.

format.pretty

:   log/show/whatchanged 명령의 기본 pretty 형식입니다. [git-log(1)](git-log.md), [git-show(1)](git-show.md), [git-whatchanged(1)](git-whatchanged.md)를 참고하세요.

format.thread

:   *git format-patch* 의 기본 스레드 방식입니다. 불리언 값이나 `shallow` 또는 `deep`일 수 있습니다. `shallow` 스레드는 모든 메일을 시리즈의 선두에 대한 답장으로 만들며, 선두는 커버 레터, `--in-reply-to`, 첫 번째 패치 메일의 순서로 선택됩니다. `deep` 스레드는 모든 메일을 바로 앞 메일에 대한 답장으로 만듭니다. 불리언 참 값은 `shallow`와 같고, 거짓 값은 스레드를 비활성화합니다.

format.signOff

:   format-patch의 `-s/--signoff` 옵션을 기본적으로 활성화할 수 있게 하는 불리언 값입니다. **참고:** 패치에 `Signed-off-by` 트레일러를 추가하는 것은 의식적인 행위여야 하며, 이 작업을 같은 오픈 소스 라이선스에 따라 제출할 권리가 있음을 보증한다는 뜻입니다. 자세한 설명은 *SubmittingPatches* 문서를 참고하세요.

format.coverLetter

:   format-patch를 호출할 때 커버 레터를 생성할지 제어하는 불리언입니다. 추가로 "auto"로 설정하면 패치가 둘 이상일 때만 커버 레터를 생성합니다. 기본값은 거짓입니다.

format.commitListFormat

:   `--commit-list-format` 옵션이 주어지지 않으면 `format-patch`는 이 변수의 값을 사용하여 각 커밋 항목의 형식을 결정합니다. 기본값은 `shortlog`입니다.

format.outputDirectory

:   결과 파일을 현재 작업 디렉터리 대신 저장할 사용자 지정 디렉터리를 설정합니다. 모든 디렉터리 구성 요소가 만들어집니다.

format.filenameMaxLength

:   `format-patch` 명령이 생성하는 출력 파일 이름의 최대 길이입니다. 기본값은 64입니다. `--filename-max-length=<n>` 명령줄 옵션으로 재정의할 수 있습니다.

format.useAutoBase

:   format-patch의 `--base=auto` 옵션을 기본적으로 활성화할 수 있게 하는 불리언 값입니다. "whenAble"로 설정할 수도 있으며, 그 경우 적절한 기준이 있으면 `--base=auto`를 활성화하고, 그렇지 않으면 format이 중단되지 않고 기준 정보 추가를 건너뜁니다.

format.notes

:   format-patch의 `--notes` 옵션의 기본값을 제공합니다. 불리언 값이나 노트를 가져올 위치를 지정하는 참조를 받습니다. 거짓이면 format-patch의 기본값은 `--no-notes`입니다. 참이면 format-patch의 기본값은 `--notes`입니다. 불리언이 아닌 값으로 설정하면 format-patch의 기본값은 `--notes=<ref>`이며, 여기서 `ref`는 그 불리언이 아닌 값입니다. 기본값은 거짓입니다.

    `refs/notes/true` 참조를 사용하고 싶다면 그 리터럴을 대신 사용하세요.

    여러 노트 참조를 포함할 수 있도록 이 구성을 여러 번 지정할 수 있습니다. 그 경우 여러 `--[no-]notes[=]` 옵션을 전달한 것과 비슷하게 동작합니다. 즉, 값 `true`는 기본 노트를 표시하고, 값 `<ref>`는 그 노트 참조의 노트도 표시하며, 값 `false`는 이전 구성을 무효로 하고 노트를 표시하지 않습니다.

    예를 들어 다음은

    ```text
    [format]
            notes = true
            notes = foo
            notes = false
            notes = bar
    ```

    `refs/notes/bar`의 노트만 표시합니다.

format.mboxrd

:   `--stdout`을 사용할 때 "^&gt;+From " 줄을 이스케이프하는 견고한 "mboxrd" 형식을 활성화하는 불리언 값입니다.

format.noprefix

:   설정하면 패치에 원본이나 대상 접두사를 표시하지 않습니다. 이는 `git diff`가 사용하는(하지만 `format-patch`는 존중하지 않는) `diff.noprefix` 옵션과 동등합니다. 이를 설정하면 생성한 패치를 받는 사람이 `-p0` 옵션을 사용하여 적용해야 합니다.

fsck.&lt;msg-id&gt;

:   fsck 중에 git은 현재 버전의 git이라면 생성하지 않을, 그리고 `transfer.fsckObjects`가 설정되어 있다면 네트워크로 전송되지 않을 레거시 데이터의 문제를 발견할 수 있습니다. 이 기능은 그런 데이터가 들어 있는 레거시 저장소로 작업하는 것을 지원하기 위한 것입니다.

    `fsck.<msg-id>` 설정은 [git-fsck(1)](git-fsck.md)가 읽지만, 그런 데이터의 푸시를 받아들이려면 대신 `receive.fsck.<msg-id>`를, 클론하거나 페치하려면 `fetch.fsck.<msg-id>`를 설정하세요.

    이 문서의 나머지 부분에서는 간결함을 위해 `fsck.*`를 설명하지만, 해당하는 `receive.fsck.*`와 `fetch.fsck.*` 변수에도 똑같이 적용됩니다.

    `color.ui`나 `core.editor` 같은 변수와 달리, `receive.fsck.<msg-id>`와 `fetch.fsck.<msg-id>` 변수는 설정되어 있지 않아도 `fsck.<msg-id>` 구성으로 대체되지 않습니다. 서로 다른 상황에서 같은 fsck 설정을 균일하게 구성하려면 세 가지를 모두 같은 값으로 설정해야 합니다.

    `fsck.<msg-id>`가 설정되어 있으면 `fsck.<msg-id>` 설정을 구성하여 오류를 경고로, 경고를 오류로 바꿀 수 있습니다. 여기서 `<msg-id>`는 fsck 메시지 ID이고 값은 `error`, `warn`, `ignore` 중 하나입니다. 편의를 위해 fsck는 오류/경고 앞에 메시지 ID를 붙입니다. 예를 들어 "missingEmail: invalid author/committer line - missing email"은 `fsck.missingEmail = ignore`를 설정하면 그 문제가 숨겨진다는 뜻입니다.

    일반적으로 문제가 있는 객체들이 공유하는 손상의 종류를 나열하여 무시하기보다는 `fsck.skipList`로 문제가 있는 기존 객체를 열거하는 편이 좋습니다. 전자의 방법을 쓰면 같은 손상이 새로 발생해도 알아차리지 못하기 때문입니다.

    알 수 없는 `fsck.<msg-id>` 값을 설정하면 fsck가 중단되지만, `receive.fsck.<msg-id>`와 `fetch.fsck.<msg-id>`에 같은 일을 하면 git은 경고만 합니다.

    지원되는 `<msg-id>` 값은 [git-fsck(1)](git-fsck.md)의 `Fsck Messages` 절을 참고하세요.

fsck.skipList

:   치명적이지 않은 방식으로 손상된 것으로 알려져 무시해야 하는 객체 이름의 목록(즉, 한 줄에 하나의 축약되지 않은 SHA-1)이 있는 경로입니다. Git 2.20 이상 버전에서는 주석(*#*), 빈 줄, 앞뒤 공백이 무시됩니다. 이전 버전에서는 한 줄에 하나의 SHA-1이 아닌 것은 모두 오류가 됩니다.

    이 기능은 유효하지 않은 커미터 이메일 주소처럼 무시해도 안전한 오류가 초기 커밋에 들어 있더라도 오래된 프로젝트를 받아들여야 할 때 유용합니다. 참고: 손상된 객체는 이 설정으로 건너뛸 수 없습니다.

    `fsck.<msg-id>`와 마찬가지로 이 변수에는 해당하는 `receive.fsck.skipList`와 `fetch.fsck.skipList` 변형이 있습니다.

    `color.ui`나 `core.editor` 같은 변수와 달리, `receive.fsck.skipList`와 `fetch.fsck.skipList` 변수는 설정되어 있지 않아도 `fsck.skipList` 구성으로 대체되지 않습니다. 서로 다른 상황에서 같은 fsck 설정을 균일하게 구성하려면 세 가지를 모두 같은 값으로 설정해야 합니다.

    이전 버전의 Git(2.20 이전)에서는 객체 이름 목록을 정렬해야 한다고 문서화했습니다. 이는 결코 요구 사항이 아니었습니다. 객체 이름은 어떤 순서로든 나타날 수 있었지만, 목록을 읽을 때 내부 이진 탐색 구현을 위해 목록이 정렬되어 있는지 추적했고, 이미 정렬된 목록이면 일부 작업을 줄일 수 있었습니다. 목록이 엄청나게 크지 않다면 일부러 미리 정렬할 이유는 없었습니다. Git 버전 2.20 이후에는 대신 해시 구현을 사용하므로 이제 목록을 미리 정렬할 이유가 없습니다.

fsmonitor.allowRemote

:   기본적으로 fsmonitor 데몬은 네트워크로 마운트된 저장소에서 동작하기를 거부합니다. `fsmonitor.allowRemote`를 `true`로 설정하면 이 동작을 재정의합니다. `core.fsmonitor`가 `true`로 설정되어 있을 때만 적용됩니다.

fsmonitor.socketDir

:   이 Mac OS 및 Linux 전용 옵션을 설정하면 fsmonitor 데몬과 여러 Git 명령 사이의 통신에 사용할 Unix 도메인 소켓을 만들 디렉터리를 지정합니다. 디렉터리는 네이티브 파일 시스템에 있어야 합니다. `core.fsmonitor`가 `true`로 설정되어 있을 때만 적용됩니다.

gc.aggressiveDepth

:   *git gc --aggressive* 가 사용하는 델타 압축 알고리즘의 깊이 매개변수입니다. 기본값은 50이며, 이는 `--aggressive`를 사용하지 않을 때 `--depth` 옵션의 기본값입니다.

    자세한 내용은 [git-repack(1)](git-repack.md)의 `--depth` 옵션 문서를 참고하세요.

gc.aggressiveWindow

:   *git gc --aggressive* 가 사용하는 델타 압축 알고리즘의 윈도우 크기 매개변수입니다. 기본값은 250이며, 이는 `--window`의 기본값인 10보다 훨씬 공격적인 윈도우 크기입니다.

    자세한 내용은 [git-repack(1)](git-repack.md)의 `--window` 옵션 문서를 참고하세요.

gc.auto

:   저장소에 대략 이 수보다 많은 느슨한 객체가 있으면 `git gc --auto`가 이를 팩으로 묶습니다. 일부 사용자용 명령은 이 명령을 사용하여 때때로 가벼운 가비지 수집을 수행합니다. 기본값은 6700입니다.

    이 값을 0으로 설정하면 느슨한 객체 수에 따른 자동 팩 생성뿐 아니라, `gc.autoPackLimit`처럼 할 작업이 있는지 판단하기 위해 `git gc --auto`가 사용하는 다른 모든 휴리스틱도 비활성화됩니다.

gc.autoPackLimit

:   저장소에 `*.keep` 파일로 표시되지 않은 팩이 이 수보다 많으면 `git gc --auto`가 이를 하나의 더 큰 팩으로 통합합니다. 기본값은 50입니다. 0으로 설정하면 비활성화됩니다. `gc.auto`를 0으로 설정해도 비활성화됩니다.

    아래의 `gc.bigPackThreshold` 구성 변수를 참고하세요. 이를 사용하면 자동 팩 한도의 동작 방식에 영향을 줍니다.

gc.autoDetach

:   시스템이 지원하면 `git gc --auto`가 즉시 반환되고 백그라운드에서 실행되게 합니다. 기본값은 참입니다. 이 구성 변수는 `maintenance.autoDetach`가 설정되어 있지 않을 때 대체 값으로 사용됩니다.

gc.bigPackThreshold

:   0이 아니면 `git gc`를 실행할 때 이 한도보다 큰, 크러프트(cruft) 팩이 아닌 모든 팩을 유지합니다. 이는 `--keep-largest-pack`과 매우 비슷하지만, 가장 큰 팩만이 아니라 임계값을 충족하는 크러프트가 아닌 모든 팩을 유지합니다. 기본값은 0입니다. 일반적인 단위 접미사 *k*, *m*, *g* 가 지원됩니다.

    유지되는 팩의 수가 gc.autoPackLimit보다 많으면 이 구성 변수는 무시되고 기준 팩을 제외한 모든 팩을 다시 묶습니다. 그 뒤에는 팩의 수가 gc.autoPackLimit 아래로 내려가고 gc.bigPackThreshold가 다시 존중될 것입니다.

    `git repack`이 원활하게 실행되는 데 필요하다고 추정되는 메모리를 확보할 수 없고 `gc.bigPackThreshold`가 설정되어 있지 않으면, 가장 큰 팩도 제외됩니다(`--keep-largest-pack`을 사용하여 `git gc`를 실행하는 것과 동등함).

gc.writeCommitGraph

:   참이면 [git-gc(1)](git-gc.md)를 실행할 때 gc가 commit-graph 파일을 다시 씁니다. `git gc --auto`를 사용할 때는 정리 작업이 필요하면 commit-graph가 업데이트됩니다. 기본값은 참입니다. 자세한 내용은 [git-commit-graph(1)](git-commit-graph.md)를 참고하세요.

gc.logExpiry

:   gc.log 파일이 있으면, 그 파일이 *gc.logExpiry* 보다 오래되지 않은 한 `git gc --auto`는 실행하는 대신 파일의 내용을 출력하고 상태 0으로 종료합니다. 기본값은 "1.day"입니다. 값을 지정하는 다른 방법은 `gc.pruneExpire`를 참고하세요.

gc.packRefs

:   저장소에서 `git pack-refs`를 실행하면 1.5.1.2 이전 버전의 Git은 HTTP 같은 덤(dumb) 전송으로 그 저장소를 클론할 수 없게 됩니다. 이 변수는 *git gc* 가 `git pack-refs`를 실행할지 결정합니다. 베어가 아닌 모든 저장소에서 활성화하려면 `notbare`로 설정할 수 있고, 불리언 값으로 설정할 수도 있습니다. 기본값은 `true`입니다.

gc.cruftPacks

:   도달 불가능한 객체를 느슨한 객체로 저장하는 대신 크러프트 팩([git-repack(1)](git-repack.md) 참고)에 저장합니다. 기본값은 `true`입니다.

gc.maxCruftSize

:   다시 묶을 때 새 크러프트 팩의 크기를 제한합니다. `--max-cruft-size`와 함께 지정하면 명령줄 옵션이 우선합니다. [git-repack(1)](git-repack.md)의 `--max-cruft-size` 옵션을 참고하세요.

gc.pruneExpire

:   *git gc* 를 실행하면 *prune --expire 2.weeks.ago*(및 `gc.cruftPacks`나 `--cruft`로 크러프트 팩을 사용하는 경우 *repack --cruft --cruft-expiration 2.weeks.ago*)를 호출합니다. 이 구성 변수로 유예 기간을 재정의합니다. 값 "now"를 사용하면 이 유예 기간을 비활성화하고 도달 불가능한 객체를 항상 즉시 정리하며, "never"를 사용하면 정리하지 않습니다. 이 기능은 저장소에 쓰는 다른 프로세스와 *git gc* 가 동시에 실행될 때 손상을 막는 데 도움이 됩니다. [git-gc(1)](git-gc.md)의 "참고" 절을 참고하세요.

gc.worktreePruneExpire

:   *git gc* 를 실행하면 *git worktree prune --expire 3.months.ago* 를 호출합니다. 이 구성 변수로 다른 유예 기간을 설정할 수 있습니다. 값 "now"를 사용하면 유예 기간을 비활성화하고 `$GIT_DIR/worktrees`를 즉시 정리하며, "never"를 사용하면 정리하지 않습니다.

gc.reflogExpire
gc.&lt;pattern&gt;.reflogExpire

:   *git reflog expire* 는 이 시간보다 오래된 reflog 항목을 제거합니다. 기본값은 90일입니다. 값 "now"는 모든 항목을 즉시 만료시키고, "never"는 만료를 완전히 억제합니다. 가운데에 "&lt;pattern&gt;"(예: "refs/stash")이 있으면 이 설정은 &lt;pattern&gt; 과 일치하는 참조에만 적용됩니다.

gc.reflogExpireUnreachable
gc.&lt;pattern&gt;.reflogExpireUnreachable

:   *git reflog expire* 는 이 시간보다 오래되었으며 현재 끝에서 도달할 수 없는 reflog 항목을 제거합니다. 기본값은 30일입니다. 값 "now"는 모든 항목을 즉시 만료시키고, "never"는 만료를 완전히 억제합니다. 가운데에 "&lt;pattern&gt;"(예: "refs/stash")이 있으면 이 설정은 &lt;pattern&gt; 과 일치하는 참조에만 적용됩니다.

    이런 유형의 항목은 일반적으로 `git commit --amend`나 `git rebase`를 사용한 결과로 만들어지며, 수정(amend)이나 리베이스가 일어나기 전의 커밋입니다. 이러한 변경 사항은 현재 프로젝트의 일부가 아니므로 대부분의 사용자는 더 빨리 만료시키고 싶어 합니다. 그래서 기본값이 `gc.reflogExpire`보다 더 공격적입니다.

gc.recentObjectsHook

:   (크러프트 팩을 생성하거나 도달 불가능한 객체를 느슨한 객체로 저장할 때) 객체를 제거할지 고려하면서 셸로 지정한 명령을 실행합니다. 그 출력을 객체 ID로 해석하며, Git은 이를 경과 시간과 관계없이 "최근" 객체로 간주합니다. 그 mtime을 "now"로 취급하므로, 출력에 언급된 모든 객체(와 그 후손)는 실제 경과 시간과 관계없이 유지됩니다.

    출력에는 한 줄에 정확히 하나의 16진수 객체 ID만 있어야 하며 다른 것은 없어야 합니다. 저장소에서 찾을 수 없는 객체는 무시됩니다. 여러 훅이 지원되지만 모두 성공적으로 종료해야 하며, 그렇지 않으면 작업(크러프트 팩 생성 또는 도달 불가능한 객체 풀기)이 중단됩니다.

gc.repackFilter

:   다시 묶을 때 지정한 필터를 사용하여 특정 객체를 별도의 팩 파일로 옮깁니다. [git-repack(1)](git-repack.md)의 `--filter=<filter-spec>` 옵션을 참고하세요.

gc.repackFilterTo

:   필터를 사용하여 다시 묶을 때(`gc.repackFilter` 참고), 걸러 낸 객체가 들어 있는 팩 파일을 만드는 데 지정한 위치를 사용합니다. **경고:** 지정한 위치는 예를 들어 Git 대체 저장소(alternates) 메커니즘을 사용하여 접근할 수 있어야 합니다. 그렇지 않으면 Git이 그 팩 파일의 객체에 접근하지 못하여 저장소가 손상된 것으로 간주할 수 있습니다. [git-repack(1)](git-repack.md)의 `--filter-to=<dir>` 옵션과 [gitrepository-layout(5)](gitrepository-layout.md)의 `objects/info/alternates` 절을 참고하세요.

gc.rerereResolved

:   *git rerere gc* 를 실행할 때, 이전에 해결한 충돌 병합의 기록을 이 일수 동안 유지합니다. "1.month.ago"처럼 사람이 읽기 더 쉬운 값도 사용할 수 있습니다. 기본값은 60일입니다. [git-rerere(1)](git-rerere.md)를 참고하세요.

gc.rerereUnresolved

:   *git rerere gc* 를 실행할 때, 아직 해결하지 않은 충돌 병합의 기록을 이 일수 동안 유지합니다. "1.month.ago"처럼 사람이 읽기 더 쉬운 값도 사용할 수 있습니다. 기본값은 15일입니다. [git-rerere(1)](git-rerere.md)를 참고하세요.

gitcvs.commitMsgAnnotation

:   각 커밋 메시지에 이 문자열을 덧붙입니다. 이 기능을 비활성화하려면 빈 문자열로 설정하세요. 기본값은 "via git-CVS emulator"입니다.

gitcvs.enabled

:   이 저장소에 대해 CVS 서버 인터페이스를 활성화할지 여부입니다. [git-cvsserver(1)](git-cvsserver.md)를 참고하세요.

gitcvs.logFile

:   CVS 서버 인터페이스가 음… 여러 가지를 기록하는 로그 파일의 경로입니다. [git-cvsserver(1)](git-cvsserver.md)를 참고하세요.

gitcvs.usecrlfattr

:   참이면 서버는 파일의 줄 끝 변환 어트리뷰트를 조회하여 사용할 `-k` 모드를 결정합니다. 어트리뷰트가 Git이 파일을 텍스트로 취급하도록 강제하면 `-k` 모드를 비워 두어 CVS 클라이언트가 파일을 텍스트로 취급하게 합니다. 어트리뷰트가 텍스트 변환을 억제하면 파일은 *-kb* 모드로 설정되어, 클라이언트가 수행할 수 있는 줄바꿈 변형을 억제합니다. 어트리뷰트로 파일 유형을 결정할 수 없으면 `gitcvs.allBinary`를 사용합니다. [gitattributes(5)](gitattributes.md)를 참고하세요.

gitcvs.allBinary

:   `gitcvs.usecrlfattr`로 사용할 올바른 *-kb* 모드를 결정하지 못할 때 사용합니다. 참이면 결정되지 않은 모든 파일을 *-kb* 모드로 클라이언트에 보냅니다. 그러면 클라이언트가 파일을 바이너리 파일로 취급하여, 그러지 않았다면 수행할 수 있는 줄바꿈 변형을 억제합니다. 또는 "guess"로 설정하면 `core.autocrlf`와 비슷하게 파일의 내용을 검사하여 바이너리인지 결정합니다.

gitcvs.dbName

:   git-cvsserver가 Git 저장소에서 얻은 리비전 정보를 캐시하는 데 사용하는 데이터베이스입니다. 정확한 의미는 사용하는 데이터베이스 드라이버에 따라 다르며, (기본 드라이버인) SQLite에서는 파일 이름입니다. 변수 치환을 지원합니다(자세한 내용은 [git-cvsserver(1)](git-cvsserver.md) 참고). 세미콜론(;)을 포함할 수 없습니다. 기본값: *%Ggitcvs.%m.sqlite*

gitcvs.dbDriver

:   사용할 Perl DBI 드라이버입니다. 사용 가능한 어떤 드라이버든 여기에 지정할 수 있지만 동작하지 않을 수도 있습니다. git-cvsserver는 *DBD::SQLite* 로 테스트되었고, *DBD::Pg* 에서 동작한다고 보고되었으며, *DBD::mysql* 에서는 동작하지 **않는다고** 보고되었습니다. 실험적 기능입니다. 이중 콜론(`:`)을 포함할 수 없습니다. 기본값: *SQLite*. [git-cvsserver(1)](git-cvsserver.md)를 참고하세요.

gitcvs.dbUser
gitcvs.dbPass

:   데이터베이스 사용자와 비밀번호입니다. SQLite에는 데이터베이스 사용자나 비밀번호 개념이 없으므로 `gitcvs.dbDriver`를 설정할 때만 유용합니다. *gitcvs.dbUser* 는 변수 치환을 지원합니다(자세한 내용은 [git-cvsserver(1)](git-cvsserver.md) 참고).

gitcvs.dbTableNamePrefix

:   데이터베이스 테이블 이름 접두사입니다. 사용하는 모든 데이터베이스 테이블의 이름 앞에 붙어, 단일 데이터베이스를 여러 저장소에 사용할 수 있게 합니다. 변수 치환을 지원합니다(자세한 내용은 [git-cvsserver(1)](git-cvsserver.md) 참고). 알파벳이 아닌 문자는 모두 밑줄로 대체됩니다.

`gitcvs.usecrlfattr`와 `gitcvs.allBinary`를 제외한 모든 gitcvs 변수는 *gitcvs.&lt;access_method&gt;.&lt;varname&gt;*(여기서 *access_method* 는 "ext"와 "pserver" 중 하나)으로도 지정하여 주어진 접근 방법에만 적용되게 할 수 있습니다.

gitweb.category
gitweb.description
gitweb.owner
gitweb.url

:   설명은 [gitweb(1)](gitweb.md)을 참고하세요.

gitweb.avatar
gitweb.blame
gitweb.grep
gitweb.highlight
gitweb.patches
gitweb.pickaxe
gitweb.remote_heads
gitweb.showSizes
gitweb.snapshot

:   설명은 [gitweb.conf(5)](gitweb.conf.md)를 참고하세요.

gpg.program

:   PGP 서명을 만들거나 검증할 때 "`gpg`" 대신 사용할 프로그램의 경로 이름입니다. 프로그램은 GPG와 같은 명령줄 인터페이스를 지원해야 합니다. 즉, 분리된 서명을 검증할 때는 "`gpg --verify $signature -` &lt;$file"이 실행되며, 프로그램은 코드 0으로 종료하여 올바른 서명임을 알려야 합니다. ASCII 아머 형식의 분리된 서명을 생성할 때는 서명할 내용이 "`gpg -bsau $key`"의 표준 입력으로 전달되며, 프로그램은 결과를 표준 출력으로 보내야 합니다.

gpg.format

:   `--gpg-sign`으로 서명할 때 사용할 키 형식을 지정합니다. 기본값은 "openpgp"입니다. 다른 가능한 값은 "x509", "ssh"입니다.

    선택한 `gpg.format`에 따라 달라지는 서명 형식은 [gitformat-signature(5)](gitformat-signature.md)를 참고하세요.

gpg.&lt;format&gt;.program

:   선택한 서명 형식에 사용할 프로그램을 사용자 지정합니다. (`gpg.program`과 `gpg.format` 참고) `gpg.program`은 `gpg.openpgp.program`의 레거시 동의어로 여전히 사용할 수 있습니다. `gpg.x509.program`의 기본값은 "gpgsm"이고 `gpg.ssh.program`의 기본값은 "ssh-keygen"입니다.

gpg.minTrustLevel

:   서명 검증을 위한 최소 신뢰 수준을 지정합니다. 이 옵션을 설정하지 않으면 병합 작업의 서명 검증에는 신뢰 수준이 `marginal` 이상인 키가 필요합니다. 서명 검증을 수행하는 다른 작업에는 신뢰 수준이 `undefined` 이상인 키가 필요합니다. 이 옵션을 설정하면 모든 작업에 필요한 신뢰 수준을 재정의합니다. 지원되는 값은 중요도가 낮은 것부터 다음과 같습니다.

    - `undefined`
    - `never`
    - `marginal`
    - `fully`
    - `ultimate`

gpg.ssh.defaultKeyCommand

:   user.signingkey가 설정되어 있지 않은데 ssh 서명이 요청되면 이 명령을 실행합니다. 성공적으로 종료하면 출력의 첫 줄에 `key::` 접두사가 붙은 유효한 ssh 공개 키가 있어야 합니다. 이를 통해 `user.signingKey`를 정적으로 구성하기 어려울 때 스크립트가 올바른 공개 키를 동적으로 조회할 수 있습니다. 예를 들어 키나 SSH 인증서가 자주 교체되거나, 올바른 키의 선택이 git이 알지 못하는 외부 요인에 따라 달라지는 경우입니다.

gpg.ssh.allowedSignersFile

:   신뢰하려는 ssh 공개 키가 들어 있는 파일입니다. 파일은 주체(principal)와 그 뒤의 ssh 공개 키로 된 한 줄 이상으로 이루어집니다. 예: `user1@example.com,user2@example.com ssh-rsa AAAAX1..`. 자세한 내용은 ssh-keygen(1)의 "ALLOWED SIGNERS"를 참고하세요. 주체는 키를 식별하는 데만 사용되며 서명을 검증할 때 사용할 수 있습니다.

    SSH에는 gpg와 같은 신뢰 수준 개념이 없습니다. 유효한 서명과 신뢰할 수 있는 서명을 구별할 수 있도록, 공개 키가 allowedSignersFile에 있으면 서명 검증의 신뢰 수준이 `fully`로 설정됩니다. 그렇지 않으면 신뢰 수준은 `undefined`이며 git verify-commit/tag는 실패합니다.

    이 파일은 저장소 밖의 위치로 설정할 수 있으며, 각 개발자가 자신의 신뢰 저장소를 관리합니다. 중앙 저장소 서버는 코드를 검증하기 위해 푸시 권한이 있는 ssh 키로 이 파일을 자동 생성할 수 있습니다. 기업 환경에서는 이 파일이 이미 개발자 ssh 키를 처리하는 자동화를 통해 전역 위치에 생성될 가능성이 큽니다.

    서명된 커밋만 허용하는 저장소는 작업 트리의 최상위를 기준으로 한 상대 경로를 사용하여 저장소 자체에 이 파일을 저장할 수 있습니다. 이렇게 하면 이미 유효한 키를 가진 커미터만 키링에 키를 추가하거나 변경할 수 있습니다.

    OpenSSH 8.8부터 이 파일에서 valid-after와 valid-before 옵션으로 키의 수명을 지정할 수 있습니다. Git은 커미터나 태거의 타임스탬프가 유효 시간 범위 안에 있는지 확인하여 서명의 유효성을 검사합니다. 서명자가 타임스탬프를 임의로 선택할 수 있으므로 이는 보안을 보장하지 않습니다. 그러나 이전에 만든 모든 서명을 무효화하지 않고도 서명 키를 바꿀 수 있게 해 줍니다.

    cert-authority 옵션과 함께 SSH CA 키를 사용하는 것(ssh-keygen(1)의 "CERTIFICATES" 참고)도 유효합니다.

gpg.ssh.revocationFile

:   SSH KRL이거나 (주체 접두사가 없는) 폐기된 공개 키의 목록입니다. 자세한 내용은 ssh-keygen(1)을 참고하세요. 공개 키가 이 파일에 있으면 항상 신뢰 수준이 "never"인 것으로 취급되며 서명은 유효하지 않은 것으로 표시됩니다.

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

gui.commitMsgWidth

:   [git-gui(1)](git-gui.md)에서 커밋 메시지 창의 너비를 정의합니다. 기본값은 "75"입니다.

gui.diffContext

:   [git-gui(1)](git-gui.md)가 diff를 호출할 때 사용할 문맥 줄 수를 지정합니다. 기본값은 "5"입니다.

gui.displayUntracked

:   [git-gui(1)](git-gui.md)가 파일 목록에 추적되지 않는 파일을 표시할지 결정합니다. 기본값은 "true"입니다.

gui.encoding

:   [git-gui(1)](git-gui.md)와 [gitk(1)](gitk.md)에서 파일 내용을 표시할 때 사용할 기본 문자 인코딩을 지정합니다. 관련 파일에 *encoding* 어트리뷰트를 설정하여 재정의할 수 있습니다([gitattributes(5)](gitattributes.md) 참고). 이 옵션을 설정하지 않으면 도구는 기본적으로 로케일 인코딩을 사용합니다.

gui.matchTrackingBranch

:   [git-gui(1)](git-gui.md)로 만든 새 브랜치가 기본적으로 이름이 일치하는 원격 브랜치를 추적할지 결정합니다. 기본값: "false".

gui.newBranchTemplate

:   [git-gui(1)](git-gui.md)로 새 브랜치를 만들 때 제안하는 이름으로 사용합니다.

gui.pruneDuringFetch

:   페치를 수행할 때 [git-gui(1)](git-gui.md)가 원격 추적 브랜치를 정리해야 하면 "true"입니다. 기본값은 "false"입니다.

gui.trustmtime

:   [git-gui(1)](git-gui.md)가 파일 수정 타임스탬프를 신뢰할지 결정합니다. 기본적으로 타임스탬프를 신뢰하지 않습니다.

gui.spellingDictionary

:   [git-gui(1)](git-gui.md)에서 커밋 메시지의 맞춤법 검사에 사용할 사전을 지정합니다. "none"으로 설정하면 맞춤법 검사가 꺼집니다.

gui.fastCopyBlame

:   참이면 *git gui blame* 은 원래 위치를 감지할 때 `-C -C` 대신 `-C`를 사용합니다. 복사 감지가 덜 철저해지는 대신 거대한 저장소에서 blame이 훨씬 빨라집니다.

gui.copyBlameThreshold

:   *git gui blame* 의 원래 위치 감지에 사용할 임계값을 영숫자 문자 수로 지정합니다. 복사 감지에 대한 자세한 내용은 [git-blame(1)](git-blame.md) 매뉴얼을 참고하세요.

gui.blamehistoryctx

:   *git gui blame* 에서 `Show History Context` 메뉴 항목을 호출할 때, 선택한 커밋에 대해 [gitk(1)](gitk.md)에 표시할 이력 문맥의 범위를 일 단위로 지정합니다. 이 변수를 0으로 설정하면 전체 이력을 표시합니다.

gui.GCWarning

:   git이 저장소에서 많은 수의 느슨한 객체를 감지했을 때 [git-gui(1)](git-gui.md)가 가비지 수집을 할지 물어볼지 결정합니다. 기본값은 "true"입니다.

guitool.&lt;name&gt;.cmd

:   [git-gui(1)](git-gui.md) `Tools` 메뉴의 해당 항목을 호출할 때 실행할 셸 명령줄을 지정합니다. 이 옵션은 모든 도구에 필수입니다. 명령은 작업 디렉터리의 루트에서 실행되며, 환경에서 도구의 이름을 `GIT_GUITOOL`로, 현재 선택한 파일의 이름을 *FILENAME* 으로, 현재 브랜치의 이름을 *CUR_BRANCH* 로 받습니다(HEAD가 분리되어 있으면 *CUR_BRANCH* 는 비어 있습니다).

guitool.&lt;name&gt;.needsFile

:   GUI에서 diff가 선택되어 있을 때만 도구를 실행합니다. *FILENAME* 이 비어 있지 않음을 보장합니다.

guitool.&lt;name&gt;.noConsole

:   출력을 표시할 창을 만들지 않고 명령을 조용히 실행합니다.

guitool.&lt;name&gt;.noRescan

:   도구의 실행이 끝난 뒤 작업 디렉터리의 변경 사항을 다시 검사하지 않습니다.

guitool.&lt;name&gt;.confirm

:   도구를 실제로 실행하기 전에 확인 대화 상자를 표시합니다.

guitool.&lt;name&gt;.argPrompt

:   사용자에게 문자열 인수를 요청하고 `ARGS` 환경 변수를 통해 도구에 전달합니다. 인수를 요청하는 것은 확인을 뜻하므로 이 옵션이 활성화되어 있으면 *confirm* 옵션은 효과가 없습니다. 옵션을 *true*, *yes*, *1* 로 설정하면 대화 상자는 내장된 일반 프롬프트를 사용합니다. 그 외의 경우에는 변수의 값을 그대로 사용합니다.

guitool.&lt;name&gt;.revPrompt

:   사용자에게 유효한 리비전 하나를 요청하고 `REVISION` 환경 변수를 설정합니다. 다른 면에서 이 옵션은 *argPrompt* 와 비슷하며 함께 사용할 수 있습니다.

guitool.&lt;name&gt;.revUnmerged

:   *revPrompt* 하위 대화 상자에 병합되지 않은 브랜치만 표시합니다. 병합이나 리베이스와 비슷한 도구에는 유용하지만, 체크아웃이나 재설정 같은 작업에는 유용하지 않습니다.

guitool.&lt;name&gt;.title

:   프롬프트 대화 상자에 사용할 제목을 지정합니다. 기본값은 도구 이름입니다.

guitool.&lt;name&gt;.prompt

:   대화 상자의 맨 위, *argPrompt* 와 *revPrompt* 하위 섹션 앞에 표시할 일반 프롬프트 문자열을 지정합니다. 기본값에는 실제 명령이 포함됩니다.

help.browser

:   *web* 형식으로 도움말을 표시하는 데 사용할 브라우저를 지정합니다. [git-help(1)](git-help.md)를 참고하세요.

help.format

:   [git-help(1)](git-help.md)가 사용하는 기본 도움말 형식을 재정의합니다. 값 *man*, *info*, *web*, *html* 이 지원됩니다. 기본값은 *man* 입니다. *web* 과 *html* 은 같습니다.

help.autoCorrect

:   git이 오타를 감지하고 오류와 비슷한 유효한 명령을 정확히 하나 식별할 수 있으면, 올바른 명령을 제안하거나 제안된 명령을 자동으로 실행하려고 합니다. 가능한 구성 값은 다음과 같습니다.

    - 0, "false", "off", "no", "show": 제안된 명령을 표시합니다(기본값).
    - 1, "true", "on", "yes", "immediate": 제안된 명령을 즉시 실행합니다.
    - 1보다 큰 양수: 지정한 데시초(0.1초)가 지난 뒤 제안된 명령을 실행합니다.
    - "never": 제안된 명령을 실행하거나 표시하지 않습니다.
    - "prompt": 제안을 표시하고 명령을 실행할지 확인을 요청합니다.

help.htmlPath

:   HTML 문서가 있는 경로를 지정합니다. 파일 시스템 경로와 URL이 지원됩니다. 도움말을 *web* 형식으로 표시할 때 HTML 페이지 앞에 이 경로가 붙습니다. 기본값은 설치된 Git의 문서 경로입니다.

hook.&lt;friendly-name&gt;.command

:   `hook.<friendly-name>`에 대해 실행할 명령입니다. `<friendly-name>`은 이 훅을 식별하는 고유한 이름입니다. 명령을 실행시키는 훅 이벤트는 `hook.<friendly-name>.event`로 구성합니다. 값은 실행 파일 경로이거나 한 줄짜리 셸 명령일 수 있습니다. 같은 `<friendly-name>`에 둘 이상의 값을 지정하면 마지막으로 파싱된 값만 사용합니다. [git-hook(1)](git-hook.md)을 참고하세요.

hook.&lt;friendly-name&gt;.event

:   `hook.<friendly-name>`을 실행시키는 훅 이벤트입니다. 값은 "pre-commit"이나 "update" 같은 훅 이벤트의 이름입니다. (훅 이벤트의 전체 목록은 [githooks(5)](githooks.md)를 참고하세요.) 지정한 이벤트가 발생하면 연결된 `hook.<friendly-name>.command`를 실행합니다. 이는 다중 값 키입니다. 여러 이벤트에서 `hook.<friendly-name>`을 실행하려면 키를 여러 번 지정하세요. 빈 값은 이벤트 목록을 재설정하여 `hook.<friendly-name>`에 이전에 정의된 이벤트를 모두 지웁니다. [git-hook(1)](git-hook.md)을 참고하세요.

    `<friendly-name>`은 알려진 훅 이벤트 이름과 같아서는 안 됩니다(예: `hook.pre-commit.event`를 사용하지 마세요). 알려진 이벤트 이름을 friendly-name으로 사용하면 `hook.<event>.enabled`, `hook.<event>.jobs`와 모호해지므로 치명적 오류가 됩니다. 알 수 없는 이벤트 이름의 경우 `<friendly-name>`이 이벤트 값과 일치하면 경고를 표시합니다.

hook.&lt;friendly-name&gt;.enabled

:   훅 `hook.<friendly-name>`을 활성화할지 여부입니다. 기본값은 `true`입니다. 구성을 제거하지 않고 훅을 비활성화하려면 `false`로 설정하세요. 훅이 시스템 또는 전역 구성 파일에 정의되어 있고 특정 저장소에서 비활성화해야 할 때 특히 유용합니다. [git-hook(1)](git-hook.md)을 참고하세요.

hook.&lt;friendly-name&gt;.parallel

:   훅 `hook.<friendly-name>`이 같은 이벤트의 다른 훅과 병렬로 실행될 수 있는지 여부입니다. 기본값은 `false`입니다. 훅 스크립트를 같은 이벤트의 다른 훅과 동시에 실행해도 안전할 때만 `true`로 설정하세요. 이벤트의 훅 중 하나라도 이 값이 `true`로 설정되어 있지 않으면 `hook.jobs`와 관계없이 그 이벤트의 모든 훅이 순차적으로 실행됩니다. 구성된(이름 있는) 훅만 이를 선언하면 됩니다. 훅 디렉터리에 있는 기존 방식의 훅은 선언할 필요가 없으며, 유효 작업 수가 1보다 크면 병렬로 실행됩니다. [git-hook(1)](git-hook.md)을 참고하세요.

hook.&lt;event&gt;.enabled

:   구성된 훅과 훅 디렉터리의 기존 방식 훅을 모두 포함하여, `<event>` 훅 이벤트의 모든 훅을 활성화하거나 비활성화하는 스위치입니다. `false`로 설정하면 훅별 `hook.<friendly-name>.enabled` 설정과 관계없이 그 이벤트에서 어떤 훅도 실행되지 않습니다. 기본값은 `true`입니다. [git-hook(1)](git-hook.md)을 참고하세요.

    이름에 관한 참고: `<event>`는 훅의 친숙한 이름이 아니라 이벤트 이름(예: `pre-commit`)이어야 합니다. 알려진 이벤트 이름을 친숙한 이름으로 사용하는 것은 허용되지 않으므로(위의 `hook.<friendly-name>.event` 참고) 알려진 이벤트에서는 이벤트 수준의 `.enabled` 설정과 훅별 설정 사이에 모호함이 없습니다. 알 수 없는 이벤트의 경우, 경고에도 불구하고 친숙한 이름이 이벤트 이름과 일치하면 `.enabled`는 훅별 설정으로만 취급됩니다.

hook.&lt;event&gt;.jobs

:   `<event>` 훅 이벤트에 대해 동시에 실행할 수 있는 훅의 수를 지정합니다(예: `hook.post-receive.jobs = 4`). 이 특정 이벤트에 대해 `hook.jobs`를 재정의합니다. 동일한 병렬 처리 제한이 적용됩니다. 즉, 해당 이벤트에 구성된 모든 훅의 `hook.<friendly-name>.parallel`이 `true`로 설정되어 있지 않으면 이 설정은 효과가 없습니다. 사용 가능한 CPU 코어 수를 사용하려면 `-1`로 설정합니다. 양의 정수 또는 `-1`이어야 하며, 0은 경고와 함께 거부됩니다. [git-hook(1)](git-hook.md)을 참고하세요.

    이름에 관한 참고: 이 키는 `hook.<friendly-name>.*`(훅별 설정)과 비슷해 보이지만, `<event>`는 훅의 친숙한 이름이 아니라 이벤트 이름이어야 합니다. 키 구성 요소는 문자 그대로 저장되고 런타임에 이벤트 이름으로 조회되며, 두 네임스페이스 사이의 변환은 없습니다. `hook.my-hook.jobs` 같은 키는 "my-hook" 아래에 저장되지만 런타임 조회에는 이벤트 이름(예: "post-receive")이 사용되므로, `my-hook`이 해당 이벤트에 등록되어 있더라도 `hook.my-hook.jobs`는 조용히 무시됩니다. `hook.<event>.jobs`를 설정할 때는 `hook.post-receive.jobs`나 다른 유효한 이벤트 이름을 사용하세요.

hook.jobs

:   훅을 병렬로 실행하는 동안 동시에 실행할 수 있는 훅의 수를 지정합니다. 지정하지 않으면 기본값은 1(직렬 실행)입니다. 사용 가능한 CPU 코어 수를 사용하려면 `-1`로 설정합니다. `hook.<event>.jobs`로 이벤트별로 재정의할 수 있습니다. 일부 훅은 공유 데이터를 다루어 안전하게 병렬화할 수 없으므로 이 설정과 관계없이 항상 순차적으로 실행됩니다.

    `applypatch-msg`
    `prepare-commit-msg`
    `commit-msg`

    :   커밋 메시지 파일을 받으며 그 파일을 제자리에서 다시 쓸 수 있습니다.

    `pre-commit`
    `post-checkout`
    `push-to-checkout`
    `post-commit`

    :   작업 트리, 인덱스 또는 저장소 상태에 접근합니다.

    이 설정은 해당 이벤트에 구성된 모든 훅의 `hook.<friendly-name>.parallel`이 `true`로 설정되어 있지 않으면 효과가 없습니다.

    보통 stdout과 stderr를 분리해 두는 `pre-push` 훅의 경우, 이 값을 1보다 크게 설정하거나 `-j`를 전달하면 병렬 출력의 뒤섞임을 올바르게 풀 수 있도록 stdout이 stderr로 합쳐집니다.

http.proxy

:   보통 *http_proxy*, *https_proxy*, *all_proxy* 환경 변수로 구성하는 HTTP 프록시를 재정의합니다(`curl`(`1`) 참고). curl이 이해하는 구문 외에도, 사용자 이름은 있지만 비밀번호는 없는 프록시 문자열을 지정할 수 있으며, 이 경우 git은 다른 자격 증명과 같은 방식으로 비밀번호를 얻으려고 시도합니다. 자세한 내용은 [gitcredentials(7)](gitcredentials.md)을 참고하세요. 따라서 구문은 *\[protocol://][user[:password]@]proxyhost\[:port][/path]* 형식입니다. 이 값은 원격 저장소별로 재정의할 수 있습니다. remote.&lt;name&gt;.proxy를 참고하세요.

    어떤 방식으로 구성하든 프록시는 완전히 투명해야 하며, 요청이나 응답을 어떤 식으로도 수정, 변환하거나 버퍼링해서는 안 됩니다. 완전히 투명하지 않은 프록시는 Git에서 여러 형태의 오작동을 일으키는 것으로 알려져 있습니다.

http.proxyAuthMethod

:   HTTP 프록시에 인증할 때 사용할 방법을 설정합니다. 구성된 프록시 문자열에 사용자 이름 부분이 있을 때(즉, *user@host* 또는 *user@host:port* 형식일 때)만 적용됩니다. 원격 저장소별로 재정의할 수 있습니다. `remote.<name>.proxyAuthMethod`를 참고하세요. 둘 다 `GIT_HTTP_PROXY_AUTHMETHOD` 환경 변수로 재정의할 수 있습니다. 가능한 값은 다음과 같습니다.

    - `anyauth` - 적합한 인증 방법을 자동으로 선택합니다. 프록시가 인증되지 않은 요청에 대해 407 상태 코드와, 지원하는 인증 방법을 담은 하나 이상의 Proxy-authenticate 헤더로 응답한다고 가정합니다. 이것이 기본값입니다.
    - `basic` - HTTP Basic 인증
    - `digest` - HTTP Digest 인증. 비밀번호가 프록시에 평문으로 전송되는 것을 막습니다.
    - `negotiate` - GSS-Negotiate 인증(`curl`(`1`)의 --negotiate 옵션과 비교)
    - `ntlm` - NTLM 인증(`curl`(`1`)의 --ntlm 옵션과 비교)

http.proxySSLCert

:   HTTPS 프록시에 인증할 때 사용할 클라이언트 인증서가 저장된 파일의 경로 이름입니다. `GIT_PROXY_SSL_CERT` 환경 변수로 재정의할 수 있습니다.

http.proxySSLKey

:   HTTPS 프록시에 인증할 때 사용할 개인 키가 저장된 파일의 경로 이름입니다. `GIT_PROXY_SSL_KEY` 환경 변수로 재정의할 수 있습니다.

http.proxySSLCertPasswordProtected

:   프록시 SSL 인증서에 대한 Git의 비밀번호 프롬프트를 활성화합니다. 활성화하지 않으면 인증서나 개인 키가 암호화되어 있을 때 OpenSSL이 사용자에게, 어쩌면 여러 번, 입력을 요청합니다. `GIT_PROXY_SSL_CERT_PASSWORD_PROTECTED` 환경 변수로 재정의할 수 있습니다.

http.proxySSLCAInfo

:   HTTPS 프록시를 사용할 때 프록시를 검증하는 데 사용할 인증서 번들이 들어 있는 파일의 경로 이름입니다. `GIT_PROXY_SSL_CAINFO` 환경 변수로 재정의할 수 있습니다.

http.emptyAuth

:   사용자 이름이나 비밀번호를 구하지 않고 인증을 시도합니다. libcurl은 보통 인증에 사용자 이름을 요구하므로, URL에 사용자 이름을 지정하지 않고 GSS-Negotiate 인증을 시도하는 데 이 설정을 사용할 수 있습니다. 가능한 값은 다음과 같습니다.

    - `auto`(기본값) - 서버의 401 응답이 빈 자격 증명을 요구하는 인증 메커니즘(예: GSS-Negotiate)을 알릴 때만 빈 자격 증명을 보냅니다. 그렇지 않으면 자격 증명 헬퍼를 통한 입력 요청으로 대체합니다.
    - `true` - 서버에서 401 응답을 받기 전, 맨 첫 요청부터 항상 빈 자격 증명을 보냅니다.
    - `false` - 빈 자격 증명을 절대 보내지 않습니다. GSS-Negotiate처럼 빈 자격 증명이나 명시적인 사용자 이름이 필요한 메커니즘은 동작하지 않습니다.

http.proactiveAuth

:   먼저 인증되지 않은 시도를 하고 401 응답을 받는 과정 없이 인증을 시도합니다. 모든 요청이 인증되도록 보장하는 데 사용할 수 있습니다. `http.emptyAuth`가 true로 설정되어 있으면 이 값은 효과가 없습니다.

    사용하는 자격 증명 헬퍼가 인증 방식(scheme)을 지정하면(즉, `authtype` 필드를 통해) 그 값이 사용됩니다. 방식 없이 사용자 이름과 비밀번호만 제공되면 Basic 인증이 사용됩니다. 이 옵션의 값은 헬퍼에 요청할 방식을 결정합니다. 가능한 값은 다음과 같습니다.

    - `basic` - 헬퍼에 Basic 인증을 요청합니다.
    - `auto` - 헬퍼가 적절한 방식을 선택하도록 합니다.
    - `none` - 선제적 인증을 비활성화합니다.

    이 구성을 사용할 때는 항상 TLS를 사용해야 합니다. 그렇지 않으면 Basic 인증이 선택된 경우 평문 자격 증명이 실수로 노출되기 쉽습니다.

http.delegation

:   GSSAPI 자격 증명 위임을 제어합니다. 위임은 libcurl 버전 7.21.7부터 기본적으로 비활성화되어 있습니다. 사용자 자격 증명과 관련하여 서버가 무엇을 위임할 수 있는지 알려 주려면 이 매개변수를 설정합니다. GSS/kerberos와 함께 사용됩니다. 가능한 값은 다음과 같습니다.

    - `none` - 어떤 위임도 허용하지 않습니다.
    - `policy` - Kerberos 서비스 티켓에 OK-AS-DELEGATE 플래그가 설정된 경우에만 위임합니다. 이 플래그는 영역(realm) 정책의 문제입니다.
    - `always` - 서버의 위임을 무조건 허용합니다.

http.extraHeader

:   서버와 통신할 때 추가 HTTP 헤더를 전달합니다. 이런 항목이 둘 이상 있으면 모두 추가 헤더로 더해집니다. 시스템 구성에서 상속된 설정을 재정의할 수 있도록, 빈 값은 추가 헤더를 빈 목록으로 재설정합니다.

    이 옵션은 자격 증명을 전달하는 데 사용해서는 안 되며, 그런 목적으로 사용하면 보안 문제가 생길 수 있습니다. 이 옵션을 `Authorization` 헤더에 사용하면 일부 외부 도구가 동작하지 않을 수도 있습니다.

    자격 증명 헬퍼가 거의 항상 더 안전하며 외부 도구에 부정적인 영향을 주지 않습니다. 최신 자격 증명 헬퍼는 Bearer를 포함한 모든 합리적인 인증 방법을 구현할 수 있습니다. 자세한 내용은 [gitcredentials(7)](gitcredentials.md)을 참고하세요.

http.cookieFile

:   이전에 저장된 쿠키 줄이 들어 있는 파일의 경로 이름으로, 서버와 일치하는 쿠키는 Git http 세션에서 사용됩니다. 쿠키를 읽어 올 파일의 형식은 일반 HTTP 헤더 또는 Netscape/Mozilla 쿠키 파일 형식이어야 합니다(`curl`(`1`) 참고). 서버의 새 쿠키만 받아들이고 같은 연결 안의 이어지는 요청에서 다시 보내려면 빈 문자열로 설정합니다. http.saveCookies가 설정되지 않은 한 http.cookieFile로 지정한 파일은 입력으로만 사용됩니다.

http.saveCookies

:   설정하면 요청 중에 받은 쿠키를 http.cookieFile로 지정한 파일에 저장합니다. http.cookieFile이 설정되지 않았거나 빈 문자열로 설정되어 있으면 효과가 없습니다.

http.version

:   서버와 통신할 때 지정한 HTTP 프로토콜 버전을 사용합니다. 기본값을 강제하고 싶을 때 사용합니다. 사용 가능한 버전과 기본 버전은 libcurl에 따라 다릅니다. 현재 이 옵션의 가능한 값은 다음과 같습니다.

    - HTTP/2
    - HTTP/1.1

http.curloptResolve

:   HTTP 요청을 보낼 때 libcurl이 가장 먼저 사용할 호스트 이름 확인 정보입니다. 이 정보는 다음 형식 중 하나여야 합니다.

    - [+]HOST:PORT:ADDRESS[,ADDRESS]
    - -HOST:PORT

    첫 번째 형식은 주어진 `HOST:PORT`로 가는 모든 요청을 제공된 `ADDRESS`(들)로 리디렉션합니다. 두 번째 형식은 해당 `HOST:PORT` 조합에 대한 이전의 모든 구성 값을 지웁니다. 시스템 구성에서 상속된 모든 설정을 쉽게 재정의할 수 있도록, 빈 값은 모든 확인 정보를 빈 목록으로 재설정합니다.

http.sslVersion

:   기본값을 강제하고 싶을 때, SSL 연결을 협상하면서 사용할 SSL 버전입니다. 사용 가능한 버전과 기본 버전은 libcurl이 NSS와 OpenSSL 중 무엇으로 빌드되었는지, 그리고 사용 중인 암호화 라이브러리의 특정 구성에 따라 다릅니다. 내부적으로는 *CURLOPT_SSL_VERSION* 옵션을 설정합니다. 이 옵션의 형식과 지원되는 ssl 버전에 대한 자세한 내용은 libcurl 문서를 참고하세요. 현재 이 옵션의 가능한 값은 다음과 같습니다.

    - sslv2
    - sslv3
    - tlsv1
    - tlsv1.0
    - tlsv1.1
    - tlsv1.2
    - tlsv1.3

    `GIT_SSL_VERSION` 환경 변수로 재정의할 수 있습니다. git이 libcurl의 기본 ssl 버전을 사용하고 명시적인 http.sslversion 옵션을 무시하도록 강제하려면 `GIT_SSL_VERSION`을 빈 문자열로 설정합니다.

http.sslCipherList

:   SSL 연결을 협상할 때 사용할 SSL 암호(cipher) 목록입니다. 사용 가능한 암호는 libcurl이 NSS와 OpenSSL 중 무엇으로 빌드되었는지, 그리고 사용 중인 암호화 라이브러리의 특정 구성에 따라 다릅니다. 내부적으로는 *CURLOPT_SSL_CIPHER_LIST* 옵션을 설정합니다. 이 목록의 형식에 대한 자세한 내용은 libcurl 문서를 참고하세요.

    `GIT_SSL_CIPHER_LIST` 환경 변수로 재정의할 수 있습니다. git이 libcurl의 기본 암호 목록을 사용하고 명시적인 http.sslCipherList 옵션을 무시하도록 강제하려면 `GIT_SSL_CIPHER_LIST`를 빈 문자열로 설정합니다.

http.sslVerify

:   HTTPS로 페치하거나 푸시할 때 SSL 인증서를 검증할지 여부입니다. 기본값은 true입니다. `GIT_SSL_NO_VERIFY` 환경 변수로 재정의할 수 있습니다.

http.sslCert

:   HTTPS로 페치하거나 푸시할 때 사용할 SSL 인증서가 들어 있는 파일입니다. `GIT_SSL_CERT` 환경 변수로 재정의할 수 있습니다.

http.sslKey

:   HTTPS로 페치하거나 푸시할 때 사용할 SSL 개인 키가 들어 있는 파일입니다. `GIT_SSL_KEY` 환경 변수로 재정의할 수 있습니다.

http.sslCertPasswordProtected

:   SSL 인증서에 대한 Git의 비밀번호 프롬프트를 활성화합니다. 활성화하지 않으면 인증서나 개인 키가 암호화되어 있을 때 OpenSSL이 사용자에게, 어쩌면 여러 번, 입력을 요청합니다. `GIT_SSL_CERT_PASSWORD_PROTECTED` 환경 변수로 재정의할 수 있습니다.

http.sslCAInfo

:   HTTPS로 페치하거나 푸시할 때 상대방(peer)을 검증하는 데 사용할 인증서가 들어 있는 파일입니다. `GIT_SSL_CAINFO` 환경 변수로 재정의할 수 있습니다.

http.sslCAPath

:   HTTPS로 페치하거나 푸시할 때 상대방(peer)을 검증하는 데 사용할 CA 인증서 파일들이 들어 있는 경로입니다. `GIT_SSL_CAPATH` 환경 변수로 재정의할 수 있습니다.

http.sslBackend

:   사용할 SSL 백엔드의 이름입니다(예: "openssl" 또는 "schannel"). cURL이 런타임에 SSL 백엔드를 선택하는 기능을 지원하지 않으면 이 옵션은 무시됩니다.

http.sslCertType

:   HTTPS로 페치하거나 푸시할 때 사용하는 클라이언트 인증서의 유형입니다. openssl 또는 gnutls 백엔드를 사용할 때는 "PEM", "DER"이 지원됩니다. "P12"는 "openssl", "schannel", "securetransport" 및 gnutls 8.11 이상에서 지원됩니다. libcurl의 `CURLOPT_SSLCERTTYPE`도 참고하세요. `GIT_SSL_CERT_TYPE` 환경 변수로 재정의할 수 있습니다.

http.sslKeyType

:   HTTPS로 페치하거나 푸시할 때 사용하는 클라이언트 개인 키의 유형입니다(예: "PEM", "DER" 또는 "ENG"). "openssl" 백엔드를 사용할 때만 적용됩니다. "DER"은 openssl에서 지원되지 않습니다. sslCert 옵션에 PKCS#11 URL을 넣고 PKCS#11 토큰으로 인증할 때 "ENG"로 설정하면 특히 유용합니다. libcurl의 `CURLOPT_SSLKEYTYPE`도 참고하세요. `GIT_SSL_KEY_TYPE` 환경 변수로 재정의할 수 있습니다.

http.schannelCheckRevoke

:   http.sslBackend가 "schannel"로 설정되어 있을 때 cURL의 인증서 해지 검사를 강제하거나 비활성화하는 데 사용합니다. 설정하지 않으면 기본값은 `true`입니다. Git에서 지속적으로 오류가 발생하고 그 메시지가 인증서의 해지 상태 확인에 관한 것일 때만 비활성화하면 됩니다. cURL이 런타임에 관련 SSL 옵션을 설정하는 기능을 지원하지 않으면 이 옵션은 무시됩니다.

http.schannelUseSSLCAInfo

:   cURL v7.60.0부터 Secure Channel 백엔드는 `http.sslCAInfo`로 제공된 인증서 번들을 사용할 수 있지만, 그렇게 하면 Windows 인증서 저장소(Windows Certificate Store)를 재정의하게 됩니다. 이는 기본 동작으로 바람직하지 않으므로, `http.sslBackend`로 `schannel` 백엔드를 구성한 경우 `http.schannelUseSSLCAInfo`가 이 동작을 재정의하지 않는 한 Git은 기본적으로 cURL에 해당 번들을 사용하지 말라고 지시합니다.

http.pinnedPubkey

:   https 서비스의 공개 키입니다. PEM 또는 DER로 인코딩된 공개 키 파일의 이름이거나, *sha256//* 문자열로 시작하고 그 뒤에 공개 키의 sha256 해시를 base64로 인코딩한 값이 오는 값일 수 있습니다. libcurl의 *CURLOPT_PINNEDPUBLICKEY*도 참고하세요. 이 옵션이 설정되었지만 cURL이 지원하지 않으면 git은 오류와 함께 종료됩니다.

http.sslTry

:   일반 FTP 프로토콜로 연결할 때 AUTH SSL/TLS와 암호화된 데이터 전송을 사용하려고 시도합니다. FTP 서버가 보안상의 이유로 이를 요구하거나, 원격 FTP 서버가 지원할 때마다 안전하게 연결하고 싶을 때 필요할 수 있습니다. 잘못 구성된 서버에서 인증서 검증 오류를 일으킬 수 있으므로 기본값은 false입니다.

http.maxRequests

:   병렬로 실행할 HTTP 요청의 수입니다. `GIT_HTTP_MAX_REQUESTS` 환경 변수로 재정의할 수 있습니다. 기본값은 5입니다.

http.minSessions

:   요청 사이에 유지할 curl 세션의 수(모든 슬롯에 걸쳐 계산)입니다. 이 세션들은 http_cleanup()이 호출될 때까지 curl_easy_cleanup()으로 종료되지 않습니다. USE_CURL_MULTI가 정의되어 있지 않으면 이 값은 1로 제한됩니다. 기본값은 1입니다.

http.postBuffer

:   smart HTTP 전송이 원격 시스템에 데이터를 POST할 때 사용하는 버퍼의 최대 크기(바이트)입니다. 이 버퍼 크기보다 큰 요청에는 로컬에 거대한 팩 파일을 만들지 않도록 HTTP/1.1과 Transfer-Encoding: chunked가 사용됩니다. 기본값은 1 MiB이며 대부분의 요청에 충분합니다.

    이 한도를 높이는 것은 청크 전송 인코딩을 비활성화하는 데만 효과가 있으므로, 원격 서버나 프록시가 HTTP/1.0만 지원하거나 HTTP 표준을 준수하지 않는 경우에만 사용해야 합니다. 이 값을 높이는 것은 일반적으로 대부분의 푸시 문제에 효과적인 해결책이 아니며, 작은 푸시에도 전체 버퍼가 할당되므로 메모리 사용량이 크게 늘어날 수 있습니다.

http.lowSpeedLimit
http.lowSpeedTime

:   초당 바이트 단위의 HTTP 전송 속도가 *http.lowSpeedTime*초보다 오래 *http.lowSpeedLimit*보다 낮으면 전송을 중단합니다. `GIT_HTTP_LOW_SPEED_LIMIT` 및 `GIT_HTTP_LOW_SPEED_TIME` 환경 변수로 재정의할 수 있습니다.

http.keepAliveIdle

:   유휴 연결에서 TCP keepalive 프로브를 보내기 전에 기다릴 시간(초)을 지정합니다(OS가 지원하는 경우). 설정하지 않으면 curl의 기본값이 사용됩니다. `GIT_HTTP_KEEPALIVE_IDLE` 환경 변수로 재정의할 수 있습니다.

http.keepAliveInterval

:   TCP keepalive 프로브 사이에 기다릴 시간(초)을 지정합니다(OS가 지원하는 경우). 설정하지 않으면 curl의 기본값이 사용됩니다. `GIT_HTTP_KEEPALIVE_INTERVAL` 환경 변수로 재정의할 수 있습니다.

http.keepAliveCount

:   포기하고 연결을 종료하기 전에 보낼 TCP keepalive 프로브의 수를 지정합니다(OS가 지원하는 경우). 설정하지 않으면 curl의 기본값이 사용됩니다. `GIT_HTTP_KEEPALIVE_COUNT` 환경 변수로 재정의할 수 있습니다.

http.retryAfter

:   서버가 Retry-After 헤더 없이 재시도 가능한 HTTP 상태 코드를 반환했을 때 재시도하기 전의 초기 대기 시간(초)입니다. 재시도 가능한 상태 코드의 집합은 `http.retryStatusCodes`로 구성하며, 기본적으로 HTTP 429(Too Many Requests)만 포함합니다. 기본값은 10입니다. 값이 양수이고 Retry-After 헤더가 없으면 첫 번째 재시도는 `http.retryAfter`초를 기다리고, 이후 재시도마다 지연 시간이 두 배가 되며(`http.retryAfter * 2^`(`attempt - 1`)) `http.maxRetryTime`을 상한으로 합니다. 0으로 설정하면 매 시도마다 기다리지 않고 즉시 재시도합니다(Retry-After 헤더가 있는 경우 제외). Retry-After 헤더가 있으면 그 값이 이 설정보다 우선합니다. 다만 서버가 제공한 `Retry-After` 헤더를 자동으로 사용하려면 libcurl 7.66.0 이상(`Retry-After: 0`의 경우 7.84.0 이상)이 필요합니다. 7.66.0보다 오래된 버전에서는 `Retry-After` 헤더가 무시되고 항상 `http.retryAfter`가 사용됩니다. `GIT_HTTP_RETRY_AFTER` 환경 변수로 재정의할 수 있습니다. `http.maxRetries`, `http.maxRetryTime`, `http.retryStatusCodes`도 참고하세요.

http.maxRetries

:   재시도 가능한 HTTP 상태 코드를 받은 후 재시도할 최대 횟수입니다. 재시도 가능한 상태 코드의 집합은 `http.retryStatusCodes`로 구성하며, 기본적으로 HTTP 429(Too Many Requests)만 포함합니다. 재시도는 HTTP GET 요청과 읽기 전용 smart-HTTP POST 요청(`git-upload-pack` 및 `git-upload-archive`)에 적용됩니다. 0(기본값)으로 설정하면 재시도를 비활성화합니다. `GIT_HTTP_MAX_RETRIES` 환경 변수로 재정의할 수 있습니다. `http.retryAfter`, `http.maxRetryTime`, `http.retryStatusCodes`도 참고하세요.

http.maxRetryTime

:   재시도 가능한 HTTP 상태 코드를 처리할 때 한 번의 재시도를 위해 기다릴 최대 시간(초)입니다. 재시도 가능한 상태 코드의 집합은 `http.retryStatusCodes`로 구성하며, 기본적으로 HTTP 429(Too Many Requests)만 포함합니다. 서버가 (Retry-After 헤더로) 요청한 지연 시간이나 `http.retryAfter` 자체가 이 최댓값을 초과하면 Git은 기다리지 않고 즉시 실패합니다. 하지만 `http.retryAfter`에서 지수 백오프로 계산된 지연 시간은 즉시 실패를 일으키지 않고 이 최댓값으로 제한됩니다. 기본값은 300초(5분)입니다. `GIT_HTTP_MAX_RETRY_TIME` 환경 변수로 재정의할 수 있습니다. `http.retryAfter`, `http.maxRetries`, `http.retryStatusCodes`도 참고하세요.

http.retryStatusCodes

:   최대 `http.maxRetries`번까지 재시도해야 하는 HTTP 상태 코드(400..599 범위)를 쉼표나 공백으로 구분한 목록입니다. 기본값은 `429`(Too Many Requests)입니다. `GIT_HTTP_RETRY_STATUS_CODES` 환경 변수로 재정의할 수 있습니다. 구성에서 왔든 환경 변수에서 왔든 빈 값은 모든 상태 코드에 대한 재시도를 비활성화하며, 기본값을 복원하지 않습니다. HTTP 401과 404는 (인증 및 "not found" 응답으로) 별도로 처리되므로 목록에 넣어도 효과가 없습니다. `http.maxRetries`, `http.retryAfter`, `http.maxRetryTime`도 참고하세요.

    서비스 제공자는 속도 제한을 적용하거나 과부하 상태일 때 HTTP 429를 반환해야 합니다. 추가 상태 코드(예: `429,502,503,504`)를 구성하는 것은 기반 제공자나 프록시 인프라를 고치는 동안의 임시 해결책으로만 쓰도록 의도된 것입니다.

http.noEPSV

:   curl의 EPSV ftp 명령 사용을 비활성화하는 불리언입니다. EPSV 모드를 지원하지 않는 일부 "빈약한" ftp 서버에서 도움이 될 수 있습니다. `GIT_CURL_FTP_NO_EPSV` 환경 변수로 재정의할 수 있습니다. 기본값은 false입니다(curl이 EPSV를 사용합니다).

http.userAgent

:   HTTP 서버에 제시하는 HTTP USER_AGENT 문자열입니다. 기본값은 git/1.7.1처럼 Git 클라이언트의 버전을 나타냅니다. 이 옵션을 사용하면 이 값을 Mozilla/4.0 같은 더 일반적인 값으로 재정의할 수 있습니다. 예를 들어 HTTP 연결을 일반적인 USER_AGENT 문자열 집합(git/1.7.1 같은 문자열은 포함하지 않음)으로 제한하는 방화벽을 통해 연결할 때 필요할 수 있습니다. `GIT_HTTP_USER_AGENT` 환경 변수로 재정의할 수 있습니다.

http.followRedirects

:   git이 HTTP 리디렉션을 따라야 하는지 여부입니다. `true`로 설정하면 git은 만나는 서버가 보내는 모든 리디렉션을 투명하게 따릅니다. `false`로 설정하면 git은 모든 리디렉션을 오류로 취급합니다. `initial`로 설정하면 git은 원격 저장소에 대한 최초 요청에서만 리디렉션을 따르고 이어지는 후속 HTTP 요청에서는 따르지 않습니다. git은 리디렉션된 URL을 후속 요청의 기준으로 사용하므로 일반적으로 이것으로 충분합니다. 기본값은 `initial`입니다.

http.&lt;url&gt;.\*

:   위의 http.\* 옵션은 모두 일부 URL에만 선택적으로 적용할 수 있습니다. 구성 키가 URL과 일치하는지는 구성 키의 각 요소를 URL의 요소와 다음 순서로 비교하여 판단합니다.

    1. 스킴(예: `https://example.com/`의 `https`). 이 필드는 구성 키와 URL 사이에서 정확히 일치해야 합니다.
    2. 호스트/도메인 이름(예: `https://example.com/`의 `example.com`). 이 필드는 구성 키와 URL 사이에서 일치해야 합니다. 호스트 이름의 일부로 `*`를 지정하여 해당 수준의 모든 하위 도메인과 일치시킬 수 있습니다. 예를 들어 `https://*.example.com/`은 `https://foo.example.com/`과 일치하지만 `https://foo.bar.example.com/`과는 일치하지 않습니다.
    3. 포트 번호(예: `http://example.com:8080/`의 `8080`). 이 필드는 구성 키와 URL 사이에서 정확히 일치해야 합니다. 생략된 포트 번호는 비교하기 전에 스킴에 맞는 기본값으로 자동 변환됩니다.
    4. 경로(예: `https://example.com/repo.git`의 `repo.git`). 구성 키의 경로 필드는 URL의 경로 필드와 정확히 일치하거나, 슬래시로 구분된 경로 요소의 접두사로서 일치해야 합니다. 즉, 경로가 `foo/`인 구성 키는 URL 경로 `foo/bar`와 일치합니다. 접두사는 슬래시(`/`) 경계에서만 일치할 수 있습니다. 더 긴 일치가 우선합니다(따라서 경로가 `foo/bar`인 구성 키는 경로가 단지 `foo/`인 구성 키보다 URL 경로 `foo/bar`에 더 잘 일치합니다).
    5. 사용자 이름(예: `https://user@example.com/repo.git`의 `user`). 구성 키에 사용자 이름이 있으면 URL의 사용자 이름과 정확히 일치해야 합니다. 구성 키에 사용자 이름이 없으면 그 구성 키는 어떤 사용자 이름을 가진 URL과도(사용자 이름이 없는 경우 포함) 일치하지만, 사용자 이름이 있는 구성 키보다 우선순위가 낮습니다.

    위 목록은 우선순위가 높은 것부터 낮은 순으로 정렬되어 있습니다. 구성 키의 경로와 일치하는 URL이 사용자 이름과 일치하는 URL보다 우선합니다. 예를 들어 URL이 `https://user@example.com/foo/bar`이면 구성 키 `https://example.com/foo`와의 일치가 구성 키 `https://user@example.com`과의 일치보다 우선합니다.

    모든 URL은 일치 여부를 확인하기 전에 정규화되므로(URL에 비밀번호 부분이 포함되어 있으면 일치 확인에서는 항상 무시됨) 표기만 다른 동등한 URL은 올바르게 일치합니다. 환경 변수 설정은 항상 모든 일치를 재정의합니다. 비교 대상 URL은 Git 명령에 직접 주어진 URL입니다. 즉, 리디렉션의 결과로 방문한 URL은 일치 확인에 참여하지 않습니다.

i18n.commitEncoding

:   커밋 메시지가 저장되는 문자 인코딩입니다. Git 자체는 이를 신경 쓰지 않지만, 예를 들어 이메일에서 커밋을 가져오거나 gitk 그래픽 히스토리 브라우저에서(그리고 어쩌면 앞으로 다른 곳이나 다른 사용자용 명령에서) 이 정보가 필요합니다. 예를 들어 [git-mailinfo(1)](git-mailinfo.md)을 참고하세요. 기본값은 *utf-8*입니다.

i18n.logOutputEncoding

:   *git log* 등을 실행할 때 커밋 메시지를 변환할 대상 문자 인코딩입니다.

`imap.folder`

:   메일을 넣을 폴더로, 보통 Drafts 폴더입니다. 예: `INBOX.Drafts`, `INBOX/Drafts` 또는 `[Gmail]/Drafts`. 상호작용할 IMAP 폴더는 반드시 지정해야 합니다. 이 구성 변수의 값은 `--folder` 옵션이 주어지지 않았을 때 대체 기본값으로 사용됩니다.

`imap.tunnel`

:   서버에 직접 네트워크로 연결하는 대신 명령을 파이프로 전달할, IMAP 서버로의 터널을 설정하는 데 사용하는 명령입니다. `imap.host`가 설정되지 않은 경우 필수입니다.

`imap.host`

:   서버를 식별하는 URL입니다. 보안되지 않은 연결에는 `imap://` 접두사를, 보안 연결에는 `imaps://` 접두사를 사용합니다. `imap.tunnel`이 설정되어 있으면 무시되지만, 그렇지 않으면 필수입니다.

`imap.user`

:   서버에 로그인할 때 사용할 사용자 이름입니다.

`imap.pass`

:   서버에 로그인할 때 사용할 비밀번호입니다.

`imap.port`

:   서버에 연결할 정수 포트 번호입니다. 기본값은 `imap://` 호스트의 경우 143, `imaps://` 호스트의 경우 993입니다. `imap.tunnel`이 설정되어 있으면 무시됩니다.

`imap.sslverify`

:   SSL/TLS 연결에 사용되는 서버 인증서의 검증을 활성화하거나 비활성화하는 불리언입니다. 기본값은 `true`입니다. `imap.tunnel`이 설정되어 있으면 무시됩니다.

`imap.preformattedHTML`

:   패치를 보낼 때 html 인코딩의 사용을 활성화하거나 비활성화하는 불리언입니다. html로 인코딩된 패치는 `<pre>`로 둘러싸이고 콘텐츠 유형이 text/html이 됩니다. 역설적이게도 이 옵션을 활성화하면 Thunderbird가 패치를 plain/text, format=fixed 이메일로 보냅니다. 기본값은 `false`입니다.

`imap.authMethod`

:   IMAP 서버에 인증할 때 사용할 인증 방법을 지정합니다. Git이 NO_CURL 옵션으로 빌드되었거나, curl 버전이 7.34.0보다 오래되었거나, `git-imap-send`를 `--no-curl` 옵션과 함께 실행하는 경우 지원되는 방법은 `PLAIN`, `CRAM-MD5`, `OAUTHBEARER`, `XOAUTH2`뿐입니다. 이 값이 설정되지 않으면 `git imap-send`는 기본 IMAP 평문 `LOGIN` 명령을 사용합니다.

include.path
includeIf.&lt;condition&gt;.path

:   다른 구성 파일을 포함하기 위한 특수 변수입니다. 주 [git-config(1)](#) 문서의 "CONFIGURATION FILE" 섹션, 특히 "Includes"와 "Conditional Includes" 하위 섹션을 참고하세요.

index.maxPathLen

:   Git이 인덱스에 추가하거나 체크아웃할 경로 이름의 최대 길이를 지정합니다. 더 긴 경로 이름은 거부됩니다. 기본값은 1073740799바이트이며, 2147483647보다 큰 값은 거부됩니다.

index.recordEndOfIndexEntries

:   인덱스 파일에 "End Of Index Entry" 섹션을 포함할지 지정합니다. 이는 멀티프로세서 시스템에서 인덱스 로드 시간을 줄이지만, 2.20 이전 버전의 Git으로 인덱스를 읽을 때 "ignoring EOIE extension" 메시지가 출력됩니다. index.threads가 명시적으로 활성화된 경우 기본값은 *true*이고, 그렇지 않으면 *false*입니다.

index.recordOffsetTable

:   인덱스 파일에 "Index Entry Offset Table" 섹션을 포함할지 지정합니다. 이는 멀티프로세서 시스템에서 인덱스 로드 시간을 줄이지만, 2.20 이전 버전의 Git으로 인덱스를 읽을 때 "ignoring IEOT extension" 메시지가 출력됩니다. index.threads가 명시적으로 활성화된 경우 기본값은 *true*이고, 그렇지 않으면 *false*입니다.

index.sparse

:   활성화하면 희소 디렉터리(sparse-directory) 항목을 사용하여 인덱스를 씁니다. `core.sparseCheckout`과 `core.sparseCheckoutCone`이 모두 활성화되어 있지 않으면 효과가 없습니다. 기본값은 *false*입니다.

index.threads

:   인덱스를 로드할 때 생성할 스레드 수를 지정합니다. 멀티프로세서 시스템에서 인덱스 로드 시간을 줄이기 위한 것입니다. 0 또는 *true*를 지정하면 Git이 CPU 수를 자동으로 감지하여 그에 맞게 스레드 수를 설정합니다. 1 또는 *false*를 지정하면 멀티스레딩을 비활성화합니다. 기본값은 *true*입니다.

index.version

:   새 인덱스 파일을 초기화할 버전을 지정합니다. 기존 저장소에는 영향을 주지 않습니다. `feature.manyFiles`가 활성화되어 있으면 기본값은 4입니다.

index.skipHash

:   활성화하면 인덱스 파일의 후행 해시를 계산하지 않습니다. 이는 `git add`, `git commit`, `git status`처럼 인덱스를 조작하는 Git 명령을 빠르게 합니다. 체크섬을 저장하는 대신 값이 0인 후행 바이트들을 써서 계산을 건너뛰었음을 나타냅니다.

    `index.skipHash`를 활성화하면 2.13.0보다 오래된 Git 클라이언트는 인덱스 파싱을 거부하고, 2.40.0보다 오래된 Git 클라이언트는 `git fsck` 중에 오류를 보고합니다.

`init.templateDir`

:   템플릿을 복사해 올 디렉터리를 지정합니다. ([git-init(1)](git-init.md)의 "TEMPLATE DIRECTORY" 섹션을 참고하세요.)

`init.defaultBranch`

:   예를 들어 새 저장소를 초기화할 때 기본 브랜치 이름을 재정의할 수 있게 합니다.

`init.defaultObjectFormat`

:   새 저장소의 기본 객체 형식을 재정의할 수 있게 합니다. [git-init(1)](git-init.md)의 `--object-format=`을 참고하세요. 명령줄 옵션과 `GIT_DEFAULT_HASH` 환경 변수 모두 이 구성보다 우선합니다.

`init.defaultRefStorageFormat`

:   새 저장소의 기본 참조 저장 형식을 재정의할 수 있게 합니다. [git-init(1)](git-init.md)의 `--ref-storage-format=`을 참고하세요. 명령줄 옵션과 `GIT_DEFAULT_REF_STORAGE_FORMAT` 환경 변수 모두 이 구성보다 우선합니다.

`init.defaultRefFormat`

:   `init.defaultRefStorageFormat`의 사용 중단된 별칭입니다.

`init.defaultObjectStorageFormat`

:   새 저장소의 기본 객체 저장 형식을 재정의할 수 있게 합니다. [git-init(1)](git-init.md)의 `--object-storage-format=`을 참고하세요. 명령줄 옵션과 `GIT_DEFAULT_OBJECT_STORAGE_FORMAT` 환경 변수 모두 이 구성보다 우선합니다.

init.defaultSubmodulePathConfig

:   `git init`과 `git clone`이 `extensions.submodulePathConfig`를 자동으로 `true`로 설정할지 지정하는 불리언입니다. 이를 통해 모든 새 저장소가 서브모듈 경로 확장을 자동으로 사용할 수 있습니다. 설정하지 않으면 기본값은 `false`입니다.

instaweb.browser

:   gitweb에서 작업 저장소를 둘러보는 데 사용할 프로그램을 지정합니다. [git-instaweb(1)](git-instaweb.md)을 참고하세요.

instaweb.httpd

:   작업 저장소에서 gitweb을 시작하는 HTTP 데몬 명령줄입니다. [git-instaweb(1)](git-instaweb.md)을 참고하세요.

instaweb.local

:   true이면 [git-instaweb(1)](git-instaweb.md)이 시작한 웹 서버가 로컬 IP(127.0.0.1)에 바인딩됩니다.

instaweb.modulePath

:   [git-instaweb(1)](git-instaweb.md)이 /usr/lib/apache2/modules 대신 사용할 기본 모듈 경로입니다. httpd가 Apache인 경우에만 사용됩니다.

instaweb.port

:   gitweb httpd를 바인딩할 포트 번호입니다. [git-instaweb(1)](git-instaweb.md)을 참고하세요.

interactive.singleKey

:   true로 설정하면 사용자가 대화형 명령에서 키 하나로(즉, Enter 키를 누르지 않고) 한 글자 입력을 제공할 수 있습니다. 현재 [git-add(1)](git-add.md), [git-checkout(1)](git-checkout.md), [git-restore(1)](git-restore.md), [git-commit(1)](git-commit.md), [git-reset(1)](git-reset.md), [git-stash(1)](git-stash.md)의 `--patch` 모드에서 사용됩니다.

interactive.diffFilter

:   대화형 명령(예: `git add --patch`)이 색상이 적용된 diff를 표시할 때, git은 이 구성 변수로 정의된 셸 명령에 diff를 파이프로 전달합니다. 이 명령은 원래 diff의 줄과 일대일 대응을 유지하는 한, 사람이 보기 좋도록 diff에 추가로 표시를 할 수 있습니다. 기본값은 비활성화(필터링 없음)입니다.

`log.abbrevCommit`

:   `true`이면 [git-log(1)](git-log.md), [git-show(1)](git-show.md), [git-whatchanged(1)](git-whatchanged.md)가 `--abbrev-commit`을 가정하게 합니다. 이 옵션은 `--no-abbrev-commit`으로 재정의할 수 있습니다.

`log.date`

:   `log` 명령의 기본 날짜-시간 모드를 설정합니다. log.date에 값을 설정하는 것은 `git log`의 `--date` 옵션을 사용하는 것과 비슷합니다. 자세한 내용은 [git-log(1)](git-log.md)을 참고하세요.

    형식이 "auto:foo"로 설정되어 있고 페이저를 사용 중이면 날짜 형식으로 "foo" 형식이 사용됩니다. 그렇지 않으면 "default"가 사용됩니다.

`log.decorate`

:   log 명령이 표시하는 커밋의 참조 이름을 출력합니다. 가능한 값은 다음과 같습니다.

    `short`

    :   참조 이름 접두사 `refs/heads/`, `refs/tags/`, `refs/remotes/`를 출력하지 않습니다.

    `full`

    :   전체 참조 이름(접두사 포함)을 출력합니다.

    `auto`

    :   출력이 터미널로 가면 `short`가 주어진 것처럼 참조 이름을 표시하고, 그렇지 않으면 참조 이름을 표시하지 않습니다.

    이는 `git log`의 `--decorate` 옵션과 같습니다.

`log.initialDecorationSet`

:   기본적으로 `git log`는 알려진 특정 참조 네임스페이스에 대한 장식(decoration)만 표시합니다. *all*을 지정하면 모든 참조를 장식으로 표시합니다.

`log.excludeDecoration`

:   지정한 패턴을 로그 장식에서 제외합니다. 명령줄 옵션 `--decorate-refs-exclude`와 비슷하지만, 이 구성 옵션은 `--decorate-refs` 옵션으로 재정의할 수 있습니다.

`log.diffMerges`

:   `--diff-merges=on`이 지정되었을 때 사용할 diff 형식을 설정합니다. 자세한 내용은 [git-log(1)](git-log.md)의 `--diff-merges`를 참고하세요. 기본값은 `separate`입니다.

`log.follow`

:   `true`이면 단일 &lt;path&gt;가 주어졌을 때 `git log`가 `--follow` 옵션이 사용된 것처럼 동작합니다. `--follow`와 같은 제한이 있습니다. 즉, 여러 파일을 추적하는 데 사용할 수 없으며 비선형 히스토리에서는 잘 동작하지 않습니다. `merges`이면 `git log`는 `--follow=merges` 옵션이 사용된 것처럼 동작하며, 이는 병합의 각 부모에 대해 경로를 따로 추적하지만 비용이 더 많이 듭니다.

`log.graphColors`

:   `git log --graph`에서 히스토리 선을 그리는 데 사용할 수 있는, 쉼표로 구분된 색상 목록입니다.

`log.graphIndent`

:   `true`이면 `--graph`로 그래프를 렌더링할 때 시각적 루트를 들여씁니다. 기본적으로 true로 설정됩니다. `--[no-]graph-indent`로 재정의할 수 있습니다.

`log.showRoot`

:   true이면 최초 커밋이 하나의 큰 생성 이벤트로 표시됩니다. 이는 빈 트리에 대한 diff와 동등합니다. 보통 루트 커밋을 숨기는 [git-log(1)](git-log.md)이나 [git-whatchanged(1)](git-whatchanged.md) 같은 도구가 이제 루트 커밋을 표시합니다. 기본값은 true입니다.

`log.showSignature`

:   true이면 [git-log(1)](git-log.md), [git-show(1)](git-show.md), [git-whatchanged(1)](git-whatchanged.md)가 `--show-signature`를 가정하게 합니다.

`log.mailmap`

:   true이면 [git-log(1)](git-log.md), [git-show(1)](git-show.md), [git-whatchanged(1)](git-whatchanged.md)가 `--use-mailmap`을 가정하게 하고, 그렇지 않으면 `--no-use-mailmap`을 가정하게 합니다. 기본값은 true입니다.

lsrefs.unborn

:   "advertise"(기본값), "allow" 또는 "ignore"일 수 있습니다. "advertise"이면 서버는 클라이언트가 "unborn"을 보낼 때([gitprotocol-v2(5)](gitprotocol-v2.md)에 설명된 대로) 응답하고, 프로토콜 v2 기능 알림(capability advertisement) 중에 이 기능의 지원을 알립니다. "allow"는 서버가 이 기능의 지원을 알리지 않는다는 점을 제외하면 "advertise"와 같습니다. 이는 (예를 들어) 원자적으로 업데이트할 수 없는 부하 분산 서버에 유용합니다. 관리자가 먼저 "allow"를 구성하고 일정 시간이 지난 후 "advertise"를 구성할 수 있기 때문입니다.

mailinfo.scissors

:   true이면 [git-mailinfo(1)](git-mailinfo.md)(따라서 [git-am(1)](git-am.md)도)이 기본적으로 명령줄에 --scissors 옵션이 제공된 것처럼 동작하게 합니다. 활성화되면 이 기능은 메시지 본문에서 가위 줄(즉, 주로 "&gt;8", "8&lt;", "-"로 이루어진 줄) 앞의 모든 내용을 제거합니다.

mailmap.file

:   보강용 mailmap 파일의 위치입니다. 저장소 루트에 있는 기본 mailmap이 먼저 로드되고, 그다음 이 변수가 가리키는 mailmap 파일이 로드됩니다. mailmap 파일의 위치는 저장소의 하위 디렉터리일 수도 있고 저장소 바깥의 어딘가일 수도 있습니다. [git-shortlog(1)](git-shortlog.md)과 [git-blame(1)](git-blame.md)을 참고하세요.

mailmap.blob

:   `mailmap.file`과 같지만 값을 저장소 안의 블롭에 대한 참조로 간주합니다. `mailmap.file`과 `mailmap.blob`이 모두 주어지면 둘 다 파싱되며, `mailmap.file`의 항목이 우선합니다. 베어 저장소에서 기본값은 `HEAD:.mailmap`입니다. 베어가 아닌 저장소에서 기본값은 빈 값입니다.

maintenance.auto

:   이 불리언 구성 옵션은 일부 명령이 정상 작업을 마친 후 `git maintenance run --auto`를 실행할지 제어합니다. 기본값은 true입니다.

maintenance.autoDetach

:   많은 Git 명령은 저장소에 데이터를 쓴 후 자동 유지 관리(maintenance)를 트리거합니다. 이 불리언 구성 옵션은 이 자동 유지 관리를 포그라운드에서 수행할지, 아니면 유지 관리 프로세스를 분리하여 백그라운드에서 계속 실행할지 제어합니다.

    설정하지 않으면 `gc.autoDetach`의 값이 대체값으로 사용됩니다. 둘 다 설정되지 않으면 기본값은 true이며, 이는 유지 관리 프로세스가 분리된다는 뜻입니다.

maintenance.strategy

:   이 문자열 구성 옵션은 저장소 유지 관리를 위한 몇 가지 권장 전략 중 하나를 지정하는 방법을 제공합니다. `--task=<task>` 인수가 제공되지 않은 경우 `git maintenance run` 중에 어떤 작업이 실행될지에 영향을 줍니다. 이 설정은 수동 유지 관리, 자동 유지 관리, 예약된 유지 관리에 모두 영향을 줍니다. 실행되는 작업은 유지 관리 유형에 따라 다를 수 있습니다.

    유지 관리 전략은 `maintenance.<task>.enabled`와 `maintenance.<task>.schedule`을 설정하여 더 세밀하게 조정할 수 있습니다. 설정하면 `maintenance.strategy`가 제공하는 기본값 대신 이 값들이 사용됩니다.

    가능한 전략은 다음과 같습니다.

    - `none`: 이 전략은 어떤 작업도 실행하지 않음을 의미합니다. 예약된 유지 관리의 기본 전략입니다.
    - `gc`: 이 전략은 `gc` 작업을 실행합니다.
    - `geometric`: 이 전략은 팩 파일의 기하급수적 리패킹(geometric repacking)을 수행하고 보조 자료 구조를 최신 상태로 유지합니다. 이 전략은 reflog의 데이터를 만료시키고 더 이상 찾을 수 없는 워크트리를 제거합니다. 기하급수적 리패킹 전략이 모두를 하나로 합치는 리팩을 하기로 결정하면, 이 전략은 도달할 수 없는 모든 객체에 대해 크러프트 팩(cruft pack)을 생성합니다. 이미 크러프트 팩에 속한 객체는 만료됩니다.

        이 리패킹 전략은 `gc` 전략을 완전히 대체하며 대형 저장소에 권장됩니다. 수동 유지 관리의 기본 전략입니다.

    - `incremental`: 이 설정은 어떤 데이터도 삭제하지 않는 작은 유지 관리 활동을 수행하는 데 최적화되어 있습니다. `gc` 작업은 예약하지 않지만, `prefetch`와 `commit-graph` 작업을 매시간, `loose-objects`와 `incremental-repack` 작업을 매일, `pack-refs` 작업을 매주 실행합니다. 수동 저장소 유지 관리에는 `gc` 작업을 사용합니다.

maintenance.&lt;task&gt;.enabled

:   이 불리언 구성 옵션은 `git maintenance run`에 `--task` 옵션이 지정되지 않았을 때 이름이 `<task>`인 유지 관리 작업을 실행할지 제어합니다. `--task` 옵션이 있으면 이 구성 값들은 무시됩니다. 기본적으로 `maintenance.gc.enabled`만 true입니다.

maintenance.&lt;task&gt;.schedule

:   이 구성 옵션은 `git maintenance run --schedule=<frequency>` 명령 중에 주어진 `<task>`를 실행할지 제어합니다. 값은 "hourly", "daily", "weekly" 중 하나여야 합니다.

maintenance.commit-graph.auto

:   이 정수 구성 옵션은 `git maintenance run --auto`의 일부로 `commit-graph` 작업을 얼마나 자주 실행할지 제어합니다. 0이면 `--auto` 옵션으로 `commit-graph` 작업이 실행되지 않습니다. 음수 값은 작업이 매번 실행되도록 강제합니다. 그 외에 양수 값은 commit-graph 파일에 없는 도달 가능한 커밋의 수가 `maintenance.commit-graph.auto` 값 이상일 때 명령이 실행되어야 함을 의미합니다. 기본값은 100입니다.

maintenance.loose-objects.auto

:   이 정수 구성 옵션은 `git maintenance run --auto`의 일부로 `loose-objects` 작업을 얼마나 자주 실행할지 제어합니다. 0이면 `--auto` 옵션으로 `loose-objects` 작업이 실행되지 않습니다. 음수 값은 작업이 매번 실행되도록 강제합니다. 그 외에 양수 값은 느슨한 객체(loose object)의 수가 `maintenance.loose-objects.auto` 값 이상일 때 명령이 실행되어야 함을 의미합니다. 기본값은 100입니다.

maintenance.loose-objects.batchSize

:   이 정수 구성 옵션은 `loose-objects` 작업 중에 하나의 팩 파일에 쓰는 느슨한 객체의 최대 수를 제어합니다. 기본값은 5만입니다. 제한이 없음을 나타내려면 값 `0`을 사용합니다.

maintenance.incremental-repack.auto

:   이 정수 구성 옵션은 `git maintenance run --auto`의 일부로 `incremental-repack` 작업을 얼마나 자주 실행할지 제어합니다. 0이면 `--auto` 옵션으로 `incremental-repack` 작업이 실행되지 않습니다. 음수 값은 작업이 매번 실행되도록 강제합니다. 그 외에 양수 값은 multi-pack-index에 없는 팩 파일의 수가 `maintenance.incremental-repack.auto` 값 이상일 때 명령이 실행되어야 함을 의미합니다. 기본값은 10입니다.

maintenance.geometric-repack.auto

:   이 정수 구성 옵션은 `git maintenance run --auto`의 일부로 `geometric-repack` 작업을 얼마나 자주 실행할지 제어합니다. 0이면 `--auto` 옵션으로 `geometric-repack` 작업이 실행되지 않습니다. 음수 값은 작업이 매번 실행되도록 강제합니다. 그 외에 양수 값은 등비수열을 유지하기 위해 병합해야 하는 팩 파일이 있거나, 새 팩 파일에 쓰일 느슨한 객체가 최소 이 수만큼 있을 때 명령이 실행되어야 함을 의미합니다. 기본값은 6700입니다.

maintenance.geometric-repack.splitFactor

:   이 정수 구성 옵션은 등비수열에 사용되는 계수를 제어합니다. 자세한 내용은 [git-repack(1)](git-repack.md)의 `--geometric=` 옵션을 참고하세요. 기본값은 `2`입니다.

maintenance.reflog-expire.auto

:   이 정수 구성 옵션은 `git maintenance run --auto`의 일부로 `reflog-expire` 작업을 얼마나 자주 실행할지 제어합니다. 0이면 `--auto` 옵션으로 `reflog-expire` 작업이 실행되지 않습니다. 음수 값은 작업이 매번 실행되도록 강제합니다. 그 외에 양수 값은 "HEAD" reflog에서 만료된 reflog 항목의 수가 `maintenance.loose-objects.auto` 값 이상일 때 명령이 실행되어야 함을 의미합니다. 기본값은 100입니다.

maintenance.rerere-gc.auto

:   이 정수 구성 옵션은 `git maintenance run --auto`의 일부로 `rerere-gc` 작업을 얼마나 자주 실행할지 제어합니다. 0이면 `--auto` 옵션으로 `rerere-gc` 작업이 실행되지 않습니다. 음수 값은 작업이 매번 실행되도록 강제합니다. 그 외에 양수 값은 정리될 오래된 항목의 추정 수가 구성된 값보다 크거나 같을 때 명령이 실행되어야 함을 의미합니다. 기본값은 512입니다.

maintenance.worktree-prune.auto

:   이 정수 구성 옵션은 `git maintenance run --auto`의 일부로 `worktree-prune` 작업을 얼마나 자주 실행할지 제어합니다. 0이면 `--auto` 옵션으로 `worktree-prune` 작업이 실행되지 않습니다. 음수 값은 작업이 매번 실행되도록 강제합니다. 그 외에 양수 값은 정리할 수 있는 워크트리의 수가 이 값을 초과할 때 명령이 실행되어야 함을 의미합니다. 기본값은 1입니다.

man.viewer

:   *man* 형식으로 도움말을 표시하는 데 사용할 수 있는 프로그램을 지정합니다. [git-help(1)](git-help.md)을 참고하세요.

man.&lt;tool&gt;.cmd

:   지정한 man 뷰어를 호출할 명령을 지정합니다. 지정한 명령은 man 페이지를 인수로 전달받아 셸에서 평가됩니다. ([git-help(1)](git-help.md)을 참고하세요.)

man.&lt;tool&gt;.path

:   *man* 형식으로 도움말을 표시하는 데 사용할 수 있는 주어진 도구의 경로를 재정의합니다. [git-help(1)](git-help.md)을 참고하세요.

`merge.conflictStyle`

:   병합할 때 충돌이 있는 헝크를 작업 트리 파일에 쓰는 스타일을 지정합니다. 기본값은 "merge"이며, &lt;&lt;&lt;&lt;&lt;&lt;&lt; 충돌 마커, 한쪽의 변경 사항, `=======` 마커, 다른 쪽의 변경 사항, 그리고 &gt;&gt;&gt;&gt;&gt;&gt;&gt; 마커를 표시합니다. 대체 스타일인 "diff3"는 `=======` 마커 앞에 ||||||| 마커와 원래 텍스트를 추가합니다. "merge" 스타일은 diff3보다 충돌 영역이 작아지는 경향이 있습니다. 원래 텍스트가 제외되기 때문이기도 하고, 양쪽에서 일부 줄이 일치하면 그 줄들을 충돌 영역에서 그냥 빼내기 때문이기도 합니다. 또 다른 대체 스타일인 "zdiff3"는 diff3와 비슷하지만, 양쪽에서 일치하는 줄이 충돌 영역의 시작이나 끝 근처에 있으면 그 줄들을 충돌 영역에서 제거합니다.

`merge.defaultToUpstream`

:   커밋 인수 없이 merge를 호출하면, 현재 브랜치에 구성된 업스트림 브랜치를 원격 추적 브랜치에 저장된 마지막 관측값을 사용하여 병합합니다. `branch.<current-branch>.remote`로 지정된 원격 저장소의 브랜치 이름을 나타내는 `branch.`&lt;current `branch`&gt;`.merge`의 값을 참조한 다음, `remote.<remote>.fetch`를 통해 해당하는 원격 추적 브랜치로 매핑하고, 이 추적 브랜치들의 끝을 병합합니다. 기본값은 true입니다.

`merge.ff`

:   기본적으로 Git은 현재 커밋의 자손인 커밋을 병합할 때 추가 병합 커밋을 만들지 않습니다. 대신 현재 브랜치의 끝이 fast-forward됩니다. `false`로 설정하면 이 변수는 그런 경우에도 추가 병합 커밋을 만들도록 Git에 지시합니다(명령줄에서 `--no-ff` 옵션을 주는 것과 동등). `only`로 설정하면 그러한 fast-forward 병합만 허용됩니다(명령줄에서 `--ff-only` 옵션을 주는 것과 동등).

`merge.verifySignatures`

:   true이면 명령줄 옵션 `--verify-signatures`와 동등합니다. 자세한 내용은 [git-merge(1)](git-merge.md)를 참고하세요.

`merge.branchdesc`

:   브랜치 이름에 더해, 그 브랜치와 연결된 브랜치 설명 텍스트로 로그 메시지를 채웁니다. 기본값은 false입니다.

`merge.log`

:   브랜치 이름에 더해, 병합되는 실제 커밋의 한 줄 설명을 최대 지정한 수만큼 로그 메시지에 채웁니다. 기본값은 false이고, true는 20의 동의어입니다.

`merge.suppressDest`

:   통합 브랜치의 이름과 일치하는 glob을 이 다중 값 구성 변수에 추가하면, 이 통합 브랜치로의 병합에 대해 계산되는 기본 병합 메시지의 제목에서 "into `<branch-name>`"이 생략됩니다.

    빈 값을 가진 요소를 사용하면 이전 구성 항목에서 누적된 glob 목록을 지울 수 있습니다. `merge.suppressDest` 변수가 정의되어 있지 않으면 하위 호환성을 위해 기본값 `master`가 사용됩니다.

`merge.renameLimit`

:   병합 중 이름 변경 감지의 전수 비교 단계에서 고려할 파일 수입니다. 지정하지 않으면 기본값은 `diff.renameLimit`의 값입니다. `merge.renameLimit`과 `diff.renameLimit`이 모두 지정되지 않으면 현재 기본값은 7000입니다. 이름 변경 감지가 꺼져 있으면 이 설정은 효과가 없습니다.

`merge.renames`

:   Git이 이름 변경을 감지할지 여부입니다. `false`로 설정하면 이름 변경 감지가 비활성화됩니다. `true`로 설정하면 기본적인 이름 변경 감지가 활성화됩니다. 기본값은 diff.renames의 값입니다.

`merge.directoryRenames`

:   Git이 디렉터리 이름 변경을 감지할지 여부입니다. 히스토리의 한쪽에서 디렉터리에 새 파일이 추가되고 다른 쪽에서 그 디렉터리의 이름이 변경되었을 때, 병합 시 그 새 파일에 어떤 일이 일어나는지에 영향을 줍니다. 가능한 값은 다음과 같습니다.

    `false`

    :   디렉터리 이름 변경 감지를 비활성화합니다. 즉, 그러한 새 파일은 이전 디렉터리에 남습니다.

    `true`

    :   디렉터리 이름 변경 감지를 활성화합니다. 즉, 그러한 새 파일은 새 디렉터리로 이동됩니다.

    `conflict`

    :   그러한 경로에 대해 충돌을 보고합니다.

    `merge.renames`가 `false`이면 `merge.directoryRenames`는 무시되고 `false`로 취급됩니다. 기본값은 `conflict`입니다.

`merge.renormalize`

:   저장소 안 파일의 정규 표현이 시간이 지나면서 바뀌었음을 Git에 알립니다(예: 이전 커밋은 텍스트 파일을 *CRLF* 줄 끝으로 기록했지만 최근 커밋은 *LF* 줄 끝을 사용). 그러한 저장소에서 3방향 내용 병합이 필요한 각 파일에 대해 Git은 불필요한 충돌을 줄이기 위해 병합을 수행하기 전에 커밋에 기록된 데이터를 정규 형식으로 변환할 수 있습니다. 자세한 내용은 [gitattributes(5)](gitattributes.md)의 "Merging branches with differing checkin/checkout attributes" 섹션을 참고하세요.

`merge.stat`

:   병합이 끝날 때 `ORIG_HEAD`와 병합 결과 사이에 무엇을 출력할지, 또는 출력하지 않을지 지정합니다. 가능한 값은 다음과 같습니다.

    `false`

    :   아무것도 표시하지 않습니다.

    `true`

    :   `git diff --diffstat --summary ORIG_HEAD`를 표시합니다.

    `compact`

    :   `git diff --compact-summary ORIG_HEAD`를 표시합니다.

    다만 인식할 수 없는 값(예: 향후 Git 버전에서 추가된 값)은 오류를 일으키지 않고 `true`로 간주됩니다. 기본값은 `true`입니다.

`merge.autoStash`

:   `true`로 설정하면 작업이 시작되기 전에 임시 스태시 항목을 자동으로 만들고 작업이 끝난 후 적용합니다. 즉, 변경 사항이 있는(dirty) 워크트리에서 병합을 실행할 수 있습니다. 하지만 주의해서 사용하세요. 성공적인 병합 후 마지막 스태시 적용에서 간단치 않은 충돌이 발생할 수 있습니다. 이 옵션은 [git-merge(1)](git-merge.md)의 `--no-autostash`와 `--autostash` 옵션으로 재정의할 수 있습니다. 기본값은 `false`입니다.

`merge.tool`

:   [git-mergetool(1)](git-mergetool.md)이 사용할 병합 도구를 제어합니다. 아래 목록은 유효한 내장 값을 보여 줍니다. 그 밖의 값은 사용자 지정 병합 도구로 취급되며, 해당하는 `mergetool.<tool>.cmd` 변수가 정의되어 있어야 합니다.

`merge.guitool`

:   `-g`/`--gui` 플래그가 지정되었을 때 [git-mergetool(1)](git-mergetool.md)이 사용할 병합 도구를 제어합니다. 아래 목록은 유효한 내장 값을 보여 줍니다. 그 밖의 값은 사용자 지정 병합 도구로 취급되며, 해당하는 `mergetool.<guitool>.cmd` 변수가 정의되어 있어야 합니다.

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

    :   gVim(그래픽 세션 필요)을 사용자 지정 레이아웃으로 사용합니다(`git help mergetool`의 `BACKEND SPECIFIC HINTS` 섹션 참고).

    `gvimdiff1`

    :   gVim(그래픽 세션 필요)을 2개 창 레이아웃(LOCAL과 REMOTE)으로 사용합니다.

    `gvimdiff2`

    :   gVim(그래픽 세션 필요)을 3개 창 레이아웃(LOCAL, MERGED, REMOTE)으로 사용합니다.

    `gvimdiff3`

    :   MERGED 파일만 표시하는 방식으로 gVim(그래픽 세션 필요)을 사용합니다.

    `kdiff3`

    :   KDiff3을 사용합니다(그래픽 세션 필요).

    `meld`

    :   Meld(그래픽 세션 필요)를 선택적 `auto merge`와 함께 사용합니다(`git help mergetool`의 `CONFIGURATION` 섹션 참고).

    `nvimdiff`

    :   Neovim을 사용자 지정 레이아웃으로 사용합니다(`git help mergetool`의 `BACKEND SPECIFIC HINTS` 섹션 참고).

    `nvimdiff1`

    :   Neovim을 2개 창 레이아웃(LOCAL과 REMOTE)으로 사용합니다.

    `nvimdiff2`

    :   Neovim을 3개 창 레이아웃(LOCAL, MERGED, REMOTE)으로 사용합니다.

    `nvimdiff3`

    :   MERGED 파일만 표시하는 방식으로 Neovim을 사용합니다.

    `opendiff`

    :   FileMerge를 사용합니다(그래픽 세션 필요).

    `p4merge`

    :   HelixCore P4Merge를 사용합니다(그래픽 세션 필요).

    `smerge`

    :   Sublime Merge를 사용합니다(그래픽 세션 필요).

    `tkdiff`

    :   TkDiff를 사용합니다(그래픽 세션 필요).

    `tortoisemerge`

    :   TortoiseMerge(그래픽 세션 필요)를 사용합니다.

    `vimdiff`

    :   Vim을 사용자 지정 레이아웃으로 사용합니다(`git help mergetool`의 `BACKEND SPECIFIC HINTS` 섹션 참고).

    `vimdiff1`

    :   Vim을 2개 창 레이아웃(LOCAL과 REMOTE)으로 사용합니다.

    `vimdiff2`

    :   Vim을 3개 창 레이아웃(LOCAL, MERGED, REMOTE)으로 사용합니다.

    `vimdiff3`

    :   MERGED 파일만 표시하는 방식으로 Vim을 사용합니다.

    `vscode`

    :   Visual Studio Code를 사용합니다(그래픽 세션 필요).

    `winmerge`

    :   WinMerge를 사용합니다(그래픽 세션 필요).

    `xxdiff`

    :   xxdiff를 사용합니다(그래픽 세션 필요).

`merge.verbosity`

:   recursive 병합 전략이 표시하는 출력의 양을 제어합니다. 수준 0은 충돌이 감지된 경우의 최종 오류 메시지 외에는 아무것도 출력하지 않습니다. 수준 1은 충돌만 출력하고, 2는 충돌과 파일 변경을 출력합니다. 수준 5 이상은 디버깅 정보를 출력합니다. 기본값은 수준 2입니다. `GIT_MERGE_VERBOSITY` 환경 변수로 재정의할 수 있습니다.

`merge.<driver>.name`

:   사용자 지정 저수준 병합 드라이버의 사람이 읽을 수 있는 이름을 정의합니다. 자세한 내용은 [gitattributes(5)](gitattributes.md)를 참고하세요.

`merge.<driver>.driver`

:   사용자 지정 저수준 병합 드라이버를 구현하는 명령을 정의합니다. 자세한 내용은 [gitattributes(5)](gitattributes.md)를 참고하세요.

`merge.<driver>.recursive`

:   공통 조상들 사이의 내부 병합을 수행할 때 사용할 저수준 병합 드라이버의 이름을 지정합니다. 자세한 내용은 [gitattributes(5)](gitattributes.md)를 참고하세요.

`mergetool.<tool>.path`

:   주어진 도구의 경로를 재정의합니다. 도구가 `$PATH`에 없을 때 유용합니다.

`mergetool.<tool>.cmd`

:   지정한 병합 도구를 호출할 명령을 지정합니다. 지정한 명령은 다음 변수를 사용할 수 있는 상태로 셸에서 평가됩니다. `BASE`는 병합할 파일들의 공통 기준(base)이 들어 있는 임시 파일의 이름입니다(있는 경우). `LOCAL`은 현재 브랜치에 있는 파일의 내용이 들어 있는 임시 파일의 이름입니다. `REMOTE`는 병합되는 브랜치에 있는 파일의 내용이 들어 있는 임시 파일의 이름입니다. `MERGED`에는 병합 도구가 성공적인 병합의 결과를 써야 하는 파일의 이름이 들어 있습니다.

`mergetool.<tool>.hideResolved`

:   사용자가 특정 도구에 대해 전역 `mergetool.hideResolved` 값을 재정의할 수 있게 합니다. 전체 설명은 `mergetool.hideResolved`를 참고하세요.

`mergetool.<tool>.trustExitCode`

:   사용자 지정 병합 명령의 경우, 병합 명령의 종료 코드로 병합의 성공 여부를 판단할 수 있는지 지정합니다. true로 설정되어 있지 않으면 병합 대상 파일의 타임스탬프를 확인하여, 파일이 업데이트되었으면 병합이 성공한 것으로 가정합니다. 그렇지 않으면 사용자에게 병합의 성공 여부를 알려 달라고 요청합니다.

`mergetool.meld.hasOutput`

:   이전 버전의 `meld`는 `--output` 옵션을 지원하지 않습니다. Git은 `meld --help`의 출력을 검사하여 `meld`가 `--output`을 지원하는지 감지하려고 시도합니다. `mergetool.meld.hasOutput`을 구성하면 Git은 이 검사를 건너뛰고 구성된 값을 대신 사용합니다. `mergetool.meld.hasOutput`을 `true`로 설정하면 Git이 무조건 `--output` 옵션을 사용하고, `false`는 `--output`을 사용하지 않습니다.

`mergetool.meld.useAutoMerge`

:   `--auto-merge`가 주어지면 meld는 충돌하지 않는 모든 부분을 자동으로 병합하고, 충돌하는 부분을 강조 표시한 뒤 사용자의 결정을 기다립니다. `mergetool.meld.useAutoMerge`를 `true`로 설정하면 Git이 `meld`에 무조건 `--auto-merge` 옵션을 사용합니다. 이 값을 `auto`로 설정하면 git이 `--auto-merge`가 지원되는지 감지하여 사용 가능할 때만 `--auto-merge`를 사용합니다. `false` 값은 `--auto-merge`를 전혀 사용하지 않으며, 이것이 기본값입니다.

`mergetool.<variant>.layout`

:   vimdiff의 `<variant>`(`vimdiff`, `nvimdiff`, `gvimdiff` 중 하나)에 대한 분할 창 레이아웃을 구성합니다. `git mergetool`을 `--tool=<variant>`와 함께 실행하면(또는 `merge.tool`이 `<variant>`로 구성되어 있을 때 `--tool` 없이 실행하면) Git은 `mergetool.<variant>.layout`을 참조하여 도구의 레이아웃을 결정합니다. 변형별 구성이 없으면 `vimdiff`의 구성이 대체값으로 사용됩니다. 그것도 없으면 4개의 창이 있는 기본 레이아웃이 사용됩니다. 레이아웃을 구성하려면 [git-mergetool(1)](git-mergetool.md)의 *BACKEND SPECIFIC HINTS* 섹션을 참고하세요.

`mergetool.hideResolved`

:   병합 중에 Git은 가능한 한 많은 충돌을 자동으로 해결하고, 해결할 수 없는 충돌 주위에 충돌 마커를 넣은 `$MERGED` 파일을 씁니다. `$LOCAL`과 `$REMOTE`는 보통 Git의 충돌 해결 이전 파일 버전입니다. 이 플래그를 사용하면 해결되지 않은 충돌만 병합 도구에 제시되도록 `$LOCAL`과 `$REMOTE`를 덮어씁니다. `mergetool.<tool>.hideResolved` 구성 변수를 통해 도구별로 구성할 수 있습니다. 기본값은 `false`입니다.

`mergetool.keepBackup`

:   병합을 수행한 후 충돌 마커가 있는 원본 파일을 `.orig` 확장자의 파일로 저장할 수 있습니다. 이 변수를 `false`로 설정하면 이 파일이 보존되지 않습니다. 기본값은 `true`입니다(즉, 백업 파일을 유지합니다).

`mergetool.keepTemporaries`

:   사용자 지정 병합 도구를 호출할 때 Git은 도구에 전달할 임시 파일들을 사용합니다. 도구가 오류를 반환하고 이 변수가 `true`로 설정되어 있으면 이 임시 파일들이 보존됩니다. 그렇지 않으면 도구가 종료된 후 제거됩니다. 기본값은 `false`입니다.

`mergetool.writeToTemp`

:   기본적으로 Git은 충돌하는 파일의 임시 `BASE`, `LOCAL`, `REMOTE` 버전을 워크트리에 씁니다. `true`로 설정하면 Git은 이 파일들에 임시 디렉터리를 사용하려고 시도합니다. 기본값은 `false`입니다.

`mergetool.prompt`

:   병합 해결 프로그램을 호출할 때마다 먼저 확인을 요청합니다.

`mergetool.guiDefault`

:   `true`로 설정하면 기본적으로 `merge.guitool`을 사용하고(`--gui` 인수를 지정하는 것과 동등), `auto`로 설정하면 `DISPLAY` 환경 변수 값의 존재 여부에 따라 `merge.guitool` 또는 `merge.tool`을 선택합니다. 기본값은 `false`이며, 이 경우 `merge.guitool`을 사용하려면 `--gui` 인수를 명시적으로 제공해야 합니다.

`notes.mergeStrategy`

:   노트 충돌을 해결할 때 기본으로 선택할 병합 전략입니다. `manual`, `ours`, `theirs`, `union`, `cat_sort_uniq` 중 하나여야 합니다. 기본값은 `manual`입니다. 각 전략에 대한 자세한 내용은 [git-notes(1)](git-notes.md)의 "NOTES MERGE STRATEGIES" 섹션을 참고하세요.

    이 설정은 [git-notes(1)](git-notes.md)에 `--strategy` 옵션을 전달하여 재정의할 수 있습니다.

`notes.<name>.mergeStrategy`

:   `refs/notes/<name>`으로 노트 병합을 할 때 선택할 병합 전략입니다. 더 일반적인 `notes.mergeStrategy`를 재정의합니다. 사용 가능한 전략에 대한 자세한 내용은 [git-notes(1)](git-notes.md)의 "NOTES MERGE STRATEGIES" 섹션을 참고하세요.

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

pack.window

:   명령줄에 윈도 크기가 주어지지 않았을 때 [git-pack-objects(1)](git-pack-objects.md)가 사용하는 윈도의 크기입니다. 기본값은 10입니다.

pack.depth

:   명령줄에 최대 깊이가 주어지지 않았을 때 [git-pack-objects(1)](git-pack-objects.md)가 사용하는 최대 델타 깊이입니다. 기본값은 50입니다. 최댓값은 4095입니다.

pack.windowMemory

:   명령줄에 제한이 주어지지 않았을 때 [git-pack-objects(1)](git-pack-objects.md)의 각 스레드가 팩 윈도 메모리로 소비하는 메모리의 최대 크기입니다. 값에 "k", "m", "g" 접미사를 붙일 수 있습니다. 구성하지 않으면(또는 명시적으로 0으로 설정하면) 제한이 없습니다.

pack.compression

:   팩 파일 안 객체의 압축 수준을 나타내는 -1..9의 정수입니다. -1은 zlib 기본값입니다. 0은 압축 없음을 의미하고, 1..9는 다양한 속도/크기 절충이며 9가 가장 느립니다. 설정하지 않으면 기본값은 core.compression입니다. 그것도 설정되지 않으면 기본값은 zlib 기본값인 -1이며, 이는 "속도와 압축 사이의 기본 절충(현재 수준 6과 동등)"입니다.

    압축 수준을 변경해도 기존의 모든 객체가 자동으로 다시 압축되지는 않습니다. [git-repack(1)](git-repack.md)에 -F 옵션을 전달하여 재압축을 강제할 수 있습니다.

pack.allowPackReuse

:   true 또는 "single"이고 도달 가능성 비트맵이 활성화되어 있으면, pack-objects는 비트맵이 있는 팩 파일의 일부를 그대로 보내려고 시도합니다. "multi"이고 멀티 팩 도달 가능성 비트맵을 사용할 수 있으면, pack-objects는 MIDX에 있는 모든 팩의 일부를 보내려고 시도합니다.

    단일 팩 비트맵만 사용할 수 있고 `pack.allowPackReuse`가 "multi"로 설정되어 있으면, 비트맵이 있는 팩 파일의 일부만 재사용합니다. 이는 페치를 처리하는 데 드는 메모리와 CPU 사용량을 줄일 수 있지만, 약간 더 큰 팩을 보내게 될 수도 있습니다. 기본값은 true입니다.

pack.island

:   델타 아일랜드(delta island) 집합을 구성하는 확장 정규 표현식입니다. 자세한 내용은 [git-pack-objects(1)](git-pack-objects.md)의 "DELTA ISLANDS"를 참고하세요.

pack.islandCore

:   자신의 객체가 가장 먼저 패킹되도록 할 아일랜드 이름을 지정합니다. 이는 하나의 팩 앞부분에 일종의 의사 팩(pseudo-pack)을 만들어, 지정한 아일랜드의 객체를 요청하는 사용자에게 제공할 팩으로 그 객체들을 더 빠르게 복사할 수 있도록 합니다. 실제로 이는 지정하는 아일랜드가 저장소에서 가장 자주 클론되는 것에 해당해야 한다는 뜻입니다. [git-pack-objects(1)](git-pack-objects.md)의 "DELTA ISLANDS"도 참고하세요.

pack.deltaCacheSize

:   [git-pack-objects(1)](git-pack-objects.md)에서 델타를 팩에 쓰기 전에 캐시하는 데 사용하는 최대 메모리(바이트)입니다. 이 캐시는 모든 객체에 대한 최적의 일치를 찾은 후 최종 델타 결과를 다시 계산할 필요가 없게 하여 객체 쓰기 단계를 빠르게 하는 데 사용됩니다. 하지만 메모리가 빠듯한 시스템에서 대형 저장소를 리패킹하면, 특히 이 캐시가 시스템을 스와핑 상태로 몰아넣는 경우 나쁜 영향을 받을 수 있습니다. 값 0은 제한이 없음을 의미합니다. 가장 작은 크기인 1바이트를 사용하면 이 캐시를 사실상 비활성화할 수 있습니다. 기본값은 256 MiB입니다.

pack.deltaCacheLimit

:   [git-pack-objects(1)](git-pack-objects.md)에서 캐시되는 델타의 최대 크기입니다. 이 캐시는 모든 객체에 대한 최적의 일치를 찾은 후 최종 델타 결과를 다시 계산할 필요가 없게 하여 객체 쓰기 단계를 빠르게 하는 데 사용됩니다. 기본값은 1000입니다. 최댓값은 65535입니다.

pack.threads

:   최적의 델타 일치를 검색할 때 생성할 스레드 수를 지정합니다. 이를 위해서는 [git-pack-objects(1)](git-pack-objects.md)가 pthreads와 함께 컴파일되어야 하며, 그렇지 않으면 이 옵션은 경고와 함께 무시됩니다. 멀티프로세서 시스템에서 패킹 시간을 줄이기 위한 것입니다. 하지만 델타 검색 윈도에 필요한 메모리 양은 스레드 수만큼 곱해집니다. 0을 지정하면 Git이 CPU 수를 자동으로 감지하여 그에 맞게 스레드 수를 설정합니다.

pack.indexVersion

:   기본 팩 인덱스 버전을 지정합니다. 유효한 값은 1.5.2 이전 버전의 Git이 사용하던 레거시 팩 인덱스를 나타내는 1과, 4 GB보다 큰 팩을 지원하고 손상된 팩의 리패킹을 제대로 방지하는 새 팩 인덱스를 나타내는 2입니다. 버전 2가 기본값입니다. 해당 팩이 2 GB보다 크면 항상 버전 2가 강제되고 이 구성 옵션은 무시됩니다.

    버전 2 `*.idx` 파일을 이해하지 못하는 오래된 Git을 사용하는 경우, 상대편에서 `*.pack` 파일과 해당 `*.idx` 파일을 모두 복사하는 비네이티브 프로토콜(예: "http")로 클론하거나 페치하면 오래된 버전의 Git으로 접근할 수 없는 저장소가 생길 수 있습니다. 하지만 `*.pack` 파일이 2 GB보다 작으면 \*.pack 파일에 [git-index-pack(1)](git-index-pack.md)을 사용하여 `*.idx` 파일을 다시 생성할 수 있습니다.

pack.packSizeLimit

:   팩의 최대 크기입니다. 이 설정은 리패킹할 때 파일로 패킹하는 경우에만 영향을 줍니다. 즉, git:// 프로토콜은 영향을 받지 않습니다. [git-repack(1)](git-repack.md)의 `--max-pack-size` 옵션으로 재정의할 수 있습니다. 이 제한에 도달하면 여러 개의 팩 파일이 만들어집니다.

    이 옵션이 유용한 경우는 드물며, 디스크의 전체 크기가 더 커지고(Git은 팩 사이의 델타를 저장하지 않으므로) 런타임 성능이 나빠질 수 있습니다(여러 팩에서의 객체 조회는 단일 팩보다 느리고, 도달 가능성 비트맵 같은 최적화는 여러 팩을 다룰 수 없음).

    (예를 들어 파일 시스템이 큰 파일을 지원하지 않아) 더 작은 팩 파일을 사용하여 Git을 실제로 실행해야 한다면 이 옵션이 도움이 될 수 있습니다. 하지만 제한된 크기를 지원하는 매체(예: 전체 저장소를 저장할 수 없는 이동식 매체)로 팩 파일을 전송하는 것이 목적이라면, 하나의 큰 팩 파일을 만든 뒤 일반적인 멀티 볼륨 아카이브 도구(예: Unix `split`)로 분할하는 편이 나을 가능성이 높습니다.

    허용되는 최소 크기는 1 MiB로 제한됩니다. 기본값은 무제한입니다. 일반적인 단위 접미사 *k*, *m*, *g*가 지원됩니다.

pack.useBitmaps

:   true이면 git은 stdout으로 패킹할 때(예: 페치의 서버 측에서) 팩 비트맵을 (사용 가능한 경우) 사용합니다. 기본값은 true입니다. 팩 비트맵을 디버깅하는 경우가 아니라면 일반적으로 이 기능을 끌 필요가 없습니다.

pack.useBitmapBoundaryTraversal

:   true이면 Git은 비트맵을 사용한 도달 가능성 쿼리를 계산하는 데 실험적 알고리즘을 사용합니다. 부정된(negated) 모든 끝에 대한 완전한 비트맵을 만든 다음 이들을 OR로 합치는 대신, 기존 비트맵이 있는 부정된 끝을 가산적인 것으로 간주하고(즉, 비트맵이 있으면 결과에 OR로 합치고 없으면 무시), 대신 경계에서 비트맵을 만듭니다.

    이 알고리즘을 사용하면 특정 UNINTERESTING 커밋에 속하는 트리를 열지 않은 결과로 Git이 너무 많은 객체를 포함할 수 있습니다. 이러한 부정확성은 비트맵을 사용하지 않는 탐색 알고리즘과 같은 수준입니다.

    많은 경우, 특히 쿼리의 부정된 쪽의 비트맵 적용 범위가 좋지 않을 때 정확한 알고리즘보다 속도가 빨라질 수 있습니다.

pack.useSparse

:   true이면 git은 *--revs* 옵션이 있을 때 *git pack-objects*에서 기본적으로 *--sparse* 옵션을 사용합니다. 이 알고리즘은 새 객체를 도입하는 경로에 나타나는 트리만 순회합니다. 작은 변경을 보내기 위한 팩을 계산할 때 상당한 성능 이점이 있을 수 있습니다. 하지만 포함된 커밋에 특정 유형의 직접적인 이름 변경이 들어 있으면 팩 파일에 추가 객체가 더해질 수 있습니다. 기본값은 `true`입니다.

pack.usePathWalk

:   `git pack-objects` 프로세스에서 `--path-walk` 옵션을 기본으로 활성화합니다. 전체 내용은 [git-pack-objects(1)](git-pack-objects.md)를 참고하세요.

pack.preferBitmapTips

:   참조 계층(예: "refs/heads/")을 지정합니다. 둘 이상의 계층을 지정하기 위해 여러 번 줄 수 있습니다. 비트맵을 받을 커밋을 선택할 때, 구성된 계층 중 하나에 포함된 참조의 끝에 있는 커밋을 우선합니다.

    이 구성을 `refs/foo/`로 설정한다고 해서 `refs/foo/bar`와 `refs/foo/baz`의 끝에 있는 커밋이 반드시 선택되는 것은 아닙니다. 비트맵을 위한 커밋은 가변 길이의 일련의 윈도 안에서 선택되기 때문입니다.

    이 구성의 어떤 값에 대한 접미사인 참조의 끝에 있는 커밋이 윈도에서 발견되면, 그 커밋은 즉시 해당 윈도의 다른 모든 커밋보다 우선됩니다.

pack.writeBitmaps (사용 중단)

:   `repack.writeBitmaps`의 사용 중단된 동의어입니다.

pack.writeBitmapHashCache

:   true이면 git은 비트맵 인덱스(쓰는 경우)에 "hash cache" 섹션을 포함합니다. 이 캐시는 git의 델타 휴리스틱에 입력으로 사용될 수 있어, 비트맵이 있는 객체와 없는 객체 사이에 더 나은 델타를 만들 수 있습니다(예: 비트맵이 있는 이전 팩과 마지막 gc 이후 푸시된 객체 사이의 페치를 처리할 때). 단점은 객체당 4바이트의 디스크 공간을 소비한다는 것입니다. 기본값은 true입니다.

    멀티 팩 도달 가능성 비트맵을 쓸 때는 새 이름 해시(namehash)를 계산하지 않습니다. 대신 기존 비트맵에 저장된 이름 해시를 새 비트맵을 쓸 때 적절한 위치로 재배열합니다.

pack.writeBitmapLookupTable

:   true이면 Git은 비트맵 인덱스(쓰는 경우)에 "lookup table" 섹션을 포함합니다. 이 테이블은 개별 비트맵의 로드를 가능한 한 늦게까지 미루는 데 사용됩니다. 비교적 큰 비트맵 인덱스가 있는 저장소에서 유리할 수 있습니다. 기본값은 false입니다.

pack.readReverseIndex

:   true이면 git은 사용 가능한 .rev 파일([gitformat-pack(5)](gitformat-pack.md) 참고)을 읽습니다. false이면 역방향 인덱스를 처음부터 생성하여 메모리에 저장합니다. 기본값은 true입니다.

pack.writeReverseIndex

:   true이면 git은 [git-fast-import(1)](git-fast-import.md)와 대량 체크인 메커니즘을 제외한 모든 곳에서 새로 쓰는 각 팩 파일에 대해 해당하는 .rev 파일([gitformat-pack(5)](gitformat-pack.md) 참고)을 씁니다. 기본값은 true입니다.

pager.&lt;cmd&gt;

:   값이 불리언이면 tty에 쓸 때 특정 Git 하위 명령 출력의 페이지 나누기를 켜거나 끕니다. 그렇지 않으면 `pager.<cmd>`의 값으로 지정된 페이저를 사용하여 해당 하위 명령의 페이지 나누기를 켭니다. 명령줄에 `--paginate` 또는 `--no-pager`가 지정되면 이 옵션보다 우선합니다. 모든 명령의 페이지 나누기를 비활성화하려면 `core.pager` 또는 `GIT_PAGER`를 `cat`으로 설정합니다.

pretty.&lt;name&gt;

:   [git-log(1)](git-log.md)에 명시된 --pretty= 형식 문자열의 별칭입니다. 여기에 정의된 모든 별칭은 내장 pretty 형식과 똑같이 사용할 수 있습니다. 예를 들어 `git config pretty.changelog` "format:\* `%H %s`"를 실행하면 `git log --pretty=changelog` 호출이 `git log` "--pretty=format:\* `%H %s`"를 실행하는 것과 동등해집니다. 내장 형식과 이름이 같은 별칭은 조용히 무시됩니다.

promisor.quiet

:   "true"로 설정하면 부분 클론을 위해 추가 객체를 페치할 때 `--quiet`를 가정합니다.

promisor.advertise

:   "true"로 설정하면 서버는 프로미서 원격 저장소를 사용하는 경우 "promisor-remote" 기능([gitprotocol-v2(5)](gitprotocol-v2.md) 참고)을 사용하여 자신이 사용하는 프로미서 원격 저장소를 알립니다. 기본값은 "false"이며, 이는 "promisor-remote" 기능을 알리지 않음을 의미합니다.

promisor.sendFields

:   원격 저장소와 관련된 추가 필드 이름을 쉼표나 공백으로 구분한 목록입니다. 서버는 "promisor-remote" 기능([gitprotocol-v2(5)](gitprotocol-v2.md) 참고)을 사용하여 프로미서 원격 저장소를 알릴 때 이 필드 이름과 자신의 구성에 있는 관련 필드 값을 보냅니다. 현재 "partialCloneFilter"와 "token" 필드 이름만 지원됩니다.

`partialCloneFilter`

:   원격 저장소에 사용되는 부분 클론 필터를 담습니다.

`token`

:   원격 저장소의 인증 토큰을 담습니다.

    필드 이름이 이 목록에 있고 해당하는 "remote.foo.&lt;field-name&gt;" 구성 변수가 서버에서 비어 있지 않은 값으로 설정되어 있으면, 프로미서 원격 저장소 "foo"를 알릴 때 그 필드 이름과 값이 전송됩니다.

    이 목록은 "promisor.advertise" 구성 변수가 "true"로 설정되어 있지 않으면 효과가 없으며, "name"과 "url" 필드는 이 설정과 관계없이 항상 알려집니다.

promisor.acceptFromServer

:   서버가 ("promisor-remote" 프로토콜 기능을 사용하여) 알린 프로미서 원격 저장소 중 클라이언트가 수락할 것을 제어합니다. 프로미서 원격 저장소를 수락함으로써 클라이언트는 서버가 "fetch"와 "clone" 요청에 대한 응답에서 이 프로미서 원격 저장소에서 지연 페치할 수 있는 객체를 생략할 수 있음에 동의합니다.

    이 옵션은 클라이언트의 구성에 새 원격 저장소가 자동으로 만들어지게 하지 않습니다. 어떤 식으로든 이미 구성된 원격 저장소를 현재 작업에서 신뢰하거나, 그 필드를 업데이트하는 것(`promisor.storeFields`가 설정되어 있고 원격 저장소가 이미 로컬에 있는 경우)만 허용합니다. Git이 서버의 알림을 바탕으로 새 원격 저장소를 자동으로 만들고 영구 저장하도록 허용하려면 `promisor.acceptFromServerUrl`을 사용하세요.

    사용 가능한 옵션은 다음과 같습니다.

    - `none`(기본값): 서버가 알린 프로미서 원격 저장소를 하나도 수락하지 않습니다.
    - `knownUrl`: 클라이언트에 이미 구성되어 있고 이름과 URL이 모두 서버가 알린 것과 같은 프로미서 원격 저장소를 수락합니다. `all`이나 `knownName`보다 안전하므로, 가능하면 그 옵션들 대신 사용해야 합니다.
    - `knownName`: 클라이언트에 이미 구성되어 있고 이름이 서버가 알린 것과 같은 프로미서 원격 저장소를 수락합니다. 그다지 안전하지는 않지만, 서버와 클라이언트가 이름과 URL을 바꾸지 않는다고 신뢰할 수 있는 기업 환경에서 사용할 수 있습니다.
    - `all`: 서버가 알릴 수 있는 모든 프로미서 원격 저장소를 수락합니다. 가장 안전하지 않은 옵션이며 완전히 신뢰할 수 있는 환경에서만 사용해야 합니다.

        이름과 URL 비교는 대소문자를 구분합니다. 프로토콜에 대한 자세한 내용은 [gitprotocol-v2(5)](gitprotocol-v2.md)를 참고하세요.

promisor.acceptFromServerUrl

:   서버가 알린 URL 중 클라이언트가 그에 따라 동작해도 되는 것을 지정하는 glob 패턴입니다. URL이 일치하면 클라이언트는 알려진 원격 저장소를 프로미서 원격 저장소로 수락하고, 그에 대한 새 원격 저장소 구성을 자동으로 만들 수 있으며, `promisor.acceptFromServer`가 `none`(기본값)으로 설정되어 있더라도 서버의 필드 업데이트(예: 인증 토큰)를 자동으로 수락할 수 있습니다.

    이 옵션은 구성 파일에 여러 번 나올 수 있습니다. 알려진 URL은 Git이 읽는 *어떤* 구성 파일에서든 이 옵션으로 지정된 *어떤* glob 패턴과든 일치하면 수락됩니다.

    `promisor.acceptFromServer`와 `promisor.acceptFromServerUrl`이 모두 설정되어 있으면 `promisor.acceptFromServerUrl`을 먼저 참조하며 이것이 우선합니다. 일치하는 패턴이 수락으로 이어지면(알 수 없는 원격 저장소를 자동 구성하거나, URL이 로컬 구성 및 허용 목록과 모두 일치하는 알려진 원격 저장소의 필드 업데이트를 수락하여) `promisor.acceptFromServer` 설정과 관계없이 알려진 원격 저장소가 수락됩니다. `promisor.acceptFromServerUrl`의 어떤 패턴도 수락을 유발하지 않으면 결정은 `promisor.acceptFromServer`에 맡겨집니다.

    하지만 알려진 URL이 `promisor.acceptFromServerUrl`의 패턴과 일치하더라도, 클라이언트에 이미 존재하는 원격 저장소의 이름이 알려진 이름과 일치하지만 구성된 URL이 알려진 URL과 다르면 `promisor.acceptFromServerUrl`을 통해 수락되지 *않습니다*. 이는 서버가 클라이언트 측의 기존 원격 저장소를 조용히 다른 URL로 바꾸는 것을 방지합니다. (그러한 원격 저장소는 더 느슨한 자체 의미론을 가진 `promisor.acceptFromServer=all` 또는 `=knownName`을 통해서는 여전히 수락될 수 있습니다. 해당 옵션의 문서를 참고하세요.)

    이 패턴들은 *매우* 주의해서 사용하세요. `*`는 URL의 *호스트*와 *경로* 부분 안에서 임의의 문자 시퀀스와 일치합니다(하지만 부분의 경계를 넘을 수는 없음). 지나치게 넓은 패턴은 심각한 보안 위험입니다. URL이 일치하면 서버가 추가 확인 없이 새 원격 저장소를 자동 구성하고 알려진 원격 저장소의 필드(예: 인증 토큰)를 업데이트할 수 있기 때문입니다. 보안 위험을 최소화하려면 다음 지침을 따르세요.

    1. `https://`나 `ssh://` 같은 안전한 프로토콜 스킴으로 시작하세요.
    2. *모든* 콘텐츠를 제어하고 신뢰하는 도메인 이름이나 경로만 허용하세요. `github.com`이나 `gitlab.com` 같은 공유 호스팅 플랫폼에는 특히 주의하세요. `https://gitlab.com/*` 같은 넓은 패턴은 플랫폼 전체의 모든 저장소를 신뢰하므로 위험합니다. 그러한 패턴은 항상 특정 조직이나 네임스페이스로 제한하세요(예: `https://gitlab.com/your-org/*`).
    3. 도메인 이름의 끝에 glob을 절대 사용하지 마세요. 예를 들어 `https://cdn.your-org.com/*`는 안전할 수 있지만 `https://cdn.your-org.com*/*`는 심각한 보안 위험입니다. 후자는 `https://cdn.your-org.com.hacker.net/repo`와 일치하기 때문입니다.
    4. 도메인 이름의 시작 부분에 glob을 사용할 때 주의하세요. 코드는 호스트의 `*`가 경로로 넘어갈 수 없도록 보장하지만, `https://*.example.com/*` 같은 패턴은 여전히 모든 하위 도메인과 일치합니다. 이는 공유 호스팅 플랫폼에서 매우 위험합니다(예: `https://*.github.io/*`는 플랫폼 전체의 모든 사용자 사이트를 신뢰합니다).

    일치 여부를 확인하기 전에 알려진 URL과 패턴이 모두 정규화됩니다. 스킴과 호스트는 소문자로 바뀌고, 퍼센트 인코딩된 문자는 가능한 경우 디코딩되며, `..` 같은 경로 세그먼트는 해석됩니다. 포트도 정확히 일치해야 합니다(예: `https://example.com:8080/*`는 포트 9999로 알려진 URL과 일치하지 않습니다). URL의 사용자 이름과 비밀번호 구성 요소는 일치 확인에서 무시됩니다. URL에 자격 증명을 포함하는 것은 권장되지 않습니다. `promisor-remote` 기능의 `token` 필드로 인증 토큰을 전달하는 것을 강력히 권장합니다.

    glob 패턴 앞에 원격 저장소 이름과 등호를 선택적으로 붙일 수 있습니다(예: `cdn=https://cdn.example.com/*`). 그러한 접두사가 제공되면 수락된 원격 저장소가 그 이름으로 저장됩니다. 접두사가 제공되지 않으면 URL을 정제하고 앞에 `promisor-auto-`를 붙여 안전한 원격 저장소 이름이 자동으로 생성됩니다.

    선택된 이름의 원격 저장소가 이미 있지만 다른 URL을 가리키면, Git은 기존 구성을 덮어쓰지 않도록 이름에 숫자 접미사(예: `-1`, `-2`)를 덧붙입니다. 하지만 숫자 접미사가 너무 커지면 원격 저장소가 거부되므로 이런 일이 자주 일어나지 않도록 해야 합니다. 모든 경우에 서버가 알린 원래 이름은 추적과 디버깅 목적으로 `remote.<name>.advertisedAs` 구성 변수에 기록됩니다.

    프로미서 원격 저장소를 수락하는 것의 보안상 의미는 `promisor.acceptFromServer`의 문서를 참고하세요. 프로토콜에 대한 자세한 내용은 [gitprotocol-v2(5)](gitprotocol-v2.md)를 참고하세요.

promisor.checkFields

:   원격 저장소와 관련된 추가 필드 이름을 쉼표나 공백으로 구분한 목록입니다. 클라이언트는 프로미서 원격 저장소를 수락하기 전에 서버가 전송한 이 필드들의 값이 자신의 구성에 있는 값과 일치하는지 확인합니다. 현재 지원되는 필드 이름은 "partialCloneFilter"와 "token"뿐입니다.

    알려진 프로미서 원격 저장소(예: "foo")에 대해 이 필드 이름 중 하나(예: "token")를 확인할 때, 이 특정 필드의 확인이 통과하려면 세 가지 조건이 충족되어야 합니다.

    1. 해당하는 로컬 구성(예: `remote.foo.token`)이 설정되어 있어야 합니다.
    2. 서버가 원격 저장소 "foo"에 대해 "token" 필드를 알려야 합니다.
    3. 로컬에 구성된 `remote.foo.token`의 값이 서버가 "token" 필드로 알린 값과 정확히 일치해야 합니다.

    `promisor.checkFields`에 나열된 필드 이름 중 하나라도 이 조건 중 하나를 충족하지 못하면 알려진 원격 저장소 "foo"는 거부됩니다.

    "partialCloneFilter" 필드의 경우, 클라이언트는 서버의 필터가 로컬에서 기대하는 것과 일치하는지 확인하여 필터링 동작의 불일치를 방지할 수 있습니다. "token" 필드의 경우, 인증 자격 증명이 기대하는 값과 일치하는지 검증하는 데 사용할 수 있습니다.

    필드 값은 대소문자를 구분하여 비교합니다.

    "name"과 "url" 필드는 이 설정과 별개로 항상 `promisor.acceptFromServer` 정책에 따라 확인됩니다.

    필드 이름과 값은 서버가 `promisor.sendFields` 구성 변수를 사용하여 "promisor-remote" 기능을 통해 전달해야 합니다. 필드는 `promisor.acceptFromServer` 구성 변수가 "None"으로 설정되어 있지 않은 경우에만 확인됩니다. "None"으로 설정되어 있으면 이 구성 변수는 효과가 없습니다. [gitprotocol-v2(5)](gitprotocol-v2.md)를 참고하세요.

promisor.storeFields

:   원격 저장소와 관련된 추가 필드 이름을 쉼표나 공백으로 구분한 목록입니다. 클라이언트가 알려진 원격 저장소를 수락하면, 원격 저장소 알림에서 가져온 이 필드 이름들의 값을 자신의 구성에 저장한 다음 원격 저장소 구성을 다시 로드합니다. 현재 지원되는 필드 이름은 "partialCloneFilter"와 "token"뿐입니다.

    예를 들어 서버가 원격 저장소 "foo"에 대해 "partialCloneFilter=blob:limit=20k"를 알리고 그 원격 저장소가 수락되면, "remote.foo.partialCloneFilter" 구성 변수에 "blob:limit=20k"가 저장됩니다.

    다만 알려진 원격 저장소의 새 필드 값이 클라이언트 측에 있는 해당 원격 저장소의 기존 필드 값과 같으면 클라이언트 구성은 변경되지 않습니다.

    새 값이 저장되면 사용자에게 이를 알리기 위해 표준 오류에 메시지가 출력됩니다.

    보안상의 이유로, 원격 저장소가 클라이언트 측에 이미 구성되어 있지 않으면 그 원격 저장소에 대해서는 아무것도 저장되지 않습니다. 어떤 경우에도 새 원격 저장소가 만들어지거나 URL이 저장되지 않습니다.

    부분 클론 필터를 저장하기 전에 유효한지 확인하기 위해 파싱합니다. 유효하지 않으면 경고를 표시하고 저장하지 않습니다.

    토큰을 저장하기 전에 제어 문자가 포함되어 있지 않은지 확인합니다. 확인에 실패하면 경고를 표시하고 저장하지 않습니다.

protocol.allow

:   설정하면 명시적인 정책(`protocol.<name>.allow`)이 없는 모든 프로토콜에 대해 사용자 정의 기본 정책을 제공합니다. 설정하지 않으면 기본적으로 안전하다고 알려진 프로토콜(http, https, git, ssh)의 기본 정책은 `always`이고, 위험하다고 알려진 프로토콜(ext)의 기본 정책은 `never`이며, 그 밖의 모든 프로토콜(file 포함)의 기본 정책은 `user`입니다. 지원되는 정책은 다음과 같습니다.

    - `always` - 프로토콜을 항상 사용할 수 있습니다.
    - `never` - 프로토콜을 절대 사용할 수 없습니다.
    - `user` - `GIT_PROTOCOL_FROM_USER`가 설정되지 않았거나 값이 1일 때만 프로토콜을 사용할 수 있습니다. 사용자가 직접 프로토콜을 사용할 수 있게 하되, 사용자 입력 없이 clone/fetch/push 명령을 실행하는 명령(예: 재귀적 서브모듈 초기화)에서는 사용되지 않게 하고 싶을 때 이 정책을 사용해야 합니다.

protocol.&lt;name&gt;.allow

:   프로토콜 `<name>`이 clone/fetch/push 명령에서 사용할 정책을 설정합니다. 사용 가능한 정책은 위의 `protocol.allow`를 참고하세요.

    현재 git이 사용하는 프로토콜 이름은 다음과 같습니다.

    - `file`: 모든 로컬 파일 기반 경로(`file://` URL 또는 로컬 경로 포함)
    - `git`: 직접 TCP 연결(구성된 경우 프록시)을 통한 익명 git 프로토콜
    - `ssh`: ssh를 통한 git(`host:path` 구문, `ssh://` 등 포함).
    - `http`: http를 통한 git("smart http"와 "dumb http" 모두). 여기에는 `https`가 포함되지 *않습니다*. 둘 다 구성하려면 각각 따로 구성해야 합니다.
    - 외부 헬퍼는 그 프로토콜로 이름이 지정됩니다(예: `git-remote-hg` 헬퍼를 허용하려면 `hg` 사용).

protocol.version

:   설정하면 클라이언트는 지정한 프로토콜 버전을 사용하여 서버와 통신하려고 시도합니다. 서버가 지원하지 않으면 통신은 버전 0으로 대체됩니다. 설정하지 않으면 기본값은 `2`입니다. 지원되는 버전은 다음과 같습니다.

    - `0` - 원래의 와이어 프로토콜입니다.
    - `1` - 서버의 최초 응답에 버전 문자열이 추가된 원래의 와이어 프로토콜입니다.
    - `2` - 와이어 프로토콜 버전 2입니다. [gitprotocol-v2(5)](gitprotocol-v2.md)를 참고하세요.

pull.ff

:   기본적으로 Git은 현재 커밋의 자손인 커밋을 병합할 때 추가 병합 커밋을 만들지 않습니다. 대신 현재 브랜치의 끝이 fast-forward됩니다. `false`로 설정하면 이 변수는 그런 경우에도 추가 병합 커밋을 만들도록 Git에 지시합니다(명령줄에서 `--no-ff` 옵션을 주는 것과 동등). `only`로 설정하면 그러한 fast-forward 병합만 허용됩니다(명령줄에서 `--ff-only` 옵션을 주는 것과 동등). 이 설정은 풀할 때 `merge.ff`를 재정의합니다.

pull.rebase

:   true이면 "git pull"을 실행할 때 기본 원격 저장소의 기본 브랜치를 병합하는 대신, 페치한 브랜치 위에 브랜치를 리베이스합니다. 이를 브랜치별로 설정하려면 "branch.&lt;name&gt;.rebase"를 참고하세요.

    `merges`(또는 단순히 *m*)이면 로컬 병합 커밋이 리베이스에 포함되도록 *git rebase*에 `--rebase-merges` 옵션을 전달합니다(자세한 내용은 [git-rebase(1)](git-rebase.md) 참고).

    값이 `interactive`(또는 단순히 *i*)이면 리베이스가 대화형 모드로 실행됩니다.

    **참고**: 이는 위험할 수 있는 작업입니다. 그 영향을 이해하지 못한다면 사용하지 **마세요**(자세한 내용은 [git-rebase(1)](git-rebase.md) 참고).

pull.octopus

:   여러 브랜치를 한 번에 풀할 때 사용할 기본 병합 전략입니다.

pull.autoStash

:   true로 설정하면 작업이 시작되기 전에 로컬 변경 사항을 기록하는 임시 스태시 항목을 자동으로 만들고, 작업이 완료된 후 복원합니다. "git pull"이 (병합 대신) 리베이스를 할 때 편리할 수 있습니다. 병합을 방해하지 않는 로컬 변경은 허용하는 병합 방식의 풀과 달리, 리베이스 방식의 풀은 로컬 변경이 하나라도 있으면 동작을 거부하기 때문입니다.

    `pull.autostash`가 (true든 false든) 설정되어 있으면 `merge.autostash`와 `rebase.autostash`는 무시됩니다. `pull.autostash`가 전혀 설정되어 있지 않으면 `pull.rebase`의 값에 따라 `merge.autostash` 또는 `rebase.autostash`가 대신 사용됩니다. 명령줄 옵션 `--[no-]autostash`로 재정의할 수 있습니다.

pull.twohead

:   단일 브랜치를 풀할 때 사용할 기본 병합 전략입니다.

`push.autoSetupRemote`

:   `true`로 설정하면 현재 브랜치에 업스트림 추적이 없을 때 기본 푸시에서 `--set-upstream`을 가정합니다. 이 옵션은 `push.default` 옵션 `simple`, `upstream`, `current`에서 적용됩니다. 기본적으로 새 브랜치가 (`push.default=current`의 동작처럼) 기본 원격 저장소로 푸시되고 업스트림 추적도 설정되기를 원할 때 유용합니다. 이 옵션의 이점을 가장 크게 누릴 만한 워크플로는 모든 브랜치가 원격 저장소에서 같은 이름을 가질 것으로 예상되는 `simple` 중앙 집중식 워크플로입니다.

`push.default`

:   refspec이 (명령줄, 구성 또는 다른 곳에서) 주어지지 않았을 때 `git push`가 취해야 할 동작을 정의합니다. 서로 다른 값이 각기 특정 워크플로에 적합합니다. 예를 들어 순수한 중앙 집중식 워크플로(즉, 페치 소스가 푸시 대상과 같은 경우)에서는 아마도 `upstream`이 원하는 값일 것입니다. 가능한 값은 다음과 같습니다.

    `nothing`

    :   refspec이 주어지지 않으면 아무것도 푸시하지 않습니다(오류로 종료). 주로 항상 명시적으로 지정하여 실수를 피하고 싶은 사람들을 위한 것입니다.

    `current`

    :   현재 브랜치를 푸시하여 받는 쪽의 같은 이름의 브랜치를 업데이트합니다. 중앙 집중식 워크플로와 그렇지 않은 워크플로 모두에서 동작합니다.

    `upstream`

    :   보통 현재 브랜치로 변경 사항이 통합되는 브랜치(`@{upstream}`이라고 함)로 현재 브랜치를 다시 푸시합니다. 이 모드는 평소에 풀하는 저장소와 같은 저장소로 푸시하는 경우(즉, 중앙 집중식 워크플로)에만 의미가 있습니다.

    `tracking`

    :   `upstream`의 사용 중단된 동의어입니다.

    `simple`

    :   현재 브랜치를 원격 저장소의 같은 이름으로 푸시합니다.

        이 모드를 사용하려면 푸시할 원격 저장소를 알고 있어야 합니다. 풀해 오는 원격 저장소와 같은 곳으로 다시 푸시할 때는 현재 브랜치에 같은 이름의 업스트림 추적 브랜치도 있어야 합니다.

        이 모드는 Git 2.0부터 기본값이며, 초보자에게 적합한 가장 안전한 옵션입니다.

    `matching`

    :   양쪽에서 이름이 같은 모든 브랜치를 푸시합니다. 이렇게 하면 푸시 대상 저장소가 푸시될 브랜치 집합을 기억하게 됩니다(예를 들어 그곳에 항상 `maint`와 `master`만 푸시하고 다른 브랜치는 푸시하지 않는다면, 푸시 대상 저장소에는 이 두 브랜치가 있게 되고 로컬 `maint`와 `master`가 그곳으로 푸시됩니다).

        이 모드를 효과적으로 사용하려면 `git push`를 실행하기 전에 푸시할 *모든* 브랜치가 푸시할 준비가 되었는지 확인해야 합니다. 모든 브랜치를 한 번에 푸시할 수 있게 하는 것이 이 모드의 핵심이기 때문입니다. 보통 하나의 브랜치에서만 작업을 끝내고 그 결과를 푸시하며 다른 브랜치는 미완성인 상태라면 이 모드는 적합하지 않습니다. 또한 이 모드는 공유 중앙 저장소로 푸시하는 데에도 적합하지 않습니다. 다른 사람들이 그곳에 새 브랜치를 추가하거나, 자신이 제어할 수 없는 상태에서 기존 브랜치의 끝을 업데이트할 수 있기 때문입니다.

        이전에는 이것이 기본값이었지만 Git 2.0부터는 그렇지 않습니다(`simple`이 새 기본값입니다).

`push.followTags`

:   true로 설정하면 `--follow-tags` 옵션을 기본으로 활성화합니다. 푸시할 때 `--no-follow-tags`를 지정하여 이 구성을 재정의할 수 있습니다.

`push.gpgSign`

:   불리언 값 또는 문자열 `if-asked`로 설정할 수 있습니다. true 값은 [git-push(1)](git-push.md)에 `--signed`를 전달한 것처럼 모든 푸시에 GPG 서명을 합니다. 문자열 `if-asked`는 `git push`에 `--signed=if-asked`를 전달한 것처럼 서버가 지원하면 푸시에 서명합니다. false 값은 우선순위가 더 낮은 구성 파일의 값을 재정의할 수 있습니다. 명시적인 명령줄 플래그는 항상 이 구성 옵션을 재정의합니다.

`push.pushOption`

:   명령줄에서 `--push-option=<option>` 인수가 주어지지 않으면 `git push`는 이 변수의 각 `<option>`이 `--push-option=<option>`으로 주어진 것처럼 동작합니다.

    이 변수는 다중 값 변수이며, 우선순위가 더 높은 구성 파일(예: 저장소의 `.git/config`)에서 빈 값을 사용하면 우선순위가 더 낮은 구성 파일(예: `$HOME/.gitconfig`)에서 상속된 값을 지울 수 있습니다.

    ```text
    Example:

    /etc/gitconfig
      push.pushoption = a
      push.pushoption = b

    ~/.gitconfig
      push.pushoption = c

    repo/.git/config
      push.pushoption =
      push.pushoption = b

    This will result in only b (a and c are cleared).
    ```

`push.recurseSubmodules`

:   `check`, `on-demand`, `only`, `no`일 수 있으며, `push --recurse-submodules`와 동작이 같습니다. 설정하지 않으면 `submodule.recurse`가 설정되어 있지 않은 한 기본적으로 `no`가 사용됩니다(설정되어 있는 경우 `true` 값은 `on-demand`를 의미합니다).

`push.useForceIfIncludes`

:   `true`로 설정하면 명령줄에서 [git-push(1)](git-push.md)에 `--force-if-includes` 옵션을 지정하는 것과 동등합니다. 푸시할 때 `--no-force-if-includes`를 추가하면 이 구성 설정을 재정의합니다.

`push.negotiate`

:   `true`로 설정하면 클라이언트와 서버가 공통 커밋을 찾으려고 시도하는 협상(negotiation) 과정을 여러 차례 거쳐 전송되는 팩 파일의 크기를 줄이려고 시도합니다. `false`이면 Git은 공통 커밋을 찾는 데 서버의 참조 알림에만 의존합니다.

`push.useBitmaps`

:   `false`로 설정하면 `pack.useBitmaps`가 `true`이더라도 `git push`에서 비트맵 사용을 비활성화하며, 다른 git 작업의 비트맵 사용은 막지 않습니다. 기본값은 `true`입니다.

rebase.backend

:   리베이스에 사용할 기본 백엔드입니다. 가능한 선택지는 *apply* 또는 *merge*입니다. 앞으로 merge 백엔드가 apply 백엔드의 남은 기능을 모두 갖추게 되면 이 설정은 사용되지 않을 수 있습니다.

rebase.stat

:   마지막 리베이스 이후 업스트림에서 변경된 내용의 diffstat을 표시할지 여부입니다. 기본값은 false입니다.

rebase.autoSquash

:   true로 설정하면 대화형 모드에서 [git-rebase(1)](git-rebase.md)의 `--autosquash` 옵션을 기본으로 활성화합니다. `--no-autosquash` 옵션으로 재정의할 수 있습니다.

rebase.autoStash

:   true로 설정하면 작업이 시작되기 전에 임시 스태시 항목을 자동으로 만들고 작업이 끝난 후 적용합니다. 즉, 변경 사항이 있는(dirty) 워크트리에서 리베이스를 실행할 수 있습니다. 하지만 주의해서 사용하세요. 성공적인 리베이스 후 마지막 스태시 적용에서 간단치 않은 충돌이 발생할 수 있습니다. 이 옵션은 [git-rebase(1)](git-rebase.md)의 `--no-autostash`와 `--autostash` 옵션으로 재정의할 수 있습니다. 기본값은 false입니다.

rebase.updateRefs

:   true로 설정하면 `--update-refs` 옵션을 기본으로 활성화합니다.

rebase.missingCommitsCheck

:   "warn"으로 설정하면 일부 커밋이 제거된 경우(예: 줄이 삭제된 경우) git rebase -i가 경고를 출력하지만 리베이스는 계속 진행됩니다. "error"로 설정하면 앞의 경고를 출력하고 리베이스를 중지하며, 이때 *git rebase --edit-todo*를 사용하여 오류를 바로잡을 수 있습니다. "ignore"로 설정하면 확인하지 않습니다. 경고나 오류 없이 커밋을 버리려면 할 일 목록에서 `drop` 명령을 사용하세요. 기본값은 "ignore"입니다.

rebase.instructionFormat

:   대화형 리베이스 중 할 일 목록에 사용할, [git-log(1)](git-log.md)에 명시된 형식 문자열입니다. 형식 앞에는 커밋 해시가 자동으로 붙습니다.

rebase.abbreviateCommands

:   true로 설정하면 `git rebase`가 할 일 목록에서 축약된 명령 이름을 사용하여 다음과 같은 결과가 됩니다.

    ```text
            p deadbee The oneline of the commit
            p fa1afe1 The oneline of the next commit
            ...
    ```

    다음 대신입니다.

    ```text
            pick deadbee The oneline of the commit
            pick fa1afe1 The oneline of the next commit
            ...
    ```

    기본값은 false입니다.

rebase.rescheduleFailedExec

:   실패한 `exec` 명령을 자동으로 다시 예약합니다. 대화형 모드에서만(또는 `--exec` 옵션이 제공된 경우에만) 의미가 있습니다. `--reschedule-failed-exec` 옵션을 지정하는 것과 같습니다.

rebase.forkPoint

:   false로 설정하면 `--no-fork-point` 옵션을 기본으로 설정합니다.

rebase.rebaseMerges

:   `--rebase-merges` 옵션을 기본으로 설정할지와 어떻게 설정할지를 지정합니다. `rebase-cousins`, `no-rebase-cousins` 또는 불리언일 수 있습니다. true 또는 `no-rebase-cousins`로 설정하면 `--rebase-merges=no-rebase-cousins`와 동등하고, `rebase-cousins`로 설정하면 `--rebase-merges=rebase-cousins`와 동등하며, false로 설정하면 `--no-rebase-merges`와 동등합니다. 명령줄에 인수가 있든 없든 `--rebase-merges`를 전달하면 모든 `rebase.rebaseMerges` 구성을 재정의합니다.

rebase.maxLabelLength

:   커밋 제목에서 레이블 이름을 생성할 때 이름을 이 길이로 자릅니다. 기본적으로 이름은 `NAME_MAX`보다 약간 짧게 잘립니다(예를 들어 해당하는 느슨한 참조에 대한 `.lock` 파일을 쓸 수 있도록).

receive.advertiseAtomic

:   기본적으로 git-receive-pack은 클라이언트에 원자적 푸시 기능을 알립니다. 이 기능을 알리지 않으려면 이 변수를 false로 설정합니다.

receive.advertisePushOptions

:   true로 설정하면 git-receive-pack이 클라이언트에 푸시 옵션 기능을 알립니다. 기본값은 false입니다.

receive.autogc

:   기본적으로 git-receive-pack은 git-push에서 데이터를 받고 참조를 업데이트한 후 "git maintenance run --auto"를 실행합니다. 이 변수를 false로 설정하여 중지할 수 있습니다.

receive.certNonceSeed

:   이 변수를 문자열로 설정하면 `git receive-pack`이 `git push --signed`를 받아들이고, 이 문자열을 비밀 키로 사용하는 HMAC으로 보호된 "nonce"를 사용하여 검증합니다.

receive.certNonceSlop

:   `git push --signed`가, 같은 저장소를 제공하는 receive-pack이 이 초 수 이내에 발급한 "nonce"가 들어 있는 푸시 인증서를 보내면, (receive-pack이 보내는 쪽에 포함하도록 요청한 것 대신) 인증서에서 찾은 "nonce"를 `GIT_PUSH_CERT_NONCE`로 훅에 내보냅니다. 이를 통해 `pre-receive`와 `post-receive`에서 검사를 작성하기가 조금 더 쉬워질 수 있습니다. 인증서를 수락할지 결정하기 위해 nonce가 몇 초나 오래되었는지 기록하는 `GIT_PUSH_CERT_NONCE_SLOP` 환경 변수를 확인하는 대신, `GIT_PUSH_CERT_NONCE_STATUS`가 `OK`인지만 확인하면 됩니다.

receive.fsckObjects

:   true로 설정하면 git-receive-pack이 받은 모든 객체를 검사합니다. 무엇을 검사하는지는 `transfer.fsckObjects`를 참고하세요. 기본값은 false입니다. 설정하지 않으면 `transfer.fsckObjects`의 값이 대신 사용됩니다.

receive.fsck.&lt;msg-id&gt;

:   `fsck.<msg-id>`처럼 동작하지만 [git-fsck(1)](git-fsck.md) 대신 [git-receive-pack(1)](git-receive-pack.md)에서 사용됩니다. 자세한 내용은 `fsck.<msg-id>` 문서를 참고하세요.

receive.fsck.skipList

:   `fsck.skipList`처럼 동작하지만 [git-fsck(1)](git-fsck.md) 대신 [git-receive-pack(1)](git-receive-pack.md)에서 사용됩니다. 자세한 내용은 `fsck.skipList` 문서를 참고하세요.

receive.keepAlive

:   클라이언트에서 팩을 받은 후 `receive-pack`은 (`--quiet`가 지정된 경우) 팩을 처리하는 동안 출력을 내지 않을 수 있으며, 이 때문에 일부 네트워크에서 TCP 연결이 끊어질 수 있습니다. 이 옵션을 설정하면, `receive-pack`이 이 단계에서 `receive.keepAlive`초 동안 데이터를 전송하지 않을 경우 짧은 keepalive 패킷을 보냅니다. 기본값은 5초이며, 0으로 설정하면 keepalive를 완전히 비활성화합니다.

receive.unpackLimit

:   푸시에서 받은 객체의 수가 이 한도보다 적으면 객체가 느슨한 객체 파일로 풀립니다. 하지만 받은 객체의 수가 이 한도와 같거나 초과하면, 누락된 델타 기준(base)을 추가한 후 받은 팩을 팩으로 저장합니다. 푸시에서 받은 팩을 저장하면 특히 느린 파일 시스템에서 푸시 작업이 더 빨리 완료될 수 있습니다. 설정하지 않으면 `transfer.unpackLimit`의 값이 대신 사용됩니다.

receive.maxInputSize

:   들어오는 팩 스트림의 크기가 이 한도보다 크면 git-receive-pack은 팩 파일을 받아들이지 않고 오류로 종료합니다. 설정하지 않거나 0으로 설정하면 크기는 무제한입니다.

receive.denyDeletes

:   true로 설정하면 git-receive-pack이 참조를 삭제하는 참조 업데이트를 거부합니다. 푸시를 통한 이러한 참조 삭제를 방지하는 데 사용하세요.

receive.denyDeleteCurrent

:   true로 설정하면 git-receive-pack이 베어가 아닌 저장소에서 현재 체크아웃된 브랜치를 삭제하는 참조 업데이트를 거부합니다.

receive.denyCurrentBranch

:   true 또는 "refuse"로 설정하면 git-receive-pack이 베어가 아닌 저장소에서 현재 체크아웃된 브랜치에 대한 참조 업데이트를 거부합니다. 그러한 푸시는 HEAD가 인덱스 및 작업 트리와 어긋나게 하므로 잠재적으로 위험합니다. "warn"으로 설정하면 그러한 푸시에 대한 경고를 stderr에 출력하지만 푸시가 진행되도록 허용합니다. false 또는 "ignore"로 설정하면 메시지 없이 그러한 푸시를 허용합니다. 기본값은 "refuse"입니다.

    또 다른 옵션은 "updateInstead"로, 현재 브랜치로 푸시하는 경우 작업 트리를 업데이트합니다. 이 옵션은 한쪽이 대화형 ssh로 쉽게 접근할 수 없을 때(예: 실제 운영 중인 웹 사이트. 그래서 작업 디렉터리가 깨끗해야 한다는 요구 사항이 있음) 작업 디렉터리를 동기화하기 위한 것입니다. 이 모드는 여러 운영 체제에서 코드를 테스트하고 수정하기 위해 VM 안에서 개발할 때도 유용합니다.

    기본적으로 "updateInstead"는 작업 트리나 인덱스에 HEAD와의 차이가 있으면 푸시를 거부하지만, `push-to-checkout` 훅을 사용하여 이를 사용자 지정할 수 있습니다. [githooks(5)](githooks.md)를 참고하세요.

receive.denyNonFastForwards

:   true로 설정하면 git-receive-pack이 fast-forward가 아닌 참조 업데이트를 거부합니다. 푸시가 강제되더라도 푸시를 통한 그러한 업데이트를 방지하는 데 사용하세요. 이 구성 변수는 공유 저장소를 초기화할 때 설정됩니다.

receive.hideRefs

:   이 변수는 `transfer.hideRefs`와 같지만 `receive-pack`에만 적용됩니다(따라서 푸시에는 영향을 주지만 페치에는 영향을 주지 않음). `git push`로 숨겨진 참조를 업데이트하거나 삭제하려는 시도는 거부됩니다.

receive.procReceiveRefs

:   `receive-pack`의 명령과 일치시킬 참조 접두사를 정의하는 다중 값 변수입니다. 접두사와 일치하는 명령은 내부 `execute_commands` 함수 대신 외부 훅 "proc-receive"가 실행합니다. 이 변수가 정의되어 있지 않으면 "proc-receive" 훅은 절대 사용되지 않으며, 모든 명령은 내부 `execute_commands` 함수가 실행합니다.

    예를 들어 이 변수가 "refs/for"로 설정되어 있으면, "refs/for/master" 같은 참조로 푸시할 때 "refs/for/master"라는 참조가 만들어지거나 업데이트되지 않지만, "proc-receive" 훅을 실행하여 풀 리퀘스트를 직접 만들거나 업데이트할 수 있습니다.

    특정 동작의 명령만 걸러내기 위해 값의 시작 부분에 선택적 수정자를 제공할 수 있습니다. 생성(a), 수정(m), 삭제(d)입니다. 수정자에 !를 포함하면 참조 접두사 항목을 부정합니다. 예:

    ```text
    git config --system --add receive.procReceiveRefs ad:refs/heads
    git config --system --add receive.procReceiveRefs !:refs/heads
    ```

receive.updateServerInfo

:   true로 설정하면 git-receive-pack이 git-push에서 데이터를 받고 참조를 업데이트한 후 git-update-server-info를 실행합니다.

receive.shallowUpdate

:   true로 설정하면 새 참조에 새로운 얕은 루트가 필요할 때 .git/shallow를 업데이트할 수 있습니다. 그렇지 않으면 해당 참조는 거부됩니다.

reftable.blockSize

:   reftable 백엔드가 블록을 쓸 때 사용하는 크기(바이트)입니다. 블록 크기는 쓰는 쪽이 결정하며 2의 거듭제곱일 필요는 없습니다. 참조는 여러 블록에 걸칠 수 없으므로, 블록 크기는 저장소에서 사용되는 가장 긴 참조 이름이나 로그 항목보다 커야 합니다.

    가상 메모리 시스템이나 파일 시스템에 적합한 2의 거듭제곱(예: 4kB 또는 8kB)을 권장합니다. 더 큰 크기(64kB)는 압축률이 더 좋을 수 있지만, 읽는 쪽이 접근할 때 비용이 늘어날 수 있습니다.

    가장 큰 블록 크기는 `16777215`바이트(15.99 MiB)입니다. 기본값은 `4096`바이트(4kB)입니다. 값 `0`은 기본값을 사용합니다.

reftable.restartInterval

:   재시작 지점(restart point)을 만드는 간격입니다. reftable 백엔드는 파일을 만들 때 재시작 지점을 결정합니다. 작은 블록 크기(4k 또는 8k)에는 16개마다, 큰 블록 크기(64k)에는 64개마다가 더 적합할 수 있습니다.

    재시작 지점이 더 잦으면 접두사 압축 효과가 줄고 재시작 테이블이 차지하는 공간이 늘어나며, 둘 다 파일 크기를 키웁니다.

    재시작 지점이 덜 잦으면 접두사 압축이 더 효과적이어서 전체 파일 크기가 줄어들지만, 읽는 쪽이 이진 검색 단계 이후 더 많은 레코드를 순회해야 하므로 불이익이 커집니다.

    블록당 최대 `65535`개의 재시작 지점이 지원됩니다.

    기본값은 16개 레코드마다 재시작 지점을 만드는 것입니다. 값 `0`은 기본값을 사용합니다.

reftable.indexObjects

:   reftable 백엔드가 객체 블록을 쓸지 여부입니다. 객체 블록은 객체 ID에서 그 객체를 가리키는 참조로의 역방향 매핑입니다.

    기본값은 `true`입니다.

reftable.geometricFactor

:   reftable 백엔드는 스택에 새 테이블을 덧붙일 때마다 테이블 수가 적게 유지되도록 자동 압축(auto compaction)을 수행합니다. 백엔드는 각 테이블의 크기가 등비수열을 이루도록 하여 이를 수행합니다.

    기본적으로 등비수열은 계수 2를 사용합니다. 즉, 어떤 테이블에 대해서든 그다음으로 큰 테이블은 최소 두 배 이상 커야 합니다. 최대 256의 계수가 지원됩니다.

reftable.lockTimeout

:   reftable 백엔드는 스택에 새 테이블을 덧붙일 때마다 중앙의 "tables.list" 파일을 업데이트하기 전에 잠가야 합니다. 이 구성은 다른 프로세스가 이미 잠금을 획득한 경우 프로세스가 잠금을 얻기 위해 얼마나 오래 기다릴지 제어합니다. 값 0은 전혀 재시도하지 않음을, -1은 무한정 시도함을 의미합니다. 기본값은 100입니다(즉, 100ms 동안 재시도).

remote.pushDefault

:   기본으로 푸시할 원격 저장소입니다. 모든 브랜치에 대해 `branch.<name>.remote`를 재정의하며, 특정 브랜치에 대해서는 `branch.<name>.pushRemote`로 재정의됩니다.

remote.&lt;name&gt;.url

:   원격 저장소의 URL입니다. [git-fetch(1)](git-fetch.md) 또는 [git-push(1)](git-push.md)를 참고하세요. 구성된 원격 저장소는 여러 URL을 가질 수 있습니다. 이 경우 첫 번째는 페치에 사용되고, 모두가 푸시에 사용됩니다(`remote.<name>.pushurl`이 정의되어 있지 않다고 가정할 때). 이 키를 빈 문자열로 설정하면 url 목록이 지워지므로 이전 구성을 재정의할 수 있습니다.

remote.&lt;name&gt;.pushurl

:   원격 저장소의 푸시 URL입니다. [git-push(1)](git-push.md)를 참고하세요. 구성된 원격 저장소에 `pushurl` 옵션이 있으면 푸시할 때 `remote.<name>.url` 대신 사용됩니다. 구성된 원격 저장소는 여러 푸시 URL을 가질 수 있으며, 이 경우 푸시는 그 모두로 전송됩니다. 이 키를 빈 문자열로 설정하면 url 목록이 지워지므로 이전 구성을 재정의할 수 있습니다.

remote.&lt;name&gt;.proxy

:   curl이 필요한 원격 저장소(http, https, ftp)의 경우, 해당 원격 저장소에 사용할 프록시의 URL입니다. 해당 원격 저장소의 프록시 사용을 비활성화하려면 빈 문자열로 설정합니다.

remote.&lt;name&gt;.proxyAuthMethod

:   curl이 필요한 원격 저장소(http, https, ftp)의 경우, 사용 중인 프록시(아마도 `remote.<name>.proxy`에 설정됨)에 인증할 때 사용할 방법입니다. `http.proxyAuthMethod`를 참고하세요.

remote.&lt;name&gt;.fetch

:   [git-fetch(1)](git-fetch.md)의 기본 "refspec" 집합입니다. [git-fetch(1)](git-fetch.md)를 참고하세요.

remote.&lt;name&gt;.push

:   [git-push(1)](git-push.md)의 기본 "refspec" 집합입니다. [git-push(1)](git-push.md)를 참고하세요.

remote.&lt;name&gt;.mirror

:   true이면 이 원격 저장소로 푸시할 때 명령줄에 `--mirror` 옵션이 주어진 것처럼 자동으로 동작합니다.

remote.&lt;name&gt;.skipDefaultUpdate

:   `remote.<name>.skipFetchAll`의 사용 중단된 동의어입니다(구성 파일에 둘 다 서로 다른 값으로 설정되어 있으면 마지막에 나온 값이 사용됩니다).

remote.&lt;name&gt;.skipFetchAll

:   true이면 [git-fetch(1)](git-fetch.md)와 [git-remote(1)](git-remote.md)의 `update` 하위 명령으로 업데이트할 때 이 원격 저장소를 건너뛰며, `git maintenance`의 prefetch 작업에서도 무시됩니다.

remote.&lt;name&gt;.receivepack

:   푸시할 때 원격 측에서 실행할 기본 프로그램입니다. [git-push(1)](git-push.md)의 --receive-pack 옵션을 참고하세요.

remote.&lt;name&gt;.uploadpack

:   페치할 때 원격 측에서 실행할 기본 프로그램입니다. [git-fetch-pack(1)](git-fetch-pack.md)의 --upload-pack 옵션을 참고하세요.

remote.&lt;name&gt;.tagOpt

:   이 값을 --no-tags로 설정하면 원격 저장소 &lt;name&gt;에서 페치할 때 자동 태그 추적을 비활성화합니다. --tags로 설정하면 원격 브랜치 헤드에서 도달할 수 없는 태그라도 원격 저장소 &lt;name&gt;의 모든 태그를 페치합니다. 이 플래그들을 [git-fetch(1)](git-fetch.md)에 직접 전달하면 이 설정을 재정의할 수 있습니다. [git-fetch(1)](git-fetch.md)의 --tags와 --no-tags 옵션을 참고하세요.

remote.&lt;name&gt;.vcs

:   값 &lt;vcs&gt;로 설정하면 Git이 git-remote-&lt;vcs&gt; 헬퍼로 원격 저장소와 상호작용합니다.

remote.&lt;name&gt;.prune

:   true로 설정하면 이 원격 저장소에서 페치할 때 기본적으로 (명령줄에 `--prune` 옵션이 주어진 것처럼) 원격 저장소에 더 이상 존재하지 않는 원격 추적 참조도 제거합니다. `fetch.prune` 설정이 있으면 이를 재정의합니다.

remote.&lt;name&gt;.pruneTags

:   true로 설정하면, `remote.<name>.prune`, `fetch.prune` 또는 `--prune`을 통해 일반적으로 정리(pruning)가 활성화된 경우 이 원격 저장소에서 페치할 때 기본적으로 원격 저장소에 더 이상 존재하지 않는 로컬 태그도 제거합니다. `fetch.pruneTags` 설정이 있으면 이를 재정의합니다.

    `remote.<name>.prune`과 [git-fetch(1)](git-fetch.md)의 PRUNING 섹션도 참고하세요.

remote.&lt;name&gt;.promisor

:   true로 설정하면 이 원격 저장소를 프로미서 객체를 페치하는 데 사용합니다.

remote.&lt;name&gt;.advertisedAs

:   서버가 `promisor-remote` 프로토콜 기능(`promisor.acceptFromServerUrl` 참고)을 통해 알린 정보로 프로미서 원격 저장소가 자동 구성되면, 서버가 원래 알린 이름이 이 변수에 저장됩니다. 이는 정보 제공, 추적, 디버깅 목적입니다. 사용자는 보통 이러한 구성 항목을 수정하거나 만들지 않아야 합니다.

remote.&lt;name&gt;.partialclonefilter

:   이 프로미서 원격 저장소에서 페치할 때 적용할 필터입니다. 이 값을 변경하거나 지우면 새 커밋에 대한 페치에만 영향을 줍니다. 로컬 객체 데이터베이스에 이미 있는 커밋과 관련된 객체를 페치하려면 [git-fetch(1)](git-fetch.md)의 `--refetch` 옵션을 사용하세요.

remote.&lt;name&gt;.serverOption

:   이 원격 저장소에서 페치할 때 사용하는 기본 서버 옵션 집합입니다. 이 서버 옵션은 `--server-option=` 명령줄 인수로 재정의할 수 있습니다.

    이 변수는 다중 값 변수이며, 우선순위가 더 높은 구성 파일(예: 저장소의 `.git/config`)에서 빈 값을 사용하면 우선순위가 더 낮은 구성 파일(예: `$HOME/.gitconfig`)에서 상속된 값을 지울 수 있습니다.

remote.&lt;name&gt;.negotiationRestrict

:   `git fetch` 중에 이 원격 저장소와 협상할 때, "have" 줄로 알리는 커밋을 주어진 패턴과 일치하는 참조에서 도달 가능한 커밋으로만 제한합니다. 이 다중 값 구성 옵션은 명령줄의 `--negotiation-restrict`처럼 동작합니다.

    각 값은 정확한 참조 이름(예: `refs/heads/release`)이거나 glob 패턴(예: `refs/heads/release/*`)입니다. 패턴 구문은 `--negotiation-restrict`와 같습니다.

    이 구성 값들은 명령줄 옵션 `--negotiation-restrict`의 기본값으로 사용됩니다. 명령줄에 `--negotiation-restrict`(또는 그 동의어인 `--negotiation-tip`)가 지정되면 구성 값은 사용되지 않습니다.

    `push.negotiate`가 활성화되어 있으면 이 값들은 `git push` 중의 협상에도 영향을 줍니다.

    빈 값은 이전의 모든 값을 무시하라는 신호이며, 더 넓은 범위의 구성에서 온 목록을 재설정할 수 있게 합니다.

remote.&lt;name&gt;.negotiationInclude

:   `git fetch` 중에 이 원격 저장소와 협상할 때 클라이언트는 로컬에 존재하는 커밋의 목록을 알립니다. 참조가 많은 저장소에서는 이 "have" 목록이 잘릴 수 있습니다. 데이터의 형태에 따라 특정 참조를 빠뜨리면 비용이 클 수 있습니다. 이 다중 값 구성 옵션은 이 원격 저장소와의 페치 협상 중에 그 끝을 항상 "have" 커밋으로 보내야 하는 참조, 커밋 해시 또는 참조 패턴 glob을 지정합니다.

    각 값은 정확한 참조 이름(예: `refs/heads/release`), 커밋 해시 또는 glob 패턴(예: `refs/heads/release/*`)입니다. 패턴 구문은 `--negotiation-include`와 같습니다.

    이 구성 값들은 명령줄 옵션 `--negotiation-include`의 기본값으로 사용됩니다. 명령줄에 `--negotiation-include`가 지정되면 구성 값은 사용되지 않습니다.

    이 옵션은 일반적인 협상 과정에 추가로 적용됩니다. 협상 알고리즘은 여전히 실행되어 스스로 선택한 커밋을 알리지만, `remote.<name>.negotiationInclude`와 일치하는 참조는 휴리스틱으로 선택된 그 커밋들에 더해 무조건 전송됩니다.

    `push.negotiate`가 활성화되어 있으면 이 값들은 `git push` 중의 협상에도 영향을 줍니다.

    빈 값은 이전의 모든 값을 무시하라는 신호이며, 더 넓은 범위의 구성에서 온 목록을 재설정할 수 있게 합니다.

remote.&lt;name&gt;.followRemoteHEAD

:   기본 refspec을 사용하여 이 원격 저장소를 페치할 때, 원격 저장소의 `HEAD`와 로컬 `remotes/<name>/HEAD` 심볼릭 참조 사이의 차이를 어떻게 처리할지 결정합니다. `fetch.followRemoteHEAD`의 값을 재정의합니다. 허용되는 값에 대한 설명은 `fetch.followRemoteHEAD`를 참고하세요.

    `fetch.followRemoteHEAD`가 지원하는 값에 더해, 이 설정은 "warn-if-not-`$branch`" 값도 가질 수 있습니다. 이 값은 "warn"처럼 동작하지만 원격 저장소의 `HEAD`가 `remotes/<name>/$branch`이면 경고를 무시합니다.

remotes.&lt;group&gt;

:   "git remote update &lt;group&gt;"로 페치하는 원격 저장소의 목록입니다. [git-remote(1)](git-remote.md)를 참고하세요.

repack.useDeltaBaseOffset

:   기본적으로 [git-repack(1)](git-repack.md)은 델타 기준 오프셋(delta-base offset)을 사용하는 팩을 만듭니다. 버전 1.4.4보다 오래된 Git과 직접 또는 http 같은 dumb 프로토콜을 통해 저장소를 공유해야 한다면 이 옵션을 "false"로 설정하고 리팩해야 합니다. 네이티브 프로토콜을 통한 이전 Git 버전의 접근은 이 옵션의 영향을 받지 않습니다.

repack.packKeptObjects

:   true로 설정하면 `git repack`이 `--pack-kept-objects`가 전달된 것처럼 동작합니다. 자세한 내용은 [git-repack(1)](git-repack.md)을 참고하세요. 보통 기본값은 `false`이지만, (`--write-bitmap-index` 또는 `repack.writeBitmaps`를 통해) 비트맵 인덱스를 쓰는 경우에는 `true`입니다.

repack.useDeltaIslands

:   true로 설정하면 `git repack`이 `--delta-islands`가 전달된 것처럼 동작합니다. 기본값은 `false`입니다.

repack.writeBitmaps

:   true이면 git은 모든 객체를 디스크에 패킹할 때(예: `git repack -a`를 실행할 때) 비트맵 인덱스를 씁니다. 이 인덱스는 이후 클론과 페치를 위해 만드는 팩의 "counting objects" 단계를 빠르게 할 수 있지만, 약간의 디스크 공간과 최초 리팩에 드는 추가 시간이 필요합니다. 여러 팩 파일이 만들어지면 효과가 없습니다. 기본값은 베어 저장소에서는 true, 그렇지 않으면 false입니다.

repack.updateServerInfo

:   false로 설정하면 [git-repack(1)](git-repack.md)이 [git-update-server-info(1)](git-update-server-info.md)를 실행하지 않습니다. 기본값은 true입니다. true일 때 [git-repack(1)](git-repack.md)의 `-n` 옵션으로 재정의할 수 있습니다.

repack.cruftWindow
repack.cruftWindowMemory
repack.cruftDepth
repack.cruftThreads

:   크러프트 팩을 생성할 때 각 매개변수가 명령줄에 주어지지 않은 경우 [git-pack-objects(1)](git-pack-objects.md)가 사용하는 매개변수입니다. 기본값과 의미는 비슷한 이름의 `pack.*` 구성 변수를 참고하세요.

repack.midxMustContainCruft

:   true로 설정하면 `--write-midx`로 호출될 때 [git-repack(1)](git-repack.md)이 크러프트 팩(있는 경우)을 multi-pack-index에 무조건 포함합니다. false이면 크러프트 팩은 필요할 때만(예: MIDX 비트맵에서 도달 가능성 폐포를 이루는 데 필요할 수 있는 경우) MIDX에 포함됩니다. 기본값은 true입니다.

repack.midxSplitFactor

:   `--write-midx=incremental` 옵션으로 호출된 `git repack`에서 증분 MIDX 레이어를 압축할 때 기하급수적 병합 조건에 사용되는 계수입니다.

    더 새로운 레이어의 누적 객체 수가 다음으로 깊은 레이어 객체 수의 `1/<N>`을 초과하면 인접한 레이어들이 병합됩니다. 최소 2여야 합니다. 기본값은 2입니다.

repack.midxNewLayerThreshold

:   `git repack --write-midx=incremental` 중에 최상위(tip) MIDX 레이어의 팩들이 기하급수적 리패킹의 후보로 고려되기 위해 필요한 최소 팩 수입니다.

    최상위 레이어의 팩 수가 이 임계값보다 적으면 해당 팩들은 기하급수적 리팩에서 완전히 제외되어 수정되지 않은 채 남습니다. 최소 1이어야 합니다. 기본값은 8입니다.

replay.refAction

:   참조 업데이트를 처리하는 기본 모드를 지정합니다. 값은 다음 중 하나일 수 있습니다.

    `update`

    :   (기본값) 원자적 트랜잭션을 사용하여 참조를 직접 업데이트합니다.

    `print`

    :   파이프라인에서 사용할 update-ref 명령을 출력합니다.

    자세한 내용은 [git-replay(1)](git-replay.md)의 `--ref-action`을 참고하세요.

rerere.autoUpdate

:   true로 설정하면 `git-rerere`가 이전에 기록된 해결 방법을 사용하여 충돌을 깔끔하게 해결한 후 결과 내용으로 인덱스를 업데이트합니다. 기본값은 false입니다.

rerere.enabled

:   해결된 충돌의 기록을 활성화하여, 동일한 충돌 헝크를 다시 만나면 자동으로 해결할 수 있게 합니다. 기본적으로 `$GIT_DIR` 아래에 `rr-cache` 디렉터리가 있으면, 예를 들어 저장소에서 이전에 "rerere"를 사용한 적이 있으면 [git-rerere(1)](git-rerere.md)가 활성화됩니다.

rerere.lockTimeout

:   다른 프로세스(보통 백그라운드의 `git rerere gc`)가 rerere 잠금을 보유하고 있을 때 잠금을 기다릴 시간(밀리초)입니다. 값 0은 전혀 기다리지 않음을, -1은 무한정 기다림을 의미합니다. 기본값은 1000입니다(즉, 1초 동안 대기). `git maintenance run --auto` 또는 `git gc --auto`가 실행한 `git rerere gc`는 잠금이 보유되어 있는 동안 기다리지 않고 아무 작업도 하지 않습니다.

revert.reference

:   이 변수를 true로 설정하면 `git revert`가 `--reference` 옵션이 주어진 것처럼 동작합니다.

safe.bareRepository

:   Git이 어떤 베어 저장소와 함께 동작할지 지정합니다. 현재 지원되는 값은 다음과 같습니다.

    - `all`: Git이 모든 베어 저장소와 함께 동작합니다. Git 2.x의 기본값입니다.
    - `explicit`: Git이 최상위 명령줄 옵션 `--git-dir`이나 `GIT_DIR` 환경 변수([git(1)](git.md) 참고)로 지정된 베어 저장소와만 함께 동작합니다. Git 3.0에서 기본값이 될 예정입니다.

    워크플로에서 베어 저장소를 사용하지 않는다면 전역 구성에서 `safe.bareRepository`를 `explicit`으로 설정하는 것이 유익할 수 있습니다. 이렇게 하면 베어 저장소가 들어 있는 저장소를 클론하고 그 디렉터리 안에서 Git 명령을 실행하는 것을 이용한 공격으로부터 보호됩니다.

    베어 저장소를 정기적으로 사용하며 Git 3.0으로 업그레이드한 후에도 현재 동작을 유지하고 싶다면, 전역 또는 시스템 구성에서 `safe.bareRepository`를 `all`로 설정하세요.

    이 구성 설정은 보호된 구성(protected configuration, [SCOPES](#SCOPES) 참고)에서만 적용됩니다. 이는 신뢰할 수 없는 저장소가 이 값을 변조하는 것을 방지합니다.

safe.directory

:   이 구성 항목들은 현재 사용자가 아닌 다른 사람이 소유하고 있더라도 안전한 것으로 간주할 Git 추적 디렉터리를 지정합니다. 기본적으로 Git은 다른 사람이 소유한 저장소의 Git 구성을 파싱하는 것조차 거부하며, 훅을 실행하는 것은 말할 것도 없습니다. 이 구성 설정을 사용하면 예를 들어 의도적으로 공유하는 저장소([git-init(1)](git-init.md)의 `--shared` 옵션 참고)에 대한 예외를 지정할 수 있습니다.

    이 설정은 다중 값 설정입니다. 즉, `git config --add`로 둘 이상의 디렉터리를 추가할 수 있습니다. 안전한 디렉터리 목록을 재설정하려면(예: 시스템 구성에 지정된 디렉터리를 재정의하려면) 빈 값의 `safe.directory` 항목을 추가합니다.

    이 구성 설정은 보호된 구성(protected configuration, [SCOPES](#SCOPES) 참고)에서만 적용됩니다. 이는 신뢰할 수 없는 저장소가 이 값을 변조하는 것을 방지합니다.

    이 설정의 값은 보간됩니다. 즉, `~/<path>`는 홈 디렉터리를 기준으로 한 경로로 확장되고, `%`(`prefix`)`/<path>`는 Git의 (런타임) 접두사를 기준으로 한 경로로 확장됩니다.

    이 보안 검사를 완전히 해제하려면 `safe.directory`를 문자열 `*`로 설정합니다. 그러면 모든 저장소가 `safe.directory` 목록에 디렉터리가 나열된 것처럼 취급됩니다. 시스템 구성에 `safe.directory=*`가 설정되어 있고 이 보호를 다시 활성화하고 싶다면, 안전하다고 판단하는 저장소를 나열하기 전에 빈 값으로 목록을 초기화하세요. 뒤에 `/*`를 붙인 디렉터리를 지정하면 그 디렉터리 아래의 모든 저장소에 대한 접근이 허용됩니다.

    설명한 대로, 기본적으로 Git은 자신, 즉 Git을 실행하는 사용자가 소유한 저장소에만 접근을 허용합니다. 하지만 sudo를 제공하는 Windows 이외의 플랫폼에서 Git이 *root*로 실행 중이면, git은 sudo가 만드는 SUDO_UID 환경 변수를 확인하여 *root*의 id에 더해 그 값으로 기록된 uid에 대한 접근도 허용합니다. 이는 설치 중의 일반적인 절차인 "make &amp;&amp; sudo make install"을 쉽게 수행할 수 있게 하기 위한 것입니다. *sudo* 아래에서 실행되는 git 프로세스는 *root*로 실행되지만, *sudo* 명령은 원래 사용자의 id를 기록하기 위해 환경 변수를 내보냅니다. 이를 원하지 않고 git이 root가 소유한 저장소만 신뢰하기를 원한다면, git을 호출하기 전에 root의 환경에서 `SUDO_UID` 변수를 제거하면 됩니다.

`sendemail.identity`

:   구성 ID(identity)입니다. 주어지면 `sendemail.<identity>` 하위 섹션의 값이 `sendemail` 섹션의 값보다 우선합니다. 기본 ID는 `sendemail.identity`의 값입니다.

`sendemail.smtpEncryption`

:   설명은 [git-send-email(1)](git-send-email.md)을 참고하세요. 이 설정은 `identity` 메커니즘의 적용을 받지 않습니다.

`sendemail.smtpSSLCertPath`

:   ca-certificates의 경로(디렉터리 또는 단일 파일)입니다. 인증서 검증을 비활성화하려면 빈 문자열로 설정합니다.

`sendemail.smtpSSLClientCert`

:   서버가 요청할 경우 제시할 클라이언트 인증서 파일의 경로입니다. 서버가 클라이언트 인증서를 검증하도록 설정되어 있을 때 필수입니다. 해당 개인 키가 파일에 포함되어 있지 않으면 `sendemail.smtpSSLClientKey` 또는 `--smtp-ssl-client-key` 옵션으로 제공해야 합니다.

`sendemail.smtpSSLClientKey`

:   클라이언트 인증서에 해당하는 클라이언트 개인 키 파일의 경로입니다. 잘못된 구성을 피하기 위해 이 구성은 `sendemail.smtpSSLClientCert` 또는 `--smtp-ssl-client-cert` 옵션과 함께 사용해야 합니다. 클라이언트 키가 클라이언트 인증서에 포함되어 있으면 개인 키의 선택은 인증서의 형식에 따라 달라집니다. 자세한 내용은 <https://metacpan.org/pod/IO::Socket::SSL>을 방문하세요.

`sendemail.<identity>.<config>`

:   아래에 나오는 `sendemail.<config>` 매개변수의 ID별 버전으로, 명령줄이나 `sendemail.identity`를 통해 이 ID가 선택되면 그 매개변수들보다 우선합니다.

`sendemail.multiEdit`

:   `true`(기본값)이면 편집해야 하는 파일(`--annotate`를 사용할 때의 패치와 `--compose`를 사용할 때의 요약)을 편집하기 위해 편집기 인스턴스를 하나만 띄웁니다. `false`이면 파일을 하나씩 차례로 편집하며, 매번 새 편집기를 띄웁니다.

`sendemail.confirm`

:   보내기 전에 확인할지에 대한 기본값을 설정합니다. `always`, `never`, `cc`, `compose`, `auto` 중 하나여야 합니다. 이 값들의 의미는 [git-send-email(1)](git-send-email.md) 문서의 `--confirm`을 참고하세요.

`sendemail.mailmap`

:   `true`이면 [git-send-email(1)](git-send-email.md)이 `--mailmap`을 가정하게 하고, 그렇지 않으면 `--no-mailmap`을 가정하게 합니다. 기본값은 `False`입니다.

`sendemail.mailmap.file`

:   [git-send-email(1)](git-send-email.md) 전용 보강 mailmap 파일의 위치입니다. 기본 mailmap과 `mailmap.file`이 먼저 로드됩니다. 따라서 이 파일의 항목이 기본 mailmap 위치의 항목보다 우선합니다. [gitmailmap(5)](gitmailmap.md)을 참고하세요.

`sendemail.mailmap.blob`

:   `sendemail.mailmap.file`과 같지만 값을 저장소 안의 블롭에 대한 참조로 간주합니다. `sendemail.mailmap.file`의 항목이 여기의 항목보다 우선합니다. [gitmailmap(5)](gitmailmap.md)을 참고하세요.

`sendemail.aliasesFile`

:   긴 이메일 주소를 입력하지 않으려면 이 값이 하나 이상의 이메일 별칭 파일을 가리키게 하세요. `sendemail.aliasFileType`도 함께 제공해야 합니다.

`sendemail.aliasFileType`

:   `sendemail.aliasesFile`에 지정된 파일의 형식입니다. `mutt`, `mailrc`, `pine`, `elm`, `gnus`, `sendmail` 중 하나여야 합니다.

    각 형식의 별칭 파일이 어떤 모습인지는 같은 이름의 이메일 프로그램 문서에서 확인할 수 있습니다. 표준 형식과의 차이점과 제한 사항은 아래에 설명되어 있습니다.

    `sendmail`

    :   - 따옴표로 묶인 별칭과 따옴표로 묶인 주소는 지원되지 않습니다. " 기호가 포함된 줄은 무시됩니다.
        - 파일(`/path/name`)이나 파이프(|`command`)로의 리디렉션은 지원되지 않습니다.
        - 파일 포함(`:include: /path/name`)은 지원되지 않습니다.
        - 명시적으로 지원되지 않는 구성 요소와 파서가 인식하지 못하는 그 밖의 줄에 대해서는 표준 오류 출력에 경고가 출력됩니다.

`sendemail.annotate`
`sendemail.bcc`
`sendemail.cc`
`sendemail.ccCmd`
`sendemail.chainReplyTo`
`sendemail.envelopeSender`
`sendemail.from`
`sendemail.headerCmd`
`sendemail.signedOffByCc`
`sendemail.smtpPass`
`sendemail.suppressCc`
`sendemail.suppressFrom`
`sendemail.to`
`sendemail.toCmd`
`sendemail.smtpDomain`
`sendemail.smtpServer`
`sendemail.smtpServerPort`
`sendemail.smtpServerOption`
`sendemail.smtpUser`
`sendemail.imapSentFolder`
`sendemail.useImapOnly`
`sendemail.thread`
`sendemail.transferEncoding`
`sendemail.validate`
`sendemail.xmailer`

:   이 구성 변수들은 모두 [git-send-email(1)](git-send-email.md) 명령줄 옵션의 기본값을 제공합니다. 자세한 내용은 해당 문서를 참고하세요.

`sendemail.outlookidfix`

:   `true`이면 [git-send-email(1)](git-send-email.md)이 `--outlook-id-fix`를 가정하게 하고, `false`이면 `--no-outlook-id-fix`를 가정하게 합니다. 지정하지 않으면 `--outlook-id-fix`가 지정되지 않은 것과 같은 방식으로 동작합니다.

`sendemail.signedOffCc` (사용 중단)

:   `sendemail.signedOffByCc`의 사용 중단된 별칭입니다.

`sendemail.smtpBatchSize`

:   연결당 보낼 메시지의 수로, 그 이후에는 다시 로그인합니다. 값이 `0`이거나 정의되지 않으면 모든 메시지를 하나의 연결로 보냅니다. [git-send-email(1)](git-send-email.md)의 `--batch-size` 옵션도 참고하세요.

`sendemail.smtpReloginDelay`

:   smtp 서버에 다시 연결하기 전에 기다릴 시간(초)입니다. [git-send-email(1)](git-send-email.md)의 `--relogin-delay` 옵션도 참고하세요.

`sendemail.forbidSendmailVariables`

:   흔한 구성 실수를 피하기 위해 [git-send-email(1)](git-send-email.md)은 `sendmail`에 대한 구성 옵션이 하나라도 있으면 경고와 함께 중단됩니다. 이 검사를 우회하려면 이 변수를 설정하세요.

sequence.editor

:   `git rebase -i`가 리베이스 지시 파일을 편집하는 데 사용하는 텍스트 편집기입니다. 이 값은 사용될 때 셸이 해석하도록 되어 있습니다. `GIT_SEQUENCE_EDITOR` 환경 변수로 재정의할 수 있습니다. 구성하지 않으면 기본 커밋 메시지 편집기가 대신 사용됩니다.

showBranch.default

:   [git-show-branch(1)](git-show-branch.md)의 기본 브랜치 집합입니다. [git-show-branch(1)](git-show-branch.md)를 참고하세요.

sideband.allowControlCharacters

:   기본적으로 사이드밴드(sideband)를 통해 전달되는 제어 문자는 ANSI 색상 시퀀스를 제외하고 마스킹됩니다. 이는 원치 않을 수 있는 ANSI 이스케이프 시퀀스가 터미널로 전송되는 것을 방지합니다. 이 동작을 재정의하려면 이 구성 설정을 사용하세요(값은 다음 키워드를 쉼표로 구분한 목록일 수 있습니다).

    `color`

    :   ANSI 색상 시퀀스, 줄 바꿈, 수평 탭을 허용하고 그 밖의 모든 제어 문자는 마스킹합니다. 이것이 기본값입니다.

    `cursor`

    :   커서를 이동하는 제어 시퀀스를 허용합니다. 기본적으로 비활성화되어 있습니다.

    `erase`

    :   문자를 지우는 제어 시퀀스를 허용합니다. 기본적으로 비활성화되어 있습니다.

    `false`

    :   줄 바꿈과 수평 탭을 제외한 모든 제어 문자를 마스킹합니다.

    `true`

    :   모든 제어 문자가 터미널로 전송되도록 허용합니다.

sideband.&lt;url&gt;.\*

:   `sideband.*` 옵션을 특정 URL에 선택적으로 적용합니다. `http.<url>.*` 설정과 동일한 URL 일치 논리가 적용됩니다.

sparse.expectFilesOutsideOfPatterns

:   일반적으로 희소 체크아웃에서는 어떤 희소성 패턴과도 일치하지 않는 파일이 인덱스에서 SKIP_WORKTREE 비트로 표시되고 작업 트리에는 없습니다. 그래서 Git은 보통 SKIP_WORKTREE 비트가 있는 파일이 예상과 달리 실제로 작업 트리에 존재하는지 확인합니다. 그런 파일을 찾으면 Git은 관련 SKIP_WORKTREE 비트를 지워 해당 경로가 존재하는 것으로 표시합니다. 이 옵션을 사용하면 이렇게 건너뛰기로 표시되었지만 존재하는 파일이 예상된 것임을 Git에 알리고 확인을 중지하게 할 수 있습니다.

    기본값은 `false`이며, 이 경우 Git은 인덱스와 작업 트리의 파일 목록이 서로 어긋난 상태에서 자동으로 복구할 수 있습니다.

    어떤 외부 요소가 작업 트리 파일의 존재 여부와 희소성 패턴 사이의 일관성을 유지하는 책임을 Git에서 덜어 주는 환경이라면 이 값을 `true`로 설정하세요. 예를 들어 접근 패턴을 기반으로 작업 트리와 희소성 패턴을 최신 상태로 유지하는 견고한 메커니즘을 갖춘, Git을 인식하는 가상 파일 시스템이 있는 경우입니다.

    이 설정과 관계없이 Git은 희소 체크아웃이 활성화되어 있지 않으면 건너뛰기로 표시되었지만 존재하는 파일을 확인하지 않으므로, 이 구성 옵션은 `core.sparseCheckout`이 `true`가 아니면 효과가 없습니다.

splitIndex.maxPercentChange

:   분할 인덱스 기능을 사용할 때, 새 공유 인덱스를 쓰기 전까지 분할 인덱스와 공유 인덱스의 전체 항목 수 대비 분할 인덱스가 포함할 수 있는 항목의 비율을 지정합니다. 값은 0과 100 사이여야 합니다. 값이 0이면 새 공유 인덱스를 항상 쓰고, 100이면 새 공유 인덱스를 절대 쓰지 않습니다. 기본값은 20이므로, 분할 인덱스의 항목 수가 전체 항목 수의 20퍼센트를 초과하게 되면 새 공유 인덱스를 씁니다. [git-update-index(1)](git-update-index.md)를 참고하세요.

splitIndex.sharedIndexExpire

:   분할 인덱스 기능을 사용할 때, 이 변수가 지정하는 시간 이후로 수정되지 않은 공유 인덱스 파일은 새 공유 인덱스 파일이 만들어질 때 제거됩니다. 값 "now"는 모든 항목을 즉시 만료시키고, "never"는 만료를 완전히 억제합니다. 기본값은 "2.weeks.ago"입니다. 공유 인덱스 파일은 그것을 기반으로 새 분할 인덱스 파일이 만들어지거나 그것에서 읽힐 때마다 (만료 목적상) 수정된 것으로 간주됩니다. [git-update-index(1)](git-update-index.md)를 참고하세요.

ssh.variant

:   기본적으로 Git은 구성된 SSH 명령(환경 변수 `GIT_SSH` 또는 `GIT_SSH_COMMAND`나 구성 설정 `core.sshCommand`로 구성)의 기본 이름(basename)을 바탕으로 사용할 명령줄 인수를 결정합니다. 기본 이름을 인식할 수 없으면 Git은 먼저 구성된 SSH 명령을 `-G`(구성 출력) 옵션으로 호출하여 OpenSSH 옵션의 지원 여부를 감지하려고 시도하고, 이후 (성공하면) OpenSSH 옵션을 사용하거나 (실패하면) 호스트와 원격 명령 외에는 어떤 옵션도 사용하지 않습니다.

    구성 변수 `ssh.variant`를 설정하여 이 감지를 재정의할 수 있습니다. 유효한 값은 `ssh`(OpenSSH 옵션 사용), `plink`, `putty`, `tortoiseplink`, `simple`(호스트와 원격 명령 외에 옵션 없음)입니다. 기본 자동 감지는 `auto` 값을 사용하여 명시적으로 요청할 수 있습니다. 그 밖의 값은 `ssh`로 취급됩니다. 이 설정은 환경 변수 `GIT_SSH_VARIANT`로도 재정의할 수 있습니다.

    현재 각 변형에 사용되는 명령줄 매개변수는 다음과 같습니다.

    - `ssh` - [-p port] [-4] [-6] [-o option] [username@]host command
    - `simple` - [username@]host command
    - `plink` 또는 `putty` - [-P port] [-4] [-6] [username@]host command
    - `tortoiseplink` - [-P port] [-4] [-6] -batch [username@]host command

    `simple` 변형을 제외하면, git에 새 기능이 추가됨에 따라 명령줄 매개변수가 바뀔 가능성이 높습니다.

`stash.index`

:   true로 설정하면 `git stash apply`와 `git stash pop`이 `--index`가 제공된 것처럼 동작합니다. 기본값은 false입니다. [git-stash(1)](git-stash.md)의 설명을 참고하세요.

    이는 [git-merge(1)](git-merge.md), [git-rebase(1)](git-rebase.md), [git-pull(1)](git-pull.md) 같은 명령에서 `--autostash`를 통해 [git-stash(1)](git-stash.md)를 호출하는 경우에도 영향을 줍니다.

`stash.showIncludeUntracked`

:   true로 설정하면 `git stash show` 명령이 스태시 항목의 추적되지 않는 파일을 표시합니다. 기본값은 false입니다. [git-stash(1)](git-stash.md)의 'show' 명령 설명을 참고하세요.

`stash.showPatch`

:   true로 설정하면 옵션 없는 `git stash show` 명령이 스태시 항목을 패치 형식으로 표시합니다. 기본값은 false입니다. [git-stash(1)](git-stash.md)의 'show' 명령 설명을 참고하세요.

`stash.showStat`

:   true로 설정하면 옵션 없는 `git stash show` 명령이 스태시 항목의 diffstat을 표시합니다. 기본값은 true입니다. [git-stash(1)](git-stash.md)의 'show' 명령 설명을 참고하세요.

status.relativePaths

:   기본적으로 [git-status(1)](git-status.md)는 현재 디렉터리를 기준으로 한 경로를 표시합니다. 이 변수를 `false`로 설정하면 저장소 루트를 기준으로 한 경로를 표시합니다(v1.5.4 이전 Git의 기본 동작이었습니다).

status.short

:   true로 설정하면 [git-status(1)](git-status.md)에서 --short를 기본으로 활성화합니다. --no-short 옵션이 이 변수보다 우선합니다.

status.branch

:   true로 설정하면 [git-status(1)](git-status.md)에서 --branch를 기본으로 활성화합니다. --no-branch 옵션이 이 변수보다 우선합니다.

status.aheadBehind

:   porcelain이 아닌 상태 형식에 대해 [git-status(1)](git-status.md)에서 기본적으로 true로 설정하면 `--ahead-behind`를, false로 설정하면 `--no-ahead-behind`를 활성화합니다. 기본값은 true입니다.

status.compareBranches

:   [git-status(1)](git-status.md)에서 사용할 브랜치 비교 지정자를 공백으로 구분한 목록입니다. 현재 `@{upstream}`과 `@{push}`만 지원됩니다. 이들은 현재 브랜치에 대해 `branch@{upstream}`과 `branch@{push}`로 해석됩니다.

    설정하지 않으면 기본 동작은 `@{upstream}`과 동등하며, 구성된 업스트림 추적 브랜치와 비교합니다.

    항목은 구성에 나타나는 순서대로 표시됩니다. 같은 참조로 해석되는 중복 항목은 처음 나온 이후에는 억제되므로, `@{push} @{upstream} @{push}`는 최대 두 개의 비교를 표시합니다. `@{upstream}`과 `@{push}`가 같은 원격 추적 브랜치로 해석되면 비교는 하나만 표시됩니다.

    예:

    ```text
    [status]
            compareBranches = @{upstream} @{push}
    ```

    이렇게 하면 현재 브랜치에 대해 구성된 업스트림 추적 브랜치와 푸시 추적 브랜치 모두와의 비교가 표시됩니다.

status.displayCommentPrefix

:   true로 설정하면 [git-status(1)](git-status.md)가 각 출력 줄 앞에 주석 접두사(`core.commentChar`, 즉 기본적으로 #로 시작)를 삽입합니다. 이는 Git 1.8.4 및 이전 버전의 [git-status(1)](git-status.md) 동작이었습니다. 기본값은 false입니다.

status.renameLimit

:   [git-status(1)](git-status.md)와 [git-commit(1)](git-commit.md)에서 이름 변경 감지를 수행할 때 고려할 파일 수입니다. 기본값은 diff.renameLimit의 값입니다.

status.renames

:   [git-status(1)](git-status.md)와 [git-commit(1)](git-commit.md)에서 Git이 이름 변경을 감지할지와 어떻게 감지할지를 지정합니다. "false"로 설정하면 이름 변경 감지가 비활성화됩니다. "true"로 설정하면 기본적인 이름 변경 감지가 활성화됩니다. "copies" 또는 "copy"로 설정하면 Git이 복사도 감지합니다. 기본값은 diff.renames의 값입니다.

status.showStash

:   true로 설정하면 [git-status(1)](git-status.md)가 현재 스태시에 보관된 항목의 수를 표시합니다. 기본값은 false입니다.

status.showUntrackedFiles

:   기본적으로 [git-status(1)](git-status.md)와 [git-commit(1)](git-commit.md)은 현재 Git이 추적하지 않는 파일을 표시합니다. 추적되지 않는 파일만 들어 있는 디렉터리는 디렉터리 이름만 표시됩니다. 추적되지 않는 파일을 표시한다는 것은 Git이 저장소 전체의 모든 파일에 lstat()을 호출해야 한다는 뜻이며, 일부 시스템에서는 느릴 수 있습니다. 그래서 이 변수는 명령이 추적되지 않는 파일을 표시하는 방식을 제어합니다. 가능한 값은 다음과 같습니다.

    - `no` - 추적되지 않는 파일을 표시하지 않습니다.
    - `normal` - 추적되지 않는 파일과 디렉터리를 표시합니다.
    - `all` - 추적되지 않는 디렉터리 안의 개별 파일도 표시합니다.

    이 변수를 지정하지 않으면 기본값은 *normal*입니다. 불리언 값 `true`의 일반적인 모든 표기는 `normal`로, `false`는 `no`로 간주됩니다. 이 변수는 [git-status(1)](git-status.md)와 [git-commit(1)](git-commit.md)의 -u|--untracked-files 옵션으로 재정의할 수 있습니다.

status.submoduleSummary

:   기본값은 false입니다. 0이 아닌 숫자 또는 true(-1 또는 무제한과 동일)로 설정하면 서브모듈 요약이 활성화되어 수정된 서브모듈의 커밋 요약이 표시됩니다([git-submodule(1)](git-submodule.md)의 --summary-limit 옵션 참고). `diff.ignoreSubmodules`가 *all*로 설정되어 있으면 모든 서브모듈에 대해, 그렇지 않으면 `submodule.<name>.ignore=all`인 서브모듈에 대해서만 요약 출력 명령이 억제됩니다. 이 규칙의 유일한 예외는 status와 commit이 스테이징된 서브모듈 변경을 표시한다는 것입니다. 무시된 서브모듈의 요약도 보려면 --ignore-submodules=dirty 명령줄 옵션을 사용하거나, 비슷한 출력을 표시하지만 이 설정들을 따르지 않는 *git submodule summary* 명령을 사용할 수 있습니다.

submodule.&lt;name&gt;.url

:   서브모듈의 URL입니다. 이 변수는 *git submodule init*을 통해 .gitmodules 파일에서 git 구성으로 복사됩니다. 사용자는 *git submodule update*로 서브모듈을 가져오기 전에 구성된 URL을 변경할 수 있습니다. submodule.&lt;name&gt;.active와 submodule.active가 모두 설정되어 있지 않으면, 이 변수의 존재 여부가 서브모듈이 git 명령의 관심 대상인지 나타내는 대체 수단으로 사용됩니다. 자세한 내용은 [git-submodule(1)](git-submodule.md)과 [gitmodules(5)](gitmodules.md)를 참고하세요.

submodule.&lt;name&gt;.update

:   *git submodule update*로 서브모듈을 업데이트하는 방법입니다. 영향을 받는 명령은 이것뿐이며, *git checkout --recurse-submodules* 같은 다른 명령은 영향을 받지 않습니다. 이 변수는 *git submodule*이 서브모듈과 상호작용하는 유일한 명령이었던 시절의 역사적 이유로 존재합니다. `submodule.active`나 `pull.rebase` 같은 설정이 더 구체적입니다. `git submodule init`이 [gitmodules(5)](gitmodules.md) 파일을 바탕으로 값을 채웁니다. [git-submodule(1)](git-submodule.md)의 *update* 명령 설명을 참고하세요.

submodule.&lt;name&gt;.branch

:   `git submodule update --remote`가 사용하는, 서브모듈의 원격 브랜치 이름입니다. `.gitmodules` 파일에 있는 값을 재정의하려면 이 옵션을 설정하세요. 자세한 내용은 [git-submodule(1)](git-submodule.md)과 [gitmodules(5)](gitmodules.md)를 참고하세요.

submodule.&lt;name&gt;.fetchRecurseSubmodules

:   이 옵션은 이 서브모듈의 재귀적 페치를 제어하는 데 사용할 수 있습니다. "git fetch"와 "git pull"에 명령줄 옵션 --[no-]recurse-submodules를 사용하여 재정의할 수 있습니다. 이 설정은 [gitmodules(5)](gitmodules.md) 파일의 설정을 재정의합니다.

submodule.&lt;name&gt;.ignore

:   "git status"와 diff 계열이 어떤 상황에서 서브모듈을 수정된 것으로 표시할지 정의합니다. "all"로 설정하면 서브모듈을 절대 수정된 것으로 간주하지 않습니다. 그래도 --force 옵션을 사용하여 스테이징할 수 있으며, 그러면 status 출력에 나타납니다. "dirty"로 설정하면 서브모듈 작업 트리의 모든 변경을 무시하고, 서브모듈의 HEAD와 상위 프로젝트에 기록된 커밋 사이의 차이만 고려합니다. "untracked"는 추가로 작업 트리에 수정된 추적 파일이 있는 서브모듈이 나타나게 합니다. "none"(기본값)으로 설정하면 작업 트리에 추적되지 않는 파일이 있는 서브모듈도 변경된 것으로 표시합니다. 이 설정은 이 서브모듈에 대해 .gitmodules에 지정된 설정을 재정의하며, 두 설정 모두 명령줄에서 "--ignore-submodules" 옵션을 사용하여 재정의할 수 있습니다. *git submodule* 명령은 이 설정의 영향을 받지 않습니다.

submodule.&lt;name&gt;.active

:   서브모듈이 git 명령의 관심 대상인지 나타내는 불리언 값입니다. 이 구성 옵션은 submodule.active 구성 옵션보다 우선합니다. 자세한 내용은 [gitsubmodules(7)](gitsubmodules.md)을 참고하세요.

submodule.&lt;name&gt;.gitdir

:   서브모듈 &lt;name&gt;의 gitdir 경로를 설정합니다. 이 구성은 `extensions.submodulePathConfig`가 활성화되어 있을 때 적용되며, 그렇지 않으면 효과가 없습니다. 활성화되면 이 구성이 서브모듈 gitdir 경로의 단일 기준(single source of truth)이 되며, 누락되면 Git에서 오류가 발생합니다. 자세한 내용은 [git-config(1)](#)을 참고하세요.

submodule.active

:   서브모듈이 git 명령의 관심 대상인지 결정하기 위해 서브모듈의 경로와 비교하는 데 사용하는 pathspec을 담은 반복 필드입니다. 자세한 내용은 [gitsubmodules(7)](gitsubmodules.md)을 참고하세요.

submodule.recurse

:   명령이 `--recurse-submodules` 옵션을 기본으로 활성화해야 하는지 나타내는 불리언입니다. 기본값은 false입니다.

    true로 설정한 경우 `--no-recurse-submodules` 옵션으로 비활성화할 수 있습니다. 이 옵션이 없는 일부 Git 명령이 `submodule.recurse`의 영향을 받는 위 명령 중 일부를 호출할 수 있습니다. 예를 들어 `git remote update`는 `git fetch`를 호출하지만 `--no-recurse-submodules` 옵션이 없습니다. 이러한 명령의 경우 `git -c submodule.recurse=0`을 사용하여 구성 값을 일시적으로 변경하는 것이 해결 방법입니다.

    다음 목록은 `--recurse-submodules`를 받는 명령과 이 설정이 해당 명령을 지원하는지 여부를 보여 줍니다.

    - `checkout`, `fetch`, `grep`, `pull`, `push`, `read-tree`, `reset`, `restore`, `switch`는 항상 지원됩니다.
    - `clone`과 `ls-files`는 지원되지 않습니다.
    - `branch`는 `submodule.propagateBranches`가 활성화된 경우에만 지원됩니다.

submodule.propagateBranches

:   [실험적] `--recurse-submodules` 또는 `submodule.recurse=true`를 사용할 때 브랜치 지원을 활성화하는 불리언입니다. 활성화하면 특정 명령이 `--recurse-submodules`를 받게 되고, 이미 `--recurse-submodules`를 받는 특정 명령은 이제 브랜치를 고려합니다. 기본값은 false입니다.

submodule.fetchJobs

:   동시에 페치/클론할 서브모듈의 수를 지정합니다. 양의 정수는 최대 그 수만큼의 서브모듈을 병렬로 페치할 수 있게 합니다. 값 0은 합리적인 기본값을 사용합니다. 설정하지 않으면 기본값은 1입니다.

submodule.alternateLocation

:   서브모듈을 클론할 때 서브모듈이 대체 저장소(alternates)를 얻는 방법을 지정합니다. 가능한 값은 `no`, `superproject`입니다. 기본적으로 `no`가 가정되며, 이는 참조를 추가하지 않습니다. 값을 `superproject`로 설정하면 클론할 서브모듈은 상위 프로젝트의 대체 저장소를 기준으로 자신의 대체 저장소 위치를 계산합니다.

submodule.alternateErrorStrategy

:   `submodule.alternateLocation`을 통해 계산된 서브모듈 대체 저장소의 오류를 어떻게 처리할지 지정합니다. 가능한 값은 `ignore`, `info`, `die`입니다. 기본값은 `die`입니다. `ignore` 또는 `info`로 설정된 상태에서 계산된 대체 저장소에 오류가 있으면, 대체 저장소가 지정되지 않은 것처럼 클론이 진행됩니다.

`tag.forceSignAnnotated`

:   생성되는 주석 태그에 GPG 서명을 할지 지정하는 불리언입니다. 명령줄에 `--annotate`가 지정되면 이 옵션보다 우선합니다.

`tag.sort`

:   이 변수는 [git-tag(1)](git-tag.md)가 표시하는 태그의 정렬 순서를 제어합니다. `--sort=<value>` 옵션이 제공되지 않으면 이 변수의 값이 기본값으로 사용됩니다.

`tag.gpgSign`

:   모든 태그에 GPG 서명을 할지 지정하는 불리언입니다. 자동화된 스크립트에서 실행할 때 이 옵션을 사용하면 많은 수의 태그에 서명하게 될 수 있습니다. 따라서 GPG 암호 구문을 여러 번 입력하지 않도록 에이전트를 사용하는 것이 편리합니다. 이 옵션은 `-u <keyid>` 또는 `--local-user=<keyid>` 옵션으로 활성화된 태그 서명 동작에는 영향을 주지 않습니다.

tar.umask

:   이 변수는 tar 아카이브 항목의 권한 비트를 제한하는 데 사용할 수 있습니다. 기본값은 0002이며, 기타 사용자(world) 쓰기 비트를 끕니다. 특수 값 "user"는 아카이브를 만드는 사용자의 umask를 대신 사용함을 나타냅니다. umask(2)와 [git-archive(1)](git-archive.md)를 참고하세요.

Trace2 구성 설정은 시스템 및 전역 구성 파일에서만 읽습니다. 저장소 로컬 및 워크트리 구성 파일과 `-c` 명령줄 인수는 적용되지 않습니다.

trace2.normalTarget

:   이 변수는 일반(normal) 대상의 목적지를 제어합니다. `GIT_TRACE2` 환경 변수로 재정의할 수 있습니다. 다음 표는 가능한 값을 보여 줍니다.

trace2.perfTarget

:   이 변수는 성능(performance) 대상의 목적지를 제어합니다. `GIT_TRACE2_PERF` 환경 변수로 재정의할 수 있습니다. 다음 표는 가능한 값을 보여 줍니다.

trace2.eventTarget

:   이 변수는 이벤트(event) 대상의 목적지를 제어합니다. `GIT_TRACE2_EVENT` 환경 변수로 재정의할 수 있습니다. 다음 표는 가능한 값을 보여 줍니다.

    - `0` 또는 `false` - 대상을 비활성화합니다.
    - `1` 또는 `true` - `STDERR`에 씁니다.
    - [`2-9`] - 이미 열린 파일 디스크립터에 씁니다.
    - `<absolute-pathname>` - 추가(append) 모드로 파일에 씁니다. 대상이 이미 존재하고 디렉터리이면 추적은 주어진 디렉터리 아래의 파일(프로세스당 하나)에 쓰입니다.
    - `af_unix:[<socket-type>:]<absolute-pathname>` - Unix 도메인 소켓에 씁니다(지원하는 플랫폼에서). 소켓 유형은 `stream` 또는 `dgram`일 수 있으며, 생략하면 Git은 둘 다 시도합니다.

trace2.normalBrief

:   불리언입니다. true이면 일반 출력에서 `time`, `filename`, `line` 필드가 생략됩니다. `GIT_TRACE2_BRIEF` 환경 변수로 재정의할 수 있습니다. 기본값은 false입니다.

trace2.perfBrief

:   불리언입니다. true이면 PERF 출력에서 `time`, `filename`, `line` 필드가 생략됩니다. `GIT_TRACE2_PERF_BRIEF` 환경 변수로 재정의할 수 있습니다. 기본값은 false입니다.

trace2.eventBrief

:   불리언입니다. true이면 이벤트 출력에서 `time`, `filename`, `line` 필드가 생략됩니다. `GIT_TRACE2_EVENT_BRIEF` 환경 변수로 재정의할 수 있습니다. 기본값은 false입니다.

trace2.eventNesting

:   정수입니다. 이벤트 출력에서 중첩 영역의 원하는 깊이를 지정합니다. 이 값보다 깊은 영역은 생략됩니다. `GIT_TRACE2_EVENT_NESTING` 환경 변수로 재정의할 수 있습니다. 기본값은 2입니다.

trace2.configParams

:   trace2 출력에 기록해야 하는 "중요한" 구성 설정의 패턴을 쉼표로 구분한 목록입니다. 예를 들어 `core.*,remote.*.url`은 trace2 출력에 구성된 각 원격 저장소를 나열하는 이벤트가 포함되게 합니다. `GIT_TRACE2_CONFIG_PARAMS` 환경 변수로 재정의할 수 있습니다. 기본적으로 설정되어 있지 않습니다.

trace2.envVars

:   trace2 출력에 기록해야 하는 "중요한" 환경 변수를 쉼표로 구분한 목록입니다. 예를 들어 `GIT_HTTP_USER_AGENT,GIT_CONFIG`는 trace2 출력에 HTTP 사용자 에이전트의 재정의와 Git 구성 파일의 위치를 나열하는 이벤트가 포함되게 합니다(설정된 것이 있다고 가정할 때). `GIT_TRACE2_ENV_VARS` 환경 변수로 재정의할 수 있습니다. 기본적으로 설정되어 있지 않습니다.

trace2.destinationDebug

:   불리언입니다. true이면 추적 대상 목적지를 쓰기용으로 열 수 없을 때 Git이 오류 메시지를 출력합니다. 기본적으로 이러한 오류는 억제되고 추적은 조용히 비활성화됩니다. `GIT_TRACE2_DST_DEBUG` 환경 변수로 재정의할 수 있습니다.

trace2.maxFiles

:   정수입니다. 대상 디렉터리에 추적 파일을 쓸 때, 파일 수가 이 값을 초과하게 되면 추가 추적을 쓰지 않습니다. 대신 이 디렉터리에 대한 이후의 추적을 막는 감시(sentinel) 파일을 씁니다. 기본값은 0이며, 이 검사를 비활성화합니다.

`trailer.separators`

:   이 옵션은 어떤 문자를 트레일러 구분자로 인식할지 알려 줍니다. 기본적으로 `:`만 트레일러 구분자로 인식되지만, 다른 git 명령과의 호환성을 위해 명령줄에서는 `=`가 항상 허용됩니다.

    이 옵션으로 주어진 첫 번째 문자는 해당 트레일러의 구성에 다른 구분자가 지정되지 않았을 때 사용되는 기본 문자가 됩니다.

    예를 들어 이 옵션의 값이 `%=$`이면, `<sep>`가 `%`, `=` 또는 `$`를 포함하고 그 뒤에 공백이 오는 *&lt;key&gt;&lt;sep&gt;&lt;value&gt;* 형식의 줄만 트레일러로 간주됩니다. 그리고 `%`가 기본 구분자로 사용되므로, 기본적으로 트레일러는 `<key>% <value>`처럼 나타납니다(키와 값 사이에 퍼센트 기호 하나와 공백 하나가 나타남).

`trailer.where`

:   이 옵션은 새 트레일러를 어디에 추가할지 알려 줍니다.

    `end`(기본값), `start`, `after`, `before`일 수 있습니다.

    `end`이면 각 새 트레일러는 기존 트레일러의 끝에 나타납니다.

    `start`이면 각 새 트레일러는 기존 트레일러의 끝이 아니라 시작 부분에 나타납니다.

    `after`이면 각 새 트레일러는 같은 `<key>`를 가진 마지막 트레일러 바로 뒤에 나타납니다.

    `before`이면 각 새 트레일러는 같은 `<key>`를 가진 첫 번째 트레일러 바로 앞에 나타납니다.

`trailer.ifexists`

:   이 옵션은 입력에 같은 `<key>`를 가진 트레일러가 이미 하나 이상 있을 때 어떤 동작을 수행할지 선택할 수 있게 합니다.

    이 옵션의 유효한 값은 `addIfDifferentNeighbor`(기본값), `addIfDifferent`, `add`, `replace`, `doNothing`입니다.

    `addIfDifferentNeighbor`를 사용하면, 새 트레일러가 추가될 줄의 위나 아래에 같은 (`<key>`, `<value>`) 쌍을 가진 트레일러가 없을 때만 새 트레일러가 추가됩니다.

    `addIfDifferent`를 사용하면, 입력에 같은 (`<key>`, `<value>`) 쌍을 가진 트레일러가 없을 때만 새 트레일러가 추가됩니다.

    `add`를 사용하면, 입력에 같은 (`<key>`, `<value>`) 쌍을 가진 트레일러가 이미 있더라도 새 트레일러가 추가됩니다.

    `replace`를 사용하면, 같은 `<key>`를 가진 기존 트레일러가 삭제되고 새 트레일러가 추가됩니다. 삭제되는 트레일러는 새 트레일러가 추가될 위치에서 가장 가까운 (같은 `<key>`를 가진) 트레일러입니다.

    `doNothing`을 사용하면 아무 작업도 하지 않습니다. 즉, 입력에 같은 `<key>`를 가진 트레일러가 이미 있으면 새 트레일러가 추가되지 않습니다.

`trailer.ifmissing`

:   이 옵션은 입력에 같은 `<key>`를 가진 트레일러가 아직 없을 때 어떤 동작을 수행할지 선택할 수 있게 합니다.

    이 옵션의 유효한 값은 `add`(기본값)와 `doNothing`입니다.

    `add`를 사용하면 새 트레일러가 추가됩니다.

    `doNothing`을 사용하면 아무 작업도 하지 않습니다.

`trailer.<key-alias>.key`

:   `<key>`에 대한 `<key-alias>`를 정의합니다. `<key-alias>`는 `<key>`의 접두사(대소문자 무관)여야 합니다. 예를 들어 `git config trailer.ack.key` "Acked-by"에서 `Acked-by`는 `<key>`이고 `ack`는 `<key-alias>`입니다. 이 구성을 사용하면 명령줄에서 더 긴 `--trailer` "Acked-by:`...`" 대신 "ack" `<key-alias>`를 사용한 더 짧은 `--trailer` "ack:`...`" 호출이 가능합니다.

    `<key>`의 끝에는 구분자와 그 뒤의 공백 문자가 올 수 있습니다. 기본적으로 유효한 구분자는 `:`뿐이지만, `trailer.separators` 구성 변수를 사용하여 변경할 수 있습니다.

    키에 구분자가 있으면 트레일러를 추가할 때 기본 구분자를 재정의합니다.

`trailer.<key-alias>.where`

:   이 옵션은 `trailer.where` 구성 변수와 같은 값을 받으며, 지정한 `<key-alias>`를 가진 트레일러에 대해 해당 옵션이 지정한 내용을 재정의합니다.

`trailer.<key-alias>.ifexists`

:   이 옵션은 `trailer.ifexists` 구성 변수와 같은 값을 받으며, 지정한 `<key-alias>`를 가진 트레일러에 대해 해당 옵션이 지정한 내용을 재정의합니다.

`trailer.<key-alias>.ifmissing`

:   이 옵션은 `trailer.ifmissing` 구성 변수와 같은 값을 받으며, 지정한 `<key-alias>`를 가진 트레일러에 대해 해당 옵션이 지정한 내용을 재정의합니다.

`trailer.<key-alias>.command`

:   `trailer.<key-alias>.cmd`로 대체되어 사용 중단되었습니다. 이 옵션은 지정한 명령에 아무것도 인수로 전달하지 않는다는 점을 제외하면 `trailer.<key-alias>.cmd`와 같은 방식으로 동작합니다. 대신 부분 문자열 `$ARG`의 첫 번째 출현이 인수로 전달되었을 `<value>`로 치환됩니다.

    사용자 명령의 `$ARG`는 한 번만 치환되며, `$ARG`를 치환하는 원래 방식은 안전하지 않습니다.

    같은 `<key-alias>`에 대해 `trailer.<key-alias>.cmd`와 `trailer.<key-alias>.command`가 모두 주어지면 `trailer.<key-alias>.cmd`가 사용되고 `trailer.<key-alias>.command`는 무시됩니다.

`trailer.<key-alias>.cmd`

:   이 옵션을 사용하여 셸 명령을 지정할 수 있습니다. 이 명령은 지정한 `<key-alias>`를 가진 트레일러를 자동으로 추가하기 위해 한 번 호출되고, 이후 `--trailer <key-alias>=<value>` 인수가 지정될 때마다 이 옵션이 만들어 낼 트레일러의 `<value>`를 수정하기 위해 호출됩니다.

    지정한 `<key-alias>`를 가진 트레일러를 추가하기 위해 지정한 명령이 처음 호출될 때의 동작은 [git-interpret-trailers(1)](git-interpret-trailers.md)의 시작 부분에 특수한 `--trailer <key-alias>=<value>` 인수가 추가된 것과 같습니다. 여기서 `<value>`는 명령의 표준 출력에서 앞뒤 공백을 제거한 것입니다.

    명령줄에 `--trailer <key-alias>=<value>` 인수도 전달되면, 같은 `<key-alias>`를 가진 이 인수 각각에 대해 명령이 한 번씩 다시 호출됩니다. 그리고 이 인수들의 `<value>` 부분이 있으면 명령의 첫 번째 인수로 전달됩니다. 이렇게 하면 명령은 `--trailer <key-alias>=<value>` 인수로 전달된 `<value>`에서 계산한 `<value>`를 만들어 낼 수 있습니다.

transfer.connectivityCheck

:   [git-fetch(1)](git-fetch.md)와 [git-receive-pack(1)](git-receive-pack.md) 같은 객체 전송 작업 중에 수행되는 연결성 검사에 사용할 알고리즘을 선택합니다. 연결성 검사는 들어오는 끝에서 도달 가능한 모든 객체가 로컬에 있는지, 또는 부분 클론에서는 프로미서 원격 저장소가 약속한 것인지 검증합니다. 변형은 다음과 같습니다.

    `full` (기본값)

    :   경계 커밋의 전체 객체 폐포를 순회합니다.

    `incremental`

    :   들어오는 커밋의 트리를 부모 트리와 비교(diff)하고 서로 다른 항목으로만 재귀적으로 내려가면서 검증합니다. 들어오는 커밋이 큰 트리 폐포의 작은 일부만 변경할 때 이점이 가장 크며, 들어오는 커밋이 많으면 `full`보다 느릴 수 있습니다. 클론, 빈 저장소로의 푸시, 깊이를 늘리는(deepening) 페치에서는 `full`로 대체됩니다.

    `auto`
    `auto=<cutoff>`

    :   휴리스틱으로 `full`과 `incremental` 중에서 선택합니다. 현재는 들어오는 커밋이 최대 `<cutoff>`개(기본값 1000)이면 `incremental`이 사용되고, 그렇지 않으면 `full`이 사용됩니다. 이 휴리스틱은 향후 버전에서 바뀔 수 있습니다.

    알 수 없는 값은 경고와 함께 `full`로 취급됩니다.

transfer.credentialsInUrl

:   구성된 URL에는 `<protocol>://<user>:<password>@<domain>/<path>` 형식의 평문 자격 증명이 포함될 수 있습니다. ([git-credential(1)](git-credential.md)을 사용하도록) 그러한 구성의 사용을 경고하거나 금지하고 싶을 수 있습니다. 이 설정은 [git-clone(1)](git-clone.md), [git-fetch(1)](git-fetch.md), [git-push(1)](git-push.md)와 구성된 URL을 직접 사용하는 그 밖의 모든 경우에 사용됩니다.

    현재 이 설정은 `remote.<name>.url` 구성의 자격 증명을 감지하는 것으로 제한되며, `remote.<name>.pushurl` 구성의 자격 증명은 감지하지 않습니다.

    예를 들어 다음과 같은 이유로, 의도치 않은 자격 증명 노출을 방지하기 위해 이 설정을 활성화하고 싶을 수 있습니다.

    - git을 실행하는 OS나 시스템이 사용자 이름이나 비밀번호가 저장된 구성 파일의 권한을 구성하는 방법을 제공하지 않거나 허용하지 않을 수 있습니다.
    - 제공하더라도 그러한 데이터를 "저장된 상태(at rest)"로 두면 다른 방식으로 노출될 수 있습니다. 예를 들어 백업 프로세스가 데이터를 다른 시스템으로 복사할 수 있습니다.
    - git 프로그램들은 전체 URL을 명령줄 인수로 서로 전달합니다. 즉, 다른 사용자의 전체 프로세스 목록을 볼 수 있게 허용하는 시스템에서는 자격 증명이 권한 없는 다른 사용자에게 노출됩니다. linux에서는 procfs(5)에 문서화된 "hidepid" 설정으로 이 동작을 구성할 수 있습니다.

        이러한 우려가 해당되지 않는다면 git의 구성 파일에 민감한 데이터를 저장하여 생기는 자격 증명 노출을 걱정할 필요는 아마 없을 것입니다. 이 기능을 사용하려면 `transfer.credentialsInUrl`을 다음 값 중 하나로 설정하세요.

    - `allow`(기본값): Git이 경고 없이 작업을 진행합니다.
    - `warn`: 평문 자격 증명이 있는 URL을 파싱할 때 Git이 `stderr`에 경고 메시지를 씁니다.
    - `die`: 평문 자격 증명이 있는 URL을 파싱할 때 Git이 `stderr`에 실패 메시지를 씁니다.

transfer.fsckObjects

:   `fetch.fsckObjects` 또는 `receive.fsckObjects`가 설정되지 않으면 이 변수의 값이 대신 사용됩니다. 기본값은 false입니다.

    설정하면 형식이 잘못된 객체나 존재하지 않는 객체로의 링크가 있는 경우 페치나 수신이 중단됩니다. 또한 레거시 문제(`fsck.<msg-id>` 참고)와, .`GIT` 디렉터리나 악의적인 `.gitmodules` 파일의 존재 같은 잠재적 보안 문제(자세한 내용은 v2.2.1과 v2.17.1의 릴리스 노트 참고)를 비롯한 여러 다른 문제도 검사합니다. 향후 릴리스에서 다른 정상성 및 보안 검사가 추가될 수 있습니다.

    받는 쪽에서 fsckObjects가 실패하면 해당 객체들은 도달할 수 없게 됩니다. [git-receive-pack(1)](git-receive-pack.md)의 "QUARANTINE ENVIRONMENT"를 참고하세요. 페치 쪽에서는 형식이 잘못된 객체가 대신 저장소에 참조되지 않은 채 남습니다.

    `fetch.fsckObjects` 구현은 격리(quarantine)를 하지 않으므로, `receive.fsckObjects`처럼 객체 저장소를 깨끗하게 유지해 줄 것이라고 의존할 수 없습니다.

    객체는 풀리면서 객체 저장소에 쓰이므로, "fetch"가 실패했는데도 악의적인 객체가 유입된 다음, 이미 객체 저장소에 쓰인 객체는 검사하지 않고 새로 들어오는 객체만 검사하기 때문에 이어지는 "fetch"가 성공하는 경우가 있을 수 있습니다. 이러한 동작의 차이에 의존해서는 안 됩니다. 앞으로는 "fetch"에서도 그러한 객체가 격리될 수 있습니다.

    현재로서는 "push"와 같은 보호를 원하는 신중한 사용자는 격리 환경을 모방할 방법을 찾아야 합니다. 예를 들어 내부 미러의 경우 미러링을 두 단계로 수행합니다. 먼저 신뢰할 수 없는 객체를 페치하고, 그다음 다른 내부 저장소로 두 번째 "push"(격리를 사용함)를 한 뒤 내부 클라이언트가 이 푸시된 저장소를 사용하게 합니다. 또는 내부 페치를 보류했다가 전체 "fsck"가 실행된 후(그리고 그 사이에 새 페치가 없었을 때)에만 허용합니다.

transfer.hideRefs

:   `receive-pack`과 `upload-pack`이 최초 알림에서 어떤 참조를 생략할지 결정하는 데 사용하는 문자열입니다. 여러 접두사 문자열을 지정하려면 정의를 둘 이상 사용하세요. 이 변수의 값에 나열된 계층 아래에 있는 참조는 제외되며, `git push`나 `git fetch`에 응답할 때 숨겨집니다. 이 구성의 프로그램별 버전은 `receive.hideRefs`와 `uploadpack.hideRefs`를 참고하세요.

    참조 이름 앞에 !를 붙여 항목을 부정할 수도 있습니다. 그러면 이전 항목이 숨김으로 표시했더라도 명시적으로 노출됩니다. hideRefs 값이 여러 개 있으면 나중 항목이 앞선 항목을 재정의합니다(그리고 더 구체적인 구성 파일의 항목이 덜 구체적인 것을 재정의합니다).

    네임스페이스를 사용 중이면 각 참조를 `transfer.hiderefs` 패턴과 비교하기 전에 네임스페이스 접두사가 제거됩니다. 제거하기 전의 참조와 일치시키려면 참조 이름 앞에 `^`를 추가합니다. !와 `^`를 결합하는 경우 !를 먼저 지정해야 합니다.

    예를 들어 `transfer.hideRefs`에 `refs/heads/master`가 지정되어 있고 현재 네임스페이스가 `foo`이면, `refs/namespaces/foo/refs/heads/master`가 알림에서 생략됩니다. `uploadpack.allowRefInWant`가 설정되어 있으면 `upload-pack`은 프로토콜 v2 `fetch` 명령의 `want-ref refs/heads/master`를 마치 `refs/namespaces/foo/refs/heads/master`가 존재하지 않는 것처럼 처리합니다. 반면 `receive-pack`은 참조의 이름은 언급하지 않으면서 그 참조가 가리키는 객체 id를 여전히 알립니다(이른바 ".have" 줄).

    참조를 숨기더라도 클라이언트는 [gitnamespaces(7)](gitnamespaces.md) man 페이지의 "SECURITY" 섹션에 설명된 기법으로 대상 객체를 훔칠 수 있을지도 모릅니다. 비공개 데이터는 별도의 저장소에 보관하는 것이 가장 좋습니다.

transfer.unpackLimit

:   `fetch.unpackLimit` 또는 `receive.unpackLimit`이 설정되지 않으면 이 변수의 값이 대신 사용됩니다. 기본값은 100입니다.

transfer.advertiseSID

:   불리언입니다. true이면 클라이언트와 서버 프로세스가 고유한 세션 ID를 원격 상대편에 알립니다. 기본값은 false입니다.

transfer.bundleURI

:   `true`이면 로컬 `git clone` 명령이 원격 서버에 번들 정보를 요청하고(서버가 알리는 경우), Git 프로토콜로 클론을 계속하기 전에 번들을 다운로드합니다. 기본값은 `false`입니다.

transfer.advertiseObjectInfo

:   `true`이면 서버가 `object-info` 기능을 알립니다. 기본값은 false입니다.

uploadarchive.allowUnreachable

:   true이면 클라이언트가 `git archive --remote`를 사용하여 참조 끝에서 도달 가능한지와 관계없이 모든 트리를 요청할 수 있게 합니다. 자세한 내용은 [git-upload-archive(1)](git-upload-archive.md)의 "SECURITY" 섹션에 있는 논의를 참고하세요. 기본값은 `false`입니다.

uploadpack.hideRefs

:   이 변수는 `transfer.hideRefs`와 같지만 `upload-pack`에만 적용됩니다(따라서 페치에만 영향을 주고 푸시에는 영향을 주지 않음). `git fetch`로 숨겨진 참조를 페치하려는 시도는 실패합니다. `uploadpack.allowTipSHA1InWant`도 참고하세요.

uploadpack.allowTipSHA1InWant

:   `uploadpack.hideRefs`가 적용 중일 때, 숨겨진 참조의 끝에 있는 객체를 요청하는 페치 요청을 `upload-pack`이 수락하도록 허용합니다(기본적으로 그러한 요청은 거부됩니다). `uploadpack.hideRefs`도 참고하세요. 이 값이 false이더라도 클라이언트는 [gitnamespaces(7)](gitnamespaces.md) man 페이지의 "SECURITY" 섹션에 설명된 기법으로 객체를 훔칠 수 있을지도 모릅니다. 비공개 데이터는 별도의 저장소에 보관하는 것이 가장 좋습니다.

uploadpack.allowReachableSHA1InWant

:   어떤 참조 끝에서든 도달 가능한 객체를 요청하는 페치 요청을 `upload-pack`이 수락하도록 허용합니다. 하지만 객체 도달 가능성을 계산하는 것은 계산 비용이 많이 듭니다. 기본값은 `false`입니다. 이 값이 false이더라도 클라이언트는 [gitnamespaces(7)](gitnamespaces.md) man 페이지의 "SECURITY" 섹션에 설명된 기법으로 객체를 훔칠 수 있을지도 모릅니다. 비공개 데이터는 별도의 저장소에 보관하는 것이 가장 좋습니다.

uploadpack.allowAnySHA1InWant

:   어떤 객체든 요청하는 페치 요청을 `upload-pack`이 수락하도록 허용합니다. `uploadpack.allowTipSHA1InWant`와 `uploadpack.allowReachableSHA1InWant`를 함께 의미합니다. `true`로 설정하면 둘 다 활성화하고, `false`로 설정하면 둘 다 비활성화합니다. 기본적으로 설정되어 있지 않습니다.

uploadpack.keepAlive

:   `upload-pack`이 `pack-objects`를 시작한 후, `pack-objects`가 팩을 준비하는 동안 조용한 기간이 있을 수 있습니다. 보통은 진행 정보를 출력하지만, 페치에 `--quiet`가 사용되었으면 `pack-objects`는 팩 데이터가 시작될 때까지 아무것도 출력하지 않습니다. 일부 클라이언트와 네트워크는 서버가 멈춘 것으로 간주하고 포기할 수 있습니다. 이 옵션을 설정하면 `upload-pack`이 `uploadpack.keepAlive`초마다 빈 keepalive 패킷을 보냅니다. 이 옵션을 0으로 설정하면 keepalive 패킷을 완전히 비활성화합니다. 기본값은 5초입니다.

uploadpack.packObjectsHook

:   이 옵션을 설정하면, `upload-pack`이 클라이언트를 위한 팩 파일을 만들기 위해 `git pack-objects`를 실행해야 할 때 이 셸 명령을 대신 실행합니다. 대신하지 않았다면 *실행했을* `pack-objects` 명령과 인수(맨 앞의 `git pack-objects` 포함)는 셸 명령 뒤에 덧붙여집니다. 훅의 stdin과 stdout은 `pack-objects` 자체가 실행된 것처럼 취급됩니다. 즉, `upload-pack`은 `pack-objects`로 보낼 입력을 훅에 공급하고, stdout에서 완성된 팩 파일을 기대합니다.

    이 구성 변수는 보호된 구성([SCOPES](#SCOPES) 참고)에 지정된 경우에만 적용됩니다. 이는 신뢰할 수 없는 저장소에서 페치하는 것에 대한 안전 조치입니다.

uploadpack.allowFilter

:   이 옵션을 설정하면 `upload-pack`이 부분 클론과 부분 페치 객체 필터링을 지원합니다.

uploadpackfilter.allow

:   지정되지 않은 객체 필터에 대한 기본값을 제공합니다(아래 구성 변수 참고). `true`로 설정하면 앞으로 추가되는 모든 필터도 활성화됩니다. 기본값은 `true`입니다.

uploadpackfilter.&lt;filter&gt;.allow

:   `<filter>`에 해당하는 객체 필터를 명시적으로 허용하거나 금지합니다. `<filter>`는 `blob:none`, `blob:limit`, `object:type`, `tree`, `sparse:oid`, `combine` 중 하나일 수 있습니다. 결합 필터를 사용하는 경우 `combine`과 중첩된 모든 필터 종류가 허용되어야 합니다. 기본값은 `uploadpackfilter.allow`입니다.

uploadpackfilter.tree.maxDepth

:   `<n>`이 `uploadpackfilter.tree.maxDepth`의 값 이하일 때만 `--filter=tree:<n>`을 허용합니다. 설정하면, 해당 구성 변수가 이미 설정되어 있지 않은 한 `uploadpackfilter.tree.allow=true`도 함께 의미합니다. 설정하지 않으면 효과가 없습니다.

uploadpack.allowRefInWant

:   이 옵션을 설정하면 `upload-pack`이 프로토콜 버전 2 `fetch` 명령의 `ref-in-want` 기능을 지원합니다. 이 기능은 복제 지연 때문에 참조가 가리키는 OID에 대한 관점이 서로 다를 수 있는 부하 분산 서버를 위한 것입니다.

uploadpack.lazyFetchTrusted

:   다중 값 구성 변수로, 각 값은 `upload-pack`이 누락된 객체를 지연 페치하도록 허용된 저장소의 절대 로컬 경로를 지정합니다.

    저장소는 `.git` 파일을 따라가고 심볼릭 링크를 해석한 후의 git 디렉터리로 식별됩니다. 즉, 베어 저장소이면 저장소 자체, 워크트리가 있는 저장소이면 `.git` 디렉터리, 또는 `.git` 파일이 가리키는 디렉터리(예: 저장소가 `--separate-git-dir`로 만들어졌거나 연결된 워크트리인 경우. [git-worktree(1)](git-worktree.md) 참고)입니다. 따라서 `/srv/repo`로 제공되는 베어가 아닌 저장소는 보통 `/srv/repo/.git`으로 허용 목록에 넣어야 합니다. 뒤에 `/*`를 붙인 경로를 지정하면 그 디렉터리 아래의 모든 저장소를 신뢰합니다. 제공되는 모든 저장소를 신뢰하려면 `uploadpack.lazyFetchTrusted`를 문자열 `*`로 설정합니다.

    이 설정의 값은 보간됩니다. 즉, `~/<path>`는 홈 디렉터리를 기준으로 한 경로로 확장되고, `%`(`prefix`)`/<path>`는 Git의 (런타임) 접두사를 기준으로 한 경로로 확장됩니다.

    기본적으로 `upload-pack`은 지연 페치를 거부합니다([git-upload-pack(1)](git-upload-pack.md)의 `GIT_NO_LAZY_FETCH` 환경 변수 설명 참고). 지연 페치를 하면 `git fetch`가 실행되고, 이는 제공되는 저장소의 구성과 훅에 지정된 임의의 명령을 실행할 수 있기 때문입니다. 여기에 저장소를 나열하면 `upload-pack`에 그 저장소를 신뢰한다고 알리게 되므로, 그 저장소에 구성된 프로미서 원격 저장소로부터의 지연 페치가 허용됩니다. 이는 `GIT_NO_LAZY_FETCH`를 `0`으로 설정하는 것과 비슷하지만 일치하는 저장소에만 적용됩니다. 해당 환경 변수와 달리 신뢰가 자식 프로세스에 상속되지 않습니다. 따라서 신뢰하는 저장소가, 예를 들어 로컬 경로나 `file://` URL을 통해 같은 시스템의 `upload-pack`이 제공하는 프로미서 원격 저장소에서 지연 페치를 하는 경우, 그 프로미서 원격 저장소도 여기에 나열되어 있어야만 그곳에서 지연 페치가 허용됩니다. 명시적으로 설정된 `GIT_NO_LAZY_FETCH`는 이 설정보다 우선합니다.

    이 설정은 클라이언트가 "promisor-remote" 프로토콜 v2 기능([gitprotocol-v2(5)](gitprotocol-v2.md) 참고)을 사용하여 수락한 프로미서 원격 저장소뿐 아니라, 제공되는 저장소에 구성된 모든 프로미서 원격 저장소로부터의 지연 페치를 허용합니다. 제공되는 저장소는 구성을 포함하여 전체로서 신뢰되므로, 그 저장소가 구성하는 프로미서 원격 저장소도 신뢰됩니다. 신뢰하는 저장소의 프로미서 원격 저장소 역시 신뢰할 수 있는지 확인하는 것은 서버 운영자의 책임입니다. 특히 신뢰하는 저장소를 자기 자신의 프로미서 원격 저장소로 구성해서는 안 됩니다. 그러면 `upload-pack`이 누락된 객체를 그 저장소 자체에서 지연 페치하려고 시도하게 되는데, 이는 의미가 없습니다.

    이 설정은 다중 값 설정이므로 `git config` (`--global|--system`) `--add`로 둘 이상의 저장소를 추가할 수 있습니다. 신뢰하는 저장소 목록을 재설정하려면(예: 시스템 구성에 지정된 저장소를 재정의하려면) 빈 값의 `uploadpack.lazyFetchTrusted` 항목을 추가합니다.

    이 구성 변수는 보호된 구성([SCOPES](#SCOPES) 참고)에 지정된 경우에만 적용됩니다. 이는 신뢰할 수 없는 저장소가 이 값을 변조하는 것을 방지합니다.

url.&lt;base&gt;.insteadOf

:   이 값으로 시작하는 모든 URL은 대신 &lt;base&gt;로 시작하도록 다시 쓰입니다. 어떤 사이트가 많은 수의 저장소를 여러 접근 방법으로 제공하고 일부 사용자가 서로 다른 접근 방법을 사용해야 하는 경우, 이 기능을 사용하면 동등한 URL 중 아무것이나 지정해도 Git이 해당 사용자에게 가장 좋은 대안으로 URL을 자동으로 다시 쓰게 할 수 있습니다. 그 사이트에서 처음 보는 저장소에도 적용됩니다. 주어진 URL과 일치하는 insteadOf 문자열이 둘 이상이면 가장 긴 일치가 사용됩니다.

    모든 프로토콜 제한은 다시 쓰인 URL에 적용됩니다. 다시 쓰기로 URL이 사용자 지정 프로토콜이나 원격 헬퍼를 사용하도록 바뀌면, 요청을 허용하기 위해 `protocol.*.allow` 구성을 조정해야 할 수 있습니다. 특히 서브모듈에 사용할 프로토콜은 기본값인 `user`가 아니라 `always`로 설정해야 합니다. 위의 `protocol.allow` 설명을 참고하세요.

url.&lt;base&gt;.pushInsteadOf

:   이 값으로 시작하는 URL로는 푸시하지 않습니다. 대신 &lt;base&gt;로 시작하도록 다시 쓰이고, 그 결과 URL로 푸시합니다. 어떤 사이트가 많은 수의 저장소를 여러 접근 방법으로 제공하고 그중 일부가 푸시를 허용하지 않는 경우, 이 기능을 사용하면 풀 전용 URL을 지정해도 Git이 푸시에 적절한 URL을 자동으로 사용하게 할 수 있습니다. 그 사이트에서 처음 보는 저장소에도 적용됩니다. 주어진 URL과 일치하는 pushInsteadOf 문자열이 둘 이상이면 가장 긴 일치가 사용됩니다. 원격 저장소에 명시적인 pushurl이 있으면 Git은 해당 원격 저장소에 대해 이 설정을 무시합니다.

user.name
user.email
author.name
author.email
committer.name
committer.email

:   `user.name`과 `user.email` 변수는 커밋 객체의 `author`와 `committer` 필드에 들어갈 내용을 결정합니다. `author`나 `committer`가 달라야 한다면 `author.name`, `author.email`, `committer.name`, `committer.email` 변수를 설정할 수 있습니다. 이 모두는 `GIT_AUTHOR_NAME`, `GIT_AUTHOR_EMAIL`, `GIT_COMMITTER_NAME`, `GIT_COMMITTER_EMAIL`, `EMAIL` 환경 변수로 재정의할 수 있습니다.

    이 변수들의 `name` 형식은 관례적으로 어떤 형태의 개인 이름을 가리킵니다. 이 설정들에 대한 자세한 내용은 [git-commit(1)](git-commit.md)과 [git(1)](git.md)의 환경 변수 섹션을 참고하고, 인증 자격 증명을 찾고 있다면 대신 `credential.username` 옵션을 참고하세요.

user.useConfigOnly

:   Git이 `user.email`과 `user.name`의 기본값을 추측하려고 시도하지 않고 구성에서만 값을 가져오도록 지시합니다. 예를 들어 이메일 주소가 여러 개 있고 저장소마다 다른 주소를 사용하고 싶다면, 전역 구성에서 이름과 함께 이 구성 옵션을 `true`로 설정합니다. 그러면 새로 클론한 저장소에서 새 커밋을 만들기 전에 Git이 이메일을 설정하라고 요청합니다. 기본값은 `false`입니다.

user.signingKey

:   서명된 태그나 커밋을 만들 때 [git-tag(1)](git-tag.md)나 [git-commit(1)](git-commit.md)이 원하는 키를 자동으로 선택하지 않으면, 이 변수로 기본 선택을 재정의할 수 있습니다. 이 옵션은 gpg의 --local-user 매개변수에 그대로 전달되므로, gpg가 지원하는 모든 방법으로 키를 지정할 수 있습니다. gpg.format이 `ssh`로 설정되어 있으면 이 값은 개인 ssh 키의 경로이거나, ssh-agent를 사용하는 경우 공개 키의 경로일 수 있습니다. 또는 `key::` 접두사가 붙은 공개 키를 직접 담을 수도 있습니다(예: "key::ssh-rsa XXXXXX identifier"). 개인 키는 ssh-agent를 통해 사용할 수 있어야 합니다. 설정하지 않으면 Git은 gpg.ssh.defaultKeyCommand(예: "ssh-add -L")를 호출하여 사용 가능한 첫 번째 키를 사용하려고 시도합니다. 하위 호환성을 위해 "ssh-rsa XXXXXX identifier"처럼 "ssh-"로 시작하는 원시 키는 "key::ssh-rsa XXXXXX identifier"로 취급되지만, 이 형식은 사용 중단되었습니다. 대신 `key::` 형식을 사용하세요.

versionsort.prereleaseSuffix (사용 중단)

:   `versionsort.suffix`의 사용 중단된 별칭입니다. `versionsort.suffix`가 설정되어 있으면 무시됩니다.

versionsort.suffix

:   [git-tag(1)](git-tag.md)에서 버전 정렬을 사용하더라도, 기본 버전은 같지만 접미사가 다른 태그 이름은 여전히 사전순으로 정렬됩니다. 그 결과 예를 들어 시험판 태그가 정식 릴리스 뒤에 나타납니다(예: "1.0" 뒤에 "1.0-rc1"). 이 변수를 지정하여 접미사가 다른 태그들의 정렬 순서를 결정할 수 있습니다.

    이 변수에 접미사 하나를 지정하면 그 접미사가 포함된 모든 태그 이름이 해당하는 정식 릴리스 앞에 나타납니다. 예를 들어 변수가 "-rc"로 설정되어 있으면 모든 "1.0-rcX" 태그가 "1.0" 앞에 나타납니다. 접미사마다 한 번씩 여러 번 지정하면, 구성에 있는 접미사의 순서가 그 접미사를 가진 태그 이름의 정렬 순서를 결정합니다. 예를 들어 구성에서 "-pre"가 "-rc" 앞에 나오면 모든 "1.0-preX" 태그가 모든 "1.0-rcX" 태그보다 먼저 나열됩니다. 여러 접미사를 가진 태그들에 대한 정식 릴리스 태그의 상대적 위치는 그 접미사들 사이에 빈 접미사를 지정하여 결정할 수 있습니다. 예를 들어 구성에 접미사 "-rc", "", "-ck", "-bfs"가 이 순서로 나타나면, 모든 "v4.8-rcX" 태그가 먼저 나열되고, 이어서 "v4.8", 그다음 "v4.8-ckX", 마지막으로 "v4.8-bfsX"가 나열됩니다.

    둘 이상의 접미사가 같은 태그 이름과 일치하면, 그 태그 이름은 태그 이름에서 가장 앞선 위치에서 시작하는 접미사에 따라 정렬됩니다. 일치하는 서로 다른 접미사가 둘 이상 그 가장 앞선 위치에서 시작하면, 그 태그 이름은 그중 가장 긴 접미사에 따라 정렬됩니다. 서로 다른 접미사가 여러 구성 파일에 있으면 그 사이의 정렬 순서는 정의되지 않습니다.

web.browser

:   일부 명령이 사용할 수 있는 웹 브라우저를 지정합니다. 현재 [git-instaweb(1)](git-instaweb.md)과 [git-help(1)](git-help.md)만 사용할 수 있습니다.

`worktree.guessRemote`

:   브랜치가 지정되지 않고 `-b`, `-B`, `--detach` 중 어느 것도 사용되지 않으면, `git worktree add`는 기본적으로 HEAD에서 새 브랜치를 만듭니다. `worktree.guessRemote`가 true로 설정되어 있으면 `worktree add`는 이름이 새 브랜치 이름과 유일하게 일치하는 원격 추적 브랜치를 찾으려고 시도합니다. 그런 브랜치가 있으면 체크아웃하고 새 브랜치의 "업스트림"으로 설정합니다. 일치 항목이 여러 개 발견되면 명령이 실패합니다. 일치 항목을 찾을 수 없으면 현재 `HEAD`에서 새 브랜치를 만드는 동작으로 대체됩니다.

`worktree.useRelativePaths`

:   상대 경로("`true`"일 때) 또는 절대 경로("`false`"일 때)를 사용하여 워크트리를 연결합니다. 저장소와 워크트리가 서로 다른 위치나 환경 사이에서 이동될 수 있는 구성에서 특히 유용합니다. 기본값은 "`false`"입니다.

    `worktree.useRelativePaths`를 "`true`"로 설정하면 `extensions.relativeWorktrees` 구성([git-config(1)](#) 참고)도 활성화되므로, 이전 버전의 Git과 호환되지 않게 됩니다.

## 버그

사용 중단된 [`section.subsection`] 구문을 사용할 때, 하위 섹션이 대문자를 하나 이상 포함하여 주어지면 값을 변경할 때 변경 대신 여러 줄 키가 추가됩니다. 예를 들어 구성이 다음과 같을 때

```text
  [section.subsection]
    key = value1
```

`git config section.Subsection.key value2`를 실행하면 결과는 다음과 같습니다.

```text
  [section.subsection]
    key = value1
    key = value2
```

## GIT

[git(1)](git.md) 모음의 일부입니다.
