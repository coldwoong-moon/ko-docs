<!-- 원문: https://www.postgresql.org/docs/19/auth-methods.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 20.3. 인증 방법 {#AUTH-METHODS}

PostgreSQL은 사용자를 인증하는 여러 가지 방법을 제공합니다.

-   [Trust 인증](auth-trust.md): 사용자가 스스로 주장하는 사람이라고 그대로 신뢰합니다.

-   [비밀번호 인증](auth-password.md): 사용자가 비밀번호를 보내도록 요구합니다.

-   [GSSAPI 인증](gssapi-auth.md): GSSAPI 호환 보안 라이브러리에 의존합니다. 일반적으로 Kerberos나 Microsoft Active Directory 서버 같은 인증 서버에 접근하는 데 사용합니다.

-   [SSPI 인증](sspi-auth.md): GSSAPI와 비슷한 Windows 전용 프로토콜을 사용합니다.

-   [Ident 인증](auth-ident.md): 클라이언트 머신의 "Identification Protocol"([RFC 1413](https://datatracker.ietf.org/doc/html/rfc1413)) 서비스에 의존합니다. (로컬 Unix 소켓 연결에서는 peer 인증으로 취급됩니다.)

-   [Peer 인증](auth-peer.md): 운영 체제 기능에 의존하여 로컬 연결의 상대편 프로세스를 식별합니다. 원격 연결에는 지원되지 않습니다.

-   [LDAP 인증](auth-ldap.md): LDAP 인증 서버에 의존합니다.

-   [인증서 인증](auth-cert.md): SSL 연결이 필요하며, 사용자가 보내는 SSL 인증서를 검사하여 사용자를 인증합니다.

-   [PAM 인증](auth-pam.md): PAM(Pluggable Authentication Modules) 라이브러리에 의존합니다.

-   [BSD 인증](auth-bsd.md): BSD 인증 프레임워크에 의존합니다(현재 OpenBSD에서만 사용할 수 있음).

-   [OAuth 인가/인증](auth-oauth.md): 외부 OAuth 2.0 ID 공급자에 의존합니다.

로컬 연결에는 보통 peer 인증을 권장하지만, 상황에 따라 trust 인증으로 충분할 수도 있습니다. 원격 연결에는 비밀번호 인증이 가장 쉬운 선택입니다. 다른 모든 옵션은 일종의 외부 보안 인프라(보통 인증 서버나 SSL 인증서를 발급하는 인증 기관)가 필요하거나 플랫폼에 한정됩니다.

다음 절에서는 이 인증 방법을 각각 더 자세히 설명합니다.
