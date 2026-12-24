<!-- 원문: https://git-scm.com/docs/git-help | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-help(1)

## 이름

git-help - Git에 관한 도움말 정보 표시하기

## 개요

```text
git help [-a|--all] [--[no-]verbose] [--[no-]external-commands] [--[no-]aliases]
git help [[-i|--info] [-m|--man] [-w|--web]] [<command>|<doc>]
git help [-g|--guides]
git help [-c|--config]
git help [--user-interfaces]
git help [--developer-interfaces]
```

## 설명

옵션과 `<command>` 또는 `<doc>`이 주어지지 않으면 *git* 명령의 개요와 가장 흔히 사용되는 Git 명령 목록이 표준 출력에 출력됩니다.

`--all` 또는 `-a` 옵션이 주어지면 사용 가능한 모든 명령이 표준 출력에 출력됩니다.

`--guides` 또는 `-g` 옵션이 주어지면 Git 개념 가이드 목록도 표준 출력에 출력됩니다.

명령이나 다른 문서가 주어지면 해당 매뉴얼 페이지를 표시합니다. 이 용도로 기본적으로 *man* 프로그램이 사용되지만, 다른 옵션이나 구성 변수로 재정의할 수 있습니다.

별칭이 주어지면 git은 별칭의 정의를 표준 출력에 표시합니다. 별칭이 가리키는 명령의 매뉴얼 페이지를 보려면 `git <command> --help`를 사용하세요.

`git --help` ...는 `git help` ...와 동일합니다. 전자가 내부적으로 후자로 변환되기 때문입니다.

[git(1)](git.md) 맨페이지를 표시하려면 `git help git`을 사용합니다.

이 페이지는 *git help help* 또는 `git help --help`로 표시할 수 있습니다.

## 옵션

`-a`
`--all`

:   사용 가능한 모든 명령을 표준 출력에 출력합니다.

`--no-external-commands`

:   `--all`과 함께 사용하면 `$PATH`에서 발견된 외부 "git-\*" 명령의 목록을 제외합니다.

`--no-aliases`

:   `--all`과 함께 사용하면 구성된 별칭의 목록을 제외합니다.

`--verbose`

:   `--all`과 함께 사용하면 인식되는 모든 명령의 설명을 출력합니다. 이것이 기본값입니다.

`-c`
`--config`

:   사용 가능한 모든 구성 변수를 나열합니다. 이는 [git-config(1)](git-config.md)에 있는 목록의 짧은 요약입니다.

`-g`
`--guides`

:   Git 개념 가이드 목록을 표준 출력에 출력합니다.

`--user-interfaces`

:   저장소, 명령 및 파일 인터페이스 문서의 목록을 표준 출력에 출력합니다.

    `.git/info/exclude` 같은 저장소 내 파일 인터페이스가 여기에 문서화되어 있으며([gitrepository-layout(5)](gitrepository-layout.md) 참고), `.mailmap` 같은 트리 내 구성도 마찬가지입니다([gitmailmap(5)](gitmailmap.md) 참고).

    문서의 이 부분은 일반적이거나 널리 사용되는 사용자 인터페이스 관례(예: [gitcli(7)](gitcli.md))와, [githooks(5)](githooks.md)에 설명된 파일 기반의 `.git/hooks/*` 인터페이스 같은 유사 구성도 다룹니다.

`--developer-interfaces`

:   파일 형식, 프로토콜 및 기타 개발자 인터페이스 문서의 목록을 표준 출력에 출력합니다.

`-i`
`--info`

:   명령의 매뉴얼 페이지를 *info* 형식으로 표시합니다. 이 용도로 *info* 프로그램이 사용됩니다.

`-m`
`--man`

:   명령의 매뉴얼 페이지를 *man* 형식으로 표시합니다. 이 옵션은 `help.format` 구성 변수에 설정된 값을 재정의하는 데 사용할 수 있습니다.

    기본적으로 매뉴얼 페이지를 표시하는 데 *man* 프로그램이 사용되지만, `man.viewer` 구성 변수를 사용하여 다른 표시 프로그램을 선택할 수 있습니다(아래 참고).

`-w`
`--web`

:   명령의 매뉴얼 페이지를 *web*(HTML) 형식으로 표시합니다. 이 용도로 웹 브라우저가 사용됩니다.

    웹 브라우저는 구성 변수 `help.browser`로 지정할 수 있으며, 이것이 설정되지 않은 경우 `web.browser`로 지정할 수 있습니다. 두 구성 변수 모두 설정되지 않으면 (*git help*가 호출하는) *git web--browse* 도우미 스크립트가 적절한 기본값을 선택합니다. 자세한 내용은 [git-web--browse(1)](git-web--browse.md)를 참고하세요.

## 구성 변수

### help.format

명령줄 옵션이 전달되지 않으면 `help.format` 구성 변수를 확인합니다. 이 변수에는 다음 값이 지원되며, *git help*가 해당 명령줄 옵션처럼 동작하게 만듭니다.

- "man"은 *-m|--man*에 해당합니다.
- "info"는 *-i|--info*에 해당합니다.
- "web" 또는 "html"은 *-w|--web*에 해당합니다.

### help.browser, web.browser 및 browser.&lt;tool&gt;.path

(명령줄 옵션이나 구성 변수로) *web* 형식을 선택하면 `help.browser`, `web.browser`, `browser.<tool>.path`도 확인합니다. 위의 옵션 절에 있는 *-w|--web*과 [git-web--browse(1)](git-web--browse.md)를 참고하세요.

### man.viewer

*man* 형식을 선택하면 `man.viewer` 구성 변수를 확인합니다. 현재 다음 값이 지원됩니다.

- "man": 평소처럼 *man* 프로그램을 사용합니다.
- "woman": *emacsclient*를 사용하여 emacs에서 "woman" 모드를 시작합니다(emacsclient 버전 22부터만 동작합니다).
- "konqueror": *kfmclient*를 사용하여 새 konqueror 탭에서 맨페이지를 엽니다(아래 *konqueror에 관한 참고 사항* 참고).

해당하는 `man.<tool>.cmd` 구성 항목이 있으면 다른 도구의 값도 사용할 수 있습니다(아래 참고).

`man.viewer` 구성 변수에는 여러 값을 지정할 수 있습니다. 해당 프로그램들은 구성 파일에 나열된 순서대로 시도됩니다.

예를 들어 다음 구성은

```text
        [man]
                viewer = konqueror
                viewer = woman
```

먼저 konqueror를 사용하려고 시도합니다. 그러나 이는 (예를 들어 DISPLAY가 설정되지 않은 경우) 실패할 수 있으며, 그 경우 emacs의 woman 모드를 시도합니다.

모두 실패하거나 구성된 뷰어가 없으면 `GIT_MAN_VIEWER` 환경 변수에 지정된 뷰어를 시도합니다. 그것도 실패하면 어쨌든 *man* 프로그램을 시도합니다.

### man.&lt;tool&gt;.path

구성 변수 `man.<tool>.path`를 설정하여 선호하는 man 뷰어의 전체 경로를 명시적으로 제공할 수 있습니다. 예를 들어 *man.konqueror.path*를 설정하여 konqueror의 절대 경로를 구성할 수 있습니다. 그렇지 않으면 *git help*는 그 도구를 PATH에서 사용할 수 있다고 가정합니다.

### man.&lt;tool&gt;.cmd

`man.viewer` 구성 변수로 지정한 man 뷰어가 지원되는 뷰어에 속하지 않으면 해당하는 `man.<tool>.cmd` 구성 변수를 조회합니다. 이 변수가 존재하면 지정한 도구는 사용자 지정 명령으로 취급되며, 맨페이지를 인수로 전달하여 명령을 실행하는 데 셸 eval이 사용됩니다.

### konqueror에 관한 참고 사항

`man.viewer` 구성 변수에 *konqueror*를 지정하면, 가능한 경우 이미 열려 있는 konqueror의 새 탭에서 맨페이지를 열기 위해 *kfmclient*를 실행합니다.

일관성을 위해 *man.konqueror.path*가 `A_PATH_TO/konqueror` 같은 것으로 설정된 경우에도 이 방법을 시도합니다. 즉, 대신 `A_PATH_TO/kfmclient`를 실행하려고 시도합니다.

정말로 *konqueror*를 사용하고 싶다면 다음과 같은 구성을 사용할 수 있습니다.

```text
        [man]
                viewer = konq

        [man "konq"]
                cmd = A_PATH_TO/konqueror
```

### git config --global에 관한 참고 사항

이러한 구성 변수는 모두 `--global` 플래그를 사용하여 설정하는 것이 좋습니다. 예를 들면 다음과 같습니다.

```text
$ git config --global help.format web
$ git config --global web.browser firefox
```

저장소별이라기보다는 사용자별 설정에 더 가깝기 때문입니다. 자세한 내용은 [git-config(1)](git-config.md)을 참고하세요.

## GIT

[git(1)](git.md) 모음의 일부입니다.
