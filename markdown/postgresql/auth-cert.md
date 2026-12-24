<!-- 원문: https://www.postgresql.org/docs/19/auth-cert.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 20.11. 인증서 인증 {#AUTH-CERT}

이 인증 방법은 SSL 클라이언트 인증서를 사용하여 인증을 수행합니다. 따라서 SSL 연결에서만 사용할 수 있습니다. SSL 구성 방법은 [18.9.2절](ssl-tcp.md#SSL-OPENSSL-CONFIG)을 참고하세요. 이 인증 방법을 사용하면 서버는 클라이언트가 유효하고 신뢰할 수 있는 인증서를 제공하도록 요구합니다. 클라이언트에는 비밀번호 프롬프트가 전송되지 않습니다. 인증서의 `cn`(Common Name) 속성을 요청한 데이터베이스 사용자 이름과 비교하여 일치하면 로그인이 허용됩니다. 사용자 이름 매핑을 사용하여 `cn`이 데이터베이스 사용자 이름과 다르도록 허용할 수 있습니다.

SSL 인증서 인증에는 다음 구성 옵션이 지원됩니다.

`map`
:   시스템 사용자 이름과 데이터베이스 사용자 이름 사이의 매핑을 허용합니다. 자세한 내용은 [20.2절](auth-username-maps.md)을 참고하세요.

`cert` 인증은 사실상 `clientcert=verify-full`을 사용한 `trust` 인증이므로, `cert` 인증에 `clientcert` 옵션을 사용하는 것은 중복입니다.
