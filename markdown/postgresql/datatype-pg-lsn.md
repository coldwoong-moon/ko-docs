<!-- 원문: https://www.postgresql.org/docs/19/datatype-pg-lsn.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 8.20. `pg_lsn` 타입 {#DATATYPE-PG-LSN}

`pg_lsn` 데이터 타입은 WAL의 위치를 가리키는 포인터인 LSN(로그 시퀀스 번호, Log Sequence Number) 데이터를 저장하는 데 사용할 수 있습니다. 이 타입은 `XLogRecPtr`의 표현이며 PostgreSQL의 내부 시스템 타입입니다.

내부적으로 LSN은 미리 쓰기 로그 스트림에서의 바이트 위치를 나타내는 64비트 정수입니다. 슬래시로 구분된 각각 최대 8자리의 두 16진수로 출력됩니다. 예를 들면 `16/B374D848`입니다. `pg_lsn` 타입은 `=`와 `>` 같은 표준 비교 연산자를 지원합니다. `-` 연산자를 사용하여 두 LSN의 차를 구할 수 있으며, 결과는 그 미리 쓰기 로그 위치 사이의 바이트 수입니다. 또한 `+(pg_lsn,numeric)`과 `-(pg_lsn,numeric)` 연산자를 사용하여 각각 LSN에 바이트 수를 더하거나 뺄 수 있습니다. 계산된 LSN은 `pg_lsn` 타입의 범위, 즉 `0/00000000`과 `FFFFFFFF/FFFFFFFF` 사이에 있어야 한다는 점에 유의하세요.
