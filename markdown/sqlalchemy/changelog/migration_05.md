<!-- 원문: https://docs.sqlalchemy.org/en/21/changelog/migration_05.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# SQLAlchemy 0.5의 새로운 점은?

이 문서에 관하여

이 문서는 2008년 10월 12일에 마지막으로 릴리스된 SQLAlchemy 버전 0.4와 2010년 1월 16일에 마지막으로 릴리스된 SQLAlchemy 버전 0.5 사이의 변경 사항을 설명합니다.

문서 날짜: 2009년 8월 4일

이 가이드는 애플리케이션을 SQLAlchemy 0.4 시리즈에서 0.5로 마이그레이션하는 사용자에게 영향을 주는 API 변경 사항을 설명합니다. 0.4만 다루고 심지어 일부 오래된 0.3 방식까지 담고 있는 것으로 보이는 [Essential SQLAlchemy](https://oreilly.com/catalog/9780596516147/)로 작업하는 사용자에게도 권장합니다. SQLAlchemy 0.5는 0.4 시리즈 전반에 걸쳐 사용 중단된 많은 동작을 제거하며, 0.4 고유의 동작을 더 많이 사용 중단합니다.

## 주요 문서 변경 사항

문서의 일부 섹션은 완전히 다시 작성되었으며 새로운 ORM 기능에 대한 소개로 활용할 수 있습니다. 특히 `Query`와 `Session` 객체는 API와 동작에 몇 가지 뚜렷한 차이가 있으며, 이는 고도로 사용자 정의된 ORM 쿼리를 구성하고 오래된 세션 상태, 커밋, 롤백을 다루는 것과 관련하여 많은 기본적인 작업 방식을 근본적으로 바꿉니다.

- [ORM Tutorial](https://www.sqlalchemy.org/docs/05/ormtutorial.html)
- [Session Documentation](https://www.sqlalchemy.org/docs/05/session.html)

## 사용 중단 관련 자료

일부 일반적인 `Query` 패턴의 최신 사용법을 보여 주는 일련의 단위 테스트에도 또 다른 정보가 문서화되어 있습니다. 이 파일은 [source:sqlalchemy/trunk/test/orm/test_deprecations.py]에서 볼 수 있습니다.

## 요구 사항 변경

- Python 2.4 이상이 필요합니다. SQLAlchemy 0.4 계열이 Python 2.3을 지원하는 마지막 버전입니다.

## 객체 관계 매핑

- **Query 안의 열 수준 표현식.** - [튜토리얼](https://www.sqlalchemy.org/docs/05/ormtutorial.html)에 자세히 설명된 대로, `Query`는 전체 행에 대한 것뿐 아니라 특정한 SELECT 문을 생성할 수 있습니다:

  ```python
  session.query(User.name, func.count(Address.id).label("numaddresses")).join(
      Address
  ).group_by(User.name)
  ```

  여러 열/엔티티 쿼리가 반환하는 튜플은 *이름 있는*’ 튜플입니다:

  ```python
  for row in (
      session.query(User.name, func.count(Address.id).label("numaddresses"))
      .join(Address)
      .group_by(User.name)
  ):
      print("name", row.name, "number", row.numaddresses)
  ```

  `Query`에는 `statement` 접근자와 `subquery()` 메서드가 있어 `Query`를 사용하여 더 복잡한 조합을 만들 수 있습니다:

  ```python
  subq = (
      session.query(Keyword.id.label("keyword_id"))
      .filter(Keyword.name.in_(["beans", "carrots"]))
      .subquery()
  )
  recipes = session.query(Recipe).filter(
      exists()
      .where(Recipe.id == recipe_keywords.c.recipe_id)
      .where(recipe_keywords.c.keyword_id == subq.c.keyword_id)
  )
  ```
- **별칭이 지정된 조인에는 명시적 ORM 별칭을 권장합니다** - `aliased()` 함수는 클래스의 “별칭”을 생성하여 ORM 쿼리와 함께 별칭을 세밀하게 제어할 수 있게 합니다. 테이블 수준 별칭(즉 `table.alias()`)도 여전히 사용할 수 있지만, ORM 수준 별칭은 ORM 매핑 객체의 의미 체계를 유지하며 이는 상속 매핑, 옵션, 그 밖의 시나리오에서 중요합니다. 예:

  ```python
  Friend = aliased(Person)
  session.query(Person, Friend).join((Friend, Person.friends)).all()
  ```
- **query.join()이 크게 향상되었습니다.** - 이제 조인의 대상과 ON 절을 여러 방식으로 지정할 수 있습니다. 대상 클래스만 제공하면 SQLA가 `table.join(someothertable)`과 같은 방식으로 외래 키를 통해 조인을 구성하려고 합니다. 대상과 명시적 ON 조건을 제공할 수도 있으며, ON 조건은 `relation()` 이름, 실제 클래스 디스크립터, SQL 표현식이 될 수 있습니다. `relation()` 이름이나 클래스 디스크립터만 사용하는 이전 방식도 동작합니다. 여러 예제가 있는 ORM 튜토리얼을 참고하세요.
- **테이블과 매퍼 간의 추상화가 필요하지 않은(그리고 선호하지도 않는) 애플리케이션에는 Declarative를 권장합니다** - `Table`, `mapper()`, 사용자 정의 클래스 객체의 표현을 하나로 결합하는 데 사용하는 [/docs/05/reference/ext/declarative.html Declarative] 모듈은 애플리케이션 구성을 단순화하고, “클래스당 매퍼 하나” 패턴을 보장하며, 개별 `mapper()` 호출에서 사용할 수 있는 전체 구성 범위를 허용하므로 적극 권장합니다. 별도로 `mapper()`와 `Table`을 사용하는 방식은 이제 “고전적 SQLAlchemy 사용법”이라고 하며, 물론 declarative와 자유롭게 섞어 쓸 수 있습니다.
- 클래스에서 **.c. 어트리뷰트가 제거되었습니다**(즉 `MyClass.c.somecolumn`). 0.4에서와 같이 클래스 수준 프로퍼티를 쿼리 요소로 사용할 수 있습니다. 즉 `Class.c.propname`은 이제 `Class.propname`으로 대체되며, `c` 어트리뷰트는 `Table` 객체에 계속 남아 테이블에 있는 `Column` 객체의 네임스페이스를 나타냅니다.

  매핑된 클래스의 Table을 얻으려면(이미 보관해 두지 않은 경우):

  ```python
  table = class_mapper(someclass).mapped_table
  ```

  열을 순회합니다:

  ```python
  for col in table.c:
      print(col)
  ```

  특정 열을 사용합니다:

  ```python
  table.c.somecolumn
  ```

  클래스에 바인딩된 디스크립터는 전체 Column 연산자와 함께 `has()`, `any()`, `contains()` 등 문서화된 관계 지향 연산자를 지원합니다.

  `.c.`를 완전히 제거한 이유는 0.5에서 클래스에 바인딩된 디스크립터가 일반 `Column` 객체와 비교하여 잠재적으로 다른 의미와 클래스 매핑에 관한 정보를 담고 있으며, 둘 중 하나를 특정하여 사용하려는 사용 사례가 있기 때문입니다. 일반적으로 클래스에 바인딩된 디스크립터를 사용하면 매핑/다형성을 인식하는 일련의 변환이 호출되지만, 테이블에 바인딩된 열을 사용하면 그렇지 않습니다. 0.4에서는 이 변환이 모든 표현식에 일괄 적용되었지만, 0.5는 열과 매핑된 디스크립터를 완전히 구별하여 후자에만 변환을 적용합니다. 따라서 많은 경우, 특히 조인 테이블 상속 구성을 다루거나 `query(<columns>)`를 사용할 때 `Class.propname`과 `table.c.colname`은 서로 바꿔 쓸 수 없습니다.

  예를 들어 `session.query(users.c.id, users.c.name)`은 `session.query(User.id, User.name)`과 다릅니다. 후자의 경우 `Query`는 사용 중인 매퍼를 인식하므로 `query.join(<propname>)`, `query.with_parent()` 등 매퍼별 추가 연산을 사용할 수 있지만, 전자의 경우에는 사용할 수 없습니다. 또한 다형성 상속 시나리오에서 클래스에 바인딩된 디스크립터는 사용 중인 다형성 selectable에 있는 열을 참조하며, 이는 반드시 디스크립터에 직접 대응하는 테이블 열은 아닙니다. 예를 들어 각 테이블의 `person_id` 열을 따라 `person` 테이블과 조인 테이블 상속으로 연결된 클래스 집합은 모두 `Class.person_id` 어트리뷰트가 자신의 서브클래스 테이블이 아니라 `person`의 `person_id` 열에 매핑됩니다. 버전 0.4는 이 동작을 테이블에 바인딩된 `Column` 객체에 자동으로 매핑했습니다. 0.5에서는 이 자동 변환이 제거되었으므로, 실제로 테이블에 바인딩된 열을 다형성 쿼리에서 발생하는 변환을 재정의하는 수단으로 사용*할 수 있습니다*. 이로써 `Query`는 조인 테이블 또는 구체 테이블 상속 구성에서 최적화된 select와 이식 가능한 서브쿼리 등을 생성할 수 있습니다.
- **이제 Session이 트랜잭션과 자동으로 동기화됩니다.** 이제 Session은 기본적으로 autoflush와 autoexpire를 포함하여 트랜잭션과 자동으로 동기화됩니다. `autocommit` 옵션으로 비활성화하지 않는 한 트랜잭션이 항상 존재합니다. 세 플래그를 모두 기본값으로 설정하면 Session은 롤백 후 문제없이 복구되며 세션에 오래된 데이터가 들어오기가 매우 어렵습니다. 자세한 내용은 새 Session 문서를 참고하세요.
- **암시적 Order By가 제거되었습니다**. SA의 “암시적 정렬” 동작에 의존하는 ORM 사용자에게 영향을 줍니다. 이는 `order_by()`가 없는 모든 Query 객체가 기본 매핑 테이블의 “id” 또는 “oid” 열로 ORDER BY하고, 모든 지연/즉시 로딩 컬렉션이 비슷한 정렬을 적용하는 동작이었습니다. 0.5에서는 자동 정렬을 (원하는 경우) `mapper()`와 `relation()` 객체에 명시적으로 구성하거나, 그렇지 않으면 `Query`를 사용할 때 구성해야 합니다.

  0.4 매핑을 0.5로 변환하면서 정렬 동작을 0.4 이전과 아주 비슷하게 하려면 `mapper()`와 `relation()`의 `order_by` 설정을 사용하세요:

  ```python
  mapper(
      User,
      users,
      properties={"addresses": relation(Address, order_by=addresses.c.id)},
      order_by=users.c.id,
  )
  ```

  backref에 정렬을 설정하려면 `backref()` 함수를 사용하세요:

  ```python
  "keywords": relation(
      Keyword,
      secondary=item_keywords,
      order_by=keywords.c.name,
      backref=backref("items", order_by=items.c.id),
  )
  ```

  declarative를 사용하나요? 새로운 `order_by` 요구 사항에 도움이 되도록, 이제 `order_by`와 관련 인수를 나중에 파이썬에서 평가되는 문자열로 설정할 수 있습니다(일반 매퍼가 아니라 declarative에서**만** 동작합니다):

  ```python
  class MyClass(MyDeclarativeBase):
      ...
      "addresses": relation("Address", order_by="Address.id")
  ```

  리스트 기반 항목 컬렉션을 로드하는 `relation()s`에는 `order_by`를 설정하는 것이 일반적으로 좋습니다. 그 정렬은 다른 방법으로 영향을 줄 수 없기 때문입니다. 그 외에는 `Query.order_by()`를 사용하여 로드되는 기본 엔티티의 정렬을 제어하는 것이 가장 좋은 방식입니다.
- **이제 Session은 autoflush=True/autoexpire=True/autocommit=False입니다.** - 설정하려면 인수 없이 `sessionmaker()`를 호출하기만 하면 됩니다. `transactional=True`라는 이름은 이제 `autocommit=False`입니다. 플러시는 각 쿼리를 실행할 때(`autoflush=False`로 비활성화), 각 `commit()` 안에서(항상 그래 왔듯이), 각 `begin_nested()` 전에(따라서 SAVEPOINT로 롤백하는 것이 의미가 있음) 일어납니다. 모든 객체는 각 `commit()` 후와 각 `rollback()` 후에 만료됩니다. 롤백 후 대기 중인 객체는 제거되고, 삭제된 객체는 영속 상태로 돌아갑니다. 이 기본값들은 함께 아주 잘 동작하며, `clear()`(이 또한 `expunge_all()`로 이름이 변경됨) 같은 이전 기법은 정말로 더 이상 필요하지 않습니다.

  추신: 이제 `rollback()` 후에 세션을 재사용할 수 있습니다. 스칼라와 컬렉션 어트리뷰트의 변경, 추가, 삭제가 모두 롤백됩니다.
- **session.add()가 session.save(), session.update(), session.save_or_update()를 대체합니다.** - `session.add(someitem)`과 `session.add_all([list of items])` 메서드가 `save()`, `update()`, `save_or_update()`를 대체합니다. 이 메서드들은 0.5 전체에 걸쳐 사용 중단 상태로 유지됩니다.
- **backref 구성이 덜 장황해졌습니다.** - 이제 `backref()` 함수는 `primaryjoin`과 `secondaryjoin` 인수가 명시적으로 지정되지 않으면 정방향 `relation()`의 것을 사용합니다. 더 이상 양쪽 방향에 `primaryjoin`/`secondaryjoin`을 따로 지정할 필요가 없습니다.
- **단순화된 다형성 옵션.** - ORM의 “다형성 로드” 동작이 단순해졌습니다. 0.4에서는 mapper()에 `polymorphic_fetch`라는 인수가 있어 `select`나 `deferred`로 구성할 수 있었습니다. 이 옵션은 제거되었습니다. 이제 매퍼는 SELECT 문에 없던 열을 단순히 지연시킵니다. 실제로 사용되는 SELECT 문은 `with_polymorphic` 매퍼 인수(0.4에도 있으며 `select_table`을 대체함)와 `Query`의 `with_polymorphic()` 메서드(역시 0.4에 있음)로 제어합니다.

  상속하는 클래스의 지연된 로딩에 대한 개선 사항으로, 이제 매퍼는 모든 경우에 “최적화된” 버전의 SELECT 문을 생성합니다. 즉 클래스 B가 A를 상속하고 클래스 B에만 있는 여러 어트리뷰트가 만료되었다면, 새로 고침 연산은 SELECT 문에 B의 테이블만 포함하고 A에 JOIN하지 않습니다.
- `Session`의 `execute()` 메서드는 일반 문자열을 `text()` 구성 요소로 변환하므로, `text()`를 명시적으로 호출하지 않아도 모든 바인드 매개변수를 “:bindname”으로 지정할 수 있습니다. 여기서 “원시” SQL이 필요하면 `session.connection().execute("raw text")`를 사용하세요.
- `session.Query().iterate_instances()`의 이름이 간단히 `instances()`로 변경되었습니다. 이터레이터 대신 리스트를 반환하던 이전 `instances()` 메서드는 더 이상 존재하지 않습니다. 그 동작에 의존하고 있었다면 `list(your_query.instances())`를 사용해야 합니다.

## ORM 확장하기

0.5에서는 ORM을 수정하고 확장하는 더 많은 방법을 마련하고 있습니다. 요약은 다음과 같습니다:

- **MapperExtension.** - 고전적인 확장 클래스이며 그대로 유지됩니다. 거의 필요하지 않을 메서드는 `create_instance()`와 `populate_instance()`입니다. 데이터베이스에서 로드될 때 객체의 초기화를 제어하려면 `reconstruct_instance()` 메서드를 사용하거나, 더 쉽게는 문서에 설명된 `@reconstructor` 데코레이터를 사용하세요.
- **SessionExtension.** - 세션 이벤트를 위한 사용하기 쉬운 확장 클래스입니다. 특히 `before_flush()`, `after_flush()`, `after_flush_postexec()` 메서드를 제공합니다. `before_flush()` 안에서는 세션의 플러시 계획을 자유롭게 수정할 수 있으므로 많은 경우 `MapperExtension.before_XXX`보다 이 사용법을 권장합니다. 이는 `MapperExtension` 안에서는 할 수 없는 일입니다.
- **AttributeExtension.** - 이 클래스는 이제 공개 API의 일부이며, 어트리뷰트 설정과 삭제 연산, 컬렉션 추가와 제거를 포함하여 어트리뷰트에 대한 사용자 영역 이벤트를 가로챌 수 있게 합니다. 설정하거나 추가할 값을 수정할 수도 있습니다. 문서에 설명된 `@validates` 데코레이터는 매핑된 어트리뷰트를 특정 클래스 메서드로 “유효성 검사”되는 것으로 표시하는 빠른 방법을 제공합니다.
- **어트리뷰트 계측 사용자 정의.** - SQLAlchemy의 어트리뷰트 계측을 완전히 대체하거나 경우에 따라 보강하려는 야심 찬 시도를 위한 API를 제공합니다. 이 API는 Trellis 툴킷을 위해 만들어졌지만 공개 API로 사용할 수 있습니다. 배포판의 `/examples/custom_attributes` 디렉터리에 몇 가지 예제가 있습니다.

## 스키마/타입

- **길이가 없는 String은 더 이상 TEXT를 생성하지 않고 VARCHAR를 생성합니다** - `String` 타입은 길이 없이 지정했을 때 더 이상 마법처럼 `Text` 타입으로 변환되지 않습니다. 길이 매개변수가 없는 `VARCHAR`를 내보내므로 CREATE TABLE을 실행할 때만 영향이 있으며, 이는 (전부는 아니지만) 많은 데이터베이스에서 유효하지 않습니다. TEXT(또는 CLOB, 즉 길이 제한이 없는 문자열) 열을 생성하려면 `Text` 타입을 사용하세요.
- **mutable=True인 PickleType()에는 __eq__() 메서드가 필요합니다** - `PickleType` 타입은 mutable=True일 때 값을 비교해야 합니다. `pickle.dumps()`를 비교하는 방법은 비효율적이고 신뢰할 수 없습니다. 들어오는 객체가 `__eq__()`를 구현하지 않고 `None`도 아니면 `dumps()` 비교를 사용하지만 경고가 발생합니다. 모든 딕셔너리, 리스트 등을 포함하여 `__eq__()`를 구현하는 타입은 `==`로 비교하며 이제 기본적으로 신뢰할 수 있습니다.
- **TypeEngine/TypeDecorator의 convert_bind_param()과 convert_result_value() 메서드가 제거되었습니다.** - 안타깝게도 O’Reilly 책은 이 메서드들이 0.3 이후 사용 중단되었는데도 문서화했습니다. `TypeEngine`을 서브클래싱하는 사용자 정의 타입에서는 바인드/결과 처리에 `bind_processor()`와 `result_processor()` 메서드를 사용해야 합니다. `TypeEngine`을 확장하든 `TypeDecorator`를 확장하든, 이전 0.3 방식을 사용하는 사용자 정의 타입은 다음 어댑터를 사용하여 새 방식으로 쉽게 바꿀 수 있습니다:

  ```python
  class AdaptOldConvertMethods(object):
      """A mixin which adapts 0.3-style convert_bind_param and
      convert_result_value methods

      """

      def bind_processor(self, dialect):
          def convert(value):
              return self.convert_bind_param(value, dialect)

          return convert

      def result_processor(self, dialect):
          def convert(value):
              return self.convert_result_value(value, dialect)

          return convert

      def convert_result_value(self, value, dialect):
          return value

      def convert_bind_param(self, value, dialect):
          return value
  ```

  위의 믹스인을 사용하려면:

  ```python
  class MyType(AdaptOldConvertMethods, TypeEngine): ...
  ```
- 이제 `Column`과 `Table`의 `quote` 플래그 및 `Table`의 `quote_schema` 플래그가 따옴표 처리를 긍정과 부정 양쪽으로 제어합니다. 기본값은 `None`으로, 일반적인 따옴표 처리 규칙을 적용한다는 뜻입니다. `True`이면 따옴표 처리를 강제로 켭니다. `False`이면 강제로 끕니다.
- 이제 열 `DEFAULT` 값 DDL을 `Column(..., server_default='val')`로 더 편리하게 지정할 수 있으며, `Column(..., PassiveDefault('val'))`은 사용 중단됩니다. `default=`는 이제 오직 파이썬에서 시작되는 기본값에만 사용하며 server_default와 공존할 수 있습니다. 새로운 `server_default=FetchedValue()`는 열이 외부 트리거의 영향을 받는 것으로 표시하는 `PassiveDefault('')` 관용구를 대체하며, DDL에 부작용이 없습니다.
- 이제 SQLite의 `DateTime`, `Time`, `Date` 타입은 바인드 매개변수 입력으로 **문자열이 아닌 datetime 객체만 받습니다**. 문자열을 받고 결과를 (원하는 형식으로부터) 날짜 객체로 반환하는 자신만의 “하이브리드” 타입을 만들려면 `String`을 기반으로 하는 `TypeDecorator`를 만드세요. 문자열 기반 날짜만 필요하다면 그냥 `String`을 사용하세요.
- 또한 이제 SQLite와 함께 사용할 때 `DateTime`과 `Time` 타입은 파이썬 `datetime.datetime` 객체의 “microseconds” 필드를 `str(datetime)`과 같은 방식으로, 즉 마이크로초의 개수가 아니라 소수 초로 나타냅니다. 다음과 같습니다:

  ```python
  dt = datetime.datetime(2008, 6, 27, 12, 0, 0, 125)  # 125 usec

  # old way
  "2008-06-27 12:00:00.125"

  # new way
  "2008-06-27 12:00:00.000125"
  ```

  따라서 기존 SQLite 파일 기반 데이터베이스를 0.4와 0.5에 걸쳐 사용하려면, datetime 열을 새 형식으로 저장하도록 업그레이드하거나(참고: 테스트해 보세요. 맞다고 꽤 확신합니다):

  ```sql
  UPDATE mytable SET somedatecol =
    substr(somedatecol, 0, 19) || '.' || substr((substr(somedatecol, 21, -1) / 1000000), 3, -1);
  ```

  또는 다음과 같이 “레거시” 모드를 활성화해야 합니다:

  ```python
  from sqlalchemy.databases.sqlite import DateTimeMixin

  DateTimeMixin.__legacy_microseconds__ = True
  ```

## 연결 풀이 더 이상 기본적으로 스레드 로컬이 아님

0.4에는 “pool_threadlocal=True”라는 바람직하지 않은 기본 설정이 있어, 예를 들어 단일 스레드 안에서 여러 Session을 사용할 때 뜻밖의 동작이 발생했습니다. 0.5에서는 이 플래그가 꺼져 있습니다. 0.4의 동작을 다시 활성화하려면 `create_engine()`에 `pool_threadlocal=True`를 지정하거나, `strategy="threadlocal"`로 “threadlocal” 전략을 사용하세요.

## *args를 받음, *args를 더 이상 받지 않음

`method(\*args)`와 `method([args])`에 관한 정책은 다음과 같습니다. 메서드가 고정된 구조를 나타내는 가변 길이 항목 집합을 받으면 `\*args`를 받습니다. 메서드가 데이터에 의해 결정되는 가변 길이 항목 집합을 받으면 `[args]`를 받습니다.

- 이제 여러 Query.options() 함수 `eagerload()`, `eagerload_all()`, `lazyload()`, `contains_eager()`, `defer()`, `undefer()`는 모두 가변 길이 `\*keys`를 인수로 받으므로 디스크립터로 경로를 구성할 수 있습니다. 즉:

  ```python
  query.options(eagerload_all(User.orders, Order.items, Item.keywords))
  ```

  하위 호환성을 위해 단일 배열 인수도 여전히 받습니다.
- 마찬가지로 `Query.join()`과 `Query.outerjoin()` 메서드는 가변 길이 *args를 받으며, 하위 호환성을 위해 단일 배열도 받습니다:

  ```python
  query.join("orders", "items")
  query.join(User.orders, Order.items)
  ```
- 이제 열 등의 `in_()` 메서드는 리스트 인수만 받습니다. 더 이상 `\*args`를 받지 않습니다.

## 제거됨

- **entity_name** - 이 기능은 항상 문제가 많았고 거의 사용되지 않았습니다. 0.5에서 더 깊이 구체화된 사용 사례로 `entity_name`의 추가 문제가 드러나 제거하게 되었습니다. 단일 클래스에 서로 다른 매핑이 필요하면 클래스를 별도의 서브클래스로 나누어 따로 매핑하세요. 예제는 [wiki:UsageRecipes/EntityName]에 있습니다. 근거에 대한 자세한 내용은 https://groups.google.c om/group/sqlalchemy/browse_thread/thread/9e23a0641a88b96d? hl=en 에 설명되어 있습니다.
- **get()/load() 정리**

  `load()` 메서드가 제거되었습니다. 이 기능은 다소 임의적이었고 기본적으로 Hibernate에서 복사한 것인데, 거기서도 특별히 의미 있는 메서드는 아닙니다.

  동등한 기능을 얻으려면:

  ```python
  x = session.query(SomeClass).populate_existing().get(7)
  ```

  `Session.get(cls, id)`와 `Session.load(cls, id)`가 제거되었습니다. `Session.get()`은 `session.query(cls).get(id)`와 중복됩니다.

  `MapperExtension.get()`도 제거되었습니다(`MapperExtension.load()`도 마찬가지). `Query.get()`의 기능을 재정의하려면 서브클래스를 사용하세요:

  ```python
  class MyQuery(Query):
      def get(self, ident): ...

  session = sessionmaker(query_cls=MyQuery)()

  ad1 = session.query(Address).get(1)
  ```
- `sqlalchemy.orm.relation()`

  사용 중단된 다음 키워드 인수가 제거되었습니다:

  foreignkey, association, private, attributeext, is_backref

  특히 `attributeext`는 `extension`으로 대체되었습니다. `AttributeExtension` 클래스는 이제 공개 API에 있습니다.
- `session.Query()`

  사용 중단된 다음 함수가 제거되었습니다:

  list, scalar, count_by, select_whereclause, get_by,
  select_by, join_by, selectfirst, selectone, select,
  execute, select_statement, select_text, join_to, join_via,
  selectfirst_by, selectone_by, apply_max, apply_min,
  apply_avg, apply_sum

  또한 `join()`, `outerjoin()`, `add_entity()`, `add_column()`의 `id` 키워드 인수가 제거되었습니다. `Query`에서 결과 열에 대한 테이블 별칭을 대상으로 지정하려면 `aliased` 구성 요소를 사용하세요:

  ```python
  from sqlalchemy.orm import aliased

  address_alias = aliased(Address)
  print(session.query(User, address_alias).join((address_alias, User.addresses)).all())
  ```
- `sqlalchemy.orm.Mapper`

  - instances()
  - get_session() - 이 메서드는 눈에 잘 띄지 않았지만, `scoped_session()`이나 이전의 `SessionContextExt` 같은 확장을 사용할 때 부모 객체가 완전히 분리되었더라도 지연 로드를 특정 세션과 연관시키는 효과가 있었습니다. 이 동작에 의존하던 일부 애플리케이션은 더 이상 예상대로 동작하지 않을 수 있습니다. 그러나 여기서 더 나은 프로그래밍 방식은, 어트리뷰트에서 데이터베이스에 접근해야 한다면 객체가 항상 세션 안에 있도록 하는 것입니다.
- `mapper(MyClass, mytable)`

  매핑된 클래스에 더 이상 “c” 클래스 어트리뷰트가 계측되지 않습니다. 예: `MyClass.c`
- `sqlalchemy.orm.collections`

  prepare_instrumentation에 대한 _prepare_instrumentation 별칭이 제거되었습니다.
- `sqlalchemy.orm`

  `EXT_CONTINUE`의 별칭 `EXT_PASS`를 제거했습니다.
- `sqlalchemy.engine`

  `DefaultDialect.preexecute_sequences`에서 `.preexecute_pk_sequences`로의 별칭이 제거되었습니다.

  사용 중단된 engine_descriptors() 함수가 제거되었습니다.
- `sqlalchemy.ext.activemapper`

  모듈이 제거되었습니다.
- `sqlalchemy.ext.assignmapper`

  모듈이 제거되었습니다.
- `sqlalchemy.ext.associationproxy`

  프록시의 `.append(item, \**kw)`에서 키워드 인수를 그대로 전달하던 기능이 제거되어 이제 간단히 `.append(item)`입니다
- `sqlalchemy.ext.selectresults`,
  `sqlalchemy.mods.selectresults`

  모듈들이 제거되었습니다.
- `sqlalchemy.ext.declarative`

  `declared_synonym()`이 제거되었습니다.
- `sqlalchemy.ext.sessioncontext`

  모듈이 제거되었습니다.
- `sqlalchemy.log`

  `sqlalchemy.exc.SADeprecationWarning`에 대한 `SADeprecationWarning` 별칭이 제거되었습니다.
- `sqlalchemy.exc`

  `exc.AssertionError`가 제거되었으며 사용하던 곳은 같은 이름의 파이썬 내장 예외로 대체되었습니다.
- `sqlalchemy.databases.mysql`

  사용 중단된 `get_version_info` 방언 메서드가 제거되었습니다.

## 이름 변경 또는 이동됨

- `sqlalchemy.exceptions`는 이제 `sqlalchemy.exc`입니다

  이 모듈은 0.6까지 여전히 이전 이름으로 임포트할 수 있습니다.
- `FlushError`, `ConcurrentModificationError`,
  `UnmappedColumnError` -> sqlalchemy.orm.exc

  이 예외들은 orm 패키지로 이동했습니다. 0.6까지는 호환성을 위해 ‘sqlalchemy.orm’을 임포트하면 sqlalchemy.exc에 별칭이 설치됩니다.
- `sqlalchemy.logging` -> `sqlalchemy.log`

  이 내부 모듈의 이름이 변경되었습니다. 임포트를 스캔하는 py2app 및 비슷한 도구로 SA를 패키징할 때 더 이상 특별히 처리할 필요가 없습니다.
- `session.Query().iterate_instances()` ->
  `session.Query().instances()`.

## 사용 중단됨

- `Session.save()`, `Session.update()`,
  `Session.save_or_update()`

  셋 모두 `Session.add()`로 대체되었습니다
- `sqlalchemy.PassiveDefault`

  `Column(server_default=...)`를 사용하세요. 내부적으로 sqlalchemy.DefaultClause()로 변환됩니다.
- `session.Query().iterate_instances()`. 이름이 `instances()`로 변경되었습니다.
