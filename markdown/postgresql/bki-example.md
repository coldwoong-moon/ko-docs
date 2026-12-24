<!-- 원문: https://www.postgresql.org/docs/19/bki-example.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 68.6. BKI 예제 {#BKI-EXAMPLE}

다음 명령 시퀀스는 OID가 420이고 각각 `oid`, `int4`, `text` 타입인 세 열 `oid`, `cola`, `colb`를 가진 테이블 `test_table`을 만들고, 그 테이블에 두 행을 삽입합니다.

```sql
create test_table 420 (oid = oid, cola = int4, colb = text)
open test_table
insert ( 421 1 'value 1' )
insert ( 422 2 _null_ )
close test_table
```
