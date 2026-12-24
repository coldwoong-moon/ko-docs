<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/large_collections.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 큰 컬렉션 다루기

[`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 기본 동작은, 컬렉션의 내용을 데이터베이스에서 언제 어떻게 로드할지 제어하는 구성된 [로더 전략](queryguide/relationships.md#orm-queryguide-relationship-loaders)을 바탕으로 컬렉션의 내용을 메모리에 완전히 로드하는 것입니다. 관련 컬렉션은 접근하거나 즉시 로딩할 때뿐 아니라, 대부분의 경우 컬렉션 자체가 변경될 때, 그리고 소유하는 객체가 작업 단위 시스템에 의해 삭제될 때에도 채워져야 하므로 메모리에 로드될 수 있습니다.

관련 컬렉션이 잠재적으로 매우 크다면, 시간, 네트워크, 메모리 리소스를 지나치게 소비할 수 있으므로 어떤 상황에서도 그런 컬렉션을 메모리에 채우는 것이 현실적이지 않을 수 있습니다.

이 섹션에는 적절한 성능을 유지하면서 큰 컬렉션에 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 사용할 수 있도록 의도된 API 기능이 포함되어 있습니다.

## 쓰기 전용 관계

**쓰기 전용** 로더 전략은 계속 쓸 수 있지만 내용을 메모리에 로드하지 않는 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 구성하는 주된 수단입니다. 현대적인 타입 어노테이션 Declarative 형식의 쓰기 전용 ORM 구성은 다음과 같습니다.

```python
>>> from decimal import Decimal
>>> from datetime import datetime

>>> from sqlalchemy import ForeignKey
>>> from sqlalchemy import func
>>> from sqlalchemy.orm import DeclarativeBase
>>> from sqlalchemy.orm import Mapped
>>> from sqlalchemy.orm import mapped_column
>>> from sqlalchemy.orm import relationship
>>> from sqlalchemy.orm import Session
>>> from sqlalchemy.orm import WriteOnlyMapped

>>> class Base(DeclarativeBase):
...     pass

>>> class Account(Base):
...     __tablename__ = "account"
...     id: Mapped[int] = mapped_column(primary_key=True)
...     identifier: Mapped[str]
...
...     account_transactions: WriteOnlyMapped["AccountTransaction"] = relationship(
...         cascade="all, delete-orphan",
...         passive_deletes=True,
...         order_by="AccountTransaction.timestamp",
...     )
...
...     def __repr__(self):
...         return f"Account(identifier={self.identifier!r})"

>>> class AccountTransaction(Base):
...     __tablename__ = "account_transaction"
...     id: Mapped[int] = mapped_column(primary_key=True)
...     account_id: Mapped[int] = mapped_column(
...         ForeignKey("account.id", ondelete="cascade")
...     )
...     description: Mapped[str]
...     amount: Mapped[Decimal]
...     timestamp: Mapped[datetime] = mapped_column(default=func.now())
...
...     def __repr__(self):
...         return (
...             f"AccountTransaction(amount={self.amount:.2f}, "
...             f"timestamp={self.timestamp.isoformat()!r})"
...         )
...
...     __mapper_args__ = {"eager_defaults": True}
```

위에서 `account_transactions` 관계는 일반 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 어노테이션이 아니라 [`WriteOnlyMapped`](#sqlalchemy.orm.WriteOnlyMapped "sqlalchemy.orm.WriteOnlyMapped") 타입 어노테이션을 사용하여 구성되었습니다. 이 어노테이션은 런타임에 대상 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 `lazy="write_only"`라는 [로더 전략](queryguide/relationships.md#orm-queryguide-relationship-loaders)을 할당합니다. [`WriteOnlyMapped`](#sqlalchemy.orm.WriteOnlyMapped "sqlalchemy.orm.WriteOnlyMapped") 어노테이션은 객체의 인스턴스에서 [`WriteOnlyCollection`](#sqlalchemy.orm.WriteOnlyCollection "sqlalchemy.orm.WriteOnlyCollection") 컬렉션 타입을 사용함을 나타내는 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 어노테이션의 대안 형식입니다.

위의 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성에는 `Account` 객체가 삭제될 때, 그리고 `AccountTransaction` 객체가 `account_transactions` 컬렉션에서 제거될 때 취할 조치에 관한 몇 가지 요소도 포함되어 있습니다. 이 요소는 다음과 같습니다.

- `passive_deletes=True` - `Account`가 삭제될 때 [작업 단위](../glossary.md#term-unit-of-work)가 컬렉션을 로드하지 않아도 되게 합니다. [ORM 관계에 외래 키 ON DELETE 캐스케이드 사용하기](cascades.md#passive-deletes)를 참고하세요.
- [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 제약 조건에 구성된 `ondelete="cascade"`. 이 역시 [ORM 관계에 외래 키 ON DELETE 캐스케이드 사용하기](cascades.md#passive-deletes)에서 자세히 설명합니다.
- `cascade="all, delete-orphan"` - `AccountTransaction` 객체가 컬렉션에서 제거될 때 이를 삭제하도록 [작업 단위](../glossary.md#term-unit-of-work)에 지시합니다. [캐스케이드](cascades.md#unitofwork-cascades) 문서의 [delete-orphan](cascades.md#cascade-delete-orphan)을 참고하세요.

버전 2.0에 추가: “쓰기 전용” 관계 로더를 추가했습니다.

### 새 쓰기 전용 컬렉션 만들고 저장하기

쓰기 전용 컬렉션은 [일시적(transient)](../glossary.md#term-transient) 또는 [대기(pending)](../glossary.md#term-pending) 객체에 대해**서만** 컬렉션 전체를 직접 대입하는 것을 허용합니다. 위의 매핑에서 이는 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 추가할 `AccountTransaction` 객체의 시퀀스로 새 `Account` 객체를 만들 수 있음을 나타냅니다. 시작할 객체의 원천으로 모든 Python 이터러블을 사용할 수 있으며, 아래에서는 Python `list`를 사용합니다:

```pycon+sql
>>> new_account = Account(
...     identifier="account_01",
...     account_transactions=[
...         AccountTransaction(description="initial deposit", amount=Decimal("500.00")),
...         AccountTransaction(description="transfer", amount=Decimal("1000.00")),
...         AccountTransaction(description="withdrawal", amount=Decimal("-29.50")),
...     ],
... )

>>> with Session(engine) as session:
...     session.add(new_account)
...     session.commit()
BEGIN (implicit)
INSERT INTO account (identifier) VALUES (?)
[...] ('account_01',)
INSERT INTO account_transaction (account_id, description, amount, timestamp)
VALUES (?, ?, ?, CURRENT_TIMESTAMP) RETURNING id, timestamp
[... (insertmanyvalues) 1/3 (ordered; batch not supported)] (1, 'initial deposit', 500.0)
INSERT INTO account_transaction (account_id, description, amount, timestamp)
VALUES (?, ?, ?, CURRENT_TIMESTAMP) RETURNING id, timestamp
[insertmanyvalues 2/3 (ordered; batch not supported)] (1, 'transfer', 1000.0)
INSERT INTO account_transaction (account_id, description, amount, timestamp)
VALUES (?, ?, ?, CURRENT_TIMESTAMP) RETURNING id, timestamp
[insertmanyvalues 3/3 (ordered; batch not supported)] (1, 'withdrawal', -29.5)
COMMIT
```

객체가 데이터베이스에 저장되면(즉 [영속(persistent)](../glossary.md#term-persistent) 또는 [분리된(detached)](../glossary.md#term-detached) 상태이면) 컬렉션을 새 항목으로 확장하고 개별 항목을 제거할 수 있습니다. 그러나 컬렉션을 **더 이상 전체 교체 컬렉션으로 다시 대입할 수는 없습니다**. 그런 작업은 이전 항목을 새 항목과 조정하기 위해 이전 컬렉션을 메모리에 완전히 로드해야 하기 때문입니다:

```pycon+sql
>>> new_account.account_transactions = [
...     AccountTransaction(description="some transaction", amount=Decimal("10.00"))
... ]
Traceback (most recent call last):
...
sqlalchemy.exc.InvalidRequestError: Collection "Account.account_transactions" does not
support implicit iteration; collection replacement operations can't be used
```

### 기존 컬렉션에 새 항목 추가하기

영속 객체의 쓰기 전용 컬렉션에서 [작업 단위](../glossary.md#term-unit-of-work) 과정을 사용한 컬렉션 수정은 [`WriteOnlyCollection.add()`](#sqlalchemy.orm.WriteOnlyCollection.add "sqlalchemy.orm.WriteOnlyCollection.add"), [`WriteOnlyCollection.add_all()`](#sqlalchemy.orm.WriteOnlyCollection.add_all "sqlalchemy.orm.WriteOnlyCollection.add_all"), [`WriteOnlyCollection.remove()`](#sqlalchemy.orm.WriteOnlyCollection.remove "sqlalchemy.orm.WriteOnlyCollection.remove") 메서드를 사용해서만 진행할 수 있습니다:

```pycon+sql
>>> from sqlalchemy import select
>>> session = Session(engine, expire_on_commit=False)
>>> existing_account = session.scalar(select(Account).filter_by(identifier="account_01"))
BEGIN (implicit)
SELECT account.id, account.identifier
FROM account
WHERE account.identifier = ?
[...] ('account_01',)
>>> existing_account.account_transactions.add_all(
...     [
...         AccountTransaction(description="paycheck", amount=Decimal("2000.00")),
...         AccountTransaction(description="rent", amount=Decimal("-800.00")),
...     ]
... )
>>> session.commit()
INSERT INTO account_transaction (account_id, description, amount, timestamp)
VALUES (?, ?, ?, CURRENT_TIMESTAMP) RETURNING id, timestamp
[... (insertmanyvalues) 1/2 (ordered; batch not supported)] (1, 'paycheck', 2000.0)
INSERT INTO account_transaction (account_id, description, amount, timestamp)
VALUES (?, ?, ?, CURRENT_TIMESTAMP) RETURNING id, timestamp
[insertmanyvalues 2/2 (ordered; batch not supported)] (1, 'rent', -800.0)
COMMIT
```

위에서 추가한 항목은 다음 플러시까지 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 안의 대기 큐에 보관되며, 추가된 객체가 이전에 [일시적(transient)](../glossary.md#term-transient)이었다고 가정하면 플러시 시점에 데이터베이스에 INSERT됩니다.

### 항목 쿼리하기

[`WriteOnlyCollection`](#sqlalchemy.orm.WriteOnlyCollection "sqlalchemy.orm.WriteOnlyCollection")은 어느 시점에서도 컬렉션의 현재 내용에 대한 참조를 저장하지 않으며, 내용을 로드하기 위해 데이터베이스에 SELECT를 직접 내보내는 동작도 없습니다. 최우선 가정은 컬렉션이 수천 또는 수백만 개의 행을 담을 수 있으며, 다른 작업의 부수 효과로 메모리에 완전히 로드되어서는 절대 안 된다는 것입니다.

대신 [`WriteOnlyCollection`](#sqlalchemy.orm.WriteOnlyCollection "sqlalchemy.orm.WriteOnlyCollection")에는 [`WriteOnlyCollection.select()`](#sqlalchemy.orm.WriteOnlyCollection.select "sqlalchemy.orm.WriteOnlyCollection.select") 같은 SQL 생성 헬퍼가 포함되어 있습니다. 이 메서드는 현재 부모 행에 맞는 올바른 WHERE / FROM 조건이 미리 구성된 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소를 생성합니다. 그런 다음 이를 추가로 수정하여 원하는 범위의 행을 SELECT할 수 있으며, 메모리 효율적인 방식으로 전체 컬렉션을 반복하려는 프로세스에서는 [서버 측 커서](queryguide/api.md#orm-queryguide-yield-per) 같은 기능을 사용하여 호출할 수도 있습니다.

생성되는 문은 아래와 같습니다. 예제 매핑에서 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 [`relationship.order_by`](relationship_api.md#sqlalchemy.orm.relationship.params.order_by "sqlalchemy.orm.relationship") 매개변수로 지정한 ORDER BY 조건도 포함한다는 점에 유의하세요. 매개변수를 구성하지 않으면 이 조건은 생략됩니다:

```pycon+sql
>>> print(existing_account.account_transactions.select())
SELECT account_transaction.id, account_transaction.account_id, account_transaction.description,
account_transaction.amount, account_transaction.timestamp
FROM account_transaction
WHERE :param_1 = account_transaction.account_id ORDER BY account_transaction.timestamp
```

이 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소를 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 함께 사용하여 `AccountTransaction` 객체를 쿼리할 수 있습니다. ORM 객체를 직접 산출하는 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")를 반환하는 [`Session.scalars()`](session_api.md#sqlalchemy.orm.Session.scalars "sqlalchemy.orm.Session.scalars") 메서드를 사용하는 것이 가장 쉽습니다. 필수는 아니지만, 반환되는 레코드를 제한하기 위해 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")를 추가로 수정하는 것이 일반적입니다. 아래 예제에서는 “debit” 계정 거래만 로드하는 추가 WHERE 조건과, 처음 열 개의 행만 가져오는 “LIMIT 10”을 함께 추가합니다:

```pycon+sql
>>> account_transactions = session.scalars(
...     existing_account.account_transactions.select()
...     .where(AccountTransaction.amount < 0)
...     .limit(10)
... ).all()
BEGIN (implicit)
SELECT account_transaction.id, account_transaction.account_id, account_transaction.description,
account_transaction.amount, account_transaction.timestamp
FROM account_transaction
WHERE ? = account_transaction.account_id AND account_transaction.amount < ?
ORDER BY account_transaction.timestamp  LIMIT ? OFFSET ?
[...] (1, 0, 10, 0)
>>> print(account_transactions)
[AccountTransaction(amount=-29.50, timestamp='...'), AccountTransaction(amount=-800.00, timestamp='...')]
```

### 항목 제거하기

현재 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 대해 [영속(persistent)](../glossary.md#term-persistent) 상태로 로드된 개별 항목은 [`WriteOnlyCollection.remove()`](#sqlalchemy.orm.WriteOnlyCollection.remove "sqlalchemy.orm.WriteOnlyCollection.remove") 메서드를 사용하여 컬렉션에서 제거하도록 표시할 수 있습니다. 작업이 진행될 때 플러시 과정은 객체가 이미 컬렉션의 일부라고 암묵적으로 간주합니다. 아래 예제는 개별 `AccountTransaction` 항목의 제거를 보여 주며, [캐스케이드](cascades.md#unitofwork-cascades) 설정에 따라 그 행의 DELETE로 이어집니다:

```pycon+sql
>>> existing_transaction = account_transactions[0]
>>> existing_account.account_transactions.remove(existing_transaction)
>>> session.commit()
DELETE FROM account_transaction WHERE account_transaction.id = ?
[...] (3,)
COMMIT
```

다른 ORM 매핑 컬렉션과 마찬가지로, 객체 제거는 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 [delete-orphan](cascades.md#cascade-delete-orphan) 구성에 따라 객체를 데이터베이스에 남겨 둔 채 컬렉션과의 연관을 해제하거나, 그 행에 대해 DELETE를 내보낼 수 있습니다.

삭제 없는 컬렉션 제거는 [일대다](basic_relationships.md#relationship-patterns-o2m) 관계의 경우 외래 키 열을 NULL로 설정하는 것이고, [다대다](basic_relationships.md#relationships-many-to-many) 관계의 경우 대응하는 연관 행을 삭제하는 것입니다.

### 새 항목 대량 INSERT

[`WriteOnlyCollection`](#sqlalchemy.orm.WriteOnlyCollection "sqlalchemy.orm.WriteOnlyCollection")은 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 객체 같은 DML 구성 요소를 생성할 수 있으며, 이는 ORM 컨텍스트에서 대량 삽입 동작을 만드는 데 사용할 수 있습니다. ORM 대량 삽입의 개요는 [ORM 대량 INSERT 문](queryguide/dml.md#orm-queryguide-bulk-insert) 섹션을 참고하세요.

#### 일대다 컬렉션

**일반적인 일대다 컬렉션에 한해**, [`WriteOnlyCollection.insert()`](#sqlalchemy.orm.WriteOnlyCollection.insert "sqlalchemy.orm.WriteOnlyCollection.insert") 메서드는 부모 객체에 대응하는 VALUES 조건이 미리 설정된 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소를 만듭니다. 이 VALUES 조건은 전적으로 관련 테이블에 대한 것이므로, 이 문을 사용하여 동시에 관련 컬렉션의 새 레코드가 되는 새 행을 INSERT할 수 있습니다:

```pycon+sql
>>> session.execute(
...     existing_account.account_transactions.insert(),
...     [
...         {"description": "transaction 1", "amount": Decimal("47.50")},
...         {"description": "transaction 2", "amount": Decimal("-501.25")},
...         {"description": "transaction 3", "amount": Decimal("1800.00")},
...         {"description": "transaction 4", "amount": Decimal("-300.00")},
...     ],
... )
BEGIN (implicit)
INSERT INTO account_transaction (account_id, description, amount, timestamp) VALUES (?, ?, ?, CURRENT_TIMESTAMP)
[...] [(1, 'transaction 1', 47.5), (1, 'transaction 2', -501.25), (1, 'transaction 3', 1800.0), (1, 'transaction 4', -300.0)]
<...>
>>> session.commit()
COMMIT
```

더 보기

[ORM 대량 INSERT 문](queryguide/dml.md#orm-queryguide-bulk-insert) - [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)에 있음

[일대다](basic_relationships.md#relationship-patterns-o2m) - [기본 관계 패턴](basic_relationships.md#relationship-patterns)에 있음

#### 다대다 컬렉션

**다대다 컬렉션**의 경우 두 클래스 간의 관계에는 [`relationship`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 [`relationship.secondary`](relationship_api.md#sqlalchemy.orm.relationship.params.secondary "sqlalchemy.orm.relationship") 매개변수를 사용하여 구성되는 세 번째 테이블이 관여합니다. [`WriteOnlyCollection`](#sqlalchemy.orm.WriteOnlyCollection "sqlalchemy.orm.WriteOnlyCollection")을 사용하여 이 타입의 컬렉션에 행을 대량 삽입하려면, 먼저 새 레코드를 따로 대량 삽입하고 RETURNING을 사용하여 가져온 다음, 그 레코드를 [`WriteOnlyCollection.add_all()`](#sqlalchemy.orm.WriteOnlyCollection.add_all "sqlalchemy.orm.WriteOnlyCollection.add_all") 메서드에 전달할 수 있습니다. 그러면 작업 단위 과정이 이를 컬렉션의 일부로 저장합니다.

클래스 `BankAudit`가 다대다 테이블을 사용하여 많은 `AccountTransaction` 레코드를 참조한다고 가정합시다:

```pycon+sql
>>> from sqlalchemy import Table, Column
>>> audit_to_transaction = Table(
...     "audit_transaction",
...     Base.metadata,
...     Column("audit_id", ForeignKey("audit.id", ondelete="CASCADE"), primary_key=True),
...     Column(
...         "transaction_id",
...         ForeignKey("account_transaction.id", ondelete="CASCADE"),
...         primary_key=True,
...     ),
... )
>>> class BankAudit(Base):
...     __tablename__ = "audit"
...     id: Mapped[int] = mapped_column(primary_key=True)
...     account_transactions: WriteOnlyMapped["AccountTransaction"] = relationship(
...         secondary=audit_to_transaction, passive_deletes=True
...     )
```

두 작업을 보이기 위해 대량 삽입을 사용하여 `AccountTransaction` 객체를 더 추가하고, 대량 INSERT 문에 `returning(AccountTransaction)`을 추가하여 RETURNING으로 가져옵니다(기존 `AccountTransaction` 객체도 똑같이 쉽게 사용할 수 있다는 점에 유의하세요):

```pycon+sql
>>> new_transactions = session.scalars(
...     existing_account.account_transactions.insert().returning(AccountTransaction),
...     [
...         {"description": "odd trans 1", "amount": Decimal("50000.00")},
...         {"description": "odd trans 2", "amount": Decimal("25000.00")},
...         {"description": "odd trans 3", "amount": Decimal("45.00")},
...     ],
... ).all()
BEGIN (implicit)
INSERT INTO account_transaction (account_id, description, amount, timestamp) VALUES
(?, ?, ?, CURRENT_TIMESTAMP), (?, ?, ?, CURRENT_TIMESTAMP), (?, ?, ?, CURRENT_TIMESTAMP)
RETURNING id, account_id, description, amount, timestamp
[...] (1, 'odd trans 1', 50000.0, 1, 'odd trans 2', 25000.0, 1, 'odd trans 3', 45.0)
```

`AccountTransaction` 객체의 리스트가 준비되면 [`WriteOnlyCollection.add_all()`](#sqlalchemy.orm.WriteOnlyCollection.add_all "sqlalchemy.orm.WriteOnlyCollection.add_all") 메서드를 사용하여 많은 행을 한꺼번에 새 `BankAudit` 객체와 연관시킵니다:

```pycon+sql
>>> bank_audit = BankAudit()
>>> session.add(bank_audit)
>>> bank_audit.account_transactions.add_all(new_transactions)
>>> session.commit()
INSERT INTO audit DEFAULT VALUES
[...] ()
INSERT INTO audit_transaction (audit_id, transaction_id) VALUES (?, ?)
[...] [(1, 10), (1, 11), (1, 12)]
COMMIT
```

더 보기

[ORM 대량 INSERT 문](queryguide/dml.md#orm-queryguide-bulk-insert) - [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)에 있음

[다대다](basic_relationships.md#relationships-many-to-many) - [기본 관계 패턴](basic_relationships.md#relationship-patterns)에 있음

### 항목 대량 UPDATE와 DELETE

[`WriteOnlyCollection`](#sqlalchemy.orm.WriteOnlyCollection "sqlalchemy.orm.WriteOnlyCollection")이 WHERE 조건이 미리 설정된 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소를 생성할 수 있는 것과 비슷하게, 같은 WHERE 조건을 가진 [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 구성 요소와 [`Delete`](../core/dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete") 구성 요소도 생성하여 큰 컬렉션의 요소에 대해 조건 지향적인 UPDATE 문과 DELETE 문을 사용할 수 있게 합니다.

#### 일대다 컬렉션

INSERT와 마찬가지로 이 기능은 **일대다 컬렉션**에서 가장 간단합니다.

아래 예제에서는 [`WriteOnlyCollection.update()`](#sqlalchemy.orm.WriteOnlyCollection.update "sqlalchemy.orm.WriteOnlyCollection.update") 메서드를 사용하여 컬렉션의 요소에 대해 내보내지는 UPDATE 문을 생성하며, “amount”가 `-800`과 같은 행을 찾아 `200`을 더합니다:

```pycon+sql
>>> session.execute(
...     existing_account.account_transactions.update()
...     .values(amount=AccountTransaction.amount + 200)
...     .where(AccountTransaction.amount == -800),
... )
BEGIN (implicit)
UPDATE account_transaction SET amount=(account_transaction.amount + ?)
WHERE ? = account_transaction.account_id AND account_transaction.amount = ?
[...] (200, 1, -800)
<...>
```

비슷한 방식으로 [`WriteOnlyCollection.delete()`](#sqlalchemy.orm.WriteOnlyCollection.delete "sqlalchemy.orm.WriteOnlyCollection.delete")는 같은 방식으로 호출되는 DELETE 문을 만듭니다:

```pycon+sql
>>> session.execute(
...     existing_account.account_transactions.delete().where(
...         AccountTransaction.amount.between(0, 30)
...     ),
... )
DELETE FROM account_transaction WHERE ? = account_transaction.account_id
AND account_transaction.amount BETWEEN ? AND ? RETURNING id
[...] (1, 0, 30)
<...>
```

#### 다대다 컬렉션

팁

여기의 기법에는 약간 더 고급인 다중 테이블 UPDATE 표현식이 관여합니다.

**다대다 컬렉션**의 대량 UPDATE와 DELETE의 경우, UPDATE 문이나 DELETE 문이 부모 객체의 기본 키와 관련되려면 연관 테이블이 명시적으로 UPDATE/DELETE 문의 일부여야 합니다. 이를 위해서는 백엔드가 비표준 SQL 구문을 지원하거나, UPDATE 문이나 DELETE 문을 생성할 때 추가적인 명시적 단계가 필요합니다.

다중 테이블 버전의 UPDATE를 지원하는 백엔드에서는 다대다 컬렉션에 대해서도 추가 단계 없이 [`WriteOnlyCollection.update()`](#sqlalchemy.orm.WriteOnlyCollection.update "sqlalchemy.orm.WriteOnlyCollection.update") 메서드가 작동해야 합니다. 아래 예제에서는 다대다 `BankAudit.account_transactions` 컬렉션을 기준으로 `AccountTransaction` 객체에 대해 UPDATE가 내보내집니다:

```pycon+sql
>>> session.execute(
...     bank_audit.account_transactions.update().values(
...         description=AccountTransaction.description + " (audited)"
...     )
... )
UPDATE account_transaction SET description=(account_transaction.description || ?)
FROM audit_transaction WHERE ? = audit_transaction.audit_id
AND account_transaction.id = audit_transaction.transaction_id RETURNING id
[...] (' (audited)', 1)
<...>
```

위의 문은 SQLite 등이 지원하는 “UPDATE..FROM” 구문을 자동으로 사용하여 WHERE 절에서 추가 `audit_transaction` 테이블의 이름을 지정합니다.

다중 테이블 구문을 사용할 수 없는 곳에서 다대다 컬렉션을 UPDATE하거나 DELETE하려면, 다대다 조건을 예를 들어 IN과 결합하여 행을 일치시킬 수 있는 SELECT로 옮길 수 있습니다. 여기서도 [`WriteOnlyCollection`](#sqlalchemy.orm.WriteOnlyCollection "sqlalchemy.orm.WriteOnlyCollection")이 도움이 됩니다. [`WriteOnlyCollection.select()`](#sqlalchemy.orm.WriteOnlyCollection.select "sqlalchemy.orm.WriteOnlyCollection.select") 메서드를 사용하여 이 SELECT를 생성하고, [`Select.with_only_columns()`](../core/selectable.md#sqlalchemy.sql.expression.Select.with_only_columns "sqlalchemy.sql.expression.Select.with_only_columns") 메서드를 사용하여 [스칼라 서브쿼리](../glossary.md#term-scalar-subquery)를 만듭니다:

```pycon+sql
>>> from sqlalchemy import update
>>> subq = bank_audit.account_transactions.select().with_only_columns(AccountTransaction.id)
>>> session.execute(
...     update(AccountTransaction)
...     .values(description=AccountTransaction.description + " (audited)")
...     .where(AccountTransaction.id.in_(subq))
... )
UPDATE account_transaction SET description=(account_transaction.description || ?)
WHERE account_transaction.id IN (SELECT account_transaction.id
FROM audit_transaction
WHERE ? = audit_transaction.audit_id AND account_transaction.id = audit_transaction.transaction_id)
RETURNING id
[...] (' (audited)', 1)
<...>
```

### ORM 데이터클래스에서 쓰기 전용 관계 사용하기

매핑된 클래스가 [선언적 데이터클래스 매핑](dataclasses.md#orm-declarative-native-dataclasses)에서 설명하는 ORM 매핑 데이터클래스이기도 하면, 쓰기 전용 관계는 일반 컬렉션과 같은 방식으로 데이터클래스 과정에 참여합니다. 즉 어트리뷰트가 `__init__()` 메서드 안에서 선택 사항이 되도록 [`relationship.default_factory`](relationship_api.md#sqlalchemy.orm.relationship.params.default_factory "sqlalchemy.orm.relationship")에 `list`를 전달합니다.

```python
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import MappedAsDataclass
from sqlalchemy.orm import relationship
from sqlalchemy.orm import WriteOnlyMapped

class Base(MappedAsDataclass, DeclarativeBase):
    pass

class Account(Base):
    __tablename__ = "account"

    id: Mapped[int] = mapped_column(primary_key=True, init=False)
    identifier: Mapped[str]

    account_transactions: WriteOnlyMapped["AccountTransaction"] = relationship(
        cascade="all, delete-orphan",
        passive_deletes=True,
        order_by="AccountTransaction.timestamp",
        default_factory=list,
    )
```

쓰기 전용 관계에는 메모리 내 컬렉션이 없으므로 [`relationship.default_factory`](relationship_api.md#sqlalchemy.orm.relationship.params.default_factory "sqlalchemy.orm.relationship")가 받는 값은 `list`뿐이며, 이 팩토리는 실제로 호출되지 않습니다. `account_transactions`를 전달하지 않고 `Account()`를 생성하면 컬렉션은 빈 상태로 남습니다. [새 쓰기 전용 컬렉션 만들고 저장하기](#write-only-relationship-creating)에서 설명한 것처럼 새 객체의 생성자에는 여전히 객체의 시퀀스를 전달할 수 있습니다.

```python
account = Account(
    identifier="account_01",
    account_transactions=[
        AccountTransaction(description="initial deposit", amount=Decimal("500.00")),
    ],
)
```

또는 [`relationship.init`](relationship_api.md#sqlalchemy.orm.relationship.params.init "sqlalchemy.orm.relationship") 매개변수를 `False`로 설정하여 어트리뷰트를 `__init__()` 메서드에서 완전히 생략할 수 있습니다.

```python
class Account(Base):
    __tablename__ = "account"

    id: Mapped[int] = mapped_column(primary_key=True, init=False)
    identifier: Mapped[str]

    account_transactions: WriteOnlyMapped["AccountTransaction"] = relationship(
        cascade="all, delete-orphan",
        passive_deletes=True,
        order_by="AccountTransaction.timestamp",
        init=False,
    )
```

위의 매핑에서는 [기존 컬렉션에 새 항목 추가하기](#write-only-relationship-adding)에서 설명한 [`WriteOnlyCollection.add()`](#sqlalchemy.orm.WriteOnlyCollection.add "sqlalchemy.orm.WriteOnlyCollection.add") 메서드와 [`WriteOnlyCollection.add_all()`](#sqlalchemy.orm.WriteOnlyCollection.add_all "sqlalchemy.orm.WriteOnlyCollection.add_all") 메서드를 사용하여 객체가 생성된 뒤에 컬렉션에 항목을 추가합니다.

```python
account = Account(identifier="account_01")
account.account_transactions.add(
    AccountTransaction(description="initial deposit", amount=Decimal("500.00"))
)
```

[`WriteOnlyMapped`](#sqlalchemy.orm.WriteOnlyMapped "sqlalchemy.orm.WriteOnlyMapped")를 [`DynamicMapped`](#sqlalchemy.orm.DynamicMapped "sqlalchemy.orm.DynamicMapped")로 바꾸면 같은 구성이 [동적 관계](#dynamic-relationship)에도 적용됩니다.

### 쓰기 전용 컬렉션 - API 문서

| 객체 이름 | 설명 |
| --- | --- |
| [WriteOnlyCollection](#sqlalchemy.orm.WriteOnlyCollection) | 변경 사항을 어트리뷰트 이벤트 시스템에 동기화할 수 있는 쓰기 전용 컬렉션입니다. |
| [WriteOnlyMapped](#sqlalchemy.orm.WriteOnlyMapped) | “쓰기 전용” 관계의 ORM 매핑 어트리뷰트 타입을 나타냅니다. |

***class* sqlalchemy.orm.WriteOnlyCollection**
  *상속 원본*: `sqlalchemy.orm.writeonly._AbstractCollectionWriter`

  변경 사항을 어트리뷰트 이벤트 시스템에 동기화할 수 있는 쓰기 전용 컬렉션입니다.

  [`WriteOnlyCollection`](#sqlalchemy.orm.WriteOnlyCollection "sqlalchemy.orm.WriteOnlyCollection")은 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 `"write_only"` 지연 로딩 전략을 사용하여 매핑에서 사용합니다. 이 구성의 배경은 [쓰기 전용 관계](#write-only-relationship)을 참고하세요.

  버전 2.0에 추가.

  더 보기

  [쓰기 전용 관계](#write-only-relationship)

  | Member Name | 설명 |
  | --- | --- |
  | [add](#sqlalchemy.orm.WriteOnlyCollection.add)() | 이 [`WriteOnlyCollection`](#sqlalchemy.orm.WriteOnlyCollection "sqlalchemy.orm.WriteOnlyCollection")에 항목을 추가합니다. |
  | [add_all](#sqlalchemy.orm.WriteOnlyCollection.add_all)() | 이 [`WriteOnlyCollection`](#sqlalchemy.orm.WriteOnlyCollection "sqlalchemy.orm.WriteOnlyCollection")에 항목의 이터러블을 추가합니다. |
  | [delete](#sqlalchemy.orm.WriteOnlyCollection.delete)() | 인스턴스에 국한된 이 [`WriteOnlyCollection`](#sqlalchemy.orm.WriteOnlyCollection "sqlalchemy.orm.WriteOnlyCollection")을 기준으로 행을 참조하는 [`Delete`](../core/dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete")를 만듭니다. |
  | [insert](#sqlalchemy.orm.WriteOnlyCollection.insert)() | 일대다 컬렉션의 경우, 인스턴스에 국한된 이 [`WriteOnlyCollection`](#sqlalchemy.orm.WriteOnlyCollection "sqlalchemy.orm.WriteOnlyCollection")을 기준으로 새 행을 삽입하는 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert")를 만듭니다. |
  | [remove](#sqlalchemy.orm.WriteOnlyCollection.remove)() | 이 [`WriteOnlyCollection`](#sqlalchemy.orm.WriteOnlyCollection "sqlalchemy.orm.WriteOnlyCollection")에서 항목을 제거합니다. |
  | [select](#sqlalchemy.orm.WriteOnlyCollection.select)() | 인스턴스에 국한된 이 [`WriteOnlyCollection`](#sqlalchemy.orm.WriteOnlyCollection "sqlalchemy.orm.WriteOnlyCollection") 안의 행을 나타내는 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소를 만듭니다. |
  | [update](#sqlalchemy.orm.WriteOnlyCollection.update)() | 인스턴스에 국한된 이 [`WriteOnlyCollection`](#sqlalchemy.orm.WriteOnlyCollection "sqlalchemy.orm.WriteOnlyCollection")을 기준으로 행을 참조하는 [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update")를 만듭니다. |

  ***method* [`sqlalchemy.orm.WriteOnlyCollection.`](#sqlalchemy.orm.WriteOnlyCollection)add(*item: _T*) → None**
    이 [`WriteOnlyCollection`](#sqlalchemy.orm.WriteOnlyCollection "sqlalchemy.orm.WriteOnlyCollection")에 항목을 추가합니다.

    주어진 항목은 다음 플러시 때 부모 인스턴스의 컬렉션을 기준으로 데이터베이스에 저장됩니다.

  ***method* [`sqlalchemy.orm.WriteOnlyCollection.`](#sqlalchemy.orm.WriteOnlyCollection)add_all(*iterator: Iterable[_T]*) → None**
    이 [`WriteOnlyCollection`](#sqlalchemy.orm.WriteOnlyCollection "sqlalchemy.orm.WriteOnlyCollection")에 항목의 이터러블을 추가합니다.

    주어진 항목들은 다음 플러시 때 부모 인스턴스의 컬렉션을 기준으로 데이터베이스에 저장됩니다.

  ***method* [`sqlalchemy.orm.WriteOnlyCollection.`](#sqlalchemy.orm.WriteOnlyCollection)delete() → [Delete](../core/dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.dml.Delete")**
    인스턴스에 국한된 이 [`WriteOnlyCollection`](#sqlalchemy.orm.WriteOnlyCollection "sqlalchemy.orm.WriteOnlyCollection")을 기준으로 행을 참조하는 [`Delete`](../core/dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete")를 만듭니다.

  ***method* [`sqlalchemy.orm.WriteOnlyCollection.`](#sqlalchemy.orm.WriteOnlyCollection)insert() → [Insert](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.dml.Insert")**
    일대다 컬렉션의 경우, 인스턴스에 국한된 이 [`WriteOnlyCollection`](#sqlalchemy.orm.WriteOnlyCollection "sqlalchemy.orm.WriteOnlyCollection")을 기준으로 새 행을 삽입하는 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert")를 만듭니다.

    이 구성 요소는 [`relationship.secondary`](relationship_api.md#sqlalchemy.orm.relationship.params.secondary "sqlalchemy.orm.relationship") 매개변수를 포함하지 **않는** [`Relationship`](internals.md#sqlalchemy.orm.Relationship "sqlalchemy.orm.Relationship")에 대해서만 지원됩니다. 다대다 테이블을 참조하는 관계의 경우, 일반적인 대량 삽입 기법을 사용하여 새 객체를 만든 다음 `AbstractCollectionWriter.add_all()`을 사용하여 컬렉션과 연관시키세요.

  ***method* [`sqlalchemy.orm.WriteOnlyCollection.`](#sqlalchemy.orm.WriteOnlyCollection)remove(*item: _T*) → None**
    이 [`WriteOnlyCollection`](#sqlalchemy.orm.WriteOnlyCollection "sqlalchemy.orm.WriteOnlyCollection")에서 항목을 제거합니다.

    주어진 항목은 다음 플러시 때 부모 인스턴스의 컬렉션에서 제거됩니다.

  ***method* [`sqlalchemy.orm.WriteOnlyCollection.`](#sqlalchemy.orm.WriteOnlyCollection)select() → [Select](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")[_T]**
    인스턴스에 국한된 이 [`WriteOnlyCollection`](#sqlalchemy.orm.WriteOnlyCollection "sqlalchemy.orm.WriteOnlyCollection") 안의 행을 나타내는 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소를 만듭니다.

  ***method* [`sqlalchemy.orm.WriteOnlyCollection.`](#sqlalchemy.orm.WriteOnlyCollection)update() → [Update](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.dml.Update")**
    인스턴스에 국한된 이 [`WriteOnlyCollection`](#sqlalchemy.orm.WriteOnlyCollection "sqlalchemy.orm.WriteOnlyCollection")을 기준으로 행을 참조하는 [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update")를 만듭니다.

***class* sqlalchemy.orm.WriteOnlyMapped**
  *상속 원본*: `sqlalchemy.orm.base._MappedAnnotationBase`

  “쓰기 전용” 관계의 ORM 매핑 어트리뷰트 타입을 나타냅니다.

  [`WriteOnlyMapped`](#sqlalchemy.orm.WriteOnlyMapped "sqlalchemy.orm.WriteOnlyMapped") 타입 어노테이션은 [어노테이션된 Declarative 테이블](declarative_tables.md#orm-declarative-mapped-column) 매핑에서 특정 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 `lazy="write_only"` 로더 전략을 사용해야 함을 나타내는 데 사용할 수 있습니다.

  예를 들면 다음과 같습니다:

  ```pycon+sql
  class User(Base):
      __tablename__ = "user"
      id: Mapped[int] = mapped_column(primary_key=True)
      addresses: WriteOnlyMapped[Address] = relationship(
          cascade="all,delete-orphan"
      )
  ```

  배경 설명은 [쓰기 전용 관계](#write-only-relationship) 섹션을 참고하세요.

  버전 2.0에 추가.

  더 보기

  [쓰기 전용 관계](#write-only-relationship) - 전체 배경 설명

  [`DynamicMapped`](#sqlalchemy.orm.DynamicMapped "sqlalchemy.orm.DynamicMapped") - 레거시 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 지원을 포함합니다

## 동적 관계 로더

Legacy Feature

“dynamic” 지연 로더 전략은 [쓰기 전용 관계](#write-only-relationship) 섹션에서 설명하는, 지금의 “write_only” 전략의 레거시 형태입니다.

“dynamic” 전략은 관련 컬렉션에서 레거시 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 만듭니다. 그러나 “dynamic” 관계의 큰 단점은 컬렉션이 완전히 반복되는 경우가 여럿 있다는 것입니다. 그중 일부는 명확하지 않으며, 사례별로 주의 깊은 프로그래밍과 테스트를 통해서만 막을 수 있습니다. 따라서 정말로 큰 컬렉션을 관리할 때는 [`WriteOnlyCollection`](#sqlalchemy.orm.WriteOnlyCollection "sqlalchemy.orm.WriteOnlyCollection")을 우선해야 합니다.

동적 로더는 [비동기 I/O(asyncio)](extensions/asyncio.md#asyncio-toplevel) 확장과도 호환되지 않습니다. [Asyncio 동적 지침](extensions/asyncio.md#dynamic-asyncio)에 나타낸 것처럼 몇 가지 제한과 함께 사용할 수는 있지만, 역시 asyncio와 완전히 호환되는 [`WriteOnlyCollection`](#sqlalchemy.orm.WriteOnlyCollection "sqlalchemy.orm.WriteOnlyCollection")을 우선해야 합니다.

동적 관계 전략을 사용하면 인스턴스에서 접근할 때 컬렉션 대신 레거시 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 반환하는 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 구성할 수 있습니다. 그런 다음 필터링 조건을 바탕으로 데이터베이스 컬렉션을 반복할 수 있도록 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 추가로 수정할 수 있습니다. 반환되는 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체는 [`AppenderQuery`](#sqlalchemy.orm.AppenderQuery "sqlalchemy.orm.AppenderQuery")의 인스턴스이며, 이는 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 로딩 및 반복 동작을 [`AppenderQuery.append()`](#sqlalchemy.orm.AppenderQuery.append "sqlalchemy.orm.AppenderQuery.append")와 [`AppenderQuery.remove()`](#sqlalchemy.orm.AppenderQuery.remove "sqlalchemy.orm.AppenderQuery.remove") 같은 기초적인 컬렉션 변경 메서드와 결합합니다.

“dynamic” 로더 전략은 [`DynamicMapped`](#sqlalchemy.orm.DynamicMapped "sqlalchemy.orm.DynamicMapped") 어노테이션 클래스를 사용하는 타입 어노테이션 Declarative 형식으로 구성할 수 있습니다:

```python
from sqlalchemy.orm import DynamicMapped

class User(Base):
    __tablename__ = "user"

    id: Mapped[int] = mapped_column(primary_key=True)
    posts: DynamicMapped[Post] = relationship()
```

위에서 개별 `User` 객체의 `User.posts` 컬렉션은 [`AppenderQuery`](#sqlalchemy.orm.AppenderQuery "sqlalchemy.orm.AppenderQuery") 객체를 반환합니다. 이는 기본적인 컬렉션 변경 작업도 지원하는 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 서브클래스입니다:

```python
jack = session.get(User, id)

# filter Jack's blog posts
posts = jack.posts.filter(Post.headline == "this is a post")

# apply array slices
posts = jack.posts[5:20]
```

동적 관계는 [`AppenderQuery.append()`](#sqlalchemy.orm.AppenderQuery.append "sqlalchemy.orm.AppenderQuery.append") 메서드와 [`AppenderQuery.remove()`](#sqlalchemy.orm.AppenderQuery.remove "sqlalchemy.orm.AppenderQuery.remove") 메서드를 통해 제한적인 쓰기 작업을 지원합니다:

```python
oldpost = jack.posts.filter(Post.headline == "old post").one()
jack.posts.remove(oldpost)

jack.posts.append(Post("new post"))
```

동적 관계의 읽기 쪽은 항상 데이터베이스를 쿼리하므로, 데이터가 플러시되기 전까지는 기반 컬렉션의 변경 사항이 보이지 않습니다. 그러나 사용 중인 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 “자동 플러시”가 활성화되어 있으면, 컬렉션이 쿼리를 내보내려고 할 때마다 이것이 자동으로 일어납니다.

더 보기

[ORM 데이터클래스에서 쓰기 전용 관계 사용하기](#write-only-dataclasses) - [`DynamicMapped`](#sqlalchemy.orm.DynamicMapped "sqlalchemy.orm.DynamicMapped") 어노테이션을 사용하는 관계에도 똑같이 적용되는 데이터클래스 구성

### 동적 관계 로더 - API

| 객체 이름 | 설명 |
| --- | --- |
| [AppenderQuery](#sqlalchemy.orm.AppenderQuery) | 기본적인 컬렉션 저장 작업을 지원하는 동적 쿼리입니다. |
| [DynamicMapped](#sqlalchemy.orm.DynamicMapped) | “동적” 관계의 ORM 매핑 어트리뷰트 타입을 나타냅니다. |

***class* sqlalchemy.orm.AppenderQuery**
  *상속 원본*: `sqlalchemy.orm.dynamic._AppenderMixin`, [`sqlalchemy.orm.Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")

  기본적인 컬렉션 저장 작업을 지원하는 동적 쿼리입니다.

  [`AppenderQuery`](#sqlalchemy.orm.AppenderQuery "sqlalchemy.orm.AppenderQuery")의 메서드에는 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 모든 메서드와 컬렉션 저장에 사용하는 추가 메서드가 포함됩니다.

  | Member Name | 설명 |
  | --- | --- |
  | [add](#sqlalchemy.orm.AppenderQuery.add)() | 이 [`AppenderQuery`](#sqlalchemy.orm.AppenderQuery "sqlalchemy.orm.AppenderQuery")에 항목을 추가합니다. |
  | [add_all](#sqlalchemy.orm.AppenderQuery.add_all)() | 이 [`AppenderQuery`](#sqlalchemy.orm.AppenderQuery "sqlalchemy.orm.AppenderQuery")에 항목의 이터러블을 추가합니다. |
  | [append](#sqlalchemy.orm.AppenderQuery.append)() | 이 [`AppenderQuery`](#sqlalchemy.orm.AppenderQuery "sqlalchemy.orm.AppenderQuery")의 끝에 항목을 추가합니다. |
  | [count](#sqlalchemy.orm.AppenderQuery.count)() | 이 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 형성하는 SQL이 반환할 행의 수를 반환합니다. |
  | [extend](#sqlalchemy.orm.AppenderQuery.extend)() | 이 [`AppenderQuery`](#sqlalchemy.orm.AppenderQuery "sqlalchemy.orm.AppenderQuery")에 항목의 이터러블을 추가합니다. |
  | [get_children](#sqlalchemy.orm.AppenderQuery.get_children)() | 이 `HasTraverseInternals`의 바로 아래 자식 `HasTraverseInternals` 요소를 반환합니다. |
  | [prefix_with](#sqlalchemy.orm.AppenderQuery.prefix_with)() | 문 키워드, 즉 SELECT, INSERT, UPDATE, DELETE 뒤에 하나 이상의 표현식을 추가합니다. 생성형(generative)입니다. |
  | [remove](#sqlalchemy.orm.AppenderQuery.remove)() | 이 [`AppenderQuery`](#sqlalchemy.orm.AppenderQuery "sqlalchemy.orm.AppenderQuery")에서 항목을 제거합니다. |
  | [suffix_with](#sqlalchemy.orm.AppenderQuery.suffix_with)() | 문 전체의 뒤에 하나 이상의 표현식을 추가합니다. |
  | [with_hint](#sqlalchemy.orm.AppenderQuery.with_hint)() | 주어진 선택 가능 객체에 대한 인덱싱 힌트나 다른 실행 컨텍스트 힌트를 이 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")나 다른 선택 가능 객체에 추가합니다. |
  | [with_statement_hint](#sqlalchemy.orm.AppenderQuery.with_statement_hint)() | 이 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")나 다른 선택 가능 객체에 문 힌트를 추가합니다. |

  ***method* [`sqlalchemy.orm.AppenderQuery.`](#sqlalchemy.orm.AppenderQuery)add(*item: _T*) → None**
    *상속 원본*: `sqlalchemy.orm.dynamic._AppenderMixin`의 `sqlalchemy.orm.dynamic._AppenderMixin.add` 메서드

    이 [`AppenderQuery`](#sqlalchemy.orm.AppenderQuery "sqlalchemy.orm.AppenderQuery")에 항목을 추가합니다.

    주어진 항목은 다음 플러시 때 부모 인스턴스의 컬렉션을 기준으로 데이터베이스에 저장됩니다.

    이 메서드는 [`WriteOnlyCollection`](#sqlalchemy.orm.WriteOnlyCollection "sqlalchemy.orm.WriteOnlyCollection") 컬렉션 클래스와의 상위 호환성을 제공하는 데 도움을 주기 위해 제공됩니다.

    버전 2.0에 추가.

  ***method* [`sqlalchemy.orm.AppenderQuery.`](#sqlalchemy.orm.AppenderQuery)add_all(*iterator: Iterable[_T]*) → None**
    *상속 원본*: `sqlalchemy.orm.dynamic._AppenderMixin`의 `sqlalchemy.orm.dynamic._AppenderMixin.add_all` 메서드

    이 [`AppenderQuery`](#sqlalchemy.orm.AppenderQuery "sqlalchemy.orm.AppenderQuery")에 항목의 이터러블을 추가합니다.

    주어진 항목들은 다음 플러시 때 부모 인스턴스의 컬렉션을 기준으로 데이터베이스에 저장됩니다.

    이 메서드는 [`WriteOnlyCollection`](#sqlalchemy.orm.WriteOnlyCollection "sqlalchemy.orm.WriteOnlyCollection") 컬렉션 클래스와의 상위 호환성을 제공하는 데 도움을 주기 위해 제공됩니다.

    버전 2.0에 추가.

  ***method* [`sqlalchemy.orm.AppenderQuery.`](#sqlalchemy.orm.AppenderQuery)append(*item: _T*) → None**
    *상속 원본*: `sqlalchemy.orm.dynamic._AppenderMixin`의 `sqlalchemy.orm.dynamic._AppenderMixin.append` 메서드

    이 [`AppenderQuery`](#sqlalchemy.orm.AppenderQuery "sqlalchemy.orm.AppenderQuery")의 끝에 항목을 추가합니다.

    주어진 항목은 다음 플러시 때 부모 인스턴스의 컬렉션을 기준으로 데이터베이스에 저장됩니다.

  ***method* [`sqlalchemy.orm.AppenderQuery.`](#sqlalchemy.orm.AppenderQuery)count() → int**
    *상속 원본*: `sqlalchemy.orm.dynamic._AppenderMixin`의 `sqlalchemy.orm.dynamic._AppenderMixin.count` 메서드

    이 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 형성하는 SQL이 반환할 행의 수를 반환합니다.

    이는 이 Query에 대해 다음과 같은 SQL을 생성합니다.

    ```sql
    SELECT count(1) AS count_1 FROM (
        SELECT <rest of query follows...>
    ) AS anon_1
    ```

    위의 SQL은 count 함수의 집계 값인 단일 행을 반환하며, [`Query.count()`](queryguide/query.md#sqlalchemy.orm.Query.count "sqlalchemy.orm.Query.count") 메서드는 그 단일 정수 값을 반환합니다.

    경고

    count()가 반환하는 값은 **이 Query가 .all() 메서드 같은 메서드에서 반환할 ORM 객체의 수와 같지 않다**는 점에 유의하는 것이 중요합니다. [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체에 전체 엔티티를 반환하도록 요청하면 **기본 키를 바탕으로 항목의 중복을 제거**합니다. 즉 결과에 같은 기본 키 값이 두 번 이상 나타나더라도 그 기본 키의 객체는 하나만 존재합니다. 이는 개별 열에 대한 쿼리에는 적용되지 않습니다.

    더 보기

    [Query가 query.count()가 알려 주는 것과 같은 수의 객체를 반환하지 않는 이유는 무엇인가요?](../faq/sessions.md#faq-query-deduplicating)

    개수를 셀 특정 열을 세밀하게 제어하거나, 서브쿼리 사용을 건너뛰거나 달리 FROM 절을 제어하거나, 다른 집계 함수를 사용하려면 [`expression.func`](../core/sqlelement.md#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func") 표현식을 [`Session.query()`](session_api.md#sqlalchemy.orm.Session.query "sqlalchemy.orm.Session.query")와 함께 사용하세요. 즉 다음과 같습니다:

    ```python
    from sqlalchemy import func

    # count User records, without
    # using a subquery.
    session.query(func.count(User.id))

    # return count of user "id" grouped
    # by "name"
    session.query(func.count(User.id)).group_by(User.name)

    from sqlalchemy import distinct

    # count distinct "name" values
    session.query(func.count(distinct(User.name)))
    ```

    더 보기

    [2.0 Migration - ORM Usage](https://docs.sqlalchemy.org/en/21/changelog/migration_20.html#migration-20-query-usage)

  ***method* [`sqlalchemy.orm.AppenderQuery.`](#sqlalchemy.orm.AppenderQuery)extend(*iterator: Iterable[_T]*) → None**
    *상속 원본*: `sqlalchemy.orm.dynamic._AppenderMixin`의 `sqlalchemy.orm.dynamic._AppenderMixin.extend` 메서드

    이 [`AppenderQuery`](#sqlalchemy.orm.AppenderQuery "sqlalchemy.orm.AppenderQuery")에 항목의 이터러블을 추가합니다.

    주어진 항목들은 다음 플러시 때 부모 인스턴스의 컬렉션을 기준으로 데이터베이스에 저장됩니다.

  ***method* [`sqlalchemy.orm.AppenderQuery.`](#sqlalchemy.orm.AppenderQuery)get_children(*, *omit_attrs: Tuple[str, ...] = ()*, *kw: Any*) → Iterable[HasTraverseInternals]**
    `HasTraverseInternals`*의* `HasTraverseInternals.get_children()` *메서드에서 상속됨*

    이 `HasTraverseInternals`의 바로 아래 자식 `HasTraverseInternals` 요소를 반환합니다.

    이는 방문 순회에 사용됩니다.

    **kw에는 반환되는 컬렉션을 바꾸는 플래그가 포함될 수 있습니다. 예를 들어 더 큰 순회를 줄이기 위해 항목의 일부를 반환하거나, 다른 문맥의 자식 항목을 반환하게(절 수준 대신 스키마 수준 컬렉션 등) 할 수 있습니다.

  ***method* [`sqlalchemy.orm.AppenderQuery.`](#sqlalchemy.orm.AppenderQuery)prefix_with(prefixes: _TextCoercedExpressionArgument[Any]*, *dialect: str = '*'*) → Self**
    *상속 원본*: [`HasPrefixes`](../core/selectable.md#sqlalchemy.sql.expression.HasPrefixes "sqlalchemy.sql.expression.HasPrefixes")의 [`HasPrefixes.prefix_with()`](../core/selectable.md#sqlalchemy.sql.expression.HasPrefixes.prefix_with "sqlalchemy.sql.expression.HasPrefixes.prefix_with") 메서드

    문 키워드, 즉 SELECT, INSERT, UPDATE, DELETE 뒤에 하나 이상의 표현식을 추가합니다. 생성형(generative)입니다.

    이는 MySQL이 제공하는 것과 같은 백엔드별 접두사 키워드를 지원하는 데 사용합니다.

    예를 들면 다음과 같습니다:

    ```python
    stmt = table.insert().prefix_with("LOW_PRIORITY", dialect="mysql")

    # MySQL 5.7 optimizer hints
    stmt = select(table).prefix_with("/*+ BKA(t1) */", dialect="mysql")
    ```

    [`HasPrefixes.prefix_with()`](../core/selectable.md#sqlalchemy.sql.expression.HasPrefixes.prefix_with "sqlalchemy.sql.expression.HasPrefixes.prefix_with")를 여러 번 호출하여 여러 접두사를 지정할 수 있습니다.

    **매개변수:**
      - ***prefixes** – INSERT, UPDATE, DELETE 키워드 뒤에 렌더링될 텍스트 또는 [`ClauseElement`](../core/foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 구성 요소입니다.
      - **dialect** – 이 접두사의 렌더링을 해당 방언으로만 제한하는 선택적 문자열 방언 이름입니다.

  ***method* [`sqlalchemy.orm.AppenderQuery.`](#sqlalchemy.orm.AppenderQuery)remove(*item: _T*) → None**
    *상속 원본*: `sqlalchemy.orm.dynamic._AppenderMixin`의 `sqlalchemy.orm.dynamic._AppenderMixin.remove` 메서드

    이 [`AppenderQuery`](#sqlalchemy.orm.AppenderQuery "sqlalchemy.orm.AppenderQuery")에서 항목을 제거합니다.

    주어진 항목은 다음 플러시 때 부모 인스턴스의 컬렉션에서 제거됩니다.

  ***method* [`sqlalchemy.orm.AppenderQuery.`](#sqlalchemy.orm.AppenderQuery)suffix_with(suffixes: _TextCoercedExpressionArgument[Any]*, *dialect: str = '*'*) → Self**
    *상속 원본*: [`HasSuffixes`](../core/selectable.md#sqlalchemy.sql.expression.HasSuffixes "sqlalchemy.sql.expression.HasSuffixes")의 [`HasSuffixes.suffix_with()`](../core/selectable.md#sqlalchemy.sql.expression.HasSuffixes.suffix_with "sqlalchemy.sql.expression.HasSuffixes.suffix_with") 메서드

    문 전체의 뒤에 하나 이상의 표현식을 추가합니다.

    이는 특정 구성 요소에서 백엔드별 접미사 키워드를 지원하는 데 사용합니다.

    예를 들면 다음과 같습니다:

    ```python
    stmt = (
        select(col1, col2)
        .cte()
        .suffix_with(
            "cycle empno set y_cycle to 1 default 0", dialect="oracle"
        )
    )
    ```

    [`HasSuffixes.suffix_with()`](../core/selectable.md#sqlalchemy.sql.expression.HasSuffixes.suffix_with "sqlalchemy.sql.expression.HasSuffixes.suffix_with")를 여러 번 호출하여 여러 접미사를 지정할 수 있습니다.

    **매개변수:**
      - ***suffixes** – 대상 절 뒤에 렌더링될 텍스트 또는 [`ClauseElement`](../core/foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 구성 요소입니다.
      - **dialect** – 이 접미사의 렌더링을 해당 방언으로만 제한하는 선택적 문자열 방언 이름입니다.

  ***method* [`sqlalchemy.orm.AppenderQuery.`](#sqlalchemy.orm.AppenderQuery)with_hint(*selectable: _FromClauseArgument*, *text: str*, *dialect_name: str = '*'*) → Self**
    *상속 원본*: `HasHints`의 `HasHints.with_hint()` 메서드

    주어진 선택 가능 객체에 대한 인덱싱 힌트나 다른 실행 컨텍스트 힌트를 이 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")나 다른 선택 가능 객체에 추가합니다.

    팁

    [`Select.with_hint()`](../core/selectable.md#sqlalchemy.sql.expression.Select.with_hint "sqlalchemy.sql.expression.Select.with_hint") 메서드는 **방언별로 정해진** 위치에 **단일 테이블에만 해당하는** 힌트를 문에 추가합니다. MySQL이나 Oracle Database의 경우처럼 SELECT 키워드 앞쪽, 문의 **시작 부분**에 제네릭 옵티마이저 힌트를 추가하려면 [`Select.prefix_with()`](../core/selectable.md#sqlalchemy.sql.expression.Select.prefix_with "sqlalchemy.sql.expression.Select.prefix_with") 메서드를 사용하세요. PostgreSQL의 경우처럼 문의 **끝**에 옵티마이저 힌트를 추가하려면 [`Select.with_statement_hint()`](../core/selectable.md#sqlalchemy.sql.expression.Select.with_statement_hint "sqlalchemy.sql.expression.Select.with_statement_hint") 메서드를 사용하세요.

    힌트의 텍스트는 `selectable` 인수로 전달된 주어진 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이나 [`Alias`](../core/selectable.md#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias")를 기준으로, 사용 중인 데이터베이스 백엔드에 적절한 위치에 렌더링됩니다. 방언 구현은 보통 토큰 `%(name)s`와 함께 Python 문자열 치환 구문을 사용하여 테이블이나 별칭의 이름을 렌더링합니다. 예를 들어 Oracle Database를 사용할 때 다음 코드는:

    ```python
    select(mytable).with_hint(mytable, "index(%(name)s ix_mytable)")
    ```

    다음과 같은 SQL로 렌더링됩니다.

    ```sql
    select /*+ index(mytable ix_mytable) */ ... from mytable
    ```

    `dialect_name` 옵션은 특정 힌트의 렌더링을 특정 백엔드로 제한합니다. 예를 들어 Oracle Database와 MSSql에 대한 힌트를 동시에 추가하려면 다음과 같이 합니다:

    ```python
    select(mytable).with_hint(
        mytable, "index(%(name)s ix_mytable)", "oracle"
    ).with_hint(mytable, "WITH INDEX ix_mytable", "mssql")
    ```

    더 보기

    [`Select.with_statement_hint()`](../core/selectable.md#sqlalchemy.sql.expression.Select.with_statement_hint "sqlalchemy.sql.expression.Select.with_statement_hint")

    [`Select.prefix_with()`](../core/selectable.md#sqlalchemy.sql.expression.Select.prefix_with "sqlalchemy.sql.expression.Select.prefix_with") - MySQL이나 Oracle Database 옵티마이저 힌트 같은 일부 데이터베이스별 HINT 구문에도 적합할 수 있는 제네릭 SELECT 접두사 지정

  ***method* [`sqlalchemy.orm.AppenderQuery.`](#sqlalchemy.orm.AppenderQuery)with_statement_hint(*text: str*, *dialect_name: str = '*'*) → Self**
    *상속 원본*: `HasHints`의 `HasHints.with_statement_hint()` 메서드

    이 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")나 다른 선택 가능 객체에 문 힌트를 추가합니다.

    팁

    [`Select.with_statement_hint()`](../core/selectable.md#sqlalchemy.sql.expression.Select.with_statement_hint "sqlalchemy.sql.expression.Select.with_statement_hint")는 일반적으로 SELECT 문의 **맨 끝에** 힌트를 추가합니다. 옵티마이저 힌트 같은 방언별 힌트를 SELECT 키워드 뒤, SELECT 문의 **앞쪽**에 두려면 자유로운 공간에는 [`Select.prefix_with()`](../core/selectable.md#sqlalchemy.sql.expression.Select.prefix_with "sqlalchemy.sql.expression.Select.prefix_with") 메서드를 사용하고, 테이블별 힌트에는 방언별로 정해진 위치에 힌트를 두는 [`Select.with_hint()`](../core/selectable.md#sqlalchemy.sql.expression.Select.with_hint "sqlalchemy.sql.expression.Select.with_hint")를 사용할 수 있습니다.

    이 메서드는 개별 테이블을 요구하지 않고 대신 문 전체에 적용된다는 점을 제외하면 [`Select.with_hint()`](../core/selectable.md#sqlalchemy.sql.expression.Select.with_hint "sqlalchemy.sql.expression.Select.with_hint")와 비슷합니다.

    여기의 힌트는 백엔드 데이터베이스에만 해당하며, 격리 수준, 파일 지시어, 가져오기 지시어 등의 지시어를 포함할 수 있습니다.

    더 보기

    [`Select.with_hint()`](../core/selectable.md#sqlalchemy.sql.expression.Select.with_hint "sqlalchemy.sql.expression.Select.with_hint")

    [`Select.prefix_with()`](../core/selectable.md#sqlalchemy.sql.expression.Select.prefix_with "sqlalchemy.sql.expression.Select.prefix_with") - MySQL이나 Oracle Database 옵티마이저 힌트 같은 일부 데이터베이스별 HINT 구문에도 적합할 수 있는 제네릭 SELECT 접두사 지정

***class* sqlalchemy.orm.DynamicMapped**
  *상속 원본*: `sqlalchemy.orm.base._MappedAnnotationBase`

  “동적” 관계의 ORM 매핑 어트리뷰트 타입을 나타냅니다.

  [`DynamicMapped`](#sqlalchemy.orm.DynamicMapped "sqlalchemy.orm.DynamicMapped") 타입 어노테이션은 [어노테이션된 Declarative 테이블](declarative_tables.md#orm-declarative-mapped-column) 매핑에서 특정 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 `lazy="dynamic"` 로더 전략을 사용해야 함을 나타내는 데 사용할 수 있습니다.

  Legacy Feature

  “dynamic” 지연 로더 전략은 [쓰기 전용 관계](#write-only-relationship) 섹션에서 설명하는, 지금의 “write_only” 전략의 레거시 형태입니다.

  예를 들면 다음과 같습니다:

  ```python
  class User(Base):
      __tablename__ = "user"
      id: Mapped[int] = mapped_column(primary_key=True)
      addresses: DynamicMapped[Address] = relationship(
          cascade="all,delete-orphan"
      )
  ```

  배경 설명은 [동적 관계 로더](#dynamic-relationship) 섹션을 참고하세요.

  버전 2.0에 추가.

  더 보기

  [동적 관계 로더](#dynamic-relationship) - 전체 배경 설명

  [`WriteOnlyMapped`](#sqlalchemy.orm.WriteOnlyMapped "sqlalchemy.orm.WriteOnlyMapped") - 완전한 2.0 스타일 버전

## RaiseLoad 설정하기

“raise”로 로드되는 관계는 어트리뷰트가 보통 지연 로드를 내보낼 곳에서 [`InvalidRequestError`](../core/exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")를 발생시킵니다:

```python
class MyClass(Base):
    __tablename__ = "some_table"

    # ...

    children: Mapped[List[MyRelatedClass]] = relationship(lazy="raise")
```

위에서 `children` 컬렉션이 이전에 채워지지 않았으면 그 어트리뷰트에 접근할 때 예외가 발생합니다. 여기에는 읽기 접근이 포함되지만, 컬렉션은 먼저 로드하지 않고는 변경할 수 없으므로 쓰기 접근에도 영향을 줍니다. 그 근거는 애플리케이션이 특정 컨텍스트 안에서 예상하지 못한 지연 로드를 내보내지 않도록 보장하는 것입니다. 필요한 모든 어트리뷰트가 즉시 로딩되었는지 판단하기 위해 SQL 로그를 읽어야 하는 대신, “raise” 전략은 로드되지 않은 어트리뷰트에 접근하면 즉시 예외가 발생하게 합니다. raise 전략은 [`raiseload()`](queryguide/relationships.md#sqlalchemy.orm.raiseload "sqlalchemy.orm.raiseload") 로더 옵션을 사용하여 쿼리 옵션 단위로도 사용할 수 있습니다.

더 보기

[raiseload로 원하지 않는 지연 로드 방지하기](queryguide/relationships.md#prevent-lazy-with-raiseload)

## 수동적 삭제 사용하기

SQLAlchemy에서 컬렉션 관리의 중요한 측면은, 컬렉션을 참조하는 객체가 삭제될 때 SQLAlchemy가 이 컬렉션 안에 있는 객체를 고려해야 한다는 것입니다. 그 객체들은 부모와의 연관을 해제해야 하며, 일대다 컬렉션의 경우 이는 외래 키 열을 NULL로 설정하는 것을 뜻하거나, [캐스케이드](cascades.md#unitofwork-cascades) 설정에 따라 대신 이 행들에 대해 DELETE를 내보내는 것을 뜻할 수 있습니다.

[작업 단위](../glossary.md#term-unit-of-work) 과정은 행 단위로만 객체를 고려하므로, DELETE 작업은 플러시 과정 안에서 컬렉션의 모든 행을 메모리에 완전히 로드해야 함을 뜻합니다. 이는 큰 컬렉션에서는 현실적이지 않으므로, 대신 외래 키 ON DELETE 규칙을 사용하여 행을 자동으로 업데이트하거나 삭제하는 데이터베이스 자체의 기능에 의존하고, 행을 처리하기 위해 실제로 로드하는 것을 생략하도록 작업 단위에 지시하려고 합니다. [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소에 [`relationship.passive_deletes`](relationship_api.md#sqlalchemy.orm.relationship.params.passive_deletes "sqlalchemy.orm.relationship")를 구성하여 이런 방식으로 작동하도록 작업 단위에 지시할 수 있습니다. 사용 중인 외래 키 제약 조건도 올바르게 구성되어 있어야 합니다.

완전한 “수동적 삭제” 구성에 관한 자세한 내용은 [ORM 관계에 외래 키 ON DELETE 캐스케이드 사용하기](cascades.md#passive-deletes) 섹션을 참고하세요.
