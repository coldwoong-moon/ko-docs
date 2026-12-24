<!-- 원문: https://www.postgresql.org/docs/19/reference-client.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# II. PostgreSQL 클라이언트 애플리케이션 {#REFERENCE-CLIENT}

이 부에는 PostgreSQL 클라이언트 애플리케이션과 유틸리티에 관한 참고 정보가 들어 있습니다. 이 명령들이 모두 일반적으로 쓸모 있는 것은 아니며, 일부는 특별한 권한이 필요할 수 있습니다. 이 애플리케이션들의 공통된 특징은 데이터베이스 서버가 어디에 있는지와 관계없이 어떤 호스트에서든 실행할 수 있다는 것입니다.

명령줄에 지정하면 사용자 이름과 데이터베이스 이름의 대소문자가 보존됩니다. 공백이나 특수 문자가 있으면 따옴표로 묶어야 할 수 있습니다. 테이블 이름과 다른 식별자는 문서화된 경우를 제외하고 대소문자가 보존되지 않으며, 따옴표로 묶어야 할 수 있습니다.

**목차**

-   [clusterdb](app-clusterdb.md): PostgreSQL 데이터베이스를 클러스터링합니다
-   [createdb](app-createdb.md): 새 PostgreSQL 데이터베이스를 만듭니다
-   [createuser](app-createuser.md): 새 PostgreSQL 사용자 계정을 정의합니다
-   [dropdb](app-dropdb.md): PostgreSQL 데이터베이스를 제거합니다
-   [dropuser](app-dropuser.md): PostgreSQL 사용자 계정을 제거합니다
-   [ecpg](app-ecpg.md): 임베디드 SQL C 전처리기
-   [pg_amcheck](app-pgamcheck.md): 하나 이상의 PostgreSQL 데이터베이스에서 손상을 검사합니다
-   [pg_basebackup](app-pgbasebackup.md): PostgreSQL 클러스터의 베이스 백업을 만듭니다
-   [pgbench](pgbench.md): PostgreSQL에서 벤치마크 테스트를 실행합니다
-   [pg_combinebackup](app-pgcombinebackup.md): 증분 백업과 그것이 의존하는 백업에서 전체 백업을 재구성합니다
-   [pg_config](app-pgconfig.md): 설치된 PostgreSQL 버전에 관한 정보를 가져옵니다
-   [pg_dump](app-pgdump.md): PostgreSQL 데이터베이스를 SQL 스크립트나 다른 형식으로 내보냅니다
-   [pg_dumpall](app-pg-dumpall.md): PostgreSQL 데이터베이스 클러스터를 스크립트 파일로 추출합니다
-   [pg_isready](app-pg-isready.md): PostgreSQL 서버의 연결 상태를 확인합니다
-   [pg_receivewal](app-pgreceivewal.md): PostgreSQL 서버에서 미리 쓰기 로그를 스트리밍합니다
-   [pg_recvlogical](app-pgrecvlogical.md): PostgreSQL 논리적 디코딩 스트림을 제어합니다
-   [pg_restore](app-pgrestore.md): pg_dump로 만든 아카이브 파일에서 PostgreSQL 데이터베이스를 복원합니다
-   [pg_verifybackup](app-pgverifybackup.md): PostgreSQL 클러스터의 베이스 백업의 무결성을 검증합니다
-   [psql](app-psql.md): PostgreSQL 대화형 터미널
-   [reindexdb](app-reindexdb.md): PostgreSQL 데이터베이스를 재인덱싱합니다
-   [vacuumdb](app-vacuumdb.md): PostgreSQL 데이터베이스의 가비지를 수집하고 분석합니다
