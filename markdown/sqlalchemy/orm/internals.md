<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/internals.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# ORM 내부

다른 절에서 달리 다루지 않는 주요 ORM 구성 요소를 여기에 나열합니다.

| 객체 이름 | 설명 |
| --- | --- |
| [AttributeEventToken](#sqlalchemy.orm.AttributeEventToken) | 어트리뷰트 이벤트 체인이 진행되는 동안 전파되는 토큰입니다. |
| [AttributeState](#sqlalchemy.orm.AttributeState) | 특정 매핑된 객체의 특정 어트리뷰트에 대응하는 검사 인터페이스를 제공합니다. |
| [CascadeOptions](#sqlalchemy.orm.CascadeOptions) | [`relationship.cascade`](relationship_api.md#sqlalchemy.orm.relationship.params.cascade "sqlalchemy.orm.relationship")에 전송된 옵션을 추적합니다 |
| [ClassManager](#sqlalchemy.orm.ClassManager) | 클래스 수준에서 상태 정보를 추적합니다. |
| [ColumnProperty](#sqlalchemy.orm.ColumnProperty) | 테이블 열 또는 기타 열 표현식에 대응하는 객체 어트리뷰트를 설명합니다. |
| [Composite](#sqlalchemy.orm.Composite) | [`CompositeProperty`](#sqlalchemy.orm.CompositeProperty "sqlalchemy.orm.CompositeProperty") 클래스의 선언형 호환 프런트엔드입니다. |
| [CompositeProperty](#sqlalchemy.orm.CompositeProperty) | 열의 컬렉션을 하나의 어트리뷰트로 나타내는 “복합” 매핑된 어트리뷰트를 정의합니다. |
| [IdentityMap](#sqlalchemy.orm.IdentityMap) |  |
| [InspectionAttr](#sqlalchemy.orm.InspectionAttr) | [`inspect()`](../core/inspection.md#sqlalchemy.inspect "sqlalchemy.inspect") 함수가 반환할 수 있는 것과 관련된 모든 ORM 객체와 어트리뷰트에 적용되는 기본 클래스입니다. |
| [InspectionAttrExtensionType](#sqlalchemy.orm.InspectionAttrExtensionType) | [`InspectionAttr`](#sqlalchemy.orm.InspectionAttr "sqlalchemy.orm.InspectionAttr")이 속한 확장의 종류를 나타내는 심볼입니다. |
| [InspectionAttrInfo](#sqlalchemy.orm.InspectionAttrInfo) | [`InspectionAttr`](#sqlalchemy.orm.InspectionAttr "sqlalchemy.orm.InspectionAttr")에 `.info` 어트리뷰트를 추가합니다. |
| [InstanceState](#sqlalchemy.orm.InstanceState) | 인스턴스 수준에서 상태 정보를 추적합니다. |
| [InstrumentedAttribute](#sqlalchemy.orm.InstrumentedAttribute) | [`MapperProperty`](#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty") 객체를 대신하여 어트리뷰트 이벤트를 가로채는 [디스크립터](../glossary.md#term-descriptor) 객체의 기본 클래스입니다. 실제 [`MapperProperty`](#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")는 `QueryableAttribute.property` 어트리뷰트를 통해 접근할 수 있습니다. |
| [LoaderCallableStatus](#sqlalchemy.orm.LoaderCallableStatus) |  |
| [Mapped](#sqlalchemy.orm.Mapped) | 매핑된 클래스의 ORM 매핑된 어트리뷰트를 나타냅니다. |
| [MappedColumn](#sqlalchemy.orm.MappedColumn) | 클래스에 단일 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 매핑합니다. |
| [MappedSQLExpression](#sqlalchemy.orm.MappedSQLExpression) | [`ColumnProperty`](#sqlalchemy.orm.ColumnProperty "sqlalchemy.orm.ColumnProperty") 클래스의 선언형 프런트엔드입니다. |
| [MapperProperty](#sqlalchemy.orm.MapperProperty) | [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 매핑한 특정 클래스 어트리뷰트를 나타냅니다. |
| [merge_frozen_result](#sqlalchemy.orm.merge_frozen_result)(session, statement, frozen_result[, load]) | [`FrozenResult`](../core/connections.md#sqlalchemy.engine.FrozenResult "sqlalchemy.engine.FrozenResult")를 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 다시 병합하여 [영속(persistent)](../glossary.md#term-persistent) 객체가 있는 새 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 반환합니다. |
| [merge_result](#sqlalchemy.orm.merge_result)(query, iterator[, load]) | 결과를 주어진 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체의 Session에 병합합니다. |
| [NotExtension](#sqlalchemy.orm.NotExtension) |  |
| [PropComparator](#sqlalchemy.orm.PropComparator) | ORM 매핑된 어트리뷰트에 대한 SQL 연산을 정의합니다. |
| [QueryableAttribute](#sqlalchemy.orm.QueryableAttribute) | [`MapperProperty`](#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty") 객체를 대신하여 어트리뷰트 이벤트를 가로채는 [디스크립터](../glossary.md#term-descriptor) 객체의 기본 클래스입니다. 실제 [`MapperProperty`](#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")는 `QueryableAttribute.property` 어트리뷰트를 통해 접근할 수 있습니다. |
| [QueryContext](#sqlalchemy.orm.QueryContext) |  |
| [Relationship](#sqlalchemy.orm.Relationship) | 관련 데이터베이스 테이블에 대응하는 단일 항목 또는 항목 리스트를 보유하는 객체 프로퍼티를 설명합니다. |
| [RelationshipDirection](#sqlalchemy.orm.RelationshipDirection) | [`RelationshipProperty`](#sqlalchemy.orm.RelationshipProperty "sqlalchemy.orm.RelationshipProperty")의 ‘방향’을 나타내는 열거형입니다. |
| [RelationshipProperty](#sqlalchemy.orm.RelationshipProperty) | 관련 데이터베이스 테이블에 대응하는 단일 항목 또는 항목 리스트를 보유하는 객체 프로퍼티를 설명합니다. |
| [SQLORMExpression](#sqlalchemy.orm.SQLORMExpression) | SQL 표현식 구성의 맥락에서, 모든 ORM 수준 어트리뷰트 또는 이를 대신하는 객체를 나타내는 데 사용할 수 있는 타입입니다. |
| [Synonym](#sqlalchemy.orm.Synonym) | [`SynonymProperty`](#sqlalchemy.orm.SynonymProperty "sqlalchemy.orm.SynonymProperty") 클래스의 선언형 프런트엔드입니다. |
| [SynonymProperty](#sqlalchemy.orm.SynonymProperty) | 어트리뷰트가 다른 어트리뷰트의 값과 표현식 동작을 그대로 비춘다는 점에서, 어트리뷰트 이름을 매핑된 프로퍼티의 동의어로 표시합니다. |
| [UOWTransaction](#sqlalchemy.orm.UOWTransaction) | 작업 단위 플러시 연산의 내부 상태를 관리합니다. |

***class* sqlalchemy.orm.AttributeState**
  특정 매핑된 객체의 특정 어트리뷰트에 대응하는 검사 인터페이스를 제공합니다.

  [`AttributeState`](#sqlalchemy.orm.AttributeState "sqlalchemy.orm.AttributeState") 객체는 특정 [`InstanceState`](#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")의 [`InstanceState.attrs`](#sqlalchemy.orm.InstanceState.attrs "sqlalchemy.orm.InstanceState.attrs") 컬렉션을 통해 접근합니다:

  ```python
  from sqlalchemy import inspect

  insp = inspect(some_mapped_object)
  attr_state = insp.attrs.some_attribute
  ```

  | Member Name | 설명 |
  | --- | --- |
  | [history](#sqlalchemy.orm.AttributeState.history) | [`History`](session_api.md#sqlalchemy.orm.attributes.History "sqlalchemy.orm.attributes.History") 인터페이스를 통해 이 어트리뷰트의 현재 **플러시 전** 변경 이력을 반환합니다. |
  | [load_history](#sqlalchemy.orm.AttributeState.load_history)() | [`History`](session_api.md#sqlalchemy.orm.attributes.History "sqlalchemy.orm.attributes.History") 인터페이스를 통해 이 어트리뷰트의 현재 **플러시 전** 변경 이력을 반환합니다. |
  | [loaded_value](#sqlalchemy.orm.AttributeState.loaded_value) | 데이터베이스에서 로드된 이 어트리뷰트의 현재 값입니다. |
  | [value](#sqlalchemy.orm.AttributeState.value) | 이 어트리뷰트의 값을 반환합니다. |

  ***attribute* [`sqlalchemy.orm.AttributeState.`](#sqlalchemy.orm.AttributeState)history**
    [`History`](session_api.md#sqlalchemy.orm.attributes.History "sqlalchemy.orm.attributes.History") 인터페이스를 통해 이 어트리뷰트의 현재 **플러시 전** 변경 이력을 반환합니다.

    어트리뷰트의 값이 로드되지 않은 경우 이 메서드는 로더 콜러블을 내보내지 **않습니다**.

    참고

    어트리뷰트 이력 시스템은 **플러시별로** 변경을 추적합니다. [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 플러시될 때마다 각 어트리뷰트의 이력은 비어 있는 상태로 재설정됩니다. [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 기본적으로 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 호출될 때마다 자동 플러시합니다. 이를 제어하는 옵션은 [플러시](session_basics.md#session-flushing)을 참고하세요.

    더 보기

    [`AttributeState.load_history()`](#sqlalchemy.orm.AttributeState.load_history "sqlalchemy.orm.AttributeState.load_history") - 값이 로컬에 없으면 로더 콜러블을 사용하여 이력을 조회합니다.

    [`get_history()`](session_api.md#sqlalchemy.orm.attributes.get_history "sqlalchemy.orm.attributes.get_history") - 기반 함수

  ***method* [`sqlalchemy.orm.AttributeState.`](#sqlalchemy.orm.AttributeState)load_history() → [History](session_api.md#sqlalchemy.orm.attributes.History "sqlalchemy.orm.attributes.History")**
    [`History`](session_api.md#sqlalchemy.orm.attributes.History "sqlalchemy.orm.attributes.History") 인터페이스를 통해 이 어트리뷰트의 현재 **플러시 전** 변경 이력을 반환합니다.

    어트리뷰트의 값이 로드되지 않은 경우 이 메서드는 로더 콜러블을 **내보냅니다**.

    참고

    어트리뷰트 이력 시스템은 **플러시별로** 변경을 추적합니다. [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 플러시될 때마다 각 어트리뷰트의 이력은 비어 있는 상태로 재설정됩니다. [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 기본적으로 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 호출될 때마다 자동 플러시합니다. 이를 제어하는 옵션은 [플러시](session_basics.md#session-flushing)을 참고하세요.

    더 보기

    [`AttributeState.history`](#sqlalchemy.orm.AttributeState.history "sqlalchemy.orm.AttributeState.history")

    [`get_history()`](session_api.md#sqlalchemy.orm.attributes.get_history "sqlalchemy.orm.attributes.get_history") - 기반 함수

  ***attribute* [`sqlalchemy.orm.AttributeState.`](#sqlalchemy.orm.AttributeState)loaded_value**
    데이터베이스에서 로드된 이 어트리뷰트의 현재 값입니다.

    값이 로드되지 않았거나 다른 이유로 객체의 딕셔너리에 없으면 NO_VALUE를 반환합니다.

  ***attribute* [`sqlalchemy.orm.AttributeState.`](#sqlalchemy.orm.AttributeState)value**
    이 어트리뷰트의 값을 반환합니다.

    이 연산은 객체의 어트리뷰트에 직접 또는 `getattr()`을 통해 접근하는 것과 동등하며, 필요하면 대기 중인 모든 로더 콜러블을 실행합니다.

***class* sqlalchemy.orm.CascadeOptions**
  *상속 원본*: `builtins.frozenset`, `typing.Generic`

  [`relationship.cascade`](relationship_api.md#sqlalchemy.orm.relationship.params.cascade "sqlalchemy.orm.relationship")에 전송된 옵션을 추적합니다

***class* sqlalchemy.orm.ClassManager**
  *상속 원본*: `sqlalchemy.util.langhelpers.HasMemoized`, `builtins.dict`, `typing.Generic`, `sqlalchemy.event.registry.EventTarget`

  클래스 수준에서 상태 정보를 추적합니다.

  | Member Name | 설명 |
  | --- | --- |
  | [deferred_scalar_loader](#sqlalchemy.orm.ClassManager.deferred_scalar_loader) |  |
  | [expired_attribute_loader](#sqlalchemy.orm.ClassManager.expired_attribute_loader) | 이전에는 deferred_scalar_loader로 알려져 있었습니다 |
  | [has_parent](#sqlalchemy.orm.ClassManager.has_parent)() | TODO |
  | [manage](#sqlalchemy.orm.ClassManager.manage)() | 이 인스턴스를 해당 클래스의 관리자로 표시합니다. |
  | [state_getter](#sqlalchemy.orm.ClassManager.state_getter)() | (instance) -> InstanceState 콜러블을 반환합니다. |
  | [unregister](#sqlalchemy.orm.ClassManager.unregister)() | 이 ClassManager가 설정한 모든 계측을 제거합니다. |

  ***attribute* [`sqlalchemy.orm.ClassManager.`](#sqlalchemy.orm.ClassManager)deferred_scalar_loader**
    버전 1.4부터 폐지됨: ClassManager.deferred_scalar_loader 어트리뷰트의 이름은 이제 expired_attribute_loader입니다

  ***attribute* [`sqlalchemy.orm.ClassManager.`](#sqlalchemy.orm.ClassManager)expired_attribute_loader*: _ExpiredAttributeLoaderProto***
    이전에는 deferred_scalar_loader로 알려져 있었습니다

  ***method* [`sqlalchemy.orm.ClassManager.`](#sqlalchemy.orm.ClassManager)has_parent(*state: [InstanceState](#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")[_O]*, *key: str*, *optimistic: bool = False*) → bool**
    TODO

  ***method* [`sqlalchemy.orm.ClassManager.`](#sqlalchemy.orm.ClassManager)manage()**
    이 인스턴스를 해당 클래스의 관리자로 표시합니다.

  ***method* [`sqlalchemy.orm.ClassManager.`](#sqlalchemy.orm.ClassManager)state_getter()**
    (instance) -> InstanceState 콜러블을 반환합니다.

    “상태 getter” 콜러블은 인스턴스에 대한 InstanceState를 찾을 수 없으면 KeyError 또는 AttributeError를 발생시켜야 합니다.

  ***method* [`sqlalchemy.orm.ClassManager.`](#sqlalchemy.orm.ClassManager)unregister() → None**
    이 ClassManager가 설정한 모든 계측을 제거합니다.

***class* sqlalchemy.orm.ColumnProperty**
  *상속 원본*: `sqlalchemy.orm._DataclassDefaultsDontSet`, `sqlalchemy.orm._MapsColumns`, `sqlalchemy.orm.StrategizedProperty`, `sqlalchemy.orm._IntrospectsAnnotations`, [`sqlalchemy.log.Identified`](../core/internals.md#sqlalchemy.log.Identified "sqlalchemy.log.Identified")

  테이블 열 또는 기타 열 표현식에 대응하는 객체 어트리뷰트를 설명합니다.

  공개 생성자는 [`column_property()`](mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property") 함수입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [expressions](#sqlalchemy.orm.ColumnProperty.Comparator.expressions) |  |
  | [operate](#sqlalchemy.orm.ColumnProperty.Comparator.operate)() | 인수에 대해 연산합니다. |
  | [reverse_operate](#sqlalchemy.orm.ColumnProperty.Comparator.reverse_operate)() | 인수에 대해 역방향으로 연산합니다. |
  | [columns_to_assign](#sqlalchemy.orm.ColumnProperty.columns_to_assign) |  |
  | [declarative_scan](#sqlalchemy.orm.ColumnProperty.declarative_scan)() | 이른 선언형 스캔 시점에 클래스별 초기화를 수행합니다. |
  | [do_init](#sqlalchemy.orm.ColumnProperty.do_init)() | 매퍼 생성 후 단계에서 서브클래스별 초기화를 수행합니다. |
  | [expression](#sqlalchemy.orm.ColumnProperty.expression) | 이 ColumnProperty의 기본 열 또는 표현식을 반환합니다. |
  | [instrument_class](#sqlalchemy.orm.ColumnProperty.instrument_class)() | 이 MapperProperty가 관리하는 클래스 어트리뷰트의 계측을 시작하기 위해 Mapper가 프로퍼티에 호출하는 훅입니다. |
  | [mapper_property_to_assign](#sqlalchemy.orm.ColumnProperty.mapper_property_to_assign) |  |
  | [merge](#sqlalchemy.orm.ColumnProperty.merge)() | 이 `MapperProperty`가 나타내는 어트리뷰트를 원본 객체에서 대상 객체로 병합합니다. |

  ***class* Comparator**
    *상속 원본*: `sqlalchemy.util.langhelpers.MemoizedSlots`, [`sqlalchemy.orm.PropComparator`](#sqlalchemy.orm.PropComparator "sqlalchemy.orm.PropComparator")

    [`ColumnProperty`](#sqlalchemy.orm.ColumnProperty "sqlalchemy.orm.ColumnProperty") 어트리뷰트의 불리언, 비교 및 기타 연산자를 생성합니다.

    간단한 개요는 [`PropComparator`](#sqlalchemy.orm.PropComparator "sqlalchemy.orm.PropComparator")의 문서를 참고하세요.

    더 보기

    [`PropComparator`](#sqlalchemy.orm.PropComparator "sqlalchemy.orm.PropComparator")

    [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")

    [연산자 재정의하기와 새로 만들기](../core/custom_types.md#types-operators)

    [`TypeEngine.comparator_factory`](../core/type_api.md#sqlalchemy.types.TypeEngine.comparator_factory "sqlalchemy.types.TypeEngine.comparator_factory")

    ***attribute* [`sqlalchemy.orm.ColumnProperty.Comparator.`](#sqlalchemy.orm.ColumnProperty.Comparator)expressions*: [Sequence](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[NamedColumn[Any]]***
      **이것이 참조하는 열의 전체 시퀀스**
        어트리뷰트이며, 진행 중인 모든 별칭 지정에 맞게 조정됩니다.

      더 보기

      [여러 테이블에 클래스 매핑하기](nonstandard_mappings.md#maptojoin) - 사용 예제

    ***method* [`sqlalchemy.orm.ColumnProperty.Comparator.`](#sqlalchemy.orm.ColumnProperty.Comparator)operate(*op: OperatorType*, other: Any*, *kwargs: Any*) → [ColumnElement](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[Any]**
      인수에 대해 연산합니다.

      이는 가장 낮은 수준의 연산이며, 기본적으로 `NotImplementedError`를 발생시킵니다.

      서브클래스에서 이를 재정의하면 모든 연산에 공통 동작을 적용할 수 있습니다. 예를 들어 좌변과 우변에 `func.lower()`를 적용하도록 [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")를 재정의하면 다음과 같습니다:

      ```python
      class MyComparator(ColumnOperators):
          def operate(self, op, other, **kwargs):
              return op(func.lower(self), func.lower(other), **kwargs)
      ```

      **매개변수:**
        - **op** – 연산자 콜러블입니다.
        - ***other** – 연산의 ‘다른’ 쪽입니다. 대부분의 연산에서는 단일 스칼라입니다.
        - ****kwargs** – 수정자입니다. `ColumnOperators.contains()` 같은 특수 연산자가 전달할 수 있습니다.

    ***method* [`sqlalchemy.orm.ColumnProperty.Comparator.`](#sqlalchemy.orm.ColumnProperty.Comparator)reverse_operate(*op: OperatorType*, *other: Any*, *kwargs: Any*) → [ColumnElement](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[Any]**
      인수에 대해 역방향으로 연산합니다.

      사용법은 [`operate()`](#sqlalchemy.orm.ColumnProperty.Comparator.operate "sqlalchemy.orm.ColumnProperty.Comparator.operate")와 같습니다.

  ***attribute* [`sqlalchemy.orm.ColumnProperty.`](#sqlalchemy.orm.ColumnProperty)columns_to_assign**

  ***method* [`sqlalchemy.orm.ColumnProperty.`](#sqlalchemy.orm.ColumnProperty)declarative_scan(*decl_scan: _DeclarativeMapperConfig*, *registry: _RegistryType*, *cls: Type[Any]*, *originating_module: str | None*, *key: str*, *mapped_container: Type[[Mapped](#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")[Any]] | None*, *annotation: _AnnotationScanType | None*, *extracted_mapped_annotation: _AnnotationScanType | None*, *is_dataclass_field: bool*) → None**
    이른 선언형 스캔 시점에 클래스별 초기화를 수행합니다.

    버전 2.0에 추가.

  ***method* [`sqlalchemy.orm.ColumnProperty.`](#sqlalchemy.orm.ColumnProperty)do_init() → None**
    매퍼 생성 후 단계에서 서브클래스별 초기화를 수행합니다.

    이는 `MapperProperty` 객체의 init() 메서드가 호출하는 템플릿 메서드입니다.

  ***attribute* [`sqlalchemy.orm.ColumnProperty.`](#sqlalchemy.orm.ColumnProperty)expression**
    이 ColumnProperty의 기본 열 또는 표현식을 반환합니다.

    예를 들면 다음과 같습니다:

    ```python
    class File(Base):
        # ...

        name = Column(String(64))
        extension = Column(String(8))
        filename = column_property(name + "." + extension)
        path = column_property("C:/" + filename.expression)
    ```

    더 보기

    [매핑 시점에 열 프로퍼티로 구성하기](mapped_sql_expr.md#mapper-column-property-sql-expressions-composed)

  ***method* [`sqlalchemy.orm.ColumnProperty.`](#sqlalchemy.orm.ColumnProperty)instrument_class(*mapper: [Mapper](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")[Any]*) → None**
    이 MapperProperty가 관리하는 클래스 어트리뷰트의 계측을 시작하기 위해 Mapper가 프로퍼티에 호출하는 훅입니다.

    여기서 MapperProperty는 일반적으로 InstrumentedAttribute를 설정하기 위해 attributes 모듈을 호출합니다.

    이 단계는 InstrumentedAttribute를 설정하는 두 단계 중 첫 번째이며, 매퍼 설정 과정의 초기에 호출됩니다.

    두 번째 단계는 일반적으로 post_instrument_class() 훅을 통해 StrategizedProperty에서 호출되는 init_class_attribute 단계입니다. 이 단계는 MapperProperty가 수행해야 하는 영속성 관리의 종류(예: 스칼라, 객체, 컬렉션 등)를 결정한 후 정해진 추가 상태를 InstrumentedAttribute(구체적으로는 “impl”)에 할당합니다.

  ***attribute* [`sqlalchemy.orm.ColumnProperty.`](#sqlalchemy.orm.ColumnProperty)mapper_property_to_assign**

  ***method* [`sqlalchemy.orm.ColumnProperty.`](#sqlalchemy.orm.ColumnProperty)merge(*session: [Session](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")*, *source_state: [InstanceState](#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")[Any]*, *source_dict: _InstanceDict*, *dest_state: [InstanceState](#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")[Any]*, *dest_dict: _InstanceDict*, *load: bool*, *_recursive: Dict[Any, object]*, *_resolve_conflict_map: Dict[_IdentityKeyType[Any], object]*) → None**
    이 `MapperProperty`가 나타내는 어트리뷰트를 원본 객체에서 대상 객체로 병합합니다.

***class* sqlalchemy.orm.Composite**
  *상속 원본*: [`sqlalchemy.orm.descriptor_props.CompositeProperty`](#sqlalchemy.orm.CompositeProperty "sqlalchemy.orm.descriptor_props.CompositeProperty"), `sqlalchemy.orm.base._DeclarativeMapped`

  [`CompositeProperty`](#sqlalchemy.orm.CompositeProperty "sqlalchemy.orm.CompositeProperty") 클래스의 선언형 호환 프런트엔드입니다.

  공개 생성자는 [`composite()`](composites.md#sqlalchemy.orm.composite "sqlalchemy.orm.composite") 함수입니다.

  버전 2.0에서 변경: [`CompositeProperty`](#sqlalchemy.orm.CompositeProperty "sqlalchemy.orm.CompositeProperty")의 선언형 호환 서브클래스로 [`Composite`](#sqlalchemy.orm.Composite "sqlalchemy.orm.Composite")를 추가했습니다.

  더 보기

  [복합 열 타입](composites.md#mapper-composite)

***class* sqlalchemy.orm.CompositeProperty**
  *상속 원본*: `sqlalchemy.orm._MapsColumns`, `sqlalchemy.orm._IntrospectsAnnotations`, `sqlalchemy.orm.descriptor_props.DescriptorProperty`

  열의 컬렉션을 하나의 어트리뷰트로 나타내는 “복합” 매핑된 어트리뷰트를 정의합니다.

  [`CompositeProperty`](#sqlalchemy.orm.CompositeProperty "sqlalchemy.orm.CompositeProperty")는 [`composite()`](composites.md#sqlalchemy.orm.composite "sqlalchemy.orm.composite") 함수를 사용하여 생성합니다.

  더 보기

  [복합 열 타입](composites.md#mapper-composite)

  | Member Name | 설명 |
  | --- | --- |
  | [asc](#sqlalchemy.orm.CompositeProperty.Comparator.asc)() | 부모 객체에 대한 [`asc()`](../core/sqlelement.md#sqlalchemy.sql.expression.asc "sqlalchemy.sql.expression.asc") 절을 만듭니다. |
  | [desc](#sqlalchemy.orm.CompositeProperty.Comparator.desc)() | 부모 객체에 대한 [`desc()`](../core/sqlelement.md#sqlalchemy.sql.expression.desc "sqlalchemy.sql.expression.desc") 절을 만듭니다. |
  | [nulls_first](#sqlalchemy.orm.CompositeProperty.Comparator.nulls_first)() | 부모 객체에 대한 [`nulls_first()`](../core/sqlelement.md#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first") 절을 만듭니다. |
  | [nulls_last](#sqlalchemy.orm.CompositeProperty.Comparator.nulls_last)() | 부모 객체에 대한 [`nulls_last()`](../core/sqlelement.md#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last") 절을 만듭니다. |
  | [create_row_processor](#sqlalchemy.orm.CompositeProperty.CompositeBundle.create_row_processor)() | 이 [`Bundle`](queryguide/api.md#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")의 “행 처리” 함수를 만듭니다. |
  | [columns_to_assign](#sqlalchemy.orm.CompositeProperty.columns_to_assign) |  |
  | [declarative_scan](#sqlalchemy.orm.CompositeProperty.declarative_scan)() | 이른 선언형 스캔 시점에 클래스별 초기화를 수행합니다. |
  | [do_init](#sqlalchemy.orm.CompositeProperty.do_init)() | [`Composite`](#sqlalchemy.orm.Composite "sqlalchemy.orm.Composite")가 부모 매퍼와 연관된 후 발생하는 초기화입니다. |
  | [get_history](#sqlalchemy.orm.CompositeProperty.get_history)() | attributes.get_history()를 사용하는 사용자 영역 코드를 위해 제공됩니다. |
  | [instrument_class](#sqlalchemy.orm.CompositeProperty.instrument_class)() | 이 MapperProperty가 관리하는 클래스 어트리뷰트의 계측을 시작하기 위해 Mapper가 프로퍼티에 호출하는 훅입니다. |
  | [mapper_property_to_assign](#sqlalchemy.orm.CompositeProperty.mapper_property_to_assign) |  |

  ***class* Comparator**
    *상속 원본*: [`sqlalchemy.orm.PropComparator`](#sqlalchemy.orm.PropComparator "sqlalchemy.orm.PropComparator")

    [`Composite`](#sqlalchemy.orm.Composite "sqlalchemy.orm.Composite") 어트리뷰트의 불리언, 비교 및 기타 연산자를 생성합니다.

    사용법의 개요는 [복합의 비교 연산 다시 정의하기](composites.md#composite-operations)의 예제와 [`PropComparator`](#sqlalchemy.orm.PropComparator "sqlalchemy.orm.PropComparator")의 문서를 참고하세요.

    더 보기

    [`PropComparator`](#sqlalchemy.orm.PropComparator "sqlalchemy.orm.PropComparator")

    [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")

    [연산자 재정의하기와 새로 만들기](../core/custom_types.md#types-operators)

    [`TypeEngine.comparator_factory`](../core/type_api.md#sqlalchemy.types.TypeEngine.comparator_factory "sqlalchemy.types.TypeEngine.comparator_factory")

    ***method* [`sqlalchemy.orm.CompositeProperty.Comparator.`](#sqlalchemy.orm.CompositeProperty.Comparator)asc() → OrderingOperators**
      부모 객체에 대한 [`asc()`](../core/sqlelement.md#sqlalchemy.sql.expression.asc "sqlalchemy.sql.expression.asc") 절을 만듭니다.

    ***method* [`sqlalchemy.orm.CompositeProperty.Comparator.`](#sqlalchemy.orm.CompositeProperty.Comparator)desc() → OrderingOperators**
      부모 객체에 대한 [`desc()`](../core/sqlelement.md#sqlalchemy.sql.expression.desc "sqlalchemy.sql.expression.desc") 절을 만듭니다.

    ***method* [`sqlalchemy.orm.CompositeProperty.Comparator.`](#sqlalchemy.orm.CompositeProperty.Comparator)nulls_first() → OrderingOperators**
      부모 객체에 대한 [`nulls_first()`](../core/sqlelement.md#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first") 절을 만듭니다.

      버전 1.4에서 변경: `nulls_first()` 연산자는 이전 릴리스의 `nullsfirst()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    ***method* [`sqlalchemy.orm.CompositeProperty.Comparator.`](#sqlalchemy.orm.CompositeProperty.Comparator)nulls_last() → OrderingOperators**
      부모 객체에 대한 [`nulls_last()`](../core/sqlelement.md#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last") 절을 만듭니다.

      버전 1.4에서 변경: `nulls_last()` 연산자는 이전 릴리스의 `nullslast()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***class* CompositeBundle**
    *상속 원본*: [`sqlalchemy.orm.Bundle`](queryguide/api.md#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")

    ***method* [`sqlalchemy.orm.CompositeProperty.CompositeBundle.`](#sqlalchemy.orm.CompositeProperty.CompositeBundle)create_row_processor(*query: [Select](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")[Unpack[TupleAny]]*, *procs: [Sequence](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[Callable[[[Row](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")[Unpack[TupleAny]]], Any]]*, *labels: [Sequence](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[str]*) → Callable[[[Row](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")[Unpack[TupleAny]]], Any]**
      이 [`Bundle`](queryguide/api.md#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")의 “행 처리” 함수를 만듭니다.

      서브클래스가 재정의하여 결과를 가져올 때의 사용자 정의 동작을 제공할 수 있습니다. 메서드는 쿼리 실행 시점에 문 객체와 “행 처리기” 함수의 집합을 전달받습니다. 이 처리기 함수는 결과 행이 주어지면 개별 어트리뷰트 값을 반환하며, 이 값을 어떤 종류의 반환 데이터 구조로든 맞출 수 있습니다.

      아래 예제는 일반적인 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 반환 구조를 일반 Python 딕셔너리로 교체하는 것을 보여 줍니다:

      ```python
      from sqlalchemy.orm import Bundle

      class DictBundle(Bundle):
          def create_row_processor(self, query, procs, labels):
              "Override create_row_processor to return values as dictionaries"

              def proc(row):
                  return dict(zip(labels, (proc(row) for proc in procs)))

              return proc
      ```

      위 [`Bundle`](queryguide/api.md#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")의 결과는 딕셔너리 값을 반환합니다:

      ```python
      bn = DictBundle("mybundle", MyClass.data1, MyClass.data2)
      for row in session.execute(select(bn)).where(bn.c.data1 == "d1"):
          print(row.mybundle["data1"], row.mybundle["data2"])
      ```

      위 예제는 [`DictBundle`](queryguide/api.md#sqlalchemy.orm.DictBundle "sqlalchemy.orm.DictBundle")을 사용하면 네이티브로 사용할 수 있습니다

      더 보기

      [`DictBundle`](queryguide/api.md#sqlalchemy.orm.DictBundle "sqlalchemy.orm.DictBundle")

  ***attribute* [`sqlalchemy.orm.CompositeProperty.`](#sqlalchemy.orm.CompositeProperty)columns_to_assign**

  ***method* [`sqlalchemy.orm.CompositeProperty.`](#sqlalchemy.orm.CompositeProperty)declarative_scan(*decl_scan: _DeclarativeMapperConfig*, *registry: _RegistryType*, *cls: Type[Any]*, *originating_module: str | None*, *key: str*, *mapped_container: Type[[Mapped](#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")[Any]] | None*, *annotation: _AnnotationScanType | None*, *extracted_mapped_annotation: _AnnotationScanType | None*, *is_dataclass_field: bool*) → None**
    이른 선언형 스캔 시점에 클래스별 초기화를 수행합니다.

    버전 2.0에 추가.

  ***method* [`sqlalchemy.orm.CompositeProperty.`](#sqlalchemy.orm.CompositeProperty)do_init() → None**
    [`Composite`](#sqlalchemy.orm.Composite "sqlalchemy.orm.Composite")가 부모 매퍼와 연관된 후 발생하는 초기화입니다.

  ***method* [`sqlalchemy.orm.CompositeProperty.`](#sqlalchemy.orm.CompositeProperty)get_history(*state: [InstanceState](#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")[Any]*, *dict_: _InstanceDict*, *passive: PassiveFlag = symbol('PASSIVE_OFF')*) → [History](session_api.md#sqlalchemy.orm.attributes.History "sqlalchemy.orm.attributes.History")**
    attributes.get_history()를 사용하는 사용자 영역 코드를 위해 제공됩니다.

  ***method* [`sqlalchemy.orm.CompositeProperty.`](#sqlalchemy.orm.CompositeProperty)instrument_class(*mapper: [Mapper](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")[Any]*) → None**
    이 MapperProperty가 관리하는 클래스 어트리뷰트의 계측을 시작하기 위해 Mapper가 프로퍼티에 호출하는 훅입니다.

    여기서 MapperProperty는 일반적으로 InstrumentedAttribute를 설정하기 위해 attributes 모듈을 호출합니다.

    이 단계는 InstrumentedAttribute를 설정하는 두 단계 중 첫 번째이며, 매퍼 설정 과정의 초기에 호출됩니다.

    두 번째 단계는 일반적으로 post_instrument_class() 훅을 통해 StrategizedProperty에서 호출되는 init_class_attribute 단계입니다. 이 단계는 MapperProperty가 수행해야 하는 영속성 관리의 종류(예: 스칼라, 객체, 컬렉션 등)를 결정한 후 정해진 추가 상태를 InstrumentedAttribute(구체적으로는 “impl”)에 할당합니다.

  ***attribute* [`sqlalchemy.orm.CompositeProperty.`](#sqlalchemy.orm.CompositeProperty)mapper_property_to_assign**

***class* sqlalchemy.orm.AttributeEventToken**
  어트리뷰트 이벤트 체인이 진행되는 동안 전파되는 토큰입니다.

  이벤트의 출처를 나타내는 역할을 하며, 어트리뷰트 연산 체인 전체에 걸친 전파를 제어하는 수단도 제공합니다.

  `Event` 객체는 [`AttributeEvents.append()`](events.md#sqlalchemy.orm.AttributeEvents.append "sqlalchemy.orm.AttributeEvents.append"), [`AttributeEvents.set()`](events.md#sqlalchemy.orm.AttributeEvents.set "sqlalchemy.orm.AttributeEvents.set"), [`AttributeEvents.remove()`](events.md#sqlalchemy.orm.AttributeEvents.remove "sqlalchemy.orm.AttributeEvents.remove")와 같은 이벤트를 다룰 때 `initiator` 인수로 전송됩니다.

  `Event` 객체는 현재 backref 이벤트 핸들러가 해석하며, 서로 의존하는 두 어트리뷰트 사이에서 연산의 전파를 제어하는 데 사용됩니다.

  버전 2.0에서 변경: 이름을 `AttributeEvent`에서 `AttributeEventToken`으로 변경했습니다.

  **어트리뷰트 impl:**
    현재 이벤트의 initiator인 `AttributeImpl`입니다.

  **어트리뷰트 op:**
    원본 연산을 나타내는 심볼 `OP_APPEND`, `OP_REMOVE`, `OP_REPLACE` 또는 `OP_BULK_REPLACE`입니다.

***class* sqlalchemy.orm.IdentityMap**
  | Member Name | 설명 |
  | --- | --- |
  | [check_modified](#sqlalchemy.orm.IdentityMap.check_modified)() | ‘modified’로 표시된 InstanceState가 하나라도 있으면 True를 반환합니다. |

  ***method* [`sqlalchemy.orm.IdentityMap.`](#sqlalchemy.orm.IdentityMap)check_modified() → bool**
    ‘modified’로 표시된 InstanceState가 하나라도 있으면 True를 반환합니다.

***class* sqlalchemy.orm.InspectionAttr**
  [`inspect()`](../core/inspection.md#sqlalchemy.inspect "sqlalchemy.inspect") 함수가 반환할 수 있는 것과 관련된 모든 ORM 객체와 어트리뷰트에 적용되는 기본 클래스입니다.

  여기에 정의된 어트리뷰트를 통해 간단한 불리언 확인을 사용하여 반환된 객체에 관한 기본적인 사실을 테스트할 수 있습니다.

  여기의 불리언 확인은 기본적으로 Python isinstance() 함수를 사용하는 것과 같지만, 여기의 플래그는 이러한 모든 클래스를 임포트할 필요 없이 사용할 수 있으며, 상위 호환성을 위해 여기의 플래그를 그대로 두면서 SQLAlchemy 클래스 시스템을 변경할 수 있습니다.

  | Member Name | 설명 |
  | --- | --- |
  | [extension_type](#sqlalchemy.orm.InspectionAttr.extension_type) | 확장 타입이 있으면 그 타입입니다. 기본값은 `NotExtension.NOT_EXTENSION`입니다 |
  | [is_aliased_class](#sqlalchemy.orm.InspectionAttr.is_aliased_class) | 이 객체가 [`AliasedClass`](queryguide/api.md#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass")의 인스턴스이면 True입니다. |
  | [is_attribute](#sqlalchemy.orm.InspectionAttr.is_attribute) | 이 객체가 Python [디스크립터](../glossary.md#term-descriptor)이면 True입니다. |
  | [is_bundle](#sqlalchemy.orm.InspectionAttr.is_bundle) | 이 객체가 [`Bundle`](queryguide/api.md#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")의 인스턴스이면 True입니다. |
  | [is_clause_element](#sqlalchemy.orm.InspectionAttr.is_clause_element) | 이 객체가 [`ClauseElement`](../core/foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 인스턴스이면 True입니다. |
  | [is_instance](#sqlalchemy.orm.InspectionAttr.is_instance) | 이 객체가 [`InstanceState`](#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")의 인스턴스이면 True입니다. |
  | [is_mapper](#sqlalchemy.orm.InspectionAttr.is_mapper) | 이 객체가 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")의 인스턴스이면 True입니다. |
  | [is_property](#sqlalchemy.orm.InspectionAttr.is_property) | 이 객체가 [`MapperProperty`](#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")의 인스턴스이면 True입니다. |
  | [is_selectable](#sqlalchemy.orm.InspectionAttr.is_selectable) | 이 객체가 [`Selectable`](../core/selectable.md#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 인스턴스이면 True를 반환합니다. |

  ***attribute* [`sqlalchemy.orm.InspectionAttr.`](#sqlalchemy.orm.InspectionAttr)extension_type*: [InspectionAttrExtensionType](#sqlalchemy.orm.InspectionAttrExtensionType "sqlalchemy.orm.base.InspectionAttrExtensionType")* *= 'not_extension'***
    확장 타입이 있으면 그 타입입니다. 기본값은 `NotExtension.NOT_EXTENSION`입니다

    더 보기

    [`HybridExtensionType`](extensions/hybrid.md#sqlalchemy.ext.hybrid.HybridExtensionType "sqlalchemy.ext.hybrid.HybridExtensionType")

    [`AssociationProxyExtensionType`](extensions/associationproxy.md#sqlalchemy.ext.associationproxy.AssociationProxyExtensionType "sqlalchemy.ext.associationproxy.AssociationProxyExtensionType")

  ***attribute* [`sqlalchemy.orm.InspectionAttr.`](#sqlalchemy.orm.InspectionAttr)is_aliased_class *= False***
    이 객체가 [`AliasedClass`](queryguide/api.md#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass")의 인스턴스이면 True입니다.

  ***attribute* [`sqlalchemy.orm.InspectionAttr.`](#sqlalchemy.orm.InspectionAttr)is_attribute *= False***
    이 객체가 Python [디스크립터](../glossary.md#term-descriptor)이면 True입니다.

    이는 여러 타입 중 하나를 참조할 수 있습니다. 보통 [`MapperProperty`](#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")를 대신하여 어트리뷰트 이벤트를 처리하는 [`QueryableAttribute`](#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.QueryableAttribute")입니다. 그러나 [`AssociationProxy`](extensions/associationproxy.md#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy")나 [`hybrid_property`](extensions/hybrid.md#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property") 같은 확장 타입일 수도 있습니다. [`InspectionAttr.extension_type`](#sqlalchemy.orm.InspectionAttr.extension_type "sqlalchemy.orm.InspectionAttr.extension_type")은 특정 하위 타입을 식별하는 상수를 참조합니다.

    더 보기

    [`Mapper.all_orm_descriptors`](mapping_api.md#sqlalchemy.orm.Mapper.all_orm_descriptors "sqlalchemy.orm.Mapper.all_orm_descriptors")

  ***attribute* [`sqlalchemy.orm.InspectionAttr.`](#sqlalchemy.orm.InspectionAttr)is_bundle *= False***
    이 객체가 [`Bundle`](queryguide/api.md#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")의 인스턴스이면 True입니다.

  ***attribute* [`sqlalchemy.orm.InspectionAttr.`](#sqlalchemy.orm.InspectionAttr)is_clause_element *= False***
    이 객체가 [`ClauseElement`](../core/foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 인스턴스이면 True입니다.

  ***attribute* [`sqlalchemy.orm.InspectionAttr.`](#sqlalchemy.orm.InspectionAttr)is_instance *= False***
    이 객체가 [`InstanceState`](#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")의 인스턴스이면 True입니다.

  ***attribute* [`sqlalchemy.orm.InspectionAttr.`](#sqlalchemy.orm.InspectionAttr)is_mapper *= False***
    이 객체가 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")의 인스턴스이면 True입니다.

  ***attribute* [`sqlalchemy.orm.InspectionAttr.`](#sqlalchemy.orm.InspectionAttr)is_property *= False***
    이 객체가 [`MapperProperty`](#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")의 인스턴스이면 True입니다.

  ***attribute* [`sqlalchemy.orm.InspectionAttr.`](#sqlalchemy.orm.InspectionAttr)is_selectable *= False***
    이 객체가 [`Selectable`](../core/selectable.md#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 인스턴스이면 True를 반환합니다.

***class* sqlalchemy.orm.InspectionAttrInfo**
  *상속 원본*: [`sqlalchemy.orm.base.InspectionAttr`](#sqlalchemy.orm.InspectionAttr "sqlalchemy.orm.base.InspectionAttr")

  [`InspectionAttr`](#sqlalchemy.orm.InspectionAttr "sqlalchemy.orm.InspectionAttr")에 `.info` 어트리뷰트를 추가합니다.

  [`InspectionAttr`](#sqlalchemy.orm.InspectionAttr "sqlalchemy.orm.InspectionAttr")과 [`InspectionAttrInfo`](#sqlalchemy.orm.InspectionAttrInfo "sqlalchemy.orm.InspectionAttrInfo")를 구분하는 근거는 전자가 `__slots__`를 지정하는 클래스의 믹스인으로 호환된다는 것입니다. 이는 본질적으로 구현상의 부산물입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [info](#sqlalchemy.orm.InspectionAttrInfo.info) | 객체와 연관된 정보 딕셔너리이며, 사용자 정의 데이터를 이 [`InspectionAttr`](#sqlalchemy.orm.InspectionAttr "sqlalchemy.orm.InspectionAttr")과 연관시킬 수 있게 합니다. |

  ***attribute* [`sqlalchemy.orm.InspectionAttrInfo.`](#sqlalchemy.orm.InspectionAttrInfo)info**
    객체와 연관된 정보 딕셔너리이며, 사용자 정의 데이터를 이 [`InspectionAttr`](#sqlalchemy.orm.InspectionAttr "sqlalchemy.orm.InspectionAttr")과 연관시킬 수 있게 합니다.

    딕셔너리는 처음 접근할 때 생성됩니다. 또는 [`column_property()`](mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property"), [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship"), [`composite()`](composites.md#sqlalchemy.orm.composite "sqlalchemy.orm.composite") 함수의 생성자 인수로 지정할 수 있습니다.

    더 보기

    [`QueryableAttribute.info`](#sqlalchemy.orm.QueryableAttribute.info "sqlalchemy.orm.QueryableAttribute.info")

    [`SchemaItem.info`](../core/metadata.md#sqlalchemy.schema.SchemaItem.info "sqlalchemy.schema.SchemaItem.info")

***class* sqlalchemy.orm.InstanceState**
  *상속 원본*: [`sqlalchemy.orm.base.InspectionAttrInfo`](#sqlalchemy.orm.InspectionAttrInfo "sqlalchemy.orm.base.InspectionAttrInfo"), `typing.Generic`

  인스턴스 수준에서 상태 정보를 추적합니다.

  [`InstanceState`](#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")는 객체의 상태를 추적하기 위해 SQLAlchemy ORM이 사용하는 핵심 객체입니다. 객체가 인스턴스화되는 순간 생성되며, 이는 일반적으로 SQLAlchemy가 클래스의 `__init__()` 메서드에 적용하는 [계측](../glossary.md#term-instrumentation)의 결과입니다.

  [`InstanceState`](#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")는 준공개 객체이기도 하며, 특정 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 안에서의 현재 상태와 개별 어트리뷰트의 데이터에 관한 세부 사항과 같은 정보를 포함하여 매핑된 인스턴스의 상태를 런타임에 검사하는 데 사용할 수 있습니다. [`InstanceState`](#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState") 객체를 얻기 위한 공개 API는 [`inspect()`](../core/inspection.md#sqlalchemy.inspect "sqlalchemy.inspect") 시스템을 사용하는 것입니다:

  ```python
  >>> from sqlalchemy import inspect
  >>> insp = inspect(some_mapped_object)
  >>> insp.attrs.nickname.history
  History(added=['new nickname'], unchanged=(), deleted=['nickname'])
  ```

  더 보기

  [매핑된 인스턴스 인스펙션](mapping_styles.md#orm-mapper-inspection-instancestate)

  | Member Name | 설명 |
  | --- | --- |
  | [async_session](#sqlalchemy.orm.InstanceState.async_session) | 이 인스턴스를 소유하는 [`AsyncSession`](extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")을 반환하거나, 없으면 `None`을 반환합니다. |
  | [attrs](#sqlalchemy.orm.InstanceState.attrs) | 현재 값과 이력을 포함하여 매핑된 객체의 각 어트리뷰트를 나타내는 네임스페이스를 반환합니다. |
  | [callables](#sqlalchemy.orm.InstanceState.callables) | 상태별 로더 콜러블을 연관시킬 수 있는 네임스페이스입니다. |
  | [deleted](#sqlalchemy.orm.InstanceState.deleted) | 객체가 [삭제된(deleted)](../glossary.md#term-deleted) 상태이면 `True`를 반환합니다. |
  | [detached](#sqlalchemy.orm.InstanceState.detached) | 객체가 [분리된(detached)](../glossary.md#term-detached) 상태이면 `True`를 반환합니다. |
  | [dict](#sqlalchemy.orm.InstanceState.dict) | 객체가 사용하는 인스턴스 딕셔너리를 반환합니다. |
  | [expired](#sqlalchemy.orm.InstanceState.expired) | `True`이면 객체가 [만료된(expired)](../glossary.md#term-expired) 상태입니다. |
  | [expired_attributes](#sqlalchemy.orm.InstanceState.expired_attributes) | 대기 중인 변경이 없다고 가정할 때, 관리자의 지연된 스칼라 로더가 로드하도록 ‘만료된’ 키의 집합입니다. |
  | [has_identity](#sqlalchemy.orm.InstanceState.has_identity) | 이 객체에 아이덴티티 키가 있으면 `True`를 반환합니다. |
  | [identity](#sqlalchemy.orm.InstanceState.identity) | 매핑된 객체의 매핑된 아이덴티티를 반환합니다. 이는 ORM이 영속화한 기본 키 아이덴티티이며, 항상 [`Query.get()`](queryguide/query.md#sqlalchemy.orm.Query.get "sqlalchemy.orm.Query.get")에 직접 전달할 수 있습니다. |
  | [identity_key](#sqlalchemy.orm.InstanceState.identity_key) | 매핑된 객체의 아이덴티티 키를 반환합니다. |
  | [is_instance](#sqlalchemy.orm.InstanceState.is_instance) | 이 객체가 [`InstanceState`](#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")의 인스턴스이면 True입니다. |
  | [mapper](#sqlalchemy.orm.InstanceState.mapper) | 이 매핑된 객체에 사용되는 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")를 반환합니다. |
  | [modified](#sqlalchemy.orm.InstanceState.modified) | `True`이면 객체가 수정되었습니다. |
  | [object](#sqlalchemy.orm.InstanceState.object) | 이 [`InstanceState`](#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")가 나타내는 매핑된 객체를 반환합니다. |
  | [pending](#sqlalchemy.orm.InstanceState.pending) | 객체가 [대기(pending)](../glossary.md#term-pending) 상태이면 `True`를 반환합니다. |
  | [persistent](#sqlalchemy.orm.InstanceState.persistent) | 객체가 [영속(persistent)](../glossary.md#term-persistent) 상태이면 `True`를 반환합니다. |
  | [session](#sqlalchemy.orm.InstanceState.session) | 이 인스턴스를 소유하는 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 반환하거나, 없으면 `None`을 반환합니다. |
  | [transient](#sqlalchemy.orm.InstanceState.transient) | 객체가 [일시적(transient)](../glossary.md#term-transient) 상태이면 `True`를 반환합니다. |
  | [unloaded](#sqlalchemy.orm.InstanceState.unloaded) | 로드된 값이 없는 키의 집합을 반환합니다. |
  | [unloaded_expirable](#sqlalchemy.orm.InstanceState.unloaded_expirable) | [`InstanceState.unloaded`](#sqlalchemy.orm.InstanceState.unloaded "sqlalchemy.orm.InstanceState.unloaded")의 동의어입니다. |
  | [unmodified](#sqlalchemy.orm.InstanceState.unmodified) | 커밋되지 않은 변경이 없는 키의 집합을 반환합니다 |
  | [unmodified_intersection](#sqlalchemy.orm.InstanceState.unmodified_intersection)() | self.unmodified.intersection(keys)를 반환합니다. |
  | [was_deleted](#sqlalchemy.orm.InstanceState.was_deleted) | 이 객체가 현재 또는 이전에 “deleted” 상태이며 영속 상태로 되돌려지지 않았으면 True를 반환합니다. |

  ***attribute* [`sqlalchemy.orm.InstanceState.`](#sqlalchemy.orm.InstanceState)async_session**
    이 인스턴스를 소유하는 [`AsyncSession`](extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")을 반환하거나, 없으면 `None`을 반환합니다.

    이 어트리뷰트는 이 ORM 객체에 `sqlalchemy.ext.asyncio` API를 사용 중일 때만 None이 아닙니다. 반환되는 [`AsyncSession`](extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 객체는 이 [`InstanceState`](#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")의 [`InstanceState.session`](#sqlalchemy.orm.InstanceState.session "sqlalchemy.orm.InstanceState.session") 어트리뷰트에서 반환될 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 프록시입니다.

    버전 1.4.18에 추가.

    더 보기

    [비동기 I/O(asyncio)](extensions/asyncio.md#asyncio-toplevel)

  ***attribute* [`sqlalchemy.orm.InstanceState.`](#sqlalchemy.orm.InstanceState)attrs**
    현재 값과 이력을 포함하여 매핑된 객체의 각 어트리뷰트를 나타내는 네임스페이스를 반환합니다.

    반환되는 객체는 [`AttributeState`](#sqlalchemy.orm.AttributeState "sqlalchemy.orm.AttributeState")의 인스턴스입니다. 이 객체를 사용하면 어트리뷰트 안의 현재 데이터와 마지막 플러시 이후의 어트리뷰트 이력을 검사할 수 있습니다.

  ***attribute* [`sqlalchemy.orm.InstanceState.`](#sqlalchemy.orm.InstanceState)callables*: Dict[str, Callable[[[InstanceState](#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")[_O], PassiveFlag], Any]]* *= {}***
    상태별 로더 콜러블을 연관시킬 수 있는 네임스페이스입니다.

    SQLAlchemy 1.0에서 이는 쿼리 옵션을 통해 설정된 지연 로더 / 지연된 로더에만 사용됩니다.

    이전에는 이 딕셔너리에 InstanceState 자체에 대한 링크를 저장하여 만료된 어트리뷰트를 나타내는 데도 callables를 사용했습니다. 이 역할은 이제 expired_attributes 집합이 처리합니다.

  ***attribute* [`sqlalchemy.orm.InstanceState.`](#sqlalchemy.orm.InstanceState)deleted**
    객체가 [삭제된(deleted)](../glossary.md#term-deleted) 상태이면 `True`를 반환합니다.

    삭제된 상태의 객체는 부모 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 [`Session.identity_map`](session_api.md#sqlalchemy.orm.Session.identity_map "sqlalchemy.orm.Session.identity_map") 안에 없음이 보장됩니다. 그러나 세션의 트랜잭션이 롤백되면 객체는 영속 상태와 아이덴티티 맵으로 복원됩니다.

    참고

    [`InstanceState.deleted`](#sqlalchemy.orm.InstanceState.deleted "sqlalchemy.orm.InstanceState.deleted") 어트리뷰트는 “영속” 상태와 “분리된” 상태 사이에서 발생하는 객체의 특정 상태를 가리킵니다. 객체가 [분리된(detached)](../glossary.md#term-detached) 상태가 되면 [`InstanceState.deleted`](#sqlalchemy.orm.InstanceState.deleted "sqlalchemy.orm.InstanceState.deleted") 어트리뷰트는 **더 이상 True를 반환하지 않습니다**. 객체가 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 연관되어 있는지와 관계없이 상태가 삭제되었는지 감지하려면 [`InstanceState.was_deleted`](#sqlalchemy.orm.InstanceState.was_deleted "sqlalchemy.orm.InstanceState.was_deleted") 접근자를 사용하세요.

    더 보기

    [객체 상태에 대한 간단한 소개](session_state_management.md#session-object-states)

  ***attribute* [`sqlalchemy.orm.InstanceState.`](#sqlalchemy.orm.InstanceState)detached**
    객체가 [분리된(detached)](../glossary.md#term-detached) 상태이면 `True`를 반환합니다.

    더 보기

    [객체 상태에 대한 간단한 소개](session_state_management.md#session-object-states)

  ***attribute* [`sqlalchemy.orm.InstanceState.`](#sqlalchemy.orm.InstanceState)dict**
    객체가 사용하는 인스턴스 딕셔너리를 반환합니다.

    일반적인 상황에서 이는 대체 계측 시스템이 구성되지 않은 한 항상 매핑된 객체의 `__dict__` 어트리뷰트와 동의어입니다.

    실제 객체가 가비지 컬렉션된 경우 이 접근자는 빈 딕셔너리를 반환합니다.

  ***attribute* [`sqlalchemy.orm.InstanceState.`](#sqlalchemy.orm.InstanceState)expired*: bool* *= False***
    `True`이면 객체가 [만료된(expired)](../glossary.md#term-expired) 상태입니다.

    더 보기

    [새로 고침 / 만료](session_state_management.md#session-expire)

  ***attribute* [`sqlalchemy.orm.InstanceState.`](#sqlalchemy.orm.InstanceState)expired_attributes*: Set[str]***
    대기 중인 변경이 없다고 가정할 때, 관리자의 지연된 스칼라 로더가 로드하도록 ‘만료된’ 키의 집합입니다.

    새로 고침 연산이 발생할 때 이 집합과 교집합을 구하는 `unmodified` 컬렉션도 참고하세요.

  ***attribute* [`sqlalchemy.orm.InstanceState.`](#sqlalchemy.orm.InstanceState)has_identity**
    이 객체에 아이덴티티 키가 있으면 `True`를 반환합니다.

    이는 항상 표현식 `state.persistent` 또는 `state.detached`와 같은 값을 가져야 합니다.

  ***attribute* [`sqlalchemy.orm.InstanceState.`](#sqlalchemy.orm.InstanceState)identity**
    매핑된 객체의 매핑된 아이덴티티를 반환합니다. 이는 ORM이 영속화한 기본 키 아이덴티티이며, 항상 [`Query.get()`](queryguide/query.md#sqlalchemy.orm.Query.get "sqlalchemy.orm.Query.get")에 직접 전달할 수 있습니다.

    객체에 기본 키 아이덴티티가 없으면 `None`을 반환합니다.

    참고

    [일시적(transient)](../glossary.md#term-transient) 또는 [대기(pending)](../glossary.md#term-pending) 상태인 객체는 어트리뷰트에 기본 키 값이 포함되어 있더라도 플러시될 때까지 매핑된 아이덴티티가 **없습니다**.

  ***attribute* [`sqlalchemy.orm.InstanceState.`](#sqlalchemy.orm.InstanceState)identity_key**
    매핑된 객체의 아이덴티티 키를 반환합니다.

    이는 [`Session.identity_map`](session_api.md#sqlalchemy.orm.Session.identity_map "sqlalchemy.orm.Session.identity_map") 매핑 안에서 객체를 찾는 데 사용되는 키입니다. 그 안에 [`identity`](#sqlalchemy.orm.InstanceState.identity "sqlalchemy.orm.InstanceState.identity")가 반환하는 아이덴티티가 포함됩니다.

  ***attribute* [`sqlalchemy.orm.InstanceState.`](#sqlalchemy.orm.InstanceState)is_instance*: bool* *= True***
    이 객체가 [`InstanceState`](#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")의 인스턴스이면 True입니다.

  ***attribute* [`sqlalchemy.orm.InstanceState.`](#sqlalchemy.orm.InstanceState)mapper**
    이 매핑된 객체에 사용되는 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")를 반환합니다.

  ***attribute* [`sqlalchemy.orm.InstanceState.`](#sqlalchemy.orm.InstanceState)modified*: bool* *= False***
    `True`이면 객체가 수정되었습니다.

  ***attribute* [`sqlalchemy.orm.InstanceState.`](#sqlalchemy.orm.InstanceState)object**
    이 [`InstanceState`](#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")가 나타내는 매핑된 객체를 반환합니다.

    객체가 가비지 컬렉션되었으면 None을 반환합니다

  ***attribute* [`sqlalchemy.orm.InstanceState.`](#sqlalchemy.orm.InstanceState)pending**
    객체가 [대기(pending)](../glossary.md#term-pending) 상태이면 `True`를 반환합니다.

    더 보기

    [객체 상태에 대한 간단한 소개](session_state_management.md#session-object-states)

  ***attribute* [`sqlalchemy.orm.InstanceState.`](#sqlalchemy.orm.InstanceState)persistent**
    객체가 [영속(persistent)](../glossary.md#term-persistent) 상태이면 `True`를 반환합니다.

    영속 상태의 객체는 부모 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 [`Session.identity_map`](session_api.md#sqlalchemy.orm.Session.identity_map "sqlalchemy.orm.Session.identity_map") 안에 있음이 보장됩니다.

    더 보기

    [객체 상태에 대한 간단한 소개](session_state_management.md#session-object-states)

  ***attribute* [`sqlalchemy.orm.InstanceState.`](#sqlalchemy.orm.InstanceState)session**
    이 인스턴스를 소유하는 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 반환하거나, 없으면 `None`을 반환합니다.

    여기의 결과는 일부 경우 `obj in session`의 결과와 *다를* 수 있다는 점에 유의하세요. 삭제된 객체는 `in session`이 아닌 것으로 보고되지만, 트랜잭션이 아직 진행 중이면 이 어트리뷰트는 여전히 해당 세션을 참조합니다. 일반적인 상황에서는 트랜잭션이 완료될 때만 객체가 완전히 분리됩니다.

    더 보기

    [`InstanceState.async_session`](#sqlalchemy.orm.InstanceState.async_session "sqlalchemy.orm.InstanceState.async_session")

  ***attribute* [`sqlalchemy.orm.InstanceState.`](#sqlalchemy.orm.InstanceState)transient**
    객체가 [일시적(transient)](../glossary.md#term-transient) 상태이면 `True`를 반환합니다.

    더 보기

    [객체 상태에 대한 간단한 소개](session_state_management.md#session-object-states)

  ***attribute* [`sqlalchemy.orm.InstanceState.`](#sqlalchemy.orm.InstanceState)unloaded**
    로드된 값이 없는 키의 집합을 반환합니다.

    여기에는 만료된 어트리뷰트와, 채워지거나 수정된 적이 없는 다른 모든 어트리뷰트가 포함됩니다.

  ***attribute* [`sqlalchemy.orm.InstanceState.`](#sqlalchemy.orm.InstanceState)unloaded_expirable**
    [`InstanceState.unloaded`](#sqlalchemy.orm.InstanceState.unloaded "sqlalchemy.orm.InstanceState.unloaded")의 동의어입니다.

    버전 2.0부터 폐지됨: [`InstanceState.unloaded_expirable`](#sqlalchemy.orm.InstanceState.unloaded_expirable "sqlalchemy.orm.InstanceState.unloaded_expirable") 어트리뷰트는 사용 중단되었습니다. [`InstanceState.unloaded`](#sqlalchemy.orm.InstanceState.unloaded "sqlalchemy.orm.InstanceState.unloaded")를 사용하세요.

    이 어트리뷰트는 어느 시점에 구현별 세부 사항으로 추가되었으며 비공개로 간주해야 합니다.

  ***attribute* [`sqlalchemy.orm.InstanceState.`](#sqlalchemy.orm.InstanceState)unmodified**
    커밋되지 않은 변경이 없는 키의 집합을 반환합니다

  ***method* [`sqlalchemy.orm.InstanceState.`](#sqlalchemy.orm.InstanceState)unmodified_intersection(*keys: Iterable[str]*) → Set[str]**
    self.unmodified.intersection(keys)를 반환합니다.

  ***attribute* [`sqlalchemy.orm.InstanceState.`](#sqlalchemy.orm.InstanceState)was_deleted**
    이 객체가 현재 또는 이전에 “deleted” 상태이며 영속 상태로 되돌려지지 않았으면 True를 반환합니다.

    이 플래그는 객체가 플러시에서 삭제되면 True를 반환합니다. 객체가 명시적으로 또는 트랜잭션 커밋을 통해 세션에서 제거되어 “분리된” 상태에 들어가도 이 플래그는 계속 True를 보고합니다.

    더 보기

    [`InstanceState.deleted`](#sqlalchemy.orm.InstanceState.deleted "sqlalchemy.orm.InstanceState.deleted") - “deleted” 상태를 가리킵니다

    [`was_deleted()`](session_api.md#sqlalchemy.orm.util.was_deleted "sqlalchemy.orm.util.was_deleted") - 독립 함수

    [객체 상태에 대한 간단한 소개](session_state_management.md#session-object-states)

***class* sqlalchemy.orm.InstrumentedAttribute**
  *상속 원본*: [`sqlalchemy.orm.QueryableAttribute`](#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.QueryableAttribute")

  [`MapperProperty`](#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty") 객체를 대신하여 어트리뷰트 이벤트를 가로채는 [디스크립터](../glossary.md#term-descriptor) 객체의 기본 클래스입니다. 실제 [`MapperProperty`](#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")는 `QueryableAttribute.property` 어트리뷰트를 통해 접근할 수 있습니다.

  더 보기

  [`InstrumentedAttribute`](#sqlalchemy.orm.InstrumentedAttribute "sqlalchemy.orm.InstrumentedAttribute")

  [`MapperProperty`](#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")

  [`Mapper.all_orm_descriptors`](mapping_api.md#sqlalchemy.orm.Mapper.all_orm_descriptors "sqlalchemy.orm.Mapper.all_orm_descriptors")

  [`Mapper.attrs`](mapping_api.md#sqlalchemy.orm.Mapper.attrs "sqlalchemy.orm.Mapper.attrs")

***class* sqlalchemy.orm.LoaderCallableStatus**
  *상속 원본*: `enum.Enum`

  | Member Name | 설명 |
  | --- | --- |
  | [ATTR_EMPTY](#sqlalchemy.orm.LoaderCallableStatus.ATTR_EMPTY) | 어트리뷰트에 콜러블이 없었음을 나타내기 위해 내부적으로 사용되는 심볼입니다. |
  | [ATTR_WAS_SET](#sqlalchemy.orm.LoaderCallableStatus.ATTR_WAS_SET) | 조회된 값이 대상 객체의 해당 어트리뷰트에 할당되었음을 나타내기 위해 로더 콜러블이 반환하는 심볼입니다. |
  | [NEVER_SET](#sqlalchemy.orm.LoaderCallableStatus.NEVER_SET) | NO_VALUE의 동의어 |
  | [NO_VALUE](#sqlalchemy.orm.LoaderCallableStatus.NO_VALUE) | 어트리뷰트가 수정될 때 어트리뷰트의 값이 로드되지 않았고 플래그가 로드하지 않아야 함을 나타냈음을 표시하는, 어트리뷰트의 ‘이전’ 값으로 놓일 수 있는 심볼입니다. |
  | [PASSIVE_CLASS_MISMATCH](#sqlalchemy.orm.LoaderCallableStatus.PASSIVE_CLASS_MISMATCH) | 주어진 기본 키 아이덴티티에 대한 객체가 로컬에 있지만 요청된 클래스가 아님을 나타내는 심볼입니다. 따라서 반환값은 None이며 SQL을 내보내지 않아야 합니다. |
  | [PASSIVE_NO_RESULT](#sqlalchemy.orm.LoaderCallableStatus.PASSIVE_NO_RESULT) | 로더 콜러블 플래그를 기반으로 값을 결정할 수 없을 때 로더 콜러블 또는 기타 어트리뷰트/이력 조회 연산이 반환하는 심볼입니다. |

  ***attribute* [`sqlalchemy.orm.LoaderCallableStatus.`](#sqlalchemy.orm.LoaderCallableStatus)ATTR_EMPTY *= 3***
    어트리뷰트에 콜러블이 없었음을 나타내기 위해 내부적으로 사용되는 심볼입니다.

  ***attribute* [`sqlalchemy.orm.LoaderCallableStatus.`](#sqlalchemy.orm.LoaderCallableStatus)ATTR_WAS_SET *= 2***
    조회된 값이 대상 객체의 해당 어트리뷰트에 할당되었음을 나타내기 위해 로더 콜러블이 반환하는 심볼입니다.

  ***attribute* [`sqlalchemy.orm.LoaderCallableStatus.`](#sqlalchemy.orm.LoaderCallableStatus)NEVER_SET *= 4***
    NO_VALUE의 동의어

    버전 1.4에서 변경: NEVER_SET은 NO_VALUE와 병합되었습니다

  ***attribute* [`sqlalchemy.orm.LoaderCallableStatus.`](#sqlalchemy.orm.LoaderCallableStatus)NO_VALUE *= 4***
    어트리뷰트가 수정될 때 어트리뷰트의 값이 로드되지 않았고 플래그가 로드하지 않아야 함을 나타냈음을 표시하는, 어트리뷰트의 ‘이전’ 값으로 놓일 수 있는 심볼입니다.

  ***attribute* [`sqlalchemy.orm.LoaderCallableStatus.`](#sqlalchemy.orm.LoaderCallableStatus)PASSIVE_CLASS_MISMATCH *= 1***
    주어진 기본 키 아이덴티티에 대한 객체가 로컬에 있지만 요청된 클래스가 아님을 나타내는 심볼입니다. 따라서 반환값은 None이며 SQL을 내보내지 않아야 합니다.

  ***attribute* [`sqlalchemy.orm.LoaderCallableStatus.`](#sqlalchemy.orm.LoaderCallableStatus)PASSIVE_NO_RESULT *= 0***
    로더 콜러블 플래그를 기반으로 값을 결정할 수 없을 때 로더 콜러블 또는 기타 어트리뷰트/이력 조회 연산이 반환하는 심볼입니다.

***class* sqlalchemy.orm.Mapped**
  *상속 원본*: [`sqlalchemy.orm.base.SQLORMExpression`](#sqlalchemy.orm.SQLORMExpression "sqlalchemy.orm.base.SQLORMExpression"), `sqlalchemy.orm.base.ORMDescriptor`, `sqlalchemy.orm.base._MappedAnnotationBase`, `sqlalchemy.sql.roles.DDLConstraintColumnRole`

  매핑된 클래스의 ORM 매핑된 어트리뷰트를 나타냅니다.

  이 클래스는 ORM [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 클래스가 [계측하게 될](../glossary.md#term-instrumented) 모든 클래스 어트리뷰트의 완전한 디스크립터 인터페이스를 나타냅니다. ORM 매핑된 어트리뷰트의 타입이 올바르게 지정되도록 pylance 및 mypy와 같은 타입 검사기에 적절한 정보를 제공합니다.

  [`Mapped`](#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")의 가장 두드러진 용도는 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 구성의 [선언형 매핑](declarative_styles.md#orm-explicit-declarative-base) 형식이며, 명시적으로 사용하면 `mapped_class()` 및 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")과 같은 ORM 어트리뷰트의 구성을 이끕니다.

  더 보기

  [선언적 기반 클래스 사용하기](declarative_styles.md#orm-explicit-declarative-base)

  [mapped_column()을 사용하는 선언적 테이블](declarative_tables.md#orm-declarative-table)

  팁

  [`Mapped`](#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 클래스는 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 클래스가 직접 처리하는 어트리뷰트를 나타냅니다. [하이브리드 어트리뷰트](extensions/hybrid.md#hybrids-toplevel) 및 [연관 프록시](extensions/associationproxy.md#associationproxy-toplevel)을 포함하여 확장으로 제공되는 다른 Python 디스크립터 클래스는 포함하지 않습니다. 이러한 시스템도 ORM별 상위 클래스와 구조를 활용하지만, [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 [계측하지](../glossary.md#term-instrumented) 않으며 대신 클래스에서 접근할 때 자체 기능을 제공합니다.

  버전 1.4에 추가.

***class* sqlalchemy.orm.MappedColumn**
  *상속 원본*: `sqlalchemy.orm._DataclassDefaultsDontSet`, `sqlalchemy.orm._IntrospectsAnnotations`, `sqlalchemy.orm._MapsColumns`, `sqlalchemy.orm.base._DeclarativeMapped`

  클래스에 단일 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 매핑합니다.

  [`MappedColumn`](#sqlalchemy.orm.MappedColumn "sqlalchemy.orm.MappedColumn")은 [`ColumnProperty`](#sqlalchemy.orm.ColumnProperty "sqlalchemy.orm.ColumnProperty") 클래스를 특수화한 것이며 선언형 구성을 지향합니다.

  [`MappedColumn`](#sqlalchemy.orm.MappedColumn "sqlalchemy.orm.MappedColumn") 객체를 생성하려면 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 생성자 함수를 사용하세요.

  버전 2.0에 추가.

***class* sqlalchemy.orm.MapperProperty**
  *상속 원본*: [`sqlalchemy.sql.cache_key.HasCacheKey`](../core/foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.cache_key.HasCacheKey"), `sqlalchemy.orm._DCAttributeOptions`, `sqlalchemy.orm.base._MappedAttribute`, [`sqlalchemy.orm.base.InspectionAttrInfo`](#sqlalchemy.orm.InspectionAttrInfo "sqlalchemy.orm.base.InspectionAttrInfo"), `sqlalchemy.util.langhelpers.MemoizedSlots`

  [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 매핑한 특정 클래스 어트리뷰트를 나타냅니다.

  [`MapperProperty`](#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")가 가장 흔히 나타나는 경우는, 매핑에서 [`ColumnProperty`](#sqlalchemy.orm.ColumnProperty "sqlalchemy.orm.ColumnProperty")의 인스턴스로 표현되는 매핑된 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")과, 매핑에서 [`Relationship`](#sqlalchemy.orm.Relationship "sqlalchemy.orm.Relationship")의 인스턴스로 표현되는 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")이 생성한 다른 클래스에 대한 참조입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [cascade_iterator](#sqlalchemy.orm.MapperProperty.cascade_iterator)() | 이 MapperProperty부터 시작하여 특정 ‘cascade’에 대해 주어진 인스턴스와 관련된 인스턴스를 순회합니다. |
  | [class_attribute](#sqlalchemy.orm.MapperProperty.class_attribute) | 이 [`MapperProperty`](#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")에 대응하는 클래스에 바인딩된 디스크립터를 반환합니다. |
  | [comparator](#sqlalchemy.orm.MapperProperty.comparator) | 이 매핑된 어트리뷰트를 대신하여 SQL 표현식 구성을 구현하는 [`PropComparator`](#sqlalchemy.orm.PropComparator "sqlalchemy.orm.PropComparator") 인스턴스입니다. |
  | [create_row_processor](#sqlalchemy.orm.MapperProperty.create_row_processor)() | 행 처리 함수를 생성하여 주어진 populators 리스트 집합에 추가합니다. |
  | [do_init](#sqlalchemy.orm.MapperProperty.do_init)() | 매퍼 생성 후 단계에서 서브클래스별 초기화를 수행합니다. |
  | [doc](#sqlalchemy.orm.MapperProperty.doc) | 선택적 문서 문자열 |
  | [info](#sqlalchemy.orm.MapperProperty.info) | 객체와 연관된 정보 딕셔너리이며, 사용자 정의 데이터를 이 [`InspectionAttr`](#sqlalchemy.orm.InspectionAttr "sqlalchemy.orm.InspectionAttr")과 연관시킬 수 있게 합니다. |
  | [init](#sqlalchemy.orm.MapperProperty.init)() | 모든 매퍼가 생성된 후 매퍼 간 관계를 조립하고 기타 매퍼 생성 후 초기화 단계를 수행하기 위해 호출됩니다. |
  | [instrument_class](#sqlalchemy.orm.MapperProperty.instrument_class)() | 이 MapperProperty가 관리하는 클래스 어트리뷰트의 계측을 시작하기 위해 Mapper가 프로퍼티에 호출하는 훅입니다. |
  | [is_property](#sqlalchemy.orm.MapperProperty.is_property) | InspectionAttr 인터페이스의 일부이며, 이 객체가 매퍼 프로퍼티임을 나타냅니다. |
  | [key](#sqlalchemy.orm.MapperProperty.key) | 클래스 어트리뷰트의 이름 |
  | [merge](#sqlalchemy.orm.MapperProperty.merge)() | 이 `MapperProperty`가 나타내는 어트리뷰트를 원본 객체에서 대상 객체로 병합합니다. |
  | [parent](#sqlalchemy.orm.MapperProperty.parent) | 이 프로퍼티를 관리하는 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")입니다. |
  | [path_string](#sqlalchemy.orm.MapperProperty.path_string)() | `PathRegistry` 문자열 표현에서 사용할, 이 [`MapperProperty`](#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")의 사용자용 이름을 반환합니다. |
  | [post_instrument_class](#sqlalchemy.orm.MapperProperty.post_instrument_class)() | init()가 완료된 후 발생해야 하는 계측 조정을 수행합니다. |
  | [set_parent](#sqlalchemy.orm.MapperProperty.set_parent)() | 이 MapperProperty를 참조하는 부모 매퍼를 설정합니다. |
  | [setup](#sqlalchemy.orm.MapperProperty.setup)() | SQL 문을 구성하기 위해 Query가 호출합니다. |

  ***method* [`sqlalchemy.orm.MapperProperty.`](#sqlalchemy.orm.MapperProperty)cascade_iterator(*type_: str*, *state: [InstanceState](#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")[Any]*, *dict_: _InstanceDict*, *visited_states: Set[[InstanceState](#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")[Any]]*, *halt_on: Callable[[[InstanceState](#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")[Any]], bool] | None = None*) → Iterator[[Tuple](../core/sqlelement.md#sqlalchemy.sql.expression.Tuple "sqlalchemy.sql.expression.Tuple")[object, [Mapper](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")[Any], [InstanceState](#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")[Any], _InstanceDict]]**
    이 MapperProperty부터 시작하여 특정 ‘cascade’에 대해 주어진 인스턴스와 관련된 인스턴스를 순회합니다.

    3-튜플 (instance, mapper, state)의 이터레이터를 반환합니다.

    cascade_iterator가 호출되기 전에 이 MapperProperty의 ‘cascade’ 컬렉션에서 주어진 타입을 먼저 확인한다는 점에 유의하세요.

    이 메서드는 일반적으로 Relationship에만 적용됩니다.

  ***attribute* [`sqlalchemy.orm.MapperProperty.`](#sqlalchemy.orm.MapperProperty)class_attribute**
    이 [`MapperProperty`](#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")에 대응하는 클래스에 바인딩된 디스크립터를 반환합니다.

    이는 기본적으로 `getattr()` 호출입니다:

    ```python
    return getattr(self.parent.class_, self.key)
    ```

    즉 이 [`MapperProperty`](#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")의 이름이 `addresses`이고 이것이 매핑된 클래스가 `User`이면 다음 과정이 가능합니다:

    ```python
    >>> from sqlalchemy import inspect
    >>> mapper = inspect(User)
    >>> addresses_property = mapper.attrs.addresses
    >>> addresses_property.class_attribute is User.addresses
    True
    >>> User.addresses.property is addresses_property
    True
    ```

  ***attribute* [`sqlalchemy.orm.MapperProperty.`](#sqlalchemy.orm.MapperProperty)comparator*: [PropComparator](#sqlalchemy.orm.PropComparator "sqlalchemy.orm.PropComparator")[_T]***
    이 매핑된 어트리뷰트를 대신하여 SQL 표현식 구성을 구현하는 [`PropComparator`](#sqlalchemy.orm.PropComparator "sqlalchemy.orm.PropComparator") 인스턴스입니다.

  ***method* [`sqlalchemy.orm.MapperProperty.`](#sqlalchemy.orm.MapperProperty)create_row_processor(*context: _ORMCompileState*, *query_entity: _MapperEntity*, *path: _AbstractEntityRegistry*, *mapper: [Mapper](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")[Any]*, *result: [Result](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")[Unpack[TupleAny]]*, *adapter: ORMAdapter | None*, *populators: _PopulatorDict*) → None**
    행 처리 함수를 생성하여 주어진 populators 리스트 집합에 추가합니다.

  ***method* [`sqlalchemy.orm.MapperProperty.`](#sqlalchemy.orm.MapperProperty)do_init() → None**
    매퍼 생성 후 단계에서 서브클래스별 초기화를 수행합니다.

    이는 `MapperProperty` 객체의 init() 메서드가 호출하는 템플릿 메서드입니다.

  ***attribute* [`sqlalchemy.orm.MapperProperty.`](#sqlalchemy.orm.MapperProperty)doc*: str | None***
    선택적 문서 문자열

  ***attribute* [`sqlalchemy.orm.MapperProperty.`](#sqlalchemy.orm.MapperProperty)info*: _InfoType***
    객체와 연관된 정보 딕셔너리이며, 사용자 정의 데이터를 이 [`InspectionAttr`](#sqlalchemy.orm.InspectionAttr "sqlalchemy.orm.InspectionAttr")과 연관시킬 수 있게 합니다.

    딕셔너리는 처음 접근할 때 생성됩니다. 또는 [`column_property()`](mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property"), [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship"), [`composite()`](composites.md#sqlalchemy.orm.composite "sqlalchemy.orm.composite") 함수의 생성자 인수로 지정할 수 있습니다.

    더 보기

    [`QueryableAttribute.info`](#sqlalchemy.orm.QueryableAttribute.info "sqlalchemy.orm.QueryableAttribute.info")

    [`SchemaItem.info`](../core/metadata.md#sqlalchemy.schema.SchemaItem.info "sqlalchemy.schema.SchemaItem.info")

  ***method* [`sqlalchemy.orm.MapperProperty.`](#sqlalchemy.orm.MapperProperty)init() → None**
    모든 매퍼가 생성된 후 매퍼 간 관계를 조립하고 기타 매퍼 생성 후 초기화 단계를 수행하기 위해 호출됩니다.

  ***method* [`sqlalchemy.orm.MapperProperty.`](#sqlalchemy.orm.MapperProperty)instrument_class(*mapper: [Mapper](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")[Any]*) → None**
    이 MapperProperty가 관리하는 클래스 어트리뷰트의 계측을 시작하기 위해 Mapper가 프로퍼티에 호출하는 훅입니다.

    여기서 MapperProperty는 일반적으로 InstrumentedAttribute를 설정하기 위해 attributes 모듈을 호출합니다.

    이 단계는 InstrumentedAttribute를 설정하는 두 단계 중 첫 번째이며, 매퍼 설정 과정의 초기에 호출됩니다.

    두 번째 단계는 일반적으로 post_instrument_class() 훅을 통해 StrategizedProperty에서 호출되는 init_class_attribute 단계입니다. 이 단계는 MapperProperty가 수행해야 하는 영속성 관리의 종류(예: 스칼라, 객체, 컬렉션 등)를 결정한 후 정해진 추가 상태를 InstrumentedAttribute(구체적으로는 “impl”)에 할당합니다.

  ***attribute* [`sqlalchemy.orm.MapperProperty.`](#sqlalchemy.orm.MapperProperty)is_property *= True***
    InspectionAttr 인터페이스의 일부이며, 이 객체가 매퍼 프로퍼티임을 나타냅니다.

  ***attribute* [`sqlalchemy.orm.MapperProperty.`](#sqlalchemy.orm.MapperProperty)key*: str***
    클래스 어트리뷰트의 이름

  ***method* [`sqlalchemy.orm.MapperProperty.`](#sqlalchemy.orm.MapperProperty)merge(*session: [Session](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")*, *source_state: [InstanceState](#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")[Any]*, *source_dict: _InstanceDict*, *dest_state: [InstanceState](#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")[Any]*, *dest_dict: _InstanceDict*, *load: bool*, *_recursive: Dict[Any, object]*, *_resolve_conflict_map: Dict[_IdentityKeyType[Any], object]*) → None**
    이 `MapperProperty`가 나타내는 어트리뷰트를 원본 객체에서 대상 객체로 병합합니다.

  ***attribute* [`sqlalchemy.orm.MapperProperty.`](#sqlalchemy.orm.MapperProperty)parent*: [Mapper](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")[Any]***
    이 프로퍼티를 관리하는 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")입니다.

  ***method* [`sqlalchemy.orm.MapperProperty.`](#sqlalchemy.orm.MapperProperty)path_string() → str**
    `PathRegistry` 문자열 표현에서 사용할, 이 [`MapperProperty`](#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")의 사용자용 이름을 반환합니다.

  ***method* [`sqlalchemy.orm.MapperProperty.`](#sqlalchemy.orm.MapperProperty)post_instrument_class(*mapper: [Mapper](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")[Any]*) → None**
    init()가 완료된 후 발생해야 하는 계측 조정을 수행합니다.

    주어진 Mapper는 연산을 호출하는 Mapper이며, 상속 시나리오에서는 self.parent와 같은 Mapper가 아닐 수 있습니다. 그러나 Mapper는 항상 적어도 self.parent의 하위 매퍼입니다.

    이 메서드는 일반적으로 StrategizedProperty가 사용하며, 클래스에 바인딩된 InstrumentedAttribute의 최종 설정을 수행하기 위해 이를 LoaderStrategy.init_class_attribute()에 위임합니다.

  ***method* [`sqlalchemy.orm.MapperProperty.`](#sqlalchemy.orm.MapperProperty)set_parent(*parent: [Mapper](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")[Any]*, *init: bool*) → None**
    이 MapperProperty를 참조하는 부모 매퍼를 설정합니다.

    이 메서드는 매퍼가 처음 알려질 때 추가 설정을 수행하기 위해 일부 서브클래스가 재정의합니다.

  ***method* [`sqlalchemy.orm.MapperProperty.`](#sqlalchemy.orm.MapperProperty)setup(*context: _ORMCompileState*, *query_entity: _MapperEntity*, *path: _AbstractEntityRegistry*, *adapter: ORMAdapter | None*, *kwargs: Any*) → None**
    SQL 문을 구성하기 위해 Query가 호출합니다.

    대상 매퍼와 연관된 각 MapperProperty는 쿼리 컨텍스트가 참조하는 문을 처리하며, 적절하게 열 및/또는 기준을 추가합니다.

***class* sqlalchemy.orm.MappedSQLExpression**
  *상속 원본*: [`sqlalchemy.orm.properties.ColumnProperty`](#sqlalchemy.orm.ColumnProperty "sqlalchemy.orm.properties.ColumnProperty"), `sqlalchemy.orm.base._DeclarativeMapped`

  [`ColumnProperty`](#sqlalchemy.orm.ColumnProperty "sqlalchemy.orm.ColumnProperty") 클래스의 선언형 프런트엔드입니다.

  공개 생성자는 [`column_property()`](mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property") 함수입니다.

  버전 2.0에서 변경: [`ColumnProperty`](#sqlalchemy.orm.ColumnProperty "sqlalchemy.orm.ColumnProperty")의 선언형 호환 서브클래스로 [`MappedSQLExpression`](#sqlalchemy.orm.MappedSQLExpression "sqlalchemy.orm.MappedSQLExpression")을 추가했습니다.

  더 보기

  [`MappedColumn`](#sqlalchemy.orm.MappedColumn "sqlalchemy.orm.MappedColumn")

***class* sqlalchemy.orm.InspectionAttrExtensionType**
  *상속 원본*: `enum.Enum`

  [`InspectionAttr`](#sqlalchemy.orm.InspectionAttr "sqlalchemy.orm.InspectionAttr")이 속한 확장의 종류를 나타내는 심볼입니다.

***class* sqlalchemy.orm.NotExtension**
  *상속 원본*: [`sqlalchemy.orm.base.InspectionAttrExtensionType`](#sqlalchemy.orm.InspectionAttrExtensionType "sqlalchemy.orm.base.InspectionAttrExtensionType")

  | Member Name | 설명 |
  | --- | --- |
  | [NOT_EXTENSION](#sqlalchemy.orm.NotExtension.NOT_EXTENSION) | sqlalchemy.ext의 일부가 아닌 [`InspectionAttr`](#sqlalchemy.orm.InspectionAttr "sqlalchemy.orm.InspectionAttr")을 나타내는 심볼입니다. |

  ***attribute* [`sqlalchemy.orm.NotExtension.`](#sqlalchemy.orm.NotExtension)NOT_EXTENSION *= 'not_extension'***
    sqlalchemy.ext의 일부가 아닌 [`InspectionAttr`](#sqlalchemy.orm.InspectionAttr "sqlalchemy.orm.InspectionAttr")을 나타내는 심볼입니다.

    [`InspectionAttr.extension_type`](#sqlalchemy.orm.InspectionAttr.extension_type "sqlalchemy.orm.InspectionAttr.extension_type") 어트리뷰트에 할당됩니다.

***function* sqlalchemy.orm.merge_result(*query: [Query](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")[Any]*, *iterator: [FrozenResult](../core/connections.md#sqlalchemy.engine.FrozenResult "sqlalchemy.engine.FrozenResult") | Iterable[[Sequence](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[Any]] | Iterable[object]*, *load: bool = True*) → [FrozenResult](../core/connections.md#sqlalchemy.engine.FrozenResult "sqlalchemy.engine.FrozenResult") | Iterable[Any]**
  결과를 주어진 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체의 Session에 병합합니다.

  버전 2.0부터 폐지됨: [`merge_result()`](#sqlalchemy.orm.merge_result "sqlalchemy.orm.merge_result") 함수는 SQLAlchemy 1.x 계열부터 레거시로 간주되며 2.0에서 레거시 구성 요소가 됩니다. 이 함수와 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 메서드는 [`merge_frozen_result()`](#sqlalchemy.orm.merge_frozen_result "sqlalchemy.orm.merge_frozen_result") 함수로 대체되었습니다. (SQLAlchemy 2.0에 관한 배경 설명: [SQLAlchemy 2.0 - Major Migration Guide](https://docs.sqlalchemy.org/en/21/changelog/migration_20.html#migration-20-toplevel))

  이 함수에 관한 최상위 문서는 [`Query.merge_result()`](queryguide/query.md#sqlalchemy.orm.Query.merge_result "sqlalchemy.orm.Query.merge_result")를 참고하세요.

***function* sqlalchemy.orm.merge_frozen_result(*session*, *statement*, *frozen_result*, *load=True*)**
  [`FrozenResult`](../core/connections.md#sqlalchemy.engine.FrozenResult "sqlalchemy.engine.FrozenResult")를 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 다시 병합하여 [영속(persistent)](../glossary.md#term-persistent) 객체가 있는 새 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 반환합니다.

  예제는 [문 다시 실행하기](session_events.md#do-orm-execute-re-executing) 절을 참고하세요.

  더 보기

  [문 다시 실행하기](session_events.md#do-orm-execute-re-executing)

  [`Result.freeze()`](../core/connections.md#sqlalchemy.engine.Result.freeze "sqlalchemy.engine.Result.freeze")

  [`FrozenResult`](../core/connections.md#sqlalchemy.engine.FrozenResult "sqlalchemy.engine.FrozenResult")

***class* sqlalchemy.orm.PropComparator**
  *상속 원본*: `sqlalchemy.orm.base.SQLORMOperations`, `typing.Generic`, [`sqlalchemy.sql.expression.ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")

  ORM 매핑된 어트리뷰트에 대한 SQL 연산을 정의합니다.

  SQLAlchemy는 Core 수준과 ORM 수준 모두에서 연산자를 재정의할 수 있게 합니다. [`PropComparator`](#sqlalchemy.orm.PropComparator "sqlalchemy.orm.PropComparator")는 [`ColumnProperty`](#sqlalchemy.orm.ColumnProperty "sqlalchemy.orm.ColumnProperty"), [`Relationship`](#sqlalchemy.orm.Relationship "sqlalchemy.orm.Relationship"), [`Composite`](#sqlalchemy.orm.Composite "sqlalchemy.orm.Composite")의 연산을 포함한 ORM 수준 연산에 대한 연산자 재정의의 기본 클래스입니다.

  [`PropComparator`](#sqlalchemy.orm.PropComparator "sqlalchemy.orm.PropComparator")의 사용자 정의 서브클래스를 생성할 수 있습니다. `ColumnOperators.__eq__()`, `ColumnOperators.__lt__()`, `ColumnOperators.__add__()`와 같은 내장 Python 비교 및 수학 연산자 메서드를 재정의하여 새 연산자 동작을 제공할 수 있습니다. 사용자 정의 [`PropComparator`](#sqlalchemy.orm.PropComparator "sqlalchemy.orm.PropComparator")는 `comparator_factory` 인수를 통해 [`MapperProperty`](#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty") 인스턴스에 전달됩니다. 각 경우에 [`PropComparator`](#sqlalchemy.orm.PropComparator "sqlalchemy.orm.PropComparator")의 적절한 서브클래스를 사용해야 합니다:

  ```python
  # definition of custom PropComparator subclasses

  from sqlalchemy.orm.properties import (
      ColumnProperty,
      Composite,
      Relationship,
  )

  class MyColumnComparator(ColumnProperty.Comparator):
      def __eq__(self, other):
          return self.__clause_element__() == other

  class MyRelationshipComparator(Relationship.Comparator):
      def any(self, expression):
          "define the 'any' operation"
          # ...

  class MyCompositeComparator(Composite.Comparator):
      def __gt__(self, other):
          "redefine the 'greater than' operation"

          return sql.and_(
              *[
                  a > b
                  for a, b in zip(
                      self.__clause_element__().clauses,
                      other.__composite_values__(),
                  )
              ]
          )

  # application of custom PropComparator subclasses

  from sqlalchemy.orm import column_property, relationship, composite
  from sqlalchemy import Column, String

  class SomeMappedClass(Base):
      some_column = column_property(
          Column("some_column", String),
          comparator_factory=MyColumnComparator,
      )

      some_relationship = relationship(
          SomeOtherClass, comparator_factory=MyRelationshipComparator
      )

      some_composite = composite(
          Column("a", String),
          Column("b", String),
          comparator_factory=MyCompositeComparator,
      )
  ```

  열 수준 연산자 재정의의 경우 보통 [`TypeEngine.comparator_factory`](../core/type_api.md#sqlalchemy.types.TypeEngine.comparator_factory "sqlalchemy.types.TypeEngine.comparator_factory") 어트리뷰트를 사용하여 Core 수준에서 연산자를 정의하는 것이 더 간단하다는 점에 유의하세요. 자세한 내용은 [연산자 재정의하기와 새로 만들기](../core/custom_types.md#types-operators)를 참고하세요.

  더 보기

  [`Comparator`](#sqlalchemy.orm.ColumnProperty.Comparator "sqlalchemy.orm.ColumnProperty.Comparator")

  `Comparator`

  `Comparator`

  [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")

  [연산자 재정의하기와 새로 만들기](../core/custom_types.md#types-operators)

  [`TypeEngine.comparator_factory`](../core/type_api.md#sqlalchemy.types.TypeEngine.comparator_factory "sqlalchemy.types.TypeEngine.comparator_factory")

  | Member Name | 설명 |
  | --- | --- |
  | [__eq__](#sqlalchemy.orm.PropComparator.__eq__)() | `==` 연산자를 구현합니다. |
  | [__le__](#sqlalchemy.orm.PropComparator.__le__)() | `<=` 연산자를 구현합니다. |
  | [__lt__](#sqlalchemy.orm.PropComparator.__lt__)() | `<` 연산자를 구현합니다. |
  | [__ne__](#sqlalchemy.orm.PropComparator.__ne__)() | `!=` 연산자를 구현합니다. |
  | [adapt_to_entity](#sqlalchemy.orm.PropComparator.adapt_to_entity)() | 대응하는 표현식을 생성하기 위해 주어진 [`AliasedInsp`](queryguide/api.md#sqlalchemy.orm.util.AliasedInsp "sqlalchemy.orm.util.AliasedInsp")를 사용할 이 PropComparator의 복사본을 반환합니다. |
  | [adapter](#sqlalchemy.orm.PropComparator.adapter) | 이 비교자의 별칭 버전에 맞게 열 표현식을 조정하는 콜러블을 생성합니다. |
  | [all_](#sqlalchemy.orm.PropComparator.all_)() | 부모 객체에 대한 [`all_()`](../core/sqlelement.md#sqlalchemy.sql.expression.all_ "sqlalchemy.sql.expression.all_") 절을 만듭니다. |
  | [and_](#sqlalchemy.orm.PropComparator.and_)() | 이 관계 어트리뷰트가 나타내는 ON 절에 추가 기준을 더합니다. |
  | [any](#sqlalchemy.orm.PropComparator.any)() | 이 요소가 주어진 기준을 충족하는 멤버를 참조하면 참을 나타내는 SQL 표현식을 반환합니다. |
  | [any_](#sqlalchemy.orm.PropComparator.any_)() | 부모 객체에 대한 [`any_()`](../core/sqlelement.md#sqlalchemy.sql.expression.any_ "sqlalchemy.sql.expression.any_") 절을 만듭니다. |
  | [asc](#sqlalchemy.orm.PropComparator.asc)() | 부모 객체에 대한 [`asc()`](../core/sqlelement.md#sqlalchemy.sql.expression.asc "sqlalchemy.sql.expression.asc") 절을 만듭니다. |
  | [between](#sqlalchemy.orm.PropComparator.between)() | 주어진 하한과 상한 범위로 부모 객체에 대한 [`between()`](../core/sqlelement.md#sqlalchemy.sql.expression.between "sqlalchemy.sql.expression.between") 절을 만듭니다. |
  | [bitwise_and](#sqlalchemy.orm.PropComparator.bitwise_and)() | 보통 `&` 연산자를 통해 비트 AND 연산을 만듭니다. |
  | [bitwise_lshift](#sqlalchemy.orm.PropComparator.bitwise_lshift)() | 보통 `<<` 연산자를 통해 비트 LSHIFT 연산을 만듭니다. |
  | [bitwise_not](#sqlalchemy.orm.PropComparator.bitwise_not)() | 보통 `~` 연산자를 통해 비트 NOT 연산을 만듭니다. |
  | [bitwise_or](#sqlalchemy.orm.PropComparator.bitwise_or)() | 보통 `|` 연산자를 통해 비트 OR 연산을 만듭니다. |
  | [bitwise_rshift](#sqlalchemy.orm.PropComparator.bitwise_rshift)() | 보통 `>>` 연산자를 통해 비트 RSHIFT 연산을 만듭니다. |
  | [bitwise_xor](#sqlalchemy.orm.PropComparator.bitwise_xor)() | 보통 `^` 연산자, 또는 PostgreSQL의 경우 `#`를 통해 비트 XOR 연산을 만듭니다. |
  | [bool_op](#sqlalchemy.orm.PropComparator.bool_op)() | 사용자 정의 불리언 연산자를 반환합니다. |
  | [collate](#sqlalchemy.orm.PropComparator.collate)() | 주어진 콜레이션 문자열로 부모 객체에 대한 [`collate()`](../core/sqlelement.md#sqlalchemy.sql.expression.collate "sqlalchemy.sql.expression.collate") 절을 만듭니다. |
  | [concat](#sqlalchemy.orm.PropComparator.concat)() | ‘concat’ 연산자를 구현합니다. |
  | [contains](#sqlalchemy.orm.PropComparator.contains)() | ‘contains’ 연산자를 구현합니다. |
  | [desc](#sqlalchemy.orm.PropComparator.desc)() | 부모 객체에 대한 [`desc()`](../core/sqlelement.md#sqlalchemy.sql.expression.desc "sqlalchemy.sql.expression.desc") 절을 만듭니다. |
  | [distinct](#sqlalchemy.orm.PropComparator.distinct)() | 부모 객체에 대한 [`distinct()`](../core/sqlelement.md#sqlalchemy.sql.expression.distinct "sqlalchemy.sql.expression.distinct") 절을 만듭니다. |
  | [endswith](#sqlalchemy.orm.PropComparator.endswith)() | ‘endswith’ 연산자를 구현합니다. |
  | [has](#sqlalchemy.orm.PropComparator.has)() | 이 요소가 주어진 기준을 충족하는 멤버를 참조하면 참을 나타내는 SQL 표현식을 반환합니다. |
  | [icontains](#sqlalchemy.orm.PropComparator.icontains)() | `icontains` 연산자, 예를 들어 [`ColumnOperators.contains()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")의 대소문자를 구분하지 않는 버전을 구현합니다. |
  | [iendswith](#sqlalchemy.orm.PropComparator.iendswith)() | `iendswith` 연산자, 예를 들어 [`ColumnOperators.endswith()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith")의 대소문자를 구분하지 않는 버전을 구현합니다. |
  | [ilike](#sqlalchemy.orm.PropComparator.ilike)() | `ilike` 연산자, 예를 들어 대소문자를 구분하지 않는 LIKE를 구현합니다. |
  | [in_](#sqlalchemy.orm.PropComparator.in_)() | `in` 연산자를 구현합니다. |
  | [is_](#sqlalchemy.orm.PropComparator.is_)() | `IS` 연산자를 구현합니다. |
  | [is_distinct_from](#sqlalchemy.orm.PropComparator.is_distinct_from)() | `IS DISTINCT FROM` 연산자를 구현합니다. |
  | [is_not](#sqlalchemy.orm.PropComparator.is_not)() | `IS NOT` 연산자를 구현합니다. |
  | [is_not_distinct_from](#sqlalchemy.orm.PropComparator.is_not_distinct_from)() | `IS NOT DISTINCT FROM` 연산자를 구현합니다. |
  | [isnot](#sqlalchemy.orm.PropComparator.isnot)() | `IS NOT` 연산자를 구현합니다. |
  | [isnot_distinct_from](#sqlalchemy.orm.PropComparator.isnot_distinct_from)() | `IS NOT DISTINCT FROM` 연산자를 구현합니다. |
  | [istartswith](#sqlalchemy.orm.PropComparator.istartswith)() | `istartswith` 연산자, 예를 들어 [`ColumnOperators.startswith()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith")의 대소문자를 구분하지 않는 버전을 구현합니다. |
  | [like](#sqlalchemy.orm.PropComparator.like)() | `like` 연산자를 구현합니다. |
  | [match](#sqlalchemy.orm.PropComparator.match)() | 데이터베이스별 ‘match’ 연산자를 구현합니다. |
  | [not_ilike](#sqlalchemy.orm.PropComparator.not_ilike)() | `NOT ILIKE` 연산자를 구현합니다. |
  | [not_in](#sqlalchemy.orm.PropComparator.not_in)() | `NOT IN` 연산자를 구현합니다. |
  | [not_like](#sqlalchemy.orm.PropComparator.not_like)() | `NOT LIKE` 연산자를 구현합니다. |
  | [notilike](#sqlalchemy.orm.PropComparator.notilike)() | `NOT ILIKE` 연산자를 구현합니다. |
  | [notin_](#sqlalchemy.orm.PropComparator.notin_)() | `NOT IN` 연산자를 구현합니다. |
  | [notlike](#sqlalchemy.orm.PropComparator.notlike)() | `NOT LIKE` 연산자를 구현합니다. |
  | [nulls_first](#sqlalchemy.orm.PropComparator.nulls_first)() | 부모 객체에 대한 [`nulls_first()`](../core/sqlelement.md#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first") 절을 만듭니다. |
  | [nulls_last](#sqlalchemy.orm.PropComparator.nulls_last)() | 부모 객체에 대한 [`nulls_last()`](../core/sqlelement.md#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last") 절을 만듭니다. |
  | [nullsfirst](#sqlalchemy.orm.PropComparator.nullsfirst)() | 부모 객체에 대한 [`nulls_first()`](../core/sqlelement.md#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first") 절을 만듭니다. |
  | [nullslast](#sqlalchemy.orm.PropComparator.nullslast)() | 부모 객체에 대한 [`nulls_last()`](../core/sqlelement.md#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last") 절을 만듭니다. |
  | [of_type](#sqlalchemy.orm.PropComparator.of_type)() | 이 객체를 다형적 서브클래스, [`with_polymorphic()`](queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 구성 요소 또는 [`aliased()`](queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소를 기준으로 재정의합니다. |
  | [op](#sqlalchemy.orm.PropComparator.op)() | 제네릭 연산자 함수를 만듭니다. |
  | [operate](#sqlalchemy.orm.PropComparator.operate)() | 인수에 대해 연산합니다. |
  | [property](#sqlalchemy.orm.PropComparator.property) | 이 [`PropComparator`](#sqlalchemy.orm.PropComparator "sqlalchemy.orm.PropComparator")와 연관된 [`MapperProperty`](#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")를 반환합니다. |
  | [regexp_match](#sqlalchemy.orm.PropComparator.regexp_match)() | 데이터베이스별 ‘regexp match’ 연산자를 구현합니다. |
  | [regexp_replace](#sqlalchemy.orm.PropComparator.regexp_replace)() | 데이터베이스별 ‘regexp replace’ 연산자를 구현합니다. |
  | [reverse_operate](#sqlalchemy.orm.PropComparator.reverse_operate)() | 인수에 대해 역방향으로 연산합니다. |
  | [startswith](#sqlalchemy.orm.PropComparator.startswith)() | `startswith` 연산자를 구현합니다. |
  | [timetuple](#sqlalchemy.orm.PropComparator.timetuple) | datetime 객체를 좌변(LHS)에서 비교할 수 있게 하는 임시방편입니다. |

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)__eq__(*other: Any*) → [ColumnOperators](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 `sqlalchemy.sql.expression.ColumnOperators.__eq__` 메서드

    `==` 연산자를 구현합니다.

    열 컨텍스트에서 절 `a = b`를 만듭니다. 대상이 `None`이면 `a IS NULL`을 만듭니다.

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)__le__(*other: Any*) → [ColumnOperators](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 `sqlalchemy.sql.expression.ColumnOperators.__le__` 메서드

    `<=` 연산자를 구현합니다.

    열 컨텍스트에서 절 `a <= b`를 만듭니다.

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)__lt__(*other: Any*) → [ColumnOperators](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 `sqlalchemy.sql.expression.ColumnOperators.__lt__` 메서드

    `<` 연산자를 구현합니다.

    열 컨텍스트에서 절 `a < b`를 만듭니다.

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)__ne__(*other: Any*) → [ColumnOperators](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 `sqlalchemy.sql.expression.ColumnOperators.__ne__` 메서드

    `!=` 연산자를 구현합니다.

    열 컨텍스트에서 절 `a != b`를 만듭니다. 대상이 `None`이면 `a IS NOT NULL`을 만듭니다.

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)adapt_to_entity(*adapt_to_entity: [AliasedInsp](queryguide/api.md#sqlalchemy.orm.util.AliasedInsp "sqlalchemy.orm.util.AliasedInsp")[Any]*) → [PropComparator](#sqlalchemy.orm.PropComparator "sqlalchemy.orm.PropComparator")[_T_co]**
    대응하는 표현식을 생성하기 위해 주어진 [`AliasedInsp`](queryguide/api.md#sqlalchemy.orm.util.AliasedInsp "sqlalchemy.orm.util.AliasedInsp")를 사용할 이 PropComparator의 복사본을 반환합니다.

  ***attribute* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)adapter**
    이 비교자의 별칭 버전에 맞게 열 표현식을 조정하는 콜러블을 생성합니다.

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)all_() → [ColumnOperators](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.all_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.all_ "sqlalchemy.sql.expression.ColumnOperators.all_") 메서드

    부모 객체에 대한 [`all_()`](../core/sqlelement.md#sqlalchemy.sql.expression.all_ "sqlalchemy.sql.expression.all_") 절을 만듭니다.

    예제는 [`all_()`](../core/sqlelement.md#sqlalchemy.sql.expression.all_ "sqlalchemy.sql.expression.all_")의 문서를 참고하세요.

    참고

    최신 [`ColumnOperators.all_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.all_ "sqlalchemy.sql.expression.ColumnOperators.all_") 메서드를 이 메서드의 **레거시** 버전인 [`Comparator.all()`](../core/type_basics.md#sqlalchemy.types.ARRAY.Comparator.all "sqlalchemy.types.ARRAY.Comparator.all") 메서드와 혼동하지 않도록 주의하세요. 후자는 [`ARRAY`](../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 전용이며 다른 호출 방식을 사용합니다.

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)and_(criteria: _ColumnExpressionArgument[bool]*) → [PropComparator](#sqlalchemy.orm.PropComparator "sqlalchemy.orm.PropComparator")[bool]**
    이 관계 어트리뷰트가 나타내는 ON 절에 추가 기준을 더합니다.

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(User).join(
        User.addresses.and_(Address.email_address != "foo")
    )

    stmt = select(User).options(
        joinedload(User.addresses.and_(Address.email_address != "foo"))
    )
    ```

    버전 1.4에 추가.

    더 보기

    [관계를 사용자 정의 ON 기준과 결합하기](queryguide/select.md#orm-queryguide-join-on-augmented)

    [로더 옵션에 기준 추가하기](queryguide/relationships.md#loader-option-criteria)

    [`with_loader_criteria()`](queryguide/api.md#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria")

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)any(*criterion: _ColumnExpressionArgument[bool] | None = None*, *kwargs: Any*) → [ColumnElement](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[bool]**
    이 요소가 주어진 기준을 충족하는 멤버를 참조하면 참을 나타내는 SQL 표현식을 반환합니다.

    `any()`의 일반적인 구현은 `Comparator.any()`입니다.

    **매개변수:**
      - **criterion** – 멤버 클래스의 테이블 또는 어트리뷰트에 대해 작성된 선택적 ClauseElement입니다.
      - ****kwargs** – 대응하는 값과 동등성으로 비교될 멤버 클래스 어트리뷰트 이름에 대응하는 키/값 쌍입니다.

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)any_() → [ColumnOperators](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.any_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.any_ "sqlalchemy.sql.expression.ColumnOperators.any_") 메서드

    부모 객체에 대한 [`any_()`](../core/sqlelement.md#sqlalchemy.sql.expression.any_ "sqlalchemy.sql.expression.any_") 절을 만듭니다.

    예제는 [`any_()`](../core/sqlelement.md#sqlalchemy.sql.expression.any_ "sqlalchemy.sql.expression.any_")의 문서를 참고하세요.

    참고

    최신 [`ColumnOperators.any_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.any_ "sqlalchemy.sql.expression.ColumnOperators.any_") 메서드를 이 메서드의 **레거시** 버전인 [`Comparator.any()`](../core/type_basics.md#sqlalchemy.types.ARRAY.Comparator.any "sqlalchemy.types.ARRAY.Comparator.any") 메서드와 혼동하지 않도록 주의하세요. 후자는 [`ARRAY`](../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 전용이며 다른 호출 방식을 사용합니다.

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)asc() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.asc()` 메서드

    부모 객체에 대한 [`asc()`](../core/sqlelement.md#sqlalchemy.sql.expression.asc "sqlalchemy.sql.expression.asc") 절을 만듭니다.

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)between(*cleft: Any*, *cright: Any*, *symmetric: bool = False*) → [ColumnOperators](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.between()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.between "sqlalchemy.sql.expression.ColumnOperators.between") 메서드

    주어진 하한과 상한 범위로 부모 객체에 대한 [`between()`](../core/sqlelement.md#sqlalchemy.sql.expression.between "sqlalchemy.sql.expression.between") 절을 만듭니다.

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)bitwise_and(*other: Any*) → [ColumnOperators](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.bitwise_and()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_and "sqlalchemy.sql.expression.ColumnOperators.bitwise_and") 메서드

    보통 `&` 연산자를 통해 비트 AND 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](../core/operators.md#operators-bitwise)

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)bitwise_lshift(*other: Any*) → [ColumnOperators](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.bitwise_lshift()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_lshift "sqlalchemy.sql.expression.ColumnOperators.bitwise_lshift") 메서드

    보통 `<<` 연산자를 통해 비트 LSHIFT 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](../core/operators.md#operators-bitwise)

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)bitwise_not() → [ColumnOperators](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.bitwise_not()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_not "sqlalchemy.sql.expression.ColumnOperators.bitwise_not") 메서드

    보통 `~` 연산자를 통해 비트 NOT 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](../core/operators.md#operators-bitwise)

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)bitwise_or(*other: Any*) → [ColumnOperators](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.bitwise_or()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_or "sqlalchemy.sql.expression.ColumnOperators.bitwise_or") 메서드

    보통 `|` 연산자를 통해 비트 OR 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](../core/operators.md#operators-bitwise)

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)bitwise_rshift(*other: Any*) → [ColumnOperators](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.bitwise_rshift()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_rshift "sqlalchemy.sql.expression.ColumnOperators.bitwise_rshift") 메서드

    보통 `>>` 연산자를 통해 비트 RSHIFT 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](../core/operators.md#operators-bitwise)

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)bitwise_xor(*other: Any*) → [ColumnOperators](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.bitwise_xor()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_xor "sqlalchemy.sql.expression.ColumnOperators.bitwise_xor") 메서드

    보통 `^` 연산자, 또는 PostgreSQL의 경우 `#`를 통해 비트 XOR 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](../core/operators.md#operators-bitwise)

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)bool_op(*opstring: str*, *precedence: int = 0*, *python_impl: Callable[[...], Any] | None = None*) → Callable[[Any], [Operators](../core/sqlelement.md#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.operators.Operators")]**
    *상속 원본*: [`Operators`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.expression.Operators")의 [`Operators.bool_op()`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.bool_op "sqlalchemy.sql.expression.Operators.bool_op") 메서드

    사용자 정의 불리언 연산자를 반환합니다.

    이 메서드는 [`Operators.op()`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op")를 호출하면서 [`Operators.op.is_comparison`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op.params.is_comparison "sqlalchemy.sql.expression.Operators.op") 플래그를 True로 전달하는 것의 줄임 표현입니다. [`Operators.bool_op()`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.bool_op "sqlalchemy.sql.expression.Operators.bool_op")를 사용하는 주요 이점은 열 구성 요소를 사용할 때 반환되는 표현식의 “불리언” 성격이 [**PEP 484**](https://peps.python.org/pep-0484/) 목적으로도 존재한다는 것입니다.

    더 보기

    [`Operators.op()`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op")

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)collate(*collation: str*, *collation_schema: str | None = None*) → [ColumnOperators](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.collate()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.collate "sqlalchemy.sql.expression.ColumnOperators.collate") 메서드

    주어진 콜레이션 문자열로 부모 객체에 대한 [`collate()`](../core/sqlelement.md#sqlalchemy.sql.expression.collate "sqlalchemy.sql.expression.collate") 절을 만듭니다.

    **매개변수:**
      - **collation** – 콜레이션의 이름입니다.
      - **collation_schema** –

        선택 사항이며, 콜레이션이 정의된 스키마의 이름입니다. 스키마로 한정된 콜레이션을 지원하는 데이터베이스 백엔드(현재 PostgreSQL)와 함께 사용합니다.

        버전 2.1에 추가.

    더 보기

    [`collate()`](../core/sqlelement.md#sqlalchemy.sql.expression.collate "sqlalchemy.sql.expression.collate")

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)concat(*other: Any*) → [ColumnOperators](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.concat()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.concat "sqlalchemy.sql.expression.ColumnOperators.concat") 메서드

    ‘concat’ 연산자를 구현합니다.

    열 컨텍스트에서 절 `a || b`를 만들거나, MySQL에서는 `concat()` 연산자를 사용합니다.

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)contains(*other: Any*, *kw: Any*) → [ColumnOperators](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.contains()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains") 메서드

    ‘contains’ 연산자를 구현합니다.

    문자열 값의 중간 부분과 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    column LIKE '%' || <other> || '%'
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.contains("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.contains.autoescape`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.contains") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.contains.escape`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains.params.escape "sqlalchemy.sql.expression.ColumnOperators.contains") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.contains.autoescape`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.contains") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.contains("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        somecolumn LIKE '%' || :param || '%' ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.contains("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        somecolumn LIKE '%' || :param || '%' ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.contains.autoescape`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.contains")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.contains("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.startswith()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith")

    [`ColumnOperators.endswith()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith")

    [`ColumnOperators.like()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)desc() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.desc()` 메서드

    부모 객체에 대한 [`desc()`](../core/sqlelement.md#sqlalchemy.sql.expression.desc "sqlalchemy.sql.expression.desc") 절을 만듭니다.

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)distinct() → [ColumnOperators](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.distinct()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.distinct "sqlalchemy.sql.expression.ColumnOperators.distinct") 메서드

    부모 객체에 대한 [`distinct()`](../core/sqlelement.md#sqlalchemy.sql.expression.distinct "sqlalchemy.sql.expression.distinct") 절을 만듭니다.

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)endswith(*other: Any*, *escape: str | None = None*, *autoescape: bool = False*) → [ColumnOperators](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.endswith()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith") 메서드

    ‘endswith’ 연산자를 구현합니다.

    문자열 값의 끝부분과 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    column LIKE '%' || <other>
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.endswith("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.endswith.autoescape`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.endswith") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.endswith.escape`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith.params.escape "sqlalchemy.sql.expression.ColumnOperators.endswith") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.endswith.autoescape`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.endswith") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.endswith("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        somecolumn LIKE '%' || :param ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.endswith("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        somecolumn LIKE '%' || :param ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.endswith.autoescape`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.endswith")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.endswith("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.startswith()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith")

    [`ColumnOperators.contains()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")

    [`ColumnOperators.like()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)has(*criterion: _ColumnExpressionArgument[bool] | None = None*, *kwargs: Any*) → [ColumnElement](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[bool]**
    이 요소가 주어진 기준을 충족하는 멤버를 참조하면 참을 나타내는 SQL 표현식을 반환합니다.

    `has()`의 일반적인 구현은 `Comparator.has()`입니다.

    **매개변수:**
      - **criterion** – 멤버 클래스의 테이블 또는 어트리뷰트에 대해 작성된 선택적 ClauseElement입니다.
      - ****kwargs** – 대응하는 값과 동등성으로 비교될 멤버 클래스 어트리뷰트 이름에 대응하는 키/값 쌍입니다.

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)icontains(*other: Any*, *kw: Any*) → [ColumnOperators](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.icontains()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.icontains "sqlalchemy.sql.expression.ColumnOperators.icontains") 메서드

    `icontains` 연산자, 예를 들어 [`ColumnOperators.contains()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")의 대소문자를 구분하지 않는 버전을 구현합니다.

    문자열 값의 중간 부분과 대소문자를 구분하지 않고 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    lower(column) LIKE '%' || lower(<other>) || '%'
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.icontains("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.icontains.autoescape`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.icontains.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.icontains") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.icontains.escape`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.icontains.params.escape "sqlalchemy.sql.expression.ColumnOperators.icontains") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.icontains.autoescape`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.icontains.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.icontains") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.icontains("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE '%' || lower(:param) || '%' ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.icontains("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE '%' || lower(:param) || '%' ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.contains.autoescape`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.contains")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.icontains("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.contains()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)iendswith(*other: Any*, *escape: str | None = None*, *autoescape: bool = False*) → [ColumnOperators](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.iendswith()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.iendswith "sqlalchemy.sql.expression.ColumnOperators.iendswith") 메서드

    `iendswith` 연산자, 예를 들어 [`ColumnOperators.endswith()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith")의 대소문자를 구분하지 않는 버전을 구현합니다.

    문자열 값의 끝부분과 대소문자를 구분하지 않고 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    lower(column) LIKE '%' || lower(<other>)
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.iendswith("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.iendswith.autoescape`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.iendswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.iendswith") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.iendswith.escape`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.iendswith.params.escape "sqlalchemy.sql.expression.ColumnOperators.iendswith") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.iendswith.autoescape`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.iendswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.iendswith") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.iendswith("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE '%' || lower(:param) ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.iendswith("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE '%' || lower(:param) ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.iendswith.autoescape`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.iendswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.iendswith")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.endswith("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.endswith()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith")

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)ilike(*other: Any*, *escape: str | None = None*) → [ColumnOperators](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.ilike()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike") 메서드

    `ilike` 연산자, 예를 들어 대소문자를 구분하지 않는 LIKE를 구현합니다.

    열 컨텍스트에서 다음 형식의 표현식을 만듭니다.

    ```sql
    lower(a) LIKE lower(other)
    ```

    또는 ILIKE 연산자를 지원하는 백엔드에서는 다음과 같습니다.

    ```sql
    a ILIKE other
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.ilike("%foobar%"))
    ```

    **매개변수:**
      - **other** – 비교할 표현식입니다
      - **escape** –

        선택적 이스케이프 문자로, `ESCAPE` 키워드를 렌더링합니다. 예를 들면 다음과 같습니다:

        ```python
        somecolumn.ilike("foo/%bar", escape="/")
        ```

    더 보기

    [`ColumnOperators.like()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)in_(*other: Any*) → [ColumnOperators](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.in_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_") 메서드

    `in` 연산자를 구현합니다.

    열 컨텍스트에서 절 `column IN <other>`를 만듭니다.

    주어지는 매개변수 `other`는 다음 중 하나일 수 있습니다.

    - 리터럴 값의 리스트. 예를 들면 다음과 같습니다:

      ```python
      stmt.where(column.in_([1, 2, 3]))
      ```

      이 호출 형식에서 항목 리스트는 주어진 리스트와 길이가 같은 바인딩 매개변수 집합으로 변환됩니다.

      ```sql
      WHERE COL IN (?, ?, ?)
      ```
    - 비교 대상이 여러 표현식을 담은 [`tuple_()`](../core/sqlelement.md#sqlalchemy.sql.expression.tuple_ "sqlalchemy.sql.expression.tuple_")이면 튜플의 리스트를 제공할 수 있습니다:

      ```python
      from sqlalchemy import tuple_

      stmt.where(tuple_(col1, col2).in_([(1, 10), (2, 20), (3, 30)]))
      ```
    - 빈 리스트. 예를 들면 다음과 같습니다:

      ```python
      stmt.where(column.in_([]))
      ```

      이 호출 형식에서 표현식은 “빈 집합” 표현식을 렌더링합니다. 이 표현식은 개별 백엔드에 맞추어져 있으며, 일반적으로 서브쿼리로서 빈 SELECT 문을 얻으려고 합니다. 예를 들어 SQLite에서 표현식은 다음과 같습니다.

      ```sql
      WHERE col IN (SELECT 1 FROM (SELECT 1) WHERE 1!=1)
      ```

      버전 1.4에서 변경: 빈 IN 표현식은 이제 모든 경우에 실행 시점에 생성되는 SELECT 서브쿼리를 사용합니다.
    - [`bindparam.expanding`](../core/sqlelement.md#sqlalchemy.sql.expression.bindparam.params.expanding "sqlalchemy.sql.expression.bindparam") 플래그를 포함하는 경우 [`bindparam()`](../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 같은 바인딩 매개변수를 사용할 수 있습니다:

      ```python
      stmt.where(column.in_(bindparam("value", expanding=True)))
      ```

      이 호출 형식에서 표현식은 다음과 같은 모습의 특수한 비 SQL 자리 표시자 표현식을 렌더링합니다.

      ```sql
      WHERE COL IN ([EXPANDING_value])
      ```

      이 자리 표시자 표현식은 문 실행 시점에 가로채어져, 앞에서 보인 가변 개수의 바인딩 매개변수 형식으로 변환됩니다. 문을 다음과 같이 실행하면:

      ```python
      connection.execute(stmt, {"value": [1, 2, 3]})
      ```

      데이터베이스에는 각 값에 대해 바인딩 매개변수가 전달됩니다.

      ```sql
      WHERE COL IN (?, ?, ?)
      ```

      빈 리스트를 전달하면 사용 중인 데이터베이스에 맞는 특수한 “빈 리스트” 표현식이 렌더링됩니다. SQLite에서는 다음과 같습니다.

      ```sql
      WHERE COL IN (SELECT 1 FROM (SELECT 1) WHERE 1!=1)
      ```
    - [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소. 보통 상관 스칼라 select입니다:

      ```python
      stmt.where(
          column.in_(select(othertable.c.y).where(table.c.x == othertable.c.x))
      )
      ```

      이 호출 형식에서 [`ColumnOperators.in_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")은 주어진 그대로 렌더링됩니다.

      ```sql
      WHERE COL IN (SELECT othertable.y
      FROM othertable WHERE othertable.x = table.x)
      ```

    **매개변수:**
      **other** – 리터럴의 리스트, [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소, 또는 True로 설정된 [`bindparam.expanding`](../core/sqlelement.md#sqlalchemy.sql.expression.bindparam.params.expanding "sqlalchemy.sql.expression.bindparam") 플래그를 포함하는 [`bindparam()`](../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 구성 요소입니다.

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)is_(*other: Any*) → [ColumnOperators](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.is_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_ "sqlalchemy.sql.expression.ColumnOperators.is_") 메서드

    `IS` 연산자를 구현합니다.

    보통 `IS`는 `NULL`로 해석되는 `None` 값과 비교할 때 자동으로 생성됩니다. 그러나 특정 플랫폼에서 불리언 값과 비교하는 경우에는 `IS`를 명시적으로 사용하는 것이 바람직할 수 있습니다.

    더 보기

    [`ColumnOperators.is_not()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_not "sqlalchemy.sql.expression.ColumnOperators.is_not")

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)is_distinct_from(*other: Any*) → [ColumnOperators](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.is_distinct_from()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_distinct_from "sqlalchemy.sql.expression.ColumnOperators.is_distinct_from") 메서드

    `IS DISTINCT FROM` 연산자를 구현합니다.

    대부분의 플랫폼에서 “a IS DISTINCT FROM b”를 렌더링하며, SQLite 같은 일부 플랫폼에서는 “a IS NOT b”를 렌더링할 수 있습니다.

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)is_not(*other: Any*) → [ColumnOperators](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.is_not()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_not "sqlalchemy.sql.expression.ColumnOperators.is_not") 메서드

    `IS NOT` 연산자를 구현합니다.

    보통 `IS NOT`은 `NULL`로 해석되는 `None` 값과 비교할 때 자동으로 생성됩니다. 그러나 특정 플랫폼에서 불리언 값과 비교하는 경우에는 `IS NOT`을 명시적으로 사용하는 것이 바람직할 수 있습니다.

    버전 1.4에서 변경: `is_not()` 연산자는 이전 릴리스의 `isnot()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.is_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_ "sqlalchemy.sql.expression.ColumnOperators.is_")

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)is_not_distinct_from(*other: Any*) → [ColumnOperators](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.is_not_distinct_from()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_not_distinct_from "sqlalchemy.sql.expression.ColumnOperators.is_not_distinct_from") 메서드

    `IS NOT DISTINCT FROM` 연산자를 구현합니다.

    대부분의 플랫폼에서 “a IS NOT DISTINCT FROM b”를 렌더링하며, SQLite 같은 일부 플랫폼에서는 “a IS b”를 렌더링할 수 있습니다.

    버전 1.4에서 변경: `is_not_distinct_from()` 연산자는 이전 릴리스의 `isnot_distinct_from()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)isnot(*other: Any*) → [ColumnOperators](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.isnot()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.isnot "sqlalchemy.sql.expression.ColumnOperators.isnot") 메서드

    `IS NOT` 연산자를 구현합니다.

    보통 `IS NOT`은 `NULL`로 해석되는 `None` 값과 비교할 때 자동으로 생성됩니다. 그러나 특정 플랫폼에서 불리언 값과 비교하는 경우에는 `IS NOT`을 명시적으로 사용하는 것이 바람직할 수 있습니다.

    버전 1.4에서 변경: `is_not()` 연산자는 이전 릴리스의 `isnot()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.is_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_ "sqlalchemy.sql.expression.ColumnOperators.is_")

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)isnot_distinct_from(*other: Any*) → [ColumnOperators](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.isnot_distinct_from()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.isnot_distinct_from "sqlalchemy.sql.expression.ColumnOperators.isnot_distinct_from") 메서드

    `IS NOT DISTINCT FROM` 연산자를 구현합니다.

    대부분의 플랫폼에서 “a IS NOT DISTINCT FROM b”를 렌더링하며, SQLite 같은 일부 플랫폼에서는 “a IS b”를 렌더링할 수 있습니다.

    버전 1.4에서 변경: `is_not_distinct_from()` 연산자는 이전 릴리스의 `isnot_distinct_from()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)istartswith(*other: Any*, *escape: str | None = None*, *autoescape: bool = False*) → [ColumnOperators](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.istartswith()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.istartswith "sqlalchemy.sql.expression.ColumnOperators.istartswith") 메서드

    `istartswith` 연산자, 예를 들어 [`ColumnOperators.startswith()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith")의 대소문자를 구분하지 않는 버전을 구현합니다.

    문자열 값의 시작 부분과 대소문자를 구분하지 않고 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    lower(column) LIKE lower(<other>) || '%'
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.istartswith("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.istartswith.autoescape`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.istartswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.istartswith") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.istartswith.escape`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.istartswith.params.escape "sqlalchemy.sql.expression.ColumnOperators.istartswith") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.istartswith.autoescape`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.istartswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.istartswith") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.istartswith("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE lower(:param) || '%' ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.istartswith("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE lower(:param) || '%' ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.istartswith.autoescape`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.istartswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.istartswith")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.istartswith("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.startswith()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith")

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)like(*other: Any*, *escape: str | None = None*) → [ColumnOperators](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.like()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like") 메서드

    `like` 연산자를 구현합니다.

    열 컨텍스트에서 다음 표현식을 만듭니다.

    ```sql
    a LIKE other
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.like("%foobar%"))
    ```

    **매개변수:**
      - **other** – 비교할 표현식입니다
      - **escape** –

        선택적 이스케이프 문자로, `ESCAPE` 키워드를 렌더링합니다. 예를 들면 다음과 같습니다:

        ```python
        somecolumn.like("foo/%bar", escape="/")
        ```

    더 보기

    [`ColumnOperators.ilike()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike")

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)match(*other: Any*, *kwargs: Any*) → [ColumnOperators](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.match()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.match "sqlalchemy.sql.expression.ColumnOperators.match") 메서드

    데이터베이스별 ‘match’ 연산자를 구현합니다.

    [`ColumnOperators.match()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.match "sqlalchemy.sql.expression.ColumnOperators.match")는 백엔드가 제공하는 MATCH와 비슷한 함수나 연산자로 해석되려고 시도합니다. 예는 다음과 같습니다.

    - PostgreSQL - `x @@ plainto_tsquery(y)`를 렌더링합니다

      > 버전 2.0에서 변경: 이제 PostgreSQL에서는 `to_tsquery()` 대신 `plainto_tsquery()`를 사용합니다. 다른 형식과의 호환성은 [전문 검색](../dialects/postgresql.md#postgresql-match)를 참고하세요.
    - MySQL - `MATCH (x) AGAINST (y IN BOOLEAN MODE)`를 렌더링합니다

      더 보기

      [`match`](../dialects/mysql.md#sqlalchemy.dialects.mysql.match "sqlalchemy.dialects.mysql.match") - 추가 기능이 있는 MySQL 전용 구성 요소.
    - Oracle Database - `CONTAINS(x, y)`를 렌더링합니다
    - 다른 백엔드는 특별한 구현을 제공할 수 있습니다.
    - 특별한 구현이 없는 백엔드는 연산자를 “MATCH”로 내보냅니다. 이는 예를 들어 SQLite와 호환됩니다.

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)not_ilike(*other: Any*, *escape: str | None = None*) → [ColumnOperators](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.not_ilike()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.not_ilike "sqlalchemy.sql.expression.ColumnOperators.not_ilike") 메서드

    `NOT ILIKE` 연산자를 구현합니다.

    이는 [`ColumnOperators.ilike()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike")에 부정을 사용하는 것, 즉 `~x.ilike(y)`와 동등합니다.

    버전 1.4에서 변경: `not_ilike()` 연산자는 이전 릴리스의 `notilike()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.ilike()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike")

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)not_in(*other: Any*) → [ColumnOperators](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.not_in()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.not_in "sqlalchemy.sql.expression.ColumnOperators.not_in") 메서드

    `NOT IN` 연산자를 구현합니다.

    이는 [`ColumnOperators.in_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")에 부정을 사용하는 것, 즉 `~x.in_(y)`와 동등합니다.

    `other`가 빈 시퀀스이면 컴파일러는 “empty not in” 표현식을 만듭니다. 이는 모든 경우에 참이 되도록 기본적으로 표현식 “1 = 1”을 사용합니다. [`create_engine.empty_in_strategy`](../core/engines.md#sqlalchemy.create_engine.params.empty_in_strategy "sqlalchemy.create_engine")를 사용하여 이 동작을 변경할 수 있습니다.

    버전 1.4에서 변경: `not_in()` 연산자는 이전 릴리스의 `notin_()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.in_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)not_like(*other: Any*, *escape: str | None = None*) → [ColumnOperators](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.not_like()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.not_like "sqlalchemy.sql.expression.ColumnOperators.not_like") 메서드

    `NOT LIKE` 연산자를 구현합니다.

    이는 [`ColumnOperators.like()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")에 부정을 사용하는 것, 즉 `~x.like(y)`와 동등합니다.

    버전 1.4에서 변경: `not_like()` 연산자는 이전 릴리스의 `notlike()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.like()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)notilike(*other: Any*, *escape: str | None = None*) → [ColumnOperators](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.notilike()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.notilike "sqlalchemy.sql.expression.ColumnOperators.notilike") 메서드

    `NOT ILIKE` 연산자를 구현합니다.

    이는 [`ColumnOperators.ilike()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike")에 부정을 사용하는 것, 즉 `~x.ilike(y)`와 동등합니다.

    버전 1.4에서 변경: `not_ilike()` 연산자는 이전 릴리스의 `notilike()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.ilike()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike")

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)notin_(*other: Any*) → [ColumnOperators](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.notin_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.notin_ "sqlalchemy.sql.expression.ColumnOperators.notin_") 메서드

    `NOT IN` 연산자를 구현합니다.

    이는 [`ColumnOperators.in_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")에 부정을 사용하는 것, 즉 `~x.in_(y)`와 동등합니다.

    `other`가 빈 시퀀스이면 컴파일러는 “empty not in” 표현식을 만듭니다. 이는 모든 경우에 참이 되도록 기본적으로 표현식 “1 = 1”을 사용합니다. [`create_engine.empty_in_strategy`](../core/engines.md#sqlalchemy.create_engine.params.empty_in_strategy "sqlalchemy.create_engine")를 사용하여 이 동작을 변경할 수 있습니다.

    버전 1.4에서 변경: `not_in()` 연산자는 이전 릴리스의 `notin_()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.in_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)notlike(*other: Any*, *escape: str | None = None*) → [ColumnOperators](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.notlike()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.notlike "sqlalchemy.sql.expression.ColumnOperators.notlike") 메서드

    `NOT LIKE` 연산자를 구현합니다.

    이는 [`ColumnOperators.like()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")에 부정을 사용하는 것, 즉 `~x.like(y)`와 동등합니다.

    버전 1.4에서 변경: `not_like()` 연산자는 이전 릴리스의 `notlike()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.like()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)nulls_first() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.nulls_first()` 메서드

    부모 객체에 대한 [`nulls_first()`](../core/sqlelement.md#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first") 절을 만듭니다.

    버전 1.4에서 변경: `nulls_first()` 연산자는 이전 릴리스의 `nullsfirst()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)nulls_last() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.nulls_last()` 메서드

    부모 객체에 대한 [`nulls_last()`](../core/sqlelement.md#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last") 절을 만듭니다.

    버전 1.4에서 변경: `nulls_last()` 연산자는 이전 릴리스의 `nullslast()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)nullsfirst() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.nullsfirst()` 메서드

    부모 객체에 대한 [`nulls_first()`](../core/sqlelement.md#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first") 절을 만듭니다.

    버전 1.4에서 변경: `nulls_first()` 연산자는 이전 릴리스의 `nullsfirst()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)nullslast() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.nullslast()` 메서드

    부모 객체에 대한 [`nulls_last()`](../core/sqlelement.md#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last") 절을 만듭니다.

    버전 1.4에서 변경: `nulls_last()` 연산자는 이전 릴리스의 `nullslast()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)of_type(*class_: _EntityType[Any]*) → [PropComparator](#sqlalchemy.orm.PropComparator "sqlalchemy.orm.PropComparator")[_T_co]**
    이 객체를 다형적 서브클래스, [`with_polymorphic()`](queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 구성 요소 또는 [`aliased()`](queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소를 기준으로 재정의합니다.

    추가 기준을 평가할 수 있는 새 PropComparator를 반환합니다.

    e.g.:

    ```python
    query.join(Company.employees.of_type(Engineer)).filter(
        Engineer.name == "foo"
    )
    ```

    **매개변수:**
      **class_** – 기준이 이 특정 서브클래스에 대한 것임을 나타내는 클래스 또는 매퍼입니다.

    더 보기

    [관계를 사용하여 별칭 대상 사이를 조인하기](queryguide/select.md#orm-queryguide-joining-relationships-aliased) - [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)에 있음

    [특정 하위 타입이나 with_polymorphic() 엔티티에 조인하기](queryguide/inheritance.md#inheritance-of-type)

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)op(*opstring: str, precedence: int = 0, is_comparison: bool = False, return_type: Optional[Union[Type[TypeEngine[Any]], TypeEngine[Any]]] = None, python_impl: Optional[Callable[..., Any]] = None, operator_class: OperatorClass = <OperatorClass.BASE: 2>, visit_name: Optional[str] = None*) → Callable[[Any], [Operators](../core/sqlelement.md#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.expression.Operators")]**
    *상속 원본*: [`Operators`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.expression.Operators")의 [`Operators.op()`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op") 메서드

    제네릭 연산자 함수를 만듭니다.

    e.g.:

    ```python
    somecolumn.op("*")(5)
    ```

    다음을 만듭니다:

    ```python
    somecolumn * 5
    ```

    이 함수를 사용하여 비트 연산자를 명시적으로 나타낼 수도 있습니다. 예를 들면 다음과 같습니다:

    ```python
    somecolumn.op("&")(0xFF)
    ```

    이는 `somecolumn`의 값에 대한 비트 AND입니다.

    **매개변수:**
      - **opstring** – 이 요소와 생성된 함수에 전달된 표현식 사이에 중위 연산자로 출력될 문자열입니다.
      - **precedence** –

        SQL 표현식에서 데이터베이스가 연산자에 적용할 것으로 예상되는 우선순위입니다. 이 정수 값은 SQL 컴파일러가 특정 연산 둘레에 명시적 괄호를 언제 렌더링해야 하는지 알기 위한 힌트 역할을 합니다. 낮은 숫자를 지정하면 우선순위가 더 높은 다른 연산자에 적용될 때 표현식이 괄호로 묶입니다. 기본값 `0`은 쉼표(`,`) 연산자와 `AS` 연산자를 제외한 모든 연산자보다 낮습니다. 값 100은 모든 연산자보다 높거나 같고, -100은 모든 연산자보다 낮거나 같습니다.

        더 보기

        [op()를 사용하여 사용자 정의 연산자를 생성하고 있는데 괄호가 올바르게 나오지 않습니다](../faq/sqlexpressions.md#faq-sql-expression-op-parenthesis) - SQLAlchemy SQL 컴파일러가 괄호를 렌더링하는 방식에 대한 자세한 설명
      - **is_comparison** –

        레거시입니다. True이면 연산자를 “비교” 연산자, 즉 `==`, `>` 등처럼 불리언 참/거짓 값으로 평가되는 연산자로 간주합니다. 이 플래그는 사용자 정의 조인 조건에서 연산자를 사용할 때 ORM 관계가 그 연산자가 비교 연산자임을 확인할 수 있도록 제공됩니다.

        `is_comparison` 매개변수의 사용은 [`Operators.bool_op()`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.bool_op "sqlalchemy.sql.expression.Operators.bool_op") 메서드를 사용하는 것으로 대체되었습니다. 더 간결한 이 연산자는 이 매개변수를 자동으로 설정할 뿐 아니라, 반환되는 객체가 “불리언” 데이터 타입, 즉 `BinaryExpression[bool]`을 표현하므로 올바른 [**PEP 484**](https://peps.python.org/pep-0484/) 타이핑 지원도 제공합니다.
      - **return_type** – 이 연산자가 만드는 표현식의 반환 타입을 해당 타입으로 강제할 [`TypeEngine`](../core/type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스나 객체입니다. 기본적으로 [`Operators.op.is_comparison`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op.params.is_comparison "sqlalchemy.sql.expression.Operators.op")을 지정하는 연산자는 [`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean")으로 해석되며, 지정하지 않는 연산자는 왼쪽 피연산자와 같은 타입이 됩니다.
      - **python_impl** –

        이 연산자가 데이터베이스 서버에서 실행될 때 작동하는 것과 같은 방식으로 두 Python 값을 평가할 수 있는 선택적 Python 함수입니다. ORM 하이브리드 어트리뷰트를 위한 것과 같은 Python 안에서의 SQL 표현식 평가 함수, 그리고 여러 행의 업데이트나 삭제 후에 세션의 객체를 일치시키는 데 사용하는 ORM “평가기”에 유용합니다.

        e.g.:

        ```python
        >>> expr = column("x").op("+", python_impl=lambda a, b: a + b)("y")
        ```

        위 표현식의 연산자는 좌우의 비 SQL 객체에도 작동합니다:

        ```python
        >>> expr.operator(5, 10)
        15
        ```

        버전 2.0에 추가.
      - **operator_class** –

        생성되는 [`custom_op`](../core/sqlelement.md#sqlalchemy.sql.expression.custom_op "sqlalchemy.sql.expression.custom_op")에 적용될 선택적 [`OperatorClass`](../core/sqlelement.md#sqlalchemy.sql.expression.OperatorClass "sqlalchemy.sql.expression.OperatorClass")로, 이 연산자에 적합한 데이터 타입에 관한 힌트를 제공합니다. 기본값은 모든 데이터 타입에 적합한 [`OperatorClass.BASE`](../core/sqlelement.md#sqlalchemy.sql.expression.OperatorClass.BASE "sqlalchemy.sql.expression.OperatorClass.BASE")입니다.

        버전 2.1에 추가.

    더 보기

    [`Operators.bool_op()`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.bool_op "sqlalchemy.sql.expression.Operators.bool_op")

    [연산자 재정의하기와 새로 만들기](../core/custom_types.md#types-operators)

    [조인 조건에서 사용자 정의 연산자 사용하기](join_conditions.md#relationship-custom-operator)

    **매개변수:**
      **visit_name** –

      [`Dialect`](../core/internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")가, 구체적으로는 [`SQLCompiler`](../core/internals.md#sqlalchemy.sql.compiler.SQLCompiler "sqlalchemy.sql.compiler.SQLCompiler") 구현을 사용하여 구현할 수 있는 일련의 메서드를 나타내는 문자열 이름입니다. 명명 체계는 `visit_<visit_name>_op_[binary|unary]`입니다. 예를 들어 visit 이름 `hstore`를 사용하면, 이 연산자를 사용하는 이항 표현식은 대상 방언의 컴파일러 클래스에서 `visit_hstore_op_binary()` 메서드를 찾으려고 시도하며, 이 메서드는 전체 이항 표현식에 대한 컴파일 문자열을 제공할 수 있습니다.

      버전 2.1에 추가.

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)operate(*op: OperatorType*, other: Any*, *kwargs: Any*) → [Operators](../core/sqlelement.md#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.operators.Operators")**
    *상속 원본*: [`Operators`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.expression.Operators")의 [`Operators.operate()`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.operate "sqlalchemy.sql.expression.Operators.operate") 메서드

    인수에 대해 연산합니다.

    이는 가장 낮은 수준의 연산이며, 기본적으로 `NotImplementedError`를 발생시킵니다.

    서브클래스에서 이를 재정의하면 모든 연산에 공통 동작을 적용할 수 있습니다. 예를 들어 좌변과 우변에 `func.lower()`를 적용하도록 [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")를 재정의하면 다음과 같습니다:

    ```python
    class MyComparator(ColumnOperators):
        def operate(self, op, other, **kwargs):
            return op(func.lower(self), func.lower(other), **kwargs)
    ```

    **매개변수:**
      - **op** – 연산자 콜러블입니다.
      - ***other** – 연산의 ‘다른’ 쪽입니다. 대부분의 연산에서는 단일 스칼라입니다.
      - ****kwargs** – 수정자입니다. `ColumnOperators.contains()` 같은 특수 연산자가 전달할 수 있습니다.

  ***attribute* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)property**
    이 [`PropComparator`](#sqlalchemy.orm.PropComparator "sqlalchemy.orm.PropComparator")와 연관된 [`MapperProperty`](#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")를 반환합니다.

    여기의 반환값은 일반적으로 [`ColumnProperty`](#sqlalchemy.orm.ColumnProperty "sqlalchemy.orm.ColumnProperty") 또는 [`Relationship`](#sqlalchemy.orm.Relationship "sqlalchemy.orm.Relationship")의 인스턴스입니다.

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)regexp_match(*pattern: Any*, *flags: str | None = None*) → [ColumnOperators](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.regexp_match()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_match "sqlalchemy.sql.expression.ColumnOperators.regexp_match") 메서드

    데이터베이스별 ‘regexp match’ 연산자를 구현합니다.

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(table.c.some_column).where(
        table.c.some_column.regexp_match("^(b|c)")
    )
    ```

    [`ColumnOperators.regexp_match()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_match "sqlalchemy.sql.expression.ColumnOperators.regexp_match")는 백엔드가 제공하는 REGEXP와 비슷한 함수나 연산자로 해석되려고 시도하지만, 사용할 수 있는 구체적인 정규 표현식 구문과 플래그는 **백엔드에 독립적이지 않습니다**.

    예는 다음과 같습니다.

    - PostgreSQL - `x ~ y`를, 부정되면 `x !~ y`를 렌더링합니다.
    - Oracle Database - `REGEXP_LIKE(x, y)`를 렌더링합니다
    - SQLite - SQLite의 `REGEXP` 자리 표시자 연산자를 사용하며 Python 내장 `re.match()`를 호출합니다.
    - 다른 백엔드는 특별한 구현을 제공할 수 있습니다.
    - 특별한 구현이 없는 백엔드는 연산자를 “REGEXP” 또는 “NOT REGEXP”로 내보냅니다. 이는 예를 들어 SQLite 및 MySQL과 호환됩니다.

    정규 표현식 지원은 현재 Oracle Database, PostgreSQL, MySQL, MariaDB에 대해 구현되어 있습니다. SQLite에서는 부분적으로 지원됩니다. 서드파티 방언의 지원은 다를 수 있습니다.

    **매개변수:**
      - **pattern** – 정규 표현식 패턴 문자열 또는 열 절입니다.
      - **flags** – 적용할 정규 표현식 문자열 플래그로, 일반 Python 문자열로만 전달합니다. 이 플래그는 백엔드별로 다릅니다. PostgreSQL과 MariaDB 같은 일부 백엔드에서는 플래그를 패턴의 일부로 지정할 수도 있습니다. PostgreSQL에서 대소문자 무시 플래그 ‘i’를 사용하면 대소문자를 무시하는 정규 표현식 일치 연산자 `~*`나 `!~*`가 사용됩니다.

    버전 1.4에 추가.

    버전 1.4.48,에서 변경: 2.0.18 구현 오류로 인해 “flags” 매개변수는 이전에 일반 Python 문자열뿐 아니라 열 표현식 같은 SQL 표현식 객체도 받았다는 점에 유의하세요. 이 구현은 캐싱과 올바르게 작동하지 않아 제거되었습니다. 이 플래그는 SQL 표현식 안에서 리터럴 인라인 값으로 렌더링되므로 “flags” 매개변수에는 문자열만 전달해야 합니다.

    더 보기

    [`ColumnOperators.regexp_replace()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_replace "sqlalchemy.sql.expression.ColumnOperators.regexp_replace")

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)regexp_replace(*pattern: Any*, *replacement: Any*, *flags: str | None = None*) → [ColumnOperators](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.regexp_replace()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_replace "sqlalchemy.sql.expression.ColumnOperators.regexp_replace") 메서드

    데이터베이스별 ‘regexp replace’ 연산자를 구현합니다.

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(
        table.c.some_column.regexp_replace("b(..)", "XY", flags="g")
    )
    ```

    [`ColumnOperators.regexp_replace()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_replace "sqlalchemy.sql.expression.ColumnOperators.regexp_replace")는 백엔드가 제공하는 REGEXP_REPLACE와 비슷한 함수로 해석되려고 시도하며, 보통 함수 `REGEXP_REPLACE()`를 내보냅니다. 그러나 사용할 수 있는 구체적인 정규 표현식 구문과 플래그는 **백엔드에 독립적이지 않습니다**.

    정규 표현식 교체 지원은 현재 Oracle Database, PostgreSQL, MySQL 8 이상, MariaDB에 대해 구현되어 있습니다. 서드파티 방언의 지원은 다를 수 있습니다.

    **매개변수:**
      - **pattern** – 정규 표현식 패턴 문자열 또는 열 절입니다.
      - **pattern** – 교체 문자열 또는 열 절입니다.
      - **flags** – 적용할 정규 표현식 문자열 플래그로, 일반 Python 문자열로만 전달합니다. 이 플래그는 백엔드별로 다릅니다. PostgreSQL과 MariaDB 같은 일부 백엔드에서는 플래그를 패턴의 일부로 지정할 수도 있습니다.

    버전 1.4에 추가.

    버전 1.4.48,에서 변경: 2.0.18 구현 오류로 인해 “flags” 매개변수는 이전에 일반 Python 문자열뿐 아니라 열 표현식 같은 SQL 표현식 객체도 받았다는 점에 유의하세요. 이 구현은 캐싱과 올바르게 작동하지 않아 제거되었습니다. 이 플래그는 SQL 표현식 안에서 리터럴 인라인 값으로 렌더링되므로 “flags” 매개변수에는 문자열만 전달해야 합니다.

    더 보기

    [`ColumnOperators.regexp_match()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_match "sqlalchemy.sql.expression.ColumnOperators.regexp_match")

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)reverse_operate(*op: OperatorType*, *other: Any*, *kwargs: Any*) → [Operators](../core/sqlelement.md#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.operators.Operators")**
    *상속 원본*: [`Operators`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.expression.Operators")의 [`Operators.reverse_operate()`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.reverse_operate "sqlalchemy.sql.expression.Operators.reverse_operate") 메서드

    인수에 대해 역방향으로 연산합니다.

    사용법은 [`operate()`](#sqlalchemy.orm.PropComparator.operate "sqlalchemy.orm.PropComparator.operate")와 같습니다.

  ***method* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)startswith(*other: Any*, *escape: str | None = None*, *autoescape: bool = False*) → [ColumnOperators](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.startswith()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith") 메서드

    `startswith` 연산자를 구현합니다.

    문자열 값의 시작 부분과 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    column LIKE <other> || '%'
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.startswith("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.startswith.autoescape`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.startswith") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.startswith.escape`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith.params.escape "sqlalchemy.sql.expression.ColumnOperators.startswith") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.startswith.autoescape`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.startswith") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.startswith("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        somecolumn LIKE :param || '%' ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.startswith("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        somecolumn LIKE :param || '%' ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.startswith.autoescape`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.startswith")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.startswith("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.endswith()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith")

    [`ColumnOperators.contains()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")

    [`ColumnOperators.like()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***attribute* [`sqlalchemy.orm.PropComparator.`](#sqlalchemy.orm.PropComparator)timetuple*: Literal[None]* *= None***
    *상속 원본*: [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.timetuple`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.timetuple "sqlalchemy.sql.expression.ColumnOperators.timetuple") 어트리뷰트

    datetime 객체를 좌변(LHS)에서 비교할 수 있게 하는 임시방편입니다.

***class* sqlalchemy.orm.Relationship**
  *상속 원본*: [`sqlalchemy.orm.RelationshipProperty`](#sqlalchemy.orm.RelationshipProperty "sqlalchemy.orm.RelationshipProperty"), `sqlalchemy.orm.base._DeclarativeMapped`

  관련 데이터베이스 테이블에 대응하는 단일 항목 또는 항목 리스트를 보유하는 객체 프로퍼티를 설명합니다.

  공개 생성자는 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 함수입니다.

  더 보기

  [관계 구성](relationships.md#relationship-config-toplevel)

  버전 2.0에서 변경: [`RelationshipProperty`](#sqlalchemy.orm.RelationshipProperty "sqlalchemy.orm.RelationshipProperty")의 선언형 호환 서브클래스로 [`Relationship`](#sqlalchemy.orm.Relationship "sqlalchemy.orm.Relationship")을 추가했습니다.

***class* sqlalchemy.orm.RelationshipDirection**
  *상속 원본*: `enum.Enum`

  [`RelationshipProperty`](#sqlalchemy.orm.RelationshipProperty "sqlalchemy.orm.RelationshipProperty")의 ‘방향’을 나타내는 열거형입니다.

  [`RelationshipDirection`](#sqlalchemy.orm.RelationshipDirection "sqlalchemy.orm.RelationshipDirection")은 [`RelationshipProperty`](#sqlalchemy.orm.RelationshipProperty "sqlalchemy.orm.RelationshipProperty")의 `Relationship.direction` 어트리뷰트에서 접근할 수 있습니다.

  | Member Name | 설명 |
  | --- | --- |
  | [MANYTOMANY](#sqlalchemy.orm.RelationshipDirection.MANYTOMANY) | [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 다대다 방향을 나타냅니다. |
  | [MANYTOONE](#sqlalchemy.orm.RelationshipDirection.MANYTOONE) | [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 다대일 방향을 나타냅니다. |
  | [ONETOMANY](#sqlalchemy.orm.RelationshipDirection.ONETOMANY) | [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 일대다 방향을 나타냅니다. |

  ***attribute* [`sqlalchemy.orm.RelationshipDirection.`](#sqlalchemy.orm.RelationshipDirection)MANYTOMANY *= 3***
    [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 다대다 방향을 나타냅니다.

    이 심볼은 일반적으로 내부에서 사용되지만 특정 API 기능 안에서 노출될 수 있습니다.

  ***attribute* [`sqlalchemy.orm.RelationshipDirection.`](#sqlalchemy.orm.RelationshipDirection)MANYTOONE *= 2***
    [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 다대일 방향을 나타냅니다.

    이 심볼은 일반적으로 내부에서 사용되지만 특정 API 기능 안에서 노출될 수 있습니다.

  ***attribute* [`sqlalchemy.orm.RelationshipDirection.`](#sqlalchemy.orm.RelationshipDirection)ONETOMANY *= 1***
    [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 일대다 방향을 나타냅니다.

    이 심볼은 일반적으로 내부에서 사용되지만 특정 API 기능 안에서 노출될 수 있습니다.

***class* sqlalchemy.orm.RelationshipProperty**
  *상속 원본*: `sqlalchemy.orm._DataclassDefaultsDontSet`, `sqlalchemy.orm._IntrospectsAnnotations`, `sqlalchemy.orm.StrategizedProperty`, [`sqlalchemy.log.Identified`](../core/internals.md#sqlalchemy.log.Identified "sqlalchemy.log.Identified")

  관련 데이터베이스 테이블에 대응하는 단일 항목 또는 항목 리스트를 보유하는 객체 프로퍼티를 설명합니다.

  공개 생성자는 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 함수입니다.

  더 보기

  [관계 구성](relationships.md#relationship-config-toplevel)

  | Member Name | 설명 |
  | --- | --- |
  | [__eq__](#sqlalchemy.orm.RelationshipProperty.Comparator.__eq__)() | `==` 연산자를 구현합니다. |
  | [__init__](#sqlalchemy.orm.RelationshipProperty.Comparator.__init__)() | [`Comparator`](#sqlalchemy.orm.RelationshipProperty.Comparator "sqlalchemy.orm.RelationshipProperty.Comparator")의 생성은 ORM 어트리뷰트 메커니즘의 내부에 속합니다. |
  | [__ne__](#sqlalchemy.orm.RelationshipProperty.Comparator.__ne__)() | `!=` 연산자를 구현합니다. |
  | [adapt_to_entity](#sqlalchemy.orm.RelationshipProperty.Comparator.adapt_to_entity)() | 대응하는 표현식을 생성하기 위해 주어진 [`AliasedInsp`](queryguide/api.md#sqlalchemy.orm.util.AliasedInsp "sqlalchemy.orm.util.AliasedInsp")를 사용할 이 PropComparator의 복사본을 반환합니다. |
  | [and_](#sqlalchemy.orm.RelationshipProperty.Comparator.and_)() | AND 기준을 추가합니다. |
  | [any](#sqlalchemy.orm.RelationshipProperty.Comparator.any)() | EXISTS를 사용하여 특정 기준에 대해 컬렉션을 테스트하는 표현식을 생성합니다. |
  | [contains](#sqlalchemy.orm.RelationshipProperty.Comparator.contains)() | 컬렉션에 특정 항목이 포함되어 있는지 테스트하는 단순한 표현식을 반환합니다. |
  | [entity](#sqlalchemy.orm.RelationshipProperty.Comparator.entity) | 이 [`Comparator`](#sqlalchemy.orm.RelationshipProperty.Comparator "sqlalchemy.orm.RelationshipProperty.Comparator")가 참조하는 대상 엔티티입니다. |
  | [has](#sqlalchemy.orm.RelationshipProperty.Comparator.has)() | EXISTS를 사용하여 특정 기준에 대해 스칼라 참조를 테스트하는 표현식을 생성합니다. |
  | [in_](#sqlalchemy.orm.RelationshipProperty.Comparator.in_)() | IN 절을 생성합니다. 현재 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 기반 어트리뷰트에는 구현되어 있지 않습니다. |
  | [mapper](#sqlalchemy.orm.RelationshipProperty.Comparator.mapper) | 이 [`Comparator`](#sqlalchemy.orm.RelationshipProperty.Comparator "sqlalchemy.orm.RelationshipProperty.Comparator")가 참조하는 대상 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")입니다. |
  | [of_type](#sqlalchemy.orm.RelationshipProperty.Comparator.of_type)() | 이 객체를 다형적 서브클래스를 기준으로 재정의합니다. |
  | [cascade](#sqlalchemy.orm.RelationshipProperty.cascade) | 이 [`RelationshipProperty`](#sqlalchemy.orm.RelationshipProperty "sqlalchemy.orm.RelationshipProperty")의 현재 캐스케이드 설정을 반환합니다. |
  | [cascade_iterator](#sqlalchemy.orm.RelationshipProperty.cascade_iterator)() | 이 MapperProperty부터 시작하여 특정 ‘cascade’에 대해 주어진 인스턴스와 관련된 인스턴스를 순회합니다. |
  | [declarative_scan](#sqlalchemy.orm.RelationshipProperty.declarative_scan)() | 이른 선언형 스캔 시점에 클래스별 초기화를 수행합니다. |
  | [do_init](#sqlalchemy.orm.RelationshipProperty.do_init)() | 매퍼 생성 후 단계에서 서브클래스별 초기화를 수행합니다. |
  | [entity](#sqlalchemy.orm.RelationshipProperty.entity) | 이 [`RelationshipProperty`](#sqlalchemy.orm.RelationshipProperty "sqlalchemy.orm.RelationshipProperty")가 참조하는 클래스 또는 별칭이 지정된 클래스의 inspect()인 대상 매핑된 엔티티를 반환합니다. |
  | [instrument_class](#sqlalchemy.orm.RelationshipProperty.instrument_class)() | 이 MapperProperty가 관리하는 클래스 어트리뷰트의 계측을 시작하기 위해 Mapper가 프로퍼티에 호출하는 훅입니다. |
  | [mapper](#sqlalchemy.orm.RelationshipProperty.mapper) | 이 [`RelationshipProperty`](#sqlalchemy.orm.RelationshipProperty "sqlalchemy.orm.RelationshipProperty")의 대상 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")를 반환합니다. |
  | [merge](#sqlalchemy.orm.RelationshipProperty.merge)() | 이 `MapperProperty`가 나타내는 어트리뷰트를 원본 객체에서 대상 객체로 병합합니다. |

  ***class* Comparator**
    *상속 원본*: `sqlalchemy.util.langhelpers.MemoizedSlots`, [`sqlalchemy.orm.PropComparator`](#sqlalchemy.orm.PropComparator "sqlalchemy.orm.PropComparator")

    [`RelationshipProperty`](#sqlalchemy.orm.RelationshipProperty "sqlalchemy.orm.RelationshipProperty") 어트리뷰트의 불리언, 비교 및 기타 연산자를 생성합니다.

    ORM 수준 연산자 정의의 간단한 개요는 [`PropComparator`](#sqlalchemy.orm.PropComparator "sqlalchemy.orm.PropComparator")의 문서를 참고하세요.

    더 보기

    [`PropComparator`](#sqlalchemy.orm.PropComparator "sqlalchemy.orm.PropComparator")

    [`Comparator`](#sqlalchemy.orm.ColumnProperty.Comparator "sqlalchemy.orm.ColumnProperty.Comparator")

    [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")

    [연산자 재정의하기와 새로 만들기](../core/custom_types.md#types-operators)

    [`TypeEngine.comparator_factory`](../core/type_api.md#sqlalchemy.types.TypeEngine.comparator_factory "sqlalchemy.types.TypeEngine.comparator_factory")

    ***method* [`sqlalchemy.orm.RelationshipProperty.Comparator.`](#sqlalchemy.orm.RelationshipProperty.Comparator)__eq__(*other: Any*) → [ColumnElement](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.elements.ColumnElement")[bool]**
      `==` 연산자를 구현합니다.

      다음과 같은 다대일 컨텍스트에서는

      ```text
      MyClass.some_prop == <some object>
      ```

      일반적으로 다음과 같은 절을 생성합니다.

      ```text
      mytable.related_id == <some id>
      ```

      여기서 `<some id>`는 주어진 객체의 기본 키입니다.

      `==` 연산자는 다대일이 아닌 비교에 대해 부분적인 기능을 제공합니다.

      - 컬렉션에 대한 비교는 지원되지 않습니다. [`Comparator.contains()`](#sqlalchemy.orm.RelationshipProperty.Comparator.contains "sqlalchemy.orm.RelationshipProperty.Comparator.contains")를 사용하세요.
      - 스칼라 일대다와 비교하면 부모의 대상 열을 주어진 대상과 비교하는 절을 생성합니다.
      - 스칼라 다대다와 비교하면 연관 테이블의 별칭도 렌더링되어 쿼리 본문의 일부인 자연 조인을 형성합니다. 이는 OR를 사용하는 것과 같이 비교의 단순한 AND 결합을 넘어서는 쿼리에서는 동작하지 않습니다. 다대일이 아닌 더 포괄적인 스칼라 멤버십 테스트에는 명시적 조인, 외부 조인 또는 [`Comparator.has()`](#sqlalchemy.orm.RelationshipProperty.Comparator.has "sqlalchemy.orm.RelationshipProperty.Comparator.has")를 사용하세요.
      - 일대다 또는 다대다 컨텍스트에서 주어진 `None`에 대한 비교는 NOT EXISTS 절을 생성합니다.

    ***method* [`sqlalchemy.orm.RelationshipProperty.Comparator.`](#sqlalchemy.orm.RelationshipProperty.Comparator)__init__(*prop: [RelationshipProperty](#sqlalchemy.orm.RelationshipProperty "sqlalchemy.orm.RelationshipProperty")[_PT]*, *parentmapper: _InternalEntityType[Any]*, *adapt_to_entity: [AliasedInsp](queryguide/api.md#sqlalchemy.orm.util.AliasedInsp "sqlalchemy.orm.util.AliasedInsp")[Any] | None = None*, *of_type: _EntityType[_PT] | None = None*, *extra_criteria: [Tuple](../core/sqlelement.md#sqlalchemy.sql.expression.Tuple "sqlalchemy.sql.expression.Tuple")[[ColumnElement](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[bool], ...] = ()*)**
      [`Comparator`](#sqlalchemy.orm.RelationshipProperty.Comparator "sqlalchemy.orm.RelationshipProperty.Comparator")의 생성은 ORM 어트리뷰트 메커니즘의 내부에 속합니다.

    ***method* [`sqlalchemy.orm.RelationshipProperty.Comparator.`](#sqlalchemy.orm.RelationshipProperty.Comparator)__ne__(*other: Any*) → [ColumnElement](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.elements.ColumnElement")[bool]**
      `!=` 연산자를 구현합니다.

      다음과 같은 다대일 컨텍스트에서는

      ```text
      MyClass.some_prop != <some object>
      ```

      이는 일반적으로 다음과 같은 절을 생성합니다.

      ```sql
      mytable.related_id != <some id>
      ```

      여기서 `<some id>`는 주어진 객체의 기본 키입니다.

      `!=` 연산자는 다대일이 아닌 비교에 대해 부분적인 기능을 제공합니다.

      - 컬렉션에 대한 비교는 지원되지 않습니다. [`not_()`](../core/sqlelement.md#sqlalchemy.sql.expression.not_ "sqlalchemy.sql.expression.not_")과 함께 [`Comparator.contains()`](#sqlalchemy.orm.RelationshipProperty.Comparator.contains "sqlalchemy.orm.RelationshipProperty.Comparator.contains")를 사용하세요.
      - 스칼라 일대다와 비교하면 부모의 대상 열을 주어진 대상과 비교하는 절을 생성합니다.
      - 스칼라 다대다와 비교하면 연관 테이블의 별칭도 렌더링되어 쿼리 본문의 일부인 자연 조인을 형성합니다. 이는 OR를 사용하는 것과 같이 비교의 단순한 AND 결합을 넘어서는 쿼리에서는 동작하지 않습니다. 다대일이 아닌 더 포괄적인 스칼라 멤버십 테스트에는 명시적 조인, 외부 조인 또는 [`not_()`](../core/sqlelement.md#sqlalchemy.sql.expression.not_ "sqlalchemy.sql.expression.not_")과 함께 [`Comparator.has()`](#sqlalchemy.orm.RelationshipProperty.Comparator.has "sqlalchemy.orm.RelationshipProperty.Comparator.has")를 사용하세요.
      - 일대다 또는 다대다 컨텍스트에서 주어진 `None`에 대한 비교는 EXISTS 절을 생성합니다.

    ***method* [`sqlalchemy.orm.RelationshipProperty.Comparator.`](#sqlalchemy.orm.RelationshipProperty.Comparator)adapt_to_entity(*adapt_to_entity: [AliasedInsp](queryguide/api.md#sqlalchemy.orm.util.AliasedInsp "sqlalchemy.orm.util.AliasedInsp")[Any]*) → [RelationshipProperty.Comparator](#sqlalchemy.orm.RelationshipProperty.Comparator "sqlalchemy.orm.RelationshipProperty.Comparator")[Any]**
      대응하는 표현식을 생성하기 위해 주어진 [`AliasedInsp`](queryguide/api.md#sqlalchemy.orm.util.AliasedInsp "sqlalchemy.orm.util.AliasedInsp")를 사용할 이 PropComparator의 복사본을 반환합니다.

    ***method* [`sqlalchemy.orm.RelationshipProperty.Comparator.`](#sqlalchemy.orm.RelationshipProperty.Comparator)and_(criteria: _ColumnExpressionArgument[bool]*) → [PropComparator](#sqlalchemy.orm.PropComparator "sqlalchemy.orm.PropComparator")[Any]**
      AND 기준을 추가합니다.

      예제는 [`PropComparator.and_()`](#sqlalchemy.orm.PropComparator.and_ "sqlalchemy.orm.PropComparator.and_")를 참고하세요.

      버전 1.4에 추가.

    ***method* [`sqlalchemy.orm.RelationshipProperty.Comparator.`](#sqlalchemy.orm.RelationshipProperty.Comparator)any(*criterion: _ColumnExpressionArgument[bool] | None = None*, *kwargs: Any*) → [ColumnElement](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[bool]**
      EXISTS를 사용하여 특정 기준에 대해 컬렉션을 테스트하는 표현식을 생성합니다.

      다음과 같은 표현식은:

      ```python
      session.query(MyClass).filter(
          MyClass.somereference.any(SomeRelated.x == 2)
      )
      ```

      다음과 같은 쿼리를 생성합니다.

      ```sql
      SELECT * FROM my_table WHERE
      EXISTS (SELECT 1 FROM related WHERE related.my_id=my_table.id
      AND related.x=2)
      ```

      [`Comparator.any()`](#sqlalchemy.orm.RelationshipProperty.Comparator.any "sqlalchemy.orm.RelationshipProperty.Comparator.any")는 상관 서브쿼리를 사용하므로, 큰 대상 테이블과 비교할 때 조인을 사용하는 것보다 성능이 훨씬 떨어집니다.

      [`Comparator.any()`](#sqlalchemy.orm.RelationshipProperty.Comparator.any "sqlalchemy.orm.RelationshipProperty.Comparator.any")는 비어 있는 컬렉션을 테스트하는 데 특히 유용합니다:

      ```python
      session.query(MyClass).filter(~MyClass.somereference.any())
      ```

      다음을 생성합니다.

      ```sql
      SELECT * FROM my_table WHERE
      NOT (EXISTS (SELECT 1 FROM related WHERE
      related.my_id=my_table.id))
      ```

      [`Comparator.any()`](#sqlalchemy.orm.RelationshipProperty.Comparator.any "sqlalchemy.orm.RelationshipProperty.Comparator.any")는 컬렉션, 즉 `uselist=True`인 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에만 유효합니다. 스칼라 참조에는 [`Comparator.has()`](#sqlalchemy.orm.RelationshipProperty.Comparator.has "sqlalchemy.orm.RelationshipProperty.Comparator.has")를 사용하세요.

    ***method* [`sqlalchemy.orm.RelationshipProperty.Comparator.`](#sqlalchemy.orm.RelationshipProperty.Comparator)contains(*other: _ColumnExpressionArgument[Any]*, *kwargs: Any*) → [ColumnElement](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[bool]**
      컬렉션에 특정 항목이 포함되어 있는지 테스트하는 단순한 표현식을 반환합니다.

      [`Comparator.contains()`](#sqlalchemy.orm.RelationshipProperty.Comparator.contains "sqlalchemy.orm.RelationshipProperty.Comparator.contains")는 컬렉션, 즉 `uselist=True`로 일대다 또는 다대다를 구현하는 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에만 유효합니다.

      단순한 일대다 컨텍스트에서 사용할 때 다음과 같은 표현식은:

      ```python
      MyClass.contains(other)
      ```

      다음과 같은 절을 생성합니다.

      ```sql
      mytable.id == <some id>
      ```

      여기서 `<some id>`는 부모 객체의 기본 키를 참조하는 `other`의 외래 키 어트리뷰트 값입니다. 따라서 [`Comparator.contains()`](#sqlalchemy.orm.RelationshipProperty.Comparator.contains "sqlalchemy.orm.RelationshipProperty.Comparator.contains")는 단순한 일대다 연산에 사용할 때 매우 유용합니다.

      다대다 연산의 경우 [`Comparator.contains()`](#sqlalchemy.orm.RelationshipProperty.Comparator.contains "sqlalchemy.orm.RelationshipProperty.Comparator.contains")의 동작에는 더 많은 주의 사항이 있습니다. 연관 테이블이 문에 렌더링되어 “암묵적” 조인을 생성합니다. 즉 FROM 절에 여러 테이블이 포함되고 WHERE 절에서 등치 비교됩니다:

      ```python
      query(MyClass).filter(MyClass.contains(other))
      ```

      다음과 같은 쿼리를 생성합니다.

      ```sql
      SELECT * FROM my_table, my_association_table AS
      my_association_table_1 WHERE
      my_table.id = my_association_table_1.parent_id
      AND my_association_table_1.child_id = <some id>
      ```

      여기서 `<some id>`는 `other`의 기본 키입니다. 위에서 알 수 있듯이, OR로 결합된 여러 [`Comparator.contains()`](#sqlalchemy.orm.RelationshipProperty.Comparator.contains "sqlalchemy.orm.RelationshipProperty.Comparator.contains") 표현식과 같이 단순한 AND 결합을 넘어서는 쿼리에서 사용하면 [`Comparator.contains()`](#sqlalchemy.orm.RelationshipProperty.Comparator.contains "sqlalchemy.orm.RelationshipProperty.Comparator.contains")는 다대다 컬렉션과 함께 동작하지 **않습니다**. 이러한 경우에는 대신 서브쿼리나 명시적 “외부 조인”을 사용해야 합니다. EXISTS를 사용하는 성능이 더 낮은 대안은 [`Comparator.any()`](#sqlalchemy.orm.RelationshipProperty.Comparator.any "sqlalchemy.orm.RelationshipProperty.Comparator.any")를 참고하고, 외부 조인 구성에 관한 자세한 내용은 [`Query.outerjoin()`](queryguide/query.md#sqlalchemy.orm.Query.outerjoin "sqlalchemy.orm.Query.outerjoin") 및 [조인](queryguide/select.md#orm-queryguide-joins)를 참고하세요.

      이 연산자는 kwargs를 무시할 수 있지만 API 일관성을 위해 필요합니다.

    ***attribute* [`sqlalchemy.orm.RelationshipProperty.Comparator.`](#sqlalchemy.orm.RelationshipProperty.Comparator)entity*: _InternalEntityType[_PT]***
      이 [`Comparator`](#sqlalchemy.orm.RelationshipProperty.Comparator "sqlalchemy.orm.RelationshipProperty.Comparator")가 참조하는 대상 엔티티입니다.

      이는 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 또는 [`AliasedInsp`](queryguide/api.md#sqlalchemy.orm.util.AliasedInsp "sqlalchemy.orm.util.AliasedInsp") 객체입니다.

      이는 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 “대상” 또는 “원격” 쪽입니다.

    ***method* [`sqlalchemy.orm.RelationshipProperty.Comparator.`](#sqlalchemy.orm.RelationshipProperty.Comparator)has(*criterion: _ColumnExpressionArgument[bool] | None = None*, *kwargs: Any*) → [ColumnElement](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[bool]**
      EXISTS를 사용하여 특정 기준에 대해 스칼라 참조를 테스트하는 표현식을 생성합니다.

      다음과 같은 표현식은:

      ```python
      session.query(MyClass).filter(
          MyClass.somereference.has(SomeRelated.x == 2)
      )
      ```

      다음과 같은 쿼리를 생성합니다.

      ```sql
      SELECT * FROM my_table WHERE
      EXISTS (SELECT 1 FROM related WHERE
      related.id==my_table.related_id AND related.x=2)
      ```

      [`Comparator.has()`](#sqlalchemy.orm.RelationshipProperty.Comparator.has "sqlalchemy.orm.RelationshipProperty.Comparator.has")는 상관 서브쿼리를 사용하므로, 큰 대상 테이블과 비교할 때 조인을 사용하는 것보다 성능이 훨씬 떨어집니다.

      [`Comparator.has()`](#sqlalchemy.orm.RelationshipProperty.Comparator.has "sqlalchemy.orm.RelationshipProperty.Comparator.has")는 스칼라 참조, 즉 `uselist=False`인 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에만 유효합니다. 컬렉션 참조에는 [`Comparator.any()`](#sqlalchemy.orm.RelationshipProperty.Comparator.any "sqlalchemy.orm.RelationshipProperty.Comparator.any")를 사용하세요.

    ***method* [`sqlalchemy.orm.RelationshipProperty.Comparator.`](#sqlalchemy.orm.RelationshipProperty.Comparator)in_(*other: Any*) → NoReturn**
      IN 절을 생성합니다. 현재 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 기반 어트리뷰트에는 구현되어 있지 않습니다.

    ***attribute* [`sqlalchemy.orm.RelationshipProperty.Comparator.`](#sqlalchemy.orm.RelationshipProperty.Comparator)mapper*: [Mapper](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")[_PT]***
      이 [`Comparator`](#sqlalchemy.orm.RelationshipProperty.Comparator "sqlalchemy.orm.RelationshipProperty.Comparator")가 참조하는 대상 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")입니다.

      이는 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 “대상” 또는 “원격” 쪽입니다.

    ***method* [`sqlalchemy.orm.RelationshipProperty.Comparator.`](#sqlalchemy.orm.RelationshipProperty.Comparator)of_type(*class_: _EntityType[Any]*) → [PropComparator](#sqlalchemy.orm.PropComparator "sqlalchemy.orm.PropComparator")[_PT]**
      이 객체를 다형적 서브클래스를 기준으로 재정의합니다.

      예제는 [`PropComparator.of_type()`](#sqlalchemy.orm.PropComparator.of_type "sqlalchemy.orm.PropComparator.of_type")을 참고하세요.

  ***attribute* [`sqlalchemy.orm.RelationshipProperty.`](#sqlalchemy.orm.RelationshipProperty)cascade**
    이 [`RelationshipProperty`](#sqlalchemy.orm.RelationshipProperty "sqlalchemy.orm.RelationshipProperty")의 현재 캐스케이드 설정을 반환합니다.

  ***method* [`sqlalchemy.orm.RelationshipProperty.`](#sqlalchemy.orm.RelationshipProperty)cascade_iterator(*type_: str*, *state: [InstanceState](#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")[Any]*, *dict_: _InstanceDict*, *visited_states: Set[[InstanceState](#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")[Any]]*, *halt_on: Callable[[[InstanceState](#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")[Any]], bool] | None = None*) → Iterator[[Tuple](../core/sqlelement.md#sqlalchemy.sql.expression.Tuple "sqlalchemy.sql.expression.Tuple")[Any, [Mapper](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")[Any], [InstanceState](#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")[Any], _InstanceDict]]**
    이 MapperProperty부터 시작하여 특정 ‘cascade’에 대해 주어진 인스턴스와 관련된 인스턴스를 순회합니다.

    3-튜플 (instance, mapper, state)의 이터레이터를 반환합니다.

    cascade_iterator가 호출되기 전에 이 MapperProperty의 ‘cascade’ 컬렉션에서 주어진 타입을 먼저 확인한다는 점에 유의하세요.

    이 메서드는 일반적으로 Relationship에만 적용됩니다.

  ***method* [`sqlalchemy.orm.RelationshipProperty.`](#sqlalchemy.orm.RelationshipProperty)declarative_scan(*decl_scan: _DeclarativeMapperConfig*, *registry: _RegistryType*, *cls: Type[Any]*, *originating_module: str | None*, *key: str*, *mapped_container: Type[[Mapped](#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")[Any]] | None*, *annotation: _AnnotationScanType | None*, *extracted_mapped_annotation: _AnnotationScanType | None*, *is_dataclass_field: bool*) → None**
    이른 선언형 스캔 시점에 클래스별 초기화를 수행합니다.

    버전 2.0에 추가.

  ***method* [`sqlalchemy.orm.RelationshipProperty.`](#sqlalchemy.orm.RelationshipProperty)do_init() → None**
    매퍼 생성 후 단계에서 서브클래스별 초기화를 수행합니다.

    이는 `MapperProperty` 객체의 init() 메서드가 호출하는 템플릿 메서드입니다.

  ***attribute* [`sqlalchemy.orm.RelationshipProperty.`](#sqlalchemy.orm.RelationshipProperty)entity**
    이 [`RelationshipProperty`](#sqlalchemy.orm.RelationshipProperty "sqlalchemy.orm.RelationshipProperty")가 참조하는 클래스 또는 별칭이 지정된 클래스의 inspect()인 대상 매핑된 엔티티를 반환합니다.

  ***method* [`sqlalchemy.orm.RelationshipProperty.`](#sqlalchemy.orm.RelationshipProperty)instrument_class(*mapper: [Mapper](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")[Any]*) → None**
    이 MapperProperty가 관리하는 클래스 어트리뷰트의 계측을 시작하기 위해 Mapper가 프로퍼티에 호출하는 훅입니다.

    여기서 MapperProperty는 일반적으로 InstrumentedAttribute를 설정하기 위해 attributes 모듈을 호출합니다.

    이 단계는 InstrumentedAttribute를 설정하는 두 단계 중 첫 번째이며, 매퍼 설정 과정의 초기에 호출됩니다.

    두 번째 단계는 일반적으로 post_instrument_class() 훅을 통해 StrategizedProperty에서 호출되는 init_class_attribute 단계입니다. 이 단계는 MapperProperty가 수행해야 하는 영속성 관리의 종류(예: 스칼라, 객체, 컬렉션 등)를 결정한 후 정해진 추가 상태를 InstrumentedAttribute(구체적으로는 “impl”)에 할당합니다.

  ***attribute* [`sqlalchemy.orm.RelationshipProperty.`](#sqlalchemy.orm.RelationshipProperty)mapper**
    이 [`RelationshipProperty`](#sqlalchemy.orm.RelationshipProperty "sqlalchemy.orm.RelationshipProperty")의 대상 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")를 반환합니다.

  ***method* [`sqlalchemy.orm.RelationshipProperty.`](#sqlalchemy.orm.RelationshipProperty)merge(*session: [Session](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")*, *source_state: [InstanceState](#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")[Any]*, *source_dict: _InstanceDict*, *dest_state: [InstanceState](#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")[Any]*, *dest_dict: _InstanceDict*, *load: bool*, *_recursive: Dict[Any, object]*, *_resolve_conflict_map: Dict[_IdentityKeyType[Any], object]*) → None**
    이 `MapperProperty`가 나타내는 어트리뷰트를 원본 객체에서 대상 객체로 병합합니다.

***class* sqlalchemy.orm.SQLORMExpression**
  *상속 원본*: `sqlalchemy.orm.base.SQLORMOperations`, [`sqlalchemy.sql.expression.SQLColumnExpression`](../core/sqlelement.md#sqlalchemy.sql.expression.SQLColumnExpression "sqlalchemy.sql.expression.SQLColumnExpression"), `sqlalchemy.util.langhelpers.TypingOnly`

  SQL 표현식 구성의 맥락에서, 모든 ORM 수준 어트리뷰트 또는 이를 대신하는 객체를 나타내는 데 사용할 수 있는 타입입니다.

  [`SQLORMExpression`](#sqlalchemy.orm.SQLORMExpression "sqlalchemy.orm.SQLORMExpression")은 Core [`SQLColumnExpression`](../core/sqlelement.md#sqlalchemy.sql.expression.SQLColumnExpression "sqlalchemy.sql.expression.SQLColumnExpression")을 확장하여 [`PropComparator.of_type()`](#sqlalchemy.orm.PropComparator.of_type "sqlalchemy.orm.PropComparator.of_type")과 같은 ORM에 특정한 추가 SQL 메서드를 더하며, [`InstrumentedAttribute`](#sqlalchemy.orm.InstrumentedAttribute "sqlalchemy.orm.InstrumentedAttribute")의 기본 클래스에 속합니다. ORM 수준 어트리뷰트 표현식으로 동작해야 하는 인수나 반환값을 나타내기 위해 [**PEP 484**](https://peps.python.org/pep-0484/) 타입 지정에서 사용할 수 있습니다.

  버전 2.0.0b4에 추가.

***class* sqlalchemy.orm.Synonym**
  *상속 원본*: [`sqlalchemy.orm.descriptor_props.SynonymProperty`](#sqlalchemy.orm.SynonymProperty "sqlalchemy.orm.descriptor_props.SynonymProperty"), `sqlalchemy.orm.base._DeclarativeMapped`

  [`SynonymProperty`](#sqlalchemy.orm.SynonymProperty "sqlalchemy.orm.SynonymProperty") 클래스의 선언형 프런트엔드입니다.

  공개 생성자는 [`synonym()`](mapped_attributes.md#sqlalchemy.orm.synonym "sqlalchemy.orm.synonym") 함수입니다.

  버전 2.0에서 변경: [`SynonymProperty`](#sqlalchemy.orm.SynonymProperty "sqlalchemy.orm.SynonymProperty")의 선언형 호환 서브클래스로 [`Synonym`](#sqlalchemy.orm.Synonym "sqlalchemy.orm.Synonym")을 추가했습니다

  더 보기

  [동의어](mapped_attributes.md#synonyms) - 동의어 개요

***class* sqlalchemy.orm.SynonymProperty**
  *상속 원본*: `sqlalchemy.orm.descriptor_props.DescriptorProperty`

  어트리뷰트가 다른 어트리뷰트의 값과 표현식 동작을 그대로 비춘다는 점에서, 어트리뷰트 이름을 매핑된 프로퍼티의 동의어로 표시합니다.

  [`Synonym`](#sqlalchemy.orm.Synonym "sqlalchemy.orm.Synonym")은 [`synonym()`](mapped_attributes.md#sqlalchemy.orm.synonym "sqlalchemy.orm.synonym") 함수를 사용하여 생성합니다.

  더 보기

  [동의어](mapped_attributes.md#synonyms) - 동의어 개요

  | Member Name | 설명 |
  | --- | --- |
  | [doc](#sqlalchemy.orm.SynonymProperty.doc) | 선택적 문서 문자열 |
  | [info](#sqlalchemy.orm.SynonymProperty.info) | 객체와 연관된 정보 딕셔너리이며, 사용자 정의 데이터를 이 [`InspectionAttr`](#sqlalchemy.orm.InspectionAttr "sqlalchemy.orm.InspectionAttr")과 연관시킬 수 있게 합니다. |
  | [key](#sqlalchemy.orm.SynonymProperty.key) | 클래스 어트리뷰트의 이름 |
  | [parent](#sqlalchemy.orm.SynonymProperty.parent) | 이 프로퍼티를 관리하는 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")입니다. |
  | [set_parent](#sqlalchemy.orm.SynonymProperty.set_parent)() | 이 MapperProperty를 참조하는 부모 매퍼를 설정합니다. |
  | [uses_objects](#sqlalchemy.orm.SynonymProperty.uses_objects) |  |

  ***attribute* [`sqlalchemy.orm.SynonymProperty.`](#sqlalchemy.orm.SynonymProperty)doc*: str | None***
    *상속 원본*: `DescriptorProperty`의 `DescriptorProperty.doc` 어트리뷰트

    선택적 문서 문자열

  ***attribute* [`sqlalchemy.orm.SynonymProperty.`](#sqlalchemy.orm.SynonymProperty)info*: _InfoType***
    *상속 원본*: [`MapperProperty`](#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")의 [`MapperProperty.info`](#sqlalchemy.orm.MapperProperty.info "sqlalchemy.orm.MapperProperty.info") 어트리뷰트

    객체와 연관된 정보 딕셔너리이며, 사용자 정의 데이터를 이 [`InspectionAttr`](#sqlalchemy.orm.InspectionAttr "sqlalchemy.orm.InspectionAttr")과 연관시킬 수 있게 합니다.

    딕셔너리는 처음 접근할 때 생성됩니다. 또는 [`column_property()`](mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property"), [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship"), [`composite()`](composites.md#sqlalchemy.orm.composite "sqlalchemy.orm.composite") 함수의 생성자 인수로 지정할 수 있습니다.

    더 보기

    [`QueryableAttribute.info`](#sqlalchemy.orm.QueryableAttribute.info "sqlalchemy.orm.QueryableAttribute.info")

    [`SchemaItem.info`](../core/metadata.md#sqlalchemy.schema.SchemaItem.info "sqlalchemy.schema.SchemaItem.info")

  ***attribute* [`sqlalchemy.orm.SynonymProperty.`](#sqlalchemy.orm.SynonymProperty)key*: str***
    *상속 원본*: [`MapperProperty`](#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")의 [`MapperProperty.key`](#sqlalchemy.orm.MapperProperty.key "sqlalchemy.orm.MapperProperty.key") 어트리뷰트

    클래스 어트리뷰트의 이름

  ***attribute* [`sqlalchemy.orm.SynonymProperty.`](#sqlalchemy.orm.SynonymProperty)parent*: [Mapper](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")[Any]***
    *상속 원본*: [`MapperProperty`](#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")의 [`MapperProperty.parent`](#sqlalchemy.orm.MapperProperty.parent "sqlalchemy.orm.MapperProperty.parent") 어트리뷰트

    이 프로퍼티를 관리하는 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")입니다.

  ***method* [`sqlalchemy.orm.SynonymProperty.`](#sqlalchemy.orm.SynonymProperty)set_parent(*parent: [Mapper](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")[Any]*, *init: bool*) → None**
    이 MapperProperty를 참조하는 부모 매퍼를 설정합니다.

    이 메서드는 매퍼가 처음 알려질 때 추가 설정을 수행하기 위해 일부 서브클래스가 재정의합니다.

  ***attribute* [`sqlalchemy.orm.SynonymProperty.`](#sqlalchemy.orm.SynonymProperty)uses_objects**

***class* sqlalchemy.orm.QueryContext**
  ***class* default_load_options**
    *상속 원본*: `sqlalchemy.sql.expression.Options`

***class* sqlalchemy.orm.QueryableAttribute**
  *상속 원본*: `sqlalchemy.orm.base._DeclarativeMapped`, [`sqlalchemy.orm.base.SQLORMExpression`](#sqlalchemy.orm.SQLORMExpression "sqlalchemy.orm.base.SQLORMExpression"), [`sqlalchemy.orm.base.InspectionAttr`](#sqlalchemy.orm.InspectionAttr "sqlalchemy.orm.base.InspectionAttr"), [`sqlalchemy.orm.PropComparator`](#sqlalchemy.orm.PropComparator "sqlalchemy.orm.PropComparator"), `sqlalchemy.sql.roles.JoinTargetRole`, `sqlalchemy.sql.roles.OnClauseRole`, `sqlalchemy.sql.expression.Immutable`, `sqlalchemy.sql.cache_key.SlotsMemoizedHasCacheKey`, `sqlalchemy.util.langhelpers.MemoizedSlots`, `sqlalchemy.event.registry.EventTarget`

  [`MapperProperty`](#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty") 객체를 대신하여 어트리뷰트 이벤트를 가로채는 [디스크립터](../glossary.md#term-descriptor) 객체의 기본 클래스입니다. 실제 [`MapperProperty`](#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")는 `QueryableAttribute.property` 어트리뷰트를 통해 접근할 수 있습니다.

  더 보기

  [`InstrumentedAttribute`](#sqlalchemy.orm.InstrumentedAttribute "sqlalchemy.orm.InstrumentedAttribute")

  [`MapperProperty`](#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")

  [`Mapper.all_orm_descriptors`](mapping_api.md#sqlalchemy.orm.Mapper.all_orm_descriptors "sqlalchemy.orm.Mapper.all_orm_descriptors")

  [`Mapper.attrs`](mapping_api.md#sqlalchemy.orm.Mapper.attrs "sqlalchemy.orm.Mapper.attrs")

  | Member Name | 설명 |
  | --- | --- |
  | [adapt_to_entity](#sqlalchemy.orm.QueryableAttribute.adapt_to_entity)() | 대응하는 표현식을 생성하기 위해 주어진 [`AliasedInsp`](queryguide/api.md#sqlalchemy.orm.util.AliasedInsp "sqlalchemy.orm.util.AliasedInsp")를 사용할 이 PropComparator의 복사본을 반환합니다. |
  | [and_](#sqlalchemy.orm.QueryableAttribute.and_)() | 이 관계 어트리뷰트가 나타내는 ON 절에 추가 기준을 더합니다. |
  | [expression](#sqlalchemy.orm.QueryableAttribute.expression) | 이 [`QueryableAttribute`](#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.QueryableAttribute")가 나타내는 SQL 표현식 객체입니다. |
  | [info](#sqlalchemy.orm.QueryableAttribute.info) | 기반 SQL 요소의 ‘info’ 딕셔너리를 반환합니다. |
  | [is_attribute](#sqlalchemy.orm.QueryableAttribute.is_attribute) | 이 객체가 Python [디스크립터](../glossary.md#term-descriptor)이면 True입니다. |
  | [of_type](#sqlalchemy.orm.QueryableAttribute.of_type)() | 이 객체를 다형적 서브클래스, [`with_polymorphic()`](queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 구성 요소 또는 [`aliased()`](queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소를 기준으로 재정의합니다. |
  | [operate](#sqlalchemy.orm.QueryableAttribute.operate)() | 인수에 대해 연산합니다. |
  | [parent](#sqlalchemy.orm.QueryableAttribute.parent) | 부모를 나타내는 검사 인스턴스를 반환합니다. |
  | [reverse_operate](#sqlalchemy.orm.QueryableAttribute.reverse_operate)() | 인수에 대해 역방향으로 연산합니다. |

  ***method* [`sqlalchemy.orm.QueryableAttribute.`](#sqlalchemy.orm.QueryableAttribute)adapt_to_entity(*adapt_to_entity: [AliasedInsp](queryguide/api.md#sqlalchemy.orm.util.AliasedInsp "sqlalchemy.orm.util.AliasedInsp")[Any]*) → Self**
    대응하는 표현식을 생성하기 위해 주어진 [`AliasedInsp`](queryguide/api.md#sqlalchemy.orm.util.AliasedInsp "sqlalchemy.orm.util.AliasedInsp")를 사용할 이 PropComparator의 복사본을 반환합니다.

  ***method* [`sqlalchemy.orm.QueryableAttribute.`](#sqlalchemy.orm.QueryableAttribute)and_(clauses: _ColumnExpressionArgument[bool]*) → [QueryableAttribute](#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.QueryableAttribute")[bool]**
    이 관계 어트리뷰트가 나타내는 ON 절에 추가 기준을 더합니다.

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(User).join(
        User.addresses.and_(Address.email_address != "foo")
    )

    stmt = select(User).options(
        joinedload(User.addresses.and_(Address.email_address != "foo"))
    )
    ```

    버전 1.4에 추가.

    더 보기

    [관계를 사용자 정의 ON 기준과 결합하기](queryguide/select.md#orm-queryguide-join-on-augmented)

    [로더 옵션에 기준 추가하기](queryguide/relationships.md#loader-option-criteria)

    [`with_loader_criteria()`](queryguide/api.md#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria")

  ***attribute* [`sqlalchemy.orm.QueryableAttribute.`](#sqlalchemy.orm.QueryableAttribute)expression*: [ColumnElement](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[_T_co]***
    이 [`QueryableAttribute`](#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.QueryableAttribute")가 나타내는 SQL 표현식 객체입니다.

    이는 일반적으로 열 표현식을 나타내는 [`ColumnElement`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 서브클래스의 인스턴스입니다.

  ***attribute* [`sqlalchemy.orm.QueryableAttribute.`](#sqlalchemy.orm.QueryableAttribute)info**
    기반 SQL 요소의 ‘info’ 딕셔너리를 반환합니다.

    여기의 동작은 다음과 같습니다.

    - 어트리뷰트가 열에 매핑된 프로퍼티, 즉 스키마 수준 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체에 직접 매핑된 [`ColumnProperty`](#sqlalchemy.orm.ColumnProperty "sqlalchemy.orm.ColumnProperty")이면, 이 어트리뷰트는 core 수준 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체와 연관된 [`SchemaItem.info`](../core/metadata.md#sqlalchemy.schema.SchemaItem.info "sqlalchemy.schema.SchemaItem.info") 딕셔너리를 반환합니다.
    - 어트리뷰트가 [`ColumnProperty`](#sqlalchemy.orm.ColumnProperty "sqlalchemy.orm.ColumnProperty")이지만 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이 아닌 다른 종류의 SQL 표현식에 매핑되어 있으면, SQL 표현식 자체에 고유한 `.info` 어트리뷰트가 없다고 가정할 때(사용자 정의 SQL 구성 요소가 이를 정의하지 않은 한 그래야 합니다) 어트리뷰트는 [`ColumnProperty`](#sqlalchemy.orm.ColumnProperty "sqlalchemy.orm.ColumnProperty")와 직접 연관된 [`MapperProperty.info`](#sqlalchemy.orm.MapperProperty.info "sqlalchemy.orm.MapperProperty.info") 딕셔너리를 참조합니다.
    - 어트리뷰트가 [`Relationship`](#sqlalchemy.orm.Relationship "sqlalchemy.orm.Relationship")을 포함한 다른 종류의 [`MapperProperty`](#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")를 참조하면, 어트리뷰트는 해당 [`MapperProperty`](#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")와 연관된 [`MapperProperty.info`](#sqlalchemy.orm.MapperProperty.info "sqlalchemy.orm.MapperProperty.info") 딕셔너리를 참조합니다.
    - [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")과 직접 연관된 [`ColumnProperty`](#sqlalchemy.orm.ColumnProperty "sqlalchemy.orm.ColumnProperty")의 경우를 포함하여 [`MapperProperty`](#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")의 [`MapperProperty.info`](#sqlalchemy.orm.MapperProperty.info "sqlalchemy.orm.MapperProperty.info") 딕셔너리에 무조건 접근하려면, `QueryableAttribute.property` 어트리뷰트를 사용하여 `MyClass.someattribute.property.info`와 같이 어트리뷰트를 참조할 수 있습니다.

    더 보기

    [`SchemaItem.info`](../core/metadata.md#sqlalchemy.schema.SchemaItem.info "sqlalchemy.schema.SchemaItem.info")

    [`MapperProperty.info`](#sqlalchemy.orm.MapperProperty.info "sqlalchemy.orm.MapperProperty.info")

  ***attribute* [`sqlalchemy.orm.QueryableAttribute.`](#sqlalchemy.orm.QueryableAttribute)is_attribute *= True***
    이 객체가 Python [디스크립터](../glossary.md#term-descriptor)이면 True입니다.

    이는 여러 타입 중 하나를 참조할 수 있습니다. 보통 [`MapperProperty`](#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")를 대신하여 어트리뷰트 이벤트를 처리하는 [`QueryableAttribute`](#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.QueryableAttribute")입니다. 그러나 [`AssociationProxy`](extensions/associationproxy.md#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy")나 [`hybrid_property`](extensions/hybrid.md#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property") 같은 확장 타입일 수도 있습니다. [`InspectionAttr.extension_type`](#sqlalchemy.orm.InspectionAttr.extension_type "sqlalchemy.orm.InspectionAttr.extension_type")은 특정 하위 타입을 식별하는 상수를 참조합니다.

    더 보기

    [`Mapper.all_orm_descriptors`](mapping_api.md#sqlalchemy.orm.Mapper.all_orm_descriptors "sqlalchemy.orm.Mapper.all_orm_descriptors")

  ***method* [`sqlalchemy.orm.QueryableAttribute.`](#sqlalchemy.orm.QueryableAttribute)of_type(*entity: _EntityType[_T]*) → [QueryableAttribute](#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.QueryableAttribute")[_T]**
    이 객체를 다형적 서브클래스, [`with_polymorphic()`](queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 구성 요소 또는 [`aliased()`](queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소를 기준으로 재정의합니다.

    추가 기준을 평가할 수 있는 새 PropComparator를 반환합니다.

    e.g.:

    ```python
    query.join(Company.employees.of_type(Engineer)).filter(
        Engineer.name == "foo"
    )
    ```

    **매개변수:**
      **class_** – 기준이 이 특정 서브클래스에 대한 것임을 나타내는 클래스 또는 매퍼입니다.

    더 보기

    [관계를 사용하여 별칭 대상 사이를 조인하기](queryguide/select.md#orm-queryguide-joining-relationships-aliased) - [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)에 있음

    [특정 하위 타입이나 with_polymorphic() 엔티티에 조인하기](queryguide/inheritance.md#inheritance-of-type)

  ***method* [`sqlalchemy.orm.QueryableAttribute.`](#sqlalchemy.orm.QueryableAttribute)operate(*op: OperatorType*, other: Any*, *kwargs: Any*) → [ColumnElement](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[Any]**
    인수에 대해 연산합니다.

    이는 가장 낮은 수준의 연산이며, 기본적으로 `NotImplementedError`를 발생시킵니다.

    서브클래스에서 이를 재정의하면 모든 연산에 공통 동작을 적용할 수 있습니다. 예를 들어 좌변과 우변에 `func.lower()`를 적용하도록 [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")를 재정의하면 다음과 같습니다:

    ```python
    class MyComparator(ColumnOperators):
        def operate(self, op, other, **kwargs):
            return op(func.lower(self), func.lower(other), **kwargs)
    ```

    **매개변수:**
      - **op** – 연산자 콜러블입니다.
      - ***other** – 연산의 ‘다른’ 쪽입니다. 대부분의 연산에서는 단일 스칼라입니다.
      - ****kwargs** – 수정자입니다. `ColumnOperators.contains()` 같은 특수 연산자가 전달할 수 있습니다.

  ***attribute* [`sqlalchemy.orm.QueryableAttribute.`](#sqlalchemy.orm.QueryableAttribute)parent*: _InternalEntityType[Any]***
    부모를 나타내는 검사 인스턴스를 반환합니다.

    이는 이 어트리뷰트가 연관된 부모 엔티티의 성격에 따라 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 또는 [`AliasedInsp`](queryguide/api.md#sqlalchemy.orm.util.AliasedInsp "sqlalchemy.orm.util.AliasedInsp")의 인스턴스입니다.

  ***method* [`sqlalchemy.orm.QueryableAttribute.`](#sqlalchemy.orm.QueryableAttribute)reverse_operate(*op: OperatorType*, *other: Any*, *kwargs: Any*) → [ColumnElement](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[Any]**
    인수에 대해 역방향으로 연산합니다.

    사용법은 [`operate()`](#sqlalchemy.orm.QueryableAttribute.operate "sqlalchemy.orm.QueryableAttribute.operate")와 같습니다.

***class* sqlalchemy.orm.UOWTransaction**
  작업 단위 플러시 연산의 내부 상태를 관리합니다.

  | Member Name | 설명 |
  | --- | --- |
  | [filter_states_for_dep](#sqlalchemy.orm.UOWTransaction.filter_states_for_dep)() | 주어진 InstanceState 리스트를 주어진 DependencyProcessor와 관련된 것으로 필터링합니다. |
  | [finalize_flush_changes](#sqlalchemy.orm.UOWTransaction.finalize_flush_changes)() | flush()가 성공한 후 처리된 객체를 깨끗한 상태 / 삭제된 상태로 표시합니다. |
  | [get_attribute_history](#sqlalchemy.orm.UOWTransaction.get_attribute_history)() | 결과 캐싱을 포함하는 attributes.get_state_history()의 퍼사드입니다. |
  | [is_deleted](#sqlalchemy.orm.UOWTransaction.is_deleted)() | 이 uowtransaction 안에서 주어진 상태가 삭제된 것으로 표시되어 있으면 `True`를 반환합니다. |
  | [remove_state_actions](#sqlalchemy.orm.UOWTransaction.remove_state_actions)() | uowtransaction에서 상태에 대한 대기 중인 동작을 제거합니다. |
  | [was_already_deleted](#sqlalchemy.orm.UOWTransaction.was_already_deleted)() | 주어진 상태가 만료되었고 이전에 삭제되었으면 `True`를 반환합니다. |

  ***method* [`sqlalchemy.orm.UOWTransaction.`](#sqlalchemy.orm.UOWTransaction)filter_states_for_dep(*dep*, *states*)**
    주어진 InstanceState 리스트를 주어진 DependencyProcessor와 관련된 것으로 필터링합니다.

  ***method* [`sqlalchemy.orm.UOWTransaction.`](#sqlalchemy.orm.UOWTransaction)finalize_flush_changes() → None**
    flush()가 성공한 후 처리된 객체를 깨끗한 상태 / 삭제된 상태로 표시합니다.

    이 메서드는 execute() 메서드가 성공하고 트랜잭션이 커밋된 후 flush() 메서드 안에서 호출됩니다.

  ***method* [`sqlalchemy.orm.UOWTransaction.`](#sqlalchemy.orm.UOWTransaction)get_attribute_history(*state*, *key*, *passive=symbol('PASSIVE_NO_INITIALIZE')*)**
    결과 캐싱을 포함하는 attributes.get_state_history()의 퍼사드입니다.

  ***method* [`sqlalchemy.orm.UOWTransaction.`](#sqlalchemy.orm.UOWTransaction)is_deleted(*state*)**
    이 uowtransaction 안에서 주어진 상태가 삭제된 것으로 표시되어 있으면 `True`를 반환합니다.

  ***method* [`sqlalchemy.orm.UOWTransaction.`](#sqlalchemy.orm.UOWTransaction)remove_state_actions(*state*)**
    uowtransaction에서 상태에 대한 대기 중인 동작을 제거합니다.

  ***method* [`sqlalchemy.orm.UOWTransaction.`](#sqlalchemy.orm.UOWTransaction)was_already_deleted(*state*)**
    주어진 상태가 만료되었고 이전에 삭제되었으면 `True`를 반환합니다.
