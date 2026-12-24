<!-- 원문: https://git-scm.com/docs/gitk | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# gitk(1)

## 이름

gitk - Git 저장소 브라우저

## 개요

```text
gitk [<options>] [<revision-range>] [--] [<path>…]
```

## 설명

저장소 또는 선택한 커밋 집합의 변경 사항을 표시합니다. 여기에는 커밋 그래프의 시각화, 각 커밋에 관련된 정보, 각 리비전의 트리에 있는 파일 표시가 포함됩니다.

## 옵션

표시할 리비전을 제어하기 위해 gitk는 *git rev-list* 명령에 적용할 수 있는 대부분의 옵션을 지원합니다. 또한 각 커밋이 도입하는 변경 사항을 어떻게 표시할지 제어하기 위해 *git diff-\** 명령에 적용할 수 있는 몇 가지 옵션도 지원합니다. 마지막으로 몇 가지 gitk 고유 옵션을 지원합니다.

명령줄 파서의 한계 때문에 gitk는 일반적으로 인수가 있는 옵션을 *붙여 쓴(stuck)* 형식으로만 이해합니다([gitcli(7)](gitcli.md) 참고).

### rev-list 옵션과 인수

이 매뉴얼 페이지는 가장 자주 사용하는 옵션만 설명합니다. 전체 목록은 [git-rev-list(1)](git-rev-list.md)을 참고하세요.

`--all`

:   모든 참조(브랜치, 태그 등)를 표시합니다.

`--branches[=<pattern>]`
`--tags[=<pattern>]`
`--remotes[=<pattern>]`

:   모든 브랜치(또는 각각 태그, 원격 브랜치)가 명령줄에 `<commit>`으로 나열된 것처럼 동작합니다. `<pattern>`이 지정되면 주어진 셸 glob과 일치하는 참조로 제한합니다. 패턴에 *?*, *\** 또는 *[*가 없으면 끝에 */\**가 있는 것으로 간주합니다.

`--since=<date>`

:   특정 날짜보다 최근의 커밋을 표시합니다.

`--until=<date>`

:   특정 날짜보다 오래된 커밋을 표시합니다.

`--date-order`

:   가능한 경우 커밋을 날짜순으로 정렬합니다.

`--merge`

:   병합 시도가 충돌로 중단된 후, 두 브랜치(즉, HEAD와 MERGE_HEAD) 사이의 기록에서 충돌한 파일을 수정하고 병합 중인 모든 헤드에는 존재하지 않는 커밋을 표시합니다.

`--left-right`

:   커밋이 대칭 차집합의 어느 쪽에서 도달 가능한지 표시합니다. 왼쪽의 커밋에는 &lt; 기호가, 오른쪽의 커밋에는 &gt; 기호가 앞에 붙습니다.

`--full-history`

:   *&lt;path&gt;…*로 기록을 필터링할 때 일부 기록을 가지치기하지 않습니다. (더 자세한 설명은 [git-log(1)](git-log.md)의 "History simplification"을 참고하세요.)

`--simplify-merges`

:   `--full-history`에 더하는 추가 옵션으로, 선택된 커밋 중 해당 병합에 기여하는 커밋이 없는 경우 결과 기록에서 불필요한 병합을 일부 제거합니다. (더 자세한 설명은 [git-log(1)](git-log.md)의 "History simplification"을 참고하세요.)

`--ancestry-path`

:   표시할 커밋 범위가 주어지면(예: *commit1..commit2* 또는 *commit2 ^commit1*) *commit1*과 *commit2* 사이의 조상 체인에 직접 존재하는 커밋, 즉 *commit1*의 자손이면서 *commit2*의 조상인 커밋만 표시합니다. (더 자세한 설명은 [git-log(1)](git-log.md)의 "History simplification"을 참고하세요.)

`-L<start>,<end>:<file>`
`-L:<funcname>:<file>`

:   `<file>` 안에서 `<start>,<end>`로 주어진 줄 범위 또는 함수 이름 정규식 `<funcname>`으로 주어진 줄 범위의 변화를 추적합니다. pathspec 제한자는 지정할 수 없습니다. 현재 이 기능은 단일 리비전에서 시작하는 순회로 제한됩니다. 즉, 긍정 리비전 인수를 0개 또는 1개만 지정할 수 있으며, `<start>`와 `<end>`(또는 `<funcname>`)가 시작 리비전에 존재해야 합니다. 이 옵션은 두 번 이상 지정할 수 있습니다. `--patch`를 암시합니다. 패치 출력은 `--no-patch`를 사용하여 표시하지 않을 수 있습니다. 패치가 아닌 diff 형식인 `--raw`, `--name-only`, `--name-status`, `--summary`가 지원됩니다. diff 통계 형식(`--stat`, `--numstat`, `--shortstat`, `--dirstat`)은 현재 구현되어 있지 않습니다.

    `--word-diff`, `--color-moved`, `--no-prefix`, 공백 옵션(`-w`, `-b`) 같은 패치 형식 지정 옵션이 지원되며, pickaxe 옵션(`-S`, `-G`)과 `--diff-filter`도 지원됩니다.

    `<start>`와 `<end>`는 다음 형식 중 하나일 수 있습니다.

    - `<number>`

        `<start>` 또는 `<end>`가 숫자이면 절대 줄 번호를 지정합니다(줄은 1부터 셉니다).

    - `/<regex>/`

        이 형식은 주어진 POSIX `<regex>`와 일치하는 첫 번째 줄을 사용합니다. `<start>`가 정규식이면 이전 `-L` 범위가 있을 경우 그 끝부터, 없으면 파일의 시작부터 검색합니다. `<start>`가 `^/<regex>/`이면 파일의 시작부터 검색합니다. `<end>`가 정규식이면 `<start>`로 주어진 줄부터 검색합니다.

    - `+<offset>` 또는 `-<offset>`

        이 형식은 `<end>`에만 유효하며 `<start>`로 주어진 줄의 앞이나 뒤의 줄 수를 지정합니다.

    `<start>`와 `<end>` 자리에 `:<funcname>`이 주어지면, 이는 `<funcname>`과 일치하는 첫 번째 함수 이름 줄부터 다음 함수 이름 줄까지의 범위를 나타내는 정규 표현식입니다. `:<funcname>`은 이전 `-L` 범위가 있을 경우 그 끝부터, 없으면 파일의 시작부터 검색합니다. `^:<funcname>`은 파일의 시작부터 검색합니다. 함수 이름은 `git diff`가 패치 헝크 헤더를 알아내는 것과 같은 방식으로 결정됩니다([gitattributes(5)](gitattributes.md)의 *Defining a custom hunk-header* 참고).

&lt;revision range&gt;

:   표시할 리비전을 제한합니다. 주어진 리비전부터 과거로 거슬러 표시함을 뜻하는 단일 리비전이거나, `<from>`과 `<to>` 사이의 모든 리비전을 표시하는 "`<from>`..`<to>`" 형식의 범위일 수 있습니다. 더 고급 리비전 선택도 적용할 수 있습니다. 객체 이름을 표기하는 방법의 더 완전한 목록은 [gitrevisions(7)](gitrevisions.md)을 참고하세요.

`<path>…`

:   주어진 경로의 파일을 건드리는 커밋으로 제한합니다. 리비전 이름과 혼동되지 않도록 "--"를 사용하여 경로를 앞의 옵션과 구분하세요.

### gitk 고유 옵션

`--argscmd=<command>`

:   gitk가 표시할 리비전 범위를 결정해야 할 때마다 실행할 명령입니다. 이 명령은 추가로 표시할 리비전의 목록을 한 줄에 하나씩 표준 출력에 출력해야 합니다. 표시할 커밋 집합이 새로 고침마다 달라질 수 있는 경우 `<revision-range>`를 명시적으로 지정하는 대신 사용하세요.

`--select-commit=<ref>`

:   그래프를 불러온 후 지정한 커밋을 선택합니다. 기본 동작은 *--select-commit=HEAD*를 지정한 것과 같습니다.

## 예제

gitk v2.6.12.. include/scsi drivers/scsi

:   버전 *v2.6.12* 이후 include/scsi 또는 drivers/scsi 하위 디렉터리의 파일을 변경한 변경 사항을 표시합니다.

gitk --since="2 weeks ago" -- gitk

:   지난 2주 동안 *gitk* 파일에 대한 변경 사항을 표시합니다. *gitk*라는 이름의 **브랜치**와 혼동하지 않으려면 "--"가 필요합니다.

gitk --max-count=100 --all -- Makefile

:   파일 *Makefile*에 대한 변경 사항을 최대 100개 표시합니다. 현재 브랜치의 변경 사항만 찾는 대신 모든 브랜치에서 찾습니다.

## 파일

사용자 구성과 환경 설정은 다음 위치에 저장됩니다.

- `$XDG_CONFIG_HOME/git/gitk`(있는 경우), 그렇지 않으면
- `$HOME/.gitk`(있는 경우)

위의 어느 것도 없으면 기본적으로 `$XDG_CONFIG_HOME/git/gitk`를 만들어 사용합니다. *$XDG_CONFIG_HOME*이 설정되지 않은 경우에는 항상 `$HOME/.config`가 기본값입니다.

## 역사

Gitk는 Paul Mackerras가 Tcl/Tk로 작성한 최초의 그래픽 저장소 브라우저입니다.

*gitk*는 실제로는 독립 프로젝트로 유지 관리되지만, 최종 사용자의 편의를 위해 안정 버전이 Git 모음의 일부로 배포됩니다.

`gitk-git/`은 Johannes Sixt의 gitk 프로젝트에서 가져온 것입니다.

```text
https://github.com/j6t/gitk
```

## 함께 보기

*qgit(1)*

:   Qt를 사용하여 C++로 작성한 저장소 브라우저입니다.

*tig(1)*

:   Ncurses를 사용하여 C로 작성한 최소한의 저장소 브라우저이자 Git 도구 출력 강조 표시기입니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
