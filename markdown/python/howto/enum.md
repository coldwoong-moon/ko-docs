<!-- 원문: https://docs.python.org/3.15/howto/enum.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# Enum HOWTO

[`Enum`](../library/enum.md#enum.Enum "enum.Enum")은 고유한 값에 연결된 기호 이름(symbolic name)의 집합입니다. 전역 변수와 비슷하지만, 더 유용한 [`repr()`](../builtins/functions.md#repr "repr"), 그룹화, 형 안전성 및 몇 가지 다른 기능을 제공합니다.

제한된 선택지의 값 중 하나를 가질 수 있는 변수가 있을 때 가장 유용합니다. 예를 들어, 요일이 있습니다:

```python
>>> from enum import Enum
>>> class Weekday(Enum):
...     MONDAY = 1
...     TUESDAY = 2
...     WEDNESDAY = 3
...     THURSDAY = 4
...     FRIDAY = 5
...     SATURDAY = 6
...     SUNDAY = 7
```

또는 RGB 기본 색상일 수도 있습니다:

```python
>>> from enum import Enum
>>> class Color(Enum):
...     RED = 1
...     GREEN = 2
...     BLUE = 3
```

보시다시피, [`Enum`](../library/enum.md#enum.Enum "enum.Enum")을 만드는 것은 `Enum` 자체를 상속하는 클래스를 작성하는 것만큼 간단합니다.

참고

Enum 멤버의 대소 문자

열거형은 상수를 나타내는 데 사용되므로, 그리고 믹스인 클래스의 메서드/어트리뷰트와 열거형 이름 사이의 이름 충돌 문제를 피하는 데 도움이 되도록, 멤버에 UPPER_CASE 이름을 사용할 것을 강력히 권장하며, 예제에서도 이 스타일을 사용합니다.

열거형의 특성에 따라 멤버의 값은 중요할 수도 있고 그렇지 않을 수도 있지만, 어느 쪽이든 그 값을 사용하여 해당 멤버를 얻을 수 있습니다:

```python
>>> Weekday(3)
<Weekday.WEDNESDAY: 3>
```

보시다시피, 멤버의 `repr()`은 열거형 이름, 멤버 이름 및 값을 보여줍니다. 멤버의 `str()`은 열거형 이름과 멤버 이름만 보여줍니다:

```python
>>> print(Weekday.THURSDAY)
Weekday.THURSDAY
```

열거형 멤버의 *형*은 그것이 속한 열거형입니다:

```python
>>> type(Weekday.MONDAY)
<enum 'Weekday'>
>>> isinstance(Weekday.FRIDAY, Weekday)
True
```

열거형 멤버에는 `name`만 포함하는 어트리뷰트가 있습니다:

```python
>>> print(Weekday.TUESDAY.name)
TUESDAY
```

마찬가지로, `value`에 대한 어트리뷰트도 있습니다:

```python
>>> Weekday.WEDNESDAY.value
3
```

열거형을 단순히 이름/값 쌍으로만 취급하는 많은 언어와 달리, 파이썬 Enum에는 동작을 추가할 수 있습니다. 예를 들어, [`datetime.date`](../library/datetime.md#datetime.date "datetime.date")에는 요일을 반환하는 두 개의 메서드 [`weekday()`](../library/datetime.md#datetime.date.weekday "datetime.date.weekday")와 [`isoweekday()`](../library/datetime.md#datetime.date.isoweekday "datetime.date.isoweekday")가 있습니다. 차이점은 하나는 0에서 6까지, 다른 하나는 1에서 7까지 센다는 것입니다. 이것을 직접 기억하는 대신, `Weekday` 열거형에 `date` 인스턴스에서 요일을 추출하여 일치하는 열거형 멤버를 반환하는 메서드를 추가할 수 있습니다:

```python
@classmethod
def from_date(cls, date):
    return cls(date.isoweekday())
```

완성된 `Weekday` 열거형은 이제 다음과 같습니다:

```python
>>> class Weekday(Enum):
...     MONDAY = 1
...     TUESDAY = 2
...     WEDNESDAY = 3
...     THURSDAY = 4
...     FRIDAY = 5
...     SATURDAY = 6
...     SUNDAY = 7
...     #
...     @classmethod
...     def from_date(cls, date):
...         return cls(date.isoweekday())
```

이제 오늘이 무슨 요일인지 알아낼 수 있습니다! 살펴보세요:

```python
>>> import datetime as dt
>>> Weekday.from_date(dt.date.today())
<Weekday.TUESDAY: 2>
```

물론, 다른 날에 이 글을 읽고 있다면 대신 그 날의 요일이 표시됩니다.

이 `Weekday` 열거형은 변수에 하루만 필요할 때는 훌륭하지만, 여러 날이 필요하면 어떨까요? 일주일 동안의 집안일을 그려 보는 함수를 작성하고 있는데, [`list`](../builtins/stdtypes.md#list "list")를 사용하고 싶지 않을 수 있습니다. 이때 다른 종류의 [`Enum`](../library/enum.md#enum.Enum "enum.Enum")을 사용할 수 있습니다:

```python
>>> from enum import Flag
>>> class Weekday(Flag):
...     MONDAY = 1
...     TUESDAY = 2
...     WEDNESDAY = 4
...     THURSDAY = 8
...     FRIDAY = 16
...     SATURDAY = 32
...     SUNDAY = 64
```

두 가지를 변경했습니다. [`Flag`](../library/enum.md#enum.Flag "enum.Flag")를 상속했고, 값은 모두 2의 거듭제곱입니다.

위의 원래 `Weekday` 열거형과 마찬가지로, 하나만 선택할 수 있습니다:

```python
>>> first_week_day = Weekday.MONDAY
>>> first_week_day
<Weekday.MONDAY: 1>
```

그러나 [`Flag`](../library/enum.md#enum.Flag "enum.Flag")는 여러 멤버를 단일 변수로 결합할 수 있게도 합니다:

```python
>>> weekend = Weekday.SATURDAY | Weekday.SUNDAY
>>> weekend
<Weekday.SATURDAY|SUNDAY: 96>
```

심지어 [`Flag`](../library/enum.md#enum.Flag "enum.Flag") 변수를 이터레이트 할 수도 있습니다:

```python
>>> for day in weekend:
...     print(day)
Weekday.SATURDAY
Weekday.SUNDAY
```

좋습니다, 이제 집안일을 몇 가지 설정해 봅시다:

```python
>>> chores_for_ethan = {
...     'feed the cat': Weekday.MONDAY | Weekday.WEDNESDAY | Weekday.FRIDAY,
...     'do the dishes': Weekday.TUESDAY | Weekday.THURSDAY,
...     'answer SO questions': Weekday.SATURDAY,
...     }
```

그리고 주어진 날의 집안일을 표시하는 함수입니다:

```python
>>> def show_chores(chores, day):
...     for chore, days in chores.items():
...         if day in days:
...             print(chore)
...
>>> show_chores(chores_for_ethan, Weekday.SATURDAY)
answer SO questions
```

멤버의 실제 값이 중요하지 않은 경우에는, 값에 [`auto()`](../library/enum.md#enum.auto "enum.auto")를 사용하여 수고를 덜 수 있습니다:

```python
>>> from enum import auto
>>> class Weekday(Flag):
...     MONDAY = auto()
...     TUESDAY = auto()
...     WEDNESDAY = auto()
...     THURSDAY = auto()
...     FRIDAY = auto()
...     SATURDAY = auto()
...     SUNDAY = auto()
...     WEEKEND = SATURDAY | SUNDAY
```

## 열거형 멤버와 그들의 어트리뷰트에 프로그래밍 방식으로 액세스하기

때로는 프로그래밍 방식으로 열거형의 멤버에 액세스하는 것이 유용합니다 (즉, 프로그램 작성 시간에 정확한 색상을 알 수 없어서 `Color.RED`를 쓸 수 없는 상황). `Enum`는 그런 액세스를 허용합니다:

```python
>>> Color(1)
<Color.RED: 1>
>>> Color(3)
<Color.BLUE: 3>
```

*이름(name)*으로 열거형 멤버에 액세스하려면, 항목 액세스를 사용하십시오:

```python
>>> Color['RED']
<Color.RED: 1>
>>> Color['GREEN']
<Color.GREEN: 2>
```

열거형 멤버가 있고 그것의 `name`이나 `value`가 필요하면:

```python
>>> member = Color.RED
>>> member.name
'RED'
>>> member.value
1
```

## 열거형 멤버와 값 중복하기

이름이 같은 열거형 멤버가 두 개 있는 것은 유효하지 않습니다:

```python
>>> class Shape(Enum):
...     SQUARE = 2
...     SQUARE = 3
...
Traceback (most recent call last):
...
TypeError: 'SQUARE' already defined as 2
```

그러나 열거형 멤버에는 다른 이름이 연결될 수 있습니다. 값이 같은 두 항목 `A`와 `B`가 주어지면 (그리고 `A`가 먼저 정의되면), `B`는 멤버 `A`의 별칭입니다. `A`의 값을 통한 조회는 멤버 `A`를 반환합니다. `A`의 이름을 통한 조회는 멤버 `A`를 반환합니다. `B`의 이름을 통한 조회도 멤버 `A`를 반환합니다:

```python
>>> class Shape(Enum):
...     SQUARE = 2
...     DIAMOND = 1
...     CIRCLE = 3
...     ALIAS_FOR_SQUARE = 2
...
>>> Shape.SQUARE
<Shape.SQUARE: 2>
>>> Shape.ALIAS_FOR_SQUARE
<Shape.SQUARE: 2>
>>> Shape(2)
<Shape.SQUARE: 2>
```

참고

이미 정의된 어트리뷰트(다른 멤버, 메서드 등)와 같은 이름의 멤버를 만들려고 하거나 멤버와 같은 이름의 어트리뷰트를 만들려는 시도는 허용되지 않습니다.

## 고유한 열거형 값 보장하기

기본적으로, 열거형은 여러 이름을 같은 값에 대한 별칭으로 허용합니다. 이 동작이 바람직하지 않을 때는, [`@unique`](../library/enum.md#enum.unique "enum.unique") 데코레이터를 사용할 수 있습니다:

```python
>>> from enum import Enum, unique
>>> @unique
... class Mistake(Enum):
...     ONE = 1
...     TWO = 2
...     THREE = 3
...     FOUR = 3
...
Traceback (most recent call last):
...
ValueError: duplicate values found in <enum 'Mistake'>: FOUR -> THREE
```

## 자동 값 사용하기

정확한 값이 중요하지 않으면, [`auto`](../library/enum.md#enum.auto "enum.auto")를 사용할 수 있습니다:

```python
>>> from enum import Enum, auto
>>> class Color(Enum):
...     RED = auto()
...     BLUE = auto()
...     GREEN = auto()
...
>>> [member.value for member in Color]
[1, 2, 3]
```

값은 [`_generate_next_value_()`](../library/enum.md#enum.Enum._generate_next_value_ "enum.Enum._generate_next_value_")가 선택하는데, 재정의할 수 있습니다:

```python
>>> class AutoName(Enum):
...     @staticmethod
...     def _generate_next_value_(name, start, count, last_values):
...         return name
...
>>> class Ordinal(AutoName):
...     NORTH = auto()
...     SOUTH = auto()
...     EAST = auto()
...     WEST = auto()
...
>>> [member.value for member in Ordinal]
['NORTH', 'SOUTH', 'EAST', 'WEST']
```

참고

[`_generate_next_value_()`](../library/enum.md#enum.Enum._generate_next_value_ "enum.Enum._generate_next_value_") 메서드는 어떤 멤버보다도 먼저 정의되어야 합니다.

## 이터레이션

열거형 멤버를 이터레이트 해도 별칭은 제공되지 않습니다:

```python
>>> list(Shape)
[<Shape.SQUARE: 2>, <Shape.DIAMOND: 1>, <Shape.CIRCLE: 3>]
>>> list(Weekday)
[<Weekday.MONDAY: 1>, <Weekday.TUESDAY: 2>, <Weekday.WEDNESDAY: 4>, <Weekday.THURSDAY: 8>, <Weekday.FRIDAY: 16>, <Weekday.SATURDAY: 32>, <Weekday.SUNDAY: 64>]
```

별칭 `Shape.ALIAS_FOR_SQUARE`와 `Weekday.WEEKEND`는 표시되지 않는다는 점에 유의하세요.

특수 어트리뷰트 `__members__`는 이름에서 멤버로의 읽기 전용 순서 있는 매핑입니다. 별칭을 포함하여, 열거형에 정의된 모든 이름을 포함합니다:

```python
>>> for name, member in Shape.__members__.items():
...     name, member
...
('SQUARE', <Shape.SQUARE: 2>)
('DIAMOND', <Shape.DIAMOND: 1>)
('CIRCLE', <Shape.CIRCLE: 3>)
('ALIAS_FOR_SQUARE', <Shape.SQUARE: 2>)
```

`__members__` 어트리뷰트는 열거형 멤버에 대한 프로그래밍 방식의 자세한 액세스에 사용할 수 있습니다. 예를 들어, 모든 별칭 찾기:

```python
>>> [name for name, member in Shape.__members__.items() if member.name != name]
['ALIAS_FOR_SQUARE']
```

참고

플래그의 별칭에는 `3`처럼 여러 플래그가 설정된 값과 아무 플래그도 설정되지 않은 값, 즉 `0`이 포함됩니다.

## 비교

열거형 멤버는 아이덴티티로 비교됩니다:

```python
>>> Color.RED is Color.RED
True
>>> Color.RED is Color.BLUE
False
>>> Color.RED is not Color.BLUE
True
```

열거형 값 사이의 순서 비교는 지원되지 *않습니다*. 열거형 멤버는 정수가 아닙니다 (그러나 아래의 [IntEnum](#intenum)을 참조하십시오):

```python
>>> Color.RED < Color.BLUE
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
TypeError: '<' not supported between instances of 'Color' and 'Color'
```

동등 비교는 정의됩니다:

```python
>>> Color.BLUE == Color.RED
False
>>> Color.BLUE != Color.RED
True
>>> Color.BLUE == Color.BLUE
True
```

열거형이 아닌 값과의 동등 비교는 항상 `False`를 반환합니다 (다시 말하지만, [`IntEnum`](../library/enum.md#enum.IntEnum "enum.IntEnum")은 다르게 동작하도록 명시적으로 설계되었습니다, 아래를 참조하세요):

```python
>>> Color.BLUE == 2
False
```

경고

모듈을 다시 로드할 수 있습니다. 다시 로드된 모듈에 열거형이 포함되어 있으면 열거형이 다시 만들어지며, 새 멤버는 원래 멤버와 동일하거나 같다고 비교되지 않을 수 있습니다.

## 열거형의 허용된 멤버와 어트리뷰트

위의 예제 대부분은 열거형 값에 정수를 사용합니다. 정수를 사용하는 것은 짧고 편리하지만 (그리고 [함수형 API](#functional-api)에서 기본으로 제공되지만), 엄격히 강제되지는 않습니다. 대다수의 사용 사례에서는 열거형의 실제 값이 무엇인지 신경 쓰지 않습니다. 하지만 값이 정말로 *중요하다면*, 열거형은 임의의 값을 가질 수 있습니다.

열거형은 파이썬 클래스이며, 평소와 같이 메서드와 특수 메서드를 가질 수 있습니다. 이런 열거형이 있다고 합시다:

```python
>>> class Mood(Enum):
...     FUNKY = 1
...     HAPPY = 3
...
...     def describe(self):
...         # self is the member here
...         return self.name, self.value
...
...     def __str__(self):
...         return 'my custom str! {0}'.format(self.value)
...
...     @classmethod
...     def favorite_mood(cls):
...         # cls here is the enumeration
...         return cls.HAPPY
...
```

그러면:

```python
>>> Mood.favorite_mood()
<Mood.HAPPY: 3>
>>> Mood.HAPPY.describe()
('HAPPY', 3)
>>> str(Mood.FUNKY)
'my custom str! 1'
```

허용되는 것에 대한 규칙은 다음과 같습니다. 단일 밑줄로 시작하고 끝나는 이름은 enum이 예약했으며 사용할 수 없습니다. 열거형 내에서 정의된 다른 모든 어트리뷰트는 이 열거형의 멤버가 되는데, 특수 메서드([`__str__()`](../reference/datamodel.md#object.__str__ "object.__str__"), [`__add__()`](../reference/datamodel.md#object.__add__ "object.__add__") 등), 디스크립터(메서드도 디스크립터입니다) 및 [`_ignore_`](../library/enum.md#enum.Enum._ignore_ "enum.Enum._ignore_")에 나열된 변수 이름은 예외입니다.

참고: 열거형이 [`__new__()`](../reference/datamodel.md#object.__new__ "object.__new__")나 [`__init__()`](../reference/datamodel.md#object.__init__ "object.__init__")을 (또는 둘 다) 정의하면, 열거형 멤버에 주어진 모든 값이 그 메서드들로 전달됩니다. 예는 [Planet](#planet)을 참조하세요.

참고

[`__new__()`](../reference/datamodel.md#object.__new__ "object.__new__") 메서드가 정의되면 Enum 멤버를 만드는 동안 사용됩니다. 그런 다음 Enum의 `__new__()`로 교체되는데, 이것은 클래스가 만들어진 후 기존 멤버를 조회하는 데 사용됩니다. 자세한 내용은 [__new__() 대 __init__()을 사용하는 경우](#new-vs-init)을 참조하세요.

## 제한된 Enum 서브 클래싱

새 [`Enum`](../library/enum.md#enum.Enum "enum.Enum") 클래스에는 하나의 베이스 열거형 클래스와 최대 하나의 구상 데이터형, 그리고 필요한 만큼의 [`object`](../builtins/functions.md#object "object") 기반 믹스인 클래스가 있어야 합니다. 이 베이스 클래스들의 순서는 다음과 같습니다:

```python
class EnumName([mix-in, ...,] [data-type,] base-enum):
    pass
```

또한, 열거형의 서브 클래싱은 열거형이 멤버를 정의하지 않았을 때만 허용됩니다. 따라서 다음과 같은 것은 금지되어 있습니다:

```python
>>> class MoreColor(Color):
...     PINK = 17
...
Traceback (most recent call last):
...
TypeError: <enum 'MoreColor'> cannot extend <enum 'Color'>
```

그러나 이것은 허용됩니다:

```python
>>> class Foo(Enum):
...     def some_behavior(self):
...         pass
...
>>> class Bar(Foo):
...     HAPPY = 1
...     SAD = 2
...
```

멤버를 정의하는 열거형의 서브 클래싱을 허용하면 형과 인스턴스의 중요한 불변성을 위반하게 됩니다. 반면에, 열거형 그룹 간에 공통적인 동작을 공유하도록 허락하는 것은 말이 됩니다. (예는 [OrderedEnum](#orderedenum)을 참조하십시오.)

## 데이터 클래스 지원

[`dataclass`](../library/dataclasses.md#dataclasses.dataclass "dataclasses.dataclass")를 상속할 때, [`__repr__()`](../library/enum.md#enum.Enum.__repr__ "enum.Enum.__repr__")은 상속된 클래스의 이름을 생략합니다. 예를 들어:

```python
>>> from dataclasses import dataclass, field
>>> @dataclass
... class CreatureDataMixin:
...     size: str
...     legs: int
...     tail: bool = field(repr=False, default=True)
...
>>> class Creature(CreatureDataMixin, Enum):
...     BEETLE = 'small', 6
...     DOG = 'medium', 4
...
>>> Creature.DOG
<Creature.DOG: size='medium', legs=4>
```

표준 [`repr()`](../builtins/functions.md#repr "repr")을 사용하려면 [`dataclass()`](../library/dataclasses.md#dataclasses.dataclass "dataclasses.dataclass") 인자 `repr=False`를 사용하세요.

버전 3.12에서 변경: 값 영역에 데이터 클래스의 이름은 표시되지 않고 데이터 클래스 필드만 표시됩니다.

참고

[`Enum`](../library/enum.md#enum.Enum "enum.Enum")과 그 서브 클래스에 [`@dataclass`](../library/dataclasses.md#dataclasses.dataclass "dataclasses.dataclass") 데코레이터를 추가하는 것은 지원되지 않습니다. 에러가 발생하지는 않지만, 멤버들이 서로 같아지는 등 실행 시간에 매우 이상한 결과를 낳습니다:

```python
>>> @dataclass               # don't do this: it does not make any sense
... class Color(Enum):
...    RED = 1
...    BLUE = 2
...
>>> Color.RED is Color.BLUE
False
>>> Color.RED == Color.BLUE  # problem is here: they should not be equal
True
```

## 피클링

열거형은 피클링 되거나 역 피클링 될 수 있습니다:

```python
>>> from test.test_enum import Fruit
>>> from pickle import dumps, loads
>>> Fruit.TOMATO is loads(dumps(Fruit.TOMATO))
True
```

피클링에 대한 일반적인 제한 사항이 적용됩니다: 역 피클링은 열거형을 모듈에서 임포트 할 수 있어야 하므로, 피클 가능한 열거형은 모듈의 최상위 수준에서 정의해야 합니다.

참고

피클 프로토콜 버전 4를 사용하면 다른 클래스에 중첩된 열거형을 쉽게 피클 할 수 있습니다.

열거형 클래스에서 [`__reduce_ex__()`](../library/pickle.md#object.__reduce_ex__ "object.__reduce_ex__")를 정의하여 열거형 멤버가 피클/역 피클 되는 방식을 수정할 수 있습니다. 기본 방법은 값에 의한 것이지만, 값이 복잡한 열거형은 이름에 의한 방법을 사용하고 싶을 수 있습니다:

```python
>>> import enum
>>> class MyEnum(enum.Enum):
...     __reduce_ex__ = enum.pickle_by_enum_name
```

참고

이름이 없는 별칭은 역 피클 되지 않으므로, 플래그에 이름에 의한 방법을 사용하는 것은 권장되지 않습니다.

## 함수형 API

[`Enum`](../library/enum.md#enum.Enum "enum.Enum") 클래스는 다음과 같은 함수형 API를 제공하는 콜러블입니다:

```python
>>> Animal = Enum('Animal', 'ANT BEE CAT DOG')
>>> Animal
<enum 'Animal'>
>>> Animal.ANT
<Animal.ANT: 1>
>>> list(Animal)
[<Animal.ANT: 1>, <Animal.BEE: 2>, <Animal.CAT: 3>, <Animal.DOG: 4>]
```

이 API의 의미는 [`namedtuple`](../library/collections.md#collections.namedtuple "collections.namedtuple")과 유사합니다. [`Enum`](../library/enum.md#enum.Enum "enum.Enum") 호출의 첫 번째 인자는 열거형의 이름입니다.

두 번째 인자는 열거형 멤버 이름의 *소스*입니다. 공백으로 구분된 이름의 문자열, 이름의 시퀀스, 키/값 쌍인 2-튜플의 시퀀스 또는 이름에서 값으로의 매핑(예를 들어, 딕셔너리)일 수 있습니다. 마지막 두 옵션은 열거형에 임의의 값을 대입할 수 있게 합니다. 다른 것들은 1부터 시작하여 증가하는 정수를 자동 대입합니다 (다른 시작 값을 지정하려면 `start` 매개변수를 사용하세요). [`Enum`](../library/enum.md#enum.Enum "enum.Enum")에서 파생된 새 클래스가 반환됩니다. 즉, 위의 `Animal`에 대한 대입은 다음과 동등합니다:

```python
>>> class Animal(Enum):
...     ANT = 1
...     BEE = 2
...     CAT = 3
...     DOG = 4
...
```

시작 숫자의 기본값이 `0`이 아니라 `1`인 이유는 `0`이 불리언 의미로 `False`이지만, 기본적으로 열거형 멤버는 모두 `True`로 평가되기 때문입니다.

함수형 API로 만든 열거형을 피클 하는 것은 까다로울 수 있는데, 열거형이 어떤 모듈에서 만들어지고 있는지 알아내기 위해 프레임 스택 구현 세부 사항이 사용되기 때문입니다 (예를 들어 별도의 모듈에 있는 유틸리티 함수를 사용하면 실패하고, IronPython이나 Jython에서도 동작하지 않을 수 있습니다). 해결책은 다음과 같이 모듈 이름을 명시적으로 지정하는 것입니다:

```python
>>> Animal = Enum('Animal', 'ANT BEE CAT DOG', module=__name__)
```

경고

`module`이 제공되지 않고, Enum이 모듈을 판단할 수 없으면, 새 Enum 멤버는 역 피클 되지 않을 것입니다; 에러를 소스에 더 가깝게 유지하기 위해, 피클링이 비활성화됩니다.

새로운 피클 프로토콜 4도, 일부 상황에서는, pickle이 클래스를 찾을 수 있는 위치로 [`__qualname__`](../reference/datamodel.md#type.__qualname__ "type.__qualname__")이 설정되는 것에 의존합니다. 예를 들어, 클래스가 전역 스코프의 클래스 SomeData에 제공되었다면:

```python
>>> Animal = Enum('Animal', 'ANT BEE CAT DOG', qualname='SomeData.Animal')
```

완전한 서명은 다음과 같습니다:

```python
Enum(
    value='NewEnumName',
    names=<...>,
    *,
    module='...',
    qualname='...',
    type=<mixed-in class>,
    start=1,
    )
```

- *value*: 새 열거형 클래스가 자신의 이름으로 기록할 것.
- *names*: 열거형 멤버. 공백이나 쉼표로 구분된 문자열일 수 있습니다 (달리 지정하지 않는 한 값은 1에서 시작합니다):

  ```python
  'RED GREEN BLUE' | 'RED,GREEN,BLUE' | 'RED, GREEN, BLUE'
  ```

  또는 이름의 이터레이터:

  ```python
  ['RED', 'GREEN', 'BLUE']
  ```

  또는 (이름, 값) 쌍의 이터레이터:

  ```python
  [('CYAN', 4), ('MAGENTA', 5), ('YELLOW', 6)]
  ```

  또는 매핑:

  ```python
  {'CHARTREUSE': 7, 'SEA_GREEN': 11, 'ROSEMARY': 42}
  ```
- *module*: 새 열거형 클래스를 찾을 수 있는 모듈의 이름.
- *qualname*: 모듈에서 새 열거형 클래스를 찾을 수 있는 위치.
- *type*: 새 열거형 클래스에 혼합할 형.
- *start*: 이름만 전달된 경우 세기 시작할 숫자.

버전 3.5에서 변경: *start* 매개 변수가 추가되었습니다.

## 파생된 열거형

### IntEnum

제공되는 첫 번째 [`Enum`](../library/enum.md#enum.Enum "enum.Enum")의 변형은 [`int`](../builtins/functions.md#int "int")의 서브 클래스이기도 합니다. [`IntEnum`](../library/enum.md#enum.IntEnum "enum.IntEnum")의 멤버는 정수와 비교할 수 있습니다; 확장하여, 다른 정수 열거형도 서로 비교할 수 있습니다:

```python
>>> from enum import IntEnum
>>> class Shape(IntEnum):
...     CIRCLE = 1
...     SQUARE = 2
...
>>> class Request(IntEnum):
...     POST = 1
...     GET = 2
...
>>> Shape == 1
False
>>> Shape.CIRCLE == 1
True
>>> Shape.CIRCLE == Request.POST
True
```

그러나, 여전히 표준 [`Enum`](../library/enum.md#enum.Enum "enum.Enum") 열거형과 비교할 수는 없습니다:

```python
>>> class Shape(IntEnum):
...     CIRCLE = 1
...     SQUARE = 2
...
>>> class Color(Enum):
...     RED = 1
...     GREEN = 2
...
>>> Shape.CIRCLE == Color.RED
False
```

[`IntEnum`](../library/enum.md#enum.IntEnum "enum.IntEnum") 값은 여러분이 기대하는 다른 방식으로 정수처럼 동작합니다:

```python
>>> int(Shape.CIRCLE)
1
>>> ['a', 'b', 'c'][Shape.CIRCLE]
'b'
>>> [i for i in range(Shape.SQUARE)]
[0, 1]
```

### StrEnum

제공되는 [`Enum`](../library/enum.md#enum.Enum "enum.Enum")의 두 번째 변형도 [`str`](../builtins/stdtypes.md#str "str")의 서브 클래스입니다. [`StrEnum`](../library/enum.md#enum.StrEnum "enum.StrEnum")의 멤버는 문자열과 비교할 수 있습니다. 더 나아가, 다른 형의 문자열 열거형도 서로 비교할 수 있습니다.

버전 3.11에 추가.

### IntFlag

제공되는 [`Enum`](../library/enum.md#enum.Enum "enum.Enum")의 다음 변형인 [`IntFlag`](../library/enum.md#enum.IntFlag "enum.IntFlag")도 [`int`](../builtins/functions.md#int "int")를 기반으로 합니다. 차이점은 `IntFlag` 멤버는 비트별 연산자(&, |, ^, ~)를 사용하여 결합할 수 있으며 결과도 가능하면 `IntFlag` 멤버라는 것입니다. [`IntEnum`](../library/enum.md#enum.IntEnum "enum.IntEnum")처럼, `IntFlag` 멤버도 정수이며 `int`가 사용되는 모든 곳에서 사용할 수 있습니다.

참고

[`IntFlag`](../library/enum.md#enum.IntFlag "enum.IntFlag") 멤버에 대한 비트별 연산 이외의 모든 연산은 `IntFlag` 멤버십을 잃게 합니다.

유효하지 않은 [`IntFlag`](../library/enum.md#enum.IntFlag "enum.IntFlag") 값을 만드는 비트별 연산은 `IntFlag` 멤버십을 잃게 합니다. 자세한 내용은 [`FlagBoundary`](../library/enum.md#enum.FlagBoundary "enum.FlagBoundary")를 참조하세요.

버전 3.6에 추가.

버전 3.11에서 변경.

[`IntFlag`](../library/enum.md#enum.IntFlag "enum.IntFlag") 클래스 예:

```python
>>> from enum import IntFlag
>>> class Perm(IntFlag):
...     R = 4
...     W = 2
...     X = 1
...
>>> Perm.R | Perm.W
<Perm.R|W: 6>
>>> Perm.R + Perm.W
6
>>> RW = Perm.R | Perm.W
>>> Perm.R in RW
True
```

조합의 이름을 지정할 수도 있습니다:

```python
>>> class Perm(IntFlag):
...     R = 4
...     W = 2
...     X = 1
...     RWX = 7
...
>>> Perm.RWX
<Perm.RWX: 7>
>>> ~Perm.RWX
<Perm: 0>
>>> Perm(7)
<Perm.RWX: 7>
```

참고

이름 붙은 조합은 별칭으로 간주됩니다. 별칭은 이터레이션 중에 나타나지 않지만, 값을 통한 조회에서 반환될 수 있습니다.

버전 3.11에서 변경.

[`IntFlag`](../library/enum.md#enum.IntFlag "enum.IntFlag")과 [`Enum`](../library/enum.md#enum.Enum "enum.Enum")의 또 다른 중요한 차이점은 아무런 플래그도 설정되지 않으면 (값이 0입니다) 불리언 평가가 [`False`](../builtins/constants.md#False "False")가 된다는 것입니다:

```python
>>> Perm.R & Perm.X
<Perm: 0>
>>> bool(Perm.R & Perm.X)
False
```

[`IntFlag`](../library/enum.md#enum.IntFlag "enum.IntFlag") 멤버는 [`int`](../builtins/functions.md#int "int")의 서브 클래스이기도 하므로 int와 결합할 수 있습니다 (하지만 `IntFlag` 멤버십을 잃을 수 있습니다):

```python
>>> Perm.X | 4
<Perm.R|X: 5>

>>> Perm.X + 8
9
```

참고

부정 연산자 `~`는 항상 양의 값을 갖는 [`IntFlag`](../library/enum.md#enum.IntFlag "enum.IntFlag") 멤버를 반환합니다:

```python
>>> (~Perm.X).value == (Perm.R|Perm.W).value == 6
True
```

[`IntFlag`](../library/enum.md#enum.IntFlag "enum.IntFlag") 멤버를 이터레이트 할 수도 있습니다:

```python
>>> list(RW)
[<Perm.R: 4>, <Perm.W: 2>]
```

버전 3.11에 추가.

### 플래그

마지막 변형은 [`Flag`](../library/enum.md#enum.Flag "enum.Flag")입니다. [`IntFlag`](../library/enum.md#enum.IntFlag "enum.IntFlag")와 마찬가지로, `Flag` 멤버는 비트 연산자(&, |, ^, ~)를 사용하여 결합할 수 있습니다. `IntFlag`와 달리, 다른 `Flag` 열거형이나 [`int`](../builtins/functions.md#int "int")와 결합하거나 비교할 수 없습니다. 값을 직접 지정할 수는 있지만, [`auto`](../library/enum.md#enum.auto "enum.auto")를 값으로 사용하고 `Flag`가 적절한 값을 선택하도록 하는 것이 좋습니다.

버전 3.6에 추가.

[`IntFlag`](../library/enum.md#enum.IntFlag "enum.IntFlag")와 마찬가지로, [`Flag`](../library/enum.md#enum.Flag "enum.Flag") 멤버의 조합이 아무런 플래그도 설정하지 않으면, 불리언 평가는 [`False`](../builtins/constants.md#False "False")입니다:

```python
>>> from enum import Flag, auto
>>> class Color(Flag):
...     RED = auto()
...     BLUE = auto()
...     GREEN = auto()
...
>>> Color.RED & Color.GREEN
<Color: 0>
>>> bool(Color.RED & Color.GREEN)
False
```

개별 플래그는 2의 거듭제곱인 값(1, 2, 4, 8, …)을 가져야 하지만, 플래그의 조합은 그렇지 않습니다:

```python
>>> class Color(Flag):
...     RED = auto()
...     BLUE = auto()
...     GREEN = auto()
...     WHITE = RED | BLUE | GREEN
...
>>> Color.WHITE
<Color.WHITE: 7>
```

“플래그 설정 없음” 조건에 이름을 부여해도 불리언 값은 변경되지 않습니다:

```python
>>> class Color(Flag):
...     BLACK = 0
...     RED = auto()
...     BLUE = auto()
...     GREEN = auto()
...
>>> Color.BLACK
<Color.BLACK: 0>
>>> bool(Color.BLACK)
False
```

[`Flag`](../library/enum.md#enum.Flag "enum.Flag") 멤버를 이터레이트 할 수도 있습니다:

```python
>>> purple = Color.RED | Color.BLUE
>>> list(purple)
[<Color.RED: 1>, <Color.BLUE: 2>]
```

버전 3.11에 추가.

참고

[`IntEnum`](../library/enum.md#enum.IntEnum "enum.IntEnum")과 [`IntFlag`](../library/enum.md#enum.IntFlag "enum.IntFlag")는 열거형에 대한 의미론적 약속을 깨뜨리기 때문에 (정수와 비교할 수 있어서, 다른 관련되지 않은 열거형으로의 추이성(transitivity)으로 인해), 새로운 코드 대부분에는 [`Enum`](../library/enum.md#enum.Enum "enum.Enum")과 [`Flag`](../library/enum.md#enum.Flag "enum.Flag")를 강력히 권장합니다. `IntEnum`과 `IntFlag`는 `Enum`과 `Flag`가 동작하지 않는 경우에만 사용해야 합니다; 예를 들어, 정수 상수가 열거형으로 대체되거나, 다른 시스템과의 상호 운용성을 위해.

### 기타

[`IntEnum`](../library/enum.md#enum.IntEnum "enum.IntEnum")은 [`enum`](../library/enum.md#module-enum "enum: Implementation of an enumeration class.") 모듈의 일부이지만, 독립적으로 구현하는 것은 매우 간단합니다:

```python
class IntEnum(int, ReprEnum):   # or Enum instead of ReprEnum
    pass
```

이것은 비슷한 파생 열거형을 정의하는 방법을 보여줍니다. 예를 들어 [`int`](../builtins/functions.md#int "int") 대신 [`float`](../builtins/functions.md#float "float")를 혼합하는 `FloatEnum`이 있습니다.

몇 가지 규칙:

1. [`Enum`](../library/enum.md#enum.Enum "enum.Enum")을 서브 클래싱할 때, 위의 [`IntEnum`](../library/enum.md#enum.IntEnum "enum.IntEnum") 예제에서와 같이, 혼합형은 베이스의 시퀀스에서 `Enum` 클래스 자체보다 앞에 나타나야 합니다.
2. 혼합형은 서브 클래싱할 수 있어야 합니다. 예를 들어, [`bool`](../builtins/functions.md#bool "bool")과 [`range`](../builtins/stdtypes.md#range "range")는 서브 클래싱할 수 없으며, 혼합형으로 사용하면 Enum을 만드는 동안 에러가 발생합니다.
3. [`Enum`](../library/enum.md#enum.Enum "enum.Enum")은 모든 형의 멤버를 가질 수 있지만, 일단 추가 형을 혼합하면, 모든 멤버는 해당 형의 값을 가져야 합니다, 예를 들어 위의 [`int`](../builtins/functions.md#int "int"). 이 제한은 메서드만 추가할 뿐 다른 형을 지정하지 않는 믹스인에는 적용되지 않습니다.
4. 다른 데이터형을 혼합할 때, [`value`](../library/enum.md#enum.Enum.value "enum.Enum.value") 어트리뷰트는 동등하고 같다고 비교되지만, 열거형 멤버 자체와 *같은 것이 아닙니다*.
5. `data type`은 [`__new__()`](../reference/datamodel.md#object.__new__ "object.__new__")를 정의하는 믹스인이나 [`dataclass`](../library/dataclasses.md#dataclasses.dataclass "dataclasses.dataclass")입니다
6. %-스타일 포매팅: `%s`와 `%r`은 각각 [`Enum`](../library/enum.md#enum.Enum "enum.Enum") 클래스의 [`__str__()`](../reference/datamodel.md#object.__str__ "object.__str__")과 [`__repr__()`](../reference/datamodel.md#object.__repr__ "object.__repr__")을 호출합니다. 다른 코드(가령 IntEnum의 경우 `%i`나 `%x`)는 열거형 멤버를 혼합형으로 취급합니다.
7. [포맷 문자열 리터럴](../reference/lexical_analysis.md#f-strings), [`str.format()`](../builtins/stdtypes.md#str.format "str.format") 및 [`format()`](../builtins/functions.md#format "format")은 열거형의 [`__str__()`](../reference/datamodel.md#object.__str__ "object.__str__") 메서드를 사용합니다.

참고

[`IntEnum`](../library/enum.md#enum.IntEnum "enum.IntEnum"), [`IntFlag`](../library/enum.md#enum.IntFlag "enum.IntFlag") 및 [`StrEnum`](../library/enum.md#enum.StrEnum "enum.StrEnum")은 기존 상수를 그대로 대체할 수 있도록 설계되었으므로, 이들의 [`__str__()`](../reference/datamodel.md#object.__str__ "object.__str__") 메서드는 데이터형의 `__str__()` 메서드로 재설정되었습니다.

## [`__new__()`](../reference/datamodel.md#object.__new__ "object.__new__") 대 [`__init__()`](../reference/datamodel.md#object.__init__ "object.__init__")을 사용하는 경우

[`Enum`](../library/enum.md#enum.Enum "enum.Enum") 멤버의 실제 값을 사용자 정의하려면 항상 [`__new__()`](../reference/datamodel.md#object.__new__ "object.__new__")를 사용해야 합니다. 다른 모든 수정은 `__new__()`나 [`__init__()`](../reference/datamodel.md#object.__init__ "object.__init__") 중 어디에든 넣을 수 있지만, `__init__()`이 선호됩니다.

예를 들어, 여러 항목을 생성자에 전달하고 싶지만, 그중 하나만 값이 되도록 하려면 다음과 같이 합니다:

```python
>>> class Coordinate(bytes, Enum):
...     """
...     Coordinate with binary codes that can be indexed by the int code.
...     """
...     def __new__(cls, value, label, unit):
...         obj = bytes.__new__(cls, [value])
...         obj._value_ = value
...         obj.label = label
...         obj.unit = unit
...         return obj
...     PX = (0, 'P.X', 'km')
...     PY = (1, 'P.Y', 'km')
...     VX = (2, 'V.X', 'km/s')
...     VY = (3, 'V.Y', 'km/s')
...

>>> print(Coordinate['PY'])
Coordinate.PY

>>> print(Coordinate(3))
Coordinate.VY
```

경고

`super().__new__()`를 호출하지 *마세요*. 조회 전용 `__new__`가 발견되기 때문입니다. 대신, 데이터형을 직접 사용하세요.

## 세부 사항

### 지원되는 `__dunder__`와 `_sunder_` 이름

지원되는 `__dunder__`와 `_sunder_` 이름은 [Enum API 설명서](../library/enum.md#enum-dunder-sunder)에서 찾을 수 있습니다.

### _Private__names

[비공개 이름](../reference/expressions.md#private-name-mangling)은 열거형 멤버로 변환되지 않고, 일반 어트리뷰트로 남습니다.

버전 3.11에서 변경.

### `Enum` 멤버 형

열거형 멤버는 열거형 클래스의 인스턴스이며, 일반적으로 `EnumClass.member`로 액세스합니다. 사용자 정의 열거형 동작을 작성하는 것과 같은 특정 상황에서는 한 멤버에서 다른 멤버에 직접 액세스할 수 있는 것이 유용하며, 이는 지원됩니다. 하지만 멤버 이름과 혼합된 클래스의 어트리뷰트/메서드 사이의 이름 충돌을 피하려면, 대문자 이름을 강력히 권장합니다.

버전 3.5에서 변경.

### 다른 데이터형과 혼합된 멤버 만들기

[`int`](../builtins/functions.md#int "int")나 [`str`](../builtins/stdtypes.md#str "str")과 같은 다른 데이터형을 [`Enum`](../library/enum.md#enum.Enum "enum.Enum")과 함께 서브 클래싱할 때, `=` 뒤의 모든 값은 그 데이터형의 생성자로 전달됩니다. 예를 들어:

```python
>>> class MyEnum(IntEnum):      # help(int) -> int(x, base=10) -> integer
...     example = '11', 16      # so x='11' and base=16
...
>>> MyEnum.example.value        # and hex(11) is...
17
```

### `Enum` 클래스와 멤버의 불리언 값

[`Enum`](../library/enum.md#enum.Enum "enum.Enum")이 아닌 형(가령 [`int`](../builtins/functions.md#int "int"), [`str`](../builtins/stdtypes.md#str "str") 등)과 혼합된 열거형 클래스는 혼합형의 규칙에 따라 평가됩니다. 그렇지 않으면, 모든 멤버는 [`True`](../builtins/constants.md#True "True")로 평가됩니다. 여러분 자신의 열거형에 대한 불리언 평가가 멤버의 값에 의존하게 하려면 클래스에 다음을 추가하세요:

```python
def __bool__(self):
    return bool(self.value)
```

일반 [`Enum`](../library/enum.md#enum.Enum "enum.Enum") 클래스는 항상 [`True`](../builtins/constants.md#True "True")로 평가됩니다.

### 메서드가 있는 `Enum` 클래스

아래의 [Planet](#planet) 클래스처럼 열거형 서브 클래스에 추가 메서드를 제공하면, 그 메서드들은 클래스의 [`dir()`](../builtins/functions.md#dir "dir")에는 나타나지 않지만 멤버의 dir()에는 나타납니다:

```python
>>> dir(Planet)
['EARTH', 'JUPITER', 'MARS', 'MERCURY', 'NEPTUNE', 'SATURN', 'URANUS', 'VENUS', '__class__', '__doc__', '__members__', '__module__']
>>> dir(Planet.EARTH)
['__class__', '__doc__', '__module__', 'mass', 'name', 'radius', 'surface_gravity', 'value']
```

### `Flag` 멤버를 결합하기

[`Flag`](../library/enum.md#enum.Flag "enum.Flag") 멤버의 조합을 이터레이트 하면 단일 비트로 구성된 멤버만 반환됩니다:

```python
>>> class Color(Flag):
...     RED = auto()
...     GREEN = auto()
...     BLUE = auto()
...     MAGENTA = RED | BLUE
...     YELLOW = RED | GREEN
...     CYAN = GREEN | BLUE
...
>>> Color(3)  # named combination
<Color.YELLOW: 3>
>>> Color(7)      # not named combination
<Color.RED|GREEN|BLUE: 7>
```

### `Flag`와 `IntFlag` 세부 사항

예제에 다음 코드 조각을 사용하면:

```python
>>> class Color(IntFlag):
...     BLACK = 0
...     RED = 1
...     GREEN = 2
...     BLUE = 4
...     PURPLE = RED | BLUE
...     WHITE = RED | GREEN | BLUE
...
```

다음이 성립합니다:

- 단일 비트 플래그는 규범적(canonical)입니다
- 다중 비트와 0비트 플래그는 별칭입니다
- 이터레이션 중에는 규범적 플래그만 반환됩니다:

  ```python
  >>> list(Color.WHITE)
  [<Color.RED: 1>, <Color.GREEN: 2>, <Color.BLUE: 4>]
  ```
- 플래그나 플래그 집합을 부정하면 해당하는 양의 정숫값을 갖는 새 플래그/플래그 집합이 반환됩니다:

  ```python
  >>> Color.BLUE
  <Color.BLUE: 4>

  >>> ~Color.BLUE
  <Color.RED|GREEN: 3>
  ```
- 의사 플래그의 이름은 멤버들의 이름으로 구성됩니다:

  ```python
  >>> (Color.RED | Color.GREEN).name
  'RED|GREEN'

  >>> class Perm(IntFlag):
  ...     R = 4
  ...     W = 2
  ...     X = 1
  ...
  >>> (Perm.R & Perm.W).name is None  # effectively Perm(0)
  True
  ```
- 다중 비트 플래그, 즉 별칭은 연산에서 반환될 수 있습니다:

  ```python
  >>> Color.RED | Color.BLUE
  <Color.PURPLE: 5>

  >>> Color(7)  # or Color(-1)
  <Color.WHITE: 7>

  >>> Color(0)
  <Color.BLACK: 0>
  ```
- 멤버십 / 포함 검사: 값이 0인 플래그는 항상 포함된 것으로 간주합니다:

  ```python
  >>> Color.BLACK in Color.WHITE
  True
  ```

  그렇지 않으면, 한 플래그의 모든 비트가 다른 플래그에 있는 경우에만 True가 반환됩니다:

  ```python
  >>> Color.PURPLE in Color.WHITE
  True

  >>> Color.GREEN in Color.PURPLE
  False
  ```

범위를 벗어난 / 유효하지 않은 비트를 처리하는 방식을 제어하는 새로운 경계 메커니즘이 있습니다: `STRICT`, `CONFORM`, `EJECT` 및 `KEEP`:

- STRICT –> 유효하지 않은 값이 제시되면 예외를 발생시킵니다
- CONFORM –> 유효하지 않은 비트를 모두 버립니다
- EJECT –> Flag 상태를 잃고 주어진 값을 갖는 일반 int가 됩니다
- KEEP –> 추가 비트를 유지합니다

  - Flag 상태와 추가 비트를 유지합니다
  - 추가 비트는 이터레이션에 나타나지 않습니다
  - 추가 비트는 repr()과 str()에 나타납니다

Flag의 기본값은 `STRICT`이고, `IntFlag`의 기본값은 `EJECT`이며, `_convert_`의 기본값은 `KEEP`입니다 (`KEEP`이 필요한 경우의 예는 `ssl.Options`를 참조하세요).

## Enum과 Flag는 어떻게 다릅니까?

Enum에는 파생된 [`Enum`](../library/enum.md#enum.Enum "enum.Enum") 클래스와 그 인스턴스(멤버) 모두의 여러 측면에 영향을 주는 사용자 정의 메타 클래스가 있습니다.

### 열거형 클래스

[`EnumType`](../library/enum.md#enum.EnumType "enum.EnumType") 메타 클래스는 `list(Color)`나 `some_enum_var in Color`처럼 일반적인 클래스에서는 실패하는 작업을 [`Enum`](../library/enum.md#enum.Enum "enum.Enum") 클래스로 할 수 있게 하는 [`__contains__()`](../reference/datamodel.md#object.__contains__ "object.__contains__"), [`__dir__()`](../reference/datamodel.md#object.__dir__ "object.__dir__"), [`__iter__()`](../reference/datamodel.md#object.__iter__ "object.__iter__") 및 다른 메서드들을 제공합니다. `EnumType`은 최종 `Enum` 클래스의 다른 여러 메서드(가령 [`__new__()`](../reference/datamodel.md#object.__new__ "object.__new__"), [`__getnewargs__()`](../library/pickle.md#object.__getnewargs__ "object.__getnewargs__"), [`__str__()`](../reference/datamodel.md#object.__str__ "object.__str__") 및 [`__repr__()`](../reference/datamodel.md#object.__repr__ "object.__repr__"))가 올바른지 확인하는 역할을 합니다.

### Flag 클래스

플래그는 별칭에 대해 확장된 관점을 갖습니다. 규범적이려면, 플래그의 값은 2의 거듭제곱이어야 하고, 중복된 이름이 아니어야 합니다. 따라서, [`Enum`](../library/enum.md#enum.Enum "enum.Enum")의 별칭 정의에 더해, 값이 없거나(즉 `0`) 둘 이상의 2의 거듭제곱 값을 갖는(예를 들어 `3`) 플래그는 별칭으로 간주합니다.

### 열거형 멤버 (일명 인스턴스)

열거형 멤버에 관한 가장 흥미로운 점은 싱글톤이라는 것입니다. [`EnumType`](../library/enum.md#enum.EnumType "enum.EnumType")은 열거형 클래스 자체를 만드는 동안 멤버를 모두 만든 다음, 기존 멤버 인스턴스만 반환하여 새 멤버가 인스턴스화되지 않도록 하는 사용자 정의 [`__new__()`](../reference/datamodel.md#object.__new__ "object.__new__")를 배치합니다.

### Flag 멤버

Flag 멤버는 [`Flag`](../library/enum.md#enum.Flag "enum.Flag") 클래스와 마찬가지로 이터레이트 할 수 있으며, 규범적 멤버만 반환됩니다. 예를 들어:

```python
>>> list(Color)
[<Color.RED: 1>, <Color.GREEN: 2>, <Color.BLUE: 4>]
```

(`BLACK`, `PURPLE` 및 `WHITE`는 나타나지 않는다는 점에 유의하세요.)

플래그 멤버를 반전하면 음수 값이 아니라 해당하는 양수 값이 반환됩니다. 예를 들어:

```python
>>> ~Color.RED
<Color.GREEN|BLUE: 6>
```

플래그 멤버에는 포함하는 2의 거듭제곱 값의 개수에 해당하는 길이가 있습니다. 예를 들어:

```python
>>> len(Color.PURPLE)
2
```

## Enum 요리책

[`Enum`](../library/enum.md#enum.Enum "enum.Enum"), [`IntEnum`](../library/enum.md#enum.IntEnum "enum.IntEnum"), [`StrEnum`](../library/enum.md#enum.StrEnum "enum.StrEnum"), [`Flag`](../library/enum.md#enum.Flag "enum.Flag") 및 [`IntFlag`](../library/enum.md#enum.IntFlag "enum.IntFlag")가 대부분의 사용 사례를 다룰 것으로 예상되지만, 모두를 다룰 수는 없습니다. 다음은 직접 사용하거나 자신만의 열거형을 만들기 위한 예제로 사용할 수 있는 몇 가지 다른 유형의 열거형에 대한 조리법입니다.

### 값 생략하기

많은 사용 사례에서, 열거형의 실제 값이 무엇인지 신경 쓰지 않습니다. 이런 유형의 단순한 열거형을 정의하는 몇 가지 방법이 있습니다:

- [`auto`](../library/enum.md#enum.auto "enum.auto")의 인스턴스를 값으로 사용합니다
- [`object`](../builtins/functions.md#object "object") 인스턴스를 값으로 사용합니다
- 설명 문자열을 값으로 사용합니다
- 값으로 튜플을 사용하고, 사용자 정의 [`__new__()`](../reference/datamodel.md#object.__new__ "object.__new__")를 사용하여 튜플을 [`int`](../builtins/functions.md#int "int") 값으로 바꿉니다

이러한 방법의 하나를 사용하는 것은 사용자에게 이러한 값이 중요하지 않다고 알리고, 나머지 멤버의 번호를 다시 매길 필요 없이 멤버를 추가, 제거 또는 재정렬 할 수 있도록 합니다.

#### [`auto`](../library/enum.md#enum.auto "enum.auto") 사용하기

[`auto`](../library/enum.md#enum.auto "enum.auto")를 사용하면 이렇게 됩니다:

```python
>>> class Color(Enum):
...     RED = auto()
...     BLUE = auto()
...     GREEN = auto()
...
>>> Color.GREEN
<Color.GREEN: 3>
```

#### [`object`](../builtins/functions.md#object "object") 사용하기

[`object`](../builtins/functions.md#object "object")를 사용하면 이렇게 됩니다:

```python
>>> class Color(Enum):
...     RED = object()
...     GREEN = object()
...     BLUE = object()
...
>>> Color.GREEN
<Color.GREEN: <object object at 0x...>>
```

이것은 자신만의 [`__repr__()`](../reference/datamodel.md#object.__repr__ "object.__repr__")을 작성하고 싶을 수 있는 이유를 보여주는 좋은 예이기도 합니다:

```python
>>> class Color(Enum):
...     RED = object()
...     GREEN = object()
...     BLUE = object()
...     def __repr__(self):
...         return "<%s.%s>" % (self.__class__.__name__, self._name_)
...
>>> Color.GREEN
<Color.GREEN>
```

#### 설명 문자열 사용하기

문자열을 값으로 사용하면 이렇게 됩니다:

```python
>>> class Color(Enum):
...     RED = 'stop'
...     GREEN = 'go'
...     BLUE = 'too fast!'
...
>>> Color.GREEN
<Color.GREEN: 'go'>
```

#### 사용자 정의 [`__new__()`](../reference/datamodel.md#object.__new__ "object.__new__") 사용하기

자동 번호 매기기 [`__new__()`](../reference/datamodel.md#object.__new__ "object.__new__")를 사용하면 다음과 같습니다:

```python
>>> class AutoNumber(Enum):
...     def __new__(cls):
...         value = len(cls.__members__) + 1
...         obj = object.__new__(cls)
...         obj._value_ = value
...         return obj
...
>>> class Color(AutoNumber):
...     RED = ()
...     GREEN = ()
...     BLUE = ()
...
>>> Color.GREEN
<Color.GREEN: 2>
```

더 범용의 `AutoNumber`를 만들려면, 서명에 `*args`를 추가합니다:

```python
>>> class AutoNumber(Enum):
...     def __new__(cls, *args):      # this is the only change from above
...         value = len(cls.__members__) + 1
...         obj = object.__new__(cls)
...         obj._value_ = value
...         return obj
...
```

그런 다음 `AutoNumber`에서 상속할 때 추가 인자를 처리하기 위해 자체 `__init__`를 작성할 수 있습니다:

```python
>>> class Swatch(AutoNumber):
...     def __init__(self, pantone='unknown'):
...         self.pantone = pantone
...     AUBURN = '3497'
...     SEA_GREEN = '1246'
...     BLEACHED_CORAL = () # New color, no Pantone code yet!
...
>>> Swatch.SEA_GREEN
<Swatch.SEA_GREEN: 2>
>>> Swatch.SEA_GREEN.pantone
'1246'
>>> Swatch.BLEACHED_CORAL.pantone
'unknown'
```

참고

[`__new__()`](../reference/datamodel.md#object.__new__ "object.__new__") 메서드가 정의되면 Enum 멤버를 만드는 동안 사용됩니다. 그런 다음 Enum의 `__new__()`로 교체되는데, 이것은 클래스가 만들어진 후 기존 멤버를 조회하는 데 사용됩니다.

경고

`super().__new__()`를 호출하지 *마세요*. 조회 전용 `__new__`가 발견되기 때문입니다. 대신, 데이터형을 직접 사용하세요. 예를 들어:

```python
obj = int.__new__(cls, value)
```

### OrderedEnum

[`IntEnum`](../library/enum.md#enum.IntEnum "enum.IntEnum")에 기반하지 않기 때문에 일반적인 [`Enum`](../library/enum.md#enum.Enum "enum.Enum") 불변성(invariants) (가령 다른 열거형과 비교할 수 없다는 성질) 을 유지하는 순서 있는 열거형:

```python
>>> class OrderedEnum(Enum):
...     def __ge__(self, other):
...         if self.__class__ is other.__class__:
...             return self.value >= other.value
...         return NotImplemented
...     def __gt__(self, other):
...         if self.__class__ is other.__class__:
...             return self.value > other.value
...         return NotImplemented
...     def __le__(self, other):
...         if self.__class__ is other.__class__:
...             return self.value <= other.value
...         return NotImplemented
...     def __lt__(self, other):
...         if self.__class__ is other.__class__:
...             return self.value < other.value
...         return NotImplemented
...
>>> class Grade(OrderedEnum):
...     A = 5
...     B = 4
...     C = 3
...     D = 2
...     F = 1
...
>>> Grade.C < Grade.A
True
```

### DuplicateFreeEnum

중복된 멤버 값이 발견되면 별칭을 만드는 대신 에러를 발생시킵니다:

```python
>>> class DuplicateFreeEnum(Enum):
...     def __init__(self, *args):
...         cls = self.__class__
...         if any(self.value == e.value for e in cls):
...             a = self.name
...             e = cls(self.value).name
...             raise ValueError(
...                 "aliases not allowed in DuplicateFreeEnum:  %r --> %r"
...                 % (a, e))
...
>>> class Color(DuplicateFreeEnum):
...     RED = 1
...     GREEN = 2
...     BLUE = 3
...     GRENE = 2
...
Traceback (most recent call last):
  ...
ValueError: aliases not allowed in DuplicateFreeEnum:  'GRENE' --> 'GREEN'
```

참고

이것은 별칭을 허락하지 않는 것뿐 아니라 Enum을 서브 클래싱하여 다른 동작을 추가하거나 변경하는 유용한 예입니다. 원하는 변경이 오직 별칭을 허용하지 않는 것이면, [`unique()`](../library/enum.md#enum.unique "enum.unique") 데코레이터를 대신 사용할 수 있습니다.

### MultiValueEnum

멤버마다 둘 이상의 값을 갖는 것을 지원합니다:

```python
>>> class MultiValueEnum(Enum):
...     def __new__(cls, value, *values):
...         self = object.__new__(cls)
...         self._value_ = value
...         for v in values:
...             self._add_value_alias_(v)
...         return self
...
>>> class DType(MultiValueEnum):
...     float32 = 'f', 8
...     double64 = 'd', 9
...
>>> DType('f')
<DType.float32: 'f'>
>>> DType(9)
<DType.double64: 'd'>
```

### 행성

[`__new__()`](../reference/datamodel.md#object.__new__ "object.__new__")나 [`__init__()`](../reference/datamodel.md#object.__init__ "object.__init__")이 정의되면, 열거형 멤버의 값이 그 메서드들로 전달됩니다:

```python
>>> class Planet(Enum):
...     MERCURY = (3.303e+23, 2.4397e6)
...     VENUS   = (4.869e+24, 6.0518e6)
...     EARTH   = (5.976e+24, 6.37814e6)
...     MARS    = (6.421e+23, 3.3972e6)
...     JUPITER = (1.9e+27,   7.1492e7)
...     SATURN  = (5.688e+26, 6.0268e7)
...     URANUS  = (8.686e+25, 2.5559e7)
...     NEPTUNE = (1.024e+26, 2.4746e7)
...     def __init__(self, mass, radius):
...         self.mass = mass       # in kilograms
...         self.radius = radius   # in meters
...     @property
...     def surface_gravity(self):
...         # universal gravitational constant  (m3 kg-1 s-2)
...         G = 6.67300E-11
...         return G * self.mass / (self.radius * self.radius)
...
>>> Planet.EARTH.value
(5.976e+24, 6378140.0)
>>> Planet.EARTH.surface_gravity
9.802652743337129
```

### TimePeriod

[`_ignore_`](../library/enum.md#enum.Enum._ignore_ "enum.Enum._ignore_") 어트리뷰트를 사용하는 것을 보여주는 예:

```python
>>> import datetime as dt
>>> class Period(dt.timedelta, Enum):
...     "different lengths of time"
...     _ignore_ = 'Period i'
...     Period = vars()
...     for i in range(367):
...         Period['day_%d' % i] = i
...
>>> list(Period)[:2]
[<Period.day_0: datetime.timedelta(0)>, <Period.day_1: datetime.timedelta(days=1)>]
>>> list(Period)[-2:]
[<Period.day_365: datetime.timedelta(days=365)>, <Period.day_366: datetime.timedelta(days=366)>]
```

## EnumType 서브 클래싱하기

대부분의 열거형 요구 사항은 클래스 데코레이터나 사용자 정의 함수로 [`Enum`](../library/enum.md#enum.Enum "enum.Enum") 서브 클래스를 사용자 정의하여 충족할 수 있지만, [`EnumType`](../library/enum.md#enum.EnumType "enum.EnumType")을 서브 클래싱하여 다른 Enum 경험을 제공할 수도 있습니다.
