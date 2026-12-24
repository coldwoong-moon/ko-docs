<!-- 원문: https://git-scm.com/docs/git-push | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-push(1)

## 이름

git-push - 원격 참조와 연관된 객체 갱신

## 개요

```text
git push [--all | --branches | --mirror | --tags] [--follow-tags] [--atomic] [-n | --dry-run] [--receive-pack=<git-receive-pack>]
	 [--repo=<repository>] [-f | --force] [-d | --delete] [--prune] [-q | --quiet] [-v | --verbose]
	 [-u | --set-upstream] [-o <string> | --push-option=<string>]
	 [--[no-]signed | --signed=(true|false|if-asked)]
	 [--force-with-lease[=<refname>[:<expect>]] [--force-if-includes]]
	 [--no-verify] [<repository> [<refspec>…]]
```

## 설명

로컬 저장소를 바탕으로 하나 이상의 원격 저장소에 있는 하나 이상의 브랜치, 태그 또는 다른 참조를 갱신하고, 아직 원격에 없는 필요한 데이터를 모두 보냅니다.

가장 간단하게 푸시하는 방법은 `git push <remote> <branch>`입니다. `git push origin main`은 로컬 `main` 브랜치를 `origin`이라는 원격의 `main` 브랜치로 푸시합니다.

원격 그룹을 사용하여 여러 원격에 한 번에 푸시할 수도 있습니다. 원격 그룹은 git 구성에서 `remotes.<name>`으로 구성하는, 이름이 붙은 원격 목록입니다.

```text
$ git config remotes.all-remotes "origin gitlab backup"
```

그러면 `git push all-remotes`는 각각에 대해 개별적으로 `git push`를 실행한 것처럼 `origin`, `gitlab`, `backup`에 차례로 푸시합니다. 각 원격에는 자체 푸시 매핑 구성을 사용하여 독립적으로 푸시합니다. 구성 파일에 `remotes.<group>` 항목이 있습니다. ([git-config(1)](git-config.md) 참고.)

`<repository>` 인수의 기본값은 현재 브랜치의 업스트림이며, 구성된 업스트림이 없으면 `origin`입니다.

푸시할 브랜치, 태그 또는 다른 참조를 결정하기 위해 Git은 다음을 (우선순위 순으로) 사용합니다.

1. `<refspec>` 인수(예: `git push origin main`의 `main`) 또는 `--all`, `--mirror`, `--tags` 옵션
2. 푸시 대상 저장소의 `remote.<name>.push` 구성
3. `push.default` 구성. 기본값은 `push.default=simple`이며, 현재 브랜치와 이름이 같은 브랜치로 푸시합니다. `push.default`에 대한 자세한 내용은 아래의 [구성](#CONFIGURATION) 절을 참고하세요.

`push.default`의 설정에 따라, 현재 브랜치의 업스트림을 설정하지 않았으면 `git push`가 실패할 수 있습니다. 업스트림을 설정하고 사용하는 방법에 대한 자세한 내용은 아래의 [업스트림 브랜치](#UPSTREAM-BRANCHES) 절을 참고하세요.

저장소에 *훅*을 설정하면 그 저장소로 푸시할 때마다 흥미로운 일이 일어나게 할 수 있습니다. [git-receive-pack(1)](git-receive-pack.md) 문서를 참고하세요.

## 옵션 {#OPTIONS}

`<repository>`

:   푸시 작업의 대상인 "원격" 저장소입니다. 이 매개변수는 URL(아래의 [GIT URL](#URLS) 절 참고), 원격의 이름(아래의 [원격 저장소](#REMOTES) 절 참고), 원격 그룹의 이름(아래의 [원격 그룹](#REMOTE-GROUPS) 절 참고) 중 하나일 수 있습니다.

`<refspec>...`

:   어떤 대상 참조를 어떤 소스 객체로 갱신할지 지정합니다.

    refspec의 형식은 [`+]<src>[:<dst>`]이며, 예를 들면 `main`, `main:other`, `HEAD^:refs/heads/main`입니다.

    `<src>`는 대개 푸시할 로컬 브랜치의 이름이지만, 임의의 "SHA-1 표현식"일 수도 있습니다([gitrevisions(7)](gitrevisions.md) 참고).

    `<dst>`는 원격 측에서 어떤 참조를 갱신할지 결정합니다. 임의의 표현식이 아니라 브랜치, 태그 또는 다른 참조의 이름이어야 합니다.

    `+`는 선택 사항이며 `--force`와 같은 일을 합니다.

    refspec은 정확한 소스와 대상을 지정하는 완전히 확장된 형식(예: `refs/heads/main:refs/heads/main`)이나 더 짧은 형식(예: `main` 또는 `main:other`)으로 작성할 수 있습니다. refspec이 확장되는 규칙과 그 밖의 여러 특수 refspec 형식은 다음과 같습니다.

    - `:<dst>`가 없는 `<src>`는 `remote.<repository>.push` 구성이 다른 `<dst>`를 지정하지 않는 한 `<src>`와 같은 참조를 갱신한다는 의미입니다. 예를 들어 `main`이 브랜치이면 refspec `main`은 `main:refs/heads/main`으로 확장됩니다.
    - `<dst>`가 &lt;repository&gt; 원격의 참조를 모호함 없이 가리키면 그 참조로 확장합니다. 예를 들어 `v1.0`이 원격의 태그이면 `HEAD:v1.0`은 `HEAD:refs/tags/v1.0`으로 확장됩니다.
    - `<src>`가 `refs/heads/` 또는 `refs/tags/`로 시작하는 참조로 해석되면 그것을 &lt;dst&gt; 앞에 붙입니다. 예를 들어 `main`이 브랜치이면 `main:other`는 `main:refs/heads/other`로 확장됩니다.
    - 특수 refspec `:`(fast-forward가 아닌 갱신을 허용하려면 `+:`)는 "일치하는" 브랜치를 푸시하도록 Git에 지시합니다. 로컬 측에 있는 모든 브랜치에 대해, 원격 측에 같은 이름의 브랜치가 이미 있으면 원격 측을 갱신합니다.
    - `<src>`에는 단순한 패턴 일치를 나타내는 `*`가 포함될 수 있습니다. 패턴과 일치하는 모든 참조와 일치하는 글롭처럼 동작합니다. `<src>`와 `<dst>` 양쪽에 `*`가 하나씩만 있어야 합니다. 소스에서 일치한 내용으로 \*를 대체하여 참조를 대상에 대응시킵니다. 예를 들어 `refs/heads/*:refs/heads/*`는 모든 브랜치를 푸시합니다.
    - `^`로 시작하는 refspec은 부정 refspec입니다. 제외할 참조를 지정합니다. 참조는 하나 이상의 긍정 refspec과 일치하고 어떤 부정 refspec과도 일치하지 않으면 일치하는 것으로 간주됩니다. 부정 refspec은 패턴 refspec일 수 있습니다. `<src>`만 포함해야 합니다. 전체를 적은 16진수 객체 이름도 지원하지 않습니다. 예를 들어 `git push origin` 'refs/heads/\*' '^refs/heads/dev-\*'는 `dev-`로 시작하는 브랜치를 제외한 모든 브랜치를 푸시합니다.
    - `<src>`가 비어 있으면 원격 저장소에서 `<dst>` 참조를 삭제합니다. 예를 들어 `git push origin :dev`는 `dev` 브랜치를 삭제합니다.
    - `tag <tag>`는 `refs/tags/<tag>:refs/tags/<tag>`로 확장됩니다. `git push origin tag v1.0`에서 인수 `tag`와 `v1.0`은 별개이므로, 엄밀히 말해 이는 refspec이 아니라 `git push`의 특수 구문입니다.
    - refspec을 모호함 없이 확장할 수 없으면 무엇을 시도했는지 나타내는 오류를 내고, `advice.pushUnqualifiedRefname` 구성([git-config(1)](git-config.md) 참고)에 따라 어떤 refs/ 네임스페이스로 푸시하려 했을지 제안합니다.

모든 갱신이 허용되는 것은 아닙니다. 자세한 내용은 아래의 [푸시 규칙](#PUSH_RULES)을 참고하세요.

`--all`
`--branches`

:   모든 브랜치(즉, `refs/heads/` 아래의 참조)를 푸시합니다. 다른 &lt;refspec&gt;과 함께 사용할 수 없습니다.

`--prune`

:   로컬에 대응하는 브랜치가 없는 원격 브랜치를 제거합니다. 예를 들어 이름이 같은 로컬 브랜치가 더 이상 없으면 원격 브랜치 `tmp`가 제거됩니다. 이 옵션은 refspec도 따릅니다. 예를 들어 `git push --prune remote refs/heads/*:refs/tmp/*`는 `refs/heads/foo`가 없으면 원격의 `refs/tmp/foo`가 제거되도록 합니다.

`--mirror`

:   푸시할 참조를 하나하나 지정하는 대신, `refs/` 아래의 모든 참조(`refs/heads/`, `refs/remotes/`, `refs/tags/`를 포함하지만 이에 국한되지 않음)를 원격 저장소로 미러링하도록 지정합니다. 새로 만든 로컬 참조는 원격 측으로 푸시되고, 로컬에서 갱신된 참조는 원격 측에서 강제로 갱신되며, 삭제된 참조는 원격 측에서 제거됩니다. 구성 옵션 `remote.<remote>.mirror`가 설정되어 있으면 이것이 기본값입니다.

`-n`
`--dry-run`

:   실제로 업데이트를 보내는 것을 제외한 모든 작업을 수행합니다.

`--porcelain`

:   기계가 읽을 수 있는 출력을 생성합니다. 각 참조의 출력 상태 줄은 탭으로 구분되며 표준 오류 대신 표준 출력으로 전송됩니다. 참조의 전체 심볼릭 이름이 표시됩니다.

`-d`
`--delete`

:   나열한 모든 참조를 원격 저장소에서 삭제합니다. 모든 참조 앞에 콜론을 붙이는 것과 같습니다.

`--tags`

:   명령줄에 명시적으로 나열한 refspec에 더해 `refs/tags` 아래의 모든 참조를 푸시합니다.

`--follow-tags`

:   이 옵션이 없어도 푸시될 모든 참조를 푸시하고, `refs/tags`에 있는 주석 태그 중 원격에는 없지만 푸시되는 참조에서 도달 가능한 commit-ish를 가리키는 태그도 푸시합니다. 구성 변수 `push.followTags`로도 지정할 수 있습니다. 자세한 내용은 [git-config(1)](git-config.md)의 `push.followTags`를 참고하세요.

`--signed`
`--no-signed`
`--signed=(true|false|if-asked)`

:   수신 측의 참조를 갱신하는 푸시 요청에 GPG 서명을 하여, 훅이 이를 확인하거나 로그에 남길 수 있게 합니다. 가능한 값은 다음과 같습니다.

    `false`
    `--no-signed`

    :   서명을 시도하지 않습니다.

    `true`
    `--signed`

    :   서버가 서명된 푸시를 지원하지 않으면 푸시가 실패합니다.

    `if-asked`

    :   서버가 서명된 푸시를 지원하는 경우에만 서명합니다. 실제 `gpg --sign` 호출이 실패하는 경우에도 푸시가 실패합니다. 수신 측에 대한 자세한 내용은 [git-receive-pack(1)](git-receive-pack.md)을 참고하세요.

`--atomic`
`--no-atomic`

:   가능하면 원격 측에서 원자적 트랜잭션을 사용합니다. 모든 참조가 갱신되거나, 오류가 발생하면 어떤 참조도 갱신되지 않습니다. 서버가 원자적 푸시를 지원하지 않으면 푸시가 실패합니다.

`-o <option>`
`--push-option=<option>`

:   지정한 문자열을 서버로 전송하고, 서버는 이를 pre-receive 훅과 post-receive 훅에 전달합니다. 지정하는 문자열에는 *NUL*이나 *LF* 문자가 포함되어서는 안 됩니다. `--push-option=<option>`을 여러 개 지정하면 명령줄에 나열된 순서대로 모두 상대편에 전송합니다. 명령줄에서 `--push-option=<option>`을 지정하지 않으면 구성 변수 `push.pushOption`의 값을 대신 사용합니다.

`--receive-pack=<git-receive-pack>`
`--exec=<git-receive-pack>`

:   원격 측에 있는 *git-receive-pack* 프로그램의 경로입니다. ssh를 통해 원격 저장소로 푸시하는데 기본 `$PATH`에 있는 디렉터리에 이 프로그램이 없을 때 유용할 수 있습니다.

`--force-with-lease`
`--no-force-with-lease`
`--force-with-lease=<refname>`
`--force-with-lease=<refname>:<expect>`

:   보통 `git push`는 덮어쓰는 데 사용할 로컬 참조의 조상이 아닌 원격 참조의 갱신을 거부합니다.

    이 옵션은 원격 참조의 현재 값이 예상 값과 같은 경우 이 제한을 무시합니다. 그렇지 않으면 `git push`가 실패합니다.

    이미 게시한 것을 리베이스해야 한다고 상상해 보세요. 원래 게시한 이력을 리베이스된 이력으로 교체하려면 "fast-forward여야 한다"는 규칙을 우회해야 합니다. 리베이스하는 동안 다른 사람이 원래 이력 위에 작업했다면, 원격의 브랜치 끝이 그 사람의 커밋으로 앞서 나갔을 수 있으며, 무턱대고 `--force`로 푸시하면 그 사람의 작업이 손실됩니다.

    이 옵션을 사용하면 갱신하려는 이력이 바로 리베이스하여 교체하려는 그 이력일 것으로 예상한다고 표현할 수 있습니다. 원격 참조가 여전히 지정한 커밋을 가리키고 있다면 다른 사람이 그 참조에 아무 일도 하지 않았다고 확신할 수 있습니다. 이는 명시적으로 잠그지 않고 참조에 대한 "임차권(lease)"을 얻는 것과 같으며, "임차권"이 여전히 유효한 경우에만 원격 참조가 갱신됩니다.

    세부 사항을 지정하지 않고 `--force-with-lease`만 사용하면, 갱신할 모든 원격 참조의 현재 값이 우리가 가진 해당 원격 추적 브랜치와 같을 것을 요구하여 이들을 보호합니다.

    예상 값을 지정하지 않은 `--force-with-lease=<refname>`은 `<refname>`(만)을 갱신하려는 경우, 그 현재 값이 우리가 가진 해당 원격 추적 브랜치와 같을 것을 요구하여 보호합니다.

    `--force-with-lease=<refname>:<expect>`는 `<refname>`(만)을 갱신하려는 경우, 그 현재 값이 지정한 값 `<expect>`와 같을 것을 요구하여 보호합니다(이 값은 우리가 가진 해당 refname의 원격 추적 브랜치와 달라도 되며, 이 형식을 사용할 때는 그러한 원격 추적 브랜치가 없어도 됩니다). `<expect>`가 빈 문자열이면 지정한 이름의 참조가 아직 존재하지 않아야 합니다.

    참조의 예상되는 현재 값을 명시적으로 지정하는 `--force-with-lease=<refname>:<expect>` 외의 모든 형식은 아직 실험적이며, 이 기능에 대한 경험이 쌓임에 따라 의미가 바뀔 수 있습니다.

    `--no-force-with-lease`는 명령줄에서 앞서 지정한 모든 `--force-with-lease`를 취소합니다.

    안전에 대한 일반적인 참고: 예상 값 없이 이 옵션을 지정하는 것, 즉 `--force-with-lease`나 `--force-with-lease=<refname>`은 푸시할 원격에 대해 백그라운드에서 암묵적으로 `git fetch`를 실행하는 모든 것(예: cronjob에서 저장소에 실행하는 `git fetch origin`)과 매우 나쁘게 상호작용합니다.

    이 옵션이 `--force`에 비해 제공하는 보호는 자신의 작업이 기반으로 하지 않은 후속 변경 사항이 손상되지 않도록 보장하는 것이지만, 어떤 백그라운드 프로세스가 백그라운드에서 참조를 갱신하고 있다면 이 보호는 쉽게 무력화됩니다. 사용자가 이미 보았고 덮어써도 된다고 여기는 참조를 추정할 근거는 원격 추적 정보밖에 없습니다.

    편집기나 다른 시스템이 백그라운드에서 `git fetch`를 실행하고 있다면, 이를 완화하는 방법은 단순히 또 다른 원격을 설정하는 것입니다.

    ```text
    git remote add origin-push $(git config remote.origin.url)
    git fetch origin-push
    ```

    이제 백그라운드 프로세스가 `git fetch origin`을 실행해도 `origin-push`의 참조는 갱신되지 않으므로 다음과 같은 명령은

    ```text
    git push --force-with-lease origin-push
    ```

    `git fetch origin-push`를 수동으로 실행하지 않는 한 실패합니다. 물론 `git fetch --all`을 실행하는 것이 있으면 이 방법은 완전히 무력화됩니다. 그 경우에는 이를 비활성화하거나 다음과 같이 더 번거로운 작업을 해야 합니다.

    ```text
    git fetch              # update 'master' from remote
    git tag base master    # mark our base point
    git rebase -i master   # rewrite some commits
    git push --force-with-lease=master:base master:master
    ```

    즉, 이미 보았고 덮어써도 되는 업스트림 코드 버전에 `base` 태그를 만들고, 이력을 재작성한 다음, 마지막으로 원격 버전이 여전히 `base`에 있는 경우 변경 사항을 `master`로 강제 푸시합니다. 이는 백그라운드에서 로컬 `remotes/origin/master`가 무엇으로 갱신되었는지와 관계없습니다.

    또는 "push"할 때 `--force-with-lease[=<refname>]`와 함께(즉, 원격 측의 참조가 정확히 어떤 커밋을 가리켜야 하는지나 원격 측의 어떤 참조를 보호하는지 지정하지 않고) 보조 옵션으로 `--force-if-includes`를 지정하면, 강제 갱신을 허용하기 전에 백그라운드에서 암묵적으로 갱신되었을 수 있는 원격 추적 참조의 갱신 내용이 로컬에 통합되었는지 확인합니다.

`-f`
`--force`

:   보통 `git push`는 푸시하는 커밋의 조상이 아닌 브랜치의 갱신을 거부합니다.

    이 플래그는 그 검사와 아래의 [푸시 규칙](#PUSH_RULES)에 있는 다른 안전 검사, 그리고 `--force-with-lease`의 검사를 비활성화합니다. 원격 저장소의 커밋이 손실될 수 있으므로 주의해서 사용하세요.

    `--force`는 푸시되는 모든 참조에 적용되므로, `push.default`가 `matching`으로 설정되어 있거나 `remote.<name>.push`로 여러 푸시 대상이 구성된 상태에서 사용하면 현재 브랜치 외의 참조(원격의 대응 참조보다 엄격히 뒤처진 로컬 참조 포함)도 덮어쓸 수 있습니다. 한 브랜치에만 강제로 푸시하려면 푸시할 refspec 앞에 `+`를 사용하세요(예: `master` 브랜치에 강제로 푸시하려면 `git push origin +master`). 자세한 내용은 위의 `<refspec>`... 절을 참고하세요.

`--force-if-includes`
`--no-force-if-includes`

:   원격 추적 참조의 끝이 로컬에 통합된 경우에만 강제로 갱신합니다.

    이 옵션은 재작성을 위해, 원격 추적 참조의 끝이 이를 기반으로 하는 로컬 브랜치의 "reflog" 항목 중 하나에서 도달 가능한지 확인하는 검사를 활성화합니다. 이 검사는 그렇지 않은 경우 강제 갱신을 거부하여 원격의 모든 갱신 내용이 로컬에 통합되었음을 보장합니다.

    `--force-with-lease`를 지정하지 않고 이 옵션을 전달하거나 `--force-with-lease=<refname>:<expect>`와 함께 지정하면 "아무 동작도 하지 않습니다(no-op)".

    `--no-force-if-includes`를 지정하면 이 동작을 비활성화합니다.

`--repo=<repository>`

:   이 옵션은 `<repository>` 인수와 동등합니다. 둘 다 지정하면 명령줄 인수가 우선합니다.

`-u`
`--set-upstream`

:   최신 상태이거나 성공적으로 푸시된 모든 브랜치에 대해, 인수 없는 [git-pull(1)](git-pull.md)과 다른 명령이 사용하는 업스트림(추적) 참조를 추가합니다. 자세한 내용은 [git-config(1)](git-config.md)의 `branch.<name>.merge`를 참고하세요.

`--thin`
`--no-thin`

:   이 옵션들은 [git-send-pack(1)](git-send-pack.md)에 전달됩니다. 얇은(thin) 전송은 송신 측과 수신 측이 같은 객체를 많이 공유할 때 전송되는 데이터의 양을 크게 줄입니다. 기본값은 `--thin`입니다.

`-q`
`--quiet`

:   오류가 발생하지 않는 한 갱신된 참조의 목록을 포함한 모든 출력을 숨깁니다. 진행 상황을 표준 오류 스트림에 보고하지 않습니다.

`-v`
`--verbose`

:   상세하게 실행합니다.

`--progress`

:   표준 오류 스트림이 터미널에 연결되어 있으면 `-q`를 지정하지 않는 한 기본적으로 진행 상태가 표준 오류 스트림에 보고됩니다. 이 플래그는 표준 오류 스트림이 터미널로 향하지 않더라도 진행 상태를 강제로 표시합니다.

`--no-recurse-submodules`
`--recurse-submodules=(check|on-demand|only|no)`

:   푸시할 리비전이 사용하는 모든 서브모듈 커밋을 원격 추적 브랜치에서 사용할 수 있는지 확인하는 데 사용할 수 있습니다. 가능한 값은 다음과 같습니다.

    `check`

    :   푸시할 리비전에서 변경된 모든 서브모듈 커밋이 서브모듈의 원격 중 하나 이상에 있는지 Git이 확인합니다. 누락된 커밋이 있으면 푸시를 중단하고 0이 아닌 상태로 종료합니다.

    `on-demand`

    :   푸시할 리비전에서 변경된 모든 서브모듈을 푸시합니다. `on-demand`가 필요한 모든 리비전을 푸시할 수 없는 경우에도 중단하고 0이 아닌 상태로 종료합니다.

    `only`

    :   상위 프로젝트는 푸시하지 않고 모든 서브모듈을 푸시합니다.

    `no`

    :   서브모듈 재귀가 필요하지 않을 때 `push.recurseSubmodules` 구성 변수를 재정의합니다. `--no-recurse-submodules`를 사용하는 것과 비슷합니다.

    `on-demand` 또는 `only`를 사용할 때 서브모듈에 `push.recurseSubmodules=`(`on-demand|only`) 또는 `submodule.recurse` 구성이 있으면 재귀가 더 일어납니다. 이 경우 `only`는 `on-demand`로 취급됩니다.

`--verify`
`--no-verify`

:   pre-push 훅([githooks(5)](githooks.md) 참고)을 켜거나 끕니다. 기본값은 `--verify`이며, 훅이 푸시를 막을 기회를 줍니다. `--no-verify`를 사용하면 훅을 완전히 건너뜁니다.

`-4`
`--ipv4`

:   IPv6 주소를 무시하고 IPv4 주소만 사용합니다.

`-6`
`--ipv6`

:   IPv4 주소를 무시하고 IPv6 주소만 사용합니다.

## GIT URL<a id="URLS"></a>

일반적으로 URL에는 전송 프로토콜, 원격 서버의 주소, 저장소의 경로에 관한 정보가 포함됩니다. 전송 프로토콜에 따라 이 정보 중 일부가 없을 수 있습니다.

Git은 ssh, git, http, https 프로토콜을 지원합니다(또한 페치에는 ftp와 ftps를 사용할 수 있지만, 비효율적이고 사용 중단되었으므로 사용하지 마세요).

네이티브 전송(즉, `git://` URL)은 인증을 하지 않으므로 안전하지 않은 네트워크에서는 주의해서 사용해야 합니다.

이들과 함께 다음 구문을 사용할 수 있습니다.

- `ssh://[<user>@]<host>[:<port>]/<path-to-git-repo>`
- `git://<host>[:<port>]/<path-to-git-repo>`
- `http[s]://<host>[:<port>]/<path-to-git-repo>`
- `ftp[s]://<host>[:<port>]/<path-to-git-repo>`

ssh 프로토콜에서는 scp와 비슷한 대체 구문도 사용할 수 있습니다.

- `[<user>@]<host>:/<path-to-git-repo>`

이 구문은 첫 번째 콜론 앞에 슬래시가 없는 경우에만 인식됩니다. 이는 콜론을 포함하는 로컬 경로를 구별하는 데 도움이 됩니다. 예를 들어 로컬 경로 `foo:bar`는 ssh url로 잘못 해석되지 않도록 절대 경로나 .`/foo:bar`로 지정할 수 있습니다.

ssh 및 git 프로토콜은 추가로 `~<username>` 확장을 지원합니다.

- `ssh://[<user>@]<host>[:<port>]/~<user>/<path-to-git-repo>`
- `git://<host>[:<port>]/~<user>/<path-to-git-repo>`
- `[<user>@]<host>:~<user>/<path-to-git-repo>`

역시 Git이 네이티브로 지원하는 로컬 저장소의 경우 다음 구문을 사용할 수 있습니다.

- `/path/to/repo.git/`
- `file:///path/to/repo.git/`

이 두 구문은 대체로 동등하지만, 클론할 때는 예외로 전자가 `--local` 옵션을 암시합니다. 자세한 내용은 [git-clone(1)](git-clone.md)을 참고하세요.

`git clone`, `git fetch`, `git pull`은 적절한 번들 파일도 받아들이지만 `git push`는 그렇지 않습니다. [git-bundle(1)](git-bundle.md)을 참고하세요.

Git이 특정 전송 프로토콜을 처리하는 방법을 모르면 `remote-<transport>` 원격 헬퍼가 있는 경우 이를 사용하려고 시도합니다. 원격 헬퍼를 명시적으로 요청하려면 다음 구문을 사용할 수 있습니다.

- `<transport>::<address>`

여기서 `<address>`는 경로, 서버와 경로, 또는 호출되는 특정 원격 헬퍼가 인식하는 임의의 URL 형태 문자열일 수 있습니다. 자세한 내용은 [gitremote-helpers(7)](gitremote-helpers.md)를 참고하세요.

이름이 비슷한 원격 저장소가 많이 있고 이들에 다른 형식을 사용하고 싶다면(사용하는 URL이 동작하는 URL로 다시 작성되도록), 다음 형식의 구성 섹션을 만들 수 있습니다.

```text
        [url "<actual-url-base>"]
                insteadOf = <other-url-base>
```

예를 들어 다음과 같이 하면,

```text
        [url "git://git.host.xz/"]
                insteadOf = host.xz:/path/to/
                insteadOf = work:
```

"work:repo.git"이나 "host.xz:/path/to/repo.git" 같은 URL은 URL을 받는 모든 상황에서 "git://git.host.xz/repo.git"으로 다시 작성됩니다.

푸시에 대해서만 URL을 다시 작성하려면 다음 형식의 구성 섹션을 만들 수 있습니다.

```text
        [url "<actual-url-base>"]
                pushInsteadOf = <other-url-base>
```

예를 들어 다음과 같이 하면,

```text
        [url "ssh://example.org/"]
                pushInsteadOf = git://example.org/
```

"git://example.org/path/to/repo.git" 같은 URL은 푸시할 때 "ssh://example.org/path/to/repo.git"으로 다시 작성되지만, 풀할 때는 여전히 원래 URL을 사용합니다.

## 원격 저장소<a id="REMOTES"></a>

`<repository>` 인수로 URL 대신 다음 중 하나의 이름을 사용할 수 있습니다.

- Git 구성 파일 `$GIT_DIR/config`에 있는 원격 저장소
- `$GIT_DIR/remotes` 디렉터리에 있는 파일
- `$GIT_DIR/branches` 디렉터리에 있는 파일

이들은 모두 git이 기본으로 사용할 refspec을 담고 있으므로 명령줄에서 refspec을 생략할 수도 있습니다.

### 구성 파일의 이름 있는 원격 저장소

이전에 [git-remote(1)](git-remote.md)나 [git-config(1)](git-config.md)을 사용하여, 또는 `$GIT_DIR/config` 파일을 직접 편집하여 구성한 원격 저장소의 이름을 제공할 수 있습니다. 저장소에 접근할 때 이 원격 저장소의 URL이 사용됩니다. 명령줄에 refspec을 제공하지 않으면 이 원격 저장소의 refspec이 기본으로 사용됩니다. 구성 파일의 항목은 다음과 같은 모습입니다.

```text
        [remote "<name>"]
                url = <URL>
                pushurl = <pushurl>
                push = <refspec>
                fetch = <refspec>
```

`<pushurl>`은 푸시에만 사용됩니다. 선택 사항이며 기본값은 `<URL>`입니다. 원격 저장소로 푸시하면 정의된 모든 pushurl에, 정의된 pushurl이 없으면 정의된 모든 url에 영향을 줍니다. 그러나 페치는 여러 url이 정의되어 있어도 첫 번째로 정의된 url에서만 가져옵니다.

### `$GIT_DIR/remotes`의 이름 있는 파일

`$GIT_DIR/remotes`에 있는 파일의 이름을 제공할 수 있습니다. 저장소에 접근할 때 이 파일의 URL이 사용됩니다. 명령줄에 refspec을 제공하지 않으면 이 파일의 refspec이 기본값으로 사용됩니다. 이 파일은 다음 형식이어야 합니다.

```text
        URL: one of the above URL formats
        Push: <refspec>
        Pull: <refspec>
```

`Push:` 줄은 `git push`가 사용하고, `Pull:` 줄은 `git pull`과 `git fetch`가 사용합니다. 추가 브랜치 매핑을 위해 여러 `Push:` 줄과 `Pull:` 줄을 지정할 수 있습니다.

### `$GIT_DIR/branches`의 이름 있는 파일

`$GIT_DIR/branches`에 있는 파일의 이름을 제공할 수 있습니다. 저장소에 접근할 때 이 파일의 URL이 사용됩니다. 이 파일은 다음 형식이어야 합니다.

```text
        <URL>#<head>
```

`<URL>`은 필수이며, #`<head>`는 선택 사항입니다.

명령줄에 refspec을 제공하지 않으면 git은 작업에 따라 다음 refspec 중 하나를 사용합니다. `<branch>`는 `$GIT_DIR/branches`에 있는 이 파일의 이름이고, `<head>`의 기본값은 `master`입니다.

git fetch는 다음을 사용합니다.

```text
        refs/heads/<head>:refs/heads/<branch>
```

git push는 다음을 사용합니다.

```text
        HEAD:refs/heads/<head>
```

## 업스트림 브랜치 {#UPSTREAM-BRANCHES}

Git의 브랜치는 선택적으로 업스트림 원격 브랜치를 가질 수 있습니다. Git은 원격 작업에 기본적으로 업스트림 브랜치를 사용합니다. 예를 들면 다음과 같습니다.

- 인수 없는 `git pull`이나 `git fetch`의 기본값입니다.
- 몇 가지 예외가 있지만, 인수 없는 `git push`의 기본값입니다. 예를 들어 `branch.<name>.pushRemote` 옵션을 사용하여 풀하는 곳과 다른 원격 저장소로 푸시할 수 있으며, 기본값인 `push.default=simple`에서는 구성하는 업스트림 브랜치의 이름이 같아야 합니다.
- `git checkout`과 `git status`를 비롯한 여러 명령은 업스트림에서 갈라져 나온 이후 현재 브랜치와 업스트림에 얼마나 많은 커밋이 추가되었는지 보여 줍니다. 예: "Your branch and *origin/main* have diverged, and have 2 and 3 different commits each respectively"

업스트림은 `.git/config`의 "`remote`" 필드와 "`merge`" 필드에 저장됩니다. 예를 들어 `main`의 업스트림이 `origin/main`이면 다음과 같습니다.

```text
[branch "main"]
   remote = origin
   merge = refs/heads/main
```

`git push --set-upstream <remote> <branch>`로 업스트림 브랜치를 명시적으로 설정할 수 있지만, Git이 자동으로 업스트림을 설정해 주는 경우가 많습니다. 예를 들면 다음과 같습니다.

- 저장소를 클론하면 Git이 기본 브랜치의 업스트림을 자동으로 설정합니다.
- `push.autoSetupRemote` 구성 옵션이 설정되어 있으면 브랜치를 처음 푸시할 때 `git push`가 업스트림을 자동으로 설정합니다.
- `git checkout <branch>`로 원격 추적 브랜치를 체크아웃하면 같은 이름의 로컬 브랜치가 자동으로 만들어지고 업스트림이 원격 브랜치로 설정됩니다.

!!! note "Note"

    업스트림 브랜치는 "브랜치의 추적 정보를 설정한다"와 같은 표현에서처럼 "추적 정보(tracking information)"라고 불리기도 합니다.

## 원격 저장소 그룹 {#REMOTE-GROUPS}

원격 저장소 그룹은 git 구성에서 `remotes.<name>`으로 설정한, 이름이 붙은 원격 저장소 목록입니다.

```text
$ git config remotes.all-remotes "r1 r2 r3"
```

`<repository>` 인수로 그룹 이름을 지정하면 각 구성원 원격 저장소에 차례로 푸시합니다. 기본 원칙은 다음과 같습니다. 아래 명령은

```text
git push <options> all-remotes <args>
```

다음과 정확히 동일합니다.

```text
git push <options> r1 <args>
git push <options> r2 <args>
...
git push <options> rN <args>
```

여기서 r1, r2, …, rN은 `all-remotes`의 구성원입니다. 특별한 동작이 추가되거나 제거되지 않습니다. 그룹은 순전히 각 구성원 원격 저장소에 같은 푸시 명령을 개별적으로 실행하는 것을 줄여 쓴 표현입니다.

둘 이상의 원격 저장소로 이루어진 그룹에 푸시할 때, Git은 각 구성원 원격 저장소마다 별도의 `git push` 하위 프로세스를 순서대로 생성합니다. 각 하위 프로세스는 원래 호출과 같은 플래그와 refspec을 받습니다. 따라서 `remote.<name>.push`로 구성한 원격 저장소별 푸시 매핑과 미러 모드(`remote.<name>.mirror`)는 원격 저장소마다 독립적으로 평가되며, 그룹에 있는 미러 원격 저장소는 같은 그룹의 미러가 아닌 다른 원격 저장소의 푸시 동작에 영향을 줄 수 없습니다.

그룹 푸시에서는 `--atomic` 옵션을 지원하지 않습니다. 원자성은 단일 원격 저장소에 대한 단일 전송 연결 안에서만 보장할 수 있기 때문입니다. `--atomic`을 그룹 이름과 함께 사용하면 Git은 오류를 내고 실행을 거부합니다.

푸시 거부(예: fast-forward가 아닌 업데이트, 서버 측 훅의 참조 거부) 때문이든 연결 오류(예: 저장소가 존재하지 않음, 인증 실패, 네트워크에 도달할 수 없음) 때문이든 구성원 원격 저장소가 하나라도 실패하면, Git은 오류를 보고하고 그룹의 나머지 원격 저장소로 푸시를 계속합니다. 구성원 푸시가 하나라도 실패하면 전체 종료 코드는 0이 아닙니다.

이는 개별 푸시의 순서가 타당한지 확인할 책임이 사용자에게 있다는 뜻입니다. 주어진 옵션과 인수 집합에 대해 `git push r1`\`이 실패한다면, `git push all-remotes`도 r1에 도달했을 때 같은 방식으로 실패합니다. 그룹 푸시는 실패하는 개별 푸시를 성공시키기 위해 특별한 일을 하지 않습니다.

## 출력

"git push"의 출력은 사용한 전송 방식에 따라 달라집니다. 이 절에서는 (로컬에서든 ssh를 통해서든) Git 프로토콜로 푸시할 때의 출력을 설명합니다.

푸시 상태는 표 형식으로 출력되며, 각 줄은 단일 참조의 상태를 나타냅니다. 각 줄의 형식은 다음과 같습니다.

```text
 <flag> <summary> <from> -> <to> (<reason>)
```

`--porcelain`을 사용하면 출력의 각 줄은 다음 형식입니다.

```text
 <flag> \t <from>:<to> \t <summary> (<reason>)
```

최신 상태인 참조의 상태는 `--porcelain` 또는 `--verbose` 옵션을 사용할 때만 표시됩니다.

`<flag>`

:   참조의 상태를 나타내는 한 글자입니다.

    (공백)

    :   성공적으로 푸시된 fast-forward의 경우.

    `+`

    :   성공한 강제 업데이트

    `-`

    :   성공적으로 삭제된 참조의 경우.

    `*`

    :   성공적으로 푸시된 새 참조의 경우.

    !

    :   거부되었거나 푸시에 실패한 참조의 경우.

    `=`

    :   최신 상태여서 푸시할 필요가 없던 참조의 경우.

`<summary>`

:   성공적으로 푸시된 참조의 경우, 요약에는 `git log`의 인수로 사용하기에 알맞은 형식으로 참조의 이전 값과 새 값이 표시됩니다(대부분 `<old>..<new>`이며, 강제된 non-fast-forward 업데이트에서는 `<old>...<new>`입니다).

    실패한 업데이트의 경우 더 자세한 내용이 표시됩니다.

    rejected

    :   Git이 참조를 아예 보내려고 하지 않았습니다. 일반적으로 fast-forward가 아닌데 업데이트를 강제하지 않았기 때문입니다.

    remote rejected

    :   원격 쪽에서 업데이트를 거부했습니다. 보통 원격 쪽의 훅 때문이거나, 원격 저장소에 다음 안전 옵션 중 하나가 적용되어 있기 때문입니다. `receive.denyCurrentBranch`(체크아웃된 브랜치로의 푸시), `receive.denyNonFastForwards`(강제된 non-fast-forward 업데이트), `receive.denyDeletes` 또는 `receive.denyDeleteCurrent`. [git-config(1)](git-config.md)를 참고하세요.

    remote failure

    :   원격 쪽에서 참조가 성공적으로 업데이트되었다고 보고하지 않았습니다. 원격 쪽의 일시적인 오류, 네트워크 연결 끊김 또는 기타 일시적 오류 때문일 수 있습니다.

from

:   푸시되는 로컬 참조의 이름에서 `refs/<type>/` 접두사를 뺀 것입니다. 삭제의 경우 로컬 참조의 이름은 생략됩니다.

to

:   업데이트되는 원격 참조의 이름에서 `refs/<type>/` 접두사를 뺀 것입니다.

reason

:   사람이 읽을 수 있는 설명입니다. 성공적으로 푸시된 참조에는 설명이 필요하지 않습니다. 실패한 참조의 경우 실패 이유를 설명합니다.

## 푸시 규칙 {#PUSH_RULES}

안전 기능으로서 `git push` 명령은 원격 저장소의 데이터를 실수로 잃지 않도록 특정 종류의 업데이트만 허용합니다.

브랜치와 태그는 서로 다른 방식으로 사용하도록 만들어졌으므로, 브랜치로 푸시할 때의 안전 규칙은 태그로 푸시할 때의 규칙과 다릅니다. 다음 규칙에서 "업데이트"는 삭제와 생성을 제외한 모든 수정을 의미합니다. 삭제와 생성은 구성이나 훅으로 금지된 경우를 제외하면 항상 허용됩니다.

1. 푸시 대상이 **브랜치**(`refs/heads/*`)이면 fast-forward 업데이트만 허용됩니다. 즉 대상이 원본 커밋의 조상이어야 합니다. 원본은 커밋이어야 합니다.
2. 푸시 대상이 **태그**(`refs/tags/*`)이면 모든 업데이트가 거부됩니다. 원본은 어떤 객체든 될 수 있습니다.
3. 푸시 대상이 브랜치나 태그가 아니면 다음과 같습니다.

    - 원본이 트리 또는 블롭 객체이면 모든 업데이트가 거부됩니다.
    - 원본이 태그 또는 커밋 객체이면 모든 fast-forward 업데이트가 허용됩니다. fast-forward되는 것이 커밋이 아니라, 대체되는 마지막 태그(또는 커밋)가 가리키는 커밋의 fast-forward인 새 커밋을 가리키게 된 태그 객체인 경우에도 마찬가지입니다. 같은 커밋을 가리킨다면 태그를 완전히 다른 태그로 바꾸는 것도 허용되며, 벗겨진(peeled) 태그를 푸시하는 것, 즉 기존 태그 객체가 가리키는 커밋을 푸시하거나 기존 커밋을 가리키는 새 태그 객체를 푸시하는 것도 허용됩니다.

`--force`를 전달하거나 refspec 앞에 선택 사항인 `+`를 추가하여 이 규칙을 재정의할 수 있습니다. 유일한 예외는, 아무리 강제하더라도 브랜치가 커밋이 아닌 객체를 받아들이게 할 수 없고, 원격 저장소가 거부하도록 구성된 푸시를 받아들이게 할 수도 없다는 것입니다.

훅과 구성으로도 이 규칙을 재정의하거나 수정할 수 있습니다. 예를 들어 [git-config(1)](git-config.md)의 `receive.denyNonFastForwards`와 `receive.denyDeletes`, [githooks(5)](githooks.md)의 `pre-receive`와 `update`를 참고하세요.

## fast-forward에 관한 참고 사항

커밋 A를 가리키던 브랜치(더 일반적으로는 참조)를 다른 커밋 B를 가리키도록 바꾸는 업데이트는, B가 A의 자손일 때 그리고 그때에만 fast-forward 업데이트라고 합니다.

A에서 B로의 fast-forward 업데이트에서, 원래 커밋 A의 기반이 된 커밋 집합은 새 커밋 B의 기반이 된 커밋 집합의 부분 집합입니다. 따라서 어떤 이력도 잃지 않습니다.

반면 non-fast-forward 업데이트는 이력을 잃습니다. 예를 들어 여러분과 다른 사람이 같은 커밋 X에서 시작하여, 여러분은 커밋 B로 이어지는 이력을 만들고 다른 사람은 커밋 A로 이어지는 이력을 만들었다고 가정해 보겠습니다. 이력은 다음과 같은 모습입니다.

```text
      B
     /
 ---X---A
```

또한 다른 사람이 A로 이어지는 변경 사항을, 두 사람이 원래 커밋 X를 가져온 원본 저장소로 이미 푸시했다고 가정하겠습니다.

다른 사람이 한 푸시는 커밋 X를 가리키던 브랜치가 커밋 A를 가리키도록 업데이트했습니다. 이것은 fast-forward입니다.

그러나 여러분이 푸시하려고 하면 (이제 A를 가리키는) 브랜치를 커밋 B로 업데이트하려고 시도하게 됩니다. 이것은 fast-forward가 *아닙니다*. 그렇게 하면 이제 모두가 B 위에서 작업을 시작하게 되므로 커밋 A가 도입한 변경 사항을 잃게 됩니다.

이 명령은 그러한 이력 손실을 막기 위해 기본적으로 fast-forward가 아닌 업데이트를 허용하지 않습니다.

여러분의 작업(X에서 B까지의 이력)이나 다른 사람의 작업(X에서 A까지의 이력)을 잃고 싶지 않다면, 먼저 저장소에서 이력을 페치하고, 양쪽의 변경 사항을 모두 포함하는 이력을 만든 다음, 그 결과를 다시 푸시해야 합니다.

"git pull"을 수행하고, 잠재적인 충돌을 해결한 다음, 그 결과를 "git push"할 수 있습니다. "git pull"은 커밋 A와 B 사이에 병합 커밋 C를 만듭니다.

```text
      B---C
     /   /
 ---X---A
```

A를 그 결과인 병합 커밋으로 업데이트하면 fast-forward가 되며, 푸시가 받아들여집니다.

또는 `git pull --rebase`로 X와 B 사이의 변경 사항을 A 위로 리베이스하고 그 결과를 다시 푸시할 수 있습니다. 리베이스는 X와 B 사이의 변경 사항을 A 위에 쌓은 새 커밋 D를 만듭니다.

```text
      B   D
     /   /
 ---X---A
```

이 경우에도 A를 이 커밋으로 업데이트하면 fast-forward가 되며, 푸시가 받아들여집니다.

푸시하려고 할 때 non-fast-forward 거부를 만날 수 있는 흔한 상황이 하나 더 있으며, 이는 아무도 푸시하지 않는 저장소로 푸시할 때에도 발생할 수 있습니다. 직접 커밋 A를 푸시한 뒤(이 절의 첫 번째 그림), `git commit --amend`로 이를 대체하여 커밋 B를 만들고, 이미 A를 푸시했다는 사실을 잊고 B를 푸시하려고 하는 경우입니다. 이런 경우, 그동안 아무도 이전 커밋 A를 페치하지 않았고 (그 위에서 작업을 시작하지도 않았다고) 확신할 때에만 `git push --force`를 실행하여 덮어쓸 수 있습니다. 다시 말해 `git push --force`는 정말로 이력을 버리려는 경우를 위해 남겨 둔 방법입니다.

## 예제

`git push`

:   `git push <remote>`처럼 동작합니다. 여기서 &lt;remote&gt;는 현재 브랜치의 원격 저장소입니다(현재 브랜치에 구성된 원격 저장소가 없으면 `origin`).

`git push origin`

:   추가 구성이 없으면, 구성된 업스트림(`branch.<name>.merge` 구성 변수)의 이름이 현재 브랜치와 같을 때 현재 브랜치를 그 업스트림으로 푸시하고, 그렇지 않으면 푸시하지 않고 오류로 종료합니다.

    `<refspec>`을 지정하지 않았을 때 이 명령의 기본 동작은 원격 저장소의 `push` 옵션이나 `push.default` 구성 변수를 설정하여 구성할 수 있습니다.

    예를 들어 기본적으로 현재 브랜치만 `origin`으로 푸시하려면 `git config remote.origin.push HEAD`를 사용합니다. (아래 예시와 같은) 유효한 `<refspec>`은 무엇이든 `git push origin`의 기본값으로 구성할 수 있습니다.

`git push origin :`

:   "일치하는(matching)" 브랜치를 `origin`으로 푸시합니다. "일치하는" 브랜치에 대한 설명은 위의 [옵션](#OPTIONS) 절에 있는 `<refspec>`을 참고하세요.

`git push origin master`

:   원본 저장소에서 `master`와 일치하는 참조를 찾고(대개 `refs/heads/master`를 찾습니다), 그것으로 `origin` 저장소의 같은 참조(예: `refs/heads/master`)를 업데이트합니다. 원격에 `master`가 없으면 새로 만듭니다.

`git push origin HEAD`

:   현재 브랜치를 원격 저장소의 같은 이름으로 푸시하는 편리한 방법입니다.

`git push mothership master:satellite/master dev:satellite/dev`

:   `master`와 일치하는 원본 참조(예: `refs/heads/master`)를 사용하여 `mothership` 저장소에서 `satellite/master`와 일치하는 참조(대개 `refs/remotes/satellite/master`)를 업데이트합니다. `dev`와 `satellite/dev`에 대해서도 똑같이 합니다.

    일치 의미론에 대한 논의는 위에서 `<refspec>`...을 설명하는 절을 참고하세요.

    이는 `satellite`에서 한 작업을 통합하기 위해, 반대 방향으로 실행하는 `git push`를 사용하여 `mothership`에서 실행하는 `git fetch`를 흉내 내는 것입니다. 한쪽 방향으로만 연결할 수 있을 때 필요한 경우가 많습니다(즉 satellite는 mothership에 ssh로 접속할 수 있지만, satellite가 방화벽 뒤에 있거나 sshd를 실행하지 않아 mothership이 satellite로 연결을 시작할 수 없는 경우).

    `satellite` 머신에서 이 `git push`를 실행한 뒤, `mothership`에 ssh로 접속하여 그곳에서 `git merge`를 실행하면, `satellite`에서 만든 변경 사항을 풀하기 위해 `mothership`에서 실행하는 `git pull`을 흉내 내는 작업이 완료됩니다.

`git push origin HEAD:master`

:   현재 브랜치를 `origin` 저장소에서 `master`와 일치하는 원격 참조로 푸시합니다. 이 형식은 로컬 이름을 신경 쓰지 않고 현재 브랜치를 푸시할 때 편리합니다.

`git push origin master:refs/heads/experimental`

:   현재 `master` 브랜치를 복사하여 `origin` 저장소에 `experimental` 브랜치를 만듭니다. 이 형식은 로컬 이름과 원격 이름이 다를 때 원격 저장소에 새 브랜치나 태그를 만드는 경우에만 필요합니다. 그렇지 않으면 참조 이름만으로 충분합니다.

`git push origin :experimental`

:   `origin` 저장소에서 `experimental`과 일치하는 참조(예: `refs/heads/experimental`)를 찾아 삭제합니다.

`git push origin +dev:master`

:   non-fast-forward 업데이트를 허용하면서 origin 저장소의 master 브랜치를 dev 브랜치로 업데이트합니다. **이렇게 하면 origin 저장소에 참조되지 않는 커밋이 붕 뜬(dangling) 상태로 남을 수 있습니다.** fast-forward가 불가능한 다음 상황을 생각해 보세요.

    ```text
                o---o---o---A---B  origin/master
                         \
                          X---Y---Z  dev
    ```

    위 명령은 origin 저장소를 다음과 같이 바꿉니다.

    ```text
                          A---B  (unnamed branch)
                         /
                o---o---o---X---Y---Z  master
    ```

    커밋 A와 B는 더 이상 기호 이름을 가진 브랜치에 속하지 않으므로 도달할 수 없게 됩니다. 따라서 이 커밋들은 origin 저장소에서 `git gc` 명령을 실행하면 제거됩니다.

## 보안

페치 프로토콜과 푸시 프로토콜은 한쪽이 공유할 의도가 없었던 데이터를 다른 쪽 저장소에서 훔치는 것을 막도록 설계되지 않았습니다. 악의적인 상대로부터 보호해야 할 비공개 데이터가 있다면 최선의 방법은 그것을 다른 저장소에 저장하는 것입니다. 이는 클라이언트와 서버 모두에 적용됩니다. 특히 서버의 네임스페이스는 읽기 접근 제어에 효과적이지 않습니다. 저장소 전체에 대한 읽기 권한을 맡길 만큼 신뢰하는 클라이언트에게만 네임스페이스에 대한 읽기 권한을 부여해야 합니다.

알려진 공격 경로는 다음과 같습니다.

1. 피해자는 명시적으로 공유할 의도는 없지만 상대방도 가지고 있다면 전송을 최적화하는 데 사용할 수 있는, 자신이 가진 객체의 ID를 알리는 "have" 줄을 보냅니다. 공격자는 훔칠 객체 ID X를 선택하고 X에 대한 참조를 보내지만, 피해자가 이미 가지고 있으므로 X의 내용을 보낼 필요는 없습니다. 이제 피해자는 공격자가 X를 가지고 있다고 믿고, 나중에 X의 내용을 공격자에게 다시 보냅니다. (이 공격은 클라이언트가 서버를 상대로 수행하는 것이 가장 간단한데, 클라이언트가 접근할 수 있는 네임스페이스에 X에 대한 참조를 만든 다음 그것을 페치하면 됩니다. 서버가 클라이언트를 상대로 수행하는 가장 가능성 높은 방법은 X를 공개 브랜치에 "병합"하고, 사용자가 이 브랜치에서 추가 작업을 한 뒤 병합을 알아차리지 못하고 서버로 다시 푸시하기를 기대하는 것입니다.)
2. \#1과 마찬가지로 공격자는 훔칠 객체 ID X를 선택합니다. 피해자가 공격자가 이미 가지고 있는 객체 Y를 보내는데, 공격자는 Y가 아니라 X를 가지고 있다고 거짓으로 주장하므로 피해자는 Y를 X에 대한 델타로 보냅니다. 이 델타는 X에서 Y와 비슷한 영역을 공격자에게 드러냅니다.

## 구성 {#CONFIGURATION}

이 섹션에서 이 줄 아래의 모든 내용은 [git-config(1)](git-config.md) 문서에서 선별하여 포함한 것입니다. 내용은 그 문서에 있는 것과 같습니다.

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

:   불리언 값 또는 문자열 `if-asked`로 설정할 수 있습니다. true 값은 [git-push(1)](#)에 `--signed`를 전달한 것처럼 모든 푸시에 GPG 서명을 합니다. 문자열 `if-asked`는 `git push`에 `--signed=if-asked`를 전달한 것처럼 서버가 지원하면 푸시에 서명합니다. false 값은 우선순위가 더 낮은 구성 파일의 값을 재정의할 수 있습니다. 명시적인 명령줄 플래그는 항상 이 구성 옵션을 재정의합니다.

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

:   `true`로 설정하면 명령줄에서 [git-push(1)](#)에 `--force-if-includes` 옵션을 지정하는 것과 동등합니다. 푸시할 때 `--no-force-if-includes`를 추가하면 이 구성 설정을 재정의합니다.

`push.negotiate`

:   `true`로 설정하면 클라이언트와 서버가 공통 커밋을 찾으려고 시도하는 협상(negotiation) 과정을 여러 차례 거쳐 전송되는 팩 파일의 크기를 줄이려고 시도합니다. `false`이면 Git은 공통 커밋을 찾는 데 서버의 참조 알림에만 의존합니다.

`push.useBitmaps`

:   `false`로 설정하면 `pack.useBitmaps`가 `true`이더라도 `git push`에서 비트맵 사용을 비활성화하며, 다른 git 작업의 비트맵 사용은 막지 않습니다. 기본값은 `true`입니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
