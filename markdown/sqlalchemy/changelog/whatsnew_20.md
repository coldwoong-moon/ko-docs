<!-- 원문: https://docs.sqlalchemy.org/en/21/changelog/whatsnew_20.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# SQLAlchemy 2.0의 새로운 기능

독자를 위한 참고 사항

SQLAlchemy 2.0의 전환 문서는 **두 개**의 문서로 나뉩니다. 하나는 1.x에서 2.x 시리즈로의 주요 API 전환을 자세히 설명하고, 다른 하나는 SQLAlchemy 1.4 대비 새로운 기능과 동작을 자세히 설명합니다.

- [SQLAlchemy 2.0 - 주요 마이그레이션 가이드](migration_20.md#migration-20-toplevel) - 1.x에서 2.x로의 API 전환
- [SQLAlchemy 2.0의 새로운 기능](#whatsnew-20-toplevel) - 이 문서, SQLAlchemy 2.0의 새 기능과 동작

아직 1.4 애플리케이션을 SQLAlchemy 2.0의 엔진 및 ORM 규칙에 맞게 업데이트하지 않은 독자는 SQLAlchemy 2.0 호환성을 확보하기 위한 가이드인 [SQLAlchemy 2.0 - 주요 마이그레이션 가이드](migration_20.md#migration-20-toplevel)로 이동할 수 있습니다. 이 호환성은 버전 2.0에서 동작하는 코드를 갖추기 위한 전제 조건입니다.

이 문서에 관하여

이 문서는 [1.x style](../glossary.md#term-1.x-style)과 [2.0 style](../glossary.md#term-2.0-style) 사용법 사이의 주요 변경 사항과는 **별개로**, SQLAlchemy 버전 1.4와 SQLAlchemy 버전 2.0 사이의 변경 사항을 설명합니다. 독자는 먼저 [SQLAlchemy 2.0 - 주요 마이그레이션 가이드](migration_20.md#migration-20-toplevel) 문서부터 읽어 1.x와 2.x 시리즈 사이의 주요 호환성 변경 사항에 대한 전체 그림을 파악해야 합니다.

주요 1.x->2.x 마이그레이션 경로를 제외하면, SQLAlchemy 2.0에서 그다음으로 큰 패러다임 전환은 특히 ORM에서 [**PEP 484**](https://peps.python.org/pep-0484/) 타이핑 관행 및 현재 기능과 깊이 통합된 것입니다. Python dataclasses_에서 영감을 받은 새로운 타입 기반 ORM declarative 스타일과 데이터클래스 자체와의 새로운 통합은, 더 이상 스텁이 필요 없고 SQL 문에서 결과 집합까지 타입을 인식하는 메서드 체인을 제공하는 데에도 크게 나아간 전체적인 접근 방식을 보완합니다.

Python 타이핑이 중요해진 것은 mypy_와 같은 타입 검사기를 플러그인 없이 실행할 수 있게 된다는 점에서만 의미가 있는 것이 아닙니다. 더 중요하게는 vscode_와 [pycharm](https://www.jetbrains.com/pycharm/) 같은 IDE가 SQLAlchemy 애플리케이션 작성을 돕는 데 훨씬 더 적극적인 역할을 할 수 있게 합니다.

## Core와 ORM의 새로운 타이핑 지원 - 스텁/확장은 더 이상 사용되지 않음

Core와 ORM의 타이핑 접근 방식은 버전 1.4에서 [sqlalchemy2-stubs](https://github.com/sqlalchemy/sqlalchemy2-stubs) 패키지를 통해 제공되던 임시 접근 방식과 비교해 완전히 재작업되었습니다. 새로운 접근 방식은 SQLAlchemy의 가장 근본적인 요소인 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column"), 더 정확히는 타입을 가진 모든 SQL 표현식의 기반인 [`ColumnElement`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")에서 시작합니다. 이 표현식 수준의 타이핑은 문 구성, 문 실행, 결과 집합 영역으로 확장되고, 마지막으로 ORM으로 이어집니다. ORM에서는 새로운 [declarative](../orm/declarative_config.md#orm-declarative-mapper-config-toplevel) 형식을 통해 문에서 결과 집합까지 통합되는 완전히 타입이 지정된 ORM 모델을 사용할 수 있습니다.

팁

타이핑 지원은 2.0 시리즈에서 **베타 수준** 소프트웨어로 간주해야 합니다. 타이핑의 세부 사항은 변경될 수 있지만, 하위 호환되지 않는 중대한 변경은 계획되어 있지 않습니다.

### SQL 표현식/문/결과 집합 타이핑

이 섹션은 SQLAlchemy의 새로운 SQL 표현식 타이핑 접근 방식에 대한 배경과 예제를 제공합니다. 이 접근 방식은 기본 [`ColumnElement`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 구문에서 SQL 문과 결과 집합을 거쳐 ORM 매핑의 영역까지 확장됩니다.

#### 근거와 개요

팁

이 섹션은 아키텍처에 관한 논의입니다. 새로운 타이핑이 어떤 모습인지만 보려면 [SQL 표현식 타이핑 - 예제](#whatsnew-20-expression-typing-examples)로 건너뛰십시오.

sqlalchemy2-stubs_에서 SQL 표현식은 제네릭([generics](https://peps.python.org/pep-0484/#generics))으로 타입이 지정되었고, 제네릭 인수로 [`Integer`](../core/type_basics.md#sqlalchemy.types.Integer "sqlalchemy.types.Integer"), [`DateTime`](../core/type_basics.md#sqlalchemy.types.DateTime "sqlalchemy.types.DateTime"), [`String`](../core/type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String")과 같은 [`TypeEngine`](../core/type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 객체를 참조했습니다(예: `Column[Integer]`). 이는 그 자체로 원래 Dropbox의 [sqlalchemy-stubs](https://github.com/dropbox/sqlalchemy-stubs) 패키지가 하던 방식, 즉 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")과 그 기반 구문이 `int`, `datetime`, `str`과 같은 Python 타입에 대해 직접 제네릭이던 방식에서 벗어난 것이었습니다. [`Integer`](../core/type_basics.md#sqlalchemy.types.Integer "sqlalchemy.types.Integer") / [`DateTime`](../core/type_basics.md#sqlalchemy.types.DateTime "sqlalchemy.types.DateTime") / [`String`](../core/type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String") 자체가 `int` / `datetime` / `str`에 대해 제네릭이므로, 두 수준의 정보를 모두 유지하고 [`TypeEngine`](../core/type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")을 중간 구문으로 삼아 열 표현식에서 Python 타입을 추출할 방법이 있기를 기대했습니다. 하지만 실제로는 그렇지 않습니다. [**PEP 484**](https://peps.python.org/pep-0484/)에는 이를 실현할 만큼 풍부한 기능이 없으며, [고차 종류 TypeVar(higher kinded TypeVars)](https://github.com/python/typing/issues/548)와 같은 기능이 부족하기 때문입니다.

그래서 [**PEP 484**](https://peps.python.org/pep-0484/)의 현재 기능에 대한 [심층 평가](https://github.com/python/typing/discussions/999) 끝에, SQLAlchemy 2.0은 이 영역에서 sqlalchemy-stubs_가 원래 지녔던 지혜를 깨닫고 열 표현식을 Python 타입에 직접 연결하는 방식으로 돌아갔습니다. 이는 `Column(VARCHAR)`와 `Column(Unicode)`처럼 서로 다른 하위 타입에 대한 SQL 표현식이 있을 때, 타입이 `str`만 전달하므로 두 [`String`](../core/type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String") 하위 타입의 세부 사항은 함께 전달되지 않는다는 뜻입니다. 하지만 실제로는 보통 문제가 되지 않으며, Python 타입이 바로 존재하는 것이 일반적으로 훨씬 더 유용합니다. 이 타입이 해당 열에 직접 저장하고 받게 될 Python 내 데이터를 나타내기 때문입니다.

구체적으로 이는 `Column('id', Integer)`와 같은 표현식이 `Column[int]`로 타입이 지정된다는 뜻입니다. 이로써 타이핑 플러그인 없이도 SQLAlchemy 구문 -> Python 데이터 타입으로 이어지는 실용적인 파이프라인을 구성할 수 있습니다. 결정적으로, ORM 매핑 클래스 타입을 참조하는 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")와 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 구문(예: 튜토리얼에서 사용하는 `User`와 `Address` 예제처럼 사용자가 매핑한 인스턴스를 담은 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row"))을 사용하는 ORM의 패러다임과 완전히 상호 운용할 수 있습니다. 현재 Python 타이핑은 튜플 타입의 사용자 정의를 매우 제한적으로만 지원하지만(튜플과 유사한 객체를 다루려는 첫 번째 pep인 [**PEP 646**](https://peps.python.org/pep-0646/)은 [의도적으로 기능이 제한되었으며](https://mail.python.org/archives/list/typing-sig@python.org/message/G2PNHRR32JMFD3JR7ACA2NDKWTDSEPUG/) 그 자체로는 아직 임의의 튜플 조작에 쓸 만하지 않음), ORM 클래스를 포함하여 기본적인 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") -> [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") -> [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 타이핑이 동작하게 하는 꽤 괜찮은 접근 방식이 고안되었습니다. 여기서는 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체를 개별 열 항목으로 언패킹하는 지점에 작은 타이핑 지향 접근자가 추가되어, 개별 Python 값이 자신이 비롯된 SQL 표현식에 연결된 Python 타입을 유지할 수 있게 합니다(풀어 말하면, 동작합니다).

#### SQL 표현식 타이핑 - 예제

타이핑 동작을 간략히 둘러봅니다. 주석은 vscode_에서 코드 위에 마우스를 올렸을 때 보게 될 내용(또는 [reveal_type()](https://mypy.readthedocs.io/en/latest/common_issues.html?highlight=reveal_type#reveal-type) 헬퍼를 사용할 때 타이핑 도구가 대략 표시할 내용)을 나타냅니다.

- SQL 표현식에 할당된 단순 Python 타입

  ```python
  # (variable) str_col: ColumnClause[str]
  str_col = column("a", String)

  # (variable) int_col: ColumnClause[int]
  int_col = column("a", Integer)

  # (variable) expr1: ColumnElement[str]
  expr1 = str_col + "x"

  # (variable) expr2: ColumnElement[int]
  expr2 = int_col + 10

  # (variable) expr3: ColumnElement[bool]
  expr3 = int_col == 15
  ```
- [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구문과, [`Insert.returning()`](../core/dml.md#sqlalchemy.sql.expression.Insert.returning "sqlalchemy.sql.expression.Insert.returning")을 사용한 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert")처럼 행을 반환하는 DML을 포함한 모든 행 반환 구문에 할당된 개별 SQL 표현식은 각 요소의 Python 타입을 유지하는 `Tuple[]` 타입으로 묶입니다.

  ```python
  # (variable) stmt: Select[Tuple[str, int]]
  stmt = select(str_col, int_col)

  # (variable) stmt: ReturningInsert[Tuple[str, int]]
  ins_stmt = insert(table("t")).returning(str_col, int_col)
  ```
- 모든 행 반환 구문의 `Tuple[]` 타입은 `.execute()` 메서드로 호출될 때 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")와 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")까지 이어집니다. [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체를 튜플로 언패킹하기 위해, [`Row.tuple()`](../core/connections.md#sqlalchemy.engine.Row.tuple "sqlalchemy.engine.Row.tuple") 또는 [`Row.t`](../core/connections.md#sqlalchemy.engine.Row.t "sqlalchemy.engine.Row.t") 접근자는 본질적으로 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")를 해당 `Tuple[]`로 캐스트합니다(런타임에는 같은 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체로 유지됨).

  ```python
  with engine.connect() as conn:
      # (variable) stmt: Select[Tuple[str, int]]
      stmt = select(str_col, int_col)

      # (variable) result: Result[Tuple[str, int]]
      result = conn.execute(stmt)

      # (variable) row: Row[Tuple[str, int]] | None
      row = result.first()

      if row is not None:
          # for typed tuple unpacking or indexed access,
          # use row.tuple() or row.t  (this is the small typing-oriented accessor)
          strval, intval = row.t

          # (variable) strval: str
          strval

          # (variable) intval: int
          intval
  ```
- 단일 열 문의 스칼라 값은 [`Connection.scalar()`](../core/connections.md#sqlalchemy.engine.Connection.scalar "sqlalchemy.engine.Connection.scalar"), [`Result.scalars()`](../core/connections.md#sqlalchemy.engine.Result.scalars "sqlalchemy.engine.Result.scalars") 등과 같은 메서드에서 올바르게 동작합니다.

  ```python
  # (variable) data: Sequence[str]
  data = connection.execute(select(str_col)).scalars().all()
  ```
- 행 반환 구문에 대한 위의 지원은 ORM 매핑 클래스에서 가장 잘 동작합니다. 매핑된 클래스는 멤버의 구체적인 타입을 나열할 수 있기 때문입니다. 아래 예제는 다음 섹션에서 설명하는 [새로운 타입 인식 문법](#whatsnew-20-orm-declarative-typing)을 사용하여 클래스를 설정합니다:

  ```python
  from sqlalchemy.orm import DeclarativeBase
  from sqlalchemy.orm import Mapped
  from sqlalchemy.orm import mapped_column

  class Base(DeclarativeBase):
      pass

  class User(Base):
      __tablename__ = "user_account"

      id: Mapped[int] = mapped_column(primary_key=True)
      name: Mapped[str]
      addresses: Mapped[List["Address"]] = relationship()

  class Address(Base):
      __tablename__ = "address"

      id: Mapped[int] = mapped_column(primary_key=True)
      email_address: Mapped[str]
      user_id = mapped_column(ForeignKey("user_account.id"))
  ```

  위 매핑에서 어트리뷰트는 타입이 지정되며, 문에서 결과 집합까지 그대로 표현됩니다:

  ```python
  with Session(engine) as session:
      # (variable) stmt: Select[Tuple[int, str]]
      stmt_1 = select(User.id, User.name)

      # (variable) result_1: Result[Tuple[int, str]]
      result_1 = session.execute(stmt_1)

      # (variable) intval: int
      # (variable) strval: str
      intval, strval = result_1.one().t
  ```

  매핑된 클래스 자체도 타입이며, 두 매핑된 클래스에 대한 SELECT처럼 같은 방식으로 동작합니다:

  ```python
  with Session(engine) as session:
      # (variable) stmt: Select[Tuple[User, Address]]
      stmt_2 = select(User, Address).join_from(User, Address)

      # (variable) result_2: Result[Tuple[User, Address]]
      result_2 = session.execute(stmt_2)

      # (variable) user_obj: User
      # (variable) address_obj: Address
      user_obj, address_obj = result_2.one().t
  ```

  매핑된 클래스를 선택할 때 [`aliased`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased")와 같은 구문도 동작하며, 원래 매핑된 클래스의 열 수준 어트리뷰트와 문에서 기대되는 반환 타입을 유지합니다:

  ```python
  with Session(engine) as session:
      # this is in fact an Annotated type, but typing tools don't
      # generally display this

      # (variable) u1: Type[User]
      u1 = aliased(User)

      # (variable) stmt: Select[Tuple[User, User, str]]
      stmt = select(User, u1, User.name).filter(User.id == 5)

      # (variable) result: Result[Tuple[User, User, str]]
      result = session.execute(stmt)
  ```
- Core Table에는 아직 [`Table.c`](../core/metadata.md#sqlalchemy.schema.Table.c "sqlalchemy.schema.Table.c") 접근자를 통해 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체에 접근할 때 타입을 유지할 만한 괜찮은 방법이 없습니다.

  [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")은 클래스의 인스턴스로 설정되고 [`Table.c`](../core/metadata.md#sqlalchemy.schema.Table.c "sqlalchemy.schema.Table.c") 접근자는 보통 이름으로 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체에 동적으로 접근하므로, 아직 이에 대해 확립된 타이핑 접근 방식이 없습니다. 어떤 대안 문법이 필요할 것입니다.
- ORM 클래스, 스칼라 등은 훌륭하게 동작합니다.

  ORM 클래스를 스칼라나 튜플로 선택하는 일반적인 사용 사례는 2.0 스타일과 1.x 스타일 쿼리 모두에서 동작하며, 정확한 타입을 그 자체로 또는 `Sequence[]`, `List[]`, `Iterator[]`와 같은 적절한 컨테이너에 담긴 형태로 돌려받습니다:

  ```python
  # (variable) users1: Sequence[User]
  users1 = session.scalars(select(User)).all()

  # (variable) user: User
  user = session.query(User).one()

  # (variable) user_iter: Iterator[User]
  user_iter = iter(session.scalars(select(User)))
  ```
- 레거시 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")에도 튜플 타이핑이 추가되었습니다.

  [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")에 대한 타이핑 지원은 sqlalchemy-stubs_나 sqlalchemy2-stubs_가 제공하던 것을 훨씬 넘어섭니다. 스칼라 객체와 튜플 타입의 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체 모두 대부분의 경우 결과 수준의 타이핑을 유지합니다:

  ```python
  # (variable) q1: RowReturningQuery[Tuple[int, str]]
  q1 = session.query(User.id, User.name)

  # (variable) rows: List[Row[Tuple[int, str]]]
  rows = q1.all()

  # (variable) q2: Query[User]
  q2 = session.query(User)

  # (variable) users: List[User]
  users = q2.all()
  ```

#### 주의할 점 - 모든 스텁을 제거해야 함

타이핑 지원의 핵심 주의 사항은 타이핑이 동작하려면 **모든 SQLAlchemy 스텁 패키지를 제거해야 한다**는 것입니다. Python 가상 환경에 대해 mypy_를 실행하는 경우에는 해당 패키지를 제거하기만 하면 됩니다. 하지만 SQLAlchemy 스텁 패키지는 현재 typeshed_의 일부이기도 하며, typeshed는 Pylance_와 같은 일부 타이핑 도구에 번들로 포함되어 있습니다. 따라서 이러한 파일이 실제로 새로운 타이핑의 올바른 동작을 방해한다면, 경우에 따라 해당 패키지의 파일을 찾아 삭제해야 할 수 있습니다.

SQLAlchemy 2.0이 최종 상태로 릴리스되면 typeshed는 자체 스텁 소스에서 SQLAlchemy를 제거할 것입니다.

### ORM Declarative 모델

SQLAlchemy 1.4는 sqlalchemy2-stubs_와 Mypy 플러그인을 조합하여 최초의 SQLAlchemy 네이티브 ORM 타이핑 지원을 도입했습니다. SQLAlchemy 2.0에서도 Mypy 플러그인은 **계속 사용할 수 있으며, SQLAlchemy 2.0의 타이핑 시스템과 동작하도록 업데이트되었습니다**. 하지만 이제 애플리케이션에는 플러그인이나 스텁을 사용하지 않는 새로운 타이핑 지원을 도입하는 간단한 경로가 있으므로, 이 플러그인은 **사용 중단된** 것으로 간주해야 합니다.

#### 개요

새로운 시스템의 근본적인 접근 방식은, 완전한 [Declarative](../orm/declarative_tables.md#orm-declarative-table) 모델(즉, 변경되지 않은 [하이브리드 declarative](../orm/declarative_tables.md#orm-imperative-table-configuration)나 [imperative](../orm/mapping_styles.md#orm-imperative-mapping) 구성이 아닌 모델)을 사용할 때, 각 어트리뷰트 선언의 왼쪽에 타입 어노테이션이 있으면 이를 검사하여 매핑된 열 선언을 런타임에 먼저 도출한다는 것입니다. 왼쪽의 타입 어노테이션은 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 제네릭 타입 안에 들어 있어야 하며, 그렇지 않으면 그 어트리뷰트는 매핑된 어트리뷰트로 간주되지 않습니다. 그런 다음 어트리뷰트 선언은 오른쪽에서 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구문을 참조할 수 있으며, 이는 생성되고 매핑될 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 대한 추가적인 Core 수준 스키마 정보를 제공하는 데 사용됩니다. 왼쪽에 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 어노테이션이 있으면 오른쪽 선언은 선택 사항입니다. 왼쪽에 어노테이션이 없으면 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")을 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 지시문의 정확한 대체로 사용할 수 있으며, 이 경우 어노테이션이 없더라도 어트리뷰트의 타이핑 동작이 더 정확해집니다(완전히 정확하지는 않음).

이 접근 방식은 왼쪽의 어노테이션으로 시작하고 오른쪽에 선택적인 `dataclasses.field()` 지정을 허용하는 Python dataclasses_의 방식에서 영감을 받았습니다. 데이터클래스 방식과의 핵심적인 차이는 SQLAlchemy의 접근 방식이 엄격하게 **옵트인**이라는 점입니다. 타입 어노테이션 없이 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 사용하는 기존 매핑은 지금까지와 같이 계속 동작하며, [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구문은 명시적 타입 어노테이션 없이도 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 직접적인 대체로 사용할 수 있습니다. 어트리뷰트 수준의 정확한 Python 타입이 필요할 때만 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")를 사용한 명시적 어노테이션이 필요합니다. 이러한 어노테이션은 구체적인 타입이 도움이 되는 어트리뷰트에 대해 필요에 따라 어트리뷰트별로 사용할 수 있습니다. [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")을 사용하는 어노테이션 없는 어트리뷰트는 인스턴스 수준에서 `Any`로 타입이 지정됩니다.

#### 기존 매핑 마이그레이션

새로운 ORM 접근 방식으로의 전환은 처음에는 더 장황하지만, 사용할 수 있는 새 기능을 충분히 활용하면 이전에 가능했던 것보다 더 간결해집니다. 다음 단계는 일반적인 전환 과정을 자세히 설명한 뒤 몇 가지 추가 옵션을 이어서 보여 줍니다.

##### 1단계 - [`declarative_base()`](../orm/mapping_api.md#sqlalchemy.orm.declarative_base "sqlalchemy.orm.declarative_base")가 [`DeclarativeBase`](../orm/mapping_api.md#sqlalchemy.orm.DeclarativeBase "sqlalchemy.orm.DeclarativeBase")로 대체됩니다.

Python 타이핑에서 관찰된 한 가지 제한은, 함수에서 동적으로 생성된 클래스를 타이핑 도구가 새 클래스의 기반 클래스로 이해하게 할 방법이 없어 보인다는 것입니다. 플러그인 없이 이 문제를 해결하려면, 일반적인 [`declarative_base()`](../orm/mapping_api.md#sqlalchemy.orm.declarative_base "sqlalchemy.orm.declarative_base") 호출을 [`DeclarativeBase`](../orm/mapping_api.md#sqlalchemy.orm.DeclarativeBase "sqlalchemy.orm.DeclarativeBase") 클래스 사용으로 대체할 수 있습니다. 이 클래스는 타이핑 도구가 이해한다는 점을 제외하면 평소와 같은 `Base` 객체를 만듭니다:

```python
from sqlalchemy.orm import DeclarativeBase

class Base(DeclarativeBase):
    pass
```

##### 2단계 - Declarative에서 사용하는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")으로 대체

[`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")은 ORM 타이핑을 인식하는 구문으로, [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 사용을 직접 대신할 수 있습니다. 다음과 같은 1.x 스타일 매핑이 있을 때:

```python
from sqlalchemy import Column
from sqlalchemy.orm import relationship
from sqlalchemy.orm import DeclarativeBase

class Base(DeclarativeBase):
    pass

class User(Base):
    __tablename__ = "user_account"

    id = Column(Integer, primary_key=True)
    name = Column(String(30), nullable=False)
    fullname = Column(String)
    addresses = relationship("Address", back_populates="user")

class Address(Base):
    __tablename__ = "address"

    id = Column(Integer, primary_key=True)
    email_address = Column(String, nullable=False)
    user_id = Column(ForeignKey("user_account.id"), nullable=False)
    user = relationship("User", back_populates="addresses")
```

[`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")으로 대체합니다. 인수는 바꿀 필요가 없습니다:

```python
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import relationship

class Base(DeclarativeBase):
    pass

class User(Base):
    __tablename__ = "user_account"

    id = mapped_column(Integer, primary_key=True)
    name = mapped_column(String(30), nullable=False)
    fullname = mapped_column(String)
    addresses = relationship("Address", back_populates="user")

class Address(Base):
    __tablename__ = "address"

    id = mapped_column(Integer, primary_key=True)
    email_address = mapped_column(String, nullable=False)
    user_id = mapped_column(ForeignKey("user_account.id"), nullable=False)
    user = relationship("User", back_populates="addresses")
```

위의 개별 열은 **아직 Python 타입으로 지정되지 않았으며**, 대신 `Mapped[Any]`로 타입이 지정됩니다. 어떤 열이든 `Optional`을 붙이거나 붙이지 않고 선언할 수 있으므로, 나중에 명시적으로 타입을 지정할 때 타이핑 오류를 일으키지 않을 “추측”을 미리 넣어 둘 방법이 없기 때문입니다.

하지만 이 단계에서 위 매핑은 모든 어트리뷰트에 적절한 [descriptor](../glossary.md#term-descriptor) 타입이 설정되어 있으며, 쿼리와 인스턴스 수준의 조작에 사용할 수 있습니다. 이 모두가 플러그인 없이 **mypy –strict 모드를 통과합니다**.

##### 3단계 - [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")를 사용하여 필요에 따라 정확한 Python 타입을 적용합니다.

정확한 타이핑이 필요한 모든 어트리뷰트에 대해 이렇게 할 수 있으며, `Any`로 남겨 두어도 괜찮은 어트리뷰트는 건너뛸 수 있습니다. 맥락을 보여 주기 위해 정확한 타입을 적용하는 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")를 사용하는 것도 함께 보여 줍니다. 이 중간 단계의 매핑은 더 장황하지만, 능숙해지면 이 단계를 후속 단계와 결합하여 매핑을 더 직접적으로 업데이트할 수 있습니다:

```python
from typing import List
from typing import Optional
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import relationship

class Base(DeclarativeBase):
    pass

class User(Base):
    __tablename__ = "user_account"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(30), nullable=False)
    fullname: Mapped[Optional[str]] = mapped_column(String)
    addresses: Mapped[List["Address"]] = relationship("Address", back_populates="user")

class Address(Base):
    __tablename__ = "address"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    email_address: Mapped[str] = mapped_column(String, nullable=False)
    user_id: Mapped[int] = mapped_column(ForeignKey("user_account.id"), nullable=False)
    user: Mapped["User"] = relationship("User", back_populates="addresses")
```

이 시점에서 ORM 매핑은 완전히 타입이 지정되었으며, 정확한 타입의 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select"), [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query"), [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 구문을 만들어 냅니다. 이제 매핑 선언의 중복을 줄여 나갈 수 있습니다.

##### 4단계 - 더 이상 필요하지 않은 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 지시문 제거

모든 `nullable` 매개변수는 `Optional[]`을 사용하여 암시할 수 있으며, `Optional[]`이 없으면 `nullable`의 기본값은 `False`입니다. `Integer`와 `String`처럼 인수가 없는 모든 SQL 타입은 Python 어노테이션만으로 표현할 수 있습니다. 매개변수가 없는 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 지시문은 완전히 제거할 수 있습니다. 이제 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")은 왼쪽 어노테이션에서 클래스를 도출하며, 전방 참조도 지원합니다([`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")은 이미 10년 동안 문자열 기반 전방 참조를 지원해 왔으니까요 ;) ):

```python
from typing import List
from typing import Optional
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import relationship

class Base(DeclarativeBase):
    pass

class User(Base):
    __tablename__ = "user_account"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(30))
    fullname: Mapped[Optional[str]]
    addresses: Mapped[List["Address"]] = relationship(back_populates="user")

class Address(Base):
    __tablename__ = "address"

    id: Mapped[int] = mapped_column(primary_key=True)
    email_address: Mapped[str]
    user_id: Mapped[int] = mapped_column(ForeignKey("user_account.id"))
    user: Mapped["User"] = relationship(back_populates="addresses")
```

##### 5단계 - pep-593 `Annotated`를 활용하여 공통 지시문을 타입으로 패키징

이는 타입 지향 구성을 제공하는 수단으로서 [declarative 믹스인](../orm/declarative_mixins.md#orm-mixins-toplevel)에 대한 대안 또는 보완적 접근 방식을 제시하는 획기적인 새 기능이며, 대부분의 경우 [`declared_attr`](../orm/mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")로 데코레이트된 함수의 필요성도 없앱니다.

첫째, Declarative 매핑에서는 `str`에서 [`String`](../core/type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String")으로의 매핑과 같은 Python 타입에서 SQL 타입으로의 매핑을 [`registry.type_annotation_map`](../orm/mapping_api.md#sqlalchemy.orm.registry.params.type_annotation_map "sqlalchemy.orm.registry")을 사용해 사용자 정의할 수 있습니다. [**PEP 593**](https://peps.python.org/pep-0593/) `Annotated`를 사용하면 특정 Python 타입의 변형을 만들 수 있으므로, `str`과 같은 동일한 타입을 사용하면서 각각 [`String`](../core/type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String")의 변형을 제공하게 할 수 있습니다. 아래에서는 `str50`이라는 `Annotated` `str`을 사용하여 `String(50)`을 나타냅니다:

```python
from typing_extensions import Annotated
from sqlalchemy.orm import DeclarativeBase

str50 = Annotated[str, 50]

# declarative base with a type-level override, using a type that is
# expected to be used in multiple places
class Base(DeclarativeBase):
    type_annotation_map = {
        str50: String(50),
    }
```

둘째, `Annotated[]`가 사용된 경우 Declarative는 `Annotated[]` 구문의 임의의 인수로 전달된 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구문을 통해 왼쪽 타입에서 전체 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 정의를 추출합니다(이 아이디어를 보여 준 [@adriangb01](https://twitter.com/adriangb01/status/1532841383647657988)님께 공을 돌립니다). 이 기능은 향후 릴리스에서 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship"), [`composite()`](../orm/composites.md#sqlalchemy.orm.composite "sqlalchemy.orm.composite") 및 기타 구문을 포함하도록 확장될 수 있지만, 현재는 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")으로 제한됩니다. 아래 예제는 이 기능을 보여 주기 위해 `str50` 예제에 더해 `Annotated` 타입을 추가합니다:

```python
from typing_extensions import Annotated
from typing import List
from typing import Optional
from sqlalchemy import ForeignKey
from sqlalchemy import String
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import relationship

# declarative base from previous example
str50 = Annotated[str, 50]

class Base(DeclarativeBase):
    type_annotation_map = {
        str50: String(50),
    }

# set up mapped_column() overrides, using whole column styles that are
# expected to be used in multiple places
intpk = Annotated[int, mapped_column(primary_key=True)]
user_fk = Annotated[int, mapped_column(ForeignKey("user_account.id"))]

class User(Base):
    __tablename__ = "user_account"

    id: Mapped[intpk]
    name: Mapped[str50]
    fullname: Mapped[Optional[str]]
    addresses: Mapped[List["Address"]] = relationship(back_populates="user")

class Address(Base):
    __tablename__ = "address"

    id: Mapped[intpk]
    email_address: Mapped[str50]
    user_id: Mapped[user_fk]
    user: Mapped["User"] = relationship(back_populates="addresses")
```

위에서 `Mapped[str50]`, `Mapped[intpk]`, `Mapped[user_fk]`로 매핑된 열은 미리 정해 둔 타이핑과 열 구성을 재사용하기 위해 [`registry.type_annotation_map`](../orm/mapping_api.md#sqlalchemy.orm.registry.params.type_annotation_map "sqlalchemy.orm.registry")과 `Annotated` 구문 자체를 모두 활용합니다.

##### 선택 단계 - 매핑된 클래스를 dataclasses_로 전환

매핑된 클래스를 dataclasses_로 전환할 수 있습니다. 핵심적인 장점은 명시적인 위치 인수, 키워드 전용 인수, 기본 인수를 갖춘 엄격하게 타입이 지정된 `__init__()` 메서드를 만들 수 있다는 것이며, `__str__()`과 `__repr__()` 같은 메서드를 공짜로 얻는 것은 말할 것도 없습니다. 다음 섹션인 [ORM 모델로 매핑된 데이터클래스에 대한 네이티브 지원](#whatsnew-20-dataclasses)에서는 위 모델을 더 변환하는 과정을 보여 줍니다.

##### 3단계부터 타이핑이 지원됨

위 예제들에서 “3단계” 이후의 모든 예제는 모델의 어트리뷰트에 타입이 지정되고, 이 타입이 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select"), [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query"), [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체까지 전달됩니다:

```python
# (variable) stmt: Select[Tuple[int, str]]
stmt = select(User.id, User.name)

with Session(e) as sess:
    for row in sess.execute(stmt):
        # (variable) row: Row[Tuple[int, str]]
        print(row)

    # (variable) users: Sequence[User]
    users = sess.scalars(select(User)).all()

    # (variable) users_legacy: List[User]
    users_legacy = sess.query(User).all()
```

더 보기

[mapped_column()을 사용하는 선언적 테이블](../orm/declarative_tables.md#orm-declarative-table) - [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 열의 Declarative 생성과 매핑에 관해 업데이트된 Declarative 문서.

### Mypy로 타입이 지정된 레거시 모델 사용

어노테이션에 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")를 사용하지 않는 명시적 어노테이션과 함께 Mypy 플러그인을 사용하는 SQLAlchemy 애플리케이션은 새 시스템에서 오류가 발생할 수 있습니다. [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")과 같은 구문을 사용할 때 이러한 어노테이션이 오류로 표시되기 때문입니다.

[2.0으로의 마이그레이션 6단계 - 명시적으로 타입이 지정된 ORM 모델에 __allow_unmapped__ 추가](migration_20.md#migration-20-step-six) 섹션은 명시적 어노테이션을 사용하는 레거시 ORM 모델에서 이러한 오류가 발생하지 않도록 일시적으로 비활성화하는 방법을 보여 줍니다.

더 보기

[2.0으로의 마이그레이션 6단계 - 명시적으로 타입이 지정된 ORM 모델에 __allow_unmapped__ 추가](migration_20.md#migration-20-step-six)

### ORM 모델로 매핑된 데이터클래스에 대한 네이티브 지원

위의 [ORM Declarative 모델](#whatsnew-20-orm-declarative-typing)에서 소개한 새로운 ORM Declarative 기능은 새로운 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구문을 도입하고, [**PEP 593**](https://peps.python.org/pep-0593/) `Annotated`를 선택적으로 사용하는 타입 중심 매핑을 보여 주었습니다. 이를 Python dataclasses_와 통합하면 매핑을 한 단계 더 발전시킬 수 있습니다. 이 새 기능은 데이터클래스와 호환되거나 완전한 데이터클래스이지만 다른 API를 통해 선언된 클래스를 타입 검사기가 인식할 수 있게 하는 [**PEP 681**](https://peps.python.org/pep-0681/) 덕분에 가능합니다.

데이터클래스 기능을 사용하면 매핑된 클래스는 위치 인수와 선택적 키워드 인수의 사용자 정의 가능한 기본값을 지원하는 `__init__()` 메서드를 갖게 됩니다. 앞서 언급했듯이 데이터클래스는 `__str__()`, `__eq__()`와 같은 유용한 메서드도 많이 생성합니다. [dataclasses.asdict()](https://docs.python.org/3/library/dataclasses.html#dataclasses.asdict) 및 [dataclasses.astuple()](https://docs.python.org/3/library/dataclasses.html#dataclasses.astuple) 같은 데이터클래스 직렬화 메서드도 동작하지만, 현재 자기 참조 구조를 처리하지 못하므로 양방향 관계를 가진 매핑에는 덜 적합합니다.

SQLAlchemy의 현재 통합 접근 방식은 런타임 기능을 제공하기 위해 사용자 정의 클래스를 **실제 데이터클래스**로 변환합니다. 이 기능은 SQLAlchemy 1.4의 [선언적, 명령형 매핑에서 Python Dataclasses, attrs 지원](migration_14.md#change-5027)에서 도입된 기존 데이터클래스 기능을 활용하여, 완전히 통합된 구성 스타일로 동등한 런타임 매핑을 만들어 내며, 이전 접근 방식에서 가능했던 것보다 더 올바르게 타입이 지정됩니다.

[**PEP 681**](https://peps.python.org/pep-0681/)을 준수하는 데이터클래스를 지원하기 위해, [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 및 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")과 같은 ORM 구문은 데이터클래스 생성 과정에 전달되는 추가 [**PEP 681**](https://peps.python.org/pep-0681/) 인수 `init`, `default`, `default_factory`를 받습니다. 이러한 인수는 현재 `dataclasses.field()`와 함께 사용할 때와 마찬가지로 오른쪽의 명시적 지시문에 있어야 하며, 현재는 왼쪽의 `Annotated` 구문 안에 둘 수 없습니다. 데이터클래스 구성을 지원하면서도 `Annotated`를 편리하게 사용할 수 있도록, [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")은 최소한의 오른쪽 인수 집합을 왼쪽 `Annotated` 구문 안에 있는 기존 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구문의 인수와 병합할 수 있습니다. 따라서 아래에서 보듯 간결함이 대부분 유지됩니다.

클래스 상속을 사용하여 데이터클래스를 활성화하려면 [`MappedAsDataclass`](../orm/mapping_api.md#sqlalchemy.orm.MappedAsDataclass "sqlalchemy.orm.MappedAsDataclass") 믹스인을 각 클래스에 직접 사용하거나 `Base` 클래스에 사용합니다. 아래에서는 [ORM Declarative 모델](#whatsnew-20-orm-declarative-typing)의 “5단계” 예제 매핑을 추가로 수정하여 이를 보여 줍니다:

```python
from typing_extensions import Annotated
from typing import List
from typing import Optional
from sqlalchemy import ForeignKey
from sqlalchemy import String
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import MappedAsDataclass
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import relationship

class Base(MappedAsDataclass, DeclarativeBase):
    """subclasses will be converted to dataclasses"""

intpk = Annotated[int, mapped_column(primary_key=True)]
str30 = Annotated[str, mapped_column(String(30))]
user_fk = Annotated[int, mapped_column(ForeignKey("user_account.id"))]

class User(Base):
    __tablename__ = "user_account"

    id: Mapped[intpk] = mapped_column(init=False)
    name: Mapped[str30]
    fullname: Mapped[Optional[str]] = mapped_column(default=None)
    addresses: Mapped[List["Address"]] = relationship(
        back_populates="user", default_factory=list
    )

class Address(Base):
    __tablename__ = "address"

    id: Mapped[intpk] = mapped_column(init=False)
    email_address: Mapped[str]
    user_id: Mapped[user_fk] = mapped_column(init=False)
    user: Mapped["User"] = relationship(back_populates="addresses", default=None)
```

위 매핑은 declarative 매핑이 설정되는 것과 동시에 매핑된 각 클래스에 `@dataclasses.dataclass` 데코레이터를 직접 사용했으며, 지정된 대로 각 `dataclasses.field()` 지시문을 내부적으로 설정했습니다. `User` / `Address` 구조는 구성된 대로 위치 인수를 사용하여 생성할 수 있습니다:

```python
>>> u1 = User("username", fullname="full name", addresses=[Address("email@address")])
>>> u1
User(id=None, name='username', fullname='full name', addresses=[Address(id=None, email_address='email@address', user_id=None, user=...)])
```

더 보기

[선언적 데이터클래스 매핑](../orm/dataclasses.md#orm-declarative-native-dataclasses)

## 최적화된 ORM 대량 삽입이 이제 MySQL을 제외한 모든 백엔드에 구현됨

1.4 시리즈에서 도입되어 [psycopg2를 사용한 ORM 배치 삽입이 이제 대부분의 경우 RETURNING이 있는 문을 일괄 처리함](migration_14.md#change-5263)에서 설명한 극적인 성능 개선이, 이제 RETURNING을 지원하는 모든 포함된 백엔드, 즉 MySQL을 제외한 모든 백엔드로 일반화되었습니다. 여기에는 SQLite, MariaDB, PostgreSQL(모든 드라이버), Oracle이 해당하며, SQL Server는 지원되지만 버전 2.0.9에서 일시적으로 비활성화되었습니다 [[1]](#id2). 원래 이 기능은 `cursor.executemany()`를 사용할 때 심각한 성능 문제가 있던 psycopg2 드라이버에 가장 중요했지만, 이 변경은 asyncpg와 같은 다른 PostgreSQL 드라이버에도 중요합니다. RETURNING을 사용할 때 단일 문 INSERT가 여전히 용납하기 어려울 정도로 느리기 때문입니다. RETURNING 사용 여부와 관계없이 INSERT 문의 executemany 속도가 매우 느린 것으로 보이는 SQL Server를 사용할 때도 마찬가지로 중요합니다.

새 기능은 미리 할당된 기본 키 값이 없는 ORM 객체를 INSERT할 때 사실상 모든 드라이버에서 거의 전반적으로 한 자릿수 배(약 10배) 규모의 성능 향상을 제공합니다. 이는 아래 표에 나타나 있으며, 대부분의 경우 보통 executemany()에서 지원되지 않는 RETURNING의 사용에 해당합니다.

psycopg2의 “빠른 실행 헬퍼” 접근 방식은 단일 매개변수 집합을 가진 INSERT..RETURNING 문을, 여러 “VALUES…” 절을 사용하여 한 번에 많은 매개변수 집합을 수용할 수 있도록 많은 매개변수 집합을 INSERT하는 단일 문으로 변환하는 것입니다. 그런 다음 단일 INSERT 문이 지나치게 커지지 않도록 매개변수 집합을 보통 1000개 정도의 그룹으로 배치하고, 개별 매개변수 집합마다가 아니라 매개변수 배치마다 INSERT 문을 호출합니다. 기본 키 값과 서버 기본값은 RETURNING으로 반환되며, 각 문 실행이 `cursor.executemany()`가 아닌 `cursor.execute()`를 사용하여 호출되므로 계속 동작합니다.

이를 통해 하나의 문에서 많은 행을 삽입하면서도, 새로 생성된 기본 키 값과 SQL 및 서버 기본값을 반환할 수 있습니다. SQLAlchemy는 여러 행을 지원하지 않는 `cursor.lastrowid`와 같은 Python DBAPI 기능에 의존했기 때문에, 역사적으로 항상 매개변수 집합마다 하나의 문을 호출해야 했습니다.

이제 대부분의 데이터베이스가 RETURNING을 제공하므로(MariaDB가 지원한다는 점을 고려하면 눈에 띄는 예외인 MySQL은 제외), 새로운 변경은 psycopg2의 “빠른 실행 헬퍼” 접근 방식을 RETURNING을 지원하는 모든 방언으로 일반화합니다. 여기에는 이제 SQlite와 MariaDB가 포함됩니다. 이 방식은 “executemany와 RETURNING의 결합”에 다른 접근 방식이 불가능한 방언, 즉 SQLite, MariaDB, 모든 PG 드라이버에 적용됩니다. Oracle에 사용되는 cx_Oracle과 oracledb 드라이버는 executemany와 함께 RETURNING을 네이티브로 지원하며, 이것도 구현되어 동등한 성능 개선을 제공합니다. 이제 SQLite와 MariaDB가 RETURNING을 지원하므로 ORM의 `cursor.lastrowid` 사용은 거의 과거의 일이 되었으며, MySQL만 여전히 이에 의존합니다.

RETURNING을 사용하지 않는 INSERT 문의 경우 대부분의 백엔드에서 전통적인 executemany() 동작이 사용됩니다. 현재 예외는 psycopg2로, 전반적으로 executemany() 성능이 매우 느려 여전히 “insertmanyvalues” 접근 방식으로 개선됩니다.

### 벤치마크

SQLAlchemy는 `examples/` 디렉터리 안에 [성능 테스트 모음](../orm/examples.md#examples-performance)을 포함하고 있으며, 그중 `bulk_insert` 모음을 활용하여 Core와 ORM을 여러 방식으로 사용하는 다수 행 INSERT를 벤치마크할 수 있습니다.

아래 테스트에서는 **100,000개의 객체**를 삽입하며, 모든 경우에 실제 Python ORM 객체 100,000개가 미리 생성되거나 즉석에서 생성되어 메모리에 존재합니다. SQLite를 제외한 모든 데이터베이스는 localhost가 아닌 로컬 네트워크 연결을 통해 실행되므로, “더 느린” 결과는 극도로 느려집니다.

이 기능으로 개선되는 작업은 다음과 같습니다.

- [`Session.add()`](../orm/session_api.md#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add")와 [`Session.add_all()`](../orm/session_api.md#sqlalchemy.orm.Session.add_all "sqlalchemy.orm.Session.add_all")을 사용하여 세션에 추가된 객체에 대한 작업 단위 플러시.
- SQLAlchemy 1.4에서 처음 도입된 이 기능의 실험적 버전을 개선한 새로운 [ORM 대량 삽입 문](../orm/queryguide/dml.md#orm-queryguide-bulk-insert) 기능.
- [대량 작업](../orm/persistence_techniques.md#bulk-operations)에서 설명하는 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") “bulk” 작업. 이는 위에서 언급한 ORM 대량 삽입 기능으로 대체되었습니다.

작업의 규모를 파악할 수 있도록, 아래는 `test_flush_no_pk` 성능 테스트 모음을 사용한 성능 측정값입니다. 이 테스트는 역사적으로 SQLAlchemy에서 최악의 경우에 해당하는 INSERT 성능 작업을 나타냅니다. 기본 키 값이 없는 객체를 INSERT한 다음, 관계 안에서의 설정이나 조인된 상속 모델의 플러시 등 이후의 플러시 작업에 객체를 사용할 수 있도록 새로 생성된 기본 키 값을 가져와야 합니다:

```python
@Profiler.profile
def test_flush_no_pk(n):
    """INSERT statements via the ORM (batched with RETURNING if available),
    fetching generated row id"""
    session = Session(bind=engine)
    for chunk in range(0, n, 1000):
        session.add_all(
            [
                Customer(
                    name="customer name %d" % i,
                    description="customer description %d" % i,
                )
                for i in range(chunk, chunk + 1000)
            ]
        )
        session.flush()
    session.commit()
```

이 테스트는 모든 SQLAlchemy 소스 트리에서 다음과 같이 실행할 수 있습니다.

```text
python -m examples.performance.bulk_inserts --test test_flush_no_pk
```

아래 표는 같은 테스트를 실행하여 SQLAlchemy의 최신 1.4 시리즈와 2.0을 비교한 성능 측정값을 요약합니다.

|  |  |  |
| --- | --- | --- |
| 드라이버 | SQLA 1.4 시간(초) | SQLA 2.0 시간(초) |
| sqlite+pysqlite2(메모리) | 6.204843 | 3.554856 |
| postgresql+asyncpg(네트워크) | 88.292285 | 4.561492 |
| postgresql+psycopg(네트워크) | 해당 없음(psycopg3) | 4.861368 |
| mssql+pyodbc(네트워크) | 158.396667 | 4.825139 |
| oracle+cx_Oracle(네트워크) | 92.603953 | 4.809520 |
| mariadb+mysqldb(네트워크) | 71.705197 | 4.075377 |

참고

[[1](#id1)]

이 기능은 RETURNING을 사용할 때의 행 순서 문제로 인해 SQLAlchemy 2.0.9에서 SQL Server에 대해 일시적으로 비활성화되었습니다. SQLAlchemy 2.0.10에서는 RETURNING에 순서가 지정되어야 한다는 작업 단위의 요구 사항을 특수하게 처리하여 이 기능을 다시 활성화했습니다.

다음 두 드라이버는 성능에 변화가 없습니다. SQLAlchemy 1.4에서 이미 빠른 executemany가 구현된 psycopg2 드라이버와, 여전히 RETURNING 지원을 제공하지 않는 MySQL입니다.

|  |  |  |
| --- | --- | --- |
| 드라이버 | SQLA 1.4 시간(초) | SQLA 2.0 시간(초) |
| postgresql+psycopg2(네트워크) | 4.704876 | 4.699883 |
| mysql+mysqldb(네트워크) | 77.281997 | 76.132995 |

### 변경 사항 요약

다음 항목은 모든 드라이버를 이 상태로 만들기 위해 2.0에서 이루어진 개별 변경 사항을 나열합니다.

- SQLite용 RETURNING 구현 - [#6195](https://www.sqlalchemy.org/trac/ticket/6195)
- MariaDB용 RETURNING 구현 - [#7011](https://www.sqlalchemy.org/trac/ticket/7011)
- Oracle의 다중 행 RETURNING 수정 - [#6245](https://www.sqlalchemy.org/trac/ticket/6245)
- insert() executemany()가 가능한 한 많은 방언에서, 보통 VALUES()를 사용하여, RETURNING을 지원하도록 함 - [#6047](https://www.sqlalchemy.org/trac/ticket/6047)
- 지원하지 않는 백엔드에서 executemany와 함께 RETURNING을 사용하면 경고를 내보냄(현재 RETURNING을 지원하는 백엔드에는 이 제한이 없음) - [#7907](https://www.sqlalchemy.org/trac/ticket/7907)
- 이제 ORM의 [`Mapper.eager_defaults`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.eager_defaults "sqlalchemy.orm.Mapper") 매개변수의 기본값은 새 설정인 `"auto"`입니다. 이 설정은 사용 중인 백엔드가 “insertmanyvalues”와 함께 RETURNING을 지원할 때 INSERT 문에 대해 “즉시 기본값”을 자동으로 활성화합니다. 문서는 [서버가 생성한 기본값 가져오기](../orm/persistence_techniques.md#orm-server-defaults)를 참조하십시오.

더 보기

[INSERT 문의 “Insert Many Values” 동작](../core/connections.md#engine-insertmanyvalues) - 새 기능에 대한 문서와 배경, 그리고 구성 방법

## ORM RETURNING을 포함한 ORM 활성화 Insert, Upsert, Update, Delete 문

SQLAlchemy 1.4는 레거시 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체의 기능을 [2.0 style](../glossary.md#term-2.0-style) 실행으로 이식했으며, 이에 따라 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구문을 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")에 전달하여 ORM 결과를 얻을 수 있게 되었습니다. [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update")와 [`Delete`](../core/dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete")도 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")에 전달할 수 있도록 지원이 추가되었으며, 이는 [`Query.update()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.update "sqlalchemy.orm.Query.update")와 [`Query.delete()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.delete "sqlalchemy.orm.Query.delete")의 구현을 제공할 수 있는 정도까지였습니다.

빠져 있던 주요 요소는 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구문에 대한 지원이었습니다. 1.4 문서는 [`Select.from_statement()`](../core/selectable.md#sqlalchemy.sql.expression.Select.from_statement "sqlalchemy.sql.expression.Select.from_statement")를 사용하여 RETURNING을 ORM 컨텍스트에 통합하는 “삽입” 및 “업서트” 레시피로 이를 다루었습니다. 이제 2.0은 [`Session.bulk_insert_mappings()`](../orm/session_api.md#sqlalchemy.orm.Session.bulk_insert_mappings "sqlalchemy.orm.Session.bulk_insert_mappings") 메서드의 향상된 버전으로서 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert")에 대한 직접 지원을 통합하고, 모든 DML 구조에 대해 완전한 ORM RETURNING 지원을 제공하여 이 간극을 완전히 메웁니다.

### RETURNING을 사용한 대량 삽입

[`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert")는 [`Insert.returning()`](../core/dml.md#sqlalchemy.sql.expression.Insert.returning "sqlalchemy.sql.expression.Insert.returning")을 포함하거나 포함하지 않고 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")에 전달할 수 있습니다. 별도의 매개변수 리스트와 함께 전달하면 이전에 [`Session.bulk_insert_mappings()`](../orm/session_api.md#sqlalchemy.orm.Session.bulk_insert_mappings "sqlalchemy.orm.Session.bulk_insert_mappings")가 구현하던 것과 같은 과정이 추가 개선 사항과 함께 호출됩니다. 이는 새로운 [빠른 insertmany](#change-6047) 기능을 활용하여 행 배치를 최적화하는 동시에, 이질적인 매개변수 집합과 조인된 테이블 상속과 같은 다중 테이블 매핑에 대한 지원도 추가합니다:

```python
>>> users = session.scalars(
...     insert(User).returning(User),
...     [
...         {"name": "spongebob", "fullname": "Spongebob Squarepants"},
...         {"name": "sandy", "fullname": "Sandy Cheeks"},
...         {"name": "patrick", "fullname": "Patrick Star"},
...         {"name": "squidward", "fullname": "Squidward Tentacles"},
...         {"name": "ehkrabs", "fullname": "Eugene H. Krabs"},
...     ],
... )
>>> print(users.all())
[User(name='spongebob', fullname='Spongebob Squarepants'),
 User(name='sandy', fullname='Sandy Cheeks'),
 User(name='patrick', fullname='Patrick Star'),
 User(name='squidward', fullname='Squidward Tentacles'),
 User(name='ehkrabs', fullname='Eugene H. Krabs')]
```

이러한 모든 사용 사례에서 RETURNING이 지원되며, ORM은 여러 번의 문 호출에서 전체 결과 집합을 구성합니다.

더 보기

[ORM 대량 INSERT 문](../orm/queryguide/dml.md#orm-queryguide-bulk-insert)

### 대량 UPDATE

[`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert")와 비슷한 방식으로, 기본 키 값을 포함한 매개변수 리스트와 함께 [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 구문을 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")에 전달하면 이전에 [`Session.bulk_update_mappings()`](../orm/session_api.md#sqlalchemy.orm.Session.bulk_update_mappings "sqlalchemy.orm.Session.bulk_update_mappings") 메서드가 지원하던 것과 같은 과정이 호출됩니다. 하지만 이 기능은 DBAPI [executemany](../glossary.md#term-executemany)를 사용하여 호출되는 SQL UPDATE 문을 사용하므로 RETURNING을 지원하지 않습니다:

```python
>>> from sqlalchemy import update
>>> session.execute(
...     update(User),
...     [
...         {"id": 1, "fullname": "Spongebob Squarepants"},
...         {"id": 3, "fullname": "Patrick Star"},
...     ],
... )
```

더 보기

[기본 키를 사용하는 ORM 대량 UPDATE](../orm/queryguide/dml.md#orm-queryguide-bulk-update)

### INSERT / 업서트 … VALUES … RETURNING

[`Insert.values()`](../core/dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values")와 함께 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert")를 사용할 때 매개변수 집합에 SQL 표현식이 포함될 수 있습니다. 또한 SQLite, PostgreSQL, MariaDB와 같은 업서트 변형도 지원됩니다. 이제 이러한 문에는 열 표현식이나 전체 ORM 엔터티를 사용한 [`Insert.returning()`](../core/dml.md#sqlalchemy.sql.expression.Insert.returning "sqlalchemy.sql.expression.Insert.returning") 절을 포함할 수 있습니다:

```python
>>> from sqlalchemy.dialects.sqlite import insert as sqlite_upsert
>>> stmt = sqlite_upsert(User).values(
...     [
...         {"name": "spongebob", "fullname": "Spongebob Squarepants"},
...         {"name": "sandy", "fullname": "Sandy Cheeks"},
...         {"name": "patrick", "fullname": "Patrick Star"},
...         {"name": "squidward", "fullname": "Squidward Tentacles"},
...         {"name": "ehkrabs", "fullname": "Eugene H. Krabs"},
...     ]
... )
>>> stmt = stmt.on_conflict_do_update(
...     index_elements=[User.name], set_=dict(fullname=stmt.excluded.fullname)
... )
>>> result = session.scalars(stmt.returning(User))
>>> print(result.all())
[User(name='spongebob', fullname='Spongebob Squarepants'),
User(name='sandy', fullname='Sandy Cheeks'),
User(name='patrick', fullname='Patrick Star'),
User(name='squidward', fullname='Squidward Tentacles'),
User(name='ehkrabs', fullname='Eugene H. Krabs')]
```

더 보기

[행별 SQL 표현식을 사용하는 ORM 대량 삽입](../orm/queryguide/dml.md#orm-queryguide-insert-values)

[ORM “upsert” 문](../orm/queryguide/dml.md#orm-queryguide-upsert)

### WHERE … RETURNING을 사용한 ORM UPDATE / DELETE

SQLAlchemy 1.4도 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")와 함께 사용할 때 [`update()`](../core/dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update") 및 [`delete()`](../core/dml.md#sqlalchemy.sql.expression.delete "sqlalchemy.sql.expression.delete") 구문에서 RETURNING 기능을 사용하는 것을 어느 정도 지원했습니다. 이 지원은 이제 완전히 네이티브로 업그레이드되었으며, RETURNING을 명시적으로 사용하는지와 관계없이 `fetch` 동기화 전략을 진행할 수 있습니다:

```python
>>> from sqlalchemy import update
>>> stmt = (
...     update(User)
...     .where(User.name == "squidward")
...     .values(name="spongebob")
...     .returning(User)
... )
>>> result = session.scalars(stmt, execution_options={"synchronize_session": "fetch"})
>>> print(result.all())
```

더 보기

[사용자 정의 WHERE 기준을 사용하는 ORM UPDATE와 DELETE](../orm/queryguide/dml.md#orm-queryguide-update-delete-where)

[사용자 정의 WHERE 기준을 사용하는 UPDATE/DELETE에 RETURNING 사용하기](../orm/queryguide/dml.md#orm-queryguide-update-delete-where-returning)

### ORM UPDATE / DELETE의 `synchronize_session` 동작 개선

이제 [synchronize_session](../orm/queryguide/dml.md#orm-queryguide-update-delete-sync)의 기본 전략은 새로운 값인 `"auto"`입니다. 이 전략은 `"evaluate"` 전략을 사용하려고 시도한 다음 자동으로 `"fetch"` 전략으로 대체합니다. MySQL / MariaDB를 제외한 모든 백엔드에서 `"fetch"`는 같은 문 안에서 RETURNING을 사용하여 UPDATE/DELETE된 기본 키 식별자를 가져오므로, 일반적으로 이전 버전보다 더 효율적입니다(1.4에서 RETURNING은 PostgreSQL과 SQL Server에서만 사용할 수 있었음).

더 보기

[동기화 전략 선택하기](../orm/queryguide/dml.md#orm-queryguide-update-delete-sync)

### 변경 사항 요약

RETURNING을 사용한 새로운 ORM DML 기능에 해당하는 티켓:

- ORM 컨텍스트에서 `values()`를 해석하도록 ORM 수준에서 `insert()`를 변환 - [#7864](https://www.sqlalchemy.org/trac/ticket/7864)
- ORM 표현식을 제공하는 dml.returning(Entity)의 실현 가능성을 평가하고, 동등한 select().from_statement를 자동으로 적용 - [#7865](https://www.sqlalchemy.org/trac/ticket/7865)
- ORM insert가 주어졌을 때 상속과 관련하여 bulk 메서드를 함께 적용하도록 시도 - [#8360](https://www.sqlalchemy.org/trac/ticket/8360)

## 새로운 “쓰기 전용” 관계 전략이 “dynamic”을 대체함

`lazy="dynamic"` 로더 전략은 레거시 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 사용하도록 하드코딩되어 있으므로 레거시가 됩니다. 이 로더 전략은 asyncio와 호환되지 않을 뿐 아니라, 내용을 암시적으로 순회하는 동작이 많습니다. 이는 어느 시점에도 암시적으로 메모리에 전부 로드되어서는 안 되는 매우 큰 컬렉션을 위한 것이라는 “dynamic” 관계의 원래 목적을 무력화합니다.

“dynamic” 전략은 이제 새로운 전략 `lazy="write_only"`로 대체됩니다. “쓰기 전용” 구성은 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 [`relationship.lazy`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.lazy "sqlalchemy.orm.relationship") 매개변수를 사용하거나, [타입 어노테이션 매핑](#whatsnew-20-orm-declarative-typing)을 사용하는 경우 매핑 스타일로 [`WriteOnlyMapped`](../orm/large_collections.md#sqlalchemy.orm.WriteOnlyMapped "sqlalchemy.orm.WriteOnlyMapped") 어노테이션을 지정하여 달성할 수 있습니다:

```python
from sqlalchemy.orm import WriteOnlyMapped

class Base(DeclarativeBase):
    pass

class Account(Base):
    __tablename__ = "account"
    id: Mapped[int] = mapped_column(primary_key=True)
    identifier: Mapped[str]
    account_transactions: WriteOnlyMapped["AccountTransaction"] = relationship(
        cascade="all, delete-orphan",
        passive_deletes=True,
        order_by="AccountTransaction.timestamp",
    )

class AccountTransaction(Base):
    __tablename__ = "account_transaction"
    id: Mapped[int] = mapped_column(primary_key=True)
    account_id: Mapped[int] = mapped_column(
        ForeignKey("account.id", ondelete="cascade")
    )
    description: Mapped[str]
    amount: Mapped[Decimal]
    timestamp: Mapped[datetime] = mapped_column(default=func.now())
```

쓰기 전용으로 매핑된 컬렉션은 컬렉션을 미리 할당할 수 있고, 개별 항목 단위로 컬렉션을 수정하는 [`WriteOnlyCollection.add()`](../orm/large_collections.md#sqlalchemy.orm.WriteOnlyCollection.add "sqlalchemy.orm.WriteOnlyCollection.add") 및 [`WriteOnlyCollection.remove()`](../orm/large_collections.md#sqlalchemy.orm.WriteOnlyCollection.remove "sqlalchemy.orm.WriteOnlyCollection.remove")와 같은 메서드가 있다는 점에서 `lazy="dynamic"`과 비슷합니다:

```python
new_account = Account(
    identifier="account_01",
    account_transactions=[
        AccountTransaction(description="initial deposit", amount=Decimal("500.00")),
        AccountTransaction(description="transfer", amount=Decimal("1000.00")),
        AccountTransaction(description="withdrawal", amount=Decimal("-29.50")),
    ],
)

new_account.account_transactions.add(
    AccountTransaction(description="transfer", amount=Decimal("2000.00"))
)
```

더 큰 차이는 데이터베이스 로딩 쪽에 있습니다. 이 컬렉션에는 데이터베이스에서 객체를 직접 로드하는 기능이 없습니다. 대신 [`WriteOnlyCollection.select()`](../orm/large_collections.md#sqlalchemy.orm.WriteOnlyCollection.select "sqlalchemy.orm.WriteOnlyCollection.select")와 같은 SQL 구성 메서드를 사용하여 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")와 같은 SQL 구문을 만들고, 이를 [2.0 style](../glossary.md#term-2.0-style)로 실행하여 원하는 객체를 명시적으로 로드합니다:

```python
account_transactions = session.scalars(
    existing_account.account_transactions.select()
    .where(AccountTransaction.amount < 0)
    .limit(10)
).all()
```

[`WriteOnlyCollection`](../orm/large_collections.md#sqlalchemy.orm.WriteOnlyCollection "sqlalchemy.orm.WriteOnlyCollection")은 새로운 [ORM 대량 DML](#change-8360) 기능과도 통합되며, 대량 INSERT와 WHERE 조건을 사용한 UPDATE/DELETE를 지원하고 모두 RETURNING 지원도 포함합니다. 전체 문서는 [쓰기 전용 관계](../orm/large_collections.md#write-only-relationship)을 참조하십시오.

더 보기

[쓰기 전용 관계](../orm/large_collections.md#write-only-relationship)

### Dynamic 관계에 대한 새로운 pep-484 / 타입 어노테이션 매핑 지원

2.0에서 “dynamic” 관계는 레거시이지만 이러한 패턴은 오래 사용될 것으로 예상되므로, 새로운 `lazy="write_only"` 접근 방식에서 사용할 수 있는 것과 같은 방식으로 [`DynamicMapped`](../orm/large_collections.md#sqlalchemy.orm.DynamicMapped "sqlalchemy.orm.DynamicMapped") 어노테이션을 사용하여 “dynamic” 관계에 대한 [타입 어노테이션 매핑](#whatsnew-20-orm-declarative-typing) 지원이 추가되었습니다:

```python
from sqlalchemy.orm import DynamicMapped

class Base(DeclarativeBase):
    pass

class Account(Base):
    __tablename__ = "account"
    id: Mapped[int] = mapped_column(primary_key=True)
    identifier: Mapped[str]
    account_transactions: DynamicMapped["AccountTransaction"] = relationship(
        cascade="all, delete-orphan",
        passive_deletes=True,
        order_by="AccountTransaction.timestamp",
    )

class AccountTransaction(Base):
    __tablename__ = "account_transaction"
    id: Mapped[int] = mapped_column(primary_key=True)
    account_id: Mapped[int] = mapped_column(
        ForeignKey("account.id", ondelete="cascade")
    )
    description: Mapped[str]
    amount: Mapped[Decimal]
    timestamp: Mapped[datetime] = mapped_column(default=func.now())
```

위 매핑은 요소 타입을 포함하여(예: `AppenderQuery[AccountTransaction]`) [`AppenderQuery`](../orm/large_collections.md#sqlalchemy.orm.AppenderQuery "sqlalchemy.orm.AppenderQuery") 컬렉션 타입을 반환하는 것으로 타입이 지정된 `Account.account_transactions` 컬렉션을 제공합니다. 이로써 순회와 쿼리는 `AccountTransaction`으로 타입이 지정된 객체를 산출할 수 있습니다.

더 보기

[동적 관계 로더](../orm/large_collections.md#dynamic-relationship)

[#7123](https://www.sqlalchemy.org/trac/ticket/7123)

## 설치가 이제 pep-517을 완전히 지원함

이제 소스 배포판에는 완전한 [**PEP 517**](https://peps.python.org/pep-0517/) 지원을 위한 `pyproject.toml` 파일이 포함됩니다. 특히 이를 통해 `pip`을 사용한 로컬 소스 빌드에서 선택적 의존성인 Cython_을 자동으로 설치할 수 있습니다.

[#7311](https://www.sqlalchemy.org/trac/ticket/7311)

## C 확장이 이제 Cython으로 이식됨

SQLAlchemy C 확장은 Cython_으로 작성된 완전히 새로운 확장으로 대체되었습니다. C 확장이 처음 만들어진 2010년에 Cython을 평가한 바 있지만, 오늘날 사용되는 C 확장의 성격과 초점은 그때와 상당히 달라졌습니다. 동시에 Cython도 크게 발전한 것으로 보이며 Python 빌드/배포 도구 체인도 마찬가지여서, 이를 다시 검토할 수 있게 되었습니다.

Cython으로의 전환은 뚜렷한 단점 없이 극적인 새 장점을 제공합니다.

- 특정 C 확장을 대체하는 Cython 확장은 모두 SQLAlchemy가 이전에 포함하던 사실상 모든 C 코드보다 벤치마크에서 **더 빠르게** 나타났으며, 차이는 대개 약간이지만 때로는 상당합니다. 놀라워 보이지만, 이는 함수를 Python에서 C로 직접 이식할 때는 존재하지 않을, Cython 구현 내부의 눈에 띄지 않는 최적화의 산물로 보입니다. 특히 C 확장에 추가된 많은 사용자 정의 컬렉션 타입이 그러했습니다.
- Cython 확장은 원시 C 코드에 비해 작성, 유지 관리, 디버깅이 훨씬 쉬우며, 대부분의 경우 Python 코드와 줄 단위로 동등합니다. 앞으로의 릴리스에서 SQLAlchemy의 더 많은 요소가 Cython으로 이식될 것으로 예상되며, 이는 이전에는 손이 닿지 않던 성능 개선의 새로운 문을 많이 열어 줄 것입니다.
- Cython은 매우 성숙하고 널리 사용되며, `asyncpg`, `psycopg3`, `asyncmy`를 포함하여 SQLAlchemy가 지원하는 주요 데이터베이스 드라이버 일부의 기반이기도 합니다.

이전의 C 확장과 마찬가지로, Cython 확장은 PyPi에서 `pip`으로 자동으로 사용할 수 있는 SQLAlchemy의 휠 배포판에 미리 빌드되어 있습니다. 수동 빌드 지침도 Cython 요구 사항을 제외하면 바뀌지 않았습니다.

더 보기

[Cython 확장 빌드하기](../intro.md#c-extensions)

[#7256](https://www.sqlalchemy.org/trac/ticket/7256)

## 데이터베이스 리플렉션의 주요 아키텍처, 성능, API 개선

[`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체와 그 구성 요소가 [리플렉션](../core/reflection.md#metadata-reflection)되는 내부 시스템이 완전히 재설계되어, 참여하는 방언에서 한 번에 수천 개의 테이블을 고성능으로 일괄 리플렉션할 수 있습니다. 현재 **PostgreSQL**과 **Oracle** 방언이 새 아키텍처에 참여하며, 이제 PostgreSQL 방언은 다수의 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 거의 세 배 더 빠르게 리플렉션할 수 있고, Oracle 방언은 다수의 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 열 배 더 빠르게 리플렉션할 수 있습니다.

이 재설계는 테이블을 리플렉션하기 위해 시스템 카탈로그 테이블에 대한 SELECT 쿼리를 사용하는 방언에 가장 직접적으로 적용되며, 포함된 방언 중 이 접근 방식의 이점을 누릴 수 있는 나머지 방언은 SQL Server 방언입니다. 이와 달리 MySQL/MariaDB와 SQLite 방언은 데이터베이스 테이블을 리플렉션하는 데 비관계형 시스템을 사용하며, 기존에 성능 문제가 없었습니다.

새 API는 이전 시스템과 하위 호환되며, 서드파티 방언이 호환성을 유지하는 데 변경이 필요하지 않습니다. 서드파티 방언은 스키마 리플렉션을 위한 배치 쿼리를 구현하여 새 시스템을 선택적으로 사용할 수도 있습니다.

이 변경과 함께 [`Inspector`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector") 객체의 API와 동작이 개선되고 강화되어, 방언 간 동작이 더 일관되고 새로운 메서드와 새로운 성능 기능이 추가되었습니다.

### 성능 개요

소스 배포판에는 기존 리플렉션 기능과 새 기능을 모두 벤치마크하는 스크립트 `test/perf/many_table_reflection.py`가 포함되어 있습니다. 이 스크립트의 일부 테스트는 이전 버전의 SQLAlchemy에서도 실행할 수 있으며, 여기서는 이를 사용하여 로컬 네트워크 연결을 통해 한 번에 250개의 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 리플렉션하도록 `metadata.reflect()`를 호출할 때의 성능 차이를 보여 줍니다.

|  |  |  |  |
| --- | --- | --- | --- |
| 방언 | 작업 | SQLA 1.4 시간(초) | SQLA 2.0 시간(초) |
| postgresql+psycopg2 | `metadata.reflect()`, 테이블 250개 | 8.2 | 3.3 |
| oracle+cx_oracle | `metadata.reflect()`, 테이블 250개 | 60.4 | 6.8 |

### `Inspector()`의 동작 변경

SQLAlchemy에 포함된 SQLite, PostgreSQL, MySQL/MariaDB, Oracle, SQL Server 방언에서 이제 [`Inspector.has_table()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.has_table "sqlalchemy.engine.reflection.Inspector.has_table"), [`Inspector.has_sequence()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.has_sequence "sqlalchemy.engine.reflection.Inspector.has_sequence"), [`Inspector.has_index()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.has_index "sqlalchemy.engine.reflection.Inspector.has_index"), [`Inspector.get_table_names()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_table_names "sqlalchemy.engine.reflection.Inspector.get_table_names"), [`Inspector.get_sequence_names()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_sequence_names "sqlalchemy.engine.reflection.Inspector.get_sequence_names")가 모두 캐싱 측면에서 일관되게 동작합니다. 이들은 모두 특정 [`Inspector`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector") 객체에 대해 처음 호출된 뒤 결과를 완전히 캐시합니다. 같은 [`Inspector`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector") 객체를 사용하면서 테이블/시퀀스를 생성하거나 삭제하는 프로그램은 데이터베이스 상태가 변경된 뒤 갱신된 상태를 받지 못합니다. DDL 변경을 실행할 때는 [`Inspector.clear_cache()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.clear_cache "sqlalchemy.engine.reflection.Inspector.clear_cache")를 호출하거나 새 [`Inspector`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector")를 사용해야 합니다. 이전에는 [`Inspector.has_table()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.has_table "sqlalchemy.engine.reflection.Inspector.has_table"), [`Inspector.has_sequence()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.has_sequence "sqlalchemy.engine.reflection.Inspector.has_sequence") 메서드가 캐싱을 구현하지 않았고 [`Inspector`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector")도 이 메서드들에 대한 캐싱을 지원하지 않았던 반면, [`Inspector.get_table_names()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_table_names "sqlalchemy.engine.reflection.Inspector.get_table_names")와 [`Inspector.get_sequence_names()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_sequence_names "sqlalchemy.engine.reflection.Inspector.get_sequence_names") 메서드는 캐싱되어, 두 종류의 메서드 사이에 일관되지 않은 결과가 나왔습니다.

서드파티 방언의 동작은 이러한 메서드의 방언 수준 구현에 “리플렉션 캐시” 데코레이터를 구현하는지 여부에 따라 달라집니다.

### `Inspector()`의 새 메서드와 개선 사항

- 대상 데이터베이스에 스키마가 있는지를 반환하는 [`Inspector.has_schema()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.has_schema "sqlalchemy.engine.reflection.Inspector.has_schema") 메서드 추가
- 테이블에 특정 인덱스가 있는지를 반환하는 [`Inspector.has_index()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.has_index "sqlalchemy.engine.reflection.Inspector.has_index") 메서드 추가.
- 한 번에 하나의 테이블에 대해 동작하는 [`Inspector.get_columns()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_columns "sqlalchemy.engine.reflection.Inspector.get_columns")와 같은 검사 메서드는 이제 테이블이나 뷰를 찾을 수 없으면 모두 일관되게 [`NoSuchTableError`](../core/exceptions.md#sqlalchemy.exc.NoSuchTableError "sqlalchemy.exc.NoSuchTableError")를 발생시켜야 합니다. 이 변경은 개별 방언에 따라 다르므로, 기존 서드파티 방언에는 해당하지 않을 수 있습니다.
- “뷰”와 “구체화된 뷰”의 처리를 분리했습니다. 실제 사용 사례에서 이 두 구조는 CREATE와 DROP에 서로 다른 DDL을 사용하기 때문입니다. 이에 따라 이제 별도의 [`Inspector.get_view_names()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_view_names "sqlalchemy.engine.reflection.Inspector.get_view_names")와 [`Inspector.get_materialized_view_names()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_materialized_view_names "sqlalchemy.engine.reflection.Inspector.get_materialized_view_names") 메서드가 있습니다.

[#4379](https://www.sqlalchemy.org/trac/ticket/4379)

## psycopg 3(일명 “psycopg”) 방언 지원

[psycopg 3](https://pypi.org/project/psycopg/) DBAPI에 대한 방언 지원을 추가했습니다. 이 DBAPI는 숫자 “3”에도 불구하고 이제 `psycopg`라는 패키지 이름을 사용하며, 당분간 `postgresql` 방언에 대한 SQLAlchemy의 “기본” 드라이버로 남아 있는 이전의 `psycopg2` 패키지를 대체합니다. `psycopg`는 완전히 재작업되고 현대화된 PostgreSQL용 데이터베이스 어댑터로, 준비된 문과 같은 개념과 Python asyncio를 지원합니다.

`psycopg`는 SQLAlchemy가 지원하는 DBAPI 중 pep-249 동기 API와 asyncio 드라이버를 모두 제공하는 최초의 DBAPI입니다. 같은 `psycopg` 데이터베이스 URL을 [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")과 [`create_async_engine()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.create_async_engine "sqlalchemy.ext.asyncio.create_async_engine") 엔진 생성 함수에 사용할 수 있으며, 해당하는 동기 또는 asyncio 버전의 방언이 자동으로 선택됩니다.

더 보기

[psycopg](../dialects/postgresql.md#postgresql-psycopg)

## oracledb 방언 지원

널리 쓰이는 cx_Oracle 드라이버의 이름이 바뀐 새 주요 릴리스인 [oracledb](https://pypi.org/project/oracledb/) DBAPI에 대한 방언 지원을 추가했습니다.

더 보기

[python-oracledb](../dialects/oracle.md#oracledb)

## 제약 조건과 인덱스를 위한 새로운 조건부 DDL

새 메서드 [`Constraint.ddl_if()`](../core/constraints.md#sqlalchemy.schema.Constraint.ddl_if "sqlalchemy.schema.Constraint.ddl_if")와 [`Index.ddl_if()`](../core/constraints.md#sqlalchemy.schema.Index.ddl_if "sqlalchemy.schema.Index.ddl_if")를 사용하면 [`CheckConstraint`](../core/constraints.md#sqlalchemy.schema.CheckConstraint "sqlalchemy.schema.CheckConstraint"), [`UniqueConstraint`](../core/constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint"), [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")와 같은 구문을 주어진 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 대해 조건부로 렌더링할 수 있습니다. 이는 `DDLElement.execute_if()` 메서드가 받는 것과 같은 종류의 조건에 기반합니다. 아래 예제에서 CHECK 제약 조건과 인덱스는 PostgreSQL 백엔드에 대해서만 생성됩니다:

```python
meta = MetaData()

my_table = Table(
    "my_table",
    meta,
    Column("id", Integer, primary_key=True),
    Column("num", Integer),
    Column("data", String),
    Index("my_pg_index", "data").ddl_if(dialect="postgresql"),
    CheckConstraint("num > 5").ddl_if(dialect="postgresql"),
)

e1 = create_engine("sqlite://", echo=True)
meta.create_all(e1)  # will not generate CHECK and INDEX

e2 = create_engine("postgresql://scott:tiger@localhost/test", echo=True)
meta.create_all(e2)  # will generate CHECK and INDEX
```

더 보기

[제약 조건과 인덱스의 DDL 생성 제어하기](../core/ddl.md#schema-ddl-ddl-if)

[#7631](https://www.sqlalchemy.org/trac/ticket/7631)

## DATE, TIME, DATETIME 데이터 타입이 이제 모든 백엔드에서 리터럴 렌더링을 지원함

이제 PostgreSQL과 Oracle을 포함한 백엔드별 컴파일에서 날짜 및 시간 타입의 리터럴 렌더링이 구현되었습니다.

```pycon+sql
>>> import datetime

>>> from sqlalchemy import DATETIME
>>> from sqlalchemy import literal
>>> from sqlalchemy.dialects import oracle
>>> from sqlalchemy.dialects import postgresql

>>> date_literal = literal(datetime.datetime.now(), DATETIME)

>>> print(
...     date_literal.compile(
...         dialect=postgresql.dialect(), compile_kwargs={"literal_binds": True}
...     )
... )
'2022-12-17 11:02:13.575789'
>>> print(
...     date_literal.compile(
...         dialect=oracle.dialect(), compile_kwargs={"literal_binds": True}
...     )
... )
TO_TIMESTAMP('2022-12-17 11:02:13.575789', 'YYYY-MM-DD HH24:MI:SS.FF')
```

이전에는 이러한 리터럴 렌더링이 방언을 지정하지 않고 문을 문자열화할 때만 동작했습니다. 방언별 타입으로 렌더링하려고 하면 `NotImplementedError`가 발생했으며, SQLAlchemy 1.4.45부터는 [`CompileError`](../core/exceptions.md#sqlalchemy.exc.CompileError "sqlalchemy.exc.CompileError")로 바뀌었습니다([#8800](https://www.sqlalchemy.org/trac/ticket/8800)의 일부).

PostgreSQL, MySQL, MariaDB, MSSQL, Oracle 방언이 제공하는 SQL 컴파일러에서 `literal_binds`를 사용할 때 기본 렌더링은 수정된 ISO-8601 렌더링(즉, T가 공백으로 변환된 ISO-8601)입니다. Oracle의 경우 ISO 형식이 적절한 TO_DATE() 함수 호출로 감싸집니다. SQLite의 렌더링은 변경되지 않았는데, 이 방언은 항상 날짜 값에 대한 문자열 렌더링을 포함했기 때문입니다.

[#5052](https://www.sqlalchemy.org/trac/ticket/5052)

## `Result`, `AsyncResult`에 대한 컨텍스트 관리자 지원

이제 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체는 컨텍스트 관리자로 사용할 수 있으며, 블록이 끝날 때 객체와 그 하위 커서가 닫히도록 보장합니다. 이는 사용자 정의 예외가 발생하더라도 작업이 끝날 때 열린 커서 객체를 닫는 것이 중요한 서버 측 커서에서 특히 유용합니다:

```python
with engine.connect() as conn:
    with conn.execution_options(yield_per=100).execute(
        text("select * from table")
    ) as result:
        for row in result:
            print(f"{row}")
```

asyncio에서 사용할 때는 [`AsyncResult`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult")와 [`AsyncConnection`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")이 다음과 같이 선택적으로 비동기 컨텍스트 관리자로 사용할 수 있도록 변경되었습니다:

```python
async with async_engine.connect() as conn:
    async with conn.execution_options(yield_per=100).execute(
        text("select * from table")
    ) as result:
        for row in result:
            print(f"{row}")
```

[#8710](https://www.sqlalchemy.org/trac/ticket/8710)

## 동작 변경

이 섹션은 주요 1.4->2.0 마이그레이션 경로에 속하지 않는 SQLAlchemy 2.0의 동작 변경을 다룹니다. 여기의 변경 사항은 하위 호환성에 큰 영향을 주지 않을 것으로 예상됩니다.

### `Session`의 새로운 트랜잭션 참여 모드

“외부 트랜잭션을 Session에 참여시키는” 동작을 개정하고 개선하여, 이미 트랜잭션이 있고 세이브포인트도 설정되어 있을 수 있는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 들어올 때 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 이를 어떻게 수용할지 명시적으로 제어할 수 있게 했습니다. 새 매개변수 [`Session.join_transaction_mode`](../orm/session_api.md#sqlalchemy.orm.Session.params.join_transaction_mode "sqlalchemy.orm.Session")는 기존 트랜잭션을 여러 방식으로 수용할 수 있는 일련의 옵션 값을 포함합니다. 가장 중요한 점은 외부에서 시작된 트랜잭션을 모든 상황에서 커밋되지 않은 활성 상태로 두면서, [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 세이브포인트만을 사용해 완전한 트랜잭션 방식으로 동작할 수 있다는 것입니다. 이로써 테스트 스위트가 테스트 안에서 일어나는 모든 변경을 롤백할 수 있습니다.

이로써 가능해지는 주된 개선은, SQLAlchemy 1.3에서 1.4로 오면서도 변경된 [외부 트랜잭션에 Session 참여시키기 (테스트 모음 등)](../orm/session_transaction.md#session-external-transaction)에 문서화된 레시피가 이제 단순화되어 이벤트 핸들러를 명시적으로 사용하거나 명시적 세이브포인트를 언급할 필요가 없다는 것입니다. `join_transaction_mode="create_savepoint"`를 사용하면 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 들어오는 트랜잭션의 상태에 결코 영향을 주지 않으며, 대신 세이브포인트(즉 “중첩 트랜잭션”)를 루트 트랜잭션으로 생성합니다.

다음은 [외부 트랜잭션에 Session 참여시키기 (테스트 모음 등)](../orm/session_transaction.md#session-external-transaction)에 제시된 예제의 일부를 보여 줍니다. 전체 예제는 해당 섹션을 참조하십시오:

```python
class SomeTest(TestCase):
    def setUp(self):
        # connect to the database
        self.connection = engine.connect()

        # begin a non-ORM transaction
        self.trans = self.connection.begin()

        # bind an individual Session to the connection, selecting
        # "create_savepoint" join_transaction_mode
        self.session = Session(
            bind=self.connection, join_transaction_mode="create_savepoint"
        )

    def tearDown(self):
        self.session.close()

        # rollback non-ORM transaction
        self.trans.rollback()

        # return connection to the Engine
        self.connection.close()
```

[`Session.join_transaction_mode`](../orm/session_api.md#sqlalchemy.orm.Session.params.join_transaction_mode "sqlalchemy.orm.Session")에 선택된 기본 모드는 `"conditional_savepoint"`이며, 주어진 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 자체가 이미 세이브포인트에 있으면 `"create_savepoint"` 동작을 사용합니다. 주어진 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 트랜잭션 안에 있지만 세이브포인트에는 있지 않으면, [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 “rollback” 호출은 전파하지만 “commit” 호출은 전파하지 않으며, 스스로 새 세이브포인트를 시작하지도 않습니다. 이 동작이 기본값으로 선택된 이유는 이전 SQLAlchemy 버전과의 호환성이 가장 높고, 주어진 드라이버가 이미 SAVEPOINT를 사용하고 있지 않은 한 새 SAVEPOINT를 시작하지 않기 때문입니다. SAVEPOINT 지원은 특정 백엔드와 드라이버뿐 아니라 구성에 따라서도 다릅니다.

다음은 SQLAlchemy 1.3에서 동작했고 SQLAlchemy 1.4에서 동작하지 않게 되었다가 이제 SQLAlchemy 2.0에서 복원된 사례를 보여 줍니다:

```python
engine = create_engine("...")

# setup outer connection with a transaction and a SAVEPOINT
conn = engine.connect()
trans = conn.begin()
nested = conn.begin_nested()

# bind a Session to that connection and operate upon it, including
# a commit
session = Session(conn)
session.connection()
session.commit()
session.close()

# assert both SAVEPOINT and transaction remain active
assert nested.is_active
nested.rollback()
trans.rollback()
```

위에서 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 세이브포인트가 시작된 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에 참여합니다. [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 트랜잭션으로 작업한 뒤에도 이 두 단위의 상태는 변경되지 않습니다. SQLAlchemy 1.3에서는 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에서 “하위 트랜잭션”을 시작했기 때문에 위의 경우가 동작했으며, 이로써 위와 같은 단순한 경우에 외부 세이브포인트/트랜잭션이 영향을 받지 않고 유지될 수 있었습니다. 하위 트랜잭션은 1.4에서 사용 중단되었고 이제 2.0에서 제거되었으므로, 이 동작은 더 이상 사용할 수 없었습니다. 새로운 기본 동작은 대신 실제 두 번째 SAVEPOINT를 사용하여 “하위 트랜잭션”의 동작을 개선하므로, [`Session.rollback()`](../orm/session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback")을 호출하더라도 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 외부에서 시작된 SAVEPOINT나 트랜잭션으로 “빠져나가지” 않습니다.

하지만 트랜잭션이 시작된 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 참여시키는 새 코드는 원하는 동작이 명시적으로 정의되도록 [`Session.join_transaction_mode`](../orm/session_api.md#sqlalchemy.orm.Session.params.join_transaction_mode "sqlalchemy.orm.Session")를 명시적으로 선택해야 합니다.

[#9015](https://www.sqlalchemy.org/trac/ticket/9015)

### `str(engine.url)`이 기본적으로 비밀번호를 가림

데이터베이스 비밀번호의 유출을 방지하기 위해, 이제 [`URL`](../core/engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL")에 `str()`을 호출하면 기본적으로 비밀번호 가리기 기능이 활성화됩니다. 이전에는 이 가리기가 `__repr__()` 호출에는 적용되었지만 `__str__()`에는 적용되지 않았습니다. 이 변경은 다음과 같이 다른 엔진의 문자열화된 URL로 [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")을 호출하려는 애플리케이션과 테스트 모음에 영향을 줍니다:

```python
>>> e1 = create_engine("postgresql+psycopg2://scott:tiger@localhost/test")
>>> e2 = create_engine(str(e1.url))
```

위의 엔진 `e2`는 올바른 비밀번호를 갖지 않으며, 가려진 문자열 `"***"`을 갖게 됩니다.

위 패턴에 대해 권장되는 접근 방식은 [`URL`](../core/engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체를 직접 전달하는 것이며, 문자열화할 필요가 없습니다:

```python
>>> e1 = create_engine("postgresql+psycopg2://scott:tiger@localhost/test")
>>> e2 = create_engine(e1.url)
```

그렇지 않고 평문 비밀번호가 포함된 문자열화된 URL이 필요하면, [`URL.render_as_string.hide_password`](../core/engines.md#sqlalchemy.engine.URL.render_as_string.params.hide_password "sqlalchemy.engine.URL.render_as_string") 매개변수를 `False`로 전달하여 [`URL.render_as_string()`](../core/engines.md#sqlalchemy.engine.URL.render_as_string "sqlalchemy.engine.URL.render_as_string") 메서드를 사용합니다:

```python
>>> e1 = create_engine("postgresql+psycopg2://scott:tiger@localhost/test")
>>> url_string = e1.url.render_as_string(hide_password=False)
>>> e2 = create_engine(url_string)
```

[#8567](https://www.sqlalchemy.org/trac/ticket/8567)

### Table 객체에서 이름이나 키가 같은 Column의 교체에 대한 더 엄격한 규칙

[`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 추가할 때 더 엄격한 규칙이 적용됩니다. 이전의 일부 사용 중단 경고를 예외로 전환했으며, [`Table.extend_existing`](../core/metadata.md#sqlalchemy.schema.Table.params.extend_existing "sqlalchemy.schema.Table")이 `True`로 설정된 경우 테이블에 중복 열이 나타나게 하던 이전의 일부 시나리오도 방지합니다. 이는 프로그래밍 방식의 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 생성과 리플렉션 작업 모두에 적용됩니다.

- 어떤 상황에서도 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체는 .key와 관계없이 이름이 같은 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 둘 이상 가져서는 안 됩니다. 이것이 여전히 가능했던 극단적인 경우가 확인되어 수정되었습니다.
- 기존 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")과 이름이나 키가 같은 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 추가하면, 추가 매개변수가 없는 한 항상 [`DuplicateColumnError`](../core/exceptions.md#sqlalchemy.exc.DuplicateColumnError "sqlalchemy.exc.DuplicateColumnError")(2.0.0b4에서 추가된 [`ArgumentError`](../core/exceptions.md#sqlalchemy.exc.ArgumentError "sqlalchemy.exc.ArgumentError")의 새 서브클래스)가 발생합니다. 추가 매개변수란 [`Table.append_column()`](../core/metadata.md#sqlalchemy.schema.Table.append_column "sqlalchemy.schema.Table.append_column")의 경우 [`Table.append_column.replace_existing`](../core/metadata.md#sqlalchemy.schema.Table.append_column.params.replace_existing "sqlalchemy.schema.Table.append_column")이고, 리플렉션 사용 여부와 관계없이 기존 테이블과 이름이 같은 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 구성하는 경우 [`Table.extend_existing`](../core/metadata.md#sqlalchemy.schema.Table.params.extend_existing "sqlalchemy.schema.Table")입니다. 이전에는 이 시나리오에 사용 중단 경고가 적용되어 있었습니다.
- 이제 [`Table.extend_existing`](../core/metadata.md#sqlalchemy.schema.Table.params.extend_existing "sqlalchemy.schema.Table")을 포함하여 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 생성할 때, 별도의 [`Column.key`](../core/metadata.md#sqlalchemy.schema.Column.key "sqlalchemy.schema.Column.key")가 없는 들어오는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이 키가 있는 기존 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 완전히 교체하게 되면 경고가 표시됩니다. 이는 해당 작업이 사용자가 의도한 것이 아님을 시사합니다. 이러한 상황은 특히 `metadata.reflect(extend_existing=True)`와 같은 2차 리플렉션 단계에서 발생할 수 있습니다. 경고는 이를 방지하기 위해 [`Table.autoload_replace`](../core/metadata.md#sqlalchemy.schema.Table.params.autoload_replace "sqlalchemy.schema.Table") 매개변수를 `False`로 설정할 것을 제안합니다. 이전에 1.4 이하에서는 들어오는 열이 기존 열에 **더해져** 추가되었습니다. 이는 버그였으며, 이런 일이 발생하면 이전 키가 열 컬렉션에 **더 이상 존재하지 않게** 되므로 2.0(2.0.0b4부터)에서의 동작 변경입니다.

[#8925](https://www.sqlalchemy.org/trac/ticket/8925)

### ORM Declarative가 열 순서를 다르게 적용함. `sort_order`를 사용하여 동작 제어

Declarative는 믹스인이나 추상 기반 클래스에서 비롯된 매핑된 열을 선언된 클래스 자체의 열과 함께 정렬하는 시스템을 변경하여, 선언된 클래스의 열을 먼저 배치하고 그다음에 믹스인 열을 배치합니다. 다음 매핑은:

```python
class Foo:
    col1 = mapped_column(Integer)
    col3 = mapped_column(Integer)

class Bar:
    col2 = mapped_column(Integer)
    col4 = mapped_column(Integer)

class Model(Base, Foo, Bar):
    id = mapped_column(Integer, primary_key=True)
    __tablename__ = "model"
```

1.4에서 다음과 같은 CREATE TABLE을 생성합니다.

```sql
CREATE TABLE model (
  col1 INTEGER,
  col3 INTEGER,
  col2 INTEGER,
  col4 INTEGER,
  id INTEGER NOT NULL,
  PRIMARY KEY (id)
)
```

반면 2.0에서는 다음을 생성합니다.

```sql
CREATE TABLE model (
  id INTEGER NOT NULL,
  col1 INTEGER,
  col3 INTEGER,
  col2 INTEGER,
  col4 INTEGER,
  PRIMARY KEY (id)
)
```

위의 특정 경우에는 이를 개선으로 볼 수 있습니다. 이제 `Model`의 기본 키 열이 일반적으로 선호되는 위치에 있기 때문입니다. 하지만 다음과 같이 반대 방향으로 모델을 정의한 애플리케이션에는 위안이 되지 않습니다:

```python
class Foo:
    id = mapped_column(Integer, primary_key=True)
    col1 = mapped_column(Integer)
    col3 = mapped_column(Integer)

class Model(Foo, Base):
    col2 = mapped_column(Integer)
    col4 = mapped_column(Integer)
    __tablename__ = "model"
```

이제 이는 다음과 같은 CREATE TABLE 출력을 생성합니다.

```sql
CREATE TABLE model (
  col2 INTEGER,
  col4 INTEGER,
  id INTEGER NOT NULL,
  col1 INTEGER,
  col3 INTEGER,
  PRIMARY KEY (id)
)
```

이 문제를 해결하기 위해 SQLAlchemy 2.0.4는 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")에 [`mapped_column.sort_order`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.sort_order "sqlalchemy.orm.mapped_column")라는 새 매개변수를 도입합니다. 이는 기본값이 `0`인 정수 값이며, 아래 예제와 같이 열이 다른 열의 앞이나 뒤에 배치되도록 양수나 음수 값으로 설정할 수 있습니다:

```python
class Foo:
    id = mapped_column(Integer, primary_key=True, sort_order=-10)
    col1 = mapped_column(Integer, sort_order=-1)
    col3 = mapped_column(Integer)

class Model(Foo, Base):
    col2 = mapped_column(Integer)
    col4 = mapped_column(Integer)
    __tablename__ = "model"
```

위 모델은 “id”를 다른 모든 열 앞에, “col1”을 “id” 뒤에 배치합니다.

```sql
CREATE TABLE model (
  id INTEGER NOT NULL,
  col1 INTEGER,
  col2 INTEGER,
  col4 INTEGER,
  col3 INTEGER,
  PRIMARY KEY (id)
)
```

이 순서는 ORM에 특화된 것이므로, 향후 SQLAlchemy 릴리스에서는 [`mapped_column`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구문에 대한 명시적 순서 힌트를 제공할 수도 있습니다.

### `Sequence` 구문이 명시적인 기본 “start” 값을 갖지 않는 방식으로 되돌아감. MS SQL Server에 영향

SQLAlchemy 1.4 이전에는 추가 인수가 지정되지 않으면 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 구문이 단순한 `CREATE SEQUENCE` DDL만 내보냈습니다.

```pycon+sql
>>> # SQLAlchemy 1.3 (and 2.0)
>>> from sqlalchemy import Sequence
>>> from sqlalchemy.schema import CreateSequence
>>> print(CreateSequence(Sequence("my_seq")))
CREATE SEQUENCE my_seq
```

하지만 기본 시작 값이 불편하게도 `-2**63`으로 설정되는 MS SQL Server에 대한 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 지원이 추가되면서, 버전 1.4에서는 [`Sequence.start`](../core/defaults.md#sqlalchemy.schema.Sequence.params.start "sqlalchemy.schema.Sequence")가 달리 제공되지 않으면 기본적으로 DDL이 시작 값 1을 내보내도록 결정했습니다.

```pycon+sql
>>> # SQLAlchemy 1.4 (only)
>>> from sqlalchemy import Sequence
>>> from sqlalchemy.schema import CreateSequence
>>> print(CreateSequence(Sequence("my_seq")))
CREATE SEQUENCE my_seq START WITH 1
```

이 변경은 다른 복잡성을 가져왔습니다. 예를 들어 [`Sequence.min_value`](../core/defaults.md#sqlalchemy.schema.Sequence.params.min_value "sqlalchemy.schema.Sequence") 매개변수가 포함되면 이 기본값 `1`은 실제로 [`Sequence.min_value`](../core/defaults.md#sqlalchemy.schema.Sequence.params.min_value "sqlalchemy.schema.Sequence")가 지정한 값을 기본값으로 삼아야 하며, 그렇지 않으면 start_value보다 낮은 min_value가 모순으로 보일 수 있습니다. 이 문제를 살펴보는 일이 여러 다른 극단적 경우로 끝없이 빠져드는 양상이 되기 시작했으므로, 대신 이 변경을 되돌리고 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")의 원래 동작을 복원하기로 했습니다. 즉, 아무런 의견도 갖지 않고 CREATE SEQUENCE만 내보내어, `SEQUENCE`의 여러 매개변수가 서로 어떻게 상호 작용해야 하는지를 데이터베이스 자체가 결정하게 합니다.

따라서 모든 백엔드에서 시작 값이 1이 되도록 하려면, 아래와 같이 **시작 값 1을 명시적으로 지정할 수 있습니다**.

```pycon+sql
>>> # All SQLAlchemy versions
>>> from sqlalchemy import Sequence
>>> from sqlalchemy.schema import CreateSequence
>>> print(CreateSequence(Sequence("my_seq", start=1)))
CREATE SEQUENCE my_seq START WITH 1
```

이 모든 것을 떠나, PostgreSQL, Oracle, SQL Server를 포함한 최신 백엔드에서 정수 기본 키를 자동 생성하려면 [`Identity`](../core/defaults.md#sqlalchemy.schema.Identity "sqlalchemy.schema.Identity") 구문을 사용하는 것이 좋습니다. 이 구문은 1.4와 2.0에서 동작 변화 없이 같은 방식으로 동작합니다.

[#7211](https://www.sqlalchemy.org/trac/ticket/7211)

### “with_variant()”가 타입을 변경하는 대신 원래 TypeEngine을 복제함

특정 타입에 데이터베이스별 대체 동작을 적용하는 데 사용되는 [`TypeEngine.with_variant()`](../core/type_api.md#sqlalchemy.types.TypeEngine.with_variant "sqlalchemy.types.TypeEngine.with_variant") 메서드는 이제 타입을 `Variant` 클래스로 감싸는 대신, 변형 정보를 내부에 저장한 원래 [`TypeEngine`](../core/type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 객체의 복사본을 반환합니다.

이전의 `Variant` 접근 방식은 동적 어트리뷰트 게터를 사용하여 원래 타입의 Python 내 동작을 모두 유지할 수 있었지만, 여기서 개선된 점은 변형을 호출할 때 반환되는 타입이 원래 타입의 인스턴스로 유지된다는 것이며, 이는 mypy나 pylance 같은 타입 검사기와 더 매끄럽게 동작합니다. 아래와 같은 프로그램이 있을 때:

```python
import typing

from sqlalchemy import String
from sqlalchemy.dialects.mysql import VARCHAR

type_ = String(255).with_variant(VARCHAR(255, charset="utf8mb4"), "mysql", "mariadb")

if typing.TYPE_CHECKING:
    reveal_type(type_)
```

pyright와 같은 타입 검사기는 이제 타입을 다음과 같이 보고합니다.

```text
info: Type of "type_" is "String"
```

또한 위에서 본 것처럼 단일 타입에 여러 방언 이름을 전달할 수 있습니다. 이는 특히 SQLAlchemy 1.4부터 별개로 간주되는 `"mysql"`과 `"mariadb"` 방언 쌍에 유용합니다.

[#6980](https://www.sqlalchemy.org/trac/ticket/6980)

### Python 나눗셈 연산자가 모든 백엔드에서 실수 나눗셈을 수행함. 내림 나눗셈 추가

Core 표현식 언어는 이제 “실수 나눗셈”(즉, Python 연산자 `/`)과 “내림 나눗셈”(즉, Python 연산자 `//`)을 모두 지원하며, 이와 관련하여 서로 다른 데이터베이스를 정규화하는 백엔드별 동작도 포함합니다.

두 정수 값에 대한 “실수 나눗셈” 연산이 있을 때:

```python
expr = literal(5, Integer) / literal(10, Integer)
```

예를 들어 PostgreSQL의 SQL 나눗셈 연산자는 정수에 사용하면 보통 “내림 나눗셈”으로 동작하므로, 위 결과는 정수 “0”을 반환합니다. 이 백엔드와 비슷한 백엔드에 대해 SQLAlchemy는 이제 다음과 동등한 형식으로 SQL을 렌더링합니다.

```sql
%(param_1)s / CAST(%(param_2)s AS NUMERIC)
```

`param_1=5`, `param_2=10`이면 반환 표현식은 NUMERIC 타입이 되며, 일반적으로 Python 값 `decimal.Decimal("0.5")`가 됩니다.

두 정수 값에 대한 “내림 나눗셈” 연산이 있을 때:

```python
expr = literal(5, Integer) // literal(10, Integer)
```

예를 들어 MySQL과 Oracle의 SQL 나눗셈 연산자는 정수에 사용하면 보통 “실수 나눗셈”으로 동작하므로, 위 결과는 부동 소수점 값 “0.5”를 반환합니다. 이 백엔드들과 비슷한 백엔드에 대해 SQLAlchemy는 이제 다음과 동등한 형식으로 SQL을 렌더링합니다.

```sql
FLOOR(%(param_1)s / %(param_2)s)
```

param_1=5, param_2=10이면 반환 표현식은 INTEGER 타입이 되며, Python 값 `0`이 됩니다.

여기서 하위 호환되지 않는 변경은 PostgreSQL, SQL Server, SQLite를 사용하는 애플리케이션이 Python “truediv” 연산자가 모든 경우에 정수 값을 반환하는 데 의존했던 경우입니다. 이 동작에 의존하는 애플리케이션은 이러한 연산에 Python “내림 나눗셈” 연산자 `//`를 사용하거나, 이전 SQLAlchemy 버전을 사용할 때의 상위 호환성을 위해 floor 함수를 사용해야 합니다:

```python
expr = func.floor(literal(5, Integer) / literal(10, Integer))
```

백엔드에 구애받지 않는 내림 나눗셈을 제공하려면 2.0 이전의 모든 SQLAlchemy 버전에서 위 형식이 필요합니다.

[#4926](https://www.sqlalchemy.org/trac/ticket/4926)

### 잘못된 동시 접근이나 재진입 접근이 감지되면 Session이 선제적으로 예외를 발생시킴

이제 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 멀티스레드 또는 기타 동시성 시나리오에서의 잘못된 동시 상태 변경, 그리고 예기치 않은 상태 변경을 수행하는 이벤트 훅과 관련된 오류를 더 많이 포착할 수 있습니다.

[`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 여러 스레드에서 동시에 사용할 때 발생하는 것으로 알려진 오류 중 하나는 `AttributeError: 'NoneType' object has no attribute 'twophase'`로, 전혀 뜻을 알 수 없는 오류입니다. 이 오류는 한 스레드가 [`Session.commit()`](../orm/session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit")을 호출하고, 이것이 트랜잭션 컨텍스트를 끝내기 위해 내부적으로 `SessionTransaction.close()` 메서드를 호출하는 것과 동시에, 다른 스레드가 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 등에서 쿼리를 실행하고 있을 때 발생합니다. [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 안에서 현재 트랜잭션의 데이터베이스 연결을 획득하는 내부 메서드는 먼저 세션이 “활성” 상태임을 단언하는 것으로 시작하지만, 이 단언문이 통과한 뒤 동시에 일어나는 [`Session.close()`](../orm/session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close") 호출이 이 상태를 방해하여 위와 같은 정의되지 않은 상태로 이어집니다.

이 변경은 [`SessionTransaction`](../orm/session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction") 객체를 둘러싼 모든 상태 변경 메서드에 보호 장치를 적용합니다. 따라서 위의 경우 [`Session.commit()`](../orm/session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 메서드가 대신 실패합니다. 데이터베이스 쿼리를 실행하기 위해 현재 연결을 얻으려는 이미 진행 중인 메서드가 끝날 때까지 허용되지 않는 상태로 변경하려고 하기 때문입니다.

[#7433](https://www.sqlalchemy.org/trac/ticket/7433)에 나온 테스트 스크립트를 사용하면 이전 오류 사례는 다음과 같습니다.

```text
Traceback (most recent call last):
File "/home/classic/dev/sqlalchemy/test3.py", line 30, in worker
    sess.execute(select(A)).all()
File "/home/classic/tmp/sqlalchemy/lib/sqlalchemy/orm/session.py", line 1691, in execute
    conn = self._connection_for_bind(bind)
File "/home/classic/tmp/sqlalchemy/lib/sqlalchemy/orm/session.py", line 1532, in _connection_for_bind
    return self._transaction._connection_for_bind(
File "/home/classic/tmp/sqlalchemy/lib/sqlalchemy/orm/session.py", line 754, in _connection_for_bind
    if self.session.twophase and self._parent is None:
AttributeError: 'NoneType' object has no attribute 'twophase'
```

여기서 `_connection_for_bind()` 메서드는 동시 접근으로 인해 잘못된 상태에 놓였기 때문에 계속할 수 없습니다. 새로운 접근 방식을 사용하면 대신 상태 변경을 일으킨 쪽에서 오류를 발생시킵니다.

```text
File "/home/classic/dev/sqlalchemy/lib/sqlalchemy/orm/session.py", line 1785, in close
   self._close_impl(invalidate=False)
File "/home/classic/dev/sqlalchemy/lib/sqlalchemy/orm/session.py", line 1827, in _close_impl
   transaction.close(invalidate)
File "<string>", line 2, in close
File "/home/classic/dev/sqlalchemy/lib/sqlalchemy/orm/session.py", line 506, in _go
   raise sa_exc.InvalidRequestError(
sqlalchemy.exc.InvalidRequestError: Method 'close()' can't be called here;
method '_connection_for_bind()' is already in progress and this would cause
an unexpected state change to symbol('CLOSED')
```

상태 전이 검사는 동시 스레드 활동을 감지하는 데 의도적으로 명시적 잠금을 사용하지 않으며, 대신 예기치 않은 동시 변경이 발생하면 본질적으로 실패하는 단순한 어트리뷰트 설정/값 검사 연산에 의존합니다. 그 근거는 이 접근 방식이 전적으로 단일 스레드 안에서 발생하는 잘못된 상태 변경도 감지할 수 있다는 것입니다. 예를 들어 세션 트랜잭션 이벤트에서 실행되는 이벤트 핸들러가 예상하지 못한 상태 변경 메서드를 호출하는 경우, asyncio에서 특정 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 여러 asyncio 태스크 사이에 공유되는 경우, gevent와 같은 패치 방식의 동시성 접근을 사용하는 경우가 이에 해당합니다.

[#7433](https://www.sqlalchemy.org/trac/ticket/7433)

### SQLite 방언이 파일 기반 데이터베이스에 QueuePool을 사용함

SQLite 방언은 이제 파일 기반 데이터베이스를 사용할 때 [`QueuePool`](../core/pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")을 기본값으로 사용합니다. 이와 함께 `check_same_thread` 매개변수가 `False`로 설정됩니다. 연결이 해제된 뒤 데이터베이스 연결을 유지하지 않는 [`NullPool`](../core/pooling.md#sqlalchemy.pool.NullPool "sqlalchemy.pool.NullPool")을 기본값으로 사용하던 이전 방식은 실제로 측정 가능한 부정적 성능 영향이 있는 것으로 확인되었습니다. 언제나처럼 풀 클래스는 [`create_engine.poolclass`](../core/engines.md#sqlalchemy.create_engine.params.poolclass "sqlalchemy.create_engine") 매개변수로 사용자 정의할 수 있습니다.

버전 2.0.38에서 변경: - an equivalent change is also made for the
`aiosqlite` dialect, using [`AsyncAdaptedQueuePool`](../core/pooling.md#sqlalchemy.pool.AsyncAdaptedQueuePool "sqlalchemy.pool.AsyncAdaptedQueuePool") instead
of [`NullPool`](../core/pooling.md#sqlalchemy.pool.NullPool "sqlalchemy.pool.NullPool"). The `aiosqlite` dialect was not included
in the initial change in error.

더 보기

[동시성/스레딩/풀링 동작](../dialects/sqlite.md#pysqlite-threading-pooling)

[#7490](https://www.sqlalchemy.org/trac/ticket/7490)

### 이진 정밀도를 가진 새로운 Oracle FLOAT 타입. 십진 정밀도는 직접 허용되지 않음

[`Double`](../core/type_basics.md#sqlalchemy.types.Double "sqlalchemy.types.Double")과 데이터베이스별 [`DOUBLE`](../core/type_basics.md#sqlalchemy.types.DOUBLE "sqlalchemy.types.DOUBLE"), [`DOUBLE_PRECISION`](../core/type_basics.md#sqlalchemy.types.DOUBLE_PRECISION "sqlalchemy.types.DOUBLE_PRECISION"), [`REAL`](../core/type_basics.md#sqlalchemy.types.REAL "sqlalchemy.types.REAL") 데이터 타입의 추가에 맞추어, Oracle 방언에 새 데이터 타입 [`FLOAT`](../dialects/oracle.md#sqlalchemy.dialects.oracle.FLOAT "sqlalchemy.dialects.oracle.FLOAT")이 추가되었습니다. Oracle의 `FLOAT`은 이른바 “이진 정밀도” 매개변수를 받는데, Oracle 문서에 따르면 이는 대략 표준 “정밀도” 값을 0.3103으로 나눈 값입니다:

```python
from sqlalchemy.dialects import oracle

Table("some_table", metadata, Column("value", oracle.FLOAT(126)))
```

이진 정밀도 값 126은 [`DOUBLE_PRECISION`](../core/type_basics.md#sqlalchemy.types.DOUBLE_PRECISION "sqlalchemy.types.DOUBLE_PRECISION") 데이터 타입을 사용하는 것과 같은 의미이고, 63은 [`REAL`](../core/type_basics.md#sqlalchemy.types.REAL "sqlalchemy.types.REAL") 데이터 타입을 사용하는 것과 동등합니다. 다른 정밀도 값은 [`FLOAT`](../dialects/oracle.md#sqlalchemy.dialects.oracle.FLOAT "sqlalchemy.dialects.oracle.FLOAT") 타입 자체에 특화된 것입니다.

SQLAlchemy의 [`Float`](../core/type_basics.md#sqlalchemy.types.Float "sqlalchemy.types.Float") 데이터 타입도 “precision” 매개변수를 받지만, 이는 Oracle이 받아들이지 않는 십진 정밀도입니다. Oracle 방언은 변환을 추측하려고 시도하는 대신, 이제 Oracle 백엔드에서 정밀도 값과 함께 [`Float`](../core/type_basics.md#sqlalchemy.types.Float "sqlalchemy.types.Float")를 사용하면 유용한 정보를 담은 오류를 발생시킵니다. 지원하는 백엔드에는 명시적 정밀도 값을 가진 [`Float`](../core/type_basics.md#sqlalchemy.types.Float "sqlalchemy.types.Float") 데이터 타입을 지정하면서 다른 백엔드도 지원하려면, 다음과 같이 [`TypeEngine.with_variant()`](../core/type_api.md#sqlalchemy.types.TypeEngine.with_variant "sqlalchemy.types.TypeEngine.with_variant") 메서드를 사용합니다:

```python
from sqlalchemy.types import Float
from sqlalchemy.dialects import oracle

Table(
    "some_table",
    metadata,
    Column("value", Float(5).with_variant(oracle.FLOAT(16), "oracle")),
)
```

### PostgreSQL 백엔드의 새로운 RANGE / MULTIRANGE 지원 및 변경 사항

psycopg2, psycopg3, asyncpg 방언에 RANGE / MULTIRANGE 지원이 완전히 구현되었습니다. 새로운 지원은 서로 다른 백엔드에 구애받지 않고 백엔드별 임포트나 확장 단계를 사용할 필요가 없는 새로운 SQLAlchemy 고유의 [`Range`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Range "sqlalchemy.dialects.postgresql.Range") 객체를 사용합니다. 다중 범위 지원에는 [`Range`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Range "sqlalchemy.dialects.postgresql.Range") 객체의 리스트를 사용합니다.

이전의 psycopg2 전용 타입을 사용하던 코드는 호환되는 인터페이스를 제공하는 [`Range`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Range "sqlalchemy.dialects.postgresql.Range")를 사용하도록 수정해야 합니다.

[`Range`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Range "sqlalchemy.dialects.postgresql.Range") 객체는 PostgreSQL의 비교를 그대로 반영한 비교 지원도 제공합니다. 지금까지 구현된 것은 PostgreSQL의 `@>` 및 `<@`와 같은 방식으로 동작하는 [`Range.contains()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Range.contains "sqlalchemy.dialects.postgresql.Range.contains")와 [`Range.contained_by()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Range.contained_by "sqlalchemy.dialects.postgresql.Range.contained_by") 메서드입니다. 향후 릴리스에서 추가 연산자 지원이 더해질 수 있습니다.

새 기능 사용에 대한 배경은 [범위 및 다중 범위 타입](../dialects/postgresql.md#postgresql-ranges) 문서를 참조하십시오.

더 보기

[범위 및 다중 범위 타입](../dialects/postgresql.md#postgresql-ranges)

[#7156](https://www.sqlalchemy.org/trac/ticket/7156)
[#8706](https://www.sqlalchemy.org/trac/ticket/8706)

### PostgreSQL의 `match()` 연산자가 `to_tsquery()` 대신 `plainto_tsquery()`를 사용함

이제 `Operators.match()` 함수는 PostgreSQL 백엔드에서 `col @@ to_tsquery()` 대신 `col @@ plainto_tsquery(expr)`을 렌더링합니다. `plainto_tsquery()`는 일반 텍스트를 받는 반면 `to_tsquery()`는 특수한 쿼리 기호를 받으므로 다른 백엔드와의 교차 호환성이 낮습니다.

모든 PostgreSQL 검색 함수와 연산자는 이전 버전에서와 같은 방식으로, [`func`](../core/sqlelement.md#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func")를 사용하여 PostgreSQL 전용 함수를 생성하고 [`Operators.bool_op()`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.bool_op "sqlalchemy.sql.expression.Operators.bool_op")([`Operators.op()`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op")의 불리언 타입 버전)을 사용하여 임의의 연산자를 생성함으로써 사용할 수 있습니다. [전문 검색](../dialects/postgresql.md#postgresql-match)의 예제를 참조하십시오.

`Operators.match()` 안에서 PG 전용 지시어를 사용하는 기존 SQLAlchemy 프로젝트는 `func.to_tsquery()`를 직접 사용해야 합니다. 1.4와 정확히 같은 형식으로 SQL을 렌더링하려면 [match()를 사용한 단순 텍스트 일치](../dialects/postgresql.md#postgresql-simple-match)의 버전 참고 사항을 참조하십시오.

[#7086](https://www.sqlalchemy.org/trac/ticket/7086)
