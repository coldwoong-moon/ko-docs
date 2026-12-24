<!-- 원문: https://www.postgresql.org/docs/19/view-pg-user.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 53.37. `pg_user` {#VIEW-PG-USER}

`pg_user` 뷰는 데이터베이스 사용자에 관한 정보에 접근할 수 있게 해 줍니다. 이는 비밀번호 필드를 가린, [`pg_shadow`](https://www.postgresql.org/docs/19/view-pg-shadow.html)의 공개적으로 읽을 수 있는 뷰일 뿐입니다.

**표 53.37. `pg_user` 열**

| 열 타입<br>설명 |
| --- |
| `usename name`<br>사용자 이름 |
| `usesysid oid`<br>이 사용자의 ID입니다 |
| `usecreatedb bool`<br>사용자가 데이터베이스를 생성할 수 있습니다 |
| `usesuper bool`<br>사용자가 슈퍼유저입니다 |
| `userepl bool`<br>사용자가 스트리밍 복제를 시작하고 시스템을 백업 모드로 전환하거나 백업 모드에서 해제할 수 있습니다. |
| `usebypassrls bool`<br>사용자가 모든 행 수준 보안 정책을 우회합니다. 자세한 정보는 [5.10절](ddl-rowsecurity.md)을 참고하세요. |
| `passwd text`<br>비밀번호가 아닙니다(항상 `********`로 읽힘) |
| `valuntil timestamptz`<br>비밀번호 만료 시각입니다(비밀번호 인증에만 사용됨) |
| `useconfig text[]`<br>런타임 구성 변수에 대한 세션 기본값입니다 |
