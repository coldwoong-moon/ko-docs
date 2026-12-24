<!-- 원문: https://www.postgresql.org/docs/19/wal-for-extensions.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 64장. 확장을 위한 WAL(Write Ahead Logging) {#WAL-FOR-EXTENSIONS}

특정 확장, 주로 사용자 정의 접근 메서드를 구현하는 확장은 충돌 안전성을 보장하기 위해 미리 쓰기 로깅을 수행해야 할 수 있습니다. PostgreSQL은 확장이 이 목표를 달성할 수 있는 두 가지 방법을 제공합니다.

첫째, 확장은 페이지에 대한 변경을 일반적인 방식으로 설명하는 특수한 WAL 레코드 타입인 [범용 WAL](generic-wal.md)을 사용할 수 있습니다. 이 방법은 구현하기 간단하며, 레코드를 적용하기 위해 확장 라이브러리를 로드할 필요가 없습니다. 하지만 논리 디코딩을 수행할 때 범용 WAL 레코드는 무시됩니다.

둘째, 확장은 [사용자 정의 리소스 관리자](custom-rmgr.md)를 사용할 수 있습니다. 이 방법은 더 유연하고, 논리 디코딩을 지원하며, 때로는 범용 WAL로 가능한 것보다 훨씬 작은 미리 쓰기 로그 레코드를 생성할 수 있습니다. 하지만 확장이 구현하기에는 더 복잡합니다.

**목차**

-   [64.1. 범용 WAL 레코드](generic-wal.md)
-   [64.2. 사용자 정의 WAL 리소스 관리자](custom-rmgr.md)
