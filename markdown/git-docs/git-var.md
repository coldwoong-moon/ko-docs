<!-- 원문: https://git-scm.com/docs/git-var | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-var(1)

## 이름

git-var - Git 논리 변수 표시하기

## 개요

```text
git var [-z] -l
git var [-z] <variable>…
```

## 설명

Git 논리 변수를 출력합니다. 변수 하나를 요청하면 값만 그대로 출력하며, 값이 없으면 명령은 코드 1로 종료합니다. 여러 변수를 요청하면 줄바꿈으로 구분된 `VARIABLE=value` 쌍으로 출력합니다. 값이 없는 변수는 출력에서 생략되며, 이는 그 자체로 오류가 아닙니다.

`-z`를 지정하면 모드에 따라 출력 형식이 달라집니다.

- 변수가 하나이면 값만 그대로 출력되고 NUL 바이트로 종료됩니다.
- 변수가 여러 개이거나 `-l`을 사용하면, `git config list -z`와 같은 방식으로 변수 이름과 값이 줄바꿈으로 구분되고 각 항목은 NUL 바이트로 종료됩니다(`VARIABLE\nvalue\0`).

## 옵션

`-l`

:   논리 변수를 표시합니다. 또한 Git 구성 파일 .git/config의 모든 변수도 나열됩니다. (다만 구성 변수를 나열하는 기능은 사용 중단되었으며 `git config list`를 사용하는 것이 좋습니다.)

`-z`

:   항목을 줄바꿈 대신 NUL로 종료합니다. `-l`과 함께 사용하거나 여러 변수를 요청하면, 변수 이름과 그 값은 줄바꿈으로 구분되고 각 항목은 NUL 바이트로 종료됩니다.

## 예제

- 작성자 신원을 가져옵니다.

    ```text
    $ git var GIT_AUTHOR_IDENT
    Eric W. Biederman <ebiederm@lnxi.com> 1121223278 -0600
    ```

- 작성자 이름과 이메일을 가져옵니다.

    ```text
    $ git var GIT_AUTHOR_NAME GIT_AUTHOR_EMAIL
    GIT_AUTHOR_NAME=Eric W. Biederman
    GIT_AUTHOR_EMAIL=ebiederm@lnxi.com
    ```

## 변수

`GIT_AUTHOR_IDENT`
`GIT_AUTHOR_NAME`
`GIT_AUTHOR_EMAIL`
`GIT_AUTHOR_DATE`

:   지금 바로 `git commit`을 실행하면 결과 커밋 객체에 기록될 작성자 정보입니다. `GIT_AUTHOR_IDENT`는 작성자의 이름, 이메일 주소, 타임스탬프+시간대로 구성됩니다. 이 세 가지 정보는 `GIT_AUTHOR_NAME`, `GIT_AUTHOR_EMAIL`, `GIT_AUTHOR_DATE`로 각각 따로 사용할 수 있습니다.

`GIT_COMMITTER_IDENT`
`GIT_COMMITTER_NAME`
`GIT_COMMITTER_EMAIL`
`GIT_COMMITTER_DATE`

:   지금 바로 `git commit`을 실행하면 결과 커밋 객체에 기록될 커미터 정보입니다. `GIT_COMMITTER_IDENT`는 커미터의 이름, 이메일 주소, 타임스탬프+시간대로 구성됩니다. 이 세 가지 정보는 `GIT_COMMITTER_NAME`, `GIT_COMMITTER_EMAIL`, `GIT_COMMITTER_DATE`로 각각 따로 사용할 수 있습니다.

`GIT_EDITOR`

:   Git 명령에서 사용할 텍스트 편집기입니다. 이 값은 사용될 때 셸이 해석하도록 되어 있습니다. 예: `~/bin/vi`, `$SOME_ENVIRONMENT_VARIABLE`, "C:\\Program `Files\Vim\gvim.exe`" `--nofork`. 우선순위는 `$GIT_EDITOR`, `core.editor` 구성 값, `$VISUAL`, `$EDITOR`, 그리고 컴파일 시 선택된 기본값(보통 *vi*) 순입니다.

`GIT_SEQUENCE_EDITOR`

:   `git rebase -i`를 실행하는 동안 *todo* 파일을 편집하는 데 사용하는 텍스트 편집기입니다. `GIT_EDITOR`와 마찬가지로, 이 값은 사용될 때 셸이 해석하도록 되어 있습니다. 우선순위는 `$GIT_SEQUENCE_EDITOR`, `sequence.editor` 구성 값, 그리고 `git var GIT_EDITOR`의 값 순입니다.

`GIT_PAGER`

:   Git 명령에서 사용할 텍스트 뷰어입니다(예: *less*). 이 값은 셸이 해석하도록 되어 있습니다. 우선순위는 `$GIT_PAGER`, `core.pager` 구성 값, `$PAGER`, 그리고 컴파일 시 선택된 기본값(보통 `less`) 순입니다.

`GIT_DEFAULT_BRANCH`

:   새로 초기화된 저장소에 생성되는 첫 번째 브랜치의 이름입니다.

`GIT_SHELL_PATH`

:   셸을 사용하는 명령을 위한 POSIX 셸을 제공하는 바이너리의 경로입니다.

`GIT_ATTR_SYSTEM`

:   활성화된 경우, 시스템 [gitattributes(5)](gitattributes.md) 파일의 경로입니다.

`GIT_ATTR_GLOBAL`

:   전역(사용자별) [gitattributes(5)](gitattributes.md) 파일의 경로입니다.

`GIT_CONFIG_SYSTEM`

:   활성화된 경우, 시스템 구성 파일의 경로입니다.

`GIT_CONFIG_GLOBAL`

:   있는 경우, 전역(사용자별) 구성 파일의 경로입니다. 이 변수는 여러 값을 가질 수 있습니다.

`GIT_COMMENT_STRING`

:   템플릿 커밋 메시지와 리베이스 todo 목록 등에 사용되는 주석 문자열로, `core.commentString` 또는 `core.commentChar`로 설정됩니다.

`GIT_HOSTNAME`

:   운영 체제가 보고하는 컴퓨터의 호스트 이름입니다. 이는 `includeIf` "hostname:`...`"과 비교되는 호스트 이름입니다([git-config(1)](git-config.md) 참고).

대부분의 경로 값은 값을 하나만 포함합니다. 그러나 일부는 여러 값을 포함할 수 있으며, 이 값들은 줄바꿈(또는 `-z`를 지정한 경우 NUL 바이트)으로 구분되고 우선순위가 높은 것부터 낮은 것 순으로 나열됩니다. 여러 변수를 조회하거나 `-l`을 사용할 때 각 값은 별도의 `VARIABLE=value` 항목(또는 `-z`를 사용하면 `VARIABLE\nvalue\0`)으로 출력됩니다. 호출하는 쪽은 이러한 경로 값에 여러 항목이 포함될 수 있음에 대비해야 합니다.

경로는 존재하지 않더라도 출력되지만, 다른 환경 변수로 비활성화된 경우에는 출력되지 않습니다.

## 함께 보기

[git-commit-tree(1)](git-commit-tree.md) [git-tag(1)](git-tag.md) [git-config(1)](git-config.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
