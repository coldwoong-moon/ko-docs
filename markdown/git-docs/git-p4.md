<!-- 원문: https://git-scm.com/docs/git-p4 | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-p4(1)

## 이름

git-p4 - Perforce 저장소에서 가져오고 Perforce 저장소로 제출하기

## 개요

```text
git p4 clone [<sync-options>] [<clone-options>] <p4-depot-path>…
git p4 sync [<sync-options>] [<p4-depot-path>…]
git p4 rebase
git p4 submit [<submit-options>] [<master-branch-name>]
```

## 설명

이 명령은 Git을 사용하여 p4 저장소와 상호작용하는 방법을 제공합니다.

*git p4 clone*에 p4 디포 경로를 하나 이상 지정하여 기존 p4 저장소에서 새 Git 저장소를 만듭니다. *git p4 sync*로 p4 변경 사항의 새 커밋을 통합합니다. *sync* 명령은 다른 p4 디포 경로의 새 브랜치를 포함하는 데에도 사용합니다. *git p4 submit*을 사용하여 Git 변경 사항을 p4로 다시 제출합니다. *git p4 rebase* 명령은 sync를 수행하고 현재 브랜치를 갱신된 p4 원격 브랜치 위로 리베이스합니다.

## 예제

- 저장소를 클론합니다.

    ```text
    $ git p4 clone //depot/path/project
    ```

- 새로 만든 Git 저장소에서 작업합니다.

    ```text
    $ cd project
    $ vi foo.h
    $ git commit -a -m "edited foo.h"
    ```

- p4의 최근 변경 사항으로 Git 저장소를 갱신하고 그 위에 작업을 리베이스합니다.

    ```text
    $ git p4 rebase
    ```

- 커밋을 p4로 다시 제출합니다.

    ```text
    $ git p4 submit
    ```

## 명령

### 클론

일반적으로 *git p4 clone*은 기존 p4 저장소에서 새 Git 디렉터리를 만드는 데 사용합니다.

```text
$ git p4 clone //depot/path/project
```

이 명령은 다음을 수행합니다.

1. *project*라는 하위 디렉터리에 빈 Git 저장소를 만듭니다.
2. 지정한 p4 디포 경로에서 head 리비전의 전체 내용을 Git 브랜치 *refs/remotes/p4/master*의 단일 커밋으로 가져옵니다.
3. 이 원격에서 로컬 브랜치 *master*를 만들고 체크아웃합니다.

전체 p4 이력을 Git에 재현하려면 디포 경로에 *@all* 수정자를 사용합니다.

```text
$ git p4 clone //depot/path/project@all
```

### 동기화

p4 저장소에서 개발이 계속되면 다음 명령으로 그 변경 사항을 Git 저장소에 포함할 수 있습니다.

```text
$ git p4 sync
```

이 명령은 p4에서 새 변경 사항을 찾아 Git 커밋으로 가져옵니다.

*git p4 sync*를 사용하여 기존 Git 저장소에 P4 저장소를 추가할 수도 있습니다.

```text
$ mkdir repo-git
$ cd repo-git
$ git init
$ git p4 sync //path/in/your/perforce/depot
```

이렇게 하면 지정한 디포를 기존 Git 저장소의 *refs/remotes/p4/master*로 가져옵니다. `--branch` 옵션을 사용하면 p4 내용에 사용할 다른 브랜치를 지정할 수 있습니다.

Git 저장소에 *refs/remotes/origin/p4* 브랜치가 있으면 *git p4 sync*를 실행할 때 이 브랜치를 먼저 페치하고 참조합니다. p4에서 직접 가져오는 것은 Git 원격 저장소에서 변경 사항을 풀하는 것보다 훨씬 느리므로, 여러 개발자가 있는 환경에서 유용할 수 있습니다.

브랜치가 여러 개 있으면 *git p4 sync*를 실행할 때 자동으로 ["브랜치 감지"](#BRANCH_DETECTION) 알고리즘을 사용하여 새 변경 사항을 올바른 브랜치로 나누려고 시도합니다. `--branch` 옵션으로 갱신할 브랜치 하나만 지정하여 이를 재정의할 수 있습니다.

### 리베이스

일반적인 작업 방식은 p4 디포에서 최신 변경 사항을 페치하여 커밋하지 않은 로컬 변경 사항과 병합하는 것입니다. p4 저장소가 모든 코드의 최종 위치인 경우가 많으므로 리베이스 작업 흐름이 적합합니다. 이 명령은 *git p4 sync*에 이어 *git rebase*를 실행하여 로컬 커밋을 갱신된 p4 변경 사항 위로 옮깁니다.

```text
$ git p4 rebase
```

### 제출

Git 저장소의 변경 사항을 p4 저장소로 다시 제출하려면 별도의 p4 클라이언트 작업 공간이 필요합니다. 이는 `P4CLIENT` 환경 변수나 Git 구성 변수 *git-p4.client*로 지정해야 합니다. p4 클라이언트는 반드시 존재해야 하지만, 클라이언트 루트가 아직 없으면 새로 만들어 채웁니다.

현재 Git 브랜치에는 있지만 *p4/master* 브랜치에는 없는 모든 변경 사항을 제출하려면 다음을 사용합니다.

```text
$ git p4 submit
```

현재 브랜치가 아닌 다른 브랜치를 지정하려면 다음을 사용합니다.

```text
$ git p4 submit topicbranch
```

단일 커밋이나 커밋 범위를 지정하려면 다음을 사용합니다.

```text
$ git p4 submit --commit <sha1>
$ git p4 submit --commit <sha1..sha1>
```

업스트림 참조는 일반적으로 *refs/remotes/p4/master*이지만 `--origin=` 명령줄 옵션으로 재정의할 수 있습니다.

p4 변경 사항은 *git p4 submit*을 호출하는 사용자의 이름으로 만들어집니다. `--preserve-user` 옵션을 사용하면 Git 커밋의 작성자에 따라 소유권이 수정됩니다. 이 옵션에는 p4의 관리자 권한이 필요하며, 이 권한은 *p4 protect*로 부여할 수 있습니다.

변경 사항을 제출하는 대신 셸브(shelve)하려면 `--shelve`와 `--update-shelve`를 사용합니다.

```text
$ git p4 submit --shelve
$ git p4 submit --update-shelve 1234 --update-shelve 2345
```

### 언셸브

언셸브는 셸브된 P4 변경 목록(changelist)을 가져와 refs/remotes/p4-unshelved/&lt;changelist&gt; 브랜치에 동등한 git 커밋을 만듭니다.

git 커밋은 현재 origin 리비전(기본값은 HEAD)을 기준으로 만들어집니다. origin을 기반으로 부모 커밋을 만든 다음, 그것을 기반으로 언셸브 커밋을 만듭니다.

origin 리비전은 "--origin" 옵션으로 변경할 수 있습니다.

refs/remotes/p4-unshelved에 대상 브랜치가 이미 있으면 기존 브랜치의 이름이 바뀝니다.

```text
$ git p4 sync
$ git p4 unshelve 12345
$ git show p4-unshelved/12345
<submit more changes via p4 to the same files>
$ git p4 unshelve 12345
<refuses to unshelve until git is in sync with p4 again>
```

## 옵션

### 일반 옵션

clone을 제외한 모든 명령이 이 옵션을 받습니다.

--git-dir &lt;dir&gt;

:   `GIT_DIR` 환경 변수를 설정합니다. [git(1)](git.md)을 참고하세요.

`-v`
`--verbose`

:   더 많은 진행 정보를 제공합니다.

### 동기화 옵션

이 옵션들은 최초의 *clone*뿐 아니라 이후의 *sync* 작업에서도 사용할 수 있습니다.

--branch &lt;ref&gt;

:   refs/remotes/p4/master 대신 &lt;ref&gt;로 변경 사항을 가져옵니다. &lt;ref&gt;가 refs/로 시작하면 그대로 사용합니다. 그렇지 않고 p4/로 시작하지 않으면 그 접두사를 추가합니다.

    기본적으로 refs/로 시작하지 않는 &lt;ref&gt;는 (refs/remotes/ 아래의) 원격 추적 브랜치 이름으로 취급합니다. 이 동작은 --import-local 옵션으로 수정할 수 있습니다.

    기본 &lt;ref&gt;는 "master"입니다.

    다음 예시는 새 원격 "p4/proj2"를 기존 Git 저장소로 가져옵니다.

    ```text
        $ git init
        $ git p4 sync --branch=refs/remotes/p4/proj2 //depot/proj2
    ```

`--detect-branches`

:   브랜치 감지 알고리즘을 사용하여 p4에서 새 경로를 찾습니다. 이 알고리즘은 아래의 ["브랜치 감지"](#BRANCH_DETECTION)에 설명되어 있습니다.

--changesfile &lt;file&gt;

:   *file*에 한 줄에 하나씩 나열된 p4 변경 번호만 정확히 가져옵니다. 보통 *git p4*는 현재 p4 저장소 상태를 검사하여 가져와야 할 변경 사항을 감지합니다.

`--silent`

:   진행 정보를 출력하지 않습니다.

`--detect-labels`

:   디포 경로와 연관된 레이블을 p4에 조회하여 Git에 태그로 추가합니다. 새 변경 목록과 연관된 레이블만 가져오므로 유용성이 제한적입니다. 사용 중단되었습니다.

`--import-labels`

:   p4의 레이블을 Git으로 가져옵니다.

`--import-local`

:   기본적으로 p4 브랜치는 *refs/remotes/p4/*에 저장되며, [git-branch(1)](git-branch.md)와 다른 명령은 이를 원격 추적 브랜치로 취급합니다. 이 옵션을 사용하면 대신 p4 브랜치를 *refs/heads/p4/*에 넣습니다. 이후 동기화 작업에서 refs/heads에 있는 p4 브랜치를 찾을 수 있도록 `--import-local`을 함께 지정해야 합니다.

--max-changes &lt;n&gt;

:   지정한 리비전 지정자에 포함된 변경 사항의 전체 범위가 아니라 최대 *n*개의 변경 사항만 가져옵니다. 일반적으로 리비전 지정자로 *@all*을 사용하되 *--max-changes 1000*을 사용하여 전체 리비전 이력 대신 최근 1000개의 리비전만 가져옵니다.

--changes-block-size &lt;n&gt;

:   *@all* 같은 리비전 지정자를 구체적인 변경 번호의 목록으로 변환할 때 사용할 내부 블록 크기입니다. 변환할 전체 변경 목록을 찾기 위해 *p4 changes*를 한 번 호출하는 대신 *p4 changes -m*을 연속으로 호출하며, 각 호출은 지정한 크기의 변경 블록 하나를 요청합니다. 기본 블록 크기는 500이며 보통 적절합니다.

`--keep-path`

:   기본적으로 p4 디포 경로의 파일 이름을 Git에 대응시킬 때 디포 경로 전체를 제거합니다. 이 옵션을 사용하면 전체 p4 디포 경로가 Git에 유지됩니다. 예를 들어 *//depot/main/foo/bar.c* 경로를 *//depot/main/*에서 가져오면 *foo/bar.c*가 됩니다. `--keep-path`를 사용하면 Git 경로는 *depot/main/foo/bar.c*가 됩니다.

`--use-client-spec`

:   클라이언트 명세를 사용하여 p4에서 관심 있는 파일의 목록을 찾습니다. 아래의 ["클라이언트 명세"](#CLIENT_SPEC) 절을 참고하세요.

-/ &lt;path&gt;

:   클론하거나 동기화할 때 선택한 디포 경로를 제외합니다.

### 클론 옵션

이 옵션들은 위에서 설명한 *sync* 옵션과 함께 최초의 *clone*에서 사용할 수 있습니다.

--destination &lt;directory&gt;

:   Git 저장소를 만들 위치입니다. 지정하지 않으면 p4 디포 경로의 마지막 구성 요소를 사용하여 새 디렉터리를 만듭니다.

`--bare`

:   베어 클론을 수행합니다. [git-clone(1)](git-clone.md)을 참고하세요.

### 제출 옵션

이 옵션들은 *git p4 submit*의 동작을 수정하는 데 사용할 수 있습니다.

--origin &lt;commit&gt;

:   p4로 제출할 커밋을 식별하는 기준이 되는 업스트림 위치입니다. 기본값은 `HEAD`에서 도달 가능한 가장 최근의 p4 커밋입니다.

`-M`

:   이름 변경을 감지합니다. [git-diff(1)](git-diff.md)를 참고하세요. 이름 변경은 p4에서 명시적인 *move* 작업으로 표현됩니다. 복사를 감지하는 대응 옵션은 없지만, 이동과 복사 모두에 대한 변수가 있습니다.

`--preserve-user`

:   p4로 제출하기 전에 p4 변경 사항의 작성자를 다시 지정합니다. 이 옵션에는 p4 관리자 권한이 필요합니다.

`--export-labels`

:   Git의 태그를 p4 레이블로 내보냅니다. Git에서 찾은 태그는 perforce 작업 디렉터리에 적용됩니다.

`-n`
`--dry-run`

:   p4로 제출될 커밋만 표시하고, Git이나 p4의 상태는 변경하지 않습니다.

`--prepare-p4-only`

:   일반적인 제출 작업처럼 p4에서 파일을 열고, 추가하고, 삭제하면서 커밋을 p4 작업 공간에 적용합니다. 최종 "p4 submit"은 실행하지 않고, 대신 수동으로 제출하거나 되돌리는 방법에 대한 메시지를 출력합니다. 이 옵션은 항상 첫 번째(가장 오래된) 커밋 다음에 멈춥니다. Git 태그는 p4로 내보내지 않습니다.

`--shelve`

:   제출하는 대신 일련의 셸브된 변경 목록을 만듭니다. 각 셸브를 만든 뒤 관련 파일을 되돌리거나 삭제합니다. 대기 중인 커밋이 여러 개이면 셸브도 여러 개 만들어집니다.

--update-shelve CHANGELIST

:   이 커밋으로 기존의 셸브된 변경 목록을 갱신합니다. --shelve도 적용됩니다. 셸브된 변경 목록이 여러 개이면 반복하여 지정합니다.

`--conflict=(ask|skip|quit)`

:   커밋을 p4에 적용할 때 충돌이 발생할 수 있습니다. 이때 기본 동작("ask")은 이 커밋을 건너뛰고 계속할지 아니면 종료할지 묻는 것입니다. 이 옵션을 사용하면 묻지 않고 충돌하는 커밋을 자동으로 건너뛰거나 커밋 적용 시도를 종료할 수 있습니다.

--branch &lt;branch&gt;

:   제출한 뒤 기본값인 p4/master 대신 지정한 이름의 브랜치를 동기화합니다. 자세한 내용은 위의 "동기화 옵션" 절을 참고하세요.

--commit (&lt;sha1&gt;|&lt;sha1&gt;..&lt;sha1&gt;)

:   현재 Git 브랜치에 있는 변경 사항의 전체 목록 대신 지정한 커밋이나 커밋 범위만 제출합니다.

`--disable-rebase`

:   모든 커밋이 성공적으로 제출된 뒤의 자동 리베이스를 비활성화합니다. git-p4.disableRebase로도 설정할 수 있습니다.

`--disable-p4sync`

:   커밋을 제출한 뒤 Perforce에서 p4/master를 자동으로 동기화하는 동작을 비활성화합니다. --disable-rebase도 적용됩니다. git-p4.disableP4Sync로도 설정할 수 있습니다. 가능하면 origin/master와의 동기화는 계속 진행됩니다.

## 제출용 훅

### p4-pre-submit

`p4-pre-submit` 훅은 존재하고 실행 가능하면 실행됩니다. 이 훅은 매개변수를 받지 않으며 표준 입력에서도 아무것도 받지 않습니다. 이 스크립트가 0이 아닌 상태로 종료하면 `git-p4 submit`이 실행되지 않습니다. `--no-verify` 명령줄 옵션으로 건너뛸 수 있습니다.

한 가지 사용 시나리오는 이 훅에서 단위 테스트를 실행하는 것입니다.

### p4-prepare-changelist

`p4-prepare-changelist` 훅은 기본 변경 목록 메시지를 준비한 직후, 편집기를 시작하기 전에 실행됩니다. 변경 목록 텍스트가 담긴 파일의 이름을 매개변수로 하나 받습니다. 스크립트가 0이 아닌 상태로 종료하면 과정이 중단됩니다.

이 훅의 목적은 메시지 파일을 제자리에서 편집하는 것이며, `--no-verify` 옵션으로 억제되지 않습니다. 이 훅은 `--prepare-p4-only`가 설정된 경우에도 호출됩니다.

### p4-changelist

`p4-changelist` 훅은 사용자가 변경 목록 메시지를 편집한 뒤 실행됩니다. `--no-verify` 옵션으로 건너뛸 수 있습니다. 제안된 변경 목록 텍스트가 담긴 파일의 이름을 매개변수로 하나 받습니다. 0이 아닌 상태로 종료하면 명령이 중단됩니다.

이 훅은 변경 목록 파일을 편집할 수 있으며, 텍스트를 프로젝트의 표준 형식으로 정규화하는 데 사용할 수 있습니다. 메시지 파일을 검사한 뒤 제출을 거부하는 데에도 사용할 수 있습니다.

### p4-post-changelist

`p4-post-changelist` 훅은 P4에서 제출이 성공적으로 이루어진 뒤 호출됩니다. 매개변수를 받지 않으며, 주로 알림을 위한 것으로 git p4 submit 동작의 결과에 영향을 줄 수 없습니다.

### 리베이스 옵션

이 옵션들은 *git p4 rebase*의 동작을 수정하는 데 사용할 수 있습니다.

`--import-labels`

:   p4 레이블을 가져옵니다.

### 언셸브 옵션

`--origin`

:   셸브된 P4 변경 목록을 비교할 대상 git refspec을 설정합니다. 기본값은 p4/master입니다.

## 디포 경로 구문

*git p4 sync*와 *git p4 clone*의 p4 디포 경로 인수는 공백으로 구분된 하나 이상의 p4 디포 경로일 수 있으며, 끝에 선택적으로 p4 리비전 지정자를 붙일 수 있습니다.

"//depot/my/project"

:   해당 트리 아래의 *#head* 변경에 있는 모든 파일을 커밋 하나로 가져옵니다.

"//depot/my/project@all"

:   해당 디포 경로의 이력에 있는 변경마다 커밋을 하나씩 가져옵니다.

"//depot/my/project@1,6"

:   변경 1부터 6까지만 가져옵니다.

"//depot/proj1@all //depot/proj2@all"

:   지정한 두 디포 경로의 모든 변경 사항을 하나의 저장소로 가져옵니다. 이 디렉터리들 아래의 파일만 포함됩니다. Git에 "proj1"과 "proj2" 각각의 하위 디렉터리가 만들어지지는 않습니다. 디포 경로를 둘 이상 지정할 때는 `--destination` 옵션을 사용해야 합니다. 리비전 지정자는 각 디포 경로에 똑같이 지정해야 합니다. 디포 경로에 이름이 같은 파일이 있으면, 가장 최근에 갱신된 버전의 파일이 있는 경로의 것이 Git에 나타납니다.

p4 리비전 지정자의 전체 구문은 *p4 help revisions*를 참고하세요.

## 클라이언트 명세 {#CLIENT_SPEC}

p4 클라이언트 명세는 *p4 client* 명령으로 관리하며, 여러 필드 중 디포가 클라이언트 저장소에 어떻게 대응하는지 지정하는 View를 포함합니다. *clone*과 *sync* 명령은 `--use-client-spec` 옵션을 지정하거나 useClientSpec 변수가 true일 때 클라이언트 명세를 참조할 수 있습니다. *git p4 clone*을 실행하면 저장소 구성 파일에 useClientSpec 변수가 자동으로 설정됩니다. 이렇게 하면 이후 *git p4 submit* 명령이 올바르게 동작합니다. submit 명령은 이 변수만 확인하며 해당 명령줄 옵션이 없습니다.

p4 뷰의 전체 구문은 *p4 help views*에 문서화되어 있습니다. *git p4*는 뷰 구문의 일부만 알고 있습니다. 여러 줄 매핑, *+*를 사용한 오버레이, *-*를 사용한 제외, 공백을 감싸는 큰따옴표를 이해합니다. 사용할 수 있는 와일드카드 중 *git p4*는 *…*만 처리하며, 그것도 경로 끝에 있을 때만 처리합니다. 처리할 수 없는 와일드카드를 만나면 *git p4*가 이를 알립니다.

오버랩 매핑의 구현에는 버그가 있습니다. 여러 디포 경로가 오버레이를 통해 저장소의 같은 위치에 대응하면 *git p4*가 잘못된 것을 선택할 수 있습니다. *git p4* 전용 클라이언트 명세를 따로 두지 않고는 이 문제를 해결하기 어렵습니다.

클라이언트의 이름은 여러 방법으로 *git p4*에 지정할 수 있습니다. *git-p4.client* 변수가 존재하면 이것이 우선합니다. 그렇지 않으면 클라이언트를 결정하는 일반적인 p4 메커니즘, 즉 환경 변수 `P4CLIENT`, `P4CONFIG`가 참조하는 파일, 또는 로컬 호스트 이름을 사용합니다.

## 브랜치 감지 {#BRANCH_DETECTION}

P4에는 Git과 같은 브랜치 개념이 없습니다. 대신 p4는 내용을 디렉터리 트리로 구성하며, 관례에 따라 서로 다른 논리적 브랜치가 트리의 서로 다른 위치에 있습니다. *p4 branch* 명령은 트리의 서로 다른 영역 사이의 매핑을 관리하고 관련된 내용을 나타내는 데 사용합니다. *git p4*는 이러한 매핑을 사용하여 브랜치 관계를 판단할 수 있습니다.

관심 있는 모든 브랜치가 하나의 디포 경로의 하위 디렉터리로 존재하는 저장소라면, 클론하거나 동기화할 때 `--detect-branches`를 사용하여 *git p4*가 p4의 하위 디렉터리를 자동으로 찾아 Git의 브랜치로 생성하게 할 수 있습니다.

예를 들어 P4 저장소 구조가 다음과 같고

```text
//depot/main/...
//depot/branch1/...
```

"p4 branch -o branch1"이 다음과 같은 View 줄을 표시한다면

```text
//depot/main/... //depot/branch1/...
```

다음 *git p4 clone* 명령은

```text
git p4 clone --detect-branches //depot@all
```

*refs/remotes/p4/* 안에 //depot/main에 대한 *master* 브랜치와 //depot/branch1에 대한 *depot/branch1* 브랜치를 각각 별도로 생성합니다.

그러나 p4에서 브랜치처럼 사용하기 위해 반드시 p4에 브랜치를 만들어야 하는 것은 아닙니다. 브랜치 관계를 자동으로 추론하기는 어려우므로, Git 구성 설정 *git-p4.branchList*를 사용하여 브랜치 관계를 명시적으로 나타낼 수 있습니다. 이 설정은 단순한 p4 브랜치 명세처럼 "source:destination" 쌍의 목록이며, "source"와 "destination"은 p4 저장소의 경로 요소입니다. 위의 예시는 p4 브랜치의 존재에 의존했습니다. p4 브랜치가 없어도 다음과 같이 하면 같은 결과를 얻습니다.

```text
git init depot
cd depot
git config git-p4.branchList main:branch1
git p4 clone --detect-branches //depot@all .
```

## 성능

*git p4*가 사용하는 fast-import 메커니즘은 *git p4 sync*를 호출할 때마다 팩 파일을 하나씩 만듭니다. 보통 Git 가비지 압축([git-gc(1)](git-gc.md))이 이를 더 적은 수의 팩 파일로 자동 압축하지만, *git repack -adf*를 명시적으로 호출하면 성능이 향상될 수 있습니다.

## 구성 변수

다음 구성 설정을 사용하여 *git p4*의 동작을 수정할 수 있습니다. 모두 *git-p4* 섹션에 있습니다.

### 일반 변수

git-p4.user

:   모든 p4 명령에 *-u &lt;user&gt;* 옵션으로 지정할 사용자입니다. 대신 환경 변수 `P4USER`를 사용할 수 있습니다.

git-p4.password

:   모든 p4 명령에 *-P &lt;password&gt;* 옵션으로 지정할 비밀번호입니다. 대신 환경 변수 `P4PASS`를 사용할 수 있습니다.

git-p4.port

:   모든 p4 명령에 *-p &lt;port&gt;* 옵션으로 지정할 포트입니다. 대신 환경 변수 `P4PORT`를 사용할 수 있습니다.

git-p4.host

:   모든 p4 명령에 *-h &lt;host&gt;* 옵션으로 지정할 호스트입니다. 대신 환경 변수 `P4HOST`를 사용할 수 있습니다.

git-p4.client

:   클라이언트 명세를 포함하여 모든 p4 명령에 *-c &lt;client&gt;* 옵션으로 지정할 클라이언트입니다.

git-p4.retries

:   네트워크 타임아웃이 발생했을 때 p4 명령(특히 *p4 sync*)을 재시도할 횟수를 지정합니다. 기본값은 3입니다. 재시도를 비활성화하거나 사용하는 p4 버전이 재시도를 지원하지 않으면(2012.2 이전) 값을 0으로 설정하세요.

### 클론 및 동기화 변수

git-p4.syncFromOrigin

:   다른 Git 저장소에서 커밋을 가져오는 것이 p4에서 가져오는 것보다 훨씬 빠르므로, Git 원격 저장소에서 먼저 p4 변경 사항을 찾는 메커니즘이 있습니다. *refs/remote/origin/p4* 아래에 브랜치가 있으면 p4에서 동기화할 때 이를 페치하여 사용합니다. 이 동작을 비활성화하려면 이 변수를 *false*로 설정할 수 있습니다.

git-p4.branchUser

:   브랜치 감지의 한 단계에서는 p4 브랜치를 살펴보고 가져올 새 브랜치를 찾습니다. 기본적으로 모든 브랜치를 검사합니다. 이 옵션은 검색 대상을 변수에 지정한 단일 사용자가 소유한 브랜치로만 제한합니다.

git-p4.branchList

:   브랜치 감지가 활성화되었을 때 가져올 브랜치의 목록입니다. 각 항목은 콜론(:)으로 구분된 브랜치 이름의 쌍이어야 합니다. 다음 예시는 branchA와 branchB가 모두 main에서 만들어졌다고 선언합니다.

    ```text
    git config       git-p4.branchList main:branchA
    git config --add git-p4.branchList main:branchB
    ```

git-p4.ignoredP4Labels

:   무시할 p4 레이블의 목록입니다. 가져올 수 없는 레이블이 발견되면 자동으로 만들어집니다.

git-p4.importLabels

:   --import-labels와 마찬가지로 p4 레이블을 git으로 가져옵니다.

git-p4.labelImportRegexp

:   이 정규 표현식과 일치하는 p4 레이블만 가져옵니다. 기본값은 *[a-zA-Z0-9\_\\-.]+$*입니다.

git-p4.useClientSpec

:   p4 클라이언트 명세를 사용하여 관심 있는 p4 디포 경로를 식별하도록 지정합니다. `--use-client-spec` 옵션을 지정하는 것과 같습니다. 위의 ["클라이언트 명세"](#CLIENT_SPEC) 절을 참고하세요. 이 변수는 불리언이며 p4 클라이언트의 이름이 아닙니다.

git-p4.pathEncoding

:   Perforce는 경로를 만든 OS에서 주어진 경로 인코딩을 그대로 유지합니다. Git은 경로가 UTF-8로 인코딩되어 있을 것으로 기대합니다. 이 구성을 사용하여 Perforce가 경로에 어떤 인코딩을 사용했는지 git-p4에 알려 줍니다. 이 인코딩은 경로를 UTF-8로 변환하는 데 사용됩니다. 예를 들어 Windows의 Perforce는 경로 이름을 인코딩하는 데 "cp1252"를 자주 사용합니다. 이 옵션을 p4 clone 요청에 전달하면 결과로 만들어지는 새 git 저장소에 유지됩니다.

git-p4.metadataDecodingStrategy

:   Perforce는 변경 목록 설명과 사용자 전체 이름의 인코딩을 해당 OS의 클라이언트가 저장한 그대로 유지합니다. p4v 클라이언트는 OS 로컬 인코딩을 사용하므로, 서로 다른 사용자가 같은 디포에 서로 다른 인코딩으로 변경 목록 설명이나 사용자 전체 이름을 저장하게 될 수 있습니다. Git은 커밋 메시지와 작성자 이름의 일관되지 않거나 잘못된 인코딩을 허용하지만, utf-8로 지정되어 있을 것으로 기대합니다. git-p4는 Perforce의 인코딩 불확실성을 처리하기 위해 세 가지 디코딩 전략을 사용할 수 있습니다. *passthrough*는 원래 바이트를 Perforce에서 git으로 그대로 전달하며, Perforce 데이터가 utf-8이 아닌 다른 것으로 인코딩되어 있으면 사용할 수는 있지만 잘못 인코딩된 데이터를 만듭니다. *strict*는 Perforce 데이터가 utf-8로 인코딩되어 있을 것으로 기대하며, 그렇지 않으면 가져오기에 실패합니다. *fallback*은 데이터를 utf-8로 해석하려고 시도하고, 안 되면 보조 인코딩(기본값은 일반적인 windows 인코딩인 *cp-1252*)을 대신 사용하며, 대체 인코딩으로도 디코딩에 실패하면 상위 범위 바이트를 이스케이프합니다. 기본 전략은 python2에서는 역사적인 이유로 *passthrough*이고, python3에서는 *fallback*입니다. *strict*를 선택했는데 디코딩에 실패하면 오류 메시지는 해결 방법으로 이 구성 매개변수를 변경할 것을 제안합니다. 이 옵션을 p4 clone 요청에 전달하면 결과로 만들어지는 새 git 저장소에 유지됩니다.

git-p4.metadataFallbackEncoding

:   *fallback* 전략(git-p4.metadataDecodingStrategy 참고)으로 Perforce 작성자 이름과 변경 목록 설명을 디코딩할 때 사용할 대체 인코딩을 지정합니다. 대체 인코딩은 utf-8로 디코딩하는 데 실패한 경우에만 사용됩니다. 이 옵션의 기본값은 일반적인 windows 인코딩인 cp1252입니다. 이 옵션을 p4 clone 요청에 전달하면 결과로 만들어지는 새 git 저장소에 유지됩니다.

git-p4.largeFileSystem

:   큰 (바이너리) 파일에 사용할 시스템을 지정합니다. 대용량 파일 시스템은 *git p4 submit* 명령을 지원하지 않는다는 점에 유의하세요. 현재는 Git LFS만 구현되어 있습니다(자세한 내용은 <https://git-lfs.github.com/> 참고). 이 옵션을 사용하려면 Git LFS 명령줄 확장을 다운로드하여 설치하고 다음과 같이 구성하세요.

    ```text
    git config       git-p4.largeFileSystem GitLFS
    ```

git-p4.largeFileExtensions

:   목록에 있는 파일 확장자와 일치하는 모든 파일은 대용량 파일 시스템으로 처리됩니다. 확장자 앞에 *.*을 붙이지 마세요.

git-p4.largeFileThreshold

:   압축되지 않은 크기가 임계값을 초과하는 모든 파일은 대용량 파일 시스템으로 처리됩니다. 기본적으로 임계값은 바이트 단위로 정의됩니다. 단위를 바꾸려면 접미사 k, m, g를 추가합니다.

git-p4.largeFileCompressedThreshold

:   압축된 크기가 임계값을 초과하는 모든 파일은 대용량 파일 시스템으로 처리됩니다. 이 옵션은 클론/동기화 과정을 느리게 할 수 있습니다. 기본적으로 임계값은 바이트 단위로 정의됩니다. 단위를 바꾸려면 접미사 k, m, g를 추가합니다.

git-p4.largeFilePush

:   큰 파일을 서버로 자동 푸시할지 정의하는 불리언 변수입니다.

git-p4.keepEmptyCommits

:   이 불리언 옵션을 true로 설정하면 제외된 파일만 포함하는 변경 목록을 빈 커밋으로 가져옵니다.

git-p4.mapUser

:   P4 사용자를 Git의 이름과 이메일 주소에 대응시킵니다. 매핑을 만들려면 다음 형식의 문자열을 사용합니다.

    ```text
    git config --add git-p4.mapUser "p4user = First Last <mail@address.com>"
    ```

    매핑은 P4의 모든 사용자 정보를 재정의합니다. 여러 P4 사용자에 대한 매핑을 정의할 수 있습니다.

### 제출 변수

git-p4.detectRenames

:   이름 변경을 감지합니다. [git-diff(1)](git-diff.md)를 참고하세요. true, false, 또는 *git diff -M*이 기대하는 점수를 사용할 수 있습니다.

git-p4.detectCopies

:   복사를 감지합니다. [git-diff(1)](git-diff.md)를 참고하세요. true, false, 또는 *git diff -C*가 기대하는 점수를 사용할 수 있습니다.

git-p4.detectCopiesHarder

:   복사를 더 철저하게 감지합니다. [git-diff(1)](git-diff.md)를 참고하세요. 불리언입니다.

git-p4.preserveUser

:   제출할 때 누가 *git p4 submit*을 호출하는지와 관계없이 Git 작성자를 반영하도록 변경 사항의 작성자를 다시 지정합니다.

git-p4.allowMissingP4Users

:   *preserveUser*가 true일 때 *git p4*는 보통 p4 사용자 맵에서 작성자를 찾을 수 없으면 종료합니다. 이 설정을 사용하면 그와 관계없이 변경 사항을 제출합니다.

git-p4.skipSubmitEdit

:   제출 과정에서는 각 p4 변경 사항을 제출하기 전에 편집기를 호출합니다. 그러나 이 설정이 true이면 편집 단계를 건너뜁니다.

git-p4.skipSubmitEditCheck

:   p4 변경 메시지를 편집한 뒤 *git p4*는 파일 수정 시각을 확인하여 설명이 실제로 변경되었는지 확인합니다. 이 옵션은 그 검사를 비활성화합니다.

git-p4.allowSubmit

:   기본적으로 어떤 브랜치든 *git p4 submit* 작업의 소스로 사용할 수 있습니다. 이 구성 변수를 설정하면 지정한 이름의 브랜치만 제출 소스로 사용할 수 있습니다. 브랜치 이름은 ("refs/heads/"가 없는) 짧은 이름이어야 하며, 공백 없이 쉼표(",")로 구분해야 합니다.

git-p4.skipUserNameCheck

:   *git p4 submit*을 실행하는 사용자가 p4 사용자 맵에 없으면 *git p4*는 종료합니다. 이 옵션을 사용하면 그와 관계없이 제출을 강제할 수 있습니다.

git-p4.attemptRCSCleanup

:   활성화하면 *git p4 submit*이 RCS 키워드($Header$ 등)를 정리하려고 시도합니다. 그렇지 않으면 이러한 키워드가 병합 충돌을 일으켜 제출이 진행되지 못합니다. 이 옵션은 현재 실험적인 것으로 간주해야 합니다.

git-p4.exportLabels

:   --export-labels와 마찬가지로 Git 태그를 p4 레이블로 내보냅니다.

git-p4.labelExportRegexp

:   이 정규 표현식과 일치하는 p4 레이블만 내보냅니다. 기본값은 *[a-zA-Z0-9\_\\-.]+$*입니다.

git-p4.conflict

:   --conflict와 마찬가지로 p4와의 충돌이 발견되었을 때의 제출 동작을 지정합니다. 기본 동작은 *ask*입니다.

git-p4.disableRebase

:   제출한 뒤 트리를 p4/master에 대해 리베이스하지 않습니다.

git-p4.disableP4Sync

:   제출한 뒤 p4/master를 Perforce와 동기화하지 않습니다. git-p4.disableRebase도 적용됩니다.

## 구현 세부 사항

- p4의 변경 집합은 Git fast-import를 사용하여 가져옵니다.
- 클론이나 동기화에는 p4 클라이언트가 필요하지 않습니다. 파일 내용은 *p4 print*를 사용하여 수집합니다.
- 제출에는 p4 클라이언트가 필요하며, 이는 Git 저장소와 같은 위치에 있지 않습니다. 패치는 한 번에 하나씩 이 p4 클라이언트에 적용되어 거기에서 제출됩니다.
- *git p4*가 가져온 각 커밋에는 로그 메시지 끝에 p4 디포 위치와 변경 번호를 나타내는 줄이 있습니다. 이후의 *git p4 sync* 작업은 이 줄을 사용하여 어떤 p4 변경 사항이 새로운 것인지 파악합니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
