<!-- 원문: https://www.postgresql.org/docs/19/app-pgresetxlog.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# O.4. `pg_resetxlog`의 이름이 `pg_resetwal`로 변경됨 {#APP-PGRESETXLOG}

PostgreSQL 9.6 이하에서는 미리 쓰기 로그(WAL) 파일을 재설정하는 `pg_resetxlog`라는 명령을 제공했습니다. 이 명령은 `pg_resetwal`로 이름이 바뀌었습니다. `pg_resetwal`의 문서는 [pg_resetwal](app-pgresetwal.md)을 참고하고, 이 변경에 대한 자세한 내용은 [PostgreSQL 10 릴리스 노트](release-prior.md)를 참고하세요.
