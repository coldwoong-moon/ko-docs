<!-- 원문: https://www.postgresql.org/docs/19/libpq-ldap.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 32.18. 접속 매개변수의 LDAP 조회 {#LIBPQ-LDAP}

libpq가 LDAP 지원(`configure`의 `--with-ldap` 옵션)과 함께 컴파일되었으면, 중앙 서버에서 LDAP를 통해 `host`나 `dbname`과 같은 연결 옵션을 가져올 수 있습니다. 장점은 데이터베이스의 연결 매개변수가 바뀌더라도 모든 클라이언트 머신에서 연결 정보를 업데이트할 필요가 없다는 것입니다.

LDAP 연결 매개변수 조회는 접속 서비스 파일 `pg_service.conf`를 사용합니다([32.17절](libpq-pgservice.md) 참고). `pg_service.conf` 스탠자에서 `ldap://`로 시작하는 줄은 LDAP URL로 인식되고 LDAP 쿼리가 수행됩니다. 결과는 `keyword = value` 쌍의 목록이어야 하며, 이는 연결 옵션을 설정하는 데 사용됩니다. URL은 [RFC 1959](https://datatracker.ietf.org/doc/html/rfc1959)를 준수해야 하며 다음 형태여야 합니다.

```text
ldap://[hostname[:port]]/search_base?attribute?search_scope?filter
```

여기서 `hostname`의 기본값은 `localhost`이고 `port`의 기본값은 389입니다.

`pg_service.conf`의 처리는 LDAP 조회가 성공하면 종료되지만, LDAP 서버에 접속할 수 없으면 계속됩니다. 이는 다른 LDAP 서버를 가리키는 추가 LDAP URL 줄, 전통적인 `keyword = value` 쌍, 기본 연결 옵션으로 대체할 수 있게 하기 위한 것입니다. 이런 경우 오류 메시지를 받고 싶다면 LDAP URL 뒤에 구문이 올바르지 않은 줄을 추가하세요.

다음 LDIF 파일로 만든 예제 LDAP 항목은

```text
version:1
dn:cn=mydatabase,dc=mycompany,dc=com
changetype:add
objectclass:top
objectclass:device
cn:mydatabase
description:host=dbserver.mycompany.com
description:port=5439
description:dbname=mydb
description:user=mydb_user
description:sslmode=require
```

다음 LDAP URL로 쿼리할 수 있습니다.

```text
ldap://ldap.mycompany.com/dc=mycompany,dc=com?description?one?(cn=mydatabase)
```

일반 서비스 파일 항목과 LDAP 조회를 섞어 사용할 수도 있습니다. `pg_service.conf`에 있는 스탠자의 완전한 예제는 다음과 같습니다.

```bash
# only host and port are stored in LDAP, specify dbname and user explicitly
[customerdb]
dbname=customer
user=appuser
ldap://ldap.acme.com/cn=dbserver,cn=hosts?pgconnectinfo?base?(objectclass=*)
```
