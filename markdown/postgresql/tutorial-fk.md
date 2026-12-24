<!-- 원문: https://www.postgresql.org/docs/19/tutorial-fk.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 3.3. 외래 키 {#TUTORIAL-FK}

[2장](tutorial-sql.md)의 `weather`와 `cities` 테이블을 떠올려 보세요. 다음 문제를 생각해 보겠습니다. `cities` 테이블에 일치하는 항목이 없는 행을 아무도 `weather` 테이블에 삽입할 수 없도록 하려고 합니다. 이것을 데이터의 *참조 무결성*(referential integrity)을 유지한다고 합니다. 단순한 데이터베이스 시스템에서는 (구현한다면) 먼저 `cities` 테이블을 살펴 일치하는 레코드가 있는지 확인한 다음 새 `weather` 레코드를 삽입하거나 거부하는 방식으로 구현할 것입니다. 이 방식은 문제가 많고 매우 불편하므로, PostgreSQL이 이 일을 대신해 줄 수 있습니다.

테이블의 새 선언은 다음과 같습니다.

```sql
CREATE TABLE cities (
        name     varchar(80) PRIMARY KEY,
        location point
);

CREATE TABLE weather (
        city      varchar(80) REFERENCES cities (name),
        temp_lo   int,
        temp_hi   int,
        prcp      real,
        date      date
);
```

이제 유효하지 않은 레코드를 삽입해 보세요.

```sql
INSERT INTO weather VALUES ('Berkeley', 45, 53, 0.0, '1994-11-28');
```

```text
ERROR:  insert or update on table "weather" violates foreign key constraint "weather_city_fkey"
DETAIL:  Key (city)=(Berkeley) is not present in table "cities".
```

외래 키의 동작은 애플리케이션에 맞게 세밀하게 조정할 수 있습니다. 이 자습서에서는 이 간단한 예제 이상은 다루지 않으므로, 자세한 내용은 [5장](ddl.md)을 참고하세요. 외래 키를 올바르게 활용하면 데이터베이스 애플리케이션의 품질이 확실히 좋아지므로 꼭 배워 두기를 권합니다.
