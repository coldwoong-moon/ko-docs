<!-- 원문: https://www.postgresql.org/docs/19/reference-server.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# III. PostgreSQL 서버 애플리케이션 {#REFERENCE-SERVER}

이 부에는 PostgreSQL 서버 애플리케이션과 지원 유틸리티에 관한 참고 정보가 들어 있습니다. 이 명령들은 데이터베이스 서버가 있는 호스트에서만 유용하게 실행할 수 있습니다. 다른 유틸리티 프로그램은 [PostgreSQL 클라이언트 애플리케이션](reference-client.md)에 나와 있습니다.

**목차**

-   [initdb](app-initdb.md): 새 PostgreSQL 데이터베이스 클러스터를 만듭니다
-   [pg_archivecleanup](pgarchivecleanup.md): PostgreSQL WAL 아카이브 파일을 정리합니다
-   [pg_checksums](app-pgchecksums.md): PostgreSQL 데이터베이스 클러스터에서 데이터 체크섬을 활성화, 비활성화, 검사합니다
-   [pg_controldata](app-pgcontroldata.md): PostgreSQL 데이터베이스 클러스터의 제어 정보를 표시합니다
-   [pg_createsubscriber](app-pgcreatesubscriber.md): 물리적 복제본을 새 논리적 복제본으로 변환합니다
-   [pg_ctl](app-pg-ctl.md): PostgreSQL 서버를 초기화, 시작, 중지, 제어합니다
-   [pg_resetwal](app-pgresetwal.md): PostgreSQL 데이터베이스 클러스터의 미리 쓰기 로그와 기타 제어 정보를 재설정합니다
-   [pg_rewind](app-pgrewind.md): PostgreSQL 데이터 디렉터리를 그 디렉터리에서 갈라져 나온 다른 데이터 디렉터리와 동기화합니다
-   [pg_test_fsync](pgtestfsync.md): PostgreSQL에 가장 빠른 `wal_sync_method`를 결정합니다
-   [pg_test_timing](pgtesttiming.md): 시간 측정 오버헤드를 측정합니다
-   [pg_upgrade](pgupgrade.md): PostgreSQL 서버 인스턴스를 업그레이드합니다
-   [pg_waldump](pgwaldump.md): PostgreSQL 데이터베이스 클러스터의 미리 쓰기 로그를 사람이 읽을 수 있는 형태로 표시합니다
-   [pg_walsummary](app-pgwalsummary.md): WAL 요약 파일의 내용을 출력합니다
-   [postgres](app-postgres.md): PostgreSQL 데이터베이스 서버
