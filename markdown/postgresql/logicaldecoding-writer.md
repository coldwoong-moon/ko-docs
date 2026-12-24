<!-- 원문: https://www.postgresql.org/docs/19/logicaldecoding-writer.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 47.8. 논리적 디코딩 출력 기록기 {#LOGICALDECODING-WRITER}

논리적 디코딩에 더 많은 출력 방법을 추가할 수 있습니다. 자세한 내용은 `src/backend/replication/logical/logicalfuncs.c`를 참고하세요. 본질적으로 세 가지 함수를 제공해야 합니다. WAL을 읽는 함수, 출력 쓰기를 준비하는 함수, 출력을 쓰는 함수입니다([47.7.5절](logicaldecoding-output-plugin-writing.md#LOGICALDECODING-OUTPUT-PLUGIN-OUTPUT) 참고).
