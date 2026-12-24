<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/contextual.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 컨텍스트/스레드 로컬 세션

[Session은 언제 생성하고, 언제 커밋하고, 언제 닫나요?](session_basics.md#session-faq-whentocreate) 섹션에서 웹 애플리케이션과, [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 범위를 웹 요청의 범위와 연결하는 관행에 중점을 두고 “세션 범위”의 개념을 소개한 것을 떠올려 보세요. 대부분의 현대 웹 프레임워크에는 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 범위를 자동으로 관리할 수 있도록 통합 도구가 포함되어 있으며, 이런 도구를 사용할 수 있으면 사용해야 합니다.

SQLAlchemy에는 사용자 정의 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 범위를 설정하는 데 도움이 되는 자체 헬퍼 객체가 포함되어 있습니다. 서드파티 통합 시스템도 통합 체계를 구성하는 데 이를 사용합니다.

이 객체는 [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session") 객체이며, [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 **레지스트리**를 나타냅니다. 레지스트리 패턴에 익숙하지 않다면 [Patterns of Enterprise Architecture](https://martinfowler.com/eaaCatalog/registry.html)에서 좋은 소개를 찾을 수 있습니다.

경고

[`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session") 레지스트리는 기본적으로 Python `threading.local()`을 사용하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 인스턴스를 추적합니다. **이는 모든 애플리케이션 서버와 반드시 호환되는 것은 아닙니다**. 특히 greenlet이나 다른 대안적 형태의 동시성 제어를 사용하는 서버와는 호환되지 않을 수 있으며, 중간에서 높은 수준의 동시성 시나리오에서 사용하면 경쟁 상태(예: 무작위로 발생하는 실패)로 이어질 수 있습니다. `threading.local()`을 사용하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체를 추적하는 것의 의미를 더 완전히 이해하려면 아래의 [스레드 로컬 범위](#unitofwork-contextual-threadlocal)과 [웹 애플리케이션에서 스레드 로컬 범위 사용하기](#session-lifespan)을 읽고, 전통적인 스레드에 기반하지 않은 애플리케이션 서버를 사용할 때는 더 명시적인 범위 지정 수단을 고려하세요.

참고

[`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session") 객체는 많은 SQLAlchemy 애플리케이션이 사용하는 매우 인기 있고 유용한 객체입니다. 그러나 이는 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 관리 문제에 대한 **한 가지 접근 방식만** 제시한다는 점에 유의하는 것이 중요합니다. SQLAlchemy가 처음이고 특히 “스레드 로컬 변수”라는 용어가 낯설다면, 가능하면 먼저 [Flask-SQLAlchemy](https://pypi.org/project/Flask-SQLAlchemy/)나 [zope.sqlalchemy](https://pypi.org/project/zope.sqlalchemy) 같은 기성 통합 시스템에 익숙해지는 것을 권장합니다.

[`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session")은 새 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체를 만들 수 있는 **팩토리**를 전달하여 호출함으로써 생성합니다. 팩토리는 호출될 때 새 객체를 만드는 것일 뿐이며, [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 경우 가장 흔한 팩토리는 이 섹션의 앞부분에서 소개한 [`sessionmaker`](session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")입니다. 아래에 이 사용법을 보입니다:

```python
>>> from sqlalchemy.orm import scoped_session
>>> from sqlalchemy.orm import sessionmaker

>>> session_factory = sessionmaker(bind=some_engine)
>>> Session = scoped_session(session_factory)
```

우리가 만든 [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session") 객체는 이제 레지스트리를 “호출”할 때 [`sessionmaker`](session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")를 호출합니다:

```python
>>> some_session = Session()
```

위에서 `some_session`은 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 인스턴스이며, 이제 데이터베이스와 통신하는 데 사용할 수 있습니다. 이 같은 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 우리가 만든 [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session") 레지스트리 안에도 존재합니다. 레지스트리를 두 번째로 호출하면 **같은** [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 돌려받습니다:

```python
>>> some_other_session = Session()
>>> some_session is some_other_session
True
```

이 패턴을 사용하면 애플리케이션의 서로 다른 부분이 전역 [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session")을 호출할 수 있으므로, 세션을 명시적으로 전달하지 않아도 그 모든 영역이 같은 세션을 공유할 수 있습니다. 레지스트리에 설정한 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 [`scoped_session.remove()`](#sqlalchemy.orm.scoped_session.remove "sqlalchemy.orm.scoped_session.remove")를 호출하여 레지스트리에 폐기하라고 명시적으로 알릴 때까지 남아 있습니다:

```python
>>> Session.remove()
```

[`scoped_session.remove()`](#sqlalchemy.orm.scoped_session.remove "sqlalchemy.orm.scoped_session.remove") 메서드는 먼저 현재 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 [`Session.close()`](session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close")를 호출합니다. 이는 먼저 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 소유한 연결/트랜잭션 리소스를 해제한 다음 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 자체를 버리는 효과가 있습니다. 여기서 “해제”란 연결이 연결 풀로 반환되고 모든 트랜잭션 상태가 롤백된다는 뜻이며, 이는 궁극적으로 기반 DBAPI 연결의 `rollback()` 메서드를 사용합니다.

이 시점에서 [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session") 객체는 “비어” 있으며, 다시 호출하면 **새** [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 만듭니다. 아래에서 보듯이 이는 이전에 있던 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 같지 않습니다:

```python
>>> new_session = Session()
>>> new_session is some_session
False
```

위의 일련의 단계는 “레지스트리” 패턴의 개념을 간단히 보여 줍니다. 이 기본 개념을 바탕으로 이 패턴이 진행되는 방식의 세부 사항을 살펴볼 수 있습니다.

## 암묵적 메서드 접근

[`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session")의 역할은 간단합니다. 요청하는 모든 이를 위해 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 보관하는 것입니다. 이 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 더 투명하게 접근할 수 있도록 [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session")에는 **프록시 동작**도 포함되어 있습니다. 즉 레지스트리 자체를 직접 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")처럼 취급할 수 있습니다. 이 객체에서 메서드를 호출하면 레지스트리가 유지하는 기반 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")으로 **프록시**됩니다:

```python
Session = scoped_session(some_factory)

# equivalent to:
#
# session = Session()
# print(session.scalars(select(MyClass)).all())
#
print(Session.scalars(select(MyClass)).all())
```

위 코드는 레지스트리를 호출하여 현재 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 얻은 다음 그 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 사용하는 것과 같은 작업을 수행합니다.

## 스레드 로컬 범위

멀티스레드 프로그래밍에 익숙한 사용자는 무언가를 전역 변수로 나타내는 것이 보통 좋지 않은 생각임을 알 것입니다. 이는 전역 객체에 많은 스레드가 동시에 접근함을 뜻하기 때문입니다. [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체는 전적으로 **비동시적인** 방식으로 사용하도록 설계되었으며, 이는 멀티스레딩의 관점에서 “한 번에 하나의 스레드에서만”을 뜻합니다. 따라서 같은 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체가 여러 호출에 걸쳐 유지되는 위의 [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session") 사용 예제는, 많은 스레드에 걸친 여러 호출이 실제로 같은 세션에 대한 핸들을 얻지 않도록 하는 어떤 과정이 필요함을 시사합니다. 이 개념을 **스레드 로컬 저장소**라고 합니다. 이는 각 애플리케이션 스레드마다 별개의 객체를 유지하는 특별한 객체를 사용한다는 뜻입니다. Python은 [threading.local()](https://docs.python.org/library/threading.html#threading.local) 구성 요소를 통해 이를 제공합니다. [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session") 객체는 기본적으로 이 객체를 저장소로 사용하므로, [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session") 레지스트리를 호출하는 모든 이를 위해 단일 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 유지되지만 단일 스레드의 범위 안에서만 그렇습니다. 다른 스레드에서 레지스트리를 호출하는 쪽은 그 스레드에 국한된 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 인스턴스를 얻습니다.

이 기법을 사용하여 [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session")은 여러 스레드에서 안전하게 호출할 수 있는 단일 전역 객체를 애플리케이션에 제공하는 빠르고 비교적 간단한(스레드 로컬 저장소에 익숙하다면) 방법을 제공합니다.

[`scoped_session.remove()`](#sqlalchemy.orm.scoped_session.remove "sqlalchemy.orm.scoped_session.remove") 메서드는 언제나처럼 스레드와 연관된 현재 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 있으면 제거합니다. 그러나 `threading.local()` 객체의 한 가지 장점은 애플리케이션 스레드 자체가 끝나면 그 스레드의 “저장소”도 가비지 컬렉션된다는 것입니다. 따라서 스레드를 생성하고 해체하는 애플리케이션에서 [`scoped_session.remove()`](#sqlalchemy.orm.scoped_session.remove "sqlalchemy.orm.scoped_session.remove")를 호출하지 않고 스레드 로컬 범위를 사용하는 것은 사실 “안전”합니다. 그러나 트랜잭션 자체의 범위, 즉 [`Session.commit()`](session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit")이나 [`Session.rollback()`](session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback")을 통해 트랜잭션을 끝내는 것은, 애플리케이션이 실제로 스레드의 수명을 트랜잭션의 수명에 묶지 않는 한 보통 여전히 적절한 시점에 명시적으로 처리해야 합니다.

## 웹 애플리케이션에서 스레드 로컬 범위 사용하기

[Session은 언제 생성하고, 언제 커밋하고, 언제 닫나요?](session_basics.md#session-faq-whentocreate) 섹션에서 설명한 것처럼 웹 애플리케이션은 **웹 요청**이라는 개념을 중심으로 설계되며, 그런 애플리케이션을 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 통합한다는 것은 보통 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 그 요청과 연관된다는 뜻입니다. 공교롭게도 비동기 프레임워크인 Twisted와 Tornado 같은 주목할 만한 예외를 제외하면, 대부분의 Python 웹 프레임워크는 특정 웹 요청이 단일 *작업자 스레드*의 범위 안에서 수신되고 처리되고 완료되는 간단한 방식으로 스레드를 사용합니다. 요청이 끝나면 작업자 스레드는 작업자 풀로 해제되어 다른 요청을 처리할 수 있게 됩니다.

웹 요청과 스레드의 이 간단한 대응 관계는, [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 웹 요청이 시작된 뒤에만 생성되고 웹 요청이 끝나기 직전에 해체된다면, [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 스레드와 연관시키는 것이 곧 그 스레드 안에서 실행 중인 웹 요청과도 연관시키는 것임을 뜻하며 그 반대도 마찬가지입니다. 따라서 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 웹 애플리케이션과 통합하는 빠른 방법으로 [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session")을 사용하는 것이 흔한 관행입니다. 아래의 시퀀스 다이어그램은 이 흐름을 보여 줍니다.

```text
Web Server          Web Framework        SQLAlchemy ORM Code
--------------      --------------       ------------------------------
startup        ->   Web framework        # Session registry is established
                    initializes          Session = scoped_session(sessionmaker())

incoming
web request    ->   web request     ->   # The registry is *optionally*
                    starts               # called upon explicitly to create
                                         # a Session local to the thread and/or request
                                         Session()

                                         # the Session registry can otherwise
                                         # be used at any time, creating the
                                         # request-local Session() if not present,
                                         # or returning the existing one
                                         Session.execute(select(MyClass)) # ...

                                         Session.add(some_object) # ...

                                         # if data was modified, commit the
                                         # transaction
                                         Session.commit()

                    web request ends  -> # the registry is instructed to
                                         # remove the Session
                                         Session.remove()

                    sends output      <-
outgoing web    <-
response
```

위의 흐름을 사용할 때 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 웹 애플리케이션과 통합하는 과정에는 정확히 두 가지 요구 사항이 있습니다.

1. 웹 애플리케이션이 처음 시작될 때 단일 [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session") 레지스트리를 만들고, 애플리케이션의 나머지 부분에서 이 객체에 접근할 수 있게 합니다.
2. 웹 요청이 끝날 때 [`scoped_session.remove()`](#sqlalchemy.orm.scoped_session.remove "sqlalchemy.orm.scoped_session.remove")가 호출되게 합니다. 보통 웹 프레임워크의 이벤트 시스템과 통합하여 “요청 종료 시” 이벤트를 설정합니다.

앞서 언급했듯이 위의 패턴은 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 웹 프레임워크와 통합하는 **잠재적인 방법 하나일 뿐**이며, 특히 **웹 프레임워크가 웹 요청을 애플리케이션 스레드와 연관시킨다**는 중대한 가정을 합니다. 그러나 **웹 프레임워크 자체가 제공하는 통합 도구가 있으면** [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session") 대신 **그 도구를 사용하는 것을 강력히 권장합니다**.

특히 스레드 로컬을 사용하는 것이 편리할 수는 있지만, [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 현재 스레드가 아니라 **요청과 직접** 연관되는 것이 바람직합니다. 사용자 정의 범위에 관한 다음 섹션에서는 [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session")의 사용을 직접적인 요청 기반 범위나 임의 종류의 범위와 결합할 수 있는 더 고급 구성을 자세히 설명합니다.

## 사용자가 만든 범위 사용하기

[`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session") 객체의 기본 동작인 “스레드 로컬” 범위는 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 “범위를 지정”하는 방법에 관한 여러 선택지 중 하나일 뿐입니다. “지금 우리가 작업하고 있는 현재의 것”을 얻는 기존의 어떤 시스템이든 그것을 바탕으로 사용자 정의 범위를 정의할 수 있습니다.

웹 프레임워크가 라이브러리 함수 `get_current_request()`를 정의한다고 가정합시다. 이 프레임워크를 사용하여 만든 애플리케이션은 언제든지 이 함수를 호출할 수 있으며, 그 결과는 현재 처리 중인 요청을 나타내는 일종의 `Request` 객체입니다. `Request` 객체가 해시 가능하면 이 함수를 [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session")과 쉽게 통합하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 요청과 연관시킬 수 있습니다. 아래에서는 요청이 끝날 때마다 코드를 호출할 수 있게 하는, 웹 프레임워크가 제공하는 가상의 이벤트 표식 `on_request_end`와 함께 이를 보입니다:

```python
from my_web_framework import get_current_request, on_request_end
from sqlalchemy.orm import scoped_session, sessionmaker

Session = scoped_session(sessionmaker(bind=some_engine), scopefunc=get_current_request)

@on_request_end
def remove_session(req):
    Session.remove()
```

위에서는 요청을 반환하는 함수를 “scopefunc”로 전달한다는 점을 제외하면 평소와 같은 방식으로 [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session")을 인스턴스화합니다. 이는 현재 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 반환하기 위해 레지스트리가 호출될 때마다 이 함수를 사용하여 딕셔너리 키를 생성하도록 [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session")에 지시합니다. 이 딕셔너리는 달리 스스로 관리되지 않으므로, 이 경우 신뢰할 수 있는 “제거” 시스템을 구현하는 것이 특히 중요합니다.

## 컨텍스트 세션 API

| 객체 이름 | 설명 |
| --- | --- |
| [QueryPropertyDescriptor](#sqlalchemy.orm.QueryPropertyDescriptor) | 클래스 수준 [`scoped_session.query_property()`](#sqlalchemy.orm.scoped_session.query_property "sqlalchemy.orm.scoped_session.query_property") 어트리뷰트에 적용되는 타입을 기술합니다. |
| [scoped_session](#sqlalchemy.orm.scoped_session) | [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 범위 지정 관리를 제공합니다. |
| [ScopedRegistry](#sqlalchemy.util.ScopedRegistry) | “범위” 함수를 바탕으로 단일 클래스의 인스턴스를 하나 또는 여러 개 저장할 수 있는 레지스트리입니다. |
| [ThreadLocalRegistry](#sqlalchemy.util.ThreadLocalRegistry) | 저장소로 `threading.local()` 변수를 사용하는 [`ScopedRegistry`](#sqlalchemy.util.ScopedRegistry "sqlalchemy.util.ScopedRegistry")입니다. |

***class* sqlalchemy.orm.scoped_session**
  *상속 원본*: `typing.Generic`

  [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 범위 지정 관리를 제공합니다.

  튜토리얼은 [컨텍스트/스레드 로컬 세션](#unitofwork-contextual)을 참고하세요.

  참고

  [비동기 I/O(asyncio)](extensions/asyncio.md#asyncio-toplevel)을 사용할 때는 [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session") 대신 async 호환 클래스인 [`async_scoped_session`](extensions/asyncio.md#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.async_scoped_session")을 사용해야 합니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__call__](#sqlalchemy.orm.scoped_session.__call__)() | 현재 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 반환하며, 없으면 [`scoped_session.session_factory`](#sqlalchemy.orm.scoped_session.session_factory "sqlalchemy.orm.scoped_session.session_factory")를 사용하여 만듭니다. |
  | [__init__](#sqlalchemy.orm.scoped_session.__init__)() | 새 [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session")을 생성합니다. |
  | [add](#sqlalchemy.orm.scoped_session.add)() | 이 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 객체를 넣습니다. |
  | [add_all](#sqlalchemy.orm.scoped_session.add_all)() | 주어진 인스턴스 컬렉션을 이 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 추가합니다. |
  | [autoflush](#sqlalchemy.orm.scoped_session.autoflush) | [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하는 `Session.autoflush` 어트리뷰트의 프록시입니다. |
  | [begin](#sqlalchemy.orm.scoped_session.begin)() | 이 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 아직 시작되지 않았으면 트랜잭션이나 중첩 트랜잭션을 시작합니다. |
  | [begin_nested](#sqlalchemy.orm.scoped_session.begin_nested)() | 이 Session에서 “중첩” 트랜잭션, 예를 들어 SAVEPOINT를 시작합니다. |
  | [bind](#sqlalchemy.orm.scoped_session.bind) | [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하는 `Session.bind` 어트리뷰트의 프록시입니다. |
  | [binds](#sqlalchemy.orm.scoped_session.binds) | [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하는 [`Session.binds`](session_api.md#sqlalchemy.orm.Session.binds "sqlalchemy.orm.Session.binds") 어트리뷰트의 프록시입니다. |
  | [bulk_insert_mappings](#sqlalchemy.orm.scoped_session.bulk_insert_mappings)() | 주어진 매핑 딕셔너리 리스트의 대량 삽입을 수행합니다. |
  | [bulk_save_objects](#sqlalchemy.orm.scoped_session.bulk_save_objects)() | 주어진 객체 리스트의 대량 저장을 수행합니다. |
  | [bulk_update_mappings](#sqlalchemy.orm.scoped_session.bulk_update_mappings)() | 주어진 매핑 딕셔너리 리스트의 대량 업데이트를 수행합니다. |
  | [close](#sqlalchemy.orm.scoped_session.close)() | 이 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 사용하는 트랜잭션 리소스와 ORM 객체를 닫습니다. |
  | [commit](#sqlalchemy.orm.scoped_session.commit)() | 대기 중인 변경 사항을 플러시하고 현재 트랜잭션을 커밋합니다. |
  | [configure](#sqlalchemy.orm.scoped_session.configure)() | 이 [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session")이 사용하는 [`sessionmaker`](session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")를 다시 구성합니다. |
  | [connection](#sqlalchemy.orm.scoped_session.connection)() | 이 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 트랜잭션 상태에 대응하는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체를 반환합니다. |
  | [delete](#sqlalchemy.orm.scoped_session.delete)() | 인스턴스를 삭제된 것으로 표시합니다. |
  | [delete_all](#sqlalchemy.orm.scoped_session.delete_all)() | 여러 인스턴스에 대해 [`Session.delete()`](session_api.md#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete")를 호출합니다. |
  | [deleted](#sqlalchemy.orm.scoped_session.deleted) | 이 `Session` 안에서 ‘삭제됨’으로 표시된 모든 인스턴스의 집합입니다 |
  | [dirty](#sqlalchemy.orm.scoped_session.dirty) | 더티(dirty)로 간주되는 모든 영속 인스턴스의 집합입니다. |
  | [execute](#sqlalchemy.orm.scoped_session.execute)() | SQL 표현식 구성 요소를 실행합니다. |
  | [execution_options](#sqlalchemy.orm.scoped_session.execution_options) | [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하는 `Session.execution_options` 어트리뷰트의 프록시입니다. |
  | [expire](#sqlalchemy.orm.scoped_session.expire)() | 인스턴스의 어트리뷰트를 만료시킵니다. |
  | [expire_all](#sqlalchemy.orm.scoped_session.expire_all)() | 이 Session 안의 모든 영속 인스턴스를 만료시킵니다. |
  | [expunge](#sqlalchemy.orm.scoped_session.expunge)() | 이 `Session`에서 instance를 제거합니다. |
  | [expunge_all](#sqlalchemy.orm.scoped_session.expunge_all)() | 이 `Session`에서 모든 객체 인스턴스를 제거합니다. |
  | [flush](#sqlalchemy.orm.scoped_session.flush)() | 모든 객체 변경 사항을 데이터베이스에 플러시합니다. |
  | [get](#sqlalchemy.orm.scoped_session.get)() | 주어진 기본 키 식별자를 바탕으로 인스턴스를 반환하며, 찾지 못하면 `None`을 반환합니다. |
  | [get_bind](#sqlalchemy.orm.scoped_session.get_bind)() | 이 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 바인딩된 “바인드”를 반환합니다. |
  | [get_one](#sqlalchemy.orm.scoped_session.get_one)() | 주어진 기본 키 식별자를 바탕으로 정확히 하나의 인스턴스를 반환하며, 찾지 못하면 예외를 발생시킵니다. |
  | [identity_key](#sqlalchemy.orm.scoped_session.identity_key)() | 아이덴티티 키를 반환합니다. |
  | [identity_map](#sqlalchemy.orm.scoped_session.identity_map) | [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하는 [`Session.identity_map`](session_api.md#sqlalchemy.orm.Session.identity_map "sqlalchemy.orm.Session.identity_map") 어트리뷰트의 프록시입니다. |
  | [info](#sqlalchemy.orm.scoped_session.info) | 사용자가 수정할 수 있는 딕셔너리입니다. |
  | [is_active](#sqlalchemy.orm.scoped_session.is_active) | 이 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 “부분 롤백” 상태가 아니면 True입니다. |
  | [is_modified](#sqlalchemy.orm.scoped_session.is_modified)() | 주어진 인스턴스에 로컬에서 수정된 어트리뷰트가 있으면 `True`를 반환합니다. |
  | [merge](#sqlalchemy.orm.scoped_session.merge)() | 주어진 인스턴스의 상태를 이 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 안의 대응하는 인스턴스로 복사합니다. |
  | [merge_all](#sqlalchemy.orm.scoped_session.merge_all)() | 여러 인스턴스에 대해 [`Session.merge()`](session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")를 호출합니다. |
  | [new](#sqlalchemy.orm.scoped_session.new) | 이 `Session` 안에서 ‘새로움(new)’으로 표시된 모든 인스턴스의 집합입니다. |
  | [no_autoflush](#sqlalchemy.orm.scoped_session.no_autoflush) | 자동 플러시를 비활성화하는 컨텍스트 관리자를 반환합니다. |
  | [object_session](#sqlalchemy.orm.scoped_session.object_session)() | 객체가 속한 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 반환합니다. |
  | [query](#sqlalchemy.orm.scoped_session.query)() | 이 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 대응하는 새 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 반환합니다. |
  | [query_property](#sqlalchemy.orm.scoped_session.query_property)() | 호출할 때 해당 클래스와 현재 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 대한 레거시 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 만드는 클래스 프로퍼티를 반환합니다. |
  | [refresh](#sqlalchemy.orm.scoped_session.refresh)() | 주어진 인스턴스의 어트리뷰트를 만료시키고 새로 고칩니다. |
  | [remove](#sqlalchemy.orm.scoped_session.remove)() | 현재 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 있으면 폐기합니다. |
  | [reset](#sqlalchemy.orm.scoped_session.reset)() | 이 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 사용하는 트랜잭션 리소스와 ORM 객체를 닫고 세션을 초기 상태로 재설정합니다. |
  | [rollback](#sqlalchemy.orm.scoped_session.rollback)() | 진행 중인 현재 트랜잭션을 롤백합니다. |
  | [scalar](#sqlalchemy.orm.scoped_session.scalar)() | 문을 실행하고 스칼라 결과를 반환합니다. |
  | [scalars](#sqlalchemy.orm.scoped_session.scalars)() | 문을 실행하고 결과를 스칼라로 반환합니다. |
  | [session_factory](#sqlalchemy.orm.scoped_session.session_factory) | __init__에 제공된 session_factory는 이 어트리뷰트에 저장되며 나중에 접근할 수 있습니다. 이는 범위가 지정되지 않은 새 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 필요할 때 유용할 수 있습니다. |

  ***method* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)__call__(*kw: Any*) → _S**
    현재 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 반환하며, 없으면 [`scoped_session.session_factory`](#sqlalchemy.orm.scoped_session.session_factory "sqlalchemy.orm.scoped_session.session_factory")를 사용하여 만듭니다.

    **매개변수:**
      ****kw** – 기존 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 없으면 키워드 인수가 [`scoped_session.session_factory`](#sqlalchemy.orm.scoped_session.session_factory "sqlalchemy.orm.scoped_session.session_factory") 콜러블에 전달됩니다. [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 있는데 키워드 인수가 전달되면 [`InvalidRequestError`](../core/exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")가 발생합니다.

  ***method* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)__init__(*session_factory: [sessionmaker](session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")[_S]*, *scopefunc: Callable[[], Any] | None = None*)**
    새 [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session")을 생성합니다.

    **매개변수:**
      - **session_factory** – 새 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 인스턴스를 만드는 팩토리입니다. 반드시 그런 것은 아니지만 보통 [`sessionmaker`](session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")의 인스턴스입니다.
      - **scopefunc** – 현재 범위를 정의하는 선택적 함수입니다. 전달하지 않으면 [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session") 객체는 “스레드 로컬” 범위를 가정하며, Python `threading.local()`을 사용하여 현재 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 유지합니다. 전달하는 경우 함수는 해시 가능한 토큰을 반환해야 합니다. 이 토큰은 현재 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 저장하고 가져오기 위한 딕셔너리의 키로 사용됩니다.

  ***method* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)add(*instance: object*, *, *_warn: bool = True*) → None**
    이 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 객체를 넣습니다.

    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    [`Session.add()`](session_api.md#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add") 메서드에 전달될 때 [일시적(transient)](../glossary.md#term-transient) 상태인 객체는 다음 플러시까지 [대기(pending)](../glossary.md#term-pending) 상태로 이동하고, 플러시 시점에 [영속(persistent)](../glossary.md#term-persistent) 상태로 이동합니다.

    [`Session.add()`](session_api.md#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add") 메서드에 전달될 때 [분리된(detached)](../glossary.md#term-detached) 상태인 객체는 바로 [영속(persistent)](../glossary.md#term-persistent) 상태로 이동합니다.

    [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 사용하는 트랜잭션이 롤백되면, [`Session.add()`](session_api.md#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add")에 전달될 때 일시적이었던 객체는 다시 [일시적(transient)](../glossary.md#term-transient) 상태로 이동하며 더 이상 이 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 안에 존재하지 않습니다.

    더 보기

    [`Session.add_all()`](session_api.md#sqlalchemy.orm.Session.add_all "sqlalchemy.orm.Session.add_all")

    [새 항목 또는 기존 항목 추가하기](session_basics.md#session-adding) - [Session 사용의 기초](session_basics.md#id1)에 있음

  ***method* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)add_all(*instances: Iterable[object]*) → None**
    주어진 인스턴스 컬렉션을 이 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 추가합니다.

    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    일반적인 동작 설명은 [`Session.add()`](session_api.md#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add")의 문서를 참고하세요.

    더 보기

    [`Session.add()`](session_api.md#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add")

    [새 항목 또는 기존 항목 추가하기](session_basics.md#session-adding) - [Session 사용의 기초](session_basics.md#id1)에 있음

  ***attribute* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)autoflush**
    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하는 `Session.autoflush` 어트리뷰트의 프록시입니다.

  ***method* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)begin(*nested: bool = False*) → [SessionTransaction](session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")**
    이 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 아직 시작되지 않았으면 트랜잭션이나 중첩 트랜잭션을 시작합니다.

    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체에는 **autobegin** 동작이 있으므로 보통 [`Session.begin()`](session_api.md#sqlalchemy.orm.Session.begin "sqlalchemy.orm.Session.begin") 메서드를 명시적으로 호출할 필요가 없습니다. 그러나 트랜잭션 상태가 시작되는 시점의 범위를 제어하기 위해 사용할 수 있습니다.

    가장 바깥쪽 트랜잭션을 시작하는 데 사용할 때, 이 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 이미 트랜잭션 안에 있으면 오류가 발생합니다.

    **매개변수:**
      **nested** – True이면 SAVEPOINT 트랜잭션을 시작하며 [`Session.begin_nested()`](session_api.md#sqlalchemy.orm.Session.begin_nested "sqlalchemy.orm.Session.begin_nested")를 호출하는 것과 동등합니다. SAVEPOINT 트랜잭션에 관한 문서는 [SAVEPOINT 사용하기](session_transaction.md#session-begin-nested)를 참고하세요.

    **반환:**
      [`SessionTransaction`](session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction") 객체입니다. [`SessionTransaction`](session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")은 Python 컨텍스트 관리자로 동작하므로 “with” 블록에서 [`Session.begin()`](session_api.md#sqlalchemy.orm.Session.begin "sqlalchemy.orm.Session.begin")을 사용할 수 있다는 점에 유의하세요. 예제는 [명시적 시작](session_transaction.md#session-explicit-begin)을 참고하세요.

    더 보기

    [자동 시작](session_basics.md#session-autobegin)

    [트랜잭션 관리하기](session_transaction.md#unitofwork-transaction)

    [`Session.begin_nested()`](session_api.md#sqlalchemy.orm.Session.begin_nested "sqlalchemy.orm.Session.begin_nested")

  ***method* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)begin_nested() → [SessionTransaction](session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")**
    이 Session에서 “중첩” 트랜잭션, 예를 들어 SAVEPOINT를 시작합니다.

    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    이 메서드가 올바르게 작동하려면 대상 데이터베이스와 연관된 드라이버가 SQL SAVEPOINT를 지원해야 합니다.

    SAVEPOINT 트랜잭션에 관한 문서는 [SAVEPOINT 사용하기](session_transaction.md#session-begin-nested)를 참고하세요.

    **반환:**
      [`SessionTransaction`](session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction") 객체입니다. [`SessionTransaction`](session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")은 컨텍스트 관리자로 동작하므로 “with” 블록에서 [`Session.begin_nested()`](session_api.md#sqlalchemy.orm.Session.begin_nested "sqlalchemy.orm.Session.begin_nested")를 사용할 수 있다는 점에 유의하세요. 사용 예는 [SAVEPOINT 사용하기](session_transaction.md#session-begin-nested)를 참고하세요.

    더 보기

    [SAVEPOINT 사용하기](session_transaction.md#session-begin-nested)

    [직렬화 가능 격리 / 세이브포인트 / 트랜잭션 DDL](../dialects/sqlite.md#pysqlite-serializable) - SAVEPOINT가 올바르게 작동하도록 SQLite 드라이버에 필요한 특별한 우회 방법. asyncio 사용 사례는 [직렬화 가능 격리 / 세이브포인트 / 트랜잭션 DDL (asyncio 버전)](../dialects/sqlite.md#aiosqlite-serializable) 섹션을 참고하세요.

  ***attribute* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)bind**
    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하는 `Session.bind` 어트리뷰트의 프록시입니다.

  ***attribute* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)binds**
    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하는 [`Session.binds`](session_api.md#sqlalchemy.orm.Session.binds "sqlalchemy.orm.Session.binds") 어트리뷰트의 프록시입니다.

  ***method* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)bulk_insert_mappings(*mapper: _EntityBindKey[Any]*, *mappings: Iterable[Dict[str, Any]]*, *return_defaults: bool = False*, *render_nulls: bool = False*) → None**
    주어진 매핑 딕셔너리 리스트의 대량 삽입을 수행합니다.

    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    Legacy Feature

    이 메서드는 SQLAlchemy 2.0 시리즈부터 레거시 기능입니다. 현대적인 대량 INSERT와 UPDATE는 [ORM 대량 INSERT 문](queryguide/dml.md#orm-queryguide-bulk-insert) 섹션과 [기본 키를 사용하는 ORM 대량 UPDATE](queryguide/dml.md#orm-queryguide-bulk-update) 섹션을 참고하세요. 2.0 API는 이 메서드와 구현 세부 사항을 공유하며 새로운 기능도 추가합니다.

    **매개변수:**
      - **mapper** – 매핑 리스트 안에 표현되는 단일 종류의 객체를 나타내는 매핑된 클래스 또는 실제 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체입니다.
      - **mappings** – 각각 삽입할 매핑된 행의 상태를 매핑된 클래스의 어트리뷰트 이름을 기준으로 담은 딕셔너리의 시퀀스입니다. 조인 상속 매핑처럼 매핑이 여러 테이블을 참조하면, 각 딕셔너리는 모든 테이블에 채워질 모든 키를 담아야 합니다.
      - **return_defaults** –

        True이면 새로 생성된 기본 키 값을 가져오도록 INSERT 과정이 변경됩니다. 이 매개변수의 근거는 보통 [조인 테이블 상속](inheritance.md#joined-inheritance) 매핑을 대량 삽입할 수 있게 하는 것입니다.

        참고

        RETURNING을 지원하지 않는 백엔드의 경우 [`Session.bulk_insert_mappings.return_defaults`](session_api.md#sqlalchemy.orm.Session.bulk_insert_mappings.params.return_defaults "sqlalchemy.orm.Session.bulk_insert_mappings") 매개변수를 사용하면 INSERT 문을 더 이상 일괄 처리할 수 없으므로 성능이 크게 떨어질 수 있습니다. 어떤 백엔드가 영향을 받는지에 관한 배경은 [INSERT 문의 “Insert Many Values” 동작](../core/connections.md#engine-insertmanyvalues)를 참고하세요.
      - **render_nulls** –

        True이면 `None` 값은 INSERT에서 열이 생략되는 대신 INSERT 문에 NULL 값이 포함되게 합니다. 이를 통해 INSERT되는 모든 행이 동일한 열 집합을 갖게 되므로 전체 행 집합을 DBAPI에 일괄 처리할 수 있습니다. 보통은 이전 행과 다른 NULL 값 조합을 담은 각 열 집합이 렌더링된 INSERT 문에서 서로 다른 열들을 생략해야 하며, 이는 별도의 문으로 내보내야 함을 뜻합니다. 이 플래그를 전달하면 전체 행 집합을 하나의 배치로 처리할 수 있음이 보장됩니다. 그러나 그 대가로, 생략된 열에 의해 호출되는 서버 측 기본값이 건너뛰어지므로 이런 기본값이 필요하지 않은지 주의해서 확인해야 합니다.

        경고

        이 플래그를 설정하면 NULL로 삽입되는 열에 대해 **서버 측 기본 SQL 값이 호출되지 않습니다**. NULL 값이 명시적으로 전송됩니다. 작업 전체에서 호출해야 할 서버 측 기본값 함수가 없는지 주의해서 확인해야 합니다.

    더 보기

    [ORM을 사용하는 INSERT, UPDATE, DELETE 문](queryguide/dml.md)

    [`Session.bulk_save_objects()`](session_api.md#sqlalchemy.orm.Session.bulk_save_objects "sqlalchemy.orm.Session.bulk_save_objects")

    [`Session.bulk_update_mappings()`](session_api.md#sqlalchemy.orm.Session.bulk_update_mappings "sqlalchemy.orm.Session.bulk_update_mappings")

  ***method* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)bulk_save_objects(*objects: Iterable[object]*, *return_defaults: bool = False*, *update_changed_only: bool = True*, *preserve_order: bool = True*) → None**
    주어진 객체 리스트의 대량 저장을 수행합니다.

    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    Legacy Feature

    이 메서드는 SQLAlchemy 2.0 시리즈부터 레거시 기능입니다. 현대적인 대량 INSERT와 UPDATE는 [ORM 대량 INSERT 문](queryguide/dml.md#orm-queryguide-bulk-insert) 섹션과 [기본 키를 사용하는 ORM 대량 UPDATE](queryguide/dml.md#orm-queryguide-bulk-update) 섹션을 참고하세요.

    기존 ORM 매핑 객체의 일반적인 INSERT와 UPDATE에는 [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)의 [ORM을 사용한 데이터 조작](../tutorial/orm_data_manipulation.md#tutorial-orm-data-manipulation)에서 소개하는 표준 [작업 단위](../glossary.md#term-unit-of-work) 데이터 관리 패턴을 우선하세요. SQLAlchemy 2.0은 이제 현대적인 방언에서 [INSERT 문의 “Insert Many Values” 동작](../core/connections.md#engine-insertmanyvalues)를 사용하며, 이는 대량 INSERT가 느렸던 이전의 문제를 해결합니다.

    **매개변수:**
      - **objects** –

        매핑된 객체 인스턴스의 시퀀스입니다. 매핑된 객체는 있는 그대로 저장되며, 그 뒤에 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 연관되지 **않습니다**.

        각 객체를 INSERT로 보낼지 UPDATE로 보낼지는 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 전통적인 작업에서 사용하는 것과 같은 규칙에 따라 결정됩니다. 객체에 `InstanceState.key` 어트리뷰트가 설정되어 있으면 객체는 “분리된” 것으로 간주되어 UPDATE가 됩니다. 그렇지 않으면 INSERT를 사용합니다.

        UPDATE의 경우 문은 어떤 어트리뷰트가 변경되어 각 SET 절의 대상이 되는지를 기준으로 그룹화됩니다. `update_changed_only`가 False이면 각 객체 안에 있는 모든 어트리뷰트가 UPDATE 문에 적용됩니다. 이는 문을 더 큰 executemany()로 묶는 데 도움이 될 수 있으며, 어트리뷰트의 이력을 확인하는 오버헤드도 줄입니다.
      - **return_defaults** – True이면 기본값, 즉 정수 기본 키 기본값과 시퀀스를 생성하는 값이 누락된 행은 기본 키 값을 사용할 수 있도록 **한 번에 하나씩** 삽입됩니다. 특히 이를 통해 조인 상속과 다른 다중 테이블 매핑이 미리 기본 키 값을 제공하지 않아도 올바르게 삽입될 수 있습니다. 그러나 [`Session.bulk_save_objects.return_defaults`](session_api.md#sqlalchemy.orm.Session.bulk_save_objects.params.return_defaults "sqlalchemy.orm.Session.bulk_save_objects")는 전반적으로 이 메서드의 **성능 이점을 크게 줄입니다**. 표준 [`Session.add_all()`](session_api.md#sqlalchemy.orm.Session.add_all "sqlalchemy.orm.Session.add_all") 방식을 사용할 것을 강력히 권장합니다.
      - **update_changed_only** – True이면 UPDATE 문은 각 상태에서 변경이 기록된 어트리뷰트를 바탕으로 렌더링됩니다. False이면 기본 키 어트리뷰트를 제외하고 존재하는 모든 어트리뷰트가 SET 절에 렌더링됩니다.
      - **preserve_order** – True이면 삽입과 업데이트의 순서가 객체가 주어진 순서와 정확히 일치합니다. False이면 더 많은 일괄 처리 기회를 위해 공통 타입의 객체를 삽입과 업데이트로 그룹화합니다.

    더 보기

    [ORM을 사용하는 INSERT, UPDATE, DELETE 문](queryguide/dml.md)

    [`Session.bulk_insert_mappings()`](session_api.md#sqlalchemy.orm.Session.bulk_insert_mappings "sqlalchemy.orm.Session.bulk_insert_mappings")

    [`Session.bulk_update_mappings()`](session_api.md#sqlalchemy.orm.Session.bulk_update_mappings "sqlalchemy.orm.Session.bulk_update_mappings")

  ***method* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)bulk_update_mappings(*mapper: _EntityBindKey[Any]*, *mappings: Iterable[Dict[str, Any]]*) → None**
    주어진 매핑 딕셔너리 리스트의 대량 업데이트를 수행합니다.

    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    Legacy Feature

    이 메서드는 SQLAlchemy 2.0 시리즈부터 레거시 기능입니다. 현대적인 대량 INSERT와 UPDATE는 [ORM 대량 INSERT 문](queryguide/dml.md#orm-queryguide-bulk-insert) 섹션과 [기본 키를 사용하는 ORM 대량 UPDATE](queryguide/dml.md#orm-queryguide-bulk-update) 섹션을 참고하세요. 2.0 API는 이 메서드와 구현 세부 사항을 공유하며 새로운 기능도 추가합니다.

    **매개변수:**
      - **mapper** – 매핑 리스트 안에 표현되는 단일 종류의 객체를 나타내는 매핑된 클래스 또는 실제 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체입니다.
      - **mappings** – 각각 업데이트할 매핑된 행의 상태를 매핑된 클래스의 어트리뷰트 이름을 기준으로 담은 딕셔너리의 시퀀스입니다. 조인 상속 매핑처럼 매핑이 여러 테이블을 참조하면, 각 딕셔너리는 모든 테이블에 해당하는 키를 담을 수 있습니다. 존재하면서 기본 키의 일부가 아닌 모든 키는 UPDATE 문의 SET 절에 적용되며, 필수인 기본 키 값은 WHERE 절에 적용됩니다.

    더 보기

    [ORM을 사용하는 INSERT, UPDATE, DELETE 문](queryguide/dml.md)

    [`Session.bulk_insert_mappings()`](session_api.md#sqlalchemy.orm.Session.bulk_insert_mappings "sqlalchemy.orm.Session.bulk_insert_mappings")

    [`Session.bulk_save_objects()`](session_api.md#sqlalchemy.orm.Session.bulk_save_objects "sqlalchemy.orm.Session.bulk_save_objects")

  ***method* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)close() → None**
    이 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 사용하는 트랜잭션 리소스와 ORM 객체를 닫습니다.

    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    이는 이 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 연관된 모든 ORM 객체를 제거하고, 진행 중인 트랜잭션을 끝내며, 이 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 자체가 연관된 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체에서 체크아웃한 모든 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체를 [해제합니다](../glossary.md#term-releases). 그런 다음 이 작업은 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 다시 사용할 수 있는 상태로 둡니다.

    팁

    기본 실행 모드에서 [`Session.close()`](session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close") 메서드는 **Session을 다시 사용하는 것을 막지 않습니다**. [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 자체에는 사실 별도의 “닫힌” 상태가 없습니다. 이는 단지 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 모든 데이터베이스 연결과 ORM 객체를 해제한다는 뜻입니다.

    매개변수 [`Session.close_resets_only`](session_api.md#sqlalchemy.orm.Session.params.close_resets_only "sqlalchemy.orm.Session")를 `False`로 설정하면 대신 `close`가 최종적인 것이 되어 세션에 대한 이후의 모든 동작이 금지됩니다.

    버전 1.4에서 변경: [`Session.close()`](session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close") 메서드는 새 [`SessionTransaction`](session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction") 객체를 즉시 만들지 않습니다. 대신 데이터베이스 작업을 위해 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 다시 사용하는 경우에만 새 [`SessionTransaction`](session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")이 생성됩니다.

    더 보기

    [닫기](session_basics.md#session-closing) - [`Session.close()`](session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close")와 [`Session.reset()`](session_api.md#sqlalchemy.orm.Session.reset "sqlalchemy.orm.Session.reset")의 의미 체계에 관한 세부 사항.

    [`Session.reset()`](session_api.md#sqlalchemy.orm.Session.reset "sqlalchemy.orm.Session.reset") - 매개변수 [`Session.close_resets_only`](session_api.md#sqlalchemy.orm.Session.params.close_resets_only "sqlalchemy.orm.Session")가 `True`로 설정된 `close()`처럼 동작하는 비슷한 메서드.

  ***method* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)commit() → None**
    대기 중인 변경 사항을 플러시하고 현재 트랜잭션을 커밋합니다.

    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    COMMIT 작업이 완료되면 모든 객체가 완전히 [만료되어](../glossary.md#term-expired) 내부 내용이 지워지며, 다음에 객체에 접근할 때 자동으로 다시 불러옵니다. 그 사이에 이 객체들은 만료된 상태이며 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 [분리되면](../glossary.md#term-detached) 작동하지 않습니다. 또한 이 다시 불러오기 작업은 asyncio 지향 API를 사용할 때 지원되지 않습니다. [`Session.expire_on_commit`](session_api.md#sqlalchemy.orm.Session.params.expire_on_commit "sqlalchemy.orm.Session") 매개변수를 사용하여 이 동작을 비활성화할 수 있습니다.

    [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 트랜잭션이 없는 경우, 즉 이전 [`Session.commit()`](session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 호출 이후 이 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 아무 작업도 호출되지 않은 경우, 이 메서드는 내부 전용의 “논리적” 트랜잭션을 시작하고 커밋합니다. 이 트랜잭션은 플러시할 대기 중인 변경 사항이 감지되지 않는 한 보통 데이터베이스에 영향을 주지 않지만, 이벤트 핸들러와 객체 만료 규칙은 여전히 호출합니다.

    가장 바깥쪽 데이터베이스 트랜잭션은 무조건 커밋되며, 유효한 SAVEPOINT는 자동으로 해제됩니다.

    더 보기

    [커밋](session_basics.md#session-committing)

    [트랜잭션 관리하기](session_transaction.md#unitofwork-transaction)

    [AsyncSession을 사용할 때 암묵적 IO 방지하기](extensions/asyncio.md#asyncio-orm-avoid-lazyloads)

  ***method* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)configure(*kwargs: Any*) → None**
    이 [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session")이 사용하는 [`sessionmaker`](session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")를 다시 구성합니다.

    [`sessionmaker.configure()`](session_api.md#sqlalchemy.orm.sessionmaker.configure "sqlalchemy.orm.sessionmaker.configure")를 참고하세요.

  ***method* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)connection(*bind_arguments: _BindArguments | None = None*, *execution_options: CoreExecuteOptionsParameter | None = None*) → [Connection](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")**
    이 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 트랜잭션 상태에 대응하는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체를 반환합니다.

    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    현재 트랜잭션에 대응하는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 반환되거나, 진행 중인 트랜잭션이 없으면 새 트랜잭션이 시작되고 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 반환됩니다(첫 번째 SQL 문이 내보내질 때까지 DBAPI에는 트랜잭션 상태가 설정되지 않는다는 점에 유의하세요).

    다중 바인드 또는 바인딩되지 않은 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 모호함은 선택적 키워드 인수를 통해 해결할 수 있습니다. 이는 궁극적으로 해석에 [`get_bind()`](#sqlalchemy.orm.scoped_session.get_bind "sqlalchemy.orm.scoped_session.get_bind") 메서드를 사용합니다.

    **매개변수:**
      - **bind_arguments** – 바인드 인수의 딕셔너리입니다. “mapper”, “bind”, “clause”, 그리고 [`Session.get_bind()`](session_api.md#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind")에 전달되는 다른 사용자 정의 인수를 포함할 수 있습니다.
      - **execution_options** –

        **연결을 처음 얻을 때에만** [`Connection.execution_options()`](../core/connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options")에 전달될 실행 옵션의 딕셔너리입니다. [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 안에 연결이 이미 있으면 경고가 표시되고 인수는 무시됩니다.

        더 보기

        [트랜잭션 격리 수준 / DBAPI AUTOCOMMIT 설정하기](session_transaction.md#session-transaction-isolation)

  ***method* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)delete(*instance: object*) → None**
    인스턴스를 삭제된 것으로 표시합니다.

    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    전달될 때 객체는 [영속(persistent)](../glossary.md#term-persistent) 상태이거나 [분리된(detached)](../glossary.md#term-detached) 상태라고 가정합니다. 메서드가 호출된 뒤 객체는 다음 플러시가 진행될 때까지 [영속(persistent)](../glossary.md#term-persistent) 상태로 남습니다. 이 기간에 객체는 [`Session.deleted`](session_api.md#sqlalchemy.orm.Session.deleted "sqlalchemy.orm.Session.deleted") 컬렉션의 구성원이기도 합니다.

    다음 플러시가 진행되면 객체는 현재 트랜잭션 안에서 그 행에 대해 `DELETE` 문이 내보내졌음을 나타내는 [삭제된(deleted)](../glossary.md#term-deleted) 상태로 이동합니다. 트랜잭션이 성공적으로 커밋되면 삭제된 객체는 [분리된(detached)](../glossary.md#term-detached) 상태로 이동하며 더 이상 이 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 안에 존재하지 않습니다.

    더 보기

    [삭제하기](session_basics.md#session-deleting) - [Session 사용의 기초](session_basics.md#id1)에 있음

    [`Session.delete_all()`](session_api.md#sqlalchemy.orm.Session.delete_all "sqlalchemy.orm.Session.delete_all") - 여러 인스턴스 버전

  ***method* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)delete_all(*instances: Iterable[object]*) → None**
    여러 인스턴스에 대해 [`Session.delete()`](session_api.md#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete")를 호출합니다.

    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    더 보기

    [`Session.delete()`](session_api.md#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete") - delete에 관한 주 문서

    버전 2.1에 추가.

  ***attribute* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)deleted**
    이 `Session` 안에서 ‘삭제됨’으로 표시된 모든 인스턴스의 집합입니다

    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

  ***attribute* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)dirty**
    더티(dirty)로 간주되는 모든 영속 인스턴스의 집합입니다.

    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    예를 들면 다음과 같습니다:

    ```python
    some_mapped_object in session.dirty
    ```

    인스턴스는 수정되었지만 삭제되지 않았을 때 더티로 간주됩니다.

    이 ‘더티’ 계산은 ‘낙관적’이라는 점에 유의하세요. 대부분의 어트리뷰트 설정이나 컬렉션 수정 작업은 어트리뷰트 값에 실질적인 변화가 없더라도 인스턴스를 ‘더티’로 표시하고 이 집합에 넣습니다. 플러시 시점에 각 어트리뷰트의 값을 이전에 저장된 값과 비교하며, 실질적인 변화가 없으면 SQL 작업이 일어나지 않습니다(이는 비용이 더 큰 작업이므로 플러시 시점에만 수행됩니다).

    인스턴스의 어트리뷰트에 처리해야 할 실질적인 변화가 있는지 확인하려면 [`Session.is_modified()`](session_api.md#sqlalchemy.orm.Session.is_modified "sqlalchemy.orm.Session.is_modified") 메서드를 사용하세요.

  ***method* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)execute(*statement: [Executable](../core/selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")*, *params: _CoreAnyExecuteParams | None = None*, *, *execution_options: OrmExecuteOptionsParameter = {}*, *bind_arguments: _BindArguments | None = None*, *_parent_execute_state: Any | None = None*, *_add_event: Any | None = None*) → [Result](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")[Unpack[TupleAny]]**
    SQL 표현식 구성 요소를 실행합니다.

    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    문 실행의 결과를 나타내는 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 반환합니다.

    예를 들면 다음과 같습니다:

    ```python
    from sqlalchemy import select

    result = session.execute(select(User).where(User.id == 5))
    ```

    [`Session.execute()`](session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")의 API 계약은 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")의 [2.0 스타일](../glossary.md#term-2.0-style) 버전인 [`Connection.execute()`](../core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")와 비슷합니다.

    버전 1.4에서 변경: [2.0 스타일](../glossary.md#term-2.0-style) ORM 사용에서 [`Session.execute()`](session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 메서드는 이제 ORM 문 실행의 주된 지점입니다.

    **매개변수:**
      - **statement** – 실행 가능한 문입니다(즉 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 같은 [`Executable`](../core/selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable") 표현식).
      - **params** – 바인딩된 매개변수 값을 담은 선택적 딕셔너리 또는 딕셔너리의 리스트입니다. 단일 딕셔너리이면 단일 행 실행이 일어나고, 딕셔너리의 리스트이면 “executemany”가 호출됩니다. 각 딕셔너리의 키는 문에 있는 매개변수 이름과 대응해야 합니다.
      - **execution_options** –

        문 실행과 연관될 실행 옵션의 선택적 딕셔너리입니다. 이 딕셔너리는 [`Connection.execution_options()`](../core/connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options")가 받는 옵션의 부분집합을 제공할 수 있으며, ORM 컨텍스트에서만 이해되는 추가 옵션도 제공할 수 있습니다.

        execution_options는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")의 [`Connection.execute()`](../core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute") 같은 메서드로 전달됩니다. 이 메서드에 명시적으로 전달된 execution_options에 가장 높은 우선순위가 주어지고, 그다음은 문 객체에 있는 옵션(있는 경우), 마지막으로 세션 전체에 있는 옵션입니다.

        더 보기

        [ORM 실행 옵션](queryguide/api.md#orm-queryguide-execution-options) - ORM 전용 실행 옵션
      - **bind_arguments** – 바인드를 결정하기 위한 추가 인수의 딕셔너리입니다. “mapper”, “bind” 또는 다른 사용자 정의 인수를 포함할 수 있습니다. 이 딕셔너리의 내용은 [`Session.get_bind()`](session_api.md#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind") 메서드에 전달됩니다.

    **반환:**
      [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체입니다.

  ***attribute* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)execution_options**
    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하는 `Session.execution_options` 어트리뷰트의 프록시입니다.

  ***method* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)expire(*instance: object*, *attribute_names: Iterable[str] | None = None*) → None**
    인스턴스의 어트리뷰트를 만료시킵니다.

    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    인스턴스의 어트리뷰트를 오래된 것으로 표시합니다. 만료된 어트리뷰트에 다음에 접근하면, 주어진 인스턴스의 만료된 모든 어트리뷰트를 불러오기 위해 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 현재 트랜잭션 컨텍스트에 쿼리가 내보내집니다. 격리 수준이 높은 트랜잭션은 그 트랜잭션 밖의 데이터베이스 상태 변화와 관계없이 같은 트랜잭션에서 이전에 읽은 것과 같은 값을 반환한다는 점에 유의하세요.

    [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 모든 객체를 동시에 만료시키려면 [`Session.expire_all()`](session_api.md#sqlalchemy.orm.Session.expire_all "sqlalchemy.orm.Session.expire_all")을 사용하세요.

    [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 기본 동작은 [`Session.rollback()`](session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback") 메서드나 [`Session.commit()`](session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 메서드가 호출될 때마다 모든 상태를 만료시켜 새 트랜잭션에 대해 새 상태를 불러올 수 있게 하는 것입니다. 이러한 이유로 [`Session.expire()`](session_api.md#sqlalchemy.orm.Session.expire "sqlalchemy.orm.Session.expire") 호출은 현재 트랜잭션에서 ORM이 아닌 SQL 문이 내보내진 특정한 경우에만 의미가 있습니다.

    **매개변수:**
      - **instance** – 새로 고칠 인스턴스입니다.
      - **attribute_names** – 만료시킬 어트리뷰트의 부분집합을 나타내는 문자열 어트리뷰트 이름의 선택적 리스트입니다.

    더 보기

    [새로 고침 / 만료](session_state_management.md#session-expire) - 입문 자료

    [`Session.expire()`](session_api.md#sqlalchemy.orm.Session.expire "sqlalchemy.orm.Session.expire")

    [`Session.refresh()`](session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh")

    [`Query.populate_existing()`](queryguide/query.md#sqlalchemy.orm.Query.populate_existing "sqlalchemy.orm.Query.populate_existing")

  ***method* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)expire_all() → None**
    이 Session 안의 모든 영속 인스턴스를 만료시킵니다.

    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    영속 인스턴스의 어트리뷰트에 다음에 접근하면, 주어진 인스턴스의 만료된 모든 어트리뷰트를 불러오기 위해 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 현재 트랜잭션 컨텍스트를 사용하여 쿼리가 내보내집니다. 격리 수준이 높은 트랜잭션은 그 트랜잭션 밖의 데이터베이스 상태 변화와 관계없이 같은 트랜잭션에서 이전에 읽은 것과 같은 값을 반환한다는 점에 유의하세요.

    개별 객체와 그 객체의 개별 어트리뷰트를 만료시키려면 [`Session.expire()`](session_api.md#sqlalchemy.orm.Session.expire "sqlalchemy.orm.Session.expire")를 사용하세요.

    [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 기본 동작은 [`Session.rollback()`](session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback") 메서드나 [`Session.commit()`](session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 메서드가 호출될 때마다 모든 상태를 만료시켜 새 트랜잭션에 대해 새 상태를 불러올 수 있게 하는 것입니다. 이러한 이유로 트랜잭션이 격리되어 있다고 가정하면 보통 [`Session.expire_all()`](session_api.md#sqlalchemy.orm.Session.expire_all "sqlalchemy.orm.Session.expire_all")을 호출할 필요가 없습니다.

    더 보기

    [새로 고침 / 만료](session_state_management.md#session-expire) - 입문 자료

    [`Session.expire()`](session_api.md#sqlalchemy.orm.Session.expire "sqlalchemy.orm.Session.expire")

    [`Session.refresh()`](session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh")

    [`Query.populate_existing()`](queryguide/query.md#sqlalchemy.orm.Query.populate_existing "sqlalchemy.orm.Query.populate_existing")

  ***method* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)expunge(*instance: object*) → None**
    이 `Session`에서 instance를 제거합니다.

    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    이렇게 하면 인스턴스에 대한 모든 내부 참조가 해제됩니다. 캐스케이드는 *expunge* 캐스케이드 규칙에 따라 적용됩니다.

  ***method* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)expunge_all() → None**
    이 `Session`에서 모든 객체 인스턴스를 제거합니다.

    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    이는 이 `Session`의 모든 객체에 `expunge(obj)`를 호출하는 것과 동등합니다.

  ***method* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)flush(*objects: Sequence[Any] | None = None*) → None**
    모든 객체 변경 사항을 데이터베이스에 플러시합니다.

    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    대기 중인 모든 객체의 생성, 삭제, 수정을 INSERT, DELETE, UPDATE 등으로 데이터베이스에 기록합니다. 작업은 Session의 작업 단위 의존성 해결기에 의해 자동으로 정렬됩니다.

    데이터베이스 작업은 현재 트랜잭션 컨텍스트에서 내보내지며, 오류가 발생하지 않는 한 트랜잭션 상태에 영향을 주지 않습니다. 오류가 발생하면 전체 트랜잭션이 롤백됩니다. 트랜잭션 안에서 Python의 변경 사항을 데이터베이스의 트랜잭션 버퍼로 옮기기 위해 원하는 만큼 자주 flush()할 수 있습니다.

    **매개변수:**
      **objects** –

      선택 사항이며, 주어진 컬렉션에 있는 요소에 대해서만 작동하도록 플러시 작업을 제한합니다.

      이 기능은 전체 flush()가 일어나기 전에 특정 객체에 대해 작업해야 할 수 있는 극히 좁은 사용 사례를 위한 것입니다. 일반적인 사용을 의도하지 않습니다.

      버전 2.1부터 폐지됨.

  ***method* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)get(*entity: _EntityBindKey[_O]*, *ident: _PKIdentityArgument*, *, *options: [Sequence](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[ORMOption] | None = None*, *populate_existing: bool | None = None*, *with_for_update: ForUpdateParameter = None*, *identity_token: Any | None = None*, *execution_options: OrmExecuteOptionsParameter = {}*, *bind_arguments: _BindArguments | None = None*) → _O | None**
    주어진 기본 키 식별자를 바탕으로 인스턴스를 반환하며, 찾지 못하면 `None`을 반환합니다.

    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    예를 들면 다음과 같습니다:

    ```python
    my_user = session.get(User, 5)

    some_object = session.get(VersionedFoo, (5, 10))

    some_object = session.get(VersionedFoo, {"id": 5, "version_id": 10})
    ```

    버전 1.4에 추가: 이제 레거시인 [`Query.get()`](queryguide/query.md#sqlalchemy.orm.Query.get "sqlalchemy.orm.Query.get") 메서드에서 옮겨 온 [`Session.get()`](session_api.md#sqlalchemy.orm.Session.get "sqlalchemy.orm.Session.get")을 추가했습니다.

    [`Session.get()`](session_api.md#sqlalchemy.orm.Session.get "sqlalchemy.orm.Session.get")은 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 아이덴티티 맵에 대한 직접 접근을 제공한다는 점에서 특별합니다. 주어진 기본 키 식별자가 로컬 아이덴티티 맵에 있으면, 객체가 완전히 만료된 것으로 표시되지 않은 한 이 컬렉션에서 객체를 직접 반환하고 SQL을 내보내지 않습니다. 없으면 객체를 찾기 위해 SELECT를 수행합니다.

    [`Session.get()`](session_api.md#sqlalchemy.orm.Session.get "sqlalchemy.orm.Session.get")은 객체가 아이덴티티 맵에 있으면서 만료된 것으로 표시되어 있는지도 확인합니다. 이 경우 객체를 새로 고치고 행이 아직 존재하는지 확인하기 위해 SELECT를 내보냅니다. 행이 없으면 [`ObjectDeletedError`](exceptions.md#sqlalchemy.orm.exc.ObjectDeletedError "sqlalchemy.orm.exc.ObjectDeletedError")가 발생합니다.

    **매개변수:**
      - **entity** – 불러올 엔티티의 타입을 나타내는 매핑된 클래스 또는 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")입니다.
      - **ident** –

        기본 키를 나타내는 스칼라, 튜플 또는 딕셔너리입니다. 복합(예: 여러 열) 기본 키의 경우 튜플이나 딕셔너리를 전달해야 합니다.

        단일 열 기본 키에는 보통 스칼라 호출 형식이 가장 편리합니다. 행의 기본 키가 값 “5”이면 호출은 다음과 같습니다:

        ```python
        my_object = session.get(SomeClass, 5)
        ```

        튜플 형식은 보통 매핑된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체의 기본 키 열에 대응하는 순서로, 또는 [`Mapper.primary_key`](mapping_api.md#sqlalchemy.orm.Mapper.params.primary_key "sqlalchemy.orm.Mapper") 구성 매개변수를 사용한 경우 그 매개변수에 사용한 순서로 기본 키 값을 담습니다. 예를 들어 행의 기본 키가 정수 숫자 “5, 10”으로 표현되면 호출은 다음과 같습니다:

        ```python
        my_object = session.get(SomeClass, (5, 10))
        ```

        딕셔너리 형식은 기본 키의 각 요소에 대응하는 매핑된 어트리뷰트 이름을 키로 포함해야 합니다. 매핑된 클래스에 객체의 기본 키 값을 저장하는 어트리뷰트로 `id`, `version_id`가 있으면 호출은 다음과 같습니다:

        ```python
        my_object = session.get(SomeClass, {"id": 5, "version_id": 10})
        ```
      - **options** – 쿼리가 내보내지는 경우 쿼리에 적용될 로더 옵션의 선택적 시퀀스입니다.
      - **populate_existing** – 객체가 이미 있는지와 관계없이, 메서드가 무조건 SQL 쿼리를 내보내고 새로 불러온 데이터로 객체를 새로 고치게 합니다. 이 플래그를 설정하면 실행 옵션으로 전달하는 것보다 우선합니다.
      - **with_for_update** – FOR UPDATE를 사용해야 함을 나타내는 선택적 불리언 `True`이거나, SELECT에 대한 더 구체적인 FOR UPDATE 플래그 집합을 나타내는 플래그를 담은 딕셔너리일 수 있습니다. 플래그는 [`Query.with_for_update()`](queryguide/query.md#sqlalchemy.orm.Query.with_for_update "sqlalchemy.orm.Query.with_for_update")의 매개변수와 일치해야 합니다. [`Session.refresh.lockmode`](session_api.md#sqlalchemy.orm.Session.refresh.params.lockmode "sqlalchemy.orm.Session.refresh") 매개변수를 대신합니다.
      - **execution_options** –

        쿼리가 내보내지는 경우 쿼리 실행과 연관될 실행 옵션의 선택적 딕셔너리입니다. 이 딕셔너리는 [`Connection.execution_options()`](../core/connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options")가 받는 옵션의 부분집합을 제공할 수 있으며, ORM 컨텍스트에서만 이해되는 추가 옵션도 제공할 수 있습니다.

        버전 1.4.29에 추가.

        더 보기

        [ORM 실행 옵션](queryguide/api.md#orm-queryguide-execution-options) - ORM 전용 실행 옵션
      - **bind_arguments** –

        바인드를 결정하기 위한 추가 인수의 딕셔너리입니다. “mapper”, “bind” 또는 다른 사용자 정의 인수를 포함할 수 있습니다. 이 딕셔너리의 내용은 [`Session.get_bind()`](session_api.md#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind") 메서드에 전달됩니다.

        버전 2.0.0rc1에 추가.

    **반환:**
      객체 인스턴스 또는 `None`입니다.

  ***method* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)get_bind(*mapper: _EntityBindKey[_O] | None = None*, *, *clause: [ClauseElement](../core/foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") | None = None*, *bind: _SessionBind | None = None*, *_sa_skip_events: bool | None = None*, *_sa_skip_for_implicit_returning: bool = False*, *kw: Any*) → [Engine](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") | [Connection](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")**
    이 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 바인딩된 “바인드”를 반환합니다.

    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    “바인드”는 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에 명시적으로 직접 바인딩된 경우를 제외하면 보통 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")의 인스턴스입니다.

    여러 개로 바인딩되었거나 바인딩되지 않은 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 경우, `mapper` 인수나 `clause` 인수를 사용하여 반환할 적절한 바인드를 결정합니다.

    “mapper” 인수는 보통 [`Session.query()`](session_api.md#sqlalchemy.orm.Session.query "sqlalchemy.orm.Session.query"), [`Session.flush()`](session_api.md#sqlalchemy.orm.Session.flush "sqlalchemy.orm.Session.flush") 호출 안의 개별 INSERT/UPDATE/DELETE 작업 등의 ORM 작업을 통해 [`Session.get_bind()`](session_api.md#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind")가 호출될 때 존재한다는 점에 유의하세요.

    해석 순서는 다음과 같습니다.

    1. mapper가 주어지고 [`Session.binds`](session_api.md#sqlalchemy.orm.Session.params.binds "sqlalchemy.orm.Session")가 있으면, 먼저 사용 중인 매퍼를, 다음으로 사용 중인 매핑된 클래스를, 그다음으로 매핑된 클래스의 `__mro__`에 있는 기본 클래스를 더 구체적인 상위 클래스에서 더 일반적인 상위 클래스 순으로 바탕으로 하여 바인드를 찾습니다.
    2. clause가 주어지고 `Session.binds`가 있으면, 주어진 절에서 발견되는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체 중 `Session.binds`에 있는 것을 바탕으로 바인드를 찾습니다.
    3. `Session.binds`가 있으면 그것을 반환합니다.
    4. clause가 주어지면, 궁극적으로 절과 연관된 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")에 연결된 바인드를 반환하려고 시도합니다.
    5. mapper가 주어지면, 매퍼가 매핑된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이나 다른 선택 가능 객체와 궁극적으로 연관된 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")에 연결된 바인드를 반환하려고 시도합니다.
    6. 바인드를 찾을 수 없으면 [`UnboundExecutionError`](../core/exceptions.md#sqlalchemy.exc.UnboundExecutionError "sqlalchemy.exc.UnboundExecutionError")가 발생합니다.

    임의 종류의 바인드 해석 체계를 제공하기 위해 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 사용자 정의 서브클래스에서 [`Session.get_bind()`](session_api.md#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind") 메서드를 재정의할 수 있다는 점에 유의하세요. [사용자 정의 수직 분할](persistence_techniques.md#session-custom-partitioning)의 예제를 참고하세요.

    **매개변수:**
      - **mapper** – 선택적 매핑된 클래스 또는 대응하는 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 인스턴스입니다. 바인드는 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")에서, 첫째로 이 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 연관된 “binds” 맵을 참조하여, 둘째로 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 매핑된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 연관된 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")에서 바인드를 참조하여 도출할 수 있습니다.
      - **clause** – [`ClauseElement`](../core/foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")(즉 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select"), [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 등)입니다. `mapper` 인수가 없거나 바인드를 만들 수 없으면, 주어진 표현식 구성 요소에서 바인딩된 요소, 보통 바인딩된 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")와 연관된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 검색합니다.

    더 보기

    [분할 전략 (예: Session마다 여러 데이터베이스 백엔드)](persistence_techniques.md#session-partitioning)

    [`Session.binds`](session_api.md#sqlalchemy.orm.Session.params.binds "sqlalchemy.orm.Session")

    [`Session.bind_mapper()`](session_api.md#sqlalchemy.orm.Session.bind_mapper "sqlalchemy.orm.Session.bind_mapper")

    [`Session.bind_table()`](session_api.md#sqlalchemy.orm.Session.bind_table "sqlalchemy.orm.Session.bind_table")

  ***method* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)get_one(*entity: _EntityBindKey[_O]*, *ident: _PKIdentityArgument*, *, *options: [Sequence](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[ORMOption] | None = None*, *populate_existing: bool | None = None*, *with_for_update: ForUpdateParameter = None*, *identity_token: Any | None = None*, *execution_options: OrmExecuteOptionsParameter = {}*, *bind_arguments: _BindArguments | None = None*) → _O**
    주어진 기본 키 식별자를 바탕으로 정확히 하나의 인스턴스를 반환하며, 찾지 못하면 예외를 발생시킵니다.

    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    쿼리가 행을 선택하지 않으면 [`NoResultFound`](../core/exceptions.md#sqlalchemy.exc.NoResultFound "sqlalchemy.exc.NoResultFound")가 발생합니다.

    인수에 관한 자세한 문서는 [`Session.get()`](session_api.md#sqlalchemy.orm.Session.get "sqlalchemy.orm.Session.get") 메서드를 참고하세요.

    버전 2.0.22에 추가.

    **반환:**
      객체 인스턴스입니다.

    더 보기

    **[`Session.get()`](session_api.md#sqlalchemy.orm.Session.get "sqlalchemy.orm.Session.get") - 동등한 메서드이지만, 대신**
      제공된 기본 키를 가진 행을 찾지 못하면 `None`을 반환합니다

  ***classmethod* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)identity_key(*class_: Type[Any] | None = None*, *ident: Any | [Tuple](../core/sqlelement.md#sqlalchemy.sql.expression.Tuple "sqlalchemy.sql.expression.Tuple")[Any, ...] = None*, *, *instance: Any | None = None*, *row: [Row](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")[Unpack[TupleAny]] | [RowMapping](../core/connections.md#sqlalchemy.engine.RowMapping "sqlalchemy.engine.RowMapping") | None = None*, *identity_token: Any | None = None*) → _IdentityKeyType[Any]**
    아이덴티티 키를 반환합니다.

    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    이는 [`identity_key()`](mapping_api.md#sqlalchemy.orm.util.identity_key "sqlalchemy.orm.util.identity_key")의 별칭입니다.

  ***attribute* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)identity_map**
    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하는 [`Session.identity_map`](session_api.md#sqlalchemy.orm.Session.identity_map "sqlalchemy.orm.Session.identity_map") 어트리뷰트의 프록시입니다.

  ***attribute* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)info**
    사용자가 수정할 수 있는 딕셔너리입니다.

    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    이 딕셔너리의 초깃값은 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 생성자나 [`sessionmaker`](session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker") 생성자 또는 팩토리 메서드의 `info` 인수를 사용하여 채울 수 있습니다. 여기의 딕셔너리는 항상 이 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 국한되며 다른 모든 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체와 독립적으로 수정할 수 있습니다.

  ***attribute* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)is_active**
    이 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 “부분 롤백” 상태가 아니면 True입니다.

    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    버전 1.4에서 변경: [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 더 이상 새 트랜잭션을 즉시 시작하지 않으므로, [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 처음 인스턴스화되면 이 어트리뷰트는 False입니다.

    “부분 롤백” 상태는 보통 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 플러시 과정이 실패했으며, 트랜잭션을 완전히 롤백하려면 [`Session.rollback()`](session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback") 메서드를 호출해야 함을 나타냅니다.

    이 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 전혀 트랜잭션 안에 있지 않으면 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 처음 사용될 때 autobegin하므로, 이 경우 [`Session.is_active`](session_api.md#sqlalchemy.orm.Session.is_active "sqlalchemy.orm.Session.is_active")는 True를 반환합니다.

    그렇지 않고 이 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 트랜잭션 안에 있으며 그 트랜잭션이 내부적으로 롤백되지 않았으면 [`Session.is_active`](session_api.md#sqlalchemy.orm.Session.is_active "sqlalchemy.orm.Session.is_active")는 역시 True를 반환합니다.

    더 보기

    [“This Session’s transaction has been rolled back due to a previous exception during flush.” (또는 비슷한 메시지)](../faq/sessions.md#faq-session-rollback)

    [`Session.in_transaction()`](session_api.md#sqlalchemy.orm.Session.in_transaction "sqlalchemy.orm.Session.in_transaction")

  ***method* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)is_modified(*instance: object*, *include_collections: bool = True*) → bool**
    주어진 인스턴스에 로컬에서 수정된 어트리뷰트가 있으면 `True`를 반환합니다.

    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    이 메서드는 인스턴스의 각 계측된 어트리뷰트의 이력을 가져와, 현재 값을 이전에 플러시되거나 커밋된 값(있는 경우)과 비교합니다.

    이는 사실상 주어진 인스턴스가 [`Session.dirty`](session_api.md#sqlalchemy.orm.Session.dirty "sqlalchemy.orm.Session.dirty") 컬렉션에 있는지 확인하는 것의 더 비싸고 정확한 버전입니다. 각 어트리뷰트의 실질적인 “더티” 상태를 완전히 검사합니다.

    예를 들면 다음과 같습니다:

    ```python
    return session.is_modified(someobject)
    ```

    이 메서드에는 몇 가지 주의 사항이 적용됩니다.

    - [`Session.dirty`](session_api.md#sqlalchemy.orm.Session.dirty "sqlalchemy.orm.Session.dirty") 컬렉션에 있는 인스턴스를 이 메서드로 검사하면 `False`를 보고할 수 있습니다. 이는 객체가 어트리뷰트 변경을 통해 변경 이벤트를 받아 [`Session.dirty`](session_api.md#sqlalchemy.orm.Session.dirty "sqlalchemy.orm.Session.dirty")에 놓였지만, 궁극적으로 상태가 데이터베이스에서 불러온 것과 같아 여기서는 실질적인 변화가 없기 때문입니다.
    - 새 값을 받은 시점에 어트리뷰트가 로드되지 않았거나 만료된 상태였다면, 스칼라 어트리뷰트는 새 값이 적용될 때 이전에 설정된 값을 기록하지 않았을 수 있습니다. 이런 경우 궁극적으로 데이터베이스 값과 실질적인 차이가 없더라도 어트리뷰트가 변경된 것으로 가정합니다. SQLAlchemy는 대부분의 경우 설정 이벤트가 발생할 때 “이전” 값이 필요하지 않습니다. 따라서 이전 값이 없으면, 보통 스칼라 값의 UPDATE가 필요하고 필요하지 않은 소수의 경우에도 방어적인 SELECT를 내보내는 것보다 평균적으로 비용이 적다는 가정을 바탕으로 SQL 호출의 비용을 생략합니다.

      “이전” 값은 어트리뷰트 컨테이너의 `active_history` 플래그가 `True`로 설정된 경우에만 설정 시 무조건 가져옵니다. 이 플래그는 보통 기본 키 어트리뷰트와, 단순한 다대일이 아닌 스칼라 객체 참조에 설정됩니다. 임의의 매핑된 열에 이 플래그를 설정하려면 [`column_property()`](mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")에 `active_history` 인수를 사용하세요.

    **매개변수:**
      - **instance** – 대기 중인 변경 사항이 있는지 검사할 매핑된 인스턴스입니다.
      - **include_collections** – 여러 값을 가진 컬렉션을 작업에 포함해야 하는지를 나타냅니다. 이를 `False`로 설정하면 플러시 시 이 인스턴스에 대한 UPDATE로 이어질 로컬 열 기반 프로퍼티(즉 스칼라 열이나 다대일 외래 키)만 감지할 수 있습니다.

  ***method* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)merge(*instance: _O*, *, *load: bool = True*, *options: [Sequence](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[ORMOption] | None = None*) → _O**
    주어진 인스턴스의 상태를 이 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 안의 대응하는 인스턴스로 복사합니다.

    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    [`Session.merge()`](session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")는 원본 인스턴스의 기본 키 어트리뷰트를 검사하고, 세션에 있는 같은 기본 키의 인스턴스와 조정하려고 시도합니다. 로컬에서 찾지 못하면 기본 키를 바탕으로 데이터베이스에서 객체를 불러오려고 시도하고, 찾을 수 없으면 새 인스턴스를 만듭니다. 그런 다음 원본 인스턴스의 각 어트리뷰트 상태를 대상 인스턴스에 복사합니다. 메서드는 결과 대상 인스턴스를 반환합니다. 원래의 원본 인스턴스는 수정되지 않은 채로 남으며, 아직 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 연관되지 않았다면 연관되지 않은 상태로 유지됩니다.

    연관이 `cascade="merge"`로 매핑되어 있으면 이 작업은 연관된 인스턴스로 연쇄됩니다.

    병합에 관한 자세한 설명은 [병합하기](session_state_management.md#unitofwork-merging)을 참고하세요.

    **매개변수:**
      - **instance** – 병합할 인스턴스입니다.
      - **load** –

        불리언입니다. False이면 [`merge()`](#sqlalchemy.orm.scoped_session.merge "sqlalchemy.orm.scoped_session.merge")는 이력 이벤트를 내보내는 것과 모든 데이터베이스 접근을 생략하는 “고성능” 모드로 전환됩니다. 이 플래그는 2차 캐시에서 객체 그래프를 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")으로 옮기거나, 데이터베이스를 다시 쿼리하지 않고 방금 불러온 객체를 작업자 스레드나 프로세스가 소유한 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")으로 옮기는 것 같은 경우에 사용합니다.

        `load=False` 사용 사례에는 주어진 객체가 “깨끗한” 상태여야 한다는, 즉 들어오는 객체가 어떤 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서든 분리되어 있더라도 플러시해야 할 대기 중인 변경 사항이 없어야 한다는 주의 사항이 추가됩니다. 이는 병합 작업이 로컬 어트리뷰트를 채우고 관련 객체와 컬렉션으로 연쇄될 때, 이력이나 어트리뷰트 이벤트를 생성하지 않고, 그리고 들어오는 데이터를 로드되지 않았을 수 있는 기존의 관련 객체나 컬렉션과 조정할 필요 없이, 값을 대상 객체에 그대로 “찍을” 수 있게 하기 위함입니다. `load=False`의 결과 객체는 항상 “깨끗한” 것으로 만들어지므로 주어진 객체도 “깨끗한” 것이 적절하며, 그렇지 않으면 메서드를 잘못 사용하고 있음을 시사합니다.
      - **options** –

        병합 작업이 데이터베이스에서 객체의 기존 버전을 불러올 때 [`Session.get()`](session_api.md#sqlalchemy.orm.Session.get "sqlalchemy.orm.Session.get") 메서드에 적용될 로더 옵션의 선택적 시퀀스입니다.

        버전 1.4.24에 추가.

    더 보기

    [`make_transient_to_detached()`](session_api.md#sqlalchemy.orm.make_transient_to_detached "sqlalchemy.orm.make_transient_to_detached") - 단일 객체를 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 “병합”하는 대안적 수단을 제공합니다

    [`Session.merge_all()`](session_api.md#sqlalchemy.orm.Session.merge_all "sqlalchemy.orm.Session.merge_all") - 여러 인스턴스 버전

  ***method* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)merge_all(*instances: Iterable[_O]*, *, *load: bool = True*, *options: [Sequence](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[ORMOption] | None = None*) → [Sequence](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[_O]**
    여러 인스턴스에 대해 [`Session.merge()`](session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")를 호출합니다.

    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    더 보기

    [`Session.merge()`](session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge") - merge에 관한 주 문서

    버전 2.1에 추가.

  ***attribute* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)new**
    이 `Session` 안에서 ‘새로움(new)’으로 표시된 모든 인스턴스의 집합입니다.

    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

  ***attribute* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)no_autoflush**
    자동 플러시를 비활성화하는 컨텍스트 관리자를 반환합니다.

    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    e.g.:

    ```python
    with session.no_autoflush:

        some_object = SomeClass()
        session.add(some_object)
        # won't autoflush
        some_object.related_thing = session.query(SomeRelated).first()
    ```

    `with:` 블록 안에서 진행되는 작업에서는 쿼리 접근 시 플러시가 일어나지 않습니다. 이는 아직 완성되지 않은 객체를 플러시하지 않아야 하는, 기존 데이터베이스 쿼리를 포함하는 일련의 객체를 초기화할 때 유용합니다.

  ***classmethod* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)object_session(*instance: object*) → [Session](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.session.Session") | None**
    객체가 속한 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 반환합니다.

    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    이는 [`object_session()`](session_api.md#sqlalchemy.orm.object_session "sqlalchemy.orm.object_session")의 별칭입니다.

  ***method* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)query(entities: _ColumnsClauseArgument[Any]*, *kwargs: Any*) → [Query](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")[Any]**
    이 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 대응하는 새 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 반환합니다.

    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체는 SQLAlchemy 2.0부터 레거시라는 점에 유의하세요. 이제 ORM 쿼리를 생성하는 데 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소를 사용합니다.

    더 보기

    [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)

    [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)

    [레거시 Query API](queryguide/query.md#query-api-toplevel) - 레거시 API 문서

  ***method* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)query_property(*query_cls: Type[[Query](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")[_T]] | None = None*) → [QueryPropertyDescriptor](#sqlalchemy.orm.QueryPropertyDescriptor "sqlalchemy.orm.QueryPropertyDescriptor")**
    호출할 때 해당 클래스와 현재 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 대한 레거시 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 만드는 클래스 프로퍼티를 반환합니다.

    Legacy Feature

    [`scoped_session.query_property()`](#sqlalchemy.orm.scoped_session.query_property "sqlalchemy.orm.scoped_session.query_property") 접근자는 레거시 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체에만 해당하며 [2.0 스타일](../glossary.md#term-1) ORM 사용의 일부로 간주되지 않습니다.

    e.g.:

    ```python
    from sqlalchemy.orm import QueryPropertyDescriptor
    from sqlalchemy.orm import scoped_session
    from sqlalchemy.orm import sessionmaker

    Session = scoped_session(sessionmaker())

    class MyClass:
        query: QueryPropertyDescriptor = Session.query_property()

    # after mappers are defined
    result = MyClass.query.filter(MyClass.name == "foo").all()
    ```

    기본적으로 세션에 구성된 쿼리 클래스의 인스턴스를 만듭니다. 이를 재정의하여 사용자 정의 구현을 사용하려면 `query_cls` 콜러블을 제공하세요. 콜러블은 클래스의 매퍼를 위치 인수로, session을 키워드 인수로 하여 호출됩니다.

    하나의 클래스에 둘 수 있는 쿼리 프로퍼티의 수에는 제한이 없습니다.

  ***method* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)refresh(*instance: object*, *attribute_names: Iterable[str] | None = None*, *with_for_update: ForUpdateParameter = None*) → None**
    주어진 인스턴스의 어트리뷰트를 만료시키고 새로 고칩니다.

    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    선택한 어트리뷰트는 먼저 [`Session.expire()`](session_api.md#sqlalchemy.orm.Session.expire "sqlalchemy.orm.Session.expire")를 사용할 때처럼 만료됩니다. 그런 다음 현재 트랜잭션에서 사용할 수 있는 현재 값으로 열 지향 어트리뷰트를 새로 고치기 위해 데이터베이스에 SELECT 문이 내보내집니다.

    [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 지향 어트리뷰트도 객체에 이미 즉시 로딩되어 있었다면, 원래 로드될 때와 같은 즉시 로딩 전략을 사용하여 즉시 로드됩니다.

    버전 1.4에 추가: - the [`Session.refresh()`](session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh") method
    can also refresh eagerly loaded attributes.

    보통 `select`(또는 “지연”) 로더 전략을 사용하여 로드되는 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 지향 어트리뷰트도 **attribute_names 컬렉션에 명시적으로 이름을 지정하면** 로드되며, `immediate` 로더 전략을 사용하여 어트리뷰트에 대한 SELECT 문을 내보냅니다. 지연 로딩된 관계의 이름이 [`Session.refresh.attribute_names`](session_api.md#sqlalchemy.orm.Session.refresh.params.attribute_names "sqlalchemy.orm.Session.refresh")에 지정되지 않으면 “지연 로딩된” 어트리뷰트로 남으며 암묵적으로 새로 고쳐지지 않습니다.

    버전 2.0.4에서 변경: [`Session.refresh()`](session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh") 메서드는 이제 지연 로딩된 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 지향 어트리뷰트 중 [`Session.refresh.attribute_names`](session_api.md#sqlalchemy.orm.Session.refresh.params.attribute_names "sqlalchemy.orm.Session.refresh") 컬렉션에 명시적으로 이름이 지정된 것을 새로 고칩니다.

    팁

    [`Session.refresh()`](session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh") 메서드는 열 지향 어트리뷰트와 관계 지향 어트리뷰트를 모두 새로 고칠 수 있지만, 주된 초점은 단일 인스턴스의 로컬 열 지향 어트리뷰트를 새로 고치는 데 있습니다. 관계 로더 전략을 명시적으로 제어하면서 많은 객체의 어트리뷰트를 한꺼번에 새로 고치는 기능을 포함한 더 폭넓은 “새로 고침” 기능에는 대신 [populate existing](queryguide/api.md#orm-queryguide-populate-existing) 기능을 사용하세요.

    격리 수준이 높은 트랜잭션은 그 트랜잭션 밖의 데이터베이스 상태 변화와 관계없이 같은 트랜잭션에서 이전에 읽은 것과 같은 값을 반환한다는 점에 유의하세요. 어트리뷰트를 새로 고치는 것은 보통 데이터베이스 행에 아직 접근하지 않은 트랜잭션의 시작 시점에만 의미가 있습니다.

    **매개변수:**
      - **attribute_names** – 선택 사항입니다. 새로 고칠 어트리뷰트의 부분집합을 나타내는 문자열 어트리뷰트 이름의 이터러블 컬렉션입니다.
      - **with_for_update** – FOR UPDATE를 사용해야 함을 나타내는 선택적 불리언 `True`이거나, SELECT에 대한 더 구체적인 FOR UPDATE 플래그 집합을 나타내는 플래그를 담은 딕셔너리일 수 있습니다. 플래그는 [`Query.with_for_update()`](queryguide/query.md#sqlalchemy.orm.Query.with_for_update "sqlalchemy.orm.Query.with_for_update")의 매개변수와 일치해야 합니다. [`Session.refresh.lockmode`](session_api.md#sqlalchemy.orm.Session.refresh.params.lockmode "sqlalchemy.orm.Session.refresh") 매개변수를 대신합니다.

    더 보기

    [새로 고침 / 만료](session_state_management.md#session-expire) - 입문 자료

    [`Session.expire()`](session_api.md#sqlalchemy.orm.Session.expire "sqlalchemy.orm.Session.expire")

    [`Session.expire_all()`](session_api.md#sqlalchemy.orm.Session.expire_all "sqlalchemy.orm.Session.expire_all")

    [기존 객체 채우기(populate_existing)](queryguide/api.md#orm-queryguide-populate-existing) - 모든 ORM 쿼리가 정상적으로 로드될 때처럼 객체를 새로 고칠 수 있게 합니다.

  ***method* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)remove() → None**
    현재 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 있으면 폐기합니다.

    이는 먼저 현재 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 [`Session.close()`](session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close") 메서드를 호출하여, 아직 보유 중인 기존 트랜잭션/연결 리소스를 해제합니다. 구체적으로 트랜잭션은 롤백됩니다. 그런 다음 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 버려집니다. 같은 범위 안에서 다음에 사용할 때 [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session")은 새 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체를 만듭니다.

  ***method* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)reset() → None**
    이 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 사용하는 트랜잭션 리소스와 ORM 객체를 닫고 세션을 초기 상태로 재설정합니다.

    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    이 메서드는 역사적으로 [`Session.close()`](session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close") 메서드가 제공해 온 것과 같은 “재설정 전용” 동작을 제공합니다. 이 동작에서는 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 상태가 마치 객체가 완전히 새것인 것처럼 재설정되어 다시 사용할 준비가 됩니다. 따라서 이 메서드는 [`Session.close_resets_only`](session_api.md#sqlalchemy.orm.Session.params.close_resets_only "sqlalchemy.orm.Session")를 `False`로 설정한 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체에서 “재설정 전용” 동작을 계속 사용할 수 있게 하는 데 유용할 수 있습니다.

    버전 2.0.22에 추가.

    더 보기

    [닫기](session_basics.md#session-closing) - [`Session.close()`](session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close")와 [`Session.reset()`](session_api.md#sqlalchemy.orm.Session.reset "sqlalchemy.orm.Session.reset")의 의미 체계에 관한 세부 사항.

    [`Session.close()`](session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close") - 매개변수 [`Session.close_resets_only`](session_api.md#sqlalchemy.orm.Session.params.close_resets_only "sqlalchemy.orm.Session")가 `False`로 설정된 경우 Session의 재사용을 추가로 막는 비슷한 메서드.

  ***method* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)rollback() → None**
    진행 중인 현재 트랜잭션을 롤백합니다.

    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    진행 중인 트랜잭션이 없으면 이 메서드는 아무 일도 하지 않고 통과합니다.

    이 메서드는 항상 최상위 데이터베이스 트랜잭션을 롤백하며, 진행 중일 수 있는 중첩 트랜잭션을 모두 버립니다.

    더 보기

    [롤백](session_basics.md#session-rollback)

    [트랜잭션 관리하기](session_transaction.md#unitofwork-transaction)

  ***method* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)scalar(*statement: [Executable](../core/selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")*, *params: _CoreSingleExecuteParams | None = None*, *, *execution_options: OrmExecuteOptionsParameter = {}*, *bind_arguments: _BindArguments | None = None*, *kw: Any*) → Any**
    문을 실행하고 스칼라 결과를 반환합니다.

    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    사용법과 매개변수는 [`Session.execute()`](session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")와 같으며, 반환 결과는 스칼라 Python 값입니다.

  ***method* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)scalars(*statement: [Executable](../core/selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")*, *params: _CoreAnyExecuteParams | None = None*, *, *execution_options: OrmExecuteOptionsParameter = {}*, *bind_arguments: _BindArguments | None = None*, *kw: Any*) → [ScalarResult](../core/connections.md#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult")[Any]**
    문을 실행하고 결과를 스칼라로 반환합니다.

    [`scoped_session`](#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session") 클래스를 대신하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    사용법과 매개변수는 [`Session.execute()`](session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")와 같으며, 반환 결과는 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 아니라 단일 요소를 반환하는 [`ScalarResult`](../core/connections.md#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult") 필터링 객체입니다.

    **반환:**
      [`ScalarResult`](../core/connections.md#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult") 객체입니다

    버전 1.4.24에 추가: [`Session.scalars()`](session_api.md#sqlalchemy.orm.Session.scalars "sqlalchemy.orm.Session.scalars")를 추가했습니다

    버전 1.4.26에 추가: [`scoped_session.scalars()`](#sqlalchemy.orm.scoped_session.scalars "sqlalchemy.orm.scoped_session.scalars")를 추가했습니다

    더 보기

    [ORM 엔티티 선택하기](queryguide/select.md#orm-queryguide-select-orm-entities) - [`Session.execute()`](session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")의 동작을 [`Session.scalars()`](session_api.md#sqlalchemy.orm.Session.scalars "sqlalchemy.orm.Session.scalars")와 대조합니다

  ***attribute* [`sqlalchemy.orm.scoped_session.`](#sqlalchemy.orm.scoped_session)session_factory*: [sessionmaker](session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")[_S]***
    __init__에 제공된 session_factory는 이 어트리뷰트에 저장되며 나중에 접근할 수 있습니다. 이는 범위가 지정되지 않은 새 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 필요할 때 유용할 수 있습니다.

***class* sqlalchemy.util.ScopedRegistry**
  *상속 원본*: `typing.Generic`

  “범위” 함수를 바탕으로 단일 클래스의 인스턴스를 하나 또는 여러 개 저장할 수 있는 레지스트리입니다.

  이 객체는 `__call__`을 “getter”로 구현하므로, `myregistry()`를 호출하면 현재 범위에 대해 담긴 객체가 반환됩니다.

  **매개변수:**
    - **createfunc** – 레지스트리에 놓을 새 객체를 반환하는 콜러블
    - **scopefunc** – 객체를 저장하고 가져오기 위한 키를 반환하는 콜러블입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.util.ScopedRegistry.__init__)() | 새 [`ScopedRegistry`](#sqlalchemy.util.ScopedRegistry "sqlalchemy.util.ScopedRegistry")를 생성합니다. |
  | [clear](#sqlalchemy.util.ScopedRegistry.clear)() | 현재 범위가 있으면 비웁니다. |
  | [has](#sqlalchemy.util.ScopedRegistry.has)() | 현재 범위에 객체가 있으면 True를 반환합니다. |
  | [set](#sqlalchemy.util.ScopedRegistry.set)() | 현재 범위의 값을 설정합니다. |

  ***method* [`sqlalchemy.util.ScopedRegistry.`](#sqlalchemy.util.ScopedRegistry)__init__(*createfunc: Callable[[], _T]*, *scopefunc: Callable[[], Any]*)**
    새 [`ScopedRegistry`](#sqlalchemy.util.ScopedRegistry "sqlalchemy.util.ScopedRegistry")를 생성합니다.

    **매개변수:**
      - **createfunc** – 현재 범위에 값이 없으면 새 값을 생성하는 생성 함수입니다.
      - **scopefunc** – 현재 범위를 나타내는 해시 가능한 토큰(예: 현재 스레드 식별자)을 반환하는 함수입니다.

  ***method* [`sqlalchemy.util.ScopedRegistry.`](#sqlalchemy.util.ScopedRegistry)clear() → None**
    현재 범위가 있으면 비웁니다.

  ***method* [`sqlalchemy.util.ScopedRegistry.`](#sqlalchemy.util.ScopedRegistry)has() → bool**
    현재 범위에 객체가 있으면 True를 반환합니다.

  ***method* [`sqlalchemy.util.ScopedRegistry.`](#sqlalchemy.util.ScopedRegistry)set(*obj: _T*) → None**
    현재 범위의 값을 설정합니다.

***class* sqlalchemy.util.ThreadLocalRegistry**
  *상속 원본*: [`sqlalchemy.util.ScopedRegistry`](#sqlalchemy.util.ScopedRegistry "sqlalchemy.util.ScopedRegistry")

  저장소로 `threading.local()` 변수를 사용하는 [`ScopedRegistry`](#sqlalchemy.util.ScopedRegistry "sqlalchemy.util.ScopedRegistry")입니다.

***class* sqlalchemy.orm.QueryPropertyDescriptor**
  *상속 원본*: `typing.Protocol`

  클래스 수준 [`scoped_session.query_property()`](#sqlalchemy.orm.scoped_session.query_property "sqlalchemy.orm.scoped_session.query_property") 어트리뷰트에 적용되는 타입을 기술합니다.

  버전 2.0.5에 추가.
