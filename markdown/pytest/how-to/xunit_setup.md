<!-- 원문: https://docs.pytest.org/en/stable/how-to/xunit_setup.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# xunit 스타일 준비를 구현하는 방법

이 절에서는 모듈/클래스/함수별로 픽스처(테스트 상태의 준비와 정리)를 구현하는 고전적이고 널리 쓰이는 방법을 설명합니다.

참고

이런 준비/정리 메서드는 간단하고 `unittest`나 `nose`를 사용하던 사람에게 익숙하지만, 의존성 주입 개념을 활용하는 pytest의 더 강력한 [픽스처 메커니즘](../reference/fixtures.md#fixture)을 사용하는 것도 고려해 보세요. 특히 큰 프로젝트와 기능 테스트에서 테스트 상태를 더 모듈식으로, 더 확장성 있게 관리할 수 있습니다. 한 파일에서 두 픽스처 메커니즘을 섞어 쓸 수 있지만, `unittest.TestCase` 서브클래스의 테스트 메서드는 픽스처 인수를 받을 수 없습니다.

## 모듈 수준 준비/정리

한 모듈에 테스트 함수와 테스트 클래스가 여러 개 있다면, 선택적으로 다음 픽스처 메서드를 구현할 수 있습니다. 이 메서드들은 대개 모든 함수에 대해 한 번 호출됩니다.

```python
def setup_module(module):
    """setup any state specific to the execution of the given module."""

def teardown_module(module):
    """teardown any state that was previously setup with a setup_module
    method.
    """
```

pytest-3.0부터 `module` 매개변수는 선택 사항입니다.

## 클래스 수준 준비/정리

마찬가지로 다음 메서드는 클래스의 모든 테스트 메서드가 호출되기 전과 후에 클래스 수준에서 호출됩니다.

```python
@classmethod
def setup_class(cls):
    """setup any state specific to the execution of the given class (which
    usually contains tests).
    """

@classmethod
def teardown_class(cls):
    """teardown any state that was previously setup with a call to
    setup_class.
    """
```

## 메서드 및 함수 수준 준비/정리

마찬가지로 다음 메서드는 각 메서드 호출의 앞뒤에서 호출됩니다.

```python
def setup_method(self, method):
    """setup any state tied to the execution of the given method in a
    class.  setup_method is invoked for every test method of a class.
    """

def teardown_method(self, method):
    """teardown any state that was previously setup with a setup_method
    call.
    """
```

pytest-3.0부터 `method` 매개변수는 선택 사항입니다.

모듈 수준에서 직접 테스트 함수를 정의하고 싶다면 다음 함수를 사용해 픽스처를 구현할 수도 있습니다.

```python
def setup_function(function):
    """setup any state tied to the execution of the given function.
    Invoked for every test function in the module.
    """

def teardown_function(function):
    """teardown any state that was previously setup with a setup_function
    call.
    """
```

pytest-3.0부터 `function` 매개변수는 선택 사항입니다.

비고:

- 준비/정리 쌍은 테스트 프로세스당 여러 번 호출될 수 있습니다.
- 해당하는 준비 함수가 있었는데 실패했거나 건너뛰어졌다면 정리 함수는 호출되지 않습니다.
- pytest-4.2 이전에는 xunit 스타일 함수가 픽스처의 스코프 규칙을 따르지 않았으므로, 예를 들어 세션 스코프 autouse 픽스처보다 `setup_method`가 먼저 호출될 수 있었습니다.

  이제 xunit 스타일 함수는 픽스처 메커니즘과 통합되었으며, 호출에 관련된 픽스처의 올바른 스코프 규칙을 따릅니다.
