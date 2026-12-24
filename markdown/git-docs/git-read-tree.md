<!-- 원문: https://git-scm.com/docs/git-read-tree | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-read-tree(1)

## 이름

git-read-tree - 트리 정보를 인덱스로 읽어 들이기

## 개요

```text
git read-tree [(-m [--trivial] [--aggressive] | --reset | --prefix=<prefix>)
                [-u | -i]] [--index-output=<file>] [--no-sparse-checkout]
                (--empty | <tree-ish1> [<tree-ish2> [<tree-ish3>]])
```

## 설명

&lt;tree-ish&gt;로 지정한 트리 정보를 인덱스로 읽어 들이지만, 인덱스가 "캐시"하는 파일을 실제로 **업데이트**하지는 않습니다. ([git-checkout-index(1)](git-checkout-index.md) 참고)

선택적으로 `-m` 플래그를 사용하여 트리를 인덱스에 병합하거나, fast-forward(즉 2-way) 병합 또는 3-way 병합을 수행할 수 있습니다. `-m`과 함께 `-u` 플래그를 사용하면 작업 트리의 파일도 병합 결과로 업데이트합니다.

*git read-tree* 자체는 단순한 병합만 수행합니다. *git read-tree*가 반환될 때 충돌하는 경로만 병합되지 않은 상태로 남습니다.

## 옵션

`-m`

:   단순한 읽기가 아니라 병합을 수행합니다. 인덱스 파일에 병합되지 않은 항목이 있으면, 즉 이전에 시작한 병합을 끝내지 않았으면 명령은 실행을 거부합니다.

`--reset`

:   -m과 같지만, 병합되지 않은 항목이 있어도 실패하지 않고 그 항목을 버립니다. `-u`와 함께 사용하면 작업 트리의 변경 사항이나 추적되지 않는 파일 또는 디렉터리의 손실로 이어지는 업데이트가 있어도 작업을 중단하지 않습니다.

`-u`

:   병합에 성공한 뒤 작업 트리의 파일을 병합 결과로 업데이트합니다.

`-i`

:   보통 병합을 하려면 로컬 변경 사항을 잃지 않도록 인덱스 파일과 작업 트리의 파일이 모두 현재 head 커밋에 대해 최신 상태여야 합니다. 이 플래그는 작업 트리와의 검사를 비활성화하며, 현재 작업 트리 상태와 직접 관련이 없는 트리들의 병합을 임시 인덱스 파일에 만들 때 사용하기 위한 것입니다.

`-n`
`--dry-run`

:   인덱스나 작업 트리의 파일을 실제로 업데이트하지 않고, 명령이 오류로 끝날지 확인합니다.

`-v`

:   파일을 체크아웃하는 진행 상황을 표시합니다.

`--trivial`

:   단순한 경우의 병합은 해결하고 충돌하는 파일은 인덱스에 해결되지 않은 채로 남겨 두는 대신, 파일 수준의 병합이 필요 없는 경우에만 *git read-tree*의 3-way 병합이 일어나도록 제한합니다.

`--aggressive`

:   보통 *git read-tree*의 3-way 병합은 정말 단순한 경우의 병합만 해결하고 나머지 경우는 인덱스에 해결되지 않은 채로 남겨 두어, 사용자용 명령(porcelain)이 서로 다른 병합 정책을 구현할 수 있게 합니다. 이 플래그를 사용하면 명령이 다음의 몇 가지 경우를 내부적으로 더 해결합니다.

    - 한쪽이 경로를 제거하고 다른 쪽은 그 경로를 수정하지 않은 채로 둔 경우. 해당 경로를 제거하는 것으로 해결합니다.
    - 양쪽 모두 경로를 제거한 경우. 해당 경로를 제거하는 것으로 해결합니다.
    - 양쪽 모두 경로를 동일하게 추가한 경우. 해당 경로를 추가하는 것으로 해결합니다.

`--prefix=<prefix>`

:   현재 인덱스 내용을 유지하고, 지정한 tree-ish의 내용을 `<prefix>` 디렉터리 아래로 읽어 들입니다. 원래 인덱스 파일에 이미 존재하던 항목은 덮어쓰기를 거부합니다.

`--index-output=<file>`

:   결과를 `$GIT_INDEX_FILE`에 쓰는 대신, 결과 인덱스를 지정한 이름의 파일에 씁니다. 명령이 동작하는 동안 원래 인덱스 파일은 평소와 같은 메커니즘으로 잠깁니다. 이 파일은 일반 인덱스 파일 옆에 만들어지는 임시 파일에서 rename(2)할 수 있어야 합니다. 일반적으로 이는 인덱스 파일 자체와 같은 파일 시스템에 있어야 하고, 인덱스 파일과 인덱스 출력 파일이 있는 디렉터리에 쓰기 권한이 있어야 한다는 뜻입니다.

`--recurse-submodules`
`--no-recurse-submodules`

:   --recurse-submodules를 사용하면 read-tree를 재귀적으로 호출하여 상위 프로젝트(superproject)에 기록된 커밋에 따라 모든 활성 서브모듈의 내용을 업데이트하며, 서브모듈의 HEAD도 그 커밋에서 분리된 상태로 설정합니다.

`--no-sparse-checkout`

:   `core.sparseCheckout`이 true이더라도 희소 체크아웃 지원을 비활성화합니다.

`--empty`

:   트리 객체를 인덱스로 읽어 들이는 대신 인덱스를 비우기만 합니다.

`-q`
`--quiet`

:   조용한 모드로, 피드백 메시지를 숨깁니다.

`<tree-ish#>`

:   읽거나 병합할 트리 객체의 ID입니다.

## 병합

`-m`을 지정하면 *git read-tree*는 3가지 병합을 수행할 수 있습니다. 트리를 1개만 지정하면 단일 트리 병합, 트리가 2개이면 fast-forward 병합, 트리를 3개 이상 지정하면 3-way 병합입니다.

### 단일 트리 병합

트리를 1개만 지정하면 *git read-tree*는 사용자가 `-m`을 지정하지 않은 것처럼 동작합니다. 다만 원래 인덱스에 주어진 경로 이름에 대한 항목이 있고 그 경로의 내용이 읽고 있는 트리와 일치하면, 인덱스의 stat 정보를 사용합니다. (다시 말해, 인덱스의 stat()이 병합된 트리의 것보다 우선합니다.)

즉 `git read-tree -m <newtree>`를 실행한 다음 `git checkout-index -f -u -a`를 실행하면, *git checkout-index*는 실제로 변경된 것만 체크아웃합니다.

이는 *git read-tree* 다음에 *git diff-files*를 실행할 때 불필요한 거짓 탐지를 피하기 위해 사용됩니다.

### 두 트리 병합

일반적으로 `git read-tree -m $H $M`과 같이 호출합니다. 여기서 $H는 현재 저장소의 head 커밋이고, $M은 단순히 $H보다 앞서 있는 외부 트리의 head입니다(즉 fast-forward 상황입니다).

트리 두 개를 지정하면 사용자는 *git read-tree*에 다음을 알리는 것입니다.

1. 현재 인덱스와 작업 트리는 $H에서 파생되었지만, 사용자가 $H 이후에 로컬 변경 사항을 만들었을 수 있습니다.
2. 사용자는 $M으로 fast-forward하려고 합니다.

이 경우 `git read-tree -m $H $M` 명령은 이 "병합"의 결과로 로컬 변경 사항이 손실되지 않도록 합니다. 다음은 "이월(carry forward)" 규칙입니다. 여기서 "I"는 인덱스를 나타내고, "clean"은 인덱스와 작업 트리가 일치함을 의미하며, "exists"/"nothing"은 지정한 커밋에 경로가 있는지 없는지를 가리킵니다.

```text
        I                   H        M        Result
       -------------------------------------------------------
     0  nothing             nothing  nothing  (does not happen)
     1  nothing             nothing  exists   use M
     2  nothing             exists   nothing  remove path from index
     3  nothing             exists   exists,  use M if "initial checkout",
                                     H == M   keep index otherwise
                                     exists,  fail
                                     H != M

        clean I==H  I==M
       ------------------
     4  yes   N/A   N/A     nothing  nothing  keep index
     5  no    N/A   N/A     nothing  nothing  keep index

     6  yes   N/A   yes     nothing  exists   keep index
     7  no    N/A   yes     nothing  exists   keep index
     8  yes   N/A   no      nothing  exists   fail
     9  no    N/A   no      nothing  exists   fail

     10 yes   yes   N/A     exists   nothing  remove path from index
     11 no    yes   N/A     exists   nothing  fail
     12 yes   no    N/A     exists   nothing  fail
     13 no    no    N/A     exists   nothing  fail

        clean (H==M)
       ------
     14 yes                 exists   exists   keep index
     15 no                  exists   exists   keep index

        clean I==H  I==M (H!=M)
       ------------------
     16 yes   no    no      exists   exists   fail
     17 no    no    no      exists   exists   fail
     18 yes   no    yes     exists   exists   keep index
     19 no    no    yes     exists   exists   keep index
     20 yes   yes   no      exists   exists   use M
     21 no    yes   no      exists   exists   fail
```

모든 "keep index" 경우에 인덱스 항목은 원래 인덱스 파일에 있던 그대로 유지됩니다. 항목이 최신 상태가 아니면, -u 플래그로 동작할 때 *git read-tree*는 작업 트리의 사본을 그대로 둡니다.

이 형식의 *git read-tree*가 성공적으로 반환되면, `git diff-index --cached $M`을 실행하여 직접 만든 "로컬 변경 사항" 중 어떤 것이 이월되었는지 볼 수 있습니다. 이것이 두 트리 병합 전에 `git diff-index --cached $H`가 만들어 냈을 결과와 반드시 일치하는 것은 아니라는 점에 유의하세요. 이는 18번과 19번 경우 때문입니다. $M의 변경 사항을 이미 갖고 있었다면(예: 이메일로 패치 형태로 받은 경우), `git diff-index --cached $H`는 이 병합 전에 그 변경에 대해 알려 주었겠지만, 두 트리 병합 후의 `git diff-index --cached $M` 출력에는 나타나지 않습니다.

3번 경우는 약간 까다로워 설명이 필요합니다. 사용자가 경로의 제거를 스테이징한 다음 새 브랜치로 전환했다면, 이 규칙의 결과는 논리적으로 그 경로를 제거하는 것이어야 합니다. 그러나 그렇게 하면 최초 체크아웃이 일어나지 못하므로, 인덱스의 내용이 비어 있을 때에만 M(새 트리)을 사용하도록 규칙을 수정했습니다. 그렇지 않으면 $H와 $M이 같은 한 경로의 제거가 유지됩니다.

### 3-way 병합

각 "인덱스" 항목에는 2비트의 "스테이지(stage)" 상태가 있습니다. 스테이지 0이 일반적인 상태이며, 보통 사용할 때는 이것만 보게 됩니다.

그러나 트리 세 개로 *git read-tree*를 수행하면 "스테이지"는 1에서 시작합니다.

즉 다음과 같이 할 수 있으며

```text
$ git read-tree -m <tree1> <tree2> <tree3>
```

그러면 모든 &lt;tree1&gt; 항목은 "stage1"에, 모든 &lt;tree2&gt; 항목은 "stage2"에, 모든 &lt;tree3&gt; 항목은 "stage3"에 있는 인덱스를 얻게 됩니다. 다른 브랜치를 현재 브랜치로 병합할 때는 공통 조상 트리를 &lt;tree1&gt;로, 현재 브랜치 head를 &lt;tree2&gt;로, 다른 브랜치 head를 &lt;tree3&gt;으로 사용합니다.

또한 *git read-tree*에는 다음과 같은 상태에서 모든 면이 일치하는 파일을 발견하면 "stage0"으로 다시 "축소"하는 특수한 경우의 로직이 있습니다.

- 스테이지 2와 3이 같으면 둘 중 하나를 취합니다(어느 쪽이든 차이가 없습니다. 스테이지 2의 우리 브랜치와 스테이지 3의 상대 브랜치에서 같은 작업이 이루어졌기 때문입니다).
- 스테이지 1과 스테이지 2가 같고 스테이지 3이 다르면 스테이지 3을 취합니다(스테이지 1의 조상 이후로 스테이지 2의 우리 브랜치는 아무것도 하지 않았고, 스테이지 3의 상대 브랜치는 작업했습니다).
- 스테이지 1과 스테이지 3이 같고 스테이지 2가 다르면 스테이지 2를 취합니다(우리는 무언가를 했고 상대는 아무것도 하지 않았습니다).

*git write-tree* 명령은 말이 되지 않는 트리를 쓰기를 거부하며, 스테이지 0이 아닌 항목이 하나라도 보이면 병합되지 않은 항목이 있다고 불평합니다.

이 모든 것이 전혀 말이 되지 않는 규칙 모음처럼 들리겠지만, 실제로는 빠른 병합을 하기 위해 정확히 필요한 것입니다. 서로 다른 스테이지는 "결과 트리"(스테이지 0, 일명 "merged"), 원본 트리(스테이지 1, 일명 "orig"), 그리고 병합하려는 두 트리(각각 스테이지 2와 3)를 나타냅니다.

이미 채워진 인덱스 파일로 3-way 병합을 시작할 때는 스테이지 1, 2, 3의 순서(따라서 세 &lt;tree-ish&gt; 명령줄 인수의 순서)가 중요합니다. 알고리즘의 동작 방식은 대략 다음과 같습니다.

- 파일이 세 트리 모두에 동일한 형태로 존재하면, *git read-tree*가 자동으로 "merged" 상태로 축소합니다.
- 세 트리에서 *어떤* 차이라도 있는 파일은 인덱스에 별도의 항목으로 남습니다. 0이 아닌 스테이지를 제거하고 병합된 버전을 삽입하는 방법을 결정하는 것은 "사용자용 명령의 정책(porcelain policy)"에 달려 있습니다.
- 인덱스 파일은 이 모든 정보와 함께 저장되고 복원되므로 점진적으로 병합할 수 있지만, 스테이지 1/2/3에 항목(즉 "병합되지 않은 항목")이 있는 한 결과를 쓸 수 없습니다. 따라서 병합 알고리즘은 아주 단순해집니다.

    - 인덱스를 순서대로 훑으면서 스테이지 0의 항목은 이미 끝난 것이므로 모두 무시합니다.
    - "stage1"은 있지만 일치하는 "stage2"나 "stage3"이 없으면, 두 트리 모두에서 제거된 것(원본 트리에만 존재했던 것)이므로 그 항목을 제거합니다.
    - 일치하는 "stage2"와 "stage3" 트리가 있으면, 그중 하나를 제거하고 다른 하나를 "stage0" 항목으로 바꿉니다. 일치하는 "stage1" 항목이 있으면 그것도 제거합니다. .. 일반적인 단순한 규칙 모두 ..

이 마지막 단계에는 보통 함께 제공되는 *git merge-one-file*과 *git merge-index*를 사용합니다. 이 스크립트는 각 경로를 병합할 때와 성공적인 병합이 끝날 때 작업 트리의 파일을 업데이트합니다.

이미 채워진 인덱스 파일로 3-way 병합을 시작하면, 그 인덱스 파일은 작업 트리에 있는 파일의 상태를 나타내는 것으로 가정하며, 인덱스 파일에 기록되지 않은 변경 사항이 있는 파일이 있어도 됩니다. 또한 이 상태는 스테이지 2 트리에서 "파생"되었다고 가정합니다. 원래 인덱스 파일에서 스테이지 2와 일치하지 않는 항목을 발견하면 3-way 병합은 실행을 거부합니다.

이는 진행 중인 작업의 변경 사항을 잃거나, 임의의 변경 사항이 관련 없는 병합 커밋에 섞이는 것을 막기 위한 것입니다. 예를 들어 저장소에 마지막으로 커밋된 것에서 시작한다고 가정해 보겠습니다.

```text
$ JC=`git rev-parse --verify "HEAD^0"`
$ git checkout-index -f -u -a $JC
```

*git update-index*를 실행하지 않고 이것저것 편집합니다. 그런 다음 "업스트림" 트리에서 풀한 이후로 그 끝이 전진했다는 것을 알게 됩니다.

```text
$ git fetch git://.... linus
$ LT=`git rev-parse FETCH_HEAD`
```

작업 트리는 여전히 HEAD($JC)를 기반으로 하지만, 그 이후로 편집한 내용이 있습니다. 3-way 병합은 $JC 이후로 인덱스 항목을 추가하거나 수정하지 않았는지 확인하고, 그렇지 않다면 올바른 일을 합니다. 따라서 다음 순서로 실행하면

```text
$ git read-tree -m -u `git merge-base $JC $LT` $JC $LT
$ git merge-index git-merge-one-file -a
$ echo "Merge with Linus" | \
  git commit-tree `git write-tree` -p $JC -p $LT
```

커밋하게 되는 것은 진행 중인 작업의 변경 사항이 포함되지 않은, $JC와 $LT 사이의 순수한 병합이며, 작업 트리는 병합 결과로 업데이트됩니다.

그러나 작업 트리에 이 병합으로 덮어쓰일 로컬 변경 사항이 있으면, *git read-tree*는 변경 사항의 손실을 막기 위해 실행을 거부합니다.

다시 말해, 작업 트리에만 존재하는 것에 대해서는 걱정할 필요가 없습니다. 병합과 관련 없는 프로젝트 부분에 로컬 변경 사항이 있으면, 그 변경 사항은 병합을 방해하지 않으며 그대로 유지됩니다. 변경 사항이 **실제로** 방해가 되면 병합은 시작조차 되지 않습니다(*git read-tree*가 크게 불평하고 아무것도 수정하지 않은 채 실패합니다). 그런 경우에는 하던 일을 계속하다가, 작업 트리가 준비되면(즉 진행 중인 작업을 끝냈으면) 다시 병합을 시도하면 됩니다.

## 희소 체크아웃

참고: [git-update-index(1)](git-update-index.md)와 `read-tree`의 skip-worktree 기능은 [git-sparse-checkout(1)](git-sparse-checkout.md)이 도입되기 전부터 있었습니다. 희소 체크아웃/skip-worktree와 관련된 작업에는 이러한 저수준 명령 대신 `sparse-checkout` 명령을 사용할 것을 권장합니다. 다만 아래 정보는 `sparse-checkout` 명령의 non-cone 모드에서 사용하는 패턴 스타일을 이해하려는 사용자에게 유용할 수 있습니다.

"희소 체크아웃"을 사용하면 작업 디렉터리를 희소하게 채울 수 있습니다. 이는 skip-worktree 비트([git-update-index(1)](git-update-index.md) 참고)를 사용하여 작업 디렉터리의 파일이 살펴볼 가치가 있는지를 Git에 알려 줍니다.

*git read-tree*와 병합 기반의 다른 명령(*git merge*, *git checkout*…)은 skip-worktree 비트맵을 유지하고 작업 디렉터리를 업데이트하는 데 도움을 줄 수 있습니다. `$GIT_DIR/info/sparse-checkout`은 skip-worktree 참조 비트맵을 정의하는 데 사용됩니다. *git read-tree*가 작업 디렉터리를 업데이트해야 할 때는 .gitignore 파일과 같은 문법을 사용하는 이 파일을 기준으로 인덱스의 skip-worktree 비트를 재설정합니다. 항목이 이 파일의 패턴과 일치하거나 작업 트리에 있는 파일에 해당하면, 그 항목에는 skip-worktree가 설정되지 않습니다. 그렇지 않으면 skip-worktree가 설정됩니다.

그런 다음 새 skip-worktree 값을 이전 값과 비교합니다. skip-worktree가 설정에서 해제로 바뀌면 해당 파일을 다시 추가합니다. 해제에서 설정으로 바뀌면 그 파일을 제거합니다.

`$GIT_DIR/info/sparse-checkout`은 보통 어떤 파일이 포함되는지를 지정하는 데 사용하지만, 부정 패턴을 사용하여 어떤 파일이 포함되지 *않는지*도 지정할 수 있습니다. 예를 들어 `unwanted` 파일을 제거하려면 다음과 같이 합니다.

```text
/*
!unwanted
```

또 하나 까다로운 점은 더 이상 희소 체크아웃을 원하지 않을 때 작업 디렉터리를 완전히 다시 채우는 것입니다. skip-worktree 비트가 여전히 인덱스에 남아 있고 작업 디렉터리도 여전히 희소하게 채워져 있으므로 단순히 "희소 체크아웃"을 비활성화할 수는 없습니다. 다음과 같은 `$GIT_DIR/info/sparse-checkout` 파일 내용으로 작업 디렉터리를 다시 채워야 합니다.

```text
/*
```

그런 다음 희소 체크아웃을 비활성화할 수 있습니다. *git read-tree*와 유사한 명령에서 희소 체크아웃 지원은 기본적으로 비활성화되어 있습니다. 희소 체크아웃 지원을 사용하려면 `core.sparseCheckout`을 켜야 합니다.

## 함께 보기

[git-write-tree(1)](git-write-tree.md), [git-ls-files(1)](git-ls-files.md), [gitignore(5)](gitignore.md), [git-sparse-checkout(1)](git-sparse-checkout.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
