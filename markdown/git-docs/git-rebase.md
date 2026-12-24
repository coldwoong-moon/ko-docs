<!-- 원문: https://git-scm.com/docs/git-rebase | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-rebase(1)

## 이름

git-rebase - 커밋을 다른 기반 끝 위에 다시 적용하기

## 개요

```text
git rebase [-i | --interactive] [<options>] [--exec <cmd>]
        [--onto <newbase> | --keep-base] [<upstream> [<branch>]]
git rebase [-i | --interactive] [<options>] [--exec <cmd>] [--onto <newbase>]
        --root [<branch>]
git rebase (--continue|--skip|--abort|--quit|--edit-todo|--show-current-patch)
```

## 설명

일련의 커밋을 다른 시작점으로 옮겨 심습니다. `git rebase`를 사용하여 커밋의 순서를 바꾸거나 커밋을 합칠 수도 있습니다. 방법은 아래의 [대화형 모드](#INTERACTIVE_MODE)를 참고하세요.

예를 들어 다음 이력에서 `topic` 브랜치에서 작업해 왔고, `master` 브랜치에서 이루어진 작업을 "따라잡고" 싶다고 가정해 보겠습니다.

```text
          A---B---C topic
         /
    D---E---F---G master
```

`master`에서 갈라진 이후 `topic`에 만든 커밋(즉 A, B, C)을 현재 `master` 위로 옮겨 심으려고 합니다. `topic` 브랜치를 체크아웃한 상태에서 `git rebase master`를 실행하면 됩니다. 다른 브랜치에 있으면서 `topic`을 리베이스하려면, `git checkout topic` &amp;&amp; `git rebase master`의 단축 명령인 `git rebase master topic`을 사용합니다.

```text
                  A'--B'--C' topic
                 /
    D---E---F---G master
```

이 과정에서 병합 충돌이 발생하면 `git rebase`는 문제가 있는 첫 커밋에서 멈추고 충돌 표시를 남깁니다. 이런 일이 발생하면 다음 중 하나를 할 수 있습니다.

1. 충돌을 해결합니다. 모든 충돌을 해결한 뒤 다음 명령으로 리베이스 과정을 계속할 수 있습니다.

    ```text
    git rebase --continue
    ```

2. 다음 명령으로 `git rebase`를 중단하고 브랜치를 원래 상태로 되돌립니다.

    ```text
    git rebase --abort
    ```

3. 다음 명령으로 병합 충돌을 일으킨 커밋을 건너뜁니다.

    ```text
    git rebase --skip
    ```

병합 충돌을 처리하는 전체 안내는 [gitmergeconflicts(7)](gitmergeconflicts.md)(또는 `git help mergeconflicts`)를 참고하세요.

리베이스할 기반인 `<upstream>`을 지정하지 않으면 `branch.<name>.remote`와 `branch.<name>.merge` 옵션에 구성된 업스트림을 사용하며(자세한 내용은 [git-config(1)](git-config.md) 참고) `--fork-point` 옵션이 지정된 것으로 간주합니다. 현재 어떤 브랜치에도 있지 않거나 현재 브랜치에 구성된 업스트림이 없으면 리베이스가 중단됩니다.

다음은 `git rebase <upstream>`이 하는 일을 단순화한 설명입니다.

1. 현재 브랜치가 `<upstream>`에서 갈라진 이후의 커밋 중, `<upstream>`에 동등한 커밋이 없는 모든 커밋의 목록을 만듭니다.
2. `git checkout --detach <upstream>`에 해당하는 작업으로 `<upstream>`을 체크아웃합니다.
3. 커밋을 순서대로 하나씩 다시 적용합니다. 이는 각 커밋에 대해 `git cherry-pick <commit>`을 실행하는 것과 비슷합니다. 병합을 처리하는 방법은 [병합 리베이스하기](#REBASING_MERGES)를 참고하세요.
4. `git checkout -B <branch>`에 해당하는 작업으로 브랜치가 최종 커밋을 가리키도록 업데이트합니다.

!!! note "Note"

    리베이스를 시작할 때 `ORIG_HEAD`는 리베이스할 브랜치의 끝 커밋을 가리키도록 설정됩니다. 하지만 리베이스 중에 `ORIG_HEAD`를 바꾸는 다른 명령(`git reset` 등)을 사용하면, 리베이스가 끝났을 때도 `ORIG_HEAD`가 여전히 그 커밋을 가리킨다고 보장할 수 없습니다. 다만 이전 브랜치의 끝은 현재 브랜치의 reflog를 사용해 접근할 수 있습니다(즉, `@{1}`. [gitrevisions(7)](gitrevisions.md) 참고).

## --onto로 토픽 브랜치 옮겨 심기 {#TRANSPLANTING}

다음은 `rebase --onto`를 사용하여 한 브랜치를 기반으로 하는 토픽 브랜치를 다른 브랜치로 옮겨 심어, 후자의 브랜치에서 토픽 브랜치를 갈라 낸 것처럼 만드는 방법입니다.

먼저 *topic*이 *next* 브랜치를 기반으로 한다고 가정하겠습니다. 예를 들어 *topic*에서 개발한 기능이 *next*에 있는 어떤 기능에 의존하는 경우입니다.

```text
    o---o---o---o---o  master
         \
          o---o---o---o---o  next
                           \
                            o---o---o  topic
```

*topic*을 *master* 브랜치에서 갈라진 것으로 만들고자 합니다. 예를 들어 *topic*이 의존하는 기능이 더 안정적인 *master* 브랜치에 병합되었기 때문입니다. 트리는 다음과 같은 모습이어야 합니다.

```text
    o---o---o---o---o  master
        |            \
        |             o'--o'--o'  topic
         \
          o---o---o---o---o  next
```

다음 명령으로 이렇게 만들 수 있습니다.

```text
git rebase --onto master next topic
```

--onto 옵션의 또 다른 예는 브랜치의 일부를 리베이스하는 것입니다. 다음과 같은 상황에서

```text
                            H---I---J topicB
                           /
                  E---F---G  topicA
                 /
    A---B---C---D  master
```

다음 명령을 실행하면

```text
git rebase --onto master topicA topicB
```

다음과 같은 결과가 됩니다.

```text
                 H'--I'--J'  topicB
                /
                | E---F---G  topicA
                |/
    A---B---C---D  master
```

이는 topicB가 topicA에 의존하지 않을 때 유용합니다.

리베이스로 커밋 범위를 제거할 수도 있습니다. 다음과 같은 상황에서

```text
    E---F---G---H---I---J  topicA
```

다음 명령을 실행하면

```text
git rebase --onto topicA~5 topicA~3 topicA
```

커밋 F와 G가 제거되는 결과가 됩니다.

```text
    E---H'---I'---J'  topicA
```

이는 F와 G에 어떤 결함이 있거나 topicA의 일부가 되어서는 안 될 때 유용합니다. `--onto`의 인수와 `<upstream>` 매개변수는 유효한 commit-ish라면 무엇이든 될 수 있다는 점에 유의하세요.

## 모드 옵션

이 절의 옵션은 서로를 포함하여 다른 어떤 옵션과도 함께 사용할 수 없습니다.

`--continue`

:   병합 충돌을 해결한 뒤 리베이스 과정을 다시 시작합니다.

`--skip`

:   현재 패치를 건너뛰고 리베이스 과정을 다시 시작합니다.

`--abort`

:   리베이스 작업을 중단하고 HEAD를 원래 브랜치로 재설정합니다. 리베이스 작업을 시작할 때 `<branch>`를 지정했다면 `HEAD`는 `<branch>`로 재설정됩니다. 그렇지 않으면 `HEAD`는 리베이스 작업을 시작했을 때의 위치로 재설정됩니다.

`--quit`

:   리베이스 작업을 중단하지만 `HEAD`를 원래 브랜치로 재설정하지 않습니다. 그 결과 인덱스와 작업 트리도 변경되지 않은 채로 남습니다. `--autostash`로 임시 스태시 항목이 만들어졌다면 스태시 목록에 저장됩니다.

`--edit-todo`

:   대화형 리베이스 중에 할 일 목록(todo list)을 편집합니다.

`--show-current-patch`

:   대화형 리베이스 중이거나 충돌 때문에 리베이스가 멈췄을 때 현재 패치를 보여줍니다. 이는 `git show REBASE_HEAD`와 동일합니다.

## 옵션

--onto &lt;newbase&gt;

:   새 커밋을 만들 시작점입니다. `--onto` 옵션을 지정하지 않으면 시작점은 `<upstream>`입니다. 기존 브랜치 이름뿐 아니라 유효한 커밋이라면 무엇이든 될 수 있습니다.

    특별한 경우로, 병합 기준(merge base)이 정확히 하나 있으면 A와 B의 병합 기준을 줄여서 "A...B"로 쓸 수 있습니다. A와 B 중 최대 하나를 생략할 수 있으며, 생략하면 기본값은 HEAD입니다.

    아래의 호환되지 않는 옵션도 참고하세요.

예시는 위의 [--onto로 토픽 브랜치 옮겨 심기](#TRANSPLANTING)를 참고하세요.

`--keep-base`

:   새 커밋을 만들 시작점을 `<upstream>`과 `<branch>`의 병합 기준으로 설정합니다. `git rebase --keep-base <upstream> <branch>`를 실행하는 것은 `git rebase --reapply-cherry-picks --no-fork-point --onto <upstream>...<branch> <upstream> <branch>`를 실행하는 것과 동일합니다.

    이 옵션은 업스트림 브랜치 위에서 기능을 개발하는 경우에 유용합니다. 기능을 작업하는 동안 업스트림 브랜치가 전진할 수 있으며, 업스트림 위로 계속 리베이스하는 것보다 기반 커밋을 그대로 유지하는 것이 나을 수 있습니다. 기반 커밋이 바뀌지 않으므로, 이 옵션은 커밋을 잃지 않도록 `--reapply-cherry-picks`를 포함합니다.

    이 옵션과 `--fork-point`는 모두 `<upstream>`과 `<branch>` 사이의 병합 기준을 찾지만, 이 옵션은 병합 기준을 새 커밋을 만들 *시작점*으로 사용하는 반면, `--fork-point`는 병합 기준을 리베이스할 *커밋 집합*을 결정하는 데 사용합니다.

    아래의 [호환되지 않는 옵션](#INCOMPATIBLE_OPTIONS)도 참고하세요.

`<upstream>`

:   비교할 업스트림 브랜치입니다. 기존 브랜치 이름뿐 아니라 유효한 커밋이라면 무엇이든 될 수 있습니다. 기본값은 현재 브랜치에 구성된 업스트림입니다.

`<branch>`

:   작업 브랜치입니다. 기본값은 `HEAD`입니다.

`--apply`

:   적용(applying) 전략을 사용하여 리베이스합니다(내부적으로 `git-am`을 호출합니다). merge 백엔드가 apply 백엔드가 하는 모든 일을 처리하게 되면, 이 옵션은 향후 아무 일도 하지 않는 옵션이 될 수 있습니다.

    아래의 [호환되지 않는 옵션](#INCOMPATIBLE_OPTIONS)도 참고하세요.

`--empty=(drop|keep|stop)`

:   처음에는 비어 있지 않고 업스트림 커밋의 깨끗한 체리픽도 아니지만, (이미 업스트림에 있는 변경 사항의 부분 집합을 포함하고 있어서) 리베이스 후에 비게 되는 커밋을 처리하는 방법입니다.

    `drop`

    :   커밋을 버립니다. 이것이 기본 동작입니다.

    `keep`

    :   커밋을 유지합니다. `--exec`를 지정하면 `-i`/`--interactive`도 지정하지 않는 한 이 옵션이 암시됩니다.

    `stop`
    `ask`

    :   커밋이 적용될 때 리베이스를 멈추어, 커밋을 버릴지, 파일을 더 편집할지, 아니면 빈 변경 사항을 그대로 커밋할지 선택할 수 있게 합니다. `-i`/`--interactive`를 지정하면 이 옵션이 암시됩니다. `ask`는 사용 중단된 `stop`의 동의어입니다.

    처음부터 비어 있는 커밋은 유지되며(`--no-keep-empty`를 지정한 경우 제외), (`git log --cherry-mark` ...로 판별되는) 깨끗한 체리픽인 커밋은 예비 단계에서 감지되어 버려진다는(`--reapply-cherry-picks` 또는 `--keep-base`를 전달한 경우 제외) 점에 유의하세요.

    아래의 [호환되지 않는 옵션](#INCOMPATIBLE_OPTIONS)도 참고하세요.

`--no-keep-empty`
`--keep-empty`

:   리베이스 전에 처음부터 비어 있는(즉 부모와 비교하여 아무것도 바꾸지 않는) 커밋을 결과에 유지하지 않습니다. 기본값은 처음부터 비어 있는 커밋을 유지하는 것입니다. 그러한 커밋을 만들려면 `git commit`에 재정의 플래그 `--allow-empty`를 전달해야 하므로, 이는 사용자가 매우 의도적으로 그러한 커밋을 만들었고 따라서 유지하고 싶어 한다는 뜻이기 때문입니다.

    대화형 리베이스를 시작하여 원하지 않는 커밋에 해당하는 줄을 제거하기만 하면 처음부터 비어 있는 커밋을 없앨 수 있으므로, 이 플래그를 사용할 일은 아마 드물 것입니다. 이 플래그는 외부 도구가 빈 커밋을 많이 생성하여 이를 모두 제거하려는 경우 등을 위한 편리한 지름길로 존재합니다.

    처음에는 비어 있지 않지만 리베이스 후에 비게 되는 커밋에 대해서는 `--empty` 플래그를 참고하세요.

    아래의 [호환되지 않는 옵션](#INCOMPATIBLE_OPTIONS)도 참고하세요.

`--reapply-cherry-picks`
`--no-reapply-cherry-picks`

:   업스트림 커밋의 깨끗한 체리픽을 미리 버리는 대신 모두 다시 적용합니다. (이미 업스트림에 있는 변경 사항의 부분 집합을 포함하고 있어서 리베이스 후에 이 커밋들이 비게 되면, 그 처리 방식은 `--empty` 플래그로 제어됩니다.)

    `--keep-base`가 없으면(또는 `--no-reapply-cherry-picks`를 지정하면) 이 커밋들은 자동으로 버려집니다. 이를 위해서는 모든 업스트림 커밋을 읽어야 하므로, 읽어야 할 업스트림 커밋이 많은 저장소에서는 비용이 클 수 있습니다. *merge* 백엔드를 사용할 때는 버려진 커밋마다 경고가 표시됩니다(`--quiet`를 지정한 경우 제외). `advice.skippedCherryPicks`를 false로 설정하지 않으면 조언도 표시됩니다([git-config(1)](git-config.md) 참고).

    `--reapply-cherry-picks`를 사용하면 리베이스가 모든 업스트림 커밋을 읽지 않아도 되므로 성능이 향상될 수 있습니다.

    아래의 [호환되지 않는 옵션](#INCOMPATIBLE_OPTIONS)도 참고하세요.

`--allow-empty-message`

:   아무 일도 하지 않습니다. 과거에는 메시지가 비어 있는 커밋을 리베이스하면 실패했으며, 이 옵션은 그 동작을 재정의하여 메시지가 비어 있는 커밋을 리베이스할 수 있게 했습니다. 이제는 메시지가 비어 있는 커밋이 있어도 리베이스가 멈추지 않습니다.

`-m`
`--merge`

:   병합(merging) 전략을 사용하여 리베이스합니다(기본값).

    리베이스 병합은 작업 브랜치의 각 커밋을 `<upstream>` 브랜치 위에 다시 적용하는 방식으로 동작한다는 점에 유의하세요. 이 때문에 병합 충돌이 발생하면, *ours*로 보고되는 쪽은 `<upstream>`에서 시작하여 지금까지 리베이스된 시리즈이고, *theirs*는 작업 브랜치입니다. 다시 말해 양쪽이 서로 뒤바뀝니다.

    아래의 [호환되지 않는 옵션](#INCOMPATIBLE_OPTIONS)도 참고하세요.

-s &lt;strategy&gt;
`--strategy=<strategy>`

:   기본값인 `ort` 대신 지정한 병합 전략을 사용합니다. 이 옵션은 `--merge`를 암시합니다.

    `git rebase`는 지정한 전략을 사용하여 작업 브랜치의 각 커밋을 `<upstream>` 브랜치 위에 다시 적용하므로, `ours` 전략을 사용하면 단순히 `<branch>`의 모든 패치를 비우게 되어 거의 의미가 없습니다.

    아래의 [호환되지 않는 옵션](#INCOMPATIBLE_OPTIONS)도 참고하세요.

-X &lt;strategy-option&gt;
`--strategy-option=<strategy-option>`

:   &lt;strategy-option&gt;을 병합 전략에 그대로 전달합니다. 이 옵션은 `--merge`를 암시하며, 전략을 지정하지 않았다면 `-s ort`도 암시합니다. 위에서 `-m` 옵션에 대해 언급한 것처럼 *ours*와 *theirs*가 뒤바뀐다는 점에 유의하세요.

    아래의 [호환되지 않는 옵션](#INCOMPATIBLE_OPTIONS)도 참고하세요.

`--rerere-autoupdate`
`--no-rerere-autoupdate`

:   rerere 메커니즘이 현재 충돌에 기록된 해결 방법을 재사용하여 작업 트리의 파일을 업데이트한 후, 해결 결과로 인덱스도 업데이트하도록 허용합니다. `--no-rerere-autoupdate`는 별도의 [git-add(1)](git-add.md)로 결과를 인덱스에 커밋하기 전에 [git-rerere(1)](git-rerere.md)가 한 일을 다시 확인하고 잠재적인 잘못된 병합을 찾아내는 좋은 방법입니다.

`-S[<keyid>]`
`--gpg-sign[=<keyid>]`
`--no-gpg-sign`

:   커밋에 GPG 서명을 합니다. `keyid` 인수는 선택 사항이며 기본값은 커미터 신원입니다. 지정하는 경우 공백 없이 옵션에 붙여 써야 합니다. `--no-gpg-sign`은 `commit.gpgSign` 구성 변수와 앞에 나온 `--gpg-sign`을 모두 무효화하는 데 유용합니다.

`-q`
`--quiet`

:   조용히 동작합니다. `--no-stat`을 암시합니다.

`-v`
`--verbose`

:   자세한 내용을 출력합니다. `--stat`을 암시합니다.

`--stat`

:   마지막 리베이스 이후 업스트림에서 변경된 내용의 diffstat을 표시합니다. diffstat은 구성 옵션 rebase.stat으로도 제어됩니다.

`-n`
`--no-stat`

:   리베이스 과정에서 diffstat을 표시하지 않습니다.

`--no-verify`

:   이 옵션은 pre-rebase 훅을 건너뜁니다. [githooks(5)](githooks.md)도 참고하세요.

`--verify`

:   pre-rebase 훅의 실행을 허용하며, 이것이 기본값입니다. 이 옵션은 `--no-verify`를 재정의하는 데 사용할 수 있습니다. [githooks(5)](githooks.md)도 참고하세요.

`-C<n>`

:   각 변경의 앞뒤에서 주변 컨텍스트가 최소 `<n>`줄 일치하는지 확인합니다. 주변 컨텍스트가 그보다 적으면 모두 일치해야 합니다. 기본적으로 컨텍스트는 무시되지 않습니다. `--apply`를 암시합니다.

    아래의 [호환되지 않는 옵션](#INCOMPATIBLE_OPTIONS)도 참고하세요.

`--no-ff`
`--force-rebase`
`-f`

:   변경되지 않은 커밋을 fast-forward로 넘어가는 대신, 리베이스되는 모든 커밋을 개별적으로 다시 적용합니다. 이렇게 하면 리베이스된 브랜치의 전체 이력이 새 커밋으로 구성됩니다.

    이 옵션은 토픽 브랜치를 새 커밋으로 다시 만들어 "되돌리기를 되돌릴" 필요 없이 다시 성공적으로 병합할 수 있게 하므로, 토픽 브랜치 병합을 되돌린 뒤에 유용할 수 있습니다(자세한 내용은 [revert-a-faulty-merge How-To](https://github.com/git/git/blob/v2.98.0/Documentation/howto/revert-a-faulty-merge.adoc) 참고).

`--fork-point`
`--no-fork-point`

:   `<branch>`가 도입한 커밋을 계산할 때, reflog를 사용하여 `<upstream>`과 `<branch>` 사이의 더 나은 공통 조상을 찾습니다.

    `--fork-point`가 활성화되면, 리베이스할 커밋 집합을 계산할 때 `<upstream>` 대신 *fork_point*를 사용합니다. 여기서 *fork_point*는 `git merge-base --fork-point <upstream> <branch>` 명령([git-merge-base(1)](git-merge-base.md) 참고)의 결과입니다. *fork_point*가 비어 있으면 `<upstream>`을 대신 사용합니다.

    명령줄에 `<upstream>`이나 `--keep-base`를 지정하면 기본값은 `--no-fork-point`이고, 그렇지 않으면 기본값은 `--fork-point`입니다. [git-config(1)](git-config.md)의 `rebase.forkpoint`도 참고하세요.

    브랜치가 `<upstream>`을 기반으로 했지만 `<upstream>`이 되감겨서 브랜치에 버려진 커밋이 포함되어 있으면, 이 옵션을 `--keep-base`와 함께 사용하여 브랜치에서 그 커밋들을 버릴 수 있습니다.

    아래의 [호환되지 않는 옵션](#INCOMPATIBLE_OPTIONS)도 참고하세요.

`--ignore-whitespace`

:   차이를 조정하려고 할 때 공백 차이를 무시합니다. 현재 각 백엔드는 이 동작을 근사적으로 구현합니다.

    apply 백엔드

    :   패치를 적용할 때 컨텍스트 줄의 공백 변경을 무시합니다. 안타깝게도 이는 패치로 대체되는 "이전" 줄이 기존 파일과 공백만 다르면, 패치가 성공적으로 적용되는 대신 병합 충돌이 발생한다는 뜻입니다.

    merge 백엔드

    :   병합할 때 공백만 변경된 줄을 변경되지 않은 것으로 취급합니다. 안타깝게도 이는 공백만 수정하려고 한 패치 헝크가, 다른 쪽에 충돌하는 변경 사항이 없더라도 버려진다는 뜻입니다.

`--whitespace=<option>`

:   이 플래그는 패치를 적용하는 `git apply` 프로그램([git-apply(1)](git-apply.md) 참고)에 전달됩니다. `--apply`를 암시합니다.

    아래의 [호환되지 않는 옵션](#INCOMPATIBLE_OPTIONS)도 참고하세요.

`--committer-date-is-author-date`

:   커미터 날짜로 현재 시각을 사용하는 대신, 리베이스되는 커밋의 작성자 날짜를 커미터 날짜로 사용합니다. 이 옵션은 `--force-rebase`를 암시합니다.

    !!! warning "Warning"

        이력 탐색 장치는 커밋의 타임스탬프가 감소하지 않는다고 가정합니다. 이 옵션이 정말로 필요한지 고려해야 합니다. 그런 다음, 적용하는 커밋 중 (작성자 날짜 기준으로) 가장 오래된 커밋보다 (커밋 날짜 기준으로) 더 오래된 기반 커밋 위에 커밋을 리베이스할 때에만 이 옵션으로 커미터 날짜를 재정의해야 합니다.

`--ignore-date`
`--reset-author-date`

:   원래 커밋의 작성자 날짜를 사용하는 대신, 현재 시각을 리베이스된 커밋의 작성자 날짜로 사용합니다. 이 옵션은 `--force-rebase`를 암시합니다.

`--signoff`

:   리베이스된 모든 커밋에 `Signed-off-by` 트레일러를 추가합니다. `--interactive`를 지정하면 pick, edit, reword로 표시된 커밋에만 트레일러가 추가된다는 점에 유의하세요.

`--trailer=<trailer>`

:   [git-interpret-trailers(1)](git-interpret-trailers.md)를 통해 처리된 지정한 트레일러를, 리베이스된 모든 커밋 메시지에 덧붙입니다. 이 옵션은 `--force-rebase`를 암시합니다.

    아래의 호환되지 않는 옵션도 참고하세요.

`-i`
`--interactive`

:   리베이스하려는 커밋의 목록을 만듭니다. 리베이스하기 전에 사용자가 그 목록을 편집할 수 있게 합니다. 이 모드는 커밋을 나누는 데에도 사용할 수 있습니다(아래의 [커밋 나누기](#SPLITTING_COMMITS) 참고).

    커밋 목록 형식은 구성 옵션 rebase.instructionFormat을 설정하여 변경할 수 있습니다. 사용자 지정 지시 형식에는 커밋 해시가 자동으로 앞에 붙습니다.

    아래의 [호환되지 않는 옵션](#INCOMPATIBLE_OPTIONS)도 참고하세요.

`-r`
`--rebase-merges[=(rebase-cousins|no-rebase-cousins)]`
`--no-rebase-merges`

:   기본적으로 리베이스는 할 일 목록에서 병합 커밋을 단순히 버리고, 리베이스된 커밋을 하나의 선형 브랜치에 넣습니다. `--rebase-merges`를 사용하면 대신 병합 커밋을 다시 만들어, 리베이스할 커밋 안의 브랜치 구조를 보존하려고 합니다. 이 병합 커밋에서 해결한 병합 충돌이나 수동 수정은 직접 다시 해결하거나 적용해야 합니다. `--no-rebase-merges`는 `rebase.rebaseMerges` 구성 옵션과 앞서 지정한 `--rebase-merges`를 모두 무효로 하는 데 사용할 수 있습니다.

    병합을 리베이스할 때는 `rebase-cousins`와 `no-rebase-cousins` 두 가지 모드가 있습니다. 모드를 지정하지 않으면 기본값은 `no-rebase-cousins`입니다. `no-rebase-cousins` 모드에서는 `<upstream>`을 직접 조상으로 갖지 않는 커밋이 원래의 분기점을 유지합니다. 즉 [git-log(1)](git-log.md)의 `--ancestry-path` 옵션으로 제외되는 커밋은 기본적으로 원래의 조상 관계를 유지합니다. `rebase-cousins` 모드에서는 그러한 커밋이 대신 `<upstream>`(또는 지정한 경우 `<onto>`) 위로 리베이스됩니다.

    현재는 `ort` 병합 전략을 사용해서만 병합 커밋을 다시 만들 수 있습니다. 다른 병합 전략은 명시적인 `exec git merge -s <strategy>` [...] 명령을 통해서만 사용할 수 있습니다.

    아래의 [병합 리베이스하기](#REBASING_MERGES)와 [호환되지 않는 옵션](#INCOMPATIBLE_OPTIONS)도 참고하세요.

-x &lt;cmd&gt;
--exec &lt;cmd&gt;

:   최종 이력에서 커밋을 만드는 각 줄 뒤에 "exec &lt;cmd&gt;"를 덧붙입니다. `<cmd>`는 하나 이상의 셸 명령으로 해석됩니다. 명령이 실패하면 종료 코드 1로 리베이스가 중단됩니다.

    하나의 `--exec`에 여러 명령을 넣어 여러 명령을 실행할 수 있습니다.

    ```text
    git rebase -i --exec "cmd1 && cmd2 && ..."
    ```

    또는 `--exec`를 둘 이상 지정할 수도 있습니다.

    ```text
    git rebase -i --exec "cmd1" --exec "cmd2" --exec ...
    ```

    `--autosquash`를 사용하면 중간 커밋에는 `exec` 줄이 덧붙지 않고, 각 squash/fixup 시리즈의 끝에만 나타납니다.

    이 옵션은 내부적으로 `--interactive` 장치를 사용하지만, `--interactive`를 명시하지 않고도 실행할 수 있습니다.

    아래의 [호환되지 않는 옵션](#INCOMPATIBLE_OPTIONS)도 참고하세요.

`--root`

:   `<upstream>`으로 제한하는 대신, `<branch>`에서 도달 가능한 모든 커밋을 리베이스합니다. 이를 통해 브랜치의 루트 커밋을 리베이스할 수 있습니다.

    아래의 [호환되지 않는 옵션](#INCOMPATIBLE_OPTIONS)도 참고하세요.

`--autosquash`
`--no-autosquash`

:   특별한 형식의 메시지를 가진 커밋을, 리베이스되는 이전 커밋에 자동으로 스쿼시합니다. 커밋 메시지가 "squash! ", "fixup! " 또는 "amend! "로 시작하면 제목의 나머지 부분을 커밋 지정자로 간주하며, 이 지정자가 이전 커밋의 제목이나 해시와 일치하면 그 커밋과 일치하는 것으로 봅니다. 완전히 일치하는 커밋이 없으면 지정자와 커밋 제목의 시작 부분이 일치하는지를 고려합니다.

    리베이스 할 일 목록에서 squash, fixup, amend 커밋의 동작은 `pick`에서 각각 `squash`, `fixup`, `fixup -C`로 바뀌며, 수정 대상 커밋 바로 뒤로 이동합니다. `--interactive` 옵션을 사용하면 진행하기 전에 할 일 목록을 검토하고 편집할 수 있습니다.

    스쿼시 표시가 있는 커밋을 만드는 권장 방법은 [git-commit(1)](git-commit.md)의 `--squash`, `--fixup`, `--fixup=amend:` 또는 `--fixup=reword:` 옵션을 사용하는 것입니다. 이 옵션들은 대상 커밋을 인수로 받아 새 커밋의 제목을 자동으로 채웁니다.

    구성 변수 `rebase.autoSquash`를 true로 설정하면 대화형 리베이스에서 자동 스쿼시가 기본적으로 활성화됩니다. `--no-autosquash` 옵션을 사용하여 그 설정을 재정의할 수 있습니다.

    아래의 [호환되지 않는 옵션](#INCOMPATIBLE_OPTIONS)도 참고하세요.

`--autostash`
`--no-autostash`

:   작업을 시작하기 전에 임시 스태시 항목을 자동으로 만들고, 작업이 끝난 뒤에 적용합니다. 즉 변경 사항이 남아 있는(dirty) 워크트리에서도 리베이스를 실행할 수 있습니다. 하지만 주의해서 사용하세요. 성공적인 리베이스 후 마지막에 스태시를 적용할 때 까다로운 충돌이 발생할 수 있습니다.

`--reschedule-failed-exec`
`--no-reschedule-failed-exec`

:   실패한 `exec` 명령을 자동으로 다시 예약합니다. 이 옵션은 대화형 모드에서만(또는 `--exec` 옵션을 제공했을 때만) 의미가 있습니다.

    이 옵션은 리베이스가 시작되면 적용됩니다. 처음 실행한 `git rebase`에 제공한 명령줄 옵션, `rebase.rescheduleFailedExec` 구성([git-config(1)](git-config.md) 또는 아래의 ["구성"](#CONFIGURATION) 참고) 순으로 결정되고, 둘 다 없으면 기본값은 false이며, 결정된 값은 리베이스 전체에 걸쳐 유지됩니다.

    리베이스 전체에 걸쳐 이 옵션을 기록하는 것은 편의 기능입니다. 그렇지 않으면 시작할 때 명시한 `--no-reschedule-failed-exec`가, `git rebase --continue`를 호출할 때 `rebase.rescheduleFailedExec=true` 구성이 있으면 재정의될 것입니다. 현재는 `git rebase --continue`에 `--[no-]reschedule-failed-exec`를 전달할 수 없습니다.

`--update-refs`
`--no-update-refs`

:   리베이스되는 커밋을 가리키는 모든 브랜치를 자동으로 강제 업데이트합니다. 워크트리에 체크아웃된 브랜치는 이 방식으로 업데이트되지 않습니다.

    구성 변수 `rebase.updateRefs`가 설정되어 있으면, 이 옵션을 사용하여 그 설정을 재정의하고 비활성화할 수 있습니다.

    아래의 [호환되지 않는 옵션](#INCOMPATIBLE_OPTIONS)도 참고하세요.

## 호환되지 않는 옵션 {#INCOMPATIBLE_OPTIONS}

다음 옵션은

- --apply
- --whitespace
- -C

다음 옵션과 호환되지 않습니다.

- --merge
- --strategy
- --strategy-option
- --autosquash
- --rebase-merges
- --interactive
- --exec
- --no-keep-empty
- --empty=
- --keep-base 없이 사용할 때의 --[no-]reapply-cherry-picks
- --update-refs
- --onto 없이 사용할 때의 --root
- --trailer

또한 다음 옵션 쌍은 서로 호환되지 않습니다.

- --keep-base와 --onto
- --keep-base와 --root
- --fork-point와 --root

## 동작 차이

`git rebase`에는 *apply*와 *merge*라는 두 가지 주요 백엔드가 있습니다. (*apply* 백엔드는 과거에 *am* 백엔드로 불렸지만, 이 이름이 명사가 아니라 동사처럼 보여 혼란을 일으켰습니다. 또한 *merge* 백엔드는 과거에 interactive 백엔드로 불렸지만, 지금은 비대화형인 경우에도 사용됩니다. 둘 다 각각의 토대가 되는 하위 수준 기능을 기준으로 이름을 바꾸었습니다.) 두 백엔드의 동작에는 몇 가지 미묘한 차이가 있습니다.

### 빈 커밋

안타깝게도 *apply* 백엔드는 의도적인 빈 커밋, 즉 처음부터 비어 있던 커밋을 버립니다. 다만 실제로 이런 커밋은 드뭅니다. 또한 비게 되는 커밋도 버리며, 이 동작을 제어하는 옵션이 없습니다.

*merge* 백엔드는 기본적으로 의도적인 빈 커밋을 유지합니다(다만 `-i`를 사용하면 할 일 목록 편집기에서 비어 있다고 표시되며, `--no-keep-empty`로 자동으로 버릴 수도 있습니다).

apply 백엔드와 비슷하게, merge 백엔드는 기본적으로 비게 되는 커밋을 버립니다. 다만 `-i`/`--interactive`를 지정하면 멈추고 사용자에게 어떻게 할지 묻습니다. merge 백엔드에는 비게 되는 커밋을 처리하는 동작을 변경하는 `--empty=`(`drop|keep|stop`) 옵션도 있습니다.

### 디렉터리 이름 변경 감지

정확한 트리 정보가 없기 때문에(패치에 있는 제한된 정보로 가짜 조상을 구성하는 데서 비롯됩니다), *apply* 백엔드에서는 디렉터리 이름 변경 감지가 비활성화되어 있습니다. 디렉터리 이름 변경 감지가 비활성화되어 있으면, 이력의 한쪽에서 디렉터리 이름을 바꾸고 다른 쪽에서 이전 디렉터리에 새 파일을 추가했을 때, 이 파일들을 새 디렉터리로 옮기는 것이 좋을 수 있다는 경고가 리베이스 시점에 전혀 없이 새 파일이 이전 디렉터리에 남게 됩니다.

디렉터리 이름 변경 감지는 *merge* 백엔드에서 동작하며, 이러한 경우에 경고를 제공합니다.

### 컨텍스트

*apply* 백엔드는 (내부적으로 `format-patch`를 호출하여) 일련의 패치를 만든 다음, (내부적으로 `am`을 호출하여) 패치를 차례로 적용하는 방식으로 동작합니다. 패치는 여러 헝크로 구성되며, 각 헝크에는 줄 번호, 컨텍스트 영역, 실제 변경 사항이 있습니다. 다른 쪽에서 파일의 앞부분에 줄을 삽입하거나 삭제했을 가능성이 크므로, 줄 번호는 어느 정도의 오프셋을 두고 받아들여야 합니다. 컨텍스트 영역은 변경 사항을 올바른 줄에 적용하기 위해 줄 번호를 어떻게 조정할지 찾는 데 도움을 주기 위한 것입니다. 그러나 코드의 여러 영역에 같은 주변 컨텍스트 줄이 있으면 잘못된 영역이 선택될 수 있습니다. 실제로 이 때문에 충돌이 보고되지 않은 채 커밋이 잘못 다시 적용된 사례가 있습니다. `diff.context`를 더 큰 값으로 설정하면 이런 종류의 문제를 막을 수 있지만, (적용하는 데 일치하는 컨텍스트 줄이 더 많이 필요하므로) 허위 충돌의 가능성이 커집니다.

*merge* 백엔드는 관련된 각 파일의 전체 사본으로 작업하므로 이런 종류의 문제에서 자유롭습니다.

### 충돌 표시의 레이블

내용 충돌이 있으면 병합 장치는 각 쪽의 충돌 표시에 그 내용이 온 커밋을 주석으로 달려고 합니다. *apply* 백엔드는 리베이스된 커밋과 그 부모에 대한 원래 정보를 버리므로(그리고 대신 생성된 패치의 제한된 정보를 기반으로 새 가짜 커밋을 생성하므로), 그 커밋들을 식별할 수 없습니다. 대신 커밋 요약을 사용해야 합니다. 또한 `merge.conflictStyle`이 `diff3` 또는 `zdiff3`으로 설정되어 있으면, *apply* 백엔드는 병합 기준에서 온 내용에 "constructed merge base"라는 레이블을 사용하므로, 병합 기준 커밋에 대한 정보를 전혀 제공하지 않습니다.

*merge* 백엔드는 이력 양쪽의 온전한 커밋으로 작업하므로 그러한 제한이 없습니다.

### 훅

*apply* 백엔드는 전통적으로 post-commit 훅을 호출하지 않았지만 *merge* 백엔드는 호출해 왔습니다. 둘 다 post-checkout 훅을 호출해 왔지만, *merge* 백엔드는 그 출력을 억제했습니다. 또한 두 백엔드 모두 리베이스의 시작점 커밋에 대해서만 post-checkout 훅을 호출하며, 중간 커밋이나 최종 커밋에 대해서는 호출하지 않습니다. 어느 경우든 이러한 훅의 호출은 설계가 아니라 구현상의 우연이었습니다(두 백엔드 모두 원래 셸 스크립트로 구현되었고, 훅을 호출하는 `git checkout`이나 `git commit` 같은 다른 명령을 우연히 호출했습니다). 두 백엔드의 동작은 같아야 하지만, 어느 쪽이 올바른지, 또는 올바른 쪽이 있기는 한지 완전히 분명하지는 않습니다. 향후 리베이스가 두 훅 모두 호출하지 않도록 만들 가능성이 큽니다.

### 중단 가능성

*apply* 백엔드에는 시기가 좋지 않은 중단에 대한 안전 문제가 있습니다. 사용자가 리베이스를 중단하려고 잘못된 시점에 Ctrl-C를 누르면, 이후의 `git rebase --abort`로 중단할 수 없는 상태에 리베이스가 빠질 수 있습니다. *merge* 백엔드에는 같은 결함이 없는 것으로 보입니다. (자세한 내용은 <https://lore.kernel.org/git/20200207132152.GC2868@szeder.dev/>를 참고하세요.)

### 커밋 메시지 수정

리베이스 중에 충돌이 발생하면 리베이스는 멈추고 사용자에게 해결을 요청합니다. 충돌을 해결하는 동안 상당한 변경을 해야 할 수도 있으므로, 충돌이 해결되고 사용자가 `git rebase --continue`를 실행하면 리베이스는 편집기를 열어 사용자에게 커밋 메시지를 업데이트하도록 요청해야 합니다. *merge* 백엔드는 이렇게 하지만, *apply* 백엔드는 원래 커밋 메시지를 그대로 적용합니다.

### 기타 차이

대부분의 사람이 대수롭지 않게 여길 동작 차이가 몇 가지 더 있지만, 완전성을 위해 언급합니다.

- reflog: 두 백엔드는 reflog에서 변경 사항을 설명할 때 서로 다른 표현을 사용하지만, 둘 다 "rebase"라는 단어를 사용합니다.
- 진행, 정보, 오류 메시지: 두 백엔드는 약간 다른 진행 메시지와 정보 메시지를 제공합니다. 또한 apply 백엔드는 오류 메시지("Your files would be overwritten…" 등)를 표준 출력에 쓰지만, merge 백엔드는 표준 오류에 씁니다.
- 상태 디렉터리: 두 백엔드는 상태를 `.git/` 아래의 서로 다른 디렉터리에 보관합니다.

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

## 참고

공유하는 저장소에서 `git rebase`를 사용할 때의 영향을 이해해야 합니다. 아래의 [업스트림 리베이스에서 복구하기](#RECOVERING_FROM_UPSTREAM_REBASE)도 참고하세요.

리베이스를 실행하면 먼저 `pre-rebase` 훅이 있는 경우 이를 실행합니다. 이 훅을 사용하여 온전성 검사를 하고, 적절하지 않으면 리베이스를 거부할 수 있습니다. 예시는 템플릿 `pre-rebase` 훅 스크립트를 참고하세요.

완료되면 `<branch>`가 현재 브랜치가 됩니다.

## 대화형 모드 {#INTERACTIVE_MODE}

대화형으로 리베이스한다는 것은 리베이스되는 커밋을 편집할 기회가 있다는 뜻입니다. 커밋의 순서를 바꿀 수도 있고, 커밋을 제거할 수도 있습니다(나쁘거나 원하지 않는 패치를 솎아 내기).

대화형 모드는 다음과 같은 종류의 작업 흐름을 위한 것입니다.

1. 멋진 아이디어를 떠올린다
2. 코드를 만진다
3. 제출할 시리즈를 준비한다
4. 제출한다

여기서 2번은 다음의 여러 반복으로 구성됩니다.

a) 일반적인 사용

1. 커밋할 만한 무언가를 끝낸다
2. 커밋한다

b) 독립적인 수정

1. 무언가 동작하지 않는다는 것을 깨닫는다
2. 그것을 고친다
3. 커밋한다

때로는 b.2에서 고친 내용을, 그것이 고치는 완벽하지 않은 커밋에 amend할 수 없습니다. 그 커밋이 패치 시리즈 깊숙이 묻혀 있기 때문입니다. 대화형 리베이스는 바로 이런 경우를 위한 것입니다. "a"와 "b"를 많이 한 뒤에, 커밋을 재배열하고 편집하고 여러 커밋을 하나로 스쿼시하는 데 사용하세요.

그대로 유지하려는 마지막 커밋을 지정하여 시작합니다.

```text
git rebase -i <after-this-commit>
```

주어진 커밋 이후에 오는, 현재 브랜치의 모든 커밋(병합 커밋 제외)이 담긴 편집기가 실행됩니다. 이 목록의 커밋 순서를 마음껏 바꿀 수 있고, 커밋을 제거할 수도 있습니다. 목록은 대략 다음과 같은 모습입니다.

```text
pick deadbee The oneline of this commit
pick fa1afe1 The oneline of the next commit
...
```

한 줄 설명은 순전히 보기 좋으라고 있는 것입니다. *git rebase*는 이를 보지 않고 커밋 이름(이 예시에서는 "deadbee"와 "fa1afe1")을 보므로, 이름을 삭제하거나 편집하지 마세요.

"pick" 명령을 "edit" 명령으로 바꾸면, 해당 커밋을 적용한 뒤 멈추도록 `git rebase`에 지시할 수 있습니다. 그러면 파일과 커밋 메시지를 편집하고, 커밋을 amend한 다음 리베이스를 계속할 수 있습니다.

리베이스를 중단하려면("edit" 명령처럼 하지만 먼저 커밋을 체리픽하지 않음) "break" 명령을 사용합니다.

커밋의 커밋 메시지만 편집하려면 "pick" 명령을 "reword" 명령으로 바꿉니다.

커밋을 버리려면 "pick" 명령을 "drop"으로 바꾸거나, 해당 줄을 삭제하기만 하면 됩니다.

둘 이상의 커밋을 하나로 합치려면, 두 번째와 그 이후 커밋의 "pick" 명령을 "squash" 또는 "fixup"으로 바꿉니다. 커밋의 작성자가 서로 다르면, 합쳐진 커밋의 작성자는 첫 번째 커밋의 작성자가 됩니다. 합쳐진 커밋에 대해 제안되는 커밋 메시지는 첫 번째 커밋의 메시지와 "squash" 명령으로 지정한 커밋들의 메시지를 이어 붙인 것입니다. "fixup -c"를 사용하지 않는 한, "fixup" 명령으로 지정한 커밋의 메시지는 생략됩니다. "fixup -c"를 사용한 경우 제안되는 커밋 메시지는 "fixup -c" 커밋의 메시지뿐이며, 메시지를 편집할 수 있도록 편집기가 열립니다. "fixup -c" 커밋의 내용(패치)은 여전히 합쳐진 커밋에 포함됩니다. "fixup -c" 커밋이 둘 이상이면 마지막 커밋의 메시지를 사용합니다. "fixup -C"를 사용하면 편집기를 열지 않는다는 점을 제외하고 "fixup -c"와 같은 동작을 얻을 수 있습니다.

`git rebase`는 "pick"이 "edit"으로 바뀌었거나 병합 오류로 명령이 실패하면 멈춥니다. 편집과 충돌 해결을 마치면 `git rebase --continue`로 계속할 수 있습니다.

예를 들어 `HEAD~4`였던 것이 새 `HEAD`가 되도록 마지막 5개 커밋의 순서를 바꾸려고 한다고 가정해 보겠습니다. 그러려면 `git rebase`를 다음과 같이 호출하고

```text
$ git rebase -i HEAD~5
```

첫 번째 패치를 목록의 끝으로 옮깁니다.

다음과 같은 이력이 있을 때처럼 병합 커밋을 다시 만들고 싶을 수도 있습니다.

```text
           X
            \
         A---M---B
        /
---o---O---P---Q
```

"A"에서 시작하는 곁가지 브랜치를 "Q"로 리베이스하려고 한다고 가정해 보겠습니다. 현재 `HEAD`가 "B"인지 확인한 다음, 다음과 같이 호출합니다.

```text
$ git rebase -i -r --onto Q O
```

커밋의 순서를 바꾸고 편집하면 보통 테스트되지 않은 중간 단계가 만들어집니다. "exec" 명령(단축키 "x")을 사용하여 이력의 중간 지점에서 테스트를 실행하거나 적어도 다시 컴파일하여, 이력 편집으로 아무것도 망가지지 않았는지 확인하고 싶을 수 있습니다. 다음과 같은 할 일 목록을 만들어 그렇게 할 수 있습니다.

```text
pick deadbee Implement feature XXX
fixup f1a5c00 Fix to feature XXX
exec make
pick c0ffeee The oneline of the next commit
edit deadbab The oneline of the commit after
exec cd subdir; make test
...
```

명령이 실패하면(즉 0이 아닌 상태로 종료되면) 대화형 리베이스가 멈추어 문제를 해결할 기회를 줍니다. `git rebase --continue`로 계속할 수 있습니다.

"exec" 명령은 셸(기본 셸, 보통 /bin/sh)에서 명령을 실행하므로 셸 기능("cd", "&gt;", ";" …)을 사용할 수 있습니다. 명령은 작업 트리의 루트에서 실행됩니다.

```text
$ git rebase -i --exec "make test"
```

이 명령을 사용하면 중간 커밋이 컴파일 가능한지 확인할 수 있습니다. 할 일 목록은 다음과 같이 됩니다.

```text
pick 5928aea one
exec make test
pick 04d0fda two
exec make test
pick ba46169 three
exec make test
pick f4593f9 four
exec make test
```

## 커밋 나누기 {#SPLITTING_COMMITS}

대화형 모드에서는 커밋에 "edit" 동작을 표시할 수 있습니다. 그러나 이것이 반드시 `git rebase`가 이 편집의 결과로 정확히 하나의 커밋을 기대한다는 뜻은 아닙니다. 실제로 커밋을 취소할 수도 있고, 다른 커밋을 추가할 수도 있습니다. 이를 사용하여 커밋을 둘로 나눌 수 있습니다.

- `git rebase -i <commit>^`로 대화형 리베이스를 시작합니다. 여기서 `<commit>`은 나누려는 커밋입니다. 사실 그 커밋을 포함하기만 하면 어떤 커밋 범위든 괜찮습니다.
- 나누려는 커밋에 "edit" 동작을 표시합니다.
- 그 커밋을 편집할 차례가 되면 `git reset HEAD^`를 실행합니다. 그 결과 `HEAD`가 하나 되감기고 인덱스도 이를 따릅니다. 그러나 작업 트리는 그대로 유지됩니다.
- 이제 첫 번째 커밋에 넣고 싶은 변경 사항을 인덱스에 추가합니다. `git add`(대화형으로도 가능)나 `git gui`(또는 둘 다)를 사용하여 할 수 있습니다.
- 현재 상태가 된 인덱스를, 이제 적절한 커밋 메시지로 커밋합니다.
- 작업 트리가 깨끗해질 때까지 마지막 두 단계를 반복합니다.
- `git rebase --continue`로 리베이스를 계속합니다.

중간 리비전이 일관적인지(컴파일되는지, 테스트 스위트를 통과하는지 등) 절대적으로 확신하지 못한다면, `git stash`를 사용하여 각 커밋 후에 아직 커밋하지 않은 변경 사항을 치워 두고, 테스트하고, 수정이 필요하면 커밋을 amend해야 합니다.

## 업스트림 리베이스에서 복구하기 {#RECOVERING_FROM_UPSTREAM_REBASE}

다른 사람이 작업의 기반으로 삼은 브랜치를 리베이스하는 것(또는 다른 어떤 형태로든 재작성하는 것)은 좋지 않은 생각입니다. 그 하류에 있는 모든 사람이 자신의 이력을 수동으로 고쳐야 하기 때문입니다. 이 절에서는 하류의 관점에서 이를 고치는 방법을 설명합니다. 그러나 진짜 해결책은 애초에 업스트림을 리베이스하지 않는 것입니다.

예를 들어 누군가 *subsystem* 브랜치를 개발하고 있고, 여러분은 이 *subsystem*에 의존하는 *topic*을 작업하고 있는 상황을 가정해 보겠습니다. 다음과 같은 이력이 될 수 있습니다.

```text
    o---o---o---o---o---o---o---o  master
         \
          o---o---o---o---o  subsystem
                           \
                            *---*---*  topic
```

*subsystem*이 *master*를 기준으로 리베이스되면 다음과 같은 일이 일어납니다.

```text
    o---o---o---o---o---o---o---o  master
         \                       \
          o---o---o---o---o       o'--o'--o'--o'--o'  subsystem
                           \
                            *---*---*  topic
```

이제 평소처럼 개발을 계속하다가 결국 *topic*을 *subsystem*에 병합하면, *subsystem*의 커밋은 영원히 중복된 채로 남습니다.

```text
    o---o---o---o---o---o---o---o  master
         \                       \
          o---o---o---o---o       o'--o'--o'--o'--o'--M  subsystem
                           \                         /
                            *---*---*-..........-*--*  topic
```

이러한 중복은 이력을 어지럽혀 따라가기 어렵게 만들기 때문에 일반적으로 환영받지 못합니다. 정리하려면 *topic*의 커밋을 새 *subsystem* 끝으로 옮겨 심어야 합니다. 즉 *topic*을 리베이스해야 합니다. 이는 파급 효과를 일으킵니다. *topic*의 하류에 있는 모든 사람도 리베이스해야 하고, 그렇게 계속됩니다!

해결 방법에는 두 가지가 있으며, 다음 하위 절에서 설명합니다.

쉬운 경우: 변경 사항이 문자 그대로 같습니다.

:   *subsystem* 리베이스가 단순한 리베이스였고 충돌이 없었을 때 이렇게 됩니다.

어려운 경우: 변경 사항이 같지 않습니다.

:   *subsystem* 리베이스에 충돌이 있었거나, `--interactive`를 사용하여 커밋을 생략, 편집, 스쿼시 또는 fixup했거나, 업스트림에서 `commit --amend`, `reset` 또는 [`filter-repo`](https://github.com/newren/git-filter-repo) 같은 전체 이력 재작성 명령 중 하나를 사용했을 때 이렇게 됩니다.

### 쉬운 경우

*subsystem*의 변경 사항(diff 내용을 기반으로 한 패치 ID)이 *subsystem*에서 한 리베이스 전후로 문자 그대로 같을 때에만 동작합니다.

이 경우 *git rebase*가 새 업스트림에 이미 있는 변경 사항을 건너뛸 줄 알기 때문에(`--reapply-cherry-picks`를 지정한 경우 제외) 해결이 쉽습니다. 따라서 (*topic*에 있다고 가정하고) 다음과 같이 실행하면

```text
    $ git rebase subsystem
```

다음과 같이 고쳐진 이력을 얻게 됩니다.

```text
    o---o---o---o---o---o---o---o  master
                                 \
                                  o'--o'--o'--o'--o'  subsystem
                                                   \
                                                    *---*---*  topic
```

### 어려운 경우

*subsystem*의 변경 사항이 리베이스 전의 변경 사항과 정확히 대응하지 않으면 상황이 더 복잡해집니다.

!!! note "Note"

    어려운 경우에도 "쉬운 경우의 복구"가 성공한 것처럼 보일 때가 있지만, 의도하지 않은 결과가 생길 수 있습니다. 예를 들어 `git rebase --interactive`로 제거한 커밋이 **되살아납니다**!

기본 아이디어는 "이전 *subsystem*이 어디서 끝났고 *topic*이 어디서 시작했는지", 즉 둘 사이의 이전 병합 기준이 무엇이었는지를 `git rebase`에 직접 알려 주는 것입니다. 이전 *subsystem*의 마지막 커밋을 지칭할 방법을 찾아야 합니다. 예를 들면 다음과 같습니다.

- *subsystem* reflog 사용: `git fetch` 후 *subsystem*의 이전 끝은 `subsystem@{1}`에 있습니다. 이후 페치할 때마다 숫자가 커집니다. ([git-reflog(1)](git-reflog.md)를 참고하세요.)
- *topic* 끝을 기준으로 상대 지정: *topic*에 커밋이 세 개 있다는 것을 알고 있다면, *subsystem*의 이전 끝은 `topic~3`이어야 합니다.

그런 다음 (reflog를 사용하는 경우이고 이미 *topic*에 있다고 가정하면) 다음과 같이 실행하여 이전 `subsystem..topic`을 새 끝으로 옮겨 심을 수 있습니다.

```text
    $ git rebase --onto subsystem subsystem@{1}
```

"어려운 경우" 복구의 파급 효과는 특히 나쁩니다. 이제 *topic*의 하류에 있는 *모든 사람*도 "어려운 경우"의 복구를 수행해야 합니다!

## 병합 리베이스하기 {#REBASING_MERGES}

대화형 리베이스 명령은 원래 개별 패치 시리즈를 처리하도록 설계되었습니다. 따라서 할 일 목록에서 병합 커밋을 제외하는 것이 타당합니다. 개발자가 브랜치에서 작업하는 동안 당시의 `master`를 병합했더라도, 결국에는 (병합 커밋을 건너뛰고) 모든 커밋을 `master` 위로 리베이스할 것이기 때문입니다.

그러나 개발자가 병합 커밋을 다시 만들고 싶어 할 타당한 이유도 있습니다. 서로 관련된 여러 브랜치에서 작업할 때 브랜치 구조(또는 "커밋 토폴로지")를 유지하려는 경우입니다.

다음 예시에서 개발자는 버튼 정의 방식을 리팩터링하는 토픽 브랜치와, 그 리팩터링을 사용하여 "Report a bug" 버튼을 구현하는 또 다른 토픽 브랜치에서 작업합니다. `git log --graph --format=%s -5`의 출력은 다음과 같을 수 있습니다.

```text
*   Merge branch 'report-a-bug'
|\
| * Add the feedback button
* | Merge branch 'refactor-button'
|\ \
| |/
| * Use the Button class for all buttons
| * Extract a generic Button class from the DownloadButton one
```

개발자는 브랜치 토폴로지를 유지하면서 그 커밋들을 더 새로운 `master`로 리베이스하고 싶을 수 있습니다. 예를 들어 `master`에 들어간 DownloadButton 클래스 변경 사항과의 병합 충돌을 해결하기 위해, 첫 번째 토픽 브랜치가 두 번째보다 훨씬 먼저 `master`에 통합될 것으로 예상되는 경우입니다.

이 리베이스는 `--rebase-merges` 옵션을 사용하여 수행할 수 있습니다. 그러면 다음과 같은 할 일 목록이 생성됩니다.

```text
label onto

# Branch: refactor-button
reset onto
pick 123456 Extract a generic Button class from the DownloadButton one
pick 654321 Use the Button class for all buttons
label refactor-button

# Branch: report-a-bug
reset refactor-button # Use the Button class for all buttons
pick abcdef Add the feedback button
label report-a-bug

reset onto
merge -C a1b2c3 refactor-button # Merge 'refactor-button'
merge -C 6f5e4d report-a-bug # Merge 'report-a-bug'
```

일반적인 대화형 리베이스와 달리 `pick` 명령 외에 `label`, `reset`, `merge` 명령이 있습니다.

`label` 명령은 실행되는 시점의 현재 HEAD에 레이블을 연결합니다. 이 레이블은 워크트리 로컬 참조(`refs/rewritten/<label>`)로 만들어지며, 리베이스가 끝나면 삭제됩니다. 이렇게 하면 같은 저장소에 연결된 여러 워크트리에서 수행하는 리베이스 작업이 서로 간섭하지 않습니다. `label` 명령이 실패하면, 어떻게 진행해야 하는지에 대한 유용한 메시지와 함께 즉시 다시 예약됩니다.

`reset` 명령은 HEAD, 인덱스, 워크트리를 지정한 리비전으로 재설정합니다. 이는 `exec git reset --hard <label>`과 비슷하지만, 추적되지 않는 파일을 덮어쓰기를 거부합니다. `reset` 명령이 실패하면, 할 일 목록을 편집하는 방법에 대한 유용한 메시지와 함께 즉시 다시 예약됩니다(이는 보통 `reset` 명령을 할 일 목록에 직접 삽입했는데 오타가 있을 때 발생합니다).

`merge` 명령은 지정한 리비전을 그 시점의 HEAD에 병합합니다. `-C <original-commit>`을 사용하면 지정한 병합 커밋의 커밋 메시지를 사용합니다. `-C`를 소문자 `-c`로 바꾸면 병합에 성공한 뒤 메시지가 편집기에서 열려 사용자가 메시지를 편집할 수 있습니다.

`merge` 명령이 병합 충돌 이외의 이유로 실패하면(즉 병합 작업이 시작조차 되지 않았으면) 즉시 다시 예약됩니다.

기본적으로 `merge` 명령은 일반 병합에는 `ort` 병합 전략을, 옥토퍼스 병합에는 `octopus`를 사용합니다. 리베이스를 호출할 때 `--strategy` 인수를 사용하여 모든 병합의 기본 전략을 지정할 수 있으며, 대화형 명령 목록에서 `exec` 명령으로 `--strategy` 인수와 함께 `git merge`를 명시적으로 호출하여 특정 병합의 전략을 재정의할 수도 있습니다. 이렇게 `git merge`를 명시적으로 호출할 때는, 병합하려는 브랜치를 지칭하기 위해 레이블이 워크트리 로컬 참조라는 사실을 활용할 수 있습니다(예를 들어 참조 `refs/rewritten/onto`는 레이블 `onto`에 해당합니다).

참고: 첫 번째 명령(`label onto`)은 커밋을 리베이스할 기반이 되는 리비전에 레이블을 붙입니다. `onto`라는 이름은 `--onto` 옵션에서 따온 관례일 뿐입니다.

`merge <merge-head>` 형식의 명령을 추가하여 완전히 새로운 병합 커밋을 처음부터 도입할 수도 있습니다. 이 형식은 임시 커밋 메시지를 생성하고, 사용자가 편집할 수 있도록 항상 편집기를 엽니다. 이는 예를 들어 토픽 브랜치가 둘 이상의 관심사를 다루는 것으로 드러나 둘 또는 그 이상의 토픽 브랜치로 나누려는 경우에 유용할 수 있습니다. 다음 할 일 목록을 살펴보겠습니다.

```text
pick 192837 Switch from GNU Makefiles to CMake
pick 5a6c7e Document the switch to CMake
pick 918273 Fix detection of OpenSSL in CMake
pick afbecd http: add support for TLS v1.3
pick fdbaec Fix detection of cURL in CMake on Windows
```

이 목록에서 CMake와 관련 없는 커밋 하나는, CMake로 전환하면서 생긴 그 모든 버그를 고치는 작업이 계기가 되었을 수도 있지만, 다른 관심사를 다룹니다. 이 브랜치를 두 토픽 브랜치로 나누려면 할 일 목록을 다음과 같이 편집할 수 있습니다.

```text
label onto

pick afbecd http: add support for TLS v1.3
label tlsv1.3

reset onto
pick 192837 Switch from GNU Makefiles to CMake
pick 918273 Fix detection of OpenSSL in CMake
pick fdbaec Fix detection of cURL in CMake on Windows
pick 5a6c7e Document the switch to CMake
label cmake

reset onto
merge tlsv1.3
merge cmake
```

## 구성 {#CONFIGURATION}

이 섹션에서 이 줄 아래의 모든 내용은 [git-config(1)](git-config.md) 문서에서 선별하여 포함한 것입니다. 내용은 그 문서에 있는 것과 같습니다.

rebase.backend

:   리베이스에 사용할 기본 백엔드입니다. 가능한 선택지는 *apply* 또는 *merge*입니다. 앞으로 merge 백엔드가 apply 백엔드의 남은 기능을 모두 갖추게 되면 이 설정은 사용되지 않을 수 있습니다.

rebase.stat

:   마지막 리베이스 이후 업스트림에서 변경된 내용의 diffstat을 표시할지 여부입니다. 기본값은 false입니다.

rebase.autoSquash

:   true로 설정하면 대화형 모드에서 [git-rebase(1)](#)의 `--autosquash` 옵션을 기본으로 활성화합니다. `--no-autosquash` 옵션으로 재정의할 수 있습니다.

rebase.autoStash

:   true로 설정하면 작업이 시작되기 전에 임시 스태시 항목을 자동으로 만들고 작업이 끝난 후 적용합니다. 즉, 변경 사항이 있는(dirty) 워크트리에서 리베이스를 실행할 수 있습니다. 하지만 주의해서 사용하세요. 성공적인 리베이스 후 마지막 스태시 적용에서 간단치 않은 충돌이 발생할 수 있습니다. 이 옵션은 [git-rebase(1)](#)의 `--no-autostash`와 `--autostash` 옵션으로 재정의할 수 있습니다. 기본값은 false입니다.

rebase.updateRefs

:   true로 설정하면 `--update-refs` 옵션을 기본으로 활성화합니다.

rebase.missingCommitsCheck

:   "warn"으로 설정하면 일부 커밋이 제거된 경우(예: 줄이 삭제된 경우) git rebase -i가 경고를 출력하지만 리베이스는 계속 진행됩니다. "error"로 설정하면 앞의 경고를 출력하고 리베이스를 중지하며, 이때 *git rebase --edit-todo*를 사용하여 오류를 바로잡을 수 있습니다. "ignore"로 설정하면 확인하지 않습니다. 경고나 오류 없이 커밋을 버리려면 할 일 목록에서 `drop` 명령을 사용하세요. 기본값은 "ignore"입니다.

rebase.instructionFormat

:   대화형 리베이스 중 할 일 목록에 사용할, [git-log(1)](git-log.md)에 명시된 형식 문자열입니다. 형식 앞에는 커밋 해시가 자동으로 붙습니다.

rebase.abbreviateCommands

:   true로 설정하면 `git rebase`가 할 일 목록에서 축약된 명령 이름을 사용하여 다음과 같은 결과가 됩니다.

    ```text
            p deadbee The oneline of the commit
            p fa1afe1 The oneline of the next commit
            ...
    ```

    다음 대신입니다.

    ```text
            pick deadbee The oneline of the commit
            pick fa1afe1 The oneline of the next commit
            ...
    ```

    기본값은 false입니다.

rebase.rescheduleFailedExec

:   실패한 `exec` 명령을 자동으로 다시 예약합니다. 대화형 모드에서만(또는 `--exec` 옵션이 제공된 경우에만) 의미가 있습니다. `--reschedule-failed-exec` 옵션을 지정하는 것과 같습니다.

rebase.forkPoint

:   false로 설정하면 `--no-fork-point` 옵션을 기본으로 설정합니다.

rebase.rebaseMerges

:   `--rebase-merges` 옵션을 기본으로 설정할지와 어떻게 설정할지를 지정합니다. `rebase-cousins`, `no-rebase-cousins` 또는 불리언일 수 있습니다. true 또는 `no-rebase-cousins`로 설정하면 `--rebase-merges=no-rebase-cousins`와 동등하고, `rebase-cousins`로 설정하면 `--rebase-merges=rebase-cousins`와 동등하며, false로 설정하면 `--no-rebase-merges`와 동등합니다. 명령줄에 인수가 있든 없든 `--rebase-merges`를 전달하면 모든 `rebase.rebaseMerges` 구성을 재정의합니다.

rebase.maxLabelLength

:   커밋 제목에서 레이블 이름을 생성할 때 이름을 이 길이로 자릅니다. 기본적으로 이름은 `NAME_MAX`보다 약간 짧게 잘립니다(예를 들어 해당하는 느슨한 참조에 대한 `.lock` 파일을 쓸 수 있도록).

sequence.editor

:   `git rebase -i`가 리베이스 지시 파일을 편집하는 데 사용하는 텍스트 편집기입니다. 이 값은 사용될 때 셸이 해석하도록 되어 있습니다. `GIT_SEQUENCE_EDITOR` 환경 변수로 재정의할 수 있습니다. 구성하지 않으면 기본 커밋 메시지 편집기가 대신 사용됩니다.

## 함께 보기

[gitmergeconflicts(7)](gitmergeconflicts.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
