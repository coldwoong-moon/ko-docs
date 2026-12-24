<!-- 원문: https://git-scm.com/docs/git-history | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-history(1)

## 이름

git-history - 실험적: 이력 다시 쓰기

## 개요

```text
git history drop <commit> [--dry-run] [--update-refs=(branches|head)] [--empty=(drop|keep|abort)] [--[no-]gpg-sign[=<key-id>]]
git history fixup <commit> [--dry-run] [--update-refs=(branches|head)] [--reedit-message] [--empty=(drop|keep|abort)] [--[no-]gpg-sign[=<key-id>]]
git history reword <commit> [--dry-run] [--update-refs=(branches|head)] [--[no-]gpg-sign[=<key-id>]]
git history split <commit> [--dry-run] [--update-refs=(branches|head)] [--[no-]gpg-sign[=<key-id>]] [--] [<pathspec>…]
git history squash [--dry-run] [--update-refs=(branches|head)] [--[no-]edit] [--[no-]gpg-sign[=<key-id>]] <revision-range>
```

## 설명

이력에서 특정 커밋을 재배열하거나 수정하여 이력을 다시 씁니다.

이 명령은 실험적입니다. 동작이 변경될 수 있습니다.

이 명령은 두 명령 모두 이력을 다시 쓰는 데 사용할 수 있다는 점에서 [git-rebase(1)](git-rebase.md)와 관련이 있습니다. 그러나 몇 가지 큰 차이가 있습니다.

- [git-history(1)](#)의 하위 명령 대부분은 인덱스나 워크트리를 건드릴 필요가 없으므로 베어 저장소에서 동작할 수 있습니다. `fixup` 하위 명령은 인덱스에서 스테이징된 변경 사항을 읽으므로 예외입니다.
- [git-history(1)](#)는 현재 시점에는 어떤 [githooks(5)](githooks.md)도 실행하지 않습니다. 이는 향후 변경될 수 있습니다.
- [git-history(1)](#)는 기본적으로 원래 커밋의 자손인 모든 브랜치를 다시 쓴 커밋을 가리키도록 업데이트합니다.

전반적으로 [git-history(1)](#)는 일반적으로 [git-rebase(1)](git-rebase.md)보다 사용하기 간단한, 더 주관이 뚜렷한(opinionated) 커밋 이력 수정 방법을 제공하는 것을 목표로 합니다.

커밋 범위를 다른 베이스 위에 다시 적용하려면 [git-rebase(1)](git-rebase.md)를 사용하고, 커밋 범위를 한 번에 편집하려면 대화형 리베이스를 사용하세요.

## 제한 사항

이 명령은 (아직) 다시 쓴 이력 위에 병합 커밋을 재적용하지 않습니다. 재적용될 커밋이 병합 커밋이면 작업이 거부되며, 대신 `--rebase-merges` 플래그와 함께 [git-rebase(1)](git-rebase.md)를 사용해야 합니다. `squash` 하위 명령은 아래의 제한 사항에 따라 선택한 범위 안에 있는 병합을 합칠 수 있습니다.

또한 이 명령은 병합 충돌이 발생할 수 있는 작업을 지원하지 않습니다. 이력 다시 쓰기는 상태를 갖는 작업으로 의도된 것이 아니므로 이 제한은 의도된 설계입니다. Git이 일급(first-class) 충돌을 알게 되면(그렇게 된다면) 이 제한이 해제될 수 있습니다.

`fixup`을 `--empty=drop`과 함께 사용할 때 루트 커밋을 제거하는 것은 아직 지원되지 않습니다. 마찬가지로 `drop`은 루트 커밋이나 병합 커밋을 제거할 수 없습니다.

## 명령

다음 명령을 사용하여 이력을 여러 방식으로 다시 쓸 수 있습니다.

`drop <commit>`

:   지정한 커밋을 이력에서 제거합니다. 커밋의 모든 자손은 그 부모 바로 위에 재적용됩니다.

    루트 커밋은 제거할 수 없습니다. 참조가 더 이상 아무 커밋도 갖지 않게 되는 예외적인 경우로 이어질 수 있기 때문입니다. 병합 커밋도 제거할 수 없습니다. 제한 사항을 참고하세요.

    `HEAD`가 다시 쓰일 커밋을 가리키면 인덱스와 작업 트리가 새 `HEAD`와 일치하도록 업데이트됩니다. 로컬 수정 사항이 덮어쓰일 경우 이 명령은 참조가 업데이트되기 전에 중단됩니다.

    어떤 자손을 재적용할 때 충돌이 발생하면 명령은 오류와 함께 중단됩니다.

`fixup <commit>`

:   현재 스테이징된 변경 사항을 지정한 커밋에 적용합니다. 이는 `git commit --fixup=<commit>` 다음에 `git rebase --autosquash <commit>~`를 실행하는 것과 비슷한 성격입니다. 변경 사항은 HEAD 커밋, 대상 커밋, 스테이징된 변경 사항에서 생성된 트리 사이의 3-way 병합을 수행하여 대상 커밋에 적용됩니다.

    `--reedit-message`를 지정하지 않는 한 대상 커밋의 커밋 메시지와 작성자 정보는 기본적으로 보존됩니다.

    스테이징된 변경 사항을 적용할 때 충돌이 발생하면 명령은 오류와 함께 중단됩니다. 원래 커밋의 자손인 모든 브랜치는 다시 쓴 이력을 가리키도록 업데이트됩니다.

`reword <commit>`

:   지정한 커밋의 커밋 메시지를 다시 씁니다. 이 커밋의 다른 모든 세부 정보는 변경되지 않습니다. 이 명령은 해당 커밋의 현재 메시지가 담긴 편집기를 실행합니다.

`split <commit> [--] [<pathspec>...]`

:   &lt;commit&gt;이 도입한 헝크 중 새로 분리되는 커밋으로 옮길 것을 선택하여 &lt;commit&gt;을 대화형으로 두 커밋으로 나눕니다. 그러면 이 헝크들은 이전 커밋의 부모가 되는 새 커밋에 기록됩니다. 원래 커밋은 부모가 새로 분리된 커밋이 된다는 점을 제외하면 그대로 유지됩니다.

    나뉜 커밋의 커밋 메시지는 구성된 편집기를 실행하여 묻습니다. 커밋의 작성자 정보는 원래 커밋과 같습니다.

    `<pathspec>`을 전달하면 원래 커밋에서 분리할 변경 사항을 제한하는 데 사용할 수 있습니다. 어떤 pathspec과도 일치하지 않는 파일은 원래 커밋의 일부로 남습니다. 자세한 내용은 [gitglossary(7)](gitglossary.md)의 *pathspec* 항목을 참고하세요.

    헝크를 모두 선택하거나 하나도 선택하지 않는 것은 유효하지 않습니다. 커밋 중 하나가 비게 되기 때문입니다.

`squash <revision-range>`

:   `<revision-range>`의 모든 커밋을 그 범위에서 가장 오래된 커밋으로 합칩니다. 결과 커밋은 가장 오래된 커밋의 작성자 정보를 유지하고 범위에서 가장 최신 커밋의 트리를 가져오므로, 범위 전체가 하나의 커밋으로 합쳐집니다. 범위 위에 있는 커밋은 결과 위에 재적용됩니다.

    범위는 일반적인 `<base>..<tip>` 형식으로 지정하며, `<base>`는 스쿼시할 가장 오래된 커밋 바로 아래의 커밋입니다. 예를 들어 `git history squash HEAD~3..HEAD`는 가장 최근의 커밋 세 개를 하나로 합치고, `git history squash HEAD~5..HEAD~2`는 가장 최신 커밋 두 개를 그대로 둔 채 안쪽 범위를 스쿼시합니다. 여러 리비전을 지정할 수도 있으며, 예를 들어 `HEAD~3..HEAD ^topic`은 이미 `topic`에 있는 것을 추가로 제외합니다. rev-list 옵션도 지정할 수 있지만, 범위를 순회하는 방식을 바꾸는 옵션은 경고와 함께 재정의됩니다.

    합쳐진 모든 커밋의 메시지가 미리 채워진 편집기가 열리므로 메시지를 결합할 수 있습니다. `--no-edit`를 사용하면 대신 가장 오래된 커밋의 메시지가 보존되지만, 그 커밋을 대상으로 하는 `amend`! 커밋이 있으면 그 메시지로 대체됩니다.

    선택한 커밋들은 끝이 하나인 연결된 그래프를 형성해야 하며 루트 커밋을 포함해서는 안 됩니다. 가장 오래된 커밋 이후 커밋의 모든 부모는 선택되어 있거나 가장 오래된 커밋의 부모이기도 해야 합니다. 가장 오래된 커밋이 병합 커밋이면 그 모든 부모가 스쿼시된 커밋에 보존됩니다.

    `fixup`!, `squash`! 또는 `amend`! 커밋은 그 대상 커밋도 범위에 있지 않으면 거부됩니다. 따라서 합치기가 범위 밖의 커밋을 위한 표시를 조용히 흡수하지 않습니다. 예외적으로, 하나의 대상에 대한 표시로만 이루어진 범위는 하나의 커밋으로 결합됩니다. `--no-edit`를 사용하면 마지막 `amend`! 메시지가 있는 경우 그것이 사용됩니다. 그렇지 않고 `squash`! 또는 `amend`!를 합칠 때 그 메시지가 버려지게 되면 거부됩니다.

    편집기 템플릿은 `git rebase -i --autosquash`를 따릅니다. 각 `fixup`!, `squash`! 또는 `amend`!는 커밋 순서로 표시되지 않고 대상 커밋 아래에 묶입니다. `fixup`! 메시지는 버려지고(전체가 주석 처리됨), `squash`!는 표시 제목만 주석 처리된 채 본문을 유지하며, `amend`!는 대상의 메시지를 대체합니다. 단, `squash`!가 먼저 그 대상에 합쳐진 경우에는 `squash`!처럼 본문을 유지합니다.

    선택한 커밋의 자손이지만 범위 끝의 자손은 아닌 로컬 브랜치는 결과의 자손으로 다시 쓸 수 없으므로, 기본값인 `--update-refs=branches`에서는 명령이 거부됩니다. 현재 브랜치만 다시 쓰고 그러한 브랜치는 변경하지 않으려면 `--update-refs=head`로 다시 실행하세요. 태그와 원격 추적 참조는 항상 변경되지 않습니다.

## 옵션

`--dry-run`

:   참조를 업데이트하지 않고, 대신 [git-update-ref(1)](git-update-ref.md)가 사용할 수 있는 형식으로 참조 업데이트를 출력합니다. 필요한 새 객체는 저장소에 기록되므로, 이렇게 출력된 참조 업데이트를 적용하는 것은 일반적으로 안전합니다.

`--edit`
`--no-edit`

:   `squash`의 경우 합쳐진 커밋의 메시지를 결합하기 위해 편집기를 엽니다. 이것이 기본값입니다. 편집기를 열지 않고 선택된 메시지를 유지하려면 `--no-edit`를 사용합니다.

`--reedit-message`

:   대상 커밋의 메시지를 수정하기 위해 편집기를 엽니다.

`-S[<key-id>]`
`--gpg-sign[=<key-id>]`
`--no-gpg-sign`

:   다시 쓴 커밋에 GPG 서명합니다. `<key-id>` 인수는 선택 사항이며 기본값은 커미터 신원입니다. 지정하는 경우 공백 없이 옵션에 붙여야 합니다. `--no-gpg-sign`은 `commit.gpgSign` 구성과 앞서 지정한 `--gpg-sign`을 모두 취소하는 데 유용합니다.

`--empty=(drop|keep|abort)`

:   fixup의 결과로 커밋이 비게 될 때 어떻게 할지 제어합니다. 이는 두 가지 상황에서 발생할 수 있습니다.

    - 스테이징된 변경 사항이 fixup 대상 커밋이 도입한 모든 변경 사항을 정확히 상쇄하여 그 커밋 자체가 비게 됩니다.
    - 자손 커밋이 조상에 방금 fixup된 것과 같은 변경을 도입했기 때문에 재적용 중에 비게 됩니다.

    `drop`(기본값)을 사용하면 다시 쓴 이력에서 빈 커밋이 제거됩니다. 제거된 대상 커밋의 자손은 대상의 부모 바로 위에 재적용됩니다. 루트 커밋을 제거하는 것은 지원되지 않습니다. 제한 사항을 참고하세요.

    `keep`을 사용하면 다시 쓴 이력에 빈 커밋이 그대로 유지됩니다.

    `abort`를 사용하면 비게 되는 커밋이 있을 때 명령이 오류와 함께 멈춥니다.

`--update-refs=(branches|head)`

:   이 명령이 업데이트할 참조가 있는 경우 그것이 무엇인지 제어합니다. `branches`를 사용하면 원래 커밋의 자손인 커밋을 가리키는 모든 로컬 브랜치를 다시 씁니다. `head`를 사용하면 현재 `HEAD` 참조만 다시 씁니다. 기본값은 `branches`입니다.

## 예제

### 커밋을 fixup하기

```text
$ git log --oneline --stat
abc1234 (HEAD -> main) third
 third.txt | 1 +
def5678 second
 second.txt | 1 +
ghi9012 first
 first.txt | 1 +

$ echo "change" >>unrelated.txt
$ git add unrelated.txt
$ git history fixup ghi9012

$ git log --oneline --stat
jkl3456 (HEAD -> main) third
 third.txt | 1 +
mno7890 second
 second.txt | 1 +
pqr1234 first
 first.txt     | 1 +
 unrelated.txt | 1 +
```

스테이징된 `unrelated.txt` 추가가 `first` 커밋에 통합되었습니다. 모든 자손 커밋이 다시 쓴 이력 위에 재적용되었습니다.

### 커밋 제거하기

```text
$ git log --oneline
abc1234 (HEAD -> main) third
def5678 second
ghi9012 first

$ git history drop 'main^{/second}'

$ git log --oneline
jkl3456 (HEAD -> main) third
ghi9012 first
```

`second` 커밋이 이력에서 제거되었고 `third`가 `first` 바로 위에 재적용되었습니다. 제거된 커밋을 가리키던 모든 브랜치는 그 부모로 이동되었습니다.

### 커밋 나누기

```text
$ git log --stat --oneline
3f81232 (HEAD -> main) original
 bar | 1 +
 foo | 1 +
 2 files changed, 2 insertions(+)

$ git history split HEAD
diff --git a/bar b/bar
new file mode 100644
index 0000000..5716ca5
--- /dev/null
+++ b/bar
@@ -0,0 +1 @@
+bar
(1/1) Stage addition [y,n,q,a,d,p,?]? y

diff --git a/foo b/foo
new file mode 100644
index 0000000..257cc56
--- /dev/null
+++ b/foo
@@ -0,0 +1 @@
+foo
(1/1) Stage addition [y,n,q,a,d,p,?]? n

$ git log --stat --oneline
7cebe64 (HEAD -> main) original
 foo | 1 +
 1 file changed, 1 insertion(+)
d1582f3 split-out commit
 bar | 1 +
 1 file changed, 1 insertion(+)
```

## GIT

[git(1)](git.md) 모음의 일부입니다.
