<!-- 원문: https://docs.sqlalchemy.org/en/21/index.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# SQLAlchemy 문서

시작하기

SQLAlchemy가 처음이라면 여기서 시작하세요.

- **Python 초보자:** [설치 안내](intro.md#installation) - pip와 비슷한 도구로 설치하는 기본 방법
- **Python 숙련자:** [SQLAlchemy 개요](intro.md) - SQLAlchemy 구조의 간략한 개요

튜토리얼

SQLAlchemy를 처음 쓰는 사용자는 물론 이전 SQLAlchemy 릴리스 계열에 익숙한 사용자도 [SQLAlchemy 통합 튜토리얼](tutorial/index.md)부터 시작하는 것이 좋습니다. 이 튜토리얼은 ORM을 쓰거나 Core만 쓸 때 연금술사(Alchemist)가 알아야 할 모든 것을 다룹니다.

- **빠르게 훑어보기:** [ORM 빠른 시작](orm/quickstart.md) - ORM으로 작업하는 모습을 보여 주는 간략한 개요
- **모든 사용자:** [SQLAlchemy 통합 튜토리얼](tutorial/index.md) - Core와 ORM 사용법을 모두 다루는 심층 튜토리얼

마이그레이션 안내

SQLAlchemy 버전 2.1로 업그레이드하는 사용자는 다음 문서를 읽어 보세요.

- [SQLAlchemy 2.1의 새로운 기능](https://docs.sqlalchemy.org/en/21/changelog/migration_21.html) - 버전 2.1의 새로운 기능과 동작

SQLAlchemy 1.x 버전(예: 버전 1.4)에서 전환하는 사용자는 먼저 버전 2.0으로 전환한 다음, 2.0에서 2.1로 가는 더 작은 전환에 필요한 추가 변경을 진행해야 합니다. 1.x에서 2.x로 전환할 때의 주요 문서는 다음과 같습니다.

- [SQLAlchemy 2.0으로 마이그레이션하기](https://docs.sqlalchemy.org/en/21/changelog/migration_20.html) - 1.3 또는 1.4에서 2.0으로 마이그레이션하는 데 필요한 전체 배경 설명
- [SQLAlchemy 2.0의 새로운 기능](https://docs.sqlalchemy.org/en/21/changelog/whatsnew_20.html) - 1.x 마이그레이션 외에 버전 2.0에서 도입된 새로운 기능과 동작

모든 변경 내역과 마이그레이션 문서의 색인은 다음에서 볼 수 있습니다.

- [변경 내역 목록](https://docs.sqlalchemy.org/en/21/changelog/index.html) - 모든 SQLAlchemy 버전의 상세한 변경 내역

레퍼런스와 사용 방법

**SQLAlchemy ORM** - ORM 사용에 관한 상세한 안내와 API 레퍼런스

- **클래스 매핑:** [Python 클래스 매핑](orm/mapper_config.md) | [관계 구성](orm/relationships.md)
- **ORM 사용:** [ORM Session 사용하기](orm/session.md) | [ORM 쿼리 안내서](https://docs.sqlalchemy.org/en/21/orm/queryguide.html) | [AsyncIO 사용하기](orm/extensions/asyncio.md)
- **구성 확장:** [연관 프록시](orm/extensions/associationproxy.md) | [하이브리드 어트리뷰트](orm/extensions/hybrid.md) | [변경 가능한 스칼라](orm/extensions/mutable.md) | [Automap](orm/extensions/automap.md) | [모든 확장](orm/extensions/index.md)
- **ORM 확장하기:** [ORM 이벤트와 내부 구조](orm/extending.md)
- **기타:** [예제 소개](orm/examples.md)

**SQLAlchemy Core** - Core로 작업하기 위한 상세한 안내와 API 레퍼런스

- **엔진, 연결, 풀:** [엔진 구성](core/engines.md) | [연결, 트랜잭션, 결과](core/connections.md) | [AsyncIO 지원](orm/extensions/asyncio.md) | [연결 풀링](core/pooling.md)
- **스키마 정의:** [개요](core/schema.md) | [테이블과 열](core/metadata.md#metadata-describing-toplevel) | [데이터베이스 인트로스펙션(리플렉션)](core/reflection.md#metadata-reflection-toplevel) | [삽입/업데이트 기본값](core/defaults.md#metadata-defaults-toplevel) | [제약 조건과 인덱스](core/constraints.md#metadata-constraints-toplevel) | [데이터 정의 언어(DDL) 사용하기](core/ddl.md#metadata-ddl-toplevel)
- **SQL 문:** [SQL 표현식 요소](core/sqlelement.md) | [연산자 레퍼런스](core/operators.md) | [SELECT와 관련 구성 요소](core/selectable.md) | [INSERT, UPDATE, DELETE](core/dml.md) | [SQL 함수](core/functions.md) | [목차](core/expression_api.md)
- **데이터 타입:** [개요](core/types.md#types-toplevel) | [사용자 정의 타입 만들기](core/custom_types.md#types-custom) | [타입 API 레퍼런스](core/type_api.md#types-api)
- **Core 기초:** [개요](core/api_basics.md) | [런타임 인스펙션 API](core/inspection.md) | [이벤트 시스템](core/event.md) | [Core 이벤트 인터페이스](core/events.md) | [사용자 정의 SQL 구성 요소 만들기](core/compiler.md)

방언 문서

**방언(dialect)**은 SQLAlchemy가 여러 종류의 DBAPI 및 데이터베이스와 통신하는 데 사용하는 시스템입니다. 이 섹션에서는 개별 방언에 관한 참고 사항, 옵션, 사용 패턴을 설명합니다.

[PostgreSQL](dialects/postgresql.md) |
[MySQL and MariaDB](dialects/mysql.md) |
[SQLite](dialects/sqlite.md) |
[Oracle Database](dialects/oracle.md) |
[Microsoft SQL Server](dialects/mssql.md)

[더 많은 방언 …](dialects/index.md)

보충 자료

- [자주 묻는 질문](faq/index.md) - 흔한 문제와 해결책 모음
- [용어집](glossary.md) - SQLAlchemy 문서에서 사용하는 용어의 정의
- [오류 메시지 안내서](errors.md) - 여러 SQLAlchemy 오류에 대한 설명
- [전체 목차](contents.md) - 제공되는 문서의 전체 목록
- [색인](https://docs.sqlalchemy.org/en/21/genindex.html) - 문서의 주제를 쉽게 찾기 위한 색인
