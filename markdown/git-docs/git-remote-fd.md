<!-- 원문: https://git-scm.com/docs/git-remote-fd | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-remote-fd(1)

## 이름

git-remote-fd - 스마트 전송 스트림을 호출자에게 되돌려 주기

## 개요

"fd::&lt;infd&gt;\[,&lt;outfd&gt;][/&lt;anything&gt;]"(URL로 사용)

## 설명

이 도우미는 지정한 파일 디스크립터를 사용하여 원격 Git 서버에 연결합니다. 이는 최종 사용자를 위한 것이 아니라 git fetch, push 또는 archive를 호출하는 프로그램과 스크립트를 위한 것입니다.

&lt;infd&gt;만 지정하면 원격 Git 서버(git-upload-pack, git-receive-pack 또는 git-upload-archive)에 연결된 양방향 소켓으로 간주합니다. &lt;infd&gt;와 &lt;outfd&gt;를 모두 지정하면 원격 Git 서버에 연결된 파이프로 간주합니다(&lt;infd&gt;는 들어오는 파이프, &lt;outfd&gt;는 나가는 파이프입니다).

이 도우미가 시작되기 전에 모든 핸드셰이크 절차(git://의 서비스 요청 전송 등)가 이미 완료되었다고 가정합니다.

&lt;anything&gt;은 어떤 문자열이든 될 수 있습니다. 이 값은 무시됩니다. URL이 어떤 맥락에서 표시되는 경우, URL을 통해 사용자에게 정보를 제공하기 위한 것입니다.

## 환경 변수

GIT_TRANSLOOP_DEBUG

:   설정하면 다양한 읽기/쓰기에 대한 디버깅 정보를 출력합니다.

## 예제

`git fetch fd::17 master`

:   파일 디스크립터 #17을 사용하여 git-upload-pack과 통신하면서 master를 페치합니다.

`git fetch fd::17/foo master`

:   위와 같습니다.

`git push fd::7,8 master (as URL)`

:   파일 디스크립터 #7로 git-receive-pack에서 데이터를 읽고 파일 디스크립터 #8로 같은 서비스에 데이터를 쓰면서 master를 푸시합니다.

`git push fd::7,8/bar master`

:   위와 같습니다.

## 함께 보기

[gitremote-helpers(7)](gitremote-helpers.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
