<!-- 원문: https://docs.python.org/3.15/howto/a-conceptual-overview-of-asyncio.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `asyncio`의 개념적 개요

이 [HOWTO](index.md#how-tos) 글은 [`asyncio`](../library/asyncio.md#module-asyncio "asyncio: Asynchronous I/O.")가 근본적으로 어떻게 동작하는지에 대한 견고한 정신 모형을 구축하도록 도와, 권장되는 패턴 뒤에 있는 방법과 이유를 이해할 수 있게 하는 것을 목표로 합니다.

몇 가지 핵심 `asyncio` 개념이 궁금할 수 있습니다. 이 글을 다 읽고 나면 다음 질문에 편안하게 답할 수 있을 것입니다:

- 객체를 await 할 때 뒤에서는 어떤 일이 일어나는가?
- `asyncio`는 CPU 시간이 필요하지 않은 태스크(네트워크 요청이나 파일 읽기 등)와 필요한 태스크(n-팩토리얼 계산 등)를 어떻게 구별하는가?
- 비동기 잠자기나 데이터베이스 요청과 같은 연산의 비동기 변형을 작성하는 방법.

더 보기

- 이 HOWTO 글에 영감을 준, Alexander Nordin의 [안내서](https://github.com/anordin95/a-conceptual-overview-of-asyncio/tree/main).
- 파이썬 코어 팀 멤버인 Łukasz Langa가 만든 `asyncio`에 대한 심층 [YouTube 자습서 시리즈](https://www.youtube.com/watch?v=Xbl7XjFYsN4&list=PLhNSoGM2ik6SIkVGXWBwerucXjgP1rHmB).
- A. Jesse Jiryu Davis와 Guido van Rossum의 [500 Lines or Less: A Web Crawler With asyncio Coroutines](https://aosabook.org/en/500L/a-web-crawler-with-asyncio-coroutines.html).

## 개념적 개요 1부: 고수준

1부에서는 `asyncio`의 주요 고수준 구성 요소인 이벤트 루프, 코루틴 함수, 코루틴 객체, 태스크, 그리고 `await`를 다룹니다.

### 이벤트 루프

`asyncio`의 모든 것은 이벤트 루프를 기준으로 일어납니다. 이벤트 루프는 쇼의 주인공이지만, 자원을 관리하고 조정하며 무대 뒤에서 일하는 것을 선호합니다. 오케스트라 지휘자와 같습니다. 일부 권한은 명시적으로 부여되지만, 일을 해내는 능력의 상당 부분은 단원들의 존중과 협력에서 나옵니다.

더 기술적인 용어로 말하면, 이벤트 루프는 실행할 작업(job)의 모음을 담고 있습니다. 일부 작업은 여러분이 직접 추가하고, 일부는 `asyncio`가 간접적으로 추가합니다. 이벤트 루프는 밀린 작업에서 하나를 가져와 함수를 호출하는 것과 비슷하게 호출하고(또는 “제어를 주고”), 그러면 그 작업이 실행됩니다. 작업이 일시 중지되거나 완료되면, 제어를 이벤트 루프로 반환합니다. 그러면 이벤트 루프는 풀에서 다른 작업을 선택하여 호출합니다. 작업의 모음을 *대략* 큐로 생각할 수 있습니다: 작업이 추가된 다음 한 번에 하나씩, 일반적으로(하지만 항상은 아니게) 순서대로 처리됩니다. 이 과정은 무한히 반복되며, 이벤트 루프는 끝없이 계속 순환합니다. 실행을 기다리는 작업이 더 없으면, 이벤트 루프는 CPU 사이클을 불필요하게 낭비하지 않고 쉴 만큼 영리하며, I/O 연산이 완료되거나 타이머가 만료되는 것처럼 할 일이 더 생기면 돌아옵니다.

효과적인 실행은 작업들이 잘 나누고 협력하는 것에 달려 있습니다; 탐욕스러운 작업 하나가 제어를 독차지하고 다른 작업들을 굶주리게 하면, 전체 이벤트 루프 접근 방식이 별 쓸모가 없게 될 수 있습니다.

```python
import asyncio

# This creates an event loop and indefinitely cycles through
# its collection of jobs.
event_loop = asyncio.new_event_loop()
event_loop.run_forever()
```

### 비동기 함수와 코루틴

다음은 기본적이고 지루한 파이썬 함수입니다:

```python
def hello_printer():
    print(
        "Hi, I am a lowly, simple printer, though I have all I "
        "need in life -- \nfresh paper and my dearly beloved octopus "
        "partner in crime."
    )
```

일반 함수를 호출하면 그 로직 또는 본문이 실행됩니다:

```python
>>> hello_printer()
Hi, I am a lowly, simple printer, though I have all I need in life --
fresh paper and my dearly beloved octopus partner in crime.
```

그냥 `def`가 아닌 [async def](../reference/compound_stmts.md#async-def)는 이것을 비동기 함수(또는 “코루틴 함수”)로 만듭니다. 이를 호출하면 [코루틴](../library/asyncio-task.md#coroutine) 객체를 만들어 반환합니다.

```python
async def loudmouth_penguin(magic_number: int):
    print(
     "I am a super special talking penguin. Far cooler than that printer. "
     f"By the way, my lucky number is: {magic_number}."
    )
```

비동기 함수 `loudmouth_penguin`을 호출해도 print 문이 실행되지 않습니다; 대신, 코루틴 객체를 만듭니다:

```python
>>> loudmouth_penguin(magic_number=3)
<coroutine object loudmouth_penguin at 0x104ed2740>
```

“코루틴 함수”와 “코루틴 객체”라는 용어는 종종 코루틴으로 뭉뚱그려집니다. 이는 혼란스러울 수 있습니다! 이 글에서 코루틴은 구체적으로 코루틴 객체, 더 정확하게는 [`types.CoroutineType`](../library/types.md#types.CoroutineType "types.CoroutineType")의 인스턴스(네이티브 코루틴)를 가리킵니다. 코루틴은 [`collections.abc.Coroutine`](../library/collections.abc.md#collections.abc.Coroutine "collections.abc.Coroutine")의 인스턴스로도 존재할 수 있다는 점에 유의하세요 – 이 구별은 형 검사에서 중요합니다.

코루틴은 함수의 본문 또는 로직을 나타냅니다. 코루틴은 명시적으로 시작해야 합니다; 다시 말하지만, 단지 코루틴을 만드는 것만으로는 시작되지 않습니다. 특히, 코루틴은 함수 본문 안의 다양한 지점에서 일시 중지되고 재개될 수 있습니다. 이 일시 중지와 재개 능력이 비동기 동작을 가능하게 합니다!

코루틴과 코루틴 함수는 [제너레이터](../glossary.md#term-generator-iterator)와 [제너레이터 함수](../glossary.md#term-generator)의 기능을 활용하여 만들어졌습니다. 제너레이터 함수는 다음과 같이 [`yield`](../reference/simple_stmts.md#yield)하는 함수라는 것을 떠올려 보세요:

```python
def get_random_number():
    # This would be a bad random number generator!
    print("Hi")
    yield 1
    print("Hello")
    yield 7
    print("Howdy")
    yield 4
    ...
```

코루틴 함수와 비슷하게, 제너레이터 함수를 호출해도 실행되지 않습니다. 대신, 제너레이터 객체를 만듭니다:

```python
>>> get_random_number()
<generator object get_random_number at 0x1048671c0>
```

내장 함수 [`next()`](../builtins/functions.md#next "next")를 사용하여 제너레이터의 다음 `yield`로 진행할 수 있습니다. 즉, 제너레이터는 실행된 다음 일시 중지됩니다. 예를 들어:

```python
>>> generator = get_random_number()
>>> next(generator)
Hi
1
>>> next(generator)
Hello
7
```

### 태스크

대략적으로 말하면, [태스크](../library/asyncio-task.md#asyncio-task-obj)는 이벤트 루프에 묶인 코루틴(코루틴 함수가 아닙니다)입니다. 태스크는 콜백 함수의 목록도 유지하는데, 그 중요성은 잠시 후 [`await`](../reference/expressions.md#await)를 논의할 때 분명해질 것입니다.

태스크를 만들면 (이벤트 루프의 할 일 목록, 즉 작업의 모음에 태스크를 실행하는 콜백을 추가하여) 자동으로 실행이 예약됩니다. 태스크를 만드는 권장 방법은 [`asyncio.create_task()`](../library/asyncio-task.md#asyncio.create_task "asyncio.create_task")를 사용하는 것입니다.

`asyncio`는 태스크를 이벤트 루프와 자동으로 연결합니다. 이 자동 연결은 단순함을 위해 의도적으로 `asyncio`에 설계되었습니다. 이것이 없다면, 이벤트 루프 객체를 추적하면서 태스크를 만들려는 모든 코루틴 함수에 전달해야 하므로, 코드에 불필요한 군더더기가 추가됩니다.

```python
coroutine = loudmouth_penguin(magic_number=5)
# This creates a Task object and schedules its execution via the event loop.
task = asyncio.create_task(coroutine)
```

앞에서는 이벤트 루프를 수동으로 만들고 영원히 실행되도록 설정했습니다. 실제로는, 이벤트 루프를 관리하고 제공된 코루틴이 완료된 후에야 진행하도록 보장하는 [`asyncio.run()`](../library/asyncio-runner.md#asyncio.run "asyncio.run")을 사용하는 것이 권장됩니다(그리고 흔히 볼 수 있습니다). 예를 들어, 많은 비동기 프로그램은 다음 구성을 따릅니다:

```python
import asyncio

async def main():
    # Perform all sorts of wacky, wild asynchronous things...
    ...

if __name__ == "__main__":
    asyncio.run(main())
    # The program will not reach the following print statement until the
    # coroutine main() finishes.
    print("coroutine main() is done!")
```

태스크 자체가 이벤트 루프에 추가되는 것이 아니라, 태스크에 대한 콜백만 추가된다는 점을 아는 것이 중요합니다. 만든 태스크 객체가 이벤트 루프에 의해 호출되기 전에 가비지 수집된다면 이것이 문제가 됩니다. 예를 들어, 다음 프로그램을 고려해 보세요:

```python
 1async def hello():
 2    print("hello!")
 3
 4async def main():
 5    asyncio.create_task(hello())
 6    # Other asynchronous instructions which run for a while
 7    # and cede control to the event loop...
 8    ...
 9
10asyncio.run(main())
```

5번 줄에서 만든 태스크 객체에 대한 참조가 없으므로, 이벤트 루프가 호출하기 전에 가비지 수집될 *수도* 있습니다. 코루틴 `main()`의 이후 명령은 이벤트 루프가 다른 작업을 호출할 수 있도록 제어를 이벤트 루프로 돌려줍니다. 이벤트 루프가 마침내 그 태스크를 실행하려고 할 때, 실패하고 태스크 객체가 존재하지 않는다는 것을 발견할 수 있습니다! 이는 코루틴이 태스크에 대한 참조를 유지하더라도 그 태스크가 완료되기 전에 코루틴이 완료되는 경우에도 발생할 수 있습니다. 코루틴이 종료되면, 지역 변수는 스코프를 벗어나고 가비지 수집의 대상이 될 수 있습니다. 실제로는, `asyncio`와 파이썬의 가비지 수집기가 이런 일이 일어나지 않도록 상당히 열심히 노력합니다. 하지만 그렇다고 무모해져도 되는 것은 아닙니다!

### await

[`await`](../reference/expressions.md#await)는 일반적으로 다음 두 가지 방법 중 하나로 사용되는 파이썬 키워드입니다:

```python
await task
await coroutine
```

결정적으로, `await`의 동작은 await 되는 객체의 형에 따라 다릅니다.

#### 태스크를 await 하기

태스크를 await 하면 현재 태스크나 코루틴에서 이벤트 루프로 제어를 양도합니다. 제어를 넘기는 과정에서, 몇 가지 중요한 일이 일어납니다. 다음 코드 예제를 사용하여 설명하겠습니다:

```python
async def plant_a_tree():
    dig_the_hole_task = asyncio.create_task(dig_the_hole())
    await dig_the_hole_task

    # Other instructions associated with planting a tree.
    ...
```

이 예제에서, 이벤트 루프가 코루틴 `plant_a_tree()`의 시작 부분에 제어를 넘겼다고 상상해 보세요. 위에서 보았듯이, 코루틴은 태스크를 만든 다음 await 합니다. `await dig_the_hole_task` 명령은 `dig_the_hole_task` 객체의 콜백 목록에 (`plant_a_tree()`를 재개할) 콜백을 추가합니다. 그런 다음, 이 명령은 제어를 이벤트 루프에 양도합니다. 얼마 후, 이벤트 루프는 제어를 `dig_the_hole_task`에 넘기고 태스크는 해야 할 일을 완료합니다. 태스크가 완료되면, 자신의 다양한 콜백을 이벤트 루프에 추가하는데, 이 경우에는 `plant_a_tree()`를 재개하는 호출입니다.

일반적으로 말하면, await 되는 태스크(`dig_the_hole_task`)가 완료되면, 원래의 태스크나 코루틴(`plant_a_tree()`)이 재개되기 위해 이벤트 루프의 할 일 목록에 다시 추가됩니다.

이것은 기본적이지만 신뢰할 수 있는 정신 모형입니다. 실제로는, 제어의 인계가 약간 더 복잡하지만 크게 다르지는 않습니다. 2부에서, 이를 가능하게 하는 세부 사항을 살펴보겠습니다.

#### 코루틴을 await 하기

**태스크와 달리, 코루틴을 await 하는 것은 제어를 이벤트 루프로 돌려주지 않습니다!** 먼저 코루틴을 태스크로 감싼 다음 그것을 await 하면 제어를 양도합니다. `await coroutine`의 동작은 일반적인 동기 파이썬 함수를 호출하는 것과 사실상 같습니다. 다음 프로그램을 고려해 보세요:

```python
import asyncio

async def coro_a():
   print("I am coro_a(). Hi!")

async def coro_b():
   print("I am coro_b(). I sure hope no one hogs the event loop...")

async def main():
   task_b = asyncio.create_task(coro_b())
   num_repeats = 3
   for _ in range(num_repeats):
      await coro_a()
   await task_b

asyncio.run(main())
```

코루틴 `main()`의 첫 번째 문장은 `task_b`를 만들고 이벤트 루프를 통해 실행을 예약합니다. 그런 다음, `coro_a()`를 반복해서 await 합니다. 제어가 이벤트 루프에 결코 양도되지 않으므로, `coro_b()`의 출력보다 세 번의 `coro_a()` 호출의 출력이 모두 먼저 보입니다:

```text
I am coro_a(). Hi!
I am coro_a(). Hi!
I am coro_a(). Hi!
I am coro_b(). I sure hope no one hogs the event loop...
```

`await coro_a()`를 `await asyncio.create_task(coro_a())`로 바꾸면, 동작이 달라집니다. 코루틴 `main()`은 그 문장으로 제어를 이벤트 루프에 양도합니다. 그러면 이벤트 루프는 밀린 작업을 진행하여, `task_b`를 호출한 다음 `coro_a()`를 감싸는 태스크를 호출하고, 그 후 코루틴 `main()`을 재개합니다.

```text
I am coro_b(). I sure hope no one hogs the event loop...
I am coro_a(). Hi!
I am coro_a(). Hi!
I am coro_a(). Hi!
```

`await coroutine`의 이 동작은 많은 사람을 헷갈리게 할 수 있습니다! 이 예제는 `await coroutine`만 사용하면 의도치 않게 다른 태스크에서 제어를 독차지하고 사실상 이벤트 루프를 멈추게 할 수 있음을 강조합니다. [`asyncio.run()`](../library/asyncio-runner.md#asyncio.run "asyncio.run")은 [디버그 모드](../library/asyncio-dev.md#asyncio-debug-mode)를 활성화하는 `debug=True` 플래그를 통해 그러한 경우를 감지하는 데 도움을 줄 수 있습니다. 무엇보다도, 100ms 이상 실행을 독점하는 모든 코루틴을 로그 합니다.

이 설계는 향상된 성능을 위해 `await` 사용에 관한 개념적 명확성을 의도적으로 일부 희생합니다. 태스크를 await 할 때마다, 제어가 호출 스택을 따라 이벤트 루프까지 전달되어야 합니다. 그런 다음, 이벤트 루프는 다음 작업을 재개하기 위해 내부 상태를 관리하고 처리 로직을 거쳐야 합니다. 사소하게 들릴 수 있지만, `await`가 많은 큰 프로그램에서는 그 오버헤드가 누적되어 무시할 수 없는 성능 저하가 될 수 있습니다.

## 개념적 개요 2부: 핵심 세부 사항

2부에서는 `asyncio`가 제어 흐름을 관리하는 데 사용하는 메커니즘을 자세히 다룹니다. 여기서 마법이 일어납니다. 이 절을 마치면 `await`가 뒤에서 무엇을 하는지, 그리고 자신만의 비동기 연산자를 만드는 방법을 알게 될 것입니다.

### 코루틴의 내부 동작

`asyncio`는 제어를 전달하기 위해 파이썬의 네 가지 구성 요소를 활용합니다.

[`coroutine.send(arg)`](../builtins/stdtypes.md#generator.send "generator.send")는 코루틴을 시작하거나 재개하는 데 사용되는 메서드입니다. 코루틴이 일시 중지되었다가 이제 재개되는 것이면, 인자 `arg`는 원래 코루틴을 일시 중지한 `yield` 문의 반환 값으로 보내집니다. 코루틴이 (재개되는 것이 아니라) 처음 사용되는 것이면, `arg`는 `None`이어야 합니다.

```python
 1class Rock:
 2    def __await__(self):
 3        value_sent_in = yield 7
 4        print(f"Rock.__await__ resuming with value: {value_sent_in}.")
 5        return value_sent_in
 6
 7async def main():
 8    print("Beginning coroutine main().")
 9    rock = Rock()
10    print("Awaiting rock...")
11    value_from_rock = await rock
12    print(f"Coroutine received value: {value_from_rock} from rock.")
13    return 23
14
15coroutine = main()
16intermediate_result = coroutine.send(None)
17print(f"Coroutine paused and returned intermediate value: {intermediate_result}.")
18
19print(f"Resuming coroutine and sending in value: 42.")
20try:
21    coroutine.send(42)
22except StopIteration as e:
23    returned_value = e.value
24print(f"Coroutine main() finished and provided value: {returned_value}.")
```

[yield](../reference/expressions.md#yieldexpr)는, 평소와 같이, 실행을 일시 중지하고 제어를 호출자에게 반환합니다. 위의 예에서, 3번 줄의 `yield`는 11번 줄의 `... = await rock`에 의해 호출됩니다. 더 넓게 말하면, `await`는 주어진 객체의 [`__await__()`](../reference/datamodel.md#object.__await__ "object.__await__") 메서드를 호출합니다. `await`는 아주 특별한 일을 하나 더 합니다: 자신이 받은 모든 `yield`를 호출 체인 위로 전파(또는 “전달”)합니다. 이 경우, 16번 줄의 `... = coroutine.send(None)`까지 돌아갑니다.

코루틴은 21번 줄의 `coroutine.send(42)` 호출로 재개됩니다. 코루틴은 3번 줄에서 `yield`한(또는 일시 중지한) 지점부터 다시 시작하여 본문의 나머지 문장을 실행합니다. 코루틴이 완료되면, 반환 값이 [`value`](../builtins/exceptions.md#StopIteration.value "StopIteration.value") 어트리뷰트에 첨부된 [`StopIteration`](../builtins/exceptions.md#StopIteration "StopIteration") 예외를 발생시킵니다.

이 코드 조각은 다음 출력을 생성합니다:

```text
Beginning coroutine main().
Awaiting rock...
Coroutine paused and returned intermediate value: 7.
Resuming coroutine and sending in value: 42.
Rock.__await__ resuming with value: 42.
Coroutine received value: 42 from rock.
Coroutine main() finished and provided value: 23.
```

여기서 잠시 멈추고 제어 흐름과 값이 전달된 다양한 방법을 따라왔는지 확인해 볼 만합니다. 많은 중요한 아이디어를 다루었으므로 확실하게 이해했는지 확인할 가치가 있습니다.

코루틴에서 산출하는(또는 사실상 제어를 양도하는) 유일한 방법은 `__await__` 메서드에서 `yield`하는 객체를 `await`하는 것입니다. 이상하게 들릴 수도 있습니다. 다음과 같이 생각할 수 있습니다:

> 1. 코루틴 함수 안에 직접 있는 `yield`는 어떤가요? 코루틴 함수는 전혀 다른 존재인 [비동기 제너레이터 함수](../reference/expressions.md#asynchronous-generator-functions)가 됩니다.
>
> 2. 코루틴 함수 안에서 (일반) 제너레이터로의 [yield from](../reference/expressions.md#yieldexpr)은 어떤가요? 그러면 다음 에러가 발생합니다: `SyntaxError: yield from not allowed in a coroutine.` 이것은 단순함을 위해 – 코루틴을 사용하는 방법을 한 가지로만 강제하기 위해 – 의도적으로 설계되었습니다. 그럼에도 불구하고, `yield from`과 `await`는 사실상 같은 일을 합니다. 처음에는 `yield`도 금지되었지만, 비동기 제너레이터를 허용하기 위해 다시 받아들여졌습니다.

### 퓨처

[퓨처](../library/asyncio-future.md#asyncio-future-obj)는 계산의 상태와 결과를 나타내기 위한 객체입니다. 이 용어는 앞으로 올 것 또는 아직 일어나지 않은 것이라는 개념을 나타내며, 이 객체는 그 무언가를 지켜보는 방법입니다.

퓨처에는 몇 가지 중요한 어트리뷰트가 있습니다. 하나는 “pending”, “cancelled” 또는 “done”일 수 있는 상태입니다. 다른 하나는 상태가 done으로 전환될 때 설정되는 결과입니다. 코루틴과 달리, 퓨처는 수행할 실제 계산을 나타내지 않습니다; 대신, 신호등(빨간색, 노란색 또는 녹색)이나 표시기처럼 그 계산의 상태와 결과를 나타냅니다.

[`asyncio.Task`](../library/asyncio-task.md#asyncio.Task "asyncio.Task")는 이러한 다양한 능력을 얻기 위해 [`asyncio.Future`](../library/asyncio-future.md#asyncio.Future "asyncio.Future")를 서브 클래싱합니다. 이전 절에서 태스크가 콜백 목록을 저장한다고 말했는데, 이는 완전히 정확하지는 않았습니다. 실제로 이 로직을 구현하는 것은 `Future` 클래스이며, `Task`가 이를 상속합니다.

퓨처는 (태스크를 통하지 않고) 직접 사용할 수도 있습니다. 태스크는 자신의 코루틴이 완료되면 스스로를 완료로 표시합니다. 퓨처는 훨씬 더 다재다능하며 여러분이 그렇다고 말할 때 완료로 표시됩니다. 이런 식으로, 퓨처는 기다리고 재개하는 조건을 직접 만들 수 있는 유연한 인터페이스입니다.

### 직접 만드는 asyncio.sleep

퓨처를 활용하여 [`asyncio.sleep()`](../library/asyncio-task.md#asyncio.sleep "asyncio.sleep")을 흉내 내는 자신만의 비동기 잠자기 변형(`async_sleep`)을 만드는 방법의 예를 살펴보겠습니다.

이 코드 조각은 이벤트 루프에 몇 가지 태스크를 등록한 다음, `async_sleep(3)` 코루틴을 감싸는 `asyncio.create_task`로 만든 태스크를 await 합니다. 다른 태스크가 실행되는 것을 막지 않으면서, 3초가 지난 후에만 그 태스크가 완료되기를 원합니다.

```python
async def other_work():
    print("I like work. Work work.")

async def main():
    # Add a few other tasks to the event loop, so there's something
    # to do while asynchronously sleeping.
    work_tasks = [
        asyncio.create_task(other_work()),
        asyncio.create_task(other_work()),
        asyncio.create_task(other_work())
    ]
    print(
        "Beginning asynchronous sleep at time: "
        f"{datetime.datetime.now().strftime("%H:%M:%S")}."
    )
    await asyncio.create_task(async_sleep(3))
    print(
        "Done asynchronous sleep at time: "
        f"{datetime.datetime.now().strftime("%H:%M:%S")}."
    )
    # asyncio.gather effectively awaits each task in the collection.
    await asyncio.gather(*work_tasks)
```

아래에서는, 퓨처를 사용하여 그 태스크가 완료로 표시되는 시점을 직접 제어할 수 있게 합니다. [`future.set_result()`](../library/asyncio-future.md#asyncio.Future.set_result "asyncio.Future.set_result")(그 퓨처를 완료로 표시하는 일을 맡은 메서드)가 결코 호출되지 않으면, 이 태스크는 결코 완료되지 않습니다. 또한 잠시 후에 살펴볼 다른 태스크의 도움도 받는데, 이 태스크는 시간이 얼마나 지났는지 모니터링하고 그에 따라 `future.set_result()`를 호출합니다.

```python
async def async_sleep(seconds: float):
    future = asyncio.Future()
    time_to_wake = time.time() + seconds
    # Add the watcher-task to the event loop.
    watcher_task = asyncio.create_task(_sleep_watcher(future, time_to_wake))
    # Block until the future is marked as done.
    await future
```

아래에서는, 다소 기본만 갖춘 `YieldToEventLoop()` 객체를 사용하여 `__await__` 메서드에서 `yield`함으로써 제어를 이벤트 루프에 양도합니다. 이는 사실상 `asyncio.sleep(0)`을 호출하는 것과 같지만, 이 접근 방식이 더 명확합니다. 게다가 구현 방법을 보여주면서 `asyncio.sleep`을 사용하는 것은 다소 반칙이기도 합니다!

평소와 같이, 이벤트 루프는 태스크들을 순환하면서 제어를 주고, 태스크가 일시 중지되거나 완료되면 제어를 돌려받습니다. 코루틴 `_sleep_watcher(...)`를 실행하는 `watcher_task`는 이벤트 루프의 전체 사이클마다 한 번씩 호출됩니다. 재개될 때마다 시간을 확인하고, 충분히 지나지 않았으면 다시 일시 중지하고 제어를 이벤트 루프로 돌려줍니다. 충분한 시간이 지나면, `_sleep_watcher(...)`는 퓨처를 완료로 표시하고 무한 `while` 루프를 빠져나와 완료됩니다. 이 도우미 태스크가 이벤트 루프의 사이클마다 한 번만 호출된다는 점을 고려하면, 이 비동기 잠자기가 정확히 3초가 아니라 *최소* 3초 동안 잠든다고 지적하는 것이 맞습니다. 이는 `asyncio.sleep`도 마찬가지입니다.

```python
class YieldToEventLoop:
    def __await__(self):
        yield

async def _sleep_watcher(future, time_to_wake):
    while True:
        if time.time() >= time_to_wake:
            # This marks the future as done.
            future.set_result(None)
            break
        else:
            await YieldToEventLoop()
```

전체 프로그램의 출력은 다음과 같습니다:

```text
$ python custom-async-sleep.py
Beginning asynchronous sleep at time: 14:52:22.
I like work. Work work.
I like work. Work work.
I like work. Work work.
Done asynchronous sleep at time: 14:52:25.
```

이 비동기 잠자기 구현이 불필요하게 복잡하다고 느꼈을 수도 있습니다. 음, 실제로 그랬습니다. 이 예제는 더 복잡한 요구에 맞게 흉내 낼 수 있는 간단한 예로 퓨처의 다재다능함을 보여주기 위한 것이었습니다. 참고로, 다음과 같이 퓨처 없이 구현할 수도 있습니다:

```python
async def simpler_async_sleep(seconds):
    time_to_wake = time.time() + seconds
    while True:
        if time.time() >= time_to_wake:
            return
        else:
            await YieldToEventLoop()
```

지금은 여기까지입니다. 이제 더 자신 있게 비동기 프로그래밍에 뛰어들거나 [`나머지 설명서`](../library/asyncio.md#module-asyncio "asyncio: Asynchronous I/O.")에서 고급 주제를 살펴볼 준비가 되었기를 바랍니다.
