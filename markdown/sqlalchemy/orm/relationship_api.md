<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/relationship_api.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 관계 API

| 객체 이름 | 설명 |
| --- | --- |
| [backref](#sqlalchemy.orm.backref)(name, **kwargs) | [`relationship.backref`](#sqlalchemy.orm.relationship.params.backref "sqlalchemy.orm.relationship") 매개변수를 사용할 때, 새 [`relationship()`](#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")이 생성될 때 사용할 특정 매개변수를 제공합니다. |
| [dynamic_loader](#sqlalchemy.orm.dynamic_loader)([argument], **kw) | 동적으로 로딩하는 매퍼 프로퍼티를 생성합니다. |
| [foreign](#sqlalchemy.orm.foreign)(expr) | primaryjoin 표현식의 일부에 ‘foreign’ 애너테이션을 지정합니다. |
| [relationship](#sqlalchemy.orm.relationship)([argument, secondary], *, [uselist, collection_class, primaryjoin, secondaryjoin, back_populates, order_by, backref, overlaps, post_update, cascade, viewonly, init, repr, default, default_factory, compare, kw_only, hash, lazy, passive_deletes, passive_updates, active_history, enable_typechecks, foreign_keys, remote_side, join_depth, comparator_factory, single_parent, innerjoin, distinct_target_key, load_on_pending, query_class, info, omit_join, sync_backref, dataclass_metadata], **kw) | 두 매핑된 클래스 사이의 관계를 제공합니다. |
| [remote](#sqlalchemy.orm.remote)(expr) | primaryjoin 표현식의 일부에 ‘remote’ 애너테이션을 지정합니다. |

***function* sqlalchemy.orm.relationship(*argument: _RelationshipArgumentType[Any] | None = None*, *secondary: _RelationshipSecondaryArgument | None = None*, *, *uselist: bool | None = None*, *collection_class: Type[Collection[Any]] | Callable[[], Collection[Any]] | None = None*, *primaryjoin: _RelationshipJoinConditionArgument | None = None*, *secondaryjoin: _RelationshipJoinConditionArgument | None = None*, *back_populates: _RelationshipBackPopulatesArgument | None = None*, *order_by: _ORMOrderByArgument = False*, *backref: ORMBackrefArgument | None = None*, *overlaps: str | None = None*, *post_update: bool = False*, *cascade: str = 'save-update, merge'*, *viewonly: bool = False*, *init: _NoArg | bool = _NoArg.NO_ARG*, *repr: _NoArg | bool = _NoArg.NO_ARG*, *default: _NoArg | _T = _NoArg.NO_ARG*, *default_factory: _NoArg | Callable[[], _T] = _NoArg.NO_ARG*, *compare: _NoArg | bool = _NoArg.NO_ARG*, *kw_only: _NoArg | bool = _NoArg.NO_ARG*, *hash: _NoArg | bool | None = _NoArg.NO_ARG*, *lazy: _LazyLoadArgumentType = 'select'*, *passive_deletes: Literal['all'] | bool = False*, *passive_updates: bool = True*, *active_history: bool = False*, *enable_typechecks: bool = True*, *foreign_keys: _ORMColCollectionArgument | None = None*, *remote_side: _ORMColCollectionArgument | None = None*, *join_depth: int | None = None*, *comparator_factory: Type[[RelationshipProperty.Comparator](internals.md#sqlalchemy.orm.RelationshipProperty.Comparator "sqlalchemy.orm.RelationshipProperty.Comparator")[Any]] | None = None*, *single_parent: bool = False*, *innerjoin: bool = False*, *distinct_target_key: bool | None = None*, *load_on_pending: bool = False*, *query_class: Type[[Query](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")[Any]] | None = None*, *info: _InfoType | None = None*, *omit_join: Literal[None, False] = None*, *sync_backref: bool | None = None*, *dataclass_metadata: _NoArg | Mapping[Any, Any] | None = _NoArg.NO_ARG*, *kw: Any*) → _RelationshipDeclared[Any]**
  두 매핑된 클래스 사이의 관계를 제공합니다.

  이는 부모-자식 또는 연관 테이블 관계에 대응합니다. 생성되는 클래스는 [`Relationship`](internals.md#sqlalchemy.orm.Relationship "sqlalchemy.orm.Relationship")의 인스턴스입니다.

  더 보기

  [ORM 관련 객체로 작업하기](../tutorial/orm_related_objects.md#tutorial-orm-related-objects) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)의 [`relationship()`](#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 튜토리얼 소개

  [관계 구성](relationships.md#relationship-config-toplevel) - 서술형 문서

  **매개변수:**
    - **argument** –

      이 매개변수는 관련될 클래스를 참조합니다. 대상 클래스 자체에 대한 직접 참조, 대상 클래스의 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 인스턴스, 호출하면 클래스 또는 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")에 대한 참조를 반환하는 Python 콜러블/람다, 그리고 클래스를 찾기 위해 사용 중인 [`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")에서 해석되는 클래스의 문자열 이름을 포함한 여러 형태를 받습니다. 예를 들면 다음과 같습니다:

      ```python
      class SomeClass(Base):
          # ...

          related = relationship("RelatedClass")
      ```

      [`relationship.argument`](#sqlalchemy.orm.relationship.params.argument "sqlalchemy.orm.relationship")는 [`relationship()`](#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소에서 완전히 생략하고 대신 왼쪽의 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 어노테이션 안에 둘 수도 있습니다. 관계가 컬렉션이어야 하면 어노테이션에 Python 컬렉션 타입이 포함되어야 합니다. 예를 들면 다음과 같습니다:

      ```python
      class SomeClass(Base):
          # ...

          related_items: Mapped[List["RelatedItem"]] = relationship()
      ```

      또는 다대일이나 일대일 관계의 경우 다음과 같습니다:

      ```python
      class SomeClass(Base):
          # ...

          related_item: Mapped["RelatedItem"] = relationship()
      ```

      더 보기

      [선언적 방식으로 매핑된 프로퍼티 정의하기](declarative_config.md#orm-declarative-properties) - 선언형을 사용할 때의 관계 구성에 관한 추가 세부 사항.
    - **secondary** –

      다대다 관계에서 중간 테이블을 지정하며, 일반적으로 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 인스턴스입니다. 덜 일반적인 상황에서는 인수를 [`Alias`](../core/selectable.md#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 구성 요소나 심지어 [`Join`](../core/selectable.md#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join") 구성 요소로 지정할 수도 있습니다.

      [`relationship.secondary`](#sqlalchemy.orm.relationship.params.secondary "sqlalchemy.orm.relationship")는 매퍼 초기화 시점에 평가되는 콜러블 함수로 전달할 수도 있습니다. 선언형을 사용할 때는 부모가 매핑된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 연관된 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션에 있는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 이름을 나타내는 문자열 인수일 수도 있습니다.

      버전 2.1에서 변경: 문자열로 전달하면 인수는 테이블 레지스트리에 직접 존재해야 하는 문자열 이름으로 해석됩니다. 문자열로 전달된 [`relationship.secondary`](#sqlalchemy.orm.relationship.params.secondary "sqlalchemy.orm.relationship") 인수에는 더 이상 Python `eval()` 함수가 사용되지 않습니다.

      [`relationship.secondary`](#sqlalchemy.orm.relationship.params.secondary "sqlalchemy.orm.relationship") 키워드 인수는 일반적으로 중간 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이 다른 직접적인 클래스 매핑으로 표현되지 않는 경우에 적용합니다. “secondary” 테이블이 다른 곳에서도 명시적으로 매핑된 경우(예: [연관 객체](basic_relationships.md#association-pattern)), 이 [`relationship()`](#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")이 연관 객체 패턴의 영속성 연산과 충돌할 수 있는 영속성 연산에 사용되지 않도록 [`relationship.viewonly`](#sqlalchemy.orm.relationship.params.viewonly "sqlalchemy.orm.relationship") 플래그를 적용하는 것을 고려해야 합니다.

      더 보기

      [다대다](basic_relationships.md#relationships-many-to-many) - “다대다”의 레퍼런스 예제.

      [자기 참조 다대다 관계](join_conditions.md#self-referential-many-to-many) - 자기 참조의 경우에 다대다를 사용하는 방법에 관한 세부 사항.

      [다대다 관계 구성하기](https://docs.sqlalchemy.org/en/21/orm/extensions/declarative/relationships.html#declarative-many-to-many) - 선언형을 사용할 때의 추가 옵션.

      [연관 객체](basic_relationships.md#association-pattern) - 연관 테이블 관계를 구성할 때 [`relationship.secondary`](#sqlalchemy.orm.relationship.params.secondary "sqlalchemy.orm.relationship")의 대안으로, 연관 테이블에 추가 어트리뷰트를 지정할 수 있게 합니다.

      [복합 “Secondary” 조인](join_conditions.md#composite-secondary-join) - 일부 경우에 복잡한 [`relationship()`](#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") SQL 조건을 사용할 수 있게 하는, 덜 사용되는 패턴.
    - **active_history=False** – `True`이면 다대일 참조의 “이전” 값이 아직 로드되지 않은 경우 교체될 때 로드해야 함을 나타냅니다. 일반적으로 단순한 다대일에 대한 이력 추적 로직은 플러시를 수행하기 위해 “새” 값만 알면 됩니다. 이 플래그는 어트리뷰트의 “이전” 값도 알아야 하는 [`get_history()`](session_api.md#sqlalchemy.orm.attributes.get_history "sqlalchemy.orm.attributes.get_history")를 활용하는 애플리케이션에서 사용할 수 있습니다.
    - **backref** –

      관련 클래스에 새 [`relationship()`](#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 자동으로 생성하는 데 사용될 문자열 관계 이름 또는 [`backref()`](#sqlalchemy.orm.backref "sqlalchemy.orm.backref") 구성 요소에 대한 참조입니다. 새로 생성된 관계는 양방향 [`relationship.back_populates`](#sqlalchemy.orm.relationship.params.back_populates "sqlalchemy.orm.relationship") 구성을 사용하여 이 관계를 참조합니다.

      최신 Python에서는 [`relationship.back_populates`](#sqlalchemy.orm.relationship.params.back_populates "sqlalchemy.orm.relationship")와 함께 [`relationship()`](#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 명시적으로 사용하는 것이 좋습니다. 매퍼 구성의 관점에서 더 견고하고 개념적으로도 더 직관적이기 때문입니다. 또한 SQLAlchemy 2.0에서 도입된 새로운 [**PEP 484**](https://peps.python.org/pep-0484/) 타입 지정 기능과도 통합되며, 이는 동적으로 생성되는 어트리뷰트로는 불가능합니다.

      더 보기

      [레거시 ‘backref’ 관계 매개변수 사용하기](backref.md#relationships-backref) - [`relationship.backref`](#sqlalchemy.orm.relationship.params.backref "sqlalchemy.orm.relationship") 사용에 관한 참고 사항

      [ORM 관련 객체로 작업하기](../tutorial/orm_related_objects.md#tutorial-orm-related-objects) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에서 [`relationship.back_populates`](#sqlalchemy.orm.relationship.params.back_populates "sqlalchemy.orm.relationship")를 사용한 양방향 관계 구성과 동작의 개요를 설명합니다.

      [`backref()`](#sqlalchemy.orm.backref "sqlalchemy.orm.backref") - [`relationship.backref`](#sqlalchemy.orm.relationship.params.backref "sqlalchemy.orm.relationship")를 사용할 때 [`relationship()`](#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성을 제어할 수 있게 합니다.
    - **back_populates** –

      이 관계와 동기화될 관련 클래스의 [`relationship()`](#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 이름을 나타냅니다. 보통 관련 클래스의 [`relationship()`](#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")도 이 관계를 참조해야 합니다. 이를 통해 각 [`relationship()`](#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 양쪽에 있는 객체가 Python 내 상태 변경을 동기화할 수 있으며, 이러한 관계에 따른 변경을 어떻게 영속화해야 하는지에 관한 지시를 [작업 단위](../glossary.md#term-unit-of-work) 플러시 과정에 제공합니다.

      더 보기

      [ORM 관련 객체로 작업하기](../tutorial/orm_related_objects.md#tutorial-orm-related-objects) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에서 양방향 관계 구성과 동작의 개요를 제공합니다.

      [기본 관계 패턴](basic_relationships.md#relationship-patterns) - [`relationship.back_populates`](#sqlalchemy.orm.relationship.params.back_populates "sqlalchemy.orm.relationship")의 많은 예제를 포함합니다.

      [`relationship.backref`](#sqlalchemy.orm.relationship.params.backref "sqlalchemy.orm.relationship") - 더 간결한 구성을 허용하지만 명시적 타입 지정을 지원하지 않는 레거시 형식
    - **overlaps** –

      이 매퍼, 하위 매퍼 또는 대상 매퍼에 있는 다른 관계 중, 영속화 시 이 관계가 같은 외래 키에 기록할 수 있는 관계의 문자열 이름 또는 쉼표로 구분된 이름 집합입니다. 이것의 유일한 효과는 이 관계가 영속화 시 다른 관계와 충돌할 것이라는 경고를 없애는 것입니다. 이는 실제로 기록 시 서로 충돌할 수 있지만 그러한 충돌이 발생하지 않도록 애플리케이션이 보장하는 관계에 사용합니다.

      버전 1.4에 추가.

      더 보기

      [relationship X will copy column Q to column P, which conflicts with relationship(s): ‘Y’](../errors.md#error-qzyx) - 사용 예제
    - **cascade** –

      Session 연산을 부모에서 자식으로 어떻게 “캐스케이드”해야 하는지 결정하는 캐스케이드 규칙의 쉼표로 구분된 목록입니다. 기본값은 `False`이며, 이는 기본 캐스케이드를 사용해야 함을 의미합니다. 이 기본 캐스케이드는 `"save-update, merge"`입니다.

      사용할 수 있는 캐스케이드는 `save-update`, `merge`, `expunge`, `delete`, `delete-orphan`, `refresh-expire`입니다. 추가 옵션 `all`은 `"save-update, merge, refresh-expire, expunge, delete"`의 축약형을 나타내며, 관련 객체가 모든 경우에 부모 객체를 따라가고 연관이 해제될 때 삭제되어야 함을 나타내기 위해 흔히 `"all, delete-orphan"`과 같이 사용합니다.

      더 보기

      [캐스케이드](cascades.md#unitofwork-cascades) - 사용할 수 있는 각 캐스케이드 옵션에 관한 전체 세부 사항.
    - **cascade_backrefs=False** –

      레거시입니다. 이 플래그는 항상 False입니다.

      버전 2.0에서 변경: “cascade_backrefs” 기능이 제거되었습니다.
    - **collection_class** –

      새 리스트 보유 객체를 반환하는 클래스 또는 콜러블입니다. 요소를 저장하기 위해 일반 리스트 대신 사용됩니다.

      더 보기

      [컬렉션 접근 사용자 정의하기](collection_api.md#custom-collections) - 소개 문서와 예제.
    - **comparator_factory** –

      비교 연산에 대한 사용자 정의 SQL 절 생성을 제공하는, `Comparator`를 확장하는 클래스입니다.

      더 보기

      [`PropComparator`](internals.md#sqlalchemy.orm.PropComparator "sqlalchemy.orm.PropComparator") - 이 수준에서 비교자를 재정의하는 방법에 관한 세부 사항.

      [연산자 사용자 정의](mapped_attributes.md#custom-comparators) - 이 기능에 대한 간단한 소개.
    - **distinct_target_key=None** –

      “subquery” 즉시 로드가 가장 안쪽 SELECT 문에 DISTINCT 키워드를 적용해야 하는지 나타냅니다. `None`으로 두면 대상 열이 대상 테이블의 전체 기본 키를 구성하지 않는 경우에 DISTINCT 키워드가 적용됩니다. `True`로 설정하면 가장 안쪽 SELECT에 DISTINCT 키워드가 무조건 적용됩니다.

      중복된 가장 안쪽 행이 일으킬 수 있는 것보다 DISTINCT가 가장 안쪽 서브쿼리의 성능을 더 떨어뜨리는 경우 이 플래그를 False로 설정하는 것이 바람직할 수 있습니다.

      더 보기

      [관계 로딩 기법](queryguide/relationships.md#loading-toplevel) - 서브쿼리 즉시 로딩에 대한 소개를 포함합니다.
    - **doc** – 결과 디스크립터에 적용될 docstring입니다.
    - **foreign_keys** –

      이 [`relationship()`](#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 객체의 [`relationship.primaryjoin`](#sqlalchemy.orm.relationship.params.primaryjoin "sqlalchemy.orm.relationship") 조건의 맥락에서 “외래 키” 열, 즉 원격 열의 값을 참조하는 열로 사용할 열의 리스트입니다. 즉 이 [`relationship()`](#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 [`relationship.primaryjoin`](#sqlalchemy.orm.relationship.params.primaryjoin "sqlalchemy.orm.relationship") 조건이 `a.id == b.a_id`이고 `b.a_id`의 값이 `a.id`에 존재해야 한다면, 이 [`relationship()`](#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 “외래 키” 열은 `b.a_id`입니다.

      일반적인 경우 [`relationship.foreign_keys`](#sqlalchemy.orm.relationship.params.foreign_keys "sqlalchemy.orm.relationship") 매개변수는 **필요하지 않습니다.** [`relationship()`](#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")은 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")를 지정하거나 [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 구성 요소에 참조하는 열로 나열된 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 기반으로, [`relationship.primaryjoin`](#sqlalchemy.orm.relationship.params.primaryjoin "sqlalchemy.orm.relationship") 조건에서 어떤 열을 “외래 키” 열로 간주해야 하는지 자동으로 결정합니다. [`relationship.foreign_keys`](#sqlalchemy.orm.relationship.params.foreign_keys "sqlalchemy.orm.relationship")는 다음과 같은 경우에만 필요합니다.

      > 1. 외래 키 참조가 여러 개 있어 로컬 테이블에서 원격 테이블로의 조인을 구성하는 방법이 둘 이상인 경우. `foreign_keys`를 설정하면 [`relationship()`](#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")은 여기에 지정된 열만 “외래” 열로 간주하도록 제한됩니다.
      > 2. 매핑되는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 실제로 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 또는 [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 구성 요소가 없는 경우. 흔히 외래 키 리플렉션을 지원하지 않는 데이터베이스(MySQL MyISAM)에서 테이블이 리플렉션되었기 때문입니다.
      > 3. SQL 함수를 사용하는 복잡한 비교로 표현된 조인 조건과 같이, 일반적으로 “부모” 열을 참조하지 않는 열이나 표현식을 활용하는 비표준 조인 조건을 구성하기 위해 [`relationship.primaryjoin`](#sqlalchemy.orm.relationship.params.primaryjoin "sqlalchemy.orm.relationship") 인수를 사용하는 경우.

      [`relationship()`](#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소는 모호한 조건이 제시되면 [`relationship.foreign_keys`](#sqlalchemy.orm.relationship.params.foreign_keys "sqlalchemy.orm.relationship") 매개변수의 사용을 제안하는 유용한 오류 메시지를 발생시킵니다. 일반적인 경우 [`relationship()`](#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")이 예외를 발생시키지 않으면 보통 [`relationship.foreign_keys`](#sqlalchemy.orm.relationship.params.foreign_keys "sqlalchemy.orm.relationship") 매개변수가 필요하지 않습니다.

      [`relationship.foreign_keys`](#sqlalchemy.orm.relationship.params.foreign_keys "sqlalchemy.orm.relationship")는 매퍼 초기화 시점에 평가되는 콜러블 함수로 전달할 수도 있으며, 선언형을 사용할 때는 Python으로 평가할 수 있는 문자열로 전달할 수 있습니다.

      경고

      Python으로 평가할 수 있는 문자열로 전달하면 인수는 Python의 `eval()` 함수를 사용하여 해석됩니다. **신뢰할 수 없는 입력을 이 문자열에 전달하지 마세요**. [`relationship()`](#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 인수의 선언형 평가에 관한 자세한 내용은 [관계 인수의 평가](https://docs.sqlalchemy.org/en/21/orm/extensions/declarative/relationships.html#declarative-relationship-eval)을 참고하세요.

      더 보기

      [여러 조인 경로 처리하기](join_conditions.md#relationship-foreign-keys)

      [사용자 정의 외래 조건 만들기](join_conditions.md#relationship-custom-foreign)

      [`foreign()`](#sqlalchemy.orm.foreign "sqlalchemy.orm.foreign") - [`relationship.primaryjoin`](#sqlalchemy.orm.relationship.params.primaryjoin "sqlalchemy.orm.relationship") 조건 안에서 “외래” 열에 직접 애너테이션을 지정할 수 있게 합니다.
    - **info** – 이 객체의 [`MapperProperty.info`](internals.md#sqlalchemy.orm.MapperProperty.info "sqlalchemy.orm.MapperProperty.info") 어트리뷰트에 채워질 선택적 데이터 딕셔너리입니다.
    - **innerjoin=False** –

      `True`이면 조인 즉시 로드는 관련 테이블에 조인하기 위해 외부 조인 대신 내부 조인을 사용합니다. 내부 조인이 일반적으로 외부 조인보다 성능이 좋으므로 이 옵션의 목적은 보통 성능입니다.

      관계가 널을 허용하지 않는 로컬 외래 키를 사용하는 다대일을 통해 객체를 참조하거나, 참조가 일대일이거나 정확히 하나 또는 최소 하나의 항목이 보장되는 컬렉션인 경우 이 플래그를 `True`로 설정할 수 있습니다.

      이 옵션은 [`joinedload.innerjoin`](queryguide/relationships.md#sqlalchemy.orm.joinedload.params.innerjoin "sqlalchemy.orm.joinedload")과 같은 “nested” 및 “unnested” 옵션을 지원합니다. nested / unnested 동작에 관한 자세한 내용은 해당 플래그를 참고하세요.

      더 보기

      [`joinedload.innerjoin`](queryguide/relationships.md#sqlalchemy.orm.joinedload.params.innerjoin "sqlalchemy.orm.joinedload") - 중첩 동작에 관한 세부 사항을 포함하여 로더 옵션으로 지정하는 옵션.

      [어떤 종류의 로딩을 사용해야 하나요?](queryguide/relationships.md#what-kind-of-loading) - 다양한 로더 옵션의 일부 세부 사항에 관한 설명.
    - **join_depth** –

      `None`이 아니면, 자기 참조 또는 순환 관계에서 “즉시” 로더가 몇 수준까지 깊게 조인해야 하는지 나타내는 정수 값입니다. 이 숫자는 특정 조인 분기를 따라 로딩 조건에 같은 Mapper가 몇 번 나타나야 하는지를 셉니다. 기본값인 `None`으로 두면 즉시 로더는 체인의 더 위에 이미 있는 같은 대상 매퍼를 만나면 연쇄를 멈춥니다. 이 옵션은 조인 즉시 로더와 서브쿼리 즉시 로더 모두에 적용됩니다.

      더 보기

      [자기 참조 즉시 로딩 구성하기](self_referential.md#self-referential-eager-loading) - 소개 문서와 예제.
    - **lazy='select'** –

      관련 항목을 로드하는 방법을 지정합니다. 기본값은 `select`입니다. 값은 다음과 같습니다.

      - `select` - 프로퍼티에 처음 접근할 때 별도의 SELECT 문을 사용하거나, 단순한 다대일 참조의 경우 아이덴티티 맵에서 가져와 항목을 지연 로드해야 합니다.
      - `immediate` - 부모가 로드될 때 별도의 SELECT 문을 사용하거나, 단순한 다대일 참조의 경우 아이덴티티 맵에서 가져와 항목을 로드해야 합니다.
      - `joined` - JOIN 또는 LEFT OUTER JOIN을 사용하여 부모와 같은 쿼리에서 항목을 “즉시” 로드해야 합니다. 조인이 “outer”인지 여부는 [`relationship.innerjoin`](#sqlalchemy.orm.relationship.params.innerjoin "sqlalchemy.orm.relationship") 매개변수로 결정됩니다.
      - `subquery` - 요청된 각 컬렉션에 대해 원래 문의 서브쿼리에 대한 JOIN을 실행하는 추가 SQL 문 하나를 사용하여, 부모가 로드될 때 항목을 “즉시” 로드해야 합니다.
      - `selectin` - IN 절을 사용하여 기본 키 식별자를 지정하면서 바로 위 부모 객체에 대한 JOIN을 실행하는 하나 이상의 추가 SQL 문을 사용하여, 부모가 로드될 때 항목을 “즉시” 로드해야 합니다.
      - `raise` - 지연 로딩이 허용되지 않습니다. 즉시 로딩을 통해 어트리뷰트의 값이 아직 로드되지 않았다면 어트리뷰트에 접근할 때 [`InvalidRequestError`](../core/exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")가 발생합니다. 이 전략은 객체가 로드된 후 연결된 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 분리될 때 사용할 수 있습니다.
      - `raise_on_sql` - SQL을 내보내는 지연 로딩이 허용되지 않습니다. 즉시 로딩을 통해 어트리뷰트의 값이 아직 로드되지 않았다면, **지연 로드가 SQL을 내보내야 하는 경우** 어트리뷰트에 접근할 때 [`InvalidRequestError`](../core/exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")가 발생합니다. 지연 로드가 아이덴티티 맵에서 관련 값을 가져오거나 None이어야 한다고 판단할 수 있으면 값이 로드됩니다. 이 전략은 객체가 연결된 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 계속 연관되지만 추가 SELECT 문은 차단해야 하는 경우에 사용할 수 있습니다.
      - `write_only` - 어트리뷰트는 개별 객체를 추가하거나 제거하는 [`WriteOnlyCollection.add()`](large_collections.md#sqlalchemy.orm.WriteOnlyCollection.add "sqlalchemy.orm.WriteOnlyCollection.add") 및 [`WriteOnlyCollection.remove()`](large_collections.md#sqlalchemy.orm.WriteOnlyCollection.remove "sqlalchemy.orm.WriteOnlyCollection.remove") 명령을 받을 수 있는 특별한 “가상 컬렉션”으로 구성되지만, 어떤 상황에서도 데이터베이스에서 전체 객체 집합을 직접 로드하거나 순회하지 않습니다. 대신 행을 대량으로 로드하고 수정하는 데 사용할 수 있는 SQL 구성 요소를 생성하는 [`WriteOnlyCollection.select()`](large_collections.md#sqlalchemy.orm.WriteOnlyCollection.select "sqlalchemy.orm.WriteOnlyCollection.select"), [`WriteOnlyCollection.insert()`](large_collections.md#sqlalchemy.orm.WriteOnlyCollection.insert "sqlalchemy.orm.WriteOnlyCollection.insert"), [`WriteOnlyCollection.update()`](large_collections.md#sqlalchemy.orm.WriteOnlyCollection.update "sqlalchemy.orm.WriteOnlyCollection.update"), [`WriteOnlyCollection.delete()`](large_collections.md#sqlalchemy.orm.WriteOnlyCollection.delete "sqlalchemy.orm.WriteOnlyCollection.delete")와 같은 메서드가 제공됩니다. 한 번에 메모리에 로드하는 것이 결코 적절하지 않은 큰 컬렉션에 사용합니다.

        선언형 매핑의 왼쪽에 [`WriteOnlyMapped`](large_collections.md#sqlalchemy.orm.WriteOnlyMapped "sqlalchemy.orm.WriteOnlyMapped") 어노테이션을 제공하면 `write_only` 로더 스타일이 자동으로 구성됩니다. 예제는 [쓰기 전용 관계](large_collections.md#write-only-relationship) 절을 참고하세요.

        버전 2.0에 추가.

        더 보기

        [쓰기 전용 관계](large_collections.md#write-only-relationship) - [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)에 있음
      - `dynamic` - 어트리뷰트는 모든 읽기 연산에 대해 미리 구성된 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 반환하며, 결과를 순회하기 전에 추가 필터링 연산을 적용할 수 있습니다.

        선언형 매핑의 왼쪽에 [`DynamicMapped`](large_collections.md#sqlalchemy.orm.DynamicMapped "sqlalchemy.orm.DynamicMapped") 어노테이션을 제공하면 `dynamic` 로더 스타일이 자동으로 구성됩니다. 예제는 [동적 관계 로더](large_collections.md#dynamic-relationship) 절을 참고하세요.

        Legacy Feature

        ”dynamic” 지연 로더 전략은 [쓰기 전용 관계](large_collections.md#write-only-relationship) 섹션에서 설명하는, 지금의 “write_only” 전략의 레거시 형태입니다.

        더 보기

        [동적 관계 로더](large_collections.md#dynamic-relationship) - [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)에 있음

        [쓰기 전용 관계](large_collections.md#write-only-relationship) - 메모리에 완전히 로드해서는 안 되는 큰 컬렉션에 더 일반적으로 유용한 접근 방식
      - `noload` - 언제든지 로딩이 일어나지 않아야 합니다. 관련 컬렉션은 비어 있는 상태로 유지됩니다.

        버전 2.1부터 폐지됨: `noload` 로더 전략은 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 이 옵션은 관련 항목에 대해 `None`을 반환하여 잘못된 결과를 생성합니다.
      - True - ‘select’의 동의어
      - False - ‘joined’의 동의어
      - None - ‘noload’의 동의어

      더 보기

      [관계 로딩 기법](queryguide/relationships.md#orm-queryguide-relationship-loaders) - [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)의 관계 로더 구성에 관한 전체 문서.
    - **load_on_pending=False** –

      일시적 또는 대기 상태의 부모 객체에 대한 로딩 동작을 나타냅니다.

      `True`로 설정하면 지연 로더가 영속이 아닌, 즉 한 번도 플러시되지 않은 부모 객체에 대해 쿼리를 실행하게 합니다. 이는 자동 플러시가 비활성화된 경우 대기 객체에, 또는 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 “연결”되었지만 그 대기 컬렉션의 일부가 아닌 일시적 객체에 적용될 수 있습니다.

      [`relationship.load_on_pending`](#sqlalchemy.orm.relationship.params.load_on_pending "sqlalchemy.orm.relationship") 플래그는 ORM을 정상적으로 사용할 때 동작을 개선하지 않습니다. 객체 참조는 플러시가 진행되기 전에 일반적인 방식으로 존재하도록 외래 키 수준이 아니라 객체 수준에서 구성해야 합니다. 이 플래그는 일반적인 사용을 위한 것이 아닙니다.

      더 보기

      [`Session.enable_relationship_loading()`](session_api.md#sqlalchemy.orm.Session.enable_relationship_loading "sqlalchemy.orm.Session.enable_relationship_loading") - 이 메서드는 전체 객체에 대해 “대기 중 로드” 동작을 설정하며, 일시적 또는 분리된 상태로 남아 있는 객체에서의 로딩도 허용합니다.
    - **order_by** –

      이러한 항목을 로드할 때 적용할 정렬을 나타냅니다. [`relationship.order_by`](#sqlalchemy.orm.relationship.params.order_by "sqlalchemy.orm.relationship")는 대상 클래스가 매핑된 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체 중 하나, 또는 대상 클래스에 바인딩되어 열을 참조하는 어트리뷰트 자체를 참조해야 합니다.

      [`relationship.order_by`](#sqlalchemy.orm.relationship.params.order_by "sqlalchemy.orm.relationship")는 매퍼 초기화 시점에 평가되는 콜러블 함수로 전달할 수도 있으며, 선언형을 사용할 때는 Python으로 평가할 수 있는 문자열로 전달할 수 있습니다.

      경고

      Python으로 평가할 수 있는 문자열로 전달하면 인수는 Python의 `eval()` 함수를 사용하여 해석됩니다. **신뢰할 수 없는 입력을 이 문자열에 전달하지 마세요**. [`relationship()`](#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 인수의 선언형 평가에 관한 자세한 내용은 [관계 인수의 평가](https://docs.sqlalchemy.org/en/21/orm/extensions/declarative/relationships.html#declarative-relationship-eval)을 참고하세요.
    - **passive_deletes=False** –

      삭제 연산 중의 로딩 동작을 나타냅니다.

      True 값은 부모에 대한 삭제 연산 중에 로드되지 않은 자식 항목을 로드하지 않아야 함을 나타냅니다. 일반적으로 부모 항목이 삭제되면 모든 자식 항목이 로드되어, 삭제된 것으로 표시되거나 부모에 대한 외래 키가 NULL로 설정될 수 있습니다. 이 플래그를 True로 표시하면 보통 데이터베이스 쪽에서 자식 행의 업데이트/삭제를 처리하는 ON DELETE <CASCADE|SET NULL> 규칙이 있음을 암시합니다.

      또한 플래그를 문자열 값 ‘all’로 설정하면, 부모 객체가 삭제되고 delete 또는 delete-orphan 캐스케이드가 활성화되지 않은 경우 자식 외래 키를 “NULL로 설정”하는 것을 비활성화합니다. 이는 일반적으로 데이터베이스 쪽에 트리거 또는 오류 발생 시나리오가 있을 때 사용합니다. 플러시가 일어난 후에도 세션 내 자식 객체의 외래 키 어트리뷰트는 변경되지 않으므로 이는 매우 특수한 사용 사례를 위한 설정이라는 점에 유의하세요. 또한 자식 객체와 부모의 연관이 해제되면 여전히 “NULL로 설정”이 일어납니다.

      더 보기

      [ORM 관계에 외래 키 ON DELETE 캐스케이드 사용하기](cascades.md#passive-deletes) - 소개 문서와 예제.
    - **passive_updates=True** –

      참조되는 기본 키 값이 제자리에서 변경될 때 취할 영속성 동작을 나타내며, 참조하는 외래 키 열의 값도 변경해야 함을 나타냅니다.

      True이면 데이터베이스의 외래 키에 `ON UPDATE CASCADE`가 구성되어 있고, 데이터베이스가 원본 열에서 종속 행으로 UPDATE를 전파하는 것을 처리한다고 가정합니다. False이면 SQLAlchemy [`relationship()`](#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소가 관련 대상을 수정하기 위해 자체 UPDATE 문을 내보내려고 합니다. 그러나 SQLAlchemy는 둘 이상의 캐스케이드 수준에 대해 UPDATE를 내보낼 수 **없다**는 점에 유의하세요. 또한 대상 백엔드가 지원하여 해당 제약 조건이 명시적으로 “deferred”된 경우가 아니라면, 데이터베이스가 실제로 참조 무결성을 강제하는 경우에는 이 플래그를 False로 설정하는 것이 호환되지 않습니다.

      변경 가능한 기본 키를 사용하는 애플리케이션은 `passive_updates`를 True로 유지하고, 대신 변경을 효율적이고 완전하게 처리하기 위해 데이터베이스 자체의 참조 무결성 기능을 사용할 것을 강력히 권장합니다.

      더 보기

      [변경 가능한 기본 키 / 업데이트 캐스케이드](relationship_persistence.md#passive-updates) - 소개 문서와 예제.

      `mapper.passive_updates` - 조인된 테이블 상속 매핑에 적용되는 비슷한 플래그.
    - **post_update** –

      이는 관계를 INSERT 후 또는 DELETE 전의 두 번째 UPDATE 문으로 처리해야 함을 나타냅니다. 이 플래그는 두 개별 행 사이의 양방향 의존성(즉 각 행이 서로를 참조함)을 저장하는 것을 처리하는 데 사용합니다. 그렇지 않으면 한 행이 다른 행보다 먼저 존재해야 하므로 두 행을 완전히 INSERT하거나 DELETE하는 것이 불가능합니다. 자식 행 집합에 대한 일대다 관계가 있으면서 그 목록 안의 단일 자식 행을 참조하는 열도 있는 테이블(즉 두 테이블이 서로에 대한 외래 키를 포함함)과 같이, 특정 매핑 배치에서 서로 의존하는 두 행이 생기는 경우 이 플래그를 사용하세요. 플러시 연산이 “순환 의존성”이 감지되었다는 오류를 반환하면, 이는 순환을 “끊기” 위해 [`relationship.post_update`](#sqlalchemy.orm.relationship.params.post_update "sqlalchemy.orm.relationship")를 사용할 수 있다는 신호입니다.

      더 보기

      [자기 자신을 가리키는 행 / 서로 의존하는 행](relationship_persistence.md#post-update) - 소개 문서와 예제.
    - **primaryjoin** –

      부모 객체에 대한 자식 객체의 기본 조인으로, 또는 다대다 관계에서는 부모 객체와 연관 테이블의 조인으로 사용될 SQL 표현식입니다. 기본적으로 이 값은 부모 및 자식 테이블(또는 연관 테이블)의 외래 키 관계를 기반으로 계산됩니다.

      [`relationship.primaryjoin`](#sqlalchemy.orm.relationship.params.primaryjoin "sqlalchemy.orm.relationship")은 매퍼 초기화 시점에 평가되는 콜러블 함수로 전달할 수도 있으며, 선언형을 사용할 때는 Python으로 평가할 수 있는 문자열로 전달할 수 있습니다.

      경고

      Python으로 평가할 수 있는 문자열로 전달하면 인수는 Python의 `eval()` 함수를 사용하여 해석됩니다. **신뢰할 수 없는 입력을 이 문자열에 전달하지 마세요**. [`relationship()`](#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 인수의 선언형 평가에 관한 자세한 내용은 [관계 인수의 평가](https://docs.sqlalchemy.org/en/21/orm/extensions/declarative/relationships.html#declarative-relationship-eval)을 참고하세요.

      더 보기

      [다른 조인 조건 지정하기](join_conditions.md#relationship-primaryjoin)
    - **remote_side** –

      자기 참조 관계에 사용하며, 관계의 “원격 쪽”을 형성하는 열 또는 열의 리스트를 나타냅니다.

      [`relationship.remote_side`](#sqlalchemy.orm.relationship.params.remote_side "sqlalchemy.orm.relationship")는 매퍼 초기화 시점에 평가되는 콜러블 함수로 전달할 수도 있으며, 선언형을 사용할 때는 Python으로 평가할 수 있는 문자열로 전달할 수 있습니다.

      경고

      Python으로 평가할 수 있는 문자열로 전달하면 인수는 Python의 `eval()` 함수를 사용하여 해석됩니다. **신뢰할 수 없는 입력을 이 문자열에 전달하지 마세요**. [`relationship()`](#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 인수의 선언형 평가에 관한 자세한 내용은 [관계 인수의 평가](https://docs.sqlalchemy.org/en/21/orm/extensions/declarative/relationships.html#declarative-relationship-eval)을 참고하세요.

      더 보기

      [인접 목록 관계](self_referential.md#self-referential) - 자기 참조 관계를 구성하기 위해 [`relationship.remote_side`](#sqlalchemy.orm.relationship.params.remote_side "sqlalchemy.orm.relationship")를 사용하는 방법에 관한 심층 설명.

      [`remote()`](#sqlalchemy.orm.remote "sqlalchemy.orm.remote") - [`relationship.remote_side`](#sqlalchemy.orm.relationship.params.remote_side "sqlalchemy.orm.relationship")와 같은 목적을 달성하는 애너테이션 함수로, 일반적으로 사용자 정의 [`relationship.primaryjoin`](#sqlalchemy.orm.relationship.params.primaryjoin "sqlalchemy.orm.relationship") 조건을 사용할 때 사용합니다.
    - **query_class** –

      “dynamic” 관계, 즉 `lazy="dynamic"`을 지정하거나 [`dynamic_loader()`](#sqlalchemy.orm.dynamic_loader "sqlalchemy.orm.dynamic_loader") 함수를 사용하여 생성된 관계가 반환하는 `AppenderQuery`가 내부적으로 사용할 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 서브클래스입니다.

      더 보기

      [동적 관계 로더](large_collections.md#dynamic-relationship) - “dynamic” 관계 로더 소개.
    - **secondaryjoin** –

      연관 테이블과 자식 객체의 조인으로 사용될 SQL 표현식입니다. 기본적으로 이 값은 연관 테이블과 자식 테이블의 외래 키 관계를 기반으로 계산됩니다.

      [`relationship.secondaryjoin`](#sqlalchemy.orm.relationship.params.secondaryjoin "sqlalchemy.orm.relationship")은 매퍼 초기화 시점에 평가되는 콜러블 함수로 전달할 수도 있으며, 선언형을 사용할 때는 Python으로 평가할 수 있는 문자열로 전달할 수 있습니다.

      경고

      Python으로 평가할 수 있는 문자열로 전달하면 인수는 Python의 `eval()` 함수를 사용하여 해석됩니다. **신뢰할 수 없는 입력을 이 문자열에 전달하지 마세요**. [`relationship()`](#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 인수의 선언형 평가에 관한 자세한 내용은 [관계 인수의 평가](https://docs.sqlalchemy.org/en/21/orm/extensions/declarative/relationships.html#declarative-relationship-eval)을 참고하세요.

      더 보기

      [다른 조인 조건 지정하기](join_conditions.md#relationship-primaryjoin)
    - **single_parent** –

      True이면 객체가 한 번에 둘 이상의 부모와 연관되는 것을 방지하는 유효성 검사기를 설치합니다. 이는 일대일 또는 일대다로 취급해야 하는 다대일 또는 다대다 관계에 사용합니다. 다대일 또는 다대다이면서 `delete-orphan` 캐스케이드 옵션도 지정하는 [`relationship()`](#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소를 제외하면 사용은 선택 사항입니다. 이 옵션이 필요할 때는 [`relationship()`](#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소 자체가 이를 안내하는 오류를 발생시킵니다.

      더 보기

      [캐스케이드](cascades.md#unitofwork-cascades) - [`relationship.single_parent`](#sqlalchemy.orm.relationship.params.single_parent "sqlalchemy.orm.relationship") 플래그가 적절할 수 있는 경우에 관한 세부 사항을 포함합니다.
    - **uselist** –

      이 프로퍼티를 리스트로 로드해야 하는지 스칼라로 로드해야 하는지 나타내는 불리언입니다. 대부분의 경우 이 값은 매퍼 구성 시점에 [`relationship()`](#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")이 자동으로 결정합니다. 명시적 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 어노테이션을 사용할 때 [`relationship.uselist`](#sqlalchemy.orm.relationship.params.uselist "sqlalchemy.orm.relationship")는 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 안의 어노테이션에 컬렉션 클래스가 포함되어 있는지 여부에서 파생될 수 있습니다. 그렇지 않으면 [`relationship.uselist`](#sqlalchemy.orm.relationship.params.uselist "sqlalchemy.orm.relationship")는 관계의 타입과 방향에서 파생될 수 있습니다. 일대다는 리스트, 다대일은 스칼라, 다대다는 리스트를 형성합니다. 양방향 일대일 관계와 같이 일반적으로 리스트가 있어야 할 곳에 스칼라를 원하면, 적절한 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 어노테이션을 사용하거나 [`relationship.uselist`](#sqlalchemy.orm.relationship.params.uselist "sqlalchemy.orm.relationship")를 False로 설정하세요.

      [`relationship.uselist`](#sqlalchemy.orm.relationship.params.uselist "sqlalchemy.orm.relationship") 플래그는 기존 [`relationship()`](#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소에서 읽기 전용 어트리뷰트로도 사용할 수 있으며, 이 [`relationship()`](#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")이 컬렉션을 다루는지 스칼라 어트리뷰트를 다루는지 판별하는 데 사용할 수 있습니다:

      ```python
      >>> User.addresses.property.uselist
      True
      ```

      더 보기

      [일대일](basic_relationships.md#relationships-one-to-one) - 일반적으로 [`relationship.uselist`](#sqlalchemy.orm.relationship.params.uselist "sqlalchemy.orm.relationship")의 대체 설정이 관련되는 “일대일” 관계 패턴 소개.
    - **viewonly=False** –

      `True`로 설정하면 관계는 객체를 로드하는 데만 사용되며 어떤 영속성 연산에도 사용되지 않습니다. [`relationship.viewonly`](#sqlalchemy.orm.relationship.params.viewonly "sqlalchemy.orm.relationship")를 지정하는 [`relationship()`](#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")은 다양한 비교 연산자와 [`cast()`](../core/sqlelement.md#sqlalchemy.sql.expression.cast "sqlalchemy.sql.expression.cast")와 같은 SQL 함수를 사용하는 연산을 포함하여, [`relationship.primaryjoin`](#sqlalchemy.orm.relationship.params.primaryjoin "sqlalchemy.orm.relationship") 조건 안에서 더 넓은 범위의 SQL 연산과 함께 동작할 수 있습니다. [`relationship.viewonly`](#sqlalchemy.orm.relationship.params.viewonly "sqlalchemy.orm.relationship") 플래그는 컬렉션의 수정이 영속성 연산으로 이어지는 것을 방지하기 위해, 관련 객체의 전체 집합을 나타내지 않는 모든 종류의 [`relationship()`](#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 정의할 때도 일반적으로 유용합니다.

      더 보기

      [viewonly 관계 매개변수 사용에 관한 참고 사항](join_conditions.md#relationship-viewonly-notes) - [`relationship.viewonly`](#sqlalchemy.orm.relationship.params.viewonly "sqlalchemy.orm.relationship")를 사용할 때의 모범 사례에 관한 자세한 내용.
    - **sync_backref** –

      이 관계가 [`relationship.backref`](#sqlalchemy.orm.relationship.params.backref "sqlalchemy.orm.relationship") 또는 [`relationship.back_populates`](#sqlalchemy.orm.relationship.params.back_populates "sqlalchemy.orm.relationship")의 대상일 때 Python 내 어트리뷰트를 동기화하는 데 사용되는 이벤트를 활성화하는 불리언입니다.

      기본값은 `None`이며, [`relationship.viewonly`](#sqlalchemy.orm.relationship.params.viewonly "sqlalchemy.orm.relationship") 플래그의 값을 기반으로 자동 값을 선택해야 함을 나타냅니다. 기본값으로 두면 관계의 어느 쪽도 viewonly가 아닌 경우에만 상태 변경이 역으로 채워집니다.

      버전 1.4에서 변경: - A relationship that specifies
      [`relationship.viewonly`](#sqlalchemy.orm.relationship.params.viewonly "sqlalchemy.orm.relationship") automatically implies
      that [`relationship.sync_backref`](#sqlalchemy.orm.relationship.params.sync_backref "sqlalchemy.orm.relationship") is `False`.

      더 보기

      [`relationship.viewonly`](#sqlalchemy.orm.relationship.params.viewonly "sqlalchemy.orm.relationship")
    - **omit_join** –

      “selectin” 자동 조인 최적화를 수동으로 제어할 수 있게 합니다. SQLAlchemy 1.3에 추가된 “omit join” 기능을 비활성화하려면 `False`로 설정하고, 자동 최적화를 유지하려면 `None`으로 두세요.

      참고

      이 플래그는 `False`로만 설정할 수 있습니다. “omit_join” 최적화는 자동으로 감지되므로 `True`로 설정할 필요가 없으며, 감지되지 않으면 최적화가 지원되지 않는 것입니다.
    - **default** –

      [선언적 데이터클래스 매핑](dataclasses.md#orm-declarative-native-dataclasses) 전용이며, `__init__()` 메서드에서 매개변수의 기본값인 것처럼 동작할 관계의 불변 스칼라 기본값을 지정합니다. 이는 `uselist=False` 관계, 즉 다대일 또는 일대일에서만 지원되며, 이러한 관계에는 다른 불변 값이 유효하지 않으므로 스칼라 값 `None`만 지원합니다.

      버전 2.1에서 변경: [`relationship.default`](#sqlalchemy.orm.relationship.params.default "sqlalchemy.orm.relationship") 매개변수는 `None` 값만 지원합니다.
    - **init** – [선언적 데이터클래스 매핑](dataclasses.md#orm-declarative-native-dataclasses)에만 해당하며, 매핑된 어트리뷰트가 데이터클래스 과정이 생성하는 `__init__()` 메서드에 포함되어야 하는지 지정합니다.
    - **repr** – [선언적 데이터클래스 매핑](dataclasses.md#orm-declarative-native-dataclasses)에만 해당하며, 매핑된 어트리뷰트가 데이터클래스 과정이 생성하는 `__repr__()` 메서드에 포함되어야 하는지 지정합니다.
    - **default_factory** – [선언적 데이터클래스 매핑](dataclasses.md#orm-declarative-native-dataclasses)에만 해당하며, 데이터클래스 과정이 생성하는 `__init__()` 메서드의 일부로 실행될 기본값 생성 함수를 지정합니다.
    - **compare** –

      [선언적 데이터클래스 매핑](dataclasses.md#orm-declarative-native-dataclasses)에만 해당하며, 매핑된 클래스의 `__eq__()` 및 `__ne__()` 메서드를 생성할 때 이 필드를 비교 연산에 포함해야 하는지 나타냅니다.

      버전 2.0.0b4에 추가.
    - **kw_only** – [선언적 데이터클래스 매핑](dataclasses.md#orm-declarative-native-dataclasses)에만 해당하며, `__init__()`를 생성할 때 이 필드를 키워드 전용으로 표시해야 하는지 나타냅니다.
    - **hash** –

      [선언적 데이터클래스 매핑](dataclasses.md#orm-declarative-native-dataclasses)에만 해당하며, 매핑된 클래스의 `__hash__()` 메서드를 생성할 때 이 필드를 포함할지 제어합니다.

      버전 2.0.36에 추가.
    - **dataclass_metadata** –

      [선언적 데이터클래스 매핑](dataclasses.md#orm-declarative-native-dataclasses)에만 해당하며, 생성된 데이터클래스 필드에 연결할 메타데이터를 제공합니다.

      버전 2.0.42에 추가.

***function* sqlalchemy.orm.backref(*name: str*, *kwargs: Any*) → ORMBackrefArgument**
  [`relationship.backref`](#sqlalchemy.orm.relationship.params.backref "sqlalchemy.orm.relationship") 매개변수를 사용할 때, 새 [`relationship()`](#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")이 생성될 때 사용할 특정 매개변수를 제공합니다.

  예를 들면 다음과 같습니다:

  ```python
  "items": relationship(SomeItem, backref=backref("parent", lazy="subquery"))
  ```

  [`relationship.backref`](#sqlalchemy.orm.relationship.params.backref "sqlalchemy.orm.relationship") 매개변수는 일반적으로 레거시로 간주됩니다. 최신 애플리케이션에서는 [`relationship.back_populates`](#sqlalchemy.orm.relationship.params.back_populates "sqlalchemy.orm.relationship") 매개변수를 사용하여 서로 연결된 명시적 [`relationship()`](#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소를 사용하는 것이 좋습니다.

  더 보기

  [레거시 ‘backref’ 관계 매개변수 사용하기](backref.md#relationships-backref) - backref에 관한 배경 설명

***function* sqlalchemy.orm.dynamic_loader(*argument: _RelationshipArgumentType[Any] | None = None*, *kw: Any*) → [RelationshipProperty](internals.md#sqlalchemy.orm.RelationshipProperty "sqlalchemy.orm.RelationshipProperty")[Any]**
  동적으로 로딩하는 매퍼 프로퍼티를 생성합니다.

  이는 본질적으로 [`relationship()`](#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 `lazy='dynamic'` 인수를 사용하는 것과 같습니다:

  ```python
  dynamic_loader(SomeClass)

  # is the same as

  relationship(SomeClass, lazy="dynamic")
  ```

  동적 로딩에 관한 자세한 내용은 [동적 관계 로더](large_collections.md#dynamic-relationship) 절을 참고하세요.

***function* sqlalchemy.orm.foreign(*expr: _CEA*) → _CEA**
  primaryjoin 표현식의 일부에 ‘foreign’ 애너테이션을 지정합니다.

  사용에 관한 설명은 [사용자 정의 외래 조건 만들기](join_conditions.md#relationship-custom-foreign) 절을 참고하세요.

  더 보기

  [사용자 정의 외래 조건 만들기](join_conditions.md#relationship-custom-foreign)

  [`remote()`](#sqlalchemy.orm.remote "sqlalchemy.orm.remote")

***function* sqlalchemy.orm.remote(*expr: _CEA*) → _CEA**
  primaryjoin 표현식의 일부에 ‘remote’ 애너테이션을 지정합니다.

  사용에 관한 설명은 [사용자 정의 외래 조건 만들기](join_conditions.md#relationship-custom-foreign) 절을 참고하세요.

  더 보기

  [사용자 정의 외래 조건 만들기](join_conditions.md#relationship-custom-foreign)

  [`foreign()`](#sqlalchemy.orm.foreign "sqlalchemy.orm.foreign")
