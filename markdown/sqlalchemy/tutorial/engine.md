<!-- 원문: https://docs.sqlalchemy.org/en/21/tutorial/engine.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

SQLAlchemy 1.4 / 2.0 Tutorial

이 페이지는 [SQLAlchemy 통합 튜토리얼](index.md)의 일부입니다.

이전: [SQLAlchemy 통합 튜토리얼](index.md) | 다음: [트랜잭션과 DBAPI로 작업하기](dbapi_transactions.md)

# 연결 수립하기 - Engine

**ORM 독자와 Core 독자 모두 환영합니다!**

데이터베이스에 연결하는 모든 SQLAlchemy 애플리케이션은 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 사용해야 합니다. 이 짧은 섹션은 모두를 위한 것입니다.

모든 SQLAlchemy 애플리케이션은 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")이라는 객체에서 시작합니다. 이 객체는 특정 데이터베이스에 대한 연결의 중심 소스 역할을 하며, 이러한 데이터베이스 연결을 위한 팩토리와 함께 [연결 풀](../core/pooling.md#pooling-toplevel)이라는 보관 공간을 제공합니다. 엔진은 보통 특정 데이터베이스 서버에 대해 한 번만 생성되는 전역 객체이며, 데이터베이스 호스트나 백엔드에 연결하는 방법을 기술하는 URL 문자열로 구성합니다.

이 튜토리얼에서는 메모리에만 존재하는 SQLite 데이터베이스를 사용합니다. 미리 준비된 실제 데이터베이스 없이도 쉽게 테스트할 수 있는 방법입니다. [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")은 [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine") 함수로 만듭니다.

```pycon+sql
>>> from sqlalchemy import create_engine
>>> engine = create_engine("sqlite+pysqlite:///:memory:", echo=True)
```

[`create_engine`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")의 주요 인수는 문자열 URL이며, 위에서는 `"sqlite+pysqlite:///:memory:"` 문자열로 전달했습니다. 이 문자열은 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에 세 가지 중요한 사실을 알려 줍니다.

1. 어떤 종류의 데이터베이스와 통신하는가? 위의 `sqlite` 부분에 해당하며, SQLAlchemy에서 [dialect](../glossary.md#term-dialect)라고 하는 객체와 연결됩니다.
2. 어떤 [DBAPI](../glossary.md#term-DBAPI)를 사용하는가? Python [DBAPI](../glossary.md#term-DBAPI)는 SQLAlchemy가 특정 데이터베이스와 상호작용하는 데 사용하는 서드파티 드라이버입니다. 이 경우에는 `pysqlite`라는 이름을 사용하며, 최신 Python에서 이는 SQLite용 표준 라이브러리 인터페이스인 [sqlite3](https://docs.python.org/library/sqlite3.html)입니다. 생략하면 SQLAlchemy는 선택한 특정 데이터베이스의 기본 [DBAPI](../glossary.md#term-DBAPI)를 사용합니다.
3. 데이터베이스를 어떻게 찾는가? 이 경우 URL에 `/:memory:`라는 문구가 포함되어 있는데, 이는 **메모리에만 존재하는** 데이터베이스를 사용할 것임을 `sqlite3` 모듈에 알려 줍니다. 이런 종류의 데이터베이스는 서버가 필요 없고 새 파일을 만들 필요도 없어 실험용으로 안성맞춤입니다.

지연 연결

[`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")이 처음 반환한 시점의 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")은 아직 실제로 데이터베이스에 연결을 시도하지 않은 상태입니다. 연결은 데이터베이스에 대한 작업을 처음 요청받을 때 비로소 이루어집니다. 이는 [lazy initialization](../glossary.md#term-lazy-initialization)이라고 하는 소프트웨어 디자인 패턴입니다.

또한 [`create_engine.echo`](../core/engines.md#sqlalchemy.create_engine.params.echo "sqlalchemy.create_engine") 매개변수를 지정했습니다. 이 매개변수는 실행하는 모든 SQL을 표준 출력에 쓰는 Python 로거에 기록하도록 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에 지시합니다. 이 플래그는 [Python 로깅을 더 정식으로](../core/engines.md#dbengine-logging) 설정하는 과정을 줄인 방법이며, 스크립트에서 실험할 때 유용합니다. 많은 SQL 예제에는 `[SQL]` 링크 아래에 이 SQL 로깅 출력이 포함되어 있으며, 링크를 클릭하면 전체 SQL 상호작용이 나타납니다.

SQLAlchemy 1.4 / 2.0 Tutorial

다음 튜토리얼 섹션: [트랜잭션과 DBAPI로 작업하기](dbapi_transactions.md)
