<!-- 원문: https://git-scm.com/docs/git-checkout-index | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-checkout-index(1)

## 이름

git-checkout-index - 인덱스에서 작업 트리로 파일 복사하기

## 개요

```text
git checkout-index [-u] [-q] [-a] [-f] [-n] [--prefix=<string>]
                   [--stage=<number>|all]
                   [--temp]
                   [--ignore-skip-worktree-bits]
                   [-z] [--stdin]
                   [--] [<file>…]
```

## 설명

나열된 모든 파일을 인덱스에서 작업 디렉터리로 복사합니다(기존 파일은 덮어쓰지 않습니다).

## 옵션

`-u`
`--index`

:   인덱스 파일에서 체크아웃된 항목의 stat 정보를 업데이트합니다.

`-q`
`--quiet`

:   파일이 이미 존재하거나 인덱스에 없어도 메시지를 출력하지 않습니다.

`-f`
`--force`

:   기존 파일을 강제로 덮어씁니다.

`-a`
`--all`

:   skip-worktree 비트가 설정된 파일을 제외하고 인덱스의 모든 파일을 체크아웃합니다(`--ignore-skip-worktree-bits` 참고). 명시적인 파일 이름과 함께 사용할 수 없습니다.

`-n`
`--no-create`

:   새 파일은 체크아웃하지 않고 이미 체크아웃된 파일만 새로 고칩니다.

`--prefix=<string>`

:   파일을 만들 때 앞에 &lt;string&gt;(보통 끝에 /가 붙은 디렉터리)을 붙입니다.

`--stage=<number>|all`

:   병합되지 않은 항목을 체크아웃하는 대신 지정한 스테이지에서 파일을 복사합니다. &lt;number&gt;는 1에서 3 사이여야 합니다. 참고: --stage=all은 자동으로 --temp를 암시합니다.

`--temp`

:   파일을 작업 디렉터리로 복사하는 대신 내용을 임시 파일에 씁니다. 임시 이름과의 대응 관계는 표준 출력에 기록됩니다.

`--ignore-skip-worktree-bits`

:   skip-worktree 비트가 설정된 파일을 포함하여 모든 파일을 체크아웃합니다.

`--stdin`

:   명령줄에서 경로 목록을 받는 대신 표준 입력에서 경로 목록을 읽습니다. 경로는 기본적으로 LF로 구분됩니다(즉, 한 줄에 경로 하나).

`-z`

:   `--stdin`과 함께 사용할 때만 의미가 있습니다. 경로가 LF 대신 NUL 문자로 구분됩니다.

`--`

:   이후의 인수를 옵션으로 해석하지 않습니다.

예전에는 플래그의 순서가 중요했지만 이제는 그렇지 않습니다.

단순히 `git checkout-index`만 실행하면 아무 일도 하지 않습니다. 아마 `git checkout-index -a`를 의도했을 것입니다. 그리고 강제로 실행하고 싶다면 `git checkout-index -f -a`를 사용하면 됩니다.

여기서 목표는 직관성이 아닙니다. 반복 가능성입니다. "인수가 없으면 아무 작업도 하지 않는" 동작의 이유는 스크립트에서 다음과 같이 할 수 있어야 하기 때문입니다.

```text
$ find . -name '*.h' -print0 | xargs -0 git checkout-index -f --
```

이는 기존의 모든 `*.h` 파일을 캐시된 사본으로 강제로 교체합니다. 빈 명령줄이 "모두"를 암시한다면 이 명령은 인덱스의 모든 것을 강제로 새로 고칠 것이고, 이는 의도한 바가 아닙니다. 하지만 *git checkout-index*는 --stdin을 받으므로 다음을 사용하는 것이 더 빠릅니다.

```text
$ find . -name '*.h' -print0 | git checkout-index -f -z --stdin
```

`--`는 나머지가 파일 이름이라는 것을 알 때 사용하면 좋은 방법입니다. 예를 들어 `-a`라는 파일 이름으로 인한 문제를 방지합니다. 스크립트에서 `--`를 사용하는 것은 아마 좋은 방침일 것입니다.

## --temp 또는 --stage=all 사용하기

`--temp`를 사용하면(또는 `--stage=all`이 이를 암시하면) *git checkout-index*는 체크아웃되는 각 인덱스 항목에 대해 임시 파일을 만듭니다. 인덱스는 stat 정보로 업데이트되지 않습니다. 이 옵션들은 병합되지 않은 파일을 외부 병합 도구로 처리할 수 있도록 호출자가 모든 병합되지 않은 항목의 모든 스테이지를 필요로 할 때 유용할 수 있습니다.

임시 파일 이름과 추적되는 경로 이름의 대응 관계를 제공하는 목록이 표준 출력에 기록됩니다. 목록 형식에는 두 가지 변형이 있습니다.

1. tempname TAB path RS

    첫 번째 형식은 `--stage`를 생략했거나 `--stage=all`이 아닐 때 사용됩니다. tempname 필드는 파일 내용을 담고 있는 임시 파일 이름이고, path는 인덱스에서 추적되는 경로 이름입니다. 요청된 항목만 출력됩니다.

2. stage1temp SP stage2temp SP stage3tmp TAB path RS

    두 번째 형식은 `--stage=all`일 때 사용됩니다. 세 개의 스테이지 임시 필드(stage1temp, stage2temp, stage3temp)는 인덱스에 해당 스테이지 항목이 있으면 임시 파일의 이름을, 스테이지 항목이 없으면 .을 표시합니다. 스테이지 0 항목만 있는 경로는 항상 출력에서 생략됩니다.

두 형식 모두에서 RS(레코드 구분자)는 기본적으로 줄바꿈이지만, 명령줄에 -z를 전달하면 널 바이트가 됩니다. 임시 파일 이름은 항상 안전한 문자열이며, 디렉터리 구분자나 공백 문자를 절대 포함하지 않습니다. path 필드는 항상 현재 디렉터리에 대한 상대 경로이고, 임시 파일 이름은 항상 최상위 디렉터리에 대한 상대 경로입니다.

임시 파일로 복사되는 객체가 심볼릭 링크이면 링크의 내용이 일반 파일에 기록됩니다. 이 정보를 활용하는 것은 최종 사용자나 사용자용 명령의 몫입니다.

## 예제

이미 체크아웃된 파일만 업데이트하고 새로 고치기

:   <span></span>

    ```text
    $ git checkout-index -n -f -a && git update-index --ignore-missing --refresh
    ```

*git checkout-index*를 사용해 "트리 전체 내보내기"

:   접두사 기능 덕분에 *git checkout-index*를 "트리로 내보내기" 기능으로 아주 간단히 사용할 수 있습니다. 원하는 트리를 인덱스로 읽어 들인 다음 아래와 같이 실행하면 됩니다.

    ```text
    $ git checkout-index --prefix=git-export-dir/ -a
    ```

    `git checkout-index`는 인덱스를 지정된 디렉터리로 "내보냅니다".

    마지막의 "/"는 중요합니다. 내보낸 이름은 말 그대로 지정된 문자열을 앞에 붙인 것일 뿐입니다. 다음 예제와 대조해 보세요.

접두사를 붙여 파일 내보내기

:   <span></span>

    ```text
    $ git checkout-index --prefix=.merged- Makefile
    ```

    현재 캐시된 `Makefile`의 사본을 `.merged-Makefile` 파일로 체크아웃합니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
