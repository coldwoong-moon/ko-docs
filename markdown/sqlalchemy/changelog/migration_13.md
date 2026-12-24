<!-- 원문: https://docs.sqlalchemy.org/en/21/changelog/migration_13.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# SQLAlchemy 1.3의 새로운 기능

이 문서에 관하여

이 문서는 SQLAlchemy 버전 1.2와 SQLAlchemy 버전 1.3 사이의 변경 사항을 설명합니다.

## 소개

이 가이드는 SQLAlchemy 버전 1.3의 새로운 기능을 소개하고, 애플리케이션을 SQLAlchemy 1.2 시리즈에서 1.3으로 마이그레이션하는 사용자에게 영향을 주는 변경 사항도 문서화합니다.

하위 호환되지 않을 수 있는 동작 변경에 대해서는 동작 변경에 관한 절을 주의 깊게 검토하세요.

## 일반

### 사용 중단된 모든 요소에 대해 사용 중단 경고를 내보냄, 새로운 사용 중단 추가

릴리스 1.3은 오랜 세월 “레거시”로 분류되어 온 모든 것을 포함하여 사용 중단된 모든 동작과 API가 `DeprecationWarning` 경고를 내보내도록 보장합니다. 여기에는 [`Session.weak_identity_map`](../orm/session_api.md#sqlalchemy.orm.Session.params.weak_identity_map "sqlalchemy.orm.Session") 같은 매개변수와 `MapperExtension` 같은 클래스를 사용하는 경우가 포함됩니다. 모든 사용 중단 사항이 문서에 기록되어 있기는 했지만, 적절한 restructured text 지시문을 사용하지 않거나 어느 버전에서 사용 중단되었는지를 포함하지 않는 경우가 많았습니다. 특정 API 기능이 실제로 사용 중단 경고를 내보내는지도 일관되지 않았습니다. 전반적인 태도는 이러한 사용 중단된 기능의 대부분 또는 전부를 제거할 계획이 없는 장기적인 레거시 기능으로 취급하는 것이었습니다.

이 변경에는 문서화된 모든 사용 중단 사항이 이제 문서에서 버전 번호와 함께 적절한 restructured text 지시문을 사용하고, 해당 기능이나 사용 사례가 향후 릴리스에서 제거될 것이라는 문구를 명시하며(예: 영원한 레거시 사용 사례는 더 이상 없음), 그러한 기능이나 사용 사례를 사용하면 반드시 `DeprecationWarning`을 내보낸다는 내용이 포함됩니다. 이 경고는 Python 3에서뿐만 아니라 Pytest 같은 현대적인 테스트 도구를 사용할 때 이제 표준 오류 스트림에 더 명시적으로 표시됩니다. 목표는 버전 0.7이나 0.6까지 거슬러 올라가는 이 오래전에 사용 중단된 기능들을 “레거시” 기능으로 남겨 두지 않고 완전히 제거하기 시작하는 것입니다. 또한 버전 1.3부터 몇 가지 주요한 새 사용 중단 사항이 추가됩니다. SQLAlchemy는 수천 명의 개발자가 14년 동안 실제로 사용해 왔으므로, 서로 잘 어우러지는 하나의 사용 사례 흐름을 가리키고 이 단일한 작업 방식에 어긋나는 기능과 패턴을 걷어 낼 수 있습니다.

더 큰 맥락은 SQLAlchemy가 다가오는 Python 3 전용 세계와 타입 어노테이션이 있는 세계에 적응하려 한다는 것입니다. 이 목표를 향해 SQLAlchemy를 대대적으로 다시 작성하는 **잠정적인** 계획이 있으며, 이를 통해 API의 인지 부하를 크게 줄이고 Core와 ORM 사이의 구현 및 사용에 있는 수많은 차이점을 대대적으로 정리하기를 기대합니다. 이 두 시스템은 SQLAlchemy의 첫 릴리스 이후 극적으로 발전했기 때문에, 특히 ORM에는 Core와 ORM 사이의 분리 벽을 지나치게 높게 유지하는 “덧붙인” 동작이 여전히 많이 남아 있습니다. 지원되는 각 사용 사례에 대해 하나의 패턴에 미리 API를 집중시키면, 크게 변경된 API로 마이그레이션하는 최종 작업이 더 간단해집니다.

1.3에 추가되는 가장 주요한 사용 중단 사항은 아래에 링크된 섹션을 참고하세요.

더 보기

[“threadlocal” 엔진 전략 사용 중단](#change-4393-threadlocal)

[convert_unicode 매개변수 사용 중단](#change-4393-convertunicode)

[AliasedClass에 대한 관계가 비기본 매퍼의 필요성을 대체함](#change-4423)

[#4393](https://www.sqlalchemy.org/trac/ticket/4393)

## 새 기능 및 개선 - ORM

### AliasedClass에 대한 관계가 비기본 매퍼의 필요성을 대체함

“비기본 매퍼(non primary mapper)”는 [명령형 매핑](../orm/mapping_styles.md#orm-imperative-mapping) 스타일로 생성된 [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")로, 이미 매핑된 클래스를 다른 종류의 selectable에 대해 매핑하는 추가 매퍼 역할을 합니다. 비기본 매퍼는 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체가 존재하기 전, [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체가 주요 쿼리 구성 인터페이스가 될 것으로 예상되던 SQLAlchemy 0.1, 0.2 시리즈에 뿌리를 두고 있습니다.

[`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")와 이후 [`AliasedClass`](../orm/queryguide/api.md#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass") 구문이 등장하면서 비기본 매퍼의 사용 사례 대부분이 사라졌습니다. 이는 좋은 일이었습니다. SQLAlchemy도 0.5 시리즈 무렵 declarative 시스템을 선호하면서 “클래식” 매핑에서 완전히 벗어났기 때문입니다.

비기본 매퍼에는 한 가지 사용 사례가 남아 있었습니다. 특정 객체 간 관계의 모든 복잡성을 아우르는 [`relationship.primaryjoin`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.primaryjoin "sqlalchemy.orm.relationship")을 구성하려고 하는 대신, 대체 selectable을 가진 비기본 매퍼를 매핑 대상으로 만들면 정의하기 매우 어려운 일부 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성이 가능해진다는 것을 알게 된 것입니다.

이 사용 사례가 더 널리 쓰이면서 그 한계가 분명해졌습니다. 비기본 매퍼는 새 열을 추가하는 selectable에 대해 구성하기 어렵고, 원래 매핑의 관계를 상속하지 않으며, 비기본 매퍼에 명시적으로 구성된 관계는 로더 옵션과 잘 작동하지 않습니다. 또한 비기본 매퍼는 쿼리에서 사용할 수 있는 열 기반 어트리뷰트의 완전히 작동하는 네임스페이스도 제공하지 않습니다(역시 옛 0.1 - 0.4 시절에는 ORM에서 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 직접 사용했습니다).

빠진 조각은 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")이 [`AliasedClass`](../orm/queryguide/api.md#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass")를 직접 참조할 수 있게 하는 것이었습니다. [`AliasedClass`](../orm/queryguide/api.md#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass")는 비기본 매퍼가 해 주기를 바라는 모든 것을 이미 합니다. 기존 매핑된 클래스를 대체 selectable에서 로드할 수 있게 하고, 기존 매퍼의 모든 어트리뷰트와 관계를 상속하며, 로더 옵션과 매우 잘 작동하고, 클래스 자체와 마찬가지로 쿼리에 섞어 쓸 수 있는 클래스와 유사한 객체를 제공합니다. 이 변경에 따라 이전에 [관계의 조인 방식 구성하기](../orm/join_conditions.md#relationship-configure-joins)에서 비기본 매퍼용이었던 레시피가 별칭이 지정된 클래스를 사용하도록 바뀌었습니다.

[별칭 클래스에 대한 관계](../orm/join_conditions.md#relationship-aliased-class)에서 원래의 비기본 매퍼는 다음과 같았습니다:

```python
j = join(B, D, D.b_id == B.id).join(C, C.id == D.c_id)

B_viacd = mapper(
    B,
    j,
    non_primary=True,
    primary_key=[j.c.b_id],
    properties={
        "id": j.c.b_id,  # so that 'id' looks the same as before
        "c_id": j.c.c_id,  # needed for disambiguation
        "d_c_id": j.c.d_c_id,  # needed for disambiguation
        "b_id": [j.c.b_id, j.c.d_b_id],
        "d_id": j.c.d_id,
    },
)

A.b = relationship(B_viacd, primaryjoin=A.b_id == B_viacd.c.b_id)
```

추가 열이 `B`에 매핑된 기존 열과 충돌하지 않도록 다시 매핑하기 위해 properties가 필요했고, 새 기본 키를 정의하는 것도 필요했습니다.

새 방식을 사용하면 이런 장황함이 모두 사라지고, 관계를 만들 때 추가 열을 직접 참조합니다:

```python
j = join(B, D, D.b_id == B.id).join(C, C.id == D.c_id)

B_viacd = aliased(B, j, flat=True)

A.b = relationship(B_viacd, primaryjoin=A.b_id == j.c.b_id)
```

비기본 매퍼는 이제 사용 중단되었으며, 최종 목표는 기능으로서의 클래식 매핑을 완전히 없애는 것입니다. Declarative API가 유일한 매핑 수단이 될 것이며, 이를 통해 내부 개선과 단순화는 물론 문서도 더 명확해지기를 기대합니다.

[#4423](https://www.sqlalchemy.org/trac/ticket/4423)

### selectin 로딩이 단순한 일대다에 더 이상 JOIN을 사용하지 않음

1.2에 추가된 “selectin” 로딩 기능은 컬렉션을 즉시 로딩하는 성능이 매우 뛰어난 새 방법을 도입했습니다. 원래의 SELECT 쿼리를 다시 기술하는 데 의존하지 않고 대신 단순한 IN 절을 사용하므로 많은 경우 “subquery” 즉시 로딩보다 훨씬 빠릅니다. 그러나 “selectin” 로드는 행을 맞추기 위해 행에 부모 기본 키 값이 필요하므로 여전히 부모 테이블과 관련 테이블 사이에 JOIN을 렌더링하는 데 의존했습니다. 1.3에서는 관련 행의 외래 키 열에 부모 행의 기본 키가 이미 들어 있는, 가장 흔한 단순 일대다 로드의 경우 이 JOIN을 생략하는 새 최적화가 추가되었습니다. 이제 ORM이 JOIN이나 서브쿼리를 전혀 사용하지 않고 하나의 쿼리로 많은 수의 컬렉션을 모두 로드할 수 있으므로, 이 역시 성능을 극적으로 개선합니다.

다음과 같은 매핑이 있습니다:

```python
class A(Base):
    __tablename__ = "a"

    id = Column(Integer, primary_key=True)
    bs = relationship("B", lazy="selectin")

class B(Base):
    __tablename__ = "b"
    id = Column(Integer, primary_key=True)
    a_id = Column(ForeignKey("a.id"))
```

1.2 버전의 “selectin” 로딩에서 A에서 B로의 로드는 다음과 같습니다:

```sql
SELECT a.id AS a_id FROM a
SELECT a_1.id AS a_1_id, b.id AS b_id, b.a_id AS b_a_id
FROM a AS a_1 JOIN b ON a_1.id = b.a_id
WHERE a_1.id IN (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ORDER BY a_1.id
(1, 2, 3, 4, 5, 6, 7, 8, 9, 10)
```

새 동작에서 로드는 다음과 같습니다:

```sql
SELECT a.id AS a_id FROM a
SELECT b.a_id AS b_a_id, b.id AS b_id FROM b
WHERE b.a_id IN (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ORDER BY b.a_id
(1, 2, 3, 4, 5, 6, 7, 8, 9, 10)
```

이 동작은 자동으로 적용되도록 릴리스되며, 관련 엔티티를 ID 맵(identity map)에서 직접 가져올 수 있는지 결정하기 위해 지연 로딩이 사용하는 것과 비슷한 휴리스틱을 사용합니다. 그러나 대부분의 쿼리 기능과 마찬가지로 다형성 로딩에 관한 고급 시나리오 때문에 이 기능의 구현은 더 복잡해졌습니다. 문제가 발생하면 버그를 보고해야 하지만, 이 변경에는 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에서 `False`로 설정하여 최적화를 비활성화할 수 있는 [`relationship.omit_join`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.omit_join "sqlalchemy.orm.relationship") 플래그도 포함되어 있습니다.

[#4340](https://www.sqlalchemy.org/trac/ticket/4340)

### 다대일 쿼리 표현식의 동작 개선

다음과 같이 다대일 관계를 객체 값과 비교하는 쿼리를 작성할 때:

```python
u1 = session.query(User).get(5)

query = session.query(Address).filter(Address.user == u1)
```

위의 표현식 `Address.user == u1`은 일반적으로 `User` 객체의 기본 키 열에 기반하여 최종적으로 `"address.user_id = 5"` 같은 SQL 표현식으로 컴파일됩니다. 이 표현식은 바인드 표현식 내의 값 `5`를 가능한 한 늦게 가져오기 위해 지연된 콜러블을 사용합니다. 이는 `Address.user == u1` 표현식이 서버에서 생성되는 기본 키 값에 의존하면서 아직 플러시되지 않은 `User` 객체에 대한 것일 수 있는 사용 사례와, 표현식이 생성된 후 `u1`의 기본 키 값이 변경되었더라도 표현식이 항상 올바른 결과를 반환해야 한다는 점을 모두 충족하기 위한 것입니다.

그러나 이 동작의 부수 효과는, 표현식이 평가되는 시점에 `u1`이 만료되어 있으면 추가 SELECT 문이 발생하고, `u1`이 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 분리되기까지 한 경우에는 오류를 발생시킨다는 것입니다:

```python
u1 = session.query(User).get(5)

query = session.query(Address).filter(Address.user == u1)

session.expire(u1)
session.expunge(u1)

query.all()  # <-- would raise DetachedInstanceError
```

[`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 커밋되고 `u1` 인스턴스가 범위를 벗어나면 객체의 만료 / 제거(expunge)가 암시적으로 발생할 수 있습니다. `Address.user == u1` 표현식은 객체 자체를 강하게 참조하지 않고 그 [`InstanceState`](../orm/internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")만 참조하기 때문입니다.

수정된 내용은 `Address.user == u1` 표현식이 지금처럼 표현식 컴파일 시점에 값을 정상적으로 가져오거나 로드하려고 시도하여 값 `5`를 평가하게 하되, 객체가 분리되고 만료된 경우에는 [`InstanceState`](../orm/internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")의 새 메커니즘에서 값을 가져오는 것입니다. 이 메커니즘은 해당 상태의 특정 어트리뷰트가 만료될 때 그 어트리뷰트의 마지막으로 알려진 값을 메모이제이션합니다. 성능 / 메모리 오버헤드를 절약하기 위해 이 메커니즘은 표현식 기능에 필요할 때 특정 어트리뷰트 / [`InstanceState`](../orm/internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")에 대해서만 활성화됩니다.

처음에는 표현식을 즉시 평가하고 값이 없으면 나중에 로드하려고 시도하는 여러 방식을 조합하는 등 더 단순한 접근 방식을 시도했습니다. 그러나 까다로운 예외 상황은 변경되고 있는 열 어트리뷰트(일반적으로 자연 기본 키)의 값입니다. `Address.user == u1` 같은 표현식이 항상 `u1`의 현재 상태에 대한 올바른 답을 반환하도록 보장하기 위해, 영속 객체에 대해서는 필요하면 SELECT 쿼리로 만료를 해제하여 현재 데이터베이스에 영속화된 값을 반환합니다. 분리된 객체에 대해서는 객체가 언제 만료되었는지와 관계없이 가장 최근에 알려진 값을 반환합니다. 이때 열 어트리뷰트가 만료되려고 할 때마다 그 마지막으로 알려진 값을 추적하는 [`InstanceState`](../orm/internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")의 새 기능을 사용합니다.

값을 평가할 수 없을 때 구체적인 오류 메시지를 나타내기 위해 현대적인 어트리뷰트 API 기능을 사용합니다. 이에 해당하는 두 경우는 열 어트리뷰트가 한 번도 설정되지 않은 경우와, 첫 평가가 이루어질 때 객체가 이미 만료되어 있었고 지금은 분리된 경우입니다. 모든 경우에 [`DetachedInstanceError`](../orm/exceptions.md#sqlalchemy.orm.exc.DetachedInstanceError "sqlalchemy.orm.exc.DetachedInstanceError")는 더 이상 발생하지 않습니다.

[#4359](https://www.sqlalchemy.org/trac/ticket/4359)

### 다대일 교체 시 “이전” 객체에 대해 “raiseload” 또는 분리 상태로 인한 예외를 발생시키지 않음

“이전” 값을 로드하기 위해 다대일 관계에서 지연 로드가 진행되는 경우, 관계가 [`relationship.active_history`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.active_history "sqlalchemy.orm.relationship") 플래그를 지정하지 않았다면 분리된 객체에 대해 단언 오류가 발생하지 않습니다:

```python
a1 = session.query(Address).filter_by(id=5).one()

session.expunge(a1)

a1.user = some_user
```

위에서 분리된 `a1` 객체의 `.user` 어트리뷰트가 교체될 때, 어트리뷰트가 ID 맵에서 `.user`의 이전 값을 가져오려고 하므로 [`DetachedInstanceError`](../orm/exceptions.md#sqlalchemy.orm.exc.DetachedInstanceError "sqlalchemy.orm.exc.DetachedInstanceError")가 발생했습니다. 변경된 점은 이제 이전 값을 로드하지 않고 연산이 진행된다는 것입니다.

`lazy="raise"` 로더 전략에도 동일한 변경이 이루어졌습니다:

```python
class Address(Base):
    # ...

    user = relationship("User", ..., lazy="raise")
```

이전에는 어트리뷰트가 이전 값을 가져오려고 하기 때문에 `a1.user`를 연관시키면 “raiseload” 예외가 호출되었습니다. 이제 “이전” 값을 로드하는 경우 이 단언을 건너뜁니다.

[#4353](https://www.sqlalchemy.org/trac/ticket/4353)

### ORM 어트리뷰트에 대해 “del” 구현

Python `del` 연산은 스칼라 열이든 객체 참조든 매핑된 어트리뷰트에 대해 사실상 사용할 수 없었습니다. 이것이 올바르게 작동하도록 지원을 추가했으며, `del` 연산은 어트리뷰트를 `None` 값으로 설정하는 것과 대체로 동일합니다:

```python
some_object = session.query(SomeObject).get(5)

del some_object.some_attribute  # from a SQL perspective, works like "= None"
```

[#4354](https://www.sqlalchemy.org/trac/ticket/4354)

### InstanceState에 info 딕셔너리 추가

매핑된 객체에 [`inspect()`](../core/inspection.md#sqlalchemy.inspect "sqlalchemy.inspect")를 호출하여 얻는 객체인 [`InstanceState`](../orm/internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState") 클래스에 `.info` 딕셔너리를 추가했습니다. 이를 통해 사용자 정의 레시피에서 객체에 대한 추가 정보를 더할 수 있으며, 이 정보는 메모리에 있는 객체의 전체 수명 주기 동안 함께 전달됩니다:

```python
from sqlalchemy import inspect

u1 = User(id=7, name="ed")

inspect(u1).info["user_info"] = "7|ed"
```

[#4257](https://www.sqlalchemy.org/trac/ticket/4257)

### 수평 샤딩 확장이 대량 업데이트 및 삭제 메서드 지원

[`ShardedQuery`](../orm/extensions/horizontal_shard.md#sqlalchemy.ext.horizontal_shard.ShardedQuery "sqlalchemy.ext.horizontal_shard.ShardedQuery") 확장 객체는 [`Query.update()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.update "sqlalchemy.orm.Query.update") 및 [`Query.delete()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.delete "sqlalchemy.orm.Query.delete") 대량 업데이트/삭제 메서드를 지원합니다. 이 메서드들이 호출되면 주어진 기준에 따라 여러 샤드에서 업데이트/삭제를 실행하기 위해 `query_chooser` 콜러블을 참조합니다.

[#4196](https://www.sqlalchemy.org/trac/ticket/4196)

### 연관 프록시 개선

특별한 이유가 있는 것은 아니지만, 이번 주기에 연관 프록시 확장에 많은 개선이 있었습니다.

#### 연관 프록시에 새로운 cascade_scalar_deletes 플래그 추가

다음과 같은 매핑이 있다고 합시다:

```python
class A(Base):
    __tablename__ = "test_a"
    id = Column(Integer, primary_key=True)
    ab = relationship("AB", backref="a", uselist=False)
    b = association_proxy(
        "ab", "b", creator=lambda b: AB(b=b), cascade_scalar_deletes=True
    )

class B(Base):
    __tablename__ = "test_b"
    id = Column(Integer, primary_key=True)
    ab = relationship("AB", backref="b", cascade="all, delete-orphan")

class AB(Base):
    __tablename__ = "test_ab"
    a_id = Column(Integer, ForeignKey(A.id), primary_key=True)
    b_id = Column(Integer, ForeignKey(B.id), primary_key=True)
```

`A.b`에 할당하면 `AB` 객체가 생성됩니다:

```python
a.b = B()
```

`A.b` 연관은 스칼라이며, 새 플래그 [`AssociationProxy.cascade_scalar_deletes`](../orm/extensions/associationproxy.md#sqlalchemy.ext.associationproxy.AssociationProxy.params.cascade_scalar_deletes "sqlalchemy.ext.associationproxy.AssociationProxy")를 포함합니다. 이 플래그를 설정하면 `A.b`를 `None`으로 설정할 때 `A.ab`도 제거됩니다. 기본 동작은 여전히 `a.ab`를 그대로 두는 것입니다:

```python
a.b = None
assert a.ab is None
```

처음에는 이 로직이 단순히 기존 관계의 “cascade” 어트리뷰트를 보면 된다는 것이 직관적으로 보였지만, 그것만으로는 프록시된 객체를 제거해야 하는지 명확하지 않습니다. 따라서 이 동작은 명시적인 옵션으로 제공됩니다.

또한 `del`은 이제 스칼라에 대해 `None`으로 설정하는 것과 비슷한 방식으로 작동합니다:

```python
del a.b
assert a.ab is None
```

[#4308](https://www.sqlalchemy.org/trac/ticket/4308)

#### AssociationProxy가 클래스별로 클래스 고유 상태를 저장함

[`AssociationProxy`](../orm/extensions/associationproxy.md#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy") 객체는 자신과 연관된 부모 매핑 클래스를 바탕으로 많은 결정을 내립니다. [`AssociationProxy`](../orm/extensions/associationproxy.md#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy")는 역사적으로 비교적 단순한 ‘getter’로 시작했지만, 자신이 참조하는 어트리뷰트의 종류(스칼라인지 컬렉션인지, 매핑된 객체인지 단순 값인지 등)에 대한 결정도 내려야 한다는 것이 초기에 분명해졌습니다. 이를 위해 부모 클래스에서 참조되는 매핑된 어트리뷰트나 다른 참조 디스크립터 또는 어트리뷰트를 검사해야 합니다. 그러나 Python 디스크립터 메커니즘에서 디스크립터는 해당 클래스의 컨텍스트에서 접근될 때에만 자신의 “부모” 클래스를 알게 됩니다. 예를 들어 `MyClass.some_descriptor`를 호출하면 클래스를 전달하는 `__get__()` 메서드가 호출됩니다. 따라서 [`AssociationProxy`](../orm/extensions/associationproxy.md#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy") 객체는 그 클래스에 고유한 상태를 저장하지만, 이 메서드가 호출된 뒤에만 그렇게 했습니다. [`AssociationProxy`](../orm/extensions/associationproxy.md#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy")를 디스크립터로서 먼저 접근하지 않고 이 상태를 미리 검사하려고 하면 오류가 발생했습니다. 또한 `__get__()`이 처음 보는 클래스가 자신이 알아야 하는 유일한 부모 클래스라고 가정했습니다. 특정 클래스에 상속받는 서브클래스가 있으면 연관 프록시가 명시적으로 재사용되지 않았더라도 실제로는 둘 이상의 부모 클래스를 대신하여 작동하는데도 그러했습니다. 이런 단점이 있더라도 연관 프록시는 현재 동작으로 꽤 많은 것을 해낼 수 있지만, 일부 경우에는 여전히 부족함이 있고 가장 적절한 “소유자” 클래스를 결정하는 복잡한 문제도 남습니다.

이제 이러한 문제는 해결되었습니다. [`AssociationProxy`](../orm/extensions/associationproxy.md#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy")는 `__get__()`이 호출될 때 더 이상 자신의 내부 상태를 수정하지 않습니다. 대신 특정 매핑된 부모 클래스에 고유한 모든 상태를 처리하는 [`AssociationProxyInstance`](../orm/extensions/associationproxy.md#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")라는 새 객체가 클래스별로 생성됩니다(부모 클래스가 매핑되지 않은 경우에는 [`AssociationProxyInstance`](../orm/extensions/associationproxy.md#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")가 생성되지 않습니다). 1.1에서 개선되기는 했지만, 연관 프록시에 대한 단일 “소유 클래스”라는 개념은 이제 AP가 임의 개수의 “소유” 클래스를 동등하게 취급할 수 있는 방식으로 사실상 대체되었습니다.

반드시 `__get__()`을 호출하지 않고도 [`AssociationProxy`](../orm/extensions/associationproxy.md#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy")의 이 상태를 검사하려는 애플리케이션을 위해, 클래스별 [`AssociationProxyInstance`](../orm/extensions/associationproxy.md#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")에 직접 접근할 수 있게 하는 새 메서드 [`AssociationProxy.for_class()`](../orm/extensions/associationproxy.md#sqlalchemy.ext.associationproxy.AssociationProxy.for_class "sqlalchemy.ext.associationproxy.AssociationProxy.for_class")가 추가되었습니다. 사용 예는 다음과 같습니다:

```python
class User(Base):
    # ...

    keywords = association_proxy("kws", "keyword")

proxy_state = inspect(User).all_orm_descriptors["keywords"].for_class(User)
```

위 예제에서 `proxy_state` 변수에 저장된 [`AssociationProxyInstance`](../orm/extensions/associationproxy.md#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance") 객체를 얻고 나면, `target_class`처럼 `User.keywords` 프록시에 고유한 어트리뷰트를 살펴볼 수 있습니다:

```python
>>> proxy_state.target_class
Keyword
```

[#3423](https://www.sqlalchemy.org/trac/ticket/3423)

#### 이제 AssociationProxy가 열 중심 대상에 대해 표준 열 연산자를 제공함

대상이 데이터베이스 열이고, 객체 참조나 다른 연관 프록시가 **아닌** [`AssociationProxy`](../orm/extensions/associationproxy.md#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy")가 있다고 가정합니다:

```python
class User(Base):
    # ...

    elements = relationship("Element")

    # column-based association proxy
    values = association_proxy("elements", "value")

class Element(Base):
    # ...

    value = Column(String)
```

`User.values` 연관 프록시는 `Element.value` 열을 참조합니다. 이제 `like` 같은 표준 열 연산을 사용할 수 있습니다:

```pycon+sql
>>> print(s.query(User).filter(User.values.like("%foo%")))
SELECT "user".id AS user_id
FROM "user"
WHERE EXISTS (SELECT 1
FROM element
WHERE "user".id = element.user_id AND element.value LIKE :value_1)
```

`equals`:

```pycon+sql
>>> print(s.query(User).filter(User.values == "foo"))
SELECT "user".id AS user_id
FROM "user"
WHERE EXISTS (SELECT 1
FROM element
WHERE "user".id = element.user_id AND element.value = :value_1)
```

`None`과 비교할 때는 관련 행이 전혀 존재하지 않는지 검사하는 조건이 `IS NULL` 표현식에 추가됩니다. 이는 이전과 동일한 동작입니다:

```pycon+sql
>>> print(s.query(User).filter(User.values == None))
SELECT "user".id AS user_id
FROM "user"
WHERE (EXISTS (SELECT 1
FROM element
WHERE "user".id = element.user_id AND element.value IS NULL)) OR NOT (EXISTS (SELECT 1
FROM element
WHERE "user".id = element.user_id))
```

[`ColumnOperators.contains()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains") 연산자는 사실 문자열 비교 연산자라는 점에 유의하세요. 이전에는 연관 프록시가 `.contains`를 리스트 포함 연산자로만 사용했으므로 **이는 동작의 변경입니다**. 열 중심 비교에서는 이제 “like”처럼 동작합니다:

```pycon+sql
>>> print(s.query(User).filter(User.values.contains("foo")))
SELECT "user".id AS user_id
FROM "user"
WHERE EXISTS (SELECT 1
FROM element
WHERE "user".id = element.user_id AND (element.value LIKE '%' || :value_1 || '%'))
```

`User.values` 컬렉션에 값 `"foo"`가 단순히 포함되어 있는지 검사하려면 등호 연산자(예: `User.values == 'foo'`)를 사용해야 합니다. 이는 이전 버전에서도 작동합니다.

컬렉션과 함께 객체 기반 연관 프록시를 사용할 때의 동작은 이전과 같이 컬렉션 멤버십을 검사하는 것입니다. 예를 들어 다음 매핑이 있다고 가정합니다:

```python
class User(Base):
    __tablename__ = "user"

    id = Column(Integer, primary_key=True)
    user_elements = relationship("UserElement")

    # object-based association proxy
    elements = association_proxy("user_elements", "element")

class UserElement(Base):
    __tablename__ = "user_element"

    id = Column(Integer, primary_key=True)
    user_id = Column(ForeignKey("user.id"))
    element_id = Column(ForeignKey("element.id"))
    element = relationship("Element")

class Element(Base):
    __tablename__ = "element"

    id = Column(Integer, primary_key=True)
    value = Column(String)
```

`.contains()` 메서드는 이전과 동일한 표현식을 생성하여 `User.elements` 목록에 `Element` 객체가 존재하는지 검사합니다:

```pycon+sql
>>> print(s.query(User).filter(User.elements.contains(Element(id=1))))
SELECT "user".id AS user_id
FROM "user"
WHERE EXISTS (SELECT 1
FROM user_element
WHERE "user".id = user_element.user_id AND :param_1 = user_element.element_id)
```

전반적으로 이 변경은 [AssociationProxy가 클래스별로 클래스 고유 상태를 저장함](#change-3423)의 일부인 아키텍처 변경을 바탕으로 가능해졌습니다. 이제 프록시는 표현식이 생성될 때 추가 상태를 만들어 내므로, [`AssociationProxyInstance`](../orm/extensions/associationproxy.md#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance") 클래스에는 객체 대상 버전과 열 대상 버전이 모두 있습니다.

[#4351](https://www.sqlalchemy.org/trac/ticket/4351)

#### 이제 연관 프록시가 부모 객체를 강하게 참조함

연관 프록시 컬렉션이 부모 객체에 대해 약한 참조만 유지하던 오래된 동작을 되돌렸습니다. 이제 프록시는 프록시 컬렉션 자체가 메모리에 있는 한 부모에 대한 강한 참조를 유지하여 “stale association proxy” 오류를 없앱니다. 이 변경은 부수 효과를 일으키는 사용 사례가 있는지 확인하기 위해 실험적으로 이루어졌습니다.

예를 들어 연관 프록시가 있는 다음 매핑을 가정합니다:

```python
class A(Base):
    __tablename__ = "a"

    id = Column(Integer, primary_key=True)
    bs = relationship("B")
    b_data = association_proxy("bs", "data")

class B(Base):
    __tablename__ = "b"
    id = Column(Integer, primary_key=True)
    a_id = Column(ForeignKey("a.id"))
    data = Column(String)

a1 = A(bs=[B(data="b1"), B(data="b2")])

b_data = a1.b_data
```

이전에는 `a1`이 삭제되어 범위를 벗어나면:

```python
del a1
```

`a1`이 범위에서 삭제된 후 `b_data` 컬렉션을 순회하려고 하면 `"stale association proxy, parent object has gone out of scope"` 오류가 발생했습니다. 이는 연관 프록시가 뷰를 생성하기 위해 실제 `a1.bs` 컬렉션에 접근해야 하는데, 이 변경 이전에는 `a1`에 대한 약한 참조만 유지했기 때문입니다. 특히 다음과 같은 인라인 연산을 수행할 때 사용자가 이 오류를 자주 만났습니다:

```python
collection = session.query(A).filter_by(id=1).first().b_data
```

위에서는 `b_data` 컬렉션이 실제로 사용되기 전에 `A` 객체가 가비지 컬렉션되기 때문입니다.

변경된 점은 `b_data` 컬렉션이 이제 `a1` 객체에 대한 강한 참조를 유지하여 그 객체가 계속 존재한다는 것입니다:

```python
assert b_data == ["b1", "b2"]
```

이 변경은 애플리케이션이 위와 같이 컬렉션을 전달하고 다니는 경우 컬렉션도 함께 버려질 때까지 **부모 객체가 가비지 컬렉션되지 않는다**는 부수 효과를 가져옵니다. 언제나처럼 `a1`이 특정 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 안에서 영속 상태라면, 가비지 컬렉션될 때까지 해당 세션 상태의 일부로 남습니다.

이 변경이 문제로 이어지면 수정될 수 있습니다.

[#4268](https://www.sqlalchemy.org/trac/ticket/4268)

#### AssociationProxy에서 집합과 딕셔너리의 대량 교체 구현

집합이나 딕셔너리를 연관 프록시 컬렉션에 할당하는 것이 이제 올바르게 작동합니다. 이전에는 기존 키에 대해 연관 프록시 멤버를 다시 생성하여 같은 객체의 삭제+삽입으로 인해 플러시가 실패할 수 있는 문제로 이어졌지만, 이제는 적절한 경우에만 새 연관 객체를 생성합니다:

```python
class A(Base):
    __tablename__ = "test_a"

    id = Column(Integer, primary_key=True)
    b_rel = relationship(
        "B",
        collection_class=set,
        cascade="all, delete-orphan",
    )
    b = association_proxy("b_rel", "value", creator=lambda x: B(value=x))

class B(Base):
    __tablename__ = "test_b"
    __table_args__ = (UniqueConstraint("a_id", "value"),)

    id = Column(Integer, primary_key=True)
    a_id = Column(Integer, ForeignKey("test_a.id"), nullable=False)
    value = Column(String)

# ...

s = Session(e)
a = A(b={"x", "y", "z"})
s.add(a)
s.commit()

# re-assign where one B should be deleted, one B added, two
# B's maintained
a.b = {"x", "z", "q"}

# only 'q' was added, so only one new B object.  previously
# all three would have been re-created leading to flush conflicts
# against the deleted ones.
assert len(s.new) == 1
```

[#2642](https://www.sqlalchemy.org/trac/ticket/2642)

### 다대일 backref가 제거 연산 중에 컬렉션 중복을 확인함

[`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 기본값인 Python `list`처럼 일반적으로 Python 시퀀스로 존재하는 ORM 매핑 컬렉션에 중복이 있고, 객체가 그중 한 위치에서는 제거되었지만 다른 위치에서는 제거되지 않은 경우, 일대다 측에서는 객체가 여전히 존재하는 것으로 나타냄에도 다대일 backref가 자신의 어트리뷰트를 `None`으로 설정했습니다. 관계형 모델에서 일대다 컬렉션에는 중복이 있을 수 없지만, 시퀀스 컬렉션을 사용하는 ORM 매핑 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에는 메모리 안에서 중복이 있을 수 있습니다. 다만 이 중복 상태는 데이터베이스에 영속화할 수도, 데이터베이스에서 가져올 수도 없다는 제한이 있습니다. 특히 리스트에 일시적으로 중복이 존재하는 것은 Python “swap” 연산에 본래 내재된 특성입니다. 표준적인 일대다/다대일 설정이 다음과 같다고 가정합니다:

```python
class A(Base):
    __tablename__ = "a"

    id = Column(Integer, primary_key=True)
    bs = relationship("B", backref="a")

class B(Base):
    __tablename__ = "b"
    id = Column(Integer, primary_key=True)
    a_id = Column(ForeignKey("a.id"))
```

두 개의 `B` 멤버를 가진 `A` 객체가 있고 맞바꾸기를 수행하면:

```python
a1 = A(bs=[B(), B()])

a1.bs[0], a1.bs[1] = a1.bs[1], a1.bs[0]
```

위 연산 중에 표준 Python `__setitem__` `__delitem__` 메서드를 가로채면 두 번째 `B()` 객체가 컬렉션에 두 번 존재하는 중간 상태가 전달됩니다. `B()` 객체가 한 위치에서 제거되면 `B.a` backref가 참조를 `None`으로 설정하여, 플러시 중에 `A`와 `B` 객체 사이의 연결이 제거됩니다. 일반적인 중복을 사용해도 같은 문제를 보여 줄 수 있습니다:

```python
>>> a1 = A()
>>> b1 = B()
>>> a1.bs.append(b1)
>>> a1.bs.append(b1)  # append the same b1 object twice
>>> del a1.bs[1]
>>> a1.bs  # collection is unaffected so far...
[<__main__.B object at 0x7f047af5fb70>]
>>> b1.a  # however b1.a is None
>>>
>>> session.add(a1)
>>> session.commit()  # so upon flush + expire....
>>> a1.bs  # the value is gone
[]
```

이 수정은 backref가 발생할 때, 즉 컬렉션이 변경되기 전에, 다대일 측의 설정을 해제하기에 앞서 컬렉션에 대상 항목의 인스턴스가 정확히 하나 있거나 하나도 없는지 확인하도록 보장합니다. 이때 선형 검색을 사용하며, 현재는 `list.search`와 `list.__contains__`를 이용합니다.

원래는 컬렉션의 수명 주기 전체에 걸쳐 모든 중복 인스턴스를 추적할 수 있도록 컬렉션 내부에서 이벤트 기반 참조 계수 방식을 사용해야 한다고 생각했습니다. 그렇게 했다면 로딩과 추가라는 매우 빈번한 연산을 포함하여 모든 컬렉션 연산에 성능/메모리/복잡성 영향을 주었을 것입니다. 대신 채택된 방식은 추가 비용을 덜 흔한 컬렉션 제거와 대량 교체 연산으로 제한하며, 관찰된 선형 스캔의 오버헤드는 무시할 만합니다. 관계에 바인딩된 컬렉션의 선형 스캔은 이미 작업 단위 내에서, 그리고 컬렉션이 대량 교체될 때 사용되고 있습니다.

[#1103](https://www.sqlalchemy.org/trac/ticket/1103)

## 주요 동작 변경 - ORM

### Query.join()이 “왼쪽”을 결정할 때의 모호성을 더 명시적으로 처리함

과거에는 다음과 같은 쿼리가 있으면:

```python
u_alias = aliased(User)
session.query(User, u_alias).join(Address)
```

표준 튜토리얼 매핑에서 이 쿼리는 다음과 같은 FROM 절을 생성했습니다:

```sql
SELECT ...
FROM users AS users_1, users JOIN addresses ON users.id = addresses.user_id
```

즉, JOIN은 암시적으로 일치하는 첫 번째 엔티티를 대상으로 했습니다. 새 동작에서는 이 모호성을 해결하도록 요청하는 예외가 발생합니다:

```text
sqlalchemy.exc.InvalidRequestError: Can't determine which FROM clause to
join from, there are multiple FROMS which can join to this entity.
Try adding an explicit ON clause to help resolve the ambiguity.
```

해결책은 ON 절을 제공하는 것입니다. 표현식으로 제공하거나:

```python
# join to User
session.query(User, u_alias).join(Address, Address.user_id == User.id)

# join to u_alias
session.query(User, u_alias).join(Address, Address.user_id == u_alias.id)
```

사용할 수 있다면 관계 어트리뷰트를 사용할 수 있습니다:

```python
# join to User
session.query(User, u_alias).join(Address, User.addresses)

# join to u_alias
session.query(User, u_alias).join(Address, u_alias.addresses)
```

이 변경에는 조인이 다른 면에서 모호하지 않다면 목록의 첫 번째 요소가 아닌 FROM 절에도 이제 올바르게 연결할 수 있다는 점이 포함됩니다:

```python
session.query(func.current_timestamp(), User).join(Address)
```

이 개선 이전에는 위의 쿼리가 다음 예외를 발생시켰습니다:

```text
sqlalchemy.exc.InvalidRequestError: Don't know how to join from
CURRENT_TIMESTAMP; please use select_from() to establish the
left entity/selectable of this join
```

이제 쿼리는 잘 작동합니다:

```sql
SELECT CURRENT_TIMESTAMP AS current_timestamp_1, users.id AS users_id,
users.name AS users_name, users.fullname AS users_fullname,
users.password AS users_password
FROM users JOIN addresses ON users.id = addresses.user_id
```

전반적으로 이 변경은 Python의 “명시적인 것이 암시적인 것보다 낫다”는 철학을 직접 따른 것입니다.

[#4365](https://www.sqlalchemy.org/trac/ticket/4365)

### FOR UPDATE 절이 조인 즉시 로드 서브쿼리의 바깥뿐만 아니라 안에서도 렌더링됨

이 변경은 [`Query.first()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.first "sqlalchemy.orm.Query.first")나 [`Query.limit()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.limit "sqlalchemy.orm.Query.limit")를 사용하는 경우처럼 행이 제한된 쿼리와 함께 [`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload") 로딩 전략을 사용하고, [`Query.with_for_update()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.with_for_update "sqlalchemy.orm.Query.with_for_update") 메서드도 사용하는 경우에 구체적으로 적용됩니다.

다음과 같은 쿼리가 있다고 가정합니다:

```python
session.query(A).options(joinedload(A.b)).limit(5)
```

조인 즉시 로딩이 LIMIT와 결합되면 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체는 다음 형태의 SELECT를 렌더링합니다:

```sql
SELECT subq.a_id, subq.a_data, b_alias.id, b_alias.data FROM (
    SELECT a.id AS a_id, a.data AS a_data FROM a LIMIT 5
) AS subq LEFT OUTER JOIN b ON subq.a_id=b.a_id
```

이렇게 하면 관련 항목의 조인 즉시 로드에 영향을 주지 않고 기본 엔티티에 대해 행 제한이 이루어집니다. 위 쿼리가 “SELECT..FOR UPDATE”와 결합될 때의 동작은 다음과 같았습니다:

```sql
SELECT subq.a_id, subq.a_data, b_alias.id, b_alias.data FROM (
    SELECT a.id AS a_id, a.data AS a_data FROM a LIMIT 5
) AS subq LEFT OUTER JOIN b ON subq.a_id=b.a_id FOR UPDATE
```

그러나 <https://bugs.mysql.com/bug.php?id=90693> 때문에 MySQL은 PostgreSQL 및 다른 데이터베이스와 달리 서브쿼리 안의 행을 잠그지 않습니다. 따라서 위의 쿼리는 이제 다음과 같이 렌더링됩니다:

```sql
SELECT subq.a_id, subq.a_data, b_alias.id, b_alias.data FROM (
    SELECT a.id AS a_id, a.data AS a_data FROM a LIMIT 5 FOR UPDATE
) AS subq LEFT OUTER JOIN b ON subq.a_id=b.a_id FOR UPDATE
```

Oracle 방언에서는 내부 “FOR UPDATE”가 렌더링되지 않습니다. Oracle은 이 문법을 지원하지 않으며, 방언은 서브쿼리에 대한 모든 “FOR UPDATE”를 건너뜁니다. 어차피 Oracle은 PostgreSQL과 마찬가지로 반환된 행의 모든 요소를 올바르게 잠그므로 이것이 필요하지 않습니다.

일반적으로 PostgreSQL에서 [`Query.with_for_update.of`](../orm/queryguide/query.md#sqlalchemy.orm.Query.with_for_update.params.of "sqlalchemy.orm.Query.with_for_update") 수정자를 사용하면 외부 “FOR UPDATE”가 생략되고 이제 OF가 내부에 렌더링됩니다. 이전에는 서브쿼리를 올바르게 수용하도록 OF 대상이 변환되지 않았습니다. 따라서 다음이 주어지면:

```python
session.query(A).options(joinedload(A.b)).with_for_update(of=A).limit(5)
```

이제 쿼리는 다음과 같이 렌더링됩니다:

```sql
SELECT subq.a_id, subq.a_data, b_alias.id, b_alias.data FROM (
    SELECT a.id AS a_id, a.data AS a_data FROM a LIMIT 5 FOR UPDATE OF a
) AS subq LEFT OUTER JOIN b ON subq.a_id=b.a_id
```

PostgreSQL은 LEFT OUTER JOIN 대상 뒤에 FOR UPDATE 절을 렌더링하는 것을 허용하지 않으므로, 위의 형태는 PostgreSQL에서 추가로 도움이 될 것입니다.

전반적으로 FOR UPDATE는 여전히 사용 중인 대상 데이터베이스에 매우 특화되어 있으며, 더 복잡한 쿼리에 대해 쉽게 일반화할 수 없습니다.

[#4246](https://www.sqlalchemy.org/trac/ticket/4246)

### passive_deletes=’all’이 컬렉션에서 제거된 객체의 FK를 변경하지 않고 그대로 둠

[`relationship.passive_deletes`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.passive_deletes "sqlalchemy.orm.relationship") 옵션은 `"all"` 값을 받아, 관계의 컬렉션 / 참조가 제거되었더라도 객체가 플러시될 때 외래 키 어트리뷰트를 수정하지 않아야 함을 나타냅니다. 이전에는 다음 상황에서 일대다 또는 일대일 관계에 대해 이것이 적용되지 않았습니다:

```python
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True)
    addresses = relationship("Address", passive_deletes="all")

class Address(Base):
    __tablename__ = "addresses"
    id = Column(Integer, primary_key=True)
    email = Column(String)

    user_id = Column(Integer, ForeignKey("users.id"))
    user = relationship("User")

u1 = session.query(User).first()
address = u1.addresses[0]
u1.addresses.remove(address)
session.commit()

# would fail and be set to None
assert address.user_id == u1.id
```

이제 수정 사항에 따라 `passive_deletes="all"`에 맞게 `address.user_id`가 변경되지 않고 그대로 유지됩니다. 이런 기능은 행을 삭제하는 대신 보관하는 사용자 정의 “버전 테이블” 방식 등을 구축할 때 유용합니다.

[#3844](https://www.sqlalchemy.org/trac/ticket/3844)

## 새 기능 및 개선 - Core

### 새로운 다중 열 명명 규칙 토큰, 긴 이름 잘라내기

[`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 명명 규칙이 다중 열 제약 조건들을 서로 구별해야 하고 생성되는 제약 조건 이름에 모든 열을 사용하려는 경우에 맞추기 위해, `column_0N_name`, `column_0_N_name`, `column_0N_key`, `column_0_N_key`, `referred_column_0N_name`, `referred_column_0_N_name` 등을 포함한 새로운 일련의 명명 규칙 토큰이 추가되었습니다. 이 토큰들은 제약 조건에 있는 모든 열의 열 이름(또는 키나 레이블)을 구분자 없이 또는 밑줄 구분자로 이어서 렌더링합니다. 아래에서는 모든 열의 이름을 이어 붙인 이름으로 [`UniqueConstraint`](../core/constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint") 제약 조건의 이름을 짓는 규칙을 정의합니다:

```python
metadata_obj = MetaData(
    naming_convention={"uq": "uq_%(table_name)s_%(column_0_N_name)s"}
)

table = Table(
    "info",
    metadata_obj,
    Column("a", Integer),
    Column("b", Integer),
    Column("c", Integer),
    UniqueConstraint("a", "b", "c"),
)
```

위 테이블의 CREATE TABLE은 다음과 같이 렌더링됩니다:

```sql
CREATE TABLE info (
    a INTEGER,
    b INTEGER,
    c INTEGER,
    CONSTRAINT uq_info_a_b_c UNIQUE (a, b, c)
)
```

또한 이제 명명 규칙으로 생성된 이름에 긴 이름 잘라내기 로직이 적용됩니다. 특히 매우 긴 이름을 만들 수 있는 다중 열 레이블을 수용하기 위한 것입니다. 이 로직은 SELECT 문에서 긴 레이블 이름을 자르는 데 사용되는 것과 동일하며, 대상 데이터베이스의 식별자 길이 제한을 넘는 초과 문자를 결정론적으로 생성된 4자 해시로 바꿉니다. 예를 들어 식별자가 63자보다 길 수 없는 PostgreSQL에서, 아래의 테이블 정의로부터는 보통 긴 제약 조건 이름이 생성됩니다:

```python
long_names = Table(
    "long_names",
    metadata_obj,
    Column("information_channel_code", Integer, key="a"),
    Column("billing_convention_name", Integer, key="b"),
    Column("product_identifier", Integer, key="c"),
    UniqueConstraint("a", "b", "c"),
)
```

잘라내기 로직은 UNIQUE 제약 조건에 너무 긴 이름이 생성되지 않도록 보장합니다:

```sql
CREATE TABLE long_names (
    information_channel_code INTEGER,
    billing_convention_name INTEGER,
    product_identifier INTEGER,
    CONSTRAINT uq_long_names_information_channel_code_billing_conventi_a79e
    UNIQUE (information_channel_code, billing_convention_name, product_identifier)
)
```

위의 접미사 `a79e`는 긴 이름의 md5 해시를 바탕으로 하며, 주어진 스키마에 대해 일관된 이름을 만들도록 매번 같은 값을 생성합니다.

잘라내기 로직은 제약 조건 이름이 주어진 방언에 비해 명시적으로 너무 길 때 [`IdentifierError`](../core/exceptions.md#sqlalchemy.exc.IdentifierError "sqlalchemy.exc.IdentifierError")도 발생시킨다는 점에 유의하세요. 이는 오랫동안 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 객체에 적용되던 동작이지만, 이제 다른 종류의 제약 조건에도 적용됩니다:

```python
from sqlalchemy import Column
from sqlalchemy import Integer
from sqlalchemy import MetaData
from sqlalchemy import Table
from sqlalchemy import UniqueConstraint
from sqlalchemy.dialects import postgresql
from sqlalchemy.schema import AddConstraint

m = MetaData()
t = Table("t", m, Column("x", Integer))
uq = UniqueConstraint(
    t.c.x,
    name="this_is_too_long_of_a_name_for_any_database_backend_even_postgresql",
)

print(AddConstraint(uq).compile(dialect=postgresql.dialect()))
```

다음과 같이 출력됩니다:

```text
sqlalchemy.exc.IdentifierError: Identifier
'this_is_too_long_of_a_name_for_any_database_backend_even_postgresql'
exceeds maximum length of 63 characters
```

이 예외를 발생시킴으로써, 데이터베이스 백엔드에서 잘린 결과 나중에 데이터베이스 마이그레이션과 호환되지 않는 비결정적 제약 조건 이름이 만들어지는 것을 방지합니다.

위의 식별자에 SQLAlchemy 측 잘라내기 규칙을 적용하려면 [`conv()`](../core/constraints.md#sqlalchemy.schema.conv "sqlalchemy.schema.conv") 구문을 사용하세요:

```python
uq = UniqueConstraint(
    t.c.x,
    name=conv("this_is_too_long_of_a_name_for_any_database_backend_even_postgresql"),
)
```

그러면 다시 다음과 같이 결정론적으로 잘린 SQL이 출력됩니다:

```sql
ALTER TABLE t ADD CONSTRAINT this_is_too_long_of_a_name_for_any_database_backend_eve_ac05 UNIQUE (x)
```

현재로서는 데이터베이스 측에서 잘라내도록 이름을 그대로 통과시키는 옵션이 없습니다. 이는 이미 얼마 전부터 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 이름에 적용되던 방식이며, 문제가 제기되지 않았습니다.

이 변경은 다른 두 가지 문제도 고칩니다. 하나는 `column_0_key` 토큰이 문서화되어 있었음에도 사용할 수 없던 문제이고, 다른 하나는 `referred_column_0_name` 토큰이 열의 두 값이 서로 다를 때 의도치 않게 `.name`이 아닌 `.key`를 렌더링하던 문제입니다.

더 보기

[제약 조건 명명 규칙 구성하기](../core/constraints.md#constraint-naming-conventions)

[`MetaData.naming_convention`](../core/metadata.md#sqlalchemy.schema.MetaData.params.naming_convention "sqlalchemy.schema.MetaData")

[#3989](https://www.sqlalchemy.org/trac/ticket/3989)

### SQL 함수에 대한 이항 비교 해석

이 개선은 Core 수준에서 구현되었지만 주로 ORM에 적용됩니다.

이제 두 요소를 비교하는 SQL 함수를 ORM [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에서 사용하기 적합한 “비교” 객체로 사용할 수 있습니다. 먼저 평소처럼 [`func`](../core/sqlelement.md#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func") 팩토리를 사용하여 함수를 만든 다음, 함수가 완성되면 [`FunctionElement.as_comparison()`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement.as_comparison "sqlalchemy.sql.functions.FunctionElement.as_comparison") 수정자를 호출하여 “왼쪽”과 “오른쪽”이 있는 [`BinaryExpression`](../core/sqlelement.md#sqlalchemy.sql.expression.BinaryExpression "sqlalchemy.sql.expression.BinaryExpression")을 생성합니다:

```python
class Venue(Base):
    __tablename__ = "venue"
    id = Column(Integer, primary_key=True)
    name = Column(String)

    descendants = relationship(
        "Venue",
        primaryjoin=func.instr(remote(foreign(name)), name + "/").as_comparison(1, 2)
        == 1,
        viewonly=True,
        order_by=name,
    )
```

위에서 “descendants” 관계의 [`relationship.primaryjoin`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.primaryjoin "sqlalchemy.orm.relationship")은 `instr()`에 전달된 첫 번째와 두 번째 인수를 바탕으로 “왼쪽”과 “오른쪽” 표현식을 생성합니다. 이로써 ORM lazyload 같은 기능이 다음과 같은 SQL을 생성할 수 있습니다:

```sql
SELECT venue.id AS venue_id, venue.name AS venue_name
FROM venue
WHERE instr(venue.name, (? || ?)) = ? ORDER BY venue.name
('parent1', '/', 1)
```

그리고 다음과 같은 joinedload가:

```python
v1 = (
    s.query(Venue)
    .filter_by(name="parent1")
    .options(joinedload(Venue.descendants))
    .one()
)
```

다음과 같이 작동합니다:

```sql
SELECT venue.id AS venue_id, venue.name AS venue_name,
  venue_1.id AS venue_1_id, venue_1.name AS venue_1_name
FROM venue LEFT OUTER JOIN venue AS venue_1
  ON instr(venue_1.name, (venue.name || ?)) = ?
WHERE venue.name = ? ORDER BY venue_1.name
('/', 1, 'parent1')
```

이 기능은 관계의 조인 조건에서 기하 함수를 사용하는 것과 같은 상황, 또는 SQL 조인의 ON 절이 SQL 함수로 표현되는 모든 경우에 도움이 될 것으로 기대됩니다.

[#3831](https://www.sqlalchemy.org/trac/ticket/3831)

### 이제 expanding IN 기능이 빈 리스트를 지원함

버전 1.2의 [늦게 확장되는 IN 매개변수 집합으로 캐시된 문에서 IN 표현식 허용](migration_12.md#change-3953)에서 도입된 “expanding IN” 기능은 이제 [`ColumnOperators.in_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_") 연산자에 전달된 빈 리스트를 지원합니다. 빈 리스트에 대한 구현은 PostgreSQL의 “SELECT CAST(NULL AS INTEGER) WHERE 1!=1”, MySQL의 “SELECT 1 FROM (SELECT 1) as _empty_set WHERE 1!=1”처럼 대상 백엔드에 맞는 “빈 집합” 표현식을 생성합니다:

```python
>>> from sqlalchemy import create_engine
>>> from sqlalchemy import select, literal_column, bindparam
>>> e = create_engine("postgresql://scott:tiger@localhost/test", echo=True)
>>> with e.connect() as conn:
...     conn.execute(
...         select([literal_column("1")]).where(
...             literal_column("1").in_(bindparam("q", expanding=True))
...         ),
...         q=[],
...     )
{exexsql}SELECT 1 WHERE 1 IN (SELECT CAST(NULL AS INTEGER) WHERE 1!=1)
```

이 기능은 튜플 중심 IN 문에서도 작동합니다. 이때 “empty IN” 표현식은 튜플 안에 주어진 요소를 지원하도록 확장됩니다. 예를 들어 PostgreSQL에서는 다음과 같습니다:

```python
>>> from sqlalchemy import create_engine
>>> from sqlalchemy import select, literal_column, tuple_, bindparam
>>> e = create_engine("postgresql://scott:tiger@localhost/test", echo=True)
>>> with e.connect() as conn:
...     conn.execute(
...         select([literal_column("1")]).where(
...             tuple_(50, "somestring").in_(bindparam("q", expanding=True))
...         ),
...         q=[],
...     )
{exexsql}SELECT 1 WHERE (%(param_1)s, %(param_2)s)
IN (SELECT CAST(NULL AS INTEGER), CAST(NULL AS VARCHAR) WHERE 1!=1)
```

[#4271](https://www.sqlalchemy.org/trac/ticket/4271)

### TypeEngine 메서드 bind_expression, column_expression이 Variant, 타입별 타입에서 작동함

이제 [`TypeEngine.bind_expression()`](../core/type_api.md#sqlalchemy.types.TypeEngine.bind_expression "sqlalchemy.types.TypeEngine.bind_expression") 및 [`TypeEngine.column_expression()`](../core/type_api.md#sqlalchemy.types.TypeEngine.column_expression "sqlalchemy.types.TypeEngine.column_expression") 메서드는 특정 데이터 타입의 “impl”에 존재할 때 작동하므로, 방언뿐만 아니라 [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 및 [`Variant`](../core/type_api.md#sqlalchemy.types.Variant "sqlalchemy.types.Variant") 사용 사례에서도 이 메서드들을 사용할 수 있습니다.

다음 예제는 [`LargeBinary`](../core/type_basics.md#sqlalchemy.types.LargeBinary "sqlalchemy.types.LargeBinary")에 SQL 시점의 변환 함수를 적용하는 [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")를 보여 줍니다. 이 타입이 [`Variant`](../core/type_api.md#sqlalchemy.types.Variant "sqlalchemy.types.Variant")의 컨텍스트에서 작동하려면 컴파일러가 이 메서드들을 찾기 위해 variant 표현식의 “impl”을 파고들어야 합니다:

```python
from sqlalchemy import TypeDecorator, LargeBinary, func

class CompressedLargeBinary(TypeDecorator):
    impl = LargeBinary

    def bind_expression(self, bindvalue):
        return func.compress(bindvalue, type_=self)

    def column_expression(self, col):
        return func.uncompress(col, type_=self)

MyLargeBinary = LargeBinary().with_variant(CompressedLargeBinary(), "sqlite")
```

위의 표현식은 SQLite에서 사용될 때만 SQL 안에 함수를 렌더링합니다:

```python
from sqlalchemy import select, column
from sqlalchemy.dialects import sqlite

print(select([column("x", CompressedLargeBinary)]).compile(dialect=sqlite.dialect()))
```

다음과 같이 렌더링됩니다.

```sql
SELECT uncompress(x) AS x
```

이 변경에는 방언이 방언 수준의 구현 타입에 [`TypeEngine.bind_expression()`](../core/type_api.md#sqlalchemy.types.TypeEngine.bind_expression "sqlalchemy.types.TypeEngine.bind_expression") 및 [`TypeEngine.column_expression()`](../core/type_api.md#sqlalchemy.types.TypeEngine.column_expression "sqlalchemy.types.TypeEngine.column_expression")을 구현할 수 있고, 이제 거기에서 사용된다는 점도 포함됩니다. 특히 이는 MySQL의 새로운 “binary prefix” 요구 사항과 MySQL의 decimal 바인드 값 캐스팅에 사용될 것입니다.

[#3981](https://www.sqlalchemy.org/trac/ticket/3981)

### QueuePool의 새로운 후입선출 전략

[`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")이 보통 사용하는 연결 풀은 [`QueuePool`](../core/pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")이라고 합니다. 이 풀은 사용 대기 중인 데이터베이스 연결을 저장하기 위해 Python의 내장 `Queue` 클래스와 동등한 객체를 사용합니다. `Queue`는 선입선출 동작을 하며, 이는 풀에 지속적으로 있는 데이터베이스 연결을 라운드 로빈 방식으로 사용하기 위한 것입니다. 그러나 이 방식의 잠재적인 단점은 풀의 사용률이 낮을 때 각 연결이 차례로 재사용되어, 사용되지 않는 연결을 줄이려는 서버 측 타임아웃 전략이 이 연결들을 종료하지 못한다는 것입니다. 이 사용 사례에 맞추기 위해 새 플래그 [`create_engine.pool_use_lifo`](../core/engines.md#sqlalchemy.create_engine.params.pool_use_lifo "sqlalchemy.create_engine")가 추가되었습니다. 이 플래그는 `Queue`의 `.get()` 메서드를 뒤집어 연결을 큐의 끝이 아니라 처음에서 꺼내게 하여, 사실상 “큐”를 “스택”으로 바꿉니다(`StackPool`이라는 완전히 새로운 풀을 추가하는 것도 고려했지만 너무 장황했습니다).

더 보기

[FIFO와 LIFO 사용하기](../core/pooling.md#pool-use-lifo)

## 주요 변경 사항 - Core

### 문자열 SQL 조각을 text()로 강제 변환하는 동작이 완전히 제거됨

버전 1.0에서 처음 추가되어 [전체 SQL 조각을 text()로 강제 변환할 때 발생하는 경고](migration_10.md#migration-2992)에 설명된 경고가 이제 예외로 바뀌었습니다. [`Query.filter()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.filter "sqlalchemy.orm.Query.filter")와 [`Select.order_by()`](../core/selectable.md#sqlalchemy.sql.expression.Select.order_by "sqlalchemy.sql.expression.Select.order_by") 같은 메서드에 전달된 문자열 조각이 자동으로 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구문으로 강제 변환되는 것에 대해, 경고를 내보냈음에도 계속 우려가 제기되었습니다. [`Select.order_by()`](../core/selectable.md#sqlalchemy.sql.expression.Select.order_by "sqlalchemy.sql.expression.Select.order_by"), [`Query.order_by()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.order_by "sqlalchemy.orm.Query.order_by"), [`Select.group_by()`](../core/selectable.md#sqlalchemy.sql.expression.Select.group_by "sqlalchemy.sql.expression.Select.group_by"), [`Query.group_by()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.group_by "sqlalchemy.orm.Query.group_by")의 경우 문자열 레이블이나 열 이름은 여전히 해당 표현식 구문으로 해석됩니다. 그러나 해석에 실패하면 [`CompileError`](../core/exceptions.md#sqlalchemy.exc.CompileError "sqlalchemy.exc.CompileError")를 발생시켜 원시 SQL 텍스트가 직접 렌더링되는 것을 방지합니다.

[#4481](https://www.sqlalchemy.org/trac/ticket/4481)

### “threadlocal” 엔진 전략 사용 중단

“threadlocal 엔진 전략”은 “모든 것을 threadlocal로”라고 요약할 수 있는 SQLAlchemy 0.1의 표준 작동 방식에 부족함이 있다고 판명된 문제에 대한 해결책으로 SQLAlchemy 0.2 무렵에 추가되었습니다. 돌이켜 보면, 모든 면에서 “알파”였던 SQLAlchemy의 첫 릴리스 무렵에 이미 너무 많은 사용자가 기존 API에 정착하여 이를 단순히 변경할 수 없다는 우려가 있었다는 것은 꽤 터무니없어 보입니다.

SQLAlchemy의 원래 사용 모델은 다음과 같았습니다:

```python
engine.begin()

table.insert().execute(parameters)
result = table.select().execute()

table.update().execute(parameters)

engine.commit()
```

몇 달 동안 실제로 사용해 본 결과, “연결”이나 “트랜잭션”이 숨겨진 구현 세부 사항인 척하는 것은 좋지 않은 생각임이 분명해졌습니다. 특히 한 번에 둘 이상의 데이터베이스 연결을 다루어야 하는 순간에 그러했습니다. 그래서 오늘날 보는 사용 패러다임이 도입되었습니다. 다만 당시 Python에는 컨텍스트 관리자가 아직 존재하지 않았으므로 이는 빠져 있었습니다:

```python
conn = engine.connect()
try:
    trans = conn.begin()

    conn.execute(table.insert(), parameters)
    result = conn.execute(table.select())

    conn.execute(table.update(), parameters)

    trans.commit()
except:
    trans.rollback()
    raise
finally:
    conn.close()
```

위의 패러다임은 사람들에게 필요한 것이었지만 (컨텍스트 관리자가 없어서) 여전히 다소 장황했기 때문에, 이전 작업 방식도 함께 유지되었고 이것이 threadlocal 엔진 전략이 되었습니다.

오늘날 컨텍스트 관리자 덕분에 Core로 작업하는 것은 훨씬 더 간결하며, 원래 패턴보다도 더 간결합니다:

```python
with engine.begin() as conn:
    conn.execute(table.insert(), parameters)
    result = conn.execute(table.select())

    conn.execute(table.update(), parameters)
```

이 시점에서 여전히 “threadlocal” 스타일에 의존하는 나머지 코드는 이 사용 중단을 통해 현대화하도록 권장됩니다. 이 기능은 SQLAlchemy의 다음 주요 시리즈, 예를 들어 1.4까지는 완전히 제거되어야 합니다. 연결 풀 매개변수 [`Pool.use_threadlocal`](../core/pooling.md#sqlalchemy.pool.Pool.params.use_threadlocal "sqlalchemy.pool.Pool")도 대부분의 경우 실제로 아무 효과가 없으므로 사용 중단되었으며, `Engine.contextual_connect()` 메서드도 마찬가지입니다. 이 메서드는 threadlocal 엔진을 사용하는 경우를 제외하면 보통 [`Engine.connect()`](../core/connections.md#sqlalchemy.engine.Engine.connect "sqlalchemy.engine.Engine.connect") 메서드와 같은 의미입니다.

[#4393](https://www.sqlalchemy.org/trac/ticket/4393)

### convert_unicode 매개변수 사용 중단

[`String.convert_unicode`](../core/type_basics.md#sqlalchemy.types.String.params.convert_unicode "sqlalchemy.types.String") 및 [`create_engine.convert_unicode`](../core/engines.md#sqlalchemy.create_engine.params.convert_unicode "sqlalchemy.create_engine") 매개변수가 사용 중단되었습니다. 이 매개변수들의 목적은 Python 2에서 들어오는 Python 유니코드 객체를 데이터베이스에 전달하기 전에 바이트 문자열로 인코딩하도록 보장하고, 데이터베이스에서 오는 바이트 문자열을 다시 Python 유니코드 객체로 변환할 것으로 예상하도록 SQLAlchemy에 지시하는 것이었습니다. Python 3 이전 시대에는 이를 제대로 처리하는 것이 엄청나게 힘든 일이었습니다. 거의 모든 Python DBAPI에서 유니코드 지원이 기본적으로 활성화되어 있지 않았고, 대부분은 제공하는 유니코드 확장에 큰 문제가 있었기 때문입니다. 결국 SQLAlchemy는 C 확장을 추가했으며, 이 확장의 주된 목적 중 하나는 결과 집합 내의 유니코드 디코딩 과정을 빠르게 하는 것이었습니다.

Python 3가 도입되면서 DBAPI들은 유니코드를 더 완전하게, 그리고 더 중요하게는 기본적으로 지원하기 시작했습니다. 그러나 특정 DBAPI가 결과에서 유니코드 데이터를 반환하거나 반환하지 않는 조건, 그리고 Python 유니코드 값을 매개변수로 받는 조건은 여전히 매우 복잡했습니다. 이것이 “convert_unicode” 플래그가 쓸모없어지는 시작이었습니다. 필요한 곳에서만 인코딩/디코딩이 이루어지고 필요하지 않은 곳에서는 이루어지지 않도록 보장하는 수단으로 더 이상 충분하지 않았기 때문입니다. 대신 방언이 “convert_unicode”를 자동으로 감지하기 시작했습니다. 그 일부는 엔진이 처음 연결할 때 내보내는 “SELECT ‘test plain returns’” 및 “SELECT ‘test_unicode_returns’” SQL에서 볼 수 있습니다. 방언은 현재 설정과 백엔드 데이터베이스 연결을 사용하는 현재 DBAPI가 기본적으로 유니코드를 반환하는지 여부를 테스트합니다.

최종 결과로 최종 사용자가 “convert_unicode” 플래그를 사용하는 것은 더 이상 어떤 상황에서도 필요하지 않아야 하며, 만약 필요하다면 SQLAlchemy 프로젝트는 그 경우가 무엇이고 왜 그런지 알아야 합니다. 현재 이 플래그를 사용하지 않고도 모든 주요 데이터베이스에서 수백 개의 유니코드 왕복 테스트가 통과합니다. 따라서 레거시 데이터베이스의 잘못 인코딩된 데이터에 접근하는 것처럼 사용 사례가 아니라고도 볼 수 있는 경우를 제외하면 더 이상 필요하지 않다는 확신이 상당히 높습니다. 그런 경우에는 사용자 정의 타입을 사용하는 편이 더 적합합니다.

[#4393](https://www.sqlalchemy.org/trac/ticket/4393)

## 방언 개선 및 변경 - PostgreSQL

### PostgreSQL 파티션 테이블에 대한 기본 리플렉션 지원 추가

SQLAlchemy는 버전 1.2.6에서 추가된 `postgresql_partition_by` 플래그를 사용하여 PostgreSQL CREATE TABLE 문 안에 “PARTITION BY” 시퀀스를 렌더링할 수 있습니다. 그러나 지금까지 사용된 리플렉션 쿼리에는 `'p'` 타입이 포함되지 않았습니다.

다음과 같은 스키마가 있다고 가정합니다:

```python
dv = Table(
    "data_values",
    metadata_obj,
    Column("modulus", Integer, nullable=False),
    Column("data", String(30)),
    postgresql_partition_by="range(modulus)",
)

sa.event.listen(
    dv,
    "after_create",
    sa.DDL(
        "CREATE TABLE data_values_4_10 PARTITION OF data_values "
        "FOR VALUES FROM (4) TO (10)"
    ),
)
```

두 테이블 이름 `'data_values'`와 `'data_values_4_10'`이 [`Inspector.get_table_names()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_table_names "sqlalchemy.engine.reflection.Inspector.get_table_names")에서 반환되고, 추가로 `Inspector.get_columns('data_values')`와 `Inspector.get_columns('data_values_4_10')`에서 열이 반환됩니다. 이는 이러한 테이블에 `Table(..., autoload=True)`를 사용하는 경우에도 적용됩니다.

[#4237](https://www.sqlalchemy.org/trac/ticket/4237)

## 방언 개선 및 변경 - MySQL

### 이제 pre-ping에 프로토콜 수준 핑을 사용함

mysqlclient, python-mysql, PyMySQL, mysql-connector-python을 포함한 MySQL 방언은 이제 [연결 끊김 처리 - 비관적](../core/pooling.md#pool-disconnects-pessimistic)에 설명된 풀 pre-ping 기능에 `connection.ping()` 메서드를 사용합니다. 이는 연결에서 “SELECT 1”을 내보내던 이전 방식보다 훨씬 가벼운 핑입니다.

### ON DUPLICATE KEY UPDATE 내의 매개변수 순서 제어

이제 2-튜플의 리스트를 전달하여 `ON DUPLICATE KEY UPDATE` 절의 UPDATE 매개변수 순서를 명시적으로 지정할 수 있습니다:

```python
from sqlalchemy.dialects.mysql import insert

insert_stmt = insert(my_table).values(id="some_existing_id", data="inserted value")

on_duplicate_key_stmt = insert_stmt.on_duplicate_key_update(
    [
        ("data", "some data"),
        ("updated_at", func.current_timestamp()),
    ],
)
```

더 보기

[INSERT…ON DUPLICATE KEY UPDATE(업서트)](../dialects/mysql.md#mysql-insert-on-duplicate-key-update)

## 방언 개선 및 변경 - SQLite

### SQLite JSON 지원 추가

[`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 기본 데이터 타입을 대신하여 SQLite의 json 멤버 접근 함수를 구현하는 새 데이터 타입 [`JSON`](../dialects/sqlite.md#sqlalchemy.dialects.sqlite.JSON "sqlalchemy.dialects.sqlite.JSON")이 추가되었습니다. 이 구현은 기본적인 JSON 지원을 제공하기 위해 SQLite `JSON_EXTRACT` 및 `JSON_QUOTE` 함수를 사용합니다.

데이터베이스에 렌더링되는 데이터 타입 자체의 이름은 “JSON”이라는 점에 유의하세요. 이렇게 하면 “numeric” 친화도를 가진 SQLite 데이터 타입이 생성되며, 하나의 정수 값으로 구성된 JSON 값의 경우를 제외하면 보통은 문제가 되지 않습니다. 그럼에도 <https://www.sqlite.org/json1.html> 에 있는 SQLite 자체 문서의 예제를 따라, 친숙함을 위해 JSON이라는 이름을 사용합니다.

[#3850](https://www.sqlalchemy.org/trac/ticket/3850)

### 제약 조건에서 SQLite ON CONFLICT 지원 추가

SQLite는 독립된 제약 조건과 NOT NULL 같은 일부 열 인라인 제약 조건에 지정할 수 있는 비표준 ON CONFLICT 절을 지원합니다. [`UniqueConstraint`](../core/constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint") 같은 객체에 추가된 `sqlite_on_conflict` 키워드와 몇 가지 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 전용 변형을 통해 이러한 절에 대한 지원이 추가되었습니다:

```python
some_table = Table(
    "some_table",
    metadata_obj,
    Column("id", Integer, primary_key=True, sqlite_on_conflict_primary_key="FAIL"),
    Column("data", Integer),
    UniqueConstraint("id", "data", sqlite_on_conflict="IGNORE"),
)
```

위 테이블은 CREATE TABLE 문에서 다음과 같이 렌더링됩니다:

```sql
CREATE TABLE some_table (
    id INTEGER NOT NULL,
    data INTEGER,
    PRIMARY KEY (id) ON CONFLICT FAIL,
    UNIQUE (id, data) ON CONFLICT IGNORE
)
```

더 보기

[제약 조건에 대한 ON CONFLICT 지원](../dialects/sqlite.md#sqlite-on-conflict-ddl)

[#4360](https://www.sqlalchemy.org/trac/ticket/4360)

## 방언 개선 및 변경 - Oracle

### 일반 유니코드에 대해 national 문자 데이터 타입의 비중을 낮추고 옵션으로 다시 활성화 가능

이제 Oracle에서 [`Unicode`](../core/type_basics.md#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode") 및 [`UnicodeText`](../core/type_basics.md#sqlalchemy.types.UnicodeText "sqlalchemy.types.UnicodeText") 데이터 타입은 기본적으로 `NVARCHAR2` 및 `NCLOB`(다른 말로 “national” 문자 집합 타입)이 아니라 `VARCHAR2` 및 `CLOB` 데이터 타입에 대응합니다. 이는 `CREATE TABLE` 문에서 렌더링되는 방식, 그리고 [`Unicode`](../core/type_basics.md#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode") 또는 [`UnicodeText`](../core/type_basics.md#sqlalchemy.types.UnicodeText "sqlalchemy.types.UnicodeText")를 사용하는 바인드 매개변수가 쓰일 때 `setinputsizes()`에 타입 객체가 전달되지 않는 것 같은 동작에서 나타납니다. cx_Oracle은 문자열 값을 네이티브로 처리합니다. 이 변경은 Oracle의 “national” 데이터 타입이 대체로 폐기되었으며 성능이 좋지 않다는 cx_Oracle 유지 관리자의 조언에 기반합니다. 이 타입들은 `trunc()` 같은 함수의 형식 지정자에 적용될 때처럼 일부 상황에서 방해가 되기도 합니다.

`NVARCHAR2` 및 관련 타입이 필요할 수 있는 유일한 경우는 유니코드 호환 문자 집합을 사용하지 않는 데이터베이스입니다. 이 경우 `use_nchar_for_unicode` 플래그를 [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")에 전달하여 이전 동작을 다시 활성화할 수 있습니다.

언제나처럼 [`NVARCHAR2`](../dialects/oracle.md#sqlalchemy.dialects.oracle.NVARCHAR2 "sqlalchemy.dialects.oracle.NVARCHAR2") 및 [`NCLOB`](../dialects/oracle.md#sqlalchemy.dialects.oracle.NCLOB "sqlalchemy.dialects.oracle.NCLOB") 데이터 타입을 명시적으로 사용하면 DDL 내에서, 그리고 cx_Oracle의 `setinputsizes()`로 바인드 매개변수를 처리할 때를 포함하여 계속 `NVARCHAR2` 및 `NCLOB`를 사용합니다.

읽기 측에서는 Python 3에서의 cx_Oracle 동작과 일치하도록 Python 2에서의 자동 유니코드 변환을 CHAR/VARCHAR/CLOB 결과 행에 추가했습니다. 이전에 cx_Oracle 방언이 Python 2에서 이 동작으로 겪었던 성능 저하를 완화하기 위해, Python 2에서는 (C 확장이 빌드된 경우) 성능이 매우 뛰어난 SQLAlchemy의 네이티브 유니코드 핸들러를 사용합니다. 자동 유니코드 강제 변환은 `coerce_to_unicode` 플래그를 False로 설정하여 비활성화할 수 있습니다. 이 플래그는 이제 기본값이 True이며, 명시적으로 [`Unicode`](../core/type_basics.md#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode") 또는 Oracle의 NVARCHAR2/NCHAR/NCLOB 데이터 타입에 해당하지 않는, 결과 집합에서 반환되는 모든 문자열 데이터에 적용됩니다.

[#4242](https://www.sqlalchemy.org/trac/ticket/4242)

### cx_Oracle 연결 인수 현대화, 사용 중단된 매개변수 제거

cx_oracle 방언과 URL 문자열이 받는 매개변수에 대한 일련의 현대화는 다음과 같습니다:

- 사용 중단된 매개변수 `auto_setinputsizes`, `allow_twophase`, `exclude_setinputsizes`가 제거되었습니다.
- SQLAlchemy 방언에서 항상 기본값이 True였던 `threaded` 매개변수의 값은 더 이상 기본적으로 생성되지 않습니다. SQLAlchemy [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체 자체가 스레드 안전한 것으로 간주되지 않으므로 이 플래그를 전달할 필요가 없습니다.
- `threaded`를 [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine") 자체에 전달하는 것은 사용 중단되었습니다. `threaded` 값을 `True`로 설정하려면 [`create_engine.connect_args`](../core/engines.md#sqlalchemy.create_engine.params.connect_args "sqlalchemy.create_engine") 딕셔너리에 전달하거나 쿼리 문자열을 사용하세요. 예: `oracle+cx_oracle://...?threaded=true`.
- URL 쿼리 문자열에 전달되었지만 달리 특별하게 소비되지 않는 모든 매개변수는 이제 cx_Oracle.connect() 함수에 전달됩니다. 이 중 `mode`, `purity`, `events`, `threaded`를 포함한 일부는 cx_Oracle 상수나 불리언으로 강제 변환되기도 합니다.
- 이전과 마찬가지로 모든 cx_Oracle `.connect()` 인수는 [`create_engine.connect_args`](../core/engines.md#sqlalchemy.create_engine.params.connect_args "sqlalchemy.create_engine") 딕셔너리를 통해 받으며, 이에 관한 문서가 정확하지 않았습니다.

[#4369](https://www.sqlalchemy.org/trac/ticket/4369)

## 방언 개선 및 변경 - SQL Server

### pyodbc fast_executemany 지원

Microsoft ODBC 드라이버를 사용할 때 이용할 수 있는, Pyodbc에 최근 추가된 “fast_executemany” 모드가 이제 pyodbc / mssql 방언의 옵션으로 제공됩니다. [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")을 통해 전달하세요:

```python
engine = create_engine(
    "mssql+pyodbc://scott:tiger@mssql2017:1433/test?driver=ODBC+Driver+13+for+SQL+Server",
    fast_executemany=True,
)
```

더 보기

[빠른 executemany 모드](../dialects/mssql.md#mssql-pyodbc-fastexecutemany)

[#4158](https://www.sqlalchemy.org/trac/ticket/4158)

### IDENTITY의 start와 increment에 영향을 주는 새 매개변수, Sequence 사용 중단

SQL Server 2012부터 SQL Server는 실제 `CREATE SEQUENCE` 문법으로 시퀀스를 지원합니다. [#4235](https://www.sqlalchemy.org/trac/ticket/4235)에서 SQLAlchemy는 다른 방언과 같은 방식으로 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")를 사용하는 지원을 추가할 것입니다. 그러나 현재 SQL Server에서는 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")가 기본 키 열의 `IDENTITY` 지정에 대한 “start”와 “increment” 매개변수에 영향을 주기 위한 용도로 특별히 전용되어 있습니다. 일반 시퀀스도 사용할 수 있게 하는 방향으로 전환하기 위해, 1.3 시리즈 전체에서 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")를 사용하면 사용 중단 경고를 내보냅니다. “start”와 “increment”에 영향을 주려면 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에서 새로운 `mssql_identity_start` 및 `mssql_identity_increment` 매개변수를 사용하세요:

```python
test = Table(
    "test",
    metadata_obj,
    Column(
        "id",
        Integer,
        primary_key=True,
        mssql_identity_start=100,
        mssql_identity_increment=10,
    ),
    Column("name", String(20)),
)
```

거의 사용되지 않지만 유효한 SQL Server 사용 사례인, 기본 키가 아닌 열에 `IDENTITY`를 내보내려면 [`Column.autoincrement`](../core/metadata.md#sqlalchemy.schema.Column.params.autoincrement "sqlalchemy.schema.Column") 플래그를 사용하여 대상 열에는 `True`로, 정수 기본 키 열에는 `False`로 설정하세요:

```python
test = Table(
    "test",
    metadata_obj,
    Column("id", Integer, primary_key=True, autoincrement=False),
    Column("number", Integer, autoincrement=True),
)
```

더 보기

[자동 증가 동작 / IDENTITY 열](../dialects/mssql.md#mssql-identity)

[#4362](https://www.sqlalchemy.org/trac/ticket/4362)

[#4235](https://www.sqlalchemy.org/trac/ticket/4235)

## StatementError 형식 변경(줄바꿈 및 %s)

`StatementError`의 문자열 표현에 두 가지 변경이 도입되었습니다. 문자열 표현의 “detail”과 “SQL” 부분은 이제 줄바꿈으로 구분되며, 원래 SQL 문에 있던 줄바꿈이 유지됩니다. 목표는 로깅을 위해 원래 오류 메시지를 한 줄로 유지하면서 가독성을 개선하는 것입니다.

즉, 이전에는 다음과 같이 보이던 오류 메시지가:

```text
sqlalchemy.exc.StatementError: (sqlalchemy.exc.InvalidRequestError) A value is
required for bind parameter 'id' [SQL: 'select * from reviews\nwhere id = ?']
(Background on this error at: https://sqlalche.me/e/cd3x)
```

이제 다음과 같이 보입니다:

```text
sqlalchemy.exc.StatementError: (sqlalchemy.exc.InvalidRequestError) A value is required for bind parameter 'id'
[SQL: select * from reviews
where id = ?]
(Background on this error at: https://sqlalche.me/e/cd3x)
```

이 변경의 주된 영향은 소비하는 측에서 더 이상 완전한 예외 메시지가 한 줄에 있다고 가정할 수 없다는 것입니다. 그러나 DBAPI 드라이버나 SQLAlchemy 내부에서 생성된 원래 “오류” 부분은 여전히 첫 번째 줄에 있습니다.

[#4500](https://www.sqlalchemy.org/trac/ticket/4500)
