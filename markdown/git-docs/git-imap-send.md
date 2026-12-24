<!-- 원문: https://git-scm.com/docs/git-imap-send | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-imap-send(1)

## 이름

git-imap-send - 표준 입력의 패치 모음을 IMAP 폴더로 보내기

## 개요

```text
git imap-send [-v] [-q] [--[no-]curl] [--[no-]draft] [(--folder|-f) <folder>]
git imap-send --list
```

## 설명

이 명령은 `git format-patch`로 생성한 메일박스를 IMAP 임시 보관함 폴더에 업로드합니다. 이를 통해 메일박스 파일을 직접 읽을 수 없는 메일 클라이언트를 사용할 때 다른 이메일처럼 패치를 보낼 수 있습니다. 이 명령은 이메일에 `From`, `Date`, `Subject` 필드가 이 순서로 있는 모든 일반 메일박스에서도 동작합니다.

일반적인 사용법은 다음과 같습니다.

```text
$ git format-patch --signoff --stdout --attach origin | git imap-send
```

## 옵션

`-v`
`--verbose`

:   자세히 출력합니다.

`-q`
`--quiet`

:   출력을 최소화합니다.

`-f <folder>`
`--folder=<folder>`

:   이메일을 저장할 폴더를 지정합니다. 예: `--folder=[Gmail]/Drafts` 또는 `-f INBOX/Drafts`

`--curl`

:   터널링하는 경우가 아니면 libcurl을 사용하여 IMAP 서버와 통신합니다. Git이 USE_CURL_FOR_IMAP_SEND 옵션을 설정하지 않고 빌드되었으면 무시됩니다.

`--no-curl`

:   libcurl을 사용하는 대신 git 자체의 IMAP 루틴을 사용하여 IMAP 서버와 통신합니다. Git이 NO_OPENSSL 옵션을 설정하여 빌드되었으면 무시됩니다.

`--draft`
`--no-draft`

:   업로드한 메시지에 IMAP `\Draft` 플래그를 표시합니다. 기본값은 `--no-draft`입니다.

    libcurl을 사용하는 경우 `--draft`에는 버전 8.13.0 이상이 필요합니다. 더 오래된 libcurl은 메시지를 업로드하지만 플래그를 설정할 수 없습니다.

`--list`

:   IMAP LIST 명령을 실행하여 존재하는 모든 폴더의 목록을 출력합니다.

## 구성

이 도구를 사용하려면 `imap.folder`와 함께 `imap.tunnel` 또는 `imap.host` 중 하나를 적절한 값으로 설정해야 합니다.

이 절에서 이 줄 위의 모든 내용은 [git-config(1)](git-config.md) 문서에서 가져온 것이 아닙니다. 다음 내용은 그 문서에 있는 것과 같습니다.

`imap.folder`

:   메일을 넣을 폴더로, 보통 Drafts 폴더입니다. 예: `INBOX.Drafts`, `INBOX/Drafts` 또는 `[Gmail]/Drafts`. 상호작용할 IMAP 폴더는 반드시 지정해야 합니다. 이 구성 변수의 값은 `--folder` 옵션이 주어지지 않았을 때 대체 기본값으로 사용됩니다.

`imap.tunnel`

:   서버에 직접 네트워크로 연결하는 대신 명령을 파이프로 전달할, IMAP 서버로의 터널을 설정하는 데 사용하는 명령입니다. `imap.host`가 설정되지 않은 경우 필수입니다.

`imap.host`

:   서버를 식별하는 URL입니다. 보안되지 않은 연결에는 `imap://` 접두사를, 보안 연결에는 `imaps://` 접두사를 사용합니다. `imap.tunnel`이 설정되어 있으면 무시되지만, 그렇지 않으면 필수입니다.

`imap.user`

:   서버에 로그인할 때 사용할 사용자 이름입니다.

`imap.pass`

:   서버에 로그인할 때 사용할 비밀번호입니다.

`imap.port`

:   서버에 연결할 정수 포트 번호입니다. 기본값은 `imap://` 호스트의 경우 143, `imaps://` 호스트의 경우 993입니다. `imap.tunnel`이 설정되어 있으면 무시됩니다.

`imap.sslverify`

:   SSL/TLS 연결에 사용되는 서버 인증서의 검증을 활성화하거나 비활성화하는 불리언입니다. 기본값은 `true`입니다. `imap.tunnel`이 설정되어 있으면 무시됩니다.

`imap.preformattedHTML`

:   패치를 보낼 때 html 인코딩의 사용을 활성화하거나 비활성화하는 불리언입니다. html로 인코딩된 패치는 `<pre>`로 둘러싸이고 콘텐츠 유형이 text/html이 됩니다. 역설적이게도 이 옵션을 활성화하면 Thunderbird가 패치를 plain/text, format=fixed 이메일로 보냅니다. 기본값은 `false`입니다.

`imap.authMethod`

:   IMAP 서버에 인증할 때 사용할 인증 방법을 지정합니다. Git이 NO_CURL 옵션으로 빌드되었거나, curl 버전이 7.34.0보다 오래되었거나, `git-imap-send`를 `--no-curl` 옵션과 함께 실행하는 경우 지원되는 방법은 `PLAIN`, `CRAM-MD5`, `OAUTHBEARER`, `XOAUTH2`뿐입니다. 이 값이 설정되지 않으면 `git imap-send`는 기본 IMAP 평문 `LOGIN` 명령을 사용합니다.

## 사용 가능한 폴더 목록 얻기

특정 폴더로 이메일을 보내려면 메일박스에서 의도한 폴더의 올바른 이름을 알아야 합니다. 여러 이메일 클라이언트가 표시하는 "Junk", "Trash" 등의 이름은 이메일 제공자의 메일 서버에 저장된 폴더의 실제 이름이 아닐 수 있습니다.

`git imap-send`에 사용할 올바른 폴더 이름을 얻으려면 `git imap-send --list`를 실행하면 됩니다. 그러면 유효한 폴더 이름의 목록이 표시됩니다. Gmail 계정에서 실행했을 때의 출력 예는 다음과 같습니다.

```text
* LIST (\HasNoChildren) "/" "INBOX"
* LIST (\HasChildren \Noselect) "/" "[Gmail]"
* LIST (\All \HasNoChildren) "/" "[Gmail]/All Mail"
* LIST (\Drafts \HasNoChildren) "/" "[Gmail]/Drafts"
* LIST (\HasNoChildren \Important) "/" "[Gmail]/Important"
* LIST (\HasNoChildren \Sent) "/" "[Gmail]/Sent Mail"
* LIST (\HasNoChildren \Junk) "/" "[Gmail]/Spam"
* LIST (\Flagged \HasNoChildren) "/" "[Gmail]/Starred"
* LIST (\HasNoChildren \Trash) "/" "[Gmail]/Trash"
```

여기에서 "Junk" 폴더의 올바른 이름은 `[Gmail]/Spam`이고 "Trash" 폴더의 올바른 이름은 `[Gmail]/Trash`임을 확인할 수 있습니다. 다른 폴더도 비슷한 논리로 알아낼 수 있습니다.

## 예제

터널 모드 사용:

```text
[imap]
    folder = "INBOX.Drafts"
    tunnel = "ssh -q -C user@example.com /usr/bin/imapd ./Maildir 2> /dev/null"
```

직접 모드 사용:

```text
[imap]
    folder = "INBOX.Drafts"
    host = imap://imap.example.com
    user = bob
    pass = p4ssw0rd
```

SSL과 함께 직접 모드 사용:

```text
[imap]
    folder = "INBOX.Drafts"
    host = imaps://imap.example.com
    user = bob
    pass = p4ssw0rd
    port = 123
    ; sslVerify = false
```

!!! note "Note"

    설정하려는(또는 이미 설정한) 사설 서버 `example.com`에서 사용하는 인증서가 올바르게 검증되지 않아 연결에 문제가 생긴다고 의심되면, 문제를 해결하는 동안 `sslVerify=false`를 사용해 볼 수 있습니다.

Gmail의 IMAP 인터페이스 사용:

```text
[imap]
    folder = "[Gmail]/Drafts"
    host = imaps://imap.gmail.com
    user = user@gmail.com
    port = 993
```

Gmail은 `git imap-send`에 일반 비밀번호를 사용하는 것을 허용하지 않습니다. Gmail 계정에 다단계 인증을 설정했다면 `git imap-send`와 함께 사용할 앱 전용 비밀번호를 생성할 수 있습니다. 생성하려면 <https://security.google.com/settings/security/apppasswords>를 방문하세요. 또는 아래에 설명된 대로 OAuth2.0 인증을 사용하세요.

!!! note "Note"

    "Folder doesn’t exist" 오류가 발생하면 대신 `folder =` "`[Google Mail]/Drafts`"를 사용해야 할 수 있습니다. `git imap-send --list`를 실행해 사용할 수 있는 폴더 목록을 확인할 수도 있습니다.

!!! note "Note"

    Gmail 계정이 영어가 아닌 다른 언어로 설정되어 있으면 "Drafts" 폴더의 이름이 현지화됩니다.

OAuth2.0 기반 인증을 사용하려면 구성에 `OAUTHBEARER` 또는 `XOAUTH2` 메커니즘을 지정할 수 있습니다. 이는 앱 전용 비밀번호를 사용하는 것보다 더 안전하며, 다단계 인증을 반드시 사용하도록 강제하지도 않습니다. 이 인증을 사용할 때는 비밀번호 대신 OAuth2.0 액세스 토큰을 사용해야 합니다.

```text
[imap]
    folder = "[Gmail]/Drafts"
    host = imaps://imap.gmail.com
    user = user@gmail.com
    port = 993
    authmethod = OAUTHBEARER
```

Outlook의 IMAP 인터페이스 사용:

Gmail과 달리 Outlook은 OAuth2.0 기반 인증만 지원합니다. 또한 메커니즘으로 `XOAUTH2`만 지원합니다.

```text
[imap]
    folder = "Drafts"
    host = imaps://outlook.office365.com
    user = user@outlook.com
    port = 993
    authmethod = XOAUTH2
```

커밋을 보낼 준비가 되면 다음 명령을 실행합니다.

```text
$ git format-patch --cover-letter -M --stdout origin/master | git imap-send
```

이메일 클라이언트에서 줄바꿈을 반드시 비활성화하세요(Gmail의 웹 인터페이스는 무조건 줄바꿈을 하므로 실제 IMAP 클라이언트를 사용해야 합니다).

OAuth2.0 인증을 사용하는 경우 자격 증명 도우미를 사용하여 토큰을 생성하는 것이 더 쉽습니다. [git-send-email(1)](git-send-email.md)에서 제안하는 자격 증명 도우미는 `git imap-send`에도 사용할 수 있습니다.

## 주의

이메일 프로그램이 보낸 이메일 메시지가 프로젝트의 기준을 충족하는지 확인하는 것은 여전히 사용자의 책임입니다. 많은 프로젝트에서는 패치를 첨부하는 것을 좋아하지 않습니다. 일부 메일 에이전트는 패치가 실패하게 만드는 방식으로 패치를 변환합니다(예: 줄바꿈, format=flowed로 보내기). 이를 확인하지 않으면 조롱하는 성난 비난을 받게 될 것입니다.

특히 Thunderbird는 문제가 있는 것으로 알려져 있습니다. Thunderbird 사용자는 자세한 내용을 보려면 다음 웹 페이지를 방문하는 것이 좋습니다: [https://kb.mozillazine.org/Plain_text_e-mail\_-\_Thunderbird#Completely_plain_email](https://kb.mozillazine.org/Plain_text_e-mail_-_Thunderbird#Completely_plain_email)

## 함께 보기

[git-format-patch(1)](git-format-patch.md), [git-send-email(1)](git-send-email.md), `mbox`(5)

## GIT

[git(1)](git.md) 모음의 일부입니다.
