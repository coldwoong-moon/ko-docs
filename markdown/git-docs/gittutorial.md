<!-- 원문: https://git-scm.com/docs/gittutorial | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# gittutorial(7)

## 이름

gittutorial - 초보자를 위한 Git 입문

## 설명

Git은 다른 사람과 코드를 함께 작업하고, 코드를 백업하고, 프로젝트를 이전 버전으로 되돌리고, 프로젝트가 시간에 따라 어떻게 바뀌었는지 추적하는 등 많은 일을 할 수 있게 해 주는 프로그램입니다.

이 튜토리얼에서는 새 Git 프로젝트를 만들고, 변경하고, 인터넷에 업로드하는 방법을 설명합니다. Git을 조금 써 본 적이 있다면 보통 1시간이 채 걸리지 않으며, 그렇지 않다면 1~2시간 정도 걸립니다.

`git commit`, `git add`, `git diff`, `git status`, `git push` 명령의 사용법을 보여 드리겠습니다.

## 무엇을 하게 되나요

Git을 사용하면 비디오 게임의 체크포인트처럼 코드의 스냅샷을 찍을 수 있습니다. 이 스냅샷을 "커밋(commit)"이라고 합니다. 어떤 파일을 커밋에 저장할지는 직접 정합니다.

Git은 커밋을 저장할 때 커밋에 있는 모든 파일의 사본을 `.git`이라는 폴더 안의 데이터베이스에 저장합니다. 이것을 "Git 저장소(repository)"라고 합니다.

이 튜토리얼에서는 다음 작업을 하는 방법을 보여 드립니다.

1. `git init` 명령으로 폴더에 Git 저장소를 만듭니다. 그러면 Git이 모든 커밋을 저장하는 `.git` 폴더가 만들어집니다.
2. 커밋에 넣을 파일을 Git에 알려 줍니다
3. 커밋을 만듭니다
4. 파일을 변경하고 새 버전으로 새 커밋을 만듭니다
5. 실험적으로 변경해 보고 그 변경을 버립니다

Git을 사용해 코드를 인터넷에 올리는 방법도 설명합니다.

## 명령줄과 그래픽 인터페이스

Git은 명령줄 프로그램이지만, 커뮤니티에서 만든 Git용 그래픽 인터페이스도 많이 있습니다. 텍스트 편집기에 Git 통합 기능이 내장되어 있을 수도 있습니다.

이 튜토리얼에서는 명령줄에서 Git을 사용하는 방법을 안내합니다. 그래픽 인터페이스는 종류가 매우 많아서 각각에서 어떻게 하는지는 안내할 수 없습니다.

명령줄과 그래픽 인터페이스는 언제든지 자유롭게 오가며 사용할 수 있습니다.

## 1단계: Git이 설치되어 있는지 확인하기

이 튜토리얼을 진행하려면 다음이 필요합니다.

1. 설치된 Git. 이미 설치되어 있을 수도 있으며, 그렇지 않다면 <https://git-scm.com/install/> 에 설치 방법이 있습니다
2. 사용할 터미널. Windows에서는 Git을 설치할 때 함께 제공되는 Git Bash를 사용할 수 있습니다.

터미널에서 다음을 실행하면 Git이 설치되어 있는지 확인할 수 있습니다.

```text
$ git --version
```

다음과 비슷한 내용이 출력됩니다.

```text
git version 2.54.0
```

정확한 버전은 그다지 중요하지 않습니다. 이 튜토리얼은 2.23.0 이후의 모든 Git 버전에서 동작하도록 만들어졌습니다.

## 2단계: Git에 자신을 소개하기 {#step_2}

컴퓨터에서 Git을 처음 사용할 때는 Git에 이름과 공개 이메일 주소를 알려 주는 것이 좋습니다. 그러지 않으면 Git이 경고를 많이 표시합니다. 다음을 실행하면 됩니다.

```text
$ git config --global user.name "Namey McName"
$ git config --global user.email you@example.com
```

이름과 이메일은 함께 작업하는 다른 사람들이 누가 변경했는지 알 수 있게 하기 위한 것입니다. 원하는 값으로 아무렇게나 설정할 수 있습니다.

이름과 이메일이 설정되었는지 확인하려면 다음 명령을 실행하면 됩니다. 이름과 이메일이 표시되어야 합니다.

```text
$ git config user.name
$ git config user.email
```

다음으로, 이 명령을 실행하여 기본 브랜치 이름을 (`master` 대신) `main`으로 설정하도록 Git을 구성합니다. 브랜치가 무엇인지 아직은 설명할 수 없지만, Git은 [곧 `main`을 기본값으로 바꿀 예정](https://sfconservancy.org/news/2020/jun/23/gitbranchname/)이며, 이렇게 설정해 두면 14단계에서 몹시 성가신 문제를 피할 수 있습니다.

```text
$ git config --global init.defaultBranch main
```

아무 출력이 없으면 성공한 것입니다.

!!! note "Note"

    프로젝트마다 다른 이메일 주소를 설정할 수도 있지만 여기서는 다루지 않습니다.

## 3단계: 빈 폴더와 파일 1개 만들기

터미널에서 빈 폴더를 만들고 그 안으로 이동합니다. 나중에는 이 튜토리얼과 같은 단계를 따라 기존 프로젝트를 Git으로 관리하기 시작할 수도 있지만, 여기서는 튜토리얼을 따라 하는 모든 사람이 똑같은 파일을 갖도록 빈 프로젝트를 사용하겠습니다.

예를 들어, 다음 명령을 실행하여 `myproject`라는 폴더를 만듭니다.

```text
$ mkdir myproject
$ cd myproject
```

다음으로, 작업할 대상이 있도록 텍스트 편집기를 사용해 이 폴더에 파일을 만듭니다.

다음 내용으로 README.md라는 파일을 만듭니다.

```text
We're doing a Git tutorial!
We need 2 lines in this file so here's a second one
```

`README.md`를 저장하고 나중에 쉽게 편집할 수 있도록 텍스트 편집기에 열어 둡니다. 정확한 내용은 그다지 중요하지 않지만, 뒤에 나오는 출력 예제에서 이 내용을 사용합니다.

다음과 같이 `ls`를 실행하면 파일이 올바른 위치에 있는지 확인할 수 있습니다.

```text
$ ls
```

출력은 다음과 같아야 합니다.

```text
README.md
```

## 4단계: Git 저장소 만들기

Git 저장소를 사용하면 코드의 스냅샷을 저장할 수 있습니다. 스냅샷을 찍을 때마다 Git은 스냅샷에 있는 모든 파일 내용의 사본을 저장합니다.

믿기 어려울 수도 있지만, Git은 압축을 사용하므로 디스크 공간을 많이 쓰지 않고도 수만 개의 스냅샷을 쉽게 저장할 수 있습니다.

`git init` 명령을 실행하면 컴퓨터의 어떤 폴더에든 Git 저장소를 만들 수 있습니다.

다음과 같이 방금 만든 폴더에서 `git init`을 실행합니다.

```text
$ git init
```

Git은 다음과 같이 응답합니다.

```text
Initialized empty Git repository in .git/
```

`.git`이라는 새 숨김 폴더가 만들어진 것을 볼 수 있을 것입니다. 이 폴더를 직접 사용할 필요는 전혀 없지만, 커밋이 저장되는 곳입니다.

## 5단계: 첫 커밋 만들기

다음으로, 디렉터리에 있는 모든 파일의 스냅샷을 찍고 Git에 저장하도록 하겠습니다. Git은 이 스냅샷을 "커밋"이라고 부릅니다. Git에서 커밋을 만드는 과정은 두 단계입니다. 먼저 `git add`를 실행한 다음 `git commit`을 실행해야 합니다.

과정이 두 단계인 이유는 폴더에 있는 파일을 *모두* 커밋에 저장하고 싶지 않을 때가 있기 때문입니다. 예를 들어 프로그램을 바이너리로 컴파일한다면, 프로그램의 소스 코드는 커밋에 넣되 컴파일된 바이너리는 넣지 않기를 원할 수 있습니다. `.gitignore` 파일을 사용해도 도움이 됩니다.

지금은 폴더와 모든 하위 폴더에 있는 파일을 전부 담은 커밋을 저장하겠습니다.

커밋을 만드는 첫 단계는 `git add`를 사용해 커밋에 포함할 파일을 Git에 알려 주는 것입니다. Git에 "모든 파일을 포함하라"고 알리려면 다음 명령을 실행합니다.

```text
$ git add .
```

성공했는지 확인하려면 `git status`를 실행하면 됩니다. 출력은 다음과 같아야 합니다.

```text
$ git status
On branch main

No commits yet

Changes to be committed:
  (use "git rm --cached <file>..." to unstage)
        new file:   README.md
```

다음으로, 다음과 같이 `git commit` 명령을 사용해 커밋을 만들 수 있습니다.

```text
$ git commit -m "Initial commit"
```

`-m` 플래그는 "message"를 뜻하며, 무엇을 하고 있었는지 미래의 자신에게 메모를 남길 수 있게 해 줍니다. 메시지(이 예제에서는 "Initial commit")에는 원하는 내용을 무엇이든 쓸 수 있습니다.

출력은 다음과 같아야 합니다.

```text
[main (root-commit) 4a7e367] Initial commit
 1 file changed, 2 insertions(+)
 create mode 100644 README.md
```

이제 프로젝트의 첫 버전을 Git에 저장했습니다!

## `git status`는 매우 중요합니다

`git status`는 Git 저장소의 현재 상태를 보여 줍니다. 매우 다양한 정보를 제공할 수 있고 해석하려면 연습이 필요하므로, 이 튜토리얼에는 여러 상황에서 `git status`의 출력을 해석하는 방법에 대한 예제가 여러 개 있습니다.

Git 명령을 실행하기 전과 후에 `git status`를 실행하여 무엇이 어떻게 바뀌었는지 확인하면 유용할 때가 많습니다.

## 6단계: 변경하기

이제 파일을 변경하고 그 변경 사항을 검토하는 방법을 알아보겠습니다. 이 예제에서는 `README.md` 파일을 수정하지만, 다른 파일을 편집해도 됩니다.

먼저 즐겨 쓰는 텍스트 편집기로 `README.md`를 열고, 작거나 엉뚱한 변경을 한 다음 저장합니다. 이 예제에서는 첫 줄을 편집하여 느낌표를 더 추가하겠습니다.

```text
We're doing a Git tutorial!!!!
```

다음으로, 터미널에서 `git status` 명령을 실행하여 마지막 Git 커밋 이후 변경한 내용의 요약을 확인합니다.

```text
$ git status
```

출력은 다음과 비슷할 것입니다.

```text
On branch main

Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
        modified:   README.md
```

이 출력은 마지막으로 커밋한 이후 `README.md`를 변경했다는 뜻입니다.

다음으로, `README.md`를 어떻게 변경했는지 자세히 보고 싶다면 `git diff`를 실행하면 됩니다.

```text
$ git diff
```

출력은 다음과 비슷할 것입니다.

```text
diff --git a/README.md b/README.md
index ffa8b85..a49e4b0 100644
--- a/README.md
+++ b/README.md
@@ -1,2 +1,2 @@
-We're doing a Git tutorial!
+We're doing a Git tutorial!!!!
 We need 2 lines in this file so here's a second one
```

이 출력은 한 줄(`We`'re `doing a Git tutorial`!)을 삭제하고 한 줄(`We`'re `doing a Git tutorial`!!!!)을 추가했다는 뜻입니다. 기본적으로 Git은 제거한 줄을 빨간색으로, 추가한 줄을 초록색으로 표시합니다. 제거된 줄은 빼기 기호 `-`로 시작하고, 추가된 줄은 더하기 기호 `+`로 시작합니다.

## 7a단계: 두 번째 커밋 만들기

이제 `README.md`를 변경했으니 커밋을 하나 더 만들어 보겠습니다. 첫 커밋을 만들 때와 같은 단계를 따릅니다.

먼저, 다음 커밋에 `README.md`의 새 버전을 포함하겠다고 Git에 알립니다.

```text
$ git add README.md
```

그런 다음 `git commit`을 다음과 같이 실행합니다.

```text
$ git commit -m "Update README"
```

출력은 다음과 같아야 합니다.

```text
[main 32e0171] Update README
 1 file changed, 1 insertion(+), 1 deletion(-)
```

이 출력은 1개 파일의 1줄을 변경했다는 점을 제외하면 새 커밋이 이전 커밋과 같다는 뜻입니다.

## 7b단계: 두 번째 커밋 만들기(간단한 방법)

위의 7a단계에서 명령 두 개를 실행하는 대신, 지름길로 이 명령을 실행할 수도 있습니다. 이 명령은 다음 작업을 합니다.

1. 가장 최근 커밋에 있는 모든 파일의 목록을 가져옵니다
2. 그 모든 파일의 현재 버전을 커밋합니다

```text
$ git commit -am "Update README"
```

`-a`는 "all"을 뜻합니다.

## `git status` 출력 이해하기: "untracked files"

이제 `git status` 출력에서 보게 될 용어인 "추적되지 않는 파일(untracked files)"을 살펴보겠습니다.

먼저 `example.txt`라는 새 파일을 만듭니다. 비어 있어도 됩니다.

그런 다음 `git status` 명령을 실행합니다. 다음과 같은 출력이 표시되어야 합니다.

```text
On branch main

Untracked files:
  (use "git add <file>..." to include in what will be committed)
        example.txt

nothing added to commit but untracked files present (use "git add" to track)
```

여기에는 "추적되지 않는 파일"의 목록이 있습니다. 추적되지 않는 파일은 최신 커밋에 속하지 않았던 파일입니다. 기본적으로 Git은 이러한 파일을 무시합니다.

추적되지 않는 파일을 커밋하려면 다음과 같이 추가하면 됩니다.

```text
$ git add example.txt
```

그런 다음 `git commit`을 실행하여 커밋할 수 있습니다(단, 다음 절의 경고를 참고하세요!).

## 터미널 텍스트 편집기에 대한 경고

인수 없이 `git commit`을 실행하면 Git은 커밋 메시지를 편집할 수 있도록 터미널에서 텍스트 편집기를 엽니다. 이렇게 하면 더 자세한 내용을 담은 긴 커밋 메시지를 쓸 수 있습니다. 기본적으로 Git은 `vi` 텍스트 편집기를 사용하는데, 익숙하지 않으면 사용하기가 몹시 어렵습니다. Windows에서는 이 문제를 피할 수 있도록 Git 설치 프로그램이 설치 중에 텍스트 편집기를 설정하라고 묻습니다.

`vi`에 갇혔다는 신호로는, 갑자기 입력이 되지 않고 화면 왼쪽 아래에 물결표 `~` 문자가 보이는 것 등이 있습니다.

Git이 `vi`를 열었는데 다른 편집기를 사용하고 싶다면 다음과 같이 처리하면 됩니다.

1. `Escape` 키를 누른 다음 `:q`!를 입력하고 `Enter`를 눌러 종료합니다
2. `git config --global core.editor YOUR_PREFERRED_EDITOR`를 실행하여 사용할 편집기를 구성합니다. 예를 들어 `nano`는 많은 시스템에서 사용할 수 있으며 기본적인 사용법이 화면에 표시됩니다. [흔히 쓰는 몇 가지 편집기를 구성하는 방법](https://git-scm.com/book/en/v2/Appendix-C:-Git-Commands-Setup-and-Config#ch_core_editor)의 목록이 있습니다.
3. `git commit`을 다시 실행합니다

아직 텍스트 편집기를 설정하고 싶지 않다면, 이 튜토리얼의 앞부분에서 한 것처럼 `git commit -m`"your `message`"를 사용해도 됩니다.

## 8단계: 변경한 뒤 버리기

Git의 가장 유용한 점 중 하나는 안전하게 실험할 수 있다는 것입니다. 언제든지 이전 버전으로 돌아갈 수 있으므로 코드를 변경하기를 두려워할 필요가 전혀 없습니다.

실험을 시작하기 전에 `git status`를 실행하여 Git 저장소의 현재 상태를 확인합니다.

```text
$ git status
On branch main

nothing to commit, working tree clean
```

이 "working tree clean" 메시지는 마지막 커밋 이후 변경 사항이 없다는 뜻입니다.

이제 `README.md`를 변경하고 `git status`를 다시 실행합니다. 지난번처럼 다음과 같은 메시지가 표시되어야 합니다.

```text
$ git status
On branch main

Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
        modified:   README.md
```

이는 마지막 커밋 이후 `README.md`가 변경되었다는 뜻입니다. 하지만 이 변경은 실제로 원하는 것이 아니므로 되돌려 보겠습니다! `git restore` 명령을 사용하면 `README.md`를 가장 최근 커밋 때의 상태로 복원할 수 있습니다.

**경고**: `git restore`는 되돌릴 수 없습니다! 실행할 때마다 마지막 커밋 이후의 변경 사항을 버려도 괜찮은지 반드시 확실히 해야 합니다.

```text
$ git restore README.md
```

이제 `README.md`를 다시 엽니다. 변경 사항이 취소된 것을 볼 수 있어야 합니다.

## 여기서 멈춰도 됩니다!

지금까지 배운 명령(`git init`, `git add`, `git commit`, `git diff`, `git status`, `git restore`)만으로도 Git을 충분히 잘 활용할 수 있습니다.

이 명령들을 사용하면 코드의 과거 버전 사본을 컴퓨터에 보관하고, 코드를 크게 변경하는 실험을 안전하게 할 수 있습니다.

Git을 이렇게 사용하면 모든 코드는 자신의 컴퓨터에만 있습니다. 하지만 다른 사람이 사용하거나 백업해 둘 수 있도록 코드를 인터넷에 올리고 싶다면 명령을 하나 더 배워야 합니다. 바로 `git push`입니다.

이 튜토리얼의 나머지 부분에서는 코드를 인터넷의 Git 저장소에 업로드하는 방법을 다룹니다. 대략적인 과정은 다음과 같습니다.

1. Git 호스트에 계정을 만듭니다
2. Git이 Git 호스트에 로그인하여 변경할 수 있도록 구성합니다
3. `git push origin main`을 실행하여 코드를 업로드합니다

Git 호스트의 UI를 다루는 일은 까다로울 수 있으며, UI가 자주 바뀌기 때문에 정확한 방법을 안내하기는 어렵습니다. 이미 Git을 아는 "Git 친구"에게서 Git을 배우는 것은 오랜 전통이므로, 그런 친구가 있다면 막혔을 때 도움을 청하는 것도 좋습니다. Git에서는 같은 일을 여러 방법으로 할 수 있으므로 친구가 조금 다른 방법을 제안할 수도 있습니다. 끝부분에는 이 튜토리얼을 진행하면서 사람들이 가장 흔히 겪은 문제를 다루는 문제 해결 가이드도 있습니다.

## 9단계: Git 호스트에 계정 만들기

코드를 인터넷에 올리려면 어딘가에 호스팅해야 합니다. 가장 쉬운 방법은 Git 호스트에 가입하는 것입니다. <https://git-scm.com/tools/hosting> 에 Git 호스트의 목록이 있으며, 그중 다수가 무료 계정을 제공합니다. GitHub와 GitLab은 많이 쓰이는 호스트입니다.

서버를 운영하는 데 익숙하다면 SSH로 연결하거나 오픈 소스 Git 포지(forge) 소프트웨어를 서버에 연결하는 등 인터넷에 Git 저장소를 호스팅하는 다른 방법도 있습니다.

## 10단계(Mac/Linux 전용): 필요한 경우 SSH 키 만들기

Git이 변경 사항을 다른 Git 저장소에 업로드하려면 그 저장소에 로그인할 방법이 필요합니다. 가장 널리 쓰이는 방법 중 하나는 SSH 키를 사용하는 것입니다.

Windows에서는 이 단계와 다음 단계를 건너뛰어도 됩니다. Git for Windows에는 로그인을 처리하는 [Git Credential Manager](https://github.com/git-ecosystem/git-credential-manager)가 함께 제공되기 때문입니다.

SSH 키가 아직 없다면 만들어야 합니다. SSH 키가 이미 있는지는 다음을 실행하여 확인할 수 있습니다.

```text
$ ls ~/.ssh/*.pub
```

SSH 키가 아직 없다면 다음을 실행합니다.

```text
$ ssh-keygen
```

`ssh-keygen`은 몇 가지 세부 정보를 묻습니다. 가장 쉬운 방법은 끝날 때까지 모든 프롬프트에서 Enter를 누르는 것입니다.

!!! note "Note"

    이 튜토리얼에 있는 SSH 사용법에 관한 조언은 모두 되도록 빨리 동작하게 만드는 것을 목표로 합니다. SSH를 안전하게 설정하는 것은 이 튜토리얼의 범위를 한참 벗어납니다. 조직에 보안 팀이 있다면, Git 인증을 구성하는 적절한 방법에 대해 매우 다른 의견을 가지고 있을 수 있습니다.

## 11단계(Mac/Linux 전용): Git 호스트에 SSH 공개 키 알려 주기

먼저, 다음과 같이 SSH 키를 찾습니다.

```text
$ ls ~/.ssh/*.pub
```

그러면 다음과 비슷한 내용이 출력됩니다. 정확한 파일 이름은 키의 유형에 따라 다릅니다. 중요한 점은 `.pub`으로 끝나는 파일 이름을 찾는 것입니다("pub"은 "public"을 뜻합니다).

```text
/home/alice/.ssh/id_ed25519.pub
```

그 파일의 내용을 클립보드에 복사합니다. 한 가지 방법은 (파일 이름을 알맞은 파일 이름으로 바꾸어) 다음 명령을 실행한 다음 출력을 복사하는 것입니다.

```text
cat /home/alice/.ssh/id_ed25519.pub
```

그런 다음 선택한 Git 호스트의 계정에 로그인하여 SSH 키를 알맞은 위치에 붙여 넣습니다. Git 호스트에 따라 다르지만 보통 설정의 "SSH keys" 아래에 있습니다. SSH 키의 유형을 묻는다면 "Authentication Key"와 비슷한 것을 찾으세요.

여기까지 했다면 끝입니다! Git은 자동으로 SSH 키를 사용해 연결을 시도합니다.

## 12단계: Git 호스트에 빈 Git 저장소 만들기 {#step_12}

Git 호스트의 웹사이트로 가서 새 Git 저장소를 만듭니다. "create a README.md", "add a license" 또는 이와 비슷한 옵션이 있다면 반드시 모두 사용하지 않도록 선택하세요.

**경고**: 공개 저장소를 만들고 자신의 저장소를 그곳에 푸시하면, 이름과 이메일 주소는 물론 커밋한 모든 파일의 내용과 그 파일의 모든 이전 버전이 공개 인터넷에 올라갑니다. 일부 Git 호스트에는 정보를 비공개로 유지할 수 있도록 비공개 저장소를 만드는 옵션이 있습니다.

## 13단계: 저장소의 주소 찾기

이제 Git 호스트에 있는 저장소의 주소를 찾습니다.

Mac/Linux 안내에 따라 SSH 키를 설정했다면 다음과 같은 "SSH" 주소를 찾습니다.

```text
git@git.example.com:username/repo.git
```

Windows를 사용한다면 다음과 같은 "HTTPS" 주소를 찾습니다.

```text
https://git.example.com/username/repo.git
```

(여기서 `example.com`, `username`, `repo`는 실제 값으로 바뀝니다.)

`https://`로 시작하는 주소만 찾을 수 있는데 SSH 주소가 필요하다면, 대개 `https://`를 `git@`으로 바꾸고 도메인 이름 뒤의 `/`를 `:`으로 바꾸어 SSH 형식으로 변환할 수 있습니다. 방법은 다음과 같습니다.

```text
https://git.example.com/username/repo
^^^^^^^^               ^
replace with "git@"    replace with ":"
```

## 14단계: 변경 사항 푸시하기 {#step_14}

드디어 로컬 Git 저장소의 정보를 인터넷에 있는 저장소로 보낼 준비가 되었습니다!

먼저, 터미널에서 `git remote add`를 실행하여 Git에 다른 저장소에 대해 알려 줍니다(`git@example.com:username/repo.git`을 13단계에서 찾은 주소로 바꾸세요).

```text
$ git remote add origin git@example.com:username/repo.git
```

이렇게 하면 Git이 나중에 사용할 수 있도록 URL `git@example.com:username/repo.git`을 `origin`이라는 이름으로 Git 저장소의 구성에 저장합니다. 이 과정에서 실수했다면 `git remote remove origin`을 실행하고 다시 시도하면 됩니다.

그런 다음 `git push`로 정보를 보내도록 Git에 지시합니다(동작하지 않는다면 "`git push` 문제 해결" 절의 조언을 읽어 보세요!).

```text
$ git push --set-upstream origin main
```

Windows에서는 브라우저에서 Git 호스트에 로그인하라고 요청하는 Git Credential Manager 대화 상자가 나타날 것입니다.

이 `git push` 명령을 나누어 살펴보겠습니다.

- `origin`은 방금 `git remote add`로 추가한 Git 저장소(`git@example.com:username/repo.git`)를 가리킵니다. (`origin`뿐만 아니라) 어떤 이름이든 사용할 수 있지만, `git push`와 `git pull`의 기본값인 `origin`을 사용하면 더 편할 때가 많습니다.
- `main`은 현재 Git 브랜치의 이름입니다. 브랜치는 아직 다루지 않았지만, `main`은 기본 브랜치 이름입니다.
- `--set-upstream`은 이것을 `main` 브랜치에 대한 `git push`의 기본값으로 만들도록 Git에 지시합니다. 업스트림을 설정하고 나면 `git status`는 푸시하지 않은 커밋이 있는지도 알려 줍니다.

출력은 다음과 같아야 합니다.

```text
Enumerating objects: 7, done.
Counting objects: 100% (7/7), done.
Delta compression using up to 8 threads
Compressing objects: 100% (6/6), done.
Writing objects: 100% (7/7), 662 bytes | 662.00 KiB/s, done.
Total 7 (delta 0), reused 0 (delta 0), pack-reused 0 (from 0)
To example.com:username/repo
 * [new branch]      main -> main
branch 'main' set up to track 'origin/main'.
```

새 저장소를 설정하고 싶을 때마다 12~14단계를 반복하면 됩니다. 단, 한 가지 예외가 있습니다. `--set-upstream`은 처음 푸시할 때만 전달하면 됩니다. 그 이후에는 다음 명령만 실행하면 됩니다.

```text
$ git push origin main
```

## `git push` 문제 해결

`git push origin main`을 실행할 때 겪을 수 있는 주요 오류는 3가지입니다. `git push`를 실행할 때 오류가 나는 것은 사실 Git을 사용하는 과정의 큰 부분이므로, 축하합니다! 튜토리얼의 이 부분까지 왔다면 디버깅 경험을 보너스로 조금 얻게 됩니다.

오류가 발생하는 이유와 해결 방법을 안내합니다.

**문제 1: `main`으로 푸시했지만 실제로는 브랜치 이름이 `main`이 아닌 경우**

오류는 다음과 같습니다.

```text
$ git push origin main
error: src refspec main does not match any
```

이 문제는 [2단계](#step_2)에서 `init.defaultBranch`를 `main`으로 설정하지 않은 경우 발생할 수 있습니다.

현재 브랜치의 이름을 확인하려면 `git status`를 실행하면 됩니다. 예를 들어 다음 출력에서 현재 브랜치는 "master"입니다.

```text
$ git status
On branch master

...
```

브랜치를 푸시하는 방법에는 몇 가지가 있습니다.

- `git branch -m main`을 실행하여 브랜치 이름을 `main`으로 바꾼 다음 `git push origin main`을 실행합니다
- `git push origin master`를 실행합니다(여기서 `master`는 실제 현재 브랜치의 이름입니다)

**문제 2: SSH 오류**

오류는 다음과 같습니다.

```text
$ git push origin main
The authenticity of host 'github.com (140.82.116.3)' can't be established.
ED25519 key fingerprint is: SHA256:+DiY3wvvV6TuJJhbpZisF/zLDA0zPMSvHdkr4UvCOqU
This key is not known by any other names.
Are you sure you want to continue connecting (yes/no/[fingerprint])?
```

Git은 `git push` 중에 SSH를 사용해 연결하며, 이 메시지는 SSH가 전에 연결한 적이 없는 새 사이트에 연결할 때 표시됩니다.

가장 쉬운 처리 방법은 "yes"를 입력하고 Enter를 누르는 것입니다.

**문제 3: 저장소에 이미 커밋이 있는 경우**

오류는 다음과 같습니다.

```text
$ git push origin main
! [rejected]        main -> main (fetch first)
error: failed to push some refs to 'example.com:username/repo.git'
hint: Updates were rejected because the remote contains work that you do not
hint: have locally.
```

이와 같은 오류가 보인다면, Git 호스트에 저장소를 만들 때 호스트가 도움을 주려고 커밋을 추가했다는 뜻입니다. 오류 메시지의 "work that you do not have locally"가 바로 그것입니다.

[12단계](#step_12)를 다시 수행하면 해결할 수 있을 것입니다. 그런 다음에는 [14단계](#step_14)가 동작할 것입니다.

## 더 유용한 Git 명령

이 튜토리얼에서는 협업을 전혀 다루지 않지만, 혼자 Git을 사용할 때 유용할 만한 명령을 몇 가지 더 소개합니다.

- 컴퓨터에서 사용할 Git 저장소를 다운로드하려면 `git clone https://example.com/some/repo`를 실행하면 됩니다([git-clone(1)](git-clone.md)).
- 실수로 추가한 파일을 "추가 취소"하도록 Git에 지시하려면 `git rm --cached FILENAME`을 실행합니다([git-rm(1)](git-rm.md))
- 과거 커밋의 목록을 보려면 `git log`를 실행합니다([git-log(1)](git-log.md))
- 모든 커밋에는 `497588f53141b531a59ed888c7d2d9b8f8a6742d`와 같은 모양의 ID가 있습니다. `git log`에서 더 자세히 알고 싶은 커밋을 발견했다면 `git show COMMIT_ID`를 실행하여 이전 커밋 이후 그 커밋에서 변경된 내용을 볼 수 있습니다([git-show(1)](git-show.md))
- 자주 쓰는 Git 명령의 목록을 보려면 `git help`를 실행합니다([git-help(1)](git-help.md))

## GIT

[git(1)](git.md) 모음의 일부입니다.
