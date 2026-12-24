<!-- 원문: https://www.postgresql.org/docs/19/rules.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 39장. 규칙 시스템 {#RULES}

이 장에서는 PostgreSQL의 규칙 시스템을 다룹니다. 생성 규칙 시스템은 개념적으로 단순하지만, 실제로 사용하는 데는 미묘한 점이 많이 관련됩니다.

일부 다른 데이터베이스 시스템은 능동 데이터베이스 규칙을 정의하며, 이는 보통 저장 프로시저와 트리거입니다. PostgreSQL에서도 함수와 트리거를 사용하여 이를 구현할 수 있습니다.

규칙 시스템(더 정확히 말하면 쿼리 재작성 규칙 시스템)은 저장 프로시저 및 트리거와 완전히 다릅니다. 규칙 시스템은 규칙을 고려하도록 쿼리를 수정한 다음, 수정된 쿼리를 계획과 실행을 위해 쿼리 플래너에 전달합니다. 이는 매우 강력하며, 쿼리 언어 프로시저, 뷰, 버전과 같은 많은 것에 사용할 수 있습니다. 이 규칙 시스템의 이론적 토대와 능력은 [[ston90b]](https://www.postgresql.org/docs/19/biblio.html#STON90B)과 [[ong90]](https://www.postgresql.org/docs/19/biblio.html#ONG90)에서도 다룹니다.

**목차**

-   [39.1. 쿼리 트리](querytree.md)
-   [39.2. 뷰와 규칙 시스템](rules-views.md)
    -   [39.2.1. `SELECT` 규칙의 동작 방식](rules-views.md#RULES-SELECT)
    -   [39.2.2. `SELECT`가 아닌 문의 뷰 규칙](rules-views.md#RULES-VIEWS-NON-SELECT)
    -   [39.2.3. PostgreSQL에서 뷰의 능력](rules-views.md#RULES-VIEWS-POWER)
    -   [39.2.4. 뷰 갱신하기](rules-views.md#RULES-VIEWS-UPDATE)
-   [39.3. 구체화된 뷰](rules-materializedviews.md)
-   [39.4. `INSERT`, `UPDATE`, `DELETE`에 대한 규칙](rules-update.md)
    -   [39.4.1. 갱신 규칙의 동작 방식](rules-update.md#RULES-UPDATE-HOW)
    -   [39.4.2. 뷰와의 협력](rules-update.md#RULES-UPDATE-VIEWS)
-   [39.5. 규칙과 권한](rules-privileges.md)
-   [39.6. 규칙과 명령 상태](rules-status.md)
-   [39.7. 규칙과 트리거 비교](rules-triggers.md)
