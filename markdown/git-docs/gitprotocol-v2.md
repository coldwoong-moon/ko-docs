<!-- 원문: https://git-scm.com/docs/gitprotocol-v2 | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# gitprotocol-v2(5)

## 이름

gitprotocol-v2 - Git 와이어 프로토콜, 버전 2

## 개요

```text
<over-the-wire-protocol>
```

## 설명

이 문서는 Git 와이어 프로토콜 버전 2의 명세를 제시합니다. 프로토콜 v2는 다음과 같은 점에서 v1을 개선합니다.

- 여러 서비스 이름 대신 단일 서비스가 여러 명령을 지원합니다.
- 기능이 프로토콜의 자체 부분으로 옮겨져 더 이상 NUL 바이트 뒤에 숨겨지거나 pkt-line 크기로 제한되지 않으므로 쉽게 확장할 수 있습니다.
- NUL 바이트 뒤에 숨겨진 다른 정보를 분리합니다(예: 기능으로서의 agent 문자열. 심볼릭 참조는 *ls-refs*로 요청할 수 있음).
- 명시적으로 요청하지 않는 한 참조 알림을 생략합니다.
- 일부 참조를 명시적으로 요청하는 ls-refs 명령이 있습니다.
- http와 stateless-rpc를 염두에 두고 설계했습니다. 명확한 플러시 의미 덕분에 http 원격 헬퍼는 단순히 프록시로 동작할 수 있습니다.

프로토콜 v2에서 통신은 명령 지향적입니다. 서버에 처음 연결하면 기능의 목록이 알려집니다. 이 기능 중 일부는 클라이언트가 실행을 요청할 수 있는 명령입니다. 명령이 완료되면 클라이언트는 연결을 재사용하여 다른 명령의 실행을 요청할 수 있습니다.

## Packet-Line 프레이밍

모든 통신은 v1과 마찬가지로 packet-line 프레이밍을 사용하여 수행됩니다. 자세한 내용은 [gitprotocol-pack(5)](gitprotocol-pack.md)과 [gitprotocol-common(5)](gitprotocol-common.md)을 참고하세요.

프로토콜 v2에서 다음 특수 패킷은 다음과 같은 의미를 갖습니다.

- *0000* 플러시 패킷(flush-pkt) - 메시지의 끝을 나타냄
- *0001* 구분자 패킷(delim-pkt) - 메시지의 부분들을 구분함
- *0002* 응답 끝 패킷(response-end-pkt) - 상태 없는 연결에서 응답의 끝을 나타냄

## 초기 클라이언트 요청

일반적으로 클라이언트는 사용 중인 전송에 해당하는 사이드 채널을 통해 `version=2`를 보내 프로토콜 v2로 통신하도록 요청할 수 있으며, 이는 결국 `GIT_PROTOCOL`을 설정합니다. 자세한 내용은 [gitprotocol-pack(5)](gitprotocol-pack.md)과 [gitprotocol-http(5)](gitprotocol-http.md), 그리고 [git(1)](git.md)의 `GIT_PROTOCOL` 정의에서 찾을 수 있습니다. 모든 경우에 서버의 응답은 기능 알림입니다.

### Git 전송

git:// 전송을 사용할 때는 "version=2"를 추가 매개변수로 보내 프로토콜 v2의 사용을 요청할 수 있습니다.

```text
003egit-upload-pack /project.git\0host=myserver.com\0\0version=2\0
```

### SSH와 파일 전송

ssh:// 또는 file:// 전송을 사용할 때는 "version=2"를 포함하도록 GIT_PROTOCOL 환경 변수를 명시적으로 설정해야 합니다. 이 환경 변수의 전달을 허용하도록 서버를 구성해야 할 수 있습니다.

### HTTP 전송

http:// 또는 https:// 전송을 사용할 때 클라이언트는 [gitprotocol-http(5)](gitprotocol-http.md)에 설명된 대로 "스마트" info/refs 요청을 보내고, `Git-Protocol` 헤더에 "version=2"를 제공하여 v2를 사용하도록 요청합니다.

```text
C: GET $GIT_URL/info/refs?service=git-upload-pack HTTP/1.0
C: Git-Protocol: version=2
```

v2 서버는 다음과 같이 응답합니다.

```text
S: 200 OK
S: <Some headers>
S: ...
S:
S: 000eversion 2\n
S: <capability-advertisement>
```

그런 다음 후속 요청은 서비스 `$GIT_URL/git-upload-pack`에 직접 보냅니다. (git-receive-pack도 마찬가지로 동작합니다.)

[git-upload-pack(1)](git-upload-pack.md)의 `--http-backend-info-refs` 옵션을 사용합니다.

이 헤더의 내용을 `GIT_PROTOCOL` 변수를 통해 전달하도록 서버를 구성해야 할 수 있습니다. [git-http-backend(1)](git-http-backend.md)의 설명을 참고하세요.

## 기능 알림

(클라이언트의 요청에 따라) 프로토콜 버전 2로 통신하기로 결정한 서버는 초기 응답에 버전 문자열과 그 뒤에 자신의 기능 알림을 보내 클라이언트에 알립니다. 각 기능은 선택적 값이 있는 키입니다. 클라이언트는 알 수 없는 모든 키를 무시해야 합니다. 알 수 없는 값의 의미는 각 키의 정의에 맡깁니다. 일부 기능은 클라이언트가 실행을 요청할 수 있는 명령을 나타냅니다.

```text
capability-advertisement = protocol-version
      capability-list
      flush-pkt
```

```text
protocol-version = PKT-LINE("version 2" LF)
capability-list = *capability
capability = PKT-LINE(key[=value] LF)
```

```text
key = 1*(ALPHA | DIGIT | "-_")
value = 1*(ALPHA | DIGIT | " -_.,?\/{}[]()<>!@#$%^&*+=:;")
```

## 명령 요청

기능 알림을 받은 후 클라이언트는 특정 기능이나 인수와 함께 원하는 명령을 선택하는 요청을 보낼 수 있습니다. 그다음에는 클라이언트가 명령별 매개변수나 질의를 제공할 수 있는 선택적 부분이 있습니다. 한 번에 하나의 명령만 요청할 수 있습니다.

```text
request = empty-request | command-request
empty-request = flush-pkt
command-request = command
    capability-list
    delim-pkt
    command-args
    flush-pkt
command = PKT-LINE("command=" key LF)
command-args = *command-specific-arg
```

```text
command-specific-args are packet line framed arguments defined by
each individual command.
```

그러면 서버는 클라이언트의 요청이 유효한 명령과 알려진 유효한 기능으로 이루어져 있는지 확인합니다. 요청이 유효하면 서버는 명령을 실행합니다. 서버는 클라이언트의 전체 요청을 받을 때까지 기다린 후 응답을 보내야 합니다(MUST). 응답의 형식은 실행하는 명령에 따라 결정되지만, 모든 경우에 flush-pkt이 응답의 끝을 나타냅니다.

명령이 끝나고 클라이언트가 서버의 전체 응답을 받으면, 클라이언트는 다른 명령의 실행을 요청하거나 연결을 종료할 수 있습니다. 클라이언트는 더 이상 요청하지 않을 것임을 나타내기 위해 flush-pkt만으로 이루어진 빈 요청을 선택적으로 보낼 수 있습니다.

## 기능

기능에는 두 가지 유형이 있습니다. 정보를 전달하거나 요청의 동작을 변경하는 데 사용할 수 있는 일반 기능과, 클라이언트가 수행하려는 핵심 동작(페치, 푸시 등)인 명령입니다.

프로토콜 버전 2는 기본적으로 상태가 없습니다. 즉, 서버가 상태를 유지해야 함을 나타내는 기능을 클라이언트가 요청하지 않은 한, 모든 명령은 한 라운드만 지속되어야 하며 서버 쪽 관점에서 상태가 없어야 합니다. 클라이언트는 올바르게 동작하기 위해 서버 쪽의 상태 관리를 요구해서는 안 됩니다(MUST NOT). 이렇게 하면 상태 관리를 걱정할 필요 없이 서버 쪽에서 간단한 라운드 로빈 부하 분산을 할 수 있습니다.

### agent

서버는 값이 `X`인 `agent` 기능을 (`agent=X` 형식으로) 알려 서버가 버전 `X`를 실행 중임을 클라이언트에 알릴 수 있습니다. 클라이언트는 서버에 보내는 요청에 값이 `Y`인 `agent` 기능을 (`agent=Y` 형식으로) 포함하여 자신의 agent 문자열을 선택적으로 보낼 수 있습니다(단, 서버가 agent 기능을 알리지 않았다면 그렇게 해서는 안 됨(MUST NOT)). `X`와 `Y` 문자열에는 공백을 제외한 출력 가능한 모든 ASCII 문자(즉, 바이트 범위 33 ⇐ x ⇐ 126)가 포함될 수 있으며, 보통 "package/version-os" 형식입니다(예: "git/1.8.3.1-Linux"). 여기서 `os`는 운영 체제 이름(예: "Linux")입니다. `X`와 `Y`는 GIT_USER_AGENT 환경 변수로 구성할 수 있으며, 이 변수가 우선합니다. `os`는 `uname`(`2`) 시스템 호출의 *sysname* 필드나 그에 상응하는 것을 사용하여 가져옵니다. agent 문자열은 순전히 통계와 디버깅을 위한 정보 제공용이며, 특정 기능의 유무를 프로그램적으로 가정하는 데 사용해서는 안 됩니다(MUST NOT).

### ls-refs

`ls-refs`는 v2에서 참조 알림을 요청하는 데 사용하는 명령입니다. 현재의 참조 알림과 달리 ls-refs는 서버가 보내는 참조를 제한하는 데 사용할 수 있는 인수를 받습니다.

기본 명령에서 지원하지 않는 추가 기능은 기능 알림에서 명령의 값으로, 공백으로 구분한 기능 목록 형식으로 알려집니다: "&lt;command&gt;=&lt;feature-1&gt; &lt;feature-2&gt;"

ls-refs는 다음 인수를 받습니다.

```text
   symrefs
In addition to the object pointed by it, show the underlying ref
pointed by it when showing a symbolic ref.
   peel
Show peeled tags.
   ref-prefix <prefix>
When specified, only references having a prefix matching one of
the provided prefixes are displayed. Multiple instances may be
given, in which case references matching any prefix will be
shown. Note that this is purely for optimization; a server MAY
show refs not matching the prefix if it chooses, and clients
should filter the result themselves.
```

*unborn* 기능이 알려지면 클라이언트의 요청에 다음 인수를 포함할 수 있습니다.

```text
   unborn
The server will send information about HEAD even if it is a symref
pointing to an unborn branch in the form "unborn HEAD
symref-target:<target>".
```

ls-refs의 출력은 다음과 같습니다.

```text
output = *ref
  flush-pkt
obj-id-or-unborn = (obj-id | "unborn")
ref = PKT-LINE(obj-id-or-unborn SP refname *(SP ref-attribute) LF)
ref-attribute = (symref | peeled)
symref = "symref-target:" symref-target
peeled = "peeled:" obj-id
```

### fetch

`fetch`는 v2에서 팩 파일을 페치하는 데 사용하는 명령입니다. v1 페치에서 참조 알림을 제거하고(`ls-refs` 명령이 그 역할을 하므로) 중복을 없애고 향후 확장을 쉽게 추가할 수 있도록 메시지 형식을 조정한 수정판으로 볼 수 있습니다.

기본 명령에서 지원하지 않는 추가 기능은 기능 알림에서 명령의 값으로, 공백으로 구분한 기능 목록 형식으로 알려집니다: "&lt;command&gt;=&lt;feature-1&gt; &lt;feature-2&gt;"

`fetch` 요청은 다음 인수를 받을 수 있습니다.

```text
   want <oid>
Indicates to the server an object which the client wants to
retrieve.  Wants can be anything and are not limited to
advertised objects.
```

```text
   have <oid>
Indicates to the server an object which the client has locally.
This allows the server to make a packfile which only contains
the objects that the client needs. Multiple 'have' lines can be
supplied.
```

```text
   done
Indicates to the server that negotiation should terminate (or
not even begin if performing a clone) and that the server should
use the information supplied in the request to construct the
packfile.
```

```text
   thin-pack
Request that a thin pack be sent, which is a pack with deltas
which reference base objects not contained within the pack (but
are known to exist at the receiving end). This can reduce the
network traffic significantly, but it requires the receiving end
to know how to "thicken" these packs by adding the missing bases
to the pack.
```

```text
   no-progress
Request that progress information that would normally be sent on
side-band channel 2, during the packfile transfer, should not be
sent.  However, the side-band channel 3 is still used for error
responses.
```

```text
   include-tag
Request that annotated tags should be sent if the objects they
point to are being sent.
```

```text
   ofs-delta
Indicate that the client understands PACKv2 with delta referring
to its base by position in pack rather than by an oid.  That is,
they can read OBJ_OFS_DELTA (aka type 6) in a packfile.
```

*shallow* 기능이 알려지면 클라이언트의 요청에 다음 인수를 포함할 수 있으며, 아래 설명대로 서버의 응답에 *shallow-info* 부분이 추가될 수 있습니다.

```text
   shallow <oid>
A client must notify the server of all commits for which it only
has shallow copies (meaning that it doesn't have the parents of
a commit) by supplying a 'shallow <oid>' line for each such
object so that the server is aware of the limitations of the
client's history.  This is so that the server is aware that the
client may not have all objects reachable from such commits.
```

```text
   deepen <depth>
Requests that the fetch/clone should be shallow having a commit
depth of <depth> relative to the remote side.
```

```text
   deepen-relative
Requests that the semantics of the "deepen" command be changed
to indicate that the depth requested is relative to the client's
current shallow boundary, instead of relative to the requested
commits.
```

```text
   deepen-since <timestamp>
Requests that the shallow clone/fetch should be cut at a
specific time, instead of depth.  Internally it's equivalent to
doing "git rev-list --max-age=<timestamp>". Cannot be used with
"deepen".
```

```text
   deepen-not <rev>
Requests that the shallow clone/fetch should be cut at a
specific revision specified by '<rev>', instead of a depth.
Internally it's equivalent of doing "git rev-list --not <rev>".
Cannot be used with "deepen", but can be used with
"deepen-since".
```

*filter* 기능이 알려지면 클라이언트의 요청에 다음 인수를 포함할 수 있습니다.

```text
   filter <filter-spec>
Request that various objects from the packfile be omitted
using one of several filtering techniques. These are intended
for use with partial clone and partial fetch operations. See
`rev-list` for possible "filter-spec" values. When communicating
with other processes, senders SHOULD translate scaled integers
(e.g. "1k") into a fully-expanded form (e.g. "1024") to aid
interoperability with older receivers that may not understand
newly-invented scaling suffixes. However, receivers SHOULD
accept the following suffixes: 'k', 'm', and 'g' for 1024,
1048576, and 1073741824, respectively.
```

*ref-in-want* 기능이 알려지면 클라이언트의 요청에 다음 인수를 포함할 수 있으며, 아래 설명대로 서버의 응답에 *wanted-refs* 부분이 추가될 수 있습니다.

```text
   want-ref <ref>
Indicates to the server that the client wants to retrieve a
particular ref, where <ref> is the full name of a ref on the
server.  It is a protocol error to send want-ref for the
same ref more than once.
```

*sideband-all* 기능이 알려지면 클라이언트의 요청에 다음 인수를 포함할 수 있습니다.

```text
   sideband-all
Instruct the server to send the whole response multiplexed, not just
the packfile section. All non-flush and non-delim PKT-LINE in the
response (not only in the packfile section) will then start with a byte
indicating its sideband (1, 2, or 3), and the server may send "0005\2"
(a PKT-LINE of sideband 2 with no payload) as a keepalive packet.
```

*packfile-uris* 기능이 알려지면 클라이언트의 요청에 다음 인수를 포함할 수 있으며, 아래 설명대로 서버의 응답에 *packfile-uris* 부분이 추가될 수 있습니다. 서버에는 `packfile-uris` 줄을 최대 하나만 보낼 수 있습니다.

```text
   packfile-uris <comma-separated-list-of-protocols>
Indicates to the server that the client is willing to receive
URIs of any of the given protocols in place of objects in the
sent packfile. Before performing the connectivity check, the
client should download from all given URIs. Currently, the
protocols supported are "http" and "https".
```

*wait-for-done* 기능이 알려지면 클라이언트의 요청에 다음 인수를 포함할 수 있습니다.

```text
   wait-for-done
Indicates to the server that it should never send "ready", but
should wait for the client to say "done" before sending the
packfile.
```

`fetch`의 응답은 구분자 패킷(0001)으로 구분된 여러 부분으로 나뉘며, 각 부분은 해당 부분 헤더로 시작합니다. 대부분의 부분은 팩 파일을 보낼 때만 전송됩니다.

```text
output = acknowledgements flush-pkt |
  [acknowledgments delim-pkt] [shallow-info delim-pkt]
  [wanted-refs delim-pkt] [packfile-uris delim-pkt]
  packfile flush-pkt
```

```text
acknowledgments = PKT-LINE("acknowledgments" LF)
    (nak | *ack)
    (ready)
ready = PKT-LINE("ready" LF)
nak = PKT-LINE("NAK" LF)
ack = PKT-LINE("ACK" SP obj-id LF)
```

```text
shallow-info = PKT-LINE("shallow-info" LF)
 *PKT-LINE((shallow | unshallow) LF)
shallow = "shallow" SP obj-id
unshallow = "unshallow" SP obj-id
```

```text
wanted-refs = PKT-LINE("wanted-refs" LF)
*PKT-LINE(wanted-ref LF)
wanted-ref = obj-id SP refname
```

```text
packfile-uris = PKT-LINE("packfile-uris" LF) *packfile-uri
packfile-uri = PKT-LINE(40*(HEXDIGIT) SP *%x20-ff LF)
```

```text
packfile = PKT-LINE("packfile" LF)
    *PKT-LINE(%x01-03 *%x00-ff)
```

```text
   acknowledgments section
* If the client determines that it is finished with negotiations by
  sending a "done" line (thus requiring the server to send a packfile),
  the acknowledgments sections MUST be omitted from the server's
  response.
```

- 항상 부분 헤더 "acknowledgments"로 시작합니다.
- have 줄로 보낸 객체 id 중 공통인 것이 없으면 서버는 "NAK"으로 응답합니다.
- have 줄로 보낸 객체 id 중 공통인 모든 것에 대해 서버는 "ACK obj-id"로 응답합니다.
- 하나의 응답에 "ACK" 줄과 "NAK" 줄이 함께 있을 수 없습니다.
- 서버는 수용할 수 있는 공통 기반을 찾았고 팩 파일(같은 응답의 packfile 부분에 있음)을 만들어 보낼 준비가 되었음을 나타내는 "ready" 줄로 응답합니다.
- 서버가 적절한 절단 지점을 찾아 "ready" 줄을 보내기로 결정했으면, 서버는 (최적화로서) 응답에서 보냈을 "ACK" 줄을 생략하기로 결정할 수 있습니다. 서버가 클라이언트에 보낼 객체를 이미 결정했으므로 더 이상의 협상이 필요하지 않기 때문입니다.

    ```text
       shallow-info section
    * If the client has requested a shallow fetch/clone, a shallow
      client requests a fetch or the server is shallow then the
      server's response may include a shallow-info section.  The
      shallow-info section will be included if (due to one of the
      above conditions) the server needs to inform the client of any
      shallow boundaries or adjustments to the clients already
      existing shallow boundaries.
    ```

- 항상 부분 헤더 "shallow-info"로 시작합니다.
- 양수 깊이가 요청되면 서버는 원하는 깊이보다 깊지 않은 커밋의 집합을 계산합니다.
- 서버는 이어지는 팩 파일에서 부모가 전송되지 않을 각 커밋에 대해 "shallow obj-id" 줄을 보냅니다.
- 서버는 클라이언트가 얕다고 알렸지만 페치 결과로 (이어지는 팩 파일에서 부모가 전송되므로) 더 이상 얕지 않은 각 커밋에 대해 "unshallow obj-id" 줄을 보냅니다.
- 서버는 클라이언트가 요청의 일부로 얕다고 알리지 않은 것에 대해 "unshallow" 줄을 보내서는 안 됩니다(MUST NOT).

    ```text
       wanted-refs section
    * This section is only included if the client has requested a
      ref using a 'want-ref' line and if a packfile section is also
      included in the response.
    ```

- 항상 부분 헤더 "wanted-refs"로 시작합니다.
- 서버는 *want-ref* 줄로 요청된 각 참조에 대해 참조 목록("&lt;oid&gt; &lt;refname&gt;")을 보냅니다.
- 서버는 *want-ref* 줄로 요청되지 않은 참조를 보내서는 안 됩니다(MUST NOT).

    ```text
       packfile-uris section
    * This section is only included if the client sent
      'packfile-uris' and the server has at least one such URI to
      send.
    ```

- 항상 부분 헤더 "packfile-uris"로 시작합니다.
- 서버는 보내는 각 URI에 대해, 팩 내용의 해시(git index-pack이 출력하는 것)와 그 뒤의 URI를 보냅니다.
- 해시의 길이는 16진수 40자입니다. Git이 새 해시 알고리즘으로 업그레이드되면 이를 업데이트해야 할 수 있습니다. (index-pack이 "pack\\t" 또는 "keep\\t" 뒤에 출력하는 것과 일치해야 합니다.)

    ```text
       packfile section
    * This section is only included if the client has sent 'want'
      lines in its request and either requested that no more
      negotiation be done by sending 'done' or if the server has
      decided it has found a sufficient cut point to produce a
      packfile.
    ```

- 항상 부분 헤더 "packfile"로 시작합니다.
- 팩 파일의 전송은 부분 헤더 바로 뒤에서 시작합니다.
- 팩 파일의 데이터 전송은 프로토콜 버전 1의 *side-band-64k* 기능과 같은 의미를 사용하여 항상 다중화됩니다. 즉, 팩 파일 데이터 스트림 동안 각 패킷은 (pkt-line 형식의 전형인) 맨 앞 4바이트의 pkt-line 길이, 그 뒤 1바이트의 스트림 코드, 그 뒤 실제 데이터로 이루어집니다.

    ```text
     The stream code can be one of:
    1 - pack data
    2 - progress messages
    3 - fatal error message just before stream aborts
    ```

### server-option

알려진 경우, 임의 개수의 서버별 옵션을 요청에 포함할 수 있음을 나타냅니다. 각 옵션을 요청의 capability-list 부분에 "server-option=&lt;option&gt;" 기능 줄로 보내면 됩니다.

제공하는 옵션에는 NUL이나 LF 문자가 들어 있으면 안 됩니다.

### object-format

서버는 값이 `X`인 `object-format` 기능을 (`object-format=X` 형식으로) 알려, 서버가 해시 알고리즘 X를 사용하는 객체를 다룰 수 있음을 클라이언트에 알릴 수 있습니다. 지정하지 않으면 서버는 SHA-1만 처리하는 것으로 가정합니다. 클라이언트가 SHA-1이 아닌 해시 알고리즘을 사용하려면 자신의 object-format 문자열을 지정해야 합니다.

### session-id=&lt;session-id&gt;

서버는 여러 요청에 걸쳐 이 프로세스를 식별하는 데 사용할 수 있는 세션 ID를 알릴 수 있습니다. 클라이언트도 자신의 세션 ID를 서버에 알릴 수 있습니다.

세션 ID는 주어진 프로세스에 대해 고유해야 합니다. 세션 ID는 하나의 패킷 줄 안에 들어가야 하며, 출력할 수 없는 문자나 공백 문자를 포함하면 안 됩니다. 현재 구현은 trace2 세션 ID를 사용하지만(자세한 내용은 [api-trace2](https://github.com/git/git/blob/v2.98.0/Documentation/technical/api-trace2.adoc) 참고) 이는 변경될 수 있으며, 세션 ID의 사용자는 이 사실에 의존하면 안 됩니다.

### object-info

`object-info`는 하나 이상의 객체에 관한 정보를 가져오는 명령입니다. 주된 목적은 클라이언트가 객체를 완전히 페치하지 않고도 이 정보를 바탕으로 결정을 내릴 수 있게 하는 것입니다. 현재는 객체 크기와 유형만 지원합니다.

`object-info` 요청은 다음 인수를 받습니다.

```text
size
Requests size information to be returned for each listed object id.
```

```text
type
Requests type information to be returned for each listed object id.
```

```text
oid <oid>
Indicates to the server an object which the client wants to obtain
information for. They must be full OIDs.
```

`object-info`의 응답은 요청된 어트리뷰트마다 하나씩 서버가 보고할 어트리뷰트를 그대로 되돌려 주는 pkt-line과, 그 뒤에 요청된 객체 id마다 하나씩 그 정보를 담은 pkt-line으로 이루어지며, 각 필드는 공백 하나로 구분됩니다.

```text
output = info flush-pkt
```

```text
info = *PKT-LINE(attr LF)
       *PKT-LINE(obj-info LF)
```

```text
attr = "size" | "type"
```

```text
obj-size = 1*DIGIT
```

```text
obj-type = "blob" | "tree" | "commit" | "tag"
```

```text
obj-val = obj-size | obj-type
```

```text
obj-info = obj-id [SP [obj-val *(SP obj-val)]]
```

`obj-info`의 값은 해당하는 `attr` 줄과 같은 순서로 나타나며, 요청된 어트리뷰트마다 정확히 하나의 값이 있습니다.

서버가 OID를 인식하지 못하면, 요청된 어트리뷰트의 수와 관계없이 응답은 `<oid> SP`입니다.

### bundle-uri

*bundle-uri* 기능이 알려지면 서버가 'bundle-uri' 명령을 지원하는 것입니다.

이 기능은 현재 값 없이 알려지며(즉, "bundle-uri=somevalue"가 아님), 향후 명령 전체에 걸친 확장을 지원하기 위해 값이 추가될 수 있습니다. 클라이언트는 알 수 없는 기능 값을 모두 무시하고 자신이 지원하는 'bundle-uri' 대화를 진행해야 합니다(MUST).

*bundle-uri* 명령은 후속 `fetch` 명령에 "씨앗"이 되고 정보를 제공할 번들 파일([git-bundle(1)](git-bundle.md) 참고)의 URI를 얻기 위해 `fetch` 전에 실행하도록 만들어졌습니다.

클라이언트는 다른 유효한 명령의 전이나 후에 `bundle-uri`를 실행할 수 있습니다(CAN). 클라이언트에 유용하려면 `ls-refs` 후, `fetch` 전에 실행할 것으로 예상되지만, 대화의 어느 시점에서든 실행할 수 있습니다(CAN).

#### bundle-uri 논의

이 기능의 의도는 [git-clone(1)](git-clone.md) 중에 매우 큰 PACK을 페치하는 일반적인 경우를 더 작은 증분 페치로 바꾸어, 일반적인 경우의 서버 리소스 소비를 최적화하는 것입니다.

또한 `uploadpack.packObjectsHook`([git-config(1)](git-config.md) 참고)과 함께 사용하면 서버가 더 나은 캐싱을 달성할 수 있습니다.

새 클론이나 페치가 최근에 만들어진 \*.bundle 파일의 끝을 기준으로 하는 더 예측 가능하고 일반적인 협상이 되기 때문입니다. 서버는 새 푸시가 들어올 때 `uploadpack.packObjectsHook`을 위해 이런 협상의 결과를 미리 생성할 수도 있습니다.

서버가 이 번들을 활용할 수 있는 한 가지 방법은, 새 클론이 알려진 번들을 다운로드한 다음 그 번들에 있는 참조 끝을 사용하여 저장소의 현재 상태를 따라잡을 것으로 예상하는 것입니다.

#### bundle-uri 프로토콜

`bundle-uri` 요청은 인수를 받지 않으며, 위에서 언급했듯이 현재는 기능 값을 알리지 않습니다. 둘 다 향후 추가될 수 있습니다.

클라이언트가 `command=bundle-uri` 요청을 보내면, 응답은 값이 `<key>=<value>`인 패킷 줄로 제공되는 키-값 쌍의 목록입니다. 번들 목록을 구성하려면 각 `<key>`를 `bundle.*` 네임스페이스의 구성 키로 해석해야 합니다. 이 키들은 `bundle.<id>`. 하위 섹션으로 묶이며, 주어진 `<id>`에 해당하는 각 키는 그 `<id>`로 정의된 번들에 어트리뷰트를 제공합니다. 이 키들의 구체적인 내용과 Git 클라이언트가 그 값을 해석하는 방법은 [git-config(1)](git-config.md)를 참고하세요.

클라이언트는 위 형식에 따라 줄을 파싱해야 하며(MUST), 형식을 따르지 않는 줄은 버리는 것이 좋습니다(SHOULD). 그런 경우 사용자에게 경고할 수 있습니다(MAY).

#### bundle-uri 클라이언트와 서버에 대한 기대 사항

URI 내용

:   알려진 URI의 내용은 두 가지 유형 중 하나여야 합니다(MUST).

    알려진 URI에는 `git bundle verify`가 받아들일 번들 파일이 있을 수 있습니다. 즉, 클라이언트가 사용할 참조 끝을 하나 이상 포함해야 하고(MUST), 선행 조건이 있으면 표준 "-" 접두사로 표시해야 하며(MUST), 해당하는 경우 "object-format"을 표시해야 합니다(MUST).

    또는 알려진 URI에는 `git config list`가 (`--file` 옵션으로) 받아들일 일반 텍스트 파일이 있을 수 있습니다. 이 목록의 키-값 쌍은 `bundle.*` 네임스페이스에 속합니다([git-config(1)](git-config.md) 참고).

bundle-uri 클라이언트 오류 복구

:   클라이언트는 무엇보다도 오류가 발생했을 때 기능을 낮추어 정상적으로 동작을 이어가야 합니다(MUST). 오류의 원인이 번들 URI의 누락되거나 잘못된 데이터이든, 클라이언트가 너무 단순해서 예컨대 번들 헤더와 그 선행 조건 관계를 이해하고 완전히 파싱하지 못하기 때문이든, 그 밖의 다른 것이든 마찬가지입니다.

    서버 운영자는 안심하고 "bundle-uri"를 켤 수 있어야 하며, 예컨대 CDN이 중단되어 클론이나 페치가 심각하게 실패할까 봐 걱정하지 않아도 되어야 합니다. 서버 번들이 불완전하거나 어떤 식으로든 잘못되었더라도, 클라이언트는 이 프로토콜 확장을 사용하지 않기로 선택한 경우와 마찬가지로 결국 제대로 동작하는 저장소를 갖게 되어야 합니다.

    클라이언트와 서버의 상호작용에 관한 이후의 모든 논의는 이 점을 염두에 두어야 합니다(MUST).

bundle-uri 서버에서 클라이언트로

:   반환되는 번들 uri의 순서는 의미가 없습니다. 클라이언트는 번들의 헤더를 파싱하여 그 안에 있는 OID와 선행 조건을 알아내야 합니다(MUST). 클라이언트는 번들 자체의 내용과 그 헤더를 궁극적인 진실의 원천으로 간주해야 합니다(MUST).

    서버는 클론되는 저장소와 직접적인 관계가 없는 번들을 (실수로든 의도적인 "기발한" 구성으로든) 반환할 수도 있으며(MAY), 번들에서 원하는 데이터가 있다면 무엇인지 클라이언트가 가려낼 것으로 기대할 수 있습니다.

bundle-uri 클라이언트에서 서버로

:   클라이언트는 이후의 `fetch` 요청에서 번들 헤더에 있는 참조 끝을 *have* 줄로 제공하는 것이 좋습니다(SHOULD). 어떤 이유로든 그렇게 하는 것이 더 나쁘다고 판단되면(예: 번들을 다운로드할 수 없거나, 찾은 참조 끝이 마음에 들지 않는 경우 등) 클라이언트는 번들을 완전히 무시할 수도 있습니다(MAY).

알려진 번들에 추가 협상이 필요 없는 경우

:   `bundle-uri`와 `ls-refs`를 실행하고 번들의 헤더를 얻은 후, 원하는 참조 끝을 알려진 번들에서 모두 가져올 수 있음을 알게 되면 클라이언트는 Git 서버와의 연결을 끊을 수 있습니다(MAY). 이런 *클론*이나 *페치*의 결과는 bundle-uri를 사용하지 않고 얻은 상태와 구별할 수 없어야 합니다.

클라이언트의 조기 연결 해제와 오류 복구

:   클라이언트는 (번들의 헤더를 스트리밍하고 파싱한 뒤) 번들을 아직 다운로드하는 중에 조기에 연결을 끊을 수 있습니다(MAY). 이런 경우 클라이언트는 번들의 다운로드 완료 및 검증과 관련된 모든 오류에서 정상적으로 복구해야 합니다(MUST).

    즉, 클라이언트는 다시 연결하여 *fetch* 명령을 실행해야 할 수 있으며, *bundle-uri*를 전혀 사용하지 않는 방식으로 폴백해야 할 수도 있습니다.

    이 "MAY" 동작이 ("SHOULD"가 아니라) 이렇게 명시된 것은, 번들 uri를 알리는 서버가 비교적 큰 저장소를 제공하고 있고 정상 동작할 가능성이 높은 URI를 가리키고 있을 가능성이 그렇지 않을 가능성보다 크다는 가정에 따른 것입니다. 클라이언트는 전체 "fetch" 대화로 폴백해야 할 경우를 고려하여, 예컨대 번들의 페이로드 크기를 휴리스틱으로 살펴보고 조기 연결 해제가 가치 있는지 판단할 수 있습니다(MAY).

알려진 번들에 추가 협상이 필요한 경우

:   클라이언트는 번들을 아직 다운로드하는 중이더라도, 알려진 번들에 있는 OID 끝을 사용하여 "fetch" 명령으로 서버와 PACK 협상을 시작하는 것이 좋습니다(SHOULD).

    이렇게 하면 대화형 서버 대화에서 적극적으로 조기에 연결을 끊을 수 있습니다. 클라이언트는 알려진 OID 끝이 관련 있다고 무조건 신뢰하고 이를 *have* 줄로 보낸 다음, 원하는 끝(보통 "ls-refs" 알림에서 얻음)을 *want* 줄로 요청합니다. 그러면 서버는 번들의 끝과 요청된 데이터 사이의 예상 차이를 담은 (작기를 바라는) PACK을 계산합니다.

    그 후 클라이언트가 활성 상태로 유지해야 하는 유일한 연결은 동시에 다운로드 중인 정적 번들에 대한 연결입니다. 번들과 증분 PACK을 가져오면 압축을 풀고 검증해야 합니다. 이 시점에서 발생하는 모든 오류는 정상적으로 복구해야 합니다. 위 내용을 참고하세요.

#### bundle-uri 프로토콜 기능

클라이언트는 서버가 제공한 `<key>=<value>` 쌍에서 번들 목록을 구성합니다. 이 쌍들은 [git-config(1)](git-config.md)에 문서화된 `bundle.*` 네임스페이스의 일부입니다. 이 절에서는 이 키 중 일부를 논의하고, 클라이언트가 이 정보에 반응하여 수행할 동작을 설명합니다.

특히 `bundle.version` 키는 정수 값을 지정합니다. 현재 허용되는 유일한 값은 `1`이며, 클라이언트가 여기서 예상하지 못한 값을 보면 번들 목록을 무시해야 합니다(MUST).

`bundle.version`을 이해할 수 있는 한, 클라이언트는 그 밖의 알 수 없는 모든 키를 무시할 수 있습니다(MAY). 서버는 이전 클라이언트와의 호환성을 보장하지만, 새 클라이언트는 추가 키를 더 잘 활용하여 다운로드를 최소화할 수 있습니다.

URI 이전 키-값에 하위 호환되지 않는 추가가 있으면, 새 `bundle.version` 값 또는 *bundle-uri* 기능 알림 자체의 값, 그리고/또는 앞으로 추가될 새 `bundle-uri` 요청 인수로 보호됩니다.

현재 구현되어 있지 않지만 향후 구현될 수 있는 키-값 쌍의 예는 다음과 같습니다.

- "hash=&lt;val&gt;" 또는 "size=&lt;bytes&gt;"를 추가하여 번들 파일의 예상 해시나 크기를 알립니다.
- 하나 이상의 번들 파일이 동일함을 알립니다(예: 클라이언트가 라운드 로빈이나 다른 방식으로 N개의 가능한 파일 중 하나를 선택하게 하기 위함).
- "oid=&lt;OID&gt;" 단축 표기와 "prerequisite=&lt;OID&gt;" 단축 표기. 끝이 하나이고 선행 조건이 없는 번들, 또는 끝이 하나이고 선행 조건이 하나인 번들이라는 일반적인 경우를 표현하기 위한 것입니다.

    이렇게 하면 서버가 "main" 브랜치만 담은 하나의 "큰 번들" 및/또는 그 증분 업데이트를 제공하려는 일반적인 경우를 최적화할 수 있습니다.

    이런 응답을 받은 클라이언트는 표시된 URI의 번들에서 헤더를 가져오는 일을 건너뛸 수 있다고 가정할 수 있으며(MAY), 따라서 그 번들의 헤더를 검사하는 데 필요한 요청을 자신과 서버 모두 줄일 수 있습니다.

### promisor-remote=&lt;pr-info&gt;

서버는 자신이 사용 중이거나 알고 있는 프로미서 원격 저장소를, 이 저장소 대신 그것을 프로미서 원격 저장소로 사용하려 할 수 있는 클라이언트에 알릴 수 있습니다. 이 경우 &lt;pr-info&gt;는 다음 형식이어야 합니다.

```text
pr-info = pr-fields | pr-info ";" pr-fields
```

```text
pr-fields = pr-field | pr-fields "," pr-field
```

```text
pr-field = field-name "=" field-value
```

여기서 주어진 `pr-fields`의 모든 `field-name`과 `field-value`는 하나의 프로미서 원격 저장소에 관련된 필드 이름과 값입니다. 주어진 `field-name`은 주어진 `pr-fields`에 두 번 이상 나타나서는 안 됩니다(MUST NOT).

서버는 각 `pr-fields`에서 최소한 "name"과 "url" 필드 이름을 연관된 필드 값, 즉 유효한 원격 저장소의 이름과 그 URL과 함께 알려야 합니다(MUST). "name"과 "url" 필드는 각 pr-fields에서 이 순서로 맨 앞에 나타나야 합니다(MUST).

이 필수 필드 뒤에 서버는 다음 선택적 필드를 임의의 순서로 알릴 수 있습니다(MAY).

`partialCloneFilter`

:   원격 저장소의 필터 명세입니다. "remote.&lt;name&gt;.partialCloneFilter" 구성 설정에 해당합니다. 클라이언트는 이를 사용하여 원격 저장소의 필터링 전략이 자신의 필요와 호환되는지 판단할 수 있습니다(예: 양쪽 모두 "blob:none"을 사용하는지 확인). 또한 [git-clone(1)](git-clone.md)의 `--filter=auto` 옵션을 통해 이를 사용할 수 있습니다. 이 옵션을 사용하면 클라이언트가 수락하는 프로미서 원격 저장소들의 필터 명세를 결합하여 클론의 필터 명세가 자동으로 계산됩니다.

`token`

:   클라이언트가 원격 저장소에 연결할 때 사용할 수 있는 인증 토큰입니다. "remote.&lt;name&gt;.token" 구성 설정에 해당합니다.

현재 프로토콜에 정의된 다른 필드는 없습니다. 필드 이름은 대소문자를 구분하며 위에 지정된 대로 정확히 전송해야 합니다(MUST). 향후 프로토콜 확장을 허용하기 위해 클라이언트는 인식하지 못하는 필드를 무시해야 합니다(MUST).

클라이언트는 이 필드를 통해 전송된 정보를 사용하여 알려진 프로미서 원격 저장소를 수락할지 결정할 수 있습니다. 또한 이 필드의 값을 저장하거나 이를 사용하여 저장소를 자동으로 구성하도록 클라이언트를 구성할 수 있습니다([git-config(1)](git-config.md)의 "promisor.storeFields"와 [git-clone(1)](git-clone.md)의 `--filter=auto` 참고).

필드 값은 urlencode해야 합니다(MUST).

클라이언트가 서버가 알린 프로미서 원격 저장소를 하나 이상 사용하기로 결정하면 "promisor-remote=&lt;pr-names&gt;"로 응답할 수 있으며, 여기서 &lt;pr-names&gt;는 다음 형식이어야 합니다.

```text
pr-names = pr-name | pr-names ";" pr-name
```

여기서 `pr-name`은 서버가 알리고 클라이언트가 수락한 프로미서 원격 저장소의 urlencode된 이름입니다.

클라이언트가 누락된 객체를 페치하려고 할 때, 클라이언트가 수락한 프로미서 원격 저장소를 구성된 다른 프로미서 원격 저장소보다 먼저 시도합니다.

이 문서의 모든 곳에서, `pr-name`이나 `field-value`에 *;*와 *,* 문자가 나타나면 인코딩해야 합니다(MUST).

클라이언트가 사용하기에 좋은 프로미서 원격 저장소를 서버가 알지 못하거나, 서버가 사용하거나 알고 있는 프로미서 원격 저장소를 클라이언트가 사용하지 않기를 원하면, "promisor-remote" 기능을 전혀 알리지 않아야 합니다.

이런 경우, 또는 클라이언트가 서버가 알린 프로미서 원격 저장소를 사용하고 싶지 않은 경우, 클라이언트는 응답에서 "promisor-remote" 기능을 전혀 알리지 않아야 합니다.

서버 쪽에서는 "promisor.advertise"와 "promisor.sendFields" 구성 옵션으로 무엇을 알릴지 제어할 수 있습니다. 클라이언트 쪽에서는 "promisor.acceptFromServer"와 "promisor.acceptFromServerUrl" 구성 옵션으로 무엇을 수락할지, "promisor.storeFields" 옵션으로 무엇을 저장할지 제어할 수 있습니다. 자세한 내용은 [git-config(1)](git-config.md)에 있는 이 구성 옵션들의 문서를 참고하세요.

앞으로는 서버가 `git fetch`나 `git clone`에 응답할 때, 클라이언트가 이 저장소 대신 프로미서 원격 저장소로 사용할 수 있는 더 잘 연결된 원격 저장소를 알리는 데 "promisor-remote" 프로토콜 기능을 사용할 수 있다면 좋을 것입니다. 그러면 클라이언트는 이 더 잘 연결된 다른 원격 저장소에서 객체를 지연 페치할 수 있습니다. 이를 위해서는 클라이언트가 수락한 더 잘 연결된 원격 저장소에서 사용할 수 있는 객체를 서버가 응답에서 생략해야 합니다. 그러나 이는 아직 구현되지 않았습니다. 따라서 현재 이 "promisor-remote" 기능은 서버가 이미 객체를 빌려 오는 데 사용 중인 프로미서 원격 저장소를 알릴 때만 유용합니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
