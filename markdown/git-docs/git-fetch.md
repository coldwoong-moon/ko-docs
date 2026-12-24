<!-- 원문: https://git-scm.com/docs/git-fetch | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-fetch(1)

## 이름

git-fetch - 다른 저장소에서 객체와 참조 다운로드하기

## 개요

```text
git fetch [<options>] [<repository> [<refspec>…]]
git fetch [<options>] <group>
git fetch --multiple [<options>] [(<repository>|<group>)…]
git fetch --all [<options>]
```

## 설명

하나 이상의 다른 저장소에서 브랜치 및/또는 태그(통틀어 "참조(refs)")를, 그 이력을 완성하는 데 필요한 객체와 함께 페치합니다. 원격 추적 브랜치가 업데이트됩니다(이 동작을 제어하는 방법은 아래의 `<refspec>` 설명을 참고하세요).

기본적으로 페치하는 이력 안을 가리키는 모든 태그도 함께 페치합니다. 그 결과 관심 있는 브랜치를 가리키는 태그를 페치하게 됩니다. 이 기본 동작은 `--tags`나 `--no-tags` 옵션을 사용하거나 `remote.<name>.tagOpt`를 구성하여 변경할 수 있습니다. 태그를 명시적으로 페치하는 refspec을 사용하면 관심 있는 브랜치 안을 가리키지 않는 태그도 페치할 수 있습니다.

`git fetch`는 이름을 지정한 단일 저장소나 URL에서 페치할 수 있으며, `<group>`을 지정하고 구성 파일에 `remotes.<group>` 항목이 있으면 한 번에 여러 저장소에서 페치할 수도 있습니다. ([git-config(1)](git-config.md) 참고)

원격 저장소를 지정하지 않으면, 현재 브랜치에 업스트림 브랜치가 구성되어 있지 않은 한 기본적으로 `origin` 원격 저장소를 사용합니다.

페치한 참조의 이름과 그 참조가 가리키는 객체 이름은 `.git/FETCH_HEAD`에 기록됩니다. 이 정보는 스크립트나 [git-pull(1)](git-pull.md) 같은 다른 git 명령에서 사용할 수 있습니다.

## 옵션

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

:   스크립트에서 구문 분석하기 쉬운 형식으로 표준 출력에 출력합니다. 자세한 내용은 [git-fetch(1)](#)의 OUTPUT 절을 참고하세요.

    `--recurse-submodules=`(`yes|on-demand`)와 함께 사용할 수 없으며, `fetch.output` 구성 옵션보다 우선합니다.

`--filter=<filter-spec>`

:   부분 클론 기능을 사용하여, 주어진 객체 필터에 따라 도달 가능한 객체의 부분 집합을 보내도록 서버에 요청합니다. `--filter`를 사용하면 제공된 `<filter-spec>`이 부분 페치에 사용됩니다.

    `--filter=auto`를 사용하면, 클라이언트가 받아들이는 프로미서 원격 저장소에 대해 서버가 알린 필터 사양을 조합하여 필터 사양을 자동으로 결정합니다([gitprotocol-v2(5)](gitprotocol-v2.md)와 [git-config(1)](git-config.md)의 `promisor.acceptFromServer` 구성 옵션 참고).

    사용할 수 있는 다른 모든 필터 명세에 대한 자세한 내용은 [git-rev-list(1)](git-rev-list.md)의 `--filter=<filter-spec>` 옵션을 참고하세요.

    예를 들어 `--filter=blob:none`은 Git이 필요로 할 때까지 모든 블롭(파일 내용)을 걸러 냅니다. 또한 `--filter=blob:limit=<size>`는 크기가 최소 `<size>`인 모든 블롭을 걸러 냅니다.

`--write-fetch-head`
`--no-write-fetch-head`

:   페치한 원격 참조의 목록을 `$GIT_DIR` 바로 아래의 `FETCH_HEAD` 파일에 씁니다. 이것이 기본값입니다. 명령줄에서 `--no-write-fetch-head`를 전달하면 Git이 이 파일을 쓰지 않습니다. `--dry-run` 옵션에서는 이 파일을 절대 쓰지 않습니다.

`-f`
`--force`

:   `git fetch`를 `<src>:<dst>` refspec과 함께 사용하면 아래 `<refspec>` 부분에서 설명하는 것처럼 로컬 브랜치 업데이트를 거부할 수 있습니다. 이 옵션은 그 검사를 무시합니다.

`-k`
`--keep`

:   다운로드한 팩을 유지합니다.

`--multiple`

:   여러 `<repository>`와 `<group>` 인수를 지정할 수 있게 합니다. `<refspec>`은 지정할 수 없습니다.

`--auto-maintenance`
`--no-auto-maintenance`
`--auto-gc`
`--no-auto-gc`

:   끝에 `git maintenance run --auto`를 실행하여 필요하면 자동 저장소 유지 관리를 수행합니다. 기본적으로 활성화되어 있습니다.

`--write-commit-graph`
`--no-write-commit-graph`

:   페치한 후 커밋 그래프(commit-graph)를 씁니다. 구성 설정 `fetch.writeCommitGraph`를 재정의합니다.

`--prefetch`

:   모든 참조를 `refs/prefetch/` 네임스페이스에 두도록 구성된 refspec을 수정합니다. [git-maintenance(1)](git-maintenance.md)의 `prefetch` 작업을 참고하세요.

`-p`
`--prune`

:   페치하기 전에 원격에 더 이상 존재하지 않는 원격 추적 참조를 제거합니다. 태그는 기본 태그 자동 추적이나 `--tags` 옵션 때문에만 페치되는 경우에는 정리(pruning) 대상이 아닙니다. 그러나 (명령줄에서든, 예를 들어 `--mirror` 옵션으로 클론한 경우처럼 원격 저장소 구성에서든) 명시적인 refspec 때문에 태그를 페치하는 경우에는 정리 대상이 됩니다. `--prune-tags`를 제공하는 것은 태그 refspec을 제공하는 것의 줄임입니다.

    자세한 내용은 아래의 [정리](#PRUNING) 절을 참고하세요.

`-P`
`--prune-tags`

:   `--prune`이 활성화되어 있으면, 페치하기 전에 원격에 더 이상 존재하지 않는 로컬 태그를 제거합니다. `--prune`과 달리 직접 만든 로컬 참조(로컬 태그)도 모두 제거하므로 이 옵션은 더 주의해서 사용해야 합니다. 이 옵션은 `--prune`과 함께 명시적인 태그 refspec을 제공하는 것의 줄임이며, 이에 관한 설명은 해당 문서를 참고하세요.

    자세한 내용은 아래의 [정리](#PRUNING) 절을 참고하세요.

`-n`
`--no-tags`

:   기본적으로 원격 저장소에서 다운로드한 객체를 가리키는 태그는 페치되어 로컬에 저장됩니다. 이 옵션은 이러한 자동 태그 추적을 비활성화합니다. 원격 저장소의 기본 동작은 `remote.<name>.tagOpt` 설정으로 지정할 수 있습니다. [git-config(1)](git-config.md)을 참고하세요.

`--refetch`

:   이미 로컬에 있는 커밋과 관련 객체의 전송을 피하기 위해 서버와 협상하는 대신, 새로 클론할 때처럼 모든 객체를 페치합니다. 구성에 있는 부분 클론 필터를 다시 적용하거나, 필터 정의가 변경되었을 때 `--filter=`를 사용하여 다시 적용하는 데 사용하세요. 페치 후 자동 유지 관리는 객체 데이터베이스 팩 통합을 수행하여 중복 객체를 제거합니다.

`--refmap=<refspec>`

:   명령줄에 나열된 참조를 페치할 때, 원격 저장소의 `remote.<name>.fetch` 구성 변수 값 대신 지정한 refspec(여러 번 지정할 수 있음)을 사용하여 참조를 원격 추적 브랜치에 매핑합니다. `--refmap` 옵션에 빈 `<refspec>`을 제공하면 Git은 구성된 refspec을 무시하고 명령줄 인수로 제공된 refspec에만 의존합니다. 자세한 내용은 "Configured Remote-tracking Branches" 절을 참고하세요.

`-t`
`--tags`

:   그 밖에 페치할 것에 더하여 원격의 모든 태그를 페치합니다(즉 원격 태그 `refs/tags/*`를 같은 이름의 로컬 태그로 페치합니다). 이 옵션만 사용하면 `--prune`을 사용하더라도 태그가 정리 대상이 되지 않습니다(다만 태그가 명시적인 refspec의 대상이기도 하면 어차피 정리될 수 있습니다. `--prune` 참고).

`--recurse-submodules[=(yes|on-demand|no)]`

:   서브모듈의 새 커밋도 페치할지, 어떤 조건에서 페치할지를 제어합니다. 서브모듈을 재귀할 때 `git fetch`는 항상 "변경된" 서브모듈, 즉 새로 페치한 상위 프로젝트 커밋이 참조하지만 로컬 서브모듈 클론에는 없는 커밋이 있는 서브모듈을 페치하려고 시도합니다. 변경된 서브모듈은 예를 들어 `$GIT_DIR/modules/`처럼 로컬에 존재하는 한 페치할 수 있습니다([gitsubmodules(7)](gitsubmodules.md) 참고). 업스트림이 새 서브모듈을 추가하면, 예를 들어 `git submodule update`로 클론할 때까지 그 서브모듈을 페치할 수 없습니다.

    `on-demand`로 설정하면 변경된 서브모듈만 페치합니다. `yes`로 설정하면 채워진 모든 서브모듈을 페치하고, 채워지지 않았으면서 변경된 서브모듈도 페치합니다. `no`로 설정하면 서브모듈을 절대 페치하지 않습니다.

    지정하지 않으면 `fetch.recurseSubmodules`가 설정되어 있는 경우 그 값을 사용하고([git-config(1)](git-config.md) 참고), 설정되어 있지 않으면 기본값은 `on-demand`입니다. 이 옵션을 값 없이 사용하면 기본값은 `yes`입니다.

`-j <n>`
`--jobs=<n>`

:   모든 형태의 페치를 한 번에 최대 `<n>`개의 작업으로 병렬화합니다.

    값이 0이면 적당한 기본값을 사용합니다.

    `--multiple` 옵션을 지정했으면 서로 다른 원격 저장소를 병렬로 페치합니다. 여러 서브모듈을 페치하면 이들을 병렬로 페치합니다. 이를 따로 제어하려면 구성 설정 `fetch.parallel`과 `submodule.fetchJobs`를 사용하세요([git-config(1)](git-config.md) 참고).

    일반적으로 병렬 재귀 페치와 여러 원격 저장소 페치가 더 빠릅니다. 기본적으로 페치는 병렬이 아니라 순차적으로 수행됩니다.

`--no-recurse-submodules`

:   서브모듈의 재귀적 페치를 비활성화합니다(`--recurse-submodules=no` 옵션을 사용하는 것과 같은 효과입니다).

`--set-upstream`

:   원격 저장소를 성공적으로 페치하면, 인수 없는 [git-pull(1)](git-pull.md)과 다른 명령에서 사용하는 업스트림(추적) 참조를 추가합니다. 자세한 내용은 [git-config(1)](git-config.md)의 `branch.<name>.merge`와 `branch.<name>.remote`를 참고하세요.

`--submodule-prefix=<path>`

:   "Fetching submodule foo" 같은 정보 메시지에 출력되는 경로 앞에 `<path>`를 붙입니다. 이 옵션은 서브모듈을 재귀할 때 내부적으로 사용합니다.

`--recurse-submodules-default=(yes|on-demand)`

:   이 옵션은 `--recurse-submodules` 옵션에 음수가 아닌 기본값을 일시적으로 제공하기 위해 내부적으로 사용합니다. 페치의 서브모듈 재귀를 구성하는 다른 모든 방법([gitmodules(5)](gitmodules.md)와 [git-config(1)](git-config.md)의 설정 등)과 `--[no-]recurse-submodules`를 직접 지정하는 것은 이 옵션을 재정의합니다.

`-u`
`--update-head-ok`

:   기본적으로 `git fetch`는 현재 브랜치에 해당하는 헤드의 업데이트를 거부합니다. 이 플래그는 그 검사를 비활성화합니다. 이는 순전히 `git pull`이 `git fetch`와 통신하기 위한 내부 용도이며, 자체 사용자용 명령(Porcelain)을 구현하는 경우가 아니라면 사용해서는 안 됩니다.

`--upload-pack <upload-pack>`

:   이 옵션이 주어지고 페치할 저장소를 `git fetch-pack`이 처리하는 경우, 상대편에서 실행되는 명령의 기본값이 아닌 경로를 지정하도록 `--exec=<upload-pack>`이 명령에 전달됩니다.

`-q`
`--quiet`

:   `git-fetch-pack`에 `--quiet`를 전달하고, 내부적으로 사용되는 다른 git 명령의 출력도 모두 없앱니다. 진행 상황은 표준 오류 스트림에 보고되지 않습니다.

`-v`
`--verbose`

:   자세히 출력합니다.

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

`<group>`

:   구성 파일에서 `remotes.<group>`의 값으로 지정된 저장소 목록을 가리키는 이름입니다. ([git-config(1)](git-config.md)을 참고하세요.)

`<refspec>`

:   페치할 참조와 업데이트할 로컬 참조를 지정합니다. 명령줄에 `<refspec>`이 없으면 페치할 참조를 대신 `remote.<repository>.fetch` 변수에서 읽습니다(아래 [구성된 원격 추적 브랜치](#CRTB) 참고).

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

`--stdin`

:   인수로 제공된 refspec에 더해 표준 입력에서 refspec을 한 줄에 하나씩 읽습니다. "tag `<name>`" 형식은 지원되지 않습니다.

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

## 업스트림 브랜치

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

## 구성된 원격 추적 브랜치 {#CRTB}

같은 원격 저장소에서 정기적으로 반복해서 페치하며 상호작용하는 경우가 많습니다. 이러한 원격 저장소의 진행 상황을 추적할 수 있도록 `git fetch`에서는 `remote.<repository>.fetch` 구성 변수를 구성할 수 있습니다.

일반적으로 이러한 변수는 다음과 같은 모습입니다.

```text
[remote "origin"]
        fetch = +refs/heads/*:refs/remotes/origin/*
```

이 구성은 두 가지 방식으로 사용됩니다.

- `git fetch origin`이나 `git fetch`처럼 명령줄에 페치할 브랜치나 태그를 지정하지 않고 `git fetch`를 실행하면 `remote.<repository>.fetch` 값이 refspec으로 사용됩니다. 즉, 페치할 참조와 업데이트할 로컬 참조를 지정합니다. 위의 예는 `origin`에 존재하는 모든 브랜치(즉, 값의 왼쪽인 `refs/heads/*`와 일치하는 모든 참조)를 페치하고, `refs/remotes/origin/*` 계층에서 해당하는 원격 추적 브랜치를 업데이트합니다.
- `git fetch origin master`처럼 명령줄에 페치할 브랜치나 태그를 명시하여 `git fetch`를 실행하면 명령줄에 주어진 *&lt;refspec&gt;*들이 무엇을 페치할지 결정합니다(예: 예시의 `master`는 `master:`의 축약형이며, 이는 다시 "`master` 브랜치를 페치하되, 그것으로 어떤 원격 추적 브랜치를 업데이트할지는 명령줄에서 명시적으로 말하지 않는다"라는 의미입니다). 이 예시 명령은 `master` 브랜치*만* 페치합니다. `remote.<repository>.fetch` 값은 업데이트할 원격 추적 브랜치가 있는 경우 그것이 무엇인지 결정합니다. 이 방식으로 사용할 때 `remote.<repository>.fetch` 값은 *무엇을* 페치할지 결정하는 데 아무런 영향을 주지 않습니다(즉, 명령줄에 refspec이 나열되면 이 값은 refspec으로 사용되지 않습니다). 매핑 역할을 하여 페치한 참조를 *어디에* 저장할지 결정하는 데만 사용됩니다.

`remote.<repository>.fetch` 값의 후자 용도는 명령줄에 `--refmap=<refspec>` 매개변수를 제공하여 재정의할 수 있습니다.

## 가지치기(PRUNING) {#PRUNING}

Git은 명시적으로 버리지 않는 한 데이터를 유지하는 것을 기본 성향으로 합니다. 이는 원격 저장소에서 이미 삭제된 브랜치에 대한 로컬 참조를 계속 유지하는 데까지 확장됩니다.

이러한 오래된 참조가 쌓이도록 내버려 두면 브랜치 변동이 많은 크고 분주한 저장소에서 성능이 나빠질 수 있고, `git branch -a --contains <commit>` 같은 명령의 출력이 불필요하게 장황해질 수 있으며, 알려진 참조 전체를 대상으로 작업하는 다른 모든 것에도 영향을 줄 수 있습니다.

이러한 원격 추적 참조는 다음 중 하나로 일회성으로 삭제할 수 있습니다.

```text
# While fetching
$ git fetch --prune <name>

# Only prune, don't fetch
$ git remote prune <name>
```

그 명령을 실행하는 것을 기억할 필요 없이 일반적인 워크플로의 일부로 참조를 정리하려면 구성에서 `fetch.prune`을 전역으로 설정하거나 `remote.<name>.prune`을 원격 저장소별로 설정합니다. [git-config(1)](git-config.md)을 참고하세요.

여기서부터 까다롭고 구체적인 부분이 나옵니다. 가지치기 기능은 사실 브랜치를 신경 쓰지 않으며, 그 대신 원격 저장소의 refspec에 따라 로컬 ←→ 원격 참조를 정리합니다(위의 `<refspec>`과 [구성된 원격 추적 브랜치](#CRTB) 참고).

따라서 원격 저장소의 refspec에 예를 들어 `refs/tags/*:refs/tags/*`가 포함되어 있거나, 예를 들어 `git fetch --prune <name>` "refs/tags/\*:refs/tags/\*"를 직접 실행하면, 삭제되는 것은 오래된 원격 추적 브랜치가 아니라 원격 저장소에 존재하지 않는 모든 로컬 태그입니다.

이는 예상과 다를 수 있습니다. 즉, 원격 저장소 `<name>`을 정리하면서 그곳에서 태그도 명시적으로 페치하려 했는데, 페치할 때 로컬 태그가 모두 삭제되는 것입니다. 그 태그 대부분은 애초에 `<name>` 원격 저장소에서 온 것이 아닐 수도 있습니다.

따라서 `refs/tags/*:refs/tags/*` 같은 refspec이나, 여러 원격 저장소의 참조를 같은 로컬 네임스페이스에 매핑할 수 있는 다른 refspec과 함께 이 기능을 사용할 때는 주의해야 합니다.

원격 저장소의 브랜치와 태그를 모두 최신 상태로 유지하는 것은 흔한 사용 사례이므로, `--prune`과 함께 `--prune-tags` 옵션을 제공하여 원격 저장소에 존재하지 않는 로컬 태그를 정리하고 서로 다른 태그를 강제로 업데이트할 수 있습니다. 태그 정리는 구성에서 `fetch.pruneTags`나 `remote.<name>.pruneTags`로도 활성화할 수 있습니다. [git-config(1)](git-config.md)을 참고하세요.

`--prune-tags` 옵션은 원격 저장소의 refspec에 `refs/tags/*:refs/tags/*`를 선언하는 것과 동등합니다. 이 때문에 언뜻 이상해 보이는 상호작용이 생길 수 있습니다.

```text
# These both fetch tags
$ git fetch --no-tags origin 'refs/tags/*:refs/tags/*'
$ git fetch --no-tags --prune-tags origin
```

`--prune`이나 그 구성 버전 없이 제공되어도 오류가 발생하지 않는 이유는 구성 버전의 유연성을 위해서이며, 명령줄 플래그가 하는 일과 구성 버전이 하는 일 사이의 1=1 대응을 유지하기 위해서입니다.

예를 들어 `~/.gitconfig`에 `fetch.pruneTags=true`를 구성하여 `git fetch --prune`을 실행할 때마다 태그가 정리되게 하면서도, `--prune` 없이 `git fetch`를 호출할 때마다 오류가 되지는 않게 하는 것은 합리적입니다.

`--prune-tags`로 태그를 정리하는 것은 이름 있는 원격 저장소 대신 URL을 페치할 때도 동작합니다. 다음은 모두 origin에서 찾을 수 없는 태그를 정리합니다.

```text
$ git fetch origin --prune --prune-tags
$ git fetch origin --prune 'refs/tags/*:refs/tags/*'
$ git fetch <url-of-origin> --prune --prune-tags
$ git fetch <url-of-origin> --prune 'refs/tags/*:refs/tags/*'
```

## 출력

"git fetch"의 출력은 사용하는 전송 방식에 따라 달라집니다. 이 절에서는 Git 프로토콜(로컬 또는 ssh 경유)과 Smart HTTP 프로토콜로 페치할 때의 출력을 설명합니다.

페치 상태는 표 형식으로 출력되며, 각 줄은 참조 하나의 상태를 나타냅니다. 각 줄의 형식은 다음과 같습니다.

```text
 <flag> <summary> <from> -> <to> [<reason>]
```

`--porcelain`을 사용하면 출력 형식은 기계가 구문 분석할 수 있도록 의도된 것입니다. 따라서 사람이 읽을 수 있는 출력 형식과 달리 표준 오류가 아닌 표준 출력에 출력합니다. 각 줄의 형식은 다음과 같습니다.

```text
<flag> <old-object-id> <new-object-id> <local-reference>
```

최신 상태인 참조의 상태는 `--verbose` 옵션을 사용할 때만 표시됩니다.

구성 변수 fetch.output으로 지정하는 간결한 출력 모드에서는 `<from>`이나 `<to>` 전체가 다른 쪽 문자열에서 발견되면 다른 쪽 문자열에서 `*`로 대체됩니다. 예를 들어 `master -`&gt; `origin/master`는 `master -`&gt; `origin/*`가 됩니다.

flag

:   참조의 상태를 나타내는 한 글자입니다.

    (공백)

    :   성공적으로 페치된 fast-forward

    `+`

    :   성공한 강제 업데이트

    `-`

    :   성공적으로 정리된 참조

    `t`

    :   성공한 태그 업데이트

    `*`

    :   성공적으로 페치된 새 참조

    !

    :   거부되었거나 업데이트에 실패한 참조

    `=`

    :   최신 상태여서 페치할 필요가 없었던 참조

summary

:   성공적으로 페치된 참조의 경우, 요약은 `git log`의 인수로 사용하기에 적합한 형식으로 참조의 이전 값과 새 값을 보여 줍니다(대부분의 경우 `<old>..<new>`이고, 강제된 non-fast-forward 업데이트의 경우 `<old>...<new>`입니다).

from

:   페치해 오는 원격 참조의 이름에서 `refs/<type>/` 접두사를 뺀 것입니다. 삭제의 경우 원격 참조의 이름은 "(none)"입니다.

to

:   업데이트되는 로컬 참조의 이름에서 `refs/<type>/` 접두사를 뺀 것입니다.

reason

:   사람이 읽을 수 있는 설명입니다. 성공적으로 페치된 참조의 경우 설명이 필요하지 않습니다. 실패한 참조의 경우 실패 이유를 설명합니다.

## 예제

- 원격 추적 브랜치를 업데이트합니다.

    ```text
    $ git fetch origin
    ```

    위 명령은 기본값이 아닌 refspec을 지정하기 위해 `remote.<repository>.fetch` 옵션을 사용하지 않는 한, 원격 `refs/heads/` 네임스페이스의 모든 브랜치를 복사하여 로컬 `refs/remotes/origin/` 네임스페이스에 저장합니다.

- refspec을 명시적으로 사용합니다.

    ```text
    $ git fetch origin +seen:seen maint:tmp
    ```

    이 명령은 원격 저장소의 `seen` 브랜치와 `maint` 브랜치에서 각각 페치하여 로컬 저장소의 `seen` 브랜치와 `tmp` 브랜치를 업데이트합니다(필요하면 생성합니다).

    `seen` 브랜치는 앞에 더하기 기호가 붙어 있으므로 fast-forward가 아니더라도 업데이트되지만, `tmp`는 그렇지 않습니다.

- 로컬 저장소에 원격 저장소를 구성하지 않고 원격 저장소의 브랜치를 살펴봅니다.

    ```text
    $ git fetch git://git.kernel.org/pub/scm/git/git.git maint
    $ git log FETCH_HEAD
    ```

    첫 번째 명령은 `git://git.kernel.org/pub/scm/git/git.git` 저장소에서 `maint` 브랜치를 페치하고, 두 번째 명령은 `FETCH_HEAD`를 사용하여 [git-log(1)](git-log.md)로 그 브랜치를 살펴봅니다. 페치한 객체는 결국 git에 내장된 정리 작업에 의해 제거됩니다([git-gc(1)](git-gc.md) 참고).

## 보안

페치 프로토콜과 푸시 프로토콜은 한쪽이 공유할 의도가 없었던 데이터를 다른 쪽 저장소에서 훔치는 것을 막도록 설계되지 않았습니다. 악의적인 상대로부터 보호해야 할 비공개 데이터가 있다면 최선의 방법은 그것을 다른 저장소에 저장하는 것입니다. 이는 클라이언트와 서버 모두에 적용됩니다. 특히 서버의 네임스페이스는 읽기 접근 제어에 효과적이지 않습니다. 저장소 전체에 대한 읽기 권한을 맡길 만큼 신뢰하는 클라이언트에게만 네임스페이스에 대한 읽기 권한을 부여해야 합니다.

알려진 공격 경로는 다음과 같습니다.

1. 피해자는 명시적으로 공유할 의도는 없지만 상대방도 가지고 있다면 전송을 최적화하는 데 사용할 수 있는, 자신이 가진 객체의 ID를 알리는 "have" 줄을 보냅니다. 공격자는 훔칠 객체 ID X를 선택하고 X에 대한 참조를 보내지만, 피해자가 이미 가지고 있으므로 X의 내용을 보낼 필요는 없습니다. 이제 피해자는 공격자가 X를 가지고 있다고 믿고, 나중에 X의 내용을 공격자에게 다시 보냅니다. (이 공격은 클라이언트가 서버를 상대로 수행하는 것이 가장 간단한데, 클라이언트가 접근할 수 있는 네임스페이스에 X에 대한 참조를 만든 다음 그것을 페치하면 됩니다. 서버가 클라이언트를 상대로 수행하는 가장 가능성 높은 방법은 X를 공개 브랜치에 "병합"하고, 사용자가 이 브랜치에서 추가 작업을 한 뒤 병합을 알아차리지 못하고 서버로 다시 푸시하기를 기대하는 것입니다.)
2. \#1과 마찬가지로 공격자는 훔칠 객체 ID X를 선택합니다. 피해자가 공격자가 이미 가지고 있는 객체 Y를 보내는데, 공격자는 Y가 아니라 X를 가지고 있다고 거짓으로 주장하므로 피해자는 Y를 X에 대한 델타로 보냅니다. 이 델타는 X에서 Y와 비슷한 영역을 공격자에게 드러냅니다.

## 구성

이 섹션에서 이 줄 아래의 모든 내용은 [git-config(1)](git-config.md) 문서에서 선별하여 포함한 것입니다. 내용은 그 문서에 있는 것과 같습니다.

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

:   참이면 페치는 명령줄에서 `--prune` 옵션이 주어진 것처럼 자동으로 동작합니다. `remote.<name>.prune`과 [git-fetch(1)](#)의 정리(PRUNING) 절도 참고하세요.

`fetch.pruneTags`

:   참이면 페치는 정리할 때 `refs/tags/*:refs/tags/*` refspec이 아직 설정되어 있지 않더라도 제공된 것처럼 자동으로 동작합니다. 이를 통해 이 옵션과 `fetch.prune`을 모두 설정하여 업스트림 참조와 1=1 매핑을 유지할 수 있습니다. `remote.<name>.pruneTags`와 [git-fetch(1)](#)의 정리(PRUNING) 절도 참고하세요.

`fetch.all`

:   참이면 페치는 사용 가능한 모든 원격 저장소를 업데이트하려고 합니다. `--no-all`을 전달하거나 페치할 원격 저장소를 하나 이상 명시적으로 지정하여 이 동작을 재정의할 수 있습니다. 기본값은 `false`입니다.

`fetch.output`

:   참조 업데이트 상태를 출력하는 방식을 제어합니다. 유효한 값은 `full`과 `compact`입니다. 기본값은 `full`입니다. 자세한 내용은 [git-fetch(1)](#)의 출력 절을 참고하세요.

`fetch.negotiationAlgorithm`

:   서버가 보낼 팩 파일의 내용을 협상할 때 로컬 저장소에 있는 커밋의 정보를 보내는 방식을 제어합니다. `consecutive`로 설정하면 연속된 커밋을 순회하며 하나씩 확인하는 알고리즘을 사용합니다. `skipping`으로 설정하면 더 빨리 수렴하기 위해 커밋을 건너뛰는 알고리즘을 사용하지만, 팩 파일이 필요 이상으로 커질 수 있습니다. `noop`으로 설정하면 아무 정보도 보내지 않으므로 팩 파일이 필요 이상으로 커질 것이 거의 확실하지만 협상 단계를 건너뜁니다. `default`로 설정하면 이전에 지정한 설정을 재정의하고 기본 동작을 사용합니다. 기본값은 보통 `consecutive`이지만, `feature.experimental`이 `true`이면 기본값은 `skipping`입니다. 알 수 없는 값이면 `git fetch`는 오류를 내며 종료합니다.

    [git-fetch(1)](#)의 `--negotiate-only`와 `--negotiation-restrict` 옵션도 참고하세요.

`fetch.showForcedUpdates`

:   [git-fetch(1)](#)와 [git-pull(1)](git-pull.md) 명령에서 `--no-show-forced-updates`를 활성화하려면 `false`로 설정하세요. 기본값은 `true`입니다.

`fetch.parallel`

:   한 번에 병렬로 실행할 페치 작업의 최대 개수를 지정합니다(서브모듈, 또는 [git-fetch(1)](#)의 `--multiple` 옵션이 적용 중일 때의 원격 저장소).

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

## 버그

`--recurse-submodules`를 사용하면 예를 들어 `$GIT_DIR/modules/`처럼 로컬에 존재하는 서브모듈의 새 커밋만 페치할 수 있습니다. 업스트림이 새 서브모듈을 추가하면, 예를 들어 `git submodule update`로 그 서브모듈을 클론하기 전까지는 페치할 수 없습니다. 이는 향후 Git 버전에서 수정될 것으로 예상됩니다.

## 함께 보기

[git-pull(1)](git-pull.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
