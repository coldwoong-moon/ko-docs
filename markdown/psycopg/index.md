<!-- 원문: https://www.psycopg.org/psycopg3/docs/index.html | Psycopg 3.3.11 | 라이선스: LGPL-3.0 | 번역 상태: 완료 -->

# Psycopg 3: Python용 PostgreSQL 데이터베이스 어댑터

Psycopg 3은 [Python](https://www.python.org/) 프로그래밍 언어를 위해 새로 설계된 [PostgreSQL](https://www.postgresql.org/) 데이터베이스 어댑터입니다.

Psycopg 3은 [Psycopg 2](https://www.psycopg.org/docs/)나 다른 [DB-API 2.0](https://www.python.org/dev/peps/pep-0249/) 데이터베이스 어댑터를 사용해 본 사람에게 익숙한 인터페이스를 제공하면서도, 다음과 같은 더 현대적인 PostgreSQL과 Python 기능을 사용할 수 있게 해 줍니다.

- [비동기 지원](advanced/async.md#async)
- [Python 객체의 COPY 지원](basic/copy.md#copy)
- [새로 설계된 커넥션 풀](advanced/pool.md#connection-pools)
- [정적 타이핑 지원](advanced/typing.md#static-typing)
- [서버 측 매개변수 바인딩](basic/from_pg2.md#server-side-binding)
- [준비된 문](advanced/prepare.md#prepared-statements)
- [문 파이프라인](advanced/pipeline.md#pipeline-mode)
- [바이너리 통신](basic/params.md#binary-data)
- [libpq 기능에 직접 접근](api/pq.md#psycopg-pq)

## 문서

- [Psycopg 3 시작하기](basic/index.md)
  - [설치](basic/install.md)
  - [기본 모듈 사용법](basic/usage.md)
  - [SQL 쿼리에 매개변수 전달하기](basic/params.md)
  - [템플릿 문자열 쿼리](basic/tstrings.md)
  - [기본 Python 타입 변환](basic/adapt.md)
  - [그 밖의 PostgreSQL 타입 변환](basic/pgtypes.md)
  - [트랜잭션 관리](basic/transactions.md)
  - [COPY TO와 COPY FROM 사용하기](basic/copy.md)
  - [`psycopg2`와의 차이점](basic/from_pg2.md)
- [고급 주제](advanced/index.md)
  - [동시 작업](advanced/async.md)
  - [정적 타이핑](advanced/typing.md)
  - [행 팩토리](advanced/rows.md)
  - [커넥션 풀](advanced/pool.md)
  - [커서 타입](advanced/cursors.md)
  - [데이터 변환 설정](advanced/adapt.md)
  - [준비된 문](advanced/prepare.md)
  - [파이프라인 모드 지원](advanced/pipeline.md)
- [Psycopg 3 API](api/index.md)
  - [`psycopg` 모듈](api/module.md)
  - [연결 클래스](api/connections.md)
  - [커서 클래스](api/cursors.md)
  - [COPY 관련 객체](api/copy.md)
  - [그 밖의 최상위 객체](api/objects.md)
  - [`sql`: SQL 문자열 조립](api/sql.md)
  - [`rows`: 행 팩토리 구현](api/rows.md)
  - [`errors`: 패키지 예외](api/errors.md)
  - [`psycopg_pool`: 커넥션 풀 구현](api/pool.md)
  - [`conninfo`: 연결 문자열 조작](api/conninfo.md)
  - [`adapt`: 타입 변환](api/adapt.md)
  - [`types`: 타입 정보와 어댑터](api/types.md)
  - [`abc`: Psycopg 추상 클래스](api/abc.md)
  - [`pq`: libpq 래퍼 모듈](api/pq.md)
  - [`crdb`: CockroachDB 지원](api/crdb.md)
  - [`_dns`: DNS 해석 유틸리티](api/dns.md)

### 릴리스 노트

- [`psycopg` release notes](https://www.psycopg.org/psycopg3/docs/news.html)
- [`psycopg_pool` release notes](https://www.psycopg.org/psycopg3/docs/news_pool.html)

### 색인과 표

- [색인](https://www.psycopg.org/psycopg3/docs/genindex.html)
- [모듈 목록](https://www.psycopg.org/psycopg3/docs/py-modindex.html)
