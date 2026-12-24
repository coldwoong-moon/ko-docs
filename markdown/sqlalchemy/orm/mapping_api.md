<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/mapping_api.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 클래스 매핑 API

| 객체 이름 | 설명 |
| --- | --- |
| [add_mapped_attribute](#sqlalchemy.orm.add_mapped_attribute)(target, key, attr) | ORM 매핑된 클래스에 새 매핑된 어트리뷰트를 추가합니다. |
| [as_declarative](#sqlalchemy.orm.as_declarative)(**kw) | 주어진 클래스를 [`declarative_base()`](#sqlalchemy.orm.declarative_base "sqlalchemy.orm.declarative_base")로 변환하는 클래스 데코레이터입니다. |
| [as_typed_table](#sqlalchemy.orm.as_typed_table)(cls[, typed_columns_cls]) | 주어진 ORM 모델에서 타입이 지정된 [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")를 반환합니다. |
| [class_mapper](#sqlalchemy.orm.class_mapper)(class_[, configure]) | 클래스가 주어지면 해당 키와 연관된 기본 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")를 반환합니다. |
| [clear_mappers](#sqlalchemy.orm.clear_mappers)() | 모든 클래스에서 모든 매퍼를 제거합니다. |
| [column_property](#sqlalchemy.orm.column_property)(column, *additional_columns, [group, deferred, raiseload, comparator_factory, init, repr, default, default_factory, compare, kw_only, hash, active_history, expire_on_flush, info, doc, dataclass_metadata]) | 매핑과 함께 사용할 열 수준 프로퍼티를 제공합니다. |
| [configure_mappers](#sqlalchemy.orm.configure_mappers)() | 지금까지 모든 [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 컬렉션에서 생성된 모든 매퍼의 매퍼 간 관계를 초기화합니다. |
| [declarative_base](#sqlalchemy.orm.declarative_base)(*, [metadata, mapper, cls, name, class_registry, type_annotation_map, constructor, metaclass]) | 선언형 클래스 정의를 위한 기본 클래스를 생성합니다. |
| [DeclarativeBase](#sqlalchemy.orm.DeclarativeBase) | 선언형 클래스 정의에 사용하는 기본 클래스입니다. |
| [DeclarativeBaseNoMeta](#sqlalchemy.orm.DeclarativeBaseNoMeta) | [`DeclarativeBase`](#sqlalchemy.orm.DeclarativeBase "sqlalchemy.orm.DeclarativeBase")와 같지만, 새 어트리뷰트를 가로채기 위해 메타클래스를 사용하지 않습니다. |
| [declared_attr](#sqlalchemy.orm.declared_attr) | 클래스 수준 메서드를 매핑된 프로퍼티 또는 선언형 지시자의 정의를 나타내는 것으로 표시합니다. |
| [has_inherited_table](#sqlalchemy.orm.has_inherited_table)(cls) | 클래스가 주어지면, 상속하는 클래스 중 하나라도 매핑된 테이블이 있으면 True를, 그렇지 않으면 False를 반환합니다. |
| [identity_key](#sqlalchemy.orm.util.identity_key)([class_, ident], *, [instance, row, identity_token]) | [`Session.identity_map`](session_api.md#sqlalchemy.orm.Session.identity_map "sqlalchemy.orm.Session.identity_map") 딕셔너리에서 키로 사용되는 “아이덴티티 키” 튜플을 생성합니다. |
| [mapped_as_dataclass](#sqlalchemy.orm.mapped_as_dataclass)(registry, *, [init, repr, eq, order, unsafe_hash, match_args, kw_only, dataclass_callable]) | mypy와의 호환성이 더 좋을 수 있는, [`registry.mapped_as_dataclass()`](#sqlalchemy.orm.registry.mapped_as_dataclass "sqlalchemy.orm.registry.mapped_as_dataclass")의 독립 함수 형태입니다. |
| [mapped_column](#sqlalchemy.orm.mapped_column)([__name_pos, __type_pos], *args, [init, repr, default, default_factory, compare, kw_only, hash, nullable, primary_key, deferred, deferred_group, deferred_raiseload, use_existing_column, name, type_, autoincrement, doc, key, index, unique, info, onupdate, insert_default, server_default, server_onupdate, active_history, quote, system, comment, sort_order, dataclass_metadata], **kw) | [선언형 테이블](declarative_tables.md#orm-declarative-table) 구성 안에서 사용할 새 ORM 매핑된 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 구성 요소를 선언합니다. |
| [MappedAsDataclass](#sqlalchemy.orm.MappedAsDataclass) | 이 클래스를 매핑할 때 데이터클래스로도 변환하도록 나타내는 믹스인 클래스입니다. |
| [MappedClassProtocol](#sqlalchemy.orm.MappedClassProtocol) | SQLAlchemy 매핑된 클래스를 나타내는 프로토콜입니다. |
| [Mapper](#sqlalchemy.orm.Mapper) | 클래스에 대한 ORM 연산이 진행될 수 있도록 Python 클래스와 데이터베이스 테이블 또는 기타 관계형 구조 사이의 연관을 정의합니다. |
| [object_mapper](#sqlalchemy.orm.object_mapper)(instance) | 객체가 주어지면 객체 인스턴스와 연관된 기본 Mapper를 반환합니다. |
| [orm_insert_sentinel](#sqlalchemy.orm.orm_insert_sentinel)([name, type_], *, [default, omit_from_statements]) | 이른바 [센티널](../glossary.md#term-sentinel) 열을 생성하는 대리 [`mapped_column()`](#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")을 제공하여, 달리 조건에 맞는 기본 키 구성이 없는 테이블에서 결정적인 RETURNING 정렬을 사용하는 효율적인 대량 삽입을 허용합니다. |
| [polymorphic_union](#sqlalchemy.orm.polymorphic_union)(table_map, typecolname[, aliasname, cast_nulls]) | 다형적 매퍼가 사용하는 `UNION` 문을 생성합니다. |
| [reconstructor](#sqlalchemy.orm.reconstructor)(fn) | 메서드를 ‘reconstructor’ 훅으로 데코레이트합니다. |
| [registry](#sqlalchemy.orm.registry) | 클래스를 매핑하기 위한 일반화된 레지스트리입니다. |
| [synonym_for](#sqlalchemy.orm.synonym_for)(name[, map_column]) | Python 디스크립터와 함께 [`synonym()`](mapped_attributes.md#sqlalchemy.orm.synonym "sqlalchemy.orm.synonym") 어트리뷰트를 생성하는 데코레이터입니다. |
| [Unmapped](#sqlalchemy.orm.Unmapped) | 매핑된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 일부이지만 ORM이 매핑하지 않는 데이터베이스 열을 나타냅니다. |
| [unmapped_column](#sqlalchemy.orm.unmapped_column)([__name_pos, __type_pos], *args, [init, nullable, primary_key, autoincrement, use_existing_column, name, type_, index, unique, info, default, insert_default, onupdate, server_default, server_onupdate, quote, system, comment, sort_order], **kw) | [선언형 테이블](declarative_tables.md#orm-declarative-table) 매핑에서 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 일부이지만 ORM이 매핑하지 않는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 선언합니다. |
| [unmapped_dataclass](#sqlalchemy.orm.unmapped_dataclass)([__cls], *, [init, repr, eq, order, unsafe_hash, match_args, kw_only, dataclass_callable]) | [`mapped_as_dataclass()`](#sqlalchemy.orm.mapped_as_dataclass "sqlalchemy.orm.mapped_as_dataclass") 데코레이터를 기반으로 하는 매핑된 클래스 계층 구조 안에서 데이터클래스와 호환되는 믹스인을 생성할 수 있게 하는 데코레이터입니다. |

***function* sqlalchemy.orm.add_mapped_attribute(*target: Type[_O]*, *key: str*, *attr: [MapperProperty](internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")[Any]*) → None**
  ORM 매핑된 클래스에 새 매핑된 어트리뷰트를 추가합니다.

  예를 들면 다음과 같습니다:

  ```python
  add_mapped_attribute(User, "addresses", relationship(Address))
  ```

  이는 어트리뷰트 설정 연산을 가로채는 선언형 메타클래스를 사용하지 않는 ORM 매핑에 사용할 수 있습니다.

  버전 2.0에 추가.

***function* sqlalchemy.orm.as_declarative(*kw: Any*) → Callable[[Type[_T]], Type[_T]]**
  주어진 클래스를 [`declarative_base()`](#sqlalchemy.orm.declarative_base "sqlalchemy.orm.declarative_base")로 변환하는 클래스 데코레이터입니다.

  이 함수는 먼저 [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry")를 자동으로 생성한 다음 데코레이터를 호출하는 방식으로 [`registry.as_declarative_base()`](#sqlalchemy.orm.registry.as_declarative_base "sqlalchemy.orm.registry.as_declarative_base") 메서드를 활용합니다.

  예를 들면 다음과 같습니다:

  ```python
  from sqlalchemy.orm import as_declarative

  @as_declarative()
  class Base:
      @declared_attr
      def __tablename__(cls):
          return cls.__name__.lower()

      id = Column(Integer, primary_key=True)

  class MyMappedClass(Base): ...
  ```

  더 보기

  [`registry.as_declarative_base()`](#sqlalchemy.orm.registry.as_declarative_base "sqlalchemy.orm.registry.as_declarative_base")

***function* sqlalchemy.orm.class_mapper(*class_: Type[_O]*, *configure: bool = True*) → [Mapper](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")[_O]**
  클래스가 주어지면 해당 키와 연관된 기본 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")를 반환합니다.

  주어진 클래스에 구성된 매핑이 없으면 [`UnmappedClassError`](exceptions.md#sqlalchemy.orm.exc.UnmappedClassError "sqlalchemy.orm.exc.UnmappedClassError")를, 클래스가 아닌 객체를 전달하면 [`ArgumentError`](../core/exceptions.md#sqlalchemy.exc.ArgumentError "sqlalchemy.exc.ArgumentError")를 발생시킵니다.

  동등한 기능을 다음과 같이 [`inspect()`](../core/inspection.md#sqlalchemy.inspect "sqlalchemy.inspect") 함수를 통해 사용할 수 있습니다:

  ```python
  inspect(some_mapped_class)
  ```

  클래스가 매핑되지 않은 경우 검사 시스템을 사용하면 [`sqlalchemy.exc.NoInspectionAvailable`](../core/exceptions.md#sqlalchemy.exc.NoInspectionAvailable "sqlalchemy.exc.NoInspectionAvailable")이 발생합니다.

***function* sqlalchemy.orm.clear_mappers() → None**
  모든 클래스에서 모든 매퍼를 제거합니다.

  버전 1.4에서 변경: 이제 이 함수는 모든 [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 객체를 찾아 각각의 [`registry.dispose()`](#sqlalchemy.orm.registry.dispose "sqlalchemy.orm.registry.dispose") 메서드를 호출합니다.

  이 함수는 클래스에서 모든 계측을 제거하고 연관된 매퍼를 폐기합니다. 호출되면 클래스는 매핑이 해제되며 나중에 새 매퍼로 다시 매핑할 수 있습니다.

  [`clear_mappers()`](#sqlalchemy.orm.clear_mappers "sqlalchemy.orm.clear_mappers")는 일반적인 용도가 *아닙니다*. 매우 특수한 테스트 시나리오 외에는 유효한 용도가 말 그대로 없기 때문입니다. 일반적으로 매퍼는 사용자 정의 클래스의 영구적인 구조적 구성 요소이며, 클래스와 별개로 폐기되는 일이 없습니다. 매핑된 클래스 자체가 가비지 컬렉션되면 그 매퍼도 자동으로 폐기됩니다. 따라서 [`clear_mappers()`](#sqlalchemy.orm.clear_mappers "sqlalchemy.orm.clear_mappers")는 같은 클래스를 다른 매핑으로 재사용하는 테스트 스위트에서만 사용하며, 이 자체가 매우 드문 사용 사례입니다. 실제로 이러한 사용 사례는 SQLAlchemy 자체의 테스트 스위트, 그리고 고정된 클래스 집합에 대해 매퍼 생성의 다양한 조합을 테스트하려는 다른 ORM 확장 라이브러리의 테스트 스위트 정도뿐입니다.

***function* sqlalchemy.orm.column_property(*column: _ORMColumnExprArgument[_T]*, additional_columns: _ORMColumnExprArgument[Any]*, *group: str | None = None*, *deferred: bool = False*, *raiseload: bool = False*, *comparator_factory: Type[[PropComparator](internals.md#sqlalchemy.orm.PropComparator "sqlalchemy.orm.PropComparator")[_T]] | None = None*, *init: _NoArg | bool = _NoArg.NO_ARG*, *repr: _NoArg | bool = _NoArg.NO_ARG*, *default: Any | None = _NoArg.NO_ARG*, *default_factory: _NoArg | Callable[[], _T] = _NoArg.NO_ARG*, *compare: _NoArg | bool = _NoArg.NO_ARG*, *kw_only: _NoArg | bool = _NoArg.NO_ARG*, *hash: _NoArg | bool | None = _NoArg.NO_ARG*, *active_history: bool = False*, *expire_on_flush: bool = True*, *info: _InfoType | None = None*, *doc: str | None = None*, *dataclass_metadata: _NoArg | Mapping[Any, Any] | None = _NoArg.NO_ARG*) → [MappedSQLExpression](internals.md#sqlalchemy.orm.MappedSQLExpression "sqlalchemy.orm.MappedSQLExpression")[_T]**
  매핑과 함께 사용할 열 수준 프로퍼티를 제공합니다.

  선언형 매핑에서 [`column_property()`](#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")는 읽기 전용 SQL 표현식을 매핑된 클래스에 매핑하는 데 사용됩니다.

  명령형 매핑을 사용할 때 [`column_property()`](#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")는 추가 기능과 함께 테이블 열을 매핑하는 역할도 맡습니다. 완전한 선언형 매핑을 사용할 때는 이 목적에 [`mapped_column()`](#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소를 사용해야 합니다.

  선언형 데이터클래스 매핑에서 [`column_property()`](#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")는 **읽기 전용**으로 간주되며 데이터클래스 `__init__()` 생성자에 포함되지 않습니다.

  [`column_property()`](#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property") 함수는 [`ColumnProperty`](internals.md#sqlalchemy.orm.ColumnProperty "sqlalchemy.orm.ColumnProperty")의 인스턴스를 반환합니다.

  더 보기

  [column_property 사용하기](mapped_sql_expr.md#mapper-column-property-sql-expressions) - SQL 표현식을 매핑하기 위한 [`column_property()`](#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")의 일반적인 사용법

  [명령형 테이블 열에 로드, 영속화, 매핑 옵션 적용하기](declarative_tables.md#orm-imperative-table-column-options) - 일반 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체에 추가 옵션을 적용하기 위해 명령형 테이블 매핑과 함께 [`column_property()`](#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")를 사용하는 방법

  **매개변수:**
    - ***cols** – 매핑할 Column 객체의 리스트입니다.
    - **active_history=False** – 쓰기 가능해야 하는 열 기반 어트리뷰트에 대해, 명령형 테이블 매핑 또는 레거시 스타일의 선언형 매핑(즉 [`mapped_column()`](#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")으로 업그레이드되지 않은 것)에만 사용합니다. 선언형 매핑에는 [`mapped_column.active_history`](#sqlalchemy.orm.mapped_column.params.active_history "sqlalchemy.orm.mapped_column")와 함께 [`mapped_column()`](#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")을 사용하세요. 기능에 관한 자세한 내용은 해당 매개변수를 참고하세요.
    - **comparator_factory** – 비교 연산에 대한 사용자 정의 SQL 절 생성을 제공하는, [`Comparator`](internals.md#sqlalchemy.orm.ColumnProperty.Comparator "sqlalchemy.orm.ColumnProperty.Comparator")를 확장하는 클래스입니다.
    - **group** – 지연된 것으로 표시될 때 이 프로퍼티의 그룹 이름입니다.
    - **deferred** – True이면 열 프로퍼티가 “지연”됩니다. 즉 즉시 로드되지 않고 인스턴스에서 어트리뷰트에 처음 접근할 때 로드됩니다. [`deferred()`](queryguide/columns.md#sqlalchemy.orm.deferred "sqlalchemy.orm.deferred")도 참고하세요.
    - **doc** – 클래스에 바인딩된 디스크립터의 doc으로 적용할 선택적 문자열입니다.
    - **expire_on_flush=True** – 플러시 시 만료를 비활성화합니다. (단일 테이블에 바인딩된 열이 아니라) SQL 표현식을 참조하는 column_property()는 “읽기 전용” 프로퍼티로 간주됩니다. 여기에 값을 채워도 데이터 상태에는 영향이 없으며, 데이터베이스 상태만 반환할 수 있습니다. 이러한 이유로 부모 객체가 플러시에 관련될 때마다, 즉 플러시 안에서 어떤 종류든 “더티” 상태를 가질 때마다 column_property()의 값이 만료됩니다. 이 매개변수를 `False`로 설정하면 플러시가 진행된 후 기존 값을 그대로 두는 효과가 있습니다. 다만 기본 만료 설정을 사용하는 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 [`Session.commit()`](session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 호출 후 여전히 모든 어트리뷰트를 만료시킨다는 점에 유의하세요.
    - **info** – 이 객체의 [`MapperProperty.info`](internals.md#sqlalchemy.orm.MapperProperty.info "sqlalchemy.orm.MapperProperty.info") 어트리뷰트에 채워질 선택적 데이터 딕셔너리입니다.
    - **raiseload** –

      True이면 지연이 해제될 때 열이 값을 로드하지 않고 오류를 발생시켜야 함을 나타냅니다. raiseload=False와 함께 [`deferred()`](queryguide/columns.md#sqlalchemy.orm.deferred "sqlalchemy.orm.deferred") 옵션을 사용하여 쿼리 시점에 변경할 수 있습니다.

      버전 1.4에 추가.

      더 보기

      [raiseload로 지연된 열 로드 방지하기](queryguide/columns.md#orm-queryguide-deferred-raiseload)
    - **init** – [선언적 데이터클래스 매핑](dataclasses.md#orm-declarative-native-dataclasses)에만 해당하며, 매핑된 어트리뷰트가 데이터클래스 과정이 생성하는 `__init__()` 메서드에 포함되어야 하는지 지정합니다.
    - **repr** – [선언적 데이터클래스 매핑](dataclasses.md#orm-declarative-native-dataclasses)에만 해당하며, 매핑된 어트리뷰트가 데이터클래스 과정이 생성하는 `__repr__()` 메서드에 포함되어야 하는지 지정합니다.
    - **default_factory** –

      [선언적 데이터클래스 매핑](dataclasses.md#orm-declarative-native-dataclasses)에만 해당하며, 데이터클래스 과정이 생성하는 `__init__()` 메서드의 일부로 실행될 기본값 생성 함수를 지정합니다.

      더 보기

      [default, default_factory, insert_default는 무엇이며 어떤 것을 사용해야 하나요?](../faq/ormconfiguration.md#defaults-default-factory-insert-default)

      [`mapped_column.default`](#sqlalchemy.orm.mapped_column.params.default "sqlalchemy.orm.mapped_column")

      [`mapped_column.insert_default`](#sqlalchemy.orm.mapped_column.params.insert_default "sqlalchemy.orm.mapped_column")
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

***function* sqlalchemy.orm.configure_mappers() → None**
  지금까지 모든 [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 컬렉션에서 생성된 모든 매퍼의 매퍼 간 관계를 초기화합니다.

  구성 단계는 매핑된 클래스 사이의 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 연결을 조정하고 초기화하며, ORM 확장이나 사용자 정의 확장 훅이 사용할 수 있는 [`MapperEvents.before_configured()`](events.md#sqlalchemy.orm.MapperEvents.before_configured "sqlalchemy.orm.MapperEvents.before_configured") 및 [`MapperEvents.after_configured()`](events.md#sqlalchemy.orm.MapperEvents.after_configured "sqlalchemy.orm.MapperEvents.after_configured")와 같은 구성 이벤트를 호출하는 데 사용됩니다.

  매퍼 구성은 일반적으로 특정 [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry")의 매핑이 처음 사용될 때, 그리고 매핑이 사용되고 아직 구성되지 않은 추가 매퍼가 생성되어 있을 때마다 자동으로 호출됩니다. 그러나 자동 구성 과정은 대상 매퍼를 포함하는 [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry")와 그것이 의존할 수 있는 관련 [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 객체에만 국한됩니다. 이는 특정 [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry")에서 [`registry.configure()`](#sqlalchemy.orm.registry.configure "sqlalchemy.orm.registry.configure") 메서드를 호출하는 것과 동등합니다.

  반면 [`configure_mappers()`](#sqlalchemy.orm.configure_mappers "sqlalchemy.orm.configure_mappers") 함수는 메모리에 존재하는 모든 [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 객체에서 구성 과정을 호출하며, 서로 관련된 개별 [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 객체가 많이 사용되는 시나리오에 유용할 수 있습니다.

  버전 1.4에서 변경: SQLAlchemy 1.4.0b2부터 이 함수는 [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry")별로 동작하며, 존재하는 모든 [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 객체를 찾아 각각에서 [`registry.configure()`](#sqlalchemy.orm.registry.configure "sqlalchemy.orm.registry.configure") 메서드를 호출합니다. 매퍼 구성을 특정 [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 및/또는 선언형 기본 클래스에 로컬인 것으로 제한하려면 [`registry.configure()`](#sqlalchemy.orm.registry.configure "sqlalchemy.orm.registry.configure") 메서드를 사용하는 것이 나을 수 있습니다.

  자동 구성이 호출되는 시점에는 매핑된 클래스가 인스턴스로 인스턴스화될 때와, [`Session.query()`](session_api.md#sqlalchemy.orm.Session.query "sqlalchemy.orm.Session.query") 또는 ORM이 활성화된 문을 사용하는 [`Session.execute()`](session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")로 ORM 쿼리가 내보내질 때가 포함됩니다.

  매퍼 구성 과정은 [`configure_mappers()`](#sqlalchemy.orm.configure_mappers "sqlalchemy.orm.configure_mappers")로 호출되든 [`registry.configure()`](#sqlalchemy.orm.registry.configure "sqlalchemy.orm.registry.configure")에서 호출되든, 매퍼 구성 단계를 보강하는 데 사용할 수 있는 여러 이벤트 훅을 제공합니다. 이러한 훅은 다음과 같습니다.

  - [`MapperEvents.before_configured()`](events.md#sqlalchemy.orm.MapperEvents.before_configured "sqlalchemy.orm.MapperEvents.before_configured") - [`configure_mappers()`](#sqlalchemy.orm.configure_mappers "sqlalchemy.orm.configure_mappers") 또는 [`registry.configure()`](#sqlalchemy.orm.registry.configure "sqlalchemy.orm.registry.configure")가 작업을 수행하기 전에 한 번 호출됩니다. 연산이 진행되기 전에 추가 옵션, 프로퍼티 또는 관련 매핑을 설정하는 데 사용할 수 있습니다.
  - [`RegistryEvents.before_configured()`](events.md#sqlalchemy.orm.RegistryEvents.before_configured "sqlalchemy.orm.RegistryEvents.before_configured") - [`MapperEvents.before_configured()`](events.md#sqlalchemy.orm.MapperEvents.before_configured "sqlalchemy.orm.MapperEvents.before_configured")와 비슷하지만 특정 [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry")에 국한됩니다.

    버전 2.1에 추가: - added [`RegistryEvents.before_configured()`](events.md#sqlalchemy.orm.RegistryEvents.before_configured "sqlalchemy.orm.RegistryEvents.before_configured")
  - [`MapperEvents.mapper_configured()`](events.md#sqlalchemy.orm.MapperEvents.mapper_configured "sqlalchemy.orm.MapperEvents.mapper_configured") - 과정 안에서 각 개별 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 구성될 때 호출됩니다. 아직 구성되지 않은 다른 매퍼가 설정하는 backref를 제외한 모든 매퍼 상태를 포함합니다.
  - [`MapperEvents.after_configured()`](events.md#sqlalchemy.orm.MapperEvents.after_configured "sqlalchemy.orm.MapperEvents.after_configured") - [`configure_mappers()`](#sqlalchemy.orm.configure_mappers "sqlalchemy.orm.configure_mappers") 또는 [`registry.configure()`](#sqlalchemy.orm.registry.configure "sqlalchemy.orm.registry.configure")가 완료된 후 한 번 호출됩니다. 이 단계에서 구성 연산의 범위에 속하는 모든 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체는 완전히 구성되어 있습니다. 호출하는 애플리케이션에는 아직 임포트되지 않은 모듈에 있는 경우처럼 아직 생성되지 않은 다른 매핑이 있을 수 있고, 현재 구성 범위에 속하지 않는 다른 [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 컬렉션에 있는 경우 아직 구성되지 않은 매핑이 있을 수도 있다는 점에 유의하세요.
  - [`RegistryEvents.after_configured()`](events.md#sqlalchemy.orm.RegistryEvents.after_configured "sqlalchemy.orm.RegistryEvents.after_configured") - [`MapperEvents.after_configured()`](events.md#sqlalchemy.orm.MapperEvents.after_configured "sqlalchemy.orm.MapperEvents.after_configured")와 비슷하지만 특정 [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry")에 국한됩니다.

    버전 2.1에 추가: - added [`RegistryEvents.after_configured()`](events.md#sqlalchemy.orm.RegistryEvents.after_configured "sqlalchemy.orm.RegistryEvents.after_configured")

***function* sqlalchemy.orm.declarative_base(*, *metadata: Optional[MetaData] = None*, *mapper: Optional[Callable[...*, *Mapper[Any]]] = None*, *cls: Type[Any] = <class 'object'>*, *name: str = 'Base'*, *class_registry: Optional[clsregistry._ClsRegistryType] = None*, *type_annotation_map: Optional[_TypeAnnotationMapType] = None*, *constructor: Callable[...*, *None] = <function _declarative_constructor>*, *metaclass: Type[Any] = <class 'sqlalchemy.orm.decl_api.DeclarativeMeta'>*) → Any**
  선언형 클래스 정의를 위한 기본 클래스를 생성합니다.

  새 기본 클래스에는, 클래스와 클래스의 모든 서브클래스에 선언적으로 제공된 정보를 기반으로 적절한 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 생성하고 적절한 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 호출을 수행하는 메타클래스가 지정됩니다.

  버전 2.0에서 변경: [`declarative_base()`](#sqlalchemy.orm.declarative_base "sqlalchemy.orm.declarative_base") 함수는 새 [`DeclarativeBase`](#sqlalchemy.orm.DeclarativeBase "sqlalchemy.orm.DeclarativeBase") 클래스로 대체되었다는 점에 유의하세요. 이 클래스는 함수의 반환값이 아니라 서브클래싱을 사용하여 새 “기본” 클래스를 생성합니다. 이를 통해 [**PEP 484**](https://peps.python.org/pep-0484/) 타입 지정 도구와 호환되는 접근 방식을 사용할 수 있습니다.

  [`declarative_base()`](#sqlalchemy.orm.declarative_base "sqlalchemy.orm.declarative_base") 함수는 [`registry.generate_base()`](#sqlalchemy.orm.registry.generate_base "sqlalchemy.orm.registry.generate_base") 메서드 사용의 축약 버전입니다. 즉 다음은:

  ```python
  from sqlalchemy.orm import declarative_base

  Base = declarative_base()
  ```

  다음과 동등합니다:

  ```python
  from sqlalchemy.orm import registry

  mapper_registry = registry()
  Base = mapper_registry.generate_base()
  ```

  자세한 내용은 [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 및 [`registry.generate_base()`](#sqlalchemy.orm.registry.generate_base "sqlalchemy.orm.registry.generate_base")의 docstring을 참고하세요.

  버전 1.4에서 변경: 이제 [`declarative_base()`](#sqlalchemy.orm.declarative_base "sqlalchemy.orm.declarative_base") 함수는 더 일반적인 [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 클래스를 특수화한 것입니다. 이 함수는 또한 `declarative.ext` 패키지에서 `sqlalchemy.orm` 패키지로 이동했습니다.

  **매개변수:**
    - **metadata** – 선택적 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 인스턴스입니다. 기본 클래스의 서브클래스가 암묵적으로 선언하는 모든 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체는 이 MetaData를 공유합니다. 제공하지 않으면 MetaData 인스턴스가 생성됩니다. [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 인스턴스는 생성된 선언형 기본 클래스의 `metadata` 어트리뷰트를 통해 사용할 수 있습니다.
    - **mapper** – 선택적 콜러블이며, 기본값은 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")입니다. 서브클래스를 해당 Table에 매핑하는 데 사용됩니다.
    - **cls** – 기본값은 `object`입니다. 생성된 선언형 기본 클래스의 기반으로 사용할 타입입니다. 클래스 또는 클래스의 튜플일 수 있습니다.
    - **name** – 기본값은 `Base`입니다. 생성된 클래스의 표시 이름입니다. 이를 사용자 정의하는 것은 필수가 아니지만 트레이스백과 디버깅에서 명확성을 높일 수 있습니다.
    - **constructor** – 자체 `__init__`이 없는 매핑된 클래스의 `__init__` 함수 구현을 지정합니다. 기본값은 선언된 필드와 관계에 대한 **kwargs를 인스턴스에 할당하는 구현입니다. `None`을 제공하면 __init__이 제공되지 않으며, 생성은 일반적인 Python 의미 체계를 통해 cls.__init__으로 대체됩니다.
    - **class_registry** – [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 등에서 문자열 이름을 사용하여 클래스를 식별할 때 클래스 이름 -> 매핑된 클래스의 레지스트리 역할을 하는 선택적 딕셔너리입니다. 둘 이상의 선언형 기본 클래스가 같은 클래스 이름 레지스트리를 공유하여 기본 클래스 간 관계를 단순화할 수 있게 합니다.
    - **type_annotation_map** –

      Python 타입에서 SQLAlchemy [`TypeEngine`](../core/type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스 또는 인스턴스로의 선택적 딕셔너리입니다. 이는 [`MappedColumn`](internals.md#sqlalchemy.orm.MappedColumn "sqlalchemy.orm.MappedColumn") 구성 요소가 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 타입 안의 어노테이션을 기반으로 열 타입을 생성하는 데만 사용합니다.

      버전 2.0에 추가.

      더 보기

      [타입 맵 사용자 정의하기](declarative_tables.md#orm-declarative-mapped-column-type-map)
    - **metaclass** – 기본값은 `DeclarativeMeta`입니다. 생성된 선언형 기본 클래스의 메타 타입으로 사용할 메타클래스 또는 __metaclass__와 호환되는 콜러블입니다.

  더 보기

  [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry")

***class* sqlalchemy.orm.DeclarativeBase**
  *상속 원본*: `sqlalchemy.inspection.Inspectable`, `sqlalchemy.orm.decl_api._DeclarativeTyping`

  선언형 클래스 정의에 사용하는 기본 클래스입니다.

  [`DeclarativeBase`](#sqlalchemy.orm.DeclarativeBase "sqlalchemy.orm.DeclarativeBase")를 사용하면 타입 검사기와 호환되는 방식으로 새 선언형 기본 클래스를 생성할 수 있습니다:

  ```python
  from sqlalchemy.orm import DeclarativeBase

  class Base(DeclarativeBase):
      pass
  ```

  이제 위 `Base` 클래스를 새 선언형 매핑의 기반으로 사용할 수 있습니다. 상위 클래스는 새 클래스를 설정하기 위해 `__init_subclass__()` 메서드를 활용하며 메타클래스는 사용되지 않습니다.

  처음 사용될 때 [`DeclarativeBase`](#sqlalchemy.orm.DeclarativeBase "sqlalchemy.orm.DeclarativeBase") 클래스는 명시적으로 제공된 것이 없으면 기본 클래스와 함께 사용할 새 [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry")를 인스턴스화합니다. [`DeclarativeBase`](#sqlalchemy.orm.DeclarativeBase "sqlalchemy.orm.DeclarativeBase") 클래스는 이 레지스트리 생성의 매개변수 역할을 하는 클래스 수준 어트리뷰트를 지원합니다. 예를 들어 특정 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션과 [`registry.type_annotation_map`](#sqlalchemy.orm.registry.params.type_annotation_map "sqlalchemy.orm.registry")의 특정 값을 나타낼 수 있습니다:

  ```python
  from typing import Annotated

  from sqlalchemy import BigInteger
  from sqlalchemy import MetaData
  from sqlalchemy import String
  from sqlalchemy.orm import DeclarativeBase

  bigint = Annotated[int, "bigint"]
  my_metadata = MetaData()

  class Base(DeclarativeBase):
      metadata = my_metadata
      type_annotation_map = {
          str: String().with_variant(String(255), "mysql", "mariadb"),
          bigint: BigInteger(),
      }
  ```

  지정할 수 있는 클래스 수준 어트리뷰트는 다음과 같습니다.

  **매개변수:**
    - **metadata** – 선택적 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션입니다. [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry")가 자동으로 생성되면 이 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션이 생성에 사용됩니다. 그렇지 않으면 로컬 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션이 [`DeclarativeBase.registry`](#sqlalchemy.orm.DeclarativeBase.params.registry "sqlalchemy.orm.DeclarativeBase") 매개변수를 사용하여 전달된 기존 [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry")가 사용하는 것을 대체합니다.
    - **type_annotation_map** – [`registry.type_annotation_map`](#sqlalchemy.orm.registry.params.type_annotation_map "sqlalchemy.orm.registry")으로 [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry")에 전달될 선택적 타입 어노테이션 맵입니다.
    - **registry** – 기존 [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry")를 직접 제공합니다.

  버전 2.0에 추가: [**PEP 484**](https://peps.python.org/pep-0484/) 타입 검사기도 인식하는 방식으로 선언형 기본 클래스를 생성할 수 있도록 [`DeclarativeBase`](#sqlalchemy.orm.DeclarativeBase "sqlalchemy.orm.DeclarativeBase")를 추가했습니다. 그 결과 [`DeclarativeBase`](#sqlalchemy.orm.DeclarativeBase "sqlalchemy.orm.DeclarativeBase") 및 기타 서브클래싱 지향 API는, 반환되는 기본 클래스를 플러그인 없이는 타입 검사기가 인식할 수 없는 이전의 “함수가 반환하는 클래스” API, 즉 [`declarative_base()`](#sqlalchemy.orm.declarative_base "sqlalchemy.orm.declarative_base") 및 [`registry.generate_base()`](#sqlalchemy.orm.registry.generate_base "sqlalchemy.orm.registry.generate_base")를 대체하는 것으로 보아야 합니다.

  **__init__ 동작**

  일반 Python 클래스에서 클래스 계층 구조의 가장 기본이 되는 `__init__()` 메서드는 인수를 받지 않는 `object.__init__()`입니다. 그러나 [`DeclarativeBase`](#sqlalchemy.orm.DeclarativeBase "sqlalchemy.orm.DeclarativeBase") 서브클래스가 처음 선언될 때, 이미 `__init__()` 메서드가 없으면 클래스에 [`registry.constructor`](#sqlalchemy.orm.registry.params.constructor "sqlalchemy.orm.registry") 생성자 함수에 연결되는 `__init__()` 메서드가 지정됩니다. 이는 키워드 인수를 인스턴스의 어트리뷰트로 할당하는 일반적인 선언형 생성자이며, 해당 어트리뷰트가 클래스 수준에 설정되어 있다고(즉 매핑되어 있거나 디스크립터에 연결되어 있다고) 가정합니다. 매핑된 클래스 자체에도 [`registry.constructor`](#sqlalchemy.orm.registry.params.constructor "sqlalchemy.orm.registry")를 호출하는 `__init__()` 메서드가 직접 지정되므로, 매핑된 클래스는 **super()를 통해 명시적으로 호출하지 않는 한 이 생성자에 접근하지 않습니다**. 따라서 기본적인 경우 가장 기본이 되는 `__init__()` 메서드가 하는 일과는 독립적으로 동작합니다.

  버전 2.0.1에서 변경: [`DeclarativeBase`](#sqlalchemy.orm.DeclarativeBase "sqlalchemy.orm.DeclarativeBase")에는 기본적으로 [`registry.constructor`](#sqlalchemy.orm.registry.params.constructor "sqlalchemy.orm.registry")에 연결되는 기본 생성자가 있으므로 `super().__init__()` 호출이 이 생성자에 접근할 수 있습니다. 이전에는 구현 실수로 이 기본 생성자가 누락되어 `super().__init__()`을 호출하면 `object.__init__()`이 호출되었습니다.

  [`DeclarativeBase`](#sqlalchemy.orm.DeclarativeBase "sqlalchemy.orm.DeclarativeBase") 서브클래스는 이 수준에서 [`registry.constructor`](#sqlalchemy.orm.registry.params.constructor "sqlalchemy.orm.registry") 함수의 사용을 대체하는 명시적 `__init__()` 메서드를 선언할 수도 있습니다:

  ```python
  class Base(DeclarativeBase):
      def __init__(self, id=None):
          self.id = id
  ```

  매핑된 클래스는 여전히 이 생성자를 암묵적으로 호출하지 않으며, `super().__init__()`을 호출해야만 접근할 수 있습니다:

  ```python
  class MyClass(Base):
      def __init__(self, id=None, name=None):
          self.name = name
          super().__init__(id=id)
  ```

  이는 레거시 [`declarative_base()`](#sqlalchemy.orm.declarative_base "sqlalchemy.orm.declarative_base")와 같은 함수의 동작과 다르다는 점에 유의하세요. 그러한 함수가 생성하는 기본 클래스는 항상 `__init__()`에 [`registry.constructor`](#sqlalchemy.orm.registry.params.constructor "sqlalchemy.orm.registry")를 설치했습니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__mapper__](#sqlalchemy.orm.DeclarativeBase.__mapper__) | 특정 클래스가 매핑된 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체입니다. |
  | [__mapper_args__](#sqlalchemy.orm.DeclarativeBase.__mapper_args__) | [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 생성자에 전달될 인수의 딕셔너리입니다. |
  | [__table__](#sqlalchemy.orm.DeclarativeBase.__table__) | 특정 서브클래스가 매핑된 [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")입니다. |
  | [__table_args__](#sqlalchemy.orm.DeclarativeBase.__table_args__) | [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 생성자에 전달될 인수의 딕셔너리 또는 튜플입니다. 이 컬렉션의 구체적인 구조에 관한 배경 설명은 [선언적 테이블 구성](declarative_tables.md#orm-declarative-table-configuration)을 참고하세요. |
  | [__tablename__](#sqlalchemy.orm.DeclarativeBase.__tablename__) | [`DeclarativeBase.__table__`](#sqlalchemy.orm.DeclarativeBase.__table__ "sqlalchemy.orm.DeclarativeBase.__table__")을 통해 직접 지정하지 않은 경우, 생성된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 할당할 문자열 이름입니다. |
  | [metadata](#sqlalchemy.orm.DeclarativeBase.metadata) | 새 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 사용될 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션을 참조합니다. |
  | [registry](#sqlalchemy.orm.DeclarativeBase.registry) | 새 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체가 연관될, 사용 중인 [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry")를 참조합니다. |

  ***attribute* [`sqlalchemy.orm.DeclarativeBase.`](#sqlalchemy.orm.DeclarativeBase)__mapper__*: ClassVar[[Mapper](#sqlalchemy.orm.Mapper "sqlalchemy.orm.mapper.Mapper")[Any]]***
    특정 클래스가 매핑된 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체입니다.

    `inspect(klass)`와 같이 [`inspect()`](../core/inspection.md#sqlalchemy.inspect "sqlalchemy.inspect")를 사용하여 얻을 수도 있습니다.

  ***attribute* [`sqlalchemy.orm.DeclarativeBase.`](#sqlalchemy.orm.DeclarativeBase)__mapper_args__*: Any***
    [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 생성자에 전달될 인수의 딕셔너리입니다.

    더 보기

    [선언적 방식의 매퍼 구성 옵션](declarative_config.md#orm-declarative-mapper-options)

  ***attribute* [`sqlalchemy.orm.DeclarativeBase.`](#sqlalchemy.orm.DeclarativeBase)__table__*: ClassVar[[FromClause](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.selectable.FromClause")]***
    특정 서브클래스가 매핑된 [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")입니다.

    이는 보통 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 인스턴스이지만, 클래스가 매핑된 방식에 따라 [`Subquery`](../core/selectable.md#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery")와 같은 다른 종류의 [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")를 참조할 수도 있습니다.

    더 보기

    [Table과 메타데이터에 접근하기](declarative_tables.md#orm-declarative-metadata)

  ***attribute* [`sqlalchemy.orm.DeclarativeBase.`](#sqlalchemy.orm.DeclarativeBase)__table_args__*: Any***
    [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 생성자에 전달될 인수의 딕셔너리 또는 튜플입니다. 이 컬렉션의 구체적인 구조에 관한 배경 설명은 [선언적 테이블 구성](declarative_tables.md#orm-declarative-table-configuration)을 참고하세요.

    더 보기

    [선언적 테이블 구성](declarative_tables.md#orm-declarative-table-configuration)

  ***attribute* [`sqlalchemy.orm.DeclarativeBase.`](#sqlalchemy.orm.DeclarativeBase)__tablename__*: Any***
    [`DeclarativeBase.__table__`](#sqlalchemy.orm.DeclarativeBase.__table__ "sqlalchemy.orm.DeclarativeBase.__table__")을 통해 직접 지정하지 않은 경우, 생성된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 할당할 문자열 이름입니다.

    더 보기

    [mapped_column()을 사용하는 선언적 테이블](declarative_tables.md#orm-declarative-table)

  ***attribute* [`sqlalchemy.orm.DeclarativeBase.`](#sqlalchemy.orm.DeclarativeBase)metadata*: ClassVar[[MetaData](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.sql.schema.MetaData")]***
    새 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 사용될 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션을 참조합니다.

    더 보기

    [Table과 메타데이터에 접근하기](declarative_tables.md#orm-declarative-metadata)

  ***attribute* [`sqlalchemy.orm.DeclarativeBase.`](#sqlalchemy.orm.DeclarativeBase)registry*: ClassVar[[registry](#sqlalchemy.orm.registry "sqlalchemy.orm.decl_api.registry")]***
    새 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체가 연관될, 사용 중인 [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry")를 참조합니다.

***class* sqlalchemy.orm.DeclarativeBaseNoMeta**
  *상속 원본*: `sqlalchemy.inspection.Inspectable`, `sqlalchemy.orm.decl_api._DeclarativeTyping`

  [`DeclarativeBase`](#sqlalchemy.orm.DeclarativeBase "sqlalchemy.orm.DeclarativeBase")와 같지만, 새 어트리뷰트를 가로채기 위해 메타클래스를 사용하지 않습니다.

  사용자 정의 메타클래스의 사용이 바람직할 때 [`DeclarativeBaseNoMeta`](#sqlalchemy.orm.DeclarativeBaseNoMeta "sqlalchemy.orm.DeclarativeBaseNoMeta") 기본 클래스를 사용할 수 있습니다.

  버전 2.0에 추가.

  | Member Name | 설명 |
  | --- | --- |
  | [__mapper__](#sqlalchemy.orm.DeclarativeBaseNoMeta.__mapper__) | 특정 클래스가 매핑된 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체입니다. |
  | [__mapper_args__](#sqlalchemy.orm.DeclarativeBaseNoMeta.__mapper_args__) | [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 생성자에 전달될 인수의 딕셔너리입니다. |
  | [__table__](#sqlalchemy.orm.DeclarativeBaseNoMeta.__table__) | 특정 서브클래스가 매핑된 [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")입니다. |
  | [__table_args__](#sqlalchemy.orm.DeclarativeBaseNoMeta.__table_args__) | [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 생성자에 전달될 인수의 딕셔너리 또는 튜플입니다. 이 컬렉션의 구체적인 구조에 관한 배경 설명은 [선언적 테이블 구성](declarative_tables.md#orm-declarative-table-configuration)을 참고하세요. |
  | [__tablename__](#sqlalchemy.orm.DeclarativeBaseNoMeta.__tablename__) | [`DeclarativeBase.__table__`](#sqlalchemy.orm.DeclarativeBase.__table__ "sqlalchemy.orm.DeclarativeBase.__table__")을 통해 직접 지정하지 않은 경우, 생성된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 할당할 문자열 이름입니다. |
  | [metadata](#sqlalchemy.orm.DeclarativeBaseNoMeta.metadata) | 새 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 사용될 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션을 참조합니다. |
  | [registry](#sqlalchemy.orm.DeclarativeBaseNoMeta.registry) | 새 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체가 연관될, 사용 중인 [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry")를 참조합니다. |

  ***attribute* [`sqlalchemy.orm.DeclarativeBaseNoMeta.`](#sqlalchemy.orm.DeclarativeBaseNoMeta)__mapper__*: ClassVar[[Mapper](#sqlalchemy.orm.Mapper "sqlalchemy.orm.mapper.Mapper")[Any]]***
    특정 클래스가 매핑된 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체입니다.

    `inspect(klass)`와 같이 [`inspect()`](../core/inspection.md#sqlalchemy.inspect "sqlalchemy.inspect")를 사용하여 얻을 수도 있습니다.

  ***attribute* [`sqlalchemy.orm.DeclarativeBaseNoMeta.`](#sqlalchemy.orm.DeclarativeBaseNoMeta)__mapper_args__*: Any***
    [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 생성자에 전달될 인수의 딕셔너리입니다.

    더 보기

    [선언적 방식의 매퍼 구성 옵션](declarative_config.md#orm-declarative-mapper-options)

  ***attribute* [`sqlalchemy.orm.DeclarativeBaseNoMeta.`](#sqlalchemy.orm.DeclarativeBaseNoMeta)__table__*: ClassVar[[FromClause](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.selectable.FromClause")]***
    특정 서브클래스가 매핑된 [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")입니다.

    이는 보통 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 인스턴스이지만, 클래스가 매핑된 방식에 따라 [`Subquery`](../core/selectable.md#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery")와 같은 다른 종류의 [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")를 참조할 수도 있습니다.

    더 보기

    [Table과 메타데이터에 접근하기](declarative_tables.md#orm-declarative-metadata)

  ***attribute* [`sqlalchemy.orm.DeclarativeBaseNoMeta.`](#sqlalchemy.orm.DeclarativeBaseNoMeta)__table_args__*: Any***
    [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 생성자에 전달될 인수의 딕셔너리 또는 튜플입니다. 이 컬렉션의 구체적인 구조에 관한 배경 설명은 [선언적 테이블 구성](declarative_tables.md#orm-declarative-table-configuration)을 참고하세요.

    더 보기

    [선언적 테이블 구성](declarative_tables.md#orm-declarative-table-configuration)

  ***attribute* [`sqlalchemy.orm.DeclarativeBaseNoMeta.`](#sqlalchemy.orm.DeclarativeBaseNoMeta)__tablename__*: Any***
    [`DeclarativeBase.__table__`](#sqlalchemy.orm.DeclarativeBase.__table__ "sqlalchemy.orm.DeclarativeBase.__table__")을 통해 직접 지정하지 않은 경우, 생성된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 할당할 문자열 이름입니다.

    더 보기

    [mapped_column()을 사용하는 선언적 테이블](declarative_tables.md#orm-declarative-table)

  ***attribute* [`sqlalchemy.orm.DeclarativeBaseNoMeta.`](#sqlalchemy.orm.DeclarativeBaseNoMeta)metadata*: ClassVar[[MetaData](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.sql.schema.MetaData")]***
    새 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 사용될 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션을 참조합니다.

    더 보기

    [Table과 메타데이터에 접근하기](declarative_tables.md#orm-declarative-metadata)

  ***attribute* [`sqlalchemy.orm.DeclarativeBaseNoMeta.`](#sqlalchemy.orm.DeclarativeBaseNoMeta)registry*: ClassVar[[registry](#sqlalchemy.orm.registry "sqlalchemy.orm.decl_api.registry")]***
    새 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체가 연관될, 사용 중인 [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry")를 참조합니다.

***class* sqlalchemy.orm.declared_attr**
  *상속 원본*: `sqlalchemy.orm.base._MappedAttribute`, `sqlalchemy.orm.decl_api._declared_attr_common`

  클래스 수준 메서드를 매핑된 프로퍼티 또는 선언형 지시자의 정의를 나타내는 것으로 표시합니다.

  [`declared_attr`](#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")는 일반적으로 클래스 수준 메서드에 데코레이터로 적용되어, 어트리뷰트를 인스턴스화되지 않은 클래스에서 호출할 수 있는 스칼라와 비슷한 프로퍼티로 바꿉니다. 선언형 매핑 과정은 클래스를 스캔하면서 이러한 [`declared_attr`](#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr") 콜러블을 찾으며, [`declared_attr`](#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")로 표시된 모든 어트리뷰트가 선언형 매핑 또는 테이블 구성에 특화된 객체를 생성하는 콜러블이라고 가정합니다.

  [`declared_attr`](#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")는 보통 [믹스인](declarative_mixins.md#orm-mixins-toplevel)에서 클래스의 여러 구현체에 적용될 관계를 정의하는 데 사용할 수 있습니다. 동적으로 생성되는 열 표현식 및 기타 선언형 어트리뷰트를 정의하는 데도 사용할 수 있습니다.

  예:

  ```python
  class ProvidesUserMixin:
      "A mixin that adds a 'user' relationship to classes."

      user_id: Mapped[int] = mapped_column(ForeignKey("user_table.id"))

      @declared_attr
      @classmethod
      def user(cls) -> Mapped["User"]:
          return relationship("User")
  ```

  `__tablename__`과 같은 선언형 지시자와 함께 사용할 때는, 주어진 메서드가 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 어트리뷰트를 다루지 않음을 [**PEP 484**](https://peps.python.org/pep-0484/) 타입 지정 도구에 나타내는 [`declared_attr.directive()`](#sqlalchemy.orm.declared_attr.directive "sqlalchemy.orm.declared_attr.directive") 수정자를 사용할 수 있습니다:

  ```python
  class CreateTableName:
      @declared_attr.directive
      @classmethod
      def __tablename__(cls) -> str:
          return cls.__name__.lower()
  ```

  [`declared_attr`](#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")는 매핑된 클래스에 직접 적용하여, 매핑된 상속 방식을 사용할 때 서브클래스에서 스스로를 동적으로 구성하는 어트리뷰트를 허용할 수도 있습니다. 아래에서는 [`declared_attr`](#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")를 사용하여 서브클래스의 [`Mapper.polymorphic_identity`](#sqlalchemy.orm.Mapper.params.polymorphic_identity "sqlalchemy.orm.Mapper") 매개변수를 생성하는 동적 방식을 만드는 것을 보여 줍니다:

  ```python
  class Employee(Base):
      __tablename__ = "employee"

      id: Mapped[int] = mapped_column(primary_key=True)
      type: Mapped[str] = mapped_column(String(50))

      @declared_attr.directive
      @classmethod
      def __mapper_args__(cls) -> Dict[str, Any]:
          if cls.__name__ == "Employee":
              return {
                  "polymorphic_on": cls.type,
                  "polymorphic_identity": "Employee",
              }
          else:
              return {"polymorphic_identity": cls.__name__}

  class Engineer(Employee):
      pass
  ```

  [`declared_attr`](#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")는 [`column_property()`](#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")와 같이 지시자가 아닌 어트리뷰트에도 적용할 수 있습니다:

  ```python
  class SomethingMixin:
      x: Mapped[int]
      y: Mapped[int]

      @declared_attr
      @classmethod
      def x_plus_y(cls) -> Mapped[int]:
          return column_property(cls.x + cls.y)
  ```

  팁

  위 예제는 `@classmethod` 데코레이터도 적용합니다. 이는 런타임에 필수가 아니지만, `@classmethod`가 없으면 [**PEP 484**](https://peps.python.org/pep-0484/) 타입 지정 도구가 `def foo(cls)`를 classmethod로 인식할 방법이 없습니다. `@classmethod`를 추가하면 타입 지정 도구가 `cls` 매개변수를 클래스로 올바르게 추론할 수 있으며, 이는 메서드 본문 안에서 `cls.ph1`과 같은 매핑된 어트리뷰트에 접근할 때 중요합니다. [`declared_attr`](#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")는 `@declared_attr`와 `@declared_attr.directive` 모두를 `@classmethod`와 결합하는 것을 지원합니다.

  버전 2.0에 추가: - [`declared_attr`](#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr") can accommodate a
  function decorated with `@classmethod` to help with [**PEP 484**](https://peps.python.org/pep-0484/)
  integration where needed.

  더 보기

  [믹스인으로 매핑된 계층 구성하기](declarative_mixins.md#orm-mixins-toplevel) - [`declared_attr`](#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr") 사용 패턴에 관한 배경 설명이 있는 선언형 믹스인 문서.

  | Member Name | 설명 |
  | --- | --- |
  | [cascading](#sqlalchemy.orm.declared_attr.cascading) | [`declared_attr`](#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")를 캐스케이드되는 것으로 표시합니다. |
  | [directive](#sqlalchemy.orm.declared_attr.directive) | [`declared_attr`](#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")를 `__tablename__` 또는 `__mapper_args__`와 같은 선언형 지시자를 데코레이트하는 것으로 표시합니다. |

  ***attribute* [`sqlalchemy.orm.declared_attr.`](#sqlalchemy.orm.declared_attr)cascading**
    [`declared_attr`](#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")를 캐스케이드되는 것으로 표시합니다.

    이는 매핑된 상속 시나리오에서 열 또는 MapperProperty 기반의 선언된 어트리뷰트를 매핑된 서브클래스별로 별개로 구성해야 함을 나타내는 특수 용도 수정자입니다.

    경고

    [`declared_attr.cascading`](#sqlalchemy.orm.declared_attr.cascading "sqlalchemy.orm.declared_attr.cascading") 수정자에는 여러 제한 사항이 있습니다.

    - 이 플래그는 선언형 믹스인 클래스와 `__abstract__` 클래스에서 [`declared_attr`](#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")를 사용하는 경우에**만** 적용됩니다. 현재 매핑된 클래스에서 직접 사용하면 효과가 없습니다.
    - 이 플래그는 일반적인 이름의 어트리뷰트에**만** 적용됩니다. 예를 들어 `__tablename__`과 같은 특별한 밑줄 어트리뷰트에는 적용되지 않습니다. 이러한 어트리뷰트에는 효과가 **없습니다**.
    - 이 플래그는 현재 클래스 계층 구조의 하위에서 **추가 재정의를 허용하지 않습니다**. 서브클래스가 어트리뷰트를 재정의하려고 하면 경고가 내보내지고 재정의된 어트리뷰트를 건너뜁니다. 이는 언젠가 해결되기를 기대하는 제한 사항입니다.

    아래에서는 MyClass와 MySubClass 모두에 별개의 `id` Column 객체가 설정됩니다:

    ```python
    class HasIdMixin:
        @declared_attr.cascading
        def id(cls) -> Mapped[int]:
            if has_inherited_table(cls):
                return mapped_column(ForeignKey("myclass.id"), primary_key=True)
            else:
                return mapped_column(Integer, primary_key=True)

    class MyClass(HasIdMixin, Base):
        __tablename__ = "myclass"
        # ...

    class MySubClass(MyClass):
        """ """

        # ...
    ```

    위 구성의 동작은 `MySubClass`가 `some_id`라는 어트리뷰트 아래에서 자신의 `id` 열과 `MyClass`의 `id` 열을 모두 참조하는 것입니다.

    더 보기

    [선언적 상속](https://docs.sqlalchemy.org/en/21/orm/extensions/declarative/inheritance.html#declarative-inheritance)

    [_orm.declared_attr()로 테이블별 상속 열 생성하기](declarative_mixins.md#mixin-inheritance-columns)

  ***attribute* [`sqlalchemy.orm.declared_attr.`](#sqlalchemy.orm.declared_attr)directive**
    [`declared_attr`](#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")를 `__tablename__` 또는 `__mapper_args__`와 같은 선언형 지시자를 데코레이트하는 것으로 표시합니다.

    [`declared_attr.directive`](#sqlalchemy.orm.declared_attr.directive "sqlalchemy.orm.declared_attr.directive")의 목적은 전적으로 [**PEP 484**](https://peps.python.org/pep-0484/) 타입 지정 도구를 지원하기 위한 것입니다. [`declared_attr`](#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")를 열과 매핑된 프로퍼티에 사용할 때 일반적으로 그렇듯이 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 제네릭 클래스를 사용하지 **않는** 반환 타입을 데코레이트된 함수가 가질 수 있게 합니다. 런타임에 [`declared_attr.directive`](#sqlalchemy.orm.declared_attr.directive "sqlalchemy.orm.declared_attr.directive")는 [`declared_attr`](#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr") 클래스를 수정 없이 반환합니다.

    예를 들면 다음과 같습니다:

    ```python
    class CreateTableName:
        @declared_attr.directive
        def __tablename__(cls) -> str:
            return cls.__name__.lower()
    ```

    버전 2.0에 추가.

    더 보기

    [믹스인으로 매핑된 계층 구성하기](declarative_mixins.md#orm-mixins-toplevel)

    [`declared_attr`](#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")

***function* sqlalchemy.orm.has_inherited_table(*cls: Type[_O]*) → bool**
  클래스가 주어지면, 상속하는 클래스 중 하나라도 매핑된 테이블이 있으면 True를, 그렇지 않으면 False를 반환합니다.

  이는 상속 계층 구조에서 기본 클래스와 서브클래스에 대해 다르게 동작하는 어트리뷰트를 만들기 위해 선언형 믹스인에서 사용됩니다.

  더 보기

  [매핑된 상속 패턴에서 믹스인과 기반 클래스 사용하기](declarative_mixins.md#decl-mixin-inheritance)

***function* sqlalchemy.orm.util.identity_key(*class_: Type[_T] | None = None*, *ident: Any | [Tuple](../core/sqlelement.md#sqlalchemy.sql.expression.Tuple "sqlalchemy.sql.expression.Tuple")[Any, ...] = None*, *, *instance: _T | None = None*, *row: [Row](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")[Unpack[TupleAny]] | [RowMapping](../core/connections.md#sqlalchemy.engine.RowMapping "sqlalchemy.engine.RowMapping") | None = None*, *identity_token: Any | None = None*) → _IdentityKeyType[_T]**
  [`Session.identity_map`](session_api.md#sqlalchemy.orm.Session.identity_map "sqlalchemy.orm.Session.identity_map") 딕셔너리에서 키로 사용되는 “아이덴티티 키” 튜플을 생성합니다.

  이 함수에는 여러 호출 스타일이 있습니다.

  - `identity_key(class, ident, identity_token=token)`

    이 형식은 매핑된 클래스와 기본 키 스칼라 또는 튜플을 인수로 받습니다.

    예를 들면 다음과 같습니다:

    ```python
    >>> identity_key(MyClass, (1, 2))
    (<class '__main__.MyClass'>, (1, 2), None)
    ```

    **매개변수 class:**
      매핑된 클래스(위치 인수여야 합니다)

    **매개변수 ident:**
      기본 키이며, 스칼라 또는 튜플 인수일 수 있습니다.

    **매개변수 identity_token:**
      선택적 아이덴티티 토큰
  - `identity_key(instance=instance)`

    이 형식은 주어진 인스턴스의 아이덴티티 키를 생성합니다. 인스턴스가 영속 상태일 필요는 없으며, 기본 키 어트리뷰트가 채워져 있기만 하면 됩니다(그렇지 않으면 키에는 누락된 값에 대해 `None`이 포함됩니다).

    예를 들면 다음과 같습니다:

    ```python
    >>> instance = MyClass(1, 2)
    >>> identity_key(instance=instance)
    (<class '__main__.MyClass'>, (1, 2), None)
    ```

    이 형식에서 주어진 인스턴스는 최종적으로 [`Mapper.identity_key_from_instance()`](#sqlalchemy.orm.Mapper.identity_key_from_instance "sqlalchemy.orm.Mapper.identity_key_from_instance")를 거치며, 이는 객체가 만료된 경우 대응하는 행에 대한 데이터베이스 확인을 수행하는 효과가 있습니다.

    **매개변수 instance:**
      객체 인스턴스(키워드 인수로 지정해야 합니다)
  - `identity_key(class, row=row, identity_token=token)`

    이 형식은 클래스/튜플 형식과 비슷하지만, 데이터베이스 결과 행을 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 또는 [`RowMapping`](../core/connections.md#sqlalchemy.engine.RowMapping "sqlalchemy.engine.RowMapping") 객체로 전달한다는 점이 다릅니다.

    예를 들면 다음과 같습니다:

    ```python
    >>> row = engine.execute(text("select * from table where a=1 and b=2")).first()
    >>> identity_key(MyClass, row=row)
    (<class '__main__.MyClass'>, (1, 2), None)
    ```

    **매개변수 class:**
      매핑된 클래스(위치 인수여야 합니다)

    **매개변수 row:**
      [`CursorResult`](../core/connections.md#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")가 반환한 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 행(키워드 인수로 지정해야 합니다)

    **매개변수 identity_token:**
      선택적 아이덴티티 토큰

***function* sqlalchemy.orm.mapped_as_dataclass(*registry: RegistryType*, */*, *, *init: _NoArg | bool = _NoArg.NO_ARG*, *repr: _NoArg | bool = _NoArg.NO_ARG*, *eq: _NoArg | bool = _NoArg.NO_ARG*, *order: _NoArg | bool = _NoArg.NO_ARG*, *unsafe_hash: _NoArg | bool = _NoArg.NO_ARG*, *match_args: _NoArg | bool = _NoArg.NO_ARG*, *kw_only: _NoArg | bool = _NoArg.NO_ARG*, *dataclass_callable: _NoArg | Callable[..., Type[Any]] = _NoArg.NO_ARG*) → Callable[[Type[_O]], Type[_O]]**
  mypy와의 호환성이 더 좋을 수 있는, [`registry.mapped_as_dataclass()`](#sqlalchemy.orm.registry.mapped_as_dataclass "sqlalchemy.orm.registry.mapped_as_dataclass")의 독립 함수 형태입니다.

  [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry")는 데코레이터의 첫 번째 인수로 전달됩니다.

  e.g.:

  ```python
  from sqlalchemy.orm import Mapped
  from sqlalchemy.orm import mapped_as_dataclass
  from sqlalchemy.orm import mapped_column
  from sqlalchemy.orm import registry

  some_registry = registry()

  @mapped_as_dataclass(some_registry)
  class Relationships:
      __tablename__ = "relationships"

      entity_id1: Mapped[int] = mapped_column(primary_key=True)
      entity_id2: Mapped[int] = mapped_column(primary_key=True)
      level: Mapped[int] = mapped_column(Integer)
  ```

  버전 2.0.44에 추가.

***function* sqlalchemy.orm.mapped_column(*__name_pos: str | _TypeEngineArgument[Any] | [SchemaEventTarget](../core/events.md#sqlalchemy.events.SchemaEventTarget "sqlalchemy.events.SchemaEventTarget") | None = None*, *__type_pos: _TypeEngineArgument[Any] | [SchemaEventTarget](../core/events.md#sqlalchemy.events.SchemaEventTarget "sqlalchemy.events.SchemaEventTarget") | None = None*, */*, args: [SchemaEventTarget](../core/events.md#sqlalchemy.events.SchemaEventTarget "sqlalchemy.events.SchemaEventTarget")*, *init: _NoArg | bool = _NoArg.NO_ARG*, *repr: _NoArg | bool = _NoArg.NO_ARG*, *default: Any | None = _NoArg.NO_ARG*, *default_factory: _NoArg | Callable[[], _T] = _NoArg.NO_ARG*, *compare: _NoArg | bool = _NoArg.NO_ARG*, *kw_only: _NoArg | bool = _NoArg.NO_ARG*, *hash: _NoArg | bool | None = _NoArg.NO_ARG*, *nullable: bool | Literal[SchemaConst.NULL_UNSPECIFIED] | None = SchemaConst.NULL_UNSPECIFIED*, *primary_key: bool | None = False*, *deferred: _NoArg | bool = _NoArg.NO_ARG*, *deferred_group: str | None = None*, *deferred_raiseload: bool | None = None*, *use_existing_column: bool = False*, *name: str | None = None*, *type_: _TypeEngineArgument[Any] | None = None*, *autoincrement: _AutoIncrementType = 'auto'*, *doc: str | None = None*, *key: str | None = None*, *index: bool | None = None*, *unique: bool | None = None*, *info: _InfoType | None = None*, *onupdate: Any | None = None*, *insert_default: Any | None = _NoArg.NO_ARG*, *server_default: _ServerDefaultArgument | None = None*, *server_onupdate: _ServerOnUpdateArgument | None = None*, *active_history: bool = False*, *quote: bool | None = None*, *system: bool = False*, *comment: str | None = None*, *sort_order: _NoArg | int = _NoArg.NO_ARG*, *dataclass_metadata: _NoArg | Mapping[Any, Any] | None = _NoArg.NO_ARG*, *kw: Any*) → [MappedColumn](internals.md#sqlalchemy.orm.MappedColumn "sqlalchemy.orm.MappedColumn")[Any]**
  [선언형 테이블](declarative_tables.md#orm-declarative-table) 구성 안에서 사용할 새 ORM 매핑된 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 구성 요소를 선언합니다.

  [`mapped_column()`](#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 함수는 ORM을 인식하고 Python 타입 지정과 호환되는 구성 요소를 제공하며, [선언형](mapping_styles.md#orm-declarative-mapping) 매핑과 함께 Core [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체에 매핑된 어트리뷰트를 나타내는 데 사용합니다. 이는 선언형을 사용할 때, 특히 [선언형 테이블](declarative_tables.md#orm-declarative-table) 구성을 사용할 때 어트리뷰트를 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체에 직접 매핑하는 것과 동등한 기능을 제공합니다.

  버전 2.0에 추가.

  [`mapped_column()`](#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")은 일반적으로 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 어노테이션 타입과 함께 명시적 타입 지정으로 사용하며, [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 어노테이션 안에 있는 내용을 기반으로 열의 SQL 타입과 널 허용 여부를 파생할 수 있습니다. SQLAlchemy 1.x 스타일의 선언형 매핑에서 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이 사용되는 방식을 그대로 대체하여 어노테이션 없이 사용할 수도 있습니다.

  [`mapped_column()`](#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")의 사용 예제는 [mapped_column()을 사용하는 선언적 테이블](declarative_tables.md#orm-declarative-table)의 문서를 참고하세요.

  더 보기

  [mapped_column()을 사용하는 선언적 테이블](declarative_tables.md#orm-declarative-table) - 전체 문서

  [ORM Declarative Models](https://docs.sqlalchemy.org/en/21/changelog/whatsnew_20.html#whatsnew-20-orm-declarative-typing) - 1.x 스타일 매핑을 사용하는 선언형 매핑의 마이그레이션 참고 사항

  **매개변수:**
    - **__name** – [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 지정할 문자열 이름입니다. 이는 선택적 위치 전용 인수이며, 있으면 전달되는 첫 번째 위치 인수여야 합니다. 생략하면 [`mapped_column()`](#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")이 매핑된 어트리뷰트 이름이 SQL 열 이름으로 사용됩니다.
    - **__type** – [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")과 연관될 데이터 타입을 나타내는 [`TypeEngine`](../core/type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 타입 또는 인스턴스입니다. 이는 선택적 위치 전용 인수이며, 있으면 `__name` 매개변수도 있는 경우 그 바로 뒤에 와야 하고, 그렇지 않으면 첫 번째 위치 매개변수여야 합니다. 생략하면 열의 최종 타입은 어노테이션이 지정된 타입에서 파생되거나, [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")가 있으면 참조되는 열의 데이터 타입에서 파생될 수 있습니다.
    - ***args** – 추가 위치 인수에는 생성되는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 그대로 전달되는 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey"), [`CheckConstraint`](../core/constraints.md#sqlalchemy.schema.CheckConstraint "sqlalchemy.schema.CheckConstraint"), [`Identity`](../core/defaults.md#sqlalchemy.schema.Identity "sqlalchemy.schema.Identity")와 같은 구성 요소가 포함됩니다.
    - **nullable** – 선택적 bool입니다. 열이 “NULL”이어야 하는지 “NOT NULL”이어야 하는지 나타냅니다. 생략하면 널 허용 여부는 `typing.Optional`(또는 이와 동등한 것)의 존재 여부를 바탕으로 타입 어노테이션에서 파생됩니다. 그 외의 경우 `nullable`의 기본값은 기본 키가 아닌 열에서는 `True`, 기본 키 열에서는 `False`입니다.
    - **primary_key** – 선택적 bool입니다. [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이 테이블의 기본 키의 일부인지 여부를 나타냅니다.
    - **deferred** –

      선택적 bool입니다. 이 키워드 인수는 ORM 선언형 과정에서 사용되며 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 자체의 일부가 아닙니다. 대신 이 열이 [`deferred()`](queryguide/columns.md#sqlalchemy.orm.deferred "sqlalchemy.orm.deferred")로 매핑된 것처럼 로딩이 “지연”되어야 함을 나타냅니다.

      더 보기

      [매핑에 열 지연 구성하기](queryguide/columns.md#orm-queryguide-deferred-declarative)
    - **deferred_group** –

      [`mapped_column.deferred`](#sqlalchemy.orm.mapped_column.params.deferred "sqlalchemy.orm.mapped_column")가 `True`임을 암시하며, [`deferred.group`](queryguide/columns.md#sqlalchemy.orm.deferred.params.group "sqlalchemy.orm.deferred") 매개변수를 설정합니다.

      더 보기

      [지연된 열을 그룹으로 로드하기](queryguide/columns.md#orm-queryguide-deferred-group)
    - **deferred_raiseload** –

      [`mapped_column.deferred`](#sqlalchemy.orm.mapped_column.params.deferred "sqlalchemy.orm.mapped_column")가 `True`임을 암시하며, [`deferred.raiseload`](queryguide/columns.md#sqlalchemy.orm.deferred.params.raiseload "sqlalchemy.orm.deferred") 매개변수를 설정합니다.

      더 보기

      [raiseload로 지연된 열 로드 방지하기](queryguide/columns.md#orm-queryguide-deferred-raiseload)
    - **use_existing_column** –

      True이면 상속된 상위 클래스(일반적으로 단일 상속 상위 클래스)에서 주어진 열 이름을 찾으려고 하며, 있으면 이 클래스에서 생략된 것처럼 새 열을 생성하지 않고 상위 클래스 열에 매핑합니다. 이는 상속된 상위 클래스에 새 열을 추가하는 믹스인에 사용됩니다.

      더 보기

      [use_existing_column으로 열 충돌 해결하기](inheritance.md#orm-inheritance-column-conflicts)

      버전 2.0.0b4에 추가.
    - **default** –

      [`mapped_column.insert_default`](#sqlalchemy.orm.mapped_column.params.insert_default "sqlalchemy.orm.mapped_column") 매개변수가 없으면 [`Column.default`](../core/metadata.md#sqlalchemy.schema.Column.params.default "sqlalchemy.schema.Column") 매개변수에 직접 전달됩니다. 또한 [선언적 데이터클래스 매핑](dataclasses.md#orm-declarative-native-dataclasses)와 함께 사용하면, 생성된 `__init__()` 메서드 안의 키워드 생성자에 적용되어야 하는 기본 Python 값을 나타냅니다.

      데이터클래스를 생성할 때 [`mapped_column.insert_default`](#sqlalchemy.orm.mapped_column.params.insert_default "sqlalchemy.orm.mapped_column")가 없으면 [`mapped_column.default`](#sqlalchemy.orm.mapped_column.params.default "sqlalchemy.orm.mapped_column") 값이 `__init__()` 메서드와 [`Column.default`](../core/metadata.md#sqlalchemy.schema.Column.params.default "sqlalchemy.schema.Column") 매개변수의 **두** 곳에서 사용된다는 점에 유의하세요. 이 동작은 향후 릴리스에서 변경될 수 있지만 당분간은 대체로 “잘 들어맞습니다”. 기본값 `None`은 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 기본값 생성기가 없음을 의미하고, `None`이 아닌 Python 또는 SQL 표현식 값을 참조하는 기본값은 `__init__()`이 호출될 때 객체에 미리 할당되는데, 이는 Core [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소가 어차피 사용할 값과 같으므로 같은 최종 결과로 이어집니다.

      참고

      기반 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이 해석할 콜러블인 Core 수준 열 기본값, 특히 [컨텍스트 인식 기본값 함수](../core/defaults.md#context-default-functions)를 [ORM 매핑된 데이터클래스](dataclasses.md#orm-declarative-native-dataclasses)와 함께 사용할 때는, **대신** [`mapped_column.insert_default`](#sqlalchemy.orm.mapped_column.params.insert_default "sqlalchemy.orm.mapped_column") **매개변수를 사용해야 합니다**. 이는 콜러블이 데이터클래스 수준 기본값으로 해석되지 않도록 구별하는 데 필요합니다.

      더 보기

      [default, default_factory, insert_default는 무엇이며 어떤 것을 사용해야 하나요?](../faq/ormconfiguration.md#defaults-default-factory-insert-default)

      [`mapped_column.insert_default`](#sqlalchemy.orm.mapped_column.params.insert_default "sqlalchemy.orm.mapped_column")

      [`mapped_column.default_factory`](#sqlalchemy.orm.mapped_column.params.default_factory "sqlalchemy.orm.mapped_column")
    - **insert_default** –

      [`Column.default`](../core/metadata.md#sqlalchemy.schema.Column.params.default "sqlalchemy.schema.Column") 매개변수에 직접 전달됩니다. 있으면 [`mapped_column.default`](#sqlalchemy.orm.mapped_column.params.default "sqlalchemy.orm.mapped_column")의 값을 대체하지만, 데이터클래스 매핑의 생성자 기본값에는 항상 [`mapped_column.default`](#sqlalchemy.orm.mapped_column.params.default "sqlalchemy.orm.mapped_column")가 적용됩니다.

      더 보기

      [default, default_factory, insert_default는 무엇이며 어떤 것을 사용해야 하나요?](../faq/ormconfiguration.md#defaults-default-factory-insert-default)

      [`mapped_column.default`](#sqlalchemy.orm.mapped_column.params.default "sqlalchemy.orm.mapped_column")

      [`mapped_column.default_factory`](#sqlalchemy.orm.mapped_column.params.default_factory "sqlalchemy.orm.mapped_column")
    - **sort_order** –

      ORM이 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 생성할 때 이 매핑된 열을 다른 열과 비교하여 어떻게 정렬해야 하는지 나타내는 정수입니다. 값이 같은 매핑된 열 사이에서는 기본 순서가 사용되며, 주 클래스에 정의된 매핑된 열이 먼저 오고 그다음에 상위 클래스의 열이 옵니다. 기본값은 0입니다. 정렬은 오름차순입니다.

      버전 2.0.4에 추가.
    - **active_history=False** –

      `True`이면 스칼라 어트리뷰트의 “이전” 값이 아직 로드되지 않은 경우 교체될 때 로드해야 함을 나타냅니다. 일반적으로 단순한 기본 키가 아닌 스칼라 값에 대한 이력 추적 로직은 플러시를 수행하기 위해 “새” 값만 알면 됩니다. 이 플래그는 어트리뷰트의 “이전” 값도 알아야 하는 [`get_history()`](session_api.md#sqlalchemy.orm.attributes.get_history "sqlalchemy.orm.attributes.get_history") 또는 [`Session.is_modified()`](session_api.md#sqlalchemy.orm.Session.is_modified "sqlalchemy.orm.Session.is_modified")를 활용하는 애플리케이션에서 사용할 수 있습니다.

      버전 2.0.10에 추가.
    - **init** – [선언적 데이터클래스 매핑](dataclasses.md#orm-declarative-native-dataclasses)에만 해당하며, 매핑된 어트리뷰트가 데이터클래스 과정이 생성하는 `__init__()` 메서드에 포함되어야 하는지 지정합니다.
    - **repr** – [선언적 데이터클래스 매핑](dataclasses.md#orm-declarative-native-dataclasses)에만 해당하며, 매핑된 어트리뷰트가 데이터클래스 과정이 생성하는 `__repr__()` 메서드에 포함되어야 하는지 지정합니다.
    - **default_factory** –

      [선언적 데이터클래스 매핑](dataclasses.md#orm-declarative-native-dataclasses)에만 해당하며, 데이터클래스 과정이 생성하는 `__init__()` 메서드의 일부로 실행될 기본값 생성 함수를 지정합니다.

      더 보기

      [default, default_factory, insert_default는 무엇이며 어떤 것을 사용해야 하나요?](../faq/ormconfiguration.md#defaults-default-factory-insert-default)

      [`mapped_column.default`](#sqlalchemy.orm.mapped_column.params.default "sqlalchemy.orm.mapped_column")

      [`mapped_column.insert_default`](#sqlalchemy.orm.mapped_column.params.insert_default "sqlalchemy.orm.mapped_column")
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
    - ****kw** – 나머지 모든 키워드 인수는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 생성자에 그대로 전달됩니다.

***class* sqlalchemy.orm.MappedAsDataclass**
  이 클래스를 매핑할 때 데이터클래스로도 변환하도록 나타내는 믹스인 클래스입니다.

  더 보기

  [선언적 데이터클래스 매핑](dataclasses.md#orm-declarative-native-dataclasses) - [`MappedAsDataclass`](#sqlalchemy.orm.MappedAsDataclass "sqlalchemy.orm.MappedAsDataclass")를 사용하는 SQLAlchemy 네이티브 데이터클래스 매핑에 관한 전체 배경 설명.

  [믹스인과 추상 슈퍼클래스 사용하기](dataclasses.md#orm-declarative-dc-mixins) - 믹스인을 생성하기 위해 [`MappedAsDataclass`](#sqlalchemy.orm.MappedAsDataclass "sqlalchemy.orm.MappedAsDataclass")를 사용하는 것에 특화된 예제

  [`mapped_as_dataclass()`](#sqlalchemy.orm.mapped_as_dataclass "sqlalchemy.orm.mapped_as_dataclass") / [`unmapped_dataclass()`](#sqlalchemy.orm.unmapped_dataclass "sqlalchemy.orm.unmapped_dataclass") - 동등한 기능을 가진 데코레이터 버전

  버전 2.0에 추가.

***class* sqlalchemy.orm.MappedClassProtocol**
  *상속 원본*: `typing.Protocol`

  SQLAlchemy 매핑된 클래스를 나타내는 프로토콜입니다.

  이 프로토콜은 클래스 타입에 대해 제네릭입니다. 모든 매핑된 클래스를 허용하려면 `MappedClassProtocol[Any]`를 사용하세요.

***class* sqlalchemy.orm.Mapper**
  *상속 원본*: `sqlalchemy.orm.ORMFromClauseRole`, `sqlalchemy.orm.ORMEntityColumnsClauseRole`, `sqlalchemy.sql.cache_key.MemoizedHasCacheKey`, [`sqlalchemy.orm.base.InspectionAttr`](internals.md#sqlalchemy.orm.InspectionAttr "sqlalchemy.orm.base.InspectionAttr"), [`sqlalchemy.log.Identified`](../core/internals.md#sqlalchemy.log.Identified "sqlalchemy.log.Identified"), `sqlalchemy.inspection.Inspectable`, `sqlalchemy.event.registry.EventTarget`, `typing.Generic`

  클래스에 대한 ORM 연산이 진행될 수 있도록 Python 클래스와 데이터베이스 테이블 또는 기타 관계형 구조 사이의 연관을 정의합니다.

  [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체는 [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 객체에 있는 매핑 메서드를 사용하여 인스턴스화됩니다. 새 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체를 인스턴스화하는 방법에 관한 정보는 [ORM 매핑된 클래스 개요](mapping_styles.md#orm-mapping-classes-toplevel)을 참고하세요.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.orm.Mapper.__init__)() | 새 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체의 직접 생성자입니다. |
  | [add_properties](#sqlalchemy.orm.Mapper.add_properties)() | add_property를 사용하여 주어진 프로퍼티 딕셔너리를 이 매퍼에 추가합니다. |
  | [add_property](#sqlalchemy.orm.Mapper.add_property)() | 이 매퍼에 개별 MapperProperty를 추가합니다. |
  | [all_orm_descriptors](#sqlalchemy.orm.Mapper.all_orm_descriptors) | 매핑된 클래스와 연관된 모든 [`InspectionAttr`](internals.md#sqlalchemy.orm.InspectionAttr "sqlalchemy.orm.InspectionAttr") 어트리뷰트의 네임스페이스입니다. |
  | [attrs](#sqlalchemy.orm.Mapper.attrs) | 이 매퍼와 연관된 모든 [`MapperProperty`](internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty") 객체의 네임스페이스입니다. |
  | [base_mapper](#sqlalchemy.orm.Mapper.base_mapper) | 상속 체인에서 가장 기본이 되는 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")입니다. |
  | [c](#sqlalchemy.orm.Mapper.c) | [`Mapper.columns`](#sqlalchemy.orm.Mapper.columns "sqlalchemy.orm.Mapper.columns")의 동의어입니다. |
  | [cascade_iterator](#sqlalchemy.orm.Mapper.cascade_iterator)() | 주어진 캐스케이드 규칙을 충족하는 모든 관계에 대해 객체 그래프의 각 요소와 그 매퍼를 순회합니다. |
  | [class_](#sqlalchemy.orm.Mapper.class_) | 이 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 매핑된 클래스입니다. |
  | [class_manager](#sqlalchemy.orm.Mapper.class_manager) | 이 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")의 이벤트 리스너와 클래스에 바인딩된 디스크립터를 유지하는 [`ClassManager`](internals.md#sqlalchemy.orm.ClassManager "sqlalchemy.orm.ClassManager")입니다. |
  | [column_attrs](#sqlalchemy.orm.Mapper.column_attrs) | 이 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 유지하는 모든 [`ColumnProperty`](internals.md#sqlalchemy.orm.ColumnProperty "sqlalchemy.orm.ColumnProperty") 프로퍼티의 네임스페이스를 반환합니다. |
  | [columns](#sqlalchemy.orm.Mapper.columns) | 이 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 유지하는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 또는 기타 스칼라 표현식 객체의 컬렉션입니다. |
  | [common_parent](#sqlalchemy.orm.Mapper.common_parent)() | 주어진 매퍼가 이 매퍼와 공통된 상속 부모를 공유하면 true를 반환합니다. |
  | [composites](#sqlalchemy.orm.Mapper.composites) | 이 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 유지하는 모든 [`Composite`](internals.md#sqlalchemy.orm.Composite "sqlalchemy.orm.Composite") 프로퍼티의 네임스페이스를 반환합니다. |
  | [concrete](#sqlalchemy.orm.Mapper.concrete) | 이 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 구체 상속 매퍼이면 `True`를 나타냅니다. |
  | [configured](#sqlalchemy.orm.Mapper.configured) | 이 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 구성되었으면 `True`를 나타냅니다. |
  | [entity](#sqlalchemy.orm.Mapper.entity) | 검사 API의 일부입니다. |
  | [get_property](#sqlalchemy.orm.Mapper.get_property)() | 주어진 키와 연관된 MapperProperty를 반환합니다. |
  | [get_property_by_column](#sqlalchemy.orm.Mapper.get_property_by_column)() | [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체가 주어지면 이 열을 매핑하는 [`MapperProperty`](internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")를 반환합니다. |
  | [identity_key_from_instance](#sqlalchemy.orm.Mapper.identity_key_from_instance)() | 기본 키 어트리뷰트를 기반으로 주어진 인스턴스의 아이덴티티 키를 반환합니다. |
  | [identity_key_from_primary_key](#sqlalchemy.orm.Mapper.identity_key_from_primary_key)() | 아이덴티티 맵에서 항목을 저장/조회하는 데 사용할 아이덴티티 맵 키를 반환합니다. |
  | [identity_key_from_row](#sqlalchemy.orm.Mapper.identity_key_from_row)() | 아이덴티티 맵에서 항목을 저장/조회하는 데 사용할 아이덴티티 맵 키를 반환합니다. |
  | [inherits](#sqlalchemy.orm.Mapper.inherits) | 있는 경우 이 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 상속하는 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")를 참조합니다. |
  | [is_mapper](#sqlalchemy.orm.Mapper.is_mapper) | 검사 API의 일부입니다. |
  | [is_sibling](#sqlalchemy.orm.Mapper.is_sibling)() | 다른 매퍼가 이 매퍼의 상속 형제이면 true를 반환합니다. 부모는 공통이지만 분기가 다릅니다 |
  | [isa](#sqlalchemy.orm.Mapper.isa)() | 이 매퍼가 주어진 매퍼를 상속하면 True를 반환합니다. |
  | [iterate_properties](#sqlalchemy.orm.Mapper.iterate_properties) | 모든 MapperProperty 객체의 이터레이터를 반환합니다. |
  | [local_table](#sqlalchemy.orm.Mapper.local_table) | 이 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 직접 참조하는 [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")입니다. |
  | [mapper](#sqlalchemy.orm.Mapper.mapper) | 검사 API의 일부입니다. |
  | [path_string](#sqlalchemy.orm.Mapper.path_string)() | `PathRegistry` 문자열 표현에서 사용할, 이 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")의 사용자용 이름을 반환합니다. |
  | [persist_selectable](#sqlalchemy.orm.Mapper.persist_selectable) | 이 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 매핑된 [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")입니다. |
  | [polymorphic_identity](#sqlalchemy.orm.Mapper.polymorphic_identity) | 결과 행을 로딩하는 동안 [`Mapper.polymorphic_on`](#sqlalchemy.orm.Mapper.polymorphic_on "sqlalchemy.orm.Mapper.polymorphic_on") 열과 일치시키는 식별자를 나타냅니다. |
  | [polymorphic_iterator](#sqlalchemy.orm.Mapper.polymorphic_iterator)() | 이 매퍼와 모든 하위 매퍼를 포함하는 컬렉션을 순회합니다. |
  | [polymorphic_map](#sqlalchemy.orm.Mapper.polymorphic_map) | 상속 시나리오에서 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 인스턴스에 매핑된 “다형적 아이덴티티” 식별자의 매핑입니다. |
  | [polymorphic_on](#sqlalchemy.orm.Mapper.polymorphic_on) | 상속 시나리오에서 이 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")의 `polymorphic_on` 인수로 지정된 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 또는 SQL 표현식입니다. |
  | [primary_key](#sqlalchemy.orm.Mapper.primary_key) | 이 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")의 관점에서 매핑된 테이블의 ‘기본 키’를 구성하는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 컬렉션을 포함하는 이터러블입니다. |
  | [primary_key_from_instance](#sqlalchemy.orm.Mapper.primary_key_from_instance)() | 주어진 인스턴스의 기본 키 값 리스트를 반환합니다. |
  | [primary_mapper](#sqlalchemy.orm.Mapper.primary_mapper)() | 이 매퍼의 클래스 키(클래스)에 대응하는 기본 매퍼를 반환합니다. |
  | [relationships](#sqlalchemy.orm.Mapper.relationships) | 이 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 유지하는 모든 [`Relationship`](internals.md#sqlalchemy.orm.Relationship "sqlalchemy.orm.Relationship") 프로퍼티의 네임스페이스입니다. |
  | [selectable](#sqlalchemy.orm.Mapper.selectable) | 이 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 기본적으로 선택하는 `FromClause` 구성 요소입니다. |
  | [self_and_descendants](#sqlalchemy.orm.Mapper.self_and_descendants) | 이 매퍼와 모든 하위 매퍼를 포함하는 컬렉션입니다. |
  | [single](#sqlalchemy.orm.Mapper.single) | 이 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 단일 테이블 상속 매퍼이면 `True`를 나타냅니다. |
  | [synonyms](#sqlalchemy.orm.Mapper.synonyms) | 이 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 유지하는 모든 [`Synonym`](internals.md#sqlalchemy.orm.Synonym "sqlalchemy.orm.Synonym") 프로퍼티의 네임스페이스를 반환합니다. |
  | [tables](#sqlalchemy.orm.Mapper.tables) | 이 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 알고 있는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 또는 `TableClause` 객체의 컬렉션을 포함하는 시퀀스입니다. |
  | [validators](#sqlalchemy.orm.Mapper.validators) | [`validates()`](mapped_attributes.md#sqlalchemy.orm.validates "sqlalchemy.orm.validates") 데코레이터를 사용하여 데코레이트된 어트리뷰트의 불변 딕셔너리입니다. |
  | [with_polymorphic_mappers](#sqlalchemy.orm.Mapper.with_polymorphic_mappers) | 기본 “다형적” 쿼리에 포함된 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체의 리스트입니다. |

  ***method* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)__init__(*class_: Type[_O]*, *local_table: [FromClause](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") | None = None*, *properties: Mapping[str, [MapperProperty](internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")[Any]] | None = None*, *primary_key: Iterable[_ORMColumnExprArgument[Any]] | None = None*, *inherits: [Mapper](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")[Any] | Type[Any] | None = None*, *inherit_condition: _ColumnExpressionArgument[bool] | None = None*, *inherit_foreign_keys: [Sequence](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[_ORMColumnExprArgument[Any]] | None = None*, *always_refresh: bool = False*, *version_id_col: _ORMColumnExprArgument[Any] | None = None*, *version_id_generator: Literal[False] | Callable[[Any], Any] | None = None*, *polymorphic_on: _ORMColumnExprArgument[Any] | str | [MapperProperty](internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")[Any] | None = None*, *_polymorphic_map: Dict[Any, [Mapper](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")[Any]] | None = None*, *polymorphic_identity: Any | None = None*, *concrete: bool = False*, *with_polymorphic: _WithPolymorphicArg | None = None*, *polymorphic_abstract: bool = False*, *polymorphic_load: Literal['selectin', 'inline'] | None = None*, *allow_partial_pks: bool = True*, *batch: bool = True*, *column_prefix: str | None = None*, *include_properties: [Sequence](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[str] | None = None*, *exclude_properties: [Sequence](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[str] | None = None*, *passive_updates: bool = True*, *passive_deletes: bool = False*, *confirm_deleted_rows: bool = True*, *eager_defaults: Literal[True, False, 'auto'] = 'auto'*, *legacy_is_orphan: bool = False*, *_compiled_cache_size: int = 100*)**
    새 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체의 직접 생성자입니다.

    [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 생성자는 직접 호출하지 않으며, 일반적으로 [선언형](mapping_styles.md#orm-declarative-mapping) 또는 [명령형](mapping_styles.md#orm-imperative-mapping) 매핑 스타일로 [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 객체를 사용하여 호출됩니다.

    버전 2.0에서 변경: 공개용 `mapper()` 함수는 제거되었습니다. 클래식 매핑 구성에는 [`registry.map_imperatively()`](#sqlalchemy.orm.registry.map_imperatively "sqlalchemy.orm.registry.map_imperatively") 메서드를 사용하세요.

    아래에 문서화된 매개변수는 [`registry.map_imperatively()`](#sqlalchemy.orm.registry.map_imperatively "sqlalchemy.orm.registry.map_imperatively") 메서드에 전달하거나, [선언적 방식의 매퍼 구성 옵션](declarative_config.md#orm-declarative-mapper-options)에서 설명하는 `__mapper_args__` 선언형 클래스 어트리뷰트에 전달할 수 있습니다.

    **매개변수:**
      - **class_** – 매핑할 클래스입니다. 선언형을 사용할 때는 선언된 클래스 자체가 이 인수로 자동 전달됩니다.
      - **local_table** – 클래스가 매핑되는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 또는 기타 [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")(즉 선택 가능 객체)입니다. 이 매퍼가 단일 테이블 상속을 사용하여 다른 매퍼를 상속하면 `None`일 수 있습니다. 선언형을 사용할 때는 [`DeclarativeBase.__table__`](#sqlalchemy.orm.DeclarativeBase.__table__ "sqlalchemy.orm.DeclarativeBase.__table__") 어트리뷰트를 통해 구성된 내용 또는 [`DeclarativeBase.__tablename__`](#sqlalchemy.orm.DeclarativeBase.__tablename__ "sqlalchemy.orm.DeclarativeBase.__tablename__") 어트리뷰트가 있어 생성된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 기반으로 확장이 이 인수를 자동으로 전달합니다.
      - **polymorphic_abstract** –

        이 클래스가 다형적 계층 구조에서 매핑되지만 직접 인스턴스화되지는 않음을 나타냅니다. 상속 계층 구조 안에서 [`Mapper.polymorphic_identity`](#sqlalchemy.orm.Mapper.params.polymorphic_identity "sqlalchemy.orm.Mapper")가 필요하지 않다는 점을 제외하면 클래스는 정상적으로 매핑됩니다. 그러나 클래스는 기반에서 [`Mapper.polymorphic_on`](#sqlalchemy.orm.Mapper.params.polymorphic_on "sqlalchemy.orm.Mapper")을 사용하는 다형적 상속 방식의 일부여야 합니다.

        버전 2.0에 추가.

        더 보기

        [polymorphic_abstract로 더 깊은 계층 만들기](inheritance.md#orm-inheritance-abstract-poly)
      - **always_refresh** – True이면 이 매핑된 클래스에 대한 모든 쿼리 연산이 세션 안에 이미 존재하는 객체 인스턴스의 모든 데이터를 덮어쓰며, 데이터베이스에서 로드된 정보로 메모리 내 변경 사항을 지웁니다. 이 플래그의 사용은 강력히 권장되지 않습니다. 대안으로 [`Query.populate_existing()`](queryguide/query.md#sqlalchemy.orm.Query.populate_existing "sqlalchemy.orm.Query.populate_existing") 메서드를 참고하세요.
      - **allow_partial_pks** –

        기본값은 True입니다. 일부 값이 NULL인 복합 기본 키가 데이터베이스 안에 존재할 수 있는 것으로 간주되어야 함을 나타냅니다. 이는 매퍼가 들어오는 행을 기존 아이덴티티에 할당할지 여부와, [`Session.merge()`](session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")가 특정 기본 키 값에 대해 먼저 데이터베이스를 확인할지 여부에 영향을 줍니다. 예를 들어 OUTER JOIN에 매핑한 경우 “부분 기본 키”가 발생할 수 있습니다.

        [`Mapper.allow_partial_pks`](#sqlalchemy.orm.Mapper.params.allow_partial_pks "sqlalchemy.orm.Mapper") 매개변수는 또한 다대일 관련 객체를 로드할 때, 부분적으로 NULL 값이 있는 복합 기본 키에 대해 데이터베이스에서 로드를 시도해야 하는지, 또는 로드 시도가 필요하지 않은지를 ORM 관계 지연 로더에 나타냅니다.

        버전 2.0.36에 추가: 관계 지연 로더 전략이 [`Mapper.allow_partial_pks`](#sqlalchemy.orm.Mapper.params.allow_partial_pks "sqlalchemy.orm.Mapper")를 참조하므로, False로 설정하면 부분적으로 NULL 값이 있는 복합 기본 키에 대한 SELECT를 내보내지 않습니다.
      - **batch** – 기본값은 `True`이며, 효율성을 위해 여러 엔티티의 저장 연산을 함께 일괄 처리할 수 있음을 나타냅니다. False로 설정하면 다음 인스턴스를 저장하기 전에 인스턴스가 완전히 저장됨을 나타냅니다. 이는 [`MapperEvents`](events.md#sqlalchemy.orm.MapperEvents "sqlalchemy.orm.MapperEvents") 리스너를 개별 행 영속성 연산 사이에 호출해야 하는 극히 드문 경우에 사용합니다.
      - **column_prefix** –

        [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체가 매핑된 클래스에 어트리뷰트로 자동 할당될 때 매핑된 어트리뷰트 이름 앞에 붙일 문자열입니다. [`Mapper.properties`](#sqlalchemy.orm.Mapper.params.properties "sqlalchemy.orm.Mapper") 딕셔너리에서 명시적으로 매핑된 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체에는 영향을 주지 않습니다.

        이 매개변수는 일반적으로 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 별도로 유지하는 명령형 매핑에서 유용합니다. 아래에서는 `user_table` [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 `user_id`, `user_name`, `password`라는 열이 있다고 가정합니다:

        ```python
        class User(Base):
            __table__ = user_table
            __mapper_args__ = {"column_prefix": "_"}
        ```

        위 매핑은 `user_id`, `user_name`, `password` 열을 매핑된 `User` 클래스의 `_user_id`, `_user_name`, `_password`라는 어트리뷰트에 할당합니다.

        [`Mapper.column_prefix`](#sqlalchemy.orm.Mapper.params.column_prefix "sqlalchemy.orm.Mapper") 매개변수는 최신 사용에서는 흔하지 않습니다. 리플렉션된 테이블을 다룰 때 명명 방식을 자동화하는 더 유연한 접근 방식은 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체가 리플렉션될 때 이를 가로채는 것입니다. 이 사용 패턴에 관한 참고 사항은 [리플렉션된 테이블의 열 이름 지정 방식 자동화하기](declarative_tables.md#mapper-automated-reflection-schemes) 절을 참고하세요.
      - **concrete** –

        True이면 이 매퍼가 부모 매퍼와 구체 테이블 상속을 사용해야 함을 나타냅니다.

        예제는 [구체 테이블 상속](inheritance.md#concrete-inheritance) 절을 참고하세요.
      - **confirm_deleted_rows** – 기본값은 True입니다. 특정 기본 키를 기반으로 하나 이상의 행에 대한 DELETE가 발생할 때, 일치한 행 수가 예상된 행 수와 같지 않으면 경고가 내보내집니다. 데이터베이스 ON DELETE CASCADE 규칙이 이러한 행 중 일부를 자동으로 삭제할 수 있는 경우를 처리하기 위해 이 매개변수를 False로 설정할 수 있습니다. 이 경고는 향후 릴리스에서 예외로 변경될 수 있습니다.
      - **eager_defaults** –

        True이면 ORM은 INSERT 또는 UPDATE 후 서버가 생성한 기본값을 만료된 상태로 두어 다음 접근 시 가져오게 하지 않고 즉시 가져옵니다. 이는 플러시가 완료되기 전에 서버가 생성한 값이 즉시 필요한 이벤트 방식에 사용할 수 있습니다.

        값 가져오기는 `INSERT` 또는 `UPDATE` 문에 인라인으로 `RETURNING`을 사용하거나, 백엔드가 `RETURNING`을 지원하지 않으면 `INSERT` 또는 `UPDATE` 다음에 추가 `SELECT` 문을 더하여 수행됩니다.

        `RETURNING`의 사용은 특히 SQLAlchemy가 [insertmanyvalues](../core/connections.md#engine-insertmanyvalues)를 활용할 수 있는 `INSERT` 문에서 성능이 매우 좋습니다. 반면 추가 `SELECT`의 사용은 상대적으로 성능이 좋지 않으며, 이러한 새 어트리뷰트에 어차피 접근하지 않는다면 불필요한 추가 SQL 왕복을 더합니다.

        이러한 이유로 [`Mapper.eager_defaults`](#sqlalchemy.orm.Mapper.params.eager_defaults "sqlalchemy.orm.Mapper")의 기본값은 문자열 값 `"auto"`입니다. 이는 기반 데이터베이스가 `RETURNING`을 지원하고 사용 중인 방언이 INSERT 문에 대해 “insertmanyreturning”을 지원하는 경우 `RETURNING`을 사용하여 INSERT의 서버 기본값을 가져와야 함을 나타냅니다. 기반 데이터베이스가 `RETURNING`을 지원하지 않거나 “insertmanyreturning”을 사용할 수 없으면 서버 기본값을 가져오지 않습니다.

        버전 2.0.0rc1에서 변경: [`Mapper.eager_defaults`](#sqlalchemy.orm.Mapper.params.eager_defaults "sqlalchemy.orm.Mapper")에 “auto” 옵션을 추가했습니다

        더 보기

        [서버가 생성한 기본값 가져오기](persistence_techniques.md#orm-server-defaults)

        버전 2.0.0에서 변경: 이제 RETURNING은 [insertmanyvalues](../core/connections.md#engine-insertmanyvalues) 기능을 사용하여 한 번에 INSERT되는 여러 행과 함께 동작하며, 이는 무엇보다도 이를 지원하는 백엔드에서 [`Mapper.eager_defaults`](#sqlalchemy.orm.Mapper.params.eager_defaults "sqlalchemy.orm.Mapper") 기능의 성능을 매우 좋게 합니다.
      - **exclude_properties** –

        매핑에서 제외할 문자열 열 이름의 리스트 또는 집합입니다.

        더 보기

        [테이블 열의 부분집합 매핑하기](declarative_tables.md#include-exclude-cols)
      - **include_properties** –

        매핑할 문자열 열 이름을 포함하는 리스트 또는 집합입니다.

        더 보기

        [테이블 열의 부분집합 매핑하기](declarative_tables.md#include-exclude-cols)
      - **inherits** –

        이 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 *상속*해야 하는 상위 클래스를 나타내는 매핑된 클래스 또는 그에 대응하는 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")입니다. 여기서 매핑된 클래스는 다른 매퍼의 클래스의 서브클래스여야 합니다. 선언형을 사용할 때는 선언된 클래스의 자연스러운 클래스 계층 구조의 결과로 이 인수가 자동으로 전달됩니다.

        더 보기

        [클래스 상속 계층 매핑하기](inheritance.md#inheritance-toplevel)
      - **inherit_condition** – 조인된 테이블 상속에서 두 테이블이 조인되는 방식을 정의하는 SQL 표현식입니다. 기본값은 두 테이블 사이의 자연 조인입니다.
      - **inherit_foreign_keys** – `inherit_condition`을 사용하고 존재하는 열에 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 구성이 없는 경우, 이 매개변수를 사용하여 어떤 열이 “외래” 열인지 지정할 수 있습니다. 대부분의 경우 `None`으로 둘 수 있습니다.
      - **legacy_is_orphan** –

        불리언이며 기본값은 `False`입니다. `True`이면 이 매퍼가 매핑하는 객체에 “레거시” 고아 판단을 적용하도록 지정합니다. 이는 대기(즉 영속이 아닌) 객체가 이 매퍼에 대해 `delete-orphan` 캐스케이드를 지정하는 *모든* 부모와의 연관이 해제될 때만 소유하는 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 자동으로 제거된다는 의미입니다. 새 기본 동작은 객체가 `delete-orphan` 캐스케이드를 지정하는 부모 중 *하나라도* 연관이 해제되면 자동으로 제거되는 것입니다. 이 동작은 영속 객체의 동작과 더 일관되며, 고아 객체가 이미 플러시되었는지 여부와 관계없이 더 많은 시나리오에서 일관된 동작을 허용합니다.

        이 변경에 관한 자세한 내용은 [The consideration of a “pending” object as an “orphan” has been made more aggressive](https://docs.sqlalchemy.org/en/21/changelog/migration_08.html#legacy-is-orphan-addition)의 변경 참고 사항과 예제를 참고하세요.
      - **passive_deletes** –

        조인된 테이블 상속 엔티티가 삭제될 때 외래 키 열의 DELETE 동작을 나타냅니다. 기본 매퍼의 기본값은 `False`입니다. 상속하는 매퍼의 경우 상위 클래스 매퍼에서 값이 `True`로 설정되지 않는 한 기본값은 `False`입니다.

        `True`이면 이 매퍼의 테이블을 상위 클래스 테이블에 연결하는 외래 키 관계에 ON DELETE CASCADE가 구성되어 있다고 가정합니다. 따라서 작업 단위가 엔티티를 삭제하려고 할 때 이 테이블이 아니라 상위 클래스 테이블에 대해서만 DELETE 문을 내보내면 됩니다.

        `False`이면 이 매퍼의 테이블에 대해 DELETE 문이 개별적으로 내보내집니다. 이 테이블에 로컬인 기본 키 어트리뷰트가 로드되지 않았다면 이러한 어트리뷰트의 유효성을 검사하기 위해 SELECT를 내보내야 합니다. 조인된 테이블 서브클래스의 기본 키 열은 객체 전체의 “기본 키”의 일부가 아니라는 점에 유의하세요.

        `True` 값은 **항상** 서브클래스 매퍼에 강제된다는 점에 유의하세요. 즉 상위 클래스가 passive_deletes를 지정하면서 모든 서브클래스 매퍼에 적용되지 않게 할 수는 없습니다.

        더 보기

        [ORM 관계에 외래 키 ON DELETE 캐스케이드 사용하기](cascades.md#passive-deletes) - [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")과 함께 사용하는 비슷한 기능의 설명

        `mapper.passive_updates` - 조인된 테이블 상속 매퍼의 ON UPDATE CASCADE 지원
      - **passive_updates** –

        조인된 테이블 상속 매핑에서 기본 키 열이 변경될 때 외래 키 열의 UPDATE 동작을 나타냅니다. 기본값은 `True`입니다.

        True이면 데이터베이스의 외래 키에 ON UPDATE CASCADE가 구성되어 있고, 데이터베이스가 원본 열에서 조인된 테이블 행의 종속 열로 UPDATE를 전파하는 것을 처리한다고 가정합니다.

        False이면 데이터베이스가 참조 무결성을 강제하지 않으며 업데이트에 대해 자체 CASCADE 연산을 실행하지 않는다고 가정합니다. 작업 단위 과정은 기본 키가 변경되는 동안 종속 열에 대해 UPDATE 문을 내보냅니다.

        더 보기

        [변경 가능한 기본 키 / 업데이트 캐스케이드](relationship_persistence.md#passive-updates) - [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")과 함께 사용하는 비슷한 기능의 설명

        `mapper.passive_deletes` - 조인된 테이블 상속 매퍼의 ON DELETE CASCADE 지원
      - **polymorphic_load** –

        상속 계층 구조의 서브클래스에 대한 “다형적 로딩” 동작을 지정합니다(조인된 테이블 및 단일 테이블 상속만 해당). 유효한 값은 다음과 같습니다.

        > - “‘inline’” - 이 클래스가 “with_polymorphic” 매퍼의 일부여야 함을 지정합니다. 예를 들어 기반에 대한 SELECT 쿼리에 이 클래스의 열이 포함됩니다.
        > - “‘selectin’” - 이 클래스의 인스턴스가 로드될 때 이 서브클래스에 특정한 열을 조회하기 위해 추가 SELECT가 내보내지도록 지정합니다. SELECT는 IN을 사용하여 여러 서브클래스를 한 번에 가져옵니다.

        더 보기

        [매퍼에 with_polymorphic() 구성하기](queryguide/inheritance.md#with-polymorphic-mapper-config)

        [selectin_polymorphic() 사용하기](queryguide/inheritance.md#polymorphic-selectin)
      - **polymorphic_on** –

        상속하는 클래스가 있을 때 들어오는 행의 대상 클래스를 결정하는 데 사용되는 열, 어트리뷰트 또는 SQL 표현식을 지정합니다.

        문자열 어트리뷰트 이름으로 지정하거나, [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 또는 선언형 매핑의 [`mapped_column()`](#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 객체와 같은 SQL 표현식으로 지정할 수 있습니다. 일반적으로 SQL 표현식은 가장 기본이 되는 매핑된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 열에 대응할 것으로 예상됩니다:

        ```python
        class Employee(Base):
            __tablename__ = "employee"

            id: Mapped[int] = mapped_column(primary_key=True)
            discriminator: Mapped[str] = mapped_column(String(50))

            __mapper_args__ = {
                "polymorphic_on": discriminator,
                "polymorphic_identity": "employee",
            }
        ```

        이 예제에서 조건부 접근 방식을 제공하기 위해 [`case()`](../core/sqlelement.md#sqlalchemy.sql.expression.case "sqlalchemy.sql.expression.case") 구성 요소를 사용하는 것과 같이 SQL 표현식으로 지정할 수도 있습니다:

        ```python
        class Employee(Base):
            __tablename__ = "employee"

            id: Mapped[int] = mapped_column(primary_key=True)
            discriminator: Mapped[str] = mapped_column(String(50))

            __mapper_args__ = {
                "polymorphic_on": case(
                    (discriminator == "EN", "engineer"),
                    (discriminator == "MA", "manager"),
                    else_="employee",
                ),
                "polymorphic_identity": "employee",
            }
        ```

        문자열 이름을 사용하여 모든 어트리뷰트를 참조할 수도 있으며, 이는 어노테이션이 지정된 열 구성을 사용할 때 특히 유용합니다:

        ```python
        class Employee(Base):
            __tablename__ = "employee"

            id: Mapped[int] = mapped_column(primary_key=True)
            discriminator: Mapped[str]

            __mapper_args__ = {
                "polymorphic_on": "discriminator",
                "polymorphic_identity": "employee",
            }
        ```

        로컬로 매핑된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 없는 어트리뷰트나 표현식을 참조하도록 `polymorphic_on`을 설정하지만 판별자의 값을 데이터베이스에 영속화해야 하는 경우, 판별자의 값은 새 인스턴스에 자동으로 설정되지 않습니다. 수동 방식이나 이벤트 리스너를 통해 사용자가 직접 처리해야 합니다. 이러한 리스너를 설정하는 일반적인 접근 방식은 다음과 같습니다:

        ```python
        from sqlalchemy import event
        from sqlalchemy.orm import object_mapper

        @event.listens_for(Employee, "init", propagate=True)
        def set_identity(instance, *arg, **kw):
            mapper = object_mapper(instance)
            instance.discriminator = mapper.polymorphic_identity
        ```

        위에서는 매핑된 클래스의 `polymorphic_identity` 값을 `discriminator` 어트리뷰트에 할당하여, 데이터베이스의 `discriminator` 열에 값을 영속화합니다.

        경고

        현재 **판별자 열은 하나만 설정할 수 있으며**, 일반적으로 계층 구조에서 가장 기본이 되는 클래스에 설정합니다. “캐스케이드되는” 다형적 열은 아직 지원되지 않습니다.

        더 보기

        [클래스 상속 계층 매핑하기](inheritance.md#inheritance-toplevel)
      - **polymorphic_identity** –

        [`Mapper.polymorphic_on`](#sqlalchemy.orm.Mapper.params.polymorphic_on "sqlalchemy.orm.Mapper") 설정이 참조하는 열 표현식이 반환하는, 이 특정 클래스를 식별하는 값을 지정합니다. 행이 수신되면 [`Mapper.polymorphic_on`](#sqlalchemy.orm.Mapper.params.polymorphic_on "sqlalchemy.orm.Mapper") 열 표현식에 대응하는 값을 이 값과 비교하여, 새로 재구성되는 객체에 어떤 서브클래스를 사용해야 하는지 나타냅니다.

        더 보기

        [클래스 상속 계층 매핑하기](inheritance.md#inheritance-toplevel)
      - **properties** –

        객체 어트리뷰트의 문자열 이름을 해당 어트리뷰트의 영속성 동작을 정의하는 [`MapperProperty`](internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty") 인스턴스에 매핑하는 딕셔너리입니다. 매핑된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 있는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체는 재정의하지 않는 한 매핑 시 자동으로 `ColumnProperty` 인스턴스에 들어간다는 점에 유의하세요. 선언형을 사용할 때는 선언된 클래스 본문에 선언된 모든 [`MapperProperty`](internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty") 인스턴스를 기반으로 이 인수가 자동으로 전달됩니다.

        더 보기

        [properties 딕셔너리](mapping_styles.md#orm-mapping-properties) - [ORM 매핑된 클래스 개요](mapping_styles.md#orm-mapping-classes-toplevel)에 있음
      - **primary_key** –

        이 매퍼의 선택 가능한 단위에 사용할 기본 키를 정의하는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 리스트, 또는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 참조하는 어트리뷰트 이름의 문자열 이름 리스트입니다. 이는 일반적으로 단순히 `local_table`의 기본 키이지만 여기서 재정의할 수 있습니다.

        버전 2.0.2에서 변경: [`Mapper.primary_key`](#sqlalchemy.orm.Mapper.params.primary_key "sqlalchemy.orm.Mapper") 인수를 문자열 어트리뷰트 이름으로도 나타낼 수 있습니다.

        더 보기

        [명시적인 기본 키 열 집합에 매핑하기](declarative_tables.md#mapper-primary-key) - 배경 설명과 사용 예제
      - **version_id_col** –

        테이블에서 행의 실행 버전 id를 유지하는 데 사용될 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")입니다. 이는 플러시에서 동시 업데이트나 오래된 데이터의 존재를 감지하는 데 사용됩니다. 방법은 UPDATE 문이 마지막으로 알려진 버전 id와 일치하지 않는지 감지하여 [`StaleDataError`](exceptions.md#sqlalchemy.orm.exc.StaleDataError "sqlalchemy.orm.exc.StaleDataError") 예외를 발생시키는 것입니다. `version_id_generator`가 대체 버전 생성기를 지정하지 않는 한 기본적으로 열은 [`Integer`](../core/type_basics.md#sqlalchemy.types.Integer "sqlalchemy.types.Integer") 타입이어야 합니다.

        더 보기

        [버전 카운터 구성하기](versioning.md#mapper-version-counter) - 버전 카운팅과 그 근거에 관한 설명.
      - **version_id_generator** –

        새 버전 id를 생성하는 방법을 정의합니다. 기본값은 `None`이며, 단순한 정수 카운팅 방식을 사용함을 나타냅니다. 사용자 정의 버전 관리 방식을 제공하려면 다음 형식의 콜러블 함수를 제공하세요:

        ```python
        def generate_version(version):
            return next_version
        ```

        또는 `False` 값을 지정하여 트리거와 같은 서버 측 버전 관리 함수나 버전 id 생성기 밖의 프로그래밍 방식 버전 관리 방식을 사용할 수 있습니다. 이 옵션을 사용할 때의 중요한 사항에 관한 설명은 [서버 측 버전 카운터](versioning.md#server-side-version-counter)를 참고하세요.

        더 보기

        [사용자 정의 버전 카운터 / 타입](versioning.md#custom-version-counter)

        [서버 측 버전 카운터](versioning.md#server-side-version-counter)
      - **with_polymorphic** –

        “다형적” 로딩의 기본 스타일, 즉 어떤 테이블을 한 번에 쿼리하는지 나타내는 `(<classes>, <selectable>)` 형식의 튜플입니다. <classes>는 한 번에 로드해야 하는 상속된 클래스를 나타내는 단일 매퍼 및/또는 클래스이거나 그 리스트입니다. 특별한 값 `'*'`를 사용하여 모든 하위 클래스를 즉시 로드해야 함을 나타낼 수 있습니다. 두 번째 튜플 인수 <selectable>은 여러 클래스를 쿼리하는 데 사용될 선택 가능 객체를 나타냅니다.

        최신 매핑에서는 다형적 로딩 스타일을 서브클래스별로 나타내는 기법인 [`Mapper.polymorphic_load`](#sqlalchemy.orm.Mapper.params.polymorphic_load "sqlalchemy.orm.Mapper") 매개변수가 [`Mapper.with_polymorphic`](#sqlalchemy.orm.Mapper.params.with_polymorphic "sqlalchemy.orm.Mapper")의 사용보다 나을 수 있습니다.

        더 보기

        [매퍼에 with_polymorphic() 구성하기](queryguide/inheritance.md#with-polymorphic-mapper-config)

  ***method* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)add_properties(*dict_of_properties*)**
    add_property를 사용하여 주어진 프로퍼티 딕셔너리를 이 매퍼에 추가합니다.

  ***method* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)add_property(*key: str*, *prop: [Column](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.sql.schema.Column")[Any] | [MapperProperty](internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.interfaces.MapperProperty")[Any]*) → None**
    이 매퍼에 개별 MapperProperty를 추가합니다.

    매퍼가 아직 구성되지 않았다면 생성자에 전송된 초기 프로퍼티 딕셔너리에 프로퍼티를 추가하기만 합니다. 이 Mapper가 이미 구성되었다면 주어진 MapperProperty가 즉시 구성됩니다.

  ***attribute* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)all_orm_descriptors**
    매핑된 클래스와 연관된 모든 [`InspectionAttr`](internals.md#sqlalchemy.orm.InspectionAttr "sqlalchemy.orm.InspectionAttr") 어트리뷰트의 네임스페이스입니다.

    이러한 어트리뷰트는 모든 경우에 매핑된 클래스 또는 그 상위 클래스와 연관된 Python [디스크립터](../glossary.md#term-descriptors)입니다.

    이 네임스페이스에는 클래스에 매핑된 어트리뷰트뿐만 아니라 확장 모듈이 선언한 어트리뷰트도 포함됩니다. [`InspectionAttr`](internals.md#sqlalchemy.orm.InspectionAttr "sqlalchemy.orm.InspectionAttr")을 상속하는 모든 Python 디스크립터 타입이 포함됩니다. 여기에는 [`QueryableAttribute`](internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.QueryableAttribute")와 [`hybrid_property`](extensions/hybrid.md#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property"), [`hybrid_method`](extensions/hybrid.md#sqlalchemy.ext.hybrid.hybrid_method "sqlalchemy.ext.hybrid.hybrid_method"), [`AssociationProxy`](extensions/associationproxy.md#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy")와 같은 확장 타입이 포함됩니다.

    매핑된 어트리뷰트와 확장 어트리뷰트를 구별하기 위해 [`InspectionAttr.extension_type`](internals.md#sqlalchemy.orm.InspectionAttr.extension_type "sqlalchemy.orm.InspectionAttr.extension_type") 어트리뷰트는 서로 다른 확장 타입을 구별하는 상수를 참조합니다.

    어트리뷰트의 정렬은 다음 규칙을 기반으로 합니다.

    1. 클래스와 그 상위 클래스를 서브클래스에서 상위 클래스 순서로 순회합니다(즉 `cls.__mro__`를 순회합니다)
    2. 각 클래스에 대해, 아래 3단계의 어트리뷰트를 제외하고 `__dict__`에 나타나는 순서대로 어트리뷰트를 산출합니다. 순서는 애플리케이션이나 매퍼가 나중에 추가한 어트리뷰트를 제외하면 클래스가 생성된 순서와 같습니다.
    3. 특정 어트리뷰트 키가 상위 클래스의 `__dict__`에도 있으면, 처음 나타난 클래스가 아니라 해당 상위 클래스의 순회에 포함됩니다.

    위 과정은 어트리뷰트가 클래스에 할당된 순서의 관점에서 결정적인 순서를 생성합니다.

    [`QueryableAttribute`](internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.QueryableAttribute")를 다룰 때 `QueryableAttribute.property` 어트리뷰트는 [`MapperProperty`](internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty") 프로퍼티를 참조하며, 이는 [`Mapper.attrs`](#sqlalchemy.orm.Mapper.attrs "sqlalchemy.orm.Mapper.attrs")를 통해 매핑된 프로퍼티의 컬렉션을 참조할 때 얻는 것입니다.

    경고

    [`Mapper.all_orm_descriptors`](#sqlalchemy.orm.Mapper.all_orm_descriptors "sqlalchemy.orm.Mapper.all_orm_descriptors") 접근자 네임스페이스는 `OrderedProperties`의 인스턴스입니다. 이는 `OrderedProperties.items()` 및 `OrderedProperties.values()`와 같은 소수의 이름이 있는 메서드를 포함하는, 딕셔너리와 비슷한 객체입니다. 어트리뷰트에 동적으로 접근할 때는 이름 충돌을 피하기 위해 `getattr(mapper.all_orm_descriptors, somename)`보다 `mapper.all_orm_descriptors[somename]`과 같은 딕셔너리 접근 방식을 사용하는 것이 좋습니다.

    더 보기

    [`Mapper.attrs`](#sqlalchemy.orm.Mapper.attrs "sqlalchemy.orm.Mapper.attrs")

  ***attribute* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)attrs**
    이 매퍼와 연관된 모든 [`MapperProperty`](internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty") 객체의 네임스페이스입니다.

    이는 키 이름을 기반으로 각 프로퍼티를 제공하는 객체입니다. 예를 들어 `User.name` 어트리뷰트가 있는 `User` 클래스의 매퍼는 `mapper.attrs.name`을 제공하며, 이는 `name` 열을 나타내는 [`ColumnProperty`](internals.md#sqlalchemy.orm.ColumnProperty "sqlalchemy.orm.ColumnProperty")입니다. 네임스페이스 객체를 순회할 수도 있으며, 이때 각 [`MapperProperty`](internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")를 산출합니다.

    [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")에는 [`synonyms`](#sqlalchemy.orm.Mapper.synonyms "sqlalchemy.orm.Mapper.synonyms"), [`column_attrs`](#sqlalchemy.orm.Mapper.column_attrs "sqlalchemy.orm.Mapper.column_attrs"), [`relationships`](#sqlalchemy.orm.Mapper.relationships "sqlalchemy.orm.Mapper.relationships"), [`composites`](#sqlalchemy.orm.Mapper.composites "sqlalchemy.orm.Mapper.composites")를 포함하여 반환되는 프로퍼티의 타입을 제한하는, 이 어트리뷰트의 미리 필터링된 여러 뷰가 있습니다.

    경고

    [`Mapper.attrs`](#sqlalchemy.orm.Mapper.attrs "sqlalchemy.orm.Mapper.attrs") 접근자 네임스페이스는 `OrderedProperties`의 인스턴스입니다. 이는 `OrderedProperties.items()` 및 `OrderedProperties.values()`와 같은 소수의 이름이 있는 메서드를 포함하는, 딕셔너리와 비슷한 객체입니다. 어트리뷰트에 동적으로 접근할 때는 이름 충돌을 피하기 위해 `getattr(mapper.attrs, somename)`보다 `mapper.attrs[somename]`과 같은 딕셔너리 접근 방식을 사용하는 것이 좋습니다.

    더 보기

    [`Mapper.all_orm_descriptors`](#sqlalchemy.orm.Mapper.all_orm_descriptors "sqlalchemy.orm.Mapper.all_orm_descriptors")

  ***attribute* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)base_mapper*: [Mapper](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")[Any]***
    상속 체인에서 가장 기본이 되는 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")입니다.

    상속하지 않는 시나리오에서 이 어트리뷰트는 항상 이 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")입니다. 상속 시나리오에서는 상속 체인의 다른 모든 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체의 부모인 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")를 참조합니다.

    이는 매퍼 생성 중에 결정되는 *읽기 전용* 어트리뷰트입니다. 직접 수정하면 동작이 정의되지 않습니다.

  ***attribute* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)c**
    [`Mapper.columns`](#sqlalchemy.orm.Mapper.columns "sqlalchemy.orm.Mapper.columns")의 동의어입니다.

  ***method* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)cascade_iterator(*type_: str*, *state: [InstanceState](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")[_O]*, *halt_on: Callable[[[InstanceState](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")[Any]], bool] | None = None*) → Iterator[[Tuple](../core/sqlelement.md#sqlalchemy.sql.expression.Tuple "sqlalchemy.sql.expression.Tuple")[object, [Mapper](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")[Any], [InstanceState](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")[Any], _InstanceDict]]**
    주어진 캐스케이드 규칙을 충족하는 모든 관계에 대해 객체 그래프의 각 요소와 그 매퍼를 순회합니다.

    **매개변수:**
      - **type_** –

        캐스케이드 규칙의 이름입니다(즉 `"save-update"`, `"delete"` 등).

        참고

        여기서는 `"all"` 캐스케이드가 허용되지 않습니다. 제네릭 객체 순회 함수는 [주어진 객체와 관련된 모든 객체를 순회하려면 어떻게 하나요?](../faq/sessions.md#faq-walk-objects)를 참고하세요.
      - **state** – 선두 InstanceState입니다. 하위 항목은 이 객체의 매퍼에 정의된 관계에 따라 처리됩니다.

    **반환:**
      이 메서드는 개별 객체 인스턴스를 산출합니다.

    더 보기

    [캐스케이드](cascades.md#unitofwork-cascades)

    [주어진 객체와 관련된 모든 객체를 순회하려면 어떻게 하나요?](../faq/sessions.md#faq-walk-objects) - 캐스케이드에 의존하지 않고 모든 객체를 순회하는 제네릭 함수를 보여 줍니다.

  ***attribute* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)class_*: Type[_O]***
    이 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 매핑된 클래스입니다.

  ***attribute* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)class_manager*: [ClassManager](internals.md#sqlalchemy.orm.ClassManager "sqlalchemy.orm.ClassManager")[_O]***
    이 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")의 이벤트 리스너와 클래스에 바인딩된 디스크립터를 유지하는 [`ClassManager`](internals.md#sqlalchemy.orm.ClassManager "sqlalchemy.orm.ClassManager")입니다.

    이는 매퍼 생성 중에 결정되는 *읽기 전용* 어트리뷰트입니다. 직접 수정하면 동작이 정의되지 않습니다.

  ***attribute* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)column_attrs**
    이 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 유지하는 모든 [`ColumnProperty`](internals.md#sqlalchemy.orm.ColumnProperty "sqlalchemy.orm.ColumnProperty") 프로퍼티의 네임스페이스를 반환합니다.

    더 보기

    [`Mapper.attrs`](#sqlalchemy.orm.Mapper.attrs "sqlalchemy.orm.Mapper.attrs") - 모든 [`MapperProperty`](internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty") 객체의 네임스페이스.

  ***attribute* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)columns**
    이 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 유지하는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 또는 기타 스칼라 표현식 객체의 컬렉션입니다.

    이 컬렉션은 모든 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체의 `c` 어트리뷰트와 똑같이 동작하지만, 이 매핑에 포함된 열만 존재하며, 반드시 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 자체의 `key` 어트리뷰트가 아니라 매핑에 정의된 어트리뷰트 이름을 키로 사용한다는 점이 다릅니다. 또한 [`column_property()`](#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")로 매핑된 스칼라 표현식도 여기에 존재합니다.

    이는 매퍼 생성 중에 결정되는 *읽기 전용* 어트리뷰트입니다. 직접 수정하면 동작이 정의되지 않습니다.

  ***method* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)common_parent(*other: [Mapper](#sqlalchemy.orm.Mapper "sqlalchemy.orm.mapper.Mapper")[Any]*) → bool**
    주어진 매퍼가 이 매퍼와 공통된 상속 부모를 공유하면 true를 반환합니다.

  ***attribute* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)composites**
    이 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 유지하는 모든 [`Composite`](internals.md#sqlalchemy.orm.Composite "sqlalchemy.orm.Composite") 프로퍼티의 네임스페이스를 반환합니다.

    더 보기

    [`Mapper.attrs`](#sqlalchemy.orm.Mapper.attrs "sqlalchemy.orm.Mapper.attrs") - 모든 [`MapperProperty`](internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty") 객체의 네임스페이스.

  ***attribute* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)concrete*: bool***
    이 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 구체 상속 매퍼이면 `True`를 나타냅니다.

    이는 매퍼 생성 중에 결정되는 *읽기 전용* 어트리뷰트입니다. 직접 수정하면 동작이 정의되지 않습니다.

  ***attribute* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)configured*: bool* *= False***
    이 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 구성되었으면 `True`를 나타냅니다.

    이는 매퍼 생성 중에 결정되는 *읽기 전용* 어트리뷰트입니다. 직접 수정하면 동작이 정의되지 않습니다.

    더 보기

    [`configure_mappers()`](#sqlalchemy.orm.configure_mappers "sqlalchemy.orm.configure_mappers").

  ***attribute* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)entity**
    검사 API의 일부입니다.

    self.class_를 반환합니다.

  ***method* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)get_property(*key: str*, *_configure_mappers: bool = False*) → [MapperProperty](internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.interfaces.MapperProperty")[Any]**
    주어진 키와 연관된 MapperProperty를 반환합니다.

  ***method* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)get_property_by_column(*column: [ColumnElement](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[_T]*) → [MapperProperty](internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")[_T]**
    [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체가 주어지면 이 열을 매핑하는 [`MapperProperty`](internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")를 반환합니다.

  ***method* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)identity_key_from_instance(*instance: _O*) → _IdentityKeyType[_O]**
    기본 키 어트리뷰트를 기반으로 주어진 인스턴스의 아이덴티티 키를 반환합니다.

    인스턴스의 상태가 만료된 경우 이 메서드를 호출하면 객체가 삭제되었는지 확인하기 위해 데이터베이스를 확인합니다. 행이 더 이상 존재하지 않으면 [`ObjectDeletedError`](exceptions.md#sqlalchemy.orm.exc.ObjectDeletedError "sqlalchemy.orm.exc.ObjectDeletedError")가 발생합니다.

    이 값은 일반적으로 인스턴스 상태에서 key라는 어트리뷰트 이름으로도 찾을 수 있습니다.

  ***method* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)identity_key_from_primary_key(*primary_key: [Tuple](../core/sqlelement.md#sqlalchemy.sql.expression.Tuple "sqlalchemy.sql.expression.Tuple")[Any, ...]*, *identity_token: Any | None = None*) → _IdentityKeyType[_O]**
    아이덴티티 맵에서 항목을 저장/조회하는 데 사용할 아이덴티티 맵 키를 반환합니다.

    **매개변수:**
      **primary_key** – 식별자를 나타내는 값의 리스트입니다.

  ***method* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)identity_key_from_row(*row: [Row](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")[Unpack[TupleAny]] | [RowMapping](../core/connections.md#sqlalchemy.engine.RowMapping "sqlalchemy.engine.RowMapping")*, *identity_token: Any | None = None*, *adapter: ORMAdapter | None = None*) → _IdentityKeyType[_O]**
    아이덴티티 맵에서 항목을 저장/조회하는 데 사용할 아이덴티티 맵 키를 반환합니다.

    **매개변수:**
      **row** –

      ORM 매핑된 기본 키 열에서 선택한 결과 집합이 생성한 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 또는 [`RowMapping`](../core/connections.md#sqlalchemy.engine.RowMapping "sqlalchemy.engine.RowMapping")입니다.

      버전 2.0에서 변경: “row” 인수에 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 또는 [`RowMapping`](../core/connections.md#sqlalchemy.engine.RowMapping "sqlalchemy.engine.RowMapping")이 허용됩니다

  ***attribute* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)inherits*: [Mapper](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")[Any] | None***
    있는 경우 이 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 상속하는 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")를 참조합니다.

  ***attribute* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)is_mapper *= True***
    검사 API의 일부입니다.

  ***method* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)is_sibling(*other: [Mapper](#sqlalchemy.orm.Mapper "sqlalchemy.orm.mapper.Mapper")[Any]*) → bool**
    다른 매퍼가 이 매퍼의 상속 형제이면 true를 반환합니다. 부모는 공통이지만 분기가 다릅니다

  ***method* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)isa(*other: [Mapper](#sqlalchemy.orm.Mapper "sqlalchemy.orm.mapper.Mapper")[Any]*) → bool**
    이 매퍼가 주어진 매퍼를 상속하면 True를 반환합니다.

  ***attribute* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)iterate_properties**
    모든 MapperProperty 객체의 이터레이터를 반환합니다.

  ***attribute* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)local_table*: [FromClause](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")***
    이 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 직접 참조하는 [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")입니다.

    일반적으로 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 인스턴스이며, 모든 [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")일 수 있습니다.

    “로컬” 테이블은 어트리뷰트 접근 및 플러시 관점에서 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 직접 관리할 책임이 있는 선택 가능 객체입니다. 상속하지 않는 매퍼의 경우 [`Mapper.local_table`](#sqlalchemy.orm.Mapper.local_table "sqlalchemy.orm.Mapper.local_table")은 [`Mapper.persist_selectable`](#sqlalchemy.orm.Mapper.persist_selectable "sqlalchemy.orm.Mapper.persist_selectable")과 같습니다. 상속하는 매퍼의 경우 [`Mapper.local_table`](#sqlalchemy.orm.Mapper.local_table "sqlalchemy.orm.Mapper.local_table")은 조인 안의 특정 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 같이, 이 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 로드/영속화하는 열을 포함하는 [`Mapper.persist_selectable`](#sqlalchemy.orm.Mapper.persist_selectable "sqlalchemy.orm.Mapper.persist_selectable")의 특정 부분을 참조합니다.

    더 보기

    [`Mapper.persist_selectable`](#sqlalchemy.orm.Mapper.persist_selectable "sqlalchemy.orm.Mapper.persist_selectable").

    [`Mapper.selectable`](#sqlalchemy.orm.Mapper.selectable "sqlalchemy.orm.Mapper.selectable").

  ***attribute* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)mapper**
    검사 API의 일부입니다.

    self를 반환합니다.

  ***method* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)path_string() → str**
    `PathRegistry` 문자열 표현에서 사용할, 이 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")의 사용자용 이름을 반환합니다.

  ***attribute* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)persist_selectable*: [FromClause](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")***
    이 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 매핑된 [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")입니다.

    일반적으로 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 인스턴스이며, 모든 [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")일 수 있습니다.

    [`Mapper.persist_selectable`](#sqlalchemy.orm.Mapper.persist_selectable "sqlalchemy.orm.Mapper.persist_selectable")은 [`Mapper.local_table`](#sqlalchemy.orm.Mapper.local_table "sqlalchemy.orm.Mapper.local_table")과 비슷하지만, 상속 시나리오에서 상속하는 클래스 계층 구조 전체를 나타내는 [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")를 나타냅니다.

    :attr.`.Mapper.persist_selectable`은 [`Mapper.selectable`](#sqlalchemy.orm.Mapper.selectable "sqlalchemy.orm.Mapper.selectable") 어트리뷰트와도 별개이며, 후자는 열을 선택하는 데 사용되는 대체 서브쿼리일 수 있습니다. :attr.`.Mapper.persist_selectable`은 영속화 연산에서 기록될 열을 지향합니다.

    더 보기

    [`Mapper.selectable`](#sqlalchemy.orm.Mapper.selectable "sqlalchemy.orm.Mapper.selectable").

    [`Mapper.local_table`](#sqlalchemy.orm.Mapper.local_table "sqlalchemy.orm.Mapper.local_table").

  ***attribute* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)polymorphic_identity*: Any | None***
    결과 행을 로딩하는 동안 [`Mapper.polymorphic_on`](#sqlalchemy.orm.Mapper.polymorphic_on "sqlalchemy.orm.Mapper.polymorphic_on") 열과 일치시키는 식별자를 나타냅니다.

    상속에서만 사용되며, 이 객체는 [`Mapper.polymorphic_on`](#sqlalchemy.orm.Mapper.polymorphic_on "sqlalchemy.orm.Mapper.polymorphic_on")이 나타내는 열의 타입과 비교할 수 있는 모든 타입일 수 있습니다.

    이는 매퍼 생성 중에 결정되는 *읽기 전용* 어트리뷰트입니다. 직접 수정하면 동작이 정의되지 않습니다.

  ***method* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)polymorphic_iterator() → Iterator[[Mapper](#sqlalchemy.orm.Mapper "sqlalchemy.orm.mapper.Mapper")[Any]]**
    이 매퍼와 모든 하위 매퍼를 포함하는 컬렉션을 순회합니다.

    여기에는 바로 상속하는 매퍼뿐만 아니라 그 매퍼를 상속하는 모든 매퍼도 포함됩니다.

    전체 계층 구조를 순회하려면 `mapper.base_mapper.polymorphic_iterator()`를 사용하세요.

  ***attribute* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)polymorphic_map*: Dict[Any, [Mapper](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")[Any]]***
    상속 시나리오에서 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 인스턴스에 매핑된 “다형적 아이덴티티” 식별자의 매핑입니다.

    식별자는 [`Mapper.polymorphic_on`](#sqlalchemy.orm.Mapper.polymorphic_on "sqlalchemy.orm.Mapper.polymorphic_on")이 나타내는 열의 타입과 비교할 수 있는 모든 타입일 수 있습니다.

    매퍼의 상속 체인은 모두 같은 다형적 맵 객체를 참조합니다. 이 객체는 들어오는 결과 행을 대상 매퍼에 연관시키는 데 사용됩니다.

    이는 매퍼 생성 중에 결정되는 *읽기 전용* 어트리뷰트입니다. 직접 수정하면 동작이 정의되지 않습니다.

  ***attribute* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)polymorphic_on*: KeyedColumnElement[Any] | None***
    상속 시나리오에서 이 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")의 `polymorphic_on` 인수로 지정된 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 또는 SQL 표현식입니다.

    이 어트리뷰트는 일반적으로 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 인스턴스이지만, [`cast()`](../core/sqlelement.md#sqlalchemy.sql.expression.cast "sqlalchemy.sql.expression.cast")에서 파생된 것과 같은 표현식일 수도 있습니다.

    이는 매퍼 생성 중에 결정되는 *읽기 전용* 어트리뷰트입니다. 직접 수정하면 동작이 정의되지 않습니다.

  ***attribute* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)primary_key*: [Tuple](../core/sqlelement.md#sqlalchemy.sql.expression.Tuple "sqlalchemy.sql.expression.Tuple")[[ColumnElement](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[Any], ...]***
    이 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")의 관점에서 매핑된 테이블의 ‘기본 키’를 구성하는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 컬렉션을 포함하는 이터러블입니다.

    이 리스트는 [`Mapper.persist_selectable`](#sqlalchemy.orm.Mapper.persist_selectable "sqlalchemy.orm.Mapper.persist_selectable")에 있는 선택 가능 객체에 대한 것입니다. 상속하는 매퍼의 경우 일부 열은 상위 클래스 매퍼가 관리할 수 있습니다. 예를 들어 [`Join`](../core/selectable.md#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")의 경우 기본 키는 [`Join`](../core/selectable.md#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")이 참조하는 모든 테이블의 모든 기본 키 열로 결정됩니다.

    이 리스트는 기반 테이블과 연관된 기본 키 열 컬렉션과 반드시 같지도 않습니다. [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")에는 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 기본 키 열로 간주하는 것을 재정의할 수 있는 `primary_key` 인수가 있습니다.

    이는 매퍼 생성 중에 결정되는 *읽기 전용* 어트리뷰트입니다. 직접 수정하면 동작이 정의되지 않습니다.

  ***method* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)primary_key_from_instance(*instance: _O*) → Tuple[Any, ...]**
    주어진 인스턴스의 기본 키 값 리스트를 반환합니다.

    인스턴스의 상태가 만료된 경우 이 메서드를 호출하면 객체가 삭제되었는지 확인하기 위해 데이터베이스를 확인합니다. 행이 더 이상 존재하지 않으면 [`ObjectDeletedError`](exceptions.md#sqlalchemy.orm.exc.ObjectDeletedError "sqlalchemy.orm.exc.ObjectDeletedError")가 발생합니다.

  ***method* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)primary_mapper() → [Mapper](#sqlalchemy.orm.Mapper "sqlalchemy.orm.mapper.Mapper")[Any]**
    이 매퍼의 클래스 키(클래스)에 대응하는 기본 매퍼를 반환합니다.

  ***attribute* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)relationships**
    이 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 유지하는 모든 [`Relationship`](internals.md#sqlalchemy.orm.Relationship "sqlalchemy.orm.Relationship") 프로퍼티의 네임스페이스입니다.

    경고

    [`Mapper.relationships`](#sqlalchemy.orm.Mapper.relationships "sqlalchemy.orm.Mapper.relationships") 접근자 네임스페이스는 `OrderedProperties`의 인스턴스입니다. 이는 `OrderedProperties.items()` 및 `OrderedProperties.values()`와 같은 소수의 이름이 있는 메서드를 포함하는, 딕셔너리와 비슷한 객체입니다. 어트리뷰트에 동적으로 접근할 때는 이름 충돌을 피하기 위해 `getattr(mapper.relationships, somename)`보다 `mapper.relationships[somename]`과 같은 딕셔너리 접근 방식을 사용하는 것이 좋습니다.

    더 보기

    [`Mapper.attrs`](#sqlalchemy.orm.Mapper.attrs "sqlalchemy.orm.Mapper.attrs") - 모든 [`MapperProperty`](internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty") 객체의 네임스페이스.

  ***attribute* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)selectable**
    이 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 기본적으로 선택하는 `FromClause` 구성 요소입니다.

    일반적으로 이는 [`persist_selectable`](#sqlalchemy.orm.Mapper.persist_selectable "sqlalchemy.orm.Mapper.persist_selectable")과 동등하지만, `with_polymorphic` 기능을 사용 중이면 전체 “다형적” 선택 가능 객체가 반환됩니다.

  ***attribute* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)self_and_descendants**
    이 매퍼와 모든 하위 매퍼를 포함하는 컬렉션입니다.

    여기에는 바로 상속하는 매퍼뿐만 아니라 그 매퍼를 상속하는 모든 매퍼도 포함됩니다.

  ***attribute* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)single*: bool***
    이 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 단일 테이블 상속 매퍼이면 `True`를 나타냅니다.

    이 플래그가 설정되면 [`Mapper.local_table`](#sqlalchemy.orm.Mapper.local_table "sqlalchemy.orm.Mapper.local_table")은 `None`입니다.

    이는 매퍼 생성 중에 결정되는 *읽기 전용* 어트리뷰트입니다. 직접 수정하면 동작이 정의되지 않습니다.

  ***attribute* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)synonyms**
    이 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 유지하는 모든 [`Synonym`](internals.md#sqlalchemy.orm.Synonym "sqlalchemy.orm.Synonym") 프로퍼티의 네임스페이스를 반환합니다.

    더 보기

    [`Mapper.attrs`](#sqlalchemy.orm.Mapper.attrs "sqlalchemy.orm.Mapper.attrs") - 모든 [`MapperProperty`](internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty") 객체의 네임스페이스.

  ***attribute* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)tables*: [Sequence](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[[TableClause](../core/selectable.md#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause")]***
    이 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 알고 있는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 또는 `TableClause` 객체의 컬렉션을 포함하는 시퀀스입니다.

    매퍼가 [`Join`](../core/selectable.md#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join") 또는 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")를 나타내는 [`Alias`](../core/selectable.md#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias")에 매핑되면, 전체 구성 요소를 이루는 개별 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체가 여기에 표현됩니다.

    이는 매퍼 생성 중에 결정되는 *읽기 전용* 어트리뷰트입니다. 직접 수정하면 동작이 정의되지 않습니다.

  ***attribute* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)validators*: util.immutabledict[str, [Tuple](../core/sqlelement.md#sqlalchemy.sql.expression.Tuple "sqlalchemy.sql.expression.Tuple")[str, Dict[str, Any]]]***
    [`validates()`](mapped_attributes.md#sqlalchemy.orm.validates "sqlalchemy.orm.validates") 데코레이터를 사용하여 데코레이트된 어트리뷰트의 불변 딕셔너리입니다.

    딕셔너리에는 실제 유효성 검사 메서드에 매핑된 문자열 어트리뷰트 이름이 키로 포함됩니다.

  ***attribute* [`sqlalchemy.orm.Mapper.`](#sqlalchemy.orm.Mapper)with_polymorphic_mappers**
    기본 “다형적” 쿼리에 포함된 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체의 리스트입니다.

***function* sqlalchemy.orm.object_mapper(*instance: _T*) → [Mapper](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")[_T]**
  객체가 주어지면 객체 인스턴스와 연관된 기본 Mapper를 반환합니다.

  구성된 매핑이 없으면 [`sqlalchemy.orm.exc.UnmappedInstanceError`](exceptions.md#sqlalchemy.orm.exc.UnmappedInstanceError "sqlalchemy.orm.exc.UnmappedInstanceError")를 발생시킵니다.

  이 함수는 검사 시스템을 통해 다음과 같이 사용할 수 있습니다:

  ```python
  inspect(instance).mapper
  ```

  인스턴스가 매핑의 일부가 아닌 경우 검사 시스템을 사용하면 [`sqlalchemy.exc.NoInspectionAvailable`](../core/exceptions.md#sqlalchemy.exc.NoInspectionAvailable "sqlalchemy.exc.NoInspectionAvailable")이 발생합니다.

***function* sqlalchemy.orm.orm_insert_sentinel(*name: str | None = None*, *type_: _TypeEngineArgument[Any] | None = None*, *, *default: Any | None = None*, *omit_from_statements: bool = True*) → [MappedColumn](internals.md#sqlalchemy.orm.MappedColumn "sqlalchemy.orm.MappedColumn")[Any]**
  이른바 [센티널](../glossary.md#term-sentinel) 열을 생성하는 대리 [`mapped_column()`](#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")을 제공하여, 달리 조건에 맞는 기본 키 구성이 없는 테이블에서 결정적인 RETURNING 정렬을 사용하는 효율적인 대량 삽입을 허용합니다.

  [`orm_insert_sentinel()`](#sqlalchemy.orm.orm_insert_sentinel "sqlalchemy.orm.orm_insert_sentinel")의 사용은 Core [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 구성 요소 안에서 [`insert_sentinel()`](../core/ddl.md#sqlalchemy.schema.insert_sentinel "sqlalchemy.schema.insert_sentinel") 구성 요소를 사용하는 것과 비슷합니다.

  선언형 매핑된 클래스에 이 구성 요소를 추가하는 지침은 [`insert_sentinel()`](../core/ddl.md#sqlalchemy.schema.insert_sentinel "sqlalchemy.schema.insert_sentinel") 구성 요소의 지침과 같습니다. 데이터베이스 테이블 자체에도 이 이름의 열이 있어야 합니다.

  이 객체를 사용하는 방법에 관한 배경은 [INSERT 문의 “Insert Many Values” 동작](../core/connections.md#engine-insertmanyvalues) 섹션의 일부인 [센티널 열 구성하기](../core/connections.md#engine-insertmanyvalues-sentinel-columns) 섹션을 참고하세요.

  더 보기

  [`insert_sentinel()`](../core/ddl.md#sqlalchemy.schema.insert_sentinel "sqlalchemy.schema.insert_sentinel")

  [INSERT 문의 “Insert Many Values” 동작](../core/connections.md#engine-insertmanyvalues)

  [센티널 열 구성하기](../core/connections.md#engine-insertmanyvalues-sentinel-columns)

  버전 2.0.10에 추가.

***function* sqlalchemy.orm.polymorphic_union(*table_map*, *typecolname*, *aliasname='p_union'*, *cast_nulls=True*)**
  다형적 매퍼가 사용하는 `UNION` 문을 생성합니다.

  사용 방법의 예제는 [구체 테이블 상속](inheritance.md#concrete-inheritance)를 참고하세요.

  **매개변수:**
    - **table_map** – 다형적 아이덴티티에서 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체로의 매핑입니다.
    - **typecolname** – 쿼리에서 파생되어 각 행의 다형적 아이덴티티를 생성하는 “판별자” 열의 문자열 이름입니다. `None`이면 다형적 판별자가 생성되지 않습니다.
    - **aliasname** – 생성되는 [`alias()`](../core/selectable.md#sqlalchemy.sql.expression.alias "sqlalchemy.sql.expression.alias") 구성 요소의 이름입니다.
    - **cast_nulls** – True이면 레이블이 지정된 NULL로 표현되는 존재하지 않는 열이 CAST에 전달됩니다. 이는 Oracle과 같은 일부 백엔드에서 문제가 되는 레거시 동작이며, 이 경우 False로 설정할 수 있습니다.

***function* sqlalchemy.orm.reconstructor(*fn: _Fn*) → _Fn**
  메서드를 ‘reconstructor’ 훅으로 데코레이트합니다.

  단일 메서드를 “reconstructor”로 지정합니다. 이는 인스턴스가 데이터베이스에서 로드되거나 다른 방식으로 재구성된 후 ORM이 호출할 `__init__`과 비슷한 메서드입니다.

  팁

  [`reconstructor()`](#sqlalchemy.orm.reconstructor "sqlalchemy.orm.reconstructor") 데코레이터는 직접 사용할 수도 있는 [`InstanceEvents.load()`](events.md#sqlalchemy.orm.InstanceEvents.load "sqlalchemy.orm.InstanceEvents.load") 이벤트 훅을 활용합니다.

  reconstructor는 인수 없이 호출됩니다. 인스턴스의 스칼라(컬렉션이 아닌) 데이터베이스 매핑된 어트리뷰트를 함수 안에서 사용할 수 있습니다. 즉시 로드된 컬렉션은 일반적으로 아직 사용할 수 없으며 보통 첫 번째 요소만 포함합니다. 이 단계에서 객체에 적용된 ORM 상태 변경은 다음 flush() 연산을 위해 기록되지 않으므로 reconstructor 안의 활동은 신중하게 제한해야 합니다.

  더 보기

  [`InstanceEvents.load()`](events.md#sqlalchemy.orm.InstanceEvents.load "sqlalchemy.orm.InstanceEvents.load")

***class* sqlalchemy.orm.registry**
  *상속 원본*: `sqlalchemy.event.registry.EventTarget`

  클래스를 매핑하기 위한 일반화된 레지스트리입니다.

  [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry")는 매핑 컬렉션을 유지하는 기반 역할을 하며, 클래스를 매핑하는 데 사용하는 구성 훅을 제공합니다.

  지원되는 일반적인 매핑 종류는 선언형 기본 클래스, 선언형 데코레이터, 명령형 매핑의 세 가지입니다. 이러한 매핑 스타일은 모두 서로 바꾸어 사용할 수 있습니다.

  - [`registry.generate_base()`](#sqlalchemy.orm.registry.generate_base "sqlalchemy.orm.registry.generate_base")는 새 선언형 기본 클래스를 반환하며, [`declarative_base()`](#sqlalchemy.orm.declarative_base "sqlalchemy.orm.declarative_base") 함수의 기반 구현입니다.
  - [`registry.mapped()`](#sqlalchemy.orm.registry.mapped "sqlalchemy.orm.registry.mapped")는 선언형 기본 클래스를 사용하지 않고 클래스에 선언형 매핑을 적용하는 클래스 데코레이터를 제공합니다.
  - [`registry.map_imperatively()`](#sqlalchemy.orm.registry.map_imperatively "sqlalchemy.orm.registry.map_imperatively")는 선언형 클래스 어트리뷰트를 찾기 위해 클래스를 스캔하지 않고 클래스의 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")를 생성합니다. 이 메서드는 SQLAlchemy 2.0부터 제거된 `sqlalchemy.orm.mapper()` 클래식 매핑 함수가 역사적으로 제공하던 사용 사례에 적합합니다.

  버전 1.4에 추가.

  더 보기

  [ORM 매핑된 클래스 개요](mapping_styles.md#orm-mapping-classes-toplevel) - 클래스 매핑 스타일 개요.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.orm.registry.__init__)() | 새 [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry")를 생성합니다 |
  | [as_declarative_base](#sqlalchemy.orm.registry.as_declarative_base)() | 주어진 기본 클래스에 대해 [`registry.generate_base()`](#sqlalchemy.orm.registry.generate_base "sqlalchemy.orm.registry.generate_base")를 호출하는 클래스 데코레이터입니다. |
  | [configure](#sqlalchemy.orm.registry.configure)() | 이 [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry")에서 아직 구성되지 않은 모든 매퍼를 구성합니다. |
  | [dispose](#sqlalchemy.orm.registry.dispose)() | 이 [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry")의 모든 매퍼를 폐기합니다. |
  | [generate_base](#sqlalchemy.orm.registry.generate_base)() | 선언형 기본 클래스를 생성합니다. |
  | [map_declaratively](#sqlalchemy.orm.registry.map_declaratively)() | 클래스를 선언적으로 매핑합니다. |
  | [map_imperatively](#sqlalchemy.orm.registry.map_imperatively)() | 클래스를 명령형으로 매핑합니다. |
  | [mapped](#sqlalchemy.orm.registry.mapped)() | 주어진 클래스에 선언형 매핑 과정을 적용하는 클래스 데코레이터입니다. |
  | [mapped_as_dataclass](#sqlalchemy.orm.registry.mapped_as_dataclass)() | 주어진 클래스에 선언형 매핑 과정을 적용하고, 추가로 클래스를 Python 데이터클래스로 변환하는 클래스 데코레이터입니다. |
  | [mappers](#sqlalchemy.orm.registry.mappers) | 모든 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체의 읽기 전용 컬렉션입니다. |
  | [update_type_annotation_map](#sqlalchemy.orm.registry.update_type_annotation_map)() | [`registry.type_annotation_map`](#sqlalchemy.orm.registry.params.type_annotation_map "sqlalchemy.orm.registry")을 새 값으로 업데이트합니다. |

  ***method* [`sqlalchemy.orm.registry.`](#sqlalchemy.orm.registry)__init__(*, *metadata: Optional[MetaData] = None*, *class_registry: Optional[clsregistry._ClsRegistryType] = None*, *type_annotation_map: Optional[_TypeAnnotationMapType] = None*, *constructor: Callable[...*, *None] = <function _declarative_constructor>*)**
    새 [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry")를 생성합니다

    **매개변수:**
      - **metadata** – 선택적 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 인스턴스입니다. 선언형 테이블 매핑을 사용하여 생성된 모든 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체는 이 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션을 활용합니다. 이 인수를 기본값인 `None`으로 두면 비어 있는 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션이 생성됩니다.
      - **constructor** – 자체 `__init__`이 없는 매핑된 클래스의 `__init__` 함수 구현을 지정합니다. 기본값은 선언된 필드와 관계에 대한 **kwargs를 인스턴스에 할당하는 구현입니다. `None`을 제공하면 __init__이 제공되지 않으며, 생성은 일반적인 Python 의미 체계를 통해 cls.__init__으로 대체됩니다.
      - **class_registry** – [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 등에서 문자열 이름을 사용하여 클래스를 식별할 때 클래스 이름 -> 매핑된 클래스의 레지스트리 역할을 하는 선택적 딕셔너리입니다. 둘 이상의 선언형 기본 클래스가 같은 클래스 이름 레지스트리를 공유하여 기본 클래스 간 관계를 단순화할 수 있게 합니다.
      - **type_annotation_map** –

        Python 타입에서 SQLAlchemy [`TypeEngine`](../core/type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스 또는 인스턴스로의 선택적 딕셔너리입니다. 제공된 딕셔너리는 기본 타입 매핑을 업데이트합니다. 이는 [`MappedColumn`](internals.md#sqlalchemy.orm.MappedColumn "sqlalchemy.orm.MappedColumn") 구성 요소가 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 타입 안의 어노테이션을 기반으로 열 타입을 생성하는 데만 사용합니다.

        버전 2.0에 추가.

        더 보기

        [타입 맵 사용자 정의하기](declarative_tables.md#orm-declarative-mapped-column-type-map)

  ***method* [`sqlalchemy.orm.registry.`](#sqlalchemy.orm.registry)as_declarative_base(*kw: Any*) → Callable[[Type[_T]], Type[_T]]**
    주어진 기본 클래스에 대해 [`registry.generate_base()`](#sqlalchemy.orm.registry.generate_base "sqlalchemy.orm.registry.generate_base")를 호출하는 클래스 데코레이터입니다.

    예를 들면 다음과 같습니다:

    ```python
    from sqlalchemy.orm import registry

    mapper_registry = registry()

    @mapper_registry.as_declarative_base()
    class Base:
        @declared_attr
        def __tablename__(cls):
            return cls.__name__.lower()

        id = Column(Integer, primary_key=True)

    class MyMappedClass(Base): ...
    ```

    [`registry.as_declarative_base()`](#sqlalchemy.orm.registry.as_declarative_base "sqlalchemy.orm.registry.as_declarative_base")에 전달된 모든 키워드 인수는 [`registry.generate_base()`](#sqlalchemy.orm.registry.generate_base "sqlalchemy.orm.registry.generate_base")에 그대로 전달됩니다.

  ***method* [`sqlalchemy.orm.registry.`](#sqlalchemy.orm.registry)configure(*cascade: bool = False*) → None**
    이 [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry")에서 아직 구성되지 않은 모든 매퍼를 구성합니다.

    구성 단계는 매핑된 클래스 사이의 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 연결을 조정하고 초기화하며, ORM 확장이나 사용자 정의 확장 훅이 사용할 수 있는 [`MapperEvents.before_configured()`](events.md#sqlalchemy.orm.MapperEvents.before_configured "sqlalchemy.orm.MapperEvents.before_configured") 및 [`MapperEvents.after_configured()`](events.md#sqlalchemy.orm.MapperEvents.after_configured "sqlalchemy.orm.MapperEvents.after_configured")와 같은 구성 이벤트를 호출하는 데 사용됩니다.

    이 레지스트리에 있는 하나 이상의 매퍼에 다른 레지스트리의 매핑된 클래스를 참조하는 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소가 있으면, 이 레지스트리는 해당 레지스트리에 *의존한다*고 합니다. 이러한 의존 레지스트리를 자동으로 구성하려면 [`configure.cascade`](#sqlalchemy.orm.registry.configure.params.cascade "sqlalchemy.orm.registry.configure") 플래그를 `True`로 설정해야 합니다. 그렇지 않고 해당 레지스트리가 구성되지 않았다면 예외가 발생합니다. 이 동작의 근거는 과정이 암묵적으로 다른 레지스트리에 도달하는지 여부를 제어하면서, 애플리케이션이 프로그래밍 방식으로 레지스트리의 구성을 호출할 수 있게 하기 위한 것입니다.

    [`registry.configure()`](#sqlalchemy.orm.registry.configure "sqlalchemy.orm.registry.configure")를 호출하는 대신 ORM 함수 [`configure_mappers()`](#sqlalchemy.orm.configure_mappers "sqlalchemy.orm.configure_mappers")를 사용하여 메모리에 있는 모든 [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 객체의 구성이 완료되도록 보장할 수 있습니다. 이는 일반적으로 사용하기 더 간단하며, [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 객체의 사용보다 먼저 도입되었습니다. 그러나 이 함수는 실행 중인 Python 프로세스 전체의 모든 매핑에 영향을 주며, 당장 필요하지 않을 수 있는 다양한 목적으로 많은 레지스트리를 사용하는 애플리케이션에서는 메모리/시간이 더 많이 소비될 수 있습니다.

    더 보기

    [`configure_mappers()`](#sqlalchemy.orm.configure_mappers "sqlalchemy.orm.configure_mappers")

    버전 1.4.0b2에 추가.

  ***method* [`sqlalchemy.orm.registry.`](#sqlalchemy.orm.registry)dispose(*cascade: bool = False*) → None**
    이 [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry")의 모든 매퍼를 폐기합니다.

    호출한 후에는 이 레지스트리 안에서 매핑되었던 모든 클래스에 더 이상 클래스 계측이 연관되지 않습니다. 이 메서드는 애플리케이션 전체에 적용되는 [`clear_mappers()`](#sqlalchemy.orm.clear_mappers "sqlalchemy.orm.clear_mappers") 함수의 [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry")별 대응물입니다.

    이 레지스트리에 일반적으로 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 연결을 통해 다른 레지스트리의 의존성이 되는 매퍼가 포함되어 있으면, 해당 레지스트리도 폐기해야 합니다. 이 레지스트리와 관련하여 그러한 레지스트리가 존재하면, [`dispose.cascade`](#sqlalchemy.orm.registry.dispose.params.cascade "sqlalchemy.orm.registry.dispose") 플래그가 `True`로 설정된 경우 해당 레지스트리의 [`registry.dispose()`](#sqlalchemy.orm.registry.dispose "sqlalchemy.orm.registry.dispose") 메서드도 호출됩니다. 그렇지 않고 해당 레지스트리가 아직 폐기되지 않았다면 오류가 발생합니다.

    버전 1.4.0b2에 추가.

    더 보기

    [`clear_mappers()`](#sqlalchemy.orm.clear_mappers "sqlalchemy.orm.clear_mappers")

  ***method* [`sqlalchemy.orm.registry.`](#sqlalchemy.orm.registry)generate_base(*mapper: ~typing.Callable[[...], ~sqlalchemy.orm.mapper.Mapper[~typing.Any]] | None = None, cls: ~typing.Type[~typing.Any] = <class 'object'>, name: str = 'Base', metaclass: ~typing.Type[~typing.Any] = <class 'sqlalchemy.orm.decl_api.DeclarativeMeta'>*) → Any**
    선언형 기본 클래스를 생성합니다.

    반환된 클래스 객체를 상속하는 클래스는 선언형 매핑을 사용하여 자동으로 매핑됩니다.

    예를 들면 다음과 같습니다:

    ```python
    from sqlalchemy.orm import registry

    mapper_registry = registry()

    Base = mapper_registry.generate_base()

    class MyClass(Base):
        __tablename__ = "my_table"
        id = Column(Integer, primary_key=True)
    ```

    위의 동적으로 생성된 클래스는 아래의 동적이지 않은 예제와 동등합니다:

    ```python
    from sqlalchemy.orm import registry
    from sqlalchemy.orm.decl_api import DeclarativeMeta

    mapper_registry = registry()

    class Base(metaclass=DeclarativeMeta):
        __abstract__ = True
        registry = mapper_registry
        metadata = mapper_registry.metadata

        __init__ = mapper_registry.constructor
    ```

    버전 2.0에서 변경: [`registry.generate_base()`](#sqlalchemy.orm.registry.generate_base "sqlalchemy.orm.registry.generate_base") 메서드는 새 [`DeclarativeBase`](#sqlalchemy.orm.DeclarativeBase "sqlalchemy.orm.DeclarativeBase") 클래스로 대체되었다는 점에 유의하세요. 이 클래스는 함수의 반환값이 아니라 서브클래싱을 사용하여 새 “기본” 클래스를 생성합니다. 이를 통해 [**PEP 484**](https://peps.python.org/pep-0484/) 타입 지정 도구와 호환되는 접근 방식을 사용할 수 있습니다.

    [`registry.generate_base()`](#sqlalchemy.orm.registry.generate_base "sqlalchemy.orm.registry.generate_base") 메서드는 [`registry`](#sqlalchemy.orm.registry "sqlalchemy.orm.registry")와 기본 클래스를 한 번에 생성하는 [`declarative_base()`](#sqlalchemy.orm.declarative_base "sqlalchemy.orm.declarative_base") 함수의 구현을 제공합니다.

    배경 설명과 예제는 [선언적 매핑](mapping_styles.md#orm-declarative-mapping) 절을 참고하세요.

    **매개변수:**
      - **mapper** – 선택적 콜러블이며, 기본값은 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")입니다. 이 함수는 새 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체를 생성하는 데 사용됩니다.
      - **cls** – 기본값은 `object`입니다. 생성된 선언형 기본 클래스의 기반으로 사용할 타입입니다. 클래스 또는 클래스의 튜플일 수 있습니다.
      - **name** – 기본값은 `Base`입니다. 생성된 클래스의 표시 이름입니다. 이를 사용자 정의하는 것은 필수가 아니지만 트레이스백과 디버깅에서 명확성을 높일 수 있습니다.
      - **metaclass** – 기본값은 `DeclarativeMeta`입니다. 생성된 선언형 기본 클래스의 메타 타입으로 사용할 메타클래스 또는 __metaclass__와 호환되는 콜러블입니다.

    더 보기

    [선언적 매핑](mapping_styles.md#orm-declarative-mapping)

    [`declarative_base()`](#sqlalchemy.orm.declarative_base "sqlalchemy.orm.declarative_base")

  ***method* [`sqlalchemy.orm.registry.`](#sqlalchemy.orm.registry)map_declaratively(*cls: Type[_O]*) → [Mapper](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")[_O]**
    클래스를 선언적으로 매핑합니다.

    이 형태의 매핑에서는 테이블과 연관될 열 및/또는 실제 테이블 객체를 포함한 매핑 정보를 찾기 위해 클래스를 스캔합니다.

    [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체를 반환합니다.

    예를 들면 다음과 같습니다:

    ```python
    from sqlalchemy.orm import registry

    mapper_registry = registry()

    class Foo:
        __tablename__ = "some_table"

        id = Column(Integer, primary_key=True)
        name = Column(String)

    mapper = mapper_registry.map_declaratively(Foo)
    ```

    이 함수는 [`registry.mapped()`](#sqlalchemy.orm.registry.mapped "sqlalchemy.orm.registry.mapped") 클래스 데코레이터를 통하거나 [`registry.generate_base()`](#sqlalchemy.orm.registry.generate_base "sqlalchemy.orm.registry.generate_base")에서 생성된 선언형 메타클래스를 서브클래싱하여 간접적으로 호출하는 것이 더 편리합니다.

    전체 세부 사항과 예제는 [선언적 매핑](mapping_styles.md#orm-declarative-mapping) 절을 참고하세요.

    **매개변수:**
      **cls** – 매핑할 클래스입니다.

    **반환:**
      [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체입니다.

    더 보기

    [선언적 매핑](mapping_styles.md#orm-declarative-mapping)

    [`registry.mapped()`](#sqlalchemy.orm.registry.mapped "sqlalchemy.orm.registry.mapped") - 이 함수에 대한 더 일반적인 데코레이터 인터페이스.

    [`registry.map_imperatively()`](#sqlalchemy.orm.registry.map_imperatively "sqlalchemy.orm.registry.map_imperatively")

  ***method* [`sqlalchemy.orm.registry.`](#sqlalchemy.orm.registry)map_imperatively(*class_: Type[_O]*, *local_table: [FromClause](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") | None = None*, *kw: Any*) → [Mapper](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")[_O]**
    클래스를 명령형으로 매핑합니다.

    이 형태의 매핑에서는 매핑 정보를 찾기 위해 클래스를 스캔하지 않습니다. 대신 모든 매핑 구성 요소를 인수로 전달합니다.

    이 메서드는 특정 레지스트리를 기준으로 한다는 점을 제외하면 지금은 제거된 SQLAlchemy `mapper()` 함수와 완전히 동등하도록 만들어졌습니다.

    예를 들면 다음과 같습니다:

    ```python
    from sqlalchemy.orm import registry

    mapper_registry = registry()

    my_table = Table(
        "my_table",
        mapper_registry.metadata,
        Column("id", Integer, primary_key=True),
    )

    class MyClass:
        pass

    mapper_registry.map_imperatively(MyClass, my_table)
    ```

    전체 배경 설명과 사용 예제는 [명령형 매핑](mapping_styles.md#orm-imperative-mapping) 절을 참고하세요.

    **매개변수:**
      - **class_** – 매핑할 클래스입니다. [`Mapper.class_`](#sqlalchemy.orm.Mapper.params.class_ "sqlalchemy.orm.Mapper") 매개변수에 대응합니다.
      - **local_table** – 매핑의 대상인 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 또는 기타 [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 객체입니다. [`Mapper.local_table`](#sqlalchemy.orm.Mapper.params.local_table "sqlalchemy.orm.Mapper") 매개변수에 대응합니다.
      - ****kw** – 다른 모든 키워드 인수는 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 생성자에 직접 전달됩니다.

    더 보기

    [명령형 매핑](mapping_styles.md#orm-imperative-mapping)

    [선언적 매핑](mapping_styles.md#orm-declarative-mapping)

  ***method* [`sqlalchemy.orm.registry.`](#sqlalchemy.orm.registry)mapped(*cls: Type[_O]*) → Type[_O]**
    주어진 클래스에 선언형 매핑 과정을 적용하는 클래스 데코레이터입니다.

    예를 들면 다음과 같습니다:

    ```python
    from sqlalchemy.orm import registry

    mapper_registry = registry()

    @mapper_registry.mapped
    class Foo:
        __tablename__ = "some_table"

        id = Column(Integer, primary_key=True)
        name = Column(String)
    ```

    전체 세부 사항과 예제는 [선언적 매핑](mapping_styles.md#orm-declarative-mapping) 절을 참고하세요.

    **매개변수:**
      **cls** – 매핑할 클래스입니다.

    **반환:**
      전달된 클래스입니다.

    더 보기

    [선언적 매핑](mapping_styles.md#orm-declarative-mapping)

    [`registry.generate_base()`](#sqlalchemy.orm.registry.generate_base "sqlalchemy.orm.registry.generate_base") - Python 메타클래스를 사용하여 서브클래스에 선언형 매핑을 자동으로 적용하는 기본 클래스를 생성합니다.

    더 보기

    [`registry.mapped_as_dataclass()`](#sqlalchemy.orm.registry.mapped_as_dataclass "sqlalchemy.orm.registry.mapped_as_dataclass")

  ***method* [`sqlalchemy.orm.registry.`](#sqlalchemy.orm.registry)mapped_as_dataclass(*_registry__cls: Type[_O] | None = None*, */*, *, *init: _NoArg | bool = _NoArg.NO_ARG*, *repr: _NoArg | bool = _NoArg.NO_ARG*, *eq: _NoArg | bool = _NoArg.NO_ARG*, *order: _NoArg | bool = _NoArg.NO_ARG*, *unsafe_hash: _NoArg | bool = _NoArg.NO_ARG*, *match_args: _NoArg | bool = _NoArg.NO_ARG*, *kw_only: _NoArg | bool = _NoArg.NO_ARG*, *dataclass_callable: _NoArg | Callable[..., Type[Any]] = _NoArg.NO_ARG*) → Type[_O] | Callable[[Type[_O]], Type[_O]]**
    주어진 클래스에 선언형 매핑 과정을 적용하고, 추가로 클래스를 Python 데이터클래스로 변환하는 클래스 데코레이터입니다.

    더 보기

    [선언적 데이터클래스 매핑](dataclasses.md#orm-declarative-native-dataclasses) - SQLAlchemy 네이티브 데이터클래스 매핑에 관한 전체 배경 설명

    [`mapped_as_dataclass()`](#sqlalchemy.orm.mapped_as_dataclass "sqlalchemy.orm.mapped_as_dataclass") - mypy와의 호환성이 더 좋을 수 있는 함수 버전

    버전 2.0에 추가.

  ***attribute* [`sqlalchemy.orm.registry.`](#sqlalchemy.orm.registry)mappers**
    모든 [`Mapper`](#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체의 읽기 전용 컬렉션입니다.

  ***method* [`sqlalchemy.orm.registry.`](#sqlalchemy.orm.registry)update_type_annotation_map(*type_annotation_map: _TypeAnnotationMapType*) → None**
    [`registry.type_annotation_map`](#sqlalchemy.orm.registry.params.type_annotation_map "sqlalchemy.orm.registry")을 새 값으로 업데이트합니다.

***function* sqlalchemy.orm.synonym_for(*name: str*, *map_column: bool = False*) → Callable[[Callable[[...], Any]], [Synonym](internals.md#sqlalchemy.orm.Synonym "sqlalchemy.orm.descriptor_props.Synonym")[Any]]**
  Python 디스크립터와 함께 [`synonym()`](mapped_attributes.md#sqlalchemy.orm.synonym "sqlalchemy.orm.synonym") 어트리뷰트를 생성하는 데코레이터입니다.

  데코레이트되는 함수는 [`synonym.descriptor`](mapped_attributes.md#sqlalchemy.orm.synonym.params.descriptor "sqlalchemy.orm.synonym") 매개변수로 [`synonym()`](mapped_attributes.md#sqlalchemy.orm.synonym "sqlalchemy.orm.synonym")에 전달됩니다:

  ```python
  class MyClass(Base):
      __tablename__ = "my_table"

      id = Column(Integer, primary_key=True)
      _job_status = Column("job_status", String(50))

      @synonym_for("job_status")
      @property
      def job_status(self):
          return "Status: %s" % self._job_status
  ```

  일반적으로 더 레거시 기능인 synonym 대신 SQLAlchemy의 [하이브리드 프로퍼티](mapped_attributes.md#mapper-hybrids) 기능을 사용하는 것이 좋습니다.

  더 보기

  [동의어](mapped_attributes.md#synonyms) - 동의어 개요

  [`synonym()`](mapped_attributes.md#sqlalchemy.orm.synonym "sqlalchemy.orm.synonym") - 매퍼 수준 함수

  [디스크립터와 하이브리드 사용하기](mapped_attributes.md#mapper-hybrids) - 하이브리드 어트리뷰트 확장은 동의어로 할 수 있는 것보다 더 유연하게 어트리뷰트 동작을 보강하는 새로운 방식을 제공합니다.

***class* sqlalchemy.orm.Unmapped**
  *상속 원본*: `sqlalchemy.orm.base._MappedAnnotationBase`

  매핑된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 일부이지만 ORM이 매핑하지 않는 데이터베이스 열을 나타냅니다.

  [`Unmapped`](#sqlalchemy.orm.Unmapped "sqlalchemy.orm.Unmapped") 타입 어노테이션은 [어노테이션이 지정된 선언형 테이블](declarative_tables.md#orm-declarative-mapped-column) 매핑에서 [`unmapped_column()`](#sqlalchemy.orm.unmapped_column "sqlalchemy.orm.unmapped_column") 구성 요소와 함께 사용하여, 클래스에 대해 생성된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에는 있어야 하지만 Python 모델의 일부는 전혀 아닌 열을 나타냅니다. [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 타입과 널 허용 여부는 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")와 같은 방식으로 어노테이션에서 파생됩니다.

  예를 들면 다음과 같습니다:

  ```python
  class User(Base):
      __tablename__ = "user"

      id: Mapped[int] = mapped_column(primary_key=True)
      name: Mapped[str]

      legacy_name: Unmapped[str | None] = unmapped_column()
  ```

  `legacy_name` 열은 `User.__table__`의 일부이지만 `User.legacy_name` 어트리뷰트는 없으며, [선언적 데이터클래스 매핑](dataclasses.md#orm-declarative-native-dataclasses)를 사용할 때 데이터클래스의 일부도 아닙니다.

  오른쪽이 없는 단독 `Unmapped[]` 어노테이션은 인수 없는 `unmapped_column()`과 동등합니다. [선언적 데이터클래스 매핑](dataclasses.md#orm-declarative-native-dataclasses)를 사용할 때 두 경우 모두 어트리뷰트가 데이터클래스와 그 `__init__()` 메서드에서 생략됩니다. 그러나 [**PEP 681**](https://peps.python.org/pep-0681/) 타입 지정 도구는 [`unmapped_column()`](#sqlalchemy.orm.unmapped_column "sqlalchemy.orm.unmapped_column")이 있을 때만 이를 판단할 수 있으며, 그렇지 않으면 어트리뷰트를 필수 `__init__()` 인수로 봅니다. 따라서 이 경우 항상 포함해야 합니다.

  버전 2.1.5에 추가.

  더 보기

  [테이블에 속하지만 매핑되지 않는 열](declarative_tables.md#orm-declarative-unmapped-column)

  [`unmapped_column()`](#sqlalchemy.orm.unmapped_column "sqlalchemy.orm.unmapped_column")

***function* sqlalchemy.orm.unmapped_column(*__name_pos: str | _TypeEngineArgument[Any] | [SchemaEventTarget](../core/events.md#sqlalchemy.events.SchemaEventTarget "sqlalchemy.events.SchemaEventTarget") | None = None*, *__type_pos: _TypeEngineArgument[Any] | [SchemaEventTarget](../core/events.md#sqlalchemy.events.SchemaEventTarget "sqlalchemy.events.SchemaEventTarget") | None = None*, */*, args: [SchemaEventTarget](../core/events.md#sqlalchemy.events.SchemaEventTarget "sqlalchemy.events.SchemaEventTarget")*, *init: Literal[False] = False*, *nullable: bool | Literal[SchemaConst.NULL_UNSPECIFIED] | None = SchemaConst.NULL_UNSPECIFIED*, *primary_key: bool | None = False*, *autoincrement: _AutoIncrementType = 'auto'*, *use_existing_column: bool = False*, *name: str | None = None*, *type_: _TypeEngineArgument[Any] | None = None*, *index: bool | None = None*, *unique: bool | None = None*, *info: _InfoType | None = None*, *default: Any | None = _NoArg.NO_ARG*, *insert_default: Any | None = _NoArg.NO_ARG*, *onupdate: Any | None = None*, *server_default: _ServerDefaultArgument | None = None*, *server_onupdate: _ServerOnUpdateArgument | None = None*, *quote: bool | None = None*, *system: bool = False*, *comment: str | None = None*, *sort_order: _NoArg | int = _NoArg.NO_ARG*, *kw: Any*) → UnmappedColumn[Any]**
  [선언형 테이블](declarative_tables.md#orm-declarative-table) 매핑에서 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 일부이지만 ORM이 매핑하지 않는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 선언합니다.

  [`unmapped_column()`](#sqlalchemy.orm.unmapped_column "sqlalchemy.orm.unmapped_column")은 [`Unmapped`](#sqlalchemy.orm.Unmapped "sqlalchemy.orm.Unmapped") 어노테이션과 함께 사용합니다:

  ```python
  class User(Base):
      __tablename__ = "user"

      id: Mapped[int] = mapped_column(primary_key=True)
      name: Mapped[str]

      legacy_name: Unmapped[str | None] = unmapped_column()
  ```

  결과 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")은 [`mapped_column()`](#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")이 생성한 것과 같은 방식으로 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 추가되며 타입과 널 허용 여부를 어노테이션에서 파생하므로, 열은 DDL에 존재하고 Alembic autogenerate와 같은 스키마 비교 도구에서도 존재합니다. 그러나 열은 매핑에서 제외되고, 어트리뷰트는 클래스에서 제거되며, [선언적 데이터클래스 매핑](dataclasses.md#orm-declarative-native-dataclasses)를 사용할 때 데이터클래스의 일부가 아닙니다.

  오른쪽이 없는 단독 `Unmapped[]` 어노테이션은 인수 없는 `unmapped_column()`과 동등합니다. 다만 타입 지정 도구 및 데이터클래스에 관한 [`Unmapped`](#sqlalchemy.orm.Unmapped "sqlalchemy.orm.Unmapped")의 참고 사항을 확인하세요.

  어트리뷰트가 Python 모델의 일부가 아니므로 `default_factory` 및 `deferred`와 같은 [`mapped_column()`](#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")의 ORM 및 데이터클래스 지향 인수는 [`unmapped_column()`](#sqlalchemy.orm.unmapped_column "sqlalchemy.orm.unmapped_column")의 일부가 아닙니다.

  버전 2.1.5에 추가.

  더 보기

  [테이블에 속하지만 매핑되지 않는 열](declarative_tables.md#orm-declarative-unmapped-column)

  **매개변수:**
    - **__name** – [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 지정할 문자열 이름입니다. 기본값은 어트리뷰트 이름입니다.
    - **__type** – [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 [`TypeEngine`](../core/type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 타입 또는 인스턴스입니다. 생략하면 어노테이션에서 파생되거나, 있는 경우 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")에서 파생됩니다.
    - ***args** – [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 그대로 전달되는 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 및 [`CheckConstraint`](../core/constraints.md#sqlalchemy.schema.CheckConstraint "sqlalchemy.schema.CheckConstraint")와 같은 추가 위치 인수입니다.
    - **init** – 항상 `False`입니다. 이 매개변수는 [**PEP 681**](https://peps.python.org/pep-0681/) 타입 지정 도구가 [ORM 매핑된 데이터클래스](dataclasses.md#orm-declarative-native-dataclasses)의 `__init__()` 메서드에서 어트리뷰트를 생략하도록 하기 위해 존재합니다.
    - **nullable** – 열이 “NULL”인지 “NOT NULL”인지 여부입니다. 생략하면 [`mapped_column()`](#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")과 마찬가지로 어노테이션에서 파생됩니다.
    - **primary_key** – [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이 테이블의 기본 키의 일부임을 나타냅니다. 매퍼는 기본 키 열이 매핑되어 있어야 하므로, 매퍼가 클래스의 아이덴티티에 사용해야 하는 열을 [`Mapper.primary_key`](#sqlalchemy.orm.Mapper.params.primary_key "sqlalchemy.orm.Mapper") 매개변수를 사용하여 나타내야 합니다. 예제는 [테이블에 속하지만 매핑되지 않는 열](declarative_tables.md#orm-declarative-unmapped-column)을 참고하세요.
    - **autoincrement** – [`Column.autoincrement`](../core/metadata.md#sqlalchemy.schema.Column.params.autoincrement "sqlalchemy.schema.Column") 매개변수에 직접 전달됩니다.
    - **use_existing_column** – [`mapped_column.use_existing_column`](#sqlalchemy.orm.mapped_column.params.use_existing_column "sqlalchemy.orm.mapped_column")을 참고하세요.
    - **default** – [`Column.default`](../core/metadata.md#sqlalchemy.schema.Column.params.default "sqlalchemy.schema.Column") 매개변수에 직접 전달됩니다. 어트리뷰트가 데이터클래스의 일부가 아니므로 이는 전적으로 Core 열 기본값입니다.
    - **insert_default** – [`unmapped_column.default`](#sqlalchemy.orm.unmapped_column.params.default "sqlalchemy.orm.unmapped_column")의 동의어입니다.
    - **sort_order** – [`mapped_column.sort_order`](#sqlalchemy.orm.mapped_column.params.sort_order "sqlalchemy.orm.mapped_column")를 참고하세요.
    - ****kw** – 방언별 인수를 포함한 나머지 모든 키워드 인수는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 생성자에 그대로 전달됩니다.

***function* sqlalchemy.orm.unmapped_dataclass(*__cls: Type[_O] | None = None*, */*, *, *init: _NoArg | bool = _NoArg.NO_ARG*, *repr: _NoArg | bool = _NoArg.NO_ARG*, *eq: _NoArg | bool = _NoArg.NO_ARG*, *order: _NoArg | bool = _NoArg.NO_ARG*, *unsafe_hash: _NoArg | bool = _NoArg.NO_ARG*, *match_args: _NoArg | bool = _NoArg.NO_ARG*, *kw_only: _NoArg | bool = _NoArg.NO_ARG*, *dataclass_callable: _NoArg | Callable[..., Type[Any]] = _NoArg.NO_ARG*) → Type[_O] | Callable[[Type[_O]], Type[_O]]**
  [`mapped_as_dataclass()`](#sqlalchemy.orm.mapped_as_dataclass "sqlalchemy.orm.mapped_as_dataclass") 데코레이터를 기반으로 하는 매핑된 클래스 계층 구조 안에서 데이터클래스와 호환되는 믹스인을 생성할 수 있게 하는 데코레이터입니다.

  매개변수는 [`mapped_as_dataclass()`](#sqlalchemy.orm.mapped_as_dataclass "sqlalchemy.orm.mapped_as_dataclass")의 것과 같습니다. 이 데코레이터는 데이터클래스 전용 지시자에 대해 [`mapped_column()`](#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 및 기타 어트리뷰트를 고려하면서 [`mapped_as_dataclass()`](#sqlalchemy.orm.mapped_as_dataclass "sqlalchemy.orm.mapped_as_dataclass")와 같은 방식으로 주어진 클래스를 SQLAlchemy 호환 데이터클래스로 바꾸지만, 실제로 클래스를 매핑하지는 않습니다.

  [`DeclarativeBase`](#sqlalchemy.orm.DeclarativeBase "sqlalchemy.orm.DeclarativeBase")와 [`MappedAsDataclass`](#sqlalchemy.orm.MappedAsDataclass "sqlalchemy.orm.MappedAsDataclass")로 정의된 클래스 계층 구조를 사용할 때 매핑되지 않은 데이터클래스 믹스인을 생성하려면, 비슷한 효과를 위해 [`MappedAsDataclass`](#sqlalchemy.orm.MappedAsDataclass "sqlalchemy.orm.MappedAsDataclass") 클래스만 단독으로 서브클래싱할 수 있습니다.

  버전 2.1에 추가.

  더 보기

  [믹스인과 추상 슈퍼클래스 사용하기](dataclasses.md#orm-declarative-dc-mixins) - 배경 설명과 사용 예제.

***function* sqlalchemy.orm.as_typed_table(*cls: [MappedClassProtocol](#sqlalchemy.orm.MappedClassProtocol "sqlalchemy.orm.decl_base.MappedClassProtocol")[Any] | type[MappedClassWithTypedColumnsProtocol[Any]]*, *typed_columns_cls: Any = None*, */*) → [FromClause](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.selectable.FromClause")[Any]**
  주어진 ORM 모델에서 타입이 지정된 [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")를 반환합니다.

  이 함수는 타입 지정을 돕기 위한 것일 뿐이며, 런타임에는 제공된 ORM 모델의 `__table__` 어트리뷰트를 반환하기만 합니다.

  보통 ORM 모델과 [`TypedColumns`](../core/metadata.md#sqlalchemy.schema.TypedColumns "sqlalchemy.schema.TypedColumns") 클래스를 모두 제공하여 호출합니다. ORM 모델 클래스가 `__typed_cols__` 어트리뷰트에 자신의 [`TypedColumns`](../core/metadata.md#sqlalchemy.schema.TypedColumns "sqlalchemy.schema.TypedColumns")를 가리키는 어노테이션을 제공하면 단일 인수 호출이 지원됩니다.

  사용 예제:

  ```python
  from sqlalchemy import TypedColumns
  from sqlalchemy.orm import DeclarativeBase, mapped_column
  from sqlalchemy.orm import MappedColumn, as_typed_table

  class Base(DeclarativeBase):
      pass

  class A(Base):
      __tablename__ = "a"

      id: MappedColumn[int] = mapped_column(primary_key=True)
      data: MappedColumn[str]

  class a_cols(A, TypedColumns):
      pass

  # table_a is annotated as FromClause[a_cols]
  table_a = as_typed_table(A, a_cols)

  class B(Base):
      __tablename__ = "b"
      __typed_cols__: "b_cols"

      a: Mapped[int] = mapped_column(primary_key=True)
      b: Mapped[str]

  class b_cols(B, TypedColumns):
      pass

  # table_b is a FromClause[b_cols], can call with just B since it
  # provides the __typed_cols__ annotation
  table_b = as_typed_table(B)
  ```

  적절한 타입 지정 통합을 위해서는 개별 열에 [`MappedColumn`](internals.md#sqlalchemy.orm.MappedColumn "sqlalchemy.orm.MappedColumn")으로 어노테이션을 지정해야 합니다. 이는 ORM 어트리뷰트에 사용하는 일반적인 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")보다 더 구체적인 어노테이션이기 때문입니다.

  버전 2.1.0b2에 추가.
