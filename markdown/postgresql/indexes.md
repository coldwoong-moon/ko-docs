<!-- 원문: https://www.postgresql.org/docs/19/indexes.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 11장. 인덱스 {#INDEXES}

인덱스는 데이터베이스 성능을 향상시키는 일반적인 방법입니다. 인덱스를 사용하면 데이터베이스 서버가 인덱스가 없을 때보다 훨씬 빠르게 특정 행을 찾아 가져올 수 있습니다. 하지만 인덱스는 데이터베이스 시스템 전체에 오버헤드도 추가하므로 합리적으로 사용해야 합니다.

**목차**

-   [11.1. 소개](indexes-intro.md)
-   [11.2. 인덱스 타입](indexes-types.md)
    -   [11.2.1. B-Tree](indexes-types.md#INDEXES-TYPES-BTREE)
    -   [11.2.2. Hash](indexes-types.md#INDEXES-TYPES-HASH)
    -   [11.2.3. GiST](indexes-types.md#INDEXES-TYPE-GIST)
    -   [11.2.4. SP-GiST](indexes-types.md#INDEXES-TYPE-SPGIST)
    -   [11.2.5. GIN](indexes-types.md#INDEXES-TYPES-GIN)
    -   [11.2.6. BRIN](indexes-types.md#INDEXES-TYPES-BRIN)
-   [11.3. 다중 열 인덱스](indexes-multicolumn.md)
-   [11.4. 인덱스와 `ORDER BY`](indexes-ordering.md)
-   [11.5. 여러 인덱스 결합하기](indexes-bitmap-scans.md)
-   [11.6. 고유 인덱스](indexes-unique.md)
-   [11.7. 표현식 인덱스](indexes-expressional.md)
-   [11.8. 부분 인덱스](indexes-partial.md)
-   [11.9. 인덱스 전용 스캔과 커버링 인덱스](indexes-index-only-scans.md)
-   [11.10. 연산자 클래스와 연산자 패밀리](indexes-opclass.md)
-   [11.11. 인덱스와 콜레이션](indexes-collations.md)
-   [11.12. 인덱스 사용 검토하기](indexes-examine.md)
