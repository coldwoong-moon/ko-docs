<!-- 원문: https://git-scm.com/docs/git-am | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-am(1)

## 이름

git-am - 메일박스의 일련의 패치 적용하기

## 개요

```text
git am [--signoff] [--keep] [--[no-]keep-cr] [--[no-]utf8] [--[no-]verify]
	 [--[no-]3way] [--interactive] [--committer-date-is-author-date]
	 [--ignore-date] [--ignore-space-change | --ignore-whitespace]
	 [--whitespace=<action>] [-C<n>] [-p<n>] [--directory=<dir>]
	 [--exclude=<path>] [--include=<path>] [--reject] [-q | --quiet]
	 [--[no-]scissors] [-S[<key-id>]] [--patch-format=<format>]
	 [--quoted-cr=<action>]
	 [--empty=(stop|drop|keep)]
	 [(<mbox> | <Maildir>)…]
git am (--continue | --skip | --abort | --quit | --retry | --show-current-patch[=(diff|raw)] | --allow-empty)
```

## 설명

메일박스에 있는 메일 메시지를 커밋 로그 메시지, 작성자 정보, 패치로 분리하여 현재 브랜치에 적용합니다. 병합이 없는 일직선 히스토리의 브랜치에서 실행한 [git-format-patch(1)](git-format-patch.md)의 역연산이라고 생각할 수 있습니다.

## 옵션

`(<mbox>|<Maildir>)...`

:   패치를 읽어 올 메일박스 파일의 목록입니다. 이 인수를 제공하지 않으면 명령은 표준 입력에서 읽습니다. 디렉터리를 제공하면 Maildir로 취급됩니다.

`-s`
`--signoff`

:   자신의 커미터 ID를 사용하여 커밋 메시지에 `Signed-off-by` 트레일러를 추가합니다([git-interpret-trailers(1)](git-interpret-trailers.md) 참고). 자세한 내용은 [git-commit(1)](git-commit.md)의 signoff 옵션을 참고하세요.

`-k`
`--keep`

:   [git-mailinfo(1)](git-mailinfo.md)에 `-k` 플래그를 전달합니다.

`--keep-non-patch`

:   [git-mailinfo(1)](git-mailinfo.md)에 `-b` 플래그를 전달합니다.

`--keep-cr`
`--no-keep-cr`

:   `--keep-cr`을 사용하면 줄 끝의 CR을 제거하지 않도록 [git-mailsplit(1)](git-mailsplit.md)을 같은 옵션으로 호출합니다. `am.keepcr` 구성 변수를 사용하여 기본 동작을 지정할 수 있습니다. `--no-keep-cr`은 `am.keepcr`을 재정의하는 데 유용합니다.

`-c`
`--scissors`

:   본문에서 가위 줄 앞의 모든 내용을 제거합니다([git-mailinfo(1)](git-mailinfo.md) 참고). `mailinfo.scissors` 구성 변수를 사용하여 기본으로 활성화할 수 있습니다.

`--no-scissors`

:   가위 줄을 무시합니다([git-mailinfo(1)](git-mailinfo.md) 참고).

`--quoted-cr=<action>`

:   이 플래그는 [git-mailinfo(1)](git-mailinfo.md)로 전달됩니다.

`--empty=(drop|keep|stop)`

:   패치가 없는 이메일 메시지를 처리하는 방법입니다.

    `drop`

    :   이메일 메시지를 건너뜁니다.

    `keep`

    :   이메일 메시지의 내용을 로그로 하는 빈 커밋을 만듭니다.

    `stop`

    :   명령이 실패하고 현재 `am` 세션 중간에 중지됩니다. 이것이 기본 동작입니다.

`-m`
`--message-id`

:   `Message-ID` 헤더가 커밋 메시지에 추가되도록 [git-mailinfo(1)](git-mailinfo.md)에 `-m` 플래그를 전달합니다. `am.messageid` 구성 변수를 사용하여 기본 동작을 지정할 수 있습니다.

`--no-message-id`

:   커밋 메시지에 Message-ID 헤더를 추가하지 않습니다. `--no-message-id`는 `am.messageid`를 재정의하는 데 유용합니다.

`-q`
`--quiet`

:   조용히 실행합니다. 오류 메시지만 출력합니다.

`-u`
`--utf8`

:   [git-mailinfo(1)](git-mailinfo.md)에 `-u` 플래그를 전달합니다. 이메일에서 가져온 커밋 로그 메시지 제안을 UTF-8 인코딩으로 다시 인코딩합니다(프로젝트가 선호하는 인코딩이 UTF-8이 아니면 구성 변수 `i18n.commitEncoding`을 사용하여 지정할 수 있습니다).

    이전 버전의 git에서는 선택 사항이었지만 이제 기본값입니다. `--no-utf8`을 사용하여 이를 재정의할 수 있습니다.

`--no-utf8`

:   [git-mailinfo(1)](git-mailinfo.md)에 `-n` 플래그를 전달합니다.

`-3`
`--3way`
`--no-3way`

:   패치가 깔끔하게 적용되지 않을 때, 패치가 적용 대상인 블롭의 식별 정보를 기록하고 있고 해당 블롭이 로컬에 있으면 3방향 병합으로 대체합니다. `--no-3way`를 사용하여 `am.threeWay` 구성 변수를 재정의할 수 있습니다. 자세한 내용은 [git-config(1)](git-config.md)의 `am.threeWay`를 참고하세요.

`--rerere-autoupdate`
`--no-rerere-autoupdate`

:   rerere 메커니즘이 현재 충돌에 기록된 해결 방법을 재사용하여 작업 트리의 파일을 업데이트한 후, 해결 결과로 인덱스도 업데이트하도록 허용합니다. `--no-rerere-autoupdate`는 별도의 [git-add(1)](git-add.md)로 결과를 인덱스에 커밋하기 전에 [git-rerere(1)](git-rerere.md)가 한 일을 다시 확인하고 잠재적인 잘못된 병합을 찾아내는 좋은 방법입니다.

`--ignore-space-change`
`--ignore-whitespace`
`--whitespace=<action>`
`-C<n>`
`-p<n>`
`--directory=<dir>`
`--exclude=<path>`
`--include=<path>`
`--reject`

:   이 플래그들은 패치를 적용하는 [git-apply(1)](git-apply.md) 프로그램에 전달됩니다.

    `--whitespace` 옵션의 유효한 `<action>`은 `nowarn`, `warn`, `fix`, `error`, `error-all`입니다.

`--patch-format`

:   기본적으로 명령은 패치 형식을 자동으로 감지하려고 시도합니다. 이 옵션을 사용하면 자동 감지를 건너뛰고 패치를 어떤 형식으로 해석할지 지정할 수 있습니다. 유효한 형식은 mbox, mboxrd, stgit, stgit-series, hg입니다.

`-i`
`--interactive`

:   대화형으로 실행합니다.

`--verify`
`-n`
`--no-verify`

:   `pre-applypatch`와 `applypatch-msg` 훅을 실행합니다. 이것이 기본값입니다. 이 훅들을 건너뛰려면 `-n` 또는 `--no-verify`를 사용합니다. [githooks(5)](githooks.md)도 참고하세요.

    `post-applypatch`는 건너뛸 수 없습니다.

`--committer-date-is-author-date`

:   기본적으로 명령은 이메일 메시지의 날짜를 커밋 작성자 날짜로 기록하고, 커밋 생성 시각을 커미터 날짜로 사용합니다. 이 옵션을 사용하면 작성자 날짜와 같은 값을 사용하여 커미터 날짜를 속일 수 있습니다.

    !!! warning "Warning"

        히스토리 순회 메커니즘은 커밋의 타임스탬프가 감소하지 않는다고 가정합니다. 이 옵션을 정말로 사용해야 하는지 고려해야 합니다. 그런 다음, 적용하는 가장 오래된 패치보다 (커밋 날짜 기준으로) 더 오래된 커밋을 기반으로 그 위에 커밋을 적용할 때만 커미터 날짜를 재정의하기 위해 이 옵션을 사용해야 합니다.

`--ignore-date`

:   기본적으로 명령은 이메일 메시지의 날짜를 커밋 작성자 날짜로 기록하고, 커밋 생성 시각을 커미터 날짜로 사용합니다. 이 옵션을 사용하면 커미터 날짜와 같은 값을 사용하여 작성자 날짜를 속일 수 있습니다.

`--skip`

:   현재 패치를 건너뜁니다. 중단된 패치를 다시 시작할 때만 의미가 있습니다.

`-S[<key-id>]`
`--gpg-sign[=<key-id>]`
`--no-gpg-sign`

:   커밋에 GPG 서명을 합니다. `<key-id>`는 선택 사항이며 기본값은 커미터 ID입니다. 지정하는 경우 공백 없이 옵션에 붙여 써야 합니다. `--no-gpg-sign`은 `commit.gpgSign` 구성 변수와 앞서 나온 `--gpg-sign`을 모두 취소하는 데 유용합니다.

`--continue`
`-r`
`--resolved`

:   패치 실패(예: 충돌하는 패치를 적용하려는 시도) 후, 사용자가 패치를 손으로 적용했고 인덱스 파일에 적용 결과가 저장되어 있는 상태입니다. 이메일 메시지에서 추출한 작성자 정보 및 커밋 로그와 현재 인덱스 파일을 사용하여 커밋을 만들고 계속합니다.

`--resolvemsg=<msg>`

:   패치 실패가 발생하면 종료하기 전에 `<msg>`를 화면에 출력합니다. 이는 실패를 처리하려면 `--continue` 또는 `--skip`을 사용하라고 알려 주는 표준 메시지를 재정의합니다. [git-rebase(1)](git-rebase.md)와 [git-am(1)](#) 사이의 내부 용도로만 쓰입니다.

`--abort`

:   원래 브랜치를 복원하고 패치 작업을 중단합니다. am 작업에 관련된 파일의 내용을 am 이전 상태로 되돌립니다.

`--quit`

:   패치 작업을 중단하지만 `HEAD`와 인덱스는 건드리지 않습니다.

`--retry`

:   마지막으로 충돌한 패치를 다시 적용하려고 시도합니다. 일반적으로 재시도에 추가 옵션(예: `--3way`)을 전달할 때만 유용합니다. 그렇지 않으면 같은 실패를 다시 보게 될 뿐이기 때문입니다.

`--show-current-patch[=(diff|raw)]`

:   충돌 때문에 [git-am(1)](#)이 중지된 메시지를 표시합니다. `raw`가 지정되면 이메일 메시지의 원시 내용을 표시하고, `diff`이면 diff 부분만 표시합니다. 기본값은 `raw`입니다.

`--allow-empty`

:   패치가 없는 입력 이메일 메시지에서 패치 실패가 발생한 후, 이메일 메시지의 내용을 로그 메시지로 하는 빈 커밋을 만듭니다.

## 논의

커밋 작성자 이름은 메시지의 "From: " 줄에서, 커밋 작성자 날짜는 메시지의 "Date: " 줄에서 가져옵니다. "Subject: " 줄은 공통 접두사 "[PATCH &lt;anything&gt;]"를 제거한 후 커밋의 제목으로 사용됩니다. "Subject: " 줄은 커밋이 무엇에 관한 것인지 한 줄의 텍스트로 간결하게 설명해야 합니다.

본문이 "From: ", "Date: ", "Subject: " 줄로 시작하면 헤더에서 가져온 해당 커밋 작성자 이름과 제목 값을 재정의합니다.

커밋 메시지는 "Subject: "에서 가져온 제목, 빈 줄, 그리고 패치가 시작되는 곳까지의 메시지 본문으로 구성됩니다. 각 줄 끝의 불필요한 공백은 자동으로 제거됩니다.

패치는 메시지 바로 뒤에 인라인으로 있어야 합니다. 다음 형식의 줄은

- 대시 세 개와 줄 끝, 또는
- `diff -`로 시작하는 줄, 또는
- \`Index: \`로 시작하는 줄

패치의 시작으로 간주되며, 커밋 로그 메시지는 그러한 줄이 처음 나타나기 전에 끝납니다.

이는 커밋 메시지의 내용이 의도치 않게 처리를 중단시킬 수 있음을 의미합니다(아래의 [주의 사항](#caveats) 섹션 참고).

처음 [git-am(1)](#)을 호출할 때 처리할 메일박스의 이름을 지정합니다. 적용되지 않는 첫 번째 패치를 만나면 중간에 중단됩니다. 다음 두 가지 방법 중 하나로 복구할 수 있습니다.

1. `--skip` 옵션으로 명령을 다시 실행하여 현재 패치를 건너뜁니다.
2. 작업 디렉터리에서 충돌을 손으로 해결하고, 패치가 만들어 냈어야 할 상태가 되도록 인덱스 파일을 업데이트합니다. 그런 다음 `--continue` 옵션으로 명령을 실행합니다.

명령은 현재 작업이 끝날 때까지 새 메일박스의 처리를 거부하므로, 처음부터 다시 시작하기로 했다면 메일박스 이름으로 명령을 실행하기 전에 `git am --abort`를 실행하세요.

패치가 적용되기 전에 `ORIG_HEAD`가 현재 브랜치의 끝으로 설정됩니다. 이는 잘못된 브랜치에서 [git-am(1)](#)을 실행했거나, 메일박스를 변경하여 더 쉽게 고칠 수 있는 오류가 커밋에 있는 경우(예: `From:` 줄의 오류)처럼 여러 커밋에 문제가 있을 때 유용합니다.

## 주의 사항

[git-format-patch(1)](git-format-patch.md)의 출력은 [git-am(1)](#)으로 적용할 때 다른 커밋 메시지가 될 수 있습니다. 적용되는 패치도 생성된 패치와 다를 수 있으며, 패치 적용이 완전히 실패할 수도 있습니다. 구문 규칙은 위의 [논의](#discussion) 섹션을 참고하세요.

이는 커밋 메시지에 들여쓰지 않은 diff가 있을 때 특히 문제가 됩니다. 커밋 메시지의 diff가 패치 섹션과 함께 적용되거나, 패치 대상이 적용되지 않아 패치 적용 메커니즘이 오작동할 수 있습니다. 예를 들어 Markdown 코드 블록 안의 diff가 원인일 수 있습니다.

이에 대한 해결책은 문제를 일으킬 수 있는 diff나 다른 텍스트를 들여쓰는 것입니다.

메일박스에서 직접 패치를 적용하는 경우에는 이러한 충실도 손실을 쉽게 알아차릴 수 있을지도 모릅니다. 하지만 Git에서 비롯된 변경이 대량으로 적용될 수도 있으며, 이 경우에는 알아차리기가 훨씬 더 어렵습니다. 예를 들어 패치 파일을 사용하여 업스트림 저장소의 커밋 위에 변경을 적용하는 Linux 배포판이 그럴 수 있습니다. 이는 이 동작이 이메일 워크플로에만 영향을 주는 것이 아님을 보여 줍니다.

이러한 제한 때문에 `patch`(1) 같은 범용 유틸리티를 대신 사용하고 싶을 수 있습니다. 하지만 `patch`(1)는 ([git-am(1)](#)처럼) 들여쓰지 않은 diff를 찾을 뿐 아니라 들여쓴 diff도 적용하려고 시도합니다.

## 훅

이 명령은 `applypatch-msg`, `pre-applypatch`, `post-applypatch` 훅을 실행할 수 있습니다. 자세한 내용은 [githooks(5)](githooks.md)를 참고하세요.

`--verify`/`-n`/`--no-verify` 옵션을 참고하세요.

## 구성

이 섹션에서 이 줄 아래의 모든 내용은 [git-config(1)](git-config.md) 문서에서 선별하여 포함한 것입니다. 내용은 그 문서에 있는 것과 같습니다.

`am.keepcr`

:   참이면 [git-am(1)](#)은 mbox 형식의 패치에 대해 `--keep-cr` 매개변수로 [git-mailsplit(1)](git-mailsplit.md)을 호출합니다. 이 경우 [git-mailsplit(1)](git-mailsplit.md)은 `\r\n`으로 끝나는 줄에서 `\r`을 제거하지 않습니다. 명령줄에서 `--no-keep-cr`을 지정하여 재정의할 수 있습니다.

`am.threeWay`

:   기본적으로 [git-am(1)](#)은 패치가 깔끔하게 적용되지 않으면 실패합니다. 이 설정을 참으로 하면, 패치에 적용 대상 블롭의 신원이 기록되어 있고 그 블롭이 로컬에 있을 때 3-way 병합으로 대체하도록 [git-am(1)](#)에 지시합니다(명령줄에서 `--3way` 옵션을 지정하는 것과 동등합니다). 기본값은 `false`입니다.

`am.messageId`

:   [git-am(1)](#)을 사용할 때 이메일 헤더를 바탕으로 커밋에 `Message-ID` 트레일러를 추가합니다([git-interpret-trailers(1)](git-interpret-trailers.md) 참고). `--message-id`와 `--no-message-id` 옵션도 참고하세요.

## 함께 보기

[git-apply(1)](git-apply.md), [git-format-patch(1)](git-format-patch.md).

## GIT

[git(1)](git.md) 모음의 일부입니다.
