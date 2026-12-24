<!-- 원문: https://www.postgresql.org/docs/19/tutorial-table.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 2.3. 새 테이블 생성하기 {#TUTORIAL-TABLE}

테이블 이름을 모든 열 이름 및 그 타입과 함께 지정하여 새 테이블을 생성할 수 있습니다.

```sql
CREATE TABLE weather (
    city            varchar(80),
    temp_lo         int,           -- low temperature
    temp_hi         int,           -- high temperature
    prcp            real,          -- precipitation
    date            date
);
```

이것을 줄바꿈까지 그대로 `psql`에 입력할 수 있습니다. `psql`은 세미콜론이 나올 때까지 명령이 끝나지 않은 것으로 인식합니다.

SQL 명령에는 공백(즉 스페이스, 탭, 줄바꿈)을 자유롭게 사용할 수 있습니다. 즉 명령을 위와 다르게 정렬하거나 모두 한 줄에 입력할 수도 있습니다. 두 개의 대시("`--`")는 주석을 시작합니다. 그 뒤에 오는 것은 줄 끝까지 모두 무시됩니다. SQL은 키워드와 식별자의 대소문자를 구분하지 않습니다. 다만 대소문자를 유지하기 위해 식별자를 큰따옴표로 묶은 경우는 예외입니다(위에서는 그렇게 하지 않았습니다).

`varchar(80)`은 최대 80자 길이의 임의 문자열을 저장할 수 있는 데이터 타입을 지정합니다. `int`는 일반적인 정수 타입입니다. `real`은 단정밀도 부동소수점 수를 저장하는 타입입니다. `date`는 이름만으로 뜻을 알 수 있습니다. (그렇습니다. `date` 타입의 열은 이름도 `date`입니다. 이것이 편리할 수도 있고 혼란스러울 수도 있습니다. 판단은 여러분의 몫입니다.)

PostgreSQL은 표준 SQL 타입인 `int`, `smallint`, `real`, `double precision`, `char(N)`, `varchar(N)`, `date`, `time`, `timestamp`, `interval`을 지원하며, 그 밖의 범용 타입과 풍부한 기하 타입도 지원합니다. PostgreSQL은 사용자 정의 데이터 타입을 원하는 수만큼 추가하여 맞춤 구성할 수 있습니다. 따라서 SQL 표준의 특수한 경우를 지원하는 데 필요한 곳을 제외하면, 타입 이름은 구문에서 키워드가 아닙니다.

두 번째 예제는 도시와 그 지리적 위치를 저장합니다.

```sql
CREATE TABLE cities (
    name            varchar(80),
    location        point
);
```

`point` 타입은 PostgreSQL 고유 데이터 타입의 예입니다.

마지막으로, 테이블이 더 이상 필요하지 않거나 다르게 다시 생성하려면 다음 명령으로 제거할 수 있다는 점을 언급해 둡니다.

```text
DROP TABLE tablename;
```
