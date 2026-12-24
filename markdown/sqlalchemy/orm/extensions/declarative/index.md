<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/extensions/declarative/index.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# Declarative 확장

[Declarative](../../mapping_styles.md#orm-declarative-mapping) 매핑 API에 특화된 확장입니다.

버전 1.4에서 변경: Declarative 확장의 대부분은 이제 SQLAlchemy ORM에 통합되었으며 `sqlalchemy.orm` 네임스페이스에서 임포트할 수 있습니다. 새 문서는 [선언적 매핑](../../mapping_styles.md#orm-declarative-mapping)을 참고하세요. 변경 사항의 개요는 [Declarative is now integrated into the ORM with new features](https://docs.sqlalchemy.org/en/21/changelog/migration_14.html#change-5508)을 참고하세요.

| 객체 이름 | 설명 |
| --- | --- |
| [AbstractConcreteBase](#sqlalchemy.ext.declarative.AbstractConcreteBase) | ‘구체’ declarative 매핑을 위한 헬퍼 클래스입니다. |
| [ConcreteBase](#sqlalchemy.ext.declarative.ConcreteBase) | ‘구체’ declarative 매핑을 위한 헬퍼 클래스입니다. |
| [DeferredReflection](#sqlalchemy.ext.declarative.DeferredReflection) | 지연된 리플렉션 단계를 바탕으로 매핑을 구성하기 위한 헬퍼 클래스입니다. |

***class* sqlalchemy.ext.declarative.AbstractConcreteBase**
  *상속 원본*: [`sqlalchemy.ext.declarative.extensions.ConcreteBase`](#sqlalchemy.ext.declarative.ConcreteBase "sqlalchemy.ext.declarative.extensions.ConcreteBase")

  ‘구체’ declarative 매핑을 위한 헬퍼 클래스입니다.

  [`AbstractConcreteBase`](#sqlalchemy.ext.declarative.AbstractConcreteBase "sqlalchemy.ext.declarative.AbstractConcreteBase")는 이 클래스의 서브클래스로 매핑된 모든 테이블에 대해 [`polymorphic_union()`](../../mapping_api.md#sqlalchemy.orm.polymorphic_union "sqlalchemy.orm.polymorphic_union") 함수를 자동으로 사용합니다. 이 함수는 본질적으로 [`MapperEvents.before_configured()`](../../events.md#sqlalchemy.orm.MapperEvents.before_configured "sqlalchemy.orm.MapperEvents.before_configured") 이벤트의 훅인 `__declare_first__()` 함수를 통해 호출됩니다.

  [`AbstractConcreteBase`](#sqlalchemy.ext.declarative.AbstractConcreteBase "sqlalchemy.ext.declarative.AbstractConcreteBase")는 다른 모든 declarative 매핑 클래스에서처럼 직접 상속하는 클래스에 [`Mapper`](../../mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")를 적용합니다. 그러나 이 [`Mapper`](../../mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")는 특정 [`Table`](../../../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 매핑되지 않습니다. 대신 [`polymorphic_union()`](../../mapping_api.md#sqlalchemy.orm.polymorphic_union "sqlalchemy.orm.polymorphic_union")이 만든 “다형적” 선택 가능 객체에 직접 매핑되며, 자체적으로는 영속화 작업을 수행하지 않습니다. 직접 상속하는 클래스를 행을 직접 저장하는 실제 [`Table`](../../../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 매핑하는 [`ConcreteBase`](#sqlalchemy.ext.declarative.ConcreteBase "sqlalchemy.ext.declarative.ConcreteBase")와 비교하세요.

  참고

  [`AbstractConcreteBase`](#sqlalchemy.ext.declarative.AbstractConcreteBase "sqlalchemy.ext.declarative.AbstractConcreteBase")는 모든 서브클래스 테이블을 포함할 선택 가능 객체에 대한 매핑을 생성해야 하므로, 모든 서브클래스가 정의될 때까지 기본 클래스의 매퍼 생성을 지연합니다. 이를 위해 **매퍼 구성 이벤트**가 일어나기를 기다리며, 그 시점에 구성된 모든 서브클래스를 검색하여 모든 서브클래스에 대해 한꺼번에 쿼리하는 매핑을 설정합니다.

  이 이벤트는 보통 자동으로 호출되지만, [`AbstractConcreteBase`](#sqlalchemy.ext.declarative.AbstractConcreteBase "sqlalchemy.ext.declarative.AbstractConcreteBase")의 경우 첫 번째 작업이 이 기본 클래스에 대한 쿼리라면 **모든** 서브클래스 매핑이 정의된 뒤 명시적으로 호출해야 할 수 있습니다. 이렇게 하려면 원하는 모든 클래스를 구성한 뒤, 특정 declarative 기본 클래스와 관련하여 사용할 수 있는, 사용 중인 [`registry`](../../mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")의 [`registry.configure()`](../../mapping_api.md#sqlalchemy.orm.registry.configure "sqlalchemy.orm.registry.configure") 메서드를 호출할 수 있습니다:

  ```python
  Base.registry.configure()
  ```

  예:

  ```python
  from sqlalchemy.orm import DeclarativeBase
  from sqlalchemy.ext.declarative import AbstractConcreteBase

  class Base(DeclarativeBase):
      pass

  class Employee(AbstractConcreteBase, Base):
      pass

  class Manager(Employee):
      __tablename__ = "manager"
      employee_id = Column(Integer, primary_key=True)
      name = Column(String(50))
      manager_data = Column(String(40))

      __mapper_args__ = {
          "polymorphic_identity": "manager",
          "concrete": True,
      }

  Base.registry.configure()
  ```

  추상 기본 클래스는 declarative가 특별한 방식으로 처리합니다. 클래스 구성 시점에는 declarative 믹스인이나 `__abstract__` 기본 클래스처럼 동작합니다. 클래스가 구성되고 매핑이 만들어지면 자신도 매핑되지만, 모든 후손 이후에 매핑됩니다. 이는 다른 어떤 SQLAlchemy API 기능에서도 볼 수 없는 매우 독특한 매핑 시스템입니다.

  이 방식을 사용하면 [믹스인과 사용자 정의 기반 클래스](https://docs.sqlalchemy.org/en/21/orm/extensions/declarative/mixins.html#declarative-mixins)에서처럼 평소에 하는 방식으로, 매핑된 서브클래스에 놓일 열과 프로퍼티를 지정할 수 있습니다:

  ```python
  from sqlalchemy.ext.declarative import AbstractConcreteBase

  class Company(Base):
      __tablename__ = "company"
      id = Column(Integer, primary_key=True)

  class Employee(AbstractConcreteBase, Base):
      strict_attrs = True

      employee_id = Column(Integer, primary_key=True)

      @declared_attr
      def company_id(cls):
          return Column(ForeignKey("company.id"))

      @declared_attr
      def company(cls):
          return relationship("Company")

  class Manager(Employee):
      __tablename__ = "manager"

      name = Column(String(50))
      manager_data = Column(String(40))

      __mapper_args__ = {
          "polymorphic_identity": "manager",
          "concrete": True,
      }

  Base.registry.configure()
  ```

  그러나 매핑을 사용할 때는 `Manager`와 `Employee` 모두 독립적으로 사용할 수 있는 `.company` 어트리뷰트를 가집니다:

  ```python
  session.execute(select(Employee).filter(Employee.company.has(id=5)))
  ```

  **매개변수:**
    **strict_attrs** –

    기본 클래스에 지정하면 “엄격한” 어트리뷰트 모드가 활성화됩니다. 이 모드는 “다형적” 로딩 동작을 유지하면서, 기본 클래스의 ORM 매핑 어트리뷰트를 직접 존재하는 것으로만 제한하려고 시도합니다.

    버전 2.0에 추가.

  더 보기

  [`ConcreteBase`](#sqlalchemy.ext.declarative.ConcreteBase "sqlalchemy.ext.declarative.ConcreteBase")

  [구체 테이블 상속](../../inheritance.md#concrete-inheritance)

  [추상 구체 클래스](../../inheritance.md#abstract-concrete-base)

***class* sqlalchemy.ext.declarative.ConcreteBase**
  ‘구체’ declarative 매핑을 위한 헬퍼 클래스입니다.

  [`ConcreteBase`](#sqlalchemy.ext.declarative.ConcreteBase "sqlalchemy.ext.declarative.ConcreteBase")는 이 클래스의 서브클래스로 매핑된 모든 테이블에 대해 [`polymorphic_union()`](../../mapping_api.md#sqlalchemy.orm.polymorphic_union "sqlalchemy.orm.polymorphic_union") 함수를 자동으로 사용합니다. 이 함수는 본질적으로 [`MapperEvents.after_configured()`](../../events.md#sqlalchemy.orm.MapperEvents.after_configured "sqlalchemy.orm.MapperEvents.after_configured") 이벤트의 훅인 `__declare_last__()` 함수를 통해 호출됩니다.

  [`ConcreteBase`](#sqlalchemy.ext.declarative.ConcreteBase "sqlalchemy.ext.declarative.ConcreteBase")는 클래스 자체에 대한 매핑된 테이블을 만듭니다. 그렇게 하지 않는 [`AbstractConcreteBase`](#sqlalchemy.ext.declarative.AbstractConcreteBase "sqlalchemy.ext.declarative.AbstractConcreteBase")와 비교하세요.

  예:

  ```python
  from sqlalchemy.ext.declarative import ConcreteBase

  class Employee(ConcreteBase, Base):
      __tablename__ = "employee"
      employee_id = Column(Integer, primary_key=True)
      name = Column(String(50))
      __mapper_args__ = {
          "polymorphic_identity": "employee",
          "concrete": True,
      }

  class Manager(Employee):
      __tablename__ = "manager"
      employee_id = Column(Integer, primary_key=True)
      name = Column(String(50))
      manager_data = Column(String(40))
      __mapper_args__ = {
          "polymorphic_identity": "manager",
          "concrete": True,
      }
  ```

  [`polymorphic_union()`](../../mapping_api.md#sqlalchemy.orm.polymorphic_union "sqlalchemy.orm.polymorphic_union")이 사용하는 판별자 열의 이름은 기본적으로 `type`입니다. 매핑된 테이블의 실제 열 이름이 이미 `type`인 매핑의 사용 사례에 맞추기 위해, `_concrete_discriminator_name` 어트리뷰트를 설정하여 판별자 이름을 구성할 수 있습니다:

  ```python
  class Employee(ConcreteBase, Base):
      _concrete_discriminator_name = "_concrete_discriminator"
  ```

  버전 1.4.2에서 변경: 모든 서브클래스에 올바르게 적용되려면 `_concrete_discriminator_name` 어트리뷰트를 최상위 기본 클래스에만 두면 됩니다. 이제 매핑된 열 이름이 판별자 이름과 충돌하면 명시적인 오류 메시지가 발생합니다. 1.3.x 시리즈에서는 몇 가지 경고가 표시된 다음 유용하지 않은 쿼리가 생성되었습니다.

  더 보기

  [`AbstractConcreteBase`](#sqlalchemy.ext.declarative.AbstractConcreteBase "sqlalchemy.ext.declarative.AbstractConcreteBase")

  [구체 테이블 상속](../../inheritance.md#concrete-inheritance)

***class* sqlalchemy.ext.declarative.DeferredReflection**
  지연된 리플렉션 단계를 바탕으로 매핑을 구성하기 위한 헬퍼 클래스입니다.

  보통 declarative는 autoload_with=engine을 사용하는 [`Table`](../../../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 declarative 클래스의 `__table__` 어트리뷰트로 설정하여 리플렉션과 함께 사용할 수 있습니다. 주의할 점은 일반 declarative 매핑이 생성되는 시점에 [`Table`](../../../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이 완전히 리플렉션되어 있거나 적어도 기본 키 열이 있어야 한다는 것입니다. 즉 클래스 선언 시점에 [`Engine`](../../../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 사용할 수 있어야 합니다.

  [`DeferredReflection`](#sqlalchemy.ext.declarative.DeferredReflection "sqlalchemy.ext.declarative.DeferredReflection") 믹스인은 매퍼의 생성을, 지금까지 생성된 모든 [`Table`](../../../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 먼저 리플렉션하는 특정 메서드가 호출된 이후의 시점으로 옮깁니다. 클래스는 다음과 같이 정의할 수 있습니다:

  ```python
  from sqlalchemy.ext.declarative import declarative_base
  from sqlalchemy.ext.declarative import DeferredReflection

  Base = declarative_base()

  class MyClass(DeferredReflection, Base):
      __tablename__ = "mytable"
  ```

  위에서 `MyClass`는 아직 매핑되지 않았습니다. 위와 같은 방식으로 일련의 클래스를 정의한 뒤 [`prepare()`](#sqlalchemy.ext.declarative.DeferredReflection.prepare "sqlalchemy.ext.declarative.DeferredReflection.prepare")를 사용하여 모든 테이블을 리플렉션하고 매핑을 생성할 수 있습니다:

  ```python
  engine = create_engine("someengine://...")
  DeferredReflection.prepare(engine)
  ```

  [`DeferredReflection`](#sqlalchemy.ext.declarative.DeferredReflection "sqlalchemy.ext.declarative.DeferredReflection") 믹스인은 개별 클래스에 적용하거나, declarative 기본 클래스 자체의 기본 클래스로 사용하거나, 사용자 정의 추상 클래스에서 사용할 수 있습니다. 추상 기본 클래스를 사용하면 특정 준비 단계에서 클래스의 일부만 준비할 수 있으며, 이는 둘 이상의 엔진을 사용하는 애플리케이션에 필요합니다. 예를 들어 애플리케이션에 두 엔진이 있으면 다음과 같이 두 기본 클래스를 사용하고 각각 별도로 준비할 수 있습니다:

  ```python
  class ReflectedOne(DeferredReflection, Base):
      __abstract__ = True

  class ReflectedTwo(DeferredReflection, Base):
      __abstract__ = True

  class MyClass(ReflectedOne):
      __tablename__ = "mytable"

  class MyOtherClass(ReflectedOne):
      __tablename__ = "myothertable"

  class YetAnotherClass(ReflectedTwo):
      __tablename__ = "yetanothertable"

  # ... etc.
  ```

  위에서 `ReflectedOne`과 `ReflectedTwo`의 클래스 계층은 별도로 구성할 수 있습니다:

  ```python
  ReflectedOne.prepare(engine_one)
  ReflectedTwo.prepare(engine_two)
  ```

  더 보기

  [DeferredReflection 사용하기](../../declarative_tables.md#orm-declarative-reflected-deferred-reflection) - [선언적 방식의 테이블 구성](../../declarative_tables.md#orm-declarative-table-config-toplevel) 섹션에 있음.

  | Member Name | 설명 |
  | --- | --- |
  | [prepare](#sqlalchemy.ext.declarative.DeferredReflection.prepare)() | 현재의 모든 [`DeferredReflection`](#sqlalchemy.ext.declarative.DeferredReflection "sqlalchemy.ext.declarative.DeferredReflection") 서브클래스에 대한 모든 [`Table`](../../../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 리플렉션합니다 |

  ***classmethod* [`sqlalchemy.ext.declarative.DeferredReflection.`](#sqlalchemy.ext.declarative.DeferredReflection)prepare(*bind: [Engine](../../../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.base.Engine") | [Connection](../../../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.base.Connection")*, *reflect_kw: Any*) → None**
    현재의 모든 [`DeferredReflection`](#sqlalchemy.ext.declarative.DeferredReflection "sqlalchemy.ext.declarative.DeferredReflection") 서브클래스에 대한 모든 [`Table`](../../../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 리플렉션합니다

    **매개변수:**
      - **bind** – [`Engine`](../../../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 또는 [`Connection`](../../../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 인스턴스입니다. 버전 2.0.16부터 [`Connection`](../../../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")도 받습니다.
      - ****reflect_kw** –

        [`MetaData.reflect.views`](../../../core/metadata.md#sqlalchemy.schema.MetaData.reflect.params.views "sqlalchemy.schema.MetaData.reflect")처럼 [`MetaData.reflect()`](../../../core/metadata.md#sqlalchemy.schema.MetaData.reflect "sqlalchemy.schema.MetaData.reflect")에 전달되는 추가 키워드 인수입니다.

        버전 2.0.16에 추가.
