<!-- 원문: https://www.postgresql.org/docs/19/logicaldecoding-sql.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 47.4. 논리적 디코딩 SQL 인터페이스 {#LOGICALDECODING-SQL}

논리적 디코딩과 상호 작용하는 SQL 수준 API에 관한 자세한 문서는 [9.29.6절](functions-admin.md#FUNCTIONS-REPLICATION)을 참고하세요.

동기식 복제([26.2.8절](warm-standby.md#SYNCHRONOUS-REPLICATION) 참고)는 스트리밍 복제 인터페이스를 통해 사용하는 복제 슬롯에서만 지원됩니다. 함수 인터페이스와 코어가 아닌 추가 인터페이스는 동기식 복제를 지원하지 않습니다.
