<!-- 원문: https://git-scm.com/docs/giteveryday | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# giteveryday(7)

## 이름

giteveryday - 일상적인 Git을 위한 유용한 최소 명령 모음

## 설명

일상적인 Git에 유용한 소수의 명령을 설명하기 위해, Git 사용자를 크게 네 범주로 나눌 수 있습니다.

- [개인 개발자(단독)](#STANDALONE) 명령은 혼자 작업하는 사람을 포함하여 커밋하는 모든 사람에게 필수적입니다.
- 다른 사람과 함께 작업한다면 [개인 개발자(참여자)](#PARTICIPANT) 절에 나열된 명령도 필요합니다.
- [통합 담당자](#INTEGRATOR) 역할을 하는 사람은 위의 명령 외에 몇 가지 명령을 더 배워야 합니다.
- [저장소 관리](#ADMINISTRATION) 명령은 Git 저장소의 관리와 유지를 책임지는 시스템 관리자를 위한 것입니다.

## 개인 개발자(단독)<a id="STANDALONE"></a>

단독으로 작업하는 개인 개발자는 다른 사람과 패치를 주고받지 않고 단일 저장소에서 혼자 작업하며, 다음 명령을 사용합니다.

- [git-init(1)](git-init.md): 새 저장소를 만듭니다.
- [git-log(1)](git-log.md): 무슨 일이 있었는지 확인합니다.
- [git-switch(1)](git-switch.md)와 [git-branch(1)](git-branch.md): 브랜치를 전환합니다.
- [git-add(1)](git-add.md): 인덱스 파일을 관리합니다.
- [git-diff(1)](git-diff.md)와 [git-status(1)](git-status.md): 현재 무엇을 하던 중인지 확인합니다.
- [git-commit(1)](git-commit.md): 현재 브랜치를 전진시킵니다.
- [git-restore(1)](git-restore.md): 변경 사항을 되돌립니다.
- [git-merge(1)](git-merge.md): 로컬 브랜치 간에 병합합니다.
- [git-rebase(1)](git-rebase.md): 토픽 브랜치를 유지 관리합니다.
- [git-tag(1)](git-tag.md): 알려진 지점을 표시합니다.

### 예제

tarball을 새 저장소의 출발점으로 사용하기.

:   <span></span>

    ```text
    $ tar zxf frotz.tar.gz
    $ cd frotz
    $ git init
    $ git add . (1)
    $ git commit -m "import of frotz source tree."
    $ git tag v2.43 (2)
    ```

    1. 현재 디렉터리 아래의 모든 것을 추가합니다.
    2. 주석이 없는 경량 태그를 만듭니다.

토픽 브랜치를 만들어 개발하기.

:   <span></span>

    ```text
    $ git switch -c alsa-audio (1)
    $ edit/compile/test
    $ git restore curses/ux_audio_oss.c (2)
    $ git add curses/ux_audio_alsa.c (3)
    $ edit/compile/test
    $ git diff HEAD (4)
    $ git commit -a -s (5)
    $ edit/compile/test
    $ git diff HEAD^ (6)
    $ git commit -a --amend (7)
    $ git switch master (8)
    $ git merge alsa-audio (9)
    $ git log --since='3 days ago' (10)
    $ git log v2.43.. curses/ (11)
    ```

    1. 새 토픽 브랜치를 만듭니다.
    2. `curses/ux_audio_oss.c`의 잘못된 변경 사항을 되돌립니다.
    3. 새 파일을 추가했다면 Git에 알려야 합니다. 제거와 수정은 나중에 `git commit -a`를 하면 감지됩니다.
    4. 어떤 변경 사항을 커밋하는지 확인합니다.
    5. 테스트한 대로 모든 것을 sign-off와 함께 커밋합니다.
    6. 이전 커밋을 포함한 모든 변경 사항을 살펴봅니다.
    7. 원래 메시지를 사용하여 새 변경 사항을 모두 추가하면서 이전 커밋을 수정합니다.
    8. master 브랜치로 전환합니다.
    9. 토픽 브랜치를 master 브랜치로 병합합니다.
    10. 커밋 로그를 검토합니다. 출력을 제한하는 다른 형식을 결합할 수 있으며 `-10`(최대 10개 커밋 표시), `--until=2005-12-10` 등이 있습니다.
    11. `v2.43` 태그 이후 `curses/` 디렉터리의 내용을 건드리는 변경 사항만 봅니다.

## 개인 개발자(참여자)<a id="PARTICIPANT"></a>

그룹 프로젝트에 참여자로 일하는 개발자는 다른 사람과 소통하는 방법을 배워야 하며, 단독 개발자에게 필요한 명령 외에 다음 명령을 사용합니다.

- [git-clone(1)](git-clone.md): 업스트림에서 클론하여 로컬 저장소를 준비합니다.
- [git-pull(1)](git-pull.md)과 [git-fetch(1)](git-fetch.md): "origin"에서 가져와 업스트림과 최신 상태를 유지합니다.
- [git-push(1)](git-push.md): CVS 방식의 공유 저장소 워크플로를 채택한 경우 공유 저장소로 푸시합니다.
- [git-format-patch(1)](git-format-patch.md): 리눅스 커널 방식의 공개 포럼 워크플로를 채택한 경우 이메일 제출을 준비합니다.
- [git-send-email(1)](git-send-email.md): MUA에 의한 손상 없이 이메일 제출물을 보냅니다.
- [git-request-pull(1)](git-request-pull.md): 업스트림이 풀할 변경 사항의 요약을 만듭니다.

### 예제

업스트림을 클론하여 작업하고 변경 사항을 업스트림에 전달하기.

:   <span></span>

    ```text
    $ git clone git://git.kernel.org/pub/scm/.../torvalds/linux-2.6 my2.6
    $ cd my2.6
    $ git switch -c mine master (1)
    $ edit/compile/test; git commit -a -s (2)
    $ git format-patch master (3)
    $ git send-email --to="person <email@example.com>" 00*.patch (4)
    $ git switch master (5)
    $ git pull (6)
    $ git log -p ORIG_HEAD.. arch/i386 include/asm-i386 (7)
    $ git ls-remote --heads http://git.kernel.org/.../jgarzik/libata-dev.git (8)
    $ git pull git://git.kernel.org/pub/.../jgarzik/libata-dev.git ALL (9)
    $ git reset --hard ORIG_HEAD (10)
    $ git gc (11)
    ```

    1. master에서 새 브랜치 `mine`을 체크아웃합니다.
    2. 필요한 만큼 반복합니다.
    3. master를 기준으로 브랜치에서 패치를 추출하고,
    4. 이메일로 보냅니다.
    5. `master`로 돌아와 새로운 내용을 볼 준비를 합니다
    6. `git pull`은 기본적으로 `origin`에서 페치해 현재 브랜치에 병합합니다.
    7. 풀한 직후, 마지막으로 확인한 이후 업스트림에서 이루어진 변경 사항을 관심 있는 영역에 한해 살펴봅니다.
    8. 외부 저장소의 브랜치 이름을 확인합니다(모르는 경우).
    9. 특정 저장소의 특정 브랜치 `ALL`에서 페치해 병합합니다.
    10. 풀을 되돌립니다.
    11. 되돌린 풀에서 남은 객체를 가비지 컬렉션합니다.

다른 저장소로 푸시하기.

:   <span></span>

    ```text
    satellite$ git clone mothership:frotz frotz (1)
    satellite$ cd frotz
    satellite$ git config --get-regexp '^(remote|branch)\.' (2)
    remote.origin.url mothership:frotz
    remote.origin.fetch refs/heads/*:refs/remotes/origin/*
    branch.master.remote origin
    branch.master.merge refs/heads/master
    satellite$ git config remote.origin.push \
               +refs/heads/*:refs/remotes/satellite/* (3)
    satellite$ edit/compile/test/commit
    satellite$ git push origin (4)

    mothership$ cd frotz
    mothership$ git switch master
    mothership$ git merge satellite/master (5)
    ```

    1. mothership 컴퓨터의 홈 디렉터리 아래에 frotz 저장소가 있습니다. 거기서 클론하여 satellite 컴퓨터에 저장소를 시작합니다.
    2. 클론은 기본적으로 이런 구성 변수를 설정합니다. `git pull`이 mothership 컴퓨터의 브랜치를 페치하여 로컬 `remotes/origin/*` 원격 추적 브랜치에 저장하도록 합니다.
    3. `git push`가 모든 로컬 브랜치를 mothership 컴퓨터의 해당 브랜치로 푸시하도록 합니다.
    4. 푸시하면 모든 작업이 mothership 컴퓨터의 `remotes/satellite/*` 원격 추적 브랜치에 보관됩니다. 이를 백업 방법으로 사용할 수 있습니다. 마찬가지로 mothership이 이쪽에서 "페치"한 것처럼 할 수 있습니다(한쪽에서만 접근할 수 있을 때 유용함).
    5. mothership 컴퓨터에서, satellite 컴퓨터에서 한 작업을 master 브랜치로 병합합니다.

특정 태그에서 브랜치 만들기.

:   <span></span>

    ```text
    $ git switch -c private2.6.14 v2.6.14 (1)
    $ edit/compile/test; git commit -a
    $ git checkout master
    $ git cherry-pick v2.6.14..private2.6.14 (2)
    ```

    1. 잘 알려진(하지만 다소 뒤처진) 태그를 기반으로 비공개 브랜치를 만듭니다.
    2. 공식적인 "병합" 없이 `private2.6.14` 브랜치의 모든 변경 사항을 `master` 브랜치로 포워드 포트합니다. 풀어 쓰면 다음과 같습니다.<br> `git format-patch -k -m --stdout v2.6.14..private2.6.14 | git am -3 -k`

참여자가 제출하는 또 다른 방법은 `git request-pull`이나 풀 리퀘스트 방식(예: GitHub(www.github.com)에서 사용하는 방식)으로 업스트림에 기여를 알리는 것입니다.

## 통합자<a id="INTEGRATOR"></a>

그룹 프로젝트에서 통합자 역할을 하는 중심적인 사람은 다른 사람이 만든 변경 사항을 받아 검토하고 통합한 다음, 그 결과를 다른 사람이 사용할 수 있도록 게시합니다. 이때 참여자에게 필요한 명령에 더해 다음 명령을 사용합니다.

이 절은 `git request-pull`이나 GitHub(www.github.com)의 풀 리퀘스트에 응답해 다른 사람의 작업을 자신의 히스토리에 통합하는 사람도 활용할 수 있습니다. 저장소의 하위 영역 부관(lieutenant)은 참여자이자 통합자로 활동합니다.

- [git-am(1)](git-am.md): 기여자가 이메일로 보낸 패치를 적용합니다.
- [git-pull(1)](git-pull.md): 신뢰하는 부관에게서 병합합니다.
- [git-format-patch(1)](git-format-patch.md): 기여자에게 제안할 대안을 준비해 보냅니다.
- [git-revert(1)](git-revert.md): 잘못된 커밋을 되돌립니다.
- [git-push(1)](git-push.md): 최신 개발 내용을 게시합니다.

### 예제

통합자의 전형적인 Git 하루.

:   <span></span>

    ```text
    $ git status (1)
    $ git branch --no-merged master (2)
    $ mailx (3)
    & s 2 3 4 5 ./+to-apply
    & s 7 8 ./+hold-linus
    & q
    $ git switch -c topic/one master
    $ git am -3 -i -s ./+to-apply (4)
    $ compile/test
    $ git switch -c hold/linus && git am -3 -i -s ./+hold-linus (5)
    $ git switch topic/one && git rebase master (6)
    $ git switch -C seen next (7)
    $ git merge topic/one topic/two && git merge hold/linus (8)
    $ git switch maint
    $ git cherry-pick master~4 (9)
    $ compile/test
    $ git tag -s -m "GIT 0.99.9x" v0.99.9x (10)
    $ git fetch ko && for branch in master maint next seen (11)
        do
            git show-branch ko/$branch $branch (12)
        done
    $ git push --follow-tags ko (13)
    ```

    1. 하던 작업이 있다면 무엇인지 확인합니다.
    2. 아직 `master`로 병합되지 않은 브랜치를 확인합니다. `maint`, `next`, `seen` 같은 다른 통합 브랜치에 대해서도 마찬가지입니다.
    3. 메일을 읽고, 적용할 수 있는 것을 저장하고, 아직 준비되지 않은 다른 것도 저장합니다(다른 메일 리더도 있습니다).
    4. sign-off와 함께 대화형으로 적용합니다.
    5. 필요에 따라 토픽 브랜치를 만들고 역시 sign-off와 함께 적용합니다.
    6. master로 병합되지 않았거나 안정 브랜치의 일부로 공개되지 않은 내부 토픽 브랜치를 리베이스합니다.
    7. 매번 next에서 `seen`을 다시 시작합니다.
    8. 그리고 아직 준비 중인 토픽 브랜치를 묶습니다.
    9. 중요한 수정을 백포트합니다.
    10. 서명된 태그를 만듭니다.
    11. master가 이미 푸시된 지점보다 더 이전으로 실수로 되감기지 않았는지 확인합니다.
    12. `git show-branch`의 출력에서 `master`에는 `ko/master`에 있는 모든 것이, `next`에는 `ko/next`에 있는 모든 것이 있어야 하는 식입니다.
    13. 푸시된 이력을 가리키는 새 태그와 함께 최첨단 브랜치를 푸시합니다.

이 예에서 `ko` 축약형은 kernel.org에 있는 Git 메인테이너의 저장소를 가리키며 다음과 같습니다.

```text
(in .git/config)
[remote "ko"]
        url = kernel.org:/pub/scm/git/git.git
        fetch = refs/heads/*:refs/remotes/ko/*
        push = refs/heads/master
        push = refs/heads/next
        push = +refs/heads/seen
        push = refs/heads/maint
```

## 저장소 관리<a id="ADMINISTRATION"></a>

저장소 관리자는 다음 도구를 사용하여 개발자의 저장소 접근을 설정하고 유지 관리합니다.

- [git-daemon(1)](git-daemon.md): 저장소에서 익명으로 다운로드할 수 있게 합니다.
- [git-shell(1)](git-shell.md): 공유 중앙 저장소 사용자를 위한 *제한된 로그인 셸*로 사용할 수 있습니다.
- [git-http-backend(1)](git-http-backend.md): 페치와 푸시 서비스를 모두 허용하는 Git-over-HTTP("Smart http")의 서버 측 구현을 제공합니다.
- [gitweb(1)](gitweb.md): Git 저장소에 대한 웹 프런트엔드를 제공하며, [git-instaweb(1)](git-instaweb.md) 스크립트로 설정할 수 있습니다.

[update 훅 사용법](https://github.com/git/git/blob/v2.98.0/Documentation/howto/update-hook-example.adoc)에 공유 중앙 저장소를 관리하는 좋은 예가 있습니다.

또한 널리 배포된 다른 호스팅, 탐색, 검토 솔루션도 많이 있습니다. 예를 들면 다음과 같습니다.

- gitolite, gerrit code review, cgit 등.

### 예제

/etc/services에 다음 내용이 있다고 가정합니다.

:   <span></span>

    ```text
    $ grep 9418 /etc/services
    git             9418/tcp                # Git Version Control System
    ```

inetd에서 git-daemon을 실행해 /pub/scm 제공하기.

:   <span></span>

    ```text
    $ grep git /etc/inetd.conf
    git     stream  tcp     nowait  nobody \
      /usr/bin/git-daemon git-daemon --inetd --export-all /pub/scm
    ```

    실제 구성 줄은 한 줄이어야 합니다.

xinetd에서 git-daemon을 실행하여 /pub/scm 제공하기.

:   <span></span>

    ```text
    $ cat /etc/xinetd.d/git-daemon
    # default: off
    # description: The Git server offers access to Git repositories
    service git
    {
            disable = no
            type            = UNLISTED
            port            = 9418
            socket_type     = stream
            wait            = no
            user            = nobody
            server          = /usr/bin/git-daemon
            server_args     = --inetd --export-all --base-path=/pub/scm
            log_on_failure  += USERID
    }
    ```

    xinetd(8) 문서와 설정을 확인하세요. 이 내용은 Fedora 시스템의 것이며, 다른 시스템은 다를 수 있습니다.

git-over-ssh를 사용해 개발자에게 푸시/풀 접근 권한만 부여하기.

:   예: 다음을 사용하는 개발자. `$ git push/pull ssh://host.xz/pub/scm/project`

    ```text
    $ grep git /etc/passwd (1)
    alice:x:1000:1000::/home/alice:/usr/bin/git-shell
    bob:x:1001:1001::/home/bob:/usr/bin/git-shell
    cindy:x:1002:1002::/home/cindy:/usr/bin/git-shell
    david:x:1003:1003::/home/david:/usr/bin/git-shell
    $ grep git /etc/shells (2)
    /usr/bin/git-shell
    ```

    1. 로그인 셸이 /usr/bin/git-shell로 설정되어 있으며, `git push`와 `git pull` 이외에는 아무것도 허용하지 않습니다. 사용자는 컴퓨터에 대한 ssh 접근 권한이 필요합니다.
    2. 많은 배포판에서 로그인 셸로 사용할 것이 /etc/shells에 나열되어 있어야 합니다.

CVS 방식의 공유 저장소.

:   <span></span>

    ```text
    $ grep git /etc/group (1)
    git:x:9418:alice,bob,cindy,david
    $ cd /home/devo.git
    $ ls -l (2)
      lrwxrwxrwx   1 david git    17 Dec  4 22:40 HEAD -> refs/heads/master
      drwxrwsr-x   2 david git  4096 Dec  4 22:40 branches
      -rw-rw-r--   1 david git    84 Dec  4 22:40 config
      -rw-rw-r--   1 david git    58 Dec  4 22:40 description
      drwxrwsr-x   2 david git  4096 Dec  4 22:40 hooks
      -rw-rw-r--   1 david git 37504 Dec  4 22:40 index
      drwxrwsr-x   2 david git  4096 Dec  4 22:40 info
      drwxrwsr-x   4 david git  4096 Dec  4 22:40 objects
      drwxrwsr-x   4 david git  4096 Nov  7 14:58 refs
      drwxrwsr-x   2 david git  4096 Dec  4 22:40 remotes
    $ ls -l hooks/update (3)
      -r-xr-xr-x   1 david git  3536 Dec  4 22:40 update
    $ cat info/allowed-users (4)
    refs/heads/master       alice\|cindy
    refs/heads/doc-update   bob
    refs/tags/v[0-9]*       david
    ```

    1. 개발자들을 같은 git 그룹에 넣습니다.
    2. 그리고 그 그룹이 공유 저장소에 쓸 수 있게 합니다.
    3. 브랜치 정책 제어에는 Documentation/howto/에 있는 Carl의 update-hook 예제를 사용합니다.
    4. alice와 cindy는 master에 푸시할 수 있고, bob만 doc-update에 푸시할 수 있습니다. david는 릴리스 관리자이며 버전 태그를 만들고 푸시할 수 있는 유일한 사람입니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
