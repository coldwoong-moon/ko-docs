<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/versioning.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 버전 카운터 구성하기

[`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")는 [버전 ID 열](../glossary.md#term-version-id-column)의 관리를 지원합니다. 이는 매핑된 테이블에 대한 `UPDATE`가 일어날 때마다 값을 증가시키거나 달리 업데이트하는 단일 테이블 열입니다. ORM이 행에 대해 `UPDATE`나 `DELETE`를 내보낼 때마다 이 값을 검사하여 메모리에 있는 값이 데이터베이스 값과 일치하는지 확인합니다.

경고

버전 관리 기능은 객체의 **메모리 내** 레코드 비교에 의존하므로, ORM이 개별 메모리 내 행을 데이터베이스로 플러시하는 [`Session.flush()`](session_api.md#sqlalchemy.orm.Session.flush "sqlalchemy.orm.Session.flush") 과정에만 적용됩니다. [`Query.update()`](queryguide/query.md#sqlalchemy.orm.Query.update "sqlalchemy.orm.Query.update") 메서드나 [`Query.delete()`](queryguide/query.md#sqlalchemy.orm.Query.delete "sqlalchemy.orm.Query.delete") 메서드로 여러 행 UPDATE 또는 DELETE를 수행할 때는 적용되지 **않습니다**. 이 메서드는 UPDATE 또는 DELETE 문만 내보낼 뿐, 영향을 받는 행의 내용에 직접 접근할 수 없기 때문입니다.

이 기능의 목적은 두 개의 동시 트랜잭션이 거의 같은 시점에 같은 행을 수정하는 것을 감지하거나, 새로 고치지 않고 이전 트랜잭션의 데이터를 재사용할 수 있는 시스템에서 “오래된” 행의 사용을 막는 장치를 제공하는 것입니다(예를 들어 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 `expire_on_commit=False`를 설정하면 이전 트랜잭션의 데이터를 재사용할 수 있습니다).

동시 트랜잭션 업데이트

트랜잭션 안에서 동시 업데이트를 감지하는 경우, 보통 데이터베이스의 트랜잭션 격리 수준이 [repeatable read](../glossary.md#term-repeatable-read) 수준보다 낮습니다. 그렇지 않으면 로컬에서 업데이트한 값과 충돌하는, 동시 업데이트가 만든 새 행 값이 트랜잭션에 노출되지 않습니다. 이 경우 SQLAlchemy 버전 관리 기능은 보통 트랜잭션 내 충돌 감지에는 유용하지 않지만, 트랜잭션 간의 오래된 데이터 감지에는 여전히 사용할 수 있습니다.

반복 가능한 읽기를 강제하는 데이터베이스는 보통 동시 업데이트로부터 대상 행을 잠갔거나, 트랜잭션이 커밋될 때 오류를 내보내는 어떤 형태의 다중 버전 동시성 제어를 사용합니다. SQLAlchemy의 version_id_col은 이러한 격리 수준이 설정되지 않았을 수 있는 트랜잭션 안에서 특정 테이블에 대한 버전 추적을 가능하게 하는 대안입니다.

더 보기

[Repeatable Read 격리 수준](https://www.postgresql.org/docs/current/static/transaction-iso.html#XACT-REPEATABLE-READ) - 오류 조건에 대한 설명을 포함한 PostgreSQL의 반복 가능한 읽기 구현입니다.

## 간단한 버전 카운팅

버전을 추적하는 가장 간단한 방법은 매핑된 테이블에 정수 열을 추가한 다음, 매퍼 옵션 안에서 `version_id_col`로 설정하는 것입니다:

```python
class User(Base):
    __tablename__ = "user"

    id = mapped_column(Integer, primary_key=True)
    version_id = mapped_column(Integer, nullable=False)
    name = mapped_column(String(50), nullable=False)

    __mapper_args__ = {"version_id_col": version_id}
```

참고

`version_id` 열을 NOT NULL로 만들 것을 **강력히 권장합니다**. 버전 관리 기능은 버전 열의 NULL 값을 **지원하지 않습니다**.

위에서 `User` 매핑은 `version_id` 열을 사용하여 정수 버전을 추적합니다. `User` 타입의 객체가 처음 플러시되면 `version_id` 열에 “1”이라는 값이 주어집니다. 그 후 테이블에 대한 UPDATE는 항상 다음과 비슷한 방식으로 실행됩니다.

```sql
UPDATE user SET version_id=:version_id, name=:name
WHERE user.id = :user_id AND user.version_id = :user_version_id
-- {"name": "new name", "version_id": 2, "user_id": 1, "user_version_id": 1}
```

위의 UPDATE 문은 `user.id = 1`과 일치할 뿐 아니라 `user.version_id = 1`도 충족하는 행을 업데이트합니다. 여기서 “1”은 이 객체에 사용한 것으로 알려진 마지막 버전 식별자입니다. 다른 곳의 트랜잭션이 행을 독립적으로 수정했다면 이 버전 ID는 더 이상 일치하지 않으며, UPDATE 문은 일치한 행이 없다고 보고합니다. SQLAlchemy가 검사하는 것이 바로 이 조건, 즉 UPDATE(또는 DELETE) 문에 정확히 한 행이 일치했는지입니다. 일치하는 행이 없으면 가지고 있는 데이터의 버전이 오래되었다는 뜻이며 [`StaleDataError`](exceptions.md#sqlalchemy.orm.exc.StaleDataError "sqlalchemy.orm.exc.StaleDataError")가 발생합니다.

## 사용자 정의 버전 카운터 / 타입

버전 관리에 다른 종류의 값이나 카운터를 사용할 수 있습니다. 흔한 타입으로는 날짜와 GUID가 있습니다. 다른 타입이나 카운터 방식을 사용할 때, SQLAlchemy는 버전 생성 콜러블을 받는 `version_id_generator` 인수로 이를 위한 훅을 제공합니다. 이 콜러블에는 현재 알려진 버전의 값이 전달되며, 다음 버전을 반환해야 합니다.

예를 들어 무작위로 생성한 GUID를 사용하여 `User` 클래스의 버전을 추적하고 싶다면 다음과 같이 할 수 있습니다(일부 백엔드는 네이티브 GUID 타입을 지원하지만 여기서는 간단한 문자열을 사용합니다):

```python
import uuid

class User(Base):
    __tablename__ = "user"

    id = mapped_column(Integer, primary_key=True)
    version_uuid = mapped_column(String(32), nullable=False)
    name = mapped_column(String(50), nullable=False)

    __mapper_args__ = {
        "version_id_col": version_uuid,
        "version_id_generator": lambda version: uuid.uuid4().hex,
    }
```

영속화 엔진은 `User` 객체가 INSERT나 UPDATE의 대상이 될 때마다 `uuid.uuid4()`를 호출합니다. 이 경우 `uuid4()` 함수는 사전 값 없이 식별자를 생성하므로, 버전 생성 함수는 들어오는 `version` 값을 무시할 수 있습니다. 숫자나 특수 문자 체계 같은 순차적인 버전 방식을 사용한다면, 주어진 `version`을 활용하여 다음 값을 결정할 수 있습니다.

더 보기

[백엔드에 독립적인 GUID 타입](../core/custom_types.md#custom-guid-type)

## 서버 측 버전 카운터

`version_id_generator`는 데이터베이스가 생성하는 값에 의존하도록 구성할 수도 있습니다. 이 경우 데이터베이스에는 행이 INSERT의 대상이 될 때와 UPDATE의 대상이 될 때 새 식별자를 생성하는 수단이 필요합니다. UPDATE의 경우, 해당 데이터베이스가 다른 네이티브 버전 식별자를 지원하지 않는 한 보통 업데이트 트리거가 필요합니다. 특히 PostgreSQL 데이터베이스는 UPDATE 버전 관리를 제공하는 [xmin](https://www.postgresql.org/docs/current/static/ddl-system-columns.html)이라는 시스템 열을 지원합니다. 다음과 같이 PostgreSQL `xmin` 열을 활용하여 `User` 클래스의 버전을 관리할 수 있습니다:

```python
from sqlalchemy import FetchedValue

class User(Base):
    __tablename__ = "user"

    id = mapped_column(Integer, primary_key=True)
    name = mapped_column(String(50), nullable=False)
    xmin = mapped_column("xmin", String, system=True, server_default=FetchedValue())

    __mapper_args__ = {"version_id_col": xmin, "version_id_generator": False}
```

위의 매핑을 사용하면 ORM은 버전 ID 카운터의 새 값을 자동으로 제공하는 데 `xmin` 열에 의존합니다.

시스템 열을 참조하는 테이블 만들기

위의 상황에서 `xmin`은 PostgreSQL이 제공하는 시스템 열이므로, `system=True` 인수를 사용하여 `CREATE TABLE` 문에서 생략되는 시스템 제공 열로 표시합니다. 이 열의 데이터 타입은 대체로 문자열처럼 동작하는 `xid`라는 내부 PostgreSQL 타입이므로 [`String`](../core/type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String") 데이터 타입을 사용합니다.

일반적으로 ORM은 INSERT나 UPDATE를 내보낼 때 데이터베이스가 생성한 값을 적극적으로 가져오지 않습니다. `eager_defaults` [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 플래그를 설정하지 않는 한, 이러한 열을 “만료된” 상태로 두고 다음에 접근할 때 가져옵니다. 그러나 서버 측 버전 열을 사용할 때는 ORM이 새로 생성된 값을 적극적으로 가져와야 합니다. 동시 트랜잭션이 다시 업데이트하기 *전에* 버전 카운터가 설정되도록 하기 위해서입니다. 이렇게 값을 가져오는 일은 [RETURNING](../glossary.md#term-RETURNING)을 사용하여 INSERT 또는 UPDATE 문 안에서 동시에 수행하는 것이 가장 좋습니다. 그렇지 않고 나중에 SELECT 문을 내보내면, 가져오기 전에 버전 카운터가 바뀔 수 있는 잠재적인 경쟁 조건이 여전히 존재합니다.

대상 데이터베이스가 RETURNING을 지원하면 `User` 클래스에 대한 INSERT 문은 다음과 같습니다.

```sql
INSERT INTO "user" (name) VALUES (%(name)s) RETURNING "user".id, "user".xmin
-- {'name': 'ed'}
```

위에서 ORM은 새로 생성된 기본 키 값과 서버가 생성한 버전 식별자를 하나의 문으로 얻을 수 있습니다. 백엔드가 RETURNING을 지원하지 않으면 **모든** INSERT와 UPDATE마다 추가 SELECT를 내보내야 하므로 훨씬 비효율적이며, 버전 카운터를 놓칠 가능성도 생깁니다.

```sql
INSERT INTO "user" (name) VALUES (%(name)s)
-- {'name': 'ed'}

SELECT "user".version_id AS user_version_id FROM "user" where
"user".id = :param_1
-- {"param_1": 1}
```

서버 측 버전 카운터는 반드시 필요할 때만, 그리고 [RETURNING](../glossary.md#term-RETURNING)을 지원하는 백엔드에서만 사용할 것을 *강력히 권장합니다*. 현재 PostgreSQL, Oracle Database, MariaDB 10.5, SQLite 3.35, SQL Server가 이를 지원합니다.

## 프로그래밍 방식 또는 조건부 버전 카운터

`version_id_generator`를 False로 설정하면, 다른 매핑된 어트리뷰트를 할당하는 것과 같은 방식으로 객체의 버전 식별자를 프로그래밍 방식으로(그리고 조건부로) 설정할 수도 있습니다. 예를 들어 UUID 예제를 사용하면서 `version_id_generator`를 `False`로 설정하면 원하는 때에 버전 식별자를 설정할 수 있습니다:

```python
import uuid

class User(Base):
    __tablename__ = "user"

    id = mapped_column(Integer, primary_key=True)
    version_uuid = mapped_column(String(32), nullable=False)
    name = mapped_column(String(50), nullable=False)

    __mapper_args__ = {"version_id_col": version_uuid, "version_id_generator": False}

u1 = User(name="u1", version_uuid=uuid.uuid4().hex)

session.add(u1)

session.commit()

u1.name = "u2"
u1.version_uuid = uuid.uuid4().hex

session.commit()
```

버전 카운터를 증가시키지 않고 `User` 객체를 업데이트할 수도 있습니다. 카운터의 값은 바뀌지 않으며, UPDATE 문은 여전히 이전 값과 비교하여 검사합니다. 특정 부류의 UPDATE만 동시성 문제에 민감한 방식에서 유용할 수 있습니다:

```python
# will leave version_uuid unchanged
u1.name = "u3"
session.commit()
```
