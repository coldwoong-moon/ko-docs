<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/queryguide/dml.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

ORM 쿼리 안내

이 페이지는 [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html)의 일부입니다.

이전: [상속 매핑에 대한 SELECT 문 작성하기](inheritance.md) | 다음: [열 로딩 옵션](columns.md)

# ORM을 사용하는 INSERT, UPDATE, DELETE 문

이 문서에 관하여

이 섹션에서는 [SQLAlchemy 통합 튜토리얼](../../tutorial/index.md#unified-tutorial)에서 처음 보여 준, [매핑된 클래스 선언하기](../../tutorial/metadata.md#tutorial-declaring-mapped-classes) 섹션의 ORM 매핑과, [클래스 상속 계층 매핑하기](../inheritance.md#inheritance-toplevel) 섹션에서 보여 준 상속 매핑을 사용합니다.

[이 페이지의 ORM 설정 보기](https://docs.sqlalchemy.org/en/21/orm/queryguide/_dml_setup.html).

[`Session.execute()`](../session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 메서드는 ORM을 사용하는 [`Select`](../../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체를 처리하는 것 외에도, 많은 데이터베이스 행을 한꺼번에 INSERT, UPDATE, DELETE하는 데 쓰는 ORM을 사용하는 [`Insert`](../../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert"), [`Update`](../../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update"), [`Delete`](../../core/dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete") 객체를 여러 방식으로 받을 수 있습니다. ORM을 사용하는 “upsert”에 대한 방언별 지원도 있습니다. upsert는 이미 존재하는 행에 자동으로 UPDATE를 사용하는 INSERT 문입니다.

다음 표는 이 문서에서 설명하는 호출 형식을 요약합니다.

| ORM 사용 사례 | 사용하는 DML 구성 요소 | 데이터 전달 방법 … | RETURNING 지원 여부 | 여러 테이블 매핑 지원 여부 |
| --- | --- | --- | --- | --- |
| [ORM 대량 INSERT 문](#orm-queryguide-bulk-insert) | [`insert()`](../../core/dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert") | [`Session.execute.params`](../session_api.md#sqlalchemy.orm.Session.execute.params.params "sqlalchemy.orm.Session.execute")에 딕셔너리의 리스트 | [예](#orm-queryguide-bulk-insert-returning) | [예](#orm-queryguide-insert-joined-table-inheritance) |
| [SQL 표현식을 사용하는 ORM 대량 삽입](#orm-queryguide-bulk-insert-w-sql) | [`insert()`](../../core/dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert") | [`Insert.values()`](../../core/dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values")와 함께 [`Session.execute.params`](../session_api.md#sqlalchemy.orm.Session.execute.params.params "sqlalchemy.orm.Session.execute") | [예](#orm-queryguide-bulk-insert-w-sql) | [예](#orm-queryguide-insert-joined-table-inheritance) |
| [행별 SQL 표현식을 사용하는 ORM 대량 삽입](#orm-queryguide-insert-values) | [`insert()`](../../core/dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert") | [`Insert.values()`](../../core/dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values")에 딕셔너리의 리스트 | [예](#orm-queryguide-insert-values) | 아니요 |
| [ORM “upsert” 문](#orm-queryguide-upsert) | [`insert()`](../../core/dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert") | [`Insert.values()`](../../core/dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values")에 딕셔너리의 리스트 | [예](#orm-queryguide-upsert-returning) | 아니요 |
| [기본 키를 사용하는 ORM 대량 UPDATE](#orm-queryguide-bulk-update) | [`update()`](../../core/dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update") | [`Session.execute.params`](../session_api.md#sqlalchemy.orm.Session.execute.params.params "sqlalchemy.orm.Session.execute")에 딕셔너리의 리스트 | 아니요 | [예](#orm-queryguide-bulk-update-joined-inh) |
| [사용자 정의 WHERE 기준을 사용하는 ORM UPDATE와 DELETE](#orm-queryguide-update-delete-where) | [`update()`](../../core/dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update"), [`delete()`](../../core/dml.md#sqlalchemy.sql.expression.delete "sqlalchemy.sql.expression.delete") | [`Update.values()`](../../core/dml.md#sqlalchemy.sql.expression.Update.values "sqlalchemy.sql.expression.Update.values")에 키워드 | [예](#orm-queryguide-update-delete-where-returning) | [부분 지원, 수동 단계 필요](#orm-queryguide-update-delete-joined-inh) |

## ORM 대량 INSERT 문

[`insert()`](../../core/dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert") 구성 요소를 ORM 클래스를 기준으로 생성하여 [`Session.execute()`](../session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 메서드에 전달할 수 있습니다. [`Insert`](../../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 객체 자체와 별도로 [`Session.execute.params`](../session_api.md#sqlalchemy.orm.Session.execute.params.params "sqlalchemy.orm.Session.execute") 매개변수에 매개변수 딕셔너리의 리스트를 보내면 문에 대해 **대량 INSERT 모드**가 호출됩니다. 이는 본질적으로 많은 행에 대해 작업을 최대한 최적화한다는 뜻입니다:

```pycon+sql
>>> from sqlalchemy import insert
>>> session.execute(
...     insert(User),
...     [
...         {"name": "spongebob", "fullname": "Spongebob Squarepants"},
...         {"name": "sandy", "fullname": "Sandy Cheeks"},
...         {"name": "patrick", "fullname": "Patrick Star"},
...         {"name": "squidward", "fullname": "Squidward Tentacles"},
...         {"name": "ehkrabs", "fullname": "Eugene H. Krabs"},
...     ],
... )
INSERT INTO user_account (name, fullname) VALUES (?, ?)
[...] [('spongebob', 'Spongebob Squarepants'), ('sandy', 'Sandy Cheeks'), ('patrick', 'Patrick Star'),
('squidward', 'Squidward Tentacles'), ('ehkrabs', 'Eugene H. Krabs')]
<...>
```

매개변수 딕셔너리는 매핑된 [`Column`](../../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 선언이나 [`mapped_column()`](../mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 선언과 맞는 ORM 매핑된 어트리뷰트는 물론, [복합](../composites.md#mapper-composite) 선언에도 대응할 수 있는 키/값 쌍을 포함합니다. 두 이름이 다른 경우 키는 실제 데이터베이스 열 이름이 **아니라** **ORM 매핑된 어트리뷰트 이름**과 일치해야 합니다.

팁

ORM 대량 INSERT에서는 **각 딕셔너리가 서로 다른 키를 가질 수 있습니다**. 이 작업은 각 키 집합마다 VALUES 절이 서로 다른 여러 INSERT 문을 내보냅니다. 이는 [INSERT는 보통 “values” 절을 자동으로 생성합니다](../../tutorial/data_insert.md#tutorial-core-insert-values-clause)에서 소개했듯이 목록의 **첫 번째** 딕셔너리만 사용하여 모든 매개변수 집합에 대한 하나의 VALUES 절을 결정하는 Core [`Insert`](../../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 작업과 뚜렷하게 다릅니다.

버전 2.0에서 변경: 이제 [`Session.execute()`](../session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 메서드에 [`Insert`](../../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소를 전달하면 레거시 [`Session.bulk_insert_mappings()`](../session_api.md#sqlalchemy.orm.Session.bulk_insert_mappings "sqlalchemy.orm.Session.bulk_insert_mappings") 메서드와 같은 기능을 사용하는 “대량 삽입”이 호출됩니다. 이는 [`Insert`](../../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert")를 값의 키로 열 이름을 사용하여 Core 중심 방식으로 해석하던 1.x 계열과 비교하여 동작이 바뀐 것이며, 이제 ORM 어트리뷰트 키를 받습니다. [`Session.execute()`](../session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")의 [`Session.execution_options`](../session_api.md#sqlalchemy.orm.Session.params.execution_options "sqlalchemy.orm.Session") 매개변수에 실행 옵션 `{"dml_strategy": "raw"}`를 전달하면 Core 스타일 기능을 사용할 수 있습니다.

### RETURNING으로 새 객체 얻기

대량 ORM 삽입 기능은 일부 백엔드에서 INSERT..RETURNING을 지원합니다. 이는 개별 열은 물론 새로 생성된 레코드에 대응하는 완전히 구성된 ORM 객체도 제공할 수 있는 [`Result`](../../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 반환할 수 있습니다. INSERT..RETURNING을 사용하려면 SQL RETURNING 구문과 RETURNING을 포함한 [executemany](../../glossary.md#term-executemany)를 지원하는 백엔드가 필요합니다. 이 기능은 MySQL을 제외한(MariaDB는 포함됩니다) 모든 [SQLAlchemy에 포함된](../../dialects/index.md#included-dialects) 백엔드에서 사용할 수 있습니다.

예를 들어 앞과 같은 문을 실행하면서 [`UpdateBase.returning()`](../../core/dml.md#sqlalchemy.sql.expression.UpdateBase.returning "sqlalchemy.sql.expression.UpdateBase.returning") 메서드를 추가로 사용하고, 반환받고 싶은 것으로 전체 `User` 엔티티를 전달할 수 있습니다. `User` 객체를 순회할 수 있도록 [`Session.scalars()`](../session_api.md#sqlalchemy.orm.Session.scalars "sqlalchemy.orm.Session.scalars")를 사용합니다:

```pycon+sql
>>> users = session.scalars(
...     insert(User).returning(User),
...     [
...         {"name": "spongebob", "fullname": "Spongebob Squarepants"},
...         {"name": "sandy", "fullname": "Sandy Cheeks"},
...         {"name": "patrick", "fullname": "Patrick Star"},
...         {"name": "squidward", "fullname": "Squidward Tentacles"},
...         {"name": "ehkrabs", "fullname": "Eugene H. Krabs"},
...     ],
... )
INSERT INTO user_account (name, fullname)
VALUES (?, ?), (?, ?), (?, ?), (?, ?), (?, ?)
RETURNING id, name, fullname, species
[...] ('spongebob', 'Spongebob Squarepants', 'sandy', 'Sandy Cheeks',
'patrick', 'Patrick Star', 'squidward', 'Squidward Tentacles',
'ehkrabs', 'Eugene H. Krabs')
>>> print(users.all())
[User(name='spongebob', fullname='Spongebob Squarepants'),
 User(name='sandy', fullname='Sandy Cheeks'),
 User(name='patrick', fullname='Patrick Star'),
 User(name='squidward', fullname='Squidward Tentacles'),
 User(name='ehkrabs', fullname='Eugene H. Krabs')]
```

위의 예에서 렌더링된 SQL은 SQLite 백엔드가 요청하는 대로 [insertmanyvalues](../../core/connections.md#engine-insertmanyvalues) 기능이 사용하는 형식을 취합니다. 여기서는 RETURNING을 사용할 수 있도록 개별 매개변수 딕셔너리가 하나의 INSERT 문에 인라인됩니다.

버전 2.0에서 변경: 이제 ORM [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 [`Insert`](../../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert"), [`Update`](../../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update"), 심지어 [`Delete`](../../core/dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete") 구성 요소의 RETURNING 절을 ORM 문맥에서 해석합니다. 즉 열 표현식과 ORM 매핑된 엔티티를 섞어 [`Insert.returning()`](../../core/dml.md#sqlalchemy.sql.expression.Insert.returning "sqlalchemy.sql.expression.Insert.returning") 메서드에 전달할 수 있으며, 매핑된 엔티티가 결과에 ORM 매핑된 객체로 전달되는 것을 포함하여 [`Select`](../../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 같은 구성 요소에서 ORM 결과가 전달되는 방식으로 전달됩니다. [`load_only()`](columns.md#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only")와 [`selectinload()`](relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 같은 ORM 로더 옵션도 제한적으로 지원됩니다.

#### RETURNING 레코드를 입력 데이터 순서와 상관시키기

RETURNING과 함께 대량 INSERT를 사용할 때, 대부분의 데이터베이스 백엔드는 RETURNING의 레코드가 반환되는 순서를 공식적으로 보장하지 않으며, 그 순서가 입력 레코드의 순서와 대응한다는 보장도 없다는 점에 유의해야 합니다. RETURNING 레코드를 입력 데이터와 상관시킬 수 있어야 하는 애플리케이션은 추가 매개변수 [`Insert.returning.sort_by_parameter_order`](../../core/dml.md#sqlalchemy.sql.expression.Insert.returning.params.sort_by_parameter_order "sqlalchemy.sql.expression.Insert.returning")를 지정할 수 있습니다. 이는 백엔드에 따라 반환된 행을 적절히 재정렬하는 데 쓰는 토큰을 유지하는 특수한 INSERT 형식을 사용하거나, SQLite 백엔드를 사용하는 아래 예처럼 경우에 따라 한 번에 한 행씩 INSERT합니다:

```pycon+sql
>>> data = [
...     {"name": "pearl", "fullname": "Pearl Krabs"},
...     {"name": "plankton", "fullname": "Plankton"},
...     {"name": "gary", "fullname": "Gary"},
... ]
>>> user_ids = session.scalars(
...     insert(User).returning(User.id, sort_by_parameter_order=True), data
... )
INSERT INTO user_account (name, fullname) VALUES (?, ?) RETURNING id
[... (insertmanyvalues) 1/3 (ordered; batch not supported)] ('pearl', 'Pearl Krabs')
INSERT INTO user_account (name, fullname) VALUES (?, ?) RETURNING id
[insertmanyvalues 2/3 (ordered; batch not supported)] ('plankton', 'Plankton')
INSERT INTO user_account (name, fullname) VALUES (?, ?) RETURNING id
[insertmanyvalues 3/3 (ordered; batch not supported)] ('gary', 'Gary')
>>> for user_id, input_record in zip(user_ids, data):
...     input_record["id"] = user_id
>>> print(data)
[{'name': 'pearl', 'fullname': 'Pearl Krabs', 'id': 6},
{'name': 'plankton', 'fullname': 'Plankton', 'id': 7},
{'name': 'gary', 'fullname': 'Gary', 'id': 8}]
```

버전 2.0.10에 추가: [insertmanyvalues](../../glossary.md#term-insertmanyvalues) 아키텍처 안에 구현된 [`Insert.returning.sort_by_parameter_order`](../../core/dml.md#sqlalchemy.sql.expression.Insert.returning.params.sort_by_parameter_order "sqlalchemy.sql.expression.Insert.returning")를 추가했습니다.

더 보기

[RETURNING 행을 매개변수 집합과 대응시키기](../../core/connections.md#engine-insertmanyvalues-returning-order) - 성능을 크게 잃지 않으면서 입력 데이터와 결과 행의 대응을 보장하기 위해 취한 방식에 관한 배경 설명

### 이질적인 매개변수 딕셔너리 사용하기

ORM 대량 삽입 기능은 “이질적인” 매개변수 딕셔너리의 리스트를 지원하며, 이는 기본적으로 “개별 딕셔너리가 서로 다른 키를 가질 수 있다”는 뜻입니다. 이 조건이 감지되면 ORM은 매개변수 딕셔너리를 각 키 집합에 대응하는 그룹으로 나누고, 이에 따라 별도의 INSERT 문으로 일괄 처리합니다:

```pycon+sql
>>> users = session.scalars(
...     insert(User).returning(User),
...     [
...         {
...             "name": "spongebob",
...             "fullname": "Spongebob Squarepants",
...             "species": "Sea Sponge",
...         },
...         {"name": "sandy", "fullname": "Sandy Cheeks", "species": "Squirrel"},
...         {"name": "patrick", "species": "Starfish"},
...         {
...             "name": "squidward",
...             "fullname": "Squidward Tentacles",
...             "species": "Squid",
...         },
...         {"name": "ehkrabs", "fullname": "Eugene H. Krabs", "species": "Crab"},
...     ],
... )
INSERT INTO user_account (name, fullname, species)
VALUES (?, ?, ?), (?, ?, ?) RETURNING id, name, fullname, species
[... (insertmanyvalues) 1/1 (unordered)] ('spongebob', 'Spongebob Squarepants', 'Sea Sponge',
'sandy', 'Sandy Cheeks', 'Squirrel')
INSERT INTO user_account (name, species)
VALUES (?, ?) RETURNING id, name, fullname, species
[...] ('patrick', 'Starfish')
INSERT INTO user_account (name, fullname, species)
VALUES (?, ?, ?), (?, ?, ?) RETURNING id, name, fullname, species
[... (insertmanyvalues) 1/1 (unordered)] ('squidward', 'Squidward Tentacles',
'Squid', 'ehkrabs', 'Eugene H. Krabs', 'Crab')
```

위의 예에서 전달한 다섯 개의 매개변수 딕셔너리는 세 개의 INSERT 문으로 변환되었습니다. 행의 순서를 유지하면서 각 딕셔너리의 특정 키 집합, 즉 `("name", "fullname", "species")`, `("name", "species")`, `("name","fullname", "species")`에 따라 그룹화됩니다.

### ORM 대량 INSERT 문에서 NULL 값 보내기

대량 ORM 삽입 기능은 레거시 “대량” 삽입 동작과 ORM 작업 단위 전반에도 있는 동작을 따릅니다. 즉 NULL 값을 포함하는 행은 그 열을 참조하지 않는 문을 사용하여 INSERT됩니다. 근거는 NULL 값이 있는 것과 값이 없는 것의 차이에 민감할 수 있는 서버 측 INSERT 기본값이 있는 백엔드와 스키마가 예상대로 서버 측 값을 만들게 하기 위한 것입니다. 이 기본 동작에는 대량 삽입되는 묶음을 더 적은 행의 더 많은 묶음으로 나누는 효과가 있습니다:

```pycon+sql
>>> session.execute(
...     insert(User),
...     [
...         {
...             "name": "name_a",
...             "fullname": "Employee A",
...             "species": "Squid",
...         },
...         {
...             "name": "name_b",
...             "fullname": "Employee B",
...             "species": "Squirrel",
...         },
...         {
...             "name": "name_c",
...             "fullname": "Employee C",
...             "species": None,
...         },
...         {
...             "name": "name_d",
...             "fullname": "Employee D",
...             "species": "Bluefish",
...         },
...     ],
... )
INSERT INTO user_account (name, fullname, species) VALUES (?, ?, ?)
[...] [('name_a', 'Employee A', 'Squid'), ('name_b', 'Employee B', 'Squirrel')]
INSERT INTO user_account (name, fullname) VALUES (?, ?)
[...] ('name_c', 'Employee C')
INSERT INTO user_account (name, fullname, species) VALUES (?, ?, ?)
[...] ('name_d', 'Employee D', 'Bluefish')
...
```

위에서 네 행의 대량 INSERT는 세 개의 별도 문으로 나뉘며, 두 번째 문은 `None` 값을 포함하는 하나의 매개변수 딕셔너리에 대해 NULL 열을 참조하지 않도록 형식이 바뀌었습니다. 데이터 집합의 많은 행에 무작위로 NULL 값이 있으면 “executemany” 작업이 더 많은 수의 더 작은 작업으로 나뉘므로 이 기본 동작이 바람직하지 않을 수 있습니다. 특히 전체 문의 수를 줄이기 위해 [insertmanyvalues](../../core/connections.md#engine-insertmanyvalues)에 의존하는 경우 성능에 더 큰 영향을 줄 수 있습니다.

매개변수의 `None` 값을 별도의 묶음으로 처리하는 것을 비활성화하려면 실행 옵션 `render_nulls=True`를 전달하세요. 그러면 각 딕셔너리의 키 집합이 같다고 가정하고 모든 매개변수 딕셔너리를 동등하게 취급합니다:

```pycon+sql
>>> session.execute(
...     insert(User).execution_options(render_nulls=True),
...     [
...         {
...             "name": "name_a",
...             "fullname": "Employee A",
...             "species": "Squid",
...         },
...         {
...             "name": "name_b",
...             "fullname": "Employee B",
...             "species": "Squirrel",
...         },
...         {
...             "name": "name_c",
...             "fullname": "Employee C",
...             "species": None,
...         },
...         {
...             "name": "name_d",
...             "fullname": "Employee D",
...             "species": "Bluefish",
...         },
...     ],
... )
INSERT INTO user_account (name, fullname, species) VALUES (?, ?, ?)
[...] [('name_a', 'Employee A', 'Squid'), ('name_b', 'Employee B', 'Squirrel'), ('name_c', 'Employee C', None), ('name_d', 'Employee D', 'Bluefish')]
...
```

위에서는 세 번째 매개변수 딕셔너리에 있는 `None` 값을 포함하여 모든 매개변수 딕셔너리를 하나의 INSERT 묶음으로 보냅니다.

버전 2.0.23에 추가: 레거시 [`Session.bulk_insert_mappings.render_nulls`](../session_api.md#sqlalchemy.orm.Session.bulk_insert_mappings.params.render_nulls "sqlalchemy.orm.Session.bulk_insert_mappings") 매개변수의 동작을 그대로 따르는 `render_nulls` 실행 옵션을 추가했습니다.

### 조인된 테이블 상속의 대량 INSERT

ORM 대량 삽입은 전통적인 [작업 단위](../../glossary.md#term-unit-of-work) 시스템이 INSERT 문을 내보내는 데 사용하는 내부 시스템을 바탕으로 합니다. 즉 여러 테이블에 매핑된 ORM 엔티티, 일반적으로 [조인된 테이블 상속](../inheritance.md#joined-inheritance)으로 매핑된 엔티티의 경우, 대량 INSERT 작업은 매핑이 나타내는 각 테이블에 INSERT 문을 내보내며, 서버가 생성한 기본 키 값을 이에 의존하는 테이블 행으로 올바르게 옮깁니다. RETURNING 기능도 여기서 지원됩니다. ORM은 실행된 각 INSERT 문에 대한 [`Result`](../../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 받은 다음, 반환된 행에 삽입된 모든 열의 값이 포함되도록 이들을 “수평으로 이어 붙입니다”:

```pycon+sql
>>> managers = session.scalars(
...     insert(Manager).returning(Manager),
...     [
...         {"name": "sandy", "manager_name": "Sandy Cheeks"},
...         {"name": "ehkrabs", "manager_name": "Eugene H. Krabs"},
...     ],
... )
INSERT INTO employee (name, type) VALUES (?, ?) RETURNING id, name, type
[... (insertmanyvalues) 1/2 (ordered; batch not supported)] ('sandy', 'manager')
INSERT INTO employee (name, type) VALUES (?, ?) RETURNING id, name, type
[insertmanyvalues 2/2 (ordered; batch not supported)] ('ehkrabs', 'manager')
INSERT INTO manager (id, manager_name) VALUES (?, ?), (?, ?) RETURNING id, manager_name, id AS id__1
[... (insertmanyvalues) 1/1 (ordered)] (1, 'Sandy Cheeks', 2, 'Eugene H. Krabs')
```

팁

조인된 상속 매핑의 대량 INSERT에서 ORM은 기반 테이블의 RETURNING 행에 있는 기본 키 값을 “하위” 테이블에 INSERT하는 데 사용할 매개변수 집합과 상관시킬 수 있도록 내부적으로 [`Insert.returning.sort_by_parameter_order`](../../core/dml.md#sqlalchemy.sql.expression.Insert.returning.params.sort_by_parameter_order "sqlalchemy.sql.expression.Insert.returning") 매개변수를 사용해야 합니다. 이 때문에 위에서 보여 준 SQLite 백엔드는 일괄 처리하지 않는 문을 사용하도록 투명하게 낮춥니다. 이 기능의 배경 설명은 [RETURNING 행을 매개변수 집합과 대응시키기](../../core/connections.md#engine-insertmanyvalues-returning-order)에 있습니다.

### SQL 표현식을 사용하는 ORM 대량 삽입

ORM 대량 삽입 기능은 모든 대상 행에 적용할 SQL 표현식을 포함할 수 있는 고정된 매개변수 집합의 추가를 지원합니다. 이를 위해 모든 행에 적용할 매개변수 딕셔너리를 전달하는 [`Insert.values()`](../../core/dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values") 메서드의 사용과, [`Session.execute()`](../session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")를 호출할 때 개별 행 값을 담은 매개변수 딕셔너리의 리스트를 포함하는 일반적인 대량 호출 형식을 결합합니다.

예를 들어 “timestamp” 열을 포함하는 ORM 매핑이 있다고 합시다.

```python
import datetime

class LogRecord(Base):
    __tablename__ = "log_record"
    id: Mapped[int] = mapped_column(primary_key=True)
    message: Mapped[str]
    code: Mapped[str]
    timestamp: Mapped[datetime.datetime]
```

각각 고유한 `message` 필드가 있는 일련의 `LogRecord` 요소를 INSERT하면서 모든 행에 SQL 함수 `now()`를 적용하고 싶다면, [`Insert.values()`](../../core/dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values") 안에 `timestamp`를 전달한 다음 “대량” 모드로 추가 레코드를 전달할 수 있습니다:

```pycon+sql
>>> from sqlalchemy import func
>>> log_record_result = session.scalars(
...     insert(LogRecord).values(code="SQLA", timestamp=func.now()).returning(LogRecord),
...     [
...         {"message": "log message #1"},
...         {"message": "log message #2"},
...         {"message": "log message #3"},
...         {"message": "log message #4"},
...     ],
... )
INSERT INTO log_record (message, code, timestamp)
VALUES (?, ?, CURRENT_TIMESTAMP), (?, ?, CURRENT_TIMESTAMP),
(?, ?, CURRENT_TIMESTAMP), (?, ?, CURRENT_TIMESTAMP)
RETURNING id, message, code, timestamp
[... (insertmanyvalues) 1/1 (unordered)] ('log message #1', 'SQLA', 'log message #2',
'SQLA', 'log message #3', 'SQLA', 'log message #4', 'SQLA')
>>> print(log_record_result.all())
[LogRecord('log message #1', 'SQLA', datetime.datetime(...)),
 LogRecord('log message #2', 'SQLA', datetime.datetime(...)),
 LogRecord('log message #3', 'SQLA', datetime.datetime(...)),
 LogRecord('log message #4', 'SQLA', datetime.datetime(...))]
```

#### 행별 SQL 표현식을 사용하는 ORM 대량 삽입

[`Insert.values()`](../../core/dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values") 메서드 자체는 매개변수 딕셔너리의 리스트를 직접 받습니다. [`Session.execute.params`](../session_api.md#sqlalchemy.orm.Session.execute.params.params "sqlalchemy.orm.Session.execute") 매개변수에 매개변수 딕셔너리의 리스트를 전달하지 않고 이런 방식으로 [`Insert`](../../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소를 사용하면, 대량 ORM 삽입 모드는 사용되지 않으며 INSERT 문은 주어진 그대로 렌더링되어 정확히 한 번 호출됩니다. 이 동작 모드는 행별로 SQL 표현식을 전달하는 경우에 유용할 수 있으며, 이 장 뒷부분의 [ORM “upsert” 문](#orm-queryguide-upsert)에 문서화된, ORM으로 “upsert” 문을 사용할 때도 사용됩니다.

행별 SQL 표현식을 포함하고 이 형식의 [`Insert.returning()`](../../core/dml.md#sqlalchemy.sql.expression.Insert.returning "sqlalchemy.sql.expression.Insert.returning")도 보여 주는, 인위적으로 만든 INSERT의 예는 다음과 같습니다:

```pycon+sql
>>> from sqlalchemy import select
>>> address_result = session.scalars(
...     insert(Address)
...     .values(
...         [
...             {
...                 "user_id": select(User.id).where(User.name == "sandy"),
...                 "email_address": "sandy@company.com",
...             },
...             {
...                 "user_id": select(User.id).where(User.name == "spongebob"),
...                 "email_address": "spongebob@company.com",
...             },
...             {
...                 "user_id": select(User.id).where(User.name == "patrick"),
...                 "email_address": "patrick@company.com",
...             },
...         ]
...     )
...     .returning(Address),
... )
INSERT INTO address (user_id, email_address) VALUES
((SELECT user_account.id
FROM user_account
WHERE user_account.name = ?), ?), ((SELECT user_account.id
FROM user_account
WHERE user_account.name = ?), ?), ((SELECT user_account.id
FROM user_account
WHERE user_account.name = ?), ?) RETURNING id, user_id, email_address
[...] ('sandy', 'sandy@company.com', 'spongebob', 'spongebob@company.com',
'patrick', 'patrick@company.com')
>>> print(address_result.all())
[Address(email_address='sandy@company.com'),
 Address(email_address='spongebob@company.com'),
 Address(email_address='patrick@company.com')]
```

위에서는 대량 ORM 삽입 모드를 사용하지 않으므로 다음 기능은 없습니다.

- 여러 INSERT 문이 필요하므로 [조인된 테이블 상속](#orm-queryguide-insert-joined-table-inheritance)이나 다른 여러 테이블 매핑은 지원되지 않습니다.
- [이질적인 매개변수 집합](#orm-queryguide-insert-heterogeneous-params)은 지원되지 않습니다. VALUES 집합의 각 요소에는 같은 열이 있어야 합니다.
- [insertmanyvalues](../../core/connections.md#engine-insertmanyvalues)가 제공하는 일괄 처리 같은 Core 수준의 규모 최적화를 사용할 수 없습니다. 매개변수의 총수가 기반 데이터베이스가 부과하는 한도를 넘지 않도록 문에서 보장해야 합니다.

위의 이유로, “upsert”를 사용하거나 각 매개변수 집합에 행별 SQL 표현식을 포함해야 한다는 명확한 근거가 없는 한, ORM INSERT 문에서 [`Insert.values()`](../../core/dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values")에 여러 매개변수 집합을 사용하는 것은 일반적으로 권장하지 않습니다.

더 보기

[ORM “upsert” 문](#orm-queryguide-upsert)

### 레거시 Session 대량 INSERT 메서드

[`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에는 “대량” INSERT 문과 UPDATE 문을 수행하는 레거시 메서드가 있습니다. 이 메서드는 [ORM 대량 INSERT 문](#orm-queryguide-bulk-insert)와 [기본 키를 사용하는 ORM 대량 UPDATE](#orm-queryguide-bulk-update)에서 설명하는, 이 기능의 SQLAlchemy 2.0 버전과 구현을 공유하지만 RETURNING 지원과 세션 동기화 지원을 비롯한 많은 기능이 없습니다.

예를 들어 [`Session.bulk_insert_mappings()`](../session_api.md#sqlalchemy.orm.Session.bulk_insert_mappings "sqlalchemy.orm.Session.bulk_insert_mappings")를 사용하는 코드는 다음 mappings 예제에서 시작하여 다음과 같이 이전할 수 있습니다:

```pycon+sql
session.bulk_insert_mappings(User, [{"name": "u1"}, {"name": "u2"}, {"name": "u3"}])
```

위의 코드는 새 API를 사용하여 다음과 같이 표현합니다:

```pycon+sql
from sqlalchemy import insert

session.execute(insert(User), [{"name": "u1"}, {"name": "u2"}, {"name": "u3"}])
```

더 보기

[레거시 Session 대량 UPDATE 메서드](#orm-queryguide-legacy-bulk-update)

### ORM “upsert” 문

SQLAlchemy의 일부 백엔드에는 “upsert”, 즉 매개변수 집합에 있는 기존 행을 UPDATE 문에 가까운 것으로 바꾸는 INSERT를 수행하는 기능이 추가로 있는 방언별 [`Insert`](../../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소가 포함될 수 있습니다. “기존 행”이란 같은 기본 키 값을 공유하는 행을 뜻할 수도 있고, 행 안에서 고유한 것으로 간주되는 다른 인덱스 열을 가리킬 수도 있습니다. 이는 사용 중인 백엔드의 기능에 따라 달라집니다.

SQLAlchemy에 포함된 방언 중 방언별 “upsert” API 기능이 있는 것은 다음과 같습니다.

- SQLite - [INSERT…ON CONFLICT(업서트)](../../dialects/sqlite.md#sqlite-on-conflict-insert)에 문서화된 [`Insert`](../../dialects/sqlite.md#sqlalchemy.dialects.sqlite.Insert "sqlalchemy.dialects.sqlite.Insert") 사용
- PostgreSQL - [INSERT…ON CONFLICT(업서트)](../../dialects/postgresql.md#postgresql-insert-on-conflict)에 문서화된 [`Insert`](../../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Insert "sqlalchemy.dialects.postgresql.Insert") 사용
- MySQL/MariaDB - [INSERT…ON DUPLICATE KEY UPDATE(업서트)](../../dialects/mysql.md#mysql-insert-on-duplicate-key-update)에 문서화된 [`Insert`](../../dialects/mysql.md#sqlalchemy.dialects.mysql.Insert "sqlalchemy.dialects.mysql.Insert") 사용

이러한 객체를 올바르게 구성하는 방법에 관한 배경 설명은 위의 섹션을 살펴보세요. 특히 “upsert” 메서드는 보통 원래 문을 다시 참조해야 하므로, 문은 보통 두 개의 별도 단계로 구성합니다.

[외부 방언](../../dialects/index.md#external-toplevel)에서 언급한 것과 같은 서드파티 백엔드에도 비슷한 구성 요소가 있을 수 있습니다.

SQLAlchemy에는 아직 백엔드에 구애받지 않는 upsert 구성 요소가 없지만, 위의 [`Insert`](../../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 변형은 ORM과 호환됩니다. [행별 SQL 표현식을 사용하는 ORM 대량 삽입](#orm-queryguide-insert-values)에 문서화된 [`Insert`](../../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소 자체와 같은 방식으로, 즉 INSERT할 행을 [`Insert.values()`](../../core/dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values") 메서드 안에 포함하여 사용할 수 있기 때문입니다. 아래 예에서는 SQLite [`insert()`](../../dialects/sqlite.md#sqlalchemy.dialects.sqlite.insert "sqlalchemy.dialects.sqlite.insert") 함수를 사용하여 “ON CONFLICT DO UPDATE” 지원을 포함하는 [`Insert`](../../dialects/sqlite.md#sqlalchemy.dialects.sqlite.Insert "sqlalchemy.dialects.sqlite.Insert") 구성 요소를 생성합니다. 그런 다음 문을 [`Session.execute()`](../session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")에 전달하면 평소처럼 진행되며, 추가 특징으로 [`Insert.values()`](../../core/dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values")에 전달된 매개변수 딕셔너리는 열 이름이 아니라 ORM 매핑된 어트리뷰트 키로 해석됩니다.

```pycon+sql
>>> from sqlalchemy.dialects.sqlite import insert as sqlite_upsert
>>> stmt = sqlite_upsert(User).values(
...     [
...         {"name": "spongebob", "fullname": "Spongebob Squarepants"},
...         {"name": "sandy", "fullname": "Sandy Cheeks"},
...         {"name": "patrick", "fullname": "Patrick Star"},
...         {"name": "squidward", "fullname": "Squidward Tentacles"},
...         {"name": "ehkrabs", "fullname": "Eugene H. Krabs"},
...     ]
... )
>>> stmt = stmt.on_conflict_do_update(
...     index_elements=[User.name], set_=dict(fullname=stmt.excluded.fullname)
... )
>>> session.execute(stmt)
INSERT INTO user_account (name, fullname)
VALUES (?, ?), (?, ?), (?, ?), (?, ?), (?, ?)
ON CONFLICT (name) DO UPDATE SET fullname = excluded.fullname
[...] ('spongebob', 'Spongebob Squarepants', 'sandy', 'Sandy Cheeks',
'patrick', 'Patrick Star', 'squidward', 'Squidward Tentacles',
'ehkrabs', 'Eugene H. Krabs')
<...>
```

#### upsert 문에 RETURNING 사용하기

SQLAlchemy ORM의 관점에서 upsert 문은 일반 [`Insert`](../../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소처럼 보입니다. 따라서 [행별 SQL 표현식을 사용하는 ORM 대량 삽입](#orm-queryguide-insert-values)에서 보여 준 것과 같은 방식으로 upsert 문에서도 [`Insert.returning()`](../../core/dml.md#sqlalchemy.sql.expression.Insert.returning "sqlalchemy.sql.expression.Insert.returning")이 동작하며, 임의의 열 표현식이나 관련 ORM 엔티티 클래스를 전달할 수 있습니다. 앞 섹션의 예에서 이어집니다:

```pycon+sql
>>> result = session.scalars(
...     stmt.returning(User), execution_options={"populate_existing": True}
... )
INSERT INTO user_account (name, fullname)
VALUES (?, ?), (?, ?), (?, ?), (?, ?), (?, ?)
ON CONFLICT (name) DO UPDATE SET fullname = excluded.fullname
RETURNING id, name, fullname, species
[...] ('spongebob', 'Spongebob Squarepants', 'sandy', 'Sandy Cheeks',
'patrick', 'Patrick Star', 'squidward', 'Squidward Tentacles',
'ehkrabs', 'Eugene H. Krabs')
>>> print(result.all())
[User(name='spongebob', fullname='Spongebob Squarepants'),
  User(name='sandy', fullname='Sandy Cheeks'),
  User(name='patrick', fullname='Patrick Star'),
  User(name='squidward', fullname='Squidward Tentacles'),
  User(name='ehkrabs', fullname='Eugene H. Krabs')]
```

위의 예는 RETURNING을 사용하여 문이 삽입하거나 upsert한 각 행에 대한 ORM 객체를 반환합니다. 이 예는 [기존 객체 채우기(populate_existing)](api.md#orm-queryguide-populate-existing) 실행 옵션도 추가로 사용합니다. 이 옵션은 이미 존재하는 행에 대해 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 이미 있는 `User` 객체를 새 행의 데이터로 **새로 고쳐야** 함을 나타냅니다. 순수한 [`Insert`](../../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 문에서는 만들어지는 모든 행이 완전히 새로운 기본 키 식별자이므로 이 옵션이 의미가 없습니다. 그러나 [`Insert`](../../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert")에 “upsert” 옵션도 포함되어 있으면, 이미 존재하는 행의 결과를 제공할 수도 있으므로 기본 키 식별자가 이미 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 [아이덴티티 맵](../../glossary.md#term-identity-map)에 나타나 있을 수 있습니다.

더 보기

[기존 객체 채우기(populate_existing)](api.md#orm-queryguide-populate-existing)

## 기본 키를 사용하는 ORM 대량 UPDATE

[`Update`](../../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 구성 요소는 [ORM 대량 INSERT 문](#orm-queryguide-bulk-insert)에서 설명한 [`Insert`](../../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 문과 비슷한 방식으로 [`Session.execute()`](../session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")와 함께 사용할 수 있습니다. 많은 매개변수 딕셔너리의 리스트를 전달하며, 각 딕셔너리는 하나의 기본 키 값에 대응하는 개별 행을 나타냅니다. 이 사용법을 [사용자 정의 WHERE 기준을 사용하는 ORM UPDATE와 DELETE](#orm-queryguide-update-delete-where)에 문서화된, 명시적인 WHERE 절을 사용하여 ORM과 함께 [`Update`](../../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 문을 사용하는 더 흔한 방법과 혼동해서는 안 됩니다.

“대량” 버전의 UPDATE에서는 [`update()`](../../core/dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update") 구성 요소를 ORM 클래스를 기준으로 만들어 [`Session.execute()`](../session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 메서드에 전달합니다. 결과 [`Update`](../../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 객체에는 **값이 없어야 하고 보통 WHERE 기준도 없어야 합니다**. 즉 [`Update.values()`](../../core/dml.md#sqlalchemy.sql.expression.Update.values "sqlalchemy.sql.expression.Update.values") 메서드는 사용하지 않으며, [`Update.where()`](../../core/dml.md#sqlalchemy.sql.expression.Update.where "sqlalchemy.sql.expression.Update.where")는 **보통** 사용하지 않지만 추가 필터링 기준을 더하는 드문 경우에는 사용할 수 있습니다.

각각 전체 기본 키 값을 포함하는 매개변수 딕셔너리의 리스트와 함께 [`Update`](../../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 구성 요소를 전달하면, 문에 대해 **기본 키를 사용하는 대량 UPDATE 모드**가 호출됩니다. 이 모드는 각 행을 기본 키로 일치시키는 적절한 WHERE 기준을 생성하고, [executemany](../../glossary.md#term-executemany)를 사용하여 각 매개변수 집합을 UPDATE 문에 대해 실행합니다:

```pycon+sql
>>> from sqlalchemy import update
>>> session.execute(
...     update(User),
...     [
...         {"id": 1, "fullname": "Spongebob Squarepants"},
...         {"id": 3, "fullname": "Patrick Star"},
...         {"id": 5, "fullname": "Eugene H. Krabs"},
...     ],
... )
UPDATE user_account SET fullname=? WHERE user_account.id = ?
[...] [('Spongebob Squarepants', 1), ('Patrick Star', 3), ('Eugene H. Krabs', 5)]
<...>
```

각 매개변수 딕셔너리는 **각 레코드의 전체 기본 키를 포함해야 하며**, 그렇지 않으면 오류가 발생한다는 점에 유의하세요.

대량 INSERT 기능과 마찬가지로 여기서도 이질적인 매개변수 리스트가 지원되며, 매개변수는 UPDATE 실행의 하위 묶음으로 그룹화됩니다.

버전 2.0.11에서 변경: [`Update.where()`](../../core/dml.md#sqlalchemy.sql.expression.Update.where "sqlalchemy.sql.expression.Update.where") 메서드로 추가 기준을 더하여 추가 WHERE 기준을 [기본 키를 사용하는 ORM 대량 UPDATE](#orm-queryguide-bulk-update)와 결합할 수 있습니다. 그러나 이 기준은 항상 기본 키 값을 포함하는 이미 존재하는 WHERE 기준에 추가되는 것입니다.

“기본 키를 사용하는 대량 UPDATE” 기능을 사용할 때는 RETURNING 기능을 사용할 수 없습니다. 여러 매개변수 딕셔너리의 리스트는 필연적으로 DBAPI [executemany](../../glossary.md#term-executemany)를 사용하는데, 일반적인 형식에서 이는 보통 결과 행을 지원하지 않습니다.

버전 2.0에서 변경: 이제 매개변수 딕셔너리의 리스트와 함께 [`Update`](../../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 구성 요소를 [`Session.execute()`](../session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 메서드에 전달하면, 레거시 [`Session.bulk_update_mappings()`](../session_api.md#sqlalchemy.orm.Session.bulk_update_mappings "sqlalchemy.orm.Session.bulk_update_mappings") 메서드와 같은 기능을 사용하는 “대량 업데이트”가 호출됩니다. 이는 명시적인 WHERE 기준과 인라인 VALUES가 있을 때만 [`Update`](../../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update")를 지원하던 1.x 계열과 비교하여 동작이 바뀐 것입니다.

### 여러 매개변수 집합이 있는 UPDATE 문에서 기본 키를 사용하는 대량 ORM 업데이트 비활성화하기

각 기본 키 값에 대한 WHERE 기준을 포함하는 UPDATE 문을 레코드마다 실행하는 기본 키를 사용하는 ORM 대량 업데이트 기능은 다음 경우에 자동으로 사용됩니다.

1. 주어진 UPDATE 문이 ORM 엔티티에 대한 것이고,
2. 문을 실행하는 데 Core [`Connection`](../../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 아니라 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 사용하며,
3. 전달된 매개변수가 **딕셔너리의 리스트**인 경우입니다.

“기본 키를 사용하는 ORM 대량 업데이트”를 사용하지 않고 UPDATE 문을 호출하려면, [`Session.connection()`](../session_api.md#sqlalchemy.orm.Session.connection "sqlalchemy.orm.Session.connection") 메서드로 트랜잭션의 현재 [`Connection`](../../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 얻어 [`Connection`](../../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에 대해 문을 직접 호출하세요:

```pycon+sql
>>> from sqlalchemy import bindparam
>>> session.connection().execute(
...     update(User).where(User.name == bindparam("u_name")),
...     [
...         {"u_name": "spongebob", "fullname": "Spongebob Squarepants"},
...         {"u_name": "patrick", "fullname": "Patrick Star"},
...     ],
... )
UPDATE user_account SET fullname=? WHERE user_account.name = ?
[...] [('Spongebob Squarepants', 'spongebob'), ('Patrick Star', 'patrick')]
<...>
```

더 보기

[per-row ORM Bulk Update by Primary Key requires that records contain primary key values](../../errors.md#error-bupq)

### 조인된 테이블 상속에서 기본 키를 사용하는 대량 UPDATE

조인된 테이블 상속을 사용하는 매핑에서 ORM 대량 업데이트의 동작은 ORM 대량 삽입과 비슷합니다. [조인된 테이블 상속의 대량 INSERT](#orm-queryguide-insert-joined-table-inheritance)에서 설명한 것처럼, 대량 UPDATE 작업은 매핑에 나타난 각 테이블 중 주어진 매개변수에 업데이트할 값이 포함된 테이블에 UPDATE 문을 내보냅니다(영향을 받지 않는 테이블은 건너뜁니다).

예:

```pycon+sql
>>> session.execute(
...     update(Manager),
...     [
...         {
...             "id": 1,
...             "name": "scheeks",
...             "manager_name": "Sandy Cheeks, President",
...         },
...         {
...             "id": 2,
...             "name": "eugene",
...             "manager_name": "Eugene H. Krabs, VP Marketing",
...         },
...     ],
... )
UPDATE employee SET name=? WHERE employee.id = ?
[...] [('scheeks', 1), ('eugene', 2)]
UPDATE manager SET manager_name=? WHERE manager.id = ?
[...] [('Sandy Cheeks, President', 1), ('Eugene H. Krabs, VP Marketing', 2)]
<...>
```

### 레거시 Session 대량 UPDATE 메서드

[레거시 Session 대량 INSERT 메서드](#orm-queryguide-legacy-bulk-insert)에서 설명했듯이 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 [`Session.bulk_update_mappings()`](../session_api.md#sqlalchemy.orm.Session.bulk_update_mappings "sqlalchemy.orm.Session.bulk_update_mappings") 메서드는 대량 업데이트의 레거시 형식이며, ORM은 기본 키 매개변수가 주어진 [`update()`](../../core/dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update") 문을 해석할 때 내부적으로 이를 사용합니다. 그러나 레거시 버전을 사용하면 세션 동기화 지원 같은 기능은 포함되지 않습니다.

아래 예는:

```pycon+sql
session.bulk_update_mappings(
    User,
    [
        {"id": 1, "name": "scheeks", "manager_name": "Sandy Cheeks, President"},
        {"id": 2, "name": "eugene", "manager_name": "Eugene H. Krabs, VP Marketing"},
    ],
)
```

새 API를 사용하여 다음과 같이 표현합니다:

```pycon+sql
from sqlalchemy import update

session.execute(
    update(User),
    [
        {"id": 1, "name": "scheeks", "manager_name": "Sandy Cheeks, President"},
        {"id": 2, "name": "eugene", "manager_name": "Eugene H. Krabs, VP Marketing"},
    ],
)
```

더 보기

[레거시 Session 대량 INSERT 메서드](#orm-queryguide-legacy-bulk-insert)

## 사용자 정의 WHERE 기준을 사용하는 ORM UPDATE와 DELETE

사용자 정의 WHERE 기준으로(즉 [`Update.where()`](../../core/dml.md#sqlalchemy.sql.expression.Update.where "sqlalchemy.sql.expression.Update.where") 메서드와 [`Delete.where()`](../../core/dml.md#sqlalchemy.sql.expression.Delete.where "sqlalchemy.sql.expression.Delete.where") 메서드를 사용하여) 생성한 [`Update`](../../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 구성 요소와 [`Delete`](../../core/dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete") 구성 요소는, [`Session.execute.params`](../session_api.md#sqlalchemy.orm.Session.execute.params.params "sqlalchemy.orm.Session.execute") 매개변수를 사용하지 않고 [`Session.execute()`](../session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")에 전달하여 ORM 문맥에서 호출할 수 있습니다. [`Update`](../../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update")의 경우 업데이트할 값은 [`Update.values()`](../../core/dml.md#sqlalchemy.sql.expression.Update.values "sqlalchemy.sql.expression.Update.values")를 사용하여 전달해야 합니다.

이 사용 모드는 ORM이 WHERE 절을 기본 키 기준으로 고정하지 않고 주어진 WHERE 절을 그대로 사용한다는 점에서 앞의 [기본 키를 사용하는 ORM 대량 UPDATE](#orm-queryguide-bulk-update)에서 설명한 기능과 다릅니다. 즉 하나의 UPDATE 문이나 DELETE 문이 한꺼번에 많은 행에 영향을 줄 수 있습니다.

예를 들어 아래에서는 여러 행의 “fullname” 필드에 영향을 주는 UPDATE를 내보냅니다:

```pycon+sql
>>> from sqlalchemy import update
>>> stmt = (
...     update(User)
...     .where(User.name.in_(["squidward", "sandy"]))
...     .values(fullname="Name starts with S")
... )
>>> session.execute(stmt)
UPDATE user_account SET fullname=? WHERE user_account.name IN (?, ?)
[...] ('Name starts with S', 'squidward', 'sandy')
<...>
```

DELETE의 경우 기준에 따라 행을 삭제하는 예는 다음과 같습니다:

```pycon+sql
>>> from sqlalchemy import delete
>>> stmt = delete(User).where(User.name.in_(["squidward", "sandy"]))
>>> session.execute(stmt)
DELETE FROM user_account WHERE user_account.name IN (?, ?)
[...] ('squidward', 'sandy')
<...>
```

경고

ORM을 사용하는 UPDATE 및 DELETE의 기능이, 개별 객체를 삭제하기 위해 [`Session.delete()`](../session_api.md#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete") 메서드를 사용하는 것과 같은 ORM [작업 단위](../../glossary.md#term-unit-of-work) 기능과 어떻게 다른지에 관한 중요한 참고 사항은 다음 섹션 [ORM을 사용하는 업데이트와 삭제의 중요한 참고 사항과 주의 사항](#orm-queryguide-update-delete-caveats)를 읽어 보세요.

### ORM을 사용하는 업데이트와 삭제의 중요한 참고 사항과 주의 사항

ORM을 사용하는 UPDATE 및 DELETE 기능은 여러 행과 한꺼번에 일치하는 하나의 UPDATE 문이나 DELETE 문을 복잡하지 않게 내보낼 수 있도록 ORM [작업 단위](../../glossary.md#term-unit-of-work) 자동화를 우회합니다.

- 이 작업은 관계의 Python 내 캐스케이드를 제공하지 않습니다. 필요한 외래 키 참조에 ON UPDATE CASCADE 및/또는 ON DELETE CASCADE가 구성되어 있다고 가정하며, 그렇지 않으면 외래 키 참조가 강제되는 경우 데이터베이스가 무결성 위반을 일으킬 수 있습니다. 몇 가지 예는 [ORM 관계에 외래 키 ON DELETE 캐스케이드 사용하기](../cascades.md#passive-deletes)의 참고 사항을 참고하세요.
- UPDATE나 DELETE 후, 관련 테이블의 ON UPDATE CASCADE나 ON DELETE CASCADE의 영향을 받은 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 안의 종속 객체, 특히 이제 삭제된 행을 참조하는 객체는 여전히 그 객체를 참조할 수 있습니다. 이 문제는 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 만료되면 해결되며, 이는 보통 [`Session.commit()`](../session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 시에 일어나거나 [`Session.expire_all()`](../session_api.md#sqlalchemy.orm.Session.expire_all "sqlalchemy.orm.Session.expire_all")을 사용하여 강제할 수 있습니다.
- ORM을 사용하는 UPDATE와 DELETE는 **조인된 테이블 상속을 자동으로 처리하지 않습니다**. 조인된 상속 매핑을 다루는 방법에 관한 참고 사항은 [조인된 테이블 상속에서 사용자 정의 WHERE 기준을 사용하는 UPDATE/DELETE](#orm-queryguide-update-delete-joined-inh) 섹션을 참고하세요.
- 단일 테이블 상속 매핑에서 다형성 식별자를 특정 서브클래스로 제한하는 데 필요한 WHERE 기준은 **자동으로 포함됩니다**. 이는 자체 테이블이 없는 서브클래스 매퍼에만 적용됩니다.
- [`with_loader_criteria()`](api.md#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria") 옵션은 ORM 업데이트 및 삭제 작업에서 **지원됩니다**. 여기에 지정한 기준은 내보내는 UPDATE 문이나 DELETE 문의 기준에 추가되며, “동기화” 과정에서도 고려됩니다.
- 이벤트 핸들러로 ORM을 사용하는 UPDATE 및 DELETE 작업을 가로채려면 [`SessionEvents.do_orm_execute()`](../events.md#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute") 이벤트를 사용하세요.

### 동기화 전략 선택하기

[`Session.execute()`](../session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")를 사용하는 ORM 실행과 함께 [`update()`](../../core/dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update")나 [`delete()`](../../core/dml.md#sqlalchemy.sql.expression.delete "sqlalchemy.sql.expression.delete")를 사용하면, 문이 변경하는 상태를 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 [아이덴티티 맵](../../glossary.md#term-identity-map) 안에 현재 있는 객체의 상태와 **동기화하는** ORM 고유의 추가 기능이 있습니다. “동기화”란 UPDATE된 어트리뷰트가 새 값으로 새로 고쳐지거나 최소한 [만료되어](../../glossary.md#term-expired) 다음에 접근할 때 새 값으로 다시 채워지고, DELETE된 객체는 [삭제된(deleted)](../../glossary.md#term-deleted) 상태로 옮겨진다는 뜻입니다.

이 동기화는 “동기화 전략”으로 제어할 수 있으며, 보통 [`Session.execute.execution_options`](../session_api.md#sqlalchemy.orm.Session.execute.params.execution_options "sqlalchemy.orm.Session.execute") 딕셔너리를 사용하여 문자열 ORM 실행 옵션으로 전달합니다:

```pycon+sql
>>> from sqlalchemy import update
>>> stmt = (
...     update(User).where(User.name == "squidward").values(fullname="Squidward Tentacles")
... )
>>> session.execute(stmt, execution_options={"synchronize_session": False})
UPDATE user_account SET fullname=? WHERE user_account.name = ?
[...] ('Squidward Tentacles', 'squidward')
<...>
```

[`Executable.execution_options()`](../../core/selectable.md#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options") 메서드를 사용하여 실행 옵션을 문 자체와 함께 묶을 수도 있습니다:

```pycon+sql
>>> from sqlalchemy import update
>>> stmt = (
...     update(User)
...     .where(User.name == "squidward")
...     .values(fullname="Squidward Tentacles")
...     .execution_options(synchronize_session=False)
... )
>>> session.execute(stmt)
UPDATE user_account SET fullname=? WHERE user_account.name = ?
[...] ('Squidward Tentacles', 'squidward')
<...>
```

`synchronize_session`에는 다음 값이 지원됩니다.

- `'auto'` - 기본값입니다. RETURNING을 지원하는 백엔드에서는 `'fetch'` 전략을 사용하며, 여기에는 MySQL을 제외한 모든 SQLAlchemy 네이티브 드라이버가 포함됩니다. RETURNING이 지원되지 않으면 대신 `'evaluate'` 전략을 사용합니다.
- `'fetch'` - UPDATE나 DELETE 전에 SELECT를 수행하거나, 데이터베이스가 지원하면 RETURNING을 사용하여 영향을 받는 행의 기본 키 식별자를 가져옵니다. 이로써 작업의 영향을 받는 메모리 내 객체를 새 값으로 새로 고치거나(업데이트) [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 제거할 수 있습니다(삭제). 주어진 [`update()`](../../core/dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update") 구성 요소나 [`delete()`](../../core/dml.md#sqlalchemy.sql.expression.delete "sqlalchemy.sql.expression.delete") 구성 요소가 [`UpdateBase.returning()`](../../core/dml.md#sqlalchemy.sql.expression.UpdateBase.returning "sqlalchemy.sql.expression.UpdateBase.returning")을 사용하여 엔티티나 열을 명시적으로 지정하더라도 이 동기화 전략을 사용할 수 있습니다.

  버전 2.0에서 변경: WHERE 기준이 있는 ORM을 사용하는 UPDATE와 DELETE를 사용할 때 명시적인 [`UpdateBase.returning()`](../../core/dml.md#sqlalchemy.sql.expression.UpdateBase.returning "sqlalchemy.sql.expression.UpdateBase.returning")을 `'fetch'` 동기화 전략과 결합할 수 있습니다. 실제 문에는 `'fetch'` 전략에 필요한 열과 요청된 열의 합집합이 포함됩니다.
- `'evaluate'` - UPDATE 문이나 DELETE 문에 주어진 WHERE 기준을 Python에서 평가하여 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 안에서 일치하는 객체를 찾아야 함을 나타냅니다. 이 방식은 작업에 SQL 왕복을 추가하지 않으며, RETURNING 지원이 없을 때 더 효율적일 수 있습니다. 기준이 복잡한 UPDATE 문이나 DELETE 문의 경우 `'evaluate'` 전략이 Python에서 표현식을 평가하지 못하고 오류를 일으킬 수 있습니다. 이런 일이 일어나면 대신 작업에 `'fetch'` 전략을 사용하세요.

  팁

  SQL 표현식이 [`Operators.op()`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op")나 [`custom_op`](../../core/sqlelement.md#sqlalchemy.sql.expression.custom_op "sqlalchemy.sql.expression.custom_op") 기능을 사용하는 사용자 정의 연산자를 사용한다면, [`Operators.op.python_impl`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op.params.python_impl "sqlalchemy.sql.expression.Operators.op") 매개변수를 사용하여 `"evaluate"` 동기화 전략이 사용할 Python 함수를 나타낼 수 있습니다.

  버전 2.0에 추가.

  경고

  만료된 객체가 많은 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 UPDATE 작업을 실행하려면 `"evaluate"` 전략을 피해야 합니다. WHERE 기준에 필요한 어트리뷰트가 만료된 객체는 SQL을 내보내지 않고는 기준에 대해 검사할 수 없으므로, 동기화되는 대신 객체 전체가 만료되고 다음에 접근할 때 자체 SELECT로 새로 고쳐집니다. 이 경우, 특히 백엔드가 RETURNING을 지원한다면 `"fetch"` 전략을 우선해야 합니다.
- `False` - 세션을 동기화하지 않습니다. 이 옵션은 RETURNING을 지원하지 않아 `"evaluate"` 전략을 사용할 수 없는 백엔드에서 유용할 수 있습니다. 이 경우 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 안의 객체 상태는 바뀌지 않으며, 일치한 행에 보통 대응할 객체가 있더라도 내보낸 UPDATE 문이나 DELETE 문에 자동으로 맞춰지지 않습니다.

### 사용자 정의 WHERE 기준을 사용하는 UPDATE/DELETE에 RETURNING 사용하기

[`UpdateBase.returning()`](../../core/dml.md#sqlalchemy.sql.expression.UpdateBase.returning "sqlalchemy.sql.expression.UpdateBase.returning") 메서드는 WHERE 기준이 있는 ORM을 사용하는 UPDATE 및 DELETE와 완전히 호환됩니다. RETURNING에 전체 ORM 객체 및/또는 열을 지정할 수 있습니다:

```pycon+sql
>>> from sqlalchemy import update
>>> stmt = (
...     update(User)
...     .where(User.name == "squidward")
...     .values(fullname="Squidward Tentacles")
...     .returning(User)
... )
>>> result = session.scalars(stmt)
UPDATE user_account SET fullname=? WHERE user_account.name = ?
RETURNING id, name, fullname, species
[...] ('Squidward Tentacles', 'squidward')
>>> print(result.all())
[User(name='squidward', fullname='Squidward Tentacles')]
```

RETURNING 지원은 역시 RETURNING을 사용하는 `fetch` 동기화 전략과도 호환됩니다. ORM은 동기화가 진행되면서도 반환된 [`Result`](../../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")가 요청된 엔티티와 SQL 열을 요청한 순서대로 포함하도록 RETURNING의 열을 적절히 구성합니다.

버전 2.0에 추가: ORM을 사용하는 UPDATE와 DELETE에 [`UpdateBase.returning()`](../../core/dml.md#sqlalchemy.sql.expression.UpdateBase.returning "sqlalchemy.sql.expression.UpdateBase.returning")을 사용하면서도 `fetch` 동기화 전략과의 완전한 호환성을 유지할 수 있습니다.

### 조인된 테이블 상속에서 사용자 정의 WHERE 기준을 사용하는 UPDATE/DELETE

[기본 키를 사용하는 ORM 대량 UPDATE](#orm-queryguide-bulk-update)와 달리, WHERE 기준이 있는 UPDATE/DELETE 기능은 [`Session.execute()`](../session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 호출마다 하나의 UPDATE 문이나 DELETE 문만 내보냅니다. 즉 조인된 테이블 상속 매핑의 서브클래스처럼 여러 테이블 매핑에 대해 [`update()`](../../core/dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update") 문이나 [`delete()`](../../core/dml.md#sqlalchemy.sql.expression.delete "sqlalchemy.sql.expression.delete") 문을 실행할 때, 문은 백엔드의 현재 기능에 맞아야 합니다. 백엔드가 여러 테이블을 참조하는 UPDATE 문이나 DELETE 문을 지원하지 않거나 제한적으로만 지원할 수 있습니다. 따라서 조인된 상속 서브클래스 같은 매핑에서는 WHERE 기준이 있는 UPDATE/DELETE 기능의 ORM 버전을 구체적인 상황에 따라 제한된 범위에서만 사용하거나 전혀 사용할 수 없습니다.

경고

앞에서 언급했듯이 ORM을 사용하는 UPDATE와 DELETE는 **이러한 문의 여러 테이블 형식을 사용할 때 부모/자식 테이블 사이의 조인 기준을 자동으로 적용하지 않습니다**. 아래 예와 같이 이 기준을 수동으로 조합해야 합니다. 또한 삭제의 경우 행은 항상 부모 테이블과 자식 테이블 모두에서 동시에 삭제되어야 합니다. 여러 테이블 DELETE 형식은 실제로 여러 테이블에서 행을 제거하지 않으므로 **조인된 테이블 상속 매핑을 삭제하는 데는 일반적으로 유용하지 않습니다**.

여러 테이블 형식을 사용할 때는 항상 테스트 데이터베이스에서 이러한 쿼리를 테스트하고, 테스트할 때 [카테시안 곱 경고](https://docs.sqlalchemy.org/en/21/changelog/migration_14.html#change-4737)가 나오는지 항상 주의하세요. 이 경고는 의도한 것보다 많은 행이 일치하고 있을 수 있음을 나타냅니다.

조인된 테이블 서브클래스에 여러 행 UPDATE 문을 내보내는 가장 간단한 방법은 하위 테이블만 참조하는 것입니다. 즉 아래 예와 같이 [`Update()`](../../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 구성 요소가 서브클래스 테이블에 국한된 어트리뷰트만 참조해야 합니다:

```pycon+sql
>>> stmt = (
...     update(Manager)
...     .where(Manager.id == 1)
...     .values(manager_name="Sandy Cheeks, President")
... )
>>> session.execute(stmt)
UPDATE manager SET manager_name=? WHERE manager.id = ?
[...] ('Sandy Cheeks, President', 1)
<...>
```

위의 형식을 사용할 때, 행을 찾기 위해 기반 테이블을 참조하면서 모든 SQL 백엔드에서 동작하는 기초적인 방법은 서브쿼리를 사용하는 것입니다:

```pycon+sql
>>> stmt = (
...     update(Manager)
...     .where(
...         Manager.id
...         == select(Employee.id).where(Employee.name == "sandy").scalar_subquery()
...     )
...     .values(manager_name="Sandy Cheeks, President")
... )
>>> session.execute(stmt)
UPDATE manager SET manager_name=? WHERE manager.id = (SELECT employee.id
FROM employee
WHERE employee.name = ?) RETURNING id
[...] ('Sandy Cheeks, President', 'sandy')
<...>
```

UPDATE…FROM을 지원하는 백엔드에서는 서브쿼리 대신 추가적인 일반 WHERE 기준으로 나타낼 수 있지만, 두 테이블 사이의 기준은 어떤 식으로든 명시적으로 나타내야 합니다:

```pycon+sql
>>> stmt = (
...     update(Manager)
...     .where(Manager.id == Employee.id, Employee.name == "sandy")
...     .values(manager_name="Sandy Cheeks, President")
... )
>>> session.execute(stmt)
UPDATE manager SET manager_name=? FROM employee
WHERE manager.id = employee.id AND employee.name = ?
[...] ('Sandy Cheeks, President', 'sandy')
<...>
```

DELETE의 경우 PostgreSQL, MySQL/MariaDB, SQL Server 같은 많은 백엔드가 여러 테이블 형식의 DELETE를 지원하지만, 문은 문의 기본 테이블에서만 행을 삭제합니다. 따라서 조인된 상속 매핑의 많은 행을 DELETE하려면 `ON DELETE CASCADE`를 포함하는 외래 키 제약 조건을 구성하거나, 아래와 같이 **테이블마다 개별 DELETE 문**을 내보내야 합니다:

```pycon+sql
>>> from sqlalchemy import delete
>>> session.execute(delete(Manager).where(Manager.id == 1))
DELETE FROM manager WHERE manager.id = ?
[...] (1,)
<...>
>>> session.execute(delete(Employee).where(Employee.id == 1))
DELETE FROM employee WHERE employee.id = ?
[...] (1,)
<...>
```

전반적으로 사용자 정의 WHERE 기준을 사용할 성능상의 근거가 없다면, 조인된 상속과 다른 여러 테이블 매핑의 행을 업데이트하고 삭제할 때는 일반적인 [작업 단위](../../glossary.md#term-unit-of-work) 과정을 **우선해야 합니다**.

### 레거시 Query 메서드

WHERE가 있는 ORM을 사용하는 UPDATE/DELETE 기능은 원래 이제 레거시가 된 [`Query`](query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체의 [`Query.update()`](query.md#sqlalchemy.orm.Query.update "sqlalchemy.orm.Query.update") 메서드와 [`Query.delete()`](query.md#sqlalchemy.orm.Query.delete "sqlalchemy.orm.Query.delete") 메서드에 포함되어 있었습니다. 이 메서드는 계속 사용할 수 있으며 [사용자 정의 WHERE 기준을 사용하는 ORM UPDATE와 DELETE](#orm-queryguide-update-delete-where)에서 설명한 것과 같은 기능의 일부를 제공합니다. 주된 차이점은 레거시 메서드가 명시적인 RETURNING 지원을 제공하지 않는다는 것입니다.

더 보기

[`Query.update()`](query.md#sqlalchemy.orm.Query.update "sqlalchemy.orm.Query.update")

[`Query.delete()`](query.md#sqlalchemy.orm.Query.delete "sqlalchemy.orm.Query.delete")

ORM 쿼리 안내

다음 쿼리 안내 섹션: [열 로딩 옵션](columns.md)
