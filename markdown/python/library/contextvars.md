<!-- 원문: https://docs.python.org/3.15/library/contextvars.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `contextvars` — 컨텍스트 변수

---

이 모듈은 컨텍스트-로컬 상태를 관리, 저장, 액세스하기 위한 API를 제공합니다. [`ContextVar`](#contextvars.ContextVar "contextvars.ContextVar") 클래스는 *컨텍스트 변수* 를 선언하고 사용하는 데 쓰입니다. [`copy_context()`](#contextvars.copy_context "contextvars.copy_context") 함수와 [`Context`](#contextvars.Context "contextvars.Context") 클래스는 비동기 프레임워크에서 현재 컨텍스트를 관리하는 데 사용해야 합니다.

상태가 있는 컨텍스트 관리자는 동시성 코드에서 상태가 예기치 않게 다른 코드로 유출되는 것을 방지하기 위해 [`threading.local()`](threading.md#threading.local "threading.local") 대신 컨텍스트 변수를 사용해야 합니다.

자세한 내용은 [**PEP 567**](https://peps.python.org/pep-0567/)을 참조하십시오.

버전 3.7에 추가.

## 컨텍스트 변수

**class contextvars.ContextVar(*name*[, *, *default*])**
  이 클래스는 새로운 컨텍스트 변수를 선언하는 데 사용됩니다. 예:

  ```python
  var: ContextVar[int] = ContextVar('var', default=42)
  ```

  필수 *name* 매개 변수는 인트로스팩션 및 디버그 목적으로 사용됩니다.

  선택적 키워드 전용 *default* 매개 변수는 변수에 대한 값이 현재 컨텍스트에서 발견되지 않으면 [`ContextVar.get()`](#contextvars.ContextVar.get "contextvars.ContextVar.get") 에 의해 반환됩니다.

  **중요:** 컨텍스트 변수는 최상위 모듈 수준에서 만들어져야 하고 클로저에서 만들어져서는 안 됩니다. [`Context`](#contextvars.Context "contextvars.Context") 객체는 컨텍스트 변수에 대해 강한 참조를 유지해서 컨텍스트 변수가 제대로 가비지 수집되지 못하게 합니다.

  `ContextVar`는 포함된 값의 형에 대해 [제네릭](typing.md#generics)입니다.

  **name**
    변수의 이름. 읽기 전용 프로퍼티입니다.

    버전 3.7.1에 추가.

  **get([*default*])**
    현재 컨텍스트의 컨텍스트 변수에 대한 값을 반환합니다.

    현재 컨텍스트에서 변수에 대한 값이 없는 경우 메서드는:

    - 제공된 경우 메서드의 *default* 인자 값을 반환합니다; 또는
    - 생성 시에 제공된 경우, 컨텍스트 변수의 기본값을 반환합니다; 또는
    - [`LookupError`](../builtins/exceptions.md#LookupError "LookupError") 를 발생시킵니다.

  **set(*value*)**
    현재 컨텍스트에서 컨텍스트 변수의 새 값을 설정하려면 호출합니다.

    필수 *value* 인자는 컨텍스트 변수의 새 값입니다.

    [`ContextVar.reset()`](#contextvars.ContextVar.reset "contextvars.ContextVar.reset") 메서드를 통해 변수를 이전 값으로 복원하는 데 사용할 수 있는 [`Token`](#contextvars.Token "contextvars.Token") 객체를 반환합니다.

    편의를 위해, 토큰 객체를 컨텍스트 관리자로 사용하면 [`ContextVar.reset()`](#contextvars.ContextVar.reset "contextvars.ContextVar.reset")을 수동으로 호출하지 않아도 됩니다:

    ```python
    var = ContextVar('var', default='default value')

    with var.set('new value'):
        assert var.get() == 'new value'

    assert var.get() == 'default value'
    ```

    이는 다음의 줄임 표현입니다:

    ```python
    var = ContextVar('var', default='default value')

    token = var.set('new value')
    try:
        assert var.get() == 'new value'
    finally:
        var.reset(token)

    assert var.get() == 'default value'
    ```

    버전 3.14에 추가: 토큰을 컨텍스트 관리자로 사용하는 것에 대한 지원이 추가되었습니다.

  **reset(*token*)**
    *token* 을 생성 한 [`ContextVar.set()`](#contextvars.ContextVar.set "contextvars.ContextVar.set") 이 사용되기 전의 값으로 컨텍스트 변수를 재설정합니다.

    예를 들면:

    ```python
    var = ContextVar('var')

    token = var.set('new value')
    # 'var'를 사용하는 코드; var.get() 은 'new value'를 반환합니다.
    var.reset(token)

    # reset 호출 후에 var에는 값이 다시 없으므로, var.get() 은
    # LookupError를 발생시킵니다.
    ```

    같은 *token*을 두 번 사용할 수 없습니다.

**class contextvars.Token**
  *Token* 객체는 [`ContextVar.set()`](#contextvars.ContextVar.set "contextvars.ContextVar.set") 메서드가 반환합니다. [`ContextVar.reset()`](#contextvars.ContextVar.reset "contextvars.ContextVar.reset") 메서드로 전달하여 변수의 값을 해당 *set* 이전의 값으로 되돌릴 수 있습니다. 하나의 토큰은 컨텍스트 변수를 두 번 이상 재설정할 수 없습니다.

  토큰은 컨텍스트 변수를 자동으로 재설정하기 위해 [컨텍스트 관리자 프로토콜](../reference/datamodel.md#context-managers)을 지원합니다. [`ContextVar.set()`](#contextvars.ContextVar.set "contextvars.ContextVar.set")을 참조하세요.

  토큰은 토큰을 만든 [`ContextVar`](#contextvars.ContextVar "contextvars.ContextVar")와 같은 형에 대해 [제네릭](typing.md#generics)입니다.

  버전 3.14에 추가: 컨텍스트 관리자로 사용하는 것에 대한 지원이 추가되었습니다.

  **var**
    읽기 전용 프로퍼티. 토큰을 생성 한 [`ContextVar`](#contextvars.ContextVar "contextvars.ContextVar") 객체를 가리 킵니다.

  **old_value**
    읽기 전용 프로퍼티. 토큰을 생성 한 [`ContextVar.set()`](#contextvars.ContextVar.set "contextvars.ContextVar.set") 메서드 호출 전 변수의 값으로 설정됩니다. 호출 전에 변수가 설정되지 않았으면 [`Token.MISSING`](#contextvars.Token.MISSING "contextvars.Token.MISSING")을 가리킵니다.

  **MISSING**
    [`Token.old_value`](#contextvars.Token.old_value "contextvars.Token.old_value") 에 의해 사용되는 표지 객체.

## 수동 컨텍스트 관리

**contextvars.copy_context()**
  현재 [`Context`](#contextvars.Context "contextvars.Context") 객체의 복사본을 반환합니다.

  다음 코드 조각은 현재 컨텍스트의 복사본을 가져와서 모든 변수와 그 변수에 설정된 값을 출력합니다:

  ```python
  ctx: Context = copy_context()
  print(list(ctx.items()))
  ```

  이 함수는 *O*(1) 복잡도를 갖고 있습니다. 즉, 몇 가지 컨텍스트 변수가 있는 컨텍스트와 컨텍스트 변수가 잔뜩 있는 컨텍스트에 대해 똑같이 빠르게 작동합니다.

**class contextvars.Context**
  [`ContextVars`](#contextvars.ContextVar "contextvars.ContextVar") 에서 그 값으로의 매핑.

  `Context()` 는 값이 없는 빈 컨텍스트를 만듭니다. 현재 컨텍스트의 복사본을 얻으려면 [`copy_context()`](#contextvars.copy_context "contextvars.copy_context") 함수를 사용하십시오.

  각 스레드는 자체적인 유효 `Context` 객체 스택을 갖습니다. [현재 컨텍스트](../glossary.md#term-current-context)는 현재 스레드의 스택 맨 위에 있는 `Context` 객체입니다. 스택에 있는 모든 `Context` 객체는 *진입한* 것으로 간주합니다.

  컨텍스트에 *진입하기*는 [`run()`](#contextvars.Context.run "contextvars.Context.run") 메서드를 호출하여 수행할 수 있으며, 컨텍스트를 현재 스레드의 컨텍스트 스택 맨 위에 푸시하여 현재 컨텍스트로 만듭니다.

  현재 컨텍스트에서 *탈출하기*는 [`run()`](#contextvars.Context.run "contextvars.Context.run") 메서드에 전달된 콜백에서 반환하여 수행할 수 있으며, 컨텍스트 스택의 맨 위에서 컨텍스트를 팝 하여 현재 컨텍스트를 컨텍스트에 진입하기 전의 상태로 복원합니다.

  각 스레드는 자체 컨텍스트 스택을 갖기 때문에, [`ContextVar`](#contextvars.ContextVar "contextvars.ContextVar") 객체는 서로 다른 스레드에서 값이 대입될 때 [`threading.local()`](threading.md#threading.local "threading.local")과 비슷한 방식으로 동작합니다.

  다른 스레드에서 진입한 컨텍스트를 포함하여, 이미 진입한 컨텍스트에 진입하려고 하면 [`RuntimeError`](../builtins/exceptions.md#RuntimeError "RuntimeError")가 발생합니다.

  컨텍스트에서 탈출한 후에는, 나중에 (어떤 스레드에서든) 다시 진입할 수 있습니다.

  [`ContextVar.set()`](#contextvars.ContextVar.set "contextvars.ContextVar.set") 메서드를 통한 [`ContextVar`](#contextvars.ContextVar "contextvars.ContextVar") 값의 모든 변경은 현재 컨텍스트에 기록됩니다. [`ContextVar.get()`](#contextvars.ContextVar.get "contextvars.ContextVar.get") 메서드는 현재 컨텍스트와 연관된 값을 반환합니다. 컨텍스트에서 탈출하면 컨텍스트에 진입한 동안 컨텍스트 변수에 가해진 모든 변경을 사실상 되돌립니다 (필요하면, 컨텍스트에 다시 진입하여 값을 복원할 수 있습니다).

  Context는 [`collections.abc.Mapping`](collections.abc.md#collections.abc.Mapping "collections.abc.Mapping") 인터페이스를 구현합니다.

  **run(*callable*, args*, *kwargs*)**
    컨텍스트에 진입하고, `callable(*args, **kwargs)`를 실행한 다음, 컨텍스트에서 빠져나옵니다. *callable*의 반환값을 반환하거나, 예외가 발생하면 예외를 전파합니다.

    예제:

    ```python
    import contextvars

    var = contextvars.ContextVar('var')
    var.set('spam')
    print(var.get())  # 'spam'

    ctx = contextvars.copy_context()

    def main():
        # 'var' 는 'copy_context()' 와 'ctx.run(main)' 을
        # 호출하기 전에 'spam' 으로 설정되었습니다. 그래서:
        print(var.get())  # 'spam'
        print(ctx[var])  # 'spam'

        var.set('ham')

        # 이제, 'var' 를 'ham' 으로 설정한 후에:
        print(var.get())  # 'ham'
        print(ctx[var])  # 'ham'

    # 'main' 함수가 'var' 에 적용한 모든 변경은 'ctx' 에 포함됩니다.
    ctx.run(main)

    # 'main()' 함수는 'ctx' 컨텍스트에서 실행되었으므로,
    # 'var' 에 대한 변경은 'ctx' 에 포함되어 있습니다:
    print(ctx[var])  # 'ham'

    # 그러나, 'ctx' 외부에서, 'var' 는 여전히 'spam' 으로 설정되어있습니다:
    print(var.get())  # 'spam'
    ```

  **copy()**
    컨텍스트 객체의 얕은 복사본을 반환합니다.

  **var in context**
    *context* 에 *var* 의 값이 설정되었으면 `True` 를, 그렇지 않으면 False를 반환합니다.

  **context[var]**
    *var* [`ContextVar`](#contextvars.ContextVar "contextvars.ContextVar") 변수의 값을 돌려줍니다. 컨텍스트 객체에 변수가 설정되어 있지 않으면 [`KeyError`](../builtins/exceptions.md#KeyError "KeyError") 가 발생합니다.

  **get(*var*[, *default*])**
    컨텍스트 객체에 *var* 의 값이 있으면, *var* 의 값을 돌려줍니다. 그렇지 않으면 *default* 를 반환합니다. *default* 가 주어지지 않으면 `None` 을 반환합니다.

  **iter(context)**
    컨텍스트 객체에 저장된 변수에 대한 이터레이터를 반환합니다.

  **len(proxy)**
    컨텍스트 객체에 설정된 변수의 개수를 반환합니다.

  **keys()**
    컨텍스트 객체의 모든 변수 목록을 반환합니다.

  **values()**
    컨텍스트 객체의 모든 변수의 값 목록을 반환합니다.

  **items()**
    컨텍스트 객체에서 모든 변수와 해당 값을 포함하는 2-튜플의 목록을 반환합니다.

## asyncio 지원

컨텍스트 변수는 [`asyncio`](asyncio.md#module-asyncio "asyncio: Asynchronous I/O.") 에서 기본적으로 지원되며 추가 구성없이 사용할 수 있습니다. 예를 들어, 이것은 컨텍스트 변수를 사용하여, 원격 클라이언트의 주소를 해당 클라이언트를 처리하는 Task에서 사용할 수 있도록 하는 간단한 메아리 서버입니다:

```python
import asyncio
import contextvars

client_addr_var = contextvars.ContextVar('client_addr')

def render_goodbye():
    # The address of the currently handled client can be accessed
    # without passing it explicitly to this function.

    client_addr = client_addr_var.get()
    return f'Good bye, client @ {client_addr}\r\n'.encode()

async def handle_request(reader, writer):
    addr = writer.transport.get_extra_info('socket').getpeername()
    client_addr_var.set(addr)

    # In any code that we call, it is now possible to get the
    # client's address by calling 'client_addr_var.get()'.

    while True:
        line = await reader.readline()
        print(line)
        if not line.strip():
            break

    writer.write(b'HTTP/1.1 200 OK\r\n')  # status line
    writer.write(b'\r\n')  # headers
    writer.write(render_goodbye())  # body
    writer.close()

async def main():
    srv = await asyncio.start_server(
        handle_request, '127.0.0.1', 8081)

    async with srv:
        await srv.serve_forever()

asyncio.run(main())

# To test it you can use telnet or curl:
#     telnet 127.0.0.1 8081
#     curl 127.0.0.1:8081
```
