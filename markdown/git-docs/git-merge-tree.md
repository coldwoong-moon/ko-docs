<!-- 원문: https://git-scm.com/docs/git-merge-tree | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-merge-tree(1)

## 이름

git-merge-tree - 인덱스나 작업 트리를 건드리지 않고 병합 수행

## 개요

```text
git merge-tree [--write-tree] [<options>] <branch1> <branch2>
git merge-tree [--trivial-merge] <base-tree> <branch1> <branch2> (deprecated)
```

## 설명 {#NEWMERGE}

이 명령에는 최신 `--write-tree` 모드와 사용 중단된 `--trivial-merge` 모드가 있습니다. 끝부분의 [사용 중단된 설명](#DEPMERGE) 절을 제외하면, 이 문서의 나머지는 최신 `--write-tree` 모드를 설명합니다.

병합을 수행하지만 새 커밋을 만들지 않으며, 작업 트리나 인덱스를 읽거나 쓰지 않습니다.

수행되는 병합은 다음을 포함하여 "실제" [git-merge(1)](git-merge.md)와 같은 기능을 사용합니다.

- 개별 파일의 3-way 내용 병합
- 이름 변경 감지
- 적절한 디렉터리/파일 충돌 처리
- 재귀적 조상 통합(즉, 병합 기준이 둘 이상이면 병합 기준들을 병합하여 가상 병합 기준을 생성)
- 기타 등등

병합이 완료되면 새 최상위 트리 객체가 만들어집니다. 자세한 내용은 아래의 [`OUTPUT`](#OUTPUT)을 참고하세요.

## 옵션

`--stdin`

:   병합할 커밋을 명령줄 대신 표준 입력에서 읽습니다. 자세한 내용은 아래의 [입력 형식](#INPUT)을 참고하세요. `-z`도 적용됩니다.

`-z`

:   &lt;Conflicted file info&gt; 절에서 파일 이름을 따옴표로 묶지 않고, 각 파일 이름을 줄바꿈 대신 NUL 문자로 끝냅니다. 또한 메시지 절을 줄바꿈 대신 NUL 문자로 시작합니다. 자세한 내용은 아래의 [출력](#OUTPUT)을 참고하세요.

`--name-only`

:   충돌한 파일 정보 절에서 충돌한 파일에 대해 (mode, oid, stage, path) 튜플의 목록을 출력하는 대신, 충돌이 있는 파일 이름의 목록만 제공합니다(충돌하는 스테이지가 여러 개 있어도 파일 이름을 여러 번 나열하지 않습니다).

`--messages`
`--no-messages`

:   "Auto-merging &lt;path&gt;"나 CONFLICT 알림 같은 정보 메시지를 표준 출력의 끝에 씁니다. 지정하지 않으면 병합 충돌이 있을 때는 이 메시지를 포함하고 그렇지 않으면 생략하는 것이 기본 동작입니다.

`--quiet`

:   프로그램의 모든 출력을 비활성화합니다. 종료 상태에만 관심이 있을 때 유용합니다. merge-tree가 충돌을 찾으면 일찍 종료할 수 있게 하고, 병합으로 만들어지는 객체 대부분을 쓰지 않을 수 있게 합니다.

`--allow-unrelated-histories`

:   기본적으로 merge-tree는 지정한 두 브랜치가 공통 이력을 공유하지 않으면 오류를 내며 종료합니다. 이 플래그를 지정하면 해당 검사를 무시하고 병합을 진행합니다.

`--merge-base=<tree-ish>`

:   &lt;branch1&gt;과 &lt;branch2&gt;의 병합 기준을 찾는 대신 병합에 사용할 병합 기준을 지정합니다. 이 옵션은 `--stdin`과 함께 사용할 수 없습니다.

    기준을 여러 개 지정하는 것은 현재 지원하지 않습니다. 따라서 병합 기준이 둘 이상인 두 브랜치를 병합할 때 이 옵션을 사용하면 병합 결과가 `git merge`가 계산하는 결과와 다를 수 있습니다. 결과 병합에서 이력의 한쪽에서 이루어진 일부 변경 사항이 손실될 수도 있습니다.

    이 옵션을 사용하면 병합 기준이 직접 제공되므로 &lt;branch1&gt;과 &lt;branch2&gt;가 커밋을 지정할 필요가 없고 트리만으로 충분합니다.

`-X<option>`
`--strategy-option=<option>`

:   병합 전략별 옵션을 병합 전략에 그대로 전달합니다. 자세한 내용은 [git-merge(1)](git-merge.md)를 참고하세요.

## 출력 {#OUTPUT}

병합에 성공하면 git-merge-tree의 출력은 단순히 한 줄입니다.

```text
<OID of toplevel tree>
```

반면 충돌한 병합의 경우 출력은 기본적으로 다음과 같은 형태입니다.

```text
<OID of toplevel tree>
<Conflicted file info>
<Informational messages>
```

각각에 대해서는 아래에서 따로 설명합니다.

그러나 예외가 있습니다. `--stdin`을 전달하면 시작 부분에 추가 절이, 끝에 NUL 문자가 있고, 입력의 각 줄마다 모든 절이 반복됩니다. 따라서 첫 번째 병합이 충돌하고 두 번째 병합이 깔끔하면 출력은 다음과 같은 형태입니다.

```text
<Merge status>
<OID of toplevel tree>
<Conflicted file info>
<Informational messages>
NUL
<Merge status>
<OID of toplevel tree>
NUL
```

### 병합 상태

정수 상태 뒤에 NUL 문자가 이어집니다. 정수 상태는 다음과 같습니다.

```text
0: merge had conflicts
1: merge was clean
```

### 최상위 트리의 OID {#OIDTLT}

`git merge`가 끝났을 때 작업 트리에 체크아웃될 내용을 나타내는 트리 객체입니다. 충돌이 있었다면 이 트리 안의 파일에 충돌 표시가 포함되어 있을 수 있습니다. 이 절 뒤에는 항상 줄바꿈(또는 `-z`를 전달한 경우 NUL)이 이어집니다.

### 충돌한 파일 정보 {#CFI}

다음 형식의 줄이 연속으로 나옵니다.

```text
<mode> <object> <stage> <filename>
```

파일 이름은 구성 변수 `core.quotePath`([git-config(1)](git-config.md) 참고)에 설명된 대로 따옴표로 묶입니다. 그러나 `--name-only` 옵션을 전달하면 모드, 객체, 스테이지는 생략됩니다. `-z`를 전달하면 "줄"이 줄바꿈 문자 대신 NUL 문자로 종결됩니다.

### 정보 메시지 {#IM}

이 절은 정보 메시지를 제공하며, 보통 충돌에 관한 것입니다. 이 절의 형식은 `-z`를 전달했는지에 따라 크게 달라집니다.

`-z`를 전달한 경우:

출력 형식은 0개 이상의 충돌 정보 레코드이며, 각 레코드는 다음과 같은 형태입니다.

```text
<list-of-paths><conflict-type>NUL<conflict-message>NUL
```

여기서 &lt;list-of-paths&gt;는 다음과 같은 형태이며

```text
<number-of-paths>NUL<path1>NUL<path2>NUL...<pathN>NUL
```

&lt;conflict-message&gt;의 충돌이나 정보 메시지에 영향을 받는 경로(또는 브랜치 이름)를 포함합니다. 또한 &lt;conflict-type&gt;은 다음과 같이 충돌의 유형을 설명하는 안정적인 문자열입니다.

- "Auto-merging"
- "CONFLICT (rename/delete)"
- "CONFLICT (submodule lacks merge base)"
- "CONFLICT (binary)"

그리고 &lt;conflict-message&gt;는 충돌에 대한 더 자세한 메시지로, 항상은 아니지만 대개 그 안에 &lt;stable-short-type-description&gt;을 포함합니다. 이 문자열은 향후 Git 버전에서 바뀔 수 있습니다. 몇 가지 예는 다음과 같습니다.

- "Auto-merging &lt;file&gt;"
- "CONFLICT (rename/delete): &lt;oldfile&gt; renamed…but deleted in…"
- "Failed to merge submodule &lt;submodule&gt; (no merge base)"
- "Warning: cannot merge binary files: &lt;filename&gt;"

`-z`를 전달하지 않은 경우:

이 절은 이전 절과 구분하기 위해 빈 줄로 시작하고, 그다음에는 앞 절의 &lt;conflict-message&gt; 정보만 (줄바꿈으로 구분하여) 포함합니다. 이는 안정적이지 않은 문자열이므로 스크립트로 파싱해서는 안 되며, 사람이 읽기 위한 것입니다. 또한 &lt;conflict-message&gt; 문자열에는 보통 줄바꿈이 포함되지 않지만 때로는 포함될 수 있습니다. (그러나 자유 형식 메시지에 NUL 문자가 포함되는 일은 없습니다.) 따라서 이 정보 블록 전체는 모든 충돌 메시지를 모아 놓은 것으로, 사람이 읽도록 만든 것입니다.

## 종료 상태

충돌 없이 성공한 병합의 종료 상태는 0입니다. 병합에 충돌이 있으면 종료 상태는 1입니다. 어떤 오류 때문에 병합을 완료(또는 시작)할 수 없으면 종료 상태는 0이나 1이 아닌 값입니다(출력은 명시되어 있지 않습니다). --stdin을 전달하면 반환 상태는 성공한 병합과 충돌한 병합 모두 0이고, 요청한 병합을 모두 완료할 수 없으면 0이나 1이 아닌 값입니다.

## 사용 참고 사항

이 명령은 [git-hash-object(1)](git-hash-object.md), [git-mktree(1)](git-mktree.md), [git-commit-tree(1)](git-commit-tree.md), [git-write-tree(1)](git-write-tree.md), [git-update-ref(1)](git-update-ref.md), [git-mktag(1)](git-mktag.md)와 비슷한 저수준 명령으로 만들어졌습니다. 따라서 다음과 같은 일련의 단계 중 일부로 사용할 수 있습니다.

```text
vi message.txt
BRANCH1=refs/heads/test
BRANCH2=main
NEWTREE=$(git merge-tree --write-tree $BRANCH1 $BRANCH2) || {
    echo "There were conflicts..." 1>&2
    exit 1
}
NEWCOMMIT=$(git commit-tree $NEWTREE -F message.txt \
    -p $BRANCH1 -p $BRANCH2)
git update-ref $BRANCH1 $NEWCOMMIT
```

종료 상태가 0이 아니면 이 과정의 `NEWTREE`에는 트리뿐 아니라 훨씬 더 많은 출력이 포함됩니다.

충돌이 있는 경우 출력에는 [git-merge(1)](git-merge.md)에서 얻을 수 있는 것과 같은 다음 정보가 포함됩니다.

- 작업 트리에 기록될 내용([최상위 트리의 OID](#OIDTLT))
- 인덱스에 기록될 상위 스테이지([충돌한 파일 정보](#CFI))
- 표준 출력에 출력되었을 메시지([정보 메시지](#IM))

## 입력 형식 {#INPUT}

*git merge-tree --stdin*의 입력 형식은 완전히 텍스트 기반입니다. 각 줄의 형식은 다음과 같습니다.

```text
[<base-commit> -- ]<branch1> <branch2>
```

한 줄이 `--`로 구분되어 있으면, 구분자 앞의 문자열은 병합에 사용할 병합 기준을 지정하고 구분자 뒤의 문자열은 병합할 브랜치를 나타냅니다.

## 피해야 할 실수

어떤 파일이 충돌하는지 찾기 위해 결과로 나온 최상위 트리를 살펴보지 마세요. 대신 [충돌한 파일 정보](#CFI) 절을 파싱하세요. 큰 저장소에서 전체 트리를 파싱하면 끔찍하게 느릴 뿐 아니라, 충돌 표시로 나타낼 수 없는 충돌 유형도 많습니다(수정/삭제, 모드 충돌, 양쪽에서 변경된 바이너리 파일, 파일/디렉터리 충돌, 여러 가지 이름 변경 충돌 조합 등).

빈 [충돌한 파일 정보](#CFI) 목록을 깔끔한 병합으로 해석하지 마세요. 종료 상태를 확인하세요. 개별 파일이 충돌하지 않아도 병합에 충돌이 있을 수 있습니다(디렉터리 이름 변경 충돌 중 몇 가지 유형이 이 범주에 속하며, 앞으로 다른 유형이 추가될 수도 있습니다).

[충돌한 파일 정보](#CFI) 목록에서 충돌 유형을 추측하거나 사용자가 추측하게 하지 마세요. 거기 있는 정보만으로는 부족합니다. 예를 들어 이름 변경/이름 변경(1to2) 충돌(양쪽이 같은 파일의 이름을 다르게 변경한 경우)에서는 서로 다른 세 파일이 상위 스테이지를 갖게 되지만(각각 상위 스테이지는 하나뿐임), [정보 메시지](#IM) 절을 보지 않고는 어느 세 파일이 관련되어 있는지 알 방법이 없습니다. 파일/디렉터리 충돌에서도 상위 스테이지가 정확히 하나인 파일이 생깁니다. 디렉터리 이름 변경에 관련되었을 가능성이 있는 충돌("merge.directoryRenames"가 설정되지 않았거나 "conflicts"로 설정된 경우)에서도 상위 스테이지가 정확히 하나인 파일이 생깁니다. 모든 경우에 [정보 메시지](#IM) 절에 필요한 정보가 있지만, 이 절은 기계가 파싱할 수 있도록 설계되지 않았습니다.

[충돌한 파일 정보](#CFI)의 각 경로와 [정보 메시지](#IM)의 논리적 충돌이 일대일로 대응한다고 가정하지 마세요. 일대다나 다대일로 대응한다고 가정해서도 안 됩니다. 다대다 대응이 존재합니다. 즉, 한 번의 병합에서 각 경로에 여러 논리적 충돌 유형이 있을 수 있고, 각 논리적 충돌 유형이 여러 경로에 영향을 줄 수 있습니다.

[정보 메시지](#IM) 절에 나열된 모든 파일 이름에 충돌이 있었다고 가정하지 마세요. "Auto-merging &lt;file&gt;"처럼 충돌이 없는 파일에 대한 메시지도 포함될 수 있습니다.

[충돌한 파일 정보](#CFI)에서 OID를 가져와 다시 병합하여 사용자에게 충돌을 보여 주는 방식은 피하세요. 그렇게 하면 정보가 손실됩니다. 대신 [최상위 트리의 OID](#OIDTLT)에서 해당 버전의 파일을 찾아 그것을 보여 주세요. 특히 후자에는 병합 중인 원래 브랜치/커밋과, 이름 변경이 관련된 경우 원래 파일 이름이 주석으로 달린 충돌 표시가 있습니다. 다시 병합할 때 충돌 표시 주석에 원래 브랜치/커밋을 포함할 수는 있지만, 원래 파일 이름은 [충돌한 파일 정보](#CFI)에서 얻을 수 없으므로 사용자가 충돌을 해결하는 데 도움이 될 만한 정보를 잃게 됩니다.

## 사용 중단된 설명 {#DEPMERGE}

[설명](#NEWMERGE)에서 언급한 대로, 이 문서의 나머지와 달리 이 절은 사용 중단된 `--trivial-merge` 모드를 설명합니다.

선택 사항인 `--trivial-merge` 외에 이 모드는 옵션을 받지 않습니다.

이 모드는 tree-ish 세 개를 읽어 단순 병합 결과와 충돌하는 스테이지를 semi-diff 형식으로 표준 출력에 출력합니다. 이는 상위 수준 스크립트가 결과를 받아 인덱스에 다시 병합하도록 설계되었으므로 &lt;branch1&gt;과 일치하는 항목은 생략합니다. 이 두 번째 형식의 결과는 3-way *git read-tree -m*이 하는 일과 비슷하지만, 결과를 인덱스에 저장하는 대신 항목을 표준 출력에 출력합니다.

이 형식은 적용 범위가 제한적일 뿐 아니라(단순 병합은 개별 파일의 내용 병합, 이름 변경 감지, 적절한 디렉터리/파일 충돌 처리 등을 할 수 없음) 출력 형식도 다루기 어렵습니다. 또한 성공적인 병합에서도 일반적으로 첫 번째 형식보다 성능이 떨어집니다(특히 큰 저장소에서 작업하는 경우).

## GIT

[git(1)](git.md) 모음의 일부입니다.
