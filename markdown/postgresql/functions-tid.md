<!-- 원문: https://www.postgresql.org/docs/19/functions-tid.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 9.14. TID 함수 {#FUNCTIONS-TID}

[표 9.45](#FUNCTIONS-TID-TABLE)에 `tid` 데이터 타입(튜플 식별자)을 위한 함수가 나열되어 있습니다.

<a id="FUNCTIONS-TID-TABLE"></a>**표 9.45. TID 함수**

| 함수<br>설명<br>예 |
| --- |
| `tid_block ( tid )` → `bigint`<br>튜플 식별자에서 블록 번호를 추출합니다.<br>`tid_block('(42,7)'::tid)` → `42` |
| `tid_offset ( tid )` → `integer`<br>튜플 식별자에서 블록 안의 튜플 오프셋을 추출합니다.<br>`tid_offset('(42,7)'::tid)` → `7` |
