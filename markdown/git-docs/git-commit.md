<!-- 원문: https://git-scm.com/docs/git-commit | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-commit(1)

## 이름

git-commit - 저장소에 변경 사항 기록하기

## 개요

```text
git commit [-a | --interactive | --patch] [-s] [-v] [-u[<mode>]] [--amend]
	   [--dry-run] [(-c | -C | --squash) <commit> | --fixup [(amend|reword):]<commit>]
	   [-F <file> | -m <msg>] [--reset-author] [--allow-empty]
	   [--allow-empty-message] [--no-verify] [-e] [--author=<author>]
	   [--date=<date>] [--cleanup=<mode>] [--[no-]status]
	   [-i | -o] [--pathspec-from-file=<file> [--pathspec-file-nul]]
	   [(--trailer <token>[(=|:)<value>])…] [-S[<keyid>]]
	   [--] [<pathspec>…]
```

## 설명

인덱스의 현재 내용과 변경 사항을 설명하는 주어진 로그 메시지를 담은 새 커밋을 만듭니다. 새 커밋은 보통 현재 브랜치의 끝인 HEAD의 직접적인 자식이며, 브랜치는 새 커밋을 가리키도록 업데이트됩니다(작업 트리와 연결된 브랜치가 없는 경우는 예외이며, 이 경우 `HEAD`는 [git-checkout(1)](git-checkout.md)에 설명된 대로 "분리"된 상태입니다).

커밋할 내용은 여러 가지 방법으로 지정할 수 있습니다.

1. `commit` 명령을 사용하기 전에 [git-add(1)](git-add.md)를 사용하여 변경 사항을 인덱스에 점진적으로 "추가"합니다(참고: 수정된 파일도 "추가"해야 합니다).
2. 역시 `commit` 명령을 사용하기 전에 [git-rm(1)](git-rm.md)을 사용하여 작업 트리와 인덱스에서 파일을 제거합니다.
3. (`--interactive` 또는 `--patch` 스위치 없이) `commit` 명령의 인수로 파일을 나열합니다. 이 경우 커밋은 인덱스에 스테이징된 변경을 무시하고, 대신 나열된 파일(Git이 이미 알고 있어야 함)의 현재 내용을 기록합니다.
4. `commit` 명령에 `-a` 스위치를 사용하여, 알려진 모든 파일(즉, 인덱스에 이미 나열된 모든 파일)의 변경을 자동으로 "추가"하고 작업 트리에서 제거된 인덱스의 파일을 자동으로 "rm"한 다음 실제 커밋을 수행합니다.
5. `commit` 명령에 `--interactive` 또는 `--patch` 스위치를 사용하여, 작업을 마무리하기 전에 인덱스의 내용에 더해 어떤 파일이나 헝크를 커밋에 포함할지 하나씩 결정합니다. 이러한 모드를 조작하는 방법은 [git-add(1)](git-add.md)의 “대화형 모드” 절을 참고하세요.

`--dry-run` 옵션에 같은 매개변수 집합(옵션과 경로)을 지정하면 위의 방법으로 다음 커밋에 무엇이 포함되는지 요약을 얻을 수 있습니다.

커밋을 만든 직후 실수를 발견했다면 `git reset`으로 복구할 수 있습니다.

## 옵션

`-a`
`--all`

:   수정되거나 삭제된 파일을 자동으로 스테이징합니다. 단, Git에 알리지 않은 새 파일은 영향을 받지 않습니다.

`-p`
`--patch`

:   대화형 패치 선택 인터페이스를 사용하여 커밋할 변경을 선택합니다. 자세한 내용은 [git-add(1)](git-add.md)를 참고하세요.

`-U<n>`
`--unified=<n>`

:   `<n>`줄의 컨텍스트로 diff를 생성합니다. 컨텍스트 줄 수의 기본값은 `diff.context`이며, 이 구성 변수가 설정되어 있지 않으면 3입니다. (`<n>` 없는 `-U`는 역사적인 우연으로 `-p`의 동의어로 조용히 허용됩니다.)

`--inter-hunk-context=<n>`

:   지정한 `<number>`줄까지 diff 헝크 사이의 컨텍스트를 표시하여, 서로 가까운 헝크들을 합칩니다. 기본값은 `diff.interHunkContext`이며, 이 구성 옵션이 설정되어 있지 않으면 0입니다.

`-C <commit>`
`--reuse-message=<commit>`

:   기존 `<commit>` 객체를 가져와 커밋을 만들 때 그 로그 메시지와 작성자 정보(타임스탬프 포함)를 재사용합니다.

`-c <commit>`
`--reedit-message=<commit>`

:   `-C`와 같지만, `-c`를 사용하면 편집기가 호출되어 사용자가 커밋 메시지를 추가로 편집할 수 있습니다.

`--fixup=[(amend|reword):]<commit>`

:   `git rebase --autosquash`로 적용할 때 `<commit>`을 "수정(fix up)"하는 새 커밋을 만듭니다. 일반 `--fixup=<commit>`은 `<commit>`의 내용을 변경하지만 로그 메시지는 그대로 두는 "fixup!" 커밋을 만듭니다. `--fixup=amend:<commit>`은 비슷하지만, `<commit>`의 로그 메시지도 "amend!" 커밋의 로그 메시지로 대체하는 "amend!" 커밋을 만듭니다. `--fixup=reword:<commit>`은 `<commit>`의 로그 메시지를 자신의 로그 메시지로 대체하지만 `<commit>`의 내용은 변경하지 않는 "amend!" 커밋을 만듭니다.

    일반 `--fixup=<commit>`으로 만든 커밋의 제목은 "fixup!" 뒤에 `<commit>`의 제목이 오는 형태이며, `git rebase --autosquash`가 특별하게 인식합니다. `-m` 옵션을 사용하여 만들어진 커밋의 로그 메시지를 보충할 수 있지만, `git rebase --autosquash`가 "fixup!" 커밋을 `<commit>`에 스쿼시하면 추가한 설명은 버려집니다.

    `--fixup=amend:<commit>`으로 만든 커밋도 비슷하지만 제목 앞에 "fixup!" 대신 "amend!"가 붙습니다. `<commit>`의 로그 메시지는 "amend!" 커밋의 로그 메시지로 복사되고 다듬을 수 있도록 편집기에서 열립니다. `git rebase --autosquash`가 "amend!" 커밋을 `<commit>`에 스쿼시하면 `<commit>`의 로그 메시지는 "amend!" 커밋의 다듬어진 로그 메시지로 대체됩니다. `--allow-empty-message`를 지정하지 않는 한 "amend!" 커밋의 로그 메시지가 비어 있으면 오류입니다.

    `--fixup=reword:<commit>`은 `--fixup=amend:<commit> --only`의 단축 표기입니다. 로그 메시지만 있는 "amend!" 커밋을 만듭니다(인덱스에 스테이징된 변경은 무시). `git rebase --autosquash`로 스쿼시되면 다른 변경 없이 `<commit>`의 로그 메시지를 대체합니다.

    "fixup!" 커밋도 "amend!" 커밋도 `git rebase --autosquash`로 적용될 때 `<commit>`의 작성자를 변경하지 않습니다. 자세한 내용은 [git-rebase(1)](git-rebase.md)를 참고하세요.

`--squash=<commit>`

:   `git rebase --autosquash`와 함께 사용할 커밋 메시지를 구성합니다. 커밋 메시지 제목은 지정한 커밋에서 가져오고 앞에 "squash! "가 붙습니다. 추가 커밋 메시지 옵션(`-m`/`-c`/`-C`/`-F`)과 함께 사용할 수 있습니다. 자세한 내용은 [git-rebase(1)](git-rebase.md)를 참고하세요.

`--reset-author`

:   `-C`/`-c`/`--amend` 옵션과 함께 사용하거나 충돌이 있는 체리픽 후 커밋할 때 사용하면, 결과 커밋의 작성자가 이제 커미터임을 선언합니다. 작성자 타임스탬프도 갱신됩니다.

`--short`

:   모의 실행(dry-run)을 할 때 짧은 형식으로 출력합니다. 자세한 내용은 [git-status(1)](git-status.md)를 참고하세요. `--dry-run`을 암시합니다.

`--branch`

:   짧은 형식에서도 브랜치와 추적 정보를 표시합니다. 자세한 내용은 [git-status(1)](git-status.md)를 참고하세요.

`--porcelain`

:   모의 실행을 할 때 porcelain에서 바로 쓸 수 있는 형식으로 출력합니다. 자세한 내용은 [git-status(1)](git-status.md)를 참고하세요. `--dry-run`을 암시합니다.

`--long`

:   모의 실행을 할 때 긴 형식으로 출력합니다. 이는 [git-status(1)](git-status.md)의 기본 출력입니다. `--dry-run`을 암시합니다.

`-z`
`--null`

:   `short` 또는 `porcelain` [git-status(1)](git-status.md) 출력을 표시할 때, 파일 이름을 있는 그대로 출력하고 항목을 *LF* 대신 *NUL*로 끝냅니다. 형식을 지정하지 않으면 `--porcelain` 출력 형식을 암시합니다. `-z` 옵션이 없으면 "특이한" 문자가 있는 파일 이름은 구성 변수 `core.quotePath`에 대해 설명된 대로 따옴표로 묶입니다([git-config(1)](git-config.md) 참고).

`-F <file>`
`--file=<file>`

:   `<file>`에서 커밋 메시지를 가져옵니다. 표준 입력에서 메시지를 읽으려면 *-*를 사용합니다.

`--author=<author>`

:   커밋 작성자를 재정의합니다. 표준 `A U Thor` &lt;author@example.`com`&gt; 형식을 사용하여 명시적인 작성자를 지정합니다. 그렇지 않으면 `<author>`를 패턴으로 간주하고 그 작성자의 기존 커밋을 검색하는 데 사용합니다(즉, `git rev-list --all -i --author=<author>`). 그런 다음 처음 발견된 해당 커밋에서 커밋 작성자를 복사합니다.

`--date=<date>`

:   커밋에 사용되는 작성자 날짜를 재정의합니다.

`-m <msg>`
`--message=<msg>`

:   `<msg>`를 커밋 메시지로 사용합니다. `-m` 옵션을 여러 개 지정하면 그 값들이 별도의 문단으로 이어 붙여집니다.

    `-m` 옵션은 `-c`, `-C`, `-F`와 상호 배타적입니다.

`-t <file>`
`--template=<file>`

:   커밋 메시지를 편집할 때 `<file>`의 내용으로 편집기를 시작합니다. `commit.template` 구성 변수는 이 옵션을 명령에 암시적으로 지정하는 데 자주 사용됩니다. 이 메커니즘은 메시지에 무엇을 어떤 순서로 작성할지에 대한 힌트로 참여자를 안내하려는 프로젝트에서 사용할 수 있습니다. 사용자가 메시지를 편집하지 않고 편집기를 종료하면 커밋이 중단됩니다. 예를 들어 `-m` 또는 `-F` 옵션 같은 다른 방법으로 메시지를 지정하면 아무 효과가 없습니다.

`-s`
`--signoff`
`--no-signoff`

:   커밋 로그 메시지 끝에 커미터의 `Signed-off-by` 트레일러를 추가합니다. 서명(signoff)의 의미는 커밋하는 프로젝트에 따라 다릅니다. 예를 들어 커미터가 프로젝트의 라이선스에 따라 작업물을 제출할 권리가 있음을 증명하거나, Developer Certificate of Origin 같은 기여자 진술에 동의함을 나타낼 수 있습니다. (Linux 커널과 Git 프로젝트에서 사용하는 것은 <https://developercertificate.org>를 참고하세요.) 해당 프로젝트에서 서명이 어떻게 사용되는지 이해하려면 기여하려는 프로젝트의 문서나 운영진에게 문의하세요.

    `--no-signoff` 옵션을 사용하여 명령줄에서 앞에 나온 `--signoff` 옵션을 무효화할 수 있습니다.

    Git에는 `--signoff` 명령줄 옵션을 기본적으로 활성화하는 구성 변수가 없으며 앞으로도 없을 것입니다. 자세한 내용은 [gitfaq(7)](gitfaq.md)의 `commit.signoff` 항목을 참고하세요.

`--trailer <token>[(=|:)<value>]`

:   트레일러로 적용할 (`<token>`, `<value>`) 쌍을 지정합니다. (예를 들어 `git commit --trailer` "Signed-off-by:C `O Mitter \` &lt;committer@example.`com`&gt;" `--trailer` "Helped-by:C `O Mitter \` &lt;committer@example.`com`&gt;"는 커밋 메시지에 `Signed-off-by` 트레일러와 `Helped-by` 트레일러를 추가합니다.) `trailer.*` 구성 변수([git-interpret-trailers(1)](git-interpret-trailers.md))를 사용하여 중복된 트레일러를 생략할지, 일련의 트레일러 중 각 트레일러가 어디에 나타날지, 그 밖의 세부 사항을 정의할 수 있습니다.

`-n`
`--verify`
`--no-verify`

:   `pre-commit` 및 `commit-msg` 훅을 우회합니다. [githooks(5)](githooks.md)도 참고하세요.

`--allow-empty`

:   보통 유일한 부모 커밋과 정확히 같은 트리를 가진 커밋을 기록하는 것은 실수이며, 명령은 그런 커밋을 만들지 못하게 합니다. 이 옵션은 그 안전장치를 우회하며, 주로 다른 SCM 인터페이스 스크립트에서 사용하기 위한 것입니다.

`--allow-empty-message`

:   [git-commit-tree(1)](git-commit-tree.md) 같은 저수준 명령을 사용하지 않고 커밋 메시지가 비어 있는 커밋을 만듭니다. `--allow-empty`와 마찬가지로 이 명령은 주로 다른 SCM 인터페이스 스크립트에서 사용하기 위한 것입니다.

`--cleanup=<mode>`

:   커밋하기 전에 제공된 커밋 메시지를 어떻게 정리할지 결정합니다. `<mode>`는 `strip`, `whitespace`, `verbatim`, `scissors`, `default` 중 하나일 수 있습니다.

    `strip`

    :   앞뒤의 빈 줄, 줄 끝의 공백, 주석을 제거하고 연속된 빈 줄을 하나로 합칩니다.

    `whitespace`

    :   \#으로 시작하는 주석을 제거하지 않는다는 점을 제외하면 `strip`과 같습니다.

    `verbatim`

    :   메시지를 전혀 변경하지 않습니다.

    `scissors`

    :   메시지를 편집할 경우, 아래에 있는 줄부터(그 줄 포함) 그 뒤의 모든 내용을 잘라 낸다는 점을 제외하면 `whitespace`와 같습니다. "#"은 `core.commentChar`로 사용자 지정할 수 있습니다.

        ```text
        # ------------------------ >8 ------------------------
        ```

    `default`

    :   메시지를 편집할 경우 `strip`과 같습니다. 그렇지 않으면 `whitespace`와 같습니다.

    기본값은 `commit.cleanup` 구성 변수로 변경할 수 있습니다([git-config(1)](git-config.md) 참고).

`-e`
`--edit`

:   `-F <file>`로 `<file>`에서, `-m <message>`로 명령줄에서, `-C <commit>`으로 `<commit>`에서 가져온 메시지를 사용자가 추가로 편집할 수 있게 합니다.

`--no-edit`

:   편집기를 실행하지 않고 선택된 커밋 메시지를 사용합니다. 예를 들어 `git commit --amend --no-edit`는 커밋 메시지를 변경하지 않고 커밋을 수정합니다.

`--amend`

:   새 커밋을 만들어 현재 브랜치의 끝을 대체합니다. 기록되는 트리는 평소와 같이 준비되며(`-i` 및 `-o` 옵션과 명시적인 pathspec의 효과 포함), `-m`, `-F`, `-c` 등의 옵션을 통해 명령줄에서 다른 메시지를 지정하지 않으면 빈 메시지 대신 원래 커밋의 메시지를 시작점으로 사용합니다. 새 커밋은 현재 커밋과 같은 부모와 작성자를 갖습니다(`--reset-author` 옵션으로 이를 무효화할 수 있음).

    이는 대략 다음과 같습니다.

    ```text
            $ git reset --soft HEAD^
            $ ... do something else to come up with the right tree ...
            $ git commit -c ORIG_HEAD
    ```

    하지만 병합 커밋을 수정하는 데도 사용할 수 있습니다.

    이미 게시된 커밋을 수정하는 경우 이력을 다시 쓰는 것의 영향을 이해해야 합니다. ([git-rebase(1)](git-rebase.md)의 "업스트림 리베이스에서 복구하기" 절을 참고하세요.)

`--no-post-rewrite`

:   `post-rewrite` 훅을 우회합니다.

`-i`
`--include`

:   지금까지 스테이징된 내용으로 커밋을 만들기 전에 명령줄에 지정된 경로의 내용도 스테이징합니다. 충돌이 있는 병합을 마무리하는 경우가 아니라면 보통 원하는 동작이 아닙니다.

`-o`
`--only`

:   다른 경로에 대해 스테이징된 내용은 무시하고, 명령줄에 지정된 경로의 업데이트된 작업 트리 내용을 가져와 커밋을 만듭니다. 명령줄에 경로가 하나라도 지정되면 이것이 `git commit`의 기본 동작 모드이며, 이 경우 이 옵션은 생략할 수 있습니다. 이 옵션을 `--amend`와 함께 지정하면 경로를 지정할 필요가 없으며, 이를 사용하여 이미 스테이징된 변경을 커밋하지 않고 마지막 커밋을 수정할 수 있습니다. `--allow-empty`와 함께 사용하는 경우에도 경로가 필요하지 않으며 빈 커밋이 만들어집니다.

`--pathspec-from-file=<file>`

:   pathspec을 명령줄 인수 대신 `<file>`로 전달합니다. `<file>`이 정확히 `-`이면 표준 입력을 사용합니다. pathspec 요소는 *LF* 또는 *CR*/*LF*로 구분됩니다. pathspec 요소는 구성 변수 `core.quotePath`에 대해 설명된 대로 따옴표로 묶을 수 있습니다([git-config(1)](git-config.md) 참고). `--pathspec-file-nul` 및 전역 `--literal-pathspecs`도 참고하세요.

`--pathspec-file-nul`

:   `--pathspec-from-file`과 함께 사용할 때만 의미가 있습니다. pathspec 요소는 *NUL* 문자로 구분되고 그 밖의 모든 문자는 문자 그대로 취급됩니다(줄 바꿈과 따옴표 포함).

`-u[<mode>]`
`--untracked-files[=<mode>]`

:   추적되지 않는 파일을 표시합니다.

    `<mode>` 매개변수는 선택 사항이며(기본값은 `all`), 추적되지 않는 파일의 처리 방식을 지정하는 데 사용됩니다. `-u`를 사용하지 않으면 기본값은 `normal`, 즉 추적되지 않는 파일과 디렉터리를 표시하는 것입니다.

    가능한 옵션은 다음과 같습니다.

    `no`

    :   추적되지 않는 파일을 표시하지 않습니다.

    `normal`

    :   추적되지 않는 파일과 디렉터리를 표시합니다.

    `all`

    :   추적되지 않는 디렉터리 안의 개별 파일도 표시합니다.

    불리언 값 `true`의 일반적인 표기는 모두 `normal`로, `false`는 `no`로 처리됩니다. 기본값은 [git-config(1)](git-config.md)에 문서화된 `status.showUntrackedFiles` 구성 변수를 사용하여 변경할 수 있습니다.

`-v`
`--verbose`

:   커밋 메시지 템플릿 맨 아래에 `HEAD` 커밋과 커밋될 내용 사이의 통합 diff를 표시하여, 커밋에 어떤 변경이 있는지 상기시킴으로써 사용자가 커밋을 설명하는 것을 돕습니다. 이 diff 출력의 줄 앞에는 #이 붙지 않는다는 점에 유의하세요. 이 diff는 커밋 메시지의 일부가 되지 않습니다. [git-config(1)](git-config.md)의 `commit.verbose` 구성 변수를 참고하세요.

    두 번 지정하면 커밋될 내용과 워크트리 파일 사이의 통합 diff, 즉 추적되는 파일의 스테이징되지 않은 변경도 추가로 표시합니다.

`-q`
`--quiet`

:   커밋 요약 메시지를 숨깁니다.

`--dry-run`

:   커밋을 만들지 않고, 커밋될 경로, 커밋되지 않은 채 남을 로컬 변경이 있는 경로, 추적되지 않는 경로의 목록을 표시합니다.

`--status`

:   편집기를 사용하여 커밋 메시지를 준비할 때 커밋 메시지 템플릿에 [git-status(1)](git-status.md)의 출력을 포함합니다. 기본적으로 켜져 있지만, 구성 변수 `commit.status`를 재정의하는 데 사용할 수 있습니다.

`--no-status`

:   편집기를 사용하여 기본 커밋 메시지를 준비할 때 커밋 메시지 템플릿에 [git-status(1)](git-status.md)의 출력을 포함하지 않습니다.

`-S[<key-id>]`
`--gpg-sign[=<key-id>]`
`--no-gpg-sign`

:   커밋에 GPG 서명을 합니다. `<key-id>`는 선택 사항이며 기본값은 커미터 ID입니다. 지정하는 경우 공백 없이 옵션에 붙여 써야 합니다. `--no-gpg-sign`은 `commit.gpgSign` 구성 변수와 앞서 나온 `--gpg-sign`을 모두 취소하는 데 유용합니다.

`--`

:   이후의 인수를 옵션으로 해석하지 않습니다.

`<pathspec>...`

:   명령줄에 `<pathspec>`이 지정되면, 인덱스에 이미 추가된 변경은 기록하지 않고 pathspec과 일치하는 파일의 내용을 커밋합니다. 이 파일들의 내용은 이전에 스테이징된 것 위에 다음 커밋을 위해서도 스테이징됩니다.

    자세한 내용은 [gitglossary(7)](gitglossary.md)의 *pathspec* 항목을 참고하세요.

## 예제

자신의 작업을 기록할 때, 작업 트리에서 수정된 파일의 내용은 `git add`로 "인덱스"라는 스테이징 영역에 임시로 저장됩니다. `git restore --staged <file>`을 사용하면 작업 트리가 아니라 인덱스에서만 파일을 마지막 커밋의 상태로 되돌릴 수 있으며, 이는 사실상 `git add`를 되돌려 이 파일의 변경이 다음 커밋에 포함되지 않게 합니다. 이 명령들로 커밋할 상태를 점진적으로 만든 후, (경로 이름 매개변수 없이) `git commit`을 사용하여 지금까지 스테이징된 것을 기록합니다. 이것이 명령의 가장 기본적인 형태입니다. 예를 들면 다음과 같습니다.

```text
$ edit hello.c
$ git rm goodbye.c
$ git add hello.c
$ git commit
```

개별 변경을 할 때마다 파일을 스테이징하는 대신, 작업 트리에서 내용이 추적되는 파일의 변경을 알아차려 대응하는 `git add`와 `git rm`을 대신 수행하도록 `git commit`에 지시할 수 있습니다. 즉, 작업 트리에 다른 변경이 없다면 다음 예제는 앞의 예제와 같은 일을 합니다.

```text
$ edit hello.c
$ rm goodbye.c
$ git commit -a
```

`git commit -a` 명령은 먼저 작업 트리를 살펴보고, `hello.c`를 수정하고 `goodbye.c`를 제거했다는 것을 알아차린 다음, 필요한 `git add`와 `git rm`을 대신 수행합니다.

여러 파일의 변경을 스테이징한 후 `git commit`에 경로 이름을 지정하여 변경이 기록되는 순서를 바꿀 수 있습니다. 경로 이름을 지정하면 명령은 지정한 경로에 대한 변경만 기록하는 커밋을 만듭니다.

```text
$ edit hello.c hello.h
$ git add hello.c hello.h
$ edit Makefile
$ git commit Makefile
```

이는 `Makefile`의 수정을 기록하는 커밋을 만듭니다. `hello.c`와 `hello.h`에 대해 스테이징된 변경은 결과 커밋에 포함되지 않습니다. 하지만 그 변경이 사라진 것은 아닙니다. 여전히 스테이징되어 있으며 단지 보류되었을 뿐입니다. 위의 일련의 명령을 실행한 후 다음을 실행하면,

```text
$ git commit
```

이 두 번째 커밋은 예상대로 `hello.c`와 `hello.h`의 변경을 기록합니다.

(`git merge` 또는 `git pull`로 시작한) 병합이 충돌 때문에 중지된 후, 깔끔하게 병합된 경로는 이미 커밋되도록 스테이징되어 있고 충돌한 경로는 병합되지 않은 상태로 남습니다. 먼저 `git status`로 어떤 경로가 충돌하는지 확인하고, 작업 트리에서 수동으로 고친 후, 평소처럼 `git add`로 결과를 스테이징해야 합니다.

```text
$ git status | grep unmerged
unmerged: hello.c
$ edit hello.c
$ git add hello.c
```

충돌을 해결하고 결과를 스테이징하면 `git ls-files -u`는 더 이상 충돌한 경로를 언급하지 않습니다. 완료되면 `git commit`을 실행하여 마침내 병합을 기록합니다.

```text
$ git commit
```

자신의 변경을 기록하는 경우와 마찬가지로 `-a` 옵션을 사용하여 타이핑을 줄일 수 있습니다. 한 가지 차이점은 병합을 해결하는 동안에는 경로 이름과 함께 `git commit`을 사용하여 변경이 커밋되는 순서를 바꿀 수 없다는 것입니다. 병합은 단일 커밋으로 기록되어야 하기 때문입니다. 실제로 경로 이름을 지정하면 명령은 실행을 거부합니다(단, `-i` 옵션 참고).

## 커밋 정보

작성자와 커미터 정보는 다음 환경 변수가 설정되어 있으면 그 변수에서 가져옵니다.

- `GIT_AUTHOR_NAME`
- `GIT_AUTHOR_EMAIL`
- `GIT_AUTHOR_DATE`
- `GIT_COMMITTER_NAME`
- `GIT_COMMITTER_EMAIL`
- `GIT_COMMITTER_DATE`

(참고: "&lt;", "&gt;", "\\n"은 제거됩니다)

작성자와 커미터의 이름은 관례상 어떤 형태의 개인 이름(즉, 다른 사람들이 당신을 부르는 이름)이지만, Git은 특정 형태를 강제하거나 요구하지 않습니다. 위에 나열된 제약 조건에 따라 임의의 유니코드를 사용할 수 있습니다. 이 이름은 인증에 아무 영향을 주지 않습니다. 인증에 대해서는 [git-config(1)](git-config.md)의 `credential.username` 변수를 참고하세요.

이 환경 변수 (중 일부)가 설정되어 있지 않으면 정보는 구성 항목 `user.name`과 `user.email`에서 가져옵니다. 이들이 없으면 환경 변수 `EMAIL`에서 가져오고, 그것도 설정되어 있지 않으면 시스템 사용자 이름과 발신 메일에 사용되는 호스트 이름(`/etc/mailname`에서 가져오며, 그 파일이 없으면 정규화된 전체 호스트 이름으로 대체)을 사용합니다.

`author.name`과 `committer.name` 및 대응하는 이메일 옵션은 설정된 경우 `user.name`과 `user.email`을 재정의하며, 환경 변수에 의해 다시 재정의됩니다.

일반적인 사용법은 `user.name`과 `user.email` 변수만 설정하는 것입니다. 다른 옵션은 더 복잡한 사용 사례를 위해 제공됩니다.

## 날짜 형식

`GIT_AUTHOR_DATE`와 `GIT_COMMITTER_DATE` 환경 변수는 다음 날짜 형식을 지원합니다.

Git 내부 형식

:   `<unix-timestamp> <time-zone-offset>` 형식이며, `<unix-timestamp>`는 UNIX 에포크 이후 경과한 초 수입니다. `<time-zone-offset>`은 UTC로부터의 양수 또는 음수 오프셋입니다. 예를 들어 CET(UTC보다 1시간 빠름)는 `+0100`입니다.

    `<unix-timestamp>` 앞에 `@`를 붙이는 것이 더 안전합니다(예: `@0 +0000`). 그러면 Git이 이를 원시 타임스탬프로 해석하도록 강제합니다. `YYYYMMDD` 같은 다른 날짜 형식과 혼동하지 않도록 100,000,000보다 작은 값(9자리보다 적은 값)에는 반드시 붙여야 합니다.

RFC 2822

:   RFC 2822에서 설명하는 표준 날짜 형식입니다. 예: `Thu, 07 Apr 2005 22:13:13 +0200`.

ISO 8601

:   ISO 8601 표준으로 지정된 시간과 날짜입니다. 예: `2005-04-07T22:13:13`. 파서는 `T` 문자 대신 공백도 받아들입니다. 초의 소수 부분은 무시됩니다. 예를 들어 `2005-04-07T22:13:13.019`는 `2005-04-07T22:13:13`으로 처리됩니다.

    !!! note "Note"

        또한 날짜 부분은 `YYYY.MM.DD`, `MM/DD/YYYY`, `DD.MM.YYYY` 형식으로도 쓸 수 있습니다.

위의 모든 날짜 형식을 인식하는 것 외에도 `--date` 옵션은 "yesterday"나 "last Friday at noon" 같은 상대 날짜처럼 사람에게 더 친숙한 다른 날짜 형식도 해석하려고 시도합니다.

## 논의

필수는 아니지만, 커밋 메시지는 변경 사항을 요약하는 짧은(50자 이하) 한 줄로 시작하고, 빈 줄을 하나 둔 다음, 더 자세한 설명을 쓰는 것이 좋습니다. 커밋 메시지에서 첫 번째 빈 줄까지의 글은 커밋 제목으로 취급되며, 이 제목은 Git 전반에서 사용됩니다. 예를 들어 [git-format-patch(1)](git-format-patch.md)는 커밋을 이메일로 바꾸면서 제목은 Subject 줄에, 커밋의 나머지 부분은 본문에 사용합니다.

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

## 환경 변수와 구성 변수

커밋 로그 메시지를 편집하는 데 쓰는 편집기는 `GIT_EDITOR` 환경 변수, `core.editor` 구성 변수, `VISUAL` 환경 변수, `EDITOR` 환경 변수 중에서 (이 순서대로) 선택됩니다. 자세한 내용은 [git-var(1)](git-var.md)을 참고하세요.

이 절에서 이 줄 위의 모든 내용은 [git-config(1)](git-config.md) 문서에서 가져온 것이 아닙니다. 다음 내용은 그 문서에 있는 것과 같습니다.

`commit.cleanup`

:   이 설정은 `git commit`의 `--cleanup` 옵션 기본값을 재정의합니다. 주석 문자(`core.commentChar`, 기본값 #)로 시작하는 줄을 로그 메시지에 항상 유지하고 싶을 때 기본값을 바꾸면 유용합니다. 이 경우 `git config commit.cleanup whitespace`를 실행하면 됩니다(이렇게 하면 커밋 로그 템플릿에서 주석 문자로 시작하는 도움말 줄을 직접 제거해야 한다는 점에 유의하세요).

`commit.gpgSign`

:   모든 커밋에 GPG 서명을 해야 하는지 지정하는 불리언입니다. 리베이스 같은 작업을 할 때 이 옵션을 사용하면 많은 수의 커밋에 서명하게 될 수 있습니다. GPG 암호 구문을 여러 번 입력하지 않도록 에이전트를 사용하면 편리할 수 있습니다.

`commit.status`

:   편집기로 커밋 메시지를 준비할 때 커밋 메시지 템플릿에 상태 정보를 포함할지 활성화/비활성화하는 불리언입니다. 기본값은 `true`입니다.

`commit.template`

:   새 커밋 메시지의 템플릿으로 사용할 파일의 경로 이름을 지정합니다.

`commit.verbose`

:   `git commit`의 상세 출력 수준을 지정하는 불리언 또는 정수입니다.

## 훅

이 명령은 `commit-msg`, `prepare-commit-msg`, `pre-commit`, `post-commit`, `post-rewrite` 훅을 실행할 수 있습니다. 자세한 내용은 [githooks(5)](githooks.md)를 참고하세요.

## 파일

`$GIT_DIR/COMMIT_EDITMSG`

:   이 파일에는 진행 중인 커밋의 커밋 메시지가 들어 있습니다. `git commit`이 커밋을 만들기 전에 오류로 종료되면 사용자가 (예를 들어 편집기 세션에서) 제공한 커밋 메시지를 이 파일에서 찾을 수 있지만, 다음에 `git commit`을 호출하면 덮어쓰입니다.

## 함께 보기

[git-add(1)](git-add.md), [git-rm(1)](git-rm.md), [git-mv(1)](git-mv.md), [git-merge(1)](git-merge.md), [git-commit-tree(1)](git-commit-tree.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
