<!-- 원문: https://git-scm.com/docs/gitmergeconflicts | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# gitmergeconflicts(7)

## 이름

gitmergeconflicts - 병합 충돌 처리 안내서

## 설명

병합 충돌은 `git merge`, `git rebase`, `git cherry-pick`, `git pull`, `git revert` 또는 병합을 수행하는 다른 모든 명령을 실행하는 동안 발생할 수 있습니다. 이 명령들은 모두 같은 병합 알고리즘을 사용하며, 병합 충돌을 해결하는 과정도 항상 매우 비슷합니다.

병합 충돌을 처리하는 방법은 세 가지입니다.

- 충돌을 해결합니다. (자세한 내용은 아래 [병합 충돌을 해결하는 방법](#resolve) 참고)
- 작업을 중지하고 적절한 `--abort` 명령(예: `git merge --abort` 또는 `git rebase --abort`)으로 브랜치를 원래 상태로 되돌립니다. 실행할 명령을 찾는 방법은 아래 [예: GIT STATUS 출력](#git_status)을 참고하세요.
- 또는 (리베이스처럼 여러 단계로 이루어진 작업 중이라면) 적절한 `--skip` 명령으로 문제가 되는 커밋을 건너뜁니다.

## 병합 충돌이란?

Git은 두 커밋을 병합할 때 각 쪽에서 만든 변경 사항을 살펴보고 그 변경 사항을 합칩니다. 예를 들어 한쪽이 `hello.py`의 1~5행을 편집하고 다른 쪽이 같은 파일의 20~25행을 편집했다면, 겹치는 부분이 없으므로 쉽게 합칠 수 있습니다.

그러나 양쪽이 같은 파일의 겹치는 줄을 편집했다면(예: 한쪽은 1~5행, 다른 쪽은 3~6행을 편집) Git은 그 변경 사항을 어떻게 합칠지 추측하지 않습니다. 이를 "병합 충돌"이라고 합니다.

이런 일이 발생하면 Git은 양쪽의 편집 내용을 보여 주고 어떻게 해결할지 선택하도록 요청합니다. Git은 다음을 수행합니다.

- 성공적으로 병합된 모든 파일을 스테이징합니다.
- 충돌이 있는 파일은 충돌 상태로 표시하고, 양쪽의 편집 내용을 파일에 넣고, 해결해야 할 [병합 충돌 표시](#markers)를 남깁니다.

!!! note "Note"

    Git이 충돌 없이 양쪽을 성공적으로 병합하더라도 동작하지 않는 코드가 될 수 있습니다. 예를 들어 한쪽이 함수 이름을 변경하고 다른 쪽이 이전 함수에 대한 호출을 추가한 경우 이런 일이 일어날 수 있습니다. 이를 "의미상 병합 충돌(semantic merge conflict)"이라고 합니다.

## 병합 충돌 표시 {#markers}

병합 충돌이 있으면 Git은 충돌한 파일에 병합 충돌 표시 &lt;&lt;&lt;&lt;&lt;&lt;&lt;, `=======`, &gt;&gt;&gt;&gt;&gt;&gt;&gt;를 넣어 업데이트합니다. 예를 들어 다음은 양쪽이 과일 목록을 서로 다르게 편집한 병합 충돌로, 한쪽에는 "cherry"가 있고 다른 쪽에는 "banana"가 있습니다.

```text
FRUITS = [
    "apple",
<<<<<<< HEAD
    "cherry",
=======
    "banana",
>>>>>>> add-fruit
    "mango",
    "orange",
]
```

병합 충돌의 한쪽 줄은 &lt;&lt;&lt;&lt;&lt;&lt;&lt;와 `=======` 사이에 있고, 다른 쪽 줄은 `=======`와 &gt;&gt;&gt;&gt;&gt;&gt;&gt; 사이에 있습니다. 어느 쪽이 어느 쪽인지에 대한 자세한 설명은 아래 ["OURS"와 "THEIRS"](#ours)를 참고하세요.

## 병합 충돌을 해결하는 방법 {#resolve}

병합 충돌을 해결하는 과정은 다음과 같습니다.

1. `git status`를 실행하여 병합 충돌이 있는 파일의 목록을 얻습니다.
2. 각 파일에서 충돌 표시(&lt;&lt;&lt;&lt;&lt;&lt;&lt;, `=======`, &gt;&gt;&gt;&gt;&gt;&gt;&gt;)를 찾아 파일을 편집하여 충돌을 해결합니다.
3. 각 파일에 대해 `git add FILENAME`을 실행하여 충돌이 해결된 것으로 표시합니다.
4. 적절한 `--continue` 명령(예: `git merge --continue` 또는 `git rebase --continue`)을 실행하여 충돌로 중단된 작업을 계속합니다. 실행할 명령을 찾는 방법은 아래 [예: GIT STATUS 출력](#git_status)을 참고하세요.

    참고: `git merge` 중에는 `git commit`과 `git merge --continue`가 같은 일을 합니다.

## 병합 충돌 해결 예

병합 충돌 중에 코드에 다음과 같은 내용이 있다면:

```text
FRUITS = [
    "apple",
<<<<<<< HEAD
    "cherry",
=======
    "banana",
>>>>>>> add-fruit
    "mango",
    "orange",
]
```

그 부분의 코드를 다음과 같이 편집하여 충돌 양쪽의 과일을 모두 포함할 수 있습니다.

```text
FRUITS = [
    "apple",
    "banana",
    "cherry",
    "mango",
    "orange",
]
```

## 병합 충돌 처리 도구 {#tools}

병합 충돌을 처리하는 동안 추가 맥락을 얻는 방법은 다음과 같습니다.

- Git용 그래픽 "병합 도구"가 많이 있으며, 보통 코드의 서로 다른 버전을 나란히 보여 줍니다. 병합 도구를 구성해 두었다면 `git mergetool`이 그 도구를 실행합니다. Git이 지원하는 병합 도구의 목록은 [git-config(1)](git-config.md)의 `merge.tool`도 참고하세요.
- 구성 변수 `merge.conflictstyle=diff3`을 설정할 수 있습니다. 자세한 내용은 아래 [DIFF3](#diff3)을 참고하세요.
- `git log --merge --patch <filename>`은 `<filename>`에 병합 충돌을 일으킨 모든 커밋과, 그 커밋들이 파일을 어떻게 변경했는지에 대한 diff를 나열합니다.
- 원본 파일을 살펴봅니다. `git show :1:filename`은 공통 조상을, `git show :2:filename`은 "ours" 버전을, `git show :3:filename`은 "theirs" 버전을 보여 줍니다. "ours"와 "theirs"에 대한 자세한 내용은 아래 ["OURS"와 "THEIRS"](#ours)를 참고하세요.

충돌을 처리하는 동안 진행 상황을 추적하는 방법은 다음과 같습니다.

- `git status`를 사용하여 충돌이 있는 파일의 목록을 얻습니다.
- `git diff --check`를 사용하여 실수로 파일에 병합 충돌 표시를 남기지 않았는지 확인합니다. 충돌 표시를 찾으면 "leftover conflict marker"를 출력합니다.
- `git diff AUTO_MERGE`를 사용하여 충돌을 해결하기 위해 지금까지 변경한 내용을 표시합니다. 자세한 내용은 아래 [`AUTO_MERGE` 사용 예](#automerge)를 참고하세요.

## 예: GIT STATUS 출력 {#git_status}

병합 충돌 상태일 때 `git status`를 실행하면 충돌을 처리하기 위해 어떤 명령을 실행해야 하는지 알 수 있습니다.

예를 들어 다음 `git status` 출력은 다음을 알려 줍니다.

- `git rebase --abort`는 브랜치를 안전하게 원래 상태로 되돌립니다.
- 모든 충돌을 해결했으면 `git rebase --continue`를 실행해야 합니다.
- `fruits.py`의 충돌이 아직 해결된 것으로 표시되지 않았습니다.

```text
$ git status
You are currently rebasing branch 'main' on '58a9fcc'.
  (fix conflicts and then run "git rebase --continue")
  (use "git rebase --skip" to skip this patch)
  (use "git rebase --abort" to check out the original branch)

Unmerged paths:
  (use "git restore --staged <file>..." to unstage)
  (use "git add <file>..." to mark resolution)
        both modified:   fruits.py
```

## DIFF3

기본적으로 Git은 병합 충돌의 형식을 지정할 때 원래 코드를 포함하지 않습니다. 원래 코드를 포함하려면 구성 옵션 `merge.conflictstyle`을 `diff3`으로 설정하면 됩니다. 이 추가 맥락이 있으면 병합 충돌에서 무슨 일이 일어나고 있는지 훨씬 쉽게 이해할 수 있습니다.

다음은 `diff3`을 사용할 때 병합 충돌이 어떻게 보이는지 나타내는 예입니다. (|||||||와 `=======` 사이에) 원래 코드가 있는 구역이 추가되어 있습니다.

```text
FRUITS = [
    "apple",
<<<<<<< HEAD
    "cherry",
    "mango",
||||||| 1c22e48
    "banana",
    "cherry",
    "mangoooo",
=======
    "banana",
    "mango",
>>>>>>> add-fruit
    "orange",
]
```

이 보기에서는 양쪽 모두 "mango"의 철자 오류를 고쳤고 각각 목록에서 과일을 하나씩 제거했음을 알 수 있습니다. 이렇게 하면 병합 충돌을 어떻게 해결할지 더 분명해집니다. 한쪽은 `banana`를, 다른 쪽은 `cherry`를 제거했으므로, 다음과 같이 목록에서 둘 다 제거하는 것이 합당할 것입니다.

```text
FRUITS = [
    "apple",
    "mango",
    "orange",
]
```

!!! note "Note"

    `zdiff3`은 병합 충돌을 더 모호하게 만드는 대신 더 짧게 표시하는, `diff3`의 대안입니다. 자세한 내용은 [git-config(1)](git-config.md)을 참고하세요.

## "OURS"와 "THEIRS" {#ours}

병합 충돌 중에 Git은 때때로 "ours"와 "theirs"(또는 "us"와 "them")라는 용어를 사용합니다. 예를 들어 `git status`가 어떤 파일이 `deleted by us`라고 표시할 수 있습니다.

"Ours"와 "theirs"는 모두 커밋입니다. "ours"는 현재 `HEAD` 커밋이고, "theirs"는 병합되는 다른 쪽입니다.

병합 충돌의 첫 번째 부분(&lt;&lt;&lt;&lt;&lt;&lt;&lt;와 `=======` 사이)은 "ours" 쪽이고, 두 번째 부분(`=======`와 &gt;&gt;&gt;&gt;&gt;&gt;&gt; 사이)은 "theirs" 쪽입니다.

```text
FRUITS = [
    "apple",
<<<<<<< HEAD
    "cherry",                      <- ours
=======
    "banana",                      <- theirs
>>>>>>> add-fruit
    "mango",
    "orange",
]
```

리베이스 중에는 "ours" 커밋이 리베이스의 기반이 되는 브랜치(예: `git rebase main`의 `main`)에서 오기 때문에 "거꾸로" 된 것처럼 보일 수 있습니다.

병합 충돌을 다룰 때 Git의 다음 용어들은 모두 같은 것을 뜻합니다.

- "공통 조상(common ancestor)"과 "base". 이 커밋의 파일은 "스테이지 1에" 있습니다.
- "ours", "us", `HEAD`. 이 커밋의 파일은 "스테이지 2에" 있습니다.
- "theirs", "them". 이 커밋의 파일은 "스테이지 3에" 있습니다.

"deleted by us" 같은 표현이 무슨 뜻인지 헷갈린다면, 위 [병합 충돌 처리 도구](#tools)에 있는 도구를 사용하여 더 많은 맥락을 얻는 것이 가장 쉬운 경우가 많습니다. "us"가 무엇을 뜻하는지 추상적으로 따져 보는 것보다, 파일을 삭제한 커밋을 찾아 그 이유를 확인하는 편이 대개 더 도움이 됩니다.

## `AUTO_MERGE` 사용 예 {#automerge}

`git diff AUTO_MERGE`는 충돌을 해결하기 위해 지금까지 변경한 내용을 보여 줍니다. `AUTO_MERGE`는 병합 중에 Git이 만드는 참조입니다. 병합 알고리즘을 실행한 결과를 담고 있습니다.

예를 들어 "banana"와 "cherry"를 순서대로 모두 추가하여 충돌을 해결했다면 diff는 다음과 같습니다.

```text
 FRUITS = [
     "apple",
-<<<<<<< HEAD
-    "cherry",
-=======
     "banana",
->>>>>>> add-fruit
+    "cherry",
     "mango",
     "orange",
 ]
```

!!! note "Note"

    `AUTO_MERGE`는 기본 Git 병합 알고리즘을 사용하는 경우에만 설정됩니다.

## 함께 보기

[git-revert(1)](git-revert.md) [git-merge(1)](git-merge.md) [git-rebase(1)](git-rebase.md) [git-cherry-pick(1)](git-cherry-pick.md) [git-pull(1)](git-pull.md) [git-diff(1)](git-diff.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
