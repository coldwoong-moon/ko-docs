<!-- 원문: https://www.postgresql.org/docs/19/functions-merge-support.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 9.24. 병합 지원 함수 {#FUNCTIONS-MERGE-SUPPORT}

PostgreSQL에는 각 행에 대해 수행된 동작을 식별하기 위해 [MERGE](sql-merge.md) 명령의 `RETURNING` 목록에서 사용할 수 있는 병합 지원 함수가 하나 있습니다. [표 9.69](#FUNCTIONS-MERGE-SUPPORT-TABLE)를 참고하세요.

<a id="FUNCTIONS-MERGE-SUPPORT-TABLE"></a>**표 9.69. 병합 지원 함수**

| 함수<br>설명 |
| --- |
| <a id="MERGE-ACTION"></a><br>`merge_action ( )` → `text`<br>현재 행에 대해 실행된 병합 동작 명령을 반환합니다. `'INSERT'`, `'UPDATE'` 또는 `'DELETE'`입니다. |

예를 들면 다음과 같습니다.

```text
MERGE INTO products p
  USING stock s ON p.product_id = s.product_id
  WHEN MATCHED AND s.quantity > 0 THEN
    UPDATE SET in_stock = true, quantity = s.quantity
  WHEN MATCHED THEN
    UPDATE SET in_stock = false, quantity = 0
  WHEN NOT MATCHED THEN
    INSERT (product_id, in_stock, quantity)
      VALUES (s.product_id, true, s.quantity)
  RETURNING merge_action(), p.*;

 merge_action | product_id | in_stock | quantity
--------------+------------+----------+----------
 UPDATE       |       1001 | t        |       50
 UPDATE       |       1002 | f        |        0
 INSERT       |       1003 | t        |       10
```

이 함수는 `MERGE` 명령의 `RETURNING` 목록에서만 사용할 수 있다는 점에 유의하세요. 쿼리의 다른 부분에서 사용하면 오류입니다.
