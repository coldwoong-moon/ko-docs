<!-- 원문: https://www.postgresql.org/docs/19/client-authentication.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 20장. 클라이언트 인증 {#CLIENT-AUTHENTICATION}

클라이언트 애플리케이션이 데이터베이스 서버에 연결할 때는 어떤 PostgreSQL 데이터베이스 사용자 이름으로 연결할지 지정합니다. 이는 특정 사용자로 Unix 컴퓨터에 로그인하는 것과 거의 같습니다. SQL 환경 안에서는 활성 데이터베이스 사용자 이름이 데이터베이스 객체에 대한 접근 권한을 결정합니다. 자세한 내용은 [21장](user-manag.md)을 참고하세요. 따라서 어떤 데이터베이스 사용자가 연결할 수 있는지 제한하는 것이 필수적입니다.

!!! note "Note"

    [21장](user-manag.md)에서 설명하듯이 PostgreSQL은 실제로 "역할"을 기준으로 권한을 관리합니다. 이 장에서 *데이터베이스 사용자*는 일관되게 "`LOGIN` 권한이 있는 역할"을 의미합니다.

*인증*은 데이터베이스 서버가 클라이언트의 신원을 확인하고, 더 나아가 클라이언트 애플리케이션(또는 클라이언트 애플리케이션을 실행하는 사용자)이 요청한 데이터베이스 사용자 이름으로 연결하도록 허용되는지 판단하는 과정입니다.

PostgreSQL은 여러 가지 클라이언트 인증 방법을 제공합니다. 특정 클라이언트 연결을 인증하는 데 사용할 방법은 (클라이언트) 호스트 주소, 데이터베이스, 사용자를 기준으로 선택할 수 있습니다.

PostgreSQL 데이터베이스 사용자 이름은 서버가 실행되는 운영 체제의 사용자 이름과 논리적으로 분리되어 있습니다. 특정 서버의 모든 사용자가 서버 머신에도 계정을 가지고 있다면, 운영 체제 사용자 이름과 일치하는 데이터베이스 사용자 이름을 할당하는 것이 합리적입니다. 하지만 원격 연결을 받아들이는 서버에는 로컬 운영 체제 계정이 없는 데이터베이스 사용자가 많을 수 있으며, 그런 경우 데이터베이스 사용자 이름과 OS 사용자 이름 사이에 연관이 있을 필요가 없습니다.

**목차**

-   [20.1. `pg_hba.conf` 파일](auth-pg-hba-conf.md)
-   [20.2. 사용자 이름 맵](auth-username-maps.md)
-   [20.3. 인증 방법](auth-methods.md)
-   [20.4. trust 인증](auth-trust.md)
-   [20.5. 비밀번호 인증](auth-password.md)
-   [20.6. GSSAPI 인증](gssapi-auth.md)
-   [20.7. SSPI 인증](sspi-auth.md)
-   [20.8. ident 인증](auth-ident.md)
-   [20.9. peer 인증](auth-peer.md)
-   [20.10. LDAP 인증](auth-ldap.md)
-   [20.11. 인증서 인증](auth-cert.md)
-   [20.12. PAM 인증](auth-pam.md)
-   [20.13. BSD 인증](auth-bsd.md)
-   [20.14. OAuth 인가/인증](auth-oauth.md)
-   [20.15. 인증 문제](client-authentication-problems.md)
