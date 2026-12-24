<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/nonstandard_mappings.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 비전통적 매핑

## 여러 테이블에 클래스 매핑하기

매퍼는 일반 테이블 외에도 임의의 관계형 단위(*selectable*이라고 합니다)에 대해 구성할 수 있습니다. 예를 들어 [`join()`](../core/selectable.md#sqlalchemy.sql.expression.join "sqlalchemy.sql.expression.join") 함수는 자체 복합 기본 키를 갖춘, 여러 테이블로 이루어진 선택 가능한 단위를 만들며, 이는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 같은 방식으로 매핑할 수 있습니다:

```python
from sqlalchemy import Table, Column, Integer, String, MetaData, join, ForeignKey
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import column_property

metadata_obj = MetaData()

# define two Table objects
user_table = Table(
    "user",
    metadata_obj,
    Column("id", Integer, primary_key=True),
    Column("name", String),
)

address_table = Table(
    "address",
    metadata_obj,
    Column("id", Integer, primary_key=True),
    Column("user_id", Integer, ForeignKey("user.id")),
    Column("email_address", String),
)

# define a join between them.  This
# takes place across the user.id and address.user_id
# columns.
user_address_join = join(user_table, address_table)

class Base(DeclarativeBase):
    metadata = metadata_obj

# map to it
class AddressUser(Base):
    __table__ = user_address_join

    id = column_property(user_table.c.id, address_table.c.user_id)
    address_id = address_table.c.id
```

위의 예에서 조인은 `user` 테이블과 `address` 테이블 양쪽의 열을 표현합니다. `user.id` 열과 `address.user_id` 열은 외래 키로 같다고 간주되므로, 매핑에서는 특수한 열 매핑을 나타내는 [`column_property()`](mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")를 사용하여 하나의 어트리뷰트 `AddressUser.id`로 정의합니다. 구성의 이 부분을 바탕으로, 매핑은 플러시가 일어날 때 `user.id`의 새 기본 키 값을 `address.user_id` 열로 복사합니다.

또한 `address.id` 열은 `address_id`라는 어트리뷰트에 명시적으로 매핑됩니다. 이는 여기서 `address.user_id` 외래 키와 결합된 `user` 테이블을 참조하도록 할당된 같은 이름의 `AddressUser.id` 어트리뷰트와 `address.id` 열의 매핑을 **구별하기** 위한 것입니다.

위의 매핑에서 자연스러운 기본 키는 `(user.id, address.id)`의 복합입니다. 이들이 `user` 테이블과 `address` 테이블을 결합한 기본 키 열이기 때문입니다. `AddressUser` 객체의 식별자는 이 두 값을 기준으로 하며, `AddressUser` 객체에서는 `(AddressUser.id, AddressUser.address_id)`로 나타냅니다.

`AddressUser.id` 열을 참조할 때, 두 열은 동의어이므로 대부분의 SQL 표현식은 매핑된 열 목록의 첫 번째 열만 사용합니다. 그러나 별칭 등을 고려하는 적절한 문맥을 활용하면서 두 열을 동시에 참조해야 하는 GROUP BY 표현식 같은 특수한 사용 사례에서는 [`Comparator.expressions`](internals.md#sqlalchemy.orm.ColumnProperty.Comparator.expressions "sqlalchemy.orm.ColumnProperty.Comparator.expressions") 접근자를 사용할 수 있습니다:

```python
stmt = select(AddressUser).group_by(*AddressUser.id.expressions)
```

참고

위에서 보여 준 여러 테이블에 대한 매핑은 영속화, 즉 대상 테이블 안의 행에 대한 INSERT, UPDATE, DELETE를 지원합니다. 그러나 한 레코드에 대해 한 테이블을 UPDATE하면서 동시에 다른 테이블에 INSERT나 DELETE를 수행하는 작업은 지원하지 않습니다. 즉 레코드 PtoQ가 테이블 “p”와 “q”에 매핑되어 있고 “p”와 “q”의 LEFT OUTER JOIN을 바탕으로 한 행이 있을 때, 기존 레코드에서 “q” 테이블의 데이터를 변경하는 UPDATE가 진행되면 “q”의 행이 존재해야 합니다. 기본 키 식별자가 이미 있으면 INSERT를 내보내지 않습니다. 행이 없으면, UPDATE의 영향을 받은 행 수의 보고를 지원하는 대부분의 DBAPI 드라이버에서 ORM은 업데이트된 행을 감지하지 못하고 오류를 일으킵니다. 그렇지 않으면 데이터가 소리 없이 무시됩니다.

관련 행을 즉석에서 “삽입”할 수 있게 하는 방법으로 .MapperEvents.before_update 이벤트를 활용할 수 있으며, 다음과 같습니다:

```python
from sqlalchemy import event

@event.listens_for(PtoQ, "before_update")
def receive_before_update(mapper, connection, target):
    if target.some_required_attr_on_q is None:
        connection.execute(q_table.insert(), {"id": target.id})
```

위에서는 [`Table.insert()`](../core/metadata.md#sqlalchemy.schema.Table.insert "sqlalchemy.schema.Table.insert")로 INSERT 구성 요소를 만든 다음, 플러시 과정에서 다른 SQL을 내보내는 데 사용하는 것과 같은 주어진 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")으로 실행하여 `q_table` 테이블에 행을 INSERT합니다. “p”에서 “q”로의 LEFT OUTER JOIN에 “q” 쪽 항목이 없음을 감지하는 로직은 사용자가 제공해야 합니다.

## 임의의 서브쿼리에 클래스 매핑하기

조인에 매핑하는 것과 비슷하게, 일반 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 객체도 매퍼와 함께 사용할 수 있습니다. 아래 예제 조각은 `Customer`라는 클래스를 서브쿼리에 대한 조인을 포함하는 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")에 매핑하는 것을 보여 줍니다:

```python
from sqlalchemy import select, func

subq = (
    select(
        func.count(orders.c.id).label("order_count"),
        func.max(orders.c.price).label("highest_order"),
        orders.c.customer_id,
    )
    .group_by(orders.c.customer_id)
    .subquery()
)

customer_select = (
    select(customers, subq)
    .join_from(customers, subq, customers.c.id == subq.c.customer_id)
    .subquery()
)

class Customer(Base):
    __table__ = customer_select
```

위에서 `customer_select`가 나타내는 전체 행은 `customers` 테이블의 모든 열과, `subq` 서브쿼리가 노출하는 열인 `order_count`, `highest_order`, `customer_id`입니다. `Customer` 클래스를 이 selectable에 매핑하면 이러한 어트리뷰트를 포함하는 클래스가 만들어집니다.

ORM이 `Customer`의 새 인스턴스를 영속화할 때 실제로는 `customers` 테이블만 INSERT를 받습니다. `orders` 테이블의 기본 키가 매핑에 나타나지 않기 때문입니다. ORM은 기본 키를 매핑한 테이블에만 INSERT를 내보냅니다.

참고

임의의 SELECT 문, 특히 위와 같이 복잡한 문에 매핑하는 관행은 거의 필요하지 않습니다. 이는 필연적으로 복잡한 쿼리를 만드는 경향이 있으며, 직접 쿼리를 구성하여 만드는 것보다 효율이 떨어지는 경우가 많습니다. 이 관행은 어느 정도 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 구성 요소가 주된 쿼리 인터페이스를 나타내도록 의도되었던 SQLAlchemy의 아주 초기 역사에 바탕을 두고 있습니다. 최신 사용법에서는 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체로 복잡한 복합 문을 포함한 사실상 모든 SELECT 문을 구성할 수 있으므로, “selectable에 매핑하는” 방식보다 이를 우선해야 합니다.

## 한 클래스에 여러 매퍼

최신 SQLAlchemy에서 특정 클래스는 한 번에 하나의 이른바 **기본(primary)** 매퍼로만 매핑됩니다. 이 매퍼는 쿼리, 영속화, 매핑된 클래스의 계측이라는 세 가지 주요 기능 영역에 관여합니다. 기본 매퍼의 근거는 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 클래스를 특정 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")로 영속화할 뿐 아니라, 테이블 메타데이터에 따라 구체적으로 구성된 클래스의 어트리뷰트를 [계측하여](../glossary.md#term-instrumenting) 클래스 자체를 수정한다는 사실과 관련이 있습니다. 실제로 클래스를 계측할 수 있는 매퍼는 하나뿐이므로, 둘 이상의 매퍼가 동등하게 한 클래스와 연관될 수는 없습니다.

“비기본(non-primary)” 매퍼라는 개념은 SQLAlchemy의 여러 버전에 존재했지만 버전 1.3부터 이 기능은 사용 중단되었습니다. 이런 비기본 매퍼가 유용한 유일한 경우는 대안 selectable에 대해 클래스와의 관계를 구성할 때입니다. 이 사용 사례는 이제 `aliased` 구성 요소로 처리하며 [별칭 클래스에 대한 관계](join_conditions.md#relationship-aliased-class)에서 설명합니다.

상황에 따라 실제로 서로 다른 테이블에 완전히 영속화할 수 있는 클래스라는 사용 사례에 대해서는, SQLAlchemy의 아주 초기 버전에서 Hibernate에서 가져온 “entity name” 기능이라는 것을 제공했습니다. 그러나 매핑된 클래스 자체가 SQL 표현식 구성의 원천이 되면서, 즉 클래스의 어트리뷰트 자체가 매핑된 테이블 열에 직접 연결되면서, 이 사용 사례는 SQLAlchemy 안에서 실현할 수 없게 되었습니다. 이 기능은 제거되고, 계측의 모호성 없이 이 작업을 수행하는 단순한 방법, 즉 각각 개별적으로 매핑되는 새 서브클래스를 만드는 방법으로 대체되었습니다. 이 패턴은 이제 [Entity Name](https://www.sqlalchemy.org/trac/wiki/UsageRecipes/EntityName) 레시피로 제공됩니다.
