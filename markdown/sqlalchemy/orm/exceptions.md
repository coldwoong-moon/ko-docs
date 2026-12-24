<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/exceptions.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# ORM 예외

SQLAlchemy ORM 예외입니다.

| 객체 이름 | 설명 |
| --- | --- |
| [ConcurrentModificationError](#sqlalchemy.orm.exc.ConcurrentModificationError) | [`StaleDataError`](#sqlalchemy.orm.exc.StaleDataError "sqlalchemy.orm.exc.StaleDataError")의 별칭 |
| [NO_STATE](#sqlalchemy.orm.exc.NO_STATE) | 계측 구현이 일으킬 수 있는 예외 타입입니다. |

***attribute* [`sqlalchemy.orm.exc..`](#sqlalchemy.orm.exc.)sqlalchemy.orm.exc.ConcurrentModificationError**
  [`StaleDataError`](#sqlalchemy.orm.exc.StaleDataError "sqlalchemy.orm.exc.StaleDataError")의 별칭

***exception* sqlalchemy.orm.exc.DetachedInstanceError**
  *상속 원본*: [`sqlalchemy.exc.SQLAlchemyError`](../core/exceptions.md#sqlalchemy.exc.SQLAlchemyError "sqlalchemy.exc.SQLAlchemyError")

  분리된 매핑된 인스턴스의 로드되지 않은 어트리뷰트에 접근하려고 했습니다.

***exception* sqlalchemy.orm.exc.FlushError**
  *상속 원본*: [`sqlalchemy.exc.SQLAlchemyError`](../core/exceptions.md#sqlalchemy.exc.SQLAlchemyError "sqlalchemy.exc.SQLAlchemyError")

  flush() 중에 잘못된 조건이 감지되었습니다.

***exception* sqlalchemy.orm.exc.LoaderStrategyException**
  *상속 원본*: [`sqlalchemy.exc.InvalidRequestError`](../core/exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")

  어트리뷰트에 대한 로더 전략이 존재하지 않습니다.

  ***method* [`sqlalchemy.orm.exc.LoaderStrategyException.`](#sqlalchemy.orm.exc.LoaderStrategyException)__init__(*applied_to_property_type: Type[Any]*, *requesting_property: [MapperProperty](internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")[Any]*, *applies_to: Type[[MapperProperty](internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")[Any]] | None*, *actual_strategy_type: Type[LoaderStrategy] | None*, *strategy_key: [Tuple](../core/sqlelement.md#sqlalchemy.sql.expression.Tuple "sqlalchemy.sql.expression.Tuple")[Any, ...]*)**

***exception* sqlalchemy.orm.exc.MappedAnnotationError**
  *상속 원본*: [`sqlalchemy.exc.ArgumentError`](../core/exceptions.md#sqlalchemy.exc.ArgumentError "sqlalchemy.exc.ArgumentError")

  ORM 애너테이션이 지정된 선언적 방식이 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 구성 요소 안에 있는 표현식을 해석할 수 없을 때 발생합니다.

  버전 2.0.40에 추가.

**sqlalchemy.orm.exc.NO_STATE *= (<class 'AttributeError'>, <class 'KeyError'>)***
  계측 구현이 일으킬 수 있는 예외 타입입니다.

***exception* sqlalchemy.orm.exc.ObjectDeletedError**
  *상속 원본*: [`sqlalchemy.exc.InvalidRequestError`](../core/exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")

  새로 고침 작업이 객체의 알려진 기본 키 식별자에 대응하는 데이터베이스 행을 가져오지 못했습니다.

  새로 고침 작업은 객체의 만료된 어트리뷰트에 접근하거나, [`Query.get()`](queryguide/query.md#sqlalchemy.orm.Query.get "sqlalchemy.orm.Query.get")을 사용하여 가져온 객체가 가져올 때 만료된 것으로 감지되면 진행됩니다. 기본 키를 바탕으로 대상 행에 대한 SELECT를 내보내며, 행이 반환되지 않으면 이 예외가 발생합니다.

  이 예외의 진짜 의미는 단순히 영속 객체와 연관된 기본 키 식별자에 대한 행이 존재하지 않는다는 것입니다. ORM이 대상 객체를 관리하는 범위 밖에서 행이 삭제되었거나, 경우에 따라 기본 키가 새 값으로 업데이트되었을 수 있습니다.

  ***method* [`sqlalchemy.orm.exc.ObjectDeletedError.`](#sqlalchemy.orm.exc.ObjectDeletedError)__init__(*state: [InstanceState](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")[Any]*, *msg: str | None = None*)**

***exception* sqlalchemy.orm.exc.ObjectDereferencedError**
  *상속 원본*: [`sqlalchemy.exc.SQLAlchemyError`](../core/exceptions.md#sqlalchemy.exc.SQLAlchemyError "sqlalchemy.exc.SQLAlchemyError")

  객체가 가비지 컬렉션되어 작업을 완료할 수 없습니다.

***exception* sqlalchemy.orm.exc.StaleDataError**
  *상속 원본*: [`sqlalchemy.exc.SQLAlchemyError`](../core/exceptions.md#sqlalchemy.exc.SQLAlchemyError "sqlalchemy.exc.SQLAlchemyError")

  작업이 설명되지 않는 데이터베이스 상태를 만났습니다.

  이를 일으키는 조건은 다음과 같습니다.

  - 플러시가 행을 업데이트하거나 삭제하려고 했는데 UPDATE 문이나 DELETE 문에서 예상하지 못한 수의 행이 일치했을 수 있습니다. version_id_col을 사용하면 UPDATE 문이나 DELETE 문의 행이 현재 알려진 버전 식별자와도 비교된다는 점에 유의하세요.
  - version_id_col이 있는 매핑된 객체를 새로 고쳤는데 데이터베이스에서 받은 버전 번호가 객체 자체의 버전 번호와 일치하지 않습니다.
  - 객체가 부모 객체에서 분리되었지만, 객체가 이전에 가비지 컬렉션된 다른 부모 식별자에 연결되어 있었으므로 새 부모가 정말로 가장 최근의 “부모”였는지 결정할 수 없습니다.

***exception* sqlalchemy.orm.exc.UnmappedClassError**
  *상속 원본*: [`sqlalchemy.orm.exc.UnmappedError`](#sqlalchemy.orm.exc.UnmappedError "sqlalchemy.orm.exc.UnmappedError")

  알 수 없는 클래스에 대해 매핑 작업이 요청되었습니다.

  ***method* [`sqlalchemy.orm.exc.UnmappedClassError.`](#sqlalchemy.orm.exc.UnmappedClassError)__init__(*cls: Type[_T]*, *msg: str | None = None*)**

***exception* sqlalchemy.orm.exc.UnmappedColumnError**
  *상속 원본*: [`sqlalchemy.exc.InvalidRequestError`](../core/exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")

  알 수 없는 열에 대해 매핑 작업이 요청되었습니다.

***exception* sqlalchemy.orm.exc.UnmappedError**
  *상속 원본*: [`sqlalchemy.exc.InvalidRequestError`](../core/exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")

  예상한 매핑이 없는 것과 관련된 예외의 기반입니다.

***exception* sqlalchemy.orm.exc.UnmappedInstanceError**
  *상속 원본*: [`sqlalchemy.orm.exc.UnmappedError`](#sqlalchemy.orm.exc.UnmappedError "sqlalchemy.orm.exc.UnmappedError")

  알 수 없는 인스턴스에 대해 매핑 작업이 요청되었습니다.

  ***method* [`sqlalchemy.orm.exc.UnmappedInstanceError.`](#sqlalchemy.orm.exc.UnmappedInstanceError)__init__(*obj: object*, *msg: str | None = None*)**
