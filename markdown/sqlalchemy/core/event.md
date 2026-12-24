<!-- 원문: https://docs.sqlalchemy.org/en/21/core/event.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 이벤트

SQLAlchemy에는 SQLAlchemy Core와 ORM 모두의 내부에 대한 매우 다양한 훅을 제공하는 이벤트 API가 포함되어 있습니다.

## 이벤트 등록

이벤트 구독은 하나의 API 지점인 [`listen()`](#sqlalchemy.event.listen "sqlalchemy.event.listen") 함수나, 대안으로 [`listens_for()`](#sqlalchemy.event.listens_for "sqlalchemy.event.listens_for") 데코레이터를 통해 이루어집니다. 이 함수들은 대상, 가로챌 이벤트를 식별하는 문자열 식별자, 사용자 정의 수신 함수를 받습니다. 특정 타입의 이벤트는 이 두 함수에 대한 추가 위치 인수와 키워드 인수를 지원할 수 있습니다. 이러한 인수는 주어진 이벤트 함수에 대한 대안적인 인터페이스를 지정하거나, 주어진 대상을 바탕으로 한 보조 이벤트 대상에 관한 지시를 제공할 수 있습니다.

이벤트의 이름과 대응하는 리스너 함수의 인수 시그니처는 클래스에 바인딩된 명세 메서드에서 파생되며, 이 메서드는 문서에서 설명하는 표시 클래스에 바인딩되어 존재합니다. 예를 들어 [`PoolEvents.connect()`](events.md#sqlalchemy.events.PoolEvents.connect "sqlalchemy.events.PoolEvents.connect")의 문서는 이벤트 이름이 `"connect"`이고 사용자 정의 리스너 함수가 두 개의 위치 인수를 받아야 함을 나타냅니다:

```python
from sqlalchemy.event import listen
from sqlalchemy.pool import Pool

def my_on_connect(dbapi_con, connection_record):
    print("New DBAPI connection:", dbapi_con)

listen(Pool, "connect", my_on_connect)
```

[`listens_for()`](#sqlalchemy.event.listens_for "sqlalchemy.event.listens_for") 데코레이터로 수신하는 방법은 다음과 같습니다:

```python
from sqlalchemy.event import listens_for
from sqlalchemy.pool import Pool

@listens_for(Pool, "connect")
def my_on_connect(dbapi_con, connection_record):
    print("New DBAPI connection:", dbapi_con)
```

## 이름 있는 인수 스타일

리스너 함수가 받을 수 있는 인수 스타일에는 몇 가지 종류가 있습니다. [`PoolEvents.connect()`](events.md#sqlalchemy.events.PoolEvents.connect "sqlalchemy.events.PoolEvents.connect")를 예로 들면, 이 함수는 `dbapi_connection` 인수와 `connection_record` 인수를 받는 것으로 문서화되어 있습니다. `**keyword` 인수를 받는 리스너 함수를 만들고 [`listen()`](#sqlalchemy.event.listen "sqlalchemy.event.listen")이나 [`listens_for()`](#sqlalchemy.event.listens_for "sqlalchemy.event.listens_for")에 `named=True`를 전달하면 이 인수를 이름으로 받을 수 있습니다:

```python
from sqlalchemy.event import listens_for
from sqlalchemy.pool import Pool

@listens_for(Pool, "connect", named=True)
def my_on_connect(**kw):
    print("New DBAPI connection:", kw["dbapi_connection"])
```

이름 있는 인수 전달을 사용하면 함수 인수 명세에 나열된 이름이 딕셔너리의 키로 사용됩니다.

이름 있는 스타일은 함수 시그니처와 관계없이 모든 인수를 이름으로 전달하므로, 이름이 일치하기만 하면 특정 인수를 어떤 순서로든 나열할 수도 있습니다:

```python
from sqlalchemy.event import listens_for
from sqlalchemy.pool import Pool

@listens_for(Pool, "connect", named=True)
def my_on_connect(dbapi_connection, **kw):
    print("New DBAPI connection:", dbapi_connection)
    print("Connection record:", kw["connection_record"])
```

위에서 `**kw`가 있으면 [`listens_for()`](#sqlalchemy.event.listens_for "sqlalchemy.event.listens_for")는 인수를 위치가 아니라 이름으로 함수에 전달해야 한다는 것을 알게 됩니다.

## 대상

[`listen()`](#sqlalchemy.event.listen "sqlalchemy.event.listen") 함수는 대상에 관해 매우 유연합니다. 일반적으로 클래스, 그 클래스의 인스턴스, 그리고 적절한 대상을 파생할 수 있는 관련 클래스나 객체를 받습니다. 예를 들어 위에서 언급한 `"connect"` 이벤트는 [`Pool`](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool") 클래스와 객체는 물론 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 클래스와 객체도 받습니다:

```python
from sqlalchemy.event import listen
from sqlalchemy.pool import Pool, QueuePool
from sqlalchemy import create_engine
from sqlalchemy.engine import Engine
import psycopg2

def connect():
    return psycopg2.connect(user="ed", host="127.0.0.1", dbname="test")

my_pool = QueuePool(connect)
my_engine = create_engine("postgresql+psycopg2://ed@localhost/test")

# associate listener with all instances of Pool
listen(Pool, "connect", my_on_connect)

# associate listener with all instances of Pool
# via the Engine class
listen(Engine, "connect", my_on_connect)

# associate listener with my_pool
listen(my_pool, "connect", my_on_connect)

# associate listener with my_engine.pool
listen(my_engine, "connect", my_on_connect)
```

## 수정자

일부 리스너는 [`listen()`](#sqlalchemy.event.listen "sqlalchemy.event.listen")에 수정자를 전달할 수 있게 합니다. 이 수정자는 때로 리스너에 대한 대안적인 호출 시그니처를 제공합니다. ORM 이벤트의 경우처럼 일부 이벤트 리스너는 이후의 처리를 수정하는 반환 값을 가질 수 있습니다. 기본적으로 어떤 리스너도 반환 값을 요구하지 않지만, `retval=True`를 전달하면 이 값을 지원할 수 있습니다:

```python
def validate_phone(target, value, oldvalue, initiator):
    """Strip non-numeric characters from a phone number"""

    return re.sub(r"\D", "", value)

# setup listener on UserContact.phone attribute, instructing
# it to use the return value
listen(UserContact.phone, "set", validate_phone, retval=True)
```

## 이벤트와 멀티프로세싱

SQLAlchemy의 이벤트 훅은 Python 함수와 객체로 구현되어 있으므로, 이벤트는 Python 함수 호출을 통해 전파됩니다. Python 멀티프로세싱은 부모 프로세스가 자식 프로세스를 포크하는 것처럼 우리가 OS 멀티프로세싱을 생각하는 방식과 같으므로, 같은 모델을 사용하여 SQLAlchemy 이벤트 시스템의 동작을 설명할 수 있습니다.

부모 프로세스에 등록된 이벤트 훅은 훅이 등록된 후 그 부모에서 포크된 새 자식 프로세스에 존재합니다. 자식 프로세스는 생성될 때 부모의 기존 Python 구조 전체의 복사본으로 시작하기 때문입니다. 훅이 등록되기 전에 이미 존재하는 자식 프로세스는 이러한 새 이벤트 훅을 받지 않습니다. 부모 프로세스의 Python 구조에 대한 변경은 자식 프로세스로 전파되지 않기 때문입니다.

이벤트 자체는 Python 함수 호출이며, 프로세스 사이에 전파될 수 있는 능력이 없습니다. SQLAlchemy의 이벤트 시스템은 프로세스 간 통신을 구현하지 않습니다. 그 안에서 Python 프로세스 간 메시징을 사용하는 이벤트 훅을 구현할 수는 있지만, 이는 사용자가 구현해야 합니다.

## 이벤트 레퍼런스

SQLAlchemy Core와 SQLAlchemy ORM에는 모두 매우 다양한 이벤트 훅이 있습니다.

- **Core 이벤트** - [Core 이벤트](events.md#core-event-toplevel)에서 설명하며, 연결 풀 수명 주기, SQL 문 실행, 트랜잭션 수명 주기, 스키마 생성과 해체에 고유한 이벤트 훅을 포함합니다.
- **ORM 이벤트** - [ORM 이벤트](../orm/events.md#orm-event-toplevel)에서 설명하며, 클래스와 어트리뷰트 계측, 객체 초기화 훅, 어트리뷰트 변경 시 훅, 세션 상태, 플러시, 커밋 훅, 매퍼 초기화, 객체/결과 채우기, 인스턴스별 영속화 훅에 고유한 이벤트 훅을 포함합니다.

## API 레퍼런스

| 객체 이름 | 설명 |
| --- | --- |
| [contains](#sqlalchemy.event.contains)(target, identifier, fn) | 주어진 target/ident/fn이 수신하도록 설정되어 있으면 True를 반환합니다. |
| [listen](#sqlalchemy.event.listen)(target, identifier, fn, *args, **kw) | 주어진 대상에 대한 리스너 함수를 등록합니다. |
| [listens_for](#sqlalchemy.event.listens_for)(target, identifier, *args, **kw) | 함수를 주어진 대상 + 식별자에 대한 리스너로 데코레이트합니다. |
| [remove](#sqlalchemy.event.remove)(target, identifier, fn) | 이벤트 리스너를 제거합니다. |

***function* sqlalchemy.event.listen(*target: Any*, *identifier: str*, *fn: Callable[[...], Any]*, args: Any*, *kw: Any*) → None**
  주어진 대상에 대한 리스너 함수를 등록합니다.

  [`listen()`](#sqlalchemy.event.listen "sqlalchemy.event.listen") 함수는 [이벤트](#event-toplevel)에 문서화된 SQLAlchemy 이벤트 시스템의 기본 인터페이스의 일부입니다.

  e.g.:

  ```python
  from sqlalchemy import event
  from sqlalchemy.schema import UniqueConstraint

  def unique_constraint_name(const, table):
      const.name = "uq_%s_%s" % (table.name, list(const.columns)[0].name)

  event.listen(
      UniqueConstraint, "after_parent_attach", unique_constraint_name
  )
  ```

  **매개변수:**
    - **insert** (*bool*) – 이벤트 핸들러의 기본 동작은 데코레이트된 사용자 정의 함수를 발견할 때 등록된 이벤트 리스너의 내부 리스트 끝에 추가하는 것입니다. 사용자가 `insert=True`로 함수를 등록하면 SQLAlchemy는 발견할 때 함수를 내부 리스트의 앞에 삽입합니다. 이 기능은 SQLAlchemy 관리자가 보통 사용하거나 권장하는 것은 아니지만, [MySQL에서 sql_mode를 변경하는](../dialects/mysql.md#mysql-sql-mode) 경우처럼 특정 사용자 정의 함수가 다른 함수보다 먼저 실행되도록 보장하기 위해 제공됩니다.
    - **named** (*bool*) – 이름 있는 인수 전달을 사용하면 함수 인수 명세에 나열된 이름이 딕셔너리의 키로 사용됩니다. [이름 있는 인수 스타일](#event-named-argument-styles)를 참고하세요.
    - **once** (*bool*) – 비공개/내부 API 용도입니다. 사용 중단되었습니다. 이 매개변수는 이벤트 함수가 주어진 대상마다 한 번만 실행되게 합니다. 그러나 리스너 함수의 자동 등록 해제를 뜻하지는 않습니다. `once=True`를 지정하더라도 명시적으로 제거하지 않고 임의로 많은 수의 리스너를 연관시키면 메모리가 한없이 늘어납니다.
    - **propagate** (*bool*) – `propagate` 키워드 인수는 ORM 계측 이벤트와 매핑 이벤트를 다룰 때 사용할 수 있습니다. 예는 [`MapperEvents`](../orm/events.md#sqlalchemy.orm.MapperEvents "sqlalchemy.orm.MapperEvents")와 [`MapperEvents.before_mapper_configured()`](../orm/events.md#sqlalchemy.orm.MapperEvents.before_mapper_configured "sqlalchemy.orm.MapperEvents.before_mapper_configured")를 참고하세요.
    - **retval** (*bool*) –

      이 플래그는 특정 이벤트 리스너에만 적용되며, 각 리스너에는 이를 언제 사용해야 하는지 설명하는 문서가 있습니다. 기본적으로 어떤 리스너도 반환 값을 요구하지 않습니다. 그러나 일부 리스너는 반환 값에 대한 특별한 동작을 지원하며, 반환 값이 처리되려면 `retval=True` 플래그가 필요하다는 내용을 문서에 포함합니다.

      [`listen.retval`](#sqlalchemy.event.listen.params.retval "sqlalchemy.event.listen")을 사용하는 이벤트 리스너 모음에는 [`ConnectionEvents`](events.md#sqlalchemy.events.ConnectionEvents "sqlalchemy.events.ConnectionEvents")와 [`AttributeEvents`](../orm/events.md#sqlalchemy.orm.AttributeEvents "sqlalchemy.orm.AttributeEvents")가 있습니다.

  참고

  [`listen()`](#sqlalchemy.event.listen "sqlalchemy.event.listen") 함수는 대상 이벤트가 실행되고 있는 동시에 호출할 수 없습니다. 이는 스레드 안전성에 영향을 주며, 리스너 함수 안에서 자기 자신에 대한 이벤트를 추가할 수 없다는 뜻이기도 합니다. 실행할 이벤트의 목록은 순회하는 동안 변경할 수 없는 가변 컬렉션 안에 있습니다.

  이벤트 등록과 제거는 “고속” 작업으로 의도된 것이 아니라 구성 작업입니다. 대규모로 이벤트와 빠르게 연관시키고 연관을 해제해야 하는 시스템에서는 하나의 리스너 안에서 처리하는 가변 구조를 사용하세요.

  더 보기

  [`listens_for()`](#sqlalchemy.event.listens_for "sqlalchemy.event.listens_for")

  [`remove()`](#sqlalchemy.event.remove "sqlalchemy.event.remove")

***function* sqlalchemy.event.listens_for(*target: Any*, *identifier: str*, args: Any*, *kw: Any*) → Callable[[Callable[[...], Any]], Callable[[...], Any]]**
  함수를 주어진 대상 + 식별자에 대한 리스너로 데코레이트합니다.

  [`listens_for()`](#sqlalchemy.event.listens_for "sqlalchemy.event.listens_for") 데코레이터는 [이벤트](#event-toplevel)에 문서화된 SQLAlchemy 이벤트 시스템의 기본 인터페이스의 일부입니다.

  이 함수는 일반적으로 [`listen()`](#sqlalchemy.event.listen "sqlalchemy.event.listen")과 같은 키워드 인수를 공유합니다.

  e.g.:

  ```python
  from sqlalchemy import event
  from sqlalchemy.schema import UniqueConstraint

  @event.listens_for(UniqueConstraint, "after_parent_attach")
  def unique_constraint_name(const, table):
      const.name = "uq_%s_%s" % (table.name, list(const.columns)[0].name)
  ```

  `once` 인수를 사용하면 주어진 함수를 이벤트의 첫 번째 호출에 대해서만 호출할 수도 있습니다:

  ```python
  @event.listens_for(Mapper, "before_configure", once=True)
  def on_config():
      do_config()
  ```

  경고

  `once` 인수는 리스너 함수가 처음 호출된 후 자동으로 등록 해제된다는 뜻이 아닙니다. 리스너 항목은 대상 객체와 계속 연관되어 있습니다. `once=True`를 지정하더라도 명시적으로 제거하지 않고 임의로 많은 수의 리스너를 연관시키면 메모리가 한없이 늘어납니다.

  더 보기

  [`listen()`](#sqlalchemy.event.listen "sqlalchemy.event.listen") - 이벤트 수신에 관한 일반적인 설명

***function* sqlalchemy.event.remove(*target: Any*, *identifier: str*, *fn: Callable[[...], Any]*) → None**
  이벤트 리스너를 제거합니다.

  여기의 인수는 [`listen()`](#sqlalchemy.event.listen "sqlalchemy.event.listen")에 보낸 것과 정확히 일치해야 합니다. 같은 인수로 [`remove()`](#sqlalchemy.event.remove "sqlalchemy.event.remove")를 호출하면 그 호출의 결과로 진행된 모든 이벤트 등록이 되돌려집니다.

  e.g.:

  ```python
  # if a function was registered like this...
  @event.listens_for(SomeMappedClass, "before_insert", propagate=True)
  def my_listener_function(*arg):
      pass

  # ... it's removed like this
  event.remove(SomeMappedClass, "before_insert", my_listener_function)
  ```

  위에서 `SomeMappedClass`와 연관된 리스너 함수는 `SomeMappedClass`의 서브클래스에도 전파되었습니다. [`remove()`](#sqlalchemy.event.remove "sqlalchemy.event.remove") 함수는 이러한 작업을 모두 되돌립니다.

  참고

  [`remove()`](#sqlalchemy.event.remove "sqlalchemy.event.remove") 함수는 대상 이벤트가 실행되고 있는 동시에 호출할 수 없습니다. 이는 스레드 안전성에 영향을 주며, 리스너 함수 안에서 자기 자신에 대한 이벤트를 제거할 수 없다는 뜻이기도 합니다. 실행할 이벤트의 목록은 순회하는 동안 변경할 수 없는 가변 컬렉션 안에 있습니다.

  이벤트 등록과 제거는 “고속” 작업으로 의도된 것이 아니라 구성 작업입니다. 대규모로 이벤트와 빠르게 연관시키고 연관을 해제해야 하는 시스템에서는 하나의 리스너 안에서 처리하는 가변 구조를 사용하세요.

  더 보기

  [`listen()`](#sqlalchemy.event.listen "sqlalchemy.event.listen")

***function* sqlalchemy.event.contains(*target: Any*, *identifier: str*, *fn: Callable[[...], Any]*) → bool**
  주어진 target/ident/fn이 수신하도록 설정되어 있으면 True를 반환합니다.
