<!-- 원문: https://git-scm.com/docs/gitignore | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# gitignore(5)

## 이름

gitignore - 의도적으로 추적하지 않아 무시할 파일 지정

## 개요

$XDG_CONFIG_HOME/git/ignore, $GIT_COMMON_DIR/info/exclude, .gitignore

## 설명

`gitignore` 파일은 Git이 무시해야 하는, 의도적으로 추적하지 않는 파일을 지정합니다. Git이 이미 추적하는 파일은 영향을 받지 않습니다. 자세한 내용은 아래 NOTES를 참고하세요.

`gitignore` 파일의 각 줄은 패턴을 지정합니다. 경로를 무시할지 결정할 때 Git은 보통 여러 출처의 `gitignore` 패턴을 확인하며, 우선순위는 높은 것부터 낮은 것까지 다음과 같습니다(같은 우선순위 수준 안에서는 마지막으로 일치하는 패턴이 결과를 결정함).

- 명령줄에서 읽은 패턴(이를 지원하는 명령의 경우).
- 경로와 같은 디렉터리 또는 임의의 부모 디렉터리(작업 트리의 최상위까지)에 있는 `.gitignore` 파일에서 읽은 패턴. 상위 수준 파일의 패턴은 파일이 있는 디렉터리까지 내려가면서 하위 수준 파일의 패턴으로 재정의됩니다. 이 패턴은 `.gitignore` 파일의 위치를 기준으로 비교합니다. 프로젝트는 보통 프로젝트 빌드 과정에서 생성되는 파일에 대한 패턴을 담은 `.gitignore` 파일을 저장소에 포함합니다.
- `$GIT_COMMON_DIR/info/exclude`에서 읽은 패턴.
- 구성 변수 `core.excludesFile`로 지정한 파일에서 읽은 패턴.

패턴을 어느 파일에 둘지는 패턴을 어떻게 사용할지에 따라 달라집니다.

- 버전 관리하고 클론을 통해 다른 저장소에 배포해야 하는 패턴(즉, 모든 개발자가 무시하려는 파일)은 `.gitignore` 파일에 넣어야 합니다.
- 특정 저장소에만 해당하고 다른 관련 저장소와 공유할 필요가 없는 패턴(예: 저장소 안에 있지만 한 사용자의 작업 흐름에만 해당하는 보조 파일)은 `$GIT_COMMON_DIR/info/exclude` 파일에 넣어야 합니다.
- 사용자가 모든 상황에서 Git이 무시하기를 원하는 패턴(예: 사용자가 선택한 편집기가 생성하는 백업 파일이나 임시 파일)은 보통 사용자의 `~/.gitconfig`에서 `core.excludesFile`로 지정한 파일에 넣습니다. 기본값은 $XDG_CONFIG_HOME/git/ignore입니다. $XDG_CONFIG_HOME이 설정되지 않았거나 비어 있으면 대신 $HOME/.config/git/ignore를 사용합니다.

*git ls-files*와 *git read-tree* 같은 기반이 되는 Git 저수준 도구는 명령줄 옵션으로 지정한 `gitignore` 패턴이나 명령줄 옵션으로 지정한 파일의 패턴을 읽습니다. *git status*와 *git add* 같은 상위 수준 Git 도구는 위에서 지정한 출처의 패턴을 사용합니다.

## 패턴 형식

- 빈 줄은 어떤 파일과도 일치하지 않으므로 가독성을 위한 구분자로 쓸 수 있습니다.
- \#으로 시작하는 줄은 주석입니다. 해시로 시작하는 패턴은 첫 번째 해시 앞에 백슬래시("`\`")를 붙입니다.
- 줄 끝 공백은 백슬래시("`\`")로 인용하지 않는 한 무시됩니다.
- 선택적 접두사 "!"는 패턴을 부정합니다. 앞의 패턴으로 제외된 파일 중 일치하는 파일은 다시 포함됩니다. 파일의 부모 디렉터리가 제외되어 있으면 그 파일을 다시 포함할 수 없습니다. Git은 성능상의 이유로 제외된 디렉터리를 나열하지 않으므로, 그 안에 있는 파일에 대한 패턴은 어디에 정의되어 있든 효과가 없습니다. 리터럴 "!"로 시작하는 패턴은 첫 번째 "!" 앞에 백슬래시("`\`")를 붙입니다. 예: "`\`!important!.`txt`".
- 슬래시 "`/`"는 디렉터리 구분자로 사용됩니다. 구분자는 `.gitignore` 검색 패턴의 처음, 중간, 끝에 올 수 있습니다.
- 패턴의 처음이나 중간(또는 둘 다)에 구분자가 있으면 그 패턴은 해당 `.gitignore` 파일 자체의 디렉터리 수준을 기준으로 합니다. 그렇지 않으면 패턴은 `.gitignore` 수준 아래의 어느 수준에서든 일치할 수 있습니다.
- 패턴의 끝에 구분자가 있으면 그 패턴은 디렉터리하고만 일치하고, 그렇지 않으면 파일과 디렉터리 모두와 일치할 수 있습니다.
- 예를 들어 패턴 `doc/frotz/`는 `doc/frotz` 디렉터리와 일치하지만 `a/doc/frotz` 디렉터리와는 일치하지 않습니다. 그러나 `frotz/`는 디렉터리인 `frotz`와 `a/frotz`에 일치합니다(모든 경로는 `.gitignore` 파일 기준 상대 경로).
- $GIT_COMMON_DIR/info/exclude와 core.excludesFile처럼 작업 트리 바깥에 있는 제외 출처에서 읽은 패턴은 작업 트리의 루트에 지정된 것처럼 취급합니다. 즉, 그런 패턴의 맨 앞 "/"는 일치 위치를 저장소의 루트에 고정합니다.
- 별표 "`*`"는 슬래시를 제외한 모든 것과 일치합니다. 문자 "?"는 "`/`"를 제외한 임의의 한 문자와 일치합니다. 범위 표기(예: [`a-zA-Z`])는 범위 안의 문자 하나와 일치시키는 데 사용할 수 있습니다. 더 자세한 설명은 fnmatch(3)와 FNM_PATHNAME 플래그를 참고하세요.
- 백슬래시("`\`")는 임의의 문자를 이스케이프하는 데 사용할 수 있습니다. 예를 들어 "`\*`"는 리터럴 별표와 일치합니다(그리고 "`\a`"는 이스케이프할 필요가 없지만 "`a`"와 일치함). fnmatch(3)와 마찬가지로, 패턴 끝의 백슬래시는 결코 일치하지 않는 유효하지 않은 패턴입니다.

전체 경로 이름과 비교하는 패턴에서 연속된 두 별표("`**`")는 특별한 의미를 가질 수 있습니다.

- 맨 앞의 "`**`" 뒤에 슬래시가 오면 모든 디렉터리에서 일치함을 뜻합니다. 예를 들어 "`**/foo`"는 패턴 "`foo`"와 마찬가지로 어디에 있든 파일이나 디렉터리 "`foo`"와 일치합니다. "`**/foo/bar`"는 디렉터리 "`foo`" 바로 아래에 있는 파일이나 디렉터리 "`bar`"와 어디서든 일치합니다.
- 맨 뒤의 "`/**`"는 그 안의 모든 것과 일치합니다. 예를 들어 "`abc/**`"는 `.gitignore` 파일의 위치를 기준으로 디렉터리 "`abc`" 안의 모든 파일과 깊이 제한 없이 일치합니다.
- 슬래시 뒤에 연속된 두 별표가 오고 다시 슬래시가 오면 0개 이상의 디렉터리와 일치합니다. 예를 들어 "`a/**/b`"는 "`a/b`", "`a/x/b`", "`a/x/y/b`" 등과 일치합니다.
- 그 밖의 연속된 별표는 일반 별표로 간주하며 앞의 규칙에 따라 일치합니다.

## 구성

선택적 구성 변수 `core.excludesFile`은 `$GIT_COMMON_DIR/info/exclude`와 비슷하게 제외할 파일 이름의 패턴을 담은 파일의 경로를 나타냅니다. 제외 파일의 패턴은 `$GIT_COMMON_DIR/info/exclude`의 패턴에 더해서 사용됩니다.

## 참고

gitignore 파일의 목적은 Git이 추적하지 않는 특정 파일이 계속 추적되지 않는 상태로 남도록 하는 것입니다.

현재 추적 중인 파일의 추적을 중지하려면 *git rm --cached*를 사용하여 인덱스에서 파일을 제거합니다. 그런 다음 파일 이름을 `.gitignore` 파일에 추가하여 이후 커밋에서 파일이 다시 도입되지 않게 할 수 있습니다.

Git은 작업 트리의 `.gitignore` 파일에 접근할 때 심볼릭 링크를 따라가지 않습니다. 이렇게 하면 파일을 인덱스나 트리에서 접근할 때와 파일 시스템에서 접근할 때의 동작이 일관되게 유지됩니다.

## 예제

- 패턴 `hello.*`는 이름이 `hello.`로 시작하는 모든 파일이나 디렉터리와 일치합니다. 하위 디렉터리를 제외하고 해당 디렉터리로만 제한하려면 패턴 앞에 슬래시를 붙이면 됩니다. 즉 `/hello.*`로 쓰면 이제 패턴은 `hello.txt`, `hello.c`와 일치하지만 `a/hello.java`와는 일치하지 않습니다.
- 패턴 `foo/`는 디렉터리 `foo`와 그 아래의 경로와 일치하지만, 일반 파일이나 심볼릭 링크 `foo`와는 일치하지 않습니다(이는 Git에서 pathspec이 일반적으로 동작하는 방식과 일관됨).
- 패턴 `doc/frotz`와 `/doc/frotz`는 어떤 `.gitignore` 파일에서든 효과가 같습니다. 다시 말해, 패턴 중간에 이미 슬래시가 있으면 맨 앞의 슬래시는 의미가 없습니다.
- 패턴 `foo/*`는 `foo/test.json`(일반 파일), `foo/bar`(디렉터리)와 일치하지만 `foo/bar/hello.c`(일반 파일)와는 일치하지 않습니다. 패턴의 별표가 슬래시가 들어 있는 `bar/hello.c`와 일치하지 않기 때문입니다.

```text
    $ git status
    [...]
    # Untracked files:
    [...]
    #       Documentation/foo.html
    #       Documentation/gitignore.html
    #       file.o
    #       lib.a
    #       src/internal.o
    [...]
    $ cat .git/info/exclude
    # ignore objects and archives, anywhere in the tree.
    *.[oa]
    $ cat Documentation/.gitignore
    # ignore generated html files,
    *.html
    # except foo.html which is maintained by hand
    !foo.html
    $ git status
    [...]
    # Untracked files:
    [...]
    #       Documentation/foo.html
    [...]
```

다른 예는 다음과 같습니다.

```text
    $ cat .gitignore
    vmlinux*
    $ ls arch/foo/kernel/vm*
    arch/foo/kernel/vmlinux.lds.S
    $ echo '!/vmlinux*' >arch/foo/kernel/.gitignore
```

두 번째 .gitignore는 Git이 `arch/foo/kernel/vmlinux.lds.S`를 무시하지 않게 합니다.

특정 디렉터리 `foo/bar`를 제외한 모든 것을 제외하는 예입니다(`/*`에 유의하세요. 슬래시가 없으면 와일드카드가 `foo/bar` 안의 모든 것도 제외합니다).

```text
    $ cat .gitignore
    # exclude everything except directory foo/bar
    /*
    !/foo
    /foo/*
    !/foo/bar
```

## 함께 보기

[git-rm(1)](git-rm.md), [gitrepository-layout(5)](gitrepository-layout.md), [git-check-ignore(1)](git-check-ignore.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
