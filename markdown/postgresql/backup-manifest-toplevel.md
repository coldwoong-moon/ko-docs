<!-- 원문: https://www.postgresql.org/docs/19/backup-manifest-toplevel.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 70.1. 백업 매니페스트 최상위 객체 {#BACKUP-MANIFEST-TOPLEVEL}

백업 매니페스트 JSON 문서에는 다음 키가 들어 있습니다.

`PostgreSQL-Backup-Manifest-Version`
:   연결된 값은 정수입니다. PostgreSQL `17`부터는 `2`이고, 이전 버전에서는 `1`입니다.

`System-Identifier`
:   백업을 수행한 PostgreSQL 인스턴스의 데이터베이스 시스템 식별자입니다. 이 필드는 `PostgreSQL-Backup-Manifest-Version`이 `2`일 때만 있습니다.

`Files`
:   연결된 값은 항상 객체의 목록이며, 각 객체는 백업에 있는 파일 하나를 설명합니다. 이 목록에는 백업을 사용하는 데 필요한 WAL 파일이나 백업 매니페스트 자체에 대한 항목이 없습니다. 목록에 있는 각 객체의 구조는 [70.2절](backup-manifest-files.md)에서 설명합니다.

`WAL-Ranges`
:   연결된 값은 항상 객체의 목록이며, 각 객체는 백업을 사용하기 위해 특정 타임라인에서 읽을 수 있어야 하는 WAL 레코드의 범위를 설명합니다. 이 객체의 구조는 [70.3절](backup-manifest-wal-ranges.md)에서 자세히 설명합니다.

`Manifest-Checksum`
:   이 키는 항상 백업 매니페스트 파일의 마지막 줄에 있습니다. 연결된 값은 앞에 있는 모든 줄의 SHA-256 체크섬입니다. 여기서는 클라이언트가 매니페스트를 증분 방식으로 파싱할 수 있도록 고정된 체크섬 방법을 사용합니다. SHA-256 체크섬은 CRC-32C 체크섬보다 비용이 훨씬 크지만, 매니페스트는 보통 추가 계산이 크게 문제되지 않을 만큼 작을 것입니다.
