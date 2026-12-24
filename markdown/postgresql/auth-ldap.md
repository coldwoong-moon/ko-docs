<!-- 원문: https://www.postgresql.org/docs/19/auth-ldap.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 20.10. LDAP 인증 {#AUTH-LDAP}

이 인증 방법은 비밀번호 확인 방법으로 LDAP을 사용한다는 점을 제외하면 `password`와 비슷하게 작동합니다. LDAP은 사용자 이름/비밀번호 쌍을 검증하는 데만 사용됩니다. 따라서 LDAP을 인증에 사용하려면 사용자가 이미 데이터베이스에 존재해야 합니다.

LDAP 인증은 두 가지 모드로 작동할 수 있습니다. 단순 바인드 모드라고 부를 첫 번째 모드에서 서버는 `prefix username suffix`로 구성한 고유 이름에 바인드합니다. 일반적으로 `prefix` 매개변수는 `cn=`을 지정하거나, Active Directory 환경에서는 `DOMAIN\`을 지정하는 데 사용합니다. `suffix`는 Active Directory가 아닌 환경에서 DN의 나머지 부분을 지정하는 데 사용합니다.

검색+바인드 모드라고 부를 두 번째 모드에서 서버는 먼저 `ldapbinddn`과 `ldapbindpasswd`로 지정한 고정된 사용자 이름과 비밀번호로 LDAP 디렉터리에 바인드하고, 데이터베이스에 로그인하려는 사용자를 검색합니다. 사용자와 비밀번호가 구성되어 있지 않으면 디렉터리에 익명 바인드를 시도합니다. 검색은 `ldapbasedn`의 하위 트리에서 수행하며, `ldapsearchattribute`에 지정한 속성과 정확히 일치하는 것을 찾으려고 합니다. 이 검색에서 사용자를 찾으면, 서버는 클라이언트가 지정한 비밀번호를 사용하여 이 사용자로 디렉터리에 다시 바인드하여 로그인이 올바른지 확인합니다. 이 모드는 Apache `mod_authnz_ldap`과 `pam_ldap` 같은 다른 소프트웨어의 LDAP 인증 방식이 사용하는 것과 같습니다. 이 방법을 사용하면 디렉터리에서 사용자 객체를 두는 위치가 훨씬 유연해지지만, LDAP 서버에 두 번의 추가 요청을 하게 됩니다.

다음 구성 옵션은 두 모드 모두에서 사용됩니다.

`ldapserver`
:   연결할 LDAP 서버의 이름 또는 IP 주소입니다. 공백으로 구분하여 여러 서버를 지정할 수 있습니다.

`ldapport`
:   연결할 LDAP 서버의 포트 번호입니다. 포트를 지정하지 않으면 LDAP 라이브러리의 기본 포트 설정을 사용합니다.

`ldapscheme`
:   LDAPS를 사용하려면 `ldaps`로 설정합니다. 이는 일부 LDAP 서버 구현이 지원하는, SSL을 통해 LDAP을 사용하는 비표준 방법입니다. 대안으로 `ldaptls` 옵션도 참고하세요.

`ldaptls`
:   PostgreSQL과 LDAP 서버 사이의 연결에 TLS 암호화를 사용하려면 1로 설정합니다. [RFC 4513](https://datatracker.ietf.org/doc/html/rfc4513)에 따른 `StartTLS` 작업을 사용합니다. 대안으로 `ldapscheme` 옵션도 참고하세요.

`ldapscheme`이나 `ldaptls`를 사용하면 PostgreSQL 서버와 LDAP 서버 사이의 트래픽만 암호화된다는 점에 유의하세요. PostgreSQL 서버와 PostgreSQL 클라이언트 사이의 연결은 그곳에서도 SSL을 사용하지 않는 한 여전히 암호화되지 않습니다.

다음 옵션은 단순 바인드 모드에서만 사용됩니다.

`ldapprefix`
:   단순 바인드 인증을 할 때, 바인드할 DN을 구성하면서 사용자 이름 앞에 붙일 문자열입니다.

`ldapsuffix`
:   단순 바인드 인증을 할 때, 바인드할 DN을 구성하면서 사용자 이름 뒤에 붙일 문자열입니다.

다음 옵션은 검색+바인드 모드에서만 사용됩니다.

`ldapbasedn`
:   검색+바인드 인증을 할 때 사용자 검색을 시작할 루트 DN입니다.

`ldapbinddn`
:   검색+바인드 인증을 할 때 검색을 수행하기 위해 디렉터리에 바인드할 사용자의 DN입니다.

`ldapbindpasswd`
:   검색+바인드 인증을 할 때 검색을 수행하기 위해 디렉터리에 바인드할 사용자의 비밀번호입니다.

`ldapsearchattribute`
:   검색+바인드 인증을 할 때 검색에서 사용자 이름과 비교할 속성입니다. 속성을 지정하지 않으면 `uid` 속성을 사용합니다.

`ldapsearchfilter`
:   검색+바인드 인증을 할 때 사용할 검색 필터입니다. `$username`이 나타나는 곳은 사용자 이름으로 바뀝니다. 이렇게 하면 `ldapsearchattribute`보다 유연한 검색 필터를 사용할 수 있습니다.

다음 옵션은 위의 LDAP 옵션 중 일부를 더 간결하고 표준적인 형태로 쓰는 대체 방법으로 사용할 수 있습니다.

`ldapurl`
:   [RFC 4516](https://datatracker.ietf.org/doc/html/rfc4516) LDAP URL입니다. 형식은 다음과 같습니다.

    ```text
    ldap[s]://host[:port]/basedn[?[attribute][?[scope][?[filter]]]]
    ```

    `scope`는 `base`, `one`, `sub` 중 하나여야 하며, 일반적으로 마지막 것을 사용합니다. (기본값은 `base`이며, 이 용도에서는 보통 유용하지 않습니다.) `attribute`는 단일 속성을 지정할 수 있으며, 그 경우 `ldapsearchattribute`의 값으로 사용됩니다. `attribute`가 비어 있으면 `filter`를 `ldapsearchfilter`의 값으로 사용할 수 있습니다.

    URL 스킴 `ldaps`는 SSL을 통해 LDAP 연결을 맺는 LDAPS 방법을 선택하며, `ldapscheme=ldaps`를 사용하는 것과 같습니다. `StartTLS` 작업을 사용하여 암호화된 LDAP 연결을 사용하려면, 일반 URL 스킴 `ldap`을 사용하고 `ldapurl`에 더해 `ldaptls` 옵션을 지정하세요.

    익명이 아닌 바인드의 경우 `ldapbinddn`과 `ldapbindpasswd`를 별도의 옵션으로 지정해야 합니다.

    LDAP URL은 현재 OpenLDAP에서만 지원되며 Windows에서는 지원되지 않습니다.

단순 바인드의 구성 옵션과 검색+바인드의 옵션을 섞으면 오류입니다. 단순 바인드 모드에서 `ldapurl`을 사용하려면 URL에 `basedn`이나 쿼리 요소가 없어야 합니다.

검색+바인드 모드를 사용할 때는 `ldapsearchattribute`로 지정한 단일 속성을 사용하거나 `ldapsearchfilter`로 지정한 사용자 정의 검색 필터를 사용하여 검색할 수 있습니다. `ldapsearchattribute=foo`를 지정하는 것은 `ldapsearchfilter="(foo=$username)"`을 지정하는 것과 같습니다. 어느 옵션도 지정하지 않으면 기본값은 `ldapsearchattribute=uid`입니다.

PostgreSQL이 LDAP 클라이언트 라이브러리로 OpenLDAP을 사용하여 컴파일되었다면 `ldapserver` 설정을 생략할 수 있습니다. 이 경우 [RFC 2782](https://datatracker.ietf.org/doc/html/rfc2782) DNS SRV 레코드를 통해 호스트 이름과 포트의 목록을 조회합니다. 이름 `_ldap._tcp.DOMAIN`을 조회하며, `DOMAIN`은 `ldapbasedn`에서 추출합니다.

다음은 단순 바인드 LDAP 구성의 예입니다.

```text
host ... ldap ldapserver=ldap.example.net ldapprefix="cn=" ldapsuffix=", dc=example, dc=net"
```

데이터베이스 사용자 `someuser`로 데이터베이스 서버에 연결하도록 요청하면, PostgreSQL은 DN `cn=someuser, dc=example, dc=net`과 클라이언트가 제공한 비밀번호를 사용하여 LDAP 서버에 바인드하려고 시도합니다. 그 연결이 성공하면 데이터베이스 접근이 허용됩니다.

다음은 LDAPS 스킴과 사용자 정의 포트 번호를 사용하는 다른 단순 바인드 구성을 URL로 쓴 것입니다.

```text
host ... ldap ldapurl="ldaps://ldap.example.net:49151" ldapprefix="cn=" ldapsuffix=", dc=example, dc=net"
```

이는 `ldapserver`, `ldapscheme`, `ldapport`를 따로 지정하는 것보다 약간 더 간결합니다.

다음은 검색+바인드 구성의 예입니다.

```text
host ... ldap ldapserver=ldap.example.net ldapbasedn="dc=example, dc=net" ldapsearchattribute=uid
```

데이터베이스 사용자 `someuser`로 데이터베이스 서버에 연결하도록 요청하면, PostgreSQL은 (`ldapbinddn`이 지정되지 않았으므로) LDAP 서버에 익명으로 바인드하려고 시도하고, 지정한 기본 DN 아래에서 `(uid=someuser)`를 검색합니다. 항목을 찾으면 찾은 정보와 클라이언트가 제공한 비밀번호를 사용하여 바인드를 시도합니다. 그 두 번째 바인드가 성공하면 데이터베이스 접근이 허용됩니다.

다음은 같은 검색+바인드 구성을 URL로 쓴 것입니다.

```text
host ... ldap ldapurl="ldap://ldap.example.net/dc=example,dc=net?uid?sub"
```

LDAP에 대한 인증을 지원하는 다른 일부 소프트웨어도 같은 URL 형식을 사용하므로, 구성을 공유하기가 더 쉽습니다.

다음은 `ldapsearchattribute` 대신 `ldapsearchfilter`를 사용하여 사용자 ID나 이메일 주소로 인증할 수 있게 하는 검색+바인드 구성의 예입니다.

```text
host ... ldap ldapserver=ldap.example.net ldapbasedn="dc=example, dc=net" ldapsearchfilter="(|(uid=$username)(mail=$username))"
```

다음은 DNS SRV 검색을 사용하여 도메인 이름 `example.net`의 LDAP 서비스에 대한 호스트 이름과 포트를 찾는 검색+바인드 구성의 예입니다.

```text
host ... ldap ldapbasedn="dc=example,dc=net"
```

!!! tip "Tip"

    LDAP은 DN의 여러 부분을 구분하는 데 쉼표와 공백을 자주 사용하므로, 예에서 보인 것처럼 LDAP 옵션을 구성할 때 큰따옴표로 감싼 매개변수 값을 사용해야 하는 경우가 많습니다.
