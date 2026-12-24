<!-- 원문: https://www.postgresql.org/docs/19/sslinfo.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.44. sslinfo: 클라이언트 SSL 정보 얻기 {#SSLINFO}

`sslinfo` 모듈은 현재 클라이언트가 PostgreSQL에 연결할 때 제공한 SSL 인증서에 관한 정보를 제공합니다. 현재 연결이 SSL을 사용하지 않으면 이 모듈은 쓸모가 없습니다(대부분의 함수가 NULL을 반환합니다).

이 모듈을 통해 사용할 수 있는 정보 가운데 일부는 내장 시스템 뷰 [`pg_stat_ssl`](monitoring-stats.md#MONITORING-PG-STAT-SSL-VIEW)을 사용하여 얻을 수도 있습니다.

설치가 `--with-ssl=openssl`로 구성되지 않았으면 이 확장은 전혀 빌드되지 않습니다.

## F.44.1. 제공되는 함수 {#SSLINFO-FUNCTIONS}

`ssl_is_used() returns boolean`
:   서버에 대한 현재 연결이 SSL을 사용하면 true를, 그렇지 않으면 false를 반환합니다.

`ssl_version() returns text`
:   SSL 연결에 사용된 프로토콜의 이름을 반환합니다(예: TLSv1.0, TLSv1.1, TLSv1.2, TLSv1.3).

`ssl_cipher() returns text`
:   SSL 연결에 사용된 암호의 이름을 반환합니다(예: DHE-RSA-AES256-SHA).

`ssl_client_cert_present() returns boolean`
:   현재 클라이언트가 유효한 SSL 클라이언트 인증서를 서버에 제시했으면 true를, 그렇지 않으면 false를 반환합니다. (서버는 클라이언트 인증서를 요구하도록 구성되어 있을 수도 있고 그렇지 않을 수도 있습니다.)

`ssl_client_serial() returns numeric`
:   현재 클라이언트 인증서의 일련번호를 반환합니다. 인증서 일련번호와 인증서 발급자의 조합은 인증서를 고유하게 식별하는 것이 보장됩니다(하지만 그 소유자를 식별하는 것은 아닙니다. 소유자는 정기적으로 키를 변경하고 발급자에게서 새 인증서를 받아야 합니다).

    따라서 자체 CA를 운영하고 서버가 이 CA의 인증서만 받아들이도록 허용한다면, 일련번호가 사용자를 식별하는 (그다지 기억하기 쉽지는 않지만) 가장 신뢰할 수 있는 수단입니다.

`ssl_client_dn() returns text`
:   문자 데이터를 현재 데이터베이스 인코딩으로 변환하여 현재 클라이언트 인증서의 전체 주체(subject)를 반환합니다. 인증서 이름에 ASCII가 아닌 문자를 사용하면, 데이터베이스도 이 문자들을 표현할 수 있다고 가정합니다. 데이터베이스가 SQL_ASCII 인코딩을 사용하면 이름에 있는 ASCII가 아닌 문자는 UTF-8 시퀀스로 표현됩니다.

    결과는 `/CN=Somebody /C=Some country/O=Some organization`과 같습니다.

`ssl_issuer_dn() returns text`
:   문자 데이터를 현재 데이터베이스 인코딩으로 변환하여 현재 클라이언트 인증서의 전체 발급자 이름을 반환합니다. 인코딩 변환은 `ssl_client_dn`과 똑같이 처리됩니다.

    이 함수의 반환값과 인증서 일련번호의 조합은 인증서를 고유하게 식별합니다.

    이 함수는 서버의 인증 기관 파일에 신뢰할 수 있는 CA 인증서가 둘 이상 있거나, 이 CA가 중간 인증 기관 인증서를 발급한 경우에만 정말로 유용합니다.

`ssl_client_dn_field(fieldname text) returns text`
:   이 함수는 인증서 주체에서 지정한 필드의 값을 반환하며, 필드가 없으면 NULL을 반환합니다. 필드 이름은 OpenSSL 객체 데이터베이스를 사용하여 ASN1 객체 식별자로 변환되는 문자열 상수입니다. 다음 값을 사용할 수 있습니다.

    ```text
    commonName (alias CN)
    surname (alias SN)
    name
    givenName (alias GN)
    countryName (alias C)
    localityName (alias L)
    stateOrProvinceName (alias ST)
    organizationName (alias O)
    organizationalUnitName (alias OU)
    title
    description
    initials
    postalCode
    streetAddress
    generationQualifier
    description
    dnQualifier
    x500UniqueIdentifier
    pseudonym
    role
    emailAddress
    ```

    `commonName`을 제외한 이 모든 필드는 선택 사항입니다. 이 가운데 어떤 것이 포함되고 어떤 것이 포함되지 않는지는 전적으로 CA의 정책에 달려 있습니다. 하지만 이 필드들의 의미는 X.500 및 X.509 표준에 의해 엄격하게 정의되므로 임의의 의미를 부여할 수는 없습니다.

`ssl_issuer_field(fieldname text) returns text`
:   `ssl_client_dn_field`와 같지만, 인증서 주체가 아니라 인증서 발급자에 대한 것입니다.

`ssl_extension_info() returns setof record`
:   클라이언트 인증서의 확장에 관한 정보, 즉 확장 이름, 확장 값, 그리고 중요한(critical) 확장인지 여부를 제공합니다.

## F.44.2. 저자 {#SSLINFO-AUTHOR}

Victor Wagner [vitus@cryptocom.ru](mailto:vitus@cryptocom.ru), Cryptocom LTD

Dmitry Voronin [carriingfate92@yandex.ru](mailto:carriingfate92@yandex.ru)

Cryptocom OpenSSL 개발 그룹의 이메일: [openssl@cryptocom.ru](mailto:openssl@cryptocom.ru)
