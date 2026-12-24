<!-- 원문: https://git-scm.com/docs/git-branch | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-branch(1)

## 이름

git-branch - 브랜치 나열, 생성 또는 삭제하기

## 개요

```text
git branch [--color[=<when>] | --no-color] [--show-current]
	   [-v [--abbrev=<n> | --no-abbrev]]
	   [--column[=<options>] | --no-column] [--sort=<key>]
	   [--merged [<commit>]] [--no-merged [<commit>]]
	   [--contains [<commit>]] [--no-contains [<commit>]]
	   [(--forked <branch>)…]
	   [--points-at <object>] [--format=<format>]
	   [(-r|--remotes) | (-a|--all)]
	   [--list] [<pattern>…]
git branch [--track[=(direct|inherit)] | --no-track] [-f]
	   [--recurse-submodules] <branch-name> [<start-point>]
git branch (--set-upstream-to=<upstream>|-u <upstream>) [<branch-name>]
git branch --unset-upstream [<branch-name>]
git branch (-m|-M) [<old-branch>] <new-branch>
git branch (-c|-C) [<old-branch>] <new-branch>
git branch (-d|-D) [-r] <branch-name>…
git branch --edit-description [<branch-name>]
git branch [--dry-run] (--delete-merged <pattern>)… [<branch-pattern>…]
```

## 설명

`--list`가 지정되거나 옵션이 아닌 인수가 없으면 기존 브랜치를 나열합니다. 현재 브랜치는 녹색으로 강조되고 별표로 표시됩니다. 연결된 워크트리에 체크아웃된 브랜치는 청록색으로 강조되고 더하기 기호로 표시됩니다. `-r` 옵션은 원격 추적 브랜치를 나열하고, `-a` 옵션은 로컬 브랜치와 원격 브랜치를 모두 표시합니다.

`<pattern>`이 지정되면 셸 와일드카드로 사용하여 일치하는 브랜치로 출력을 제한합니다. 패턴이 여러 개 지정되면 그중 하나라도 일치하는 브랜치를 표시합니다.

`<pattern>`을 지정할 때는 `--list`를 사용해야 한다는 점에 유의하세요. 그렇지 않으면 명령이 브랜치 생성으로 해석될 수 있습니다.

`--contains`를 사용하면 지정한 커밋을 포함하는 브랜치(즉, 브랜치 끝 커밋이 지정한 커밋의 후손인 브랜치)만 표시하며, `--no-contains`는 이를 반대로 합니다. `--merged`를 사용하면 지정한 커밋에 병합된 브랜치(즉, 브랜치 끝 커밋이 지정한 커밋에서 도달 가능한 브랜치)만 나열합니다. `--no-merged`를 사용하면 지정한 커밋에 병합되지 않은 브랜치만 나열합니다. `<commit>` 인수가 없으면 기본값은 `HEAD`(즉, 현재 브랜치의 끝)입니다. `--forked`를 사용하면 구성된 업스트림이 주어진 브랜치 또는 패턴과 일치하는 브랜치만 나열합니다.

명령의 두 번째 형식은 현재 `HEAD`를, 또는 `<start-point>`가 지정된 경우 그것을 가리키는 `<branch-name>`이라는 새 브랜치 헤드를 만듭니다. 특별한 경우로, `<rev-A>`와 `<rev-B>`의 병합 기준이 정확히 하나이면 그 병합 기준을 나타내는 단축 표기로 `<start-point>`에 `<rev-A>...<rev-B>`를 사용할 수 있습니다. `<rev-A>`와 `<rev-B>` 중 최대 하나를 생략할 수 있으며, 이 경우 생략한 쪽의 기본값은 `HEAD`입니다.

이 명령은 새 브랜치를 만들지만 작업 트리를 그 브랜치로 전환하지는 않는다는 점에 유의하세요. 새 브랜치로 전환하려면 `git switch <new-branch>`를 사용합니다.

로컬 브랜치가 원격 추적 브랜치에서 시작되면, Git은 `git pull`이 원격 추적 브랜치에서 적절히 병합하도록 브랜치(구체적으로는 `branch.<name>.remote`와 `branch.<name>.merge` 구성 항목)를 설정합니다. 이 동작은 전역 `branch.autoSetupMerge` 구성 플래그로 변경할 수 있습니다. 그 설정은 `--track` 및 `--no-track` 옵션을 사용하여 재정의할 수 있고, 나중에 `git branch --set-upstream-to`를 사용하여 변경할 수 있습니다.

`-m` 또는 `-M` 옵션을 사용하면 `<old-branch>`의 이름이 `<new-branch>`로 변경됩니다. `<old-branch>`에 해당하는 reflog가 있었다면 `<new-branch>`에 맞게 이름이 변경되고, 브랜치 이름 변경을 기억하기 위한 reflog 항목이 생성됩니다. `<new-branch>`가 이미 존재하면 이름 변경을 강제하기 위해 `-M`을 사용해야 합니다.

`-c`와 `-C` 옵션은 `-m`, `-M`과 의미가 정확히 같지만, 브랜치의 이름을 변경하는 대신 구성 및 reflog와 함께 새 이름으로 복사합니다.

`-d` 또는 `-D` 옵션을 사용하면 `<branch-name>`이 삭제됩니다. 삭제할 브랜치를 둘 이상 지정할 수 있습니다. 브랜치에 현재 reflog가 있으면 reflog도 함께 삭제됩니다.

원격 추적 브랜치를 삭제하려면 `-r`을 `-d`와 함께 사용합니다. 원격 추적 브랜치를 삭제하는 것은 원격 저장소에 더 이상 존재하지 않거나 `git fetch`가 다시 가져오지 않도록 구성된 경우에만 의미가 있다는 점에 유의하세요. 쓸모없어진 원격 추적 브랜치를 모두 정리하는 방법은 [git-remote(1)](git-remote.md)의 `prune` 하위 명령도 참고하세요.

## 옵션

`-d`
`--delete`

:   브랜치를 삭제합니다. 브랜치는 업스트림 브랜치에 완전히 병합되어 있어야 하며, `--track` 또는 `--set-upstream-to`로 업스트림을 설정하지 않은 경우에는 `HEAD`에 완전히 병합되어 있어야 합니다.

`-D`

:   `--delete --force`의 단축 표기입니다.

`--create-reflog`

:   브랜치의 reflog를 만듭니다. 이렇게 하면 브랜치 참조에 가해진 모든 변경의 기록이 활성화되어 `<branch-name>@{yesterday}` 같은 날짜 기반 sha1 표현식을 사용할 수 있습니다. 베어가 아닌 저장소에서는 보통 `core.logAllRefUpdates` 구성 옵션에 의해 reflog가 기본적으로 활성화된다는 점에 유의하세요. 부정형 `--no-create-reflog`는 앞에 나온 `--create-reflog`만 재정의하며, 현재는 `core.logAllRefUpdates` 설정을 무효화하지 않습니다.

`-f`
`--force`

:   `<branch-name>`이 이미 존재하더라도 `<branch-name>`을 `<start-point>`로 재설정합니다. `-f`가 없으면 `git branch`는 기존 브랜치의 변경을 거부합니다. `-d`(또는 `--delete`)와 함께 사용하면 병합 상태와 관계없이, 또는 유효한 커밋을 가리키는지와도 관계없이 브랜치를 삭제할 수 있습니다. `-m`(또는 `--move`)과 함께 사용하면 새 브랜치 이름이 이미 존재하더라도 브랜치 이름을 변경할 수 있으며, `-c`(또는 `--copy`)에도 똑같이 적용됩니다.

    `git branch -f <branch-name> [<start-point>]`는 `-f`가 있더라도, 같은 저장소에 연결된 다른 워크트리에 체크아웃되어 있는 기존 브랜치 `<branch-name>`의 변경을 거부한다는 점에 유의하세요.

`-m`
`--move`

:   구성 및 reflog와 함께 브랜치를 이동하거나 이름을 변경합니다.

`-M`

:   `--move --force`의 단축 표기입니다.

`-c`
`--copy`

:   구성 및 reflog와 함께 브랜치를 복사합니다.

`-C`

:   `--copy --force`의 단축 표기입니다.

`--color[=<when>]`

:   현재 브랜치, 로컬 브랜치, 원격 추적 브랜치를 강조하기 위해 브랜치에 색상을 지정합니다. 값은 `always`(기본값), `never`, `auto` 중 하나여야 합니다.

`--no-color`

:   구성 파일에서 기본적으로 색상 출력을 사용하도록 지정했더라도 브랜치 색상을 끕니다. `--color=never`와 같습니다.

`-i`
`--ignore-case`

:   브랜치를 정렬하고 필터링할 때 대소문자를 구분하지 않습니다.

`--omit-empty`

:   형식이 빈 문자열로 확장되는 경우, 형식이 적용된 참조 뒤에 줄바꿈을 출력하지 않습니다.

`--column[=<options>]`
`--no-column`

:   브랜치 목록을 여러 열로 표시합니다. 옵션 구문은 구성 변수 `column.branch`를 참고하세요. 옵션 없는 `--column`과 `--no-column`은 각각 `always`, `never`와 같습니다.

    이 옵션은 상세(verbose) 모드가 아닐 때만 적용됩니다.

`--sort=<key>`

:   `<key>`를 기준으로 정렬합니다. 값의 내림차순으로 정렬하려면 앞에 `-`를 붙입니다. `--sort=<key>` 옵션은 여러 번 사용할 수 있으며, 이 경우 마지막 키가 기본 키가 됩니다. 지원되는 키는 [git-for-each-ref(1)](git-for-each-ref.md)과 같습니다. 정렬 순서의 기본값은 `branch.sort` 변수가 있으면 그 변수에 구성된 값이고, 없으면 전체 참조 이름(`refs/..`. 접두사 포함)을 기준으로 정렬하는 것입니다. 이 경우 분리된 `HEAD`(있는 경우)를 먼저, 그다음 로컬 브랜치를, 마지막으로 원격 추적 브랜치를 나열합니다. [git-config(1)](git-config.md)을 참고하세요.

`-r`
`--remotes`

:   원격 추적 브랜치를 나열하거나 (`-d`와 함께 사용하면) 삭제합니다. 선택적 패턴과 일치시키려면 `--list`와 함께 사용합니다.

`-a`
`--all`

:   원격 추적 브랜치와 로컬 브랜치를 모두 나열합니다. 선택적 패턴과 일치시키려면 `--list`와 함께 사용합니다.

`-l`
`--list`

:   브랜치를 나열합니다. 선택적 `<pattern>`...을 지정하면(예: `git branch --list` 'maint-\*') 패턴과 일치하는 브랜치만 나열합니다.

`--show-current`

:   현재 브랜치의 이름을 출력합니다. 분리된 `HEAD` 상태에서는 아무것도 출력하지 않습니다.

`--delete-merged <pattern>`

:   구성된 업스트림이 `<pattern>`과 일치하는 로컬 브랜치를 삭제하되, 브랜치 끝이 그 업스트림에서 도달 가능한 경우에만 삭제합니다. 다시 말해, 브랜치의 작업이 추적하는 업스트림에 이미 반영되었으므로 로컬 사본이 더 이상 필요하지 않은 경우입니다. `<pattern>`은 참조, 원격 저장소(그 `HEAD`가 가리키는 브랜치를 사용) 또는 셸 스타일 글롭일 수 있습니다. 이 옵션은 업스트림 일치 범위를 넓히기 위해 반복할 수 있습니다. 선택적 `<branch-pattern>` 인수는 고려할 로컬 브랜치를 제한합니다(예: `git branch --delete-merged` 'origin/\*' 'topic-\*').

    다음과 같은 경우 브랜치는 삭제되지 않습니다.

    - 구성된 업스트림 참조가 더 이상 존재하지 않는 경우
    - 어떤 워크트리에든 체크아웃되어 있는 경우
    - `branch.<name>.remote`로 구성된 원격 저장소에 푸시하면 그 업스트림이 업데이트되어, 풀 직후에 단지 완전히 병합된 것처럼 보이는 브랜치와 구별할 수 없는 경우. 이는 원격 저장소에 구성된 푸시 및 페치 refspec으로 판단합니다
    - 삭제되지 않는 브랜치의 로컬 업스트림인 경우
    - `branch.<name>.deleteMerged`가 `false`로 설정된 경우

    이러한 로컬 업스트림 브랜치 자신의 업스트림이 같은 작업에서 삭제되면 그 업스트림 구성은 지워집니다.

    작업이 아직 업스트림에 병합되지 않은 브랜치는 별도의 알림 없이 건너뜁니다. 그래도 제거하고 싶다면 `git branch -D`로 삭제하세요.

`--dry-run`

:   `--delete-merged`와 함께 사용하면 삭제될 브랜치를 출력하고 어떤 참조도 건드리지 않은 채 종료합니다. 실제로 삭제하기 전에 'origin/\*' 같은 넓은 패턴을 점검하는 데 유용합니다.

`-v`
`-vv`
`--verbose`

:   목록 모드일 때 각 헤드의 sha1과 커밋 제목 줄을 업스트림 브랜치와의 관계(있는 경우)와 함께 표시합니다. 두 번 지정하면 연결된 워크트리의 경로(있는 경우)와 업스트림 브랜치의 이름도 출력합니다(`git remote show <remote>`도 참고). 현재 워크트리의 `HEAD`는 경로가 출력되지 않는다는 점에 유의하세요(항상 현재 디렉터리이기 때문입니다).

`-q`
`--quiet`

:   브랜치를 생성하거나 삭제할 때 오류가 아닌 메시지를 숨겨 출력을 줄입니다.

`--abbrev=<n>`

:   커밋 객체 이름을 표시하는 상세 목록에서, 객체를 고유하게 가리키는 최소 `<n>`자리 16진수 길이의 가장 짧은 접두사를 표시합니다. 기본값은 7이며 `core.abbrev` 구성 옵션으로 재정의할 수 있습니다.

`--no-abbrev`

:   출력 목록에서 sha1을 축약하지 않고 전체를 표시합니다.

`-t`
`--track[=(direct|inherit)]`

:   새 브랜치를 만들 때 `branch.<name>.remote`와 `branch.<name>.merge` 구성 항목을 설정하여 새 브랜치의 "업스트림" 추적 구성을 설정합니다. 이 구성은 `git status`와 `git branch -v`에서 두 브랜치 사이의 관계를 표시하도록 git에 알립니다. 또한 새 브랜치가 체크아웃되어 있을 때 인수 없는 `git pull`이 업스트림에서 풀하도록 지시합니다.

    정확한 업스트림 브랜치는 선택적 인수에 따라 결정됩니다. `-t`, `--track` 또는 `--track=direct`는 시작 지점 브랜치 자체를 업스트림으로 사용한다는 뜻이고, `--track=inherit`는 시작 지점 브랜치의 업스트림 구성을 복사한다는 뜻입니다.

    `branch.autoSetupMerge` 구성 변수는 `--track`도 `--no-track`도 지정하지 않았을 때 `git switch`, `git checkout`, `git branch`가 어떻게 동작해야 하는지 지정합니다.

    기본 옵션인 `true`는 시작 지점이 원격 추적 브랜치일 때마다 `--track=direct`가 지정된 것처럼 동작합니다. `false`는 `--no-track`이 지정된 것처럼 동작합니다. `always`는 `--track=direct`가 지정된 것처럼 동작합니다. `inherit`는 `--track=inherit`가 지정된 것처럼 동작합니다. `simple`은 `<start-point>`가 원격 추적 브랜치이고 새 브랜치의 이름이 원격 브랜치와 같을 때만 `--track=direct`가 지정된 것처럼 동작합니다.

    `branch.<name>.remote`와 `branch.<name>.merge` 옵션이 어떻게 사용되는지에 대한 추가 설명은 [git-pull(1)](git-pull.md)과 [git-config(1)](git-config.md)을 참고하세요.

`--no-track`

:   `branch.autoSetupMerge` 구성 변수가 설정되어 있더라도 "업스트림" 구성을 설정하지 않습니다.

`--recurse-submodules`

:   이 옵션은 실험적입니다! `submodule.propagateBranches`가 활성화되어 있으면 현재 명령이 서브모듈로 재귀하도록 합니다. [git-config(1)](git-config.md)의 `submodule.propagateBranches`를 참고하세요. 현재는 브랜치 생성만 지원합니다.

    브랜치 생성에 사용하면 상위 프로젝트(superproject)와, 상위 프로젝트의 `<start-point>`에 있는 모든 서브모듈에 새 브랜치 `<branch-name>`이 만들어집니다. 서브모듈에서 브랜치는 상위 프로젝트의 `<start-point>`에 있는 서브모듈 커밋을 가리키지만, 브랜치의 추적 정보는 서브모듈의 브랜치와 원격 저장소를 기반으로 설정됩니다. 예를 들어 `git branch --recurse-submodules topic origin/main`은 상위 프로젝트의 "origin/main"에 있는 서브모듈 커밋을 가리키지만 서브모듈의 "origin/main"을 추적하는 서브모듈 브랜치 "topic"을 만듭니다.

`--set-upstream`

:   이 옵션은 구문이 혼란스러워 더 이상 지원되지 않습니다. 대신 `--track` 또는 `--set-upstream-to`를 사용하세요.

`-u <upstream>`
`--set-upstream-to=<upstream>`

:   `<upstream>`이 `<branch-name>`의 업스트림 브랜치로 간주되도록 `<branch-name>`의 추적 정보를 설정합니다. `<branch-name>`을 지정하지 않으면 기본값은 현재 브랜치입니다.

`--unset-upstream`

:   `<branch-name>`의 업스트림 정보를 제거합니다. 브랜치를 지정하지 않으면 기본값은 현재 브랜치입니다.

`--edit-description`

:   편집기를 열어 브랜치의 용도를 설명하는 텍스트를 편집합니다. 이 텍스트는 다른 여러 명령(예: `format-patch`, `request-pull`, 그리고 활성화된 경우 `merge`)에서 사용됩니다. 여러 줄로 설명할 수 있습니다.

`--contains [<commit>]`

:   `<commit>`(지정하지 않으면 `HEAD`)을 포함하는 브랜치만 나열합니다. `--list`를 암시합니다.

`--no-contains [<commit>]`

:   `<commit>`(지정하지 않으면 `HEAD`)을 포함하지 않는 브랜치만 나열합니다. `--list`를 암시합니다.

`--merged [<commit>]`

:   브랜치 끝이 `<commit>`(지정하지 않으면 `HEAD`)에서 도달 가능한 브랜치만 나열합니다. `--list`를 암시합니다.

`--no-merged [<commit>]`

:   브랜치 끝이 `<commit>`(지정하지 않으면 `HEAD`)에서 도달 가능하지 않은 브랜치만 나열합니다. `--list`를 암시합니다.

`--forked <branch>`

:   구성된 업스트림이 `<branch>`와 일치하는 브랜치만 나열합니다. 인수는 참조(예: `origin/main`, `master`), `origin/HEAD`가 가리키는 브랜치를 뜻하는 `origin` 같은 원격 저장소 이름, 또는 셸 스타일 글롭(예: 'origin/\*')일 수 있습니다. 이 옵션은 필터를 넓히기 위해 반복할 수 있습니다. `--list`를 암시합니다.

`--points-at <object>`

:   `<object>`의 브랜치만 나열합니다.

`--format <format>`

:   표시되는 브랜치 참조와 그것이 가리키는 객체에서 `%`(`fieldname`)을 보간하는 문자열입니다. `<format>`은 [git-for-each-ref(1)](git-for-each-ref.md)의 것과 같습니다.

`<branch-name>`

:   생성하거나 삭제할 브랜치의 이름입니다. 새 브랜치 이름은 [git-check-ref-format(1)](git-check-ref-format.md)에 정의된 모든 검사를 통과해야 합니다. 이 검사 중 일부는 브랜치 이름에 허용되는 문자를 제한할 수 있습니다.

`<start-point>`

:   새 브랜치 헤드가 이 커밋을 가리킵니다. 브랜치 이름, 커밋 ID 또는 태그로 지정할 수 있습니다. 이 옵션을 생략하면 대신 현재 `HEAD`를 사용합니다.

`<old-branch>`

:   기존 브랜치의 이름입니다. 이 옵션을 생략하면 대신 현재 브랜치의 이름을 사용합니다.

`<new-branch>`

:   기존 브랜치의 새 이름입니다. `<branch-name>`과 같은 제한이 적용됩니다.

## 구성

`pager.branch`는 브랜치를 나열할 때, 즉 `--list`를 사용하거나 암시할 때만 적용됩니다. 기본값은 페이저를 사용하는 것입니다. [git-config(1)](git-config.md)을 참고하세요.

이 절에서 이 줄 위의 모든 내용은 [git-config(1)](git-config.md) 문서에서 가져온 것이 아닙니다. 다음 내용은 그 문서에 있는 것과 같습니다.

`branch.autoSetupMerge`

:   [git-pull(1)](git-pull.md)이 시작 지점 브랜치에서 적절히 병합하도록 새 브랜치를 설정하라고 `git branch`, `git switch`, `git checkout`에 지시합니다. 이 옵션을 설정하지 않더라도 `--track`과 `--no-track` 옵션으로 브랜치별로 이 동작을 선택할 수 있습니다. 이 옵션의 기본값은 `true`입니다. 유효한 설정은 다음과 같습니다.

    `false`

    :   자동 설정을 하지 않습니다.

    `true`

    :   시작 지점이 원격 추적 브랜치이면 자동 설정을 합니다.

    `always`

    :   시작 지점이 로컬 브랜치이거나 원격 추적 브랜치이면 자동 설정을 합니다.

    `inherit`

    :   시작 지점에 추적 구성이 있으면 새 브랜치에 복사합니다.

    `simple`

    :   시작 지점이 원격 추적 브랜치이고 새 브랜치의 이름이 원격 브랜치와 같을 때만 자동 설정을 합니다.

`branch.autoSetupRebase`

:   `git branch`, `git switch`, `git checkout`으로 다른 브랜치를 추적하는 새 브랜치를 만들 때, 풀이 병합 대신 리베이스하도록 설정하라고 Git에 지시합니다(`branch.<name>.rebase` 참고). 유효한 설정은 다음과 같습니다.

    `never`

    :   rebase가 자동으로 true로 설정되지 않습니다.

    `local`

    :   다른 로컬 브랜치를 추적하는 브랜치에서 rebase가 true로 설정됩니다.

    `remote`

    :   원격 추적 브랜치를 추적하는 브랜치에서 rebase가 true로 설정됩니다.

    `always`

    :   모든 추적 브랜치에서 rebase가 true로 설정됩니다.

    다른 브랜치를 추적하도록 브랜치를 설정하는 방법은 `branch.autoSetupMerge`를 참고하세요. 이 옵션의 기본값은 `never`입니다.

`branch.sort`

:   이 변수는 [git-branch(1)](#)가 브랜치를 표시할 때의 정렬 순서를 제어합니다. `--sort=<value>` 옵션을 제공하지 않으면 이 변수의 값을 기본값으로 사용합니다. 유효한 값은 [git-for-each-ref(1)](git-for-each-ref.md)의 필드 이름을 참고하세요.

`branch.<name>.remote`

:   브랜치 `<name>`에 있을 때 `git fetch`와 `git push`에 어느 원격 저장소에서 페치하거나 어느 원격 저장소로 푸시할지 알려 줍니다. 푸시할 원격 저장소는 (모든 브랜치에 대해) `remote.pushDefault`로 재정의할 수 있습니다. 현재 브랜치에 대해 푸시할 원격 저장소는 `branch.<name>.pushRemote`로 더 재정의할 수 있습니다. 구성된 원격 저장소가 없거나, 어떤 브랜치에도 있지 않으면서 저장소에 원격 저장소가 둘 이상 정의되어 있으면 페치에는 `origin`이, 푸시에는 `remote.pushDefault`가 기본값입니다. 또한 . (마침표)는 현재 로컬 저장소(점 저장소)를 뜻합니다. 아래 `branch.<name>.merge`의 마지막 설명을 참고하세요.

`branch.<name>.pushRemote`

:   브랜치 `<name>`에 있을 때 푸시에 대해 `branch.<name>.remote`를 재정의합니다. 브랜치 `<name>`에서 푸시할 때 `remote.pushDefault`도 재정의합니다. 한 곳(예: 업스트림)에서 풀하고 다른 곳(예: 자신의 게시용 저장소)으로 푸시한다면, `remote.pushDefault`를 설정하여 모든 브랜치에 대해 푸시할 원격 저장소를 지정하고, 특정 브랜치에 대해서는 이 옵션으로 재정의하면 됩니다. 값은 구성된 원격 저장소의 이름이나 저장소 URL일 수 있습니다.

`branch.<name>.merge`

:   `branch.<name>.remote`와 함께 주어진 브랜치의 업스트림 브랜치를 정의합니다. 어느 브랜치를 병합할지 `git fetch`/`git pull`/`git rebase`에 알려 주며, `git push`에도 영향을 줄 수 있습니다(`push.default` 참고). 브랜치 `<name>`에 있을 때 `FETCH_HEAD`에서 병합 대상으로 표시할 기본 refspec을 `git fetch`에 알려 줍니다. 값은 refspec의 원격 부분처럼 처리되며, `branch.<name>.remote`로 주어진 원격 저장소에서 페치되는 참조와 일치해야 합니다. 병합 정보는 (먼저 `git fetch`를 호출하는) `git pull`이 병합할 기본 브랜치를 찾는 데 사용합니다. 이 옵션이 없으면 `git pull`은 기본적으로 처음 페치된 refspec을 병합합니다. 여러 값을 지정하면 옥토퍼스 병합이 됩니다. `git pull`이 로컬 저장소의 다른 브랜치에서 `<name>`으로 병합하도록 설정하려면, `branch.<name>.merge`가 원하는 브랜치를 가리키게 하고 `branch.<name>.remote`에 상대 경로 설정 . (마침표)를 사용하면 됩니다.

`branch.<name>.mergeOptions`

:   브랜치 `<name>`으로 병합할 때의 기본 옵션을 설정합니다. 구문과 지원되는 옵션은 [git-merge(1)](git-merge.md)와 같지만, 공백 문자가 들어 있는 옵션 값은 현재 지원되지 않습니다.

`branch.<name>.rebase`

:   참이면 `git pull`을 실행할 때 기본 원격 저장소의 기본 브랜치를 병합하는 대신 페치한 브랜치 위에 브랜치 `<name>`을 리베이스합니다. 브랜치에 한정하지 않고 이를 설정하려면 `pull.rebase`를 참고하세요.

    `merges`(또는 그냥 `m`)이면 로컬 병합 커밋이 리베이스에 포함되도록 `git rebase`에 `--rebase-merges` 옵션을 전달합니다(자세한 내용은 [git-rebase(1)](git-rebase.md) 참고).

    값이 `interactive`(또는 그냥 `i`)이면 리베이스를 대화형 모드로 실행합니다.

    **참고**: 이는 위험할 수 있는 작업입니다. 그 영향을 이해하지 못한다면 사용하지 **마세요**(자세한 내용은 [git-rebase(1)](git-rebase.md) 참고).

`branch.<name>.description`

:   브랜치 설명이며 `git branch --edit-description`으로 편집할 수 있습니다. 브랜치 설명은 `format-patch`의 커버 레터나 `request-pull` 요약에 자동으로 추가됩니다.

`branch.<name>.deleteMerged`

:   `false`로 설정하면 브랜치 `<name>`은 `git branch --delete-merged`의 대상에서 제외됩니다. 첫 번째 작업분이 업스트림에 병합된 뒤에도 계속 개발하려는 토픽 브랜치에 유용합니다. 기본값은 참입니다. `git branch -d`를 통한 명시적 삭제는 영향을 받지 않습니다.

## 예제

알려진 태그에서 개발 시작하기

:   <span></span>

    ```text
    $ git clone git://git.kernel.org/pub/scm/.../linux-2.6 my2.6
    $ cd my2.6
    $ git branch my2.6.14 v2.6.14   (1)
    $ git switch my2.6.14
    ```

    1. 이 단계와 다음 단계는 "git switch -c my2.6.14 v2.6.14"를 사용해 한 단계로 합칠 수 있습니다.

필요 없는 브랜치 삭제하기

:   <span></span>

    ```text
    $ git clone git://git.kernel.org/.../git.git my.git
    $ cd my.git
    $ git branch -d -r origin/todo origin/html origin/man   (1)
    $ git branch -D test                                    (2)
    ```

    1. 원격 추적 브랜치 "todo", "html", "man"을 삭제합니다. 다시 만들지 않도록 구성하지 않으면 다음 `git fetch` 또는 `git pull`이 이들을 다시 만듭니다. [git-fetch(1)](git-fetch.md)을 참고하세요.
    2. "master" 브랜치(또는 현재 체크아웃된 브랜치)에 test 브랜치의 모든 커밋이 있지 않더라도 "test" 브랜치를 삭제합니다.

특정 원격 저장소의 브랜치 나열하기

:   <span></span>

    ```text
    $ git branch -r -l '<remote>/<pattern>'                 (1)
    $ git for-each-ref 'refs/remotes/<remote>/<pattern>'    (2)
    ```

    1. `-a`를 사용하면 `<remote>`가 같은 `<remote>` 패턴을 접두사로 붙여 둔 로컬 브랜치와 섞이게 됩니다.
    2. `for-each-ref`는 다양한 옵션을 받습니다. [git-for-each-ref(1)](git-for-each-ref.md)를 참고하세요.

패턴은 보통 따옴표로 감싸야 합니다.

## 참고

만들자마자 전환할 브랜치를 생성하는 경우에는 `git switch` 명령의 `-c` 옵션을 사용하면 같은 일을 명령 하나로 더 쉽게 할 수 있습니다.

`--contains`, `--no-contains`, `--merged`, `--no-merged` 옵션은 서로 관련되어 있지만 용도가 다른 네 가지 옵션입니다.

- `--contains <commit>`은 `<commit>`을 리베이스하거나 수정(amend)할 경우 특별히 주의해야 할 모든 브랜치를 찾는 데 사용합니다. 그러한 브랜치에는 지정한 `<commit>`이 들어 있기 때문입니다.
- `--no-contains <commit>`은 그 반대로, 지정한 `<commit>`이 들어 있지 않은 브랜치를 찾습니다.
- `--merged`는 `HEAD`에 완전히 포함되어 있어 안전하게 삭제할 수 있는 모든 브랜치를 찾는 데 사용합니다.
- `--no-merged`는 `HEAD`에 완전히 포함되어 있지 않아 `HEAD`에 병합할 후보가 되는 브랜치를 찾는 데 사용합니다.

여러 `--contains` 필터와 `--no-contains` 필터를 조합하면, `--contains` 커밋을 하나 이상 포함하고 `--no-contains` 커밋은 하나도 포함하지 않는 참조만 표시됩니다.

여러 `--merged` 필터와 `--no-merged` 필터를 조합하면, `--merged` 커밋 중 하나 이상에서 도달 가능하고 `--no-merged` 커밋 중 어느 것에서도 도달할 수 없는 참조만 표시됩니다.

## 함께 보기

[git-check-ref-format(1)](git-check-ref-format.md), [git-fetch(1)](git-fetch.md), [git-remote(1)](git-remote.md), Git 사용자 매뉴얼의 ["히스토리 이해하기: 브랜치란 무엇인가?"](user-manual.md#what-is-a-branch).

## GIT

[git(1)](git.md) 모음의 일부입니다.
