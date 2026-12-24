<!-- 원문: https://git-scm.com/docs/gitprotocol-http | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# gitprotocol-http(5)

## 이름

gitprotocol-http - Git의 HTTP 기반 프로토콜

## 개요

```text
<over-the-wire-protocol>
```

## 설명

Git은 두 가지 HTTP 기반 전송 프로토콜을 지원합니다. 연결의 서버 쪽에 표준 HTTP 서버만 필요한 "덤(dumb)" 프로토콜과, Git을 이해하는 CGI(또는 서버 모듈)가 필요한 "스마트(smart)" 프로토콜입니다. 이 문서는 두 프로토콜을 모두 설명합니다.

설계상의 특징으로, 스마트 클라이언트는 "덤" 프로토콜 URL을 스마트 URL로 자동 업그레이드할 수 있습니다. 이렇게 하면 모든 사용자가 게시된 동일한 URL을 가질 수 있고, 양쪽 피어는 사용 가능한 가장 효율적인 전송 방식을 자동으로 선택합니다.

## URL 형식

HTTP로 접근하는 Git 저장소의 URL은 RFC 1738에 문서화된 표준 HTTP URL 구문을 사용하므로 다음 형식입니다.

```text
http://<host>:<port>/<path>?<searchpart>
```

이 문서에서 자리 표시자 `$GIT_URL`은 최종 사용자가 입력한 http:// 저장소 URL을 나타냅니다.

Git이 사용하는 "스마트" 및 "덤" HTTP 프로토콜은 모두 사용자가 제공한 `$GIT_URL` 문자열 끝에 추가 경로 구성 요소를 덧붙여 동작하므로, 서버는 `$GIT_URL`과 일치하는 위치에 대한 모든 요청을 처리하는 것이 좋습니다(SHOULD).

덤 클라이언트가 느슨한 객체를 요청하는 예는 다음과 같습니다.

```text
$GIT_URL:     http://example.com:8080/git/repo.git
URL request:  http://example.com:8080/git/repo.git/objects/d0/49f6c27a2244e12041955e262a404c7faba355
```

모든 요청을 처리하는 게이트웨이에 대한 스마트 요청의 예는 다음과 같습니다.

```text
$GIT_URL:     http://example.com/daemon.cgi?svc=git&q=
URL request:  http://example.com/daemon.cgi?svc=git&q=/info/refs&service=git-receive-pack
```

서브모듈에 대한 요청의 예는 다음과 같습니다.

```text
$GIT_URL:     http://example.com/git/repo.git/path/submodule.git
URL request:  http://example.com/git/repo.git/path/submodule.git/info/refs
```

서버로 보내는 URL에 빈 경로 토큰(`//`)이 나타나지 않도록, 클라이언트는 사용자가 제공한 `$GIT_URL` 문자열에 끝 `/`가 있으면 제거해야 합니다(MUST). 호환되는 클라이언트는 `$GIT_URL/info/refs`를 `foo//info/refs`가 아니라 `foo/info/refs`로 확장해야 합니다(MUST).

## 인증

저장소에 접근하는 데 인증이 필요하면 표준 HTTP 인증을 사용하며, HTTP 서버 소프트웨어로 구성하고 강제할 수 있습니다(MAY).

Git 저장소는 표준 경로 구성 요소로 접근하므로, 서버 관리자는 HTTP 서버 안에서 디렉터리 기반 권한을 사용하여 저장소 접근을 제어할 수 있습니다(MAY).

클라이언트는 RFC 2617에 설명된 Basic 인증을 지원하는 것이 좋습니다(SHOULD). 서버는 Git 서버 소프트웨어 앞에 놓인 HTTP 서버에 의존하여 Basic 인증을 지원하는 것이 좋습니다(SHOULD).

서버는 인증이나 접근 제어를 목적으로 HTTP 쿠키를 요구하지 않는 것이 좋습니다(SHOULD NOT).

클라이언트와 서버는 Digest 인증 같은 다른 일반적인 HTTP 기반 인증 형식을 지원할 수 있습니다(MAY).

## SSL

클라이언트와 서버는 특히 Basic HTTP 인증에 의존할 때 비밀번호를 보호하기 위해 SSL을 지원하는 것이 좋습니다(SHOULD).

## 세션 상태

Git over HTTP 프로토콜은 (HTTP 자체와 마찬가지로) HTTP 서버 쪽 관점에서 상태가 없습니다. 모든 상태는 클라이언트 프로세스가 보유하고 관리해야 합니다(MUST). 이렇게 하면 상태 관리를 걱정할 필요 없이 서버 쪽에서 간단한 라운드 로빈 부하 분산을 할 수 있습니다.

클라이언트는 올바르게 동작하기 위해 서버 쪽의 상태 관리를 요구해서는 안 됩니다(MUST NOT).

서버는 올바르게 동작하기 위해 HTTP 쿠키를 요구해서는 안 됩니다(MUST NOT). 클라이언트는 RFC 2616(HTTP/1.1)에 설명된 대로 요청 처리 중에 HTTP 쿠키를 저장하고 전달할 수 있습니다(MAY). 서버는 클라이언트가 보낸 쿠키를 무시하는 것이 좋습니다(SHOULD).

## 일반적인 요청 처리

별도로 언급한 경우를 제외하고, 클라이언트와 서버는 모두 표준 HTTP 동작을 전제하는 것이 좋습니다(SHOULD). 여기에는 다음이 포함됩니다(반드시 이에 한정되지는 않음).

`$GIT_URL`에 저장소가 없거나 `$GIT_URL`과 일치하는 위치가 가리키는 리소스가 존재하지 않으면, 서버는 `200 OK` 응답으로 응답해서는 안 됩니다(MUST NOT). 서버는 `404 Not Found`, `410 Gone` 또는 요청한 대로 리소스가 존재함을 암시하지 않는 다른 적절한 HTTP 상태 코드로 응답하는 것이 좋습니다(SHOULD).

`$GIT_URL`에 저장소가 있지만 현재 접근이 허용되지 않으면, 서버는 `403 Forbidden` HTTP 상태 코드로 응답해야 합니다(MUST).

서버는 HTTP 1.0과 HTTP 1.1을 모두 지원하는 것이 좋습니다(SHOULD). 서버는 요청 본문과 응답 본문 모두에 대해 청크 인코딩을 지원하는 것이 좋습니다(SHOULD).

클라이언트는 HTTP 1.0과 HTTP 1.1을 모두 지원하는 것이 좋습니다(SHOULD). 클라이언트는 요청 본문과 응답 본문 모두에 대해 청크 인코딩을 지원하는 것이 좋습니다(SHOULD).

서버는 ETag 및/또는 Last-Modified 헤더를 반환할 수 있습니다(MAY).

클라이언트는 If-Modified-Since 및/또는 If-None-Match 요청 헤더를 포함하여 캐시된 엔티티를 재검증할 수 있습니다(MAY).

서버는 관련 헤더가 요청에 있고 엔티티가 변경되지 않았으면 `304 Not Modified`를 반환할 수 있습니다(MAY). 클라이언트는 캐시된 엔티티를 재사용하여 `304 Not Modified`를 `200 OK`와 동일하게 취급해야 합니다(MUST).

클라이언트는 Cache-Control 및/또는 Expires 헤더가 캐싱을 허용하면 재검증 없이 캐시된 엔티티를 재사용할 수 있습니다(MAY). 클라이언트와 서버는 캐시 제어에 대해 RFC 2616을 따라야 합니다(MUST).

## 참조 검색

모든 HTTP 클라이언트는 원격 저장소에서 사용할 수 있는 참조를 검색하여 페치 또는 푸시 교환을 시작해야 합니다(MUST).

### 덤 클라이언트

"덤" 프로토콜만 지원하는 HTTP 클라이언트는 저장소의 특수한 info/refs 파일을 요청하여 참조를 검색해야 합니다(MUST).

덤 HTTP 클라이언트는 검색/쿼리 매개변수 없이 `$GIT_URL/info/refs`에 `GET` 요청을 보내야 합니다(MUST).

```text
C: GET $GIT_URL/info/refs HTTP/1.0
```

```text
S: 200 OK
S:
S: 95dcfa3633004da0049d3d0fa03f80589cbcaf31	refs/heads/maint
S: d049f6c27a2244e12041955e262a404c7faba355	refs/heads/master
S: 2cb58b79488a98d2721cea644875a8dd0026b115	refs/tags/v1.0
S: a3c2e2402b99163d1d59756e5f207ae21cccba4c	refs/tags/v1.0^{}
```

반환된 info/refs 엔티티의 Content-Type은 `text/plain`; `charset=utf-8`인 것이 좋지만(SHOULD), 어떤 콘텐츠 유형이어도 됩니다(MAY). 클라이언트는 반환된 Content-Type을 검증하려 해서는 안 됩니다(MUST NOT). 덤 서버는 `application/x-git-`으로 시작하는 반환 유형을 반환해서는 안 됩니다(MUST NOT).

반환된 엔티티의 캐싱을 비활성화하기 위해 Cache-Control 헤더를 반환할 수 있습니다(MAY).

응답을 검사할 때 클라이언트는 HTTP 상태 코드만 검사하는 것이 좋습니다(SHOULD). 유효한 응답은 `200 OK` 또는 `304 Not Modified`입니다.

반환되는 내용은 각 참조와 알려진 값을 설명하는 UNIX 형식의 텍스트 파일입니다. 파일은 C 로캘 순서에 따라 이름순으로 정렬하는 것이 좋습니다(SHOULD). 파일에는 `HEAD`라는 이름의 기본 참조를 포함하지 않는 것이 좋습니다(SHOULD NOT).

```text
info_refs   =  *( ref_record )
ref_record  =  any_ref / peeled_ref
```

```text
any_ref     =  obj-id HTAB refname LF
peeled_ref  =  obj-id HTAB refname LF
 obj-id HTAB refname "^{}" LF
```

### 스마트 클라이언트

"스마트" 프로토콜(또는 "스마트"와 "덤" 프로토콜 모두)을 지원하는 HTTP 클라이언트는 저장소의 info/refs 파일에 대해 매개변수가 있는 요청을 보내 참조를 검색해야 합니다(MUST).

요청에는 정확히 하나의 쿼리 매개변수 `service=$servicename`이 있어야 하며(MUST), 여기서 `$servicename`은 클라이언트가 작업을 완료하기 위해 연결하려는 서비스 이름이어야 합니다(MUST). 요청에는 추가 쿼리 매개변수가 있어서는 안 됩니다(MUST NOT).

```text
C: GET $GIT_URL/info/refs?service=git-upload-pack HTTP/1.0
```

덤 서버의 응답:

```text
S: 200 OK
S:
S: 95dcfa3633004da0049d3d0fa03f80589cbcaf31	refs/heads/maint
S: d049f6c27a2244e12041955e262a404c7faba355	refs/heads/master
S: 2cb58b79488a98d2721cea644875a8dd0026b115	refs/tags/v1.0
S: a3c2e2402b99163d1d59756e5f207ae21cccba4c	refs/tags/v1.0^{}
```

스마트 서버의 응답:

```text
S: 200 OK
S: Content-Type: application/x-git-upload-pack-advertisement
S: Cache-Control: no-cache
S:
S: 001e# service=git-upload-pack\n
S: 0000
S: 004895dcfa3633004da0049d3d0fa03f80589cbcaf31 refs/heads/maint\0multi_ack\n
S: 003fd049f6c27a2244e12041955e262a404c7faba355 refs/heads/master\n
S: 003c2cb58b79488a98d2721cea644875a8dd0026b115 refs/tags/v1.0\n
S: 003fa3c2e2402b99163d1d59756e5f207ae21cccba4c refs/tags/v1.0^{}\n
S: 0000
```

클라이언트는 Git-Protocol HTTP 헤더에 콜론으로 구분한 문자열로 추가 매개변수(Extra Parameters)([gitprotocol-pack(5)](gitprotocol-pack.md) 참고)를 보낼 수 있습니다.

[git-upload-pack(1)](git-upload-pack.md)의 `--http-backend-info-refs` 옵션을 사용합니다.

#### 덤 서버 응답

덤 서버는 덤 서버 응답 형식으로 응답해야 합니다(MUST).

덤 서버 응답에 대한 더 자세한 설명은 앞의 덤 클라이언트 절을 참고하세요.

#### 스마트 서버 응답

서버가 요청된 서비스 이름을 인식하지 못하거나 요청된 서비스 이름이 서버 관리자에 의해 비활성화되어 있으면, 서버는 `403 Forbidden` HTTP 상태 코드로 응답해야 합니다(MUST).

그렇지 않으면 스마트 서버는 요청된 서비스 이름에 대한 스마트 서버 응답 형식으로 응답해야 합니다(MUST).

반환된 엔티티의 캐싱을 비활성화하기 위해 Cache-Control 헤더를 사용하는 것이 좋습니다(SHOULD).

Content-Type은 `application/x-$servicename-advertisement`여야 합니다(MUST). 다른 콘텐츠 유형이 반환되면 클라이언트는 덤 프로토콜로 폴백하는 것이 좋습니다(SHOULD). 덤 프로토콜로 폴백할 때 클라이언트는 `$GIT_URL/info/refs`에 추가 요청을 보내지 않고(SHOULD NOT), 대신 이미 받은 응답을 사용하는 것이 좋습니다(SHOULD). 덤 프로토콜을 지원하지 않는 클라이언트는 계속 진행해서는 안 됩니다(MUST NOT).

클라이언트는 상태 코드가 `200 OK` 또는 `304 Not Modified`인지 검증해야 합니다(MUST).

클라이언트는 응답 엔티티의 처음 5바이트가 정규식 `^[0-9a-f]`{4}#와 일치하는지 검증해야 합니다(MUST). 이 검사에 실패하면 클라이언트는 계속 진행해서는 안 됩니다(MUST NOT).

클라이언트는 전체 응답을 pkt-line 레코드의 시퀀스로 파싱해야 합니다(MUST).

클라이언트는 첫 번째 pkt-line이 # `service=$servicename`인지 검증해야 합니다(MUST). 서버는 $servicename을 요청 매개변수 값으로 설정해야 합니다(MUST). 서버는 이 줄 끝에 LF를 포함하는 것이 좋습니다(SHOULD). 클라이언트는 줄 끝의 LF를 무시해야 합니다(MUST).

서버는 매직 `0000` 끝 pkt-line 표시로 응답을 끝내야 합니다(MUST).

반환되는 응답은 각 참조와 알려진 값을 설명하는 pkt-line 스트림입니다. 스트림은 C 로캘 순서에 따라 이름순으로 정렬하는 것이 좋습니다(SHOULD). 스트림은 `HEAD`라는 이름의 기본 참조를 첫 번째 참조로 포함하는 것이 좋습니다(SHOULD). 스트림은 첫 번째 참조의 NUL 뒤에 기능 선언을 포함해야 합니다(MUST).

"version=1"이 추가 매개변수로 전송되었으면 반환되는 응답에 "version 1"이 들어 있습니다.

```text
smart_reply     =  PKT-LINE("# service=$servicename" LF)
     "0000"
     *1("version 1")
     ref_list
     "0000"
ref_list        =  empty_list / non_empty_list
```

```text
empty_list      =  PKT-LINE(zero-id SP "capabilities^{}" NUL cap-list LF)
```

```text
non_empty_list  =  PKT-LINE(obj-id SP name NUL cap_list LF)
     *ref_record
```

```text
cap-list        =  capability *(SP capability)
capability      =  1*(LC_ALPHA / DIGIT / "-" / "_")
LC_ALPHA        =  %x61-7A
```

```text
ref_record      =  any_ref / peeled_ref
any_ref         =  PKT-LINE(obj-id SP name LF)
peeled_ref      =  PKT-LINE(obj-id SP name LF)
     PKT-LINE(obj-id SP name "^{}" LF
```

## 스마트 서비스 git-upload-pack

이 서비스는 `$GIT_URL`이 가리키는 저장소에서 읽습니다.

클라이언트는 먼저 `$GIT_URL/info/refs`?service=git-upload-pack으로 참조 검색을 수행해야 합니다(MUST).

```text
C: POST $GIT_URL/git-upload-pack HTTP/1.0
C: Content-Type: application/x-git-upload-pack-request
C:
C: 0032want 0a53e9ddeaddad63ad106860237bbf53411d11a7\n
C: 0032have 441b40d833fdfa93eb2908e52742248faf0ee993\n
C: 0000
```

```text
S: 200 OK
S: Content-Type: application/x-git-upload-pack-result
S: Cache-Control: no-cache
S:
S: ....ACK %s, continue
S: ....NAK
```

클라이언트는 캐시된 응답을 재사용하거나 재검증해서는 안 됩니다(MUST NOT). 서버는 응답의 캐싱을 막기에 충분한 Cache-Control 헤더를 포함해야 합니다(MUST).

서버는 여기에 정의된 모든 기능을 지원하는 것이 좋습니다(SHOULD).

클라이언트는 요청 본문에 "want" 명령을 하나 이상 보내야 합니다(MUST). 서버가 `allow-tip-sha1-in-want` 또는 `allow-reachable-sha1-in-want` 기능을 알리지 않는 한, 클라이언트는 참조 검색으로 얻은 응답에 나타나지 않은 id를 "want" 명령에서 참조해서는 안 됩니다(MUST NOT).

```text
compute_request   =  want_list
       have_list
       request_end
request_end       =  "0000" / "done"
```

```text
want_list         =  PKT-LINE(want SP cap_list LF)
       *(want_pkt)
want_pkt          =  PKT-LINE(want LF)
want              =  "want" SP id
cap_list          =  capability *(SP capability)
```

```text
have_list         =  *PKT-LINE("have" SP id LF)
```

TODO: 이 내용을 더 문서화할 것.

### 협상 알고리즘

최소 팩을 선택하는 계산은 다음과 같이 진행됩니다(C = 클라이언트, S = 서버).

*초기화 단계:*

C: 참조 검색을 사용하여 알려진 참조를 얻습니다.

C: 본 모든 객체를 집합 `advertised`에 넣습니다.

C: 나중에 양쪽 모두에 있는 것으로 판단되는 객체를 담을 빈 집합 `common`을 만듭니다.

C: 참조 검색 중에 본 내용을 바탕으로, `advertised`에서 클라이언트가 페치하려는 객체의 집합 `want`를 만듭니다.

C: 커밋 시각순으로 정렬된(가장 새로운 것부터 꺼냄) 큐 `c_pending`을 시작합니다. 모든 클라이언트 참조를 추가합니다. 큐에서 커밋을 꺼내면 그 부모를 자동으로 다시 삽입하는 것이 좋습니다(SHOULD). 커밋은 큐에 한 번만 들어가야 합니다(MUST).

*한 번의 계산 단계:*

C: `$GIT_URL/git-upload-pack` 요청을 하나 보냅니다.

```text
C: 0032want <want-#1>...............................
C: 0032want <want-#2>...............................
....
C: 0032have <common-#1>.............................
C: 0032have <common-#2>.............................
....
C: 0032have <have-#1>...............................
C: 0032have <have-#2>...............................
....
C: 0000
```

스트림은 "명령"으로 구성되며, 각 명령은 하나의 pkt-line에 단독으로 나타납니다. 명령 줄 안에서 첫 번째 공백까지의 텍스트가 명령 이름이고, 첫 번째 LF까지 줄의 나머지가 값입니다. 명령 줄은 pkt-line 값의 마지막 바이트인 LF로 끝납니다.

명령이 요청 스트림에 나타나는 경우 다음 순서로 나타나야 합니다(MUST).

- "want"
- "have"

스트림은 pkt-line 플러시(`0000`)로 끝납니다.

단일 "want" 또는 "have" 명령은 값으로 16진수 형식의 객체 이름 하나를 가져야 합니다(MUST). 여러 객체 이름은 여러 명령을 보내는 방식으로 전송해야 합니다(MUST). 객체 이름은 `object-format` 기능으로 협상된 객체 형식(기본값 SHA-1)을 사용하여 제공해야 합니다(MUST).

`have` 목록은 `c_pending`에서 처음 32개의 커밋을 꺼내 만듭니다. `c_pending`이 비면 더 적게 제공할 수 있습니다.

클라이언트가 256개의 "have" 커밋을 보냈는데 아직 그중 하나도 `s_common`에서 돌려받지 못했거나, 클라이언트가 `c_pending`을 비웠으면, 더 이상 진행하지 않을 것임을 서버에 알리기 위해 "done" 명령을 포함하는 것이 좋습니다(SHOULD).

```text
C: 0009done
```

S: git-upload-pack 요청을 파싱합니다.

`want`의 모든 객체가 참조에서 직접 도달 가능한지 검증합니다.

서버는 약간 오래된 요청을 허용하기 위해 기록이나 reflog를 거슬러 올라갈 수 있습니다(MAY).

"want" 객체를 하나도 받지 못하면 오류를 보냅니다. TODO: "want" 줄이 요청되지 않은 경우의 오류를 정의할 것.

도달 가능하지 않은 "want" 객체가 있으면 오류를 보냅니다. Git 서버가 유효하지 않거나 형식이 잘못된 `want` 줄을 받으면, 문제가 되는 객체 이름을 포함한 오류 메시지로 응답합니다.

빈 목록 `s_common`을 만듭니다.

"have"가 전송되었으면:

클라이언트가 제공한 순서대로 객체를 순회합니다.

각 객체에 대해, 서버에 참조에서 도달 가능한 그 객체가 있으면 `s_common`에 추가합니다. 커밋이 `s_common`에 추가되면, 그 조상은 `have`에도 나타나더라도 추가하지 않습니다.

S: git-upload-pack 응답을 보냅니다.

서버가 팩할 닫힌 객체 집합을 찾았거나 요청이 "done"으로 끝나면, 팩으로 응답합니다. TODO: 팩 기반 응답을 문서화할 것

```text
S: PACK...
```

반환되는 스트림은 git-upload-pack 서비스가 지원하는 side-band-64k 프로토콜이며, 팩은 스트림 1에 포함됩니다. 서버 쪽의 진행 상황 메시지는 스트림 2에 나타날 수 있습니다(MAY).

여기서 "닫힌 객체 집합"은 모든 "want"에서 적어도 하나의 "common" 객체로 가는 경로가 하나 이상 있는 것으로 정의합니다.

서버에 더 많은 정보가 필요하면 상태 계속 응답으로 응답합니다. TODO: 팩이 아닌 응답을 문서화할 것

C: upload-pack 응답을 파싱합니다. TODO: 응답 파싱을 문서화할 것

*계산 단계를 한 번 더 수행합니다.*

## 스마트 서비스 git-receive-pack

이 서비스는 `$GIT_URL`이 가리키는 저장소에서 읽습니다.

클라이언트는 먼저 `$GIT_URL/info/refs`?service=git-receive-pack으로 참조 검색을 수행해야 합니다(MUST).

```text
C: POST $GIT_URL/git-receive-pack HTTP/1.0
C: Content-Type: application/x-git-receive-pack-request
C:
C: ....0a53e9ddeaddad63ad106860237bbf53411d11a7 441b40d833fdfa93eb2908e52742248faf0ee993 refs/heads/maint\0 report-status
C: 0000
C: PACK....
```

```text
S: 200 OK
S: Content-Type: application/x-git-receive-pack-result
S: Cache-Control: no-cache
S:
S: ....
```

클라이언트는 캐시된 응답을 재사용하거나 재검증해서는 안 됩니다(MUST NOT). 서버는 응답의 캐싱을 막기에 충분한 Cache-Control 헤더를 포함해야 합니다(MUST).

서버는 여기에 정의된 모든 기능을 지원하는 것이 좋습니다(SHOULD).

클라이언트는 요청 본문에 명령을 하나 이상 보내야 합니다(MUST). 요청 본문의 명령 부분에서 클라이언트는 참조 검색으로 얻은 id를 old_id로 보내는 것이 좋습니다(SHOULD).

```text
update_request  =  command_list
     "PACK" <binary-data>
```

```text
command_list    =  PKT-LINE(command NUL cap_list LF)
     *(command_pkt)
command_pkt     =  PKT-LINE(command LF)
cap_list        =  *(SP capability) SP
```

```text
command         =  create / delete / update
create          =  zero-id SP new_id SP name
delete          =  old_id SP zero-id SP name
update          =  old_id SP new_id SP name
```

TODO: 이 내용을 더 문서화할 것.

## 참조

[RFC 1738: Uniform Resource Locators (URL)](https://www.ietf.org/rfc/rfc1738.txt) [RFC 2616: Hypertext Transfer Protocol - HTTP/1.1](https://www.ietf.org/rfc/rfc2616.txt)

## 함께 보기

[gitprotocol-pack(5)](gitprotocol-pack.md) [gitprotocol-capabilities(5)](gitprotocol-capabilities.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
