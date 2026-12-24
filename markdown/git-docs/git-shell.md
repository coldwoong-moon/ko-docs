<!-- 원문: https://git-scm.com/docs/git-shell | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-shell(1)

## 이름

git-shell - Git 전용 SSH 접근을 위한 제한된 로그인 셸

## 개요

```text
chsh -s $(command -v git-shell) <user>
git clone <user>@localhost:/path/to/repo.git
ssh <user>@localhost
```

## 설명

제한된 Git 접근을 제공하기 위한 SSH 계정용 로그인 셸입니다. 풀/푸시 기능을 구현하는 서버 측 Git 명령과, 사용자 홈 디렉터리의 `git-shell-commands`라는 하위 디렉터리에 있는 사용자 정의 명령만 실행할 수 있습니다.

## 명령

*git shell*은 `-c` 옵션 뒤에 다음 명령을 받습니다.

*git receive-pack &lt;argument&gt;*
*git upload-pack &lt;argument&gt;*
*git upload-archive &lt;argument&gt;*

:   클라이언트의 *git push*, *git fetch* 또는 *git archive --remote* 요청을 지원하기 위해 해당하는 서버 측 명령을 호출합니다.

*cvs server*

:   CVS 서버를 흉내 냅니다. [git-cvsserver(1)](git-cvsserver.md)를 참고하세요.

`~/git-shell-commands` 디렉터리가 있으면 *git shell*은 사용자 홈 디렉터리에서 "`git-shell-commands/<command> <arguments>`"를 실행하여 다른 사용자 정의 명령도 처리합니다.

## 대화형 사용

기본적으로 위의 명령은 `-c` 옵션으로만 실행할 수 있으며, 이 셸은 대화형이 아닙니다.

`~/git-shell-commands` 디렉터리가 있으면 *git shell*을 (인수 없이) 대화형으로 실행할 수도 있습니다. `git-shell-commands` 디렉터리에 `help` 명령이 있으면 이를 실행하여 허용된 작업의 개요를 사용자에게 제공합니다. 그런 다음 "git&gt; " 프롬프트가 표시되며, 여기에 `git-shell-commands` 디렉터리의 명령을 입력하거나 `exit`를 입력하여 연결을 닫을 수 있습니다.

일반적으로 이 모드는 사용자가 접근 권한이 있는 저장소를 나열하거나, 저장소를 생성, 삭제, 이름 변경하거나, 저장소 설명과 권한을 변경할 수 있게 하는 관리 인터페이스로 사용됩니다.

`no-interactive-login` 명령이 존재하면 이를 실행하고 대화형 셸을 중단합니다.

## 예제

대화형 로그인을 비활성화하고 대신 인사말을 표시하려면 다음과 같이 합니다.

```text
$ chsh -s /usr/bin/git-shell
$ mkdir $HOME/git-shell-commands
$ cat >$HOME/git-shell-commands/no-interactive-login <<\EOF
#!/bin/sh
printf '%s\n' "Hi $USER! You've successfully authenticated, but I do not"
printf '%s\n' "provide interactive shell access."
exit 128
EOF
$ chmod +x $HOME/git-shell-commands/no-interactive-login
```

git-cvsserver 접근을 활성화하려면 다음과 같이 합니다(git-shell-commands 디렉터리를 만들면 대화형 로그인이 허용되므로, 일반적으로 위의 `no-interactive-login` 예제를 먼저 적용해야 합니다).

```text
$ cat >$HOME/git-shell-commands/cvs <<\EOF
if ! test $# = 1 && test "$1" = "server"
then
        echo >&2 "git-cvsserver only handles \"server\""
        exit 1
fi
exec git cvsserver server
EOF
$ chmod +x $HOME/git-shell-commands/cvs
```

## 함께 보기

ssh(1), [git-daemon(1)](git-daemon.md), contrib/git-shell-commands/README

## GIT

[git(1)](git.md) 모음의 일부입니다.
