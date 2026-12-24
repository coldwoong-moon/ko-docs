<!-- 원문: https://www.postgresql.org/docs/19/plpython-do.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 44.4. 익명 코드 블록 {#PLPYTHON-DO}

PL/Python은 [DO](sql-do.md) 문으로 호출하는 익명 코드 블록도 지원합니다.

```sql
DO $$
    # PL/Python code
$$ LANGUAGE plpython3u;
```

익명 코드 블록은 인수를 받지 않으며, 반환할 수 있는 값은 무엇이든 버려집니다. 그 외에는 함수와 똑같이 동작합니다.
