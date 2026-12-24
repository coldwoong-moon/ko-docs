<!-- 원문: https://git-scm.com/docs/git-remote-ext | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-remote-ext(1)

## 이름

git-remote-ext - 스마트 전송을 외부 명령에 연결하기

## 개요

```text
git remote add <nick> "ext::<command>[ <arguments>…]"
```

## 설명

이 원격 도우미(remote helper)는 지정한 `<command>`를 사용하여 원격 Git 서버에 연결합니다.

지정한 `<command>`의 표준 입력에 쓴 데이터는 (상황에 따라) git:// 서버, git-upload-pack, git-receive-pack 또는 git-upload-archive로 전송되는 것으로 간주하고, &lt;command&gt;의 표준 출력에서 읽은 데이터는 같은 서비스에서 받은 것으로 간주합니다.

명령과 인수는 이스케이프되지 않은 공백으로 구분합니다.

다음 시퀀스에는 특별한 의미가 있습니다.

'% '

:   명령이나 인수에 있는 문자 그대로의 공백입니다.

*%%*

:   문자 그대로의 퍼센트 기호입니다.

*%s*

:   Git이 호출하려는 서비스의 이름(receive-pack, upload-pack 또는 upload-archive)으로 대체됩니다.

*%S*

:   Git이 호출하려는 서비스의 긴 이름(git-receive-pack, git-upload-pack 또는 git-upload-archive)으로 대체됩니다.

*%G*(인수의 첫 문자들이어야 함)

:   이 인수는 `<command>`에 전달되지 않습니다. 대신 도우미가 시작할 때 원격 쪽으로 git:// 서비스 요청을 보내게 하며, 이때 서비스 필드는 적절한 값으로, 저장소 필드는 인수의 나머지 부분으로 설정합니다. 기본값은 그러한 요청을 보내지 않는 것입니다.

    이는 원격 쪽이 어떤 터널을 통해 접근하는 git:// 서버인 경우에 유용합니다.

*%V*(인수의 첫 문자들이어야 함)

:   이 인수는 `<command>`에 전달되지 않습니다. 대신 git:// 서비스 요청의 vhost 필드를 (인수의 나머지 부분으로) 설정합니다. 기본값은 (요청을 보내는 경우) 그러한 요청에 vhost를 보내지 않는 것입니다.

## 환경 변수

GIT_TRANSLOOP_DEBUG

:   설정하면 다양한 읽기/쓰기에 대한 디버깅 정보를 출력합니다.

## 명령에 전달되는 환경 변수

GIT_EXT_SERVICE

:   도우미가 호출해야 하는 서비스의 긴 이름(git-upload-pack 등)으로 설정됩니다.

GIT_EXT_SERVICE_NOPREFIX

:   도우미가 호출해야 하는 서비스의 긴 이름(upload-pack 등)으로 설정됩니다.

## 예제

이 원격 도우미는 &lt;URL&gt;이 `ext::`로 시작하는 "git fetch &lt;URL&gt;", "git clone &lt;URL&gt;", "git push &lt;URL&gt;" 또는 "git remote add &lt;nick&gt; &lt;URL&gt;" 같은 명령을 사용할 때 Git이 투명하게 사용합니다. 예시는 다음과 같습니다.

"ext::ssh -i /home/foo/.ssh/somekey user@host.example %S *foo/repo*"

:   host.example:foo/repo와 같지만, /home/foo/.ssh/somekey를 키 쌍으로, user를 원격 쪽 사용자로 사용합니다. 이렇게 하면 .ssh/config를 편집할 필요가 없습니다.

"ext::socat -t3600 - ABSTRACT-CONNECT:/git-server %G/somerepo"

:   추상 네임스페이스 주소 /git-server에서 git 프로토콜로 접근할 수 있는, 경로가 /somerepo인 저장소를 나타냅니다.

"ext::git-server-alias foo %G/repo"

:   도우미 프로그램 "git-server-alias foo"를 사용하여 접근하는, 경로가 /repo인 저장소를 나타냅니다. 저장소 경로와 요청 유형은 명령줄로 전달되지 않고, git:// 프로토콜에서 늘 그렇듯이 프로토콜 스트림의 일부로 전달됩니다.

"ext::git-server-alias foo %G/repo %Vfoo"

:   도우미 프로그램 "git-server-alias foo"를 사용하여 접근하는, 경로가 /repo인 저장소를 나타냅니다. 프로토콜 스트림으로 전달되는 원격 서버의 호스트 이름은 "foo"입니다(이를 통해 여러 가상 Git 서버가 링크 수준 주소를 공유할 수 있습니다).

"ext::git-server-alias foo %G/repo% with% spaces %Vfoo"

:   도우미 프로그램 "git-server-alias foo"를 사용하여 접근하는, 경로가 `/repo with spaces`인 저장소를 나타냅니다. 프로토콜 스트림으로 전달되는 원격 서버의 호스트 이름은 "foo"입니다(이를 통해 여러 가상 Git 서버가 링크 수준 주소를 공유할 수 있습니다).

"ext::git-ssl foo.example /bar"

:   도우미 프로그램 "git-ssl foo.example /bar"를 사용하여 접근하는 저장소를 나타냅니다. 도우미는 환경 변수를 사용하여 요청 유형을 판별할 수 있습니다(위 참고).

## 함께 보기

[gitremote-helpers(7)](gitremote-helpers.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
