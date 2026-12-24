<!-- 원문: https://docs.sqlalchemy.org/en/21/faq/metadata_schema.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# MetaData / 스키마

- [`table.drop()` / `metadata.drop_all()`을 실행하면 프로그램이 멈춥니다](#my-program-is-hanging-when-i-say-table-drop-metadata-drop-all)
- [SQLAlchemy는 ALTER TABLE, CREATE VIEW, CREATE TRIGGER, 스키마 업그레이드 기능을 지원하나요?](#does-sqlalchemy-support-alter-table-create-view-create-trigger-schema-upgrade-functionality)
- [Table 객체를 종속성 순서대로 정렬하려면 어떻게 하나요?](#how-can-i-sort-table-objects-in-order-of-their-dependency)
- [CREATE TABLE/ DROP TABLE 출력을 문자열로 얻으려면 어떻게 하나요?](#how-can-i-get-the-create-table-drop-table-output-as-a-string)
- [특정 동작/구성을 제공하기 위해 Table/Column의 서브클래스를 만들려면 어떻게 하나요?](#how-can-i-subclass-table-column-to-provide-certain-behaviors-configurations)

## `table.drop()` / `metadata.drop_all()`을 실행하면 프로그램이 멈춥니다

이는 보통 두 조건에 해당합니다. 1. 테이블 잠금에 매우 엄격한 PostgreSQL을 사용하고 있고, 2. 테이블에 대한 잠금을 포함하면서 DROP 문에 사용하는 연결과는 별개인 연결이 여전히 열려 있습니다. 이 패턴의 가장 최소한의 형태는 다음과 같습니다:

```python
connection = engine.connect()
result = connection.execute(mytable.select())

mytable.drop(engine)
```

위에서 연결 풀의 연결은 여전히 체크아웃된 상태입니다. 게다가 위의 결과 객체도 이 연결에 대한 링크를 유지합니다. “암묵적 실행”을 사용하면 결과 객체가 닫히거나 모든 행이 소진될 때까지 결과가 이 연결을 열어 둡니다.

`mytable.drop(engine)` 호출은 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에서 얻은 두 번째 연결에 DROP TABLE을 내보내려고 하며, 이는 잠금에 걸립니다.

해결책은 DROP TABLE을 내보내기 전에 모든 연결을 닫는 것입니다:

```python
connection = engine.connect()
result = connection.execute(mytable.select())

# fully read result sets
result.fetchall()

# close connections
connection.close()

# now locks are removed
mytable.drop(engine)
```

## SQLAlchemy는 ALTER TABLE, CREATE VIEW, CREATE TRIGGER, 스키마 업그레이드 기능을 지원하나요?

일반적인 ALTER 지원은 SQLAlchemy에 직접 들어 있지 않습니다. 임시로 특수 DDL을 사용하려면 [`DDL`](../core/ddl.md#sqlalchemy.schema.DDL "sqlalchemy.schema.DDL")과 관련 구성 요소를 사용할 수 있습니다. 이 주제에 관한 설명은 [DDL 사용자 정의하기](../core/ddl.md#metadata-ddl-toplevel)을 참고하세요.

더 포괄적인 방법은 Alembic이나 SQLAlchemy-Migrate 같은 스키마 마이그레이션 도구를 사용하는 것입니다. 이에 관한 설명은 [마이그레이션을 통해 데이터베이스 객체 변경하기](../core/metadata.md#schema-migrations)를 참고하세요.

## Table 객체를 종속성 순서대로 정렬하려면 어떻게 하나요?

[`MetaData.sorted_tables`](../core/metadata.md#sqlalchemy.schema.MetaData.sorted_tables "sqlalchemy.schema.MetaData.sorted_tables") 함수로 할 수 있습니다:

```python
metadata_obj = MetaData()
# ... add Table objects to metadata
ti = metadata_obj.sorted_tables
for t in ti:
    print(t)
```

## CREATE TABLE/ DROP TABLE 출력을 문자열로 얻으려면 어떻게 하나요?

최신 SQLAlchemy에는 DDL 작업을 나타내는 절 구성 요소가 있습니다. 이들은 다른 SQL 표현식처럼 문자열로 렌더링할 수 있습니다:

```python
from sqlalchemy.schema import CreateTable

print(CreateTable(mytable))
```

특정 엔진에 고유한 문자열을 얻으려면 다음과 같이 합니다:

```python
print(CreateTable(mytable).compile(engine))
```

[`create_mock_engine()`](../core/engines.md#sqlalchemy.create_mock_engine "sqlalchemy.create_mock_engine")으로 사용할 수 있는 특수한 형태의 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")도 있습니다. 다음 레시피를 사용하면 메타데이터 생성 순서 전체를 문자열로 덤프할 수 있습니다:

```python
from sqlalchemy import create_mock_engine

def dump(sql, *multiparams, **params):
    print(sql.compile(dialect=engine.dialect))

engine = create_mock_engine("postgresql+psycopg2://", dump)
metadata_obj.create_all(engine, checkfirst=False)
```

[Alembic](https://alembic.sqlalchemy.org) 도구는 데이터베이스 마이그레이션을 SQL 스크립트로 렌더링하는 “오프라인” SQL 생성 모드도 지원합니다.

## 특정 동작/구성을 제공하기 위해 Table/Column의 서브클래스를 만들려면 어떻게 하나요?

[`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")은 직접 서브클래스를 만들기에 좋은 대상이 아닙니다. 그러나 생성 함수를 사용하여 생성 시 동작을 얻고, 연결 이벤트를 사용하여 제약 조건 규칙이나 명명 규칙처럼 스키마 객체 사이의 연결과 관련된 동작을 얻는 간단한 방법이 있습니다. 이러한 기법 다수의 예는 [명명 규칙](https://www.sqlalchemy.org/trac/wiki/UsageRecipes/NamingConventions)에서 볼 수 있습니다.
