<!-- 원문: https://openai.github.io/openai-agents-python/ref/computer/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Computer`

<a id="agents.computer"></a>

### `Computer` {#agents.computer.Computer}

기반 클래스: `abc.ABC`

동기 연산으로 구현된 컴퓨터입니다.

서브클래스는 `ComputerTool` 뒤의 로컬 런타임을 제공합니다. 마우스 동작 메서드는 드라이버가 지원하는 경우 누르고 있는 수정자 키를 받기 위해 키워드 전용 `keys` 인수를 받을 수도 있습니다.

소스 코드: [`agents/computer.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/computer.py#L8-L69)

#### `environment` {#agents.computer.Computer.environment}

`property`

```python
environment: Environment | None
```

프리뷰 컴퓨터 페이로드가 필요할 때 프리뷰 도구 메타데이터를 반환합니다.

#### `dimensions` {#agents.computer.Computer.dimensions}

`property`

```python
dimensions: tuple[int, int] | None
```

프리뷰 컴퓨터 페이로드가 필요할 때 프리뷰 디스플레이 크기를 반환합니다.

#### `screenshot` {#agents.computer.Computer.screenshot}

`abstractmethod`

```python
screenshot() -> str
```

현재 디스플레이의 base64로 인코딩된 PNG 스크린샷을 반환합니다.

소스 코드: [`agents/computer.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/computer.py#L26-L29)

#### `click` {#agents.computer.Computer.click}

`abstractmethod`

```python
click(x: int, y: int, button: Button) -> None
```

주어진 `(x, y)` 화면 좌표에서 `button`을 클릭합니다.

소스 코드: [`agents/computer.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/computer.py#L31-L34)

#### `double_click` {#agents.computer.Computer.double_click}

`abstractmethod`

```python
double_click(x: int, y: int) -> None
```

주어진 `(x, y)` 화면 좌표에서 더블 클릭합니다.

소스 코드: [`agents/computer.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/computer.py#L36-L39)

#### `scroll` {#agents.computer.Computer.scroll}

`abstractmethod`

```python
scroll(x: int, y: int, scroll_x: int, scroll_y: int) -> None
```

`(x, y)`에서 `(scroll_x, scroll_y)` 단위만큼 스크롤합니다.

소스 코드: [`agents/computer.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/computer.py#L41-L44)

#### `type` {#agents.computer.Computer.type}

`abstractmethod`

```python
type(text: str) -> None
```

현재 포커스가 있는 대상에 `text`를 입력합니다.

소스 코드: [`agents/computer.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/computer.py#L46-L49)

#### `wait` {#agents.computer.Computer.wait}

`abstractmethod`

```python
wait() -> None
```

컴퓨터가 다음 동작을 할 준비가 될 때까지 기다립니다.

소스 코드: [`agents/computer.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/computer.py#L51-L54)

#### `move` {#agents.computer.Computer.move}

`abstractmethod`

```python
move(x: int, y: int) -> None
```

마우스 커서를 주어진 `(x, y)` 화면 좌표로 이동합니다.

소스 코드: [`agents/computer.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/computer.py#L56-L59)

#### `keypress` {#agents.computer.Computer.keypress}

`abstractmethod`

```python
keypress(keys: list[str]) -> None
```

`["ctrl", "c"]` 같은 제공된 키를 누릅니다.

소스 코드: [`agents/computer.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/computer.py#L61-L64)

#### `drag` {#agents.computer.Computer.drag}

`abstractmethod`

```python
drag(path: list[tuple[int, int]]) -> None
```

주어진 `(x, y)` 경유점의 시퀀스를 따라 마우스를 클릭하고 끕니다.

소스 코드: [`agents/computer.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/computer.py#L66-L69)

### `AsyncComputer` {#agents.computer.AsyncComputer}

기반 클래스: `abc.ABC`

비동기 연산으로 구현된 컴퓨터입니다.

서브클래스는 `ComputerTool` 뒤의 로컬 런타임을 제공합니다. 마우스 동작 메서드는 드라이버가 지원하는 경우 누르고 있는 수정자 키를 받기 위해 키워드 전용 `keys` 인수를 받을 수도 있습니다.

소스 코드: [`agents/computer.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/computer.py#L72-L133)

#### `environment` {#agents.computer.AsyncComputer.environment}

`property`

```python
environment: Environment | None
```

프리뷰 컴퓨터 페이로드가 필요할 때 프리뷰 도구 메타데이터를 반환합니다.

#### `dimensions` {#agents.computer.AsyncComputer.dimensions}

`property`

```python
dimensions: tuple[int, int] | None
```

프리뷰 컴퓨터 페이로드가 필요할 때 프리뷰 디스플레이 크기를 반환합니다.

#### `screenshot` {#agents.computer.AsyncComputer.screenshot}

`abstractmethod` `async`

```python
screenshot() -> str
```

현재 디스플레이의 base64로 인코딩된 PNG 스크린샷을 반환합니다.

소스 코드: [`agents/computer.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/computer.py#L90-L93)

#### `click` {#agents.computer.AsyncComputer.click}

`abstractmethod` `async`

```python
click(x: int, y: int, button: Button) -> None
```

주어진 `(x, y)` 화면 좌표에서 `button`을 클릭합니다.

소스 코드: [`agents/computer.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/computer.py#L95-L98)

#### `double_click` {#agents.computer.AsyncComputer.double_click}

`abstractmethod` `async`

```python
double_click(x: int, y: int) -> None
```

주어진 `(x, y)` 화면 좌표에서 더블 클릭합니다.

소스 코드: [`agents/computer.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/computer.py#L100-L103)

#### `scroll` {#agents.computer.AsyncComputer.scroll}

`abstractmethod` `async`

```python
scroll(x: int, y: int, scroll_x: int, scroll_y: int) -> None
```

`(x, y)`에서 `(scroll_x, scroll_y)` 단위만큼 스크롤합니다.

소스 코드: [`agents/computer.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/computer.py#L105-L108)

#### `type` {#agents.computer.AsyncComputer.type}

`abstractmethod` `async`

```python
type(text: str) -> None
```

현재 포커스가 있는 대상에 `text`를 입력합니다.

소스 코드: [`agents/computer.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/computer.py#L110-L113)

#### `wait` {#agents.computer.AsyncComputer.wait}

`abstractmethod` `async`

```python
wait() -> None
```

컴퓨터가 다음 동작을 할 준비가 될 때까지 기다립니다.

소스 코드: [`agents/computer.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/computer.py#L115-L118)

#### `move` {#agents.computer.AsyncComputer.move}

`abstractmethod` `async`

```python
move(x: int, y: int) -> None
```

마우스 커서를 주어진 `(x, y)` 화면 좌표로 이동합니다.

소스 코드: [`agents/computer.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/computer.py#L120-L123)

#### `keypress` {#agents.computer.AsyncComputer.keypress}

`abstractmethod` `async`

```python
keypress(keys: list[str]) -> None
```

`["ctrl", "c"]` 같은 제공된 키를 누릅니다.

소스 코드: [`agents/computer.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/computer.py#L125-L128)

#### `drag` {#agents.computer.AsyncComputer.drag}

`abstractmethod` `async`

```python
drag(path: list[tuple[int, int]]) -> None
```

주어진 `(x, y)` 경유점의 시퀀스를 따라 마우스를 클릭하고 끕니다.

소스 코드: [`agents/computer.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/computer.py#L130-L133)

