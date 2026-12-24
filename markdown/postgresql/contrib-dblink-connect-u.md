<!-- 원문: https://www.postgresql.org/docs/19/contrib-dblink-connect-u.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# dblink_connect_u {#CONTRIB-DBLINK-CONNECT-U}

dblink_connect_u: 원격 데이터베이스에 대한 지속 연결을 안전하지 않은 방식으로 엽니다

## 개요

```text
dblink_connect_u(text connstr) returns text
dblink_connect_u(text connname, text connstr) returns text
```

## 설명

`dblink_connect_u()`는 슈퍼유저가 아닌 사용자도 어떤 인증 방법으로든 연결할 수 있게 한다는 점을 제외하면 `dblink_connect()`와 동일합니다.

원격 서버가 비밀번호를 사용하지 않는 인증 방법을 선택하면, 세션이 로컬 PostgreSQL 서버를 실행하는 사용자에게서 시작된 것처럼 보이므로 사칭과 그에 따른 권한 상승이 일어날 수 있습니다. 또한 원격 서버가 비밀번호를 요구하더라도, 서버의 사용자에게 속한 `~/.pgpass` 파일과 같은 서버 환경에서 비밀번호가 제공될 수 있습니다. 이는 사칭의 위험뿐만 아니라 신뢰할 수 없는 원격 서버에 비밀번호를 노출할 가능성도 만듭니다. 따라서 `dblink_connect_u()`는 처음에 `PUBLIC`에서 모든 권한이 취소된 상태로 설치되므로 슈퍼유저를 제외하고는 호출할 수 없습니다. 상황에 따라서는 신뢰할 만하다고 여겨지는 특정 사용자에게 `dblink_connect_u()`에 대한 `EXECUTE` 권한을 부여하는 것이 적절할 수 있지만, 신중하게 해야 합니다. 또한 서버의 사용자에게 속한 `~/.pgpass` 파일에는 와일드카드 호스트 이름을 지정하는 레코드를 *넣지 않을* 것을 권장합니다.

자세한 내용은 `dblink_connect()`를 참고하세요.
