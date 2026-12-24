<!-- 원문: https://docs.sqlalchemy.org/en/21/intro.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 개요

SQLAlchemy SQL 툴킷과 객체 관계 매퍼(Object Relational Mapper)는 데이터베이스와 Python으로 작업하기 위한 포괄적인 도구 모음입니다. 기능 영역이 몇 가지로 뚜렷이 나뉘어 있으며, 각각을 따로 쓰거나 함께 조합해서 쓸 수 있습니다. 주요 구성 요소는 아래 그림과 같으며, 구성 요소 간의 의존성은 계층으로 정리되어 있습니다.

![../../../sqlalchemy/_images/sqla_arch_small.png.webp](../../sqlalchemy/_images/sqla_arch_small.png.webp)

위에서 SQLAlchemy의 가장 중요한 두 가지 사용자용 부분은 **객체 관계 매퍼(ORM)**와 **Core**입니다.

Core에는 SQLAlchemy의 SQL 및 데이터베이스 통합과 기술(description) 서비스 전반이 들어 있으며, 그중 가장 두드러진 부분은 **SQL 표현식 언어(SQL Expression Language)**입니다.

SQL 표현식 언어는 ORM 패키지와 독립된 그 자체로 하나의 툴킷입니다. 조합 가능한 객체로 표현되는 SQL 표현식을 구성하는 체계를 제공하며, 이 표현식은 특정 트랜잭션의 범위 안에서 대상 데이터베이스에 대해 “실행”되어 결과 집합을 반환할 수 있습니다. 삽입, 업데이트, 삭제(즉 [DML](glossary.md#term-DML))는 이러한 문을 나타내는 SQL 표현식 객체를, 각 문에 사용할 매개변수를 나타내는 딕셔너리와 함께 전달하여 수행합니다.

ORM은 Core를 바탕으로, 데이터베이스 스키마에 매핑된 도메인 객체 모델로 작업하는 수단을 제공합니다. ORM을 사용할 때 SQL 문은 Core를 사용할 때와 거의 같은 방식으로 구성합니다. 그러나 DML 작업, 곧 여기서는 비즈니스 객체를 데이터베이스에 영속화하는 작업은 [unit of work](glossary.md#term-unit-of-work)라는 패턴으로 자동화됩니다. 이 패턴은 변경 가능한 객체의 상태 변화를 INSERT, UPDATE, DELETE 구성 요소로 변환하고, 이 구성 요소는 다시 그 객체를 기준으로 호출됩니다. SELECT 문 역시 ORM 전용 자동화와 객체 중심 쿼리 기능으로 보강됩니다.

Core와 SQL 표현식 언어로 작업할 때는 불변성을 지향하는 프로그래밍 패러다임과 함께 스키마 중심의 데이터베이스 관점을 갖게 됩니다. 반면 ORM은 그 위에 도메인 중심의 데이터베이스 관점을 구축하며, 그 프로그래밍 패러다임은 더 명시적으로 객체 지향적이고 가변성에 의존합니다. 관계형 데이터베이스 자체가 변경 가능한 서비스이므로, 차이는 Core/SQL 표현식 언어가 명령 지향적인 데 비해 ORM은 상태 지향적이라는 점입니다.

## 문서 개요

문서는 네 개의 섹션으로 나뉩니다.

- [SQLAlchemy 통합 튜토리얼](tutorial/index.md#unified-tutorial) - SQLAlchemy 1.4/2.0/2.1 계열을 위한 완전히 새로운 이 튜토리얼은 Core 설명에서 시작해 점차 ORM 고유의 개념으로 나아가면서 라이브러리 전체를 통합적으로 소개합니다. 신규 사용자와 SQLAlchemy 1.x 계열에서 넘어온 사용자는 여기서 시작하는 것이 좋습니다.
- [SQLAlchemy ORM](orm/index.md#orm-toplevel) - 이 섹션에서는 ORM의 레퍼런스 문서를 제공합니다.
- [SQLAlchemy Core](core/index.md#core-toplevel) - 여기서는 Core에 속하는 그 밖의 모든 것의 레퍼런스 문서를 제공합니다. SQLAlchemy의 엔진, 연결, 풀링 서비스도 여기서 설명합니다.
- [방언](dialects/index.md#dialect-toplevel) - 모든 [dialect](glossary.md#term-dialect) 구현의 레퍼런스 문서를 [DBAPI](glossary.md#term-DBAPI) 세부 사항과 함께 제공합니다.

## 코드 예제

주로 ORM에 관한 실제로 동작하는 코드 예제가 SQLAlchemy 배포판에 포함되어 있습니다. 포함된 모든 예제 애플리케이션의 설명은 [Core 및 ORM 예제](orm/examples.md#examples-toplevel)에 있습니다.

핵심 SQLAlchemy 구성 요소와 ORM을 모두 다루는 다양한 예제가 위키에도 있습니다. [Theatrum Chemicum](https://www.sqlalchemy.org/trac/wiki/UsageRecipes)을 참고하세요.

## 설치 안내

### 지원 플랫폼

SQLAlchemy 2.1은 다음 플랫폼을 지원합니다.

- cPython 3.11 이상
- Python 3과 호환되는 [PyPy](http://pypy.org/) 버전

버전 2.1에서 변경: SQLAlchemy는 이제 Python 3.11 이상을 대상으로 합니다.

### 지원하는 설치 방법

SQLAlchemy는 [setuptools](https://pypi.org/project/setuptools/) 기반의 표준 Python 방식으로 설치합니다. `setup.py`를 직접 사용하거나, [pip](https://pypi.org/project/pip/) 또는 setuptools와 호환되는 다른 방법을 사용하면 됩니다.

### pip로 설치하기

`pip`를 사용할 수 있으면 배포판을 PyPI에서 내려받아 한 단계로 설치할 수 있습니다.

```text
pip install sqlalchemy
```

이 명령은 SQLAlchemy의 최신 **정식 릴리스** 버전을 [Python Cheese Shop](https://pypi.org/project/SQLAlchemy)에서 내려받아 시스템에 설치합니다. 대부분의 일반적인 플랫폼에서는 미리 빌드된 네이티브 Cython / C 확장을 제공하는 Python Wheel 파일을 내려받습니다.

`2.0.0b1`과 같은 최신 **사전 릴리스** 버전을 설치하려면 pip에 `--pre` 플래그를 사용해야 합니다.

```text
pip install --pre sqlalchemy
```

위에서 가장 최근 버전이 사전 릴리스이면 최신 정식 릴리스 대신 그 버전이 설치됩니다.

### AsyncIO 지원과 함께 설치하기

SQLAlchemy의 `asyncio` 지원은 [greenlet](https://pypi.org/project/greenlet/) 프로젝트에 의존합니다. 이 의존성은 기본으로 포함되지 않습니다. asyncio 지원과 함께 설치하려면 다음 명령을 실행하세요.

```text
pip install sqlalchemy[asyncio]
```

이렇게 설치하면 greenlet 의존성이 함께 설치됩니다. asyncio 지원이 있는지 확인하는 방법은 [Asyncio 플랫폼 설치 참고 사항](orm/extensions/asyncio.md#asyncio-install) 섹션을 참고하세요.

버전 2.1에서 변경: SQLAlchemy는 더 이상 “greenlet” 의존성을 기본으로 설치하지 않습니다. 설치하려면 pip 대상 `sqlalchemy[asyncio]`를 사용하세요.

### 소스 배포판에서 직접 설치하기

pip로 설치하지 않는 경우 `setup.py` 스크립트로 소스 배포판을 설치할 수 있습니다.

```text
python setup.py install
```

소스 설치는 플랫폼에 의존하지 않으며, Cython / C 빌드 도구의 설치 여부와 관계없이 어떤 플랫폼에서든 설치됩니다. 다음 섹션 [Cython 확장 빌드하기](#c-extensions)에서 자세히 설명하듯이 `setup.py`는 가능하면 Cython / C로 빌드를 시도하고, 그렇지 않으면 순수 Python 설치로 대체합니다.

### Cython 확장 빌드하기

SQLAlchemy에는 여러 영역에서 속도를 추가로 높여 주는 [Cython](https://cython.org/) 확장이 포함되어 있으며, 현재는 Core 결과 집합의 속도에 중점을 두고 있습니다.

버전 2.0에서 변경: SQLAlchemy C 확장이 Cython을 사용해 다시 작성되었습니다.

Cython 패키지가 설치되어 있고 적절한 플랫폼이 감지되면 `setup.py`가 확장을 자동으로 빌드합니다. 전체를 수동으로 빌드하는 방법은 다음과 같습니다.

```text
# cd into SQLAlchemy source distribution
cd path/to/sqlalchemy

# install cython
pip install cython

# optionally build Cython extensions ahead of install
python setup.py build_ext

# run the install
python setup.py install
```

소스 빌드는 [build](https://pypi.org/project/build/)를 사용하는 것과 같은 [**PEP 517**](https://peps.python.org/pep-0517/) 방식으로도 수행할 수 있습니다.

```text
# cd into SQLAlchemy source distribution
cd path/to/sqlalchemy

# install build
pip install build

# build source / wheel dists
python -m build
```

Cython이 설치되어 있지 않거나 컴파일러가 없거나 그 밖의 문제로 Cython 확장 빌드가 실패하면, 설치 프로세스는 경고 메시지를 출력하고 완료 시점에 Cython 확장 없이 빌드를 다시 실행하여 최종 상태를 보고합니다.

Cython 확장의 컴파일을 아예 시도하지 않고 빌드/설치를 실행하려면 `DISABLE_SQLALCHEMY_CEXT` 환경 변수를 지정할 수 있습니다. 이는 특수한 테스트 상황이나, 통상적인 “다시 빌드” 메커니즘으로 해결되지 않는 드문 호환성/빌드 문제에 쓰입니다.

```text
export DISABLE_SQLALCHEMY_CEXT=1; python setup.py install
```

### 데이터베이스 API 설치하기

SQLAlchemy는 특정 데이터베이스용으로 만들어진 [DBAPI](glossary.md#term-DBAPI) 구현과 함께 동작하도록 설계되었으며, 가장 널리 쓰이는 데이터베이스를 지원합니다. [방언](dialects/index.md)의 개별 데이터베이스 섹션은 각 데이터베이스에 사용할 수 있는 DBAPI를 외부 링크와 함께 열거합니다.

### 설치된 SQLAlchemy 버전 확인하기

이 문서는 SQLAlchemy 버전 2.1을 다룹니다. 이미 SQLAlchemy가 설치된 시스템에서 작업한다면 다음과 같이 Python 프롬프트에서 버전을 확인하세요:

```python
>>> import sqlalchemy
>>> sqlalchemy.__version__
2.1.0
```

### 다음 단계

SQLAlchemy를 설치했다면 신규 사용자와 기존 사용자 모두 [SQLAlchemy 튜토리얼로 넘어갈](tutorial/index.md#unified-tutorial) 수 있습니다.

## 2.0에서 2.1로 마이그레이션

SQLAlchemy 버전 2.0에서 넘어온 사용자는 다음 문서를 읽어 보세요.

- [SQLAlchemy 2.1의 새로운 기능](https://docs.sqlalchemy.org/en/21/changelog/migration_21.html) - 버전 2.1의 새로운 기능과 동작

버전 1.4와 같은 SQLAlchemy 1.x 버전에서 전환하는 사용자는 먼저 전체를 버전 2.0으로 전환한 다음, 2.0에서 2.1로 가는 훨씬 작은 전환에 필요한 추가 변경을 진행하는 것이 좋습니다. 1.x에서 2.x로 전환할 때의 주요 문서는 다음과 같습니다.

- [SQLAlchemy 2.0으로 마이그레이션하기](https://docs.sqlalchemy.org/en/21/changelog/migration_20.html) - 1.3 또는 1.4에서 2.0으로 마이그레이션하는 데 필요한 전체 배경 설명
- [SQLAlchemy 2.0의 새로운 기능](https://docs.sqlalchemy.org/en/21/changelog/whatsnew_20.html) - 1.x 마이그레이션 외에 2.0의 새로운 기능과 동작

모든 변경 내역과 마이그레이션 문서의 색인은 다음에 있습니다.

- [변경 내역 목록](https://docs.sqlalchemy.org/en/21/changelog/index.html) - 모든 SQLAlchemy 버전의 상세한 변경 내역
