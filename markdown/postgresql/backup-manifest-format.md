<!-- 원문: https://www.postgresql.org/docs/19/backup-manifest-format.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 70장. 백업 매니페스트 형식 {#BACKUP-MANIFEST-FORMAT}

[pg_basebackup](app-pgbasebackup.md)이 생성하는 백업 매니페스트는 주로 [pg_verifybackup](app-pgverifybackup.md)를 사용하여 백업을 검증할 수 있도록 하기 위한 것입니다. 그러나 다른 도구가 백업 매니페스트 파일을 읽고 그 안에 담긴 정보를 자체 목적으로 사용할 수도 있습니다. 이를 위해 이 장에서는 백업 매니페스트 파일의 형식을 설명합니다.

백업 매니페스트는 UTF-8로 인코딩된 JSON 문서입니다. (일반적으로 JSON 문서는 유니코드여야 하지만, PostgreSQL은 `json`과 `jsonb` 데이터 타입을 지원되는 모든 서버 인코딩과 함께 사용할 수 있게 합니다. 백업 매니페스트에는 이와 비슷한 예외가 없습니다.) JSON 문서는 항상 객체이며, 이 객체에 있는 키는 다음 절에서 설명합니다.

**목차**

-   [70.1. 백업 매니페스트 최상위 객체](backup-manifest-toplevel.md)
-   [70.2. 백업 매니페스트 파일 객체](backup-manifest-files.md)
-   [70.3. 백업 매니페스트 WAL 범위 객체](backup-manifest-wal-ranges.md)
