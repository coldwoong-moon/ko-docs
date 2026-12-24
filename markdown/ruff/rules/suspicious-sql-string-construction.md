<!-- 원문: https://docs.astral.sh/ruff/rules/suspicious-sql-string-construction/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# suspicious-sql-string-construction (S608)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.245">v0.0.245</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27suspicious-sql-string-construction%27%20OR%20S608)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fsuspicious_sql_string_construction.rs#L48" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

어떤 형태로든 문자열 생성 연산에 쓰이는, SQL 문과 유사한 문자열을 검사합니다.

## 왜 나쁜가요?

SQL 인젝션은 웹 애플리케이션에 대한 흔한 공격 벡터입니다. 사용자 입력을 SQL 문에 직접 보간하는 것은 항상 피해야 합니다. 대신 `psycopg3`과 다른 데이터베이스 드라이버 및 ORM이 지원하는, SQL 문을 매개변수와 별도로 제공하는 매개변수화된 쿼리를 사용하는 것이 좋습니다.

## 예제

```python
query = "DELETE FROM foo WHERE id = '%s'" % identifier
```

## 참고 자료

- [B608: SQL 인젝션 테스트](https://bandit.readthedocs.io/en/latest/plugins/b608_hardcoded_sql_expressions.html)
- [psycopg3: 서버 측 바인딩](https://www.psycopg.org/psycopg3/docs/basic/from_pg2.html#server-side-binding)
