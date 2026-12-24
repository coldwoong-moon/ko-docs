<!-- 원문: https://docs.pytest.org/en/stable/example/special.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 수집된 모든 테스트를 볼 수 있는 세션 픽스처

세션 스코프 픽스처는 사실상 수집된 모든 테스트 항목에 접근할 수 있습니다. 다음은 수집된 모든 테스트를 순회하면서 테스트 클래스가 `callme` 메서드를 정의하는지 살펴보고, 정의한다면 호출하는 픽스처 함수의 예입니다.

```python
# content of conftest.py

import pytest

@pytest.fixture(scope="session", autouse=True)
def callattr_ahead_of_alltests(request):
    print("callattr_ahead_of_alltests called")
    seen = {None}
    session = request.node
    for item in session.items:
        cls = item.getparent(pytest.Class)
        if cls not in seen:
            if hasattr(cls.obj, "callme"):
                cls.obj.callme()
            seen.add(cls)
```

이제 테스트 클래스에 `callme` 메서드를 정의하면 어떤 테스트보다도 먼저 호출됩니다.

```python
# content of test_module.py

class TestHello:
    @classmethod
    def callme(cls):
        print("callme called!")

    def test_method1(self):
        print("test_method1 called")

    def test_method2(self):
        print("test_method2 called")

class TestOther:
    @classmethod
    def callme(cls):
        print("callme other called")

    def test_other(self):
        print("test other")

# works with unittest as well ...
import unittest

class SomeTest(unittest.TestCase):
    @classmethod
    def callme(self):
        print("SomeTest callme called")

    def test_unit1(self):
        print("test_unit1 method called")
```

출력 캡처 없이 실행하면 다음과 같습니다.

```pytest
$ pytest -q -s test_module.py
callattr_ahead_of_alltests called
callme called!
callme other called
SomeTest callme called
test_method1 called
.test_method2 called
.test other
.test_unit1 method called
.
4 passed in 0.12s
```
