<!-- 원문: https://www.postgresql.org/docs/19/intro-whatis.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 1. PostgreSQL이란? {#INTRO-WHATIS}

PostgreSQL은 캘리포니아 대학교 버클리의 컴퓨터 과학과에서 개발한 [POSTGRES, 버전 4.2](https://dsf.berkeley.edu/postgres.html)를 기반으로 하는 객체 관계형 데이터베이스 관리 시스템(ORDBMS)입니다. POSTGRES는 훨씬 나중에야 일부 상용 데이터베이스 시스템에서 사용할 수 있게 된 많은 개념을 개척했습니다.

PostgreSQL은 이 버클리 원본 코드의 오픈 소스 후손입니다. SQL 표준의 상당 부분을 지원하며 다음과 같은 많은 현대적 기능을 제공합니다.

-   [복잡한 쿼리](sql.md)

-   [외래 키](ddl-constraints.md#DDL-CONSTRAINTS-FK)

-   [트리거](triggers.md)

-   [갱신 가능한 뷰](sql-createview.md#SQL-CREATEVIEW-UPDATABLE-VIEWS)

-   [트랜잭션 무결성](transaction-iso.md)

-   [다중 버전 동시성 제어](mvcc.md)

또한 사용자는 PostgreSQL을 여러 방법으로 확장할 수 있습니다. 예를 들어 다음과 같은 것을 새로 추가할 수 있습니다.

-   [데이터 타입](datatype.md)

-   [함수](functions.md)

-   [연산자](functions.md)

-   [집계 함수](functions-aggregate.md)

-   [인덱스 메서드](indexes.md)

-   [절차적 언어](server-programming.md)

그리고 자유로운 라이선스 덕분에 개인용이든 상업용이든 학술용이든 누구나 어떤 목적으로도 PostgreSQL을 무료로 사용, 수정, 배포할 수 있습니다.
