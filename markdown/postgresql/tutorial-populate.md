<!-- 원문: https://www.postgresql.org/docs/19/tutorial-populate.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 2.4. 테이블에 행 채우기 {#TUTORIAL-POPULATE}

`INSERT` 문은 테이블에 행을 채우는 데 사용합니다.

```sql
INSERT INTO weather VALUES ('San Francisco', 46, 50, 0.25, '1994-11-27');
```

모든 데이터 타입이 꽤 직관적인 입력 형식을 사용한다는 점에 주목하세요. 단순한 숫자 값이 아닌 상수는 예제에서처럼 보통 작은따옴표(`'`)로 묶어야 합니다. `date` 타입은 실제로 매우 유연하게 입력을 받아들이지만, 이 자습서에서는 여기에 표시된 모호하지 않은 형식을 사용합니다.

`point` 타입은 다음과 같이 좌표 쌍을 입력으로 요구합니다.

```sql
INSERT INTO cities VALUES ('San Francisco', '(-194.0, 53.0)');
```

지금까지 사용한 구문에서는 열의 순서를 기억해야 합니다. 열을 명시적으로 나열하는 대체 구문도 있습니다.

```sql
INSERT INTO weather (city, temp_lo, temp_hi, prcp, date)
    VALUES ('San Francisco', 43, 57, 0.0, '1994-11-29');
```

원한다면 열을 다른 순서로 나열하거나, 예를 들어 강수량을 모르는 경우처럼 일부 열을 생략할 수도 있습니다.

```sql
INSERT INTO weather (date, city, temp_hi, temp_lo)
    VALUES ('1994-11-29', 'Hayward', 54, 37);
```

많은 개발자는 순서에 암묵적으로 의존하는 것보다 열을 명시적으로 나열하는 것이 더 좋은 스타일이라고 생각합니다.

다음 절에서 사용할 데이터가 준비되도록 위에 나온 명령을 모두 입력하세요.

`COPY`를 사용하여 단순 텍스트 파일에서 대량의 데이터를 적재할 수도 있습니다. `COPY` 명령은 `INSERT`보다 유연성이 떨어지지만 이런 용도에 최적화되어 있으므로 보통 더 빠릅니다. 예를 들면 다음과 같습니다.

```sql
COPY weather FROM '/home/user/weather.txt';
```

백엔드 프로세스가 파일을 직접 읽으므로, 원본 파일의 파일 이름은 클라이언트가 아니라 백엔드 프로세스가 실행되는 컴퓨터에서 사용할 수 있어야 합니다. 위에서 weather 테이블에 삽입한 데이터는 다음 내용이 들어 있는 파일에서도 삽입할 수 있습니다(값은 탭 문자로 구분합니다).

```text
San Francisco    46    50    0.25    1994-11-27
San Francisco    43    57    0.0    1994-11-29
Hayward    37    54    \N    1994-11-29
```

`COPY` 명령에 관한 자세한 내용은 [COPY](sql-copy.md)에서 볼 수 있습니다.
