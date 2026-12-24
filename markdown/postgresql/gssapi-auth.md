<!-- 원문: https://www.postgresql.org/docs/19/gssapi-auth.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 20.6. GSSAPI 인증 {#GSSAPI-AUTH}

GSSAPI는 [RFC 2743](https://datatracker.ietf.org/doc/html/rfc2743)에 정의된 안전한 인증을 위한 업계 표준 프로토콜입니다. PostgreSQL은 인증, 통신 암호화 또는 둘 다를 위해 GSSAPI를 지원합니다. GSSAPI는 이를 지원하는 시스템에서 자동 인증(싱글 사인온)을 제공합니다. 인증 자체는 안전합니다. GSSAPI 암호화나 SSL 암호화를 사용하면 데이터베이스 연결을 통해 전송되는 데이터가 암호화되고, 그렇지 않으면 암호화되지 않습니다.

GSSAPI 지원은 PostgreSQL을 빌드할 때 활성화해야 합니다. 자세한 내용은 [17장](installation.md)을 참고하세요.

GSSAPI가 Kerberos를 사용할 때는 `servicename/hostname@realm` 형식의 표준 서비스 프린시펄(인증 신원) 이름을 사용합니다. 특정 설치에서 사용하는 프린시펄 이름은 PostgreSQL 서버에 어떤 식으로도 들어 있지 않으며, 서버가 자신의 신원을 결정하기 위해 읽는 *keytab* 파일에 지정됩니다. keytab 파일에 여러 프린시펄이 나열되어 있으면 서버는 그중 어느 것이든 받아들입니다. 서버의 렐름 이름은 서버가 접근할 수 있는 Kerberos 구성 파일에 지정된 기본 렐름입니다.

연결할 때 클라이언트는 연결하려는 서버의 프린시펄 이름을 알아야 합니다. 프린시펄의 `servicename` 부분은 보통 `postgres`이지만, libpq의 [krbsrvname](https://www.postgresql.org/docs/19/libpq-connect.html#LIBPQ-CONNECT-KRBSRVNAME) 연결 매개변수로 다른 값을 선택할 수 있습니다. `hostname` 부분은 libpq가 연결하도록 지시받은 정규화된 전체 호스트 이름입니다. 렐름 이름은 클라이언트가 접근할 수 있는 Kerberos 구성 파일에 지정된 기본 렐름입니다.

클라이언트에도 자신의 신원을 위한 프린시펄 이름이 있습니다(그리고 이 프린시펄에 대한 유효한 티켓이 있어야 합니다). 인증에 GSSAPI를 사용하려면 클라이언트 프린시펄이 PostgreSQL 데이터베이스 사용자 이름과 연결되어 있어야 합니다. `pg_ident.conf` 구성 파일을 사용하여 프린시펄을 사용자 이름에 매핑할 수 있습니다. 예를 들어 `pgusername@realm`을 `pgusername`으로만 매핑할 수 있습니다. 또는 매핑 없이 전체 `username@realm` 프린시펄을 PostgreSQL의 역할 이름으로 사용할 수 있습니다.

PostgreSQL은 프린시펄에서 렐름을 제거하기만 하여 클라이언트 프린시펄을 사용자 이름에 매핑하는 것도 지원합니다. 이 방법은 하위 호환성을 위해 지원되며, 사용자 이름은 같지만 렐름이 다른 사용자를 구별할 수 없으므로 사용하지 않는 것을 강력히 권장합니다. 이를 활성화하려면 `include_realm`을 0으로 설정하세요. 단순한 단일 렐름 설치에서는 이를 `krb_realm` 매개변수 설정(프린시펄의 렐름이 `krb_realm` 매개변수의 값과 정확히 일치하는지 검사)과 함께 사용하면 여전히 안전합니다. 하지만 `pg_ident.conf`에 명시적인 매핑을 지정하는 것보다 기능이 제한적인 방법입니다.

서버의 keytab 파일 위치는 [krb_server_keyfile](runtime-config-connection.md#GUC-KRB-SERVER-KEYFILE) 구성 매개변수로 지정합니다. 보안상의 이유로 서버가 시스템 keytab 파일을 읽게 하는 대신 PostgreSQL 서버 전용의 별도 keytab을 사용하는 것이 좋습니다. PostgreSQL 서버 계정이 서버 keytab 파일을 읽을 수 있는지(그리고 가능하면 쓸 수는 없고 읽기만 할 수 있는지) 확인하세요. ([18.1절](postgres-user.md)도 참고하세요.)

keytab 파일은 Kerberos 소프트웨어를 사용하여 생성합니다. 자세한 내용은 Kerberos 문서를 참고하세요. 다음 예는 MIT Kerberos의 kadmin 도구를 사용하여 이를 수행하는 방법을 보여 줍니다.

```text
kadmin% addprinc -randkey postgres/server.my.domain.org
kadmin% ktadd -k krb5.keytab postgres/server.my.domain.org
```

GSSAPI 인증 방법에는 다음 인증 옵션이 지원됩니다.

`include_realm`
:   0으로 설정하면 인증된 사용자 프린시펄에서 렐름 이름을 제거한 후 사용자 이름 매핑([20.2절](auth-username-maps.md))에 전달합니다. 이는 권장하지 않으며, `krb_realm`도 함께 사용하지 않으면 다중 렐름 환경에서 안전하지 않으므로 주로 하위 호환성을 위해 제공됩니다. `include_realm`을 기본값(1)으로 두고, `pg_ident.conf`에 프린시펄 이름을 PostgreSQL 사용자 이름으로 변환하는 명시적인 매핑을 제공하는 것이 좋습니다.

`map`
:   클라이언트 프린시펄에서 데이터베이스 사용자 이름으로의 매핑을 허용합니다. 자세한 내용은 [20.2절](auth-username-maps.md)을 참고하세요. `username@EXAMPLE.COM`(또는 덜 흔하게 `username/hostbased@EXAMPLE.COM`) 같은 GSSAPI/Kerberos 프린시펄의 경우 매핑에 사용되는 사용자 이름은 `username@EXAMPLE.COM`(또는 각각 `username/hostbased@EXAMPLE.COM`)입니다. 단, `include_realm`이 0으로 설정되어 있으면 매핑할 때 시스템 사용자 이름으로 보이는 것은 `username`(또는 `username/hostbased`)입니다.

`krb_realm`
:   사용자 프린시펄 이름과 비교할 렐름을 설정합니다. 이 매개변수를 설정하면 그 렐름의 사용자만 받아들입니다. 설정하지 않으면 수행되는 사용자 이름 매핑에 따라 어떤 렐름의 사용자든 연결할 수 있습니다.

`pg_hba.conf` 항목마다 다를 수 있는 이 설정들 외에, 서버 전체에 적용되는 [krb_caseins_users](runtime-config-connection.md#GUC-KRB-CASEINS-USERS) 구성 매개변수가 있습니다. 이를 true로 설정하면 클라이언트 프린시펄을 사용자 맵 항목과 비교할 때 대소문자를 구분하지 않습니다. `krb_realm`이 설정되어 있으면 이것도 대소문자를 구분하지 않고 비교합니다.
