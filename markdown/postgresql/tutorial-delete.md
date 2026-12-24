<!-- 원문: https://www.postgresql.org/docs/19/tutorial-delete.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 2.9. 삭제 {#TUTORIAL-DELETE}

`DELETE` 명령으로 테이블에서 행을 제거할 수 있습니다. Hayward의 날씨에 더 이상 관심이 없다고 가정해 보겠습니다. 그러면 다음과 같이 테이블에서 해당 행을 삭제할 수 있습니다.

```sql
DELETE FROM weather WHERE city = 'Hayward';
```

Hayward에 속하는 모든 날씨 기록이 제거되었습니다.

```sql
SELECT * FROM weather;
```

```text
     city      | temp_lo | temp_hi | prcp |    date
---------------+---------+---------+------+------------
 San Francisco |      46 |      50 | 0.25 | 1994-11-27
 San Francisco |      41 |      55 |    0 | 1994-11-29
(2 rows)
```

다음과 같은 형태의 문은 조심해야 합니다.

```text
DELETE FROM tablename;
```

조건이 없으면 `DELETE`는 주어진 테이블에서 *모든* 행을 제거하여 테이블을 비웁니다. 시스템은 이 작업을 하기 전에 확인을 요청하지 않습니다!
