<!-- 원문: https://www.postgresql.org/docs/19/wal.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 28장. 신뢰성과 WAL(Write-Ahead Log) {#WAL}

이 장에서는 미리 쓰기 로그에 대한 세부 정보를 포함하여 PostgreSQL의 신뢰성을 제어하는 방법을 설명합니다.

**목차**

-   [28.1. 신뢰성](wal-reliability.md)
-   [28.2. 데이터 체크섬](checksums.md)
    -   [28.2.1. 체크섬의 오프라인 활성화](checksums.md#CHECKSUMS-OFFLINE-ENABLE-DISABLE)
-   [28.3. 미리 쓰기 로그(WAL)](wal-intro.md)
-   [28.4. 비동기 커밋](wal-async-commit.md)
-   [28.5. WAL 구성](wal-configuration.md)
-   [28.6. WAL 내부 구조](wal-internals.md)
