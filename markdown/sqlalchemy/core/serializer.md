<!-- 원문: https://docs.sqlalchemy.org/en/21/core/serializer.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 표현식 직렬화 확장

“컨텍스트를 고려한” 역직렬화를 허용하는, SQLAlchemy 쿼리 구조에 사용하는 Serializer/Deserializer 객체입니다.

Legacy Feature

직렬화 확장은 **레거시**이며 새 개발에 사용해서는 안 됩니다.

sqlalchemy.sql.* 또는 sqlalchemy.orm.*을 기반으로 하는 모든 SQLAlchemy 쿼리 구조를 사용할 수 있습니다. 구조가 참조하는 매퍼, Table, Column, Session 등은 직렬화된 형태로 유지되지 않으며, 대신 역직렬화될 때 쿼리 구조와 다시 연관됩니다.

경고

직렬화 확장은 객체를 직렬화하고 역직렬화하는 데 pickle을 사용하므로 [Python 문서](https://docs.python.org/3/library/pickle.html)에서 언급하는 것과 같은 보안 고려 사항이 적용됩니다.

사용법은 표준 Python pickle 모듈과 거의 같습니다:

```python
from sqlalchemy.ext.serializer import loads, dumps

metadata = MetaData(bind=some_engine)
Session = scoped_session(sessionmaker())

# ... define mappers

query = (
    Session.query(MyClass)
    .filter(MyClass.somedata == "foo")
    .order_by(MyClass.sortkey)
)

# pickle the query
serialized = dumps(query)

# unpickle.  Pass in metadata + scoped_session
query2 = loads(serialized, metadata, Session)

print(query2.all())
```

원시 pickle을 사용할 때와 비슷한 제한이 적용됩니다. 매핑된 클래스는 그 자체가 pickle 가능해야 하며, 이는 모듈 수준 네임스페이스에서 임포트할 수 있어야 한다는 의미입니다.

serializer 모듈은 쿼리 구조에만 적합합니다. 다음에는 필요하지 않습니다.

- 사용자 정의 클래스의 인스턴스. 일반적인 경우 이러한 인스턴스에는 엔진, 세션 또는 표현식 구성 요소에 대한 참조가 포함되지 않으며 직접 직렬화할 수 있습니다.
- 직렬화된 구조에서 전적으로 로드될(즉 애플리케이션에 아직 선언되지 않은) Table 메타데이터. 일반 pickle.loads()/dumps()를 사용하여 모든 `MetaData` 객체, 일반적으로 이전의 어느 시점에 기존 데이터베이스에서 리플렉션된 객체를 완전히 덤프할 수 있습니다. serializer 모듈은 반대로 Table 메타데이터가 이미 메모리에 있는 경우를 위한 것입니다.

| 객체 이름 | 설명 |
| --- | --- |
| [Deserializer](#sqlalchemy.ext.serializer.Deserializer) |  |
| [dumps](#sqlalchemy.ext.serializer.dumps)(obj[, protocol]) |  |
| [loads](#sqlalchemy.ext.serializer.loads)(data[, metadata, scoped_session, engine]) |  |
| [Serializer](#sqlalchemy.ext.serializer.Serializer) |  |

***class* sqlalchemy.ext.serializer.Deserializer**
  *상속 원본*: `_pickle.Unpickler`

  | Member Name | 설명 |
  | --- | --- |
  | [get_engine](#sqlalchemy.ext.serializer.Deserializer.get_engine)() |  |
  | [persistent_load](#sqlalchemy.ext.serializer.Deserializer.persistent_load)() |  |

  ***method* [`sqlalchemy.ext.serializer.Deserializer.`](#sqlalchemy.ext.serializer.Deserializer)get_engine()**

  ***method* [`sqlalchemy.ext.serializer.Deserializer.`](#sqlalchemy.ext.serializer.Deserializer)persistent_load(*id_*)**

***class* sqlalchemy.ext.serializer.Serializer**
  *상속 원본*: `_pickle.Pickler`

  | Member Name | 설명 |
  | --- | --- |
  | [persistent_id](#sqlalchemy.ext.serializer.Serializer.persistent_id)() |  |

  ***method* [`sqlalchemy.ext.serializer.Serializer.`](#sqlalchemy.ext.serializer.Serializer)persistent_id(*obj*)**

***function* sqlalchemy.ext.serializer.dumps(*obj*, *protocol=5*)**

***function* sqlalchemy.ext.serializer.loads(*data*, *metadata=None*, *scoped_session=None*, *engine=None*)**
