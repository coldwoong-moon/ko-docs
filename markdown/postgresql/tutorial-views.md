<!-- 원문: https://www.postgresql.org/docs/19/tutorial-views.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 3.2. 뷰 {#TUTORIAL-VIEWS}

[2.6절](tutorial-join.md)의 쿼리를 다시 떠올려 보세요. 날씨 기록과 도시 위치를 결합한 목록이 애플리케이션에서 특히 중요하지만, 필요할 때마다 쿼리를 입력하고 싶지는 않다고 가정해 보겠습니다. 쿼리에 대해 *뷰*를 생성하면 쿼리에 이름이 붙고, 그 이름을 일반 테이블처럼 참조할 수 있습니다.

```sql
CREATE VIEW myview AS
    SELECT name, temp_lo, temp_hi, prcp, date, location
        FROM weather, cities
        WHERE city = name;

SELECT * FROM myview;
```

뷰를 자유롭게 활용하는 것은 좋은 SQL 데이터베이스 설계의 핵심 요소입니다. 뷰를 사용하면 애플리케이션이 발전하면서 바뀔 수 있는 테이블 구조의 세부 사항을 일관된 인터페이스 뒤에 캡슐화할 수 있습니다.

뷰는 실제 테이블을 사용할 수 있는 거의 모든 곳에 사용할 수 있습니다. 다른 뷰 위에 뷰를 만드는 일도 드물지 않습니다.
