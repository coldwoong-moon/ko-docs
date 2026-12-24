<!-- 원문: https://git-scm.com/docs/git-merge | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-merge(1)

## 이름

git-merge - 둘 이상의 개발 이력을 하나로 합치기

## 개요

```text
git merge [-n] [--stat] [--compact-summary] [--no-commit] [--squash] [--[no-]edit]
	[--no-verify] [-s <strategy>] [-X <strategy-option>] [-S[<keyid>]]
	[--[no-]allow-unrelated-histories]
	[--[no-]rerere-autoupdate] [-m <msg>] [-F <file>]
	[--into-name <branch>] [<commit>…]
git merge (--continue | --abort | --quit)
```

## 설명

지정한 커밋의 변경 사항(현재 브랜치에서 이력이 갈라진 시점 이후의 변경 사항)을 현재 브랜치에 통합합니다. 이 명령은 `git pull`이 다른 저장소의 변경 사항을 통합하는 데 사용하며, 한 브랜치의 변경 사항을 다른 브랜치로 병합하기 위해 직접 사용할 수도 있습니다.

다음과 같은 이력이 있고 현재 브랜치가 `master`라고 가정합니다.

```text
          A---B---C topic
         /
    D---E---F---G master
```

그러면 `git merge topic`은 `topic` 브랜치가 `master`에서 갈라진 지점(즉, `E`) 이후부터 현재 커밋(`C`)까지 이루어진 변경 사항을 `master` 위에 다시 적용하고, 두 부모 커밋의 이름과 변경 사항을 설명하는 사용자의 로그 메시지와 함께 결과를 새 커밋으로 기록합니다. 작업을 시작하기 전에 `ORIG_HEAD`는 현재 브랜치의 끝(`G`)으로 설정됩니다.

```text
          A---B---C topic
         /         \
    D---E---F---G---H master
```

자동으로 해결할 수 없는 충돌이 있거나 병합을 시작할 때 `--no-commit`을 지정한 경우 병합이 멈춥니다. 이 시점에서 `git merge --abort`나 `git merge --continue`를 실행할 수 있습니다. 병합 충돌을 처리하는 방법은 [gitmergeconflicts(7)](gitmergeconflicts.md)(또는 `git help mergeconflicts`)을 참고하세요.

`git merge --abort`는 병합 과정을 중단하고 병합 전 상태를 복원하려고 시도합니다. 그러나 병합을 시작할 때 커밋하지 않은 변경 사항이 있었다면(특히 병합을 시작한 뒤 그 변경 사항을 추가로 수정했다면) `git merge --abort`가 원래의(병합 전) 변경 사항을 복원하지 못하는 경우가 있습니다. 따라서 다음에 유의하세요.

!!! warning "Warning"

    사소하지 않은 커밋되지 않은 변경 사항이 있는 상태에서 `git merge`를 실행하는 것은 권장하지 않습니다. 실행할 수는 있지만, 충돌이 발생하면 되돌리기 어려운 상태에 놓일 수 있습니다.

## 옵션

`--commit`
`--no-commit`

:   병합을 수행하고 결과를 커밋합니다. 이 옵션은 `--no-commit`을 재정의하는 데 사용할 수 있습니다.

    `--no-commit`을 사용하면 병합을 수행하고 병합 커밋을 만들기 직전에 멈춥니다. 따라서 사용자가 커밋하기 전에 병합 결과를 살펴보고 추가로 조정할 수 있습니다.

    fast-forward 갱신은 병합 커밋을 만들지 않으므로 `--no-commit`으로 그러한 병합을 멈출 방법이 없습니다. 따라서 병합 명령으로 브랜치가 변경되거나 갱신되지 않도록 하려면 `--no-ff`를 `--no-commit`과 함께 사용하세요.

`--edit`
`-e`
`--no-edit`

:   기계적인 병합에 성공한 뒤 커밋하기 전에 편집기를 실행하여 자동 생성된 병합 메시지를 추가로 편집하고, 사용자가 병합을 설명하고 정당화할 수 있게 합니다. 자동 생성된 메시지를 그대로 받아들이려면 `--no-edit` 옵션을 사용할 수 있습니다(일반적으로 권장하지 않습니다). `--edit`(또는 `-e`) 옵션은 명령줄에서 `-m` 옵션으로 초안 메시지를 지정하고 편집기에서 편집하고 싶을 때에도 유용합니다.

    오래된 스크립트는 사용자가 병합 로그 메시지를 편집할 수 없던 과거 동작에 의존할 수 있습니다. 이러한 스크립트에서는 `git merge`를 실행하면 편집기가 열립니다. 갱신된 동작에 맞게 스크립트를 더 쉽게 조정할 수 있도록 스크립트 시작 부분에서 환경 변수 `GIT_MERGE_AUTOEDIT`을 `no`로 설정할 수 있습니다.

`--cleanup=<mode>`

:   커밋하기 전에 병합 메시지를 정리하는 방법을 결정합니다. 자세한 내용은 [git-commit(1)](git-commit.md)을 참고하세요. 또한 `<mode>` 값으로 `scissors`를 지정하면, 병합 충돌이 발생한 경우 커밋 처리 과정에 전달하기 전에 `MERGE_MSG`에 가위 줄을 덧붙입니다.

`--ff`
`--no-ff`
`--ff-only`

:   병합해 들여올 이력이 이미 현재 이력의 자손일 때 병합을 처리하는 방법을 지정합니다. `refs/tags/` 계층의 본래 위치에 저장되지 않은 주석 태그(서명되었을 수도 있음)를 병합하는 경우가 아니라면 `--ff`가 기본값입니다. 그러한 태그를 병합하는 경우에는 `--no-ff`로 간주합니다.

    `--ff`를 사용하면 가능한 경우 병합을 fast-forward로 처리합니다(병합할 브랜치와 일치하도록 브랜치 포인터만 갱신하고 병합 커밋은 만들지 않습니다). 가능하지 않으면(병합해 들여올 이력이 현재 이력의 자손이 아니면) 병합 커밋을 만듭니다.

    `--no-ff`를 사용하면 병합을 fast-forward로 처리할 수 있는 경우에도 항상 병합 커밋을 만듭니다.

    `--ff-only`를 사용하면 가능한 경우 병합을 fast-forward로 처리합니다. 가능하지 않으면 병합을 거부하고 0이 아닌 상태로 종료합니다.

`-S[<key-id>]`
`--gpg-sign[=<key-id>]`
`--no-gpg-sign`

:   결과 병합 커밋에 GPG 서명을 합니다. `<key-id>` 인수는 선택 사항이며 기본값은 커미터 신원입니다. 지정하는 경우 공백 없이 옵션에 붙여 써야 합니다. `--no-gpg-sign`은 `commit.gpgSign` 구성 변수와 앞서 지정한 `--gpg-sign`을 모두 취소할 때 유용합니다.

`--log[=<n>]`
`--no-log`

:   브랜치 이름에 더해, 병합하는 실제 커밋 중 최대 `<n>`개의 한 줄 설명을 로그 메시지에 채웁니다. [git-fmt-merge-msg(1)](git-fmt-merge-msg.md)도 참고하세요.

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

`--verify`
`--no-verify`

:   기본적으로 pre-merge 훅과 commit-msg 훅이 실행됩니다. `--no-verify`를 지정하면 이 훅들을 건너뜁니다. [githooks(5)](githooks.md)도 참고하세요.

`-s <strategy>`
`--strategy=<strategy>`

:   지정한 병합 전략을 사용합니다. 시도할 순서를 지정하기 위해 여러 번 제공할 수 있습니다. `-s` 옵션이 없으면 내장된 전략 목록을 대신 사용합니다(헤드 하나를 병합할 때는 `ort`, 그 외에는 `octopus`).

`-X <option>`
`--strategy-option=<option>`

:   병합 전략별 옵션을 병합 전략에 전달합니다.

`--verify-signatures`
`--no-verify-signatures`

:   병합하는 사이드 브랜치의 끝 커밋이 유효한 키, 즉 유효한 uid가 있는 키로 서명되었는지 확인합니다. 기본 신뢰 모델에서 이는 서명 키가 신뢰할 수 있는 키로 서명되었음을 의미합니다. 사이드 브랜치의 끝 커밋이 유효한 키로 서명되지 않았으면 병합을 중단합니다.

`--summary`
`--no-summary`

:   `--stat`과 `--no-stat`의 동의어입니다. 사용 중단되었으며 향후 제거됩니다.

`-q`
`--quiet`

:   조용히 동작합니다. `--no-progress`도 적용됩니다.

`-v`
`--verbose`

:   자세히 출력합니다.

`--progress`
`--no-progress`

:   진행 상황 표시를 명시적으로 켜거나 끕니다. 둘 다 지정하지 않으면 표준 오류가 터미널에 연결된 경우 진행 상황을 표시합니다. 모든 병합 전략이 진행 상황 보고를 지원하지는 않을 수 있습니다.

`--autostash`
`--no-autostash`

:   작업을 시작하기 전에 임시 스태시 항목을 자동으로 만들어 참조 `MERGE_AUTOSTASH`에 기록하고, 작업이 끝난 뒤 적용합니다. 따라서 변경 사항이 있는 워크트리에서도 작업을 실행할 수 있습니다. 그러나 주의해서 사용하세요. 병합에 성공한 뒤 마지막으로 스태시를 적용할 때 간단하지 않은 충돌이 발생할 수 있습니다.

`--allow-unrelated-histories`

:   기본적으로 `git merge` 명령은 공통 조상을 공유하지 않는 이력의 병합을 거부합니다. 독립적으로 시작된 두 프로젝트의 이력을 병합할 때 이 옵션을 사용하여 이러한 안전장치를 무시할 수 있습니다. 매우 드문 경우이므로 이를 기본으로 활성화하는 구성 변수는 존재하지 않으며 앞으로도 추가되지 않습니다.

`-m <msg>`

:   (병합 커밋을 만드는 경우) 병합 커밋에 사용할 커밋 메시지를 설정합니다.

    `--log`를 지정하면 병합하는 커밋의 shortlog를 지정한 메시지에 덧붙입니다.

    `git fmt-merge-msg` 명령을 사용하면 자동화된 `git merge` 호출에 적절한 기본 메시지를 제공할 수 있습니다. 자동화된 메시지에는 브랜치 설명이 포함될 수 있습니다.

`--into-name <branch>`

:   병합이 이루어지는 실제 브랜치의 이름 대신 `<branch>` 브랜치로 병합하는 것처럼 기본 병합 메시지를 준비합니다.

`-F <file>`
`--file=<file>`

:   (병합 커밋을 만드는 경우) 병합 커밋에 사용할 커밋 메시지를 읽습니다.

    `--log`를 지정하면 병합하는 커밋의 shortlog를 지정한 메시지에 덧붙입니다.

`--rerere-autoupdate`
`--no-rerere-autoupdate`

:   rerere 메커니즘이 현재 충돌에 기록된 해결 방법을 재사용하여 작업 트리의 파일을 업데이트한 후, 해결 결과로 인덱스도 업데이트하도록 허용합니다. `--no-rerere-autoupdate`는 별도의 [git-add(1)](git-add.md)로 결과를 인덱스에 커밋하기 전에 [git-rerere(1)](git-rerere.md)가 한 일을 다시 확인하고 잠재적인 잘못된 병합을 찾아내는 좋은 방법입니다.

`--overwrite-ignore`
`--no-overwrite-ignore`

:   무시된 파일을 병합 결과로 조용히 덮어씁니다. 이것이 기본 동작입니다. 중단하려면 `--no-overwrite-ignore`를 사용합니다.

`--abort`

:   현재의 충돌 해결 과정을 중단하고 병합 전 상태를 복원하려고 시도합니다. autostash 항목이 있으면 워크트리에 적용합니다.

    병합을 시작할 때 워크트리에 커밋하지 않은 변경 사항이 있었다면 `git merge --abort`가 이러한 변경 사항을 복원하지 못하는 경우가 있습니다. 따라서 `git merge`를 실행하기 전에 항상 변경 사항을 커밋하거나 스태시하는 것을 권장합니다.

    `MERGE_HEAD`가 있으면 `git merge --abort`는 `git reset --merge`와 같습니다. 단, `MERGE_AUTOSTASH`도 있으면 `git merge --abort`는 스태시 항목을 워크트리에 적용하는 반면 `git reset --merge`는 스태시된 변경 사항을 스태시 목록에 저장합니다.

`--quit`

:   현재 진행 중인 병합을 잊습니다. 인덱스와 작업 트리는 그대로 둡니다. `MERGE_AUTOSTASH`가 있으면 스태시 항목을 스태시 목록에 저장합니다.

`--continue`

:   `git merge`가 충돌 때문에 멈춘 뒤 `git merge --continue`를 실행하여 병합을 마무리할 수 있습니다(아래의 "충돌 해결 방법" 절 참고).

`<commit>...`

:   우리 브랜치로 병합할 커밋으로, 보통 다른 브랜치의 헤드입니다. 커밋을 둘 이상 지정하면 부모가 셋 이상인 병합(애칭으로 Octopus 병합이라고 부름)이 만들어집니다.

    명령줄에서 커밋을 지정하지 않으면 현재 브랜치가 업스트림으로 사용하도록 구성된 원격 추적 브랜치를 병합합니다. 이 매뉴얼 페이지의 구성 절도 참고하세요.

    (다른 커밋 없이) `FETCH_HEAD`를 지정하면, 이전 `git fetch` 호출이 병합용으로 `.git/FETCH_HEAD` 파일에 기록한 브랜치를 현재 브랜치에 병합합니다.

## 병합 전 확인

외부 변경 사항을 적용하기 전에 자신의 작업을 잘 정리하여 로컬에 커밋해 두어야 충돌이 발생해도 작업이 손상되지 않습니다. [git-stash(1)](git-stash.md)도 참고하세요. `git pull`과 `git merge`는 커밋하지 않은 로컬 변경 사항이 `git pull`/`git merge`가 갱신해야 할 수 있는 파일과 겹치면 아무 작업도 하지 않고 멈춥니다.

관련 없는 변경 사항이 병합 커밋에 기록되지 않도록, `git pull`과 `git merge`는 `HEAD` 커밋과 비교하여 인덱스에 등록된 변경 사항이 있는 경우에도 중단합니다. (사용 중인 병합 전략에 따라 이 규칙에 특별하고 제한적인 예외가 있을 수 있지만, 일반적으로 인덱스는 `HEAD`와 일치해야 합니다.)

지정한 모든 커밋이 이미 `HEAD`의 조상이면 `git merge`는 "Already up to date." 메시지와 함께 일찍 종료합니다.

## FAST-FORWARD 병합

현재 브랜치 헤드가 지정한 커밋의 조상인 경우가 많습니다. 특히 `git pull`에서 호출될 때 가장 흔한 경우로, 업스트림 저장소를 추적하고 있고 로컬 변경 사항을 커밋하지 않은 상태에서 더 새로운 업스트림 리비전으로 갱신하려는 상황입니다. 이 경우 결합된 이력을 저장하기 위한 새 커밋이 필요하지 않습니다. 대신 추가 병합 커밋을 만들지 않고 `HEAD`가 (인덱스와 함께) 지정한 커밋을 가리키도록 갱신됩니다.

이 동작은 `--no-ff` 옵션으로 억제할 수 있습니다.

## 실제 병합

fast-forward 병합(위 참고)을 제외하면, 병합할 브랜치들은 이들을 모두 부모로 갖는 병합 커밋으로 묶여야 합니다.

병합할 모든 브랜치의 변경 사항을 조정한 병합 버전이 커밋되고, `HEAD`, 인덱스, 작업 트리가 그 버전으로 갱신됩니다. 겹치지 않는 한 작업 트리에 수정 사항이 있어도 되며, 갱신할 때 수정 사항은 보존됩니다.

변경 사항을 어떻게 조정해야 할지 분명하지 않으면 다음과 같은 일이 일어납니다.

1. `HEAD` 포인터는 그대로 유지됩니다.
2. `MERGE_HEAD` 참조가 다른 브랜치의 헤드를 가리키도록 설정됩니다.
3. 깔끔하게 병합된 경로는 인덱스 파일과 작업 트리 모두에서 갱신됩니다.
4. 충돌하는 경로에 대해서는 인덱스 파일이 최대 세 가지 버전을 기록합니다. 스테이지 1은 공통 조상의 버전, 스테이지 2는 `HEAD`의 버전, 스테이지 3은 `MERGE_HEAD`의 버전을 저장합니다(`git ls-files -u`로 스테이지를 살펴볼 수 있습니다). 작업 트리 파일에는 병합 작업의 결과, 즉 익숙한 충돌 표시 &lt;&lt;&lt; `===` &gt;&gt;&gt;가 있는 3-way 병합 결과가 들어 있습니다.
5. `AUTO_MERGE`라는 참조가 기록되며, 작업 트리의 현재 내용(텍스트 충돌에 대한 충돌 표시 포함)에 해당하는 트리를 가리킵니다. 이 참조는 `ort` 병합 전략(기본값)을 사용할 때만 기록됩니다.
6. 그 밖의 변경은 이루어지지 않습니다. 특히 병합을 시작하기 전에 있던 로컬 수정 사항은 그대로 유지되며, 해당 인덱스 항목도 원래대로, 즉 `HEAD`와 일치하는 상태로 유지됩니다.

병합을 시도했다가 복잡한 충돌이 발생하여 다시 시작하고 싶다면 `git merge --abort`로 복구할 수 있습니다.

## 태그 병합

주석 태그(서명되었을 수도 있음)를 병합할 때 Git은 fast-forward 병합이 가능하더라도 항상 병합 커밋을 만들며, 태그 메시지로 커밋 메시지 템플릿을 준비합니다. 또한 태그가 서명되어 있으면 서명 확인 결과가 메시지 템플릿에 주석으로 보고됩니다. [git-tag(1)](git-tag.md)도 참고하세요.

업스트림 릴리스 지점과 동기화하는 경우처럼, 우연히 태그가 붙은 커밋까지의 작업을 통합하기만 하려는 경우에는 불필요한 병합 커밋을 만들고 싶지 않을 수 있습니다.

이러한 경우 `git merge`에 전달하기 전에 직접 태그를 "풀거나", 자신의 작업이 없을 때 `--ff-only`를 전달할 수 있습니다. 예를 들면 다음과 같습니다.

```text
git fetch origin
git merge v1.2.3^0
git merge --ff-only v1.2.3
```

## 예제

- 현재 브랜치 위에 `fixes`와 `enhancements` 브랜치를 병합하여 octopus 병합을 만듭니다.

    ```text
    $ git merge fixes enhancements
    ```

- `ours` 병합 전략을 사용하여 `obsolete` 브랜치를 현재 브랜치에 병합합니다.

    ```text
    $ git merge -s ours obsolete
    ```

- `maint` 브랜치를 현재 브랜치에 병합하되 새 커밋을 자동으로 만들지 않습니다.

    ```text
    $ git merge --no-commit maint
    ```

    이 방법은 병합에 추가 변경 사항을 포함하거나 병합 커밋 메시지를 직접 작성하고 싶을 때 사용할 수 있습니다.

    이 옵션을 남용하여 병합 커밋에 상당한 변경 사항을 몰래 넣는 일은 삼가야 합니다. 릴리스/버전 이름을 올리는 것 같은 작은 수정은 괜찮습니다.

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

## 구성

`branch.<name>.mergeOptions`

:   `<name>` 브랜치로 병합할 때의 기본 옵션을 설정합니다. 구문과 지원되는 옵션은 `git merge`와 같지만, 공백 문자가 포함된 옵션 값은 현재 지원하지 않습니다.

이 절에서 이 줄 위의 모든 내용은 [git-config(1)](git-config.md) 문서에서 가져온 것이 아닙니다. 다음 내용은 그 문서에 있는 것과 같습니다.

`merge.conflictStyle`

:   병합할 때 충돌이 있는 헝크를 작업 트리 파일에 쓰는 스타일을 지정합니다. 기본값은 "merge"이며, &lt;&lt;&lt;&lt;&lt;&lt;&lt; 충돌 마커, 한쪽의 변경 사항, `=======` 마커, 다른 쪽의 변경 사항, 그리고 &gt;&gt;&gt;&gt;&gt;&gt;&gt; 마커를 표시합니다. 대체 스타일인 "diff3"는 `=======` 마커 앞에 ||||||| 마커와 원래 텍스트를 추가합니다. "merge" 스타일은 diff3보다 충돌 영역이 작아지는 경향이 있습니다. 원래 텍스트가 제외되기 때문이기도 하고, 양쪽에서 일부 줄이 일치하면 그 줄들을 충돌 영역에서 그냥 빼내기 때문이기도 합니다. 또 다른 대체 스타일인 "zdiff3"는 diff3와 비슷하지만, 양쪽에서 일치하는 줄이 충돌 영역의 시작이나 끝 근처에 있으면 그 줄들을 충돌 영역에서 제거합니다.

`merge.defaultToUpstream`

:   커밋 인수 없이 merge를 호출하면, 현재 브랜치에 구성된 업스트림 브랜치를 원격 추적 브랜치에 저장된 마지막 관측값을 사용하여 병합합니다. `branch.<current-branch>.remote`로 지정된 원격 저장소의 브랜치 이름을 나타내는 `branch.`&lt;current `branch`&gt;`.merge`의 값을 참조한 다음, `remote.<remote>.fetch`를 통해 해당하는 원격 추적 브랜치로 매핑하고, 이 추적 브랜치들의 끝을 병합합니다. 기본값은 true입니다.

`merge.ff`

:   기본적으로 Git은 현재 커밋의 자손인 커밋을 병합할 때 추가 병합 커밋을 만들지 않습니다. 대신 현재 브랜치의 끝이 fast-forward됩니다. `false`로 설정하면 이 변수는 그런 경우에도 추가 병합 커밋을 만들도록 Git에 지시합니다(명령줄에서 `--no-ff` 옵션을 주는 것과 동등). `only`로 설정하면 그러한 fast-forward 병합만 허용됩니다(명령줄에서 `--ff-only` 옵션을 주는 것과 동등).

`merge.verifySignatures`

:   true이면 명령줄 옵션 `--verify-signatures`와 동등합니다. 자세한 내용은 [git-merge(1)](#)를 참고하세요.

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

:   `true`로 설정하면 작업이 시작되기 전에 임시 스태시 항목을 자동으로 만들고 작업이 끝난 후 적용합니다. 즉, 변경 사항이 있는(dirty) 워크트리에서 병합을 실행할 수 있습니다. 하지만 주의해서 사용하세요. 성공적인 병합 후 마지막 스태시 적용에서 간단치 않은 충돌이 발생할 수 있습니다. 이 옵션은 [git-merge(1)](#)의 `--no-autostash`와 `--autostash` 옵션으로 재정의할 수 있습니다. 기본값은 `false`입니다.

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

## 함께 보기

[git-fmt-merge-msg(1)](git-fmt-merge-msg.md), [git-pull(1)](git-pull.md), [gitattributes(5)](gitattributes.md), [git-reset(1)](git-reset.md), [git-diff(1)](git-diff.md), [git-ls-files(1)](git-ls-files.md), [git-add(1)](git-add.md), [git-rm(1)](git-rm.md), [git-mergetool(1)](git-mergetool.md) [gitmergeconflicts(7)](gitmergeconflicts.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
