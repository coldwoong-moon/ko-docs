<!-- 원문: https://www.postgresql.org/docs/19/backup-manifest-wal-ranges.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 70.3. 백업 매니페스트 WAL 범위 객체 {#BACKUP-MANIFEST-WAL-RANGES}

WAL 범위를 설명하는 객체에는 항상 세 개의 키가 있습니다.

`Timeline`
:   이 WAL 레코드 범위의 타임라인이며, 정수입니다.

`Start-LSN`
:   이 백업을 사용하기 위해 표시된 타임라인에서 재생을 시작해야 하는 LSN입니다. LSN은 PostgreSQL이 일반적으로 사용하는 형식으로 저장됩니다. 즉, 각각 길이가 1에서 8 사이인 16진수 문자의 문자열 두 개를 슬래시로 구분한 문자열입니다.

`End-LSN`
:   이 백업을 사용할 때 표시된 타임라인에서 재생을 끝낼 수 있는 가장 이른 LSN입니다. `Start-LSN`과 같은 형식으로 저장됩니다.

보통은 WAL 범위가 하나만 있습니다. 그러나 업스트림의 승격 때문에 백업 중에 타임라인을 전환하는 대기 서버에서 백업을 수행하면, 각각 타임라인이 다른 여러 범위가 있을 수 있습니다. 같은 타임라인에 대해 여러 WAL 범위가 있는 경우는 없습니다.
