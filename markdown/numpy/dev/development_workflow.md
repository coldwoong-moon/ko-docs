<!-- 원문: https://numpy.org/doc/stable/dev/development_workflow.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 개발 작업 흐름

linking-to-upstream에 설명된 대로 이미 NumPy 저장소의 자신만의 포크 사본이 있고, Git을 설정했으며, 업스트림 저장소를 연결했습니다. 아래에서는 Git을 사용하는 권장 작업 흐름을 설명합니다.

## 기본 작업 흐름

요약하면 다음과 같습니다.

1. 수행하는 편집 묶음마다 새 *기능 브랜치*를 시작하세요. [아래](#making-a-new-feature-branch)를 참고하세요.
2. 마음껏 작업하세요! [아래](#editing-workflow)를 참고하세요.
3. 끝나면 다음을 수행합니다.

   - *기여자*: 기능 브랜치를 자신의 Github 저장소에 푸시하고 [풀 리퀘스트를 만드세요](#asking-for-merging).
   - *핵심 개발자*: 추가 검토 없이 변경을 푸시하려면 [아래](#pushing-to-main)의 참고 사항을 보세요.

이런 방식으로 작업하면 작업을 잘 정리하고 이력을 가능한 한 명확하게 유지하는 데 도움이 됩니다.

### 새 기능 브랜치 만들기

먼저 `upstream` 저장소에서 새 커밋을 가져옵니다.

```python
git fetch upstream
```

그런 다음 업스트림 저장소의 main 브랜치를 기반으로 새 브랜치를 만듭니다:

```python
git checkout -b my-new-feature upstream/main
```

### 편집 작업 흐름

#### 개요

```python
# hack hack
git status # Optional
git diff # Optional
git add modified_file
git commit
# push the branch to your own Github repo
git push origin my-new-feature
```

#### 더 자세히

1. 변경을 진행합니다. 관련된 변경이 완전하고 동작하는 묶음이 되었다고 생각되면 다음 단계로 넘어가세요.
2. 선택 사항: `git status`로 어떤 파일이 변경되었는지 확인합니다. 다음과 같은 목록이 보입니다:

   ```python
   # On branch my-new-feature
   # Changed but not updated:
   #   (use "git add <file>..." to update what will be committed)
   #   (use "git checkout -- <file>..." to discard changes in working directory)
   #
   #  modified:   README
   #
   # Untracked files:
   #   (use "git add <file>..." to include in what will be committed)
   #
   #  INSTALL
   no changes added to commit (use "git add" and/or "git commit -a")
   ```
3. 선택 사항: `git diff`로 변경을 이전 버전과 비교합니다. 그러면 파일과 이전 버전의 차이를 강조하는 간단한 텍스트 브라우저 인터페이스가 나타납니다.
4. `git add modified_file`을 사용해 관련된 수정 파일이나 새 파일을 추가합니다. 이렇게 하면 파일이 스테이징 영역에 들어가는데, 이는 다음 커밋에 추가될 파일의 대기열입니다. 관련되고 완전한 변경이 있는 파일만 추가하세요. 변경이 끝나지 않은 파일은 나중 커밋을 위해 남겨 두세요.
5. 스테이징된 파일을 저장소의 로컬 사본에 커밋하려면 `git commit`을 실행합니다. 이때 커밋 메시지를 작성할 수 있도록 텍스트 편집기가 열립니다. [커밋 메시지 절](#writing-the-commit-message)을 읽고 형식이 올바르고 충분히 자세한 커밋 메시지를 작성하고 있는지 확인하세요. 메시지를 저장하고 편집기를 닫으면 커밋이 저장됩니다. 사소한 커밋의 경우 `-m` 플래그를 사용해 명령줄에서 짧은 커밋 메시지를 전달할 수 있습니다. 예를 들어 `git commit -am "ENH: Some message"`와 같습니다.

   경우에 따라 `git commit -a` 형태의 커밋 명령을 보게 됩니다. 추가된 `-a` 플래그는 수정된 모든 파일을 자동으로 커밋하고 삭제된 모든 파일을 제거합니다. 이렇게 하면 수많은 `git add` 명령을 입력하는 수고를 덜 수 있지만, 주의하지 않으면 원하지 않는 변경이 커밋에 추가될 수 있습니다.
6. 변경을 GitHub의 포크에 푸시합니다:

   ```python
   git push origin my-new-feature
   ```

참고

이 문서의 안내를 따랐다면 git은 GitHub 저장소에 대한 `origin`이라는 기본 링크를 만듭니다. `--set-upstream` 옵션을 사용하면 origin에 대한 링크가 영구적으로 설정되도록 할 수 있습니다:

```python
git push --set-upstream origin my-new-feature
```

이제부터 `git`은 `my-new-feature`가 자신의 GitHub 저장소에 있는 `my-new-feature` 브랜치와 관련되어 있다는 것을 압니다. 이후의 푸시 호출은 다음과 같이 간단해집니다:

```python
git push
```

새로 만드는 브랜치마다 `--set-upstream`을 사용해야 합니다.

편집 작업을 하는 동안 작업에 영향을 주는 새 커밋이 `upstream`에 추가되었을 수 있습니다. 이 경우 이 문서의 [main에 리베이스하기](#rebasing-on-main) 절을 따라 그 변경을 브랜치에 적용하세요.

#### 커밋 메시지 작성하기

커밋 메시지는 명확해야 하며 몇 가지 기본 규칙을 따라야 합니다. 예를 들면 다음과 같습니다:

```python
ENH: add functionality X to numpy.<submodule>.

The first line of the commit message starts with a capitalized acronym
(options listed below) indicating what type of commit this is.  Then a blank
line, then more text if needed.  Lines shouldn't be longer than 72
characters.  If the commit is related to a ticket, indicate that with
"See #3456", "See ticket 3456", "Closes #3456" or similar.
```

변경의 동기, 버그 수정의 경우 버그의 성격, 또는 개선 사항이 하는 일에 대한 세부 내용을 설명하는 것도 커밋 메시지에 포함하면 좋습니다. 코드 변경을 보지 않고도 메시지를 이해할 수 있어야 합니다. `MAINT: fixed another one` 같은 커밋 메시지는 하지 말아야 할 예입니다. 읽는 사람이 다른 곳에서 맥락을 찾아야 하기 때문입니다.

커밋 메시지를 시작하는 표준 약어는 다음과 같습니다:

```python
API: an (incompatible) API change
BENCH: changes to the benchmark suite
BLD: change related to building numpy
BUG: bug fix
CI: continuous integration
DEP: deprecate something, or remove a deprecated object
DEV: development tool or utility
DOC: documentation
ENH: enhancement
MAINT: maintenance commit (refactoring, typos, etc.)
MNT: alias for MAINT
NEP: NumPy enhancement proposals
REL: related to releasing numpy
REV: revert an earlier commit
STY: style fix (whitespace, PEP8)
TST: addition or modification of tests
TYP: static typing
WIP: work in progress, do not merge
```

##### 지속적 통합을 건너뛰는 명령

기본적으로 모든 PR에 대해 여러 운영 체제와 하드웨어 플랫폼에서 테스트 스위트를 실행하는 것부터 문서를 빌드하는 것까지 많은 지속적 통합(CI) 작업이 실행됩니다. 경우에 따라 CI가 (또는 그 전부가) 필요하지 않다는 것을 이미 알고 있습니다. 예를 들어 CI 설정 파일, README의 텍스트, 또는 일반적인 빌드, 테스트, 문서 과정에 관여하지 않는 다른 파일을 작업하는 경우입니다. 이런 경우 PR의 각 커밋 메시지에 다음 조각을 하나 이상 포함해 CI를 명시적으로 건너뛸 수 있습니다.

- `[skip ci]`: 모든 CI를 건너뜁니다.

  아직 PR에서 검사를 실행할 준비가 되지 않은 경우(예를 들어 초안일 뿐인 경우)에만 권장합니다.
- `[skip actions]`: GitHub Actions 작업을 건너뜁니다.

  [GitHub Actions](https://docs.github.com/actions)에서는 린터, 벤치마킹, 대부분의 아키텍처와 OS에 대한 기본 테스트 실행, 여러 컴파일러 및 CPU 최적화 설정을 포함한 대부분의 CI 검사가 실행됩니다. [이 검사의 설정 파일을 참고하세요.](https://github.com/numpy/numpy/tree/main/.github/workflows)
- `[skip circle]`: CircleCI 작업을 건너뜁니다.

  [CircleCI](https://circleci.com/)에서는 문서를 빌드하고, 각 PR에서 미리 볼 수 있도록 생성된 아티팩트를 저장합니다. 이 검사는 모든 docstring 예제도 실행하고 그 결과를 검증합니다. 문서를 변경하지 않더라도 예를 들어 함수의 API를 변경한다면, doctest가 여전히 유효한지 확인하기 위해 이 테스트를 실행해야 할 수 있습니다. [이 검사의 설정 파일을 참고하세요.](https://github.com/numpy/numpy/blob/main/.circleci/config.yml)
- `[skip cirrus]`: Cirrus 작업을 건너뜁니다.

  [CirrusCI](https://cirrus-ci.org/)는 주로 Linux aarch64 및 MacOS Arm64 휠 업로드를 실행합니다. [이 검사의 설정 파일을 참고하세요.](https://github.com/numpy/numpy/blob/main/.cirrus.star)

##### 휠 빌드 테스트하기

Numpy는 현재 지속적 통합 서비스를 통해 휠을 빌드하기 위해 [cibuildwheel](https://cibuildwheel.readthedocs.io/en/stable/)을 사용합니다. 리소스를 절약하기 위해 cibuildwheel 휠 빌더는 기본적으로 모든 PR이나 main에 대한 모든 커밋에서 실행되지는 않습니다.

풀 리퀘스트가 휠 빌더를 깨뜨리지 않는지 테스트하려면 PR의 최신 커밋의 커밋 메시지 첫 줄에 `[wheel build]`를 덧붙이면 됩니다. 모든 휠 빌드를 실행하는 것은 느리고 비용이 많이 들므로 빌드와 관련된 PR에서만 그렇게 하세요.

github actions로 빌드한 휠(64비트 Linux, x86-64 macOS, 32/64비트 Windows 포함)은 zip 파일의 아티팩트로 업로드됩니다. “Wheel builder” 액션의 Summary 페이지에서 접근할 수 있습니다. Cirrus CI로 빌드한 aarch64 Linux 및 arm64 macOS 휠은 아티팩트로 제공되지 않습니다. 또한 휠은 다음 조건에서 <https://anaconda.org/scientific-python-nightly-wheels/> 에 업로드됩니다.

- 매주 실행되는 cron 작업에 의한 경우
- GitHub Actions 또는 Cirrus 빌드를 수동으로 실행한 경우(적절한 권한이 필요함)

`v`로 시작하는 저장소 태그가 빌드를 실행한 경우 휠은 <https://anaconda.org/multibuild-wheels-staging/> 에 업로드됩니다.

### 메일링 리스트의 의견 구하기

새 기능이나 API 변경을 계획한다면 먼저 NumPy [메일링 리스트](https://mail.python.org/mailman/listinfo/numpy-discussion)에 이메일을 보내 의견을 구하는 것이 가장 현명합니다. 일주일 안에 답을 받지 못했다면 리스트에 다시 알려도 괜찮습니다.

### 변경을 메인 저장소에 병합하도록 요청하기

작업이 끝났다고 생각되면 풀 리퀘스트(PR)를 만들 수 있습니다. 변경에 API 수정이나 함수의 추가/수정이 포함된다면 `doc/release/upcoming_changes/README.rst` 파일의 안내와 형식을 따라 `doc/release/upcoming_changes/` 디렉터리에 릴리스 노트를 추가하세요.

풀 리퀘스트 제목에는 커밋 메시지와 같은 접두사 규칙(예: `BUG:`, `ENH:`, `DOC:`)을 사용하세요. 그러면 PR에 라벨을 자동으로 붙일 수 있습니다.

### PR 검토받기

우리는 풀 리퀘스트를 가능한 한 빨리, 보통 일주일 안에 검토합니다. 2주 안에 검토 의견을 받지 못했다면 PR에 댓글을 추가해 피드백을 자유롭게 요청하세요(유지 관리자에게 알림이 갑니다).

PR이 크거나 복잡하다면 numpy-discussion 메일링 리스트에서 의견을 구하는 것도 유용할 수 있습니다.

### main에 리베이스하기

이 작업은 업스트림 NumPy GitHub 저장소의 변경으로 기능 브랜치를 갱신합니다. 꼭 필요하지 않다면, 아마 작업을 마쳤을 때를 제외하고는 되도록 하지 마세요. 첫 단계는 업스트림의 새 커밋으로 원격 저장소를 갱신하는 것입니다:

```python
git fetch upstream
```

다음으로 기능 브랜치를 갱신해야 합니다:

```python
# go to the feature branch
git checkout my-new-feature
# make a backup in case you mess up
git branch tmp my-new-feature
# rebase on upstream main branch
git rebase upstream/main
```

업스트림에서도 변경된 파일을 변경했다면 해결해야 하는 병합 충돌이 생길 수 있습니다. 이 경우 도움이 필요하면 [아래](#recovering-from-mess-up)를 참고하세요.

마지막으로 리베이스에 성공하면 백업 브랜치를 제거합니다:

```python
git branch -D tmp
```

참고

업스트림을 다시 브랜치에 병합하는 것보다 main에 리베이스하는 것이 좋습니다. 기능 브랜치에서 작업할 때 `git merge`와 `git pull`을 사용하는 것은 권장하지 않습니다.

### 잘못된 작업에서 복구하기

때때로 병합이나 리베이스를 망칠 때가 있습니다. 다행히 Git에서는 그런 실수를 비교적 쉽게 복구할 수 있습니다.

리베이스하는 중에 망쳤다면 다음을 실행합니다:

```python
git rebase --abort
```

리베이스한 뒤에 망쳤다는 것을 알았다면 다음을 실행합니다:

```python
# reset branch back to the saved point
git reset --hard tmp
```

백업 브랜치를 만드는 것을 잊었다면 다음을 실행합니다:

```python
# look at the reflog of the branch
git reflog show my-feature-branch

8630830 my-feature-branch@{0}: commit: BUG: io: close file handles immediately
278dd2a my-feature-branch@{1}: rebase finished: refs/heads/my-feature-branch onto 11ee694744f2552d
26aa21a my-feature-branch@{2}: commit: BUG: lib: make seek_gzip_factory not leak gzip obj
...

# reset the branch to where it was before the botched rebase
git reset --hard my-feature-branch@{2}
```

실제로 망친 것은 아니지만 병합 충돌이 있다면 그 충돌을 해결해야 합니다.

## 추가로 할 수 있는 일

### 커밋 이력 다시 작성하기

참고

자신의 기능 브랜치에 대해서만 이 작업을 하세요.

커밋에 부끄러운 오타가 있나요? 아니면 후세에 보이고 싶지 않은 잘못된 시작을 여러 번 했나요?

이는 *대화형 리베이스*로 해결할 수 있습니다.

커밋 이력이 다음과 같다고 합시다:

```python
git log --oneline
eadc391 Fix some remaining bugs
a815645 Modify it so that it works
2dec1ac Fix a few bugs + disable
13d7934 First implementation
6ad92e5 * masked is now an instance of a new object, MaskedConstant
29001ed Add pre-nep for a couple of structured_array_extensions.
...
```

그리고 `6ad92e5`는 `main` 브랜치의 마지막 커밋입니다. 다음과 같이 변경하고 싶다고 합시다.

- `13d7934`의 커밋 메시지를 더 알맞은 것으로 다시 작성합니다.
- `2dec1ac`, `a815645`, `eadc391` 커밋을 하나로 합칩니다.

다음과 같이 합니다:

```python
# make a backup of the current state
git branch tmp HEAD
# interactive rebase
git rebase -i 6ad92e5
```

그러면 다음 텍스트가 들어 있는 편집기가 열립니다:

```python
pick 13d7934 First implementation
pick 2dec1ac Fix a few bugs + disable
pick a815645 Modify it so that it works
pick eadc391 Fix some remaining bugs

# Rebase 6ad92e5..eadc391 onto 6ad92e5
#
# Commands:
#  p, pick = use commit
#  r, reword = use commit, but edit the commit message
#  e, edit = use commit, but stop for amending
#  s, squash = use commit, but meld into previous commit
#  f, fixup = like "squash", but discard this commit's log message
#
# If you remove a line here THAT COMMIT WILL BE LOST.
# However, if you remove everything, the rebase will be aborted.
#
```

원하는 것을 달성하기 위해 다음과 같이 변경합니다:

```python
r 13d7934 First implementation
pick 2dec1ac Fix a few bugs + disable
f a815645 Modify it so that it works
f eadc391 Fix some remaining bugs
```

이는 (i) `13d7934`의 커밋 메시지를 편집하고 (ii) 마지막 세 커밋을 하나로 합치겠다는 뜻입니다. 이제 저장하고 편집기를 종료합니다.

그러면 Git이 즉시 커밋 메시지를 편집할 수 있는 편집기를 띄웁니다. 메시지를 수정하면 다음 출력을 얻습니다:

```python
[detached HEAD 721fc64] FOO: First implementation
 2 files changed, 199 insertions(+), 66 deletions(-)
[detached HEAD 0f22701] Fix a few bugs + disable
 1 files changed, 79 insertions(+), 61 deletions(-)
Successfully rebased and updated refs/heads/my-feature-branch.
```

이제 이력은 다음과 같습니다:

```python
0f22701 Fix a few bugs + disable
721fc64 ENH: Sophisticated feature
6ad92e5 * masked is now an instance of a new object, MaskedConstant
```

잘못되었다면 [위](#recovering-from-mess-up)에서 설명한 대로 다시 복구할 수 있습니다.

### GitHub에서 브랜치 삭제하기

```python
git checkout main
# delete branch locally
git branch -D my-unwanted-branch
# delete branch on github
git push origin --delete my-unwanted-branch
```

참고: <https://stackoverflow.com/questions/2003505/how-do-i-delete-a-git-branch-locally-and-remotely>

### 여러 사람이 하나의 저장소 공유하기

다른 사람들과 함께 어떤 작업을 하면서 모두 같은 저장소, 심지어 같은 브랜치에 커밋하고 싶다면 GitHub를 통해 공유하면 됩니다.

먼저 forking에 설명된 대로 NumPy를 자신의 계정으로 포크하세요.

그런 다음 포크한 저장소의 github 페이지(예: `https://github.com/your-user-name/numpy`)로 이동합니다.

‘Admin’ 버튼을 클릭하고 다른 사람을 저장소의 협력자로 추가합니다.

![../../../../numpy/_images/pull_button.png.webp](../../../numpy/_images/pull_button.png.webp)

이제 그 사람들은 모두 다음을 실행할 수 있습니다:

```python
git clone git@github.com:your-user-name/numpy.git
```

`git@`으로 시작하는 링크는 ssh 프로토콜을 사용하며 읽기와 쓰기가 가능하고, `git://`로 시작하는 링크는 읽기 전용이라는 점을 기억하세요.

그러면 협력자는 평소와 같은 방법으로 그 저장소에 직접 커밋할 수 있습니다:

```python
git commit -am 'ENH - much better code'
git push origin my-feature-branch # pushes directly into your repo
```

### 기존 풀 리퀘스트의 변경 체크아웃하기

풀 리퀘스트의 변경을 테스트하거나 새 풀 리퀘스트에서 작업을 이어 가려면 커밋을 포크한 저장소의 로컬 브랜치로 복제해야 합니다.

먼저 linking-to-upstream에 설명된 대로 업스트림이 메인 저장소를 가리키는지 확인하세요.

그런 다음 변경을 가져와 로컬 브랜치를 만듭니다. `$ID`가 풀 리퀘스트 번호이고 `$BRANCHNAME`이 만들려는 *새 로컬* 브랜치의 이름이라고 합시다:

```python
git fetch upstream pull/$ID/head:$BRANCHNAME
```

새로 만든 브랜치를 체크아웃합니다:

```python
git checkout $BRANCHNAME
```

이제 풀 리퀘스트의 변경을 갖게 되었습니다.

### 저장소 살펴보기

저장소의 브랜치와 커밋을 그래프로 보려면 다음을 실행합니다:

```python
gitk --all
```

이 브랜치의 커밋을 선형 목록으로 보려면 다음을 실행합니다:

```python
git log
```

### 백포트

백포트는 NumPy의 `main` 브랜치에 커밋된 새 기능/수정을 안정 릴리스 브랜치로 다시 복사하는 과정입니다. 이를 위해 백포트 대상 브랜치에서 새 브랜치를 만들고, `numpy/main`에서 원하는 커밋을 체리픽한 다음, 백포트가 들어 있는 브랜치에 대한 풀 리퀘스트를 제출합니다.

1. 먼저 작업할 브랜치를 만들어야 합니다. 이 브랜치는 (main이 아니라) 이전 버전의 NumPy를 기반으로 해야 합니다:

   ```python
   # Make a new branch based on numpy/maintenance/1.8.x,
   # backport-3324 is our new name for the branch.
   git checkout -b backport-3324 upstream/maintenance/1.8.x
   ```
2. 이제 `git cherry-pick`을 사용해 main의 변경을 이 브랜치에 적용해야 합니다:

   ```python
   # Update remote
   git fetch upstream
   # Check the commit log for commits to cherry pick
   git log upstream/main
   # This pull request included commits aa7a047 to c098283 (inclusive)
   # so you use the .. syntax (for a range of commits), the ^ makes the
   # range inclusive.
   git cherry-pick aa7a047^..c098283
   ...
   # Fix any conflicts, then if needed:
   git cherry-pick --continue
   ```
3. 여기서 체리픽할 때 충돌이 생길 수 있습니다. 이러한 충돌은 병합/리베이스 충돌과 같은 방법으로 해결합니다. 다만 여기서는 `git blame`을 사용해 main과 백포트된 브랜치의 차이를 보고 아무것도 망가지지 않았는지 확인할 수 있습니다.
4. 새 브랜치를 Github 저장소에 푸시합니다:

   ```python
   git push -u origin backport-3324
   ```
5. 마지막으로 Github를 사용해 풀 리퀘스트를 만듭니다. main이 아니라 유지 관리 브랜치를 대상으로 하는지 확인하세요. Github는 보통 main을 대상으로 풀 리퀘스트를 만들도록 제안합니다.

### 메인 저장소에 변경 푸시하기

*메인 NumPy 저장소에 대한 커밋 권한이 필요합니다.*

기능 브랜치에 NumPy의 `main` 또는 `maintenance` 브랜치에 넣을 “준비된” 변경이 있다면 다음과 같이 `upstream`에 푸시할 수 있습니다.

1. 먼저 대상 브랜치에 병합하거나 리베이스합니다.

   1. 서로 관련 없는 커밋 몇 개뿐이라면 리베이스가 좋습니다:

      ```python
      git fetch upstream
      git rebase upstream/main
      ```

      [main에 리베이스하기](#rebasing-on-main)을 참고하세요.
   2. 모든 커밋이 관련되어 있다면 병합 커밋을 만듭니다:

      ```python
      git fetch upstream
      git merge --no-ff upstream/main
      ```
2. 푸시할 내용이 타당해 보이는지 확인합니다:

   ```python
   git log -p upstream/main..
   git log --oneline --graph
   ```
3. 업스트림에 푸시합니다:

   ```python
   git push upstream my-feature-branch:main
   ```

참고

`git push`에 `-n` 플래그를 사용해 원하는 변경을 원하는 위치에 푸시하려는 것인지 먼저 확인하는 것이 대체로 좋습니다.
