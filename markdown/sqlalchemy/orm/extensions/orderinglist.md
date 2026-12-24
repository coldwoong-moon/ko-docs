<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/extensions/orderinglist.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 순서 리스트

담긴 요소의 인덱스/위치 정보를 관리하는 사용자 정의 리스트입니다.

**작성자:**
  Jason Kirtland

`orderinglist`는 순서가 있는 가변 관계를 위한 헬퍼입니다. [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")이 관리하는 컬렉션에 수행되는 리스트 연산을 가로채어, 리스트 위치의 변경을 대상 스칼라 어트리뷰트에 자동으로 동기화합니다.

예: 각 행이 관련 `bullet` 테이블의 0개 이상의 항목을 참조하는 `slide` 테이블이 있습니다. 슬라이드 안의 bullet은 `bullet` 테이블의 `position` 열 값에 따라 순서대로 표시됩니다. 메모리에서 항목의 순서가 바뀌면 새 정렬 순서를 반영하도록 `position` 어트리뷰트의 값을 업데이트해야 합니다:

```python
Base = declarative_base()

class Slide(Base):
    __tablename__ = "slide"

    id = Column(Integer, primary_key=True)
    name = Column(String)

    bullets = relationship("Bullet", order_by="Bullet.position")

class Bullet(Base):
    __tablename__ = "bullet"
    id = Column(Integer, primary_key=True)
    slide_id = Column(Integer, ForeignKey("slide.id"))
    position = Column(Integer)
    text = Column(String)
```

표준 관계 매핑은 각 `Slide`에 관련된 모든 `Bullet` 객체를 담는 리스트와 유사한 어트리뷰트를 만들지만, 순서 변경에 대한 대응은 자동으로 처리되지 않습니다. `Bullet`을 `Slide.bullets`에 추가하면 `Bullet.position` 어트리뷰트는 수동으로 할당할 때까지 설정되지 않은 상태로 남습니다. `Bullet`을 리스트 중간에 삽입하면 뒤따르는 `Bullet` 객체의 번호도 다시 매겨야 합니다.

[`OrderingList`](#sqlalchemy.ext.orderinglist.OrderingList "sqlalchemy.ext.orderinglist.OrderingList") 객체는 이 작업을 자동화하여 컬렉션에 있는 모든 `Bullet` 객체의 `position` 어트리뷰트를 관리합니다. [`ordering_list()`](#sqlalchemy.ext.orderinglist.ordering_list "sqlalchemy.ext.orderinglist.ordering_list") 팩토리를 사용하여 생성합니다:

```python
from sqlalchemy.ext.orderinglist import ordering_list

Base = declarative_base()

class Slide(Base):
    __tablename__ = "slide"

    id = Column(Integer, primary_key=True)
    name = Column(String)

    bullets = relationship(
        "Bullet",
        order_by="Bullet.position",
        collection_class=ordering_list("position"),
    )

class Bullet(Base):
    __tablename__ = "bullet"
    id = Column(Integer, primary_key=True)
    slide_id = Column(Integer, ForeignKey("slide.id"))
    position = Column(Integer)
    text = Column(String)
```

위 매핑을 사용하면 `Bullet.position` 어트리뷰트가 관리됩니다:

```python
s = Slide()
s.bullets.append(Bullet())
s.bullets.append(Bullet())
s.bullets[1].position
>>> 1
s.bullets.insert(1, Bullet())
s.bullets[2].position
>>> 2
```

[`OrderingList`](#sqlalchemy.ext.orderinglist.OrderingList "sqlalchemy.ext.orderinglist.OrderingList") 구성 요소는 데이터베이스에서의 초기 로드가 아니라 컬렉션의 **변경**에 대해서만 작동하며, 로드될 때 리스트가 정렬되어 있어야 합니다. 따라서 처음 로드될 때 순서가 올바르도록 대상 순서 어트리뷰트에 대해 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 `order_by`를 반드시 지정하세요.

경고

기본 키 열이나 고유 열이 정렬의 대상인 경우 [`OrderingList`](#sqlalchemy.ext.orderinglist.OrderingList "sqlalchemy.ext.orderinglist.OrderingList")는 제한된 기능만 제공합니다. 지원되지 않거나 문제가 있는 작업은 다음과 같습니다.

> - 두 항목이 값을 교환해야 하는 경우. 기본 키나 고유 제약 조건의 경우 이는 직접 지원되지 않습니다. 교환이 일어나는 동안 적어도 한 행을 먼저 일시적으로 제거하거나 세 번째 중립 값으로 변경해야 함을 뜻하기 때문입니다.
> - 새 항목을 위한 자리를 만들기 위해 항목을 삭제해야 하는 경우. SQLAlchemy의 작업 단위는 단일 플러시 안에서 모든 INSERT를 DELETE보다 먼저 수행합니다. 기본 키의 경우 이 제한의 영향을 줄이기 위해 같은 기본 키의 INSERT/DELETE를 UPDATE 문으로 바꾸지만, UNIQUE 열에는 이렇게 하지 않습니다. 향후 기능은 “INSERT 전에 DELETE” 동작을 가능하게 하여 이 제한을 완화할 예정이지만, 이 기능에는 이런 방식으로 처리할 열 집합에 대한 매퍼 수준의 명시적 구성이 필요합니다.

[`ordering_list()`](#sqlalchemy.ext.orderinglist.ordering_list "sqlalchemy.ext.orderinglist.ordering_list")는 관련 객체의 순서 어트리뷰트 이름을 인수로 받습니다. 기본적으로 [`ordering_list()`](#sqlalchemy.ext.orderinglist.ordering_list "sqlalchemy.ext.orderinglist.ordering_list")에서 객체 위치의 0부터 시작하는 정수 인덱스가 순서 어트리뷰트와 동기화됩니다. 인덱스 0은 위치 0을, 인덱스 1은 위치 1을 얻는 식입니다. 번호를 1이나 다른 정수부터 시작하려면 `count_from=1`을 제공하세요.

## API 레퍼런스

| 객체 이름 | 설명 |
| --- | --- |
| [count_from_0](#sqlalchemy.ext.orderinglist.count_from_0)(index, collection) | 번호 매기기 함수: 0부터 시작하는 연속 정수. |
| [count_from_1](#sqlalchemy.ext.orderinglist.count_from_1)(index, collection) | 번호 매기기 함수: 1부터 시작하는 연속 정수. |
| [count_from_n_factory](#sqlalchemy.ext.orderinglist.count_from_n_factory)(start) | 번호 매기기 함수: 임의의 시작값부터 시작하는 연속 정수. |
| [ordering_list](#sqlalchemy.ext.orderinglist.ordering_list)(attr[, count_from, ordering_func, reorder_on_append]) | 매퍼 정의에서 사용할 [`OrderingList`](#sqlalchemy.ext.orderinglist.OrderingList "sqlalchemy.ext.orderinglist.OrderingList") 팩토리를 준비합니다. |
| [OrderingList](#sqlalchemy.ext.orderinglist.OrderingList) | 자식의 위치 정보를 관리하는 사용자 정의 리스트입니다. |

***function* sqlalchemy.ext.orderinglist.ordering_list(*attr: str*, *count_from: int | None = None*, *ordering_func: Callable[[int, Sequence[_T]], object] | None = None*, *reorder_on_append: bool = False*) → Callable[[], [OrderingList](#sqlalchemy.ext.orderinglist.OrderingList "sqlalchemy.ext.orderinglist.OrderingList")[_T]]**
  매퍼 정의에서 사용할 [`OrderingList`](#sqlalchemy.ext.orderinglist.OrderingList "sqlalchemy.ext.orderinglist.OrderingList") 팩토리를 준비합니다.

  Mapper 관계의 `collection_class` 옵션 인수로 사용하기에 적합한 객체를 반환합니다. 예:

  ```python
  from sqlalchemy.ext.orderinglist import ordering_list

  class Slide(Base):
      __tablename__ = "slide"

      id = Column(Integer, primary_key=True)
      name = Column(String)

      bullets = relationship(
          "Bullet",
          order_by="Bullet.position",
          collection_class=ordering_list("position"),
      )
  ```

  **매개변수:**
    - **attr** – 순서 정보를 저장하고 가져오는 데 사용할 매핑된 어트리뷰트의 이름입니다
    - **count_from** – `count_from`부터 시작하는 정수 기반 순서를 설정합니다. 예를 들어 `ordering_list('pos', count_from=1)`은 SQL에서 1부터 시작하는 리스트를 만들고 값을 ‘pos’ 열에 저장합니다. `ordering_func`가 제공되면 무시됩니다.

  추가 인수는 [`OrderingList`](#sqlalchemy.ext.orderinglist.OrderingList "sqlalchemy.ext.orderinglist.OrderingList") 생성자에 전달됩니다.

***function* sqlalchemy.ext.orderinglist.count_from_0(*index: int*, *collection: object*) → int**
  번호 매기기 함수: 0부터 시작하는 연속 정수.

***function* sqlalchemy.ext.orderinglist.count_from_1(*index: int*, *collection: object*) → int**
  번호 매기기 함수: 1부터 시작하는 연속 정수.

***function* sqlalchemy.ext.orderinglist.count_from_n_factory(*start: int*) → Callable[[int, Sequence[Any]], object]**
  번호 매기기 함수: 임의의 시작값부터 시작하는 연속 정수.

***class* sqlalchemy.ext.orderinglist.OrderingList**
  *상속 원본*: `builtins.list`, `typing.Generic`

  자식의 위치 정보를 관리하는 사용자 정의 리스트입니다.

  [`OrderingList`](#sqlalchemy.ext.orderinglist.OrderingList "sqlalchemy.ext.orderinglist.OrderingList") 객체는 보통 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 함수와 함께 사용하는 [`ordering_list()`](#sqlalchemy.ext.orderinglist.ordering_list "sqlalchemy.ext.orderinglist.ordering_list") 팩토리 함수로 설정합니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.ext.orderinglist.OrderingList.__init__)() | 자식의 위치 정보를 관리하는 사용자 정의 리스트입니다. |
  | [append](#sqlalchemy.ext.orderinglist.OrderingList.append)() | 객체를 리스트의 끝에 추가합니다. |
  | [insert](#sqlalchemy.ext.orderinglist.OrderingList.insert)() | 인덱스 앞에 객체를 삽입합니다. |
  | [pop](#sqlalchemy.ext.orderinglist.OrderingList.pop)() | 인덱스(기본값은 마지막)에 있는 항목을 제거하고 반환합니다. |
  | [remove](#sqlalchemy.ext.orderinglist.OrderingList.remove)() | 값의 첫 번째 항목을 제거합니다. |
  | [reorder](#sqlalchemy.ext.orderinglist.OrderingList.reorder)() | 전체 컬렉션의 순서를 동기화합니다. |

  ***method* [`sqlalchemy.ext.orderinglist.OrderingList.`](#sqlalchemy.ext.orderinglist.OrderingList)__init__(*ordering_attr: str*, *ordering_func: Callable[[int, Sequence[_T]], object] | None = None*, *reorder_on_append: bool = False*)**
    자식의 위치 정보를 관리하는 사용자 정의 리스트입니다.

    `OrderingList`는 Python 리스트의 위치를 매핑된 객체의 위치 어트리뷰트와 동기화하는 `collection_class` 리스트 구현입니다.

    이 구현은 리스트가 올바른 순서로 시작하는 것에 의존하므로, 관계에 **반드시** `order_by`를 지정하세요.

    **매개변수:**
      - **ordering_attr** – 관계에서 객체의 순서를 저장하는 어트리뷰트의 이름입니다.
      - **ordering_func** –

        선택 사항입니다. Python 리스트의 위치를 `ordering_attr`에 저장할 값에 대응시키는 함수입니다. 반환되는 값은 보통 정수입니다(그러나 반드시 정수일 필요는 없습니다!).

        `ordering_func`는 리스트에 있는 요소의 인덱스와 리스트 자체라는 두 위치 매개변수로 호출됩니다.

        생략하면 어트리뷰트 값에 Python 리스트 인덱스가 사용됩니다. 이 모듈에는 미리 만들어진 두 가지 기본 번호 매기기 함수 `count_from_0`과 `count_from_1`이 제공됩니다. 간격을 둔 번호, 알파벳 번호, 피보나치 번호 같은 더 특이한 예는 단위 테스트를 참고하세요.
      - **reorder_on_append** –

        기본값은 False입니다. 기존 순서 값(None이 아닌 값)이 있는 객체를 추가할 때 `reorder_on_append`가 true가 아니면 그 값을 그대로 둡니다. 이는 예상하지 못한 다양한 위험한 데이터베이스 쓰기를 피하기 위한 최적화입니다.

        객체가 로드될 때 SQLAlchemy는 append()를 통해 인스턴스를 리스트에 추가합니다. 어떤 이유로 데이터베이스의 결과 집합이 순서에서 한 단계를 건너뛰면(가령 행 ‘1’이 없고 ‘2’, ‘3’, ‘4’를 얻으면), reorder_on_append=True는 항목의 번호를 즉시 ‘1’, ‘2’, ‘3’으로 다시 매깁니다. 변경을 수행하는 세션이 여러 개이고 그중 하나라도 지나가는 길에 이 컬렉션을 로드하면, 모든 세션이 커밋에서 번호를 “정리”하려고 시도하여 하나를 제외한 모두가 동시 수정 오류로 실패할 수 있습니다.

        이 값을 기본값 False로 두고, 이전에 순서가 매겨진 인스턴스로 `append()` 작업을 하거나 수동 SQL 작업 후 정리할 때 `reorder()`를 호출하는 것이 좋습니다.

  ***method* [`sqlalchemy.ext.orderinglist.OrderingList.`](#sqlalchemy.ext.orderinglist.OrderingList)append(*entity: _T*) → None**
    객체를 리스트의 끝에 추가합니다.

  ***method* [`sqlalchemy.ext.orderinglist.OrderingList.`](#sqlalchemy.ext.orderinglist.OrderingList)insert(*index: SupportsIndex*, *entity: _T*) → None**
    인덱스 앞에 객체를 삽입합니다.

  ***method* [`sqlalchemy.ext.orderinglist.OrderingList.`](#sqlalchemy.ext.orderinglist.OrderingList)pop(*index: SupportsIndex = -1*) → _T**
    인덱스(기본값은 마지막)에 있는 항목을 제거하고 반환합니다.

    리스트가 비어 있거나 인덱스가 범위를 벗어나면 IndexError를 발생시킵니다.

  ***method* [`sqlalchemy.ext.orderinglist.OrderingList.`](#sqlalchemy.ext.orderinglist.OrderingList)remove(*entity: _T*) → None**
    값의 첫 번째 항목을 제거합니다.

    값이 없으면 ValueError를 발생시킵니다.

  ***method* [`sqlalchemy.ext.orderinglist.OrderingList.`](#sqlalchemy.ext.orderinglist.OrderingList)reorder() → None**
    전체 컬렉션의 순서를 동기화합니다.

    리스트를 훑으며 각 객체에 정확한 순서 정보가 설정되어 있도록 합니다.
