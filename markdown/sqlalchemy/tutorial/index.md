<!-- 원문: https://docs.sqlalchemy.org/en/21/tutorial/index.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# SQLAlchemy 통합 튜토리얼

이 문서에 대하여

SQLAlchemy 통합 튜토리얼(Unified Tutorial)은 SQLAlchemy의 Core와 ORM 구성 요소를 통합하여 SQLAlchemy 전체에 대한 하나의 소개서 역할을 합니다. SQLAlchemy 1.x 계열 사용자를 위해 설명하면, [2.0 style](../glossary.md#term-2.0-style)로 작업할 때 ORM은 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소를 사용하는 Core 방식의 쿼리를 사용하며, Core 연결과 ORM 세션의 트랜잭션 의미 체계는 동등합니다. 각 섹션의 파란색 테두리 스타일에 주목하세요. 특정 주제가 얼마나 “ORM다운지” 알려 줍니다!

이미 SQLAlchemy에 익숙한 사용자, 특히 1.4 전환 단계에서 기존 애플리케이션을 SQLAlchemy 2.0 계열로 마이그레이션하려는 사용자는 [SQLAlchemy 2.0 - Major Migration Guide](https://docs.sqlalchemy.org/en/21/changelog/migration_20.html#migration-20-toplevel) 문서도 확인하세요.

이 문서는 처음 접하는 사람에게는 **매우** 상세하지만, 끝까지 읽고 나면 **연금술사(Alchemist)**라고 할 수 있을 것입니다.

SQLAlchemy는 한쪽이 다른 쪽 위에 구축된 두 개의 별개 API로 제공됩니다. 이 API를 **Core**와 **ORM**이라고 합니다.

**SQLAlchemy Core**는 “데이터베이스 툴킷”으로서 SQLAlchemy의 기초가 되는 구조입니다. 이 라이브러리는 데이터베이스 연결을 관리하고, 데이터베이스 쿼리 및 결과와 상호작용하며, SQL 문을 프로그래밍 방식으로 구성하는 도구를 제공합니다.

**주로 Core 전용인** 섹션은 ORM을 언급하지 않습니다. 이런 섹션에서 사용하는 SQLAlchemy 구성 요소는 `sqlalchemy` 네임스페이스에서 임포트합니다. 주제 분류를 나타내는 추가 표시로 **오른쪽에 진한 파란색 테두리**도 있습니다. ORM을 사용할 때도 이러한 개념은 여전히 작용하지만 사용자 코드에 명시적으로 드러나는 경우는 적습니다. ORM 사용자는 이 섹션을 읽되, ORM 중심 코드에서 이 API를 직접 사용하게 되리라고 기대하지는 않아야 합니다.

**SQLAlchemy ORM**은 Core를 바탕으로 선택적인 **객체 관계 매핑** 기능을 제공합니다. ORM은 사용자 정의 Python 클래스를 데이터베이스 테이블 및 다른 구성 요소에 **매핑**할 수 있는 추가 구성 계층과, **Session**이라고 하는 객체 영속화 메커니즘을 제공합니다. 그런 다음 Core 수준의 SQL 표현식 언어를 확장하여 사용자 정의 객체를 기준으로 SQL 쿼리를 구성하고 호출할 수 있게 합니다.

**주로 ORM 전용인** 섹션은 ORM 관련 주제임을 분명히 하기 위해 **제목에 “ORM”이라는 문구를 포함**합니다. 이런 섹션에서 사용하는 SQLAlchemy 구성 요소는 `sqlalchemy.orm` 네임스페이스에서 임포트합니다. 마지막으로 주제 분류를 나타내는 추가 표시로 **왼쪽에 연한 파란색 테두리**도 있습니다. Core만 사용하는 사용자는 이 섹션을 건너뛰어도 됩니다.

이 튜토리얼의 **대부분의** 섹션은 **ORM에서도 명시적으로 사용하는 Core 개념**을 설명합니다. 특히 SQLAlchemy 2.0에서는 ORM 안에서 Core API를 사용하는 통합 수준이 훨씬 높아졌습니다.

이러한 섹션마다 ORM 사용자가 이 프로그래밍 패턴을 어느 정도 사용하게 될지 설명하는 **소개 글**이 있습니다. 이 섹션의 SQLAlchemy 구성 요소는 `sqlalchemy` 네임스페이스에서 임포트하며, 경우에 따라 `sqlalchemy.orm` 구성 요소를 함께 사용합니다. 주제 분류를 나타내는 추가 표시로 이 섹션에는 **왼쪽의 얇고 연한 테두리와 오른쪽의 두껍고 진한 테두리가 모두** 있습니다. Core 사용자와 ORM 사용자 모두 이 섹션의 개념을 똑같이 익혀 두어야 합니다.

## 튜토리얼 개요

이 튜토리얼은 두 개념을 자연스러운 학습 순서에 따라, 처음에는 주로 Core 중심으로 접근하고 그다음 더 ORM 중심적인 개념으로 확장하면서 설명합니다.

이 튜토리얼의 주요 섹션은 다음과 같습니다.

- [연결 수립하기 - Engine](engine.md#tutorial-engine) - 모든 SQLAlchemy 애플리케이션은 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체에서 시작합니다. 이 객체를 만드는 방법을 설명합니다.
- [트랜잭션과 DBAPI로 작업하기](dbapi_transactions.md#tutorial-working-with-transactions) - [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")과 관련 객체인 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 및 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")의 사용 API를 설명합니다. 이 내용은 Core 중심이지만 ORM 사용자도 최소한 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체에는 익숙해지는 것이 좋습니다.
- [데이터베이스 메타데이터로 작업하기](metadata.md#tutorial-working-with-metadata) - SQLAlchemy의 SQL 추상화와 ORM은 모두 데이터베이스 스키마 구성 요소를 Python 객체로 정의하는 체계에 의존합니다. 이 섹션에서는 Core와 ORM 양쪽의 관점에서 그 방법을 소개합니다.
- [데이터로 작업하기](data.md#tutorial-working-with-data) - 데이터베이스에서 데이터를 생성, 선택, 업데이트, 삭제하는 방법을 배웁니다. 이른바 [CRUD](../glossary.md#term-CRUD) 작업을 SQLAlchemy Core의 관점에서 설명하고, 대응하는 ORM 기능으로 가는 링크를 제공합니다. [SELECT 문 사용하기](data_select.md#tutorial-selecting-data)에서 자세히 소개하는 SELECT 작업은 Core와 ORM에 똑같이 적용됩니다.
- [ORM을 사용한 데이터 조작](orm_data_manipulation.md#tutorial-orm-data-manipulation)은 ORM의 영속화 프레임워크를 다룹니다. 기본적으로 삽입, 업데이트, 삭제를 수행하는 ORM 중심의 방법과 트랜잭션을 처리하는 방법입니다.
- [ORM 관련 객체로 작업하기](orm_related_objects.md#tutorial-orm-related-objects)는 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소의 개념을 소개하고 그 사용법을 간략히 살펴보며, 더 깊이 있는 문서로 가는 링크를 제공합니다.
- [더 읽을거리](further_reading.md#tutorial-further-reading)은 이 튜토리얼에서 소개한 개념을 완전히 설명하는 주요 최상위 문서 섹션을 나열합니다.

### 버전 확인

이 튜토리얼은 [doctest](https://docs.python.org/3/library/doctest.html)라는 시스템을 사용해 작성되었습니다. `>>>`가 붙은 모든 코드 발췌는 실제로 SQLAlchemy 테스트 스위트의 일부로 실행되며, 독자는 자신의 Python 인터프리터로 제시된 코드 예제를 실시간으로 따라 해 볼 수 있습니다.

예제를 실행한다면 먼저 SQLAlchemy **버전 2.1**을 사용하고 있는지 간단히 확인하는 것이 좋습니다.

```pycon+sql
>>> import sqlalchemy
>>> sqlalchemy.__version__  
2.1.0
```

SQLAlchemy 통합 튜토리얼

다음 섹션: [연결 수립하기 - Engine](engine.md)
