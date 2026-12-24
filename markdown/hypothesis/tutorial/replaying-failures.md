<!-- 원문: https://hypothesis.readthedocs.io/en/latest/tutorial/replaying-failures.html | Hypothesis 6.177.3 | 라이선스: MPL-2.0 | 번역 상태: 완료 -->

# 실패한 테스트 재현하기

Hypothesis 테스트가 찾은 실패를 재현하는 것은 애초에 실패를 찾는 것만큼이나 중요합니다. 그래서 Hypothesis에는 실패를 재현하는 여러 방법이 있습니다. 실패는 로컬 [`ExampleDatabase`](../reference/api.md#hypothesis.database.ExampleDatabase "hypothesis.database.ExampleDatabase")에 자동으로 저장되고 거기에서 재현되며, [`@example`](../reference/api.md#hypothesis.example "hypothesis.example")이나 [`@reproduce_failure`](../reference/api.md#hypothesis.reproduce_failure "hypothesis.reproduce_failure")를 통해 수동으로 재현할 수도 있습니다.

## Hypothesis 데이터베이스

테스트가 실패하면 Hypothesis는 나중에 재현할 수 있도록 실패를 자동으로 저장합니다. 예를 들어 다음 코드를 처음 실행하면 실패하기까지 최대 몇 초가 걸립니다.

```python
import time

from hypothesis import given, strategies as st

@given(st.integers())
def f(n):
    assert n < 50
    time.sleep(0.1)

f()
```

하지만 이 코드를 다음번에 실행하면 즉시 실패합니다. Hypothesis는 처음 실패를 보았을 때 그 실패하는 입력을 자동으로 저장했습니다. 이후 실행에서 Hypothesis는 ([`Phase.generate`](../reference/api.md#hypothesis.Phase.generate "hypothesis.Phase.generate")에서) 새로운 입력을 생성하기 전에 ([`Phase.explain`](../reference/api.md#hypothesis.Phase.explain "hypothesis.Phase.explain")에서) 실패하는 입력을 다시 시도합니다.

Hypothesis는 실패를 [`settings.database`](../reference/api.md#hypothesis.settings.database "hypothesis.settings.database") 설정에 저장합니다. 기본적으로 이는 로컬 `.hypothesis` 디렉터리의 [`DirectoryBasedExampleDatabase`](../reference/api.md#hypothesis.database.DirectoryBasedExampleDatabase "hypothesis.database.DirectoryBasedExampleDatabase")입니다.

### 데이터베이스 비활성화하기

[`@settings`](../reference/api.md#hypothesis.settings "hypothesis.settings")에 `database=None`을 전달하면 데이터베이스를 비활성화할 수 있습니다.

```python
@settings(database=None)
def f(n): ...
```

## [`@example`](../reference/api.md#hypothesis.example "hypothesis.example")로 특정 입력 실행하기

Hypothesis가 특정 입력을 항상 실행하기를 원하면 [`@example`](../reference/api.md#hypothesis.example "hypothesis.example")을 사용할 수 있습니다. [`@example`](../reference/api.md#hypothesis.example "hypothesis.example")은 무작위로 생성된 [테스트 케이스](../glossary.md#term-test-case)에 더해, Hypothesis가 매번 실행할 명시적 입력을 추가합니다. [`@example`](../reference/api.md#hypothesis.example "hypothesis.example")은 단위 테스트와 속성 기반 테스트를 결합하는 것으로 생각할 수 있습니다.

예를 들어 [`integers()`](../reference/strategies.md#hypothesis.strategies.integers "hypothesis.strategies.integers")를 사용해 테스트를 작성했지만, 테스트를 실행할 때마다 몇 가지 특별한 소수를 반드시 시도하고 싶다고 해 봅시다. [`@example`](../reference/api.md#hypothesis.example "hypothesis.example")로 이런 입력을 추가할 수 있습니다.

```python
# two mersenne primes
@example(2**17 - 1)
@example(2**19 - 1)
@given(st.integers())
def test_integers(n):
    pass

test_integers()
```

Hypothesis는 [`Phase.generate`](../reference/api.md#hypothesis.Phase.generate "hypothesis.Phase.generate") 단계에서 무작위 테스트 케이스를 추가로 생성하기 전에, [`Phase.explicit`](../reference/api.md#hypothesis.Phase.explicit "hypothesis.Phase.explicit") 단계에서 모든 [명시적 예제](../glossary.md#term-explicit-example)를 먼저 실행합니다.

### [`@example`](../reference/api.md#hypothesis.example "hypothesis.example")의 입력은 축소되지 않습니다

Hypothesis가 생성한 예제와 달리 [`@example`](../reference/api.md#hypothesis.example "hypothesis.example")로 제공한 예제는 축소되지 않는다는 점에 유의하세요. 실패하는 단언문을 추가하면 이를 확인할 수 있습니다.

```python
@example(2**17 - 1)
@given(st.integers())
def test_something_with_integers(n):
    assert n < 100
```

Hypothesis는 `n=100`으로 축소하는 대신 `Failing explicit example: test_something_with_integers(n=131071)`을 출력합니다.

## 정확성을 위해서는 데이터베이스보다 [`@example`](../reference/api.md#hypothesis.example "hypothesis.example")을 선호하기

데이터베이스는 로컬에서 빠르게 반복 작업을 하는 데 유용하지만, Hypothesis를 업그레이드하면 무효화될 수 있습니다(예를 들어 내부 형식이 바뀌었을 수 있기 때문입니다). 테스트 함수의 소스 코드를 변경해도 데이터베이스 키가 바뀌어 저장된 항목이 무효화될 수 있습니다. 따라서 테스트의 정확성을 데이터베이스에 의존하지 않기를 권장합니다. 어떤 입력이 매번 실행되도록 보장하고 싶다면 [`@example`](../reference/api.md#hypothesis.example "hypothesis.example")을 사용하세요.

## [`@reproduce_failure`](../reference/api.md#hypothesis.reproduce_failure "hypothesis.reproduce_failure")로 테스트 케이스 재현하기

[`settings.print_blob`](../reference/api.md#hypothesis.settings.print_blob "hypothesis.settings.print_blob")이 `True`(`ci` 설정 프로필의 기본값)로 설정되어 있고 테스트가 실패하면, Hypothesis는 오류 메시지의 일부로 불투명한 블롭이 담긴 [`@reproduce_failure`](../reference/api.md#hypothesis.reproduce_failure "hypothesis.reproduce_failure") 데코레이터를 출력합니다.

```pycon
>>> from hypothesis import settings, given
>>> import hypothesis.strategies as st
>>> @given(st.floats())
... @settings(print_blob=True)
... def test(f):
...     assert f == f
...
>>> test()

...
Failing test case: test(
    f=nan,
)
You can reproduce this test case by temporarily adding @reproduce_failure('6.131.23', b'ACh/+AAAAAAAAA==') as a decorator on your test function
```

이 데코레이터를 테스트에 추가하면 실패를 재현할 수 있습니다. CI가 찾은 실패를 로컬에서 재현하는 데 유용할 수 있습니다. 이 바이너리 블롭은 Hypothesis 버전 간에 안정적이지 않으므로, 이 데코레이터를 테스트에 영구적으로 남겨 두면 안 된다는 점에 유의하세요. 대신 명시적 입력과 함께 [`@example`](../reference/api.md#hypothesis.example "hypothesis.example")을 사용하세요.

## 데이터베이스로 실패 공유하기

여러 개발자와 함께 일하거나 (CI가 찾은 실패를 로컬에서 재현하는 것처럼) 여러 환경에서 실패를 공유하고 싶다면, Hypothesis 데이터베이스를 공유하는 것도 한 가지 방법입니다.

예를 들어 [`settings.database`](../reference/api.md#hypothesis.settings.database "hypothesis.settings.database")를 [`RedisExampleDatabase`](../reference/api.md#hypothesis.extra.redis.RedisExampleDatabase "hypothesis.extra.redis.RedisExampleDatabase") 같은 네트워크 데이터베이스의 인스턴스로 설정하면, 그 네트워크 데이터베이스에 연결하는 모든 개발자는 다른 개발자가 찾은 실패를 자동으로 재현합니다.

마찬가지로 [`settings.database`](../reference/api.md#hypothesis.settings.database "hypothesis.settings.database")를 [`GitHubArtifactDatabase`](../reference/api.md#hypothesis.database.GitHubArtifactDatabase "hypothesis.database.GitHubArtifactDatabase")로 설정하면, 연결된 CI 아티팩트가 찾은 실패를 자동으로 재현합니다.
