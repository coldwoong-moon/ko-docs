<!-- 원문: https://docs.pytest.org/en/stable/how-to/fixtures.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 픽스처를 사용하는 방법

더 보기

[픽스처에 대하여](../explanation/fixtures.md#about-fixtures)

더 보기

[Fixtures reference](../reference/fixtures.md#reference-fixtures)

## 픽스처 “요청하기”

기본적으로 테스트 함수는 필요한 픽스처를 인수로 선언해서 요청합니다.

pytest는 테스트를 실행할 때 테스트 함수 시그니처의 매개변수를 살펴본 다음, 그 매개변수와 이름이 같은 픽스처를 찾습니다. 픽스처를 찾으면 그 픽스처를 실행하고, 반환한 값(있는 경우)을 받아 그 객체를 테스트 함수에 인수로 전달합니다.

### 간단한 예제

```python
import pytest

class Fruit:
    def __init__(self, name):
        self.name = name
        self.cubed = False

    def cube(self):
        self.cubed = True

class FruitSalad:
    def __init__(self, *fruit_bowl):
        self.fruit = fruit_bowl
        self._cube_fruit()

    def _cube_fruit(self):
        for fruit in self.fruit:
            fruit.cube()

# Arrange
@pytest.fixture
def fruit_bowl():
    return [Fruit("apple"), Fruit("banana")]

def test_fruit_salad(fruit_bowl):
    # Act
    fruit_salad = FruitSalad(*fruit_bowl)

    # Assert
    assert all(fruit.cubed for fruit in fruit_salad.fruit)
```

이 예제에서 `test_fruit_salad`는 `fruit_bowl`을 “**요청**”합니다(즉 `def test_fruit_salad(fruit_bowl):`). pytest는 이를 보고 `fruit_bowl` 픽스처 함수를 실행한 뒤, 반환된 객체를 `test_fruit_salad`에 `fruit_bowl` 인수로 전달합니다.

이 과정을 직접 한다면 대략 다음과 같습니다.

```python
def fruit_bowl():
    return [Fruit("apple"), Fruit("banana")]

def test_fruit_salad(fruit_bowl):
    # Act
    fruit_salad = FruitSalad(*fruit_bowl)

    # Assert
    assert all(fruit.cubed for fruit in fruit_salad.fruit)

# Arrange
bowl = fruit_bowl()
test_fruit_salad(fruit_bowl=bowl)
```

### 픽스처는 다른 픽스처를 **요청**할 수 있습니다

pytest의 가장 큰 강점 중 하나는 매우 유연한 픽스처 시스템입니다. 테스트의 복잡한 요구 사항을 더 단순하고 정돈된 함수로 나눌 수 있으며, 각 함수에는 자신이 의존하는 것만 적으면 됩니다. 이 내용은 아래에서 더 자세히 다루고, 여기서는 픽스처가 다른 픽스처를 어떻게 사용할 수 있는지 보여 주는 간단한 예제를 살펴보겠습니다.

```python
# contents of test_append.py
import pytest

# Arrange
@pytest.fixture
def first_entry():
    return "a"

# Arrange
@pytest.fixture
def order(first_entry):
    return [first_entry]

def test_string(order):
    # Act
    order.append("b")

    # Assert
    assert order == ["a", "b"]
```

이 예제는 위의 예제와 같으며 바뀐 부분이 거의 없습니다. pytest의 픽스처는 테스트와 똑같이 픽스처를 **요청**합니다. 테스트에 적용되는 **요청** 규칙이 픽스처에도 모두 똑같이 적용됩니다. 이 예제를 직접 한다면 다음과 같습니다.

```python
def first_entry():
    return "a"

def order(first_entry):
    return [first_entry]

def test_string(order):
    # Act
    order.append("b")

    # Assert
    assert order == ["a", "b"]

entry = first_entry()
the_list = order(first_entry=entry)
test_string(order=the_list)
```

### 픽스처는 재사용할 수 있습니다

pytest의 픽스처 시스템이 강력한 이유 중 하나는 일반 함수를 사용하듯 몇 번이고 재사용할 수 있는 범용 준비(setup) 단계를 정의할 수 있다는 점입니다. 서로 다른 두 테스트가 같은 픽스처를 요청해도 pytest는 각 테스트에 그 픽스처의 결과를 따로 제공합니다.

이는 테스트가 서로 영향을 주지 않게 하는 데 매우 유용합니다. 이 시스템을 사용하면 각 테스트가 새로운 데이터를 받고 깨끗한 상태에서 시작하므로 일관되고 반복 가능한 결과를 얻을 수 있습니다.

다음은 이 기능이 유용하게 쓰이는 예입니다.

```python
# contents of test_append.py
import pytest

# Arrange
@pytest.fixture
def first_entry():
    return "a"

# Arrange
@pytest.fixture
def order(first_entry):
    return [first_entry]

def test_string(order):
    # Act
    order.append("b")

    # Assert
    assert order == ["a", "b"]

def test_int(order):
    # Act
    order.append(2)

    # Assert
    assert order == ["a", 2]
```

여기서 각 테스트는 자신만의 `list` 객체 사본을 받습니다. 즉 `order` 픽스처가 두 번 실행됩니다(`first_entry` 픽스처도 마찬가지입니다). 이 과정도 직접 한다면 다음과 같을 것입니다.

```python
def first_entry():
    return "a"

def order(first_entry):
    return [first_entry]

def test_string(order):
    # Act
    order.append("b")

    # Assert
    assert order == ["a", "b"]

def test_int(order):
    # Act
    order.append(2)

    # Assert
    assert order == ["a", 2]

entry = first_entry()
the_list = order(first_entry=entry)
test_string(order=the_list)

entry = first_entry()
the_list = order(first_entry=entry)
test_int(order=the_list)
```

### 테스트/픽스처는 한 번에 둘 이상의 픽스처를 **요청**할 수 있습니다

테스트와 픽스처가 한 번에 하나의 픽스처만 **요청**할 수 있는 것은 아닙니다. 원하는 만큼 요청할 수 있습니다. 다음은 이를 보여 주는 또 다른 간단한 예제입니다.

```python
# contents of test_append.py
import pytest

# Arrange
@pytest.fixture
def first_entry():
    return "a"

# Arrange
@pytest.fixture
def second_entry():
    return 2

# Arrange
@pytest.fixture
def order(first_entry, second_entry):
    return [first_entry, second_entry]

# Arrange
@pytest.fixture
def expected_list():
    return ["a", 2, 3.0]

def test_string(order, expected_list):
    # Act
    order.append(3.0)

    # Assert
    assert order == expected_list
```

### 픽스처는 테스트당 두 번 이상 **요청**될 수 있습니다(반환값은 캐시됩니다)

한 테스트를 실행하는 동안 같은 픽스처를 두 번 이상 **요청**할 수도 있으며, pytest는 그 테스트에서 픽스처를 다시 실행하지 않습니다. 따라서 어떤 픽스처에 의존하는 여러 픽스처에서(심지어 테스트 자체에서도 다시) 그 픽스처를 **요청**해도 픽스처는 두 번 이상 실행되지 않습니다.

```python
# contents of test_append.py
import pytest

# Arrange
@pytest.fixture
def first_entry():
    return "a"

# Arrange
@pytest.fixture
def order():
    return []

# Act
@pytest.fixture
def append_first(order, first_entry):
    return order.append(first_entry)

def test_string_only(append_first, order, first_entry):
    # Assert
    assert order == [first_entry]
```

테스트 중에 픽스처를 **요청**할 때마다 **요청**된 픽스처가 한 번씩 실행된다면, `append_first`와 `test_string_only` 모두 `order`를 빈 리스트(즉 `[]`)로 보게 되어 이 테스트는 실패할 것입니다. 하지만 `order`의 반환값은 처음 호출된 뒤 (실행하면서 생긴 부작용과 함께) 캐시되므로 테스트와 `append_first`는 모두 같은 객체를 참조했고, 테스트는 `append_first`가 그 객체에 미친 효과를 볼 수 있었습니다.

## autouse 픽스처(요청하지 않아도 되는 픽스처)

때로는 모든 테스트가 의존하리라는 것을 아는 픽스처가 하나(또는 여러 개) 있을 수 있습니다. “autouse” 픽스처는 모든 테스트가 자동으로 픽스처를 **요청**하게 만드는 편리한 방법입니다. 불필요한 **요청**을 많이 줄일 수 있고, 더 고급스러운 방식으로 픽스처를 사용할 수도 있습니다(아래에서 더 자세히 다룹니다).

픽스처의 데코레이터에 `autouse=True`를 전달하면 autouse 픽스처로 만들 수 있습니다. 다음은 사용 방법을 보여 주는 간단한 예제입니다.

```python
# contents of test_append.py
import pytest

@pytest.fixture
def first_entry():
    return "a"

@pytest.fixture
def order(first_entry):
    return []

@pytest.fixture(autouse=True)
def append_first(order, first_entry):
    return order.append(first_entry)

def test_string_only(order, first_entry):
    assert order == [first_entry]

def test_string_and_int(order, first_entry):
    order.append(2)
    assert order == [first_entry, 2]
```

이 예제에서 `append_first` 픽스처는 autouse 픽스처입니다. 자동으로 실행되므로, 두 테스트 중 어느 것도 이 픽스처를 **요청**하지 않았지만 둘 다 영향을 받습니다. 그렇다고 **요청**할 *수 없다는* 뜻은 아니며, 단지 *그럴 필요가* 없을 뿐입니다.

## 스코프: 클래스, 모듈, 패키지, 세션에서 픽스처 공유하기

네트워크 접근이 필요한 픽스처는 연결 상태에 의존하며 대개 만드는 데 시간이 오래 걸립니다. 앞의 예제를 확장해 [`@pytest.fixture`](../reference/reference.md#pytest.fixture "pytest.fixture") 호출에 `scope="module"` 매개변수를 추가하면, 이미 존재하는 SMTP 서버로의 연결을 만드는 `smtp_connection` 픽스처 함수가 테스트 *모듈*마다 한 번만 호출되게 할 수 있습니다(기본값은 테스트 *함수*마다 한 번 호출하는 것입니다). 그러면 한 테스트 모듈의 여러 테스트 함수가 각각 같은 `smtp_connection` 픽스처 인스턴스를 받으므로 시간이 절약됩니다. `scope`에 사용할 수 있는 값은 `function`, `class`, `module`, `package`, `session`입니다.

다음 예제에서는 디렉터리에 있는 여러 테스트 모듈의 테스트가 픽스처 함수에 접근할 수 있도록 픽스처 함수를 별도의 `conftest.py` 파일에 넣습니다.

```python
# content of conftest.py
import smtplib

import pytest

@pytest.fixture(scope="module")
def smtp_connection():
    return smtplib.SMTP("smtp.gmail.com", 587, timeout=5)
```

```python
# content of test_module.py

def test_ehlo(smtp_connection):
    response, msg = smtp_connection.ehlo()
    assert response == 250
    assert b"smtp.gmail.com" in msg
    assert 0  # for demo purposes

def test_noop(smtp_connection):
    response, msg = smtp_connection.noop()
    assert response == 250
    assert 0  # for demo purposes
```

여기서 `test_ehlo`는 `smtp_connection` 픽스처 값이 필요합니다. pytest는 [`@pytest.fixture`](../reference/reference.md#pytest.fixture "pytest.fixture")로 마크된 `smtp_connection` 픽스처 함수를 찾아 호출합니다. 테스트를 실행하면 다음과 같습니다.

```pytest
$ pytest test_module.py
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 2 items

test_module.py FF                                                    [100%]

================================= FAILURES =================================
________________________________ test_ehlo _________________________________

smtp_connection = <smtplib.SMTP object at 0xdeadbeef0001>

    def test_ehlo(smtp_connection):
        response, msg = smtp_connection.ehlo()
        assert response == 250
        assert b"smtp.gmail.com" in msg
>       assert 0  # for demo purposes
        ^^^^^^^^
E       assert 0

test_module.py:7: AssertionError
________________________________ test_noop _________________________________

smtp_connection = <smtplib.SMTP object at 0xdeadbeef0001>

    def test_noop(smtp_connection):
        response, msg = smtp_connection.noop()
        assert response == 250
>       assert 0  # for demo purposes
        ^^^^^^^^
E       assert 0

test_module.py:13: AssertionError
========================= short test summary info ==========================
FAILED test_module.py::test_ehlo - assert 0
FAILED test_module.py::test_noop - assert 0
============================ 2 failed in 0.12s =============================
```

두 `assert 0`이 실패하는 것을 볼 수 있습니다. 더 중요한 점은 pytest가 트레이스백에 전달된 인수 값을 보여 주므로 **정확히 같은** `smtp_connection` 객체가 두 테스트 함수에 전달된 것도 볼 수 있다는 것입니다. 결과적으로 `smtp_connection`을 사용하는 두 테스트 함수는 같은 인스턴스를 재사용하므로 하나를 실행하는 것만큼 빠르게 실행됩니다.

세션 스코프 `smtp_connection` 인스턴스를 사용하고 싶다면 다음과 같이 선언하기만 하면 됩니다.

```python
@pytest.fixture(scope="session")
def smtp_connection():
    # the returned fixture value will be shared for
    # all tests requesting it
    ...
```

### 픽스처 스코프

픽스처는 테스트가 처음 요청할 때 만들어지고 `scope`에 따라 소멸합니다.

- `function`: 기본 스코프입니다. 테스트가 끝날 때 픽스처가 소멸합니다.
- `class`: 클래스의 마지막 테스트를 정리(teardown)할 때 픽스처가 소멸합니다.
- `module`: 모듈의 마지막 테스트를 정리할 때 픽스처가 소멸합니다.
- `package`: 픽스처가 정의된 패키지(그 안의 하위 패키지와 하위 디렉터리 포함)의 마지막 테스트를 정리할 때 픽스처가 소멸합니다.
- `session`: 테스트 세션이 끝날 때 픽스처가 소멸합니다.

참고

pytest는 한 번에 픽스처의 인스턴스 하나만 캐시합니다. 따라서 매개변수화된 픽스처를 사용하면 pytest가 해당 스코프에서 픽스처를 두 번 이상 호출할 수 있습니다.

### 동적 스코프

버전 5.2에 추가.

코드를 바꾸지 않고 픽스처의 스코프를 변경하고 싶은 경우가 있습니다. 이렇게 하려면 `scope`에 콜러블을 전달합니다. 콜러블은 유효한 스코프를 나타내는 문자열을 반환해야 하며, 픽스처를 정의할 때 한 번만 실행됩니다. 콜러블은 두 키워드 인수, 즉 문자열인 `fixture_name`과 설정 객체인 `config`로 호출됩니다.

이 기능은 도커 컨테이너를 띄우는 것처럼 준비에 시간이 걸리는 픽스처를 다룰 때 특히 유용합니다. 명령줄 인수를 사용해 환경에 따라 띄우는 컨테이너의 스코프를 제어할 수 있습니다. 아래 예제를 참고하세요.

```python
def determine_scope(fixture_name, config):
    if config.getoption("--keep-containers", None):
        return "session"
    return "function"

@pytest.fixture(scope=determine_scope)
def docker_container():
    yield spawn_container()
```

## 정리/클린업(픽스처 마무리라고도 함)

테스트를 실행할 때는 다른 테스트를 방해하지 않도록(또한 테스트 데이터가 산더미처럼 쌓여 시스템이 비대해지지 않도록) 테스트가 스스로 뒷정리를 하게 하는 것이 좋습니다. pytest의 픽스처는 매우 유용한 정리 시스템을 제공하며, 이를 통해 각 픽스처가 스스로 뒷정리하는 데 필요한 구체적인 단계를 정의할 수 있습니다.

이 시스템은 두 가지 방법으로 활용할 수 있습니다.

### 1. `yield` 픽스처(권장)

“yield” 픽스처는 `return` 대신 `yield`를 사용합니다. 이런 픽스처에서도 다른 픽스처와 마찬가지로 코드를 실행하고, 요청한 픽스처나 테스트에 객체를 돌려줄 수 있습니다. 차이점은 다음뿐입니다.

1. `return`이 `yield`로 바뀝니다.
2. 그 픽스처의 정리 코드는 `yield` *뒤에* 둡니다.

pytest는 픽스처의 선형 순서를 정한 뒤, 각 픽스처를 반환하거나 yield할 때까지 실행하고 목록의 다음 픽스처로 넘어가 같은 일을 반복합니다.

테스트가 끝나면 pytest는 픽스처 목록을 *역순으로* 되돌아가면서 yield한 픽스처를 하나씩 꺼내 `yield` 문 *뒤에* 있는 코드를 실행합니다.

간단한 예로 다음과 같은 기본적인 이메일 모듈을 살펴보겠습니다.

```python
# content of emaillib.py
class MailAdminClient:
    def create_user(self):
        return MailUser()

    def delete_user(self, user):
        # do some cleanup
        pass

class MailUser:
    def __init__(self):
        self.inbox = []

    def send_email(self, email, other):
        other.inbox.append(email)

    def clear_mailbox(self):
        self.inbox.clear()

class Email:
    def __init__(self, subject, body):
        self.subject = subject
        self.body = body
```

한 사용자가 다른 사용자에게 이메일을 보내는 동작을 테스트하고 싶다고 해 보겠습니다. 먼저 각 사용자를 만들고, 한 사용자가 다른 사용자에게 이메일을 보낸 다음, 마지막으로 상대 사용자가 받은 편지함에서 그 메시지를 받았는지 검증해야 합니다. 테스트를 실행한 뒤 정리하려면 상대 사용자를 삭제하기 전에 그 사용자의 우편함을 비워야 할 것입니다. 그렇지 않으면 시스템이 문제를 제기할 수 있습니다.

이를 코드로 작성하면 다음과 같습니다.

```python
# content of test_emaillib.py
from emaillib import Email, MailAdminClient

import pytest

@pytest.fixture
def mail_admin():
    return MailAdminClient()

@pytest.fixture
def sending_user(mail_admin):
    user = mail_admin.create_user()
    yield user
    mail_admin.delete_user(user)

@pytest.fixture
def receiving_user(mail_admin):
    user = mail_admin.create_user()
    yield user
    user.clear_mailbox()
    mail_admin.delete_user(user)

def test_email_received(sending_user, receiving_user):
    email = Email(subject="Hey!", body="How's it going?")
    sending_user.send_email(email, receiving_user)
    assert email in receiving_user.inbox
```

`receiving_user`는 준비 과정에서 마지막으로 실행되는 픽스처이므로 정리 과정에서는 가장 먼저 실행됩니다.

정리 쪽의 순서를 올바르게 맞추더라도 안전한 정리가 보장되지 않을 위험이 있습니다. 이 내용은 [안전한 정리](#safe-teardowns)에서 조금 더 자세히 다룹니다.

```pytest
$ pytest -q test_emaillib.py
.                                                                    [100%]
1 passed in 0.12s
```

#### yield 픽스처의 오류 처리

yield 픽스처가 yield하기 전에 예외를 일으키면 pytest는 그 yield 픽스처의 `yield` 문 뒤에 있는 정리 코드를 실행하려 하지 않습니다. 하지만 그 테스트를 위해 이미 성공적으로 실행된 모든 픽스처에 대해서는 평소처럼 정리를 시도합니다.

### 2. 파이널라이저를 직접 추가하기

yield 픽스처가 더 깔끔하고 간단한 방법으로 여겨지지만, 테스트의 [request-context](#request-context) 객체에 “파이널라이저” 함수를 직접 추가하는 다른 방법도 있습니다. yield 픽스처와 비슷한 결과를 얻을 수 있지만 코드가 조금 더 길어집니다.

이 방법을 사용하려면 정리 코드를 추가해야 하는 픽스처에서 (다른 픽스처를 요청하듯이) [request-context](#request-context) 객체를 요청한 다음, 정리 코드를 담은 콜러블을 그 객체의 `addfinalizer` 메서드에 전달해야 합니다.

하지만 주의해야 합니다. pytest는 파이널라이저가 추가되고 나면 그 뒤에 픽스처가 예외를 일으키더라도 파이널라이저를 실행하기 때문입니다. 따라서 필요 없는 상황에서 파이널라이저 코드가 실행되지 않게 하려면, 정리가 필요한 일을 픽스처가 실제로 한 다음에만 파이널라이저를 추가해야 합니다.

앞의 예제를 `addfinalizer` 메서드로 작성하면 다음과 같습니다.

```python
# content of test_emaillib.py
from emaillib import Email, MailAdminClient

import pytest

@pytest.fixture
def mail_admin():
    return MailAdminClient()

@pytest.fixture
def sending_user(mail_admin):
    user = mail_admin.create_user()
    yield user
    mail_admin.delete_user(user)

@pytest.fixture
def receiving_user(mail_admin, request):
    user = mail_admin.create_user()

    def delete_user():
        mail_admin.delete_user(user)

    request.addfinalizer(delete_user)
    return user

@pytest.fixture
def email(sending_user, receiving_user, request):
    _email = Email(subject="Hey!", body="How's it going?")
    sending_user.send_email(_email, receiving_user)

    def empty_mailbox():
        receiving_user.clear_mailbox()

    request.addfinalizer(empty_mailbox)
    return _email

def test_email_received(receiving_user, email):
    assert email in receiving_user.inbox
```

yield 픽스처보다 조금 더 길고 복잡하지만, 곤란한 상황에서 활용할 수 있는 세밀한 기능을 제공합니다.

```pytest
$ pytest -q test_emaillib.py
.                                                                    [100%]
1 passed in 0.12s
```

#### 파이널라이저 순서에 대한 참고 사항

파이널라이저는 후입선출 순서로 실행됩니다. yield 픽스처의 경우 가장 먼저 실행되는 정리 코드는 가장 오른쪽 픽스처, 즉 마지막 테스트 매개변수의 것입니다.

```python
# content of test_finalizers.py
import pytest

def test_bar(fix_w_yield1, fix_w_yield2):
    print("test_bar")

@pytest.fixture
def fix_w_yield1():
    yield
    print("after_yield_1")

@pytest.fixture
def fix_w_yield2():
    yield
    print("after_yield_2")
```

```pytest
$ pytest -s test_finalizers.py
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 1 item

test_finalizers.py test_bar
.after_yield_2
after_yield_1

============================ 1 passed in 0.12s =============================
```

파이널라이저의 경우 가장 먼저 실행되는 픽스처는 `request.addfinalizer`를 마지막으로 호출한 것입니다.

```python
# content of test_finalizers.py
from functools import partial
import pytest

@pytest.fixture
def fix_w_finalizers(request):
    request.addfinalizer(partial(print, "finalizer_2"))
    request.addfinalizer(partial(print, "finalizer_1"))

def test_bar(fix_w_finalizers):
    print("test_bar")
```

```pytest
$ pytest -s test_finalizers.py
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 1 item

test_finalizers.py test_bar
.finalizer_1
finalizer_2

============================ 1 passed in 0.12s =============================
```

이는 yield 픽스처가 내부적으로 `addfinalizer`를 사용하기 때문입니다. 픽스처가 실행되면 `addfinalizer`가 제너레이터를 재개하는 함수를 등록하고, 이 함수가 다시 정리 코드를 호출합니다.

## 안전한 정리

pytest의 픽스처 시스템은 *매우* 강력하지만 결국 컴퓨터가 실행하는 것이므로, 우리가 던지는 모든 것을 안전하게 정리하는 방법까지 알아내지는 못합니다. 주의하지 않으면 엉뚱한 곳에서 발생한 오류 때문에 테스트의 흔적이 남을 수 있고, 이는 곧바로 또 다른 문제를 일으킬 수 있습니다.

예를 들어 (위의 메일 예제를 바탕으로 한) 다음 테스트를 살펴보세요.

```python
# content of test_emaillib.py
from emaillib import Email, MailAdminClient

import pytest

@pytest.fixture
def setup():
    mail_admin = MailAdminClient()
    sending_user = mail_admin.create_user()
    receiving_user = mail_admin.create_user()
    email = Email(subject="Hey!", body="How's it going?")
    sending_user.send_email(email, receiving_user)
    yield receiving_user, email
    receiving_user.clear_mailbox()
    mail_admin.delete_user(sending_user)
    mail_admin.delete_user(receiving_user)

def test_email_received(setup):
    receiving_user, email = setup
    assert email in receiving_user.inbox
```

이 버전은 훨씬 간결하지만 읽기 더 어렵고, 픽스처 이름이 그다지 설명적이지 않으며, 어떤 픽스처도 쉽게 재사용할 수 없습니다.

더 심각한 문제도 있습니다. 준비 과정의 단계 중 하나라도 예외를 일으키면 정리 코드가 전혀 실행되지 않습니다.

yield 픽스처 대신 `addfinalizer` 메서드를 사용하는 방법도 있지만, 꽤 복잡하고 유지보수하기 어려워질 수 있습니다(게다가 더 이상 간결하지도 않습니다).

```pytest
$ pytest -q test_emaillib.py
.                                                                    [100%]
1 passed in 0.12s
```

### 안전한 픽스처 구조

가장 안전하고 단순한 픽스처 구조를 만들려면, [위의 이메일 예제](#yield-fixtures)에서 본 것처럼 픽스처마다 상태를 변경하는 동작을 하나만 하도록 제한하고 그 동작을 정리 코드와 함께 묶어야 합니다.

상태를 변경하는 작업이 실패했는데도 상태가 바뀌어 있을 가능성은 무시할 수 있을 만큼 작습니다. 이런 작업은 대부분 [트랜잭션](https://en.wikipedia.org/wiki/Transaction_processing) 기반인 경향이 있기 때문입니다(적어도 상태가 남을 수 있는 수준의 테스트에서는 그렇습니다). 따라서 성공한 모든 상태 변경 동작을 별도의 픽스처 함수로 옮기고, 실패할 수 있는 다른 상태 변경 동작과 분리해 확실히 정리되게 하면, 테스트가 테스트 환경을 원래 상태로 되돌려 놓을 가능성이 가장 높아집니다.

예를 들어 로그인 페이지가 있는 웹사이트가 있고, 사용자를 생성할 수 있는 관리자 API에 접근할 수 있다고 해 보겠습니다. 테스트에서 하려는 일은 다음과 같습니다.

1. 관리자 API로 사용자를 만듭니다
2. Selenium으로 브라우저를 실행합니다
3. 사이트의 로그인 페이지로 이동합니다
4. 만든 사용자로 로그인합니다
5. 랜딩 페이지의 헤더에 사용자의 이름이 있는지 검증합니다

시스템에 그 사용자를 남겨 두거나 브라우저 세션을 계속 실행 중인 상태로 두고 싶지 않으므로, 이를 만드는 픽스처가 스스로 뒷정리하도록 해야 합니다.

이를 코드로 작성하면 다음과 같습니다.

참고

이 예제에서 일부 픽스처(예: `base_url`과 `admin_credentials`)는 다른 곳에 있다고 암묵적으로 가정합니다. 따라서 지금은 이 픽스처들이 존재하며 단지 여기서 살펴보지 않을 뿐이라고 가정하겠습니다.

```python
from uuid import uuid4
from urllib.parse import urljoin

from selenium.webdriver import Chrome
import pytest

from src.utils.pages import LoginPage, LandingPage
from src.utils import AdminApiClient
from src.utils.data_types import User

@pytest.fixture
def admin_client(base_url, admin_credentials):
    return AdminApiClient(base_url, **admin_credentials)

@pytest.fixture
def user(admin_client):
    _user = User(name="Susan", username=f"testuser-{uuid4()}", password="P4$$word")
    admin_client.create_user(_user)
    yield _user
    admin_client.delete_user(_user)

@pytest.fixture
def driver():
    _driver = Chrome()
    yield _driver
    _driver.quit()

@pytest.fixture
def login(driver, base_url, user):
    driver.get(urljoin(base_url, "/login"))
    page = LoginPage(driver)
    page.login(user)

@pytest.fixture
def landing_page(driver, login):
    return LandingPage(driver)

def test_name_on_landing_page_after_login(landing_page, user):
    assert landing_page.header == f"Welcome, {user.name}!"
```

의존성이 배치된 방식 때문에 `user` 픽스처가 `driver` 픽스처보다 먼저 실행될지는 분명하지 않습니다. 하지만 괜찮습니다. 두 작업은 원자적이며, 테스트의 사건 순서는 여전히 [선형화 가능(linearizable)](https://en.wikipedia.org/wiki/Linearizability)하므로 어느 것이 먼저 실행되는지는 중요하지 않기 때문입니다. *정말* 중요한 것은 어느 것이 먼저 실행되든, 둘 중 하나는 예외를 일으키고 다른 하나는 그렇지 않더라도 둘 다 아무것도 남기지 않는다는 점입니다. `driver`가 `user`보다 먼저 실행되고 `user`가 예외를 일으키면 드라이버는 그래도 종료되며 사용자는 만들어지지 않습니다. `driver`가 예외를 일으킨 쪽이라면 드라이버는 시작되지 않고 사용자도 만들어지지 않습니다.

## 여러 `assert` 문을 안전하게 실행하기

준비 작업을 모두 마친 뒤 여러 assert를 실행하고 싶을 때가 있습니다. 더 복잡한 시스템에서는 동작 하나가 여러 결과를 일으킬 수 있으므로 자연스러운 일입니다. pytest에는 이를 편리하게 처리하는 방법이 있으며, 지금까지 살펴본 내용 여러 가지를 결합합니다.

더 큰 스코프로 올린 다음 **실행(act)** 단계를 autouse 픽스처로 정의하고, 마지막으로 모든 픽스처가 그 상위 스코프를 대상으로 하게 만들기만 하면 됩니다.

[위의 예제](#safe-fixture-structure)를 가져와 조금 수정해 보겠습니다. 헤더의 환영 메시지를 확인하는 것 외에 로그아웃 버튼과 사용자 프로필 링크도 확인하고 싶다고 해 보겠습니다.

이 모든 단계를 다시 반복하지 않고 여러 assert를 실행하려면 어떻게 구성하면 되는지 살펴보겠습니다.

참고

이 예제에서 일부 픽스처(예: `base_url`과 `admin_credentials`)는 다른 곳에 있다고 암묵적으로 가정합니다. 따라서 지금은 이 픽스처들이 존재하며 단지 여기서 살펴보지 않을 뿐이라고 가정하겠습니다.

```python
# contents of tests/end_to_end/test_login.py
from uuid import uuid4
from urllib.parse import urljoin

from selenium.webdriver import Chrome
import pytest

from src.utils.pages import LoginPage, LandingPage
from src.utils import AdminApiClient
from src.utils.data_types import User

@pytest.fixture(scope="class")
def admin_client(base_url, admin_credentials):
    return AdminApiClient(base_url, **admin_credentials)

@pytest.fixture(scope="class")
def user(admin_client):
    _user = User(name="Susan", username=f"testuser-{uuid4()}", password="P4$$word")
    admin_client.create_user(_user)
    yield _user
    admin_client.delete_user(_user)

@pytest.fixture(scope="class")
def driver():
    _driver = Chrome()
    yield _driver
    _driver.quit()

@pytest.fixture(scope="class")
def landing_page(driver, login):
    return LandingPage(driver)

class TestLandingPageSuccess:
    @pytest.fixture(scope="class", autouse=True)
    @classmethod
    def login(cls, driver, base_url, user):
        driver.get(urljoin(base_url, "/login"))
        page = LoginPage(driver)
        page.login(user)

    def test_name_in_header(self, landing_page, user):
        assert landing_page.header == f"Welcome, {user.name}!"

    def test_sign_out_button(self, landing_page):
        assert landing_page.sign_out_button.is_displayed()

    def test_profile_link(self, landing_page, user):
        profile_href = urljoin(base_url, f"/profile?id={user.profile_id}")
        assert landing_page.profile_link.get_attribute("href") == profile_href
```

메서드 시그니처에서 `self`는 형식상 참조할 뿐이라는 점에 주목하세요. `unittest.TestCase` 프레임워크와 달리 어떤 상태도 실제 테스트 클래스에 묶여 있지 않습니다. 모든 것은 pytest 픽스처 시스템이 관리합니다.

각 메서드는 순서를 걱정할 필요 없이 실제로 필요한 픽스처만 요청하면 됩니다. **실행** 픽스처가 autouse 픽스처이고, 다른 모든 픽스처가 자신보다 먼저 실행되게 했기 때문입니다. 더 이상 일어나야 할 상태 변경이 없으므로 테스트는 다른 테스트를 방해할 위험 없이 상태를 변경하지 않는 조회를 원하는 만큼 할 수 있습니다.

`login` 픽스처도 클래스 안에 정의되어 있습니다. 모듈의 다른 테스트가 모두 성공적인 로그인을 기대하는 것은 아니며, 다른 테스트 클래스에서는 **실행** 단계를 조금 다르게 처리해야 할 수도 있기 때문입니다. 예를 들어 잘못된 자격 증명을 제출하는 다른 테스트 시나리오를 작성하고 싶다면 테스트 파일에 다음과 같은 코드를 추가할 수 있습니다.

```python
class TestLandingPageBadCredentials:
    @pytest.fixture(scope="class")
    @classmethod
    def faux_user(cls, user):
        _user = deepcopy(user)
        _user.password = "badpass"
        return _user

    def test_raises_bad_credentials_exception(self, login_page, faux_user):
        with pytest.raises(BadCredentialsException):
            login_page.login(faux_user)
```

## 픽스처는 요청한 테스트 컨텍스트를 살펴볼 수 있습니다

픽스처 함수는 [`request`](../reference/reference.md#pytest.FixtureRequest "_pytest.fixtures.FixtureRequest") 객체를 받아 “요청한” 테스트 함수, 클래스, 모듈 컨텍스트를 살펴볼 수 있습니다. 앞의 `smtp_connection` 픽스처 예제를 더 확장해, 픽스처를 사용하는 테스트 모듈에서 선택적인 서버 URL을 읽어 보겠습니다.

```python
# content of conftest.py
import smtplib

import pytest

@pytest.fixture(scope="module")
def smtp_connection(request):
    server = getattr(request.module, "smtpserver", "smtp.gmail.com")
    smtp_connection = smtplib.SMTP(server, 587, timeout=5)
    yield smtp_connection
    print(f"finalizing {smtp_connection} ({server})")
    smtp_connection.close()
```

`request.module` 어트리뷰트를 사용해 테스트 모듈에서 `smtpserver` 어트리뷰트를 선택적으로 얻습니다. 다시 실행해 보면 크게 달라진 점은 없습니다.

```pytest
$ pytest -s -q --tb=no test_module.py
FFfinalizing <smtplib.SMTP object at 0xdeadbeef0002> (smtp.gmail.com)

========================= short test summary info ==========================
FAILED test_module.py::test_ehlo - assert 0
FAILED test_module.py::test_noop - assert 0
2 failed in 0.12s
```

모듈 네임스페이스에 실제로 서버 URL을 설정하는 다른 테스트 모듈을 빠르게 만들어 보겠습니다.

```python
# content of test_anothersmtp.py

smtpserver = "mail.python.org"  # will be read by smtp fixture

def test_showhelo(smtp_connection):
    assert 0, smtp_connection.helo()
```

실행하면 다음과 같습니다.

```pytest
$ pytest -qq --tb=short test_anothersmtp.py
F                                                                    [100%]
================================= FAILURES =================================
______________________________ test_showhelo _______________________________
test_anothersmtp.py:6: in test_showhelo
    assert 0, smtp_connection.helo()
E   AssertionError: (250, b'mail.python.org')
E   assert 0
------------------------- Captured stdout teardown -------------------------
finalizing <smtplib.SMTP object at 0xdeadbeef0003> (mail.python.org)
========================= short test summary info ==========================
FAILED test_anothersmtp.py::test_showhelo - AssertionError: (250, b'mail....
```

짜잔! `smtp_connection` 픽스처 함수가 모듈 네임스페이스에서 메일 서버 이름을 가져왔습니다.

## 마커를 사용해 픽스처에 데이터 전달하기

[`request`](../reference/reference.md#pytest.FixtureRequest "_pytest.fixtures.FixtureRequest") 객체를 사용하면 픽스처는 테스트 함수에 적용된 마커에도 접근할 수 있습니다. 이는 테스트에서 픽스처로 데이터를 전달할 때 유용합니다.

```python
import pytest

@pytest.fixture
def fixt(request):
    marker = request.node.get_closest_marker("fixt_data")
    if marker is None:
        # Handle missing marker in some way...
        data = None
    else:
        data = marker.args[0]

    # Do something with the data
    return data

@pytest.mark.fixt_data(42)
def test_fixt(fixt):
    assert fixt == 42
```

## 픽스처로서의 팩토리

“픽스처로서의 팩토리(factory as fixture)” 패턴은 한 테스트에서 픽스처의 결과가 여러 번 필요한 상황에 도움이 됩니다. 픽스처는 데이터를 직접 반환하는 대신 데이터를 생성하는 함수를 반환합니다. 그러면 테스트에서 이 함수를 여러 번 호출할 수 있습니다.

팩토리는 필요에 따라 매개변수를 가질 수 있습니다.

```python
@pytest.fixture
def make_customer_record():
    def _make_customer_record(name):
        return {"name": name, "orders": []}

    return _make_customer_record

def test_customer_records(make_customer_record):
    customer_1 = make_customer_record("Lisa")
    customer_2 = make_customer_record("Mike")
    customer_3 = make_customer_record("Meredith")
```

팩토리가 만든 데이터를 관리해야 한다면 픽스처가 처리할 수 있습니다.

```python
@pytest.fixture
def make_customer_record():
    created_records = []

    def _make_customer_record(name):
        record = models.Customer(name=name, orders=[])
        created_records.append(record)
        return record

    yield _make_customer_record

    for record in created_records:
        record.destroy()

def test_customer_records(make_customer_record):
    customer_1 = make_customer_record("Lisa")
    customer_2 = make_customer_record("Mike")
    customer_3 = make_customer_record("Meredith")
```

## 픽스처 매개변수화하기

픽스처 함수는 매개변수화할 수 있습니다. 이 경우 픽스처 함수는 여러 번 호출되며, 그때마다 의존하는 테스트 집합, 즉 이 픽스처에 의존하는 테스트들을 실행합니다. 테스트 함수는 대개 자신이 다시 실행된다는 것을 알 필요가 없습니다. 픽스처 매개변수화는 여러 방식으로 설정할 수 있는 컴포넌트에 대해 빠짐없는 기능 테스트를 작성하는 데 도움이 됩니다.

앞의 예제를 확장해, 픽스처에 표시를 하여 `smtp_connection` 픽스처 인스턴스를 두 개 만들고 그 픽스처를 사용하는 모든 테스트가 두 번 실행되게 할 수 있습니다. 픽스처 함수는 특별한 [`request`](../reference/reference.md#pytest.FixtureRequest "pytest.FixtureRequest") 객체를 통해 각 매개변수에 접근합니다.

```python
# content of conftest.py
import smtplib

import pytest

@pytest.fixture(scope="module", params=["smtp.gmail.com", "mail.python.org"])
def smtp_connection(request):
    smtp_connection = smtplib.SMTP(request.param, 587, timeout=5)
    yield smtp_connection
    print(f"finalizing {smtp_connection}")
    smtp_connection.close()
```

주요 변경 사항은 [`@pytest.fixture`](../reference/reference.md#pytest.fixture "pytest.fixture")에 `params`를 선언한 것입니다. 이는 값의 리스트로, 각 값마다 픽스처 함수가 실행되며 `request.param`으로 값에 접근할 수 있습니다. 테스트 함수 코드는 바꿀 필요가 없습니다. 한 번 더 실행해 보겠습니다.

```pytest
$ pytest -q test_module.py
FFFF                                                                 [100%]
================================= FAILURES =================================
________________________ test_ehlo[smtp.gmail.com] _________________________

smtp_connection = <smtplib.SMTP object at 0xdeadbeef0004>

    def test_ehlo(smtp_connection):
        response, msg = smtp_connection.ehlo()
        assert response == 250
        assert b"smtp.gmail.com" in msg
>       assert 0  # for demo purposes
        ^^^^^^^^
E       assert 0

test_module.py:7: AssertionError
________________________ test_noop[smtp.gmail.com] _________________________

smtp_connection = <smtplib.SMTP object at 0xdeadbeef0004>

    def test_noop(smtp_connection):
        response, msg = smtp_connection.noop()
        assert response == 250
>       assert 0  # for demo purposes
        ^^^^^^^^
E       assert 0

test_module.py:13: AssertionError
________________________ test_ehlo[mail.python.org] ________________________

smtp_connection = <smtplib.SMTP object at 0xdeadbeef0005>

    def test_ehlo(smtp_connection):
        response, msg = smtp_connection.ehlo()
        assert response == 250
>       assert b"smtp.gmail.com" in msg
E       AssertionError: assert b'smtp.gmail.com' in b'mail.python.org\nPIPELINING\nSIZE 51200000\nETRN\nSTARTTLS\nAUTH DIGEST-MD5 NTLM CRAM-MD5\nENHANCEDSTATUSCODES\n8BITMIME\nDSN\nSMTPUTF8\nCHUNKING'

test_module.py:6: AssertionError
-------------------------- Captured stdout setup ---------------------------
finalizing <smtplib.SMTP object at 0xdeadbeef0004>
________________________ test_noop[mail.python.org] ________________________

smtp_connection = <smtplib.SMTP object at 0xdeadbeef0005>

    def test_noop(smtp_connection):
        response, msg = smtp_connection.noop()
        assert response == 250
>       assert 0  # for demo purposes
        ^^^^^^^^
E       assert 0

test_module.py:13: AssertionError
------------------------- Captured stdout teardown -------------------------
finalizing <smtplib.SMTP object at 0xdeadbeef0005>
========================= short test summary info ==========================
FAILED test_module.py::test_ehlo[smtp.gmail.com] - assert 0
FAILED test_module.py::test_noop[smtp.gmail.com] - assert 0
FAILED test_module.py::test_ehlo[mail.python.org] - AssertionError: asser...
FAILED test_module.py::test_noop[mail.python.org] - assert 0
4 failed in 0.12s
```

두 테스트 함수가 서로 다른 `smtp_connection` 인스턴스에 대해 각각 두 번씩 실행된 것을 볼 수 있습니다. 또한 `mail.python.org` 연결에서는 실제로 받은 것과 다른 서버 문자열을 기대하므로 `test_ehlo`에서 두 번째 테스트가 실패한다는 점도 볼 수 있습니다.

pytest는 매개변수화된 픽스처의 각 픽스처 값에 대해 테스트 ID가 되는 문자열을 만듭니다. 위 예제에서는 `test_ehlo[smtp.gmail.com]`과 `test_ehlo[mail.python.org]`가 그것입니다. 이 ID는 [`-k`](../reference/reference.md#cmdoption-k)와 함께 사용해 실행할 특정 케이스를 선택할 수 있으며, 실패했을 때 어느 케이스인지 식별해 주기도 합니다. [`--collect-only`](../reference/reference.md#cmdoption-collect-only)와 함께 pytest를 실행하면 생성된 ID를 볼 수 있습니다.

숫자, 문자열, 불리언, `None`은 일반적인 문자열 표현이 테스트 ID에 사용됩니다. 다른 객체에 대해서는 pytest가 인수 이름을 바탕으로 문자열을 만듭니다. `ids` 키워드 인수를 사용하면 특정 픽스처 값의 테스트 ID에 사용할 문자열을 사용자 지정할 수 있습니다.

```python
# content of test_ids.py
import pytest

@pytest.fixture(params=[0, 1], ids=["spam", "ham"])
def a(request):
    return request.param

def test_a(a):
    pass

def idfn(fixture_value):
    if fixture_value == 0:
        return "eggs"
    else:
        return None

@pytest.fixture(params=[0, 1], ids=idfn)
def b(request):
    return request.param

def test_b(b):
    pass
```

위 예제는 `ids`가 사용할 문자열의 리스트이거나, 픽스처 값으로 호출되어 사용할 문자열을 반환하는 함수일 수 있음을 보여 줍니다. 후자의 경우 함수가 `None`을 반환하면 pytest가 자동 생성한 ID를 사용합니다.

위 테스트를 실행하면 다음 테스트 ID가 사용됩니다.

```pytest
$ pytest --collect-only
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 12 items

<Dir fixtures.rst-237>
  <Module test_anothersmtp.py>
    <Function test_showhelo[smtp.gmail.com]>
    <Function test_showhelo[mail.python.org]>
  <Module test_emaillib.py>
    <Function test_email_received>
  <Module test_finalizers.py>
    <Function test_bar>
  <Module test_ids.py>
    <Function test_a[spam]>
    <Function test_a[ham]>
    <Function test_b[eggs]>
    <Function test_b[1]>
  <Module test_module.py>
    <Function test_ehlo[smtp.gmail.com]>
    <Function test_noop[smtp.gmail.com]>
    <Function test_ehlo[mail.python.org]>
    <Function test_noop[mail.python.org]>

======================= 12 tests collected in 0.12s ========================
```

## 매개변수화된 픽스처에 마크 사용하기

[@pytest.mark.parametrize](parametrize.md#pytest-mark-parametrize)에서와 같은 방식으로, [`pytest.param()`](../reference/reference.md#pytest.param "pytest.param")을 사용해 매개변수화된 픽스처의 값 집합에 마크를 적용할 수 있습니다.

예제:

```python
# content of test_fixture_marks.py
import pytest

@pytest.fixture(params=[0, 1, pytest.param(2, marks=pytest.mark.skip)])
def data_set(request):
    return request.param

def test_data(data_set):
    pass
```

이 테스트를 실행하면 값이 `2`인 `data_set` 호출을 *건너뜁니다*.

```pytest
$ pytest test_fixture_marks.py -v
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y -- $PYTHON_PREFIX/bin/python
cachedir: .pytest_cache
rootdir: /home/sweet/project
collecting ... collected 3 items

test_fixture_marks.py::test_data[0] PASSED                           [ 33%]
test_fixture_marks.py::test_data[1] PASSED                           [ 66%]
test_fixture_marks.py::test_data[2] SKIPPED (unconditional skip)     [100%]

======================= 2 passed, 1 skipped in 0.12s =======================
```

## 모듈성: 픽스처 함수에서 픽스처 사용하기

테스트 함수에서 픽스처를 사용하는 것 외에, 픽스처 함수 자체도 다른 픽스처를 사용할 수 있습니다. 이는 픽스처를 모듈식으로 설계하는 데 도움이 되며, 프레임워크별 픽스처를 여러 프로젝트에서 재사용할 수 있게 해 줍니다. 간단한 예로 앞의 예제를 확장해, 이미 정의한 `smtp_connection` 자원을 넣은 `app` 객체를 만들어 보겠습니다.

```python
# content of test_appsetup.py

import pytest

class App:
    def __init__(self, smtp_connection):
        self.smtp_connection = smtp_connection

@pytest.fixture(scope="module")
def app(smtp_connection):
    return App(smtp_connection)

def test_smtp_connection_exists(app):
    assert app.smtp_connection
```

여기서는 앞서 정의한 `smtp_connection` 픽스처를 받아 `App` 객체를 만드는 `app` 픽스처를 선언합니다. 실행해 보겠습니다.

```pytest
$ pytest -v test_appsetup.py
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y -- $PYTHON_PREFIX/bin/python
cachedir: .pytest_cache
rootdir: /home/sweet/project
collecting ... collected 2 items

test_appsetup.py::test_smtp_connection_exists[smtp.gmail.com] PASSED [ 50%]
test_appsetup.py::test_smtp_connection_exists[mail.python.org] PASSED [100%]

============================ 2 passed in 0.12s =============================
```

`smtp_connection`이 매개변수화되어 있으므로 테스트는 서로 다른 두 `App` 인스턴스와 각각의 smtp 서버로 두 번 실행됩니다. pytest가 픽스처 의존성 그래프를 완전히 분석하므로 `app` 픽스처가 `smtp_connection`의 매개변수화를 알 필요는 없습니다.

`app` 픽스처는 `module` 스코프이며 모듈 스코프의 `smtp_connection` 픽스처를 사용한다는 점에 유의하세요. `smtp_connection`이 `session` 스코프에서 캐시되더라도 이 예제는 여전히 동작합니다. 픽스처가 “더 넓은” 스코프의 픽스처를 사용하는 것은 괜찮지만 그 반대는 안 됩니다. 세션 스코프 픽스처가 모듈 스코프 픽스처를 의미 있게 사용할 수는 없습니다.

## 픽스처 인스턴스별 테스트 자동 묶기

pytest는 테스트를 실행하는 동안 활성 상태인 픽스처의 수를 최소화합니다. 매개변수화된 픽스처가 있으면 그 픽스처를 사용하는 모든 테스트가 먼저 한 인스턴스로 실행되고, 다음 픽스처 인스턴스를 만들기 전에 파이널라이저가 호출됩니다. 무엇보다도 이 방식은 전역 상태를 만들고 사용하는 애플리케이션을 테스트하기 쉽게 해 줍니다.

다음 예제는 매개변수화된 픽스처 두 개를 사용하며, 그중 하나는 모듈 단위 스코프입니다. 모든 함수는 준비/정리 흐름을 보여 주기 위해 `print`를 호출합니다.

```python
# content of test_module.py
import pytest

@pytest.fixture(scope="module", params=["mod1", "mod2"])
def modarg(request):
    param = request.param
    print("  SETUP modarg", param)
    yield param
    print("  TEARDOWN modarg", param)

@pytest.fixture(scope="function", params=[1, 2])
def otherarg(request):
    param = request.param
    print("  SETUP otherarg", param)
    yield param
    print("  TEARDOWN otherarg", param)

def test_0(otherarg):
    print("  RUN test0 with otherarg", otherarg)

def test_1(modarg):
    print("  RUN test1 with modarg", modarg)

def test_2(otherarg, modarg):
    print(f"  RUN test2 with otherarg {otherarg} and modarg {modarg}")
```

상세 모드로 테스트를 실행하고 print 출력을 살펴보겠습니다.

```pytest
$ pytest -v -s test_module.py
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y -- $PYTHON_PREFIX/bin/python
cachedir: .pytest_cache
rootdir: /home/sweet/project
collecting ... collected 8 items

test_module.py::test_0[1]   SETUP otherarg 1
  RUN test0 with otherarg 1
PASSED  TEARDOWN otherarg 1

test_module.py::test_0[2]   SETUP otherarg 2
  RUN test0 with otherarg 2
PASSED  TEARDOWN otherarg 2

test_module.py::test_1[mod1]   SETUP modarg mod1
  RUN test1 with modarg mod1
PASSED
test_module.py::test_2[mod1-1]   SETUP otherarg 1
  RUN test2 with otherarg 1 and modarg mod1
PASSED  TEARDOWN otherarg 1

test_module.py::test_2[mod1-2]   SETUP otherarg 2
  RUN test2 with otherarg 2 and modarg mod1
PASSED  TEARDOWN otherarg 2

test_module.py::test_1[mod2]   TEARDOWN modarg mod1
  SETUP modarg mod2
  RUN test1 with modarg mod2
PASSED
test_module.py::test_2[mod2-1]   SETUP otherarg 1
  RUN test2 with otherarg 1 and modarg mod2
PASSED  TEARDOWN otherarg 1

test_module.py::test_2[mod2-2]   SETUP otherarg 2
  RUN test2 with otherarg 2 and modarg mod2
PASSED  TEARDOWN otherarg 2
  TEARDOWN modarg mod2

============================ 8 passed in 0.12s =============================
```

매개변수화된 모듈 스코프 `modarg` 자원 때문에 “활성” 자원이 가능한 한 적어지도록 테스트 실행 순서가 정해진 것을 볼 수 있습니다. 매개변수화된 `mod1` 자원의 파이널라이저는 `mod2` 자원을 준비하기 전에 실행되었습니다.

특히 test_0은 완전히 독립적이며 가장 먼저 끝난다는 점에 주목하세요. 그다음 test_1이 `mod1`로, test_2가 `mod1`로, 이어서 test_1이 `mod2`로, 마지막으로 test_2가 `mod2`로 실행됩니다.

매개변수화된 (함수 스코프) `otherarg` 자원은 이를 사용하는 모든 테스트의 앞에서 준비되고 뒤에서 정리되었습니다.

## `usefixtures`로 클래스와 모듈에서 픽스처 사용하기

테스트 함수가 픽스처 객체에 직접 접근할 필요가 없는 경우도 있습니다. 예를 들어 테스트가 빈 디렉터리를 현재 작업 디렉터리로 삼아 동작해야 하지만 구체적으로 어떤 디렉터리인지는 상관없을 수 있습니다. 다음은 표준 [`tempfile`](../../python/library/tempfile.md#module-tempfile "(python에서)")과 pytest 픽스처를 사용해 이를 구현하는 방법입니다. 픽스처를 만드는 코드는 `conftest.py` 파일로 분리합니다.

```python
# content of conftest.py

import os
import tempfile

import pytest

@pytest.fixture
def cleandir():
    with tempfile.TemporaryDirectory() as newpath:
        old_cwd = os.getcwd()
        os.chdir(newpath)
        yield
        os.chdir(old_cwd)
```

그리고 테스트 모듈에서 `usefixtures` 마커로 이 픽스처를 사용한다고 선언합니다.

```python
# content of test_setenv.py
import os

import pytest

@pytest.mark.usefixtures("cleandir")
class TestDirectoryInit:
    def test_cwd_starts_empty(self):
        assert os.listdir(os.getcwd()) == []
        with open("myfile", "w", encoding="utf-8") as f:
            f.write("hello")

    def test_cwd_again_starts_empty(self):
        assert os.listdir(os.getcwd()) == []
```

`usefixtures` 마커가 있으므로, 각 테스트 메서드에 “cleandir” 함수 인수를 지정한 것과 똑같이 각 테스트 메서드를 실행할 때 `cleandir` 픽스처가 필요해집니다. 픽스처가 활성화되고 테스트가 통과하는지 실행해서 확인해 보겠습니다.

```pytest
$ pytest -q
..                                                                   [100%]
2 passed in 0.12s
```

다음과 같이 여러 픽스처를 지정할 수 있습니다.

```python
@pytest.mark.usefixtures("cleandir", "anotherfixture")
def test(): ...
```

[`pytestmark`](../reference/reference.md#globalvar-pytestmark)를 사용해 테스트 모듈 수준에서 픽스처 사용을 지정할 수도 있습니다.

```python
pytestmark = pytest.mark.usefixtures("cleandir")
```

프로젝트의 모든 테스트에 필요한 픽스처를 설정 파일에 넣을 수도 있습니다.

```toml
# content of pytest.toml
[pytest]
usefixtures = ["cleandir"]
```

경고

`@pytest.mark.usefixtures`는 **픽스처 함수**에 사용할 수 없습니다. 예를 들어 다음은 오류입니다.

```python
@pytest.mark.usefixtures("my_other_fixture")
@pytest.fixture
def my_fixture_that_sadly_wont_use_my_other_fixture(): ...
```

## 여러 수준에서 픽스처 재정의하기

비교적 큰 테스트 스위트에서는 특정 테스트 모듈이나 디렉터리 안에서 동작을 보강하거나 변경하기 위해 픽스처를 *재정의*하고 싶을 수 있습니다.

### 디렉터리(conftest) 수준에서 픽스처 재정의하기

테스트 파일 구조가 다음과 같다고 해 보겠습니다.

```python
tests/
    conftest.py
        # content of tests/conftest.py
        import pytest

        @pytest.fixture
        def username():
            return 'username'

    test_something.py
        # content of tests/test_something.py
        def test_username(username):
            assert username == 'username'

    subdir/
        conftest.py
            # content of tests/subdir/conftest.py
            import pytest

            @pytest.fixture
            def username(username):
                return 'overridden-' + username

        test_something_else.py
            # content of tests/subdir/test_something_else.py
            def test_username(username):
                assert username == 'overridden-username'
```

보다시피 특정 테스트 디렉터리 수준에서 같은 이름의 픽스처를 재정의할 수 있습니다. 위 예제에서처럼 `overriding` 픽스처에서 `base` 또는 `super` 픽스처에 쉽게 접근할 수 있습니다.

### 테스트 모듈 수준에서 픽스처 재정의하기

테스트 파일 구조가 다음과 같다고 해 보겠습니다.

```python
tests/
    conftest.py
        # content of tests/conftest.py
        import pytest

        @pytest.fixture
        def username():
            return 'username'

    test_something.py
        # content of tests/test_something.py
        import pytest

        @pytest.fixture
        def username(username):
            return 'overridden-' + username

        def test_username(username):
            assert username == 'overridden-username'

    test_something_else.py
        # content of tests/test_something_else.py
        import pytest

        @pytest.fixture
        def username(username):
            return 'overridden-else-' + username

        def test_username(username):
            assert username == 'overridden-else-username'
```

위 예제처럼 특정 테스트 모듈에서 같은 이름의 픽스처를 재정의할 수 있습니다.

### 직접 테스트 매개변수화로 픽스처 재정의하기

테스트 파일 구조가 다음과 같다고 해 보겠습니다.

```python
tests/
    conftest.py
        # content of tests/conftest.py
        import pytest

        @pytest.fixture
        def username():
            return 'username'

        @pytest.fixture
        def other_username(username):
            return 'other-' + username

    test_something.py
        # content of tests/test_something.py
        import pytest

        @pytest.mark.parametrize('username', ['directly-overridden-username'])
        def test_username(username):
            assert username == 'directly-overridden-username'

        @pytest.mark.parametrize('username', ['directly-overridden-username-other'])
        def test_username_other(other_username):
            assert other_username == 'other-directly-overridden-username-other'
```

위 예제에서는 테스트 매개변수 값이 픽스처 값을 재정의합니다. 테스트가 픽스처를 직접 사용하지 않더라도(함수 원형에 적지 않더라도) 이런 방식으로 픽스처의 값을 재정의할 수 있습니다.

### 매개변수화된 픽스처를 매개변수화되지 않은 픽스처로 재정의하기와 그 반대

테스트 파일 구조가 다음과 같다고 해 보겠습니다.

```python
tests/
    conftest.py
        # content of tests/conftest.py
        import pytest

        @pytest.fixture(params=['one', 'two', 'three'])
        def parametrized_username(request):
            return request.param

        @pytest.fixture
        def non_parametrized_username(request):
            return 'username'

    test_something.py
        # content of tests/test_something.py
        import pytest

        @pytest.fixture
        def parametrized_username():
            return 'overridden-username'

        @pytest.fixture(params=['one', 'two', 'three'])
        def non_parametrized_username(request):
            return request.param

        def test_username(parametrized_username):
            assert parametrized_username == 'overridden-username'

        def test_parametrized_username(non_parametrized_username):
            assert non_parametrized_username in ['one', 'two', 'three']

    test_something_else.py
        # content of tests/test_something_else.py
        def test_username(parametrized_username):
            assert parametrized_username in ['one', 'two', 'three']

        def test_username(non_parametrized_username):
            assert non_parametrized_username == 'username'
```

위 예제에서는 특정 테스트 모듈에서 매개변수화된 픽스처를 매개변수화되지 않은 버전으로 재정의하고, 매개변수화되지 않은 픽스처를 매개변수화된 버전으로 재정의합니다. 테스트 디렉터리 수준에서도 당연히 똑같이 적용됩니다.

## 다른 프로젝트의 픽스처 사용하기

대개 pytest 지원을 제공하는 프로젝트는 [엔트리 포인트](writing_plugins.md#pip-installable-plugins)를 사용하므로, 그 프로젝트를 환경에 설치하기만 하면 해당 픽스처를 사용할 수 있습니다.

엔트리 포인트를 사용하지 않는 프로젝트의 픽스처를 사용하려면, 최상위 `conftest.py` 파일에 [`pytest_plugins`](../reference/reference.md#globalvar-pytest_plugins)를 정의해 그 모듈을 플러그인으로 등록할 수 있습니다.

`mylibrary.fixtures`에 픽스처가 몇 개 있고 이를 `app/tests` 디렉터리에서 재사용하고 싶다고 해 보겠습니다.

`app/tests/conftest.py`에 그 모듈을 가리키는 [`pytest_plugins`](../reference/reference.md#globalvar-pytest_plugins)를 정의하기만 하면 됩니다.

```python
pytest_plugins = "mylibrary.fixtures"
```

그러면 `mylibrary.fixtures`가 사실상 플러그인으로 등록되어 모든 픽스처와 훅을 `app/tests`의 테스트에서 사용할 수 있게 됩니다.

참고

다른 프로젝트의 픽스처를 *임포트해서* 사용하는 경우가 있지만 권장하지 않습니다. 픽스처를 모듈로 임포트하면 pytest는 그 픽스처를 해당 모듈에 *정의된* 것으로 등록합니다.

이는 `pytest --help`에 여러 번 나타나는 것과 같은 사소한 영향을 주지만, 이 동작은 향후 버전에서 바뀌거나 더 이상 동작하지 않을 수 있으므로 **권장하지** 않습니다.
