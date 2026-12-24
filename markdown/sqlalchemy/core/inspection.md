<!-- 원문: https://docs.sqlalchemy.org/en/21/core/inspection.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 런타임 검사 API

검사 모듈은 Core와 ORM 모두에 걸쳐 다양한 SQLAlchemy 객체에 관한 런타임 정보를 제공하는 [`inspect()`](#sqlalchemy.inspect "sqlalchemy.inspect") 함수를 제공합니다.

[`inspect()`](#sqlalchemy.inspect "sqlalchemy.inspect") 함수는 메모리 내 객체의 구성과 구조를 보기 위한 SQLAlchemy 공개 API의 진입점입니다. [`inspect()`](#sqlalchemy.inspect "sqlalchemy.inspect")에 전달하는 객체의 타입에 따라, 반환 값은 알려진 인터페이스를 제공하는 관련 객체이거나, 많은 경우 객체 자체입니다.

[`inspect()`](#sqlalchemy.inspect "sqlalchemy.inspect")의 근거는 두 가지입니다. 하나는 [`Inspector.from_engine()`](reflection.md#sqlalchemy.engine.reflection.Inspector.from_engine "sqlalchemy.engine.reflection.Inspector.from_engine")(1.4에서 사용 중단), [`instance_state()`](../orm/session_api.md#sqlalchemy.orm.attributes.instance_state "sqlalchemy.orm.attributes.instance_state"), [`class_mapper()`](../orm/mapping_api.md#sqlalchemy.orm.class_mapper "sqlalchemy.orm.class_mapper") 등 SQLAlchemy의 매우 다양한 “정보 얻기” 함수를 알아야 할 필요를 대체한다는 것입니다. 다른 하나는 [`inspect()`](#sqlalchemy.inspect "sqlalchemy.inspect")의 반환 값이 문서화된 API를 따르는 것이 보장되므로, SQLAlchemy 구성을 바탕으로 만드는 서드파티 도구를 상위 호환되는 방식으로 만들 수 있다는 것입니다.

| 객체 이름 | 설명 |
| --- | --- |
| [inspect](#sqlalchemy.inspect)(subject[, raiseerr]) | 주어진 대상에 대한 검사 객체를 만듭니다. |

***function* sqlalchemy.inspect(*subject: Any*, *raiseerr: bool = True*) → Any**
  주어진 대상에 대한 검사 객체를 만듭니다.

  경우에 따라 반환된 값은 [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체를 전달한 경우처럼 주어진 것과 같은 객체일 수 있습니다. 다른 경우에는 주어진 객체에 등록된 검사 타입의 인스턴스가 됩니다. 예를 들어 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 전달하면 [`Inspector`](reflection.md#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector") 객체가 반환됩니다.

  **매개변수:**
    - **subject** – 검사할 대상입니다.
    - **raiseerr** – `True`일 때 주어진 대상이 알려진 SQLAlchemy 검사 타입에 대응하지 않으면 [`sqlalchemy.exc.NoInspectionAvailable`](exceptions.md#sqlalchemy.exc.NoInspectionAvailable "sqlalchemy.exc.NoInspectionAvailable")이 발생합니다. `False`이면 `None`이 반환됩니다.

## 사용 가능한 검사 대상

아래는 가장 흔한 검사 대상 다수의 목록입니다.

- `Connectable`(즉 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine"), [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")) - [`Inspector`](reflection.md#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector") 객체를 반환합니다.
- [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") - [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table"), [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 포함한 모든 SQL 표현식 구성 요소는 그 자체가 검사 객체 역할을 합니다. 즉 이러한 객체를 [`inspect()`](#sqlalchemy.inspect "sqlalchemy.inspect")에 전달하면 자기 자신을 반환합니다.
- `object` - ORM은 주어진 객체에 매핑이 있는지 확인합니다. 있으면 객체의 매핑된 상태를 나타내는 [`InstanceState`](../orm/internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")가 반환됩니다. [`InstanceState`](../orm/internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")는 [`AttributeState`](../orm/internals.md#sqlalchemy.orm.AttributeState "sqlalchemy.orm.AttributeState") 인터페이스를 통한 어트리뷰트별 상태와, [`History`](../orm/session_api.md#sqlalchemy.orm.attributes.History "sqlalchemy.orm.attributes.History") 객체를 통한 어트리뷰트의 플러시별 “기록”에 대한 접근도 제공합니다.

  더 보기

  [매핑된 인스턴스 인스펙션](../orm/mapping_styles.md#orm-mapper-inspection-instancestate)
- `type`(즉 클래스) - ORM은 주어진 클래스에 매핑이 있는지 확인합니다. 있으면 그 클래스의 [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 반환됩니다.

  더 보기

  [Mapper 객체 인스펙션](../orm/mapping_styles.md#orm-mapper-inspection-mapper)
- 매핑된 어트리뷰트 - `inspect(MyClass.some_attribute)`처럼 매핑된 어트리뷰트를 [`inspect()`](#sqlalchemy.inspect "sqlalchemy.inspect")에 전달하면, 매핑된 클래스와 연관된 [디스크립터](../glossary.md#term-descriptor)인 [`QueryableAttribute`](../orm/internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.QueryableAttribute") 객체를 반환합니다. 이 디스크립터는 `QueryableAttribute.property` 어트리뷰트를 통해 보통 [`ColumnProperty`](../orm/internals.md#sqlalchemy.orm.ColumnProperty "sqlalchemy.orm.ColumnProperty")나 [`RelationshipProperty`](../orm/internals.md#sqlalchemy.orm.RelationshipProperty "sqlalchemy.orm.RelationshipProperty")의 인스턴스인 [`MapperProperty`](../orm/internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")를 참조합니다.
- [`AliasedClass`](../orm/queryguide/api.md#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass") - [`AliasedInsp`](../orm/queryguide/api.md#sqlalchemy.orm.util.AliasedInsp "sqlalchemy.orm.util.AliasedInsp") 객체를 반환합니다.
