<!-- 원문: https://git-scm.com/docs/user-manual | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# Git 사용자 설명서

## 소개

Git은 빠른 분산 리비전 관리 시스템입니다.

이 설명서는 기본적인 UNIX 명령줄 사용 능력이 있지만 Git에 대한 사전 지식은 없는 사람이 읽을 수 있도록 만들어졌습니다.

[저장소와 브랜치](#repositories-and-branches)와 [Git 이력 살펴보기](#exploring-git-history)에서는 git을 사용하여 프로젝트를 페치하고 살펴보는 방법을 설명합니다. 소프트웨어 프로젝트의 특정 버전을 빌드하고 테스트하는 방법, 회귀를 찾는 방법 등을 배우려면 이 장들을 읽어 보세요.

실제 개발을 해야 하는 사람은 [Git으로 개발하기](#Developing-With-git)와 [다른 사람과 개발 공유하기](#sharing-development)도 읽는 것이 좋습니다.

그 뒤의 장에서는 더 전문적인 주제를 다룹니다.

포괄적인 참조 문서는 맨페이지나 [git-help(1)](git-help.md) 명령으로 볼 수 있습니다. 예를 들어 `git clone <repo>` 명령의 경우 다음 중 하나를 사용할 수 있습니다.

```text
$ man git-clone
```

또는:

```text
$ git help clone
```

후자의 경우 원하는 설명서 뷰어를 사용할 수 있습니다. 자세한 내용은 [git-help(1)](git-help.md)를 참고하세요.

설명 없이 Git 명령을 간략하게 살펴보려면 [Git 빠른 참조](#git-quick-start)도 참고하세요.

마지막으로, 이 설명서를 더 완전하게 만드는 데 도움을 줄 수 있는 방법은 [이 설명서에 대한 참고 사항과 할 일 목록](#todo)을 참고하세요.

## 저장소와 브랜치

### Git 저장소를 얻는 방법

이 설명서를 읽으면서 실험해 볼 Git 저장소가 있으면 유용합니다.

가장 좋은 방법은 [git-clone(1)](git-clone.md) 명령을 사용하여 기존 저장소의 사본을 다운로드하는 것입니다. 염두에 둔 프로젝트가 아직 없다면, 흥미로운 예가 몇 가지 있습니다.

```text
        # Git itself (approx. 40MB download):
$ git clone git://git.kernel.org/pub/scm/git/git.git
        # the Linux kernel (approx. 640MB download):
$ git clone git://git.kernel.org/pub/scm/linux/kernel/git/torvalds/linux.git
```

큰 프로젝트에서는 처음 클론하는 데 시간이 오래 걸릴 수 있지만, 클론은 한 번만 하면 됩니다.

clone 명령은 프로젝트 이름을 딴 새 디렉터리(위 예제에서는 `git` 또는 `linux`)를 만듭니다. 이 디렉터리로 cd하면 [작업 트리](#def_working_tree)라고 하는 프로젝트 파일의 사본과 함께, 프로젝트 이력에 대한 모든 정보가 들어 있는 `.git`이라는 특수한 최상위 디렉터리가 있는 것을 볼 수 있습니다.

### 프로젝트의 다른 버전을 체크아웃하는 방법

Git은 파일 모음의 이력을 저장하는 도구라고 생각하는 것이 가장 좋습니다. Git은 이력을 프로젝트 내용의 서로 연관된 스냅샷을 압축한 모음으로 저장합니다. Git에서는 이러한 각 버전을 [커밋](#def_commit)이라고 합니다.

이 스냅샷들이 반드시 가장 오래된 것부터 최신 것까지 한 줄로 늘어서 있는 것은 아닙니다. [브랜치](#def_branch)라고 하는 병렬 개발 라인을 따라 작업이 동시에 진행될 수 있으며, 브랜치는 병합되거나 갈라질 수 있습니다.

하나의 Git 저장소로 여러 브랜치의 개발을 추적할 수 있습니다. 이를 위해 각 브랜치의 최신 커밋을 참조하는 [헤드](#def_head)의 목록을 유지합니다. [git-branch(1)](git-branch.md) 명령은 브랜치 헤드의 목록을 보여 줍니다.

```text
$ git branch
* master
```

새로 클론한 저장소에는 기본적으로 이름이 "master"인 브랜치 헤드가 하나 있으며, 작업 디렉터리는 그 브랜치 헤드가 참조하는 프로젝트 상태로 초기화됩니다.

대부분의 프로젝트는 [태그](#def_tag)도 사용합니다. 태그는 헤드와 마찬가지로 프로젝트 이력에 대한 참조이며, [git-tag(1)](git-tag.md) 명령으로 나열할 수 있습니다.

```text
$ git tag -l
v2.6.11
v2.6.11-tree
v2.6.12
v2.6.12-rc2
v2.6.12-rc3
v2.6.12-rc4
v2.6.12-rc5
v2.6.12-rc6
v2.6.13
...
```

태그는 항상 프로젝트의 같은 버전을 가리키는 반면, 헤드는 개발이 진행됨에 따라 앞으로 나아가게 되어 있습니다.

이 버전 중 하나를 가리키는 새 브랜치 헤드를 만들고 [git-switch(1)](git-switch.md)를 사용하여 체크아웃합니다.

```text
$ git switch -c new v2.6.13
```

그러면 작업 디렉터리에는 프로젝트에 v2.6.13 태그를 지정했을 때의 내용이 반영되며, [git-branch(1)](git-branch.md)는 두 개의 브랜치를 보여 주고 현재 체크아웃된 브랜치에 별표를 표시합니다.

```text
$ git branch
  master
* new
```

버전 2.6.17을 보는 편이 낫겠다고 생각한다면, 다음과 같이 현재 브랜치가 대신 v2.6.17을 가리키도록 수정할 수 있습니다

```text
$ git reset --hard v2.6.17
```

현재 브랜치 헤드가 이력의 특정 지점에 대한 유일한 참조였다면, 그 브랜치를 재설정하면 이전에 가리키던 이력을 찾을 방법이 없어질 수 있습니다. 따라서 이 명령은 주의해서 사용하세요.

### 이력 이해하기: 커밋 {#understanding-commits}

프로젝트 이력의 모든 변경은 커밋으로 표현됩니다. [git-show(1)](git-show.md) 명령은 현재 브랜치의 가장 최근 커밋을 보여 줍니다.

```text
$ git show
commit 17cf781661e6d38f737f15f53ab552f1e95960d7
Author: Linus Torvalds <torvalds@ppc970.osdl.org.(none)>
Date:   Tue Apr 19 14:11:06 2005 -0700

    Remove duplicate getenv(DB_ENVIRONMENT) call

    Noted by Tony Luck.

diff --git a/init-db.c b/init-db.c
index 65898fa..b002dc6 100644
--- a/init-db.c
+++ b/init-db.c
@@ -7,7 +7,7 @@

 int main(int argc, char **argv)
 {
-       char *sha1_dir = getenv(DB_ENVIRONMENT), *path;
+       char *sha1_dir, *path;
        int len, i;

        if (mkdir(".git", 0755) < 0) {
```

보다시피 커밋은 누가 최신 변경을 했는지, 무엇을 했는지, 왜 했는지를 보여 줍니다.

모든 커밋에는 "객체 이름" 또는 "SHA-1 id"라고도 하는 40자리 16진수 id가 있으며, `git show` 출력의 첫 줄에 표시됩니다. 보통은 태그 이름이나 브랜치 이름 같은 더 짧은 이름으로 커밋을 참조할 수 있지만, 이 긴 이름도 유용할 수 있습니다. 가장 중요한 점은 이것이 이 커밋의 전역적으로 고유한 이름이라는 것입니다. 따라서 (예를 들어 이메일로) 다른 사람에게 객체 이름을 알려 주면, 그 이름은 그 사람의 저장소에서도 자신의 저장소에서와 같은 커밋을 참조한다는 것이 보장됩니다(그 사람의 저장소에 해당 커밋이 있다는 가정하에). 객체 이름은 커밋 내용에 대한 해시로 계산되므로, 이름이 바뀌지 않고 커밋이 변경되는 일은 결코 없음이 보장됩니다.

실제로 [Git 개념](#git-concepts)에서는 파일 데이터와 디렉터리 내용을 포함하여 Git 이력에 저장된 모든 것이, 내용의 해시를 이름으로 하는 객체에 저장된다는 것을 살펴봅니다.

#### 이력 이해하기: 커밋, 부모, 도달 가능성

(프로젝트의 맨 첫 커밋을 제외한) 모든 커밋에는 그 커밋 이전에 일어난 일을 보여 주는 부모 커밋도 있습니다. 부모의 사슬을 따라가면 결국 프로젝트의 시작 지점에 이르게 됩니다.

그러나 커밋이 단순한 목록을 이루는 것은 아닙니다. Git에서는 개발 라인이 갈라졌다가 다시 합쳐질 수 있으며, 두 개발 라인이 다시 합쳐지는 지점을 "병합(merge)"이라고 합니다. 따라서 병합을 나타내는 커밋은 부모를 둘 이상 가질 수 있으며, 각 부모는 그 지점으로 이어지는 개발 라인 중 하나의 가장 최근 커밋을 나타냅니다.

이것이 어떻게 동작하는지 보는 가장 좋은 방법은 [gitk(1)](gitk.md) 명령을 사용하는 것입니다. 지금 Git 저장소에서 gitk를 실행하고 병합 커밋을 찾아보면 Git이 이력을 구성하는 방식을 이해하는 데 도움이 됩니다.

이하에서는 커밋 X가 커밋 Y의 조상이면 커밋 X가 커밋 Y에서 "도달 가능하다"고 말합니다. 마찬가지로, Y가 X의 후손이라고 하거나 커밋 Y에서 커밋 X로 이어지는 부모의 사슬이 있다고 말할 수도 있습니다.

#### 이력 이해하기: 이력 다이어그램

때때로 아래와 같은 다이어그램을 사용하여 Git 이력을 나타냅니다. 커밋은 "o"로 표시하고, 커밋 사이의 연결은 - / 및 \\로 그린 선으로 표시합니다. 시간은 왼쪽에서 오른쪽으로 흐릅니다.

```text
         o--o--o <-- Branch A
        /
 o--o--o <-- master
        \
         o--o--o <-- Branch B
```

특정 커밋에 대해 이야기해야 할 때는 문자 "o"를 다른 글자나 숫자로 바꿀 수 있습니다.

#### 이력 이해하기: 브랜치란 무엇인가? {#what-is-a-branch}

정확해야 할 때는 "브랜치"라는 단어를 개발 라인이라는 뜻으로, "브랜치 헤드"(또는 그냥 "헤드")를 브랜치의 가장 최근 커밋에 대한 참조라는 뜻으로 사용합니다. 위 예제에서 "A"라는 브랜치 헤드는 특정 커밋 하나에 대한 포인터이지만, 그 지점까지 이어지는 세 커밋의 라인은 모두 "브랜치 A"의 일부라고 말합니다.

그러나 혼동의 여지가 없을 때는 브랜치와 브랜치 헤드 모두에 그냥 "브랜치"라는 용어를 사용하는 경우가 많습니다.

### 브랜치 다루기

브랜치를 만들고, 삭제하고, 수정하는 작업은 빠르고 쉽습니다. 명령을 요약하면 다음과 같습니다.

`git branch`

:   모든 브랜치를 나열합니다.

`git branch <branch>`

:   현재 브랜치와 같은 이력 지점을 참조하는 `<branch>`라는 새 브랜치를 만듭니다.

`git branch <branch> <start-point>`

:   `<start-point>`를 참조하는 `<branch>`라는 새 브랜치를 만듭니다. 시작 지점은 브랜치 이름이나 태그 이름을 포함하여 원하는 방식으로 지정할 수 있습니다.

`git branch -d <branch>`

:   `<branch>` 브랜치를 삭제합니다. 브랜치가 업스트림 브랜치에 완전히 병합되지 않았거나 현재 브랜치에 포함되어 있지 않으면 이 명령은 경고와 함께 실패합니다.

`git branch -D <branch>`

:   병합 상태와 관계없이 `<branch>` 브랜치를 삭제합니다.

`git switch <branch>`

:   현재 브랜치를 `<branch>`로 바꾸고, `<branch>`가 참조하는 버전을 반영하도록 작업 디렉터리를 업데이트합니다.

`git switch -c <new> <start-point>`

:   `<start-point>`를 참조하는 새 브랜치 `<new>`를 만들고 체크아웃합니다.

특수 기호 "HEAD"는 항상 현재 브랜치를 참조하는 데 사용할 수 있습니다. 실제로 Git은 `.git` 디렉터리에 있는 `HEAD`라는 파일을 사용하여 현재 브랜치가 무엇인지 기억합니다.

```text
$ cat .git/HEAD
ref: refs/heads/master
```

### 새 브랜치를 만들지 않고 이전 버전 살펴보기 {#detached-head}

`git switch` 명령은 보통 브랜치 헤드를 받지만, --detach와 함께 호출하면 임의의 커밋도 받습니다. 예를 들어 태그가 참조하는 커밋을 체크아웃할 수 있습니다.

```text
$ git switch --detach v2.6.17
Note: checking out 'v2.6.17'.

You are in 'detached HEAD' state. You can look around, make experimental
changes and commit them, and you can discard any commits you make in this
state without impacting any branches by performing another switch.

If you want to create a new branch to retain commits you create, you may
do so (now or later) by using -c with the switch command again. Example:

  git switch -c new_branch_name

HEAD is now at 427abfa Linux v2.6.17
```

그러면 HEAD는 브랜치 대신 커밋의 SHA-1을 참조하며, git branch는 더 이상 브랜치에 있지 않음을 보여 줍니다.

```text
$ cat .git/HEAD
427abfa28afedffadfca9dd8b067eb6d36bac53f
$ git branch
* (detached from v2.6.17)
  master
```

이 경우 HEAD가 "분리되었다(detached)"고 말합니다.

이는 새 브랜치의 이름을 지을 필요 없이 특정 버전을 체크아웃하는 쉬운 방법입니다. 나중에 원한다면 이 버전에 대한 새 브랜치(또는 태그)를 만들 수 있습니다.

### 원격 저장소의 브랜치 살펴보기

클론할 때 만들어진 "master" 브랜치는 클론한 원본 저장소에 있는 HEAD의 사본입니다. 그러나 그 저장소에는 다른 브랜치도 있었을 수 있으며, 로컬 저장소는 그 원격 브랜치 각각을 추적하는 원격 추적 브랜치를 보관합니다. 원격 추적 브랜치는 [git-branch(1)](git-branch.md)에 `-r` 옵션을 사용하여 볼 수 있습니다.

```text
$ git branch -r
  origin/HEAD
  origin/html
  origin/maint
  origin/man
  origin/master
  origin/next
  origin/seen
  origin/todo
```

이 예제에서 "origin"은 원격 저장소, 줄여서 "remote"라고 합니다. 이 저장소의 브랜치는 우리 관점에서 "원격 브랜치"라고 합니다. 위에 나열된 원격 추적 브랜치는 클론할 때 원격 브랜치를 기반으로 만들어졌으며, `git fetch`(따라서 `git pull`)와 `git push`로 업데이트됩니다. 자세한 내용은 [git fetch로 저장소 업데이트하기](#Updating-a-repository-With-git-fetch)를 참고하세요.

태그에서 그랬던 것처럼, 이 원격 추적 브랜치 중 하나를 기반으로 자신의 브랜치에서 작업하고 싶을 수 있습니다.

```text
$ git switch -c my-todo-copy origin/todo
```

`origin/todo`를 직접 체크아웃하여 살펴보거나 일회성 패치를 작성할 수도 있습니다. [분리된 헤드](#detached-head)를 참고하세요.

"origin"이라는 이름은 클론한 원본 저장소를 참조하기 위해 Git이 기본적으로 사용하는 이름일 뿐입니다.

### 브랜치, 태그 및 기타 참조의 이름 짓기 {#how-git-stores-references}

브랜치, 원격 추적 브랜치, 태그는 모두 커밋에 대한 참조입니다. 모든 참조의 이름은 `refs`로 시작하고 슬래시로 구분된 경로 이름입니다. 지금까지 사용한 이름은 사실 축약형입니다.

- 브랜치 `test`는 `refs/heads/test`의 축약형입니다.
- 태그 `v2.6.18`은 `refs/tags/v2.6.18`의 축약형입니다.
- `origin/master`는 `refs/remotes/origin/master`의 축약형입니다.

예를 들어 이름이 같은 태그와 브랜치가 있는 경우 등에 전체 이름이 가끔 유용합니다.

(새로 만든 참조는 실제로 `.git/refs` 디렉터리에서 이름으로 주어진 경로 아래에 저장됩니다. 그러나 효율성을 위해 단일 파일로 함께 압축될 수도 있습니다. [git-pack-refs(1)](git-pack-refs.md)를 참고하세요.)

또 다른 유용한 축약법으로, 저장소의 "HEAD"는 그 저장소의 이름만으로 참조할 수 있습니다. 예를 들어 "origin"은 보통 "origin" 저장소의 HEAD 브랜치를 가리키는 축약형입니다.

Git이 참조를 확인하는 전체 경로 목록과, 같은 축약 이름을 가진 참조가 여러 개 있을 때 무엇을 선택할지 결정하는 순서는 [gitrevisions(7)](gitrevisions.md)의 "리비전 지정하기" 절을 참고하세요.

### git fetch로 저장소 업데이트하기 {#Updating-a-repository-With-git-fetch}

저장소를 클론하고 직접 몇 가지 변경을 커밋한 다음에는 원본 저장소에 업데이트가 있는지 확인하고 싶을 수 있습니다.

인수 없이 `git-fetch` 명령을 실행하면 모든 원격 추적 브랜치가 원본 저장소에 있는 최신 버전으로 업데이트됩니다. 자신의 브랜치는 전혀 건드리지 않으며, 클론할 때 만들어진 "master" 브랜치도 마찬가지입니다.

### 다른 저장소에서 브랜치 페치하기

[git-remote(1)](git-remote.md)를 사용하면 클론한 원본 저장소가 아닌 다른 저장소의 브랜치도 추적할 수 있습니다.

```text
$ git remote add staging git://git.kernel.org/.../gregkh/staging.git
$ git fetch staging
...
From git://git.kernel.org/pub/scm/linux/kernel/git/gregkh/staging
 * [new branch]      master     -> staging/master
 * [new branch]      staging-linus -> staging/staging-linus
 * [new branch]      staging-next -> staging/staging-next
```

새 원격 추적 브랜치는 `git remote add`에 지정한 축약 이름(이 경우 `staging`) 아래에 저장됩니다.

```text
$ git branch -r
  origin/HEAD -> origin/master
  origin/master
  staging/master
  staging/staging-linus
  staging/staging-next
```

나중에 `git fetch <remote>`를 실행하면 지정한 `<remote>`의 원격 추적 브랜치가 업데이트됩니다.

`.git/config` 파일을 살펴보면 Git이 새 항목을 추가한 것을 볼 수 있습니다.

```text
$ cat .git/config
...
[remote "staging"]
        url = git://git.kernel.org/pub/scm/linux/kernel/git/gregkh/staging.git
        fetch = +refs/heads/*:refs/remotes/staging/*
...
```

이것이 Git이 원격 저장소의 브랜치를 추적하게 하는 설정입니다. 텍스트 편집기로 `.git/config`를 편집하여 이 구성 옵션을 수정하거나 삭제할 수 있습니다. (자세한 내용은 [git-config(1)](git-config.md)의 "구성 파일" 절을 참고하세요.)

## Git 이력 살펴보기

Git은 파일 모음의 이력을 저장하는 도구라고 생각하는 것이 가장 좋습니다. Git은 파일 계층 구조 내용의 압축된 스냅샷을, 스냅샷 사이의 관계를 보여 주는 "커밋"과 함께 저장하는 방식으로 이를 수행합니다.

Git은 프로젝트의 이력을 살펴볼 수 있는 매우 유연하고 빠른 도구를 제공합니다.

먼저 프로젝트에 버그를 들여온 커밋을 찾는 데 유용한 전문 도구 하나부터 시작하겠습니다.

### bisect를 사용하여 회귀를 찾는 방법

프로젝트의 버전 2.6.18은 동작했지만 "master"의 버전은 비정상 종료된다고 가정합니다. 때로는 프로젝트의 이력을 무차별로 검색하여 문제를 일으킨 특정 커밋을 찾는 것이 이러한 회귀의 원인을 찾는 가장 좋은 방법입니다. [git-bisect(1)](git-bisect.md) 명령이 이를 도와줍니다.

```text
$ git bisect start
$ git bisect good v2.6.18
$ git bisect bad master
Bisecting: 3537 revisions left to test after this
[65934a9a028b88e83e2b0f8b36618fe503349f8e] BLOCK: Make USB storage depend on SCSI rather than selecting it [try #6]
```

이 시점에서 `git branch`를 실행하면 Git이 일시적으로 "(no branch)"로 이동시킨 것을 볼 수 있습니다. 이제 HEAD는 어떤 브랜치에서도 분리되어, "master"에서는 도달 가능하지만 v2.6.18에서는 도달 가능하지 않은 커밋(커밋 id 65934)을 직접 가리킵니다. 컴파일하고 테스트하여 비정상 종료되는지 확인합니다. 비정상 종료된다고 가정합니다. 그러면

```text
$ git bisect bad
Bisecting: 1769 revisions left to test after this
[7eff82c8b1511017ae605f0c99ac275a7e21b867] i2c-core: Drop useless bitmaskings
```

위 명령은 더 오래된 버전을 체크아웃합니다. 각 단계에서 제시된 버전이 좋은지 나쁜지 Git에 알려 주면서 이렇게 계속합니다. 테스트할 리비전의 수가 매번 대략 절반으로 줄어드는 것을 볼 수 있습니다.

(이 경우) 약 13번의 테스트가 끝나면 문제의 커밋 id를 출력합니다. 그러면 [git-show(1)](git-show.md)로 커밋을 살펴보고, 누가 작성했는지 알아낸 다음, 커밋 id와 함께 버그 보고서를 메일로 보낼 수 있습니다. 마지막으로 다음을 실행하면

```text
$ git bisect reset
```

이전에 있던 브랜치로 돌아갑니다.

각 시점에 `git bisect`가 체크아웃해 주는 버전은 제안일 뿐이며, 다른 버전을 시도하는 것이 좋겠다고 생각되면 자유롭게 시도해도 됩니다. 예를 들어 가끔 관련 없는 무언가를 망가뜨린 커밋에 이를 수 있습니다. 그럴 때는 다음을 실행하세요.

```text
$ git bisect visualize
```

그러면 gitk가 실행되고, 선택된 커밋에 "bisect"라는 표시가 붙습니다. 근처에서 안전해 보이는 커밋을 골라 커밋 id를 적어 두고 다음과 같이 체크아웃합니다.

```text
$ git reset --hard fb47ddb2db
```

그런 다음 테스트하고, 결과에 따라 `bisect good` 또는 `bisect bad`를 실행하고 계속합니다.

`git bisect visualize`를 실행한 다음 `git reset --hard fb47ddb2db`를 실행하는 대신, 현재 커밋을 건너뛰고 싶다고 Git에 알리기만 할 수도 있습니다.

```text
$ git bisect skip
```

다만 이 경우 Git은 처음에 건너뛴 커밋들과 그 뒤의 나쁜 커밋 중에서 어느 것이 첫 번째 나쁜 커밋인지 끝내 구별하지 못할 수도 있습니다.

좋은 커밋과 나쁜 커밋을 구별할 수 있는 테스트 스크립트가 있다면 bisect 과정을 자동화하는 방법도 있습니다. 이 기능과 다른 `git bisect` 기능에 대한 자세한 내용은 [git-bisect(1)](git-bisect.md)를 참고하세요.

### 커밋 이름 지정하기

커밋의 이름을 지정하는 여러 방법을 이미 살펴보았습니다.

- 40자리 16진수 객체 이름
- 브랜치 이름: 주어진 브랜치의 헤드에 있는 커밋을 참조합니다
- 태그 이름: 주어진 태그가 가리키는 커밋을 참조합니다(브랜치와 태그가 [참조](#how-git-stores-references)의 특수한 경우라는 것을 살펴보았습니다).
- HEAD: 현재 브랜치의 헤드를 참조합니다

이 외에도 훨씬 많은 방법이 있습니다. 리비전의 이름을 지정하는 방법의 전체 목록은 [gitrevisions(7)](gitrevisions.md) 맨페이지의 "리비전 지정하기" 절을 참고하세요. 몇 가지 예는 다음과 같습니다.

```text
$ git show fb47ddb2 # the first few characters of the object name
                    # are usually enough to specify it uniquely
$ git show HEAD^    # the parent of the HEAD commit
$ git show HEAD^^   # the grandparent
$ git show HEAD~4   # the great-great-grandparent
```

병합 커밋은 부모가 둘 이상일 수 있다는 점을 떠올려 보세요. 기본적으로 `^`와 `~`는 커밋에 나열된 첫 번째 부모를 따라가지만, 직접 선택할 수도 있습니다.

```text
$ git show HEAD^1   # show the first parent of HEAD
$ git show HEAD^2   # show the second parent of HEAD
```

HEAD 외에도 커밋을 나타내는 특수한 이름이 몇 가지 더 있습니다.

병합(뒤에서 설명)과, `git reset`처럼 현재 체크아웃된 커밋을 바꾸는 작업은 일반적으로 ORIG_HEAD를 현재 작업 이전에 HEAD가 가지고 있던 값으로 설정합니다.

`git fetch` 작업은 항상 마지막으로 페치한 브랜치의 헤드를 FETCH_HEAD에 저장합니다. 예를 들어 작업의 대상으로 로컬 브랜치를 지정하지 않고 `git fetch`를 실행해도

```text
$ git fetch git://example.com/proj.git theirbranch
```

페치한 커밋은 FETCH_HEAD에서 여전히 사용할 수 있습니다.

병합을 설명할 때 특수한 이름 MERGE_HEAD도 살펴볼 것입니다. 이는 현재 브랜치에 병합하는 다른 브랜치를 참조합니다.

[git-rev-parse(1)](git-rev-parse.md) 명령은 커밋의 어떤 이름을 그 커밋의 객체 이름으로 변환할 때 가끔 유용한 저수준 명령입니다.

```text
$ git rev-parse origin
e05db0fd4f31dde7005f075a84f96b360d05984b
```

### 태그 만들기

특정 커밋을 참조하는 태그를 만들 수도 있습니다. 다음을 실행하고 나면

```text
$ git tag stable-1 1b2e1d63ff
```

`stable-1`을 사용하여 커밋 1b2e1d63ff를 참조할 수 있습니다.

이렇게 하면 "경량" 태그가 만들어집니다. 태그에 설명을 포함하고 싶거나 암호화 서명을 하고 싶다면 대신 태그 객체를 만들어야 합니다. 자세한 내용은 [git-tag(1)](git-tag.md) 맨페이지를 참고하세요.

### 리비전 둘러보기

[git-log(1)](git-log.md) 명령은 커밋 목록을 보여 줄 수 있습니다. 단독으로 사용하면 부모 커밋에서 도달 가능한 모든 커밋을 보여 주지만, 더 구체적인 요청을 할 수도 있습니다.

```text
$ git log v2.5..        # commits since (not reachable from) v2.5
$ git log test..master  # commits reachable from master but not test
$ git log master..test  # ...reachable from test but not master
$ git log master...test # ...reachable from either test or master,
                        #    but not both
$ git log --since="2 weeks ago" # commits from the last 2 weeks
$ git log Makefile      # commits which modify Makefile
$ git log fs/           # ... which modify any file under fs/
$ git log -S'foo()'     # commits which add or remove any file data
                        # matching the string 'foo()'
```

물론 이 모두를 결합할 수도 있습니다. 다음은 v2.5 이후 `Makefile` 또는 `fs` 아래의 파일을 건드린 커밋을 찾습니다.

```text
$ git log v2.5.. Makefile fs/
```

git log에 패치를 보여 달라고 요청할 수도 있습니다.

```text
$ git log -p
```

더 많은 표시 옵션은 [git-log(1)](git-log.md) 맨페이지의 `--pretty` 옵션을 참고하세요.

git log는 가장 최근 커밋에서 시작하여 부모를 거슬러 올라가며 동작합니다. 그러나 Git 이력에는 서로 독립적인 개발 라인이 여러 개 있을 수 있으므로, 커밋이 나열되는 구체적인 순서는 다소 임의적일 수 있습니다.

### diff 생성하기

[git-diff(1)](git-diff.md)를 사용하여 임의의 두 버전 사이의 diff를 생성할 수 있습니다.

```text
$ git diff master..test
```

그러면 두 브랜치 끝 사이의 diff가 생성됩니다. 두 브랜치의 공통 조상에서 test까지의 diff를 구하고 싶다면 점 두 개 대신 세 개를 사용하면 됩니다.

```text
$ git diff master...test
```

diff 대신 패치 모음을 원할 때도 있습니다. 이때는 [git-format-patch(1)](git-format-patch.md)를 사용할 수 있습니다.

```text
$ git format-patch master..test
```

위 명령은 test에서는 도달 가능하지만 master에서는 도달 가능하지 않은 커밋마다 패치가 담긴 파일을 하나씩 생성합니다.

### 이전 파일 버전 보기

먼저 해당 리비전을 체크아웃하면 언제든지 파일의 이전 버전을 볼 수 있습니다. 그러나 아무것도 체크아웃하지 않고 단일 파일의 이전 버전을 볼 수 있으면 더 편리할 때가 있습니다. 다음 명령이 그 일을 합니다.

```text
$ git show v2.5:fs/locks.c
```

콜론 앞에는 커밋을 가리키는 어떤 이름이든 올 수 있고, 뒤에는 Git이 추적하는 파일의 경로가 올 수 있습니다.

### 예제

#### 브랜치의 커밋 수 세기

`mybranch`가 `origin`에서 갈라진 이후 그 브랜치에 커밋을 몇 개 만들었는지 알고 싶다고 가정합니다.

```text
$ git log --pretty=oneline origin..mybranch | wc -l
```

또는 주어진 모든 커밋의 SHA-1을 나열하기만 하는 저수준 명령 [git-rev-list(1)](git-rev-list.md)로 이런 작업을 하는 것도 자주 볼 수 있습니다.

```text
$ git rev-list origin..mybranch | wc -l
```

#### 두 브랜치가 같은 이력을 가리키는지 확인하기

두 브랜치가 이력에서 같은 지점을 가리키는지 확인하고 싶다고 가정합니다.

```text
$ git diff origin..master
```

위 명령은 두 브랜치에서 프로젝트의 내용이 같은지 알려 줍니다. 그러나 이론적으로는 같은 프로젝트 내용에 서로 다른 두 이력 경로를 거쳐 도달했을 수도 있습니다. 객체 이름을 비교할 수 있습니다.

```text
$ git rev-list origin
e05db0fd4f31dde7005f075a84f96b360d05984b
$ git rev-list master
e05db0fd4f31dde7005f075a84f96b360d05984b
```

또는 `...` 연산자가 한쪽 참조나 다른 쪽 참조에서 도달 가능하지만 양쪽 모두에서는 도달 가능하지 않은 커밋을 모두 선택한다는 점을 떠올릴 수도 있습니다. 따라서

```text
$ git log origin...master
```

위 명령은 두 브랜치가 같으면 아무 커밋도 반환하지 않습니다.

#### 주어진 수정이 포함된 첫 번째 태그 버전 찾기

커밋 e05db0fd가 어떤 문제를 수정했다는 것을 알고 있다고 가정합니다. 그 수정이 포함된 가장 이른 태그 릴리스를 찾고 싶습니다.

물론 답이 둘 이상일 수 있습니다. 커밋 e05db0fd 이후에 이력이 갈라졌다면 "가장 이른" 태그 릴리스가 여러 개 있을 수 있습니다.

e05db0fd 이후의 커밋을 눈으로 살펴볼 수도 있습니다.

```text
$ gitk e05db0fd..
```

또는 [git-name-rev(1)](git-name-rev.md)를 사용할 수 있습니다. 이 명령은 커밋의 후손 중 하나를 가리키는 태그를 찾아 이를 기준으로 커밋에 이름을 붙입니다.

```text
$ git name-rev --tags e05db0fd
e05db0fd tags/v1.5.0-rc1^0~23
```

[git-describe(1)](git-describe.md) 명령은 그 반대로, 주어진 커밋의 기반이 되는 태그를 사용하여 리비전에 이름을 붙입니다.

```text
$ git describe e05db0fd
v1.5.0-rc0-260-ge05db0f
```

하지만 이것이 주어진 커밋 이후에 어떤 태그가 올지 추측하는 데 도움이 될 때도 있습니다.

주어진 태그 버전에 주어진 커밋이 들어 있는지만 확인하고 싶다면 [git-merge-base(1)](git-merge-base.md)를 사용할 수 있습니다.

```text
$ git merge-base e05db0fd v1.5.0-rc1
e05db0fd4f31dde7005f075a84f96b360d05984b
```

merge-base 명령은 주어진 커밋들의 공통 조상을 찾으며, 하나가 다른 하나의 후손인 경우 항상 둘 중 하나를 반환합니다. 따라서 위 출력은 e05db0fd가 실제로 v1.5.0-rc1의 조상임을 보여 줍니다.

또는 다음 명령은

```text
$ git log v1.5.0-rc1..e05db0fd
```

v1.5.0-rc1에 e05db0fd가 포함된 경우에만 빈 출력을 생성한다는 점을 이용할 수 있습니다. 이 명령은 v1.5.0-rc1에서 도달 가능하지 않은 커밋만 출력하기 때문입니다.

또 다른 방법으로, [git-show-branch(1)](git-show-branch.md) 명령은 인수에서 도달 가능한 커밋을 나열하면서 왼쪽에 그 커밋이 어떤 인수에서 도달 가능한지를 표시합니다. 따라서 다음과 같은 명령을 실행하면

```text
$ git show-branch e05db0fd v1.5.0-rc0 v1.5.0-rc1 v1.5.0-rc2
! [e05db0fd] Fix warnings in sha1_file.c - use C99 printf format if
available
 ! [v1.5.0-rc0] GIT v1.5.0 preview
  ! [v1.5.0-rc1] GIT v1.5.0-rc1
   ! [v1.5.0-rc2] GIT v1.5.0-rc2
...
```

다음과 같은 줄은

```text
+ ++ [e05db0fd] Fix warnings in sha1_file.c - use C99 printf format if
available
```

e05db0fd가 자기 자신, v1.5.0-rc1, v1.5.0-rc2에서는 도달 가능하고 v1.5.0-rc0에서는 도달 가능하지 않음을 보여 줍니다.

#### 주어진 브랜치에만 있는 커밋 보기

`master`라는 브랜치 헤드에서는 도달 가능하지만 저장소의 다른 헤드에서는 도달 가능하지 않은 모든 커밋을 보고 싶다고 가정합니다.

[git-show-ref(1)](git-show-ref.md)로 이 저장소의 모든 헤드를 나열할 수 있습니다.

```text
$ git show-ref --heads
bf62196b5e363d73353a9dcf094c59595f3153b7 refs/heads/core-tutorial
db768d5504c1bb46f63ee9d6e1772bd047e05bf9 refs/heads/maint
a07157ac624b2524a059a3414e99f6f44bebc1e7 refs/heads/master
24dbc180ea14dc1aebe09f14c8ecf32010690627 refs/heads/tutorial-2
1e87486ae06626c2f31eaa63d26fc0fd646c8af2 refs/heads/tutorial-fixes
```

표준 유틸리티 cut과 grep의 도움을 받아 브랜치 헤드 이름만 얻고 `master`를 제거할 수 있습니다.

```text
$ git show-ref --heads | cut -d' ' -f2 | grep -v '^refs/heads/master'
refs/heads/core-tutorial
refs/heads/maint
refs/heads/tutorial-2
refs/heads/tutorial-fixes
```

그런 다음 master에서는 도달 가능하지만 이 다른 헤드들에서는 도달 가능하지 않은 모든 커밋을 보도록 요청할 수 있습니다.

```text
$ gitk master --not $( git show-ref --heads | cut -d' ' -f2 |
                                grep -v '^refs/heads/master' )
```

물론 무수히 많은 변형이 가능합니다. 예를 들어 저장소의 어떤 헤드에서는 도달 가능하지만 어떤 태그에서도 도달 가능하지 않은 모든 커밋을 보려면 다음과 같이 합니다.

```text
$ gitk $( git show-ref --heads ) --not  $( git show-ref --tags )
```

(`--not` 같은 커밋 선택 구문에 대한 설명은 [gitrevisions(7)](gitrevisions.md)를 참고하세요.)

#### 소프트웨어 릴리스를 위한 변경 로그와 타볼 만들기

[git-archive(1)](git-archive.md) 명령은 프로젝트의 어떤 버전에서든 tar 또는 zip 아카이브를 만들 수 있습니다. 예를 들면 다음과 같습니다.

```text
$ git archive -o latest.tar.gz --prefix=project/ HEAD
```

위 명령은 HEAD를 사용하여 각 파일 이름 앞에 `project/`가 붙은 gzip 압축 tar 아카이브를 생성합니다. 출력 파일 형식은 가능하면 출력 파일 확장자로부터 추론합니다. 자세한 내용은 [git-archive(1)](git-archive.md)를 참고하세요.

1.7.7보다 오래된 Git 버전은 `tar.gz` 형식을 알지 못하므로 gzip을 명시적으로 사용해야 합니다.

```text
$ git archive --format=tar --prefix=project/ HEAD | gzip >latest.tar.gz
```

소프트웨어 프로젝트의 새 버전을 릴리스한다면, 릴리스 공지에 포함할 변경 로그도 함께 만들고 싶을 수 있습니다.

예를 들어 Linus Torvalds는 새 커널 릴리스에 태그를 지정한 다음 다음을 실행하여 릴리스를 만듭니다.

```text
$ release-script 2.6.12 2.6.13-rc6 2.6.13-rc7
```

여기서 release-script는 다음과 같은 셸 스크립트입니다.

```text
#!/bin/sh
stable="$1"
last="$2"
new="$3"
echo "# git tag v$new"
echo "git archive --prefix=linux-$new/ v$new | gzip -9 > ../linux-$new.tar.gz"
echo "git diff v$stable v$new | gzip -9 > ../patch-$new.gz"
echo "git log --no-merges v$new ^v$last > ../ChangeLog-$new"
echo "git shortlog --no-merges v$new ^v$last > ../ShortLog"
echo "git diff --stat --summary -M v$last v$new > ../diffstat-$new"
```

그런 다음 출력된 명령이 괜찮아 보이는지 확인한 후 그대로 잘라 붙여 넣습니다.

#### 주어진 내용의 파일을 참조하는 커밋 찾기

누군가 파일의 사본을 건네며, 커밋 이전이나 이후에 파일이 주어진 내용을 담게 되도록 파일을 수정한 커밋이 무엇인지 묻습니다. 다음과 같이 알아낼 수 있습니다.

```text
$  git log --raw --abbrev=40 --pretty=oneline |
        grep -B 1 `git hash-object filename`
```

이것이 동작하는 이유를 알아내는 것은 (고급) 학습자를 위한 연습 문제로 남겨 둡니다. [git-log(1)](git-log.md), [git-diff-tree(1)](git-diff-tree.md), [git-hash-object(1)](git-hash-object.md) 맨페이지가 도움이 될 수 있습니다.

## Git으로 개발하기 {#Developing-With-git}

### Git에 이름 알려 주기

커밋을 만들기 전에 Git에 자신을 소개해야 합니다. 가장 쉬운 방법은 [git-config(1)](git-config.md)를 사용하는 것입니다.

```text
$ git config --global user.name 'Your Name Comes Here'
$ git config --global user.email 'you@yourdomain.example.com'
```

그러면 홈 디렉터리의 `.gitconfig`라는 파일에 다음이 추가됩니다.

```text
[user]
        name = Your Name Comes Here
        email = you@yourdomain.example.com
```

구성 파일에 대한 자세한 내용은 [git-config(1)](git-config.md)의 "구성 파일" 절을 참고하세요. 이 파일은 일반 텍스트이므로 즐겨 쓰는 편집기로 편집할 수도 있습니다.

### 새 저장소 만들기

새 저장소를 처음부터 만드는 것은 매우 쉽습니다.

```text
$ mkdir project
$ cd project
$ git init
```

초기 내용(예: 타볼)이 있는 경우에는 다음과 같이 합니다.

```text
$ tar xzvf project.tar.gz
$ cd project
$ git init
$ git add . # include everything below ./ in the first commit:
$ git commit
```

### 커밋을 만드는 방법

새 커밋을 만드는 과정은 세 단계입니다.

1. 즐겨 쓰는 편집기를 사용하여 작업 디렉터리에서 변경합니다.
2. 변경 사항을 Git에 알려 줍니다.
3. 2단계에서 Git에 알려 준 내용으로 커밋을 만듭니다.

실제로는 1단계와 2단계를 원하는 만큼 섞고 반복할 수 있습니다. 3단계에서 커밋할 내용을 추적하기 위해 Git은 "인덱스"라고 하는 특별한 스테이징 영역에 트리 내용의 스냅샷을 유지합니다.

처음에는 인덱스의 내용이 HEAD의 내용과 같습니다. 따라서 HEAD와 인덱스의 차이를 보여 주는 `git diff --cached` 명령은 이 시점에서 아무 출력도 생성하지 않아야 합니다.

인덱스를 수정하는 것은 쉽습니다.

새 파일이나 수정된 파일의 내용으로 인덱스를 업데이트하려면 다음을 사용합니다

```text
$ git add path/to/file
```

인덱스와 작업 트리에서 파일을 제거하려면 다음을 사용합니다

```text
$ git rm path/to/file
```

각 단계 후에는 다음 명령이

```text
$ git diff --cached
```

항상 HEAD와 인덱스 파일의 차이, 즉 지금 커밋을 만들면 커밋될 내용을 보여 주는지, 그리고 다음 명령이

```text
$ git diff
```

작업 트리와 인덱스 파일의 차이를 보여 주는지 확인할 수 있습니다.

`git add`는 항상 파일의 현재 내용만 인덱스에 추가한다는 점에 유의하세요. 그 파일에 대해 `git add`를 다시 실행하지 않으면 같은 파일에 대한 이후의 변경은 무시됩니다.

준비가 되면 다음을 실행하기만 하면 됩니다

```text
$ git commit
```

그러면 Git은 커밋 메시지를 입력하라고 요청한 다음 새 커밋을 만듭니다. 다음을 사용하여 예상한 대로 되었는지 확인하세요

```text
$ git show
```

특별한 지름길로,

```text
$ git commit -a
```

위 명령은 수정하거나 제거한 모든 파일로 인덱스를 업데이트하고 커밋을 만드는 작업을 한 번에 수행합니다.

커밋하려는 내용을 추적하는 데 유용한 명령이 여러 가지 있습니다.

```text
$ git diff --cached # difference between HEAD and the index; what
                    # would be committed if you ran "commit" now.
$ git diff          # difference between the index file and your
                    # working directory; changes that would not
                    # be included if you ran "commit" now.
$ git diff HEAD     # difference between HEAD and working tree; what
                    # would be committed if you ran "commit -a" now.
$ git status        # a brief per-file summary of the above.
```

[git-gui(1)](git-gui.md)를 사용하여 커밋을 만들고, 인덱스와 작업 트리 파일의 변경 사항을 보고, 인덱스에 포함할 diff 헝크를 개별적으로 선택할 수도 있습니다(diff 헝크를 마우스 오른쪽 버튼으로 클릭하고 "Stage Hunk For Commit"을 선택).

### 좋은 커밋 메시지 작성하기

필수는 아니지만, 커밋 메시지는 변경 사항을 요약하는 짧은(50자 이하) 한 줄로 시작하고, 빈 줄을 하나 둔 다음, 더 자세한 설명을 쓰는 것이 좋습니다. 커밋 메시지에서 첫 번째 빈 줄까지의 글은 커밋 제목으로 취급되며, 이 제목은 Git 전반에서 사용됩니다. 예를 들어 [git-format-patch(1)](git-format-patch.md)는 커밋을 이메일로 바꾸면서 제목은 Subject 줄에, 커밋의 나머지 부분은 본문에 사용합니다.

### 파일 무시하기

프로젝트에서는 Git으로 추적하고 싶지 *않은* 파일이 생성되는 경우가 많습니다. 보통 빌드 과정에서 생성된 파일이나 편집기가 만든 임시 백업 파일이 여기에 해당합니다. 물론 Git으로 파일을 추적하지 *않으려면* 그 파일에 `git add`를 호출하지 *않기만* 하면 됩니다. 그러나 추적되지 않는 파일이 널려 있으면 금세 성가셔집니다. 예를 들어 `git add` .를 사실상 쓸모없게 만들고, `git status`의 출력에 계속 나타납니다.

작업 디렉터리의 최상위에 `.gitignore`라는 파일을 만들고 다음과 같은 내용을 넣어 특정 파일을 무시하도록 Git에 지시할 수 있습니다.

```text
# Lines starting with '#' are considered comments.
# Ignore any file named foo.txt.
foo.txt
# Ignore (generated) html files,
*.html
# except foo.html which is maintained by hand.
!foo.html
# Ignore objects and archives.
*.[oa]
```

구문에 대한 자세한 설명은 [gitignore(5)](gitignore.md)를 참고하세요. 작업 트리의 다른 디렉터리에도 .gitignore 파일을 둘 수 있으며, 그 디렉터리와 하위 디렉터리에 적용됩니다. `.gitignore` 파일은 다른 파일과 마찬가지로 저장소에 추가할 수 있습니다(평소처럼 `git add .gitignore`와 `git commit`을 실행하면 됩니다). 이는 제외 패턴(빌드 출력 파일과 일치하는 패턴 등)이 저장소를 클론하는 다른 사용자에게도 적합할 때 편리합니다.

제외 패턴이 (주어진 프로젝트의 모든 저장소가 아니라) 특정 저장소에만 영향을 주게 하려면, 대신 저장소의 `.git/info/exclude`라는 파일이나 `core.excludesFile` 구성 변수로 지정한 파일에 패턴을 넣을 수 있습니다. 일부 Git 명령은 명령줄에서 직접 제외 패턴을 받을 수도 있습니다. 자세한 내용은 [gitignore(5)](gitignore.md)를 참고하세요.

### 병합하는 방법

[git-merge(1)](git-merge.md)를 사용하여 갈라진 두 개발 브랜치를 다시 합칠 수 있습니다.

```text
$ git merge branchname
```

위 명령은 `branchname` 브랜치의 개발 내용을 현재 브랜치에 병합합니다.

병합은 `branchname`에서 이루어진 변경과, 두 브랜치의 이력이 갈라진 이후 현재 브랜치의 최신 커밋까지 이루어진 변경을 결합하여 만들어집니다. 이 결합이 깨끗하게 이루어지면 작업 트리는 병합 결과로 덮어써지고, 결합에서 충돌이 발생하면 반쯤 병합된 결과로 덮어써집니다. 따라서 병합의 영향을 받는 파일과 같은 파일에 커밋하지 않은 변경 사항이 있으면 Git은 진행을 거부합니다. 대부분의 경우 병합하기 전에 변경 사항을 커밋하는 것이 좋으며, 그러지 않는다면 [git-stash(1)](git-stash.md)로 병합하는 동안 변경 사항을 치워 두었다가 나중에 다시 적용할 수 있습니다.

변경 사항이 충분히 독립적이면 Git은 자동으로 병합을 완료하고 결과를 커밋합니다(또는 [fast-forward](#fast-forwards)의 경우 기존 커밋을 재사용합니다. 아래 참고). 반면에 충돌이 있으면(예를 들어 원격 브랜치와 로컬 브랜치에서 같은 파일을 서로 다른 두 가지 방식으로 수정한 경우) 경고가 표시됩니다. 출력은 다음과 비슷할 수 있습니다.

```text
$ git merge next
 100% (4/4) done
Auto-merged file.txt
CONFLICT (content): Merge conflict in file.txt
Automatic merge failed; fix conflicts and then commit the result.
```

문제가 있는 파일에는 충돌 표시가 남습니다. 충돌을 직접 해결한 후에는 새 파일을 만들 때 평소에 하는 것처럼 그 내용으로 인덱스를 업데이트하고 Git commit을 실행하면 됩니다.

gitk를 사용하여 결과 커밋을 살펴보면 부모가 두 개 있는 것을 볼 수 있습니다. 하나는 현재 브랜치의 맨 위를 가리키고, 다른 하나는 다른 브랜치의 맨 위를 가리킵니다.

### 병합 충돌 해결하기

병합이 자동으로 해결되지 않으면 Git은 인덱스와 작업 트리를 특별한 상태로 남겨 두어 병합 해결에 필요한 모든 정보를 제공합니다.

충돌이 있는 파일은 인덱스에 특별히 표시되므로, 문제를 해결하고 인덱스를 업데이트할 때까지 [git-commit(1)](git-commit.md)은 실패합니다.

```text
$ git commit
file.txt: needs merge
```

또한 [git-status(1)](git-status.md)는 그 파일들을 "unmerged"로 나열하며, 충돌이 있는 파일에는 다음과 같은 충돌 표시가 추가됩니다.

```text
<<<<<<< HEAD:file.txt
Hello world
=======
Goodbye
>>>>>>> 77976da35a11db4580b80ae27e8d65caf5208086:file.txt
```

충돌을 해결하도록 파일을 편집한 다음 다음을 실행하기만 하면 됩니다

```text
$ git add file.txt
$ git commit
```

커밋 메시지에는 병합에 대한 정보가 이미 채워져 있습니다. 보통은 이 기본 메시지를 그대로 사용하면 되지만, 원한다면 직접 설명을 덧붙일 수 있습니다.

간단한 병합을 해결하기 위해 알아야 할 것은 위 내용이 전부입니다. 하지만 Git은 충돌 해결에 도움이 되는 정보를 더 제공합니다.

#### 병합 중 충돌 해결에 도움 받기 {#conflict-resolution}

Git이 자동으로 병합할 수 있었던 모든 변경 사항은 이미 인덱스 파일에 추가되어 있으므로 [git-diff(1)](git-diff.md)는 충돌만 보여 줍니다. 이때 특이한 구문을 사용합니다.

```text
$ git diff
diff --cc file.txt
index 802992c,2b60207..0000000
--- a/file.txt
+++ b/file.txt
@@@ -1,1 -1,1 +1,5 @@@
++<<<<<<< HEAD:file.txt
 +Hello world
++=======
+ Goodbye
++>>>>>>> 77976da35a11db4580b80ae27e8d65caf5208086:file.txt
```

이 충돌을 해결한 뒤 커밋될 커밋은 평소처럼 부모가 하나가 아니라 둘이라는 점을 떠올려 보세요. 한 부모는 현재 브랜치의 끝인 HEAD이고, 다른 부모는 MERGE_HEAD에 임시로 저장된 다른 브랜치의 끝입니다.

병합하는 동안 인덱스에는 각 파일의 세 가지 버전이 들어 있습니다. 이 세 "파일 스테이지"는 각각 파일의 서로 다른 버전을 나타냅니다.

```text
$ git show :1:file.txt  # the file in a common ancestor of both branches
$ git show :2:file.txt  # the version from HEAD.
$ git show :3:file.txt  # the version from MERGE_HEAD.
```

[git-diff(1)](git-diff.md)에 충돌을 보여 달라고 요청하면, 작업 트리에 있는 충돌이 난 병합 결과와 스테이지 2 및 3 사이의 3-way diff를 실행하여 내용이 양쪽에서 섞여 들어온 헝크만 보여 줍니다(다시 말해 헝크의 병합 결과가 스테이지 2에서만 온 것이면 그 부분은 충돌하지 않으므로 표시되지 않습니다. 스테이지 3도 마찬가지입니다).

위의 diff는 file.txt의 작업 트리 버전과 스테이지 2 및 스테이지 3 버전 사이의 차이를 보여 줍니다. 따라서 각 줄 앞에 `+`나 `-`를 하나만 붙이는 대신 이제 두 개의 열을 사용합니다. 첫 번째 열은 첫 번째 부모와 작업 디렉터리 사본의 차이에 사용되고, 두 번째 열은 두 번째 부모와 작업 디렉터리 사본의 차이에 사용됩니다. (형식에 대한 자세한 내용은 [git-diff-files(1)](git-diff-files.md)의 "결합 diff 형식" 절을 참고하세요.)

충돌을 분명한 방법으로 해결한 후(인덱스를 업데이트하기 전)의 diff는 다음과 같습니다.

```text
$ git diff
diff --cc file.txt
index 802992c,2b60207..0000000
--- a/file.txt
+++ b/file.txt
@@@ -1,1 -1,1 +1,1 @@@
- Hello world
 -Goodbye
++Goodbye world
```

이는 해결된 버전에서 첫 번째 부모의 "Hello world"를 삭제하고, 두 번째 부모의 "Goodbye"를 삭제하고, 이전에 양쪽 모두에 없던 "Goodbye world"를 추가했음을 보여 줍니다.

일부 특수한 diff 옵션을 사용하면 작업 디렉터리를 이 스테이지 중 어느 것과도 비교할 수 있습니다.

```text
$ git diff -1 file.txt          # diff against stage 1
$ git diff --base file.txt      # same as the above
$ git diff -2 file.txt          # diff against stage 2
$ git diff --ours file.txt      # same as the above
$ git diff -3 file.txt          # diff against stage 3
$ git diff --theirs file.txt    # same as the above.
```

*ort* 병합 전략(기본값)을 사용하면 Git은 병합 결과로 작업 트리를 업데이트하기 전에, 기록하려는 트리의 상태를 반영하는 AUTO_MERGE라는 참조를 기록합니다. 자동으로 병합할 수 없는 텍스트 충돌이 있는 경로는 작업 트리에서와 마찬가지로 충돌 표시와 함께 이 트리에 기록됩니다. 따라서 [git-diff(1)](git-diff.md)에 AUTO_MERGE를 사용하면 지금까지 충돌을 해결하기 위해 변경한 내용을 볼 수 있습니다. 위와 같은 예제에서 충돌을 해결한 후에는 다음과 같은 결과를 얻습니다.

```text
$ git diff AUTO_MERGE
diff --git a/file.txt b/file.txt
index cd10406..8bf5ae7 100644
--- a/file.txt
+++ b/file.txt
@@ -1,5 +1 @@
-<<<<<<< HEAD:file.txt
-Hello world
-=======
-Goodbye
->>>>>>> 77976da35a11db4580b80ae27e8d65caf5208086:file.txt
+Goodbye world
```

이 diff는 충돌 표시와 두 버전의 내용 줄을 모두 삭제하고 대신 "Goodbye world"를 썼음을 보여 줍니다.

[git-log(1)](git-log.md)와 [gitk(1)](gitk.md) 명령도 병합을 위한 특별한 도움을 제공합니다.

```text
$ git log --merge
$ gitk --merge
```

이 명령들은 HEAD에만 또는 MERGE_HEAD에만 있으면서 병합되지 않은 파일을 건드리는 모든 커밋을 표시합니다.

Emacs나 kdiff3 같은 외부 도구를 사용하여 병합되지 않은 파일을 병합할 수 있는 [git-mergetool(1)](git-mergetool.md)을 사용할 수도 있습니다.

파일의 충돌을 해결하고 인덱스를 업데이트할 때마다

```text
$ git add file.txt
```

그 파일의 여러 스테이지가 "합쳐지며", 그 후 `git diff`는 (기본적으로) 더 이상 그 파일의 diff를 보여 주지 않습니다.

### 병합 취소하기

막혀서 그냥 포기하고 엉망이 된 것을 모두 버리기로 했다면, 다음을 사용하여 언제든지 병합 전 상태로 돌아갈 수 있습니다

```text
$ git merge --abort
```

또는 버리려는 병합을 이미 커밋했다면 다음을 사용합니다.

```text
$ git reset --hard ORIG_HEAD
```

그러나 이 마지막 명령은 경우에 따라 위험할 수 있습니다. 이미 커밋한 커밋이 다른 브랜치에 병합되었을 가능성이 있다면 절대 버리지 마세요. 그렇게 하면 이후의 병합에 혼란을 줄 수 있습니다.

### Fast-forward 병합 {#fast-forwards}

위에서 언급하지 않은 특수한 경우가 하나 있으며, 이는 다르게 처리됩니다. 보통 병합의 결과는 부모가 두 개인 병합 커밋이며, 각 부모는 병합된 두 개발 라인 중 하나를 가리킵니다.

그러나 현재 브랜치가 다른 브랜치의 조상이면, 즉 현재 브랜치에 있는 모든 커밋이 다른 브랜치에 이미 들어 있으면 Git은 "fast-forward"만 수행합니다. 새 커밋을 만들지 않고, 현재 브랜치의 헤드가 병합해 들인 브랜치의 헤드를 가리키도록 앞으로 이동합니다.

### 실수 바로잡기

작업 트리를 엉망으로 만들었지만 아직 그 실수를 커밋하지 않았다면, 다음을 사용하여 전체 작업 트리를 마지막으로 커밋한 상태로 되돌릴 수 있습니다

```text
$ git restore --staged --worktree :/
```

나중에 하지 말았어야 했다고 후회하는 커밋을 만들었다면, 문제를 해결하는 근본적으로 다른 두 가지 방법이 있습니다.

1. 이전 커밋이 한 일을 취소하는 새 커밋을 만들 수 있습니다. 실수가 이미 공개되었다면 이것이 올바른 방법입니다.
2. 돌아가서 이전 커밋을 수정할 수 있습니다. 이력을 이미 공개했다면 절대 이렇게 해서는 안 됩니다. Git은 보통 프로젝트의 "이력"이 바뀔 것으로 예상하지 않으며, 이력이 변경된 브랜치에서는 반복 병합을 올바르게 수행할 수 없습니다.

#### 새 커밋으로 실수 바로잡기

이전 변경을 되돌리는 새 커밋을 만드는 것은 매우 쉽습니다. [git-revert(1)](git-revert.md) 명령에 잘못된 커밋에 대한 참조를 전달하기만 하면 됩니다. 예를 들어 가장 최근 커밋을 되돌리려면 다음과 같이 합니다.

```text
$ git revert HEAD
```

그러면 HEAD의 변경을 취소하는 새 커밋이 만들어집니다. 새 커밋의 커밋 메시지를 편집할 기회가 주어집니다.

더 이전의 변경을 되돌릴 수도 있습니다. 예를 들어 마지막에서 두 번째 변경은 다음과 같이 되돌립니다.

```text
$ git revert HEAD^
```

이 경우 Git은 그 이후에 이루어진 변경은 그대로 두면서 이전 변경을 취소하려고 시도합니다. 더 최근의 변경이 되돌릴 변경과 겹치면, [병합 충돌 해결하기](#resolving-a-merge)에서와 마찬가지로 충돌을 직접 해결하라는 요청을 받게 됩니다.

#### 이력을 다시 써서 실수 바로잡기

문제가 있는 커밋이 가장 최근 커밋이고 아직 그 커밋을 공개하지 않았다면, 그냥 [`git reset`을 사용하여 없앨](#undoing-a-merge) 수 있습니다.

또는 [새 커밋을 만들](#how-to-make-a-commit) 때와 똑같이 작업 디렉터리를 편집하고 인덱스를 업데이트하여 실수를 바로잡은 다음, 다음을 실행할 수 있습니다

```text
$ git commit --amend
```

그러면 이전 커밋이 변경 사항을 반영한 새 커밋으로 대체되며, 먼저 이전 커밋 메시지를 편집할 기회가 주어집니다.

다시 말하지만, 이미 다른 브랜치에 병합되었을 수 있는 커밋에는 절대 이렇게 해서는 안 됩니다. 그런 경우에는 대신 [git-revert(1)](git-revert.md)를 사용하세요.

이력에서 더 이전에 있는 커밋을 대체할 수도 있지만, 이는 [다른 장](#cleaning-up-history)에서 다룰 고급 주제입니다.

#### 파일의 이전 버전 체크아웃하기

이전의 잘못된 변경을 취소하는 과정에서 [git-restore(1)](git-restore.md)를 사용하여 특정 파일의 이전 버전을 체크아웃하면 유용할 수 있습니다. 다음 명령은

```text
$ git restore --source=HEAD^ path/to/file
```

path/to/file을 커밋 HEAD^에서의 내용으로 바꾸고, 이에 맞게 인덱스도 업데이트합니다. 브랜치는 바꾸지 않습니다.

작업 디렉터리를 수정하지 않고 파일의 이전 버전을 보기만 하려면 [git-show(1)](git-show.md)를 사용하면 됩니다.

```text
$ git show HEAD^:path/to/file
```

그러면 주어진 버전의 파일이 표시됩니다.

#### 진행 중인 작업을 임시로 치워 두기

복잡한 작업을 하던 중에, 관련은 없지만 명백하고 사소한 버그를 발견했습니다. 작업을 계속하기 전에 버그를 고치고 싶습니다. [git-stash(1)](git-stash.md)를 사용하여 현재 작업 상태를 저장하고, 버그를 고친 후(또는 선택적으로 다른 브랜치에서 고치고 돌아온 후) 진행 중이던 변경 사항을 스태시에서 꺼낼 수 있습니다.

```text
$ git stash push -m "work in progress for foo feature"
```

이 명령은 변경 사항을 `stash`에 저장하고, 작업 트리와 인덱스를 현재 브랜치의 끝과 일치하도록 재설정합니다. 그러면 평소처럼 수정할 수 있습니다.

```text
... edit and test ...
$ git commit -a -m "blorpl: typofix"
```

그런 다음 `git stash pop`으로 하던 작업으로 돌아갈 수 있습니다.

```text
$ git stash pop
```

### 좋은 성능 유지하기

큰 저장소에서 Git은 이력 정보가 디스크나 메모리를 너무 많이 차지하지 않도록 압축에 의존합니다. 일부 Git 명령은 자동으로 [git-gc(1)](git-gc.md)를 실행할 수 있으므로 직접 실행하는 것을 걱정할 필요는 없습니다. 하지만 큰 저장소를 압축하는 데는 시간이 걸릴 수 있으므로, 불편한 때에 자동 압축이 시작되는 것을 피하기 위해 `gc`를 명시적으로 호출하고 싶을 수 있습니다.

### 신뢰성 확보하기

#### 저장소가 손상되었는지 확인하기

[git-fsck(1)](git-fsck.md) 명령은 저장소에 대해 여러 자체 일관성 검사를 실행하고 문제가 있으면 보고합니다. 시간이 다소 걸릴 수 있습니다.

```text
$ git fsck
dangling commit 7281251ddd2a61e38657c827739c57015671a6b3
dangling commit 2706a059f258c6b245f298dc4ff2ccd30ec21a63
dangling commit 13472b7c4b80851a1bc551779171dcb03655e9b5
dangling blob 218761f9d90712d37a9c5e36f406f92202db07eb
dangling commit bf093535a34a4d35731aa2bd90fe6b176302f14f
dangling commit 8e4bec7f2ddaa268bef999853c25755452100f8e
dangling tree d50bb86186bf27b681d25af89d3b5b68382e4085
dangling tree b24c2473f1fd3d91352a624795be026d64c8841f
...
```

댕글링(dangling) 객체에 대한 정보 메시지가 표시됩니다. 이는 저장소에 여전히 존재하지만 더 이상 어떤 브랜치에서도 참조하지 않는 객체로, 시간이 지나면 `gc`로 제거할 수 있으며 실제로 제거됩니다. `git fsck --no-dangling`을 실행하면 이 메시지를 숨기면서 실제 오류는 계속 볼 수 있습니다.

#### 잃어버린 변경 사항 복구하기

##### Reflog

[`git reset --hard`](#fixing-mistakes)로 브랜치를 수정한 다음, 그 브랜치가 이력의 그 지점에 대한 유일한 참조였다는 것을 깨달았다고 해 보겠습니다.

다행히 Git은 각 브랜치의 모든 이전 값에 대한 "reflog"라는 로그도 보관합니다. 따라서 이 경우에도 예를 들어 다음을 사용하여 이전 이력을 찾을 수 있습니다.

```text
$ git log master@{1}
```

이 명령은 `master` 브랜치 헤드의 이전 버전에서 도달 가능한 커밋을 나열합니다. 이 구문은 `git log`뿐만 아니라 커밋을 받는 모든 Git 명령에 사용할 수 있습니다. 다른 예는 다음과 같습니다.

```text
$ git show master@{2}           # See where the branch pointed 2,
$ git show master@{3}           # 3, ... changes ago.
$ gitk master@{yesterday}       # See where it pointed yesterday,
$ gitk master@{"1 week ago"}    # ... or last week
$ git log --walk-reflogs master # show reflog entries for master
```

HEAD에 대해서는 별도의 reflog가 보관되므로

```text
$ git show HEAD@{"1 week ago"}
```

위 명령은 현재 브랜치가 일주일 전에 가리키던 것이 아니라 HEAD가 일주일 전에 가리키던 것을 보여 줍니다. 이를 통해 무엇을 체크아웃했는지의 이력을 볼 수 있습니다.

reflog는 기본적으로 30일 동안 보관되며, 그 후에는 정리(prune)될 수 있습니다. 이 정리를 제어하는 방법은 [git-reflog(1)](git-reflog.md)와 [git-gc(1)](git-gc.md)를, 자세한 내용은 [gitrevisions(7)](gitrevisions.md)의 "리비전 지정하기" 절을 참고하세요.

reflog 이력은 일반적인 Git 이력과 매우 다르다는 점에 유의하세요. 일반 이력은 같은 프로젝트에서 작업하는 모든 저장소가 공유하지만, reflog 이력은 공유되지 않습니다. reflog는 로컬 저장소의 브랜치가 시간에 따라 어떻게 바뀌었는지만 알려 줍니다.

##### 댕글링 객체 살펴보기

어떤 상황에서는 reflog로도 해결하지 못할 수 있습니다. 예를 들어 브랜치를 삭제한 다음 그 브랜치에 있던 이력이 필요하다는 것을 깨달았다고 가정합니다. reflog도 함께 삭제됩니다. 하지만 아직 저장소를 정리하지 않았다면 `git fsck`가 보고하는 댕글링 객체에서 잃어버린 커밋을 찾을 수도 있습니다. 자세한 내용은 [댕글링 객체](#dangling-objects)를 참고하세요.

```text
$ git fsck
dangling commit 7281251ddd2a61e38657c827739c57015671a6b3
dangling commit 2706a059f258c6b245f298dc4ff2ccd30ec21a63
dangling commit 13472b7c4b80851a1bc551779171dcb03655e9b5
...
```

예를 들어 다음을 사용하여 댕글링 커밋 중 하나를 살펴볼 수 있습니다.

```text
$ gitk 7281251ddd --not --all
```

이 명령은 이름 그대로의 일을 합니다. 즉, 댕글링 커밋이 나타내는 커밋 이력은 보고 싶지만 기존의 모든 브랜치와 태그가 나타내는 이력은 보고 싶지 않다는 뜻입니다. 따라서 그 커밋에서 도달 가능한 이력 중 잃어버린 것만 정확히 얻게 됩니다. (커밋 하나만이 아닐 수도 있다는 점에 유의하세요. "라인의 끝"만 댕글링으로 보고되지만, 버려진 깊고 복잡한 커밋 이력 전체가 있을 수도 있습니다.)

이력을 되찾기로 했다면 언제든지 그것을 가리키는 새 참조, 예를 들어 새 브랜치를 만들 수 있습니다.

```text
$ git branch recovered-branch 7281251ddd
```

다른 유형의 댕글링 객체(블롭과 트리)도 있을 수 있으며, 댕글링 객체는 다른 상황에서도 생길 수 있습니다.

## 다른 사람과 개발 공유하기 {#sharing-development}

### git pull로 업데이트 가져오기 {#getting-updates-With-git-pull}

저장소를 클론하고 직접 몇 가지 변경을 커밋한 다음에는 원본 저장소에 업데이트가 있는지 확인하고 이를 자신의 작업에 병합하고 싶을 수 있습니다.

[git-fetch(1)](git-fetch.md)로 [원격 추적 브랜치를 최신 상태로 유지하는 방법](#Updating-a-repository-With-git-fetch)과 두 브랜치를 병합하는 방법은 이미 살펴보았습니다. 따라서 다음을 사용하여 원본 저장소의 master 브랜치에 있는 변경 사항을 병합할 수 있습니다.

```text
$ git fetch
$ git merge origin/master
```

하지만 [git-pull(1)](git-pull.md) 명령을 사용하면 이 작업을 한 단계로 할 수 있습니다.

```text
$ git pull origin master
```

실제로 `master`를 체크아웃한 상태라면, 이 브랜치는 `git clone`에 의해 origin 저장소의 HEAD 브랜치에서 변경 사항을 가져오도록 구성되어 있습니다. 따라서 위 작업은 다음과 같이 간단하게 할 수 있는 경우가 많습니다

```text
$ git pull
```

이 명령은 원격 브랜치의 변경 사항을 원격 추적 브랜치 `origin/*`로 페치하고, 기본 브랜치를 현재 브랜치에 병합합니다.

더 일반적으로, 원격 추적 브랜치에서 만든 브랜치는 기본적으로 그 브랜치에서 풀합니다. 이 기본값을 제어하는 방법은 [git-config(1)](git-config.md)의 `branch.<name>.remote` 및 `branch.<name>.merge` 옵션 설명과 [git-checkout(1)](git-checkout.md)의 `--track` 옵션에 대한 설명을 참고하세요.

`git pull`은 키 입력을 줄여 줄 뿐만 아니라, 풀한 브랜치와 저장소를 기록한 기본 커밋 메시지를 생성하여 도움을 주기도 합니다.

(다만 [fast-forward](#fast-forwards)의 경우에는 그러한 커밋이 만들어지지 않습니다. 대신 브랜치가 업스트림 브랜치의 최신 커밋을 가리키도록 업데이트되기만 합니다.)

`git pull` 명령에는 "원격" 저장소로 .를 지정할 수도 있으며, 이 경우 현재 저장소의 브랜치를 병합하기만 합니다. 따라서 다음 명령들은

```text
$ git pull . branch
$ git merge branch
```

대체로 동일합니다.

### 프로젝트에 패치 제출하기

변경 사항이 몇 개뿐이라면, 이메일에 패치로 넣어 보내는 것이 가장 간단한 제출 방법일 수 있습니다.

먼저 [git-format-patch(1)](git-format-patch.md)를 사용합니다. 예를 들어

```text
$ git format-patch origin
```

위 명령은 현재 디렉터리에 번호가 매겨진 일련의 파일을 생성합니다. 현재 브랜치에는 있지만 `origin/HEAD`에는 없는 패치마다 파일이 하나씩 만들어집니다.

`git format-patch`에는 첫머리에 "커버 레터"를 포함할 수 있습니다. 개별 패치에 대한 설명은 `format-patch`가 커밋 메시지 뒤, 패치 자체의 앞에 넣는 대시 세 개 줄 다음에 삽입할 수 있습니다. `git notes`를 사용하여 커버 레터 자료를 관리한다면 `git format-patch --notes`는 비슷한 방식으로 커밋의 노트를 포함합니다.

그런 다음 이를 메일 클라이언트로 가져와 직접 보낼 수 있습니다. 그러나 한 번에 보낼 것이 많다면 [git-send-email(1)](git-send-email.md) 스크립트를 사용하여 과정을 자동화하는 편이 나을 수 있습니다. 먼저 프로젝트의 메일링 리스트에 문의하여 패치 제출 요구 사항을 확인하세요.

### 프로젝트로 패치 가져오기

Git은 이메일로 보낸 이러한 일련의 패치를 가져오기 위한 [git-am(1)](git-am.md)이라는 도구도 제공합니다(am은 "apply mailbox"를 뜻합니다). 패치가 들어 있는 모든 메시지를 순서대로 `patches.mbox` 같은 단일 메일박스 파일에 저장한 다음 다음을 실행하면 됩니다

```text
$ git am -3 patches.mbox
```

Git은 각 패치를 순서대로 적용합니다. 충돌이 발견되면 멈추며, "[병합 충돌 해결하기](#resolving-a-merge)"에서 설명한 대로 충돌을 해결할 수 있습니다. (`-3` 옵션은 Git에 병합을 수행하도록 지시합니다. 그냥 중단하고 트리와 인덱스를 그대로 두는 편을 원한다면 이 옵션을 생략할 수 있습니다.)

충돌 해결 결과로 인덱스를 업데이트한 후에는 새 커밋을 만드는 대신 다음을 실행하기만 하면 됩니다

```text
$ git am --continue
```

그러면 Git이 커밋을 만들고 메일박스에 남은 패치를 계속 적용합니다.

최종 결과는 원본 메일박스의 패치마다 하나씩 만들어진 일련의 커밋이며, 각 커밋의 작성자 정보와 커밋 로그 메시지는 해당 패치가 들어 있는 메시지에서 가져옵니다.

### 공개 Git 저장소

프로젝트에 변경 사항을 제출하는 또 다른 방법은 그 프로젝트의 메인테이너에게 [git-pull(1)](git-pull.md)을 사용하여 자신의 저장소에서 변경 사항을 풀하라고 알리는 것입니다. "[`git pull`로 업데이트 가져오기](#getting-updates-With-git-pull)" 절에서는 이를 "메인" 저장소에서 업데이트를 가져오는 방법으로 설명했지만, 반대 방향으로도 똑같이 잘 동작합니다.

자신과 메인테이너가 모두 같은 머신에 계정을 가지고 있다면 서로의 저장소에서 직접 변경 사항을 풀할 수 있습니다. 저장소 URL을 인수로 받는 명령은 로컬 디렉터리 이름도 받습니다.

```text
$ git clone /path/to/repository
$ git pull /path/to/other/repository
```

ssh URL도 받습니다.

```text
$ git clone ssh://yourhost/~you/repository
```

개발자가 적은 프로젝트나 비공개 저장소 몇 개를 동기화하는 경우에는 이것으로 충분할 수 있습니다.

하지만 더 일반적인 방법은 다른 사람이 변경 사항을 풀할 수 있도록 별도의 공개 저장소를 (보통 다른 호스트에) 유지하는 것입니다. 이 방법이 보통 더 편리하며, 진행 중인 비공개 작업과 공개적으로 볼 수 있는 작업을 깔끔하게 분리할 수 있습니다.

일상적인 작업은 계속 개인 저장소에서 하되, 주기적으로 개인 저장소의 변경 사항을 공개 저장소로 "푸시"하여 다른 개발자가 그 저장소에서 풀할 수 있게 합니다. 따라서 공개 저장소를 가진 다른 개발자가 한 명 있는 상황에서 변경 사항의 흐름은 다음과 같습니다.

```text
                      you push
your personal repo ------------------> your public repo
      ^                                     |
      |                                     |
      | you pull                            | they pull
      |                                     |
      |                                     |
      |               they push             V
their public repo <------------------- their repo
```

다음 절에서 이 방법을 설명합니다.

#### 공개 저장소 설정하기

개인 저장소가 `~/proj` 디렉터리에 있다고 가정합니다. 먼저 저장소의 새 클론을 만들고 이것이 공개용임을 `git daemon`에 알립니다.

```text
$ git clone --bare ~/proj proj.git
$ touch proj.git/git-daemon-export-ok
```

결과로 만들어진 디렉터리 proj.git에는 "베어" git 저장소가 들어 있습니다. 이는 주위에 체크아웃된 파일 없이 `.git` 디렉터리의 내용만 있는 것입니다.

다음으로, 공개 저장소를 호스팅할 서버에 `proj.git`을 복사합니다. scp, rsync 또는 가장 편리한 방법을 사용하면 됩니다.

#### Git 프로토콜로 Git 저장소 내보내기 {#exporting-via-git}

이것이 권장되는 방법입니다.

다른 사람이 서버를 관리한다면, 저장소를 어떤 디렉터리에 두어야 하고 어떤 `git://` URL로 나타날지 알려 줄 것입니다. 그러면 아래의 "[공개 저장소에 변경 사항 푸시하기](#pushing-changes-to-a-public-repository)" 절로 건너뛸 수 있습니다.

그렇지 않으면 [git-daemon(1)](git-daemon.md)을 시작하기만 하면 됩니다. 이 데몬은 9418번 포트에서 수신 대기합니다. 기본적으로 Git 디렉터리처럼 보이고 특수 파일 git-daemon-export-ok가 들어 있는 모든 디렉터리에 대한 접근을 허용합니다. `git daemon` 인수로 디렉터리 경로를 전달하면 내보내기가 그 경로로 더 제한됩니다.

`git daemon`을 inetd 서비스로 실행할 수도 있습니다. 자세한 내용은 [git-daemon(1)](git-daemon.md) 맨페이지를 참고하세요. (특히 예제 절을 참고하세요.)

#### HTTP로 git 저장소 내보내기 {#exporting-via-http}

Git 프로토콜이 성능과 신뢰성이 더 좋지만, 웹 서버가 설정된 호스트에서는 HTTP 내보내기가 설정하기 더 간단할 수 있습니다.

새로 만든 베어 Git 저장소를 웹 서버가 내보내는 디렉터리에 두고, 웹 클라이언트가 필요로 하는 추가 정보를 제공하도록 약간 조정하기만 하면 됩니다.

```text
$ mv proj.git /home/you/public_html/proj.git
$ cd proj.git
$ git --bare update-server-info
$ mv hooks/post-update.sample hooks/post-update
```

(마지막 두 줄에 대한 설명은 [git-update-server-info(1)](git-update-server-info.md)와 [githooks(5)](githooks.md)를 참고하세요.)

`proj.git`의 URL을 알립니다. 그러면 다른 누구든지 그 URL에서 클론하거나 풀할 수 있습니다. 예를 들어 명령줄은 다음과 같습니다.

```text
$ git clone http://yourserver.com/~you/proj.git
```

(WebDAV를 사용하여 HTTP를 통한 푸시도 허용하는 조금 더 정교한 설정은 [setup-git-server-over-http](https://github.com/git/git/blob/v2.98.0/Documentation/howto/setup-git-server-over-http.adoc)도 참고하세요.)

#### 공개 저장소에 변경 사항 푸시하기

위에서 간략히 설명한 두 가지 방법([http](#exporting-via-http) 또는 [git](#exporting-via-git)으로 내보내기)은 다른 메인테이너가 최신 변경 사항을 페치할 수 있게 하지만 쓰기 접근은 허용하지 않는다는 점에 유의하세요. 비공개 저장소에서 만든 최신 변경 사항으로 공개 저장소를 업데이트하려면 쓰기 접근이 필요합니다.

가장 간단한 방법은 [git-push(1)](git-push.md)와 ssh를 사용하는 것입니다. `master`라는 원격 브랜치를 `master`라는 자신의 브랜치의 최신 상태로 업데이트하려면 다음을 실행합니다

```text
$ git push ssh://yourserver.com/~you/proj.git master:master
```

또는 간단히 다음을 실행합니다

```text
$ git push ssh://yourserver.com/~you/proj.git master
```

`git fetch`와 마찬가지로 `git push`도 결과가 [fast-forward](#fast-forwards)가 아니면 오류를 표시합니다. 이 경우를 처리하는 자세한 방법은 다음 절을 참고하세요.

`push`의 대상은 보통 [베어](#def_bare_repository) 저장소입니다. 체크아웃된 작업 트리가 있는 저장소에 푸시할 수도 있지만, 혼란을 방지하기 위해 현재 체크아웃된 브랜치를 업데이트하는 푸시는 기본적으로 거부됩니다. 자세한 내용은 [git-config(1)](git-config.md)의 receive.denyCurrentBranch 옵션 설명을 참고하세요.

`git fetch`와 마찬가지로 입력을 줄이기 위해 구성 옵션을 설정할 수도 있습니다. 예를 들어

```text
$ git remote add public-repo ssh://yourserver.com/~you/proj.git
```

위 명령은 `.git/config`에 다음을 추가합니다.

```text
[remote "public-repo"]
        url = yourserver.com:proj.git
        fetch = +refs/heads/*:refs/remotes/example/*
```

그러면 다음만으로 같은 푸시를 할 수 있습니다

```text
$ git push public-repo master
```

자세한 내용은 [git-config(1)](git-config.md)의 `remote.<name>.url`, `branch.<name>.remote`, `remote.<name>.push` 옵션 설명을 참고하세요.

#### 푸시가 실패했을 때 할 일

푸시의 결과가 원격 브랜치의 [fast-forward](#fast-forwards)가 아니면 다음과 같은 오류와 함께 실패합니다.

```text
 ! [rejected]        master -> master (non-fast-forward)
error: failed to push some refs to '...'
hint: Updates were rejected because the tip of your current branch is behind
hint: its remote counterpart. Integrate the remote changes (e.g.
hint: 'git pull ...') before pushing again.
hint: See the 'Note about fast-forwards' in 'git push --help' for details.
```

예를 들어 다음과 같은 경우에 이런 일이 발생할 수 있습니다.

- `git reset --hard`를 사용하여 이미 게시한 커밋을 제거한 경우, 또는
- `git commit --amend`를 사용하여 이미 게시한 커밋을 대체한 경우([이력을 다시 써서 실수 바로잡기](#fixing-a-mistake-by-rewriting-history)에서처럼), 또는
- `git rebase`를 사용하여 이미 게시한 커밋을 리베이스한 경우([git rebase를 사용하여 패치 시리즈를 최신 상태로 유지하기](#using-git-rebase)에서처럼).

브랜치 이름 앞에 더하기 기호를 붙여 `git push`가 업데이트를 강제로 수행하게 할 수 있습니다.

```text
$ git push ssh://yourserver.com/~you/proj.git +master
```

`+` 기호가 추가된 점에 유의하세요. 또는 다음과 같이 `-f` 플래그를 사용하여 원격 업데이트를 강제할 수 있습니다.

```text
$ git push -f ssh://yourserver.com/~you/proj.git master
```

보통 공개 저장소의 브랜치 헤드를 수정할 때는 항상 이전에 가리키던 커밋의 후손을 가리키도록 수정합니다. 이 상황에서 푸시를 강제하면 그 관례를 깨게 됩니다. ([이력을 다시 쓰는 것의 문제점](#problems-With-rewriting-history)을 참고하세요.)

그럼에도 이는 진행 중인 패치 시리즈를 게시하는 간단한 방법이 필요한 사람들에게 흔한 관행이며, 브랜치를 이렇게 관리할 계획임을 다른 개발자에게 알리는 한 받아들일 만한 절충안입니다.

다른 사람들이 같은 저장소에 푸시할 권한을 가지고 있을 때도 푸시가 이런 식으로 실패할 수 있습니다. 이 경우 올바른 해결책은 먼저 풀을 하거나 페치한 다음 리베이스하여 자신의 작업을 업데이트한 후 푸시를 다시 시도하는 것입니다. 자세한 내용은 [다음 절](#setting-up-a-shared-repository)과 [gitcvs-migration(7)](gitcvs-migration.md)을 참고하세요.

#### 공유 저장소 설정하기

또 다른 협업 방법은 CVS에서 흔히 사용하는 것과 비슷한 모델을 사용하는 것입니다. 이 모델에서는 특별한 권한을 가진 여러 개발자가 모두 하나의 공유 저장소에 푸시하고 그 저장소에서 풀합니다. 설정 방법은 [gitcvs-migration(7)](gitcvs-migration.md)을 참고하세요.

그러나 Git의 공유 저장소 지원에 문제가 있는 것은 아니지만, 이 운영 방식은 일반적으로 권장되지 않습니다. 패치를 주고받고 공개 저장소에서 풀하는, Git이 지원하는 협업 방식이 중앙 공유 저장소에 비해 장점이 매우 많기 때문입니다.

- Git은 패치를 빠르게 가져오고 병합할 수 있으므로, 메인테이너 한 명이 매우 빠른 속도로 들어오는 변경 사항도 처리할 수 있습니다. 그것도 감당하기 어려워지면 `git pull`을 통해 메인테이너가 들어오는 변경 사항을 선택적으로 검토할 수 있으면서도 이 작업을 다른 메인테이너에게 쉽게 위임할 수 있습니다.
- 모든 개발자의 저장소에 프로젝트 이력의 완전한 사본이 똑같이 있으므로 특별한 저장소가 없으며, 상호 합의에 의해서든 메인테이너가 응답하지 않거나 함께 일하기 어려워져서든 다른 개발자가 프로젝트의 유지보수를 넘겨받기가 매우 쉽습니다.
- 중앙의 "커미터" 그룹이 없으므로 누가 "안"에 있고 누가 "밖"에 있는지 공식적으로 결정할 필요가 줄어듭니다.

#### 웹에서 저장소를 둘러볼 수 있게 하기

gitweb cgi 스크립트를 사용하면 사용자가 Git을 설치하지 않고도 프로젝트의 리비전, 파일 내용, 로그를 쉽게 둘러볼 수 있습니다. RSS/Atom 피드나 blame/annotation 세부 정보 같은 기능을 선택적으로 활성화할 수 있습니다.

[git-instaweb(1)](git-instaweb.md) 명령을 사용하면 gitweb으로 저장소를 둘러보기를 간단하게 시작할 수 있습니다. instaweb을 사용할 때의 기본 서버는 lighttpd입니다.

CGI 또는 Perl을 지원하는 서버에 영구적으로 설치하는 방법에 대한 자세한 안내는 Git 소스 트리의 gitweb/INSTALL 파일과 [gitweb(1)](gitweb.md)을 참고하세요.

### 최소한의 이력만 있는 Git 저장소를 얻는 방법

이력이 잘린 [얕은 클론](#def_shallow_clone)은 프로젝트의 최근 이력에만 관심이 있고 업스트림에서 전체 이력을 가져오는 비용이 클 때 유용합니다.

[얕은 클론](#def_shallow_clone)은 [git-clone(1)](git-clone.md)에 `--depth` 스위치를 지정하여 만듭니다. 깊이는 나중에 [git-fetch(1)](git-fetch.md)의 `--depth` 스위치로 바꿀 수 있고, `--unshallow`로 전체 이력을 복원할 수도 있습니다.

[얕은 클론](#def_shallow_clone) 안에서의 병합은 병합 기준이 최근 이력에 있는 한 동작합니다. 그렇지 않으면 관련 없는 이력을 병합하는 것과 같아서 대규모 충돌이 발생할 수 있습니다. 이 제한 때문에 이러한 저장소는 병합 기반 워크플로에 사용하기에 적합하지 않을 수 있습니다.

### 예제

#### Linux 하위 시스템 메인테이너의 토픽 브랜치 관리

Tony Luck이 Linux 커널 IA64 아키텍처의 메인테이너로서 Git을 어떻게 사용하는지 설명합니다.

Tony는 두 개의 공개 브랜치를 사용합니다.

- "test" 트리: 진행 중인 다른 개발과 통합되었을 때 어느 정도 노출될 수 있도록 패치를 처음 넣어 두는 곳입니다. Andrew는 원할 때 언제든지 이 트리를 -mm으로 풀할 수 있습니다.
- "release" 트리: 테스트를 거친 패치를 최종 점검을 위해 옮기는 곳이자, ("please pull" 요청을 보내) Linus에게 업스트림으로 보내는 수단입니다.

또한 각각 논리적으로 묶인 패치가 들어 있는 일련의 임시 브랜치("토픽 브랜치")도 사용합니다.

이를 설정하려면 먼저 Linus의 공개 트리를 클론하여 작업 트리를 만듭니다.

```text
$ git clone git://git.kernel.org/pub/scm/linux/kernel/git/torvalds/linux.git work
$ cd work
```

Linus의 트리는 origin/master라는 원격 추적 브랜치에 저장되며, [git-fetch(1)](git-fetch.md)를 사용하여 업데이트할 수 있습니다. 다른 공개 트리는 [git-remote(1)](git-remote.md)로 "원격 저장소"를 설정하고 [git-fetch(1)](git-fetch.md)로 최신 상태를 유지하여 추적할 수 있습니다. [저장소와 브랜치](#repositories-and-branches)를 참고하세요.

이제 작업할 브랜치를 만듭니다. 이 브랜치들은 origin/master 브랜치의 현재 끝에서 시작하며, 기본적으로 Linus의 변경 사항을 병합하도록 ([git-branch(1)](git-branch.md)의 `--track` 옵션을 사용하여) 설정해야 합니다.

```text
$ git branch --track test origin/master
$ git branch --track release origin/master
```

이 브랜치들은 [git-pull(1)](git-pull.md)을 사용하여 쉽게 최신 상태로 유지할 수 있습니다.

```text
$ git switch test && git pull
$ git switch release && git pull
```

중요한 참고 사항! 이 브랜치들에 로컬 변경 사항이 있으면 이 병합은 이력에 커밋 객체를 만듭니다(로컬 변경 사항이 없으면 Git은 단순히 "fast-forward" 병합을 합니다). 많은 사람이 이것이 Linux 이력에 만들어 내는 "잡음"을 싫어하므로 `release` 브랜치에서 함부로 이렇게 하는 것은 피해야 합니다. Linus에게 release 브랜치에서 풀해 달라고 요청하면 이 잡음 커밋이 영구 이력의 일부가 되기 때문입니다.

몇 가지 구성 변수([git-config(1)](git-config.md) 참고)를 사용하면 두 브랜치를 공개 트리에 쉽게 푸시할 수 있습니다. ([공개 저장소 설정하기](#setting-up-a-public-repository)를 참고하세요.)

```text
$ cat >> .git/config <<EOF
[remote "mytree"]
        url =  master.kernel.org:/pub/scm/linux/kernel/git/aegl/linux.git
        push = release
        push = test
EOF
```

그러면 [git-push(1)](git-push.md)를 사용하여 test 트리와 release 트리를 모두 푸시할 수 있습니다.

```text
$ git push mytree
```

또는 다음을 사용하여 test 브랜치와 release 브랜치 중 하나만 푸시할 수 있습니다.

```text
$ git push mytree test
```

또는

```text
$ git push mytree release
```

이제 커뮤니티의 패치를 적용해 보겠습니다. 이 패치(또는 관련된 패치 묶음)를 담을 브랜치의 짧고 간결한 이름을 정하고, Linus의 브랜치에서 최근의 안정적인 태그를 기반으로 새 브랜치를 만듭니다. 브랜치의 기준으로 안정적인 지점을 고르면 1) 관련 없고 아마 가볍게만 테스트된 변경 사항이 포함되는 것을 피할 수 있어 자신에게 도움이 되고, 2) `git bisect`를 사용하여 문제를 찾는 미래의 버그 추적자에게 도움이 됩니다

```text
$ git switch -c speed-up-spinlocks v2.6.35
```

이제 패치를 적용하고, 테스트를 실행하고, 변경 사항을 커밋합니다. 패치가 여러 부분으로 된 시리즈라면 각각을 별도의 커밋으로 이 브랜치에 적용해야 합니다.

```text
$ ... patch ... test  ... commit [ ... patch ... test ... commit ]*
```

이 변경의 상태에 만족하면, 공개할 준비로 "test" 브랜치에 병합할 수 있습니다.

```text
$ git switch test && git merge speed-up-spinlocks
```

여기서 충돌이 발생할 가능성은 낮지만 … 이 단계에 시간을 좀 들였고 그 사이 업스트림에서 새 버전을 풀했다면 발생할 수도 있습니다.

시간이 충분히 지나고 테스트가 끝나면, 업스트림으로 보낼 준비가 된 `release` 트리로 같은 브랜치를 풀할 수 있습니다. 각 패치(또는 패치 시리즈)를 별도의 브랜치에 두는 것의 가치가 여기서 드러납니다. 패치를 어떤 순서로든 `release` 트리로 옮길 수 있기 때문입니다.

```text
$ git switch release && git merge speed-up-spinlocks
```

시간이 지나면 브랜치가 여러 개 생기고, 각각에 이름을 잘 지었더라도 무엇을 위한 것인지, 어떤 상태인지 잊어버릴 수 있습니다. 특정 브랜치에 어떤 변경 사항이 있는지 다시 확인하려면 다음을 사용하세요.

```text
$ git log linux..branchname | git shortlog
```

브랜치가 test 브랜치나 release 브랜치에 이미 병합되었는지 확인하려면 다음을 사용하세요.

```text
$ git log test..branchname
```

또는

```text
$ git log release..branchname
```

(이 브랜치가 아직 병합되지 않았다면 로그 항목이 몇 개 표시됩니다. 병합되었다면 아무 출력도 없습니다.)

패치가 대순환(test에서 release로 이동한 다음, Linus가 풀하고, 마지막으로 로컬 `origin/master` 브랜치로 돌아오는 과정)을 마치면 이 변경을 위한 브랜치는 더 이상 필요하지 않습니다. 이는 다음 명령의 출력이

```text
$ git log origin..branchname
```

비어 있는 것으로 알 수 있습니다. 이 시점에서 브랜치를 삭제할 수 있습니다.

```text
$ git branch -d branchname
```

어떤 변경은 매우 사소하여 별도의 브랜치를 만들어 test 브랜치와 release 브랜치에 각각 병합할 필요가 없습니다. 이러한 변경은 `release` 브랜치에 직접 적용한 다음 `test` 브랜치에 병합하세요.

작업을 `mytree`에 푸시한 후에는 [git-request-pull(1)](git-request-pull.md)을 사용하여 Linus에게 보낼 "please pull" 요청 메시지를 준비할 수 있습니다.

```text
$ git push mytree
$ git request-pull origin mytree release
```

이 모든 것을 더욱 간단하게 해 주는 스크립트가 몇 가지 있습니다.

```text
==== update script ====
# Update a branch in my Git tree.  If the branch to be updated
# is origin, then pull from kernel.org.  Otherwise merge
# origin/master branch into test|release branch

case "$1" in
test|release)
        git checkout $1 && git pull . origin
        ;;
origin)
        before=$(git rev-parse refs/remotes/origin/master)
        git fetch origin
        after=$(git rev-parse refs/remotes/origin/master)
        if [ $before != $after ]
        then
                git log $before..$after | git shortlog
        fi
        ;;
*)
        echo "usage: $0 origin|test|release" 1>&2
        exit 1
        ;;
esac
```

```text
==== merge script ====
# Merge a branch into either the test or release branch

pname=$0

usage()
{
        echo "usage: $pname branch test|release" 1>&2
        exit 1
}

git show-ref -q --verify -- refs/heads/"$1" || {
        echo "Can't see branch <$1>" 1>&2
        usage
}

case "$2" in
test|release)
        if [ $(git log $2..$1 | wc -c) -eq 0 ]
        then
                echo $1 already merged into $2 1>&2
                exit 1
        fi
        git checkout $2 && git pull . $1
        ;;
*)
        usage
        ;;
esac
```

```text
==== status script ====
# report on status of my ia64 Git tree

gb=$(tput setab 2)
rb=$(tput setab 1)
restore=$(tput setab 9)

if [ `git rev-list test..release | wc -c` -gt 0 ]
then
        echo $rb Warning: commits in release that are not in test $restore
        git log test..release
fi

for branch in `git show-ref --heads | sed 's|^.*/||'`
do
        if [ $branch = test -o $branch = release ]
        then
                continue
        fi

        echo -n $gb ======= $branch ====== $restore " "
        status=
        for ref in test release origin/master
        do
                if [ `git rev-list $ref..$branch | wc -c` -gt 0 ]
                then
                        status=$status${ref:0:1}
                fi
        done
        case $status in
        trl)
                echo $rb Need to pull into test $restore
                ;;
        rl)
                echo "In test"
                ;;
        l)
                echo "Waiting for linus"
                ;;
        "")
                echo $rb All done $restore
                ;;
        *)
                echo $rb "<$status>" $restore
                ;;
        esac
        git log origin/master..$branch | git shortlog
done
```

## 이력 다시 쓰기와 패치 시리즈 유지하기 {#cleaning-up-history}

보통 커밋은 프로젝트에 추가되기만 하며, 제거되거나 대체되지 않습니다. Git은 이 가정을 바탕으로 설계되었으며, 이를 위반하면 (예를 들어) Git의 병합 메커니즘이 잘못 동작하게 됩니다.

그러나 이 가정을 위반하는 것이 유용할 수 있는 상황이 있습니다.

### 완벽한 패치 시리즈 만들기

큰 프로젝트의 기여자로서 복잡한 기능을 추가하고, 다른 개발자가 변경 사항을 쉽게 읽고, 올바른지 확인하고, 각 변경을 한 이유를 이해할 수 있는 방식으로 제시하고 싶다고 가정합니다.

모든 변경 사항을 하나의 패치(또는 커밋)로 제시하면, 한꺼번에 소화하기에는 너무 많다고 느낄 수 있습니다.

실수, 수정, 막다른 길까지 모두 포함된 전체 작업 이력을 제시하면 압도당할 수 있습니다.

따라서 보통은 다음 조건을 만족하는 일련의 패치를 만드는 것이 이상적입니다.

1. 각 패치를 순서대로 적용할 수 있습니다.
2. 각 패치에는 하나의 논리적 변경과 그 변경을 설명하는 메시지가 함께 들어 있습니다.
3. 어떤 패치도 회귀를 일으키지 않습니다. 시리즈의 앞부분을 어디까지 적용하더라도 결과 프로젝트가 여전히 컴파일되고 동작하며, 이전에 없던 버그가 없습니다.
4. 전체 시리즈는 자신의 (아마도 훨씬 더 지저분한!) 개발 과정과 같은 최종 결과를 만들어 냅니다.

이를 도와주는 도구 몇 가지를 소개하고 사용법을 설명한 다음, 이력을 다시 쓰기 때문에 발생할 수 있는 몇 가지 문제를 설명하겠습니다.

### git rebase를 사용하여 패치 시리즈를 최신 상태로 유지하기 {#using-git-rebase}

원격 추적 브랜치 `origin`에서 `mywork` 브랜치를 만들고 그 위에 커밋을 몇 개 만들었다고 가정합니다.

```text
$ git switch -c mywork origin
$ vi file.txt
$ git commit
$ vi otherfile.txt
$ git commit
...
```

mywork에 병합을 수행하지 않았으므로, 이는 `origin` 위에 있는 단순하고 선형적인 패치의 나열입니다.

```text
 o--o--O <-- origin
        \
         a--b--c <-- mywork
```

업스트림 프로젝트에서 더 흥미로운 작업이 이루어져 `origin`이 앞으로 나아갔습니다.

```text
 o--o--O--o--o--o <-- origin
        \
         a--b--c <-- mywork
```

이 시점에서 `pull`을 사용하여 변경 사항을 다시 병합할 수 있습니다. 그 결과 다음과 같이 새 병합 커밋이 만들어집니다.

```text
 o--o--O--o--o--o <-- origin
        \        \
         a--b--c--m <-- mywork
```

그러나 mywork의 이력을 병합 없이 단순한 일련의 커밋으로 유지하고 싶다면, 대신 [git-rebase(1)](git-rebase.md)를 사용할 수 있습니다.

```text
$ git switch mywork
$ git rebase origin
```

그러면 mywork에서 각 커밋을 제거하여 (`.git/rebase-apply`라는 디렉터리에) 패치로 임시 저장하고, mywork가 최신 버전의 origin을 가리키도록 업데이트한 다음, 저장된 각 패치를 새 mywork에 적용합니다. 결과는 다음과 같습니다.

```text
 o--o--O--o--o--o <-- origin
                 \
                  a'--b'--c' <-- mywork
```

이 과정에서 충돌이 발견될 수 있습니다. 그런 경우 멈추고 충돌을 해결할 수 있게 해 줍니다. 충돌을 해결한 후 `git add`를 사용하여 그 내용으로 인덱스를 업데이트한 다음, `git commit`을 실행하는 대신 다음을 실행하기만 하면 됩니다

```text
$ git rebase --continue
```

그러면 Git이 나머지 패치를 계속 적용합니다.

언제든지 `--abort` 옵션을 사용하여 이 과정을 중단하고 mywork를 리베이스를 시작하기 전의 상태로 되돌릴 수 있습니다.

```text
$ git rebase --abort
```

브랜치에 있는 여러 커밋의 순서를 바꾸거나 편집해야 한다면 `git rebase -i`를 사용하는 것이 더 쉬울 수 있습니다. 이를 사용하면 커밋의 순서를 바꾸고 스쿼시할 수 있으며, 리베이스 중에 개별적으로 편집하도록 표시할 수도 있습니다. 자세한 내용은 [대화형 리베이스 사용하기](#interactive-rebase)를, 다른 방법은 [패치 시리즈의 순서를 바꾸거나 선택하기](#reordering-patch-series)를 참고하세요.

### 단일 커밋 다시 쓰기

[이력을 다시 써서 실수 바로잡기](#fixing-a-mistake-by-rewriting-history)에서 다음을 사용하여 가장 최근 커밋을 대체할 수 있음을 살펴보았습니다

```text
$ git commit --amend
```

이 명령은 이전 커밋을 변경 사항을 반영한 새 커밋으로 대체하며, 먼저 이전 커밋 메시지를 편집할 기회를 줍니다. 마지막 커밋의 오타를 수정하거나 잘못 스테이징된 커밋의 패치 내용을 조정할 때 유용합니다.

이력에서 더 깊은 곳에 있는 커밋을 수정해야 한다면 [대화형 리베이스의 `edit` 지시](#interactive-rebase)를 사용할 수 있습니다.

### 패치 시리즈의 순서를 바꾸거나 선택하기 {#reordering-patch-series}

때로는 이력에서 더 깊은 곳에 있는 커밋을 편집하고 싶을 때가 있습니다. 한 가지 방법은 `git format-patch`를 사용하여 일련의 패치를 만든 다음, 상태를 패치 이전으로 재설정하는 것입니다.

```text
$ git format-patch origin
$ git reset --hard origin
```

그런 다음 필요에 따라 패치를 수정하거나, 순서를 바꾸거나, 제거한 후 [git-am(1)](git-am.md)으로 다시 적용합니다.

```text
$ git am *.patch
```

### 대화형 리베이스 사용하기 {#interactive-rebase}

대화형 리베이스로도 패치 시리즈를 편집할 수 있습니다. 이는 [`format-patch`를 사용하여 패치 시리즈의 순서를 바꾸는 것](#reordering-patch-series)과 같으므로, 더 마음에 드는 인터페이스를 사용하세요.

그대로 유지하고 싶은 마지막 커밋을 기준으로 현재 HEAD를 리베이스합니다. 예를 들어 마지막 5개 커밋의 순서를 바꾸려면 다음을 사용하세요.

```text
$ git rebase -i HEAD~5
```

그러면 리베이스를 수행하기 위해 거칠 단계의 목록이 편집기에 열립니다.

```text
pick deadbee The oneline of this commit
pick fa1afe1 The oneline of the next commit
...

# Rebase c0ffeee..deadbee onto c0ffeee
#
# Commands:
#  p, pick = use commit
#  r, reword = use commit, but edit the commit message
#  e, edit = use commit, but stop for amending
#  s, squash = use commit, but meld into previous commit
#  f, fixup = like "squash", but discard this commit's log message
#  x, exec = run command (the rest of the line) using shell
#
# These lines can be re-ordered; they are executed from top to bottom.
#
# If you remove a line here THAT COMMIT WILL BE LOST.
#
# However, if you remove everything, the rebase will be aborted.
#
# Note that empty commits are commented out
```

주석에 설명되어 있듯이, 목록을 편집하여 커밋의 순서를 바꾸고, 함께 스쿼시하고, 커밋 메시지를 편집하는 등의 작업을 할 수 있습니다. 만족스러우면 목록을 저장하고 편집기를 닫으세요. 그러면 리베이스가 시작됩니다.

리베이스는 `pick`이 `edit`로 바뀐 곳이나, 목록의 한 단계에서 충돌을 기계적으로 해결하지 못해 도움이 필요한 곳에서 멈춥니다. 편집이나 충돌 해결을 마치면 `git rebase --continue`로 계속할 수 있습니다. 일이 너무 복잡해진다고 판단되면 언제든지 `git rebase --abort`로 빠져나올 수 있습니다. 리베이스가 완료된 후에도 [reflog](#reflogs)를 사용하여 원래 브랜치를 복구할 수 있습니다.

절차에 대한 더 자세한 설명과 추가 팁은 [git-rebase(1)](git-rebase.md)의 "대화형 모드" 절을 참고하세요.

### 기타 도구

패치 시리즈를 유지하기 위한 도구는 StGit 등 이 외에도 많이 있습니다. 이들은 이 설명서의 범위를 벗어납니다.

### 이력을 다시 쓰는 것의 문제점 {#problems-With-rewriting-history}

브랜치의 이력을 다시 쓰는 것의 가장 큰 문제는 병합과 관련이 있습니다. 누군가 자신의 브랜치를 페치하여 그 사람의 브랜치에 병합했고, 그 결과가 다음과 같다고 가정합니다.

```text
 o--o--O--o--o--o <-- origin
        \        \
         t--t--t--m <-- their branch:
```

그런 다음 마지막 세 커밋을 수정했다고 가정합니다.

```text
         o--o--o <-- new head of origin
        /
 o--o--O--o--o--o <-- old head of origin
```

이 모든 이력을 하나의 저장소에서 함께 살펴보면 다음과 같습니다.

```text
         o--o--o <-- new head of origin
        /
 o--o--O--o--o--o <-- old head of origin
        \        \
         t--t--t--m <-- their branch:
```

Git은 새 헤드가 이전 헤드의 업데이트된 버전이라는 것을 알 방법이 없습니다. Git은 이 상황을 두 개발자가 이전 헤드와 새 헤드에서 독립적으로 병렬 작업을 한 경우와 똑같이 취급합니다. 이 시점에서 누군가 새 헤드를 자신의 브랜치에 병합하려고 하면, Git은 이전 것을 새것으로 대체하려고 하는 대신 두 개의 (이전과 새) 개발 라인을 함께 병합하려고 합니다. 결과는 예상과 다를 가능성이 높습니다.

그래도 이력을 다시 쓴 브랜치를 게시할 수 있으며, 다른 사람이 그 브랜치를 페치하여 살펴보거나 테스트할 수 있으면 유용할 수 있습니다. 그러나 그러한 브랜치를 자신의 작업으로 풀하려고 해서는 안 됩니다.

올바른 병합을 지원하는 진정한 분산 개발을 위해서는 게시된 브랜치를 절대 다시 써서는 안 됩니다.

### 병합 커밋의 bisect가 선형 이력의 bisect보다 어려울 수 있는 이유

[git-bisect(1)](git-bisect.md) 명령은 병합 커밋이 포함된 이력을 올바르게 처리합니다. 그러나 찾아낸 커밋이 병합 커밋이면, 그 커밋이 왜 문제를 일으켰는지 알아내기 위해 평소보다 더 많은 노력이 필요할 수 있습니다.

다음과 같은 이력을 생각해 보세요.

```text
      ---Z---o---X---...---o---A---C---D
          \                       /
           o---o---Y---...---o---B
```

위쪽 개발 라인에서, Z에 있던 함수 중 하나의 의미가 커밋 X에서 변경되었다고 가정합니다. Z에서 A로 이어지는 커밋들은 함수의 구현과 Z에 있던 모든 호출 지점은 물론 새로 추가하는 호출 지점까지 일관되게 변경합니다. A에는 버그가 없습니다.

그 사이에 아래쪽 개발 라인에서 누군가 커밋 Y에서 그 함수의 새 호출 지점을 추가했다고 가정합니다. Z에서 B로 이어지는 커밋들은 모두 그 함수의 이전 의미를 가정하며, 호출자와 피호출자는 서로 일관됩니다. B에도 버그가 없습니다.

나아가 두 개발 라인이 C에서 깨끗하게 병합되어 충돌 해결이 필요하지 않았다고 가정합니다.

그럼에도 C의 코드는 망가져 있습니다. 아래쪽 개발 라인에서 추가된 호출자가 위쪽 개발 라인에서 도입된 새 의미에 맞게 변환되지 않았기 때문입니다. 따라서 아는 것이 D가 나쁘고, Z가 좋으며, [git-bisect(1)](git-bisect.md)가 C를 원인으로 지목했다는 사실뿐이라면, 문제가 이 의미 변경 때문이라는 것을 어떻게 알아낼 수 있을까요?

`git bisect`의 결과가 병합이 아닌 커밋이면 보통 그 커밋만 살펴보고도 문제를 발견할 수 있습니다. 개발자는 변경 사항을 작고 독립적인 커밋으로 나누어 이를 쉽게 만들 수 있습니다. 그러나 위의 경우에는 어떤 단일 커밋을 살펴보아도 문제가 분명하지 않으므로 이것이 도움이 되지 않습니다. 대신 개발에 대한 전체적인 시야가 필요합니다. 설상가상으로, 문제가 되는 함수의 의미 변경은 위쪽 개발 라인의 변경 사항 중 아주 작은 일부일 수도 있습니다.

반면에 C에서 병합하는 대신 Z에서 B 사이의 이력을 A 위로 리베이스했다면 다음과 같은 선형 이력을 얻었을 것입니다.

```text
    ---Z---o---X--...---o---A---o---o---Y*--...---o---B*--D*
```

Z와 D\* 사이에서 bisect를 수행하면 단일 원인 커밋 Y\*를 찾게 되며, Y\*가 왜 망가졌는지 이해하기가 아마 더 쉬울 것입니다.

이러한 이유도 있어서, 많은 숙련된 Git 사용자는 병합이 많은 프로젝트에서 작업할 때도 게시하기 전에 최신 업스트림 버전을 기준으로 리베이스하여 이력을 선형으로 유지합니다.

## 고급 브랜치 관리

### 개별 브랜치 페치하기

[git-remote(1)](git-remote.md)를 사용하는 대신, 한 번에 하나의 브랜치만 업데이트하고 임의의 이름으로 로컬에 저장하도록 선택할 수도 있습니다.

```text
$ git fetch origin todo:my-todo-work
```

첫 번째 인수 `origin`은 처음에 클론한 원본 저장소에서 페치하도록 Git에 지시합니다. 두 번째 인수는 원격 저장소에서 `todo`라는 브랜치를 페치하여 로컬에 `refs/heads/my-todo-work`라는 이름으로 저장하도록 Git에 지시합니다.

다른 저장소에서 브랜치를 페치할 수도 있습니다. 따라서

```text
$ git fetch git://example.com/proj.git master:example-master
```

위 명령은 `example-master`라는 새 브랜치를 만들고, 주어진 URL의 저장소에 있는 `master`라는 브랜치를 그 안에 저장합니다. example-master라는 브랜치가 이미 있다면 example.com의 master 브랜치가 가리키는 커밋으로 [fast-forward](#fast-forwards)하려고 시도합니다. 더 자세히 살펴보면 다음과 같습니다.

### git fetch와 fast-forward

앞의 예제에서 기존 브랜치를 업데이트할 때, `git fetch`는 자신의 브랜치 사본이 새 커밋을 가리키도록 업데이트하기 전에 원격 브랜치의 가장 최근 커밋이 자신의 브랜치 사본에 있는 가장 최근 커밋의 후손인지 확인합니다. Git은 이 과정을 [fast-forward](#fast-forwards)라고 부릅니다.

fast-forward는 다음과 같은 모습입니다.

```text
 o--o--o--o <-- old head of the branch
           \
            o--o--o <-- new head of the branch
```

경우에 따라 새 헤드가 실제로 이전 헤드의 후손이 **아닐** 수도 있습니다. 예를 들어 개발자가 심각한 실수를 저질렀음을 깨닫고 되돌아가기로 하여 다음과 같은 상황이 될 수 있습니다.

```text
 o--o--o--o--a--b <-- old head of the branch
           \
            o--o--o <-- new head of the branch
```

이 경우 `git fetch`는 실패하고 경고를 출력합니다.

그런 경우에도 다음 절에서 설명하는 대로 Git이 새 헤드로 업데이트하도록 강제할 수 있습니다. 그러나 위 상황에서 이는 `a`와 `b`로 표시된 커밋을 가리키는 자신만의 참조를 이미 만들어 두지 않았다면 그 커밋들을 잃어버린다는 뜻일 수 있습니다.

### git fetch가 fast-forward가 아닌 업데이트를 하도록 강제하기

브랜치의 새 헤드가 이전 헤드의 후손이 아니어서 git fetch가 실패한다면, 다음을 사용하여 업데이트를 강제할 수 있습니다.

```text
$ git fetch git://example.com/proj.git +master:refs/remotes/example/master
```

`+` 기호가 추가된 점에 유의하세요. 또는 다음과 같이 `-f` 플래그를 사용하여 페치한 모든 브랜치의 업데이트를 강제할 수 있습니다.

```text
$ git fetch -f origin
```

앞 절에서 보았듯이, example/master의 이전 버전이 가리키던 커밋을 잃어버릴 수 있다는 점에 유의하세요.

### 원격 추적 브랜치 구성하기

위에서 `origin`이 처음에 클론한 원본 저장소를 참조하는 축약형일 뿐임을 살펴보았습니다. 이 정보는 Git 구성 변수에 저장되며, [git-config(1)](git-config.md)를 사용하여 볼 수 있습니다.

```text
$ git config list
core.repositoryformatversion=0
core.filemode=true
core.logallrefupdates=true
remote.origin.url=git://git.kernel.org/pub/scm/git/git.git
remote.origin.fetch=+refs/heads/*:refs/remotes/origin/*
branch.master.remote=origin
branch.master.merge=refs/heads/master
```

자주 사용하는 다른 저장소가 있다면 비슷한 구성 옵션을 만들어 입력을 줄일 수 있습니다. 예를 들면 다음과 같습니다.

```text
$ git remote add example git://example.com/proj.git
```

위 명령은 `.git/config`에 다음을 추가합니다.

```text
[remote "example"]
        url = git://example.com/proj.git
        fetch = +refs/heads/*:refs/remotes/example/*
```

위 구성은 [git-remote(1)](git-remote.md)를 사용하는 대신 `.git/config` 파일을 직접 편집하여 수행할 수도 있습니다.

원격 저장소를 구성하고 나면 다음 세 명령은 같은 일을 합니다.

```text
$ git fetch git://example.com/proj.git +refs/heads/*:refs/remotes/example/*
$ git fetch example +refs/heads/*:refs/remotes/example/*
$ git fetch example
```

위에서 언급한 구성 옵션에 대한 자세한 내용은 [git-config(1)](git-config.md)를, refspec 구문에 대한 자세한 내용은 [git-fetch(1)](git-fetch.md)를 참고하세요.

## Git 개념

Git은 단순하지만 강력한 몇 가지 아이디어를 바탕으로 만들어졌습니다. 이를 이해하지 않고도 일을 해낼 수는 있지만, 이해하고 나면 Git이 훨씬 더 직관적으로 느껴질 것입니다.

가장 중요한 [객체 데이터베이스](#def_object_database)와 [인덱스](#def_index)부터 시작하겠습니다.

### 객체 데이터베이스

모든 커밋이 40자리 "객체 이름"으로 저장된다는 것은 [이력 이해하기: 커밋](#understanding-commits)에서 이미 살펴보았습니다. 실제로 프로젝트의 이력을 나타내는 데 필요한 모든 정보는 이러한 이름을 가진 객체에 저장됩니다. 각 경우에 이름은 객체 내용의 SHA-1 해시를 구하여 계산됩니다. SHA-1 해시는 암호화 해시 함수입니다. 이것이 우리에게 뜻하는 바는 이름이 같은 서로 다른 두 객체를 찾는 것이 불가능하다는 것입니다. 여기에는 다음을 비롯한 여러 장점이 있습니다.

- Git은 이름을 비교하기만 하면 두 객체가 동일한지 여부를 빠르게 판단할 수 있습니다.
- 객체 이름은 모든 저장소에서 같은 방식으로 계산되므로, 두 저장소에 저장된 같은 내용은 항상 같은 이름으로 저장됩니다.
- Git은 객체를 읽을 때 객체의 이름이 여전히 내용의 SHA-1 해시인지 확인하여 오류를 감지할 수 있습니다.

(객체 형식과 SHA-1 계산에 대한 자세한 내용은 [객체 저장 형식](#object-details)을 참고하세요.)

객체에는 "blob", "tree", "commit", "tag"의 네 가지 유형이 있습니다.

- ["blob" 객체](#def_blob_object)는 파일 데이터를 저장하는 데 사용됩니다.
- ["tree" 객체](#def_tree_object)는 하나 이상의 "blob" 객체를 디렉터리 구조로 묶습니다. 또한 트리 객체는 다른 트리 객체를 참조할 수 있으므로 디렉터리 계층 구조를 만들 수 있습니다.
- ["commit" 객체](#def_commit_object)는 이러한 디렉터리 계층 구조를 리비전의 [방향성 비순환 그래프](#def_DAG)로 묶습니다. 각 커밋에는 커밋 시점의 디렉터리 계층 구조를 나타내는 트리 정확히 하나의 객체 이름이 들어 있습니다. 또한 커밋은 그 디렉터리 계층 구조에 이르게 된 이력을 설명하는 "부모" 커밋 객체를 참조합니다.
- ["tag" 객체](#def_tag_object)는 다른 객체를 상징적으로 식별하며 다른 객체에 서명하는 데 사용할 수 있습니다. 다른 객체의 객체 이름과 유형, (당연히!) 상징적인 이름, 그리고 선택적으로 서명이 들어 있습니다.

객체 유형을 좀 더 자세히 살펴보겠습니다.

#### 커밋 객체

"commit" 객체는 트리의 물리적 상태를, 어떻게 그리고 왜 그 상태에 이르렀는지에 대한 설명과 연결합니다. [git-show(1)](git-show.md)나 [git-log(1)](git-log.md)에 `--pretty=raw` 옵션을 사용하여 원하는 커밋을 살펴보세요.

```text
$ git show -s --pretty=raw 2be7fcb476
commit 2be7fcb4764f2dbcee52635b91fedb1b3dcf7ab4
tree fb3a8bdd0ceddd019615af4d57a53f43d8cee2bf
parent 257a84d9d02e90447b149af58b271c19405edb6a
author Dave Watson <dwatson@mimvista.com> 1187576872 -0400
committer Junio C Hamano <gitster@pobox.com> 1187591163 -0700

    Fix misspelling of 'suppress' in docs

    Signed-off-by: Junio C Hamano <gitster@pobox.com>
```

보다시피 커밋은 다음으로 정의됩니다.

- 트리: 특정 시점의 디렉터리 내용을 나타내는 (아래에 정의된) 트리 객체의 SHA-1 이름입니다.
- 부모: 프로젝트 이력에서 바로 이전 단계를 나타내는 몇 개의 커밋의 SHA-1 이름입니다. 위 예제에는 부모가 하나 있으며, 병합 커밋에는 둘 이상 있을 수 있습니다. 부모가 없는 커밋은 "루트" 커밋이라고 하며 프로젝트의 초기 리비전을 나타냅니다. 모든 프로젝트에는 루트가 적어도 하나 있어야 합니다. 프로젝트에 루트가 여러 개 있을 수도 있지만 흔하지는 않습니다(반드시 좋은 생각인 것도 아닙니다).
- 작성자: 이 변경을 책임지는 사람의 이름과 그 날짜입니다.
- 커미터: 실제로 커밋을 만든 사람의 이름과 커밋이 만들어진 날짜입니다. 예를 들어 작성자가 패치를 작성하여 이메일로 보내고 다른 사람이 그것을 사용하여 커밋을 만들었다면 작성자와 다를 수 있습니다.
- 이 커밋을 설명하는 글입니다.

커밋 자체에는 실제로 무엇이 변경되었는지에 대한 정보가 들어 있지 않다는 점에 유의하세요. 모든 변경은 이 커밋이 참조하는 트리의 내용을 부모와 연결된 트리와 비교하여 계산됩니다. 특히 Git은 파일 이름 변경을 명시적으로 기록하려고 하지 않습니다. 다만 경로가 바뀌면서 같은 파일 데이터가 존재하여 이름 변경으로 보이는 경우를 식별할 수는 있습니다. (예를 들어 [git-diff(1)](git-diff.md)의 `-M` 옵션을 참고하세요.)

커밋은 보통 [git-commit(1)](git-commit.md)으로 만듭니다. 이때 부모는 보통 현재 HEAD이고, 트리는 현재 인덱스에 저장된 내용에서 가져옵니다.

#### 트리 객체

다재다능한 [git-show(1)](git-show.md) 명령으로도 트리 객체를 살펴볼 수 있지만, [git-ls-tree(1)](git-ls-tree.md)가 더 자세한 내용을 보여 줍니다.

```text
$ git ls-tree fb3a8bdd0ce
100644 blob 63c918c667fa005ff12ad89437f2fdc80926e21c    .gitignore
100644 blob 5529b198e8d14decbe4ad99db3f7fb632de0439d    .mailmap
100644 blob 6ff87c4664981e4397625791c8ea3bbb5f2279a3    COPYING
040000 tree 2fb783e477100ce076f6bf57e4a6f026013dc745    Documentation
100755 blob 3c0032cec592a765692234f1cba47dfdcc3a9200    GIT-VERSION-GEN
100644 blob 289b046a443c0647624607d471289b2c7dcd470b    INSTALL
100644 blob 4eb463797adc693dc168b926b6932ff53f17d0b1    Makefile
100644 blob 548142c327a6790ff8821d67c2ee1eff7a656b52    README
...
```

보다시피 트리 객체에는 항목의 목록이 들어 있으며, 각 항목에는 모드, 객체 유형, SHA-1 이름, 이름이 있고 이름순으로 정렬됩니다. 이는 단일 디렉터리 트리의 내용을 나타냅니다.

객체 유형은 파일의 내용을 나타내는 블롭이거나, 하위 디렉터리의 내용을 나타내는 또 다른 트리일 수 있습니다. 트리와 블롭은 다른 모든 객체와 마찬가지로 내용의 SHA-1 해시로 이름이 정해지므로, 두 트리는 (모든 하위 디렉터리의 내용까지 재귀적으로 포함하여) 내용이 동일한 경우에만 SHA-1 이름이 같습니다. 이 덕분에 Git은 객체 이름이 동일한 항목을 모두 무시할 수 있으므로, 관련된 두 트리 객체 사이의 차이를 빠르게 파악할 수 있습니다.

(참고: 서브모듈이 있는 경우 트리에 커밋이 항목으로 들어 있을 수도 있습니다. 문서는 [서브모듈](#submodules)을 참고하세요.)

파일의 모드가 모두 644 또는 755라는 점에 유의하세요. Git은 실제로 실행 가능 비트에만 주의를 기울입니다.

#### 블롭 객체

[git-show(1)](git-show.md)를 사용하여 블롭의 내용을 살펴볼 수 있습니다. 예를 들어 위 트리의 `COPYING` 항목에 있는 블롭을 살펴보겠습니다.

```text
$ git show 6ff87c4664

 Note that the only valid version of the GPL as far as this project
 is concerned is _this_ particular version of the license (ie v2, not
 v2.2 or v3.x or whatever), unless explicitly otherwise stated.
...
```

"blob" 객체는 이진 데이터 덩어리일 뿐입니다. 다른 어떤 것도 참조하지 않으며 어떤 종류의 속성도 없습니다.

블롭은 전적으로 데이터로 정의되므로, 디렉터리 트리(또는 저장소의 여러 다른 버전)에 있는 두 파일의 내용이 같으면 같은 블롭 객체를 공유합니다. 객체는 디렉터리 트리에서의 위치와 완전히 무관하며, 파일 이름을 바꾸어도 그 파일과 연결된 객체는 바뀌지 않습니다.

모든 트리 객체나 블롭 객체는 [git-show(1)](git-show.md)에 &lt;revision&gt;:&lt;path&gt; 구문을 사용하여 살펴볼 수 있습니다. 이는 현재 체크아웃되지 않은 트리의 내용을 둘러볼 때 유용할 수 있습니다.

#### 신뢰

블롭의 SHA-1 이름을 한 출처에서 받고 그 내용을 다른 (신뢰할 수 없을 수도 있는) 출처에서 받더라도, SHA-1 이름이 일치하는 한 그 내용이 올바르다고 신뢰할 수 있습니다. SHA-1은 같은 해시를 만들어 내는 다른 내용을 찾는 것이 현실적으로 불가능하도록 설계되었기 때문입니다.

마찬가지로, 최상위 트리 객체의 SHA-1 이름만 신뢰하면 그 객체가 참조하는 전체 디렉터리의 내용을 신뢰할 수 있습니다. 또한 신뢰할 수 있는 출처에서 커밋의 SHA-1 이름을 받으면, 그 커밋의 부모를 통해 도달 가능한 커밋의 전체 이력과 그 커밋들이 참조하는 트리의 모든 내용을 쉽게 검증할 수 있습니다.

따라서 시스템에 실질적인 신뢰를 도입하려면 최상위 커밋의 이름이 포함된 특별한 메모 *하나*에만 디지털 서명을 하면 됩니다. 디지털 서명은 그 커밋을 신뢰한다는 것을 다른 사람에게 보여 주고, 커밋 이력의 불변성은 전체 이력을 신뢰할 수 있음을 다른 사람에게 알려 줍니다.

다시 말해, 최상위 커밋의 이름(SHA-1 해시)을 사람들에게 알리는 이메일 하나를 보내고 GPG/PGP 같은 것을 사용하여 그 이메일에 디지털 서명을 하는 것만으로 전체 아카이브를 쉽게 검증할 수 있습니다.

이를 돕기 위해 Git은 태그 객체도 제공합니다…

#### 태그 객체

태그 객체에는 객체, 객체 유형, 태그 이름, 태그를 만든 사람("태거")의 이름, 그리고 서명이 들어 있을 수 있는 메시지가 있습니다. 이는 [git-cat-file(1)](git-cat-file.md)을 사용하여 볼 수 있습니다.

```text
$ git cat-file tag v1.5.0
object 437b1b20df4b356c9342dac8d38849f24ef44f27
type commit
tag v1.5.0
tagger Junio C Hamano <junkio@cox.net> 1171411200 +0000

GIT 1.5.0
-----BEGIN PGP SIGNATURE-----
Version: GnuPG v1.4.6 (GNU/Linux)

iD8DBQBF0lGqwMbZpPMRm5oRAuRiAJ9ohBLd7s2kqjkKlq1qqC57SbnmzQCdG4ui
nLE/L9aUXdWeTFPron96DLA=
=2E+0
-----END PGP SIGNATURE-----
```

태그 객체를 만들고 검증하는 방법은 [git-tag(1)](git-tag.md) 명령을 참고하세요. ([git-tag(1)](git-tag.md)로 "경량 태그"를 만들 수도 있습니다. 경량 태그는 태그 객체가 전혀 아니며, 이름이 `refs/tags/`로 시작하는 단순한 참조일 뿐입니다.)

#### Git이 객체를 효율적으로 저장하는 방법: 팩 파일

새로 만든 객체는 처음에 객체의 SHA-1 해시를 이름으로 하는 파일에 만들어집니다(`.git/objects`에 저장됨).

안타깝게도 이 방식은 프로젝트에 객체가 많아지면 비효율적입니다. 오래된 프로젝트에서 다음을 실행해 보세요.

```text
$ git count-objects
6930 objects, 47620 kilobytes
```

첫 번째 숫자는 개별 파일에 보관된 객체의 수입니다. 두 번째는 이 "느슨한(loose)" 객체들이 차지하는 공간의 양입니다.

이 느슨한 객체들을 객체 묶음을 효율적인 압축 형식으로 저장하는 "팩 파일"로 옮기면 공간을 절약하고 Git을 더 빠르게 만들 수 있습니다. 팩 파일의 형식에 대한 자세한 내용은 [gitformat-pack(5)](gitformat-pack.md)에 있습니다.

느슨한 객체를 팩에 넣으려면 git repack을 실행하기만 하면 됩니다.

```text
$ git repack
Counting objects: 6020, done.
Delta compression using up to 4 threads.
Compressing objects: 100% (6020/6020), done.
Writing objects: 100% (6020/6020), done.
Total 6020 (delta 4070), reused 0 (delta 0)
```

그러면 현재 팩에 들어 있지 않은 모든 객체가 담긴 단일 "팩 파일"이 .git/objects/pack/에 만들어집니다. 그런 다음 다음을 실행하면

```text
$ git prune
```

이제 팩에 들어 있는 "느슨한" 객체를 제거할 수 있습니다. 이렇게 하면 참조되지 않는 객체(예를 들어 `git reset`으로 커밋을 제거할 때 생길 수 있음)도 제거됩니다. `.git/objects` 디렉터리를 보거나 다음을 실행하여 느슨한 객체가 없어졌는지 확인할 수 있습니다

```text
$ git count-objects
0 objects, 0 kilobytes
```

객체 파일은 없어졌지만, 그 객체를 참조하는 모든 명령은 이전과 똑같이 동작합니다.

[git-gc(1)](git-gc.md) 명령이 팩으로 묶기, 정리 등을 대신 수행하므로, 보통 필요한 고수준 명령은 이것뿐입니다.

#### 댕글링 객체

[git-fsck(1)](git-fsck.md) 명령은 때때로 댕글링 객체에 대해 메시지를 표시합니다. 이는 문제가 아닙니다.

댕글링 객체가 생기는 가장 흔한 원인은 브랜치를 리베이스했거나, 브랜치를 리베이스한 다른 사람에게서 풀한 것입니다. [이력 다시 쓰기와 패치 시리즈 유지하기](#cleaning-up-history)를 참고하세요. 이 경우 원래 브랜치의 이전 헤드와 그것이 가리키던 모든 것은 여전히 존재합니다. 브랜치 포인터를 다른 것으로 바꾸었으므로 포인터 자체만 없는 것입니다.

댕글링 객체가 생기는 다른 상황도 있습니다. 예를 들어 파일에 `git add`를 했지만, 실제로 커밋하여 더 큰 그림의 일부로 만들기 전에 그 파일에서 다른 것을 변경하고 그 **업데이트된** 것을 커밋했다면 "댕글링 블롭"이 생길 수 있습니다. 원래 추가했던 이전 상태는 결국 어떤 커밋이나 트리도 가리키지 않게 되므로 이제 댕글링 블롭 객체가 됩니다.

마찬가지로 "ort" 병합 전략이 실행되면서 교차 병합이 있어 병합 기준이 둘 이상임을 발견하면(꽤 드물지만 실제로 일어납니다), 임시 내부 병합 기준으로 임시 중간 트리를 하나 생성합니다(교차 병합이 많고 병합 기준이 둘보다 많다면 더 생성할 수도 있습니다). 이것들도 실제 객체이지만 최종 결과는 이들을 가리키지 않게 되므로 저장소에서 "댕글링" 상태가 됩니다.

일반적으로 댕글링 객체는 걱정할 대상이 아닙니다. 오히려 매우 유용할 수도 있습니다. 무언가를 망쳤을 때 댕글링 객체를 통해 이전 트리를 복구할 수 있습니다(예를 들어 리베이스를 했는데 사실은 원하지 않았음을 깨달았다면, 어떤 댕글링 객체가 있는지 살펴보고 헤드를 이전의 댕글링 상태로 재설정하기로 할 수 있습니다).

커밋의 경우 다음을 사용하면 됩니다.

```text
$ gitk <dangling-commit-sha-goes-here> --not --all
```

이 명령은 주어진 커밋에서는 도달 가능하지만 브랜치, 태그 또는 다른 참조에서는 도달 가능하지 않은 모든 이력을 요청합니다. 원하는 것이라고 판단되면 언제든지 그에 대한 새 참조를 만들 수 있습니다. 예를 들면 다음과 같습니다.

```text
$ git branch recovered-branch <dangling-commit-sha-goes-here>
```

블롭과 트리의 경우 같은 방법을 쓸 수는 없지만 살펴볼 수는 있습니다. 다음을 실행하면

```text
$ git show <dangling-blob/tree-sha-goes-here>
```

블롭의 내용이 무엇이었는지(또는 트리의 경우, 기본적으로 그 디렉터리의 `ls`가 무엇이었는지) 볼 수 있으며, 어떤 작업이 그 댕글링 객체를 남겼는지 짐작할 수 있습니다.

보통 댕글링 블롭과 트리는 그다지 흥미롭지 않습니다. 거의 항상 중간 단계의 병합 기준이 남긴 결과이거나(충돌하는 병합을 직접 해결한 적이 있다면 블롭에 병합의 충돌 표시가 들어 있는 경우도 많습니다), 단순히 ^C 등으로 `git fetch`를 중단하여 새 객체 중 *일부*가 객체 데이터베이스에 남았지만 댕글링 상태로 쓸모없어진 결과입니다.

어쨌든 댕글링 상태에 관심이 없다는 것이 확실하면 도달할 수 없는 객체를 모두 정리할 수 있습니다.

```text
$ git prune
```

그러면 모두 사라집니다. (`git prune`은 아무 작업도 진행되지 않는 저장소에서만 실행해야 합니다. 파일 시스템 fsck 복구와 비슷해서, 파일 시스템이 마운트된 상태에서는 하고 싶지 않은 일입니다. `git prune`은 저장소에 동시에 접근하는 경우에도 해를 끼치지 않도록 설계되었지만, 혼란스럽거나 겁나는 메시지가 표시될 수 있습니다.)

#### 저장소 손상에서 복구하기

Git은 설계상 맡겨진 데이터를 신중하게 다룹니다. 그러나 Git 자체에 버그가 없더라도 하드웨어나 운영 체제 오류로 데이터가 손상될 수 있습니다.

이러한 문제에 대한 첫 번째 방어책은 백업입니다. clone을 사용하거나, cp, tar 또는 다른 백업 메커니즘을 사용하여 Git 디렉터리를 백업할 수 있습니다.

최후의 수단으로, 손상된 객체를 찾아 직접 대체를 시도할 수 있습니다. 그 과정에서 더 손상시킬 경우에 대비하여 시도하기 전에 저장소를 백업하세요.

문제가 누락되거나 손상된 블롭 하나라고 가정하겠습니다. 이는 해결할 수 있는 경우도 있는 문제입니다. (누락된 트리와 특히 커밋을 복구하는 것은 **훨씬** 더 어렵습니다.)

시작하기 전에 [git-fsck(1)](git-fsck.md)로 손상이 있는지 확인하고 어디에 있는지 알아내세요. 시간이 오래 걸릴 수 있습니다.

출력이 다음과 같다고 가정합니다.

```text
$ git fsck --full --no-dangling
broken link from    tree 2d9263c6d23595e7cb2a21e5ebbb53655278dff8
              to    blob 4b9458b3786228369c63936db65827de3cc06200
missing blob 4b9458b3786228369c63936db65827de3cc06200
```

이제 블롭 4b9458b3이 누락되었고 트리 2d9263c6이 그것을 가리킨다는 것을 알 수 있습니다. 누락된 그 블롭 객체의 사본을 하나만, 예를 들어 다른 저장소에서라도 찾을 수 있다면 `.git/objects/4b/9458b3..`.으로 옮기는 것으로 끝입니다. 찾을 수 없다고 가정합니다. 그래도 그것을 가리키던 트리를 [git-ls-tree(1)](git-ls-tree.md)로 살펴볼 수 있으며, 출력은 다음과 비슷할 수 있습니다.

```text
$ git ls-tree 2d9263c6d23595e7cb2a21e5ebbb53655278dff8
100644 blob 8d14531846b95bfa3564b58ccfb7913a034323b8    .gitignore
100644 blob ebf9bf84da0aab5ed944264a5db2a65fe3a3e883    .mailmap
100644 blob ca442d313d86dc67e0a2e5d584b465bd382cbf5c    COPYING
...
100644 blob 4b9458b3786228369c63936db65827de3cc06200    myfile
...
```

이제 누락된 블롭이 `myfile`이라는 파일의 데이터였음을 알 수 있습니다. 아마 디렉터리도 식별할 수 있을 것입니다. `somedirectory`에 있다고 하겠습니다. 운이 좋다면 누락된 사본이 작업 트리의 `somedirectory/myfile`에 체크아웃된 사본과 같을 수도 있습니다. [git-hash-object(1)](git-hash-object.md)로 맞는지 테스트할 수 있습니다.

```text
$ git hash-object -w somedirectory/myfile
```

이 명령은 somedirectory/myfile의 내용으로 블롭 객체를 만들어 저장하고 그 객체의 SHA-1을 출력합니다. 매우 운이 좋다면 4b9458b3786228369c63936db65827de3cc06200일 수 있으며, 그렇다면 올바르게 추측한 것이고 손상이 해결된 것입니다!

그렇지 않으면 정보가 더 필요합니다. 파일의 어느 버전을 잃어버렸는지 어떻게 알 수 있을까요?

가장 쉬운 방법은 다음과 같습니다.

```text
$ git log --raw --all --full-history -- somedirectory/myfile
```

원시 출력을 요청했으므로 이제 다음과 비슷한 결과를 얻게 됩니다

```text
commit abc
Author:
Date:
...
:100644 100644 4b9458b newsha M somedirectory/myfile

commit xyz
Author:
Date:

...
:100644 100644 oldsha 4b9458b M somedirectory/myfile
```

이는 파일의 바로 다음 버전이 "newsha"였고 바로 이전 버전이 "oldsha"였음을 알려 줍니다. oldsha에서 4b9458b로의 변경과 4b9458b에서 newsha로의 변경에 딸린 커밋 메시지도 알 수 있습니다.

충분히 작은 변경을 커밋해 왔다면, 이제 중간 상태인 4b9458b의 내용을 재구성할 가능성이 꽤 있을 것입니다.

재구성할 수 있다면 다음을 사용하여 누락된 객체를 다시 만들 수 있습니다

```text
$ git hash-object -w <recreated-file>
```

이제 저장소가 다시 정상입니다!

(참고로, `fsck`를 무시하고 다음을 실행하는 것부터 시작하여

```text
$ git log --raw --all
```

그 전체 결과에서 누락된 객체의 sha(4b9458b)를 찾을 수도 있었습니다. 어떻게 할지는 자유입니다. Git에는 많은 정보가 **있으며**, 특정 블롭 버전 하나가 누락되었을 뿐입니다.

### 인덱스

인덱스는 (보통 `.git/index`에 보관되는) 바이너리 파일로, 정렬된 경로 이름 목록이 들어 있으며 각 경로 이름에는 권한과 블롭 객체의 SHA-1이 있습니다. [git-ls-files(1)](git-ls-files.md)로 인덱스의 내용을 볼 수 있습니다.

```text
$ git ls-files --stage
100644 63c918c667fa005ff12ad89437f2fdc80926e21c 0       .gitignore
100644 5529b198e8d14decbe4ad99db3f7fb632de0439d 0       .mailmap
100644 6ff87c4664981e4397625791c8ea3bbb5f2279a3 0       COPYING
100644 a37b2152bd26be2c2289e1f57a292534a51a93c7 0       Documentation/.gitignore
100644 fbefe9a45b00a54b58d94d06eca48b03d40a50e0 0       Documentation/Makefile
...
100644 2511aef8d89ab52be5ec6a5e46236b4b6bcd07ea 0       xdiff/xtypes.h
100644 2ade97b2574a9f77e7ae4002a4e07a6a38e46d07 0       xdiff/xutils.c
100644 d5de8292e05e7c36c4b68857c1cf9855e3d2f70a 0       xdiff/xutils.h
```

오래된 문서에서는 인덱스를 "현재 디렉터리 캐시" 또는 그냥 "캐시"라고 부르기도 합니다. 인덱스에는 세 가지 중요한 속성이 있습니다.

1. 인덱스에는 (고유하게 결정되는) 단일 트리 객체를 생성하는 데 필요한 모든 정보가 들어 있습니다.

    예를 들어 [git-commit(1)](git-commit.md)을 실행하면 인덱스에서 이 트리 객체를 생성하여 객체 데이터베이스에 저장하고, 새 커밋과 연결된 트리 객체로 사용합니다.

2. 인덱스를 사용하면 인덱스가 정의하는 트리 객체와 작업 트리를 빠르게 비교할 수 있습니다.

    이를 위해 각 항목에 대해 (마지막 수정 시간 같은) 추가 데이터를 저장합니다. 이 데이터는 위에 표시되지 않고 만들어진 트리 객체에도 저장되지 않지만, 작업 디렉터리의 어떤 파일이 인덱스에 저장된 것과 다른지 빠르게 판단하는 데 사용할 수 있습니다. 따라서 Git이 변경 사항을 찾기 위해 그러한 파일의 모든 데이터를 읽지 않아도 됩니다.

3. 서로 다른 트리 객체 사이의 병합 충돌에 대한 정보를 효율적으로 나타낼 수 있습니다. 각 경로 이름을 관련 트리에 대한 충분한 정보와 연결하여 트리들 사이의 3-way 병합을 만들 수 있게 합니다.

    [병합 중 충돌 해결에 도움 받기](#conflict-resolution)에서 병합하는 동안 인덱스가 단일 파일의 여러 버전("스테이지"라고 함)을 저장할 수 있음을 살펴보았습니다. 위 [git-ls-files(1)](git-ls-files.md) 출력의 세 번째 열이 스테이지 번호이며, 병합 충돌이 있는 파일에서는 0이 아닌 값을 가집니다.

따라서 인덱스는 작업 중인 트리로 채워지는 일종의 임시 스테이징 영역입니다.

인덱스를 완전히 날려 버리더라도, 인덱스가 나타내던 트리의 이름이 있는 한 일반적으로 정보를 잃어버린 것은 아닙니다.

## 서브모듈

큰 프로젝트는 더 작고 독립적인 모듈로 구성되는 경우가 많습니다. 예를 들어 임베디드 Linux 배포판의 소스 트리에는 배포판에 들어 있는 모든 소프트웨어가 일부 로컬 수정과 함께 포함됩니다. 동영상 플레이어는 동작이 확인된 특정 버전의 압축 해제 라이브러리로 빌드해야 할 수 있습니다. 독립적인 여러 프로그램이 모두 같은 빌드 스크립트를 공유할 수도 있습니다.

중앙 집중식 리비전 관리 시스템에서는 보통 모든 모듈을 하나의 저장소에 포함하여 이를 달성합니다. 개발자는 모든 모듈 또는 작업에 필요한 모듈만 체크아웃할 수 있습니다. 파일을 옮기거나 API와 번역을 업데이트하면서 한 번의 커밋으로 여러 모듈의 파일을 수정할 수도 있습니다.

Git은 부분 체크아웃을 허용하지 않으므로, Git에서 이 방식을 그대로 따르면 개발자는 건드릴 생각이 없는 모듈의 로컬 사본도 보관해야 합니다. 거대한 체크아웃에서는 Git이 모든 디렉터리에서 변경 사항을 스캔해야 하므로 커밋이 예상보다 느려집니다. 모듈의 로컬 이력이 많으면 클론에 엄청난 시간이 걸립니다.

장점으로는, 분산 리비전 관리 시스템이 외부 소스와 훨씬 더 잘 통합된다는 점이 있습니다. 중앙 집중식 모델에서는 외부 프로젝트의 임의의 단일 스냅샷을 자체 리비전 관리에서 내보낸 다음 벤더 브랜치로 로컬 리비전 관리에 가져옵니다. 모든 이력은 숨겨집니다. 분산 리비전 관리를 사용하면 외부 이력 전체를 클론하고, 훨씬 더 쉽게 개발을 따라가며 로컬 변경 사항을 다시 병합할 수 있습니다.

Git의 서브모듈 지원을 사용하면 저장소가 외부 프로젝트의 체크아웃을 하위 디렉터리로 포함할 수 있습니다. 서브모듈은 고유한 정체성을 유지합니다. 서브모듈 지원은 서브모듈 저장소의 위치와 커밋 ID만 저장하므로, 포함하는 프로젝트("슈퍼프로젝트")를 클론하는 다른 개발자가 모든 서브모듈을 같은 리비전으로 쉽게 클론할 수 있습니다. 슈퍼프로젝트의 부분 체크아웃도 가능합니다. 서브모듈을 전혀 클론하지 않거나, 일부만 또는 전부 클론하도록 Git에 지시할 수 있습니다.

[git-submodule(1)](git-submodule.md) 명령은 Git 1.5.3부터 사용할 수 있습니다. Git 1.5.2 사용자는 저장소에서 서브모듈 커밋을 찾아 직접 체크아웃할 수 있습니다. 그보다 이전 버전은 서브모듈을 전혀 인식하지 못합니다.

서브모듈 지원이 어떻게 동작하는지 보기 위해, 나중에 서브모듈로 사용할 수 있는 예제 저장소 네 개를 만듭니다.

```text
$ mkdir ~/git
$ cd ~/git
$ for i in a b c d
do
        mkdir $i
        cd $i
        git init
        echo "module $i" > $i.txt
        git add $i.txt
        git commit -m "Initial commit, submodule $i"
        cd ..
done
```

이제 슈퍼프로젝트를 만들고 모든 서브모듈을 추가합니다.

```text
$ mkdir super
$ cd super
$ git init
$ for i in a b c d
do
        git submodule add ~/git/$i $i
done
```

!!! note "Note"

    슈퍼프로젝트를 게시할 계획이라면 여기에 로컬 URL을 사용하지 마세요!

`git submodule`이 만든 파일을 확인합니다.

```text
$ ls -a
.  ..  .git  .gitmodules  a  b  c  d
```

`git submodule add <repo> <path>` 명령은 몇 가지 일을 합니다.

- `<repo>`에서 현재 디렉터리 아래의 주어진 `<path>`로 서브모듈을 클론하고 기본적으로 master 브랜치를 체크아웃합니다.
- 서브모듈의 클론 경로를 [gitmodules(5)](gitmodules.md) 파일에 추가하고, 커밋할 준비가 되도록 이 파일을 인덱스에 추가합니다.
- 서브모듈의 현재 커밋 ID를 커밋할 준비가 되도록 인덱스에 추가합니다.

슈퍼프로젝트를 커밋합니다.

```text
$ git commit -m "Add submodules a, b, c and d."
```

이제 슈퍼프로젝트를 클론합니다.

```text
$ cd ..
$ git clone super cloned
$ cd cloned
```

서브모듈 디렉터리가 있지만 비어 있습니다.

```text
$ ls -a a
.  ..
$ git submodule status
-d266b9873ad50488163457f025db7cdd9683d88b a
-e81d457da15309b4fef4249aba9b50187999670d b
-c1536a972b9affea0f16e0680ba87332dc059146 c
-d96249ff5d57de5de093e6baff9e0aafa5276a74 d
```

!!! note "Note"

    위에 표시된 커밋 객체 이름은 여러분의 환경에서는 다르겠지만, 여러분 저장소의 HEAD 커밋 객체 이름과는 일치해야 합니다. `git ls-remote ../a`를 실행해 확인할 수 있습니다.

서브모듈을 내려받는 과정은 두 단계입니다. 먼저 `git submodule init`을 실행하여 서브모듈 저장소 URL을 `.git/config`에 추가합니다.

```text
$ git submodule init
```

이제 `git submodule update`를 사용하여 저장소를 클론하고 슈퍼프로젝트에 지정된 커밋을 체크아웃합니다.

```text
$ git submodule update
$ cd a
$ ls -a
.  ..  .git  a.txt
```

`git submodule update`와 `git submodule add`의 주요 차이점 하나는 `git submodule update`가 브랜치의 끝이 아니라 특정 커밋을 체크아웃한다는 것입니다. 이는 태그를 체크아웃하는 것과 같습니다. 헤드가 분리되므로 브랜치에서 작업하는 것이 아닙니다.

```text
$ git branch
* (detached from d266b98)
  master
```

서브모듈 안에서 변경하고 싶은데 헤드가 분리되어 있다면, 브랜치를 만들거나 체크아웃하고, 변경하고, 서브모듈 안에서 변경 사항을 게시한 다음, 슈퍼프로젝트가 새 커밋을 참조하도록 업데이트해야 합니다.

```text
$ git switch master
```

또는

```text
$ git switch -c fix-up
```

다음 URL과

```text
$ echo "adding a line again" >> a.txt
$ git commit -a -m "Updated the submodule from within the superproject."
$ git push
$ cd ..
$ git diff
diff --git a/a b/a
index d266b98..261dfac 160000
--- a/a
+++ b/a
@@ -1 +1 @@
-Subproject commit d266b9873ad50488163457f025db7cdd9683d88b
+Subproject commit 261dfac35cb99d380eb966e102c1197139f7fa24
$ git add a
$ git commit -m "Updated submodule a."
$ git push
```

서브모듈도 업데이트하려면 `git pull` 후에 `git submodule update`를 실행해야 합니다.

### 서브모듈 사용 시 주의할 점

서브모듈의 변경을 참조하는 슈퍼프로젝트의 변경을 게시하기 전에 항상 서브모듈의 변경을 먼저 게시하세요. 서브모듈 변경을 게시하는 것을 잊으면 다른 사람이 저장소를 클론할 수 없습니다.

```text
$ cd ~/git/super/a
$ echo i added another line to this file >> a.txt
$ git commit -a -m "doing it wrong this time"
$ cd ..
$ git add a
$ git commit -m "Updated submodule a again."
$ git push
$ cd ~/git/cloned
$ git pull
$ git submodule update
error: pathspec '261dfac35cb99d380eb966e102c1197139f7fa24' did not match any file(s) known to git.
Did you forget to 'git add'?
Unable to checkout '261dfac35cb99d380eb966e102c1197139f7fa24' in submodule path 'a'
```

오래된 Git 버전에서는 서브모듈에 있는 새 파일이나 수정된 파일을 커밋하는 것을 쉽게 잊을 수 있었고, 이는 서브모듈 변경을 푸시하지 않은 것과 비슷한 문제를 조용히 일으켰습니다. Git 1.7.0부터는 그러한 상태를 실수로 커밋하지 않도록, 서브모듈에 새 파일이나 수정된 파일이 있으면 슈퍼프로젝트의 `git status`와 `git diff`가 모두 서브모듈을 수정된 것으로 표시합니다. `git diff`는 패치 출력을 생성하거나 `--submodule` 옵션과 함께 사용할 때 작업 트리 쪽에 `-dirty`도 추가합니다.

```text
$ git diff
diff --git a/sub b/sub
--- a/sub
+++ b/sub
@@ -1 +1 @@
-Subproject commit 3f356705649b5d566d97ff843cf193359229a453
+Subproject commit 3f356705649b5d566d97ff843cf193359229a453-dirty
$ git diff --submodule
Submodule sub 3f35670..3f35670-dirty:
```

또한 어떤 슈퍼프로젝트에든 기록된 적이 있는 커밋보다 이전으로 서브모듈의 브랜치를 되감아서는 안 됩니다.

먼저 브랜치를 체크아웃하지 않고 서브모듈 안에서 변경하고 커밋했다면 `git submodule update`를 실행하는 것은 안전하지 않습니다. 변경 사항이 조용히 덮어써집니다.

```text
$ cat a.txt
module a
$ echo line added from private2 >> a.txt
$ git commit -a -m "line added inside private2"
$ cd ..
$ git submodule update
Submodule path 'a': checked out 'd266b9873ad50488163457f025db7cdd9683d88b'
$ cd a
$ cat a.txt
module a
```

!!! note "Note"

    변경 사항은 서브모듈의 reflog에서 여전히 볼 수 있습니다.

서브모듈 작업 트리에 커밋하지 않은 변경 사항이 있으면 `git submodule update`는 이를 덮어쓰지 않습니다. 대신 변경 사항이 있는 브랜치에서 전환할 수 없다는 일반적인 경고가 표시됩니다.

## 저수준 Git 작업

많은 고수준 명령은 원래 더 작은 핵심 저수준 Git 명령을 사용하는 셸 스크립트로 구현되었습니다. 이 저수준 명령들은 Git으로 특이한 작업을 할 때, 또는 단순히 Git의 내부 동작을 이해하는 방법으로 여전히 유용할 수 있습니다.

### 객체 접근과 조작

[git-cat-file(1)](git-cat-file.md) 명령은 모든 객체의 내용을 보여 줄 수 있지만, 보통은 고수준 명령인 [git-show(1)](git-show.md)가 더 유용합니다.

[git-commit-tree(1)](git-commit-tree.md) 명령을 사용하면 임의의 부모와 트리로 커밋을 구성할 수 있습니다.

트리는 [git-write-tree(1)](git-write-tree.md)로 만들 수 있고, 그 데이터는 [git-ls-tree(1)](git-ls-tree.md)로 접근할 수 있습니다. 두 트리는 [git-diff-tree(1)](git-diff-tree.md)로 비교할 수 있습니다.

태그는 [git-mktag(1)](git-mktag.md)로 만들고 서명은 [git-verify-tag(1)](git-verify-tag.md)로 검증할 수 있지만, 보통은 두 작업 모두 [git-tag(1)](git-tag.md)를 사용하는 것이 더 간단합니다.

### 워크플로

[git-commit(1)](git-commit.md)과 [git-restore(1)](git-restore.md) 같은 고수준 작업은 작업 트리, 인덱스, 객체 데이터베이스 사이에서 데이터를 옮기는 방식으로 동작합니다. Git은 이러한 각 단계를 개별적으로 수행하는 저수준 작업을 제공합니다.

일반적으로 모든 Git 작업은 인덱스 파일을 대상으로 동작합니다. 일부 작업은 **순전히** 인덱스 파일만 대상으로 하지만(인덱스의 현재 상태 표시), 대부분의 작업은 인덱스 파일과 데이터베이스 또는 작업 디렉터리 사이에서 데이터를 옮깁니다. 따라서 네 가지 주요 조합이 있습니다.

#### 작업 디렉터리 → 인덱스

[git-update-index(1)](git-update-index.md) 명령은 작업 디렉터리의 정보로 인덱스를 업데이트합니다. 일반적으로 다음과 같이 업데이트할 파일 이름을 지정하기만 하면 인덱스 정보가 업데이트됩니다.

```text
$ git update-index filename
```

그러나 파일 이름 글로빙 등에서 흔히 하는 실수를 피하기 위해, 이 명령은 보통 완전히 새로운 항목을 추가하거나 이전 항목을 제거하지 않습니다. 즉, 보통은 기존 캐시 항목만 업데이트합니다.

특정 파일이 더 이상 존재하지 않는다는 것을 정말로 알고 있다거나 새 파일을 추가해야 한다고 Git에 알리려면 각각 `--remove` 플래그와 `--add` 플래그를 사용해야 합니다.

참고! `--remove` 플래그는 뒤에 오는 파일 이름이 반드시 제거된다는 뜻이 *아닙니다*. 파일이 디렉터리 구조에 여전히 존재하면 인덱스는 제거되는 것이 아니라 파일의 새 상태로 업데이트됩니다. `--remove`가 뜻하는 것은 update-index가 제거된 파일을 유효한 것으로 간주하고, 파일이 정말로 더 이상 존재하지 않으면 그에 맞게 인덱스를 업데이트한다는 것뿐입니다.

특수한 경우로 `git update-index --refresh`를 실행할 수도 있습니다. 이는 현재 stat 정보와 일치하도록 각 인덱스의 "stat" 정보를 새로 고칩니다. 객체 상태 자체는 업데이트하지 *않으며*, 객체가 이전의 기반 저장소 객체와 여전히 일치하는지 빠르게 테스트하는 데 사용되는 필드만 업데이트합니다.

앞서 소개한 [git-add(1)](git-add.md)는 [git-update-index(1)](git-update-index.md)의 래퍼일 뿐입니다.

#### 인덱스 → 객체 데이터베이스

다음 프로그램을 사용하여 현재 인덱스 파일을 "tree" 객체에 기록합니다

```text
$ git write-tree
```

이 프로그램에는 옵션이 없습니다. 현재 인덱스를 그 상태를 나타내는 트리 객체 집합으로 기록하고, 결과로 만들어진 최상위 트리의 이름을 반환할 뿐입니다. 반대 방향으로 진행하면 언제든지 그 트리를 사용하여 인덱스를 다시 생성할 수 있습니다.

#### 객체 데이터베이스 → 인덱스

객체 데이터베이스에서 "tree" 파일을 읽고, 이를 사용하여 현재 인덱스를 채웁니다(그리고 덮어씁니다. 나중에 복원하고 싶을 수 있는 저장되지 않은 상태가 인덱스에 있다면 이렇게 하지 마세요!). 일반적인 작업은 다음과 같습니다

```text
$ git read-tree <SHA-1 of tree>
```

이제 인덱스 파일은 앞서 저장한 트리와 동일합니다. 그러나 이는 *인덱스* 파일만 그런 것이며, 작업 디렉터리의 내용은 수정되지 않았습니다.

#### 인덱스 → 작업 디렉터리

파일을 "체크아웃"하여 인덱스로부터 작업 디렉터리를 업데이트합니다. 보통은 파일을 최신 상태로 유지하고, 작업 디렉터리에 기록하는 대신 작업 디렉터리의 변경 사항을 인덱스 파일에 알려 주기 때문에(즉, `git update-index`) 이는 그다지 흔한 작업이 아닙니다.

그러나 새 버전으로 건너뛰거나, 다른 사람의 버전을 체크아웃하거나, 단순히 이전 트리를 복원하기로 했다면, read-tree로 인덱스 파일을 채운 다음 아래와 같이 결과를 체크아웃해야 합니다

```text
$ git checkout-index filename
```

또는 인덱스 전체를 체크아웃하려면 `-a`를 사용하세요.

참고! `git checkout-index`는 보통 이전 파일을 덮어쓰기를 거부하므로, 트리의 이전 버전이 이미 체크아웃되어 있다면 (`-a` 플래그나 파일 이름 *앞에*) `-f` 플래그를 사용하여 체크아웃을 *강제*해야 합니다.

마지막으로, 순전히 한 표현에서 다른 표현으로 옮기는 것이 아닌 몇 가지 잡다한 사항이 있습니다.

#### 모두 연결하기

`git write-tree`로 만든 트리를 커밋하려면, 그 트리와 그 뒤의 이력, 특히 이력에서 앞선 "부모" 커밋을 참조하는 "commit" 객체를 만듭니다.

보통 "커밋"에는 부모가 하나 있으며, 이는 특정 변경이 이루어지기 전 트리의 이전 상태입니다. 그러나 부모 커밋이 둘 이상일 때도 있습니다. 이러한 커밋은 다른 커밋이 나타내는 둘 이상의 이전 상태를 한데 모으기("병합") 때문에 이 경우 "병합"이라고 부릅니다.

다시 말해 "트리"는 작업 디렉터리의 특정 디렉터리 상태를 나타내고, "커밋"은 특정 시점의 그 상태를 나타내며 어떻게 거기에 이르렀는지 설명합니다.

커밋 시점의 상태를 나타내는 트리와 부모 목록을 제공하여 커밋 객체를 만듭니다.

```text
$ git commit-tree <tree> -p <parent> [(-p <parent2>)...]
```

그런 다음 (파이프나 파일에서 리디렉션하거나 tty에서 직접 입력하여) 표준 입력으로 커밋의 이유를 제공합니다.

`git commit-tree`는 그 커밋을 나타내는 객체의 이름을 반환하며, 나중에 사용할 수 있도록 저장해 두어야 합니다. 보통은 새로운 `HEAD` 상태를 커밋하게 되며, Git은 그 상태에 대한 메모를 어디에 저장하든 신경 쓰지 않지만, 실제로는 마지막으로 커밋한 상태를 항상 볼 수 있도록 `.git/HEAD`가 가리키는 파일에 결과를 기록하는 편입니다.

다음은 여러 부분이 어떻게 맞물리는지 보여 주는 그림입니다.

```text
                     commit-tree
                      commit obj
                       +----+
                       |    |
                       |    |
                       V    V
                    +-----------+
                    | Object DB |
                    |  Backing  |
                    |   Store   |
                    +-----------+
                       ^
           write-tree  |     |
             tree obj  |     |
                       |     |  read-tree
                       |     |  tree obj
                             V
                    +-----------+
                    |   Index   |
                    |  "cache"  |
                    +-----------+
         update-index  ^
             blob obj  |     |
                       |     |
    checkout-index -u  |     |  checkout-index
             stat      |     |  blob obj
                             V
                    +-----------+
                    |  Working  |
                    | Directory |
                    +-----------+
```

### 데이터 살펴보기

여러 도우미 도구를 사용하여 객체 데이터베이스와 인덱스에 표현된 데이터를 살펴볼 수 있습니다. 모든 객체에 대해 [git-cat-file(1)](git-cat-file.md)을 사용하여 객체의 세부 정보를 살펴볼 수 있습니다.

```text
$ git cat-file -t <objectname>
```

위 명령은 객체의 유형을 보여 주며, 유형을 알고 나면(보통 객체를 찾은 위치로 유형을 알 수 있습니다) 다음을 사용하여

```text
$ git cat-file blob|tree|commit|tag <objectname>
```

내용을 볼 수 있습니다. 참고! 트리에는 바이너리 내용이 들어 있으므로, 그 내용을 보여 주기 위한 `git ls-tree`라는 특별한 도우미가 있습니다. 이 도우미는 바이너리 내용을 더 읽기 쉬운 형태로 바꾸어 줍니다.

"commit" 객체는 작고 그 자체로 이해하기 쉬운 편이므로 살펴보면 특히 배울 점이 많습니다. 특히 최상위 커밋 이름을 `.git/HEAD`에 두는 관례를 따른다면 다음을 실행하여

```text
$ git cat-file commit HEAD
```

최상위 커밋이 무엇이었는지 볼 수 있습니다.

### 여러 트리 병합하기

Git은 3-way 병합을 수행하는 데 도움을 줄 수 있으며, 병합 절차를 여러 번 반복하면 이를 다자간 병합에도 사용할 수 있습니다. 보통은 3-way 병합을 한 번만 하고(두 이력 라인을 조정) 결과를 커밋하지만, 원한다면 여러 브랜치를 한꺼번에 병합할 수 있습니다.

3-way 병합을 수행하려면 병합하려는 두 커밋에서 시작하여, 가장 가까운 공통 부모(세 번째 커밋)를 찾고, 이 세 커밋에 해당하는 트리를 비교합니다.

병합의 "기준"을 얻으려면 두 커밋의 공통 부모를 찾습니다.

```text
$ git merge-base <commit1> <commit2>
```

이 명령은 두 커밋이 모두 기반으로 하는 커밋의 이름을 출력합니다. 이제 그 커밋들의 트리 객체를 찾아야 하며, 다음과 같이 쉽게 할 수 있습니다

```text
$ git cat-file commit <commitname> | head -1
```

트리 객체 정보가 항상 커밋 객체의 첫 줄이기 때문입니다.

병합할 세 트리(하나의 "원본" 트리, 즉 공통 트리와, 두 개의 "결과" 트리, 즉 병합하려는 브랜치)를 알고 나면 인덱스로 "병합" 읽기를 수행합니다. 이전 인덱스 내용을 버려야 하는 경우에는 오류를 표시하므로, 그 내용을 커밋했는지 확인해야 합니다. 사실 보통은 항상 마지막 커밋을 상대로 병합하게 됩니다(따라서 어차피 현재 인덱스에 있는 내용과 일치해야 합니다).

병합하려면 다음을 실행합니다

```text
$ git read-tree -m -u <origtree> <yourtree> <targettree>
```

이 명령은 간단한 병합 작업을 모두 인덱스 파일에서 직접 수행하며, `git write-tree`로 결과를 기록하기만 하면 됩니다.

### 여러 트리 병합하기(계속)

안타깝게도 많은 병합은 간단하지 않습니다. 추가, 이동 또는 제거된 파일이 있거나 두 브랜치가 같은 파일을 수정했다면, "병합 항목"이 들어 있는 인덱스 트리가 남습니다. 이러한 인덱스 트리는 트리 객체로 기록할 수 *없으며*, 결과를 기록하기 전에 다른 도구를 사용하여 그러한 병합 충돌을 해결해야 합니다.

`git ls-files --unmerged` 명령으로 이러한 인덱스 상태를 살펴볼 수 있습니다. 예:

```text
$ git read-tree -m $orig HEAD $target
$ git ls-files --unmerged
100644 263414f423d0e4d70dae8fe53fa34614ff3e2860 1       hello.c
100644 06fa6a24256dc7e560efa5687fa84b51f0263c3a 2       hello.c
100644 cc44c73eb783565da5831b4d820c962954019b69 3       hello.c
```

`git ls-files --unmerged` 출력의 각 줄은 블롭 모드 비트, 블롭 SHA-1, *스테이지 번호*, 파일 이름으로 시작합니다. *스테이지 번호*는 어느 트리에서 왔는지를 Git이 나타내는 방법입니다. 스테이지 1은 `$orig` 트리에, 스테이지 2는 `HEAD` 트리에, 스테이지 3은 `$target` 트리에 해당합니다.

앞에서 간단한 병합은 `git read-tree -m` 안에서 이루어진다고 했습니다. 예를 들어 파일이 `$orig`에서 `HEAD`로, 또는 `$target`으로 가면서 변경되지 않았거나, `$orig`에서 `HEAD`로, 그리고 `$orig`에서 `$target`으로 같은 방식으로 변경되었다면, 최종 결과는 당연히 `HEAD`에 있는 것입니다. 위 예제는 파일 `hello.c`가 `$orig`에서 `HEAD`로, 그리고 `$orig`에서 `$target`으로 서로 다르게 변경되었음을 보여 줍니다. 다음과 같이 `diff3`, `merge` 또는 Git 자체의 merge-file 등 즐겨 쓰는 3-way 병합 프로그램을 이 세 스테이지의 블롭 객체에 직접 실행하여 해결할 수 있습니다.

```text
$ git cat-file blob 263414f >hello.c~1
$ git cat-file blob 06fa6a2 >hello.c~2
$ git cat-file blob cc44c73 >hello.c~3
$ git merge-file hello.c~2 hello.c~1 hello.c~3
```

그러면 `hello.c~2` 파일에 병합 결과가 남으며, 충돌이 있으면 충돌 표시도 함께 남습니다. 병합 결과가 타당한지 확인한 후 다음과 같이 이 파일의 최종 병합 결과가 무엇인지 Git에 알릴 수 있습니다.

```text
$ mv -f hello.c~2 hello.c
$ git update-index hello.c
```

경로가 "병합되지 않은" 상태일 때 그 경로에 대해 `git update-index`를 실행하면 경로가 해결된 것으로 표시하도록 Git에 지시하게 됩니다.

위 내용은 내부에서 개념적으로 무슨 일이 일어나는지 이해할 수 있도록 Git 병합을 가장 낮은 수준에서 설명한 것입니다. 실제로는 아무도, 심지어 Git 자체도 이를 위해 `git cat-file`을 세 번 실행하지 않습니다. 스테이지를 임시 파일로 추출하고 그에 대해 "merge" 스크립트를 호출하는 `git merge-index` 프로그램이 있습니다.

```text
$ git merge-index git-merge-one-file hello.c
```

고수준의 `git merge -s resolve`가 바로 이것으로 구현되어 있습니다.

## Git 해킹하기

이 장에서는 아마 Git 개발자만 이해하면 되는 Git 구현의 내부 세부 사항을 다룹니다.

### 객체 저장 형식 {#object-details}

모든 객체에는 객체의 형식(즉, 어떻게 사용되고 다른 객체를 어떻게 참조할 수 있는지)을 식별하는 정적으로 결정된 "유형"이 있습니다. 현재 "blob", "tree", "commit", "tag"의 네 가지 객체 유형이 있습니다.

객체 유형에 관계없이 모든 객체는 다음 특성을 공유합니다. 모두 zlib으로 압축되며, 유형을 지정할 뿐만 아니라 객체에 있는 데이터의 크기 정보도 제공하는 헤더가 있습니다. 객체의 이름을 짓는 데 사용되는 SHA-1 해시는 원본 데이터에 이 헤더를 더한 것의 해시이므로, `sha1sum` *file*은 *file*의 객체 이름과 일치하지 않는다는 점에 유의할 필요가 있습니다(Git의 가장 초기 버전은 해시 방식이 조금 달랐지만 결론은 같습니다).

다음은 이 해시를 직접 생성하는 방법을 보여 주는 짧은 예제입니다.

간단한 내용이 들어 있는 작은 텍스트 파일을 가정합니다.

```text
$ echo "Hello world" >hello.txt
```

이제 Git이 이 파일에 사용할 해시를 직접 생성할 수 있습니다.

- 해시를 구하려는 객체의 유형은 "blob"이고 크기는 12바이트입니다.
- 파일 내용 앞에 객체 헤더를 붙이고 이를 `sha1sum`에 전달합니다.

```text
$ { printf "blob 12\0"; cat hello.txt; } | sha1sum
802992c4220de19a90767f3000a79a31b98d0df7  -
```

직접 구성한 이 해시는 `git hash-object`를 사용하여 검증할 수 있습니다. 물론 이 명령은 헤더를 추가하는 과정을 숨깁니다.

```text
$ git hash-object hello.txt
802992c4220de19a90767f3000a79a31b98d0df7
```

그 결과, 객체의 일반적인 일관성은 항상 객체의 내용이나 유형과 무관하게 테스트할 수 있습니다. 모든 객체는 (a) 해시가 파일의 내용과 일치하고 (b) 객체가 `<ascii-type-without-space> + <space> + <ascii-decimal-size> +` &lt;byte\\0&gt; `+ <binary-object-data>` 순서를 이루는 바이트 스트림으로 성공적으로 압축 해제되는지 확인하여 유효성을 검사할 수 있습니다.

구조화된 객체는 나아가 구조와 다른 객체와의 연결성도 검증할 수 있습니다. 이는 일반적으로 `git fsck` 프로그램으로 수행합니다. 이 프로그램은 모든 객체의 전체 의존성 그래프를 생성하고, (해시를 통해 표면적인 일관성을 검증하는 것에 더하여) 내부 일관성을 검증합니다.

### Git 소스 코드 조감하기

새로운 개발자가 Git의 소스 코드에서 길을 찾기가 항상 쉬운 것은 아닙니다. 이 절에서는 어디서 시작하면 좋을지 간단히 안내합니다.

다음과 같이 초기 커밋의 내용부터 시작하는 것이 좋습니다.

```text
$ git switch --detach e83c5163
```

초기 리비전은 (몇몇 부분에서 세부 사항이 다를 수는 있지만) 오늘날 Git이 갖춘 거의 모든 것의 기초를 이루면서도, 앉은자리에서 다 읽을 수 있을 만큼 작습니다.

그 리비전 이후로 용어가 바뀌었다는 점에 유의하세요. 예를 들어 그 리비전의 README에서는 지금 [커밋](#def_commit_object)이라고 부르는 것을 "changeset"이라는 단어로 설명합니다.

또한 이제는 "캐시"라고 부르지 않고 "인덱스"라고 부릅니다. 다만 파일 이름은 여전히 `read-cache.h`입니다.

초기 커밋에 담긴 아이디어를 파악했다면, 더 최근 버전을 체크아웃하여 `read-cache-ll.h`, `object.h`, `commit.h`를 훑어보세요.

초창기의 Git은 (UNIX의 전통에 따라) 매우 단순한 프로그램들의 묶음이었고, 스크립트에서 한 프로그램의 출력을 다른 프로그램으로 파이프하여 사용했습니다. 새로운 것을 테스트하기가 더 쉬웠기 때문에 초기 개발에는 좋은 방식이었습니다. 그러나 최근에는 이 부분 중 상당수가 내장 명령(builtin)이 되었고, 일부 핵심은 "라이브러리화"되었습니다. 즉, 성능과 이식성을 위해, 그리고 코드 중복을 피하기 위해 libgit.a에 들어갔습니다.

이제 인덱스가 무엇인지 알고 있고(해당 자료 구조는 `read-cache-ll.h`에서 찾을 수 있습니다), 객체 유형은 몇 가지(블롭, 트리, 커밋, 태그)뿐이며 이들이 첫 번째 멤버인 `struct object`로부터 공통 구조를 상속한다는 것도 알고 있습니다(따라서 예를 들어 (`struct object *`)`commit`으로 캐스팅하면 &amp;commit-&gt;`object`와 *같은* 결과를 얻을 수 있습니다. 즉, 객체 이름과 플래그에 접근할 수 있습니다).

이 정보를 소화할 수 있도록 잠시 쉬어 가기에 좋은 시점입니다.

다음 단계는 객체 이름 지정에 익숙해지는 것입니다. [커밋 이름 지정하기](#naming-commits)를 읽어 보세요. 객체의 이름을 지정하는 방법은 꽤 많습니다(리비전만이 아닙니다!). 이 모두는 `sha1_name.c`에서 처리됩니다. `get_sha1`() 함수를 잠깐 살펴보세요. 특수한 처리의 상당 부분은 `get_sha1_basic`() 같은 함수가 수행합니다.

이는 Git에서 가장 많이 라이브러리화된 부분인 리비전 워커(revision walker)로 들어가기 위한 준비 운동일 뿐입니다.

기본적으로 `git log`의 초기 버전은 셸 스크립트였습니다.

```text
$ git-rev-list --pretty $(git-rev-parse --default HEAD "$@") | \
        LESS=-S ${PAGER:-less}
```

이것은 무엇을 뜻할까요?

`git rev-list`는 리비전 워커의 원래 버전으로, *항상* 리비전 목록을 표준 출력으로 출력했습니다. 지금도 동작하며, 동작해야 합니다. 대부분의 새 Git 명령이 `git rev-list`를 사용하는 스크립트로 시작하기 때문입니다.

`git rev-parse`는 이제 그만큼 중요하지 않습니다. 스크립트가 호출하는 여러 저수준 명령에 관련된 옵션을 걸러 내는 데만 사용되었습니다.

`git rev-list`가 하던 일의 대부분은 `revision.c`와 `revision.h`에 들어 있습니다. 여기서는 `rev_info`라는 구조체에 옵션을 담으며, 이 구조체는 어떤 리비전을 어떻게 순회할지 등을 제어합니다.

`git rev-parse`의 원래 역할은 이제 `setup_revisions`() 함수가 맡습니다. 이 함수는 리비전과 리비전 워커의 공통 명령줄 옵션을 파싱합니다. 이 정보는 나중에 사용할 수 있도록 `rev_info` 구조체에 저장됩니다. `setup_revisions`()를 호출한 후에 자체 명령줄 옵션 파싱을 할 수 있습니다. 그런 다음 초기화를 위해 `prepare_revision_walk`()를 호출해야 하며, 그러고 나면 `get_revision`() 함수로 커밋을 하나씩 가져올 수 있습니다.

리비전 순회 과정을 더 자세히 알고 싶다면 `cmd_log`()의 첫 구현을 살펴보세요. `git show v1.3.0~155^2~4`를 호출하고 그 함수까지 스크롤하면 됩니다(이제는 `setup_pager`()를 직접 호출할 필요가 없다는 점에 유의하세요).

지금은 `git log`가 내장 명령이며, 이는 `git` 명령 안에 *들어 있다*는 뜻입니다. 소스 측면에서 내장 명령은 다음으로 이루어집니다

- `cmd_<bla>`라는 함수. 보통 `builtin/`&lt;bla.`c`&gt;에 정의되고(이전 버전의 Git에서는 대신 `builtin-<bla>.c`에 있었습니다) `builtin.h`에 선언됩니다.
- `git.c`에 있는 `commands`[] 배열의 항목
- `Makefile`에 있는 `BUILTIN_OBJECTS`의 항목

때로는 하나의 소스 파일에 둘 이상의 내장 명령이 들어 있습니다. 예를 들어 `cmd_show`()와 `cmd_log`()는 상당량의 코드를 공유하므로 둘 다 `builtin/log.c`에 있습니다. 이 경우 명령이 들어 있는 `.c` 파일과 이름이 *다른* 명령은 `Makefile`의 `BUILT_INS`에 나열해야 합니다.

`git log`는 원래 스크립트보다 C에서 더 복잡해 보이지만, 그 덕분에 유연성과 성능이 훨씬 좋아집니다.

여기서 다시 잠시 쉬어 가는 것이 좋습니다.

세 번째 교훈은 코드를 공부하라는 것입니다. 정말로 이것이 (기본 개념을 알고 난 후) Git의 구성을 배우는 가장 좋은 방법입니다.

관심 있는 것을 생각해 보세요. 예를 들어 "객체 이름만 알 때 블롭에 어떻게 접근할 수 있을까?"라고 해 보겠습니다. 첫 번째 단계는 그 일을 할 수 있는 Git 명령을 찾는 것입니다. 이 예제에서는 `git show` 또는 `git cat-file`입니다.

명확하게 설명하기 위해 `git cat-file`을 계속 사용하겠습니다. 이 명령은

- 저수준 명령이고,
- 초기 커밋에도 있었기 때문입니다(말 그대로 `cat-file.c`로서 20개 정도의 리비전만 거쳤고, 내장 명령이 되면서 `builtin/cat-file.c`로 이름이 바뀐 후 10개 미만의 버전만 있었습니다).

그러므로 `builtin/cat-file.c`를 열고 `cmd_cat_file`()을 검색하여 무엇을 하는지 살펴보세요.

```text
        repo_config(the_repository, git_default_config);
        if (argc != 3)
                usage("git cat-file [-t|-s|-e|-p|<type>] <sha1>");
        if (get_sha1(argv[2], sha1))
                die("Not a valid object name %s", argv[2]);
```

당연한 세부 사항은 건너뛰겠습니다. 여기서 정말 흥미로운 부분은 `get_sha1`() 호출뿐입니다. 이 함수는 `argv[2]`를 객체 이름으로 해석하려고 시도하며, 현재 저장소에 있는 객체를 참조하면 결과 SHA-1을 변수 `sha1`에 기록합니다.

여기서 두 가지가 흥미롭습니다.

- `get_sha1`()은 *성공*하면 0을 반환합니다. Git을 처음 해킹하는 사람에게는 놀라울 수 있지만, 서로 다른 오류에 대해 서로 다른 음수를 반환하고 성공하면 0을 반환하는 것은 UNIX의 오랜 전통입니다.
- `get_sha1`()의 함수 시그니처에서 변수 `sha1`은 `unsigned char *`이지만, 실제로는 `unsigned char[20]`에 대한 포인터여야 합니다. 이 변수에는 주어진 커밋의 160비트 SHA-1이 들어갑니다. SHA-1이 `unsigned char *`로 전달될 때는 항상 바이너리 표현이며, 이와 달리 16진수 문자로 된 ASCII 표현은 `char *`로 전달됩니다.

이 두 가지는 코드 전반에서 볼 수 있습니다.

이제 핵심으로 들어가겠습니다.

```text
        case 0:
                buf = odb_read_object_peeled(r->objects, sha1, argv[1], &size, NULL);
```

이것이 블롭(실제로는 블롭뿐만 아니라 모든 유형의 객체)을 읽는 방법입니다. `odb_read_object_peeled`() 함수가 실제로 어떻게 동작하는지 알려면 소스 코드를 찾아(Git 저장소에서 `git grep read_object_with | grep` ":[`a-z`]" 같은 명령을 사용) 소스를 읽어 보세요.

결과를 어떻게 사용할 수 있는지 알아보려면 `cmd_cat_file`()에서 계속 읽어 나가세요.

```text
        write_or_die(1, buf, size);
```

기능을 어디서 찾아야 할지 모를 때가 있습니다. 그런 경우 대개 `git log`의 출력을 검색한 다음 해당 커밋에 `git show`를 실행하면 도움이 됩니다.

예: `git bundle`에 대한 테스트 케이스가 있었다는 것은 알지만 어디에 있었는지 기억나지 않는다면(물론 `git grep bundle t/`를 *실행할 수도* 있지만, 그러면 요점을 보여 줄 수 없습니다!) 다음과 같이 합니다.

```text
$ git log --no-merges t/
```

페이저(`less`)에서 "bundle"을 검색하고 몇 줄 위로 올라가면 커밋 18449ab0에 있다는 것을 알 수 있습니다. 이제 이 객체 이름을 복사하여 명령줄에 붙여 넣기만 하면 됩니다

```text
$ git show 18449ab0
```

짠, 끝입니다.

또 다른 예: 어떤 스크립트를 내장 명령으로 만들려면 무엇을 해야 하는지 알아냅니다.

```text
$ git log --no-merges --diff-filter=A builtin/*.c
```

보다시피 Git은 사실 Git 자체의 소스에 대해 알아내는 데 가장 좋은 도구입니다!

## Git 용어집

### Git 용어 설명

<a id="def_alternate_object_database"></a><a id="def_alternate_object_database"></a>대체 객체 데이터베이스(alternate object database)

:   alternates 메커니즘을 통해 [저장소](#def_repository)는 "alternate"라고 하는 다른 객체 데이터베이스에서 자신의 [객체 데이터베이스](#def_object_database) 일부를 상속할 수 있습니다.

<a id="def_bare_repository"></a><a id="def_bare_repository"></a>베어 저장소(bare repository)

:   베어 저장소는 보통 `.git` 접미사가 붙은 적절한 이름의 [디렉터리](#def_directory)로, 리비전 관리 대상 파일의 로컬 체크아웃 사본이 전혀 없습니다. 즉, 보통은 숨겨진 `.git` 하위 디렉터리에 있을 모든 Git 관리 및 제어 파일이 대신 `repository.git` 디렉터리에 직접 있으며, 그 외의 파일은 존재하지도 체크아웃되어 있지도 않습니다. 공개 저장소를 게시하는 사람은 보통 베어 저장소를 제공합니다.

<a id="def_blob_object"></a><a id="def_blob_object"></a>블롭 객체(blob object)

:   유형이 없는 [객체](#def_object). 예: 파일의 내용.

<a id="def_branch"></a><a id="def_branch"></a>브랜치(branch)

:   "브랜치"는 하나의 개발 흐름입니다. 브랜치에서 가장 최근의 [커밋](#def_commit)을 그 브랜치의 끝(tip)이라고 합니다. 브랜치 끝은 브랜치 [헤드](#def_head)가 [참조](#def_ref)하며, 이 헤드는 브랜치에서 개발이 더 진행됨에 따라 앞으로 이동합니다. 하나의 Git [저장소](#def_repository)는 임의 개수의 브랜치를 추적할 수 있지만, [작업 트리](#def_working_tree)는 그중 하나("현재" 또는 "체크아웃된" 브랜치)에만 연결되며 [HEAD](#def_HEAD)는 그 브랜치를 가리킵니다.

cache

:   다음 용어의 옛말: [인덱스](#def_index).

<a id="def_chain"></a><a id="def_chain"></a>체인(chain)

:   객체의 목록으로, 목록의 각 [객체](#def_object)는 다음 객체에 대한 참조를 포함합니다(예를 들어 [커밋](#def_commit)의 다음 객체는 그 [부모](#def_parent) 중 하나일 수 있음).

<a id="def_changeset"></a><a id="def_changeset"></a>체인지셋(changeset)

:   "[커밋](#def_commit)"을 가리키는 BitKeeper/cvsps 용어입니다. Git은 변경 사항이 아니라 상태를 저장하므로 Git에서 "체인지셋"이라는 용어를 쓰는 것은 사실 맞지 않습니다.

<a id="def_checkout"></a><a id="def_checkout"></a>체크아웃(checkout)

:   [작업 트리](#def_working_tree)의 전체 또는 일부를 [객체 데이터베이스](#def_object_database)의 [트리 객체](#def_tree_object)나 [블롭](#def_blob_object)으로 업데이트하고, 작업 트리 전체가 새 [브랜치](#def_branch)를 가리키게 된 경우 [인덱스](#def_index)와 [HEAD](#def_HEAD)를 업데이트하는 작업입니다.

체리픽(cherry-picking)

:   [SCM](#def_SCM) 용어에서 "체리픽"은 일련의 변경 사항(보통 커밋)에서 일부를 골라 다른 코드베이스 위에 새로운 일련의 변경 사항으로 기록하는 것을 뜻합니다. Git에서는 "git cherry-pick" 명령으로 이 작업을 수행하여, 기존 [커밋](#def_commit)이 도입한 변경 사항을 추출하고 이를 현재 [브랜치](#def_branch) 끝을 기반으로 새 커밋으로 기록합니다.

clean

:   [작업 트리](#def_working_tree)가 현재 [헤드](#def_head)가 참조하는 [리비전](#def_revision)과 일치하면 깨끗한 상태입니다. "[더티](#def_dirty)"도 참고하세요.

<a id="def_commit"></a><a id="def_commit"></a>커밋(commit)

:   명사: Git 기록의 한 지점입니다. 프로젝트의 전체 기록은 서로 연관된 커밋의 집합으로 표현됩니다. Git에서는 다른 리비전 관리 시스템이 "리비전"이나 "버전"이라는 단어를 쓰는 자리에 "커밋"이라는 단어를 자주 씁니다. [커밋 객체](#def_commit_object)의 줄임말로도 쓰입니다.

    동사: [인덱스](#def_index)의 현재 상태를 나타내는 새 커밋을 만들고 [HEAD](#def_HEAD)가 새 커밋을 가리키도록 전진시켜, 프로젝트 상태의 새 스냅샷을 Git 기록에 저장하는 작업입니다.

<a id="def_commit_graph_general"></a><a id="def_commit_graph_general"></a>커밋 그래프(commit graph)의 개념, 표현, 사용

:   객체 데이터베이스의 커밋들이 이루는 [DAG](#def_DAG) 구조의 동의어로, 이 커밋들은 연결된 커밋의 [체인](#def_chain)을 통해 브랜치 끝에서 [참조](#def_ref)됩니다. 이 구조가 결정적인 커밋 그래프입니다. 이 그래프는 다른 방식으로도 표현할 수 있습니다. 예: ["commit-graph" 파일](#def_commit_graph_file).

<a id="def_commit_graph_file"></a><a id="def_commit_graph_file"></a>commit-graph 파일

:   "commit-graph"(보통 하이픈을 붙임) 파일은 [커밋 그래프](#def_commit_graph_general)의 보조 표현으로, 커밋 그래프 순회를 빠르게 합니다. "commit-graph" 파일은 .git/objects/info 디렉터리나 대체 객체 데이터베이스의 info 디렉터리에 저장됩니다.

<a id="def_commit_object"></a><a id="def_commit_object"></a>커밋 객체(commit object)

:   특정 [리비전](#def_revision)에 관한 정보를 담은 [객체](#def_object)입니다. [부모](#def_parent), 커미터, 작성자, 날짜, 그리고 저장된 리비전의 최상위 [디렉터리](#def_directory)에 해당하는 [트리 객체](#def_tree_object) 등의 정보가 들어 있습니다.

<a id="def_commit-ish"></a><a id="def_commit-ish"></a>commit-ish (committish라고도 함)

:   [커밋 객체](#def_commit_object)이거나, 재귀적으로 [역참조](#def_dereference)하여 커밋 객체에 이를 수 있는 [객체](#def_object)입니다. 다음은 모두 commit-ish입니다. 커밋 객체, 커밋 객체를 가리키는 [태그 객체](#def_tag_object), 커밋 객체를 가리키는 태그 객체를 가리키는 태그 객체 등.

<a id="def_core_git"></a><a id="def_core_git"></a>코어 Git(core Git)

:   Git의 기본 데이터 구조와 유틸리티입니다. 제한된 소스 코드 관리 도구만 노출합니다.

<a id="def_DAG"></a><a id="def_DAG"></a>DAG

:   방향성 비순환 그래프(Directed acyclic graph)입니다. [커밋 객체](#def_commit_object)는 부모가 있고(방향성), 커밋 객체의 그래프에는 순환이 없으므로(같은 [객체](#def_object)에서 시작하고 끝나는 [체인](#def_chain)이 없음) 방향성 비순환 그래프를 이룹니다.

댕글링 객체(dangling object)

:   다른 도달 불가능한 객체에서조차 [도달 가능](#def_reachable)하지 않은 [도달 불가능한 객체](#def_unreachable_object)입니다. 댕글링 객체는 [저장소](#def_repository)의 어떤 참조나 [객체](#def_object)에서도 참조되지 않습니다.

<a id="def_dereference"></a><a id="def_dereference"></a>역참조(dereference)

:   [심볼릭 참조](#def_symref)의 경우: 심볼릭 참조가 가리키는 [참조](#def_ref)에 접근하는 작업입니다. 재귀적 역참조는 심볼릭이 아닌 참조가 나올 때까지 결과 참조에 앞의 과정을 반복하는 것입니다.

    [태그 객체](#def_tag_object)의 경우: 태그가 가리키는 [객체](#def_object)에 접근하는 작업입니다. 태그의 재귀적 역참조는 결과가 지정된 [객체 유형](#def_object_type)(해당하는 경우)이나 "태그"가 아닌 임의의 객체 유형이 될 때까지 결과 객체에 이 작업을 반복하는 것입니다. 태그의 맥락에서 "재귀적 역참조"의 동의어는 "[peel](#def_peel)"입니다.

    [커밋 객체](#def_commit_object)의 경우: 커밋의 트리 객체에 접근하는 작업입니다. 커밋은 재귀적으로 역참조할 수 없습니다.

    달리 명시하지 않는 한, Git 명령이나 프로토콜의 맥락에서 사용하는 "역참조"는 암묵적으로 재귀적입니다.

<a id="def_detached_HEAD"></a><a id="def_detached_HEAD"></a>분리된 HEAD(detached HEAD)

:   보통 [HEAD](#def_HEAD)는 [브랜치](#def_branch) 이름을 저장하며, HEAD가 나타내는 기록에 작용하는 명령은 HEAD가 가리키는 브랜치의 끝에 이르는 기록에 작용합니다. 그러나 Git에서는 특정 브랜치의 끝이 아닐 수도 있는 임의의 [커밋](#def_commit)을 [체크아웃](#def_checkout)할 수도 있습니다. 이런 상태의 HEAD를 "분리된" HEAD라고 합니다.

    현재 브랜치의 기록에 작용하는 명령(예: 그 위에 새 기록을 쌓는 `git commit`)은 HEAD가 분리된 동안에도 동작합니다. 이런 명령은 어떤 브랜치에도 영향을 주지 않고 업데이트된 기록의 끝을 가리키도록 HEAD를 업데이트합니다. 현재 브랜치*에 관한* 정보를 업데이트하거나 조회하는 명령(예: 현재 브랜치가 어떤 원격 추적 브랜치와 통합되는지 설정하는 `git branch --set-upstream-to`)은 당연히 동작하지 않습니다. 이 상태에서는 조회할 (실제) 현재 브랜치가 없기 때문입니다.

<a id="def_directory"></a><a id="def_directory"></a>디렉터리(directory)

:   "ls"로 얻는 목록 :-)

<a id="def_dirty"></a><a id="def_dirty"></a>더티(dirty)

:   현재 [브랜치](#def_branch)에 [커밋](#def_commit)되지 않은 수정 사항이 있는 [작업 트리](#def_working_tree)를 "더티"하다고 합니다.

이블 병합(evil merge)

:   이블 병합은 어느 [부모](#def_parent)에도 없는 변경 사항을 도입하는 [병합](#def_merge)입니다.

<a id="def_fast_forward"></a><a id="def_fast_forward"></a>fast-forward

:   fast-forward는 특별한 유형의 [병합](#def_merge)으로, 어떤 [리비전](#def_revision)을 가진 상태에서 그 자손인 다른 [브랜치](#def_branch)의 변경 사항을 "병합"하는 경우입니다. 이런 경우에는 새 [병합](#def_merge) [커밋](#def_commit)을 만들지 않고, 병합하는 브랜치와 같은 리비전을 가리키도록 자신의 브랜치를 업데이트하기만 합니다. 이는 원격 [저장소](#def_repository)의 [원격 추적 브랜치](#def_remote_tracking_branch)에서 자주 일어납니다.

<a id="def_fetch"></a><a id="def_fetch"></a>페치(fetch)

:   [브랜치](#def_branch)를 페치한다는 것은 원격 [저장소](#def_repository)에서 브랜치의 [헤드 참조](#def_head_ref)를 가져오고, 로컬 [객체 데이터베이스](#def_object_database)에 어떤 객체가 없는지 알아내어 그 객체도 가져오는 것을 뜻합니다. [git-fetch(1)](git-fetch.md)도 참고하세요.

파일 시스템(file system)

:   Linus Torvalds는 원래 Git을 사용자 공간 파일 시스템, 즉 파일과 디렉터리를 담는 기반 구조로 설계했습니다. 이것이 Git의 효율성과 속도를 보장했습니다.

Git 아카이브(Git archive)

:   [저장소](#def_repository)의 동의어(arch 사용자를 위한 용어).

gitfile

:   작업 트리의 루트에 있는 일반 파일 `.git`으로, 실제 저장소인 디렉터리를 가리킵니다. 올바른 사용법은 [git-worktree(1)](git-worktree.md)이나 [git-submodule(1)](git-submodule.md)을 참고하세요. 구문은 [gitrepository-layout(5)](gitrepository-layout.md)을 참고하세요.

그래프트(grafts)

:   그래프트는 커밋에 가짜 조상 정보를 기록하여, 그렇지 않았다면 서로 다른 두 개발 흐름을 하나로 이을 수 있게 합니다. 이렇게 하면 [커밋](#def_commit)의 [부모](#def_parent) 집합이 커밋이 만들어질 때 기록된 것과 다른 것처럼 Git이 여기게 할 수 있습니다. `.git/info/grafts` 파일로 구성합니다.

    그래프트 메커니즘은 오래된 방식이며 저장소 간에 객체를 전송할 때 문제를 일으킬 수 있습니다. 같은 일을 하는 더 유연하고 견고한 시스템은 [git-replace(1)](git-replace.md)을 참고하세요.

해시(hash)

:   Git의 맥락에서는 [객체 이름](#def_object_name)의 동의어입니다.

<a id="def_head"></a><a id="def_head"></a>헤드(head)

:   [브랜치](#def_branch) 끝에 있는 [커밋](#def_commit)에 대한 [이름 있는 참조](#def_ref)입니다. 헤드는 팩된 참조(packed refs)를 사용하는 경우를 제외하고 `$GIT_DIR/refs/heads/` 디렉터리의 파일에 저장됩니다. ([git-pack-refs(1)](git-pack-refs.md) 참고.)

<a id="def_HEAD"></a><a id="def_HEAD"></a>HEAD

:   현재 [브랜치](#def_branch)입니다. 더 자세히 말하면, [작업 트리](#def_working_tree)는 보통 HEAD가 참조하는 트리의 상태에서 파생됩니다. HEAD는 저장소에 있는 [헤드](#def_head) 중 하나에 대한 참조입니다. 다만 [분리된 HEAD](#def_detached_HEAD)를 사용하는 경우에는 임의의 커밋을 직접 참조합니다.

<a id="def_head_ref"></a><a id="def_head_ref"></a>헤드 참조(head ref)

:   [헤드](#def_head)의 동의어입니다.

훅(hook)

:   여러 Git 명령이 정상적으로 실행되는 동안, 개발자가 기능이나 검사를 추가할 수 있게 해 주는 선택적 스크립트가 호출됩니다. 보통 훅은 명령을 사전에 검증하여 필요하면 중단할 수 있게 하고, 작업이 끝난 뒤 사후 알림을 보낼 수 있게 합니다. 훅 스크립트는 `$GIT_DIR/hooks/` 디렉터리에 있으며, 파일 이름에서 `.sample` 접미사를 제거하기만 하면 활성화됩니다. 이전 버전의 Git에서는 실행 가능하게 만들어야 했습니다.

<a id="def_index"></a><a id="def_index"></a>인덱스(index)

:   stat 정보가 있는 파일의 모음으로, 그 내용은 객체로 저장됩니다. 인덱스는 [작업 트리](#def_working_tree)의 저장된 버전입니다. 사실 인덱스에는 작업 트리의 두 번째, 심지어 세 번째 버전도 들어 있을 수 있으며, 이는 [병합](#def_merge)할 때 사용합니다. 자세한 내용은 [gitdatamodel(7)](gitdatamodel.md)의 "THE INDEX"를 참고하세요.

<a id="def_index_entry"></a><a id="def_index_entry"></a>인덱스 항목(index entry)

:   [인덱스](#def_index)에 저장된, 특정 파일에 관한 정보입니다. [병합](#def_merge)이 시작되었지만 아직 끝나지 않은 경우(즉, 인덱스에 그 파일의 여러 버전이 있는 경우) 인덱스 항목은 병합되지 않은(unmerged) 상태일 수 있습니다.

master

:   기본 개발 [브랜치](#def_branch)입니다. Git [저장소](#def_repository)를 만들 때마다 "master"라는 이름의 브랜치가 만들어지고 활성 브랜치가 됩니다. 대부분의 경우 여기에 로컬 개발 내용이 들어 있지만, 이는 순전히 관례이며 필수는 아닙니다.

<a id="def_merge"></a><a id="def_merge"></a>병합(merge)

:   동사: 다른 [브랜치](#def_branch)(외부 [저장소](#def_repository)의 브랜치일 수도 있음)의 내용을 현재 브랜치로 가져오는 것입니다. 병합할 브랜치가 다른 저장소에 있는 경우, 먼저 원격 브랜치를 [페치](#def_fetch)한 다음 그 결과를 현재 브랜치에 병합합니다. 이렇게 페치와 병합 작업을 조합한 것을 [풀](#def_pull)이라고 합니다. 병합은 브랜치가 갈라진 이후의 변경 사항을 식별한 다음 그 변경 사항을 모두 함께 적용하는 자동 과정으로 수행됩니다. 변경 사항이 충돌하는 경우에는 병합을 완료하기 위해 수동 개입이 필요할 수 있습니다.

    명사: [fast-forward](#def_fast_forward)가 아닌 한, 병합에 성공하면 병합 결과를 나타내고 병합된 [브랜치](#def_branch)의 끝들을 [부모](#def_parent)로 갖는 새 [커밋](#def_commit)이 만들어집니다. 이 커밋을 "병합 커밋" 또는 때로는 그냥 "병합"이라고 합니다.

<a id="def_object"></a><a id="def_object"></a>객체(object)

:   Git의 저장 단위입니다. 객체는 그 내용의 [SHA-1](#def_SHA1)로 고유하게 식별됩니다. 따라서 객체는 변경할 수 없습니다. 자세한 내용은 [gitdatamodel(7)](gitdatamodel.md)의 "OBJECTS"를 참고하세요.

<a id="def_object_database"></a><a id="def_object_database"></a>객체 데이터베이스(object database)

:   "객체"의 집합을 저장하며, 개별 [객체](#def_object)는 [객체 이름](#def_object_name)으로 식별됩니다. 객체는 보통 `$GIT_DIR/objects/`에 있습니다.

객체 식별자(object identifier), 객체 ID(object ID), oid

:   [객체 이름](#def_object_name)의 동의어입니다.

<a id="def_object_name"></a><a id="def_object_name"></a>객체 이름(object name)

:   [객체](#def_object)의 고유 식별자입니다. 객체 이름은 보통 40자 길이의 16진수 문자열로 표현됩니다. 일상적으로는 [SHA-1](#def_SHA1)이라고도 합니다.

<a id="def_object_type"></a><a id="def_object_type"></a>객체 유형(object type)

:   [객체](#def_object)의 유형을 나타내는 식별자 "[커밋](#def_commit_object)", "[트리](#def_tree_object)", "[태그](#def_tag_object)", "[블롭](#def_blob_object)" 중 하나입니다.

옥토퍼스(octopus)

:   셋 이상의 [브랜치](#def_branch)를 [병합](#def_merge)하는 것입니다.

<a id="def_orphan"></a><a id="def_orphan"></a>고아(orphan)

:   아직 존재하지 않는 [브랜치](#def_branch)(즉, [태어나지 않은](#def_unborn) 브랜치)로 이동하는 행위입니다. 이런 작업 후에 처음 만드는 커밋은 부모가 없는 커밋이 되어 새 기록을 시작합니다.

origin

:   기본 업스트림 [저장소](#def_repository)입니다. 대부분의 프로젝트에는 추적하는 업스트림 프로젝트가 하나 이상 있습니다. 기본적으로 *origin*을 그 용도로 사용합니다. 새 업스트림 업데이트는 origin/name-of-upstream-branch라는 이름의 [원격 추적 브랜치](#def_remote_tracking_branch)로 페치되며, `git branch -r`로 볼 수 있습니다.

오버레이(overlay)

:   *cp -R*이 대상 디렉터리의 내용을 업데이트하는 방식과 비슷하게, 작업 디렉터리에 파일을 업데이트하고 추가하기만 하고 삭제하지는 않습니다. 이는 [인덱스](#def_index)나 [tree-ish](#def_tree-ish)에서 파일을 체크아웃할 때 [체크아웃](#def_checkout)의 기본 모드입니다. 반대로 no-overlay 모드는 *rsync --delete*와 비슷하게, 원본에 없는 추적 파일도 삭제합니다.

<a id="def_pack"></a><a id="def_pack"></a>팩(pack)

:   하나의 파일로 압축한 객체의 집합입니다(공간을 절약하거나 효율적으로 전송하기 위함).

팩 인덱스(pack index)

:   [팩](#def_pack)에 있는 객체의 식별자와 기타 정보의 목록으로, 팩의 내용에 효율적으로 접근하는 데 도움을 줍니다.

pathspec

:   Git 명령에서 경로를 제한하는 데 사용하는 패턴입니다.

    Pathspec은 "git ls-files", "git ls-tree", "git add", "git grep", "git diff", "git checkout" 및 그 밖의 많은 명령의 명령줄에서 작업 범위를 트리나 작업 트리의 일부로 제한하는 데 사용합니다. 경로가 현재 디렉터리를 기준으로 하는지 최상위 디렉터리를 기준으로 하는지는 각 명령의 문서를 참고하세요. pathspec 구문은 다음과 같습니다.

    - 모든 경로는 자기 자신과 일치합니다.
    - 마지막 슬래시까지의 pathspec은 디렉터리 접두사를 나타냅니다. 그 pathspec의 범위는 해당 하위 트리로 제한됩니다.
    - pathspec의 나머지는 경로 이름의 나머지에 대한 패턴입니다. 디렉터리 접두사를 기준으로 한 상대 경로를 fnmatch(3)를 사용하여 그 패턴과 비교합니다. 특히 *\** 와 *?*는 디렉터리 구분자와 일치할 *수 있습니다*.

    예를 들어 Documentation/\*.jpg는 Documentation/chapter_1/figure_1.jpg를 포함하여 Documentation 하위 트리의 모든 .jpg 파일과 일치합니다.

    콜론 `:`으로 시작하는 pathspec에는 특별한 의미가 있습니다. 짧은 형식에서는 맨 앞의 콜론 `:` 뒤에 0개 이상의 "매직 시그니처" 문자가 오고(선택적으로 또 다른 콜론 `:`으로 끝남), 나머지는 경로와 비교할 패턴입니다. "매직 시그니처"는 영숫자도, glob 문자도, 정규식 특수 문자도, 콜론도 아닌 ASCII 기호로 이루어집니다. 패턴이 "매직 시그니처" 기호 집합에 속하지 않고 콜론도 아닌 문자로 시작하면 "매직 시그니처"를 끝내는 선택적 콜론을 생략할 수 있습니다.

    긴 형식에서는 맨 앞의 콜론 `:` 뒤에 여는 괄호 (, 쉼표로 구분한 0개 이상의 "매직 단어" 목록, 닫는 괄호 )가 오고, 나머지는 경로와 비교할 패턴입니다.

    콜론만 있는 pathspec은 "pathspec이 없음"을 뜻합니다. 이 형식은 다른 pathspec과 함께 사용하면 안 됩니다.

    top

    :   매직 단어 `top`(매직 시그니처: `/`)은 하위 디렉터리 안에서 명령을 실행하는 경우에도 패턴이 작업 트리의 루트부터 일치하게 합니다.

    literal

    :   패턴의 `*`나 ? 같은 와일드카드를 리터럴 문자로 취급합니다.

    icase

    :   대소문자를 구분하지 않고 일치시킵니다.

    glob

    :   Git은 패턴을 FNM_PATHNAME 플래그를 사용하는 fnmatch(3)로 처리하기에 적합한 셸 glob으로 취급합니다. 즉, 패턴의 와일드카드는 경로 이름의 /와 일치하지 않습니다. 예를 들어 "Documentation/\*.html"은 "Documentation/git.html"과 일치하지만 "Documentation/ppc/ppc.html"이나 "tools/perf/Documentation/perf.html"과는 일치하지 않습니다.

        전체 경로 이름과 비교하는 패턴에서 연속된 두 별표("`**`")는 특별한 의미를 가질 수 있습니다.

        - 맨 앞의 "`**`" 뒤에 슬래시가 오면 모든 디렉터리에서 일치함을 뜻합니다. 예를 들어 "`**/foo`"는 어디에 있든 파일이나 디렉터리 "`foo`"와 일치합니다. "`**/foo/bar`"는 디렉터리 "`foo`" 바로 아래에 있는 파일이나 디렉터리 "`bar`"와 어디서든 일치합니다.
        - 맨 뒤의 "`/**`"는 그 안의 모든 것과 일치합니다. 예를 들어 "`abc/**`"는 `.gitignore` 파일의 위치를 기준으로 디렉터리 "abc" 안의 모든 파일과 깊이 제한 없이 일치합니다.
        - 슬래시 뒤에 연속된 두 별표가 오고 다시 슬래시가 오면 0개 이상의 디렉터리와 일치합니다. 예를 들어 "`a/**/b`"는 "`a/b`", "`a/x/b`", "`a/x/y/b`" 등과 일치합니다.
        - 그 밖의 연속된 별표는 유효하지 않은 것으로 간주합니다.

        glob 매직은 literal 매직과 함께 사용할 수 없습니다.

    attr

    :   `attr:` 뒤에는 공백으로 구분한 "어트리뷰트 요구 사항" 목록이 오며, 경로가 일치하는 것으로 간주되려면 이를 모두 충족해야 합니다. 이는 매직이 아닌 일반적인 pathspec 패턴 비교에 추가로 적용됩니다. [gitattributes(5)](gitattributes.md)를 참고하세요.

        경로에 대한 각 어트리뷰트 요구 사항은 다음 형식 중 하나입니다.

        - "`ATTR`"은 어트리뷰트 `ATTR`이 설정되어 있을 것을 요구합니다.
        - "`-ATTR`"은 어트리뷰트 `ATTR`이 해제되어 있을 것을 요구합니다.
        - "`ATTR=VALUE`"는 어트리뷰트 `ATTR`이 문자열 `VALUE`로 설정되어 있을 것을 요구합니다.
        - "!ATTR"은 어트리뷰트 `ATTR`이 지정되지 않은 상태일 것을 요구합니다.

        트리 객체와 비교할 때도 어트리뷰트는 주어진 트리 객체가 아니라 작업 트리에서 가져옵니다.

    exclude

    :   경로가 exclude가 아닌 pathspec 중 하나와 일치하면, 그 경로를 모든 exclude pathspec(매직 시그니처: ! 또는 그 동의어 `^`)과 비교합니다. 일치하면 그 경로는 무시됩니다. exclude가 아닌 pathspec이 없으면, pathspec 없이 호출한 것과 같은 결과 집합에 제외를 적용합니다.

<a id="def_parent"></a><a id="def_parent"></a>부모(parent)

:   [커밋 객체](#def_commit_object)는 개발 흐름에서 논리적 선행 커밋, 즉 부모의 목록(비어 있을 수 있음)을 포함합니다.

<a id="def_peel"></a><a id="def_peel"></a>peel

:   [태그 객체](#def_tag_object)를 재귀적으로 [역참조](#def_dereference)하는 작업입니다.

<a id="def_pickaxe"></a><a id="def_pickaxe"></a>pickaxe

:   [pickaxe](#def_pickaxe)라는 용어는 주어진 텍스트 문자열을 추가하거나 삭제하는 변경 사항을 선택하는 데 도움이 되는 diffcore 루틴의 옵션을 가리킵니다. `--pickaxe-all` 옵션과 함께 사용하면 예를 들어 특정 텍스트 줄을 도입하거나 제거한 전체 [체인지셋](#def_changeset)을 볼 수 있습니다. [git-diff(1)](git-diff.md)를 참고하세요.

<a id="def_plumbing"></a><a id="def_plumbing"></a>저수준 명령(plumbing)

:   [코어 Git](#def_core_git)의 재미있는 별칭입니다.

<a id="def_porcelain"></a><a id="def_porcelain"></a>사용자용 명령(porcelain)

:   [코어 Git](#def_core_git)에 의존하면서 코어 Git에 대한 고수준 접근을 제공하는 프로그램과 프로그램 모음의 재미있는 별칭입니다. 사용자용 명령은 [저수준 명령](#def_plumbing)보다 [SCM](#def_SCM) 인터페이스에 더 가까운 모습을 노출합니다.

<a id="def_per_worktree_ref"></a><a id="def_per_worktree_ref"></a>워크트리별 참조(per-worktree ref)

:   모든 워크트리가 공유하지 않고 특정 [워크트리](#def_worktree)에 고유한 [참조](#def_ref)입니다. [HEAD](#def_HEAD)와 `ORIG_HEAD` 같은 모든 [루트 참조](#def_root_ref)는 워크트리별 참조이며, 다음 접두사가 붙은 참조도 마찬가지입니다.

    - `refs/bisect/`
    - `refs/rewritten/`
    - `refs/worktree/`

    이 목록은 앞으로 확장되지 않습니다. 새로운 워크트리별 참조는 `refs/worktree/` 아래에 생성됩니다.

    [의사 참조](#def_pseudoref)는 참조가 아니지만 역시 각 워크트리에 고유합니다.

    다른 워크트리의 워크트리별 참조에 접근하는 방법은 [git-worktree(1)](git-worktree.md)의 "REFS"를 참고하세요.

<a id="def_pseudoref"></a><a id="def_pseudoref"></a>의사 참조(pseudoref)

:   [참조](#def_ref)처럼 [객체](#def_object)를 가리키는 데 사용할 수 있지만 추가적인 의미를 갖는 이름입니다. 둘 이상의 객체 ID를 기록할 수 있고 추가 메타데이터를 담을 수 있습니다. 따라서 의사 참조는 참조 백엔드가 저장하거나 처리하지 않습니다.

    의사 참조는 [git-log(1)](git-log.md)이나 [git-diff(1)](git-diff.md) 같은 명령에 전달할 수 있지만, [git-update-ref(1)](git-update-ref.md)로 쓰거나 [git-for-each-ref(1)](git-for-each-ref.md)로 나열할 수는 없습니다. 의사 참조에 둘 이상의 객체 ID가 들어 있을 때 이를 객체를 가리키는 데 사용하면 첫 번째 객체 ID가 됩니다.

    Git은 다음 의사 참조를 알고 있습니다.

    - `FETCH_HEAD`는 [git-fetch(1)](git-fetch.md)나 [git-pull(1)](git-pull.md)이 페치한 객체를 기록하기 위해 씁니다. 각 객체에는 페치해 온 참조와 저장소, 그리고 풀할 때 병합할지 여부가 주석으로 붙습니다.
    - `MERGE_HEAD`는 [git-merge(1)](git-merge.md)나 [git-pull(1)](git-pull.md)이 병합이 진행되는 동안 병합 중인 커밋을 기록하기 위해 씁니다.

<a id="def_pull"></a><a id="def_pull"></a>풀(pull)

:   [브랜치](#def_branch)를 풀한다는 것은 브랜치를 [페치](#def_fetch)하고 [병합](#def_merge)하는 것을 뜻합니다. [git-pull(1)](git-pull.md)도 참고하세요.

<a id="def_push"></a><a id="def_push"></a>푸시(push)

:   [브랜치](#def_branch)를 푸시한다는 것은 원격 [저장소](#def_repository)에서 브랜치의 [헤드 참조](#def_head_ref)를 가져와 그것이 브랜치의 로컬 헤드 참조의 조상인지 알아낸 다음, 그런 경우 로컬 헤드 참조에서 [도달 가능](#def_reachable)하고 원격 저장소에 없는 모든 객체를 원격 [객체 데이터베이스](#def_object_database)에 넣고 원격 헤드 참조를 업데이트하는 것을 뜻합니다. 원격 [헤드](#def_head)가 로컬 헤드의 조상이 아니면 푸시는 실패합니다.

<a id="def_reachable"></a><a id="def_reachable"></a>도달 가능한(reachable)

:   주어진 [커밋](#def_commit)의 모든 조상은 그 커밋에서 "도달 가능"하다고 합니다. 더 일반적으로는, [태그](#def_tag)에서 태그가 가리키는 대상으로, [커밋](#def_commit_object)에서 부모나 트리로, [트리](#def_tree_object)에서 그 안에 있는 트리나 [블롭](#def_blob_object)으로 따라가는 [체인](#def_chain)을 통해 한 [객체](#def_object)에서 다른 객체에 이를 수 있으면 후자는 전자에서 도달 가능합니다.

도달 가능성 비트맵(reachability bitmaps)

:   도달 가능성 비트맵은 객체 검색 속도를 높이기 위해 팩 파일이나 다중 팩 인덱스(MIDX)에 있는 선택된 커밋 집합의 [도달 가능성](#def_reachable)에 관한 정보를 저장합니다. 비트맵은 ".bitmap" 파일에 저장됩니다. 저장소에서 사용 중인 비트맵 파일은 최대 하나일 수 있습니다. 비트맵 파일은 하나의 팩에 속하거나, 저장소의 다중 팩 인덱스(있는 경우)에 속할 수 있습니다.

rebase

:   [브랜치](#def_branch)의 일련의 변경 사항을 다른 기반(base)에 다시 적용하고, 그 브랜치의 [헤드](#def_head)를 결과로 재설정하는 것입니다.

<a id="def_ref"></a><a id="def_ref"></a>참조(ref)

:   [객체 이름](#def_object_name)이나 다른 참조를 가리키는 이름입니다(후자를 [심볼릭 참조](#def_symref)라고 함). 편의를 위해 Git 명령의 인수로 사용할 때 참조를 줄여 쓸 수 있는 경우도 있습니다. 자세한 내용은 [gitrevisions(7)](gitrevisions.md)을 참고하세요. 참조는 [저장소](#def_repository)에 저장됩니다.

    참조 네임스페이스는 계층적입니다. 참조 이름은 `refs/`로 시작하거나 계층의 루트에 있어야 하며, 후자의 경우 [루트 참조](#def_root_ref)의 이름 규칙을 따라야 합니다.

    서로 다른 하위 계층은 서로 다른 용도로 사용됩니다. 예를 들어 로컬 브랜치는 `refs/heads/` 아래에, 원격 추적 브랜치는 `refs/remotes/` 아래에, 태그는 `refs/tags/` 아래에 저장됩니다.

    [gitdatamodel(7)](gitdatamodel.md)의 "REFERENCES"도 참고하세요.

reflog

:   reflog는 참조의 로컬 "기록"을 보여 줍니다. 다시 말해, *이* 저장소에서 끝에서 세 번째 리비전이 무엇이었는지, 어제 오후 9시 14분에 *이* 저장소의 현재 상태가 무엇이었는지 알려 줄 수 있습니다.

    형식에 대한 짧은 설명은 [gitdatamodel(7)](gitdatamodel.md)의 "REFLOGS"를 참고하세요. 자세한 내용은 [git-reflog(1)](git-reflog.md)을 참고하세요.

<a id="def_refspec"></a><a id="def_refspec"></a>refspec

:   "refspec"은 [페치](#def_fetch)와 [푸시](#def_push)에서 원격 [참조](#def_ref)와 로컬 참조 사이의 매핑을 설명하는 데 사용합니다. 자세한 내용은 [git-fetch(1)](git-fetch.md)나 [git-push(1)](git-push.md)를 참고하세요.

원격 저장소(remote repository)

:   같은 프로젝트를 추적하는 데 사용하지만 다른 곳에 있는 [저장소](#def_repository)입니다. 원격 저장소와 통신하려면 [페치](#def_fetch)나 [푸시](#def_push)를 참고하세요.

<a id="def_remote_tracking_branch"></a><a id="def_remote_tracking_branch"></a>원격 추적 브랜치(remote-tracking branch)

:   다른 [저장소](#def_repository)의 변경 사항을 따라가는 데 사용하는 [참조](#def_ref)입니다. 보통 *refs/remotes/foo/bar*와 같은 모양이며(*foo*라는 이름의 원격 저장소에 있는 *bar*라는 이름의 브랜치를 추적함을 나타냄), 구성된 페치 [refspec](#def_refspec)의 오른쪽과 일치합니다. 원격 추적 브랜치에는 직접 수정한 내용이 들어 있거나 로컬 커밋이 만들어지면 안 됩니다.

<a id="def_repository"></a><a id="def_repository"></a>저장소(repository)

:   [참조](#def_ref)의 모음과, 그 참조에서 [도달 가능](#def_reachable)한 모든 객체를 담은 [객체 데이터베이스](#def_object_database)를 합친 것이며, 하나 이상의 [사용자용 명령](#def_porcelain)이 남긴 메타데이터가 함께 있을 수 있습니다. 저장소는 [alternates 메커니즘](#def_alternate_object_database)을 통해 다른 저장소와 객체 데이터베이스를 공유할 수 있습니다.

해결(resolve)

:   실패한 자동 [병합](#def_merge)이 남긴 것을 수동으로 바로잡는 작업입니다.

<a id="def_revision"></a><a id="def_revision"></a>리비전(revision)

:   [커밋](#def_commit)(명사)의 동의어입니다.

되감기(rewind)

:   개발 내용의 일부를 버리는 것, 즉 [헤드](#def_head)를 이전 [리비전](#def_revision)으로 지정하는 것입니다.

<a id="def_root_ref"></a><a id="def_root_ref"></a>루트 참조(root ref)

:   `refs/` 바깥, 참조 계층의 루트에 있는 [참조](#def_ref)입니다. 루트 참조 이름은 다음 규칙을 따라야 합니다.

    - 이름은 대문자나 밑줄로만 이루어집니다.
    - 이름은 "`_HEAD`"로 끝나거나 "`HEAD`"와 같습니다.

    다음 불규칙한 루트 참조는 이 규칙의 예외입니다. 이 목록은 전부이며 앞으로 확장되지 않습니다.

    - `AUTO_MERGE`
    - `BISECT_EXPECTED_REV`
    - `NOTES_MERGE_PARTIAL`
    - `NOTES_MERGE_REF`
    - `MERGE_AUTOSTASH`

    자주 사용하는 루트 참조에 대한 설명은 [gitrevisions(7)](gitrevisions.md)을 참고하세요.

<a id="def_SCM"></a><a id="def_SCM"></a>SCM

:   소스 코드 관리(Source code management) (도구).

<a id="def_SHA1"></a><a id="def_SHA1"></a>SHA-1

:   "Secure Hash Algorithm 1"의 약자로, 암호화 해시 함수입니다. Git의 맥락에서는 [객체 이름](#def_object_name)의 동의어로 사용합니다.

<a id="def_shallow_clone"></a><a id="def_shallow_clone"></a>얕은 클론(shallow clone)

:   대체로 [얕은 저장소](#def_shallow_repository)의 동의어이지만, `git clone --depth=..`. 명령을 실행하여 만들었음을 더 명시적으로 나타내는 표현입니다.

<a id="def_shallow_repository"></a><a id="def_shallow_repository"></a>얕은 저장소(shallow repository)

:   얕은 [저장소](#def_repository)는 불완전한 기록을 가지며, 그중 일부 [커밋](#def_commit)은 [부모](#def_parent)가 잘려 나간 상태입니다(다시 말해, 부모가 [커밋 객체](#def_commit_object)에 기록되어 있더라도 이 커밋에 부모가 없는 것처럼 여기도록 Git에 지시한 상태). 업스트림에 기록된 실제 기록이 훨씬 크더라도 프로젝트의 최근 기록에만 관심이 있을 때 유용할 수 있습니다. 얕은 저장소는 [git-clone(1)](git-clone.md)에 `--depth` 옵션을 지정하여 만들며, 나중에 [git-fetch(1)](git-fetch.md)로 기록을 더 깊게 만들 수 있습니다.

스태시 항목(stash entry)

:   [더티](#def_dirty) 작업 디렉터리와 인덱스의 내용을 나중에 다시 사용하기 위해 임시로 저장하는 데 쓰는 [객체](#def_object)입니다.

<a id="def_submodule"></a><a id="def_submodule"></a>서브모듈(submodule)

:   다른 저장소 안에서 별도 프로젝트의 기록을 담고 있는 [저장소](#def_repository)입니다(바깥쪽 저장소를 [상위 프로젝트](#def_superproject)라고 함).

<a id="def_superproject"></a><a id="def_superproject"></a>상위 프로젝트(superproject)

:   작업 트리에서 다른 프로젝트의 저장소를 [서브모듈](#def_submodule)로 참조하는 [저장소](#def_repository)입니다. 상위 프로젝트는 포함된 서브모듈의 커밋 객체 이름을 알고 있지만 그 사본을 갖고 있지는 않습니다.

<a id="def_symref"></a><a id="def_symref"></a>심볼릭 참조(symref)

:   심볼릭 참조(Symbolic reference)는 [SHA-1](#def_SHA1) id 자체를 담는 대신 *ref: refs/some/thing* 형식이며, 참조되면 이 참조로 재귀적으로 [역참조](#def_dereference)됩니다. *[HEAD](#def_HEAD)*가 심볼릭 참조의 대표적인 예입니다. 심볼릭 참조는 [git-symbolic-ref(1)](git-symbolic-ref.md) 명령으로 조작합니다.

<a id="def_tag"></a><a id="def_tag"></a>태그(tag)

:   `refs/tags/` 네임스페이스 아래에 있으며 임의 유형의 객체를 가리키는 [참조](#def_ref)입니다(보통 태그는 [태그](#def_tag_object)나 [커밋 객체](#def_commit_object)를 가리킴). [헤드](#def_head)와 달리 태그는 `commit` 명령으로 업데이트되지 않습니다. Git 태그는 Lisp 태그(Git의 맥락에서는 [객체 유형](#def_object_type)에 해당함)와 아무 관련이 없습니다. 태그는 커밋 조상 [체인](#def_chain)에서 특정 지점을 표시하는 데 가장 흔히 사용합니다.

<a id="def_tag_object"></a><a id="def_tag_object"></a>태그 객체(tag object)

:   다른 객체를 가리키는 [참조](#def_ref)를 담은 [객체](#def_object)로, [커밋 객체](#def_commit_object)처럼 메시지를 포함할 수 있습니다. (PGP) 서명도 포함할 수 있으며, 이 경우 "서명된 태그 객체"라고 합니다.

토픽 브랜치(topic branch)

:   개발자가 개념적인 하나의 개발 흐름을 식별하는 데 사용하는 일반 Git [브랜치](#def_branch)입니다. 브랜치는 매우 쉽고 비용이 적으므로, 각각 매우 잘 정의된 개념이나 작고 점진적이면서 서로 관련된 변경 사항을 담은 작은 브랜치를 여러 개 두는 것이 바람직한 경우가 많습니다.

트레일러(trailer)

:   키-값 메타데이터입니다. 트레일러는 선택적으로 커밋 메시지의 끝에 있습니다. 다른 커뮤니티에서는 "푸터(footers)"나 "태그(tags)"라고도 합니다. [git-interpret-trailers(1)](git-interpret-trailers.md)을 참고하세요.

<a id="def_tree"></a><a id="def_tree"></a>트리(tree)

:   [작업 트리](#def_working_tree)이거나, [트리 객체](#def_tree_object)와 그에 딸린 [블롭](#def_blob_object) 및 트리 객체를 합친 것(즉, 작업 트리의 저장된 표현)입니다.

<a id="def_tree_object"></a><a id="def_tree_object"></a>트리 객체(tree object)

:   파일 이름과 모드의 목록을, 연관된 블롭 및 트리 객체에 대한 참조와 함께 담은 [객체](#def_object)입니다. [트리](#def_tree)는 [디렉터리](#def_directory)에 해당합니다.

<a id="def_tree-ish"></a><a id="def_tree-ish"></a>tree-ish (treeish라고도 함)

:   [트리 객체](#def_tree_object)이거나, 재귀적으로 [역참조](#def_dereference)하여 트리 객체에 이를 수 있는 [객체](#def_object)입니다. [커밋 객체](#def_commit_object)를 역참조하면 그 [리비전](#def_revision)의 최상위 [디렉터리](#def_directory)에 해당하는 트리 객체가 나옵니다. 다음은 모두 tree-ish입니다. [commit-ish](#def_commit-ish), 트리 객체, 트리 객체를 가리키는 [태그 객체](#def_tag_object), 트리 객체를 가리키는 태그 객체를 가리키는 태그 객체 등.

<a id="def_unborn"></a><a id="def_unborn"></a>태어나지 않은(unborn)

:   [HEAD](#def_HEAD)는 아직 존재하지 않고 아직 커밋도 없는 [브랜치](#def_branch)를 가리킬 수 있으며, 이런 브랜치를 태어나지 않은 브랜치라고 합니다. 사용자가 태어나지 않은 브랜치를 만나는 가장 전형적인 경우는 다른 곳에서 클론하지 않고 저장소를 새로 만들 때입니다. 이때 HEAD는 아직 태어나지 않은 *main*(구성에 따라 *master*) 브랜치를 가리킵니다. 또한 일부 작업은 [orphan](#def_orphan) 옵션을 사용하면 태어나지 않은 브랜치로 이동할 수 있습니다.

병합되지 않은 인덱스(unmerged index)

:   병합되지 않은 [인덱스 항목](#def_index_entry)이 있는 [인덱스](#def_index)입니다.

<a id="def_unreachable_object"></a><a id="def_unreachable_object"></a>도달 불가능한 객체(unreachable object)

:   [브랜치](#def_branch), [태그](#def_tag) 또는 그 밖의 어떤 참조에서도 [도달 가능](#def_reachable)하지 않은 [객체](#def_object)입니다.

업스트림 브랜치(upstream branch)

:   해당 브랜치에 병합되는(또는 해당 브랜치가 리베이스되는 기반이 되는) 기본 [브랜치](#def_branch)입니다. branch.&lt;name&gt;.remote와 branch.&lt;name&gt;.merge로 구성합니다. *A*의 업스트림 브랜치가 *origin/B*이면 "*A*가 *origin/B*를 추적한다"고 말하기도 합니다.

<a id="def_working_tree"></a><a id="def_working_tree"></a>작업 트리(working tree)

:   실제로 체크아웃된 파일의 트리입니다. 작업 트리에는 보통 [HEAD](#def_HEAD) 커밋 트리의 내용과, 변경했지만 아직 커밋하지 않은 로컬 변경 사항이 들어 있습니다.

<a id="def_worktree"></a><a id="def_worktree"></a>워크트리(worktree)

:   저장소에는 워크트리가 하나도 연결되어 있지 않거나(즉, 베어 저장소) 하나 이상 연결되어 있을 수 있습니다. 하나의 "워크트리"는 "작업 트리"와 저장소 메타데이터로 이루어집니다. 메타데이터 대부분은 한 저장소의 다른 워크트리와 공유되고, 일부(예: 인덱스, [워크트리별 참조](#def_per_worktree_ref), 워크트리별 구성 파일)는 워크트리마다 따로 유지됩니다.

## 부록 A: Git 빠른 참조 {#git-quick-start}

주요 명령을 간단히 요약한 것입니다. 앞의 장들에서 이 명령들이 어떻게 동작하는지 더 자세히 설명합니다.

### 새 저장소 만들기

타볼에서 만들기:

```text
$ tar xzf project.tar.gz
$ cd project
$ git init
Initialized empty Git repository in .git/
$ git add .
$ git commit
```

원격 저장소에서 만들기:

```text
$ git clone git://example.com/pub/project.git
$ cd project
```

### 브랜치 관리하기

```text
$ git branch                    # list all local branches in this repo
$ git switch test               # switch working directory to branch "test"
$ git branch new                # create branch "new" starting at current HEAD
$ git branch -d new             # delete branch "new"
```

새 브랜치를 현재 HEAD(기본값)를 기반으로 만들지 않으려면 대신 다음을 사용합니다.

```text
$ git branch new test    # branch named "test"
$ git branch new v2.6.15 # tag named v2.6.15
$ git branch new HEAD^   # commit before the most recent
$ git branch new HEAD^^  # commit before that
$ git branch new test~10 # ten commits before tip of branch "test"
```

새 브랜치를 만들면서 동시에 그 브랜치로 전환하기:

```text
$ git switch -c new v2.6.15
```

클론한 원본 저장소의 브랜치를 업데이트하고 살펴보기:

```text
$ git fetch             # update
$ git branch -r         # list
  origin/master
  origin/next
  ...
$ git switch -c masterwork origin/master
```

다른 저장소에서 브랜치를 페치하고 자신의 저장소에서 새 이름 부여하기:

```text
$ git fetch git://example.com/project.git theirbranch:mybranch
$ git fetch git://example.com/project.git v2.6.15:mybranch
```

정기적으로 작업하는 저장소의 목록 유지하기:

```text
$ git remote add example git://example.com/project.git
$ git remote                    # list remote repositories
example
origin
$ git remote show example       # get details
* remote example
  URL: git://example.com/project.git
  Tracked remote branches
    master
    next
    ...
$ git fetch example             # update branches from example
$ git branch -r                 # list all remote branches
```

### 이력 살펴보기

```text
$ gitk                      # visualize and browse history
$ git log                   # list all commits
$ git log src/              # ...modifying src/
$ git log v2.6.15..v2.6.16  # ...in v2.6.16, not in v2.6.15
$ git log master..test      # ...in branch test, not in branch master
$ git log test..master      # ...in branch master, but not in test
$ git log test...master     # ...in one branch, not in both
$ git log -S'foo()'         # ...where difference contain "foo()"
$ git log --since="2 weeks ago"
$ git log -p                # show patches as well
$ git show                  # most recent commit
$ git diff v2.6.15..v2.6.16 # diff between two tagged versions
$ git diff v2.6.15..HEAD    # diff with current head
$ git grep "foo()"          # search working directory for "foo()"
$ git grep "foo()" v2.6.15  # search old tree for "foo()"
$ git show v2.6.15:a.txt    # look at old version of a.txt
```

회귀 검색하기:

```text
$ git bisect start
$ git bisect bad                # current version is bad
$ git bisect good v2.6.13-rc2   # last known good revision
Bisecting: 675 revisions left to test after this
                                # test here, then:
$ git bisect good               # if this revision is good, or
$ git bisect bad                # if this revision is bad.
                                # repeat until done.
```

### 변경하기

누구를 탓해야 하는지 Git이 알게 하기:

```text
$ cat >>~/.gitconfig <<\EOF
[user]
        name = Your Name Comes Here
        email = you@yourdomain.example.com
EOF
```

다음 커밋에 포함할 파일 내용을 선택한 다음 커밋하기:

```text
$ git add a.txt    # updated file
$ git add b.txt    # new file
$ git rm c.txt     # old file
$ git commit
```

또는 한 단계로 커밋을 준비하고 만들기:

```text
$ git commit d.txt # use latest content only of d.txt
$ git commit -a    # use latest content of all tracked files
```

### 병합하기

```text
$ git merge test   # merge branch "test" into the current branch
$ git pull git://example.com/project.git master
                   # fetch and merge in remote branch
$ git pull . test  # equivalent to git merge test
```

### 변경 사항 공유하기

패치 가져오기 또는 내보내기:

```text
$ git format-patch origin..HEAD # format a patch for each commit
                                # in HEAD but not in origin
$ git am mbox # import patches from the mailbox "mbox"
```

다른 Git 저장소의 브랜치를 페치한 다음 현재 브랜치에 병합하기:

```text
$ git pull git://example.com/project.git theirbranch
```

현재 브랜치에 병합하기 전에 페치한 브랜치를 로컬 브랜치에 저장하기:

```text
$ git pull git://example.com/project.git theirbranch:mybranch
```

로컬 브랜치에 커밋을 만든 후 원격 브랜치를 자신의 커밋으로 업데이트하기:

```text
$ git push ssh://example.com/project.git mybranch:theirbranch
```

원격 브랜치와 로컬 브랜치의 이름이 모두 "test"인 경우:

```text
$ git push ssh://example.com/project.git test
```

자주 사용하는 원격 저장소를 위한 축약 버전:

```text
$ git remote add example ssh://example.com/project.git
$ git push example test
```

### 저장소 유지 관리

손상 확인하기:

```text
$ git fsck
```

다시 압축하고 사용하지 않는 찌꺼기 제거하기:

```text
$ git gc
```

## 부록 B: 이 설명서에 대한 참고 사항과 할 일 목록 {#todo}

### 할 일 목록

이 문서는 작성 중입니다.

기본 요구 사항:

- UNIX 명령줄에 대한 기본적인 이해가 있지만 Git에 대한 특별한 지식은 없는 총명한 사람이 처음부터 끝까지 순서대로 읽을 수 있어야 합니다. 필요한 경우 다른 선행 조건은 등장할 때 구체적으로 언급해야 합니다.
- 가능하면 절 제목은 필요 이상의 지식을 요구하지 않는 표현으로, 방법을 설명하는 작업을 명확하게 나타내야 합니다. 예를 들어 "`git am` 명령"보다는 "프로젝트로 패치 가져오기"가 좋습니다

사이에 있는 모든 것을 읽지 않고도 중요한 주제에 도달할 수 있도록 하는 명확한 장 의존성 그래프를 만드는 방법을 생각해 봅니다.

빠진 다른 내용이 있는지 `Documentation/`을 훑어봅니다. 특히 다음을 확인합니다.

- howto 문서
- `technical/`의 일부?
- 훅
- [git(1)](git.md)의 명령 목록

빠진 다른 내용이 있는지 이메일 아카이브를 훑어봅니다

이 설명서가 제공하는 것보다 많은 배경지식을 가정하는 맨페이지가 있는지 훑어봅니다.

좋은 예제를 더 추가합니다. 쿡북 예제로만 이루어진 절을 통째로 두는 것도 좋은 생각일 수 있습니다. "고급 예제" 절을 각 장 끝의 표준 절로 만들면 어떨까요?

적절한 곳에 용어집에 대한 상호 참조를 포함합니다.

CVS, Subversion을 비롯한 다른 버전 관리 시스템과 함께 작업하는 방법과, 일련의 릴리스 타볼을 가져오기만 하는 방법에 대한 절을 추가합니다.

저수준 명령을 사용하고 스크립트를 작성하는 방법에 대한 장을 씁니다.

alternates, clone -reference 등.

저장소 손상 복구에 대한 내용을 더 추가합니다. 참고: <https://lore.kernel.org/git/Pine.LNX.4.64.0702272039540.12485@woody.linux-foundation.org/> <https://lore.kernel.org/git/Pine.LNX.4.64.0702141033400.3604@woody.linux-foundation.org/>
