<!-- 원문: https://www.postgresql.org/docs/19/domains.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 8.18. 도메인 타입 {#DOMAINS}

*도메인*은 다른 *기반 타입*을 바탕으로 하는 사용자 정의 데이터 타입입니다. 선택적으로 유효한 값을 기반 타입이 허용하는 값의 부분 집합으로 제한하는 제약 조건을 가질 수 있습니다. 그 밖에는 기반 타입처럼 동작합니다. 예를 들어 기반 타입에 적용할 수 있는 모든 연산자나 함수가 도메인 타입에서 작동합니다. 기반 타입은 내장 또는 사용자 정의 기본 타입, 열거형 타입, 배열 타입, 복합 타입, 범위 타입 또는 다른 도메인일 수 있습니다.

예를 들어 양의 정수만 받아들이는 정수에 대한 도메인을 생성할 수 있습니다.

```sql
CREATE DOMAIN posint AS integer CHECK (VALUE > 0);
CREATE TABLE mytable (id posint);
INSERT INTO mytable VALUES(1);   -- works
INSERT INTO mytable VALUES(-1);  -- fails
```

기반 타입의 연산자나 함수를 도메인 값에 적용하면 도메인은 자동으로 기반 타입으로 다운캐스트됩니다. 따라서 예를 들어 `mytable.id - 1`의 결과는 `posint`가 아니라 `integer` 타입으로 간주됩니다. `(mytable.id - 1)::posint`라고 써서 결과를 다시 `posint`로 캐스트하면 도메인의 제약 조건을 다시 검사하게 됩니다. 이 경우 `id` 값이 1일 때 표현식을 적용했다면 오류가 발생합니다. 도메인 타입의 필드나 변수에 기반 타입의 값을 할당하는 것은 명시적 캐스트를 쓰지 않아도 허용되지만, 도메인의 제약 조건은 검사됩니다.

추가 정보는 [CREATE DOMAIN](sql-createdomain.md)을 참고하세요.
