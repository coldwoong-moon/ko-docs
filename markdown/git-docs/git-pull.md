<!-- 원문: https://git-scm.com/docs/git-pull | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-pull(1)

## 이름

git-pull - 다른 저장소나 로컬 브랜치에서 페치하여 통합하기

## 개요

```text
git pull [<options>] [<repository> [<refspec>…]]
```

## 설명

원격 저장소의 변경 사항을 현재 브랜치에 통합합니다.

먼저 `git pull`은 같은 인수(병합 옵션 제외)로 `git fetch`를 실행하여 원격 브랜치를 페치합니다. 그런 다음 어떤 원격 브랜치를 통합할지 결정합니다. 인수 없이 `git pull`을 실행하면 현재 브랜치의 [업스트림](#UPSTREAM-BRANCHES)이 기본값입니다. 그런 다음 그 브랜치를 현재 브랜치에 통합합니다.

원격 브랜치를 통합하는 주요 옵션은 4가지입니다.

1. `git pull --ff-only`는 "fast-forward" 갱신만 수행합니다. 로컬 브랜치가 원격 브랜치에서 갈라졌으면 실패합니다. 이것이 기본값입니다.
2. `git pull --rebase`는 `git rebase`를 실행합니다.
3. `git pull --no-rebase`는 `git merge`를 실행합니다.
4. `git pull --squash`는 `git merge --squash`를 실행합니다.

구성 옵션 `pull.rebase`, `pull.squash`, `pull.ff`를 원하는 동작으로 설정할 수도 있습니다.

병합이나 리베이스 중에 처리하고 싶지 않은 병합 충돌이 발생하면 `git merge --abort`나 `git rebase --abort`로 안전하게 중단할 수 있습니다. 병합 충돌을 처리하는 방법은 [gitmergeconflicts(7)](gitmergeconflicts.md)(또는 `git help mergeconflicts`)을 참고하세요.

## 옵션

`<repository>`

:   풀할 "원격" 저장소입니다. URL(아래의 [GIT URL](#URLS) 절 참고)이나 원격의 이름(아래의 [원격 저장소](#REMOTES) 절 참고)일 수 있습니다.

    기본값은 현재 브랜치에 구성된 업스트림 또는 `origin`입니다. 업스트림을 구성하는 방법에 대한 자세한 내용은 아래의 [업스트림 브랜치](#UPSTREAM-BRANCHES)를 참고하세요.

`<refspec>`

:   페치하여 현재 브랜치에 통합할 브랜치나 다른 참조입니다. 예를 들어 `git pull origin main`의 `main`입니다. 기본값은 현재 브랜치에 구성된 업스트림입니다.

    브랜치, 태그 또는 다른 참조 모음일 수 있습니다. 전체 구문은 아래 "페치 관련 옵션"의 [`<refspec>`](#fetch-refspec)을, `git pull`이 이 인수를 사용하여 통합할 원격 브랜치를 결정하는 방법은 아래의 [기본 동작](#DEFAULT-BEHAVIOUR)을 참고하세요.

`-q`
`--quiet`

:   내부에서 실행되는 git-fetch에 전달하여 전송 중의 보고를 숨기고, git-merge에 전달하여 병합 중의 출력을 숨깁니다.

`-v`
`--verbose`

:   git-fetch와 git-merge에 `--verbose`를 전달합니다.

`--recurse-submodules[=(yes|on-demand|no)]`
`--no-recurse-submodules`

:   내용이 채워진 서브모듈의 새 커밋을 페치할지, 그리고 활성 서브모듈의 작업 트리도 갱신할지 제어합니다([git-fetch(1)](git-fetch.md), [git-config(1)](git-config.md), [gitmodules(5)](gitmodules.md) 참고).

    리베이스를 통해 체크아웃하는 경우 로컬 서브모듈 커밋도 리베이스됩니다.

    병합을 통해 갱신하는 경우 서브모듈 충돌을 해결하고 체크아웃합니다.

### 병합 관련 옵션

`--commit`
`--no-commit`

:   병합을 수행하고 결과를 커밋합니다. 이 옵션은 `--no-commit`을 재정의하는 데 사용할 수 있습니다. 병합할 때만 유용합니다.

    `--no-commit`을 사용하면 병합을 수행하고 병합 커밋을 만들기 직전에 멈춥니다. 따라서 사용자가 커밋하기 전에 병합 결과를 살펴보고 추가로 조정할 수 있습니다.

    fast-forward 갱신은 병합 커밋을 만들지 않으므로 `--no-commit`으로 그러한 병합을 멈출 방법이 없습니다. 따라서 병합 명령으로 브랜치가 변경되거나 갱신되지 않도록 하려면 `--no-ff`를 `--no-commit`과 함께 사용하세요.

`--edit`
`-e`
`--no-edit`

:   기계적인 병합에 성공한 뒤 커밋하기 전에 편집기를 실행하여 자동 생성된 병합 메시지를 추가로 편집하고, 사용자가 병합을 설명하고 정당화할 수 있게 합니다. 자동 생성된 메시지를 그대로 받아들이려면 `--no-edit` 옵션을 사용할 수 있습니다(일반적으로 권장하지 않습니다).

    오래된 스크립트는 사용자가 병합 로그 메시지를 편집할 수 없던 과거 동작에 의존할 수 있습니다. 이러한 스크립트에서는 `git merge`를 실행하면 편집기가 열립니다. 갱신된 동작에 맞게 스크립트를 더 쉽게 조정할 수 있도록 스크립트 시작 부분에서 환경 변수 `GIT_MERGE_AUTOEDIT`을 `no`로 설정할 수 있습니다.

`--cleanup=<mode>`

:   커밋하기 전에 병합 메시지를 정리하는 방법을 결정합니다. 자세한 내용은 [git-commit(1)](git-commit.md)을 참고하세요. 또한 `<mode>` 값으로 `scissors`를 지정하면, 병합 충돌이 발생한 경우 커밋 처리 과정에 전달하기 전에 `MERGE_MSG`에 가위 줄을 덧붙입니다.

`--ff-only`

:   갈라진 로컬 이력이 없는 경우에만 새 이력으로 갱신합니다. 갈라진 이력을 조정하는 방법을 (`--rebase` 플래그로) 제공하지 않은 경우의 기본값입니다.

`--ff`
`--no-ff`

:   리베이스가 아니라 병합할 때, 병합해 들여올 이력이 이미 현재 이력의 자손인 경우 병합을 처리하는 방법을 지정합니다. 병합을 요청한 경우, `refs/tags/` 계층의 본래 위치에 저장되지 않은 주석 태그(서명되었을 수도 있음)를 병합하는 경우가 아니라면 `--ff`가 기본값입니다. 그러한 태그를 병합하는 경우에는 `--no-ff`로 간주합니다.

    `--ff`를 사용하면 가능한 경우 병합을 fast-forward로 처리합니다(병합할 브랜치와 일치하도록 브랜치 포인터만 갱신하고 병합 커밋은 만들지 않습니다). 가능하지 않으면(병합해 들여올 이력이 현재 이력의 자손이 아니면) 병합 커밋을 만듭니다.

    `--no-ff`를 사용하면 병합을 fast-forward로 처리할 수 있는 경우에도 항상 병합 커밋을 만듭니다.

`-S[<key-id>]`
`--gpg-sign[=<key-id>]`
`--no-gpg-sign`

:   결과 병합 커밋에 GPG 서명을 합니다. `<key-id>` 인수는 선택 사항이며 기본값은 커미터 신원입니다. 지정하는 경우 공백 없이 옵션에 붙여 써야 합니다. `--no-gpg-sign`은 `commit.gpgSign` 구성 변수와 앞서 지정한 `--gpg-sign`을 모두 취소할 때 유용합니다.

`--log[=<n>]`
`--no-log`

:   브랜치 이름에 더해, 병합하는 실제 커밋 중 최대 `<n>`개의 한 줄 설명을 로그 메시지에 채웁니다. [git-fmt-merge-msg(1)](git-fmt-merge-msg.md)도 참고하세요. 병합할 때만 유용합니다.

    `--no-log`를 사용하면 병합하는 실제 커밋의 한 줄 설명을 나열하지 않습니다.

`--signoff`
`--no-signoff`

:   커밋 로그 메시지 끝에 커미터의 `Signed-off-by` 트레일러를 추가합니다. 서명(signoff)의 의미는 커밋하는 프로젝트에 따라 다릅니다. 예를 들어 커미터가 프로젝트의 라이선스에 따라 작업물을 제출할 권리가 있음을 증명하거나, Developer Certificate of Origin 같은 기여자 진술에 동의함을 나타낼 수 있습니다. (Linux 커널과 Git 프로젝트에서 사용하는 것은 <https://developercertificate.org>를 참고하세요.) 해당 프로젝트에서 서명이 어떻게 사용되는지 이해하려면 기여하려는 프로젝트의 문서나 운영진에게 문의하세요.

    `--no-signoff` 옵션을 사용하여 명령줄에서 앞에 나온 `--signoff` 옵션을 무효화할 수 있습니다.

    Git에는 `--signoff` 명령줄 옵션을 기본적으로 활성화하는 구성 변수가 없으며 앞으로도 없을 것입니다. 자세한 내용은 [gitfaq(7)](gitfaq.md)의 `commit.signoff` 항목을 참고하세요.

`--stat`
`-n`
`--no-stat`

:   병합이 끝날 때 diffstat을 표시합니다. diffstat은 구성 옵션 merge.stat으로도 제어됩니다.

    `-n` 또는 `--no-stat`을 사용하면 병합이 끝날 때 diffstat을 표시하지 않습니다.

`--compact-summary`

:   병합이 끝날 때 간결한 요약(compact-summary)을 표시합니다.

`--squash`
`--no-squash`

:   (병합 정보를 제외하고) 실제 병합이 일어난 것처럼 작업 트리와 인덱스 상태를 만들지만, 실제로 커밋을 만들거나 `HEAD`를 옮기거나 (다음 `git commit` 명령이 병합 커밋을 만들게 하는) `$GIT_DIR/MERGE_HEAD`를 기록하지는 않습니다. 이렇게 하면 다른 브랜치(octopus의 경우 여러 브랜치)를 병합한 것과 효과가 같은 단일 커밋을 현재 브랜치 위에 만들 수 있습니다.

    `--no-squash`를 사용하면 병합을 수행하고 결과를 커밋합니다. 이 옵션은 `--squash`를 재정의하는 데 사용할 수 있습니다.

    `--squash`를 사용할 때는 `--commit`이 허용되지 않으며, 함께 사용하면 실패합니다.

    병합할 때만 유용합니다.

`--verify`
`--no-verify`

:   기본적으로 pre-merge 훅과 commit-msg 훅이 실행됩니다. `--no-verify`를 지정하면 이 훅들을 건너뜁니다. [githooks(5)](githooks.md)도 참고하세요. 병합할 때만 유용합니다.

`-s <strategy>`
`--strategy=<strategy>`

:   지정한 병합 전략을 사용합니다. 시도할 순서를 지정하기 위해 여러 번 제공할 수 있습니다. `-s` 옵션이 없으면 내장된 전략 목록을 대신 사용합니다(헤드 하나를 병합할 때는 `ort`, 그 외에는 `octopus`).

`-X <option>`
`--strategy-option=<option>`

:   병합 전략별 옵션을 병합 전략에 전달합니다.

`--verify-signatures`
`--no-verify-signatures`

:   병합하는 사이드 브랜치의 끝 커밋이 유효한 키, 즉 유효한 uid가 있는 키로 서명되었는지 확인합니다. 기본 신뢰 모델에서 이는 서명 키가 신뢰할 수 있는 키로 서명되었음을 의미합니다. 사이드 브랜치의 끝 커밋이 유효한 키로 서명되지 않았으면 병합을 중단합니다.

    병합할 때만 유용합니다.

`--summary`
`--no-summary`

:   `--stat`과 `--no-stat`의 동의어입니다. 사용 중단되었으며 향후 제거됩니다.

`--autostash`
`--no-autostash`

:   작업을 시작하기 전에 임시 스태시 항목을 자동으로 만들어 참조 `MERGE_AUTOSTASH`에 기록하고, 작업이 끝난 뒤 적용합니다. 따라서 변경 사항이 있는 워크트리에서도 작업을 실행할 수 있습니다. 그러나 주의해서 사용하세요. 병합에 성공한 뒤 마지막으로 스태시를 적용할 때 간단하지 않은 충돌이 발생할 수 있습니다.

`--allow-unrelated-histories`

:   기본적으로 `git merge` 명령은 공통 조상을 공유하지 않는 이력의 병합을 거부합니다. 독립적으로 시작된 두 프로젝트의 이력을 병합할 때 이 옵션을 사용하여 이러한 안전장치를 무시할 수 있습니다. 매우 드문 경우이므로 이를 기본으로 활성화하는 구성 변수는 존재하지 않으며 앞으로도 추가되지 않습니다.

    병합할 때만 유용합니다.

`-r`
`--rebase[=(true|merges|false|interactive)]`

:   `true`

    :   페치한 뒤 현재 브랜치를 업스트림 브랜치 위로 리베이스합니다. 업스트림 브랜치에 대응하는 원격 추적 브랜치가 있고 마지막으로 페치한 뒤 업스트림 브랜치가 리베이스되었다면, 리베이스는 그 정보를 사용하여 로컬이 아닌 변경 사항을 리베이스하지 않도록 합니다. 이것이 기본값입니다.

    `merges`

    :   로컬 병합 커밋이 리베이스에 포함되도록 `git rebase --rebase-merges`를 사용하여 리베이스합니다(자세한 내용은 [git-rebase(1)](git-rebase.md) 참고).

    `false`

    :   업스트림 브랜치를 현재 브랜치에 병합합니다.

    `interactive`

    :   리베이스의 대화식 모드를 활성화합니다.

    `git pull`이 병합 대신 항상 `--rebase`를 사용하게 하려면 [git-config(1)](git-config.md)의 `pull.rebase`, `branch.<name>.rebase`, `branch.autoSetupRebase`를 참고하세요.

    +

    !!! note "Note"

        이 방식은 *위험*할 수 있습니다. 히스토리를 다시 쓰기 때문에, 그 히스토리를 이미 공개했다면 문제가 생길 수 있습니다. [git-rebase(1)](git-rebase.md)를 주의 깊게 읽지 않았다면 이 옵션을 사용하지 **마세요**.

`--no-rebase`

:   `--rebase=false`의 단축 옵션입니다.

### 페치 관련 옵션

`--all`
`--no-all`

:   `remote.<name>.skipFetchAll` 구성 변수가 설정된 것을 제외한 모든 원격 저장소를 페치합니다. 구성 변수 `fetch.all`을 재정의합니다.

`-a`
`--append`

:   페치한 참조의 참조 이름과 객체 이름을 `.git/FETCH_HEAD`의 기존 내용 뒤에 추가합니다. 이 옵션이 없으면 `.git/FETCH_HEAD`의 이전 데이터를 덮어씁니다.

`--atomic`

:   원자적 트랜잭션을 사용하여 로컬 참조를 업데이트합니다. 모든 참조가 업데이트되거나, 오류가 발생하면 어떤 참조도 업데이트되지 않습니다.

`--depth=<depth>`

:   각 원격 브랜치 이력의 끝에서 지정한 수의 커밋까지만 페치하도록 제한합니다. `--depth=<depth>` 옵션을 사용한 `git clone`으로 만든 *얕은* 저장소로 페치하는 경우([git-clone(1)](git-clone.md) 참고), 이력을 지정한 커밋 수로 깊게 하거나 짧게 합니다. 깊어진 커밋의 태그는 페치하지 않습니다.

`--deepen=<depth>`

:   `--depth`와 비슷하지만, 각 원격 브랜치 이력의 끝이 아니라 현재의 얕은 경계로부터의 커밋 수를 지정합니다.

`--shallow-since=<date>`

:   `<date>` 이후의 도달 가능한 모든 커밋을 포함하도록 얕은 저장소의 이력을 깊게 하거나 짧게 합니다.

`--shallow-exclude=<ref>`

:   지정한 원격 브랜치나 태그에서 도달 가능한 커밋을 제외하도록 얕은 저장소의 이력을 깊게 하거나 짧게 합니다. 이 옵션은 여러 번 지정할 수 있습니다.

`--unshallow`

:   소스 저장소가 완전하면, 얕은 저장소의 모든 제한을 제거하여 얕은 저장소를 완전한 저장소로 변환합니다.

    소스 저장소가 얕으면, 현재 저장소가 소스 저장소와 같은 이력을 갖도록 가능한 한 많이 페치합니다.

`--update-shallow`

:   기본적으로 얕은 저장소에서 페치할 때 `git fetch`는 `.git/shallow`를 업데이트해야 하는 참조를 거부합니다. 이 옵션은 `.git/shallow`를 업데이트하고 그런 참조를 받아들입니다.

`--negotiation-restrict=(<commit>|<glob>)`
`--negotiation-tip=(<commit>|<glob>)`

:   기본적으로 Git은 받을 팩 파일의 크기를 줄이기 위해 공통 커밋을 찾으려고 모든 로컬 참조에서 도달 가능한 커밋을 서버에 보고합니다. 지정하면 Git은 주어진 끝에서 도달 가능한 커밋만 보고합니다. 페치하려는 업스트림 참조와 공통 커밋이 있을 가능성이 높은 로컬 참조를 사용자가 알고 있을 때 페치 속도를 높이는 데 유용합니다.

    이 옵션의 권장 이름은 `--negotiation-restrict`이며, `--negotiation-tip`은 동의어로 받아들여집니다.

    이 옵션은 여러 번 지정할 수 있습니다. 그러면 Git은 주어진 커밋 중 어느 하나에서라도 도달 가능한 커밋을 보고합니다.

    이 옵션의 인수는 참조 이름에 대한 glob, 참조, 또는 (축약되었을 수 있는) 커밋의 SHA-1일 수 있습니다. glob을 지정하는 것은 일치하는 참조 이름마다 한 번씩 이 옵션을 여러 번 지정하는 것과 같습니다.

    [git-config(1)](git-config.md)에 설명된 `fetch.negotiationAlgorithm`과 `push.negotiate` 구성 변수, 그리고 아래의 `--negotiate-only` 옵션도 참고하세요.

`--negotiation-include=(<commit>|<glob>)`

:   협상 알고리즘이 무엇을 선택하든 관계없이, 페치 협상 중에 주어진 끝에 있는 커밋을 항상 "have" 줄로 보내도록 보장합니다. `--negotiation-restrict`가 끝의 집합을 제한하거나 협상 알고리즘이 그렇지 않으면 이들을 건너뛸 때에도, 특정 참조에서 도달 가능한 공통 이력이 항상 고려되도록 보장하는 데 유용합니다.

    이 옵션은 여러 번 지정할 수 있습니다. 그러면 각 커밋을 무조건 보냅니다.

    인수는 정확한 참조 이름(예: `refs/heads/release`), 객체 해시, 또는 glob 패턴(예: `refs/heads/release/{asterisk}`)일 수 있습니다. 패턴 구문은 `--negotiation-restrict`와 같습니다.

    `--negotiation-restrict`를 사용하면 have 집합은 먼저 그 옵션으로 제한된 다음, `--negotiation-include`로 지정한 끝을 포함하도록 늘어납니다.

    명령줄에 이 옵션을 지정하지 않으면 현재 원격 저장소의 `remote.<name>.negotiationInclude` 구성 값을 대신 사용합니다.

`--negotiate-only`

:   서버에서 아무것도 페치하지 않고, 대신 제공된 `--negotiation-restrict=` 인수의 조상 중 서버와 공통으로 가지고 있는 것을 출력합니다.

    `--recurse-submodules=`(`yes|on-demand`)와 함께 사용할 수 없습니다. 내부적으로 `push.negotiate` 옵션을 구현하는 데 사용합니다. [git-config(1)](git-config.md)을 참고하세요.

`--dry-run`

:   변경하지 않고 무엇을 할지만 표시합니다.

`--porcelain`

:   스크립트에서 구문 분석하기 쉬운 형식으로 표준 출력에 출력합니다. 자세한 내용은 [git-fetch(1)](git-fetch.md)의 OUTPUT 절을 참고하세요.

    `--recurse-submodules=`(`yes|on-demand`)와 함께 사용할 수 없으며, `fetch.output` 구성 옵션보다 우선합니다.

`--filter=<filter-spec>`

:   부분 클론 기능을 사용하여, 주어진 객체 필터에 따라 도달 가능한 객체의 부분 집합을 보내도록 서버에 요청합니다. `--filter`를 사용하면 제공된 `<filter-spec>`이 부분 페치에 사용됩니다.

    `--filter=auto`를 사용하면, 클라이언트가 받아들이는 프로미서 원격 저장소에 대해 서버가 알린 필터 사양을 조합하여 필터 사양을 자동으로 결정합니다([gitprotocol-v2(5)](gitprotocol-v2.md)와 [git-config(1)](git-config.md)의 `promisor.acceptFromServer` 구성 옵션 참고).

    사용할 수 있는 다른 모든 필터 명세에 대한 자세한 내용은 [git-rev-list(1)](git-rev-list.md)의 `--filter=<filter-spec>` 옵션을 참고하세요.

    예를 들어 `--filter=blob:none`은 Git이 필요로 할 때까지 모든 블롭(파일 내용)을 걸러 냅니다. 또한 `--filter=blob:limit=<size>`는 크기가 최소 `<size>`인 모든 블롭을 걸러 냅니다.

`-f`
`--force`

:   `<src>:<dst>` refspec과 함께 `git fetch`를 사용하면 [git-fetch(1)](git-fetch.md) 문서의 `<refspec>` 부분에서 설명한 대로 로컬 브랜치 갱신을 거부할 수 있습니다. 이 옵션은 그 검사를 무시합니다.

`-k`
`--keep`

:   다운로드한 팩을 유지합니다.

`--prefetch`

:   모든 참조를 `refs/prefetch/` 네임스페이스에 두도록 구성된 refspec을 수정합니다. [git-maintenance(1)](git-maintenance.md)의 `prefetch` 작업을 참고하세요.

`-p`
`--prune`

:   페치하기 전에 원격에 더 이상 존재하지 않는 원격 추적 참조를 제거합니다. 태그는 기본 태그 자동 추적이나 `--tags` 옵션 때문에만 페치되는 경우에는 정리(pruning) 대상이 아닙니다. 그러나 (명령줄에서든, 예를 들어 `--mirror` 옵션으로 클론한 경우처럼 원격 저장소 구성에서든) 명시적인 refspec 때문에 태그를 페치하는 경우에는 정리 대상이 됩니다. `--prune-tags`를 제공하는 것은 태그 refspec을 제공하는 것의 줄임입니다.

`--no-tags`

:   기본적으로 원격 저장소에서 다운로드한 객체를 가리키는 태그는 페치되어 로컬에 저장됩니다. 이 옵션은 이러한 자동 태그 추적을 비활성화합니다. 원격 저장소의 기본 동작은 `remote.<name>.tagOpt` 설정으로 지정할 수 있습니다. [git-config(1)](git-config.md)을 참고하세요.

`--refmap=<refspec>`

:   명령줄에 나열된 참조를 페치할 때, 원격 저장소의 `remote.<name>.fetch` 구성 변수 값 대신 지정한 refspec(여러 번 지정할 수 있음)을 사용하여 참조를 원격 추적 브랜치에 매핑합니다. `--refmap` 옵션에 빈 `<refspec>`을 제공하면 Git은 구성된 refspec을 무시하고 명령줄 인수로 제공된 refspec에만 의존합니다. 자세한 내용은 "Configured Remote-tracking Branches" 절을 참고하세요.

`-t`
`--tags`

:   그 밖에 페치할 것에 더하여 원격의 모든 태그를 페치합니다(즉 원격 태그 `refs/tags/*`를 같은 이름의 로컬 태그로 페치합니다). 이 옵션만 사용하면 `--prune`을 사용하더라도 태그가 정리 대상이 되지 않습니다(다만 태그가 명시적인 refspec의 대상이기도 하면 어차피 정리될 수 있습니다. `--prune` 참고).

`-j <n>`
`--jobs=<n>`

:   모든 형태의 페치를 한 번에 최대 `<n>`개의 작업으로 병렬화합니다.

    값이 0이면 적당한 기본값을 사용합니다.

    `--multiple` 옵션을 지정했으면 서로 다른 원격 저장소를 병렬로 페치합니다. 여러 서브모듈을 페치하면 이들을 병렬로 페치합니다. 이를 따로 제어하려면 구성 설정 `fetch.parallel`과 `submodule.fetchJobs`를 사용하세요([git-config(1)](git-config.md) 참고).

    일반적으로 병렬 재귀 페치와 여러 원격 저장소 페치가 더 빠릅니다. 기본적으로 페치는 병렬이 아니라 순차적으로 수행됩니다.

`--set-upstream`

:   원격 저장소를 성공적으로 페치하면, 인수 없는 [git-pull(1)](#)과 다른 명령에서 사용하는 업스트림(추적) 참조를 추가합니다. 자세한 내용은 [git-config(1)](git-config.md)의 `branch.<name>.merge`와 `branch.<name>.remote`를 참고하세요.

`--upload-pack <upload-pack>`

:   이 옵션이 주어지고 페치할 저장소를 `git fetch-pack`이 처리하는 경우, 상대편에서 실행되는 명령의 기본값이 아닌 경로를 지정하도록 `--exec=<upload-pack>`이 명령에 전달됩니다.

`--progress`

:   표준 오류 스트림이 터미널에 연결되어 있으면 `-q`를 지정하지 않는 한 기본적으로 진행 상태가 표준 오류 스트림에 보고됩니다. 이 플래그는 표준 오류 스트림이 터미널로 향하지 않더라도 진행 상태를 강제로 표시합니다.

`-o <option>`
`--server-option=<option>`

:   프로토콜 버전 2로 통신할 때 주어진 문자열을 서버에 전송합니다. 주어진 문자열은 *NUL* 또는 *LF* 문자를 포함해서는 안 됩니다. 알 수 없는 옵션을 포함하여 서버가 서버 옵션을 처리하는 방식은 서버마다 다릅니다. `--server-option=<option>`을 여러 개 지정하면 모두 명령줄에 나열된 순서대로 상대편에 전송됩니다. 명령줄에 `--server-option=<option>`을 지정하지 않으면 구성 변수 `remote.<name>.serverOption`의 값을 대신 사용합니다.

`--show-forced-updates`

:   기본적으로 git은 페치하는 동안 브랜치가 강제 업데이트되었는지 검사합니다. 이 검사는 `fetch.showForcedUpdates`로 비활성화할 수 있지만, `--show-forced-updates` 옵션은 이 검사가 반드시 수행되도록 합니다. [git-config(1)](git-config.md)을 참고하세요.

`--no-show-forced-updates`

:   기본적으로 git은 페치하는 동안 브랜치가 강제 업데이트되었는지 검사합니다. 성능상의 이유로 이 검사를 건너뛰려면 `--no-show-forced-updates`를 전달하거나 `fetch.showForcedUpdates`를 false로 설정합니다. `git-pull` 중에 사용하면 `--ff-only` 옵션은 fast-forward 업데이트를 시도하기 전에 여전히 강제 업데이트를 검사합니다. [git-config(1)](git-config.md)을 참고하세요.

`-4`
`--ipv4`

:   IPv6 주소를 무시하고 IPv4 주소만 사용합니다.

`-6`
`--ipv6`

:   IPv4 주소를 무시하고 IPv6 주소만 사용합니다.

`<repository>`

:   페치 또는 풀 작업의 소스가 되는 "원격" 저장소입니다. 이 매개변수는 URL(아래 [GIT URL](#URLS) 절 참고)이거나 원격 저장소의 이름(아래 [원격 저장소](#REMOTES) 절 참고)일 수 있습니다.

<a id="fetch-refspec"></a>

`<refspec>`

:   페치할 참조와 갱신할 로컬 참조를 지정합니다. 명령줄에 `<refspec>`이 없으면 페치할 참조를 대신 `remote.<repository>.fetch` 변수에서 읽습니다([git-fetch(1)](git-fetch.md)의 "구성된 원격 추적 브랜치" 절 참고).

    `<refspec>` 매개변수의 형식은 선택적인 더하기 기호 `+`, 그 뒤에 소스 `<src>`, 콜론 `:`, 대상 `<dst>`가 차례로 이어지는 형태입니다. `<dst>`가 비어 있으면 콜론을 생략할 수 있습니다. `<src>`는 일반적으로 참조이거나, 참조 집합과 일치시키는 데 사용되는 `*` 하나가 포함된 glob 패턴이지만, 완전하게 표기한 16진수 객체 이름일 수도 있습니다.

    `<refspec>`은 단순한 패턴 일치를 나타내기 위해 `<src>`에 `*`를 포함할 수 있습니다. 이러한 refspec은 해당 패턴을 가진 모든 참조와 일치하는 glob처럼 동작합니다. 패턴 `<refspec>`은 `<src>`와 `<dst>` 양쪽에 `*`가 정확히 하나씩만 있어야 합니다. 소스에서 일치한 내용으로 `*`를 대체하여 참조를 대상에 매핑합니다.

    refspec 앞에 `^`가 붙으면 부정 refspec으로 해석됩니다. 이러한 refspec은 페치할 참조나 업데이트할 로컬 참조를 지정하는 대신 제외할 참조를 지정합니다. 참조는 하나 이상의 긍정 refspec과 일치하고 어떤 부정 refspec과도 일치하지 않을 때 일치하는 것으로 간주됩니다. 부정 refspec은 패턴 refspec이 특정 참조를 포함하지 않도록 범위를 제한하는 데 유용할 수 있습니다. 부정 refspec 자체도 패턴 refspec일 수 있습니다. 그러나 `<src>`만 포함할 수 있으며 `<dst>`는 지정하지 않습니다. 완전하게 표기한 16진수 객체 이름도 지원되지 않습니다.

    `tag <tag>`는 `refs/tags/<tag>:refs/tags/<tag>`와 같은 의미이며, 주어진 태그까지의 모든 것을 페치하도록 요청합니다.

    `<src>`와 일치하는 원격 참조를 페치하며, `<dst>`가 빈 문자열이 아니면 이에 일치하는 로컬 참조의 업데이트를 시도합니다.

    `--force` 없이 그 업데이트가 허용되는지는 페치 대상 참조 네임스페이스, 페치하는 객체의 유형, 그리고 업데이트가 fast-forward로 간주되는지에 따라 달라집니다. 일반적으로 페치에는 푸시할 때와 같은 규칙이 적용되며, 그 규칙은 [git-push(1)](git-push.md)의 `<refspec>`... 절을 참고하세요. `git fetch`에만 해당하는 예외는 아래에 설명합니다.

    Git 버전 2.20 전까지는 [git-push(1)](git-push.md)로 푸시할 때와 달리 `refs/tags/*`에 대한 모든 업데이트가 refspec의 `+`(또는 `--force`) 없이도 받아들여졌습니다. 페치할 때 원격 저장소의 모든 태그 업데이트를 무분별하게 강제 페치로 간주했습니다. Git 버전 2.20부터는 `refs/tags/*`를 업데이트하는 페치가 푸시할 때와 같은 방식으로 동작합니다. 즉, refspec에 `+`(또는 `--force`)가 없으면 모든 업데이트가 거부됩니다.

    [git-push(1)](git-push.md)로 푸시할 때와 달리 `refs/{tags,heads}`/\* 밖의 업데이트는 refspec의 `+`(또는 `--force`) 없이도 모두 받아들여집니다. 예를 들어 트리 객체를 블롭으로 바꾸거나, 커밋을 이전 커밋이 조상이 아닌 다른 커밋으로 바꾸는 경우 등에도 마찬가지입니다.

    [git-push(1)](git-push.md)로 푸시할 때와 달리 이러한 규칙을 수정하는 구성은 없으며, `pre-receive` 훅에 해당하는 `pre-fetch` 훅 같은 것도 없습니다.

    [git-push(1)](git-push.md)로 푸시할 때와 마찬가지로, 허용되지 않는 업데이트에 관해 위에서 설명한 모든 규칙은 refspec 앞에 선택적인 `+`를 추가하거나 `--force` 명령줄 옵션을 사용하여 무시할 수 있습니다. 유일한 예외는 아무리 강제하더라도 `refs/heads/*` 네임스페이스가 커밋이 아닌 객체를 받아들이지 않는다는 점입니다.

    !!! note "Note"

        가져오려는 원격 브랜치가 정기적으로 되감기되고 리베이스되는 것으로 알려져 있다면, 그 브랜치의 새 끝 커밋은 이전 끝 커밋(마지막으로 페치했을 때 원격 추적 브랜치에 저장된 것)의 자손이 아닐 것으로 예상됩니다. 그러한 브랜치에는 `+` 기호를 사용해 빨리 감기가 아닌 업데이트가 필요함을 나타내는 것이 좋습니다. 저장소의 브랜치가 이런 방식으로 제공된다는 것을 판별하거나 선언할 방법은 없습니다. 풀하는 사용자가 그 브랜치의 예상되는 사용 방식임을 알고 있어야 합니다.

    !!! note "Note"

        `git pull` 명령줄에 여러 `<refspec>`을 직접 나열하는 것과, 구성에 `<repository>`에 대한 `remote.<repository>.fetch` 항목을 여러 개 두고 명시적인 `<refspec>` 매개변수 없이 `git pull` 명령을 실행하는 것은 다릅니다. 명령줄에 명시적으로 나열한 `<refspec>`은 페치한 후 항상 현재 브랜치에 병합됩니다. 다시 말해, 원격 ref를 둘 이상 나열하면 `git pull`은 문어발(Octopus) 병합을 만듭니다. 반면 명령줄에 명시적인 `<refspec>` 매개변수를 나열하지 않으면, `git pull`은 `remote.<repository>.fetch` 구성에서 찾은 모든 `<refspec>`을 페치하고 그중 첫 번째 `<refspec>`만 현재 브랜치에 병합합니다. 원격 ref로 문어발 병합을 만드는 일은 드물지만, 둘 이상을 페치해 여러 원격 헤드를 한 번에 추적하는 것은 유용한 경우가 많기 때문입니다.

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

## 병합 전략

병합 메커니즘(`git merge`와 `git pull` 명령)에서는 `-s` 옵션으로 백엔드 *병합 전략*을 선택할 수 있습니다. 일부 전략은 자체 옵션도 받을 수 있으며, `git merge` 및/또는 `git pull`에 `-X<option>` 인수를 지정하여 전달할 수 있습니다.

`ort`

:   한 브랜치를 풀하거나 병합할 때의 기본 병합 전략입니다. 이 전략은 3-way 병합 알고리즘을 사용하여 두 개의 헤드만 해결할 수 있습니다. 3-way 병합에 사용할 수 있는 공통 조상이 둘 이상이면 공통 조상들을 병합한 트리를 만들어 3-way 병합의 기준 트리로 사용합니다. Linux 2.6 커널 개발 이력에서 가져온 실제 병합 커밋으로 테스트한 결과, 이 방식은 잘못된 병합을 일으키지 않으면서 병합 충돌을 줄이는 것으로 보고되었습니다. 또한 이 전략은 이름 변경이 포함된 병합을 감지하고 처리할 수 있습니다. 감지된 복사는 활용하지 않습니다. 이 알고리즘의 이름은 약어("Ostensibly Recursive's Twin")이며, 이전 기본 알고리즘인 `recursive`를 대체하기 위해 작성되었다는 사실에서 유래했습니다.

    경로가 서브모듈인 경우, 병합의 한쪽에서 사용된 서브모듈 커밋이 다른 쪽에서 사용된 서브모듈 커밋의 자손이면 Git은 그 자손으로 fast-forward를 시도합니다. 그렇지 않으면 Git은 이를 충돌로 취급하며, 충돌하는 커밋들의 자손인 서브모듈 커밋이 존재하면 이를 해결책으로 제안합니다.

    `ort` 전략은 다음 옵션을 받을 수 있습니다.

    `ours`

    :   이 옵션은 *우리* 버전을 우선하여 충돌하는 헝크를 깔끔하게 자동 해결하도록 강제합니다. 우리 쪽과 충돌하지 않는 다른 트리의 변경 사항은 병합 결과에 반영됩니다. 바이너리 파일의 경우 전체 내용을 우리 쪽에서 가져옵니다.

        이를 다른 트리에 무엇이 있는지 아예 보지도 않는 `ours` 병합 전략과 혼동해서는 안 됩니다. 그 전략은 *우리* 이력에 그동안 일어난 모든 일이 담겨 있다고 선언하면서 다른 트리가 한 모든 것을 버립니다.

    `theirs`

    :   `ours`의 반대입니다. `ours`와 달리 이 병합 옵션과 혼동할 만한 `theirs` 병합 전략은 없습니다.

    `ignore-space-change`
    `ignore-all-space`
    `ignore-space-at-eol`
    `ignore-cr-at-eol`

    :   3-way 병합을 위해, 표시된 유형의 공백 변경이 있는 줄을 변경되지 않은 것으로 취급합니다. 한 줄에 다른 변경 사항과 섞여 있는 공백 변경은 무시하지 않습니다. [git-diff(1)](git-diff.md)의 `-b`, `-w`, `--ignore-space-at-eol`, `--ignore-cr-at-eol`도 참고하세요.

        - *상대* 버전이 줄에 공백 변경만 도입하면 *우리* 버전을 사용합니다.
        - *우리* 버전이 공백 변경을 도입하지만 *상대* 버전에 실질적인 변경이 있으면 *상대* 버전을 사용합니다.
        - 그 외에는 평소와 같은 방식으로 병합을 진행합니다.

    `renormalize`

    :   3-way 병합이 필요한 모든 파일의 세 스테이지 전체에 대해 가상 체크아웃과 체크인을 실행합니다. 이 옵션은 clean 필터나 줄 끝 정규화 규칙이 서로 다른 브랜치를 병합할 때 사용하기 위한 것입니다. 자세한 내용은 [gitattributes(5)](gitattributes.md)의 "체크인/체크아웃 어트리뷰트가 다른 브랜치 병합"을 참고하세요.

    `no-renormalize`

    :   `renormalize` 옵션을 비활성화합니다. `merge.renormalize` 구성 변수를 재정의합니다.

    `find-renames[=<n>]`

    :   이름 변경 감지를 켜고, 선택적으로 유사도 임계값을 설정합니다. 이것이 기본값입니다. `merge.renames` 구성 변수를 재정의합니다. [git-diff(1)](git-diff.md)의 `--find-renames`도 참고하세요.

    `rename-threshold=<n>`

    :   `find-renames=<n>`의 사용 중단된 동의어입니다.

    `no-renames`

    :   이름 변경 감지를 끕니다. `merge.renames` 구성 변수를 재정의합니다. [git-diff(1)](git-diff.md)의 `--no-renames`도 참고하세요.

    `histogram`

    :   `diff-algorithm=histogram`의 사용 중단된 동의어입니다.

    `patience`

    :   `diff-algorithm=patience`의 사용 중단된 동의어입니다.

    `diff-algorithm=(histogram|minimal|myers|patience)`

    :   병합할 때 다른 diff 알고리즘을 사용합니다. 중요하지 않은 줄(예: 서로 다른 함수의 중괄호)이 일치하여 발생하는 잘못된 병합을 피하는 데 도움이 될 수 있습니다. [git-diff(1)](git-diff.md)의 `--diff-algorithm`도 참고하세요. `ort`의 기본값은 `diff-algorithm=histogram`인 반면, 일반 diff의 기본값은 현재 `diff.algorithm` 구성 설정입니다.

    `subtree[=<path>]`

    :   이 옵션은 *subtree* 전략의 더 발전된 형태입니다. 그 전략은 병합할 때 두 트리를 서로 맞추기 위해 어떻게 이동해야 하는지를 추측합니다. 이 옵션은 그 대신 지정한 경로를 앞에 붙여서(또는 앞부분에서 제거하여) 두 트리의 모양을 일치시킵니다.

`recursive`

:   지금은 `ort`의 동의어입니다. v2.49.0까지는 별도의 구현이었지만 v2.50.0에서 `ort`를 의미하도록 바뀌었습니다. 이전의 recursive 전략은 Git v0.99.9k부터 v2.33.0까지 두 헤드를 해결하는 기본 전략이었습니다.

`resolve`

:   3-way 병합 알고리즘을 사용하여 두 개의 헤드(즉, 현재 브랜치와 풀해 온 다른 브랜치)만 해결할 수 있습니다. 교차 병합의 모호성을 신중하게 감지하려고 시도합니다. 이름 변경은 처리하지 않습니다.

`octopus`

:   헤드가 셋 이상인 경우를 해결하지만, 수동 해결이 필요한 복잡한 병합은 거부합니다. 주로 토픽 브랜치 헤드를 하나로 묶는 데 사용하기 위한 것입니다. 둘 이상의 브랜치를 풀하거나 병합할 때의 기본 병합 전략입니다.

`ours`

:   헤드가 몇 개든 해결하지만, 병합의 결과 트리는 항상 현재 브랜치 헤드의 트리이며 다른 모든 브랜치의 모든 변경 사항을 사실상 무시합니다. 사이드 브랜치의 오래된 개발 이력을 대체하는 데 사용하기 위한 것입니다. `ort` 병합 전략의 `-Xours` 옵션과는 다릅니다.

`subtree`

:   수정된 `ort` 전략입니다. 트리 A와 B를 병합할 때 B가 A의 하위 트리에 해당하면, 트리를 같은 수준에서 읽는 대신 먼저 A의 트리 구조와 일치하도록 B를 조정합니다. 이 조정은 공통 조상 트리에도 적용됩니다.

3-way 병합을 사용하는 전략(기본값인 `ort` 포함)에서는, 두 브랜치 모두에서 변경이 이루어졌지만 나중에 한 브랜치에서 그 변경을 되돌린 경우 병합 결과에 그 변경이 포함됩니다. 이 동작을 혼란스럽게 여기는 사람도 있습니다. 이는 병합을 수행할 때 개별 커밋이 아니라 헤드와 병합 기준만 고려하기 때문입니다. 따라서 병합 알고리즘은 되돌린 변경을 아예 변경이 없었던 것으로 간주하고, 대신 변경된 버전으로 대체합니다.

## 기본 동작 {#DEFAULT-BEHAVIOUR}

사람들은 매개변수를 지정하지 않고 `git pull`을 사용하는 경우가 많습니다. 전통적으로 이는 `git pull origin`이라고 하는 것과 같았습니다. 그러나 `<name>` 브랜치에 있을 때 구성 `branch.<name>.remote`가 있으면 `origin` 대신 그 값을 사용합니다.

페치에 사용할 URL을 결정하기 위해 구성 `remote.<origin>.url`의 값을 참조하며, 그러한 변수가 없으면 `$GIT_DIR/remotes/<origin>`의 `URL:` 줄에 있는 값을 사용합니다.

명령줄에 refspec 매개변수 없이 명령을 실행할 때 페치할(그리고 선택적으로 원격 추적 브랜치에 저장할) 원격 브랜치를 결정하기 위해 구성 변수 `remote.<origin>.fetch`의 값을 참조하며, 값이 없으면 `$GIT_DIR/remotes/<origin>`을 참조하여 그 `Pull:` 줄을 사용합니다. 옵션 절에서 설명한 refspec 형식에 더해 다음과 같은 글롭 refspec을 사용할 수 있습니다.

```text
refs/heads/*:refs/remotes/origin/*
```

글롭 refspec은 오른쪽 부분(RHS)이 비어 있지 않아야 하며(즉, 페치한 것을 원격 추적 브랜치에 저장해야 함), 왼쪽 부분(LHS)과 오른쪽 부분은 `/*`로 끝나야 합니다. 위의 예는 모든 원격 브랜치를 `refs/remotes/origin/` 계층에 있는 같은 이름의 원격 추적 브랜치로 추적하도록 지정합니다.

하위 호환성을 깨지 않기 위해, 페치한 뒤 어떤 원격 브랜치를 병합할지 결정하는 규칙은 다소 복잡합니다.

`git pull`의 명령줄에 refspec을 명시적으로 지정했으면 모두 병합합니다.

명령줄에 refspec을 지정하지 않았으면 `git pull`은 구성이나 `$GIT_DIR/remotes/<origin>`의 refspec을 사용합니다. 이 경우 다음 규칙이 적용됩니다.

1. 현재 브랜치 `<name>`에 대한 `branch.<name>.merge` 구성이 있으면, 그것이 병합되는 원격 사이트의 브랜치 이름입니다.
2. refspec이 글롭이면 아무것도 병합하지 않습니다.
3. 그렇지 않으면 첫 번째 refspec의 원격 브랜치를 병합합니다.

## 예제

- 클론한 원본 저장소의 원격 추적 브랜치를 갱신한 다음, 그중 하나를 현재 브랜치에 병합합니다.

    ```text
    $ git pull
    $ git pull origin
    ```

    보통 병합되는 브랜치는 원격 저장소의 `HEAD`이지만, 이 선택은 `branch.<name>.remote`와 `branch.<name>.merge` 옵션에 따라 결정됩니다. 자세한 내용은 [git-config(1)](git-config.md)를 참고하세요.

- 원격 브랜치 `next`를 현재 브랜치에 병합합니다.

    ```text
    $ git pull origin next
    ```

    이렇게 하면 `next`의 사본이 `FETCH_HEAD`에 임시로 남고 원격 추적 브랜치 `origin/next`가 갱신됩니다. fetch와 merge를 호출하여 같은 작업을 수행할 수 있습니다.

    ```text
    $ git fetch origin
    $ git merge origin/next
    ```

풀을 시도했다가 복잡한 충돌이 발생하여 다시 시작하고 싶다면 `git reset`으로 복구할 수 있습니다.

## 보안

페치 프로토콜과 푸시 프로토콜은 한쪽이 공유할 의도가 없었던 데이터를 다른 쪽 저장소에서 훔치는 것을 막도록 설계되지 않았습니다. 악의적인 상대로부터 보호해야 할 비공개 데이터가 있다면 최선의 방법은 그것을 다른 저장소에 저장하는 것입니다. 이는 클라이언트와 서버 모두에 적용됩니다. 특히 서버의 네임스페이스는 읽기 접근 제어에 효과적이지 않습니다. 저장소 전체에 대한 읽기 권한을 맡길 만큼 신뢰하는 클라이언트에게만 네임스페이스에 대한 읽기 권한을 부여해야 합니다.

알려진 공격 경로는 다음과 같습니다.

1. 피해자는 명시적으로 공유할 의도는 없지만 상대방도 가지고 있다면 전송을 최적화하는 데 사용할 수 있는, 자신이 가진 객체의 ID를 알리는 "have" 줄을 보냅니다. 공격자는 훔칠 객체 ID X를 선택하고 X에 대한 참조를 보내지만, 피해자가 이미 가지고 있으므로 X의 내용을 보낼 필요는 없습니다. 이제 피해자는 공격자가 X를 가지고 있다고 믿고, 나중에 X의 내용을 공격자에게 다시 보냅니다. (이 공격은 클라이언트가 서버를 상대로 수행하는 것이 가장 간단한데, 클라이언트가 접근할 수 있는 네임스페이스에 X에 대한 참조를 만든 다음 그것을 페치하면 됩니다. 서버가 클라이언트를 상대로 수행하는 가장 가능성 높은 방법은 X를 공개 브랜치에 "병합"하고, 사용자가 이 브랜치에서 추가 작업을 한 뒤 병합을 알아차리지 못하고 서버로 다시 푸시하기를 기대하는 것입니다.)
2. \#1과 마찬가지로 공격자는 훔칠 객체 ID X를 선택합니다. 피해자가 공격자가 이미 가지고 있는 객체 Y를 보내는데, 공격자는 Y가 아니라 X를 가지고 있다고 거짓으로 주장하므로 피해자는 Y를 X에 대한 델타로 보냅니다. 이 델타는 X에서 Y와 비슷한 영역을 공격자에게 드러냅니다.

## 버그

현재 `--recurse-submodules`를 사용하면 이미 체크아웃된 서브모듈의 새 커밋만 페치할 수 있습니다. 예를 들어 업스트림이 방금 페치한 상위 프로젝트의 커밋에서 새 서브모듈을 추가한 경우 서브모듈 자체는 페치할 수 없으므로, 나중에 다시 페치하지 않고는 그 서브모듈을 체크아웃할 수 없습니다. 이 문제는 향후 Git 버전에서 수정될 것으로 예상됩니다.

## 함께 보기

[git-fetch(1)](git-fetch.md), [git-merge(1)](git-merge.md), [git-config(1)](git-config.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
