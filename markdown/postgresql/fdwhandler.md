<!-- 원문: https://www.postgresql.org/docs/19/fdwhandler.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 58장. 외부 데이터 래퍼 작성하기 {#FDWHANDLER}

외부 테이블에 대한 모든 작업은 외부 데이터 래퍼를 통해 처리되며, 외부 데이터 래퍼는 코어 서버가 호출하는 함수의 집합으로 구성됩니다. 외부 데이터 래퍼는 원격 데이터 소스에서 데이터를 가져와 PostgreSQL 실행기에 반환하는 일을 담당합니다. 외부 테이블 갱신을 지원하려면 래퍼가 그것도 처리해야 합니다. 이 장에서는 새 외부 데이터 래퍼를 작성하는 방법을 개략적으로 설명합니다.

표준 배포판에 포함된 외부 데이터 래퍼는 직접 작성할 때 좋은 참고 자료가 됩니다. 소스 트리의 `contrib` 하위 디렉터리를 살펴보세요. [CREATE FOREIGN DATA WRAPPER](sql-createforeigndatawrapper.md) 레퍼런스 페이지에도 유용한 세부 내용이 있습니다.

!!! note "Note"

    SQL 표준은 외부 데이터 래퍼를 작성하기 위한 인터페이스를 규정합니다. 하지만 PostgreSQL은 그 API를 구현하지 않습니다. 이를 PostgreSQL에 수용하는 데 드는 노력이 클 뿐 아니라, 어차피 표준 API가 널리 채택되지도 않았기 때문입니다.

**목차**

-   [58.1. 외부 데이터 래퍼 함수](fdw-functions.md)
-   [58.2. 외부 데이터 래퍼 콜백 루틴](fdw-callbacks.md)
    -   [58.2.1. 외부 테이블 스캔을 위한 FDW 루틴](fdw-callbacks.md#FDW-CALLBACKS-SCAN)
    -   [58.2.2. 외부 조인 스캔을 위한 FDW 루틴](fdw-callbacks.md#FDW-CALLBACKS-JOIN-SCAN)
    -   [58.2.3. 스캔/조인 이후 처리를 계획하기 위한 FDW 루틴](fdw-callbacks.md#FDW-CALLBACKS-UPPER-PLANNING)
    -   [58.2.4. 외부 테이블 갱신을 위한 FDW 루틴](fdw-callbacks.md#FDW-CALLBACKS-UPDATE)
    -   [58.2.5. `TRUNCATE`를 위한 FDW 루틴](fdw-callbacks.md#FDW-CALLBACKS-TRUNCATE)
    -   [58.2.6. 행 잠금을 위한 FDW 루틴](fdw-callbacks.md#FDW-CALLBACKS-ROW-LOCKING)
    -   [58.2.7. `EXPLAIN`을 위한 FDW 루틴](fdw-callbacks.md#FDW-CALLBACKS-EXPLAIN)
    -   [58.2.8. `ANALYZE`를 위한 FDW 루틴](fdw-callbacks.md#FDW-CALLBACKS-ANALYZE)
    -   [58.2.9. `IMPORT FOREIGN SCHEMA`를 위한 FDW 루틴](fdw-callbacks.md#FDW-CALLBACKS-IMPORT)
    -   [58.2.10. 병렬 실행을 위한 FDW 루틴](fdw-callbacks.md#FDW-CALLBACKS-PARALLEL)
    -   [58.2.11. 비동기 실행을 위한 FDW 루틴](fdw-callbacks.md#FDW-CALLBACKS-ASYNC)
    -   [58.2.12. 경로의 재매개변수화를 위한 FDW 루틴](fdw-callbacks.md#FDW-CALLBACKS-REPARAMETERIZE-PATHS)
-   [58.3. 외부 데이터 래퍼 도우미 함수](fdw-helpers.md)
-   [58.4. 외부 데이터 래퍼 쿼리 계획](fdw-planning.md)
-   [58.5. 외부 데이터 래퍼에서의 행 잠금](fdw-row-locking.md)
