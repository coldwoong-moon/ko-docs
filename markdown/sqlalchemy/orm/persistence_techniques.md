<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/persistence_techniques.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 추가 영속화 기법

## 플러시에 SQL 삽입/업데이트 표현식 포함하기

이 기능을 사용하면 데이터베이스 열의 값을 리터럴 값 대신 SQL 표현식으로 설정할 수 있습니다. 원자적 업데이트, 저장 프로시저 호출 등에 특히 유용합니다. 어트리뷰트에 표현식을 할당하기만 하면 됩니다:

```python
class SomeClass(Base):
    __tablename__ = "some_table"

    # ...

    value = mapped_column(Integer)

someobject = session.get(SomeClass, 5)

# set 'value' attribute to a SQL expression adding one
someobject.value = SomeClass.value + 1

# issues "UPDATE some_table SET value=value+1"
session.commit()
```

이 기법은 INSERT 문과 UPDATE 문 모두에서 동작합니다. 플러시/커밋 작업 후 위의 `someobject`에 있는 `value` 어트리뷰트는 만료되므로, 다음에 접근할 때 새로 생성된 값이 데이터베이스에서 로드됩니다.

이 기능은 기본 키 열과 함께 동작하는 것도 조건부로 지원합니다. RETURNING을 지원하는 백엔드(Oracle Database, SQL Server, MariaDB 10.5, SQLite 3.35 포함)에서는 기본 키 열에도 SQL 표현식을 할당할 수 있습니다. 이를 통해 SQL 표현식이 평가될 뿐 아니라, INSERT 시 기본 키 값을 수정하는 서버 측 트리거가 있어도 ORM이 객체의 기본 키의 일부로 값을 성공적으로 가져올 수 있습니다:

```python
class Foo(Base):
    __tablename__ = "foo"
    pk = mapped_column(Integer, primary_key=True)
    bar = mapped_column(Integer)

e = create_engine("postgresql+psycopg2://scott:tiger@localhost/test", echo=True)
Base.metadata.create_all(e)

session = Session(e)

foo = Foo(pk=sql.select(sql.func.coalesce(sql.func.max(Foo.pk) + 1, 1)))
session.add(foo)
session.commit()
```

PostgreSQL에서 위의 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 다음 INSERT를 내보냅니다.

```sql
INSERT INTO foo (foopk, bar) VALUES
((SELECT coalesce(max(foo.foopk) + %(max_1)s, %(coalesce_2)s) AS coalesce_1
FROM foo), %(bar)s) RETURNING foo.foopk
```

## Session과 함께 SQL 표현식 사용하기

SQL 표현식과 문자열은 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.session.Session")의 트랜잭션 문맥 안에서 실행할 수 있습니다. 가장 쉬운 방법은 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")이나 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")과 같은 방식으로 [`CursorResult`](../core/connections.md#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")를 반환하는 [`Session.execute()`](session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 메서드를 사용하는 것입니다:

```python
Session = sessionmaker(bind=engine)
session = Session()

# execute a string statement
result = session.execute(text("select * from table where id=:id"), {"id": 7})

# execute a SQL expression construct
result = session.execute(select(mytable).where(mytable.c.id == 7))
```

[`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.session.Session")이 보유한 현재 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")은 [`Session.connection()`](session_api.md#sqlalchemy.orm.Session.connection "sqlalchemy.orm.Session.connection") 메서드를 사용하여 접근할 수 있습니다:

```python
connection = session.connection()
```

위의 예는 하나의 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")이나 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에 바인딩된 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 다룹니다. 여러 엔진에 바인딩되었거나 전혀 바인딩되지 않은(즉 바인딩된 메타데이터에 의존하는) [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 사용하여 문을 실행하려면, [`Session.execute()`](session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")와 [`Session.connection()`](session_api.md#sqlalchemy.orm.Session.connection "sqlalchemy.orm.Session.connection") 모두 바인드 인수의 딕셔너리 [`Session.execute.bind_arguments`](session_api.md#sqlalchemy.orm.Session.execute.params.bind_arguments "sqlalchemy.orm.Session.execute")를 받습니다. 여기에는 매핑된 클래스나 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 인스턴스가 전달되는 “mapper”를 포함할 수 있으며, 이는 원하는 엔진에 맞는 적절한 문맥을 찾는 데 사용됩니다:

```python
Session = sessionmaker()
session = Session()

# need to specify mapper or class when executing
result = session.execute(
    text("select * from table where id=:id"),
    {"id": 7},
    bind_arguments={"mapper": MyMappedClass},
)

result = session.execute(
    select(mytable).where(mytable.c.id == 7), bind_arguments={"mapper": MyMappedClass}
)

connection = session.connection(MyMappedClass)
```

버전 1.4에서 변경: [`Session.execute()`](session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")의 `mapper` 인수와 `clause` 인수는 이제 [`Session.execute.bind_arguments`](session_api.md#sqlalchemy.orm.Session.execute.params.bind_arguments "sqlalchemy.orm.Session.execute") 매개변수로 보내는 딕셔너리의 일부로 전달됩니다. 이전 인수도 여전히 받아들여지지만 이 사용법은 사용 중단되었습니다.

## 기본값이 있는 열에 NULL 강제하기

ORM은 객체에 한 번도 설정하지 않은 어트리뷰트를 “기본값” 사례로 간주하며, 이 어트리뷰트는 INSERT 문에서 생략됩니다:

```python
class MyObject(Base):
    __tablename__ = "my_table"
    id = mapped_column(Integer, primary_key=True)
    data = mapped_column(String(50), nullable=True)

obj = MyObject(id=1)
session.add(obj)
session.commit()  # INSERT with the 'data' column omitted; the database
# itself will persist this as the NULL value
```

INSERT에서 열을 생략하면 열에 NULL 값이 설정됩니다. *다만* 열에 기본값이 설정되어 있으면 기본값이 영속화됩니다. 이는 서버 측 기본값이 있는 순수 SQL의 관점에서도, 클라이언트 측 및 서버 측 기본값이 있는 SQLAlchemy 삽입 동작에서도 마찬가지입니다:

```python
class MyObject(Base):
    __tablename__ = "my_table"
    id = mapped_column(Integer, primary_key=True)
    data = mapped_column(String(50), nullable=True, server_default="default")

obj = MyObject(id=1)
session.add(obj)
session.commit()  # INSERT with the 'data' column omitted; the database
# itself will persist this as the value 'default'
```

그러나 ORM에서는 객체에 Python 값 `None`을 명시적으로 할당하더라도 값이 한 번도 할당되지 않은 것과 **똑같이** 취급합니다:

```python
class MyObject(Base):
    __tablename__ = "my_table"
    id = mapped_column(Integer, primary_key=True)
    data = mapped_column(String(50), nullable=True, server_default="default")

obj = MyObject(id=1, data=None)
session.add(obj)
session.commit()  # INSERT with the 'data' column explicitly set to None;
# the ORM still omits it from the statement and the
# database will still persist this as the value 'default'
```

위의 작업은 `None`을 전달했는데도 `data` 열에 SQL NULL이 아니라 서버 기본값 `"default"`를 영속화합니다. 이는 많은 애플리케이션이 당연한 것으로 가정하는 ORM의 오랜 동작입니다.

그렇다면 열에 기본값이 있더라도 이 열에 실제로 NULL을 넣고 싶다면 어떻게 해야 할까요? 두 가지 방법이 있습니다. 하나는 인스턴스별 수준에서 [`null`](../core/sqlelement.md#sqlalchemy.sql.expression.null "sqlalchemy.sql.expression.null") SQL 구성 요소를 사용하여 어트리뷰트를 할당하는 것입니다:

```python
from sqlalchemy import null

obj = MyObject(id=1, data=null())
session.add(obj)
session.commit()  # INSERT with the 'data' column explicitly set as null();
# the ORM uses this directly, bypassing all client-
# and server-side defaults, and the database will
# persist this as the NULL value
```

[`null`](../core/sqlelement.md#sqlalchemy.sql.expression.null "sqlalchemy.sql.expression.null") SQL 구성 요소는 항상 대상 INSERT 문에 직접 있는 SQL NULL 값으로 변환됩니다.

Python 값 `None`을 사용하면서 열 기본값이 있더라도 이 역시 NULL로 영속화되게 하고 싶다면, Core 수준 수정자 [`TypeEngine.evaluates_none()`](../core/type_api.md#sqlalchemy.types.TypeEngine.evaluates_none "sqlalchemy.types.TypeEngine.evaluates_none")을 사용하여 ORM을 구성할 수 있습니다. 이는 ORM이 `None` 값을 “누락된” 값으로 생략하지 않고 다른 값과 똑같이 취급하여 그대로 전달해야 하는 타입을 나타냅니다:

```python
class MyObject(Base):
    __tablename__ = "my_table"
    id = mapped_column(Integer, primary_key=True)
    data = mapped_column(
        String(50).evaluates_none(),  # indicate that None should always be passed
        nullable=True,
        server_default="default",
    )

obj = MyObject(id=1, data=None)
session.add(obj)
session.commit()  # INSERT with the 'data' column explicitly set to None;
# the ORM uses this directly, bypassing all client-
# and server-side defaults, and the database will
# persist this as the NULL value
```

None 평가하기

[`TypeEngine.evaluates_none()`](../core/type_api.md#sqlalchemy.types.TypeEngine.evaluates_none "sqlalchemy.types.TypeEngine.evaluates_none") 수정자는 주로 Python 값 “None”이 의미를 갖는 타입을 알리기 위한 것이며, 대표적인 예는 SQL NULL 대신 JSON `null` 값을 영속화하려고 할 수 있는 JSON 타입입니다. 여기서는 특별한 타입 수준 동작이 할당되지 않았더라도 `None`이 있을 때마다 타입에 전달하고 싶다는 것을 ORM에 알리기 위해 용도를 약간 바꾸어 사용합니다.

## 서버가 생성한 기본값 가져오기

[서버가 호출하는 DDL 명시적 기본값 표현식](../core/defaults.md#server-defaults) 섹션과 [암묵적으로 생성되는 값, 타임스탬프, 트리거되는 열 표시하기](../core/defaults.md#triggered-columns) 섹션에서 소개했듯이, Core는 INSERT 시, 그리고 덜 흔하게는 UPDATE 문 실행 시 데이터베이스 자체가 값을 생성하는 데이터베이스 열의 개념을 지원합니다. ORM은 플러시할 때 이렇게 새로 생성된 값을 가져올 수 있도록 이러한 열을 지원합니다. 서버가 생성하는 기본 키 열의 경우 이 동작이 필수입니다. 객체가 영속화되면 ORM이 그 객체의 기본 키를 알아야 하기 때문입니다.

대부분의 경우 데이터베이스가 자동으로 값을 생성하는 기본 키 열은 단순한 정수 열이며, 데이터베이스는 이를 이른바 “자동 증가” 열이나 열과 연관된 시퀀스로 구현합니다. SQLAlchemy Core 안의 모든 데이터베이스 방언은 이러한 기본 키 값을 가져오는 방법을 지원하며, 이는 Python DBAPI에 고유한 경우가 많고 일반적으로 이 과정은 자동입니다. 이에 관한 자세한 문서는 [`Column.autoincrement`](../core/metadata.md#sqlalchemy.schema.Column.params.autoincrement "sqlalchemy.schema.Column")에 있습니다.

기본 키 열이 아니거나 단순한 자동 증가 정수 열이 아닌 서버 생성 열의 경우, ORM이 값을 가져올 수 있게 하는 적절한 `server_default` 지시어로 열을 표시해야 합니다. 그러나 모든 방법이 모든 백엔드에서 지원되는 것은 아니므로 적절한 방법을 사용하도록 주의해야 합니다. 답해야 할 두 가지 질문은 1. 이 열이 기본 키의 일부인지, 2. 데이터베이스가 RETURNING이나 “OUTPUT inserted” 같은 동등한 기능을 지원하는지입니다. 이들은 INSERT 문이나 UPDATE 문이 호출될 때 서버가 생성한 값을 동시에 반환하는 SQL 구문입니다. RETURNING은 현재 PostgreSQL, Oracle Database, MariaDB 10.5, SQLite 3.35, SQL Server가 지원합니다.

### 사례 1: 기본 키가 아니며, RETURNING이나 동등한 기능이 지원되는 경우

이 경우 열을 [`FetchedValue`](../core/defaults.md#sqlalchemy.schema.FetchedValue "sqlalchemy.schema.FetchedValue")나 명시적인 [`Column.server_default`](../core/metadata.md#sqlalchemy.schema.Column.params.server_default "sqlalchemy.schema.Column")로 표시해야 합니다. [`Mapper.eager_defaults`](mapping_api.md#sqlalchemy.orm.Mapper.params.eager_defaults "sqlalchemy.orm.Mapper") 매개변수가 `True`로 설정되어 있거나, 기본 설정인 `"auto"`로 두었고 방언이 RETURNING과 [insertmanyvalues](../core/connections.md#engine-insertmanyvalues)를 모두 지원하는 경우, ORM은 INSERT 문을 수행할 때 이러한 열을 RETURNING 절에 자동으로 추가합니다:

```python
class MyModel(Base):
    __tablename__ = "my_table"

    id = mapped_column(Integer, primary_key=True)

    # server-side SQL date function generates a new timestamp
    timestamp = mapped_column(DateTime(), server_default=func.now())

    # some other server-side function not named here, such as a trigger,
    # populates a value into this column during INSERT
    special_identifier = mapped_column(String(50), server_default=FetchedValue())

    # set eager defaults to True.  This is usually optional, as if the
    # backend supports RETURNING + insertmanyvalues, eager defaults
    # will take place regardless on INSERT
    __mapper_args__ = {"eager_defaults": True}
```

위에서 클라이언트 측에서 “timestamp”나 “special_identifier”에 명시적인 값을 지정하지 않는 INSERT 문은, “timestamp” 열과 “special_identifier” 열을 RETURNING 절에 포함하므로 즉시 사용할 수 있습니다. PostgreSQL 데이터베이스에서 위 테이블에 대한 INSERT는 다음과 같습니다.

```sql
INSERT INTO my_table DEFAULT VALUES RETURNING my_table.id, my_table.timestamp, my_table.special_identifier
```

버전 2.0.0rc1에서 변경: 이제 [`Mapper.eager_defaults`](mapping_api.md#sqlalchemy.orm.Mapper.params.eager_defaults "sqlalchemy.orm.Mapper") 매개변수의 기본값은 새 설정 `"auto"`이며, 기반 데이터베이스가 RETURNING과 [insertmanyvalues](../core/connections.md#engine-insertmanyvalues)를 모두 지원하면 INSERT 시 서버가 생성한 기본값을 가져오는 데 RETURNING을 자동으로 사용합니다.

참고

[`Mapper.eager_defaults`](mapping_api.md#sqlalchemy.orm.Mapper.params.eager_defaults "sqlalchemy.orm.Mapper")의 `"auto"` 값은 INSERT 문에만 적용됩니다. UPDATE 문은 RETURNING을 사용할 수 있더라도 [`Mapper.eager_defaults`](mapping_api.md#sqlalchemy.orm.Mapper.params.eager_defaults "sqlalchemy.orm.Mapper")를 `True`로 설정하지 않으면 사용하지 않습니다. UPDATE에는 “insertmanyvalues”에 해당하는 기능이 없어서, UPDATE RETURNING을 사용하려면 UPDATE되는 각 행마다 UPDATE 문을 개별적으로 내보내야 하기 때문입니다.

### 사례 2: 테이블에 RETURNING과 호환되지 않는 트리거 생성 값이 포함된 경우

[`Mapper.eager_defaults`](mapping_api.md#sqlalchemy.orm.Mapper.params.eager_defaults "sqlalchemy.orm.Mapper")의 `"auto"` 설정은 RETURNING을 지원하는 백엔드가 보통 새로 생성된 기본값을 가져오기 위해 INSERT 문에 RETURNING을 사용한다는 뜻입니다. 그러나 트리거를 사용하여 생성되는 서버 생성 값에는 RETURNING을 사용할 수 없는 제한이 있습니다.

- SQL Server는 트리거가 생성한 값을 가져오기 위해 INSERT 문에서 RETURNING을 사용하는 것을 허용하지 않으며 문이 실패합니다.
- SQLite에는 RETURNING을 트리거와 결합하여 사용하는 데 제한이 있어서 RETURNING 절에서 INSERT된 값을 사용할 수 없습니다.
- 다른 백엔드에도 트리거나 다른 종류의 서버 생성 값과 함께 사용하는 RETURNING에 제한이 있을 수 있습니다.

서버가 생성한 기본값뿐 아니라 ORM이 특정 테이블에 RETURNING을 절대 사용하지 않도록 하는 것까지 포함하여 이러한 값에 대한 RETURNING 사용을 비활성화하려면, 매핑된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 [`Table.implicit_returning`](../core/metadata.md#sqlalchemy.schema.Table.params.implicit_returning "sqlalchemy.schema.Table")을 `False`로 지정합니다. 선언적 매핑을 사용하면 다음과 같습니다:

```python
class MyModel(Base):
    __tablename__ = "my_table"

    id: Mapped[int] = mapped_column(primary_key=True)
    data: Mapped[str] = mapped_column(String(50))

    # assume a database trigger populates a value into this column
    # during INSERT
    special_identifier = mapped_column(String(50), server_default=FetchedValue())

    # disable all use of RETURNING for the table
    __table_args__ = {"implicit_returning": False}
```

pyodbc 드라이버를 사용하는 SQL Server에서 위 테이블에 대한 INSERT는 RETURNING을 사용하지 않고 SQL Server `scope_identity()` 함수를 사용하여 새로 생성된 기본 키 값을 가져옵니다.

```sql
INSERT INTO my_table (data) VALUES (?); select scope_identity()
```

더 보기

[INSERT 동작](../dialects/mssql.md#mssql-insert-behavior) - 새로 생성된 기본 키 값을 가져오는 SQL Server 방언의 방법에 관한 배경 설명

### 사례 3: 기본 키가 아니며, RETURNING이나 동등한 기능이 지원되지 않거나 필요하지 않은 경우

이 경우는 위의 사례 1과 같지만 보통 [`Mapper.eager_defaults`](mapping_api.md#sqlalchemy.orm.Mapper.params.eager_defaults "sqlalchemy.orm.Mapper")를 사용하지 않는 것이 좋습니다. RETURNING 지원이 없을 때 현재 구현은 행마다 SELECT를 내보내므로 성능이 좋지 않기 때문입니다. 따라서 아래 매핑에서는 이 매개변수를 생략합니다:

```python
class MyModel(Base):
    __tablename__ = "my_table"

    id = mapped_column(Integer, primary_key=True)
    timestamp = mapped_column(DateTime(), server_default=func.now())

    # assume a database trigger populates a value into this column
    # during INSERT
    special_identifier = mapped_column(String(50), server_default=FetchedValue())
```

RETURNING이나 “insertmanyvalues”를 지원하지 않는 백엔드에서 위의 매핑으로 레코드를 INSERT한 후, “timestamp” 열과 “special_identifier” 열은 비어 있는 상태로 남으며 플러시 후 처음 접근할 때 두 번째 SELECT 문으로 가져옵니다. 즉 “만료된” 것으로 표시됩니다.

[`Mapper.eager_defaults`](mapping_api.md#sqlalchemy.orm.Mapper.params.eager_defaults "sqlalchemy.orm.Mapper")를 명시적으로 `True` 값으로 제공했고 백엔드 데이터베이스가 RETURNING이나 동등한 기능을 지원하지 않으면, ORM은 새로 생성된 값을 가져오기 위해 INSERT 문 바로 뒤에 SELECT 문을 내보냅니다. 현재 ORM에는 RETURNING을 사용할 수 없을 때 새로 삽입된 많은 행을 일괄로 SELECT하는 기능이 없습니다. 이는 필요하지 않을 수 있는 추가 SELECT 문을 플러시 과정에 더하므로 보통 바람직하지 않습니다. 위의 매핑에서 [`Mapper.eager_defaults`](mapping_api.md#sqlalchemy.orm.Mapper.params.eager_defaults "sqlalchemy.orm.Mapper") 플래그를 True로 설정하고 (MariaDB가 아닌) MySQL에 사용하면 플러시할 때 다음과 같은 SQL이 만들어집니다.

```sql
INSERT INTO my_table () VALUES ()

-- when eager_defaults **is** used, but RETURNING is not supported
SELECT my_table.timestamp AS my_table_timestamp, my_table.special_identifier AS my_table_special_identifier
FROM my_table WHERE my_table.id = %s
```

SQLAlchemy의 향후 릴리스에서는 RETURNING이 없을 때 많은 행을 하나의 SELECT 문으로 일괄 처리하여 적극적 기본값의 효율을 개선하려고 할 수 있습니다.

### 사례 4: 기본 키이며, RETURNING이나 동등한 기능이 지원되는 경우

서버가 생성한 값이 있는 기본 키 열은 INSERT 즉시 가져와야 합니다. ORM은 기본 키 값이 있는 행에만 접근할 수 있으므로, 서버가 기본 키를 생성하면 ORM에는 INSERT 즉시 그 새 값을 가져올 방법이 필요합니다.

위에서 언급했듯이 정수 “자동 증가” 열은 물론 [`Identity`](../core/defaults.md#sqlalchemy.schema.Identity "sqlalchemy.schema.Identity")로 표시한 열과 PostgreSQL SERIAL 같은 특수 구성 요소의 경우, Core가 이러한 타입을 자동으로 처리합니다. RETURNING이 지원되지 않는 데이터베이스에는 “마지막으로 삽입된 id”를 가져오는 함수가 있으며, RETURNING이 지원되면 SQLAlchemy는 이를 사용합니다.

예를 들어 열이 [`Identity`](../core/defaults.md#sqlalchemy.schema.Identity "sqlalchemy.schema.Identity")로 표시된 Oracle Database를 사용하면, 새 기본 키 값을 가져오는 데 RETURNING이 자동으로 사용됩니다:

```python
class MyOracleModel(Base):
    __tablename__ = "my_table"

    id: Mapped[int] = mapped_column(Identity(), primary_key=True)
    data: Mapped[str] = mapped_column(String(50))
```

Oracle Database에서 위와 같은 모델에 대한 INSERT는 다음과 같습니다.

```sql
INSERT INTO my_table (data) VALUES (:data) RETURNING my_table.id INTO :ret_0
```

SQLAlchemy는 “data” 필드에 대한 INSERT를 렌더링하지만 RETURNING 절에는 “id”만 포함합니다. 따라서 “id”의 서버 측 생성이 일어나고 새 값이 즉시 반환됩니다.

서버 측 함수나 트리거가 생성하는 정수가 아닌 값과, 명시적 시퀀스와 트리거를 포함하여 테이블 자체 외부의 구성 요소에서 오는 정수 값의 경우, 테이블 메타데이터에 서버 기본값 생성을 표시해야 합니다. 다시 Oracle Database를 예로 들면, [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 구성 요소를 사용하여 명시적 시퀀스의 이름을 지정하는, 위와 비슷한 테이블을 보여 줄 수 있습니다:

```python
class MyOracleModel(Base):
    __tablename__ = "my_table"

    id: Mapped[int] = mapped_column(Sequence("my_oracle_seq"), primary_key=True)
    data: Mapped[str] = mapped_column(String(50))
```

Oracle Database에서 이 버전의 모델에 대한 INSERT는 다음과 같습니다.

```sql
INSERT INTO my_table (id, data) VALUES (my_oracle_seq.nextval, :data) RETURNING my_table.id INTO :ret_0
```

위에서 SQLAlchemy는 기본 키 열에 `my_sequence.nextval`을 렌더링하여 새 기본 키 생성에 사용되게 하고, RETURNING도 사용하여 새 값을 즉시 돌려받습니다.

트리거를 사용하거나 새 값을 만드는 데이터베이스 고유의 데이터 타입을 사용할 때처럼 데이터의 원천이 단순한 SQL 함수나 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")로 나타나지 않는 경우, 열 정의 안에 [`FetchedValue`](../core/defaults.md#sqlalchemy.schema.FetchedValue "sqlalchemy.schema.FetchedValue")를 사용하여 값을 생성하는 기본값이 있음을 나타낼 수 있습니다. 아래는 SQL Server TIMESTAMP 열을 기본 키로 사용하는 모델입니다. SQL Server에서 이 데이터 타입은 새 값을 자동으로 생성하므로, [`Column.server_default`](../core/metadata.md#sqlalchemy.schema.Column.params.server_default "sqlalchemy.schema.Column") 매개변수에 [`FetchedValue`](../core/defaults.md#sqlalchemy.schema.FetchedValue "sqlalchemy.schema.FetchedValue")를 지정하여 테이블 메타데이터에 이를 나타냅니다:

```python
class MySQLServerModel(Base):
    __tablename__ = "my_table"

    timestamp: Mapped[datetime.datetime] = mapped_column(
        TIMESTAMP(), server_default=FetchedValue(), primary_key=True
    )
    data: Mapped[str] = mapped_column(String(50))
```

SQL Server에서 위 테이블에 대한 INSERT는 다음과 같습니다.

```sql
INSERT INTO my_table (data) OUTPUT inserted.timestamp VALUES (?)
```

### 사례 5: 기본 키이며, RETURNING이나 동등한 기능이 지원되지 않는 경우

이 영역에서는 서버에서 기본값을 생성하는 어떤 수단이 있지만 데이터베이스의 일반적인 자동 증가 루틴 밖에 있는, MySQL 같은 데이터베이스의 행을 생성합니다. 이 경우 SQLAlchemy가 기본값을 “미리 실행”할 수 있도록 해야 하며, 이는 명시적인 SQL 표현식이어야 한다는 뜻입니다.

참고

이 섹션에서는 MySQL의 datetime 값과 관련된 여러 레시피를 보여 줍니다. 이 백엔드의 datetime 데이터 타입에는 보여 줄 만한 독특한 추가 요구 사항이 있기 때문입니다. 그러나 MySQL은 일반적인 단일 열 자동 증가 정수 값이 아닌, 기본 키로 사용하는 *모든* 자동 생성 데이터 타입에 명시적인 “미리 실행되는” 기본값 생성기를 필요로 한다는 점을 기억하세요.

#### DateTime 기본 키를 사용하는 MySQL

MySQL의 [`DateTime`](../core/type_basics.md#sqlalchemy.types.DateTime "sqlalchemy.types.DateTime") 열을 예로 들어, “NOW()” SQL 함수를 사용하여 미리 실행이 지원되는 명시적 기본값을 추가합니다:

```python
class MyModel(Base):
    __tablename__ = "my_table"

    timestamp = mapped_column(DateTime(), default=func.now(), primary_key=True)
```

위에서는 “NOW()” 함수를 선택하여 datetime 값을 열에 전달합니다. 위에서 생성되는 SQL은 다음과 같습니다.

```sql
SELECT now() AS anon_1
INSERT INTO my_table (timestamp) VALUES (%s)
('2018-08-09 13:08:46',)
```

#### TIMESTAMP 기본 키를 사용하는 MySQL

MySQL에서 [`TIMESTAMP`](../core/type_basics.md#sqlalchemy.types.TIMESTAMP "sqlalchemy.types.TIMESTAMP") 데이터 타입을 사용하면, MySQL은 보통 서버 측 기본값을 이 데이터 타입과 자동으로 연관시킵니다. 그러나 이를 기본 키로 사용하면 직접 함수를 실행하지 않는 한 Core가 새로 생성된 값을 가져올 수 없습니다. MySQL의 [`TIMESTAMP`](../core/type_basics.md#sqlalchemy.types.TIMESTAMP "sqlalchemy.types.TIMESTAMP")는 실제로 이진 값을 저장하므로, 열에 영속화할 수 있는 이진 값을 가져오려면 “NOW()” 사용에 “CAST”를 추가해야 합니다:

```python
from sqlalchemy import cast, Binary

class MyModel(Base):
    __tablename__ = "my_table"

    timestamp = mapped_column(
        TIMESTAMP(), default=cast(func.now(), Binary), primary_key=True
    )
```

위에서는 “NOW()” 함수를 선택하는 것 외에도, 반환 값이 이진이 되도록 [`cast()`](../core/sqlelement.md#sqlalchemy.sql.expression.cast "sqlalchemy.sql.expression.cast")와 함께 `Binary` 데이터 타입을 추가로 사용합니다. 위에서 INSERT 안에 렌더링되는 SQL은 다음과 같습니다.

```sql
SELECT CAST(now() AS BINARY) AS anon_1
INSERT INTO my_table (timestamp) VALUES (%s)
(b'2018-08-09 13:08:46',)
```

더 보기

[열 INSERT/UPDATE 기본값](../core/defaults.md#metadata-defaults-toplevel)

### INSERT나 UPDATE에 사용되는 클라이언트 호출 SQL 표현식을 적극적으로 가져오는 것에 관한 참고 사항

앞의 예들은 DDL 안에 기본값 생성 함수를 포함하는 테이블을 만들기 위해 [`Column.server_default`](../core/metadata.md#sqlalchemy.schema.Column.params.server_default "sqlalchemy.schema.Column")를 사용하는 것을 나타냅니다.

SQLAlchemy는 [클라이언트가 호출하는 SQL 표현식](../core/defaults.md#defaults-client-invoked-sql)에 문서화된 DDL이 아닌 서버 측 기본값도 지원합니다. 이러한 “클라이언트 호출 SQL 표현식”은 [`Column.default`](../core/metadata.md#sqlalchemy.schema.Column.params.default "sqlalchemy.schema.Column") 매개변수와 [`Column.onupdate`](../core/metadata.md#sqlalchemy.schema.Column.params.onupdate "sqlalchemy.schema.Column") 매개변수로 설정합니다.

현재 이러한 SQL 표현식에는 ORM 안에서 진짜 서버 측 기본값과 같은 제한이 적용됩니다. 이 표현식이 DDL 서버 기본값이 아니고 SQLAlchemy 자체가 능동적으로 렌더링하더라도, [`FetchedValue`](../core/defaults.md#sqlalchemy.schema.FetchedValue "sqlalchemy.schema.FetchedValue") 지시어가 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")과 연관되어 있지 않으면 [`Mapper.eager_defaults`](mapping_api.md#sqlalchemy.orm.Mapper.params.eager_defaults "sqlalchemy.orm.Mapper")가 `"auto"`나 `True`로 설정되어 있을 때 RETURNING으로 적극적으로 가져오지 않습니다. 이 제한은 향후 SQLAlchemy 릴리스에서 해결될 수 있습니다.

[`Column.default`](../core/metadata.md#sqlalchemy.schema.Column.params.default "sqlalchemy.schema.Column")와 [`Column.onupdate`](../core/metadata.md#sqlalchemy.schema.Column.params.onupdate "sqlalchemy.schema.Column")에 SQL 표현식을 사용하는 동시에 [`Column.server_default`](../core/metadata.md#sqlalchemy.schema.Column.params.server_default "sqlalchemy.schema.Column")나 [`Column.server_onupdate`](../core/metadata.md#sqlalchemy.schema.Column.params.server_onupdate "sqlalchemy.schema.Column")에 [`FetchedValue`](../core/defaults.md#sqlalchemy.schema.FetchedValue "sqlalchemy.schema.FetchedValue") 구성 요소를 적용할 수 있습니다. 아래 예에서는 `func.now()` 구성 요소를 [`Column.default`](../core/metadata.md#sqlalchemy.schema.Column.params.default "sqlalchemy.schema.Column")와 [`Column.onupdate`](../core/metadata.md#sqlalchemy.schema.Column.params.onupdate "sqlalchemy.schema.Column")의 클라이언트 호출 SQL 표현식으로 사용합니다. [`Mapper.eager_defaults`](mapping_api.md#sqlalchemy.orm.Mapper.params.eager_defaults "sqlalchemy.orm.Mapper")의 동작에 사용 가능할 때 RETURNING으로 이 값을 가져오는 것이 포함되게 하려면, [`Column.server_default`](../core/metadata.md#sqlalchemy.schema.Column.params.server_default "sqlalchemy.schema.Column")와 [`Column.server_onupdate`](../core/metadata.md#sqlalchemy.schema.Column.params.server_onupdate "sqlalchemy.schema.Column")에 [`FetchedValue`](../core/defaults.md#sqlalchemy.schema.FetchedValue "sqlalchemy.schema.FetchedValue")를 사용하여 값을 가져오도록 합니다:

```python
class MyModel(Base):
    __tablename__ = "my_table"

    id = mapped_column(Integer, primary_key=True)

    created = mapped_column(
        DateTime(), default=func.now(), server_default=FetchedValue()
    )
    updated = mapped_column(
        DateTime(),
        onupdate=func.now(),
        server_default=FetchedValue(),
        server_onupdate=FetchedValue(),
    )

    __mapper_args__ = {"eager_defaults": True}
```

위와 비슷한 매핑을 사용하면, INSERT와 UPDATE를 위해 ORM이 렌더링하는 SQL의 RETURNING 절에 `created`와 `updated`가 포함됩니다.

```sql
INSERT INTO my_table (created) VALUES (now()) RETURNING my_table.id, my_table.created, my_table.updated

UPDATE my_table SET updated=now() WHERE my_table.id = %(my_table_id)s RETURNING my_table.updated
```

## INSERT, UPDATE, ON CONFLICT(즉 upsert)를 사용하여 ORM 객체 반환하기

SQLAlchemy 2.0에는 ORM을 사용하는 여러 종류의 INSERT, UPDATE, upsert 문을 실행하는 향상된 기능이 포함되어 있습니다. 문서는 [ORM을 사용하는 INSERT, UPDATE, DELETE 문](queryguide/dml.md)을 참고하세요. upsert는 [ORM “upsert” 문](queryguide/dml.md#orm-queryguide-upsert)를 참고하세요.

### RETURNING과 함께 PostgreSQL ON CONFLICT를 사용하여 upsert된 ORM 객체 반환하기

이 섹션은 [ORM “upsert” 문](queryguide/dml.md#orm-queryguide-upsert)로 이동했습니다.

## 분할 전략 (예: Session마다 여러 데이터베이스 백엔드)

### 간단한 수직 분할

수직 분할은 [`Session.binds`](session_api.md#sqlalchemy.orm.Session.params.binds "sqlalchemy.orm.Session") 인수로 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 구성하여 서로 다른 클래스, 클래스 계층, 매핑된 테이블을 여러 데이터베이스에 배치합니다. 이 인수는 ORM 매핑된 클래스, 매핑된 계층 안의 임의의 클래스(선언적 기반 클래스나 믹스인 등), [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체, [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체를 어떤 조합으로든 키로 포함하는 딕셔너리를 받으며, 이 키는 보통 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체를, 드물게는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체를 대상으로 참조합니다. [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 특정 종류의 매핑된 클래스를 대신하여 SQL을 내보내야 할 때마다 적절한 데이터베이스 연결의 원천을 찾기 위해 이 딕셔너리를 참조합니다:

```python
engine1 = create_engine("postgresql+psycopg2://db1")
engine2 = create_engine("postgresql+psycopg2://db2")

Session = sessionmaker()

# bind User operations to engine 1, Account operations to engine 2
Session.configure(binds={User: engine1, Account: engine2})

session = Session()
```

위에서 어느 클래스에 대한 SQL 작업이든 그 클래스에 연결된 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 사용합니다. 이 기능은 읽기 작업과 쓰기 작업 모두에 걸쳐 포괄적입니다. (요청된 항목 목록의 첫 번째 엔티티를 살펴보아 결정되는) `engine1`에 매핑된 엔티티에 대한 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")는 `engine1`을 사용하여 쿼리를 실행합니다. 플러시 작업은 `User` 타입과 `Account` 타입의 객체를 플러시할 때 클래스별로 **두** 엔진을 모두 사용합니다.

더 흔한 경우에는 보통 서로 다른 데이터베이스 연결로 향하는 작업을 구별하는 데 사용할 수 있는 기반 클래스나 믹스인 클래스가 있습니다. [`Session.binds`](session_api.md#sqlalchemy.orm.Session.params.binds "sqlalchemy.orm.Session") 인수는 임의의 Python 클래스를 키로 받을 수 있으며, 특정 매핑된 클래스의 `__mro__`(Python 메서드 결정 순서)에 있으면 그 클래스가 사용됩니다. 두 선언적 기반이 서로 다른 두 데이터베이스 연결을 나타낸다고 가정합니다:

```python
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Session

class BaseA(DeclarativeBase):
    pass

class BaseB(DeclarativeBase):
    pass

class User(BaseA): ...

class Address(BaseA): ...

class GameInfo(BaseB): ...

class GameStats(BaseB): ...

Session = sessionmaker()

# all User/Address operations will be on engine 1, all
# Game operations will be on engine 2
Session.configure(binds={BaseA: engine1, BaseB: engine2})
```

위에서 `BaseA`와 `BaseB`에서 파생되는 클래스는 어떤 슈퍼클래스에서 파생되는지에 따라 SQL 작업이 두 엔진 중 하나로 라우팅됩니다. 둘 이상의 “바인딩된” 슈퍼클래스에서 파생되는 클래스의 경우, 대상 클래스의 계층에서 가장 높은 슈퍼클래스가 어떤 엔진을 사용할지 나타내도록 선택됩니다.

더 보기

[`Session.binds`](session_api.md#sqlalchemy.orm.Session.params.binds "sqlalchemy.orm.Session")

### 여러 엔진을 사용하는 Session의 트랜잭션 조율

여러 바인딩된 엔진을 사용할 때 주의할 점은, 한 백엔드에서 커밋이 성공한 후 다른 백엔드에서 커밋 작업이 실패할 수 있다는 것입니다. 이는 일관성 문제이며, 관계형 데이터베이스에서는 “2단계 트랜잭션”으로 해결합니다. 이는 커밋 순서에 “준비” 단계를 추가하여, 여러 데이터베이스가 실제로 트랜잭션을 완료하기 전에 커밋에 합의할 수 있게 합니다.

DBAPI의 지원이 제한적이므로, SQLAlchemy는 백엔드 전반에서 2단계 트랜잭션을 제한적으로 지원합니다. 가장 일반적으로 PostgreSQL 백엔드에서 잘 동작하고, 그보다 덜하지만 MySQL 백엔드에서도 동작하는 것으로 알려져 있습니다. 그러나 백엔드가 지원하면 [`sessionmaker`](session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")나 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 안에서 [`Session.use_twophase`](session_api.md#sqlalchemy.orm.Session.params.use_twophase "sqlalchemy.orm.Session") 플래그를 설정하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 2단계 트랜잭션 기능을 완전히 활용할 수 있습니다. 예제는 [2단계 커밋 활성화하기](session_transaction.md#session-twophase)를 참고하세요.

### 사용자 정의 수직 분할

[`Session.get_bind()`](session_api.md#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind") 메서드를 재정의하여 더 포괄적인 규칙 기반의 클래스 수준 분할을 만들 수 있습니다. 아래에서는 다음 규칙을 제공하는 사용자 정의 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 보여 줍니다.

1. 플러시 작업과 대량 “업데이트” 및 “삭제” 작업은 `leader`라는 엔진으로 전달됩니다.
2. `MyOtherClass`의 서브클래스인 객체에 대한 작업은 모두 `other` 엔진에서 일어납니다.
3. 다른 모든 클래스의 읽기 작업은 `follower1` 데이터베이스와 `follower2` 데이터베이스 중 무작위로 선택한 곳에서 일어납니다.

```python
engines = {
    "leader": create_engine("sqlite:///leader.db"),
    "other": create_engine("sqlite:///other.db"),
    "follower1": create_engine("sqlite:///follower1.db"),
    "follower2": create_engine("sqlite:///follower2.db"),
}

from sqlalchemy.sql import Update, Delete
from sqlalchemy.orm import Session, sessionmaker
import random

class RoutingSession(Session):
    def get_bind(self, mapper=None, clause=None):
        if mapper and issubclass(mapper.class_, MyOtherClass):
            return engines["other"]
        elif self._flushing or isinstance(clause, (Update, Delete)):
            # NOTE: this is for example, however in practice reader/writer
            # splits are likely more straightforward by using two distinct
            # Sessions at the top of a "reader" or "writer" operation.
            # See note below
            return engines["leader"]
        else:
            return engines[random.choice(["follower1", "follower2"])]
```

위의 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스는 [`sessionmaker`](session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")의 `class_` 인수를 사용하여 연결합니다:

```python
Session = sessionmaker(class_=RoutingSession)
```

이 방식은 [__abstract__](declarative_config.md#declarative-abstract)에서 설명하는 선언적 `__abstract__` 키워드를 사용하는 방법 등으로 여러 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체와 결합할 수 있습니다.

참고

위의 예는 문이 데이터를 기록할 것으로 예상되는지에 따라 특정 SQL 문을 이른바 “leader” 또는 “follower” 데이터베이스로 라우팅하는 것을 보여 주지만, 같은 작업 안에서 읽기와 쓰기 사이에 조율되지 않은 트랜잭션 동작을 일으키므로 실용적인 방식은 아닐 가능성이 큽니다. 실제로는 진행 중인 전체 작업 / 트랜잭션에 따라 처음부터 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 “읽기용” 또는 “쓰기용” 세션으로 생성하는 것이 가장 좋을 것입니다. 그러면 데이터를 기록할 작업은 읽기 쿼리도 같은 트랜잭션 범위 안에서 내보냅니다. 자동 커밋 연결을 사용하는 “읽기 전용” 작업용 [`sessionmaker`](session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")와, DML / COMMIT을 포함하는 “쓰기” 작업용 sessionmaker를 각각 설정하는 레시피는 [sessionmaker / 엔진 전체에 격리 설정하기](session_transaction.md#session-transaction-isolation-enginewide)의 예제를 참고하세요.

더 보기

[Django-style Database Routers in SQLAlchemy](https://techspot.zzzeek.org/2012/01/11/django-style-database-routers-in-sqlalchemy/) - [`Session.get_bind()`](session_api.md#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind")의 더 포괄적인 예에 관한 블로그 글

### 수평 분할

수평 분할은 하나의 테이블(또는 테이블 집합)의 행을 여러 데이터베이스에 분할합니다. SQLAlchemy [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 이 개념을 지원하지만, 완전히 사용하려면 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 서브클래스와 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 서브클래스를 사용해야 합니다. 이 서브클래스의 기본 버전은 [수평 샤딩](extensions/horizontal_shard.md#horizontal-sharding-toplevel) ORM 확장에서 사용할 수 있습니다. 사용 예는 [수평 샤딩](examples.md#examples-sharding)에 있습니다.

## 대량 작업

Legacy Feature

SQLAlchemy 2.0은 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 “대량 삽입” 및 “대량 업데이트” 기능을 2.0 스타일 [`Session.execute()`](session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 메서드에 통합했으며, [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소와 [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 구성 요소를 직접 사용합니다. 이전 메서드에서 새 메서드로의 마이그레이션을 보여 주는 [레거시 Session 대량 INSERT 메서드](queryguide/dml.md#orm-queryguide-legacy-bulk-insert)를 포함한 문서는 [ORM을 사용하는 INSERT, UPDATE, DELETE 문](queryguide/dml.md)을 참고하세요.
