<!-- 원문: https://www.postgresql.org/docs/19/tutorial-update.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 2.8. 갱신 {#TUTORIAL-UPDATE}

`UPDATE` 명령으로 기존 행을 갱신할 수 있습니다. 11월 28일 이후의 기온 측정값이 모두 2도씩 틀렸다는 사실을 알게 되었다고 가정해 보겠습니다. 다음과 같이 데이터를 바로잡을 수 있습니다.

```sql
UPDATE weather
    SET temp_hi = temp_hi - 2,  temp_lo = temp_lo - 2
    WHERE date > '1994-11-28';
```

데이터의 새로운 상태를 확인해 보세요.

```text
SELECT * FROM weather;

     city      | temp_lo | temp_hi | prcp |    date
---------------+---------+---------+------+------------
 San Francisco |      46 |      50 | 0.25 | 1994-11-27
 San Francisco |      41 |      55 |    0 | 1994-11-29
 Hayward       |      35 |      52 |      | 1994-11-29
(3 rows)
```
