<!-- 원문: https://www.postgresql.org/docs/19/client-authentication-problems.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 20.15. 인증 문제 {#CLIENT-AUTHENTICATION-PROBLEMS}

인증 실패와 관련 문제는 일반적으로 다음과 같은 오류 메시지로 나타납니다.

```text
FATAL:  no pg_hba.conf entry for host "123.123.123.123", user "andym", database "testdb"
```

이는 서버에 접속하는 데는 성공했지만 서버가 통신을 원하지 않을 때 나올 가능성이 가장 큰 메시지입니다. 메시지에서 알 수 있듯이, 서버는 `pg_hba.conf` 구성 파일에서 일치하는 항목을 찾지 못해 연결 요청을 거부했습니다.

```text
FATAL:  password authentication failed for user "andym"
```

이런 메시지는 서버에 접속했고 서버도 통신할 의향이 있지만, `pg_hba.conf` 파일에 지정된 인가 방법을 통과해야 한다는 것을 나타냅니다. 제공하는 비밀번호를 확인하거나, 메시지에 Kerberos나 ident 인증 타입이 언급되어 있으면 해당 소프트웨어를 확인하세요.

```text
FATAL:  user "andym" does not exist
```

지정한 데이터베이스 사용자 이름을 찾지 못했습니다.

```text
FATAL:  database "testdb" does not exist
```

연결하려는 데이터베이스가 존재하지 않습니다. 데이터베이스 이름을 지정하지 않으면 기본적으로 데이터베이스 사용자 이름이 사용된다는 점에 유의하세요.

!!! tip "Tip"

    서버 로그에는 클라이언트에 보고되는 것보다 인증 실패에 대한 더 많은 정보가 있을 수 있습니다. 실패 원인을 잘 모르겠다면 서버 로그를 확인하세요.
