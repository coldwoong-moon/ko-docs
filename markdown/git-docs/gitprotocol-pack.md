<!-- 원문: https://git-scm.com/docs/gitprotocol-pack | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# gitprotocol-pack(5)

## 이름

gitprotocol-pack - 네트워크를 통한 팩 전송 방식

## 개요

```text
<over-the-wire-protocol>
```

## 설명

Git은 ssh://, git://, http:// 및 file:// 전송을 통해 팩 파일로 데이터를 전송하는 것을 지원합니다. 클라이언트에서 서버로 데이터를 푸시하는 프로토콜과 서버에서 클라이언트로 데이터를 페치하는 프로토콜, 두 벌의 프로토콜이 있습니다. 세 가지 전송(ssh, git, file)은 데이터를 전송하는 데 같은 프로토콜을 사용합니다. http는 [gitprotocol-http(5)](gitprotocol-http.md)에 문서화되어 있습니다.

표준 Git 구현에서 호출되는 프로세스는 데이터를 페치할 때 서버 쪽의 *upload-pack*과 클라이언트 쪽의 *fetch-pack*이고, 데이터를 푸시할 때 서버의 *receive-pack*과 클라이언트의 *send-pack*입니다. 이 프로토콜은 서버가 현재 서버에 무엇이 있는지 클라이언트에 알려 주고, 그다음 어느 한쪽을 완전히 업데이트하기 위해 보낼 가장 적은 양의 데이터를 양쪽이 협상하는 방식으로 동작합니다.

## pkt-line 형식

아래 설명은 [gitprotocol-common(5)](gitprotocol-common.md)에 설명된 pkt-line 형식을 기반으로 합니다. 문법에 `PKT-LINE`(`...`)이 나오면, 달리 언급하지 않는 한 일반적인 pkt-line LF 규칙이 적용됩니다. 즉, 보내는 쪽은 LF를 포함하는 것이 좋지만(SHOULD), 받는 쪽은 LF가 없더라도 문제 삼아서는 안 됩니다(MUST NOT).

오류 패킷은 오류 문자열을 담은 특수한 pkt-line입니다.

```text
  error-line     =  PKT-LINE("ERR" SP explanation-text)
```

프로토콜 전체에서 `PKT-LINE`(`...`)이 예상되는 곳에 오류 패킷을 보낼 수 있습니다(MAY). 클라이언트나 서버가 이 패킷을 보내면 이 프로토콜에 정의된 데이터 전송 과정은 종료됩니다.

## 전송

팩 파일 프로토콜이 시작되는 전송은 세 가지입니다.

Git 전송은 단순하고 인증이 없는 서버로, 클라이언트가 통신하려는 명령(거의 항상 *upload-pack*이지만, Git 서버를 전역적으로 쓰기 가능하도록 구성할 수 있으며 이 경우 *receive- pack* 시작도 허용됨)을 받아 실행하고 요청한 프로세스에 연결합니다.

SSH 전송에서는 클라이언트가 SSH 프로토콜을 통해 서버에서 *upload-pack*이나 *receive-pack* 프로세스를 실행한 다음, SSH 연결을 통해 호출된 그 프로세스와 통신합니다.

file:// 전송은 *upload-pack*이나 *receive-pack* 프로세스를 로컬에서 실행하고 파이프를 통해 통신합니다.

## 추가 매개변수

이 프로토콜은 클라이언트가 서버에 보내는 첫 메시지에 추가 정보를 보낼 수 있는 메커니즘을 제공합니다. 이를 "추가 매개변수(Extra Parameters)"라고 하며 Git, SSH, HTTP 프로토콜에서 지원합니다.

각 추가 매개변수는 `<key>=<value>` 또는 `<key>` 형식입니다.

이런 추가 매개변수를 받은 서버는 인식하지 못하는 모든 키를 무시해야 합니다(MUST). 현재 인식되는 추가 매개변수는 값이 *1* 또는 *2*인 "version"뿐입니다. 프로토콜 버전 2에 대한 자세한 내용은 [gitprotocol-v2(5)](gitprotocol-v2.md)를 참고하세요.

## Git 전송

Git 전송은 pkt-line 형식을 사용하여 명령과 저장소를 보내는 것으로 시작하며, 그 뒤에 NUL 바이트와 NUL 바이트로 끝나는 호스트 이름 매개변수가 이어집니다.

```text
0033git-upload-pack /project.git\0host=myserver.com\0
```

전송은 NUL 바이트를 하나 더 추가한 다음 NUL로 끝나는 문자열을 하나 이상 추가하여 추가 매개변수를 보낼 수 있습니다.

```text
003egit-upload-pack /project.git\0host=myserver.com\0\0version=1\0
```

```text
git-proto-request = request-command SP pathname NUL
      [ host-parameter NUL ] [ NUL extra-parameters ]
request-command   = "git-upload-pack" / "git-receive-pack" /
      "git-upload-archive"   ; case sensitive
pathname          = *( %x01-ff ) ; exclude NUL
host-parameter    = "host=" hostname [ ":" port ]
extra-parameters  = 1*extra-parameter
extra-parameter   = 1*( %x01-ff ) NUL
```

host-parameter는 git-daemon의 이름 기반 가상 호스팅에 사용됩니다. git daemon의 --interpolated-path 옵션과 %H/%CH 형식 문자를 참고하세요.

기본적으로 Git 클라이언트가 Git 프로토콜을 통해 서버 쪽의 *upload-pack* 프로세스에 연결하기 위해 하는 일은 다음과 같습니다.

```text
$ echo -e -n \
  "003agit-upload-pack /schacon/gitbook.git\0host=example.com\0" |
  nc -v example.com 9418
```

## SSH 전송

SSH를 통해 *upload-pack*이나 *receive-pack* 프로세스를 시작하는 것은 SSH 원격 실행으로 서버에서 바이너리를 실행하는 것입니다. 기본적으로 다음을 실행하는 것과 같습니다.

```text
$ ssh git.example.com "git-upload-pack '/project.git'"
```

서버가 특정 사용자에 대해 SSH를 통한 Git 푸시와 풀을 지원하려면, 그 사용자는 로그인 시 제공되는 SSH 셸을 통해 이 명령 중 하나 또는 둘 다를 실행할 수 있어야 합니다. 일부 시스템에서는 셸 접근이 이 두 명령만, 심지어 그중 하나만 실행할 수 있도록 제한됩니다.

ssh:// 형식 URI에서는 URI의 경로가 절대 경로이므로, 호스트 이름(또는 포트 번호) 뒤의 */*가 인수로 전송되고 원격 *git-upload-pack*이 이를 그대로 읽습니다. 따라서 사실상 원격 파일 시스템의 절대 경로가 됩니다.

```text
   git clone ssh://user@example.com/project.git
  |
  v
ssh user@example.com "git-upload-pack '/project.git'"
```

"user@host:path" 형식 URI에서는 Git 클라이언트가 다음을 실행하므로 사용자의 홈 디렉터리를 기준으로 한 상대 경로가 됩니다.

```text
   git clone user@example.com:project.git
    |
    v
ssh user@example.com "git-upload-pack 'project.git'"
```

예외는 *~*를 사용하는 경우로, 이때는 맨 앞의 */* 없이 실행합니다.

```text
   ssh://user@example.com/~alice/project.git,
    |
    v
ssh user@example.com "git-upload-pack '~alice/project.git'"
```

`protocol.version` 구성 변수의 값에 따라 Git은 GIT_PROTOCOL 환경 변수에 콜론으로 구분한 문자열로 추가 매개변수를 보내려고 시도할 수 있습니다. 이는 `ssh.variant` 구성 변수가 ssh 명령이 환경 변수를 인수로 전달하는 것을 지원한다고 나타내는 경우에만 수행됩니다.

여기서 기억할 점이 몇 가지 있습니다.

- "명령 이름"은 하이픈을 넣어 표기하지만(예: *git-upload-pack*), 클라이언트가 재정의할 수 있습니다.
- 저장소 경로는 항상 작은따옴표로 인용됩니다.

## 서버에서 데이터 페치하기

한 Git 저장소가 다른 저장소에 있는 데이터를 얻으려 할 때, 첫 번째 저장소는 두 번째 저장소에서 *페치*할 수 있습니다. 이 작업은 서버에는 있지만 클라이언트에는 없는 데이터가 무엇인지 알아낸 다음, 그 데이터를 팩 파일 형식으로 클라이언트에 스트리밍합니다.

## 참조 검색

클라이언트가 처음 연결하면 서버는 버전 번호("version=1"이 추가 매개변수로 전송된 경우)와, 서버에 있는 각 참조(모든 브랜치와 태그)의 목록을 각 참조가 현재 가리키는 객체 이름과 함께 즉시 응답합니다.

```text
 $ echo -e -n "0045git-upload-pack /schacon/gitbook.git\0host=example.com\0\0version=1\0" |
    nc -v example.com 9418
 000eversion 1
 00887217a7c7e582c46cec22a130adf4b9d7d950fba0 HEAD\0multi_ack thin-pack
side-band side-band-64k ofs-delta shallow no-progress include-tag
 00441d3fcd5ced445d1abc402225c0b8a1299641f497 refs/heads/integration
 003f7217a7c7e582c46cec22a130adf4b9d7d950fba0 refs/heads/master
 003cb88d2441cac0977faf98efc80305012112238d9d refs/tags/v0.9
 003c525128480b96c89e6418b1e40909bf6c5b2d580f refs/tags/v1.0
 003fe92df48743b7bc7d26bcaabfddde0a1e20cae47c refs/tags/v1.0^{}
 0000
```

반환되는 응답은 각 참조와 현재 값을 설명하는 pkt-line 스트림입니다. 스트림은 C 로캘 순서에 따라 이름순으로 정렬해야 합니다(MUST).

HEAD가 유효한 참조이면 HEAD는 첫 번째로 알려지는 참조로 나타나야 합니다(MUST). HEAD가 유효한 참조가 아니면 HEAD는 알림 목록에 전혀 나타나서는 안 되지만(MUST NOT), 다른 참조는 여전히 나타날 수 있습니다.

스트림은 첫 번째 참조의 NUL 뒤에 기능 선언을 포함해야 합니다(MUST). 참조의 peel된 값(즉, "ref^{}")이 제시되는 경우 참조 자체 바로 뒤에 있어야 합니다(MUST). 규격을 준수하는 서버는 참조가 주석이 달린 태그이면 peel해야 합니다(MUST).

```text
  advertised-refs  =  *1("version 1")
                      (no-refs / list-of-refs)
                      *shallow
                      flush-pkt

  no-refs          =  PKT-LINE(zero-id SP "capabilities^{}"
                      NUL capability-list)

  list-of-refs     =  first-ref *other-ref
  first-ref        =  PKT-LINE(obj-id SP refname
                      NUL capability-list)

  other-ref        =  PKT-LINE(other-tip / other-peeled)
  other-tip        =  obj-id SP refname
  other-peeled     =  obj-id SP refname "^{}"

  shallow          =  PKT-LINE("shallow" SP obj-id)

  capability-list  =  capability *(SP capability)
  capability       =  1*(LC_ALPHA / DIGIT / "-" / "_")
  LC_ALPHA         =  %x61-7A
```

서버와 클라이언트는 obj-id에 소문자를 사용해야 하며(MUST), 양쪽 모두 obj-id를 대소문자를 구분하지 않는 것으로 취급해야 합니다(MUST).

허용되는 서버 기능의 목록과 설명은 protocol-capabilities.txt를 참고하세요.

## 팩 파일 협상

참조와 기능을 검색한 후, 팩 데이터가 필요하지 않으면 클라이언트는 flush-pkt을 보내 이제 정상적으로 종료하고 연결을 끊어도 된다고 서버에 알려 연결을 종료하기로 결정할 수 있습니다. 이는 ls-remote 명령에서 일어날 수 있으며, 클라이언트가 이미 최신 상태일 때도 일어날 수 있습니다.

그렇지 않으면 협상 단계로 들어갑니다. 이 단계에서 클라이언트와 서버는 클라이언트가 원하는 객체, 얕은 객체(있는 경우), 원하는 최대 커밋 깊이(있는 경우)를 서버에 알려 전송에 필요한 최소한의 팩 파일이 무엇인지 결정합니다. 클라이언트는 또한 첫 번째 *want* 줄과 함께, 서버가 할 수 있다고 말한 기능 중 적용되기를 원하는 기능의 목록을 보냅니다.

```text
  upload-request    =  want-list
                       *shallow-line
                       *1depth-request
                       [filter-request]
                       flush-pkt

  want-list         =  first-want
                       *additional-want

  shallow-line      =  PKT-LINE("shallow" SP obj-id)

  depth-request     =  PKT-LINE("deepen" SP depth) /
                       PKT-LINE("deepen-since" SP timestamp) /
                       PKT-LINE("deepen-not" SP ref)

  first-want        =  PKT-LINE("want" SP obj-id SP capability-list)
  additional-want   =  PKT-LINE("want" SP obj-id)

  depth             =  1*DIGIT

  filter-request    =  PKT-LINE("filter" SP filter-spec)
```

클라이언트는 참조 검색 단계에서 원하는 모든 obj-id를 *want* 줄로 보내야 합니다(MUST). 클라이언트는 요청 본문에 *want* 명령을 하나 이상 보내야 합니다(MUST). 클라이언트는 참조 검색으로 얻은 응답에 나타나지 않은 obj-id를 *want* 명령에서 언급해서는 안 됩니다(MUST NOT).

서버가 클라이언트 기록의 한계를 알 수 있도록, 클라이언트는 얕은 사본만 가진(즉, 커밋의 부모를 갖고 있지 않은) 모든 obj-id를 *shallow* 줄로 써야 합니다(MUST).

이제 클라이언트는 이 트랜잭션에 대해 원하는 최대 커밋 기록 깊이, 즉 기록의 끝에서부터 원하는 커밋의 개수를 (있는 경우) *deepen* 줄로 보냅니다. 깊이 0은 깊이 요청을 하지 않는 것과 같습니다. 클라이언트는 이 깊이를 넘는 커밋을 받기를 원하지 않으며, 그런 커밋을 완성하는 데만 필요한 객체도 원하지 않습니다. 그 결과 부모를 받지 못한 커밋은 얕은 것으로 정의되고 서버에서 그렇게 표시됩니다. 이 정보는 다음 단계에서 클라이언트로 전송됩니다.

클라이언트는 여러 필터링 기법 중 하나를 사용하여 pack-objects가 팩 파일에서 여러 객체를 생략하도록 선택적으로 요청할 수 있습니다. 이는 부분 클론과 부분 페치 작업에 사용하기 위한 것입니다. filter-spec 값을 충족하지 않는 객체는 *want* 줄에서 명시적으로 요청하지 않는 한 생략됩니다. 가능한 filter-spec 값은 `rev-list`를 참고하세요.

모든 *want*와 *shallow*(그리고 선택적 *deepen*)가 전송되면, 클라이언트는 목록 전송을 마쳤음을 서버 쪽에 알리기 위해 flush-pkt을 보내야 합니다(MUST).

그렇지 않고 클라이언트가 양수 깊이 요청을 보냈으면, 서버는 어떤 커밋이 얕고 어떤 커밋이 얕지 않을지 결정하여 이 정보를 클라이언트에 보냅니다. 클라이언트가 양수 깊이를 요청하지 않았으면 이 단계는 건너뜁니다.

```text
  shallow-update   =  *shallow-line
                      *unshallow-line
                      flush-pkt

  shallow-line     =  PKT-LINE("shallow" SP obj-id)

  unshallow-line   =  PKT-LINE("unshallow" SP obj-id)
```

클라이언트가 양수 깊이를 요청했으면, 서버는 원하는 깊이보다 깊지 않은 커밋의 집합을 계산합니다. 커밋 집합은 클라이언트의 want에서 시작합니다.

서버는 그 결과로 부모가 전송되지 않을 각 커밋에 대해 *shallow* 줄을 씁니다. 서버는 클라이언트가 얕다고 알렸지만 현재 요청된 깊이에서는 더 이상 얕지 않은(즉, 이제 부모가 전송될) 각 커밋에 대해 *unshallow* 줄을 씁니다. 서버는 클라이언트가 얕다고 알리지 않은 것을 unshallow로 표시해서는 안 됩니다(MUST NOT).

이제 클라이언트는 *have* 줄을 사용하여 가지고 있는 obj-id의 목록을 보내고, 서버는 이를 바탕으로 클라이언트에 필요한 객체만 담은 팩 파일을 만들 수 있습니다. multi_ack 모드에서 표준 구현은 이를 한 번에 최대 32개까지 보낸 다음 flush-pkt을 보냅니다. 표준 구현은 미리 진행하여 다음 32개를 즉시 보내므로, 항상 32개 블록 하나가 "전송 중"인 상태가 됩니다.

```text
  upload-haves      =  have-list
                       compute-end

  have-list         =  *have-line
  have-line         =  PKT-LINE("have" SP obj-id)
  compute-end       =  flush-pkt / PKT-LINE("done")
```

서버는 *have* 줄을 읽으면, 클라이언트가 가지고 있다고 말한 obj-id 중 서버에도 있는 것에 ACK로 응답합니다. 서버는 클라이언트가 선택한 ack 모드에 따라 obj-id에 다르게 ACK합니다.

multi_ack 모드에서는 다음과 같습니다.

- 서버는 모든 공통 커밋에 대해 *ACK obj-id continue*로 응답합니다.
- 서버가 수용할 수 있는 공통 기반 커밋을 찾아 팩 파일을 만들 준비가 되면, 모든 *have* obj-id에 대해 무조건 클라이언트에 ACK를 돌려보냅니다.
- 그런 다음 서버는 *NAK*을 보내고 클라이언트의 다른 응답, 즉 *done*이나 또 다른 *have* 줄의 목록을 기다립니다.

multi_ack_detailed 모드에서는 다음과 같습니다.

- 서버는 ACK를 구분하여, 데이터를 보낼 준비가 되었음은 *ACK obj-id ready* 줄로 알리고, 식별된 공통 커밋은 *ACK obj-id common* 줄로 알립니다.

multi_ack도 multi_ack_detailed도 없는 경우에는 다음과 같습니다.

- *upload-pack*은 처음 찾은 공통 객체에 대해 "ACK obj-id"를 보냅니다. 그 후에는 클라이언트가 "done"을 보낼 때까지 아무것도 말하지 않습니다.
- *upload-pack*은 아직 공통 객체를 찾지 못했으면 flush-pkt에 대해 "NAK"을 보냅니다. 이미 찾아서 ACK를 보냈다면 flush-pkt에 대해 아무것도 보내지 않습니다.

서버가 효율적인 팩 파일을 보내기에 충분한 정보를 가지고 있다고 판단할 수 있을 만큼 클라이언트가 충분한 ACK 응답을 받은 후(표준 구현에서는 --date-order 큐에 남은 모든 것을 서버와 공통인 것으로 표시할 수 있을 만큼 충분한 ACK를 받았거나 --date-order 큐가 비었을 때 이렇게 판단함), 또는 클라이언트가 포기하기로 결정한 경우(표준 구현에서는 클라이언트가 256개의 *have* 줄을 보냈는데 서버가 그중 하나도 ACK하지 않았을 때 이렇게 결정함. 이는 공통된 것이 없으므로 서버가 모든 객체를 그냥 보내야 함을 뜻함), 클라이언트는 *done* 명령을 보냅니다. *done* 명령은 클라이언트가 팩 파일 데이터를 받을 준비가 되었음을 서버에 알립니다.

그러나 표준 클라이언트 구현에서 256개 제한은 이전 라운드에서 "ACK %s continue"를 하나 이상 받은 경우에**만** 켜집니다. 이는 완전히 포기하기 전에 공통 조상을 하나 이상 찾도록 보장하는 데 도움이 됩니다.

클라이언트로부터 *done* 줄을 읽으면 서버는 마지막 *ACK obj-id*를 보내거나 *NAK*을 보냅니다. *obj-id*는 공통인 것으로 판단된 마지막 커밋의 객체 이름입니다. 서버는 공통 기반이 하나 이상 있고 multi_ack이나 multi_ack_detailed가 활성화된 경우에만 *done* 후에 ACK를 보냅니다. 공통 기반을 찾지 못한 경우 서버는 항상 *done* 후에 NAK을 보냅니다.

*ACK*나 *NAK* 대신 서버는 오류 메시지를 보낼 수 있습니다(예: 클라이언트로부터 받은 *want* 줄의 객체를 인식하지 못하는 경우).

그런 다음 서버는 팩 파일 데이터를 보내기 시작합니다.

```text
  server-response = *ack_multi ack / nak
  ack_multi       = PKT-LINE("ACK" SP obj-id ack_status)
  ack_status      = "continue" / "common" / "ready"
  ack             = PKT-LINE("ACK" SP obj-id)
  nak             = PKT-LINE("NAK")
```

간단한 클론은 다음과 같을 수 있습니다(*have* 줄 없음).

```text
   C: 0054want 74730d410fcb6603ace96f1dc55ea6196122532d multi_ack \
     side-band-64k ofs-delta\n
   C: 0032want 7d1665144a3a975c05f1f43902ddaf084e784dbe\n
   C: 0032want 5a3f6be755bbb7deae50065988cbfa1ffa9ab68a\n
   C: 0032want 7e47fe2bd8d01d481f44d7af0531bd93d3b21c01\n
   C: 0032want 74730d410fcb6603ace96f1dc55ea6196122532d\n
   C: 0000
   C: 0009done\n

   S: 0008NAK\n
   S: [PACKFILE]
```

증분 업데이트(페치) 응답은 다음과 같을 수 있습니다.

```text
   C: 0054want 74730d410fcb6603ace96f1dc55ea6196122532d multi_ack \
     side-band-64k ofs-delta\n
   C: 0032want 7d1665144a3a975c05f1f43902ddaf084e784dbe\n
   C: 0032want 5a3f6be755bbb7deae50065988cbfa1ffa9ab68a\n
   C: 0000
   C: 0032have 7e47fe2bd8d01d481f44d7af0531bd93d3b21c01\n
   C: [30 more have lines]
   C: 0032have 74730d410fcb6603ace96f1dc55ea6196122532d\n
   C: 0000

   S: 003aACK 7e47fe2bd8d01d481f44d7af0531bd93d3b21c01 continue\n
   S: 003aACK 74730d410fcb6603ace96f1dc55ea6196122532d continue\n
   S: 0008NAK\n

   C: 0009done\n

   S: 0031ACK 74730d410fcb6603ace96f1dc55ea6196122532d\n
   S: [PACKFILE]
```

## 팩 파일 데이터

클라이언트에 보내야 하는 최소 데이터 양에 대한 클라이언트와 서버의 협상이 끝났으므로, 이제 서버는 필요한 데이터를 팩 파일 형식으로 구성하여 보냅니다.

팩 파일 자체가 실제로 어떤 모습인지는 [gitformat-pack(5)](gitformat-pack.md)을 참고하세요.

클라이언트가 *side-band*나 *side-band-64k* 기능을 지정했으면 서버는 팩 파일 데이터를 다중화하여 보냅니다.

각 패킷은 뒤따르는 데이터 양의 packet-line 길이로 시작하고, 그 뒤에 이어지는 데이터가 어느 사이드밴드로 들어오는지 지정하는 1바이트가 옵니다.

*side-band* 모드에서는 최대 999바이트의 데이터와 제어 코드 1개, 즉 pkt-line 하나에 총 최대 1000바이트를 보냅니다. *side-band-64k* 모드에서는 최대 65519바이트의 데이터와 제어 코드 1개, 즉 pkt-line 하나에 총 최대 65520바이트를 보냅니다.

사이드밴드 바이트는 *1*, *2* 또는 *3*입니다. 사이드밴드 *1*에는 팩 파일 데이터가 들어 있고, 사이드밴드 *2*는 클라이언트가 보통 표준 오류에 출력하는 진행 상황 정보에 사용하며, 사이드밴드 *3*은 오류 정보에 사용합니다.

*side-band* 기능이 지정되지 않았으면 서버는 다중화 없이 전체 팩 파일을 스트리밍합니다.

## 서버로 데이터 푸시하기

서버로 데이터를 푸시하면 서버에서 *receive-pack* 프로세스가 호출됩니다. 이 프로세스를 통해 클라이언트는 어떤 참조를 업데이트해야 하는지 알려 준 다음, 그 새 참조가 완전해지기 위해 서버에 필요한 모든 데이터를 보낼 수 있습니다. 모든 데이터를 받아 검증하고 나면 서버는 참조를 클라이언트가 지정한 대로 업데이트합니다.

## 인증

프로토콜 자체에는 인증 메커니즘이 없습니다. 인증은 *receive-pack* 프로세스가 호출되기 전에 SSH 같은 전송에서 처리해야 합니다. *receive-pack*을 Git 전송으로 구성하면, 이 전송에는 인증이 없으므로 그 포트(9418)에 접근할 수 있는 누구나 해당 저장소에 쓸 수 있습니다.

## 참조 검색

참조 검색 단계는 페치 프로토콜과 거의 같은 방식으로 수행됩니다. 서버에 있는 각 참조의 obj-id와 이름을 packet-line 형식으로 클라이언트에 보내고, 그 뒤에 flush-pkt을 보냅니다. 유일한 실질적 차이는 기능 목록이 다르다는 점입니다. 가능한 값은 *report-status*, *report-status-v2*, *delete-refs*, *ofs-delta*, *atomic*, *push-options*뿐입니다.

## 참조 업데이트 요청과 팩 파일 전송

서버의 참조가 어떤 상태인지 알게 되면 클라이언트는 참조 업데이트 요청의 목록을 보낼 수 있습니다. 업데이트하려는 서버의 각 참조에 대해, 현재 서버에 있는 obj-id, 클라이언트가 업데이트하려는 obj-id, 참조의 이름을 나열한 줄을 보냅니다.

이 목록 뒤에는 flush-pkt이 옵니다.

```text
  update-requests   =  *shallow ( command-list | push-cert )

  shallow           =  PKT-LINE("shallow" SP obj-id)

  command-list      =  PKT-LINE(command NUL capability-list)
                       *PKT-LINE(command)
                       flush-pkt

  command           =  create / delete / update
  create            =  zero-id SP new-id  SP name
  delete            =  old-id  SP zero-id SP name
  update            =  old-id  SP new-id  SP name

  old-id            =  obj-id
  new-id            =  obj-id

  push-cert         = PKT-LINE("push-cert" NUL capability-list LF)
                      PKT-LINE("certificate version 0.1" LF)
                      PKT-LINE("pusher" SP ident LF)
                      PKT-LINE("pushee" SP url LF)
                      PKT-LINE("nonce" SP nonce LF)
                      *PKT-LINE("push-option" SP push-option LF)
                      PKT-LINE(LF)
                      *PKT-LINE(command LF)
                      *PKT-LINE(gpg-signature-lines LF)
                      PKT-LINE("push-cert-end" LF)

  push-option       =  1*( VCHAR | SP )
```

서버가 *push-options* 기능을 알렸고 클라이언트가 위의 기능 목록의 일부로 *push-options*를 지정했으면, 클라이언트는 이어서 푸시 옵션과 그 뒤의 flush-pkt을 보냅니다.

```text
  push-options      =  *PKT-LINE(push-option) flush-pkt
```

이전 Git 서버와의 하위 호환성을 위해, 클라이언트가 푸시 인증서와 푸시 옵션을 보내는 경우 푸시 옵션을 푸시 인증서 안에 포함하고 푸시 인증서 뒤에도 보내야 합니다(MUST). (인증서 안의 푸시 옵션에는 접두사가 붙지만 인증서 뒤의 푸시 옵션에는 붙지 않습니다.) 이 두 목록은 접두사를 제외하면 같아야 합니다(MUST).

그다음 서버가 새 참조를 완성하는 데 필요한 모든 객체가 들어 있어야 하는 팩 파일이 전송됩니다.

```text
  packfile          =  "PACK" 28*(OCTET)
```

받는 쪽이 delete-refs를 지원하지 않으면, 보내는 쪽은 delete 명령을 요청해서는 안 됩니다(MUST NOT).

받는 쪽이 push-cert를 지원하지 않으면, 보내는 쪽은 push-cert 명령을 보내서는 안 됩니다(MUST NOT). push-cert 명령을 보내는 경우 command-list를 보내서는 안 되며(MUST NOT), 대신 푸시 인증서에 기록된 명령을 사용합니다.

사용한 명령이 *delete*뿐이면 팩 파일을 보내서는 안 됩니다(MUST NOT).

create나 update 명령을 사용하면, 서버에 필요한 모든 객체가 이미 있더라도 팩 파일을 보내야 합니다(MUST). 이 경우 클라이언트는 빈 팩 파일을 보내야 합니다(MUST). 이런 일은 클라이언트가 기존 obj-id를 가리키는 새 브랜치나 태그를 만드는 경우에만 일어날 가능성이 높습니다.

서버는 팩 파일을 받아 푼 다음, 업데이트되는 각 참조가 요청을 처리하는 동안 변경되지 않았는지(obj-id가 여전히 old-id와 같은지) 검증하고, 업데이트를 받아들일 수 있는지 확인하기 위해 update 훅을 실행합니다. 이 모든 것에 문제가 없으면 서버는 참조를 업데이트합니다.

## 푸시 인증서

푸시 인증서는 헤더 줄의 집합으로 시작합니다. 헤더와 빈 줄 뒤에 프로토콜 명령이 한 줄에 하나씩 이어집니다. push-cert PKT-LINE의 끝 LF는 선택 사항이 *아니며* 반드시 있어야 합니다.

현재 다음 헤더 필드가 정의되어 있습니다.

`pusher` ident

:   "Human Readable Name &lt;email@address&gt;" 형식으로 GPG 키를 식별합니다.

`pushee` url

:   `git push`를 실행한 사용자가 푸시하려고 한 저장소 URL(URL에 인증 자료가 들어 있으면 익명화됨)입니다.

`nonce` nonce

:   재전송 공격을 막기 위해, 받는 저장소가 푸시하는 사용자에게 인증서에 포함하도록 요청한 *nonce* 문자열입니다.

GPG 서명 줄은 서명 블록이 시작되기 전까지 푸시 인증서에 기록된 내용에 대한 분리된 서명입니다. 분리된 서명은 명령을 푸시한 사람이 내렸음을 증명하는 데 사용되며, 푸시한 사람은 서명자여야 합니다.

## 상태 보고

보내는 쪽에서 팩 데이터를 받은 후, *report-status*나 *report-status-v2* 기능이 적용되어 있으면 받는 쪽은 보고를 보냅니다. 이는 그 업데이트에서 일어난 일을 짧게 나열한 것입니다. 먼저 팩 파일 풀기의 상태를 *unpack ok* 또는 *unpack [error]*로 나열합니다. 그런 다음 업데이트하려고 시도한 각 참조의 상태를 나열합니다. 각 줄은 업데이트에 성공했으면 *ok [refname]*, 실패했으면 *ng [refname] [error]*입니다.

```text
  report-status     = unpack-status
                      1*(command-status)
                      flush-pkt

  unpack-status     = PKT-LINE("unpack" SP unpack-result)
  unpack-result     = "ok" / error-msg

  command-status    = command-ok / command-fail
  command-ok        = PKT-LINE("ok" SP refname)
  command-fail      = PKT-LINE("ng" SP refname SP error-msg)

  error-msg         = 1*(OCTET) ; where not "ok"
```

*report-status-v2* 기능은 *proc-receive* 훅이 다시 쓴 참조의 보고를 지원하기 위해 새 옵션 줄을 추가하여 프로토콜을 확장합니다. *proc-receive* 훅은 의사 참조에 대한 명령을 처리할 수 있으며, 이 명령은 하나 이상의 참조를 만들거나 업데이트할 수 있고, 각 참조는 이름, new-oid, old-oid가 다를 수 있습니다.

```text
  report-status-v2  = unpack-status
                      1*(command-status-v2)
                      flush-pkt

  unpack-status     = PKT-LINE("unpack" SP unpack-result)
  unpack-result     = "ok" / error-msg

  command-status-v2 = command-ok-v2 / command-fail
  command-ok-v2     = command-ok
                      *option-line

  command-ok        = PKT-LINE("ok" SP refname)
  command-fail      = PKT-LINE("ng" SP refname SP error-msg)

  error-msg         = 1*(OCTET) ; where not "ok"

  option-line       = *1(option-refname)
                      *1(option-old-oid)
                      *1(option-new-oid)
                      *1(option-forced-update)

  option-refname    = PKT-LINE("option" SP "refname" SP refname)
  option-old-oid    = PKT-LINE("option" SP "old-oid" SP obj-id)
  option-new-oid    = PKT-LINE("option" SP "new-oid" SP obj-id)
  option-force      = PKT-LINE("option" SP "forced-update")
```

업데이트는 여러 이유로 실패할 수 있습니다. 참조 검색 단계가 처음 전송된 이후 참조가 변경되었을 수 있으며, 이는 그 사이에 누군가 푸시했음을 뜻합니다. 푸시하는 참조가 fast-forward가 아닌 참조이고 update 훅이나 구성이 이를 허용하지 않도록 설정되어 있을 수도 있습니다. 또한 일부 참조는 업데이트되고 다른 참조는 거부될 수 있습니다.

클라이언트/서버 통신의 예는 다음과 같을 수 있습니다.

```text
   S: 006274730d410fcb6603ace96f1dc55ea6196122532d refs/heads/local\0report-status delete-refs ofs-delta\n
   S: 003e7d1665144a3a975c05f1f43902ddaf084e784dbe refs/heads/debug\n
   S: 003f74730d410fcb6603ace96f1dc55ea6196122532d refs/heads/master\n
   S: 003d74730d410fcb6603ace96f1dc55ea6196122532d refs/heads/team\n
   S: 0000

   C: 00677d1665144a3a975c05f1f43902ddaf084e784dbe 74730d410fcb6603ace96f1dc55ea6196122532d refs/heads/debug\n
   C: 006874730d410fcb6603ace96f1dc55ea6196122532d 5a3f6be755bbb7deae50065988cbfa1ffa9ab68a refs/heads/master\n
   C: 0000
   C: [PACKDATA]

   S: 000eunpack ok\n
   S: 0018ok refs/heads/debug\n
   S: 002ang refs/heads/master non-fast-forward\n
```

## GIT

[git(1)](git.md) 모음의 일부입니다.
