<!-- 원문: https://git-scm.com/docs/git-merge-base | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-merge-base(1)

## 이름

git-merge-base - 병합에 사용할 최선의 공통 조상 찾기

## 개요

```text
git merge-base [-a | --all] <commit> <commit>…
git merge-base [-a | --all] --octopus <commit>…
git merge-base --is-ancestor <commit> <commit>
git merge-base --independent <commit>…
git merge-base --fork-point <ref> [<commit>]
```

## 설명

*git merge-base*는 3-way 병합에 사용할 두 커밋 사이의 최선의 공통 조상을 찾습니다. 한 공통 조상이 다른 공통 조상의 자손이면, 즉 후자가 전자의 조상이면 전자가 후자보다 *더 좋은* 공통 조상입니다. 더 좋은 공통 조상이 없는 공통 조상이 *최선의 공통 조상*, 즉 *병합 기준(merge base)*입니다. 한 쌍의 커밋에 병합 기준이 둘 이상 있을 수 있습니다.

## 동작 모드

가장 흔한 특수한 경우로, 명령줄에 커밋을 두 개만 지정하면 주어진 두 커밋 사이의 병합 기준을 계산합니다.

더 일반적으로는, 병합 기준을 계산할 두 커밋 중 하나는 명령줄의 첫 번째 커밋 인수로 지정됩니다. 다른 커밋은 명령줄의 나머지 모든 커밋을 병합한 (가상일 수 있는) 커밋입니다.

따라서 커밋을 세 개 이상 지정하면 *병합 기준*이 각 커밋 인수에 반드시 포함되지는 않습니다. 이는 `--merge-base` 옵션과 함께 사용하는 [git-show-branch(1)](git-show-branch.md)와 다릅니다.

`--octopus`

:   n-way 병합을 준비하기 위해 제공된 모든 커밋의 최선의 공통 조상을 계산합니다. *git show-branch --merge-base*의 동작을 흉내 냅니다.

`--independent`

:   병합 기준을 출력하는 대신, 제공된 커밋 중 같은 조상을 갖는 최소 부분집합을 출력합니다. 다시 말해, 주어진 커밋 중 다른 어떤 커밋에서도 도달할 수 없는 커밋을 나열합니다. *git show-branch --independent*의 동작을 흉내 냅니다.

`--is-ancestor`

:   첫 번째 &lt;commit&gt;이 두 번째 &lt;commit&gt;의 조상인지 확인하여, 맞으면 상태 0으로, 아니면 상태 1로 종료합니다. 오류는 1이 아닌 0 이외의 상태로 알립니다.

`--fork-point`

:   브랜치(또는 &lt;commit&gt;에 이르는 임의의 이력)가 다른 브랜치(또는 임의의 참조) &lt;ref&gt;에서 갈라져 나온 지점을 찾습니다. 단순히 두 커밋의 공통 조상을 찾는 데 그치지 않고, &lt;ref&gt;의 reflog도 고려하여 &lt;commit&gt;에 이르는 이력이 브랜치 &lt;ref&gt;의 이전 모습에서 갈라져 나왔는지 확인합니다(이 모드에 대한 아래의 논의 참고).

## 옵션

`-a`
`--all`

:   커밋의 병합 기준을 하나만 출력하지 않고 모두 출력합니다.

## 논의

두 커밋 *A*와 *B*가 주어졌을 때 `git merge-base A B`는 부모 관계를 통해 *A*와 *B* 모두에서 도달 가능한 커밋을 출력합니다.

예를 들어 다음과 같은 구조에서

```text
         o---o---o---B
        /
---o---1---o---o---o---A
```

*A*와 *B* 사이의 병합 기준은 *1*입니다.

세 커밋 *A*, *B*, *C*가 주어졌을 때 `git merge-base A B C`는 *A*와 가상의 커밋 *M* 사이의 병합 기준을 계산합니다. *M*은 *B*와 *C*를 병합한 것입니다. 예를 들어 다음과 같은 구조에서

```text
       o---o---o---o---C
      /
     /   o---o---o---B
    /   /
---2---1---o---o---o---A
```

`git merge-base A B C`의 결과는 *1*입니다. *B*와 *C* 사이의 병합 커밋 *M*이 있는 동등한 구조는 다음과 같고,

```text
       o---o---o---o---o
      /                 \
     /   o---o---o---o---M
    /   /
---2---1---o---o---o---A
```

`git merge-base A M`의 결과는 *1*이기 때문입니다. 커밋 *2*도 *A*와 *M*의 공통 조상이지만, *2*는 *1*의 조상이므로 *1*이 더 좋은 공통 조상입니다. 따라서 *2*는 병합 기준이 아닙니다.

`git merge-base --octopus A B C`의 결과는 *2*입니다. *2*가 모든 커밋의 최선의 공통 조상이기 때문입니다.

이력에 교차 병합(criss-cross merge)이 있으면 두 커밋에 *최선의* 공통 조상이 둘 이상 있을 수 있습니다. 예를 들어 다음과 같은 구조에서

```text
---1---o---A
    \ /
     X
    / \
---2---o---o---B
```

*1*과 *2*는 모두 A와 B의 병합 기준입니다. 어느 쪽도 다른 쪽보다 더 좋지 않습니다(둘 다 *최선의* 병합 기준입니다). `--all` 옵션을 지정하지 않으면 최선의 병합 기준 중 어느 것이 출력되는지는 명시되어 있지 않습니다.

두 커밋 A와 B 사이의 "fast-forward 여부"를 확인하는 일반적인 관용구는, 적어도 과거에는, A와 B의 병합 기준을 계산하여 A와 같은지 확인하는 것이었습니다. 같다면 A는 B의 조상입니다. 오래된 스크립트에서 이 관용구가 자주 사용되는 것을 볼 수 있습니다.

```text
A=$(git rev-parse --verify A)
if test "$A" = "$(git merge-base A B)"
then
        ... A is an ancestor of B ...
fi
```

최신 git에서는 대신 다음과 같이

```text
if git merge-base --is-ancestor A B
then
        ... A is an ancestor of B ...
fi
```

더 직접적으로 표현할 수 있습니다.

## 분기점 모드에 대한 논의

`git switch -c topic origin/master`로 만든 `topic` 브랜치에서 작업한 뒤, 원격 추적 브랜치 `origin/master`의 이력이 되감겨 다시 만들어지면서 다음과 같은 모양의 이력이 되었을 수 있습니다.

```text
                 o---B2
                /
---o---o---B1--o---o---o---B (origin/master)
        \
         B0
          \
           D0---D1---D (topic)
```

여기서 `origin/master`는 과거에 커밋 B0, B1, B2를 가리켰고 지금은 B를 가리킵니다. `topic` 브랜치는 `origin/master`가 B0에 있을 때 그 위에서 시작되었으며, 그 위에 커밋 세 개 D0, D1, D를 만들었습니다. 이제 토픽에서 한 작업을 갱신된 origin/master 위로 리베이스하려 한다고 가정해 보겠습니다.

이 경우 `git merge-base origin/master topic`은 위 그림에서 B0의 부모를 반환하지만, B0^..D는 B 위에 다시 적용하려는 커밋 범위가 **아닙니다**(여기에는 직접 작성한 것이 아닌 B0가 포함됩니다. B0는 상대편이 브랜치 끝을 B0에서 B1으로 옮기면서 버린 커밋입니다).

`git merge-base --fork-point origin/master topic`은 이러한 경우를 돕기 위해 설계되었습니다. 토픽 브랜치가 어느 커밋 위에 만들어졌는지 확인하기 위해 B뿐 아니라 B0, B1, B2(즉, 저장소의 reflog가 알고 있는 원격 추적 브랜치의 이전 끝)도 고려하여 B0를 찾아냅니다. 따라서 상대편이 나중에 버린 커밋을 제외하고 토픽의 커밋만 다시 적용할 수 있습니다.

따라서

```text
$ fork_point=$(git merge-base --fork-point origin/master topic)
```

은 B0를 찾아내고,

```text
$ git rebase --onto origin/master $fork_point topic
```

은 D0, D1, D를 B 위에 다시 적용하여 다음과 같은 모양의 새 이력을 만듭니다.

```text
                 o---B2
                /
---o---o---B1--o---o---o---B (origin/master)
        \                   \
         B0                  D0'--D1'--D' (topic - updated)
          \
           D0---D1---D (topic - old)
```

주의할 점은 저장소의 오래된 reflog 항목이 `git gc`로 만료될 수 있다는 것입니다. B0가 원격 추적 브랜치 `origin/master`의 reflog에 더 이상 나타나지 않으면 `--fork-point` 모드는 당연히 B0를 찾을 수 없으므로 실패하며, 임의의 쓸모없는 결과(예: `--fork-point` 옵션 없이 같은 명령을 실행했을 때 나오는 B0의 부모)를 내놓지 않습니다.

또한 `--fork-point` 모드에 사용하는 원격 추적 브랜치는 토픽이 그 끝에서 갈라져 나온 브랜치여야 합니다. 끝보다 오래된 커밋에서 갈라져 나왔다면 이 모드는 분기점을 찾지 못합니다(위의 예시 이력에서 B0가 존재하지 않았고, origin/master가 B1에서 시작하여 B2로, 다시 B로 옮겨 갔으며, origin/master가 B1일 때 origin/master^에서 토픽을 갈라냈다고 상상해 보세요. 이력의 모양은 B0가 없다는 점을 빼면 위와 같고 `git merge-base origin/master topic`은 B1의 부모를 올바르게 찾아냅니다. 그러나 이 커밋은 origin/master의 끝이었던 적이 있는 커밋이 아니므로 `--fork-point` 모드는 찾지 못합니다).

## 함께 보기

[git-rev-list(1)](git-rev-list.md), [git-show-branch(1)](git-show-branch.md), [git-merge(1)](git-merge.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
