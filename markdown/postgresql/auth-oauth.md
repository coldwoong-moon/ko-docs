<!-- 원문: https://www.postgresql.org/docs/19/auth-oauth.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 20.14. OAuth 인가/인증 {#AUTH-OAUTH}

OAuth 2.0은 [RFC 6749](https://datatracker.ietf.org/doc/html/rfc6749)에 정의된 업계 표준 프레임워크로, 서드파티 애플리케이션이 보호된 리소스에 대한 제한된 접근 권한을 얻을 수 있게 합니다. OAuth 클라이언트 지원은 PostgreSQL을 빌드할 때 활성화해야 합니다. 자세한 내용은 [17장](installation.md)을 참고하세요.

이 문서에서는 OAuth 생태계를 논의할 때 다음 용어를 사용합니다.

리소스 소유자(또는 최종 사용자)
:   보호된 리소스를 소유하고 그에 대한 접근을 허용할 수 있는 사용자 또는 시스템입니다. 이 문서에서는 리소스 소유자가 사람일 때 *최종 사용자*라는 용어도 사용합니다. psql로 OAuth를 사용하여 데이터베이스에 연결할 때는 사용자 본인이 리소스 소유자/최종 사용자입니다.

클라이언트
:   액세스 토큰을 사용하여 보호된 리소스에 접근하는 시스템입니다. psql처럼 libpq를 사용하는 애플리케이션이 PostgreSQL 클러스터에 연결할 때 OAuth 클라이언트가 됩니다.

리소스 서버
:   클라이언트가 접근하는 보호된 리소스를 호스팅하는 시스템입니다. 연결 대상인 PostgreSQL 클러스터가 리소스 서버입니다.

공급자
:   특정 애플리케이션을 위한 OAuth 인가 서버와 클라이언트를 개발하거나 관리하는 조직, 제품 공급업체 또는 다른 주체입니다. 일반적으로 공급자마다 OAuth 시스템의 구현 세부 사항을 다르게 선택하므로, 한 공급자의 클라이언트가 다른 공급자의 서버에 접근할 수 있다고 일반적으로 보장되지 않습니다.

    "공급자"라는 용어의 이런 사용은 표준이 아니지만 일상적으로 널리 쓰이는 것으로 보입니다. (OpenID의 비슷한 용어인 "ID 공급자(Identity Provider)"와 혼동해서는 안 됩니다. PostgreSQL의 OAuth 구현은 OpenID Connect/OIDC와 상호 운용되고 호환되도록 만들어졌지만, 그 자체가 OIDC 클라이언트는 아니며 OIDC를 사용하도록 요구하지도 않습니다.)

인가 서버
:   인증된 리소스 소유자가 승인한 후 클라이언트의 요청을 받고 클라이언트에 액세스 토큰을 발급하는 시스템입니다. PostgreSQL은 인가 서버를 제공하지 않으며, 이는 OAuth 공급자의 책임입니다.

발급자<a id="AUTH-OAUTH-ISSUER"></a>
:   인가 서버의 식별자로, `https://` URL로 표시되며 OAuth 클라이언트와 애플리케이션에 신뢰할 수 있는 "네임스페이스"를 제공합니다. 발급자 식별자를 사용하면 서로 신뢰하지 않는 주체들이 별도의 발급자를 유지하는 한, 하나의 인가 서버가 그 주체들의 클라이언트와 통신할 수 있습니다.

!!! note "Note"

    소규모 배포에서는 "공급자", "인가 서버", "발급자" 사이에 의미 있는 구별이 없을 수 있습니다. 하지만 더 복잡한 구성에서는 일대다(또는 다대다) 관계가 있을 수 있습니다. 공급자는 여러 발급자 식별자를 별개의 테넌트에 빌려주고, 지원하는 기능 집합이 서로 다를 수 있는 여러 인가 서버를 제공하여 테넌트의 클라이언트와 상호 작용하게 할 수 있습니다.

PostgreSQL은 [RFC 6750](https://datatracker.ietf.org/doc/html/rfc6750)에 정의된 베어러 토큰을 지원합니다. 이는 OAuth 2.0과 함께 사용하는 액세스 토큰의 한 타입으로, 토큰이 불투명한 문자열입니다. 액세스 토큰의 형식은 구현에 따라 다르며 각 인가 서버가 선택합니다. 베어러 토큰은 평문으로 전송되므로 네트워크 스니핑에 취약합니다. 이런 이유로 OAuth는 SSL 연결에서만 사용해야 합니다.

OAuth에는 다음 구성 옵션이 지원됩니다.

`issuer`
:   인가 서버의 검색 문서에 정의된 정확한 [발급자 식별자](#AUTH-OAUTH-ISSUER)이거나, 그 검색 문서를 직접 가리키는 well-known URI인 HTTPS URL입니다. 이 매개변수는 필수입니다.

    OAuth 클라이언트가 서버에 연결하면 발급자 식별자를 사용하여 검색 문서의 URL을 구성합니다. 기본적으로 이 URL은 OpenID Connect Discovery의 규칙을 사용합니다. 즉 발급자 식별자 끝에 경로 `/.well-known/openid-configuration`을 덧붙입니다. 또는 `issuer`에 `/.well-known/` 경로 세그먼트가 포함되어 있으면 그 URL을 그대로 클라이언트에 제공합니다.

    !!! warning "Warning"

        libpq의 OAuth 클라이언트는 서버의 발급자 설정이 검색 문서에 제공된 발급자 식별자와 정확히 일치하도록 요구하며, 이는 다시 클라이언트의 [oauth_issuer](https://www.postgresql.org/docs/19/libpq-connect.html#LIBPQ-CONNECT-OAUTH-ISSUER) 설정과 일치해야 합니다. 대소문자나 형식의 차이는 허용되지 않습니다.

`scope`
:   서버가 클라이언트를 인가하고 사용자를 인증하는 데 필요한 OAuth 스코프를 공백으로 구분한 목록입니다. 적절한 값은 인가 서버와 사용하는 OAuth 검증 모듈에 따라 결정됩니다(검증기에 대한 자세한 내용은 [50장](https://www.postgresql.org/docs/19/oauth-validators.html)을 참고하세요). 이 매개변수는 필수입니다.

`validator`
:   베어러 토큰을 검증하는 데 사용할 라이브러리입니다. 지정하는 경우 이름은 [oauth_validator_libraries](runtime-config-connection.md#GUC-OAUTH-VALIDATOR-LIBRARIES)에 나열된 라이브러리 중 하나와 정확히 일치해야 합니다. 이 매개변수는 `oauth_validator_libraries`에 라이브러리가 둘 이상 있지 않으면 선택 사항이며, 둘 이상 있으면 필수입니다.

`validator.option`<a id="AUTH-OAUTH-VALIDATOR-OPTION"></a>
:   검증기 모듈은 `oauth` HBA 항목에 대한 추가 구성 옵션을 [정의](https://www.postgresql.org/docs/19/oauth-validator-hba.html)할 수 있습니다. 이 검증기별 옵션은 `validator.*` "네임스페이스"를 통해 접근할 수 있습니다. 예를 들어 모듈은 `validator.foo`와 `validator.bar` 옵션을 등록하고 이들이 인증에 미치는 효과를 정의할 수 있습니다.

    각 `option`의 이름, 구문, 동작은 PostgreSQL이 결정하지 않습니다. 사용 중인 검증기 모듈의 문서를 참고하세요.

    !!! warning "Warning"

        현재 구현의 한계는 인식되지 않는 `option` 이름을 연결할 때까지 찾아내지 못한다는 것입니다. `pg_ctl reload`는 성공하지만 일치하는 연결은 실패합니다.

        ```text
        LOG:  connection received: host=[local]
        WARNING:  unrecognized authentication option name: "validator.bad"
        DETAIL:  The installed validator module ("my_validator") did not define an option named "bad".
        HINT:  All OAuth connections matching this line will fail. Correct the option and reload the server configuration.
        CONTEXT:  line 2 of configuration file "data/pg_hba.conf"
        ```

        운영 시스템에서 검증기별 HBA 옵션을 변경할 때는 주의하세요.

`map`
:   OAuth ID 공급자와 데이터베이스 사용자 이름 사이의 매핑을 허용합니다. 자세한 내용은 [20.2절](auth-username-maps.md)을 참고하세요. 맵을 지정하지 않으면 (OAuth 검증기가 결정한) 토큰과 연결된 사용자 이름이 요청한 역할 이름과 정확히 일치해야 합니다. 이 매개변수는 선택 사항입니다.

`delegate_ident_mapping`<a id="AUTH-OAUTH-DELEGATE-IDENT-MAPPING"></a>
:   일반적인 용도로 만들어지지 않은 고급 옵션입니다.

    `1`로 설정하면 `pg_ident.conf`를 사용한 표준 사용자 매핑을 건너뛰고, OAuth 검증기가 최종 사용자의 신원을 데이터베이스 역할에 매핑하는 모든 책임을 집니다. 검증기가 토큰을 인가하면 서버는 사용자가 요청한 역할로 연결하도록 허용된다고 신뢰하며, 사용자의 인증 상태와 관계없이 연결을 계속 진행할 수 있습니다.

    이 매개변수는 `map`과 함께 사용할 수 없습니다.

    !!! warning "Warning"

        `delegate_ident_mapping`은 인증 시스템 설계에 추가적인 유연성을 제공하지만, OAuth 검증기를 신중하게 구현해야 합니다. 검증기는 모든 검증기에 요구되는 [표준 검사](https://www.postgresql.org/docs/19/oauth-validators.html) 외에, 제공된 토큰이 충분한 최종 사용자 권한을 지니고 있는지 판단해야 합니다. 주의해서 사용하세요.
