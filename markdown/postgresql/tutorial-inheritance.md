<!-- 원문: https://www.postgresql.org/docs/19/tutorial-inheritance.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 3.6. 상속 {#TUTORIAL-INHERITANCE}

상속은 객체 지향 데이터베이스에서 온 개념입니다. 데이터베이스 설계에 흥미롭고 새로운 가능성을 열어 줍니다.

`cities` 테이블과 `capitals` 테이블, 이렇게 두 개의 테이블을 생성해 보겠습니다. 당연히 주도도 도시이므로, 모든 도시를 나열할 때 주도도 암묵적으로 표시할 방법이 필요합니다. 정말 영리하다면 다음과 같은 방식을 생각해 낼 수도 있습니다.

```sql
CREATE TABLE capitals (
  name       text,
  population real,
  elevation  int,    -- (in ft)
  state      char(2)
);

CREATE TABLE non_capitals (
  name       text,
  population real,
  elevation  int     -- (in ft)
);

CREATE VIEW cities AS
  SELECT name, population, elevation FROM capitals
    UNION
  SELECT name, population, elevation FROM non_capitals;
```

이 방식은 쿼리에 관한 한 잘 작동하지만, 우선 여러 행을 갱신해야 할 때 지저분해집니다.

더 나은 해결책은 다음과 같습니다.

```sql
CREATE TABLE cities (
  name       text,
  population real,
  elevation  int     -- (in ft)
);

CREATE TABLE capitals (
  state      char(2) UNIQUE NOT NULL
) INHERITS (cities);
```

이 경우 `capitals`의 행은 *부모*인 `cities`에서 모든 열(`name`, `population`, `elevation`)을 *상속*합니다. `name` 열의 타입은 가변 길이 문자열을 위한 PostgreSQL 고유 타입인 `text`입니다. `capitals` 테이블에는 주의 약어를 나타내는 추가 열 `state`가 있습니다. PostgreSQL에서 테이블은 0개 이상의 다른 테이블을 상속할 수 있습니다.

예를 들어 다음 쿼리는 주도를 포함하여 해발 500피트가 넘는 곳에 있는 모든 도시의 이름을 찾습니다.

```sql
SELECT name, elevation
  FROM cities
  WHERE elevation > 500;
```

이 쿼리는 다음을 반환합니다.

```text
   name    | elevation
-----------+-----------
 Las Vegas |      2174
 Mariposa  |      1953
 Madison   |       845
(3 rows)
```

반면 다음 쿼리는 주도가 아니면서 해발 500피트가 넘는 곳에 있는 모든 도시를 찾습니다.

```sql
SELECT name, elevation
    FROM ONLY cities
    WHERE elevation > 500;
```

```text
   name    | elevation
-----------+-----------
 Las Vegas |      2174
 Mariposa  |      1953
(2 rows)
```

여기에서 `cities` 앞의 `ONLY`는 상속 계층에서 `cities` 아래에 있는 테이블이 아니라 `cities` 테이블에 대해서만 쿼리를 실행해야 함을 나타냅니다. 이미 살펴본 많은 명령(`SELECT`, `UPDATE`, `DELETE`)이 이 `ONLY` 표기를 지원합니다.

!!! note "Note"

    상속은 자주 유용하지만 고유 제약 조건이나 외래 키와 통합되어 있지 않아서 유용성이 제한됩니다. 자세한 내용은 [5.12절](ddl-inherit.md)을 참고하세요.
