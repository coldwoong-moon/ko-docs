<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/extensions/instrumentation.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 대안적 클래스 계측

확장 가능한 클래스 계측.

[`sqlalchemy.ext.instrumentation`](#module-sqlalchemy.ext.instrumentation "sqlalchemy.ext.instrumentation") 패키지는 ORM 안에서 대안적인 클래스 계측 시스템을 제공합니다. 클래스 계측은 ORM이 데이터를 유지하고 그 데이터의 변경을 추적하는 어트리뷰트를 클래스에 두는 방식과, 클래스에 설치되는 이벤트 훅을 가리킵니다.

참고

이 확장 패키지는 이미 자체 계측을 수행하는 다른 객체 관리 패키지와의 통합을 위해 제공됩니다. 일반적인 사용을 위한 것이 아닙니다.

계측 확장을 사용하는 방법의 예는 [어트리뷰트 계측](../examples.md#examples-instrumentation) 예제를 참고하세요.

## API 레퍼런스

| 객체 이름 | 설명 |
| --- | --- |
| [ExtendedInstrumentationRegistry](#sqlalchemy.ext.instrumentation.ExtendedInstrumentationRegistry) | 여러 타입의 클래스 관리자를 수용하기 위해 추가 관리 기능으로 [`InstrumentationFactory`](#sqlalchemy.orm.instrumentation.InstrumentationFactory "sqlalchemy.orm.instrumentation.InstrumentationFactory")를 확장합니다. |
| [instrumentation_finders](#sqlalchemy.ext.instrumentation.instrumentation_finders) | 계측 구현을 반환하는 콜러블의 확장 가능한 시퀀스입니다 |
| [INSTRUMENTATION_MANAGER](#sqlalchemy.ext.instrumentation.INSTRUMENTATION_MANAGER) | 매핑된 클래스에 있으면 사용자 정의 계측을 선택하는 어트리뷰트입니다. |
| [InstrumentationFactory](#sqlalchemy.orm.instrumentation.InstrumentationFactory) | 새 ClassManager 인스턴스의 팩토리입니다. |
| [InstrumentationManager](#sqlalchemy.ext.instrumentation.InstrumentationManager) | 사용자 정의 클래스 계측 확장입니다. |

**sqlalchemy.ext.instrumentation.INSTRUMENTATION_MANAGER *= '__sa_instrumentation_manager__'***
  매핑된 클래스에 있으면 사용자 정의 계측을 선택하는 어트리뷰트입니다.

  매핑된 어트리뷰트와 컬렉션에 가해진 변경을 추적하는 데 클래스가 약간 다르거나 크게 다른 기법을 지정할 수 있게 합니다.

  주어진 객체 상속 계층에는 하나의 계측 구현만 허용됩니다.

  이 어트리뷰트의 값은 콜러블이어야 하며 클래스 객체가 전달됩니다. 콜러블은 다음 중 하나를 반환해야 합니다.

  > - [`InstrumentationManager`](#sqlalchemy.ext.instrumentation.InstrumentationManager "sqlalchemy.ext.instrumentation.InstrumentationManager")나 그 서브클래스의 인스턴스
  > - InstrumentationManager의 전부 또는 일부를 구현하는 객체 (TODO)
  > - 위의 전부 또는 일부를 구현하는 콜러블의 딕셔너리 (TODO)
  > - [`ClassManager`](../internals.md#sqlalchemy.orm.ClassManager "sqlalchemy.orm.ClassManager")나 그 서브클래스의 인스턴스

  [`sqlalchemy.ext.instrumentation`](#module-sqlalchemy.ext.instrumentation "sqlalchemy.ext.instrumentation") 모듈이 임포트되면 SQLAlchemy 계측 해석이 이 어트리뷰트를 참조합니다. 전역 instrumentation_finders 리스트에 사용자 정의 파인더가 설치되어 있으면, 그 파인더는 이 어트리뷰트를 따를 수도 있고 따르지 않을 수도 있습니다.

***class* sqlalchemy.orm.instrumentation.InstrumentationFactory**
  *상속 원본*: `sqlalchemy.event.registry.EventTarget`

  새 ClassManager 인스턴스의 팩토리입니다.

***class* sqlalchemy.ext.instrumentation.InstrumentationManager**
  사용자 정의 클래스 계측 확장입니다.

  클래스 계측이 진행되는 방식을 변경하기 위해 [`InstrumentationManager`](#sqlalchemy.ext.instrumentation.InstrumentationManager "sqlalchemy.ext.instrumentation.InstrumentationManager")의 서브클래스를 만들 수 있습니다. 이 클래스는 ORM의 계측 방법을 완전히 수정하려는 다른 객체 관리 프레임워크와의 통합을 위해 존재하며, 일반적인 사용을 위한 것이 아닙니다. 클래스 계측 이벤트를 가로채려면 [`InstrumentationEvents`](../events.md#sqlalchemy.orm.InstrumentationEvents "sqlalchemy.orm.InstrumentationEvents")를 참고하세요.

  이 클래스의 API는 준안정적인 것으로 간주해야 하며 새 릴리스에서 약간 변경될 수 있습니다.

  | Member Name | 설명 |
  | --- | --- |
  | [dict_getter](#sqlalchemy.ext.instrumentation.InstrumentationManager.dict_getter)() |  |
  | [get_instance_dict](#sqlalchemy.ext.instrumentation.InstrumentationManager.get_instance_dict)() |  |
  | [initialize_instance_dict](#sqlalchemy.ext.instrumentation.InstrumentationManager.initialize_instance_dict)() |  |
  | [install_descriptor](#sqlalchemy.ext.instrumentation.InstrumentationManager.install_descriptor)() |  |
  | [install_member](#sqlalchemy.ext.instrumentation.InstrumentationManager.install_member)() |  |
  | [install_state](#sqlalchemy.ext.instrumentation.InstrumentationManager.install_state)() |  |
  | [instrument_attribute](#sqlalchemy.ext.instrumentation.InstrumentationManager.instrument_attribute)() |  |
  | [instrument_collection_class](#sqlalchemy.ext.instrumentation.InstrumentationManager.instrument_collection_class)() |  |
  | [manage](#sqlalchemy.ext.instrumentation.InstrumentationManager.manage)() |  |
  | [manager_getter](#sqlalchemy.ext.instrumentation.InstrumentationManager.manager_getter)() |  |
  | [post_configure_attribute](#sqlalchemy.ext.instrumentation.InstrumentationManager.post_configure_attribute)() |  |
  | [remove_state](#sqlalchemy.ext.instrumentation.InstrumentationManager.remove_state)() |  |
  | [state_getter](#sqlalchemy.ext.instrumentation.InstrumentationManager.state_getter)() |  |
  | [uninstall_descriptor](#sqlalchemy.ext.instrumentation.InstrumentationManager.uninstall_descriptor)() |  |
  | [uninstall_member](#sqlalchemy.ext.instrumentation.InstrumentationManager.uninstall_member)() |  |
  | [unregister](#sqlalchemy.ext.instrumentation.InstrumentationManager.unregister)() |  |

  ***method* [`sqlalchemy.ext.instrumentation.InstrumentationManager.`](#sqlalchemy.ext.instrumentation.InstrumentationManager)dict_getter(*class_*)**

  ***method* [`sqlalchemy.ext.instrumentation.InstrumentationManager.`](#sqlalchemy.ext.instrumentation.InstrumentationManager)get_instance_dict(*class_*, *instance*)**

  ***method* [`sqlalchemy.ext.instrumentation.InstrumentationManager.`](#sqlalchemy.ext.instrumentation.InstrumentationManager)initialize_instance_dict(*class_*, *instance*)**

  ***method* [`sqlalchemy.ext.instrumentation.InstrumentationManager.`](#sqlalchemy.ext.instrumentation.InstrumentationManager)install_descriptor(*class_*, *key*, *inst*)**

  ***method* [`sqlalchemy.ext.instrumentation.InstrumentationManager.`](#sqlalchemy.ext.instrumentation.InstrumentationManager)install_member(*class_*, *key*, *implementation*)**

  ***method* [`sqlalchemy.ext.instrumentation.InstrumentationManager.`](#sqlalchemy.ext.instrumentation.InstrumentationManager)install_state(*class_*, *instance*, *state*)**

  ***method* [`sqlalchemy.ext.instrumentation.InstrumentationManager.`](#sqlalchemy.ext.instrumentation.InstrumentationManager)instrument_attribute(*class_*, *key*, *inst*)**

  ***method* [`sqlalchemy.ext.instrumentation.InstrumentationManager.`](#sqlalchemy.ext.instrumentation.InstrumentationManager)instrument_collection_class(*class_*, *key*, *collection_class*)**

  ***method* [`sqlalchemy.ext.instrumentation.InstrumentationManager.`](#sqlalchemy.ext.instrumentation.InstrumentationManager)manage(*class_*, *manager*)**

  ***method* [`sqlalchemy.ext.instrumentation.InstrumentationManager.`](#sqlalchemy.ext.instrumentation.InstrumentationManager)manager_getter(*class_*)**

  ***method* [`sqlalchemy.ext.instrumentation.InstrumentationManager.`](#sqlalchemy.ext.instrumentation.InstrumentationManager)post_configure_attribute(*class_*, *key*, *inst*)**

  ***method* [`sqlalchemy.ext.instrumentation.InstrumentationManager.`](#sqlalchemy.ext.instrumentation.InstrumentationManager)remove_state(*class_*, *instance*)**

  ***method* [`sqlalchemy.ext.instrumentation.InstrumentationManager.`](#sqlalchemy.ext.instrumentation.InstrumentationManager)state_getter(*class_*)**

  ***method* [`sqlalchemy.ext.instrumentation.InstrumentationManager.`](#sqlalchemy.ext.instrumentation.InstrumentationManager)uninstall_descriptor(*class_*, *key*)**

  ***method* [`sqlalchemy.ext.instrumentation.InstrumentationManager.`](#sqlalchemy.ext.instrumentation.InstrumentationManager)uninstall_member(*class_*, *key*)**

  ***method* [`sqlalchemy.ext.instrumentation.InstrumentationManager.`](#sqlalchemy.ext.instrumentation.InstrumentationManager)unregister(*class_*, *manager*)**

**sqlalchemy.ext.instrumentation.instrumentation_finders *= [<function find_native_user_instrumentation_hook>]***
  계측 구현을 반환하는 콜러블의 확장 가능한 시퀀스입니다

  클래스가 등록되면 각 콜러블에 클래스 객체가 전달됩니다. None을 반환하면 시퀀스의 다음 파인더를 참조합니다. 그렇지 않으면 반환 값은 sqlalchemy.ext.instrumentation.INSTRUMENTATION_MANAGER와 같은 지침을 따르는 계측 팩토리여야 합니다.

  기본적으로 유일한 파인더는 INSTRUMENTATION_MANAGER를 검색하는 find_native_user_instrumentation_hook입니다. 모든 파인더가 None을 반환하면 표준 ClassManager 계측이 사용됩니다.

***class* sqlalchemy.ext.instrumentation.ExtendedInstrumentationRegistry**
  *상속 원본*: [`sqlalchemy.orm.instrumentation.InstrumentationFactory`](#sqlalchemy.orm.instrumentation.InstrumentationFactory "sqlalchemy.orm.instrumentation.InstrumentationFactory")

  여러 타입의 클래스 관리자를 수용하기 위해 추가 관리 기능으로 [`InstrumentationFactory`](#sqlalchemy.orm.instrumentation.InstrumentationFactory "sqlalchemy.orm.instrumentation.InstrumentationFactory")를 확장합니다.
