<!-- 원문: https://www.postgresql.org/docs/19/sspi-auth.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 20.7. SSPI 인증 {#SSPI-AUTH}

SSPI는 싱글 사인온을 통한 안전한 인증을 위한 Windows 기술입니다. PostgreSQL은 `negotiate` 모드로 SSPI를 사용하며, 이 모드는 가능하면 Kerberos를 사용하고 그 외의 경우에는 자동으로 NTLM으로 대체합니다. SSPI와 GSSAPI는 클라이언트와 서버로서 상호 운용됩니다. 예를 들어 SSPI 클라이언트는 GSSAPI 서버에 인증할 수 있습니다. Windows 클라이언트와 서버에서는 SSPI를, Windows가 아닌 플랫폼에서는 GSSAPI를 사용하는 것이 좋습니다.

Kerberos 인증을 사용할 때 SSPI는 GSSAPI와 같은 방식으로 작동합니다. 자세한 내용은 [20.6절](gssapi-auth.md)을 참고하세요.

SSPI에는 다음 구성 옵션이 지원됩니다.

`include_realm`
:   0으로 설정하면 인증된 사용자 프린시펄에서 렐름 이름을 제거한 후 사용자 이름 매핑([20.2절](auth-username-maps.md))에 전달합니다. 이는 권장하지 않으며, `krb_realm`도 함께 사용하지 않으면 다중 렐름 환경에서 안전하지 않으므로 주로 하위 호환성을 위해 제공됩니다. `include_realm`을 기본값(1)으로 두고, `pg_ident.conf`에 프린시펄 이름을 PostgreSQL 사용자 이름으로 변환하는 명시적인 매핑을 제공하는 것이 좋습니다.

`compat_realm`
:   1로 설정하면 `include_realm` 옵션에 도메인의 SAM 호환 이름(NetBIOS 이름이라고도 함)을 사용합니다. 이것이 기본값입니다. 0으로 설정하면 Kerberos 사용자 프린시펄 이름의 실제 렐름 이름을 사용합니다.

    서버가 도메인 계정(도메인 멤버 시스템의 가상 서비스 계정 포함)으로 실행되고 SSPI를 통해 인증하는 모든 클라이언트도 도메인 계정을 사용하는 경우가 아니라면 이 옵션을 비활성화하지 마세요. 그렇지 않으면 인증이 실패합니다.

`upn_username`
:   이 옵션을 `compat_realm`과 함께 활성화하면 Kerberos UPN의 사용자 이름을 인증에 사용합니다. 비활성화하면(기본값) SAM 호환 사용자 이름을 사용합니다. 기본적으로 새 사용자 계정에서는 이 두 이름이 같습니다.

    명시적인 사용자 이름을 지정하지 않으면 libpq는 SAM 호환 이름을 사용한다는 점에 유의하세요. libpq나 이를 기반으로 하는 드라이버를 사용한다면, 이 옵션을 비활성화된 상태로 두거나 연결 문자열에 사용자 이름을 명시적으로 지정해야 합니다.

`map`
:   시스템 사용자 이름과 데이터베이스 사용자 이름 사이의 매핑을 허용합니다. 자세한 내용은 [20.2절](auth-username-maps.md)을 참고하세요. `username@EXAMPLE.COM`(또는 덜 흔하게 `username/hostbased@EXAMPLE.COM`) 같은 SSPI/Kerberos 프린시펄의 경우 매핑에 사용되는 사용자 이름은 `username@EXAMPLE.COM`(또는 각각 `username/hostbased@EXAMPLE.COM`)입니다. 단, `include_realm`이 0으로 설정되어 있으면 매핑할 때 시스템 사용자 이름으로 보이는 것은 `username`(또는 `username/hostbased`)입니다.

`krb_realm`
:   사용자 프린시펄 이름과 비교할 렐름을 설정합니다. 이 매개변수를 설정하면 그 렐름의 사용자만 받아들입니다. 설정하지 않으면 수행되는 사용자 이름 매핑에 따라 어떤 렐름의 사용자든 연결할 수 있습니다.
