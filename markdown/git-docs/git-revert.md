<!-- 원문: https://git-scm.com/docs/git-revert | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-revert(1)

## 이름

git-revert - 기존 커밋 되돌리기

## 개요

```text
git revert [--[no-]edit] [-n] [-m <parent-number>] [-s] [-S[<keyid>]] <commit>…
git revert (--continue | --skip | --abort | --quit)
```

## 설명

하나 이상의 기존 커밋이 주어지면, 관련 패치가 도입한 변경 사항을 되돌리고 이를 기록하는 새 커밋을 만듭니다. 이를 위해서는 작업 트리가 깨끗해야 합니다(HEAD 커밋에서 수정된 것이 없어야 합니다).

참고: *git revert*는 이전 커밋(흔히 결함이 있는 커밋 하나)의 효과를 뒤집는 새 커밋을 기록하는 데 사용합니다. 작업 디렉터리의 커밋되지 않은 변경 사항을 모두 버리려면 [git-reset(1)](git-reset.md), 특히 `--hard` 옵션을 참고해야 합니다. 특정 파일을 다른 커밋에 있던 상태로 꺼내려면 [git-restore(1)](git-restore.md), 특히 `--source` 옵션을 참고해야 합니다. 이 두 대안은 모두 작업 디렉터리의 커밋되지 않은 변경 사항을 버리므로 주의하세요.

세 명령의 차이는 [git(1)](git.md)의 "Reset, restore and revert"를 참고하세요.

커밋을 되돌리면 병합 충돌이 발생할 수 있습니다. 병합 충돌을 처리하는 안내는 [gitmergeconflicts(7)](gitmergeconflicts.md)(또는 `git help mergeconflicts`)를 참고하세요.

## 옵션

`<commit>…`

:   되돌릴 커밋입니다. 커밋 이름을 표기하는 방법의 더 완전한 목록은 [gitrevisions(7)](gitrevisions.md)를 참고하세요. 커밋 집합을 지정할 수도 있지만 기본적으로 순회는 하지 않습니다. [git-rev-list(1)](git-rev-list.md)와 그 `--no-walk` 옵션을 참고하세요.

`-e`
`--edit`

:   이 옵션을 사용하면 *git revert*는 되돌리기를 커밋하기 전에 커밋 메시지를 편집할 수 있게 합니다. 터미널에서 명령을 실행하면 이것이 기본값입니다.

-m parent-number
--mainline parent-number

:   보통은 병합의 어느 쪽을 본선(mainline)으로 간주해야 하는지 알 수 없으므로 병합을 되돌릴 수 없습니다. 이 옵션은 본선의 부모 번호(1부터 시작)를 지정하며, 지정한 부모를 기준으로 변경을 뒤집어 되돌릴 수 있게 합니다.

    병합 커밋을 되돌리면, 그 병합이 가져온 트리 변경 사항을 앞으로 절대 원하지 않는다고 선언하는 것입니다. 그 결과 이후의 병합은 이전에 되돌린 병합의 조상이 아닌 커밋이 도입한 트리 변경 사항만 가져옵니다. 이는 원하는 것일 수도 있고 아닐 수도 있습니다.

    자세한 내용은 [revert-a-faulty-merge How-To](https://github.com/git/git/blob/v2.98.0/Documentation/howto/revert-a-faulty-merge.adoc)를 참고하세요.

`--no-edit`

:   이 옵션을 사용하면 *git revert*는 커밋 메시지 편집기를 시작하지 않습니다.

`--cleanup=<mode>`

:   이 옵션은 커밋 메시지를 커밋 처리 장치에 전달하기 전에 어떻게 정리할지 결정합니다. 자세한 내용은 [git-commit(1)](git-commit.md)을 참고하세요. 특히 `<mode>`에 `scissors` 값을 지정하면, 충돌이 발생한 경우 전달되기 전에 `MERGE_MSG`에 가위 표시가 추가됩니다.

`-n`
`--no-commit`

:   보통 이 명령은 어떤 커밋을 되돌렸는지 알려 주는 커밋 로그 메시지와 함께 커밋을 자동으로 만듭니다. 이 플래그는 지정한 커밋을 되돌리는 데 필요한 변경 사항을 작업 트리와 인덱스에 적용하지만 커밋을 만들지는 않습니다. 또한 이 옵션을 사용하면 인덱스가 HEAD 커밋과 일치하지 않아도 됩니다. 되돌리기는 인덱스의 시작 상태를 기준으로 수행됩니다.

    이는 둘 이상의 커밋의 효과를 연달아 인덱스에 되돌릴 때 유용합니다.

`-S[<keyid>]`
`--gpg-sign[=<keyid>]`
`--no-gpg-sign`

:   커밋에 GPG 서명을 합니다. `keyid` 인수는 선택 사항이며 기본값은 커미터 신원입니다. 지정하는 경우 공백 없이 옵션에 붙여 써야 합니다. `--no-gpg-sign`은 `commit.gpgSign` 구성 변수와 앞에 나온 `--gpg-sign`을 모두 무효화하는 데 유용합니다.

`-s`
`--signoff`

:   커밋 메시지 끝에 `Signed-off-by` 트레일러를 추가합니다. 자세한 내용은 [git-commit(1)](git-commit.md)의 signoff 옵션을 참고하세요.

`--strategy=<strategy>`

:   주어진 병합 전략을 사용합니다. 한 번만 사용해야 합니다. 자세한 내용은 [git-merge(1)](git-merge.md)의 병합 전략 절을 참고하세요.

`-X<option>`
`--strategy-option=<option>`

:   병합 전략별 옵션을 병합 전략에 그대로 전달합니다. 자세한 내용은 [git-merge(1)](git-merge.md)를 참고하세요.

`--rerere-autoupdate`
`--no-rerere-autoupdate`

:   rerere 메커니즘이 현재 충돌에 기록된 해결 방법을 재사용하여 작업 트리의 파일을 업데이트한 후, 해결 결과로 인덱스도 업데이트하도록 허용합니다. `--no-rerere-autoupdate`는 별도의 [git-add(1)](git-add.md)로 결과를 인덱스에 커밋하기 전에 [git-rerere(1)](git-rerere.md)가 한 일을 다시 확인하고 잠재적인 잘못된 병합을 찾아내는 좋은 방법입니다.

`--reference`

:   로그 메시지의 본문을 "This reverts &lt;full-object-name-of-the-commit-being-reverted&gt;."로 시작하는 대신, "--pretty=reference" 형식([git-log(1)](git-log.md) 참고)을 사용하여 커밋을 참조합니다. `revert.reference` 구성 변수를 사용하여 이 옵션을 기본적으로 활성화할 수 있습니다.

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

`git revert HEAD~3`

:   HEAD에서 마지막에서 네 번째 커밋이 지정하는 변경 사항을 되돌리고, 되돌린 변경 사항으로 새 커밋을 만듭니다.

`git revert -n master~5..master~2`

:   master에서 마지막에서 다섯 번째 커밋(포함)부터 master에서 마지막에서 세 번째 커밋(포함)까지의 커밋이 만든 변경 사항을 되돌리지만, 되돌린 변경 사항으로 커밋을 만들지는 않습니다. 되돌리기는 작업 트리와 인덱스만 수정합니다.

## 논의

git이 기본 커밋 메시지를 자동으로 만들어 주지만, 원래 커밋을 되돌리는 이유를 설명할 것을 *강력히* 권장합니다. 또한 되돌리기를 반복해서 되돌리면 제목 줄이 점점 다루기 어려워집니다. 예를 들면 *Reapply "Reapply "&lt;original-subject&gt;""* 같은 식입니다. 이를 더 짧고 고유하게 바꾸어 쓰는 것을 고려하세요.

## 구성

이 섹션에서 이 줄 아래의 모든 내용은 [git-config(1)](git-config.md) 문서에서 선별하여 포함한 것입니다. 내용은 그 문서에 있는 것과 같습니다.

revert.reference

:   이 변수를 true로 설정하면 `git revert`가 `--reference` 옵션이 주어진 것처럼 동작합니다.

## 함께 보기

[git-cherry-pick(1)](git-cherry-pick.md) [gitmergeconflicts(7)](gitmergeconflicts.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
