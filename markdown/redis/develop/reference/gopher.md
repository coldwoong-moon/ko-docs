<!-- 원문: https://redis.io/docs/latest/develop/reference/gopher/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis와 Gopher 프로토콜

Redis의 Gopher 프로토콜 구현

**참고: Gopher 지원은 Redis 7.0에서 제거되었습니다**

Redis에는 [RFC 1436](https://www.ietf.org/rfc/rfc1436.txt)에 명시된 Gopher 프로토콜의 구현이 포함되어 있습니다.

Gopher 프로토콜은 90년대 후반에 매우 인기가 있었습니다. 이는 웹의 대안이며, 서버와 클라이언트 측 구현이 모두 매우 간단하여 Redis 서버는 이 지원을 구현하는 데 코드 100줄만 사용합니다.

요즘 Gopher로 무엇을 할까요? 사실 Gopher는 *정말로* 죽은 적이 없으며, 최근에는 일반 텍스트 문서로만 구성된 Gopher의 더 계층적인 콘텐츠를 부활시키려는 움직임이 있습니다. 어떤 사람들은 더 단순한 인터넷을 원하고, 다른 사람들은 주류 인터넷이 너무 많이 통제되고 있으므로 약간의 신선한 공기를 원하는 사람들을 위한 대안 공간을 만드는 것이 멋지다고 믿습니다.

어쨌든 Redis의 10번째 생일을 맞아 Gopher 프로토콜을 선물로 주었습니다.

## 동작 방식

Redis의 Gopher 지원은 Redis의 인라인 프로토콜을 사용하며, 구체적으로 어차피 유효하지 않았던 두 종류의 인라인 요청, 즉 빈 요청이나 "/"로 시작하는 모든 요청을 사용합니다(이러한 슬래시로 시작하는 Redis 명령은 없습니다). 일반적인 RESP2/RESP3 요청은 Gopher 프로토콜 구현의 경로에서 완전히 벗어나 있으며 평소처럼 처리됩니다.

Gopher가 활성화되어 있을 때 Redis에 연결을 열고 "/foo" 같은 문자열을 보내면, "/foo"라는 이름의 키가 있는 경우 Gopher 프로토콜을 통해 제공됩니다.

실제 Gopher "홀(hole)"(Gopher 용어로 Gopher 사이트의 이름)을 만들려면 [https://github.com/antirez/gopher2redis](https://github.com/antirez/gopher2redis)에 있는 것과 같은 스크립트가 필요할 것입니다.

## 보안 경고

Gopher 페이지를 제공하기 위해 Redis를 인터넷에서 공개적으로 접근할 수 있는 주소에 둘 계획이라면 인스턴스에 **반드시 비밀번호를 설정하세요**.
비밀번호를 설정하면 다음과 같이 됩니다.

1. Gopher 서버(활성화된 경우이며 기본값은 아님)는 여전히 Gopher를 통해 콘텐츠를 제공합니다.
2. 하지만 클라이언트가 인증하기 전에는 다른 명령을 호출할 수 없습니다.

따라서 `requirepass` 옵션을 사용하여 인스턴스를 보호하세요.

Gopher 지원을 활성화하려면 다음 구성 줄을 사용하세요.

```
gopher-enabled yes
```

문자열이 아니거나 존재하지 않는 키에 접근하면 Gopher 프로토콜 형식의 오류가 생성됩니다.
