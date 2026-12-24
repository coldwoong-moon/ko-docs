<!-- 원문: https://git-scm.com/docs/git-send-email | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-send-email(1)

## 이름

git-send-email - 패치 모음을 이메일로 보내기

## 개요

```text
git send-email [<options>] (<file>|<directory>)…
git send-email [<options>] <format-patch-options>
git send-email --dump-aliases
git send-email --translate-aliases
```

## 설명

명령줄에 지정한 패치를 받아 이메일로 보냅니다. 패치는 파일, 디렉터리(디렉터리의 모든 파일을 보냄) 또는 직접 리비전 목록으로 지정할 수 있습니다. 마지막 경우 [git-format-patch(1)](git-format-patch.md)가 받는 모든 형식과 [git-format-patch(1)](git-format-patch.md)가 이해하는 옵션을 `git send-email`에 전달할 수 있습니다.

이메일의 헤더는 명령줄 옵션으로 구성할 수 있습니다. 명령줄에 지정하지 않으면 ReadLine을 지원하는 인터페이스로 필요한 정보를 제공하라는 프롬프트가 표시됩니다.

패치 파일로는 두 가지 형식을 받습니다.

1. mbox 형식 파일

    [git-format-patch(1)](git-format-patch.md)가 생성하는 형식입니다. 대부분의 헤더와 MIME 서식은 무시됩니다.

2. Greg Kroah-Hartman의 `send_lots_of_email.pl` 스크립트가 사용하는 원래 형식

    이 형식에서는 파일의 첫 줄에 `Cc:` 값이, 둘째 줄에 메시지의 `Subject:`가 있어야 합니다.

## 옵션

### 작성

`--annotate`

:   보내려는 각 패치를 검토하고 편집합니다. 기본값은 `sendemail.annotate`의 값입니다. `sendemail.multiEdit`에 대해서는 [구성](#CONFIGURATION) 절을 참고하세요.

`--bcc=<address>,...`

:   각 이메일의 `Bcc:` 값을 지정합니다. 기본값은 `sendemail.bcc`의 값입니다.

    이 옵션은 여러 번 지정할 수 있습니다.

`--cc=<address>,...`

:   각 이메일의 시작 `Cc:` 값을 지정합니다. 기본값은 `sendemail.cc`의 값입니다.

    이 옵션은 여러 번 지정할 수 있습니다.

`--compose`

:   텍스트 편집기([git-var(1)](git-var.md)의 GIT_EDITOR 참고)를 실행하여 패치 시리즈의 소개 메시지를 편집합니다.

    `--compose`를 사용하면 `git send-email`은 메시지에 지정된 `From`, `To`, `Cc`, `Bcc`, `Subject`, `Reply-To`, `In-Reply-To` 헤더를 사용합니다. 메시지 본문(헤더와 빈 줄 뒤에 입력하는 내용)에 빈 줄(또는 `Git:`이 앞에 붙은 줄)만 있으면 요약은 전송되지 않지만, 위에서 언급한 헤더는 제거하지 않는 한 사용됩니다.

    누락된 `From` 또는 `In-Reply-To` 헤더는 입력하라는 프롬프트가 표시됩니다.

    `sendemail.multiEdit`에 대해서는 [구성](#CONFIGURATION) 절을 참고하세요.

`--from=<address>`

:   이메일의 발신자를 지정합니다. 명령줄에 지정하지 않으면 `sendemail.from` 구성 옵션의 값을 사용합니다. 명령줄 옵션도 `sendemail.from`도 설정되어 있지 않으면 값을 입력하라는 프롬프트가 사용자에게 표시됩니다. 프롬프트의 기본값은 `git var -l`이 반환하는 `GIT_AUTHOR_IDENT`의 값이며, 설정되어 있지 않으면 `GIT_COMMITTER_IDENT`의 값입니다.

`--reply-to=<address>`

:   수신자의 답장이 가야 할 주소를 지정합니다. 메시지에 대한 답장이 `--from` 매개변수로 지정한 주소가 아닌 다른 주소로 가야 할 때 사용하세요.

`--in-reply-to=<identifier>`

:   첫 번째 메일(또는 `--no-thread`를 사용하면 모든 메일)이 주어진 Message-ID에 대한 답장으로 나타나게 합니다. 이렇게 하면 새 패치 시리즈를 제공할 때 스레드가 끊어지지 않습니다. 두 번째 이후의 이메일은 `--[no-]chain-reply-to` 설정에 따라 답장으로 전송됩니다.

    예를 들어 `--thread`와 `--no-chain-reply-to`를 지정하면, 두 번째 이후의 패치는 아래 그림과 같이 첫 번째 패치에 대한 답장이 됩니다. 그림에서 [`PATCH v2 0/3`]은 [`PATCH 0/2`]에 대한 답장입니다.

    ```text
    [PATCH 0/2] Here is what I did...
      [PATCH 1/2] Clean up and tests
      [PATCH 2/2] Implementation
      [PATCH v2 0/3] Here is a reroll
        [PATCH v2 1/3] Clean up
        [PATCH v2 2/3] New tests
        [PATCH v2 3/3] Implementation
    ```

    `--compose`도 설정한 경우에만 필요합니다. `--compose`를 설정하지 않으면 입력하라는 프롬프트가 표시됩니다.

`--outlook-id-fix`
`--no-outlook-id-fix`

:   Microsoft Outlook SMTP 서버는 이메일로 보낸 Message-ID를 버리고 새로운 임의의 Message-ID를 할당하므로 스레드가 끊어집니다.

    `--outlook-id-fix`를 사용하면 `git send-email`은 Outlook 서버에 특화된 메커니즘을 사용하여 서버가 할당한 Message-ID를 알아내 스레드를 바로잡습니다. 서버가 Outlook 서버와 같은 방식으로 다시 쓴 Message-ID를 보고한다는 것을 알고 있을 때에만 사용하세요.

    이 옵션을 지정하지 않으면 `smtp.office365.com` 또는 `smtp-mail.outlook.com`과 통신할 때 기본적으로 이렇게 바로잡습니다. 이 두 서버와 통신할 때도 비활성화하려면 `--no-outlook-id-fix`를 사용하세요.

`--subject=<string>`

:   이메일 스레드의 첫 제목을 지정합니다. `--compose`도 설정한 경우에만 필요합니다. `--compose`를 설정하지 않으면 입력하라는 프롬프트가 표시됩니다.

`--to=<address>,...`

:   생성되는 이메일의 주 수신자를 지정합니다. 일반적으로 관련 프로젝트의 업스트림 관리자입니다. 기본값은 `sendemail.to` 구성 값이며, 그것이 지정되어 있지 않고 `--to-cmd`도 지정하지 않으면 입력하라는 프롬프트가 표시됩니다.

    이 옵션은 여러 번 지정할 수 있습니다.

`--8bit-encoding=<encoding>`

:   인코딩을 선언하지 않은 비 ASCII 메시지나 제목을 만나면, `<encoding>`으로 인코딩되었음을 나타내는 헤더/인용을 추가합니다. 기본값은 `sendemail.assume8bitEncoding`의 값이며, 그것이 지정되어 있지 않으면 비 ASCII 파일을 만났을 때 입력하라는 프롬프트가 표시됩니다.

    인코딩이 유효한지 검사하려는 시도는 전혀 하지 않는다는 점에 유의하세요.

`--compose-encoding=<encoding>`

:   작성 메시지의 인코딩을 지정합니다. 기본값은 `sendemail.composeEncoding`의 값이며, 그것이 지정되어 있지 않으면 UTF-8로 가정합니다.

`--transfer-encoding=(7bit|8bit|quoted-printable|base64|auto)`

:   SMTP로 메시지를 보낼 때 사용할 전송 인코딩을 지정합니다. `7bit`는 비 ASCII 메시지를 만나면 실패합니다. `quoted-printable`은 저장소에 캐리지 리턴을 포함하는 파일이 있을 때 유용할 수 있지만, (MUA에서 저장한) 원시 패치 이메일 파일을 직접 살펴보기가 훨씬 어려워집니다. `base64`는 훨씬 더 안전하지만, 내용을 알아보기도 훨씬 더 어렵습니다. `auto`는 가능하면 `8bit`를, 그렇지 않으면 `quoted-printable`을 사용합니다.

    기본값은 `sendemail.transferEncoding` 구성 값이며, 그것이 지정되어 있지 않으면 기본값은 `auto`입니다.

`--xmailer`
`--no-xmailer`

:   `X-Mailer:` 헤더를 추가하거나 추가하지 않도록 합니다. 기본적으로 헤더가 추가되지만, `sendemail.xmailer` 구성 변수를 `false`로 설정하여 끌 수 있습니다.

### 전송

`--envelope-sender=<address>`

:   이메일을 보낼 때 사용할 봉투 발신자(envelope sender)를 지정합니다. 기본 주소가 메일링 리스트에 구독된 주소가 아닌 경우에 유용합니다. `From` 주소를 사용하려면 값을 `auto`로 설정하세요. `sendmail` 바이너리를 사용한다면 `-f` 매개변수에 대한 적절한 권한이 있어야 합니다. 기본값은 `sendemail.envelopeSender` 구성 변수의 값이며, 그것이 지정되어 있지 않으면 봉투 발신자의 선택은 MTA에 맡깁니다.

`--sendmail-cmd=<command>`

:   이메일을 보내기 위해 실행할 명령을 지정합니다. 명령은 sendmail과 비슷해야 하며, 구체적으로 `-i` 옵션을 지원해야 합니다. 필요하면 명령은 셸에서 실행됩니다. 기본값은 `sendemail.sendmailCmd`의 값입니다. 지정되어 있지 않고 `--smtp-server`도 지정하지 않으면, `git send-email`은 `/usr/sbin`, `/usr/lib`, `$PATH`에서 `sendmail`을 찾습니다.

`--smtp-encryption=<encryption>`

:   SMTP 연결에서 암호화를 시작하는 방식을 지정합니다. 유효한 값은 `ssl`과 `tls`입니다. 다른 값은 모두 일반(암호화되지 않은) SMTP로 되돌리며, 이 경우 기본 포트는 25입니다. 이름과 달리 두 값 모두 같은 최신 버전의 TLS를 사용하지만, 역사적인 이유로 이런 이름을 갖고 있습니다. `ssl`은 기본적으로 포트 465를 사용하는 "암시적" 암호화(SMTPS라고도 함)를 가리킵니다. `tls`는 기본적으로 포트 25를 사용하는 "명시적" 암호화(흔히 STARTTLS로 알려짐)를 가리킵니다. SMTP 서버는 기본값이 아닌 다른 포트를 사용할 수도 있습니다. `tls`와 암호화되지 않은 연결에서 흔히 볼 수 있는 대체 포트는 587입니다. 자신의 경우를 확실히 알려면 제공업체의 문서나 서버 구성을 확인해야 합니다. 기본값은 `sendemail.smtpEncryption`의 값입니다.

`--smtp-domain=<FQDN>`

:   SMTP 서버에 대한 HELO/EHLO 명령에 사용할 정규화된 도메인 이름(FQDN)을 지정합니다. 일부 서버는 FQDN이 IP 주소와 일치할 것을 요구합니다. 설정하지 않으면 `git send-email`은 FQDN을 자동으로 결정하려고 시도합니다. 기본값은 `sendemail.smtpDomain`의 값입니다.

`--smtp-auth=<mechanisms>`

:   허용되는 SMTP-AUTH 메커니즘을 공백으로 구분한 목록입니다. 이 설정은 나열된 메커니즘만 사용하도록 강제합니다. 예를 들면 다음과 같습니다.

    ```text
    $ git send-email --smtp-auth="PLAIN LOGIN GSSAPI" ...
    ```

    지정한 메커니즘 중 하나 이상이 SMTP 서버가 알린 메커니즘과 일치하고, 사용 중인 SASL 라이브러리가 이를 지원하면, 그 메커니즘을 인증에 사용합니다. `sendemail.smtpAuth`도 `--smtp-auth`도 지정하지 않으면 SASL 라이브러리가 지원하는 모든 메커니즘을 사용할 수 있습니다. 특수 값 `none`을 지정하면 `--smtp-user`와 관계없이 인증을 완전히 비활성화할 수 있습니다.

`--smtp-pass[=<password>]`

:   SMTP-AUTH의 비밀번호입니다. 인수는 선택 사항입니다. 인수를 지정하지 않으면 빈 문자열을 비밀번호로 사용합니다. 기본값은 `sendemail.smtpPass`의 값이지만, `--smtp-pass`는 항상 이 값을 재정의합니다.

    또한 비밀번호를 구성 파일이나 명령줄에 지정할 필요는 없습니다. (`--smtp-user` 또는 `sendemail.smtpUser`로) 사용자 이름을 지정했지만 (`--smtp-pass` 또는 `sendemail.smtpPass`로) 비밀번호를 지정하지 않으면, [git-credential(1)](git-credential.md)을 사용하여 비밀번호를 얻습니다.

`--no-smtp-auth`

:   SMTP 인증을 비활성화합니다. `--smtp-auth=none`의 단축 표기입니다.

`--smtp-server=<host>`

:   사용할 발신 SMTP 서버를 지정합니다(예: `smtp.example.com` 또는 원시 IP 주소). 지정하지 않고 `--sendmail-cmd`도 지정하지 않으면, 기본적으로 `/usr/sbin`, `/usr/lib`, `$PATH`에서 `sendmail`을 찾아 그러한 프로그램이 있으면 사용하고, 없으면 `localhost`를 대신 사용합니다.

    하위 호환성을 위해, 이 옵션으로 sendmail과 비슷한 프로그램의 전체 경로 이름을 대신 지정할 수도 있습니다. 프로그램은 `-i` 옵션을 지원해야 합니다. 이 방법은 인수 전달이나 일반 명령 이름의 사용을 지원하지 않습니다. 그러한 사용 사례에는 대신 `--sendmail-cmd` 사용을 고려하세요.

`--smtp-server-port=<port>`

:   기본 포트와 다른 포트를 지정합니다(SMTP 서버는 일반적으로 smtp 포트 25에서 수신 대기하지만, 제출(submission) 포트 587이나 일반적인 SSL smtp 포트 465에서도 수신 대기할 수 있습니다). 심볼릭 포트 이름(예: 587 대신 `submission`)도 사용할 수 있습니다. 포트는 `sendemail.smtpServerPort` 구성 변수로도 설정할 수 있습니다.

`--smtp-server-option=<option>`

:   사용할 발신 SMTP 서버 옵션을 지정합니다. 기본값은 `sendemail.smtpServerOption` 구성 옵션으로 지정할 수 있습니다.

    서버에 전달하려는 옵션마다 `--smtp-server-option` 옵션을 반복해야 합니다. 마찬가지로 구성 파일에서도 옵션마다 다른 줄을 사용해야 합니다.

`--smtp-ssl`

:   `--smtp-encryption ssl`의 레거시 별칭입니다.

`--smtp-ssl-cert-path <path>`

:   SMTP SSL/TLS 인증서 유효성 검사에 사용할 신뢰할 수 있는 CA 인증서 저장소의 경로입니다(`c_rehash`로 처리된 디렉터리이거나, 하나 이상의 PEM 형식 인증서를 이어 붙인 단일 파일입니다. 자세한 내용은 <https://docs.openssl.org/master/man1/openssl-verify/> [OpenSSL의 verify(1) 매뉴얼 페이지]에 있는 `-CAfile <file>` 및 `-CApath <dir>` 옵션의 설명을 참고하세요). 인증서 검증을 비활성화하려면 빈 문자열로 설정하세요. 기본값은 `sendemail.smtpSSLCertPath` 구성 변수가 설정되어 있으면 그 값이고, 그렇지 않으면 기반 SSL 라이브러리에 컴파일된 기본값입니다(대부분의 플랫폼에서 가장 좋은 선택일 것입니다).

`--smtp-ssl-client-cert <path>`

:   서버가 요청하면 제시할 클라이언트 인증서 파일의 경로입니다. 서버가 클라이언트 인증서를 검증하도록 설정되어 있으면 이 옵션이 필요합니다. 해당하는 개인 키가 파일에 포함되어 있지 않으면 `sendemail.smtpSSLClientKey` 구성 변수나 `--smtp-ssl-client-key` 옵션을 사용하여 제공해야 합니다. 기본값은 `sendemail.smtpSSLClientCert` 구성 변수가 설정되어 있으면 그 값입니다.

`--smtp-ssl-client-key <path>`

:   클라이언트 인증서에 해당하는 클라이언트 개인 키 파일의 경로입니다. 잘못된 구성을 피하려면 이 옵션을 `sendemail.smtpSSLClientKey` 구성 변수나 `--smtp-ssl-client-cert` 옵션과 함께 사용해야 합니다. 클라이언트 키가 클라이언트 인증서에 포함되어 있으면, 개인 키의 선택은 인증서의 형식에 따라 달라집니다. 자세한 내용은 <https://metacpan.org/pod/IO::Socket::SSL>을 참고하세요. 기본값은 `sendemail.smtpSSLClientKey` 구성 변수가 설정되어 있으면 그 값입니다.

`--smtp-user=<user>`

:   SMTP-AUTH의 사용자 이름입니다. 기본값은 `sendemail.smtpUser`의 값입니다. (`--smtp-user` 또는 `sendemail.smtpUser`로) 사용자 이름을 지정하지 않으면 인증을 시도하지 않습니다.

`--smtp-debug=(0|1)`

:   디버그 출력을 활성화(1)하거나 비활성화(0)합니다. 활성화하면 SMTP 명령과 응답이 출력됩니다. TLS 연결 및 인증 문제를 디버깅하는 데 유용합니다.

`--imap-sent-folder=<folder>`

:   일부 이메일 제공업체(예: iCloud)는 SMTP로 보낸 이메일의 사본을 메일함의 `Sent` 폴더 등으로 보내지 않습니다. 이 옵션을 사용하면 `git imap-send`를 사용하여 이 옵션으로 지정한 폴더에 이메일의 사본을 보냅니다. `git imap-send --list`를 실행하면 메일함에 있는 `Sent` 폴더의 정확한 이름을 포함하여 유효한 폴더 이름의 목록을 얻을 수 있습니다. 이 옵션을 사용하여 원하는 전용 IMAP 폴더로 이메일을 보낼 수도 있습니다.

    이 기능을 사용하려면 `git imap-send`를 설정해야 합니다. 방법은 [git-imap-send(1)](git-imap-send.md)를 참고하세요.

`--use-imap-only`
`--no-use-imap-only`

:   설정하면 모든 이메일이 `--imap-sent-folder` 또는 `sendemail.imapSentFolder`로 지정한 IMAP 폴더에 복사되기만 하고 수신자에게는 전송되지 않습니다. 이메일의 초안만 만들고 다른 이메일 클라이언트로 보내려는 경우에 유용합니다. `--no-use-imap-only`로 비활성화하면 이메일이 평소처럼 전송됩니다. 기본적으로 비활성화되어 있지만, `sendemail.useImapOnly` 구성 변수를 사용하여 활성화할 수 있습니다.

    이 기능을 사용하려면 `git imap-send`를 설정해야 합니다. 방법은 [git-imap-send(1)](git-imap-send.md)를 참고하세요.

`--batch-size=<num>`

:   일부 이메일 서버(예: `smtp.163.com`)는 세션(연결)당 보낼 수 있는 이메일 수를 제한하며, 이 때문에 많은 메시지를 보낼 때 실패하게 됩니다. 이 옵션을 사용하면 send-email은 이러한 제한을 피하기 위해 메시지 `<num>`개를 보낸 뒤 연결을 끊고, 몇 초간 기다린 다음(`--relogin-delay` 참고) 다시 연결합니다. 이런 일이 일어날 때마다 비밀번호를 다시 입력하지 않으려면 어떤 형태로든 자격 증명 도우미를 사용하는 것이 좋을 수 있습니다. 기본값은 `sendemail.smtpBatchSize` 구성 변수입니다.

`--relogin-delay=<int>`

:   SMTP 서버에 다시 연결하기 전에 `<int>`초 동안 기다립니다. `--batch-size` 옵션과 함께 사용합니다. 기본값은 `sendemail.smtpReloginDelay` 구성 변수입니다.

### 자동화

`--no-to`
`--no-cc`
`--no-bcc`

:   이전에 구성으로 설정한 `To:`, `Cc:`, `Bcc:` 주소 목록을 모두 지웁니다.

`--no-identity`

:   구성으로 설정하여 이전에 읽은 `sendemail.identity`의 값이 있으면 지웁니다.

`--to-cmd=<command>`

:   패치 파일마다 한 번씩 실행하여 패치 파일별 `To:` 항목을 생성할 명령을 지정합니다. 이 명령의 출력은 한 줄에 이메일 주소 하나여야 합니다. 기본값은 `sendemail.toCmd` 구성 값입니다.

`--cc-cmd=<command>`

:   패치 파일마다 한 번씩 실행하여 패치 파일별 `Cc:` 항목을 생성할 명령을 지정합니다. 이 명령의 출력은 한 줄에 이메일 주소 하나여야 합니다. 기본값은 `sendemail.ccCmd` 구성 값입니다.

`--header-cmd=<command>`

:   발신 메시지마다 한 번씩 실행되어, 메시지에 삽입할 RFC 2822 스타일의 헤더 줄을 출력하는 명령을 지정합니다. `sendemail.headerCmd` 구성 변수가 설정되어 있으면 항상 그 값을 사용합니다. 명령줄에 `--header-cmd`를 제공하면 그 값이 `sendemail.headerCmd` 구성 변수보다 우선합니다.

`--no-header-cmd`

:   사용 중인 헤더 명령을 모두 비활성화합니다.

`--chain-reply-to`
`--no-chain-reply-to`

:   설정하면 각 이메일이 바로 앞에 보낸 이메일에 대한 답장으로 전송됩니다. `--no-chain-reply-to`로 비활성화하면 첫 번째 이후의 모든 이메일이 처음 보낸 이메일에 대한 답장으로 전송됩니다. 이 옵션을 사용할 때는 처음 지정하는 파일이 전체 패치 시리즈의 개요인 것이 좋습니다. 기본적으로 비활성화되어 있지만, `sendemail.chainReplyTo` 구성 변수를 사용하여 활성화할 수 있습니다.

`--identity=<identity>`

:   구성 ID(identity)입니다. 주어지면 `sendemail.<identity>` 하위 섹션의 값이 `sendemail` 섹션의 값보다 우선합니다. 기본 ID는 `sendemail.identity`의 값입니다.

`--signed-off-by-cc`
`--no-signed-off-by-cc`

:   설정하면 `Signed-off-by` 트레일러나 `Cc:` 줄에 있는 이메일을 cc 목록에 추가합니다. 기본값은 `sendemail.signedOffByCc` 구성 값이며, 그것이 지정되어 있지 않으면 기본값은 `--signed-off-by-cc`입니다.

`--cc-cover`
`--no-cc-cover`

:   설정하면 시리즈의 첫 번째 패치(일반적으로 커버 레터)의 `Cc:` 헤더에 있는 이메일을 각 이메일의 cc 목록에 추가합니다. 기본값은 `sendemail.ccCover` 구성 값이며, 그것이 지정되어 있지 않으면 기본값은 `--no-cc-cover`입니다.

`--to-cover`
`--no-to-cover`

:   설정하면 시리즈의 첫 번째 패치(일반적으로 커버 레터)의 `To:` 헤더에 있는 이메일을 각 이메일의 to 목록에 추가합니다. 기본값은 `sendemail.toCover` 구성 값이며, 그것이 지정되어 있지 않으면 기본값은 `--no-to-cover`입니다.

`--suppress-cc=<category>`

:   자동 cc를 억제할 추가 수신자 범주를 지정합니다.

    - `author`는 패치 작성자를 포함하지 않습니다.
    - `self`는 발신자를 포함하지 않습니다.
    - `cc`는 자신(self)을 제외하고 패치 헤더의 Cc 줄에 언급된 사람을 포함하지 않습니다(자신에게는 `self`를 사용하세요).
    - `bodycc`는 자신(self)을 제외하고 패치 본문(커밋 메시지)의 Cc 줄에 언급된 사람을 포함하지 않습니다(자신에게는 `self`를 사용하세요).
    - `sob`는 자신(self)을 제외하고 Signed-off-by 트레일러에 언급된 사람을 포함하지 않습니다(자신에게는 `self`를 사용하세요).
    - `misc-by`는 Signed-off-by를 제외하고(이 경우 `sob`를 사용하세요) 패치 본문의 Acked-by, Reviewed-by, Tested-by 및 기타 "-by" 줄에 언급된 사람을 포함하지 않습니다.
    - `cccmd`는 --cc-cmd를 실행하지 않습니다.
    - `body`는 `sob` + `bodycc` + `misc-by`와 동일합니다.
    - `all`은 모든 자동 cc 값을 억제합니다.

    기본값은 `sendemail.suppressCc` 구성 값입니다. 그것이 지정되어 있지 않으면, `--suppress-from`을 지정한 경우 기본값은 `self`이고, `--no-signed-off-by-cc`를 지정한 경우에는 `body`도 기본값이 됩니다.

`--suppress-from`
`--no-suppress-from`

:   설정하면 `From:` 주소를 `Cc:` 목록에 추가하지 않습니다. 기본값은 `sendemail.suppressFrom` 구성 값이며, 그것이 지정되어 있지 않으면 기본값은 `--no-suppress-from`입니다.

`--thread`
`--no-thread`

:   설정하면 보내는 각 이메일에 `In-Reply-To`와 `References` 헤더를 추가합니다. 각 메일이 바로 앞의 이메일을 참조할지(`git format-patch` 표현으로는 `deep` 스레딩), 첫 번째 이메일을 참조할지(`shallow` 스레딩)는 `--[no-]chain-reply-to`로 제어합니다.

    `--no-thread`로 비활성화하면 (`--in-reply-to`로 지정하지 않는 한) 그 헤더들을 추가하지 않습니다. 기본값은 `sendemail.thread` 구성 값이며, 그것이 지정되어 있지 않으면 기본값은 `--thread`입니다.

    `git send-email`에 In-Reply-To 헤더를 추가하도록 요청할 때 그 헤더가 이미 존재하지 않도록 하는 것은 사용자의 책임입니다(특히 `git format-patch`가 스레딩을 직접 하도록 구성될 수 있다는 점에 유의하세요). 그렇게 하지 않으면 수신자의 MUA에서 예상한 결과가 나오지 않을 수 있습니다.

`--mailmap`
`--no-mailmap`

:   mailmap 파일([gitmailmap(5)](gitmailmap.md) 참고)을 사용하여 모든 주소를 정식 실명과 이메일 주소에 매핑합니다. `git send-email`에만 적용되는 추가 mailmap 데이터는 `sendemail.mailmap.file` 또는 `sendemail.mailmap.blob` 구성 값을 사용하여 제공할 수 있습니다. 기본값은 `sendemail.mailmap`입니다.

### 관리

`--confirm=<mode>`

:   보내기 직전에 다음과 같이 확인합니다.

    - `always`는 보내기 전에 항상 확인합니다.
    - `never`는 보내기 전에 확인하지 않습니다.
    - `cc`는 send-email이 패치에서 가져온 주소를 Cc 목록에 자동으로 추가한 경우 보내기 전에 확인합니다.
    - `compose`는 --compose를 사용할 때 첫 번째 메시지를 보내기 전에 확인합니다.
    - `auto`는 `cc` + `compose`와 같습니다.

    기본값은 `sendemail.confirm` 구성 값입니다. 이 값이 지정되지 않은 경우 기본값은 `auto`이며, suppress 옵션 중 하나라도 지정되었다면 기본값은 `compose`입니다.

`--dry-run`

:   실제로 이메일을 보내는 것을 제외한 모든 작업을 수행합니다.

`--format-patch`
`--no-format-patch`

:   인수를 참조로도 파일 이름으로도 이해할 수 있을 때, 이를 format-patch 인수로 이해할지(`--format-patch`) 파일 이름으로 이해할지(`--no-format-patch`) 선택합니다. 기본적으로 이러한 충돌이 발생하면 `git send-email`은 실패합니다.

`--quiet`

:   `git send-email`의 출력을 줄입니다. 이메일당 한 줄만 출력됩니다.

`--validate`
`--no-validate`

:   패치에 대해 온전성 검사를 수행합니다. 현재 유효성 검사는 다음을 의미합니다.

    - sendemail-validate 훅이 있으면 호출합니다([githooks(5)](githooks.md) 참고).
    - 적절한 전송 인코딩(`auto`, `base64` 또는 `quoted-printable`)을 사용하지 않는 한, 998자보다 긴 줄이 포함된 패치에 대해 경고합니다. 이는 <https://www.ietf.org/rfc/rfc5322.txt>에 설명된 SMTP 제한 때문입니다.

    기본값은 `sendemail.validate`의 값입니다. 이 값이 설정되지 않은 경우 기본값은 `--validate`입니다.

`--force`

:   안전 검사에서 막히는 경우에도 이메일을 보냅니다.

### 정보

`--dump-aliases`

:   일반적인 동작 대신, 구성된 별칭 파일에 있는 짧은 별칭 이름을 알파벳순으로 한 줄에 하나씩 덤프합니다. 별칭 이름만 포함되며 확장된 이메일 주소는 포함되지 않습니다. 별칭에 대한 자세한 내용은 `sendemail.aliasesFile`을 참고하세요.

`--translate-aliases`

:   일반적인 동작 대신, 표준 입력에서 읽어 각 줄을 이메일 별칭으로 해석합니다. 구성된 별칭 파일에 따라 이를 변환합니다. 변환된 이름과 이메일 주소를 표준 출력에 한 줄에 하나씩 출력합니다. 별칭에 대한 자세한 내용은 `sendemail.aliasFile`을 참고하세요.

## 구성 {#CONFIGURATION}

이 섹션에서 이 줄 아래의 모든 내용은 [git-config(1)](git-config.md) 문서에서 선별하여 포함한 것입니다. 내용은 그 문서에 있는 것과 같습니다.

`sendemail.identity`

:   구성 ID(identity)입니다. 주어지면 `sendemail.<identity>` 하위 섹션의 값이 `sendemail` 섹션의 값보다 우선합니다. 기본 ID는 `sendemail.identity`의 값입니다.

`sendemail.smtpEncryption`

:   설명은 [git-send-email(1)](#)을 참고하세요. 이 설정은 `identity` 메커니즘의 적용을 받지 않습니다.

`sendemail.smtpSSLCertPath`

:   ca-certificates의 경로(디렉터리 또는 단일 파일)입니다. 인증서 검증을 비활성화하려면 빈 문자열로 설정합니다.

`sendemail.smtpSSLClientCert`

:   서버가 요청할 경우 제시할 클라이언트 인증서 파일의 경로입니다. 서버가 클라이언트 인증서를 검증하도록 설정되어 있을 때 필수입니다. 해당 개인 키가 파일에 포함되어 있지 않으면 `sendemail.smtpSSLClientKey` 또는 `--smtp-ssl-client-key` 옵션으로 제공해야 합니다.

`sendemail.smtpSSLClientKey`

:   클라이언트 인증서에 해당하는 클라이언트 개인 키 파일의 경로입니다. 잘못된 구성을 피하기 위해 이 구성은 `sendemail.smtpSSLClientCert` 또는 `--smtp-ssl-client-cert` 옵션과 함께 사용해야 합니다. 클라이언트 키가 클라이언트 인증서에 포함되어 있으면 개인 키의 선택은 인증서의 형식에 따라 달라집니다. 자세한 내용은 <https://metacpan.org/pod/IO::Socket::SSL>을 방문하세요.

`sendemail.<identity>.<config>`

:   아래에 나오는 `sendemail.<config>` 매개변수의 ID별 버전으로, 명령줄이나 `sendemail.identity`를 통해 이 ID가 선택되면 그 매개변수들보다 우선합니다.

`sendemail.multiEdit`

:   `true`(기본값)이면 편집해야 하는 파일(`--annotate`를 사용할 때의 패치와 `--compose`를 사용할 때의 요약)을 편집하기 위해 편집기 인스턴스를 하나만 띄웁니다. `false`이면 파일을 하나씩 차례로 편집하며, 매번 새 편집기를 띄웁니다.

`sendemail.confirm`

:   보내기 전에 확인할지에 대한 기본값을 설정합니다. `always`, `never`, `cc`, `compose`, `auto` 중 하나여야 합니다. 이 값들의 의미는 [git-send-email(1)](#) 문서의 `--confirm`을 참고하세요.

`sendemail.mailmap`

:   `true`이면 [git-send-email(1)](#)이 `--mailmap`을 가정하게 하고, 그렇지 않으면 `--no-mailmap`을 가정하게 합니다. 기본값은 `False`입니다.

`sendemail.mailmap.file`

:   [git-send-email(1)](#) 전용 보강 mailmap 파일의 위치입니다. 기본 mailmap과 `mailmap.file`이 먼저 로드됩니다. 따라서 이 파일의 항목이 기본 mailmap 위치의 항목보다 우선합니다. [gitmailmap(5)](gitmailmap.md)을 참고하세요.

`sendemail.mailmap.blob`

:   `sendemail.mailmap.file`과 같지만 값을 저장소 안의 블롭에 대한 참조로 간주합니다. `sendemail.mailmap.file`의 항목이 여기의 항목보다 우선합니다. [gitmailmap(5)](gitmailmap.md)을 참고하세요.

`sendemail.aliasesFile`

:   긴 이메일 주소를 입력하지 않으려면 이 값이 하나 이상의 이메일 별칭 파일을 가리키게 하세요. `sendemail.aliasFileType`도 함께 제공해야 합니다.

`sendemail.aliasFileType`

:   `sendemail.aliasesFile`에 지정된 파일의 형식입니다. `mutt`, `mailrc`, `pine`, `elm`, `gnus`, `sendmail` 중 하나여야 합니다.

    각 형식의 별칭 파일이 어떤 모습인지는 같은 이름의 이메일 프로그램 문서에서 확인할 수 있습니다. 표준 형식과의 차이점과 제한 사항은 아래에 설명되어 있습니다.

    `sendmail`

    :   - 따옴표로 묶인 별칭과 따옴표로 묶인 주소는 지원되지 않습니다. " 기호가 포함된 줄은 무시됩니다.
        - 파일(`/path/name`)이나 파이프(|`command`)로의 리디렉션은 지원되지 않습니다.
        - 파일 포함(`:include: /path/name`)은 지원되지 않습니다.
        - 명시적으로 지원되지 않는 구성 요소와 파서가 인식하지 못하는 그 밖의 줄에 대해서는 표준 오류 출력에 경고가 출력됩니다.

`sendemail.annotate`
`sendemail.bcc`
`sendemail.cc`
`sendemail.ccCmd`
`sendemail.chainReplyTo`
`sendemail.envelopeSender`
`sendemail.from`
`sendemail.headerCmd`
`sendemail.signedOffByCc`
`sendemail.smtpPass`
`sendemail.suppressCc`
`sendemail.suppressFrom`
`sendemail.to`
`sendemail.toCmd`
`sendemail.smtpDomain`
`sendemail.smtpServer`
`sendemail.smtpServerPort`
`sendemail.smtpServerOption`
`sendemail.smtpUser`
`sendemail.imapSentFolder`
`sendemail.useImapOnly`
`sendemail.thread`
`sendemail.transferEncoding`
`sendemail.validate`
`sendemail.xmailer`

:   이 구성 변수들은 모두 [git-send-email(1)](#) 명령줄 옵션의 기본값을 제공합니다. 자세한 내용은 해당 문서를 참고하세요.

`sendemail.outlookidfix`

:   `true`이면 [git-send-email(1)](#)이 `--outlook-id-fix`를 가정하게 하고, `false`이면 `--no-outlook-id-fix`를 가정하게 합니다. 지정하지 않으면 `--outlook-id-fix`가 지정되지 않은 것과 같은 방식으로 동작합니다.

`sendemail.signedOffCc` (사용 중단)

:   `sendemail.signedOffByCc`의 사용 중단된 별칭입니다.

`sendemail.smtpBatchSize`

:   연결당 보낼 메시지의 수로, 그 이후에는 다시 로그인합니다. 값이 `0`이거나 정의되지 않으면 모든 메시지를 하나의 연결로 보냅니다. [git-send-email(1)](#)의 `--batch-size` 옵션도 참고하세요.

`sendemail.smtpReloginDelay`

:   smtp 서버에 다시 연결하기 전에 기다릴 시간(초)입니다. [git-send-email(1)](#)의 `--relogin-delay` 옵션도 참고하세요.

`sendemail.forbidSendmailVariables`

:   흔한 구성 실수를 피하기 위해 [git-send-email(1)](#)은 `sendmail`에 대한 구성 옵션이 하나라도 있으면 경고와 함께 중단됩니다. 이 검사를 우회하려면 이 변수를 설정하세요.

## SMTP 서버 예제

### Gmail을 SMTP 서버로 사용하기

`git send-email`을 사용해 Gmail SMTP 서버를 통해 패치를 보내려면 `~/.gitconfig`를 편집해 계정 설정을 지정합니다.

```text
[sendemail]
        smtpEncryption = ssl
        smtpServer = smtp.gmail.com
        smtpUser = yourname@gmail.com
        smtpServerPort = 465
```

Gmail은 `git send-email`에 일반 비밀번호를 사용하는 것을 허용하지 않습니다. Gmail 계정에 다중 인증(multi-factor authentication)을 설정해 두었다면 `git send-email`에 사용할 앱 전용 비밀번호를 생성할 수 있습니다. <https://security.google.com/settings/security/apppasswords>를 방문하여 만드세요.

또는 앱 전용 비밀번호 대신 Gmail에서 OAuth2.0 인증을 사용할 수 있습니다. OAuth2.0은 앱 전용 비밀번호보다 안전하며, 다중 인증 설정 여부와 관계없이 동작합니다. `OAUTHBEARER`와 `XOAUTH2`는 이러한 유형의 인증에 흔히 사용되는 메커니즘이며, Gmail은 둘 다 지원합니다. 예를 들어 `OAUTHBEARER`를 사용하려면 `~/.gitconfig` 파일을 편집하여 계정 설정에 `smtpAuth = OAUTHBEARER`를 추가합니다.

```text
[sendemail]
        smtpEncryption = ssl
        smtpServer = smtp.gmail.com
        smtpUser = yourname@gmail.com
        smtpServerPort = 465
        smtpAuth = OAUTHBEARER
```

또 다른 대안은 Google이 개발한 [sendgmail](https://github.com/google/gmail-oauth2-tools/tree/master/go/sendgmail)이라는 도구를 사용하여 `git send-email`로 이메일을 보내는 것입니다.

### Microsoft Outlook을 SMTP 서버로 사용하기

Gmail과 달리 Microsoft Outlook은 더 이상 앱 전용 비밀번호를 지원하지 않습니다. 따라서 Outlook에는 OAuth2.0 인증을 사용해야 합니다. 또한 `XOAUTH2` 인증 메커니즘만 지원합니다.

`~/.gitconfig`를 편집해 Outlook 계정 설정을 지정하고 `git send-email`에서 해당 SMTP 서버를 사용합니다.

```text
[sendemail]
        smtpEncryption = tls
        smtpServer = smtp.office365.com
        smtpUser = yourname@outlook.com
        smtpServerPort = 587
        smtpAuth = XOAUTH2
```

## 패치 보내기

커밋을 메일링 리스트로 보낼 준비가 되면 다음 명령을 실행합니다.

```text
$ git format-patch --cover-letter -M origin/master -o outgoing/
$ edit outgoing/0000-*
$ git send-email outgoing/*
```

처음 실행하면 자격 증명을 묻는 프롬프트가 표시됩니다. 상황에 맞게 앱 전용 비밀번호 또는 일반 비밀번호를 입력합니다.

자격 증명 도우미가 구성되어 있으면([git-credential(1)](git-credential.md) 참고) 비밀번호가 자격 증명 저장소에 저장되므로 다음번에는 입력할 필요가 없습니다.

OAuth2.0 인증을 사용하는 경우, 프롬프트가 표시되면 비밀번호 대신 액세스 토큰을 사용해야 합니다. 온라인에서 다양한 OAuth2.0 토큰 생성기를 이용할 수 있습니다. 커뮤니티에서 유지 관리하는 자격 증명 도우미도 있습니다.

- [git-credential-gmail](https://github.com/AdityaGarg8/git-credential-email) (크로스 플랫폼, Gmail 계정 인증 전용 도우미)
- [git-credential-outlook](https://github.com/AdityaGarg8/git-credential-email) (크로스 플랫폼, Microsoft Outlook 계정 인증 전용 도우미)
- [git-credential-yahoo](https://github.com/AdityaGarg8/git-credential-email) (크로스 플랫폼, Yahoo 계정 인증 전용 도우미)
- [git-credential-aol](https://github.com/AdityaGarg8/git-credential-email) (크로스 플랫폼, AOL 계정 인증 전용 도우미)

더 많은 OAuth 기반 인증 도우미는 [gitcredentials(7)](gitcredentials.md)에서도 확인할 수 있습니다.

Proton Mail은 이메일을 보내기 위한 SMTP 서버를 제공하지 않습니다. Proton Mail 유료 고객이라면 Proton Mail이 공식 제공하는 [Proton Mail Bridge](https://proton.me/mail/bridge)를 사용하여 이메일 전송용 로컬 SMTP 서버를 만들 수 있습니다. 무료 사용자와 유료 사용자 모두 [git-protonmail](https://github.com/AdityaGarg8/git-credential-email)과 같이 커뮤니티에서 유지 관리하는 프로젝트를 사용할 수 있습니다.

참고: Perl 배포판과 함께 설치되어 있을 수 있는 다음 핵심 Perl 모듈이 필요합니다.

[MIME::Base64](https://metacpan.org/pod/MIME::Base64), [MIME::QuotedPrint](https://metacpan.org/pod/MIME::QuotedPrint), [Net::Domain](https://metacpan.org/pod/Net::Domain), [Net::SMTP](https://metacpan.org/pod/Net::SMTP).

다음 추가 Perl 모듈도 필요합니다.

[Authen::SASL](https://metacpan.org/pod/Authen::SASL)과 [Mail::Address](https://metacpan.org/pod/Mail::Address).

### `git send-email`의 `sendmailCmd` 옵션 활용하기

`git send-email`은 SMTP 서버를 통해 이메일을 보내는 것 외에도, sendmail과 유사한 명령을 지원하는 모든 애플리케이션을 통해 이메일을 보낼 수 있습니다. 자세한 내용은 위의 `--sendmail-cmd=<command>` 문서를 참고하세요. 이 기능은 다른 애플리케이션을 `git send-email`의 SMTP 클라이언트로 사용하고 싶거나, 이메일 제공업체가 이메일 전송에 SMTP 대신 독점 API를 사용하는 경우에 매우 유용할 수 있습니다.

예를 들어 많은 Linux 배포판에서 볼 수 있는 인기 SMTP 클라이언트인 [msmtp](https://marlam.de/msmtp/)를 구성하는 방법을 살펴보겠습니다. `~/.gitconfig`를 편집하여 `git-send-email`이 이메일 전송에 이를 사용하도록 지시합니다.

```text
[sendemail]
        sendmailCmd = /usr/bin/msmtp # Change this to the path where msmtp is installed
```

커뮤니티에서 유지 관리하는 이러한 도우미 몇 가지의 링크는 다음과 같습니다.

- [msmtp](https://marlam.de/msmtp/) (기능이 많은 인기 SMTP 클라이언트, Linux와 macOS에서 사용 가능)
- [git-protonmail](https://github.com/AdityaGarg8/git-credential-email) (ProtonMail API를 사용하여 이메일을 보낼 수 있는 크로스 플랫폼 클라이언트)
- [git-msgraph](https://github.com/AdityaGarg8/git-credential-email) (Microsoft Graph API를 사용하여 이메일을 보낼 수 있는 크로스 플랫폼 클라이언트)

## 주의 사항

[git-format-patch(1)](git-format-patch.md)의 출력은 [git-am(1)](git-am.md)으로 적용할 때 다른 커밋 메시지가 될 수 있습니다. 적용되는 패치도 생성된 패치와 다를 수 있으며, 패치 적용이 완전히 실패할 수도 있습니다.

다음 형식의 모든 줄은

- 대시 세 개와 줄 끝, 또는
- `diff -`로 시작하는 줄, 또는
- \`Index: \`로 시작하는 줄

패치의 시작으로 간주되며, 커밋 로그 메시지는 그러한 줄이 처음 나타나기 전에 끝납니다.

이는 커밋 메시지에 들여쓰지 않은 diff가 있을 때 특히 문제가 됩니다. 커밋 메시지의 diff가 패치 섹션과 함께 적용되거나, 패치 대상이 적용되지 않아 패치 적용 메커니즘이 오작동할 수 있습니다. 예를 들어 Markdown 코드 블록 안의 diff가 원인일 수 있습니다.

이에 대한 해결책은 문제를 일으킬 수 있는 diff나 다른 텍스트를 들여쓰는 것입니다.

메일박스에서 직접 패치를 적용하는 경우에는 이러한 충실도 손실을 쉽게 알아차릴 수 있을지도 모릅니다. 하지만 Git에서 비롯된 변경이 대량으로 적용될 수도 있으며, 이 경우에는 알아차리기가 훨씬 더 어렵습니다. 예를 들어 패치 파일을 사용하여 업스트림 저장소의 커밋 위에 변경을 적용하는 Linux 배포판이 그럴 수 있습니다. 이는 이 동작이 이메일 워크플로에만 영향을 주는 것이 아님을 보여 줍니다.

이러한 제한 때문에 `patch`(1) 같은 범용 유틸리티를 대신 사용하고 싶을 수 있습니다. 하지만 `patch`(1)는 ([git-am(1)](git-am.md)처럼) 들여쓰지 않은 diff를 찾을 뿐 아니라 들여쓴 diff도 적용하려고 시도합니다.

## 함께 보기

[git-format-patch(1)](git-format-patch.md), [git-imap-send(1)](git-imap-send.md), `mbox`(5)

## GIT

[git(1)](git.md) 모음의 일부입니다.
