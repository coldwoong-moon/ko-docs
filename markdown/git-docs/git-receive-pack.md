<!-- 원문: https://git-scm.com/docs/git-receive-pack | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-receive-pack(1)

## 이름

git-receive-pack - 저장소로 푸시된 내용 받기

## 개요

```text
git receive-pack <git-dir>
```

## 설명

*git send-pack*이 호출하며, 원격 쪽에서 전달한 정보로 저장소를 업데이트합니다.

이 명령은 보통 최종 사용자가 직접 호출하지 않습니다. 이 프로토콜의 UI는 *git send-pack* 쪽에 있으며, 이 프로그램 쌍은 원격 저장소로 업데이트를 푸시하는 데 사용하기 위한 것입니다. 풀 작업은 [git-fetch-pack(1)](git-fetch-pack.md)을 참고하세요.

이 명령은 원격 쪽에서 sha1 참조(heads/tags)를 만들고 fast-forward할 수 있게 합니다(엄밀히 말하면 *git-receive-pack*이 실행되는 곳은 로컬 쪽이지만, send-pack 쪽에 있는 사용자에게는 원격을 업데이트하는 것입니다. 헷갈리시나요?).

Documentation/howto 디렉터리에 update 훅과 post-update 훅을 사용하는 다른 실제 예시가 있습니다.

*git-receive-pack*은 receive.denyNonFastForwards 구성 옵션을 따릅니다. 이 옵션은 참조 업데이트가 fast-forward가 아닐 때 거부해야 하는지를 알려 줍니다.

동작을 조정할 수 있는 다른 여러 receive.\* 구성 옵션이 있습니다. [git-config(1)](git-config.md)를 참고하세요.

## 옵션

`<git-dir>`

:   동기화할 대상 저장소입니다.

`--http-backend-info-refs`

:   [git-http-backend(1)](git-http-backend.md)이 `$GIT_URL/info/refs`?service=git-receive-pack 요청을 처리하는 데 사용합니다. [git-upload-pack(1)](git-upload-pack.md)의 `--http-backend-info-refs`를 참고하세요.

`--skip-connectivity-check`

:   도달 가능한 객체의 추이적 폐쇄에 있는 모든 객체가 존재하는지 확인하는 연결성 검사를 건너뜁니다. 이 옵션은 Git 외부에서 자체 객체 연결성 검증을 구현하려는 서버 운영자를 위한 것입니다. 서버 쪽이 Git의 사용 방식에 대한 추가 정보를 알고 있어서, Git 자체가 할 수 없는 특정 보장에 의존하여 객체 연결성을 더 효율적으로 계산할 수 있는 경우에 유용합니다. 도달 가능한 객체의 완전한 연결성을 보장하는 신뢰할 수 있는 외부 메커니즘 없이 이 옵션을 사용하면 저장소가 손상될 위험이 있으므로, 일반적인 경우에는 사용하지 않아야 합니다.

## pre-receive 훅

참조를 업데이트하기 전에, $GIT_DIR/hooks/pre-receive 파일이 존재하고 실행 가능하면 매개변수 없이 한 번 호출됩니다. 훅의 표준 입력에는 업데이트할 참조마다 한 줄이 들어갑니다.

```text
sha1-old SP sha1-new SP refname LF
```

refname 값은 $GIT_DIR에 상대적입니다. 예를 들어 master head의 경우 "refs/heads/master"입니다. 각 refname 앞의 두 sha1 값은 업데이트 전후의 refname에 대한 객체 이름입니다. 만들 참조의 sha1-old는 0{40}이고, 삭제할 참조의 sha1-new는 0{40}입니다. 그 밖의 경우 sha1-old와 sha1-new는 저장소에 있는 유효한 객체여야 합니다.

서명된 푸시([git-push(1)](git-push.md) 참고)를 받아들일 때, 서명된 푸시 인증서는 블롭에 저장되며, 환경 변수 `GIT_PUSH_CERT`에서 그 객체 이름을 확인할 수 있습니다. 예시는 `post-receive` 훅의 설명을 참고하세요. 또한 인증서는 GPG로 검증되며, 그 결과는 다음 환경 변수로 내보내집니다.

`GIT_PUSH_CERT_SIGNER`

:   푸시 인증서에 서명한 키의 소유자 이름과 이메일 주소입니다.

`GIT_PUSH_CERT_KEY`

:   푸시 인증서에 서명한 키의 GPG 키 ID입니다.

`GIT_PUSH_CERT_STATUS`

:   푸시 인증서의 GPG 검증 상태이며, `git log` 계열 명령의 `%G`? 형식에서 사용하는 것과 같은 기호를 사용합니다([git-log(1)](git-log.md) 참고).

`GIT_PUSH_CERT_NONCE`

:   프로세스가 서명자에게 푸시 인증서에 포함하도록 요청한 논스 문자열입니다. 이 값이 푸시 인증서의 "nonce" 헤더에 기록된 값과 일치하지 않으면, 유효한 인증서이지만 별도의 "git push" 세션에서 재사용(replay)되고 있음을 나타낼 수 있습니다.

`GIT_PUSH_CERT_NONCE_STATUS`

:   `UNSOLICITED`

    :   논스를 보내도록 요청하지 않았는데 "git push --signed"가 논스를 보냈습니다.

    `MISSING`

    :   "git push --signed"가 논스 헤더를 보내지 않았습니다.

    `BAD`

    :   "git push --signed"가 가짜 논스를 보냈습니다.

    `OK`

    :   "git push --signed"가 보내도록 요청한 논스를 보냈습니다.

    `SLOP`

    :   "git push --signed"가 지금 보내도록 요청한 것과는 다르지만, 이전 세션에서 요청했던 논스를 보냈습니다. `GIT_PUSH_CERT_NONCE_SLOP` 환경 변수를 참고하세요.

`GIT_PUSH_CERT_NONCE_SLOP`

:   "git push --signed"가 지금 보내도록 요청한 것과 다른 논스를 보냈지만, 시작 시각이 현재 세션과 이 초 수만큼 차이 나는 다른 세션의 논스입니다. `GIT_PUSH_CERT_NONCE_STATUS`가 `SLOP`일 때에만 의미가 있습니다. [git-config(1)](git-config.md)의 `receive.certNonceSlop` 변수에 대한 설명도 읽어 보세요.

이 훅은 refname을 업데이트하기 전에, 그리고 fast-forward 검사를 수행하기 전에 호출됩니다.

pre-receive 훅이 0이 아닌 종료 상태로 종료되면 업데이트가 수행되지 않으며, update, post-receive, post-update 훅도 호출되지 않습니다. 이는 업데이트를 지원하지 않을 때 빠르게 빠져나오는 데 유용할 수 있습니다.

아래의 격리 환경에 대한 참고 사항을 확인하세요.

## update 훅

각 참조를 업데이트하기 전에, $GIT_DIR/hooks/update 파일이 존재하고 실행 가능하면 매개변수 세 개와 함께 참조마다 한 번씩 호출됩니다.

```text
$GIT_DIR/hooks/update refname sha1-old sha1-new
```

refname 매개변수는 $GIT_DIR에 상대적입니다. 예를 들어 master head의 경우 "refs/heads/master"입니다. 두 sha1 인수는 업데이트 전후의 refname에 대한 객체 이름입니다. 훅은 refname이 업데이트되기 전에 호출되므로, sha1-old는 0{40}(아직 그런 참조가 없다는 뜻)이거나 refname에 기록된 값과 일치해야 한다는 점에 유의하세요.

지정한 참조의 업데이트를 허용하지 않으려면 훅은 0이 아닌 상태로 종료해야 합니다. 그렇지 않으면 0으로 종료해야 합니다.

이 훅이 성공적으로 실행되었다고(종료 상태 0) 해서 참조가 실제로 업데이트된다고 보장되지는 않으며, 이는 전제 조건일 뿐입니다. 따라서 이 훅에서 알림(예: 이메일)을 보내는 것은 좋지 않습니다. 대신 post-receive 훅 사용을 고려하세요.

## post-receive 훅

모든 참조가 업데이트된(또는 업데이트가 시도된) 뒤에, 성공한 참조 업데이트가 하나라도 있고 $GIT_DIR/hooks/post-receive 파일이 존재하며 실행 가능하면, 매개변수 없이 한 번 호출됩니다. 훅의 표준 입력에는 성공적으로 업데이트된 참조마다 한 줄이 들어갑니다.

```text
sha1-old SP sha1-new SP refname LF
```

refname 값은 $GIT_DIR에 상대적입니다. 예를 들어 master head의 경우 "refs/heads/master"입니다. 각 refname 앞의 두 sha1 값은 업데이트 전후의 refname에 대한 객체 이름입니다. 만들어진 참조의 sha1-old는 0{40}이고, 삭제된 참조의 sha1-new는 0{40}입니다. 그 밖의 경우 sha1-old와 sha1-new는 저장소에 있는 유효한 객체여야 합니다.

서명된 푸시를 받아들인 뒤에는 `pre-receive` 훅에서와 마찬가지로 `GIT_PUSH_CERT*` 환경 변수를 살펴볼 수 있습니다.

이 훅을 사용하면 저장소의 업데이트를 설명하는 메일을 쉽게 생성할 수 있습니다. 다음 예시 스크립트는 저장소로 푸시된 커밋을 나열하는 메일을 참조마다 하나씩 보내고, 올바른 서명이 있는 서명된 푸시의 푸시 인증서를 로거 서비스에 기록합니다.

```text
#!/bin/sh
# mail out commit update information.
while read oval nval ref
do
        if expr "$oval" : '0*$' >/dev/null
        then
                echo "Created a new ref, with the following commits:"
                git rev-list --pretty "$nval"
        else
                echo "New commits:"
                git rev-list --pretty "$nval" "^$oval"
        fi |
        mail -s "Changes to ref $ref" commit-list@mydomain
done
# log signed push certificate, if any
if test -n "${GIT_PUSH_CERT-}" && test ${GIT_PUSH_CERT_STATUS} = G
then
        (
                echo expected nonce is ${GIT_PUSH_NONCE}
                git cat-file blob ${GIT_PUSH_CERT}
        ) | mail -s "push certificate from $GIT_PUSH_CERT_SIGNER" push-log@mydomain
fi
exit 0
```

이 훅 호출의 종료 코드는 무시되지만, 종료 코드가 0이 아니면 오류 메시지가 생성됩니다.

이 훅이 실행될 때 refname이 sha1-new를 갖고 있지 않을 수도 있다는 점에 유의하세요. *git-receive-pack*이 참조를 업데이트한 뒤, 훅이 이를 평가하기 전에 다른 사용자가 참조를 수정하면 쉽게 발생할 수 있습니다. 훅은 refname의 현재 값 대신 sha1-new에 의존하는 것이 좋습니다.

## post-update 훅

다른 모든 처리가 끝난 뒤, 업데이트된 참조가 하나라도 있고 $GIT_DIR/hooks/post-update 파일이 존재하며 실행 가능하면, 업데이트된 참조의 목록과 함께 post-update가 호출됩니다. 이를 사용하여 저장소 전체에 걸친 정리 작업을 구현할 수 있습니다.

이 훅 호출의 종료 코드는 무시됩니다. 어차피 그 시점에 *git-receive-pack*이 할 일은 종료하는 것뿐입니다.

예를 들어 저장소가 패킹되어 있고 덤(dumb) 전송으로 제공되는 경우, 이 훅을 사용하여 `git update-server-info`를 실행할 수 있습니다.

```text
#!/bin/sh
exec git update-server-info
```

## proc-receive 훅

이 훅은 [git-receive-pack(1)](#)이 호출합니다. 서버가 다중 값 구성 변수 `receive.procReceiveRefs`를 설정했고, *receive-pack*으로 보낸 명령에 일치하는 참조 이름이 있으면, 그 명령들은 내부 `execute_commands`() 함수 대신 이 훅이 실행합니다. 이 훅은 관련 참조를 업데이트하고 그 결과를 *receive-pack*에 보고할 책임이 있습니다.

## receive-report 훅

이 훅은 모든 참조 업데이트가 적용된 뒤, 클라이언트에 보고서를 보내기 전에 *git-receive-pack*이 호출합니다. 훅은 표준 입력으로 pkt-line 형식의 전체 보고서를 받으며, 훅의 표준 출력이 클라이언트에 보내는 보고서를 대체합니다. 이를 통해 훅은 결과를 다시 쓰거나 푸시를 완전히 중단할 수 있습니다. 전체 프로토콜 설명은 [githooks(5)](githooks.md)를 참고하세요.

## 격리 환경

`receive-pack`이 객체를 받아들일 때, 객체는 `$GIT_DIR/objects` 디렉터리 안의 임시 "격리(quarantine)" 디렉터리에 놓이며, `pre-receive` 훅이 완료된 뒤에만 기본 객체 저장소로 옮겨집니다. 그 전에 푸시가 실패하면 임시 디렉터리는 완전히 제거됩니다.

이로 인해 사용자에게 보이는 몇 가지 영향과 주의 사항이 있습니다.

1. 들어오는 팩의 문제, 누락된 객체 또는 `pre-receive` 훅 때문에 실패한 푸시는 디스크에 데이터를 남기지 않습니다. 이는 실패한 푸시가 반복되어 디스크가 가득 차는 것을 막는 데 대개 도움이 되지만, 디버깅을 더 어렵게 만들 수 있습니다.
2. `pre-receive` 훅이 만든 모든 객체는 격리 디렉터리에 만들어집니다(훅이 성공할 때에만 옮겨집니다).
3. `pre-receive` 훅은 격리된 객체를 가리키도록 참조를 업데이트해서는 안 됩니다. 저장소에 접근하는 다른 프로그램은 그 객체를 볼 수 없습니다(그리고 pre-receive 훅이 실패하면 그 참조는 손상됩니다). 안전을 위해 `pre-receive` 안에서 수행하는 모든 참조 업데이트는 자동으로 거부됩니다.

## 함께 보기

[git-send-pack(1)](git-send-pack.md), [gitnamespaces(7)](gitnamespaces.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
