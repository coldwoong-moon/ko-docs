<!-- 원문: https://www.postgresql.org/docs/19/indexes-expressional.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 11.7. 표현식 인덱스 {#INDEXES-EXPRESSIONAL}

인덱스 열은 기반 테이블의 열일 필요가 없으며, 테이블의 하나 이상의 열에서 계산한 함수나 스칼라 표현식일 수 있습니다. 이 기능은 계산 결과를 기준으로 테이블에 빠르게 접근하는 데 유용합니다.

예를 들어 대소문자를 구분하지 않고 비교하는 일반적인 방법은 `lower` 함수를 사용하는 것입니다.

```sql
SELECT * FROM test1 WHERE lower(col1) = 'value';
```

`lower(col1)` 함수의 결과에 인덱스가 정의되어 있으면 이 쿼리는 인덱스를 사용할 수 있습니다.

```sql
CREATE INDEX test1_lower_col1_idx ON test1 (lower(col1));
```

이 인덱스를 `UNIQUE`로 선언하면 `col1` 값이 실제로 동일한 행뿐만 아니라 `col1` 값이 대소문자만 다른 행의 생성도 막게 됩니다. 따라서 표현식에 대한 인덱스는 단순한 고유 제약 조건으로 정의할 수 없는 제약 조건을 강제하는 데 사용할 수 있습니다.

또 다른 예로, 다음과 같은 쿼리를 자주 수행한다면

```sql
SELECT * FROM people WHERE (first_name || ' ' || last_name) = 'John Smith';
```

다음과 같은 인덱스를 만들 가치가 있을 수 있습니다.

```sql
CREATE INDEX people_names ON people ((first_name || ' ' || last_name));
```

`CREATE INDEX` 명령의 구문에서는 보통 두 번째 예제처럼 인덱스 표현식을 괄호로 묶어야 합니다. 첫 번째 예제처럼 표현식이 단지 함수 호출이면 괄호를 생략할 수 있습니다.

인덱스 표현식은 각 행 삽입과 [HOT가 아닌 갱신](https://www.postgresql.org/docs/19/storage-hot.html)마다 도출된 표현식을 계산해야 하므로 유지하는 데 비용이 상대적으로 많이 듭니다. 하지만 인덱스 표현식은 이미 인덱스에 저장되어 있으므로 인덱스를 사용하는 검색 중에는 다시 계산되지 *않습니다*. 위의 두 예제에서 시스템은 쿼리를 단지 `WHERE indexedcolumn = 'constant'`로 보므로 검색 속도는 다른 단순한 인덱스 쿼리와 동등합니다. 따라서 표현식에 대한 인덱스는 검색 속도가 삽입과 갱신 속도보다 중요할 때 유용합니다.
