<!-- 원문: https://git-scm.com/docs/git-patch-id | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-patch-id(1)

## 이름

git-patch-id - 패치의 고유 ID 계산

## 개요

```text
git patch-id [--stable | --unstable | --verbatim]
```

## 설명

표준 입력에서 패치를 읽어 패치 ID를 계산합니다.

"패치 ID"는 줄 번호를 무시하고 패치와 연관된 파일 diff의 SHA-1을 합한 것일 뿐입니다. 따라서 "상당히 안정적"이면서도 상당히 고유합니다. 즉, "패치 ID"가 같은 두 패치는 거의 틀림없이 같은 것입니다.

이 명령의 주된 용도는 중복되었을 가능성이 있는 커밋을 찾는 것입니다.

`git diff-tree --patch` 출력을 다룰 때 이 명령은 패치 앞에 커밋의 객체 이름이 붙어 있다는 점을 활용하여 40바이트 16진수 문자열을 두 개 출력합니다. 첫 번째 문자열은 패치 ID이고 두 번째 문자열은 커밋 ID입니다. 이를 사용하여 커밋의 집합이나 범위에 대해 패치 ID에서 커밋 ID로의 매핑을 만들 수 있습니다.

## 옵션

`--verbatim`

:   공백을 제거하지 않고 주어진 그대로의 입력에 대해 패치 ID를 계산합니다. `--stable`도 적용되며 `--unstable`은 금지됩니다.

    `patchid.verbatim`이 `true`이면 이것이 기본값입니다.

`--stable`

:   해시의 "안정적인" 합을 패치 ID로 사용합니다. 이 옵션을 사용하면 다음과 같습니다.

    - 패치를 구성하는 파일 diff의 순서를 바꾸어도 ID에 영향을 주지 않습니다. 특히 `-O<orderfile>` 설정을 다르게 하여 같은 두 트리를 비교해 만든 두 패치는 같은 패치 ID 서명을 갖습니다. 따라서 계산된 결과를 두 트리 사이의 변경에 대한 메타 정보를 색인하는 키로 사용할 수 있습니다.
    - `-O<orderfile>`을 전혀 사용하지 않고 얻은 diff 출력에 사용하더라도 결과는 Git 1.9 이하가 생성하거나 "불안정한" 해시(아래의 `--unstable` 참고)를 구성했을 때 생성되는 값과 다릅니다. 따라서 그러한 "불안정한" 패치 ID나 과거의 패치 ID를 저장하는 기존 데이터베이스는 사용할 수 없게 됩니다.
    - 패치 안의 모든 공백은 무시되며 ID에 영향을 주지 않습니다.

    `patchid.stable`이 `true`로 설정되어 있으면 이것이 기본값입니다.

`--unstable`

:   "불안정한" 해시를 패치 ID로 사용합니다. 이 옵션을 사용하면 생성되는 결과가 Git 1.9 이하가 생성한 패치 ID 값과 호환되며 공백은 무시됩니다. Git 1.9 이하가 생성한 패치 ID를 저장하는 기존 데이터베이스가 있고 순서가 바뀐 패치를 다루지 않는 사용자는 이 옵션을 사용하려 할 수 있습니다.

    이것이 기본값입니다.

## 예제

[git-cherry(1)](git-cherry.md)는 브랜치의 어떤 커밋에 대해 업스트림 브랜치에 패치 ID가 같은 커밋이 있는지 보여 줍니다. 그러나 그러한 커밋이 존재하는지 여부만 알려 줍니다. 업스트림의 해당 커밋을 알고 싶다면 어떻게 해야 할까요? 이 명령을 사용하여 자신의 브랜치와 업스트림 브랜치 사이의 매핑을 만들 수 있습니다.

```text
#!/bin/sh

upstream="$1"
branch="$2"
test -z "$branch" && branch=HEAD
limit="$3"
if test -n "$limit"
then
    tail_opts="$limit".."$upstream"
else
    since=$(git log --format=%aI "$upstream".."$branch" | tail -1)
    tail_opts=--since="$since"' '"$upstream"
fi
for_branch=$(mktemp)
for_upstream=$(mktemp)

git rev-list --no-merges "$upstream".."$branch" |
    git diff-tree --patch --stdin |
    git patch-id  --stable | sort >"$for_branch"
git rev-list --no-merges $tail_opts |
    git diff-tree --patch --stdin |
    git patch-id  --stable | sort >"$for_upstream"
join -a1 "$for_branch" "$for_upstream" | cut -d' ' -f2,3
rm "$for_branch"
rm "$for_upstream"
```

이제 첫 번째 열은 자신의 브랜치에 있는 커밋을 보여 주고, 두 번째 열은 패치 ID가 같은 커밋이 존재하면 그 커밋을 보여 줍니다.

## 함께 보기

[git-cherry(1)](git-cherry.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
