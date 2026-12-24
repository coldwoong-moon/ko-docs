<!-- 원문: https://www.postgresql.org/docs/19/view-pg-shadow.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 53.28. `pg_shadow` {#VIEW-PG-SHADOW}

`pg_shadow` 뷰는 하위 호환성을 위해 존재합니다. 이 뷰는 PostgreSQL 버전 8.1 이전에 존재하던 카탈로그를 에뮬레이션합니다. [`pg_authid`](https://www.postgresql.org/docs/19/catalog-pg-authid.html)에서 `rolcanlogin`으로 표시된 모든 역할의 속성을 보여 줍니다.

이 이름은 비밀번호가 들어 있어 일반 사용자가 이 테이블을 읽을 수 없어야 한다는 사실에서 유래합니다. [`pg_user`](view-pg-user.md)는 `pg_shadow`에 대한 공개적으로 읽을 수 있는 뷰로, 비밀번호 필드를 가립니다.

**표 53.28. `pg_shadow` 열**

| 열 타입<br>설명 |
| --- |
| `usename name` ([`pg_authid`](https://www.postgresql.org/docs/19/catalog-pg-authid.html).`rolname` 참조)<br>사용자 이름 |
| `usesysid oid` ([`pg_authid`](https://www.postgresql.org/docs/19/catalog-pg-authid.html).`oid` 참조)<br>이 사용자의 ID입니다 |
| `usecreatedb bool`<br>사용자가 데이터베이스를 생성할 수 있습니다 |
| `usesuper bool`<br>사용자가 슈퍼유저입니다 |
| `userepl bool`<br>사용자가 스트리밍 복제를 시작하고 시스템을 백업 모드로 전환하거나 백업 모드에서 해제할 수 있습니다. |
| `usebypassrls bool`<br>사용자가 모든 행 수준 보안 정책을 우회합니다. 자세한 정보는 [5.10절](ddl-rowsecurity.md)을 참고하세요. |
| `passwd text`<br>암호화된 비밀번호이며, 없으면 null입니다. 암호화된 비밀번호를 저장하는 방법에 관한 자세한 내용은 [`pg_authid`](https://www.postgresql.org/docs/19/catalog-pg-authid.html)를 참고하세요. |
| `valuntil timestamptz`<br>비밀번호 만료 시각입니다(비밀번호 인증에만 사용됨) |
| `useconfig text[]`<br>런타임 구성 변수에 대한 세션 기본값입니다 |
