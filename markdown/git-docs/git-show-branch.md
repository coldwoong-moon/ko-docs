<!-- 원문: https://git-scm.com/docs/git-show-branch | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-show-branch(1)

## 이름

git-show-branch - 브랜치와 그 커밋 표시하기

## 개요

```text
git show-branch [-a | --all] [-r | --remotes] [--topo-order | --date-order]
                [--current] [--color[=<when>] | --no-color] [--sparse]
                [--more=<n> | --list | --independent | --merge-base]
                [--no-name | --sha1-name] [--topics]
                [(<rev> | <glob>)…]
git show-branch (-g | --reflog)[=<n>[,<base>]] [--list] [<ref>]
```

## 설명

&lt;rev&gt; 또는 &lt;glob&gt;으로 지정된 커밋(또는 refs/heads 및/또는 refs/tags 아래의 모든 참조)에서 시작하는 커밋 조상 그래프를 반쯤 시각적으로 표시합니다.

한 번에 26개를 초과하는 브랜치와 커밋은 표시할 수 없습니다.

명령줄에 &lt;rev&gt;나 &lt;glob&gt;을 지정하지 않으면 여러 값을 가지는 `showbranch.default` 구성 항목을 사용합니다.

## 옵션

`<rev>`

:   보통 브랜치 헤드나 태그의 이름을 가리키는 임의의 확장 SHA-1 표현식입니다([gitrevisions(7)](gitrevisions.md) 참고).

`<glob>`

:   refs/ 아래의 브랜치 이름 또는 태그 이름과 일치하는 glob 패턴입니다. 예를 들어 refs/heads/topic 아래에 토픽 브랜치가 많이 있다면, `topic/*`를 지정하여 모두 표시할 수 있습니다.

`-r`
`--remotes`

:   원격 추적 브랜치를 표시합니다.

`-a`
`--all`

:   원격 추적 브랜치와 로컬 브랜치를 모두 표시합니다.

`--current`

:   이 옵션을 사용하면, 현재 브랜치가 명령줄에 지정되지 않은 경우 표시할 리비전 목록에 현재 브랜치를 포함합니다.

`--topo-order`

:   기본적으로 브랜치와 그 커밋은 시간 역순으로 표시됩니다. 이 옵션은 이들을 위상 순서로 표시합니다(즉, 자손 커밋이 부모보다 먼저 표시됩니다).

`--date-order`

:   이 옵션은 어떤 부모도 그 자식이 모두 나오기 전에는 나오지 않는다는 점에서 `--topo-order`와 비슷하지만, 그 외에는 커밋이 커밋 날짜에 따라 정렬됩니다.

`--sparse`

:   기본적으로 표시 중인 브랜치 끝 중 하나에서만 도달 가능한 병합은 출력에서 생략됩니다. 이 옵션은 그러한 병합을 표시합니다.

`--more=<n>`

:   보통 이 명령은 모든 브랜치의 공통 조상인 커밋을 표시하면 출력을 멈춥니다. 이 플래그는 그 이후로 공통 커밋을 &lt;n&gt;개 더 표시하도록 지시합니다. &lt;n&gt;이 음수이면 커밋 조상 트리를 표시하지 않고 지정된 &lt;ref&gt;만 표시합니다.

`--list`

:   `--more=-1`의 동의어입니다.

`--merge-base`

:   커밋 목록을 표시하는 대신, 지정된 커밋의 가능한 병합 베이스를 결정합니다. 모든 병합 베이스는 지정된 모든 커밋에 포함됩니다. 이는 [git-merge-base(1)](git-merge-base.md)가 커밋이 세 개 이상인 경우를 처리하는 방식과 다릅니다.

`--independent`

:   지정된 &lt;ref&gt; 중에서 다른 어떤 &lt;ref&gt;에서도 도달할 수 없는 것만 표시합니다.

`--no-name`

:   각 커밋의 이름 문자열을 표시하지 않습니다.

`--sha1-name`

:   헤드에서 도달하는 경로를 사용하여 커밋의 이름을 붙이는 대신(예: "master"의 조부모를 의미하는 "master~2"), 객체 이름의 고유한 접두사로 이름을 붙입니다.

`--topics`

:   지정된 첫 번째 브랜치에 없는 커밋만 표시합니다. 이미 개발의 주 흐름에 있는 커밋을 모두 숨기므로 토픽 브랜치를 추적하는 데 도움이 됩니다. "git show-branch --topics master topic1 topic2"를 지정하면 "git rev-list ^master topic1 topic2"가 제공하는 리비전을 표시합니다.

`-g`
--reflog[=&lt;n&gt;[,&lt;base&gt;]] [&lt;ref&gt;]

:   주어진 참조의 가장 최근 reflog 항목 &lt;n&gt;개를 표시합니다. &lt;base&gt;를 지정하면 해당 항목부터 거슬러 올라가며 &lt;n&gt;개 항목을 표시합니다. &lt;base&gt;는 개수 또는 날짜로 지정할 수 있습니다. 명시적인 &lt;ref&gt; 매개변수가 없으면 기본값은 현재 브랜치(또는 분리된 상태라면 `HEAD`)입니다.

`--color[=<when>]`

:   각 커밋의 상태 기호(`*` ! `+ -` 중 하나)를 그 커밋이 속한 브랜치에 해당하는 색으로 표시합니다. 값은 always(기본값), never 또는 auto여야 합니다.

`--no-color`

:   구성 파일에서 기본값으로 색상 출력을 지정하더라도 색상 출력을 끕니다. `--color=never`와 같습니다.

--more, --list, --independent, --merge-base 옵션은 함께 사용할 수 없습니다.

## 출력

N개의 &lt;ref&gt;가 주어지면, 처음 N줄은 각 커밋 메시지에서 가져온 한 줄 설명입니다. $GIT_DIR/HEAD가 가리키는 브랜치 헤드 앞에는 별표 `*` 문자가 붙고, 다른 헤드 앞에는 ! 문자가 붙습니다.

이 N줄 다음에는 각 커밋의 한 줄 로그가 N칸 들여쓰기되어 표시됩니다. 커밋이 I번째 브랜치에 있으면 I번째 들여쓰기 문자에 `+` 기호가 표시되고, 그렇지 않으면 공백이 표시됩니다. 병합 커밋은 `-` 기호로 나타냅니다. 각 커밋에는 해당 커밋을 가리키는 확장 SHA-1로 사용할 수 있는 짧은 이름이 표시됩니다.

다음 예제는 "master", "fixes", "mhf"라는 세 브랜치를 보여줍니다.

```text
$ git show-branch master fixes mhf
* [master] Add 'git show-branch'.
 ! [fixes] Introduce "reset type" flag to "git reset"
  ! [mhf] Allow "+remote:local" refspec to cause --force when fetching.
---
  + [mhf] Allow "+remote:local" refspec to cause --force when fetching.
  + [mhf~1] Use git-octopus when pulling more than one head.
 +  [fixes] Introduce "reset type" flag to "git reset"
  + [mhf~2] "git fetch --force".
  + [mhf~3] Use .git/remote/origin, not .git/branches/origin.
  + [mhf~4] Make "git pull" and "git fetch" default to origin
  + [mhf~5] Infamous 'octopus merge'
  + [mhf~6] Retire git-parse-remote.
  + [mhf~7] Multi-head fetch.
  + [mhf~8] Start adding the $GIT_DIR/remotes/ support.
*++ [master] Add 'git show-branch'.
```

이 세 브랜치는 모두 커밋 메시지가 "Add 'git show-branch'"인 공통 커밋 [master]에서 갈라져 나왔습니다. "fixes" 브랜치는 커밋 "Introduce "reset type" flag to "git reset"" 하나를 추가합니다. "mhf" 브랜치는 다른 많은 커밋을 추가합니다. 현재 브랜치는 "master"입니다.

## 예제

주요 브랜치를 `refs/heads` 바로 아래에 두고 토픽 브랜치를 그 하위 디렉터리에 둔다면, 구성 파일에 다음 내용을 넣는 것이 도움이 될 수 있습니다.

```text
[showbranch]
        default = --topo-order
        default = heads/*
```

이렇게 하면 추가 매개변수 없이 `git show-branch`를 실행했을 때 주요 브랜치만 표시됩니다. 또한 현재 토픽 브랜치에 있다면 그 브랜치도 함께 표시됩니다.

```text
$ git show-branch --reflog="10,1 hour ago" --list master
```

1시간 전 시점의 브랜치 끝에서 거슬러 올라가며 reflog 항목 10개를 표시합니다. `--list`가 없으면 이러한 끝이 위상적으로 서로 어떤 관계인지도 출력에 표시됩니다.

## 구성

이 섹션에서 이 줄 아래의 모든 내용은 [git-config(1)](git-config.md) 문서에서 선별하여 포함한 것입니다. 내용은 그 문서에 있는 것과 같습니다.

showBranch.default

:   [git-show-branch(1)](#)의 기본 브랜치 집합입니다. [git-show-branch(1)](#)를 참고하세요.

## GIT

[git(1)](git.md) 모음의 일부입니다.
