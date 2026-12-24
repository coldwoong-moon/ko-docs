<!-- 원문: https://www.postgresql.org/docs/19/sasl-authentication.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 54.3. SASL 인증 {#SASL-AUTHENTICATION}

*SASL*은 연결 지향 프로토콜의 인증을 위한 프레임워크입니다. 현재 PostgreSQL은 SCRAM-SHA-256, SCRAM-SHA-256-PLUS, OAUTHBEARER의 세 가지 SASL 인증 메커니즘을 구현합니다. 앞으로 더 추가될 수 있습니다. 아래 단계는 SASL 인증이 일반적으로 수행되는 방식을 보여 주고, 이어지는 하위 절에서는 특정 메커니즘에 대해 더 자세히 설명합니다.

**SASL 인증 메시지 흐름**

1.  <a id="SASL-AUTH-BEGIN"></a>SASL 인증 교환을 시작하기 위해 서버는 AuthenticationSASL 메시지를 보냅니다. 이 메시지에는 서버가 받아들일 수 있는 SASL 인증 메커니즘의 목록이 서버가 선호하는 순서로 들어 있습니다.

2.  <a id="SASL-AUTH-INITIAL-RESPONSE"></a>클라이언트는 목록에서 지원되는 메커니즘 하나를 선택하고 SASLInitialResponse 메시지를 서버에 보냅니다. 이 메시지에는 선택한 메커니즘의 이름과, 선택한 메커니즘이 사용하는 경우 선택적인 초기 클라이언트 응답(Initial Client Response)이 들어 있습니다.

3.  <a id="SASL-AUTH-CONTINUE"></a>하나 이상의 서버 챌린지 메시지와 클라이언트 응답 메시지가 이어집니다. 각 서버 챌린지는 AuthenticationSASLContinue 메시지로 전송되고, 이어서 클라이언트의 응답이 SASLResponse 메시지로 전송됩니다. 메시지의 세부 사항은 메커니즘마다 다릅니다.

4.  <a id="SASL-AUTH-END"></a>마지막으로 인증 교환이 성공적으로 완료되면 서버는 선택적인 AuthenticationSASLFinal 메시지를 보내고, 바로 이어서 AuthenticationOk 메시지를 보냅니다. AuthenticationSASLFinal에는 서버에서 클라이언트로 보내는 추가 데이터가 들어 있으며, 그 내용은 선택한 인증 메커니즘에 따라 다릅니다. 인증 메커니즘이 완료 시 전송되는 추가 데이터를 사용하지 않으면 AuthenticationSASLFinal 메시지는 전송되지 않습니다.

오류가 발생하면 서버는 어느 단계에서든 인증을 중단하고 ErrorMessage를 보낼 수 있습니다.

## 54.3.1. SCRAM-SHA-256 인증 {#SASL-SCRAM-SHA-256}

`SCRAM-SHA-256`과 채널 바인딩을 사용하는 그 변형인 `SCRAM-SHA-256-PLUS`는 비밀번호 기반 인증 메커니즘입니다. 자세한 내용은 [RFC 7677](https://datatracker.ietf.org/doc/html/rfc7677)과 [RFC 5802](https://datatracker.ietf.org/doc/html/rfc5802)에 설명되어 있습니다.

PostgreSQL에서 SCRAM-SHA-256을 사용할 때 서버는 클라이언트가 `client-first-message`에 담아 보내는 사용자 이름을 무시합니다. 대신 시작 메시지에서 이미 전송된 사용자 이름을 사용합니다. PostgreSQL은 여러 문자 인코딩을 지원하지만 SCRAM은 사용자 이름에 UTF-8을 사용하도록 규정하므로, PostgreSQL 사용자 이름을 UTF-8로 표현하지 못할 수도 있습니다.

SCRAM 명세는 비밀번호도 UTF-8이며 *SASLprep* 알고리즘으로 처리하도록 규정합니다. 하지만 PostgreSQL은 비밀번호에 UTF-8을 사용할 것을 요구하지 않습니다. 사용자의 비밀번호를 설정할 때는 실제로 사용된 인코딩과 관계없이 UTF-8인 것처럼 SASLprep으로 처리합니다. 하지만 올바른 UTF-8 바이트 시퀀스가 아니거나 SASLprep 알고리즘이 금지하는 UTF-8 바이트 시퀀스가 들어 있으면, 오류를 발생시키는 대신 SASLprep 처리 없이 원시 비밀번호를 사용합니다. 이렇게 하면 비밀번호가 UTF-8일 때는 정규화할 수 있으면서도 UTF-8이 아닌 비밀번호도 사용할 수 있으며, 비밀번호가 어떤 인코딩인지 시스템이 알 필요가 없습니다.

*채널 바인딩*은 SSL을 지원하도록 빌드된 PostgreSQL에서 지원됩니다. 채널 바인딩을 사용하는 SCRAM의 SASL 메커니즘 이름은 `SCRAM-SHA-256-PLUS`입니다. PostgreSQL이 사용하는 채널 바인딩 타입은 `tls-server-end-point`입니다.

채널 바인딩이 없는 SCRAM에서는 서버가 난수를 선택하고, 이 난수를 클라이언트에 전송하여 전송되는 비밀번호 해시에서 사용자가 제공한 비밀번호와 섞이도록 합니다. 이렇게 하면 비밀번호 해시가 이후 세션에서 성공적으로 재전송되는 것은 막을 수 있지만, 실제 서버와 클라이언트 사이에 있는 가짜 서버가 서버의 난수를 그대로 전달하여 인증에 성공하는 것은 막지 못합니다.

채널 바인딩을 사용하는 SCRAM은 서버 인증서의 서명을 전송되는 비밀번호 해시에 섞어 이러한 중간자 공격을 막습니다. 가짜 서버는 실제 서버의 인증서를 재전송할 수는 있지만, 그 인증서와 일치하는 개인 키에 접근할 수 없으므로 자신이 소유자임을 증명하지 못하고, 그 결과 SSL 연결이 실패합니다.

**예제**

1.  <a id="SCRAM-BEGIN"></a>서버가 AuthenticationSASL 메시지를 보냅니다. 이 메시지에는 서버가 받아들일 수 있는 SASL 인증 메커니즘의 목록이 들어 있습니다. 서버가 SSL을 지원하도록 빌드되었으면 `SCRAM-SHA-256-PLUS`와 `SCRAM-SHA-256`이고, 그렇지 않으면 후자뿐입니다.

2.  <a id="SCRAM-CLIENT-FIRST"></a>클라이언트는 선택한 메커니즘인 `SCRAM-SHA-256` 또는 `SCRAM-SHA-256-PLUS`를 나타내는 SASLInitialResponse 메시지를 보내 응답합니다. (클라이언트는 둘 중 어느 메커니즘이든 자유롭게 선택할 수 있지만, 더 나은 보안을 위해서는 지원할 수 있다면 채널 바인딩 변형을 선택해야 합니다.) 초기 클라이언트 응답 필드에는 SCRAM `client-first-message`가 들어 있습니다. `client-first-message`에는 클라이언트가 선택한 채널 바인딩 타입도 들어 있습니다.

3.  <a id="SCRAM-SERVER-FIRST"></a>서버가 SCRAM `server-first-message`를 내용으로 하는 AuthenticationSASLContinue 메시지를 보냅니다.

4.  <a id="SCRAM-CLIENT-FINAL"></a>클라이언트가 SCRAM `client-final-message`를 내용으로 하는 SASLResponse 메시지를 보냅니다.

5.  <a id="SCRAM-SERVER-FINAL"></a>서버가 SCRAM `server-final-message`를 담은 AuthenticationSASLFinal 메시지를 보내고, 바로 이어서 AuthenticationOk 메시지를 보냅니다.

## 54.3.2. OAUTHBEARER 인증 {#SASL-OAUTHBEARER}

`OAUTHBEARER`는 연합 인증을 위한 토큰 기반 메커니즘입니다. 자세한 내용은 [RFC 7628](https://datatracker.ietf.org/doc/html/rfc7628)에 설명되어 있습니다.

일반적인 교환은 클라이언트가 현재 사용자에 대해 캐시된 베어러 토큰을 이미 가지고 있는지에 따라 다릅니다. 가지고 있지 않으면 교환은 두 개의 연결에 걸쳐 이루어집니다. 첫 번째는 서버에서 OAuth 메타데이터를 얻기 위한 "discovery" 연결이고, 두 번째는 클라이언트가 토큰을 얻은 뒤 그것을 보내기 위한 연결입니다. (libpq는 현재 내장 플로의 일부로 캐싱 방법을 구현하지 않으므로 두 연결 교환을 사용합니다.)

이 메커니즘은 SCRAM처럼 클라이언트가 시작합니다. 클라이언트 초기 응답은 SCRAM이 사용하는 표준 "GS2" 헤더와 그 뒤에 오는 `key=value` 쌍의 목록으로 구성됩니다. 현재 서버가 지원하는 유일한 키는 베어러 토큰을 담는 `auth`입니다. `OAUTHBEARER`는 추가로 클라이언트 초기 응답의 선택적 구성 요소 세 가지(GS2 헤더의 `authzid`와 `host` 키, `port` 키)를 규정하지만, 현재 서버는 이를 무시합니다.

!!! note "Note"

    베어러 토큰은 클라이언트 초기 응답의 일부로 연결을 통해 전송되며, 평문 비밀번호처럼 데이터베이스 접근 권한을 부여합니다. 암호화되지 않은 연결에서는 네트워크 스니핑으로 탈취될 수 있습니다. 이러한 이유로 `OAUTHBEARER`는 SSL 연결에서만 사용해야 합니다.

`OAUTHBEARER`는 채널 바인딩을 지원하지 않으며, "OAUTHBEARER-PLUS" 메커니즘은 없습니다. 이 메커니즘은 인증이 성공할 때 서버 데이터를 사용하지 않으므로, AuthenticationSASLFinal 메시지는 교환에 사용되지 않습니다.

**예제**

1.  첫 번째 교환에서 서버는 `OAUTHBEARER` 메커니즘을 알리는 AuthenticationSASL 메시지를 보냅니다.

2.  클라이언트는 `OAUTHBEARER` 메커니즘을 나타내는 SASLInitialResponse 메시지를 보내 응답합니다. 클라이언트가 현재 사용자에 대한 유효한 베어러 토큰을 아직 가지고 있지 않다고 가정하면, `auth` 필드는 비어 있으며 이것은 discovery 연결임을 나타냅니다.

3.  서버가 AuthenticationSASLContinue 메시지를 보냅니다. 이 메시지에는 오류 `status`와 함께, 클라이언트가 OAuth 플로를 수행하는 데 사용해야 하는 well-known URI와 스코프가 들어 있습니다.

4.  클라이언트가 discovery 교환에서 자신의 몫을 끝내기 위해 빈 집합(단일 `0x01` 바이트)을 담은 SASLResponse 메시지를 보냅니다.

5.  서버가 첫 번째 교환을 실패시키기 위해 ErrorMessage를 보냅니다.

    이 시점에서 클라이언트는 서버가 제공한 메타데이터와 자신에게 구성된 메타데이터를 사용하여, 가능한 여러 OAuth 플로 중 하나를 수행해 베어러 토큰을 얻습니다. (이 설명은 의도적으로 모호하게 남겨 두었습니다. `OAUTHBEARER`는 토큰을 얻는 특정한 방법을 규정하거나 요구하지 않습니다.)

    토큰을 얻으면 클라이언트는 최종 교환을 위해 서버에 다시 연결합니다.

6.  서버가 다시 한번 `OAUTHBEARER` 메커니즘을 알리는 AuthenticationSASL 메시지를 보냅니다.

7.  클라이언트는 SASLInitialResponse 메시지를 보내 응답하지만, 이번에는 메시지의 `auth` 필드에 클라이언트 플로에서 얻은 베어러 토큰이 들어 있습니다.

8.  서버가 토큰 제공자의 지침에 따라 토큰을 검증합니다. 클라이언트에 연결 권한이 있으면 서버는 AuthenticationOk 메시지를 보내 SASL 교환을 끝냅니다.
