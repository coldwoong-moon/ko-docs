<!-- 원문: https://git-scm.com/docs/git-cherry-pick | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-cherry-pick(1)

## 이름

git-cherry-pick - 기존 커밋이 도입한 변경 적용하기

## 개요

```text
git cherry-pick [--edit] [-n] [-m <parent-number>] [-s] [-x] [--ff]
                  [-S[<keyid>]] <commit>…
git cherry-pick (--continue | --skip | --abort | --quit)
```

## 설명

하나 이상의 기존 커밋이 주어지면 각 커밋이 도입한 변경을 적용하고, 각각에 대해 새 커밋을 기록합니다. 이를 위해서는 작업 트리가 깨끗해야 합니다(HEAD 커밋에서 수정된 내용이 없어야 합니다).

병합 충돌이 발생하면 다음과 같이 됩니다.

1. 현재 브랜치와 `HEAD` 포인터는 성공적으로 만들어진 마지막 커밋에 머뭅니다.
2. `--no-commit` 옵션이 지정되지 않았다면, `CHERRY_PICK_HEAD` 참조가 적용하기 어려운 변경을 도입한 커밋을 가리키도록 설정됩니다.
3. 변경이 깔끔하게 적용된 경로는 인덱스 파일과 작업 트리 모두에서 업데이트됩니다.
4. 충돌하는 경로의 경우, [git-merge(1)](git-merge.md)의 "진정한 병합" 절에 설명된 대로 인덱스 파일에 최대 세 가지 버전이 기록됩니다. 작업 트리 파일에는 일반적인 충돌 표시 &lt;&lt;&lt;&lt;&lt;&lt;&lt;와 &gt;&gt;&gt;&gt;&gt;&gt;&gt;로 둘러싸인 충돌 설명이 포함됩니다.
5. 그 밖의 수정은 이루어지지 않습니다.

병합 충돌을 처리하는 방법에 대한 안내는 [gitmergeconflicts(7)](gitmergeconflicts.md)(또는 `git help mergeconflicts`)을 참고하세요.

## 옵션

`<commit>…`

:   체리픽할 커밋입니다. 커밋을 표기하는 방법의 더 완전한 목록은 [gitrevisions(7)](gitrevisions.md)를 참고하세요. 커밋 집합을 전달할 수 있지만, 기본적으로 `--no-walk` 옵션이 지정된 것처럼 순회는 수행하지 않습니다. [git-rev-list(1)](git-rev-list.md)를 참고하세요. 범위를 지정하면 모든 &lt;commit&gt;… 인수가 하나의 리비전 순회에 전달된다는 점에 유의하세요(*maint master..next*를 사용하는 뒤의 예제 참고).

`-e`
`--edit`

:   이 옵션을 사용하면 *git cherry-pick*은 커밋하기 전에 커밋 메시지를 편집할 수 있게 합니다.

`--cleanup=<mode>`

:   이 옵션은 커밋 메시지를 커밋 처리 장치에 전달하기 전에 어떻게 정리할지 결정합니다. 자세한 내용은 [git-commit(1)](git-commit.md)을 참고하세요. 특히 `<mode>`에 `scissors` 값을 지정하면, 충돌이 발생한 경우 전달되기 전에 `MERGE_MSG`에 가위 표시가 추가됩니다.

`-x`

:   커밋을 기록할 때 이 변경이 어느 커밋에서 체리픽되었는지 나타내기 위해 원래 커밋 메시지에 "(cherry picked from commit …)"이라는 줄을 추가합니다. 이는 충돌이 없는 체리픽에만 수행됩니다. 비공개 브랜치에서 체리픽하는 경우에는 이 옵션을 사용하지 마세요. 그 정보는 받는 사람에게 쓸모가 없기 때문입니다. 반면 공개된 두 브랜치 사이에서 체리픽하는 경우(예: 개발 브랜치의 수정을 이전 릴리스용 유지보수 브랜치로 백포트하는 경우)에는 이 정보를 추가하는 것이 유용할 수 있습니다.

`-r`

:   예전에는 명령이 기본적으로 위에서 설명한 `-x`를 수행했고 `-r`은 이를 비활성화하기 위한 것이었습니다. 이제 기본값은 `-x`를 수행하지 않는 것이므로 이 옵션은 아무 동작도 하지 않습니다.

-m &lt;parent-number&gt;
--mainline &lt;parent-number&gt;

:   보통은 병합의 어느 쪽을 주 흐름(mainline)으로 간주해야 하는지 알 수 없기 때문에 병합을 체리픽할 수 없습니다. 이 옵션은 주 흐름의 부모 번호(1부터 시작)를 지정하고, 체리픽이 지정된 부모를 기준으로 변경을 재현할 수 있게 합니다.

`-n`
`--no-commit`

:   보통 이 명령은 일련의 커밋을 자동으로 만듭니다. 이 플래그는 커밋을 만들지 않고, 지정한 각 커밋을 체리픽하는 데 필요한 변경을 작업 트리와 인덱스에 적용합니다. 또한 이 옵션을 사용할 때는 인덱스가 HEAD 커밋과 일치하지 않아도 됩니다. 체리픽은 인덱스의 시작 상태를 기준으로 수행됩니다.

    이는 둘 이상의 커밋의 효과를 연달아 인덱스에 체리픽할 때 유용합니다.

    이 옵션은 `CHERRY_PICK_HEAD`를 기록하지 않으므로, 이후 일반 `git commit`을 실행하면 자신이 작성자로 기록됩니다. 이는 의도된 것입니다. 만들고 있는 것은 원래 커밋의 재현이 아니라 커밋하기 전에 계속 변경하는 자신의 작업이기 때문입니다.

`-s`
`--signoff`

:   커밋 메시지 끝에 `Signed-off-by` 트레일러를 추가합니다. 자세한 내용은 [git-commit(1)](git-commit.md)의 signoff 옵션을 참고하세요.

`-S[<keyid>]`
`--gpg-sign[=<keyid>]`
`--no-gpg-sign`

:   커밋에 GPG 서명을 합니다. `keyid` 인수는 선택 사항이며 기본값은 커미터 신원입니다. 지정하는 경우 공백 없이 옵션에 붙여 써야 합니다. `--no-gpg-sign`은 `commit.gpgSign` 구성 변수와 앞에 나온 `--gpg-sign`을 모두 무효화하는 데 유용합니다.

`--ff`

:   현재 HEAD가 체리픽된 커밋의 부모와 같으면 이 커밋으로 fast-forward를 수행합니다.

`--allow-empty`

:   기본적으로 빈 커밋을 체리픽하면 실패하며, `git commit --allow-empty`를 명시적으로 호출해야 한다고 알려 줍니다. 이 옵션은 그 동작을 재정의하여 체리픽에서 빈 커밋이 자동으로 보존되도록 합니다. "--ff"가 적용 중일 때는 "fast-forward" 요구 사항을 충족하는 빈 커밋은 이 옵션 없이도 유지된다는 점에 유의하세요. 또한 이 옵션을 사용하면 처음부터 비어 있던 커밋(즉, 부모와 같은 트리를 기록한 커밋)만 유지된다는 점에 유의하세요. 이전 커밋 때문에 비게 된 커밋은 체리픽을 실패하게 합니다. 그러한 커밋도 강제로 포함하려면 `--empty=keep`을 사용하세요.

`--allow-empty-message`

:   기본적으로 메시지가 비어 있는 커밋을 체리픽하면 실패합니다. 이 옵션은 그 동작을 재정의하여 메시지가 비어 있는 커밋을 체리픽할 수 있게 합니다.

`--empty=(drop|keep|stop)`

:   현재 이력에 이미 있는 변경과 중복되는 커밋을 체리픽할 때 처리하는 방법입니다.

    `drop`

    :   커밋을 버립니다.

    `keep`

    :   커밋을 유지합니다. `--allow-empty`를 암시합니다.

    `stop`

    :   커밋이 적용될 때 체리픽이 중지되어 커밋을 살펴볼 수 있습니다. 이것이 기본 동작입니다.

    `--empty=drop`과 `--empty=stop`은 처음부터 비어 있던 것이 아니라 이전 커밋 때문에 비게 된 커밋을 처리하는 방법만 지정한다는 점에 유의하세요. 처음부터 비어 있던 커밋은 `--empty=keep` 또는 `--allow-empty` 중 하나를 지정하지 않으면 여전히 체리픽을 실패하게 합니다.

`--keep-redundant-commits`

:   `--empty=keep`의 사용 중단된 동의어입니다.

`--strategy=<strategy>`

:   주어진 병합 전략을 사용합니다. 한 번만 사용해야 합니다. 자세한 내용은 [git-merge(1)](git-merge.md)의 병합 전략 절을 참고하세요.

`-X<option>`
`--strategy-option=<option>`

:   병합 전략별 옵션을 병합 전략에 그대로 전달합니다. 자세한 내용은 [git-merge(1)](git-merge.md)를 참고하세요.

`--rerere-autoupdate`
`--no-rerere-autoupdate`

:   rerere 메커니즘이 현재 충돌에 기록된 해결 방법을 재사용하여 작업 트리의 파일을 업데이트한 후, 해결 결과로 인덱스도 업데이트하도록 허용합니다. `--no-rerere-autoupdate`는 별도의 [git-add(1)](git-add.md)로 결과를 인덱스에 커밋하기 전에 [git-rerere(1)](git-rerere.md)가 한 일을 다시 확인하고 잠재적인 잘못된 병합을 찾아내는 좋은 방법입니다.

## 시퀀서 하위 명령

`--continue`

:   `.git/sequencer`의 정보를 사용하여 진행 중인 작업을 계속합니다. 실패한 체리픽이나 되돌리기에서 충돌을 해결한 후 계속하는 데 사용할 수 있습니다.

`--skip`

:   현재 커밋을 건너뛰고 나머지 시퀀스를 계속합니다.

`--quit`

:   현재 진행 중인 작업을 잊습니다. 체리픽이나 되돌리기가 실패한 후 시퀀서 상태를 지우는 데 사용할 수 있습니다.

`--abort`

:   작업을 취소하고 시퀀스 이전 상태로 돌아갑니다.

## 예제

`git cherry-pick master`

:   master 브랜치 끝에 있는 커밋이 도입한 변경을 적용하고 이 변경으로 새 커밋을 만듭니다.

`git cherry-pick ..master`
`git cherry-pick ^HEAD master`

:   master의 조상이지만 HEAD의 조상은 아닌 모든 커밋이 도입한 변경을 적용하여 새 커밋을 만듭니다.

`git cherry-pick maint next ^master`
`git cherry-pick maint master..next`

:   maint 또는 next의 조상이지만 master나 그 조상은 아닌 모든 커밋이 도입한 변경을 적용합니다. 후자가 `maint`와 `master`에서 `next` 사이의 모든 것을 의미하지는 않는다는 점에 유의하세요. 구체적으로 `maint`는 `master`에 포함되어 있으면 사용되지 않습니다.

`git cherry-pick master~4 master~2`

:   master가 가리키는 마지막에서 다섯 번째와 세 번째 커밋이 도입한 변경을 적용하고 이 변경으로 2개의 새 커밋을 만듭니다.

`git cherry-pick -n master~1 next`

:   master가 가리키는 마지막에서 두 번째 커밋과 next가 가리키는 마지막 커밋이 도입한 변경을 작업 트리와 인덱스에 적용하되, 이 변경으로 커밋을 만들지는 않습니다.

`git cherry-pick --ff ..next`

:   이력이 선형이고 HEAD가 next의 조상이면 작업 트리를 업데이트하고 HEAD 포인터를 next와 일치하도록 전진시킵니다. 그렇지 않으면 next에는 있지만 HEAD에는 없는 커밋이 도입한 변경을 현재 브랜치에 적용하고, 각 새 변경에 대해 새 커밋을 만듭니다.

`git rev-list --reverse master -- README | git cherry-pick -n --stdin`

:   master 브랜치에서 README를 건드린 모든 커밋이 도입한 변경을 작업 트리와 인덱스에 적용하여, 결과를 살펴보고 적절하면 하나의 새 커밋으로 만들 수 있게 합니다.

다음 일련의 명령은 패치를 백포트하려고 시도하다가, 패치를 적용할 코드가 너무 많이 변경되어 포기한 다음, 이번에는 컨텍스트 줄을 맞추는 데 더 주의를 기울이며 다시 시도합니다.

```text
$ git cherry-pick topic^             (1)
$ git diff                           (2)
$ git cherry-pick --abort            (3)
$ git cherry-pick -Xpatience topic^  (4)
```

1. `git show topic^`가 보여 줄 변경을 적용합니다. 이 예제에서는 패치가 깔끔하게 적용되지 않으므로 충돌에 대한 정보가 인덱스와 작업 트리에 기록되고 새 커밋은 만들어지지 않습니다.
2. 조정해야 할 변경을 요약합니다
3. 체리픽을 취소합니다. 다시 말해, 작업 트리에 있던 로컬 수정을 보존하면서 체리픽 이전 상태로 돌아갑니다.
4. 컨텍스트 줄을 잘못 맞추어 생기는 실수를 피하기 위해 시간을 더 들여 `topic^`가 도입한 변경의 적용을 다시 시도합니다.

## 함께 보기

[git-revert(1)](git-revert.md) [gitmergeconflicts(7)](gitmergeconflicts.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
