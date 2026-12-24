<!-- 원문: https://docs.pydantic.dev/2.14/integrations/visual_studio_code/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

Pydantic은 표준 Python 타입 어노테이션 위에 만들어졌기 때문에 별도의 설정 없이도 모든 에디터나 IDE에서 잘 동작합니다.

[Visual Studio Code(VS Code)](https://code.visualstudio.com/)를 사용할 때는 [PyCharm 플러그인](pycharm.md)이 제공하는 것과 비슷한 몇 가지 **추가 에디터 기능**이 지원됩니다.

즉 새로운 Pydantic 모델 인스턴스를 만들 때도 타입과 필수 인자에 대한 **자동 완성**(또는 "IntelliSense")과 **에러 검사**를 사용할 수 있습니다.

![VS Code의 pydantic 자동 완성](../../../pydantic/img/vs_code_01.png)

## VS Code 설정하기

이러한 기능을 활용하려면 권장 설정을 사용하여 VS Code를 올바르게 설정해야 합니다.

다른 설정을 사용하고 있는 경우를 위해, 단계를 간단히 살펴보겠습니다.

### Pylance 설치하기

VS Code용 [Pylance](https://marketplace.visualstudio.com/items?itemName=ms-python.vscode-pylance) 확장을 사용해야 합니다. 이는 권장되는 차세대 공식 Python용 VS Code 플러그인입니다.

Pylance는 기본적으로 [VS Code용 Python 확장](https://marketplace.visualstudio.com/items?itemName=ms-python.python)의 일부로 설치되므로 아마 그냥 동작할 것입니다. 그렇지 않다면 에디터에 설치되고 활성화되어 있는지 다시 확인해 보세요.

### 환경 설정하기

그런 다음 에디터가 Python 프로젝트의 [Python 환경](https://code.visualstudio.com/docs/python/python-tutorial#_install-and-use-packages)(아마도 가상 환경)을 알고 있는지 확인해야 합니다.

이는 Pydantic을 설치한 환경이어야 합니다.

### Pylance 설정하기

기본 설정에서는 자동 완성 지원을 받을 수 있지만, Pylance가 타입 에러를 검사하지 않을 수 있습니다.

다음 단계로 Pylance의 타입 에러 검사를 활성화할 수 있습니다:

* "User Settings"를 엽니다
* `Type Checking Mode`를 검색합니다
* `Python › Analysis: Type Checking Mode` 아래에서 옵션을 찾을 수 있습니다
* `basic` 또는 `strict`로 설정합니다(기본값은 `off`입니다)

![VS Code에서 strict로 설정된 Type Checking Mode](../../../pydantic/img/vs_code_02.png)

이제 새로운 Pydantic 모델 인스턴스를 만들 때 자동 완성뿐 아니라 **필수 인자**에 대한 에러 검사도 사용할 수 있습니다.

![VS Code의 필수 인자 에러 검사](../../../pydantic/img/vs_code_03.png)

그리고 **유효하지 않은 데이터 타입**에 대한 에러 검사도 사용할 수 있습니다.

![VS Code의 유효하지 않은 데이터 타입 에러 검사](../../../pydantic/img/vs_code_04.png)

!!! note "기술적 세부 사항"
    Pylance는 VS Code 확장이며, 비공개 소스이지만 무료로 사용할 수 있습니다. 내부적으로 Pylance는 모든 힘든 작업을 수행하는 [Pyright](https://github.com/microsoft/pyright)라는 오픈 소스 도구(역시 Microsoft가 만듦)를 사용합니다.

    이에 대한 자세한 내용은 [Pylance 자주 묻는 질문](https://github.com/microsoft/pylance-release/blob/main/FAQ.md#what-is-the-relationship-between-pylance-pyright-and-the-python-extension)에서 읽을 수 있습니다.

### mypy 설정하기

(Pylance 대신 또는 추가로) 에디터에서 mypy 에러 검사를 인라인으로 받기 위해 VS Code에 mypy를 설정하고 싶을 수도 있습니다.

[Pydantic mypy 플러그인](mypy.md)을 설정했다면 이 플러그인이 감지한 에러도 포함됩니다.

VS Code에서 mypy를 활성화하려면 다음과 같이 하세요:

* "User Settings"를 엽니다
* `Mypy Enabled`를 검색합니다
* `Python › Linting: Mypy Enabled` 아래에서 옵션을 찾을 수 있습니다
* 체크박스를 선택합니다(기본적으로 선택되어 있지 않습니다)

![VS Code에서 활성화된 mypy](../../../pydantic/img/vs_code_05.png)

## 팁과 요령

다음은 VS Code를 Pydantic과 함께 사용할 때 개발 경험을 개선하기 위한 몇 가지 추가 팁과 요령입니다.

### 엄격한 에러

이 추가 에디터 지원은 Pylance가 Pydantic 모델을 마치 Python의 순수 `dataclasses`인 것처럼 취급하는 방식으로 동작합니다.

그리고 새로운 Pydantic 모델 인스턴스를 만들 때 인자로 전달된 데이터 타입에 대한 **엄격한 타입 에러 검사**를 보여 줍니다.

이 예제에서는 `str`인 `'23'`이 인자 `age`에 유효한 `int`가 아니라고 표시하는 것을 볼 수 있습니다.

![VS Code의 엄격한 타입 에러](../../../pydantic/img/vs_code_06.png)

`age='23'` 대신 `age=23`을 기대합니다.

그럼에도 Pydantic의 설계이자 주요 기능 중 하나는 **데이터 타입에 매우 관대하다**는 것입니다.

실제로는 값이 `'23'`인 `str`을 받아들여 값이 `23`인 `int`로 변환합니다.

이러한 엄격한 에러 검사는 대부분의 경우 **매우 유용**하며 **많은 버그를 일찍 감지**하는 데 도움이 될 수 있습니다. 그러나 `age='23'`의 경우처럼 "거짓 양성" 에러를 보고하여 불편할 수 있는 경우도 있습니다.

---

위의 `age='23'` 예제는 에러와 타입의 차이를 보여 주기 위해 의도적으로 단순하게 만든 것입니다.

하지만 이러한 엄격한 에러가 불편한 더 흔한 경우는 `datetime` 필드에 대한 `int` 값이나 Pydantic 하위 모델에 대한 `dict` 값처럼 더 정교한 데이터 타입을 사용할 때입니다.

예를 들어 다음은 Pydantic에서 유효합니다:

```python {hl_lines="12 17"}
from pydantic import BaseModel


class Knight(BaseModel):
    title: str
    age: int
    color: str = 'blue'


class Quest(BaseModel):
    title: str
    knight: Knight


quest = Quest(
    title='To seek the Holy Grail', knight={'title': 'Sir Lancelot', 'age': 23}
)
```

필드 `knight`의 타입은 클래스 `Knight`(Pydantic 모델)로 선언되어 있지만 코드는 대신 리터럴 `dict`를 전달하고 있습니다. 이는 Pydantic에서 여전히 유효하며, `dict`는 자동으로 `Knight` 인스턴스로 변환됩니다.

그럼에도 이는 타입 에러로 감지됩니다:

![모델이 있는 VS Code의 엄격한 타입 에러](../../../pydantic/img/vs_code_07.png)

그런 경우, 코드의 나머지 부분에서는 엄격한 에러를 유지하면서 매우 특정한 위치에서만 비활성화하거나 무시하는 여러 가지 방법이 있습니다.

아래는 이를 달성하기 위한 몇 가지 기법입니다.

#### 한 줄에서 타입 검사 비활성화하기

다음 주석을 사용하여 특정 줄의 에러를 비활성화할 수 있습니다:

```python
# type: ignore
```

또는 (pylance/pyright에만 한정하려면):

```python
# pyright: ignore
```

([pyright](https://github.com/microsoft/pyright)는 Pylance가 사용하는 언어 서버입니다.)

`age='23'` 예제로 돌아가면 다음과 같습니다:

```python {hl_lines="10"}
from pydantic import BaseModel


class Knight(BaseModel):
    title: str
    age: int
    color: str = 'blue'


lancelot = Knight(title='Sir Lancelot', age='23')  # pyright: ignore
```

이렇게 하면 Pylance와 mypy는 해당 줄의 에러를 무시합니다.

**장점**: 해당 줄에서 에러를 제거하기 위한 간단한 변경입니다.

**단점**: 타입 검사, 철자가 틀린 인자, 제공되지 않은 필수 인자 등을 포함하여 해당 줄의 다른 모든 에러도 생략됩니다.

#### 변수의 타입 재정의하기

사용하려는 값으로 변수를 만들고 그 타입을 `Any`로 명시적으로 선언할 수도 있습니다.

```python {hl_lines="1 11-12"}
from typing import Any

from pydantic import BaseModel


class Knight(BaseModel):
    title: str
    age: int
    color: str = 'blue'


age_str: Any = '23'
lancelot = Knight(title='Sir Lancelot', age=age_str)
```

이렇게 하면 Pylance와 mypy는 변수 `age_str`을 `int`가 예상되는 곳에서 `str` 타입임을 알고 (해당 에러를 표시하는) 대신, 마치 그 타입을 모르는 것처럼 해석합니다.

**장점**: 특정 값에 대해서만 에러가 무시되며, 다른 인자에 대한 추가 에러는 여전히 볼 수 있습니다.

**단점**: `Any`를 임포트해야 하고, 에러를 무시해야 하는 각 인자마다 새 줄에 새 변수가 필요합니다.

#### `cast`로 값의 타입 재정의하기

`cast()`의 도움을 받으면 앞 예제와 같은 아이디어를 같은 줄에 넣을 수 있습니다.

이렇게 하면 다른 변수 없이 값의 타입 선언이 인라인으로 재정의됩니다.

```python {hl_lines="1 11"}
from typing import Any, cast

from pydantic import BaseModel


class Knight(BaseModel):
    title: str
    age: int
    color: str = 'blue'


lancelot = Knight(title='Sir Lancelot', age=cast(Any, '23'))
```

`cast(Any, '23')`은 값에 영향을 주지 않으며 여전히 그냥 `'23'`이지만, 이제 Pylance와 mypy는 그것이 `Any` 타입이라고 가정합니다. 즉 값의 타입을 모르는 것처럼 동작합니다.

따라서 이는 추가 변수가 없다는 점을 제외하면 앞 예제와 동등합니다.

**장점**: 특정 값에 대해서만 에러가 무시되며, 다른 인자에 대한 추가 에러는 여전히 볼 수 있습니다. 추가 변수가 필요 없습니다.

**단점**: `Any`와 `cast`를 임포트해야 하며, `cast()` 사용에 익숙하지 않다면 처음에는 이상해 보일 수 있습니다.

### 클래스 인자의 설정

Pydantic에는 다양한 [모델 설정](https://docs.pydantic.dev/2.14/api/config/#pydantic.config.ConfigDict)이 있습니다.

이러한 설정은 각 모델의 내부 `class Config`에서 지정할 수 있습니다:

```python {hl_lines="9-10"}
from pydantic import BaseModel


class Knight(BaseModel):
    model_config = dict(frozen=True)
    title: str
    age: int
    color: str = 'blue'
```

또는 모델 클래스를 정의할 때 키워드 인자로 전달할 수 있습니다:

```python {hl_lines="4"}
from pydantic import BaseModel


class Knight(BaseModel, frozen=True):
    title: str
    age: int
    color: str = 'blue'
```

특정 설정 **`frozen`**(베타)에는 특별한 의미가 있습니다.

이는 모델 인스턴스가 만들어진 후 다른 코드가 이를 변경하지 못하게 하여 **"동결된"** 상태로 유지합니다.

(클래스 정의에 **키워드 인자**를 사용하는) 두 번째 버전으로 `frozen=True`를 선언하면,
무언가가 "동결된" 모델에 값을 설정하려고 할 때 Pylance가 이를 사용하여 코드를 검사하고
**에러를 감지**하도록 도와줄 수 있습니다.

![모델이 있는 VS Code의 엄격한 타입 에러](../../../pydantic/img/vs_code_08.png)

## `Field`로 기본값 추가하기

Pylance/pyright가 필드가 선택적이라고 추론하려면 `default`가 `Field`의 키워드 인자여야 합니다.

```python
from pydantic import BaseModel, Field


class Knight(BaseModel):
    title: str = Field(default='Sir Lancelot')  # this is okay
    age: int = Field(
        23
    )  # this works fine at runtime but will case an error for pyright


lance = Knight()  # error: Argument missing for parameter "age"
```

이는 데이터클래스 변환의 한계이며 pydantic에서 해결할 수 없습니다.

## 기술적 세부 사항

!!! warning
    Pydantic 사용자라면 아래의 세부 정보가 필요하지 않습니다. 이 섹션의 나머지는 건너뛰어도 됩니다.

    이 세부 정보는 다른 라이브러리 작성자 등에게만 유용합니다.

이 추가 에디터 지원은 ([PEP 681](https://peps.python.org/pep-0681/)에서 도입된)
[`@dataclass_transform` 데코레이터](https://typing.python.org/en/latest/spec/dataclasses.html#the-dataclass-transform-decorator)를 활용하여 동작합니다.

이 표준은 Pydantic과 같은 라이브러리가 에디터와 도구에게 이 라이브러리들(예: Pydantic)을 [데이터클래스](../../python/library/dataclasses.md#module-dataclasses)인 것처럼 취급하여 자동 완성, 타입 검사 등을 제공해야 한다고 알려 주는 방법을 제공합니다.
